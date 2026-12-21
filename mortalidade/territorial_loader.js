/* Versioned territorial data loader; no silent geographic fallback. */
(function (root, factory) {
  const api = factory(typeof document !== 'undefined' && document.currentScript
    ? new URL('dados/territorial/v1/', document.currentScript.src).href : null);
  if (typeof module === 'object' && module.exports) module.exports = api;
  else root.MortalidadeTerritorial = api;
})(typeof globalThis !== 'undefined' ? globalThis : this, function (defaultBase) {
  'use strict';

  class TerritorialDataError extends Error {
    constructor(code, message, cause) {
      super(message);
      this.name = 'TerritorialDataError';
      this.code = code;
      if (cause) this.cause = cause;
    }
  }

  const SUPPLEMENT=Object.freeze({version:'territorial-v1+60plus-r1',
    manifestSHA:'828819a4cf6894032c9645cd56644c7d9bc92cbbe60493ba12dca98235119213',
    lookupSHA:'3688c60b82426e3542f2d0e86026f0f29eb3a5300fbe3d631c0211c349f6e358',
    baseManifestSHA:'d94d4a2e65167f3b04cde98d2093003cd7109e7e2ece08e17ac4656d0d314a28',
    baseLookupSHA:'b33277acc5f545c48a442de892ba3a82b157d7947ece79c30babfd25d80126f5',
    lookupCount:924});
  const fail = (code, message) => { throw new TerritorialDataError(code, message); };
  function abortCheck(signal) {
    if (signal && signal.aborted) throw signal.reason || new DOMException('Aborted', 'AbortError');
  }
  function assert(condition, code, message) {
    if (!condition) fail(code, message);
  }
  function has(obj, key) { return obj != null && Object.prototype.hasOwnProperty.call(obj, key); }

  async function sha256(bytes, cryptoImpl) {
    assert(cryptoImpl && cryptoImpl.subtle, 'UNSUPPORTED_CRYPTO', 'SHA-256 verification is unavailable.');
    const hash = await cryptoImpl.subtle.digest('SHA-256', bytes);
    return Array.from(new Uint8Array(hash), x => x.toString(16).padStart(2,'0')).join('');
  }

  async function decode(envelope, metadata, options, signal) {
    assert(envelope && envelope.encoding === 'gzip+base64' && typeof envelope.data === 'string',
      'INVALID_ENCODING', 'Unsupported territorial file encoding.');
    assert(options.decompression, 'UNSUPPORTED_COMPRESSION', 'This browser cannot decompress the territorial data.');
    assert(envelope.data.length === 4 * Math.ceil(metadata.gzip_bytes/3),
      'INVALID_LENGTH', 'Unexpected base64 length.');
    let binary, raw;
    try {
      binary = Uint8Array.from(atob(envelope.data), x => x.charCodeAt(0));
      assert(binary.length === metadata.gzip_bytes, 'INVALID_LENGTH', 'Unexpected compressed length.');
      const stream = new Blob([binary]).stream().pipeThrough(new options.decompression('gzip'));
      raw = await new Response(stream).arrayBuffer();
    } catch (error) {
      if (error instanceof TerritorialDataError) throw error;
      throw new TerritorialDataError('DECODE_FAILED', 'The territorial data could not be decompressed.', error);
    }
    abortCheck(signal);
    assert(raw.byteLength === metadata.raw_bytes, 'INVALID_LENGTH', 'Unexpected uncompressed length.');
    assert(await sha256(raw, options.cryptoImpl) === metadata.raw_sha256, 'INTEGRITY_FAILED', 'Territorial data SHA-256 mismatch.');
    abortCheck(signal);
    try {
      return JSON.parse(new TextDecoder('utf-8',{fatal:true}).decode(raw));
    } catch (error) {
      throw new TerritorialDataError('INVALID_JSON', 'Invalid territorial JSON payload.', error);
    }
  }

  function validateManifest(manifest) {
    assert(manifest && manifest.schema_version === 1 && manifest.version === 'territorial-v1'
      && manifest.encoding === 'gzip+base64', 'INVALID_MANIFEST', 'Unexpected territorial manifest version.');
    assert(manifest.years && manifest.territories, 'INVALID_MANIFEST', 'Missing years or territories.');
    const years = Object.keys(manifest.years);
    assert(years.length === 16 && years.every((y,i) => y === String(2010+i)), 'INVALID_MANIFEST','Incorrect year coverage.');
    const codes = Object.keys(manifest.territories);
    const expectedCodes = ['0','1','2','3','4','5','11','12','13','14','15','16','17','21','22','23','24','25','26','27','28','29','31','32','33','35','41','42','43','50','51','52','53'];
    assert(codes.length === expectedCodes.length && expectedCodes.every(c => has(manifest.territories,c)),
      'INVALID_MANIFEST','Incorrect territory coverage.');
    for (const year of years) {
      const item=manifest.years[year];
      assert(item.files && Object.keys(item.files).length===codes.length, 'INVALID_MANIFEST','Missing geographic files.');
      for (const code of codes) {
        const m=item.files[code];
        assert(m && m.path === year+'/'+code+'.json' && /^[a-f0-9]{64}$/.test(m.raw_sha256)
          && ['raw_bytes','gzip_bytes','stored_bytes'].every(k => Number.isSafeInteger(m[k]) && m[k]>0),
          'INVALID_MANIFEST', 'Invalid territorial file metadata.');
      }
    }
    return manifest;
  }

  function createLoader(config={}) {
    const baseUrl=config.baseUrl || defaultBase;
    assert(baseUrl, 'NO_BASE_URL', 'A territorial data base URL is required.');
    const base=new URL(baseUrl);
    assert(base.pathname.endsWith('/'), 'INVALID_BASE_URL', 'Territorial data base URL must end with a slash.');
    // Existing v1-only consumers remain supported. The browser report enables the
    // supplemental reader; injected test/legacy loaders opt in explicitly.
    const supplementBase=config.supplementBaseUrl?new URL(config.supplementBaseUrl):
      defaultBase&&!config.baseUrl?new URL('../60plus_r1/',base):null;
    if(supplementBase)assert(supplementBase.pathname.endsWith('/'),'INVALID_BASE_URL','Supplement base URL must end with a slash.');
    const fetchImpl=config.fetchImpl || globalThis.fetch;
    assert(typeof fetchImpl==='function', 'UNSUPPORTED_FETCH','Fetch is unavailable.');
    const options={cryptoImpl:config.cryptoImpl === undefined ? globalThis.crypto : config.cryptoImpl,
      decompression:config.decompression === undefined ? globalThis.DecompressionStream : config.decompression};
    const maxCache=config.cacheSize ?? 6;
    assert(Number.isSafeInteger(maxCache) && maxCache>=0,'INVALID_CACHE','Invalid cache size.');
    const cache=new Map();
    const supplements=new Map();
    let manifestPromise=null, supplementPromise=null, active=null;

    async function request(path,signal,rootUrl=base,bytes=false) {
      let response;
      try { response=await fetchImpl(new URL(path,rootUrl).href,{signal}); }
      catch(error) {
        if(signal?.aborted || error?.name==='AbortError') throw error;
        throw new TerritorialDataError('NETWORK_ERROR','The territorial file could not be requested.',error);
      }
      abortCheck(signal);
      assert(response && response.ok,'HTTP_ERROR','The territorial file is unavailable (HTTP '+(response?.status ?? '?')+').');
      try { return bytes?await response.arrayBuffer():await response.json(); }
      catch(error) { throw new TerritorialDataError('INVALID_JSON','The territorial response is not valid JSON.',error); }
    }

    function manifest() {
      if(!manifestPromise) {
        manifestPromise=request('manifest.json').then(validateManifest).catch(error=>{manifestPromise=null;throw error;});
      }
      return manifestPromise;
    }

    function supplementalManifest() {
      assert(supplementBase,'SUPPLEMENT_UNAVAILABLE','60+ supplement is unavailable.');
      if(!supplementPromise)supplementPromise=(async()=>{
        const raw=await request('manifest.json',undefined,supplementBase,true);
        assert(await sha256(raw,options.cryptoImpl)===SUPPLEMENT.manifestSHA,'INTEGRITY_FAILED','60+ manifest SHA-256 mismatch.');
        const m=JSON.parse(new TextDecoder('utf-8',{fatal:true}).decode(raw)), b=await manifest();
        assert(m.schema_version===1&&m.version===SUPPLEMENT.version&&m.encoding==='gzip+base64'&&
          m.base_manifest_sha256===SUPPLEMENT.baseManifestSHA&&m.count_limits?.sha256===SUPPLEMENT.lookupSHA&&
          m.count_limits?.count===SUPPLEMENT.lookupCount&&Object.keys(m.years||{}).length===16,
          'IDENTITY_MISMATCH','Invalid 60+ manifest identity.');
        for(const [y,year] of Object.entries(b.years)){
          const entry=m.years[y];assert(entry?.data_status===year.data_status&&Object.keys(entry.files||{}).length===33,'IDENTITY_MISMATCH','Invalid 60+ year coverage.');
          for(const [c,ref] of Object.entries(year.files)){
            const v=entry.files[c];assert(v?.path===y+'/'+c+'.json'&&v.base_raw_sha256===ref.raw_sha256&&
              /^[a-f0-9]{64}$/.test(v.raw_sha256)&&['raw_bytes','gzip_bytes','stored_bytes'].every(k=>Number.isSafeInteger(v[k])&&v[k]>0),
              'IDENTITY_MISMATCH','Invalid 60+ source binding.');
          }
        }
        return m;
      })().catch(error=>{supplementPromise=null;throw error;});
      return supplementPromise;
    }

    async function add60plus(payload,signal) {
      const key=payload.year+'/'+payload.code;
      if(supplements.has(key)){
        const value=supplements.get(key);supplements.delete(key);supplements.set(key,value);
        return value;
      }
      const m=await supplementalManifest();abortCheck(signal);
      const meta=m.years[payload.year].files[payload.code];
      const envelope=await request(meta.path,signal,supplementBase);
      const data=await decode(envelope,meta,options,signal),p=data?.profile;
      const disjoint=payload.territory.profiles.filter(q=>['60','65','70','75','80','85','90','95','100'].includes(q.id));
      const den=disjoint.slice(0,6).reduce((n,q)=>n+q.denominator,payload.territory.older90plus.denominator);
      assert(data?.schema_version===1&&data.version===SUPPLEMENT.version&&data.year===payload.year&&data.code===payload.code&&
        data.data_status===payload.data_status&&data.base_raw_sha256===meta.base_raw_sha256&&p?.id==='60+'&&
        p.unit==='per_1000_population'&&disjoint.length===9&&p.total===disjoint.reduce((n,q)=>n+q.total,0)&&
        p.denominator===den&&Number.isSafeInteger(den)&&den>0&&Math.abs(p.rate-1000*p.total/den)<1e-10,
        'IDENTITY_MISMATCH','60+ supplement does not match its frozen source.');
      abortCheck(signal);
      const value={...payload,territory:{...payload.territory,older60plus:p},
        supplement:{version:SUPPLEMENT.version,manifest_sha256:SUPPLEMENT.manifestSHA,
          raw_sha256:meta.raw_sha256,base_raw_sha256:meta.base_raw_sha256}};
      if(maxCache>0){supplements.set(key,value);while(supplements.size>maxCache)supplements.delete(supplements.keys().next().value);}
      return value;
    }

    async function load(year,code,{signal,include60plus=false}={}) {
      abortCheck(signal);
      const y=String(year), c=String(code);
      const m=await manifest();
      abortCheck(signal);
      assert(has(m.years,y) && has(m.territories,c),'UNKNOWN_SELECTION','The requested year or territory is unavailable.');
      const key=y+'/'+c;
      if(cache.has(key)) {
        const value=cache.get(key);
        cache.delete(key);cache.set(key,value);
        return include60plus?add60plus(value,signal):value;
      }
      const meta=m.years[y].files[c];
      const envelope=await request(meta.path,signal);
      const payload=await decode(envelope,meta,options,signal);
      assert(payload && payload.schema_version===1 && String(payload.year)===y && payload.code===c
        && payload.data_status===m.years[y].data_status && payload.population_reference_date===m.years[y].population_reference_date
        && payload.territory?.metadata?.code===c && payload.territory?.profiles?.length===26
        && ['sim','sinasc','ibge'].every(k=>payload.source_hashes?.[k]===m.years[y].source_hashes?.[k]),
      'IDENTITY_MISMATCH','Territorial file does not match the requested selection.');
      abortCheck(signal);
      if(maxCache>0) {
        cache.set(key,payload);
        while(cache.size>maxCache)cache.delete(cache.keys().next().value);
      }
      return include60plus?add60plus(payload,signal):payload;
    }

    async function select(year,code,{require60plus=false}={}) {
      if(active)active.abort();
      const controller=new AbortController();
      active=controller;
      try {
        const result=await load(year,code,{signal:controller.signal});
        abortCheck(controller.signal);
        if(!supplementBase&&!require60plus)return result;
        try{return await add60plus(result,controller.signal);}
        catch(error){
          abortCheck(controller.signal);
          if(require60plus)throw error;
          // Older profiles remain available; never substitute them for a 60+ query.
          return {...result,supplementUnavailable:true};
        }
      } finally {
        if(active===controller)active=null;
      }
    }

    return {manifest,load,select,cancel(){if(active)active.abort();},clearCache(){cache.clear();supplements.clear();}};
  }

  return {createLoader,TerritorialDataError,SUPPLEMENT,decode,sha256};
});

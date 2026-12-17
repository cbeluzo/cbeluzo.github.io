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
    const fetchImpl=config.fetchImpl || globalThis.fetch;
    assert(typeof fetchImpl==='function', 'UNSUPPORTED_FETCH','Fetch is unavailable.');
    const options={cryptoImpl:config.cryptoImpl === undefined ? globalThis.crypto : config.cryptoImpl,
      decompression:config.decompression === undefined ? globalThis.DecompressionStream : config.decompression};
    const maxCache=config.cacheSize ?? 6;
    assert(Number.isSafeInteger(maxCache) && maxCache>=0,'INVALID_CACHE','Invalid cache size.');
    const cache=new Map();
    let manifestPromise=null, active=null;

    async function request(path,signal) {
      let response;
      try { response=await fetchImpl(new URL(path,base).href,{signal}); }
      catch(error) {
        if(signal?.aborted || error?.name==='AbortError') throw error;
        throw new TerritorialDataError('NETWORK_ERROR','The territorial file could not be requested.',error);
      }
      abortCheck(signal);
      assert(response && response.ok,'HTTP_ERROR','The territorial file is unavailable (HTTP '+(response?.status ?? '?')+').');
      try { return await response.json(); }
      catch(error) { throw new TerritorialDataError('INVALID_JSON','The territorial response is not valid JSON.',error); }
    }

    function manifest() {
      if(!manifestPromise) {
        manifestPromise=request('manifest.json').then(validateManifest).catch(error=>{manifestPromise=null;throw error;});
      }
      return manifestPromise;
    }

    async function load(year,code,{signal}={}) {
      abortCheck(signal);
      const y=String(year), c=String(code);
      const m=await manifest();
      abortCheck(signal);
      assert(has(m.years,y) && has(m.territories,c),'UNKNOWN_SELECTION','The requested year or territory is unavailable.');
      const key=y+'/'+c;
      if(cache.has(key)) {
        const value=cache.get(key);
        cache.delete(key);cache.set(key,value);
        return value;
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
      return payload;
    }

    async function select(year,code) {
      if(active)active.abort();
      const controller=new AbortController();
      active=controller;
      try {
        const result=await load(year,code,{signal:controller.signal});
        abortCheck(controller.signal);
        return result;
      } finally {
        if(active===controller)active=null;
      }
    }

    return {manifest,load,select,cancel(){if(active)active.abort();},clearCache(){cache.clear();}};
  }

  return {createLoader,TerritorialDataError};
});

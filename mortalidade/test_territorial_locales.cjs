'use strict';
const assert=require('node:assert/strict');
const fs=require('node:fs'),path=require('node:path'),z=require('node:zlib'),crypto=require('node:crypto');
const messages=require('./territorial_texts.js');
const pt=require('./territorial_cid_pt.js'),other=require('./territorial_cid_locales.js');
const {profiles,labels,profileHTML,methodsHTML,exportCSV,filename,columns,locale,labelSource,SOURCE}=require('./territorial_report.js');
const {catalogue}=require('./territorial_filter.js');
const langs=['pt','en','es'],dicts=Object.fromEntries(langs.map(lang=>[lang,labels(lang==='pt'?pt:other[lang],lang)]));
const locales=Object.fromEntries(langs.map(lang=>[lang,locale(lang)]));
const geo=Object.fromEntries(langs.map(lang=>[lang,Object.fromEntries(catalogue(lang).map(x=>[x.code,x.name]))]));
const sameKeys=(a,b)=>assert.deepEqual(Object.keys(a).sort(),Object.keys(b).sort());
const placeholders=s=>[...s.matchAll(/\{(\w+)\}/g)].map(x=>x[1]).sort();
for(const lang of langs){
  sameKeys(messages.pt,messages[lang]);
  for(const k of Object.keys(messages.pt))assert.deepEqual(placeholders(messages.pt[k]),placeholders(messages[lang][k]),lang+' '+k);
  sameKeys(pt,lang==='pt'?pt:other[lang]);
  assert(Object.values(dicts[lang]).every(v=>typeof v==='string'&&v.trim()&&!/[\uFFFD\u00AD]/.test(v)));
}
assert.equal(Object.keys(pt).length,506);
assert.equal(other.en.I21,'Acute myocardial infarction');assert.equal(other.es.I21,'Infarto agudo del miocardio');
assert.equal(other.en.A90,'Dengue fever [classical dengue]');assert.equal(other.es.A90,'Fiebre del dengue [dengue clásico]');
assert.equal(other.en.A91,'Dengue haemorrhagic fever');assert.equal(other.es.A91,'Fiebre del dengue hemorrágico');
assert.equal(other.en.A97,'Dengue');assert.equal(other.es.A97,'Dengue');
assert.equal(dicts.en.SEM,'Missing underlying cause (residual)');assert.equal(dicts.es.INV,'Formato de causa no válido (residual)');

const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const dir=path.join(__dirname,'dados','territorial','v1'),manifest=JSON.parse(fs.readFileSync(path.join(dir,'manifest.json')));
const parse=csv=>{
  assert(csv.startsWith('\uFEFF'));
  const rows=csv.slice(1).split('\r\n').map(line=>[...line.matchAll(/(?:^|;)"((?:[^"]|"")*)"/g)].map(x=>x[1].replace(/""/g,'"')));
  assert.deepEqual(rows.shift(),columns);
  return rows;
};
const idx=Object.fromEntries(columns.map((c,i)=>[c,i]));
// Only these human-readable fields and source/locale metadata may vary.
const variable=new Set(['territorio_nome','grupo','descricao','fonte_descricao_cid10','idioma','sha256_fonte_descricao_cid10']);
const invariant=columns.map((key,i)=>variable.has(key)?null:i).filter(i=>i!==null);
let shards=0,rendered=0,rankrows=0,checkedCells=0;
for(const [year,y] of Object.entries(manifest.years))for(const [code,entry] of Object.entries(y.files)){
  const f=path.join(dir,entry.path);
  if(!fs.existsSync(f)&&process.env.ALLOW_PARTIAL==='1')continue;
  const raw=z.gunzipSync(Buffer.from(JSON.parse(fs.readFileSync(f)).data,'base64'));
  assert.equal(crypto.createHash('sha256').update(raw).digest('hex'),entry.raw_sha256);
  const payload=JSON.parse(raw),all=profiles(payload);let canonical;
  for(const lang of langs){
    const i=locales[lang],dict=dicts[lang],name=geo[lang][code];
    const method=methodsHTML(payload,lang);assert(method.includes('lang="'+i.htmlLang+'"'));assert(method.includes(i.t('methodsHeading')));
    assert(method.includes('https://github.com/cbeluzo/cbeluzo.github.io/blob/master/mortalidade/TERRITORIAL_METHODOLOGY.md'));
    assert(method.includes('https://github.com/cbeluzo/cbeluzo.github.io/blob/master/mortalidade/territorial_release_audit.json'));
    assert(method.includes(i.t('documentationLink'))&&method.includes(i.t('auditLink')));
    for(const hash of [...Object.values(SOURCE),...Object.values(payload.source_hashes)])assert(method.includes(hash));
    const rows=parse(exportCSV(payload,all,dict,lang,name));
    if(lang==='pt')canonical=rows;else{
      assert.equal(rows.length,canonical.length);
      for(let j=0;j<rows.length;j++)for(const c of invariant){assert.equal(rows[j][c],canonical[j][c],lang+' '+code+' '+year+' '+j+' '+columns[c]);checkedCells++;}
    }
    let cursor=0;
    for(const p of all){
      const html=profileHTML(payload,p,dict,name,lang);
      assert(html.includes('lang="'+i.htmlLang+'"'));assert(html.includes('<h3>'+esc(i.title(p.id))+'</h3>'));
      assert(html.includes(esc(i.t('qualityHeading'))));assert(html.includes(esc(i.t('descriptive'))));assert(html.includes(esc(name)));
      assert(html.includes(esc(i.t('precisionNote'))));assert(!html.includes(esc(i.t('noLabel'))));
      const row=rows[cursor++];assert.equal(row.length,columns.length);assert.equal(row[idx.idioma],lang);assert.equal(row[idx.territorio_nome],name);assert.equal(row[idx.grupo],i.title(p.id));
      assert.equal(row[idx.linha_tipo],'total');assert.equal(row[idx.obitos],String(p.total));assert.equal(row[idx.taxa_por_mil],String(p.rate??''));
      const table=html.split('<tbody>')[1].split('</tbody>')[0];
      const tr=[...table.matchAll(/<tr(?: class="cmd")?>(.*?)<\/tr>/g)];
      assert.equal(tr.length,p.top.length||1);
      for(const [j,r] of p.top.entries()){
        const rCSV=rows[cursor++];assert.equal(rCSV.length,columns.length);assert.equal(rCSV[idx.cid10],r.code);
        assert.equal(rCSV[idx.descricao],dict[r.code]);assert.equal(rCSV[idx.idioma],lang);assert.equal(rCSV[idx.territorio_nome],name);assert.equal(rCSV[idx.grupo],i.title(p.id));assert.equal(rCSV[idx.obitos],String(r.count));
        const [source,sha]=labelSource(r.code,dict,lang);assert.equal(rCSV[idx.fonte_descricao_cid10],source);assert.equal(rCSV[idx.sha256_fonte_descricao_cid10],sha??'');
        const td=[...tr[j][1].matchAll(/<td(?: class="num")?>(.*?)<\/td>/g)].map(m=>m[1]);
        assert.deepEqual(td,[String(j+1),'<strong>'+r.code+'</strong>',esc(dict[r.code]),i.fmt(r.count)+(r.count>0&&r.count<20?' †':''),i.dec(r.share_percent),i.dec(r.rate),i.range(r.ci95)]);
        rankrows++;
      }
      rendered++;
    }
    assert.equal(cursor,rows.length);
    const p=all.find(p=>p.id==='neonatal');
    assert.deepEqual(parse(exportCSV(payload,[p],dict,lang,name)),rows.filter(r=>r[idx.grupo_id]==='neonatal'));
    assert.equal(filename(payload,'neonatal','csv',lang),'mortalidade_territorial_'+year+'_uf'+code+'_neonatal'+(lang==='pt'?'':'_'+lang)+'.csv');
  }
  shards++;
}
if(process.env.ALLOW_PARTIAL!=='1'){
  assert.equal(shards,528);assert.equal(rendered,44352);assert.equal(rankrows,443445);
}
console.log(JSON.stringify({shards,localizedProfiles:rendered,localizedRankRows:rankrows,identicalCSVCells:checkedCells,categories:Object.keys(pt).length,languages:langs}));

'use strict';
const assert=require('node:assert/strict');
const fs=require('node:fs'),path=require('node:path'),z=require('node:zlib'),crypto=require('node:crypto');
const {profiles,labels,profileHTML,methodsHTML,exportCSV,filename,columns}=require('./territorial_report.js');
const dir=path.join(__dirname,'dados','territorial','v1'),manifest=JSON.parse(fs.readFileSync(path.join(dir,'manifest.json')));
global.window={};
for(let y=2010;y<=2025;y++)require('./dados/'+y+'.js');
const dict=labels(require('./territorial_cid_pt.js')),missingCodes=new Set(),allCodes=new Set();
function parse(csv){
  assert(csv.startsWith('\uFEFF'));
  const [header,...rows]=csv.slice(1).split('\r\n').map(line=>{
    const cells=[...line.matchAll(/(?:^|;)"((?:[^"]|"")*)"/g)].map(x=>x[1].replace(/""/g,'"'));
    assert.equal(cells.length,columns.length);return cells;
  });
  assert.deepEqual(header,columns);return rows.map(r=>Object.fromEntries(header.map((k,i)=>[k,r[i]])));
}
const eq=(r,key,expected)=>assert.equal(r[key],String(expected??''),key);
let shards=0,main=0,small=0,smallWithDen=0,missingDen=0,totalRows=0,rankRows=0,missingRows=0;
for(const [year,y] of Object.entries(manifest.years))for(const [code,entry] of Object.entries(y.files)){
  const f=path.join(dir,entry.path);
  if(!fs.existsSync(f)&&process.env.ALLOW_PARTIAL==='1')continue;
  const packed=JSON.parse(fs.readFileSync(f)),raw=z.gunzipSync(Buffer.from(packed.data,'base64'));
  assert.equal(crypto.createHash('sha256').update(raw).digest('hex'),entry.raw_sha256);
  const payload=JSON.parse(raw);assert.equal(payload.code,code);assert.equal(String(payload.year),year);
  const all=profiles(payload);assert.equal(all.length,28);assert.equal(new Set(all.map(p=>p.id)).size,28);
  const methods=methodsHTML(payload);assert(methods.includes(payload.source_hashes.sim));assert(methods.includes('Garwood'));assert(methods.includes('90–94'));
  const rows=parse(exportCSV(payload,all,dict));let cursor=0;
  for(const p of all){
    const html=profileHTML(payload,p,dict,payload.territory.metadata.name);
    assert(html.includes('tr-profile'));assert(html.includes('IC95%'));assert(html.includes('Qualidade e sensibilidade'));
    assert(html.includes(payload.territory.metadata.name.replace(/&/g,'&amp;')));
    assert.equal((html.match(/<tr(?: class="cmd")?>/g)||[]).length-1,p.top.length||1);
    const row=rows[cursor++];eq(row,'ano',year);eq(row,'territorio_codigo',code);eq(row,'territorio_nome',payload.territory.metadata.name);eq(row,'edicao',payload.data_status);
    eq(row,'grupo_id',p.id);eq(row,'linha_tipo','total');eq(row,'obitos',p.total);eq(row,'total_grupo',p.total);eq(row,'denominador',p.denominator);eq(row,'taxa_por_mil',p.rate);eq(row,'ic95_li',p.ci95?.[0]);eq(row,'ic95_ls',p.ci95?.[1]);
    eq(row,'unidade_taxa',p.unit);eq(row,'legado_0_4_por_mil_nv',p.legacy_0_4_ratio_per_1000_births);eq(row,'sens_idade_obitos_ls',p.sensitivity.count_bounds[1]);eq(row,'causas_incertas',p.cause_quality.unclear_cause);
    eq(row,'sha256_sim',payload.source_hashes.sim);eq(row,'sha256_sinasc',payload.source_hashes.sinasc);eq(row,'sha256_ibge',payload.source_hashes.ibge);
    if(p.id!=='all'&&p.id!=='90+')main++;
    if(p.id==='0'){assert.equal(p.unit,'per_1000_population');assert(html.includes('Razão legada'));}
    if(['90','95','100'].includes(p.id)){assert.equal(p.denominator,null);assert.equal(p.rate,null);assert(html.includes('Sem denominador específico'));missingDen++;}
    if(['infantil','neonatal','precoce','tardia','pos'].includes(p.id)){assert.equal(p.unit,'per_1000_live_births');assert.equal(p.denominator,payload.territory.births);}
    if(p.id==='90+')assert.equal(p.denominator,payload.territory.older90plus.denominator);
    if(p.total<20){assert(html.includes('†'));small++;if(p.denominator!==null)smallWithDen++;}
    for(const [i,r] of p.top.entries()){
      const row=rows[cursor++];eq(row,'linha_tipo','ranking');eq(row,'grupo_id',p.id);eq(row,'posicao',i+1);eq(row,'cid10',r.code);eq(row,'obitos',r.count);eq(row,'percentual',r.share_percent);eq(row,'categoria_tipo',r.kind);
      eq(row,'taxa_por_mil',r.rate);eq(row,'ic95_li',r.ci95?.[0]);eq(row,'ic95_ls',r.ci95?.[1]);eq(row,'sens_idade_pct_ls',r.age_uncertainty_share_bounds[1]);
      eq(row,'fonte_descricao_cid10',r.code==='A97'?'WHO_ICD10_2019':['SEM','INV'].includes(r.code)?'operational_residual':'DATASUS_category_csv_mirror');
      eq(row,'cenario_proporcional_taxa',r.unclear_cause_proportional_scenario?.rate);eq(row,'sens_causa_taxa_ls',r.unclear_cause_rate_bounds?.[1]);
      assert(html.includes('>'+r.code+'</strong>'));if(r.count<20)assert(html.includes('†'));
      allCodes.add(r.code);if(!dict[r.code]){missingCodes.add(r.code);missingRows++;assert(row.descricao.includes('não disponível'));}rankRows++;
    }
    totalRows++;
  }
  assert.equal(cursor,rows.length);
  assert.equal(filename(payload,'neonatal'),'mortalidade_territorial_'+year+'_uf'+code+'_neonatal.csv');
  // Selected CSV must equal corresponding records in the full export, including identity.
  const p=all.find(p=>p.id==='neonatal');assert.deepEqual(parse(exportCSV(payload,[p],dict)),rows.filter(r=>r.grupo_id===p.id));
  shards++;
}
if(process.env.ALLOW_PARTIAL!=='1'){assert.equal(shards,528);assert.equal(main,13728);assert.equal(missingDen,1584);assert.equal(smallWithDen,16);assert.equal(missingCodes.size,0);}
console.log(JSON.stringify({shards,mainProfiles:main,totalRows,rankRows,missingDen,small,smallWithDen,distinctCodes:allCodes.size,missingDescriptionCodes:missingCodes.size,missingDescriptionRows:missingRows}));

'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs'),R=require('./custom_report.js'),J=require('./journey_entry.js');
const profiles=['all','0','60+','90+'],mods=['comparison','map','trend','chart','standard'];
let cases=0;
for(let a=0;a<16;a++)for(let b=0;b<32;b++)for(let c=0;c<32;c++){
 const ids=profiles.filter((_,i)=>a>>i&1),requested=mods.filter((_,i)=>b>>i&1),enabled=mods.filter((_,i)=>c>>i&1);
 const out=R.selection([...ids,'invalid'],profiles,[...requested,'invalid'],enabled);
 assert.deepEqual(out.profiles,ids);
 assert(out.modules.every(k=>enabled.includes(k)));
 assert(!out.modules.includes('map')||out.modules.includes('comparison'));
 assert(!out.modules.includes('chart')||out.modules.includes('trend'));
 for(const k of requested.filter(k=>enabled.includes(k)&&!['map','chart'].includes(k)))assert(out.modules.includes(k));
 cases++;
}
for(const [lang,l] of Object.entries(R.L)){
 assert.deepEqual(Object.keys(l),Object.keys(R.L.pt));
 const prefix=lang==='pt'?'':lang+'/';
 assert(fs.readFileSync(prefix+'index.html','utf8').includes((prefix?'../':'')+'custom_report.css?v=20261220-custom-report-r1'));
}
assert(J.files.after.indexOf('custom_report.js')<J.files.after.indexOf('territorial_filter.js'));
console.log('OK: '+cases+' combinations, profile/module allowlists, map/chart dependencies, three languages.');

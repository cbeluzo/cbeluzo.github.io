'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const nav=require('./journey_navigation.js'),J=require('./journey_entry.js'),P=require('./project_navigation.js');
assert.deepEqual(nav.items.map(x=>x[0]),['causes','infant','comparison','map','series','standard','guide']);
assert.equal(nav.items.find(x=>x[0]==='map')[3],'mapToggle');
assert.equal(nav.items.find(x=>x[0]==='standard')[3],'stdToggle');
for(const k of ['pt','en','es'])assert.equal(nav.labels[k].length,9);
assert(J.files.after.includes('journey_navigation.js'));
const a={href:'inicio.html',getAttribute(){return 'inicio.html'},setAttribute(k,v){this[k]=v}};
P.refresh('ano=2024&uf=35&grupo=neonatal&cmp=1&cmp_map=1&serie=1&pad=1',{querySelectorAll(){return [a]}});
assert.equal(a.href,'inicio.html?ano=2024&uf=35&grupo=neonatal&cmp=1&cmp_map=1&serie=1&pad=1');
const css=fs.readFileSync(path.join(__dirname,'journey.css'),'utf8');
function lum(hex){const rgb=hex.slice(1).match(/../g).map(s=>parseInt(s,16)/255).map(v=>v<=.04045?v/12.92:((v+.055)/1.055)**2.4);return .2126*rgb[0]+.7152*rgb[1]+.0722*rgb[2]}
const contrast=(a,b)=>{let x=[lum(a),lum(b)].sort((a,b)=>b-a);return (x[0]+.05)/(x[1]+.05)};
const palettes=[...css.matchAll(/\.om-tone-([a-z]+)\{--om-accent:(#[a-f0-9]{6});--om-tint:(#[a-f0-9]{6})\}/g)];
assert.equal(palettes.length,7);
for(const [,k,accent,tint] of palettes){const c=contrast(accent,tint),w=contrast(accent,'#ffffff');assert(c>=4.5&&w>=4.5,k+' '+c+' '+w);console.log(k,c.toFixed(2),w.toFixed(2));}
console.log('OK: 7 contrast-tested task palettes; preservation of contextual home query and module routing contract.');

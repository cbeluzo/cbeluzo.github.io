'use strict';
// Presentation contract only: do not reproduce a complete official nomenclature.
const assert=require('node:assert/strict'),G=require('../cid_groups.js'),S=require('../cid_search.js');
const fs=require('node:fs'),path=require('node:path'),crypto=require('node:crypto');
const cat=G.C,all=[...G.chapters,...G.blocks,G.RES],raw=fs.readFileSync(path.join(__dirname,'../estudos/rd0402_catalog_series.json'));
assert.equal(crypto.createHash('sha256').update(raw).digest('hex'),cat.sha256);
const chaptersByBlock=new Map(G.blocks.map(id=>[id,G.chapters.filter(ch=>cat.block_members[id].every(code=>cat.chapter_members[ch].includes(code)))]));
assert.equal(G.blocks.filter(id=>!G.terminal.includes(id)).length,11);
assert.equal(G.blocks.filter(id=>id.startsWith('supplement:')).length,1);
assert.equal(G.blocks.filter(id=>id.startsWith('block:')&&id.slice(6)!==cat.block_display_range[id].join('-')).length,3);
for(const lang of ['pt','en','es']){
 const loc=lang==='pt'?0:lang==='en'?1:2,t=G.text(lang),labels=all.map(id=>G.label(id,lang)),dict=G.extend({},lang);
 assert.equal(new Set(labels).size,299,lang+' ambiguous labels');
 assert.ok(labels.every(x=>x.trim()===x&&x.length>0));
 for(const id of G.chapters){
  const row=S.CHAPTERS.find(x=>x[0]===id.slice(8));
  assert.equal(G.label(id,lang),row[0]+' · '+row[3+loc]);
 }
 for(const id of G.blocks){
  const label=G.label(id,lang),[start,end]=cat.block_display_range[id],supp=id.startsWith('supplement:');
  assert.equal(chaptersByBlock.get(id).length,1,id+' chapter');
  assert.ok(label===start+'–'+end||label.startsWith(start+'–'+end+' · '),id+' range');
  assert.equal(G.descriptionFields(id)[1],G.named(id)?'pt':null);
  if(G.named(id))assert.ok(label.includes(G.groupTitles[id]),id+' Portuguese title');
  assert.equal(label.includes(t.nonterminal),!G.terminal.includes(id),id+' non-terminal');
  assert.equal(label.includes(t.supplement),supp,id+' supplement');
  assert.equal(label.includes(t.historical),!supp&&id.slice(6)!==[start,end].join('-'),id+' historical ID');
  assert.equal(dict[id],label);
 }
 assert.ok(G.noteHTML(G.chapters[0],lang).includes(t.naming));
 assert.ok(G.noteHTML(G.chapters[0],lang).includes('https://doi.org/10.37774/9789275732137'));
 assert.ok(G.noteHTML(G.chapters[0],lang).includes(cat.sha256));
 console.log('LABELS_OK='+lang+' 22 chapters + 276 block sets + residual; unique, explicit group type, effective range and historical ID');
}

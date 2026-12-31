/* RD-04.02 B2.04 — pure grouped-query contract; not wired into the interface. */
(function(root,factory){
 const api=factory();
 if(typeof module==='object'&&module.exports)module.exports=api;else root.MortalidadeCIDGroupQuery=api;
})(typeof globalThis!=='undefined'?globalThis:this,function(){
 'use strict';
 const HASH='cid_catalog',VERSION='cid_catalog_version',RANK='rank_level';
 const MODULES=Object.freeze(['cmp','serie','pad']);
 const groupPrefix=/^(?:chapter|block|supplement|residual):/;
 // The caller supplies the active catalogue identity and membership predicate.
 // No catalogue, data, DOM, history, network or clock dependencies.
 function validate(input,{version,sha256,isGroup}={}){
  if(typeof version!=='string'||!version||typeof sha256!=='string'||!/^[0-9a-f]{64}$/.test(sha256)||typeof isGroup!=='function')throw new TypeError('Invalid catalogue context');
  const params=new URLSearchParams(input);
  const issues=[],groupedModules=[];
  for(const prefix of MODULES){
   const key=prefix+'_cid',values=params.getAll(key);
   // Inspect all occurrences: a duplicate may hide a grouped ID in the second value.
   if(!values.some(v=>groupPrefix.test(v)||isGroup(v)))continue;
   groupedModules.push(prefix);
   if(values.length!==1)issues.push({code:'duplicate',parameter:key});
   for(const value of values)if(!isGroup(value))issues.push({code:'unknown_group',parameter:key,value});
  }
  const ranks=params.getAll(RANK),rankRequested=ranks.length>0;
  if(rankRequested){
   if(ranks.length!==1)issues.push({code:'duplicate',parameter:RANK});
   for(const value of ranks)if(!['chapter','block'].includes(value))issues.push({code:'invalid_rank',parameter:RANK,value});
  }
  const grouped=groupedModules.length>0||rankRequested;
  for(const [parameter,expected] of [[VERSION,version],[HASH,sha256]]){
   const values=params.getAll(parameter);
   if(values.length>1)issues.push({code:'duplicate',parameter});
   if(grouped){
    if(values.length===0||values.length===1&&!values[0])issues.push({code:'missing',parameter});
    else if(values.length===1&&values[0]!==expected)issues.push({code:'incompatible',parameter,value:values[0]});
   }else if(values.length>0)issues.push({code:'unexpected',parameter});
  }
  if(issues.length){
   // A catalogue mismatch affects all grouped selections in this one query.
   // Remove the whole affected module, not just the cause (which could silently
   // change it to total). Keep other modules, individual causes and data filters.
   for(const key of new Set(params.keys())){
    if(groupedModules.some(prefix=>key===prefix||key.startsWith(prefix+'_')))params.delete(key);
   }
   params.delete(RANK);params.delete(VERSION);params.delete(HASH);
  }
  return {valid:issues.length===0,grouped,issues,groupedModules,params};
 }
 return Object.freeze({HASH,VERSION,RANK,MODULES,validate});
});

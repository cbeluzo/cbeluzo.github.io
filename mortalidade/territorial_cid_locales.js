/* Compatibility alias: cause descriptions are intentionally Portuguese in every UI language. */
(function(root){
  const node=typeof module==='object'&&module.exports;
  const pt=node?require('./territorial_cid_pt.js'):root.MortalidadeCidPT;
  const data=Object.freeze({en:pt,es:pt});
  if(node)module.exports=data;else root.MortalidadeCidLocales=data;
})(typeof globalThis!=='undefined'?globalThis:this);

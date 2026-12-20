/* Preserve only supported report parameters between the report and editorial pages. */
(function(root,factory){
  const api=factory();
  if(typeof module==='object'&&module.exports)module.exports=api;
  else{
    root.MortalidadeProjectNav=api;
    api.refresh();
    root.addEventListener('popstate',()=>api.refresh());
  }
})(typeof globalThis!=='undefined'?globalThis:this,function(){
  'use strict';
  const keys=['ano','uf','grupo','cmp','cmp_uf','cmp_cid','cmp_map','cmp_metric','serie','serie_cid','serie_ind','pad','pad_cid','pad_view','pad_scope'];
  function context(input=''){
    const source=new URLSearchParams(input),out=new URLSearchParams();
    for(const key of keys){
      const value=source.get(key);
      if(value!==null&&value.length>0&&value.length<=200&&/^[A-Za-z0-9+,\-]+$/.test(value))out.set(key,value);
    }
    return out;
  }
  function refresh(input,doc=typeof document==='undefined'?null:document){
    if(!doc)return;
    const query=context(input??window.location.search).toString();
    for(const a of doc.querySelectorAll('[data-context-href]')){
      const target=a.getAttribute('data-context-href');
      // Paths are authored, not taken from the query. No fragments, external URLs or redirects.
      if(!/^(?:\.\.\/)?(?:(?:en|es)\/)?(?:index|inicio|sobre|about|acerca|citar|cite|guia)\.html$/.test(target))continue;
      a.setAttribute('href',target+(query?'?'+query:''));
    }
    for(const a of doc.querySelectorAll('[data-glossary-term]')){
      const term=a.dataset?.glossaryTerm,anchor=a.dataset?.glossaryReturn;
      if(!term||!/^(?:todos|[a-z][a-z0-9-]*)$/.test(term)||!['visao','infantil','perfis','metodo','territorialProfile','territorialMethods','comparisonHost','mapHost','trendHost','stdHost'].includes(anchor))continue;
      const params=new URLSearchParams(query);params.set('retorno',anchor);
      a.setAttribute('href','glossario.html?'+params.toString()+(term==='todos'?'':'#termo-'+term));
    }
  }
  return {context,refresh};
});

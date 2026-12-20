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
  // Only authored, same-folder paths can be global menu destinations. The
  // report default is explicitly territorial; an existing legacy query stays legacy.
  const globalPaths={home:['inicio.html'],report:['index.html'],method:['index.html'],guide:['guia.html'],glossary:['glossario.html'],about:['sobre.html','about.html','acerca.html'],cite:['citar.html','cite.html']};
  function globalHref(kind,target,input=''){
    if(!Object.hasOwn(globalPaths,kind)||!globalPaths[kind].includes(target))return null;
    const q=context(input),defaultQuery='ano=2025&uf=0&grupo=all';
    if(kind==='report'||kind==='method'){
      const suffix=q.size?q.toString():defaultQuery;
      const anchor=kind==='method'?(q.size&&!q.has('uf')?'#metodo':'#territorialMethods'):'';
      return target+'?'+suffix+anchor;
    }
    return target+(q.size?'?'+q.toString():'');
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
    for(const a of doc.querySelectorAll('[data-om-nav][data-om-target]')){
      const target=globalHref(a.getAttribute('data-om-nav'),a.getAttribute('data-om-target'),query);
      if(target!==null)a.setAttribute('href',target);
    }
    for(const a of doc.querySelectorAll('[data-glossary-term]')){
      const term=a.dataset?.glossaryTerm,anchor=a.dataset?.glossaryReturn;
      if(!term||!/^(?:todos|[a-z][a-z0-9-]*)$/.test(term)||!['visao','infantil','perfis','metodo','territorialProfile','territorialMethods','comparisonHost','mapHost','trendHost','stdHost'].includes(anchor))continue;
      const params=new URLSearchParams(query);params.set('retorno',anchor);
      a.setAttribute('href','glossario.html?'+params.toString()+(term==='todos'?'':'#termo-'+term));
    }
  }
  return {context,globalHref,refresh};
});

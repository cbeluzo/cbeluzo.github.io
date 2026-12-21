/* Preserve only supported report parameters between the report and editorial pages. */
(function(root,factory){
  const api=factory();
  if(typeof module==='object'&&module.exports)module.exports=api;
  else{
    root.MortalidadeProjectNav=api;
    api.refresh();
    api.mountMenu(root,document);
    root.addEventListener('popstate',()=>api.refresh());
  }
})(typeof globalThis!=='undefined'?globalThis:this,function(){
  'use strict';
  const keys=['ano','uf','grupo','edicao','sexo','cmp','cmp_uf','cmp_cid','cmp_map','cmp_metric','serie','serie_cid','serie_ind','pad','pad_cid','pad_view','pad_scope','rank_level','cid_catalog'];
  function context(input=''){
    const source=new URLSearchParams(input),out=new URLSearchParams();
    for(const key of keys){
      const value=source.get(key);
      if(value!==null&&value.length>0&&value.length<=200&&(/^[A-Za-z0-9+,\-]+$/.test(value)||(['cmp_cid','serie_cid','pad_cid'].includes(key)&&/^(?:chapter|block|supplement|residual):[A-Za-z0-9:\-]+$/.test(value))))out.set(key,value);
    }
    return out;
  }
  // Only authored, same-folder paths can be global menu destinations. The
  // report default is explicitly territorial; an existing legacy query stays legacy.
  const globalPaths={home:['inicio.html'],report:['index.html'],method:['index.html'],guide:['guia.html'],explore:['explorar.html'],comparison:['index.html'],map:['index.html'],series:['index.html'],standard:['index.html'],glossary:['glossario.html'],about:['sobre.html','about.html','acerca.html'],cite:['citar.html','cite.html']};
  const modules={comparison:[['cmp'],'comparisonHost'],map:[['cmp','cmp_map'],'mapHost'],series:[['serie'],'trendHost'],standard:[['pad'],'stdHost']};
  function globalHref(kind,target,input=''){
    if(!Object.hasOwn(globalPaths,kind)||!globalPaths[kind].includes(target))return null;
    const q=context(input),defaultQuery='ano=2025&uf=0&grupo=all';
    if(Object.hasOwn(modules,kind)){
      // An analytical module is territorial. An explicitly selected national year
      // or compatible age group carries over, with Brazil as the territorial default.
      if(!q.has('ano'))q.set('ano','2025');
      if(!q.has('uf'))q.set('uf','0');
      if(!q.has('grupo'))q.set('grupo','all');
      for(const key of modules[kind][0])q.set(key,'1');
      return target+'?'+context(q).toString()+'#'+modules[kind][1];
    }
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
  function mountMenu(w,d){
    const details=d.getElementById('omNavDisclosure'),toggle=d.getElementById('omNavToggle'),close=d.getElementById('omNavClose');
    if(!details||!toggle||!close)return;
    const wide=w.matchMedia('(min-width:1280px)');
    function setOpen(open,restore=false){
      details.open=open;
      if(restore)toggle.focus();
    }
    // No localStorage, tracking or account; layout preference is per page.
    setOpen(wide.matches);
    close.hidden=false;
    close.addEventListener('click',()=>setOpen(false,true));
    wide.addEventListener('change',e=>setOpen(e.matches,details.contains(d.activeElement)&&!e.matches));
    d.addEventListener('keydown',e=>{
      if(e.key==='Escape'&&details.open&&details.contains(d.activeElement)){
        e.preventDefault();setOpen(false,true);
      }
    });
    d.addEventListener('click',e=>{
      if(details.open&&!wide.matches&&!details.contains(e.target))setOpen(false,details.contains(d.activeElement));
    });
    d.getElementById('projectNav').addEventListener('click',e=>{
      if(!wide.matches&&e.target.closest('a')&&!e.ctrlKey&&!e.metaKey&&!e.shiftKey&&!e.altKey)setOpen(false,true);
    });
  }
  return {context,globalHref,refresh,mountMenu};
});

/* OM-CR-009: local search within the frozen cause catalogue, never an estimator.
   Chapter ranges: WHO ICD-10 (2019); labels are concise navigation translations.
   Only categories present in the existing selector can be offered. */
(function(root,factory){
  const api=factory();
  if(typeof module==='object'&&module.exports)module.exports=api;
  else root.MortalidadeCIDSearch=api;
})(typeof globalThis!=='undefined'?globalThis:this,function(){
  'use strict';
  const CHAPTERS=Object.freeze([
    ['I','A00','B99','Infecções e parasitoses','Infectious and parasitic diseases','Enfermedades infecciosas y parasitarias'],
    ['II','C00','D48','Neoplasias','Neoplasms','Neoplasias'],
    ['III','D50','D89','Sangue e imunidade','Blood and immune disorders','Sangre e inmunidad'],
    ['IV','E00','E90','Endócrinas, nutricionais e metabólicas','Endocrine, nutritional and metabolic','Endocrinas, nutricionales y metabólicas'],
    ['V','F00','F99','Transtornos mentais e comportamentais','Mental and behavioural disorders','Trastornos mentales y del comportamiento'],
    ['VI','G00','G99','Sistema nervoso','Nervous system','Sistema nervioso'],
    ['VII','H00','H59','Olho e anexos','Eye and adnexa','Ojo y anexos'],
    ['VIII','H60','H95','Ouvido e mastoide','Ear and mastoid','Oído y mastoides'],
    ['IX','I00','I99','Aparelho circulatório','Circulatory system','Sistema circulatorio'],
    ['X','J00','J99','Aparelho respiratório','Respiratory system','Sistema respiratorio'],
    ['XI','K00','K93','Aparelho digestivo','Digestive system','Sistema digestivo'],
    ['XII','L00','L99','Pele e tecido subcutâneo','Skin and subcutaneous tissue','Piel y tejido subcutáneo'],
    ['XIII','M00','M99','Sistema osteomuscular e tecido conjuntivo','Musculoskeletal and connective tissue','Sistema osteomuscular y tejido conjuntivo'],
    ['XIV','N00','N99','Aparelho geniturinário','Genitourinary system','Sistema genitourinario'],
    ['XV','O00','O99','Gravidez, parto e puerpério','Pregnancy, childbirth and puerperium','Embarazo, parto y puerperio'],
    ['XVI','P00','P96','Afecções perinatais','Perinatal conditions','Afecciones perinatales'],
    ['XVII','Q00','Q99','Malformações e anomalias congênitas','Congenital anomalies','Malformaciones y anomalías congénitas'],
    ['XVIII','R00','R99','Sintomas, sinais e achados anormais','Symptoms, signs and abnormal findings','Síntomas, signos y hallazgos anormales'],
    ['XIX','S00','T99','Lesões e envenenamentos','Injuries and poisoning','Lesiones y envenenamientos'],
    ['XX','V01','Y98','Causas externas','External causes','Causas externas'],
    ['XXI','Z00','Z99','Fatores de saúde e contato com serviços','Health status and service contact','Factores de salud y contacto con servicios'],
    ['XXII','U00','U99','Códigos para propósitos especiais','Codes for special purposes','Códigos para propósitos especiales']
  ].map(Object.freeze));
  const residual=new Set(['SEM','INV']);
  const L={
    pt:{summary:'Buscar CID-10 por código ou descrição',active:'Filtros ativos',search:'Código ou descrição',placeholder:'Ex.: P36 ou septicemia',chapter:'Capítulo CID-10',all:'Todos os capítulos e residuais',residual:'Residuais (não diagnósticos)',unmapped:'Sem capítulo mapeado',current:'Causa selecionada (fora do filtro)',clear:'Limpar busca',count:n=>n+' '+(n===1?'item encontrado':'itens encontrados'),empty:'Nenhum item encontrado. A causa atual permanece selecionada.',help:'Filtra apenas o catálogo disponível; não soma causas do capítulo. Selecione uma categoria no campo de causa abaixo para atualizar a análise.'},
    en:{summary:'Search ICD-10 by code or description',active:'Filters active',search:'Code or description',placeholder:'E.g. P36 or sepsis',chapter:'ICD-10 chapter',all:'All chapters and residuals',residual:'Residuals (not diagnoses)',unmapped:'No mapped chapter',current:'Selected cause (outside filter)',clear:'Clear search',count:n=>n+' '+(n===1?'item found':'items found'),empty:'No items found. The current cause remains selected.',help:'Filters only the available catalogue; it does not aggregate causes by chapter. Select a category in the cause field below to update the analysis.'},
    es:{summary:'Buscar CIE-10 por código o descripción',active:'Filtros activos',search:'Código o descripción',placeholder:'Ej.: P36 o septicemia',chapter:'Capítulo CIE-10',all:'Todos los capítulos y residuales',residual:'Residuales (no diagnósticos)',unmapped:'Sin capítulo asignado',current:'Causa seleccionada (fuera del filtro)',clear:'Limpiar búsqueda',count:n=>n+' '+(n===1?'elemento encontrado':'elementos encontrados'),empty:'No se encontraron elementos. La causa actual permanece seleccionada.',help:'Filtra solo el catálogo disponible; no agrega causas por capítulo. Seleccione una categoría en el campo de causa de abajo para actualizar el análisis.'}
  };
  const normalize=value=>String(value??'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().trim();
  function chapterOf(code){
    if(residual.has(code))return 'residual';
    if(!/^[A-Z][0-9]{2}$/.test(code))return null;
    return CHAPTERS.find(c=>code>=c[1]&&code<=c[2])?.[0]||null;
  }
  function filterCodes(dict,query='',chapter=''){
    const tokens=normalize(query).split(/\s+/).filter(Boolean);
    return Object.keys(dict).filter(code=>{
      const chap=chapterOf(code)||'unmapped';
      return (!chapter||chap===chapter)&&tokens.every(t=>normalize(code+' '+dict[code]).includes(t));
    });
  }
  function availableChapters(dict,lang='pt'){
    const m=L[lang]||L.pt,index=lang==='en'?4:lang==='es'?5:3;
    const counts=new Map();
    for(const k of Object.keys(dict)){const chap=chapterOf(k)||'unmapped';counts.set(chap,(counts.get(chap)||0)+1);}
    return [...CHAPTERS.filter(c=>counts.has(c[0])).map(c=>({id:c[0],label:c[0]+' · '+c[index]+' ('+c[1]+'–'+c[2]+')',count:counts.get(c[0])})),
      ...['residual','unmapped'].filter(id=>counts.has(id)).map(id=>({id,label:m[id],count:counts.get(id)}))];
  }
  function mount({document:d,select,dict,lang='pt'}){
    if(!select?.parentNode||!d?.createElement||!select.id)return null;
    const m=L[lang]||L.pt,id=select.id,make=(tag,text)=>{const n=d.createElement(tag);if(text!==undefined)n.textContent=text;return n;};
    const panel=make('details');panel.className='cid-search screen-only';panel.id=id+'SearchPanel';
    const summary=make('summary',m.summary);panel.append(summary);
    const body=make('div');body.className='cid-search-body';panel.append(body);
    const input=make('input');input.type='search';input.id=id+'Search';input.placeholder=m.placeholder;input.autocomplete='off';input.maxLength=150;input.setAttribute('aria-controls',id);
    const inputLabel=make('label',m.search);inputLabel.htmlFor=input.id;body.append(inputLabel,input);
    const chapter=make('select');chapter.id=id+'Chapter';chapter.setAttribute('aria-controls',id);
    const chapterLabel=make('label',m.chapter);chapterLabel.htmlFor=chapter.id;body.append(chapterLabel,chapter);
    const opt=(value,text)=>{const o=make('option',text);o.value=value;return o;};
    chapter.append(opt('',m.all),...availableChapters(dict,lang).map(c=>opt(c.id,c.label)));
    const clear=make('button',m.clear);clear.type='button';clear.className='btn cid-search-clear';clear.id=id+'SearchClear';
    const status=make('p');status.id=id+'SearchStatus';status.className='cid-search-status';status.setAttribute('role','status');status.setAttribute('aria-live','polite');
    const help=make('p',m.help);help.className='cid-search-help';help.id=id+'SearchHelp';input.setAttribute('aria-describedby',help.id);chapter.setAttribute('aria-describedby',help.id);
    body.append(clear,status,help);
    // Leave the existing labelled native cause selector as the only analytical control.
    const label=select.previousElementSibling;
    select.parentNode.insertBefore(panel,label?.tagName==='LABEL'?label:select);
    let original=[];
    function sync(){
      // Controllers regenerate the original options when context or cause changes.
      original=Array.from(select.children,n=>n.cloneNode(true));apply();
    }
    function apply(){
      if(!original.length)return;
      const selected=select.value,query=input.value,chap=chapter.value,active=!!(normalize(query)||chap);
      const matches=new Set(filterCodes(dict,query,chap));
      const nodes=[],res=[],outside=[],seen=new Set();
      const include=o=>{
        if(seen.has(o.value))return null;
        seen.add(o.value);
        if(o.value==='total')return o.cloneNode(true);
        // Filter vocabulary, never synthesize a missing option.
        if(!matches.has(o.value)){if(o.value===selected)outside.push(o.cloneNode(true));return null;}
        if(residual.has(o.value)){res.push(o.cloneNode(true));return null;}
        return o.cloneNode(true);
      };
      for(const node of original){
        if(node.tagName==='OPTGROUP'){
          const group=node.cloneNode(false);
          for(const o of node.children){const copy=include(o);if(copy)group.append(copy);}
          if(group.children.length)nodes.push(group);
        }else if(node.tagName==='OPTION'){const copy=include(node);if(copy)nodes.push(copy);}
      }
      if(outside.length){const group=make('optgroup');group.label=m.current;group.append(...outside);nodes.splice(nodes[0]?.value==='total'?1:0,0,group);}
      if(res.length){const group=make('optgroup');group.label=m.residual;group.append(...res);nodes.push(group);}
      select.replaceChildren(...nodes);select.value=selected; // no change event, never alters the analytic cause.
      const count=[...matches].filter(k=>seen.has(k)).length;
      summary.textContent=m.summary+(active?' · '+m.active:'');
      status.textContent=count?m.count(count):m.empty;
      clear.disabled=!active;
    }
    function reset(closePanel=false){input.value='';chapter.value='';apply();if(closePanel)panel.open=false;}
    input.addEventListener('input',apply);chapter.addEventListener('change',apply);
    clear.addEventListener('click',()=>{reset();input.focus();});
    return {sync,reset};
  }
  return {CHAPTERS,chapterOf,filterCodes,availableChapters,normalize,mount,L};
});

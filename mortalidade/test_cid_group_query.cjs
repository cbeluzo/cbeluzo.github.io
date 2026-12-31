'use strict';
const assert=require('node:assert/strict');
const Q=require('./cid_group_query.js');
const version='synthetic-opas-v2',sha256='a'.repeat(64);
const ids=new Set(['chapter:I','block:A00-A09','residual:UNMAPPED','block:N80-N98','block:N99-N99']);
const context={version,sha256,isGroup:id=>ids.has(id)};
const pin='&cid_catalog_version='+version+'&cid_catalog='+sha256;
const old='&cid_catalog_version=historical-v1&cid_catalog='+'b'.repeat(64);
const data='ano=2024&uf=35&grupo=60%2B&edicao=territorial-v1&sexo=male';
let cases=0;
function check(query,valid,expected,issues=[],grouped=true){
 const input=new URLSearchParams(query),before=input.toString(),r=Q.validate(input,context);
 assert.equal(r.valid,valid,query);assert.equal(r.grouped,grouped,query);
 assert.equal(input.toString(),before,'input must not mutate');
 assert.notEqual(r.params,input);
 assert.deepEqual([...r.params],[...new URLSearchParams(expected)],query);
 assert.deepEqual(r.issues.map(x=>x.code+':'+x.parameter),issues,query);
 cases++;
}
assert.equal(Q.HASH,'cid_catalog');assert.equal(Q.VERSION,'cid_catalog_version');
for(const [prefix,id] of [['cmp','chapter:I'],['serie','block:A00-A09'],['pad','residual:UNMAPPED']]){
 const selected=data+'&'+prefix+'=1&'+prefix+'_cid='+id;
 check(selected+pin,true,selected+pin);
 check(selected,false,data,['missing:cid_catalog_version','missing:cid_catalog']);
 check(selected+'&cid_catalog='+sha256,false,data,['missing:cid_catalog_version']);
 check(selected+'&cid_catalog_version='+version,false,data,['missing:cid_catalog']);
 check(selected+old,false,data,['incompatible:cid_catalog_version','incompatible:cid_catalog']);
 check(selected+pin+'&cid_catalog='+sha256,false,data,['duplicate:cid_catalog']);
 check(selected+pin+'&cid_catalog_version='+version,false,data,['duplicate:cid_catalog_version']);
 check(selected+pin+'&'+prefix+'_cid='+id,false,data,['duplicate:'+prefix+'_cid']);
}
for(const code of ['A90','A91','B59','I84','SEM','INV','C18']){
 const q=data+'&cmp=1&cmp_cid='+code+'&serie=1&serie_ind=count&pad=1&pad_cid='+code;
 check(q,true,q,[],false);
 check(q+pin,false,q,['unexpected:cid_catalog_version','unexpected:cid_catalog'],false);
}
for(const rank of ['chapter','block']){
 const q=data+'&rank_level='+rank;
 check(q+pin,true,q+pin);
 check(q,false,data,['missing:cid_catalog_version','missing:cid_catalog']);
 check(q+pin+'&rank_level='+rank,false,data,['duplicate:rank_level']);
}
check(data+'&rank_level=category'+pin,false,data,['invalid_rank:rank_level']);
check(data+'&rank_level='+pin,false,data,['invalid_rank:rank_level']);
check(data+'&cmp=1&cmp_cid=block:N80-N99'+pin,false,data,['unknown_group:cmp_cid']);
check(data+'&serie=1&serie_cid=supplement:old:removed'+pin,false,data,['unknown_group:serie_cid']);
check(data+'&pad=1&pad_cid=residual:OTHER'+pin,false,data,['unknown_group:pad_cid']);
check(data+'&cmp=1&cmp_cid=chapter:'+pin,false,data,['unknown_group:cmp_cid']);
check(data+'&cmp=1&cmp_cid=B59&cmp_cid=chapter:I'+pin,false,data,['duplicate:cmp_cid','unknown_group:cmp_cid']);
check(data+'&cmp=1&cmp_cid=chapter:I&cmp_cid=B59'+pin,false,data,['duplicate:cmp_cid','unknown_group:cmp_cid']);
const mixed=data+'&cmp=1&cmp_cid=chapter:I&cmp_map=1&cmp_metric=count&cmp_uf=33&serie=1&serie_cid=B59&serie_ind=share&pad=1&pad_cid=block:N80-N98&pad_view=series&rank_level=block&future_filter=x&future_filter=y';
const kept=data+'&serie=1&serie_cid=B59&serie_ind=share&future_filter=x&future_filter=y';
check(mixed+pin,true,mixed+pin);
check(mixed+old,false,kept,['incompatible:cid_catalog_version','incompatible:cid_catalog']);
check(mixed+'&cid_catalog_version=&cid_catalog=',false,kept,['missing:cid_catalog_version','missing:cid_catalog']);
check(mixed+pin+'&pad_cid=block:N99-N99',false,kept,['duplicate:pad_cid']);
check(data+'&cmp=1&cmp_cid=A91&cmp_cid=B59',true,data+'&cmp=1&cmp_cid=A91&cmp_cid=B59',[],false); // individual duplicates belong to existing validators
check(data,true,data,[],false);
check(data+'&cid_catalog='+sha256,false,data,['unexpected:cid_catalog'],false);
check(data+'&cid_catalog_version='+version+'&cid_catalog_version='+version,false,data,['duplicate:cid_catalog_version','unexpected:cid_catalog_version'],false);
// Each identity component is independently mandatory, even for an unchanged ID.
const sameId=data+'&cmp=1&cmp_cid=chapter:I';
check(sameId+'&cid_catalog_version='+version+'&cid_catalog='+'b'.repeat(64),false,data,['incompatible:cid_catalog']);
check(sameId+'&cid_catalog_version=historical-v1&cid_catalog='+sha256,false,data,['incompatible:cid_catalog_version']);
check(sameId+pin+'&cid_catalog='+'b'.repeat(64),false,data,['duplicate:cid_catalog']);
check(sameId+pin+'&cid_catalog_version=historical-v1',false,data,['duplicate:cid_catalog_version']);
check(data+'&rank_level=chapter&rank_level=category'+pin,false,data,['duplicate:rank_level','invalid_rank:rank_level']);
check(data+'&cmp=1&cmp_cid=B59&rank_level=block'+old,false,data+'&cmp=1&cmp_cid=B59',['incompatible:cid_catalog_version','incompatible:cid_catalog']);
assert.throws(()=>Q.validate(data,{}),/Invalid catalogue context/);
assert.throws(()=>Q.validate(data,{...context,sha256:'bad'}),/Invalid catalogue context/);
assert.throws(()=>Q.validate(data,{...context,isGroup:null}),/Invalid catalogue context/);
console.log('B2.04: '+cases+' pure grouped-query cases + 3 invalid-context checks PASS');

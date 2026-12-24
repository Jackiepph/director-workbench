/*
 * 导演工作台 · Director Workbench (DWB)
 * Copyright (c) 2026 二次元bug
 * Repository: https://github.com/Jackiepph/director-workbench
 * License: PolyForm-Noncommercial-1.0.0 (Non-Commercial Open Source)
 */
'use strict';
const fs=require('node:fs');
const path=require('node:path');
const {createHash,randomUUID}=require('node:crypto');
const format='director-workbench.platforms';
const maxBytes=2*1024*1024;

function siteInfo(site){
  if(!site || typeof site.name!=='string' || !site.name.trim() || site.name.length>160)throw Error('平台名称无效');
  const url=new URL(site.url);
  if(!['http:','https:'].includes(url.protocol) || url.username || url.password || url.href.length>8192)throw Error('请输入不含账户密码的 HTTP 或 HTTPS 网址');
  if(typeof site.rule!=='string' || !site.rule.trim() || site.rule.length>512)throw Error('下载文件夹规则无效');
  return {name:site.name.trim(),url:url.href,kind:String(site.kind||'自定义').slice(0,80),rule:site.rule.trim()};
}
function readFile(file){
  if(fs.statSync(file).size>maxBytes)throw Error('网站配置文件超过 2 MB');
  const data=JSON.parse(fs.readFileSync(file,'utf8').replace(/^\uFEFF/,''));
  if(data.format!==format || data.version!==1 || !Array.isArray(data.sites))throw Error('请选择导演工作台导出的网站配置文件');
  return {sites:data.sites.map(siteInfo),complete:data.complete===true};
}
function writeFile(file,sites,complete=false){
  const data=JSON.stringify({format,version:1,...(complete?{complete:true}:{}),sites:sites.map(siteInfo)},null,2);
  if(Buffer.byteLength(data)>maxBytes)throw Error('网站配置超过 2 MB');
  const tmp=path.join(path.dirname(file),'.dw-platforms-'+randomUUID()+'.tmp');
  try{fs.writeFileSync(tmp,data,{flag:'wx'});fs.renameSync(tmp,file);}
  finally{fs.rmSync(tmp,{force:true});}
}
module.exports=function platformCatalog(profile,defaults){
  const file=path.join(profile,'external-platforms.json');
  const builtin=defaults.map(site=>({...site,...siteInfo(site)}));
  function list(){
    if(!fs.existsSync(file))return builtin.slice();
    const {sites:saved,complete}=readFile(file);
    const sites=complete?saved:[...builtin,...saved.filter(s=>!builtin.some(b=>b.url===s.url))];
    return sites.map(site=>{
      const original=builtin.find(b=>b.url===site.url);
      if(original)return {...original,...site};
      const hash=createHash('sha256').update(site.url).digest('hex').slice(0,24);
      return {...site,id:'pf_'+hash,partition:'persist:site-'+hash};
    });
  }
  function save(sites){fs.mkdirSync(profile,{recursive:true});writeFile(file,sites,true);}
  function merge(incoming){
    const all=list(),base=all.length;
    for(const site of incoming){
      if(all.some(old=>old.url===site.url || old.name.toLowerCase()===site.name.toLowerCase()))continue;
      all.push(site);
    }
    const added=all.length-base;
    if(added)save(all);
    return {sites:list(),added,skipped:incoming.length-added};
  }
  return {
    list,
    add(site){
      const result=merge([siteInfo(site)]);
      if(!result.added)throw Error('该名称或网址已在平台列表中');
      return result;
    },
    remove(id){
      const all=list(),remaining=all.filter(site=>site.id!==id);
      if(remaining.length===all.length)throw Error('该网站已移除');
      save(remaining);return {sites:remaining};
    },
    importFile(source){return merge(readFile(source).sites);},
    exportFile(destination){
      if(!path.relative(file,destination))throw Error('请选择本机平台配置以外的备份位置');
      const sites=list();writeFile(destination,sites);return {count:sites.length};
    }
  };
};

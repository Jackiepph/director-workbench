/*
 * 导演工作台 · Director Workbench (DWB)
 * Copyright (c) 2026 二次元bug
 * Repository: https://github.com/Jackiepph/director-workbench
 * License: PolyForm-Noncommercial-1.0.0 (Non-Commercial Open Source)
 */
'use strict';
const fs=require('node:fs'),path=require('node:path');
const {pathToFileURL}=require('node:url');
const indexPath=root=>path.join(root,'历史生成','.external-downloads.json');
function read(root){
  const file=indexPath(root);
  return fs.existsSync(file)?JSON.parse(fs.readFileSync(file,'utf8')):{};
}
function remember(root,file,platform,previous){
  try{
    const rows=read(root),id=path.relative(root,file);
    if(previous)delete rows[path.relative(root,previous)];
    rows[id]=platform||'';
    const index=indexPath(root);
    fs.mkdirSync(path.dirname(index),{recursive:true});
    fs.writeFileSync(index+'.tmp',JSON.stringify(rows));fs.renameSync(index+'.tmp',index);
  }catch(e){console.warn('保存外部素材来源失败',e.message);}
}
function platformFor(root,file){
  try{return read(root)[path.relative(root,file)]||'';}catch{return '';}
}
function sourceInfo(value,sites){
  const stored=typeof value==='string'?{host:value}:value||{};
  const host=String(stored.host||'').toLowerCase().replace(/^www\./,'');
  const site=stored.id ? sites.find(s=>s.id===stored.id) : sites.find(s=>{
    const domain=new URL(s.url).hostname.toLowerCase().replace(/^www\./,'');
    return domain===host || host.endsWith('.'+domain) || s.name===stored.host;
  });
  return {platform:site?.name||stored.name||stored.host||'',platformId:site?.id||stored.id||host||''};
}
function list(root,activeFiles,sites=[]){
  let records={};
  try{records=read(root);}catch(e){console.warn('读取外部素材来源失败',e.message);}
  const inbox=path.join(root,'08_external_refs','_inbox');
  if(fs.existsSync(inbox))for(const it of fs.readdirSync(inbox,{withFileTypes:true})){
    if(it.isFile())records[path.relative(root,path.join(inbox,it.name))]??='';
  }
  const result=[];
  for(const [relative,platform] of Object.entries(records)){
    const file=path.resolve(root,relative),rel=path.relative(root,file);
    if(rel.startsWith('..'+path.sep)||rel==='..'||path.isAbsolute(rel))continue;
    if(!/\.(png|jpe?g|gif|bmp|webp|avif|mp4|webm|mov|m4v|mkv|mp3|wav|aac|m4a|flac|ogg)$/i.test(file))continue;
    if(activeFiles?.has(file))continue;
    let stat;try{stat=fs.statSync(file,{throwIfNoEntry:false});}catch{continue;}
    if(!stat?.isFile())continue;
    result.push({name:path.basename(file),localAbsPath:file,previewUrl:pathToFileURL(file).href,source:'external',...sourceInfo(platform,sites),
      bytes:stat.size,mtime:stat.mtimeMs,kind:/\.(mp4|webm|mov|m4v|mkv)$/i.test(file)?'video':/\.(mp3|wav|aac|m4a|flac|ogg)$/i.test(file)?'audio':'image'});
  }
  return result;
}
module.exports={list,remember,platformFor,sourceInfo};

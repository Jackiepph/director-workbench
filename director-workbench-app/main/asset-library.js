/*
 * 导演工作台 · Director Workbench (DWB)
 * Copyright (c) 2026 二次元bug
 * Repository: https://github.com/Jackiepph/director-workbench
 * License: PolyForm-Noncommercial-1.0.0 (Non-Commercial Open Source)
 */
'use strict';
const fs=require('node:fs');
const path=require('node:path');
const {pathToFileURL,fileURLToPath}=require('node:url');

const labels={chr:'角色',scene:'场景',prop:'道具',audio:'音频',mood:'氛围',color:'色彩',ref:'参考'};
const media=/\.(png|jpe?g|webp|gif|avif|bmp|svg|mp4|mov|m4v|webm|mkv|mp3|aac|m4a|wav|flac|ogg)$/i;
function category(value,name){
  for(const candidate of [].concat(value)){
    const key=String(candidate||'').replace(/^(?:asset_|g_)/,'');
    if(Object.hasOwn(labels,key))return key;
    const match=Object.keys(labels).find(k=>labels[k]===key);
    if(match)return match;
  }
  return /\.(mp3|aac|m4a|wav|flac|ogg)$/i.test(name)?'audio':'ref';
}
function metadata(root,project,data){
  const info=new Map();
  if(data){
    for(const entry of data.cards||[]){
      if(entry.stage!=='04')continue;
      const c=entry.card||{};
      for(const v of [c,...(c.versions||[]).map(v=>v.media),...(c.alts||[])].filter(Boolean)){
        const raw=v.path||v.localPath||v.url||v.mediaUrl;
        if(!raw)continue;
        let loc;
        try{loc=/^file:/i.test(raw)?fileURLToPath(raw):path.resolve(project,raw);}catch{continue;}
        const relative=path.relative(root,loc);
        if(relative.startsWith('..')||path.isAbsolute(relative))continue;
        info.set(relative.toLowerCase(),{kind:category([c.asset?.kind,entry.group,c.type,relative.split(path.sep)[0]],loc),title:c.title});
      }
    }
  }
  return info;
}
function mediaItem(root,info,full,name,size){
  const rel=path.relative(root,full), known=info.get(rel.toLowerCase());
  const kind=known?.kind||category(rel.split(path.sep)[0],name);
  return {name,rel,path:full,size,kind,cat:labels[kind],title:known?.title};
}
// Synchronous API retained for existing module consumers.
function files(root,project){
  if(!fs.existsSync(root))return [];
  const snapshot=project && path.join(project,'.dw_cards.json');
  const info=metadata(root,project,snapshot && fs.existsSync(snapshot) && JSON.parse(fs.readFileSync(snapshot,'utf8')));
  const result=[];
  function walk(dir,depth){
    for(const entry of fs.readdirSync(dir,{withFileTypes:true})){
      if(entry.name.startsWith('.')||entry.isSymbolicLink())continue;
      const full=path.join(dir,entry.name);
      if(entry.isDirectory()){if(depth<5)walk(full,depth+1);continue;}
      if(!entry.isFile()||!media.test(entry.name))continue;
      result.push(mediaItem(root,info,full,entry.name,fs.statSync(full).size));
    }
  }
  walk(root,0);
  return result;
}
const fsp=fs.promises;
const {walkFiles,mapLimit}=require('./media-index');
const {readSnapshot:snapshot}=require('./project-store');
async function filesAsync(root,project){
  const info=metadata(root,project,project && await snapshot(project));
  const items=[];
  for await(const file of walkFiles([root],{maxDepth:5,skipHidden:true})){
    if(media.test(file.name))items.push(file);
  }
  return (await mapLimit(items,16,async file=>{
    const stat=await fsp.stat(file.path).catch(err=>{if(err.code!=='ENOENT')throw err;});
    return stat && mediaItem(root,info,file.path,file.name,stat.size);
  })).filter(Boolean);
}
async function copy(items,keys,field,root){
  const byKey=new Map();
  for(const it of items)if(!byKey.has(it[field]))byKey.set(it[field],it);
  const selected=[...new Set(keys)].map(key=>byKey.get(key));
  if(!selected.length||selected.some(it=>!it))throw Error('所选文件已变化，请刷新后重选');
  await fsp.mkdir(root,{recursive:true});
  if((await fsp.lstat(root)).isSymbolicLink())throw Error('素材目录不能为链接');
  const copied=[];
  try{
    for(const it of selected){
      const dir=path.join(root,it.kind);
      await fsp.mkdir(dir,{recursive:true});
      if((await fsp.lstat(dir)).isSymbolicLink())throw Error('分类目录不能为链接');
      const {name,ext}=path.parse(it.name);
      for(let n=0;;n++){
        const file=path.join(dir,n?name+' ('+n+')'+ext:it.name);
        try{await fsp.copyFile(it.path,file,fs.constants.COPYFILE_EXCL);}
        catch(err){if(err.code==='EEXIST')continue;throw err;}
        copied.push({...it,path:file,url:pathToFileURL(file).href,name:path.basename(file)});break;
      }
    }
    return copied;
  }catch(err){await Promise.allSettled(copied.map(it=>fsp.unlink(it.path)));throw err;}
}
async function projectCards(project){
  const data=await snapshot(project);
  const root=path.join(project,'04_assets');
  const realRoot=await fsp.realpath(root).catch(()=>null);
  return mapLimit((data.cards||[]).filter(e=>e.stage==='04'),16,async entry=>{
    const c=entry.card||{}, v=(c.versions||[]).find(v=>v.v===c.cur)||c.versions?.at(-1);
    const kind=category([c.asset?.kind,entry.group,c.type],c.title||'');
    const item={cardId:entry.id,title:c.title||entry.id,kind,cat:labels[kind],name:c.title||entry.id,size:0,path:''};
    if(!realRoot)return item;
    for(const raw of [c.localPath,c.mediaUrl,v?.media?.path,v?.media?.url,c.path,c.url,...(c.alts||[]).map(a=>a.path||a.url)]){
      if(typeof raw!=='string'||!raw)continue;
      try{
        const src=/^file:/i.test(raw)?fileURLToPath(raw):raw;
        let loc=path.resolve(project,src);
        if(data.project?.root && path.isAbsolute(src)){
          const rel=path.relative(data.project.root,src);
          if(!rel.startsWith('..')&&!path.isAbsolute(rel))loc=path.join(project,rel);
        }
        const real=await fsp.realpath(loc),rel=path.relative(realRoot,real);
        if(rel.startsWith('..')||path.isAbsolute(rel)||!media.test(real))continue;
        const stat=await fsp.stat(real);
        if(stat.isFile())return {...item,path:real,rel,name:path.basename(real),size:stat.size};
      }catch{/* Older versions may only have a URL or a missing original. */}
    }
    return item;
  });
}
module.exports={files,filesAsync,copy,projectCards};

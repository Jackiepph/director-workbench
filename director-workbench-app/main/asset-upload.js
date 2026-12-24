/*
 * 导演工作台 · Director Workbench (DWB)
 * Copyright (c) 2026 二次元bug
 * Repository: https://github.com/Jackiepph/director-workbench
 * License: PolyForm-Noncommercial-1.0.0 (Non-Commercial Open Source)
 */
'use strict';
const fs=require('node:fs/promises');
const {constants}=require('node:fs');
const path=require('node:path');
const {randomUUID}=require('node:crypto');
const {pathToFileURL}=require('node:url');

const stageFolders={'00':'00_refs','01':'01_director_intent','02':'02_script','03':'03_shotlist','05':'05_storyboard','06':'06_shots','07':'07_post_output','08':'08_external_refs'};
const allowed=new Set(['chr','scene','prop','audio','mood','color','ref']);

module.exports=function registerAssetUpload(ipcMain,mainWindow,cardsDir){
  const batches=new Map(),reserved=new Set();

  ipcMain.handle('dw:scan-project-media',async(event,project)=>{
    if(event.sender!==mainWindow()?.webContents || !project?.name)throw Error('请选择项目');
    return scanProjectMedia(cardsDir(project),reserved);
  });

  ipcMain.handle('dw:prepare-asset-upload',async(event,{project,kind,sources,stage='04'})=>{
    if(event.sender!==mainWindow()?.webContents || !project?.name || !(stage==='04'?allowed.has(kind):Object.hasOwn(stageFolders,stage)))throw Error('请选择当前项目的资产分类');
    if(!Array.isArray(sources)||!sources.length)throw Error('请选择本地素材文件');
    const root=cardsDir(project),folder=stage==='04'?path.join(root,'04_assets',kind):path.join(root,stageFolders[stage]),files=[];
    await fs.mkdir(folder,{recursive:true});
    try{
      for(const source of sources){
        const pasted=source && typeof source==='object';
        if(pasted && (typeof source.text!=='string' || !source.text.trim() || Buffer.byteLength(source.text)>4*1024*1024))throw Error('粘贴文本为空或超过 4 MB');
        if(!pasted && (typeof source!=='string' || !path.isAbsolute(source)))throw Error('无法读取本地文件，请重新选择');
        const name=pasted?'粘贴文本.txt':path.basename(source),extension=path.extname(name),stem=path.basename(name,extension);
        const stat=pasted?null:await fs.stat(source);
        if(stat && !stat.isFile())throw Error(name+' 不是文件');
        for(let n=0;;n++){
          const dest=path.join(folder,n?stem+' ('+n+')'+extension:name);
          if(reserved.has(dest))continue;
          reserved.add(dest);
          try{
            if(pasted)await fs.writeFile(dest,source.text,{flag:'wx'});
            else await fs.copyFile(source,dest,constants.COPYFILE_EXCL);
          }
          catch(err){reserved.delete(dest);if(err.code==='EEXIST')continue;throw err;}
          files.push({name,path:dest,url:pathToFileURL(dest).href,size:stat?.size??Buffer.byteLength(source.text)});
          break;
        }
      }
      const token=randomUUID();batches.set(token,files);
      return {token,files};
    }catch(err){
      try{await Promise.all(files.map(file=>fs.unlink(file.path)));}finally{for(const file of files)reserved.delete(file.path);}
      throw err;
    }
  });
  ipcMain.handle('dw:finish-asset-upload',async(event,{token,saved})=>{
    if(event.sender!==mainWindow()?.webContents)throw Error('请在主窗口完成入库');
    const files=batches.get(token);
    if(!files)return;
    if(!saved)await Promise.all(files.map(file=>fs.rm(file.path,{force:true})));
    for(const file of files)reserved.delete(file.path);
    batches.delete(token);
  });
};

// V1.00 used the board's old :03 suffix to construct a storyboard even inside the asset stage.
module.exports.recoverLegacyAsset=async function(item,root){
  const card=item?.card,kind=String(item?.group||'').replace(/^g_/,'');
  if(item?.stage!=='04' || !allowed.has(kind) || card?.type!=='storyboard' || card.asset || !/^sb_new_/.test(card.id))return;
  const version=card.versions?.at(-1);
  if(!version || version.media || !/手动上传|外部平台/.test(version.src||'') || card.sb?.bindings?.length || card.sb?.genMode)return;
  const source=card.localPath || card.fields?.find(f=>f[0]==='文件')?.[1];
  if(!source || !path.isAbsolute(source) || path.relative(path.join(root,'04_assets','uploads'),path.dirname(source)))return;
  let stat;
  try{stat=await fs.stat(source);}catch{return;}
  if(!stat.isFile())return;
  const name=path.basename(source),url=pathToFileURL(source).href;
  const isVid=/\.(mp4|mov|webm|mkv|m4v|avi)$/i.test(name),isImg=/\.(png|jpg|jpeg|bmp|gif|webp|avif|svg)$/i.test(name);
  version.media={name,path:source,url,size:stat.size,isImg,isVid,src:version.src,at:version.at};
  card.type='asset_'+kind;card.board=item.board;card.stage='04';
  card.asset={kind,refs:[],variants:[],anchored:[],mutable:[]};
  card.mediaUrl=url;card.thumbKind=isVid?'video':'ref';card.__dwMediaKind298=card.mediaKind=isVid?'video':isImg?'image':'file';
  if(isVid)card.video={...card.video,url,dur:card.dur||3};
  if(kind==='audio')card.asset.audio={type:'',drives:[],dur:card.dur||0};
};

async function scanProjectMedia(root,pending){
  const folders=[...Object.entries(stageFolders),['00','00_idea'],['01','01_intent'],['04','audio'],['06','06_video'],['07','07_delivery'],['04','04_assets']];
  const files=[];
  async function visit(stage,dir,rel,kind){
    let entries;
    try{entries=await fs.readdir(dir,{withFileTypes:true});}catch(e){if(e.code==='ENOENT')return;throw e;}
    for(const entry of entries){
      const name=entry.name,fp=path.join(dir,name),key=rel+'/'+name;
      if(entry.isDirectory()&&name.startsWith('_')||/^[.~]|^(?:历史版本|历史生成|缩略图|备选素材|缓存|备份|thumbs|cache|backup)$/i.test(name)||name==='剧本.md'&&stage==='02')continue;
      if(entry.isDirectory()){await visit(stage,fp,key,kind||(stage==='04'&&allowed.has(name)?name:undefined));continue;}
      if(!entry.isFile() || pending.has(fp) || !/\.(?:png|jpe?g|gif|webp|bmp|avif|svg|mp4|mov|webm|m4v|mkv|avi|wav|mp3|flac|aac|m4a|ogg|txt|md|fountain|docx|csv|pdf)$/i.test(name))continue;
      try{
        const stat=await fs.stat(fp);
        files.push({stage,category:kind||'ref',rel:key,name,path:fp,url:pathToFileURL(fp).href,size:stat.size,mtime:stat.mtimeMs});
      }catch(e){if(e.code!=='ENOENT')throw e;}
    }
  }
  for(const [stage,dir] of folders){
    const fp=path.join(root,dir);
    try{if(!(await fs.lstat(fp)).isDirectory())continue;}catch(e){if(e.code==='ENOENT')continue;throw e;}
    await visit(stage,fp,dir,dir==='audio'?'audio':undefined);
  }
  return files.sort((a,b)=>a.rel.localeCompare(b.rel,'zh',{numeric:true}));
}

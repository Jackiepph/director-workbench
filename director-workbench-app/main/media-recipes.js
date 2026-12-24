/*
 * 导演工作台 · Director Workbench (DWB)
 * Copyright (c) 2026 二次元bug
 * Repository: https://github.com/Jackiepph/director-workbench
 * License: PolyForm-Noncommercial-1.0.0 (Non-Commercial Open Source)
 */
const fs=require('node:fs/promises');
const path=require('node:path');
const {createHash,randomUUID}=require('node:crypto');
const {fileURLToPath}=require('node:url');

// History can return a different spelling of a file URL. Never match by basename.
async function mediaKey(value){
  if(typeof value!=='string'||!value)return '';
  if(/^file:/i.test(value)){try{value=fileURLToPath(value);}catch{return '';}}
  if(path.isAbsolute(value)){
    value=path.normalize(value);
    if(!value.startsWith('\\\\')){
      try{const st=await fs.stat(value);value+='\n'+st.size+':'+st.mtimeMs;}catch{return '';}
    }
    if(process.platform==='win32')value=value.toLowerCase();
  }else if(!/^(https?:|data:(image|video|audio)\/)/i.test(value))return '';
  return createHash('sha256').update(value).digest('hex')+'.json';
}
function aliases(p){
  return [...new Set([p.localPath,p.localAbsPath,p.path,p.fileUrl,p.url,p.mediaUrl,p.previewUrl,
    ...(p.fileUrls||[]),...(p.urls||[])].filter(x=>typeof x==='string'&&x))];
}
module.exports=function mediaRecipes(root){
  async function keys(p){return [...new Set((await Promise.all(aliases(p).map(mediaKey))).filter(Boolean))];}
  return {
    async remember(p,recipe){
      const names=await keys(p);
      if(!names.length)return;
      const data=JSON.stringify(recipe);
      await fs.mkdir(root,{recursive:true});
      await Promise.all(names.map(async name=>{
        const dest=path.join(root,name),temp=dest+'.'+randomUUID();
        try{await fs.writeFile(temp,data);await fs.rename(temp,dest);}
        finally{await fs.rm(temp,{force:true});}
      }));
    },
    async find(p){
      for(const name of await keys(p)){
        try{return JSON.parse(await fs.readFile(path.join(root,name),'utf8'));}
        catch(err){if(err.code!=='ENOENT')console.warn('读取素材生成记录失败',err.message);}
      }
      return undefined;
    }
  };
};

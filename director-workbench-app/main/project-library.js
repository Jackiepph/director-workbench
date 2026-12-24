/*
 * 导演工作台 · Director Workbench (DWB)
 * Copyright (c) 2026 二次元bug
 * Repository: https://github.com/Jackiepph/director-workbench
 * License: PolyForm-Noncommercial-1.0.0 (Non-Commercial Open Source)
 */
const fs=require('node:fs');
const path=require('node:path');

module.exports=function projectLibrary(app,inheritedConfig=null){
  const config=path.join(app.getPath('userData'),'project-library.json');
  let active;
  function root(){
    if(active)return active;
    const selectedConfig = fs.existsSync(config) ? config : inheritedConfig;
    if(selectedConfig && fs.existsSync(selectedConfig)){
      const saved=JSON.parse(fs.readFileSync(selectedConfig,'utf8')).root;
      if(!path.isAbsolute(saved))throw Error('项目库路径无效，请重新选择');
      active=path.resolve(saved);
    }else{
      active=path.join(app.getPath('documents'),'导演工作台','project');
      fs.mkdirSync(active,{recursive:true});
    }
    return active;
  }
  function preferred(){
    return fs.existsSync(config)?path.resolve(JSON.parse(fs.readFileSync(config,'utf8')).root):root();
  }
  const isProject=dir=>['.dw_project.json','.dw_cards.json'].some(file=>fs.existsSync(path.join(dir,file)));
  // A folder copied from another machine may have a custom library name.
  function location(directory){
    if(!directory || !path.isAbsolute(directory))throw Error('请选择绝对路径');
    const dir=path.resolve(directory);
    if(isProject(dir))throw Error('选中的是单个创意，请选它的上一级项目库');
    if(!fs.statSync(dir).isDirectory())throw Error('请选择文件夹');
    if(!path.relative(root(),dir) || !path.relative(preferred(),dir) || path.basename(dir).toLowerCase()==='project')return dir;
    const child=path.join(dir,'project');
    if(fs.existsSync(child)){
      if(!fs.statSync(child).isDirectory() || isProject(child))throw Error('所选目录中已有同名 project 文件或创意');
      return child;
    }
    const entries=fs.readdirSync(dir,{withFileTypes:true});
    if(entries.some(e=>e.isDirectory() && (e.name==='_public_assets' || isProject(path.join(dir,e.name)))))return dir;
    return child;
  }
  function select(directory){
    if(!path.isAbsolute(directory))throw Error('请选择项目库目录');
    const selected=path.resolve(directory);
    if(['.dw_project.json','.dw_cards.json'].some(name=>fs.existsSync(path.join(selected,name))))throw Error('请选择这个项目的上一级目录');
    root(); // Keep pending writes in the active library until the program restarts.
    fs.accessSync(selected,fs.constants.W_OK);
    fs.mkdirSync(path.dirname(config),{recursive:true});
    fs.writeFileSync(config+'.tmp',JSON.stringify({root:selected}));
    fs.renameSync(config+'.tmp',config);
    return selected;
  }
  const fsp=fs.promises;
  async function preferredAsync(){
    try{return path.resolve(JSON.parse(await fsp.readFile(config,'utf8')).root);}
    catch(err){if(err.code==='ENOENT')return root();throw err;}
  }
  async function projectAt(dir){
    const markers=await Promise.all(['.dw_project.json','.dw_cards.json'].map(file=>
      fsp.access(path.join(dir,file)).then(()=>true,()=>false)));
    return markers.includes(true);
  }
  async function locationAsync(directory){
    if(!directory || !path.isAbsolute(directory))throw Error('请选择绝对路径');
    const dir=path.resolve(directory);
    if(await projectAt(dir))throw Error('选中的是单个创意，请选它的上一级项目库');
    if(!(await fsp.stat(dir)).isDirectory())throw Error('请选择文件夹');
    if(!path.relative(root(),dir) || !path.relative(await preferredAsync(),dir) || path.basename(dir).toLowerCase()==='project')return dir;
    const child=path.join(dir,'project');
    const stat=await fsp.stat(child).catch(err=>{if(err.code!=='ENOENT')throw err;});
    if(stat){
      if(!stat.isDirectory() || await projectAt(child))throw Error('所选目录中已有同名 project 文件或创意');
      return child;
    }
    const entries=await fsp.readdir(dir,{withFileTypes:true});
    for(const entry of entries){
      if(entry.isDirectory() && (entry.name==='_public_assets' || await projectAt(path.join(dir,entry.name))))return dir;
    }
    return child;
  }
  return {root,preferred,location,select,preferredAsync,locationAsync};
};

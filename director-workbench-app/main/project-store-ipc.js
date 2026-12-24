/*
 * 导演工作台 · Director Workbench (DWB)
 * Copyright (c) 2026 二次元bug
 * Repository: https://github.com/Jackiepph/director-workbench
 * License: PolyForm-Noncommercial-1.0.0 (Non-Commercial Open Source)
 */
'use strict';
const path=require('node:path');
const fs=require('node:fs/promises');
const {atomicWrite,optional,readJson}=require('./store-files');

function registerProjectStore(ipc,app,store,{projectByName,trashItem}) {
  function handle(name,action,onError={}) {
    ipc.handle('dw:'+name,async(_event,payload)=>{
      try{return await action(payload);}
      catch(error){return {ok:false,error:error.message,...onError};}
    });
  }
  handle('cards-save',store.cardsSave);
  handle('cards-load',store.cardsLoad,{cards:[],groups:{}});
  handle('cards-patch',store.cardsPatch);
  handle('project-summary',req=>store.projectSummary(req?.project || req));
  handle('project-settings',({project,delivery})=>{
    if(!project?.name)throw Error('请先选择项目');
    return store.run(project,async dir=>{
      const file=path.join(dir,'.dw_delivery.json');
      if(delivery===undefined)return {ok:true,dir,delivery:await readJson(file)};
      if(!Number.isFinite(delivery.width)||!Number.isFinite(delivery.height)||!(delivery.fps>=1 && delivery.fps<=120))throw Error('成片规格无效');
      await atomicWrite(file,JSON.stringify(delivery,null,2));
      return {ok:true,dir};
    });
  });
  const folders={'04':'04_assets','05':'05_storyboard','06':'06_shots','07':'07_delivery'};
  handle('dialogue-save',(req={})=>store.run(req.project,async dir=>{
    const stage=String(req.stage||'05').replace(/\D/g,'')||'05';
    const no=String(req.no||'S01-001').replace(/[^\w一-龥-]+/g,'_');
    const stem=path.join(dir,folders[stage]||folders['05'],'_dialogue',no);
    const data={no:req.no||'',text:req.text||'',at:new Date().toISOString(),cardId:req.cardId||'',cardTitle:req.cardTitle||'',stage};
    await atomicWrite(stem+'.txt',String(data.text));
    await atomicWrite(stem+'.json',JSON.stringify(data,null,2));
    return {ok:true,path:stem+'.json',relPath:path.relative(dir,stem+'.json').split(path.sep).join('/')};
  }));
  handle('dialogue-list',(req={})=>store.run(req.project,async dir=>{
    let stage=String(req.stage||'06').replace(/\D/g,'')||'06';
    const folder=()=>path.join(dir,folders[stage] || folders['06'],'_dialogue');
    let names=await optional(()=>fs.readdir(folder()),null);
    if(!names){stage='05';names=await optional(()=>fs.readdir(folder()),[]);}
    const items=[];
    for(const file of names.filter(n=>n.endsWith('.json'))){
      const row=await readJson(path.join(folder(),file)).catch(()=>null);
      if(row)items.push({no:row.no,text:row.text,from:stage,file});
    }
    return {ok:true,items};
  }),{items:[]});

  function scriptDocument(req,write) {
    const project=req.project || projectByName(req.name);
    return store.run(project,async root=>{
      const folder=path.resolve(root,req.dir||'02_script');
      const file=path.resolve(folder,req.file||'剧本.md');
      const rel=path.relative(root,file);
      if(!rel || rel.startsWith('..'+path.sep)||rel==='..'||path.isAbsolute(rel)||path.dirname(file)!==folder)throw Error('无效的剧本路径');
      if(!write){
        const text=await optional(()=>fs.readFile(file,'utf8'),null);
        if(text===null)return {ok:true,text:'',found:false};
        return {ok:true,text,found:true,at:(await fs.stat(file)).mtime.toISOString()};
      }
      const text=String(req.text||''),version=String(req.version||'current');
      const safe=version.replace(/[<>:"/\\|?*\u0000-\u001f]/g,'_');
      const {name,ext}=path.parse(file);
      await atomicWrite(path.join(folder,'历史版本',name+'_'+safe+(ext||'.md')),text);
      if(!req.historyOnly)await atomicWrite(file,text);
      return {ok:true,path:file,dir:folder,version};
    });
  }
  handle('shot-history',req=>store.run(req.project,async root=>{
    const dir=path.join(root,'03_shotlist','历史版本');
    if(req.remove){
      if(!/^v\d+$/i.test(req.remove))throw Error('版本号无效');
      const file=path.join(dir,'分镜头脚本_'+req.remove+'.json');
      if(await optional(()=>fs.stat(file),null))await trashItem(file);
    }
    const items=[];
    for(const name of await optional(()=>fs.readdir(dir),[])){
      const m=/^分镜头脚本_(v\d+)\.json$/i.exec(name);
      if(!m)continue;
      const file=path.join(dir,name),data=await readJson(file);
      if(Array.isArray(data?.rows))items.push({v:m[1],at:(await fs.stat(file)).mtime.toISOString(),rows:data.rows});
    }
    return {ok:true,items:items.sort((a,b)=>Number(a.v.slice(1))-Number(b.v.slice(1)))};
  }));
  let flushing=false;
  app.on('before-quit',event=>{
    if(!store.busy())return;
    event.preventDefault();
    if(flushing)return;
    flushing=true;
    store.flush().then(()=>{flushing=false;app.quit();},error=>{
      flushing=false;
      console.error('退出前保存项目失败',error.message);
    });
  });
  return {scriptDocument};
}
module.exports={registerProjectStore};

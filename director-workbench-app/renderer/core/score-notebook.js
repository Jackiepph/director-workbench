/*
 * 导演工作台 · Director Workbench (DWB)
 * Copyright (c) 2026 二次元bug
 * Repository: https://github.com/Jackiepph/director-workbench
 * License: PolyForm-Noncommercial-1.0.0 (Non-Commercial Open Source)
 */
'use strict';
// Drafts and prompts stay in the local workbench profile, isolated by signed-in account and project.
// The timeline only receives an adopted score via the original guarded file store.
window.DWScoreLibrary=(()=>{
  let database,chain=Promise.resolve();
  const registry=new Map(),previews=new Map();
  const access=(p,k)=>window.DW_SCORE?.permission?.(p,k)??window.DW_CLOUD_UI?.getStagePermission?.(p.id,k)?.access??'edit';
  const user=()=>window.DW_CLOUD_UI?.getState?.()?.session?.user;
  const owner=()=>{const u=user();return u?String(u.id||u.username||u.name||u.role):'local'};
  function workspace(p=curProject()){
    if(!p)return {error:'请先打开工作台项目。'};
    if(!window.dwDesktop?.projectScore)return {error:'请用导演工作台桌面版打开配乐环节。'};
    const perm=access(p,'09');
    if(perm==='none')return {error:'当前账号没有 09 配乐的访问权限。'};
    const c=cardStoreProject(p),locked=!!window.__DW_isStageLocked?.('09',p);
    const key=JSON.stringify([owner(),c.id,c.root,c.name]);
    const reason=locked?'09 配乐已锁定，请解锁后修改。':perm!=='edit'?'09 配乐为只读，可试听已有版本。':'';
    return {key,title:p.title||c.name,writable:!reason,locked,perm,reason};
  }
  function requireProject(key,write=false){
    const w=workspace();
    if(!w.key||w.key!==key)throw Error(w.error||'工作台项目已切换。');
    if(write&&!w.writable)throw Error(w.reason);
    return w;
  }
  function visible(task,p=curProject()){
    return !!p && (!task.source || (access(p,task.source.stage)!=='none'&&
      (!task.source.lines.length||access(p,'03')!=='none'))) &&
      (!task.fromScript||access(p,'02')!=='none');
  }
  function store(){
    if(!database)database=new Promise((resolve,reject)=>{
      const r=indexedDB.open('dw_score_workspace_v1',1);
      r.onupgradeneeded=()=>r.result.createObjectStore('projects',{keyPath:'key'});
      r.onsuccess=()=>{r.result.onversionchange=()=>{r.result.close();database=null};resolve(r.result)};
      r.onerror=()=>{database=null;reject(r.error)};
    });
    return database
  }
  async function operation(key,draft){
    const db=await store();
    return new Promise((resolve,reject)=>{
      const tx=db.transaction('projects',draft?'readwrite':'readonly'),s=tx.objectStore('projects');
      const request=draft?s.put(draft):s.get(key);
      tx.oncomplete=()=>resolve(request.result);
      tx.onabort=()=>reject(tx.error||Error('无法保存本机配乐草稿。'))
    })
  }
  async function load(key){
    if(!registry.has(key)){
      const p=operation(key).then(data=>data&&Array.isArray(data.tasks)?data:{key,tasks:[],active:''});
      registry.set(key,p);p.catch(()=>registry.delete(key));
    }
    return registry.get(key)
  }
  async function readSaved(key){
    return registry.get(key)||operation(key);
  }
  function save(book){
    const data=structuredClone(book);
    chain=chain.catch(()=>{}).then(()=>operation(book.key,data));return chain
  }
  const lookup=key=>registry.get(key);
  const round=DWMusic.roundTime;
  function newTask(name,duration,source=null){
    const t={id:crypto.randomUUID(),name:String(name||'未命名配乐').trim().slice(0,90),duration:round(duration),source,
      versions:[],index:-1,previous:null,adopted:'',wish:'',script:'',paste:'',style:'',mode:'api',updated:Date.now()};
    if(source){
      t.script=source.shots.map(s=>s.at+'–'+s.end+' s  '+s.label+(s.desc?'  '+s.desc:'')).join('\n')+
        (source.lines.length?'\n\n对白\n'+source.lines.map(s=>s.at+'–'+s.end+' s  '+s.text).join('\n'):'');
    }
    return t
  }
  function add(t,song,origin,base){
    const c=DWMusic.checkedSong(structuredClone(song));
    if(t.duration!==c.d)throw Error('配乐长度和选区不一致，请重新对齐。');
    const v={id:crypto.randomUUID(),base:base||t.versions[t.index]?.id||'',song:c,origin,at:Date.now()};
    t.versions.push(v);t.index=t.versions.length-1;t.updated=v.at;
    return v
  }
  function range(row){
    const {scope,stamp,stage,start,end}=row;
    return {scope,stamp,stage,start,end,shots:row.shots.map(({path,...s})=>s),lines:row.lines}
  }
  function enroll(book,row,activate=true){
    const ref=range(row);
    let t;
    for(const item of book.tasks){
      const s=item.source;
      if(!s||s.scope!==ref.scope||!visible(item))continue;
      item.changed=s.stamp!==ref.stamp;
      if(!item.changed&&s.start===ref.start&&s.end===ref.end)t=item;
      if(item.previous&&row.items){
        const e=row.items.find(x=>x.id===item.previous.id);
        if(!e||e.missing||e.at!==item.previous.at||e.file!==item.previous.file){
          item.adopted='';item.previous=null;item.trackChanged=true;
        }
      }
    }
    if(!activate&&!t)return;
    if(!t){
      const label=ref.shots[0]?.label||row.title;
      const name=label+(ref.shots.length>1?' — '+ref.shots.at(-1).label:'');
      t=newTask(name,row.duration,ref);
      // Create a playable offline starting point without sending anything to a model.
      const defaultStyle=(t.duration>=45||ref.shots.length>=6)?6:2;
      add(t,DWMusic.sketch({shots:ref.shots,lines:ref.lines,duration:t.duration},defaultStyle),'镜头初稿');
      book.tasks.unshift(t);
    }
    if(activate)book.active=t.id;
    const live=previews.get(t.id)||{};
    live.paths=row.shots.map(q=>q.path||'');previews.set(t.id,live);
    return t
  }
  return {workspace,requireProject,visible,access,load,lookup,readSaved,save,add,range,enroll,newTask,previews};
})();

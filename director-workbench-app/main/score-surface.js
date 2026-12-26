/*
 * 导演工作台 · Director Workbench (DWB)
 * Copyright (c) 2026 二次元bug
 * Repository: https://github.com/Jackiepph/director-workbench
 * License: PolyForm-Noncommercial-1.0.0 (Non-Commercial Open Source)
 */
'use strict';
// One score renderer, two possible parents. Web Audio, film, history and any in-flight work
// stay in the same webContents. A renderer cannot supply a URL or select a native window.
function createScoreSurface(services,win,view,focus) {
  const {windows,requestWindow}=services;
  const wc=view.webContents,home=windows.main;
  const alive=w=>w&&!w.isDestroyed();
  let parent=win,mode='park',slot=null,closed=false,capture=0,binding=null,loose=false;
  win.contentView.addChildView(view);
  function fill(){
    if(parent!==win||!alive(win))return;
    const [width,height]=win.getContentSize();
    view.setBounds({x:0,y:0,width:Math.max(1,width),height:Math.max(1,height)})
  }
  fill();
  win.on('resize',fill);
  wc.on('page-title-updated',(_e,t)=>{if(alive(win)&&t)win.setTitle(t)});
  const status=()=>({mode,session:wc.id,token:slot?.token||'',stage:!!slot});
  function announce(){
    if(wc.isDestroyed())return;
    wc.send('score:place',status());
    if(alive(home))home.webContents.send('dw:score-place',status())
  }
  function move(target){
    if(parent===target)return;
    ++capture;
    if(alive(parent))parent.contentView.removeChildView(view);
    parent=target;
    parent.contentView.addChildView(view);
  }
  function fit(){
    if(parent!==home||!slot||!alive(home)||wc.isDestroyed())return;
    const {rect,blocked,token}=slot;
    const z=home.webContents.getZoomFactor(),[w,h]=home.getContentSize();
    const px=(v,max)=>Math.max(0,Math.min(max,Math.round(v*z)||0));
    const x=px(rect?.x,w),y=px(rect?.y,h);
    const width=px(rect?.right,w)-x,height=px(rect?.bottom,h)-y;
    const valid=width>=40&&height>=40;
    if(valid)view.setBounds({x,y,width,height});
    const hidden=!!blocked||!valid;
    if(hidden===slot.hidden)return;
    const seq=++capture;
    // A native child sits above HTML popovers. Leave a still in the same slot
    // while a menu or modal spans it, without pausing or replacing the score.
    if(hidden&&slot.hidden===false&&valid){
      wc.capturePage().then(frame=>{
        if(seq!==capture||!alive(home)||!slot?.hidden||slot.token!==token||frame.isEmpty())return;
        home.webContents.send('dw:score-still',{token,png:frame.toPNG()})
      }).catch(()=>{})
    }
    slot.hidden=hidden;
    view.setVisible(!hidden);
    if(!hidden)wc.invalidate();
  }
  function dock(raise=false){
    if(!slot||!alive(home))throw Error('请先进入 09 配乐。');
    if(mode!=='dock'){
      mode='dock';move(home);slot.hidden=null;
      win.hide()
    }
    fit();announce();
    if(raise){focus(home);if(!slot.hidden)wc.focus()}
  }
  function pop(){
    if(!binding)loose=true;
    mode='window';move(win);fill();view.setVisible(true);wc.invalidate();
    announce();focus(win);wc.focus()
  }
  function leave(token){
    if(token&&token!==slot?.token)return;
    slot=null;++capture;
    if(mode==='dock'){
      mode='park';view.setVisible(false);
      wc.send('score:stop');move(win)
    }
    announce()
  }
  function mount(req){
    const keepWindow=mode==='window'&&!req.take&&slot?.project===req.project;
    slot={token:req.token,project:req.project,rect:req.rect,blocked:req.blocked,hidden:null};
    if(keepWindow)announce();else dock(false);
    return status()
  }
  function layout(req){
    if(req.token!==slot?.token)return false;
    slot.rect=req.rect;slot.blocked=req.blocked;fit();return true
  }
  function request(action,payload){
    return requestWindow({webContents:wc},action,payload)
  }
  function bind(row){
    loose=!row;
    binding=row?.project?{project:row.project,id:row.id,base:row.base||''}:null
  }
  win.on('close',e=>{
    if(mode==='window'&&slot&&alive(home)&&!closed){
      e.preventDefault();dock(true)
    }
  });
  function shutdown(){
    if(closed)return;
    closed=true;
    ++capture;
    home?.removeListener('closed',shutdown);
    if(!wc.isDestroyed()){
      if(alive(parent))parent.contentView.removeChildView(view);
      wc.close()
    }
    if(alive(win))win.destroy()
  }
  home?.once('closed',shutdown);
  win.once('closed',shutdown);
  return {wc,win,view,request,bind,status,mount,layout,dock,pop,leave,shutdown,
    get parent(){return parent},get slot(){return slot},get binding(){return binding},get loose(){return loose}}
}

function registerSurfaces({services,ensure,handle,focus,setAppearance}){
  const {requestWindow,windows}=services;
  let expected='';
  // A request may still be loading the editor when the user switches to a different stage.
  // Late replies must never cover the new stage or replace a different project.
  handle('dw:score-surface','home',async(req,d)=>{
    const {kind,token,project}=req;
    if(kind==='leave'){
      if(expected===token)expected='';
      d?.leave(token);return true
    }
    if(kind==='layout')return d?.layout(req)||false;
    if(kind==='access'){
      if(!d||!project)return false;
      if(d.slot?.project!==project&&d.binding?.project!==project)return false;
      return d.request('access',{project,token:d.slot?.token||'',locked:!!req.locked,
        writable:!!req.writable,reason:String(req.reason||''),announce:!!req.announce});
    }
    if(kind==='mount'){
      if(!token||!project)throw Error('配乐环节尚未就绪。');
      expected=token;
      setAppearance(req.appearance);
      const w=await requestWindow(windows.main,'scoreWorkspace');
      if(w?.key!==project||!w.active)throw Error(w?.error||'配乐任务已变化，请重新选择。');
      d=await ensure();
      if(expected!==token)return null;
      const other=d.binding&&d.binding.project!==project;
      const preserve=!req.replace&&!other&&
        (d.loose||d.binding?.id===req.id&&d.binding?.base===req.base);
      // Never expose the previous project's frame while a different task is being restored.
      if(other){
        d.leave();d.view.setVisible(false);d.win.hide()
      }
      return {...d.mount({...req,blocked:req.blocked||!!other}),preserve,independent:preserve&&d.loose,other:!!other};
    }
    if(!d?.slot||d.slot.token!==token||project!==d.slot.project)throw Error('配乐任务已变化，请重新选择。');
    switch(kind){
      case 'dock':d.dock(true);return d.status();
      case 'window':d.pop();return d.status();
      case 'read':return d.request('read');
      case 'toolbar':
        if(d.status().mode!=='dock'||token!==expected)return false;
        return d.request('toolbar',{token,bar:req.bar});
      case 'cancelScore':return d.request('cancelScore',{agentId:req.agentId});
      case 'composeScore':{
        const b=d.binding;
        if(!b||b.project!==project||req.id!==b.id||req.base!==b.base||token!==expected)
          throw Error('配乐任务已变化，请重新选择。');
        const w=await requestWindow(windows.main,'scoreWorkspace');
        if(!w.active||!w.writable||w.key!==project||token!==expected)
          throw Error(w.reason||'配乐任务已变化，请重新选择。');
        return d.request('composeScore',{project,token,id:b.id,base:b.base,agentId:req.agentId,
          provider:req.provider,model:req.model,wish:String(req.wish||'').slice(0,5000),
          revision:String(req.revision||'').slice(0,9000),keep:!!req.keep,preview:!!req.preview});
      }
      case 'load':{
        const payload=await requestWindow(windows.main,'scoreRevision',req.id,req.base);
        if(payload?.error||payload?.project!==project||token!==expected)throw Error(payload?.error||'配乐任务已变化，请重新选择。');
        await d.request('load',payload);
        d.bind(payload);
        return d.status()
      }
      default:throw Error('不支持的配乐操作。')
    }
  });
  handle('score:surface','desk',async(req,d)=>{
    if(req.kind==='tool'){
      const s=d.slot;
      if(!s||s.token!==expected||req.token!==s.token||d.status().mode!=='dock'||
        !['list','new','more','suggestion','cancel','lock','window','tasks','versions'].includes(req.command))
        throw Error('配乐任务已变化，请重新选择。');
      return requestWindow(windows.main,'scoreDock',{kind:'tool',token:s.token,id:req.id,base:req.base,
        command:req.command,value:req.value},s.project);
    }
    if(req.kind==='window'){d.pop();return true}
    if(req.kind==='free'){
      d.bind(null);
      if(d.slot)await requestWindow(windows.main,'scoreDock','free',d.slot.project);
      return true
    }
    if(req.kind==='key'&&d.slot&&d.status().mode==='dock'&&/^[0-9hk]$/.test(req.key)){
      const key=req.key;
      if(key==='9')return true;
      windows.main.webContents.focus();
      return requestWindow(windows.main,'scoreDock','key:'+key,d.slot.project)
    }
    if(req.kind==='dock'){
      if(d.slot)d.dock(true);
      else{
        const result=await requestWindow(windows.main,'scoreDock','dock',d.binding?.project);
        if(!result?.ok)throw Error(result?.error||'请先打开工作台项目。');
        focus(windows.main)
      }
      return true
    }
    if(req.kind==='source'&&d.slot){
      if(d.status().mode==='window')d.dock(true);
      return requestWindow(windows.main,'scoreDock','source',d.slot.project)
    }
    if(req.kind==='live'&&d.slot&&d.binding?.project===d.slot.project&&d.binding?.id===req.id){
      const {project,id,base}=d.binding;
      if(req.base!==base)return false;
      return requestWindow(windows.main,'scoreLive',{project,id,base,edit:req.edit})
    }
    throw Error('请先进入 09 配乐。')
  })
}
module.exports={createScoreSurface,registerSurfaces};

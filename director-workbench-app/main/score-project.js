/*
 * 导演工作台 · Director Workbench (DWB)
 * Copyright (c) 2026 二次元bug
 * Repository: https://github.com/Jackiepph/director-workbench
 * License: PolyForm-Noncommercial-1.0.0 (Non-Commercial Open Source)
 */
'use strict';
const {createScoreMedia}=require('./score-media');
const {time,between}=require('./score-store');

// The main workspace owns preview media and draft identity. A frozen selection can be read in 09,
// but only the LIVE, original timeline may be the target of a commit.
function registerProjectScores({services,handle,context,authorize,serial,store,open,focus,cutRange}){
  const {windows,requestWindow}=services;
  let media=null,mediaWindow;
  function player(){
    const win=windows.main;
    if(!media||win!==mediaWindow){
      mediaWindow=win;
      const current=media=createScoreMedia({...services,win});
      win.once('closed',()=>{current.dispose();if(media===current)media=null});
    }
    return media;
  }
  async function verify(project,write=false){
    const data=await requestWindow(windows.main,'scoreWorkspace');
    if(!data?.key||data.error)throw Error(data?.error||'请先打开工作台项目。');
    if(project&&project!==data.key)throw Error('当前项目已变化，配乐仍保留在原项目中。');
    if(write&&!data.writable)throw Error(data.reason||'09 配乐已锁定或为只读。');
    return data;
  }
  function selection(c,start,end){
    const clips=cutRange(c,start,end);
    const lines=c.lines.filter(l=>l.end>start&&l.start<end)
      .map(l=>({at:time(Math.max(0,l.start-start)),end:time(Math.min(end-start,l.end-start)),text:l.text}));
    const shots=clips.map(({label,desc,at,end,from,speed,path})=>({label,desc,at,end,from,speed,path:path||''}));
    return {scope:c.scope,stamp:c.stamp,title:c.title,stage:c.stage,start,end,duration:time(end-start),shots,lines};
  }
  async function capture(req){
    await verify(req.project);
    const c=await context('capture');
    const start=c.work?.start??0,end=c.work?.end??c.total;
    if(time(end-start)>360)throw Error('选区超过 360 秒，请回到时间轴设置入点和出点。');
    const result=selection(c,start,end);
    const {items}=await store.view(c);
    return {...result,items:items.map(({id,name,file,at,dur,missing})=>({id,name,file,at,dur,missing}))};
  }
  async function preview(req){
    await verify(req.project);
    let c=await context(req.previewStage?{previewStage:req.previewStage}:'capture');
    // Some imports acquire shot numbers after the first selection. Retry the
    // pre-numbering presentation, requiring the original full fingerprint.
    if(req.previewStage && c.scope===req.scope && c.stamp!==req.stamp){
      c=await context({previewStage:req.previewStage,unnumbered:true});
    }
    if(c.scope!==req.scope||c.stamp!==req.stamp)throw Error('请从原时间轴重新读取该选区。');
    const pieces=cutRange(c,req.start,req.end);
    const result=await player().preview(pieces,time(req.end-req.start),!!req.forceProxy,(msg,detail)=>{
      if(windows.main&&!windows.main.isDestroyed()){
        windows.main.webContents.send('dw:score-progress',{
          project:req.project,scope:req.scope,text:String(msg||''),...(detail||{})
        });
      }
    });
    await verify(req.project);
    return result;
  }
  async function commit(req){
    await verify(req.project,!req.fromTimeline);
    const {scope,stamp,start,end,song,previous}=req;
    if(!stamp||!scope)throw Error('缺少配乐来源。');
    const ref={scope,stamp};
    const c=await authorize(ref,true);
    if(!between(start,0,c.total)||!between(end,start,c.total)||time(end-start)!==song.d)
      throw Error('配乐长度和来源选区不一致，请重新对齐。');
    const op={kind:'write',name:req.name,song,manualSong:null,wave:req.wave,at:time(start),
      id:previous?.id,file:previous?.file,previous:previous?.at};
    const result=await store.change(c,op,async()=>{
      await verify(req.project,!req.fromTimeline);await authorize(ref,true);
    });
    let attached=false;
    try{attached=await requestWindow(windows.main,'scoreUpdated',result)}catch{/* Already committed. Keep its identity even if the window was closed. */}
    const {id,file,at}=result.current;
    return {id,file,at,attached:attached===true};
  }
  handle('dw:score-project','home',async(req,d)=>{
    switch(req.kind){
      case 'capture':return capture(req);
      case 'place':{
        await verify(req.project,!req.fromTimeline);
        const c=await context();
        const start=time(req.at),end=time(req.at+req.duration);
        if(c.stage!==req.stage||!c.writable)throw Error(c.reason||'当前环节已切换，未写回。');
        if(!between(start,0,c.total)||!between(end,start,c.total))throw Error('配乐超出画面时长，请缩短配乐或调整放置位置。');
        return selection(c,start,end);
      }
      case 'preview':return preview(req);
      case 'stopPreview':return media?.cancel('preview')||false;
      case 'write':return serial(()=>commit(req));
      case 'edit':{
        await verify(req.project);
        // Fetch only from the workspace that owns this task, never accept a path from the isolated editor.
        const payload=await requestWindow(windows.main,'scoreRevision',req.id,req.revision);
        if(payload?.error||payload?.project!==req.project)throw Error(payload?.error||'请重新选择配乐版本。');
        return open({source:'revision',payload,appearance:req.appearance});
      }
      case 'stopDesk':if(d&&!d.win.isDestroyed())d.wc.send('score:stop');return true;
      default:throw Error('不支持的配乐操作。');
    }
  });
  handle('score:workspace','desk',async(req,d)=>{
    if(req.kind==='stamp'){
      const data=await verify(null);
      return {key:data.key,title:data.title,writable:data.writable,reason:data.reason};
    }
    if(req.kind==='stopHome'){windows.main?.webContents.send('dw:stop-score-preview');return true}
    if(req.kind!=='share')throw Error('不支持的配乐操作。');
    if(!req.project)throw Error('请先选择目标项目。');
    await verify(req.project,true);
    let source;
    if(req.token){
      const ref=d.targets.get(req.token);
      if(!ref)throw Error('原选区已过期，请重新读取。');
      const c=d.slot?await context('capture'):await authorize(ref,false);
      if(c.scope!==ref.scope||c.root!==ref.root||c.stamp!==ref.stamp)throw Error('镜头、时长或对白已经变化，请重新读取时间轴。');
      const start=time(ref.start+(req.offset||0)),end=time(start+req.song.d);
      if(!between(start,ref.start,ref.end)||end>ref.end)throw Error('配乐已超出原选区。');
      source=selection(c,start,end);
      if(ref.old)source.previous={id:ref.old.id,file:ref.old.file,at:ref.old.at};
    }
    if(req.slotToken&&(!d.slot||d.slot.token!==req.slotToken||d.slot.project!==req.project||
       d.binding?.id!==req.id||d.binding?.base!==req.base))throw Error('配乐任务已变化，请重新选择。');
    const result=await requestWindow(windows.main,'scoreReceive',{
      agentId:req.agentId,slotToken:req.slotToken,paste:String(req.paste||'').slice(0,480000),
      project:req.project,id:req.id,base:req.base,fromScript:!!req.fromScript,song:req.song,name:String(req.name||'').slice(0,90),
      script:String(req.script||'').slice(0,50000),wish:String(req.wish||'').slice(0,5000),source,agent:!!req.agent,commit:!!req.commit,origin:String(req.origin||'').slice(0,36),style:req.style
    });
    if(!result?.ok)throw Error(result?.error||'未能保存到 09 配乐。');
    d.bind({project:req.project,id:result.id,base:result.base});
    if(req.commit||req.agent||!d.slot)focus(windows.main);
    if((req.commit||req.agent)&&d.slot&&d.status().mode==='window')d.dock(true);
    return result;
  });
}
module.exports={registerProjectScores};

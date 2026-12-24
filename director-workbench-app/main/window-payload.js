/*
 * 导演工作台 · Director Workbench (DWB)
 * Copyright (c) 2026 二次元bug
 * Repository: https://github.com/Jackiepph/director-workbench
 * License: PolyForm-Noncommercial-1.0.0 (Non-Commercial Open Source)
 */
'use strict';
const {randomUUID}=require('node:crypto');
const {currentSignal}=require('./ai-gateway');
module.exports=function windowPayload(ipc){
  const pending=new Map();
  ipc.on('dw:window-answer',(event,reply)=>{
    const call=pending.get(reply?.id);
    if(!call || call.web!==event.sender)return;
    call.complete(reply);
  });
  return function request(win,action,...args){
    const web=win?.webContents;
    if(!web || web.isDestroyed())return Promise.reject(Error('窗口已关闭'));
    return new Promise((resolve,reject)=>{
      const signal=currentSignal();
      signal?.throwIfAborted();
      const id=randomUUID();
      const aborted=()=>complete({error:'请求已取消'});
      const closed=()=>complete({error:'窗口已关闭'});
      // The score editor waits for the full model request (up to 170 s), optional frames and a local save.
      const timer=setTimeout(()=>complete({error:'窗口响应超时'}),action==='composeScore'?225000:30000);
      function complete({value,error}){
        pending.delete(id);clearTimeout(timer);
        web.removeListener('destroyed',closed);
        signal?.removeEventListener('abort',aborted);
        if(error)reject(Error(error));else resolve(value);
      }
      pending.set(id,{web,complete});
      web.once('destroyed',closed);
      signal?.addEventListener('abort',aborted,{once:true});
      try{web.send('dw:window-request',{id,action,args});}catch(e){complete({error:e.message});}
    });
  };
};

/*
 * 导演工作台 · Director Workbench (DWB)
 * Copyright (c) 2026 二次元bug
 * Repository: https://github.com/Jackiepph/director-workbench
 * License: PolyForm-Noncommercial-1.0.0 (Non-Commercial Open Source)
 */
'use strict';
const { contextBridge, ipcRenderer, webUtils } = require('electron');
const call = channel => async args => {
  const result=await ipcRenderer.invoke('score:'+channel,args);
  if (!result?.ok) throw Error(result?.error || '工作台未响应，请重试。');
  return result.value;
};
const listen = channel => fn => {
  const receive=(_event,payload)=>fn(payload);
  ipcRenderer.on('score:'+channel,receive);
  return ()=>ipcRenderer.removeListener('score:'+channel,receive);
};
contextBridge.exposeInMainWorld('scoreNative',{
  filePath:file=>webUtils.getPathForFile(file),
  workspace:call('workspace'),surface:call('surface'),onPlace:listen('place'),
  onEditorRequest:fn=>ipcRenderer.on('dw:window-request',async(_event,{id,action,args})=>{
    if(!['load','read','composeScore','cancelScore','toolbar','access'].includes(action))return;
    try{ipcRenderer.send('dw:window-answer',{id,value:await fn(action,args[0])})}
    catch(e){ipcRenderer.send('dw:window-answer',{id,error:e.message||String(e)})}
  }),onStop:listen('stop'),
  api:call('api'),copy:call('copy'),script:call('script'),save:call('save'),movie:call('movie'),inspect:call('inspect'),cancel:call('cancel'),
  encoder:call('encoder'),info:call('timeline-info'),prepare:call('prepare'),apply:call('apply'),
  onAppearance:listen('appearance'),
  focusHome:call('focus-home'),onTimeline:listen('timeline'),onProgress:listen('progress')
});

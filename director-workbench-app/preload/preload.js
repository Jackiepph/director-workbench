/*
 * 导演工作台 · Director Workbench (DWB)
 * Copyright (c) 2026 二次元bug
 * Repository: https://github.com/Jackiepph/director-workbench
 * License: PolyForm-Noncommercial-1.0.0 (Non-Commercial Open Source)
 */
'use strict';
const { contextBridge, ipcRenderer, webFrame } = require('electron');

function subscribe(channel,callback){
  if(typeof callback!=='function')throw TypeError('需要回调函数');
  const listener=(_event,data)=>callback(data);
  ipcRenderer.on(channel,listener);
  return ()=>ipcRenderer.removeListener(channel,listener);
}

let connectWorkspace;
const workspaceReceiver=new Promise(resolve=>{connectWorkspace=resolve;});
if(location.protocol==='file:' && location.pathname.endsWith('/renderer/index.html')){
  // Electron 33 isolates the preload world. Load a fixed local receiver for legacy page hooks.
  window.addEventListener('DOMContentLoaded',()=>{
    const script=document.createElement('script');
    script.src=new URL('../main/window-receiver.js',location.href).href;
    document.head.appendChild(script);
  },{once:true});
  ipcRenderer.on('dw:window-request',async(_event,{id,action,args})=>{
    try{
      const receive=await workspaceReceiver;
      const value=await receive(action,args);
      ipcRenderer.send('dw:window-answer',{id,value});
    }catch(error){ipcRenderer.send('dw:window-answer',{id,error:error.message});}
  });
}
ipcRenderer.on('dw:window-payload',(_event,payload)=>{
  if(payload?.kind==='manager-tab'){
    const button=Array.from(document.querySelectorAll('.tab')).find(el=>el.dataset.tab===payload.tab);
    button?.click();
  }
});

ipcRenderer.on('dw:workspace-expanded', (_event, expanded) => {
  document.documentElement?.toggleAttribute('data-workspace-expanded', expanded === true);
});

/* FIX13: API 子窗模式以本窗 URL ?mode= 为唯一来源，忽略 ctx 里他窗的 viewMode */
function fixCtxMode13(c) {
  try {
    const m = (new URLSearchParams(String((typeof location !== 'undefined' && location.search) || '')).get('mode') || '').toLowerCase();
    if (m !== 'form' && m !== 'canvas') return c;
    return Object.assign({}, c || {}, { viewMode: m, canvasMode: m === 'canvas' });
  } catch (_) { return c; }
}
contextBridge.exposeInMainWorld('dwDesktop', {
  syncScoreAppearance: prefs=>ipcRenderer.invoke('dw:score-appearance',prefs),
  openScoreDesk: req=>ipcRenderer.invoke('dw:open-score',req),
  scoreSurface:req=>ipcRenderer.invoke('dw:score-surface',req),
  onScorePlace:fn=>ipcRenderer.on('dw:score-place',(_,data)=>fn(data)),
  onScoreStill:fn=>ipcRenderer.on('dw:score-still',(_,data)=>fn(data)),
  onScoreProgress:fn=>ipcRenderer.on('dw:score-progress',(_,data)=>fn(data)),
  projectScore:req=>ipcRenderer.invoke('dw:score-project',req),
  onStopScore:fn=>ipcRenderer.on('dw:stop-score-preview',()=>fn()),
  scoreApi: req=>ipcRenderer.invoke('dw:score-api',req),
  scoreTrack: req=>ipcRenderer.invoke('dw:score-track',req),
  cloudConfigGet: (...args) => ipcRenderer.invoke('dw:cloud-config-get', ...args),
  cloudConfigSet: (...args) => ipcRenderer.invoke('dw:cloud-config-set', ...args),
  cloudHealth: (...args) => ipcRenderer.invoke('dw:cloud-health', ...args),
  cloudSetupAdmin: (...args) => ipcRenderer.invoke('dw:cloud-setup-admin', ...args),
  cloudLogin: (...args) => ipcRenderer.invoke('dw:cloud-login', ...args),
  cloudLogout: (...args) => ipcRenderer.invoke('dw:cloud-logout', ...args),
  cloudSession: (...args) => ipcRenderer.invoke('dw:cloud-session', ...args),
  cloudAdminUsersList: (...args) => ipcRenderer.invoke('dw:cloud-admin-users-list', ...args),
  cloudAdminUserCreate: (...args) => ipcRenderer.invoke('dw:cloud-admin-user-create', ...args),
  cloudAdminUserUpdate: (...args) => ipcRenderer.invoke('dw:cloud-admin-user-update', ...args),
  cloudAdminUserDelete: (...args) => ipcRenderer.invoke('dw:cloud-admin-user-delete', ...args),
  cloudAdminPermGet: (...args) => ipcRenderer.invoke('dw:cloud-admin-perm-get', ...args),
  cloudAdminPermSet: (...args) => ipcRenderer.invoke('dw:cloud-admin-perm-set', ...args),
  cloudInboxList: (...args) => ipcRenderer.invoke('dw:cloud-inbox-list', ...args),
  cloudInboxUpdate: (...args) => ipcRenderer.invoke('dw:cloud-inbox-update', ...args),
  cloudInboxDelete: (...args) => ipcRenderer.invoke('dw:cloud-inbox-delete', ...args),
  cloudVaultUpload: (...args) => ipcRenderer.invoke('dw:cloud-vault-upload', ...args),
  cloudVaultDownload: (...args) => ipcRenderer.invoke('dw:cloud-vault-download', ...args),
  cloudProjectsList: (...args) => ipcRenderer.invoke('dw:cloud-projects-list', ...args),
  cloudProjectPush: (...args) => ipcRenderer.invoke('dw:cloud-project-push', ...args),
  cloudProjectPull: (...args) => ipcRenderer.invoke('dw:cloud-project-pull', ...args),
  cloudBlobEnsure: (...args) => ipcRenderer.invoke('dw:cloud-blob-ensure', ...args),
  cloudBackupExport: (...args) => ipcRenderer.invoke('dw:cloud-backup-export', ...args),
  onCloudEvent: callback => subscribe('dw:cloud-event', callback),
  // Patch ops accept {op:'upsert',item} (complete stored row), {op:'upsert',id,card}
  // (partial card fields), items/ids for batches, and {op:'delete',id}. To reorder a single
  // shot group pass groups:{shotlist:{[groupId]:{order:[...]}}}. A stale expectedRev returns
  // {ok:false,error:'REV_CONFLICT',rev}. Successful revisions include the durable file write.
  cardsPatch:req=>ipcRenderer.invoke('dw:cards-patch',req),
  projectSummary:project=>ipcRenderer.invoke('dw:project-summary',project),
  aiStreamStart:req=>ipcRenderer.invoke('dw:ai-stream-start',req),
  aiCancel:req=>ipcRenderer.invoke('dw:ai-cancel',req),
  onAiStreamChunk:callback=>subscribe('dw:ai-stream-chunk',callback),
  audioPeaks:req=>ipcRenderer.invoke('dw:audio-peaks',req),
  takeFrameRate:url=>ipcRenderer.invoke('dw:take-frame-rate',url),
  probeMedia:req=>ipcRenderer.invoke('dw:probe-media',req),
  pickStudyVideo:()=>ipcRenderer.invoke('dw:pick-study-video'),
  registerStudyVideo:req=>ipcRenderer.invoke('dw:register-study-video',req||{}),
  onWindowPayload:callback=>subscribe('dw:window-payload',callback),
  receiveWorkspaceRequest:callback=>{if(typeof callback==='function')connectWorkspace(callback);},
  extEmbedVisible: (v) => ipcRenderer.invoke('dw:ext-embed-visible', v),
  onPlatformStill: callback => subscribe('dw:platform-still', callback),
  isElectron: true,
  production:process.argv.includes('--dw-production'),
  platformCatalog:req=>ipcRenderer.invoke('dw:platform-catalog',req),
  chooseLibrary:()=>ipcRenderer.invoke('dw:choose-library'),
  pickIdeaLocation:()=>ipcRenderer.invoke('dw:pick-idea-location'),
  restartLibrary:()=>ipcRenderer.invoke('dw:restart-library'),
  getInfo: () => ipcRenderer.invoke('dw:get-info'),
  setPlatformStage: active => ipcRenderer.send('dw:platform-stage',active),
  onPlatformView: (info) => {
    try { ipcRenderer.send('dw:platform-view', info); } catch (_) {}
  },
  setDownloadTarget: (shotNo, folder) => {
    ipcRenderer.send('dw:set-download-target', { shotNo, folder });
  },
  inboxRename: req=>ipcRenderer.invoke('dw:inbox-rename',req),
  listInbox: project => ipcRenderer.invoke('dw:list-inbox',project),
  externalCanvasDrop: req => ipcRenderer.invoke('dw:external-canvas-drop',req),
  inboxAssign: (req) => ipcRenderer.invoke('dw:inbox-assign', req),
  openPath: (p) => ipcRenderer.invoke('dw:open-path', p),
  wugangInfo: () => ipcRenderer.invoke('dw:wugang-info'),
  openWugang: () => ipcRenderer.invoke('dw:open-wugang'),
  openProjectRel: (rel) => ipcRenderer.invoke('dw:open-project-rel', rel),
  openPromptLib: () => ipcRenderer.invoke('dw:open-prompt-lib'),
  openApiGen: (ctx) => ipcRenderer.invoke('dw:open-api-gen', ctx || {}),
  apiGenReady: () => ipcRenderer.invoke('dw:api-gen-ready').then((c) => fixCtxMode13(c)),
  /* __DW_T283_REFRESH_PRELOAD__ */
  refreshApiStageMats: () => ipcRenderer.invoke('dw:api-gen-refresh-mats').then((c) => fixCtxMode13(c)),
  apiGenClose: () => ipcRenderer.invoke('dw:api-gen-close'),
  rememberGeneration: (result) => ipcRenderer.invoke('dw:remember-generation', result),
  apiGenNotify: (payload) => ipcRenderer.invoke('dw:api-gen-notify', payload || {}),
  /* __DW_T289_LIST_PRELOAD__ */
  /* __DW_T292_LIST_PRELOAD__ */
  listApiStageCards: (opts) => ipcRenderer.invoke('dw:api-gen-list-stage-cards', opts || {}),
  persistIntoHist: (req) => ipcRenderer.invoke('dw:persist-into-hist', req || {}),
  openGenHist: (opts) => ipcRenderer.invoke('dw:open-gen-hist', opts || {}),
  ensureHistDir: () => ipcRenderer.invoke('dw:ensure-hist-dir'),
  genHistSendStage: (payload) => ipcRenderer.invoke('dw:gen-hist-send-stage', payload || {}),
  onGenHistResync: (cb) => {
    if (typeof cb !== 'function') return;
    ipcRenderer.on('dw:gen-hist-resync', (_e, payload) => { try { cb(payload); } catch (err) { console.error(err); } });
  },
  onApiGenContext: (cb) => {
    if (typeof cb !== 'function') return;
    ipcRenderer.on('dw:api-gen-context', (_e, ctx) => { try { cb(fixCtxMode13(ctx)); } catch (err) { console.error(err); } });
  },
  onApiGenDone: (cb) => {
    if (typeof cb !== 'function') return;
    ipcRenderer.on('dw:api-gen-done', (_e, payload) => { try { cb(payload); } catch (err) { console.error(err); } });
  },
  resolveLocalPath: (req) => ipcRenderer.invoke('dw:resolve-local-path', req || {}),
  openPathDir: (p) => ipcRenderer.invoke('dw:open-path-dir', p),
  plibGet: () => ipcRenderer.invoke('dw:plib-get'),
  plibRewrite: (text, rule) => ipcRenderer.invoke('dw:plib-rewrite', {text, rule}),
  plibSet: (lib) => ipcRenderer.invoke('dw:plib-set', lib),
  openExternal: (url) => ipcRenderer.invoke('dw:open-external', url),
  reportApiUsage:entry=>ipcRenderer.send('dw:api-usage-report',entry),
  onApiUsage:fn=>ipcRenderer.on('dw:api-usage-entry',(_,entry)=>fn(entry)),
  httpJson: (req) => ipcRenderer.invoke('dw:http-json', req),
  /* t244: Electron zoomFactor fills window — no CSS transform letterbox */
  setZoomFactor: (z) => { try { webFrame.setZoomFactor(Math.max(0.5, Math.min(3, Number(z) || 1))); } catch (e) {} },
  getZoomFactor: () => { try { return webFrame.getZoomFactor(); } catch (e) { return 1; } },
  /* PORT tip→0.84.90: single-owner Agent chat (main agentChat+httpJson) */
  agentChat: (payload) => ipcRenderer.invoke('dw:agent-chat', payload || {}),
  assertUrlPreview: (baseURL) => ipcRenderer.invoke('dw:assert-url-preview', baseURL),
  saveRemoteMedia: (req) => ipcRenderer.invoke('dw:save-remote-media', req),
  saveMediaAs: (req) => ipcRenderer.invoke('dw:save-media-as', req || {}),
  platformPopOpen: (info) => ipcRenderer.invoke('dw:platform-pop-open', info || {}),
  platformPopClose: () => ipcRenderer.invoke('dw:platform-pop-close'),
  platformPopFocus: () => ipcRenderer.invoke('dw:platform-pop-focus'),
  onDownload: (cb) => {
    if (typeof cb !== 'function') return;
    ipcRenderer.on('dw:download-done', (_e, info) => {
      try { cb(info); } catch (err) { console.error(err); }
    });
  },
  onDownloadState: (cb) => {
    if (typeof cb !== 'function') return;
    ipcRenderer.on('dw:download-state', (_e, info) => {
      try { cb(info); } catch (err) { console.error(err); }
    });
  },
  onPlatformResync: (cb) => {
    if (typeof cb !== 'function') return;
    ipcRenderer.on('dw:platform-resync', () => {
      try { cb(); } catch (err) { console.error(err); }
    });
  },
  readCanvasReference: (url, project) => ipcRenderer.invoke('dw:read-canvas-reference',{url,project}),
  scanProjectMedia:project=>ipcRenderer.invoke('dw:scan-project-media',project),
  prepareAssetUpload:async(project,kind,files,stage='04')=>{
    const sources=await Promise.all(files.map(async file=>{
      const source=require('electron').webUtils.getPathForFile(file);
      if(source)return source;
      if(file.type==='text/plain' && file.size<=4*1024*1024)return {text:await file.text()};
      throw Error('无法读取本地素材，请重新选择文件');
    }));
    return ipcRenderer.invoke('dw:prepare-asset-upload',{project,kind,stage,sources});
  },
  finishAssetUpload:(token,saved)=>ipcRenderer.invoke('dw:finish-asset-upload',{token,saved}),
  importStoryboardReference: (file, project, role) => ipcRenderer.invoke('dw:import-storyboard-reference', {source:require('electron').webUtils.getPathForFile(file),project,role}),
  pickAndImport: (opts) => ipcRenderer.invoke('dw:pick-and-import', opts || {}),
  pickFiles: (opts) => ipcRenderer.invoke('dw:pick-and-import', opts || {}),
  cardsSave: (payload) => ipcRenderer.invoke('dw:cards-save', payload || {}),
  scriptNotes: (req) => ipcRenderer.invoke('dw:script-notes', req),
  scriptSave: (req) => ipcRenderer.invoke('dw:script-save', req || {}),
  readTextFile: (req) => ipcRenderer.invoke('dw:read-text-file', req || {}),
  scriptDeleteVersion: req => ipcRenderer.invoke('dw:script-delete-version',req),
  saveAssetCover: req => ipcRenderer.invoke('dw:save-asset-cover',req),
  scriptLoad: (req) => ipcRenderer.invoke('dw:script-load', req || {}),
  scriptList: (req) => ipcRenderer.invoke('dw:script-list', req || {}),
  dialogueSave: (payload) => ipcRenderer.invoke('dw:dialogue-save', payload || {}),
  ffmpegInfo: () => ipcRenderer.invoke('dw:ffmpeg-info'),
  takeFrameRate: (url) => ipcRenderer.invoke('dw:take-frame-rate',url),
  waveformPng: (req) => ipcRenderer.invoke('dw:waveform-png', req || {}),
  thumbGet: (req) => ipcRenderer.invoke('dw:thumb-get', req || {}),
  thumbManifest: (req) => ipcRenderer.invoke('dw:thumb-manifest', req || {}),
  openFolder: (p) => ipcRenderer.invoke('dw:open-folder', p || ''),
  studioPaths: () => ipcRenderer.invoke('dw:studio-paths'),
  createProject: (req) => ipcRenderer.invoke('dw:create-project', req || {}),
  pathsExist: (req) => ipcRenderer.invoke('dw:paths-exist', req || {}),
  settleMedia: (req) => ipcRenderer.invoke('dw:settle-media', req || {}),
  listPublicAssets: () => ipcRenderer.invoke('dw:public-assets'),
  openManager: (req) => ipcRenderer.invoke('dw:open-manager', req || {}),
  pmList: () => ipcRenderer.invoke('dw:pm-list'),
  agentPortfolio: question => ipcRenderer.invoke('dw:agent-portfolio',question),
  shotHistory: req=>ipcRenderer.invoke('dw:shot-history',req),
  onProjectCardsChanged: fn => {
    const listener=()=>fn();
    ipcRenderer.on('dw:project-cards-changed',listener);
    return ()=>ipcRenderer.removeListener('dw:project-cards-changed',listener);
  },
  assetsList: () => ipcRenderer.invoke('dw:assets-list'),
  setCurrentProject: (req) => ipcRenderer.invoke('dw:set-current-project', req || {}),
  getCurrentProject: () => ipcRenderer.invoke('dw:get-current-project'),
  pmRename: (req) => ipcRenderer.invoke('dw:pm-rename', req || {}),
  pmPin: (req) => ipcRenderer.invoke('dw:pm-pin', req || {}),
  openPromptWindow: (req) => ipcRenderer.invoke('dw:open-prompt-window', req || {}),
  openDiffWindow: (req) => ipcRenderer.invoke('dw:open-diff-window', req || {}),
  pmPinList: () => ipcRenderer.invoke('dw:pm-pin-list'),
  pmDelete: (req) => ipcRenderer.invoke('dw:pm-delete', req || {}),
  openExportDir: (req) => ipcRenderer.invoke('dw:open-export-dir', req || {}),
  saveCsv: (req) => ipcRenderer.invoke('dw:save-csv', req || {}),
  writeProjectStatus: (req) => ipcRenderer.invoke('dw:write-project-status', req || {}),
  watchLibrary: enabled => ipcRenderer.invoke('dw:watch-library', enabled),
  onLibraryChanged: callback => {
    const listener = (_event, changes) => callback(changes);
    ipcRenderer.on('dw:library-changed', listener);
    return () => ipcRenderer.removeListener('dw:library-changed', listener);
  },
  refreshManager: () => ipcRenderer.invoke('dw:refresh-manager'),
  blockGetSync: () => { try { return ipcRenderer.sendSync('dw:block-get-sync') || {}; } catch (_) { return {}; } },
  blockAdd: (req) => ipcRenderer.invoke('dw:block-add', req || {}),
  blockRemove: (req) => ipcRenderer.invoke('dw:block-remove', req || {}),
  createIdeaDir: (req) => ipcRenderer.invoke('dw:create-idea-dir', req || {}),
  pmNewIdea: () => ipcRenderer.invoke('dw:pm-new-idea'),
  pmHide: (req) => ipcRenderer.invoke('dw:pm-hide', req || {}),
  pmOpen: (req) => ipcRenderer.invoke('dw:pm-open', req || {}),
  openSystemTrash: () => ipcRenderer.invoke('dw:open-system-trash'),
  removeProjectAssetCards: req => ipcRenderer.invoke('dw:remove-project-asset-cards',req),
  deletePublicAssets: req => ipcRenderer.invoke('dw:delete-public-assets',req),
  exportToPublic: (req) => ipcRenderer.invoke('dw:export-to-public', req || {}),
  importPublicAssets: (req) => ipcRenderer.invoke('dw:import-public-assets', req || {}),
  ensureProjectTree: (req) => ipcRenderer.invoke('dw:ensure-project-tree', req || {}),
  pickFolder: () => ipcRenderer.invoke('dw:pick-folder'),
  defaultExportDir: project => ipcRenderer.invoke('dw:default-export-dir', project),
  listAudioAssets: project => ipcRenderer.invoke('dw:list-audio-assets',project),
  pickAudio: () => ipcRenderer.invoke('dw:pick-audio'),
  exportFFmpeg: (req) => ipcRenderer.invoke('dw:export-ffmpeg', req || {}),
  exportCancel: () => ipcRenderer.invoke('dw:export-cancel'),
  writeExportSpec: (spec) => ipcRenderer.invoke('dw:write-export-spec', spec || {}),
  onExportProgress: (cb) => { if (typeof cb === 'function') ipcRenderer.on('dw:export-progress', (_e, d) => cb(d)); },
  dialogueList: (payload) => ipcRenderer.invoke('dw:dialogue-list', payload || {}),
  subtitleSrt: (payload) => ipcRenderer.invoke('dw:subtitle-srt', payload || {}),
  projectSettings: req => ipcRenderer.invoke('dw:project-settings',req),
  cardsLoad: (project) => ipcRenderer.invoke('dw:cards-load', project),
  onPlatformPopClosed: (cb) => {
    if (typeof cb !== 'function') return;
    ipcRenderer.on('dw:platform-pop-closed', () => {
      try { cb(); } catch (err) { console.error(err); }
    });
  },
  /* v0.84.90 LLM kill-switch + gesture token (main-process gate) */
  llmSetEnabled: (on) => ipcRenderer.invoke('dw:llm-set-enabled', !!on),
  llmGetEnabled: () => ipcRenderer.invoke('dw:llm-get-enabled'),
  llmGesture: (reason, ms) => ipcRenderer.invoke('dw:llm-gesture', reason || 'user', ms || 120000),
  llmQuitCleanup: () => ipcRenderer.invoke('dw:llm-quit-cleanup'),
  llmBlockLog: () => ipcRenderer.invoke('dw:llm-block-log'),
  /* FIX8413 t178u */
  reload: (payload) => ipcRenderer.invoke('dw:ui-reload', payload || {}),
  deleteLocalFiles: (payload) => ipcRenderer.invoke('dw:delete-local-files', payload || {}),
  pathToFileUrl: (abs) => {
    try {
      if (!abs) return '';
      const p = String(abs);
      if (/^file:/i.test(p)) return p;
      return require('node:url').pathToFileURL(p).href;
    } catch (_) { return ''; }
  },
  listHistFiles: () => ipcRenderer.invoke('dw:list-hist-files'),
  listStageFiles: (opts) => ipcRenderer.invoke('dw:list-stage-files', opts || {}), /* __DW_T415_LIST_STAGE__ */
  hydrateHistPath: (hint) => ipcRenderer.invoke('dw:hydrate-hist-path', hint || {}),
  fetchNotice: (opts) => ipcRenderer.invoke('dw:fetch-notice', opts || {}),
  send: (ch, payload) => { try { ipcRenderer.send(ch, payload); } catch (_) {} },
  onUiRecover: (cb) => {
    if (typeof cb !== 'function') return;
    ipcRenderer.on('dw:ui-recover', (_e, info) => { try { cb(info); } catch (err) { console.error(err); } });
  }
});

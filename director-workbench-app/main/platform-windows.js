/*
 * 导演工作台 · Director Workbench (DWB)
 * Copyright (c) 2026 二次元bug
 * Repository: https://github.com/Jackiepph/director-workbench
 * License: PolyForm-Noncommercial-1.0.0 (Non-Commercial Open Source)
 */
'use strict';
const path=require('node:path');
const fs=require('node:fs');
const fsp=fs.promises;
const { randomUUID } = require('node:crypto');
module.exports=function registerPlatformWindows({app,ipcMain,session,WebContentsView,BrowserWindow,shell,dialog,windows,workspace,ensureDir,wugangDir,cardsDir550,resolveProjectsBase,shotDir,inboxDir}){
  function notifyHistory(){
    if(windows.history && !windows.history.isDestroyed())windows.history.webContents.send('dw:gen-hist-resync',{});
  }
  function updateSites(result,changed){
    workspace.sites=result.sites;
    if(changed)notifyHistory();
    return {ok:true,...result};
  }
  ipcMain.handle('dw:platform-catalog',async(event,request)=>{
    if(event.sender!==windows.main?.webContents)return {ok:false,error:'请在主窗口管理外部平台'};
    try{
      const catalog=require('./platform-catalog')(app.getPath('userData'),request.defaults);
      switch(request.action){
        case 'list':return updateSites({sites:catalog.list()},false);
        case 'add':return updateSites(catalog.add(request.site),true);
        case 'remove':return updateSites(catalog.remove(request.site?.id),true);
        case 'import':{
          const selected=await dialog.showOpenDialog(windows.main,{title:'导入外部平台网站',properties:['openFile'],filters:[{name:'网站配置',extensions:['json']}]});
          if(selected.canceled)return {ok:false,canceled:true};
          return updateSites(catalog.importFile(selected.filePaths[0]),true);
        }
        case 'export':{
          const selected=await dialog.showSaveDialog(windows.main,{title:'导出外部平台网站',defaultPath:'导演工作台-外部平台.json',filters:[{name:'网站配置',extensions:['json']}]});
          if(selected.canceled)return {ok:false,canceled:true};
          return {ok:true,...catalog.exportFile(selected.filePath)};
        }
        default:throw Error('未知的平台操作');
      }
    }catch(e){return {ok:false,error:e.message};}
  });

  let platformView = null;
  let platformStageActive=false;
  let currentPlatform = null;
  let downloadTarget = null;
  let popWindow = null; // 独立弹出 BrowserWindow
  let popInfo = null;
  let lastBounds = null;
  let appliedBounds = null;
  let platformViewVisible = false;
  let lastIgnoreMouse = false;
  let embedOverlayOpen = false;
  let embedHideSeq = 0;
  function sendEmbedStill(payload){
    try{
      if(windows.main && !windows.main.isDestroyed()){
        windows.main.webContents.send('dw:platform-still', payload);
      }
    }catch(_){}
  }

  function destroyPlatformView() {
    if (!platformView || !windows.main) {
      platformView = null;
      currentPlatform = null;
      return;
    }
    try {
      windows.main.contentView.removeChildView(platformView);
    } catch (_) {}
    try {
      if (platformView.webContents && !platformView.webContents.isDestroyed()) {
        platformView.webContents.close();
      }
    } catch (_) {}
    platformView = null;
    currentPlatform = null;
    lastBounds = null;
    appliedBounds = null;
    platformViewVisible = false;
    ++embedHideSeq;
    sendEmbedStill({ clear: true });
  }

  const externalHistory=require('./external-history');
  function attachWillDownload(ses,info) {
    ses.__dwSite=workspace.sites.find(site=>site.id===info?.platformId || site.partition===info?.partition);
    if (ses.__dwDownloadHooked) return;
    ses.__dwDownloadHooked = true;
    ses.on('will-download', (event, item, webContents) => {
      let platform='';
      try{platform=new URL(webContents?.getURL()||item.getURL()).hostname;}catch{}
      if(ses.__dwSite)platform={id:ses.__dwSite.id,name:ses.__dwSite.name,host:platform};
      const requested=path.basename(item.getFilename()) || ('download_' + Date.now());
      const targetShot=downloadTarget?.shotNo || null;
      const projectRootAtStart=wugangDir();
      const destDir = targetShot
        ? shotDir(targetShot)
        : inboxDir();
      ensureDir(destDir);
      const savePath=availableInboxPath(destDir,requested);
      workspace.inboxPaths.add(savePath);
      const name=path.basename(savePath);
      item.setSavePath(savePath);
      const notifyState=(state,extra={})=>{
        if(windows.main && !windows.main.isDestroyed())windows.main.webContents.send('dw:download-state',{name,path:savePath,state,targetShot,projectRoot:projectRootAtStart,...extra});
      };
      notifyState('started');
      // A dropped connection leaves the item 'interrupted' without ever emitting 'done'; resume a few times, then give up.
      let resumes=0,resumeTimer=null;
      item.on('updated', (_e, state) => {
        if(state!=='interrupted' || resumeTimer)return;
        if(resumes<3 && item.canResume()){
          resumeTimer=setTimeout(()=>{resumeTimer=null;resumes++;try{item.resume();}catch{item.cancel();}},1500*2**resumes);
        }else item.cancel();
      });
      item.once('done', (_e, state) => {
        clearTimeout(resumeTimer);
        workspace.inboxPaths.delete(savePath);
        if(state!=='completed'){
          try{fs.rmSync(savePath,{force:true});}catch(_){}
          notifyState('failed',{reason:state==='cancelled'?'下载被取消或网络中断':'下载中断'});
          return;
        }
        externalHistory.remember(projectRootAtStart,savePath,platform);notifyHistory();
        if (state === 'completed' && windows.main && !windows.main.isDestroyed()) {
          let size = '';
          try {
            const st = fs.statSync(savePath);
            size = (st.size / (1024 * 1024)).toFixed(1) + ' MB';
          } catch (_) {}
          windows.main.webContents.send('dw:download-done', {
            name,
            path: savePath,
            size,
            url: item.getURL(),
            targetShot, projectRoot:projectRootAtStart,
            intoInbox: !targetShot
          });
        }
      });
    });
  }

  function ensurePlatformView(info) {
    if (!windows.main) return;
    // 弹出独立窗时主窗不创建/显示嵌入视图
    if (popWindow && !popWindow.isDestroyed()) {
      hidePlatformView();
      return;
    }
    const needNew = !platformView
      || !currentPlatform
      || currentPlatform.id !== info.platformId
      || currentPlatform.partition !== info.partition;

    if (needNew) {
      destroyPlatformView();
      const partition = info.partition || ('persist:' + (info.platformId || 'default'));
      const ses = session.fromPartition(partition);
      attachWillDownload(ses,info);
      platformView = new WebContentsView({
        webPreferences: {
          session: ses,
          contextIsolation: true,
          nodeIntegration: false,
          sandbox: true
        }
      });
      try {
        windows.main.contentView.addChildView(platformView);
      } catch (e) {
        console.error('[dw] addChildView failed', e);
        platformView = null;
        return;
      }
      currentPlatform = { id: info.platformId, url: info.url, partition };
      platformView.setVisible(false);
      /* __DW_T333_PLATFORM_LINKS__ · 画布里的 target=_blank / window.open 不再甩到系统浏览器，
         直接在同一个嵌入视图里打开（全局 web-contents-created 里是 openExternal，会跳出软件）
         ⚠ 必须在 WebContentsView 创建之后立刻挂：全局 handler 触发时 platformView 还没赋值，
         靠 id/session 反查会 miss → 落到 shell.openExternal（这正是之前一直跳浏览器的原因） */
      try {
        platformView.webContents.setWindowOpenHandler(({ url }) => {
          try { if (/^https?:/i.test(url)) platformView.webContents.loadURL(url); } catch (_) {}
          return { action: 'deny' };
        });
      } catch (_) {}
      if (info.url) {
        platformView.webContents.loadURL(info.url).catch(err => {
          console.warn('[dw] loadURL', err && err.message);
        });
      }
    } else if (info.url && currentPlatform.url !== info.url) {
      currentPlatform.url = info.url;
      platformView.webContents.loadURL(info.url).catch(() => {});
    }
    syncPlatformBounds(info.bounds);
  }

  function syncPlatformBounds(bounds) {
    // v0.56: renderer reserves top toolbar (~48px) in fullscreen so「退出全屏」可点；不要把 y 强行改成 0

    if (!platformView || !windows.main) return;
    if (popWindow && !popWindow.isDestroyed()) {
      hidePlatformView();
      return;
    }
    if(!platformStageActive){hidePlatformView();return;}
    const b = bounds || lastBounds;
    if (!b || b.width < 40 || b.height < 40) {
      hidePlatformView();
      return;
    }
    lastBounds = b;
    let x = Math.max(0, Math.round(b.x));
    let y = Math.max(0, Math.round(b.y));
    let w = Math.max(1, Math.round(b.width));
    let h = Math.max(1, Math.round(b.height));
    try {
      const cs = windows.main.getContentSize();
      if (cs && cs[0]) {
        w = Math.min(w, Math.max(1, cs[0] - x));
        h = Math.min(h, Math.max(1, cs[1] - y));
      }
    } catch (_) {}
    try {
      if (!appliedBounds || appliedBounds.x !== x || appliedBounds.y !== y || appliedBounds.width !== w || appliedBounds.height !== h) {
        appliedBounds = { x, y, width: w, height: h };
        platformView.setBounds(appliedBounds);
      }
      const wantVis = !embedOverlayOpen;
      if (platformViewVisible !== wantVis) {
        platformViewVisible = wantVis;
        platformView.setVisible(wantVis);
        if (wantVis && platformView.webContents && !platformView.webContents.isDestroyed()) {
          try { platformView.webContents.invalidate(); } catch (_) {}
          sendEmbedStill({ clear: true });
        }
      }
    } catch (e) {
      console.warn('[dw] setBounds', e);
    }
    try {
      if (platformView.webContents && !platformView.webContents.isDestroyed()
          && typeof platformView.webContents.setIgnoreMouseEvents === 'function') {
        if (lastIgnoreMouse) {
          platformView.webContents.setIgnoreMouseEvents(true, { forward: true });
        } else {
          platformView.webContents.setIgnoreMouseEvents(false);
        }
      }
    } catch (_) {}
  }

  function hidePlatformView() {
    lastBounds=null;
    appliedBounds=null;
    platformViewVisible=false;
    ++embedHideSeq;
    sendEmbedStill({ clear: true });
    if (!platformView) return;
    platformView.setVisible(false);
    try { platformView.setBounds({ x: 0, y: 0, width: 1, height: 1 }); } catch (_) {}
    try {
      if (platformView.webContents && !platformView.webContents.isDestroyed()
          && typeof platformView.webContents.setIgnoreMouseEvents === 'function') {
        platformView.webContents.setIgnoreMouseEvents(true);
      }
    } catch (_) {}
  }

  function askRendererResync() {
    try {
      if (windows.main && !windows.main.isDestroyed()) {
        windows.main.webContents.send('dw:platform-resync');
      }
    } catch (_) {}
  }

  function closePopWindow(silent) {
    if (popWindow && !popWindow.isDestroyed()) {
      try { popWindow.removeAllListeners('closed'); } catch (_) {}
      try { popWindow.close(); } catch (_) {}
    }
    popWindow = null;
    popInfo = null;
    if (!silent && windows.main && !windows.main.isDestroyed()) {
      try { windows.main.webContents.send('dw:platform-pop-closed'); } catch (_) {}
    }
  }

  function openPopWindow(info) {
    if (!windows.main) return { ok: false, reason: 'no-main' };
    // v0.55: always close previous pop first — never two OS windows
    closePopWindow(true);
    // Destroy embed while popped so embed + BrowserWindow cannot coexist
    try { destroyPlatformView(); } catch (_) { try { hidePlatformView(); } catch (__){} }
    const partition = (info && info.partition) || ('persist:' + ((info && info.platformId) || 'default'));
    const ses = session.fromPartition(partition);
    attachWillDownload(ses,info);
    const parentBounds = windows.main.getBounds();
    const appIcon = path.join(__dirname, '..', 'resources', process.platform === 'win32' ? 'icon.ico' : 'icon.png');
    popWindow = new BrowserWindow({
      icon: fs.existsSync(appIcon) ? appIcon : undefined,
      width: Math.min(1280, Math.max(900, (parentBounds && parentBounds.width) || 1100)),
      height: Math.min(860, Math.max(640, (parentBounds && parentBounds.height) || 720)),
      minWidth: 720,
      minHeight: 480,
      title: (info && info.title) || '外部平台 · 独立窗口',
      backgroundColor: '#0d0f14',
      parent: undefined, // 真独立，可拖到第二屏
      webPreferences: {
        session: ses,
        contextIsolation: true,
        nodeIntegration: false,
        sandbox: true
      }
    });
    popInfo = {
      platformId: info && info.platformId,
      url: info && info.url,
      partition
    };
    const url = (info && info.url) || 'about:blank';
    popWindow.loadURL(url).catch(err => console.warn('[dw] pop loadURL', err && err.message));
    popWindow.on('closed', () => {
      popWindow = null;
      popInfo = null;
      if (windows.main && !windows.main.isDestroyed()) {
        try { windows.main.webContents.send('dw:platform-pop-closed'); } catch (_) {}
        askRendererResync();
      }
    });
    return { ok: true };
  }

  /* __DW_EMBED_TOGGLE__ · 菜单/弹窗时截帧垫底并临时隐藏原生 WebContentsView，保持网页视觉连续不黑屏 */
  ipcMain.handle('dw:ext-embed-visible', async (event, visible) => {
    if(event.sender!==windows.main?.webContents)return;
    const show = !!visible;
    embedOverlayOpen = !show;
    const seq = ++embedHideSeq;
    try{
      if(typeof platformView !== 'undefined' && platformView){
        if (!show) {
          let still = '';
          if (platformStageActive && lastBounds && platformView.webContents && !platformView.webContents.isDestroyed()) {
            try {
              const frame = await Promise.race([
                platformView.webContents.capturePage(),
                new Promise(resolve => setTimeout(() => resolve(null), 120))
              ]);
              if (seq !== embedHideSeq || !embedOverlayOpen) return { ok: true, visible: true };
              if (frame && !frame.isEmpty()) {
                still = 'data:image/jpeg;base64,' + frame.toJPEG(90).toString('base64');
                sendEmbedStill({ url: still, seq });
                await new Promise(resolve => setTimeout(resolve, 18));
              }
            } catch (_) {}
          }
          if (seq !== embedHideSeq || !embedOverlayOpen) return { ok: true, visible: true };
          platformViewVisible = false;
          platformView.setVisible(false);
          return { ok: true, visible: false, still };
        }
        const canShow = platformStageActive && !!lastBounds;
        platformViewVisible = canShow;
        platformView.setVisible(canShow);
        if (canShow && platformView.webContents && !platformView.webContents.isDestroyed()) {
          try { platformView.webContents.invalidate(); } catch (_) {}
        }
        sendEmbedStill({ clear: true, seq });
        return { ok: true, visible: canShow };
      }
    }catch(err){ return { ok: false, error: String(err && err.message || err) }; }
    return { ok: false, error: 'no-view' };
  });


  ipcMain.on('dw:platform-stage',(event,active)=>{
    if(event.sender!==windows.main?.webContents)return;
    platformStageActive=active===true;
    if(!platformStageActive)hidePlatformView();
  });
  ipcMain.on('dw:platform-view', (event, info) => {
    if(event.sender!==windows.main?.webContents)return;
    if(info && Object.hasOwn(info,'overlay'))return; // Visibility is driven by the renderer overlay observer.

    if (!info || !info.active) {
      // v0.53: 离开 08 / 关闭嵌入 / destroy:true → 真正销毁，避免错位残留层关不掉
      if (info?.destroy === true) {
        destroyPlatformView();
      } else {
        hidePlatformView();
      }
      lastIgnoreMouse = false;
      return;
    }
    // v0.55 弹出中：主窗绝不挂载嵌入（避免第二窗/黑层）
    if (popWindow && !popWindow.isDestroyed()) {
      try { destroyPlatformView(); } catch (_) { try { hidePlatformView(); } catch (__){} }
      lastIgnoreMouse = false;
      return;
    }
    lastIgnoreMouse = !!info.ignoreMouse;
    if (info.targetShotNo) {
      downloadTarget = { shotNo: info.targetShotNo };
    } else if (info.targetShot === null || info.targetShot === '') {
      downloadTarget = null;
    }
    if(!platformStageActive)return;
    ensurePlatformView(info || {});
    try {
      if (platformView && platformView.webContents && !platformView.webContents.isDestroyed()
          && typeof platformView.webContents.setIgnoreMouseEvents === 'function') {
        if (lastIgnoreMouse) {
          platformView.webContents.setIgnoreMouseEvents(true, { forward: true });
        } else {
          platformView.webContents.setIgnoreMouseEvents(false);
        }
      }
    } catch (_) {}
  });

  ipcMain.on('dw:set-download-target', (_e, payload) => {
    if (!payload || !payload.shotNo) downloadTarget = null;
    else downloadTarget = { shotNo: payload.shotNo, folder: payload.folder };
  });

  /* __DW_INBOX_ASSIGN__ · 把 _inbox 里的素材移动到 04/05/06 对应分类目录（只移动，不删除） */

  const stagedInbox=new Map();
  function availableInboxPath(dir,name){
    const {name:stem,ext}=path.parse(name);
    let target=path.join(dir,name), suffix=1;
    while(fs.existsSync(target) || workspace.inboxPaths.has(target)) target=path.join(dir,stem+' ('+(++suffix)+')'+ext);
    return target;
  }
  function inboxKind(name){
    const ext=path.extname(name).toLowerCase();
    if(['.jpg','.jpeg','.png','.webp','.gif','.bmp','.avif','.svg'].includes(ext)) return 'image';
    if(['.mp4','.mov','.webm','.mkv','.m4v','.avi'].includes(ext)) return 'video';
    if(['.mp3','.wav','.aac','.m4a','.ogg','.flac'].includes(ext)) return 'audio';
    return 'other';
  }
  async function finishInboxTransfer(token,entry,commit){
    entry.commit=commit;
    const file=commit?entry.src:entry.target;
    // Windows can briefly retain Chromium's video handle after the preview closes.
    for(let attempt=0;;attempt++){
      try{await fs.promises.unlink(file);break;}
      catch(err){
        if(err.code==='ENOENT') break;
        if(!['EPERM','EBUSY','EACCES'].includes(err.code) || attempt>=8) throw err;
        await new Promise(resolve=>setTimeout(resolve,Math.min(600,75*(attempt+1))));
      }
    }
    if(commit)externalHistory.remember(entry.root,entry.target,entry.platform,entry.src);
    stagedInbox.delete(token);
    workspace.inboxPaths.delete(entry.src);
  }
  ipcMain.handle('dw:inbox-assign', async (event, req={}) => {
    try{
      if(req.token){
        const entry=stagedInbox.get(req.token);
        if(!entry || entry.owner!==event.sender.id) throw Error('分配已失效');
        await finishInboxTransfer(req.token,entry,req.commit===true);
        return {ok:true};
      }
      const dirs={'00':'00_refs','04':'04_assets','05':'05_storyboard','06':'06_shots','07':'07_post_output'};
      const stage=dirs[req.stage], name=String(req.name||'');
      const cat=String(req.cat||'未分类').replace(/[\\/:*?"<>|]/g,'_').trim();
      if(!Object.hasOwn(dirs,req.stage) || !cat || /^[. ]+$/.test(cat) || !name || path.basename(name)!==name || /^[. ]+$/.test(name)) throw Error('目标环节、分类或文件名无效');
      const src=path.join(inboxDir(req.project),name);
      const pending=Array.from(stagedInbox).find(([,entry])=>entry.src===src && entry.commit!=null);
      if(pending){
        const [token,entry]=pending;
        await finishInboxTransfer(token,entry,entry.commit);
        if(entry.commit) return {ok:true,alreadyAssigned:true};
      }
      if(workspace.inboxPaths.has(src)) throw Error('素材正在下载或分配');
      const stat=fs.statSync(src);
      if(!stat.isFile()) throw Error('请选择文件');
      const dir=path.join(cardsDir550(req.project),stage,cat,req.mode==='alt'?'_alts':'');
      ensureDir(dir);
      const target=availableInboxPath(dir,name);
      const result={ok:true,path:target,name:path.basename(target),bytes:stat.size,kind:inboxKind(name)};
      const root=cardsDir550(req.project),platform=externalHistory.platformFor(root,src);
      if(req.prepare){
        fs.copyFileSync(src,target,fs.constants.COPYFILE_EXCL);
        result.token=require('node:crypto').randomUUID();
        stagedInbox.set(result.token,{owner:event.sender.id,src,target,root,platform});
        workspace.inboxPaths.add(src);
      }else {fs.renameSync(src,target);externalHistory.remember(root,target,platform,src);}
      return result;
    }catch(err){return {ok:false,error:err.message};}
  });

  ipcMain.handle('dw:inbox-rename',(event,req)=>{
    try{
      if(event.sender!==windows.main?.webContents)throw Error('请在主窗口重命名');
      const dir=inboxDir(req.project),root=cardsDir550(req.project);
      const names=[req.name,req.next].map(n=>String(n||'').trim());
      if(names.some(n=>!n || n!==path.basename(n) || /[<>:"/\\|?*\x00-\x1f]|[. ]$/.test(n) || /^(con|aux|nul|prn|com[1-9]|lpt[1-9])(\.|$)/i.test(n)))throw Error('文件名无效');
      const [from,to]=names.map(n=>path.join(dir,n));
      if(path.extname(from).toLowerCase()!==path.extname(to).toLowerCase())throw Error('请保留文件扩展名');
      if(from!==to){
        if(workspace.inboxPaths.has(from) || workspace.inboxPaths.has(to))throw Error('文件正在下载');
        if(fs.existsSync(to))throw Error('已有同名文件');
        const detail=externalHistory.platformFor(root,from);
        fs.renameSync(from,to);externalHistory.remember(root,to,detail,from);notifyHistory();
      }
      return {ok:true,name:names[1]};
    }catch(e){return {ok:false,error:e.message};}
  });
  ipcMain.handle('dw:list-inbox', async (_e,project) => {
    const dir=inboxDir(project);
    return fs.readdirSync(dir,{withFileTypes:true}).filter(e=>e.isFile() && !e.name.startsWith('.') && !workspace.inboxPaths.has(path.join(dir,e.name))).map(e=>{
      const full=path.join(dir,e.name),st=fs.statSync(full);
      return {name:e.name,path:full,bytes:st.size,size:(st.size/1048576).toFixed(1)+' MB',
        kind:inboxKind(e.name),mtime:st.mtimeMs,at:st.mtime.toISOString()};
    });
  });


  ipcMain.handle('dw:platform-pop-open', async (_e, info) => {
    try {
      return openPopWindow(info || {});
    } catch (err) {
      console.error('[dw] pop open', err);
      return { ok: false, reason: String(err && err.message || err) };
    }
  });

  ipcMain.handle('dw:platform-pop-close', async () => {
    closePopWindow(false);
    askRendererResync();
    setTimeout(askRendererResync, 80);
    setTimeout(askRendererResync, 200);
    return { ok: true };
  });

  ipcMain.handle('dw:platform-pop-focus', async () => {
    if (popWindow && !popWindow.isDestroyed()) {
      try { popWindow.show(); popWindow.focus(); } catch (_) {}
      return { ok: true };
    }
    return { ok: false };
  });


  ipcMain.handle('dw:external-canvas-drop', async(event,req={})=>{
    try{
      if(event.sender!==windows.main?.webContents || !req.project?.name)throw Error('请从当前项目选择素材');
      const site=workspace.sites.find(s=>s.id===req.site);
      const pop=popWindow && !popWindow.isDestroyed();
      const web=pop?popWindow.webContents:platformView?.webContents;
      if(!site || !web || (!pop && (!platformStageActive || !lastBounds)) || (pop?popInfo?.platformId:currentPlatform?.id)!==site.id)throw Error('请先打开目标网站的画布');
      const {canvasFiles,dropOnCanvas}=require('./external-canvas');
      const files=await canvasFiles(req.urls,[cardsDir550(req.project),path.join(resolveProjectsBase(),'_public_assets')],req.previz===true);
      const prompt=String(req.prompt||'');
      if(prompt.length>200000)throw Error('提示词过长');
      const category=['image','video','audio','language'].includes(req.category)?req.category:null;
      const references=req.references;
      if(references!=null && (!Array.isArray(references)||references.length!==files.length||references.some(r=>!r||typeof r.name!=='string'||!r.name.trim()||!/^(?:图片|视频|音频)\d+$/.test(r.token))))throw Error('素材名与连线清单不一致，请重新发送');
      const status=await dropOnCanvas(web,new URL(site.url).origin,files,prompt,category,category==='video' && req.previz===true,req.repair===true,references);
      return {ok:true,count:files.length,status};
    }catch(e){
      if(e.revealFile)shell.showItemInFolder(e.revealFile);
      return {ok:false,error:e.message};
    }
  });

  app.on('web-contents-created', (_e, contents) => {
    /* __DW_T1340_EMBED2__ · 判定“是否属于外部平台视图”（比 id 比对更稳：按 session 判定） */
    function belongsToPlatform(contents) {
      try {
        const pv = (typeof platformView !== 'undefined') ? platformView : null;
        const pw = (typeof popWindow !== 'undefined') ? popWindow : null;
        if (pv && !pv.isDestroyed() && pv.webContents && !pv.webContents.isDestroyed()) {
          if (pv.webContents.id === contents.id) return pv.webContents;
          try { if (contents.session && pv.webContents.session && contents.session === pv.webContents.session) return pv.webContents; } catch (_) {}
        }
        if (pw && !pw.isDestroyed() && pw.webContents && !pw.webContents.isDestroyed()) {
          if (pw.webContents.id === contents.id) return pw.webContents;
          try { if (contents.session && pw.webContents.session && contents.session === pw.webContents.session) return pw.webContents; } catch (_) {}
        }
      } catch (_) {}
      return null;
    }

    contents.setWindowOpenHandler(({ url, frameName }) => {
      if(contents===windows.main?.webContents && url==='about:blank' && /^dw-prompt-[a-z0-9-]+$/i.test(frameName)){
        return {action:'allow',overrideBrowserWindowOptions:{width:960,height:760,minWidth:520,minHeight:420,autoHideMenuBar:true,backgroundColor:'#0d0f14',webPreferences:{nodeIntegration:false,contextIsolation:true}}};
      }
      try {
        const owner = belongsToPlatform(contents);
        if (owner && /^https?:/i.test(url)) {
          /* 平台内的一切新窗口 → 在当前平台视图里打开，绝不交系统浏览器 */
          try { owner.loadURL(url); } catch (_) {}
          return { action: 'deny' };
        }
      } catch (_) {}
      if (/^https?:/i.test(url)) shell.openExternal(url);
      return { action: 'deny' };
    });

    /* 平台视图内的整页跳转也允许（默认允许），但绝不在主窗加载 */
    try {
      contents.on('will-navigate', (ev, url) => {
        try {
          const owner = belongsToPlatform(contents);
          if (owner && /^https?:/i.test(url)) return; /* 允许在平台视图内跳转 */
        } catch (_) {}
      });
    } catch (_) {}
  });
  return {hasView:()=>!!platformView,askRendererResync,syncPlatformBounds,destroyPlatformView,closePopWindow};
};

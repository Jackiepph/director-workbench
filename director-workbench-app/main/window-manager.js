/*
 * 导演工作台 · Director Workbench (DWB)
 * Copyright (c) 2026 二次元bug
 * Repository: https://github.com/Jackiepph/director-workbench
 * License: PolyForm-Noncommercial-1.0.0 (Non-Commercial Open Source)
 */
'use strict';
const fs=require('node:fs');
const path=require('node:path');
const APP_ICON_CANDIDATE = path.join(__dirname, '..', 'resources', process.platform === 'win32' ? 'icon.ico' : 'icon.png');
const APP_ICON = fs.existsSync(APP_ICON_CANDIDATE) ? APP_ICON_CANDIDATE : undefined;
module.exports=function registerWindows({app,ipcMain,BrowserWindow,Menu,windows,workspace,platform,production,APP_NAME,PUBLIC_LIB_DIR,dwAppVersion174,ensureHistDirs194,requestWindow}){
  function createWindow() {
    windows.main = new BrowserWindow({
      width: 1440,
      height: 900,
      minWidth: 1024,
      minHeight: 640,
      title: `${APP_NAME} · DWB V${dwAppVersion174()}`,
      icon: APP_ICON,
      backgroundColor: '#0d0f14',
      show: false,
      autoHideMenuBar: true, /* FIX8419: 隐藏原生菜单栏，避免与 HTML #menubar 双壳 */
      webPreferences: {
        preload: path.join(__dirname, '..', 'preload', 'preload.js'),
        contextIsolation: true,
        nodeIntegration: false,
        sandbox: false,
        webviewTag: false,
        additionalArguments:production?['--dw-production']:[],
        backgroundThrottling: false /* FIX8413 t178u: 空闲不降频，减轻黑屏/定时器停摆 */
      }
    });

    const html = path.join(__dirname, '..', 'renderer', 'index.html');
    windows.main.loadFile(html, { query: { v: dwAppVersion174() } }); /* t174u: 版本号经 query 下发到渲染层 */

    windows.main.once('ready-to-show', () => {
      windows.main.show();
    });

    /* FIX8424 t215u: render-process-gone 最多 reload 1 次；渲染层用 sessionStorage 恢复工作区（避免回首页） */
    try {
      let _gone8413 = 0;
      windows.main.webContents.on('render-process-gone', (_e, details) => {
        try { console.warn('[FIX8424] render-process-gone', details && details.reason); } catch (_) {}
        if (_gone8413 >= 1) {
          try { console.warn('[FIX8424] gone: already reloaded once — stop (no loop)'); } catch (_) {}
          return;
        }
        _gone8413++;
        setTimeout(() => {
          try {
            if (windows.main && !windows.main.isDestroyed()) {
              windows.main.webContents.reload();
            }
          } catch (_) {}
        }, 400);
      });
      windows.main.webContents.on('unresponsive', () => {
        try { console.warn('[FIX8413] webContents unresponsive'); } catch (_) {}
        setTimeout(() => {
          try {
            if (windows.main && !windows.main.isDestroyed() && windows.main.webContents.isLoading && !windows.main.webContents.isLoading()) {
              /* soft: ask renderer to recover via IPC */
              windows.main.webContents.send('dw:ui-recover', { why: 'unresponsive' });
            }
          } catch (_) {}
        }, 1500);
      });
      windows.main.webContents.on('responsive', () => { try { _gone8413 = 0; } catch (_) {} });
    } catch (_) {}

    windows.main.on('close', () => {
      try { destroyAllChildWindows843('main-close'); } catch (_) {}
    });
    windows.main.on('closed', () => {
      try { destroyAllChildWindows843('main-closed'); } catch (_) {}
      platform.destroyPlatformView();
      platform.closePopWindow(true);
      windows.main = null;
    });

    let resyncTimer;
    const resync = () => {
      if (!platform.hasView()) return;
      clearTimeout(resyncTimer);
      resyncTimer = setTimeout(platform.askRendererResync, 100);
    };
    windows.main.once('closed', () => clearTimeout(resyncTimer));
    windows.main.on('resize', resync);
    windows.main.on('move', () => { platform.syncPlatformBounds(); });
    windows.main.on('maximize', resync);
    windows.main.on('unmaximize', resync);
    windows.main.on('enter-full-screen', resync);
    windows.main.on('leave-full-screen', resync);

    const workspaceWindow = windows.main;
    function sendWorkspaceMode(){
      workspaceWindow.webContents.send('dw:workspace-expanded', workspaceWindow.isMaximized() || workspaceWindow.isFullScreen());
    }
    workspaceWindow.webContents.on('did-finish-load',sendWorkspaceMode);
    for(const event of ['maximize','unmaximize','enter-full-screen','leave-full-screen']) workspaceWindow.on(event,sendWorkspaceMode);

    buildMenu();
  }

  function buildMenu() {
    /* FIX8419: 不要原生 文件/查看/帮助 — 与 HTML #menubar 叠成双菜单「套壳感」。
       唯一菜单栏 = renderer #menubar。DevTools/刷新由 FIX8419_MAIN before-input-event 保留。 */
    try { Menu.setApplicationMenu(null); } catch (e) {}
    try {
      if (windows.main && !windows.main.isDestroyed()) {
        windows.main.setAutoHideMenuBar(true);
        windows.main.setMenuBarVisibility(false);
        if (typeof windows.main.setMenu === 'function') windows.main.setMenu(null);
      }
    } catch (e) {}
    try { global.__DW_FIX8419_SINGLE_MENU__ = 1; } catch (e) {}
  }


  const watchLibrary = require('./library-watch');
  let stopLibraryWatch = null;
  function closeLibraryWatch() {
    stopLibraryWatch?.();
    stopLibraryWatch = null;
  }
  function startLibraryWatch() {
    closeLibraryWatch();
    const web = windows.manager?.webContents;
    if (!web || web.isDestroyed()) return;
    stopLibraryWatch = watchLibrary(PUBLIC_LIB_DIR(), workspace.currentDir, changes => {
      if (!web.isDestroyed()) web.send('dw:library-changed', changes);
    });
  }
  function setActiveProject(dir) {
    if (dir === workspace.currentDir) return;
    workspace.currentDir = dir;
    if (stopLibraryWatch) {
      startLibraryWatch();
      windows.manager?.webContents.send('dw:library-changed', {project: []});
    }
  }
  ipcMain.handle('dw:watch-library', (event, enabled = true) => {
    if (event.sender !== windows.manager?.webContents) return false;
    if (!enabled) closeLibraryWatch();
    else if (!stopLibraryWatch) startLibraryWatch();
    return true;
  });

  ipcMain.handle('dw:open-manager', async (_e, req) => {
    try {
      const tab = String((req && req.tab) || 'projects');
      if (windows.manager && !windows.manager.isDestroyed()) {
        windows.manager.show();
        windows.manager.focus();
        try {
          windows.manager.webContents.send('dw:window-payload',{kind:'manager-tab',tab});
        } catch (_) {}
        return { ok: true, reused: true };
      }
      const pb = windows.main && !windows.main.isDestroyed() ? windows.main.getBounds() : { x: 80, y: 80, width: 1200, height: 800 };
      windows.manager = new BrowserWindow({
        width: 980,
        height: 720,
        minWidth: 640,
        minHeight: 460,
        x: Math.max(30, (pb.x || 80) + 80),
        y: Math.max(30, (pb.y || 80) + 60),
        title: '项目与资产库 — 导演工作台 · DWB',
        icon: APP_ICON,
        backgroundColor: '#0d0f14',
        show: false,
        parent: undefined,
        modal: false,
        webPreferences: {
          preload: path.join(__dirname, '..', 'preload', 'preload.js'),
          contextIsolation: true,
          nodeIntegration: false,
          sandbox: false
        }
      });
      windows.manager.once('ready-to-show', () => { try { windows.manager.show(); } catch (_) {} });
      windows.manager.on('closed', () => { closeLibraryWatch(); windows.manager = null; });
      windows.manager.webContents.on('render-process-gone', closeLibraryWatch);
      const file = path.join(__dirname, '..', 'renderer', 'manager-window.html');
      await windows.manager.loadFile(file, { query: { tab: tab } });
      return { ok: true, reused: false };
    } catch (e) { return { ok: false, error: String((e && e.message) || e) }; }
  });

  function documentWindow(kind,options,makePayload){
    let latest,ready;
    ipcMain.handle('dw:open-'+kind+'-window',async(_event,req)=>{
      try{
        latest=makePayload(req || {});
        let win=windows[kind];
        const reused=!!win && !win.isDestroyed();
        if(reused){win.show();win.focus();}
        else{
          win=new BrowserWindow({...options,icon:APP_ICON,backgroundColor:'#0d0f14',webPreferences:{
            preload:path.join(__dirname,'..','preload','preload.js'),contextIsolation:true,nodeIntegration:false
          }});
          windows[kind]=win;
          win.once('closed',()=>{if(windows[kind]===win)windows[kind]=null;});
          ready=win.loadFile(path.join(__dirname,'..','renderer',kind+'-window.html'));
        }
        const payload=latest;
        await ready;
        if(!reused && win===windows[kind]){
          win.webContents.on('did-finish-load',()=>{
            if(win===windows[kind])win.webContents.send('dw:window-payload',{kind,...latest});
          });
        }
        if(win===windows[kind] && payload===latest)win.webContents.send('dw:window-payload',{kind,...payload});
        return reused?{ok:true,reused:true}:{ok:true};
      }catch(error){return {ok:false,error:error.message};}
    });
  }
  documentWindow('diff',{width:1180,height:780,minWidth:820,minHeight:540,title:'分镜头脚本 · 比较 — 导演工作台'},
    req=>({data:String(req.data || '{}')}));
  documentWindow('prompt',{width:980,height:720,minWidth:720,minHeight:520,title:'AI 提示词 — 导演工作台'},
    req=>({text:String(req.text || '')}));

  ipcMain.handle('dw:open-prompt-lib', async () => {
    try {
      if (windows.library && !windows.library.isDestroyed()) {
        windows.library.show();
        windows.library.focus();
        return { ok: true, reused: true };
      }
      const parentBounds = windows.main && !windows.main.isDestroyed() ? windows.main.getBounds() : { x: 80, y: 80, width: 1100, height: 720 };
      windows.library = new BrowserWindow({
        width: 960,
        height: 840,
        minWidth: 640,
        minHeight: 520,
        x: Math.max(40, (parentBounds.x || 80) + 60),
        y: Math.max(40, (parentBounds.y || 80) + 40),
        title: '提示词库 · 常用模板 — 导演工作台 · DWB V'+dwAppVersion174(),
        icon: APP_ICON,
        backgroundColor: '#0d0f14',
        show: false,
        parent: undefined, // independent — not modal
        modal: false,
        webPreferences: {
          preload: path.join(__dirname, '..', 'preload', 'preload.js'),
          contextIsolation: true,
          nodeIntegration: false,
          sandbox: false
        }
      });
      windows.library.once('ready-to-show', () => { try { windows.library.show(); } catch (_) {} });
      windows.library.on('closed', () => { windows.library = null; });
      await windows.library.loadFile(path.join(__dirname, '..', 'renderer', 'plib-window.html'),{query:{v:dwAppVersion174()}});
      return { ok: true, reused: false };
    } catch (err) {
      console.error('[dw] open-prompt-lib', err);
      return { ok: false, error: String(err && err.message || err) };
    }
  });

  /* __DW_CLOSE_CHILDREN843__ t151u: destroy child windows when main closes */
  function destroyAllChildWindows843(reason) {
    try {
      const list = [];
      try { if (typeof windows.library !== 'undefined' && windows.library) list.push(windows.library); } catch (_) {}
      try { if (typeof windows.api !== 'undefined' && windows.api) list.push(windows.api); } catch (_) {}
      try { if (typeof windows.form !== 'undefined' && windows.form) list.push(windows.form); } catch (_) {}
      try { if (typeof windows.canvas !== 'undefined' && windows.canvas) list.push(windows.canvas); } catch (_) {}
      list.forEach(function(w){
        try {
          if (w && !w.isDestroyed()) {
            try { w.removeAllListeners('close'); } catch (_) {}
            try { w.removeAllListeners('closed'); } catch (_) {}
            try { w.destroy(); } catch (_) { try { w.close(); } catch (__) {} }
          }
        } catch (_) {}
      });
      try { windows.library = null; } catch (_) {}
      try { windows.api = null; } catch (_) {}
      try { windows.form = null; } catch (_) {}
      try { windows.canvas = null; } catch (_) {}
      /* Sweep any other non-main BrowserWindows */
      try {
        const { BrowserWindow: BW } = require('electron');
        BW.getAllWindows().forEach(function (w) {
          try {
            if (!w || w.isDestroyed()) return;
            if (windows.main && w.id === windows.main.id) return;
            try { w.destroy(); } catch (_) { try { w.close(); } catch (__) {} }
          } catch (_) {}
        });
      } catch (_) {}
    } catch (_) {}
  }

  let apiGenContext78 = null;

  let apiOpenSequence=0;

  function stageTitle848d(ctx, mode) {
    return (mode === 'canvas' ? 'API 无限画布' : 'API 列表生成') + ' — 导演工作台 V' + dwAppVersion174();
  }
  ipcMain.handle('dw:open-api-gen', async (_e, ctx) => {
    try {
      apiGenContext78 = ctx || {};
      const mode = (ctx && String(ctx.viewMode || '') === 'canvas') || (ctx && ctx.canvasMode) ? 'canvas' : 'form';
      apiGenContext78 = Object.assign({}, apiGenContext78, { viewMode: mode, canvasMode: mode === 'canvas', requestId:++apiOpenSequence });
      /* FIX13: 每个窗口只拿自己模式的 ctx（原全局 ctx 被后开的画布覆盖 → 列表窗收到 viewMode=canvas 被锁成画布） */
      windows.apiContext[mode] = apiGenContext78;
      const myCtx13 = apiGenContext78;
      let win = mode === 'canvas' ? windows.canvas : windows.form;
      /* Also keep windows.api alias for form (compat) */
      if (win && !win.isDestroyed()) {
        win.show();
        win.focus();
        try { win.setTitle(stageTitle848d(myCtx13, mode)); } catch (_) {}
        const pushReuse848b = () => {
          if(windows.apiContext[mode]!==myCtx13 || win.isDestroyed())return;
          try { win.webContents.send('dw:api-gen-context', myCtx13); } catch (_) {}
          try { win.setTitle(stageTitle848d(myCtx13, mode)); } catch (_) {}
        };
        pushReuse848b();
        setTimeout(pushReuse848b, 100);
        setTimeout(pushReuse848b, 500);
        return { ok: true, reused: true, viewMode: mode };
      }
      const parentBounds = windows.main && !windows.main.isDestroyed() ? windows.main.getBounds() : { x: 80, y: 80, width: 1200, height: 800 };
      const offset = mode === 'canvas' ? 120 : 80;
      win = new BrowserWindow({
        width: mode === 'canvas' ? 960 : 880,
        height: mode === 'canvas' ? 760 : 720,
        minWidth: 640,
        minHeight: 520,
        x: Math.max(40, (parentBounds.x || 80) + offset),
        y: Math.max(40, (parentBounds.y || 80) + (mode === 'canvas' ? 70 : 50)),
        title: stageTitle848d(myCtx13, mode),
        icon: APP_ICON,
        backgroundColor: '#0d0f14',
        show: false,
        parent: undefined,
        modal: false,
        webPreferences: {
          preload: path.join(__dirname, '..', 'preload', 'preload.js'),
          contextIsolation: true,
          nodeIntegration: false,
          sandbox: false
        }
      });
      win.once('ready-to-show', () => { try { win.show(); } catch (_) {} });
      const myMode = mode;
      win.on('closed', () => {
        if (myMode === 'canvas') windows.canvas = null;
        else { windows.form = null; windows.api = null; }
      });
      if (mode === 'canvas') windows.canvas = win;
      else { windows.form = win; windows.api = win; }
      await win.loadFile(path.join(__dirname, '..', 'renderer', 'api-window.html'), { query: { mode: mode, v: dwAppVersion174() } });
      /* stamp848b: re-send ctx after load so title/stage not stuck on defaults */
      const sendCtx848b = () => {
        if(windows.apiContext[mode]!==myCtx13)return;
        try { if (win && !win.isDestroyed()) win.webContents.send('dw:api-gen-context', myCtx13); } catch (_) {}
      };
      sendCtx848b();
      try { win.setTitle(stageTitle848d(myCtx13, mode)); } catch (_) {}
      try {
        win.webContents.once('did-finish-load', () => {
          sendCtx848b();
          try { win.setTitle(stageTitle848d(myCtx13, mode)); } catch (_) {}
          setTimeout(sendCtx848b, 200);
          setTimeout(sendCtx848b, 800);
          setTimeout(() => { try { win.setTitle(stageTitle848d(myCtx13, mode)); } catch (_) {} }, 300);
        });
      } catch (_) {}
      try {
        win.once('ready-to-show', () => { setTimeout(sendCtx848b, 50); });
      } catch (_) {}
      return { ok: true, reused: false, viewMode: mode };
    } catch (err) {
      console.error('[dw] open-api-gen', err);
      return { ok: false, error: String(err && err.message || err) };
    }
  });
  ipcMain.handle('dw:api-gen-ready', async (e) => {
    /* FIX13: 按发送方窗口返回其模式的 ctx */
    try {
      const w = BrowserWindow.fromWebContents(e.sender);
      if (w && w === windows.canvas) return windows.apiContext.canvas || { viewMode: 'canvas', canvasMode: true };
      if (w && (w === windows.form || w === windows.api)) return windows.apiContext.form || { viewMode: 'form', canvasMode: false };
      const u = String(e.sender.getURL() || '');
      if (/[?&]mode=canvas/.test(u)) return windows.apiContext.canvas || { viewMode: 'canvas', canvasMode: true };
      if (/[?&]mode=form/.test(u)) return windows.apiContext.form || { viewMode: 'form', canvasMode: false };
    } catch (_) {}
    return apiGenContext78 || {};
  });
  ipcMain.handle('dw:api-gen-refresh-mats', async (e) => {
    /* __DW_T283_REFRESH_IPC__ · 从主窗 live CARDS 拉新鲜 stageMats，写入 API ctx 并推送 */
    try {
      if (!windows.main || windows.main.isDestroyed()) {
        return { ok: false, stageMats280: {}, stageMatsFlat282: [], error: 'no-main' };
      }
      let snap = { ok: 0, stageMats280: {}, stageMatsFlat282: [] };
      try {
        snap = await requestWindow(windows.main,'materials');
      } catch (err) {
        snap = { ok: 0, stageMats280: {}, stageMatsFlat282: [], error: String(err && err.message || err) };
      }
      const w = BrowserWindow.fromWebContents(e.sender);
      let mode = 'form';
      try {
        if (w && w === windows.canvas) mode = 'canvas';
        else if (w && (w === windows.form || w === windows.api)) mode = 'form';
        else {
          const u = String(e.sender.getURL() || '');
          if (/[?&]mode=canvas/.test(u)) mode = 'canvas';
        }
      } catch (_) {}
      const prev = windows.apiContext[mode] || apiGenContext78 || {};
      const next = Object.assign({}, prev, {
        stageMats280: (snap && snap.stageMats280) || {},
        stageMatsFlat282: (snap && snap.stageMatsFlat282) || [],
        __t283mats: 1,
        collectStageMaterials280: true
      });
      windows.apiContext[mode] = next;
      apiGenContext78 = next;
      try {
        if (w && !w.isDestroyed()) w.webContents.send('dw:api-gen-context', next);
      } catch (_) {}
      return Object.assign({ ok: true, viewMode: mode }, next);
    } catch (err) {
      console.error('[dw] api-gen-refresh-mats', err);
      return { ok: false, stageMats280: {}, stageMatsFlat282: [], error: String(err && err.message || err) };
    }
  });
  ipcMain.handle('dw:api-gen-close', async (event) => {
    try {
      const sender=BrowserWindow.fromWebContents(event.sender);
      if(sender!==windows.form && sender!==windows.canvas)return {ok:false,error:'未知的生成窗口'};
      sender.close();
      return { ok: true };
    } catch (err) {
      return { ok: false, error: String(err && err.message || err) };
    }
  });

  ipcMain.handle('dw:open-gen-hist', async (_e, opts) => {
    try {
      ensureHistDirs194();
      if (windows.history && !windows.history.isDestroyed()) {
        windows.history.focus();
        try { windows.history.webContents.send('dw:gen-hist-resync', opts || {}); } catch (_) {}
        return { ok: true, reused: true };
      }
      windows.history = new BrowserWindow({
        width: 980,
        height: 720,
        minWidth: 720,
        minHeight: 520,
        title: '历史生成 — 导演工作台 · DWB V'+dwAppVersion174(),
        icon: APP_ICON,
        backgroundColor: '#0d0f14',
        webPreferences: {
          preload: path.join(__dirname, '..', 'preload', 'preload.js'),
          contextIsolation: true,
          nodeIntegration: false,
          sandbox: false
        }
      });
      windows.history.on('closed', () => { windows.history = null; });
      await windows.history.loadFile(path.join(__dirname, '..', 'renderer', 'hist-window.html'));
      try { windows.history.webContents.send('dw:gen-hist-resync', opts || {}); } catch (_) {}
      return { ok: true };
    } catch (err) {
      return { ok: false, error: String(err && err.message || err) };
    }
  });

  /* ==== FIX8419_MAIN · 单菜单(去原生双壳) · 禁自动整页重置 · 加速键保留 ==== */
  (() => {
    try {
      const { Menu, BrowserWindow, globalShortcut, ipcMain, app } = require('electron');

      function applySingleMenu8419() {
        try {
          /* 唯一菜单：渲染层 HTML #menubar。原生 Menu 与之叠成「网页套壳」双栏。 */
          Menu.setApplicationMenu(null);
          BrowserWindow.getAllWindows().forEach((w) => {
            try {
              w.setAutoHideMenuBar(true);
              w.setMenuBarVisibility(false);
              if (typeof w.setMenu === 'function') w.setMenu(null);
            } catch (e) {}
          });
          try { global.__DW_FIX8419_SINGLE_MENU__ = 1; } catch (e) {}
          try { console.log('[FIX8419_MAIN] native application menu cleared · HTML menubar only'); } catch (e) {}
        } catch (e) {
          try { console.warn('[FIX8419_MAIN] menu clear fail', e); } catch (e2) {}
        }
      }

      /* Override buildMenu if still referenced */
      try {
        if (typeof buildMenu === 'function') {
          const _bm = buildMenu;
          buildMenu = function () { applySingleMenu8419(); };
        }
      } catch (e) {}
      try { global.buildMenu8419 = applySingleMenu8419; } catch (e) {}

      applySingleMenu8419();
      app.whenReady().then(() => {
        applySingleMenu8419();
        setTimeout(applySingleMenu8419, 300);
        setTimeout(applySingleMenu8419, 1500);
      }).catch(() => {});

      /* Keep DevTools / reload accelerators without native menu bar */
      function wireAccel8419() {
        try {
          if (global.__DW_FIX8419_ACCEL__) return;
          global.__DW_FIX8419_ACCEL__ = 1;
          const bind = (win) => {
            if (!win || win.isDestroyed() || win.__8419accel) return;
            win.__8419accel = 1;
            win.webContents.on('before-input-event', (event, input) => {
              try {
                if (input.type !== 'keyDown') return;
                const key = String(input.key || '').toLowerCase();
                const ctrl = !!(input.control || input.meta);
                if (key === 'f12' || (ctrl && input.shift && key === 'i')) {
                  event.preventDefault();
                  try { win.webContents.toggleDevTools(); } catch (e) {}
                  return;
                }
                if (ctrl && key === 'r') {
                  /* 用户主动刷新：允许；与自动 ui-dead 重载区分 */
                  event.preventDefault();
                  try {
                    global.__DW_ALLOW_UI_RELOAD__ = true;
                    win.webContents.reload();
                    setTimeout(() => { try { global.__DW_ALLOW_UI_RELOAD__ = false; } catch (e) {} }, 2000);
                  } catch (e) {}
                }
              } catch (e) {}
            });
            try {
              win.setAutoHideMenuBar(true);
              win.setMenuBarVisibility(false);
              if (typeof win.setMenu === 'function') win.setMenu(null);
            } catch (e) {}
          };
          BrowserWindow.getAllWindows().forEach(bind);
          app.on('browser-window-created', (_e, win) => {
            try { bind(win); applySingleMenu8419(); } catch (e) {}
          });
        } catch (e) {}
      }
      wireAccel8419();
      setTimeout(wireAccel8419, 500);

      /* Harden: ui-dead never reloads; soft recover only */
      ipcMain.on('dw:ui-dead', (e, info) => {
        try { console.warn('[FIX8419] ui-dead ignored (no auto reload)', info && info.why); } catch (err) {}
        try {
          const win = BrowserWindow.fromWebContents(e.sender);
          if (win && !win.isDestroyed()) {
            win.webContents.send('dw:ui-recover', { soft: true, why: (info && info.why) || 'ui-dead', noReload: true });
          }
        } catch (err) {}
      });

      ipcMain.handle('dw:ui-reload', async (_e, payload) => {
        const allow = !!(payload && (payload.allow === true || payload.force === true || payload.user === true))
          || !!global.__DW_ALLOW_UI_RELOAD__;
        if (!allow) {
          try { console.warn('[FIX8419] blocked dw:ui-reload'); } catch (e) {}
          return { ok: false, blocked: true };
        }
        try {
          const wins = BrowserWindow.getAllWindows();
          const win = wins.find((w) => { try { return /index\.html/.test(w.webContents.getURL()); } catch (e) { return false; } }) || wins[0];
          if (win && !win.isDestroyed()) {
            win.webContents.reload();
            return { ok: true };
          }
        } catch (e) {
          return { ok: false, error: String(e && e.message || e) };
        }
        return { ok: false, error: 'no-window' };
      });

      /* Probe channel for asar/runtime proof */
      try { ipcMain.removeHandler('dw:fix8419-probe'); } catch (e) {}
      ipcMain.handle('dw:fix8419-probe', async () => {
        let menuNull = false;
        try { menuNull = Menu.getApplicationMenu() == null; } catch (e) {}
        return {
          ok: true,
          stamp: 'FIX8419_MAIN',
          singleMenu: !!global.__DW_FIX8419_SINGLE_MENU__,
          applicationMenuNull: menuNull
        };
      });

      console.log('[FIX8419_MAIN] ready');
    } catch (e) {
      try { console.error('[FIX8419_MAIN] fail', e); } catch (e2) {}
    }
  })();
  return {createWindow,setActiveProject,destroyAllChildWindows843};
};

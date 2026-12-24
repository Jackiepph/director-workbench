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
const { pathToFileURL } = require('url');
const externalHistory=require('./external-history');
const {shortCache,historyIndex,matchHistory}=require('./media-index');
module.exports=function registerHistory({app,ipcMain,windows,workspace,requestWindow,ensureHistDirs194,ensureDir,wugangDir,cardsDir550,isEphemeralPath292,STAGE_DIR_980}){
  const cachedHistory = shortCache(4);
  ipcMain.handle('dw:hydrate-hist-path', async (_e, hint) => {
    try {
      const roots = [];
      try {
        const wg = wugangDir();
        ['历史生成', '06_shots', '04_assets', '06_video', '07_post_output', 'audio'].forEach((sub) => { /* __DW_T414_HYDRATE_07__ */
          roots.push(path.join(wg, sub));
        });
      } catch (_) {}
      try {
        if (global.__DW_LAST_HIST_DIR__) roots.push(global.__DW_LAST_HIST_DIR__);
      } catch (_) {}
      const unique = [...new Set(roots.map(dir => path.resolve(dir)))];
      const index = await cachedHistory(JSON.stringify(unique), () => historyIndex(unique));
      const match = row => matchHistory(index, row || {}, roots.length);
      return Array.isArray(hint) ? hint.map(match) : match(hint);
    } catch (err) {
      return { ok: false, error: String(err && err.message || err) };
    }
  });

  ipcMain.handle('dw:ensure-hist-dir', async () => {
    try {
      const root = ensureHistDirs194();
      const dir = path.join(root, '历史生成');
      ensureDir(dir);
      try { global.__DW_LAST_HIST_DIR__ = dir; global.__DW_PROJECT_ROOT__ = root; } catch (_) {}
      const isTemp = (typeof isEphemeralPath292 === 'function') ? isEphemeralPath292(dir) : false;
      /* __DW_T296_NO_PATH_HINT__ · 中性 pathHintMsg（历史窗不再展示红框提示） */
      const pathHintMsg = isTemp
        ? ('当前历史生成落在临时目录，重启会丢。请把 EXE 放到可写目录（EXE 同级 projects\\雾港\\历史生成\\）')
        : ('落盘目录：' + dir);
      return { ok: true, root, path: dir, histDir: dir, isTemp, pathHint: dir, pathHintMsg, __t292: 1, __t296: 1 };
    } catch (err) {
      return { ok: false, error: String(err && err.message || err) };
    }
  });

  ipcMain.handle('dw:persist-into-hist', async (_e, req) => {
    /* __DW_T292_PERSIST_HIST__ · 把 Temp/外部文件拷进项目 历史生成 */
    try {
      req = req || {};
      const fs = require('fs');
      const path = require('path');
      const { pathToFileURL, fileURLToPath } = require('url');
      let src = String(req.path || req.localPath || '');
      if (!src && req.url && /^file:/i.test(String(req.url))) {
        try { src = fileURLToPath(String(req.url)); } catch (_) {}
      }
      if (!src || !fs.existsSync(src)) return { ok: false, error: 'missing-src' };
      const root = ensureHistDirs194();
      const hist = path.join(root, '历史生成');
      ensureDir(hist);
      const srcNorm = path.normalize(src);
      if (srcNorm.toLowerCase().startsWith(path.normalize(hist).toLowerCase() + path.sep)
          || srcNorm.toLowerCase() === path.normalize(hist).toLowerCase()) {
        return { ok: true, path: srcNorm, fileUrl: pathToFileURL(srcNorm).toString(), already: true, histDir: hist, __t292: 1 };
      }
      const base = String(req.name || path.basename(src)).replace(/[^\w\u4e00-\u9fa5.-]+/g, '_').slice(0, 80) || ('media_' + Date.now());
      const ext = path.extname(src) || path.extname(base) || '.png';
      const stem = path.basename(base, path.extname(base)) || 'media';
      let dest = path.join(hist, stem + ext);
      let n = 0;
      while (fs.existsSync(dest) && n < 80) {
        n++;
        dest = path.join(hist, stem + '_' + n + ext);
      }
      fs.copyFileSync(src, dest);
      return { ok: true, path: dest, fileUrl: pathToFileURL(dest).toString(), histDir: hist, __t292: 1 };
    } catch (err) {
      return { ok: false, error: String(err && err.message || err) };
    }
  });


  function materializeIntoStage980(srcPath, stage, root) {
    if (!srcPath) return null;
    const dirName = STAGE_DIR_980[String(stage)] || '05_storyboard';
    const target = path.join(root || wugangDir(), dirName, '_alts');
    ensureDir(target);
    const ext = path.extname(srcPath), stem = path.basename(srcPath,ext);
    for(let n=0;;n++){
      const dest=path.join(target,stem+(n?'_'+n:'')+ext);
      if(path.resolve(srcPath)===path.resolve(dest)) return dest;
      try{fs.copyFileSync(srcPath,dest,fs.constants.COPYFILE_EXCL);return dest;}
      catch(e){if(e.code!=='EEXIST') throw e;}
    }
  }

  function recipeStore(){return require('./media-recipes')(path.join(app.getPath('userData'),'media-recipes'));}
  ipcMain.handle('dw:gen-hist-send-stage', async (_e, payload) => {
    /* __DW_T292_HIST_SEND_SYNC__ · await 主窗真写入；带 altTargetId/targetStage */
    try {
      if (!windows.main || windows.main.isDestroyed()) {
        return { ok: false, error: 'no-main' };
      }
      const src = payload || {};
      const stageForCopy=String(src.targetStage || src.stage || '04');
      const projectMedia=Object.hasOwn(STAGE_DIR_980,stageForCopy);
      let project=null;
      if(projectMedia){
        project=await requestWindow(windows.main,'project');
        if(!project?.name) return {ok:false,error:'请先打开目标项目'};
      }
      let localPath = src.localPath || src.localAbsPath || src.path || '';
      let fileUrl = src.fileUrl || src.url || src.previewUrl || src.mediaUrl || '';
      if (localPath && !fileUrl) {
        try {
          const { pathToFileURL } = require('url');
          fileUrl = pathToFileURL(localPath).toString();
        } catch (_) {}
      }
      /* Temp / 非项目路径 → 先持久化进 历史生成 */
      try {
        if (!projectMedia && localPath && fs.existsSync(localPath) && typeof isEphemeralPath292 === 'function' && isEphemeralPath292(localPath)) {
          const hist = path.join(ensureHistDirs194(), '历史生成');
          ensureDir(hist);
          const base = path.basename(localPath);
          let dest = path.join(hist, base);
          if (path.normalize(dest).toLowerCase() !== path.normalize(localPath).toLowerCase()) {
            let n = 0;
            while (fs.existsSync(dest) && n < 50) {
              n++;
              const ext = path.extname(base);
              dest = path.join(hist, path.basename(base, ext) + '_' + n + ext);
            }
            fs.copyFileSync(localPath, dest);
            localPath = dest;
            try { const { pathToFileURL } = require('url'); fileUrl = pathToFileURL(dest).toString(); } catch (_) {}
          }
        }
      } catch (_) {}
      /* __DW_T298_SEND_BYTES__ · 实体文件字节写入 payload，避免 UI 0 B */
      let bytes = Number(src.bytes || src.size || 0) || 0;
      try {
        if (localPath && fs.existsSync(localPath)) {
          const st = fs.statSync(localPath);
          if (st && st.isFile()) bytes = st.size;
        }
      } catch (_) {}
      const tabRaw = src.assetTab || src.tab || src.kind || '场景';
      const tabMap = { scene: '场景', chr: '角色', prop: '道具', audio: '音频', mood: '氛围', color: '色彩', ref: '参考', spare: '备用素材', sb: '分镜', panel: '面板', shot: '镜头', video: '视频', attach: '附件' };
      const assetTab = tabMap[String(tabRaw)] || tabRaw;
      const writeMode = src.writeMode || src.mode || 'new';
      /* __DW_T980__ · 真正把字节复制进目标环节的 _alts，让环节文件夹里也有实体素材 */
      try {
        const copied = projectMedia && materializeIntoStage980(localPath, stageForCopy, cardsDir550(project));
        if (copied) {
          localPath = copied;
          try { const { pathToFileURL } = require('url'); fileUrl = pathToFileURL(copied).toString(); } catch (_) {}
        }
      } catch (err) {
        if(projectMedia) return {ok:false,error:'素材复制失败：'+err.message};
      }
      const generationRecipe=await recipeStore().find(src) || src.generationRecipe;
      const p = Object.assign({}, src, {
        generationRecipe,project,stageFile:!!(projectMedia && localPath),
        ok: true,
        writeCard: true,
        from: 'hist8418',
        __t291: 1,
        __t292: 1,
        __t298: 1,
        targetStage: src.targetStage || src.stage || '04',
        stage: src.stage || src.targetStage || '04',
        writeMode: writeMode,
        mode: writeMode,
        altTargetId: src.altTargetId || null,
        assetTab: assetTab,
        tab: assetTab,
        kind: src.kind || 'image',
        forcedTab: assetTab,
        localPath: localPath,
        path: localPath,
        fileUrl: fileUrl,
        url: fileUrl || src.url || '',
        mediaUrl: fileUrl || src.mediaUrl || '',
        previewUrl: fileUrl || src.previewUrl || '',
        name: src.name || src.title || '历史素材',
        bytes: bytes,
        size: bytes,
        cat: (src.kind === 'audio' || src.cat === 'audio') ? 'audio' : ((src.kind === 'video' || src.cat === 'video') ? 'video' : 'image'),
        dedupeKey: src.dedupeKey || ('hist292_' + Date.now())
      });
      let result = { ok: false, error: 'no-writer291' };
      try {
        result=await requestWindow(windows.main,'write',p);
      } catch (err) {
        result = { ok: false, error: String(err && err.message || err) };
      }
      return result && typeof result === 'object' ? Object.assign({ __t292: 1 }, result) : { ok: !!result, __t292: 1 };
    } catch (err) {
      return { ok: false, error: String(err && err.message || err) };
    }
  });

  ipcMain.handle('dw:api-gen-list-stage-cards', async (_e, opts) => {
    /* __DW_T289_LIST_IPC__ · __DW_T292_LIST_STAGE_OPTS__ · 支持 stage 覆盖，供历史/API 选卡 */
    try {
      if (!windows.main || windows.main.isDestroyed()) {
        return { ok: false, cards: [], error: 'no-main' };
      }
      opts = opts || {};
      let snap = { ok: 0, cards: [] };
      try {
        snap=await requestWindow(windows.main,'list',{stage:opts.stage||null,assetTab:opts.assetTab||null});
      } catch (err) {
        snap = { ok: 0, cards: [], error: String(err && err.message || err) };
      }
      return Object.assign({ ok: !!(snap && snap.ok), __t289: 1, __t292: 1 }, snap || {});
    } catch (err) {
      console.error('[dw] api-gen-list-stage-cards', err);
      return { ok: false, cards: [], error: String(err && err.message || err) };
    }
  });

  ipcMain.handle('dw:remember-generation',async (_e,p)=>{
    if(!p?.generationRecipe)return false;
    await recipeStore().remember(p,p.generationRecipe);
    return true;
  });

  ipcMain.handle('dw:api-gen-notify', async (_e, payload) => {
    try {
      const p = payload || {};
      /* __DW_T291_NOTIFY_SYNC__ · t289/t290/t291 发送：await 主窗真写入，再回真实 ok/error */
      const syncWrite = !!(p.writeCard && (p.__t289 || p.__t290 || p.__t291));
      if(!p.writeCard && !p.generationRecipe && p.prompt && (p.fileUrl||p.url)){
        const prior=await recipeStore().find(p);
        const matches=prior?.prompt===p.prompt && (!p.model||p.model===prior.model) && (!p.provider||p.provider===prior.provider)
          && (!p.params||JSON.stringify(p.params)===JSON.stringify(prior.params));
        p.generationRecipe=matches?prior:{schema:1,partial:true,category:p.cat||'image',prompt:p.prompt,template:{},direction:{},refs:[],
          provider:p.provider||'',model:p.model||'',params:p.params||{}};
      }
      if(p.writeCard && !p.generationRecipe)p.generationRecipe=await recipeStore().find(p);
      if(p.generationRecipe && (p.url || p.fileUrl || p.localPath)){
        await recipeStore().remember(p,p.generationRecipe);
      }
      if (windows.main && !windows.main.isDestroyed()) {
        if (syncWrite) {
          let result = { ok: false, error: 'no-writer291' };
          try {
            result=await requestWindow(windows.main,'write',p);
          } catch (err) {
            result = { ok: false, error: String(err && err.message || err) };
          }
          return result && typeof result === 'object' ? result : { ok: !!result };
        }
        windows.main.webContents.send('dw:api-gen-done', p);
      }
      return { ok: true };
    } catch (err) {
      return { ok: false, error: String(err && err.message || err) };
    }
  });

  /* ==== FIX8418_MAIN t198u ==== */
  (() => {
    try {
      const { ipcMain, shell, BrowserWindow } = require('electron');
      const fs = require('fs');
      const path = require('path');

      function histDirOf() {
        try {
          /* reuse ensure-hist-dir logic if any project path known */
          const roots = [];
          try {
            if (global.__DW_PROJECT_ROOT__) roots.push(global.__DW_PROJECT_ROOT__);
          } catch (e) {}
          return roots;
        } catch (e) { return []; }
      }

      try {
        ipcMain.removeHandler('dw:delete-local-files');
      } catch (e) {}
      ipcMain.handle('dw:delete-local-files', async (_e, payload) => {
        const paths = (payload && payload.paths) || [];
        let n = 0;
        for (const p of paths) {
          try {
            const abs = String(p || '');
            if (!abs) continue;
            /* only allow under Temp projects or 历史生成 / 04_assets */
            const norm = abs.replace(/\\/g, '/');
            if (!(/\/projects\//i.test(norm) || /\/历史生成\//.test(norm) || /\/04_assets\//i.test(norm))) {
              continue;
            }
            if (fs.existsSync(abs) && fs.statSync(abs).isFile()) {
              fs.unlinkSync(abs);
              n++;
            }
          } catch (e) {}
        }
        return { ok: true, deleted: n };
      });

      try {
        /* wrap by removing and re-adding is risky; add parallel channel */
        ipcMain.removeHandler('dw:list-hist-files');
      } catch (e) {}
      ipcMain.handle('dw:list-hist-files', async () => {
        /* __DW_T292_HIST_LIST__ · 始终扫 EXE 同级 projects\\雾港\\历史生成 */
        const files = [];
        let histDir = '';
        let projectRootPath = '';
        let isTemp = false;
        try {
          let root = null;
          try { root = (typeof ensureHistDirs194 === 'function') ? ensureHistDirs194() : null; } catch (e) {}
          try { if (!root && typeof wugangDir === 'function') root = wugangDir(); } catch (e) {}
          if (!root) {
            try { if (global.__DW_PROJECT_ROOT__) root = global.__DW_PROJECT_ROOT__; } catch (e) {}
          }
          projectRootPath = root || '';
          if(root)files.push(...externalHistory.list(root,workspace.inboxPaths,workspace.sites));
          histDir = root ? path.join(root, '历史生成') : '';
          if (histDir) {
            try { ensureDir(histDir); } catch (e) {}
            try { global.__DW_LAST_HIST_DIR__ = histDir; global.__DW_PROJECT_ROOT__ = root; } catch (e) {}
          }
          try { isTemp = (typeof isEphemeralPath292 === 'function') ? isEphemeralPath292(histDir || root || '') : false; } catch (e) {}
          const roots = [];
          if (histDir) roots.push(histDir);
          try {
            if (global.__DW_LAST_HIST_DIR__ && roots.indexOf(global.__DW_LAST_HIST_DIR__) < 0) {
              roots.push(global.__DW_LAST_HIST_DIR__);
            }
          } catch (e) {}
          const seen = {};
          for (const rdir of roots) {
            if (!rdir || !fs.existsSync(rdir)) continue;
            for (const name of fs.readdirSync(rdir)) {
              const fp = path.join(rdir, name);
              try {
                const st = fs.statSync(fp);
                if (!st.isFile()) continue;
                if (!/\.(png|jpe?g|webp|gif|mp3|wav|mp4|webm|mov|m4v)$/i.test(name)) continue; /* __DW_T297_LIST_MOV__ */
                const key = fp.toLowerCase();
                if (seen[key]) continue;
                seen[key] = 1;
                files.push({
                  name,
                  localAbsPath: fp,
                  path: fp,
                  mtime: st.mtimeMs,
                  bytes: st.size, /* __DW_T298_LIST_BYTES__ */
                  size: st.size,
                  kind: /\.(mp3|wav|m4a)$/i.test(name) ? 'audio' : /\.(mp4|webm|mov|m4v)$/i.test(name) ? 'video' : 'image',
                  previewUrl: 'file:///' + fp.replace(/\\/g, '/'),
                  from: 'disk'
                });
              } catch (e) {}
            }
          }
        } catch (e) {}
        /* __DW_T296_NO_PATH_HINT__ */
        const pathHintMsg = isTemp
          ? ('当前历史生成落在临时目录，重启会丢。请把 EXE 放到可写目录（EXE 同级 projects\\雾港\\历史生成\\）')
          : (histDir ? ('落盘目录：' + histDir) : '落盘：EXE 同级 projects\\雾港\\历史生成\\');
        return { ok: true, files, sites:workspace.sites.map(({id,name})=>({id,name})), histDir, projectRoot: projectRootPath, isTemp, pathHint: histDir, pathHintMsg, __t292: 1, __t296: 1, __t297: 1, __t298: 1 };
      });

      /* __DW_T415_LIST_STAGE__ · list files under projects/雾港/<stageDir> (e.g. 07_post_output) */
      try { ipcMain.removeHandler('dw:list-stage-files'); } catch (e) {}
      ipcMain.handle('dw:list-stage-files', async (_e, opts) => {
        opts = opts || {};
        const sub = String(opts.subdir || opts.stageDir || '07_post_output').replace(/\\/g, '/').replace(/^\/+/, '');
        if (!sub || sub.includes('..')) return { ok: false, error: 'bad-subdir', files: [] };
        const root = cardsDir550(opts.project);
        const dir = path.join(root, ...sub.split('/').filter(Boolean));
        const files = [];
        try {
          if (!fs.existsSync(dir)) return { ok: true, root, dir, subdir: sub, files: [] };
          for (const name of fs.readdirSync(dir)) {
            if (name.startsWith('.')) continue;
            const fp = path.join(dir, name);
            let st;
            try { st = fs.statSync(fp); } catch (_) { continue; }
            if (!st.isFile()) continue;
            if (!/\.(mp4|mov|webm|m4v|mkv|png|jpe?g|webp|gif)$/i.test(name)) continue;
            const rel = (sub + '/' + name).replace(/\\/g, '/');
            files.push({
              name,
              rel,
              path: fp,
              localAbsPath: fp,
              bytes: st.size,
              size: st.size,
              mtime: st.mtimeMs,
              kind: /\.(mp4|mov|webm|m4v|mkv)$/i.test(name) ? 'video' : 'image',
              dwmedia: opts.project ? pathToFileURL(fp).href : 'dwmedia://local/' + rel.split('/').map(encodeURIComponent).join('/')
            });
          }
        } catch (e) {
          return { ok: false, error: String(e && e.message || e), root, dir, subdir: sub, files: [] };
        }
        files.sort((a, b) => String(a.name).localeCompare(String(b.name), 'zh'));
        return { ok: true, root, dir, subdir: sub, files, __t415: 1 };
      });


      console.log('[FIX8418_MAIN] handlers ready');
    } catch (e) {
      try { console.error('[FIX8418_MAIN] fail', e); } catch (e2) {}
    }
  })();
};

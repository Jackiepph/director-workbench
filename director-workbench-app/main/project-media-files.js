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
const { mapLimit, shortCache, walkFiles, historyIndex, matchHistory } = require('./media-index');
module.exports=function registerProjectFiles({app,ipcMain,dialog,shell,BrowserWindow,windows,workspace,production,ensureDir,wugangDir,cardsDir550,resolveProjectsBase,projectRoot,seedProjectData75,STAGE_DIR_980,sanitizeOpenTarget263}){
  ipcMain.handle('dw:open-folder', async (_e, p) => {
    try {
      const target = String(p || '');
      if (!target) return false;
      if (fs.existsSync(target) && fs.statSync(target).isFile()) {
        try { require('electron').shell.showItemInFolder(target); return true; } catch (_) {}
      }
      if (!fs.existsSync(target)) ensureDir(target);
      await require('electron').shell.openPath(target);
      return true;
    } catch (err) { return false; }
  });

  ipcMain.handle('dw:pick-folder', async () => {
    try {
      const r = await dialog.showOpenDialog(windows.main, {
        title: '选择导出文件夹', properties: ['openDirectory', 'createDirectory']
      });
      if (r.canceled || !r.filePaths || !r.filePaths.length) return { ok: false };
      return { ok: true, path: r.filePaths[0] };
    } catch (e) { return { ok: false, error: String((e && e.message) || e) }; }
  });


  ipcMain.handle('dw:settle-media', async (_e, req) => {
    try {
      const r = req || {};
      const stageDir = STAGE_DIR_980[String(r.stage || '05')] || '05_storyboard';
      const cands = Array.isArray(r.candidates) ? r.candidates : [];
      const base = String(r.base || '');
      let hit = '';
      for (const raw of cands) {
        try {
          let s0 = String(raw || '');
          if (!s0) continue;
          if (/^file:/i.test(s0)) s0 = decodeURIComponent(s0.replace(/^file:[/]{2,3}/i, '')).split('/').join(path.sep);
          if (!/[\/]/.test(s0)) continue;          /* 裸文件名不可信 */
          if (fs.existsSync(s0) && fs.statSync(s0).isFile()) { hit = s0; break; }
        } catch (_) {}
      }
      /* 还没找到：在项目里按文件名兜底找一次（历史生成 / 各环节 _alts） */
      if (!hit && base) {
        const roots = [
          path.join(wugangDir(), '历史生成'),
          path.join(wugangDir(), stageDir, '_alts'),
          path.join(wugangDir(), stageDir),
          path.join(wugangDir(), '04_assets', '_alts'),
          path.join(wugangDir(), '06_shots', '_alts')
        ];
        for (const dir of roots) {
          try {
            const p2 = path.join(dir, base);
            if (fs.existsSync(p2) && fs.statSync(p2).isFile()) { hit = p2; break; }
          } catch (_) {}
        }
      }
      if (!hit) return { ok: false, error: 'NOT_FOUND' };
      /* 落地：如果命中的文件不在目标环节文件夹内，复制一份进去 */
      let finalPath = hit;
      try {
        const targetDir = path.join(wugangDir(), stageDir, '_alts');
        const inTarget = path.normalize(hit).toLowerCase().startsWith(path.normalize(targetDir).toLowerCase());
        if (!inTarget) {
          ensureDir(targetDir);
          const bn = path.basename(hit);
          let dest = path.join(targetDir, bn);
          let n = 0;
          while (fs.existsSync(dest) && n < 50) {
            const ext = path.extname(bn);
            n++;
            dest = path.join(targetDir, path.basename(bn, ext) + '_' + n + ext);
          }
          fs.copyFileSync(hit, dest);
          finalPath = dest;
        }
      } catch (_) {}
      return { ok: true, path: finalPath, source: hit, fileUrl: pathToFileURL(finalPath).toString() };
    } catch (e) { return { ok: false, error: String((e && e.message) || e) }; }
  });

  ipcMain.handle('dw:paths-exist', async (_e, req) => {
    try {
      const list = Array.isArray(req && req.paths) ? req.paths : [];
      const out = {};
      await mapLimit([...new Set(list.slice(0, 600))], 16, async p => {
        if (!p) return;
        try {
          const file = /^file:/i.test(p) ? require('node:url').fileURLToPath(p) : String(p);
          await fsp.access(file);
          out[p] = true;
        } catch { out[p] = false; }
      });
      return { ok: true, map: out };
    } catch (e) { return { ok: false, map: {}, error: String((e && e.message) || e) }; }
  });


  ipcMain.handle('dw:open-path', async (_e, p) => {
    /* t263: same gate as open-wugang — resolve, refuse exeDir/asar Temp */
    const s = sanitizeOpenTarget263(p, { asDir: false });
    if (!s.ok) {
      try { console.warn('[dw:open-path]', s.error, s.refused || p); } catch (_) {}
      return false;
    }
    await shell.openPath(s.path);
    return true;
  });


  ipcMain.handle('dw:open-external', async (_e, url) => {
    if (url && /^https?:/i.test(url)) {
      await shell.openExternal(url);
      return true;
    }
    return false;
  });


  ipcMain.handle('dw:open-project-rel', async (_e, rel) => {
    try {
      const root = seedProjectData75() || wugangDir();
      ensureDir(root);
      const clean = String(rel || '').replace(/\\/g, '/').replace(/^\/+/, '').replace(/\.\./g, '');
      const parts = clean.split('/').filter(Boolean);
      let target = parts.length ? path.join(root, ...parts) : root;
      // v0.78: probe alt dir names (chr/character/角色, scene/env/scn, …)
      if (parts.length && !fs.existsSync(target)) {
        const parent = path.join(root, ...parts.slice(0, -1));
        const leaf = parts[parts.length - 1];
        const alts = {
          chr: ['chr', 'character', '角色', 'char'],
          scene: ['scene', 'env', 'scn', '场景'],
          prop: ['prop', 'props', '道具'],
          mood: ['mood', '氛围'],
          color: ['color', '色彩'],
          ref: ['ref', '参考']
        };
        const cand = alts[leaf] || [leaf];
        ensureDir(parent);
        let found = null;
        for (const name of cand) {
          const p = path.join(parent, name);
          if (fs.existsSync(p) && fs.statSync(p).isDirectory()) { found = p; break; }
        }
        target = found || path.join(parent, cand[0]);
      }
      ensureDir(target);
      await shell.openPath(target);
      return { ok: true, root, path: target, rel: clean };
    } catch (err) {
      return { ok: false, error: String(err && err.message || err) };
    }
  });

  function plibStorePath77() {
    return path.join(app.getPath('userData'), 'dw_prompt_lib_v77.json');
  }
  ipcMain.handle('dw:plib-get', async () => {
    try {
      const f = plibStorePath77();
      if (!fs.existsSync(f)) return { ok: true, lib: null };
      const lib = JSON.parse(fs.readFileSync(f, 'utf8'));
      return { ok: true, lib };
    } catch (err) {
      return { ok: false, error: String(err && err.message || err) };
    }
  });
  ipcMain.handle('dw:plib-set', async (_e, lib) => {
    try {
      const f = plibStorePath77();
      const pending=f+'.tmp';
      fs.writeFileSync(pending, JSON.stringify(lib || {}, null, 2), 'utf8');
      fs.renameSync(pending,f);
      return { ok: true };
    } catch (err) {
      return { ok: false, error: String(err && err.message || err) };
    }
  });


  const cachedLocalIndex = shortCache(4);
  ipcMain.handle('dw:resolve-local-path', async (_e, req) => {
    try {
      const root = wugangDir();
      const absIn = req && req.abs ? String(req.abs) : '';
      let rel = req && req.rel ? String(req.rel) : '';
      rel = rel.replace(/\\/g, '/').replace(/^\/+/, '');
      rel = rel.replace(/^雾港\//, '').replace(/^projects\/雾港\//, '');
      const id = req && req.id ? String(req.id) : '';
      const tryPaths = [];
      if (absIn) tryPaths.push(absIn);
      /* FIX8415 resolve roots */ 
      try {
        const appRoot = path.join(__dirname, '..');
        const extraRoots = [
          root,
          path.join(appRoot, 'projects', '雾港'),
          path.join(appRoot, 'project-data', '雾港'),
          path.join(appRoot, 'media', '雾港'),
          path.join(appRoot, 'renderer', 'media', '雾港')
        ];
        if (rel) {
          const parts = rel.split('/').filter(Boolean);
          extraRoots.forEach((er) => { try { tryPaths.push(path.join(er, ...parts)); } catch (_) {} });
        }
        if (id) {
          extraRoots.forEach((er) => {
            try {
              tryPaths.push(path.join(er, '04_assets', 'chr', id + '.jpg'));
              tryPaths.push(path.join(er, '04_assets', 'chr', id + '.png'));
            } catch (_) {}
          });
        }
      } catch (_) {}
      if (rel) {
        tryPaths.push(path.join(root, ...rel.split('/').filter(Boolean)));
        tryPaths.push(path.join(path.dirname(root), '雾港', ...rel.split('/').filter(Boolean)));
        /* also try basename under common trees */
        const base = path.basename(rel);
        if (base) {
          ['04_assets/chr','04_assets/scene','04_assets/prop','04_assets/mood','04_assets/color','04_assets/ref','05_storyboard','06_shots','06_video','07_post_output','audio','00_refs'].forEach((d) => { /* __DW_T414_ENSURE_07__ */
            tryPaths.push(path.join(root, ...d.split('/'), base));
          });
        }
      }
      if (id) {
        const guesses = [
          path.join(root, '04_assets', 'chr', id + '.jpg'),
          path.join(root, '04_assets', 'chr', id + '.png'),
          path.join(root, '04_assets', 'scene', id + '.jpg'),
          path.join(root, '04_assets', 'prop', id + '.jpg'),
          path.join(root, '04_assets', 'mood', id + '.jpg'),
          path.join(root, '04_assets', 'color', id + '.jpg'),
          path.join(root, '04_assets', 'ref', id + '.jpg'),
          path.join(root, '05_storyboard', id + '.jpg'),
          path.join(root, '06_shots', id + '.jpg'),
          path.join(root, '06_video', id + '.mp4'),
          path.join(root, 'audio', id + '.wav'),
          path.join(root, '00_refs', id + '.jpg'),
        ];
        tryPaths.push.apply(tryPaths, guesses);
      }
      const candidates = [...new Set(tryPaths)];
      const direct = await mapLimit(candidates, 16, async p => (await fsp.stat(p).catch(() => null))?.isFile());
      const exact = candidates[direct.indexOf(true)];
      if (exact) return { ok: true, exists: true, path: exact, root };
      const basename = path.basename(rel || absIn);
      if (basename || id) {
        const index = await cachedLocalIndex(root, async () => {
          const names = new Map(), prefixes = new Map();
          let order = 0;
          for await (const file of walkFiles([root], { maxDepth: 4 })) {
            const entry = { path: file.path, order: order++ };
            if (!names.has(file.name)) names.set(file.name, entry);
            for (let i = file.name.indexOf('.'); i >= 0; i = file.name.indexOf('.', i + 1)) {
              const prefix = file.name.slice(0, i);
              if (!prefixes.has(prefix)) prefixes.set(prefix, entry);
            }
          }
          return { names, prefixes };
        });
        const hits = [index.names.get(basename), index.prefixes.get(id)].filter(Boolean).sort((a,b) => a.order-b.order);
        for (const hit of hits) {
          if ((await fsp.stat(hit.path).catch(() => null))?.isFile()) return { ok: true, exists: true, path: hit.path, root };
        }
      }
      /* v0.83: never invent preferred Temp path (bio_mei.jpg) when missing — caller shows 未落盘 */
      return { ok: true, exists: false, path: null, root, missing: true };
    } catch (err) {
      return { ok: false, error: String(err && err.message || err) };
    }
  });



  ipcMain.handle('dw:read-canvas-reference',async(event,{url,project})=>{
    if(event.sender!==windows.canvas?.webContents || !project?.name)throw Error('请在项目 API 画布中读取素材');
    const file=await fs.promises.realpath(require('node:url').fileURLToPath(url));
    const roots=[cardsDir550(project),resolveProjectsBase()];
    let allowed=false;
    for(const root of roots){
      const real=await fs.promises.realpath(root).catch(()=>null);
      if(!real)continue;
      const rel=path.relative(real,file);
      if(rel && !path.isAbsolute(rel) && rel!=='..' && !rel.startsWith('..'+path.sep)){allowed=true;break;}
    }
    if(!allowed || !/\.(png|jpeg|jpg|webp|bmp|mp4|m4v|mov|webm|wav|mp3|m4a|aac|ogg)$/i.test(file))throw Error('请将参考素材导入本项目后再生成');
    const stat=await fs.promises.stat(file);
    if(!stat.isFile() || stat.size>100*1024*1024)throw Error('素材过大或无法读取');
    return new Uint8Array(await fs.promises.readFile(file));
  });

  ipcMain.handle('dw:import-storyboard-reference', async (event, {source,project,role}) => {
    const extensions={previz:/\.(mp4|webm|mov|m4v)$/i,keyframe:/\.(png|jpe?g|webp|bmp)$/i};
    if(event.sender!==windows.main?.webContents || !project?.name || !path.isAbsolute(source) || !Object.hasOwn(extensions,role) || !extensions[role].test(source))throw Error('请选择对应格式的本地素材');
    const dir=path.join(cardsDir550(project),'05_storyboard',role);
    await fs.promises.mkdir(dir,{recursive:true});
    const name=path.basename(source),dest=path.join(dir,require('node:crypto').randomUUID()+path.extname(name));
    await fs.promises.copyFile(source,dest,fs.constants.COPYFILE_EXCL);
    return {name,url:pathToFileURL(dest).href,path:dest,isVid:role==='previz',isImg:role==='keyframe'};
  });

  ipcMain.handle('dw:pick-and-import', async (_e, opts) => {
    try {
      opts = opts || {};
      const { dialog } = require('electron');
      const win = (windows.api && !windows.api.isDestroyed()) ? windows.api
        : (windows.main && !windows.main.isDestroyed() ? windows.main : null);
      const filters = opts.filters || [
        { name: '媒体', extensions: ['png','jpg','jpeg','webp','gif','bmp','mp4','webm','mov','wav','mp3','ogg','m4a','flac','txt','md','json','fountain'] },
        { name: '全部', extensions: ['*'] }
      ];
      const result = await dialog.showOpenDialog(win || undefined, {
        title: opts.title || '上传素材到项目',
        properties: ['openFile', 'multiSelections'],
        filters
      });
      if (!result || result.canceled || !result.filePaths || !result.filePaths.length) {
        return { ok: false, canceled: true, files: [] };
      }
      const root = opts.project ? cardsDir550(opts.project) : wugangDir();
      ensureDir(root);
      const stage = String(opts.stage || opts.relDir || '04_assets/uploads').replace(/\\/g, '/').replace(/^\/+/, '').replace(/\.\./g, '');
      let destRel = stage;
      /* map stage codes → folders */
      /* __DW_T414_STAGE_MAP__ · 07 → 07_post_output (was wrongly 06_video) */
      const stageMap = {
        '00': '00_refs', '01': '00_refs', '02': '02_script', '03': '04_assets/uploads',
        '04': '04_assets/uploads', '05': '05_storyboard', '06': '06_shots', '07': '07_post_output',
        '08': '08_external_refs'
      };
      if (stageMap[stage]) destRel = stageMap[stage];
      else if (/^\d{2}$/.test(stage)) destRel = '04_assets/uploads';
      const kindHint = String(opts.kind || '');
      if (kindHint === 'audio') destRel = 'audio';
      else if (kindHint === 'video') {
        /* stage 07 film stays in 07_post_output; shot clips (06) use 06_video */
        if (stage === '07' || /^07_/.test(destRel)) destRel = '07_post_output';
        else destRel = '06_video';
      }
      else if (kindHint === 'image' && !/04_assets|05_|06_|07_|00_/.test(destRel)) destRel = '04_assets/uploads';
      const destDir = path.join(root, ...destRel.split('/').filter(Boolean));
      ensureDir(destDir);
      const out = [];
      for (const src of result.filePaths) {
        try {
          const base = path.basename(src);
          const safe = base.replace(/[^\w\u4e00-\u9fa5.\-]+/g, '_').slice(0, 80) || ('file_' + Date.now());
          let dest = path.join(destDir, safe);
          if (fs.existsSync(dest)) {
            const ext = path.extname(safe);
            const stem = path.basename(safe, ext);
            dest = path.join(destDir, stem + '_' + Date.now() + ext);
          }
          fs.copyFileSync(src, dest);
          const relPath = path.relative(root, dest).split(path.sep).join('/');
          out.push({
            ok: true,
            src,
            path: dest,
            abs: dest,
            relPath,
            name: path.basename(dest),
            fileUrl: pathToFileURL(dest).toString(),
            bytes: fs.statSync(dest).size
          });
        } catch (err) {
          out.push({ ok: false, src, error: String(err && err.message || err) });
        }
      }
      return { ok: true, canceled: false, files: out, destRel, root };
    } catch (err) {
      return { ok: false, error: String(err && err.message || err), files: [] };
    }
  });


  /* __DW_T263_HYDRATE_HIST__ — recover empty ledger paths via 06_shots / 04_assets / 历史生成 */

  ipcMain.handle('dw:open-path-dir', async (_e, p) => {
    try {
      /* t263: resolve + refuse exeDir/asar Temp; relative → projectRoot */
      const s = sanitizeOpenTarget263(p, { asDir: true });
      if (!s.ok) {
        try { console.warn('[dw:open-path-dir]', s.error, s.refused || p); } catch (_) {}
        return { ok: false, error: s.error || 'refused', path: s.path || wugangDir() };
      }
      const target = s.path;
      const error=await shell.openPath(target);
      return error?{ok:false,error,path:target}:{ok:true,path:target};
    } catch (err) {
      return { ok: false, error: String(err && err.message || err) };
    }
  });
};

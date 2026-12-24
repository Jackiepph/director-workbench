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
const { setTimeout: delay } = require('node:timers/promises');
const { randomUUID } = require('node:crypto');
const { mapLimit } = require('./media-index');
module.exports=function registerProjectManagement({app,ipcMain,dialog,shell,windows,workspace,production,productionLibrary,isDev,PRODUCT_FULL,requestWindow,store,setActiveProject,ensureDir,resolveProjectsBase,projectRoot,wugangDir,cardsDir550,PUBLIC_LIB_DIR,inboxDir,listWugangMedia,seedProjectData75,dwAppVersion174,projectDirByName,firstSeed}){
  let pmListCache = { promise: null, until: 0, base: '' };
  function invalidatePmList() { pmListCache.promise = null; pmListCache.until = 0; }
  require('./asset-upload')(ipcMain,()=>windows.main,cardsDir550);
  ipcMain.handle('dw:choose-library',async(event)=>{
    if(!production || event.sender!==windows.main?.webContents)return {ok:false,error:'请在正式版主窗口中设置项目库'};
    try{
      const result=await dialog.showOpenDialog(windows.main,{title:'选择包含各项目子文件夹的项目库',properties:['openDirectory','createDirectory']});
      if(result.canceled)return {ok:false,canceled:true};
      const root=await productionLibrary.locationAsync(result.filePaths[0]);
      await fsp.mkdir(root,{recursive:true});
      return {ok:true,root:productionLibrary.select(root),active:productionLibrary.root()};
    }catch(error){return {ok:false,error:error.message};}
  });


  ipcMain.handle('dw:pick-idea-location',async(event)=>{
    if(!production || event.sender!==windows.main?.webContents)return {ok:false,error:'请在主窗口选择创建位置'};
    try{
      const result=await dialog.showOpenDialog(windows.main,{title:'选择创作目录或已有的 project 项目库',properties:['openDirectory','createDirectory']});
      if(result.canceled)return {ok:false,canceled:true};
      const parent=result.filePaths[0];
      return {ok:true,parent,library:await productionLibrary.locationAsync(parent)};
    }catch(e){return {ok:false,error:e.message};}
  });
  ipcMain.handle('dw:restart-library',async (event)=>{
    if(!production || event.sender!==windows.main?.webContents || !path.relative(productionLibrary.root(),await productionLibrary.preferredAsync()))return false;
    app.relaunch();
    setImmediate(()=>app.quit());
    return true;
  });


  ipcMain.handle('dw:set-current-project', async (_e, req) => {
    try {
      const rawName = String((req && req.name) || '').trim();
      const rawTitle = String((req && req.title) || '').trim();
      const GENERIC = { project: 1, ideas: 1, '': 1, undefined: 1 };
      const base = resolveProjectsBase();
      /* __DW_T1815__ · 名字选择：目录名 → 标题 → 标题建目录；"project" 这类通用名一律不用 */
      let name = rawName;
      if (GENERIC[String(name).toLowerCase()]) {
        if (rawTitle) name = rawTitle;
        else if (fs.existsSync(path.join(base, rawName))) name = rawName;
        else name = '';
      }
      if (!name && rawTitle) name = rawTitle;
      let dir = '';
      let created = false;
      if (name) {
        /* __DW_T1800__ · 目录不存在就建（含规范子目录）——避免回退到"雾港"导致资产串项目 */
        const safe = name.replace(/[<>:"/\\|?*\u0000-\u001f]/g, '_').trim() || name;
        const cand = req.root ? cardsDir550(req) : path.join(base, safe);
        try {
          if (!fs.existsSync(cand)) {
            PROJECT_TREE_1040.forEach((d) => { try { ensureDir(path.join(cand, d)); } catch (_) {} });
            created = true;
          }
          if (fs.statSync(cand).isDirectory()) dir = cand;
        } catch (_) { dir = ''; }
      }
      if (!dir) return { ok: false, error: 'NO_CURRENT_PROJECT', dir: '' };
      setActiveProject(dir);
      return { ok: true, dir: dir, created: created };
    } catch (e) { return { ok: false, error: String((e && e.message) || e) }; }
  });

  ipcMain.handle('dw:get-current-project', async () => {
    try {
      const dir = wugangDir();
      const base = resolveProjectsBase();
      return { ok: true, dir: dir, name: path.basename(dir), base: base };
    } catch (e) { return { ok: false }; }
  });

  const PROJECT_TREE_1040 = [
    '00_refs', '01_director_intent', '02_script', '03_shotlist',
    '04_assets', '04_assets/_alts', '04_assets/audio',
    '05_storyboard', '05_storyboard/_alts',
    '06_shots', '06_shots/_alts', '06_video',
    '07_delivery', '07_delivery/_alts',
    '08_external_refs', '08_external_refs/_inbox',
    '历史生成', '_exports', '_cache', '_dialogue'
  ];

  ipcMain.handle('dw:create-project', async (_e, req) => {
    try {
      const r = req || {};
      const name = String(r.name || '').trim();
      if (!name) return { ok: false, error: 'NO_NAME' };
      const safe = name.replace(/[<>:"/\|?*\u0000-\u001f]/g, '_').trim() || ('project_' + Date.now());
      const base = resolveProjectsBase();
      let root = path.join(base, safe);
      /* __DW_T1202_REUSE__ · reuse=true 且目录已存在 → 复用，绝不建 雾港_1 */
      if(!safe || /[\\/]/.test(safe) || /^\.+$/.test(safe) || /[. ]$/.test(safe))throw Error('项目名称无效');
      if (r.reuse && fs.existsSync(root)) {
        PROJECT_TREE_1040.forEach((d) => { try { ensureDir(path.join(root, d)); } catch (_) {} });
        if(!readProjectMarker(root))writeProjectMarker(root,'种子');
        invalidatePmList();
        return { ok: true, root: root, name: safe, reused: true };
      }
      let n = 0;
      while (fs.existsSync(root)) {
        n++;
        root = path.join(base, safe + '_' + n);
      }
      ensureDir(root);
      PROJECT_TREE_1040.forEach((d) => { try { ensureDir(path.join(root, d)); } catch (_) {} });
      writeProjectMarker(root, '种子');
      invalidatePmList();
      /* 写一份说明，方便用户在资源管理器里认出来 */
      try {
        fs.writeFileSync(path.join(root, 'README_' + safe + '.txt'),
          '导演工作台项目目录（自动创建于 ' + new Date().toISOString() + '）\n'
          + PROJECT_TREE_1040.map((d) => ' / ' + d).join('\n') + '\n', 'utf8');
      } catch (_) {}
      return { ok: true, root: root, name: safe };
    } catch (e) { return { ok: false, error: String((e && e.message) || e) }; }
  });

  /* __DW_T1250_LEGACY_CLEAN__ · 清掉历史遗留的空目录（07_post_output / 根下 audio / 根下 08_external_refs） */
  function cleanLegacyDirs(root) {
    const removed = [];
    try {
      const cands = ['07_post_output', 'audio', '01_shots', '07_shots'];
      cands.forEach((d) => {
        const full = path.join(root, d);
        try {
          if (!fs.existsSync(full)) return;
          const st = fs.statSync(full);
          if (!st.isDirectory()) return;
          const inner = fs.readdirSync(full);
          if (inner.length === 0) { fs.rmdirSync(full); removed.push(d); }
        } catch (_) {}
      });
      /* projects 根下误建的 08_external_refs（空 _inbox）也清掉 */
      const base = resolveProjectsBase();
      const stray = path.join(base, '08_external_refs');
      try {
        if (fs.existsSync(stray)) {
          const inner = fs.readdirSync(stray);
          const onlyEmptyInbox = inner.length <= 1 && (inner.length === 0
            || (inner[0] === '_inbox' && fs.readdirSync(path.join(stray, '_inbox')).length === 0));
          if (onlyEmptyInbox) { fs.rmSync(stray, { recursive: true, force: true }); removed.push('projects/08_external_refs'); }
        }
      } catch (_) {}
    } catch (_) {}
    return removed;
  }

  ipcMain.handle('dw:ensure-project-tree', async (_e, req) => {
    try {
      const root = String((req && req.root) || '') || wugangDir();
      ensureDir(root);
      const made = [];
      try { cleanLegacyDirs(root); } catch (_) {}
      PROJECT_TREE_1040.forEach((d) => {
        const full = path.join(root, d);
        if (!fs.existsSync(full)) { try { ensureDir(full); made.push(d); } catch (_) {} }
      });
      return { ok: true, root: root, created: made };
    } catch (e) { return { ok: false, error: String((e && e.message) || e) }; }
  });

  /* __DW_T1150_EXISTS__ · 批量文件存在性检查（渲染端据此剔除失效素材，避免“素材缺失”） */

  const assetLibrary=require('./asset-library');
  function ownAssets(){return workspace.currentDir?assetLibrary.projectCards(workspace.currentDir):[];}
  ipcMain.handle('dw:assets-list', async () => {
    try { return {ok:true,dir:workspace.currentDir,items:await ownAssets()}; }
    catch (e) { return {ok:false,error:e.message,items:[]}; }
  });

  /* __DW_T1611_NEW_IDEA__ · 从管理窗口触发「新建创意」→ 让主窗弹输入框 */
  ipcMain.handle('dw:create-idea-dir', async (_e, req) => {
    try {
      const name = String((req && req.name) || '').trim();
      const parent = String((req && req.parent) || '').trim();
      if (!name) return { ok: false, error: 'NO_NAME' };
      const safe = name.replace(/[<>:"/\\|?*\u0000-\u001f]/g, '_').trim();
      if(!safe || /^\.+$/.test(safe) || /[. ]$/.test(safe))throw Error('创意名称无效');
      const previous=production && await productionLibrary.preferredAsync();
      const base=production?(parent?await productionLibrary.locationAsync(parent):previous):(parent||resolveProjectsBase());
      fs.mkdirSync(base,{recursive:true});
      const staging=fs.mkdtempSync(path.join(base,'.dw-new-'));
      let root=path.join(base,safe),marker,changed=false;
      try{
        for(const folder of PROJECT_TREE_1040)fs.mkdirSync(path.join(staging,folder),{recursive:true});
        writeProjectMarker(staging,'种子');
        marker=JSON.parse(fs.readFileSync(path.join(staging,'.dw_project.json'),'utf8'));
        if(production && path.relative(previous,base)){
          productionLibrary.select(base);
          changed=true;
        }
        let n=0;
        while(fs.existsSync(root))root=path.join(base,safe+'_'+(++n));
        fs.renameSync(staging,root);
      }catch(e){
        if(changed)productionLibrary.select(previous);
        throw e;
      }finally{
        if(path.dirname(staging)===base && path.basename(staging).startsWith('.dw-new-') && fs.existsSync(staging))fs.rmSync(staging,{recursive:true,force:true});
      }
      if(production && path.relative(productionLibrary.root(),base)){
        return {ok:true,name:path.basename(root),root,library:base,restartRequired:true};
      }
      /* __DW_T2010__ · 建完立刻让主窗登记（否则左侧/首页要等重启或切项目才看得到） */
      try {
        if (windows.main && !windows.main.isDestroyed()) {
          await requestWindow(windows.main,'adopt',path.basename(root),root,'种子',false,marker.projectId||null);
        }
      } catch (_) {}
      invalidatePmList();
      return { ok: true, root: root, name: path.basename(root) };
    } catch (e) { return { ok: false, error: String((e && e.message) || e) }; }
  });

  ipcMain.handle('dw:pm-new-idea', async () => {
    try {
      if (windows.main && !windows.main.isDestroyed()) {
        windows.main.show(); windows.main.focus();
        await requestWindow(windows.main,'newIdea');
      }
      return { ok: true };
    } catch (e) { return { ok: false, error: String((e && e.message) || e) }; }
  });

  /* __DW_T2500_PROJECT_MARKER__ · 项目状态标记（.dw_project.json）
     为什么需要：pm-list 原来靠"有没有卡片/交付物/意图文件"猜状态，
     刚孵化出来的项目是空目录 → 被判成「种子」，和左侧栏的「已孵化」对不上。 */
  function writeProjectMarker(dir, status, projectId) {
    try {
      if (!dir) return;
      ensureDir(dir);
      const file=path.join(dir,'.dw_project.json');
      const existing=fs.existsSync(file)?JSON.parse(fs.readFileSync(file,'utf8')):{};
      fs.writeFileSync(file+'.tmp', JSON.stringify({
        ...existing,projectId:projectId||existing.projectId||(production?'idea_'+require('node:crypto').randomUUID():undefined),
        status: String(status || '种子'),
        at: new Date().toISOString()
      }, null, 2), 'utf8');
      fs.renameSync(file+'.tmp',file);
    } catch (_) {}
  }
  function readProjectMarker(dir) {
    try {
      const f = path.join(dir, '.dw_project.json');
      if (!fs.existsSync(f)) return '';
      const o = JSON.parse(fs.readFileSync(f, 'utf8'));
      return String((o && o.status) || '');
    } catch (_) { return ''; }
  }

  async function scanManagedProjectsAsync(base) {
    try {
      await fsp.mkdir(base, { recursive: true }).catch(() => {});
      let hidden = [];
      try {
        hidden = JSON.parse(await fsp.readFile(path.join(base, '.dw_hidden_projects.json'), 'utf8')) || [];
      } catch (_) {}
      const hiddenSet = new Set(Array.isArray(hidden) ? hidden : []);
      const pinnedSet = new Set(pinRead());
      const MARKS = ['.dw_project.json','00_refs', '04_assets', '05_storyboard', '历史生成', '.dw_cards.json', '07_delivery', '06_shots'];
      const RESERVED = { '_public_assets': 1, '_cache': 1, '_exports': 1, '_dialogue': 1, '08_external_refs': 1, '00_refs': 1, '04_assets': 1, '05_storyboard': 1, '06_shots': 1, '06_video': 1, '07_delivery': 1, '07_post_output': 1, '01_director_intent': 1, '02_script': 1, '03_shotlist': 1, '历史生成': 1, 'audio': 1 };
      const ASSET_RE = /\.(jpe?g|png|webp|mp4|mov|webm|m4v|mkv|mp3|wav|m4a|aac|flac)$/i;
      const entries = await fsp.readdir(base, { withFileTypes: true }).catch(() => []);
      const dirs = entries.filter(e => e.isDirectory() && !/^\./.test(e.name) && !RESERVED[e.name] && !hiddenSet.has(e.name));
      const pad = (x) => String(x).padStart(2, '0');
      const countFilesAsync = async (dir, depth) => {
        if (depth > 2) return 0;
        const list = await fsp.readdir(dir, { withFileTypes: true }).catch(() => null);
        if (!list) return 0;
        let c = 0;
        for (const ent of list) {
          if (/^[._]/.test(ent.name)) continue;
          if (ent.isDirectory()) c += await countFilesAsync(path.join(dir, ent.name), depth + 1);
          else if (ent.isFile()) c++;
        }
        return c;
      };
      const walkAssetsAsync = async (dir, depth) => {
        if (depth > 2) return 0;
        const list = await fsp.readdir(dir, { withFileTypes: true }).catch(() => null);
        if (!list) return 0;
        let c = 0;
        for (const ent of list) {
          if (/^\./.test(ent.name)) continue;
          if (ent.isDirectory()) c += await walkAssetsAsync(path.join(dir, ent.name), depth + 1);
          else if (ent.isFile() && ASSET_RE.test(ent.name)) c++;
        }
        return c;
      };
      const rows = await mapLimit(dirs, 8, async (ent) => {
        const n = ent.name;
        const full = path.join(base, n);
        try {
          const [st, childNames] = await Promise.all([
            fsp.stat(full),
            fsp.readdir(full).catch(() => [])
          ]);
          const childSet = new Set(childNames);
          if (!MARKS.some(m => childSet.has(m))) return null;
          const hasCards = childSet.has('.dw_cards.json');
          const d = new Date(st.mtimeMs);
          let status = '种子';
          let projectId;
          if (childSet.has('.dw_project.json')) {
            try {
              const marker = JSON.parse(await fsp.readFile(path.join(full, '.dw_project.json'), 'utf8'));
              if (marker?.status) status = String(marker.status);
              if (marker?.projectId) projectId = marker.projectId;
            } catch (_) {}
          }
          if (!childSet.has('.dw_project.json') || !status) {
            if (hasCards) status = '已孵化';
            else {
              const [intentFiles, deliveryFiles] = await Promise.all([
                childSet.has('01_director_intent') ? countFilesAsync(path.join(full, '01_director_intent'), 0) : 0,
                childSet.has('07_delivery') ? countFilesAsync(path.join(full, '07_delivery'), 0) : 0
              ]);
              status = (deliveryFiles > 0 || intentFiles > 0) ? '已孵化' : '种子';
            }
          }
          let assetCount = 0;
          if (childSet.has('.dw_summary.json')) {
            try {
              const sum = JSON.parse(await fsp.readFile(path.join(full, '.dw_summary.json'), 'utf8'));
              if (sum?.stages?.['04']?.total != null) assetCount = Number(sum.stages['04'].total) || 0;
              else if (childSet.has('04_assets')) assetCount = await walkAssetsAsync(path.join(full, '04_assets'), 0);
            } catch (_) {
              if (childSet.has('04_assets')) assetCount = await walkAssetsAsync(path.join(full, '04_assets'), 0);
            }
          } else if (childSet.has('04_assets')) {
            assetCount = await walkAssetsAsync(path.join(full, '04_assets'), 0);
          }
          const bt = st.birthtime || d;
          const b = new Date(bt);
          const created = isNaN(+b) ? '' : (b.getFullYear() + '-' + pad(b.getMonth() + 1) + '-' + pad(b.getDate()));
          return {
            projectId, name: n,
            path: full,
            hasCards,
            pinned: pinnedSet.has(n),
            status,
            assetCount,
            created,
            updated: d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate())
          };
        } catch (_) { return null; }
      });
      const items = rows.filter(Boolean);
      items.sort((a, b) => (a.updated < b.updated ? 1 : -1));
      return { ok: true, items, root: base };
    } catch (e) { return { ok: false, items: [], error: String((e && e.message) || e) }; }
  }
  function listManagedProjects() {
    const base = resolveProjectsBase();
    const now = Date.now();
    if (pmListCache.promise && pmListCache.base === base && now < pmListCache.until) {
      return pmListCache.promise;
    }
    const p = scanManagedProjectsAsync(base).then(res => {
      if (pmListCache.promise === p) pmListCache.until = Date.now() + 3000;
      return res;
    }, err => {
      if (pmListCache.promise === p) invalidatePmList();
      throw err;
    });
    pmListCache = { promise: p, until: Infinity, base };
    return p;
  }
  ipcMain.handle('dw:pm-list', listManagedProjects);
  ipcMain.handle('dw:agent-portfolio',async (event,question)=>{
    if(event.sender!==windows.main?.webContents)throw Error('需要从工作台打开总制片');
    const result=await listManagedProjects();
    if(!result.ok)throw Error('项目库读取失败：'+result.error);
    return require('./agent-portfolio')(result.items,String(question||''));
  });

  ipcMain.handle('dw:pm-hide', async (_e, req) => {
    try {
      const base = resolveProjectsBase();
      const names = Array.isArray(req && req.names) ? req.names : [];
      const hp = path.join(base, '.dw_hidden_projects.json');
      let hidden = [];
      try { if (fs.existsSync(hp)) hidden = JSON.parse(fs.readFileSync(hp, 'utf8')) || []; } catch (_) {}
      names.forEach((n) => { if (hidden.indexOf(n) < 0) hidden.push(n); });
      fs.writeFileSync(hp, JSON.stringify(hidden, null, 2), 'utf8');
      invalidatePmList();
      /* 同步通知主窗移除最近列表项 */
      try {
        if (windows.main && !windows.main.isDestroyed()) {
          await requestWindow(windows.main,'hide',names);
        }
      } catch (_) {}
      return { ok: true, hidden: hidden.length };
    } catch (e) { return { ok: false, error: String((e && e.message) || e) }; }
  });

  /* __DW_T1920_BLOCKFILE__ · 已删除/已移除项目的持久屏蔽名单（磁盘） */
  function blockFile() { return path.join(resolveProjectsBase(), '.dw_deleted_projects.json'); }
  function blockRead() {
    try {
      const f = blockFile();
      if (!fs.existsSync(f)) return {};
      const o = JSON.parse(fs.readFileSync(f, 'utf8'));
      return (o && typeof o === 'object') ? o : {};
    } catch (_) { return {}; }
  }
  function blockWrite(obj) {
    try { fs.writeFileSync(blockFile(), JSON.stringify(obj || {}, null, 2), 'utf8'); } catch (_) {}
  }

  ipcMain.on('dw:block-get-sync', (e) => {
    /* 同步返回：渲染端首帧就能过滤，不会先显示再消失 */
    try { e.returnValue = blockRead(); } catch (_) { e.returnValue = {}; }
  });

  ipcMain.handle('dw:block-add', async (_e, req) => {
    try {
      const names = Array.isArray(req && req.names) ? req.names : [];
      const o = blockRead();
      names.forEach((n) => { const k = String(n || '').trim(); if (k) o[k.toLowerCase()] = 1; });
      blockWrite(o);
      return { ok: true, count: Object.keys(o).length };
    } catch (e) { return { ok: false, error: String((e && e.message) || e) }; }
  });

  ipcMain.handle('dw:block-remove', async (_e, req) => {
    try {
      const names = Array.isArray(req && req.names) ? req.names : [];
      const o = blockRead();
      names.forEach((n) => { const k = String(n || '').trim(); if (k) delete o[k.toLowerCase()]; });
      blockWrite(o);
      return { ok: true, count: Object.keys(o).length };
    } catch (e) { return { ok: false, error: String((e && e.message) || e) }; }
  });

  async function retryRm(dir) {
    for (let attempt = 0; ; attempt++) {
      try { return await fsp.rm(dir, { recursive: true, force: true }); }
      catch (err) {
        if (attempt === 4 || !['EBUSY','EPERM','EACCES','ENOTEMPTY','EMFILE','ENFILE'].includes(err.code)) throw err;
        await delay(75 * 2 ** attempt);
      }
    }
  }

  ipcMain.handle('dw:pm-delete', async (_e, req) => {
    try {
      /* __DW_T5040__ · 删项目时同步清掉置顶记录，避免置顶项被拦住 */
      try {
        const nm = String((req && req.name) || '').trim();
        if (nm) {
          const arr = pinRead().filter((x) => x !== nm);
          pinWrite(arr);
        }
      } catch (_) {}

      const names = Array.isArray(req && req.names) ? req.names : [];
      const base = resolveProjectsBase();
      const deleted = [];
      const failed = [];
      for (const raw of names) {
        try {
          const n = String(raw || '').trim();
          if (!n || /^\./.test(n)) continue;
          const full = path.resolve(base, n);
          if (path.basename(n) !== n || path.relative(base, full) !== n) {
            failed.push({ name: n, error: 'OUT_OF_ROOT' }); continue;
          }
          await store.forget(full);
          const st = await fsp.lstat(full).catch(err => { if (err.code !== 'ENOENT') throw err; });
          if (!st) { failed.push({ name: n, error: 'NOT_FOUND' }); continue; }
          if (!st.isDirectory()) { failed.push({ name: n, error: 'NOT_DIR' }); continue; }
          if (workspace.currentDir && !path.relative(workspace.currentDir, full)) setActiveProject('');
          try {
            await retryRm(full);
          } catch (err) {
            const trash = path.join(base, '.trash_' + randomUUID());
            await fsp.rename(full, trash);
            delay(1500).then(() => retryRm(trash)).catch(() => {});
          }
          deleted.push(n);
        } catch (e) {
          const errMsg = String((e && e.message) || e);
          const nm = String(raw || '').trim();
          /* __DW_T5070__ · 磁盘被占用（EBUSY/EPERM）时：写进屏蔽名单，用户视角就是"已删除"，
             文件稍后可手动清理，但不会一直卡在列表里删不掉。 */
          if (nm && /EBUSY|EPERM|EACCES|busy|locked/i.test(errMsg)) {
            try {
              const o = blockRead();
              o[nm.toLowerCase()] = 1;
              blockWrite(o);
              deleted.push(nm);
              continue;
            } catch (_) {}
          }
          failed.push({ name: String(raw), error: errMsg });
        }
      }
      invalidatePmList();
      try {
        if (windows.main && !windows.main.isDestroyed()) {
          await requestWindow(windows.main,'deleted',deleted);
        }
      } catch (_) {}
      return { ok: true, deleted: deleted, failed: failed };
    } catch (e) { return { ok: false, error: String((e && e.message) || e) }; }
  });

  /* __DW_T2400_EXPORT_DIR__ · 打开导出文件夹（不存在就先建，别弹 Windows 错误框） */
  /* __DW_T2510_SAVE_CSV__ · 把 CSV 写进「当前项目\_exports」，不再依赖浏览器下载目录 */
  /* __DW_T2521__ · 写项目状态标记（孵化等状态变化时由渲染层调用） */
  ipcMain.handle('dw:write-project-status', async (_e, req) => {
    try {
      const name = String((req && req.name) || '').trim();
      const status = String((req && req.status) || '').trim() || '种子';
      if (!name) return { ok: false, error: 'NO_NAME' };
      return await store.run({name},async dir=>{
        writeProjectMarker(dir,status);
        invalidatePmList();
        return {ok:true,dir,status};
      });
    } catch (e) { return { ok: false, error: String((e && e.message) || e) }; }
  });

  /* __DW_T2522__ · 通知管理窗口刷新（切项目 / 删项目 / 改状态后） */
  ipcMain.handle('dw:refresh-manager', async () => {
    try {
      if (windows.manager && !windows.manager.isDestroyed()) {
        windows.manager.webContents.reload();
      }
      return { ok: true };
    } catch (e) { return { ok: false }; }
  });

  ipcMain.handle('dw:save-csv', async (_e, req) => {
    try {
      const dir = workspace.currentDir || wugangDir();
      const out = path.join(dir, '_exports');
      ensureDir(out);
      const rawName = String((req && req.name) || 'export.csv');
      const safe = rawName.replace(/[<>:"/\\|?*\u0000-\u001f]/g, '_');
      const target = path.join(out, safe);
      fs.writeFileSync(target, String((req && req.content) || ''), 'utf8');
      /* 保存后自动打开文件夹（可选） */
      if (req && req.reveal) { try { await shell.openPath(out); } catch (_) {} }
      return { ok: true, path: target, dir: out };
    } catch (e) { return { ok: false, error: String((e && e.message) || e) }; }
  });

  ipcMain.handle('dw:open-export-dir', async (_e, req) => {
    try {
      const dir = projectDirByName(req && req.name);
      const target = path.join(dir, '_exports');
      if (!fs.existsSync(target)) {
        try { ensureDir(target); } catch (_) {}
      }
      if (!fs.existsSync(target)) {
        /* 连建都失败 → 退而打开项目根目录 */
        if (fs.existsSync(dir)) { await shell.openPath(dir); return { ok: true, opened: dir, fallback: true }; }
        return { ok: false, error: 'NO_DIR' };
      }
      await shell.openPath(target);
      return { ok: true, opened: target };
    } catch (e) { return { ok: false, error: String((e && e.message) || e) }; }
  });

  /* __DW_T3620_PIN__ · 置顶项目（钉在左侧栏顶部） */
  function pinFile() { return path.join(resolveProjectsBase(), '.dw_pinned_projects.json'); }
  function pinRead() {
    try {
      const f = pinFile();
      if (!fs.existsSync(f)) return [];
      const o = JSON.parse(fs.readFileSync(f, 'utf8'));
      return Array.isArray(o) ? o : [];
    } catch (_) { return []; }
  }
  function pinWrite(arr) {
    try { fs.writeFileSync(pinFile(), JSON.stringify(arr || [], null, 2), 'utf8'); } catch (_) {}
  }


  ipcMain.handle('dw:pm-pin', async (_e, req) => {
    try {
      const name = String((req && req.name) || '').trim();
      const pinned = !!req.pinned;
      if (!name) return { ok: false, error: 'NO_NAME' };
      let arr = pinRead().filter((x) => x !== name);
      if (pinned) arr.unshift(name);
      pinWrite(arr);
      invalidatePmList();
      try {
        if (windows.main && !windows.main.isDestroyed()) {
          await requestWindow(windows.main,'refresh');
        }
      } catch (_) {}
      return { ok: true, pinned: arr };
    } catch (e) { return { ok: false, error: String((e && e.message) || e) }; }
  });

  ipcMain.handle('dw:pm-pin-list', async () => {
    try { return { ok: true, pinned: pinRead() }; } catch (e) { return { ok: false, pinned: [] }; }
  });

  ipcMain.handle('dw:pm-rename', async (_e, req) => {
    try {
      const from = String((req && req.from) || '').trim();
      const to = String((req && req.to) || '').trim();
      if (!from || !to) return { ok: false, error: 'EMPTY' };
      const safe = to.replace(/[<>:"/\\|?*\u0000-\u001f]/g, '_').trim();
      if (!safe) return { ok: false, error: 'BAD_NAME' };
      const base = resolveProjectsBase();
      const src = path.join(base, from);
      const dst = path.join(base, safe);
      if (!fs.existsSync(src)) return { ok: false, error: 'NOT_FOUND' };
      if (fs.existsSync(dst) && path.normalize(dst).toLowerCase() !== path.normalize(src).toLowerCase()) {
        return { ok: false, error: 'EXISTS' };
      }
      await store.forget(src,()=>fsp.rename(src,dst));
      invalidatePmList();
      if (workspace.currentDir && path.normalize(workspace.currentDir).toLowerCase() === path.normalize(src).toLowerCase()) {
        setActiveProject(dst);
      }
      try {
        if (windows.main && !windows.main.isDestroyed()) {
          await requestWindow(windows.main,'renamed',from,safe);
        }
      } catch (_) {}
      return { ok: true, from: from, to: safe, dir: dst };
    } catch (e) { return { ok: false, error: String((e && e.message) || e) }; }
  });

  ipcMain.handle('dw:pm-open', async (_e, req) => {
    try {
      const name = String((req && req.name) || '');
      if (!name) return { ok: false };
      if (windows.main && !windows.main.isDestroyed()) {
        windows.main.show();
        windows.main.focus();
        await requestWindow(windows.main,'openProject',name,path.join(resolveProjectsBase(),name));
      }
      return { ok: true };
    } catch (e) { return { ok: false, error: String((e && e.message) || e) }; }
  });

  /* 把项目里的资产复制到公共资产库 */
  ipcMain.handle('dw:public-assets', async () => {
    try { const dir=PUBLIC_LIB_DIR(); return {ok:true,dir,items:await assetLibrary.filesAsync(dir)}; }
    catch (e) { return {ok:false,error:e.message,items:[]}; }
  });
  ipcMain.handle('dw:export-to-public',async (_event,req)=>{
    try{
      if(req.projectDir && req.projectDir!==workspace.currentDir)throw Error('当前项目已切换，请刷新');
      const copied=await assetLibrary.copy(await ownAssets(),req.items,'path',PUBLIC_LIB_DIR());
      return {ok:true,count:copied.length};
    }catch(e){return {ok:false,error:e.message};}
  });
  ipcMain.handle('dw:open-system-trash', async()=>{
    try{
      await new Promise((ok,fail)=>{
        const proc=require('node:child_process').spawn('explorer.exe',['shell:RecycleBinFolder'],{windowsHide:false,stdio:'ignore'});
        proc.once('error',fail);proc.once('spawn',()=>{proc.unref();ok();});
      });
      return {ok:true};
    }catch(e){return {ok:false,error:e.message};}
  });
  ipcMain.handle('dw:remove-project-asset-cards',async(_event,req)=>{
    try{
      if(!req.projectDir || req.projectDir!==workspace.currentDir || !windows.main || windows.main.isDestroyed())throw Error('当前项目已切换，请刷新');
      const ids=[...new Set(req.ids)],available=new Set((await ownAssets()).map(a=>a.cardId));
      if(!ids.length||ids.some(id=>!available.has(id)))throw Error('资产卡已变化，请刷新');
      return await requestWindow(windows.main,'removeAssets',req.projectDir,ids);
    }catch(e){return {ok:false,error:e.message};}
  });
  ipcMain.handle('dw:delete-public-assets',async(_event,req)=>{
    let count=0;
    try{
      const files=await assetLibrary.filesAsync(PUBLIC_LIB_DIR());
      for(const key of new Set(req.items)){
        const item=files.find(it=>it.rel===key);
        if(!item)throw Error('文件已变化，请刷新');
        await shell.trashItem(item.path);count++;
      }
      return {ok:true,count};
    }catch(e){return {ok:false,count,error:e.message};}
  });
  ipcMain.handle('dw:import-public-assets',async(_event,req)=>{
    try{
      const project=workspace.currentDir;
      if(!project || (req.projectDir && req.projectDir!==project) || !windows.main || windows.main.isDestroyed())throw Error('请打开目标项目并刷新公共库');
      const copied=await assetLibrary.copy(await assetLibrary.filesAsync(PUBLIC_LIB_DIR()),req.items,'rel',path.join(project,'04_assets'));
      try {
        if (project !== workspace.currentDir) throw Error('当前项目已切换，请刷新');
        const result=await requestWindow(windows.main,'importAssets',path.basename(project),copied);
        if (!result?.ok) throw Error(result?.error||'项目卡片未保存');
      } catch (err) {
        await Promise.allSettled(copied.map(file => fsp.unlink(file.path)));
        throw err;
      }
      return {ok:true,count:copied.length,imported:copied};
    }catch(e){return {ok:false,error:e.message};}
  });


  ipcMain.handle('dw:studio-paths', async () => {
    try {
      const root = resolveProjectsBase();
      /* __DW_T1030__ · 公共资产库统一放到 projects 根下，方便所有项目共享 */
      let pub = path.join(root, '_public_assets');
      await fsp.mkdir(pub, {recursive:true}).catch(() => {});
      return { ok: true, studio: root, configuredLibrary:production?await productionLibrary.preferredAsync():root, publicLib: pub, project:production?workspace.currentDir:wugangDir(), projectRoot: root };
    } catch (e) { return { ok: false, error: String((e && e.message) || e) }; }
  });

  ipcMain.handle('dw:get-info', async () => {
    const wg = workspace.currentDir || (production ? null : wugangDir());
    const inbox = wg ? inboxDir() : '';
    const media = wg ? await listWugangMedia(wg) : {count:0};
    return {
      isElectron: true,
      version: dwAppVersion174(),
      projectRoot: projectRoot(),
      wugangRoot: wg,
      wugangMediaCount: media.count,
      pathRule: production?'项目设置中指定的项目库':'源码项目库',
      execDir: isDev ? path.join(__dirname, '..') : path.dirname(process.execPath),
      inboxDir: inbox,
      product: 'DCTW',
      productFull: PRODUCT_FULL,
      firstSeed: firstSeed()
    };
  });

  ipcMain.handle('dw:wugang-info', async () => {
    const root = workspace.currentDir || (production ? null : wugangDir());
    const media = root ? await listWugangMedia(root) : {count:0,items:[]};
    return {
      ok: true,
      root,
      wugangRoot: root,
      exists: !!root && await fsp.access(root).then(() => true, () => false),
      mediaCount: media.count,
      wugangMediaCount: media.count,
      media: media.items,
      projectRoot: projectRoot(),
      firstSeed: firstSeed(),
      pathRule: 'beside-exe: <exeDir>/projects/雾港'
    };
  });

  ipcMain.handle('dw:open-wugang', async () => {
    /* t262: always open projects/<雾港>, never portable exeDir (where 导演工作台.exe lives) */
    let root = null;
    try { root = seedProjectData75(); } catch (_) { root = null; }
    if (!root) root = wugangDir();
    root = path.normalize(String(root));
    const exeDir = path.normalize(path.dirname(process.execPath));
    if (!isDev && root === exeDir) {
      root = wugangDir();
    }
    /* refuse to open app root even if mis-seeded */
    try {
      if (!isDev && path.normalize(root) === exeDir) {
        return { ok: false, error: 'refused-exe-dir', root: wugangDir() };
      }
    } catch (_) {}
    ensureDir(root);
    await shell.openPath(root);
    return { ok: true, root, pathRule: 'beside-exe: <exeDir>/projects/雾港' };
  });
};

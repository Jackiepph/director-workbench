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
const {shortCache,walkFiles}=require('./media-index');
module.exports=function createWorkspacePaths({app,production,isDev,productionLibrary,workspace}){
  let wugangSeedPath74 = null;
  let wugangFirstSeed74 = false;
  let seedDone75 = null; /* t277: 播种结果缓存 */

  function ensureDir(p) {
    try { fs.mkdirSync(p, { recursive: true }); } catch (_) {}
  }

  function canWriteDir(dir) {
    try {
      ensureDir(dir);
      const probe = path.join(dir, '.dctw_write_test');
      fs.writeFileSync(probe, 'ok', 'utf8');
      try { fs.unlinkSync(probe); } catch (_) {}
      return true;
    } catch (_) {
      return false;
    }
  }

  /** Visible project root for portable: <exeDir>/projects ; fallback Documents/导演工作台/projects */
  /* __DW_T292_PORTABLE_ROOT__ · EXE 同级 projects；拒绝 Temp 解压根 */
  function isEphemeralPath292(p) {
    try {
      const low = String(p || '').replace(/\\/g, '/').toLowerCase();
      if (/\/appdata\/local\/temp\b/.test(low)) return true;
      if (/\/temp\//.test(low) && (/director|导演工作台|electron|portable/i.test(low))) return true;
      if (/\/tmp\//.test(low)) return true;
      return false;
    } catch (_) { return false; }
  }
  let activeBase;
  function resolveProjectsBase(){return activeBase ||= discoverBase();}
  function discoverBase() {
    if(production)return productionLibrary.root();
    if (isDev) {
      const dev = path.join(__dirname, '..', 'projects');
      /* __DW_T560_PROJECTS_SIBLING__ · 源码/便携布局里 projects 与应用目录**平级**。
         应用内 projects 为空目录（种子拷贝）时，会看不到真实素材：上传/历史生成都写进空目录。
         仅当：① 应用内 projects 不是联接 ② 平级目录里确实有「雾港」才切换。 */
      try {
        const sibling = path.join(__dirname, '..', '..', 'projects');
        let devIsLink = false;
        try { devIsLink = fs.lstatSync(dev).isSymbolicLink(); } catch (_) {}
        if (!devIsLink && fs.existsSync(path.join(sibling, '雾港'))) {
          ensureDir(sibling);
          try { global.__DW_PROJECTS_BASE__ = sibling; } catch (_) {}
          return sibling;
        }
      } catch (_) {}
      ensureDir(dev);
      return dev;
    }
    const candidates = [];
    try {
      const ped = process.env.PORTABLE_EXECUTABLE_DIR
        || (process.env.PORTABLE_EXECUTABLE_FILE ? path.dirname(process.env.PORTABLE_EXECUTABLE_FILE) : '');
      if (ped) candidates.push(path.join(ped, 'projects'));
    } catch (_) {}
    try {
      const beside = path.join(path.dirname(process.execPath), 'projects');
      if (!isEphemeralPath292(beside)) candidates.push(beside);
    } catch (_) {}
    try {
      candidates.push(path.join(app.getPath('documents'), '导演工作台', 'projects'));
    } catch (_) {}
    for (const c of candidates) {
      try {
        if (isEphemeralPath292(c)) continue;
        if (canWriteDir(c)) {
          try { global.__DW_PROJECTS_BASE__ = c; } catch (_) {}
          return c;
        }
      } catch (_) {}
    }
    const docs = path.join(app.getPath('documents'), '导演工作台', 'projects');
    ensureDir(docs);
    console.warn('[main] projects →', docs);
    return docs;
  }

  function projectRoot() {
    /* __DW_T414_NO_ORPHAN_DIRS__ · never mkdir stage folders on projects/ root */
    const base = resolveProjectsBase();
    return base;
  }

  function wugangDir() {
    try {
      if (workspace.currentDir && fs.existsSync(workspace.currentDir)) return workspace.currentDir;
    } catch (_) {}
    if(production)throw Error('请先打开项目');
    return path.join(projectRoot(), '雾港');
  }

  function isForbiddenOpenRoot263(target) {
    try {
      const norm = path.normalize(String(target || ''));
      const exeDir = path.normalize(path.dirname(process.execPath));
      if (!isDev && norm === exeDir) return 'refused-exe-dir';
      /* asar / electron temp extract roots */
      const low = norm.replace(/\\/g, '/').toLowerCase();
      if (low.includes('/app.asar') || low.includes('\\app.asar')) return 'refused-asar';
      if (/[\\/]temp[\\/].*[\\/]director|导演工作台/i.test(low) && low.includes('app.asar')) return 'refused-asar-temp';
      if (process.resourcesPath) {
        const res = path.normalize(process.resourcesPath);
        if (norm === res || norm === path.normalize(path.join(res, 'app.asar'))) return 'refused-asar';
      }
    } catch (_) {}
    return '';
  }

  function sanitizeOpenTarget263(p, opts) {
    opts = opts || {};
    if (p == null || p === '') return { ok: false, error: 'empty' };
    let target = String(p).trim();
    if (!target) return { ok: false, error: 'empty' };
    try {
      if (!path.isAbsolute(target)) {
        target = path.resolve(projectRoot(), target);
      } else {
        target = path.resolve(target);
      }
    } catch (e) {
      return { ok: false, error: String(e && e.message || e) };
    }
    const bad = isForbiddenOpenRoot263(target);
    if (bad) {
      const fallback = wugangDir();
      return { ok: false, error: bad, path: fallback, refused: target };
    }
    /* also refuse opening exactly exeDir after resolve */
    try {
      const exeDir = path.normalize(path.dirname(process.execPath));
      if (!isDev && path.normalize(target) === exeDir) {
        return { ok: false, error: 'refused-exe-dir', path: wugangDir(), refused: target };
      }
    } catch (_) {}
    if (opts.asDir) {
      try {
        const stat=fs.statSync(target,{throwIfNoEntry:false});
        if(!stat)return {ok:false,error:'找不到文件或文件夹',path:target};
        if(stat.isFile())target=path.dirname(target);
      }catch(error){return {ok:false,error:error.message,path:target};}
      /* directory itself must not be exeDir */
      const bad2 = isForbiddenOpenRoot263(target);
      if (bad2) return { ok: false, error: bad2, path: wugangDir(), refused: target };
    }
    return { ok: true, path: target };
  }


  function seedSourceRoot() {
    return isDev
      ? path.join(__dirname, '..', 'project-data')
      : path.join(process.resourcesPath, 'project-data');
  }

  function seedProjectData75() {
    if(production)return workspace.currentDir||null;
    /* t277: 播种成功一次即可，避免每次调用都重走整棵项目目录树 */
    if (seedDone75) return seedDone75;
    try {
      const destBase = projectRoot();
      ensureDir(destBase);
      const from = path.join(seedSourceRoot(), '雾港');
      const to = wugangDir();
      ensureDir(to);
      const marker = path.join(to, '.seeded_v075');
      const needKey = path.join(to, '04_assets', 'chr', 'chr_mei.jpg');
      const wasFresh = !fs.existsSync(marker) || !fs.existsSync(needKey);
      const copyRecursive = (s, d) => {
        ensureDir(d);
        for (const name of fs.readdirSync(s)) {
          if (name.startsWith('.seeded_')) continue;
          const sp = path.join(s, name), dp = path.join(d, name);
          let st;
          try { st = fs.statSync(sp); } catch (_) { continue; }
          if (st.isDirectory()) copyRecursive(sp, dp);
          else if (!fs.existsSync(dp) || fs.statSync(dp).size !== st.size) {
            try { fs.copyFileSync(sp, dp); } catch (e) { console.warn('[main] copy', sp, e && e.message); }
          }
        }
      };
      if (fs.existsSync(from) && path.resolve(from) !== path.resolve(to)) {
        copyRecursive(from, to);
      } else if (!fs.existsSync(from)) {
        console.warn('[main] seed 雾港: source missing', from);
      }
      ['00_refs','04_assets','05_storyboard','06_shots','06_video','07_post_output','audio','02_script','08_external_refs','历史生成'].forEach((sub) => ensureDir(path.join(to, sub))); /* __DW_T414_STAGE_DIRS__ */
      const readme = path.join(to, 'README_雾港.txt');
      const readmeBody = [
        '导演工作台 DCTW — 雾港 项目文件夹',
        '================================',
        '',
        '本目录是真实磁盘上的项目数据（非模拟路径）。',
        '绝对路径：',
        to,
        '',
        '版本：0.74.0',
        '位置规则（便携版）：与 EXE 同级的 projects\\\\雾港\\\\',
        '若 EXE 目录不可写，则回退到：文档\\\\导演工作台\\\\projects\\\\雾港\\\\',
        '',
        '可用菜单「打开雾港项目文件夹」在资源管理器中打开此处。',
        '子目录：00_refs / 04_assets / 05_storyboard / 06_shots / 06_video / 07_post_output / audio',
        ''
      ].join('\n');
      try { fs.writeFileSync(readme, readmeBody, 'utf8'); } catch (_) {}
      fs.writeFileSync(marker, '0.74.0\n' + to + '\n', 'utf8');
      wugangSeedPath74 = to;
      if (wasFresh) wugangFirstSeed74 = true;
          // t262: pointer lives INSIDE project dir (not exeDir) — avoid opening portable root with .exe
      try {
        if (!isDev) {
          const ptr = path.join(to, '雾港项目文件夹在这里.txt');
          fs.writeFileSync(ptr, '本目录即雾港项目文件夹（assets/脚本等）。\n便携布局：EXE 同级 projects\\雾港\\（EXE 本身不在本目录）。\n绝对路径：\n' + to + '\n', 'utf8');
          /* remove misleading pointer next to exe if leftover from older builds */
          try {
            const stale = path.join(path.dirname(process.execPath), '雾港项目文件夹在这里.txt');
            if (fs.existsSync(stale)) fs.unlinkSync(stale);
          } catch (_) {}
        }
      } catch (_) {}
      console.info('[main] seeded 雾港 →', to, 'key?', fs.existsSync(needKey));
      seedDone75 = to;
      return to;
    } catch (e) {
      console.warn('[main] seed 雾港', e && e.message);
      try { return wugangDir(); } catch (_) { return null; }
    }
  }

  const cachedMedia = shortCache(4);
  function listWugangMedia(root) {
    return cachedMedia(root, async () => {
      const items = [];
      let count = 0;
      for await (const file of walkFiles([root], { skipHidden: true })) {
        if (!/\.(jpe?g|png|gif|webp|mp4|webm|wav|mp3|ogg|fountain|txt|json)$/i.test(file.name)) continue;
        count++;
        if (items.length >= 80) continue;
        const st = await fsp.stat(file.path).catch(() => null);
        if (st) items.push({ rel: path.relative(root, file.path).split(path.sep).join('/'), path: file.path, bytes: st.size });
      }
      return {count,items};
    });
  }


  function inboxDir(project) {
    /* __DW_T1600__ · 必须放在具体项目目录里；原来用 projectRoot()（= projects 根），
       会在 projects\ 下多建一个 08_external_refs，还会被项目管理当成一个项目 */
    const d = path.join(cardsDir550(project), '08_external_refs', '_inbox');
    ensureDir(d);
    return d;
  }

  function shotDir(shotNo) {
    const d = path.join(wugangDir(), '06_shots', path.basename(String(shotNo || 'unknown')).replace(/^\.+$/, '_'));
    ensureDir(d);
    return d;
  }


  function projectDirectory(project) {
    if (!project) {if(workspace.currentDir)return workspace.currentDir;if(production)throw Error('请先打开项目');return path.join(projectRoot(),'雾港');}
    const name = String(project.name || '').replace(/[<>:"/\\|?*\u0000-\u001f]/g, '_').trim();
    if (!name || name === '.' || name === '..' || /[. ]$/.test(name)) throw Error('无效的项目目录名');
    const dir = path.join(resolveProjectsBase(), name);
    if(production)return dir;
    if (project.root && path.isAbsolute(project.root)) {
      const real = path.resolve(project.root);
      if (path.basename(real).toLowerCase() !== name.toLowerCase()) throw Error('项目目录名不匹配');
      return real;
    }
    return dir;
  }

  function projectDirByName(name) {
    const nm = String(name || '').trim();
    if (!nm) return wugangDir();
    if (workspace.currentDir && path.basename(workspace.currentDir).toLowerCase() === nm.toLowerCase()) return workspace.currentDir;
    return cardsDir550({ name: nm });
  }

  const PUBLIC_LIB_DIR = () => path.join(resolveProjectsBase(), '_public_assets');

  function ensureHistDirs194() {
    try {
      const root = seedProjectData75() || wugangDir();
      ensureDir(path.join(root, '历史生成'));
      return root;
    } catch (_) { return wugangDir(); }
  }

  let __dwVer174 = null;
  function dwAppVersion174() {
    /* t174u: 版本号唯一来源 package.json（开发态/打包态均可读） */
    if (__dwVer174) return __dwVer174;
    try { __dwVer174 = require('./release-version').releaseNumber(require('../package.json').version); } catch (_) {}
    if (!__dwVer174) { try { __dwVer174 = app.getVersion(); } catch (_) {} }
    return __dwVer174;
  }

  const STAGE_DIR_980 = { '00':'00_refs', '01':'01_director_intent', '04': '04_assets', '05': '05_storyboard', '06': '06_shots', '07': '07_delivery' };


  function externalDirectory(project,dir){
    return !production && project?.root && path.relative(path.join(resolveProjectsBase(),path.basename(dir)),dir);
  }
  function cardsDir550(project){
    const dir=projectDirectory(project);
    if(externalDirectory(project,dir) && !fs.existsSync(path.join(dir,'.dw_project.json')))throw Error('项目目录缺少标记');
    return dir;
  }
  async function validateDirectory(project,dir){
    if(externalDirectory(project,dir))await fsp.access(path.join(dir,'.dw_project.json'));
  }
  return {ensureDir,isEphemeralPath292,resolveProjectsBase,projectRoot,wugangDir,seedProjectData75,listWugangMedia,inboxDir,shotDir,projectDirByName,projectDirectory,validateDirectory,cardsDir550,PUBLIC_LIB_DIR,ensureHistDirs194,dwAppVersion174,STAGE_DIR_980,sanitizeOpenTarget263,firstSeed:()=>wugangFirstSeed74};
};

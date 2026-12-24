/*
 * 导演工作台 · Director Workbench (DWB)
 * Copyright (c) 2026 二次元bug
 * Repository: https://github.com/Jackiepph/director-workbench
 * License: PolyForm-Noncommercial-1.0.0 (Non-Commercial Open Source)
 */
'use strict';
const path=require('node:path');
const fs=require('node:fs/promises');
const {readJson}=require('./store-files');
const {mapLimit}=require('./media-index');
const exists=file=>fs.access(file).then(()=>true,()=>false);
const STAGE_DIR_980 = { '00':'00_refs', '01':'01_director_intent', '04': '04_assets', '05': '05_storyboard', '06': '06_shots', '07': '07_delivery' };
async function legacySnapshot(primary,dir,bases){
  const file=path.join(dir,'.dw_cards.json'),scoped=primary?.schema===2;
  if(scoped){
    if(!Array.isArray(primary.cards))throw Error('卡片存档格式错误');
    return {...primary,groups:primary.groups || {}};
  }
  const cands = [file];
  for (const base of bases) {
    cands.push(path.join(base, '.dw_cards.json'));
    if (path.basename(dir) === '雾港') cands.push(path.join(base, '雾港', '.dw_cards.json'));
  }
  const byId = Object.create(null);
  const primaryIds = new Set((primary?.cards || []).map(item => item.id));
  const seen = {};
  let groups = {};
  /* __DW_T578_SCORE__ · 用“信息量”打分挑条目：有媒体 + 有备选 + 有版本，越多越优先。
     原来只判断“有没有媒体”，会把带 alts 的旧存档丢掉。 */
  const scoreOf = (c) => {
    try {
      if (!c) return -1;
      let sc = 0;
      if (c.mediaUrl || c.__dwMainSrc293) sc += 4;
      if (c.video && c.video.url) sc += 3;
      const vs = c.versions || [];
      for (let i = 0; i < vs.length; i++) {
        const m = vs[i] && vs[i].media;
        if (m && (m.url || m.path)) { sc += 4; break; }
      }
      sc += Math.min(6, (c.alts || []).length) * 2;
      sc += Math.min(4, vs.length);
      if (c.film) sc += 2;
      return sc;
    } catch (_) { return 0; }
  };
  for (const p of cands) {
    try {
      if (!p || seen[p]) continue;
      seen[p] = 1;
      const o = p===file ? primary || {} : await readJson(p,{});
      if (o.schema === 2) continue;
      if (o.groups) groups = Object.assign({}, o.groups, groups);
      (o.cards || []).forEach((item) => {
        try {
          if (!item || !item.id || (p !== file && primaryIds.has(item.id))) return;
          const key = JSON.stringify([item.id, item.board || null]);
          const prev = byId[key];
          if (!prev) { byId[key] = item; return; }
          /* 信息量更大的胜出（避免“有媒体但没备选”的条目盖掉完整条目） */
          if (scoreOf(item.card) > scoreOf(prev.card)) byId[key] = item;
        } catch (_) {}
      });
    } catch (_) {}
  }
  return {...primary,cards:Object.values(byId),groups};
}
async function hydrate(primary,dir,base){
  const scoped=primary.schema===2, cards=primary.cards;

  /* __DW_T586_REBASE__ · 存档里的旧绝对路径（Documents 等）若已失效，
     按 tail（projects/雾港/… 之后的部分）重新挂到当前项目根，避免“重启后主素材不显示”。 */
  const {fileURLToPath,pathToFileURL}=require('node:url');
  const normDir=path.resolve(dir).toLowerCase();
  const originalRoot=primary?.project?.root && path.isAbsolute(primary.project.root) ? path.resolve(primary.project.root) : '';
  const sameRoot=!!originalRoot && originalRoot.toLowerCase()===normDir;
  const oldShared=originalRoot ? path.join(path.dirname(originalRoot),'_public_assets') : '';
  const newShared=path.join(base,'_public_assets');
  const sameShared=!!oldShared && path.resolve(oldShared).toLowerCase()===path.resolve(newShared).toLowerCase();
  const existMemo=new Map();
  const cachedExists=file=>{
    const key=process.platform==='win32'?file.toLowerCase():file;
    let p=existMemo.get(key);
    if(!p){p=exists(file);existMemo.set(key,p);}
    return p;
  };
  const isFileMemo=new Map();
  const cachedIsFile=file=>{
    const key=process.platform==='win32'?file.toLowerCase():file;
    let p=isFileMemo.get(key);
    if(!p){p=fs.stat(file).then(s=>s.isFile(),()=>false);isFileMemo.set(key,p);}
    return p;
  };
  try {
    const normUrl = async value => {
      if (typeof value !== 'string') return value;
      try {
        const isUrl = /^file:/i.test(value);
        const oldPath = isUrl ? fileURLToPath(value) : value;
        if (!path.isAbsolute(oldPath)) return value;
        if(originalRoot){
          const sharedRel=path.relative(oldShared,oldPath);
          if(sharedRel && !sharedRel.startsWith('..'+path.sep) && sharedRel!=='..' && !path.isAbsolute(sharedRel)){
            if(sameShared)return value;
            const shared=path.join(newShared,sharedRel);
            if(await cachedExists(shared))return isUrl?pathToFileURL(shared).href:shared;
          }
          const rel=path.relative(originalRoot,oldPath);
          if(rel && !rel.startsWith('..'+path.sep) && rel!=='..' && !path.isAbsolute(rel)){
            if(sameRoot)return value;
            const moved=path.join(dir,rel);
            if(await cachedExists(moved))return isUrl?pathToFileURL(moved).href:moved;
          }
        }
        const parts = path.normalize(oldPath).split(path.sep);
        const rootAt = parts.findLastIndex(part => part.toLowerCase() === 'projects');
        const name = path.basename(dir).toLowerCase();
        if (rootAt < 0) return value;
        let ownerAt = rootAt + 1;
        // 旧回填器偶尔会在真正的项目名之前多拼一层“雾港”。
        if (name !== '雾港' && parts[ownerAt] === '雾港' && parts[ownerAt + 1]?.toLowerCase() === name) ownerAt++;
        if (parts[ownerAt]?.toLowerCase() !== name) return value;
        const candidate = path.join(dir, ...parts.slice(ownerAt + 1));
        if (path.resolve(candidate).toLowerCase() === path.resolve(oldPath).toLowerCase()) return value;
        if (!(await cachedIsFile(candidate))) return value;
        return isUrl ? pathToFileURL(candidate).href : candidate;
      } catch (_) { return value; }
    };
    const fixObj=async obj=>{
      if(!obj || typeof obj!=='object')return;
      for(const [key,value] of Object.entries(obj)){
        if(typeof value==='object')await fixObj(value);
        else if(typeof value==='string' && /^(?:file:|[a-z]:[\\/])/i.test(value) && /(?:url|path|src|thumb|file|poster|ref|media|lock\d*$|src\d*$)/i.test(key))obj[key]=await normUrl(value);
      }
    };
    await mapLimit(cards,24,async item=>{
      const c=item.card;
      await fixObj(c);
      // Older previews replaced the version URL with a demo JPEG, leaving the chosen local file intact.
      const media=c?.versions?.at(-1)?.media, altDir=STAGE_DIR_980[item.stage];
      if(!c?.__dwPromoteLock293 || typeof media?.name!=='string' || !media.name || !altDir || typeof c.localPath!=='string' || !c.localPath)return;
      const file=path.resolve(c.localPath), name=path.parse(media.name), base=path.parse(file);
      if(path.relative(path.join(dir,altDir,'_alts'),path.dirname(file)) || base.ext.toLowerCase()!==name.ext.toLowerCase())return;
      const suffix=base.name.slice(name.name.length);
      if(!base.name.startsWith(name.name) || (suffix && !/^_\d+$/.test(suffix)) || !(await cachedIsFile(file)))return;
      const url=pathToFileURL(file).href;
      c.mediaUrl=c.url=c.thumb=c.__dwMainSrc293=c.__dwPromoteLock293=media.url=url;
      c.localAbsPath=media.path=file;
    });
  } catch (_) {}

  if(scoped){
    const {recoverLegacyAsset}=require('./asset-upload');
    const stage04=cards.filter(item=>item?.stage==='04' && item.card);
    await mapLimit(stage04,24,async item=>{
      const card=item.card;
      if(card.type==='storyboard' && !card.asset && /^sb_new_/.test(card.id))await recoverLegacyAsset(item,dir);
      const media=card.versions?.at(-1)?.media;
      const source=[card.mediaUrl,card.localPath,card.localAbsPath,media?.path,media?.url]
        .find(value=>typeof value==='string' && (/^file:/i.test(value)||path.isAbsolute(value)));
      if(source){
        try{
          const local=/^file:/i.test(source)?fileURLToPath(source):source;
          card._diskConfirmed=await cachedIsFile(local);
          card.localAbsPath=card._diskConfirmed?local:'';
        }catch{card._diskConfirmed=false;card.localAbsPath='';}
      }
    });
  }
  return cards;
}
module.exports={legacySnapshot,hydrate};

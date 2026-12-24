/*
 * 导演工作台 · Director Workbench (DWB)
 * Copyright (c) 2026 二次元bug
 * Repository: https://github.com/Jackiepph/director-workbench
 * License: PolyForm-Noncommercial-1.0.0 (Non-Commercial Open Source)
 */
'use strict';
// Only the music track belongs to this service. The board, cards and original media stay untouched.
const fs = require('node:fs/promises');
const path = require('node:path');
const { randomUUID, createHash } = require('node:crypto');
const { target, noLink } = require('./cloud-files');
const { atomicWrite, optional } = require('./store-files');
const envelope = require('../renderer/core/score-envelope');
const AUDIO = '04_assets/audio';
const PROJECTS = AUDIO + '/声场工程';
const time = n => Math.round(n * 1000) / 1000;
const between = (n, min, max) => Number.isFinite(n) && n >= min && n <= max;
const sha = text => createHash('sha256').update(text).digest('hex');
function validateWave(bytes, duration) {
  if (!(bytes instanceof Uint8Array) || !between(duration, .1, 360) ||
      bytes.length !== 44 + Math.round(duration * 48000) * 6) throw Error('配乐数据不完整，请重新渲染。');
  const b = Buffer.from(bytes.buffer, bytes.byteOffset, bytes.byteLength);
  if (b.toString('ascii',0,4) !== 'RIFF' || b.toString('ascii',8,16) !== 'WAVEfmt ' ||
      b.readUInt32LE(4) !== b.length-8 || b.readUInt16LE(20) !== 1 ||
      b.readUInt16LE(22) !== 2 || b.readUInt32LE(24) !== 48000 || b.readUInt16LE(34) !== 24 ||
      b.toString('ascii',36,40) !== 'data' || b.readUInt32LE(40) !== b.length-44) {
    throw Error('需要声场生成的 48 kHz、24 位立体声 WAV。');
  }
  return b;
}
function cleanTitle(s) {
  return String(s || '').replace(/[<>:"/\\|?*\x00-\x1f]/g, '_').trim().replace(/[. ]+$/, '').slice(0, 52) || '未命名配乐';
}
function validateManifest(data, stage) {
  const ids = new Set();
  if (data?.type !== 'DCTW.ScoreTrack' || data.version !== 1 || data.stage !== stage ||
      !Array.isArray(data.items) || data.items.length > 1000 ||
      !data.items.every(x => x && /^sc_[a-f0-9-]{36}$/.test(x.id) && !ids.has(x.id) && ids.add(x.id) &&
        typeof x.name === 'string' && x.name.length <= 90 && typeof x.file === 'string' &&
        /^声场_0[567]_[^\\/:*?"<>|\x00-\x1f]{1,60}_[a-f0-9]{12}\.wav$/.test(x.file) &&
        between(x.at,0,1e7) && between(x.dur,.1,360) && envelope.valid(envelope.values(x),x.dur))) {
    throw Error('音乐轨记录有误，已停止写入并保留原文件。');
  }
  return data;
}
function musicOnly(name, data) {
  // Private drafts, absolute media paths, AI tasks and script text do not enter project sync.
  const take = (obj, fields) => Object.fromEntries(fields.split(' ').map(key=>[key,obj[key]]));
  const song = c => {
    if (!c) return null;
    const s = take(c,'id d bpm hit variant engine space master fadeIn fadeOut duck from to summary fromShots');
    s.loop = take(c.loop,'a b on');
    s.mix = c.mix.map(m=>take(m,'volume pan mute solo voice'));
    s.cues = c.cues.map(q=>{const row=take(q,'at label level dialogue');if(q.mood)row.mood=q.mood;return row});
    s.melody = c.melody?.map(n=>take(n,'at len note')) || null;
    return s;
  };
  const obj = {type:'ScoreDesk',version:2,song:song(data.song),manualSong:song(data.manualSong),
    fields:{projectName:name,scriptText:'',wish:'',scene:'',aiStyle:'',planJSON:'',modelName:''},
    preview:{sync:true,sound:false,volume:40},video:null};
  const json = JSON.stringify(obj, null, 2);
  if (Buffer.byteLength(json)>2*1024*1024) throw Error('配乐工程过大，请先单独保存项目。');
  return json;
}
function createScoreStore({cardsDir550, validateDirectory}) {
  async function locate(c) {
    if (!c?.project?.name || !c.scope || !/^0[567]$/.test(c.stage)) throw Error('请打开项目的故事板、镜头卡或成片。');
    const root = path.resolve(cardsDir550(c.project));
    await validateDirectory(c.project, root);
    const stat = await noLink(root);
    if (!stat?.isDirectory()) throw Error('找不到项目文件夹，请先在工作台保存项目。');
    const file = await target(root, PROJECTS + '/音乐轨-' + c.stage + '.json');
    return {root, file};
  }
  async function read(c) {
    const {root,file} = await locate(c);
    const stat = await noLink(file);
    if (stat && (!stat.isFile() || stat.size > 2*1024*1024)) throw Error('音乐轨记录无法读取，已保留原文件。');
    const text = await optional(()=>fs.readFile(file,'utf8'), null);
    const data = text === null ? {type:'DCTW.ScoreTrack',version:1,stage:c.stage,items:[]}
                              : validateManifest(JSON.parse(text), c.stage);
    return {root,file,data,hash:sha(text ?? '')};
  }
  async function view(c, state) {
    state ||= await read(c);
    const items = await Promise.all(state.data.items.map(async x=>{
      const abs = await target(state.root,AUDIO+'/'+x.file);
      const ok = (await noLink(abs))?.isFile();
      return {id:x.id,name:x.name,file:x.file,at:x.at,dur:x.dur,
        path:ok ? abs : '',score:true,missing:!ok,...envelope.values(x)};
    }));
    return {scope:c.scope,stage:c.stage,key:c.key,items};
  }
  const editPath = (root,file) => target(root,PROJECTS+'/'+file.slice(0,-4)+'.声场.json');
  async function reopen(c, id) {
    const {data,root} = await read(c);
    const clip = data.items.find(x=>x.id===id);
    if (!clip) throw Error('这段配乐已移除，请重新选择。');
    const project = await editPath(root,clip.file);
    const stat = await noLink(project);
    if (!stat?.isFile() || stat.size>2*1024*1024) throw Error('未找到可编辑的声场工程，原音乐轨已保留。');
    const p = JSON.parse(await fs.readFile(project,'utf8'));
    if (p?.type!=='ScoreDesk' || p.song?.d!==clip.dur) throw Error('声场工程与音频时长不符。');
    return {clip,song:p.song,manualSong:p.manualSong || null};
  }
  async function change(c, op, check) {
    if (!c.writable) throw Error(c.reason || '环节只读，无法修改音乐轨。');
    const state = await read(c);
    const {root,file,data} = state;
    const ix = data.items.findIndex(x=>x.id===op.id);
    const old = data.items[ix];
    if (op.id && (!old || old.file!==op.file || old.at!==op.previous)) {
      throw Error('这段配乐已变化，请重新读取时间轴。');
    }
    if (!op.id && op.kind!=='write') throw Error('请先选择配乐。');
    let current;
    const created = [];
    try {
      if (op.kind==='unlink') data.items.splice(ix,1);
      else if (op.kind==='mix') {
        if (!envelope.same(envelope.values(old),op.before) || old.dur!==op.dur)
          throw Error('这段配乐已变化，请重新读取时间轴。');
        if (!envelope.valid(op.mix,old.dur)) throw Error('音量或淡入淡出时长超出范围。');
        Object.assign(old,envelope.fit(op.mix,old.dur));
      }
      else if (op.kind==='move' && between(op.at,0,1e7)) old.at = time(op.at);
      else if (op.kind==='write' && between(op.at,0,1e7)) {
        const dur = op.song.d;
        const wave = validateWave(op.wave,dur);
        const name = cleanTitle(op.name);
        const stem = '声场_'+c.stage+'_'+name.slice(0,28)+'_'+randomUUID().replaceAll('-','').slice(0,12);
        current = {id:old?.id || 'sc_'+randomUUID(),name,dur,at:time(op.at),file:stem+'.wav',...envelope.fit(old,dur)};
        if (old) data.items[ix] = current;
        else data.items.push(current);
        const json = musicOnly(name,op);
        const dest = await target(root,AUDIO+'/'+current.file);
        const project = await editPath(root,current.file);
        await fs.mkdir(path.dirname(project),{recursive:true});
        for (const [out,bytes] of [[dest,wave],[project,json]]) {
          const handle = await fs.open(out,'wx');
          created.push(out);
          try { await handle.writeFile(bytes); await handle.sync(); } finally { await handle.close(); }
        }
      } else throw Error('无效的音乐轨操作。');
      validateManifest(data,c.stage);
      const result = await view(c,state);
      await check();
      const latest = await read(c);
      if (latest.file!==file || latest.hash!==state.hash) throw Error('音乐轨已在别处更新，请重新打开时间轴。');
      await atomicWrite(file, JSON.stringify(data,null,2));
      return {...result,current};
    } catch (error) {
      // Only new, exclusively created versions can be rolled back here.
      for (const dest of created) await fs.unlink(dest).catch(()=>{});
      throw error;
    }
  }
  return {locate,view,reopen,change};
}
module.exports = {createScoreStore,validateWave,time,between,sha};

/*
 * 导演工作台 · Director Workbench (DWB)
 * Copyright (c) 2026 二次元bug
 * Repository: https://github.com/Jackiepph/director-workbench
 * License: PolyForm-Noncommercial-1.0.0 (Non-Commercial Open Source)
 */
'use strict';
const fs = require('node:fs/promises');
const path = require('node:path');
const { randomUUID, createHash } = require('node:crypto');
const { pathToFileURL } = require('node:url');
const { spawn } = require('node:child_process');
const { mapLimit } = require('./media-index');

async function nonempty(file) {
  const stat = await fs.stat(file).catch(() => null);
  return stat?.isFile() && stat.size > 0;
}

async function extract(ff, args, file, timeout) {
  try {
    await new Promise((resolve,reject)=>{
      const child=spawn(ff,['-nostdin','-loglevel','error',...args],{windowsHide:true,stdio:'ignore',timeout});
      child.once('error',reject);
      child.once('close',code=>code===0?resolve():reject(Error('FFmpeg '+code)));
    });
    return await nonempty(file);
  } catch { return false; }
}

function thumbnailCache(app, resolveFfmpeg) {
  const thumbIdxCache = new Map();
  const jobs = new Map();
  let quitting = false, readyToQuit = false;
  async function stateFor(dir) {
    let state = thumbIdxCache.get(dir);
    if (!state) {
      state = {dir, dirty:false, timer:null, writing:null};
      state.ready = fs.readFile(path.join(dir,'index.json'),'utf8').then(JSON.parse).then(index => {
        state.index = Object.create(null);
        for (const [key, item] of Object.entries(index || {})) {
          if (/^[a-f0-9]{32}$/.test(key) && item?.out === path.join(dir,key+'.jpg')) state.index[key] = item;
        }
      }).catch(() => { state.index = Object.create(null); });
      thumbIdxCache.set(dir,state);
    }
    await state.ready;
    return state;
  }

  function flush(state) {
    clearTimeout(state.timer);
    state.timer = null;
    if (state.writing) return state.writing;
    if (!state.dirty) return Promise.resolve();
    state.dirty = false;
    state.writing = (async () => {
      const keys = Object.keys(state.index);
      if (keys.length > 4000) for (const key of keys.slice(0,-3000)) delete state.index[key];
      const temp = path.join(state.dir,'.index-'+randomUUID()+'.tmp');
      try {
        await fs.writeFile(temp,JSON.stringify(state.index),{flag:'wx'});
        await fs.rename(temp,path.join(state.dir,'index.json'));
      } catch (err) {
        state.dirty = true;
        await fs.rm(temp,{force:true}).catch(() => {});
        throw err;
      }
    })().finally(() => { state.writing = null; });
    return state.writing;
  }

  function changed(state) {
    state.dirty = true;
    if (quitting || state.writing || state.timer) return;
    state.timer = setTimeout(async () => {
      try {
        await flush(state);
        if (state.dirty) changed(state);
      } catch (err) { console.warn('[thumb index]',err.code); }
    },400);
  }

  app.on('before-quit', event => {
    if (readyToQuit) return;
    if (quitting) { event.preventDefault(); return; }
    if (!jobs.size && ![...thumbIdxCache.values()].some(s => s.dirty || s.writing)) return;
    event.preventDefault();
    quitting = true;
    (async () => {
      await Promise.allSettled(jobs.values());
      for (const state of thumbIdxCache.values()) {
        if (state.writing) await state.writing.catch(() => {});
        if (state.dirty) await flush(state).catch(err => console.warn('[thumb index on quit]',err.code));
      }
    })().finally(() => { readyToQuit = true; app.quit(); });
  });

  async function generate(dir, src, w, key) {
    const state = await stateFor(dir);
    const out = path.join(dir,key+'.jpg');
    if (state.index[key] && await nonempty(out)) return {ok:true,file:out,fileUrl:pathToFileURL(out).href,cached:true};
    if (state.index[key]) { delete state.index[key]; changed(state); }
    const ff = await resolveFfmpeg();
    if (!ff) return {ok:false,error:'NO_FFMPEG'};
    await fs.mkdir(dir,{recursive:true});
    const temp = path.join(dir,'.'+randomUUID()+'.jpg');
    try {
      const seek = /\.(mp4|mov|webm|m4v|mkv)$/i.test(src) ? ['-ss','0.4'] : [];
      const args = ['-y',...seek,'-i',src,'-frames:v','1','-vf','scale=min(iw\\,'+w+'):-2','-q:v','2',temp];
      if (!await extract(ff,args,temp,15000)) return {ok:false,error:'FFMPEG_FAIL'};
      await fs.rename(temp,out);
      state.index[key] = {src,out,w,q:2,at:Date.now()};
      changed(state);
      return {ok:true,file:out,fileUrl:pathToFileURL(out).href,cached:false};
    } finally { await fs.rm(temp,{force:true}).catch(() => {}); }
  }

  async function get(dir, req) {
    const src = path.normalize(String(req?.src || ''));
    const st = await fs.stat(src).catch(() => null);
    if (!st?.isFile()) return {ok:false,error:'NO_SRC'};
    const w = Math.max(80, Math.min(1280, Number(req.width) || 960));
    const key = createHash('md5').update(src+'|'+st.size+'|'+Math.floor(st.mtimeMs)+'|'+w+'|q2').digest('hex');
    const job = path.join(dir,key);
    if (quitting) return {ok:false,error:'QUITTING'};
    if (!jobs.has(job)) jobs.set(job,generate(dir,src,w,key).finally(() => jobs.delete(job)));
    return jobs.get(job);
  }
  async function manifest(dir, req) {
    const state = await stateFor(dir);
    const minW = Number(req?.minWidth) || 0;
    const maxQ = Number(req?.maxQ) || 0;
    const entries = Object.values(state.index).filter(it => {
      if (minW && (Number(it?.w) || 0) < minW) return false;
      if (maxQ && (Number(it?.q) || 99) > maxQ) return false;
      return true;
    });
    const items = await mapLimit(entries,16, async ({src,out}) => await nonempty(out) ? {src,out} : null);
    return items.filter(Boolean);
  }
  async function prune(dir) {
    const names = (await fs.readdir(dir).catch(() => [])).filter(f => /^[a-f0-9]{32}\.jpg$/.test(f));
    const stats = (await mapLimit(names,16, async name => {
      const stat = await fs.stat(path.join(dir,name)).catch(() => null);
      return stat && {name, size:stat.size, time:stat.mtimeMs};
    })).filter(Boolean);
    if (stats.length < 1500 && stats.reduce((sum,f) => sum+f.size,0) < 400*1024*1024) return;
    const state = await stateFor(dir);
    for (const f of stats.sort((a,b) => a.time-b.time).slice(0,Math.floor(stats.length/4))) {
      const key = f.name.slice(0,-4);
      if (jobs.has(path.join(dir,key))) continue;
      await fs.unlink(path.join(dir,f.name));
      delete state.index[key];
      changed(state);
    }
  }
  return {get,manifest,prune};
}
module.exports = {thumbnailCache,extract,nonempty};

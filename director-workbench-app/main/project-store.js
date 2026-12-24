/*
 * 导演工作台 · Director Workbench (DWB)
 * Copyright (c) 2026 二次元bug
 * Repository: https://github.com/Jackiepph/director-workbench
 * License: PolyForm-Noncommercial-1.0.0 (Non-Commercial Open Source)
 */
'use strict';
const fs = require('node:fs/promises');
const path = require('node:path');
const {atomicWrite, optional, readJson} = require('./store-files');
const {legacySnapshot, hydrate} = require('./card-migration');

const archive = dir => path.join(dir, '.dw_cards.json');
const journal = dir => path.join(dir, '.dw_patches');
const summaryFile = dir => path.join(dir, '.dw_summary.json');
const pendingViews = dir => path.join(dir,'.dw_pending_views');
const shotFile = dir => path.join(dir, '03_shotlist', '分镜头脚本.json');
const json = value => JSON.stringify(value, null, 2);
const recordNames = dir => optional(()=>fs.readdir(journal(dir)), []).then(names=>
  names.filter(name=>/^\d+\.json$/.test(name)).sort((a,b)=>parseInt(a)-parseInt(b)));

function stateFrom(data) {
  const {cards=[], groups={}, ...meta} = data;
  const state = {meta, groups:groups || {}, cards:new Map(), keysById:new Map(), covers:new Map(), stages:Object.create(null),
    rev:data.rev || 0, updatedAt:data.at || null};
  for (const entry of cards) {
    const key=state.cards.has(entry.id)?Symbol(entry.id):entry.id;
    changeCard(state,key,entry);
  }
  return state;
}

function count(state, entry, sign) {
  const stage = entry.stage || '未归类', card = entry.card || {};
  const stats = state.stages[stage] ||= {total:0, pending:0, stale:0};
  stats.total += sign;
  if (card.status === 'director_review') stats.pending += sign;
  if (card.stale?.length) stats.stale += sign;
  if (!stats.total) delete state.stages[stage];
}
function changeCard(state, key, entry) {
  const old = state.cards.get(key);
  if (old) count(state, old, -1);
  state.covers.delete(key);
  if (!entry) {
    if(!old)return;
    state.cards.delete(key);
    const keys=state.keysById.get(old.id);
    keys.delete(key);
    if(!keys.size)state.keysById.delete(old.id);
    return;
  }
  if(!old){
    if(!state.keysById.has(entry.id))state.keysById.set(entry.id,new Set());
    state.keysById.get(entry.id).add(key);
  }
  state.cards.set(key, entry);
  count(state, entry, 1);
  const c = entry.card || {};
  const cover = [c.coverFile,c.thumb,c.mediaUrl,c.localPath].find(v=>typeof v==='string' && v.length && v.length<2048 && !v.startsWith('data:'));
  if (cover) state.covers.set(key, cover);
}
function summary(state) {
  return {rev:state.rev, cardCount:state.cards.size, stages:state.stages,
    updatedAt:state.updatedAt, cover:state.covers.values().next().value || null};
}
function mergeGroups(groups, changes) {
  // Plain objects are partial updates. Arrays replace that board's order. Null removes a key.
  if(Array.isArray(groups)){
    const byId=new Map(groups.map(group=>[group.id,group]));
    for(const [id,patch] of Object.entries(changes)){
      if(patch===null)byId.delete(id);
      else byId.set(id,{...byId.get(id),...(Array.isArray(patch)?{order:patch}:patch),id});
    }
    return [...byId.values()];
  }
  const result = {...groups};
  for (const [key,value] of Object.entries(changes || {})) {
    if (['__proto__','prototype','constructor'].includes(key)) throw Error('无效的分组名');
    if(key==='shotlist' && value===null)result[key]=[];
    else if(key==='shotlist' && value && typeof value==='object' && !Array.isArray(value))result[key]=mergeGroups(result[key] || [],value);
    else if (value === null) delete result[key];
    else if (typeof value==='object' && !Array.isArray(value)) result[key]=mergeGroups(result[key],value);
    else result[key]=value;
  }
  if (result.shotlist && (!Array.isArray(result.shotlist) || result.shotlist.some(g=>!Array.isArray(g?.order)))) throw Error('分镜分组顺序无效');
  return result;
}
function normalizeOps(ops=[]) {
  if (!Array.isArray(ops)) throw Error('ops 必须为数组');
  const normalized=[];
  for (const operation of ops) {
    const type=operation?.op || operation?.type;
    if(type==='delete'){
      const ids=operation.ids ?? [operation.id];
      if(!Array.isArray(ids))throw Error('ids 必须为数组');
      for(const id of ids){
        if(typeof id!=='string' || !id)throw Error('缺少卡片 ID');
        normalized.push(operation.board?{id,board:operation.board}:{id});
      }
      continue;
    }
    if(type!=='upsert')throw Error('未知的卡片操作');
    let items=operation.items ?? operation.cards;
    let partial=false;
    if(items===undefined){
      const item=operation.item || operation.entry || operation.value;
      if(item)items=[item];
      else if(operation.card?.card)items=[operation.card];
      else{
        const {op,type,...fields}=operation;
        items=[{...fields,id:fields.id || fields.card?.id}];
        partial=true;
      }
    }
    if(!Array.isArray(items))throw Error('批量卡片必须为数组');
    for(const item of items){
      if(typeof item?.id!=='string' || !item.id || !item.card || typeof item.card!=='object' || Array.isArray(item.card))
        throw Error('无效的卡片');
      const change={id:item.id,entry:item};
      if(partial)change.partial=true;
      normalized.push(change);
    }
  }
  return normalized;
}
function applyRecord(state, record, groups=mergeGroups(state.groups,record.groups)) {
  let shots = Object.hasOwn(record.groups || {}, 'shotlist');
  for (const {id,entry,partial,board} of record.ops) {
    const keys=state.keysById.get(id);
    if(!entry){
      for(const key of keys || []){
        const old=state.cards.get(key);
        if(board && board!==old.board)continue;
        if(old.stage==='03')shots=true;
        changeCard(state,key,null);
      }
      continue;
    }
    // Old archives can contain the same id on multiple boards. Keep their insertion order.
    let key=keys?.values().next().value ?? id;
    if(keys?.size>1 && entry.board)key=[...keys].find(k=>state.cards.get(k).board===entry.board) ?? Symbol(id);
    const old=state.cards.get(key);
    if(old?.stage==='03' || entry.stage==='03')shots=true;
    changeCard(state,key,partial ? {...old,...entry,card:{...old?.card,...entry.card}} : entry);
  }
  state.groups=groups;
  state.rev=record.rev;
  state.updatedAt=record.at;
  return shots;
}
async function replay(dir, state, names=undefined) {
  for (const name of names || await recordNames(dir)) {
    if (parseInt(name)<=state.rev) continue;
    const records=await readJson(path.join(journal(dir),name));
    for (const record of records) {
      if(record.rev<=state.rev)continue;
      if(record.rev!==state.rev+1)throw Error('卡片补丁版本不连续');
      applyRecord(state,record);
    }
  }
  return state;
}
function snapshot(state) {
  return {...state.meta,rev:state.rev,at:state.updatedAt,cards:[...state.cards.values()],groups:state.groups};
}
// Read-only consumers (portfolio and asset library) also see committed patch batches.
async function readSnapshot(dir) {
  const file=archive(dir);
  for(let attempt=0;;attempt++){
    const before=await optional(()=>fs.stat(file,{bigint:true}),null);
    const data=await readJson(file,{});
    if(data.schema!==2)return data;
    try{
      const names=await recordNames(dir);
      const result=names.length?snapshot(await replay(dir,stateFrom(data),names)):data;
      const after=await optional(()=>fs.stat(file,{bigint:true}),null);
      if(before?.ino===after?.ino && before?.mtimeNs===after?.mtimeNs)return result;
    }catch(error){
      // A simultaneous full save replaces the base, then retires older patch files.
      const after=await optional(()=>fs.stat(file,{bigint:true}),null);
      if(before?.ino===after?.ino && before?.mtimeNs===after?.mtimeNs)throw error;
    }
    if(attempt===7)throw Error('项目正在连续保存，请稍后重试');
  }
}
async function projectViews(dir,state,shots) {
  if (shots && Array.isArray(state.groups.shotlist)) {
    const rows=[];
    for(const group of state.groups.shotlist)for(const id of group.order){
      let row;
      for(const key of state.keysById.get(id) || []){
        const entry=state.cards.get(key);
        if(entry.stage==='03')row=entry.card?.shotlist;
      }
      if(row)rows.push(row);
    }
    const file=shotFile(dir), text=json({rows});
    if(await optional(()=>fs.readFile(file,'utf8'),null)!==text)await atomicWrite(file,text);
  }
  await atomicWrite(summaryFile(dir),json(summary(state)));
}
function createProjectStore({directory, bases=()=>[], validate=async()=>{}, production=false, changed=()=>{}, debounce=12}) {
  const directories=new Map();
  function canonical(dir){
    const absolute=path.resolve(dir),key=process.platform==='win32'?absolute.toLowerCase():absolute;
    if(!directories.has(key))directories.set(key,absolute);
    return directories.get(key);
  }
  const queues=new Map(), cache=new Map(), pending=new Map();
  function serial(dir, work) {
    const next=(queues.get(dir)||Promise.resolve()).catch(()=>{}).then(work);
    queues.set(dir,next);
    next.finally(()=>{if(queues.get(dir)===next)queues.delete(dir);}).catch(()=>{});
    return next;
  }
  function run(project, work) {
    const dir=canonical(directory(project));
    return serial(dir,async()=>{await validate(project,dir);return work(dir);});
  }
  function remember(dir,state){
    cache.delete(dir);
    cache.set(dir,state);
    if(cache.size>8){
      for(const key of cache.keys()){
        if(key!==dir && !pending.has(key) && !queues.has(key))cache.delete(key);
        if(cache.size<=8)break;
      }
    }
  }
  async function repairViews(dir,state){
    if(await optional(()=>fs.stat(pendingViews(dir)),null) || (state.rev && (await readJson(summaryFile(dir)))?.rev!==state.rev)){
      await projectViews(dir,state,true);
      await fs.rm(pendingViews(dir),{force:true});
    }
  }
  async function loadState(dir) {
    if(cache.has(dir))return cache.get(dir);
    const primary=await readJson(archive(dir));
    const data=await legacySnapshot(primary,dir,bases());
    const state=await replay(dir,stateFrom(data));
    await repairViews(dir,state);
    remember(dir,state);
    return state;
  }
  async function commit(dir) {
    const batch=pending.get(dir);
    if(!batch)return;
    clearTimeout(batch.timer);
    batch.timer=null;
    const state=cache.get(dir);
    let committed=false;
    try {
      await atomicWrite(pendingViews(dir),String(state.rev));
      await atomicWrite(path.join(journal(dir),state.rev+'.json'),JSON.stringify(batch.records));
      committed=true;
      await projectViews(dir,state,batch.shots);
      await fs.rm(pendingViews(dir),{force:true});
      pending.delete(dir);
      changed(dir);
      for(const w of batch.waiters)w.resolve();
    } catch(error) {
      for(const w of batch.waiters)w.reject(error);
      batch.waiters=[];
      if(!committed){cache.delete(dir);pending.delete(dir);}
      throw error;
    }
  }
  async function fullSave(dir,data,rev) {
    const file=archive(dir);
    if(data.schema===2 && cache.get(dir)?.meta.schema!==2){
      const backup=path.join(dir,'.dw_cards.legacy.json');
      const existing=await optional(()=>fs.readFile(file,'utf8'),null);
      if(existing && JSON.parse(existing.replace(/^\uFEFF/, '')).schema!==2 && !await optional(()=>fs.stat(backup),null))await atomicWrite(backup,existing);
    }
    const saved={...data,at:data.at || Date.now(),rev};
    if(production && data.project)saved.project={...data.project,root:dir};
    const state=stateFrom(saved);
    if(production && data.project?.id){
      const marker=path.join(dir,'.dw_project.json'),meta=await readJson(marker,{});
      if(meta.projectId!==data.project.id)await atomicWrite(marker,json({...meta,projectId:data.project.id,status:meta.status||'已孵化',at:new Date().toISOString()}));
    }
    await atomicWrite(pendingViews(dir),String(rev));
    await atomicWrite(file,json(saved));
    cache.delete(dir);
    await projectViews(dir,state,true);
    await fs.rm(pendingViews(dir),{force:true});
    if(saved.schema===2)remember(dir,state);
    for(const name of await recordNames(dir))if(parseInt(name)<=rev)await fs.unlink(path.join(journal(dir),name));
    changed(dir);
    return {ok:true,path:file,count:saved.cards?.length || 0,rev};
  }
  async function cardsSave(data={}) {
    return run(data.project,async dir=>{
      await commit(dir);
      const rev=cache.get(dir)?.rev ?? (await readSnapshot(dir)).rev ?? 0;
      return fullSave(dir,data,rev+1);
    });
  }
  async function cardsPatch({project,ops,groups,expectedRev}) {
    const result=await run(project,async dir=>{
      let state=await loadState(dir);
      if(expectedRev!=null && expectedRev!==state.rev)return {ok:false,error:'REV_CONFLICT',rev:state.rev};
      const record={rev:state.rev+1,at:Date.now(),ops:normalizeOps(ops),groups};
      if(groups!=null && (typeof groups!=='object'||Array.isArray(groups)))throw Error('分组格式无效');
      const nextGroups=mergeGroups(state.groups,groups);
      if(state.meta.schema!==2){
        await fullSave(dir,{...snapshot(state),project,schema:2},state.rev);
        state=cache.get(dir);
      }
      const shots=applyRecord(state,record,nextGroups);
      const batch=pending.get(dir)||{records:[],waiters:[],shots:false};
      pending.set(dir,batch);
      batch.records.push(record);
      batch.shots ||= shots;
      const durable=new Promise((resolve,reject)=>batch.waiters.push({resolve,reject}));
      if(!batch.timer)batch.timer=setTimeout(()=>{batch.timer=null;serial(dir,()=>commit(dir)).catch(()=>{});},debounce);
      return {ok:true,rev:record.rev,count:state.cards.size,durable};
    });
    const {durable,...reply}=result;
    await durable;
    return reply;
  }
  function cardsLoad(project) {
    return run(project,async dir=>{
      await commit(dir);
      // Full loads also pick up external edits and preserve duplicate board entries in v1 archives.
      cache.delete(dir);
      const primary=await readJson(archive(dir));
      let data=await legacySnapshot(primary,dir,bases());
      if(data.schema===2){
        const state=await replay(dir,stateFrom(data));
        remember(dir,state);
        await repairViews(dir,state);
        data=structuredClone(snapshot(state));
      }
      const cards=await hydrate(data,dir,bases()[0] || path.dirname(dir));
      const delivery=await readJson(path.join(dir,'.dw_delivery.json')).catch(()=>null);
      return {ok:true,schema:data.schema===2?2:1,rev:data.rev||0,cards,groups:data.groups,dir,delivery,idea:data.idea};
    });
  }
  function projectSummary(project) {
    return run(project,async dir=>{
      await commit(dir);
      let value=await readJson(summaryFile(dir));
      if(!value || await optional(()=>fs.stat(pendingViews(dir)),null)){
        cache.delete(dir);
        const state=await loadState(dir);
        value=summary(state);
        if(state.rev || state.cards.size)await projectViews(dir,state,true);
      }
      return {ok:true,...value};
    });
  }
  async function flush() {
    do {
      await Promise.all([...queues.values()]);
      await Promise.all([...pending.keys()].map(dir=>serial(dir,()=>commit(dir))));
    } while(queues.size || pending.size);
  }
  return {cardsSave,cardsLoad,cardsPatch,projectSummary,flush,
    run:(project,work)=>run(project,async dir=>{await commit(dir);return work(dir);}),
    busy:()=>!!(queues.size || pending.size),
    forget:(raw,transition)=>{
      const dir=canonical(raw);
      return serial(dir,async()=>{await commit(dir);cache.delete(dir);return transition?.();});
    }};
}
module.exports={createProjectStore, readSnapshot};

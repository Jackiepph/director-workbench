/*
 * 导演工作台 · Director Workbench (DWB)
 * Copyright (c) 2026 二次元bug
 * Repository: https://github.com/Jackiepph/director-workbench
 * License: PolyForm-Noncommercial-1.0.0 (Non-Commercial Open Source)
 */
'use strict';
const fs = require('node:fs/promises');
const path = require('node:path');
const { atomicWrite, optional, readJson } = require('./store-files');
const { noLink, target } = require('./cloud-files');

const marker = '.dw_cloud_apply.json';
const metadata = new Set(['.dw_cards.json','.dw_project.json','.dw_remote_blobs.json','.dw_cloud_sync.json','.dw_summary.json']);
async function destination(dir, rel) {
  if (metadata.has(rel) || /^\.dw_patches\/\d+\.json$/.test(rel)) {
    await noLink(dir);
    if (rel.includes('/')) await noLink(path.join(dir,'.dw_patches'));
    const file = path.join(dir,rel);
    await noLink(file);
    return file;
  }
  return target(dir,rel);
}
// A durable intent is published only after every incoming file has passed verification.
// Renames consume staged files, so replay after an interrupted commit is idempotent.
async function finishPending(dir) {
  const file = path.join(dir,marker);
  await noLink(file);
  const plan = await readJson(file);
  if (!plan) return;
  await noLink(dir);
  if (!/^\.dw_cloud_pull_[\w-]{6}$/.test(plan.stage)) throw Error('同步事务目录无效');
  const stage = path.join(dir,plan.stage);
  if (!(await noLink(stage))?.isDirectory()) throw Error('同步事务文件缺失');
  for (const rel of plan.remove) {
    try {
      const dest = await destination(dir,rel);
      const st = await noLink(dest);
      if (st?.isFile()) await fs.unlink(dest);
    } catch (e) {
      // A parent directory may already have been replaced by its new file on replay.
      if (e.code !== 'ENOTDIR') throw e;
    }
  }
  if (plan.remove.length) {
    plan.remove = [];
    await atomicWrite(file, JSON.stringify(plan));
  }
  for (const rel of plan.write) {
    const src = await destination(stage,rel);
    if (!await noLink(src)) continue;
    const dest = await destination(dir,rel);
    const st = await noLink(dest);
    if (st?.isDirectory()) await removeEmptyTree(dest);
    await fs.mkdir(path.dirname(dest), {recursive:true});
    await fs.rename(src,dest);
  }
  await fs.unlink(file);
  await fs.rm(stage,{recursive:true,force:true});
}
async function removeEmptyTree(dir) {
  for (const entry of await fs.readdir(dir,{withFileTypes:true})) {
    if (!entry.isDirectory() || entry.isSymbolicLink()) throw Error('目标目录包含本地文件');
    await removeEmptyTree(path.join(dir,entry.name));
  }
  await fs.rmdir(dir);
}
async function install(dir,stage,remove,write) {
  const removed = new Set(remove);
  async function checkDirectory(rel) {
    for (const child of await fs.readdir(path.join(dir,rel),{withFileTypes:true})) {
      const name = rel + '/' + child.name;
      if (child.isDirectory() && !child.isSymbolicLink()) await checkDirectory(name);
      else if (child.isSymbolicLink() || !removed.has(name)) throw Error('目标目录包含本地文件 ' + name);
    }
  }
  for (const rel of write) {
    let current = '';
    for (const part of rel.split('/')) {
      current = current ? current + '/' + part : part;
      const st = await noLink(path.join(dir,current));
      if (!st) break;
      if (current === rel && st.isDirectory()) await checkDirectory(current);
      if (current !== rel && !st.isDirectory()) {
        if (!removed.has(current)) throw Error('本地文件占用了目标目录 ' + current);
        break;
      }
    }
  }
  await atomicWrite(path.join(dir,marker), JSON.stringify({stage:path.basename(stage),remove,write}));
  await finishPending(dir);
}
async function discardUncommitted(dir,stage) {
  const plan = await optional(()=>fs.readFile(path.join(dir,marker),'utf8'),null);
  if (!plan || JSON.parse(plan).stage !== path.basename(stage)) await fs.rm(stage,{recursive:true,force:true});
}
module.exports = { finishPending, install, discardUncommitted };

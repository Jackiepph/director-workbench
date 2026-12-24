/*
 * 导演工作台 · Director Workbench (DWB)
 * Copyright (c) 2026 二次元bug
 * Repository: https://github.com/Jackiepph/director-workbench
 * License: PolyForm-Noncommercial-1.0.0 (Non-Commercial Open Source)
 */
'use strict';
const fs = require('node:fs');
const path = require('node:path');
const crypto = require('node:crypto');
const { optional } = require('./store-files');
const fsp = fs.promises;
const excluded = name => /^(?:_cache|\.dw_patches|\.dw_pending_views|\.dw_summary\.json|\.dw_cards\.json|\.dw_project\.json|\.dw_remote_blobs\.json|\.dw_cloud_.*)$/i.test(name) || /\.(?:tmp|lock)$/i.test(name);
function component(s) {
  if (typeof s !== 'string' || !s || s === '.' || s === '..' || /[<>:"/\\|?*\x00-\x1f]/.test(s) ||
      /[. ]$/.test(s) || /^(?:con|prn|aux|nul|com[1-9]|lpt[1-9])(?:\.|$)/i.test(s)) throw Error('无效的文件名');
  return s;
}
function relative(rel) {
  if (typeof rel !== 'string' || rel.split('/').some(s => !component(s) || excluded(s))) throw Error('无效的项目文件路径');
  return rel;
}
async function noLink(file) {
  const stat = await optional(() => fsp.lstat(file), null);
  if (stat?.isSymbolicLink()) throw Error('项目路径包含符号链接 ' + file);
  return stat;
}
async function target(root, rel) {
  let file = root;
  await noLink(file);
  for (const part of relative(rel).split('/')) {
    file = path.join(file, part);
    await noLink(file);
  }
  return file;
}
async function inventory(root) {
  const files = [];
  async function walk(dir, prefix) {
    for (const entry of await fsp.readdir(dir, { withFileTypes: true })) {
      if (entry.isSymbolicLink() || excluded(entry.name)) continue;
      const rel = prefix + component(entry.name), file = path.join(dir, entry.name);
      if (entry.isDirectory()) await walk(file, rel + '/');
      else if (entry.isFile()) files.push(rel);
    }
  }
  await noLink(root);
  await walk(root, '');
  return files.sort();
}
async function hashFile(file) {
  const hash = crypto.createHash('sha256');
  let size = 0;
  for await (const bytes of fs.createReadStream(file)) { hash.update(bytes); size += bytes.length; }
  return { sha256: hash.digest('hex'), size };
}
module.exports = { inventory, hashFile, relative, component, noLink, target };

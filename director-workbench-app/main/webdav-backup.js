/*
 * 导演工作台 · Director Workbench (DWB)
 * Copyright (c) 2026 二次元bug
 * Repository: https://github.com/Jackiepph/director-workbench
 * License: PolyForm-Noncommercial-1.0.0 (Non-Commercial Open Source)
 */
'use strict';
const fs = require('node:fs');
const path = require('node:path');
const { randomUUID } = require('node:crypto');
const { inventory, component, target, noLink } = require('./cloud-files');
const { readSnapshot } = require('./project-store');
const { readJson, atomicWrite } = require('./store-files');
const { request, endpoint, collect } = require('./cloud-transport');
const { finishPending } = require('./cloud-pull-commit');

function davWriter(webdav, folder) {
  const base = endpoint(webdav.url);
  base.pathname = base.pathname.replace(/\/?$/, '/');
  const auth = Buffer.from((webdav.username || '') + ':' + (webdav.password || '')).toString('base64');
  const made = new Set();
  function urlFor(rel) { return new URL(rel.split('/').map(encodeURIComponent).join('/'), base); }
  async function send(method, rel, body, length) {
    const headers = { Authorization: 'Basic ' + auth, 'Content-Length': length };
    const res = await request(urlFor(rel), { method, headers, body, ca: webdav.caPem || undefined });
    await collect(res, 1024 * 1024);
    if (res.statusCode >= 200 && res.statusCode < 300) return;
    if (method === 'MKCOL' && res.statusCode === 405 && rel !== folder) return;
    throw Error('WebDAV ' + method + ' HTTP ' + res.statusCode);
  }
  async function put(rel, file, bytes) {
    const parts = (folder + '/' + rel).split('/');
    for (let i = 1; i < parts.length; i++) {
      const dir = parts.slice(0, i).join('/');
      if (!made.has(dir)) { await send('MKCOL', dir, undefined, 0); made.add(dir); }
    }
    const size = file ? (await fs.promises.stat(file)).size : bytes.length;
    await send('PUT', parts.join('/'), file ? fs.createReadStream(file) : bytes, size);
  }
  return { put, destination: urlFor(folder).href };
}
async function exportBackup({ projectDir, projectName = path.basename(projectDir), mode, webdav, localDir, vaultBundle }) {
  await noLink(projectDir);
  const root = await fs.promises.realpath(projectDir);
  await finishPending(root);
  const folder = component(projectName) + '_' + new Date().toISOString().replace(/[:.]/g, '-') + '_' + randomUUID().slice(0,8);
  if (vaultBundle && !(vaultBundle.version === 1 && ['kdfSalt','iv','authTag','ciphertext'].every(k => typeof vaultBundle[k] === 'string')))
    throw Error('需要已加密的保险库');
  const files = await inventory(root);
  const remote = await readJson(path.join(root, '.dw_remote_blobs.json'), {});
  const present = new Set(files);
  if (Object.keys(remote).some(rel => !present.has(rel))) throw Error('冷备前请先完整拉取项目媒体');
  const manifest = { version: 1, projectName, createdAt: Date.now(), snapshot: await readSnapshot(root),
    meta: await readJson(path.join(root,'.dw_project.json'), {}), files };
  if (vaultBundle) {
    const { version, kdfSalt, iv, authTag, ciphertext, meta } = vaultBundle;
    manifest.vault = { version, kdfSalt, iv, authTag, ciphertext, meta };
  }
  const bytes = Buffer.from(JSON.stringify(manifest));
  let destination;
  if (mode === 'localDir') {
    if (!localDir || !path.isAbsolute(localDir)) throw Error('请选择同步目录');
    // Resolve the nearest existing ancestor before creating anything (including junction targets).
    let parent = path.resolve(localDir);
    while (!fs.existsSync(parent)) {
      const next = path.dirname(parent);
      if (next === parent) throw Error('同步目录所在的磁盘不可用');
      parent = next;
    }
    const resolved = path.join(await fs.promises.realpath(parent), path.relative(parent, path.resolve(localDir)));
    const rel = path.relative(root, resolved);
    if (!rel || (!rel.startsWith('..' + path.sep) && rel !== '..' && !path.isAbsolute(rel))) throw Error('备份目录位于项目内');
    await fs.promises.mkdir(resolved, { recursive: true });
    destination = path.join(resolved, folder);
    const staging = await fs.promises.mkdtemp(path.join(resolved, '.dw_backup_'));
    try {
      for (const rel of files) {
        const dest = path.join(staging, 'files', rel);
        await fs.promises.mkdir(path.dirname(dest), { recursive: true });
        await fs.promises.copyFile(await target(root, rel), dest);
      }
      await atomicWrite(path.join(staging,'project.dwbackup.json'), bytes);
      await fs.promises.rename(staging, destination);
    } finally { await fs.promises.rm(staging, { recursive:true, force:true }); }
  } else if (mode === 'webdav') {
    const writer = davWriter(webdav, folder);
    for (const rel of files) await writer.put('files/' + rel, await target(root, rel));
    await writer.put('project.dwbackup.json', null, bytes);
    destination = writer.destination;
  } else throw Error('无效的备份目标');
  return { ok: true, destination, files: files.length };
}
module.exports = { exportBackup };

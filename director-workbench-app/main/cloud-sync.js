/*
 * 导演工作台 · Director Workbench (DWB)
 * Copyright (c) 2026 二次元bug
 * Repository: https://github.com/Jackiepph/director-workbench
 * License: PolyForm-Noncommercial-1.0.0 (Non-Commercial Open Source)
 */
'use strict';
const fs = require('node:fs');
const fsp = fs.promises;
const path = require('node:path');
const crypto = require('node:crypto');
const { Transform } = require('node:stream');
const { pipeline } = require('node:stream/promises');
const { finishPending, install, discardUncommitted } = require('./cloud-pull-commit');
const { inventory, hashFile, component, relative, noLink, target } = require('./cloud-files');
const { readSnapshot } = require('./project-store');
const { readJson, atomicWrite, optional } = require('./store-files');
const CHUNK = 4 * 1024 * 1024;
const STATE = '.dw_cloud_sync.json', REMOTE = '.dw_remote_blobs.json', META = '.dw_project.json', CARDS = '.dw_cards.json';
const save = (dir, name, data) => atomicWrite(path.join(dir, name), JSON.stringify(data));
const manifest = id => '/api/projects/' + encodeURIComponent(id) + '/manifest';
const digest = value => crypto.createHash('sha256').update(JSON.stringify(value)).digest('hex');

async function localState(dir) {
  await noLink(dir);
  await finishPending(dir);
  for (const file of [STATE, REMOTE, META, CARDS, '.dw_patches', '.dw_summary.json']) await noLink(path.join(dir, file));
  const patches = path.join(dir, '.dw_patches');
  for (const entry of await optional(() => fsp.readdir(patches), [])) await noLink(path.join(patches, entry));
  return { snapshot: await readSnapshot(dir), meta: await readJson(path.join(dir, META), {}),
    state: await readJson(path.join(dir, STATE), {}), remote: await readJson(path.join(dir, REMOTE), {}) };
}
async function scan(dir) {
  const files = new Map();
  for (const relPath of await inventory(dir)) files.set(relPath, { relPath, ...await hashFile(await target(dir, relPath)) });
  return files;
}
async function upload(client, file, info, progress, retry = true) {
  const { sessionId, uploadedChunks } = await client.call('POST', '/api/blobs/upload/init', { ...info, chunkSize: CHUNK });
  const route = '/api/blobs/upload/' + encodeURIComponent(sessionId);
  const skip = new Set(retry ? uploadedChunks : []);
  const handle = await fsp.open(file, 'r');
  try {
    for (let pos = 0, i = 0; pos < info.size; pos += CHUNK, i++) {
      const length = Math.min(CHUNK, info.size - pos);
      if (!skip.has(i)) {
        const part = Buffer.allocUnsafe(length);
        let read = 0;
        while (read < length) {
          const { bytesRead } = await handle.read(part, read, length - read, pos + read);
          if (!bytesRead) throw Error('文件在上传过程中发生变化');
          read += bytesRead;
        }
        await client.call('PUT', route + '/' + i, part);
      }
      progress(length);
    }
  } finally { await handle.close(); }
  try { await client.call('POST', route + '/complete'); }
  catch (e) {
    if (!skip.size || e.reply?.error !== 'HASH_MISMATCH') throw e;
    await upload(client, file, info, () => {}, false);
  }
}
function syncState(projectId, rev, snapshot, meta, files, client) {
  return { projectId, rev, serverUrl: client.getConfig().serverUrl, snapshotHash: digest(snapshot), metaHash: digest(meta), files };
}
function sameProject(state, id, client) {
  if (state.projectId && (state.projectId !== id || (state.serverUrl && state.serverUrl !== client.getConfig().serverUrl)))
    throw Error('本地目录已关联其他云项目');
}
async function pushProject({ client, projectDir, projectId, name, onProgress = () => {} }) {
  const { snapshot, meta, state, remote } = await localState(projectDir);
  projectId ||= state.projectId || meta.projectId || snapshot.project?.id || name || path.basename(projectDir);
  name ||= path.basename(projectDir);
  sameProject(state, projectId, client);
  onProgress({ stage: '扫描', detail: name, pct: 0 });
  const local = await scan(projectDir);
  const all = new Map(local);
  for (const [rel, entry] of Object.entries(remote)) if (!all.has(relative(rel))) all.set(rel, entry);
  const unique = new Map([...all.values()].map(f => [f.sha256, f]));
  const { missing } = await client.call('POST', '/api/blobs/check', { hashes: [...unique.keys()] });
  const total = missing.reduce((n, h) => n + unique.get(h).size, 0);
  let done = 0;
  for (const hash of missing) {
    const info = unique.get(hash);
    await upload(client, await target(projectDir, info.relPath), info, length => {
      done += length;
      onProgress({ stage: '上传', detail: info.relPath, pct: 100 * done / (total || 1) });
    });
  }
  const files = [...all.values()];
  const result = await client.call('PUT', manifest(projectId), {
    baseRev: state.rev ?? 0, name, meta: { ...meta, projectId }, snapshot, files, touchedStages: []
  });
  await save(projectDir, REMOTE, Object.fromEntries([...all].filter(([rel]) => !local.has(rel))));
  await save(projectDir, STATE, syncState(projectId, result.rev, snapshot, meta, files, client));
  onProgress({ stage: '完成', detail: name, pct: 100 });
  return { ...result, projectId, uploadedBlobs: missing.length };
}
async function download(client, file, hash, size) {
  if (!/^[a-f0-9]{64}$/.test(hash)) throw Error('无效的文件哈希');
  await fsp.mkdir(path.dirname(file), { recursive: true });
  const tmp = file + '.' + crypto.randomUUID() + '.tmp', sha = crypto.createHash('sha256');
  let n = 0;
  try {
    const response = await client.call('GET', '/api/blobs/' + hash, undefined, { stream: true });
    await pipeline(response, new Transform({ transform(chunk, enc, cb) {
      n += chunk.length;
      sha.update(chunk);
      cb(size != null && n > size ? Error('文件长度不符') : null, chunk);
    } }), fs.createWriteStream(tmp, { flags: 'wx' }));
    if ((size != null && n !== size) || sha.digest('hex') !== hash) throw Error('文件校验失败');
    await fsp.rename(tmp, file);
  } finally { await fsp.rm(tmp, { force: true }); }
}
async function ensureBlob({ client, projectDir, relPath, sha256 }) {
  await finishPending(projectDir);
  const state = await readJson(path.join(projectDir, STATE), {});
  sameProject(state, state.projectId, client);
  const file = await target(projectDir, relPath);
  await noLink(path.join(projectDir, REMOTE));
  const remote = await readJson(path.join(projectDir, REMOTE), {});
  const info = Object.hasOwn(remote, relPath) ? remote[relPath] : undefined;
  sha256 ||= info?.sha256;
  if (info && info.sha256 !== sha256) throw Error('远端文件已变更');
  const current = await optional(() => hashFile(file), null);
  if (current?.sha256 !== sha256 || !current) await download(client, file, sha256, info?.size);
  if (info) { delete remote[relPath]; await save(projectDir, REMOTE, remote); }
  return { ok: true, path: file, sha256 };
}
function validateFiles(files) {
  if (!Array.isArray(files)) throw Error('无效的文件清单');
  const names = new Set(), dirs = new Set();
  return files.map(f => {
    const relPath = relative(f.relPath ?? f.path), folded = relPath.toLowerCase();
    if (names.has(folded) || dirs.has(folded) || !/^[a-f0-9]{64}$/.test(f.sha256) || !Number.isSafeInteger(f.size) || f.size < 0)
      throw Error('无效的文件清单');
    names.add(folded);
    let parent = path.posix.dirname(folded);
    while (parent !== '.') {
      if (names.has(parent)) throw Error('文件路径冲突');
      dirs.add(parent); parent = path.posix.dirname(parent);
    }
    return { relPath, size: f.size, sha256: f.sha256 };
  });
}
async function pullProject({ client, projectsRoot, projectId, name, mode = 'full', onProgress = () => {} }) {
  if (!['full','lite'].includes(mode)) throw Error('无效的同步模式');
  const { project } = await client.call('GET', manifest(projectId));
  name = component(name || project.name || projectId);
  const dir = path.join(projectsRoot, name), files = validateFiles(project.files);
  await noLink(dir); await fsp.mkdir(dir, { recursive: true });
  const { state, snapshot, meta, remote } = await localState(dir);
  sameProject(state, projectId, client);
  if (meta.projectId && meta.projectId !== projectId && !state.projectId) throw Error('目录中已有其他项目');
  const local = await scan(dir);
  const previous = new Map((state.files || []).map(f => [f.relPath, f.sha256]));
  const expected = new Set(files.map(f => f.relPath));
  const modified = [...local.values()].filter(f => f.sha256 !== previous.get(f.relPath));
  const dirty = modified.length || [...previous.keys()].some(p => !local.has(p) && !Object.hasOwn(remote,p)) ||
    (Object.keys(snapshot).length && digest(snapshot) !== state.snapshotHash) || (Object.keys(meta).length && digest(meta) !== state.metaHash);
  const stage = await fsp.mkdtemp(path.join(dir, '.dw_cloud_pull_'));
  const pending = new Map(), writes = [], obsolete = new Set([...previous.keys()].filter(p => !expected.has(p)));
  let conflictBackup;
  try {
    for (const [i, info] of files.entries()) {
      const rel = info.relPath;
      try { await target(dir, rel); } catch (e) { if (e.code !== 'ENOTDIR') throw e; }
      if (local.get(rel)?.sha256 !== info.sha256) {
        if (mode === 'lite' && info.size > 512 * 1024 && /\.(mp4|mov|m4v|mkv|avi|webm|mp3|wav|aac|flac|ogg|m4a|png|jpe?g|gif|webp|tiff?|bmp|psd|exr|heic|avif|glb|gltf|fbx|bin)$/i.test(rel)) {
          pending.set(rel, info);
          if (local.has(rel)) obsolete.add(rel);
        } else {
          await download(client, path.join(stage,rel), info.sha256, info.size);
          writes.push(rel);
        }
      }
      onProgress({ stage: '拉取', detail: rel, pct: Math.round(100 * (i+1) / files.length) });
    }
    if (dirty) {
      const stamp = Date.now() + '_' + crypto.randomUUID().slice(0,8);
      const backup = '.dw_cloud_conflict_' + stamp;
      conflictBackup = path.join(dir, backup + '.json');
      for (const f of modified) {
        const dest = path.join(dir, backup, f.relPath);
        await fsp.mkdir(path.dirname(dest), { recursive: true });
        await fsp.copyFile(await target(dir, f.relPath), dest);
      }
      await save(dir, backup + '.json', { snapshot, meta, baseRev: state.rev ?? null, remoteRev: project.rev, files: modified });
    }
    // A pulled archive supersedes the committed local patch journal.
    const installed = { ...project.snapshot };
    if (installed.schema === 2) installed.rev = Math.max(installed.rev || 0, snapshot.rev || 0);
    await save(stage, CARDS, installed);
    const journal = path.join(dir,'.dw_patches');
    for (const n of await optional(() => fsp.readdir(journal), []))
      if (/^\d+\.json$/.test(n)) obsolete.add('.dw_patches/' + n);
    obsolete.add('.dw_summary.json');
    const marker = { ...project.meta, projectId };
    await save(stage, META, marker);
    await save(stage, REMOTE, Object.fromEntries(pending));
    await save(stage, STATE, syncState(projectId, project.rev, installed, marker, files, client));
    client.assertSession?.();
    await install(dir, stage, [...obsolete], [...writes, CARDS, META, REMOTE, STATE]);
    return { ok:true, projectDir: dir, name, projectId, rev: project.rev, downloadedFiles: writes.length, conflictBackup };
  } finally { await discardUncommitted(dir, stage); }
}
const queues = new Map();
function serial(dir, work) {
  const resolved = path.resolve(dir), key = process.platform === 'win32' ? resolved.toLowerCase() : resolved;
  const job = (queues.get(key) || Promise.resolve()).catch(() => {}).then(work);
  queues.set(key, job);
  return job.finally(() => { if (queues.get(key) === job) queues.delete(key); });
}
function pinned(args) { return { ...args, client: args.client.scoped?.() || args.client }; }
module.exports = {
  pushProject(args) {
    const opts = pinned(args);
    return serial(opts.projectDir, () => pushProject(opts));
  },
  async pullProject(args) {
    const opts = pinned(args);
    opts.name ||= (await opts.client.call('GET', manifest(opts.projectId))).project.name;
    return serial(path.join(opts.projectsRoot, component(opts.name)), () => pullProject(opts));
  },
  ensureBlob(args) {
    const opts = pinned(args);
    return serial(opts.projectDir, () => ensureBlob(opts));
  }
};

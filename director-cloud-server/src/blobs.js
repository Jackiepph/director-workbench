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
const { body, check, fail, sendFile } = require('./http');
const { atomic } = require('./store');
const validHash = hash => typeof hash === 'string' && /^[a-f0-9]{64}$/.test(hash);
function blobRoutes(dir, store) {
  const sessions = store.table('uploads');
  const blob = hash => path.join(dir, 'blobs', hash.slice(0, 2), hash);
  const parts = id => path.join(dir, 'uploads', id);
  const pending = new Set();
  async function route({ method, segments, user, req, res, data }) {
    const [, , action, id, index] = segments;
    if (method === 'POST' && action === 'check' && segments.length === 3) {
      check(Array.isArray(data.hashes) && data.hashes.every(validHash));
      const existing = [], missing = [];
      for (const hash of new Set(data.hashes)) (fs.existsSync(blob(hash)) ? existing : missing).push(hash);
      return { existing, missing };
    }
    if (method === 'GET' && validHash(action) && !id) {
      await sendFile(req, res, blob(action), 'application/octet-stream');
      return;
    }
    if (action !== 'upload' || segments.length > 5) fail(404, 'NOT_FOUND');
    if (method === 'POST' && id === 'init' && !index) {
      const { sha256, size, mime = '', chunkSize = 4194304 } = data;
      check(validHash(sha256) && Number.isSafeInteger(size) && size >= 0 &&
        Number.isSafeInteger(chunkSize) && chunkSize > 0 && chunkSize <= 16 * 1024 * 1024 &&
        Math.ceil(size / chunkSize) <= 100000 && typeof mime === 'string');
      let session = [...sessions.values()].find(s => s.userId === user.id && s.sha256 === sha256 && s.size === size && s.chunkSize === chunkSize);
      if (!session) {
        session = { id: crypto.randomUUID(), userId: user.id, sha256, size, mime, chunkSize };
        fs.mkdirSync(parts(session.id), { recursive: true });
        store.commit(['uploads', session.id, session]);
      }
      const uploadedChunks = fs.readdirSync(parts(session.id)).filter(n => /^\d+$/.test(n)).map(Number).sort((a,b) => a-b);
      return { sessionId: session.id, uploadedChunks };
    }
    const s = sessions.get(id);
    if (!s || s.userId !== user.id) fail(404, 'UPLOAD_NOT_FOUND');
    const count = Math.ceil(s.size / s.chunkSize);
    if (method === 'PUT' && /^(0|[1-9]\d*)$/.test(index)) {
      const i = Number(index);
      check(i < count, 'INVALID_CHUNK_INDEX');
      const expected = Math.min(s.chunkSize, s.size - i * s.chunkSize);
      const bytes = await body(req, expected);
      check(bytes.length === expected, 'INVALID_CHUNK_SIZE');
      if (!sessions.has(id) || pending.has(id)) fail(409, 'UPLOAD_BUSY');
      atomic(path.join(parts(id), index), bytes);
      return { chunkIndex: i, received: bytes.length };
    }
    if (method !== 'POST' || index !== 'complete') fail(404, 'NOT_FOUND');
    if (pending.has(id)) fail(409, 'UPLOAD_BUSY');
    pending.add(id);
    const dest = blob(s.sha256), tmp = path.join(parts(id), 'assembled.tmp');
    try {
      const hash = crypto.createHash('sha256');
      const output = await fs.promises.open(tmp, 'w', 0o600);
      try {
        for (let i = 0; i < count; i++) {
          const part = path.join(parts(id), String(i));
          if (!fs.existsSync(part)) fail(409, 'MISSING_CHUNK');
          for await (const bytes of fs.createReadStream(part)) {
            hash.update(bytes);
            await output.writeFile(bytes);
          }
        }
        await output.sync();
      } finally { await output.close(); }
      check(hash.digest('hex') === s.sha256, 'HASH_MISMATCH');
      fs.mkdirSync(path.dirname(dest), { recursive: true });
      fs.renameSync(tmp, dest);
      store.commit(['uploads', id, null]);
      fs.rmSync(parts(id), { recursive: true, force: true });
      return { sha256: s.sha256, size: s.size };
    } finally {
      fs.rmSync(tmp, { force: true });
      pending.delete(id);
    }
  }
  return route;
}
module.exports = { blobRoutes, validHash };

/*
 * 导演工作台 · Director Workbench (DWB)
 * Copyright (c) 2026 二次元bug
 * Repository: https://github.com/Jackiepph/director-workbench
 * License: PolyForm-Noncommercial-1.0.0 (Non-Commercial Open Source)
 */
'use strict';
const fs = require('node:fs');
const { pipeline } = require('node:stream/promises');

function fail(status, error, details) {
  throw Object.assign(Error(error), { status, details });
}
function check(condition, message = 'INVALID_INPUT') {
  if (!condition) fail(400, message);
}
function object(value) {
  return value !== null && typeof value === 'object' && !Array.isArray(value);
}
async function body(req, limit) {
  const parts = [];
  let size = 0;
  for await (const chunk of req.iterator({ destroyOnReturn: false })) {
    size += chunk.length;
    if (size > limit) { req.resume(); fail(413, 'BODY_TOO_LARGE'); }
    parts.push(chunk);
  }
  return Buffer.concat(parts, size);
}
async function json(req) {
  const raw = await body(req, 32 * 1024 * 1024);
  let data;
  try { data = JSON.parse(raw.toString()); } catch { fail(400, 'INVALID_JSON'); }
  check(object(data));
  return data;
}
async function sendFile(req, res, file, type) {
  const stat = await fs.promises.stat(file).catch(e => {
    if (e.code === 'ENOENT' || e.code === 'ENOTDIR') fail(404, 'FILE_NOT_FOUND');
    throw e;
  });
  if (!stat.isFile()) fail(404, 'FILE_NOT_FOUND');
  const size = stat.size;
  let start = 0, end = size - 1;
  res.setHeader('Accept-Ranges', 'bytes');
  if (req.headers.range) {
    const m = /^bytes=(\d*)-(\d*)$/.exec(req.headers.range);
    if (m && (m[1] || m[2])) {
      start = m[1] ? Number(m[1]) : Math.max(0, size - Number(m[2]));
      end = m[1] && m[2] ? Math.min(end, Number(m[2])) : end;
    } else start = size;
    if (start >= size || end < start) {
      res.setHeader('Content-Range', 'bytes */' + size);
      fail(416, 'INVALID_RANGE');
    }
    res.statusCode = 206;
    res.setHeader('Content-Range', 'bytes ' + start + '-' + end + '/' + size);
  }
  res.setHeader('Content-Type', type);
  res.setHeader('Content-Length', end - start + 1);
  if (size) await pipeline(fs.createReadStream(file, { start, end }), res);
  else res.end();
}
module.exports = { body, json, object, check, fail, sendFile };

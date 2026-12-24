/*
 * 导演工作台 · Director Workbench (DWB)
 * Copyright (c) 2026 二次元bug
 * Repository: https://github.com/Jackiepph/director-workbench
 * License: PolyForm-Noncommercial-1.0.0 (Non-Commercial Open Source)
 */
'use strict';
const http = require('node:http');
const https = require('node:https');
const crypto = require('node:crypto');
const { pipeline } = require('node:stream/promises');
const transport = url => url.protocol === 'https:' ? https : http;

function endpoint(value) {
  const url = new URL(value);
  if (!['http:', 'https:'].includes(url.protocol) || url.username || url.password || url.search || url.hash) throw Error('无效的服务器地址');
  return url;
}
function request(url, { method = 'GET', headers = {}, body, ca, rejectUnauthorized } = {}) {
  return new Promise((resolve, reject) => {
    const opts = { method, headers, ca };
    if (rejectUnauthorized === false && url.protocol === 'https:') opts.rejectUnauthorized = false;
    const req = transport(url).request(url, opts, resolve);
    req.setTimeout(120000, () => req.destroy(Error('请求超时')));
    req.on('error', reject);
    if (body?.pipe) pipeline(body, req).catch(err => req.destroy(err));
    else req.end(body);
  });
}
async function collect(stream, limit = 64 * 1024 * 1024) {
  const chunks = [];
  let size = 0;
  for await (const chunk of stream) {
    size += chunk.length;
    if (size > limit) throw Error('响应内容过大');
    chunks.push(chunk);
  }
  return Buffer.concat(chunks, size);
}
// Only control messages travel upstream. RFC 6455 requires a fresh mask for each one.
function control(socket, opcode, payload) {
  const mask = crypto.randomBytes(4), frame = Buffer.alloc(6 + payload.length);
  frame[0] = 128 | opcode; frame[1] = 128 | payload.length;
  mask.copy(frame, 2);
  for (let i = 0; i < payload.length; i++) frame[6 + i] = payload[i] ^ mask[i % 4];
  socket.write(frame);
}
function websocket(url, ca, onEvent, onOpen, onClose, opts = {}) {
  const key = crypto.randomBytes(16).toString('base64');
  const expected = crypto.createHash('sha1').update(key + '258EAFA5-E914-47DA-95CA-C5AB0DC85B11').digest('base64');
  let socket, ended = false;
  function finish(status) {
    if (!ended) { ended = true; onClose(status); }
  }
  const reqOpts = { ca, headers: { Connection: 'Upgrade', Upgrade: 'websocket',
    'Sec-WebSocket-Version': '13', 'Sec-WebSocket-Key': key } };
  if (opts && opts.rejectUnauthorized === false && url.protocol === 'https:') reqOpts.rejectUnauthorized = false;
  const req = transport(url).request(url, reqOpts);
  req.setTimeout(15000, () => req.destroy(Error('WebSocket timeout')));
  req.once('error', () => finish());
  req.once('response', res => { res.resume(); finish(res.statusCode); });
  req.once('upgrade', (res, peer, head) => {
    socket = peer;
    socket.on('error', () => socket.destroy());
    socket.once('close', () => finish());
    if (ended || res.headers['sec-websocket-accept'] !== expected || res.headers.upgrade?.toLowerCase() !== 'websocket') {
      socket.destroy(); return;
    }
    socket.setTimeout(0);
    let buffer = Buffer.alloc(0), fragments = [], size = 0;
    function receive(chunk) {
      buffer = Buffer.concat([buffer, chunk]);
      while (buffer.length >= 2) {
        const first = buffer[0], opcode = first & 15, fin = !!(first & 128);
        let n = buffer[1], offset = 2;
        if (first & 112 || n & 128 || (opcode >= 8 && (!fin || n > 125))) return socket.destroy();
        if (n === 126) {
          if (buffer.length < 4) return;
          n = buffer.readUInt16BE(2); offset = 4;
        } else if (n === 127) {
          if (buffer.length < 10) return;
          n = Number(buffer.readBigUInt64BE(2)); offset = 10;
        }
        if (n > 64 * 1024 * 1024 || size + n > 64 * 1024 * 1024) return socket.destroy();
        if (buffer.length < offset + n) return;
        const part = buffer.subarray(offset, offset + n);
        buffer = buffer.subarray(offset + n);
        if (opcode === 8) { control(socket, 8, part); return socket.end(); }
        if (opcode === 9) { control(socket, 10, part); continue; }
        if (opcode === 10) continue;
        if ((opcode !== 1 && opcode !== 0) || (opcode === 0) !== !!fragments.length) return socket.destroy();
        fragments.push(part); size += n;
        if (fin) {
          let event;
          try { event = JSON.parse(Buffer.concat(fragments, size)); } catch { return socket.destroy(); }
          fragments = []; size = 0;
          onEvent(event);
        }
      }
    }
    socket.on('data', receive);
    onOpen();
    if (head.length) receive(head);
  });
  req.end();
  return () => { ended = true; req.destroy(); socket?.destroy(); };
}
module.exports = { request, endpoint, collect, websocket };

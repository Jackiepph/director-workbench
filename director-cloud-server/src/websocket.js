/*
 * 导演工作台 · Director Workbench (DWB)
 * Copyright (c) 2026 二次元bug
 * Repository: https://github.com/Jackiepph/director-workbench
 * License: PolyForm-Noncommercial-1.0.0 (Non-Commercial Open Source)
 */
'use strict';
const crypto = require('node:crypto');
const GUID = '258EAFA5-E914-47DA-95CA-C5AB0DC85B11';

function frame(opcode, data) {
  const n = data.length;
  const h = Buffer.alloc(n < 126 ? 2 : n <= 65535 ? 4 : 10);
  h[0] = 0x80 | opcode;
  h[1] = n < 126 ? n : n <= 65535 ? 126 : 127;
  if (h.length === 4) h.writeUInt16BE(n, 2);
  if (h.length === 10) h.writeBigUInt64BE(BigInt(n), 2);
  return Buffer.concat([h, data]);
}
function installWebSockets(server, authenticate) {
  const peers = new Map();
  server.on('upgrade', (req, socket, head) => {
    socket.on('error', () => socket.destroy());
    try {
      const url = new URL(req.url, 'http://localhost');
      const key = req.headers['sec-websocket-key'];
      if (url.pathname !== '/api/ws' || req.method !== 'GET' || req.headers.upgrade?.toLowerCase() !== 'websocket' ||
          req.headers['sec-websocket-version'] !== '13' || !/^[A-Za-z0-9+/]{22}==$/.test(key)) throw Error();
      const token = url.searchParams.get('token');
      authenticate(token);
      peers.set(socket, token);
      const accept = crypto.createHash('sha1').update(key + GUID).digest('base64');
      socket.write('HTTP/1.1 101 Switching Protocols\r\nUpgrade: websocket\r\nConnection: Upgrade\r\nSec-WebSocket-Accept: ' + accept + '\r\n\r\n');
    } catch (err) {
      socket.end('HTTP/1.1 ' + (err.status || 400) + ' Rejected\r\nConnection: close\r\nContent-Length: 0\r\n\r\n');
      return;
    }
    socket.once('close', () => peers.delete(socket));
    let buffer = Buffer.alloc(0), fragmented = false;
    function receive(chunk) {
      buffer = Buffer.concat([buffer, chunk]);
      while (buffer.length >= 2) {
        const first = buffer[0], opcode = first & 15, fin = !!(first & 128);
        let length = buffer[1] & 127, offset = 2;
        if (!(buffer[1] & 128) || first & 112 || ![0,1,2,8,9,10].includes(opcode) ||
            (opcode >= 8 && (!fin || length > 125))) return socket.destroy();
        if (length === 126) {
          if (buffer.length < 4) return;
          length = buffer.readUInt16BE(2); offset = 4;
        } else if (length === 127) {
          if (buffer.length < 10) return;
          length = Number(buffer.readBigUInt64BE(2)); offset = 10;
        }
        if (length > 1024 * 1024) return socket.destroy();
        if (buffer.length < offset + 4 + length) return;
        const mask = buffer.subarray(offset, offset + 4);
        const payload = buffer.subarray(offset + 4, offset + 4 + length);
        buffer = buffer.subarray(offset + 4 + length);
        if (opcode < 8) {
          if ((opcode === 0) !== fragmented) return socket.destroy();
          fragmented = !fin;
        }
        if (opcode === 8 || opcode === 9) {
          for (let i = 0; i < length; i++) payload[i] ^= mask[i % 4];
          if (opcode === 8) return socket.end(frame(8, payload));
          socket.write(frame(10, payload));
        }
      }
    }
    socket.on('data', receive);
    if (head.length) receive(head);
  });
  function visit(callback) {
    for (const [socket, token] of peers) {
      try { callback(socket, authenticate(token)); } catch { socket.destroy(); }
    }
  }
  const heartbeat = setInterval(() => visit(socket => socket.write(frame(9, Buffer.alloc(0)))), 30000);
  heartbeat.unref();
  return {
    emit(event, allowed) {
      const bytes = frame(1, Buffer.from(JSON.stringify(event)));
      visit((socket, user) => {
        if (socket.writableLength > 32 * 1024 * 1024) socket.destroy();
        else if (allowed(user)) socket.write(bytes);
      });
    },
    close() {
      clearInterval(heartbeat);
      for (const socket of peers.keys()) socket.destroy();
    }
  };
}
module.exports = { installWebSockets };

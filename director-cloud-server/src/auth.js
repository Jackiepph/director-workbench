/*
 * 导演工作台 · Director Workbench (DWB)
 * Copyright (c) 2026 二次元bug
 * Repository: https://github.com/Jackiepph/director-workbench
 * License: PolyForm-Noncommercial-1.0.0 (Non-Commercial Open Source)
 */
'use strict';
const crypto = require('node:crypto');
const fs = require('node:fs');
const path = require('node:path');
const { fail, check } = require('./http');
const { atomic } = require('./store');

function passwordFields(password) {
  check(typeof password === 'string' && password.length > 0 && password.length <= 1024, 'INVALID_PASSWORD');
  const salt = crypto.randomBytes(16).toString('hex');
  return { salt, passwordHash: crypto.scryptSync(password, salt, 32).toString('hex'), epoch: crypto.randomUUID() };
}
function publicUser({ id, username, displayName, role, disabled }) {
  return { id, username, displayName, role, disabled };
}
function createAuth(dir, secret, users) {
  if (!secret) {
    const file = path.join(dir, '.jwt_secret');
    if (!fs.existsSync(file)) atomic(file, crypto.randomBytes(48).toString('hex'));
    secret = fs.readFileSync(file);
  }
  const sign = data => crypto.createHmac('sha256', secret).update(data).digest();
  const encode = data => Buffer.from(JSON.stringify(data)).toString('base64url');
  const header = encode({ alg: 'HS256', typ: 'JWT' });
  function token(user) {
    const iat = Math.floor(Date.now() / 1000);
    const data = header + '.' + encode({ sub: user.id, epoch: user.epoch, iat, exp: iat + 30 * 86400 });
    return data + '.' + sign(data).toString('base64url');
  }
  function authenticate(jwt) {
    const [head, payload, mac, extra] = String(jwt || '').split('.');
    if (extra !== undefined || head !== header || !payload || !mac) fail(401, 'UNAUTHORIZED');
    const expected = sign(head + '.' + payload), actual = Buffer.from(mac, 'base64url');
    if (actual.length !== expected.length || !crypto.timingSafeEqual(actual, expected)) fail(401, 'UNAUTHORIZED');
    const claims = JSON.parse(Buffer.from(payload, 'base64url'));
    const user = users.get(claims.sub);
    if (!user || claims.exp <= Date.now() / 1000 || claims.epoch !== user.epoch) fail(401, 'UNAUTHORIZED');
    if (user.disabled) fail(403, 'USER_DISABLED');
    return user;
  }
  function verify(username, password) {
    check(typeof password === 'string' && password.length <= 1024);
    const user = [...users.values()].find(u => u.username === username);
    const hash = crypto.scryptSync(password, user?.salt || 'unknown-account', 32);
    if (!user || !crypto.timingSafeEqual(hash, Buffer.from(user.passwordHash, 'hex'))) fail(401, 'BAD_CREDENTIALS');
    if (user.disabled) fail(403, 'USER_DISABLED');
    return user;
  }
  return { authenticate, token, verify };
}
module.exports = { createAuth, passwordFields, publicUser };

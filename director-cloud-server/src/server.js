/*
 * 导演工作台 · Director Workbench (DWB)
 * Copyright (c) 2026 二次元bug
 * Repository: https://github.com/Jackiepph/director-workbench
 * License: PolyForm-Noncommercial-1.0.0 (Non-Commercial Open Source)
 */
'use strict';
const http = require('node:http');
const crypto = require('node:crypto');
const fs = require('node:fs');
const path = require('node:path');
const { openStore } = require('./store');
const { createAuth, passwordFields, publicUser } = require('./auth');
const { check, json, fail, object, sendFile } = require('./http');
const { installWebSockets } = require('./websocket');
const { blobRoutes, validHash } = require('./blobs');
const { projectRoute, stageKey } = require('./projects');

const mime = { '.html':'text/html; charset=utf-8', '.css':'text/css', '.js':'text/javascript',
  '.json':'application/json', '.webmanifest':'application/manifest+json', '.svg':'image/svg+xml',
  '.png':'image/png', '.jpg':'image/jpeg', '.ico':'image/x-icon', '.woff2':'font/woff2' };
const statuses = ['unread','imported','archived'];
function createCloudServer({ dataDir = process.env.DATA_DIR || path.join(__dirname, '../data'),
  mobileDir = process.env.MOBILE_DIR || path.join(__dirname, '../public/mobile'), jwtSecret = process.env.JWT_SECRET } = {}) {
  const store = openStore(dataDir), users = store.table('users'), permissions = store.table('permissions');
  const auth = createAuth(dataDir, jwtSecret, users);
  const blobs = blobRoutes(dataDir, store);
  const server = http.createServer(handle);
  const ws = installWebSockets(server, auth.authenticate);
  const who = user => ({ user: publicUser(user), permissions: permissions.get(user.id) || {} });
  function createUser(data, role) {
    const { username, displayName = username } = data;
    check(typeof username === 'string' && username.trim() && username.length <= 200 && typeof displayName === 'string');
    check(['member','admin'].includes(role));
    if ([...users.values()].some(u => u.username === username.trim())) fail(409, 'USERNAME_TAKEN');
    const user = { id: crypto.randomUUID(), username: username.trim(), displayName, role, disabled: false, ...passwordFields(data.password) };
    store.commit(['users', user.id, user]);
    return user;
  }
  function admin(method, s, data) {
    const [, , resource, id, projectId] = s;
    if (resource === 'users' && s.length === 3) {
      if (method === 'GET') return { users: [...users.values()].map(publicUser) };
      if (method === 'POST') return { user: publicUser(createUser(data, data.role || 'member')) };
    }
    const user = users.get(id);
    if (!user) fail(404, 'USER_NOT_FOUND');
    if (resource === 'users' && s.length === 4 && ['PATCH','DELETE'].includes(method)) {
      const updated = { ...user };
      for (const key of ['displayName','disabled','role']) if (Object.hasOwn(data, key)) updated[key] = data[key];
      check(typeof updated.disabled === 'boolean' && typeof updated.displayName === 'string' && ['admin','member'].includes(updated.role));
      if (method === 'DELETE' || updated.disabled || updated.role !== 'admin') {
        if (user.role === 'admin' && !user.disabled && ![...users.values()].some(u => u.id !== id && u.role === 'admin' && !u.disabled))
          fail(409, 'LAST_ACTIVE_ADMIN');
      }
      if (method === 'DELETE') {
        const ops = ['users','permissions','vaults'].map(t => [t, id, null]);
        for (const item of store.table('ideas').values()) if (item.userId === id) ops.push(['ideas', item.id, null]);
        store.commit(...ops);
        return {};
      }
      if (data.password !== undefined) Object.assign(updated, passwordFields(data.password));
      if (updated.disabled !== user.disabled) updated.epoch = crypto.randomUUID();
      store.commit(['users', id, updated]);
      return { user: publicUser(updated) };
    }
    if (resource === 'permissions') {
      if (method === 'GET' && s.length === 4) return { permissions: permissions.get(id) || {} };
      if (method === 'PUT' && s.length === 5) {
        check(object(data.stages));
        const stages = {};
        for (const [k, rule] of Object.entries(data.stages)) {
          check(stageKey(k) && ['none','view','edit'].includes(rule?.access) && typeof rule.canApprove === 'boolean');
          stages[k] = { access: rule.access, canApprove: rule.canApprove };
        }
        const updated = { ...permissions.get(id), [projectId]: stages };
        store.commit(['permissions', id, updated]);
        ws.emit({ type: 'permissions:updated', projectId, permissions: updated }, u => u.id === id);
        return { permissions: updated };
      }
    }
    fail(404, 'NOT_FOUND');
  }
  function inbox(method, s, data, user, query) {
    const ideas = store.table('ideas'), id = s[3], stamp = Date.now();
    if (s[2] !== 'inbox' || s.length > 4) fail(404, 'NOT_FOUND');
    if (method === 'GET' && !id) {
      const status = query.get('status') || 'all';
      check(status === 'all' || statuses.includes(status));
      return { items: [...ideas.values()].reverse().filter(i => i.userId === user.id && (status === 'all' || i.status === status))
        .sort((a,b) => b.createdAt - a.createdAt) };
    }
    if (method === 'POST' && !id) {
      const { title = '', body = '', source = 'mobile', tags = [], attachments = [] } = data;
      check([title, body, source].every(t => typeof t === 'string') && Array.isArray(tags) && tags.every(t => typeof t === 'string'));
      check(Array.isArray(attachments) && attachments.every(a => typeof a?.name === 'string' &&
        (validHash(a.sha256) || (typeof a.dataUrl === 'string' && a.dataUrl.startsWith('data:')))));
      const item = { id: crypto.randomUUID(), userId: user.id, title, body, source, tags, attachments,
        status: 'unread', createdAt: stamp, updatedAt: stamp };
      store.commit(['ideas', item.id, item]);
      ws.emit({ type: 'inbox:new', item }, u => u.id === user.id);
      return { item };
    }
    const existing = ideas.get(id);
    if (!existing || existing.userId !== user.id) fail(404, 'IDEA_NOT_FOUND');
    if (method === 'DELETE') { store.commit(['ideas', id, null]); return {}; }
    if (method === 'PATCH') {
      const item = { ...existing, updatedAt: stamp };
      for (const k of ['status','title','body','tags','importedProjectId']) if (Object.hasOwn(data, k)) item[k] = data[k];
      check(statuses.includes(item.status) && typeof item.title === 'string' && typeof item.body === 'string' &&
        Array.isArray(item.tags) && item.tags.every(t => typeof t === 'string'));
      store.commit(['ideas', id, item]);
      return { item };
    }
    fail(404, 'NOT_FOUND');
  }
  async function dispatch(req, res) {
    const url = new URL(req.url, 'http://localhost'), method = req.method, pathname = url.pathname;
    if (method === 'GET' && pathname === '/') { res.writeHead(302, { Location: '/mobile/' }); res.end(); return; }
    if (method === 'GET' && (pathname === '/mobile' || pathname.startsWith('/mobile/'))) {
      if (pathname === '/mobile') { res.writeHead(302, { Location: '/mobile/' }); res.end(); return; }
      const rel = decodeURIComponent(pathname.slice(8)) || 'index.html';
      check(!/[\\:\0]/.test(rel) && rel.split('/').every(p => p && p !== '.' && p !== '..'));
      const root = await fs.promises.realpath(mobileDir);
      const target = await fs.promises.realpath(path.join(root, rel)).catch(() => fail(404, 'FILE_NOT_FOUND'));
      if (!target.startsWith(root + path.sep)) fail(403, 'FORBIDDEN');
      await sendFile(req, res, target, mime[path.extname(target)] || 'application/octet-stream');
      return;
    }
    if (method === 'GET' && pathname === '/api/health') return { version: '2.0.0', initialized: users.size > 0, time: Date.now() };
    if (method === 'POST' && ['/api/auth/setup-admin','/api/auth/login'].includes(pathname)) {
      const data = await json(req);
      let user;
      if (pathname.endsWith('setup-admin')) {
        if (users.size) fail(409, 'ALREADY_INITIALIZED');
        user = createUser(data, 'admin');
      } else user = auth.verify(data.username, data.password);
      return { token: auth.token(user), ...who(user) };
    }
    const token = /^Bearer (.+)$/i.exec(req.headers.authorization || '')?.[1];
    auth.authenticate(token);
    const segments = pathname.slice(1).split('/').map(decodeURIComponent);
    check(segments.every(p => p && !['__proto__','constructor','prototype'].includes(p) && !/[/\\\0]/.test(p)));
    if (segments[0] !== 'api') fail(404, 'NOT_FOUND');
    const resource = segments[1];
    const raw = method === 'PUT' && resource === 'blobs';
    const complete = method === 'POST' && resource === 'blobs' && segments[2] === 'upload' && segments[4] === 'complete';
    const data = !raw && ['POST','PATCH','PUT'].includes(method) && !complete ? await json(req) : {};
    const user = auth.authenticate(token); // Role or password may have changed while reading the body.
    if (method === 'GET' && pathname === '/api/auth/me') return who(user);
    if (resource === 'admin') {
      if (user.role !== 'admin') fail(403, 'ADMIN_REQUIRED');
      return admin(method, segments, data);
    }
    if (resource === 'ideas') return inbox(method, segments, data, user, url.searchParams);
    if (pathname === '/api/vault') {
      const vault = store.table('vaults').get(user.id) || null;
      if (method === 'GET') return { exists: !!vault, vault };
      if (method === 'PUT') {
        const { version, kdfSalt, iv, authTag, ciphertext, meta = {} } = data, updatedAt = Date.now();
        check(version === 1 && [kdfSalt, iv, authTag, ciphertext].every(v => typeof v === 'string' && v.length) && object(meta));
        store.commit(['vaults', user.id, { version, kdfSalt, iv, authTag, ciphertext, meta, updatedAt }]);
        return { updatedAt };
      }
    }
    if (resource === 'projects') return projectRoute({ store, ws, method, segments, user, data });
    if (resource === 'blobs') return blobs({ method, segments, user, req, res, data });
    fail(404, 'NOT_FOUND');
  }
  async function handle(req, res) {
    res.setHeader('Access-Control-Allow-Origin', '*');
    res.setHeader('Access-Control-Allow-Headers', 'Authorization, Content-Type, Range');
    res.setHeader('Access-Control-Allow-Methods', 'GET, POST, PATCH, PUT, DELETE, OPTIONS');
    res.setHeader('Access-Control-Expose-Headers', 'Content-Length, Content-Range, Accept-Ranges');
    res.setHeader('X-Content-Type-Options', 'nosniff');
    if (req.method === 'OPTIONS') { res.writeHead(204); res.end(); return; }
    try {
      const reply = await dispatch(req, res);
      if (reply !== undefined) {
        res.setHeader('Cache-Control', 'no-store');
        res.setHeader('Content-Type', 'application/json; charset=utf-8');
        res.end(JSON.stringify({ ok: true, ...reply }));
      }
    } catch (e) {
      if (res.headersSent || res.destroyed) { res.destroy(); return; }
      const status = e.status || (e instanceof URIError ? 400 : 500);
      if (status === 500) console.error('Cloud request failed:', e.message);
      res.writeHead(status, { 'Content-Type': 'application/json', 'Cache-Control': 'no-store' });
      res.end(JSON.stringify({ ok: false, error: e.status ? e.message : 'REQUEST_FAILED', ...e.details }));
    }
  }
  return { server, store, start(port = 8787, host = '0.0.0.0') {
    return new Promise((resolve, reject) => {
      server.once('error', reject);
      server.listen(port, host, () => { server.removeListener('error', reject); resolve(server.address()); });
    });
  }, stop() {
    ws.close();
    return new Promise(resolve => { server.close(resolve); server.closeAllConnections(); });
  } };
}
module.exports = { createCloudServer };
if (require.main === module) {
  const cloud = createCloudServer();
  cloud.start(Number(process.env.PORT || 8787), process.env.HOST || '0.0.0.0')
    .then(addr => console.log('Director Cloud listening on port', addr.port))
    .catch(err => { console.error(err.message); process.exitCode = 1; });
  for (const sig of ['SIGTERM','SIGINT']) process.once(sig, () => cloud.stop());
}

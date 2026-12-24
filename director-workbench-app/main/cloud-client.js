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
const { request, endpoint, collect, websocket } = require('./cloud-transport');
const defaults = { serverUrl: '', mode: 'local', provider: 'nas', allowInsecureTls: false,
  webdav: { provider: 'webdav', url: '', username: '', passwordEnc: '', localSyncDir: '' } };

function createCloudClient({ app, userData = app.getPath('userData'), safeStorage, onEvent = () => {} }) {
  const file = path.join(userData, 'cloud-config.json'), authFile = path.join(userData, 'cloud-session.json');
  function read(file, fallback) {
    try { return JSON.parse(fs.readFileSync(file, 'utf8')); } catch (e) { if (e.code === 'ENOENT') return fallback; throw e; }
  }
  function write(file, value) {
    fs.mkdirSync(userData, { recursive: true });
    const tmp = file + '.' + randomUUID() + '.tmp';
    try {
      fs.writeFileSync(tmp, JSON.stringify(value), { mode: 0o600, flag: 'wx' });
      fs.renameSync(tmp, file);
    } finally { fs.rmSync(tmp, { force: true }); }
  }
  function seal(value) {
    if (safeStorage?.isEncryptionAvailable() && safeStorage.getSelectedStorageBackend?.() !== 'basic_text')
      return 'os:' + safeStorage.encryptString(value).toString('base64');
    return 'file:' + Buffer.from(value).toString('base64');
  }
  function unseal(value) {
    if (!value) return '';
    const bytes = Buffer.from(value.slice(value.indexOf(':') + 1), 'base64');
    if (value.startsWith('os:')) return safeStorage.decryptString(bytes);
    if (value.startsWith('file:')) return bytes.toString();
    throw Error('无效的凭据文件');
  }
  const saved = read(file, {});
  let config = { ...defaults, ...saved, webdav: { ...defaults.webdav, ...saved.webdav } };
  let token = '', credentialError, disconnect, timer, generation = 0, identity = 0, delay = 500;
  const session = read(authFile, null);
  if (session?.serverUrl === config.serverUrl) {
    try { token = unseal(session.tokenEnc); }
    catch { credentialError = '无法读取系统凭据，请重新登录'; }
  }
  function close() {
    generation++;
    clearTimeout(timer);
    disconnect?.();
    disconnect = null;
  }
  function connect() {
    close();
    if (!token) return;
    const seq = generation, url = new URL('/api/ws', config.serverUrl);
    url.searchParams.set('token', token);
    onEvent({ type: 'ws:state', state: 'connecting' });
    disconnect = websocket(url, config.caPem || undefined, evt => {
      if (generation === seq) onEvent(evt);
    }, () => {
      delay = 500;
      onEvent({ type: 'ws:state', state: 'connected' });
    }, status => {
      if (seq !== generation) return;
      onEvent({ type: 'ws:state', state: 'disconnected' });
      if (status === 401 || status === 403) return;
      timer = setTimeout(connect, delay);
      timer.unref();
      delay = Math.min(30000, delay * 2);
    }, { rejectUnauthorized: !config.allowInsecureTls });
  }
  function logout() {
    fs.rmSync(authFile, { force: true });
    identity++;
    token = '';
    credentialError = null;
    close();
    onEvent({ type: 'ws:state', state: 'disconnected' });
    return { ok: true };
  }
  function getConfig() {
    const { passwordEnc, ...webdav } = config.webdav;
    return { ...config, webdav: { ...webdav, hasPassword: !!passwordEnc } };
  }
  function setConfig(update) {
    const next = { ...config, webdav: { ...config.webdav } };
    if (update.serverUrl !== undefined) next.serverUrl = update.serverUrl ? endpoint(update.serverUrl).origin : '';
    if (update.caPem !== undefined) next.caPem = String(update.caPem);
    if (update.provider !== undefined) next.provider = String(update.provider || 'nas');
    if (update.allowInsecureTls !== undefined) next.allowInsecureTls = !!update.allowInsecureTls;
    if (update.mode !== undefined) {
      if (!['cloud','local'].includes(update.mode)) throw Error('无效的模式');
      next.mode = update.mode;
    }
    if (update.webdav) {
      for (const k of ['provider','url','username','localSyncDir']) if (update.webdav[k] !== undefined) next.webdav[k] = String(update.webdav[k]);
      if (next.webdav.url) endpoint(next.webdav.url);
      if (next.webdav.url !== config.webdav.url || next.webdav.username !== config.webdav.username) next.webdav.passwordEnc = '';
      if (update.webdav.password) next.webdav.passwordEnc = seal(update.webdav.password);
    }
    if (next.serverUrl !== config.serverUrl || next.caPem !== config.caPem) logout();
    write(file, next); config = next;
    return getConfig();
  }
  async function call(method, route, data, { stream = false, anonymous = false, serverUrl } = {}) {
    const base = serverUrl ? endpoint(serverUrl).origin : config.serverUrl;
    const url = new URL(route, base);
    if (url.origin !== base || !url.pathname.startsWith('/api/')) throw Error('无效的 API 路径');
    const headers = {};
    if (!anonymous && token && base === config.serverUrl) headers.Authorization = 'Bearer ' + token;
    let body;
    if (data !== undefined) {
      const binary = Buffer.isBuffer(data);
      body = binary ? data : Buffer.from(JSON.stringify(data));
      headers['Content-Type'] = binary ? 'application/octet-stream' : 'application/json';
      headers['Content-Length'] = body.length;
    }
    const res = await request(url, { method, headers, body, ca: config.caPem || undefined, rejectUnauthorized: !config.allowInsecureTls });
    if (stream && res.statusCode === 200) return res;
    const bytes = await collect(res);
    let reply;
    try { reply = JSON.parse(bytes); } catch { throw Error('HTTP ' + res.statusCode + ' 返回非 JSON 响应'); }
    if (res.statusCode >= 300 || !reply.ok) throw Object.assign(Error(reply.error || 'HTTP ' + res.statusCode), { status: res.statusCode, reply });
    return reply;
  }
  async function login(data, setup = false) {
    if (data.serverUrl) setConfig({ serverUrl: data.serverUrl });
    const serverUrl = config.serverUrl, seq = identity;
    const { username, displayName, password } = data;
    const reply = await call('POST', '/api/auth/' + (setup ? 'setup-admin' : 'login'), { username, displayName, password }, { anonymous: true });
    if (config.serverUrl !== serverUrl || identity !== seq) throw Error('登录会话已更改，请重试');
    const { token: issued, ...result } = reply;
    write(authFile, { serverUrl, tokenEnc: seal(issued) });
    token = issued;
    credentialError = null;
    identity++;
    connect();
    return result;
  }
  function sessionInfo() {
    if (credentialError) throw Error(credentialError);
    return token ? call('GET', '/api/auth/me') : { ok: true, user: null, permissions: {} };
  }
  function scoped() {
    const initial = identity;
    function assertSession() {
      if (initial !== identity) throw Error('同步期间云端会话已变更');
    }
    return { getConfig, assertSession, async call(...args) {
      assertSession();
      const result = await call(...args);
      if (initial !== identity) result?.destroy?.();
      assertSession();
      return result;
    } };
  }
  if (token) connect();
  return { getConfig, setConfig, login, logout, close, call, scoped, session: sessionInfo,
    getWebdav: () => ({ ...config.webdav, password: unseal(config.webdav.passwordEnc) }) };
}
module.exports = { createCloudClient };

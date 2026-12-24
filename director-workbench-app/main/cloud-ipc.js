/*
 * 导演工作台 · Director Workbench (DWB)
 * Copyright (c) 2026 二次元bug
 * Repository: https://github.com/Jackiepph/director-workbench
 * License: PolyForm-Noncommercial-1.0.0 (Non-Commercial Open Source)
 */
'use strict';
const path = require('node:path');
const fs = require('node:fs/promises');
const { pathToFileURL } = require('node:url');
const { createCloudClient } = require('./cloud-client');
const { pushProject, pullProject, ensureBlob } = require('./cloud-sync');
const { component, target } = require('./cloud-files');
const { encryptVault, decryptVault } = require('./cloud-vault');
const { exportBackup } = require('./webdav-backup');
const { readJson, optional } = require('./store-files');

function registerCloud({ ipcMain, app, safeStorage, windows, resolveProjectsBase, store }) {
  const editor = pathToFileURL(path.join(__dirname, '../renderer/index.html')).href;
  function emit(event) {
    const web = windows.main?.webContents;
    if (web && !web.isDestroyed() && (!web.getURL || web.getURL().split(/[?#]/)[0] === editor)) web.send('dw:cloud-event', event);
  }
  let client;
  const get = () => client ||= createCloudClient({ app, safeStorage, onEvent: emit });
  app.whenReady().then(get);
  app.on('before-quit', () => client?.close());
  const enc = v => encodeURIComponent(v);
  function handle(name, action) {
    ipcMain.handle('dw:cloud-' + name, async (event, ...args) => {
      try {
        if (event.sender !== windows.main?.webContents || (event.senderFrame &&
          (event.senderFrame !== event.sender.mainFrame || event.senderFrame.url.split(/[?#]/)[0] !== editor))) throw Error('无权访问云工作台');
        return await action(get(), ...args);
      } catch (err) { return { ok: false, error: err.message, ...err.reply }; }
    });
  }
  const onProgress = p => emit({ type: 'sync:progress', ...p });
  function runLocal(data, work) {
    const name = component(data.name || data.project?.name);
    return store.run({ name }, dir => work(dir, name));
  }
  handle('config-get', c => ({ ok: true, config: c.getConfig() }));
  handle('config-set', (c, patch) => ({ ok: true, config: c.setConfig(patch) }));
  handle('health', (c, url) => c.call('GET','/api/health', undefined, { anonymous: true, serverUrl: url?.serverUrl || url }));
  handle('login', (c, data) => c.login(data));
  handle('setup-admin', (c, data) => c.login(data, true));
  handle('logout', c => c.logout());
  handle('session', c => c.session());
  handle('admin-users-list', c => c.call('GET','/api/admin/users'));
  handle('admin-user-create', (c, data) => c.call('POST','/api/admin/users', data));
  handle('admin-user-update', (c,id,patch) => c.call('PATCH','/api/admin/users/' + enc(id), patch));
  handle('admin-user-delete', (c,id) => c.call('DELETE','/api/admin/users/' + enc(id)));
  handle('admin-perm-get', (c,id) => c.call('GET','/api/admin/permissions/' + enc(id)));
  handle('admin-perm-set', (c,id,project,stages) => c.call('PUT','/api/admin/permissions/' + enc(id) + '/' + enc(project), { stages }));
  handle('inbox-list', (c,status = 'all') => c.call('GET','/api/ideas/inbox?status=' + enc(status.status || status)));
  handle('inbox-update', (c,id,patch) => c.call('PATCH','/api/ideas/inbox/' + enc(id), patch));
  handle('inbox-delete', (c,id) => c.call('DELETE','/api/ideas/inbox/' + enc(id)));
  handle('vault-upload', (c,{ payload, passphrase }) => c.call('PUT','/api/vault',encryptVault(payload,passphrase)));
  handle('vault-download', async (c,{ passphrase }) => {
    const { exists, vault } = await c.call('GET','/api/vault');
    return { ok: true, exists, payload: exists ? decryptVault(vault, passphrase) : null };
  });
  handle('projects-list', c => c.call('GET','/api/projects'));
  handle('project-push', (c,data) => runLocal(data,(projectDir,name) =>
    pushProject({ client: c, projectDir, projectId: data.projectId, name, onProgress })));
  handle('project-pull', async (c,{ projectId, name, mode }) => {
    const projectsRoot = resolveProjectsBase();
    if (!name) name = (await c.call('GET','/api/projects/' + enc(projectId) + '/manifest')).project.name;
    const dir = path.join(projectsRoot, component(name));
    return store.forget(dir, () => pullProject({ client: c, projectsRoot, projectId, name, mode, onProgress }));
  });
  handle('blob-ensure', (c,data) => runLocal(data, async projectDir => {
    const state = await readJson(path.join(projectDir,'.dw_cloud_sync.json'), {});
    const file = state.files?.find(f => f.relPath === data.relPath);
    if (!file || (data.sha256 && data.sha256 !== file.sha256)) throw Error('项目没有此版本的文件');
    return ensureBlob({ client: c, projectDir, relPath: file.relPath, sha256: file.sha256 });
  }));
  handle('backup-export', (c,data) => runLocal(data, async (projectDir,projectName) => {
    const mode = data.target || data.mode;
    const webdav = mode === 'webdav' ? c.getWebdav() : c.getConfig().webdav;
    const remote = await readJson(path.join(projectDir,'.dw_remote_blobs.json'), {});
    for (const relPath of Object.keys(remote)) {
      const file = await target(projectDir,relPath);
      if (!await optional(() => fs.stat(file), null)) await ensureBlob({ client:c, projectDir, relPath });
    }
    return exportBackup({ projectDir, projectName, mode, webdav,
      localDir: data.localDir || webdav.localSyncDir, vaultBundle: data.vaultBundle });
  }));
}
module.exports = { registerCloud };

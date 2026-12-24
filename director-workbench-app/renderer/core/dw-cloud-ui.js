/*
 * 导演工作台 · Director Workbench (DWB)
 * Copyright (c) 2026 二次元bug
 * Repository: https://github.com/Jackiepph/director-workbench
 * License: PolyForm-Noncommercial-1.0.0 (Non-Commercial Open Source)
 */
/* 导演工作台 V2 · 云端协作、灵感收件箱、加密保险库与权限控制前端 */
(function (root) {
  'use strict';
  if (root.DW_CLOUD_UI) return;

  const esc = (s) => String(s == null ? '' : s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const api = () => root.dwDesktop || null;
  const STAGES_LIST = () => (typeof STAGES !== 'undefined' && Array.isArray(STAGES)) ? STAGES : [
    { k: '00', n: '创意' }, { k: '01', n: '导演意图' }, { k: '02', n: '剧本' },
    { k: '03', n: '分镜头脚本' }, { k: '04', n: '资产' }, { k: '05', n: '故事板' },
    { k: '06', n: '镜头卡' }, { k: '07', n: '成片' }, { k: '08', n: '外部平台' }
  ];

  const state = {
    open: false,
    tab: 'auth',
    authMode: 'login', // 'login' | 'setup'
    inboxView: 'card', // 'list' | 'card'
    inboxFilter: 'all', // 'all' | 'unread' | 'imported'
    inboxActiveId: null, // currently opened/editing inbox item id
    config: { serverUrl: '', mode: 'local', provider: 'nas', allowInsecureTls: false, webdav: { provider: 'webdav', url: '', username: '', localSyncDir: '' } },
    health: null,
    session: null, // { user, permissions, online }
    inbox: [],
    inboxSel: new Set(),
    remoteProjects: [],
    users: [],
    permUserId: '',
    permProjectId: '',
    permMatrix: {},
    syncProgress: null,
    notice: null // { type: 'ok'|'err'|'info', text }
  };

  function setNotice(type, text) {
    state.notice = text ? { type, text } : null;
    renderModal();
  }

  function unreadCount() {
    return state.inbox.filter((x) => x.status === 'unread').length;
  }

  function currentProjectKey() {
    try {
      const P = typeof curProject === 'function' ? curProject() : null;
      return P ? (P.id || P.title || P.name || '') : '';
    } catch (_) { return ''; }
  }

  function getStagePermission(projectId, stageK) {
    const sess = state.session;
    if (!sess || !sess.user || sess.user.role === 'admin') {
      return { access: 'edit', canApprove: true };
    }
    const pMap = sess.permissions?.[projectId] || sess.permissions?.['*'] || null;
    const rule = pMap?.[stageK];
    if (!rule) return { access: 'none', canApprove: false };
    return { access: rule.access || 'none', canApprove: !!rule.canApprove };
  }

  function applyPermissionsToDOM() {
    try {
      const sess = state.session;
      const isMember = !!(sess && sess.user && sess.user.role !== 'admin');
      const stageK = typeof S !== 'undefined' ? S.stage : null;
      const projId = currentProjectKey();

      if (!isMember || !projId) {
        document.body.classList.remove('dw-perm-readonly', 'dw-perm-no-approve');
        document.querySelectorAll('.dw-stage-locked-perm').forEach((el) => el.classList.remove('dw-stage-locked-perm'));
        document.querySelector('.dw-perm-banner')?.remove();
        return;
      }

      // Mark stage nav buttons according to permissions
      document.querySelectorAll('[data-act="stage"][data-a], [data-stage]').forEach((el) => {
        const k = el.dataset.a || el.dataset.stage;
        if (!/^\d\d$/.test(String(k || ''))) return;
        const p = getStagePermission(projId, k);
        el.classList.toggle('dw-stage-locked-perm', p.access === 'none');
      });

      const cur = stageK ? getStagePermission(projId, stageK) : { access: 'edit', canApprove: true };
      document.body.classList.toggle('dw-perm-readonly', cur.access !== 'edit');
      document.body.classList.toggle('dw-perm-no-approve', !cur.canApprove);

      const center = document.querySelector('#app .center');
      let banner = center?.querySelector('.dw-perm-banner');
      if (center && (cur.access !== 'edit' || !cur.canApprove)) {
        const msg = cur.access === 'none'
          ? `当前账号对「${stageK} 环节」无访问权限，请联系管理员授权`
          : (cur.access === 'view' ? `当前环节为「只读批注」权限（不可编辑或上传）` : `当前账号无「导演终审定级」权限`);
        if (!banner) {
          banner = document.createElement('div');
          banner.className = 'dw-perm-banner';
          center.prepend(banner);
        }
        if (banner.textContent !== msg) banner.textContent = msg;
      } else {
        banner?.remove();
      }
    } catch (_) {}
  }

  const ONBOARD_KEY = 'dw_cloud_onboard_done_v1';

  async function setWorkMode(nextMode, opts) {
    const mode = nextMode === 'cloud' ? 'cloud' : 'local';
    const d = api();
    try { localStorage.setItem(ONBOARD_KEY, '1'); } catch (_) {}
    document.getElementById('dw_cloud_onboard')?.remove();
    state.config = { ...state.config, mode };
    if (d?.cloudConfigSet) {
      const r = await d.cloudConfigSet({ mode });
      if (r?.ok && r.config) state.config = r.config;
    }
    if (mode === 'local') {
      if (state.session && d?.cloudLogout) {
        try { await d.cloudLogout(); } catch (_) {}
      }
      state.session = null;
      state.inbox = [];
      updatePill();
      applyPermissionsToDOM();
      if (state.open) renderModal();
      try { typeof toast === 'function' && toast('已切换为「本地单机模式」（完全离线运行）', 'ok'); } catch (_) {}
    } else {
      await refreshSessionAndData();
      updatePill();
      if (!state.session && !opts?.silentOpen) {
        openModal('auth');
        setNotice('info', '已切换至云端模式，请确认服务器地址并登录或初始化管理员账户');
      } else {
        if (state.open) renderModal();
        try { typeof toast === 'function' && toast('已切换为「云端协作模式」', 'ok'); } catch (_) {}
      }
    }
  }

  function maybeShowOnboarding() {
    try {
      if (localStorage.getItem(ONBOARD_KEY)) return;
      if (state.session?.user || state.open) return;
      if (document.getElementById('dw_cloud_onboard')) return;
      const box = document.createElement('div');
      box.id = 'dw_cloud_onboard';
      box.setAttribute('role', 'region');
      box.setAttribute('aria-label', '首次使用工作模式引导');
      box.innerHTML = `
        <div class="dw-ob-hd"><b>选择您的工作模式</b><button type="button" class="dw-ob-x" data-ob="dismiss" title="稍后再说">×</button></div>
        <p>导演工作台支持 <b>本地单机</b> 与 <b>NAS 云端协作</b>（含手机备忘录同步、跨电脑加密备份与团队权限）。可随时在顶栏或「协作 / 首选项」菜单中一键切换。</p>
        <div class="dw-ob-acts">
          <button type="button" class="btn sm pr" data-ob="cloud">开启云端协作配置</button>
          <button type="button" class="btn sm" data-ob="local">使用本地单机模式</button>
        </div>
      `;
      box.addEventListener('click', (e) => {
        const b = e.target.closest?.('[data-ob]');
        if (!b) return;
        const a = b.dataset.ob;
        if (a === 'cloud') setWorkMode('cloud');
        else if (a === 'local') setWorkMode('local');
        else { try { localStorage.setItem(ONBOARD_KEY, '1'); } catch (_) {} box.remove(); }
      });
      document.body.appendChild(box);
    } catch (_) {}
  }

  function updatePill() {
    const bar = document.getElementById('menubar');
    if (!bar) return;
    let wrap = document.getElementById('dw_cloud_wrap');
    if (!wrap) {
      wrap = document.createElement('span');
      wrap.id = 'dw_cloud_wrap';
      wrap.setAttribute('role', 'group');
      wrap.setAttribute('aria-label', '云端与本地模式切换');

      const pill = document.createElement('button');
      pill.id = 'dw_cloud_pill';
      pill.type = 'button';
      pill.title = '云端协作模式（点击打开云端同步与团队协作中心）';
      pill.onclick = () => {
        const isCloud = !!(state.session && state.session.user) || state.config.mode === 'cloud';
        if (isCloud) openModal();
        else setWorkMode('cloud');
      };

      const sw = document.createElement('button');
      sw.id = 'dw_cloud_mode_btn';
      sw.type = 'button';
      sw.title = '切换为本地单机模式（纯离线运行）';
      sw.onclick = (e) => {
        e.stopPropagation();
        const isCloud = !!(state.session && state.session.user) || state.config.mode === 'cloud';
        if (isCloud) setWorkMode('local');
        else { try { typeof toast === 'function' && toast('当前已是本地单机模式', 'ok'); } catch (_) {} }
      };

      wrap.appendChild(pill);
      wrap.appendChild(sw);
      const more = bar.querySelector('.mmore');
      if (more && more.parentNode === bar) more.after(wrap);
      else bar.appendChild(wrap);
    }
    const pill = document.getElementById('dw_cloud_pill');
    const sw = document.getElementById('dw_cloud_mode_btn');
    const online = !!(state.session && state.session.user);
    const isCloud = online || state.config.mode === 'cloud';
    const unread = unreadCount();
    pill.classList.toggle('online', online);
    pill.classList.toggle('active-cloud', isCloud);
    const cloudLabel = online ? esc(state.session.user.displayName || state.session.user.username) : '云端';
    pill.innerHTML = `<i class="dot"></i><span>${cloudLabel}</span>${unread ? `<span class="badge" title="未读手机灵感">${unread}</span>` : ''}`;
    if (sw) {
      sw.classList.toggle('active-local', !isCloud);
      sw.innerHTML = `<i class="dot-local"></i><span>本地</span>`;
    }
    root.DW_I18N?.apply?.(wrap);
  }

  async function refreshSessionAndData() {
    const d = api();
    if (!d || !d.cloudConfigGet) return;
    try {
      const cfg = await d.cloudConfigGet();
      if (cfg && cfg.ok && cfg.config) state.config = Object.assign({}, state.config, cfg.config);
      const sess = await d.cloudSession();
      if (sess && sess.ok && sess.user) {
        state.session = { user: sess.user, permissions: sess.permissions || {}, online: true };
        const ib = await d.cloudInboxList?.();
        if (ib && ib.ok) state.inbox = ib.items || [];
      } else {
        state.session = null;
      }
    } catch (_) {}
    updatePill();
    applyPermissionsToDOM();
    if (state.open) renderModal();
  }

  async function loadTabData(tab) {
    const d = api();
    if (!d) return;
    try {
      if (tab === 'inbox' && state.session) {
        const r = await d.cloudInboxList();
        if (r?.ok) state.inbox = r.items || [];
      } else if (tab === 'sync' && state.session) {
        const r = await d.cloudProjectsList();
        if (r?.ok) state.remoteProjects = r.projects || [];
      } else if (tab === 'admin' && state.session?.user?.role === 'admin') {
        const r = await d.cloudAdminUsersList();
        if (r?.ok) {
          state.users = r.users || [];
          if (!state.permUserId && state.users.length) {
            const nonAdmin = state.users.find((u) => u.role !== 'admin') || state.users[0];
            state.permUserId = nonAdmin.id;
          }
          if (state.permUserId) {
            const pr = await d.cloudAdminPermGet(state.permUserId);
            if (pr?.ok) state.permMatrix = pr.permissions || {};
          }
        }
        const prj = await d.cloudProjectsList();
        if (prj?.ok) state.remoteProjects = prj.projects || [];
        if (!state.permProjectId) {
          const localList = getLocalProjectNames();
          state.permProjectId = currentProjectKey() || state.remoteProjects[0]?.projectId || localList[0] || '*';
        }
      }
    } catch (e) {
      setNotice('err', '加载失败：' + (e.message || e));
    }
    updatePill();
    renderModal();
  }

  function getLocalProjectNames() {
    try {
      if (typeof IDEAS !== 'undefined' && IDEAS) {
        return Object.values(IDEAS).map((i) => i.title).filter(Boolean);
      }
    } catch (_) {}
    return [];
  }

  function collectVaultPayload() {
    const ls = {};
    for (let i = 0; i < localStorage.length; i++) {
      const k = localStorage.key(i);
      if (/^(dw_provider|dw_feature_models|dw_plib|dw_ws|dw_pref|dw_agent|dw_model)/i.test(k)) {
        ls[k] = localStorage.getItem(k);
      }
    }
    return {
      schema: 1,
      exportedAt: new Date().toISOString(),
      localStorage: ls
    };
  }

  function restoreVaultPayload(payload) {
    if (!payload || typeof payload !== 'object') throw new Error('保险库数据格式无效');
    const ls = payload.localStorage || {};
    let count = 0;
    for (const [k, v] of Object.entries(ls)) {
      if (typeof v === 'string') {
        localStorage.setItem(k, v);
        count++;
      }
    }
    return count;
  }

  async function importInboxItems(ids, incubate) {
    const d = api();
    if (!d) return;
    const targets = state.inbox.filter((x) => ids.includes(x.id));
    if (!targets.length) { setNotice('err', '请先勾选至少一条灵感'); return; }
    let okCount = 0;
    let lastTitle = '';
    for (const item of targets) {
      const baseTitle = (item.title || '手机灵感').replace(/[\\/:*?"<>|]/g, '_').slice(0, 40) || ('灵感_' + Date.now());
      const res = await d.createProject?.({ name: baseTitle });
      const createdName = res?.name || res?.title || baseTitle;
      lastTitle = createdName;
      if (incubate) {
        await d.writeProjectStatus?.({ name: createdName, status: '已孵化' });
      }
      if (typeof root.__DW2020_discover === 'function') await root.__DW2020_discover();
      const idea = typeof IDEAS !== 'undefined' ? Object.values(IDEAS).find((x) => x.title === createdName) : null;
      if (idea) {
        idea.logline = item.body ? String(item.body).slice(0, 120) : (idea.logline || '');
        idea.question = item.body || idea.question || '';
        if (Array.isArray(item.tags) && item.tags.length) idea.emotions = item.tags.slice(0, 6);
        const proj = typeof PROJECTS !== 'undefined' ? Object.values(PROJECTS).find((p) => p.ideaId === idea.id || p.title === createdName) : null;
        if (proj && typeof stageCards === 'function') {
          try {
            if (typeof root.loadProjectPreviewCards === 'function') await root.loadProjectPreviewCards(proj);
            const c0 = stageCards(proj, '00')[0];
            if (c0) {
              c0.body = item.body || c0.body || '';
              if (typeof root.saveCardSnapshot === 'function') await root.saveCardSnapshot(proj);
            }
          } catch (_) {
            /* 新建项目尚未打开进入工作区时允许跳过卡片快照写入，不阻塞孵化流程 */
          }
        }
      }
      await d.cloudInboxUpdate?.(item.id, { status: 'imported', importedProjectId: createdName });
      okCount++;
    }
    state.inboxSel.clear();
    await loadTabData('inbox');
    if (typeof root.render === 'function') root.render();
    setNotice('ok', `已成功导入 ${okCount} 条灵感${incubate ? '并孵化为项目' : '到创意库'}（最新：${lastTitle}）`);
  }

  const SERVER_PROVIDERS = [
    ['nas', '私有 NAS', 'https://your-nas.example.com:8443'],
    ['aliyun', '阿里云 ECS / 轻量应用服务器', 'https://your-aliyun.example.com:8443'],
    ['tencent', '腾讯云 CVM / 轻量服务器', 'https://your-tencent.example.com:8443'],
    ['cloudflare', 'Cloudflare Tunnel / 反向代理', 'https://director.yourdomain.com'],
    ['custom', '自定义私有服务器', 'http://192.168.1.20:8787']
  ];

  const BACKUP_PROVIDERS = [
    ['webdav', 'WebDAV（坚果云 / Alist / Nextcloud / NAS）', 'webdav', 'https://dav.example.com/director-backup/'],
    ['alipan', '阿里云盘（WebDAV / OpenList）', 'webdav', 'http://127.0.0.1:5244/dav/阿里云盘/导演工作台'],
    ['baidu', '百度网盘（本地同步目录）', 'dir', '例如 D:\\BaiduNetdiskSync\\导演工作台备份'],
    ['quark', '夸克网盘（本地同步目录）', 'dir', '例如 D:\\QuarkCloudDrive\\导演工作台备份'],
    ['onedrive', 'OneDrive / Google Drive（同步目录）', 'dir', '例如 C:\\Users\\你的用户名\\OneDrive\\导演工作台备份'],
    ['local', '自定义本地 / 移动硬盘归档目录', 'dir', '例如 E:\\DirectorBackup\\归档']
  ];

  function renderAuthTab() {
    const sess = state.session;
    const h = state.health;
    const prov = state.config.provider || 'nas';
    const provMeta = SERVER_PROVIDERS.find((p) => p[0] === prov) || SERVER_PROVIDERS[0];
    const isCertErr = !!(h && !h.ok && /cert|tls|ssl|expired|self.signed/i.test(String(h.error || '')));
    const healthHtml = h
      ? (h.ok
        ? `<div class="dw-cl-msg ok">服务器在线 · 版本 ${esc(h.version || '2.0')} · ${h.initialized ? '已初始化管理员，请直接登录' : '首次部署（请下方创建管理员账号与密码）'}</div>`
        : `<div class="dw-cl-msg err">连接失败：${esc(h.error || '无法连接服务器')}${isCertErr ? '<br><span style="opacity:.9">提示：若本机系统日期与证书不一致或使用自签/内网证书，请校对系统时间，或勾选上方「允许自签/跳过 TLS 校验」后重试。</span>' : ''}</div>`)
      : '';

    const showSetup = (h && h.ok && !h.initialized) ? true : (state.authMode === 'setup');
    const accountCard = !sess ? `
      <div class="dw-cl-card">
        <h4>
          <span>${showSetup ? '首次初始化管理员账号' : '账号登录'}</span>
          <span class="dw-cl-mode-seg" role="group">
            <button type="button" class="${!showSetup ? 'on' : ''}" data-cl="authModeLogin">已有账号登录</button>
            <button type="button" class="${showSetup ? 'on' : ''}" data-cl="authModeSetup">首次初始化管理员</button>
          </span>
        </h4>
        ${showSetup ? `
          <div class="dw-cl-msg" style="margin-bottom:10px">首次连接全新云端服务器时，请在此创建总导演管理员账号与密码（设置后手机端和桌面端均使用此账号登录）。</div>
          <div class="dw-cl-grid2">
            <div class="dw-cl-field"><label>管理员用户名</label><input id="cl_su_user" class="inp" value="admin"></div>
            <div class="dw-cl-field"><label>显示名称</label><input id="cl_su_name" class="inp" value="总导演"></div>
          </div>
          <div class="dw-cl-field"><label>管理员密码（至少 6 位）</label><input id="cl_su_pass" type="password" class="inp" placeholder="设置管理员密码"></div>
          <button type="button" class="btn pr" data-cl="setupAdmin">创建管理员并登录</button>
        ` : `
          <div class="dw-cl-grid2">
            <div class="dw-cl-field"><label>用户名</label><input id="cl_lg_user" class="inp" placeholder="输入用户名"></div>
            <div class="dw-cl-field"><label>密码</label><input id="cl_lg_pass" type="password" class="inp" placeholder="输入密码"></div>
          </div>
          <button type="button" class="btn pr" data-cl="login">登录服务器</button>
        `}
      </div>` : `
      <div class="dw-cl-card">
        <h4>当前已登录账号 <span class="chp ok">${sess.user.role === 'admin' ? '管理员' : '协作成员'}</span></h4>
        <div class="dw-cl-row" style="justify-content:space-between">
          <div><b>${esc(sess.user.displayName || sess.user.username)}</b> <span class="dim">(@${esc(sess.user.username)})</span></div>
          <button type="button" class="btn sm" data-cl="logout">退出登录</button>
        </div>
      </div>`;

    return `
      <div class="dw-cl-card">
        <h4>云端服务器配置</h4>
        <div class="dw-cl-grid2">
          <div class="dw-cl-field">
            <label>服务器类型 / 服务商</label>
            <select id="cl_srv_provider" class="inp">
              ${SERVER_PROVIDERS.map(([k, l]) => `<option value="${k}" ${prov === k ? 'selected' : ''}>${esc(l)}</option>`).join('')}
            </select>
          </div>
          <div class="dw-cl-field">
            <label>服务器地址</label>
            <input id="cl_srv_url" class="inp" value="${esc(state.config.serverUrl || '')}" placeholder="${esc(provMeta[2])}">
          </div>
        </div>
        <div class="dw-cl-row" style="justify-content:space-between;margin-top:4px;margin-bottom:${healthHtml ? '10px' : '0'}">
          <label style="display:inline-flex;align-items:center;gap:6px;font-size:12px;color:var(--tx2);cursor:pointer">
            <input id="cl_srv_insecure" type="checkbox" ${state.config.allowInsecureTls ? 'checked' : ''} style="width:auto">
            <span>允许自签 / 内网证书（跳过 TLS 校验）</span>
          </label>
          <div class="dw-cl-row">
            <button type="button" class="btn" data-cl="saveUrl">保存配置</button>
            <button type="button" class="btn pr" data-cl="testHealth">测试连通性</button>
          </div>
        </div>
        ${healthHtml}
      </div>
      ${accountCard}
    `;
  }

  function renderInboxTab() {
    if (!state.session) return `<div class="dw-cl-card">请先在「连接与登录」中登录云端服务器，即可接收手机伴侣端上传的创意灵感。</div>`;
    const allItems = state.inbox || [];

    // Detail / Edit view when an item is opened
    if (state.inboxActiveId) {
      const it = allItems.find((x) => x.id === state.inboxActiveId);
      if (!it) { state.inboxActiveId = null; }
      else {
        const atts = Array.isArray(it.attachments) ? it.attachments : [];
        const imgs = atts.filter((a) => a && typeof a.dataUrl === 'string' && a.dataUrl.startsWith('data:image/'));
        const galleryHtml = imgs.length ? `<div class="dw-cl-gallery">${imgs.map((a, idx) => `<a class="dw-cl-gimg" href="${esc(a.dataUrl)}" target="_blank" title="点击查看大图：${esc(a.name || ('图' + (idx + 1)))}"><img src="${esc(a.dataUrl)}" alt="${esc(a.name || '')}"><span>${esc(a.name || ('参考图 ' + (idx + 1)))}</span></a>`).join('')}</div>` : '';
        return `
          <div class="dw-cl-row" style="justify-content:space-between">
            <button type="button" class="btn sm" data-cl="inboxBack">← 返回灵感列表</button>
            <div class="dw-cl-row">
              <button type="button" class="btn sm" data-cl="inboxCopyOne" data-id="${esc(it.id)}">复制正文</button>
              <button type="button" class="btn sm" data-cl="inboxImportOne" data-id="${esc(it.id)}">导入为新创意</button>
              <button type="button" class="btn sm pr" data-cl="inboxIncubateOne" data-id="${esc(it.id)}">导入并孵化项目</button>
            </div>
          </div>
          <div class="dw-cl-card">
            <h4>编辑与查看灵感 <span class="dim" style="font-weight:400;font-size:12px">来源：${esc(it.source || 'mobile')} · ${esc(it.createdAt ? new Date(it.createdAt).toLocaleString('zh-CN', { hour12: false }) : '')}</span></h4>
            <div class="dw-cl-field"><label>灵感标题</label><input id="cl_ed_title" class="inp" value="${esc(it.title || '')}" placeholder="输入标题"></div>
            <div class="dw-cl-field"><label>创意正文</label><textarea id="cl_ed_body" class="inp" rows="7" placeholder="输入创意正文…">${esc(it.body || '')}</textarea></div>
            <div class="dw-cl-field"><label>标签（空格或逗号分隔）</label><input id="cl_ed_tags" class="inp" value="${esc((it.tags || []).join(' '))}" placeholder="例如 赛博 悬疑"></div>
            ${galleryHtml}
            <div class="dw-cl-row" style="justify-content:space-between;margin-top:12px">
              <button type="button" class="btn pr" data-cl="inboxSaveEdit" data-id="${esc(it.id)}">保存修改到云端</button>
              <button type="button" class="btn sm" data-cl="delInbox" data-id="${esc(it.id)}">删除此灵感</button>
            </div>
          </div>
        `;
      }
    }

    const items = allItems.filter((it) => {
      if (state.inboxFilter === 'unread') return it.status === 'unread';
      if (state.inboxFilter === 'imported') return it.status === 'imported';
      return true;
    });
    const isCard = state.inboxView === 'card';
    const renderItem = (it) => {
      const checked = state.inboxSel.has(it.id) ? 'checked' : '';
      const statusTxt = it.status === 'imported' ? '已导入' : (it.status === 'archived' ? '已归档' : '未读');
      const tags = (it.tags || []).map((t) => `<span class="tag">#${esc(t)}</span>`).join('');
      const atts = Array.isArray(it.attachments) ? it.attachments : [];
      const firstImg = atts.find((a) => a && typeof a.dataUrl === 'string' && a.dataUrl.startsWith('data:image/'));
      const timeStr = it.createdAt ? new Date(it.createdAt).toLocaleString('zh-CN', { hour12: false }) : '';

      if (isCard) {
        const cover = firstImg
          ? `<div class="dw-cl-cover" data-cl="inboxOpen" data-id="${esc(it.id)}"><img src="${esc(firstImg.dataUrl)}" alt="">${atts.length > 1 ? `<span class="dw-cl-imgcnt">+${atts.length}</span>` : ''}</div>`
          : `<div class="dw-cl-cover empty" data-cl="inboxOpen" data-id="${esc(it.id)}"><span>✦ 文本灵感</span></div>`;
        return `<div class="dw-cl-item dw-cl-gridcard ${it.status === 'unread' ? 'unread' : ''}">
          ${cover}
          <div class="dw-cl-gc-body">
            <div class="dw-cl-row" style="justify-content:space-between;flex-wrap:nowrap">
              <label class="dw-cl-row" style="gap:6px;min-width:0;cursor:pointer"><input type="checkbox" data-cl-sel="${esc(it.id)}" ${checked}><b class="dw-cl-title" data-cl="inboxOpen" data-id="${esc(it.id)}">${esc(it.title || '未命名灵感')}</b></label>
              <span class="chp ${it.status === 'unread' ? 'ok' : ''}">${statusTxt}</span>
            </div>
            <div class="body clamp3" data-cl="inboxOpen" data-id="${esc(it.id)}">${esc(it.body || '（暂无正文）')}</div>
            ${tags ? `<div class="tags">${tags}</div>` : ''}
            <div class="meta" style="justify-content:space-between;align-items:center;margin-top:auto;padding-top:6px">
              <span>${esc(timeStr)}</span>
              <span class="dw-cl-row" style="gap:4px">
                <button type="button" class="btn sm" data-cl="inboxOpen" data-id="${esc(it.id)}">查看/编辑</button>
                <button type="button" class="btn sm" data-cl="delInbox" data-id="${esc(it.id)}">删除</button>
              </span>
            </div>
          </div>
        </div>`;
      }

      const thumb = firstImg
        ? `<div class="dw-cl-thumb" data-cl="inboxOpen" data-id="${esc(it.id)}"><img src="${esc(firstImg.dataUrl)}" alt="">${atts.length > 1 ? `<i>${atts.length}</i>` : ''}</div>`
        : '';
      return `<div class="dw-cl-item ${it.status === 'unread' ? 'unread' : ''}">
        <input type="checkbox" data-cl-sel="${esc(it.id)}" ${checked} style="margin-top:3px">
        ${thumb}
        <div style="flex:1;min-width:0;cursor:pointer" data-cl="inboxOpen" data-id="${esc(it.id)}">
          <div class="dw-cl-row" style="justify-content:space-between">
            <b>${esc(it.title || '未命名灵感')}</b>
            <span class="chp ${it.status === 'unread' ? 'ok' : ''}">${statusTxt}</span>
          </div>
          <div class="body">${esc(it.body || '')}</div>
          ${tags ? `<div class="tags">${tags}</div>` : ''}
          <div class="meta"><span>来源：${esc(it.source || 'mobile')}</span><span>时间：${esc(timeStr)}</span>${atts.length ? `<span>附图 ${atts.length} 张</span>` : ''}${it.importedProjectId ? `<span>已转项目：${esc(it.importedProjectId)}</span>` : ''}</div>
        </div>
        <div class="dw-cl-row" style="flex-direction:column;gap:4px">
          <button type="button" class="btn sm" data-cl="inboxOpen" data-id="${esc(it.id)}">编辑</button>
          <button type="button" class="btn sm" data-cl="delInbox" data-id="${esc(it.id)}">删除</button>
        </div>
      </div>`;
    };

    const listHtml = items.length
      ? `<div class="${isCard ? 'dw-cl-gridcards' : 'dw-cl-list'}">${items.map(renderItem).join('')}</div>`
      : `<div class="dw-cl-msg">当前筛选下暂无灵感。在手机浏览器访问 <b>${esc((state.config.serverUrl || 'https://your-server.example.com').replace(/\/$/, ''))}/mobile</b> 写入灵感或分享手机备忘录即可同步到这里。</div>`;

    return `
      <div class="dw-cl-row" style="justify-content:space-between">
        <div class="dw-cl-row">
          <button type="button" class="btn pr" data-cl="importIdea">导入选中为新创意</button>
          <button type="button" class="btn" data-cl="importIncubate">导入并直接孵化项目</button>
        </div>
        <div class="dw-cl-row">
          <span class="dw-cl-mode-seg" role="group" aria-label="状态筛选">
            <button type="button" class="${state.inboxFilter === 'all' ? 'on' : ''}" data-cl="inboxFltAll">全部(${allItems.length})</button>
            <button type="button" class="${state.inboxFilter === 'unread' ? 'on' : ''}" data-cl="inboxFltUnread">未读</button>
            <button type="button" class="${state.inboxFilter === 'imported' ? 'on' : ''}" data-cl="inboxFltImported">已导入</button>
          </span>
          <span class="dw-cl-mode-seg" role="group" aria-label="视图模式">
            <button type="button" class="${!isCard ? 'on' : ''}" data-cl="inboxViewList">列表</button>
            <button type="button" class="${isCard ? 'on' : ''}" data-cl="inboxViewCard">图文</button>
          </span>
          <button type="button" class="btn sm" data-cl="refreshInbox">刷新</button>
        </div>
      </div>
      ${listHtml}
    `;
  }

  function renderSyncTab() {
    const localNames = getLocalProjectNames();
    const curName = currentProjectKey();
    const prog = state.syncProgress;
    const progHtml = prog ? `<div class="dw-cl-card"><div>${esc(prog.stage || '同步中')} · ${esc(prog.detail || '')} (${Math.round(prog.pct || 0)}%)</div><div class="dw-cl-prog"><i style="width:${Math.min(100, Math.max(0, prog.pct || 0))}%"></i></div></div>` : '';

    const remoteList = state.session ? (state.remoteProjects.length ? state.remoteProjects.map((rp) => `
      <div class="dw-cl-item">
        <div style="flex:1;min-width:0">
          <b>${esc(rp.name || rp.projectId)}</b>
          <div class="meta"><span>版本 rev ${rp.rev || 1}</span><span>文件 ${rp.fileCount || 0}</span><span>更新于 ${rp.updatedAt ? new Date(rp.updatedAt).toLocaleString('zh-CN', { hour12: false }) : '—'}</span></div>
        </div>
        <button type="button" class="btn sm pr" data-cl="pullFull" data-id="${esc(rp.projectId)}" data-name="${esc(rp.name || rp.projectId)}">全量拉取</button>
        <button type="button" class="btn sm" data-cl="pullLite" data-id="${esc(rp.projectId)}" data-name="${esc(rp.name || rp.projectId)}">极速拉取(按需原片)</button>
      </div>`).join('') : '<div class="dw-cl-msg">云端暂无已备份项目，可先在上方上传本地项目。</div>')
      : '<div class="dw-cl-msg">登录后可查看与拉取云端服务器上的项目。</div>';

    const localOpts = localNames.map((n) => `<option value="${esc(n)}" ${n === curName ? 'selected' : ''}>${esc(n)}</option>`).join('');
    const wd = state.config.webdav || {};
    const bpKey = wd.provider || 'webdav';
    const bpMeta = BACKUP_PROVIDERS.find((p) => p[0] === bpKey) || BACKUP_PROVIDERS[0];
    const isWebdavType = bpMeta[2] === 'webdav';

    return `
      ${progHtml}
      <div class="dw-cl-card">
        <h4>上传本地项目到云端服务器（SHA-256 秒传去重 + 4MB 分片断点续传）</h4>
        <div class="dw-cl-row">
          <select id="cl_push_proj" class="inp" style="flex:1;min-width:200px">${localOpts || '<option value="">暂无本地项目</option>'}</select>
          <button type="button" class="btn pr" data-cl="pushProject" ${state.session ? '' : 'disabled'}>增量上传备份</button>
          <button type="button" class="btn sm" data-cl="refreshProjects" ${state.session ? '' : 'disabled'}>刷新云端列表</button>
        </div>
      </div>
      <div class="dw-cl-card">
        <h4>云端项目列表（在新电脑一键拉取继续制作）</h4>
        <div class="dw-cl-list">${remoteList}</div>
      </div>
      <div class="dw-cl-card">
        <h4>多网盘冷备与归档导出</h4>
        <div class="dw-cl-field">
          <label>选择备份网盘 / 通道</label>
          <select id="cl_wd_provider" class="inp">
            ${BACKUP_PROVIDERS.map(([k, l]) => `<option value="${k}" ${bpKey === k ? 'selected' : ''}>${esc(l)}</option>`).join('')}
          </select>
        </div>
        ${isWebdavType ? `
          <div class="dw-cl-grid2">
            <div class="dw-cl-field"><label>WebDAV 服务地址</label><input id="cl_wd_url" class="inp" value="${esc(wd.url || '')}" placeholder="${esc(bpMeta[3])}"></div>
            <div class="dw-cl-field"><label>账号 / 用户名</label><input id="cl_wd_user" class="inp" value="${esc(wd.username || '')}" placeholder="输入 WebDAV 用户名"></div>
            <div class="dw-cl-field"><label>密码 / 应用授权码</label><input id="cl_wd_pass" type="password" class="inp" placeholder="留空保持已保存"></div>
          </div>
          <div class="dw-cl-row">
            <button type="button" class="btn sm" data-cl="saveWebdav">保存网盘配置</button>
            <button type="button" class="btn pr" data-cl="exportWebdav">导出当前项目到此网盘</button>
          </div>
        ` : `
          <div class="dw-cl-field">
            <label>网盘本地同步目录</label>
            <input id="cl_wd_dir" class="inp" value="${esc(wd.localSyncDir || '')}" placeholder="${esc(bpMeta[3])}">
          </div>
          <div class="dw-cl-row">
            <button type="button" class="btn sm" data-cl="saveWebdav">保存目录配置</button>
            <button type="button" class="btn pr" data-cl="exportLocalDir">导出当前项目到同步目录</button>
          </div>
        `}
      </div>
    `;
  }

  function renderVaultTab() {
    if (!state.session) return `<div class="dw-cl-card">请先登录云端服务器后使用端到端加密配置保险库。</div>`;
    return `
      <div class="dw-cl-card">
        <h4>软件配置与 API 密钥端到端加密保险库（AES-256-GCM）</h4>
        <div class="dw-cl-msg" style="margin-bottom:12px">所有 API 密钥、模型路由、提示词库和界面偏好均在<b>本机加密</b>后再上传至云端，服务器仅保存密文。换新电脑后登录并输入同一密码即可完整还原。</div>
        <div class="dw-cl-field">
          <label>独立保险库密码（建议 8 位以上，切勿遗忘）</label>
          <input id="cl_vault_pass" type="password" class="inp" placeholder="输入加密/解密保险库密码">
        </div>
        <div class="dw-cl-row">
          <button type="button" class="btn pr" data-cl="vaultUpload">加密并上传本机配置与 API</button>
          <button type="button" class="btn" data-cl="vaultDownload">从云端拉取并解密还原</button>
        </div>
      </div>
    `;
  }

  function renderAdminTab() {
    if (!state.session || state.session.user.role !== 'admin') return `<div class="dw-cl-card">仅管理员账户可访问成员与权限管理。</div>`;
    const userRows = state.users.map((u) => `
      <div class="dw-cl-item">
        <div style="flex:1">
          <b>${esc(u.displayName || u.username)}</b> <span class="dim">@${esc(u.username)}</span>
          <span class="chp ${u.role === 'admin' ? 'ok' : ''}" style="margin-left:6px">${u.role === 'admin' ? '管理员' : '协作成员'}</span>
          ${u.disabled ? '<span class="chp warn" style="margin-left:4px">已禁用</span>' : ''}
        </div>
        ${u.role !== 'admin' ? `<button type="button" class="btn sm" data-cl="pickPermUser" data-id="${esc(u.id)}">配置权限</button>` : ''}
        <button type="button" class="btn sm" data-cl="toggleUser" data-id="${esc(u.id)}" data-dis="${u.disabled ? '0' : '1'}">${u.disabled ? '启用' : '禁用'}</button>
      </div>`).join('');

    const memberOpts = state.users.filter((u) => u.role !== 'admin').map((u) => `<option value="${esc(u.id)}" ${u.id === state.permUserId ? 'selected' : ''}>${esc(u.displayName || u.username)} (@${esc(u.username)})</option>`).join('');
    const projSet = new Set(['*', ...getLocalProjectNames(), ...state.remoteProjects.map((p) => p.projectId)]);
    const projOpts = [...projSet].map((pid) => `<option value="${esc(pid)}" ${pid === state.permProjectId ? 'selected' : ''}>${pid === '*' ? '全部项目（默认）' : esc(pid)}</option>`).join('');
    const curProjPerm = state.permMatrix?.[state.permProjectId] || {};

    const stageRows = STAGES_LIST().map((st) => {
      const rule = curProjPerm[st.k] || { access: 'none', canApprove: false };
      return `<tr>
        <td><b>${esc(st.k)} ${esc(st.n)}</b></td>
        <td>
          <select class="inp sm" data-perm-stage="${st.k}">
            <option value="none" ${rule.access === 'none' ? 'selected' : ''}>无权限</option>
            <option value="view" ${rule.access === 'view' ? 'selected' : ''}>仅查看与批注</option>
            <option value="edit" ${rule.access === 'edit' ? 'selected' : ''}>可编辑与上传</option>
          </select>
        </td>
        <td><label><input type="checkbox" data-perm-approve="${st.k}" ${rule.canApprove ? 'checked' : ''}> 允许导演终审定级</label></td>
      </tr>`;
    }).join('');

    return `
      <div class="dw-cl-card">
        <h4>新建协作成员</h4>
        <div class="dw-cl-grid2">
          <div class="dw-cl-field"><label>用户名</label><input id="cl_nu_user" class="inp" placeholder="例如 artist_01"></div>
          <div class="dw-cl-field"><label>显示名称</label><input id="cl_nu_name" class="inp" placeholder="例如 分镜师小王"></div>
          <div class="dw-cl-field"><label>初始密码</label><input id="cl_nu_pass" type="password" class="inp" placeholder="至少 6 位"></div>
          <div class="dw-cl-field"><label>角色</label><select id="cl_nu_role" class="inp"><option value="member">协作成员</option><option value="admin">管理员</option></select></div>
        </div>
        <button type="button" class="btn pr" data-cl="createUser">创建账户</button>
      </div>
      <div class="dw-cl-card">
        <h4>成员列表 (${state.users.length})</h4>
        <div class="dw-cl-list">${userRows}</div>
      </div>
      <div class="dw-cl-card">
        <h4>按「项目 × 环节」分配细粒度权限</h4>
        ${memberOpts ? `
          <div class="dw-cl-row" style="margin-bottom:10px">
            <select id="cl_perm_user" class="inp">${memberOpts}</select>
            <select id="cl_perm_proj" class="inp">${projOpts}</select>
            <button type="button" class="btn pr" data-cl="savePerms">保存权限矩阵</button>
          </div>
          <table class="dw-perm-table"><thead><tr><th>制作环节</th><th>访问与编辑权限</th><th>终审权</th></tr></thead><tbody>${stageRows}</tbody></table>
        ` : '<div class="dw-cl-msg">先在上方创建至少一个普通协作成员，即可按环节分配权限。</div>'}
      </div>
    `;
  }

  function renderModal() {
    let mask = document.getElementById('dw_cloud_mask');
    if (!state.open) { mask?.remove(); return; }
    if (!mask) {
      mask = document.createElement('div');
      mask.id = 'dw_cloud_mask';
      document.body.appendChild(mask);
      mask.addEventListener('click', onModalClick);
      mask.addEventListener('change', onModalChange);
    }
    const isAdmin = state.session?.user?.role === 'admin';
    const unread = unreadCount();
    const tabs = [
      ['auth', '连接与登录'],
      ['inbox', '灵感收件箱', unread],
      ['sync', '项目同步与备份'],
      ['vault', '加密配置保险库'],
      ...(isAdmin ? [['admin', '成员与权限']] : [])
    ];
    let body = '';
    if (state.tab === 'auth') body = renderAuthTab();
    else if (state.tab === 'inbox') body = renderInboxTab();
    else if (state.tab === 'sync') body = renderSyncTab();
    else if (state.tab === 'vault') body = renderVaultTab();
    else if (state.tab === 'admin') body = renderAdminTab();

    mask.innerHTML = `<div class="dw-cl-dlg" role="dialog" aria-label="云端同步与协作中心">
      <div class="dw-cl-hd">
        <b>云端同步与团队协作中心</b>
        <span class="dim" style="font-size:12px">${esc(state.config.serverUrl || '未配置服务器')}</span>
        <span class="sp"></span>
        <button type="button" class="btn sm" data-cl="close">关闭</button>
      </div>
      <div class="dw-cl-tabs">
        ${tabs.map(([k, l, cnt]) => `<button type="button" class="${state.tab === k ? 'on' : ''}" data-cl-tab="${k}">${l}${cnt ? `<span class="cnt">${cnt}</span>` : ''}</button>`).join('')}
      </div>
      <div class="dw-cl-body">
        ${state.notice ? `<div class="dw-cl-msg ${state.notice.type === 'ok' ? 'ok' : (state.notice.type === 'err' ? 'err' : '')}">${esc(state.notice.text)}</div>` : ''}
        ${body}
      </div>
    </div>`;
  }

  async function onModalChange(e) {
    const sel = e.target.closest?.('[data-cl-sel]');
    if (sel) {
      const id = sel.dataset.clSel;
      if (sel.checked) state.inboxSel.add(id); else state.inboxSel.delete(id);
      return;
    }
    if (e.target.id === 'cl_srv_provider') {
      state.config.provider = e.target.value;
      renderModal();
      return;
    }
    if (e.target.id === 'cl_srv_insecure') {
      state.config.allowInsecureTls = !!e.target.checked;
      await api()?.cloudConfigSet?.({ allowInsecureTls: state.config.allowInsecureTls });
      return;
    }
    if (e.target.id === 'cl_wd_provider') {
      state.config.webdav = { ...(state.config.webdav || {}), provider: e.target.value };
      renderModal();
      return;
    }
    if (e.target.id === 'cl_perm_user') {
      state.permUserId = e.target.value;
      const pr = await api()?.cloudAdminPermGet?.(state.permUserId);
      if (pr?.ok) state.permMatrix = pr.permissions || {};
      renderModal();
      return;
    }
    if (e.target.id === 'cl_perm_proj') {
      state.permProjectId = e.target.value;
      renderModal();
    }
  }

  async function onModalClick(e) {
    if (e.target.id === 'dw_cloud_mask') { closeModal(); return; }
    const tabBtn = e.target.closest?.('[data-cl-tab]');
    if (tabBtn) {
      state.tab = tabBtn.dataset.clTab;
      state.notice = null;
      renderModal();
      await loadTabData(state.tab);
      return;
    }
    const btn = e.target.closest?.('[data-cl]');
    if (!btn) return;
    const act = btn.dataset.cl;
    const d = api();
    if (!d) return;

    try {
      if (act === 'close') { closeModal(); return; }
      if (act === 'authModeLogin') { state.authMode = 'login'; renderModal(); return; }
      if (act === 'authModeSetup') { state.authMode = 'setup'; renderModal(); return; }
      if (act === 'saveUrl') {
        const url = document.getElementById('cl_srv_url')?.value.trim();
        const provider = document.getElementById('cl_srv_provider')?.value || state.config.provider || 'nas';
        const allowInsecureTls = !!document.getElementById('cl_srv_insecure')?.checked;
        const r = await d.cloudConfigSet({ serverUrl: url, provider, allowInsecureTls });
        if (!r?.ok) throw new Error(r?.error || '保存失败');
        state.config = r.config;
        setNotice('ok', '服务器配置已保存');
      } else if (act === 'testHealth') {
        const url = document.getElementById('cl_srv_url')?.value.trim();
        const provider = document.getElementById('cl_srv_provider')?.value || state.config.provider || 'nas';
        const allowInsecureTls = !!document.getElementById('cl_srv_insecure')?.checked;
        await d.cloudConfigSet({ serverUrl: url, provider, allowInsecureTls });
        state.config = { ...state.config, serverUrl: url, provider, allowInsecureTls };
        state.health = await d.cloudHealth(url);
        if (state.health?.ok && !state.health.initialized) state.authMode = 'setup';
        renderModal();
      } else if (act === 'setupAdmin') {
        const url = document.getElementById('cl_srv_url')?.value.trim();
        const username = document.getElementById('cl_su_user')?.value.trim();
        const displayName = document.getElementById('cl_su_name')?.value.trim();
        const password = document.getElementById('cl_su_pass')?.value || '';
        const r = await d.cloudSetupAdmin({ serverUrl: url, username, displayName, password });
        if (!r?.ok) throw new Error(r?.error || '初始化失败');
        state.session = { user: r.user, permissions: r.permissions || {}, online: true };
        state.health = { ok: true, initialized: true, version: '2.0.0' };
        updatePill();
        applyPermissionsToDOM();
        setNotice('ok', '管理员账号已创建并登录');
      } else if (act === 'login') {
        const url = document.getElementById('cl_srv_url')?.value.trim();
        const username = document.getElementById('cl_lg_user')?.value.trim();
        const password = document.getElementById('cl_lg_pass')?.value || '';
        await d.cloudConfigSet({ serverUrl: url });
        const r = await d.cloudLogin({ serverUrl: url, username, password });
        if (!r?.ok) throw new Error(r?.error || '登录失败');
        state.session = { user: r.user, permissions: r.permissions || {}, online: true };
        await refreshSessionAndData();
        setNotice('ok', '登录成功：' + (r.user.displayName || r.user.username));
      } else if (act === 'logout') {
        await d.cloudLogout();
        state.session = null;
        state.inbox = [];
        updatePill();
        applyPermissionsToDOM();
        setNotice('ok', '已退出远程账号，切换回本地单机模式');
      } else if (act === 'refreshInbox') {
        await loadTabData('inbox');
      } else if (act === 'inboxViewList') {
        state.inboxView = 'list'; renderModal();
      } else if (act === 'inboxViewCard') {
        state.inboxView = 'card'; renderModal();
      } else if (act === 'inboxFltAll') {
        state.inboxFilter = 'all'; renderModal();
      } else if (act === 'inboxFltUnread') {
        state.inboxFilter = 'unread'; renderModal();
      } else if (act === 'inboxFltImported') {
        state.inboxFilter = 'imported'; renderModal();
      } else if (act === 'inboxOpen') {
        state.inboxActiveId = btn.dataset.id; state.notice = null; renderModal();
      } else if (act === 'inboxBack') {
        state.inboxActiveId = null; state.notice = null; renderModal();
      } else if (act === 'inboxCopyOne') {
        const it = state.inbox.find((x) => x.id === btn.dataset.id);
        if (it && navigator.clipboard?.writeText) await navigator.clipboard.writeText((it.title ? it.title + '\n' : '') + (it.body || ''));
        setNotice('ok', '已复制灵感正文到剪贴板');
      } else if (act === 'inboxImportOne') {
        await importInboxItems([btn.dataset.id], false);
      } else if (act === 'inboxIncubateOne') {
        await importInboxItems([btn.dataset.id], true);
      } else if (act === 'inboxSaveEdit') {
        const id = btn.dataset.id;
        const title = document.getElementById('cl_ed_title')?.value.trim() || '未命名灵感';
        const body = document.getElementById('cl_ed_body')?.value || '';
        const tags = (document.getElementById('cl_ed_tags')?.value || '').split(/[\s,，#]+/).map((s) => s.trim()).filter(Boolean);
        const r = await d.cloudInboxUpdate(id, { title, body, tags });
        if (!r?.ok) throw new Error(r?.error || '保存修改失败');
        await loadTabData('inbox');
        setNotice('ok', '灵感内容已更新并同步至云端');
      } else if (act === 'delInbox') {
        await d.cloudInboxDelete(btn.dataset.id);
        state.inboxSel.delete(btn.dataset.id);
        if (state.inboxActiveId === btn.dataset.id) state.inboxActiveId = null;
        await loadTabData('inbox');
        setNotice('ok', '已删除该条灵感');
      } else if (act === 'importIdea') {
        await importInboxItems([...state.inboxSel], false);
      } else if (act === 'importIncubate') {
        await importInboxItems([...state.inboxSel], true);
      } else if (act === 'refreshProjects') {
        await loadTabData('sync');
      } else if (act === 'pushProject') {
        const name = document.getElementById('cl_push_proj')?.value;
        if (!name) throw new Error('请选择要上传的项目');
        setNotice('info', '正在扫描并增量上传：' + name + '…');
        const r = await d.cloudProjectPush({ name });
        if (!r?.ok) throw new Error(r?.error || '上传失败');
        state.syncProgress = null;
        await loadTabData('sync');
        setNotice('ok', `项目「${name}」已备份到云端（rev ${r.rev}，上传 ${r.uploadedBlobs || 0} 个新文件）`);
      } else if (act === 'pullFull' || act === 'pullLite') {
        const mode = act === 'pullFull' ? 'full' : 'lite';
        setNotice('info', `正在${mode === 'full' ? '全量' : '极速'}拉取项目「${btn.dataset.name}」…`);
        const r = await d.cloudProjectPull({ projectId: btn.dataset.id, name: btn.dataset.name, mode });
        if (!r?.ok) throw new Error(r?.error || '拉取失败');
        state.syncProgress = null;
        if (typeof root.__DW2020_discover === 'function') await root.__DW2020_discover();
        if (typeof root.render === 'function') root.render();
        setNotice('ok', `项目「${r.name}」已拉取到本地（${r.downloadedFiles || 0} 个文件${r.conflictBackup ? '，检测到冲突已保留本地副本' : ''}）`);
      } else if (act === 'saveWebdav') {
        const prev = state.config.webdav || {};
        const urlEl = document.getElementById('cl_wd_url');
        const userEl = document.getElementById('cl_wd_user');
        const passEl = document.getElementById('cl_wd_pass');
        const dirEl = document.getElementById('cl_wd_dir');
        const webdav = {
          provider: document.getElementById('cl_wd_provider')?.value || prev.provider || 'webdav',
          url: urlEl ? urlEl.value.trim() : (prev.url || ''),
          username: userEl ? userEl.value.trim() : (prev.username || ''),
          password: passEl ? passEl.value : '',
          localSyncDir: dirEl ? dirEl.value.trim() : (prev.localSyncDir || '')
        };
        const r = await d.cloudConfigSet({ webdav });
        if (!r?.ok) throw new Error(r?.error || '保存失败');
        state.config = r.config;
        setNotice('ok', '网盘备份配置已保存');
      } else if (act === 'exportWebdav' || act === 'exportLocalDir') {
        const name = document.getElementById('cl_push_proj')?.value || currentProjectKey();
        if (!name) throw new Error('请先选择项目');
        const target = act === 'exportWebdav' ? 'webdav' : 'localDir';
        const r = await d.cloudBackupExport({ name, target });
        if (!r?.ok) throw new Error(r?.error || '导出失败');
        setNotice('ok', `已导出冷备包（${r.files || 0} 个文件 → ${r.destination || target}）`);
      } else if (act === 'vaultUpload') {
        const passphrase = document.getElementById('cl_vault_pass')?.value || '';
        if (passphrase.length < 6) throw new Error('保险库密码至少 6 位');
        const payload = collectVaultPayload();
        const r = await d.cloudVaultUpload({ passphrase, payload });
        if (!r?.ok) throw new Error(r?.error || '加密上传失败');
        setNotice('ok', '软件配置与 API 密钥已本地加密并备份至云端');
      } else if (act === 'vaultDownload') {
        const passphrase = document.getElementById('cl_vault_pass')?.value || '';
        if (!passphrase) throw new Error('请输入保险库密码');
        const r = await d.cloudVaultDownload({ passphrase });
        if (!r?.ok) throw new Error(r?.error || '解密还原失败');
        const n = restoreVaultPayload(r.payload);
        if (typeof root.render === 'function') root.render();
        setNotice('ok', `已解密并还原 ${n} 项配置与 API 密钥，建议重启窗口以确保全部模型路由生效`);
      } else if (act === 'createUser') {
        const username = document.getElementById('cl_nu_user')?.value.trim();
        const displayName = document.getElementById('cl_nu_name')?.value.trim();
        const password = document.getElementById('cl_nu_pass')?.value || '';
        const role = document.getElementById('cl_nu_role')?.value || 'member';
        const r = await d.cloudAdminUserCreate({ username, displayName, password, role });
        if (!r?.ok) throw new Error(r?.error || '创建失败');
        await loadTabData('admin');
        setNotice('ok', '已创建账户：' + username);
      } else if (act === 'pickPermUser') {
        state.permUserId = btn.dataset.id;
        const pr = await d.cloudAdminPermGet(state.permUserId);
        if (pr?.ok) state.permMatrix = pr.permissions || {};
        renderModal();
      } else if (act === 'toggleUser') {
        const disabled = btn.dataset.dis === '1';
        const r = await d.cloudAdminUserUpdate(btn.dataset.id, { disabled });
        if (!r?.ok) throw new Error(r?.error || '更新失败');
        await loadTabData('admin');
      } else if (act === 'savePerms') {
        const stages = {};
        document.querySelectorAll('[data-perm-stage]').forEach((sel) => {
          const k = sel.dataset.permStage;
          const cb = document.querySelector(`[data-perm-approve="${k}"]`);
          stages[k] = { access: sel.value, canApprove: !!cb?.checked };
        });
        const r = await d.cloudAdminPermSet(state.permUserId, state.permProjectId, stages);
        if (!r?.ok) throw new Error(r?.error || '保存权限失败');
        state.permMatrix = r.permissions || state.permMatrix;
        setNotice('ok', '环节权限已保存并实时下发');
      }
    } catch (err) {
      setNotice('err', String(err && err.message || err));
    }
  }

  async function openModal(tab) {
    if (tab) state.tab = tab;
    state.open = true;
    state.notice = null;
    renderModal();
    if (!state.session) await refreshSessionAndData();
    await loadTabData(state.tab);
  }

  function closeModal() {
    state.open = false;
    renderModal();
  }

  function init() {
    updatePill();
    Promise.resolve(refreshSessionAndData()).then(() => setTimeout(maybeShowOnboarding, 900));
    api()?.onCloudEvent?.((evt) => {
      if (!evt) return;
      if (evt.type === 'inbox:new') {
        if (evt.item && !state.inbox.some((x) => x.id === evt.item.id)) state.inbox.unshift(evt.item);
        updatePill();
        if (state.open && state.tab === 'inbox') renderModal();
        try { typeof toast === 'function' && toast('收到新的手机创意灵感：' + (evt.item?.title || '未命名'), 'ok'); } catch (_) {}
      } else if (evt.type === 'permissions:updated') {
        refreshSessionAndData();
      } else if (evt.type === 'sync:progress') {
        state.syncProgress = evt;
        if (state.open && state.tab === 'sync') renderModal();
      }
    });
    root.DW_RUNTIME?.on?.('render:after', () => {
      updatePill();
      applyPermissionsToDOM();
    });
    if (typeof root.renderMenus === 'function' && !root.renderMenus.__dwCloudWrapped) {
      const origRM = root.renderMenus;
      root.renderMenus = function () {
        const res = origRM.apply(this, arguments);
        try { updatePill(); } catch (_) {}
        return res;
      };
      root.renderMenus.__dwCloudWrapped = true;
    }
    // Intercept stage switch when member has access === 'none'
    document.addEventListener('click', (e) => {
      const btn = e.target.closest?.('.dw-stage-locked-perm');
      if (btn) {
        e.preventDefault();
        e.stopPropagation();
        try { typeof toast === 'function' && toast('当前账号无此环节访问权限', 'w'); } catch (_) {}
      }
    }, true);
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', () => setTimeout(init, 200));
  else setTimeout(init, 200);

  root.DW_CLOUD_UI = {
    openModal,
    closeModal,
    setMode: setWorkMode,
    refreshSessionAndData,
    getStagePermission,
    getState: () => state
  };
})(typeof window !== 'undefined' ? window : globalThis);

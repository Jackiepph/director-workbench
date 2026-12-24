/*
 * 导演工作台 · Director Workbench (DWB)
 * Copyright (c) 2026 二次元bug
 * Repository: https://github.com/Jackiepph/director-workbench
 * License: PolyForm-Noncommercial-1.0.0 (Non-Commercial Open Source)
 */
(function () {
  'use strict';
  const LS_CFG = 'dw_mobile_cfg_v1';
  const LS_QUEUE = 'dw_mobile_queue_v1';
  const LS_HIST = 'dw_mobile_history_v2';
  const $ = (id) => document.getElementById(id);

  let cfg = loadJson(LS_CFG, {
    serverUrl: location.origin && /^https?:/i.test(location.origin) ? location.origin : '',
    provider: 'nas',
    token: '',
    user: null
  });
  let queue = loadJson(LS_QUEUE, []);
  let remoteItems = loadJson(LS_HIST, []);
  let attachments = [];
  let curSource = 'mobile_note';
  let listViewMode = localStorage.getItem('dw_m_view_v1') === 'list' ? 'list' : 'card';
  let activeDetail = null;

  function apiUploadWithProgress(path, payload, onProgress) {
    return new Promise((resolve, reject) => {
      const xhr = new XMLHttpRequest();
      xhr.open('POST', baseUrl() + path, true);
      xhr.setRequestHeader('Content-Type', 'application/json');
      if (cfg.token) xhr.setRequestHeader('Authorization', 'Bearer ' + cfg.token);
      xhr.upload.onprogress = (ev) => {
        if (ev.lengthComputable && onProgress) onProgress(Math.min(95, Math.round((ev.loaded / ev.total) * 100)));
      };
      xhr.onload = () => {
        let data = {};
        try { data = JSON.parse(xhr.responseText || '{}'); } catch (_) {}
        if (xhr.status >= 200 && xhr.status < 300) {
          if (onProgress) onProgress(100);
          resolve(data);
        } else {
          reject(new Error(data.error || ('HTTP ' + xhr.status)));
        }
      };
      xhr.onerror = () => reject(new Error('网络连接失败'));
      xhr.ontimeout = () => reject(new Error('上传超时'));
      xhr.timeout = 120000;
      xhr.send(JSON.stringify(payload));
    });
  }

  function setUploadProgress(show, pct, txt) {
    const wrap = $('m_up_prog');
    if (!wrap) return;
    wrap.hidden = !show;
    if (show) {
      $('m_up_pct').textContent = Math.round(pct) + '%';
      $('m_up_bar').style.width = Math.min(100, Math.max(0, pct)) + '%';
      if (txt) $('m_up_txt').textContent = txt;
    }
  }

  function loadJson(k, fallback) {
    try { return JSON.parse(localStorage.getItem(k) || 'null') ?? fallback; } catch (_) { return fallback; }
  }
  function saveCfg() { localStorage.setItem(LS_CFG, JSON.stringify(cfg)); }
  function saveQueue() { localStorage.setItem(LS_QUEUE, JSON.stringify(queue)); updateBadges(); }
  function saveHistory() {
    try {
      // 保留最多 80 条本地历史（超出存储配额时自动裁掉旧图保留文字）
      localStorage.setItem(LS_HIST, JSON.stringify(remoteItems.slice(0, 80)));
    } catch (_) {
      try {
        const slim = remoteItems.slice(0, 80).map((it) => ({ ...it, attachments: (it.attachments || []).slice(0, 1) }));
        localStorage.setItem(LS_HIST, JSON.stringify(slim));
      } catch (__) {}
    }
  }

  let toastTimer = null;
  function showToast(msg) {
    const el = $('m_toast');
    el.textContent = msg;
    el.hidden = false;
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => { el.hidden = true; }, 2600);
  }

  function baseUrl() {
    return String(cfg.serverUrl || '').trim().replace(/\/+$/, '');
  }

  async function apiFetch(path, opts = {}) {
    const url = baseUrl() + path;
    const headers = Object.assign({ 'Content-Type': 'application/json' }, opts.headers || {});
    if (cfg.token) headers.Authorization = 'Bearer ' + cfg.token;
    const res = await fetch(url, Object.assign({}, opts, { headers }));
    const data = await res.json().catch(() => ({ ok: false, error: 'HTTP ' + res.status }));
    if (!res.ok || data.ok === false) throw new Error(data.error || ('HTTP ' + res.status));
    return data;
  }

  function updateBadges() {
    const q = queue.length;
    const ob = $('m_offline_badge');
    ob.textContent = '离线待传 ' + q;
    ob.hidden = q === 0;
    const total = q + remoteItems.length;
    $('m_list_cnt').textContent = total + ' 条';
    $('m_nav_cnt').textContent = String(total);
    $('m_conn_txt').textContent = cfg.user ? (`已连接 · ${cfg.user.displayName || cfg.user.username}`) : '未登录（离线暂存模式）';
    $('btn_logout').hidden = !cfg.token;
  }

  function renderAttachments() {
    const box = $('m_attach_preview');
    box.innerHTML = attachments.map((a, i) => `
      <div class="m-attach-thumb">
        <img src="${a.dataUrl}" alt="${escapeHtml(a.name)}">
        <button type="button" data-rm-att="${i}">✕</button>
      </div>`).join('');
  }

  function escapeHtml(s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  }

  function renderList() {
    const list = $('m_inbox_list');
    const isCard = listViewMode === 'card';
    list.classList.toggle('cards', isCard);
    $('btn_m_view_list')?.classList.toggle('on', !isCard);
    $('btn_m_view_card')?.classList.toggle('on', isCard);

    const cardFor = (it, kind, key) => {
      const atts = Array.isArray(it.attachments) ? it.attachments : [];
      const firstImg = atts.find((a) => a && typeof a.dataUrl === 'string' && a.dataUrl.startsWith('data:image/'));
      const timeTxt = it.createdAt ? new Date(it.createdAt).toLocaleString('zh-CN', { hour12: false }) : '';
      const badge = kind === 'queue'
        ? '<span class="m-chip warn">离线待同步</span>'
        : (it.status === 'imported'
          ? '<span class="m-chip pulled">电脑端已拉取</span>'
          : (it.localArchive ? '<span class="m-chip local">本地留存</span>' : '<span class="m-chip ok">已同步服务器</span>'));
      const tagsHtml = it.tags?.length ? `<div class="m-tags">${it.tags.map((t) => `<span>#${escapeHtml(t)}</span>`).join('')}</div>` : '';

      if (isCard) {
        const cover = firstImg
          ? `<div class="m-item-cover"><img src="${escapeHtml(firstImg.dataUrl)}" alt="">${atts.length > 1 ? `<i>+${atts.length}</i>` : ''}</div>`
          : `<div class="m-item-cover empty">✦ 文本灵感</div>`;
        return `<div class="m-item card-mode ${kind === 'queue' ? 'pending' : ''}" data-open-kind="${kind}" data-open-key="${escapeHtml(key)}">
          ${cover}
          <div class="m-card-inner">
            <div class="m-item-hd"><b>${escapeHtml(it.title || '未命名灵感')}</b>${badge}</div>
            <div class="m-item-body">${escapeHtml(it.body || '')}</div>
            ${tagsHtml}
            <div class="m-item-meta"><span>${escapeHtml(timeTxt)}</span></div>
          </div>
        </div>`;
      }
      const thumb = firstImg
        ? `<div class="m-item-thumb"><img src="${escapeHtml(firstImg.dataUrl)}" alt="">${atts.length > 1 ? `<i>${atts.length}</i>` : ''}</div>`
        : '';
      return `<div class="m-item row-mode ${kind === 'queue' ? 'pending' : ''}" data-open-kind="${kind}" data-open-key="${escapeHtml(key)}">
        ${thumb}
        <div style="flex:1;min-width:0;display:flex;flex-direction:column;gap:4px">
          <div class="m-item-hd"><b>${escapeHtml(it.title || '未命名灵感')}</b>${badge}</div>
          <div class="m-item-body">${escapeHtml(it.body || '')}</div>
          ${tagsHtml}
          <div class="m-item-meta"><span>${kind === 'queue' ? '离线暂存' : escapeHtml(it.source || 'mobile')}</span><span>${escapeHtml(timeTxt)}</span></div>
        </div>
      </div>`;
    };

    const pendingHtml = queue.map((q, idx) => cardFor(q, 'queue', String(idx))).join('');
    const remoteHtml = remoteItems.map((it) => cardFor(it, 'remote', it.id)).join('');
    list.innerHTML = (pendingHtml + remoteHtml) || '<div class="m-dim" style="padding:24px 0;text-align:center">暂无灵感记录，右侧写一条或从手机备忘录导入吧</div>';
    updateBadges();
  }

  function openDetail(kind, key) {
    const it = kind === 'queue' ? queue[Number(key)] : remoteItems.find((x) => x.id === key);
    if (!it) return;
    activeDetail = { kind, key };
    $('det_title').value = it.title || '';
    $('det_body').value = it.body || '';
    $('det_tags').value = (it.tags || []).join(' ');
    $('det_meta').textContent = `${kind === 'queue' ? '离线暂存' : (it.status === 'imported' ? '已导入桌面' : '已同步云端')} · ${it.createdAt ? new Date(it.createdAt).toLocaleString('zh-CN', { hour12: false }) : ''}`;
    const imgs = (it.attachments || []).filter((a) => a && typeof a.dataUrl === 'string' && a.dataUrl.startsWith('data:image/'));
    $('det_gallery').innerHTML = imgs.map((a) => `<a href="${escapeHtml(a.dataUrl)}" target="_blank"><img src="${escapeHtml(a.dataUrl)}" alt="${escapeHtml(a.name || '')}"></a>`).join('');
    $('m_detail_mask').hidden = false;
  }

  function applyImportedText(text, source) {
    const clean = String(text || '').replace(/\r\n/g, '\n').trim();
    if (!clean) return;
    const lines = clean.split('\n').map((l) => l.trim()).filter(Boolean);
    const first = (lines[0] || '').replace(/^#+\s*/, '').slice(0, 40);
    if (!$('inp_title').value.trim() && first) $('inp_title').value = first;
    const existing = $('inp_body').value.trim();
    $('inp_body').value = existing ? (existing + '\n\n' + clean) : clean;
    // Extract #tags automatically
    const tagMatches = [...clean.matchAll(/#([^\s#,，。；;]{1,16})/g)].map((m) => m[1]);
    if (tagMatches.length && !$('inp_tags').value.trim()) {
      $('inp_tags').value = [...new Set(tagMatches)].join(' ');
    }
    curSource = source;
    showToast('已导入备忘录内容');
  }

  async function flushQueueAndRefresh() {
    if (!cfg.token || !baseUrl()) { renderList(); return; }
    // Flush offline queue first
    const remaining = [];
    let pushed = 0;
    for (const item of queue) {
      try {
        await apiFetch('/api/ideas/inbox', { method: 'POST', body: JSON.stringify(item) });
        pushed++;
      } catch (_) {
        remaining.push(item);
      }
    }
    queue = remaining;
    saveQueue();
    try {
      const r = await apiFetch('/api/ideas/inbox');
      const serverItems = r.items || [];
      const serverIds = new Set(serverItems.map((x) => x.id));
      // 保留手机端已上传过的历史记录（若云端已被清理则标为 localArchive，不丢失）
      const keptLocal = remoteItems
        .filter((old) => old && old.id && !serverIds.has(old.id))
        .map((old) => ({ ...old, localArchive: true }));
      remoteItems = [...serverItems, ...keptLocal].sort((a, b) => (b.createdAt || 0) - (a.createdAt || 0));
      saveHistory();
      if (pushed) showToast(`已补传 ${pushed} 条离线灵感`);
    } catch (e) {
      showToast('同步失败（已展示本地保留的历史）：' + e.message);
    }
    renderList();
  }

  async function submitIdea() {
    const body = $('inp_body').value.trim();
    let title = $('inp_title').value.trim();
    if (!title && !body) { showToast('请先输入灵感内容或导入备忘录'); return; }
    if (!title) title = body.split('\n')[0].replace(/^#+\s*/, '').slice(0, 36) || '手机灵感';
    const tags = $('inp_tags').value.split(/[\s,，、]+/).map((s) => s.replace(/^#/, '').trim()).filter(Boolean);
    const payload = {
      title,
      body,
      tags,
      source: curSource,
      attachments: attachments.slice(0, 4),
      createdAt: Date.now()
    };

    if (!cfg.token || !baseUrl()) {
      queue.unshift(payload);
      saveQueue();
      clearForm();
      renderList();
      showToast('未登录，已离线暂存；配置服务器登录后将自动上传');
      return;
    }

    $('btn_submit_idea').disabled = true;
    setUploadProgress(true, 10, attachments.length ? `正在上传灵感与 ${attachments.length} 张参考图…` : '正在上传灵感至云端…');
    try {
      const res = await apiUploadWithProgress('/api/ideas/inbox', payload, (pct) => {
        setUploadProgress(true, pct, pct >= 100 ? '上传完成！' : `正在上传 (${pct}%)…`);
      });
      if (res && res.item) {
        remoteItems = [res.item, ...remoteItems.filter((x) => x.id !== res.item.id)];
        saveHistory();
      }
      clearForm();
      showToast('已同步至云端服务器');
      await flushQueueAndRefresh();
    } catch (e) {
      queue.unshift(payload);
      saveQueue();
      clearForm();
      renderList();
      showToast('网络不可用，已离线暂存：' + e.message);
    } finally {
      $('btn_submit_idea').disabled = false;
      setTimeout(() => setUploadProgress(false, 0), 700);
    }
  }

  function clearForm() {
    $('inp_title').value = '';
    $('inp_body').value = '';
    $('inp_tags').value = '';
    attachments = [];
    curSource = 'mobile_note';
    renderAttachments();
  }

  // Wire UI events
  $('btn_paste_memo').onclick = async () => {
    try {
      const txt = await navigator.clipboard.readText();
      if (!txt || !txt.trim()) { showToast('剪贴板为空，请先在手机备忘录复制文本'); return; }
      applyImportedText(txt, 'memo_share');
    } catch (_) {
      $('inp_body').focus();
      showToast('浏览器受限，请直接长按下方文本框粘贴备忘录内容');
    }
  };

  $('inp_memo_file').onchange = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const text = await file.text();
    if (!$('inp_title').value.trim()) $('inp_title').value = file.name.replace(/\.[^.]+$/, '');
    applyImportedText(text, 'memo_file');
    e.target.value = '';
  };

  $('inp_attach_img').onchange = async (e) => {
    const files = [...(e.target.files || [])].slice(0, 4 - attachments.length);
    for (const f of files) {
      const dataUrl = await new Promise((resolve) => {
        const rd = new FileReader();
        rd.onload = () => resolve(rd.result);
        rd.readAsDataURL(f);
      });
      attachments.push({ name: f.name, mime: f.type || 'image/jpeg', dataUrl });
    }
    renderAttachments();
    e.target.value = '';
  };

  $('m_attach_preview').onclick = (e) => {
    const b = e.target.closest('[data-rm-att]');
    if (!b) return;
    attachments.splice(Number(b.dataset.rmAtt), 1);
    renderAttachments();
  };

  $('btn_clear_form').onclick = clearForm;
  $('btn_submit_idea').onclick = submitIdea;
  $('btn_sync_now').onclick = flushQueueAndRefresh;

  $('btn_m_view_list').onclick = () => { listViewMode = 'list'; try { localStorage.setItem('dw_m_view_v1', 'list'); } catch (_) {} renderList(); };
  $('btn_m_view_card').onclick = () => { listViewMode = 'card'; try { localStorage.setItem('dw_m_view_v1', 'card'); } catch (_) {} renderList(); };
  $('m_inbox_list').onclick = (e) => {
    const card = e.target.closest('[data-open-kind]');
    if (!card) return;
    openDetail(card.dataset.openKind, card.dataset.openKey);
  };
  $('btn_close_detail').onclick = () => { $('m_detail_mask').hidden = true; activeDetail = null; };
  $('m_detail_mask').onclick = (e) => { if (e.target.id === 'm_detail_mask') { $('m_detail_mask').hidden = true; activeDetail = null; } };
  $('btn_det_copy').onclick = async () => {
    const txt = ($('det_title').value.trim() ? $('det_title').value.trim() + '\n' : '') + $('det_body').value;
    try { await navigator.clipboard.writeText(txt); showToast('已复制到剪贴板'); } catch (_) { showToast('复制失败'); }
  };
  $('btn_det_save').onclick = async () => {
    if (!activeDetail) return;
    const title = $('det_title').value.trim() || '未命名灵感';
    const body = $('det_body').value;
    const tags = $('det_tags').value.split(/[\s,，、#]+/).map((s) => s.trim()).filter(Boolean);
    if (activeDetail.kind === 'queue') {
      const q = queue[Number(activeDetail.key)];
      if (q) { q.title = title; q.body = body; q.tags = tags; saveQueue(); }
      renderList();
      $('m_detail_mask').hidden = true;
      showToast('已更新离线灵感');
    } else {
      try {
        await apiFetch('/api/ideas/inbox/' + encodeURIComponent(activeDetail.key), { method: 'PATCH', body: JSON.stringify({ title, body, tags }) });
        $('m_detail_mask').hidden = true;
        showToast('已保存修改至云端');
        await flushQueueAndRefresh();
      } catch (e) {
        showToast('保存失败：' + e.message);
      }
    }
  };
  $('btn_det_del').onclick = async () => {
    if (!activeDetail) return;
    if (activeDetail.kind === 'queue') {
      queue.splice(Number(activeDetail.key), 1);
      saveQueue();
      renderList();
      $('m_detail_mask').hidden = true;
      showToast('已删除离线灵感');
    } else {
      try {
        await apiFetch('/api/ideas/inbox/' + encodeURIComponent(activeDetail.key), { method: 'DELETE' }).catch(() => {});
        remoteItems = remoteItems.filter((x) => x.id !== activeDetail.key);
        saveHistory();
        renderList();
        $('m_detail_mask').hidden = true;
        showToast('已删除该条灵感');
      } catch (e) {
        showToast('删除失败：' + e.message);
      }
    }
  };

  const setAuthPanelMode = (mode) => {
    const isSetup = mode === 'setup';
    $('cfg_auth_box').hidden = isSetup;
    $('cfg_setup_box').hidden = !isSetup;
    $('btn_mode_login').classList.toggle('pr', !isSetup);
    $('btn_mode_setup').classList.toggle('pr', isSetup);
  };
  $('btn_mode_login').onclick = () => setAuthPanelMode('login');
  $('btn_mode_setup').onclick = () => setAuthPanelMode('setup');

  const openSettings = () => {
    if ($('cfg_provider')) $('cfg_provider').value = cfg.provider || 'nas';
    $('cfg_url').value = cfg.serverUrl || '';
    $('cfg_user').value = cfg.user?.username || '';
    $('cfg_msg').hidden = true;
    setAuthPanelMode('login');
    $('m_settings_mask').hidden = false;
  };
  $('btn_open_settings').onclick = openSettings;
  $('btn_close_settings').onclick = () => { $('m_settings_mask').hidden = true; };

  $('btn_test_srv').onclick = async () => {
    cfg.provider = $('cfg_provider')?.value || 'nas';
    cfg.serverUrl = $('cfg_url').value.trim();
    saveCfg();
    $('cfg_health').textContent = '探测中…';
    try {
      const r = await apiFetch('/api/health');
      $('cfg_health').textContent = `在线 (v${r.version || '2.0'})${r.initialized === false ? ' · 尚未初始化管理员' : ''}`;
      if (r.initialized === false) setAuthPanelMode('setup');
    } catch (e) {
      $('cfg_health').textContent = '连接失败：' + e.message;
    }
  };

  $('btn_setup_admin').onclick = async () => {
    cfg.provider = $('cfg_provider')?.value || 'nas';
    cfg.serverUrl = $('cfg_url').value.trim();
    const username = $('cfg_su_user').value.trim();
    const displayName = $('cfg_su_name').value.trim();
    const password = $('cfg_su_pass').value;
    const msg = $('cfg_msg');
    try {
      const r = await apiFetch('/api/auth/setup', { method: 'POST', body: JSON.stringify({ username, displayName, password }) });
      cfg.token = r.token;
      cfg.user = r.user;
      saveCfg();
      msg.className = 'm-msg ok';
      msg.textContent = '管理员初始化成功并已登录：' + (r.user.displayName || r.user.username);
      msg.hidden = false;
      $('cfg_su_pass').value = '';
      await flushQueueAndRefresh();
      setTimeout(() => { $('m_settings_mask').hidden = true; }, 600);
    } catch (e) {
      msg.className = 'm-msg err';
      msg.textContent = '初始化失败：' + e.message;
      msg.hidden = false;
    }
  };

  $('btn_login').onclick = async () => {
    cfg.serverUrl = $('cfg_url').value.trim();
    const username = $('cfg_user').value.trim();
    const password = $('cfg_pass').value;
    const msg = $('cfg_msg');
    try {
      const r = await apiFetch('/api/auth/login', { method: 'POST', body: JSON.stringify({ username, password }) });
      cfg.token = r.token;
      cfg.user = r.user;
      saveCfg();
      msg.className = 'm-msg ok';
      msg.textContent = '登录成功：' + (r.user.displayName || r.user.username);
      msg.hidden = false;
      $('cfg_pass').value = '';
      await flushQueueAndRefresh();
      setTimeout(() => { $('m_settings_mask').hidden = true; }, 600);
    } catch (e) {
      msg.className = 'm-msg err';
      msg.textContent = '登录失败：' + e.message;
      msg.hidden = false;
    }
  };

  $('btn_logout').onclick = () => {
    cfg.token = '';
    cfg.user = null;
    saveCfg();
    remoteItems = [];
    renderList();
    showToast('已退出账号');
  };

  // Bottom nav for outer screen
  document.querySelectorAll('.m-nav button').forEach((btn) => {
    btn.onclick = () => {
      const tab = btn.dataset.tab;
      if (tab === 'settings') { openSettings(); return; }
      document.querySelectorAll('.m-nav button').forEach((b) => b.classList.toggle('on', b === btn));
      document.querySelectorAll('.m-pane').forEach((p) => p.classList.toggle('active', p.dataset.pane === tab));
    };
  });

  // Handle Web Share Target / Android Intent query params (?title=...&text=...&url=...)
  const qs = new URLSearchParams(location.search);
  const sharedText = [qs.get('title'), qs.get('text'), qs.get('url')].filter(Boolean).join('\n');
  if (sharedText) {
    applyImportedText(sharedText, 'memo_share');
    history.replaceState({}, '', location.pathname);
  }

  // Register PWA Service Worker
  if ('serviceWorker' in navigator && /^https?:/i.test(location.protocol)) {
    navigator.serviceWorker.register('./sw.js').catch(() => {});
  }

  window.addEventListener('online', flushQueueAndRefresh);
  renderList();
  flushQueueAndRefresh();
})();

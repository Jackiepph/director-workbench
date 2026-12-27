/*
 * 导演工作台 · Director Workbench (DWB)
 * Copyright (c) 2026 二次元bug
 * Repository: https://github.com/Jackiepph/director-workbench
 * License: PolyForm-Noncommercial-1.0.0 (Non-Commercial Open Source)
 */
/* 导演工作台 · 社区公告、版本更新检测 & 关于与赞赏支持模块 (二次元bug) */
(function (root) {
  'use strict';
  if (root.DW_COMMUNITY) return;

  const REPO_URL = 'https://github.com/Jackiepph/director-workbench';
  const RELEASES_URL = 'https://github.com/Jackiepph/director-workbench/releases';
  const BILI_URL = 'https://space.bilibili.com/256773874';
  const PROMO_URL = 'https://www.bilibili.com/video/BV1LPU6zkEFi/';
  const YT_PROMO_URL = 'https://youtu.be/Q3T2bKX34ks';
  const QQ_GROUP = '1135832438';
  const SEEN_KEY = 'dw_notice_seen_ids_v1';
  const CACHE_KEY = 'dw_notice_cache_v1';

  const getLang = () => (root.DW_I18N?.getLang?.() || (typeof S !== 'undefined' && S.lang) || localStorage.getItem('dw_lang') || 'zh');
  const tr = (s) => (root.DW_I18N?.t ? root.DW_I18N.t(s) : s);

  const state = {
    currentVersion: '1.37.0',
    notice: null,
    hasUpdate: false,
    unread: false,
    checked: false,
    fetchSeq: 0
  };

  function escHtml(s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, m => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[m]));
  }

  function openLink(url) {
    if (!url || !/^https?:\/\//i.test(url)) return;
    if (root.dwDesktop?.openExternal) {
      root.dwDesktop.openExternal(url).catch(() => root.open(url, '_blank', 'noopener'));
    } else {
      root.open(url, '_blank', 'noopener');
    }
  }

  function compareVer(a, b) {
    const pa = String(a || '').replace(/^v/i, '').split('.').map(n => parseInt(n, 10) || 0);
    const pb = String(b || '').replace(/^v/i, '').split('.').map(n => parseInt(n, 10) || 0);
    for (let i = 0; i < Math.max(pa.length, pb.length, 3); i++) {
      const da = pa[i] || 0, db = pb[i] || 0;
      if (da !== db) return da - db;
    }
    return 0;
  }

  function getSeenIds() {
    try { return new Set(JSON.parse(localStorage.getItem(SEEN_KEY) || '[]')); } catch (_) { return new Set(); }
  }
  function markSeen(id) {
    if (!id) return;
    try {
      const s = getSeenIds();
      s.add(id);
      localStorage.setItem(SEEN_KEY, JSON.stringify([...s].slice(-40)));
    } catch (_) {}
    state.unread = false;
    updateMenubarBadge();
  }

  function ensureStyle() {
    if (document.getElementById('dw_community_css')) return;
    const css = `
      .dw-cm-bar{display:inline-flex;align-items:center;gap:5px;margin:0 8px 0 4px;flex:none;-webkit-app-region:no-drag}
      .dw-cm-btn{position:relative;height:21px;padding:0 8px;border-radius:5px;border:1px solid rgba(255,255,255,.11);background:rgba(255,255,255,.04);color:var(--tx2,#a8b3bf);font-size:11px;line-height:19px;cursor:pointer;display:inline-flex;align-items:center;gap:4px;transition:all .16s ease;white-space:nowrap}
      .dw-cm-btn:hover{border-color:rgba(46,230,200,.48);color:#eef6fa;background:rgba(46,230,200,.10)}
      .dw-cm-btn.coffee:hover{border-color:rgba(251,191,36,.52);color:#fde68a;background:rgba(251,191,36,.10)}
      .dw-cm-dot{position:absolute;top:-2px;right:-2px;width:7px;height:7px;border-radius:50%;background:#2ee6c8;box-shadow:0 0 8px rgba(46,230,200,.9);display:none}
      .dw-cm-btn.unread .dw-cm-dot{display:block}
      .dw-cm-mask{position:fixed;inset:0;z-index:2147483647!important;background:rgba(4,7,12,.76);backdrop-filter:blur(8px);display:flex;align-items:center;justify-content:center;padding:20px;opacity:1}
      @keyframes dwCmFade{from{opacity:0}to{opacity:1}}
      .dw-cm-card{width:min(560px,94vw);max-height:92vh;overflow:auto;background:linear-gradient(180deg,#151b23 0%,#10151c 100%);border:1px solid rgba(110,215,255,.20);border-radius:14px;box-shadow:0 24px 70px rgba(0,0,0,.68);color:#e6eef6;padding:18px 22px 16px;position:relative}
      .dw-cm-head{display:flex;align-items:flex-start;justify-content:space-between;gap:12px;margin-bottom:10px}
      .dw-cm-title{font-size:17px;font-weight:700;color:#f5f9ff;line-height:1.35;margin:0}
      .dw-cm-sub{font-size:12px;color:#8ea1b5;margin-top:4px}
      .dw-cm-pill{display:inline-flex;align-items:center;gap:4px;font-size:11px;padding:2px 8px;border-radius:999px;background:rgba(46,230,200,.12);border:1px solid rgba(46,230,200,.32);color:#5eead4;font-weight:600;margin-left:8px;vertical-align:middle}
      .dw-cm-pill.warn{background:rgba(251,191,36,.14);border-color:rgba(251,191,36,.38);color:#fcd34d}
      .dw-cm-x{width:28px;height:28px;border-radius:8px;border:1px solid rgba(255,255,255,.10);background:rgba(255,255,255,.04);color:#9aa8b8;cursor:pointer;font-size:14px;display:inline-flex;align-items:center;justify-content:center;flex:none}
      .dw-cm-x:hover{color:#fff;border-color:rgba(255,255,255,.28)}
      .dw-cm-intro{font-size:12.5px;line-height:1.65;color:#c3d0de;margin:0 0 10px;padding:9px 12px;border-radius:10px;background:rgba(255,255,255,.03);border:1px solid rgba(255,255,255,.07)}
      .dw-cm-links{display:flex;flex-wrap:wrap;gap:7px;margin:0 0 12px}
      .dw-cm-link{height:28px;padding:0 10px;border-radius:8px;border:1px solid rgba(110,215,255,.22);background:rgba(46,230,200,.07);color:#8be9fd;font-size:12px;cursor:pointer;display:inline-flex;align-items:center;gap:6px;text-decoration:none}
      .dw-cm-link:hover{background:rgba(46,230,200,.16);border-color:#2ee6c8;color:#fff}
      .dw-cm-qrs{display:grid;grid-template-columns:1fr 1fr;gap:12px;margin:2px 0 10px}
      .dw-cm-qrbox{background:rgba(9,13,19,.85);border:1px solid rgba(255,255,255,.09);border-radius:12px;padding:10px;text-align:center}
      .dw-cm-qrbox img{width:156px;height:156px;max-width:100%;object-fit:contain;border-radius:10px;display:block;margin:0 auto 7px;background:#111}
      .dw-cm-qrtag{font-size:12px;font-weight:600;color:#dce8f5}
      .dw-cm-qrtag.wx{color:#4ade80}
      .dw-cm-qrtag.ali{color:#60a5fa}
      .dw-cm-qrsub{font-size:11px;color:#7f91a5;margin-top:2px}
      .dw-cm-note{font-size:11.5px;color:#8fa2b6;line-height:1.55;text-align:center;margin:0 0 10px}
      .dw-cm-body{font-size:13.5px;line-height:1.78;color:#d5e1ed;margin:6px 0 16px}
      .dw-cm-body p{margin:0 0 8px}
      .dw-cm-foot{display:flex;align-items:center;justify-content:space-between;gap:10px;flex-wrap:wrap;padding-top:12px;border-top:1px solid rgba(255,255,255,.08)}
      .dw-cm-acts{display:flex;align-items:center;gap:8px;flex-wrap:wrap}
      .dw-cm-act{height:32px;padding:0 14px;border-radius:8px;border:1px solid rgba(255,255,255,.14);background:rgba(255,255,255,.06);color:#e6eef6;font-size:12.5px;cursor:pointer}
      .dw-cm-act:hover{border-color:rgba(255,255,255,.32);background:rgba(255,255,255,.11)}
      .dw-cm-act.primary{background:linear-gradient(135deg,#25c9b0,#1ba39c);border-color:transparent;color:#061317;font-weight:700}
      .dw-cm-act.primary:hover{filter:brightness(1.08)}
      .dw-cm-loading{display:flex;align-items:center;gap:12px;padding:18px 16px;border-radius:10px;background:rgba(46,230,200,.06);border:1px solid rgba(46,230,200,.22);color:#cfe4f2;font-size:13.5px}
      .dw-cm-spin{width:18px;height:18px;border-radius:50%;border:2px solid rgba(46,230,200,.25);border-top-color:#2ee6c8;animation:dwCmSpin .75s linear infinite;flex:none}
      @keyframes dwCmSpin{to{transform:rotate(360deg)}}
      .dw-cm-link.copied{border-color:#4ade80;background:rgba(74,222,128,.16);color:#bbf7d0}
    `;
    const s = document.createElement('style');
    s.id = 'dw_community_css';
    s.textContent = css;
    document.head.appendChild(s);
  }

  let escHandler = null;
  function notifyNativeViews() {
    try { root.DWScoreSlot?.schedule?.(); } catch (_) {}
    try { root.__dwSyncEmbedOverlay?.(); } catch (_) {}
  }
  function closeModal() {
    state.fetchSeq += 1;
    if (escHandler) {
      window.removeEventListener('keydown', escHandler, true);
      escHandler = null;
    }
    document.getElementById('dw_community_modal')?.remove();
    notifyNativeViews();
  }
  function mountModal(mask) {
    mask.dataset.dwOverlay = '1';
    document.body.appendChild(mask);
    if (escHandler) window.removeEventListener('keydown', escHandler, true);
    escHandler = (e) => {
      if (e.key === 'Escape' && document.getElementById('dw_community_modal')) {
        e.preventDefault();
        e.stopPropagation();
        closeModal();
      }
    };
    window.addEventListener('keydown', escHandler, true);
    try { window.focus(); } catch (_) {}
    notifyNativeViews();
  }

  function showToast(msg, kind) {
    try {
      if (typeof toast === 'function') { toast(msg, kind); return; }
      if (typeof root.toast === 'function') { root.toast(msg, kind); return; }
    } catch (_) {}
  }

  function openSupportModal() {
    ensureStyle();
    closeModal();
    const lang = getLang();
    const isZh = lang === 'zh';
    const ver = new URLSearchParams(location.search).get('v') || state.currentVersion.replace(/\.0$/, '');
    const repoUrl = isZh ? REPO_URL : (REPO_URL + '/blob/main/README.en.md');
    const mask = document.createElement('div');
    mask.className = 'dw-cm-mask';
    mask.id = 'dw_community_modal';
    mask.innerHTML = `
      <div class="dw-cm-card" role="dialog" aria-label="${escHtml(tr('关于导演工作台与支持作者'))}">
        <div class="dw-cm-head">
          <div style="display:flex;align-items:center;gap:12px">
            <img src="assets/app-icon.png" alt="DWB" style="width:42px;height:42px;border-radius:10px;flex:none" />
            <div>
              <h3 class="dw-cm-title">${escHtml(isZh ? `导演工作台 · Director Workbench (DWB) V${ver}` : `Director Workbench (DWB) V${ver}`)}<span class="dw-cm-pill">${escHtml(tr('开源免费'))}</span></h3>
              <div class="dw-cm-sub">${escHtml(tr('把导演的思维，写成自己的工具 · 作者：二次元bug（一位在 AI 时代探索的动画人）'))}</div>
            </div>
          </div>
          <button type="button" class="dw-cm-x" data-cm-close title="${escHtml(tr('关闭'))}">✕</button>
        </div>

        <div class="dw-cm-intro">
          ${escHtml(tr('覆盖「00 创意 → 09 声场配乐台」全流程动画导演管线，内置专业审片灯箱（洋葱皮 / 2.39:1 安全框 / 手绘帧批注）、NLE 非编时间轴、跨环节血缘联动与无限画布。'))}<br>
          <span style="color:#fcd34d">${escHtml(tr('★ 官方开源渠道永久免费、无任何功能解锁门槛，谨防闲鱼 / 淘宝付费倒卖上当。'))}</span>
        </div>

        <div class="dw-cm-links">
          ${isZh
            ? `<button type="button" class="dw-cm-link" data-cm-url="${PROMO_URL}">🎬 官方宣传片 (B站)</button>
               <button type="button" class="dw-cm-link" data-cm-url="${YT_PROMO_URL}">▶️ YouTube 英文宣传片</button>`
            : `<button type="button" class="dw-cm-link" data-cm-url="${YT_PROMO_URL}">${escHtml(tr('🎬 官方宣传片 (YouTube)'))}</button>
               <button type="button" class="dw-cm-link" data-cm-url="${PROMO_URL}">${escHtml(tr('🎬 官方宣传片 (B站)'))}</button>`}
          <button type="button" class="dw-cm-link" data-cm-url="${repoUrl}">${escHtml(tr('⭐ GitHub 开源仓库'))}</button>
          <button type="button" class="dw-cm-link" data-cm-url="${RELEASES_URL}">${escHtml(tr('📦 最新版下载 (Releases)'))}</button>
          <button type="button" class="dw-cm-link" data-cm-url="${BILI_URL}">${escHtml(tr('📺 B站主页 · 二次元bug'))}</button>
          <button type="button" class="dw-cm-link" data-cm-copy="${QQ_GROUP}" data-cm-copy-label="${escHtml(tr('QQ 交流群号'))}">${escHtml(tr('👥 QQ 交流群：'))}${QQ_GROUP}${escHtml(tr('（点击复制）'))}</button>
        </div>

        <div class="dw-cm-qrs">
          <div class="dw-cm-qrbox">
            <img src="assets/qr-wechat.png" alt="${escHtml(tr('微信赞赏码'))}" />
            <div class="dw-cm-qrtag wx">${escHtml(tr('微信赞赏'))}</div>
            <div class="dw-cm-qrsub">${escHtml(tr('随缘投喂一杯咖啡 ☕'))}</div>
          </div>
          <div class="dw-cm-qrbox">
            <img src="assets/qr-alipay.png" alt="${escHtml(tr('支付宝收款码'))}" />
            <div class="dw-cm-qrtag ali">${escHtml(tr('支付宝支持'))}</div>
            <div class="dw-cm-qrsub">${escHtml(tr('支持继续做动画与工具'))}</div>
          </div>
        </div>

        <p class="dw-cm-note">${escHtml(tr('工具完全免费开源，自愿赞赏无任何附加权益；感谢每一位动画同行与创作者的支持！'))}<br>Copyright © 2026 二次元bug (Jackiepph) · Non-Commercial Open Source</p>

        <div class="dw-cm-foot">
          <button type="button" class="dw-cm-act" data-cm-check-notice>${escHtml(tr('📢 检查公告与新版本'))}</button>
          <button type="button" class="dw-cm-act primary" data-cm-close>${escHtml(tr('关闭'))}</button>
        </div>
      </div>`;

    mask.addEventListener('click', (e) => {
      if (e.target === mask || e.target.closest('[data-cm-close]')) { closeModal(); return; }
      const u = e.target.closest('[data-cm-url]');
      if (u) {
        const orig = u.textContent;
        u.textContent = tr('↗ 正在浏览器打开…');
        openLink(u.dataset.cmUrl);
        setTimeout(() => { if (u.isConnected) u.textContent = orig; }, 1400);
        return;
      }
      const cp = e.target.closest('[data-cm-copy]');
      if (cp) {
        const label = cp.dataset.cmCopyLabel || tr('号码');
        const orig = cp.textContent;
        const done = () => {
          cp.classList.add('copied');
          cp.textContent = tr('✅ 已复制 ') + label + ': ' + cp.dataset.cmCopy;
          showToast(tr('已复制 ') + label + ': ' + cp.dataset.cmCopy, 'ok');
          setTimeout(() => { if (cp.isConnected) { cp.classList.remove('copied'); cp.textContent = orig; } }, 1800);
        };
        if (navigator.clipboard?.writeText) {
          navigator.clipboard.writeText(cp.dataset.cmCopy).then(done).catch(done);
        } else {
          done();
        }
        return;
      }
      if (e.target.closest('[data-cm-check-notice]')) {
        checkNotice({ manual: true });
      }
    });
    mountModal(mask);
  }

  function openNoticeLoadingModal() {
    ensureStyle();
    document.getElementById('dw_community_modal')?.remove();
    const mask = document.createElement('div');
    mask.className = 'dw-cm-mask';
    mask.id = 'dw_community_modal';
    mask.innerHTML = `
      <div class="dw-cm-card" role="dialog" aria-label="${escHtml(tr('正在检查公告与版本更新'))}">
        <div class="dw-cm-head">
          <div>
            <h3 class="dw-cm-title">${escHtml(tr('公告与版本检查'))}<span class="dw-cm-pill">${escHtml(tr('当前版本'))} V${escHtml(state.currentVersion)}</span></h3>
            <div class="dw-cm-sub">${escHtml(tr('正在连接公告源，请稍候…'))}</div>
          </div>
          <button type="button" class="dw-cm-x" data-cm-close title="${escHtml(tr('取消'))}">✕</button>
        </div>
        <div class="dw-cm-loading">
          <span class="dw-cm-spin"></span>
          <span>${escHtml(tr('正在检查最新公告与版本更新（若离线或仓库暂未公开，数秒后自动显示离线提示）…'))}</span>
        </div>
        <div class="dw-cm-foot" style="margin-top:16px">
          <button type="button" class="dw-cm-act" data-cm-support>${escHtml(tr('← 返回关于与支持'))}</button>
          <button type="button" class="dw-cm-act" data-cm-close>${escHtml(tr('取消'))}</button>
        </div>
      </div>`;
    mask.addEventListener('click', (e) => {
      if (e.target === mask || e.target.closest('[data-cm-close]')) { closeModal(); return; }
      if (e.target.closest('[data-cm-support]')) { openSupportModal(); }
    });
    mountModal(mask);
  }

  function openNoticeModal(notice, opts = {}) {
    ensureStyle();
    document.getElementById('dw_community_modal')?.remove();
    const lang = getLang();
    const loc = (notice && lang !== 'zh' && notice.i18n && (notice.i18n[lang] || notice.i18n.en)) || null;
    const nTitle = loc?.title || (notice?.title ? tr(notice.title) : '');
    const nBody = (loc?.body && loc.body.length) ? loc.body : (notice?.body || []).map(line => tr(line));
    const nActions = (loc?.actions && loc.actions.length) ? loc.actions : (notice?.actions || []).map(a => ({ ...a, label: tr(a.label) }));

    const isOffline = !notice;
    const hasNewVer = Boolean(notice?.latestVersion && compareVer(notice.latestVersion, state.currentVersion) > 0);
    const pillHtml = hasNewVer
      ? `<span class="dw-cm-pill warn">${escHtml(tr('发现新版本'))} V${escHtml(notice.latestVersion)}</span>`
      : `<span class="dw-cm-pill">${escHtml(tr('当前版本'))} V${escHtml(state.currentVersion)}</span>`;

    const bodyHtml = isOffline
      ? `<p>${escHtml(tr('当前未能连接到公告源（可能处于离线或网络受限环境），软件本地全部功能可正常使用。'))}</p>
         <p style="color:#8ea1b5">${escHtml(tr('你也可以随时前往 GitHub 仓库查看最新版本与更新日志。'))}</p>`
      : nBody.map(line => `<p>${escHtml(line)}</p>`).join('');

    const actions = isOffline
      ? [{ label: tr('前往 GitHub Releases'), url: RELEASES_URL }]
      : (nActions.length ? nActions : (hasNewVer ? [{ label: tr('前往下载新版本'), url: RELEASES_URL }] : []));

    const subText = (notice?.publishedAt ? `${tr('发布日期：')}${notice.publishedAt} · ` : '') + tr('来自 二次元bug 的同步公告');

    const mask = document.createElement('div');
    mask.className = 'dw-cm-mask';
    mask.id = 'dw_community_modal';
    mask.innerHTML = `
      <div class="dw-cm-card" role="dialog" aria-label="${escHtml(tr('公告与版本更新'))}">
        <div class="dw-cm-head">
          <div>
            <h3 class="dw-cm-title">${escHtml(isOffline ? tr('公告与版本检查') : nTitle)}${pillHtml}</h3>
            <div class="dw-cm-sub">${escHtml(subText)}</div>
          </div>
          <button type="button" class="dw-cm-x" data-cm-close title="${escHtml(tr('关闭'))}">✕</button>
        </div>

        <div class="dw-cm-body">${bodyHtml}</div>

        <div class="dw-cm-foot">
          <div class="dw-cm-acts">
            <button type="button" class="dw-cm-act" data-cm-support>${escHtml(tr('☕ 关于与支持'))}</button>
            ${actions.map(a => `<button type="button" class="dw-cm-act" data-cm-url="${escHtml(a.url)}">${escHtml(a.label)}</button>`).join('')}
          </div>
          <button type="button" class="dw-cm-act primary" data-cm-ack>${escHtml(notice ? tr('我知道了') : tr('关闭'))}</button>
        </div>
      </div>`;

    mask.addEventListener('click', (e) => {
      if (e.target === mask || e.target.closest('[data-cm-close]') || e.target.closest('[data-cm-ack]')) {
        if (notice?.id) markSeen(notice.id);
        closeModal();
        return;
      }
      const u = e.target.closest('[data-cm-url]');
      if (u) { openLink(u.dataset.cmUrl); return; }
      if (e.target.closest('[data-cm-support]')) {
        if (notice?.id) markSeen(notice.id);
        openSupportModal();
      }
    });
    mountModal(mask);
  }

  async function checkNotice(opts = {}) {
    const manual = Boolean(opts.manual);
    if (!root.dwDesktop?.fetchNotice) {
      if (manual) openNoticeModal(state.notice, { manual: true });
      return;
    }
    const seq = ++state.fetchSeq;
    if (manual) openNoticeLoadingModal();
    try {
      const res = await root.dwDesktop.fetchNotice({ manual });
      if (res?.currentVersion) state.currentVersion = res.currentVersion;
      state.checked = true;
      if (manual && seq !== state.fetchSeq) return; // User already closed or navigated away
      if (res?.ok && res.notice) {
        state.notice = res.notice;
        try { localStorage.setItem(CACHE_KEY, JSON.stringify(res.notice)); } catch (_) {}
        state.hasUpdate = Boolean(res.notice.latestVersion && compareVer(res.notice.latestVersion, state.currentVersion) > 0);
        const seen = getSeenIds();
        state.unread = !seen.has(res.notice.id) || res.notice.forceShow;
        updateMenubarBadge();
        if (manual || state.unread) {
          openNoticeModal(res.notice, { manual });
        }
      } else {
        // Offline or repo notice.json not yet published: stay completely silent on auto-boot!
        if (manual) {
          let cached = null;
          try { cached = JSON.parse(localStorage.getItem(CACHE_KEY) || 'null'); } catch (_) {}
          openNoticeModal(cached, { manual: true });
        }
      }
    } catch (_) {
      if (manual && seq === state.fetchSeq) openNoticeModal(null, { manual: true });
    }
  }

  function updateMenubarBadge() {
    const btn = document.querySelector('#menubar .dw-cm-btn[data-cm-notice]');
    if (!btn) return;
    btn.classList.toggle('unread', Boolean(state.unread));
    if (state.hasUpdate && state.notice?.latestVersion) {
      btn.title = `${tr('发现新版本')} V${state.notice.latestVersion} · ${tr('查看官方公告与版本更新')}`;
    } else {
      btn.title = tr('查看官方公告与版本更新');
    }
  }

  function syncBrandLabels() {
    const ver = new URLSearchParams(location.search).get('v') || state.currentVersion.replace(/\.0$/, '');
    const mh = document.querySelector('#menubar .mhint') || document.getElementById('mhint');
    if (mh && mh.textContent) {
      const next = mh.textContent.replace(/\bDCTW\b/g, 'DWB');
      if (next !== mh.textContent) mh.textContent = next;
    }
    if (document.title) {
      const lang = getLang();
      let t = document.title.replace(/\bDCTW\b/g, 'DWB');
      if (lang === 'zh' && /^导演工作台\s+V[\d.]+$/i.test(t.trim())) {
        t = `导演工作台 · DWB V${ver}`;
      } else if (lang !== 'zh' && /^导演工作台(?:\s*·\s*DWB)?\s+V[\d.]+$/i.test(t.trim())) {
        t = `${tr('导演工作台')} · DWB V${ver}`;
      }
      if (t !== document.title) document.title = t;
    }
  }

  let mbObserver = null;
  function mountMenubarButtons() {
    ensureStyle();
    syncBrandLabels();
    const mb = document.getElementById('menubar');
    if (!mb) return;
    if (!mbObserver) {
      mbObserver = new MutationObserver(() => {
        syncBrandLabels();
        if (!mb.querySelector('.dw-cm-bar')) mountMenubarButtons();
      });
      mbObserver.observe(mb, { childList: true, subtree: true, characterData: true });
    }
    if (mb.querySelector('.dw-cm-bar')) {
      updateMenubarBadge();
      return;
    }
    const bar = document.createElement('div');
    bar.className = 'dw-cm-bar';
    bar.innerHTML = `
      <button type="button" class="dw-cm-btn${state.unread ? ' unread' : ''}" data-cm-notice title="查看官方公告与版本更新">📢 公告<span class="dw-cm-dot"></span></button>
      <button type="button" class="dw-cm-btn coffee" data-cm-support title="关于导演工作台与随缘支持作者">☕ 支持</button>
    `;
    bar.addEventListener('click', (e) => {
      e.stopPropagation();
      if (e.target.closest('[data-cm-notice]')) checkNotice({ manual: true });
      else if (e.target.closest('[data-cm-support]')) openSupportModal();
    });
    // Insert cleanly right before workspace switcher (.wsq) or search button (.v28-search) so menubar alignment stays pixel-tight!
    const anchor = mb.querySelector('.wsq, .v28-search, .win-ctrls, .wctrls, .mb-win');
    if (anchor) mb.insertBefore(bar, anchor);
    else mb.appendChild(bar);
    updateMenubarBadge();
  }

  function installHooks() {
    // Upgrade existing ACT.about so "帮助 -> 关于导演工作台" opens the unified Support & About dialog!
    const wireAct = () => {
      const A_ = typeof ACT !== 'undefined' ? ACT : root.ACT;
      if (A_) {
        A_.about = () => openSupportModal();
        A_.openNotice = () => checkNotice({ manual: true });
        A_.openSupport = () => openSupportModal();
      }
      mountMenubarButtons();
    };
    wireAct();
    setTimeout(wireAct, 400);
    setTimeout(wireAct, 1500);
    root.DW_RUNTIME?.on?.('render:after', mountMenubarButtons);

    // Non-blocking background check 2.2s after launch (strictly silent if offline or already seen!)
    setTimeout(() => { checkNotice({ manual: false }); }, 2200);
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', installHooks);
  } else {
    installHooks();
  }

  root.DW_COMMUNITY = {
    state,
    openSupportModal,
    openNoticeModal,
    checkNotice
  };
})(typeof window !== 'undefined' ? window : globalThis);

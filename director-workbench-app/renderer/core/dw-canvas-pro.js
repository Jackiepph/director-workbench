/*
 * 导演工作台 · Director Workbench (DWB)
 * Copyright (c) 2026 二次元bug
 * Repository: https://github.com/Jackiepph/director-workbench
 * License: PolyForm-Noncommercial-1.0.0 (Non-Commercial Open Source)
 */
/* 导演工作台 · Phase 4 专业无限节点画布增强：视口小地图 + 编组 + 旁路 Bypass + 双击快捷建节点 + SSE 流式预览与毫秒级取消 */
(function (root) {
  'use strict';
  if (root.DW_CANVAS_PRO) return;

  const activeStreams = new Map();
  const groups = [];
  let streamSubscribed = false;

  function ensureStyle() {
    if (document.getElementById('dw_canvas_pro_css')) return;
    const s = document.createElement('style');
    s.id = 'dw_canvas_pro_css';
    s.textContent = `
      .dw-cv-minimap{position:absolute;left:14px;bottom:14px;z-index:30;background:rgba(12,15,19,.86);border:1px solid var(--studio-ac-line,rgba(46,230,200,.35));border-radius:10px;padding:6px;backdrop-filter:blur(6px);box-shadow:0 8px 28px rgba(0,0,0,.5);display:flex;flex-direction:column;gap:4px}
      .dw-cv-minimap-h{display:flex;align-items:center;justify-content:space-between;font-size:10px;color:#9aa4b2}
      .dw-cv-minimap canvas{display:block;border-radius:6px;background:#090b0e;cursor:pointer}
      .dw-cv-group{position:absolute;border:1.5px dashed rgba(46,230,200,.55);background:rgba(46,230,200,.06);border-radius:12px;pointer-events:none;z-index:1}
      .dw-cv-group-lab{position:absolute;top:-22px;left:6px;padding:2px 8px;border-radius:6px;background:#10151b;border:1px solid rgba(46,230,200,.4);color:#2ee6c8;font-size:11px;pointer-events:auto;cursor:pointer}
      .cv-node.dw-node-bypass{opacity:.46!important;filter:grayscale(.65)}
      .cv-node.dw-node-bypass::after{content:"BYPASS";position:absolute;top:6px;right:6px;padding:1px 6px;border-radius:4px;background:rgba(232,163,61,.22);border:1px solid rgba(232,163,61,.55);color:#fcd34d;font-size:10px;font-weight:700;pointer-events:none}
      .dw-cv-quickmenu{position:fixed;z-index:10000;min-width:210px;background:var(--panel,#16191d);border:1px solid var(--studio-ac-line,rgba(46,230,200,.4));border-radius:10px;padding:6px;box-shadow:0 12px 36px rgba(0,0,0,.6);display:flex;flex-direction:column;gap:3px}
      .dw-cv-quickmenu input{background:#0d1014;border:1px solid var(--line,#2a2f36);color:var(--tx,#eef2f5);border-radius:6px;padding:5px 8px;font-size:12px;outline:none;margin-bottom:4px}
      .dw-cv-quickmenu button{border:0;background:transparent;color:var(--tx,#eef2f5);text-align:left;padding:6px 8px;border-radius:6px;font-size:12px;cursor:pointer;display:flex;justify-content:space-between}
      .dw-cv-quickmenu button:hover{background:rgba(46,230,200,.14);color:#2ee6c8}
      .dw-stream-box{margin-top:6px;padding:6px 8px;border-radius:7px;background:rgba(10,14,18,.88);border:1px solid rgba(46,230,200,.3);font-size:11px;line-height:1.45;color:#dbe4ee;max-height:120px;overflow:auto;white-space:pre-wrap}
      .dw-stream-stop{margin-left:6px;padding:2px 8px;border-radius:5px;border:1px solid rgba(229,96,79,.55);background:rgba(229,96,79,.16);color:#fca5a5;font-size:11px;cursor:pointer}
    `;
    (document.head || document.documentElement).appendChild(s);
  }

  /* ---- 1. Viewport Minimap ---- */
  function renderMinimap() {
    const host = document.getElementById('cv_host');
    const world = document.getElementById('cv_world');
    if (!host || !world) return;
    ensureStyle();
    let mm = document.getElementById('dw_cv_minimap');
    if (!mm) {
      mm = document.createElement('div');
      mm.id = 'dw_cv_minimap';
      mm.className = 'dw-cv-minimap';
      mm.innerHTML = `<div class="dw-cv-minimap-h"><span>画布导航</span><button type="button" id="dw_mm_fit" style="border:0;background:transparent;color:#2ee6c8;cursor:pointer;font-size:10px;padding:0">适配全图</button></div><canvas width="176" height="104"></canvas>`;
      host.appendChild(mm);
      mm.querySelector('#dw_mm_fit')?.addEventListener('click', fitViewToNodes);
    }
    const cv = mm.querySelector('canvas');
    const ctx = cv.getContext('2d');
    if (!ctx) return;
    const nodes = [...world.querySelectorAll('.cv-node')];
    ctx.clearRect(0, 0, cv.width, cv.height);
    if (!nodes.length) return;

    let minX = Infinity, minY = Infinity, maxX = -Infinity, maxY = -Infinity;
    const rects = nodes.map((n) => {
      const x = parseFloat(n.style.left) || n.offsetLeft || 0;
      const y = parseFloat(n.style.top) || n.offsetTop || 0;
      const w = n.offsetWidth || 220;
      const h = n.offsetHeight || 140;
      minX = Math.min(minX, x); minY = Math.min(minY, y);
      maxX = Math.max(maxX, x + w); maxY = Math.max(maxY, y + h);
      return { x, y, w, h, sel: n.classList.contains('sel'), bypass: n.classList.contains('dw-node-bypass') };
    });
    const spanW = Math.max(400, maxX - minX + 120);
    const spanH = Math.max(300, maxY - minY + 120);
    const scale = Math.min((cv.width - 12) / spanW, (cv.height - 12) / spanH);

    for (const r of rects) {
      const rx = 6 + (r.x - minX + 60) * scale;
      const ry = 6 + (r.y - minY + 60) * scale;
      const rw = Math.max(5, r.w * scale);
      const rh = Math.max(4, r.h * scale);
      ctx.fillStyle = r.sel ? '#2ee6c8' : r.bypass ? 'rgba(232,163,61,.45)' : 'rgba(148,163,184,.48)';
      ctx.fillRect(rx, ry, rw, rh);
    }
    updateGroupBoxes();
  }

  function fitViewToNodes() {
    const btn = document.querySelector('#cv_tb [data-act="fit"], #cv_fit');
    if (btn) btn.click();
    else {
      const host = document.getElementById('cv_host');
      if (host) { host.scrollLeft = 0; host.scrollTop = 0; }
    }
  }

  /* ---- 2. Visual Node Groups (Ctrl+G) & Bypass (Ctrl+Shift+D) ---- */
  function groupSelected() {
    const world = document.getElementById('cv_world');
    if (!world) return;
    const sel = [...world.querySelectorAll('.cv-node.sel')];
    if (sel.length < 2) {
      root.toast?.('请先框选或选中至少 2 个节点再编组 (Ctrl+G)');
      return;
    }
    groups.push({ id: 'grp_' + Date.now(), label: `节点组 ${groups.length + 1}`, nodes: sel });
    updateGroupBoxes();
    root.toast?.(`已编组 ${sel.length} 个节点`, 'ok');
  }

  function updateGroupBoxes() {
    const world = document.getElementById('cv_world');
    if (!world) return;
    world.querySelectorAll('.dw-cv-group').forEach((g) => g.remove());
    for (const grp of groups) {
      const alive = grp.nodes.filter((n) => n.isConnected);
      if (alive.length < 2) continue;
      let minX = Infinity, minY = Infinity, maxX = -Infinity, maxY = -Infinity;
      for (const n of alive) {
        const x = parseFloat(n.style.left) || n.offsetLeft || 0;
        const y = parseFloat(n.style.top) || n.offsetTop || 0;
        const w = n.offsetWidth || 220;
        const h = n.offsetHeight || 140;
        minX = Math.min(minX, x); minY = Math.min(minY, y);
        maxX = Math.max(maxX, x + w); maxY = Math.max(maxY, y + h);
      }
      const box = document.createElement('div');
      box.className = 'dw-cv-group';
      box.style.left = (minX - 16) + 'px';
      box.style.top = (minY - 20) + 'px';
      box.style.width = (maxX - minX + 32) + 'px';
      box.style.height = (maxY - minY + 36) + 'px';
      box.innerHTML = `<span class="dw-cv-group-lab">${grp.label}</span>`;
      world.prepend(box);
    }
  }

  function toggleBypassSelected() {
    const world = document.getElementById('cv_world');
    if (!world) return;
    const sel = [...world.querySelectorAll('.cv-node.sel')];
    if (!sel.length) return;
    let on = 0;
    for (const n of sel) {
      const next = !n.classList.contains('dw-node-bypass');
      n.classList.toggle('dw-node-bypass', next);
      n.dataset.bypass = next ? '1' : '';
      if (next) on++;
    }
    renderMinimap();
    root.toast?.(on ? `已旁路 (Bypass) ${on} 个节点` : '已恢复选中节点执行');
  }

  /* ---- 3. Double-Click Quick Node Search Menu ---- */
  function openQuickMenu(x, y) {
    document.querySelector('.dw-cv-quickmenu')?.remove();
    ensureStyle();
    const menu = document.createElement('div');
    menu.className = 'dw-cv-quickmenu';
    menu.style.left = Math.min(window.innerWidth - 230, x) + 'px';
    menu.style.top = Math.min(window.innerHeight - 240, y) + 'px';
    const items = [
      { label: '图像生成节点', tag: 'Image', click: () => document.querySelector('#cv_add_img, #cv_tb [data-add="image"]')?.click() },
      { label: '视频生成节点', tag: 'Video', click: () => document.querySelector('#cv_add_vid, #cv_tb [data-add="video"]')?.click() },
      { label: '音频 / 配音节点', tag: 'Audio', click: () => document.querySelector('#cv_add_aud, #cv_tb [data-add="audio"]')?.click() },
      { label: '文本 / 剧本节点', tag: 'Text', click: () => document.querySelector('#cv_add_txt, #cv_tb [data-add="text"]')?.click() },
      { label: '参考素材上传节点', tag: 'Upload', click: () => document.querySelector('#cv_add_up, #cv_tb [data-add="upload"]')?.click() },
      { label: '将选中节点编组', tag: 'Ctrl+G', click: groupSelected },
      { label: '切换节点旁路 Bypass', tag: 'Ctrl+Shift+D', click: toggleBypassSelected }
    ];
    menu.innerHTML = '<input placeholder="快速搜索节点类型…" /><div class="dw-qm-list"></div>';
    const inp = menu.querySelector('input');
    const list = menu.querySelector('.dw-qm-list');
    const paint = (q) => {
      const low = (q || '').trim().toLowerCase();
      list.innerHTML = '';
      items.filter((it) => !low || (it.label + ' ' + it.tag).toLowerCase().includes(low)).forEach((it) => {
        const b = document.createElement('button');
        b.type = 'button';
        b.innerHTML = `<span>${it.label}</span><span style="opacity:.55;font-size:10px">${it.tag}</span>`;
        b.onclick = () => { menu.remove(); it.click?.(); };
        list.appendChild(b);
      });
    };
    inp.addEventListener('input', () => paint(inp.value));
    inp.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') menu.remove();
      if (e.key === 'Enter') { list.querySelector('button')?.click(); }
    });
    paint('');
    document.body.appendChild(menu);
    inp.focus();
    setTimeout(() => {
      const close = (ev) => { if (!menu.contains(ev.target)) { menu.remove(); document.removeEventListener('pointerdown', close, true); } };
      document.addEventListener('pointerdown', close, true);
    }, 0);
  }

  /* ---- 4. SSE Token Streaming & Instant Hard Abort (<50ms) ---- */
  function ensureStreamListener() {
    if (streamSubscribed || typeof root.dwDesktop?.onAiStreamChunk !== 'function') return;
    streamSubscribed = true;
    root.dwDesktop.onAiStreamChunk((ev) => {
      if (!ev || !ev.requestId) return;
      const job = activeStreams.get(ev.requestId);
      if (!job) return;
      if (ev.delta || ev.reasoning) {
        job.text += (ev.delta || '');
        if (job.onDelta) job.onDelta(job.text, ev);
        if (job.previewEl && !job.raf) {
          job.raf = requestAnimationFrame(() => {
            job.raf = 0;
            if (job.previewEl && job.previewEl.isConnected) {
              job.previewEl.textContent = job.text.slice(-1500);
              job.previewEl.scrollTop = job.previewEl.scrollHeight;
            }
          });
        }
      }
      if (ev.done) {
        activeStreams.delete(ev.requestId);
        if (job.stopBtn && job.stopBtn.isConnected) job.stopBtn.remove();
        const isAborted = ev.error === 'ABORTED' || ev.error === '请求已取消';
        if (ev.ok === false && !isAborted) job.reject(new Error(ev.error || `HTTP ${ev.status || 500}`));
        else job.resolve({ ok: ev.ok !== false, text: job.text, usage: ev.usage, aborted: isAborted });
      }
    });
  }

  async function streamRequest({ nodeEl, url, headers, body, protocol, provider, model, featureId, stage, onDelta }) {
    if (typeof root.dwDesktop?.aiStreamStart !== 'function') {
      throw new Error('后端流式网关未就绪');
    }
    ensureStreamListener();
    ensureStyle();
    const res = await root.dwDesktop.aiStreamStart({ url, headers, body, protocol, provider, model, featureId, stage, scope: 'canvas' });
    if (!res || !res.ok || !res.requestId) throw new Error(res?.error || '启动流式生成失败');
    const requestId = res.requestId;

    let previewEl = null;
    let stopBtn = null;
    if (nodeEl) {
      previewEl = nodeEl.querySelector('.dw-stream-box');
      if (!previewEl) {
        previewEl = document.createElement('div');
        previewEl.className = 'dw-stream-box';
        nodeEl.appendChild(previewEl);
      }
      previewEl.textContent = '连接流式输出…';
      stopBtn = document.createElement('button');
      stopBtn.type = 'button';
      stopBtn.className = 'dw-stream-stop';
      stopBtn.textContent = '⏹ 终止';
      stopBtn.onclick = () => cancelStream(requestId);
      const bar = nodeEl.querySelector('.gen-bar') || nodeEl;
      bar.appendChild(stopBtn);
    }

    return await new Promise((resolve, reject) => {
      activeStreams.set(requestId, { text: '', previewEl, stopBtn, onDelta, resolve, reject, raf: 0 });
    });
  }

  async function cancelStream(requestId) {
    if (typeof root.dwDesktop?.aiCancel !== 'function') return { ok: false };
    return await root.dwDesktop.aiCancel(requestId ? { requestId } : { scope: 'canvas' });
  }

  function mountToolbarControls() {
    const tb = document.getElementById('cv_tb');
    if (tb && !tb.querySelector('[data-cvpro="cancel"]')) {
      ensureStyle();
      const grpBtn = document.createElement('button');
      grpBtn.type = 'button';
      grpBtn.className = 'btn sm';
      grpBtn.dataset.cvpro = 'group';
      grpBtn.textContent = '编组';
      grpBtn.title = '编组选中节点 (Ctrl+G)';
      grpBtn.onclick = groupSelected;

      const byBtn = document.createElement('button');
      byBtn.type = 'button';
      byBtn.className = 'btn sm';
      byBtn.dataset.cvpro = 'bypass';
      byBtn.textContent = '旁路';
      byBtn.title = '旁路选中节点 (Ctrl+Shift+D)';
      byBtn.onclick = toggleBypassSelected;

      const stopAll = document.createElement('button');
      stopAll.type = 'button';
      stopAll.className = 'btn sm';
      stopAll.dataset.cvpro = 'cancel';
      stopAll.textContent = '⏹ 全部终止';
      stopAll.title = '立即终止所有进行中的 AI 请求 (<50ms)';
      stopAll.onclick = () => cancelStream(null).then((r) => root.toast?.(`已终止 ${r?.count || 0} 个任务`, 'ok'));

      tb.append(grpBtn, byBtn, stopAll);
    }
    renderMinimap();
  }

  function boot() {
    ensureStyle();
    document.addEventListener('keydown', (e) => {
      if (!document.getElementById('cv_world')) return;
      const tag = document.activeElement?.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA' || document.activeElement?.isContentEditable) return;
      if (e.key === 'Tab' && !e.ctrlKey && !e.metaKey && !e.altKey) {
        e.preventDefault();
        openQuickMenu(Math.round(window.innerWidth * 0.42), Math.round(window.innerHeight * 0.32));
        return;
      }
      if (e.ctrlKey && !e.shiftKey && e.key.toLowerCase() === 'g') {
        e.preventDefault();
        groupSelected();
      } else if (e.ctrlKey && e.shiftKey && e.key.toLowerCase() === 'd') {
        e.preventDefault();
        toggleBypassSelected();
      }
    });
    const host = document.getElementById('cv_host');
    if (host && typeof MutationObserver === 'function') {
      let timer = 0;
      new MutationObserver(() => {
        if (timer) return;
        timer = setTimeout(() => { timer = 0; renderMinimap(); }, 120);
      }).observe(host, { childList: true, subtree: true, attributes: true, attributeFilter: ['style', 'class'] });
    }
    setTimeout(mountToolbarControls, 250);
    setTimeout(mountToolbarControls, 1000);
  }

  boot();

  root.DW_CANVAS_PRO = {
    renderMinimap,
    groupSelected,
    toggleBypassSelected,
    streamRequest,
    cancelStream,
    getActiveCount: () => activeStreams.size
  };
})(typeof window !== 'undefined' ? window : globalThis);

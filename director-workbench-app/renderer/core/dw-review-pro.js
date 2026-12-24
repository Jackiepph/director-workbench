/*
 * 导演工作台 · Director Workbench (DWB)
 * Copyright (c) 2026 二次元bug
 * Repository: https://github.com/Jackiepph/director-workbench
 * License: PolyForm-Noncommercial-1.0.0 (Non-Commercial Open Source)
 */
/* 导演工作台 · Phase 4 专业审阅工作台：A/B 卷帘对比 + 洋葱皮 + 安全框 + 帧批注画笔 + 1/2/3 极速裁决 + 血缘条 */
(function (root) {
  'use strict';
  if (root.DW_REVIEW_PRO) return;

  const COLORS = ['#ff4d4d', '#2ee6c8', '#fbbf24', '#ffffff'];
  const SAFE_MODES = ['none', '16:9', '2.39:1', 'thirds'];
  const state = {
    abOn: false,
    abSplit: 50,
    onionOn: false,
    onionOpacity: 0.3,
    safeMode: 'none',
    drawOn: false,
    brushSize: 4,
    colorIdx: 0,
    drawing: false,
    strokes: []
  };

  const gLB = () => (typeof LB !== 'undefined' ? LB : root.LB);
  const gCARDS = () => (typeof CARDS !== 'undefined' ? CARDS : root.CARDS);
  const gS = () => (typeof S !== 'undefined' ? S : root.S);
  const gACT = () => (typeof ACT !== 'undefined' ? ACT : root.ACT);
  const gTL = () => (typeof TL !== 'undefined' ? TL : root.TL);
  const gToast = (m, t) => (typeof toast === 'function' ? toast(m, t) : root.toast?.(m, t));
  const gRender = () => (typeof render === 'function' ? render() : root.render?.());
  const gCurProject = () => (typeof curProject === 'function' ? curProject() : root.curProject?.());

  function isEditableTarget(el) {
    if (!el) return false;
    if (el.isContentEditable) return true;
    return el.tagName === 'INPUT' || el.tagName === 'TEXTAREA' || el.tagName === 'SELECT';
  }

  function ensureStyle() {
    if (document.getElementById('dw_review_pro_css')) return;
    const css = `
      #lightbox.lightbox.on,#lightbox.on{z-index:12050!important}
      .dw-rv-hud{display:inline-flex;align-items:center;gap:5px;margin-left:10px;flex-wrap:wrap}
      .dw-rv-btn{height:24px;padding:0 8px;border-radius:6px;border:1px solid rgba(255,255,255,.16);background:rgba(18,22,26,.85);color:#cbd5e1;font-size:11px;cursor:pointer;display:inline-flex;align-items:center;gap:4px}
      .dw-rv-btn:hover{border-color:#2ee6c8;color:#fff}
      .dw-rv-btn.on{background:rgba(46,230,200,.18);border-color:#2ee6c8;color:#2ee6c8}
      .dw-rv-stage{position:relative}
      .dw-ab-layer{position:absolute;inset:0;pointer-events:none;overflow:hidden;z-index:2}
      .dw-ab-layer img,.dw-ab-layer video{width:100%;height:100%;object-fit:contain;display:block}
      .dw-ab-handle{position:absolute;top:0;bottom:0;width:3px;background:#2ee6c8;box-shadow:0 0 8px rgba(46,230,200,.75);cursor:ew-resize;z-index:6;pointer-events:auto}
      .dw-ab-handle::after{content:"A | B";position:absolute;top:50%;left:50%;transform:translate(-50%,-50%);background:#0f1419;border:1px solid #2ee6c8;color:#2ee6c8;font-size:10px;padding:2px 6px;border-radius:999px;white-space:nowrap}
      .dw-onion-layer{position:absolute;inset:0;pointer-events:none;z-index:3}
      .dw-onion-layer img{width:100%;height:100%;object-fit:contain;display:block}
      .dw-safe-overlay{position:absolute;inset:0;pointer-events:none;z-index:4}
      .dw-safe-box{position:absolute;border:1px dashed rgba(46,230,200,.65);box-shadow:inset 0 0 0 1px rgba(0,0,0,.35)}
      .dw-drawover-cv{position:absolute;inset:0;width:100%;height:100%;z-index:5;cursor:crosshair;touch-action:none}
      .dw-drawover-cv.inactive{pointer-events:none}
      .dw-rv-triage{display:inline-flex;gap:4px;margin-left:8px;padding-left:8px;border-left:1px solid rgba(255,255,255,.14)}
      .dw-rv-triage .ok{border-color:rgba(63,178,127,.5);color:#6ee7b7}
      .dw-rv-triage .warn{border-color:rgba(232,163,61,.5);color:#fcd34d}
      .dw-rv-triage .bad{border-color:rgba(229,96,79,.5);color:#fca5a5}
      .dw-lineage-bar{margin:8px 0;padding:8px 10px;border-radius:8px;border:1px solid var(--line,#272b32);background:var(--panel2,#1d2025);font-size:11px;display:flex;flex-direction:column;gap:6px}
      .dw-lineage-row{display:flex;align-items:center;gap:6px;flex-wrap:wrap}
      .dw-lineage-chip{padding:2px 7px;border-radius:999px;background:rgba(46,230,200,.1);border:1px solid rgba(46,230,200,.28);color:var(--ac,#2ee6c8);cursor:pointer;font-size:11px}
    `;
    if (root.DW_RUNTIME?.createStyleProxy) {
      const s = root.DW_RUNTIME.createStyleProxy();
      s.id = 'dw_review_pro_css';
      s.textContent = css;
      root.DW_RUNTIME.mountStyle(s);
      root.DW_RUNTIME.flushStyles?.();
    } else {
      const s = document.createElement('style');
      s.id = 'dw_review_pro_css';
      s.textContent = css;
      document.head.appendChild(s);
    }
  }

  function resolveCompareSrc(c) {
    if (!c) return '';
    if (Array.isArray(c.alts) && c.alts.length) {
      const alt = c.alts.find((a) => a && (a.url || a.path));
      if (alt) return alt.url || ('file:///' + String(alt.path).replace(/\\/g, '/'));
    }
    if (Array.isArray(c.versions) && c.versions.length >= 2) {
      const prev = c.versions[c.versions.length - 2];
      const u = prev?.media?.url || prev?.media?.path;
      if (u) return /^https?:|^file:|^dwmedia:|^data:/i.test(u) ? u : ('file:///' + String(u).replace(/\\/g, '/'));
    }
    return '';
  }

  function resolveOnionSrc() {
    const LB_ = gLB();
    const C_ = gCARDS();
    if (!LB_ || !Array.isArray(LB_.ids) || LB_.i <= 0) return '';
    const prevCard = C_?.[LB_.ids[LB_.i - 1]];
    if (!prevCard) return '';
    return prevCard.thumb || prevCard.mediaUrl || prevCard.versions?.at(-1)?.media?.url || '';
  }

  function triageCard(card, kind, autoAdvance) {
    if (!card) return;
    const prevStatus = card.status;
    const prevStale = Array.isArray(card.stale) ? card.stale.slice() : [];
    const prevEdited = card.reviewEditedAt;
    const labelMap = { pass: '通过 (1)', rev: '需修改 (2)', stale: '待重审 (3)' };

    const apply = () => {
      if (kind === 'pass') {
        card.status = 'approved';
        card.stale = [];
      } else if (kind === 'rev') {
        card.status = 'needs_changes';
      } else if (kind === 'stale') {
        card.status = 'director_review';
        card.stale = card.stale || [];
        if (!card.stale.length) card.stale.push({ from: card.id, rule: '人工复核标定', at: Date.now() });
      }
      card.reviewEditedAt = Date.now();
    };
    const revert = () => {
      card.status = prevStatus;
      card.stale = prevStale.slice();
      card.reviewEditedAt = prevEdited;
    };

    if (root.DW_COMMANDS) {
      root.DW_COMMANDS.exec({ label: `审阅裁决：${card.title || card.id} → ${labelMap[kind]}`, undo: revert, redo: apply });
    } else {
      apply();
      gRender();
    }
    gToast(`${card.title || card.id} → ${labelMap[kind]} (Ctrl+Z 可撤销)`, 'ok');
    if (autoAdvance && gLB() && typeof gACT()?.lbStep === 'function') {
      setTimeout(() => { if (gLB()) gACT().lbStep(1); }, 80);
    }
  }

  function renderSafeOverlay(box) {
    let ov = box.querySelector('.dw-safe-overlay');
    if (state.safeMode === 'none') { if (ov) ov.remove(); return; }
    if (!ov) {
      ov = document.createElement('div');
      ov.className = 'dw-safe-overlay';
      box.appendChild(ov);
    }
    if (state.safeMode === '16:9') {
      ov.innerHTML = `<div class="dw-safe-box" style="inset:5%;border-color:rgba(46,230,200,.55)"></div><div class="dw-safe-box" style="inset:10%;border-color:rgba(251,191,36,.5)"></div>`;
    } else if (state.safeMode === '2.39:1') {
      ov.innerHTML = `<div style="position:absolute;left:0;right:0;top:12.5%;bottom:12.5%;border-top:1px solid #2ee6c8;border-bottom:1px solid #2ee6c8;box-shadow:0 -100vh 0 100vh rgba(0,0,0,.35)"></div>`;
    } else if (state.safeMode === 'thirds') {
      ov.innerHTML = `
        <div style="position:absolute;left:33.33%;top:0;bottom:0;border-left:1px dashed rgba(255,255,255,.4)"></div>
        <div style="position:absolute;left:66.66%;top:0;bottom:0;border-left:1px dashed rgba(255,255,255,.4)"></div>
        <div style="position:absolute;top:33.33%;left:0;right:0;border-top:1px dashed rgba(255,255,255,.4)"></div>
        <div style="position:absolute;top:66.66%;left:0;right:0;border-top:1px dashed rgba(255,255,255,.4)"></div>`;
    }
  }

  function renderAbLayer(box, card) {
    let ab = box.querySelector('.dw-ab-layer');
    let h = box.querySelector('.dw-ab-handle');
    if (!state.abOn) { if (ab) ab.remove(); if (h) h.remove(); return; }
    const src = resolveCompareSrc(card);
    if (!src) {
      if (ab) ab.remove(); if (h) h.remove();
      return;
    }
    if (!ab) {
      ab = document.createElement('div');
      ab.className = 'dw-ab-layer';
      ab.innerHTML = `<img alt="版本 A" />`;
      box.appendChild(ab);
    }
    const img = ab.querySelector('img');
    if (img && img.src !== src) img.src = src;
    ab.style.clipPath = `inset(0 ${100 - state.abSplit}% 0 0)`;
    if (!h) {
      h = document.createElement('div');
      h.className = 'dw-ab-handle';
      box.appendChild(h);
      h.addEventListener('pointerdown', (ev) => {
        ev.preventDefault();
        ev.stopPropagation();
        const move = (e2) => {
          const r = box.getBoundingClientRect();
          if (!r.width) return;
          state.abSplit = Math.max(0, Math.min(100, ((e2.clientX - r.left) / r.width) * 100));
          ab.style.clipPath = `inset(0 ${100 - state.abSplit}% 0 0)`;
          h.style.left = state.abSplit + '%';
        };
        const up = () => {
          document.removeEventListener('pointermove', move);
          document.removeEventListener('pointerup', up);
        };
        document.addEventListener('pointermove', move);
        document.addEventListener('pointerup', up);
      });
    }
    h.style.left = state.abSplit + '%';
  }

  function renderOnionLayer(box) {
    let ov = box.querySelector('.dw-onion-layer');
    if (!state.onionOn) { if (ov) ov.remove(); return; }
    const src = resolveOnionSrc();
    if (!src) { if (ov) ov.remove(); return; }
    if (!ov) {
      ov = document.createElement('div');
      ov.className = 'dw-onion-layer';
      ov.innerHTML = '<img alt="洋葱皮上一帧" />';
      box.appendChild(ov);
    }
    const img = ov.querySelector('img');
    if (img && img.src !== src) img.src = src;
    ov.style.opacity = String(state.onionOpacity);
  }

  function setupDrawCanvas(box, card) {
    let cv = box.querySelector('.dw-drawover-cv');
    if (!cv) {
      cv = document.createElement('canvas');
      cv.className = 'dw-drawover-cv';
      cv.style.cssText = 'position:absolute;inset:0;width:100%;height:100%;';
      box.appendChild(cv);
      let curStroke = null;
      const redraw = () => {
        const w = Math.max(100, box.clientWidth || 640);
        const h = Math.max(100, box.clientHeight || 360);
        if (cv.width !== w) cv.width = w;
        if (cv.height !== h) cv.height = h;
        const ctx = cv.getContext('2d');
        if (!ctx) return;
        ctx.clearRect(0, 0, w, h);
        for (const st of state.strokes) {
          if (!st.pts.length) continue;
          ctx.strokeStyle = st.color;
          ctx.lineWidth = st.size;
          ctx.lineCap = 'round';
          ctx.lineJoin = 'round';
          ctx.beginPath();
          ctx.moveTo(st.pts[0][0] * w, st.pts[0][1] * h);
          for (let i = 1; i < st.pts.length; i++) ctx.lineTo(st.pts[i][0] * w, st.pts[i][1] * h);
          ctx.stroke();
        }
      };
      cv._redraw = redraw;
      let usedPointer = false;
      const startDraw = (e) => {
        if (!state.drawOn) return;
        e.preventDefault();
        e.stopPropagation();
        const r = cv.getBoundingClientRect();
        if (!r.width || !r.height) return;
        state.drawing = true;
        curStroke = {
          color: COLORS[state.colorIdx],
          size: state.brushSize,
          pts: [[(e.clientX - r.left) / r.width, (e.clientY - r.top) / r.height]]
        };
        state.strokes.push(curStroke);
        redraw();
      };
      const moveDraw = (e) => {
        if (!state.drawing || !curStroke) return;
        const r = cv.getBoundingClientRect();
        if (!r.width || !r.height) return;
        curStroke.pts.push([(e.clientX - r.left) / r.width, (e.clientY - r.top) / r.height]);
        redraw();
      };
      const finish = () => { state.drawing = false; curStroke = null; usedPointer = false; };
      cv.addEventListener('pointerdown', (e) => { usedPointer = true; startDraw(e); });
      cv.addEventListener('pointermove', (e) => { if (usedPointer) moveDraw(e); });
      cv.addEventListener('pointerup', finish);
      cv.addEventListener('pointercancel', finish);
      cv.addEventListener('mousedown', (e) => { if (!usedPointer) startDraw(e); });
      cv.addEventListener('mousemove', (e) => { if (!usedPointer) moveDraw(e); });
      cv.addEventListener('mouseup', () => { if (!usedPointer) finish(); });
    }
    cv.classList.toggle('inactive', !state.drawOn);
    cv._redraw?.();
    return cv;
  }

  function saveDrawOverNote(box, card) {
    if (!card || !state.strokes.length) {
      gToast('请先在画面上绘制批注轨迹');
      return;
    }
    const cv = box.querySelector('.dw-drawover-cv');
    const dataUrl = cv ? cv.toDataURL('image/png') : '';
    const TL_ = gTL();
    const note = {
      time: TL_ ? Number(TL_.t.toFixed(2)) : null,
      text: `[帧批注画笔 · ${state.strokes.length} 笔]`,
      at: new Date().toISOString(),
      drawOver: dataUrl
    };
    const prevNotes = Array.isArray(card.takeNotes) ? card.takeNotes.slice() : [];
    const apply = () => {
      card.takeNotes = prevNotes.concat(note);
      card.reviewEditedAt = Date.now();
    };
    const revert = () => {
      card.takeNotes = prevNotes.slice();
    };
    if (root.DW_COMMANDS) {
      root.DW_COMMANDS.exec({ label: `保存帧批注 (${card.title || card.id})`, undo: revert, redo: apply });
    } else {
      apply();
    }
    state.strokes = [];
    cv?._redraw?.();
    gToast('已保存帧批注到当前卡片审阅记录', 'ok');
  }

  function enhanceLightbox() {
    const lb = document.getElementById('lightbox');
    const LB_ = gLB();
    const C_ = gCARDS();
    if (!lb || !LB_) return;
    ensureStyle();
    const card = C_?.[LB_.ids[LB_.i]];
    const top = lb.querySelector('.lbtop');
    const imgWrap = lb.querySelector('.lbimg');
    if (!top || !imgWrap || !card) return;

    // Reset strokes when switching card
    if (lb.dataset.dwCardId !== card.id) {
      lb.dataset.dwCardId = card.id;
      state.strokes = [];
    }

    imgWrap.classList.add('dw-rv-stage');
    if (!top.querySelector('.dw-rv-hud')) {
      const hud = document.createElement('span');
      hud.className = 'dw-rv-hud';
      hud.innerHTML = `
        <button type="button" class="dw-rv-btn" data-rv="ab" title="A/B 卷帘版本对比">A|B 对比</button>
        <button type="button" class="dw-rv-btn" data-rv="onion" title="叠加前一镜洋葱皮">洋葱皮</button>
        <button type="button" class="dw-rv-btn" data-rv="safe" title="切换安全框与构图辅助线">安全框</button>
        <button type="button" class="dw-rv-btn" data-rv="draw" title="在画面上直接手绘批注 ([ ] 粗细 / X 换色)">🎨 批注</button>
        <button type="button" class="dw-rv-btn" data-rv="saveDraw" hidden>保存批注</button>
        <button type="button" class="dw-rv-btn" data-rv="clearDraw" hidden>清空</button>
        <span class="dw-rv-triage">
          <button type="button" class="dw-rv-btn ok" data-rv="t1" title="快捷键 1：通过并下一张">1 通过</button>
          <button type="button" class="dw-rv-btn warn" data-rv="t2" title="快捷键 2：退回修改">2 修改</button>
          <button type="button" class="dw-rv-btn bad" data-rv="t3" title="快捷键 3：标记待重审">3 重审</button>
        </span>`;
      const sp = top.querySelector('.sp1');
      if (sp) sp.after(hud);
      else top.appendChild(hud);

      hud.addEventListener('click', (e) => {
        const b = e.target.closest('[data-rv]');
        if (!b) return;
        e.stopPropagation();
        const Lcur = gLB();
        const curCard = gCARDS()?.[Lcur?.ids?.[Lcur.i]];
        const act = b.dataset.rv;
        if (act === 'ab') {
          if (!resolveCompareSrc(curCard)) { gToast('当前卡片暂无历史版本或备选素材可对比'); return; }
          state.abOn = !state.abOn;
        } else if (act === 'onion') {
          if (!resolveOnionSrc()) { gToast('已在第一张，暂无上一镜可叠加'); return; }
          state.onionOn = !state.onionOn;
        } else if (act === 'safe') {
          state.safeMode = SAFE_MODES[(SAFE_MODES.indexOf(state.safeMode) + 1) % SAFE_MODES.length];
        } else if (act === 'draw') {
          state.drawOn = !state.drawOn;
        } else if (act === 'saveDraw') {
          saveDrawOverNote(imgWrap, curCard);
        } else if (act === 'clearDraw') {
          state.strokes = [];
          imgWrap.querySelector('.dw-drawover-cv')?._redraw?.();
        } else if (act === 't1') triageCard(curCard, 'pass', true);
        else if (act === 't2') triageCard(curCard, 'rev', true);
        else if (act === 't3') triageCard(curCard, 'stale', true);
        syncLayers(lb, imgWrap, curCard);
      });
    }
    syncLayers(lb, imgWrap, card);
  }

  function syncLayers(lb, imgWrap, card) {
    const hud = lb.querySelector('.dw-rv-hud');
    if (hud) {
      hud.querySelector('[data-rv="ab"]')?.classList.toggle('on', state.abOn);
      hud.querySelector('[data-rv="onion"]')?.classList.toggle('on', state.onionOn);
      const safeBtn = hud.querySelector('[data-rv="safe"]');
      if (safeBtn) {
        safeBtn.classList.toggle('on', state.safeMode !== 'none');
        safeBtn.textContent = state.safeMode === 'none' ? '安全框' : `安全框 ${state.safeMode}`;
      }
      hud.querySelector('[data-rv="draw"]')?.classList.toggle('on', state.drawOn);
      const saveBtn = hud.querySelector('[data-rv="saveDraw"]');
      const clrBtn = hud.querySelector('[data-rv="clearDraw"]');
      if (saveBtn) saveBtn.hidden = !state.drawOn && !state.strokes.length;
      if (clrBtn) clrBtn.hidden = !state.drawOn && !state.strokes.length;
    }
    renderAbLayer(imgWrap, card);
    renderOnionLayer(imgWrap);
    renderSafeOverlay(imgWrap);
    setupDrawCanvas(imgWrap, card);
  }

  /* ---- Inspector Lineage Bar ---- */
  function paintInspectorLineage() {
    const right = document.querySelector('.main > .right:not(.gone) .ins-body');
    const S_ = gS();
    const focusId = S_?.focus;
    const P = gCurProject();
    if (!right || !focusId || !P || !root.DW_LINEAGE) return;
    ensureStyle();
    const prev = right.querySelector('.dw-lineage-bar');
    if (prev && prev.dataset.cardId === focusId) return;
    if (prev) prev.remove();
    const { up, down } = root.DW_LINEAGE.buildLineageGraph(P);
    const upIds = [...(up.get(focusId) || [])];
    const downIds = [...(down.get(focusId) || [])];
    if (!upIds.length && !downIds.length) return;
    const bar = document.createElement('div');
    bar.className = 'dw-lineage-bar';
    bar.dataset.cardId = focusId;
    bar.innerHTML = `
      <div style="display:flex;align-items:center;justify-content:space-between;gap:6px">
        <b style="color:var(--tx,#eef2f5)">跨环节血缘图谱</b>
        ${downIds.length ? `<button type="button" class="dw-rv-btn" data-lin-stale="${focusId}">下游 ${downIds.length} 镜标待重审</button>` : ''}
      </div>
      ${upIds.length ? `<div class="dw-lineage-row"><span style="color:var(--tx3,#8b939c)">上游依赖</span>${upIds.slice(0, 6).map((id) => `<button type="button" class="dw-lineage-chip" data-lin-jump="${id}">${id}</button>`).join('')}</div>` : ''}
      ${downIds.length ? `<div class="dw-lineage-row"><span style="color:var(--tx3,#8b939c)">下游受影响</span>${downIds.slice(0, 6).map((id) => `<button type="button" class="dw-lineage-chip" data-lin-jump="${id}">${id}</button>`).join('')}</div>` : ''}
    `;
    bar.addEventListener('click', (e) => {
      const stBtn = e.target.closest('[data-lin-stale]');
      if (stBtn) { root.DW_LINEAGE.propagateStale(stBtn.dataset.linStale); return; }
      const jmp = e.target.closest('[data-lin-jump]');
      if (jmp && S_) { S_.focus = jmp.dataset.linJump; gRender(); }
    });
    const head = right.querySelector('.ins-h');
    if (head) head.after(bar);
    else right.prepend(bar);
  }

  function bindKeys() {
    if (root.__DW_RV_PRO_KEYS__) return;
    root.__DW_RV_PRO_KEYS__ = true;
    root.addEventListener('keydown', (e) => {
      if (isEditableTarget(document.activeElement)) return;
      const LB_ = gLB();
      if (!LB_) return;
      const card = gCARDS()?.[LB_.ids?.[LB_.i]];
      if (!card) return;
      if (e.key === '1') { e.preventDefault(); e.stopImmediatePropagation(); triageCard(card, 'pass', true); return; }
      if (e.key === '2') { e.preventDefault(); e.stopImmediatePropagation(); triageCard(card, 'rev', true); return; }
      if (e.key === '3') { e.preventDefault(); e.stopImmediatePropagation(); triageCard(card, 'stale', true); return; }
      if (state.drawOn) {
        if (e.key === '[') { e.preventDefault(); state.brushSize = Math.max(2, state.brushSize - 2); gToast(`画笔粗细 ${state.brushSize}px`); return; }
        if (e.key === ']') { e.preventDefault(); state.brushSize = Math.min(24, state.brushSize + 2); gToast(`画笔粗细 ${state.brushSize}px`); return; }
        if (e.key.toLowerCase() === 'x') { e.preventDefault(); state.colorIdx = (state.colorIdx + 1) % COLORS.length; gToast(`切换批注颜色`); }
      }
    }, true);
  }

  function hookLifecycle() {
    ensureStyle();
    bindKeys();
    const wrapHooks = () => {
      const fnLb = typeof lbDraw === 'function' ? lbDraw : root.lbDraw;
      if (typeof fnLb === 'function' && !fnLb.__dwRvPro) {
        const wrapped = function () {
          const r = fnLb.apply(this, arguments);
          try { enhanceLightbox(); } catch (_) {}
          return r;
        };
        wrapped.__dwRvPro = true;
        try { lbDraw = wrapped; } catch (_) {}
        root.lbDraw = wrapped;
      }
      root.DW_RUNTIME?.on?.('render:after', () => {
        try { enhanceLightbox(); paintInspectorLineage(); } catch (_) {}
      });
    };
    wrapHooks();
  }

  hookLifecycle();

  root.DW_REVIEW_PRO = {
    state,
    triageCard,
    enhanceLightbox,
    paintInspectorLineage
  };
})(typeof window !== 'undefined' ? window : globalThis);

/*
 * 导演工作台 · Director Workbench (DWB)
 * Copyright (c) 2026 二次元bug
 * Repository: https://github.com/Jackiepph/director-workbench
 * License: PolyForm-Noncommercial-1.0.0 (Non-Commercial Open Source)
 */
/* 导演工作台 · Phase 4 专业 NLE 时间轴增强：FFmpeg 真实峰值波形 + J/K/L 变速穿梭 + I/O 工作区 + 刀片切分 + 磁吸 */
(function (root) {
  'use strict';
  if (root.DW_NLE_PRO) return;

  const peaksCache = new Map();
  const peaksInflight = new Map();
  let shuttleRate = 0;
  let shuttleRaf = 0;
  let lastTick = 0;

  const gTL = () => (typeof TL !== 'undefined' ? TL : root.TL);
  const gCARDS = () => (typeof CARDS !== 'undefined' ? CARDS : root.CARDS);
  const gBOARDS = () => (typeof BOARDS !== 'undefined' ? BOARDS : root.BOARDS);
  const gS = () => (typeof S !== 'undefined' ? S : root.S);
  const gToast = (m, t) => (typeof toast === 'function' ? toast(m, t) : root.toast?.(m, t));
  const gRender = () => (typeof render === 'function' ? render() : root.render?.());
  const gTlClips = (k) => (typeof tlClips === 'function' ? tlClips(k) : root.tlClips?.(k));
  const gTlCur = (c, t) => (typeof tlCur === 'function' ? tlCur(c, t) : root.tlCur?.(c, t));
  const gTlUpdate = () => (typeof tlUpdate === 'function' ? tlUpdate() : root.tlUpdate?.());
  const gTlStop = () => (typeof tlStop === 'function' ? tlStop() : root.tlStop?.());
  const gEnsureClip = (c) => (typeof ensureClip === 'function' ? ensureClip(c) : root.ensureClip?.(c));

  function isEditableTarget(el) {
    if (!el) return false;
    if (el.isContentEditable) return true;
    const tag = el.tagName;
    return tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT';
  }

  function ensureNleStyle() {
    if (document.getElementById('dw_nle_pro_css')) return;
    const css = `
      .dw-nle-rate{font-family:ui-monospace,Consolas,monospace;font-size:11px;padding:2px 7px;border-radius:999px;background:rgba(46,230,200,.12);color:var(--ac,#2ee6c8);border:1px solid rgba(46,230,200,.3)}
      .dw-nle-workarea{position:absolute;top:0;bottom:0;background:rgba(46,230,200,.12);border-left:2px solid #2ee6c8;border-right:2px solid #2ee6c8;pointer-events:none;z-index:2}
      .dw-wave-cv{position:absolute;inset:0;width:100%;height:100%;pointer-events:none;opacity:.88}
      .tl-row.a > .aclip{position:absolute;overflow:hidden}
      .aclip.has-real-wave svg:not(.ic){display:none}
      .tl-wrap.dw-tl-fit #tl_scroll{overflow-y:auto;overscroll-behavior:contain}
      .tl-wrap.dw-tl-fit #tl_inner > .tl-ruler{position:sticky;top:0;z-index:8}
      .tl-wrap .split-h{cursor:row-resize}
      .dw-tl-tools [data-dw-wa-in],.dw-tl-tools [data-dw-wa-out]{display:none!important}
    `;
    if (root.DW_RUNTIME?.createStyleProxy) {
      const s = root.DW_RUNTIME.createStyleProxy();
      s.id = 'dw_nle_pro_css';
      s.textContent = css;
      root.DW_RUNTIME.mountStyle(s);
    } else {
      const s = document.createElement('style');
      s.id = 'dw_nle_pro_css';
      s.textContent = css;
      document.head.appendChild(s);
    }
  }

  /* ---- 1. FFmpeg Real Audio Peaks Waveform Renderer ---- */
  function resolveClipAudioPath(el) {
    if (!el) return '';
    const dp = el.dataset.path || el.dataset.src || el.getAttribute('data-audio-path') || '';
    if (dp && !/^https?:|^data:/i.test(dp)) return dp.replace(/^file:\/\/\/?/i, '');
    const trk = el.dataset.track;
    const aid = el.dataset.aid;
    if (trk && aid && root.__DW336_A?.[trk]) {
      const hit = root.__DW336_A[trk].find((x) => x && x.id === aid);
      if (hit && hit.path) return hit.path;
    }
    const cid = el.dataset.clip;
    const C_ = gCARDS();
    if (cid && C_?.[cid]) {
      const c = C_[cid];
      const cand = c.audioFile?.path || c.localPath || c.localAbsPath || '';
      if (cand && /\.(mp3|wav|m4a|aac|flac|ogg|mp4|mov|webm|mkv)$/i.test(cand)) return cand;
    }
    return '';
  }

  function drawPeaksCanvas(el, peaks, color) {
    let cv = el.querySelector(':scope > canvas.dw-wave-cv');
    if (!cv) {
      cv = document.createElement('canvas');
      cv.className = 'dw-wave-cv';
      el.prepend(cv);
    }
    const w = Math.max(16, el.clientWidth || 120);
    const h = Math.max(14, el.clientHeight || 26);
    if (cv.width !== w) cv.width = w;
    if (cv.height !== h) cv.height = h;
    const ctx = cv.getContext('2d');
    if (!ctx) return;
    ctx.clearRect(0, 0, w, h);
    ctx.fillStyle = color || 'rgba(46, 230, 200, 0.72)';
    const n = peaks.length;
    if (!n) return;
    const mid = h / 2;
    const barW = Math.max(1, w / n);
    for (let i = 0; i < n; i++) {
      const pair = peaks[i];
      const lo = Array.isArray(pair) ? pair[0] : -Math.abs(pair);
      const hi = Array.isArray(pair) ? pair[1] : Math.abs(pair);
      const yTop = Math.max(1, mid - Math.max(0.06, Math.abs(hi)) * (mid - 2));
      const yBot = Math.min(h - 1, mid + Math.max(0.06, Math.abs(lo)) * (mid - 2));
      ctx.fillRect(Math.floor(i * barW), Math.floor(yTop), Math.max(1, Math.floor(barW - 0.5)), Math.max(2, Math.ceil(yBot - yTop)));
    }
    el.classList.add('has-real-wave');
  }

  function hydrateWaveforms() {
    const inner = document.getElementById('tl_inner');
    if (!inner || typeof root.dwDesktop?.audioPeaks !== 'function') return;
    const targets = inner.querySelectorAll('.aclip');
    for (const el of targets) {
      const mediaPath = resolveClipAudioPath(el);
      if (!mediaPath) continue;
      const bins = Math.max(24, Math.min(480, Math.round((el.clientWidth || 120) / 2)));
      const key = `${mediaPath}::${bins}`;
      if (peaksCache.has(key)) {
        drawPeaksCanvas(el, peaksCache.get(key));
        continue;
      }
      if (peaksInflight.has(key)) continue;
      const job = root.dwDesktop.audioPeaks({ path: mediaPath, bins }).then((res) => {
        peaksInflight.delete(key);
        if (res && res.ok && Array.isArray(res.peaks) && res.peaks.length) {
          peaksCache.set(key, res.peaks);
          if (el.isConnected) drawPeaksCanvas(el, res.peaks);
        }
      }).catch(() => { peaksInflight.delete(key); });
      peaksInflight.set(key, job);
    }
  }

  /* ---- 2. J / K / L Shuttle & Frame Step ---- */
  function stopShuttle() {
    shuttleRate = 0;
    if (shuttleRaf) {
      cancelAnimationFrame(shuttleRaf);
      shuttleRaf = 0;
    }
    updateHudState();
  }

  function startShuttleLoop() {
    if (shuttleRaf) return;
    lastTick = performance.now();
    const step = (now) => {
      const TL_ = gTL();
      if (!shuttleRate || !TL_ || !document.getElementById('tl_inner')) {
        shuttleRaf = 0;
        shuttleRate = 0;
        updateHudState();
        return;
      }
      const dt = Math.min(0.1, Math.max(0, (now - lastTick) / 1000));
      lastTick = now;
      const layout = gTlClips(TL_.key);
      const total = layout ? layout.total : 0;
      const lo = TL_.workIn != null ? TL_.workIn : 0;
      const hi = TL_.workOut != null && TL_.workOut > lo ? TL_.workOut : total;
      let nextT = TL_.t + dt * shuttleRate;
      if (shuttleRate > 0 && nextT >= hi) { nextT = hi; stopShuttle(); }
      else if (shuttleRate < 0 && nextT <= lo) { nextT = lo; stopShuttle(); }
      TL_.t = nextT;
      gTlUpdate();
      if (shuttleRate) shuttleRaf = requestAnimationFrame(step);
    };
    shuttleRaf = requestAnimationFrame(step);
  }

  function stepShuttle(dir) {
    const TL_ = gTL();
    if (!TL_ || !document.getElementById('tl_inner')) return;
    if (TL_.playing) gTlStop();
    const speeds = [1, 2, 4];
    if (dir === 0) {
      stopShuttle();
      return;
    }
    if (Math.sign(shuttleRate) !== dir) shuttleRate = dir;
    else {
      const idx = speeds.indexOf(Math.abs(shuttleRate));
      shuttleRate = dir * speeds[Math.min(speeds.length - 1, idx + 1)];
    }
    const total = gTlClips(TL_.key)?.total || 0;
    const lo = TL_.workIn != null ? TL_.workIn : 0;
    const hi = TL_.workOut != null && TL_.workOut > lo ? TL_.workOut : total;
    if (dir > 0 && TL_.t >= hi - 0.02 && hi > lo) {
      TL_.t = lo;
      gTlUpdate();
    } else if (dir < 0 && TL_.t <= lo + 0.02 && hi > lo) {
      TL_.t = hi;
      gTlUpdate();
    }
    updateHudState();
    startShuttleLoop();
  }

  function stepFrames(deltaFrames) {
    const TL_ = gTL();
    if (!TL_ || !document.getElementById('tl_inner')) return;
    stopShuttle();
    if (TL_.playing) gTlStop();
    const total = gTlClips(TL_.key)?.total || 0;
    TL_.t = Math.max(0, Math.min(total, TL_.t + deltaFrames / 24));
    gTlUpdate();
  }

  /* ---- 3. Unified Workarea In / Out & Razor Split (syncs playback loop + export workarea) ---- */
  function syncLegacyWorkArea(kind) {
    const TL_ = gTL();
    const w = typeof root.__DW670_work === 'function' ? root.__DW670_work() : null;
    if (!TL_ || !w) return;
    if (kind === 'fromLegacy') {
      TL_.workBoard = TL_.key;
      TL_.workIn = w.in > 0 ? w.in : null;
      TL_.workOut = w.out != null ? w.out : null;
      return;
    }
    w.in = TL_.workIn != null ? TL_.workIn : 0;
    w.out = TL_.workOut != null ? TL_.workOut : null;
    try { root.__DW670_paint?.(); } catch (_) {}
  }

  function setWorkMark(kind) {
    const TL_ = gTL();
    if (!TL_ || !document.getElementById('tl_inner')) return;
    TL_.workBoard = TL_.key;
    const total = gTlClips(TL_.key)?.total || 0;
    if (kind === 'clear') {
      TL_.workIn = null;
      TL_.workOut = null;
      gToast('已清空工作区入出点（全片范围）', 'ok');
    } else if (kind === 'in') {
      TL_.workIn = Math.max(0, Math.min(total, TL_.t));
      if (TL_.workOut != null && TL_.workOut <= TL_.workIn + 0.1) TL_.workOut = null;
      gToast(`工作区入点 ${TL_.workIn.toFixed(2)}s（播放与导出同步）`, 'ok');
    } else if (kind === 'out') {
      TL_.workOut = Math.max(0.2, Math.min(total || TL_.t, TL_.t));
      if (TL_.workIn != null && TL_.workIn >= TL_.workOut - 0.1) TL_.workIn = null;
      gToast(`工作区出点 ${TL_.workOut.toFixed(2)}s（播放与导出同步）`, 'ok');
    }
    syncLegacyWorkArea('toLegacy');
    renderWorkarea();
    updateHudState();
  }

  function renderWorkarea() {
    const ruler = document.getElementById('tl_ruler');
    const TL_ = gTL();
    if (!ruler || !TL_) return;
    let bar = ruler.querySelector('.dw-nle-workarea');
    const lo = TL_.workIn;
    const hi = TL_.workOut;
    if (lo == null && hi == null) {
      if (bar) bar.remove();
      return;
    }
    const pps = TL_.pps || 60;
    const total = gTlClips(TL_.key)?.total || 0;
    const start = lo != null ? lo : 0;
    const end = hi != null ? hi : total;
    if (end <= start) { if (bar) bar.remove(); return; }
    if (!bar) {
      bar = document.createElement('div');
      bar.className = 'dw-nle-workarea';
      ruler.appendChild(bar);
    }
    const lblW = typeof TL_LBL === 'number' ? TL_LBL : (typeof root.TL_LBL === 'number' ? root.TL_LBL : 78);
    bar.style.left = (lblW + start * pps) + 'px';
    bar.style.width = Math.max(4, (end - start) * pps) + 'px';
  }

  function razorSplitAtPlayhead() {
    const TL_ = gTL();
    const B_ = gBOARDS();
    const C_ = gCARDS();
    if (!TL_ || !TL_.key || !document.getElementById('tl_inner')) return false;
    const board = B_?.[TL_.key];
    if (!board || (TL_.lastOpts && TL_.lastOpts.readonly)) {
      gToast('只读时间轴不支持刀片切分');
      return false;
    }
    const layout = gTlClips(TL_.key);
    if (!layout || !layout.clips.length) return false;
    const idx = gTlCur(layout.clips, TL_.t);
    const clip = layout.clips[idx];
    if (!clip || !clip.c) return false;
    const c = clip.c;
    gEnsureClip(c);
    const localT = TL_.t - clip.start;
    const splitSrc = c.trimIn + localT * c.speed;
    if (splitSrc <= c.trimIn + 0.25 || splitSrc >= c.trimOut - 0.25) {
      gToast('播放头距离片段边缘过近，无法切分（需保留至少 0.25s）');
      return false;
    }
    const grp = board.groups.find((g) => g.id === clip.g && g.order.includes(c.id));
    if (!grp) return false;
    const orderIdx = grp.order.indexOf(c.id);
    const origOut = c.trimOut;
    const origDur = c.dur;
    const newId = c.id + '_cut_' + Math.random().toString(36).slice(2, 6);
    const copyCard = JSON.parse(JSON.stringify(c));
    copyCard.id = newId;
    copyCard.title = (c.title || c.id) + ' · 切分段';
    copyCard.trimIn = Math.round(splitSrc * 100) / 100;
    copyCard.trimOut = origOut;
    copyCard.dur = Math.max(0.2, (copyCard.trimOut - copyCard.trimIn) / (copyCard.speed || 1));
    copyCard.__dwUserTrimmed306 = 1;

    const applySplit = () => {
      C_[newId] = copyCard;
      c.trimOut = copyCard.trimIn;
      c.dur = Math.max(0.2, (c.trimOut - c.trimIn) / (c.speed || 1));
      c.__dwUserTrimmed306 = 1;
      if (!grp.order.includes(newId)) grp.order.splice(orderIdx + 1, 0, newId);
      TL_.sel = newId;
    };
    const revertSplit = () => {
      c.trimOut = origOut;
      c.dur = origDur;
      const i2 = grp.order.indexOf(newId);
      if (i2 >= 0) grp.order.splice(i2, 1);
      delete C_[newId];
      TL_.sel = c.id;
    };

    if (root.DW_COMMANDS) {
      root.DW_COMMANDS.exec({ label: `刀片切分 ${c.title || c.id}`, undo: revertSplit, redo: applySplit });
    } else {
      applySplit();
      gRender();
    }
    gToast('已按播放头切分片段 (Ctrl+Z 可撤销)', 'ok');
    return true;
  }

  /* ---- 4. Mount Pro HUD into .tl-ctrl ---- */
  function updateHudState() {
    const hud = document.getElementById('dw_nle_hud');
    if (!hud) return;
    const TL_ = gTL() || {};
    const rateEl = hud.querySelector('.dw-nle-rate');
    if (rateEl) {
      if (shuttleRate) {
        rateEl.hidden = false;
        rateEl.textContent = (shuttleRate > 0 ? '+' : '') + shuttleRate + '×';
      } else {
        rateEl.hidden = true;
      }
    }
    if(TL_.workBoard&&TL_.workBoard!==TL_.key){
      TL_.workIn=TL_.workOut=null;TL_.workBoard=TL_.key;
    }
    const snapBtn = hud.querySelector('[data-nle="snap"]');
    if (snapBtn) {
      snapBtn.classList.toggle('on', TL_.snap !== false);
      snapBtn.setAttribute('aria-pressed',String(TL_.snap !== false));
    }
    const inBtn = hud.querySelector('[data-nle="in"]');
    if (inBtn) inBtn.classList.toggle('on', TL_.workIn != null);
    const outBtn = hud.querySelector('[data-nle="out"]');
    if (outBtn) outBtn.classList.toggle('on', TL_.workOut != null);
  }

  // Unified single In/Out work area (syncs both playback loop bounds and export workarea range).
  const tools=[
    ['[data-nle="snap"]','磁吸开关','S','M5 4v10a7 7 0 0 0 14 0V4h-5v10a2 2 0 0 1-4 0V4z M5 9h5m4 0h5'],
    ['[data-nle="razor"]','在播放头切分镜头','C','M9 7a3 3 0 1 1-6 0 3 3 0 0 1 6 0Zm0 10a3 3 0 1 1-6 0 3 3 0 0 1 6 0ZM8.5 8.5 21 19M8.5 15.5 21 5'],
    ['[data-nle="in"]','设置工作区入点（播放与导出共用）','I','M5 4v16M9 12h11m-5-5 5 5-5 5'],
    ['[data-nle="out"]','设置工作区出点（播放与导出共用）','O','M19 4v16M15 12H4m5-5-5 5 5 5'],
    ['[data-dw-srt2]','导出 SRT 字幕','','M4 4.5h16a2 2 0 0 1 2 2v11a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2v-11a2 2 0 0 1 2-2ZM6 11h3m3 0h6M6 15h7m3 0h2']
  ];
  const tr=s=>root.DW_I18N?.t(s)||s;
  function decorateBar(bar){
    for(const [sel,name,key,d] of tools){
      const b=bar.querySelector(sel);
      if(!b)continue;
      b.type='button';
      b.classList.add('btn','sm');
      b.setAttribute('data-nle-icon','');
      b.setAttribute('data-no-i18n','1');
      b.setAttribute('aria-label',tr(name));
      if(key)b.setAttribute('aria-keyshortcuts',key);
      b.title=tr(name)+(key?' · '+key:'')+(['I','O'].includes(key)?'  /  '+tr('清除选区')+' · Alt+X':'');
      b.innerHTML='<svg class="ic" viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="'+d+'"/></svg>';
    }
  }
  function mountHud() {
    const ctrl = document.querySelector('.tl-ctrl');
    if (!ctrl) return;
    const existingHud = document.getElementById('dw_nle_hud');
    if (existingHud) {
      const grp = existingHud.closest('.dw-tl-tools') || ctrl;
      if (grp.classList?.contains('dw-tl-tools')) grp.setAttribute('aria-label', tr('时间轴工具'));
      decorateBar(grp);
      updateHudState();
      return;
    }
    ensureNleStyle();
    const TL_ = gTL();
    if (TL_ && TL_.snap === undefined) TL_.snap = true;
    const hud = document.createElement('span');
    hud.id = 'dw_nle_hud';
    hud.className = 'dw-nle-hud';
    hud.innerHTML='<span class="dw-nle-rate" hidden></span>'+
      ['snap','razor','in','out'].map(act=>'<button type="button" class="dw-nle-btn" data-nle="'+act+'"></button>').join('');
    hud.addEventListener('click', (e) => {
      const btn = e.target.closest('[data-nle]');
      if (!btn) return;
      const act = btn.dataset.nle;
      if (act === 'snap') { if (TL_) TL_.snap = TL_.snap === false; updateHudState(); }
      else if (act === 'razor') razorSplitAtPlayhead();
      else if (act === 'in') setWorkMark('in');
      else if (act === 'out') setWorkMark('out');
    });
    const group=document.createElement('div'),exportBar=ctrl.querySelector('[data-dw-prbar]');
    group.className='dw-tl-tools';
    group.setAttribute('role','group');group.setAttribute('aria-label',tr('时间轴工具'));
    group.appendChild(hud);
    if(exportBar){
      exportBar.querySelectorAll('[data-dw-wa-in],[data-dw-wa-out]').forEach(el=>{ el.hidden=true; });
      group.appendChild(exportBar);
    }
    ctrl.appendChild(group);
    decorateBar(group);
    if (!root.__DW_WA_DRAG_SYNC__) {
      root.__DW_WA_DRAG_SYNC__ = true;
      document.addEventListener('mouseup', () => {
        if (!document.getElementById('tl_inner')) return;
        const w = typeof root.__DW670_work === 'function' ? root.__DW670_work() : null;
        const T = gTL();
        if (w && T && ((w.in > 0 ? w.in : null) !== T.workIn || (w.out ?? null) !== T.workOut)) {
          syncLegacyWorkArea('fromLegacy');
          renderWorkarea();
          updateHudState();
        }
      }, true);
    }
    updateHudState();
    renderWorkarea();
    hydrateWaveforms();
  }

  /* ---- 5. Keyboard Bindings for NLE (J/K/L, Arrows, I/O, C, S, X) ---- */
  function bindNleKeys() {
    if (root.__DW_NLE_KEYS_BOUND__) return;
    root.__DW_NLE_KEYS_BOUND__ = true;
    root.addEventListener('keydown', (e) => {
      const LB_ = typeof LB !== 'undefined' ? LB : root.LB;
      if (LB_ || document.getElementById('dw_cmd_palette') || document.querySelector('#modals .mask')) return;
      if (!document.getElementById('tl_inner')) return;
      if (isEditableTarget(document.activeElement) || document.querySelector('#dw_score_mix')) return;
      if (e.ctrlKey || e.metaKey) {
        if (e.key.toLowerCase() === 'b' && e.ctrlKey && !e.shiftKey) {
          if (document.activeElement && document.activeElement.closest('#tl_scroll, .tl-wrap')) {
            e.preventDefault();
            e.stopImmediatePropagation();
            razorSplitAtPlayhead();
          }
        }
        return;
      }
      if (e.altKey) {
        if (e.key.toLowerCase() === 'x') { e.preventDefault(); setWorkMark('clear'); }
        return;
      }
      const TL_ = gTL();
      const k = e.key.toLowerCase();
      if (k === 'l') { e.preventDefault(); stepShuttle(1); return; }
      if (k === 'j') { e.preventDefault(); stepShuttle(-1); return; }
      if (k === 'k') { e.preventDefault(); stepShuttle(0); gTlStop(); return; }
      if (e.key === 'ArrowLeft') { e.preventDefault(); stepFrames(e.shiftKey ? -24 : -1); return; }
      if (e.key === 'ArrowRight') { e.preventDefault(); stepFrames(e.shiftKey ? 24 : 1); return; }
      if (k === 'i') { e.preventDefault(); setWorkMark('in'); return; }
      if (k === 'o') { e.preventDefault(); setWorkMark('out'); return; }
      if (k === 'c') { e.preventDefault(); razorSplitAtPlayhead(); return; }
      if (k === 's') { e.preventDefault(); if (TL_) TL_.snap = TL_.snap === false; updateHudState(); return; }
      if (k === 'x') {
        e.preventDefault();
        const layout = gTlClips(TL_?.key);
        const cur = layout?.clips?.[gTlCur(layout.clips, TL_.t)];
        const S_ = gS();
        if (cur && TL_) { TL_.sel = cur.id; if (S_) S_.focus = cur.id; gTlUpdate(); }
      }
    }, true);
  }

  /* ---------- 轨道区自适应（对齐 Premiere：拖动监视器/时间轴分隔线时轨道实时填满面板） ----------
     用户设置的轨道高度（--tl-hv / --tl-ha，根节点）视为最小高度；面板变高时把剩余空间按
     视频 70% / 音频 30% 分配给轨道（设上限），面板变矮时保持最小高度并纵向滚动（标尺吸顶）。
     只在 .tl-wrap 上局部覆盖变量，不改写用户偏好与 localStorage。 */
  let fitObserver = null, fitTarget = null, fitFrame = 0;
  function fitTracks() {
    fitFrame = 0;
    const sc = document.getElementById('tl_scroll');
    const wrap = sc && sc.closest('.tl-wrap');
    const inner = sc && sc.querySelector('#tl_inner');
    if (!sc || !wrap || !inner) return;
    const rootCS = getComputedStyle(document.documentElement);
    const baseV = parseFloat(rootCS.getPropertyValue('--tl-hv')) || 70;
    const baseA = parseFloat(rootCS.getPropertyValue('--tl-ha')) || 30;
    const rowsV = inner.querySelectorAll(':scope > .tl-row.v').length || 1;
    const rowsA = Array.from(inner.querySelectorAll(':scope > .tl-row.a')).reduce((n,row)=>n+(Number(row.style.getPropertyValue('--dw-lanes'))||1),0);
    const ruler = inner.querySelector(':scope > .tl-ruler');
    const avail = sc.clientHeight - (ruler ? ruler.offsetHeight : 26) - 2;
    const need = rowsV * baseV + rowsA * baseA;
    let v = baseV, a = baseA;
    if (avail > need) {
      const extra = avail - need;
      v = Math.min(Math.max(baseV, 240), baseV + (rowsA ? extra * 0.7 : extra) / rowsV);
      const left = extra - (v - baseV) * rowsV;
      if (rowsA) a = Math.min(Math.max(baseA, 72), baseA + left / rowsA);
    }
    const nv = Math.floor(v) + 'px', na = Math.floor(a) + 'px';
    if (wrap.style.getPropertyValue('--tl-hv') !== nv) wrap.style.setProperty('--tl-hv', nv);
    if (wrap.style.getPropertyValue('--tl-ha') !== na) wrap.style.setProperty('--tl-ha', na);
    if (!wrap.classList.contains('dw-tl-fit')) wrap.classList.add('dw-tl-fit');
  }
  function scheduleFit() { if (!fitFrame) fitFrame = requestAnimationFrame(fitTracks); }
  function bindTrackFit() {
    const sc = document.getElementById('tl_scroll');
    if (!sc) return;
    if (!fitObserver && typeof ResizeObserver === 'function') fitObserver = new ResizeObserver(scheduleFit);
    if (fitObserver && fitTarget !== sc) {
      if (fitTarget) try { fitObserver.unobserve(fitTarget); } catch (_) {}
      fitObserver.observe(sc);
      fitTarget = sc;
    }
    scheduleFit();
  }
  if (!root.__dwTrackFitVarsHooked) {
    root.__dwTrackFitVarsHooked = true;
    /* 用户调整轨道高度滑杆 / 轨道边缘时（改根变量），立即按新最小值重新铺满 */
    try {
      new MutationObserver(scheduleFit).observe(document.documentElement, { attributes: true, attributeFilter: ['style'] });
    } catch (_) {}
  }

  function hookRenderLifecycle() {
    ensureNleStyle();
    bindNleKeys();
    const sync = () => {
      if (document.getElementById('tl_inner')) {
        mountHud();
        renderWorkarea();
        hydrateWaveforms();
        bindTrackFit();
      } else if (shuttleRate) {
        stopShuttle();
      }
    };
    root.DW_RUNTIME?.on?.('render:after', sync);
    if (typeof root.render === 'function' && !root.render.__dwNleHooked) {
      const prev = root.render;
      const wrapped = function () {
        const res = prev.apply(this, arguments);
        try { sync(); } catch (_) {}
        return res;
      };
      wrapped.__dwNleHooked = true;
      root.render = wrapped;
    }
    setTimeout(sync, 300);
  }

  hookRenderLifecycle();

  root.DW_NLE_PRO = {
    stepShuttle,
    stopShuttle,
    stepFrames,
    setWorkMark,
    decorateBar,
    razorSplitAtPlayhead,
    hydrateWaveforms,
    getShuttleRate: () => shuttleRate
  };
})(typeof window !== 'undefined' ? window : globalThis);

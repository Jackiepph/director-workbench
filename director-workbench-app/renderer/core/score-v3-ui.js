/*
 * 导演工作台 · Director Workbench (DWB)
 * V3 / V3.5 Cinema & Modern Pop Visual Automation Lane, Live Control Bar,
 * Original Video Waveform Backdrop, Pre-Reverb Toggle, Per-Track Envelopes & Reference DNA UI
 */
(() => {
  'use strict';

  const getSong = () => (typeof song !== 'undefined' ? song : null);
  const isV3 = (c) => Boolean(c && Number(c.id) === 6 && c.performance && c.performance.version === 3);
  const canUpgrade = (c) => Boolean(c && Number(c.id) === 6 && !isV3(c));
  const byId = (id) => document.getElementById(id);
  const clampV = (x, a, b) => Math.min(b, Math.max(a, x));
  const r3 = (x) => Math.round(x * 1000) / 1000;

  let selectedIdx = -1;
  let hoverInfo = null;
  let dragState = null;
  let tipEl = null;

  // Phase 3: Active per-track volume envelope editor state
  let activeTrackEnv = -1;
  let trackEnvDrag = null;
  let waveLoading = false;

  function ensureTip() {
    if (tipEl && tipEl.isConnected) return tipEl;
    tipEl = document.createElement('div');
    tipEl.id = 'envTip';
    tipEl.hidden = true;
    document.body.appendChild(tipEl);
    return tipEl;
  }

  function showTip(x, y, text) {
    const el = ensureTip();
    el.textContent = text;
    el.hidden = false;
    const pad = 12;
    const tw = Math.max(180, el.offsetWidth || 360);
    const th = Math.max(26, el.offsetHeight || 28);
    const preferLeft = x + 14 + tw > window.innerWidth - pad;
    const rawLeft = preferLeft ? x - tw - 14 : x + 14;
    const left = clampV(rawLeft, pad, Math.max(pad, window.innerWidth - tw - pad));
    const top = clampV(y - th - 10, pad, Math.max(pad, window.innerHeight - th - pad));
    el.style.left = left + 'px';
    el.style.top = top + 'px';
  }
  function hideTip() {
    if (tipEl) tipEl.hidden = true;
  }

  function fmtWin(w, compact = false) {
    const fOut = w.fadeOut !== undefined ? w.fadeOut : (w.edge || 0.08);
    const fIn = w.fadeIn !== undefined ? w.fadeIn : (w.edge || 0.08);
    const lbl = w.label ? w.label + ' · ' : '';
    const pct = Math.round((w.gain || 0) * 100);
    const rev = !compact && w.preReverb ? ' · 保留残响' : '';
    return `${lbl}${w.from.toFixed(2)}–${w.to.toFixed(2)}s · 出${fOut.toFixed(2)}s / 深${pct}% / 入${fIn.toFixed(2)}s${rev}`;
  }

  function commitV3Change(groupKey, msgText, needRecompose = false) {
    const c = getSong();
    if (!c) return;
    try {
      DWMusic.checkedSong(c);
    } catch (e) {
      if (typeof toast === 'function') toast('参数超出范围：' + e.message);
      return;
    }
    if (typeof previewMix !== 'undefined') previewMix = null;
    if (needRecompose) {
      if (typeof recompose === 'function') recompose();
    } else {
      const wasPlaying = typeof playing !== 'undefined' && playing;
      if (wasPlaying && typeof stopPlayback === 'function' && typeof startPlayback === 'function') {
        stopPlayback(true);
        startPlayback();
      }
      if (typeof drawLanes === 'function') drawLanes();
    }
    syncBar();
    updateTrackEnvButtons();
    if (typeof record === 'function') record(groupKey || '');
    if (msgText && typeof message === 'function') message(msgText);
  }

  function upgradeNow() {
    const c = getSong();
    if (!canUpgrade(c) || !DWMusic?.v3?.upgradeSongToV3) return;
    try {
      DWMusic.v3.upgradeSongToV3(c);
      selectedIdx = -1;
      activeTrackEnv = -1;
      if (typeof refresh === 'function') refresh();
      if (typeof record === 'function') record();
      if (typeof toast === 'function') toast('已启用电影连奏引擎：解锁三档编配、换旋律、可视化留白与单轨包络。');
      if (typeof message === 'function') message('电影连奏已就绪 · 在「动态留白」轨拖动手柄调淡入淡出，或点音轨「线」展开单轨包络');
    } catch (e) {
      if (typeof toast === 'function') toast('启用电影连奏失败：' + (e?.message || e));
    }
  }

  function addWindowAt(centerTime, preset = 'soft') {
    const c = getSong();
    if (!c) return;
    if (canUpgrade(c)) upgradeNow();
    if (!isV3(c)) {
      if (typeof toast === 'function') toast('请先切换到「全片连奏交响（Style 6）」再使用动态留白包络轨。');
      return;
    }
    const wins = c.performance.silenceWindows;
    const dur = c.d;
    const tCenter = clampV(Number.isFinite(centerTime) ? centerTime : (typeof currentTime === 'function' ? currentTime() : dur * 0.5), 0.15, Math.max(0.2, dur - 0.15));

    let lo = 0.05, hi = dur - 0.05;
    for (const w of wins) {
      if (w.to <= tCenter) lo = Math.max(lo, w.to + 0.04);
      else if (w.from >= tCenter) hi = Math.min(hi, w.from - 0.04);
      else {
        selectedIdx = wins.indexOf(w);
        drawEnvelope(scoreView.layout());
        syncBar();
        if (typeof toast === 'function') toast('当前位置已有留白区间，已自动选中，直接拖动手柄即可调整。');
        return;
      }
    }
    if (hi - lo < 0.12) {
      if (typeof toast === 'function') toast('此处前后留白太密，请先移动播放头到空隙处再添加。');
      return;
    }

    const wantLen = preset === 'breath' ? 0.32 : Math.min(2.2, Math.max(0.4, (hi - lo) * 0.55));
    const half = Math.min(wantLen * 0.5, (hi - lo) * 0.45);
    const from = r3(clampV(tCenter - half, lo, hi - 0.08));
    const to = r3(clampV(from + Math.max(0.08, half * 2), from + 0.08, hi));

    const cfg = preset === 'dialogue'
      ? { gain: 0.16, fadeOut: 0.40, fadeIn: 0.40, preReverb: true, label: '对白避让' }
      : preset === 'breath'
      ? { gain: 0.00, fadeOut: 0.08, fadeIn: 0.025, preReverb: false, label: '电影气口' }
      : { gain: 0.00, fadeOut: 0.60, fadeIn: 0.50, preReverb: false, label: '柔和留白' };

    const nw = {
      from,
      to,
      gain: cfg.gain,
      edge: Math.max(cfg.fadeOut, cfg.fadeIn),
      fadeOut: r3(Math.min(cfg.fadeOut, Math.max(0.02, from))),
      fadeIn: r3(Math.min(cfg.fadeIn, Math.max(0.02, dur - to))),
      preReverb: cfg.preReverb,
      label: cfg.label
    };
    wins.push(nw);
    wins.sort((a, b) => a.from - b.from);
    selectedIdx = wins.indexOf(nw);
    commitV3Change('', `已添加「${nw.label}」${fmtWin(nw)}`);
  }

  function deleteSelected() {
    const c = getSong();
    if (!isV3(c)) return;
    const wins = c.performance.silenceWindows;
    if (selectedIdx < 0 || selectedIdx >= wins.length) return;
    const removed = wins.splice(selectedIdx, 1)[0];
    selectedIdx = Math.min(selectedIdx, wins.length - 1);
    commitV3Change('', `已删除留白区间（${removed.from.toFixed(2)}–${removed.to.toFixed(2)}s）`);
  }

  function applyPresetToSelected(kind) {
    const c = getSong();
    if (!isV3(c)) return;
    const w = c.performance.silenceWindows[selectedIdx];
    if (!w) return;
    if (kind === 'soft') {
      w.gain = 0.00; w.fadeOut = 0.65; w.fadeIn = 0.55; w.edge = 0.65; w.preReverb = false;
      if (!w.label) w.label = '柔和留白';
    } else if (kind === 'dialogue') {
      w.gain = 0.16; w.fadeOut = 0.42; w.fadeIn = 0.42; w.edge = 0.42; w.preReverb = true;
      if (!w.label) w.label = '对白避让';
    } else if (kind === 'breath') {
      w.gain = 0.00; w.fadeOut = 0.085; w.fadeIn = 0.025; w.edge = 0.085; w.preReverb = false;
      if (!w.label) w.label = '电影气口';
    }
    commitV3Change('v3preset', '已更新留白曲线：' + fmtWin(w));
  }

  function togglePreReverbSelected() {
    const c = getSong();
    if (!isV3(c)) return;
    const w = c.performance.silenceWindows[selectedIdx];
    if (!w) return;
    w.preReverb = !w.preReverb;
    commitV3Change('v3prerev', w.preReverb
      ? '已开启「保留自然残响（Pre-Reverb）」：干声淡出，音乐厅尾音优雅散开'
      : '已切换为「混响后严苛静音」：留白区间内无任何混响残留');
  }

  function toggleFlag(flagKey, labelOn, labelOff, needRecompose = false) {
    const c = getSong();
    if (!isV3(c)) return;
    c.performance[flagKey] = !c.performance[flagKey];
    const isActive = !c.performance[flagKey];
    commitV3Change('', isActive ? labelOn : labelOff, needRecompose);
  }

  function currentProfile(c) {
    if (!isV3(c)) return 'pure-acoustic';
    const p = c.performance;
    if (p.orchestrationProfile && window.DWOneSignal?.PROFILES?.[p.orchestrationProfile]) {
      return p.orchestrationProfile;
    }
    if (p.soundMode === 'hybrid' || p.soundMode === 'electronic') return 'modern-hybrid';
    return 'pure-acoustic';
  }

  function currentStylePreset(c) {
    if (!isV3(c) || !window.DWOneSignal?.normalizeStylePreset) return 'balanced';
    return window.DWOneSignal.normalizeStylePreset(c.performance.stylePreset, c);
  }

  function switchProfile(profileId) {
    const c = getSong();
    if (!c || Number(c.id) !== 6) return;
    if (!window.DWOneSignal?.PROFILES?.[profileId]) return;
    const prof = window.DWOneSignal.PROFILES[profileId];
    const presetId = currentStylePreset(c);
    if (!isV3(c)) {
      window.DWOneSignal.applyToSong(c, { profile: profileId, stylePreset: presetId });
    } else if (c.performance.composerVersion === 7) {
      DWMusic.v3.recompileOneSignal(c, { profile: profileId, stylePreset: presetId, preserveWindows: true });
    } else {
      // Preserve custom hand-crafted events on non-V7 songs unless user clicks explicit V7 recompile
      c.performance.orchestrationProfile = profileId;
      c.performance.soundMode = prof.soundMode;
    }
    if (typeof refresh === 'function') refresh();
    if (typeof record === 'function') record('');
    const presetName = window.DWOneSignal.STYLE_PRESETS?.[presetId]?.name;
    if (typeof message === 'function') {
      message(`已切换编配档位：${prof.name}${presetId !== 'balanced' && presetName ? ' · ' + presetName : ''}（${prof.desc}）`);
    }
  }

  function recompileV7(newSeed = false) {
    const c = getSong();
    if (!c || Number(c.id) !== 6 || !window.DWOneSignal) return;
    const profId = currentProfile(c);
    const presetId = currentStylePreset(c);
    const nextSeed = newSeed
      ? (((c.performance?.seed || 20261235) + 1009 + Math.floor(Math.random() * 8999)) >>> 0)
      : (c.performance?.seed || 20261235);
    try {
      DWMusic.v3.recompileOneSignal(c, {
        profile: profId,
        stylePreset: presetId,
        seed: nextSeed,
        preserveWindows: !newSeed && Boolean(c.performance?.silenceWindows?.length)
      });
      selectedIdx = -1;
      if (typeof refresh === 'function') refresh();
      if (typeof record === 'function') record('');
      const profName = window.DWOneSignal.PROFILES[profId]?.name || profId;
      const presetName = window.DWOneSignal.STYLE_PRESETS?.[presetId]?.name;
      const tag = presetId !== 'balanced' && presetName ? `${presetName} · ${profName}` : profName;
      if (typeof message === 'function') {
        message(newSeed
          ? `已换用全新原创旋律并重新编曲（${tag}）`
          : `已按当前分段重新编曲（${tag} · 全片顺滑连奏）`);
      }
    } catch (e) {
      if (typeof toast === 'function') toast('重新编曲失败：' + (e?.message || e));
    }
  }

  // ===== Phase 3: Original Video Waveform Sync & One-Click Speech Auto-Ducking =====
  async function syncVideoWave() {
    if (!window.DW_REF_DNA) return;
    const url = typeof filmURL !== 'undefined' ? filmURL : '';
    const startSec = typeof clipStart !== 'undefined' ? clipStart : 0;
    const c = getSong();
    if (!url || !c) {
      window.DW_REF_DNA.clearVideoWave();
      if (typeof drawLanes === 'function') drawLanes();
      return;
    }
    waveLoading = true;
    try {
      const wave = await window.DW_REF_DNA.loadVideoWaveform(url, startSec, c.d);
      if (wave && typeof drawLanes === 'function') drawLanes();
    } finally {
      waveLoading = false;
    }
  }

  async function autoDuckFromVideo() {
    const c = getSong();
    if (!c) return;
    if (canUpgrade(c)) upgradeNow();
    if (!isV3(c)) {
      if (typeof toast === 'function') toast('请先切换到「全片连奏交响（Style 6）」再使用自动避让。');
      return;
    }
    if (!window.DW_REF_DNA) return;
    let wave = window.DW_REF_DNA.getVideoWave();
    if (!wave && typeof filmURL !== 'undefined' && filmURL) {
      if (typeof message === 'function') message('正在分析原片人声与音效尖峰…');
      await syncVideoWave();
      wave = window.DW_REF_DNA.getVideoWave();
    }
    if (!wave) {
      if (typeof toast === 'function') toast('请先在上方导入参考视频，再一键检测原片人声尖峰。');
      return;
    }
    const detected = wave.speechWindows || [];
    if (!detected.length) {
      if (typeof toast === 'function') toast('原片未检测到明显的独立对白/音效尖峰区间。');
      return;
    }
    const wins = c.performance.silenceWindows;
    let added = 0;
    for (const dw of detected) {
      const overlaps = wins.some(w => !(dw.to <= w.from + 0.02 || dw.from >= w.to - 0.02));
      if (!overlaps) {
        wins.push(Object.assign({}, dw));
        added++;
      }
    }
    if (!added) {
      if (typeof toast === 'function') toast('检测到的原声尖峰区间已全部覆盖，可直接拖动手柄微调。');
      return;
    }
    wins.sort((a, b) => a.from - b.from);
    selectedIdx = 0;
    commitV3Change('', `已按原片人声/音效波形自动生成 ${added} 处柔和避让窗口（支持 Ctrl+Z 撤销）`);
    if (typeof toast === 'function') toast(`已自动生成 ${added} 处对白避让草稿，可直接拖动手柄精调。`);
  }

  function mountEnvRow(namesEl) {
    if (!namesEl) return;
    const c = getSong();
    const envLane = byId('envLane');
    const existing = namesEl.querySelector('.env-row');
    if (existing) existing.remove();
    if (!isV3(c)) {
      if (envLane) envLane.hidden = true;
      return;
    }
    if (envLane) envLane.hidden = false;

    const row = document.createElement('div');
    row.className = 'env-row';
    row.innerHTML = `
      <div class="env-title">
        <span class="env-dot"></span>
        <b>动态留白</b>
        <small class="mono">淡出/淡入</small>
      </div>
      <div class="env-actions">
        <button type="button" class="mini env-auto" title="自动检测已载入视频的人声/音效尖峰并生成柔和避让草稿">自动避让</button>
        <button type="button" class="mini env-add" title="在播放头位置添加柔和留白/淡入淡出">＋ 留白</button>
      </div>
    `;
    row.querySelector('.env-add').onclick = () => addWindowAt(typeof currentTime === 'function' ? currentTime() : undefined, 'soft');
    row.querySelector('.env-auto').onclick = autoDuckFromVideo;

    const head = namesEl.querySelector('.mixHeading');
    if (head && head.nextSibling) namesEl.insertBefore(row, head.nextSibling);
    else namesEl.appendChild(row);
  }

  // ===== Phase 3: Per-Track Volume Automation UI (like PR / Logic) =====
  function getTrackEnvPoints(c, tr) {
    if (!isV3(c) || !c.performance.trackEnvelopes) return [];
    return c.performance.trackEnvelopes[String(tr)] || [];
  }

  function ensureTrackEnvPoints(c, tr) {
    if (!c.performance.trackEnvelopes) c.performance.trackEnvelopes = {};
    const k = String(tr);
    if (!Array.isArray(c.performance.trackEnvelopes[k])) c.performance.trackEnvelopes[k] = [];
    return c.performance.trackEnvelopes[k];
  }

  function updateTrackEnvButtons() {
    const c = getSong();
    const names = byId('names');
    const lanes = byId('lanes');
    if (!names || !lanes) return;
    const v3 = isV3(c);
    if (!v3) activeTrackEnv = -1;
    names.querySelectorAll('.channel').forEach(row => {
      const tr = Number(row.dataset.tr);
      const btn = row.querySelector('.env-btn');
      if (!btn) return;
      const pts = getTrackEnvPoints(c, tr);
      btn.setAttribute('aria-pressed', String(activeTrackEnv === tr));
      btn.classList.toggle('has-pts', pts.length > 0);
      btn.title = activeTrackEnv === tr
        ? '正在编辑本轨音量包络（单击加点，上下拖动 -24..+9 dB，双击归零，右键删点，再点关闭）'
        : `展开本轨音量包络${pts.length ? `（已有 ${pts.length} 个控制点）` : ''}`;
    });
    lanes.querySelectorAll('.lane').forEach(lane => {
      const tr = Number(lane.dataset.tr);
      lane.classList.toggle('env-editing', v3 && activeTrackEnv === tr);
    });
  }

  function afterBuildTracks() {
    const c = getSong();
    const names = byId('names');
    const lanes = byId('lanes');
    if (!names || !lanes || !isV3(c)) {
      activeTrackEnv = -1;
      return;
    }
    names.querySelectorAll('.channel').forEach(row => {
      if (row.querySelector('.env-btn')) return;
      const tr = Number(row.dataset.tr);
      if (!Number.isInteger(tr) || tr < 0 || tr > 6) return;
      row.classList.add('has-env-btn');
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'ms env-btn';
      btn.textContent = '线';
      btn.setAttribute('aria-pressed', String(activeTrackEnv === tr));
      btn.onclick = () => {
        activeTrackEnv = activeTrackEnv === tr ? -1 : tr;
        updateTrackEnvButtons();
        if (typeof drawLanes === 'function') drawLanes();
        if (activeTrackEnv >= 0 && typeof message === 'function') {
          message('已展开单轨音量包络：在高亮音轨上单击加点，上下拖动调节 -24..+9 dB，右键删点');
        }
      };
      const soloBtn = row.querySelector('.solo');
      if (soloBtn && soloBtn.nextSibling) row.insertBefore(btn, soloBtn.nextSibling);
      else row.appendChild(btn);
    });
    lanes.querySelectorAll('.lane').forEach(bindTrackLaneEnv);
    updateTrackEnvButtons();
  }

  function isTrackEnvActive(target) {
    if (!target || !target.classList || !target.classList.contains('lane')) return false;
    const c = getSong();
    return isV3(c) && Number(target.dataset.tr) === activeTrackEnv;
  }

  function trackLaneMetrics(canvas, view) {
    const rect = canvas.getBoundingClientRect();
    const w = Math.max(1, rect.width);
    const h = Math.max(1, rect.height);
    const pad = 4;
    const usable = Math.max(8, h - pad * 2);
    // Map +9 dB -> top (pad), -24 dB -> bottom (h - pad)
    const dbToY = (db) => pad + ((9 - clampV(db, -24, 9)) / 33) * usable;
    const yToDb = (y) => Math.round(clampV(9 - ((y - pad) / usable) * 33, -24, 9) * 2) / 2;
    const tToX = (t) => ((t - view.left) / view.span) * w;
    const xToT = (x) => view.left + (x / w) * view.span;
    return { rect, w, h, dbToY, yToDb, tToX, xToT };
  }

  function bindTrackLaneEnv(canvas) {
    if (!canvas || canvas.dataset.trackEnvBound) return;
    canvas.dataset.trackEnvBound = '1';

    const findNearPt = (pts, m, mx, my) => {
      for (let i = 0; i < pts.length; i++) {
        const px = m.tToX(pts[i].t);
        const py = m.dbToY(pts[i].db);
        if (Math.hypot(mx - px, my - py) <= 9) return i;
      }
      return -1;
    };

    canvas.addEventListener('pointerdown', (e) => {
      const c = getSong();
      const tr = Number(canvas.dataset.tr);
      if (!isV3(c) || tr !== activeTrackEnv || e.button !== 0 || e.shiftKey) return;
      e.preventDefault();
      e.stopPropagation();

      const view = scoreView.layout();
      const m = trackLaneMetrics(canvas, view);
      const mx = e.clientX - m.rect.left;
      const my = e.clientY - m.rect.top;
      const pts = ensureTrackEnvPoints(c, tr);
      let idx = findNearPt(pts, m, mx, my);
      let created = false;
      if (idx < 0) {
        const t = r3(clampV(m.xToT(mx), 0, c.d));
        let db = m.yToDb(my);
        if (Math.abs(db) <= 0.8) db = 0;
        const pt = { t, db };
        pts.push(pt);
        pts.sort((a, b) => a.t - b.t);
        idx = pts.indexOf(pt);
        created = true;
      }
      trackEnvDrag = { pointerId: e.pointerId, tr, pt: pts[idx], moved: created };
      try { canvas.setPointerCapture(e.pointerId); } catch (_) {}
      if (typeof drawLanes === 'function') drawLanes();
      showTip(e.clientX, e.clientY, `轨 ${tr + 1} 包络 · ${pts[idx].t.toFixed(2)}s · ${pts[idx].db > 0 ? '+' : ''}${pts[idx].db.toFixed(1)} dB`);
    });

    canvas.addEventListener('pointermove', (e) => {
      const c = getSong();
      const tr = Number(canvas.dataset.tr);
      if (!isV3(c) || tr !== activeTrackEnv) return;
      const view = scoreView.layout();
      const m = trackLaneMetrics(canvas, view);
      const mx = e.clientX - m.rect.left;
      const my = e.clientY - m.rect.top;

      if (!trackEnvDrag || trackEnvDrag.tr !== tr) {
        const pts = getTrackEnvPoints(c, tr);
        const hit = findNearPt(pts, m, mx, my);
        if (hit >= 0) {
          canvas.style.cursor = 'ns-resize';
          showTip(e.clientX, e.clientY, `轨 ${tr + 1} 控制点 · ${pts[hit].t.toFixed(2)}s · ${pts[hit].db > 0 ? '+' : ''}${pts[hit].db.toFixed(1)} dB（右键删除）`);
        } else {
          canvas.style.cursor = 'crosshair';
          hideTip();
        }
        return;
      }
      if (trackEnvDrag.pointerId !== e.pointerId) return;
      trackEnvDrag.moved = true;
      const pts = ensureTrackEnvPoints(c, tr);
      const pt = trackEnvDrag.pt;
      pt.t = r3(clampV(m.xToT(mx), 0, c.d));
      let db = m.yToDb(my);
      if (Math.abs(db) <= 0.8) db = 0;
      pt.db = db;
      pts.sort((a, b) => a.t - b.t);
      if (typeof drawLanes === 'function') drawLanes();
      showTip(e.clientX, e.clientY, `轨 ${tr + 1} 包络 · ${pt.t.toFixed(2)}s · ${pt.db > 0 ? '+' : ''}${pt.db.toFixed(1)} dB`);
    });

    const endTrackDrag = (e) => {
      if (!trackEnvDrag || (e.type !== 'blur' && trackEnvDrag.pointerId !== e.pointerId)) return;
      const { tr, pt, moved } = trackEnvDrag;
      trackEnvDrag = null;
      hideTip();
      if (moved) {
        commitV3Change('v3trenv', `已更新轨 ${tr + 1} 音量包络（${pt.t.toFixed(2)}s · ${pt.db > 0 ? '+' : ''}${pt.db.toFixed(1)} dB）`);
      }
    };
    canvas.addEventListener('pointerup', endTrackDrag);
    canvas.addEventListener('pointercancel', endTrackDrag);
    canvas.addEventListener('pointerleave', () => { if (!trackEnvDrag) hideTip(); });

    canvas.addEventListener('dblclick', (e) => {
      const c = getSong();
      const tr = Number(canvas.dataset.tr);
      if (!isV3(c) || tr !== activeTrackEnv) return;
      const view = scoreView.layout();
      const m = trackLaneMetrics(canvas, view);
      const pts = getTrackEnvPoints(c, tr);
      const hit = findNearPt(pts, m, e.clientX - m.rect.left, e.clientY - m.rect.top);
      if (hit >= 0) {
        e.preventDefault();
        pts[hit].db = 0;
        commitV3Change('v3trenv', `已将轨 ${tr + 1} 控制点归零（0.0 dB）`);
      }
    });

    canvas.addEventListener('contextmenu', (e) => {
      const c = getSong();
      const tr = Number(canvas.dataset.tr);
      if (!isV3(c) || tr !== activeTrackEnv) return;
      const view = scoreView.layout();
      const m = trackLaneMetrics(canvas, view);
      const pts = getTrackEnvPoints(c, tr);
      const hit = findNearPt(pts, m, e.clientX - m.rect.left, e.clientY - m.rect.top);
      if (hit >= 0) {
        e.preventDefault();
        pts.splice(hit, 1);
        if (!pts.length && c.performance.trackEnvelopes) delete c.performance.trackEnvelopes[String(tr)];
        commitV3Change('v3trenv', `已删除轨 ${tr + 1} 包络控制点`);
      }
    });
  }

  function syncBar() {
    const bar = byId('v3Bar');
    if (!bar) return;
    const c = getSong();
    if (!c) {
      bar.hidden = true;
      return;
    }
    const cid = Number(c.id);
    if (cid >= 0 && cid <= 5) {
      const styleObj = window.DWMusic?.styles?.[cid];
      if (!styleObj || !window.DWOneSignal) {
        bar.hidden = true;
        return;
      }
      bar.hidden = false;
      bar.className = 'v3-bar v3-convert';
      bar.innerHTML = `
        <div class="v3-left">
          <span class="v3-badge legacy">经典手法</span>
          <span class="note">当前为 <b>${styleObj.name}</b>（${styleObj.author}），可保留全部分段与对白，一键转为该风格的 7 轨电影连奏</span>
        </div>
        <div class="v3-right">
          <button type="button" class="mini accent v3-convert-btn" id="v3ConvertStyleBtn" title="保持当前分段与对白设置，按「${styleObj.name}」的调性与律动生成全片连奏交响">✦ 按「${styleObj.name}」风格转为全片连奏</button>
        </div>
      `;
      bar.querySelector('#v3ConvertStyleBtn').onclick = () => {
        if (typeof window.DW_SCORE_CONVERT_STYLE === 'function') window.DW_SCORE_CONVERT_STYLE(cid);
      };
      return;
    }
    if (cid !== 6) {
      bar.hidden = true;
      return;
    }
    bar.hidden = false;

    if (!isV3(c)) {
      bar.className = 'v3-bar v3-legacy';
      bar.innerHTML = `
        <div class="v3-left">
          <span class="v3-badge legacy">经典连奏</span>
          <span class="note">开启「电影连奏」即可使用 <b>七大风格</b>、<b>三档编配</b>、<b>换旋律</b>、<b>留白淡入淡出</b> 与 <b>单轨包络</b></span>
        </div>
        <div class="v3-right">
          <button type="button" class="mini accent" id="v3UpgradeBtn">启用电影连奏</button>
        </div>
      `;
      bar.querySelector('#v3UpgradeBtn').onclick = upgradeNow;
      return;
    }

    const p = c.performance;
    const wins = p.silenceWindows || [];
    if (selectedIdx >= wins.length) selectedIdx = wins.length - 1;
    const sel = selectedIdx >= 0 ? wins[selectedIdx] : null;
    const profId = currentProfile(c);
    const presetId = currentStylePreset(c);
    const isV7 = p.composerVersion === 7;
    const presetList = window.DWOneSignal?.STYLE_PRESET_IDS || ['balanced'];
    const presetMap = window.DWOneSignal?.STYLE_PRESETS || {};
    const styleOptionsHtml = presetList.map(id => {
      const info = presetMap[id] || { name: id };
      return `<option value="${id}"${id === presetId ? ' selected' : ''}>风格：${info.name}</option>`;
    }).join('');

    bar.className = 'v3-bar v3-active';
    bar.innerHTML = `
      <div class="v3-left">
        <span class="v3-badge" title="全片统一节拍连奏 · 物理延音踏板 · 双席立体声弦乐 · 85区声学校准">${isV7 ? '✦ 电影连奏' : '✦ 精修演奏'}</span>
        ${window.DWOneSignal ? `<select class="v3-style-sel" id="v7StyleSelect" aria-label="全片连奏风格" title="一键切换全片连奏的风格基底（与左侧六大手法一一对应）">${styleOptionsHtml}</select>` : ''}
        <div class="v3-prof-group" role="group" aria-label="编配风格">
          <button type="button" class="v3-prof" data-prof="pure-acoustic" aria-pressed="${profId === 'pure-acoustic'}" title="100% 实录钢琴、毡琴、竖琴与室内乐弦乐，无电子音与刺耳跳弓">纯原声电影</button>
          <button type="button" class="v3-prof" data-prof="trailer-epic" aria-pressed="${profId === 'trailer-epic'}" title="大气电影宣传片交响：弦乐与竖琴之上叠加圆号与克制影院定音鼓">宣传片史诗</button>
          <button type="button" class="v3-prof" data-prof="modern-hybrid" aria-pressed="${profId === 'modern-hybrid'}" title="现代电钢、宽广合成铺底与现代轻律动鼓组">现代流行</button>
        </div>
        <div class="v3-toggles" role="group" aria-label="连奏快捷工具与实时开关">
          <button type="button" class="v3-pill v3-action" id="v7RerollBtn" title="保持当前风格与分段情绪，换一条全新的原创主旋律">换旋律</button>
          <button type="button" class="v3-pill v3-action" id="v7RecompileBtn" title="按当前各段情绪、节奏感、快乐与留白标记，一键重新编排全片">重新编曲</button>
          <button type="button" class="v3-pill" data-flag="calBypass" aria-pressed="${!p.calBypass}" title="切换 85 区采样起音与响度校准">85区校准</button>
          <button type="button" class="v3-pill" data-flag="spaceBypass" aria-pressed="${!p.spaceBypass}" title="切换三维早反射 + 厅堂空间">三维空间</button>
          <button type="button" class="v3-pill" data-flag="gateBypass" aria-pressed="${!p.gateBypass}" title="切换音轨留白与淡入淡出包络">留白包络</button>
        </div>
      </div>
      <div class="v3-right">
        ${sel ? `
          <span class="v3-sel-info mono" title="可直接拖动上方包络轨的圆点/方点/底线微调">${fmtWin(sel, true)}</span>
          <button type="button" class="v3-prerev" id="v3PreRevBtn" aria-pressed="${Boolean(sel.preReverb)}" title="开启：仅淡出干声演奏，让音乐厅自然残响优雅散开；关闭：混响后彻底零静音">保留残响</button>
          <button type="button" class="mini v3-preset" data-preset="soft" title="柔和淡出 0.65s / 深度 0% / 淡入 0.55s">柔和</button>
          <button type="button" class="mini v3-preset" data-preset="dialogue" title="对白柔避 · 保留残响">对白</button>
          <button type="button" class="mini v3-preset" data-preset="breath" title="紧致气口 0.085s / 深度 0%">气口</button>
          <button type="button" class="mini v3-del" title="删除当前选中留白区间（Delete）">删除</button>
        ` : `
          <span class="note v3-tip-inline">拖手柄调留白 · 双击新增 · 点<b>「线」</b>调包络</span>
        `}
      </div>
    `;

    const styleSel = bar.querySelector('#v7StyleSelect');
    if (styleSel) {
      styleSel.onchange = () => {
        if (typeof window.DW_SCORE_CONVERT_STYLE === 'function') window.DW_SCORE_CONVERT_STYLE(styleSel.value);
      };
    }
    bar.querySelectorAll('.v3-prof').forEach(btn => {
      btn.onclick = () => switchProfile(btn.dataset.prof);
    });
    bar.querySelector('#v7RerollBtn').onclick = () => recompileV7(true);
    bar.querySelector('#v7RecompileBtn').onclick = () => recompileV7(false);
    bar.querySelector('[data-flag="calBypass"]').onclick = () => toggleFlag('calBypass', '已开启 85 区采样声学校准', '已旁路采样校准（原始采样直出对比）', true);
    bar.querySelector('[data-flag="spaceBypass"]').onclick = () => toggleFlag('spaceBypass', '已开启 7 轨三维早反射 + 大厅空间', '已切换至平面单层混响（对比模式）', false);
    bar.querySelector('[data-flag="gateBypass"]').onclick = () => toggleFlag('gateBypass', '已开启动态留白与淡入淡出包络', '已旁路动态留白包络（原始满铺对比）', false);

    if (sel) {
      bar.querySelector('#v3PreRevBtn').onclick = togglePreReverbSelected;
      bar.querySelectorAll('.v3-preset').forEach(btn => {
        btn.onclick = () => applyPresetToSelected(btn.dataset.preset);
      });
      bar.querySelector('.v3-del').onclick = deleteSelected;
    }
  }

  // Geometry helpers for #envLane
  function envMetrics(canvas, view) {
    const rect = canvas.getBoundingClientRect();
    const w = Math.max(1, rect.width);
    const h = Math.max(1, rect.height);
    const padTop = 8, padBot = 7;
    const usableH = Math.max(10, h - padTop - padBot);
    const tToX = (t) => ((t - view.left) / view.span) * w;
    const xToT = (x) => view.left + (x / w) * view.span;
    const gToY = (g) => padTop + (1 - clampV(g, 0, 1)) * usableH;
    const yToG = (y) => clampV(1 - (y - padTop) / usableH, 0, 1);
    return { rect, w, h, padTop, padBot, usableH, tToX, xToT, gToY, yToG };
  }

  function hitTestEnvelope(canvas, view, clientX, clientY) {
    const c = getSong();
    if (!isV3(c)) return null;
    const m = envMetrics(canvas, view);
    const mx = clientX - m.rect.left;
    const my = clientY - m.rect.top;
    const wins = c.performance.silenceWindows || [];
    const hitR = 9;

    const order = wins.map((_, i) => i);
    if (selectedIdx >= 0 && selectedIdx < wins.length) {
      order.splice(order.indexOf(selectedIdx), 1);
      order.unshift(selectedIdx);
    }

    for (const idx of order) {
      const w = wins[idx];
      const fOut = w.fadeOut !== undefined ? w.fadeOut : (w.edge || 0.08);
      const fIn = w.fadeIn !== undefined ? w.fadeIn : (w.edge || 0.08);
      const xOut = m.tToX(Math.max(0, w.from - fOut));
      const xFrom = m.tToX(w.from);
      const xTo = m.tToX(w.to);
      const xIn = m.tToX(Math.min(c.d, w.to + fIn));
      const yTop = m.gToY(1);
      const yFloor = m.gToY(w.gain);

      if (Math.hypot(mx - xOut, my - yTop) <= hitR) return { idx, part: 'fadeOut' };
      if (Math.hypot(mx - xIn, my - yTop) <= hitR) return { idx, part: 'fadeIn' };
      if (Math.hypot(mx - xFrom, my - yFloor) <= hitR) return { idx, part: 'from' };
      if (Math.hypot(mx - xTo, my - yFloor) <= hitR) return { idx, part: 'to' };
      if (mx >= xFrom + 4 && mx <= xTo - 4 && Math.abs(my - yFloor) <= 7) return { idx, part: 'gain' };
      if (mx >= Math.min(xOut, xFrom) - 3 && mx <= Math.max(xIn, xTo) + 3 && my >= 2 && my <= m.h - 2) {
        return { idx, part: 'body' };
      }
    }
    return null;
  }

  function drawEnvelope(view) {
    const c = getSong();
    const canvas = byId('envLane');
    if (!canvas || !isV3(c)) return;
    const p = c.performance;
    const [g, w, h] = canvasSize(canvas);
    const css = getComputedStyle(document.body);
    const colBg = css.getPropertyValue('--well').trim() || '#14171c';
    const colLine = css.getPropertyValue('--line').trim() || '#2a303a';
    const colOk = css.getPropertyValue('--ok').trim() || '#4fd6b8';
    const colWarn = css.getPropertyValue('--warn').trim() || '#f2b866';
    const colTx2 = css.getPropertyValue('--tx2').trim() || '#8b95a5';

    const padTop = 8, padBot = 7;
    const usableH = Math.max(10, h - padTop - padBot);
    const tToX = (t) => ((t - view.left) / view.span) * w;
    const gToY = (val) => padTop + (1 - clampV(val, 0, 1)) * usableH;

    g.fillStyle = colBg;
    g.fillRect(0, 0, w, h);

    // Phase 3: Original Video Audio Waveform Backdrop (translucent slate-blue!)
    const vWave = window.DW_REF_DNA?.getVideoWave?.();
    if (vWave && vWave.peaks && vWave.peaks.length && vWave.duration > 0) {
      const peaks = vWave.peaks;
      const n = peaks.length;
      const midY = h * 0.54;
      const maxAmp = h * 0.40;
      g.fillStyle = 'rgba(110, 178, 255, 0.24)';
      const stepPx = Math.max(1, Math.floor(w / 420));
      for (let px = 0; px < w; px += stepPx) {
        const t = view.left + (px / w) * view.span;
        const bin = Math.floor((t / vWave.duration) * n);
        if (bin < 0 || bin >= n) continue;
        const amp = Math.max(0.8, peaks[bin] * maxAmp);
        g.fillRect(px, midY - amp, Math.max(1, stepPx - 0.3), amp * 2);
      }
    }

    // Rubato timeMap highlights along the top strip
    for (const tm of (p.timeMap || [])) {
      if (tm.t1 <= view.left || tm.t0 >= view.end) continue;
      const x0 = Math.max(0, tToX(tm.t0));
      const x1 = Math.min(w, tToX(tm.t1));
      g.fillStyle = 'rgba(79, 214, 184, 0.08)';
      g.fillRect(x0, 0, Math.max(1, x1 - x0), 3);
    }

    // Guide lines
    g.strokeStyle = colLine;
    g.lineWidth = 1;
    g.setLineDash([2, 3]);
    [1, 0.5, 0].forEach(lvl => {
      const y = Math.round(gToY(lvl)) + 0.5;
      g.beginPath(); g.moveTo(0, y); g.lineTo(w, y); g.stroke();
    });
    g.setLineDash([]);

    const wins = p.silenceWindows || [];
    const bypassed = Boolean(p.gateBypass);

    for (let i = 0; i < wins.length; i++) {
      const win = wins[i];
      const fOut = win.fadeOut !== undefined ? win.fadeOut : (win.edge || 0.08);
      const fIn = win.fadeIn !== undefined ? win.fadeIn : (win.edge || 0.08);
      const a0 = Math.max(0, win.from - fOut);
      const b1 = Math.min(c.d, win.to + fIn);
      if (b1 <= view.left || a0 >= view.end) continue;

      const x0 = tToX(a0), xF = tToX(win.from), xT = tToX(win.to), x1 = tToX(b1);
      const isSel = i === selectedIdx;
      const isZero = win.gain <= 0.005;
      const isPre = Boolean(win.preReverb);

      g.fillStyle = bypassed
        ? 'rgba(139, 149, 165, 0.08)'
        : isPre
        ? (isSel ? 'rgba(122, 216, 255, 0.24)' : 'rgba(122, 216, 255, 0.12)')
        : isZero
        ? (isSel ? 'rgba(242, 184, 102, 0.22)' : 'rgba(242, 184, 102, 0.12)')
        : (isSel ? 'rgba(79, 214, 184, 0.22)' : 'rgba(79, 214, 184, 0.11)');
      g.fillRect(Math.max(0, x0), 0, Math.max(1, Math.min(w, x1) - Math.max(0, x0)), h);

      g.fillStyle = bypassed
        ? 'rgba(139, 149, 165, 0.14)'
        : isPre
        ? (isSel ? 'rgba(122, 216, 255, 0.30)' : 'rgba(122, 216, 255, 0.17)')
        : isZero
        ? (isSel ? 'rgba(242, 184, 102, 0.30)' : 'rgba(242, 184, 102, 0.18)')
        : (isSel ? 'rgba(79, 214, 184, 0.26)' : 'rgba(79, 214, 184, 0.15)');
      g.fillRect(Math.max(0, xF), 0, Math.max(1, Math.min(w, xT) - Math.max(0, xF)), h);

      const labelW = Math.min(w, x1) - Math.max(0, x0);
      if (labelW > 34) {
        g.fillStyle = bypassed ? colTx2 : (isPre ? '#8be0ff' : (isZero ? colWarn : colOk));
        g.font = '600 10px "Microsoft YaHei UI", sans-serif';
        const suffix = (isPre ? '·残响' : '') + (labelW > 95 ? ` ${Math.round(win.gain * 100)}%` : '');
        const txt = (win.label || (isZero ? '静音' : '避让')) + suffix;
        g.save();
        g.beginPath(); g.rect(Math.max(0, x0) + 2, 0, Math.max(0, labelW - 4), h); g.clip();
        g.fillText(txt, Math.max(0, x0) + 5, 12);
        g.restore();
      }
    }

    // Continuous exact cosine S-curve volume envelope
    const samples = Math.min(Math.max(120, Math.round(w / 2)), 800);
    g.beginPath();
    for (let s = 0; s <= samples; s++) {
      const px = (s / samples) * w;
      const t = view.left + (s / samples) * view.span;
      const envG = DWMusic.v3.envelopeGainAt(wins, t, bypassed);
      const py = gToY(envG);
      if (s === 0) g.moveTo(px, py);
      else g.lineTo(px, py);
    }
    g.strokeStyle = bypassed ? colTx2 : colOk;
    g.lineWidth = bypassed ? 1.5 : 2.1;
    if (bypassed) g.setLineDash([4, 4]);
    g.stroke();
    g.setLineDash([]);

    g.lineTo(w, h);
    g.lineTo(0, h);
    g.closePath();
    g.fillStyle = bypassed ? 'rgba(139,149,165,0.04)' : 'rgba(79, 214, 184, 0.07)';
    g.fill();

    // Drag handles
    for (let i = 0; i < wins.length; i++) {
      const win = wins[i];
      const fOut = win.fadeOut !== undefined ? win.fadeOut : (win.edge || 0.08);
      const fIn = win.fadeIn !== undefined ? win.fadeIn : (win.edge || 0.08);
      const xOut = tToX(Math.max(0, win.from - fOut));
      const xFrom = tToX(win.from);
      const xTo = tToX(win.to);
      const xIn = tToX(Math.min(c.d, win.to + fIn));
      if (xIn < -12 || xOut > w + 12) continue;

      const yTop = gToY(1);
      const yFloor = gToY(win.gain);
      const isSel = i === selectedIdx;
      const isHov = hoverInfo && hoverInfo.idx === i;
      const accent = win.preReverb ? '#7ad8ff' : (win.gain <= 0.005 ? colWarn : colOk);

      g.strokeStyle = isSel || isHov ? '#ffffff' : accent;
      g.lineWidth = isSel || (isHov && hoverInfo.part === 'gain') ? 3 : 2;
      g.beginPath(); g.moveTo(xFrom, yFloor); g.lineTo(xTo, yFloor); g.stroke();

      const drawDot = (x, y, active, square) => {
        g.fillStyle = active ? '#ffffff' : accent;
        g.strokeStyle = '#0c1016';
        g.lineWidth = 1.4;
        const r = active ? 4.6 : (isSel ? 3.8 : 3.0);
        g.beginPath();
        if (square) g.rect(x - r, y - r, r * 2, r * 2);
        else g.arc(x, y, r, 0, Math.PI * 2);
        g.fill();
        g.stroke();
      };

      drawDot(xOut, yTop, isHov && hoverInfo.part === 'fadeOut', false);
      drawDot(xIn, yTop, isHov && hoverInfo.part === 'fadeIn', false);
      drawDot(xFrom, yFloor, isHov && hoverInfo.part === 'from', true);
      drawDot(xTo, yFloor, isHov && hoverInfo.part === 'to', true);
    }

    g.fillStyle = colTx2;
    g.globalAlpha = 0.65;
    g.font = '9px "Cascadia Mono", Consolas, monospace';
    g.textAlign = 'right';
    g.fillText('100%', w - 4, padTop + 2);
    g.fillText('0%', w - 4, h - 2);
    g.textAlign = 'left';
    g.globalAlpha = 1;

    // V7 Cue Dramaturgy Top Color Ribbon (3px ultra-slim markers for joy / half / accel / silence!)
    if (Array.isArray(c.cues) && c.cues.length) {
      for (let ci = 0; ci < c.cues.length; ci++) {
        const q = c.cues[ci];
        const qEnd = c.cues[ci + 1] ? c.cues[ci + 1].at : c.d;
        if (qEnd <= view.left || q.at >= view.end) continue;
        let col = null;
        if (q.silence) col = 'rgba(242, 184, 102, 0.85)';
        else if (q.texture === 'accel') col = 'rgba(255, 118, 96, 0.85)';
        else if (q.joy) col = 'rgba(255, 214, 102, 0.85)';
        else if (q.texture === 'half') col = 'rgba(122, 216, 255, 0.78)';
        if (!col) continue;
        const rx0 = Math.max(0, tToX(q.at));
        const rx1 = Math.min(w, tToX(qEnd));
        if (rx1 > rx0 + 1) {
          g.fillStyle = col;
          g.fillRect(rx0, 0, rx1 - rx0, 3);
        }
      }
    }
  }

  function drawOverlays(view) {
    const c = getSong();
    if (!isV3(c)) return;
    drawEnvelope(view);

    const p = c.performance;
    const wins = p.silenceWindows || [];
    const bypassed = Boolean(p.gateBypass);
    const lanesEl = byId('lanes');

    if (lanesEl) {
      for (const lane of lanesEl.children) {
        const g = lane.getContext('2d');
        const dpr = Math.min(window.devicePixelRatio || 1, 2);
        const w = lane.width / dpr;
        const h = lane.height / dpr;
        if (!g || !w || !h) continue;
        g.save();
        g.setTransform(dpr, 0, 0, dpr, 0, 0);

        // 1. Translucent fade/silence curtains across all 7 instrument canvases
        if (wins.length && !bypassed) {
          for (const win of wins) {
            const fOut = win.fadeOut !== undefined ? win.fadeOut : (win.edge || 0.08);
            const fIn = win.fadeIn !== undefined ? win.fadeIn : (win.edge || 0.08);
            const a0 = Math.max(0, win.from - fOut);
            const b1 = Math.min(c.d, win.to + fIn);
            if (b1 <= view.left || a0 >= view.end) continue;
            const x0 = ((a0 - view.left) / view.span) * w;
            const xF = ((win.from - view.left) / view.span) * w;
            const xT = ((win.to - view.left) / view.span) * w;
            const x1 = ((b1 - view.left) / view.span) * w;
            const isZero = win.gain <= 0.005;
            const shade = isZero ? 'rgba(6, 9, 14, 0.62)' : 'rgba(6, 9, 14, 0.34)';
            if (xF > x0 + 0.5) {
              const grL = g.createLinearGradient(x0, 0, xF, 0);
              grL.addColorStop(0, 'rgba(6, 9, 14, 0)');
              grL.addColorStop(1, shade);
              g.fillStyle = grL;
              g.fillRect(x0, 0, xF - x0, h);
            }
            g.fillStyle = shade;
            g.fillRect(xF, 0, Math.max(1, xT - xF), h);
            if (x1 > xT + 0.5) {
              const grR = g.createLinearGradient(xT, 0, x1, 0);
              grR.addColorStop(0, shade);
              grR.addColorStop(1, 'rgba(6, 9, 14, 0)');
              g.fillStyle = grR;
              g.fillRect(xT, 0, x1 - xT, h);
            }
          }
        }

        // 2. Phase 3: Per-track volume automation curve overlay
        const tr = Number(lane.dataset.tr);
        const pts = getTrackEnvPoints(c, tr);
        const isEditing = tr === activeTrackEnv;
        if (isEditing || pts.length) {
          const pad = 4, usable = Math.max(8, h - pad * 2);
          const dbToY = (db) => pad + ((9 - clampV(db, -24, 9)) / 33) * usable;
          const tToX = (t) => ((t - view.left) / view.span) * w;
          const y0 = dbToY(0);

          // 0 dB reference line when actively editing
          if (isEditing) {
            g.strokeStyle = 'rgba(242, 184, 102, 0.30)';
            g.lineWidth = 1;
            g.setLineDash([3, 3]);
            g.beginPath(); g.moveTo(0, y0); g.lineTo(w, y0); g.stroke();
            g.setLineDash([]);
          }

          if (pts.length) {
            g.strokeStyle = isEditing ? '#f2b866' : 'rgba(242, 184, 102, 0.58)';
            g.lineWidth = isEditing ? 2.0 : 1.3;
            g.beginPath();
            const firstY = dbToY(DWMusic.v3.trackEnvDbAt(pts, view.left));
            g.moveTo(0, firstY);
            for (const pt of pts) {
              if (pt.t <= view.left || pt.t >= view.end) continue;
              g.lineTo(tToX(pt.t), dbToY(pt.db));
            }
            const lastY = dbToY(DWMusic.v3.trackEnvDbAt(pts, view.end));
            g.lineTo(w, lastY);
            g.stroke();

            if (isEditing) {
              for (const pt of pts) {
                if (pt.t < view.left || pt.t > view.end) continue;
                const px = tToX(pt.t), py = dbToY(pt.db);
                g.fillStyle = '#ffffff';
                g.strokeStyle = '#f2b866';
                g.lineWidth = 1.6;
                g.beginPath();
                g.arc(px, py, 3.6, 0, Math.PI * 2);
                g.fill();
                g.stroke();
              }
            }
          }
        }
        g.restore();
      }
    }

    // 3. Amber diamond anchor ticks on #ruler
    const ruler = byId('ruler');
    if (ruler && Array.isArray(p.anchors)) {
      ruler.querySelectorAll('.v3-anchor-dot').forEach(el => el.remove());
      for (const a of p.anchors) {
        if (a < view.left || a > view.end) continue;
        const pct = ((a - view.left) / view.span) * 100;
        const dot = document.createElement('i');
        dot.className = 'v3-anchor-dot';
        dot.style.left = pct + '%';
        dot.title = 'V3 画面锁点 · ' + a.toFixed(3) + 's';
        ruler.appendChild(dot);
      }
    }
  }

  function bindEnvelopeInteraction() {
    const canvas = byId('envLane');
    if (!canvas || canvas.dataset.v3Bound) return;
    canvas.dataset.v3Bound = '1';

    canvas.addEventListener('pointerdown', (e) => {
      const c = getSong();
      if (!isV3(c)) return;
      if (e.button === 2) return;
      if (e.button !== 0 || e.shiftKey) return;

      const view = scoreView.layout();
      const hit = hitTestEnvelope(canvas, view, e.clientX, e.clientY);
      if (!hit) {
        selectedIdx = -1;
        syncBar();
        drawEnvelope(view);
        const m = envMetrics(canvas, view);
        const t = clampV(m.xToT(e.clientX - m.rect.left), 0, c.d);
        if (typeof seekPreview === 'function') seekPreview(t, typeof playing !== 'undefined' && playing);
        return;
      }

      e.preventDefault();
      e.stopPropagation();
      selectedIdx = hit.idx;
      const w = c.performance.silenceWindows[hit.idx];
      const fOut = w.fadeOut !== undefined ? w.fadeOut : (w.edge || 0.08);
      const fIn = w.fadeIn !== undefined ? w.fadeIn : (w.edge || 0.08);
      dragState = {
        pointerId: e.pointerId,
        idx: hit.idx,
        part: hit.part,
        startX: e.clientX,
        startY: e.clientY,
        orig: { from: w.from, to: w.to, gain: w.gain, fadeOut: fOut, fadeIn: fIn },
        moved: false
      };
      try { canvas.setPointerCapture(e.pointerId); } catch (_) {}
      syncBar();
      drawEnvelope(view);
      showTip(e.clientX, e.clientY, fmtWin(w));
    });

    canvas.addEventListener('pointermove', (e) => {
      const c = getSong();
      if (!isV3(c)) return;
      const view = scoreView.layout();
      const m = envMetrics(canvas, view);

      if (!dragState) {
        const hit = hitTestEnvelope(canvas, view, e.clientX, e.clientY);
        const prev = hoverInfo;
        hoverInfo = hit;
        if (!hit) {
          canvas.style.cursor = 'crosshair';
          hideTip();
        } else {
          canvas.style.cursor = hit.part === 'gain' ? 'ns-resize' : hit.part === 'body' ? 'grab' : 'ew-resize';
          showTip(e.clientX, e.clientY, fmtWin(c.performance.silenceWindows[hit.idx]));
        }
        if ((prev?.idx !== hit?.idx) || (prev?.part !== hit?.part)) drawEnvelope(view);
        return;
      }

      if (dragState.pointerId !== e.pointerId) return;
      dragState.moved = true;
      const wins = c.performance.silenceWindows;
      const w = wins[dragState.idx];
      if (!w) return;
      const prevW = dragState.idx > 0 ? wins[dragState.idx - 1] : null;
      const nextW = dragState.idx + 1 < wins.length ? wins[dragState.idx + 1] : null;
      const minFrom = prevW ? prevW.to + 0.01 : 0.005;
      const maxTo = nextW ? nextW.from - 0.01 : c.d - 0.005;

      const dt = ((e.clientX - dragState.startX) / m.w) * view.span;
      const orig = dragState.orig;

      if (dragState.part === 'fadeOut') {
        w.fadeOut = r3(clampV(orig.fadeOut - dt, 0.01, Math.min(4.5, w.from)));
        w.edge = r3(Math.max(w.fadeOut, w.fadeIn !== undefined ? w.fadeIn : orig.fadeIn));
      } else if (dragState.part === 'fadeIn') {
        w.fadeIn = r3(clampV(orig.fadeIn + dt, 0.01, Math.min(4.5, c.d - w.to)));
        w.edge = r3(Math.max(w.fadeOut !== undefined ? w.fadeOut : orig.fadeOut, w.fadeIn));
      } else if (dragState.part === 'from') {
        w.from = r3(clampV(orig.from + dt, minFrom, w.to - 0.03));
        if (w.fadeOut !== undefined && w.fadeOut > w.from) w.fadeOut = r3(Math.max(0.01, w.from));
      } else if (dragState.part === 'to') {
        w.to = r3(clampV(orig.to + dt, w.from + 0.03, maxTo));
        if (w.fadeIn !== undefined && w.fadeIn > c.d - w.to) w.fadeIn = r3(Math.max(0.01, c.d - w.to));
      } else if (dragState.part === 'gain') {
        let gVal = m.yToG(e.clientY - m.rect.top);
        if (gVal < 0.04) gVal = 0;
        else if (gVal > 0.96) gVal = 1;
        w.gain = Math.round(gVal * 100) / 100;
      } else if (dragState.part === 'body') {
        canvas.style.cursor = 'grabbing';
        const len = orig.to - orig.from;
        const nextFrom = r3(clampV(orig.from + dt, minFrom, maxTo - len));
        w.from = nextFrom;
        w.to = r3(nextFrom + len);
      }

      if (typeof drawLanes === 'function') drawLanes();
      syncBar();
      showTip(e.clientX, e.clientY, fmtWin(w));
    });

    const endDrag = (e) => {
      if (!dragState || (e.type !== 'blur' && dragState.pointerId !== e.pointerId)) return;
      const moved = dragState.moved;
      const idx = dragState.idx;
      dragState = null;
      canvas.style.cursor = 'crosshair';
      hideTip();
      const c = getSong();
      if (moved && isV3(c) && c.performance.silenceWindows[idx]) {
        commitV3Change('v3env', '已调整留白包络：' + fmtWin(c.performance.silenceWindows[idx]));
      }
    };

    canvas.addEventListener('pointerup', endDrag);
    canvas.addEventListener('pointercancel', endDrag);
    canvas.addEventListener('pointerleave', () => {
      if (!dragState) {
        hoverInfo = null;
        hideTip();
        const c = getSong();
        if (isV3(c)) drawEnvelope(scoreView.layout());
      }
    });

    canvas.addEventListener('dblclick', (e) => {
      const c = getSong();
      if (!isV3(c)) return;
      e.preventDefault();
      e.stopPropagation();
      const view = scoreView.layout();
      const m = envMetrics(canvas, view);
      const t = clampV(m.xToT(e.clientX - m.rect.left), 0.1, c.d - 0.1);
      addWindowAt(t, 'soft');
    });

    canvas.addEventListener('contextmenu', (e) => {
      const c = getSong();
      if (!isV3(c)) return;
      const view = scoreView.layout();
      const hit = hitTestEnvelope(canvas, view, e.clientX, e.clientY);
      if (hit) {
        e.preventDefault();
        selectedIdx = hit.idx;
        deleteSelected();
      }
    });

    window.addEventListener('keydown', (e) => {
      if (selectedIdx < 0) return;
      if (e.target && e.target.matches && e.target.matches('input,textarea,select')) return;
      if (document.querySelector('dialog[open]')) return;
      if (e.key === 'Delete' || e.key === 'Backspace') {
        const c = getSong();
        if (isV3(c) && c.performance.silenceWindows[selectedIdx]) {
          e.preventDefault();
          deleteSelected();
        }
      }
    });
  }

  // ===== Phase 3: Reference Music DNA Upload & Local V3.5 Style Cloning =====
  function renderRefDnaUI(dna) {
    const card = byId('refDnaCard');
    const clearBtn = byId('refClearBtn');
    if (!card) return;
    if (!dna) {
      card.hidden = true;
      if (clearBtn) clearBtn.hidden = true;
      return;
    }
    card.hidden = false;
    if (clearBtn) clearBtn.hidden = false;
    byId('refDnaTitle').textContent = `🎵 参考 DNA：${dna.name}`;
    byId('refDnaTags').innerHTML = `
      <span class="ref-tag accent">${dna.bpm} BPM</span>
      <span class="ref-tag accent">${dna.keyLabel}</span>
      <span class="ref-tag">${dna.grooveLabel}</span>
      <span class="ref-tag">低频 ${dna.subPct}% · 空气 ${dna.airPct}%</span>
    `;
    byId('refDnaDesc').textContent = dna.feelDesc + '（已自动注入内置 AI 提示词，也可一键本地生成同风格连奏草稿）';
  }

  async function handleRefAudioFile(file) {
    if (!file || !window.DW_REF_DNA) return;
    if (typeof message === 'function') message('正在本机拆解参考音乐风格 DNA：' + file.name + ' …');
    try {
      const ab = await file.arrayBuffer();
      const ctx = new (window.OfflineAudioContext || window.webkitOfflineAudioContext)(1, 1024, 48000);
      const decoded = await ctx.decodeAudioData(ab.slice(0));
      const dna = window.DW_REF_DNA.analyzeReferenceAudio(decoded, file.name);
      renderRefDnaUI(dna);
      if (typeof toast === 'function') toast(`风格 DNA 拆解完成：${dna.bpm} BPM · ${dna.keyLabel} · ${dna.grooveLabel}`);
      if (typeof message === 'function') message('参考曲 DNA 已就绪：点「本地生成同风格草稿」立即试听，或点下方「生成并回填」交给内置 AI');
    } catch (e) {
      if (typeof toast === 'function') toast('参考音频解析失败：' + (e?.message || '请选用 MP3/WAV/M4A 音频'));
    }
  }

  function bindRefDnaUI() {
    const box = byId('refMusicBox');
    const pick = byId('refPickBtn');
    const input = byId('refAudioFile');
    const clear = byId('refClearBtn');
    const genBtn = byId('refLocalGenBtn');
    if (!box || box.dataset.refBound) return;
    box.dataset.refBound = '1';

    if (pick && input) pick.onclick = () => input.click();
    if (input) {
      input.onchange = (e) => {
        const f = e.target.files && e.target.files[0];
        e.target.value = '';
        if (f) handleRefAudioFile(f);
      };
    }
    if (clear) {
      clear.onclick = () => {
        window.DW_REF_DNA?.clearRefDNA?.();
        renderRefDnaUI(null);
        if (typeof toast === 'function') toast('已清除参考音乐风格 DNA。');
      };
    }
    if (genBtn) {
      genBtn.onclick = () => {
        const dna = window.DW_REF_DNA?.getRefDNA?.();
        const c = getSong();
        if (!dna || !c) return;
        try {
          window.DW_REF_DNA.composeV35FromDNA(c, dna);
          selectedIdx = -1;
          activeTrackEnv = -1;
          if (typeof refresh === 'function') refresh();
          if (typeof record === 'function') record();
          if (typeof toast === 'function') toast(`已按《${dna.name}》风格 DNA 生成本地连奏草稿（${dna.bpm} BPM · ${dna.keyLabel}）`);
          if (typeof startPlayback === 'function') startPlayback();
        } catch (e) {
          if (typeof toast === 'function') toast('本地生成失败：' + (e?.message || e));
        }
      };
    }
    // Drag-and-drop audio file directly onto the box
    box.addEventListener('dragover', (e) => { e.preventDefault(); box.classList.add('drag'); });
    box.addEventListener('dragleave', () => box.classList.remove('drag'));
    box.addEventListener('drop', (e) => {
      e.preventDefault();
      box.classList.remove('drag');
      const f = e.dataTransfer?.files?.[0];
      if (f) handleRefAudioFile(f);
    });
  }

  window.DW_V3_UI = {
    mountEnvRow,
    afterBuildTracks,
    isTrackEnvActive,
    syncVideoWave,
    autoDuckFromVideo,
    syncBar,
    drawOverlays,
    addWindowAt,
    upgradeNow,
    renderRefDnaUI
  };

  bindEnvelopeInteraction();
  bindRefDnaUI();
  try {
    syncBar();
    mountEnvRow(byId('names'));
    afterBuildTracks();
    if (typeof drawLanes === 'function') drawLanes();
  } catch (_) {}
})();

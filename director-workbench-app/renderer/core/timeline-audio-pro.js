/*
 * 导演工作台 · Director Workbench (DWB)
 * Copyright (c) 2026 二次元bug
 * Repository: https://github.com/Jackiepph/director-workbench
 * License: PolyForm-Noncommercial-1.0.0 (Non-Commercial Open Source)
 */
/* global ACT, S, TL, TL_LBL, curProject, cardStoreProject, modal, closeModal, toast, render, esc, addHist, tlClips, tlStop, DWMusic, DWScoreLibrary, DWScorePlayer, DW_SCORE, DWScoreMix */
(() => {
  'use strict';

  const MAX_EXTRA_TRACKS = 6;
  const KEY_TRACKS = 'dw_extra_audio_tracks_v1';
  const KEY_CLIPS = 'dw_extra_audio_clips_v1';
  const KIND_META = {
    sfx: { label: '音效', icon: '🔊', tone: '#38a8c4', clipBg: '#275768' },
    music: { label: '音乐', icon: '🎵', tone: '#2ee6c8', clipBg: '#1b645c' },
    vo: { label: '旁白', icon: '🎙', tone: '#e8a33d', clipBg: '#6c5228' }
  };

  /* ---------- Scoped CSS for score swap modal + extra audio tracks ---------- */
  const style = document.createElement('style');
  style.id = 'dw-timeline-audio-pro-css';
  style.textContent = `
    .dw-score-swap{margin-left:2px}
    .dw-swap-bar{display:flex;align-items:center;justify-content:space-between;flex-wrap:wrap;gap:8px;padding:8px 10px;border:1px solid var(--line);border-radius:7px;background:var(--well);margin-bottom:10px;font-size:12px}
    .dw-swap-cur{min-width:0;flex:1;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;color:var(--tx)}
    .dw-swap-cur b{color:var(--ok)}
    .dw-swap-modes{display:inline-flex;align-items:center;gap:10px;flex:none;color:var(--tx2)}
    .dw-swap-modes label{display:inline-flex;align-items:center;gap:4px;cursor:pointer;white-space:nowrap}
    .dw-swap-sec{margin-top:10px}
    .dw-swap-sec-h{display:flex;align-items:center;justify-content:space-between;font-size:12px;font-weight:600;color:var(--tx2);margin:0 0 6px;padding:0 2px}
    .dw-swap-list{display:flex;flex-direction:column;gap:6px;max-height:240px;overflow:auto;padding-right:2px}
    .dw-swap-item{display:flex;align-items:center;gap:8px;padding:8px 10px;border:1px solid var(--line);border-radius:7px;background:var(--bg2);transition:border-color .12s,background-color .12s}
    .dw-swap-item:hover{border-color:var(--studio-ac-line,var(--ac));background:var(--hover)}
    .dw-swap-item.is-playing{border-color:var(--ok,var(--ac));background:var(--sel)}
    .dw-swap-info{min-width:0;flex:1;display:flex;flex-direction:column;gap:2px}
    .dw-swap-title{display:flex;align-items:center;gap:6px;min-width:0;font-size:12.5px;font-weight:600;color:var(--tx)}
    .dw-swap-title .ell{overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
    .dw-swap-meta{font-size:11.5px;color:var(--tx2);overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
    .dw-swap-pill{flex:none;font-size:10.5px;padding:1px 6px;border-radius:99px;border:1px solid var(--line2);background:var(--well);color:var(--tx2)}
    .dw-swap-pill.ok{color:var(--ok,var(--ac));border-color:var(--studio-ac-line,var(--ac));background:var(--acs,var(--sel))}
    .dw-swap-acts{display:inline-flex;align-items:center;gap:5px;flex:none}
    .dw-swap-status{font-size:12px;color:var(--ok,var(--ac));min-height:18px;margin-top:8px}
    .dw-swap-status.warn{color:var(--warn,#f6ac56)}
    .dw-swap-prog{margin-top:10px;padding:10px 12px;border:1px solid var(--studio-ac-line,var(--ac));border-radius:8px;background:color-mix(in srgb,var(--acs,var(--sel)) 65%,var(--bg2));display:none;flex-direction:column;gap:7px}
    .dw-swap-prog.show{display:flex}
    .dw-swap-prog-head{display:flex;align-items:center;justify-content:space-between;gap:8px;font-size:12.5px;font-weight:600;color:var(--tx)}
    .dw-swap-prog-pct{font-family:var(--mono,monospace);font-variant-numeric:tabular-nums;color:var(--ok,#2ee6c8);font-size:13px}
    .dw-swap-prog-bar{position:relative;height:8px;border-radius:99px;background:var(--well);overflow:hidden;border:1px solid var(--line)}
    .dw-swap-prog-fill{height:100%;width:0%;border-radius:99px;background:linear-gradient(90deg,#1ea896,#39e5c6);transition:width .16s ease-out}
    .dw-swap-prog-sub{font-size:11.5px;color:var(--tx2)}
    .dw-swap-body-busy .dw-swap-sec{opacity:.52;pointer-events:none}
    @keyframes dwSwapPulse{0%,100%{box-shadow:0 0 0 0 rgba(46,230,200,0)}50%{box-shadow:0 0 0 3px rgba(46,230,200,.35)}}
    .dw-swap-prog.pulse{animation:dwSwapPulse .45s ease}

    /* Vertical right-side track height zoom rail (Image 2) */
    .tl-tracks-box{order:3;display:flex;align-items:stretch;min-height:80px;flex:0 1 var(--tlH,220px);min-width:0;overflow:hidden}
    .tl-wrap[data-resized] .tl-tracks-box{flex:1 1 80px}
    .tl-tracks-box > .tl-scroll{order:0!important;flex:1 1 auto!important;min-width:0!important;min-height:0!important;height:100%!important}
    .tl-vzoom{
      flex:none;width:26px;display:flex;flex-direction:column;align-items:center;justify-content:space-between;
      padding:3px 0 4px;gap:3px;background:var(--bg2);border-left:1px solid var(--line);user-select:none;
    }
    .tl-vz-btn{
      width:20px;height:18px;padding:0;border:1px solid var(--line);border-radius:4px;
      background:var(--panel2);color:var(--tx2);font-size:12px;line-height:1;cursor:pointer;display:grid;place-items:center;flex:none;
    }
    .tl-vz-btn:hover{color:var(--ok,#2ee6c8);border-color:var(--studio-ac-line,var(--ac));background:var(--hover)}
    .tl-vz-rail{flex:1;min-height:48px;width:100%;display:flex;align-items:center;justify-content:center;overflow:hidden}
    .tl-vz-slider{
      writing-mode:vertical-lr;direction:rtl;
      width:14px!important;min-width:0!important;max-width:none!important;height:100%!important;min-height:44px;
      margin:0;accent-color:#36b6a6;cursor:ns-resize;
    }
    .tl-vz-val{font-size:9.5px;color:var(--tx3,var(--tx2));font-variant-numeric:tabular-nums;line-height:1;flex:none}

    /* Muted / hidden audio tracks gray-out cleanly like subtitle track (Image 3) */
    .tl-row.a.dw-trk-off > .aclip,
    .tl-row.a.dw-trk-off > .dw336-a,
    .tl-row.a.dw-trk-off > .dw340-dlg,
    .tl-row.a.dw-extra-row.is-muted > .aclip,
    .tl-row.a.dw-extra-row.is-muted > .dw336-a,
    .tl-wrap.is-global-muted .tl-row.a:not([data-tl-track="d"]) > .aclip,
    .tl-wrap.is-global-muted .tl-row.a:not([data-tl-track="d"]) > .dw336-a{
      filter:grayscale(1) saturate(0)!important;
      opacity:.26!important;
      background:#383d46!important;
      box-shadow:inset 3px 0 #707884!important;
    }
    .tl-row.a.dw-trk-off > .tl-lab,
    .tl-row.a.dw-extra-row.is-muted > .tl-lab{opacity:.72}
    .tl-row.a.dw-trk-off,
    .tl-row.a.dw-extra-row.is-muted{opacity:1!important;filter:none!important}

    /* Compact score buttons & Global Mute button in .tl-ctrl (Image 4) */
    .tl-ctrl .dw-score-btn{padding:4px 8px!important;font-size:12px!important}
    .tl-mute-all{
      display:inline-flex;align-items:center;justify-content:center;gap:4px;
      height:26px;padding:0 8px;border-radius:6px;border:1px solid var(--line2);
      background:var(--panel2);color:var(--tx2);font-size:12px;cursor:pointer;
    }
    .tl-mute-all:hover{color:var(--tx);border-color:var(--studio-ac-line,var(--ac));background:var(--hover)}
    .tl-mute-all.on{
      color:#ff9b70!important;border-color:rgba(255,130,90,.55)!important;
      background:rgba(255,120,80,.14)!important;
    }
    .tl-mute-all svg{width:14px;height:14px;fill:none;stroke:currentColor;stroke-width:1.9;stroke-linecap:round;stroke-linejoin:round;display:block}

    /* Extra audio track header (exact 78px TL_LBL width to stay 100% aligned with clips) */
    .tl-row.a.dw-extra-row{position:relative}
    .tl-row.a.dw-extra-row.is-muted{opacity:.38}
    .tl-row.a.dw-extra-row.is-solo{box-shadow:inset 2px 0 0 var(--ok,#2ee6c8)}
    .tl-row.a.dw-extra-row .tl-lab.dw-ex-lab{
      display:grid!important;grid-template-columns:22px 16px 16px 16px;gap:2px;
      align-items:center;justify-items:center;padding:0 2px!important;width:78px!important;box-sizing:border-box;
      border-left:2px solid var(--ex-tone,#38a8c4);position:relative;overflow:hidden;
    }
    .dw-ex-badge{
      display:inline-flex;align-items:center;justify-content:center;gap:0;
      width:22px;height:20px;padding:0;border:0;border-radius:4px;background:transparent;
      color:var(--tx);font-size:11px;line-height:1;cursor:pointer;
    }
    .dw-ex-badge:hover{background:var(--hover)}
    .dw-ex-badge sub{font-size:9px;font-weight:700;color:var(--ex-tone,#38a8c4);margin-left:-1px;vertical-align:sub}
    .dw-ex-btn{
      display:inline-grid;place-items:center;width:16px;height:18px;padding:0;border:1px solid transparent;
      border-radius:3px;background:transparent;color:var(--tx2);font-size:10.5px;font-weight:700;line-height:1;cursor:pointer;
    }
    .dw-ex-btn:hover{background:var(--hover);color:var(--tx);border-color:var(--line)}
    .dw-ex-m.on{color:#ffd34d;background:rgba(201,132,46,.2);border-color:rgba(201,132,46,.55)}
    .dw-ex-x:hover{color:#ff8a8a;border-color:rgba(255,100,100,.4)}
    .dw-ex-volbar{
      position:absolute;left:0;bottom:0;height:2px;background:var(--ex-tone,#38a8c4);opacity:.7;pointer-events:none;
    }
    .dw-add-track-row{
      position:relative;height:26px!important;min-height:26px!important;display:flex;align-items:center;
      border-top:1px dashed color-mix(in srgb,var(--line) 80%,transparent);
      background:color-mix(in srgb,var(--bg2) 65%,transparent);
    }
    .dw-add-track-row .dw-add-track-lab{
      position:sticky;left:0;z-index:4;flex:none;
      width:78px!important;padding:0 3px!important;display:flex!important;align-items:center;justify-content:center;
      background:var(--bg2);border-right:1px solid var(--line);height:100%;box-sizing:border-box;
    }
    .dw-add-track-btn{
      height:20px;padding:0 6px;border-radius:4px;border:1px dashed var(--studio-ac-line,var(--line2));
      background:color-mix(in srgb,var(--acs,var(--sel)) 55%,transparent);color:var(--ok,var(--ac));
      font-size:11px;font-weight:600;cursor:pointer;white-space:nowrap;line-height:1;
    }
    .dw-add-track-btn:hover{background:var(--sel);border-style:solid}
    .dw-add-track-btn:disabled{opacity:.42;cursor:default}
    .dw-add-track-zbtn{height:22px!important;padding:0 9px!important;font-size:11.5px!important;border:1px solid var(--studio-ac-line,var(--line2))!important;background:var(--acs,var(--sel))!important;color:var(--ok,var(--ac))!important}
    .dw-add-track-zbtn:hover{filter:brightness(1.1)}
    .dw-add-track-hint{
      padding-left:10px;font-size:11px;color:var(--tx3,var(--tx2));opacity:.78;white-space:nowrap;pointer-events:none;
    }
    /* Track settings floating popover */
    #dw_ex_pop{
      position:fixed;z-index:8500;width:238px;padding:10px 11px;border-radius:9px;
      border:1px solid var(--line2);background:var(--panel);color:var(--tx);
      box-shadow:0 12px 34px rgba(0,0,0,.55);display:flex;flex-direction:column;gap:8px;font-size:12px;
    }
    #dw_ex_pop .ex-pop-head{display:flex;align-items:center;gap:6px}
    #dw_ex_pop input[type="text"]{flex:1;min-width:0;height:26px;padding:2px 7px;border-radius:5px;border:1px solid var(--line2);background:var(--well);color:var(--tx);font-size:12px}
    #dw_ex_pop .ex-pop-row{display:flex;align-items:center;gap:6px}
    #dw_ex_pop .ex-pop-row .btn{flex:1;justify-content:center;height:26px;font-size:11.5px;padding:0 6px}
    #dw_ex_pop .ex-pop-row .btn.on-m{color:#ffd34d;border-color:rgba(201,132,46,.6);background:rgba(201,132,46,.18)}
    #dw_ex_pop .ex-pop-row .btn.on-s{color:var(--ok,#2ee6c8);border-color:var(--studio-ac-line);background:var(--acs,var(--sel))}
    #dw_ex_pop .ex-vol-row{display:flex;align-items:center;gap:7px}
    #dw_ex_pop .ex-vol-row input[type="range"]{flex:1;min-width:0}
    #dw_ex_pop .ex-vol-row span.mono{min-width:34px;text-align:right;font-size:11.5px;color:var(--ok)}
    #dw_ex_pop .ex-pop-foot{display:flex;align-items:center;gap:6px;padding-top:6px;border-top:1px solid var(--line)}
    #dw_ex_pop .ex-pop-foot .btn.danger{color:#ff8a8a;border-color:rgba(255,100,100,.4)}
  `;
  (window.DW_RUNTIME ? window.DW_RUNTIME.mountStyle(style) : document.head.appendChild(style));

  /* =====================================================================
     PART 1: LIGHTWEIGHT EXTRA AUDIO TRACKS (VIDEO STAYS SINGLE TRACK V1)
     ===================================================================== */
  function readJson(k, fallback) {
    try { const v = JSON.parse(localStorage.getItem(k) || ''); return v && typeof v === 'object' ? v : fallback; }
    catch { return fallback; }
  }
  function writeJson(k, obj) {
    try { localStorage.setItem(k, JSON.stringify(obj)); } catch {}
  }

  let tracksStore = readJson(KEY_TRACKS, {});
  let clipsStore = readJson(KEY_CLIPS, {});
  const hydratedBoards = new Set();

  function boardKeyNow() {
    return (typeof TL !== 'undefined' && TL && TL.key) ? String(TL.key) : '';
  }
  function trackFullKey(boardKey, id) {
    return String(boardKey) + '#extra:' + String(id);
  }
  function getTracks(boardKey) {
    const bk = String(boardKey || boardKeyNow());
    if (!bk) return [];
    const arr = Array.isArray(tracksStore[bk]) ? tracksStore[bk] : [];
    return arr;
  }
  function saveTracks() {
    writeJson(KEY_TRACKS, tracksStore);
  }
  function hydrateBoard(boardKey) {
    const bk = String(boardKey || boardKeyNow());
    if (!bk || hydratedBoards.has(bk)) return;
    hydratedBoards.add(bk);
    window.__DW336_A = window.__DW336_A || {};
    for (const tr of getTracks(bk)) {
      const fk = trackFullKey(bk, tr.id);
      if ((!window.__DW336_A[fk] || !window.__DW336_A[fk].length) && Array.isArray(clipsStore[fk]) && clipsStore[fk].length) {
        window.__DW336_A[fk] = clipsStore[fk].map(x => ({ ...x }));
      }
    }
  }
  function persistClips(boardKey) {
    const bk = String(boardKey || boardKeyNow());
    if (!bk) return;
    const map = window.__DW336_A || {};
    for (const tr of getTracks(bk)) {
      const fk = trackFullKey(bk, tr.id);
      const list = Array.isArray(map[fk]) ? map[fk] : [];
      if (list.length) {
        clipsStore[fk] = list.map(({ id, name, path, dur, at, gain }) => ({ id, name, path, dur, at, gain }));
      } else {
        delete clipsStore[fk];
      }
    }
    writeJson(KEY_CLIPS, clipsStore);
  }
  function findTrack(boardKey, id) {
    return getTracks(boardKey).find(t => t.id === id) || null;
  }
  function addTrack(boardKey, kind = 'sfx', customName = '') {
    const bk = String(boardKey || boardKeyNow());
    if (!bk) { toast('请先打开时间轴视图', 'w'); return null; }
    const arr = getTracks(bk);
    if (arr.length >= MAX_EXTRA_TRACKS) {
      toast('辅助音频轨最多支持 ' + MAX_EXTRA_TRACKS + ' 条', 'w');
      return null;
    }
    const meta = KIND_META[kind] || KIND_META.sfx;
    const sameKindCount = arr.filter(t => t.kind === kind).length;
    const defaultNum = kind === 'vo' ? (sameKindCount + 1) : (sameKindCount + 2);
    const name = String(customName || '').trim().slice(0, 24) || (meta.label + ' ' + defaultNum);
    const tr = {
      id: 'at_' + Date.now().toString(36) + '_' + Math.random().toString(36).slice(2, 5),
      kind: KIND_META[kind] ? kind : 'sfx',
      name,
      mute: false,
      solo: false,
      vol: 0.85
    };
    tracksStore[bk] = [...arr, tr];
    saveTracks();
    window.__DW336_A = window.__DW336_A || {};
    window.__DW336_A[trackFullKey(bk, tr.id)] = [];
    try { addHist({ type: 'note', target: null, text: '时间轴新增音频轨：' + tr.name }); } catch {}
    toast('已新增音频轨「' + tr.name + '」', 'ok');
    render();
    setTimeout(() => { const sc = document.getElementById('tl_scroll'); if (sc) sc.scrollTop = sc.scrollHeight; }, 40);
    return tr;
  }
  function deleteTrack(boardKey, id, force = false) {
    const bk = String(boardKey || boardKeyNow());
    const arr = getTracks(bk);
    const tr = arr.find(t => t.id === id);
    if (!tr) return false;
    const fk = trackFullKey(bk, id);
    const clips = (window.__DW336_A && window.__DW336_A[fk]) || [];
    if (clips.length && !force) {
      const m = modal('删除音频轨',
        '<p>音频轨 <b>' + esc(tr.name) + '</b> 中仍有 <b>' + clips.length + '</b> 个音频块。</p>' +
        '<p class="hint" style="margin-top:6px">删除轨道仅移除时间轴上的排列，不会删除磁盘上的原始音频文件。</p>',
        '<span class="sp1"></span><button class="btn" data-act="closeModal">取消</button><button class="btn pr" id="dw_ex_del_ok" style="background:#b94646;border-color:#d45b5b">确认删除</button>', 'sm');
      m.querySelector('#dw_ex_del_ok').onclick = () => { closeModal(); deleteTrack(bk, id, true); };
      return false;
    }
    closeTrackPopover();
    tracksStore[bk] = arr.filter(t => t.id !== id);
    if (!tracksStore[bk].length) delete tracksStore[bk];
    saveTracks();
    if (window.__DW336_A) delete window.__DW336_A[fk];
    delete clipsStore[fk];
    writeJson(KEY_CLIPS, clipsStore);
    toast('已删除音频轨「' + tr.name + '」', 'ok');
    render();
    return true;
  }

  function resolveAudioItems(boardKey) {
    const bk = String(boardKey || boardKeyNow());
    if (!bk) return [];
    hydrateBoard(bk);
    const map = window.__DW336_A || {};
    const extras = getTracks(bk);
    const anySolo = extras.some(t => !!t.solo);
    const out = [];

    const globalMuted = !!window.__DW_GLOBAL_MUTE__;
    const sState = window.__DW610_state?.s;
    const sMuted = globalMuted || anySolo || (sState ? (!sState.on || !!sState.mute) : false);
    for (const item of (map[bk] || [])) {
      out.push({ item, trackKey: bk, muted: sMuted, volume: Math.max(0, Math.min(1, item.gain ?? 0.85)) });
    }

    const mState = window.__DW610_state?.m;
    const mMuted = globalMuted || anySolo || (mState ? (!mState.on || !!mState.mute) : false);
    for (const item of (map[bk + '#music'] || [])) {
      out.push({ item, trackKey: bk + '#music', muted: mMuted, volume: Math.max(0, Math.min(1, item.gain ?? 0.85)) });
    }

    for (const tr of extras) {
      const fk = trackFullKey(bk, tr.id);
      const muted = globalMuted || !!tr.mute || (anySolo && !tr.solo);
      const trackVol = Number.isFinite(tr.vol) ? tr.vol : 0.85;
      for (const item of (map[fk] || [])) {
        const clipGain = Number.isFinite(item.gain) ? item.gain : 1;
        out.push({ item, trackKey: fk, track: tr, muted, volume: Math.max(0, Math.min(1, trackVol * clipGain)) });
      }
    }
    return out;
  }

  function renderRows(boardKey, pps) {
    const bk = String(boardKey || boardKeyNow());
    if (!bk) return '';
    hydrateBoard(bk);
    const extras = getTracks(bk);
    const kindCounter = { sfx: 1, music: 1, vo: 0 };
    const rowsHtml = extras.map(tr => {
      const meta = KIND_META[tr.kind] || KIND_META.sfx;
      kindCounter[tr.kind] = (kindCounter[tr.kind] || 0) + 1;
      const badgeNum = kindCounter[tr.kind];
      const fk = trackFullKey(bk, tr.id);
      let clipsHtml = '';
      if (typeof window.__DW336_audioHtml === 'function') {
        clipsHtml = window.__DW336_audioHtml(fk, pps);
        if (meta.clipBg) {
          clipsHtml = clipsHtml.replaceAll('background:#2d5a6b', 'background:' + meta.clipBg);
        }
      }
      const volPct = Math.round((Number.isFinite(tr.vol) ? tr.vol : 0.85) * 100);
      const cls = 'tl-row a dw-extra-row' + (tr.mute ? ' is-muted' : '') + (tr.solo ? ' is-solo' : '');
      const tip = tr.name + '（' + meta.label + '轨 · 音量 ' + volPct + '%' + (tr.mute ? ' · 已静音' : '') + (tr.solo ? ' · 独奏' : '') + '）· 单击图标改名/独奏/调音量';
      return '<div class="' + cls + '" data-extra-track="' + esc(tr.id) + '" data-extra-kind="' + esc(tr.kind) + '" style="--ex-tone:' + meta.tone + '">' +
        '<div class="tl-lab dw-ex-lab" title="' + esc(tip) + '">' +
          '<button type="button" class="dw-ex-badge" data-ex-pop="' + esc(tr.id) + '" title="' + esc(tip) + '">' + meta.icon + '<sub>' + badgeNum + '</sub></button>' +
          '<button type="button" class="dw-ex-btn" data-act="tlAudioAdd" data-a="extra:' + esc(tr.id) + '" title="向「' + esc(tr.name) + '」添加音频">＋</button>' +
          '<button type="button" class="dw-ex-btn dw-ex-m' + (tr.mute ? ' on' : '') + '" data-ex-mute="' + esc(tr.id) + '" title="' + (tr.mute ? '取消静音' : '静音此轨') + '">M</button>' +
          '<button type="button" class="dw-ex-btn dw-ex-x" data-ex-del="' + esc(tr.id) + '" title="删除音频轨「' + esc(tr.name) + '」">×</button>' +
          '<i class="dw-ex-volbar" style="width:' + volPct + '%"></i>' +
        '</div>' + clipsHtml + '</div>';
    }).join('');

    const canAdd = extras.length < MAX_EXTRA_TRACKS;
    const hintText = extras.length
      ? ('辅助音轨 ' + extras.length + '/' + MAX_EXTRA_TRACKS + ' · 点击轨道图标可改名、独奏(S)或调音量')
      : '点击左侧「＋ 音轨」按需添加音效、音乐或旁白轨（视频轨保持单轨）';
    const addRow = '<div class="dw-add-track-row">' +
      '<div class="dw-add-track-lab">' +
        '<button type="button" class="dw-add-track-btn" data-act="tlAddAudioTrack" ' + (canAdd ? '' : 'disabled') +
          ' title="' + (canAdd ? '新增辅助音频轨（音效 / 音乐 / 旁白，最多 ' + MAX_EXTRA_TRACKS + ' 条）' : '已达辅助音轨上限 ' + MAX_EXTRA_TRACKS + ' 条') + '">＋ 音轨</button>' +
      '</div><div class="dw-add-track-hint">' + hintText + '</div></div>';
    return rowsHtml + addRow;
  }

  /* Track settings floating popover */
  let popEl = null;
  function closeTrackPopover() {
    if (popEl) { popEl.remove(); popEl = null; }
  }
  function openTrackPopover(anchor, boardKey, trackId) {
    closeTrackPopover();
    const tr = findTrack(boardKey, trackId);
    if (!tr) return;
    const meta = KIND_META[tr.kind] || KIND_META.sfx;
    const volPct = Math.round((Number.isFinite(tr.vol) ? tr.vol : 0.85) * 100);
    const el = document.createElement('div');
    el.id = 'dw_ex_pop';
    el.setAttribute('data-dw-overlay', '1');
    el.innerHTML =
      '<div class="ex-pop-head">' +
        '<span title="' + meta.label + '轨" style="font-size:14px">' + meta.icon + '</span>' +
        '<input type="text" id="dw_ex_name" maxlength="24" value="' + esc(tr.name) + '" placeholder="轨道名称">' +
      '</div>' +
      '<div class="ex-pop-row">' +
        '<button type="button" class="btn' + (tr.mute ? ' on-m' : '') + '" id="dw_ex_m">M 静音</button>' +
        '<button type="button" class="btn' + (tr.solo ? ' on-s' : '') + '" id="dw_ex_s">S 独奏</button>' +
      '</div>' +
      '<div class="ex-vol-row">' +
        '<span class="hint">音量</span>' +
        '<input type="range" id="dw_ex_vol" min="0" max="100" step="1" value="' + volPct + '">' +
        '<span class="mono" id="dw_ex_volv">' + volPct + '%</span>' +
      '</div>' +
      '<div class="ex-pop-foot">' +
        '<button type="button" class="btn sm" id="dw_ex_add">＋ 加音频</button>' +
        (tr.kind === 'music' ? '<button type="button" class="btn sm dw-score-btn" id="dw_ex_swap">换配乐</button>' : '') +
        '<span class="sp1"></span>' +
        '<button type="button" class="btn sm danger" id="dw_ex_rm">删除</button>' +
      '</div>';
    document.body.appendChild(el);
    popEl = el;
    const r = anchor.getBoundingClientRect();
    const left = Math.max(8, Math.min(window.innerWidth - 250, r.right + 6));
    const top = Math.max(8, Math.min(window.innerHeight - el.offsetHeight - 10, r.top - 10));
    el.style.left = left + 'px';
    el.style.top = top + 'px';

    const nameIn = el.querySelector('#dw_ex_name');
    const commitName = () => {
      const next = nameIn.value.trim().slice(0, 24);
      if (next && next !== tr.name) { tr.name = next; saveTracks(); render(); }
    };
    nameIn.addEventListener('change', commitName);
    nameIn.addEventListener('keydown', e => { if (e.key === 'Enter') { commitName(); closeTrackPopover(); } });

    el.querySelector('#dw_ex_m').onclick = () => {
      tr.mute = !tr.mute;
      saveTracks();
      window.__DW336_syncAudio?.(TL.t, !!TL.playing);
      render();
      openTrackPopover(document.querySelector('[data-ex-pop="' + trackId + '"]') || anchor, boardKey, trackId);
    };
    el.querySelector('#dw_ex_s').onclick = () => {
      tr.solo = !tr.solo;
      saveTracks();
      window.__DW336_syncAudio?.(TL.t, !!TL.playing);
      render();
      openTrackPopover(document.querySelector('[data-ex-pop="' + trackId + '"]') || anchor, boardKey, trackId);
    };
    const volIn = el.querySelector('#dw_ex_vol');
    const volOut = el.querySelector('#dw_ex_volv');
    volIn.oninput = () => {
      const pct = Math.max(0, Math.min(100, Number(volIn.value) || 0));
      tr.vol = pct / 100;
      volOut.textContent = pct + '%';
      const bar = document.querySelector('.dw-extra-row[data-extra-track="' + trackId + '"] .dw-ex-volbar');
      if (bar) bar.style.width = pct + '%';
      window.__DW336_syncAudio?.(TL.t, !!TL.playing);
    };
    volIn.onchange = () => saveTracks();

    el.querySelector('#dw_ex_add').onclick = () => { closeTrackPopover(); ACT.tlAudioAdd('extra:' + trackId); };
    const sw = el.querySelector('#dw_ex_swap');
    if (sw) sw.onclick = () => { closeTrackPopover(); ACT.scoreSwap('extra:' + trackId); };
    el.querySelector('#dw_ex_rm').onclick = () => { deleteTrack(boardKey, trackId, false); };
  }

  document.addEventListener('click', ev => {
    const muteBtn = ev.target?.closest?.('[data-ex-mute]');
    if (muteBtn) {
      ev.preventDefault(); ev.stopPropagation();
      const bk = boardKeyNow(), id = muteBtn.getAttribute('data-ex-mute');
      const tr = findTrack(bk, id);
      if (tr) {
        tr.mute = !tr.mute; saveTracks();
        window.__DW336_syncAudio?.(TL.t, !!TL.playing);
        render();
      }
      return;
    }
    const delBtn = ev.target?.closest?.('[data-ex-del]');
    if (delBtn) {
      ev.preventDefault(); ev.stopPropagation();
      deleteTrack(boardKeyNow(), delBtn.getAttribute('data-ex-del'), false);
      return;
    }
    const popBtn = ev.target?.closest?.('[data-ex-pop]');
    if (popBtn) {
      ev.preventDefault(); ev.stopPropagation();
      const id = popBtn.getAttribute('data-ex-pop');
      if (popEl && popEl.dataset.tid === id) { closeTrackPopover(); return; }
      openTrackPopover(popBtn, boardKeyNow(), id);
      if (popEl) popEl.dataset.tid = id;
      return;
    }
    if (popEl && !ev.target?.closest?.('#dw_ex_pop')) closeTrackPopover();
  }, true);

  document.addEventListener('contextmenu', ev => {
    const lab = ev.target?.closest?.('.dw-ex-lab');
    if (!lab) return;
    const row = lab.closest('.dw-extra-row');
    const id = row?.getAttribute('data-extra-track');
    if (!id) return;
    ev.preventDefault(); ev.stopPropagation();
    openTrackPopover(lab, boardKeyNow(), id);
    if (popEl) popEl.dataset.tid = id;
  }, true);

  document.addEventListener('keydown', ev => {
    if (ev.key === 'Escape' && popEl) closeTrackPopover();
  }, true);

  ACT.tlAddAudioTrack = function () {
    const bk = boardKeyNow();
    if (!bk) return toast('请先切换到时间轴视图', 'w');
    const cur = getTracks(bk);
    if (cur.length >= MAX_EXTRA_TRACKS) return toast('辅助音频轨最多支持 ' + MAX_EXTRA_TRACKS + ' 条', 'w');
    const m = modal('新增辅助音频轨',
      '<div class="hint" style="margin-bottom:10px">视频轨保持单主轨（与镜头卡序列一一对应）；音频轨最多可新增 ' + MAX_EXTRA_TRACKS + ' 条，支持独立静音、独奏、音量与混音导出。</div>' +
      '<div style="display:flex;gap:8px;margin-bottom:10px" id="dw_ex_kinds">' +
        '<button type="button" class="btn pr" data-kind="sfx" style="flex:1">🔊 音效轨</button>' +
        '<button type="button" class="btn" data-kind="music" style="flex:1">🎵 音乐轨</button>' +
        '<button type="button" class="btn" data-kind="vo" style="flex:1">🎙 旁白/配音轨</button>' +
      '</div>' +
      '<label class="f">轨道名称（可选，留空自动编号）</label>' +
      '<input type="text" id="dw_ex_new_name" maxlength="24" placeholder="例如：环境底噪 / BGM 过渡 / 旁白" style="width:100%">',
      '<span class="sp1"></span><button class="btn" data-act="closeModal">取消</button><button class="btn pr" id="dw_ex_new_ok">添加轨道</button>', 'sm');
    let chosenKind = 'sfx';
    const kindBtns = [...m.querySelectorAll('#dw_ex_kinds [data-kind]')];
    kindBtns.forEach(b => {
      b.onclick = () => {
        chosenKind = b.getAttribute('data-kind');
        kindBtns.forEach(x => x.classList.toggle('pr', x === b));
      };
    });
    const nameInput = m.querySelector('#dw_ex_new_name');
    const commit = () => {
      closeModal();
      addTrack(bk, chosenKind, nameInput.value);
    };
    m.querySelector('#dw_ex_new_ok').onclick = commit;
    nameInput.addEventListener('keydown', e => { if (e.key === 'Enter') commit(); });
    setTimeout(() => nameInput.focus(), 40);
  };

  /* ---------- Global Timeline Mute & Vertical Height Zoom Stepper ---------- */
  const KEY_GLOBAL_MUTE = 'dw_tl_global_mute_v1';
  try { window.__DW_GLOBAL_MUTE__ = localStorage.getItem(KEY_GLOBAL_MUTE) === '1'; } catch { window.__DW_GLOBAL_MUTE__ = false; }

  const SVG_VOL_ON = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M11 5 6 9H2v6h4l5 4V5Z"/><path d="M15.5 8.5a5 5 0 0 1 0 7M18.8 5.8a9 9 0 0 1 0 12.4"/></svg>';
  const SVG_VOL_OFF = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M11 5 6 9H2v6h4l5 4V5Z"/><path d="m22 9-6 6M16 9l6 6"/></svg>';

  function isVideoTrackSilenced() {
    if (window.__DW_GLOBAL_MUTE__) return true;
    const vState = window.__DW610_state?.v;
    return !!(vState && (!vState.on || vState.mute));
  }
  function shouldForceMuteMedia(el) {
    if (!el) return false;
    if (el.tagName === 'VIDEO' && (el.closest?.('#tl_mon_stage, .tl-prev, .tl-wrap') || el.classList?.contains('dw-tl-buf307') || el.classList?.contains('dw-tl-vid299'))) {
      return isVideoTrackSilenced();
    }
    if (el.tagName === 'AUDIO' && (el.dataset?.timelineTrack || el.closest?.('.tl-wrap'))) {
      return !!window.__DW_GLOBAL_MUTE__;
    }
    return false;
  }

  // Synchronous HTMLMediaElement.muted / .volume / .play guard: blocks legacy rAF playback loops and newly created decoders from unmuting even for 1ms!
  if (!window.__DW_MUTE_GUARD_INSTALLED__) {
    window.__DW_MUTE_GUARD_INSTALLED__ = true;
    try {
      const mDesc = Object.getOwnPropertyDescriptor(HTMLMediaElement.prototype, 'muted');
      const vDesc = Object.getOwnPropertyDescriptor(HTMLMediaElement.prototype, 'volume');
      const origPlay = HTMLMediaElement.prototype.play;
      if (mDesc?.get && mDesc?.set) {
        Object.defineProperty(HTMLMediaElement.prototype, 'muted', {
          configurable: true,
          get() { return mDesc.get.call(this); },
          set(val) {
            if (!val && shouldForceMuteMedia(this)) return mDesc.set.call(this, true);
            return mDesc.set.call(this, val);
          }
        });
      }
      if (vDesc?.get && vDesc?.set) {
        Object.defineProperty(HTMLMediaElement.prototype, 'volume', {
          configurable: true,
          get() { return vDesc.get.call(this); },
          set(val) {
            if (val > 0 && shouldForceMuteMedia(this)) return vDesc.set.call(this, 0);
            return vDesc.set.call(this, val);
          }
        });
      }
      if (typeof origPlay === 'function') {
        HTMLMediaElement.prototype.play = function () {
          if (shouldForceMuteMedia(this)) {
            try { mDesc?.set?.call(this, true); } catch {}
            try { vDesc?.set?.call(this, 0); } catch {}
          }
          return origPlay.apply(this, arguments);
        };
      }
    } catch (e) { console.warn('[tlGlobalMute] guard failed', e); }
  }

  function syncGlobalMuteUI() {
    const on = !!window.__DW_GLOBAL_MUTE__;
    const btn = document.getElementById('tl_mute_all');
    if (btn) {
      btn.classList.toggle('on', on);
      btn.setAttribute('aria-pressed', String(on));
      btn.title = on ? '全局静音已开启（已静音画面原声与全部音轨）· 点击恢复声音' : '全局静音（一键静音画面原声与全部音轨）';
      btn.innerHTML = (on ? SVG_VOL_OFF : SVG_VOL_ON) + '<span>' + (on ? '已静音' : '静音') + '</span>';
    }
    document.querySelectorAll('.tl-wrap').forEach(w => w.classList.toggle('is-global-muted', on));
    // Enforce mute / restore on ALL timeline preview videos immediately
    const vidSilent = isVideoTrackSilenced();
    document.querySelectorAll('#tl_mon_stage video, .tl-prev video, .tl-wrap video').forEach(v => {
      if (vidSilent) {
        v.muted = true;
        v.volume = 0;
      } else if ((v.classList.contains('is-active307') || (!v.paused && !v.classList.contains('dw-tl-buf307'))) && typeof TL !== 'undefined' && TL.playing) {
        v.muted = false;
        v.volume = 1;
      }
    });
    window.__DW336_syncAudio?.(typeof TL !== 'undefined' ? TL.t : 0, !!(typeof TL !== 'undefined' && TL.playing));
  }

  ACT.tlGlobalMute = function () {
    window.__DW_GLOBAL_MUTE__ = !window.__DW_GLOBAL_MUTE__;
    try { localStorage.setItem(KEY_GLOBAL_MUTE, window.__DW_GLOBAL_MUTE__ ? '1' : '0'); } catch {}
    syncGlobalMuteUI();
    toast(window.__DW_GLOBAL_MUTE__ ? '已开启时间轴全局静音' : '已恢复时间轴声音', window.__DW_GLOBAL_MUTE__ ? 'w' : 'ok');
  };

  ACT.tlHvStep = function (delta) {
    const d = Number(delta) || 0;
    const cur = parseInt(getComputedStyle(document.documentElement).getPropertyValue('--tl-hv'), 10) || 70;
    const next = Math.max(36, Math.min(180, cur + d));
    document.documentElement.style.setProperty('--tl-hv', next + 'px');
    document.documentElement.style.setProperty('--tl-ha', Math.max(18, Math.round(next * 0.45)) + 'px');
    try { localStorage.setItem('dw_tl_hv', String(next)); } catch {}
    window.__DW871_sync?.();
  };

  window.DW_SYNC_GLOBAL_MUTE_UI = syncGlobalMuteUI;
  window.DW_RUNTIME?.on('render:after', syncGlobalMuteUI);
  setTimeout(syncGlobalMuteUI, 120);

  window.DWExtraAudioTracks = {
    MAX_EXTRA_TRACKS,
    getTracks,
    findTrack,
    trackFullKey,
    hydrateBoard,
    persistClips,
    addTrack,
    deleteTrack,
    resolveAudioItems,
    renderRows
  };

  /* =====================================================================
     PART 2: TIMELINE SCORE SWITCHER («换配乐 ▾» FOR 05 / 06 / 07 TIMELINES)
     ===================================================================== */
  const codeOf = i => i < 26 ? String.fromCharCode(65 + i) : 'V' + (i + 1);
  const audioUrl = p => /^file:/i.test(p) ? p : 'file:///' + String(p).replace(/\\/g, '/').split('/').map((part, i) => i ? encodeURIComponent(part) : part).join('/');

  let previewHandle = null;
  function stopSwapPreview() {
    if (!previewHandle) return;
    try { previewHandle.stop(); } catch {}
    previewHandle = null;
    document.querySelectorAll('[data-swap-play]').forEach(btn => {
      btn.textContent = '▶ 试听';
      btn.closest('.dw-swap-item')?.classList.remove('is-playing');
    });
  }

  async function toggleSongPreview(btn, song, statusEl) {
    const key = btn.getAttribute('data-swap-play');
    if (previewHandle && previewHandle.key === key) {
      stopSwapPreview();
      return;
    }
    stopSwapPreview();
    const row = btn.closest('.dw-swap-item');
    btn.textContent = '准备中…';
    btn.disabled = true;
    const token = Symbol('preview');
    const holder = { key, token, graph: null, stop() { this.aborted = true; try { this.graph?.close?.(); } catch {} } };
    previewHandle = holder;
    try {
      const ctx = DWMusic.audioContext();
      const notes = DWScorePlayer.notesFor(song);
      const [buffers] = await Promise.all([
        DWMusic.prepare(song, notes),
        ctx.resume(),
        window.dwDesktop?.projectScore?.({ kind: 'stopDesk' }).catch(() => {})
      ]);
      if (holder.aborted || previewHandle !== holder) return;
      holder.graph = DWMusic.buildGraph(ctx, song, buffers, 0, false);
      btn.textContent = '■ 停止';
      btn.disabled = false;
      row?.classList.add('is-playing');
      if (statusEl) { statusEl.textContent = '正在试听（实时声场引擎）…'; statusEl.classList.remove('warn'); }
    } catch (e) {
      if (previewHandle === holder) stopSwapPreview();
      btn.disabled = false;
      if (statusEl) { statusEl.textContent = '试听失败：' + (e?.message || e); statusEl.classList.add('warn'); }
    }
  }

  function toggleFilePreview(btn, filePath, statusEl) {
    const key = btn.getAttribute('data-swap-play');
    if (previewHandle && previewHandle.key === key) {
      stopSwapPreview();
      return;
    }
    stopSwapPreview();
    const row = btn.closest('.dw-swap-item');
    const audio = new Audio(audioUrl(filePath));
    audio.volume = 0.85;
    const holder = {
      key,
      stop() {
        try { audio.pause(); audio.removeAttribute('src'); audio.load(); } catch {}
      }
    };
    previewHandle = holder;
    audio.onended = () => { if (previewHandle === holder) stopSwapPreview(); };
    audio.onerror = () => {
      if (previewHandle === holder) stopSwapPreview();
      if (statusEl) { statusEl.textContent = '该音频文件无法播放。'; statusEl.classList.add('warn'); }
    };
    audio.play().then(() => {
      if (previewHandle !== holder) return;
      btn.textContent = '■ 停止';
      row?.classList.add('is-playing');
      if (statusEl) { statusEl.textContent = '正在试听项目音频文件…'; statusEl.classList.remove('warn'); }
    }).catch(e => {
      if (previewHandle === holder) stopSwapPreview();
      if (statusEl) { statusEl.textContent = '播放失败：' + (e?.message || e); statusEl.classList.add('warn'); }
    });
  }

  function trimSongToDuration(song, maxDur) {
    const c = structuredClone(song);
    const d = DWMusic.roundTime(maxDur);
    if (c.d <= d) return DWMusic.checkedSong(c);
    c.d = d;
    if (Array.isArray(c.cues)) {
      c.cues = c.cues.filter(q => q.at < d - 0.02);
      if (!c.cues.length) c.cues = [{ at: 0, label: '开场', level: 0.7, dialogue: false }];
      c.cues[0].at = 0;
    }
    if (Array.isArray(c.melody)) {
      c.melody = c.melody.filter(n => n.at < d - 0.02).map(n => ({ ...n, len: Math.max(0.05, Math.min(n.len, d - n.at)) }));
    }
    if (Array.isArray(c.silences)) {
      c.silences = c.silences.filter(s => s.from < d - 0.05).map(s => ({ ...s, to: Math.min(s.to, d) }));
    }
    if (c.hit != null && c.hit >= d) c.hit = null;
    return DWMusic.checkedSong(c);
  }

  ACT.scoreSwap = async function (targetArg) {
    if (!window.DW_SCORE || !window.DWScoreLibrary) {
      return toast('配乐模块尚未就绪，请稍候重试', 'w');
    }
    if (TL.playing) tlStop();
    const ctx = DW_SCORE.context('timeline');
    if (ctx.error) return toast(ctx.error, 'w');
    const isExtraTarget = typeof targetArg === 'string' && targetArg.startsWith('extra:');
    const extraTrackId = isExtraTarget ? targetArg.slice(6) : '';
    const extraTrack = isExtraTarget ? findTrack(ctx.key, extraTrackId) : null;
    const targetTrackKey = extraTrack ? trackFullKey(ctx.key, extraTrack.id) : (ctx.key + '#music');
    const targetTrackLabel = extraTrack ? ('音频轨「' + extraTrack.name + '」') : '当前音乐轨';

    const w = DWScoreLibrary.workspace();
    const curClips = (window.__DW336_A?.[targetTrackKey] || []).slice();
    const curSummary = curClips.length
      ? curClips.map(x => x.name + ' (' + (Number(x.dur) || 0).toFixed(1) + 's)').join('、')
      : '暂无音乐块';

    let book = null;
    const nineEntries = [];
    if (w.key) {
      try {
        book = await DWScoreLibrary.load(w.key);
        const visibleTasks = (book.tasks || []).filter(t => DWScoreLibrary.visible(t));
        for (const t of visibleTasks) {
          if (t.draft?.song) {
            const c = t.draft.song;
            nineEntries.push({
              id: t.id + ':draft',
              task: t,
              version: null,
              versionCode: '草稿',
              origin: '未保存草稿',
              song: c,
              styleName: DWMusic.styles[c.id]?.name || ('手法 ' + c.id),
              bpm: c.bpm,
              duration: c.d,
              isAdopted: false
            });
          }
          for (let i = t.versions.length - 1; i >= 0; i--) {
            const v = t.versions[i];
            if (!v?.song) continue;
            nineEntries.push({
              id: t.id + ':' + v.id,
              task: t,
              version: v,
              versionCode: codeOf(i),
              origin: v.origin || '声场配乐台',
              song: v.song,
              styleName: DWMusic.styles[v.song.id]?.name || ('手法 ' + v.song.id),
              bpm: v.song.bpm,
              duration: v.song.d,
              isAdopted: v.id === t.adopted
            });
          }
        }
      } catch (e) { console.warn('[scoreSwap] load 09', e); }
    }

    let assetFiles = [];
    if (window.dwDesktop?.listAudioAssets) {
      try {
        const res = await window.dwDesktop.listAudioAssets(cardStoreProject(curProject()));
        assetFiles = (res?.files || []).filter(f => /\.(wav|mp3|flac|m4a|ogg|aac)$/i.test(f.name || ''));
      } catch {}
    }

    const nineHtml = nineEntries.length
      ? nineEntries.map((en, idx) =>
          '<div class="dw-swap-item" data-nine-idx="' + idx + '">' +
            '<div class="dw-swap-info">' +
              '<div class="dw-swap-title"><span class="ell" title="' + esc(en.task.name) + '">' + esc(en.task.name) + '</span>' +
                '<span class="dw-swap-pill">' + esc(en.versionCode) + '</span>' +
                (en.isAdopted ? '<span class="dw-swap-pill ok">✓ 已采用</span>' : '') +
              '</div>' +
              '<div class="dw-swap-meta">' + esc(en.styleName) + ' · ' + en.bpm + ' BPM · ' + Number(en.duration).toFixed(1) + 's · ' + esc(en.origin) + '</div>' +
            '</div>' +
            '<div class="dw-swap-acts">' +
              '<button type="button" class="btn sm" data-swap-play="nine:' + idx + '">▶ 试听</button>' +
              '<button type="button" class="btn sm pr" data-swap-use-nine="' + idx + '">替换音乐轨</button>' +
            '</div>' +
          '</div>'
        ).join('')
      : '<div class="hint" style="padding:10px 6px">09 配乐台暂无已生成方案。可先点击右侧「前往 09 配乐台」创作后再回来一键切换。</div>';

    const assetHtml = assetFiles.length
      ? assetFiles.map((f, idx) =>
          '<div class="dw-swap-item" data-asset-idx="' + idx + '">' +
            '<div class="dw-swap-info">' +
              '<div class="dw-swap-title"><span class="ell" title="' + esc(f.name) + '">' + esc(f.name) + '</span></div>' +
              '<div class="dw-swap-meta">' + esc(f.size || '音频文件') + ' · 04_assets\\audio（零等待秒切）</div>' +
            '</div>' +
            '<div class="dw-swap-acts">' +
              '<button type="button" class="btn sm" data-swap-play="file:' + idx + '">▶ 试听</button>' +
              '<button type="button" class="btn sm" data-swap-use-file="' + idx + '">秒切替换</button>' +
            '</div>' +
          '</div>'
        ).join('')
      : '<div class="hint" style="padding:8px 6px">04_assets\\audio 目录下暂无本地音乐文件。</div>';

    const body =
      '<div class="dw-swap-bar">' +
        '<div class="dw-swap-cur" title="' + esc(curSummary) + '">' + esc(targetTrackLabel) + '：<b>' + esc(curSummary) + '</b></div>' +
        '<div class="dw-swap-modes">' +
          '<label><input type="radio" name="dw_swap_mode" value="replace" checked> 替换现有音乐</label>' +
          '<label><input type="radio" name="dw_swap_mode" value="append"> 追加到当前位置</label>' +
        '</div>' +
      '</div>' +
      (!ctx.writable && !extraTrack ? '<div class="dw-swap-status warn" style="margin:0 0 8px">' + esc(ctx.reason || '当前环节只读或已锁定，无法修改音乐轨。') + '</div>' : '') +
      '<div class="dw-swap-sec">' +
        '<div class="dw-swap-sec-h"><span>09 声场配乐台已生成方案（' + nineEntries.length + ' 个版本）</span><span class="hint">自动渲染 48kHz WAV 并同步波形</span></div>' +
        '<div class="dw-swap-list">' + nineHtml + '</div>' +
      '</div>' +
      '<div class="dw-swap-sec">' +
        '<div class="dw-swap-sec-h"><span>项目音频目录成品（' + assetFiles.length + ' 个文件）</span><span class="hint">直接替换，无需重新渲染</span></div>' +
        '<div class="dw-swap-list" style="max-height:170px">' + assetHtml + '</div>' +
      '</div>' +
      '<div class="dw-swap-prog" id="dw_swap_prog" role="progressbar" aria-valuemin="0" aria-valuemax="100" aria-valuenow="0">' +
        '<div class="dw-swap-prog-head"><span id="dw_swap_prog_title">正在渲染 48 kHz 立体声配乐…</span><span class="dw-swap-prog-pct" id="dw_swap_prog_pct">0%</span></div>' +
        '<div class="dw-swap-prog-bar"><div class="dw-swap-prog-fill" id="dw_swap_prog_fill"></div></div>' +
        '<div class="dw-swap-prog-sub" id="dw_swap_prog_sub">请勿关闭此窗口，渲染完成后将自动替换音乐轨并更新波形。</div>' +
      '</div>' +
      '<div class="dw-swap-status" id="dw_swap_status" role="status"></div>';

    const m = modal('换配乐 · 选择并替换音乐方案', body,
      '<button type="button" class="btn dw-score-btn" id="dw_swap_go09">前往 09 配乐台</button><span class="sp1"></span><button type="button" class="btn" id="dw_swap_close">关闭</button>', 'md');

    const statusEl = m.querySelector('#dw_swap_status');
    const progBox = m.querySelector('#dw_swap_prog');
    const progTitle = m.querySelector('#dw_swap_prog_title');
    const progPct = m.querySelector('#dw_swap_prog_pct');
    const progFill = m.querySelector('#dw_swap_prog_fill');
    const progSub = m.querySelector('#dw_swap_prog_sub');
    const headerClose = m.querySelector('.mhead [data-act="closeModal"], .mh [data-act="closeModal"], .m-x, button[aria-label="关闭"]');
    const maskEl = m.closest('.mask') || m.parentElement;

    const setStatus = (txt, warn = false) => {
      statusEl.textContent = txt || '';
      statusEl.classList.toggle('warn', !!warn);
    };
    const setProgress = (pct, title, sub) => {
      if (pct == null) {
        progBox.classList.remove('show');
        return;
      }
      const p = Math.max(0, Math.min(100, Math.round(pct)));
      progBox.classList.add('show');
      progBox.setAttribute('aria-valuenow', String(p));
      if (title) progTitle.textContent = title;
      if (sub) progSub.textContent = sub;
      progPct.textContent = p + '%';
      progFill.style.width = p + '%';
    };
    const pulseProgress = () => {
      progBox.classList.remove('pulse');
      void progBox.offsetWidth;
      progBox.classList.add('pulse');
    };
    const isReplaceMode = () => (m.querySelector('input[name="dw_swap_mode"]:checked')?.value || 'replace') === 'replace';
    const updateActionLabels = () => {
      const rep = isReplaceMode();
      m.querySelectorAll('[data-swap-use-nine]').forEach(b => { b.textContent = rep ? '替换音乐轨' : '追加到轨道'; });
      m.querySelectorAll('[data-swap-use-file]').forEach(b => { b.textContent = rep ? '秒切替换' : '追加到轨道'; });
    };
    m.querySelectorAll('input[name="dw_swap_mode"]').forEach(r => r.onchange = updateActionLabels);

    let busy = false;
    const blockWhileBusy = ev => {
      if (!busy) return;
      if (ev.type === 'keydown' && ev.key === 'Escape') {
        ev.preventDefault(); ev.stopPropagation(); pulseProgress();
      } else if (ev.type === 'click' && (ev.target === maskEl || ev.target?.closest?.('[data-act="closeModal"]'))) {
        ev.preventDefault(); ev.stopPropagation(); pulseProgress();
      }
    };
    document.addEventListener('keydown', blockWhileBusy, true);
    maskEl?.addEventListener('click', blockWhileBusy, true);

    const cleanupGuards = () => {
      document.removeEventListener('keydown', blockWhileBusy, true);
      maskEl?.removeEventListener('click', blockWhileBusy, true);
    };
    const finishClose = () => {
      busy = false;
      cleanupGuards();
      stopSwapPreview();
      closeModal();
    };
    m.querySelector('#dw_swap_close').onclick = () => { if (busy) { pulseProgress(); return; } finishClose(); };
    m.querySelector('#dw_swap_go09').onclick = () => { if (busy) return; finishClose(); ACT.stage('09'); };
    // Ensure closing via mask click / Esc / header X also stops preview audio
    const mo = new MutationObserver(() => { if (!m.isConnected) { cleanupGuards(); stopSwapPreview(); mo.disconnect(); } });
    mo.observe(document.body, { childList: true, subtree: true });

    const setBusy = flag => {
      busy = flag;
      m.classList.toggle('dw-swap-body-busy', flag);
      m.querySelectorAll('button').forEach(b => { b.disabled = flag; });
      m.querySelectorAll('input').forEach(i => { i.disabled = flag; });
      if (headerClose) headerClose.disabled = flag;
      const closeBtn = m.querySelector('#dw_swap_close');
      if (closeBtn) closeBtn.textContent = flag ? '替换中，请稍候…' : '关闭';
    };

    m.querySelectorAll('[data-swap-play]').forEach(btn => {
      btn.onclick = () => {
        if (busy) return;
        const spec = btn.getAttribute('data-swap-play');
        if (spec.startsWith('nine:')) {
          const en = nineEntries[Number(spec.slice(5))];
          if (en) toggleSongPreview(btn, en.song, statusEl);
        } else if (spec.startsWith('file:')) {
          const f = assetFiles[Number(spec.slice(5))];
          if (f) toggleFilePreview(btn, f.path, statusEl);
        }
      };
    });

    m.querySelectorAll('[data-swap-use-nine]').forEach(btn => {
      btn.onclick = async () => {
        if (busy) return;
        const en = nineEntries[Number(btn.getAttribute('data-swap-use-nine'))];
        if (!en) return;
        if (!extraTrack && !ctx.writable) return setStatus(ctx.reason || '当前环节已锁定或只读，无法修改音乐轨。', true);
        stopSwapPreview();
        setBusy(true);
        try {
          const replace = isReplaceMode();
          const c = trimSongToDuration(en.song, ctx.total);
          const trimmedNote = en.song.d > ctx.total + 0.02 ? '（已自动裁齐至时间轴时长 ' + c.d + 's）' : '';
          const notes = DWScorePlayer.notesFor(c);
          if (!notes.some(e => DWMusic.audible(c, e.tr)) || c.cues.every(q => q.level === 0)) {
            throw Error('该配乐方案全部轨道处于静音状态，无法渲染。');
          }
          setStatus('');
          const origBtnText = btn.textContent;
          btn.textContent = '渲染 0%…';
          setProgress(2, '正在渲染 48 kHz 立体声配乐：' + en.task.name, '离线合成全轨音频中，请勿关闭窗口，完成后将自动替换音乐轨。');
          const buffer = await DWMusic.renderStereo(c, notes, pct => {
            const p = Math.min(92, Math.round(pct * 0.92));
            btn.textContent = '渲染 ' + pct + '%…';
            setProgress(p, '正在渲染 48 kHz 立体声配乐：' + en.task.name);
          });
          setProgress(94, '正在编码 WAV 并写入时间轴音乐轨…', '旧音乐文件会自动保留备份，马上完成。');
          btn.textContent = '写入中…';
          const wave = DWMusic.encodeWave(buffer);

          if (extraTrack) {
            btn.textContent = origBtnText;
            throw Error('09 配乐方案请直接替换到主「音乐」轨；辅助音乐轨可使用下方项目音频成品秒切。');
          }

          const existingScoreClips = (window.__DW336_A?.[ctx.key + '#music'] || []).filter(x => x.score);
          const oldPrimary = replace && existingScoreClips.length ? existingScoreClips[0] : null;
          let startAt = 0;
          if (replace) {
            startAt = oldPrimary ? Math.min(oldPrimary.at || 0, Math.max(0, DWMusic.roundTime(ctx.total - c.d))) : 0;
          } else {
            const pref = ctx.work ? ctx.work.start : (ctx.t || 0);
            startAt = Math.min(Math.max(0, pref), Math.max(0, DWMusic.roundTime(ctx.total - c.d)));
          }

          if (replace && existingScoreClips.length > 1) {
            for (const extraOld of existingScoreClips.slice(1)) {
              await window.dwDesktop.scoreTrack({
                kind: 'unlink', scope: extraOld.scope, id: extraOld.id,
                at: extraOld.at, previous: extraOld.at, file: extraOld.file
              }).catch(() => {});
            }
          }
          if (replace && window.__DW336_A?.[ctx.key + '#music']) {
            window.__DW336_A[ctx.key + '#music'] = window.__DW336_A[ctx.key + '#music'].filter(x => x.score);
          }

          const placeRes = await window.dwDesktop.projectScore({
            kind: 'place', fromTimeline: true, project: w.key, stage: ctx.stage, at: startAt, duration: c.d
          });
          if (!placeRes?.ok) throw Error(placeRes?.error || '无法锁定时间轴写入位置。');
          const row = placeRes.value;
          const displayName = en.task.name + (en.versionCode ? ' · ' + en.versionCode : '');
          const writeRes = await window.dwDesktop.projectScore({
            kind: 'write', fromTimeline: true, project: w.key,
            scope: row.scope, stamp: row.stamp, start: row.start, end: row.end,
            song: c, name: displayName,
            previous: oldPrimary ? { id: oldPrimary.id, at: oldPrimary.at, file: oldPrimary.file } : null,
            wave
          });
          if (!writeRes?.ok) throw Error(writeRes?.error || '写入音乐轨失败。');
          const saved = writeRes.value;

          if (book && w.writable) {
            en.task.previous = { id: saved.id, at: saved.at, file: saved.file };
            if (en.version) en.task.adopted = en.version.id;
            en.task.trackChanged = false;
            await DWScoreLibrary.save(book).catch(() => {});
          }
          setProgress(100, '✓ 替换完成，正在刷新时间轴波形…', displayName);
          await new Promise(r => setTimeout(r, 260));
          finishClose();
          toast('已' + (replace ? '替换' : '追加') + '音乐轨：「' + displayName + '」' + trimmedNote, 'ok');
        } catch (e) {
          setProgress(null);
          setBusy(false);
          updateActionLabels();
          setStatus(e?.message || String(e), true);
        }
      };
    });

    m.querySelectorAll('[data-swap-use-file]').forEach(btn => {
      btn.onclick = async () => {
        if (busy) return;
        const f = assetFiles[Number(btn.getAttribute('data-swap-use-file'))];
        if (!f) return;
        if (!extraTrack && !ctx.writable) return setStatus(ctx.reason || '当前环节已锁定或只读，无法修改音乐轨。', true);
        stopSwapPreview();
        setBusy(true);
        try {
          setStatus('');
          setProgress(40, '正在替换音乐轨：' + f.name, '正在读取音频时长并更新轨道…');
          const replace = isReplaceMode();
          window.__DW336_A = window.__DW336_A || {};
          window.__DW336_A[targetTrackKey] = window.__DW336_A[targetTrackKey] || [];
          if (replace) {
            if (!extraTrack) {
              const scoreClips = window.__DW336_A[targetTrackKey].filter(x => x.score);
              for (const sc of scoreClips) {
                await window.dwDesktop.scoreTrack({
                  kind: 'unlink', scope: sc.scope, id: sc.id,
                  at: sc.at, previous: sc.at, file: sc.file
                }).catch(() => {});
              }
            }
            window.__DW336_A[targetTrackKey] = [];
          }
          const at = replace ? 0 : Math.max(0, ctx.work ? ctx.work.start : (ctx.t || 0));
          const item = { id: 'au_' + Date.now().toString(36), name: f.name, path: f.path, dur: 10, at };
          window.__DW336_A[targetTrackKey].push(item);
          await new Promise(resolve => {
            const a = new Audio(audioUrl(f.path));
            const done = () => { a.removeAttribute('src'); resolve(); };
            a.addEventListener('loadedmetadata', () => {
              if (isFinite(a.duration) && a.duration > 0) item.dur = Math.round(a.duration * 1000) / 1000;
              done();
            }, { once: true });
            a.addEventListener('error', done, { once: true });
            setTimeout(done, 2500);
          });
          if (extraTrack) persistClips(ctx.key);
          setProgress(100, '✓ 已完成替换', f.name);
          await new Promise(r => setTimeout(r, 180));
          try { addHist({ type: 'note', target: null, text: '时间轴替换音乐：' + f.name }); } catch {}
          finishClose();
          render();
          toast('已' + (replace ? '替换' : '追加') + '为「' + f.name + '」', 'ok');
        } catch (e) {
          setProgress(null);
          setBusy(false);
          setStatus(e?.message || String(e), true);
        }
      };
    });
  };
})();

/*
 * 导演工作台 · Director Workbench (DWB)
 * Copyright (c) 2026 二次元bug
 * Repository: https://github.com/Jackiepph/director-workbench
 * License: PolyForm-Noncommercial-1.0.0 (Non-Commercial Open Source)
 */
/* 导演工作台 · Phase 4 专业命令引擎：全局 50 步 Undo/Redo + Ctrl+K 模糊命令面板 + 跨环节血缘传播 */
(function (root) {
  'use strict';
  if (root.DW_COMMANDS) return;

  const MAX_HISTORY = 50;
  const past = [];
  const future = [];

  // Resolve lexical globals defined with const/let in index.html seamlessly
  const gS = () => (typeof S !== 'undefined' ? S : root.S);
  const gCARDS = () => (typeof CARDS !== 'undefined' ? CARDS : root.CARDS);
  const gBOARDS = () => (typeof BOARDS !== 'undefined' ? BOARDS : root.BOARDS);
  const gIDEAS = () => (typeof IDEAS !== 'undefined' ? IDEAS : root.IDEAS);
  const gSTAGES = () => (typeof STAGES !== 'undefined' ? STAGES : root.STAGES);
  const gACT = () => (typeof ACT !== 'undefined' ? ACT : root.ACT);
  const gToast = (m, t) => (typeof toast === 'function' ? toast(m, t) : root.toast?.(m, t));
  const gCurProject = () => (typeof curProject === 'function' ? curProject() : root.curProject?.());

  function isEditableTarget(el) {
    if (!el) return false;
    if (el.isContentEditable) return true;
    const tag = el.tagName;
    if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return true;
    return false;
  }

  function persistCurrent(project) {
    try {
      const P = project || gCurProject();
      if (P && typeof saveCardSnapshot === 'function' && root.__DW551_loaded?.()) {
        saveCardSnapshot(P).catch(() => {});
      }
    } catch (_) {}
  }

  function refreshUI() {
    if (root.DW_RUNTIME && typeof root.DW_RUNTIME.scheduleRender === 'function') {
      return root.DW_RUNTIME.scheduleRender(() => (typeof render === 'function' ? render() : root.render?.()));
    }
    if (typeof render === 'function') render();
    else root.render?.();
    return Promise.resolve();
  }

  function record(cmd) {
    if (!cmd || typeof cmd.undo !== 'function' || typeof cmd.redo !== 'function') return cmd;
    past.push({
      label: String(cmd.label || '操作'),
      undo: cmd.undo,
      redo: cmd.redo,
      project: cmd.project || null,
      at: Date.now()
    });
    if (past.length > MAX_HISTORY) past.shift();
    future.length = 0;
    root.DW_RUNTIME?.emit('commands:changed', stats());
    return cmd;
  }

  function exec(cmd) {
    if (!cmd || typeof cmd.redo !== 'function') return;
    cmd.redo();
    record(cmd);
    refreshUI();
    persistCurrent(cmd.project);
  }

  function undo() {
    const cmd = past.pop();
    if (!cmd) {
      gToast('没有可撤销的操作');
      return false;
    }
    try {
      cmd.undo();
      future.push(cmd);
      if (future.length > MAX_HISTORY) future.shift();
      refreshUI();
      persistCurrent(cmd.project);
      gToast('已撤销：' + cmd.label, 'ok');
      root.DW_RUNTIME?.emit('commands:changed', stats());
      return true;
    } catch (e) {
      gToast('撤销失败：' + e.message, 'w');
      return false;
    }
  }

  function redo() {
    const cmd = future.pop();
    if (!cmd) {
      gToast('没有可重做的操作');
      return false;
    }
    try {
      cmd.redo();
      past.push(cmd);
      refreshUI();
      persistCurrent(cmd.project);
      gToast('已重做：' + cmd.label, 'ok');
      root.DW_RUNTIME?.emit('commands:changed', stats());
      return true;
    } catch (e) {
      gToast('重做失败：' + e.message, 'w');
      return false;
    }
  }

  function stats() {
    return {
      canUndo: past.length > 0,
      canRedo: future.length > 0,
      undoCount: past.length,
      redoCount: future.length,
      lastLabel: past.length ? past[past.length - 1].label : ''
    };
  }

  /* ---- Wrap logTrim & ACT.editUndo/editRedo so timeline & menubar edits join Undo/Redo cleanly ---- */
  function installCommandHooks() {
    if (typeof root.logTrim === 'function' && !root.logTrim.__dwCmdWrapped) {
      const origTrim = root.logTrim;
      const wrappedTrim = function (c, before) {
        const res = origTrim.apply(this, arguments);
        try {
          if (c && before && (c.trimIn !== before.trimIn || c.trimOut !== before.trimOut)) {
            const after = { trimIn: c.trimIn, trimOut: c.trimOut, dur: c.dur };
            const prev = { trimIn: before.trimIn, trimOut: before.trimOut, dur: Math.max(0.2, (before.trimOut - before.trimIn) / (c.speed || 1)) };
            record({
              label: `裁剪 ${c.title || c.id}`,
              undo() { c.trimIn = prev.trimIn; c.trimOut = prev.trimOut; c.dur = prev.dur; },
              redo() { c.trimIn = after.trimIn; c.trimOut = after.trimOut; c.dur = after.dur; }
            });
          }
        } catch (_) {}
        return res;
      };
      wrappedTrim.__dwCmdWrapped = true;
      root.logTrim = wrappedTrim;
    }
    const A_ = gACT();
    if (A_ && !A_.__dwCmdUndoWired) {
      A_.__dwCmdUndoWired = true;
      const origUndo = A_.editUndo;
      const origRedo = A_.editRedo;
      A_.editUndo = function () {
        if (isEditableTarget(document.activeElement) && typeof origUndo === 'function') return origUndo.apply(this, arguments);
        if (root.DW_REVIEW_STUDIO?.isOpen?.()) return root.DW_REVIEW_STUDIO.undo?.();
        return undo();
      };
      A_.editRedo = function () {
        if (isEditableTarget(document.activeElement) && typeof origRedo === 'function') return origRedo.apply(this, arguments);
        if (root.DW_REVIEW_STUDIO?.isOpen?.()) return root.DW_REVIEW_STUDIO.redo?.();
        return redo();
      };
    }
  }

  /* ---- Cross-Stage Dependency Lineage (02 Script <-> 04 Assets <-> 05 Storyboard <-> 06 Shots) ---- */
  function buildLineageGraph(P) {
    const up = new Map();
    const down = new Map();
    const addEdge = (fromId, toId) => {
      if (!fromId || !toId || fromId === toId) return;
      if (!down.has(fromId)) down.set(fromId, new Set());
      if (!up.has(toId)) up.set(toId, new Set());
      down.get(fromId).add(toId);
      up.get(toId).add(fromId);
    };
    if (!P) return { up, down };
    const getSC = typeof stageCards === 'function' ? stageCards : root.stageCards;
    if (typeof getSC !== 'function') return { up, down };
    const cards03 = getSC(P, '03') || [];
    const cards04 = getSC(P, '04') || [];
    const cards05 = getSC(P, '05') || [];
    const cards06 = getSC(P, '06') || [];
    const byId = gCARDS() || {};

    // Link shotlist rows (03) -> storyboard (05) -> shots (06) and referenced assets (04)
    const linkList = (list) => {
      for (const c of list) {
        if (!c || !c.id) continue;
        const refs = [].concat(c.assets || [], c.assetRefs || []);
        for (const aid of refs) if (byId[aid]) addEdge(aid, c.id);
        if (c.shot?.sbId && byId[c.shot.sbId]) addEdge(c.shot.sbId, c.id);
        if (c.sb?.shotlistId && byId[c.sb.shotlistId]) addEdge(c.sb.shotlistId, c.id);
        if (c.shot?.shotlistId && byId[c.shot.shotlistId]) addEdge(c.shot.shotlistId, c.id);
        // Match shot no pattern (e.g. s01_001 <-> sb_s01_p001 <-> shot_s01_001)
        const m = String(c.id).match(/(s\d+)[_-](?:p)?(\d+)/i);
        if (m) {
          const sbId = `sb_${m[1]}_p${m[2]}`;
          const shotId = `shot_${m[1]}_${m[2]}`;
          if (c.id !== sbId && byId[sbId] && c.id.startsWith('shot_')) addEdge(sbId, c.id);
          if (c.id !== shotId && byId[shotId] && c.id.startsWith('sb_')) addEdge(c.id, shotId);
        }
      }
    };
    linkList([...cards03, ...cards04, ...cards05, ...cards06]);
    return { up, down };
  }

  function propagateStale(sourceId, reason) {
    const P = gCurProject();
    const C = gCARDS() || {};
    if (!P || !C[sourceId]) return 0;
    const { down } = buildLineageGraph(P);
    const visited = new Set();
    const queue = [...(down.get(sourceId) || [])];
    while (queue.length) {
      const id = queue.shift();
      if (visited.has(id) || !C[id]) continue;
      visited.add(id);
      for (const next of (down.get(id) || [])) queue.push(next);
    }
    if (!visited.size) {
      gToast('该卡片暂无下游关联镜头');
      return 0;
    }
    const rule = reason || `上游「${C[sourceId].title || sourceId}」已变更`;
    const snapshots = [];
    for (const id of visited) {
      const c = C[id];
      const prevStale = Array.isArray(c.stale) ? c.stale.slice() : [];
      snapshots.push({ c, prevStale });
    }
    exec({
      label: `传递待重审 (${visited.size} 张下游卡)`,
      project: P,
      redo() {
        for (const { c } of snapshots) {
          c.stale = Array.isArray(c.stale) ? c.stale : [];
          if (!c.stale.some((x) => x && x.from === sourceId)) {
            c.stale.push({ from: sourceId, rule, at: Date.now() });
          }
        }
      },
      undo() {
        for (const { c, prevStale } of snapshots) {
          c.stale = prevStale.slice();
        }
      }
    });
    gToast(`已标记 ${visited.size} 张下游镜头为待重审`, 'ok');
    return visited.size;
  }

  /* ---- Fuzzy Command Palette (Ctrl+K) ---- */
  let paletteEl = null;
  let paletteIdx = 0;
  let paletteItems = [];

  function fuzzyScore(query, text) {
    if (!query) return 1;
    const q = query.toLowerCase().trim();
    const t = String(text || '').toLowerCase();
    if (!t) return -1;
    if (t === q) return 1000;
    if (t.startsWith(q)) return 500 - t.length * 0.1;
    const idx = t.indexOf(q);
    if (idx >= 0) return 300 - idx - t.length * 0.05;
    let qi = 0;
    let score = 0;
    for (let i = 0; i < t.length && qi < q.length; i++) {
      if (t[i] === q[qi]) {
        score += 10;
        qi++;
      }
    }
    return qi === q.length ? score : -1;
  }

  function collectCommands(query) {
    const out = [];
    const P = gCurProject();
    const S_ = gS();
    const C_ = gCARDS() || {};
    const B_ = gBOARDS() || {};
    const A_ = gACT();
    const st = stats();

    const baseActions = [
      { kind: '命令', title: '返回导演中枢主页', hint: 'Ctrl+H', run: () => A_?.hub?.() },
      { kind: '命令', title: '打开 API 生成画布', hint: 'Ctrl+G', run: () => A_?.api?.() },
      { kind: '命令', title: '上传本地素材', hint: 'Ctrl+U', run: () => A_?.upload?.() },
      { kind: '命令', title: '切换时间轴 / 网格视图', hint: 'Ctrl+L', run: () => A_?.view?.('timeline') },
      { kind: '命令', title: '打开公共资产库', hint: 'Library', run: () => A_?.go?.('later:public') },
      { kind: '命令', title: '打开全局日历', hint: 'Calendar', run: () => A_?.calOpen?.() },
      { kind: '命令', title: '新建创意 / 项目', hint: 'New', run: () => A_?.newIdea?.() },
      { kind: '命令', title: '切换工作模式 (标准 / Agent)', hint: 'Mode', run: () => A_?.wsToggle?.() },
      { kind: '命令', title: '导出时间轴成片 MP4', hint: 'Export', run: () => A_?.tlExportOpen?.('') },
      { kind: '命令', title: '快捷键一览表', hint: 'Help', run: () => A_?.keys?.() }
    ];
    if (st.canUndo) {
      baseActions.unshift({ kind: '撤销', title: `撤销：${st.lastLabel}`, hint: 'Ctrl+Z', run: () => undo() });
    }
    if (st.canRedo) {
      baseActions.unshift({ kind: '重做', title: '重做上一步操作', hint: 'Ctrl+Shift+Z', run: () => redo() });
    }
    if (P && S_?.focus && C_[S_.focus]) {
      const fc = C_[S_.focus];
      baseActions.unshift({
        kind: '血缘',
        title: `将「${fc.title || fc.id}」的变更传递下游待重审`,
        hint: 'Lineage',
        run: () => propagateStale(fc.id)
      });
    }

    for (const a of baseActions) {
      const s = fuzzyScore(query, a.title + ' ' + a.hint + ' ' + a.kind);
      if (s >= 0) out.push({ ...a, score: s + 20 });
    }

    const stagesList = gSTAGES();
    if (P && Array.isArray(stagesList)) {
      for (const s of stagesList) {
        const sc = fuzzyScore(query, `${s.k} ${s.n}`);
        if (sc >= 0) {
          out.push({ kind: '环节', title: `${s.k} · ${s.n}`, hint: '跳转环节', score: sc + 15, run: () => A_?.stage?.(s.k) });
        }
      }
      // Search project cards (cap scanned cards to remain <2ms on 5k cards)
      const getPC = typeof projCards === 'function' ? projCards : root.projCards;
      const allCards = typeof getPC === 'function' ? getPC(P) : [];
      const cardHits = [];
      const qTrim = String(query || '').trim();
      for (let i = 0; i < allCards.length; i++) {
        const c = allCards[i];
        if (!c) continue;
        if (!qTrim && i >= 15) break;
        const label = `${c.title || ''} ${c.id || ''} ${c.sub || ''} ${c.shotlist?.desc || ''}`;
        const sc = qTrim ? fuzzyScore(qTrim, label) : 5;
        if (sc >= 0) {
          cardHits.push({
            kind: '卡片',
            title: c.title || c.id,
            hint: `${c.id} · ${c.sub || ''}`,
            score: sc + (qTrim ? 40 : 0),
            run: () => {
              const bKey = Object.entries(P.boards || {}).find(([, bk]) =>
                B_[bk]?.groups?.some((g) => g.order?.includes(c.id))
              );
              if (bKey && S_) {
                S_.stage = bKey[0];
                S_.view = 'stage';
                S_.selBoard = bKey[1];
                S_.sel = [c.id];
              }
              if (S_) S_.focus = c.id;
              refreshUI();
            }
          });
          if (qTrim && cardHits.length >= 60) break;
        }
      }
      out.push(...cardHits);
    }

    const ideasObj = gIDEAS();
    if (ideasObj) {
      for (const idea of Object.values(ideasObj)) {
        const sc = fuzzyScore(query, `${idea.title} ${idea.logline || ''}`);
        if (sc >= 0) {
          out.push({
            kind: '项目',
            title: idea.title,
            hint: idea.status || '',
            score: sc + 5,
            run: () => (typeof openIdea === 'function' ? openIdea(idea.id) : root.openIdea?.(idea.id))
          });
        }
      }
    }

    out.sort((a, b) => b.score - a.score);
    return out.slice(0, 32);
  }

  function renderPaletteList() {
    if (!paletteEl) return;
    const inp = paletteEl.querySelector('.dw-cmd-inp');
    const listEl = paletteEl.querySelector('.dw-cmd-list');
    paletteItems = collectCommands(inp ? inp.value : '');
    if (paletteIdx >= paletteItems.length) paletteIdx = Math.max(0, paletteItems.length - 1);
    if (!paletteItems.length) {
      listEl.innerHTML = '<div class="dw-cmd-empty">未找到匹配的项目、卡片或命令</div>';
      return;
    }
    listEl.innerHTML = paletteItems.map((it, idx) =>
      `<button type="button" class="dw-cmd-item${idx === paletteIdx ? ' act' : ''}" data-cmd-idx="${idx}">`
      + `<span class="dw-cmd-kind">${it.kind}</span>`
      + `<span class="dw-cmd-ttl">${escapeHtml(it.title)}</span>`
      + `<span class="dw-cmd-hint">${escapeHtml(it.hint)}</span></button>`
    ).join('');
    const active = listEl.querySelector('.dw-cmd-item.act');
    if (active) active.scrollIntoView({ block: 'nearest' });
  }

  function escapeHtml(s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, (m) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[m]));
  }

  function ensurePaletteStyle() {
    if (document.getElementById('dw_cmd_css')) return;
    const css = `
      .dw-cmd-mask{position:fixed;inset:0;z-index:14000;background:rgba(5,7,10,.62);backdrop-filter:blur(6px);display:flex;align-items:flex-start;justify-content:center;padding-top:min(14vh,120px)}
      .dw-cmd-box{width:min(640px,92vw);max-height:70vh;display:flex;flex-direction:column;background:var(--panel,#16191d);border:1px solid var(--studio-ac-line,rgba(46,230,200,.35));border-radius:12px;box-shadow:0 20px 60px rgba(0,0,0,.65);overflow:hidden}
      .dw-cmd-top{display:flex;align-items:center;gap:10px;padding:12px 14px;border-bottom:1px solid var(--line,#272b32)}
      .dw-cmd-inp{flex:1;min-width:0;background:transparent;border:0;outline:none;color:var(--tx,#eef2f5);font-size:14px}
      .dw-cmd-list{flex:1;min-height:0;overflow:auto;padding:6px}
      .dw-cmd-item{width:100%;display:flex;align-items:center;gap:10px;padding:8px 10px;border:0;border-radius:8px;background:transparent;color:var(--tx,#eef2f5);cursor:pointer;text-align:left}
      .dw-cmd-item:hover,.dw-cmd-item.act{background:rgba(46,230,200,.12);outline:1px solid rgba(46,230,200,.28)}
      .dw-cmd-kind{flex:none;font-size:10px;padding:2px 6px;border-radius:4px;background:rgba(46,230,200,.14);color:var(--ac,#2ee6c8);min-width:34px;text-align:center}
      .dw-cmd-ttl{flex:1;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;font-size:13px}
      .dw-cmd-hint{flex:none;font-size:11px;color:var(--tx3,#8b939c);font-family:ui-monospace,Consolas,monospace}
      .dw-cmd-empty{padding:24px;text-align:center;color:var(--tx3,#8b939c)}
    `;
    if (root.DW_RUNTIME?.createStyleProxy) {
      const s = root.DW_RUNTIME.createStyleProxy();
      s.id = 'dw_cmd_css';
      s.textContent = css;
      root.DW_RUNTIME.mountStyle(s);
    } else {
      const s = document.createElement('style');
      s.id = 'dw_cmd_css';
      s.textContent = css;
      document.head.appendChild(s);
    }
  }

  function closePalette() {
    if (paletteEl) {
      if (paletteEl._keyHandler) document.removeEventListener('keydown', paletteEl._keyHandler, true);
      paletteEl.remove();
      paletteEl = null;
    }
  }

  function openPalette() {
    if (paletteEl) {
      closePalette();
      return;
    }
    ensurePaletteStyle();
    paletteIdx = 0;
    const mask = document.createElement('div');
    mask.className = 'dw-cmd-mask';
    mask.id = 'dw_cmd_palette';
    mask.innerHTML = `<div class="dw-cmd-box" role="dialog" aria-label="快速命令与搜索">
      <div class="dw-cmd-top">
        <span style="color:var(--ac,#2ee6c8);font-weight:700">⌘</span>
        <input class="dw-cmd-inp" placeholder="搜索项目、镜头卡、环节或工作台命令… (↑↓ 选择 · Enter 执行 · Esc 关闭)" />
        <span class="dw-cmd-hint">Ctrl+K</span>
      </div>
      <div class="dw-cmd-list"></div>
    </div>`;
    mask.addEventListener('mousedown', (e) => {
      if (e.target === mask) closePalette();
    });
    const inp = mask.querySelector('.dw-cmd-inp');
    inp.addEventListener('input', () => {
      paletteIdx = 0;
      renderPaletteList();
    });
    mask._keyHandler = (e) => {
      if (!paletteEl) return;
      if (e.key === 'Escape') { e.preventDefault(); e.stopImmediatePropagation(); closePalette(); return; }
      if (e.key === 'ArrowDown') { e.preventDefault(); e.stopImmediatePropagation(); if (paletteItems.length) { paletteIdx = (paletteIdx + 1) % paletteItems.length; renderPaletteList(); } return; }
      if (e.key === 'ArrowUp') { e.preventDefault(); e.stopImmediatePropagation(); if (paletteItems.length) { paletteIdx = (paletteIdx - 1 + paletteItems.length) % paletteItems.length; renderPaletteList(); } return; }
      if (e.key === 'Enter') {
        e.preventDefault();
        e.stopImmediatePropagation();
        const chosen = paletteItems[paletteIdx];
        closePalette();
        if (chosen && typeof chosen.run === 'function') chosen.run();
      }
    };
    document.addEventListener('keydown', mask._keyHandler, true);
    mask.querySelector('.dw-cmd-list').addEventListener('click', (e) => {
      const btn = e.target.closest('[data-cmd-idx]');
      if (!btn) return;
      const chosen = paletteItems[Number(btn.dataset.cmdIdx)];
      closePalette();
      if (chosen && typeof chosen.run === 'function') chosen.run();
    });
    document.body.appendChild(mask);
    paletteEl = mask;
    renderPaletteList();
    inp.focus();
  }

  /* ---- Global Keyboard Binding (Ctrl+K, Ctrl+Z, Ctrl+Shift+Z / Ctrl+Y) ---- */
  function bindKeys() {
    if (root.__DW_CMD_KEYS_BOUND__) return;
    root.__DW_CMD_KEYS_BOUND__ = true;

    // Wire menubar Search button to Command Palette instead of placeholder toast
    const wireBtn = () => {
      const btn = document.querySelector('#menubar [data-a*="Ctrl+K"], #menubar .v28-search-btn, button[title*="Ctrl+K"]');
      if (btn) {
        btn.title = '搜索 / 命令面板 (Ctrl+K)';
        if (!btn.dataset.dwCmdWired) {
          btn.dataset.dwCmdWired = '1';
          btn.addEventListener('click', (e) => {
            e.preventDefault();
            e.stopImmediatePropagation();
            openPalette();
          }, true);
        }
      }
    };
    setTimeout(wireBtn, 200);
    root.DW_RUNTIME?.on?.('render:after', wireBtn);

    root.addEventListener('keydown', (e) => {
      if ((e.ctrlKey || e.metaKey) && !e.altKey && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        e.stopImmediatePropagation();
        openPalette();
        return;
      }
      if ((e.ctrlKey || e.metaKey) && !e.altKey && (e.key.toLowerCase() === 'z' || e.code === 'KeyZ')) {
        if (isEditableTarget(document.activeElement)) return;
        if (root.DW_REVIEW_STUDIO?.isOpen?.()) return;
        e.preventDefault();
        e.stopImmediatePropagation();
        if (e.shiftKey) redo();
        else undo();
        return;
      }
      if ((e.ctrlKey || e.metaKey) && !e.altKey && !e.shiftKey && (e.key.toLowerCase() === 'y' || e.code === 'KeyY')) {
        if (isEditableTarget(document.activeElement)) return;
        if (root.DW_REVIEW_STUDIO?.isOpen?.()) return;
        e.preventDefault();
        e.stopImmediatePropagation();
        redo();
      }
    }, true);
  }

  installCommandHooks();
  bindKeys();
  setTimeout(installCommandHooks, 800);

  root.DW_COMMANDS = {
    record,
    exec,
    undo,
    redo,
    stats,
    openPalette,
    closePalette,
    buildLineageGraph,
    propagateStale
  };
  root.DW_LINEAGE = { buildLineageGraph, propagateStale };
})(typeof window !== 'undefined' ? window : globalThis);

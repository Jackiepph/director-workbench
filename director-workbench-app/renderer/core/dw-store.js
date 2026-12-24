/*
 * 导演工作台 · Director Workbench (DWB)
 * Copyright (c) 2026 二次元bug
 * Repository: https://github.com/Jackiepph/director-workbench
 * License: PolyForm-Noncommercial-1.0.0 (Non-Commercial Open Source)
 */
/* 导演工作台 · Phase 3 渐进增量存储：cardsPatch Diff + CAS Rev 校验 + 串行队列 + 降级兜底 */
(function (root) {
  'use strict';
  if (root.DW_STORE) return;

  const metrics = {
    fullSaves: 0,
    patches: 0,
    patchOps: 0,
    lastPatchMs: 0,
    lastPatchBytes: 0,
    conflicts: 0,
    noops: 0
  };

  function serializeSafe(val) {
    try { return JSON.stringify(val); } catch (_) { return ''; }
  }

  /**
   * Build a deterministic canonical snapshot entry so loaded items and live snapshots hash identically.
   */
  function canonicalEntry(id, card, pos) {
    const out = { id };
    if (pos) {
      if (pos.board !== undefined) out.board = pos.board;
      if (pos.stage !== undefined) out.stage = pos.stage;
      if (pos.group !== undefined) out.group = pos.group;
      if (pos.groupLabel !== undefined) out.groupLabel = pos.groupLabel;
      if (pos.groupIndex !== undefined) out.groupIndex = pos.groupIndex;
      if (pos.index !== undefined) out.index = pos.index;
    }
    out.card = card;
    return out;
  }

  function cloneJson(str, fallback) {
    return str ? JSON.parse(str) : fallback;
  }

  /**
   * Compute incremental diff against state's previously persisted card/meta maps
   * and persist via `dwDesktop.cardsPatch` when safe, falling back to `cardsSave`.
   */
  function persistSnapshot(opts) {
    const {
      P, state, list, details, playback, shotGroups, shotColumnWidths,
      projectRef, desktop, onSuccess, onError
    } = opts;

    const t0 = (typeof performance !== 'undefined' ? performance.now() : Date.now());
    if (!state.cardJsonById) state.cardJsonById = new Map();

    const nextIds = new Set();
    const nextCardJson = new Map();
    const upsertItems = [];
    let anyCardChanged = false;

    for (let i = 0; i < list.length; i++) {
      const entry = list[i];
      const canonical = canonicalEntry(entry.id, entry.card, entry);
      nextIds.add(entry.id);
      const encoded = serializeSafe(canonical);
      nextCardJson.set(entry.id, encoded);
      if (state.cardJsonById.get(entry.id) !== encoded) {
        anyCardChanged = true;
        upsertItems.push(cloneJson(encoded, canonical));
      }
    }

    const deleteIds = [];
    for (const prevId of state.cardJsonById.keys()) {
      if (!nextIds.has(prevId)) {
        anyCardChanged = true;
        deleteIds.push(prevId);
      }
    }

    const groupsObj = {};
    if (P.shotTableEdited) {
      groupsObj.shotlist = shotGroups;
      groupsObj.shotColumnWidths = shotColumnWidths;
    }
    groupsObj.diskIndex = P.diskIndex;
    groupsObj.playback = playback;

    const groupsJson = serializeSafe(groupsObj);
    const ideaJson = serializeSafe(details);
    const groupsChanged = state.groupsJson !== groupsJson;
    const ideaChanged = state.ideaJson !== ideaJson;

    if (!anyCardChanged && !groupsChanged && !ideaChanged && !opts.force) {
      metrics.noops++;
      return { changed: false, count: 0, promise: state.write || Promise.resolve({ ok: true, noop: true, rev: state.rev || 0 }) };
    }

    const runSaveTask = () => {
      const canPatch = typeof desktop?.cardsPatch === 'function'
        && typeof state.rev === 'number'
        && state.rev > 0
        && !state.legacyAssetPlacement
        && !ideaChanged;

      const commitCache = (rev) => {
        state.cardJsonById = nextCardJson;
        state.groupsJson = groupsJson;
        state.ideaJson = ideaJson;
        state.legacyAssetPlacement = false;
        if (typeof rev === 'number' && rev > 0) state.rev = rev;
        if (typeof onSuccess === 'function') onSuccess(rev);
      };

      const buildFullData = () => {
        const clonedList = [];
        for (let i = 0; i < list.length; i++) {
          const entry = list[i];
          const s = nextCardJson.get(entry.id);
          clonedList.push(cloneJson(s, canonicalEntry(entry.id, entry.card, entry)));
        }
        return {
          schema: 2,
          project: projectRef,
          at: Date.now(),
          cards: clonedList,
          idea: details,
          groups: cloneJson(groupsJson, groupsObj)
        };
      };

      if (!canPatch) {
        return desktop.cardsSave(buildFullData()).then((r) => {
          if (!r?.ok) throw Error(r?.error || '写入项目卡片存档失败');
          metrics.fullSaves++;
          metrics.lastPatchMs = Math.round(((typeof performance !== 'undefined' ? performance.now() : Date.now()) - t0) * 100) / 100;
          commitCache(r.rev);
          return r;
        });
      }

      const ops = [];
      if (upsertItems.length === 1) ops.push({ op: 'upsert', item: upsertItems[0] });
      else if (upsertItems.length > 1) ops.push({ op: 'upsert', items: upsertItems });
      if (deleteIds.length) ops.push({ op: 'delete', ids: deleteIds });

      // Nothing actually changed even under force=true (rev stays clean; return without I/O)
      if (!ops.length && !groupsChanged) {
        metrics.noops++;
        return Promise.resolve({ ok: true, noop: true, rev: state.rev });
      }

      const req = {
        project: projectRef,
        expectedRev: state.rev,
        ops,
        groups: groupsChanged ? cloneJson(groupsJson, groupsObj) : undefined
      };

      return desktop.cardsPatch(req).then((r) => {
        if (r && r.ok) {
          metrics.patches++;
          metrics.patchOps += upsertItems.length + deleteIds.length;
          metrics.lastPatchMs = Math.round(((typeof performance !== 'undefined' ? performance.now() : Date.now()) - t0) * 100) / 100;
          metrics.lastPatchBytes = serializeSafe(req).length;
          commitCache(r.rev);
          return r;
        }
        if (r && r.error === 'REV_CONFLICT' && typeof desktop?.cardsSave === 'function') {
          metrics.conflicts++;
          return desktop.cardsSave(buildFullData()).then((sr) => {
            if (!sr?.ok) throw Error(sr?.error || '冲突恢复写入失败');
            metrics.fullSaves++;
            commitCache(sr.rev);
            return sr;
          });
        }
        throw Error(r?.error || '增量写入项目卡片失败');
      });
    };

    // Serialize writes per project state so expectedRev stays strictly monotonic
    const prev = state.write ? Promise.resolve(state.write).catch(() => {}) : Promise.resolve();
    const writePromise = prev.then(runSaveTask);
    writePromise.catch((e) => { if (typeof onError === 'function') onError(e); });
    state.write = writePromise;
    return { changed: true, count: upsertItems.length + deleteIds.length, promise: writePromise };
  }

  /**
   * Seed baseline card/groups cache right after cardsLoad so the very first edit can patch cleanly.
   */
  function seedFromLoad(state, payload) {
    if (!state || !payload) return;
    if (typeof payload.rev === 'number') state.rev = payload.rev;
    if (payload.schema === 2 && Array.isArray(payload.cards)) {
      const map = new Map();
      for (let i = 0; i < payload.cards.length; i++) {
        const it = payload.cards[i];
        if (!it || !it.id || !it.card) continue;
        map.set(it.id, serializeSafe(canonicalEntry(it.id, it.card, it)));
      }
      state.cardJsonById = map;
    }
    if (payload.groups && typeof payload.groups === 'object') {
      const g = {};
      if (Array.isArray(payload.groups.shotlist)) {
        g.shotlist = payload.groups.shotlist;
        g.shotColumnWidths = payload.groups.shotColumnWidths;
      }
      g.diskIndex = payload.groups.diskIndex;
      g.playback = payload.groups.playback;
      state.groupsJson = serializeSafe(g);
    }
    if (payload.idea !== undefined) state.ideaJson = serializeSafe(payload.idea);
  }

  root.DW_STORE = {
    metrics,
    canonicalEntry,
    persistSnapshot,
    seedFromLoad
  };
  root.__DW_STORE__ = root.DW_STORE;
})(typeof window !== 'undefined' ? window : globalThis);

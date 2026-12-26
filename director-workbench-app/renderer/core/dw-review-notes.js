/*
 * 导演工作台 · Director Workbench (DWB)
 * Copyright (c) 2026 二次元bug
 * Repository: https://github.com/Jackiepph/director-workbench
 * License: PolyForm-Noncommercial-1.0.0 (Non-Commercial Open Source)
 */
/* renderer/core/dw-review-notes.js */
(function (global) {
  'use strict';

  const CATEGORIES = Object.freeze([
    { id: 'bug',      label: '穿帮',     color: '#f43f5e' },
    { id: 'acting',   label: '表演',     color: '#f59e0b' },
    { id: 'camera',   label: '运镜',     color: '#38bdf8' },
    { id: 'lighting', label: '光影色彩', color: '#a78bfa' },
    { id: 'edit',     label: '剪辑节奏', color: '#2ee6c8' },
    { id: 'audio',    label: '声音',     color: '#34d399' },
    { id: 'study',    label: '拉片笔记', color: '#eab308' }
  ].map(Object.freeze));

  const LIBRARY_KEY = 'dw_study_library_v1';
  const NOTES_PREFIX = 'dw_study_notes_v1::';
  const imageCache = new Map();
  const legacyIds = new WeakMap();
  const memory = new Map();
  const pending = new Set();
  const isObj = v => v !== null && typeof v === 'object' && !Array.isArray(v);
  const valid = v => v !== null && v !== undefined && v !== '';
  const num = (v, d = 0) => valid(v) && Number.isFinite(Number(v)) ? Number(v) : d;
  const rate = v => num(v) > 0 ? num(v) : 24;
  const study = card => valid(card?._studyId);
  const uid = () => global.crypto?.randomUUID?.() ||
    `dw_${Date.now().toString(36)}_${Math.random().toString(36).slice(2)}`;
  const getCategory = id => CATEGORIES.find(c => c.id === id) || null;

  function read(key, fallback = []) {
    if (pending.has(key)) return memory.get(key) ?? fallback;
    try {
      const raw = global.localStorage.getItem(key);
      if (raw === null) return fallback;
      const data = JSON.parse(raw);
      if (Array.isArray(data)) { memory.set(key, data); return data; }
    } catch (e) { console.warn('[DW Review] 读取失败', key, e); }
    return memory.get(key) ?? fallback;
  }

  function write(key, data) {
    memory.set(key, data);
    try {
      global.localStorage.setItem(key, JSON.stringify(data));
      pending.delete(key);
      return true;
    } catch (e) {
      pending.add(key);
      console.warn('[DW Review] 持久化失败，已保留内存副本', key, e);
      return false;
    }
  }

  function listStudyLibrary() {
    return read(LIBRARY_KEY).filter(isObj).map(item => ({ ...item }))
      .sort((a, b) => num(b.updatedAt) - num(a.updatedAt));
  }

  function saveStudyItem(item) {
    if (!isObj(item)) return null;
    const id = item.studyId ?? item._studyId ?? item.id;
    if (!valid(id)) return null;
    const items = listStudyLibrary();
    const matches = v => String(v.studyId ?? v.id) === String(id);
    const saved = { ...items.find(matches), ...item, studyId: id, updatedAt: Date.now() };
    write(LIBRARY_KEY, [saved, ...items.filter(v => !matches(v))]);
    return saved;
  }

  function removeStudyItem(studyId) {
    if (!valid(studyId)) return false;
    const items = listStudyLibrary();
    const next = items.filter(v => String(v.studyId ?? v.id) !== String(studyId));
    if (next.length === items.length) return false;
    return write(LIBRARY_KEY, next);
  }

  function normalize(note, fallbackFps = 24) {
    const n = isObj(note) ? note : {};
    const fps = num(n.fps) > 0 ? num(n.fps) : rate(fallbackFps);
    const time = Math.max(0, num(n.time, num(n.frame) / fps));
    const end = valid(n.outTime) || valid(n.outFrame);
    const outTime = end ? Math.max(0, num(n.outTime, num(n.outFrame) / fps)) : null;
    let id = valid(n.id) ? n.id : valid(n.key) ? n.key : legacyIds.get(n);
    if (!valid(id)) { id = uid(); legacyIds.set(n, id); }
    return {
      ...n, id, schema: 2, time, fps,
      text: String(n.text ?? ''),
      frame: Math.max(0, Math.round(num(n.frame, time * fps))),
      outTime,
      outFrame: end ? Math.max(0, Math.round(num(n.outFrame, outTime * fps))) : null,
      category: n.category ?? 'study',
      status: n.status === 'resolved' ? 'resolved' : 'open',
      strokes: Array.isArray(n.strokes) ? n.strokes : [],
      versionId: n.versionId ?? null, shotRef: n.shotRef ?? null,
      updatedAt: n.updatedAt ?? n.at ?? null
    };
  }

  const flushTimers = new WeakMap();
  const flushCards = new Set();

  function cancelPendingFlush(card) {
    if (!isObj(card)) return;
    const t = flushTimers.get(card);
    if (t) { clearTimeout(t); flushTimers.delete(card); }
    flushCards.delete(card);
  }

  function source(card) {
    if (!isObj(card)) return [];
    const local = Array.isArray(card.takeNotes) ? card.takeNotes : [];
    if (!study(card) || flushCards.has(card)) return local;
    const key = NOTES_PREFIX + card._studyId;
    const notes = read(key, local);
    let migrated = false;
    for (const n of notes) {
      if (isObj(n) && !valid(n.id) && !valid(n.key)) {
        n.id = normalize(n).id;
        migrated = true;
      }
    }
    if (migrated) write(key, notes);
    card.takeNotes = notes;
    return notes;
  }

  function commit(card, notes, action, note) {
    cancelPendingFlush(card);
    card.takeNotes = notes;
    if (study(card)) {
      write(NOTES_PREFIX + card._studyId, notes);
      const item = { studyId: card._studyId, noteCount: notes.length };
      const title = card.title ?? card.name ?? card.fileName;
      if (valid(title)) item.title = title;
      for (const k of ['path', 'filePath', 'videoPath', 'fps', 'duration', 'thumbnail'])
        if (valid(card[k])) item[k] = card[k];
      saveStudyItem(item);
    } else {
      try { global.markDirty?.(); } catch (e) { console.warn('[DW Review]', e); }
    }
    try { global.DW_RUNTIME?.emit?.('notes:changed', { card, action, note, notes }); }
    catch (e) { console.warn('[DW Review]', e); }
  }

  function list(card, { versionId, onlyOpen, category } = {}) {
    return source(card).filter(isObj).map(n => normalize(n, card?.fps))
      .filter(n => (!valid(versionId) || !valid(n.versionId) || n.versionId === versionId) &&
        (!onlyOpen || n.status === 'open') && (!valid(category) || n.category === category))
      .sort((a, b) => a.time - b.time);
  }

  function activeAt(card, timeSec, fps = 24, versionId = null) {
    const t = num(timeSec, NaN);
    if (!Number.isFinite(t)) return [];
    const fRate = rate(fps);
    const curFrame = Math.max(0, Math.floor(t * fRate + 1e-6));
    return list(card, { versionId }).filter(n => {
      const nFps = rate(n.fps || fRate);
      const startF = Math.max(0, Number.isFinite(Number(n.frame)) ? Math.trunc(Number(n.frame)) : Math.floor(n.time * nFps + 1e-6));
      const hasRange = (n.outFrame !== null && n.outFrame !== undefined && Number(n.outFrame) > startF)
        || (n.outTime !== null && n.outTime !== undefined && Number(n.outTime) > n.time + (0.5 / nFps));
      if (hasRange) {
        const endF = (n.outFrame !== null && n.outFrame !== undefined)
          ? Math.trunc(Number(n.outFrame))
          : Math.max(startF, Math.floor(Number(n.outTime) * nFps + 1e-6));
        return curFrame >= startF && curFrame <= endF;
      }
      return curFrame === startF;
    });
  }

  function onionFrames(card, curFrame, fps = 24, versionId = null, span = 2) {
    const f = Math.max(0, Math.trunc(num(curFrame, 0)));
    const s = Math.max(1, Math.min(4, Math.trunc(num(span, 2))));
    const all = list(card, { versionId }).filter(n => n.strokes.length > 0);
    const prev = [], next = [];
    for (const n of all) {
      const nf = Math.trunc(num(n.frame, 0));
      const endF = (n.outFrame !== null && n.outFrame !== undefined && n.outFrame > nf) ? Math.trunc(n.outFrame) : nf;
      if (f >= nf && f <= endF) continue;
      if (endF < f && (f - endF) <= s) {
        prev.push({ note: n, dist: f - endF });
      } else if (nf > f && (nf - f) <= s) {
        next.push({ note: n, dist: nf - f });
      }
    }
    return { prev, next };
  }

  function flush(card) {
    if (!isObj(card) || !flushCards.has(card)) return;
    const notes = Array.isArray(card.takeNotes) ? card.takeNotes : [];
    commit(card, notes, 'flush', null);
  }

  function scheduleCommit(card, notes, action, note) {
    card.takeNotes = notes;
    flushCards.add(card);
    const prevTimer = flushTimers.get(card);
    if (prevTimer) clearTimeout(prevTimer);
    const timer = setTimeout(() => {
      const latest = Array.isArray(card.takeNotes) ? card.takeNotes : [];
      flushTimers.delete(card);
      flushCards.delete(card);
      commit(card, latest, action, note);
    }, 350);
    flushTimers.set(card, timer);
    try { global.DW_RUNTIME?.emit?.('notes:changed', { card, action, note, notes }); } catch (_) {}
  }

  try {
    global.addEventListener?.('beforeunload', () => {
      for (const c of [...flushCards]) flush(c);
    });
  } catch (_) {}

  function addFrameStroke(card, { frame, outFrame = null, fps = 24, versionId = null, category = 'acting', stroke, noteId = null }) {
    if (!isObj(card) || !isObj(stroke)) return null;
    const fRate = rate(fps);
    const f = Math.max(0, Math.trunc(num(frame, 0)));
    const endF = (outFrame !== null && outFrame !== undefined && Math.trunc(num(outFrame, -1)) > f)
      ? Math.trunc(num(outFrame)) : null;
    const notes = source(card).slice();
    let idx = -1;
    if (valid(noteId)) {
      idx = notes.findIndex(n => isObj(n) && normalize(n, fRate).id === noteId);
    }
    if (idx < 0) {
      idx = notes.findIndex(n => {
        if (!isObj(n)) return false;
        const nn = normalize(n, fRate);
        const sameVer = !valid(versionId) || !valid(nn.versionId) || nn.versionId === versionId;
        return sameVer && nn.frame === f && (nn.outFrame ?? null) === endF;
      });
    }
    const now = Date.now();
    let saved;
    if (idx >= 0) {
      const old = normalize(notes[idx], fRate);
      saved = {
        ...notes[idx],
        ...old,
        strokes: [...old.strokes, stroke],
        updatedAt: now
      };
      notes[idx] = saved;
    } else {
      const tSec = f / fRate;
      const outSec = endF !== null ? (endF / fRate) : null;
      saved = normalize({
        id: valid(noteId) ? noteId : uid(),
        schema: 2,
        time: tSec,
        frame: f,
        outTime: outSec,
        outFrame: endF,
        fps: fRate,
        category: category || 'acting',
        status: 'open',
        text: '',
        strokes: [stroke],
        versionId: versionId ?? null,
        at: now,
        updatedAt: now
      }, fRate);
      notes.push(saved);
    }
    scheduleCommit(card, notes, idx >= 0 ? 'update' : 'create', saved);
    return saved;
  }

  function undoFrameStroke(card, curFrame, fps = 24, versionId = null, noteId = null) {
    if (!isObj(card)) return false;
    const fRate = rate(fps);
    const f = Math.max(0, Math.trunc(num(curFrame, 0)));
    const notes = source(card).slice();
    let idx = -1;
    if (valid(noteId)) {
      idx = notes.findIndex(n => isObj(n) && normalize(n, fRate).id === noteId);
    }
    if (idx < 0) {
      for (let i = notes.length - 1; i >= 0; i--) {
        if (!isObj(notes[i])) continue;
        const nn = normalize(notes[i], fRate);
        const sameVer = !valid(versionId) || !valid(nn.versionId) || nn.versionId === versionId;
        const endF = (nn.outFrame !== null && nn.outFrame !== undefined && nn.outFrame > nn.frame) ? nn.outFrame : nn.frame;
        if (sameVer && f >= nn.frame && f <= endF && nn.strokes.length > 0) { idx = i; break; }
      }
    }
    if (idx < 0) return false;
    const target = normalize(notes[idx], fRate);
    if (!target.strokes.length) return false;
    const removedStroke = target.strokes[target.strokes.length - 1];
    const nextStrokes = target.strokes.slice(0, -1);
    if (!nextStrokes.length && !target.text.trim() && !target.drawOver) {
      notes.splice(idx, 1);
      scheduleCommit(card, notes, 'remove', target);
    } else {
      const updated = { ...notes[idx], ...target, strokes: nextStrokes, updatedAt: Date.now() };
      notes[idx] = updated;
      scheduleCommit(card, notes, 'update', updated);
    }
    return {
      ok: true,
      noteId: target.id,
      frame: target.frame,
      outFrame: target.outFrame ?? null,
      category: target.category,
      versionId: target.versionId ?? null,
      stroke: structuredClone(removedStroke)
    };
  }

  function clearFrameStrokes(card, curFrame, fps = 24, versionId = null, noteId = null) {
    if (!isObj(card)) return false;
    const fRate = rate(fps);
    const f = Math.max(0, Math.trunc(num(curFrame, 0)));
    const notes = source(card).slice();
    const removed = [];
    for (let i = notes.length - 1; i >= 0; i--) {
      if (!isObj(notes[i])) continue;
      const nn = normalize(notes[i], fRate);
      if (valid(noteId) && nn.id !== noteId) continue;
      const sameVer = !valid(versionId) || !valid(nn.versionId) || nn.versionId === versionId;
      const endF = (nn.outFrame !== null && nn.outFrame !== undefined && nn.outFrame > nn.frame) ? nn.outFrame : nn.frame;
      if (!valid(noteId) && !(sameVer && f >= nn.frame && f <= endF)) continue;
      if (!nn.strokes.length && !nn.drawOver) continue;
      removed.push({
        noteId: nn.id,
        frame: nn.frame,
        outFrame: nn.outFrame ?? null,
        category: nn.category,
        versionId: nn.versionId ?? null,
        strokes: structuredClone(nn.strokes),
        drawOver: nn.drawOver || null
      });
      if (!nn.text.trim()) {
        notes.splice(i, 1);
      } else {
        const updated = { ...notes[i], ...nn, strokes: [], updatedAt: Date.now() };
        delete updated.drawOver;
        notes[i] = updated;
      }
    }
    if (removed.length) {
      scheduleCommit(card, notes, 'clear', null);
      return { ok: true, items: removed.reverse() };
    }
    return false;
  }

  function restoreFrameStrokes(card, items, fps = 24) {
    if (!isObj(card) || !Array.isArray(items) || !items.length) return false;
    const fRate = rate(fps);
    const notes = source(card).slice();
    const now = Date.now();
    let changed = false;
    for (const item of items) {
      if (!isObj(item)) continue;
      const restoredStrokes = Array.isArray(item.strokes) ? structuredClone(item.strokes) : [];
      if (!restoredStrokes.length && !item.drawOver) continue;
      const idx = valid(item.noteId)
        ? notes.findIndex(n => isObj(n) && normalize(n, fRate).id === item.noteId)
        : -1;
      if (idx >= 0) {
        const old = normalize(notes[idx], fRate);
        const updated = {
          ...notes[idx],
          ...old,
          strokes: [...old.strokes, ...restoredStrokes],
          updatedAt: now
        };
        if (item.drawOver && !updated.drawOver) updated.drawOver = item.drawOver;
        notes[idx] = updated;
      } else {
        const f = Math.max(0, Math.trunc(num(item.frame, 0)));
        const endF = (item.outFrame !== null && item.outFrame !== undefined && Math.trunc(num(item.outFrame, -1)) > f)
          ? Math.trunc(num(item.outFrame)) : null;
        const created = normalize({
          id: valid(item.noteId) ? item.noteId : uid(),
          schema: 2,
          time: f / fRate,
          frame: f,
          outTime: endF !== null ? (endF / fRate) : null,
          outFrame: endF,
          fps: fRate,
          category: item.category || 'acting',
          status: 'open',
          text: '',
          strokes: restoredStrokes,
          drawOver: item.drawOver || undefined,
          versionId: item.versionId ?? null,
          at: now,
          updatedAt: now
        }, fRate);
        notes.push(created);
      }
      changed = true;
    }
    if (changed) scheduleCommit(card, notes, 'restore', null);
    return changed;
  }

  function upsert(card, patch) {
    if (!isObj(card) || !isObj(patch)) return null;
    const notes = source(card).slice();
    const i = valid(patch.id) ? notes.findIndex(n => isObj(n) && normalize(n).id === patch.id) : -1;
    const old = i < 0 ? {} : notes[i];
    const changes = Object.fromEntries(Object.entries(patch).filter(([, v]) => v !== undefined));
    const now = Date.now();
    const merged = { ...old, ...changes, at: old.at ?? changes.at ?? now, updatedAt: now };
    const fps = rate(merged.fps ?? card.fps);
    for (const [t, f] of [['time', 'frame'], ['outTime', 'outFrame']]) {
      if (Object.hasOwn(changes, t) && !Object.hasOwn(changes, f)) delete merged[f];
      else if (Object.hasOwn(changes, f) && !Object.hasOwn(changes, t)) delete merged[t];
      else if ('fps' in changes && !(f in changes) && valid(merged[t])) delete merged[f];
    }
    if (!valid(merged.id)) merged.id = valid(merged.key) ? merged.key : uid();
    const saved = normalize(merged, fps);
    if (i < 0) notes.push(saved); else notes[i] = saved;
    commit(card, notes, i < 0 ? 'create' : 'update', saved);
    return saved;
  }

  function remove(card, noteId) {
    if (!valid(noteId)) return false;
    const notes = source(card).slice();
    const i = notes.findIndex(n => isObj(n) && normalize(n).id === noteId);
    if (i < 0) return false;
    const [removed] = notes.splice(i, 1);
    commit(card, notes, 'remove', normalize(removed, card.fps));
    return true;
  }

  function toggleStatus(card, noteId) {
    const n = list(card).find(v => v.id === noteId);
    return n ? upsert(card, { id: n.id, status: n.status === 'open' ? 'resolved' : 'open' }) : null;
  }

  const validRect = r => r && [r.x, r.y, r.w, r.h].every(Number.isFinite) && r.w > 0 && r.h > 0;

  function renderStrokes(ctx, strokes, rect, opts = null) {
    if (!ctx || !validRect(rect) || !Array.isArray(strokes)) return;
    const { x, y, w, h } = rect;
    const tint = opts && typeof opts.tintColor === 'string' ? opts.tintColor : null;
    const alpha = opts && Number.isFinite(opts.alpha) ? opts.alpha : 1;
    ctx.save();
    try {
      ctx.globalAlpha *= alpha;
      ctx.beginPath(); ctx.rect(x, y, w, h); ctx.clip();
      ctx.lineCap = ctx.lineJoin = 'round';
      for (const s of strokes) {
        const rawPts = Array.isArray(s?.pts) ? s.pts : (Array.isArray(s?.points) ? s.points : null);
        if (!rawPts) continue;
        const pts = rawPts.map(p => Array.isArray(p) ? p : (p && typeof p === 'object' ? [p.x, p.y] : null))
          .filter(p => Array.isArray(p) && Number.isFinite(p[0]) && Number.isFinite(p[1]))
          .map(p => [x + p[0] * w, y + p[1] * h]);
        if (!pts.length || (s.tool !== 'pen' && pts.length < 2)) continue;
        const [a, b] = pts[0], [c, d] = pts[1] || pts[0];
        ctx.strokeStyle = tint || (typeof s.color === 'string' ? s.color : '#f43f5e');
        ctx.fillStyle = ctx.strokeStyle;
        ctx.lineWidth = Math.max(0.5, num(s.width ?? s.size, 3));
        ctx.beginPath();
        if (s.tool === 'rect') ctx.strokeRect(a, b, c - a, d - b);
        else if (s.tool === 'arrow') {
          const angle = Math.atan2(d - b, c - a);
          const len = Math.min(Math.hypot(c - a, d - b), Math.max(12, ctx.lineWidth * 4));
          ctx.moveTo(a, b); ctx.lineTo(c, d); ctx.stroke();
          ctx.beginPath(); ctx.moveTo(c, d);
          for (const delta of [-0.48, 0.48])
            ctx.lineTo(c - len * Math.cos(angle + delta), d - len * Math.sin(angle + delta));
          ctx.closePath(); ctx.fill();
        } else if (s.tool === 'pen') {
          if (pts.length === 1) { ctx.arc(a, b, ctx.lineWidth / 2, 0, Math.PI * 2); ctx.fill(); continue; }
          ctx.moveTo(a, b);
          for (let i = 1; i < pts.length - 1; i++) {
            const [u, v] = pts[i], [m, n] = pts[i + 1];
            ctx.quadraticCurveTo(u, v, (u + m) / 2, (v + n) / 2);
          }
          ctx.lineTo(...pts.at(-1)); ctx.stroke();
        }
      }
    } finally { ctx.restore(); }
  }

  async function renderDrawOverImage(ctx, dataUrl, rect) {
    if (!ctx || !validRect(rect) || typeof dataUrl !== 'string' || !/^data:image\//i.test(dataUrl)) return false;
    let task = imageCache.get(dataUrl);
    if (!task) {
      task = new Promise((resolve, reject) => {
        const img = new Image();
        img.onload = () => resolve(img);
        img.onerror = reject;
        img.src = dataUrl;
      });
      if (imageCache.size >= 24) imageCache.delete(imageCache.keys().next().value);
      imageCache.set(dataUrl, task);
    }
    try {
      const img = await task;
      ctx.drawImage(img, rect.x, rect.y, rect.w, rect.h);
      return true;
    } catch { imageCache.delete(dataUrl); return false; }
  }

  function exportMarkdown(card, notes, meta = {}) {
    const fps = rate(meta.fps ?? card?.fps);
    const arr = (Array.isArray(notes) ? notes : list(card)).filter(isObj)
      .map(n => normalize(n, fps)).sort((a, b) => a.time - b.time);
    const escape = v => String(v ?? '').replace(/([\\`*_{}[\]()#+!|<>])/g, '\\$1').replace(/[\r\n]+/g, ' ');
    const title = escape(meta.title || card?.title || card?.name || card?.fileName || '未命名影片');
    const pad = n => String(n).padStart(2, '0');
    const tc = (frame, f) => {
      const base = Math.max(1, Math.round(f)), sec = Math.floor(frame / base);
      return [Math.floor(sec / 3600), Math.floor(sec / 60) % 60, sec % 60, frame % base].map(pad).join(':');
    };
    const done = arr.filter(n => n.status === 'resolved').length;
    const lines = [`# ${title} · ${study(card) ? '拉片学习笔记' : '拉片批注'}`, '',
      `> 帧率：${fps} FPS　｜　批注：${arr.length} 条　｜　已解决：${done} 条`, '', '---', ''];
    arr.forEach((n, i) => {
      const cat = getCategory(n.category)?.label || '未分类';
      let stamp = `${tc(n.frame, n.fps)} · 第 ${n.frame} 帧`;
      if (n.outTime > n.time) stamp += ` → ${tc(n.outFrame, n.fps)} · 第 ${n.outFrame} 帧`;
      lines.push(`## ${i + 1}. ${cat} · \`${stamp}\``, '',
        `**状态：** ${n.status === 'resolved' ? '✅ 已解决' : '🟠 待处理'}　｜　**帧率：** ${n.fps} FPS`, '');
      if (valid(n.versionId)) lines.push(`**版本：** ${escape(n.versionId)}`, '');
      lines.push(...(n.text.trim() || '（无文字批注）').split(/\r?\n/).map(s => `> ${escape(s)}`), '');
      if (n.strokes.length || n.drawOver) lines.push(`*含画面标注${n.strokes.length ? `：${n.strokes.length} 笔` : '（旧版图片）'}*`, '');
    });
    lines.push('---', '', '## 统计汇总', '', '| 分类 | 总数 | 待处理 | 已解决 |', '|:---|---:|---:|---:|');
    for (const c of [...CATEGORIES, { id: null, label: '未分类' }]) {
      const group = arr.filter(n => c.id ? n.category === c.id : !getCategory(n.category));
      const resolved = group.filter(n => n.status === 'resolved').length;
      if (group.length) lines.push(`| ${c.label} | ${group.length} | ${group.length - resolved} | ${resolved} |`);
    }
    lines.push(`| **合计** | **${arr.length}** | **${arr.length - done}** | **${done}** |`, '');
    return lines.join('\n');
  }

  global.DW_REVIEW_NOTES = Object.freeze({
    CATEGORIES, getCategory, normalize, list, activeAt, onionFrames,
    upsert, remove, toggleStatus, addFrameStroke, undoFrameStroke, clearFrameStrokes, restoreFrameStrokes, flush,
    listStudyLibrary, saveStudyItem, removeStudyItem, renderStrokes, renderDrawOverImage, exportMarkdown
  });
})(window);

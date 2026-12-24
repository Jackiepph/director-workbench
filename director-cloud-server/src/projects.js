/*
 * 导演工作台 · Director Workbench (DWB)
 * Copyright (c) 2026 二次元bug
 * Repository: https://github.com/Jackiepph/director-workbench
 * License: PolyForm-Noncommercial-1.0.0 (Non-Commercial Open Source)
 */
'use strict';
const { isDeepStrictEqual: equal } = require('node:util');
const { validHash } = require('./blobs');
const { check, object, fail } = require('./http');
const stages = ['00','01','02','03','04','05','06','07','08'];
const stageKey = k => typeof k === 'string' && /^\d{2}$/.test(k);
const stageOf = file => /^(\d{2})(?:[_/]|$)/.exec(file)?.[1] || '00';
const readable = (user, permissions, id) => user.role === 'admin' ||
  Object.values(permissions.get(user.id)?.[id] || {}).some(p => p.access !== 'none');
function validateFiles(files) {
  check(Array.isArray(files));
  const names = new Set();
  for (const f of files) {
    const rel = f?.relPath ?? f?.path;
    check(typeof rel === 'string' && rel.split('/').every(s => s && s !== '.' && s !== '..' && !/[\\:\0]/.test(s)) &&
      validHash(f.sha256) && Number.isSafeInteger(f.size) && f.size >= 0 && !names.has(rel.toLowerCase()), 'INVALID_FILE');
    names.add(rel.toLowerCase());
  }
}
// A whole manifest is replaced. Derive changed stages as well as checking the caller's declaration.
function changes(old, next) {
  const changed = new Set();
  function compare(rows, previous, key, stage) {
    const before = new Map(previous.map(row => [key(row), row]));
    for (const row of rows) {
      const id = key(row), prev = before.get(id);
      if (!equal(prev, row)) {
        changed.add(stage(row));
        if (prev) changed.add(stage(prev));
      }
      before.delete(id);
    }
    for (const row of before.values()) changed.add(stage(row));
  }
  compare(next.files, old?.files || [], f => f.relPath ?? f.path, f => stageOf(f.relPath ?? f.path));
  const cardsByStage = cards => {
    const result = new Map();
    for (const card of cards || []) {
      const stage = card.stage || '00';
      if (!result.has(stage)) result.set(stage, []);
      result.get(stage).push(card);
    }
    return result;
  };
  const before = cardsByStage(old?.snapshot.cards), after = cardsByStage(next.snapshot.cards);
  for (const stage of new Set([...before.keys(), ...after.keys()])) {
    if (!equal(before.get(stage), after.get(stage))) changed.add(stage);
  }
  const groups = next.snapshot.groups || {}, prev = old?.snapshot.groups || {};
  for (const k of new Set([...Object.keys(groups), ...Object.keys(prev)])) {
    if (equal(groups[k], prev[k])) continue;
    if (k === 'playback' && object(groups[k] || {}) && object(prev[k] || {})) {
      for (const stage of new Set([...Object.keys(groups[k] || {}), ...Object.keys(prev[k] || {})])) {
        if (!equal(groups[k]?.[stage], prev[k]?.[stage])) changed.add(stageKey(stage) ? stage : '00');
      }
    } else changed.add(k === 'shotlist' ? '03' : stageOf(k));
  }
  if (old) {
    const rest = ({ cards, groups, rev, at, ...fields }) => fields;
    if (!equal(old.meta, next.meta) || old.name !== next.name || !equal(rest(old.snapshot), rest(next.snapshot))) changed.add('00');
  }
  return changed;
}
function projectRoute({ store, ws, method, segments, user, data }) {
  const projects = store.table('projects'), perms = store.table('permissions');
  const [, , id, action] = segments;
  if (method === 'GET' && !id) {
    return { projects: [...projects.values()].filter(p => readable(user, perms, p.projectId)).map(
      ({ projectId, name, rev, updatedAt, updatedBy, fileCount, totalBytes }) =>
        ({ projectId, name, rev, updatedAt, updatedBy, fileCount, totalBytes })) };
  }
  if (segments.length !== 4 || action !== 'manifest') fail(404, 'NOT_FOUND');
  const old = projects.get(id);
  if (method === 'GET') {
    if (!readable(user, perms, id)) fail(403, 'FORBIDDEN');
    if (!old) fail(404, 'PROJECT_NOT_FOUND');
    return { project: old };
  }
  if (method !== 'PUT') fail(404, 'NOT_FOUND');
  const { baseRev, name = id, meta = {}, snapshot = {}, files = [], touchedStages } = data;
  check(typeof name === 'string' && object(meta) && object(snapshot) && (baseRev == null || Number.isSafeInteger(baseRev)));
  check(snapshot.cards == null || (Array.isArray(snapshot.cards) && snapshot.cards.every(c => object(c) && (!c.stage || stageKey(c.stage)))));
  check(touchedStages === undefined || (Array.isArray(touchedStages) && touchedStages.every(stageKey)));
  validateFiles(files);
  const updatedAt = Date.now(), rev = (old?.rev || 0) + 1;
  const project = { projectId: id, name, meta, snapshot, files, updatedAt, rev, updatedBy: user.id,
    fileCount: files.length, totalBytes: files.reduce((n, f) => n + f.size, 0) };
  if (user.role !== 'admin') {
    const rules = perms.get(user.id)?.[id] || {};
    const required = new Set([...(touchedStages || stages), ...changes(old, project)]);
    if (!required.size && !Object.values(rules).some(p => p.access === 'edit')) fail(403, 'FORBIDDEN_STAGE', { stage: '00' });
    for (const stage of required) {
      if (rules[stage]?.access !== 'edit') fail(403, 'FORBIDDEN_STAGE', { stage });
    }
    const approvalKey = c => JSON.stringify([c.stage || '00', c.board, c.id]);
    const approved = new Set((old?.snapshot.cards || []).filter(c => c.card?.status === 'approved').map(approvalKey));
    for (const c of snapshot.cards || []) {
      const stage = c.stage || '00';
      if (c.card?.status === 'approved' && !approved.has(approvalKey(c)) && !rules[stage]?.canApprove)
        fail(403, 'FORBIDDEN_STAGE', { stage });
    }
  }
  if (baseRev != null && old && old.rev !== baseRev) fail(409, 'REV_CONFLICT', { currentRev: old.rev });
  store.commit(['projects', id, project], ['revisions', JSON.stringify([id, rev]), project]);
  ws.emit({ type: 'project:updated', projectId: id, rev, updatedAt }, u => readable(u, perms, id));
  return { rev, updatedAt };
}
module.exports = { projectRoute, stageKey };

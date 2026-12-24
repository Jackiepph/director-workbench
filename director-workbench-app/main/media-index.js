/*
 * 导演工作台 · Director Workbench (DWB)
 * Copyright (c) 2026 二次元bug
 * Repository: https://github.com/Jackiepph/director-workbench
 * License: PolyForm-Noncommercial-1.0.0 (Non-Commercial Open Source)
 */
'use strict';
const fs = require('node:fs/promises');
const path = require('node:path');

async function mapLimit(items, limit, work) {
  let next = 0;
  const results = new Array(items.length);
  async function worker() {
    while (next < items.length) {
      const i = next++;
      results[i] = await work(items[i], i);
    }
  }
  await Promise.all(Array.from({length: Math.min(limit, items.length)}, worker));
  return results;
}

// Share in-flight builds and start the TTL when the result becomes available.
function shortCache(limit, ttl = 5000) {
  const entries = new Map();
  return (key, build) => {
    const old = entries.get(key);
    if (old && old.until > Date.now()) return old.promise;
    entries.delete(key);
    if (entries.size >= limit) entries.delete(entries.keys().next().value);
    const entry = { until: Infinity };
    entry.promise = Promise.resolve().then(build).then(value => {
      entry.until = Date.now() + ttl;
      return value;
    }, err => {
      if (entries.get(key) === entry) entries.delete(key);
      throw err;
    });
    entries.set(key, entry);
    return entry.promise;
  };
}

async function* walkFiles(roots, { maxDepth = Infinity, skipHidden = false } = {}) {
  async function* walk(dir, depth) {
    const entries = await fs.readdir(dir, {withFileTypes: true}).catch(() => []);
    for (const entry of entries) {
      if (skipHidden && entry.name.startsWith('.')) continue;
      const full = path.join(dir, entry.name);
      if (entry.isFile()) yield { name: entry.name, path: full };
      else if (entry.isDirectory() && depth < maxDepth) yield* walk(full, depth + 1);
    }
  }
  for (const root of roots) yield* walk(root, 0);
}

// The legacy matcher uses strict time windows and breaks ties in traversal order.
// A range minimum returns the earliest traversal ordinal within each window.
function timeIndex(files, allFiles) {
  const sorted = files.slice().sort((a,b) => a.mtime-b.mtime);
  const n = sorted.length, tree = new Array(n * 2);
  for (let i = 0; i < n; i++) tree[n+i] = sorted[i].order;
  for (let i = n-1; i > 0; i--) tree[i] = Math.min(tree[2*i],tree[2*i+1]);
  function bound(value, afterEqual) {
    let lo = 0, hi = n;
    while (lo < hi) {
      const mid = (lo+hi) >>> 1;
      if (sorted[mid].mtime < value || (afterEqual && sorted[mid].mtime === value)) lo = mid+1;
      else hi = mid;
    }
    return lo;
  }
  return (at, radius) => {
    let l = n + bound(at-radius,true), r = n + bound(at+radius,false), best = Infinity;
    while (l < r) {
      if (l % 2) best = Math.min(best,tree[l++]);
      if (r % 2) best = Math.min(best,tree[--r]);
      l = Math.floor(l/2); r = Math.floor(r/2);
    }
    return allFiles[best];
  };
}

async function historyIndex(roots) {
  const paths = new Map();
  for await (const file of walkFiles(roots, {maxDepth: 4, skipHidden: true})) {
    if (/\.(png|jpe?g|webp|gif|mp4|webm|mov|wav|mp3)$/i.test(file.name)) paths.set(file.path,file);
  }
  const rows = await mapLimit([...paths.values()], 16, async file => {
    const stat = await fs.stat(file.path).catch(() => null);
    return stat && {...file, mtime: stat.mtimeMs};
  });
  const files = rows.filter(Boolean), byName = new Map();
  files.forEach((file, order) => {
    file.order = order;
    const name = file.name.toLowerCase();
    if (!byName.has(name)) byName.set(name, []);
    byName.get(name).push(file);
  });

  // Hints contain arbitrary substrings of up to 18 characters. Build a posting
  // map once per requested length, shared across both single-row and batch IPC.
  const lengths = new Map();
  function matches(token) {
    if (!token) return [];
    if (!lengths.has(token.length)) {
      const postings = new Map();
      for (const [name, duplicates] of byName) {
        const seen = new Set();
        for (let i = 0; i+token.length <= name.length; i++) {
          const part = name.slice(i,i+token.length);
          if (seen.has(part)) continue;
          seen.add(part);
          if (!postings.has(part)) postings.set(part, []);
          postings.get(part).push(duplicates);
        }
      }
      lengths.set(token.length, postings);
    }
    return lengths.get(token.length).get(token) || [];
  }
  // Reuse scored candidate sets across rows. Common titles and repeated file
  // names then cost a map lookup too, even when every file shares the title.
  const selections = new Map();
  function selection(tokens) {
    const key = JSON.stringify(tokens);
    if (selections.has(key)) return selections.get(key);
    let candidates = files;
    if (tokens.length) {
      const lists = tokens.map(matches);
      const smallest = lists.reduce((a,b) => a.length <= b.length ? a : b);
      if (!smallest.length) return null;
      candidates = [];
      for (const group of smallest) {
        const name = group[0].name.toLowerCase();
        if (tokens.every(t => name.includes(t))) for (const file of group) candidates.push(file);
      }
    }
    const first = candidates.reduce((a,b) => !a || b.order < a.order ? b : a, null);
    let byTime;
    const result = first && {first, near(at,radius) {
      byTime ||= timeIndex(candidates,files);
      return byTime(at,radius);
    }};
    if (selections.size >= 256) selections.delete(selections.keys().next().value);
    selections.set(key,result);
    return result;
  }
  return {selection};
}

function matchHistory(index, hint, tried) {
  const id = String(hint.id || hint.mid || hint.taskId || hint.jobId || '').trim();
  const title = String(hint.title || hint.name || hint.prompt || '').trim();
  const at = Number(hint.createdAt || hint.ts) || 0;

  const tokens = [[id.replace(/^gh_/, '').slice(0,18).toLowerCase(),80],
    [id.toLowerCase().slice(0,12),40], [title.slice(0,24).replace(/[\\/:*?"<>|]/g,'_').toLowerCase().slice(0,12),30]];
  const terms = tokens.filter(([token]) => token);
  let best, score = 0;
  function consider(file, weight) {
    if (!file) return;
    const delta = Math.abs(file.mtime-at);
    if (at) {
      weight += delta < 120000 ? 50 : delta < 600000 ? 20 : delta < 3600000 ? 5 : 0;
      if (!id && !title && delta < 180000) weight += 25;
    }
    if (weight > score || (weight === score && best && file.order < best.order)) {
      score = weight; best = file;
    }
  }
  // Weights are positive, so the best row occurs in one of the eight
  // intersections of the three substring predicates. Include the time-only set.
  for (let mask = 0; mask < (1 << terms.length); mask++) {
    const termsInSet = terms.filter((_,i) => mask & (1 << i));
    const weight = termsInSet.reduce((sum,t) => sum+t[1],0);
    if (!weight && !at) continue;
    const candidates = index.selection([...new Set(termsInSet.map(t => t[0]))].sort());
    if (!candidates) continue;
    consider(candidates.first,weight);
    if (at) for (const radius of [120000,180000,600000,3600000]) consider(candidates.near(at,radius),weight);
  }
  if (score < 20) return {ok:false,reason:'no-match',tried};
  return {ok:true,localAbsPath:best.path,localPath:best.path,previewUrl:'file:///'+path.resolve(best.path).replace(/\\/g,'/'),score,name:best.name};
}

module.exports = { mapLimit, shortCache, walkFiles, historyIndex, matchHistory };

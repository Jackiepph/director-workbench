/*
 * 导演工作台 · Director Workbench (DWB)
 * Copyright (c) 2026 二次元bug
 * Repository: https://github.com/Jackiepph/director-workbench
 * License: PolyForm-Noncommercial-1.0.0 (Non-Commercial Open Source)
 */
/* renderer/core/dw-final-stage.js | DWB · 07 成片 */
(function (W, D) {
  'use strict';

  if (W.DW_FINAL_STAGE?.installed) return;

  const state = {
    subTab: 'masters', tlSource: 'master', activeMasterId: '',
    layout: 'grid', assemblyIndex: 0, project: null, studies: [],
    studyToken: 0, installed: false, hooked: false
  };
  const original = {};
  const urls = new Set();
  const VIDEO_EXT = /\.(mp4|mov|webm|m4v|mkv|avi|mpg|mpeg|ogv|wmv|flv|ts|m2ts|3gp)(?:[?#]|$)/i;
  const VALID_URL = /^(?:blob:|data:image\/|https?:|file:|dwmedia:|app:|\.?\/)/i;
  const vidThumbCache = new Map();
  const vidThumbPending = new Map();
  const $ = (s, root = D) => root.querySelector(s);
  const str = v => String(v ?? '');
  const html = v => str(v).replace(/[&<>"']/g, x => ({
    '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
  })[x]);
  const project = () => typeof curProject === 'function' ? curProject() : null;
  const session = () => typeof S !== 'undefined' ? S : W.S;
  const cards = () => typeof CARDS !== 'undefined' ? CARDS : W.CARDS || {};
  const boards = () => typeof BOARDS !== 'undefined' ? BOARDS : W.BOARDS || {};
  const card = id => cards()?.[id];
  const title = c => c?.title || c?.name || c?.label || c?.filename || '未命名影片';
  const notify = (m, t = 'info') => {
    if (typeof toast === 'function') toast(m, t);
    else console.info('[DW_FINAL_STAGE]', m);
  };
  const fail = e => {
    console.error('[DW_FINAL_STAGE]', e);
    notify(e?.message || '操作未完成，请稍后重试', 'error');
  };
  const redraw = () => { if (typeof render === 'function') render(); };
  function save() {
    if (typeof scheduleSave === 'function') scheduleSave();
    else if (typeof saveSoon === 'function') saveSoon();
    else if (typeof W.save === 'function') W.save();
    else W.DW_RUNTIME?.emit?.('project:dirty', project());
  }
  function resetHead() {
    const tl = typeof TL !== 'undefined' ? TL : W.TL;
    if (tl) tl.t = 0;
  }
  function sync(P) {
    if (state.project === P) return;
    Object.assign(state, { project: P, activeMasterId: '', assemblyIndex: 0,
      subTab: 'masters', tlSource: 'master', layout: 'grid', studies: [] });
    state.studyToken++;
  }
  function idsFor(key) {
    const groups = boards()?.[key]?.groups;
    const ids = new Set();
    for (const g of Array.isArray(groups) ? groups : [])
      for (const id of Array.isArray(g?.order) ? g.order : [])
        if (id != null && card(id)) ids.add(str(id));
    return [...ids];
  }
  function libraries(P) {
    const six = idsFor(P?.boards?.['06']), seven = idsFor(P?.boards?.['07']);
    const approved = six.filter(id => card(id).status === 'approved');
    const shots = [...new Set([
      ...six.filter(id => card(id).status === 'approved' || card(id).pinnedTo07 === true),
      ...seven.filter(id => card(id).finalKind === 'approved_shot')
    ])];
    const masters = seven.filter(id => card(id).finalKind !== 'approved_shot');
    if (!masters.includes(state.activeMasterId))
      state.activeMasterId = masters.find(id => card(id).finalMaster) || masters[0] || '';
    return { masters, shots, approved };
  }
  function assembly(P) {
    const seen = new Set();
    return (Array.isArray(P?._finalAssembly) ? P._finalAssembly : []).filter(x => {
      if (!x || x.id == null || seen.has(str(x.id))) return false;
      seen.add(str(x.id)); return true;
    });
  }
  function video(c) {
    try { return W.DW_REVIEW_STUDIO?.resolveVideoInfo?.(c) || {}; }
    catch (_) { return {}; }
  }
  function versions(c) {
    const a = c?.versions || c?.videoVersions || c?.mediaVersions;
    return Array.isArray(a) ? a : [];
  }
  const vid = v => str(v?.id ?? v?.versionId ?? v?.vid);
  function versionId(c) {
    const info = video(c), list = versions(c);
    const v = list.find(x => x?.active || x?.current) ||
      list[c?.versionIndex ?? c?.activeVersionIndex] || list.at(-1);
    return str(info.versionId ?? info.version?.id ?? c?.activeVersionId ??
      c?.currentVersionId ?? c?.versionId ?? (vid(v) || info.src || info.url ||
      info.path || c?.videoUrl || c?.video || c?.src || ''));
  }
  function locked(entry) {
    const c = card(entry.id);
    if (!c) return null;
    const id = str(entry.versionId);
    if (id === versionId(c)) return c;
    const v = versions(c).find(x => vid(x) === id);
    if (!v || !id) return null;
    const clone = { ...c, ...v, id: c.id ?? entry.id, activeVersionId: id,
      currentVersionId: id, versionId: id, versionIndex: 0, activeVersionIndex: 0 };
    for (const k of ['versions', 'videoVersions', 'mediaVersions'])
      if (Array.isArray(c[k])) clone[k] = [{ ...v, active: true, current: true }];
    const src = v.videoUrl || v.video || v.src || v.url || v.path;
    if (src) for (const k of ['videoUrl', 'video', 'src', 'url', 'path'])
      if (typeof c[k] === 'string') clone[k] = src;
    return clone;
  }
  function commit(P, list) {
    P._finalAssembly = list;
    state.assemblyIndex = Math.max(0, Math.min(state.assemblyIndex, list.length - 1));
    resetHead(); save(); redraw();
  }
  function loadAll(P) {
    const list = assembly(P), found = new Set(list.map(x => str(x.id)));
    for (const id of libraries(P).approved)
      if (!found.has(id)) list.push({ id, versionId: versionId(card(id)) });
    commit(P, list);
  }
  function timelineCards(P) {
    const lib = libraries(P);
    if (state.tlSource === 'master')
      return state.activeMasterId ? [{ id: state.activeMasterId, c: card(state.activeMasterId) }] : [];
    return assembly(P).map(x => ({ id: str(x.id), c: locked(x) })).filter(x => x.c);
  }
  function makeClips(P, key) {
    const rows = timelineCards(P);
    let total = 0;
    const clips = rows.map(({ id, c }, index) => {
      let dur = Number(c.dur ?? c.duration ?? 0);
      try { if (typeof effDur === 'function') dur = Number(effDur(c)); } catch (_) {}
      if (!Number.isFinite(dur) || dur <= 0) dur = 3;
      const start = total;
      total += dur;
      return { id: c.id ?? id, c, start, dur, ph: false, g: 'g1', gi: 0, index };
    });
    return { clips, total };
  }
  const btn = (a, text, id = '', cls = '', disabled = false, titleAttr = '') =>
    `<button type="button" class="${cls || 'btn sm'}" data-dwf="${a}" data-id="${html(id)}"${titleAttr ? ` title="${html(titleAttr)}"` : ''}${disabled ? ' disabled' : ''}>${text}</button>`;
  const segBtn = (a, text, id, active = false) =>
    `<button type="button" class="${active ? 'on' : ''}" data-dwf="${a}" data-id="${html(id)}" aria-pressed="${active}">${text}</button>`;
  const pill = (t, titleAttr = '') => `<span class="pill"${titleAttr ? ` title="${html(titleAttr)}"` : ''}>${html(t)}</span>`;
  const empty = t => `<div class="dwf-empty">${html(t)}</div>`;
  const layoutSeg = gridMode => `<span class="seg dwf-lay" role="group" aria-label="布局">${segBtn('layout', '网格', 'grid', gridMode)}${segBtn('layout', '时间轴', 'timeline', !gridMode)}</span>`;
  function gridBar(P, lib) {
    const tab = state.subTab, list = assembly(P);
    const tabs = `<span class="seg" role="group" aria-label="成片分类">${segBtn('tab', `整片母版 ${lib.masters.length}`, 'masters', tab === 'masters')}${segBtn('tab', `已通过单镜池 ${lib.shots.length}`, 'shots', tab === 'shots')}${segBtn('tab', '拉片学习库', 'study', tab === 'study')}</span>`;
    let ctx = '';
    if (tab === 'masters') {
      ctx = btn('upload', '+ 导入整片', '', 'btn pr');
    } else if (tab === 'shots') {
      ctx = btn('load', '载入 06 通过镜', '', 'btn pr', false, '一键载入全部 06 已通过镜头到装配轨') +
        btn('clear', '清空', '', 'btn', !list.length, '清空单镜装配轨') +
        pill(`已装填 ${list.length} 镜`);
    } else {
      ctx = btn('study-import', '+ 导入本地影片', '', 'btn pr');
    }
    const rightStudy = tab === 'study' ? '' : btn('study-import', '导入拉片', '', 'btn', false, '直接打开本地影片进入拉片学习模式');
    return `<div class="dwf-boardbar">${tabs}${ctx}<span class="sp1"></span>${rightStudy}${layoutSeg(true)}</div>`;
  }
  function fileUrlToLocalPath(u) {
    const s = str(u).trim();
    if (!s) return '';
    if (/^[a-z]:[\\/]/i.test(s) || /^\\\\/.test(s)) return s;
    if (!/^file:/i.test(s)) return '';
    try {
      return decodeURIComponent(s.replace(/^file:[/]{2,3}/i, '')).replace(/\//g, '\\');
    } catch (_) { return ''; }
  }
  function isImageCoverUrl(u) {
    const s = str(u).trim();
    if (!s || !VALID_URL.test(s)) return false;
    if (VIDEO_EXT.test(s) || /^data:video\//i.test(s)) return false;
    return true;
  }
  function resolveCoverMedia(c) {
    const vInfo = video(c);
    for (const u of [c?.poster, c?.thumbnail, c?.thumb, vInfo?.poster]) {
      if (isImageCoverUrl(u)) return { kind: 'img', url: u };
    }
    const vidUrl = vInfo?.url || [c?.mediaUrl, c?.videoUrl, c?.url, c?.thumb].find(u => typeof u === 'string' && VIDEO_EXT.test(u)) || '';
    const localPath = c?.localPath || c?.filePath || c?.path || c?.versions?.at?.(-1)?.media?.path || fileUrlToLocalPath(vidUrl) || '';
    if (vidUrl || localPath) {
      const cacheKey = (localPath || vidUrl).toLowerCase();
      const hit = vidThumbCache.get(cacheKey) || (vidUrl && W.__DW991_resolve?.(vidUrl)) || '';
      if (hit && isImageCoverUrl(hit)) return { kind: 'img', url: hit };
      return { kind: 'video', url: vidUrl, localPath, cacheKey };
    }
    return { kind: 'fallback' };
  }
  function renderCoverMarkup(c, id, P, fallbackIcon) {
    const media = resolveCoverMedia(c);
    if (media.kind === 'img') {
      return { attrs: '', html: `<img src="${html(media.url)}" loading="lazy" alt="">` };
    }
    if (media.kind === 'video') {
      if (W.dwDesktop?.thumbGet && media.localPath) {
        return {
          attrs: ` data-dwf-thumb-path="${html(media.localPath)}" data-dwf-thumb-url="${html(media.url)}"`,
          html: `<span class="dwf-cover-ph">${fallbackIcon}</span>`
        };
      }
      if (media.url) {
        return {
          attrs: '',
          html: `<video src="${html(media.url)}#t=0.4" muted playsinline preload="metadata"></video>`
        };
      }
    }
    if (id && P && c?.thumbKind !== 'video' && typeof cardStillFrame === 'function' && typeof thumb === 'function') {
      try {
        const s = cardStillFrame(thumb(id, '', c.thumbKind || 'sb'), id, P, 'card');
        if (s && !VIDEO_EXT.test(s)) return { attrs: '', html: s };
      } catch (_) {}
    }
    return { attrs: '', html: `<span class="dwf-cover-ph">${fallbackIcon}</span>` };
  }
  function applyCoverResult(coverEl, fileUrl, fallbackVidUrl) {
    if (!coverEl?.isConnected) return;
    coverEl.dataset.dwfThumbDone = '1';
    const ph = coverEl.querySelector('.dwf-cover-ph');
    if (fileUrl) {
      const img = D.createElement('img');
      img.src = fileUrl;
      img.alt = '';
      if (fallbackVidUrl) {
        img.onerror = () => {
          if (!img.isConnected) return;
          const v = D.createElement('video');
          v.src = fallbackVidUrl + '#t=0.4';
          v.muted = true; v.playsInline = true; v.preload = 'metadata';
          img.replaceWith(v);
        };
      }
      if (ph) ph.replaceWith(img); else coverEl.prepend(img);
    } else if (fallbackVidUrl) {
      const v = D.createElement('video');
      v.src = fallbackVidUrl + '#t=0.4';
      v.muted = true;
      v.playsInline = true;
      v.preload = 'metadata';
      if (ph) ph.replaceWith(v); else coverEl.prepend(v);
    }
  }
  function hydrateCovers() {
    if (!W.dwDesktop?.thumbGet) return;
    const nodes = [...D.querySelectorAll('.dwf-root .dwf-cover[data-dwf-thumb-path]:not([data-dwf-thumb-done])')];
    if (!nodes.length) return;
    const groups = new Map();
    for (const el of nodes) {
      const p = el.dataset.dwfThumbPath;
      if (!p) continue;
      const key = p.toLowerCase();
      const cached = vidThumbCache.get(key);
      if (cached) { applyCoverResult(el, cached, el.dataset.dwfThumbUrl); continue; }
      if (!groups.has(key)) groups.set(key, { path: p, els: [] });
      groups.get(key).els.push(el);
    }
    const queue = [...groups.values()];
    let active = 0;
    const pump = () => {
      while (active < 3 && queue.length) {
        const item = queue.shift();
        const key = item.path.toLowerCase();
        active++;
        let p = vidThumbPending.get(key);
        if (!p) {
          p = W.dwDesktop.thumbGet({ src: item.path, width: 960 })
            .then(r => (r?.ok && r.fileUrl) ? r.fileUrl : '')
            .catch(() => '')
            .finally(() => vidThumbPending.delete(key));
          vidThumbPending.set(key, p);
        }
        p.then(url => {
          if (url) vidThumbCache.set(key, url);
          for (const el of item.els) applyCoverResult(el, url, el.dataset.dwfThumbUrl);
        }).finally(() => { active--; pump(); });
      }
    };
    pump();
  }
  function gridBody(P, lib) {
    const masters = state.subTab === 'masters', list = assembly(P);
    if (state.subTab === 'study') return '<div class="dwf-grid" id="dwf-studies">正在读取学习记录…</div>';
    const ids = masters ? lib.masters : lib.shots;
    return '<div class="dwf-grid">' + (ids.map(id => {
      const c = card(id), entry = list.find(x => str(x.id) === id);
      const changed = entry && str(entry.versionId) !== versionId(c);
      const cov = renderCoverMarkup(c, id, P, masters ? '🎬' : '🎞️');
      const noteCnt = W.DW_REVIEW_NOTES?.list?.(c)?.length || 0;
      const actions = masters
        ? btn('shot', '改为单镜', id, 'btn sm') + btn('final', c.finalMaster ? '✓ 已定版' : '设为定版', id, c.finalMaster ? 'btn sm on' : 'btn sm')
        : btn('toggle', entry ? '✓ 已入轨' : '+ 加入装配轨', id, entry ? 'btn sm on' : 'btn sm') +
          (changed ? btn('update', '更新新版', id, 'btn sm dwf-warn') : '');
      return `<article class="dwf-card" data-dwf-card="${html(id)}"><div class="dwf-cover"${cov.attrs} data-dwf="review" data-id="${html(id)}" title="点击进入拉片审片室">${cov.html}<span class="dwf-hover-play">▶</span>${noteCnt ? `<span class="dwf-note-tag">📝 ${noteCnt}</span>` : ''}${c.finalMaster ? '<span class="dwf-final-tag">定版</span>' : ''}</div>
        <strong class="dwf-title" title="${html(title(c))}">${html(title(c))}</strong><div class="dwf-acts">${btn('review', '▶ 拉片审片', id, 'btn sm pr')}${actions}</div></article>`;
    }).join('') || empty(masters ? '暂无整片母版，点击上方「+ 导入整片」添加成片。' : '暂无已通过或收藏的镜头（可在 06 镜头卡通过或收藏进单镜池）。')) + '</div>';
  }
  function timelineView(P, lib) {
    const master = state.tlSource === 'master', list = assembly(P);
    const srcSeg = `<span class="seg" role="group" aria-label="时间轴装填源">${segBtn('source', '整片母版轨', 'master', master)}${segBtn('source', `单镜装配轨 ${list.length}`, 'assembly', !master)}</span>`;
    const select = lib.masters.length
      ? `<select class="dwf-select" data-dwf-select="master" title="切换母版">${lib.masters.map(id =>
          `<option value="${html(id)}"${id === state.activeMasterId ? ' selected' : ''}>${html(title(card(id)))}</option>`).join('')}</select>`
      : '';
    const ctx = master
      ? select + btn('master-review', '▶ 全屏拉片', '', 'btn pr', !state.activeMasterId)
      : btn('load', '载入 06 通过镜', '', 'btn', false, '一键载入全部 06 已通过镜头') + btn('current', '▶ 审当前镜', '', 'btn pr', !list.length);
    const diPill = master ? pill('DI 就绪', '调色室 DI 渲染管线已就绪，后续版本开放调色面板') : pill(`已装填 ${list.length} 镜`);
    const topBar = `<div class="dwf-boardbar">${srcSeg}${ctx}<span class="sp1"></span>${diPill}${layoutSeg(false)}</div>`;
    const queue = master || !list.length ? '' : `<div class="dwf-queue">${list.map((x, i) =>
      `<div class="dwf-qitem">${btn('focus', `${i + 1}. ${html(title(card(x.id)))}`, i, i === state.assemblyIndex ? 'btn sm on' : 'btn sm')}${!locked(x) ? pill('版本缺失') : ''}${btn('prev', '‹', i, 'btn sm', !i, '前移')}${btn('next', '›', i, 'btn sm', i === list.length - 1, '后移')}${btn('remove', '×', i, 'btn sm', false, '移出')}</div>`).join('')}</div>`;
    const body = timelineCards(P).length && typeof renderTimeline === 'function'
      ? renderTimeline(P.boards['07'], { video: false, readonly: true })
      : empty(master ? '暂无可用母版，请先在「网格 → 整片母版」导入成片。' : '暂无已装填的通过单镜，请点击上方「载入全部 06 通过镜」或在网格勾选加入。');
    return `${topBar}${queue}<div class="dwf-tl-body">${body ?? ''}</div>`;
  }
  function renderFinal(P) {
    sync(P);
    const lib = libraries(P), gridMode = state.layout === 'grid';
    const head = typeof stageHead === 'function' ? stageHead(P, '07', '') : '';
    if (gridMode && state.subTab === 'study') setTimeout(refreshStudies, 0);
    else if (gridMode) setTimeout(hydrateCovers, 0);
    return `${head ?? ''}<div class="scroll"><section class="dwf-root${gridMode ? '' : ' is-tl'}">${gridMode ? (gridBar(P, lib) + gridBody(P, lib)) : timelineView(P, lib)}</section></div>`;
  }
  async function refreshStudies() {
    const root = $('#dwf-studies'), token = ++state.studyToken;
    if (!root) return;
    try {
      const data = await W.DW_REVIEW_NOTES?.listStudyLibrary?.();
      if (token !== state.studyToken || !root.isConnected) return;
      state.studies = Array.isArray(data) ? data : data?.items || [];
      root.innerHTML = state.studies.map((x, i) => {
        const date = new Date(x.lastStudyAt || x.lastOpenedAt || x.updatedAt || x.createdAt || 0);
        const time = date.getTime() > 0 ? date.toLocaleString('zh-CN') : '暂无记录';
        const cov = renderCoverMarkup(x, null, null, '🎬');
        const noteCnt = x.noteCount ?? x.notesCount ?? x.notes?.length ?? 0;
        return `<article class="dwf-card"><div class="dwf-cover"${cov.attrs} data-dwf="study-open" data-id="${i}" title="点击继续拉片学习">${cov.html}<span class="dwf-hover-play">▶</span>${noteCnt ? `<span class="dwf-note-tag">📝 ${html(noteCnt)}</span>` : ''}</div>
          <strong class="dwf-title" title="${html(title(x))}">${html(title(x))}</strong>
          <small>批注 ${html(noteCnt)} 条 · ${html(time)}</small>
          <div class="dwf-acts">${btn('study-open', '▶ 继续拉片', i, 'btn sm pr')}${btn('study-remove', '移除记录', i, 'btn sm')}</div></article>`;
      }).join('') || empty('还没有学习记录，导入影片开始拉片。');
      hydrateCovers();
    } catch (e) { root.innerHTML = empty('学习记录读取失败'); fail(e); }
  }
  async function openStudy(info) {
    if (!W.DW_REVIEW_STUDIO?.openStudyVideo) throw Error('拉片审片室尚未加载');
    await W.DW_REVIEW_STUDIO.openStudyVideo(info);
  }
  async function importStudy() {
    if (W.dwDesktop?.pickStudyVideo) {
      const x = await W.dwDesktop.pickStudyVideo();
      if (!x || x.canceled || x.cancelled || x.ok === false) return;
      const info = x.info || x.video || x.filePaths?.[0] || x;
      return openStudy(typeof info === 'string' ? { path: info, title: info.split(/[\\/]/).pop() } : info);
    }
    const input = D.createElement('input');
    input.type = 'file'; input.accept = 'video/*,.mkv,.mov,.m4v'; input.hidden = true;
    input.oncancel = () => input.remove();
    input.onchange = () => {
      const file = input.files?.[0]; input.remove();
      if (!file) return;
      const src = URL.createObjectURL(file); urls.add(src);
      openStudy({ file, src, url: src, name: file.name, title: file.name }).catch(fail);
    };
    D.body.append(input); input.click();
  }
  function review(c, ids, id) {
    if (!c) throw Error('镜头或锁定版本不可用，请检查版本记录');
    if (!W.DW_REVIEW_STUDIO?.open) throw Error('拉片审片室尚未加载');
    return W.DW_REVIEW_STUDIO.open({ card: c, ids, index: Math.max(0, ids.indexOf(id)), stage: '07' });
  }
  async function action(a, id) {
    const P = project(); if (!P) return;
    const lib = libraries(P), list = assembly(P), c = card(id), i = Number(id);
    const at = list.findIndex(x => str(x.id) === id);
    switch (a) {
      case 'layout': state.layout = id; break;
      case 'tab': state.subTab = id; break;
      case 'source': state.tlSource = id; resetHead(); break;
      case 'upload': {
        const act = typeof ACT !== 'undefined' ? ACT : W.ACT;
        if (!act?.filmUpload) throw Error('当前版本暂不支持整片导入');
        return act.filmUpload();
      }
      case 'review': return review(c, state.subTab === 'masters' ? lib.masters : lib.shots, id);
      case 'master-review': return review(card(state.activeMasterId), lib.masters, state.activeMasterId);
      case 'shot': if (c) { c.finalKind = 'approved_shot'; c.finalMaster = false; save(); } break;
      case 'final': if (c) { c.finalMaster = true; state.activeMasterId = id; save(); } break;
      case 'pin': if (c) { c.pinnedTo07 = !c.pinnedTo07; save(); } break;
      case 'load': return loadAll(P);
      case 'clear': return commit(P, []);
      case 'toggle':
        if (at >= 0) list.splice(at, 1);
        else if (c) list.push({ id, versionId: versionId(c) });
        return commit(P, list);
      case 'update': if (at >= 0 && c) list[at] = { id, versionId: versionId(c) }; return commit(P, list);
      case 'focus': state.assemblyIndex = i; break;
      case 'current': {
        const x = list[state.assemblyIndex]; if (!x) return;
        return review(locked(x), [str(x.id)], str(x.id));
      }
      case 'prev': case 'next': case 'remove': {
        if (!list[i]) return;
        const j = i + (a === 'prev' ? -1 : 1);
        if (a === 'remove') list.splice(i, 1);
        else if (list[j]) { [list[i], list[j]] = [list[j], list[i]]; state.assemblyIndex = j; }
        return commit(P, list);
      }
      case 'study-import': return importStudy();
      case 'study-open': return openStudy(state.studies[i]);
      case 'study-remove': {
        const x = state.studies[i], notes = W.DW_REVIEW_NOTES;
        const sid = x?.studyId ?? x?.id;
        if (sid == null || !notes?.removeStudyItem) throw Error('无法移除此学习记录');
        await notes.removeStudyItem(sid); return refreshStudies();
      }
      default: return;
    }
    redraw();
  }
  function inspector() {
    D.querySelectorAll('[data-dwf-pin]').forEach(n => n.remove());
    const s = session(); if (s?.stage !== '06') return;
    const id = s.focus ?? s.selectedCardId ?? s.selCardId ?? s.cardId ?? s.selectedId ?? (Array.isArray(s.sel) ? s.sel[0] : s.sel?.id ?? s.sel);
    const c = card(id), root = D.querySelector('.main > .right:not(.gone) .ins-body') || $('#inspector,.inspector,[data-inspector],#rightInspector,.right-inspector');
    if (!root || !c || !idsFor(project()?.boards?.['06']).includes(str(id))) return;
    const el = D.createElement('div'); el.dataset.dwfPin = '1'; el.className = 'dwf-pin-bar';
    el.innerHTML = btn('pin', c.pinnedTo07 ? '★ 已收藏进 07 单镜池' : '⭐ 收藏进 07 单镜池', id, c.pinnedTo07 ? 'btn sm on' : 'btn sm');
    const head = root.querySelector('.ins-h');
    if (head) head.after(el); else root.prepend(el);
  }
  function install() {
    const fnRV = typeof renderVideos === 'function' ? renderVideos : W.renderVideos;
    const fnTC = typeof tlClips === 'function' ? tlClips : W.tlClips;
    if (!state.installed && typeof fnRV === 'function' && typeof fnTC === 'function') {
      original.renderVideos = fnRV; original.tlClips = fnTC;
      const wrappedRV = function (...args) {
        if (session()?.stage !== '07') return original.renderVideos.apply(this, args);
        const P = project(); if (P?.boards?.['07'] == null) return original.renderVideos.apply(this, args);
        return renderFinal(P);
      };
      const wrappedTC = function (key, ...rest) {
        if (session()?.stage !== '07') return original.tlClips.apply(this, arguments);
        const P = project();
        if (key == null || key !== P?.boards?.['07']) return original.tlClips.apply(this, arguments);
        sync(P); return makeClips(P, key);
      };
      try { renderVideos = wrappedRV; } catch (_) {}
      W.renderVideos = wrappedRV;
      try { tlClips = wrappedTC; } catch (_) {}
      W.tlClips = wrappedTC;
      state.installed = true;
    }
    if (!state.hooked && W.DW_RUNTIME?.on) {
      W.DW_RUNTIME.on('render:after', () => { inspector(); if (session()?.stage === '07') hydrateCovers(); });
      state.hooked = true;
    }
    return state.installed && state.hooked;
  }
  D.addEventListener('click', e => {
    const b = e.target.closest?.('[data-dwf]');
    if (!b || b.disabled || !b.closest('.dwf-root,[data-dwf-pin]')) return;
    e.preventDefault(); e.stopPropagation(); action(b.dataset.dwf, b.dataset.id).catch(fail);
  }, true);
  D.addEventListener('change', e => {
    if (!e.target.matches?.('.dwf-root [data-dwf-select="master"]')) return;
    state.activeMasterId = e.target.value; resetHead(); redraw();
  }, true);
  const css = D.createElement('style');
  css.id = 'dw-final-stage-style';
  css.textContent = `
  .dwf-root{color:var(--tx,#dce3ee);min-width:0;font-size:13px}
  .dwf-root.is-tl{display:flex;flex-direction:column;height:100%}
  .dwf-boardbar{display:flex;align-items:center;gap:8px;row-gap:6px;padding:8px 12px;flex-wrap:wrap;position:sticky;top:0;background:var(--bg,#12151a);z-index:5;border-bottom:1px solid var(--line,#26303b)}
  .dwf-boardbar>*{flex-shrink:0;white-space:nowrap}
  .dwf-boardbar .sp1{flex:1 1 8px;min-width:4px}
  .dwf-boardbar .btn{height:26px;padding:0 10px;font-size:12px}
  .dwf-boardbar .seg>button{height:26px;padding:0 10px;font-size:12px}
  .dwf-boardbar .dwf-lay>button{min-width:44px}
  .dwf-select{height:26px;padding:0 8px;font-size:12px;width:auto!important;max-width:min(195px,100%);text-overflow:ellipsis;background:var(--panel2,#181e26);color:var(--tx,#dce3ee);border:1px solid var(--line2,#2b3440);border-radius:var(--r,5px)}
  .dwf-tl-body{flex:1 1 auto;min-height:0;display:flex;flex-direction:column;padding:8px 12px}
  .dwf-root .tl-wrap{flex:1 1 auto;min-height:500px;display:flex;flex-direction:column}
  .dwf-root .tl-top{min-height:240px;flex:1 1 260px}
  .dwf-root .tl-prev{min-height:220px;height:100%}
  .dwf-grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(min(260px,100%),1fr));gap:12px;padding:12px}
  .dwf-card{display:flex;flex-direction:column;gap:8px;min-width:0;padding:10px;border-radius:var(--r,7px);background:var(--panel,#141920);border:1px solid var(--line,#26303b);transition:border-color .15s}
  .dwf-card:hover{border-color:var(--line2,#3c4654)}
  .dwf-title{overflow:hidden;text-overflow:ellipsis;white-space:nowrap;font-size:13px;font-weight:500}
  .dwf-card small,.dwf-empty{color:var(--tx3,#8b99ab)}
  .dwf-acts{display:flex;align-items:center;gap:6px;flex-wrap:wrap;margin-top:auto}
  .dwf-cover{position:relative;cursor:pointer;aspect-ratio:16/9;display:grid;place-items:center;background:#0c1015;border-radius:5px;overflow:hidden;font-size:28px}
  .dwf-cover img,.dwf-cover video,.dwf-cover svg{width:100%;height:100%;object-fit:cover;min-height:0;display:block}
  .dwf-cover video{pointer-events:none;background:#0c1015}
  .dwf-cover-ph{opacity:.55;user-select:none}
  .dwf-hover-play{position:absolute;width:36px;height:36px;border-radius:50%;display:grid;place-items:center;background:rgba(13,16,20,.78);border:1px solid rgba(46,230,200,.6);color:#2ee6c8;font-size:14px;padding-left:2px;opacity:0;transition:opacity .15s;pointer-events:none}
  .dwf-cover:hover .dwf-hover-play{opacity:1}
  .dwf-note-tag{position:absolute;left:7px;bottom:7px;font-size:11px;padding:2px 7px;border-radius:999px;background:rgba(13,16,20,.82);border:1px solid rgba(255,255,255,.16);color:#dce3ee;pointer-events:none}
  .dwf-final-tag{position:absolute;right:7px;top:7px;font-size:10px;padding:2px 7px;border-radius:4px;background:rgba(46,230,200,.2);border:1px solid rgba(46,230,200,.55);color:#2ee6c8;font-weight:600;pointer-events:none}
  .dwf-warn{color:#fbbf24!important;border-color:rgba(251,191,36,.45)!important;background:rgba(251,191,36,.12)!important}
  .dwf-empty{grid-column:1/-1;padding:36px 18px;text-align:center;border:1px dashed var(--line2,#2e3a48);border-radius:8px}
  .dwf-queue{display:flex;gap:6px;padding:6px 12px;border-bottom:1px solid var(--line);overflow:auto;background:var(--bg2)}
  .dwf-qitem{display:inline-flex;align-items:center;gap:3px;flex:none}
  .dwf-pin-bar{padding:6px 10px 2px;display:flex;align-items:center;gap:6px}
  `;
  (D.head || D.documentElement).append(css);
  W.DW_FINAL_STAGE = { state, install, refreshStudies, get installed() { return state.installed; } };
  if (!install()) {
    let attempts = 0;
    const timer = W.setInterval(() => { if (install() || ++attempts >= 120) W.clearInterval(timer); }, 250);
  }
  W.addEventListener('unload', () => urls.forEach(url => URL.revokeObjectURL(url)), { once: true });
})(window, document);

/*
 * 导演工作台 · Director Workbench (DWB)
 * Copyright (c) 2026 二次元bug
 * Repository: https://github.com/Jackiepph/director-workbench
 * License: PolyForm-Noncommercial-1.0.0 (Non-Commercial Open Source)
 */
/* renderer/core/dw-screening-room.js */
(() => {
  'use strict';
  const W = window, D = document;
  if (W.DW_REVIEW_STUDIO?.__installed) return;
  const E = W.DW_MEDIA_ENGINE, N = W.DW_REVIEW_NOTES;
  const COLORS = ['#ff4d4d', '#2ee6c8', '#fbbf24', '#ffffff'];
  const GUIDES = ['无', '16:9', '2.39:1', '三分线'];
  const VIDEO = /\.(mp4|m4v|mov|webm|mkv|avi|mpg|mpeg|ogv|wmv|flv|ts|m2ts|3gp)(?:[?#]|$)/i;
  const IMAGE = /\.(png|jpe?g|webp|gif|bmp|avif|svg|tiff?)(?:[?#]|$)/i;
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const num = (v, d = 0) => Number.isFinite(Number(v)) ? Number(v) : d;
  const esc = v => String(v ?? '').replace(/[&<>"']/g, c => ({
    '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
  })[c]);
  const notify = (m, k = 'info') => W.toast ? W.toast(m, k) : console.info('[DWB]', m);
  const uid = () => W.crypto?.randomUUID?.() || `${Date.now()}-${Math.random().toString(36).slice(2)}`;
  const cards = () => typeof CARDS !== 'undefined' ? CARDS : W.CARDS || {};
  const stageId = () => typeof S !== 'undefined' ? S?.stage : W.S?.stage;
  const cardOf = v => {
    if (v && typeof v === 'object') return v.card || v;
    const c = cards();
    return c instanceof Map ? c.get(v) : Array.isArray(c) ? c.find(x => x?.id == v) : c?.[v];
  };
  const values = v => Array.isArray(v) ? v : v && typeof v === 'object' ? Object.values(v) : [];
  const categories = () => values(N.CATEGORIES).map(c => typeof c === 'string' ? { id: c, name: c } : c);
  const category = id => N.getCategory?.(id) || categories().find(c => c.id === id) || { id, name: id || '批注' };
  const catName = c => c?.label || c?.name || c?.title || c?.id || '批注';
  const colorOf = c => /^#[\da-f]{3,8}$/i.test(c?.color || '') ? c.color : COLORS[1];
  let root, state, epoch = 0, raf = 0, observer, oldFocus, oldOverflow, lightboxState;
  const $ = s => root?.querySelector(s);
  const $$ = s => [...(root?.querySelectorAll(s) || [])];
  const button = (a, t, extra = '') => `<button type="button" data-a="${a}" ${extra}>${t}</button>`;
  const safeCall = (fn, ...args) => { try { return fn?.(...args); } catch { return undefined; } };

  function fileURL(p) {
    if (!p || /^(https?:|blob:|data:|file:|dwmedia:|app:|dwb:)/i.test(p)) return p || '';
    const result = safeCall(W.dwDesktop?.pathToFileUrl?.bind(W.dwDesktop), p);
    if (typeof result === 'string' && result) return result;
    if (!/^(?:[a-z]:[\\/]|\/|\\\\)/i.test(p)) return p;
    const path = p.replace(/\\/g, '/');
    return encodeURI(`file:${path.startsWith('//') ? '' : path[0] === '/' ? '//' : '///'}${path}`)
      .replace(/#/g, '%23').replace(/\?/g, '%3F');
  }

  function resolveVideoInfo(card) {
    const title = card?.title || card?.name || card?.label || '未命名影片';
    const empty = { isVideo: false, url: '', versionId: null, title };
    if (!card) return empty;
    const sources = safeCall(W.cardReviewSources, card);
    const current = card.activeVersionId ?? card.currentVersionId ?? card.versionId ?? card.versions?.at?.(-1)?.v;
    const candidates = [];
    const add = (v, hint = false, vid = null) => {
      if (!v) return;
      if (Array.isArray(v)) { v.forEach(x => add(x, hint, vid)); return; }
      const o = typeof v === 'string' ? { url: v } : v;
      const type = String(o.type || o.kind || o.mimeType || o.mime || '');
      const id = o.versionId ?? o.version?.id ?? o.v ?? vid ?? o.id ?? current ?? null;
      if (o.media && typeof o.media === 'object') add(o.media, hint || !!o.media.isVid, id);
      const paths = [o.videoUrl, o.playUrl, o.src, o.url, o.fileUrl, o.mediaUrl, o.localPath, o.filePath, o.path];
      for (const path of paths) {
        if (typeof path !== 'string' || !path.trim() || IMAGE.test(path) || /^data:image/i.test(path)) continue;
        const video = VIDEO.test(path) || /^data:video/i.test(path) || /video|movie/i.test(type) || !!o.video || !!o.isVid
          || path === o.videoUrl || (hint && !/image|photo/i.test(type));
        if (video) candidates.push({ path, id, local: [o.localPath, o.filePath, o.path].includes(path) });
      }
    };
    const hint = /video|movie/i.test(`${card.type} ${card.kind} ${card.mediaType} ${card.mediaKind} ${card.__dwMediaKind298} ${card.mimeType}`) || !!card.isVideo || !!card.film;
    if (Array.isArray(sources)) add(sources, hint);
    else if (sources) {
      add(sources, hint);
      add(sources.videos || sources.video, true);
      add(sources.sources || sources.items, hint);
    }
    for (const v of [...values(card.versions)].reverse()) add(v, hint, v?.versionId ?? v?.v ?? v?.id);
    add(card, hint, current);
    add(card.videos, true);
    const best = candidates.find(x => current != null && x.id == current) || candidates[0];
    if (!best) return empty;
    let path = best.path;
    if (best.local && W.dwDesktop?.resolveLocalPath && !/^(?:https?:|file:|dwmedia:|blob:|data:)/i.test(path)) {
      const resolved = safeCall(W.dwDesktop.resolveLocalPath.bind(W.dwDesktop), { rel: path, id: card.id });
      if (typeof resolved === 'string') path = resolved || path;
      else if (resolved?.then) resolved.catch(() => {});
      else if (resolved?.path) path = resolved.path;
    }
    return { isVideo: true, url: fileURL(path), versionId: best.id, title };
  }

  function injectCSS() {
    if (D.getElementById('dw-sr-style')) return;
    const style = D.createElement('style');
    style.id = 'dw-sr-style';
    style.textContent = `
#dw_screening_room{--bg:#0d1014;--ac:#2ee6c8;--line:#273038;--muted:#89969f;--panel:#13191f;position:fixed;inset:0;z-index:2147483640;background:var(--bg);color:#e3edf0;display:flex;flex-direction:column;font:13px/1.5 system-ui,"Microsoft YaHei",sans-serif;isolation:isolate;color-scheme:dark;outline:0}
#dw_screening_room *{box-sizing:border-box}
#dw_screening_room [hidden]{display:none!important}
#dw_screening_room :is(button,input,select,textarea){font:inherit;color:inherit;accent-color:var(--ac)}
#dw_screening_room :is(button,select,textarea){border:1px solid var(--line);border-radius:6px;background:#192128;outline:none}
#dw_screening_room button{padding:6px 10px;cursor:pointer;white-space:nowrap;transition:background .13s,color .13s,border-color .13s}
#dw_screening_room button:hover{background:#26343b;border-color:#476069}
#dw_screening_room button.on,#dw_screening_room button[aria-pressed=true]{color:var(--ac);border-color:#2ee6c880;background:#15332f}
#dw_screening_room button:disabled{opacity:.35;cursor:default}
#dw_screening_room :is(button,select,input,textarea):focus-visible{outline:2px solid var(--ac);outline-offset:2px}
#dw_screening_room .sr-top,#dw_screening_room .sr-controls{display:flex;align-items:center;gap:5px;flex-wrap:wrap;padding:8px 12px;background:#11171c}
#dw_screening_room .sr-top{border-bottom:1px solid var(--line);box-shadow:0 4px 20px #0004;z-index:3}
#dw_screening_room .sr-top button,#dw_screening_room .sr-top select{padding:4px 8px;font-size:12px}
#dw_screening_room .sr-title{max-width:170px;min-width:60px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;font-weight:650;font-size:13px}
#dw_screening_room .sr-version{color:var(--ac);font:11px monospace;max-width:86px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
#dw_screening_room .sr-group{display:flex;align-items:center;gap:4px;padding:0 6px;border-left:1px solid var(--line)}
#dw_screening_room .sr-spacer{flex:1}
#dw_screening_room .sr-dot{width:18px;height:18px;padding:0!important;border:2px solid #10161b;border-radius:50%;background:var(--ink)!important}
#dw_screening_room .sr-dot.on{box-shadow:0 0 0 2px var(--ink);border-color:#10161b!important}
#dw_screening_room .sr-main{display:flex;flex:1;min-height:0;overflow:hidden}
#dw_screening_room .sr-stage{position:relative;flex:1;min-width:0;overflow:hidden;background:#030405;display:grid;place-items:center}
#dw_screening_room .sr-video,#dw_screening_room .sr-guides,#dw_screening_room .dw-sr-draw{position:absolute;inset:0;width:100%;height:100%}
#dw_screening_room .sr-video{overflow:hidden;display:grid;place-items:center}
#dw_screening_room .sr-video video{display:block;width:100%;height:100%;object-fit:contain;background:#000}
#dw_screening_room .sr-guides{pointer-events:none;z-index:4}
#dw_screening_room .dw-sr-draw{z-index:5;pointer-events:none;touch-action:none}
#dw_screening_room .dw-sr-draw.drawing{pointer-events:auto;cursor:crosshair}
#dw_screening_room .sr-error{position:absolute;z-index:6;color:#ff8989;padding:16px;background:#180b0cdd;border-radius:8px;max-width:80%;pointer-events:none}
#dw_screening_room .sr-drawer{width:clamp(300px,25vw,410px);background:var(--panel);border-left:1px solid var(--line);display:flex;flex-direction:column;min-height:0}
#dw_screening_room .sr-filters,#dw_screening_room .sr-row{display:flex;align-items:center;gap:8px;flex-wrap:wrap}
#dw_screening_room .sr-filters{padding:12px;border-bottom:1px solid var(--line)}
#dw_screening_room select{padding:5px 8px;width:auto!important;max-width:100%}
#dw_screening_room .sr-filter{flex:1 1 120px}
#dw_screening_room .sr-category{width:100%!important}
#dw_screening_room .sr-rate,#dw_screening_room .sr-hold{flex:0 0 auto;min-width:64px}
#dw_screening_room .sr-editor{padding:14px;display:grid;gap:10px;border-bottom:1px solid var(--line);overflow:auto;flex-shrink:0;max-height:60%}
#dw_screening_room textarea{resize:vertical;min-height:74px;padding:10px;width:100%;background:#0c1116;line-height:1.65}
#dw_screening_room .sr-save{background:var(--ac);color:#05231e;font-weight:700;border-color:transparent;flex:1}
#dw_screening_room .sr-save:hover{background:#68f5db}
#dw_screening_room .sr-list{overflow:auto;flex:1;min-height:0;padding:10px;scrollbar-color:#374951 transparent}
#dw_screening_room .sr-note{border:1px solid var(--line);border-left:3px solid var(--nc);border-radius:7px;padding:10px;margin-bottom:9px;background:#182027;cursor:pointer}
#dw_screening_room .sr-note:hover{background:#1c292f}
#dw_screening_room .sr-note.active{outline:1px solid var(--ac)}
#dw_screening_room .sr-note.done{opacity:.58}
#dw_screening_room .sr-note p{white-space:pre-wrap;overflow-wrap:anywhere;margin:8px 0}
#dw_screening_room .sr-note button{padding:3px 6px;font-size:12px}
#dw_screening_room .sr-badge{color:var(--nc);font-size:12px}
#dw_screening_room .sr-tc,#dw_screening_room .sr-at{font:12px/1.6 ui-monospace,Consolas,monospace;color:var(--ac);font-variant-numeric:tabular-nums;white-space:nowrap}
#dw_screening_room .sr-tc{font-size:14px;min-width:220px;text-align:center}
#dw_screening_room .sr-muted{color:var(--muted);padding:16px;text-align:center}
#dw_screening_room .sr-bottom{border-top:1px solid var(--line);background:#11171c;padding-top:6px}
#dw_screening_room .sr-timeline{margin:0 22px;position:relative}
#dw_screening_room .sr-rail{position:relative;height:23px;border-bottom:1px solid #344049}
#dw_screening_room .sr-marker{position:absolute;top:5px;width:11px;height:11px;padding:0;border:2px solid #11171c;border-radius:50%;background:var(--mc);transform:translateX(-50%);min-width:8px;z-index:2}
#dw_screening_room .sr-marker.range{top:6px;height:10px;transform:none;border-radius:4px;background:color-mix(in srgb,var(--mc) 55%,transparent);border:1px solid var(--mc)}
#dw_screening_room .sr-marker:hover{z-index:3;box-shadow:0 0 8px var(--mc);background:var(--mc)}
#dw_screening_room .sr-track{height:22px;position:relative;display:flex;align-items:center}
#dw_screening_room .sr-selection{position:absolute;height:12px;background:#2ee6c832;border-inline:2px solid var(--ac);pointer-events:none}
#dw_screening_room input[type=range]{cursor:pointer;margin:0}
#dw_screening_room .sr-seek{width:100%;position:relative;z-index:2;background:transparent}
#dw_screening_room .sr-volume{width:86px}
#dw_screening_room .sr-controls{justify-content:center;padding-top:5px;padding-bottom:13px}
#dw_screening_room .sr-play{min-width:48px;color:var(--ac);font-size:16px}
#dw_screening_room .sr-danger{color:#ff8585}
@media(max-width:1050px){#dw_screening_room .sr-top{gap:4px;padding:7px}#dw_screening_room button{padding:5px 7px}#dw_screening_room .sr-title{max-width:150px}#dw_screening_room .sr-drawer{width:300px}}
@media(max-height:650px){#dw_screening_room .sr-top,#dw_screening_room .sr-controls{padding:5px 8px}#dw_screening_room .sr-editor{padding:8px;gap:5px}#dw_screening_room textarea{min-height:46px}}
`;
    D.head.appendChild(style);
  }

  function markup() {
    const opts = categories().map(c => `<option value="${esc(c.id)}">${esc(catName(c))}</option>`).join('');
    return `<header class="sr-top">
      ${button('close','✕','title="返回 Esc"')}<span class="sr-title"></span><span class="sr-version"></span>
      ${button('prev','‹')}${button('next','›')}${button('guide','安全框：无')}
      <div class="sr-group">${['笔','箭头','方框'].map((t,i) => button(`tool${i}`,t,'title="画笔自动绑定当前帧，切帧即消失（支持逐帧动画反馈）"')).join('')}
      ${COLORS.map((c,i) => button(`color${i}`,'',`class="sr-dot" style="--ink:${c}" aria-label="${c}"`)).join('')}
      <select class="sr-hold" title="手绘涂鸦停留帧数（默认单帧逐帧绘制）" aria-label="涂鸦停留帧数">
        <option value="1" selected>单帧</option>
        <option value="2">保持 2f</option>
        <option value="4">保持 4f</option>
        <option value="8">保持 8f</option>
        <option value="range">当前区间</option>
      </select>
      ${button('onion','🧅 洋葱皮','title="绘制时淡透显示前后 2 帧涂鸦，方便检查动画弧线与间距（快捷键 G）"')}
      ${button('undo','↶','title="撤销当前帧涂鸦（Ctrl+Z）"')}
      ${button('redo','↷','title="重做当前帧涂鸦（Ctrl+Y / Ctrl+Shift+Z）"')}
      ${button('clear','清本帧','title="清空当前帧涂鸦（保留文字意见，可 Ctrl+Z 撤销）"')}</div>
      <div class="sr-spacer"></div>${button('import','📥 导入拉片','title="导入本地影片进入拉片学习模式"')}${button('copy','📋 导出MD','title="复制全部逐帧批注为 Markdown"')}
      <div class="sr-group sr-triage">${button('pass','1 通过')}${button('revise','2 修改')}${button('review','3 重审')}</div>
      ${button('drawer','📝 批注(0)')}</header>
      <main class="sr-main"><section class="sr-stage"><div class="sr-video"></div>
      <canvas class="sr-guides"></canvas><canvas class="dw-sr-draw"></canvas><div class="sr-error" hidden></div></section>
      <aside class="sr-drawer"><div class="sr-filters"><select class="sr-filter"><option value="">全部分类</option>${opts}</select>
      <label><input type="checkbox" class="sr-unresolved"> 只看未解决</label></div>
      <div class="sr-editor"><div class="sr-row"><strong class="sr-mode">新建批注</strong><span class="sr-at"></span></div>
      <select class="sr-category">${opts}</select><textarea class="sr-text" placeholder="输入当前帧意见…（M）"></textarea>
      <div class="sr-row">${button('save','保存批注（含涂鸦）','class="sr-save"')}${button('cancel','取消编辑','hidden')}</div></div>
      <div class="sr-list"></div></aside></main>
      <footer class="sr-bottom"><div class="sr-timeline"><div class="sr-rail"></div><div class="sr-track">
      <div class="sr-selection" hidden></div><input class="sr-seek" type="range" min="0" max="1" step="any" value="0" aria-label="播放进度"></div></div>
      <div class="sr-controls">${button('home','⏮')}${button('prevMark','‹ 上一标','title="跳到上一处批注/涂鸦帧（快捷键 , ）"')}${button('back','◀│ −1f')}${button('play','▶','class="sr-play"')}${button('forward','│▶ +1f')}${button('nextMark','下一标 ›','title="跳到下一处批注/涂鸦帧（快捷键 . ）"')}
      <span class="sr-tc"></span><select class="sr-rate" aria-label="播放倍速">${[.25,.5,1,1.5,2].map(x => `<option value="${x}" ${x===1?'selected':''}>${x}×</option>`).join('')}</select>
      ${button('in','I 入点')}${button('out','O 出点')}${button('loop','🔁 区间循环')}${button('reset','清区间')}
      ${button('mute','🔊')}<input class="sr-volume" type="range" min="0" max="1" step=".01" value="1" aria-label="音量"></div></footer>`;
  }

  const action = a => $(`[data-a="${a}"]`);
  const tc = t => E.formatTC(Math.max(0, num(t)), state.fps);
  const frame = t => E.secToFrame(Math.max(0, num(t)), state.fps);
  const startOf = n => num(n.time ?? n.timeSec ?? n.startSec ?? n.at);
  const endOf = n => num(n.outTime ?? n.endSec ?? n.outSec ?? n.endTimeSec, startOf(n));
  const done = n => n.status === 'resolved' || n.resolved === true || n.status === 'done';
  const body = n => n.text ?? n.body ?? n.content ?? '';
  const catId = n => n.categoryId ?? n.category ?? n.cat;
  const strokes = n => n.strokes || n.drawStrokes || n.drawing?.strokes || [];
  const duration = () => num(state?.video?.duration, num(state?.player?.getDuration?.()));
  const time = () => num(state?.video?.currentTime, num(state?.player?.getCurrentTime?.()));
  const interval = () => state.in != null && state.out != null && state.out > state.in;
  const allNotes = () => (N.list(state.card, { versionId: state.info.versionId }) || [])
    .filter(n => state.info.versionId == null || n.versionId == null || n.versionId == state.info.versionId)
    .slice().sort((a,b) => startOf(a)-startOf(b));
  function renderNotes() {
    const s = state, filter = $('.sr-filter').value, unresolved = $('.sr-unresolved').checked;
    s.notes = allNotes();
    action('drawer').textContent = `📝 批注(${s.notes.length})`;
    const list = s.notes.filter(n => (!filter || catId(n) === filter) && (!unresolved || !done(n)));
    $('.sr-list').innerHTML = list.map(n => {
      const c = category(catId(n)), t = startOf(n);
      const hasRange = n.outFrame != null && n.outFrame > n.frame;
      const stamp = hasRange ? `${tc(t)} · f${n.frame}→f${n.outFrame}` : `${tc(t)} · f${n.frame ?? frame(t)}`;
      const txt = body(n).trim();
      const labelTxt = txt ? esc(txt) : `<span style="color:var(--muted);font-style:italic">[手绘涂鸦 · ${strokes(n).length} 笔]</span>`;
      return `<article class="sr-note ${done(n)?'done':''}" data-id="${esc(n.id)}" style="--nc:${colorOf(c)}" tabindex="0">
        <div class="sr-row"><span class="sr-at">${stamp}</span><span class="sr-badge">${esc(catName(c))}</span>
        ${strokes(n).length || n.drawOver || n.drawOverUrl || n.drawOverImage ? '✎' : ''}</div><p>${labelTxt}</p>
        <div class="sr-row">${button('status',done(n)?'☑ 已解决':'☐ 未解决')}${button('edit','编辑')}<span class="sr-spacer"></span>${button('delete','删除','class="sr-danger"')}</div></article>`;
    }).join('') || '<div class="sr-muted">暂无匹配的批注（开启上方画笔可直接逐帧涂鸦）</div>';
    renderRail(); s.dirty = true;
  }
  function renderRail() {
    const d = duration();
    $('.sr-rail').innerHTML = !d ? '' : state.notes.map(n => {
      const t = startOf(n), end = endOf(n), left = clamp(t/d*100,0,100);
      const width = clamp((end-t)/d*100,0,100-left);
      return `<button class="sr-marker ${width?'range':''}" data-id="${esc(n.id)}" data-a="jump" title="${esc(`${tc(t)} ${body(n)}`)}" style="--mc:${colorOf(category(catId(n)))};left:${left}%;${width?`width:${width}%`:''}"></button>`;
    }).join('');
  }
  function rect() {
    const el = $('.sr-stage'), w = el.clientWidth, h = el.clientHeight;
    const r = safeCall(state.player?.getVideoRect?.bind(state.player));
    if (r && (r.width || r.w) && (r.height || r.h)) {
      const width = r.width || r.w, height = r.height || r.h, b = el.getBoundingClientRect();
      return { x: r.x ?? (r.left-b.left), y: r.y ?? (r.top-b.top), width, height, w:width, h:height };
    }
    const v = state.video, ratio = v?.videoWidth / v?.videoHeight || 16/9;
    const width = Math.min(w,h*ratio), height = width/ratio;
    return { x:(w-width)/2, y:(h-height)/2, width, height, w:width, h:height };
  }
  function context(canvas) {
    const dpr = W.devicePixelRatio || 1, w = canvas.clientWidth, h = canvas.clientHeight;
    if (canvas.width !== Math.round(w*dpr) || canvas.height !== Math.round(h*dpr)) {
      canvas.width = Math.round(w*dpr); canvas.height = Math.round(h*dpr);
    }
    const ctx = canvas.getContext('2d');
    ctx.setTransform(dpr,0,0,dpr,0,0); ctx.clearRect(0,0,w,h);
    return ctx;
  }
  function drawGuides(r) {
    const c = context($('.sr-guides')), g = state.guide;
    if (!g) return;
    c.strokeStyle = '#ffffff90'; c.lineWidth = 1; c.setLineDash([5,4]);
    if (g === 3) {
      c.beginPath();
      for (const k of [1/3,2/3]) {
        c.moveTo(r.x+r.w*k,r.y); c.lineTo(r.x+r.w*k,r.y+r.h);
        c.moveTo(r.x,r.y+r.h*k); c.lineTo(r.x+r.w,r.y+r.h*k);
      }
      c.stroke();
    } else {
      const ratio = g===1 ? 16/9 : 2.39, w = Math.min(r.w,r.h*ratio), h = w/ratio;
      c.strokeRect(r.x+(r.w-w)/2,r.y+(r.h-h)/2,w,h);
    }
  }
  function paint(t) {
    const s = state, r = rect(), canvas = $('.dw-sr-draw'), c = context(canvas);
    if (!r.w || !r.h) return;
    drawGuides(r);
    const curF = frame(t);
    const isPlaying = s.reverse || (s.video ? !s.video.paused : s.player?.isPlaying?.());
    const active = N.activeAt(s.card, t, s.fps, s.info.versionId) || [];
    const ids = new Set(active.map(n => String(n.id)));
    $$('.sr-note').forEach(el => el.classList.toggle('active', ids.has(el.dataset.id)));
    c.save(); c.beginPath(); c.rect(r.x, r.y, r.w, r.h); c.clip();
    // 1. Onion-skin ghost frames (only while paused so playback stays crisp)
    if (s.onion && !isPlaying && typeof N.onionFrames === 'function') {
      const ghosts = N.onionFrames(s.card, curF, s.fps, s.info.versionId, 2);
      for (const g of ghosts.prev) {
        N.renderStrokes(c, strokes(g.note), r, { tintColor: '#ff5c7c', alpha: g.dist === 1 ? 0.34 : 0.16 });
      }
      for (const g of ghosts.next) {
        N.renderStrokes(c, strokes(g.note), r, { tintColor: '#38bdf8', alpha: g.dist === 1 ? 0.30 : 0.14 });
      }
    }
    // 2. Active frame / range annotations (strictly bound to current frame!)
    for (const n of active) {
      if (s.edit != null && n.id == s.edit) continue;
      const url = n.drawOver || n.drawOverUrl || n.drawOverImage || n.drawOverDataUrl;
      if (typeof url === 'string' && url) {
        let layer = s.images.get(url);
        if (!layer) {
          layer = D.createElement('canvas'); layer.width = Math.ceil(r.w); layer.height = Math.ceil(r.h);
          s.images.set(url, layer);
          const rr = { x:0, y:0, w:layer.width, h:layer.height, width:layer.width, height:layer.height };
          Promise.resolve(N.renderDrawOverImage(layer.getContext('2d'), url, rr)).then(() => { s.dirty = true; }).catch(() => {});
        }
        c.drawImage(layer, r.x, r.y, r.w, r.h);
      }
      if (strokes(n).length) N.renderStrokes(c, strokes(n), r);
    }
    // 3. Live in-progress stroke (or strokes of note currently being edited)
    if (s.edit != null && s.draft.length) N.renderStrokes(c, s.draft, r);
    else if (s.stroke) N.renderStrokes(c, [s.stroke], r);
    c.restore();
  }
  function point(e) {
    const b = $('.dw-sr-draw').getBoundingClientRect(), r = rect();
    const x = (e.clientX-b.left-r.x)/r.w, y = (e.clientY-b.top-r.y)/r.h;
    return { x:clamp(x,0,1), y:clamp(y,0,1), inside:x>=0&&x<=1&&y>=0&&y<=1 };
  }
  function resolveInkRange(curF) {
    const holdVal = $('.sr-hold')?.value || '1';
    if (holdVal === 'range' && interval()) {
      return { f: frame(state.in), outF: Math.max(frame(state.in), frame(state.out)) };
    }
    const n = Math.max(1, parseInt(holdVal, 10) || 1);
    return { f: curF, outF: n > 1 ? (curF + n - 1) : null };
  }
  function frameHist(f) {
    const key = Math.max(0, Math.trunc(num(f, 0)));
    let h = state.frameHistory.get(key);
    if (!h) { h = { undo: [], redo: [] }; state.frameHistory.set(key, h); }
    return h;
  }
  function bindDrawing() {
    const c = $('.dw-sr-draw');
    c.onpointerdown = e => {
      const s = state, p = point(e);
      if (e.button !== 0 || !p.inside || s.pointer != null || s.tool < 0) return;
      pause(); e.preventDefault();
      try { root?.focus?.({ preventScroll: true }); } catch {}
      try { c.setPointerCapture(e.pointerId); } catch {} s.pointer = e.pointerId;
      s.strokeFrame = frame(time());
      const type = ['pen','arrow','rect'][s.tool], pt = [p.x, p.y];
      s.stroke = { tool: type, color: s.color, width: 3, pts: [pt, [p.x, p.y]] };
      if (s.edit != null) {
        s.draft.push(s.stroke);
        s.draftUndo.push({ kind: 'stroke' });
        s.draftRedo = [];
      }
      s.dirty = true;
      syncFrameUI();
    };
    c.onpointermove = e => {
      const s = state;
      if (!s?.stroke || e.pointerId !== s.pointer) return;
      const p = point(e), pt = [p.x, p.y], st = s.stroke;
      if (st.tool === 'pen') st.pts.push(pt); else st.pts[1] = pt;
      s.dirty = true;
      syncFrameUI();
    };
    const commitInk = e => {
      const s = state;
      if (!s || s.pointer !== e.pointerId) return;
      const finished = s.stroke;
      s.pointer = null;
      s.stroke = null;
      if (finished && s.edit == null && typeof N.addFrameStroke === 'function') {
        const curF = s.strokeFrame ?? frame(time());
        const { f, outF } = resolveInkRange(curF);
        const cat = $('.sr-category')?.value || (s.card._studyId ? 'study' : 'acting');
        N.addFrameStroke(s.card, {
          frame: f, outFrame: outF, fps: s.fps,
          versionId: s.info.versionId, category: cat, stroke: finished
        });
        const h = frameHist(curF);
        h.undo.push({ kind: 'stroke' });
        h.redo = [];
        renderNotes();
      }
      s.dirty = true;
      syncFrameUI();
    };
    c.onpointerup = c.onpointercancel = c.onlostpointercapture = commitInk;
  }
  function tools() {
    const s = state;
    for (let i=0;i<3;i++) action(`tool${i}`).classList.toggle('on',s.tool===i);
    COLORS.forEach((v,i) => action(`color${i}`).classList.toggle('on',s.color===v));
    $('.dw-sr-draw').classList.toggle('drawing',s.tool>=0);
    action('guide').textContent=`安全框：${GUIDES[s.guide]}`;
    action('onion')?.classList.toggle('on',!!s.onion);
    action('loop').classList.toggle('on',s.loop);
    action('in').classList.toggle('on',s.in!=null); action('out').classList.toggle('on',s.out!=null);
    s.dirty=true;
  }
  const isPlayingNow = () => !!(state && (state.reverse || (state.video ? (!state.video.paused && !state.video.ended) : state.player?.isPlaying?.())));
  function pause() {
    const s = state; if (!s) return;
    s.reverse=0; s.dirty=true;
    if (s.video) s.video.pause(); else s.player?.pause?.();
  }
  function play(fromScrub = false) {
    const s = state; s.reverse=0; s.dirty=true;
    if (!fromScrub && s.loop && interval() && (time()<s.in || time()>=s.out)) seek(s.in);
    const p = s.video ? s.video.play() : s.player?.play?.();
    p?.catch?.(err => { if (state===s && err.name!=='AbortError') notify('无法播放：'+err.message,'error'); });
  }
  function syncFrameUI() {
    const s = state; if (!s) return;
    const t = time(), d = duration(), f = frame(t);
    s.lastDuration = d; s.lastFrame = f; s.dirty = false;
    $('.sr-tc').textContent = `${tc(t)} · f${String(f).padStart(4,'0')} @ ${s.fps}fps`;
    $('.sr-at').textContent = interval() ? `[${tc(s.in)} → ${tc(s.out)}]` : `${tc(t)} · f${f}`;
    const sel = $('.sr-selection'); sel.hidden = !interval() || !d;
    if (!sel.hidden) { sel.style.left = `${s.in/d*100}%`; sel.style.width = `${(s.out-s.in)/d*100}%`; }
    const bar = $('.sr-seek'); bar.max = d || 1; if (!s.scrubbing) bar.value = t;
    const playing = s.reverse || (s.video ? !s.video.paused : s.player?.isPlaying?.());
    action('play').textContent = playing ? '⏸' : '▶';
    action('mute').textContent = s.video?.muted || s.video?.volume === 0 ? '🔇' : '🔊';
    paint(t);
  }
  function seek(t) {
    const s=state, d=duration(); t=clamp(num(t),0,d || 1e9);
    if (s.video) { try { s.video.currentTime=t; } catch {} }
    else if (s.player?.seek) s.player.seek(t); else s.player?.seekTo?.(t);
    s.dirty=true; syncFrameUI();
  }
  function step(n) {
    pause();
    const targetF = Math.max(0, frame(time()) + n);
    const d = duration();
    const targetSec = d > 0 ? clamp((targetF + 0.5) / state.fps, 0, Math.max(0, d - 0.001)) : (targetF + 0.5) / state.fps;
    seek(targetSec);
  }
  function jumpMarker(dir) {
    const s = state; if (!s) return;
    const curF = frame(time());
    const frames = [...new Set(s.notes.map(n => Math.trunc(num(n.frame, frame(startOf(n))))))].sort((a, b) => a - b);
    if (!frames.length) return notify('暂无批注或涂鸦帧');
    const target = dir > 0 ? frames.find(f => f > curF) : [...frames].reverse().find(f => f < curF);
    if (target == null) return notify(dir > 0 ? '已是最后一处标注帧' : '已是第一处标注帧');
    pause();
    const d = duration();
    seek(d > 0 ? clamp((target + 0.5) / s.fps, 0, Math.max(0, d - 0.001)) : (target + 0.5) / s.fps);
  }
  function toggle() { if (state.reverse || (state.video ? !state.video.paused : state.player?.isPlaying?.())) pause(); else play(); }
  function tick(now) {
    const s=state; if (!s) return;
    raf=requestAnimationFrame(tick);
    if (s.reverse && now-s.lastReverse>=1000/s.fps) {
      const dt=(now-s.lastReverse)/1000; s.lastReverse=now;
      const t=time()-dt*s.reverse;
      if (t<=0) { seek(0); pause(); } else seek(t);
    }
    let t=time(), d=duration();
    if (s.loop && interval() && !s.reverse && (!s.video?.paused || s.video?.ended) && t>=s.out-0.001) {
      seek(s.in); if (s.video?.ended || s.video?.paused) play(); t=s.in;
    }
    const f=frame(t);
    if (s.lastDuration!==d) { s.lastDuration=d; renderRail(); s.dirty=true; }
    if (s.lastFrame!==f || s.dirty) {
      s.lastFrame=f; s.dirty=false;
      $('.sr-tc').textContent=`${tc(t)} · f${String(f).padStart(4,'0')} @ ${s.fps}fps`;
      $('.sr-at').textContent=interval()?`[${tc(s.in)} → ${tc(s.out)}]`:`${tc(t)} · f${f}`;
      const sel=$('.sr-selection'); sel.hidden=!interval() || !d;
      if (!sel.hidden) { sel.style.left=`${s.in/d*100}%`; sel.style.width=`${(s.out-s.in)/d*100}%`; }
      paint(t);
    }
    const bar=$('.sr-seek'); bar.max=d||1; if (!s.scrubbing) bar.value=t;
    const playing=s.reverse || (s.video ? !s.video.paused : s.player?.isPlaying?.());
    action('play').textContent=playing?'⏸':'▶';
    action('mute').textContent=s.video?.muted || s.video?.volume===0?'🔇':'🔊';
  }
  function resetEditor() {
    const s=state; s.edit=null; s.draft=[]; s.draftUndo=[]; s.draftRedo=[]; s.stroke=null; s.pointer=null;
    $('.sr-text').value=''; $('.sr-mode').textContent='新建批注'; action('cancel').hidden=true;
    $('.sr-category').value=s.card._studyId?'study':categories()[0]?.id || '';
    s.dirty=true;
  }
  async function persist(s) {
    if (s.card._studyId) {
      const item={...s.card,id:s.card._studyId,name:s.info.title,url:s.card.localPath?'':s.info.url,path:s.card.localPath||''};
      await N.saveStudyItem(item);
    }
    W.dispatchEvent(new CustomEvent('dw-review-notes-changed',{detail:{card:s.card,versionId:s.info.versionId}}));
  }
  async function saveNote() {
    const s=state, text=$('.sr-text').value.trim();
    const curF = frame(time());
    const existingSameFrame = s.edit != null
      ? s.notes.find(n => n.id == s.edit)
      : (!interval() ? s.notes.find(n => n.frame === curF && (n.outFrame == null || n.outFrame <= n.frame)) : null);
    const keepStrokes = s.edit != null ? structuredClone(s.draft) : structuredClone(strokes(existingSameFrame || {}));
    if (!text && !keepStrokes.length) return notify('请输入意见或在当前帧绘制涂鸦');
    const t = interval() ? s.in : (curF / s.fps);
    const outT = interval() ? s.out : (existingSameFrame?.outTime ?? null);
    const outF = interval() ? frame(s.out) : (existingSameFrame?.outFrame ?? null);
    const cat = $('.sr-category').value;
    const patch = {
      ...(existingSameFrame || {}),
      versionId: s.info.versionId,
      time: t, outTime: outT,
      frame: interval() ? frame(s.in) : curF, outFrame: outF,
      fps: s.fps, category: cat, text, strokes: keepStrokes
    };
    if (existingSameFrame?.id != null) patch.id = existingSameFrame.id;
    action('save').disabled = true;
    try {
      await N.upsert(s.card, patch); await persist(s);
      if (state === s) { resetEditor(); renderNotes(); syncFrameUI(); notify('批注已保存', 'success'); }
    } finally { if (state === s) action('save').disabled = false; }
  }
  function jump(n, edit = false) {
    pause();
    const f = Number.isFinite(Number(n.frame)) ? Math.trunc(Number(n.frame)) : frame(startOf(n));
    const d = duration();
    seek(d > 0 ? clamp((f + 0.5) / state.fps, 0, Math.max(0, d - 0.001)) : startOf(n));
    state.dirty = true;
    if (!edit) return;
    const s = state; s.edit = n.id; s.draft = structuredClone(strokes(n)); s.draftUndo = []; s.draftRedo = [];
    s.in = endOf(n) > startOf(n) ? startOf(n) : null; s.out = s.in == null ? null : endOf(n);
    $('.sr-category').value = catId(n); $('.sr-text').value = body(n);
    $('.sr-drawer').hidden = false; $('.sr-mode').textContent = '编辑批注'; action('cancel').hidden = false;
    $('.sr-text').focus(); tools(); syncFrameUI();
  }
  function navigate(dir) {
    const s=state;
    for (let i=s.index+dir;i>=0 && i<s.ids.length;i+=dir) {
      const card=cardOf(s.ids[i]);
      if (resolveVideoInfo(card).isVideo) return open({card,ids:s.ids,index:i,stage:s.stage});
    }
    notify(dir<0?'已是第一条视频':'已是最后一条视频');
  }
  async function dispatch(a,n) {
    const s=state; if (!s) return;
    if (/^tool\d$/.test(a)) { const i=+a.slice(-1); s.tool=s.tool===i?-1:i; tools(); return; }
    if (/^color\d$/.test(a)) { s.color=COLORS[+a.slice(-1)]; if(s.tool<0)s.tool=0; tools(); return; }
    switch(a) {
      case 'close': return close();
      case 'prev': return navigate(-1);
      case 'next': return navigate(1);
      case 'guide': s.guide=(s.guide+1)%4; break;
      case 'onion': s.onion=!s.onion; notify(s.onion?'涂鸦洋葱皮已开（红=前帧 / 蓝=后帧）':'涂鸦洋葱皮已关'); break;
      case 'undo': {
        if (s.pointer != null) return;
        if (s.edit != null) {
          const op = s.draftUndo.pop();
          if (op?.kind === 'clear') {
            s.draftRedo.push({ kind: 'clear', prev: structuredClone(s.draft) });
            s.draft = structuredClone(op.prev || []);
          } else if (s.draft.length) {
            const popped = s.draft.pop();
            s.draftRedo.push({ kind: 'stroke', stroke: structuredClone(popped) });
          } else {
            notify('当前批注暂无可撤销的涂鸦');
            return;
          }
        } else {
          const curF = frame(time()), h = frameHist(curF);
          const top = h.undo.at(-1);
          if (top?.kind === 'clear' && typeof N.restoreFrameStrokes === 'function') {
            h.undo.pop();
            if (N.restoreFrameStrokes(s.card, top.items, s.fps)) {
              h.redo.push({ kind: 'clear', items: top.items });
              renderNotes();
            }
          } else {
            const popped = N.undoFrameStroke?.(s.card, curF, s.fps, s.info.versionId);
            if (popped) {
              if (top?.kind === 'stroke') h.undo.pop();
              if (popped && typeof popped === 'object' && popped.stroke) {
                h.redo.push({ kind: 'stroke', item: popped });
              }
              renderNotes();
            } else {
              notify('当前帧暂无可撤销的涂鸦');
              return;
            }
          }
        }
        break;
      }
      case 'redo': {
        if (s.pointer != null) return;
        if (s.edit != null) {
          const op = s.draftRedo.pop();
          if (!op) { notify('当前批注暂无可重做的涂鸦'); return; }
          if (op.kind === 'clear') {
            s.draftUndo.push({ kind: 'clear', prev: structuredClone(s.draft) });
            s.draft = [];
          } else if (op.kind === 'stroke' && op.stroke) {
            s.draft.push(structuredClone(op.stroke));
            s.draftUndo.push({ kind: 'stroke' });
          }
        } else {
          const curF = frame(time()), h = frameHist(curF);
          const op = h.redo.pop();
          if (!op) { notify('当前帧暂无可重做的涂鸦'); return; }
          if (op.kind === 'stroke' && op.item?.stroke && typeof N.addFrameStroke === 'function') {
            N.addFrameStroke(s.card, {
              frame: op.item.frame,
              outFrame: op.item.outFrame ?? null,
              fps: s.fps,
              versionId: op.item.versionId ?? s.info.versionId,
              category: op.item.category || ($('.sr-category')?.value || (s.card._studyId ? 'study' : 'acting')),
              stroke: structuredClone(op.item.stroke),
              noteId: op.item.noteId ?? null
            });
            h.undo.push({ kind: 'stroke' });
            renderNotes();
          } else if (op.kind === 'clear') {
            const cleared = N.clearFrameStrokes?.(s.card, curF, s.fps, s.info.versionId);
            h.undo.push({ kind: 'clear', items: cleared?.items?.length ? cleared.items : op.items });
            renderNotes();
          }
        }
        break;
      }
      case 'clear': {
        if (s.pointer != null) return;
        if (s.edit != null) {
          if (!s.draft.length) return;
          s.draftUndo.push({ kind: 'clear', prev: structuredClone(s.draft) });
          s.draftRedo = [];
          s.draft = [];
        } else {
          const curF = frame(time());
          const cleared = N.clearFrameStrokes?.(s.card, curF, s.fps, s.info.versionId);
          if (cleared) {
            if (cleared?.items?.length) {
              const h = frameHist(curF);
              h.undo.push({ kind: 'clear', items: cleared.items });
              h.redo = [];
            }
            renderNotes();
          }
        }
        break;
      }
      case 'prevMark': return jumpMarker(-1);
      case 'nextMark': return jumpMarker(1);
      case 'drawer': $('.sr-drawer').hidden=!$('.sr-drawer').hidden; break;
      case 'import': return importVideo();
      case 'copy': {
        const md=await N.exportMarkdown(s.card,s.notes,{title:s.info.title,fps:s.fps,versionId:s.info.versionId});
        await navigator.clipboard.writeText(String(md)); return notify('批注 Markdown 已复制','success');
      }
      case 'pass': case 'revise': case 'review': {
        if (s.card._studyId) return;
        if (!W.DW_REVIEW_PRO?.triageCard) return notify('当前环境未加载裁决模块');
        const map = { pass: 'pass', revise: 'rev', review: 'stale' };
        W.DW_REVIEW_PRO.triageCard(s.card, map[a] || a, false);
        navigate(1);
        return;
      }
      case 'save': return saveNote();
      case 'cancel': resetEditor(); break;
      case 'jump': if(n) jump(n); break;
      case 'edit': if(n) jump(n,true); break;
      case 'status': case 'delete':
        if (!n) return;
        if (a==='delete' && !W.confirm('确定删除该条批注？')) return;
        await (a==='delete'?N.remove(s.card,n.id):N.toggleStatus(s.card,n.id));
        await persist(s); if(state!==s)return;
        if(a==='delete' && s.edit==n.id)resetEditor(); renderNotes(); break;
      case 'home': {
        const wasPlaying = isPlayingNow();
        seek(0);
        if (wasPlaying) play(true);
        break;
      }
      case 'back': step(-1); break;
      case 'forward': step(1); break;
      case 'play': toggle(); break;
      case 'in': s.in=time(); if(s.out<=s.in)s.out=null; break;
      case 'out': s.out=time(); if(s.in>=s.out)s.in=null; break;
      case 'loop': if(!interval())return notify('请先设置有效的入点和出点'); s.loop=!s.loop; break;
      case 'reset': s.in=s.out=null; s.loop=false; break;
      case 'mute': if(s.video)s.video.muted=!s.video.muted; else s.player?.toggleMute?.(); break;
    }
    tools(); syncFrameUI();
  }
  const run = (a,n) => dispatch(a,n).catch(e => notify(e?.message || '操作失败','error'));
  function keydown(e) {
    if (!state || e.isComposing) return;
    const isTextInput = !!e.target?.closest?.('textarea,input:not([type=range]):not([type=checkbox]):not([type=radio]):not([type=button]),[contenteditable=true]');
    const isInput = isTextInput || !!e.target?.closest?.('select');
    const k = String(e.key || '').toLowerCase(), s = state;
    if ((e.ctrlKey || e.metaKey) && !e.altKey) {
      if (isTextInput) return;
      const isZ = k === 'z' || e.code === 'KeyZ';
      const isY = k === 'y' || e.code === 'KeyY';
      if (isZ) {
        e.preventDefault(); e.stopImmediatePropagation();
        run(e.shiftKey ? 'redo' : 'undo');
        return;
      }
      if (isY && !e.shiftKey) {
        e.preventDefault(); e.stopImmediatePropagation();
        run('redo');
        return;
      }
      return;
    }
    if (e.altKey || isInput) return;
    const map={' ':'play',escape:'close',i:'in',o:'out',d:'tool0',g:'onion',',':'prevMark','.':'nextMark','1':'pass','2':'revise','3':'review'};
    if (!(k in map) && !['arrowleft','arrowright','j','k','l','m'].includes(k)) return;
    e.preventDefault(); e.stopImmediatePropagation();
    if(e.repeat && !k.startsWith('arrow'))return;
    if(k.startsWith('arrow'))step((k==='arrowleft'?-1:1)*(e.shiftKey?10:1));
    else if(k==='m') { $('.sr-drawer').hidden=false; $('.sr-text').focus(); }
    else if(k==='k')pause();
    else if(k==='j') { const speed=s.reverse; pause(); s.reverse=Math.min(4,speed?speed*2:1); s.lastReverse=performance.now(); }
    else if(k==='l') { const v=s.video; if(v){v.playbackRate=!v.paused?Math.min(2,v.playbackRate+.5):1;$('.sr-rate').value=v.playbackRate;} play(); }
    else run(map[k]);
  }
  function bindUI() {
    root.onclick=e=>{
      const el=e.target.closest('[data-a]'), row=e.target.closest('[data-id]');
      const n=row && state.notes.find(x=>String(x.id)===row.dataset.id);
      if(el)run(el.dataset.a,n); else if(n)jump(n);
    };
    $('.sr-filter').onchange=$('.sr-unresolved').onchange=renderNotes;
    const seekBar = $('.sr-seek');
    const finishScrub = () => {
      const s = state;
      if (!s || !s.scrubbing) return;
      s.scrubbing = false;
      const shouldResume = !!s.resumeAfterScrub;
      const resumeRev = s.resumeReverse || 0;
      s.resumeAfterScrub = false;
      s.resumeReverse = 0;
      W.removeEventListener('pointerup', finishScrub, true);
      W.removeEventListener('pointercancel', finishScrub, true);
      const targetVal = Number(seekBar.value);
      if (Number.isFinite(targetVal) && Math.abs(time() - targetVal) > 0.005) {
        seek(targetVal);
      }
      if (shouldResume) {
        if (resumeRev) { s.reverse = resumeRev; s.lastReverse = performance.now(); }
        else play(true);
      }
      syncFrameUI();
    };
    state.finishScrub = finishScrub;
    seekBar.onpointerdown = e => {
      const s = state; if (!s) return;
      const wasReverse = s.reverse || 0;
      const wasPlaying = isPlayingNow();
      s.scrubbing = true;
      s.resumeAfterScrub = wasPlaying;
      s.resumeReverse = wasReverse;
      if (wasPlaying) pause();
      try { seekBar.setPointerCapture(e.pointerId); } catch {}
      W.addEventListener('pointerup', finishScrub, true);
      W.addEventListener('pointercancel', finishScrub, true);
    };
    seekBar.oninput = e => { seek(+e.target.value); };
    seekBar.onchange = seekBar.onpointercancel = seekBar.onpointerup = finishScrub;
    $('.sr-rate').onchange=e=>{if(state.video)state.video.playbackRate=+e.target.value;else state.player?.setPlaybackRate?.(+e.target.value);};
    $('.sr-volume').oninput=e=>{const v=state.video;if(v){v.volume=+e.target.value;v.muted=false;}else state.player?.setVolume?.(+e.target.value);};
    $('.sr-stage').ondblclick=()=>{if(state.tool<0)toggle();};
    bindDrawing(); W.addEventListener('keydown',keydown,true);
    observer=new ResizeObserver(()=>{if(state)state.dirty=true;}); observer.observe($('.sr-stage'));
  }
  async function mountPlayer(s) {
    let url=s.info.url, path=s.card.localPath || s.card.filePath;
    if(path && W.dwDesktop?.resolveLocalPath && !/^(blob:|https?:|data:)/i.test(url)) {
      try {
        const result=await W.dwDesktop.resolveLocalPath(path);
        const p=typeof result==='string'?result:result?.path || result?.url;
        if(p && (url===fileURL(path) || !/^(file:|app:)/i.test(url)))url=fileURL(p);
      } catch {}
    }
    if(state!==s)return;
    const host=$('.sr-video');
    const player=await E.createPlayer(host,{url,src:url,fps:s.fps,controls:false,autoplay:false,grade:E.defaultGrade(),card:s.card,versionId:s.info.versionId});
    if(state!==s){player?.destroy?.();return;}
    s.player=player;
    player?.on?.('statechange', st => {
      if (state === s && st?.fps > 0 && st.fps !== s.fps) { s.fps = st.fps; s.dirty = true; }
    });
    let v=player?.video || player?.videoEl || player?.getVideo?.() || host.querySelector('video');
    if(!v && !player?.play){v=D.createElement('video');host.appendChild(v);}
    if(v instanceof HTMLVideoElement) {
      s.video=v; v.controls=false; v.playsInline=true; v.preload='auto';
      v.addEventListener('loadedmetadata',()=>{if(state===s){s.dirty=true;renderRail();syncFrameUI();}});
      v.addEventListener('loadeddata',()=>{if(state===s){s.dirty=true;syncFrameUI();}});
      v.addEventListener('seeked',()=>{if(state===s){s.dirty=true;syncFrameUI();}});
      v.addEventListener('play',()=>{if(state===s){s.dirty=true;syncFrameUI();}});
      v.addEventListener('pause',()=>{if(state===s){s.dirty=true;syncFrameUI();}});
      v.addEventListener('error',()=>{if(state===s){$('.sr-error').hidden=false;$('.sr-error').textContent='影片加载失败，请检查文件路径与视频编码。';}});
      if(!v.getAttribute('src') && !v.querySelector('source'))v.src=url;
      $('.sr-volume').value=v.volume;
    } else if(player?.load)await player.load(url);
    else if(player?.setSource)await player.setSource(url);
    if(state===s){s.dirty=true;renderNotes();}
  }
  function hideLightbox() {
    const lb=D.getElementById('lightbox'); if(!lb)return;
    lightboxState={el:lb,display:lb.style.getPropertyValue('display'),priority:lb.style.getPropertyPriority('display')};
    lb.querySelectorAll('video,audio').forEach(v=>v.pause());
    if(typeof W.lbClose==='function')safeCall(W.lbClose);
    else if(typeof W.closeLightbox==='function')safeCall(W.closeLightbox);
    lb.style.setProperty('display','none','important');
  }
  function close() {
    const s=state;if(!s)return;
    try { N.flush?.(s.card); } catch {}
    state=null;epoch++;cancelAnimationFrame(raf);observer?.disconnect();
    W.removeEventListener('keydown',keydown,true);
    if (s.finishScrub) {
      W.removeEventListener('pointerup', s.finishScrub, true);
      W.removeEventListener('pointercancel', s.finishScrub, true);
    }
    safeCall(s.video?.pause?.bind(s.video));safeCall(s.player?.destroy?.bind(s.player));
    if(!s.player?.destroy)safeCall(s.player?.dispose?.bind(s.player));
    if(s.video){s.video.removeAttribute('src');safeCall(s.video.load.bind(s.video));}
    if(s.objectURL)URL.revokeObjectURL(s.objectURL);
    root?.remove();root=null;D.body.style.overflow=oldOverflow||'';
    try{W.DWScoreSlot?.schedule?.();W.__dwSyncEmbedOverlay?.();}catch{}
    if(lightboxState){
      const {el,display,priority}=lightboxState;
      if(display && display!=='none' && !el.hidden && !W.lbClose && !W.closeLightbox)el.hidden=true;
      el.style.setProperty('display',display,priority);lightboxState=null;
    }
    if(oldFocus?.isConnected)safeCall(oldFocus.focus.bind(oldFocus),{preventScroll:true});
  }
  function open(opts={}) {
    const card=cardOf(opts.card || opts.cardId), info=resolveVideoInfo(card);
    if(!info.isVideo){notify('未找到可播放的视频','error');return false;}
    if(state)close();
    injectCSS();oldFocus=D.activeElement;oldOverflow=D.body.style.overflow;hideLightbox();
    const ids=Array.isArray(opts.ids)&&opts.ids.length?opts.ids:[card.id??card];
    const index=Number.isInteger(opts.index)?opts.index:Math.max(0,ids.findIndex(x=>x===card || (x?.id??x)==card.id));
    const fps=clamp(num(card.fps || card.frameRate || safeCall(W.curProject)?.fps,24)||24,1,240);
    const s=state={card,info,ids,index,fps,stage:opts.stage??stageId(),token:++epoch,notes:[],draft:[],draftUndo:[],draftRedo:[],frameHistory:new Map(),images:new Map(),
      tool:-1,color:COLORS[0],guide:0,onion:false,in:null,out:null,loop:false,reverse:0,dirty:true,lastFrame:-1,objectURL:opts.objectURL};
    root=D.createElement('div');root.id='dw_screening_room';root.dataset.dwOverlay='1';root.tabIndex=-1;
    root.setAttribute('role','dialog');root.setAttribute('aria-modal','true');root.setAttribute('aria-label','拉片审片室');
    root.innerHTML=markup();D.body.appendChild(root);D.body.style.overflow='hidden';
    try{W.DWScoreSlot?.schedule?.();W.__dwSyncEmbedOverlay?.();}catch{}
    $('.sr-title').textContent=info.title;$('.sr-title').title=info.title;
    $('.sr-version').textContent=card._studyId?'拉片学习':info.versionId==null?'':`V · ${info.versionId}`;
    $('.sr-triage').hidden=!!card._studyId;
    action('prev').disabled=index<=0;action('next').disabled=index>=ids.length-1;
    if(card._studyId && !$('.sr-category option[value="study"]'))$('.sr-category').add(new Option('拉片笔记','study'));
    bindUI();resetEditor();tools();renderNotes();root.focus({preventScroll:true});
    raf=requestAnimationFrame(tick);
    mountPlayer(s).catch(err=>{if(state===s){$('.sr-error').hidden=false;$('.sr-error').textContent='播放器初始化失败：'+err.message;}});
    return true;
  }
  async function openStudyVideo(info={}) {
    let path=info.path || info.filePath || '', url=info.url || '';
    if(path && (!url || /^file:/i.test(url)) && W.dwDesktop?.registerStudyVideo){
      try{
        const reg=await W.dwDesktop.registerStudyVideo({path});
        if(reg?.ok && reg.url){ url=reg.url; if(reg.fps) info={...info,fps:reg.fps}; }
      }catch{}
    }
    if(!url) url=fileURL(path);
    if(!url){ notify('无法读取影片文件，请重新导入','error'); return false; }
    const id=info.studyId || info.id || (path?`study:${path}`:`study:${uid()}`);
    const name=info.title || info.name || path.split(/[\\/]/).pop() || '拉片学习';
    const card={...info,id,_studyId:id,name,title:name,type:'video',mediaUrl:url,localPath:path,versionId:info.versionId??id};
    const stored=await N.saveStudyItem({...card,url:info.objectURL?'':url,path});
    if(stored && typeof stored==='object')Object.assign(card,stored,{id,_studyId:id,mediaUrl:url,localPath:path});
    return open({card,ids:[card],index:0,objectURL:info.objectURL});
  }
  async function importVideo() {
    if(W.dwDesktop?.pickStudyVideo){
      const r=await W.dwDesktop.pickStudyVideo();
      if(!r || r.canceled || r.cancelled)return;
      return openStudyVideo(typeof r==='string'?{path:r}:r);
    }
    const input=D.createElement('input');input.type='file';input.accept='video/*';
    input.onchange=async()=>{
      const f=input.files?.[0];if(!f)return;
      const url=URL.createObjectURL(f);
      try{await openStudyVideo({id:`study:${f.name}:${f.size}:${f.lastModified}`,name:f.name,url,objectURL:url});}
      catch(e){URL.revokeObjectURL(url);notify(e.message,'error');}
    };
    input.click();
  }
  function installHooks() {
    for(const key of ['openLightboxForCard','lbOpen']){
      const original=W[key];if(typeof original!=='function' || original.__dwScreeningRoom)continue;
      function wrapped(...args){
        let card,ids,index;
        const [a,b,c]=args;
        const B = typeof BOARDS !== 'undefined' ? BOARDS : W.BOARDS;
        if(typeof a==='string' && typeof b==='string' && (B?.[a] || cardOf(b))){
          card=cardOf(b);
          if(B?.[a]){
            ids=typeof W.displayedBoardIds==='function'?W.displayedBoardIds(a):(typeof W.boardIds==='function'?W.boardIds(a):undefined);
            index=Array.isArray(ids)?ids.indexOf(b):0;
          }
        } else if(Array.isArray(a)){ids=a;index=Number.isInteger(b)?b:0;card=cardOf(ids[index]);}
        else if(a?.card || a?.cardId || (a?.ids && a?.index!=null)){
          ids=a.ids;index=a.index;card=cardOf(a.card || a.cardId || ids?.[index]);
        } else {
          ids=Array.isArray(b)?b:Array.isArray(c)?c:undefined;
          index=Number.isInteger(c)?c:Number.isInteger(b)?b:undefined;
          card=cardOf(a);
          if(key==='lbOpen' && Number.isInteger(a) && Array.isArray(b)){index=a;card=cardOf(b[a]);}
          if(!card && ids && index!=null)card=cardOf(ids[index]);
        }
        if(card && resolveVideoInfo(card).isVideo){
          W.DW_REVIEW_STUDIO.open({card,ids,index:Math.max(0,index||0),stage:stageId()});return true;
        }
        return Reflect.apply(original,this,args);
      }
      Object.defineProperty(wrapped,'__dwScreeningRoom',{value:true});
      Object.defineProperty(wrapped,'original',{value:original});
      try{W[key]=wrapped;}catch{}
      if(key==='lbOpen'){ try{ lbOpen=wrapped; }catch{} }
    }
  }
  W.DW_REVIEW_STUDIO={__installed:true,open,close,openStudyVideo,resolveVideoInfo,installHooks,
    importVideo,isOpen:()=>!!state,getCard:()=>state?.card || null,
    undo:()=>{if(!state)return false;run('undo');return true;},
    redo:()=>{if(!state)return false;run('redo');return true;},
    refresh:()=>{if(state){renderNotes();state.dirty=true;syncFrameUI();}}};
  installHooks();
  if(D.readyState==='loading')D.addEventListener('DOMContentLoaded',installHooks,{once:true});
  W.addEventListener('load',installHooks,{once:true});
  W.addEventListener('pagehide',close);
})();

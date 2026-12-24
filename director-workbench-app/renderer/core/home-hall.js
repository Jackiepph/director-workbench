/*
 * 导演工作台 · Director Workbench (DWB)
 * Copyright (c) 2026 二次元bug
 * Repository: https://github.com/Jackiepph/director-workbench
 * License: PolyForm-Noncommercial-1.0.0 (Non-Commercial Open Source)
 */
/* 首页「项目大厅」（方案 C + 方案 B 继续工作布局） */
(function(){
  if(window.__DW_HOME_HALL_V1__) return;
  window.__DW_HOME_HALL_V1__ = 1;

  const STORE_KEY = 'dw_home_hall_v1';
  const IC = {
    plus:'<path d="M12 5v14M5 12h14"/>',
    folder:'<path d="M3.5 7.5a2 2 0 0 1 2-2h4l2 2h7a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2h-13a2 2 0 0 1-2-2z"/>',
    cal:'<rect x="3.5" y="5" width="17" height="15" rx="2"/><path d="M3.5 10h17M8 3v4M16 3v4"/>',
    lib:'<path d="M4 5h4v14H4zM10 5h4v14h-4zM16.5 5.5l3.5 1-3.5 13-3.5-1z"/>',
    search:'<circle cx="11" cy="11" r="6"/><path d="m20 20-4.5-4.5"/>',
    grid:'<rect x="4" y="4" width="7" height="7" rx="1"/><rect x="13" y="4" width="7" height="7" rx="1"/><rect x="4" y="13" width="7" height="7" rx="1"/><rect x="13" y="13" width="7" height="7" rx="1"/>',
    list:'<path d="M8 6h12M8 12h12M8 18h12M4 6h.01M4 12h.01M4 18h.01"/>',
    pin:'<path d="M9 4h6l-1 6 3 3H7l3-3zM12 13v7"/>',
    film:'<rect x="3.5" y="5" width="17" height="14" rx="2"/><path d="M7.5 5v14M16.5 5v14M3.5 9.5h4M3.5 14.5h4M16.5 9.5h4M16.5 14.5h4"/>',
    bulb:'<path d="M9 18h6M10 21h4M12 3a6 6 0 0 0-3.5 10.9c.6.5 1 1.2 1 2.1h5c0-.9.4-1.6 1-2.1A6 6 0 0 0 12 3z"/>',
    close:'<path d="M6 6l12 12M18 6 6 18"/>',
    check:'<path d="m5 12 5 5 9-9"/>'
  };
  const hIc = (n, s) => `<svg class="hall-ic" viewBox="0 0 24 24"${s?` style="width:${s}px;height:${s}px"`:''} aria-hidden="true">${IC[n]||''}</svg>`;
  const escH = s => (typeof esc === 'function') ? esc(s) : String(s==null?'':s).replace(/[&<>"']/g, c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const isNarrow = () => window.innerWidth < 1366;

  function loadState(){
    const def = { lastId:null, filter:'all', sort:'recent', view:'grid', drawerClosed:false };
    try{
      const raw = JSON.parse(localStorage.getItem(STORE_KEY) || '{}');
      if(raw && typeof raw === 'object'){
        if(typeof raw.lastId === 'string') def.lastId = raw.lastId;
        if(['all','p','i','pin'].includes(raw.filter)) def.filter = raw.filter;
        if(['recent','name','todo'].includes(raw.sort)) def.sort = raw.sort;
        if(['grid','list'].includes(raw.view)) def.view = raw.view;
        if(typeof raw.drawerClosed === 'boolean') def.drawerClosed = raw.drawerClosed;
      }
    }catch(_){}
    return def;
  }
  const H = Object.assign(loadState(), { query:'', narrowOpen:false });
  function saveState(){
    try{
      localStorage.setItem(STORE_KEY, JSON.stringify({
        lastId:H.lastId, filter:H.filter, sort:H.sort, view:H.view, drawerClosed:H.drawerClosed
      }));
    }catch(_){}
  }

  function pinSet(){
    try{
      const arr = JSON.parse(localStorage.getItem('dw_pins_mirror') || '[]');
      return new Set(Array.isArray(arr) ? arr.map(x => String(x || '').trim()) : []);
    }catch(_){ return new Set(); }
  }
  function isPinnedTitle(title){ return pinSet().has(String(title || '').trim()); }

  function shortDate(d){
    if(!d) return '';
    const dt = d instanceof Date ? d : (typeof parseT === 'function' ? parseT(d) : new Date(d));
    if(!dt || isNaN(+dt)) return String(d).slice(0, 16);
    const now = new Date(), p = n => String(n).padStart(2, '0');
    const sameDay = dt.getFullYear()===now.getFullYear() && dt.getMonth()===now.getMonth() && dt.getDate()===now.getDate();
    if(sameDay) return `今天 ${p(dt.getHours())}:${p(dt.getMinutes())}`;
    const yest = new Date(now); yest.setDate(now.getDate()-1);
    if(dt.getFullYear()===yest.getFullYear() && dt.getMonth()===yest.getMonth() && dt.getDate()===yest.getDate())
      return `昨天 ${p(dt.getHours())}:${p(dt.getMinutes())}`;
    return `${p(dt.getMonth()+1)}-${p(dt.getDate())}`;
  }

  function isBlocked(title){
    try{ return typeof window.__DW1910_isBlocked === 'function' && window.__DW1910_isBlocked(title); }
    catch(_){ return false; }
  }

  function allItems(){
    if(typeof IDEAS === 'undefined') return [];
    const seen = new Set(), out = [], order = [];
    if(typeof RECENT !== 'undefined' && Array.isArray(RECENT)){
      for(const r of RECENT) if(r && r[0] && IDEAS[r[0]]) order.push(r[0]);
    }
    for(const k of Object.keys(IDEAS)) if(!order.includes(k)) order.push(k);
    for(const id of order){
      const I = IDEAS[id];
      if(!I || !I.title || isBlocked(I.title)) continue;
      const key = String(I.title).trim().toLowerCase();
      if(!key || seen.has(key)) continue;
      seen.add(key);
      out.push({ id, idea:I, proj:(typeof PROJECTS !== 'undefined' && PROJECTS[id]) || null });
    }
    return out;
  }

  const IMG_RE = /\.(png|webp|jpeg|jpg|gif|avif)(?:[?#].*)?$/i;
  const VID_RE = /\.(mp4|mov|webm|m4v|mkv)(?:[?#].*)?$/i;
  const badSrcs = new Set();
  let badTimer = null;
  function markBadSrc(u){
    if(!u || badSrcs.has(u)) return;
    badSrcs.add(u);
    if(!badTimer && typeof S !== 'undefined' && S.screen === 'start'){
      badTimer = setTimeout(() => { badTimer = null; if(S.screen === 'start') render(); }, 120);
    }
  }

  function cardCoverSrc(c, dir){
    if(!c) return '';
    const pick = u => (u && !badSrcs.has(u)) ? u : '';
    if(dir && /^[a-f0-9]{64}\.png$/.test(c.coverFile || '') && window.dwDesktop?.pathToFileUrl){
      const cu = pick(window.dwDesktop.pathToFileUrl(dir + '/.dw_covers/' + c.coverFile));
      if(cu) return cu;
    }
    const media = c.versions && c.versions.length ? c.versions[c.versions.length-1].media : null;
    const src = c.__dwMainSrc293 || c.mediaUrl || (media && media.url) || '';
    if((IMG_RE.test(src) || /^data:image\//.test(src)) && /^(file:|blob:|data:image\/)/i.test(src)){
      const u = pick(src); if(u) return u;
    }
    if(c.localAbsPath && IMG_RE.test(c.localAbsPath) && window.dwDesktop?.pathToFileUrl){
      const lu = pick(window.dwDesktop.pathToFileUrl(c.localAbsPath));
      if(lu) return lu;
    }
    if(Array.isArray(c.alts)){
      for(const a of c.alts){
        const raw = a && (a.url || (a.path && window.dwDesktop?.pathToFileUrl ? window.dwDesktop.pathToFileUrl(a.path) : ''));
        if(raw && (IMG_RE.test(raw) || /^data:image\//.test(raw)) && /^(file:|blob:|data:image\/)/i.test(raw)){
          const au = pick(raw); if(au) return au;
        }
      }
    }
    return '';
  }

  function hasAnyMedia(c){
    if(!c) return false;
    if(/^[a-f0-9]{64}\.png$/.test(c.coverFile || '')) return true;
    const media = c.versions && c.versions.length ? c.versions[c.versions.length-1].media : null;
    const src = c.__dwMainSrc293 || c.mediaUrl || (media && media.url) || '';
    if(IMG_RE.test(src) || VID_RE.test(src) || /^data:image\//.test(src)) return true;
    if(c.localAbsPath && (IMG_RE.test(c.localAbsPath) || VID_RE.test(c.localAbsPath))) return true;
    if(Array.isArray(c.alts) && c.alts.some(a => a && (IMG_RE.test(a.url||a.path||'') || VID_RE.test(a.url||a.path||'')))) return true;
    return false;
  }

  function projectDir(P, I){
    return (typeof assetCoverRoots !== 'undefined' && P && assetCoverRoots.get(P))
      || (I && I.realRoot) || (P && P.root) || '';
  }

  function projectArtwork(P, limit){
    if(!P || typeof boardIds !== 'function' || typeof CARDS === 'undefined') return [];
    const dir = projectDir(P, IDEAS[P.id]);
    const seen = new Set(), art = [];
    for(const st of ['00','04','05','06','07']){
      for(const key of boardIds(P.boards[st])){
        const c = CARDS[key]; if(!c) continue;
        const src = cardCoverSrc(c, dir);
        if(!src) continue;
        const ident = c.coverFile || src;
        if(seen.has(ident)) continue;
        seen.add(ident);
        const rank = c.coverFile ? 5 : ((c.versions && c.versions.length && c.versions[c.versions.length-1].media) || (c.alts && c.alts.length)) ? 4 : 2;
        art.push({ key, stage:st, src, title:c.title || key, rank });
      }
    }
    return art.sort((a, b) => b.rank - a.rank).slice(0, limit || 3);
  }

  function projectStats(P){
    const all = typeof projCards === 'function' ? projCards(P) : [];
    const sum = !all.length ? summaryCache.get(P.id) : null;
    if(sum){
      const stMap = sum.stages || {};
      let pend = 0, stale = 0, total = Number(sum.cardCount) || 0;
      for(const v of Object.values(stMap)){
        if(!v) continue;
        pend += Number(v.pending) || 0;
        stale += Number(v.stale) || 0;
      }
      const curK = P.curStage || '00';
      const stageList = typeof STAGES !== 'undefined' ? STAGES : [];
      const curStageObj = stageList.find(s => s.k === curK) || { k:curK, n:'创意' };
      const stages = stageList.map(st => {
        const info = stMap[st.k] || {};
        const stTotal = Number(info.total) || 0, stPend = Number(info.pending) || 0, stStale = Number(info.stale) || 0;
        return { k:st.k, n:st.n, total:stTotal, ok:0, pend:stPend, stale:stStale, pct:0, cur:st.k === curK };
      });
      const lastTs = sum.updatedAt ? +new Date(sum.updatedAt) : 0;
      return { all:[], cardCount:total, c:{ pend, stale, rev:0, ok:0 }, missingSb:0, lastTs:isNaN(lastTs)?0:lastTs, curStageObj, stages, pct:0, sbFrames:[] };
    }
    const c = typeof counts === 'function' ? counts(all) : { pend:0, stale:0, rev:0, ok:0 };
    const sbCards = typeof stageCards === 'function' ? stageCards(P, '05') : [];
    const missingSb = sbCards.filter(card => !hasAnyMedia(card)).length;
    let lastTs = 0;
    for(const card of all){
      try{ const t = +modifiedAt(card); if(t > lastTs) lastTs = t; }catch(_){}
    }
    const curK = P.curStage || '00';
    const stageList = typeof STAGES !== 'undefined' ? STAGES : [];
    const curStageObj = stageList.find(s => s.k === curK) || { k:curK, n:'创意' };
    const stages = stageList.map(st => {
      const list = typeof stageCards === 'function' ? stageCards(P, st.k) : [];
      const sc = typeof counts === 'function' ? counts(list) : { pend:0, stale:0, ok:0 };
      const pct = list.length ? Math.round((sc.ok / list.length) * 100) : 0;
      return { k:st.k, n:st.n, total:list.length, ok:sc.ok, pend:sc.pend, stale:sc.stale, pct, cur:st.k === curK };
    });
    const pct = all.length ? Math.round((c.ok / all.length) * 100) : 0;
    return { all, cardCount:all.length, c, missingSb, lastTs, curStageObj, stages, pct, sbFrames: typeof boardIds === 'function' ? boardIds(P.boards['05']) : [] };
  }

  function summaryCoverSrc(sum, dir){
    const raw = sum && typeof sum.cover === 'string' ? sum.cover : '';
    if(!raw) return '';
    const pick = u => (u && !badSrcs.has(u)) ? u : '';
    if(/^[a-f0-9]{64}\.png$/.test(raw) && dir && window.dwDesktop?.pathToFileUrl){
      return pick(window.dwDesktop.pathToFileUrl(dir + '/.dw_covers/' + raw));
    }
    if(IMG_RE.test(raw)){
      if(/^(file:|blob:|data:image\/)/i.test(raw)) return pick(raw);
      if(/^[a-z]:[\\/]/i.test(raw) && window.dwDesktop?.pathToFileUrl) return pick(window.dwDesktop.pathToFileUrl(raw));
    }
    return '';
  }

  function itemCover(it){
    if(it.proj){
      const art = projectArtwork(it.proj, 1);
      if(art.length) return art[0].src;
      const sumCov = summaryCoverSrc(summaryCache.get(it.proj.id), projectDir(it.proj, it.idea));
      if(sumCov) return sumCov;
    }
    const icard = typeof CARDS !== 'undefined' ? CARDS['idea_' + it.id] : null;
    return cardCoverSrc(icard, it.idea.realRoot || '');
  }

  function pickHeroId(items){
    if(!items.length) return null;
    if(H.lastId && PROJECTS[H.lastId] && items.some(x => x.id === H.lastId)) return H.lastId;
    const pins = pinSet();
    const pinnedProj = items.find(x => x.proj && pins.has(x.idea.title));
    if(pinnedProj) return pinnedProj.id;
    const firstProj = items.find(x => x.proj);
    if(firstProj) return firstProj.id;
    if(H.lastId && IDEAS[H.lastId] && items.some(x => x.id === H.lastId)) return H.lastId;
    return items[0].id;
  }

  /* 首页轻量摘要优先：只全量加载主卡与当前选中项目，其余项目读 .dw_summary.json，避免启动全量读盘卡顿 */
  const hydrated = new WeakSet();
  const summaryCache = new Map();
  const summaryRequested = new WeakSet();
  let summaryRenderRaf = 0;
  function scheduleSummaryRender(){
    if(summaryRenderRaf) return;
    summaryRenderRaf = requestAnimationFrame(() => {
      summaryRenderRaf = 0;
      if(typeof S !== 'undefined' && S.screen === 'start' && typeof render === 'function') render();
    });
  }
  function scheduleHydrate(items, heroId, selId){
    const urgent = [heroId, selId].map(id => id && PROJECTS[id]).filter(Boolean);
    if(typeof window.loadProjectPreviewCards === 'function'){
      for(const P of urgent){
        if(!hydrated.has(P)){ hydrated.add(P); try{ window.loadProjectPreviewCards(P); }catch(_){} }
      }
    }
    if(typeof window.dwDesktop?.projectSummary === 'function' && typeof cardStoreProject === 'function'){
      const pending = [];
      for(const it of items){
        const P = it.proj;
        if(!P || hydrated.has(P) || summaryRequested.has(P)) continue;
        summaryRequested.add(P);
        pending.push(
          window.dwDesktop.projectSummary(cardStoreProject(P)).then(res => {
            if(res && res.ok){ summaryCache.set(P.id, res); return true; }
            return false;
          }).catch(() => false)
        );
      }
      if(pending.length){
        Promise.all(pending).then(results => {
          if(results.some(Boolean)) scheduleSummaryRender();
        });
      }
    }
  }

  function renderHero(heroId){
    if(!heroId || !IDEAS[heroId]){
      return `<div class="hall-empty">
        <h2>还没有创意或项目</h2>
        <div>新建一个创意开始制作，或点击「制作库」切换到已有的项目库目录。</div>
        <div class="acts">
          <button type="button" class="btn pr" data-act="newIdea">${hIc('plus')}新建创意</button>
          <button type="button" class="btn" data-act="projectDelivery">${hIc('folder')}选择项目库目录</button>
        </div>
      </div>`;
    }
    const I = IDEAS[heroId], P = PROJECTS[heroId];
    if(!P){
      const icard = CARDS['idea_' + heroId];
      const cov = cardCoverSrc(icard, I.realRoot || '');
      const refs = typeof boardIds === 'function' ? boardIds('idea:'+heroId+':refs').length : 0;
      const mood = typeof boardIds === 'function' ? boardIds('idea:'+heroId+':mood').length : 0;
      const notes = typeof boardIds === 'function' ? boardIds('idea:'+heroId+':notes').length : 0;
      return `<div class="cont-hd">
        <div class="tt"><span class="tag">继续工作</span><h2>${escH(I.title)}</h2><span class="hall-badge mute">创意</span><span class="st">${escH(I.status||'种子')}</span></div>
        <div class="ac">
          ${I.status==='搁置'?'':`<button type="button" class="btn hall-opt" data-act="incubate" data-a="${escH(heroId)}"><span class="txt">孵化成项目…</span></button>`}
          <button type="button" class="btn pr" data-act="openIdea" data-a="${escH(heroId)}">打开创意工作区 <kbd>Enter</kbd></button>
        </div>
      </div>
      <div class="hero">
        ${cov ? `<div class="brief-film"><div class="pv-key" data-act="openIdea" data-a="${escH(heroId)}"><img class="brief-still" data-full-resolution src="${escH(cov)}" alt=""><span>创意 · ${escH(I.title)}</span></div></div>`
              : `<div class="hall-art"><div>${hIc('bulb',28)}<div>创意「${escH(I.title)}」尚未添加封面素材<br>进入创意工作区添加参考图后会自动展示在这里</div></div></div>`}
        <div class="sum">
          <div class="hall-card"><div class="hall-label" style="margin-bottom:6px">创意摘要</div>
            <div class="hall-kv"><span>状态</span><span>${escH(I.status||'种子')}</span><span>梗概</span><span>${escH(I.logline||'（待填写）')}</span><span>素材</span><span>参考 ${refs} · 情绪板 ${mood} · 笔记 ${notes}</span><span>记录于</span><span>${escH(I.created||'—')}</span></div>
          </div>
        </div>
      </div>`;
    }
    const st = projectStats(P);
    const art = projectArtwork(P, 3);
    const stageMap = Object.fromEntries((typeof STAGES !== 'undefined' ? STAGES : []).map(s => [s.k, s.n]));
    const filmHtml = art.length
      ? `<div class="brief-film">${art.map(a => `<div class="pv-key" data-act="hallOpenCard" data-a="${escH(P.id)}|${escH(a.key)}" title="${escH(a.title)}"><img class="brief-still" data-full-resolution src="${escH(a.src)}" alt=""><span>${escH(stageMap[a.stage]||a.stage)} · ${escH(a.title)}</span></div>`).join('')}</div>`
      : `<div class="hall-art"><div>${hIc('film',28)}<div>项目「${escH(P.title)}」暂无预览图<br>进入项目上传或生成画面后会自动展示在这里</div></div></div>`;

    const todoRows = [];
    if(st.c.pend) todoRows.push(`<div class="hall-it" data-act="hallJumpTodo" data-a="${escH(P.id)}|pend"><span class="hall-badge warn">${st.c.pend}</span><span class="t">张卡待验收</span><span class="hall-sp"></span><span class="hall-link">去验收 ›</span></div>`);
    if(st.c.stale) todoRows.push(`<div class="hall-it" data-act="hallJumpTodo" data-a="${escH(P.id)}|stale"><span class="hall-badge bad">${st.c.stale}</span><span class="t">张卡上游已变更，待重审</span><span class="hall-sp"></span><span class="hall-link">查看 ›</span></div>`);
    if(st.missingSb) todoRows.push(`<div class="hall-it" data-act="hallJumpTodo" data-a="${escH(P.id)}|missing05"><span class="hall-badge mute">${st.missingSb}</span><span class="t">格故事板素材缺失</span><span class="hall-sp"></span><span class="hall-link">定位 ›</span></div>`);
    if(!todoRows.length) todoRows.push(`<div class="hall-it ok-row"><span class="hall-badge ok">${hIc('check',11)}</span><span class="t">当前没有待处理事项，可直接进入继续创作</span></div>`);

    const metaParts = [
      `由创意「${I.title}」孵化`,
      I.created ? `创建 ${shortDate(I.created)}` : '',
      st.lastTs ? `最近活动 ${shortDate(new Date(st.lastTs))}` : ''
    ].filter(Boolean).join(' · ');

    return `<div class="cont-hd">
      <div class="tt"><span class="tag">继续工作</span><h2>${escH(P.title)}</h2><span class="hall-badge ok">项目</span><span class="st">当前环节 · ${escH(st.curStageObj.k)} ${escH(st.curStageObj.n)}</span></div>
      <div class="ac">
        <button type="button" class="btn hall-opt" data-act="hallOpenProjFolder" data-a="${escH(P.id)}" title="打开项目文件夹">${hIc('folder')}<span class="txt">文件夹</span></button>
        <button type="button" class="btn hall-opt" data-act="pvStageGo" data-a="${escH(P.id)}|05" title="打开故事板">${hIc('film')}<span class="txt">故事板</span></button>
        <button type="button" class="btn pr" data-act="openIdea" data-a="${escH(P.id)}">进入导演中枢 <kbd>Enter</kbd></button>
      </div>
    </div>
    <div class="hero">
      ${filmHtml}
      <div class="sum">
        <div class="hall-kpis">
          <div class="hall-kpi"><b>${st.cardCount}</b><span>卡片</span></div>
          <div class="hall-kpi warn"><b>${st.c.pend}</b><span>待验收</span></div>
          <div class="hall-kpi bad"><b>${st.c.stale}</b><span>待重审</span></div>
          <div class="hall-kpi ok"><b>${st.c.ok}</b><span>已通过</span></div>
        </div>
        <div class="hall-card next"><div class="hall-label" style="margin-bottom:4px">需要处理</div>${todoRows.join('')}</div>
        <div class="hall-card" style="font-size:12px;color:var(--tx2)"><div class="hall-label" style="margin-bottom:4px">项目</div>${escH(metaParts)}</div>
      </div>
    </div>`;
  }

  function filteredItems(items){
    const pins = pinSet();
    const q = H.query.trim().toLowerCase();
    const arr = items.filter(it => {
      if(H.filter === 'p' && !it.proj) return false;
      if(H.filter === 'i' && it.proj) return false;
      if(H.filter === 'pin' && !pins.has(it.idea.title)) return false;
      if(!q) return true;
      const stName = it.proj ? ((STAGES.find(s => s.k === (it.proj.curStage || '00')) || {}).n || '') : (it.idea.status || '');
      return (it.idea.title + ' ' + stName).toLowerCase().includes(q);
    });
    const idxMap = new Map(items.map((x, i) => [x.id, i]));
    const todoCount = it => { if(!it.proj) return 0; const c = projectStats(it.proj).c; return c.pend + c.stale; };
    arr.sort((a, b) => {
      const pa = pins.has(a.idea.title) ? 1 : 0, pb = pins.has(b.idea.title) ? 1 : 0;
      if(pa !== pb) return pb - pa;
      if(H.sort === 'name') return a.idea.title.localeCompare(b.idea.title, 'zh');
      if(H.sort === 'todo') return (todoCount(b) - todoCount(a)) || (idxMap.get(a.id) - idxMap.get(b.id));
      return idxMap.get(a.id) - idxMap.get(b.id);
    });
    return arr;
  }

  function badgesHtml(c){
    return (c.pend ? `<span class="hall-badge warn" title="待验收 ${c.pend}">${c.pend}</span>` : '')
      + (c.stale ? `<span class="hall-badge bad" title="待重审 ${c.stale}">${c.stale}</span>` : '');
  }

  function renderItemsHtml(all, shown, selId){
    if(typeof recentCatalogReady !== 'undefined' && !recentCatalogReady){
      return '<div class="hall-none">正在读取项目…</div>';
    }
    if(!all.length) return '<div class="hall-none">项目库目前为空，点击右上角「＋ 新建创意」开始</div>';
    if(!shown.length){
      return `<div class="hall-none">没有匹配的项目或创意<br><span class="hall-link" data-act="hallReset">清除搜索与筛选</span></div>`;
    }
    const pins = pinSet();
    if(H.view === 'list'){
      return `<div class="hall-list">${shown.map(it => {
        const P = it.proj, I = it.idea, pinned = pins.has(I.title), cov = itemCover(it);
        const st = P ? projectStats(P) : null;
        const sub = P ? `${st.curStageObj.k} ${st.curStageObj.n}` : `创意 · ${I.status||'种子'}`;
        const tm = st && st.lastTs ? shortDate(new Date(st.lastTs)) : shortDate(I.created);
        return `<div class="hall-lr ${selId===it.id?'on':''}" tabindex="0" data-act="hallSelect" data-a="${escH(it.id)}" data-sel="${escH(it.id)}" title="单击预览 · 双击或 Enter 进入">
          <div class="hall-cover ${cov?'':'empty'}">${cov?`<img src="${escH(cov)}" loading="lazy" decoding="async" alt="">`:hIc(P?'film':'bulb',15)}</div>
          <div class="t"><b>${escH(I.title)}</b><span class="hall-badge ${P?'ok':'mute'}">${P?'项目':'创意'}</span></div>
          <div class="s">${escH(sub)}</div>
          <div class="b">${st ? badgesHtml(st.c) : ''}</div>
          <div class="d">${escH(tm)}</div>
          <button type="button" class="hall-pin ${pinned?'on':''}" data-act="hallTogglePin" data-a="${escH(it.id)}" title="${pinned?'取消置顶':'置顶'}">${hIc('pin',13)}</button>
        </div>`;
      }).join('')}</div>`;
    }
    return `<div class="hall-grid">${shown.map(it => {
      const P = it.proj, I = it.idea, pinned = pins.has(I.title), cov = itemCover(it);
      const st = P ? projectStats(P) : null;
      const tm = st && st.lastTs ? shortDate(new Date(st.lastTs)) : shortDate(I.created);
      const sub = (P ? `${st.curStageObj.k} ${st.curStageObj.n}` : `创意 · ${I.status||'种子'}`) + (tm ? ` · ${tm}` : '');
      return `<div class="hall-pc ${selId===it.id?'on':''}" tabindex="0" data-act="hallSelect" data-a="${escH(it.id)}" data-sel="${escH(it.id)}" title="单击预览 · 双击或 Enter 进入">
        <div class="hall-cover ${cov?'':'empty'}">
          ${cov ? `<img src="${escH(cov)}" loading="lazy" decoding="async" alt="">` : hIc(P?'film':'bulb',24)}
          <button type="button" class="hall-pin ${pinned?'on':''}" data-act="hallTogglePin" data-a="${escH(it.id)}" title="${pinned?'取消置顶':'置顶'}">${hIc('pin',13)}</button>
          <div class="hall-bd">${st ? badgesHtml(st.c) : ''}</div>
        </div>
        <div class="hall-pb">
          <div class="t"><span>${escH(I.title)}</span>${P?'':'<span class="hall-badge mute">创意</span>'}</div>
          <div class="s">${escH(sub)}</div>
          ${P ? `<div class="bar"><i style="width:${st.pct}%"></i></div>` : ''}
        </div>
      </div>`;
    }).join('')}</div>`;
  }

  function renderDrawerHtml(selId){
    const I = selId && IDEAS[selId];
    if(!I){
      return `<div class="hall-dh"><b>项目详情</b><span class="hall-sp"></span><button type="button" class="hall-ib" data-act="hallCloseDrawer" title="关闭 (Esc)">${hIc('close')}</button></div>
        <div class="hall-dbody"><div class="hall-none" style="padding:28px 0">单击左侧任意项目或创意查看详情</div></div>`;
    }
    const P = PROJECTS[selId], pinned = isPinnedTitle(I.title);
    const cov = itemCover({ id:selId, idea:I, proj:P });
    const head = `<div class="hall-dh">
      <b title="${escH(I.title)}">${escH(I.title)}</b>
      <span class="hall-badge ${P?'ok':'mute'}">${P?'项目':'创意'}</span>
      <span class="hall-sp"></span>
      <button type="button" class="hall-ib ${pinned?'on':''}" data-act="hallTogglePin" data-a="${escH(selId)}" title="${pinned?'取消置顶':'置顶'}">${hIc('pin')}</button>
      <button type="button" class="hall-ib" data-act="hallCloseDrawer" title="关闭 (Esc)">${hIc('close')}</button>
    </div>`;
    const covEl = `<div class="hall-cover big ${cov?'':'empty'}">${cov ? `<img src="${escH(cov)}" alt="">` : hIc(P?'film':'bulb',28)}</div>`;

    if(!P){
      const refs = typeof boardIds === 'function' ? boardIds('idea:'+selId+':refs').length : 0;
      const mood = typeof boardIds === 'function' ? boardIds('idea:'+selId+':mood').length : 0;
      const notes = typeof boardIds === 'function' ? boardIds('idea:'+selId+':notes').length : 0;
      const hist = (typeof HISTORY !== 'undefined' ? HISTORY : []).filter(e => e.target === 'idea_'+selId || (e.board||'').startsWith('idea:'+selId)).slice(-5).reverse();
      return head + `<div class="hall-dbody">${covEl}
        <div class="hall-acts">
          <button type="button" class="btn pr" data-act="openIdea" data-a="${escH(selId)}">打开创意工作区</button>
          ${I.status==='搁置'?'':`<button type="button" class="btn" data-act="incubate" data-a="${escH(selId)}">孵化成项目…</button>`}
        </div>
        <div class="hall-kv-idea">
          <span>状态</span><span>${escH(I.status||'种子')}</span>
          <span>梗概</span><span>${escH(I.logline||'（待填写）')}</span>
          <span>核心冲突</span><span>${escH(I.question||'（待填写）')}</span>
          <span>记录于</span><span>${escH(I.created||'—')}</span>
          <span>素材</span><span>参考 ${refs} · 情绪板 ${mood} · 笔记 ${notes}</span>
        </div>
        ${hist.length && typeof histList === 'function' ? `<div class="hall-sec"><span class="hall-h3">最近历史</span></div><div class="pv-hist">${histList(hist)}</div>` : ''}
      </div>`;
    }

    const st = projectStats(P);
    const stagesHtml = st.stages.map(s => `<div class="hall-vst ${s.cur?'cur':''}" data-act="pvStageGo" data-a="${escH(P.id)}|${escH(s.k)}" title="进入 ${escH(s.k)} ${escH(s.n)} · 共 ${s.total} 张卡（已通过 ${s.ok}）">
      <small>${escH(s.k)}</small>
      <div class="nm"><span>${escH(s.n)}</span>${(s.pend||s.stale)?'<i></i>':''}</div>
      <small>${s.pct}%</small>
      <div class="hall-tb"><i style="width:${s.pct}%"></i></div>
    </div>`).join('');

    const framesHtml = st.sbFrames.length
      ? `<div class="hall-sec"><span class="hall-h3">故事板</span><small>${st.sbFrames.length>9?'前 9 / ':''}${st.sbFrames.length} 格</small><span class="hall-sp"></span><span class="hall-link" data-act="pvStageGo" data-a="${escH(P.id)}|05">全部 ›</span></div>
         <div class="hall-frames brief-frames">${st.sbFrames.slice(0,9).map((cid, i) => `<div class="hall-fr pv-t" data-act="hallOpenCard" data-a="${escH(P.id)}|${escH(cid)}" title="${escH((CARDS[cid]&&CARDS[cid].title)||cid)}"><dw-story-frame class="brief-frame-media" data-project="${escH(P.id)}" data-card-id="${escH(cid)}" data-view="hall"></dw-story-frame><span class="idx">${i+1}</span></div>`).join('')}</div>`
      : '';

    const boardSet = new Set(Object.values(P.boards || {}));
    const cardSet = new Set(st.all.map(x => x.id));
    const hist = (typeof HISTORY !== 'undefined' ? HISTORY : []).filter(e => boardSet.has(e.board) || cardSet.has(e.target)).slice(-6).reverse();
    const dir = projectDir(P, I);

    return head + `<div class="hall-dbody">${covEl}
      <div class="hall-acts">
        <button type="button" class="btn pr" data-act="openIdea" data-a="${escH(P.id)}">进入导演中枢</button>
        <button type="button" class="btn" data-act="pvStageGo" data-a="${escH(P.id)}|05">故事板</button>
        <button type="button" class="btn sq" data-act="hallOpenProjFolder" data-a="${escH(P.id)}" title="打开项目文件夹">${hIc('folder')}</button>
      </div>
      <div class="hall-kpis">
        <div class="hall-kpi"><b>${st.cardCount}</b><span>卡片</span></div>
        <div class="hall-kpi warn"><b>${st.c.pend}</b><span>待验收</span></div>
        <div class="hall-kpi bad"><b>${st.c.stale}</b><span>待重审</span></div>
        <div class="hall-kpi ok"><b>${st.c.ok}</b><span>已通过</span></div>
      </div>
      <div class="hall-sec"><span class="hall-h3">制作进度</span><small>点击直达环节</small></div>
      ${stagesHtml}
      ${framesHtml}
      <details class="hall-det"><summary>项目目录与记录</summary>
        <div class="hall-kv">
          <span>目录</span><code>${escH(dir || '尚未登记')}</code>
          <span>来源</span><span>由创意「${escH(I.title)}」孵化</span>
          <span>创建</span><span>${escH(I.created || '—')}</span>
        </div>
        ${P.keywords && P.keywords.length ? `<div style="margin:6px 0">${P.keywords.map(k=>`<span class="hall-chip">${escH(k)}</span>`).join('')}</div>` : ''}
        ${P.redlines && P.redlines.length ? `<div style="color:var(--bad);margin:6px 0">${P.redlines.map(r=>`<div>${escH(r)}</div>`).join('')}</div>` : ''}
        ${hist.length && typeof histList === 'function' ? `<div class="pv-hist" style="margin-top:8px">${histList(hist)}</div>` : ''}
      </details>
    </div>`;
  }

  function renderHall(){
    const items = allItems();
    const heroId = pickHeroId(items);
    if(S.startSel && !IDEAS[S.startSel]) S.startSel = null;
    if(!S.startSel && !isNarrow() && !H.drawerClosed && heroId) S.startSel = heroId;
    const selId = S.startSel || null;
    scheduleHydrate(items, heroId, selId);
    const shown = filteredItems(items);
    const cls = ['start', 'dw-hall'];
    if(!isNarrow() && (H.drawerClosed || !selId)) cls.push('drawer-closed');
    if(isNarrow() && H.narrowOpen && selId) cls.push('drawer-open');
    const qVal = escH(H.query);
    return `<div class="${cls.join(' ')}" data-hero-id="${escH(heroId||'')}">
      <div class="hall-top">
        <h1>导演工作台</h1>
        <button type="button" class="hall-lib-chip" data-act="projectDelivery" title="点击查看或切换制作库目录">${hIc('folder',13)}<span data-dw-path="studio">制作库</span> ▾</button>
        <div class="hall-search ${H.query?'has':''}" id="dw_hall_sbox">${hIc('search',13)}<input id="dw_hall_search" type="text" value="${qVal}" placeholder="搜索项目、创意…" autocomplete="off"><kbd>Ctrl F</kbd><button type="button" class="x" id="dw_hall_sclear" title="清除 (Esc)">${hIc('close',13)}</button></div>
        <div class="hall-seg" id="dw_hall_flt">
          <button type="button" class="${H.filter==='all'?'on':''}" data-act="hallFilter" data-a="all">全部</button>
          <button type="button" class="${H.filter==='p'?'on':''}" data-act="hallFilter" data-a="p">项目</button>
          <button type="button" class="${H.filter==='i'?'on':''}" data-act="hallFilter" data-a="i">创意</button>
          <button type="button" class="${H.filter==='pin'?'on':''}" data-act="hallFilter" data-a="pin">置顶</button>
        </div>
        <span class="hall-sp"></span>
        <button type="button" class="btn tsec" data-act="openFolder" title="打开文件夹">${hIc('folder')}<span class="txt">打开文件夹</span></button>
        <button type="button" class="btn tsec" data-act="calOpen" title="日历">${hIc('cal')}<span class="txt">日历</span></button>
        <button type="button" class="btn tsec" data-act="go" data-a="later:public" title="打开公共资产库">${hIc('lib')}<span class="txt">公共资产库</span></button>
        <button type="button" class="btn pr" data-act="newIdea">${hIc('plus')}新建创意</button>
      </div>
      <div class="hall-body">
        <main class="hall-main"><div class="hall-inner">
          <div class="hall-hero-slot">${renderHero(heroId)}</div>
          <div class="hall-bar">
            <span class="hall-h3">全部项目与创意</span>
            <span class="cnt" id="dw_hall_cnt">${shown.length} / ${items.length}</span>
            <span class="hall-sp"></span>
            <button type="button" class="btn" data-dw-more="1" title="在独立窗口管理全部项目与公共资产">项目管理</button>
            <select id="dw_hall_sort" title="排序方式">
              <option value="recent" ${H.sort==='recent'?'selected':''}>最近修改</option>
              <option value="name" ${H.sort==='name'?'selected':''}>名称</option>
              <option value="todo" ${H.sort==='todo'?'selected':''}>待处理优先</option>
            </select>
            <div class="hall-seg" id="dw_hall_view">
              <button type="button" class="${H.view==='grid'?'on':''}" data-act="hallView" data-a="grid" title="网格视图">${hIc('grid',13)}</button>
              <button type="button" class="${H.view==='list'?'on':''}" data-act="hallView" data-a="list" title="列表视图">${hIc('list',13)}</button>
            </div>
          </div>
          <div class="hall-items recent" id="dw_hall_items">${renderItemsHtml(items, shown, selId)}</div>
        </div></main>
        <div class="hall-scrim" data-act="hallCloseDrawer"></div>
        <aside class="hall-drawer" id="dw_hall_drawer">${renderDrawerHtml(selId)}</aside>
      </div>
    </div>`;
  }

  /* 接管 renderStart（覆盖 index.html 原版及其后续补丁） */
  window.renderStart = renderStart = renderHall;

  /* 供 __DW1500_softStart 调用的局部刷新，保留搜索焦点与滚动位置 */
  window.__DW_homeHallSoftSync = function(live, fresh){
    live.classList.toggle('drawer-closed', fresh.classList.contains('drawer-closed'));
    live.classList.toggle('drawer-open', fresh.classList.contains('drawer-open'));
    live.dataset.heroId = fresh.dataset.heroId || '';
    const swap = sel => {
      const a = live.querySelector(sel), b = fresh.querySelector(sel);
      if(!a || !b || a.innerHTML === b.innerHTML) return false;
      const top = a.scrollTop || 0, left = a.scrollLeft || 0;
      a.innerHTML = b.innerHTML;
      try{ a.scrollTop = top; a.scrollLeft = left; }catch(_){}
      return true;
    };
    const main = live.querySelector('.hall-main'), mTop = main ? main.scrollTop : 0;
    swap('.hall-hero-slot');
    swap('#dw_hall_cnt');
    swap('#dw_hall_items');
    swap('#dw_hall_drawer');
    if(main) try{ main.scrollTop = mTop; }catch(_){}
    live.querySelectorAll('#dw_hall_flt button').forEach(b => b.classList.toggle('on', b.dataset.a === H.filter));
    live.querySelectorAll('#dw_hall_view button').forEach(b => b.classList.toggle('on', b.dataset.a === H.view));
    const sel = live.querySelector('#dw_hall_sort');
    if(sel && sel.value !== H.sort) sel.value = H.sort;
    const inp = live.querySelector('#dw_hall_search'), sbox = live.querySelector('#dw_hall_sbox');
    if(inp && document.activeElement !== inp && inp.value !== H.query) inp.value = H.query;
    if(sbox) sbox.classList.toggle('has', !!H.query);
    live.querySelectorAll('dw-story-frame').forEach(f => { try{ f.refresh(); }catch(_){} });
  };

  /* 记住最后打开的项目 / 创意 */
  function wrapOpenIdea(){
    const orig = window.openIdea;
    if(typeof orig !== 'function' || orig.__dwHallOpen) return;
    const wrapped = function(id){
      if(id && IDEAS[id]){ H.lastId = id; saveState(); }
      return orig.apply(this, arguments);
    };
    wrapped.__dwHallOpen = 1;
    window.openIdea = wrapped;
    try{ openIdea = wrapped; }catch(_){}
    if(typeof ACT !== 'undefined' && ACT) ACT.openIdea = a => wrapped(a);
  }
  wrapOpenIdea();

  /* 首页交互动作 */
  let lastSelClickId = null, lastSelClickTs = 0;
  function selectItem(id){
    if(!id || !IDEAS[id]) return;
    const now = Date.now();
    if(id === lastSelClickId && (now - lastSelClickTs) < 480){
      lastSelClickId = null; lastSelClickTs = 0;
      openIdea(id);
      return;
    }
    lastSelClickId = id; lastSelClickTs = now;
    const sameSel = S.startSel === id && (isNarrow() ? H.narrowOpen : !H.drawerClosed);
    if(sameSel) return;
    S.startSel = id; S.libSel = 'idea_' + id; S.pvSel = null; S.pvStage = null;
    if(isNarrow()) H.narrowOpen = true;
    else { H.drawerClosed = false; saveState(); }
    if(PROJECTS[id]) try{ window.loadProjectPreviewCards && window.loadProjectPreviewCards(PROJECTS[id]); }catch(_){}
    render();
  }

  Object.assign(ACT, {
    hallSelect: a => selectItem(a),
    recentSel: a => selectItem(a),
    hallCloseDrawer: () => {
      if(isNarrow()) H.narrowOpen = false;
      else { H.drawerClosed = true; saveState(); }
      render();
    },
    hallFilter: a => { if(['all','p','i','pin'].includes(a)){ H.filter = a; saveState(); render(); } },
    hallView: a => { if(['grid','list'].includes(a)){ H.view = a; saveState(); render(); } },
    hallReset: () => { H.query = ''; H.filter = 'all'; saveState(); render(); },
    hallTogglePin: a => {
      const I = IDEAS[a]; if(!I) return;
      const title = String(I.title || '').trim(), next = !isPinnedTitle(title);
      const cur = Array.from(pinSet()).filter(x => x !== title);
      if(next) cur.unshift(title);
      try{ localStorage.setItem('dw_pins_mirror', JSON.stringify(cur)); }catch(_){}
      if(window.dwDesktop && window.dwDesktop.pmPin){
        window.dwDesktop.pmPin({ name:title, pinned:next }).then(r => {
          if(r && r.ok && Array.isArray(r.pinned)){
            try{ localStorage.setItem('dw_pins_mirror', JSON.stringify(r.pinned)); }catch(_){}
            render();
          }
        }).catch(() => {});
      }
      try{ toast(next ? `已置顶「${title}」` : `已取消置顶「${title}」`, 'ok'); }catch(_){}
      render();
    },
    hallOpenProjFolder: a => {
      const root = (PROJECTS[a] && PROJECTS[a].root) || (IDEAS[a] && IDEAS[a].realRoot) || '';
      if(root && window.dwDesktop && window.dwDesktop.openFolder){ window.dwDesktop.openFolder(root); return; }
      if(typeof ACT.openFolder === 'function') ACT.openFolder();
    },
    hallJumpTodo: a => {
      const [id, kind] = String(a || '').split('|');
      if(!id || !PROJECTS[id]) return;
      openIdea(id);
      if(kind === 'missing05'){ ACT.stage('05'); return; }
      setTimeout(() => {
        if(kind === 'pend' && ACT.pendingDlg) ACT.pendingDlg();
        else if(kind === 'stale' && ACT.staleDlg) ACT.staleDlg();
      }, 120);
    },
    hallOpenCard: a => {
      const [pid, cid] = String(a || '').split('|');
      if(!pid || !IDEAS[pid]) return;
      openIdea(pid);
      if(cid && typeof jumpToCard === 'function'){
        setTimeout(() => { try{ jumpToCard(cid); }catch(_){} }, 80);
      }
    }
  });

  /* 搜索输入、排序、双击与快捷键 */
  document.addEventListener('input', e => {
    if(e.target && e.target.id === 'dw_hall_search'){
      H.query = e.target.value;
      render();
    }
  });
  document.addEventListener('change', e => {
    if(e.target && e.target.id === 'dw_hall_sort'){
      H.sort = e.target.value;
      saveState();
      render();
    }
  });
  document.addEventListener('click', e => {
    const clr = e.target && e.target.closest && e.target.closest('#dw_hall_sclear');
    if(clr){
      H.query = '';
      render();
      const inp = document.getElementById('dw_hall_search');
      if(inp){ inp.value = ''; inp.focus(); }
    }
  }, true);
  document.addEventListener('dblclick', e => {
    if(typeof S === 'undefined' || S.screen !== 'start') return;
    if(e.target && e.target.closest && e.target.closest('[data-act="hallTogglePin"]')) return;
    const row = e.target && e.target.closest && e.target.closest('.dw-hall [data-sel]');
    if(row && row.dataset.sel) openIdea(row.dataset.sel);
  });
  window.addEventListener('keydown', e => {
    if(typeof S === 'undefined' || S.screen !== 'start') return;
    if(document.querySelector('#modals .mask')) return;
    if(!document.querySelector('.start.dw-hall')) return;
    const key = e.key;
    if((e.ctrlKey || e.metaKey) && !e.altKey && key.toLowerCase() === 'f'){
      const inp = document.getElementById('dw_hall_search');
      if(inp){ e.preventDefault(); e.stopImmediatePropagation(); inp.focus(); inp.select(); }
      return;
    }
    if((e.ctrlKey || e.metaKey) && !e.altKey && key.toLowerCase() === 'n'){
      const t = document.activeElement;
      if(!t || !['INPUT','TEXTAREA','SELECT'].includes(t.tagName)){
        e.preventDefault(); e.stopImmediatePropagation(); if(ACT.newIdea) ACT.newIdea();
      }
      return;
    }
    if(key === 'Escape'){
      const inp = document.getElementById('dw_hall_search');
      if(document.activeElement === inp && H.query){
        e.preventDefault(); e.stopImmediatePropagation(); H.query = ''; inp.value = ''; render(); return;
      }
      const open = isNarrow() ? H.narrowOpen : !H.drawerClosed;
      if(open && S.startSel){ e.preventDefault(); e.stopImmediatePropagation(); ACT.hallCloseDrawer(); }
      return;
    }
    if(key === 'Enter' && !e.ctrlKey && !e.altKey && !e.metaKey){
      const t = document.activeElement;
      if(t && ['INPUT','TEXTAREA','SELECT','BUTTON'].includes(t.tagName)) return;
      const focused = t && t.closest && t.closest('.dw-hall [data-sel]');
      const hall = document.querySelector('.start.dw-hall');
      const targetId = (focused && focused.dataset.sel) || (hall && hall.dataset.heroId) || S.startSel;
      if(targetId && IDEAS[targetId]){
        e.preventDefault(); e.stopImmediatePropagation(); openIdea(targetId);
      }
    }
  }, true);

  let lastNarrow = isNarrow();
  window.addEventListener('resize', () => {
    const now = isNarrow();
    if(now !== lastNarrow){
      lastNarrow = now;
      if(now) H.narrowOpen = false;
      if(typeof S !== 'undefined' && S.screen === 'start') render();
    }
  });
  document.addEventListener('error', e => {
    const el = e.target;
    if(!el || el.tagName !== 'IMG' || !el.closest || !el.closest('.start.dw-hall')) return;
    markBadSrc(el.getAttribute('src'));
    markBadSrc(el.currentSrc);
    el.style.display = 'none';
  }, true);
  if(typeof S !== 'undefined' && S.screen === 'start' && typeof render === 'function'){
    try{ render(); }catch(_){}
  }
})();

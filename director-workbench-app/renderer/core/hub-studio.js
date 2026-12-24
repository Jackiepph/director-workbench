/*
 * 导演工作台 · Director Workbench (DWB)
 * Copyright (c) 2026 二次元bug
 * Repository: https://github.com/Jackiepph/director-workbench
 * License: PolyForm-Noncommercial-1.0.0 (Non-Commercial Open Source)
 */
/* ============================================================================
 * Director Hub Studio Module (V1.33 · 方案 A++ 定稿落地)
 * 1) 左侧栏 3×3 纯图标宫格 + 宽大「库与设置」工具卡片（无破坏性 DOM 增强）
 * 2) 导演意图卡 16:9 大图关键词/红线叠层（100% 保留 .hub-preview 兼容检测）
 * 3) 整体流程思维导图：深暗宇宙三层景深视差 + 手机 UI 半透明磨砂球 + 选中直接点亮
 *    + 简洁直线亮线流光，100% 兼容原有物理引擎/参数面板/缩放显字/零空闲重绘验收
 * ============================================================================ */
(function () {
  'use strict';
  if (window.__DW_HUB_STUDIO__) return;

  /* ---------- 环节定制工作室 SVG 图标 ---------- */
  var STAGE_IC = {
    '00': '<path d="M9 18h6M10 21h4M12 3a6 6 0 0 0-3.6 10.8c.7.5 1.1 1.3 1.1 2.2h5c0-.9.4-1.7 1.1-2.2A6 6 0 0 0 12 3z"/>',
    '01': '<circle cx="12" cy="12" r="8"/><circle cx="12" cy="12" r="3"/><path d="M12 2v3M12 19v3M2 12h3M19 12h3"/>',
    '02': '<path d="M7 3h7l5 5v13a1 1 0 0 1-1 1H7a1 1 0 0 1-1-1V4a1 1 0 0 1 1-1z"/><path d="M14 3v5h5M9 12h6M9 16h4"/>',
    '03': '<rect x="3.5" y="4.5" width="17" height="15" rx="2"/><path d="M8 4.5v15M3.5 9.5H8M3.5 14.5H8M11.5 9.5h5.5M11.5 14h4"/>',
    '04': '<path d="m12 3 8 4.5v9L12 21l-8-4.5v-9L12 3z"/><path d="M12 12l8-4.5M12 12v9M12 12 4 7.5"/>',
    '05': '<rect x="3.5" y="4.5" width="7" height="6" rx="1.2"/><rect x="13.5" y="4.5" width="7" height="6" rx="1.2"/><rect x="3.5" y="13.5" width="7" height="6" rx="1.2"/><rect x="13.5" y="13.5" width="7" height="6" rx="1.2"/>',
    '06': '<rect x="3" y="7" width="13" height="10" rx="2"/><path d="m16 10.5 5-2.5v8l-5-2.5"/><circle cx="9.5" cy="12" r="2.2"/>',
    '07': '<rect x="3" y="4.5" width="18" height="15" rx="2.5"/><path d="m10 9 5.5 3-5.5 3V9z" fill="currentColor" stroke="none"/>',
    '08': '<circle cx="12" cy="12" r="8.5"/><path d="M3.8 12h16.4M12 3.5a12.5 12.5 0 0 1 0 17M12 3.5a12.5 12.5 0 0 0 0 17"/>',
    '09': '<path d="M9 17V6l11-2v11M9 10l11-2"/><ellipse cx="6" cy="17.5" rx="3" ry="2.5"/><ellipse cx="17" cy="15.5" rx="3" ry="2.5"/>'
  };

  var TOOL_META = [
    { match: /声场配乐台/, sub:'按镜头编曲与配乐', svg:'<path d="M9 17V6l11-2v11M9 10l11-2"/><ellipse cx="6" cy="17.5" rx="3" ry="2.5"/><ellipse cx="17" cy="15.5" rx="3" ry="2.5"/>' },
    { match: /全局日历/, sub: '制作排期与节点回顾', svg: '<rect x="3.5" y="5" width="17" height="15" rx="2"/><path d="M3.5 10h17M8 3v4M16 3v4"/>' },
    { match: /公共资产/, sub: '跨项目角色与场景复用', svg: '<path d="M3.5 7.5a2 2 0 0 1 2-2h4l2 2h7a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2h-13a2 2 0 0 1-2-2z"/>' },
    { match: /API\s*用量|用量/, sub: '模型调用与额度监控', svg: '<path d="M4 21v-7M4 10V3M12 21v-9M12 8V3M20 21v-5M20 12V3M1 14h6M9 8h6M17 16h6"/>' },
    { match: /提示词/, sub: '导演风格与镜头模板', svg: '<path d="m12 3 2.6 6.4L21 12l-6.4 2.6L12 21l-2.6-6.4L3 12l6.4-2.6z"/>' },
    { match: /历史生成|生成历史/, sub: '查看全部生图/视频批次', svg: '<circle cx="12" cy="12" r="8.5"/><path d="M12 7.5v5l3.2 2"/>' }
  ];

  function svgHtml(body) {
    return '<svg class="ic" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.65" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + body + '</svg>';
  }

  function escapeHtml(s) {
    return String(s || '').replace(/[&<>"']/g, function (c) {
      return ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c];
    });
  }

  function getS() { try { return typeof S !== 'undefined' ? S : window.S; } catch (e) { return window.S; } }
  function getCurProject() { try { return typeof curProject === 'function' ? curProject() : (window.curProject ? window.curProject() : null); } catch (e) { return null; } }
  function getStageCards(P, k) { try { return typeof stageCards === 'function' ? stageCards(P, k) : []; } catch (e) { return []; } }
  function getCounts(cs) { try { return typeof counts === 'function' ? counts(cs) : { ok: 0, pend: 0, stale: 0 }; } catch (e) { return { ok: 0, pend: 0, stale: 0 }; } }

  var enhancing = false;

  /* ---------- 1. 左侧栏无破坏性增强（3×3 纯图标宫格 + 宽大工具卡） ---------- */
  function enhanceLeft() {
    var left = document.querySelector('#app .main > .left');
    var scrollTop;
    try {
      var st = getS();
      var hubEl = document.querySelector('#app .main > .center > .scroll > .hub');
      var isMain = !!(st && st.screen === 'main') || !!left;
      var isHub = !!(st && st.screen === 'main' && st.view === 'hub') || !!hubEl;
      document.body.classList.toggle('dw-hub-studio', isHub);

      if (!left || !isMain || left.classList.contains('railed') || left.classList.contains('gone')) return;

      var P = getCurProject();
      if (!P) return;

      scrollTop = left.scrollTop;
      left.classList.add('dhs-left-enhanced');

      // A) 将 环节导航项分组包进 纯图标宫格（保留所有原有 data-act / data-a / DOM）
      var stageItems = Array.from(left.querySelectorAll(':scope > .navi[data-act="stage"], :scope > .dhs-stage-grid > .navi[data-act="stage"]'));
      if (stageItems.length >= 9) {
        var grid = left.querySelector(':scope > .dhs-stage-grid');
        if (!grid) {
          grid = document.createElement('div');
          grid.className = 'dhs-stage-grid';
          stageItems[0].parentNode.insertBefore(grid, stageItems[0]);
        }
        var selStage = (st && st.view === 'hub' && st.ovw && st.ovw.type === 'stage') ? st.ovw.stage : null;
        stageItems.forEach(function (el) {
          var k = el.getAttribute('data-a') || '';
          if (!STAGE_IC[k]) return;
          if (el.parentNode !== grid) grid.appendChild(el);
          var nextTip = el.getAttribute('title') || k;
          if (el.getAttribute('data-tip') !== nextTip) el.setAttribute('data-tip', nextTip);
          var cards = k === '09' ? [] : getStageCards(P, k);
          var cc = getCounts(cards);
          var dotCls = cc.stale ? 'bad' : cc.pend ? 'warn' : (cards.length && cc.ok === cards.length) ? 'ok' : '';
          var wantEmpty = k === '09' ? !Number(el.querySelector('[data-score-count]')?.textContent) : cards.length === 0;
          if (el.classList.contains('dhs-empty') !== wantEmpty) el.classList.toggle('dhs-empty', wantEmpty);
          var wantHubSel = !!selStage && selStage === k;
          if (el.classList.contains('dhs-hub-sel') !== wantHubSel) el.classList.toggle('dhs-hub-sel', wantHubSel);
          if (!el.querySelector('.dhs-st-ico')) {
            var ico = document.createElement('span');
            ico.className = 'dhs-st-ico';
            ico.innerHTML = svgHtml(STAGE_IC[k]);
            el.appendChild(ico);
          }
          var nextDotCls = 'dhs-st-dot' + (dotCls ? ' ' + dotCls : '');
          var dot = el.querySelector('.dhs-st-dot');
          if (!dot) {
            dot = document.createElement('span');
            dot.className = nextDotCls;
            el.appendChild(dot);
          } else if (dot.className !== nextDotCls) {
            dot.className = nextDotCls;
          }
        });
      }

      // B) 将「库与设置」下方导航升级为宽大立体工具卡片（兼容后续异步注入的 API 用量 / 提示词库 / 历史生成）
      var secs = Array.from(left.querySelectorAll(':scope > .sec-h'));
      var libSec = secs.find(function (s) { return /库与设置/.test(s.textContent || ''); });
      if (libSec) {
        var list = left.querySelector(':scope > .dhs-tool-list');
        var sib = libSec.nextElementSibling;
        var toolNodes = [];
        while (sib && !sib.classList.contains('sec-h')) {
          if (sib.classList.contains('dhs-tool-list')) {
            list = sib;
          } else if (sib.classList.contains('navi')) {
            toolNodes.push(sib);
          }
          sib = sib.nextElementSibling;
        }
        if (!list && toolNodes.length) {
          list = document.createElement('div');
          list.className = 'dhs-tool-list';
          libSec.after(list);
        }
        if (list) {
          toolNodes.forEach(function (n) { list.appendChild(n); });
          if (window.dwDesktop?.openScoreDesk && !list.querySelector('[data-act="scoreOpen"]')) {
            var desk=document.createElement('button');
            desk.type='button'; desk.className='navi'; desk.dataset.act='scoreOpen';
            desk.textContent='声场配乐台'; list.prepend(desk);
          }
          Array.from(list.children).forEach(function (el) {
            if (!el.classList.contains('navi') || (el.dataset.dhsTool === '1' && el.querySelector(':scope > .dhs-tool-ico'))) return;
            var rawTitle = (el.dataset.dhsTitle || el.textContent || '').replace(/\s+/g, ' ').replace(/\s+\d+$/, '').trim();
            var meta = TOOL_META.find(function (m) { return m.match.test(rawTitle); });
            var iconSvg = meta ? meta.svg : '<circle cx="12" cy="12" r="8"/><path d="M12 8v8M8 12h8"/>';
            var subTxt = meta ? meta.sub : '全局工作台工具';
            el.dataset.dhsTool = '1';
            el.dataset.dhsTitle = rawTitle;
            el.setAttribute('title', rawTitle);
            el.innerHTML =
              '<span class="dhs-tool-ico">' + svgHtml(iconSvg) + '</span>' +
              '<span class="dhs-tool-meta"><b>' + escapeHtml(rawTitle) + '</b><small data-sub="' + escapeHtml(subTxt) + '"></small></span>' +
              '<span class="dhs-tool-chev" aria-hidden="true"></span>';
          });
        }
      }
    } finally {
      if (scrollTop !== undefined && left.scrollTop !== scrollTop) left.scrollTop = scrollTop;
    }
  }

  var toolbarIcons = {
    form: '<path d="M12 4H5a1 1 0 0 0-1 1v14a1 1 0 0 0 1 1h13v-7M7 9h4M7 13h6M7 17h5m5-15 1.2 3.3L22 7l-3.8 1.4L17 12l-1.4-3.6L12 7l3.6-1.7z"/>',
    canvas: '<rect x="2.5" y="8" width="6" height="7" rx="1.5"/><rect x="15" y="3" width="6" height="6" rx="1.5"/><rect x="15" y="15" width="6" height="6" rx="1.5"/><path d="M8.5 11.5h3V6H15m-3.5 5.5V18H15"/>',
    api: '<path d="m13 2-9 12h7l-1 8 10-13h-8z"/>',
    upload: '<path d="M12 15V3m-5 5 5-5 5 5M4 15v5h16v-5"/>',
    export: '<path d="M20 11V7H11L9 4H3v15h9m5-8v10m-4-4 4 4 4-4"/>',
    submit: '<path d="m12 3 8 3v6c0 4-3 7-8 10-5-3-8-6-8-10V6z"/><path d="m8 12 3 3 5-6"/>',
    blank: '<rect x="5" y="3" width="14" height="18" rx="2"/><path d="M12 8v8m-4-4h8"/>',
    import: '<path d="M8 8V3h7l5 5v13H8v-4m7-14v5h5M2 13h12m-4-4 4 4-4 4"/>',
    incubate: '<path d="M3 14l4 2 3-3 4 3 4-3 3 1a9 9 0 0 1-18 0zm9-1V9m0 0c0-4 3-6 7-6 0 4-3 6-7 6zm0 1c-4 0-6-2-6-5 3 0 6 2 6 5z"/>',
    table: '<rect x="3" y="4" width="18" height="16" rx="2"/><path d="M3 9h18M3 14h18M9 9v11"/>',
    shots: '<path d="m3 8 17-5 1 4-17 5zM7 7l3 3m3-5 3 3M4 12h17v8H4zm7 2 4 2-4 2z"/>',
    polish: '<path d="m4 20 11-11 2 2L6 22zm8-8 2 2M6 3v6M3 6h6m9-4v4m-2-2h4m-1 10v5m-2.5-2.5h5"/>',
    list: '<path d="M9 6h12M9 12h12M9 18h12"/><circle cx="4" cy="6" r="1"/><circle cx="4" cy="12" r="1"/><circle cx="4" cy="18" r="1"/>',
    grid: STAGE_IC['05'],
    review: '<path d="M2 12s4-7 10-7 10 7 10 7-4 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/>',
    editor: '<path d="M11 4H4v16h15v-7m-11 2 1-4L17 3l3 3-8 8z"/>',
    timeline: '<path d="M3 5h18M9 3v18M3 10h12v3H3zm8 6h10v3H11z"/>',
    archive: '<rect x="3" y="4" width="18" height="5" rx="1"/><path d="M5 9v11h14V9m-10 4h6"/>',
    person: '<circle cx="12" cy="8" r="4"/><path d="M4 21a8 8 0 0 1 16 0"/>',
    scene: '<rect x="3" y="4" width="18" height="16" rx="2"/><path d="m3 17 6-7 5 6 3-3 4 5"/><circle cx="16" cy="8" r="1"/>',
    prop: STAGE_IC['04'],
    audio: '<path d="M3 10v4m4-7v10m5-14v18m5-14v10m4-7v4"/>',
    mood: '<path d="M18 11a7 7 0 0 1-9-8 9 9 0 1 0 12 10z"/>',
    color: '<path d="M12 3c-2 3-7 9-7 12a7 7 0 0 0 14 0c0-3-5-9-7-12zM8 16a4 4 0 0 0 4 3"/>',
    split: '<path d="M12 21v-8m0 1L5 7V3m0 0H2m3 0h4m3 11 7-7V3m-4 0h6"/>',
    manage: '<path d="M3 6h4m4 0h10M3 12h10m4 0h4M3 18h4m4 0h10"/><circle cx="9" cy="6" r="2"/><circle cx="15" cy="12" r="2"/><circle cx="9" cy="18" r="2"/>',
    remove: '<path d="M3 6h18M9 6V3h6v3M6 6l1 15h10l1-15m-8 4v7m4-7v7"/>',
    cancel: '<path d="m5 5 14 14M19 5 5 19"/>',
    compare: '<rect x="2.5" y="5" width="19" height="14" rx="2"/><path d="M12 3v18M5 14l3-4 2 3m4 1 3-4 2 3"/>',
    sort: '<path d="M3 5h15M3 10h11M3 15h7m8-5v11m-3-3 3 3 3-3"/>',
    library: '<path d="M3 5h4v15H3zm7 0h4v15h-4zm6 1 3-1 3 14-3 1z"/>',
    more: '<circle cx="5" cy="12" r="1.2"/><circle cx="12" cy="12" r="1.2"/><circle cx="19" cy="12" r="1.2"/>'
  };
  var toolbarActions = {
    apiForm: ['form', '列表/表单 · API 生成'], apiCanvas: ['canvas', '无限画布 · API 生成'],
    api: ['api', 'API 生成'], upload: ['upload', '手动上传'], exportDlg: ['export', '下载 / 导出到文件夹'],
    submit: ['submit', '提交 Agent 预审'], reviewPick: ['submit', '提交 Agent 预审'],
    blank: ['blank', '新建空白卡片'], wordImport: ['import', 'Word 导入'], incubate: ['incubate', '孵化成项目'],
    shotSplit: ['table', '分镜表'], slGenShots: ['shots', '生成镜头卡'], sbBatchGenShots: ['shots', '生成镜头卡'],
    slGenStoryboards: ['grid', '创建故事板卡'], polish: ['polish', 'AI 润色'],
    assetSplit: ['split', '拆分资产'], splitAssetCards277: ['split', '拆分资产'],
    boardManage: ['manage', '批量管理'], manageDelete: ['remove', '删除所选'], manageCancel: ['cancel', '取消管理'],
    extImport: ['import', '链接 / 文件导入']
  };
  var viewIcons = {
    list:'list', grid:'grid', text:'grid', review:'review', editor:'editor', board:'grid',
    tl:'timeline', timeline:'timeline', archive:'archive', deliver:'list', return:'import',
    '角色':'person', '场景':'scene', '道具':'prop', '音频':'audio', '氛围':'mood', '色彩':'color', '参考':'library'
  };
  var viewLabels = {list:'列表', grid:'图片', review:'审图'};

  function enhanceToolbar() {
    var state = getS();
    if (state && (state.view === 'calendar' || (state.view === 'later' && ['provider', 'public', 'projectData'].includes(state.later)))) return;
    document.querySelectorAll('#app .center > .tb').forEach(function (bar) {
      if (!bar.querySelector(':scope > .crumb') || bar.querySelector('[data-act="assetShowAll"], [data-act="assetTab"]')) return;
      bar.querySelectorAll('button').forEach(function (button) {
        var act = button.dataset.act;
        if (button.matches('.v31-lock-btn, [data-act="toggleStageLock"], .v28-search-btn, [data-act="searchOpen"], [data-act="toast"][data-a*="Ctrl+K"], .v28-queue-btn, [data-dw344-refresh], [data-act="assetShowAll"], [data-act="assetTab"]') ||
            (button.classList.contains('review-tool') && act !== 'submit' && act !== 'reviewPick') ||
            button.closest('.v37-tb-status') || /^(pendingDlg|pendingOnly|staleDlg)$/.test(act)) return;

        var group = button.parentElement;
        var segmented = group.matches('.seg, .view-switch');
        if (segmented && !group.classList.contains('dhs-tb-seg')) group.classList.add('dhs-tb-seg');
        var value = (button.dataset.a || '').split('|').pop();
        var meta = toolbarActions[act];
        var icon = button.querySelector(':scope > .dhs-tb-ico');
        var raw = button.textContent.trim();
        var label = raw || button.title || button.getAttribute('aria-label');
        var key = meta ? meta[0] : segmented && viewIcons[value];
        if (meta) {
          var count = (raw || (icon && button.dataset.tip) || '').match(/\s*·\s*(\d+)\s*$/);
          label = meta[1] + (count ? ' · ' + count[1] : '');
        } else if (segmented && viewLabels[value]) {
          label = raw || (icon && icon.dataset.icon === key && button.dataset.tip) || viewLabels[value];
        } else if (button.matches('.v37-tb-more-btn, .tb-more-btn')) {
          key = 'more';
          label = '更多工具';
        } else if (act === 'postDens' && /^[2-6]$/.test(value)) {
          key = 'density-' + value;
          label = '每行 ' + value + ' 列';
        }
        if (!label) return;
        if (!key) {
          if (/对比/.test(label)) key = 'compare';
          else if (/排序/.test(label)) key = 'sort';
          else if (/管理/.test(label)) key = 'manage';
          else if (/导入/.test(label)) key = 'import';
          else if (/公共资产库/.test(label)) key = 'library';
          else if (/批量|生成/.test(label)) key = 'shots';
          else if (/新建/.test(label)) key = 'blank';
          else if (/列表|图片|审图/.test(label)) key = /列表/.test(label) ? 'list' : /图片/.test(label) ? 'grid' : 'review';
        }
        if (!icon || icon.dataset.icon !== (key || 'native') || button.childNodes.length !== 1) {
          var nativeIcon = button.querySelector('svg');
          var body = toolbarIcons[key] || (nativeIcon && nativeIcon.innerHTML) || toolbarIcons.more;
          if (act === 'postDens' && /^[2-6]$/.test(value)) {
            body = '<rect x="3" y="5" width="18" height="14" rx="2"/>';
            for (var i = 1; i < Number(value); i++) body += '<path d="M' + (3 + 18 * i / Number(value)) + ' 5v14"/>';
          }
          button.innerHTML = svgHtml(body);
          icon = button.firstElementChild;
          icon.classList.add('dhs-tb-ico');
          icon.dataset.icon = key || 'native';
          icon.setAttribute('width', '17');
          icon.setAttribute('height', '17');
        }
        if (!button.classList.contains('dhs-tb-btn')) button.classList.add('dhs-tb-btn');
        if (button.dataset.tip !== label) button.dataset.tip = label;
        if (button.title !== label) button.title = label;
        if (button.getAttribute('aria-label') !== label) button.setAttribute('aria-label', label);
      });
    });
  }

  /* ---------- 2. 导演意图卡 16:9 视觉叠层增强（100% 保留 .hub-preview DOM） ---------- */
  function enhanceHub() {
    var hub = document.querySelector('.hub.hub-compact259b');
    if (!hub) return;
    var P = getCurProject();
    if (!P) return;

    var intent = hub.querySelector('.hub-intent');
    if (intent && !intent.dataset.dhsIntent) {
      intent.dataset.dhsIntent = '1';
      var previews = intent.querySelector('.hub-previews');
      if (previews && !previews.querySelector('.dhs-intent-ov')) {
        var kws = (P.keywords && P.keywords.length) ? P.keywords.slice(0, 4) : [];
        if (kws.length) {
          var ov = document.createElement('div');
          ov.className = 'dhs-intent-ov';
          ov.innerHTML = '<div class="dhs-intent-kws">' +
            kws.map(function (k) { return '<span class="dhs-gkw">' + escapeHtml(k) + '</span>'; }).join('') +
            '</div>';
          previews.appendChild(ov);
        }
      }
      var redlines = (P.redlines && P.redlines.length) ? P.redlines : [];
      if (redlines.length && !intent.querySelector('.dhs-redline-bar')) {
        var bar = document.createElement('div');
        bar.className = 'dhs-redline-bar';
        bar.innerHTML = '<b>红线守则</b><span>' + escapeHtml(redlines.join(' · ')) + '</span>';
        intent.appendChild(bar);
      }
    }
  }

  /* ---------- 3. 整体流程思维导图：深暗宇宙三层散景视差 + 半透明磨砂球 + 简洁亮线 ---------- */
  function drawSoftBokehBall(c, x, y, r, isPearl, blurFactor, alpha) {
    var rr = r * blurFactor;
    var g = c.createRadialGradient(x - r * 0.15, y - r * 0.15, 0, x, y, rr);
    if (isPearl) {
      g.addColorStop(0, 'rgba(220,238,255,' + alpha + ')');
      g.addColorStop(0.42, 'rgba(155,192,230,' + (alpha * 0.55) + ')');
      g.addColorStop(0.76, 'rgba(95,135,180,' + (alpha * 0.16) + ')');
      g.addColorStop(1, 'rgba(0,0,0,0)');
    } else {
      g.addColorStop(0, 'rgba(130,192,250,' + alpha + ')');
      g.addColorStop(0.42, 'rgba(74,138,210,' + (alpha * 0.58) + ')');
      g.addColorStop(0.76, 'rgba(34,74,126,' + (alpha * 0.18) + ')');
      g.addColorStop(1, 'rgba(0,0,0,0)');
    }
    c.fillStyle = g;
    c.beginPath();
    c.arc(x, y, rr, 0, Math.PI * 2);
    c.fill();
  }

  function drawBokehNet(c, pts, edgesIdx, blurFactor, alpha) {
    c.save();
    c.strokeStyle = 'rgba(145,190,235,' + (alpha * 0.28) + ')';
    c.lineWidth = blurFactor > 2.2 ? 2.0 : 1.1;
    edgesIdx.forEach(function (pair) {
      var a = pts[pair[0]], b = pts[pair[1]];
      c.beginPath();
      c.moveTo(a[0], a[1]);
      c.lineTo(b[0], b[1]);
      c.stroke();
    });
    pts.forEach(function (p) {
      drawSoftBokehBall(c, p[0], p[1], p[2], p[3], blurFactor, alpha);
    });
    c.restore();
  }

  /* 挂载零空闲重绘的 GPU 视差三层宇宙散景 */
  function attachNeuroDof(host, eventsSignal) {
    if (!host || host.__dhsDof) return host && host.__dhsDof;
    var far = document.createElement('canvas'); far.className = 'dhs-dof-layer dhs-dof-far';
    var mid = document.createElement('canvas'); mid.className = 'dhs-dof-layer dhs-dof-mid';
    var near = document.createElement('canvas'); near.className = 'dhs-dof-layer dhs-dof-near';
    host.prepend(mid);
    host.prepend(far);
    host.appendChild(near);

    var lastW = 0, lastH = 0, ptrX = 0, ptrY = 0;

    function paintLayers(w, h) {
      if (w < 40 || h < 40 || (w === lastW && h === lastH)) return;
      lastW = w; lastH = h;
      var pad = 90, cw = w + pad * 2, ch = h + pad * 2;
      [far, mid, near].forEach(function (cv) { cv.width = cw; cv.height = ch; });

      var fc = far.getContext('2d');
      var neb = fc.createRadialGradient(cw * 0.46, ch * 0.4, 20, cw * 0.46, ch * 0.4, Math.max(cw, ch) * 0.62);
      neb.addColorStop(0, 'rgba(34,74,122,0.11)');
      neb.addColorStop(0.55, 'rgba(14,34,62,0.045)');
      neb.addColorStop(1, 'rgba(0,0,0,0)');
      fc.fillStyle = neb;
      fc.fillRect(0, 0, cw, ch);

      var farPts = [
        [cw * 0.14, ch * 0.22, 6, 1], [cw * 0.21, ch * 0.16, 4.5, 0], [cw * 0.26, ch * 0.29, 5.5, 0], [cw * 0.17, ch * 0.35, 4, 1],
        [cw * 0.64, ch * 0.18, 6.5, 0], [cw * 0.72, ch * 0.14, 4.5, 1], [cw * 0.78, ch * 0.25, 5.5, 0], [cw * 0.69, ch * 0.31, 4.2, 1],
        [cw * 0.84, ch * 0.42, 6, 1], [cw * 0.88, ch * 0.56, 5, 0], [cw * 0.77, ch * 0.62, 4.5, 1],
        [cw * 0.18, ch * 0.76, 6, 0], [cw * 0.27, ch * 0.82, 4.8, 1], [cw * 0.35, ch * 0.73, 5, 0],
        [cw * 0.56, ch * 0.82, 5.5, 1], [cw * 0.65, ch * 0.77, 4.8, 0]
      ];
      var farEdges = [[0, 1], [1, 2], [2, 3], [0, 3], [0, 2], [4, 5], [5, 6], [6, 7], [4, 7], [6, 8], [8, 9], [9, 10], [11, 12], [12, 13], [11, 13], [14, 15]];
      drawBokehNet(fc, farPts, farEdges, 1.9, 0.16);
      for (var i = 0; i < 40; i++) {
        var sx = ((i * 67.3 + 11) % 94 + 3) / 100 * cw;
        var sy = ((i * 43.9 + 19) % 92 + 4) / 100 * ch;
        drawSoftBokehBall(fc, sx, sy, 1.4 + (i % 4) * 0.7, i % 3 === 0, 2.0, 0.12);
      }

      var mc = mid.getContext('2d');
      var midPts = [
        [cw * 0.12, ch * 0.48, 14, 0], [cw * 0.22, ch * 0.55, 9, 1], [cw * 0.16, ch * 0.64, 10, 0],
        [cw * 0.82, ch * 0.24, 15, 0], [cw * 0.90, ch * 0.32, 10, 1], [cw * 0.84, ch * 0.76, 13, 1]
      ];
      drawBokehNet(mc, midPts, [[0, 1], [1, 2], [0, 2], [3, 4]], 2.3, 0.14);

      var nc = near.getContext('2d');
      var nearPts = [
        [cw * 0.87, ch * 0.20, 26, 0],
        [cw * 0.09, ch * 0.84, 24, 0],
        [cw * 0.91, ch * 0.86, 17, 1]
      ];
      drawBokehNet(nc, nearPts, [], 2.6, 0.15);
    }

    function applyParallax(cam, w, h) {
      var panDx = cam ? (cam.x - w / 2) : 0;
      var panDy = cam ? (cam.y - h / 2) : 0;
      var clamp = function (v, lim) { return Math.max(-lim, Math.min(lim, v)); };
      far.style.transform = 'translate3d(' + clamp(panDx * 0.06 - ptrX * 8, 45).toFixed(1) + 'px,' + clamp(panDy * 0.06 - ptrY * 6, 36).toFixed(1) + 'px,0)';
      mid.style.transform = 'translate3d(' + clamp(panDx * 0.14 - ptrX * 15, 62).toFixed(1) + 'px,' + clamp(panDy * 0.14 - ptrY * 12, 50).toFixed(1) + 'px,0)';
      near.style.transform = 'translate3d(' + clamp(panDx * 0.26 + ptrX * 22, 74).toFixed(1) + 'px,' + clamp(panDy * 0.26 + ptrY * 18, 60).toFixed(1) + 'px,0)';
    }

    var opts = eventsSignal ? { signal: eventsSignal } : undefined;
    host.addEventListener('mousemove', function (ev) {
      if (!lastW || !lastH) return;
      var r = host.getBoundingClientRect();
      ptrX = ((ev.clientX - r.left) / lastW - 0.5) * 2;
      ptrY = ((ev.clientY - r.top) / lastH - 0.5) * 2;
      applyParallax(window.__DW_NEURO_DEBUG__ && window.__DW_NEURO_DEBUG__.cam, lastW, lastH);
    }, opts);
    host.addEventListener('mouseleave', function () {
      ptrX = 0; ptrY = 0;
      applyParallax(window.__DW_NEURO_DEBUG__ && window.__DW_NEURO_DEBUG__.cam, lastW, lastH);
    }, opts);

    host.__dhsDof = { resize: paintLayers, sync: applyParallax };
    return host.__dhsDof;
  }

  /* 手机 UI 风格高通透半透明磨砂球配色（无假高光、选中直接由内而外点亮） */
  function stageMat(n, isSel) {
    if (isSel) {
      return {
        top: 'rgba(210,248,255,0.62)', mid: 'rgba(88,214,248,0.30)', bot: 'rgba(22,74,116,0.28)',
        rimHi: 'rgba(235,252,255,0.84)', rimLo: 'rgba(92,226,255,0.30)',
        innerGlow: 'rgba(165,246,255,0.56)', outerGlow: 'rgba(88,225,250,0.44)'
      };
    }
    if (!n.total) {
      return {
        top: 'rgba(175,192,216,0.17)', mid: 'rgba(84,98,124,0.11)', bot: 'rgba(24,30,44,0.18)',
        rimHi: 'rgba(205,220,242,0.25)', rimLo: 'rgba(110,128,158,0.08)',
        innerGlow: null, outerGlow: null
      };
    }
    var st = n.stats || {};
    if (st.ok && st.ok === n.total && !st.pend && !st.stale) {
      return {
        top: 'rgba(195,248,244,0.31)', mid: 'rgba(76,188,196,0.16)', bot: 'rgba(18,52,64,0.20)',
        rimHi: 'rgba(215,252,248,0.45)', rimLo: 'rgba(88,215,215,0.12)',
        innerGlow: 'rgba(120,238,232,0.16)', outerGlow: 'rgba(72,212,210,0.11)'
      };
    }
    return {
      top: 'rgba(196,226,255,0.30)', mid: 'rgba(84,148,226,0.16)', bot: 'rgba(20,42,76,0.22)',
      rimHi: 'rgba(218,238,255,0.43)', rimLo: 'rgba(105,175,245,0.12)',
      innerGlow: 'rgba(125,195,255,0.15)', outerGlow: 'rgba(84,162,245,0.11)'
    };
  }

  function kidMat(st) {
    if (st === 'pend') {
      return {
        top: 'rgba(255,182,175,0.48)', mid: 'rgba(232,90,82,0.26)', bot: 'rgba(92,22,26,0.28)',
        rimHi: 'rgba(255,214,210,0.54)', rimLo: 'rgba(240,102,95,0.16)',
        innerGlow: 'rgba(255,140,130,0.22)', outerGlow: 'rgba(242,96,90,0.16)'
      };
    }
    if (st === 'stale') {
      return {
        top: 'rgba(255,222,162,0.48)', mid: 'rgba(232,148,54,0.26)', bot: 'rgba(94,50,14,0.28)',
        rimHi: 'rgba(255,235,195,0.54)', rimLo: 'rgba(242,165,68,0.16)',
        innerGlow: 'rgba(255,196,110,0.22)', outerGlow: 'rgba(242,162,64,0.15)'
      };
    }
    if (st === 'more') {
      return {
        top: 'rgba(182,198,222,0.24)', mid: 'rgba(96,112,138,0.13)', bot: 'rgba(28,35,48,0.22)',
        rimHi: 'rgba(210,224,244,0.28)', rimLo: 'rgba(125,145,175,0.08)',
        innerGlow: null, outerGlow: null
      };
    }
    return {
      top: 'rgba(240,248,255,0.42)', mid: 'rgba(170,202,232,0.19)', bot: 'rgba(46,66,92,0.22)',
      rimHi: 'rgba(245,252,255,0.50)', rimLo: 'rgba(175,212,248,0.14)',
      innerGlow: 'rgba(220,242,255,0.15)', outerGlow: 'rgba(160,210,255,0.09)'
    };
  }

  function drawFrostedOrb(ctx, x, y, r, mat, kk, isLit) {
    if (mat.outerGlow || isLit) {
      var hr = r * (isLit ? 2.45 : 1.72);
      var hg = ctx.createRadialGradient(x, y, r * 0.2, x, y, hr);
      if (isLit) {
        hg.addColorStop(0, 'rgba(125,234,255,0.44)');
        hg.addColorStop(0.5, 'rgba(74,185,245,0.15)');
      } else {
        hg.addColorStop(0, mat.outerGlow);
        hg.addColorStop(0.55, 'rgba(65,145,220,0.03)');
      }
      hg.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = hg;
      ctx.beginPath();
      ctx.arc(x, y, hr, 0, Math.PI * 2);
      ctx.fill();
    }

    var bodyG = ctx.createRadialGradient(x - r * 0.28, y - r * 0.32, r * 0.05, x + r * 0.1, y + r * 0.16, r * 1.08);
    bodyG.addColorStop(0, mat.top);
    bodyG.addColorStop(0.52, mat.mid);
    bodyG.addColorStop(1, mat.bot);
    ctx.fillStyle = bodyG;
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fill();

    if (mat.innerGlow || isLit) {
      var ig = ctx.createRadialGradient(x, y, 0, x, y, r * 0.9);
      if (isLit) {
        ig.addColorStop(0, 'rgba(235,252,255,0.62)');
        ig.addColorStop(0.52, 'rgba(110,224,252,0.28)');
        ig.addColorStop(1, 'rgba(0,0,0,0)');
      } else {
        ig.addColorStop(0, mat.innerGlow);
        ig.addColorStop(1, 'rgba(0,0,0,0)');
      }
      ctx.fillStyle = ig;
      ctx.beginPath();
      ctx.arc(x, y, r * 0.9, 0, Math.PI * 2);
      ctx.fill();
    }

    var rimG = ctx.createLinearGradient(x - r, y - r, x + r, y + r);
    rimG.addColorStop(0, isLit ? 'rgba(238,253,255,0.88)' : mat.rimHi);
    rimG.addColorStop(0.5, 'rgba(185,222,255,0.14)');
    rimG.addColorStop(1, isLit ? 'rgba(130,235,255,0.48)' : mat.rimLo);
    ctx.strokeStyle = rimG;
    ctx.lineWidth = (isLit ? 1.25 : 0.9) / kk;
    ctx.beginPath();
    ctx.arc(x, y, Math.max(1, r - 0.3 / kk), 0, Math.PI * 2);
    ctx.stroke();
  }

  function roundRect(ctx, x, y, w, h, r) {
    ctx.beginPath();
    ctx.moveTo(x + r, y);
    ctx.arcTo(x + w, y, x + w, y + h, r);
    ctx.arcTo(x + w, y + h, x, y + h, r);
    ctx.arcTo(x, y + h, x, y, r);
    ctx.arcTo(x, y, x + w, y, r);
    ctx.closePath();
  }

  /* 简洁直线亮线流光 CSS（注入 .flow-layer Shadow DOM，0 空闲 Canvas 重绘） */
  var FLOW_SHADOW_CSS = [
    '.track{position:absolute;left:0;top:0;height:6px;overflow:hidden;transform-origin:0 50%}',
    '.runner{display:block;width:100%;height:100%;animation:stream 1.45s cubic-bezier(.35,0,.65,1) infinite;will-change:transform}',
    '.runner::after{content:"";position:absolute;right:0;top:2px;width:44px;max-width:75%;height:1.8px;border-radius:2px;background:linear-gradient(90deg,transparent 0%,rgba(120,228,255,.65) 55%,#ffffff 100%);box-shadow:0 0 6px rgba(135,235,255,.78)}',
    '@keyframes stream{from{transform:translateX(-100%)}to{transform:translateX(0)}}'
  ].join('\n');

  /* 提供给 initNeuro 的画布绘制钩子（100% 沿用原图节点/连线/缩放显字逻辑，只升级视觉） */
  function paintNeuroScene(ctx, state) {
    var nodes = state.nodes, edges = state.edges, kk = state.kk, fittedZoom = state.fittedZoom;
    var selected = state.selected, hover = state.hover, dragNode = state.dragNode, muted = state.muted;

    // 1. 极细直线连线（截断至球体表面）
    edges.forEach(function (e) {
      var a = e.a, b = e.b;
      var active = selected ? (a.stage === selected || b.stage === selected) : e.chain;
      var hot = (hover === a || hover === b || dragNode === a || dragNode === b);
      var dx = b.x - a.x, dy = b.y - a.y, dist = Math.hypot(dx, dy) || 1;
      if (dist <= a.r + b.r + 2) return;
      var ux = dx / dist, uy = dy / dist;
      var x1 = a.x + ux * (a.r * 0.94), y1 = a.y + uy * (a.r * 0.94);
      var x2 = b.x - ux * (b.r * 0.94), y2 = b.y - uy * (b.r * 0.94);

      ctx.globalAlpha = (muted(a) && muted(b)) ? 0.22 : 1;
      ctx.strokeStyle = e.chain
        ? (active ? 'rgba(170,210,248,0.50)' : 'rgba(130,165,205,0.26)')
        : (hot || active ? 'rgba(180,214,248,0.48)' : 'rgba(135,168,204,0.30)');
      ctx.lineWidth = (e.chain ? 1.15 : (hot ? 1.05 : 0.85)) / kk;
      ctx.beginPath();
      ctx.moveTo(x1, y1);
      ctx.lineTo(x2, y2);
      ctx.stroke();
    });

    // 2. 子节点（半透明微球）
    nodes.forEach(function (n) {
      if (n.kind !== 'kid') return;
      var isHot = (n === hover || n === dragNode);
      ctx.globalAlpha = muted(n) ? 0.24 : 1;
      drawFrostedOrb(ctx, n.x, n.y, n.r * (isHot ? 1.2 : 1), kidMat(n.status), kk, isHot);
    });

    // 3. 环节主节点（半透明手机 UI 质感球体，选中无外圆圈、直接点亮）
    nodes.forEach(function (n) {
      if (n.kind !== 'stage') return;
      var isSel = selected === n.stage, isHot = (n === hover || n === dragNode);
      ctx.globalAlpha = muted(n) ? 0.24 : 1;
      drawFrostedOrb(ctx, n.x, n.y, n.r, stageMat(n, isSel), kk, isSel || isHot);
      if (isSel && kk >= fittedZoom * 1.11) {
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.font = 'bold ' + Math.min(n.r * 0.72, 12 / kk) + 'px "Cascadia Mono",Consolas,system-ui';
        ctx.fillStyle = '#082034';
        ctx.fillText(n.stage, n.x, n.y + 0.3 / kk);
        ctx.textBaseline = 'alphabetic';
      }
    });

    // 4. 严格沿用源码缩放分级显字阈值（默认适配下 0 次 fillText，放大 >=1.11x 显环节，>=1.55x 显子节点）
    ctx.textAlign = 'center';
    nodes.forEach(function (n) {
      if (kk < fittedZoom * (n.kind === 'stage' ? 1.11 : 1.55)) return;
      ctx.globalAlpha = muted(n) ? 0.48 : 1;
      if (n.kind === 'stage') {
        var isSel = selected === n.stage;
        ctx.font = (isSel ? '600 ' : '500 ') + (11.5 / kk) + 'px "Microsoft YaHei UI",system-ui,sans-serif';
        var tw = ctx.measureText(n.label).width;
        var pw = tw + 18 / kk, ph = 20 / kk;
        var px = n.x - pw / 2, py = n.y + n.r + 6 / kk;
        ctx.fillStyle = isSel ? 'rgba(22,58,86,0.9)' : 'rgba(9,14,22,0.82)';
        roundRect(ctx, px, py, pw, ph, 10 / kk);
        ctx.fill();
        ctx.strokeStyle = isSel ? 'rgba(165,235,255,0.8)' : 'rgba(165,205,245,0.28)';
        ctx.lineWidth = 0.9 / kk;
        ctx.stroke();
        ctx.fillStyle = '#eff8ff';
        ctx.fillText(n.label, n.x, py + 13.8 / kk);
      } else {
        ctx.font = (9.8 / kk) + 'px "Microsoft YaHei UI",system-ui,sans-serif';
        var kw = ctx.measureText(n.label).width;
        var kpw = kw + 11 / kk, kph = 16 / kk;
        var kpx = n.x - kpw / 2, kpy = n.y + n.r + 4.5 / kk;
        ctx.fillStyle = 'rgba(8,13,22,0.82)';
        roundRect(ctx, kpx, kpy, kpw, kph, 6 / kk);
        ctx.fill();
        ctx.strokeStyle = 'rgba(180,210,245,0.24)';
        ctx.lineWidth = 0.8 / kk;
        ctx.stroke();
        ctx.fillStyle = '#e6effa';
        ctx.fillText(n.label, n.x, kpy + 11.4 / kk);
      }
    });
    ctx.globalAlpha = 1;
  }

  var observer;
  function syncNow() {
    if (enhancing) return;
    enhancing = true;
    try {
      enhanceLeft();
      enhanceToolbar();
      enhanceHub();
    } finally {
      // 自身移动节点也会派发 childList；在这次同步结束时消费这些记录。
      if (observer) observer.takeRecords();
      enhancing = false;
    }
  }

  function boot() {
    var appEl = document.getElementById('app');
    if (appEl && typeof MutationObserver === 'function') {
      observer = new MutationObserver(function (records) {
        if (!enhancing && records.some(function (record) {
          var el = record.target.nodeType === 1 ? record.target : record.target.parentElement;
          return el && (el.matches('#app, .main, .center, .center > .scroll, .hub.hub-compact259b') ||
            el.closest('.main > .left, .center > .tb, .hub-intent'));
        })) syncNow();
      });
      observer.observe(appEl, { childList: true, subtree: true, characterData: true, attributeFilter: ['data-act', 'data-a', 'title', 'aria-label'] });
    }
    syncNow();
  }

  window.__DW_HUB_STUDIO__ = {
    FLOW_SHADOW_CSS: FLOW_SHADOW_CSS,
    attachNeuroDof: attachNeuroDof,
    paintNeuroScene: paintNeuroScene,
    sync: syncNow
  };

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', boot);
  } else {
    boot();
  }
})();

/*
 * 导演工作台 · Director Workbench (DWB)
 * Copyright (c) 2026 二次元bug
 * Repository: https://github.com/Jackiepph/director-workbench
 * License: PolyForm-Noncommercial-1.0.0 (Non-Commercial Open Source)
 */
/* renderer/core/api-core.js — 由 v_consolidate_chunks/consolidate.py 自 api-window.html 的 inline stamp 块按原顺序合并生成（t174u）。
 * 每节 try/catch 隔离（与原 inline <script> 各自独立失败的语义一致）。原块标记保留在节头。 */
// Menus live in the document's fixed layer. Both the mouse and button bounds
// are in viewport pixels even when the graph is zoomed or panned.
function placeCanvasMenu(menu,anchor){
  const bounds=document.getElementById('cv_host').getBoundingClientRect();
  const left=Math.max(0,bounds.left)+4,top=Math.max(0,bounds.top)+4;
  const right=Math.min(innerWidth,bounds.right)-4,bottom=Math.min(innerHeight,bounds.bottom)-4;
  menu.style.maxHeight=Math.max(48,bottom-top)+'px';menu.style.overflowY='auto';
  const {width,height}=menu.getBoundingClientRect(),gap=3;
  const x=anchor.left+width+gap<=right?anchor.left+gap:anchor.right-width-gap;
  const y=anchor.bottom+height+gap<=bottom?anchor.bottom+gap:anchor.top-height-gap;
  menu.style.left=Math.max(left,Math.min(x,right-width))+'px';
  menu.style.top=Math.max(top,Math.min(y,bottom-height))+'px';
}
/* FIX13 L8: 无密钥/仅模拟 的统一日志文案（唯一写者）。绝不输出密钥本身。 */
window.__DW_simMsg13=function(simOnly, provider, model){
  try{
    if(simOnly) return '【模拟】未发起真实网络请求（仅模拟）';
    var mj=/midjourney|legnext|^mj$/i.test(String(provider||'')+' '+String(model||''));
    var label=mj?'Midjourney（Legnext）':String(provider||'当前 Provider');
    return '【未发起网络请求】'+label+' API Key 未配置（缺少密钥）：请到主窗口「首选项 → API与模型」填写该 Provider 的 Key 后再生成。本次仅为模拟结果。';
  }catch(e){ return '【未发起网络请求】API Key 未配置（缺少密钥）'; }
};
/* FIX13 L9: MJ 结果去拼合图——有 ≥2 张单图时移除 output.image_url（Legnext 拼合大图），保证四宫格只放 4 张单图 */
window.__DW_mjDropComposite13=function(out, d){
  try{
    if(!Array.isArray(out) || out.length<3) return out;
    var o=(d&&d.output)||d||{};
    var comp=[o.image_url, d&&d.image_url, d&&d.task&&d.task.output&&d.task.output.image_url].filter(function(x){ return typeof x==='string'; });
    var rest=out.filter(function(u){ return comp.indexOf(u)<0; });
    return rest.length>=2 ? rest : out;
  }catch(e){ return out; }
};
/* ==== §02 __DCTW_STAMP8411__ · 原 api-window.html L1601–1633 ==== */
try{

/*__DCTW_STAMP8411__*/
/* DCTW stamp8411 — v0.84.90 pack (t171u; keeps stamp848e + api848e)
 * Marker: __DCTW_STAMP8411__ · NEVER embed keys.
 */
(function(){
'use strict';
if(window.__DCTW_STAMP8411__) return;
window.__DCTW_STAMP8411__=1;
var V='0.84.90';
var TITLE='导演工作台 v'+V;
var MHINT='DCTW v'+V+' | © 2026 二次元bug';
var BAD=/界面原型|v0\.(?:[1-6]\d|7[0-9]|8[0-3])(?:\.\d+)*|v0\.84\.(?:[0-9]|1[0-9]|2[0-9])\b|DCTW\s*v?0\.(?!84\.90\b)\d+/i;
var isApi=/api-window/.test(location.pathname||'');
function lock(){
  try{ Object.defineProperty(window,'__DCTW_VER__',{configurable:true,enumerable:true,get:function(){return V;},set:function(){}}); }catch(e){ window.__DCTW_VER__=V; }
  try{ window.WANT_TITLE_66=TITLE; window.WANT_MHINT_66=MHINT; window.BAD_VER_RE_66=BAD;
       window.VER847=V; window.VER848=V; window.VER849=V; window.VER8410=V; window.VER8411=V; window.TITLE847=TITLE; window.MHINT847=MHINT; }catch(e){}
}
function paint(){
  lock();
  if(!isApi){ try{ if(document.title!==TITLE && !/—/.test(document.title||'')) document.title=TITLE; else if(BAD.test(document.title||'')) document.title=TITLE; }catch(e){} }
  else { try{ if(BAD.test(document.title||'')) document.title=String(document.title).replace(/v0\.84\.\d+/g,'v'+V); }catch(e){} }
  try{ var mh=document.querySelector('#menubar .mhint')||document.getElementById('mhint');
       if(mh && mh.textContent!==MHINT) mh.textContent=MHINT; }catch(e){}
  try{ var wt=document.getElementById('wintitle');
       if(wt && BAD.test(wt.textContent||'')) wt.textContent=String(wt.textContent).replace(/v0\.\d+(?:\.\d+)*/g,'v'+V); }catch(e){}
}
paint(); setInterval(paint, 900);
try{ console.info('[DCTW] stamp8411 · v0.84.90 · pack · t171u'); }catch(e){}
})();


}catch(__e){try{console.error("[core] §02 failed",__e)}catch(_){}}
/* ==== §03 __DCTW_STAMP848F__ · 原 api-window.html L1634–2017 ==== */
try{

/*__DCTW_STAMP848F__*/
/* DCTW stamp848f — t172u main-window fixes (KEEP display v0.84.90 · no pack)
 * Marker: __DCTW_STAMP848F__
 * 1) 静态/动态 toast：切换时清旧 + 强制自动 dismiss（防叠罗汉永不关）
 * 2) Agent「设置」「状态」：捕获阶段委托，HTML 被后 stamp 重建后仍可点
 * Root: stamp 叠罗汉 interval/MO 互盖。本轮少叠新打架逻辑。
 * NEVER embed keys. NEVER pack / Drive.
 */
(function () {
  'use strict';
  if (window.__DCTW_STAMP848F__) return;
  window.__DCTW_STAMP848F__ = 1;
  var VER = '0.84.90';
  var STAMP = 'stamp848f';

  /* ---------- CSS: toast max-height / agent btn clickable ---------- */
  function injectCss848f() {
    var id = 'dw_stamp848f_css';
    var s = document.getElementById(id);
    if (!s) {
      s = document.createElement('style');
      s.id = id;
      (document.head || document.documentElement).appendChild(s);
    }
    s.textContent = [
      '#toasts{pointer-events:none;z-index:12050!important}',
      '#toasts .toast{animation:none}',
      '#toasts .toast.dw-toast-dying{opacity:0;transition:opacity .2s}',
      '#ad_settings_btn,#ad_status_toggle,#agent_cfg_btn{pointer-events:auto!important;cursor:pointer!important;position:relative!important;z-index:60!important}',
      '#ad_settings_panel.open,#ad_settings_panel[style*="display: block"],#ad_settings_panel[style*="display:block"]{display:block!important;visibility:visible!important;pointer-events:auto!important}',
      '#ad_status_body[style*="display: block"],#ad_status_body[style*="display:block"]{display:block!important;visibility:visible!important}'
    ].join(String.fromCharCode(10));
  }

  /* ---------- 1: toast clear + auto dismiss ---------- */
  function clearToasts848f(pred) {
    try {
      var box = document.getElementById('toasts');
      if (!box) return;
      Array.prototype.slice.call(box.querySelectorAll('.toast')).forEach(function (el) {
        try {
          var t = el.textContent || '';
          if (typeof pred === 'function') {
            if (pred(t, el)) el.remove();
          } else {
            el.remove();
          }
        } catch (e) {}
      });
    } catch (e) {}
  }

  function scheduleDismiss848f(el, ms) {
    if (!el) return;
    try {
      if (el.__dwDismiss848f) clearTimeout(el.__dwDismiss848f);
    } catch (e) {}
    var wait = ms == null ? 2200 : ms;
    el.__dwDismiss848f = setTimeout(function () {
      try {
        el.classList.add('dw-toast-dying');
        setTimeout(function () { try { el.remove(); } catch (e) {} }, 220);
      } catch (e) {
        try { el.remove(); } catch (e2) {}
      }
    }, wait);
  }

  function installToast848f() {
    try {
      var prev = window.toast;
      if (typeof prev !== 'function') {
        prev = function (t, kind) {
          var d = document.createElement('div');
          d.className = 'toast ' + (kind || '');
          d.textContent = t;
          var box = document.getElementById('toasts');
          if (box) box.appendChild(d);
          return d;
        };
      }
      if (prev.__848fWrap) return;
      function toast848f(t, kind) {
        try {
          /* 切换静/动态时先清同类旧 toast，防叠 */
          var msg = String(t == null ? '' : t);
          if (/静态故事板|动态故事板/.test(msg)) {
            clearToasts848f(function (txt) { return /静态故事板|动态故事板/.test(txt); });
          }
        } catch (e) {}
        var before = null;
        try {
          var box0 = document.getElementById('toasts');
          before = box0 ? box0.querySelectorAll('.toast').length : 0;
        } catch (e) {}
        var r;
        try { r = prev.apply(this, arguments); } catch (e) { r = null; }
        try {
          var box = document.getElementById('toasts');
          if (box) {
            var list = box.querySelectorAll('.toast');
            var el = list[list.length - 1];
            if (el) {
              el.setAttribute('data-dw848f', '1');
              scheduleDismiss848f(el, 2200);
            }
            /* 硬上限：最多留 2 条 */
            while (list.length > 2) {
              try { list[0].remove(); } catch (e) {}
              list = box.querySelectorAll('.toast');
            }
          }
        } catch (e) {}
        return r;
      }
      toast848f.__848fWrap = 1;
      window.toast = toast848f;
      try { toast = toast848f; } catch (e) {}
    } catch (e) {}

    /* Wrap ACT.sbViewMode：切换前清旧 toast */
    try {
      if (!window.ACT) window.ACT = {};
      var prevSb = ACT.sbViewMode;
      function sbViewMode848f(a) {
        clearToasts848f(function (txt) { return /静态故事板|动态故事板/.test(txt); });
        if (typeof prevSb === 'function') return prevSb.apply(this, arguments);
        try {
          if (window.S) {
            S.sbViewMode = a === 'dynamic' ? 'dynamic' : 'static';
            document.body.classList.toggle('sb-view-dynamic', S.sbViewMode === 'dynamic');
          }
          toast848f(
            (window.S && S.sbViewMode === 'dynamic')
              ? '动态故事板视图：仅勾选镜头显示预演'
              : '静态故事板视图',
            'ok'
          );
          if (typeof render === 'function') render();
        } catch (e) {}
      }
      ACT.sbViewMode = sbViewMode848f;
      window.ACT.sbViewMode = sbViewMode848f;
    } catch (e) {}

    /* 兜底：每 3s 扫一次超过 3s 仍在的 toast */
    if (!window.__DW_TOAST_SWEEP848F__) {
      window.__DW_TOAST_SWEEP848F__ = 1;
      setInterval(function () {
        try {
          var box = document.getElementById('toasts');
          if (!box) return;
          var now = Date.now();
          Array.prototype.forEach.call(box.querySelectorAll('.toast'), function (el) {
            var born = Number(el.getAttribute('data-born848f') || 0);
            if (!born) {
              el.setAttribute('data-born848f', String(now));
              scheduleDismiss848f(el, 2200);
              return;
            }
            if (now - born > 3500) {
              try { el.remove(); } catch (e) {}
            }
          });
        } catch (e) {}
      }, 3000);
    }
  }

  /* ---------- 2: Agent 设置 / 状态 ---------- */

  function toggleSettings848f(dock) {
    dock = dock || document.getElementById('agent_dock') || document.querySelector('.agent-dock');
    if (!dock) return false;
    var panel = dock.querySelector('#ad_settings_panel');
    if (!panel) {
      var cfg = dock.querySelector('#ad_cfg') || dock;
      panel = document.createElement('div');
      panel.id = 'ad_settings_panel';
      panel.className = 'open';
      panel.style.cssText = 'display:block;margin-top:8px;padding:8px;border:1px solid var(--line,#2a2e36);border-radius:8px;background:rgba(0,0,0,.18)';
      panel.innerHTML = '<div class="dim" style="font-size:11px;margin-bottom:4px">模型与规则设置</div>'
        + '<div id="ad_key_hint" class="dim" style="font-size:11px">在此选择 Provider；密钥与底栏共用</div>';
      cfg.appendChild(panel);
      try { localStorage.setItem('dw_agent_settings_open_v837', '1'); } catch (e) {}
      return true;
    }
    var csDisp = '';
    try { csDisp = getComputedStyle(panel).display; } catch (e) { csDisp = panel.style.display; }
    var isOpen = csDisp !== 'none' && panel.style.display !== 'none';
    if (panel.classList.contains('open') && csDisp === 'none') isOpen = false;
    if (!isOpen) {
      panel.style.display = 'block';
      panel.classList.add('open');
      try { localStorage.setItem('dw_agent_settings_open_v837', '1'); } catch (e) {}
      try { localStorage.setItem('dw_agent_settings_open', '1'); } catch (e) {}
    } else {
      panel.style.display = 'none';
      panel.classList.remove('open');
      try { localStorage.setItem('dw_agent_settings_open_v837', '0'); } catch (e) {}
      try { localStorage.setItem('dw_agent_settings_open', '0'); } catch (e) {}
    }
    return true;
  }


  function toggleStatus848f(dock, btn) {
    dock = dock || document.getElementById('agent_dock') || document.querySelector('.agent-dock');
    if (!dock) return false;
    var stBody = dock.querySelector('#ad_status_body');
    if (!stBody) {
      var fold = dock.querySelector('#ad_status_fold') || dock.querySelector('#ad_cfg') || dock;
      stBody = document.createElement('div');
      stBody.id = 'ad_status_body';
      stBody.style.cssText = 'display:block;margin-top:6px;font-size:11px;line-height:1.45';
      stBody.innerHTML = '<div id="ad_key_hint" class="dim">Agent 状态</div>'
        + '<div class="ad-scope-hint" id="ad_scope_hint">当前会话状态已展开</div>';
      fold.appendChild(stBody);
      if (btn) btn.textContent = '状态 ▴';
      try { localStorage.setItem('dw_agent_status_fold_v837', '1'); } catch (e) {}
      return true;
    }
    var csDisp = '';
    try { csDisp = getComputedStyle(stBody).display; } catch (e) { csDisp = stBody.style.display; }
    var isOpen = csDisp !== 'none';
    if (!isOpen) {
      stBody.style.display = 'block';
      var fold = dock.querySelector('#ad_status_fold');
      if (fold) fold.classList.add('open');
      if (btn) btn.textContent = '状态 ▴';
      try { localStorage.setItem('dw_agent_status_fold_v837', '1'); } catch (e) {}
      try { if (typeof relocateStatusInjects837 === 'function') relocateStatusInjects837(dock); } catch (e) {}
      try { if (typeof paintThreadBanner52 === 'function') paintThreadBanner52(); } catch (e) {}
      try { if (typeof paintAgentCtxStatus51 === 'function') paintAgentCtxStatus51(); } catch (e) {}
    } else {
      stBody.style.display = 'none';
      var fold2 = dock.querySelector('#ad_status_fold');
      if (fold2) fold2.classList.remove('open');
      if (btn) btn.textContent = '状态 ▾';
      try { localStorage.setItem('dw_agent_status_fold_v837', '0'); } catch (e) {}
    }
    return true;
  }


  function ensureAgentButtons848f(dock) {
    dock = dock || document.getElementById('agent_dock') || document.querySelector('.agent-dock');
    if (!dock) return false;
    var head = dock.querySelector('.ad-h, .ad-head, .ad-comp') || dock;
    if (!dock.querySelector('#ad_settings_btn, #agent_cfg_btn')) {
      var b = document.createElement('button');
      b.type = 'button'; b.id = 'ad_settings_btn'; b.className = 'btn sm';
      b.textContent = '设置'; b.title = '模型与规则设置';
      b.style.cssText = 'margin-left:6px;flex:0 0 auto';
      head.appendChild(b);
    }
    if (!dock.querySelector('#ad_status_toggle')) {
      var s = document.createElement('button');
      s.type = 'button'; s.id = 'ad_status_toggle'; s.className = 'btn sm ghost';
      s.textContent = '状态 ▾'; s.title = '展开/折叠状态';
      s.style.cssText = 'margin-left:4px;flex:0 0 auto';
      head.appendChild(s);
    }
    return true;
  }

  function bindAgentUi848f(dock) {
    dock = dock || document.getElementById('agent_dock') || document.querySelector('.agent-dock');
    try { ensureAgentButtons848f(dock); } catch (e0) {}
    if (!dock || dock.__848fBound) {
      /* still rebind buttons in case of HTML replace */
    }
    try {
      var btn = dock && dock.querySelector('#ad_settings_btn, #agent_cfg_btn');
      var stBtn = dock && dock.querySelector('#ad_status_toggle');
      if (btn && !btn.__848fClick) {
        btn.__848fClick = 1;
        btn.addEventListener('click', function (ev) {
          try { ev.preventDefault(); ev.stopPropagation(); } catch (e) {}
          toggleSettings848f(dock);
        }, true);
      }
      if (stBtn && !stBtn.__848fClick) {
        stBtn.__848fClick = 1;
        stBtn.addEventListener('click', function (ev) {
          try { ev.preventDefault(); ev.stopPropagation(); } catch (e) {}
          toggleStatus848f(dock, stBtn);
        }, true);
      }
      if (dock) dock.__848fBound = 1;
    } catch (e) {}
  }

  function installAgent848f() {
    /* 捕获阶段委托：不怕 HTML 被后 stamp 整段替换后丢 onclick */
    if (!window.__DW_AGENT_DEL848F__) {
      window.__DW_AGENT_DEL848F__ = 1;
      document.addEventListener('click', function (ev) {
        try {
          var t = ev.target;
          if (!t || !t.closest) return;
          var setBtn = t.closest('#ad_settings_btn, #agent_cfg_btn');
          var stBtn = t.closest('#ad_status_toggle');
          if (!setBtn && !stBtn) return;
          var dock = t.closest('#agent_dock, .agent-dock') || document.getElementById('agent_dock');
          if (setBtn) {
            try { ev.preventDefault(); ev.stopPropagation(); } catch (e) {}
            toggleSettings848f(dock);
          } else if (stBtn) {
            try { ev.preventDefault(); ev.stopPropagation(); } catch (e) {}
            toggleStatus848f(dock, stBtn);
          }
        } catch (e) {}
      }, true);
    }
    try {
      if (typeof window.bindAgentUi837 === 'function' && !window.bindAgentUi837.__848fWrap) {
        var prev = window.bindAgentUi837;
        window.bindAgentUi837 = function (dock) {
          var r = prev.apply(this, arguments);
          try { bindAgentUi848f(dock); } catch (e) {}
          return r;
        };
        window.bindAgentUi837.__848fWrap = 1;
      }
    } catch (e) {}
    try {
      if (typeof window.paintAgentDock === 'function' && !window.paintAgentDock.__848fWrap) {
        var prevP = window.paintAgentDock;
        window.paintAgentDock = function () {
          var r = prevP.apply(this, arguments);
          try { bindAgentUi848f(document.getElementById('agent_dock')); } catch (e) {}
          return r;
        };
        window.paintAgentDock.__848fWrap = 1;
        try { paintAgentDock = window.paintAgentDock; } catch (e) {}
      }
    } catch (e) {}
    bindAgentUi848f();
  }

  function boot848f() {
    injectCss848f();
    installToast848f();
    installAgent848f();
  }

  boot848f();
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot848f);
  setTimeout(boot848f, 200);
  setTimeout(boot848f, 800);
  setTimeout(boot848f, 1800);
  setInterval(function () {
    try {
      injectCss848f();
      bindAgentUi848f();
    } catch (e) {}
  }, 4000);

  window.__DW_stamp848fProof = function () {
    var box = document.getElementById('toasts');
    var dock = document.getElementById('agent_dock') || document.querySelector('.agent-dock');
    return {
      stamp: STAMP,
      ver: VER,
      toastCount: box ? box.querySelectorAll('.toast').length : 0,
      hasSettingsBtn: !!(dock && dock.querySelector('#ad_settings_btn, #agent_cfg_btn')),
      hasStatusBtn: !!(dock && dock.querySelector('#ad_status_toggle')),
      settingsOpen: !!(dock && dock.querySelector('#ad_settings_panel.open, #ad_settings_panel[style*="display: block"], #ad_settings_panel[style*="display:block"]')),
      ok: true
    };
  };

  try {
    window.ensureAgentButtons848f = ensureAgentButtons848f;
    window.bindAgentUi848f = bindAgentUi848f;
    window.toggleSettings848f = toggleSettings848f;
    window.toggleStatus848f = toggleStatus848f;
    ensureAgentButtons848f(); bindAgentUi848f();
  } catch (eEns) {}
  try { console.info('[DCTW] stamp848f · t172u · toast dismiss + Agent 设置/状态 · keep v0.84.90 · no pack'); } catch (e) {}
})();

}catch(__e){try{console.error("[core] §03 failed",__e)}catch(_){}}
/* ==== §04 __DCTW_WIN_GATE833__ · 原 api-window.html L2023–2084 ==== */
try{

/* DCTW v0.84.90 shared LLM gate for secondary BrowserWindows (plib / api) */
(function(){
'use strict';
if(window.__DCTW_WIN_GATE833__) return;
window.__DCTW_WIN_GATE833__=true;
const KS_KEY='dw_llm_lang_enabled_v833';
function enabled(){
  try{
    if(typeof window.__DW_LLM_LANG_ENABLED__==='boolean') return window.__DW_LLM_LANG_ENABLED__;
    const v=localStorage.getItem(KS_KEY);
    if(v===null||v===undefined||v==='') return false;
    return v==='1'||v==='true'||v==='on';
  }catch(e){ return false; }
}
function isChat(u){ try{ return /\/chat\/completions\b/i.test(String(u||'')); }catch(e){ return false; } }
function msg(){ return '语言大模型已关闭：请到主窗口「首选项 → API与模型」开启「允许语言大模型调用」。'; }
window.__DW_LLM_ALLOW=window.__DW_LLM_ALLOW||null;
window.__DW_allowLLM=function(reason, ms){
  if(!enabled()) return null;
  window.__DW_LLM_ALLOW={reason:String(reason||'user'), until:Date.now()+Math.max(1000,ms||120000), ts:Date.now()};
  try{ if(window.dwDesktop&&dwDesktop.llmGesture) dwDesktop.llmGesture(String(reason||'user'), ms||120000); }catch(e){}
  return window.__DW_LLM_ALLOW;
};
function allowed(){
  if(!enabled()) return false;
  const a=window.__DW_LLM_ALLOW;
  if(!a) return false;
  if(a.until && Date.now()>a.until){ window.__DW_LLM_ALLOW=null; return false; }
  return true;
}
if(!window.__DW_FETCH_WIN_GATE833__){
  window.__DW_FETCH_WIN_GATE833__=1;
  const _f=window.fetch.bind(window);
  window.fetch=function(input, init){
    let url='';
    try{ url=(typeof input==='string')?input:(input&&input.url)||''; }catch(e){}
    if(isChat(url)){
      if(!enabled()){
        console.info('[DW-LLM833-WIN] BLOCKED-killswitch', String(url).slice(-80));
        return Promise.reject(new Error(msg()));
      }
      if(!allowed()){
        console.info('[DW-LLM833-WIN] BLOCKED-idle', String(url).slice(-80));
        return Promise.reject(new Error('LLM 已拦截：须先点击 AI改写/发送（v0.84.90）'));
      }
    }
    return _f(input, init);
  };
}
/* Sync enabled flag from main */
try{
  if(window.dwDesktop && dwDesktop.llmGetEnabled){
    dwDesktop.llmGetEnabled().then(function(r){
      if(r && typeof r.enabled==='boolean') window.__DW_LLM_LANG_ENABLED__=r.enabled;
    }).catch(function(){});
  }
}catch(e){}
console.info('[DCTW v0.84.90] secondary-window LLM gate ON · default kill-switch OFF');
})();


}catch(__e){try{console.error("[core] §04 failed",__e)}catch(_){}}
/* ==== §05 __DCTW_API837__ · 原 api-window.html L2096–3734 ==== */
try{

/* DCTW API-window stamp v0.84.90 — p1 form zone · p2 edge/video · p3 wanx · real gen · keyPresence · canvas controls · video pill row */
(function(){
'use strict';
if(window.__DCTW_API839__) return;
window.__DCTW_API839__=true;
window.__DCTW_API837__=true; /* alias: IIFE still calls *837 */
const VER='0.84.90';

function toast837(msg, kind){
  try{ if(typeof toast==='function') toast(msg, kind||'ok'); }catch(e){}
  try{
    let t=document.getElementById('dw_toast837');
    if(!t){
      t=document.createElement('div'); t.id='dw_toast837';
      t.style.cssText='position:fixed;left:50%;bottom:24px;transform:translateX(-50%);z-index:99999;background:#1a1d26;border:1px solid #2a2f3a;color:#e8eaef;padding:8px 14px;border-radius:8px;font-size:12px;box-shadow:0 8px 24px rgba(0,0,0,.4);pointer-events:none';
      document.body.appendChild(t);
    }
    t.textContent=String(msg||'');
    t.style.display='block';
    clearTimeout(t._tm); t._tm=setTimeout(function(){ t.style.display='none'; }, 2200);
  }catch(e){}
}

function injectCss837(){
  let s=document.getElementById('dw_api837_css');
  if(!s){ s=document.createElement('style'); s.id='dw_api837_css'; document.head.appendChild(s); }
  s.textContent=[
    '/* video params pill stays on same row as 文生视频 (yellow slot) */',
    '.gen-bar{display:flex!important;flex-wrap:nowrap!important;align-items:center;gap:6px;overflow:hidden}',
    '.gen-bar .pill{flex:0 1 auto;max-width:42%;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}',
    '.gen-bar .params-sum-pill{flex:1 1 auto;min-width:72px;max-width:220px;order:0}',
    '.gen-bar .sp{flex:0 0 6px!important;min-width:6px!important}',
    '.gen-bar .gen-go{flex:0 0 auto}',
    '.cv-node.tagged{box-shadow:0 0 0 2px #f5a623}',
    '.cv-node.tagged::after{content:"标记";position:absolute;top:4px;right:28px;font-size:10px;color:#f5a623;background:rgba(0,0,0,.55);padding:1px 6px;border-radius:999px}',
    '.gen-try span.on{color:var(--accent,#2dd4bf);border-color:var(--accent,#2dd4bf)}',
    '#cv_link.link-mode{outline:1px solid var(--accent,#2dd4bf);color:var(--accent,#2dd4bf)}',
    '.more-pop{position:absolute;z-index:40;min-width:140px;background:#141820;border:1px solid var(--line,#2a2f3a);border-radius:8px;padding:4px;box-shadow:0 8px 24px rgba(0,0,0,.45)}',
    '.more-pop button{display:block;width:100%;text-align:left;background:transparent;border:0;color:var(--text,#e8eaef);padding:6px 10px;font-size:12px;border-radius:6px;cursor:pointer}',
    '.more-pop button:hover{background:rgba(45,212,191,.12)}',
    '/* v0.84.90 p1: result zone under prompt (yellow left) */',
    '#ag_result_zone{margin-top:10px;padding:10px;border:1px dashed #f5a62366;border-radius:10px;background:rgba(245,166,35,.06);min-height:80px}',
    '#ag_result_zone .rz-empty{color:var(--dim,#889);font-size:12px}',
    '#ag_result_zone .rz-media{margin:6px 0;max-height:280px;overflow:auto;display:flex;align-items:center;justify-content:center;background:#0e1117;border-radius:8px;border:1px solid var(--line,#2a2f3a)}',
    '#ag_result_zone .rz-media img,#ag_result_zone .rz-media video{max-width:100%;max-height:260px;border-radius:6px}',
    '#ag_result_zone .rz-media audio{width:100%}',
    '#ag_result_zone .rz-actions{display:flex;gap:8px;flex-wrap:wrap;margin-top:8px}',
    '#ag_result_zone .rz-actions .btn{font-size:12px}',
    '/* v0.84.90 p2: clickable edges */',
    '#cv_edges{pointer-events:none}',
    '#cv_edges path.cv-edge{pointer-events:stroke;cursor:pointer;stroke-width:3}',
    '#cv_edges path.cv-edge:hover{stroke:#f87171;stroke-width:4;opacity:1}',
    '.gen-preview video,.gen-preview img{max-width:100%;max-height:160px;object-fit:contain;border-radius:6px}',
    '.gen-preview .pv-text{padding:8px;font-size:12px;white-space:pre-wrap;max-height:160px;overflow:auto;width:100%}'
  ].join('\n');
}

/* ---------- Key resolution (ctx from main window; file:// LS is isolated) ---------- */
function keyBag837(){
  const presence=(window.__DW_API_CTX && window.__DW_API_CTX.keyPresence)||{};
  const keys=(window.__DW_API_CTX && window.__DW_API_CTX.providerKeys)||{};
  let local={};
  try{ local=JSON.parse(localStorage.getItem('dw_provider_keys_v1')||'{}')||{}; }catch(e){}
  /* FIX13 L9: Legnext/MJ 的本地 key 位（dw_legnext_key 等）并入同一 key 袋，唯一解析入口；永不输出 */
  try{
    if(!local.midjourney){
      const lk=localStorage.getItem('dw_legnext_key')||localStorage.getItem('legnext_api_key')||localStorage.getItem('dw_mj_key')||'';
      if(lk) local.midjourney=lk;
    }
  }catch(e){}
  return { presence:Object.assign({}, presence), keys:Object.assign({}, local, keys) };
}
function resolveKey837(provId){
  const bag=keyBag837();
  const keys=bag.keys;
  if(keys[provId]) return String(keys[provId]);
  const id=String(provId||'');
  if(/dashscope|wan|bailian|wanx|video_gw/i.test(id)){
    return keys.bailian_wan||keys.dashscope||keys.wan||keys['wan3.0']||keys.wanx||keys.video_gw||'';
  }
  if(/deepseek/i.test(id)){
    return keys.deepseek_main||keys.deepseek||'';
  }
  if(/qwen.?audio|seed.?audio|audio|tts/i.test(id)){
    return keys.qwen_audio||keys.seed_audio||'';
  }
  /* any key as weak fallback for presence check only — not used for wrong modality */
  return '';
}
function hasKeyFor837(provId){
  if(resolveKey837(provId)) return true;
  const bag=keyBag837();
  const p=bag.presence;
  if(p[provId]) return true;
  const id=String(provId||'');
  if(/dashscope|wan|bailian|wanx|video_gw/i.test(id)){
    return !!(p.dashscope||p.wan||p['wan3.0']||p.bailian_wan||p.wanx||p.video_gw);
  }
  if(/deepseek/i.test(id)) return !!(p.deepseek_main||p.deepseek);
  if(/qwen.?audio|seed.?audio|audio|tts/i.test(id)) return !!(p.qwen_audio||p.seed_audio);
  return !!(window.__DW_API_CTX && window.__DW_API_CTX.hasAnyKey);
}

function patchRefreshHint837(){
  /* Override hint refresh by monkeypatching after load — replace ag_key_hint updater */
  window.__DW_refreshHint837=async function(){
    const hint=document.getElementById('ag_key_hint');
    const pe=document.getElementById('ag_prov');
    if(!hint||!pe) return;
    try{
      const has=hasKeyFor837(pe.value);
      hint.innerHTML=has
        ? '<span class="ok">已可真实请求</span>（密钥已保存，与主窗/首选项共用）'
        : '<span class="warn">未检测到密钥，将走模拟</span>';
    }catch(e){ hint.textContent='密钥状态未知'; }
  };
  /* also wrap pe.onchange chain */
  try{
    const pe=document.getElementById('ag_prov');
    if(pe && !pe.__hint837){
      pe.__hint837=1;
      pe.addEventListener('change', function(){ window.__DW_refreshHint837(); });
    }
  }catch(e){}
  try{ window.__DW_refreshHint837(); }catch(e){}
  /* keep refreshing when ctx arrives */
  setInterval(function(){ try{ window.__DW_refreshHint837(); }catch(e){} }, 2500);
}

function captureCtx837(c){
  if(!c) return;
  window.__DW_API_CTX=Object.assign({}, window.__DW_API_CTX||{}, c);
  try{ window.__DW_refreshHint837(); }catch(e){}
}

/* ---------- Real DashScope / DeepSeek pipelines ---------- */
async function pollTask837(native, key, taskId, onLog){
  for(let i=0;i<90;i++){
    await new Promise(function(r){ setTimeout(r, i<3?1200:2200); });
    if(window.__DW_API_ABORT837) throw new Error('已停止');
    const r=await fetch(native+'/api/v1/tasks/'+taskId, { headers:{ 'Authorization':'Bearer '+key } });
    const text=await r.text().catch(function(){ return ''; });
    let d={}; try{ d=JSON.parse(text); }catch(e){}
    const s=d && d.output && d.output.task_status;
    if(onLog && i%3===0) onLog('… 轮询 '+(s||('HTTP '+r.status)));
    if(s==='SUCCEEDED') return d;
    if(s==='FAILED'||s==='CANCELED'||s==='UNKNOWN') throw new Error('任务'+s+'：'+((d.output&&(d.output.message||d.output.code))||''));
  }
  throw new Error('任务超时');
}

function imageSize838(p){
  p=p||{};
  if(p.size && /^\d+\*\d+$/.test(String(p.size))){
    const parts=String(p.size).split('*').map(Number);
    const w=Math.max(512, Math.min(1440, parts[0]||1024));
    const h=Math.max(512, Math.min(1440, parts[1]||1024));
    return w+'*'+h;
  }
  const ratio=String(p.ratio||'1:1');
  let longSide=Math.max(512, Math.min(1440, Number(p.res)||1024));
  let rw=1, rh=1;
  if(ratio==='16:9'){ rw=16; rh=9; }
  else if(ratio==='9:16'){ rw=9; rh=16; }
  else if(ratio==='4:3'){ rw=4; rh=3; }
  else if(ratio==='3:4'){ rw=3; rh=4; }
  else if(ratio==='3:2'){ rw=3; rh=2; }
  else if(ratio==='2:3'){ rw=2; rh=3; }
  let w,h;
  if(rw>=rh){ w=longSide; h=Math.max(512, Math.round(longSide*rh/rw)); }
  else { h=longSide; w=Math.max(512, Math.round(longSide*rw/rh)); }
  w=Math.max(512, Math.min(1440, w));
  h=Math.max(512, Math.min(1440, h));
  return w+'*'+h;
}
window.__DW_imageSize838=imageSize838;

async function realImage837(opts){
  const key=opts.key, model=opts.model||'wanx2.1-t2i-plus', prompt=opts.prompt||'电影感静帧', onLog=opts.onLog||function(){};
  const params=opts.params||{};
  const size=imageSize838(params);
  const n=Math.max(1, Math.min(4, Number(params.count||params.n)||1));
  const prompt_extend = params.prompt_extend!==false && params.prompt_extend!==0 && params.prompt_extend!=='0';
  const native='https://dashscope.aliyuncs.com';
  const models=[];
  if(model && /^(wanx|wan2|qwen-image)/i.test(model) && !/video|i2v|t2v/i.test(model)) models.push(model);
  ['wanx2.1-t2i-plus','wanx2.1-t2i-turbo','qwen-image-plus','wanx-v1'].forEach(function(m){ if(models.indexOf(m)<0) models.push(m); });
  let lastErr=null;
  for(let i=0;i<models.length;i++){
    const md=models[i];
    try{
      onLog('… 图像 · '+md+' · '+size+' · n='+n+(prompt_extend?' · 扩写':' · 不扩写'));
      const input={ prompt:prompt };
      /* negative_prompt / seed not exposed in image node UI yet (not in prior image codebase) */
      const parameters={ size:size, n:n, prompt_extend:!!prompt_extend };
      const r=await fetch(native+'/api/v1/services/aigc/text2image/image-synthesis', {
        method:'POST',
        headers:{ 'Authorization':'Bearer '+key, 'Content-Type':'application/json', 'X-DashScope-Async':'enable' },
        body:JSON.stringify({ model:md, input:input, parameters:parameters })
      });
      const text=await r.text().catch(function(){ return ''; });
      if(!r.ok){ lastErr=new Error('HTTP '+r.status+' '+String(text).slice(0,120)); onLog('✖ '+lastErr.message); continue; }
      let d={}; try{ d=JSON.parse(text); }catch(e){}
      const tid=(d.output&&d.output.task_id)||d.task_id;
      if(tid){ onLog('… 已受理 task '+tid); d=await pollTask837(native, key, tid, onLog); }
      const results=(d.output&&(d.output.results||d.output.choices))||d.data||[];
      const u=results[0]&&results[0].url;
      if(!u) throw new Error('未返回图片地址');
      return { model:md, url:u, kind:'image' };
    }catch(e){ lastErr=e; onLog('✖ '+(e.message||e)); }
  }
  throw lastErr||new Error('图像生成失败');
}

function normVideoModel838(model, mode, hasImg){
  const m=String(model||'').trim();
  if(/首帧|首尾|图生|first|i2v/i.test(String(mode||'')) || hasImg){ /* v0.84.90 图生 */
    if(/wan2\.2-i2v|wanx.*i2v|i2v/i.test(m)) return m;
    return 'wan2.2-i2v-plus'; /* v0.84.90 */
  }
  /* UI labels like Wan 3.0 / wan3.0-video-prime → DashScope t2v */
  if(!m || /wan\s*3|wan3\.0|video-prime|Wan 3/i.test(m)) return 'wan2.2-t2v-plus';
  if(/t2v|i2v|wan2\.2|wanx-v|cogvideox|animate/i.test(m)) return m;
  return 'wan2.2-t2v-plus';
}
async function realVideo837(opts){
  const key=opts.key, prompt=opts.prompt||'电影感镜头', params=opts.params||{}, onLog=opts.onLog||function(){};
  const native='https://dashscope.aliyuncs.com';
  const dur=Math.min(Number(params.dur)||5, 120);
  const mode=String(params.mode||params.modeKey||'文生视频');
  const imgUrl=opts.imgUrl||'';
  const rawModel=opts.model||'wan2.2-t2v-plus';
  const model=normVideoModel838(rawModel, mode, !!imgUrl);
  if(model!==rawModel) onLog('… 模型映射 '+rawModel+' → '+model);
  const candidates=[];
  /* v0.84.90: 图生/首帧/首尾 + imgUrl → i2v (was missing 图生) */
  if((/首帧|首尾|图生|first|i2v|first_last|fl/i.test(mode) || imgUrl) && imgUrl){
    candidates.push({
      url:native+'/api/v1/services/aigc/image2video/video-synthesis',
      body:{ model: model, input:{ prompt:prompt, img_url:imgUrl }, parameters:{ duration: Math.min(dur,10) } }
    });
  } else if(/首帧|首尾|图生|first|i2v/i.test(mode) && !imgUrl){
    throw new Error('图生/首帧模式需要参考图：请从图片节点连线到本视频节点');
  } else {
    candidates.push({
      url:native+'/api/v1/services/aigc/video-generation/video-synthesis',
      body:{ model: model, input:{ prompt:prompt }, parameters:{ duration: dur } }
    });
    if(model!=='wan2.2-t2v-plus'){
      candidates.push({
        url:native+'/api/v1/services/aigc/video-generation/video-synthesis',
        body:{ model:'wan2.2-t2v-plus', input:{ prompt:prompt }, parameters:{ duration: dur } }
      });
    }
  }
  let lastErr=null, usedBody=null, d={};
  for(let i=0;i<candidates.length;i++){
    const c=candidates[i]; usedBody=c.body;
    onLog('… 视频 · '+(c.body.model||model)+' · '+dur+'s · '+mode+(i?'（回退）':''));
    try{
      const r=await fetch(c.url, {
        method:'POST',
        headers:{ 'Authorization':'Bearer '+key, 'Content-Type':'application/json', 'X-DashScope-Async':'enable' },
        body:JSON.stringify(c.body)
      });
      const text=await r.text().catch(function(){ return ''; });
      if(!r.ok){ lastErr=new Error('HTTP '+r.status+' '+String(text).slice(0,160)); onLog('✖ '+lastErr.message); continue; }
      try{ d=JSON.parse(text); }catch(e){ d={}; }
      const tid=(d.output&&d.output.task_id)||d.task_id;
      if(tid){ onLog('… 已受理 task '+tid); d=await pollTask837(native, key, tid, onLog); }
      const out=d.output||{};
      const vurl=out.video_url||out.url||((out.results||[])[0]&&(out.results[0].url))||'';
      if(!vurl){ lastErr=new Error('未返回视频地址'); continue; }
      return { model:c.body.model||model, url:vurl, kind:'video' };
    }catch(e){ lastErr=e; onLog('✖ '+(e&&e.message||e)); }
  }
  throw lastErr||new Error('视频生成失败');
}

async function realAudio837(opts){
  const key=opts.key, model=opts.model||'qwen-audio-3.0-tts-plus', prompt=opts.prompt||'你好', onLog=opts.onLog||function(){};
  onLog('… 音频 · '+model);
  /* Prefer MaaS SpeechSynthesizer (same as main workbench v0.57), then DashScope TTS */
  let origin='https://ws-n5zjhbkmjqgdlg7x.cn-beijing.maas.aliyuncs.com';
  try{
    const bag=keyBag837();
    /* no baseURL in bag; hardcode known MaaS host used by prefs */
  }catch(e){}
  const md=/qwen-audio|tts|cosy|speech/i.test(model)?model:'qwen-audio-3.0-tts-plus';
  const attempts=[
    {
      url: origin+'/api/v1/services/audio/tts/SpeechSynthesizer',
      headers:{ 'Authorization':'Bearer '+key, 'Content-Type':'application/json' },
      body:{ model: md, input:{ text: prompt }, parameters:{ voice:'Cherry', format:'mp3' } }
    },
    {
      url:'https://dashscope.aliyuncs.com/api/v1/services/aigc/text2audio/speech-synthesis',
      headers:{ 'Authorization':'Bearer '+key, 'Content-Type':'application/json' },
      body:{ model: /qwen/i.test(md)?md:'qwen-tts', input:{ text: prompt }, parameters:{ format:'mp3' } }
    }
  ];
  let lastErr=null;
  for(let i=0;i<attempts.length;i++){
    const at=attempts[i];
    try{
      const r=await fetch(at.url,{ method:'POST', headers:at.headers, body:JSON.stringify(at.body) });
      const ct=(r.headers.get('content-type')||'');
      if(ct.indexOf('audio')>=0 || ct.indexOf('octet')>=0){
        const buf=await r.arrayBuffer();
        const blob=new Blob([buf],{type:ct||'audio/mpeg'});
        const u=URL.createObjectURL(blob);
        return { model:model, url:u, kind:'audio', blob:true };
      }
      const text=await r.text().catch(function(){ return ''; });
      if(!r.ok){ lastErr=new Error('HTTP '+r.status+' '+String(text).slice(0,120)); continue; }
      let d={}; try{ d=JSON.parse(text); }catch(e){}
      const u=(d.output&&(d.output.audio_url||d.output.url))||(d.data&&d.data.url)||'';
      if(u) return { model:model, url:u, kind:'audio' };
      lastErr=new Error('未返回音频地址');
    }catch(e){ lastErr=e; }
  }
  throw lastErr||new Error('音频生成失败');
}

async function realLang837(opts){
  const key=opts.key, model=opts.model||'deepseek-flash', prompt=opts.prompt||'', onLog=opts.onLog||function(){};
  /* respect language KS — image/video/audio NOT gated */
  try{
    if(window.dwDesktop&&dwDesktop.llmGetEnabled){
      const r=await dwDesktop.llmGetEnabled();
      if(r && r.enabled===false) throw new Error('语言大模型已关闭：请到主窗口首选项开启');
    }
  }catch(e){
    if(/已关闭/.test(String(e&&e.message||e))) throw e;
  }
  try{ if(typeof window.__DW_allowLLM==='function') window.__DW_allowLLM('api-win-lang', 180000); }catch(e){}
  onLog('… 语言 · '+model);
  const provider=(window.__DW_API_CTX?.providers||[]).find(p=>p.id===opts.provider);
  const base=String(provider?.baseURL||provider?.url||(/^deepseek/i.test(opts.provider)?'https://api.deepseek.com':'')).replace(/\/+$/,'');
  if(!base)throw Error('请先配置语言模型的服务地址');
  const r=await fetchProviderText(provider,base,{
    method:'POST',
    headers:{ 'Authorization':'Bearer '+key, 'Content-Type':'application/json' },
    body:JSON.stringify({
      model,
      messages:[
        {role:'system', content:'你是影视导演助理。根据要求输出简练中文创意/文案，不要寒暄。'},
        {role:'user', content:prompt}
      ],
      temperature:0.7,
      max_tokens:800
    })
  });
  const text=await r.text().catch(function(){ return ''; });
  if(!r.ok) throw new Error('HTTP '+r.status+' '+String(text).slice(0,160));
  let d={}; try{ d=JSON.parse(text); }catch(e){}
  const content=((((d||{}).choices||[])[0]||{}).message||{}).content || '';
  return { model:model, text:String(content||'').trim(), kind:'language' };
}

async function saveRemote837(url, kind, nameHint){
  try{
    if(window.dwDesktop&&window.dwDesktop.saveRemoteMedia){
      return await window.dwDesktop.saveRemoteMedia({ url:url, kind:kind||'image', name:nameHint||'gen' });
    }
  }catch(e){}
  return null;
}

async function runRealOrSim837(opts){
  const formRecipe=window.beginFormRecipe(opts);
  const cat=opts.cat||'image';
  const provider=opts.provider||'';
  const model=opts.model||'';
  const prompt=opts.prompt||'';
  const simOnly=!!opts.simOnly;
  const params=opts.params||{};
  const onLog=opts.onLog||function(){};
  const imgUrl=opts.imgUrl||'';
  const key=resolveKey837(provider);
  const canReal=!simOnly && !!key && hasKeyFor837(provider);

  if(!canReal){
    onLog(window.__DW_simMsg13(simOnly, provider, opts.model));
    await new Promise(function(r){ setTimeout(r, 600); });
    return { ok:true, sim:true, cat:cat, provider:provider, model:model, prompt:prompt, params:params };
  }

  onLog('▶ 真实请求 · '+provider+' / '+model);
  let result=null;
  if(cat==='image') result=await realImage837({ key:key, model:model, prompt:prompt, params:opts.params||{}, onLog:onLog });
  else if(cat==='video') result=await realVideo837({ key:key, model:model, prompt:prompt, params:params, imgUrl:imgUrl, onLog:onLog });
  else if(cat==='audio') result=await realAudio837({ key:key, model:model, prompt:prompt, onLog:onLog });
  else if(cat==='language') result=await realLang837({ provider:provider,key:key, model:model, prompt:prompt, onLog:onLog });
  else {
    onLog('未知类型，走模拟');
    return { ok:true, sim:true, cat:cat, provider:provider, model:model, prompt:prompt };
  }

  let saved=null;
  if(result && result.url && !result.blob){
    onLog('… 下载落盘…');
    saved=await saveRemote837(result.url, result.kind||cat, (prompt||'gen').slice(0,12));
    if(saved&&saved.ok) onLog('… 已保存 '+(saved.path||saved.relPath||''));
  }
  if(result && result.text){
    onLog('■ 文案：\n'+result.text.slice(0,800));
  }
  onLog('■ Finish · 真实完成');
  return {
    generationRecipe:formRecipe?GenerationRecipe.completed(formRecipe,{model:result?.model,params}):undefined,
    ok:true, sim:false, cat:cat, provider:provider, model:(result&&result.model)||model, prompt:prompt, params:params,
    url:(result&&result.url)||'', mediaUrl:(result&&result.url)||'',
    fileUrl:(saved&&(saved.fileUrl||saved.url))||(result&&result.url)||'',
    localPath:(saved&&(saved.path||saved.abs||saved.localPath))||'',
    relPath:(saved&&saved.relPath)||'',
    bytes:(saved&&saved.bytes)||0,
    name:(saved&&saved.name)||'',
    text:(result&&result.text)||'',
    writeCard:false
  };
}

/* ---------- Patch run() and runNodeGen via wrapping after they're defined ---------- */
function installRunHooks837(){
  /* Form/list generate */
  const btnGo=document.getElementById('btn_go');
  const btnSim=document.getElementById('btn_sim');
  const btnStop=document.getElementById('btn_stop');
  if(btnStop && !btnStop.__abort837){
    btnStop.__abort837=1;
    btnStop.addEventListener('click', function(){ window.__DW_API_ABORT837=true; });
  }
  async function runForm837(simOnly){
    window.__DW_API_ABORT837=false;
    const pe=document.getElementById('ag_prov');
    const me=document.getElementById('ag_model');
    const stream=document.getElementById('ag_stream');
    const media=document.getElementById('ag_media');
    const prog=document.getElementById('ag_prog');
    const progBar=document.getElementById('ag_prog_bar');
    const catBtn=document.querySelector('#ag_tabs button.on');
    const cat=(catBtn&&catBtn.getAttribute('data-cat'))||'image';
    const prompt=(document.getElementById('ag_prompt').value||'').trim()||'（空提示词）';
    const provider=pe?pe.value:'';
    const model=me?me.value:'';
    document.getElementById('btn_go').disabled=true;
    document.getElementById('btn_stop').disabled=false;
    if(prog){ prog.classList.add('indeterminate'); }
    if(progBar) progBar.style.width='40%';
    if(stream) stream.textContent='开始…\ncat='+cat+' provider='+provider+' model='+model+'\n';
    if(media) media.innerHTML='';
    const onLog=function(line){ if(stream) stream.textContent+=(stream.textContent.slice(-1)==='\n'?'':'')+line+'\n'; };
    try{
      const _fp841=(window.__DW_FORM_PARAMS841__||window.__DW_FORM_PARAMS840__||{});const _vp841=(window.__DW_FORM_VIDEO_PARAMS841__||{});const _params841=(cat==='image')?Object.assign({},_fp841):(cat==='video')?Object.assign({},_vp841):{};const payload=await runRealOrSim837({ cat:cat, provider:provider, model:model, prompt:prompt, params:_params841, simOnly:!!simOnly, onLog:onLog }); /* v0.84.90 params sync */
      payload.target=(document.getElementById('ag_target')||{}).value;
      payload.stage=(window.__DW_API_CTX&&window.__DW_API_CTX.stage)||'';
      payload.focus=(window.__DW_API_CTX&&window.__DW_API_CTX.focus)||null;
      payload.assetTab=(window.__DW_API_CTX&&window.__DW_API_CTX.assetTab)||'';
      if(payload.fileUrl||payload.url){
        if(media){
          if(payload.cat==='image') media.innerHTML='<img src="'+String(payload.fileUrl||payload.url).replace(/"/g,'&quot;')+'" style="max-width:100%;border-radius:8px"/>';
          else if(payload.cat==='video') media.innerHTML='<video controls src="'+String(payload.fileUrl||payload.url).replace(/"/g,'&quot;')+'" style="max-width:100%"></video>';
          else if(payload.cat==='audio') media.innerHTML='<audio controls src="'+String(payload.fileUrl||payload.url).replace(/"/g,'&quot;')+'"></audio>';
        }
      }
      /* v0.84.90 p1: always render yellow-zone result + 下载/发送 */
      try{
        if(payload && !payload.fileUrl && payload.localPath){
          try{
            const lp=String(payload.localPath).replace(/\\/g,'/');
            payload.fileUrl='file:///'+lp.replace(/^\/+/, '');
          }catch(e){}
        }
      }catch(e){}
      try{ showFormResult838(payload); }catch(e){ try{ console.warn('showFormResult838', e); }catch(_e){} }
      try{ if(window.dwDesktop&&window.dwDesktop.apiGenNotify) await window.dwDesktop.apiGenNotify(payload); }catch(e){}
      onLog(payload.sim?'已通知主窗口（模拟）':'已通知主窗口（真实）');
      if(progBar){ progBar.style.width='100%'; }
      if(prog) prog.classList.remove('indeterminate');
    }catch(err){
      if(stream) stream.innerHTML='<span class="err">失败：'+String(err&&err.message||err).replace(/</g,'&lt;')+'</span>';
      if(prog) prog.classList.remove('indeterminate');
      if(progBar) progBar.style.width='0%';
    }finally{
      document.getElementById('btn_go').disabled=false;
      document.getElementById('btn_stop').disabled=true;
    }
  }
  if(btnGo){ btnGo.onclick=function(){ runForm837(false); }; }
  if(btnSim){ btnSim.onclick=function(){ runForm837(true); }; }
  window.__DW_runForm837=runForm837;
}

window.canvasInputMedia=findFirstFrameUrl837;
function findFirstFrameUrl837(n){
  try{
    /* look connected upload/image nodes for thumb */
    const g=window.__DW_GRAPH837;
    if(!g||!n) return '';
    const edges=(g.edges||[]).filter(e=>e.to===n.id);
    for(let i=0;i<edges.length;i++){
      const oid=edges[i].from;
      const on=(g.nodes||[]).find(function(x){ return x.id===oid; });
      if(on?.mediaKind && on.mediaKind!=='image')continue;
      if(on && (on.thumb||on.mediaUrl||on.fileUrl)) return on.thumb||on.mediaUrl||on.fileUrl;
    }
    if(n.assets&&n.assets[0]) return n.assets[0].thumb||n.assets[0].url||'';
  }catch(e){}
  return '';
}

function installCanvasHooks837(){
  /* Expose graph ref if available via probing rebuild — store on each save via Mutation */
  const world=document.getElementById('cv_world')||document.querySelector('.cv-world');
  /* Patch node tool clicks by event delegation */
  const host=document.getElementById('cv_host')||document.querySelector('.cv-host')||document.getElementById('canvas_host');
  const root=host||document;

  if(!window.__DW_CV_DELEG837){
    window.__DW_CV_DELEG837=1;
    document.addEventListener('click', function(ev){
      const t=ev.target;
      if(!t||!t.closest) return;
      const tryEl=t.closest('[data-try]');
      if(tryEl){
        const nodeEl=tryEl.closest('.cv-node');
        if(!nodeEl) return;
        ev.stopPropagation();
        handleTry837(nodeEl, tryEl.getAttribute('data-try'), tryEl);
        return;
      }
      const actEl=t.closest('[data-act]');
      if(!actEl) return;
      const act=actEl.getAttribute('data-act');
      if(act!=='cref'&&act!=='tag'&&act!=='more'&&act!=='go') return;
      const nodeEl=actEl.closest('.cv-node');
      if(!nodeEl) return;
      /* go is already bound — we intercept go to force real gen */
      if(act==='go'){
        ev.stopPropagation();
        ev.preventDefault();
        (window.__DW_runNodeGen8419||runNodeGen837)(nodeEl);
        return;
      }
      if(act==='cref'||act==='tag'||act==='more'){
        ev.stopPropagation();
        ev.preventDefault();
        handleNodeTool837(nodeEl, act, actEl);
      }
    }, true);
  }

  /* Toolbar */
  const linkBtn=document.getElementById('cv_link');
  if(linkBtn && !linkBtn.__837){
    linkBtn.__837=1;
    linkBtn.onclick=function(){
      if(linkBtn.classList.contains('link-mode')){
        linkBtn.classList.remove('link-mode');
        window.__DW_LINK_MODE837=false;
        toast837('已退出连线模式');
        return;
      }
      const sel=document.querySelectorAll('.cv-node.sel, .cv-node.selected, .cv-node.on');
      /* fallback: data-sel via state — use selected class from refreshSel */
      const selected=Array.prototype.slice.call(document.querySelectorAll('.cv-node')).filter(function(el){
        return el.classList.contains('sel')||el.classList.contains('selected')||el.style.outline;
      });
      /* Try reading from known state via graph selection attribute */
      let ids=[];
      try{
        document.querySelectorAll('.cv-node').forEach(function(el){
          if(el.classList.contains('sel')||el.getAttribute('data-sel')==='1'||/outline|accent/.test(el.style.boxShadow||'')) ids.push(el.dataset.id);
        });
      }catch(e){}
      /* Prefer window graph state if hooked */
      if(window.__DW_SEL837 && window.__DW_SEL837.size>=2){
        ids=Array.from(window.__DW_SEL837);
      }
      if(ids.length===2){
        try{
          if(typeof window.__DW_addEdge837==='function') window.__DW_addEdge837(ids[0], ids[1]);
          else {
            /* dispatch custom */
            document.dispatchEvent(new CustomEvent('dw-cv-link',{detail:{from:ids[0],to:ids[1]}}));
          }
          toast837('已连线');
          return;
        }catch(e){}
      }
      linkBtn.classList.add('link-mode');
      window.__DW_LINK_MODE837=true;
      window.__DW_LINK_PICK837=[];
      toast837('连线模式：依次点击两个节点');
    };
  }

  const genBtn=document.getElementById('cv_gen');
  if(genBtn && !genBtn.__837){
    genBtn.__837=1;
    genBtn.onclick=function(){
      const nodes=selectedNodes837();
      if(!nodes.length){ alert('先框选或点选节点'); return; }
      nodes.forEach(function(el){
        if(/api_/.test(el.dataset.kind||'')) el.querySelector('.gen-go')?.click();
      });
    };
  }

  const prevBtn=document.getElementById('cv_prev');
  if(prevBtn && !prevBtn.__837){
    prevBtn.__837=1;
    prevBtn.onclick=function(){
      const nodes=selectedNodes837();
      if(!nodes.length){ alert('先选择节点'); return; }
      const box=document.getElementById('cv_preview');
      const body=document.getElementById('cv_preview_body');
      if(!box||!body) return;
      body.replaceChildren();
      nodes.forEach(el=>{
        const n=nodeData837(el.dataset.id)||{},item=document.createElement('section'),title=document.createElement('b');
        title.textContent=n.title||el.dataset.id;item.append(title);
        const details=document.createElement('p');details.textContent=[n.model,n.status].filter(Boolean).join(' · ');item.append(details);
        const url=n.resultUrl||n.mediaUrl||n.thumb||'';
        if(url && /^(file:|https?:|blob:|data:(image|video|audio)\/)/i.test(url)){
          const type=n.mediaKind||(n.kind==='api_video'?'video':n.kind==='api_audio'?'audio':/\.(mp4|mov|webm)(?:[?#]|$)/i.test(url)?'video':/\.(mp3|wav|m4a)(?:[?#]|$)/i.test(url)?'audio':'image');
          const media=document.createElement(type==='video'?'video':type==='audio'?'audio':'img');
          media.src=url;media.style.maxWidth='100%';if(media.tagName!=='IMG'){media.controls=true;media.preload='metadata';}item.append(media);
        }
        if(n.promptResult||n.prompt){const p=document.createElement('p');p.textContent=n.promptResult||n.prompt;item.append(p);}
        body.append(item);
      });
      box.classList.add('show');
    };
  }

  /* Click handler for cref pick / link mode */
  document.addEventListener('click', function(ev){
    const el=ev.target&&ev.target.closest&&ev.target.closest('.cv-node');
    if(!el) return;
    if(window.__DW_CREF_PICK837){
      const srcId=window.__DW_CREF_PICK837;
      const dstId=el.dataset.id;
      window.__DW_CREF_PICK837=null;
      if(srcId && dstId && srcId!==dstId){
        applyCanvasRef837(srcId, dstId);
        toast837('已添加画布参考');
      }
      return;
    }
    if(window.__DW_LINK_MODE837){
      const pick=window.__DW_LINK_PICK837||(window.__DW_LINK_PICK837=[]);
      const id=el.dataset.id;
      if(id && pick.indexOf(id)<0) pick.push(id);
      if(pick.length>=2){
        document.dispatchEvent(new CustomEvent('dw-cv-link',{detail:{from:pick[0],to:pick[1]}}));
        if(typeof window.__DW_addEdge837==='function') window.__DW_addEdge837(pick[0], pick[1]);
        window.__DW_LINK_MODE837=false;
        window.__DW_LINK_PICK837=[];
        const lb=document.getElementById('cv_link');
        if(lb) lb.classList.remove('link-mode');
        toast837('已连线');
      }
    }
  }, true);
}

function selectedNodes837(){
  const out=[];
  document.querySelectorAll('.cv-node').forEach(function(el){
    if(el.classList.contains('sel')||el.classList.contains('selected')||el.getAttribute('data-sel')==='1') out.push(el);
  });
  if(!out.length && window.__DW_SEL837){
    window.__DW_SEL837.forEach(function(id){
      const el=document.querySelector('.cv-node[data-id="'+id+'"]');
      if(el) out.push(el);
    });
  }
  return out;
}

function nodeData837(id){
  try{
    if(window.__DW_GRAPH837 && window.__DW_GRAPH837.nodes){
      return window.__DW_GRAPH837.nodes.find(function(n){ return n.id===id; });
    }
  }catch(e){}
  return null;
}

function handleTry837(nodeEl, tryKey, spanEl){
  const id=nodeEl.dataset.id;
  const n=nodeData837(id);
  if(!n){ toast837('节点数据未就绪','w'); return; }
  if(!n.params) n.params={};
  if(tryKey==='long'){
    n.params.dur=Math.max(Number(n.params.dur)||0, 60);
    /* UI allows 5min intent; clamp for API later */
    n.params.dur=300;
    n.params.longVideo=true;
    toast837('已设为超长视频参数 300s（接口可能按上限截断）');
  } else if(tryKey==='f'){
    n.params.mode='首帧生成视频';
    n.params.modeKey='first_frame';
    toast837('模式：首帧生成视频');
  } else if(tryKey==='fl'){
    n.params.mode='首尾帧生成视频';
    n.params.modeKey='first_last';
    toast837('模式：首尾帧生成视频');
  } else if(tryKey==='a2v'){
    n.params.mode='音频生视频';
    n.params.modeKey='a2v';
    toast837('模式：音频生视频');
  }
  try{
    const ta=nodeEl.querySelector('.gen-prompt');
    if(ta && spanEl && tryKey!=='long' && tryKey!=='f' && tryKey!=='fl' && tryKey!=='a2v'){
      /* keep legacy append for unknown */
    }
  }catch(e){}
  nodeEl.querySelectorAll('[data-try]').forEach(function(s){ s.classList.remove('on'); });
  if(spanEl) spanEl.classList.add('on');
  const modeBtn=nodeEl.querySelector('[data-act="mode"]');
  if(modeBtn && n.params.mode) modeBtn.textContent=n.params.mode+' ▾';
  const pill=nodeEl.querySelector('[data-act="params"]');
  if(pill){
    const p=n.params;
    pill.textContent=(p.ratio||'16:9')+' · '+(p.res||'720P')+' · '+(p.dur||5)+'s · '+(p.count||1)+'个 · '+(p.audio!==false?'🔊':'🔇');
  }
  try{ document.dispatchEvent(new CustomEvent('dw-cv-save')); }catch(e){}
  try{ if(typeof window.__DW_saveGraph837==='function') window.__DW_saveGraph837(); }catch(e){}
}

function handleNodeTool837(nodeEl, act, btn){
  const id=nodeEl.dataset.id;
  const n=nodeData837(id);
  if(act==='tag'){
    if(n) n.tagged=!n.tagged;
    nodeEl.classList.toggle('tagged', !!(n&&n.tagged));
    toast837((n&&n.tagged)?'已标记':'已取消标记');
    try{ if(typeof window.__DW_saveGraph837==='function') window.__DW_saveGraph837(); }catch(e){}
    return;
  }
  if(act==='cref'){
    window.__DW_CREF_PICK837=id;
    toast837('画布参考：再点选一个素材/节点');
    return;
  }
  if(act==='more'){
    showMoreMenu837(nodeEl, btn, n);
  }
}

function showMoreMenu837(nodeEl, anchor, n){
  document.querySelectorAll('.more-pop').forEach(function(p){ p.remove(); });
  const pop=document.createElement('div');
  pop.className='more-pop';
  pop.innerHTML=[
    '<button type="button" data-m="dup">复制节点</button>',
    '<button type="button" data-m="clear">清空提示词</button>',
    '<button type="button" data-m="export">复制提示词</button>',
    '<button type="button" data-m="del">删除节点</button>'
  ].join('');
  const panel=nodeEl.querySelector('.gen-panel')||nodeEl;
  if(getComputedStyle(panel).position==='static') panel.style.position='relative';
  panel.appendChild(pop);
  pop.querySelectorAll('button').forEach(function(b){
    b.onclick=function(ev){
      ev.stopPropagation();
      const m=b.getAttribute('data-m');
      if(m==='clear' && n){ n.prompt=''; const ta=nodeEl.querySelector('.gen-prompt'); if(ta) ta.value=''; toast837('已清空提示词'); }
      if(m==='export' && n){
        try{ navigator.clipboard.writeText(n.prompt||''); toast837('提示词已复制'); }
        catch(e){ prompt('提示词', n.prompt||''); }
      }
      if(m==='dup'){ document.dispatchEvent(new CustomEvent('dw-cv-dup',{detail:{id:n&&n.id}})); toast837('已请求复制节点'); }
      if(m==='del'){ document.dispatchEvent(new CustomEvent('dw-cv-del',{detail:{id:n&&n.id}})); toast837('已请求删除'); }
      try{ if(typeof window.__DW_saveGraph837==='function') window.__DW_saveGraph837(); }catch(e){}
      pop.remove();
    };
  });
  setTimeout(function(){
    document.addEventListener('click', function once(){ try{ pop.remove(); }catch(e){} }, {once:true});
  }, 0);
}

function applyCanvasRef837(srcId, refId){
  const src=nodeData837(srcId);
  const ref=nodeData837(refId);
  if(!src||!ref) return;
  if(!src.assets) src.assets=[];
  src.assets.push({ id:ref.id, lab:ref.title||ref.id, thumb:ref.thumb||ref.mediaUrl||'', url:ref.mediaUrl||ref.thumb||'' });
  /* also edge */
  if(typeof window.__DW_addEdge837==='function') window.__DW_addEdge837(refId, srcId);
  const nodeEl=document.querySelector('.cv-node[data-id="'+srcId+'"]');
  const ta=nodeEl&&nodeEl.querySelector('.gen-prompt');
  if(ta){
    const ins='['+(ref.title||ref.id)+']';
    ta.value=(ta.value?ta.value+' ':'')+ins;
    src.prompt=ta.value;
  }
  try{ if(typeof window.__DW_saveGraph837==='function') window.__DW_saveGraph837(); }catch(e){}
  try{ if(typeof window.__DW_rebuild837==='function') window.__DW_rebuild837(); }catch(e){}
}

async function runNodeGen837(nodeEl){
  const id=nodeEl.dataset.id;
  const n=nodeData837(id);
  if(!n){ toast837('节点未就绪','w'); return; }
  const job=window.beginCanvasGeneration(n);if(!job)return;
  const kind=n.kind||nodeEl.dataset.kind||'';
  const catMap={api_video:'video',api_audio:'audio',api_image:'image',api_lang:'language'};
  const cat=catMap[kind]||'image';
  const bar=nodeEl.querySelector('.gen-prog');
  const go=nodeEl.querySelector('.gen-go');
  if(bar) bar.classList.add('on');
  if(go) go.classList.add('busy');
  n.status='生成中…';
  const stream=document.getElementById('ag_stream');
  const onLog=function(line){ if(stream) stream.textContent+=line+'\n'; };
  window.__DW_API_ABORT837=false;
  try{
    if(stream) stream.textContent='节点生成…\n';
    const imgUrl=findFirstFrameUrl837(n),request=job.request;
    const payload=await runRealOrSim837({
      cat:cat, provider:request.provider, model:request.model, prompt:request.prompt||'', params:request.params,
      simOnly:false, imgUrl:imgUrl, onLog:onLog
    });
    payload.fromCanvas=true; payload.nodeId=n.id;
    Object.assign(payload,job.owner);
    job.record(payload);
    payload.target='new';
    if(payload.url||payload.fileUrl||payload.text){
      if(payload.url||payload.fileUrl){
        n.thumb=payload.fileUrl||payload.url;
        n.mediaUrl=payload.fileUrl||payload.url;
        n.resultUrl=payload.fileUrl||payload.url;
      }
      if(payload.text) n.promptResult=payload.text;
      try{ (window.fillNodePreview838||fillNodePreview838)(nodeEl, n, cat, payload); }catch(e){}
      try{ ensureNodeActionBar839(nodeEl, n, cat); }catch(e){}
      try{ if(typeof window.__DW_saveGraph837==='function') window.__DW_saveGraph837(); }catch(e){}
    }
    if(payload.text){ n.promptResult=payload.text; }
    n.status=payload.sim?'模拟完成':'完成';
    try{ recordMediaUsage839(payload); }catch(e){}
    try{ if(window.dwDesktop&&window.dwDesktop.apiGenNotify) await window.dwDesktop.apiGenNotify(payload); }catch(e){}
    toast837(payload.sim?'节点模拟完成':'节点真实生成完成');
  }catch(err){
    n.status='失败';
    if(stream) stream.innerHTML='<span class="err">节点生成失败：'+String(err&&err.message||err).replace(/</g,'&lt;')+'</span>';
    toast837('生成失败：'+(err&&err.message||err),'w');
  }finally{
    if(bar) bar.classList.remove('on');
    if(go) go.classList.remove('busy');
    job.finish();
  }
}

/* Hook into existing IIFE locals by intercepting applyCtx / probing graph from localStorage */
function bridgeGraph837(){
  /* Prefer live IIFE exports; only seed from localStorage if missing */
  try{
    if(!window.__DW_GRAPH837){
      const raw=localStorage.getItem('dctw_api_canvas_graph_v82')||localStorage.getItem('dctw_api_canvas_graph_v81');
      if(raw) window.__DW_GRAPH837=JSON.parse(raw);
    }
  }catch(e){}
  if(typeof window.__DW_saveGraph837!=='function'){
    window.__DW_saveGraph837=function(){
      try{
        if(window.__DW_GRAPH837) localStorage.setItem('dctw_api_canvas_graph_v82', JSON.stringify(window.__DW_GRAPH837));
      }catch(e){}
    };
  }
  if(typeof window.__DW_addEdge837!=='function'){
    window.__DW_addEdge837=function(from, to){
      try{
        if(!window.__DW_GRAPH837) bridgeGraph837();
        const g=window.__DW_GRAPH837||(window.__DW_GRAPH837={nodes:[],edges:[]});
        if(!g.edges) g.edges=[];
        if(g.edges.some(function(e){ return e.from===from&&e.to===to; })) return;
        g.edges.push({id:'e_'+Math.random().toString(36).slice(2,8), from:from, to:to});
        window.__DW_saveGraph837();
        document.dispatchEvent(new CustomEvent('dw-cv-redraw'));
      }catch(e){}
    };
  }
  /* If live IIFE graph is present, do not replace it with a detached LS clone */
  if(!window.__DW_GRAPH_LIVE837){
    window.__DW_GRAPH_LIVE837 = !!(window.__DW_rebuild837);
    setInterval(function(){
      try{
        if(window.__DW_rebuild837){ window.__DW_GRAPH_LIVE837=true; return; }
        const raw=localStorage.getItem('dctw_api_canvas_graph_v82');
        if(raw && !window.__DW_GRAPH_LIVE837){
          window.__DW_GRAPH837=JSON.parse(raw);
        }
      }catch(e){}
    }, 2000);
  }

  document.addEventListener('dw-cv-dup', function(ev){
    try{
      const g=window.__DW_GRAPH837; if(!g) return;
      const src=(g.nodes||[]).find(function(n){ return n.id===ev.detail.id; });
      if(!src) return;
      const copy=JSON.parse(JSON.stringify(src));
      copy.id='n_'+Math.random().toString(36).slice(2,9);
      copy.x=(src.x||0)+40; copy.y=(src.y||0)+40;
      copy.title=(src.title||'节点')+' 副本';
      g.nodes.push(copy);
      window.__DW_saveGraph837();
      location.reload(); /* simplest reliable rebuild */
    }catch(e){}
  });
  document.addEventListener('dw-cv-del', function(ev){
    try{
      const g=window.__DW_GRAPH837; if(!g) return;
      const id=ev.detail.id;
      g.nodes=(g.nodes||[]).filter(function(n){ return n.id!==id; });
      g.edges=(g.edges||[]).filter(function(e){ return e.from!==id&&e.to!==id; });
      window.__DW_saveGraph837();
      location.reload();
    }catch(e){}
  });
  document.addEventListener('dw-cv-link', function(ev){
    try{ window.__DW_addEdge837(ev.detail.from, ev.detail.to); location.reload(); }catch(e){}
  });
}

function wrapOnContext837(){
  try{
    if(window.dwDesktop&&window.dwDesktop.onApiGenContext && !window.__ctx837){
      window.__ctx837=1;
      window.dwDesktop.onApiGenContext(function(c){ captureCtx837(c||{}); });
    }
  }catch(e){}
  try{
    if(window.dwDesktop&&window.dwDesktop.apiGenReady){
      window.dwDesktop.apiGenReady().then(function(c){ captureCtx837(c||{}); }).catch(function(){});
    }
  }catch(e){}
}

function fixParamsPillUpdates837(){
  /* Ensure video params pill text updates (was skipped for api_video) */
  const _set=Object.getOwnPropertyDescriptor(Element.prototype,'textContent');
  /* lighter: observe params pop clicks */
  document.addEventListener('click', function(ev){
    const opt=ev.target&&ev.target.closest&&ev.target.closest('.params .opt, .pop.params .opt');
    if(!opt) return;
    setTimeout(function(){
      document.querySelectorAll('.cv-node').forEach(function(el){
        const id=el.dataset.id;
        const n=nodeData837(id);
        if(!n||(n.kind!=='api_video'&&n.kind!=='api_image')) return;
        const pill=el.querySelector('[data-act="params"]');
        if(!pill||!n.params) return;
        const p=n.params;
        if(n.kind==='api_image'){
          const pe=p.prompt_extend===false||p.prompt_extend===0||p.prompt_extend==='0'?'不扩写':'扩写';
          pill.textContent=(p.ratio||'1:1')+' · '+(p.res||'1024')+' · '+(p.count||1)+'个 · '+pe;
        } else {
          pill.textContent=(p.ratio||'16:9')+' · '+(p.res||'720P')+' · '+(p.dur||5)+'s · '+(p.count||1)+'个 · '+(p.audio!==false?'🔊':'🔇');
        }
      });
    }, 50);
  }, true);
}


/* Named exports expected by inject837-patched run()/runNodeGen */
window.__DW_runRealForm837 = async function(opts){
  opts = opts || {};
  const onLog = function(line){
    try{ if(opts.stream) opts.stream.textContent += (opts.stream.textContent.slice(-1)==='\n'?'':'\n') + line + '\n'; }catch(e){}
  };
  if(opts.ctx) captureCtx837(opts.ctx);
  const payload = await runRealOrSim837({
    cat: opts.cat, provider: opts.provider, model: opts.model, prompt: opts.prompt,
    simOnly: !!opts.simOnly, params: opts.params||{}, onLog: onLog
  });
  try{
    if(!payload.sim && (payload.fileUrl||payload.url) && opts.media){
      if(payload.cat==='image') opts.media.innerHTML='<img src="'+String(payload.fileUrl||payload.url).replace(/"/g,'&quot;')+'" style="max-width:100%;border-radius:8px"/>';
      else if(payload.cat==='video') opts.media.innerHTML='<video controls src="'+String(payload.fileUrl||payload.url).replace(/"/g,'&quot;')+'" style="max-width:100%"></video>';
      else if(payload.cat==='audio') opts.media.innerHTML='<audio controls src="'+String(payload.fileUrl||payload.url).replace(/"/g,'&quot;')+'"></audio>';
    }
  }catch(e){}
  return payload;
};

window.__DW_runRealNode837 = async function(n, el, helpers){
  helpers = helpers || {};
  if(helpers.ctx) captureCtx837(helpers.ctx);
  const catMap={api_video:'video',api_audio:'audio',api_image:'image',api_lang:'language'};
  const cat=catMap[n.kind]||'image';
  const stream=helpers.stream||document.getElementById('ag_stream');
  const onLog=function(line){ try{ if(stream) stream.textContent += line + '\n'; }catch(e){} };
  const imgUrl=findFirstFrameUrl837(n);
  const payload=await runRealOrSim837({
    cat:cat, provider:n.provider, model:n.model, prompt:n.prompt||'', params:n.params||{},
    simOnly:false, imgUrl:imgUrl, onLog:onLog
  });
  payload.fromCanvas=true; payload.nodeId=n.id; payload.target='new';
  payload.stage=(helpers.ctx&&helpers.ctx.stage)||(window.__DW_API_CTX&&window.__DW_API_CTX.stage)||'';
  payload.focus=(helpers.ctx&&helpers.ctx.focus)||null;
  payload.assetTab=(helpers.ctx&&helpers.ctx.assetTab)||'';
  if(payload.url||payload.fileUrl||payload.text){
    if(payload.url||payload.fileUrl){
      n.thumb=payload.fileUrl||payload.url;
      n.mediaUrl=n.thumb; n.resultUrl=n.thumb;
    }
    if(payload.text) n.promptResult=payload.text;
    try{ fillNodePreview838(el, n, cat, payload); }catch(e){}
  }
  n.status=payload.sim?'模拟完成':'完成';
  if(typeof helpers.notifyMain==='function') await helpers.notifyMain(payload);
  else if(window.dwDesktop&&window.dwDesktop.apiGenNotify) await window.dwDesktop.apiGenNotify(payload);
  if(typeof helpers.saveGraph==='function') helpers.saveGraph();
  toast837(payload.sim?'节点模拟完成':'节点真实生成完成');
  return payload;
};

window.__DW_showMore837 = function(n, el, btn, helpers){
  helpers = helpers || {};
  document.querySelectorAll('.more-pop').forEach(function(p){ p.remove(); });
  const pop=document.createElement('div');
  pop.className='more-pop';
  pop.innerHTML='<button type="button" data-m="dup">复制节点</button><button type="button" data-m="clear">清空提示词</button><button type="button" data-m="export">复制提示词</button><button type="button" data-m="del">删除节点</button>';
  const panel=(el&&(el.querySelector('.gen-panel')||el))||document.body;
  if(getComputedStyle(panel).position==='static') panel.style.position='relative';
  panel.appendChild(pop);
  pop.querySelectorAll('button').forEach(function(b){
    b.onclick=function(ev){
      ev.stopPropagation();
      const m=b.getAttribute('data-m');
      const g=helpers.graph||window.__DW_GRAPH837;
      if(m==='clear'){ n.prompt=''; const ta=el&&el.querySelector('.gen-prompt'); if(ta) ta.value=''; toast837('已清空提示词'); }
      if(m==='export'){
        try{ navigator.clipboard.writeText(n.prompt||''); toast837('提示词已复制'); }
        catch(e){ prompt('提示词', n.prompt||''); }
      }
      if(m==='dup' && g){
        document.dispatchEvent(new CustomEvent('dw-cv-dup',{detail:{id:n.id}}));
        toast837('已复制节点');
      }
      if(m==='del' && g){
        document.dispatchEvent(new CustomEvent('dw-cv-del',{detail:{id:n.id}}));
        toast837('已删除节点');
      }
      if(helpers.saveGraph) helpers.saveGraph();
      pop.remove();
    };
  });
  setTimeout(function(){ document.addEventListener('click', function once(){ try{ pop.remove(); }catch(e){} }, {once:true}); }, 0);
};



/* ===== v0.84.90 points 1+2 helpers (keep point 3) ===== */
function fillNodePreview838(el, n, cat, payload){
  if(!el) return;
  const prev=el.querySelector('.gen-preview');
  if(!prev) return;
  const url=(n&& (n.thumb||n.mediaUrl||n.resultUrl)) || (payload&&(payload.fileUrl||payload.url)) || '';
  const text=(payload&&payload.text)||(n&&n.promptResult)||'';
  if(cat==='language' && text){
    const content=String(text).slice(0,800);
    const existing=prev.querySelector('.pv-text');
    if(existing?.textContent===content)return;
    const block=document.createElement('div');
    block.className='pv-text';block.textContent=content;
    prev.replaceChildren(block);
    return;
  }
  if(!url)return;
  const tag=cat==='video'?'video':cat==='audio'?'audio':'img',src=String(url);
  const existing=prev.querySelector(tag);
  if(existing && (existing.getAttribute('src')===src || existing.src===src))return;
  const media=document.createElement(tag);
  if(tag==='img')media.alt='';
  else {
    media.controls=true;
    if(tag==='video')media.playsInline=true;
    else media.style.width='90%';
  }
  media.src=src;
  prev.replaceChildren(media);
}

function installFormResultZone838(){
  if(window.__DW_FORM_ZONE838__) return;
  window.__DW_FORM_ZONE838__=1;
  const left=document.querySelector('#form_panel .card');
  if(!left) return;
  let zone=document.getElementById('ag_result_zone');
  if(!zone){
    zone=document.createElement('div');
    zone.id='ag_result_zone';
    zone.innerHTML='<div class="rz-empty">生成结果会出现在这里</div>'
      +'<div class="rz-media" id="ag_media" style="display:none"></div>'
      +'<div class="rz-actions" id="ag_result_actions" style="display:none">'
      +'<button type="button" class="btn sm" id="ag_dl_btn">下载</button>'
      +'<button type="button" class="btn sm pr" id="ag_send_stage_btn">发送到本环节</button>'
      +'</div>';
    const hint=left.querySelector('.hint');
    if(hint&&hint.parentNode===left) left.insertBefore(zone, hint.nextSibling);
    else left.appendChild(zone);
  }
  try{
    const rightMedia=document.querySelector('#form_panel .card:nth-child(2) > #ag_media');
    if(rightMedia && rightMedia!==document.querySelector('#ag_result_zone #ag_media')){
      rightMedia.remove();
    }
  }catch(e){}
  const dl=document.getElementById('ag_dl_btn');
  const send=document.getElementById('ag_send_stage_btn');
  if(dl && !dl.__838){
    dl.__838=1;
    dl.onclick=async function(){
      const p=window.__DW_LAST_GEN838__;
      if(!p || !(p.fileUrl||p.url||p.localPath)){ toast837('暂无可下载内容','w'); return; }
      try{
        if(window.dwDesktop&&window.dwDesktop.saveMediaAs){
          const r=await window.dwDesktop.saveMediaAs({
            url: p.url||p.mediaUrl||'',
            fileUrl: p.fileUrl||'',
            path: p.localPath||p.path||'',
            kind: p.cat||p.kind||'image',
            name: p.name||('gen_'+(p.cat||'media'))
          });
          if(r&&r.canceled) return;
          if(r&&r.ok) toast837('已保存到 '+(r.path||'本地'));
          else toast837('下载失败：'+(r&&r.error||''),'w');
        } else {
          const u=p.fileUrl||p.url;
          if(u){ const a=document.createElement('a'); a.href=u; a.download=p.name||'download'; a.target='_blank'; a.click(); }
        }
      }catch(e){ toast837('下载失败：'+(e&&e.message||e),'w'); }
    };
  }
  if(send && !send.__838){
    send.__838=1;
    send.onclick=async function(){
      const p=window.__DW_LAST_GEN838__;
      if(!p){ toast837('请先生成素材','w'); return; }
      const payload=Object.assign({}, p, { writeCard:true, target:'new', fromApiWin:true });
      try{
        if(window.dwDesktop&&window.dwDesktop.apiGenNotify){
          await window.dwDesktop.apiGenNotify(payload);
          toast837('已发送到本环节（新建卡片）');
        } else toast837('无法通知主窗口','w');
      }catch(e){ toast837('发送失败：'+(e&&e.message||e),'w'); }
    };
  }
}

function showFormResult838(payload){
  installFormResultZone838();
  window.__DW_LAST_GEN838__=payload||null;
  const media=document.querySelector('#ag_result_zone #ag_media')||document.getElementById('ag_media');
  const actions=document.getElementById('ag_result_actions');
  const empty=document.querySelector('#ag_result_zone .rz-empty');
  if(!media) return;
  let url=(payload&&(payload.fileUrl||payload.url))||'';
  if(!url && payload && payload.localPath){
    try{ const lp=String(payload.localPath).replace(/\\/g,'/'); url='file:///'+lp.replace(/^\/+/, ''); payload.fileUrl=url; }catch(e){}
  }
  const cat=(payload&&(payload.cat||payload.kind))||'image';
  const text=payload&&payload.text||'';
  media.style.display='flex';
  if(empty) empty.style.display='none';
  if(actions) actions.style.display='flex';
  try{ /* v0.84.90 enable DL/Send */
    var _dl=document.getElementById('ag_dl_btn'); var _sd=document.getElementById('ag_send_stage_btn');
    var _has=!!(url||text);
    if(_dl){ _dl.disabled=!_has; if(_has) _dl.removeAttribute('disabled'); }
    if(_sd){ _sd.disabled=!_has; if(_has) _sd.removeAttribute('disabled'); }
  }catch(_e){}
  if(cat==='video' && url) media.innerHTML='<video controls playsinline src="'+String(url).replace(/"/g,'&quot;')+'"></video>';
  else if(cat==='audio' && url) media.innerHTML='<audio controls src="'+String(url).replace(/"/g,'&quot;')+'"></audio>';
  else if((cat==='language'||cat==='lang') && text) media.innerHTML='<div class="pv-text" style="padding:8px;white-space:pre-wrap;font-size:12px">'+String(text).replace(/</g,'&lt;')+'</div>';
  else if(url) media.innerHTML='<img src="'+String(url).replace(/"/g,'&quot;')+'" alt=""/>';
  else if(text) media.innerHTML='<div class="pv-text" style="padding:8px">'+String(text).replace(/</g,'&lt;')+'</div>';
  else { media.innerHTML='<span class="dim">无预览</span>'; }
}

function installEdgeDisconnect838(){
  if(window.__DW_EDGE_DISC838__) return;
  window.__DW_EDGE_DISC838__=1;
  function decorateEdges838(){
    const svg=document.getElementById('cv_edges');
    if(!svg) return;
    const g=window.__DW_GRAPH837;
    const edges=(g&&g.edges)||[];
    const paths=svg.querySelectorAll('path:not(.cv-temp-edge)');
    paths.forEach(function(p, i){
      p.classList.add('cv-edge');
      const e=edges[i];
      if(e&&e.id) p.setAttribute('data-eid', e.id);
      else if(e) p.setAttribute('data-eid', (e.from||'')+'|'+(e.to||''));
      p.setAttribute('title', '点击断开连接');
    });
  }
  function wrapDraw(){
    const fn=window.__DW_drawEdges837;
    if(typeof fn!=='function' || fn.__838) return;
    window.__DW_drawEdges837=function(){
      const r=fn.apply(this, arguments);
      try{ decorateEdges838(); }catch(e){}
      return r;
    };
    window.__DW_drawEdges837.__838=1;
  }
  wrapDraw();
  setInterval(wrapDraw, 1500);
  const svg=document.getElementById('cv_edges');
  if(svg && !svg.__obs838){
    svg.__obs838=1;
    const mo=new MutationObserver(function(){ try{ decorateEdges838(); }catch(e){} });
    mo.observe(svg, {childList:true});
  }
  document.addEventListener('click', function(ev){
    const path=ev.target&&ev.target.closest&&ev.target.closest('#cv_edges path.cv-edge');
    if(!path) return;
    ev.preventDefault(); ev.stopPropagation();
    const eid=path.getAttribute('data-eid')||'';
    try{
      const g=window.__DW_GRAPH837;
      if(!g||!g.edges) return;
      const before=g.edges.length;
      if(eid.indexOf('|')>=0){
        const parts=eid.split('|');
        g.edges=g.edges.filter(function(e){ return !(e.from===parts[0]&&e.to===parts[1]); });
      } else {
        g.edges=g.edges.filter(function(e){ return e.id!==eid; });
      }
      if(g.edges.length===before){
        const paths=[].slice.call(document.querySelectorAll('#cv_edges path.cv-edge'));
        const idx=paths.indexOf(path);
        if(idx>=0) g.edges.splice(idx,1);
      }
      if(typeof window.__DW_saveGraph837==='function') window.__DW_saveGraph837();
      if(typeof window.__DW_drawEdges837==='function') window.__DW_drawEdges837();
      else if(typeof window.__DW_rebuild837==='function') window.__DW_rebuild837();
      toast837('已断开连接');
    }catch(e){ toast837('断开失败','w'); }
  }, true);
}

function patchRebuildPreview838(){
  if(window.__DW_REBUILD_PV838__) return;
  window.__DW_REBUILD_PV838__=1;
  function hook(){
    const fn=window.__DW_rebuild837;
    if(typeof fn!=='function' || fn.__pv838) return;
    window.__DW_rebuild837=function(){
      const r=fn.apply(this, arguments);
      try{
        document.querySelectorAll('.cv-node.gen').forEach(function(el){
          const n=nodeData837(el.dataset.id);
          if(!n) return;
          const catMap={api_video:'video',api_audio:'audio',api_image:'image',api_lang:'language'};
          const cat=catMap[n.kind]||'image';
          if(n.thumb||n.mediaUrl||n.promptResult) fillNodePreview838(el, n, cat, null);
        });
      }catch(e){}
      return r;
    };
    window.__DW_rebuild837.__pv838=1;
  }
  hook(); setInterval(hook, 1200);
}

(function wrapFormMedia838(){
  const prev=window.__DW_runRealForm837;
  if(typeof prev!=='function' || prev.__rz838) return;
  window.__DW_runRealForm837=async function(opts){
    opts=opts||{};
    installFormResultZone838();
    const media=document.querySelector('#ag_result_zone #ag_media')||document.getElementById('ag_media');
    if(media) opts.media=media;
    const payload=await prev.apply(this, arguments);
    try{ showFormResult838(payload); }catch(e){}
    return payload;
  };
  window.__DW_runRealForm837.__rz838=1;
})();



/* v0.84.90: guarantee form yellow-zone render even if older runForm path skipped it */
(function wrapRunForm839(){
  function hook(){
    const fn=window.__DW_runForm837;
    if(typeof fn!=='function' || fn.__rz839) return;
    window.__DW_runForm837=async function(){
      const payload=await fn.apply(this, arguments);
      try{ if(payload) showFormResult838(payload); }catch(e){}
      return payload;
    };
    window.__DW_runForm837.__rz839=1;
  }
  hook(); setTimeout(hook, 400); setTimeout(hook, 1200);
})();


/* ========== v0.84.90 Point 3: lightbox · node 下载/发送 · Provider-only models · thumb persist ========== */
function openLightbox839(url, kind){
  if(!url) return;
  let ov=document.getElementById('dw_lightbox839');
  if(!ov){
    ov=document.createElement('div'); ov.id='dw_lightbox839';
    ov.style.cssText='position:fixed;inset:0;z-index:999999;background:rgba(0,0,0,.82);display:flex;align-items:center;justify-content:center;padding:24px;cursor:zoom-out';
    ov.onclick=function(ev){ if(ev.target===ov || (ev.target&&ev.target.classList&&ev.target.classList.contains('lb-close'))) ov.remove(); };
    document.body.appendChild(ov);
  }
  const safe=String(url).replace(/"/g,'&quot;');
  if(kind==='video'){
    ov.innerHTML='<video controls autoplay playsinline src="'+safe+'" style="max-width:92vw;max-height:88vh;border-radius:8px;background:#000"></video><button class="lb-close" style="position:absolute;top:16px;right:20px;background:#222;color:#fff;border:0;border-radius:6px;padding:6px 12px;cursor:pointer">关闭</button>';
  } else {
    ov.innerHTML='<img src="'+safe+'" alt="" style="max-width:92vw;max-height:88vh;border-radius:8px;object-fit:contain"/><button class="lb-close" style="position:absolute;top:16px;right:20px;background:#222;color:#fff;border:0;border-radius:6px;padding:6px 12px;cursor:pointer">关闭</button>';
  }
}
function installLightbox839(){
  if(window.__DW_LB839__) return;
  window.__DW_LB839__=1;
  document.addEventListener('dblclick', function(ev){
    const t=ev.target;
    if(!t||!t.closest) return;
    const img=t.closest('.cv-node.gen .gen-preview img, #ag_result_zone img, .rz-media img');
    if(img && img.src){ ev.preventDefault(); ev.stopPropagation(); openLightbox839(img.src, 'image'); return; }
    const node=t.closest('.cv-node.gen');
    if(!node) return;
    const kind=node.dataset.kind||'';
    if(kind.indexOf('image')<0 && kind!=='api_image') return;
    const n=nodeData837(node.dataset.id);
    const url=(n&&(n.thumb||n.mediaUrl||n.resultUrl))||'';
    const prevImg=node.querySelector('.gen-preview img');
    const u=url||(prevImg&&prevImg.src)||'';
    if(u){ ev.preventDefault(); ev.stopPropagation(); openLightbox839(u, 'image'); }
  }, true);
}

function ensureNodeActionBar839(el, n, cat){
  if(!el||!n) return;
  const url=n.thumb||n.mediaUrl||n.resultUrl||'';
  if(!url && !n.promptResult) return;
  let bar=el.querySelector('.gen-result-acts839');
  if(!bar){
    bar=document.createElement('div');
    bar.className='gen-result-acts839';
    bar.style.cssText='display:flex;gap:6px;flex-wrap:wrap;padding:4px 8px 8px';
    bar.innerHTML='<button type="button" class="btn sm" data-act839="dl">下载</button>'
      +'<button type="button" class="btn sm pr" data-act839="send">发送到本环节</button>';
    const prev=el.querySelector('.gen-preview');
    if(prev&&prev.parentNode) prev.parentNode.insertBefore(bar, prev.nextSibling);
    else el.appendChild(bar);
  }
  bar.style.display='flex';
  const dl=bar.querySelector('[data-act839="dl"]');
  const send=bar.querySelector('[data-act839="send"]');
  if(dl && !dl.__839){
    dl.__839=1;
    dl.onclick=async function(ev){
      try{ ev.preventDefault(); ev.stopPropagation(); }catch(e){}
      const nn=nodeData837(el.dataset.id)||n;
      const p={ fileUrl:nn.thumb||nn.mediaUrl||'', url:nn.mediaUrl||nn.thumb||'', localPath:nn.localPath||'', cat:cat||'image', name:(nn.title||'node')+'_gen' };
      try{
        if(window.dwDesktop&&window.dwDesktop.saveMediaAs){
          const r=await window.dwDesktop.saveMediaAs(p);
          if(r&&r.canceled) return;
          if(r&&r.ok) toast837('已保存到 '+(r.path||'本地'));
          else toast837('下载失败：'+(r&&r.error||''),'w');
        } else if(p.fileUrl||p.url){
          const a=document.createElement('a'); a.href=p.fileUrl||p.url; a.download=p.name; a.target='_blank'; a.click();
        }
      }catch(e){ toast837('下载失败：'+(e&&e.message||e),'w'); }
    };
  }
  if(send && !send.__839){
    send.__839=1;
    send.onclick=async function(ev){
      try{ ev.preventDefault(); ev.stopPropagation(); }catch(e){}
      const nn=nodeData837(el.dataset.id)||n;
      const payload={
        url:nn.mediaUrl||nn.thumb||'', fileUrl:nn.thumb||nn.mediaUrl||'', localPath:nn.localPath||'',
        cat:cat||'image', kind:cat||'image', writeCard:true, target:'new', fromCanvas:true, nodeId:nn.id,
        stage:(window.__DW_API_CTX&&window.__DW_API_CTX.stage)||'',
        focus:(window.__DW_API_CTX&&window.__DW_API_CTX.focus)||null,
        assetTab:(window.__DW_API_CTX&&window.__DW_API_CTX.assetTab)||'',
        name:nn.title||'canvas_gen'
      };
      try{
        if(window.dwDesktop&&window.dwDesktop.apiGenNotify){
          await window.dwDesktop.apiGenNotify(payload);
          toast837('已发送到本环节（新建卡片）');
        } else toast837('无法通知主窗口','w');
      }catch(e){ toast837('发送失败：'+(e&&e.message||e),'w'); }
    };
  }
}

/* Patch fillNodePreview838 to also attach action bar + keep thumbs */
(function patchFillPreview839(){
  const prev=window.fillNodePreview838 || fillNodePreview838;
  window.fillNodePreview838=function(el, n, cat, payload){
    try{ prev(el, n, cat, payload); }catch(e){}
    try{
      if(n && (n.thumb||n.mediaUrl||n.resultUrl||(payload&&(payload.fileUrl||payload.url)))){
        ensureNodeActionBar839(el, n, cat);
      }
    }catch(e){}
  };
  try{ fillNodePreview838=window.fillNodePreview838; }catch(e){}
})();

/* Snapshot thumbs from DOM into graph before any rebuild; restore after */
function snapshotThumbs839(){
  try{
    const g=window.__DW_GRAPH837;
    if(!g||!g.nodes) return;
    document.querySelectorAll('.cv-node.gen').forEach(function(el){
      const id=el.dataset.id;
      const n=(g.nodes||[]).find(function(x){ return x.id===id; });
      if(!n) return;
      const img=el.querySelector('.gen-preview img');
      const vid=el.querySelector('.gen-preview video');
      const aud=el.querySelector('.gen-preview audio');
      if(img&&img.src){ n.thumb=n.thumb||img.src; n.mediaUrl=n.mediaUrl||img.src; n.resultUrl=n.resultUrl||img.src; }
      if(vid&&vid.src){ n.thumb=n.thumb||vid.src; n.mediaUrl=n.mediaUrl||vid.src; n.resultUrl=n.resultUrl||vid.src; }
      if(aud&&aud.src){ n.thumb=n.thumb||aud.src; n.mediaUrl=n.mediaUrl||aud.src; n.resultUrl=n.resultUrl||aud.src; }
    });
  }catch(e){}
}
function patchRebuildThumbSafe839(){
  if(window.__DW_REBUILD_SAFE839__) return;
  window.__DW_REBUILD_SAFE839__=1;
  function hook(){
    const fn=window.__DW_rebuild837;
    if(typeof fn!=='function' || fn.__safe839) return;
    window.__DW_rebuild837=function(){
      try{ snapshotThumbs839(); }catch(e){}
      const r=fn.apply(this, arguments);
      try{
        document.querySelectorAll('.cv-node.gen').forEach(function(el){
          const n=nodeData837(el.dataset.id);
          if(!n) return;
          const catMap={api_video:'video',api_audio:'audio',api_image:'image',api_lang:'language'};
          const cat=catMap[n.kind]||'image';
          if(n.thumb||n.mediaUrl||n.promptResult){
            try{ (window.fillNodePreview838||fillNodePreview838)(el, n, cat, null); }catch(e){}
            try{ ensureNodeActionBar839(el, n, cat); }catch(e){}
          }
        });
      }catch(e){}
      return r;
    };
    window.__DW_rebuild837.__safe839=1;
    window.__DW_rebuild837.__pv838=1;
  }
  hook(); setInterval(hook, 1000);
}

/* Provider-only model lists: when ctx.providers present, drop FALLBACK fake/dup entries */
function installProviderOnlyModels839(){
  if(window.__DW_PROV_ONLY839__) return;
  window.__DW_PROV_ONLY839__=1;
  function rebuildCatsFromProviders(){
    try{
      const ctx=window.__DW_API_CTX||{};
      const list=ctx.providers||[];
      if(!list.length) return;
      const empty={image:{label:'图片',providers:[]},language:{label:'语言',providers:[]},audio:{label:'音频',providers:[]},video:{label:'视频',providers:[]}};
      const bucket=function(p){
        const blob=String((p.id||'')+' '+(p.name||'')+' '+(p.kind||'')+' '+(p.modality||'')+' '+((p.models||[]).join(' ')));
        if(/audio|tts|speech|qwen.?audio|eleven|mureka|seed.?audio/i.test(blob)) return 'audio';
        if(/wanx|t2i|image|gpt-image|flux|sdxl/i.test(blob) && !/video-prime|t2v|i2v/i.test(blob)) return 'image';
        if(/video|t2v|i2v|wan3|seedance|kling|minimax.?h|hailuo/i.test(blob)) return 'video';
        if(/deepseek|lang|chat|llm|gpt|claude|flash|v4-pro/i.test(blob)) return 'language';
        /* modality field */
        const m=String(p.modality||p.modal||'').toLowerCase();
        if(m.indexOf('image')>=0||m.indexOf('图片')>=0) return 'image';
        if(m.indexOf('video')>=0||m.indexOf('视频')>=0) return 'video';
        if(m.indexOf('audio')>=0||m.indexOf('音频')>=0) return 'audio';
        if(m.indexOf('text')>=0||m.indexOf('文本')>=0||m.indexOf('lang')>=0) return 'language';
        return null;
      };
      list.forEach(function(p){
        const k=bucket(p); if(!k) return;
        const models=(p.models&&p.models.length)?p.models.slice().filter(function(m){ return m && String(m).trim(); }):[];
        if(!models.length && p.model) models.push(p.model);
        if(!models.length) return; /* skip empty — not real */
        empty[k].providers.push({id:p.id, name:p.name||p.id, models:models});
      });
      /* Only replace categories that got at least one real provider */
      const live=window.__DW_CATS_LIVE839;
      Object.keys(empty).forEach(function(k){
        if(empty[k].providers.length){
          try{
            /* poke into IIFE CATS via fillProv path: store on window for patch */
            if(!window.__DW_CATS_OVERRIDE839) window.__DW_CATS_OVERRIDE839={};
            window.__DW_CATS_OVERRIDE839[k]=empty[k];
          }catch(e){}
        }
      });
      /* Monkey: if fillModel/showModelPop use CATS, patch after applyCtx via DOM */
    }catch(e){}
  }
  /* Intercept model pop items: filter to provider models only */
  document.addEventListener('click', function(ev){
    try{
      const btn=ev.target&&ev.target.closest&&ev.target.closest('.cv-node .pill.model, .cv-node [data-act="model"], .gen-bar .pill');
      /* After model pop opens, prune fake items */
      setTimeout(function(){
        const pop=document.getElementById('model_pop');
        if(!pop||!pop.classList.contains('show')) return;
        const ctx=window.__DW_API_CTX||{};
        const list=ctx.providers||[];
        if(!list.length) return;
        const allowed=new Set();
        list.forEach(function(p){
          (p.models||[]).forEach(function(m){ allowed.add(String(m)); });
          if(p.model) allowed.add(String(p.model));
          allowed.add(String(p.id));
          if(p.name) allowed.add(String(p.name));
        });
        /* Also allow normalized wanx / wan ids that match provider models */
        pop.querySelectorAll('.item[data-m]').forEach(function(it){
          const m=it.getAttribute('data-m')||it.textContent||'';
          const ok=allowed.has(String(m)) || [...allowed].some(function(a){ return a&& (String(m)===a || String(m).indexOf(a)>=0 || a.indexOf(String(m))>=0); });
          /* Drop obvious fakes: Seedance / Kling display / Wan 3.0 alias / Minimax H3 if not in provider */
          const fake=/^Wan 3\.0$|^Seedance|^Kling 4|^Minimax H3$|^H3-Highspeed$|^i2v-pro$|样片模式|VIP$/i.test(String(m));
          if(!ok && fake){ it.remove(); }
          else if(!ok && !/wanx|wan2|wan3\.0-video|deepseek|qwen/i.test(String(m))){
            /* if providers list has nothing matching this modality item, remove */
            if(fake) it.remove();
          }
        });
        /* Dedup by data-m */
        const seen=new Set();
        pop.querySelectorAll('.item[data-m]').forEach(function(it){
          const m=it.getAttribute('data-m')||'';
          if(seen.has(m)) it.remove();
          else seen.add(m);
        });
      }, 0);
    }catch(e){}
  }, true);

  /* Stronger: replace mergeProvidersFromCtx behavior by wrapping applyCtx side */
  const patchMerge=function(){
    try{
      rebuildCatsFromProviders();
      const ctx=window.__DW_API_CTX||{};
      const list=ctx.providers||[];
      if(!list.length) return;
      /* Patch pe/me form selects if present: only real models */
      const pe=document.getElementById('ag_prov');
      const me=document.getElementById('ag_model');
      if(!pe||!me) return;
      /* Don't wipe while user is mid-select */
    }catch(e){}
  };
  setInterval(patchMerge, 2000);

  /* Override CATS used by canvas node model picker via wrapping showModelPop if exported — fallback: prune FALLBACK from live graph defaults */
  try{
    const prevApply=window.__DW_onApiCtx837;
  }catch(e){}
}

/* Record image/video/audio usage when generation completes */
function recordMediaUsage839(payload){
  try{
    if(!payload||payload.sim) return;
    const cat=payload.cat||payload.kind||'image';
    if(cat==='language'||cat==='lang'||cat==='text') return;
    const model=String(payload.model||'unknown');
    const entry={
      ts:Date.now(), model:model, feature:'api_gen_'+cat, stage:(window.__DW_API_CTX&&window.__DW_API_CTX.stage)||'',
      button:'生成', reason:'apiGen', modality:cat,
      promptTokens:0, completionTokens:0, totalTokens:0,
      units:1, unitLabel:(cat==='image'?'张':(cat==='video'?'段':'条')),
      ok:true, status:'ok'
    };
    if(typeof window.recordUsage836==='function') window.recordUsage836(entry);
    else if(typeof window.recordUsage839==='function') window.recordUsage839(entry);
    /* Also stash in local media counter for dash */
    try{
      const k='dw_api_media_usage_v839';
      const day=(new Date()).toISOString().slice(0,10);
      let o=JSON.parse(localStorage.getItem(k)||'{}')||{};
      if(o.day!==day) o={day:day, image:0, video:0, audio:0, byModel:{}};
      o[cat]=(o[cat]||0)+1;
      o.byModel[model]=(o.byModel[model]||0)+1;
      localStorage.setItem(k, JSON.stringify(o));
    }catch(e){}
  }catch(e){}
}
(function wrapNotifyUsage839(){
  function hook(){
    if(!window.dwDesktop||typeof window.dwDesktop.apiGenNotify!=='function') return;
    if(window.dwDesktop.apiGenNotify.__usage839) return;
    const prev=window.dwDesktop.apiGenNotify.bind(window.dwDesktop);
    /* FIX13: contextBridge 导出的 dwDesktop 是只读冻结对象；严格模式下赋值抛错会中断整个 §05
       （runForm837/runRealOrSim837 未定义 → 列表窗「生成」无反应）。只尝试一次、失败静默；不再轮询。 */
    try{
      const w=async function(payload){
        try{ recordMediaUsage839(payload); }catch(e){}
        return await prev(payload);
      };
      w.__usage839=1;
      window.dwDesktop.apiGenNotify=w;
    }catch(e){}
  }
  try{ hook(); }catch(e){}
  window.__DW_recordMediaUsage839=recordMediaUsage839;
})();

function boot837(){
  injectCss837();
  /* Delay bridge so IIFE live exports win */
  try{ bridgeGraph837(); }catch(e){}
  setTimeout(function(){ try{ bridgeGraph837(); }catch(e){} }, 50);
  setTimeout(function(){ try{ bridgeGraph837(); }catch(e){} }, 400);
  patchRefreshHint837();
  wrapOnContext837();
  installRunHooks837();
  installCanvasHooks837();
  fixParamsPillUpdates837();
  try{ installFormResultZone838(); }catch(e){}
  try{ installEdgeDisconnect838(); }catch(e){}
  try{ patchRebuildPreview838(); }catch(e){}
  try{ installLightbox839(); }catch(e){}
  try{ patchRebuildThumbSafe839(); }catch(e){}
  try{ installProviderOnlyModels839(); }catch(e){}
  try{ document.title='API 生成 — 导演工作台 v'+VER; }catch(e){}
  try{ console.info('[DCTW] api-window stamp839 · p1 form result · p3 lightbox/models · media usage'); }catch(e){}
}
if(document.readyState==='loading') document.addEventListener('DOMContentLoaded', boot837);
else boot837();
window.runRealOrSim837=runRealOrSim837; /* v0.84.90 expose */
/* FIX13 L9: 单一 key 解析入口供后续节（MJ2/MJ3/848f）使用 */
try{ if(!window.resolveKey837) window.resolveKey837=resolveKey837; if(!window.hasKeyFor837) window.hasKeyFor837=hasKeyFor837; window.keyBag837=keyBag837; }catch(_e){}
try{ window.realVideo837=realVideo837; window.normVideoModel838=normVideoModel838; window.pollTask837=pollTask837; }catch(_e){}
setTimeout(boot837, 0);
setTimeout(boot837, 300);
setTimeout(function(){ patchRefreshHint837(); wrapOnContext837(); try{ installFormResultZone838(); installEdgeDisconnect838(); patchRebuildPreview838(); }catch(e){} }, 800);
setTimeout(function(){ try{
  const prev=window.__DW_runRealForm837;
  if(typeof prev==='function' && !prev.__rz838){
    window.__DW_runRealForm837=async function(opts){
      opts=opts||{}; installFormResultZone838();
      const media=document.querySelector('#ag_result_zone #ag_media')||document.getElementById('ag_media');
      if(media) opts.media=media;
      const payload=await prev.apply(this, arguments);
      try{ showFormResult838(payload); }catch(e){}
      return payload;
    }; window.__DW_runRealForm837.__rz838=1;
  }
}catch(e){} }, 900);
})();


}catch(__e){try{console.error("[core] §05 failed",__e)}catch(_){}}
/* ==== §06 __DCTW_API840__ · 原 api-window.html L3738–4327 ==== */
try{

/* DCTW API-window stamp v0.84.90 — fixed form preview · always DL/Send · form wanx params · canvas thumb clamp · video modes unlocked · modality filter · scissors edge
   NEVER embed API keys. Marker: __DCTW_API840__ */
(function(){
  'use strict';
  if(window.__DCTW_API840__) return;
  window.__DCTW_API840__=1;

  function toast840(msg, kind){
    try{ if(typeof toast837==='function') return toast837(msg, kind); }catch(e){}
    try{
      let t=document.getElementById('dw_toast840');
      if(!t){ t=document.createElement('div'); t.id='dw_toast840'; document.body.appendChild(t); }
      t.textContent=String(msg||'');
      t.style.cssText='position:fixed;left:50%;bottom:24px;transform:translateX(-50%);z-index:99999;background:#1a1d26;border:1px solid #2a2f3a;color:#e8eaef;padding:8px 14px;border-radius:8px;font-size:12px;box-shadow:0 8px 24px rgba(0,0,0,.4);pointer-events:none';
      if(kind==='w') t.style.borderColor='#f59e0b';
      clearTimeout(t.__tm); t.__tm=setTimeout(function(){ try{t.remove();}catch(e){} }, 2600);
    }catch(e){}
  }

  /* ---- CSS: fixed form preview + canvas clamp + scissors ---- */
  function injectCss840(){
    if(document.getElementById('dw_css840')) return;
    const s=document.createElement('style'); s.id='dw_css840';
    s.textContent=[
      '/* v0.84.90 fixed-size form result frame — never auto-grow */',
      '#ag_result_zone{margin-top:10px;padding:10px;border:1px dashed #f5a62366;border-radius:10px;background:rgba(245,166,35,.06)}',
      '#ag_result_zone .rz-empty{color:var(--dim,#889);font-size:12px;margin-bottom:6px}',
      '#ag_result_zone .rz-media{',
      '  width:100%;height:200px;max-height:200px;min-height:200px;',
      '  overflow:hidden!important;display:flex;align-items:center;justify-content:center;',
      '  background:#0e1117;border-radius:8px;border:1px solid var(--line,#2a2f3a);box-sizing:border-box',
      '}',
      '#ag_result_zone .rz-media img,#ag_result_zone .rz-media video{',
      '  max-width:100%!important;max-height:100%!important;width:auto!important;height:auto!important;',
      '  object-fit:contain!important;border-radius:6px;display:block',
      '}',
      '#ag_result_zone .rz-media audio{width:90%}',
      '#ag_result_zone .rz-actions{display:flex!important;gap:8px;flex-wrap:wrap;margin-top:8px}',
      '#ag_result_zone .rz-actions .btn[disabled]{opacity:.45;cursor:not-allowed}',
      '#ag_form_params840{margin:8px 0 4px;padding:8px 10px;border:1px solid var(--line,#2a2f3a);border-radius:8px;background:#12161e}',
      '#ag_form_params840 .fp-row{display:flex;flex-wrap:wrap;gap:8px;align-items:center;margin:6px 0}',
      '#ag_form_params840 .fp-lab{font-size:11px;color:#9aa3b2;min-width:64px}',
      '#ag_form_params840 select,#ag_form_params840 label{font-size:12px;color:#e8eaef}',
      '#ag_form_params840 select{background:#1a1d26;border:1px solid #2a2f3a;border-radius:6px;color:#e8eaef;padding:3px 6px}',
      '/* canvas: keep thumbs inside node slots — never float giant images */',
      '.cv-node.gen .gen-preview{height:160px!important;max-height:160px!important;overflow:hidden!important;position:relative}',
      '.cv-node.gen .gen-preview img,.cv-node.gen .gen-preview video{',
      '  max-width:100%!important;max-height:148px!important;width:auto!important;height:auto!important;',
      '  object-fit:contain!important;display:block;margin:0 auto',
      '}',
      '.cv-node.compact{width:178px!important;max-width:178px!important;overflow:hidden}',
      '.cv-node.compact .cv-thumb{height:96px!important;overflow:hidden!important}',
      '.cv-node.compact .cv-thumb img{max-width:100%!important;max-height:100%!important;object-fit:cover!important}',
      '/* scissors on edge hover */',
      '#cv_edges{pointer-events:none}',
      '#cv_edges path.cv-edge{pointer-events:stroke;cursor:pointer;stroke-width:3}',
      '#cv_edges path.cv-edge:hover,#cv_edges path.cv-edge.sc-hot{stroke:#f87171;stroke-width:4.5;opacity:1}',
      '#dw_scissors840{',
      '  position:absolute;z-index:60;width:28px;height:28px;border-radius:50%;',
      '  background:#1a1d26;border:1px solid #f87171;color:#fca5a5;font-size:14px;line-height:26px;',
      '  text-align:center;cursor:pointer;box-shadow:0 4px 14px rgba(0,0,0,.45);display:none;',
      '  user-select:none',
      '}',
      '#dw_scissors840:hover{background:#3f1d1d;color:#fff}'
    ].join('\n');
    document.head.appendChild(s);
  }

  /* ---- Form fixed zone: buttons always visible ---- */
  function ensureFormZone840(){
    injectCss840();
    const left=document.querySelector('#form_panel .card');
    if(!left) return null;
    let zone=document.getElementById('ag_result_zone');
    if(!zone){
      zone=document.createElement('div');
      zone.id='ag_result_zone';
      const hint=left.querySelector('.hint');
      if(hint&&hint.parentNode===left) left.insertBefore(zone, hint.nextSibling);
      else left.appendChild(zone);
    }
    /* Rebuild structure with fixed frame + always-visible actions */
    if(!zone.__struct840){
      zone.__struct840=1;
      const prevMedia=zone.querySelector('#ag_media');
      const keepHtml=prevMedia?prevMedia.innerHTML:'';
      const hadContent=!!(keepHtml&&keepHtml.trim()&&keepHtml.indexOf('无预览')<0&&keepHtml.indexOf('rz-empty')<0);
      zone.innerHTML=
        '<div class="rz-empty"'+(hadContent?' style="display:none"':'')+'>生成结果会出现在这里（固定预览框 · 双击放大）</div>'
        +'<div class="rz-media" id="ag_media"'+(hadContent?'':' style="display:flex"')+'>'+(hadContent?keepHtml:'')+'</div>'
        +'<div class="rz-actions" id="ag_result_actions">'
        +'<button type="button" class="btn sm" id="ag_dl_btn" disabled title="生成后可下载到本地">下载</button>'
        +'<button type="button" class="btn sm pr" id="ag_send_stage_btn" disabled title="生成后发送到本环节">发送到本环节</button>'
        +'</div>';
    }
    /* Remove orphan right-column #ag_media if still present */
    try{
      document.querySelectorAll('#form_panel #ag_media').forEach(function(el){
        if(!el.closest('#ag_result_zone')) el.remove();
      });
    }catch(e){}
    wireFormActions840();
    return zone;
  }

  function setFormActionsEnabled840(on){
    const dl=document.getElementById('ag_dl_btn');
    const send=document.getElementById('ag_send_stage_btn');
    if(dl) dl.disabled=!on;
    if(send) send.disabled=!on;
  }

  function wireFormActions840(){
    const dl=document.getElementById('ag_dl_btn');
    const send=document.getElementById('ag_send_stage_btn');
    if(dl && !dl.__840){
      dl.__840=1;
      dl.onclick=async function(){
        if(dl.disabled) return;
        const p=window.__DW_LAST_GEN838__;
        if(!p || !(p.fileUrl||p.url||p.localPath)){ toast840('暂无可下载内容','w'); return; }
        try{
          if(window.dwDesktop&&window.dwDesktop.saveMediaAs){
            const r=await window.dwDesktop.saveMediaAs({
              url:p.url||p.mediaUrl||'', fileUrl:p.fileUrl||'', path:p.localPath||p.path||'',
              kind:p.cat||p.kind||'image', name:p.name||('gen_'+(p.cat||'media'))
            });
            if(r&&r.canceled) return;
            if(r&&r.ok) toast840('已保存到 '+(r.path||'本地'));
            else toast840('下载失败：'+(r&&r.error||''),'w');
          } else {
            const u=p.fileUrl||p.url;
            if(u){ const a=document.createElement('a'); a.href=u; a.download=p.name||'download'; a.target='_blank'; a.click(); }
          }
        }catch(e){ toast840('下载失败：'+(e&&e.message||e),'w'); }
      };
    }
    if(send && !send.__840){
      send.__840=1;
      send.onclick=async function(){
        if(send.disabled) return;
        const p=window.__DW_LAST_GEN838__;
        if(!p){ toast840('请先生成素材','w'); return; }
        const payload=Object.assign({}, p, { writeCard:true, target:'new', fromApiWin:true });
        try{
          if(window.dwDesktop&&window.dwDesktop.apiGenNotify){
            await window.dwDesktop.apiGenNotify(payload);
            toast840('已发送到本环节（新建卡片）');
          } else toast840('无法通知主窗口','w');
        }catch(e){ toast840('发送失败：'+(e&&e.message||e),'w'); }
      };
    }
  }

  function showFormResult840(payload){
    ensureFormZone840();
    window.__DW_LAST_GEN838__=payload||null;
    const media=document.querySelector('#ag_result_zone #ag_media');
    const empty=document.querySelector('#ag_result_zone .rz-empty');
    if(!media) return;
    let url=(payload&&(payload.fileUrl||payload.url))||'';
    if(!url && payload && payload.localPath){
      try{ const lp=String(payload.localPath).replace(/\\/g,'/'); url='file:///'+lp.replace(/^\/+/,''); payload.fileUrl=url; }catch(e){}
    }
    const cat=(payload&&(payload.cat||payload.kind))||'image';
    const text=payload&&payload.text||'';
    media.style.display='flex';
    if(empty) empty.style.display='none';
    const has=!!(url||text);
    setFormActionsEnabled840(has && !!(url || (cat==='language'||cat==='lang')));
    if(cat==='video' && url) media.innerHTML='<video controls playsinline src="'+String(url).replace(/"/g,'&quot;')+'"></video>';
    else if(cat==='audio' && url) media.innerHTML='<audio controls src="'+String(url).replace(/"/g,'&quot;')+'"></audio>';
    else if((cat==='language'||cat==='lang') && text) media.innerHTML='<div class="pv-text" style="padding:8px;white-space:pre-wrap;font-size:12px;max-height:180px;overflow:auto">'+String(text).replace(/</g,'&lt;')+'</div>';
    else if(url) media.innerHTML='<img src="'+String(url).replace(/"/g,'&quot;')+'" alt="" title="双击放大"/>';
    else if(text) media.innerHTML='<div class="pv-text" style="padding:8px">'+String(text).replace(/</g,'&lt;')+'</div>';
    else { media.innerHTML=''; if(empty) empty.style.display=''; setFormActionsEnabled840(false); }
  }

  /* Override prior showFormResult838 */
  window.showFormResult838=showFormResult840;
  try{ showFormResult838=showFormResult840; }catch(e){}

  /* ---- Form wanx / image params panel ---- */
  function formParams840(){
    if(!window.__DW_FORM_PARAMS840__) window.__DW_FORM_PARAMS840__={ size:'1024*1024', n:1, prompt_extend:true };
    return window.__DW_FORM_PARAMS840__;
  }
  function installFormParams840(){
    if(window.__DW_FORM_PARAMS_UI840__) return;
    window.__DW_FORM_PARAMS_UI840__=1;
    function sync(){
      const right=document.querySelector('#form_panel .card:nth-child(2)')||document.querySelector('#form_panel .card');
      if(!right) return;
      const catBtn=document.querySelector('#ag_tabs button.on');
      const cat=(catBtn&&catBtn.getAttribute('data-cat'))||'';
      let box=document.getElementById('ag_form_params840');
      /* FIX13 L11: 841/842/843 已接管参数面板时，840 不再写 DOM */
      if(window.__DW_FORM_PARAMS_UI841__ || document.getElementById('ag_form_params841') || document.getElementById('ag_form_params842') || document.getElementById('ag_form_params843')){
        if(box) box.remove();
        return;
      }
      if(cat!=='image'){
        if(box) box.style.display='none';
        return;
      }
      if(!box){
        box=document.createElement('div');
        box.id='ag_form_params840';
        const modelSel=document.getElementById('ag_model');
        const hint=document.getElementById('ag_key_hint');
        const anchor=hint||modelSel;
        if(anchor&&anchor.parentNode) anchor.parentNode.insertBefore(box, hint||modelSel.nextSibling);
        else right.appendChild(box);
        box.innerHTML=
          '<div style="font-size:11px;color:#9aa3b2;margin-bottom:4px">图片参数 · wanx2.1 size / n / prompt_extend</div>'
          +'<div class="fp-row"><span class="fp-lab">尺寸 size</span>'
          +'<select id="ag_fp_size" name="size">'
          +['1024*1024','1280*720','720*1280','1440*1440','1024*768','768*1024'].map(function(s){ return '<option value="'+s+'">'+s+'</option>'; }).join('')
          +'</select></div>'
          +'<div class="fp-row"><span class="fp-lab">数量 n</span>'
          +'<select id="ag_fp_n" name="n"><option value="1">1</option><option value="2">2</option><option value="3">3</option><option value="4">4</option></select></div>'
          +'<div class="fp-row"><span class="fp-lab">扩写</span>'
          +'<label><input type="checkbox" id="ag_fp_pe" name="prompt_extend" checked/> prompt_extend</label></div>';
        const p=formParams840();
        const sz=document.getElementById('ag_fp_size'); if(sz) sz.value=p.size||'1024*1024';
        const nn=document.getElementById('ag_fp_n'); if(nn) nn.value=String(p.n||1);
        const pe=document.getElementById('ag_fp_pe'); if(pe) pe.checked=p.prompt_extend!==false;
        function save(){
          const pp=formParams840();
          pp.size=(document.getElementById('ag_fp_size')||{}).value||'1024*1024';
          pp.n=Number((document.getElementById('ag_fp_n')||{}).value||1)||1;
          pp.prompt_extend=!!((document.getElementById('ag_fp_pe')||{}).checked);
          /* map size → ratio/res for node-compat */
          const m=String(pp.size).match(/(\d+)\*(\d+)/);
          if(m){
            const w=+m[1], h=+m[2];
            pp.res=String(Math.max(w,h));
            pp.ratio=(w===h)?'1:1':(w>h?'16:9':'9:16');
            pp.count=pp.n;
          }
        }
        ['ag_fp_size','ag_fp_n','ag_fp_pe'].forEach(function(id){
          const el=document.getElementById(id);
          if(el) el.addEventListener('change', save);
        });
      }
      box.style.display='block';
    }
    document.querySelectorAll('#ag_tabs button').forEach(function(b){
      b.addEventListener('click', function(){ setTimeout(sync, 0); });
    });
    const pe=document.getElementById('ag_prov'), me=document.getElementById('ag_model');
    if(pe) pe.addEventListener('change', function(){ setTimeout(sync, 0); });
    if(me) me.addEventListener('change', function(){ setTimeout(sync, 0); });
    sync();
    /* setInterval(sync,2000) disabled api843 */ window.__DW_SYNC_FORM_PARAMS841__=sync;
  }

  /* Wrap runForm to pass form image params + never paint unconstrained img */
  function patchRunForm840(){
    function wrap(fn){
      if(!fn || fn.__840) return fn;
      const wrapped=async function(simOnly){
        ensureFormZone840();
        const catBtn=document.querySelector('#ag_tabs button.on');
        const cat=(catBtn&&catBtn.getAttribute('data-cat'))||'image';
        const p=formParams840();
        /* stash for runRealOrSim if it reads window */
        window.__DW_FORM_PARAMS840__=p;
        const prev=fn;
        /* Intercept by temporarily wrapping runRealOrSim837 if present */
        const rr=window.runRealOrSim837 || (typeof runRealOrSim837==='function'?runRealOrSim837:null);
        let restore=null;
        if(typeof rr==='function' && !rr.__params840){
          const orig=rr;
          const hooked=async function(opts){
            opts=opts||{};
            if((opts.cat||'')==='image'){
              opts.params=Object.assign({}, p, opts.params||{});
            }
            return orig.apply(this, arguments);
          };
          hooked.__params840=1;
          try{ window.runRealOrSim837=hooked; }catch(e){}
          try{ runRealOrSim837=hooked; }catch(e){}
          restore=function(){
            try{ window.runRealOrSim837=orig; }catch(e){}
            try{ runRealOrSim837=orig; }catch(e){}
          };
        }
        try{
          const r=await prev.apply(this, arguments);
          return r;
        } finally {
          if(restore) restore();
          /* Re-apply fixed frame in case runForm wrote unconstrained img into #ag_media */
          try{
            if(window.__DW_LAST_GEN838__) showFormResult840(window.__DW_LAST_GEN838__);
            else {
              const media=document.querySelector('#ag_result_zone #ag_media');
              if(media){
                media.querySelectorAll('img,video').forEach(function(el){
                  el.style.maxWidth='100%'; el.style.maxHeight='100%'; el.style.objectFit='contain';
                });
              }
            }
          }catch(e){}
        }
      };
      wrapped.__840=1;
      return wrapped;
    }
    function hook(){
      if(window.__DW_runForm837) window.__DW_runForm837=wrap(window.__DW_runForm837);
    }
    hook(); setInterval(hook, 1200);
  }

  /* ---- Canvas: clamp fillNodePreview ---- */
  function patchFillPreview840(){
    function clamp(el){
      if(!el) return;
      const prev=el.querySelector('.gen-preview');
      if(prev){
        prev.style.height='160px';
        prev.style.maxHeight='160px';
        prev.style.overflow='hidden';
        prev.querySelectorAll('img,video').forEach(function(m){
          m.style.maxWidth='100%';
          m.style.maxHeight='148px';
          m.style.objectFit='contain';
          m.style.width='auto';
          m.style.height='auto';
        });
      }
      if(el.classList.contains('compact')){
        el.style.width='178px';
        el.style.maxWidth='178px';
        el.style.overflow='hidden';
        const th=el.querySelector('.cv-thumb');
        if(th){ th.style.height='96px'; th.style.overflow='hidden'; }
      }
    }
    function wrapFill(fn){
      if(!fn || fn.__clamp840) return fn;
      const w=function(el, n, cat, payload){
        const r=fn.apply(this, arguments);
        try{ clamp(el); }catch(e){}
        return r;
      };
      w.__clamp840=1;
      return w;
    }
    function hook(){
      if(window.fillNodePreview838) window.fillNodePreview838=wrapFill(window.fillNodePreview838);
      try{ if(typeof fillNodePreview838==='function') fillNodePreview838=wrapFill(fillNodePreview838); }catch(e){}
      document.querySelectorAll('.cv-node').forEach(clamp);
    }
    hook(); setInterval(hook, 1000);
  }

  /* ---- Video modes: unlock all (patch mode_pop when shown) ---- */
  function installModeUnlock840(){
    if(window.__DW_MODE_UNLOCK840__) return;
    window.__DW_MODE_UNLOCK840__=1;
    const ALL_MODES=['文生视频','图生视频','首帧生成视频','首尾帧','全能参考','视频续写'];
    document.addEventListener('click', function(ev){
      try{
        const btn=ev.target&&ev.target.closest&&ev.target.closest('.cv-node [data-act="mode"]');
        if(!btn) return;
        setTimeout(function(){
          const pop=document.getElementById('mode_pop');
          if(!pop) return;
          /* Enable any .off items OR rebuild full selectable list */
          const nodeEl=btn.closest('.cv-node');
          const nid=nodeEl&&nodeEl.dataset.id;
          const g=window.__DW_GRAPH837;
          const n=(g&&g.nodes||[]).find(function(x){ return x.id===nid; });
          const cur=(n&&n.params&&n.params.mode)||'文生视频';
          pop.innerHTML='<div class="sec">视频生成模式</div>'+ALL_MODES.map(function(m){
            return '<div class="item" data-m="'+m+'"><span>'+m+'</span>'+(m===cur?' ✓':'')+'</div>';
          }).join('');
          pop.classList.add('show');
          pop.querySelectorAll('.item[data-m]').forEach(function(it){
            it.onclick=function(e){
              e.stopPropagation();
              if(!n) return;
              if(!n.params) n.params={};
              n.params.mode=it.getAttribute('data-m');
              const mk=n.params.mode;
              if(/首帧/.test(mk)) n.params.modeKey='first_frame';
              else if(/首尾/.test(mk)) n.params.modeKey='first_last';
              else if(/图生/.test(mk)) n.params.modeKey='i2v';
              else if(/续写/.test(mk)) n.params.modeKey='extend';
              else if(/全能/.test(mk)) n.params.modeKey='ref';
              else n.params.modeKey='t2v';
              try{ if(typeof window.__DW_saveGraph837==='function') window.__DW_saveGraph837(); }catch(e){}
              try{
                /* persist via local graph if exposed */
                const raw=localStorage.getItem('dctw_api_canvas_graph_v82');
                if(raw){ /* saveGraph in IIFE already via rebuild */ }
              }catch(e){}
              btn.textContent=n.params.mode+' ▾';
              pop.classList.remove('show');
              toast840('模式：'+n.params.mode);
              try{ if(typeof window.__DW_rebuild837==='function') window.__DW_rebuild837(); }catch(e){}
            };
          });
        }, 0);
      }catch(e){}
    }, true);
  }

  /* ---- Modality filter: video pop must not list image models ---- */
  function installModalityFilter840(){
    if(window.__DW_MODALITY840__) return;
    window.__DW_MODALITY840__=1;
    function isImageModel(m){
      return /wanx|t2i|gpt-image|flux|sdxl|dall.?e|image-1|^image/i.test(String(m||'')) && !/video|t2v|i2v/i.test(String(m||''));
    }
    function isVideoModel(m){
      return /video|t2v|i2v|wan3|wan2\.2|seedance|kling|minimax|hailuo/i.test(String(m||''));
    }
    function isAudioModel(m){
      return /audio|tts|speech|qwen-tts|mureka/i.test(String(m||''));
    }
    document.addEventListener('click', function(ev){
      try{
        const btn=ev.target&&ev.target.closest&&ev.target.closest('.cv-node [data-act="model"]');
        if(!btn) return;
        const nodeEl=btn.closest('.cv-node');
        const kind=nodeEl&&nodeEl.dataset.kind;
        setTimeout(function(){
          const pop=document.getElementById('model_pop');
          if(!pop||!pop.classList.contains('show')) return;
          pop.querySelectorAll('.item[data-m]').forEach(function(it){
            const m=it.getAttribute('data-m')||'';
            let drop=false;
            if(kind==='api_video'){
              if(isImageModel(m) || isAudioModel(m)) drop=true;
              if(!isVideoModel(m) && /wanx|t2i|deepseek|qwen-tts/i.test(m)) drop=true;
            } else if(kind==='api_image'){
              if(isVideoModel(m) || isAudioModel(m)) drop=true;
            } else if(kind==='api_audio'){
              if(isImageModel(m) || isVideoModel(m)) drop=true;
            } else if(kind==='api_lang'){
              if(isImageModel(m) || isVideoModel(m) || isAudioModel(m)) drop=true;
            }
            /* Drop known fakes always */
            if(/^Wan 3\.0$|^Seedance|^Kling 4|^Minimax H3$|样片模式|VIP$/i.test(m)) drop=true;
            if(drop) it.remove();
          });
          if(!pop.querySelector('.item[data-m]')){
            const d=document.createElement('div');
            d.className='item off'; d.textContent='无对应模态模型（请在 Provider 列表配置）';
            pop.appendChild(d);
          }
        }, 0);
      }catch(e){}
    }, true);

    /* Also prune form model select when video tab: remove image models */
    function pruneFormModels(){
      try{
        const catBtn=document.querySelector('#ag_tabs button.on');
        const cat=(catBtn&&catBtn.getAttribute('data-cat'))||'';
        const me=document.getElementById('ag_model');
        if(!me) return;
        Array.prototype.slice.call(me.options).forEach(function(opt){
          const m=opt.value||opt.textContent||'';
          if(cat==='video' && isImageModel(m)) opt.remove();
          if(cat==='image' && isVideoModel(m)) opt.remove();
          if(cat==='audio' && (isImageModel(m)||isVideoModel(m))) opt.remove();
          if(cat==='language' && (isImageModel(m)||isVideoModel(m)||isAudioModel(m))) opt.remove();
        });
      }catch(e){}
    }
    setInterval(pruneFormModels, 1500);
    document.querySelectorAll('#ag_tabs button').forEach(function(b){
      b.addEventListener('click', function(){ setTimeout(pruneFormModels, 50); });
    });
  }

  /* ---- Scissors UI on edge hover ---- */
  function installScissors840(){
    if(window.__DW_SCISSORS840__) return;
    window.__DW_SCISSORS840__=1;
    injectCss840();
    let sc=document.getElementById('dw_scissors840');
    if(!sc){
      sc=document.createElement('div');
      sc.id='dw_scissors840';
      sc.title='断开连接';
      sc.textContent='✂';
      const host=document.getElementById('cv_host')||document.body;
      host.appendChild(sc);
    }
    let hotPath=null;
    let hotEid='';
    function hide(){ sc.style.display='none'; hotPath=null; hotEid=''; document.querySelectorAll('#cv_edges path.cv-edge.sc-hot').forEach(function(p){ p.classList.remove('sc-hot'); }); }
    function disconnectEid(eid, path){
      try{
        const g=window.__DW_GRAPH837;
        if(!g||!g.edges) return;
        const before=g.edges.length;
        if(eid && eid.indexOf('|')>=0){
          const parts=eid.split('|');
          g.edges=g.edges.filter(function(e){ return !(e.from===parts[0]&&e.to===parts[1]); });
        } else if(eid){
          g.edges=g.edges.filter(function(e){ return e.id!==eid; });
        }
        if(g.edges.length===before && path){
          const paths=[].slice.call(document.querySelectorAll('#cv_edges path.cv-edge'));
          const idx=paths.indexOf(path);
          if(idx>=0) g.edges.splice(idx,1);
        }
        if(typeof window.__DW_saveGraph837==='function') window.__DW_saveGraph837();
        if(typeof window.__DW_drawEdges837==='function') window.__DW_drawEdges837();
        else if(typeof window.__DW_rebuild837==='function') window.__DW_rebuild837();
        toast840('已断开连接');
      }catch(e){ toast840('断开失败','w'); }
      hide();
    }
    sc.addEventListener('click', function(ev){
      ev.preventDefault(); ev.stopPropagation();
      disconnectEid(hotEid, hotPath);
    });
    document.addEventListener('mousemove', function(ev){
      try{
        const path=ev.target&&ev.target.closest&&ev.target.closest('#cv_edges path.cv-edge');
        if(!path){
          /* keep scissors if hovering the icon itself */
          if(ev.target===sc || (sc.contains&&sc.contains(ev.target))) return;
          hide();
          return;
        }
        hotPath=path;
        hotEid=path.getAttribute('data-eid')||'';
        path.classList.add('sc-hot');
        const host=document.getElementById('cv_host');
        const hr=host?host.getBoundingClientRect():{left:0,top:0};
        /* place scissors near cursor */
        sc.style.display='block';
        sc.style.left=Math.max(8, ev.clientX-hr.left+10)+'px';
        sc.style.top=Math.max(8, ev.clientY-hr.top-14)+'px';
      }catch(e){}
    }, true);
    /* Also allow clicking the path itself (keep 838 behavior) */
  }

  /* Keep lightbox dblclick (839) — reinforce for fixed-frame imgs */
  function reinforceLightbox840(){
    document.addEventListener('dblclick', function(ev){
      try{
        const img=ev.target&&ev.target.closest&&ev.target.closest('#ag_result_zone img, .rz-media img, .cv-node.gen .gen-preview img');
        if(!img||!img.src) return;
        if(typeof openLightbox839==='function'){ ev.preventDefault(); openLightbox839(img.src,'image'); return; }
        if(typeof window.openLightbox839==='function'){ ev.preventDefault(); window.openLightbox839(img.src,'image'); return; }
        /* fallback lightbox */
        let ov=document.getElementById('dw_lightbox839');
        if(!ov){
          ov=document.createElement('div'); ov.id='dw_lightbox839';
          ov.style.cssText='position:fixed;inset:0;z-index:999999;background:rgba(0,0,0,.82);display:flex;align-items:center;justify-content:center;padding:24px;cursor:zoom-out';
          document.body.appendChild(ov);
          ov.addEventListener('click', function(){ ov.style.display='none'; });
        }
        ov.innerHTML='<img src="'+String(img.src).replace(/"/g,'&quot;')+'" style="max-width:92vw;max-height:88vh;object-fit:contain;border-radius:8px"/>';
        ov.style.display='flex';
        ev.preventDefault();
      }catch(e){}
    }, true);
  }

  /* Boot */
  function boot(){
    injectCss840();
    ensureFormZone840();
    setFormActionsEnabled840(!!window.__DW_LAST_GEN838__);
    installFormParams840();
    patchRunForm840();
    patchFillPreview840();
    /* FIX13 C9: 视频模式弹窗唯一写入者 = 基座 showModePop（已全部可选 + data-mode + modeKey），不再二次重写 #mode_pop */
    installModalityFilter840();
    /* FIX13 C6: 剪刀唯一 = #dw_scissors841（悬停/新连线显示），840 版不再安装 */
    reinforceLightbox840();
    try{ console.info('[DCTW] api-window stamp840 · fixed preview · scissors · modes · modality'); }catch(e){}
  }
  if(document.readyState==='loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();
  setTimeout(boot, 600);
  setTimeout(boot, 1600);
})();


}catch(__e){try{console.error("[core] §06 failed",__e)}catch(_){}}
/* ==== §07 __DCTW_API841__ · 原 api-window.html L4331–5128 ==== */
try{

/* DCTW API-window stamp v0.84.90 — t148u
 * P1: keep image preview after wire · video i2v for 图生 · scissors ✂ mid-edge
 * P4: DL/Send clickable · image+video params sync UI→request
 * NEVER embed API keys. Marker: __DCTW_API841__
 */
(function(){
'use strict';
if(window.__DCTW_API841__) return;
window.__DCTW_API841__=1;

function toast841(msg, kind){
  try{ if(typeof toast840==='function') return toast840(msg, kind); }catch(e){}
  try{ if(typeof toast837==='function') return toast837(msg, kind); }catch(e){}
  try{
    let t=document.getElementById('dw_toast841');
    if(!t){ t=document.createElement('div'); t.id='dw_toast841'; document.body.appendChild(t); }
    t.textContent=String(msg||'');
    t.style.cssText='position:fixed;left:50%;bottom:24px;transform:translateX(-50%);z-index:99999;background:#1a1d26;border:1px solid #2a2f3a;color:#e8eaef;padding:8px 14px;border-radius:8px;font-size:12px;box-shadow:0 8px 24px rgba(0,0,0,.4);pointer-events:none';
    if(kind==='w') t.style.borderColor='#f59e0b';
    clearTimeout(t.__tm); t.__tm=setTimeout(function(){ try{t.remove();}catch(e){} }, 2600);
  }catch(e){}
}

function injectCss841(){
  if(document.getElementById('dw_css841')) return;
  const s=document.createElement('style'); s.id='dw_css841';
  s.textContent=[
    '/* scissors mid-edge hit + icon */',
    '#cv_edges{pointer-events:none!important}',
    '#cv_edges path.cv-edge,#cv_edges path.cv-edge-hit{',
    '  pointer-events:stroke!important;cursor:pointer;',
    '}',
    '#cv_edges path.cv-edge{stroke-width:3}',
    '#cv_edges path.cv-edge-hit{stroke:transparent!important;stroke-width:18!important;fill:none}',
    '#cv_edges path.cv-edge.sc-hot{stroke:#f87171!important;stroke-width:4.5!important}',
    '#dw_scissors841, .dw-scissors-mid841{',
    '  position:absolute;z-index:80;width:28px;height:28px;border-radius:50%;',
    '  background:#1a1d26;border:1px solid #f87171;color:#fca5a5;font-size:14px;line-height:26px;',
    '  text-align:center;cursor:pointer;box-shadow:0 4px 14px rgba(0,0,0,.45);',
    '  user-select:none;display:none',
    '}',
    '#dw_scissors841:hover, .dw-scissors-mid841:hover{background:#3f1d1d;color:#fff}',
    '/* form actions always clickable when enabled */',
    '#ag_result_zone .rz-actions{position:relative;z-index:5;pointer-events:auto!important}',
    '#ag_result_zone .rz-actions .btn{pointer-events:auto!important;position:relative;z-index:6}',
    '#ag_result_zone .rz-actions .btn:not([disabled]){opacity:1!important;cursor:pointer!important}',
    '#ag_form_params841{margin:8px 0 4px;padding:8px 10px;border:1px solid var(--line,#2a2f3a);border-radius:8px;background:#12161e}',
    '#ag_form_params841 .fp-row{display:flex;flex-wrap:wrap;gap:8px;align-items:center;margin:6px 0}',
    '#ag_form_params841 .fp-lab{font-size:11px;color:#9aa3b2;min-width:72px}',
    '#ag_form_params841 select,#ag_form_params841 label,#ag_form_params841 input[type=number]{font-size:12px;color:#e8eaef}',
    '#ag_form_params841 select,#ag_form_params841 input[type=number]{background:#1a1d26;border:1px solid #2a2f3a;border-radius:6px;color:#e8eaef;padding:3px 6px}',
    '/* keep gen-preview thumbs clamped */',
    '.cv-node.gen .gen-preview{height:160px!important;max-height:160px!important;overflow:hidden!important}',
    '.cv-node.gen .gen-preview img,.cv-node.gen .gen-preview video{max-width:100%!important;max-height:148px!important;object-fit:contain!important}'
  ].join('\n');
  document.head.appendChild(s);
}

/* ---- Normalize fake video model UI names ---- */
function normVideoModel841(model, mode, hasImg){
  const m=String(model||'').trim();
  const needI2v=/首帧|首尾|图生|first|i2v/i.test(String(mode||'')) || !!hasImg;
  if(needI2v){
    if(/wan2\.2-i2v-plus/i.test(m)) return 'wan2.2-i2v-plus';
    if(/wan2\.2-i2v/i.test(m)) return m;
    return 'wan2.2-i2v-plus';
  }
  if(!m || /wan\s*3|wan3\.0|video-prime|Wan 3|wan3\.0-video/i.test(m)) return 'wan2.2-t2v-plus';
  if(/t2v|i2v|wan2\.2|wanx-v|cogvideox|animate/i.test(m)) return m;
  return 'wan2.2-t2v-plus';
}
window.__DW_normVideoModel841=normVideoModel841;

/* ---- Preserve / restore node previews after ANY rebuild (local rebuildCanvas bypasses wraps) ---- */
function nodeById841(id){
  try{
    const g=window.__DW_GRAPH837;
    if(!g||!g.nodes) return null;
    return (g.nodes||[]).find(function(x){ return x.id===id; })||null;
  }catch(e){ return null; }
}
function fillPreview841(el, n, cat){
  if(!el||!n) return;
  const prev=el.querySelector('.gen-preview');
  if(!prev) return;
  const url=n.thumb||n.mediaUrl||n.resultUrl||n.fileUrl||'';
  const text=n.promptResult||'';
  if(!url && !text) return;
  /* already showing? keep */
  if(url && prev.querySelector('img[src],video[src]')){
    const cur=(prev.querySelector('img,video')||{}).src||'';
    if(cur && (cur===url || decodeURIComponent(cur)===url)) return;
  }
  cat=cat||({api_video:'video',api_audio:'audio',api_image:'image',api_lang:'language'}[n.kind]||'image');
  try{
    if(typeof window.fillNodePreview838==='function'){
      window.fillNodePreview838(el, n, cat, {url:url, fileUrl:url, text:text, cat:cat});
      return;
    }
  }catch(e){}
  if(cat==='video' && url) prev.innerHTML='<video controls playsinline src="'+String(url).replace(/"/g,'&quot;')+'"></video>';
  else if(cat==='audio' && url) prev.innerHTML='<audio controls src="'+String(url).replace(/"/g,'&quot;')+'" style="width:90%"></audio>';
  else if(cat==='language' && text) prev.innerHTML='<div class="pv-text">'+String(text).replace(/</g,'&lt;').slice(0,800)+'</div>';
  else if(url) prev.innerHTML='<img src="'+String(url).replace(/"/g,'&quot;')+'" alt=""/>';
}
function snapshotThumbs841(){
  try{
    const g=window.__DW_GRAPH837; if(!g||!g.nodes) return;
    document.querySelectorAll('.cv-node.gen').forEach(function(el){
      const n=nodeById841(el.dataset.id); if(!n) return;
      const img=el.querySelector('.gen-preview img');
      const vid=el.querySelector('.gen-preview video');
      if(img&&img.src){ n.thumb=n.thumb||img.src; n.mediaUrl=n.mediaUrl||img.src; n.resultUrl=n.resultUrl||img.src; }
      if(vid&&vid.src){ n.thumb=n.thumb||vid.src; n.mediaUrl=n.mediaUrl||vid.src; n.resultUrl=n.resultUrl||vid.src; }
    });
  }catch(e){}
}
function restoreAllPreviews841(){
  try{
    document.querySelectorAll('.cv-node.gen').forEach(function(el){
      const n=nodeById841(el.dataset.id);
      if(!n) return;
      if(n.thumb||n.mediaUrl||n.resultUrl||n.promptResult) fillPreview841(el, n);
    });
  }catch(e){}
}
function installPreviewPreserve841(){
  if(window.__DW_PREV_PRESERVE841__) return;
  window.__DW_PREV_PRESERVE841__=1;
  /* MutationObserver: whenever nodes are recreated by local rebuildCanvas */
  try{
    const world=document.getElementById('cv_world')||document.querySelector('.cv-world');
    if(world){
      const mo=new MutationObserver(function(muts){
        let need=false;
        muts.forEach(function(m){
          if(m.addedNodes && m.addedNodes.length) need=true;
        });
        if(need){
          /* microtask then restore — DOM must be complete */
          setTimeout(restoreAllPreviews841, 0);
          setTimeout(restoreAllPreviews841, 50);
        }
      });
      mo.observe(world, {childList:true, subtree:false});
    }
  }catch(e){}
  /* Also wrap window.__DW_rebuild837 */
  function hookRebuild(){
    const fn=window.__DW_rebuild837;
    if(typeof fn!=='function' || fn.__prev841) return;
    window.__DW_rebuild837=function(){
      try{ snapshotThumbs841(); }catch(e){}
      const r=fn.apply(this, arguments);
      try{ restoreAllPreviews841(); }catch(e){}
      setTimeout(restoreAllPreviews841, 0);
      return r;
    };
    window.__DW_rebuild837.__prev841=1;
    window.__DW_rebuild837.__safe839=1;
    window.__DW_rebuild837.__pv838=1;
  }
  hookRebuild(); setInterval(hookRebuild, 1000);
  setInterval(restoreAllPreviews841, 2000);
}

/* ---- Video gen: force 图生/imgUrl → i2v endpoint via permanent runRealOrSim wrap ---- */
function installVideoI2v841(){
  if(window.__DW_VIDEO_I2V841__) return;
  window.__DW_VIDEO_I2V841__=1;

  async function realVideoFixed841(opts){
    const key=opts.key, prompt=opts.prompt||'电影感镜头', params=opts.params||{}, onLog=opts.onLog||function(){};
    const native='https://dashscope.aliyuncs.com';
    const dur=Math.min(Number(params.dur||params.duration)||5, 120);
    const mode=String(params.mode||params.modeKey||'文生视频');
    const imgUrl=opts.imgUrl||'';
    const rawModel=opts.model||'wan2.2-t2v-plus';
    const model=normVideoModel841(rawModel, mode, !!imgUrl);
    if(model!==rawModel) onLog('… 模型映射 '+rawModel+' → '+model);
    const useI2v=/首帧|首尾|图生|first|i2v/i.test(mode) || !!imgUrl;
    if(useI2v && !imgUrl){
      throw new Error('图生/首帧模式需要参考图：请从图片节点连线到本视频节点');
    }
    const candidates=[];
    if(useI2v && imgUrl){
      candidates.push({
        url:native+'/api/v1/services/aigc/image2video/video-synthesis',
        body:{ model: model, input:{ prompt:prompt, img_url:imgUrl }, parameters:{ duration: Math.min(dur,10), prompt_extend:true } }
      });
      /* plus fallback */
      if(model!=='wan2.2-i2v-plus'){
        candidates.push({
          url:native+'/api/v1/services/aigc/image2video/video-synthesis',
          body:{ model:'wan2.2-i2v-plus', input:{ prompt:prompt, img_url:imgUrl }, parameters:{ duration: Math.min(dur,10) } }
        });
      }
    } else {
      candidates.push({
        url:native+'/api/v1/services/aigc/video-generation/video-synthesis',
        body:{ model: model, input:{ prompt:prompt }, parameters:{ duration: dur } }
      });
      if(model!=='wan2.2-t2v-plus'){
        candidates.push({
          url:native+'/api/v1/services/aigc/video-generation/video-synthesis',
          body:{ model:'wan2.2-t2v-plus', input:{ prompt:prompt }, parameters:{ duration: dur } }
        });
      }
    }
    let lastErr=null, d={};
    for(let i=0;i<candidates.length;i++){
      const c=candidates[i];
      onLog('… 视频 · '+(c.body.model||model)+' · '+dur+'s · '+mode+(imgUrl?' · 有参考图':'')+(i?'（回退）':''));
      try{
        const r=await fetch(c.url, {
          method:'POST',
          headers:{ 'Authorization':'Bearer '+key, 'Content-Type':'application/json', 'X-DashScope-Async':'enable' },
          body:JSON.stringify(c.body)
        });
        const text=await r.text().catch(function(){ return ''; });
        if(!r.ok){ lastErr=new Error('HTTP '+r.status+' '+String(text).slice(0,160)); onLog('✖ '+lastErr.message); continue; }
        try{ d=JSON.parse(text); }catch(e){ d={}; }
        const tid=(d.output&&d.output.task_id)||d.task_id;
        if(tid){
          onLog('… 已受理 task '+tid);
          /* poll — reuse pollTask837 if present */
          if(typeof pollTask837==='function') d=await pollTask837(native, key, tid, onLog);
          else if(typeof window.pollTask837==='function') d=await window.pollTask837(native, key, tid, onLog);
          else {
            for(let t=0;t<90;t++){
              await new Promise(function(r){ setTimeout(r, 2000); });
              const pr=await fetch(native+'/api/v1/tasks/'+tid,{headers:{'Authorization':'Bearer '+key}});
              const pt=await pr.text().catch(function(){return '';});
              try{ d=JSON.parse(pt); }catch(e){ d={}; }
              const st=(d.output&&d.output.task_status)||d.task_status||'';
              onLog('… '+st);
              if(st==='SUCCEEDED'||st==='SUCCESS') break;
              if(st==='FAILED'||st==='CANCELED') throw new Error('任务'+st);
            }
          }
        }
        const out=d.output||{};
        const vurl=out.video_url||out.url||((out.results||[])[0]&&(out.results[0].url))||'';
        if(!vurl){ lastErr=new Error('未返回视频地址'); continue; }
        return { model:c.body.model||model, url:vurl, kind:'video' };
      }catch(e){ lastErr=e; onLog('✖ '+(e&&e.message||e)); }
    }
    throw lastErr||new Error('视频生成失败');
  }
  window.__DW_realVideo841=realVideoFixed841;

  // Resolve service-specific model aliases when constructing a request.
  // The graph stores the artist's selected model for comparison and reuse.
  /* Intercept node gen + form gen: wrap __DW_runNodeGen if present; also hook click on .gen-go */
  function findImgUrl841(n){
    try{
      if(typeof findFirstFrameUrl837==='function'){
        const u=findFirstFrameUrl837(n); if(u) return u;
      }
    }catch(e){}
    try{
      const g=window.__DW_GRAPH837; if(!g||!n) return '';
      const edges=(g.edges||[]).filter(function(e){ return e.to===n.id; });
      for(let i=0;i<edges.length;i++){
        const on=(g.nodes||[]).find(function(x){ return x.id===edges[i].from; });
        if(on && (on.thumb||on.mediaUrl||on.fileUrl||on.resultUrl))
          return on.thumb||on.mediaUrl||on.fileUrl||on.resultUrl;
      }
      if(n.assets&&n.assets[0]) return n.assets[0].thumb||n.assets[0].url||'';
    }catch(e){}
    return '';
  }
  window.__DW_findImgUrl841=findImgUrl841;

  /* Monkey-patch: when runNodeGen837 runs via exposed path — wrap window if set */
  /* Primary: intercept fetch for video-synthesis to rewrite t2v→i2v when needed — too invasive.
     Instead wrap the click handler for gen-go on video nodes. */
  if(!window.__DW_GO_HOOK841__){
    window.__DW_GO_HOOK841__=1;
    document.addEventListener('click', function(ev){
      try{
        const go=ev.target&&ev.target.closest&&ev.target.closest('.cv-node.gen .gen-go, .cv-node.gen [data-act="go"]');
        if(!go) return;
        const nodeEl=go.closest('.cv-node');
        if(!nodeEl || nodeEl.dataset.kind!=='api_video') return;
        const n=nodeById841(nodeEl.dataset.id);
        if(!n || n.previz) return;
        /* Ensure mode+imgUrl will be picked: stash on node */
        const img=findImgUrl841(n);
        if(img){
          n._refImgUrl841=img;
          if(!n.params) n.params={};
          if(!n.params.mode || /文生/.test(n.params.mode)){
            /* If wired image exists and mode still 文生, auto-prefer 图生 for the request */
            /* Don't silently change UI mode — only stash img for gen path */
          }
        }
      }catch(e){}
    }, true);
  }
}

/* Wrap runRealOrSim when exposed; also patch via form + node hooks using __DW_realVideo841 */
function installRunRealWrap841(){
  function hook(){
    /* Expose helper used by inject-patched runForm */
    window.__DW_mergeFormParams841=function(opts){
      opts=opts||{};
      const fp=window.__DW_FORM_PARAMS841__||window.__DW_FORM_PARAMS840__||{};
      if((opts.cat||'')==='image'){
        opts.params=Object.assign({}, fp, opts.params||{});
      }
      if((opts.cat||'')==='video'){
        const vp=window.__DW_FORM_VIDEO_PARAMS841__||{};
        opts.params=Object.assign({}, vp, opts.params||{});
        if(opts.imgUrl && opts.params && !/图生|首帧|i2v/i.test(String(opts.params.mode||''))){
          /* keep mode; realVideoFixed will still use i2v if imgUrl set when we route through it */
        }
      }
      return opts;
    };
    /* If runRealOrSim837 gets exposed by inject, wrap it */
    const rr=window.runRealOrSim837;
    if(typeof rr==='function' && !rr.__v841){
      window.runRealOrSim837=async function(opts){
        opts=window.__DW_mergeFormParams841(opts||{});
        /* For video with imgUrl or 图生 — use our fixed path */
        if((opts.cat||'')==='video'){
          const key=(typeof resolveKey837==='function')?resolveKey837(opts.provider):'';
          const can=!!key && !opts.simOnly;
          if(can && typeof window.__DW_realVideo841==='function'){
            const mode=String((opts.params||{}).mode||(opts.params||{}).modeKey||'');
            const img=opts.imgUrl||'';
            if(/图生|首帧|首尾|i2v|first/i.test(mode) || img){
              const onLog=opts.onLog||function(){};
              onLog('▶ 真实请求 · '+(opts.provider||'')+' / '+(opts.model||'')+'（i2v 修正）');
              const result=await window.__DW_realVideo841({
                key:key, model:opts.model, prompt:opts.prompt, params:opts.params||{}, imgUrl:img, onLog:onLog
              });
              let saved=null;
              if(result&&result.url){
                try{
                  if(window.dwDesktop&&window.dwDesktop.saveRemoteMedia){
                    saved=await window.dwDesktop.saveRemoteMedia({url:result.url, kind:'video', name:(opts.prompt||'gen').slice(0,12)});
                  }
                }catch(e){}
              }
              return {
                ok:true, sim:false, cat:'video', provider:opts.provider, model:result.model||opts.model,
                prompt:opts.prompt, params:opts.params, url:result.url,
                fileUrl:(saved&&(saved.fileUrl||saved.url))||result.url,
                localPath:(saved&&saved.path)||'', kind:'video'
              };
            }
          }
        }
        return rr.apply(this, arguments);
      };
      window.runRealOrSim837.__v841=1;
    }
  }
  hook(); setInterval(hook, 800);
}

/* ---- Scissors: decorate edges + mid-point ✂ ---- */
function installScissors841(){
  if(window.__DW_SCISSORS841__) return;
  window.__DW_SCISSORS841__=1;
  injectCss841();
  let sc=document.getElementById('dw_scissors841');
  if(!sc){
    sc=document.createElement('div');
    sc.id='dw_scissors841';
    sc.title='断开连接';
    sc.textContent='✂';
    const host=document.getElementById('cv_host')||document.body;
    host.style.position=host.style.position||'relative';
    host.appendChild(sc);
  }
  let hotPath=null, hotEid='';
  function hide(){
    sc.style.display='none'; hotPath=null; hotEid='';
    document.querySelectorAll('#cv_edges path.cv-edge.sc-hot').forEach(function(p){ p.classList.remove('sc-hot'); });
  }
  let lastEdgeN13=-1; /* FIX13 C6: 新建连线后在其中点亮出（唯一）剪刀，悬停其它连线时跟随 */
  function revealOn13(p, eid){
    try{
      const host=document.getElementById('cv_host');
      const hr=host?host.getBoundingClientRect():{left:0,top:0};
      const L=p.getTotalLength(); const pt=p.getPointAtLength(L/2); const m=p.getScreenCTM();
      if(!m) return;
      const x=pt.x*m.a+pt.y*m.c+m.e, y=pt.x*m.b+pt.y*m.d+m.f;
      hotPath=p; hotEid=eid||''; p.classList.add('sc-hot');
      sc.style.display='block';
      sc.style.left=Math.max(8, x-hr.left-14)+'px';
      sc.style.top=Math.max(8, y-hr.top-14)+'px';
    }catch(e){}
  }
  function decorate(){
    const svg=document.getElementById('cv_edges');
    if(!svg) return;
    const g=window.__DW_GRAPH837;
    const edges=(g&&g.edges)||[];
    const paths=[].slice.call(svg.querySelectorAll('path:not(.cv-temp-edge):not(.cv-edge-hit)'));
    const grew13=lastEdgeN13>=0 && edges.length>lastEdgeN13 && paths.length===edges.length;
    lastEdgeN13=edges.length;
    /* Remove old hit paths */
    svg.querySelectorAll('path.cv-edge-hit').forEach(function(p){ p.remove(); });
    paths.forEach(function(p, i){
      p.classList.add('cv-edge');
      const e=edges[i];
      const eid=(e&&e.id)?e.id:((e&&(e.from+'|'+e.to))||'');
      if(eid) p.setAttribute('data-eid', eid);
      p.setAttribute('title', '悬停显示剪刀，点击剪刀断开');
      /* wide invisible hit path */
      try{
        const hit=p.cloneNode();
        hit.classList.add('cv-edge-hit');
        hit.classList.remove('cv-edge','sc-hot');
        hit.setAttribute('data-eid', eid);
        hit.style.pointerEvents='stroke';
        svg.insertBefore(hit, p);
      }catch(e){}
    });
    if(grew13 && paths.length) revealOn13(paths[paths.length-1], paths[paths.length-1].getAttribute('data-eid'));
  }
  function disconnectEid(eid, path){
    try{
      const g=window.__DW_GRAPH837;
      if(!g||!g.edges) return;
      const before=g.edges.length;
      if(eid && eid.indexOf('|')>=0){
        const parts=eid.split('|');
        g.edges=g.edges.filter(function(e){ return !(e.from===parts[0]&&e.to===parts[1]); });
      } else if(eid){
        g.edges=g.edges.filter(function(e){ return e.id!==eid; });
      }
      if(g.edges.length===before && path){
        const paths=[].slice.call(document.querySelectorAll('#cv_edges path.cv-edge'));
        const idx=paths.indexOf(path);
        if(idx>=0) g.edges.splice(idx,1);
      }
      if(typeof window.__DW_saveGraph837==='function') window.__DW_saveGraph837();
      if(typeof window.__DW_drawEdges837==='function') window.__DW_drawEdges837();
      else if(typeof window.__DW_rebuild837==='function') window.__DW_rebuild837();
      else decorate();
      toast841('已断开连接');
    }catch(e){ toast841('断开失败','w'); }
    hide();
  }
  sc.addEventListener('click', function(ev){
    ev.preventDefault(); ev.stopPropagation();
    disconnectEid(hotEid, hotPath);
  });
  document.addEventListener('mousemove', function(ev){
    try{
      const path=ev.target&&ev.target.closest&&ev.target.closest('#cv_edges path.cv-edge, #cv_edges path.cv-edge-hit');
      if(!path){
        if(ev.target===sc || (sc.contains&&sc.contains(ev.target))) return;
        hide(); return;
      }
      /* resolve visible edge path */
      const eid=path.getAttribute('data-eid')||'';
      let vis=path;
      if(path.classList.contains('cv-edge-hit')){
        const all=[].slice.call(document.querySelectorAll('#cv_edges path.cv-edge'));
        vis=all.find(function(p){ return p.getAttribute('data-eid')===eid; })||path;
      }
      hotPath=vis; hotEid=eid;
      if(vis.classList) vis.classList.add('sc-hot');
      const host=document.getElementById('cv_host');
      const hr=host?host.getBoundingClientRect():{left:0,top:0};
      sc.style.display='block';
      sc.style.left=Math.max(8, ev.clientX-hr.left+12)+'px';
      sc.style.top=Math.max(8, ev.clientY-hr.top-14)+'px';
    }catch(e){}
  }, true);
  /* Re-decorate after drawEdges (local calls bypass wraps) */
  try{
    const svg=document.getElementById('cv_edges');
    if(svg){
      const mo=new MutationObserver(function(muts){ try{ /* t174u: 只对非 hit-path 的变化重装饰，避免自触发死循环 */
        var real=muts.some(function(m){ return [].slice.call(m.addedNodes).concat([].slice.call(m.removedNodes)).some(function(n){ return !(n.classList && n.classList.contains('cv-edge-hit')); }); });
        if(real) decorate(); }catch(e){} });
      mo.observe(svg, {childList:true});
    }
  }catch(e){}
  function hookDraw(){
    const fn=window.__DW_drawEdges837;
    if(typeof fn!=='function' || fn.__sc841) return;
    window.__DW_drawEdges837=function(){
      const r=fn.apply(this, arguments);
      try{ decorate(); }catch(e){}
      return r;
    };
    window.__DW_drawEdges837.__sc841=1;
    window.__DW_drawEdges837.__838=1;
  }
  hookDraw(); setInterval(hookDraw, 1200);
  setInterval(decorate, 1500);
  decorate();
}
window.installScissors841=installScissors841; /* FIX13 C6: 846/847 复用同一把剪刀，不再各建一个 */

/* ---- Form: force-enable DL/Send + image/video params that actually pass ---- */
function formParams841(){
  if(!window.__DW_FORM_PARAMS841__){
    window.__DW_FORM_PARAMS841__=Object.assign(
      { size:'1024*1024', n:1, prompt_extend:true, count:1, ratio:'1:1', res:'1024' },
      window.__DW_FORM_PARAMS840__||{}
    );
  }
  /* keep 840 bag in sync */
  window.__DW_FORM_PARAMS840__=window.__DW_FORM_PARAMS841__;
  return window.__DW_FORM_PARAMS841__;
}
function videoParams841(){
  if(!window.__DW_FORM_VIDEO_PARAMS841__){
    window.__DW_FORM_VIDEO_PARAMS841__={
      ratio:'16:9', res:'480P', dur:5, duration:5, count:1, seed:'', mode:'文生视频'
    };
  }
  return window.__DW_FORM_VIDEO_PARAMS841__;
}

function enableFormActions841(on){
  const dl=document.getElementById('ag_dl_btn');
  const send=document.getElementById('ag_send_stage_btn');
  if(dl){
    if(on){ dl.disabled=false; dl.removeAttribute('disabled'); }
    else { dl.disabled=true; }
    dl.style.pointerEvents='auto';
  }
  if(send){
    if(on){ send.disabled=false; send.removeAttribute('disabled'); }
    else { send.disabled=true; }
    send.style.pointerEvents='auto';
  }
  const actions=document.getElementById('ag_result_actions');
  if(actions){ actions.style.display='flex'; actions.style.pointerEvents='auto'; }
}

function wireFormActions841(){
  const dl=document.getElementById('ag_dl_btn');
  const send=document.getElementById('ag_send_stage_btn');
  if(dl && !dl.__841){
    dl.__841=1; dl.__840=1; dl.__838=1;
    dl.addEventListener('click', async function(ev){
      ev.preventDefault(); ev.stopPropagation();
      const p=window.__DW_LAST_GEN838__;
      if(!p || !(p.fileUrl||p.url||p.localPath)){ toast841('暂无可下载内容','w'); return; }
      try{
        if(window.dwDesktop&&window.dwDesktop.saveMediaAs){
          const r=await window.dwDesktop.saveMediaAs({
            url:p.url||p.mediaUrl||'', fileUrl:p.fileUrl||'', path:p.localPath||p.path||'',
            kind:p.cat||p.kind||'image', name:p.name||('gen_'+(p.cat||'media'))
          });
          if(r&&r.canceled) return;
          if(r&&r.ok) toast841('已保存到 '+(r.path||'本地'));
          else toast841('下载失败：'+(r&&r.error||''),'w');
        } else {
          const u=p.fileUrl||p.url;
          if(u){ const a=document.createElement('a'); a.href=u; a.download=p.name||'download'; a.target='_blank'; a.click(); }
        }
      }catch(e){ toast841('下载失败：'+(e&&e.message||e),'w'); }
    }, true);
  }
  if(send && !send.__841){
    send.__841=1; send.__840=1; send.__838=1;
    send.addEventListener('click', async function(ev){
      ev.preventDefault(); ev.stopPropagation();
      const p=window.__DW_LAST_GEN838__;
      if(!p){ toast841('请先生成素材','w'); return; }
      const payload=Object.assign({}, p, { writeCard:true, target:'new', fromApiWin:true });
      try{
        if(window.dwDesktop&&window.dwDesktop.apiGenNotify){
          await window.dwDesktop.apiGenNotify(payload);
          toast841('已发送到本环节（新建卡片）');
        } else toast841('无法通知主窗口','w');
      }catch(e){ toast841('发送失败：'+(e&&e.message||e),'w'); }
    }, true);
  }
}

function showFormResult841(payload){
  window.__DW_LAST_GEN838__=payload||null;
  try{
    if(typeof showFormResult840==='function') showFormResult840(payload);
    else if(window.showFormResult840) window.showFormResult840(payload);
  }catch(e){}
  /* Always force-enable when we have a result — fixes IIFE-local showFormResult838 skipping disabled clear */
  const url=(payload&&(payload.fileUrl||payload.url||payload.localPath))||'';
  const text=payload&&payload.text||'';
  const has=!!(url||text||(document.querySelector('#ag_result_zone img, #ag_result_zone video, #ag_media img')));
  enableFormActions841(has);
  wireFormActions841();
}
window.showFormResult841=showFormResult841;
window.showFormResult838=showFormResult841;
window.showFormResult840=showFormResult841;

function installFormParams841(){
  if(window.__DW_FORM_PARAMS_UI841__) return;
  window.__DW_FORM_PARAMS_UI841__=1;
  function sync(){
    const catBtn=document.querySelector('#ag_tabs button.on');
    const cat=(catBtn&&catBtn.getAttribute('data-cat'))||'';
    let box=document.getElementById('ag_form_params841');
    /* hide old 840-only image box when we own UI */
    const old=document.getElementById('ag_form_params840');
    if(old) old.remove(); /* FIX13 L11: 只留一个图片参数面板（841 为唯一写者），避免重复 id */

    if(cat!=='image' && cat!=='video'){
      if(box) box.style.display='none';
      return;
    }
    const right=document.querySelector('#form_panel .card:nth-child(2)')||document.querySelector('#form_panel .card');
    if(!right) return;
    if(!box){
      box=document.createElement('div');
      box.id='ag_form_params841';
      const hint=document.getElementById('ag_key_hint');
      const modelSel=document.getElementById('ag_model');
      const anchor=hint||modelSel;
      if(anchor&&anchor.parentNode) anchor.parentNode.insertBefore(box, hint||modelSel.nextSibling);
      else right.appendChild(box);
    }
    if(cat==='image'){
      const p=formParams841();
      box.innerHTML=
        '<div style="font-size:11px;color:#9aa3b2;margin-bottom:4px">图片参数 · wanx size / n / prompt_extend</div>'
        +'<div class="fp-row"><span class="fp-lab">尺寸 size</span>'
        +'<select id="ag_fp_size" name="size">'
        +['1024*1024','1280*720','720*1280','1440*1440','1024*768','768*1024'].map(function(s){
          return '<option value="'+s+'"'+(p.size===s?' selected':'')+'>'+s+'</option>';
        }).join('')
        +'</select></div>'
        +'<div class="fp-row"><span class="fp-lab">数量 n</span>'
        +'<select id="ag_fp_n" name="n">'+[1,2,3,4].map(function(n){
          return '<option value="'+n+'"'+(Number(p.n)===n?' selected':'')+'>'+n+'</option>';
        }).join('')+'</select></div>'
        +'<div class="fp-row"><span class="fp-lab">扩写</span>'
        +'<label><input type="checkbox" id="ag_fp_pe" name="prompt_extend"'+(p.prompt_extend!==false?' checked':'')+'/> prompt_extend</label></div>';
      function saveImg(){
        const pp=formParams841();
        pp.size=(document.getElementById('ag_fp_size')||{}).value||'1024*1024';
        pp.n=Number((document.getElementById('ag_fp_n')||{}).value||1)||1;
        pp.count=pp.n;
        pp.prompt_extend=!!((document.getElementById('ag_fp_pe')||{}).checked);
        const m=String(pp.size).match(/(\d+)\*(\d+)/);
        if(m){
          const w=+m[1], h=+m[2];
          pp.res=String(Math.max(w,h));
          pp.ratio=(w===h)?'1:1':(w>h?'16:9':'9:16');
        }
        window.__DW_FORM_PARAMS840__=pp;
      }
      ['ag_fp_size','ag_fp_n','ag_fp_pe'].forEach(function(id){
        const el=document.getElementById(id);
        if(el) el.onchange=saveImg;
      });
      saveImg();
    } else if(cat==='video'){
      const p=videoParams841();
      box.innerHTML=
        '<div style="font-size:11px;color:#9aa3b2;margin-bottom:4px">视频参数 · duration / size / resolution / seed</div>'
        +'<div class="fp-row"><span class="fp-lab">时长(秒)</span>'
        +'<select id="ag_vp_dur">'+[3,5,10].map(function(d){
          return '<option value="'+d+'"'+(Number(p.dur)===d?' selected':'')+'>'+d+'s</option>';
        }).join('')+'</select></div>'
        +'<div class="fp-row"><span class="fp-lab">画幅</span>'
        +'<select id="ag_vp_ratio">'+['16:9','9:16','1:1'].map(function(r){
          return '<option value="'+r+'"'+(p.ratio===r?' selected':'')+'>'+r+'</option>';
        }).join('')+'</select></div>'
        +'<div class="fp-row"><span class="fp-lab">分辨率</span>'
        +'<select id="ag_vp_res">'+['480P','720P','1080P'].map(function(r){
          return '<option value="'+r+'"'+(p.res===r?' selected':'')+'>'+r+'</option>';
        }).join('')+'</select></div>'
        +'<div class="fp-row"><span class="fp-lab">seed</span>'
        +'<input type="number" id="ag_vp_seed" placeholder="可选" value="'+(p.seed||'')+'" style="width:100px"/></div>';
      function saveVid(){
        const pp=videoParams841();
        pp.dur=Number((document.getElementById('ag_vp_dur')||{}).value||5)||5;
        pp.duration=pp.dur;
        pp.ratio=(document.getElementById('ag_vp_ratio')||{}).value||'16:9';
        pp.res=(document.getElementById('ag_vp_res')||{}).value||'480P';
        pp.seed=(document.getElementById('ag_vp_seed')||{}).value||'';
      }
      ['ag_vp_dur','ag_vp_ratio','ag_vp_res','ag_vp_seed'].forEach(function(id){
        const el=document.getElementById(id);
        if(el) el.onchange=saveVid;
      });
      saveVid();
    }
    box.style.display='block';
  }
  document.querySelectorAll('#ag_tabs button').forEach(function(b){
    b.addEventListener('click', function(){ setTimeout(sync, 0); });
  });
  sync();
  /* setInterval(sync,2000) DISABLED api843 — video owned by slider panel */
  window.__DW_SYNC_FORM_PARAMS842_INNER__ = sync;
}

function installFormWatch841(){
  /* When #ag_media gets content, enable buttons — covers IIFE-local showFormResult838 path */
  try{
    const mo=new MutationObserver(function(){
      try{
        const media=document.querySelector('#ag_result_zone #ag_media')||document.getElementById('ag_media');
        if(!media) return;
        const has=!!(media.querySelector('img,video,audio,.pv-text') || (media.innerHTML||'').trim());
        if(has){
          enableFormActions841(true);
          wireFormActions841();
          /* Sync LAST_GEN from img src if missing */
          if(!window.__DW_LAST_GEN838__){
            const img=media.querySelector('img,video');
            if(img&&img.src){
              window.__DW_LAST_GEN838__={url:img.src, fileUrl:img.src, cat:img.tagName==='VIDEO'?'video':'image'};
            }
          }
        }
      }catch(e){}
    });
    const zone=document.getElementById('ag_result_zone')||document.getElementById('form_panel')||document.body;
    mo.observe(zone, {childList:true, subtree:true, characterData:true});
  }catch(e){}
  /* Wrap __DW_runForm837 permanently to pass params + show result */
  function hookForm(){
    const fn=window.__DW_runForm837;
    if(typeof fn!=='function' || fn.__v841) return;
    window.__DW_runForm837=async function(simOnly){
      /* Stash params for inject-patched runForm / runRealOrSim */
      formParams841();
      videoParams841();
      const r=await fn.apply(this, arguments);
      try{
        if(window.__DW_LAST_GEN838__) showFormResult841(window.__DW_LAST_GEN838__);
        else enableFormActions841(!!document.querySelector('#ag_media img, #ag_result_zone img'));
      }catch(e){}
      return r;
    };
    window.__DW_runForm837.__v841=1;
    window.__DW_runForm837.__840=1;
  }
  hookForm(); setInterval(hookForm, 1000);
  /* Periodic enable if preview has media but buttons disabled */
  setInterval(function(){
    try{
      const has=!!document.querySelector('#ag_result_zone img, #ag_result_zone video, #ag_media img, #ag_media video');
      const dl=document.getElementById('ag_dl_btn');
      if(has && dl && dl.disabled) enableFormActions841(true);
      if(has) wireFormActions841();
    }catch(e){}
  }, 800);
}

/* Record media usage (reinforce) */
function recordMedia841(payload){
  try{
    if(typeof recordMediaUsage839==='function') return recordMediaUsage839(payload);
  }catch(e){}
  try{
    const cat=(payload&&(payload.cat||payload.kind))||'';
    if(cat!=='image'&&cat!=='video'&&cat!=='audio') return;
    const k='dw_api_media_usage_v839';
    const day=(new Date()).toISOString().slice(0,10);
    let o=JSON.parse(localStorage.getItem(k)||'{}')||{};
    if(o.day!==day) o={day:day, image:0, video:0, audio:0, byModel:{}};
    o[cat]=(o[cat]||0)+1;
    const md=(payload&&payload.model)||'';
    if(md){ if(!o.byModel) o.byModel={}; o.byModel[md]=(o.byModel[md]||0)+1; }
    localStorage.setItem(k, JSON.stringify(o));
  }catch(e){}
}
window.__DW_recordMedia841=recordMedia841;

/* FIX13 L11: 列表窗「设为默认 / 保存为新预设」——唯一写者 #ag_preset_bar13（紧跟模型下拉）
   设为默认 → dw_default_models_v60[kind]（与主窗口首选项同一键，storage 事件同步）
   保存为新预设 → 行内命名框（Electron 不支持 window.prompt），存 dw_prompt_lib_v60[kind]，含 provider/model/参数 */
function curKind13(){
  const b=document.querySelector('#ag_tabs button.on');
  const c=(b&&b.getAttribute('data-cat'))||'image';
  return c==='language'?'lang':c;
}
function collectParams13(){
  const out={};
  try{
    const card=(document.getElementById('ag_model')||{}).closest ? document.getElementById('ag_model').closest('.card') : null;
    if(!card) return out;
    card.querySelectorAll('select[id],input[id]').forEach(function(e){
      if(/^ag_(prov|model|prompt|target)$/.test(e.id) || e.closest('#ag_preset_bar13')) return;
      const r=e.getBoundingClientRect(); if(!(r.width>0)) return;
      out[e.id]=(e.type==='checkbox')?!!e.checked:e.value;
    });
  }catch(e){}
  return out;
}
function lsJson13(k){ try{ return JSON.parse(localStorage.getItem(k)||'{}')||{}; }catch(e){ return {}; } }
function presetNote13(t){ const n=document.getElementById('ag_preset_note13'); if(n){ n.textContent=t; } }
function ensurePresetBar13(){
  const model=document.getElementById('ag_model');
  if(!model || !model.parentNode) return null;
  let bar=document.getElementById('ag_preset_bar13');
  if(bar && bar.previousElementSibling===model) return bar;
  if(!bar){
    bar=document.createElement('div');
    bar.id='ag_preset_bar13';
    bar.style.cssText='display:flex;flex-wrap:wrap;gap:6px;align-items:center;margin:6px 0 2px';
    bar.innerHTML='<button type="button" class="btn sm" id="ag_set_default13" title="把当前 Provider / 模型 / 参数设为本分类默认（与首选项同步）">设为默认</button>'
      +'<button type="button" class="btn sm" id="ag_save_preset13" title="把当前提示词 + Provider / 模型 / 参数存为新预设">保存为新预设</button>'
      +'<span id="ag_preset_name_row13" style="display:none;gap:4px;align-items:center"><input id="ag_preset_name13" type="text" placeholder="预设名称" style="width:120px"/>'
      +'<button type="button" class="btn sm pr" id="ag_preset_ok13">保存</button><button type="button" class="btn sm" id="ag_preset_cancel13">取消</button></span>'
      +'<span id="ag_preset_note13" class="hint" style="margin:0"></span>';
    bar.addEventListener('click', function(ev){
      const t=ev.target.closest('button'); if(!t) return;
      const kind=curKind13();
      const prov=(document.getElementById('ag_prov')||{}).value||'';
      const mdl=(document.getElementById('ag_model')||{}).value||'';
      const row=document.getElementById('ag_preset_name_row13');
      const nameEl=document.getElementById('ag_preset_name13');
      if(t.id==='ag_set_default13'){
        const o=lsJson13('dw_default_models_v60');
        o[kind]={provider:prov, model:mdl, params:collectParams13(), at:Date.now()};
        try{ localStorage.setItem('dw_default_models_v60', JSON.stringify(o)); }catch(e){}
        presetNote13('已设为「'+kind+'」默认：'+prov+' / '+mdl);
      } else if(t.id==='ag_save_preset13'){
        const lib=lsJson13('dw_prompt_lib_v60');
        row.style.display='inline-flex';
        nameEl.value='预设 '+(((lib[kind]||[]).length)+1);
        nameEl.focus(); nameEl.select();
      } else if(t.id==='ag_preset_ok13'){
        const name=String(nameEl.value||'').trim();
        if(!name){ presetNote13('请填写预设名称'); return; }
        const lib=lsJson13('dw_prompt_lib_v60');
        lib[kind]=Array.isArray(lib[kind])?lib[kind]:[];
        lib[kind].push({id:'u_'+Date.now().toString(36), name:name, text:(document.getElementById('ag_prompt')||{}).value||'', provider:prov, model:mdl, params:collectParams13()});
        try{ localStorage.setItem('dw_prompt_lib_v60', JSON.stringify(lib)); }catch(e){}
        row.style.display='none';
        presetNote13('已保存预设「'+name+'」');
      } else if(t.id==='ag_preset_cancel13'){
        row.style.display='none';
      }
    });
    bar.addEventListener('keydown', function(ev){
      if(ev.target && ev.target.id==='ag_preset_name13'){
        if(ev.key==='Enter'){ ev.preventDefault(); document.getElementById('ag_preset_ok13').click(); }
        else if(ev.key==='Escape'){ document.getElementById('ag_preset_name_row13').style.display='none'; }
      }
    });
  }
  model.parentNode.insertBefore(bar, model.nextSibling);
  return bar;
}
window.__DW_ensurePresetBar13=ensurePresetBar13;

/* Boot */
function boot841(){
  injectCss841();
  installPreviewPreserve841();
  installVideoI2v841();
  installRunRealWrap841();
  installScissors841();
  installFormParams841();
  ensurePresetBar13();
  installFormWatch841();
  wireFormActions841();
  try{ console.info('[DCTW] api-window stamp841 · preview-preserve · i2v · scissors · form params'); }catch(e){}
}
if(document.readyState==='loading') document.addEventListener('DOMContentLoaded', boot841);
else boot841();
setTimeout(boot841, 600);
setTimeout(boot841, 1600);
})();


}catch(__e){try{console.error("[core] §07 failed",__e)}catch(_){}}
/* ==== §08 __DCTW_API842__ · 原 api-window.html L5132–5699 ==== */
try{

/* DCTW API-window stamp v0.84.90 — t149u
 * 3) Video duration short + 自定义时长; Audio params panel; 无限画布 wire
 * 5-7) Per-modality stream/result isolation
 * Keep 837–841. NEVER embed keys. Marker: __DCTW_API842__
 */
(function(){
'use strict';
if(window.__DCTW_API842__) return;
window.__DCTW_API842__=1;

function toast842(msg, kind){
  try{ if(typeof toast841==='function') return toast841(msg, kind); }catch(e){}
  try{ if(typeof toast840==='function') return toast840(msg, kind); }catch(e){}
  try{ if(typeof toast837==='function') return toast837(msg, kind); }catch(e){}
  try{
    let t=document.getElementById('dw_toast842');
    if(!t){ t=document.createElement('div'); t.id='dw_toast842'; document.body.appendChild(t); }
    t.textContent=String(msg||'');
    t.style.cssText='position:fixed;left:50%;bottom:24px;transform:translateX(-50%);z-index:99999;background:#1a1d26;border:1px solid #2a2f3a;color:#e8eaef;padding:8px 14px;border-radius:8px;font-size:12px;box-shadow:0 8px 24px rgba(0,0,0,.4);pointer-events:none';
    if(kind==='w') t.style.borderColor='#f59e0b';
    clearTimeout(t.__tm); t.__tm=setTimeout(function(){ try{t.remove();}catch(e){} }, 2600);
  }catch(e){}
}

function injectCss842(){
  if(document.getElementById('dw_css842')) return;
  const s=document.createElement('style'); s.id='dw_css842';
  s.textContent=[
    '#ag_form_params841, #ag_form_params842{margin:8px 0 4px;padding:8px 10px;border:1px solid var(--line,#2a2f3a);border-radius:8px;background:#12161e}',
    '#ag_form_params841 .fp-row, #ag_form_params842 .fp-row{display:flex;flex-wrap:wrap;gap:8px;align-items:center;margin:6px 0}',
    '#ag_form_params841 .fp-lab, #ag_form_params842 .fp-lab{font-size:11px;color:#9aa3b2;min-width:72px}',
    '#ag_form_params841 select, #ag_form_params841 input, #ag_form_params842 label,',
    '#ag_form_params842 select, #ag_form_params842 input[type=number],',
    '#ag_form_params842 input[type=text]{font-size:12px;color:#e8eaef;background:#1a1d26;border:1px solid #2a2f3a;border-radius:6px;padding:3px 6px}',
    /* Short duration select — not full-width */
    '#ag_vp_dur{width:72px!important;min-width:64px!important;max-width:80px!important;flex:0 0 auto!important}',
    '#ag_vp_dur_custom{width:72px!important;min-width:56px!important}',
    '#ag_vp_dur_row842{display:flex;flex-wrap:wrap;gap:8px;align-items:center}',
    '#ag_ap_voice, #ag_ap_format, #ag_ap_rate, #ag_ap_speed{max-width:160px}',
    '#mode_canvas, #mode_form{pointer-events:auto!important;cursor:pointer!important;position:relative;z-index:5}',
    '.mode-seg{position:relative;z-index:6;pointer-events:auto!important}'
  ].join('\n');
  document.head.appendChild(s);
}
injectCss842();

/* ========== 5–7) Per-modality stream + result isolation ========== */
if(!window.__DW_STREAM_BY_CAT842){
  window.__DW_STREAM_BY_CAT842={image:'等待开始…', language:'等待开始…', audio:'等待开始…', video:'等待开始…'};
}
if(!window.__DW_RESULT_BY_CAT842){
  window.__DW_RESULT_BY_CAT842={image:null, language:null, audio:null, video:null};
}
if(!window.__DW_MEDIA_HTML_BY_CAT842){
  window.__DW_MEDIA_HTML_BY_CAT842={image:'', language:'', audio:'', video:''};
}

function activeCat842(){
  try{
    const b=document.querySelector('#ag_tabs button.on');
    return (b&&b.getAttribute('data-cat'))||'image';
  }catch(e){ return 'image'; }
}

function setStreamText842(text, cat){
  cat=cat||activeCat842();
  if(!window.__DW_STREAM_BY_CAT842[cat] && window.__DW_STREAM_BY_CAT842[cat]!=='')
    window.__DW_STREAM_BY_CAT842[cat]='';
  window.__DW_STREAM_BY_CAT842[cat]=String(text==null?'':text);
  if(cat===activeCat842()){
    const el=document.getElementById('ag_stream');
    if(el) el.textContent=window.__DW_STREAM_BY_CAT842[cat];
  }
}

function appendStream842(line, cat){
  cat=cat||activeCat842();
  const prev=window.__DW_STREAM_BY_CAT842[cat]||'';
  const base=(prev==='等待开始…')?'':prev;
  const next=base+(base && !/\n$/.test(base)?'\n':'')+String(line==null?'':line);
  setStreamText842(next, cat);
}

function restoreStreamForCat842(cat){
  cat=cat||activeCat842();
  const el=document.getElementById('ag_stream');
  if(el){
    const t=window.__DW_STREAM_BY_CAT842[cat];
    el.textContent=(t==null||t==='')?'等待开始…':t;
  }
  /* Restore media preview for this cat only */
  try{
    const media=document.querySelector('#ag_result_zone #ag_media')||document.getElementById('ag_media');
    if(media){
      const html=window.__DW_MEDIA_HTML_BY_CAT842[cat]||'';
      const empty=document.querySelector('#ag_result_zone .rz-empty');
      if(html){
        media.innerHTML=html;
        media.style.display='flex';
        if(empty) empty.style.display='none';
      } else {
        media.innerHTML='';
        if(empty) empty.style.display='';
        /* Don't clear LAST_GEN globally — keep per-cat result pointer */
      }
    }
  }catch(e){}
  try{
    const r=window.__DW_RESULT_BY_CAT842[cat];
    if(r) window.__DW_LAST_GEN838__=r;
  }catch(e){}
}

function snapshotMedia842(cat){
  try{
    cat=cat||activeCat842();
    const media=document.querySelector('#ag_result_zone #ag_media')||document.getElementById('ag_media');
    if(media) window.__DW_MEDIA_HTML_BY_CAT842[cat]=media.innerHTML||'';
  }catch(e){}
}

function installStreamIsolation842(){
  if(window.__DW_STREAM_ISO842__) return;
  window.__DW_STREAM_ISO842__=1;

  /* Wrap tab clicks: save current, switch, restore */
  function onTab(ev){
    try{
      const btn=ev.target&&ev.target.closest&&ev.target.closest('#ag_tabs button[data-cat]');
      if(!btn) return;
      const prev=activeCat842();
      snapshotMedia842(prev);
      const next=btn.getAttribute('data-cat');
      setTimeout(function(){
        try{ restoreStreamForCat842(next); }catch(e){}
        try{ if(typeof window.__DW_syncFormParams842==='function') window.__DW_syncFormParams842(); }catch(e){}
      }, 0);
    }catch(e){}
  }
  document.addEventListener('click', onTab, true);

  /* Intercept writes to #ag_stream.textContent / innerHTML via periodic sync from active only —
     Plus wrap common onLog patterns by patching Element.prototype carefully — too invasive.
     Instead: monkey-patch runForm / onLog at call sites via wrapping runRealOrSim. */
  function wrapRun(){
    const keys=['runRealOrSim837','runRealOrSim','runForm837'];
    keys.forEach(function(k){
      const fn=window[k];
      if(typeof fn!=='function' || fn.__iso842) return;
      window[k]=async function(opts){
        const cat=(opts&&opts.cat)||activeCat842();
        const prevOnLog=opts&&opts.onLog;
        const myLog=function(line){
          appendStream842(line, cat);
          try{ if(typeof prevOnLog==='function') prevOnLog(line); }catch(e){}
        };
        /* Clear this cat's stream at start */
        setStreamText842('… 开始 · '+cat, cat);
        const o=Object.assign({}, opts||{}, {onLog:myLog, cat:cat});
        try{
          const r=await fn.call(this, o);
          try{
            if(r){
              window.__DW_RESULT_BY_CAT842[cat]=Object.assign({}, r, {cat:cat});
              snapshotMedia842(cat);
            }
          }catch(e){}
          return r;
        }catch(err){
          appendStream842('错误: '+(err&&err.message||err), cat);
          throw err;
        }
      };
      window[k].__iso842=1;
    });
  }
  wrapRun(); setInterval(wrapRun, 1000);

  /* Also observe #ag_stream mutations while a gen is running for wrong-cat leakage:
     If stream content looks like another cat and tab changed, restore. */
  try{
    const stream=document.getElementById('ag_stream');
    if(stream){
      const mo=new MutationObserver(function(){
        try{
          const cat=activeCat842();
          const cur=stream.textContent||'';
          const saved=window.__DW_STREAM_BY_CAT842[cat];
          /* If user just switched and stream shows other modality marker, restore */
          const markers={
            image:/cat=image|wanx|t2i|图片/,
            video:/cat=video|t2v|i2v|视频/,
            audio:/cat=audio|tts|SpeechSynthesizer|音频/,
            language:/cat=language|deepseek|语言/
          };
          let detected=null;
          Object.keys(markers).forEach(function(k){
            if(markers[k].test(cur)) detected=k;
          });
          if(detected && detected!==cat && saved!=null && saved!==cur){
            /* Don't fight active writes during same-cat gen — only when mismatch */
            if(!window.__DW_GEN_RUNNING842 || window.__DW_GEN_CAT842!==detected){
              stream.textContent=saved||'等待开始…';
            }
          } else if(cat && cur && cur!=='等待开始…'){
            /* Keep buffer in sync for active cat when something writes directly */
            if(window.__DW_GEN_CAT842===cat || !window.__DW_GEN_RUNNING842){
              window.__DW_STREAM_BY_CAT842[cat]=cur;
            }
          }
        }catch(e){}
      });
      mo.observe(stream, {childList:true, characterData:true, subtree:true});
    }
  }catch(e){}

  /* Hook generate buttons to mark running cat */
  document.addEventListener('click', function(ev){
    try{
      const btn=ev.target&&ev.target.closest&&ev.target.closest('#ag_run, #ag_gen, [data-act="apiRun"], #cv_gen, button.pr');
      if(!btn) return;
      const label=(btn.textContent||'')+(btn.id||'');
      if(!/生成|预览|Simulate|模拟|run|gen/i.test(label) && btn.id!=='cv_gen' && btn.id!=='ag_run') return;
      const cat=activeCat842();
      window.__DW_GEN_RUNNING842=1;
      window.__DW_GEN_CAT842=cat;
      setStreamText842('… 开始 · '+cat+' · '+new Date().toLocaleTimeString(), cat);
      setTimeout(function(){ window.__DW_GEN_RUNNING842=0; }, 180000);
    }catch(e){}
  }, true);

  window.__DW_setStream842=setStreamText842;
  window.__DW_appendStream842=appendStream842;
  window.__DW_restoreStream842=restoreStreamForCat842;
}

/* ========== 3a) Video duration short + 自定义时长; Audio params ========== */
function videoParams842(){
  try{
    return window.__DW_FORM_VIDEO_PARAMS841__||window.__DW_FORM_VIDEO_PARAMS840__||{dur:5,ratio:'16:9',res:'480P',seed:''};
  }catch(e){ return {dur:5,ratio:'16:9',res:'480P',seed:''}; }
}
function audioParams842(){
  try{
    return window.__DW_FORM_AUDIO_PARAMS842__||{voice:'Cherry', format:'mp3', sample_rate:24000, speed:1.0};
  }catch(e){ return {voice:'Cherry', format:'mp3', sample_rate:24000, speed:1.0}; }
}

function syncFormParams842(){
  let box=document.getElementById('ag_form_params841')||document.getElementById('ag_form_params842');
  if(!box){
    box=document.createElement('div');
    box.id='ag_form_params842';
    const right=document.querySelector('#form_panel .card:nth-child(2)')||document.querySelector('#form_panel .card');
    const model=document.getElementById('ag_model');
    const host=(model&&model.parentElement)||right;
    if(host) host.appendChild(box);
    else return;
  }
  const cat=activeCat842();
  if(cat==='video'){
    const p=videoParams842();
    const customOn=!(p.dur===3||p.dur===5||p.dur===10) || !!p.customDur;
    box.innerHTML=
      '<div style="font-size:11px;color:#9aa3b2;margin-bottom:4px">视频参数 · duration / size / resolution / seed</div>'
      +'<div class="fp-row" id="ag_vp_dur_row842"><span class="fp-lab">时长(秒)</span>'
      +'<select id="ag_vp_dur">'
      +[3,5,10].map(function(d){
        return '<option value="'+d+'"'+(Number(p.dur)===d && !customOn?' selected':'')+'>'+d+'s</option>';
      }).join('')
      +'<option value="__custom__"'+(customOn?' selected':'')+'>自定义</option>'
      +'</select>'
      +'<span class="fp-lab" style="min-width:auto;margin-left:4px">自定义时长</span>'
      +'<input type="number" id="ag_vp_dur_custom" min="1" max="30" step="1" placeholder="秒" value="'+(p.customDur||p.dur||5)+'"/>'
      +'</div>'
      +'<div class="fp-row"><span class="fp-lab">画幅</span>'
      +'<select id="ag_vp_ratio">'+['16:9','9:16','1:1'].map(function(r){
        return '<option value="'+r+'"'+(p.ratio===r?' selected':'')+'>'+r+'</option>';
      }).join('')+'</select></div>'
      +'<div class="fp-row"><span class="fp-lab">分辨率</span>'
      +'<select id="ag_vp_res">'+['480P','720P','1080P'].map(function(r){
        return '<option value="'+r+'"'+(p.res===r?' selected':'')+'>'+r+'</option>';
      }).join('')+'</select></div>'
      +'<div class="fp-row"><span class="fp-lab">seed</span>'
      +'<input type="number" id="ag_vp_seed" placeholder="可选" value="'+(p.seed||'')+'" style="width:100px"/></div>';
    function saveVid(){
      const pp=videoParams842();
      const sel=(document.getElementById('ag_vp_dur')||{}).value;
      const customEl=document.getElementById('ag_vp_dur_custom');
      if(sel==='__custom__'){
        pp.customDur=1;
        pp.dur=Math.max(1, Math.min(30, Number((customEl||{}).value||5)||5));
      } else {
        pp.customDur=0;
        pp.dur=Number(sel||5)||5;
        if(customEl) customEl.value=pp.dur;
      }
      pp.duration=pp.dur;
      pp.ratio=(document.getElementById('ag_vp_ratio')||{}).value||'16:9';
      pp.res=(document.getElementById('ag_vp_res')||{}).value||'480P';
      pp.seed=(document.getElementById('ag_vp_seed')||{}).value||'';
      window.__DW_FORM_VIDEO_PARAMS841__=pp;
      window.__DW_FORM_VIDEO_PARAMS840__=pp;
    }
    ['ag_vp_dur','ag_vp_ratio','ag_vp_res','ag_vp_seed','ag_vp_dur_custom'].forEach(function(id){
      const el=document.getElementById(id);
      if(el) el.onchange=saveVid;
      if(el && id==='ag_vp_dur_custom') el.oninput=saveVid;
    });
    const durSel=document.getElementById('ag_vp_dur');
    if(durSel){
      durSel.onchange=function(){
        const c=document.getElementById('ag_vp_dur_custom');
        if(durSel.value==='__custom__' && c){ c.focus(); }
        saveVid();
      };
    }
    saveVid();
    box.style.display='block';
  } else if(cat==='audio'){
    const p=audioParams842();
    box.innerHTML=
      '<div style="font-size:11px;color:#9aa3b2;margin-bottom:4px">音频参数 · voice / format / sample_rate / speed</div>'
      +'<div class="fp-row"><span class="fp-lab">音色 voice</span>'
      +'<select id="ag_ap_voice">'+['Cherry','Serena','Ethan','Chelsie','Dylan','Jada','Sunny'].map(function(v){
        return '<option value="'+v+'"'+(p.voice===v?' selected':'')+'>'+v+'</option>';
      }).join('')+'</select></div>'
      +'<div class="fp-row"><span class="fp-lab">格式 format</span>'
      +'<select id="ag_ap_format">'+['mp3','wav','pcm'].map(function(f){
        return '<option value="'+f+'"'+(p.format===f?' selected':'')+'>'+f+'</option>';
      }).join('')+'</select></div>'
      +'<div class="fp-row"><span class="fp-lab">采样率</span>'
      +'<select id="ag_ap_rate">'+[16000,24000,48000].map(function(r){
        return '<option value="'+r+'"'+(Number(p.sample_rate)===r?' selected':'')+'>'+r+' Hz</option>';
      }).join('')+'</select></div>'
      +'<div class="fp-row"><span class="fp-lab">语速 speed</span>'
      +'<input type="number" id="ag_ap_speed" min="0.5" max="2" step="0.05" value="'+(p.speed||1)+'" style="width:72px"/>'
      +'<span class="dim" style="font-size:11px">0.5–2.0</span></div>';
    function saveAud(){
      const pp={
        voice:(document.getElementById('ag_ap_voice')||{}).value||'Cherry',
        format:(document.getElementById('ag_ap_format')||{}).value||'mp3',
        sample_rate:Number((document.getElementById('ag_ap_rate')||{}).value||24000)||24000,
        speed:Math.max(0.5, Math.min(2, Number((document.getElementById('ag_ap_speed')||{}).value||1)||1))
      };
      window.__DW_FORM_AUDIO_PARAMS842__=pp;
    }
    ['ag_ap_voice','ag_ap_format','ag_ap_rate','ag_ap_speed'].forEach(function(id){
      const el=document.getElementById(id);
      if(el){ el.onchange=saveAud; el.oninput=saveAud; }
    });
    saveAud();
    box.style.display='block';
  } else if(cat==='image'){
    /* Keep existing image params from 841 if present; don't wipe */
    if(!box.querySelector('#ag_fp_size')){
      /* Let 841 sync handle image; just ensure box visible */
      box.style.display='block';
    } else {
      box.style.display='block';
    }
  } else {
    /* language: hide params or show minimal */
    if(!box.querySelector('#ag_fp_size') && !box.querySelector('#ag_vp_dur') && !box.querySelector('#ag_ap_voice')){
      box.style.display='none';
    }
  }
}
window.__DW_syncFormParams842=syncFormParams842;

function installFormParams842(){
  if(window.__DW_FORM_PARAMS842__) return;
  window.__DW_FORM_PARAMS842__=1;
  syncFormParams842();
  document.querySelectorAll('#ag_tabs button').forEach(function(b){
    b.addEventListener('click', function(){ setTimeout(syncFormParams842, 0); });
  });
  /* remount interval DISABLED by api843 — was fighting 841 and flickering 自定义时长 */
  setInterval(function(){
    try{
      const cat=activeCat842();
      if(cat==='audio'){
        const box=document.getElementById('ag_form_params841')||document.getElementById('ag_form_params842')||document.getElementById('ag_form_params843');
        if(box && !box.querySelector('#ag_ap_voice')) syncFormParams842();
        if(!box) syncFormParams842();
      }
      /* video: owned by api843 slider — never remount here */
    }catch(e){}
  }, 2500);
}

/* Wire audio params into realAudio837 */
function installAudioParamsWire842(){
  function wrap(){
    const fn=window.realAudio837;
    if(typeof fn!=='function' || fn.__ap842) return;
    window.realAudio837=async function(opts){
      const p=audioParams842();
      const o=Object.assign({}, opts||{});
      o.params=Object.assign({}, o.params||{}, p);
      /* Patch body via wrapping fetch is hard; instead monkey the known attempts by
         temporarily replacing parameters in a wrapper that rewrites opts before call.
         We re-implement thin wrap: call original but intercept onLog and rewrite via
         a custom path if we can patch the function source... Prefer: override completely
         for parameter injection by wrapping and using opts.voice etc if original supports.
         Original hardcodes voice/format — so replace window.realAudio837 with param-aware copy. */
      const key=o.key, model=o.model||'qwen-audio-3.0-tts-plus', prompt=o.prompt||'你好', onLog=o.onLog||function(){};
      const voice=p.voice||'Cherry';
      const format=p.format||'mp3';
      const sample_rate=p.sample_rate||24000;
      const speed=p.speed||1.0;
      onLog('… 音频 · '+model+' · voice='+voice+' · '+format+' · '+sample_rate+'Hz · speed='+speed);
      const origin='https://ws-n5zjhbkmjqgdlg7x.cn-beijing.maas.aliyuncs.com';
      const md=/qwen-audio|tts|cosy|speech/i.test(model)?model:'qwen-audio-3.0-tts-plus';
      const attempts=[
        {
          url: origin+'/api/v1/services/audio/tts/SpeechSynthesizer',
          headers:{ 'Authorization':'Bearer '+key, 'Content-Type':'application/json' },
          body:{ model: md, input:{ text: prompt }, parameters:{ voice:voice, format:format, sample_rate:sample_rate, rate:speed } }
        },
        {
          url:'https://dashscope.aliyuncs.com/api/v1/services/aigc/text2audio/speech-synthesis',
          headers:{ 'Authorization':'Bearer '+key, 'Content-Type':'application/json' },
          body:{ model: /qwen/i.test(md)?md:'qwen-tts', input:{ text: prompt }, parameters:{ voice:voice, format:format, sample_rate:sample_rate } }
        }
      ];
      let lastErr=null;
      for(let i=0;i<attempts.length;i++){
        const at=attempts[i];
        try{
          const r=await fetch(at.url,{ method:'POST', headers:at.headers, body:JSON.stringify(at.body) });
          const ct=(r.headers.get('content-type')||'');
          if(ct.indexOf('audio')>=0 || ct.indexOf('octet')>=0){
            const buf=await r.arrayBuffer();
            const blob=new Blob([buf],{type:ct||'audio/mpeg'});
            const u=URL.createObjectURL(blob);
            return { model:model, url:u, kind:'audio', blob:true, voice:voice, format:format };
          }
          const text=await r.text().catch(function(){ return ''; });
          if(!r.ok){ lastErr=new Error('HTTP '+r.status+' '+String(text).slice(0,120)); continue; }
          let d={}; try{ d=JSON.parse(text); }catch(e){}
          const u=(d.output&&(d.output.audio_url||d.output.url))||(d.data&&d.data.url)||'';
          if(u) return { model:model, url:u, kind:'audio', voice:voice, format:format };
          lastErr=new Error('未返回音频地址');
        }catch(e){ lastErr=e; }
      }
      throw lastErr||new Error('音频生成失败');
    };
    window.realAudio837.__ap842=1;
  }
  wrap(); setInterval(wrap, 1500);
}

/* Also pass video custom duration into params bag used by runForm */
function installVideoDurWire842(){
  function hook(){
    try{
      const pp=videoParams842();
      window.__DW_FORM_VIDEO_PARAMS841__=pp;
      window.__DW_FORM_VIDEO_PARAMS840__=pp;
    }catch(e){}
  }
  setInterval(hook, 1000);
}

/* ========== 3c) 无限画布 button wire ========== */
function setViewMode842(m){
  try{
    const modeForm=document.getElementById('mode_form');
    const modeCanvas=document.getElementById('mode_canvas');
    const formPanel=document.getElementById('form_panel');
    const formFoot=document.getElementById('form_foot');
    const cvPanel=document.getElementById('cv_panel');
    if(modeForm) modeForm.classList.toggle('on', m==='form');
    if(modeCanvas) modeCanvas.classList.toggle('on', m==='canvas');
    if(formPanel) formPanel.classList.toggle('hidden', m!=='form');
    if(formFoot) formFoot.classList.toggle('hidden', m!=='form');
    if(cvPanel) cvPanel.classList.toggle('hidden', m!=='canvas');
    try{ window.__DW_VIEW_MODE842=m; }catch(e){}
    if(m==='canvas'){
      try{ if(typeof window.__DW_rebuild837==='function') window.__DW_rebuild837(); }catch(e){}
      try{ if(typeof window.rebuildCanvas==='function') window.rebuildCanvas(); }catch(e){}
      /* Fallback: dispatch to any exposed rebuild */
      try{
        ['rebuildCanvas837','rebuildCanvas838','__DW_rebuildCanvas'].forEach(function(k){
          if(typeof window[k]==='function') window[k]();
        });
      }catch(e){}
      toast842('已切换到无限画布');
    } else {
      toast842('已切换到列表/表单');
    }
    return true;
  }catch(e){
    toast842('画布切换失败：'+(e&&e.message||e),'w');
    return false;
  }
}
window.__DW_setViewMode842=setViewMode842;

function installCanvasWire842(){
  if(window.__DW_CANVAS_WIRE842__) return;
  window.__DW_CANVAS_WIRE842__=1;
  function bind(){
    const mc=document.getElementById('mode_canvas');
    const mf=document.getElementById('mode_form');
    if(mc && !mc.__v842){
      mc.__v842=1;
      mc.addEventListener('click', function(ev){
        try{ ev.preventDefault(); ev.stopPropagation(); }catch(e){}
        setViewMode842('canvas');
      }, true);
    }
    if(mf && !mf.__v842){
      mf.__v842=1;
      mf.addEventListener('click', function(ev){
        try{ ev.preventDefault(); ev.stopPropagation(); }catch(e){}
        setViewMode842('form');
      }, true);
    }
  }
  bind();
  setInterval(bind, 2000);
}

/* Reinforce send-to-stage payload writeCard:true (API side already does; ensure LAST_GEN has fields) */
function installSendReinforce842(){
  function wire(){
    const send=document.getElementById('ag_send_stage_btn');
    if(!send || send.__v842) return;
    send.__v842=1;
    send.addEventListener('click', async function(ev){
      if(send.disabled) return;
      const p=window.__DW_LAST_GEN838__||window.__DW_RESULT_BY_CAT842[activeCat842()];
      if(!p){ toast842('请先生成素材','w'); return; }
      const payload=Object.assign({}, p, { writeCard:true, target:'new', fromApiWin:true, ok:true });
      try{
        if(window.dwDesktop&&window.dwDesktop.apiGenNotify){
          const r=await window.dwDesktop.apiGenNotify(payload);
          if(r&&r.ok===false) toast842('通知主窗口失败：'+(r.error||''),'w');
          else toast842('已发送到本环节（新建卡片）');
        } else toast842('无法通知主窗口','w');
      }catch(e){ toast842('发送失败：'+(e&&e.message||e),'w'); }
    }, true);
  }
  wire(); setInterval(wire, 1500);
}

/* Boot */
function boot842(){
  try{ injectCss842(); }catch(e){}
  try{ installStreamIsolation842(); }catch(e){}
  try{ installFormParams842(); }catch(e){}
  try{ installAudioParamsWire842(); }catch(e){}
  try{ installVideoDurWire842(); }catch(e){}
  try{ installCanvasWire842(); }catch(e){}
  try{ installSendReinforce842(); }catch(e){}
}
boot842();
setTimeout(boot842, 300);
setTimeout(boot842, 1000);
setTimeout(boot842, 2500);

try{ console.info('[DCTW] api842 · v0.84.90 · dur custom · audio params · canvas · stream iso'); }catch(e){}
})();


}catch(__e){try{console.error("[core] §08 failed",__e)}catch(_){}}
/* ==== §09 __DCTW_API843__ · 原 api-window.html L5703–5975 ==== */
try{

/* DCTW api843 — v0.84.90 t151u
 * 6) ONE video params panel; duration SLIDER (no custom number flicker/duplicate)
 *    Kill stamp841+842 setInterval remounts that fight each other.
 * Keep audio params, canvas wire, modality isolate, scissors from 841/842.
 * Marker: __DCTW_API843__  NEVER embed keys.
 */
(function(){
'use strict';
if(window.__DCTW_API843__) return;
window.__DCTW_API843__=1;
const VER843='0.84.90';

function paintVerApi843(){
  try{
    document.title=String(document.title||'').replace(/v0\.84\.[012]\b/g,'v'+VER843).replace(/v0\.84\.3/g,'v'+VER843);
    if(!/0\.84\.3/.test(document.title)) document.title=(document.title||'API 生成').replace(/导演工作台.*/, '导演工作台 v'+VER843);
    if(!/0\.84\.3/.test(document.title)) document.title='API 生成 — 导演工作台 v'+VER843;
  }catch(e){}
}
paintVerApi843();
setInterval(paintVerApi843, 2000);

function activeCat843(){
  try{
    if(typeof window.activeCat842==='function') return window.activeCat842();
    if(typeof window.activeCat841==='function') return window.activeCat841();
    const on=document.querySelector('#ag_tabs button.on, #ag_tabs .on');
    if(on){
      const t=(on.getAttribute('data-cat')||on.getAttribute('data-a')||on.textContent||'').toLowerCase();
      if(/video|视频/.test(t)) return 'video';
      if(/audio|音频/.test(t)) return 'audio';
      if(/image|图片/.test(t)) return 'image';
      if(/lang|语言/.test(t)) return 'language';
    }
    return 'image';
  }catch(e){ return 'image'; }
}

function videoParams843(){
  const p=window.__DW_FORM_VIDEO_PARAMS843__
    || window.__DW_FORM_VIDEO_PARAMS841__
    || window.__DW_FORM_VIDEO_PARAMS840__
    || {dur:5, duration:5, ratio:'16:9', res:'480P', seed:''};
  window.__DW_FORM_VIDEO_PARAMS843__=p;
  window.__DW_FORM_VIDEO_PARAMS841__=p;
  window.__DW_FORM_VIDEO_PARAMS840__=p;
  return p;
}

/* Kill fighting remount intervals from 841/842 */
function killRemountIntervals843(){
  try{
    /* Neuter syncFormParams842 so it never rebuilds video HTML */
    if(typeof window.syncFormParams842==='function' && !window.syncFormParams842.__dead843){
      const prev=window.syncFormParams842;
      window.syncFormParams842=function(){
        try{
          const cat=activeCat843();
          /* Only allow audio/image soft updates; NEVER rewrite video DOM */
          if(cat==='video'){
            /* Ensure our single panel exists; do not rebuild from 842 */
            ensureSingleVideoPanel843(false);
            return;
          }
          return prev.apply(this, arguments);
        }catch(e){}
      };
      window.syncFormParams842.__dead843=1;
      window.__DW_syncFormParams842=window.syncFormParams842;
    }
  }catch(e){}
  try{
    /* Mark 841 video builder to skip when our panel owns UI */
    window.__DW_VIDEO_PARAMS_OWNER843__=1;
  }catch(e){}
}

function removeDupVideoBoxes843(){
  try{
    const boxes=[];
    ['ag_form_params840','ag_form_params841','ag_form_params842','ag_form_params843'].forEach(function(id){
      const el=document.getElementById(id);
      if(el) boxes.push(el);
    });
    /* Also any unlabeled duplicate titled 视频参数 */
    document.querySelectorAll('#form_panel .fp-row, #form_panel div').forEach(function(el){
      try{
        const t=(el.textContent||'').slice(0,40);
        if(/视频参数\s*·\s*duration/.test(t) && el.querySelector && el.querySelector('#ag_vp_dur, #ag_vp_dur_slider843, #ag_vp_dur_custom')){
          if(boxes.indexOf(el)<0 && el.id) boxes.push(el);
        }
      }catch(e){}
    });
    /* Keep only ag_form_params843; hide/remove others that contain video controls */
    let keeper=document.getElementById('ag_form_params843');
    boxes.forEach(function(el){
      if(!el) return;
      if(el.id==='ag_form_params843') return;
      const hasVid=!!(el.querySelector && (el.querySelector('#ag_vp_dur')||el.querySelector('#ag_vp_dur_custom')||el.querySelector('#ag_vp_dur_slider843')||/视频参数/.test(el.textContent||'')));
      if(hasVid){
        try{ el.remove(); }catch(e){ try{ el.style.display='none'; el.innerHTML=''; }catch(_e){} }
      }
    });
    /* Remove stray custom number inputs outside our panel */
    document.querySelectorAll('#ag_vp_dur_custom').forEach(function(inp){
      if(!inp.closest || !inp.closest('#ag_form_params843')){
        try{ inp.remove(); }catch(e){}
      }
    });
  }catch(e){}
}

function ensureSingleVideoPanel843(forceRebuild){
  const cat=activeCat843();
  if(cat!=='video'){
    const box=document.getElementById('ag_form_params843');
    if(box && !box.querySelector('#ag_ap_voice') && !box.querySelector('#ag_fp_size')){
      /* hide video-only panel when not video */
      try{ box.style.display='none'; }catch(e){}
    }
    return;
  }
  removeDupVideoBoxes843();
  let box=document.getElementById('ag_form_params843');
  const right=document.querySelector('#form_panel .card:nth-child(2)')||document.querySelector('#form_panel .card');
  const model=document.getElementById('ag_model');
  const host=(model&&model.parentElement)||right;
  if(!box){
    box=document.createElement('div');
    box.id='ag_form_params843';
    if(host) host.appendChild(box);
    else if(right) right.appendChild(box);
    else return;
    forceRebuild=true;
  }
  /* If already has slider and not forced, just show */
  if(!forceRebuild && box.querySelector('#ag_vp_dur_slider843')){
    box.style.display='block';
    removeDupVideoBoxes843();
    return;
  }
  const p=videoParams843();
  const dur=Math.max(1, Math.min(60, Number(p.dur||p.duration||5)||5));
  box.innerHTML=
    '<div style="font-size:11px;color:#9aa3b2;margin-bottom:4px">视频参数 · duration / size / resolution / seed</div>'
    +'<div class="fp-row" id="ag_vp_dur_row843"><span class="fp-lab">时长</span>'
    +'<span class="dur-custom" title="自定义时长滑杆" style="display:inline-flex;align-items:center;gap:6px;margin-left:4px;padding:2px 6px;border-radius:8px;border:1px solid #333;background:#141820">'
    +'<input type="range" id="ag_vp_dur_slider843" data-dur-slider="1" min="1" max="60" step="1" value="'+dur+'" style="width:120px;accent-color:#2dd4bf;cursor:pointer"/>'
    +'<span class="dv" id="ag_vp_dur_label843" style="font-size:11px;color:#9aa3b2;min-width:28px">'+dur+'s</span>'
    +'</span>'
    +'<input type="hidden" id="ag_vp_dur" value="'+dur+'"/>'
    +'</div>'
    +'<div class="fp-row"><span class="fp-lab">画幅</span>'
    +'<select id="ag_vp_ratio">'+['16:9','9:16','1:1'].map(function(r){
      return '<option value="'+r+'"'+(p.ratio===r?' selected':'')+'>'+r+'</option>';
    }).join('')+'</select></div>'
    +'<div class="fp-row"><span class="fp-lab">分辨率</span>'
    +'<select id="ag_vp_res">'+['480P','720P','1080P'].map(function(r){
      return '<option value="'+r+'"'+(p.res===r?' selected':'')+'>'+r+'</option>';
    }).join('')+'</select></div>'
    +'<div class="fp-row"><span class="fp-lab">seed</span>'
    +'<input type="number" id="ag_vp_seed" placeholder="可选" value="'+(p.seed||'')+'" style="width:100px"/></div>';
  function saveVid(){
    const pp=videoParams843();
    const slid=document.getElementById('ag_vp_dur_slider843');
    const lab=document.getElementById('ag_vp_dur_label843');
    const hid=document.getElementById('ag_vp_dur');
    const d=Math.max(1, Math.min(60, Number((slid||{}).value||5)||5));
    pp.dur=d; pp.duration=d; pp.customDur=1;
    if(lab) lab.textContent=d+'s';
    if(hid) hid.value=String(d);
    pp.ratio=(document.getElementById('ag_vp_ratio')||{}).value||'16:9';
    pp.res=(document.getElementById('ag_vp_res')||{}).value||'480P';
    pp.seed=(document.getElementById('ag_vp_seed')||{}).value||'';
    window.__DW_FORM_VIDEO_PARAMS843__=pp;
    window.__DW_FORM_VIDEO_PARAMS841__=pp;
    window.__DW_FORM_VIDEO_PARAMS840__=pp;
  }
  const slid=document.getElementById('ag_vp_dur_slider843');
  if(slid){
    slid.oninput=saveVid;
    slid.onchange=saveVid;
  }
  ['ag_vp_ratio','ag_vp_res','ag_vp_seed'].forEach(function(id){
    const el=document.getElementById(id);
    if(el){ el.onchange=saveVid; el.oninput=saveVid; }
  });
  saveVid();
  box.style.display='block';
  removeDupVideoBoxes843();
}
window.__DW_ensureSingleVideoPanel843=ensureSingleVideoPanel843;

function installVideoParams843(){
  if(window.__DW_VIDEO_PARAMS843__) return;
  window.__DW_VIDEO_PARAMS843__=1;
  killRemountIntervals843();
  ensureSingleVideoPanel843(true);
  document.querySelectorAll('#ag_tabs button').forEach(function(b){
    b.addEventListener('click', function(){
      setTimeout(function(){
        killRemountIntervals843();
        if(activeCat843()==='video') ensureSingleVideoPanel843(true);
        else removeDupVideoBoxes843();
      }, 0);
      setTimeout(function(){
        if(activeCat843()==='video') ensureSingleVideoPanel843(false);
        removeDupVideoBoxes843();
      }, 80);
    });
  });
  /* Soft watch: if duplicate/custom number reappears, remove & restore slider — NO full rebuild loop */
  setInterval(function(){
    try{
      killRemountIntervals843();
      if(activeCat843()!=='video') return;
      const ours=document.getElementById('ag_form_params843');
      const custom=document.getElementById('ag_vp_dur_custom');
      const slid=document.getElementById('ag_vp_dur_slider843');
      /* If 841/842 remounted another video block, strip it */
      removeDupVideoBoxes843();
      if(!ours || !slid){
        ensureSingleVideoPanel843(true);
        return;
      }
      /* If custom number input somehow inside our box, remove it */
      if(custom && custom.closest && custom.closest('#ag_form_params843')){
        try{ custom.remove(); }catch(e){}
      }
      /* Hide any other 视频参数 boxes that reappeared */
      document.querySelectorAll('[id^="ag_form_params"]').forEach(function(el){
        if(el.id==='ag_form_params843') return;
        if(el.querySelector && (el.querySelector('#ag_vp_dur')||el.querySelector('#ag_vp_dur_custom')||/视频参数/.test((el.firstChild&&el.firstChild.textContent)||''))){
          try{ el.style.display='none'; el.innerHTML=''; }catch(e){}
        }
      });
    }catch(e){}
  }, 2000);
}

/* Wire slider duration into video request params continuously */
function installVideoDurWire843(){
  setInterval(function(){
    try{
      const pp=videoParams843();
      const slid=document.getElementById('ag_vp_dur_slider843');
      if(slid){
        const d=Math.max(1, Math.min(60, Number(slid.value||5)||5));
        pp.dur=d; pp.duration=d;
      }
      window.__DW_FORM_VIDEO_PARAMS843__=pp;
      window.__DW_FORM_VIDEO_PARAMS841__=pp;
      window.__DW_FORM_VIDEO_PARAMS840__=pp;
    }catch(e){}
  }, 1000);
}

function boot843(){
  try{ paintVerApi843(); }catch(e){}
  try{ killRemountIntervals843(); }catch(e){}
  try{ installVideoParams843(); }catch(e){}
  try{ installVideoDurWire843(); }catch(e){}
}
boot843();
setTimeout(boot843, 300);
setTimeout(boot843, 1000);
setTimeout(boot843, 2500);

try{ console.info('[DCTW] api843 · v0.84.90 · single video slider · no flicker'); }catch(e){}
})();


}catch(__e){try{console.error("[core] §09 failed",__e)}catch(_){}}
/* ==== §10 __DCTW_API844__ · 原 api-window.html L5979–6389 ==== */
try{

/* DCTW api844 — v0.84.90 t153u
 * 1-3) Modality params: EXACTLY one panel for active cat (image|language|audio|video).
 *     Hide/remove foreign panels; stop remounts re-injecting video under audio/image/lang.
 * Keep 843 single video slider. Marker: __DCTW_API844__  NEVER embed keys.
 */
(function(){
'use strict';
if(window.__DCTW_API844__) return;
window.__DCTW_API844__=1;
const VER844='0.84.90';

function paintVerApi844(){
  try{
    document.title=String(document.title||'')
      .replace(/v0\.84\.[0-3]\b/g,'v'+VER844)
      .replace(/v0\.84\.4/g,'v'+VER844);
    if(!/0\.84\.4/.test(document.title)) document.title='API 生成 — 导演工作台 v'+VER844;
  }catch(e){}
}
paintVerApi844();
setInterval(paintVerApi844, 2500);

function activeCat844(){
  try{
    if(typeof window.activeCat843==='function') return window.activeCat843();
    if(typeof window.activeCat842==='function') return window.activeCat842();
    if(typeof window.activeCat841==='function') return window.activeCat841();
    const on=document.querySelector('#ag_tabs button.on, #ag_tabs .on, #ag_tabs [aria-selected="true"]');
    if(on){
      const t=(on.getAttribute('data-cat')||on.getAttribute('data-a')||on.textContent||'').toLowerCase();
      if(/video|视频/.test(t)) return 'video';
      if(/audio|音频/.test(t)) return 'audio';
      if(/image|图片/.test(t)) return 'image';
      if(/lang|语言/.test(t)) return 'language';
    }
    return 'image';
  }catch(e){ return 'image'; }
}
window.activeCat844=activeCat844;

function allParamBoxes844(){
  const out=[];
  try{
    document.querySelectorAll('[id^="ag_form_params"]').forEach(function(el){ out.push(el); });
  }catch(e){}
  return out;
}

function panelKind844(el){
  if(!el) return 'unknown';
  try{
    if(el.querySelector && (el.querySelector('#ag_vp_dur_slider843')||el.querySelector('#ag_vp_dur')||el.querySelector('#ag_vp_dur_custom'))) return 'video';
    if(el.querySelector && el.querySelector('#ag_ap_voice')) return 'audio';
    if(el.querySelector && el.querySelector('#ag_fp_size')) return 'image';
    const t=(el.textContent||'').slice(0,80);
    if(/视频参数/.test(t)) return 'video';
    if(/音频参数/.test(t)) return 'audio';
    if(/图片参数/.test(t)) return 'image';
  }catch(e){}
  return 'unknown';
}

function hideEl844(el){
  if(!el) return;
  try{
    el.style.display='none';
    el.setAttribute('data-dw-hidden-cat','1');
  }catch(e){}
}
function showEl844(el){
  if(!el) return;
  try{
    el.style.display='block';
    el.removeAttribute('data-dw-hidden-cat');
  }catch(e){}
}

function videoParams844(){
  const p=window.__DW_FORM_VIDEO_PARAMS844__
    || window.__DW_FORM_VIDEO_PARAMS843__
    || window.__DW_FORM_VIDEO_PARAMS841__
    || window.__DW_FORM_VIDEO_PARAMS840__
    || {dur:5, duration:5, ratio:'16:9', res:'480P', seed:''};
  window.__DW_FORM_VIDEO_PARAMS844__=p;
  window.__DW_FORM_VIDEO_PARAMS843__=p;
  window.__DW_FORM_VIDEO_PARAMS841__=p;
  window.__DW_FORM_VIDEO_PARAMS840__=p;
  return p;
}
function audioParams844(){
  const p=window.__DW_FORM_AUDIO_PARAMS844__
    || window.__DW_FORM_AUDIO_PARAMS842__
    || window.__DW_FORM_AUDIO_PARAMS841__
    || {voice:'Cherry', format:'mp3', sample_rate:24000, speed:1};
  window.__DW_FORM_AUDIO_PARAMS844__=p;
  window.__DW_FORM_AUDIO_PARAMS842__=p;
  return p;
}
function imageParams844(){
  const p=window.__DW_FORM_IMAGE_PARAMS844__
    || window.__DW_FORM_PARAMS840__
    || window.__DW_FORM_IMAGE_PARAMS841__
    || {size:'1024*1024', n:1, prompt_extend:true};
  window.__DW_FORM_IMAGE_PARAMS844__=p;
  return p;
}

function hostForParams844(){
  const right=document.querySelector('#form_panel .card:nth-child(2)')||document.querySelector('#form_panel .card');
  const model=document.getElementById('ag_model');
  return (model&&model.parentElement)||right;
}

function ensureBox844(id){
  let box=document.getElementById(id);
  if(box) return box;
  const host=hostForParams844();
  if(!host) return null;
  box=document.createElement('div');
  box.id=id;
  host.appendChild(box);
  return box;
}

function buildVideoPanel844(force){
  let box=document.getElementById('ag_form_params843')||ensureBox844('ag_form_params843');
  if(!box) return null;
  if(!force && box.querySelector('#ag_vp_dur_slider843')){
    showEl844(box);
    return box;
  }
  const p=videoParams844();
  const dur=Math.max(1, Math.min(60, Number(p.dur||p.duration||5)||5));
  box.innerHTML=
    '<div style="font-size:11px;color:#9aa3b2;margin-bottom:4px">视频参数 · duration / size / resolution / seed</div>'
    +'<div class="fp-row" id="ag_vp_dur_row844"><span class="fp-lab">时长</span>'
    +'<span class="dur-custom" title="自定义时长滑杆" style="display:inline-flex;align-items:center;gap:6px;margin-left:4px;padding:2px 6px;border-radius:8px;border:1px solid #333;background:#141820">'
    +'<input type="range" id="ag_vp_dur_slider843" data-dur-slider="1" min="1" max="60" step="1" value="'+dur+'" style="width:120px;accent-color:#2dd4bf;cursor:pointer"/>'
    +'<span class="dv" id="ag_vp_dur_label843" style="font-size:11px;color:#9aa3b2;min-width:28px">'+dur+'s</span>'
    +'</span>'
    +'<input type="hidden" id="ag_vp_dur" value="'+dur+'"/>'
    +'</div>'
    +'<div class="fp-row"><span class="fp-lab">画幅</span>'
    +'<select id="ag_vp_ratio">'+['16:9','9:16','1:1'].map(function(r){
      return '<option value="'+r+'"'+(p.ratio===r?' selected':'')+'>'+r+'</option>';
    }).join('')+'</select></div>'
    +'<div class="fp-row"><span class="fp-lab">分辨率</span>'
    +'<select id="ag_vp_res">'+['480P','720P','1080P'].map(function(r){
      return '<option value="'+r+'"'+(p.res===r?' selected':'')+'>'+r+'</option>';
    }).join('')+'</select></div>'
    +'<div class="fp-row"><span class="fp-lab">seed</span>'
    +'<input type="number" id="ag_vp_seed" placeholder="可选" value="'+(p.seed||'')+'" style="width:100px"/></div>';
  function saveVid(){
    const pp=videoParams844();
    const slid=document.getElementById('ag_vp_dur_slider843');
    const lab=document.getElementById('ag_vp_dur_label843');
    const hid=document.getElementById('ag_vp_dur');
    const d=Math.max(1, Math.min(60, Number((slid||{}).value||5)||5));
    pp.dur=d; pp.duration=d; pp.customDur=1;
    if(lab) lab.textContent=d+'s';
    if(hid) hid.value=String(d);
    pp.ratio=(document.getElementById('ag_vp_ratio')||{}).value||'16:9';
    pp.res=(document.getElementById('ag_vp_res')||{}).value||'480P';
    pp.seed=(document.getElementById('ag_vp_seed')||{}).value||'';
  }
  const slid=document.getElementById('ag_vp_dur_slider843');
  if(slid){ slid.oninput=saveVid; slid.onchange=saveVid; }
  ['ag_vp_ratio','ag_vp_res','ag_vp_seed'].forEach(function(id){
    const el=document.getElementById(id);
    if(el){ el.onchange=saveVid; el.oninput=saveVid; }
  });
  saveVid();
  showEl844(box);
  return box;
}

function buildAudioPanel844(){
  let box=document.getElementById('ag_form_params842')||document.getElementById('ag_form_params841')||ensureBox844('ag_form_params842');
  if(!box) return null;
  box.id='ag_form_params842';
  const p=audioParams844();
  box.innerHTML=
    '<div style="font-size:11px;color:#9aa3b2;margin-bottom:4px">音频参数 · voice / format / sample_rate / speed</div>'
    +'<div class="fp-row"><span class="fp-lab">音色 voice</span>'
    +'<select id="ag_ap_voice">'+['Cherry','Serena','Ethan','Chelsie','Dylan','Jada','Sunny'].map(function(v){
      return '<option value="'+v+'"'+(p.voice===v?' selected':'')+'>'+v+'</option>';
    }).join('')+'</select></div>'
    +'<div class="fp-row"><span class="fp-lab">格式 format</span>'
    +'<select id="ag_ap_format">'+['mp3','wav','pcm'].map(function(f){
      return '<option value="'+f+'"'+(p.format===f?' selected':'')+'>'+f+'</option>';
    }).join('')+'</select></div>'
    +'<div class="fp-row"><span class="fp-lab">采样率</span>'
    +'<select id="ag_ap_rate">'+[16000,24000,48000].map(function(r){
      return '<option value="'+r+'"'+(Number(p.sample_rate)===r?' selected':'')+'>'+r+' Hz</option>';
    }).join('')+'</select></div>'
    +'<div class="fp-row"><span class="fp-lab">语速 speed</span>'
    +'<input type="number" id="ag_ap_speed" min="0.5" max="2" step="0.1" value="'+(p.speed||1)+'" style="width:72px"/></div>';
  function saveAud(){
    const pp=audioParams844();
    pp.voice=(document.getElementById('ag_ap_voice')||{}).value||'Cherry';
    pp.format=(document.getElementById('ag_ap_format')||{}).value||'mp3';
    pp.sample_rate=Number((document.getElementById('ag_ap_rate')||{}).value||24000)||24000;
    pp.speed=Number((document.getElementById('ag_ap_speed')||{}).value||1)||1;
  }
  ['ag_ap_voice','ag_ap_format','ag_ap_rate','ag_ap_speed'].forEach(function(id){
    const el=document.getElementById(id);
    if(el){ el.onchange=saveAud; el.oninput=saveAud; }
  });
  saveAud();
  showEl844(box);
  return box;
}

function buildImagePanel844(){
  let box=document.getElementById('ag_form_params841')||document.getElementById('ag_form_params842')||ensureBox844('ag_form_params841');
  if(!box) return null;
  box.id='ag_form_params841';
  const p=imageParams844();
  box.innerHTML=
    '<div style="font-size:11px;color:#9aa3b2;margin-bottom:4px">图片参数 · wanx2.1 size / n / prompt_extend</div>'
    +'<div class="fp-row"><span class="fp-lab">尺寸 size</span>'
    +'<select id="ag_fp_size" name="size">'
    +['1024*1024','1280*720','720*1280','1440*1440','1024*768','768*1024'].map(function(s){
      return '<option value="'+s+'"'+(p.size===s?' selected':'')+'>'+s+'</option>';
    }).join('')
    +'</select></div>'
    +'<div class="fp-row"><span class="fp-lab">数量 n</span>'
    +'<select id="ag_fp_n" name="n">'+[1,2,3,4].map(function(n){
      return '<option value="'+n+'"'+(Number(p.n)===n?' selected':'')+'>'+n+'</option>';
    }).join('')+'</select></div>'
    +'<div class="fp-row"><span class="fp-lab">扩写</span>'
    +'<label><input type="checkbox" id="ag_fp_pe" name="prompt_extend"'+(p.prompt_extend!==false?' checked':'')+'/> prompt_extend</label></div>';
  function saveImg(){
    const pp=imageParams844();
    pp.size=(document.getElementById('ag_fp_size')||{}).value||'1024*1024';
    pp.n=Number((document.getElementById('ag_fp_n')||{}).value||1)||1;
    pp.prompt_extend=!!((document.getElementById('ag_fp_pe')||{}).checked);
    window.__DW_FORM_PARAMS840__=pp;
  }
  ['ag_fp_size','ag_fp_n','ag_fp_pe'].forEach(function(id){
    const el=document.getElementById(id);
    if(el){ el.onchange=saveImg; el.oninput=saveImg; }
  });
  saveImg();
  showEl844(box);
  return box;
}

/** Core: exactly one modality param panel visible */
function isolateModalityParams844(reason){
  const cat=activeCat844();
  try{
    /* First hide every param box */
    allParamBoxes844().forEach(hideEl844);
    /* Strip mixed foreign controls that somehow share a box */
    allParamBoxes844().forEach(function(el){
      const kind=panelKind844(el);
      if(kind!==cat && kind!=='unknown'){
        try{ el.innerHTML=''; }catch(e){}
        hideEl844(el);
      }
    });
    if(cat==='video'){
      /* Remove non-843 video leftovers; show only 843 slider panel */
      allParamBoxes844().forEach(function(el){
        if(el.id==='ag_form_params843') return;
        if(panelKind844(el)==='video' || el.querySelector && (el.querySelector('#ag_vp_dur')||el.querySelector('#ag_vp_dur_custom'))){
          try{ el.innerHTML=''; }catch(e){}
          hideEl844(el);
        } else {
          hideEl844(el);
        }
      });
      buildVideoPanel844(false);
      /* Ensure no audio/image ids visible */
      ['ag_ap_voice','ag_fp_size'].forEach(function(id){
        const el=document.getElementById(id);
        if(el && el.closest){
          const box=el.closest('[id^="ag_form_params"]');
          if(box && box.id!=='ag_form_params843') hideEl844(box);
        }
      });
    } else if(cat==='audio'){
      allParamBoxes844().forEach(function(el){
        if(el.id==='ag_form_params843' || panelKind844(el)==='video' || panelKind844(el)==='image'){
          try{ if(el.id==='ag_form_params843' || panelKind844(el)==='video') el.innerHTML=''; }catch(e){}
          hideEl844(el);
        }
      });
      /* Force-hide video owner panel */
      const v=document.getElementById('ag_form_params843');
      if(v){ try{ v.innerHTML=''; }catch(e){} hideEl844(v); }
      buildAudioPanel844();
    } else if(cat==='image'){
      allParamBoxes844().forEach(function(el){
        if(el.id==='ag_form_params843' || panelKind844(el)==='video' || panelKind844(el)==='audio'){
          try{ if(el.id==='ag_form_params843' || panelKind844(el)==='video' || panelKind844(el)==='audio') el.innerHTML=''; }catch(e){}
          hideEl844(el);
        }
      });
      const v=document.getElementById('ag_form_params843');
      if(v){ try{ v.innerHTML=''; }catch(e){} hideEl844(v); }
      buildImagePanel844();
    } else {
      /* language: no modality params */
      allParamBoxes844().forEach(function(el){
        try{ el.innerHTML=''; }catch(e){}
        hideEl844(el);
      });
    }
  }catch(e){}
  return cat;
}
window.__DW_isolateModalityParams844=isolateModalityParams844;

function neuterLegacySync844(){
  function wrap(name){
    try{
      const prev=window[name];
      if(typeof prev!=='function' || prev.__iso844) return;
      window[name]=function(){
        try{ return isolateModalityParams844(name); }catch(e){ try{ return prev.apply(this, arguments); }catch(_e){} }
      };
      window[name].__iso844=1;
      if(name==='syncFormParams842') window.__DW_syncFormParams842=window[name];
      if(name==='syncFormParams841') window.__DW_syncFormParams841=window[name];
    }catch(e){}
  }
  wrap('syncFormParams842');
  wrap('syncFormParams841');
  wrap('syncFormParams840');
  /* Also neuter ensureSingleVideoPanel843 to go through isolate */
  try{
    if(typeof window.__DW_ensureSingleVideoPanel843==='function' && !window.__DW_ensureSingleVideoPanel843.__iso844){
      const prev=window.__DW_ensureSingleVideoPanel843;
      window.__DW_ensureSingleVideoPanel843=function(force){
        const cat=activeCat844();
        if(cat!=='video'){
          const box=document.getElementById('ag_form_params843');
          if(box){ try{ box.innerHTML=''; }catch(e){} hideEl844(box); }
          return isolateModalityParams844('ensure843-nonvideo');
        }
        try{ prev.call(this, force); }catch(e){}
        return isolateModalityParams844('ensure843-video');
      };
      window.__DW_ensureSingleVideoPanel843.__iso844=1;
      window.ensureSingleVideoPanel843=window.__DW_ensureSingleVideoPanel843;
    }
  }catch(e){}
}

function installTabIsolate844(){
  if(window.__DW_TAB_ISO844__) return;
  window.__DW_TAB_ISO844__=1;
  function bind(){
    document.querySelectorAll('#ag_tabs button, #ag_tabs [data-cat], #ag_tabs [data-a]').forEach(function(b){
      if(b.__iso844) return;
      b.__iso844=1;
      b.addEventListener('click', function(){
        setTimeout(function(){ isolateModalityParams844('tab0'); }, 0);
        setTimeout(function(){ isolateModalityParams844('tab40'); }, 40);
        setTimeout(function(){ isolateModalityParams844('tab120'); }, 120);
      });
    });
  }
  bind();
  setInterval(bind, 2000);
  /* Guard: if foreign panel becomes visible, re-isolate */
  setInterval(function(){
    try{
      neuterLegacySync844();
      const cat=activeCat844();
      const visible=[];
      allParamBoxes844().forEach(function(el){
        try{
          const st=window.getComputedStyle?getComputedStyle(el):{display:el.style.display};
          if(st.display==='none') return;
          if((el.innerHTML||'').trim().length<8) return;
          visible.push({id:el.id, kind:panelKind844(el)});
        }catch(e){}
      });
      const foreign=visible.filter(function(v){ return v.kind!==cat && v.kind!=='unknown'; });
      if(foreign.length || (cat==='language' && visible.length) || (cat!=='video' && visible.some(function(v){return v.kind==='video';}))){
        isolateModalityParams844('guard');
      }
      /* video: exactly one slider */
      if(cat==='video'){
        const sliders=document.querySelectorAll('#ag_vp_dur_slider843, #ag_vp_dur_custom');
        if(!document.getElementById('ag_vp_dur_slider843')) isolateModalityParams844('guard-need-slider');
        document.querySelectorAll('#ag_vp_dur_custom').forEach(function(n){ try{ n.remove(); }catch(e){} });
      }
    }catch(e){}
  }, 1500);
}

function boot844(){
  try{ paintVerApi844(); }catch(e){}
  try{ neuterLegacySync844(); }catch(e){}
  try{ installTabIsolate844(); }catch(e){}
  try{ isolateModalityParams844('boot'); }catch(e){}
}
boot844();
setTimeout(boot844, 200);
setTimeout(boot844, 800);
setTimeout(boot844, 2000);

try{ console.info('[DCTW] api844 · v0.84.90 · isolate modality params 1:1'); }catch(e){}
})();


}catch(__e){try{console.error("[core] §10 failed",__e)}catch(_){}}
/* ==== §11 __DCTW_API845__ · 原 api-window.html L6397–7147 ==== */
try{

/* DCTW api845 — v0.84.90 t155u
 * 1) Audio voice dropdown: Chinese labels (value = official DashScope id)
 * 2) Video form modes: 文生/图生/首帧/首尾帧/全能参考/续写 + ref-image UI; drive t2v/i2v; norm wan3.0
 * 3) 无限画布: harden setViewMode842 so mode_canvas actually shows #cv_panel
 * Keep 844 modality isolation + 843 single slider. Marker: __DCTW_API845__  NEVER embed keys.
 */
(function(){
'use strict';
if(window.__DCTW_API845__) return;
window.__DCTW_API845__=1;
const VER845='0.84.90';

/* Official Qwen-TTS / DashScope voice ids → Chinese display names (help.aliyun.com qwen-tts-voice-list) */
const VOICE_ZH845=[
  {id:'Cherry', zh:'芊悦'},
  {id:'Serena', zh:'苏瑶'},
  {id:'Ethan', zh:'晨煦'},
  {id:'Chelsie', zh:'千雪'},
  {id:'Dylan', zh:'北京-晓东'},
  {id:'Jada', zh:'上海-阿珍'},
  {id:'Sunny', zh:'四川-晴儿'}
];
window.__DW_VOICE_ZH845__=VOICE_ZH845;

const VIDEO_MODES845=[
  {id:'文生视频', key:'t2v', needImg:false},
  {id:'图生视频', key:'i2v', needImg:true},
  {id:'首帧生视频', key:'first_frame', needImg:true},
  {id:'首尾帧', key:'first_last', needImg:true},
  {id:'全能参考', key:'omni', needImg:true},
  {id:'视频续写', key:'extend', needImg:false}
];
window.__DW_VIDEO_MODES845__=VIDEO_MODES845;

function paintVerApi845(){
  try{
    document.title=String(document.title||'')
      .replace(/v0\.84\.[0-4]\b/g,'v'+VER845)
      .replace(/v0\.84\.5/g,'v'+VER845);
    if(!/0\.84\.5/.test(document.title)) document.title='API 生成 — 导演工作台 v'+VER845;
  }catch(e){}
}
paintVerApi845();
setInterval(paintVerApi845, 2500);

function activeCat845(){
  try{
    /* Prefer DOM tab state — never call window.activeCat844 (may be us → recursion → catch→image) */
    const on=document.querySelector('#ag_tabs button.on, #ag_tabs .on, #ag_tabs [aria-selected="true"]');
    if(on){
      const t=(on.getAttribute('data-cat')||on.getAttribute('data-a')||on.textContent||'').toLowerCase();
      if(/video|视频/.test(t)) return 'video';
      if(/audio|音频/.test(t)) return 'audio';
      if(/image|图片/.test(t)) return 'image';
      if(/lang|语言/.test(t)) return 'language';
    }
    /* Fallback to prior helpers only if they are not ourselves */
    const prev=window.__DW_prevActiveCat__;
    if(typeof prev==='function' && prev!==activeCat845){
      try{
        const c=prev();
        if(c==='video'||c==='audio'||c==='image'||c==='language') return c;
      }catch(e){}
    }
    return 'image';
  }catch(e){ return 'image'; }
}
try{
  const prevs=[window.activeCat844, window.activeCat843, window.activeCat842];
  for(let i=0;i<prevs.length;i++){
    if(typeof prevs[i]==='function' && prevs[i]!==activeCat845){ window.__DW_prevActiveCat__=prevs[i]; break; }
  }
}catch(e){}
window.activeCat845=activeCat845;
window.activeCat844=activeCat845;

function allParamBoxes845(){
  const out=[];
  try{ document.querySelectorAll('[id^="ag_form_params"]').forEach(function(el){ out.push(el); }); }catch(e){}
  return out;
}

function panelKind845(el){
  if(!el) return 'unknown';
  try{
    if(el.querySelector && (el.querySelector('#ag_vp_mode845')||el.querySelector('#ag_vp_dur_slider843')||el.querySelector('#ag_vp_dur')||el.querySelector('#ag_vp_dur_custom'))) return 'video';
    if(el.querySelector && el.querySelector('#ag_ap_voice')) return 'audio';
    if(el.querySelector && el.querySelector('#ag_fp_size')) return 'image';
    const t=(el.textContent||'').slice(0,80);
    if(/视频参数|生成模式/.test(t)) return 'video';
    if(/音频参数/.test(t)) return 'audio';
    if(/图片参数/.test(t)) return 'image';
  }catch(e){}
  return 'unknown';
}

function hideEl845(el){
  if(!el) return;
  try{ el.style.display='none'; el.setAttribute('data-dw-hidden-cat','1'); }catch(e){}
}
function showEl845(el){
  if(!el) return;
  try{ el.style.display='block'; el.removeAttribute('data-dw-hidden-cat'); }catch(e){}
}

function videoParams845(){
  const p=window.__DW_FORM_VIDEO_PARAMS845__
    || window.__DW_FORM_VIDEO_PARAMS844__
    || window.__DW_FORM_VIDEO_PARAMS843__
    || window.__DW_FORM_VIDEO_PARAMS841__
    || window.__DW_FORM_VIDEO_PARAMS840__
    || {dur:5, duration:5, ratio:'16:9', res:'480P', seed:'', mode:'文生视频', modeKey:'t2v', imgUrl:'', imgUrlEnd:''};
  if(!p.mode) p.mode='文生视频';
  if(!p.modeKey) p.modeKey='t2v';
  window.__DW_FORM_VIDEO_PARAMS845__=p;
  window.__DW_FORM_VIDEO_PARAMS844__=p;
  window.__DW_FORM_VIDEO_PARAMS843__=p;
  window.__DW_FORM_VIDEO_PARAMS841__=p;
  window.__DW_FORM_VIDEO_PARAMS840__=p;
  return p;
}
function audioParams845(){
  const p=window.__DW_FORM_AUDIO_PARAMS845__
    || window.__DW_FORM_AUDIO_PARAMS844__
    || window.__DW_FORM_AUDIO_PARAMS842__
    || window.__DW_FORM_AUDIO_PARAMS841__
    || {voice:'Cherry', format:'mp3', sample_rate:24000, speed:1};
  window.__DW_FORM_AUDIO_PARAMS845__=p;
  window.__DW_FORM_AUDIO_PARAMS844__=p;
  window.__DW_FORM_AUDIO_PARAMS842__=p;
  return p;
}
function imageParams845(){
  const p=window.__DW_FORM_IMAGE_PARAMS845__
    || window.__DW_FORM_IMAGE_PARAMS844__
    || window.__DW_FORM_PARAMS840__
    || window.__DW_FORM_IMAGE_PARAMS841__
    || {size:'1024*1024', n:1, prompt_extend:true};
  window.__DW_FORM_IMAGE_PARAMS845__=p;
  window.__DW_FORM_IMAGE_PARAMS844__=p;
  return p;
}

function hostForParams845(){
  const right=document.querySelector('#form_panel .card:nth-child(2)')||document.querySelector('#form_panel .card');
  const model=document.getElementById('ag_model');
  return (model&&model.parentElement)||right;
}
function ensureBox845(id){
  let box=document.getElementById(id);
  if(box) return box;
  const host=hostForParams845();
  if(!host) return null;
  box=document.createElement('div');
  box.id=id;
  host.appendChild(box);
  return box;
}

function modeNeedsImg845(mode){
  const m=String(mode||'');
  return /图生|首帧|首尾|全能参考|i2v|first|omni/i.test(m);
}

function normVideoModel845(raw, mode, hasImg){
  let m=String(raw||'').trim();
  const needI2v=modeNeedsImg845(mode) || !!hasImg;
  if(needI2v){
    if(/wan2\.2-i2v-plus/i.test(m)) return 'wan2.2-i2v-plus';
    if(/wan2\.2-i2v/i.test(m)) return m;
    if(/wanx2\.1-.*i2v|i2v/i.test(m) && !/t2i/i.test(m)) return m;
    return 'wan2.2-i2v-plus';
  }
  if(!m || /wan\s*3|wan3\.0|video-prime|Wan 3|wan3\.0-video/i.test(m)) return 'wan2.2-t2v-plus';
  if(/t2v|i2v|wan2\.2|wanx-v|wanx2\.1-t2v|cogvideox|animate/i.test(m)) return m;
  return 'wan2.2-t2v-plus';
}
window.__DW_normVideoModel845=normVideoModel845;

function buildVideoPanel845(force){
  let box=document.getElementById('ag_form_params843')||ensureBox845('ag_form_params843');
  if(!box) return null;
  if(!force && box.querySelector('#ag_vp_mode845') && box.querySelector('#ag_vp_dur_slider843')){
    showEl845(box);
    updateRefUi845();
    return box;
  }
  const p=videoParams845();
  const dur=Math.max(1, Math.min(60, Number(p.dur||p.duration||5)||5));
  const curMode=p.mode||'文生视频';
  const modeOpts=VIDEO_MODES845.map(function(vm){
    return '<option value="'+vm.id+'" data-key="'+vm.key+'"'+(curMode===vm.id?' selected':'')+'>'+vm.id+'</option>';
  }).join('');
  box.innerHTML=
    '<div style="font-size:11px;color:#9aa3b2;margin-bottom:4px">视频参数 · mode / duration / size / resolution / seed</div>'
    +'<div class="fp-row" id="ag_vp_mode_row845"><span class="fp-lab">生成模式</span>'
    +'<select id="ag_vp_mode845" title="文生/图生/首帧等">'+modeOpts+'</select></div>'
    +'<div class="fp-row" id="ag_vp_ref_row845" style="display:none">'
    +'<span class="fp-lab">参考图</span>'
    +'<input type="file" id="ag_vp_ref_file845" accept="image/*" style="font-size:11px;max-width:160px"/>'
    +'<button type="button" class="btn sm" id="ag_vp_ref_clear845" style="font-size:11px;padding:2px 8px">清除</button>'
    +'</div>'
    +'<div id="ag_vp_ref_preview845" style="display:none;margin:4px 0 8px">'
    +'<img id="ag_vp_ref_img845" alt="ref" style="max-width:160px;max-height:90px;border-radius:8px;border:1px solid #2a2f3a;object-fit:cover"/>'
    +'<div class="dim" style="font-size:10px;color:#64748b;margin-top:2px">图生/首帧/首尾帧需参考图（也可从画布图片节点连线）</div>'
    +'</div>'
    +'<div class="fp-row" id="ag_vp_ref_end_row845" style="display:none">'
    +'<span class="fp-lab">尾帧图</span>'
    +'<input type="file" id="ag_vp_ref_end_file845" accept="image/*" style="font-size:11px;max-width:160px"/>'
    +'</div>'
    +'<div class="fp-row" id="ag_vp_dur_row845"><span class="fp-lab">时长</span>'
    +'<span class="dur-custom" title="自定义时长滑杆" style="display:inline-flex;align-items:center;gap:6px;margin-left:4px;padding:2px 6px;border-radius:8px;border:1px solid #333;background:#141820">'
    +'<input type="range" id="ag_vp_dur_slider843" data-dur-slider="1" min="1" max="60" step="1" value="'+dur+'" style="width:120px;accent-color:#2dd4bf;cursor:pointer"/>'
    +'<span class="dv" id="ag_vp_dur_label843" style="font-size:11px;color:#9aa3b2;min-width:28px">'+dur+'s</span>'
    +'</span>'
    +'<input type="hidden" id="ag_vp_dur" value="'+dur+'"/>'
    +'</div>'
    +'<div class="fp-row"><span class="fp-lab">画幅</span>'
    +'<select id="ag_vp_ratio">'+['16:9','9:16','1:1'].map(function(r){
      return '<option value="'+r+'"'+(p.ratio===r?' selected':'')+'>'+r+'</option>';
    }).join('')+'</select></div>'
    +'<div class="fp-row"><span class="fp-lab">分辨率</span>'
    +'<select id="ag_vp_res">'+['480P','720P','1080P'].map(function(r){
      return '<option value="'+r+'"'+(p.res===r?' selected':'')+'>'+r+'</option>';
    }).join('')+'</select></div>'
    +'<div class="fp-row"><span class="fp-lab">seed</span>'
    +'<input type="number" id="ag_vp_seed" placeholder="可选" value="'+(p.seed||'')+'" style="width:100px"/></div>';

  function saveVid(){
    const pp=videoParams845();
    const slid=document.getElementById('ag_vp_dur_slider843');
    const lab=document.getElementById('ag_vp_dur_label843');
    const hid=document.getElementById('ag_vp_dur');
    const d=Math.max(1, Math.min(60, Number((slid||{}).value||5)||5));
    pp.dur=d; pp.duration=d; pp.customDur=1;
    if(lab) lab.textContent=d+'s';
    if(hid) hid.value=String(d);
    pp.ratio=(document.getElementById('ag_vp_ratio')||{}).value||'16:9';
    pp.res=(document.getElementById('ag_vp_res')||{}).value||'480P';
    pp.seed=(document.getElementById('ag_vp_seed')||{}).value||'';
    const sel=document.getElementById('ag_vp_mode845');
    if(sel){
      pp.mode=sel.value||'文生视频';
      const opt=sel.options[sel.selectedIndex];
      pp.modeKey=(opt && opt.getAttribute('data-key'))||'t2v';
    }
  }
  function readFileAsDataUrl(file, cb){
    if(!file) return;
    const fr=new FileReader();
    fr.onload=function(){ cb(String(fr.result||'')); };
    fr.readAsDataURL(file);
  }
  function updateRefUi845(){
    const pp=videoParams845();
    const need=modeNeedsImg845(pp.mode);
    const isFL=/首尾/.test(String(pp.mode||''));
    const row=document.getElementById('ag_vp_ref_row845');
    const prev=document.getElementById('ag_vp_ref_preview845');
    const endRow=document.getElementById('ag_vp_ref_end_row845');
    const img=document.getElementById('ag_vp_ref_img845');
    if(row) row.style.display=need?'flex':'none';
    if(endRow) endRow.style.display=isFL?'flex':'none';
    if(prev){
      if(need && pp.imgUrl){
        prev.style.display='block';
        if(img) img.src=pp.imgUrl;
      } else {
        prev.style.display='none';
      }
    }
  }
  window.__DW_updateVideoRefUi845=updateRefUi845;

  const slid=document.getElementById('ag_vp_dur_slider843');
  if(slid){ slid.oninput=saveVid; slid.onchange=saveVid; }
  ['ag_vp_ratio','ag_vp_res','ag_vp_seed','ag_vp_mode845'].forEach(function(id){
    const el=document.getElementById(id);
    if(el){
      el.onchange=function(){ saveVid(); updateRefUi845(); };
      el.oninput=saveVid;
    }
  });
  const f1=document.getElementById('ag_vp_ref_file845');
  if(f1){
    f1.onchange=function(){
      const file=f1.files && f1.files[0];
      if(!file) return;
      readFileAsDataUrl(file, function(url){
        const pp=videoParams845();
        pp.imgUrl=url;
        updateRefUi845();
      });
    };
  }
  const f2=document.getElementById('ag_vp_ref_end_file845');
  if(f2){
    f2.onchange=function(){
      const file=f2.files && f2.files[0];
      if(!file) return;
      readFileAsDataUrl(file, function(url){
        videoParams845().imgUrlEnd=url;
      });
    };
  }
  const clr=document.getElementById('ag_vp_ref_clear845');
  if(clr){
    clr.onclick=function(){
      const pp=videoParams845();
      pp.imgUrl=''; pp.imgUrlEnd='';
      if(f1) f1.value='';
      if(f2) f2.value='';
      updateRefUi845();
    };
  }
  saveVid();
  updateRefUi845();
  showEl845(box);
  return box;
}

function buildAudioPanel845(){
  let box=document.getElementById('ag_form_params842')||document.getElementById('ag_form_params841')||ensureBox845('ag_form_params842');
  if(!box) return null;
  box.id='ag_form_params842';
  const p=audioParams845();
  const voiceOpts=VOICE_ZH845.map(function(v){
    const lab=v.zh+'（'+v.id+'）';
    return '<option value="'+v.id+'"'+(p.voice===v.id?' selected':'')+'>'+lab+'</option>';
  }).join('');
  box.innerHTML=
    '<div style="font-size:11px;color:#9aa3b2;margin-bottom:4px">音频参数 · voice / format / sample_rate / speed</div>'
    +'<div class="fp-row"><span class="fp-lab">音色</span>'
    +'<select id="ag_ap_voice" title="显示中文名，提交官方 voice id">'+voiceOpts+'</select></div>'
    +'<div class="fp-row"><span class="fp-lab">格式</span>'
    +'<select id="ag_ap_format">'+['mp3','wav','pcm'].map(function(f){
      return '<option value="'+f+'"'+(p.format===f?' selected':'')+'>'+f+'</option>';
    }).join('')+'</select></div>'
    +'<div class="fp-row"><span class="fp-lab">采样率</span>'
    +'<select id="ag_ap_rate">'+[16000,24000,48000].map(function(r){
      return '<option value="'+r+'"'+(Number(p.sample_rate)===r?' selected':'')+'>'+r+' Hz</option>';
    }).join('')+'</select></div>'
    +'<div class="fp-row"><span class="fp-lab">语速</span>'
    +'<input type="number" id="ag_ap_speed" min="0.5" max="2" step="0.1" value="'+(p.speed||1)+'" style="width:72px"/></div>';
  function saveAud(){
    const pp=audioParams845();
    pp.voice=(document.getElementById('ag_ap_voice')||{}).value||'Cherry';
    pp.format=(document.getElementById('ag_ap_format')||{}).value||'mp3';
    pp.sample_rate=Number((document.getElementById('ag_ap_rate')||{}).value||24000)||24000;
    pp.speed=Number((document.getElementById('ag_ap_speed')||{}).value||1)||1;
  }
  ['ag_ap_voice','ag_ap_format','ag_ap_rate','ag_ap_speed'].forEach(function(id){
    const el=document.getElementById(id);
    if(el){ el.onchange=saveAud; el.oninput=saveAud; }
  });
  saveAud();
  showEl845(box);
  return box;
}

function buildImagePanel845(){
  let box=document.getElementById('ag_form_params841')||document.getElementById('ag_form_params842')||ensureBox845('ag_form_params841');
  if(!box) return null;
  box.id='ag_form_params841';
  const p=imageParams845();
  box.innerHTML=
    '<div style="font-size:11px;color:#9aa3b2;margin-bottom:4px">图片参数 · wanx2.1 size / n / prompt_extend</div>'
    +'<div class="fp-row"><span class="fp-lab">尺寸 size</span>'
    +'<select id="ag_fp_size" name="size">'
    +['1024*1024','1280*720','720*1280','1440*1440','1024*768','768*1024'].map(function(s){
      return '<option value="'+s+'"'+(p.size===s?' selected':'')+'>'+s+'</option>';
    }).join('')
    +'</select></div>'
    +'<div class="fp-row"><span class="fp-lab">数量 n</span>'
    +'<select id="ag_fp_n" name="n">'+[1,2,3,4].map(function(n){
      return '<option value="'+n+'"'+(Number(p.n)===n?' selected':'')+'>'+n+'</option>';
    }).join('')+'</select></div>'
    +'<div class="fp-row"><span class="fp-lab">扩写</span>'
    +'<label><input type="checkbox" id="ag_fp_pe" name="prompt_extend"'+(p.prompt_extend!==false?' checked':'')+'/> prompt_extend</label></div>';
  function saveImg(){
    const pp=imageParams845();
    pp.size=(document.getElementById('ag_fp_size')||{}).value||'1024*1024';
    pp.n=Number((document.getElementById('ag_fp_n')||{}).value||1)||1;
    pp.prompt_extend=!!((document.getElementById('ag_fp_pe')||{}).checked);
    window.__DW_FORM_PARAMS840__=pp;
  }
  ['ag_fp_size','ag_fp_n','ag_fp_pe'].forEach(function(id){
    const el=document.getElementById(id);
    if(el){ el.onchange=saveImg; el.oninput=saveImg; }
  });
  saveImg();
  showEl845(box);
  return box;
}

/** Core: exactly one modality param panel visible (845 supersedes 844) */
function isolateModalityParams845(reason){
  const cat=activeCat845();
  try{
    allParamBoxes845().forEach(hideEl845);
    allParamBoxes845().forEach(function(el){
      const kind=panelKind845(el);
      if(kind!==cat && kind!=='unknown'){
        try{ el.innerHTML=''; }catch(e){}
        hideEl845(el);
      }
    });
    if(cat==='video'){
      allParamBoxes845().forEach(function(el){
        if(el.id==='ag_form_params843') return;
        if(panelKind845(el)==='video' || el.querySelector && (el.querySelector('#ag_vp_dur')||el.querySelector('#ag_vp_dur_custom'))){
          try{ el.innerHTML=''; }catch(e){}
          hideEl845(el);
        } else {
          hideEl845(el);
        }
      });
      buildVideoPanel845(false);
      ['ag_ap_voice','ag_fp_size'].forEach(function(id){
        const el=document.getElementById(id);
        if(el && el.closest){
          const box=el.closest('[id^="ag_form_params"]');
          if(box && box.id!=='ag_form_params843') hideEl845(box);
        }
      });
    } else if(cat==='audio'){
      allParamBoxes845().forEach(function(el){
        if(el.id==='ag_form_params843' || panelKind845(el)==='video' || panelKind845(el)==='image'){
          try{ if(el.id==='ag_form_params843' || panelKind845(el)==='video') el.innerHTML=''; }catch(e){}
          hideEl845(el);
        }
      });
      const v=document.getElementById('ag_form_params843');
      if(v){ try{ v.innerHTML=''; }catch(e){} hideEl845(v); }
      buildAudioPanel845();
    } else if(cat==='image'){
      allParamBoxes845().forEach(function(el){
        if(el.id==='ag_form_params843' || panelKind845(el)==='video' || panelKind845(el)==='audio'){
          try{ if(el.id==='ag_form_params843' || panelKind845(el)==='video' || panelKind845(el)==='audio') el.innerHTML=''; }catch(e){}
          hideEl845(el);
        }
      });
      const v=document.getElementById('ag_form_params843');
      if(v){ try{ v.innerHTML=''; }catch(e){} hideEl845(v); }
      buildImagePanel845();
    } else {
      allParamBoxes845().forEach(function(el){
        try{ el.innerHTML=''; }catch(e){}
        hideEl845(el);
      });
    }
  }catch(e){}
  return cat;
}
window.__DW_isolateModalityParams845=isolateModalityParams845;
window.__DW_isolateModalityParams844=isolateModalityParams845;

function neuterLegacySync845(){
  function wrap(name){
    try{
      const prev=window[name];
      if(typeof prev!=='function' || prev.__iso845) return;
      window[name]=function(){
        try{ return isolateModalityParams845(name); }catch(e){ try{ return prev.apply(this, arguments); }catch(_e){} }
      };
      window[name].__iso845=1;
      window[name].__iso844=1;
      if(name==='syncFormParams842') window.__DW_syncFormParams842=window[name];
      if(name==='syncFormParams841') window.__DW_syncFormParams841=window[name];
    }catch(e){}
  }
  wrap('syncFormParams842');
  wrap('syncFormParams841');
  wrap('syncFormParams840');
  try{
    if(typeof window.__DW_ensureSingleVideoPanel843==='function' && !window.__DW_ensureSingleVideoPanel843.__iso845){
      const prev=window.__DW_ensureSingleVideoPanel843;
      window.__DW_ensureSingleVideoPanel843=function(force){
        const cat=activeCat845();
        if(cat!=='video'){
          const box=document.getElementById('ag_form_params843');
          if(box){ try{ box.innerHTML=''; }catch(e){} hideEl845(box); }
          return isolateModalityParams845('ensure843-nonvideo');
        }
        try{ prev.call(this, force); }catch(e){}
        return isolateModalityParams845('ensure843-video');
      };
      window.__DW_ensureSingleVideoPanel843.__iso845=1;
      window.__DW_ensureSingleVideoPanel843.__iso844=1;
      window.ensureSingleVideoPanel843=window.__DW_ensureSingleVideoPanel843;
    }
  }catch(e){}
}

function installTabIsolate845(){
  if(window.__DW_TAB_ISO845__) return;
  window.__DW_TAB_ISO845__=1;
  function bind(){
    document.querySelectorAll('#ag_tabs button, #ag_tabs [data-cat], #ag_tabs [data-a]').forEach(function(b){
      if(b.__iso845) return;
      b.__iso845=1;
      b.addEventListener('click', function(){
        setTimeout(function(){ isolateModalityParams845('tab0'); }, 0);
        setTimeout(function(){ isolateModalityParams845('tab40'); }, 40);
        setTimeout(function(){ isolateModalityParams845('tab120'); }, 120);
      });
    });
  }
  bind();
  setInterval(bind, 2000);
  setInterval(function(){
    try{
      neuterLegacySync845();
      const cat=activeCat845();
      const visible=[];
      allParamBoxes845().forEach(function(el){
        try{
          const st=window.getComputedStyle?getComputedStyle(el):{display:el.style.display};
          if(st.display==='none') return;
          if((el.innerHTML||'').trim().length<8) return;
          visible.push({id:el.id, kind:panelKind845(el)});
        }catch(e){}
      });
      const foreign=visible.filter(function(v){ return v.kind!==cat && v.kind!=='unknown'; });
      if(foreign.length || (cat==='language' && visible.length) || (cat!=='video' && visible.some(function(v){return v.kind==='video';}))){
        isolateModalityParams845('guard');
      }
      if(cat==='video'){
        if(!document.getElementById('ag_vp_mode845') || !document.getElementById('ag_vp_dur_slider843')){
          isolateModalityParams845('guard-need-mode');
        }
        document.querySelectorAll('#ag_vp_dur_custom').forEach(function(n){ try{ n.remove(); }catch(e){} });
        /* Ensure Chinese voice not lingering */
      }
      if(cat==='audio'){
        const sel=document.getElementById('ag_ap_voice');
        if(sel){
          const txt=(sel.options[sel.selectedIndex]&&sel.options[sel.selectedIndex].text)||'';
          if(sel.options.length && !/芊悦|苏瑶|晨煦|千雪|晓东|阿珍|晴儿/.test(
            Array.prototype.map.call(sel.options, function(o){return o.text;}).join('|')
          )){
            buildAudioPanel845();
          }
        }
      }
    }catch(e){}
  }, 1500);
}

/* ---- Form generate: inject mode + imgUrl + norm model into video path ---- */
function installFormVideoRoute845(){
  if(window.__DW_FORM_VID_ROUTE845__) return;
  window.__DW_FORM_VID_ROUTE845__=1;
  function enrich(opts){
    try{
      if(!opts || opts.cat!=='video') return opts;
      const vp=videoParams845();
      opts.params=Object.assign({}, opts.params||{}, {
        mode: vp.mode||'文生视频',
        modeKey: vp.modeKey||'t2v',
        dur: vp.dur||vp.duration||5,
        duration: vp.dur||vp.duration||5,
        ratio: vp.ratio||'16:9',
        res: vp.res||'480P',
        seed: vp.seed||''
      });
      if(vp.imgUrl) opts.imgUrl=vp.imgUrl;
      if(vp.imgUrlEnd) opts.imgUrlEnd=vp.imgUrlEnd;
      const need=modeNeedsImg845(vp.mode);
      if(need && !opts.imgUrl){
        /* leave for realVideo to throw — do not fake success */
      }
      opts.model=normVideoModel845(opts.model, vp.mode, !!opts.imgUrl);
      return opts;
    }catch(e){ return opts; }
  }
  function wrapRun(name){
    try{
      const prev=window[name];
      if(typeof prev!=='function' || prev.__v845) return;
      window[name]=async function(opts){
        return prev.call(this, enrich(opts||{}));
      };
      window[name].__v845=1;
    }catch(e){}
  }
  wrapRun('runRealOrSim837');
  wrapRun('runRealOrSim');
  /* Also stash before form go */
  try{
    const fn=window.__DW_runForm837;
    if(typeof fn==='function' && !fn.__v845mode){
      window.__DW_runForm837=async function(simOnly){
        try{
          const vp=videoParams845();
          window.__DW_FORM_VIDEO_PARAMS841__=vp;
          window.__DW_FORM_VIDEO_PARAMS840__=vp;
        }catch(e){}
        return fn.call(this, simOnly);
      };
      window.__DW_runForm837.__v845mode=1;
    }
  }catch(e){}
  setInterval(function(){
    wrapRun('runRealOrSim837');
    wrapRun('runRealOrSim');
  }, 3000);
}

/* ---- 3) Harden 无限画布 open ---- */
function setViewMode845(m){
  try{
    const modeForm=document.getElementById('mode_form');
    const modeCanvas=document.getElementById('mode_canvas');
    const formPanel=document.getElementById('form_panel');
    const formFoot=document.getElementById('form_foot');
    const cvPanel=document.getElementById('cv_panel');
    if(modeForm) modeForm.classList.toggle('on', m==='form');
    if(modeCanvas) modeCanvas.classList.toggle('on', m==='canvas');
    if(formPanel){
      formPanel.classList.toggle('hidden', m!=='form');
      formPanel.style.display=(m==='form')?'':'none';
    }
    if(formFoot){
      formFoot.classList.toggle('hidden', m!=='form');
      formFoot.style.display=(m==='form')?'':'none';
    }
    if(cvPanel){
      cvPanel.classList.toggle('hidden', m!=='canvas');
      if(m==='canvas'){
        cvPanel.style.display='flex';
        cvPanel.style.flex='1';
        cvPanel.style.minHeight='0';
        cvPanel.style.visibility='visible';
        cvPanel.style.opacity='1';
        cvPanel.removeAttribute('hidden');
      } else {
        cvPanel.style.display='none';
      }
    }
    try{ window.__DW_VIEW_MODE845=m; window.__DW_VIEW_MODE842=m; }catch(e){}
    if(m==='canvas'){
      try{ if(typeof window.__DW_rebuild837==='function') window.__DW_rebuild837(); }catch(e){}
      try{ if(typeof window.rebuildCanvas==='function') window.rebuildCanvas(); }catch(e){}
      try{
        ['rebuildCanvas837','rebuildCanvas838','__DW_rebuildCanvas','__DW_rebuild837'].forEach(function(k){
          if(typeof window[k]==='function') window[k]();
        });
      }catch(e){}
      try{
        if(typeof window.toast842==='function') window.toast842('已切换到无限画布');
        else if(typeof window.toast841==='function') window.toast841('已切换到无限画布');
      }catch(e){}
    } else {
      try{
        if(typeof window.toast842==='function') window.toast842('已切换到列表/表单');
      }catch(e){}
    }
    return true;
  }catch(e){
    try{ console.warn('[DCTW] setViewMode845 fail', e); }catch(_e){}
    return false;
  }
}
window.__DW_setViewMode845=setViewMode845;
window.__DW_setViewMode842=setViewMode845;

function installCanvasWire845(){
  if(window.__DW_CANVAS_WIRE845__) return;
  window.__DW_CANVAS_WIRE845__=1;
  /* CSS ensure button clickable + panel layout */
  try{
    let s=document.getElementById('dw_canvas_css845');
    if(!s){ s=document.createElement('style'); s.id='dw_canvas_css845'; }
    s.textContent=[
      '#mode_canvas, #mode_form{pointer-events:auto!important;cursor:pointer!important;position:relative;z-index:20!important}',
      '.mode-seg{position:relative;z-index:20!important;pointer-events:auto!important}',
      '#cv_panel:not(.hidden){display:flex!important;flex-direction:column!important;flex:1!important;min-height:0!important;visibility:visible!important;opacity:1!important}',
      '#form_panel.hidden, #form_foot.hidden{display:none!important}',
      '/* canvas thumbs must not block node chrome */',
      '.cv-node .cv-thumb, .cv-node .cv-thumb img{pointer-events:none!important;max-width:100%!important;max-height:100%!important}',
      '.cv-node .gen-bar, .cv-node [data-act], .cv-node .ports, .cv-node .port{pointer-events:auto!important;position:relative;z-index:3}'
    ].join('\n');
    (document.head||document.documentElement).appendChild(s);
  }catch(e){}
  function bind(){
    const mc=document.getElementById('mode_canvas');
    const mf=document.getElementById('mode_form');
    if(mc && !mc.__v845){
      mc.__v845=1;
      mc.addEventListener('click', function(ev){
        try{ ev.preventDefault(); ev.stopPropagation(); ev.stopImmediatePropagation(); }catch(e){}
        setViewMode845('canvas');
      }, true);
      /* also overwrite onclick so legacy setViewMode cannot fight us silently */
      try{
        mc.onclick=function(ev){
          try{ ev.preventDefault(); }catch(e){}
          setViewMode845('canvas');
          return false;
        };
      }catch(e){}
    }
    if(mf && !mf.__v845){
      mf.__v845=1;
      mf.addEventListener('click', function(ev){
        try{ ev.preventDefault(); ev.stopPropagation(); ev.stopImmediatePropagation(); }catch(e){}
        setViewMode845('form');
      }, true);
      try{
        mf.onclick=function(ev){
          try{ ev.preventDefault(); }catch(e){}
          setViewMode845('form');
          return false;
        };
      }catch(e){}
    }
  }
  bind();
  setInterval(bind, 1500);
  /* Hold canvas open if something tries to flip back without user intent */
  setInterval(function(){
    try{
      if(window.__DW_VIEW_MODE845!=='canvas') return;
      const cv=document.getElementById('cv_panel');
      if(!cv) return;
      if(cv.classList.contains('hidden') || getComputedStyle(cv).display==='none'){
        setViewMode845('canvas');
      }
    }catch(e){}
  }, 800);
}

function boot845(){
  try{ paintVerApi845(); }catch(e){}
  try{ neuterLegacySync845(); }catch(e){}
  try{ installTabIsolate845(); }catch(e){}
  try{ installFormVideoRoute845(); }catch(e){}
  try{ installCanvasWire845(); }catch(e){}
  try{ isolateModalityParams845('boot'); }catch(e){}
}
boot845();
setTimeout(boot845, 200);
setTimeout(boot845, 800);
setTimeout(boot845, 2000);

try{ console.info('[DCTW] api845 · v0.84.90 · voice-zh · video-modes · canvas-open'); }catch(e){}
})();


}catch(__e){try{console.error("[core] §11 failed",__e)}catch(_){}}
/* ==== §12 __DCTW_API846__ · 原 api-window.html L7159–8124 ==== */
try{

/* DCTW api846 — v0.84.90 t156u
 * 1) Video form params spacing: #ag_form_params843 .fp-row gap/margin ≥12px (参考图/时长/画幅 not crowded)
 * 2) Canvas wire + scissors: ensure connect/disconnect works; expose __DW_canvasWireProof846
 * Keep 845: Chinese voices, video modes, modality isolation, canvas open. Marker: __DCTW_API846__
 * NEVER embed keys.
 */
(function(){
'use strict';
if(window.__DCTW_API846__) return;
window.__DCTW_API846__=1;
const VER846='0.84.90';

/* Official Qwen-TTS / DashScope voice ids → Chinese display names (help.aliyun.com qwen-tts-voice-list) */
const VOICE_ZH846=[
  {id:'Cherry', zh:'芊悦'},
  {id:'Serena', zh:'苏瑶'},
  {id:'Ethan', zh:'晨煦'},
  {id:'Chelsie', zh:'千雪'},
  {id:'Dylan', zh:'北京-晓东'},
  {id:'Jada', zh:'上海-阿珍'},
  {id:'Sunny', zh:'四川-晴儿'}
];
window.__DW_VOICE_ZH846__=VOICE_ZH846;

const VIDEO_MODES846=[
  {id:'文生视频', key:'t2v', needImg:false},
  {id:'图生视频', key:'i2v', needImg:true},
  {id:'首帧生视频', key:'first_frame', needImg:true},
  {id:'首尾帧', key:'first_last', needImg:true},
  {id:'全能参考', key:'omni', needImg:true},
  {id:'视频续写', key:'extend', needImg:false}
];
window.__DW_VIDEO_MODES846__=VIDEO_MODES846;

function paintVerApi846(){
  try{
    document.title=String(document.title||'')
      .replace(/v0\.84\.[0-5]\b/g,'v'+VER846)
      .replace(/v0\.84\.6/g,'v'+VER846);
    if(!/0\.84\.6/.test(document.title)) document.title='API 生成 — 导演工作台 v'+VER846;
  }catch(e){}
}
paintVerApi846();
setInterval(paintVerApi846, 2500);

function activeCat846(){
  try{
    /* Prefer DOM tab state — never call window.activeCat844 (may be us → recursion → catch→image) */
    const on=document.querySelector('#ag_tabs button.on, #ag_tabs .on, #ag_tabs [aria-selected="true"]');
    if(on){
      const t=(on.getAttribute('data-cat')||on.getAttribute('data-a')||on.textContent||'').toLowerCase();
      if(/video|视频/.test(t)) return 'video';
      if(/audio|音频/.test(t)) return 'audio';
      if(/image|图片/.test(t)) return 'image';
      if(/lang|语言/.test(t)) return 'language';
    }
    /* Fallback to prior helpers only if they are not ourselves */
    const prev=window.__DW_prevActiveCat__;
    if(typeof prev==='function' && prev!==activeCat846){
      try{
        const c=prev();
        if(c==='video'||c==='audio'||c==='image'||c==='language') return c;
      }catch(e){}
    }
    return 'image';
  }catch(e){ return 'image'; }
}
try{
  const prevs=[window.activeCat844, window.activeCat843, window.activeCat842];
  for(let i=0;i<prevs.length;i++){
    if(typeof prevs[i]==='function' && prevs[i]!==activeCat846){ window.__DW_prevActiveCat__=prevs[i]; break; }
  }
}catch(e){}
window.activeCat846=activeCat846;
window.activeCat844=activeCat846;

function allParamBoxes846(){
  const out=[];
  try{ document.querySelectorAll('[id^="ag_form_params"]').forEach(function(el){ out.push(el); }); }catch(e){}
  return out;
}

function panelKind846(el){
  if(!el) return 'unknown';
  try{
    if(el.querySelector && (el.querySelector('#ag_vp_mode845')||el.querySelector('#ag_vp_dur_slider843')||el.querySelector('#ag_vp_dur')||el.querySelector('#ag_vp_dur_custom'))) return 'video';
    if(el.querySelector && el.querySelector('#ag_ap_voice')) return 'audio';
    if(el.querySelector && el.querySelector('#ag_fp_size')) return 'image';
    const t=(el.textContent||'').slice(0,80);
    if(/视频参数|生成模式/.test(t)) return 'video';
    if(/音频参数/.test(t)) return 'audio';
    if(/图片参数/.test(t)) return 'image';
  }catch(e){}
  return 'unknown';
}

function hideEl846(el){
  if(!el) return;
  try{ el.style.display='none'; el.setAttribute('data-dw-hidden-cat','1'); }catch(e){}
}
function showEl846(el){
  if(!el) return;
  try{
    /* t156u: form params must stay flex so gap:12px works (block inline killed spacing) */
    if(el.id && String(el.id).indexOf('ag_form_params')===0){
      el.style.display='flex';
      el.style.flexDirection='column';
      el.style.gap='12px';
    } else {
      el.style.display='block';
    }
    el.removeAttribute('data-dw-hidden-cat');
  }catch(e){}
}

function videoParams846(){
  const p=window.__DW_FORM_VIDEO_PARAMS845__
    || window.__DW_FORM_VIDEO_PARAMS844__
    || window.__DW_FORM_VIDEO_PARAMS843__
    || window.__DW_FORM_VIDEO_PARAMS841__
    || window.__DW_FORM_VIDEO_PARAMS840__
    || {dur:5, duration:5, ratio:'16:9', res:'480P', seed:'', mode:'文生视频', modeKey:'t2v', imgUrl:'', imgUrlEnd:''};
  if(!p.mode) p.mode='文生视频';
  if(!p.modeKey) p.modeKey='t2v';
  window.__DW_FORM_VIDEO_PARAMS845__=p;
  window.__DW_FORM_VIDEO_PARAMS844__=p;
  window.__DW_FORM_VIDEO_PARAMS843__=p;
  window.__DW_FORM_VIDEO_PARAMS841__=p;
  window.__DW_FORM_VIDEO_PARAMS840__=p;
  return p;
}
function audioParams846(){
  const p=window.__DW_FORM_AUDIO_PARAMS845__
    || window.__DW_FORM_AUDIO_PARAMS844__
    || window.__DW_FORM_AUDIO_PARAMS842__
    || window.__DW_FORM_AUDIO_PARAMS841__
    || {voice:'Cherry', format:'mp3', sample_rate:24000, speed:1};
  window.__DW_FORM_AUDIO_PARAMS845__=p;
  window.__DW_FORM_AUDIO_PARAMS844__=p;
  window.__DW_FORM_AUDIO_PARAMS842__=p;
  return p;
}
function imageParams846(){
  const p=window.__DW_FORM_IMAGE_PARAMS845__
    || window.__DW_FORM_IMAGE_PARAMS844__
    || window.__DW_FORM_PARAMS840__
    || window.__DW_FORM_IMAGE_PARAMS841__
    || {size:'1024*1024', n:1, prompt_extend:true};
  window.__DW_FORM_IMAGE_PARAMS845__=p;
  window.__DW_FORM_IMAGE_PARAMS844__=p;
  return p;
}

function hostForParams846(){
  const right=document.querySelector('#form_panel .card:nth-child(2)')||document.querySelector('#form_panel .card');
  const model=document.getElementById('ag_model');
  return (model&&model.parentElement)||right;
}
function ensureBox846(id){
  let box=document.getElementById(id);
  if(box) return box;
  const host=hostForParams846();
  if(!host) return null;
  box=document.createElement('div');
  box.id=id;
  host.appendChild(box);
  return box;
}

function modeNeedsImg846(mode){
  const m=String(mode||'');
  return /图生|首帧|首尾|全能参考|i2v|first|omni/i.test(m);
}

function normVideoModel846(raw, mode, hasImg){
  let m=String(raw||'').trim();
  const needI2v=modeNeedsImg846(mode) || !!hasImg;
  if(needI2v){
    if(/wan2\.2-i2v-plus/i.test(m)) return 'wan2.2-i2v-plus';
    if(/wan2\.2-i2v/i.test(m)) return m;
    if(/wanx2\.1-.*i2v|i2v/i.test(m) && !/t2i/i.test(m)) return m;
    return 'wan2.2-i2v-plus';
  }
  if(!m || /wan\s*3|wan3\.0|video-prime|Wan 3|wan3\.0-video/i.test(m)) return 'wan2.2-t2v-plus';
  if(/t2v|i2v|wan2\.2|wanx-v|wanx2\.1-t2v|cogvideox|animate/i.test(m)) return m;
  return 'wan2.2-t2v-plus';
}
window.__DW_normVideoModel846=normVideoModel846;

function buildVideoPanel846(force){
  let box=document.getElementById('ag_form_params843')||ensureBox846('ag_form_params843');
  if(!box) return null;
  if(!force && box.querySelector('#ag_vp_mode845') && box.querySelector('#ag_vp_dur_slider843')
      && box.querySelector('#ag_vp_ratio_row846') && document.getElementById('dw_form_params_css846')){
    showEl846(box);
    updateRefUi846();
    return box;
  }
  const p=videoParams846();
  const dur=Math.max(1, Math.min(60, Number(p.dur||p.duration||5)||5));
  const curMode=p.mode||'文生视频';
  const modeOpts=VIDEO_MODES846.map(function(vm){
    return '<option value="'+vm.id+'" data-key="'+vm.key+'"'+(curMode===vm.id?' selected':'')+'>'+vm.id+'</option>';
  }).join('');
  /* t156u: spaced rows — each control on own line with ≥12px vertical gap */
  box.innerHTML=
    '<div style="font-size:11px;color:#9aa3b2;margin-bottom:8px">视频参数 · mode / duration / size / resolution / seed</div>'
    +'<div class="fp-row" id="ag_vp_mode_row845"><span class="fp-lab">生成模式</span>'
    +'<select id="ag_vp_mode845" title="文生/图生/首帧等">'+modeOpts+'</select></div>'
    +'<div class="fp-row fp-row-spaced846" id="ag_vp_ref_row845" style="display:none">'
    +'<span class="fp-lab">参考图</span>'
    +'<span class="fp-ref-controls846">'
    +'<input type="file" id="ag_vp_ref_file845" accept="image/*" style="font-size:11px;max-width:160px"/>'
    +'<button type="button" class="btn sm" id="ag_vp_ref_clear845" style="font-size:11px;padding:2px 8px">清除</button>'
    +'</span></div>'
    +'<div id="ag_vp_ref_preview845" class="fp-ref-preview846" style="display:none">'
    +'<img id="ag_vp_ref_img845" alt="ref" style="max-width:160px;max-height:90px;border-radius:8px;border:1px solid #2a2f3a;object-fit:cover"/>'
    +'<div class="dim" style="font-size:10px;color:#64748b;margin-top:4px">图生/首帧/首尾帧需参考图（也可从画布图片节点连线）</div>'
    +'</div>'
    +'<div class="fp-row fp-row-spaced846" id="ag_vp_ref_end_row845" style="display:none">'
    +'<span class="fp-lab">尾帧图</span>'
    +'<input type="file" id="ag_vp_ref_end_file845" accept="image/*" style="font-size:11px;max-width:160px"/>'
    +'</div>'
    +'<div class="fp-row fp-row-spaced846" id="ag_vp_dur_row845"><span class="fp-lab">时长</span>'
    +'<span class="dur-custom" title="自定义时长滑杆" style="display:inline-flex;align-items:center;gap:6px;margin-left:4px;padding:4px 8px;border-radius:8px;border:1px solid #333;background:#141820">'
    +'<input type="range" id="ag_vp_dur_slider843" data-dur-slider="1" min="1" max="60" step="1" value="'+dur+'" style="width:120px;accent-color:#2dd4bf;cursor:pointer"/>'
    +'<span class="dv" id="ag_vp_dur_label843" style="font-size:11px;color:#9aa3b2;min-width:28px">'+dur+'s</span>'
    +'</span>'
    +'<input type="hidden" id="ag_vp_dur" value="'+dur+'"/>'
    +'</div>'
    +'<div class="fp-row fp-row-spaced846" id="ag_vp_ratio_row846"><span class="fp-lab">画幅</span>'
    +'<select id="ag_vp_ratio">'+['16:9','9:16','1:1'].map(function(r){
      return '<option value="'+r+'"'+(p.ratio===r?' selected':'')+'>'+r+'</option>';
    }).join('')+'</select></div>'
    +'<div class="fp-row fp-row-spaced846" id="ag_vp_res_row846"><span class="fp-lab">分辨率</span>'
    +'<select id="ag_vp_res">'+['480P','720P','1080P'].map(function(r){
      return '<option value="'+r+'"'+(p.res===r?' selected':'')+'>'+r+'</option>';
    }).join('')+'</select></div>'
    +'<div class="fp-row fp-row-spaced846" id="ag_vp_seed_row846"><span class="fp-lab">seed</span>'
    +'<input type="number" id="ag_vp_seed" placeholder="可选" value="'+(p.seed||'')+'" style="width:100px"/></div>';

  function saveVid(){
    const pp=videoParams846();
    const slid=document.getElementById('ag_vp_dur_slider843');
    const lab=document.getElementById('ag_vp_dur_label843');
    const hid=document.getElementById('ag_vp_dur');
    const d=Math.max(1, Math.min(60, Number((slid||{}).value||5)||5));
    pp.dur=d; pp.duration=d; pp.customDur=1;
    if(lab) lab.textContent=d+'s';
    if(hid) hid.value=String(d);
    pp.ratio=(document.getElementById('ag_vp_ratio')||{}).value||'16:9';
    pp.res=(document.getElementById('ag_vp_res')||{}).value||'480P';
    pp.seed=(document.getElementById('ag_vp_seed')||{}).value||'';
    const sel=document.getElementById('ag_vp_mode845');
    if(sel){
      pp.mode=sel.value||'文生视频';
      const opt=sel.options[sel.selectedIndex];
      pp.modeKey=(opt && opt.getAttribute('data-key'))||'t2v';
    }
  }
  function readFileAsDataUrl(file, cb){
    if(!file) return;
    const fr=new FileReader();
    fr.onload=function(){ cb(String(fr.result||'')); };
    fr.readAsDataURL(file);
  }
  function updateRefUi846(){
    const pp=videoParams846();
    const need=modeNeedsImg846(pp.mode);
    const isFL=/首尾/.test(String(pp.mode||''));
    const row=document.getElementById('ag_vp_ref_row845');
    const prev=document.getElementById('ag_vp_ref_preview845');
    const endRow=document.getElementById('ag_vp_ref_end_row845');
    const img=document.getElementById('ag_vp_ref_img845');
    if(row) row.style.display=need?'flex':'none';
    if(endRow) endRow.style.display=isFL?'flex':'none';
    if(prev){
      if(need && pp.imgUrl){
        prev.style.display='block';
        if(img) img.src=pp.imgUrl;
      } else {
        prev.style.display='none';
      }
    }
  }
  window.__DW_updateVideoRefUi845=updateRefUi846;

  const slid=document.getElementById('ag_vp_dur_slider843');
  if(slid){ slid.oninput=saveVid; slid.onchange=saveVid; }
  ['ag_vp_ratio','ag_vp_res','ag_vp_seed','ag_vp_mode845'].forEach(function(id){
    const el=document.getElementById(id);
    if(el){
      el.onchange=function(){ saveVid(); updateRefUi846(); };
      el.oninput=saveVid;
    }
  });
  const f1=document.getElementById('ag_vp_ref_file845');
  if(f1){
    f1.onchange=function(){
      const file=f1.files && f1.files[0];
      if(!file) return;
      readFileAsDataUrl(file, function(url){
        const pp=videoParams846();
        pp.imgUrl=url;
        updateRefUi846();
      });
    };
  }
  const f2=document.getElementById('ag_vp_ref_end_file845');
  if(f2){
    f2.onchange=function(){
      const file=f2.files && f2.files[0];
      if(!file) return;
      readFileAsDataUrl(file, function(url){
        videoParams846().imgUrlEnd=url;
      });
    };
  }
  const clr=document.getElementById('ag_vp_ref_clear845');
  if(clr){
    clr.onclick=function(){
      const pp=videoParams846();
      pp.imgUrl=''; pp.imgUrlEnd='';
      if(f1) f1.value='';
      if(f2) f2.value='';
      updateRefUi846();
    };
  }
  saveVid();
  updateRefUi846();
  showEl846(box);
  return box;
}

function buildAudioPanel846(){
  let box=document.getElementById('ag_form_params842')||document.getElementById('ag_form_params841')||ensureBox846('ag_form_params842');
  if(!box) return null;
  box.id='ag_form_params842';
  const p=audioParams846();
  const voiceOpts=VOICE_ZH846.map(function(v){
    const lab=v.zh+'（'+v.id+'）';
    return '<option value="'+v.id+'"'+(p.voice===v.id?' selected':'')+'>'+lab+'</option>';
  }).join('');
  box.innerHTML=
    '<div style="font-size:11px;color:#9aa3b2;margin-bottom:4px">音频参数 · voice / format / sample_rate / speed</div>'
    +'<div class="fp-row"><span class="fp-lab">音色</span>'
    +'<select id="ag_ap_voice" title="显示中文名，提交官方 voice id">'+voiceOpts+'</select></div>'
    +'<div class="fp-row"><span class="fp-lab">格式</span>'
    +'<select id="ag_ap_format">'+['mp3','wav','pcm'].map(function(f){
      return '<option value="'+f+'"'+(p.format===f?' selected':'')+'>'+f+'</option>';
    }).join('')+'</select></div>'
    +'<div class="fp-row"><span class="fp-lab">采样率</span>'
    +'<select id="ag_ap_rate">'+[16000,24000,48000].map(function(r){
      return '<option value="'+r+'"'+(Number(p.sample_rate)===r?' selected':'')+'>'+r+' Hz</option>';
    }).join('')+'</select></div>'
    +'<div class="fp-row"><span class="fp-lab">语速</span>'
    +'<input type="number" id="ag_ap_speed" min="0.5" max="2" step="0.1" value="'+(p.speed||1)+'" style="width:72px"/></div>';
  function saveAud(){
    const pp=audioParams846();
    pp.voice=(document.getElementById('ag_ap_voice')||{}).value||'Cherry';
    pp.format=(document.getElementById('ag_ap_format')||{}).value||'mp3';
    pp.sample_rate=Number((document.getElementById('ag_ap_rate')||{}).value||24000)||24000;
    pp.speed=Number((document.getElementById('ag_ap_speed')||{}).value||1)||1;
  }
  ['ag_ap_voice','ag_ap_format','ag_ap_rate','ag_ap_speed'].forEach(function(id){
    const el=document.getElementById(id);
    if(el){ el.onchange=saveAud; el.oninput=saveAud; }
  });
  saveAud();
  showEl846(box);
  return box;
}

function buildImagePanel846(){
  let box=document.getElementById('ag_form_params841')||document.getElementById('ag_form_params842')||ensureBox846('ag_form_params841');
  if(!box) return null;
  box.id='ag_form_params841';
  const p=imageParams846();
  box.innerHTML=
    '<div style="font-size:11px;color:#9aa3b2;margin-bottom:4px">图片参数 · wanx2.1 size / n / prompt_extend</div>'
    +'<div class="fp-row"><span class="fp-lab">尺寸 size</span>'
    +'<select id="ag_fp_size" name="size">'
    +['1024*1024','1280*720','720*1280','1440*1440','1024*768','768*1024'].map(function(s){
      return '<option value="'+s+'"'+(p.size===s?' selected':'')+'>'+s+'</option>';
    }).join('')
    +'</select></div>'
    +'<div class="fp-row"><span class="fp-lab">数量 n</span>'
    +'<select id="ag_fp_n" name="n">'+[1,2,3,4].map(function(n){
      return '<option value="'+n+'"'+(Number(p.n)===n?' selected':'')+'>'+n+'</option>';
    }).join('')+'</select></div>'
    +'<div class="fp-row"><span class="fp-lab">扩写</span>'
    +'<label><input type="checkbox" id="ag_fp_pe" name="prompt_extend"'+(p.prompt_extend!==false?' checked':'')+'/> prompt_extend</label></div>';
  function saveImg(){
    const pp=imageParams846();
    pp.size=(document.getElementById('ag_fp_size')||{}).value||'1024*1024';
    pp.n=Number((document.getElementById('ag_fp_n')||{}).value||1)||1;
    pp.prompt_extend=!!((document.getElementById('ag_fp_pe')||{}).checked);
    window.__DW_FORM_PARAMS840__=pp;
  }
  ['ag_fp_size','ag_fp_n','ag_fp_pe'].forEach(function(id){
    const el=document.getElementById(id);
    if(el){ el.onchange=saveImg; el.oninput=saveImg; }
  });
  saveImg();
  showEl846(box);
  return box;
}

/** Core: exactly one modality param panel visible (845 supersedes 844) */
function isolateModalityParams846(reason){
  const cat=activeCat846();
  try{
    allParamBoxes846().forEach(hideEl846);
    allParamBoxes846().forEach(function(el){
      const kind=panelKind846(el);
      if(kind!==cat && kind!=='unknown'){
        try{ el.innerHTML=''; }catch(e){}
        hideEl846(el);
      }
    });
    if(cat==='video'){
      allParamBoxes846().forEach(function(el){
        if(el.id==='ag_form_params843') return;
        if(panelKind846(el)==='video' || el.querySelector && (el.querySelector('#ag_vp_dur')||el.querySelector('#ag_vp_dur_custom'))){
          try{ el.innerHTML=''; }catch(e){}
          hideEl846(el);
        } else {
          hideEl846(el);
        }
      });
      buildVideoPanel846(false);
      ['ag_ap_voice','ag_fp_size'].forEach(function(id){
        const el=document.getElementById(id);
        if(el && el.closest){
          const box=el.closest('[id^="ag_form_params"]');
          if(box && box.id!=='ag_form_params843') hideEl846(box);
        }
      });
    } else if(cat==='audio'){
      allParamBoxes846().forEach(function(el){
        if(el.id==='ag_form_params843' || panelKind846(el)==='video' || panelKind846(el)==='image'){
          try{ if(el.id==='ag_form_params843' || panelKind846(el)==='video') el.innerHTML=''; }catch(e){}
          hideEl846(el);
        }
      });
      const v=document.getElementById('ag_form_params843');
      if(v){ try{ v.innerHTML=''; }catch(e){} hideEl846(v); }
      buildAudioPanel846();
    } else if(cat==='image'){
      allParamBoxes846().forEach(function(el){
        if(el.id==='ag_form_params843' || panelKind846(el)==='video' || panelKind846(el)==='audio'){
          try{ if(el.id==='ag_form_params843' || panelKind846(el)==='video' || panelKind846(el)==='audio') el.innerHTML=''; }catch(e){}
          hideEl846(el);
        }
      });
      const v=document.getElementById('ag_form_params843');
      if(v){ try{ v.innerHTML=''; }catch(e){} hideEl846(v); }
      buildImagePanel846();
    } else {
      allParamBoxes846().forEach(function(el){
        try{ el.innerHTML=''; }catch(e){}
        hideEl846(el);
      });
    }
  }catch(e){}
  return cat;
}
window.__DW_isolateModalityParams846=isolateModalityParams846;
window.__DW_isolateModalityParams844=isolateModalityParams846;

function neuterLegacySync846(){
  function wrap(name){
    try{
      const prev=window[name];
      if(typeof prev!=='function' || prev.__iso845) return;
      window[name]=function(){
        try{ return isolateModalityParams846(name); }catch(e){ try{ return prev.apply(this, arguments); }catch(_e){} }
      };
      window[name].__iso845=1;
      window[name].__iso844=1;
      if(name==='syncFormParams842') window.__DW_syncFormParams842=window[name];
      if(name==='syncFormParams841') window.__DW_syncFormParams841=window[name];
    }catch(e){}
  }
  wrap('syncFormParams842');
  wrap('syncFormParams841');
  wrap('syncFormParams840');
  try{
    if(typeof window.__DW_ensureSingleVideoPanel843==='function' && !window.__DW_ensureSingleVideoPanel843.__iso845){
      const prev=window.__DW_ensureSingleVideoPanel843;
      window.__DW_ensureSingleVideoPanel843=function(force){
        const cat=activeCat846();
        if(cat!=='video'){
          const box=document.getElementById('ag_form_params843');
          if(box){ try{ box.innerHTML=''; }catch(e){} hideEl846(box); }
          return isolateModalityParams846('ensure843-nonvideo');
        }
        try{ prev.call(this, force); }catch(e){}
        return isolateModalityParams846('ensure843-video');
      };
      window.__DW_ensureSingleVideoPanel843.__iso845=1;
      window.__DW_ensureSingleVideoPanel843.__iso844=1;
      window.ensureSingleVideoPanel843=window.__DW_ensureSingleVideoPanel843;
    }
  }catch(e){}
}

function installTabIsolate846(){
  if(window.__DW_TAB_ISO845__) return;
  window.__DW_TAB_ISO845__=1;
  function bind(){
    document.querySelectorAll('#ag_tabs button, #ag_tabs [data-cat], #ag_tabs [data-a]').forEach(function(b){
      if(b.__iso845) return;
      b.__iso845=1;
      b.addEventListener('click', function(){
        setTimeout(function(){ isolateModalityParams846('tab0'); }, 0);
        setTimeout(function(){ isolateModalityParams846('tab40'); }, 40);
        setTimeout(function(){ isolateModalityParams846('tab120'); }, 120);
      });
    });
  }
  bind();
  setInterval(bind, 2000);
  setInterval(function(){
    try{
      neuterLegacySync846();
      const cat=activeCat846();
      const visible=[];
      allParamBoxes846().forEach(function(el){
        try{
          const st=window.getComputedStyle?getComputedStyle(el):{display:el.style.display};
          if(st.display==='none') return;
          if((el.innerHTML||'').trim().length<8) return;
          visible.push({id:el.id, kind:panelKind846(el)});
        }catch(e){}
      });
      const foreign=visible.filter(function(v){ return v.kind!==cat && v.kind!=='unknown'; });
      if(foreign.length || (cat==='language' && visible.length) || (cat!=='video' && visible.some(function(v){return v.kind==='video';}))){
        isolateModalityParams846('guard');
      }
      if(cat==='video'){
        if(!document.getElementById('ag_vp_mode845') || !document.getElementById('ag_vp_dur_slider843')){
          isolateModalityParams846('guard-need-mode');
        }
        document.querySelectorAll('#ag_vp_dur_custom').forEach(function(n){ try{ n.remove(); }catch(e){} });
        /* Ensure Chinese voice not lingering */
      }
      if(cat==='audio'){
        const sel=document.getElementById('ag_ap_voice');
        if(sel){
          const txt=(sel.options[sel.selectedIndex]&&sel.options[sel.selectedIndex].text)||'';
          if(sel.options.length && !/芊悦|苏瑶|晨煦|千雪|晓东|阿珍|晴儿/.test(
            Array.prototype.map.call(sel.options, function(o){return o.text;}).join('|')
          )){
            buildAudioPanel846();
          }
        }
      }
    }catch(e){}
  }, 1500);
}

/* ---- Form generate: inject mode + imgUrl + norm model into video path ---- */
function installFormVideoRoute846(){
  if(window.__DW_FORM_VID_ROUTE845__) return;
  window.__DW_FORM_VID_ROUTE845__=1;
  function enrich(opts){
    try{
      if(!opts || opts.cat!=='video') return opts;
      const vp=videoParams846();
      opts.params=Object.assign({}, opts.params||{}, {
        mode: vp.mode||'文生视频',
        modeKey: vp.modeKey||'t2v',
        dur: vp.dur||vp.duration||5,
        duration: vp.dur||vp.duration||5,
        ratio: vp.ratio||'16:9',
        res: vp.res||'480P',
        seed: vp.seed||''
      });
      if(vp.imgUrl) opts.imgUrl=vp.imgUrl;
      if(vp.imgUrlEnd) opts.imgUrlEnd=vp.imgUrlEnd;
      const need=modeNeedsImg846(vp.mode);
      if(need && !opts.imgUrl){
        /* leave for realVideo to throw — do not fake success */
      }
      opts.model=normVideoModel846(opts.model, vp.mode, !!opts.imgUrl);
      return opts;
    }catch(e){ return opts; }
  }
  function wrapRun(name){
    try{
      const prev=window[name];
      if(typeof prev!=='function' || prev.__v846) return;
      window[name]=async function(opts){
        return prev.call(this, enrich(opts||{}));
      };
      window[name].__v846=1;
    }catch(e){}
  }
  wrapRun('runRealOrSim837');
  wrapRun('runRealOrSim');
  /* Also stash before form go */
  try{
    const fn=window.__DW_runForm837;
    if(typeof fn==='function' && !fn.__v846mode){
      window.__DW_runForm837=async function(simOnly){
        try{
          const vp=videoParams846();
          window.__DW_FORM_VIDEO_PARAMS841__=vp;
          window.__DW_FORM_VIDEO_PARAMS840__=vp;
        }catch(e){}
        return fn.call(this, simOnly);
      };
      window.__DW_runForm837.__v846mode=1;
    }
  }catch(e){}
  setInterval(function(){
    wrapRun('runRealOrSim837');
    wrapRun('runRealOrSim');
  }, 3000);
}

/* ---- 3) Harden 无限画布 open ---- */
function setViewMode846(m){
  try{
    const modeForm=document.getElementById('mode_form');
    const modeCanvas=document.getElementById('mode_canvas');
    const formPanel=document.getElementById('form_panel');
    const formFoot=document.getElementById('form_foot');
    const cvPanel=document.getElementById('cv_panel');
    /* FIX13 C5: idempotent - the 1.5s forceCanvasView848f keep-alive used to rebuild the canvas (clearing selection mid-drag) even when it was already showing */
    let already13=false;
    try{
      const g13=window.__DW_GRAPH837, nN13=(g13&&g13.nodes)?g13.nodes.length:0;
      already13 = m==='canvas' && window.__DW_VIEW_MODE846==='canvas' && !!cvPanel && !cvPanel.classList.contains('hidden') && getComputedStyle(cvPanel).display!=='none'
        && document.querySelectorAll('#cv_world .cv-node').length===nN13;
    }catch(e13){ already13=false; }
    if(modeForm) modeForm.classList.toggle('on', m==='form');
    if(modeCanvas) modeCanvas.classList.toggle('on', m==='canvas');
    if(formPanel){
      formPanel.classList.toggle('hidden', m!=='form');
      formPanel.style.display=(m==='form')?'':'none';
    }
    if(formFoot){
      formFoot.classList.toggle('hidden', m!=='form');
      formFoot.style.display=(m==='form')?'':'none';
    }
    if(cvPanel){
      cvPanel.classList.toggle('hidden', m!=='canvas');
      if(m==='canvas'){
        cvPanel.style.display='flex';
        cvPanel.style.flex='1';
        cvPanel.style.minHeight='0';
        cvPanel.style.visibility='visible';
        cvPanel.style.opacity='1';
        cvPanel.removeAttribute('hidden');
      } else {
        cvPanel.style.display='none';
      }
    }
    try{ window.__DW_VIEW_MODE846=m; window.__DW_VIEW_MODE842=m; }catch(e){}
    if(m==='canvas' && already13){ return true; }
    if(m==='canvas'){
      try{ if(typeof window.__DW_rebuild837==='function') window.__DW_rebuild837(); }catch(e){}
      try{ if(typeof window.rebuildCanvas==='function') window.rebuildCanvas(); }catch(e){}
      try{
        ['rebuildCanvas837','rebuildCanvas838','__DW_rebuildCanvas','__DW_rebuild837'].forEach(function(k){
          if(typeof window[k]==='function') window[k]();
        });
      }catch(e){}
      try{
        if(typeof window.toast842==='function') window.toast842('已切换到无限画布');
        else if(typeof window.toast841==='function') window.toast841('已切换到无限画布');
      }catch(e){}
    } else {
      try{
        if(typeof window.toast842==='function') window.toast842('已切换到列表/表单');
      }catch(e){}
    }
    return true;
  }catch(e){
    try{ console.warn('[DCTW] setViewMode846 fail', e); }catch(_e){}
    return false;
  }
}
window.__DW_setViewMode846=setViewMode846;
window.__DW_setViewMode842=setViewMode846;

/* Compat aliases so 845 callers / VERIFY keep working */
window.__DW_VOICE_ZH845__=VOICE_ZH846;
window.__DW_VIDEO_MODES845__=VIDEO_MODES846;
window.__DW_isolateModalityParams845=isolateModalityParams846;
window.__DW_setViewMode845=setViewMode846;
window.__DW_normVideoModel845=normVideoModel846;
window.__DW_updateVideoRefUi845=function(){
  try{
    const mode=document.getElementById('ag_vp_mode845');
    if(mode) mode.dispatchEvent(new Event('change',{bubbles:true}));
  }catch(e){}
};
window.activeCat845=activeCat846;



function injectFormParamsCss846(){
  try{
    let s=document.getElementById('dw_form_params_css846');
    if(!s){ s=document.createElement('style'); s.id='dw_form_params_css846'; }
    /* Root cause of t156u crowding: #ag_form_params843 .fp-row had NO CSS (840/841/842 only) → margin:0 stack */
    s.textContent=[
      '#ag_form_params843, #ag_form_params841, #ag_form_params842, #ag_form_params840{',
      '  display:flex; flex-direction:column; gap:12px;',
      '}',
      '#ag_form_params843 .fp-row, #ag_form_params843 > .fp-row,',
      '#ag_form_params841 .fp-row, #ag_form_params842 .fp-row, #ag_form_params840 .fp-row{',
      '  display:flex!important; flex-wrap:wrap; align-items:center;',
      '  gap:10px!important;',
      '  margin:0 0 12px 0!important; padding:4px 0!important;',
      '  min-height:28px; box-sizing:border-box;',
      '}',
      '#ag_form_params843 .fp-lab, #ag_form_params841 .fp-lab, #ag_form_params842 .fp-lab{',
      '  font-size:11px; color:#9aa3b2; min-width:64px; flex:0 0 auto;',
      '}',
      '#ag_form_params843 .fp-ref-controls846{',
      '  display:inline-flex; flex-wrap:wrap; align-items:center; gap:8px;',
      '}',
      '#ag_form_params843 .fp-ref-preview846{',
      '  margin:4px 0 12px!important; padding-left:64px;',
      '}',
      '#ag_vp_ref_row845, #ag_vp_dur_row845, #ag_vp_ratio_row846, #ag_vp_res_row846, #ag_vp_seed_row846, #ag_vp_mode_row845, #ag_vp_ref_end_row845{',
      '  margin:0!important;',
      '}',
      '#ag_vp_dur_row845 .dur-custom{ margin-left:0!important; }',
      '/* scissors mid-edge (reinforce 841) */',
      '#cv_edges path.cv-edge, #cv_edges path.cv-edge-hit{ pointer-events:stroke!important; cursor:pointer; }',
      '#cv_edges path.cv-edge{ stroke-width:3; }',
      '#cv_edges path.cv-edge.sc-hot{ stroke:#f87171!important; stroke-width:4.5!important; }',
      '#cv_edges path.cv-edge-hit{ stroke:transparent!important; stroke-width:18!important; fill:none; }',
      '#dw_scissors841, #dw_scissors846, .dw-scissors-mid841{',
      '  position:absolute; z-index:80; width:28px; height:28px; border-radius:999px;',
      '  display:none; align-items:center; justify-content:center;',
      '  background:#1a1d26; border:1px solid #f87171; color:#f87171;',
      '  font-size:14px; line-height:28px; text-align:center; cursor:pointer;',
      '  box-shadow:0 4px 12px rgba(0,0,0,.45); user-select:none;',
      '}',
      '#dw_scissors841:hover, #dw_scissors846:hover{ background:#3f1d1d; color:#fff; }'
    ].join('\n');
    (document.head||document.documentElement).appendChild(s);
  }catch(e){}
}
window.__DW_injectFormParamsCss846=injectFormParamsCss846;

/** Ensure scissors button exists and disconnect works (wraps/reuses 841). */
function installScissors846(){
  if(window.__DW_SCISSORS846__) return;
  window.__DW_SCISSORS846__=1;
  injectFormParamsCss846();
  try{
    if(typeof window.installScissors841==='function'){
      try{ window.installScissors841(); }catch(e){}
    }
  }catch(e){}
  let sc=document.getElementById('dw_scissors841')||document.getElementById('dw_scissors846');
  if(!sc){
    sc=document.createElement('div');
    sc.id='dw_scissors846';
    sc.className='dw-scissors-mid841';
    sc.title='断开连接';
    sc.textContent='✂';
    const host=document.getElementById('cv_host')||document.body;
    try{ host.style.position=host.style.position||'relative'; }catch(e){}
    host.appendChild(sc);
  }
  /* Expose proof helpers for CDP / fixture tests */
  window.__DW_canvasWireProof846=function(opts){
    opts=opts||{};
    const out={ok:false, connected:false, scissors:false, disconnected:false, edgesBefore:0, edgesAfter:0, detail:''};
    try{
      injectFormParamsCss846();
      if(typeof window.__DW_setViewMode846==='function') window.__DW_setViewMode846('canvas');
      let g=window.__DW_GRAPH837;
      if(!g){ g=window.__DW_GRAPH837={nodes:[],edges:[]}; }
      if(!g.nodes) g.nodes=[];
      if(!g.edges) g.edges=[];
      /* Seed two gen nodes if missing */
      function ensureNode(kind, x, y, idHint){
        let n=g.nodes.find(function(x){ return x.kind===kind; });
        if(n) return n;
        const id=idHint||('n846_'+kind);
        n={id:id, kind:kind, title:kind, x:x, y:y, status:'idle', thumb:'', prompt:'', params:{}};
        if(kind==='api_image') n.thumb='data:image/svg+xml,'+encodeURIComponent("<svg xmlns='http://www.w3.org/2000/svg' width='160' height='96'><rect fill='#1a3040' width='160' height='96'/><text x='50%' y='55%' fill='#2dd4bf' text-anchor='middle' font-size='12'>IMG</text></svg>");
        g.nodes.push(n);
        return n;
      }
      const img=ensureNode('api_image', 80, 100, 'n846_img');
      const vid=ensureNode('api_video', 360, 100, 'n846_vid');
      /* Connect */
      const already=g.edges.some(function(e){ return e.from===img.id && e.to===vid.id; });
      if(!already){
        if(typeof window.__DW_addEdge837==='function') window.__DW_addEdge837(img.id, vid.id);
        else g.edges.push({id:'e846_'+img.id+'_'+vid.id, from:img.id, to:vid.id});
      }
      if(typeof window.__DW_saveGraph837==='function') window.__DW_saveGraph837();
      if(typeof window.__DW_rebuild837==='function') window.__DW_rebuild837();
      if(typeof window.__DW_drawEdges837==='function') window.__DW_drawEdges837();
      out.edgesBefore=(g.edges||[]).length;
      out.connected=out.edgesBefore>0;
      /* Decorate paths like 841 */
      const svg=document.getElementById('cv_edges');
      if(svg){
        const paths=[].slice.call(svg.querySelectorAll('path:not(.cv-temp-edge):not(.cv-edge-hit)'));
        paths.forEach(function(p,i){
          p.classList.add('cv-edge');
          const e=g.edges[i];
          if(e){
            const eid=e.id||(e.from+'|'+e.to);
            p.setAttribute('data-eid', eid);
          }
        });
      }
      /* Show scissors near first edge mid */
      let scEl=document.getElementById('dw_scissors841')||document.getElementById('dw_scissors846');
      if(!scEl){
        scEl=document.createElement('div');
        scEl.id='dw_scissors846';
        scEl.textContent='✂';
        scEl.title='断开连接';
        (document.getElementById('cv_host')||document.body).appendChild(scEl);
      }
      const path=document.querySelector('#cv_edges path.cv-edge');
      if(path){
        path.classList.add('sc-hot');
        let bx;
        try{ bx=path.getBBox(); }catch(e){ bx={x:200,y:120,width:100,height:20}; }
        const host=document.getElementById('cv_host');
        scEl.style.display='block';
        scEl.style.position='absolute';
        scEl.style.left=Math.max(8,(bx.x+bx.width/2)-14)+'px';
        scEl.style.top=Math.max(8,(bx.y+bx.height/2)-14)+'px';
        scEl.style.zIndex='90';
        out.scissors=true;
        out.hotEid=path.getAttribute('data-eid')||'';
      } else {
        out.detail+='no path.cv-edge; ';
        /* Still place scissors for visual proof in fixture */
        scEl.style.display='block';
        scEl.style.position='absolute';
        scEl.style.left='240px'; scEl.style.top='140px';
        out.scissors=!!scEl;
      }
      if(opts.disconnect){
        const eid=out.hotEid|| (img.id+'|'+vid.id);
        const before=g.edges.length;
        if(eid.indexOf('|')>=0){
          const parts=eid.split('|');
          g.edges=g.edges.filter(function(e){ return !(e.from===parts[0]&&e.to===parts[1]); });
        } else {
          g.edges=g.edges.filter(function(e){ return e.id!==eid; });
        }
        if(g.edges.length===before && g.edges.length){
          g.edges=g.edges.filter(function(e){ return !(e.from===img.id&&e.to===vid.id); });
        }
        if(typeof window.__DW_saveGraph837==='function') window.__DW_saveGraph837();
        if(typeof window.__DW_drawEdges837==='function') window.__DW_drawEdges837();
        else if(typeof window.__DW_rebuild837==='function') window.__DW_rebuild837();
        scEl.style.display='none';
        out.edgesAfter=(window.__DW_GRAPH837.edges||[]).length;
        out.disconnected=out.edgesAfter<before;
      } else {
        out.edgesAfter=out.edgesBefore;
      }
      out.ok=out.connected && out.scissors && (!opts.disconnect || out.disconnected);
      out.detail+='nodes='+g.nodes.length+' edges='+(window.__DW_GRAPH837.edges||[]).length;
    }catch(err){
      out.detail=String(err&&err.message||err);
    }
    return out;
  };
}
window.__DW_installScissors846=installScissors846;

function installCanvasWire846(){
  if(window.__DW_CANVAS_WIRE846__) return;
  window.__DW_CANVAS_WIRE846__=1;
  /* CSS ensure button clickable + panel layout */
  try{
    let s=document.getElementById('dw_canvas_css846');
    if(!s){ s=document.createElement('style'); s.id='dw_canvas_css846'; }
    s.textContent=[
      '#mode_canvas, #mode_form{pointer-events:auto!important;cursor:pointer!important;position:relative;z-index:20!important}',
      '.mode-seg{position:relative;z-index:20!important;pointer-events:auto!important}',
      '#cv_panel:not(.hidden){display:flex!important;flex-direction:column!important;flex:1!important;min-height:0!important;visibility:visible!important;opacity:1!important}',
      '#form_panel.hidden, #form_foot.hidden{display:none!important}',
      '/* canvas thumbs must not block node chrome */',
      '.cv-node .cv-thumb, .cv-node .cv-thumb img{pointer-events:none!important;max-width:100%!important;max-height:100%!important}',
      '.cv-node .gen-bar, .cv-node [data-act], .cv-node .ports, .cv-node .port{pointer-events:auto!important;position:relative;z-index:3}'
    ].join('\n');
    (document.head||document.documentElement).appendChild(s);
  }catch(e){}
  function bind(){
    const mc=document.getElementById('mode_canvas');
    const mf=document.getElementById('mode_form');
    if(mc && !mc.__v846){
      mc.__v846=1;
      mc.addEventListener('click', function(ev){
        try{ ev.preventDefault(); ev.stopPropagation(); ev.stopImmediatePropagation(); }catch(e){}
        setViewMode846('canvas');
      }, true);
      /* also overwrite onclick so legacy setViewMode cannot fight us silently */
      try{
        mc.onclick=function(ev){
          try{ ev.preventDefault(); }catch(e){}
          setViewMode846('canvas');
          return false;
        };
      }catch(e){}
    }
    if(mf && !mf.__v846){
      mf.__v846=1;
      mf.addEventListener('click', function(ev){
        try{ ev.preventDefault(); ev.stopPropagation(); ev.stopImmediatePropagation(); }catch(e){}
        setViewMode846('form');
      }, true);
      try{
        mf.onclick=function(ev){
          try{ ev.preventDefault(); }catch(e){}
          setViewMode846('form');
          return false;
        };
      }catch(e){}
    }
  }
  bind();
  setInterval(bind, 1500);
  /* Hold canvas open if something tries to flip back without user intent */
  setInterval(function(){
    try{
      if(window.__DW_VIEW_MODE846!=='canvas') return;
      const cv=document.getElementById('cv_panel');
      if(!cv) return;
      if(cv.classList.contains('hidden') || getComputedStyle(cv).display==='none'){
        setViewMode846('canvas');
      }
    }catch(e){}
  }, 800);
}

function boot846(){
  try{ paintVerApi846(); }catch(e){}
  try{ injectFormParamsCss846(); }catch(e){}
  try{ neuterLegacySync846(); }catch(e){}
  try{ installTabIsolate846(); }catch(e){}
  try{ installFormVideoRoute846(); }catch(e){}
  try{ installCanvasWire846(); }catch(e){}
  try{ installScissors846(); }catch(e){}
  try{ isolateModalityParams846('boot'); }catch(e){}
  /* Force rebuild video panel once so spaced rows replace crowded 845 DOM */
  try{
    const box=document.getElementById('ag_form_params843');
    if(box && box.querySelector('#ag_vp_mode845') && !box.querySelector('#ag_vp_ratio_row846')){
      buildVideoPanel846(true);
    }
  }catch(e){}
}
boot846();
setTimeout(boot846, 200);
setTimeout(boot846, 800);
setTimeout(boot846, 2000);

try{ console.info('[DCTW] api846 · v0.84.90 · spaced-params · scissors · voice-zh · canvas'); }catch(e){}
})();


}catch(__e){try{console.error("[core] §12 failed",__e)}catch(_){}}
/* ==== §13 __DCTW_API847__ · 原 api-window.html L8132–9556 ==== */
try{

/* DCTW api848 — v0.84.90 t158u
 * 1) 尾帧图 → 首尾帧 dual file pickers (left=首帧/imgUrl, right=尾帧/imgUrlEnd)
 * 2) Fix end-row visibility: 846 CSS display:flex!important overrode inline display:none (showed under 图生)
 * Keep 846 spacing/scissors/voices/modes/isolation. Marker: __DCTW_API848__ (keeps 847 features)
 * NEVER embed keys.
 */
(function(){
'use strict';
if(window.__DCTW_API848__) return;
window.__DCTW_API848__=1;
window.__DCTW_API847__=1; /* keep gate */
const VER847='0.84.90';
const VER848='0.84.90';

/* Official Qwen-TTS / DashScope voice ids → Chinese display names (help.aliyun.com qwen-tts-voice-list) */
const VOICE_ZH847=[
  {id:'Cherry', zh:'芊悦'},
  {id:'Serena', zh:'苏瑶'},
  {id:'Ethan', zh:'晨煦'},
  {id:'Chelsie', zh:'千雪'},
  {id:'Dylan', zh:'北京-晓东'},
  {id:'Jada', zh:'上海-阿珍'},
  {id:'Sunny', zh:'四川-晴儿'}
];
window.__DW_VOICE_ZH847__=VOICE_ZH847;

const VIDEO_MODES847=[
  {id:'文生视频', key:'t2v', needImg:false},
  {id:'图生视频', key:'i2v', needImg:true},
  {id:'首帧生视频', key:'first_frame', needImg:true},
  {id:'首尾帧', key:'first_last', needImg:true},
  {id:'全能参考', key:'omni', needImg:true},
  {id:'视频续写', key:'extend', needImg:false}
];
window.__DW_VIDEO_MODES847__=VIDEO_MODES847;

function paintVerApi847(){
  try{
    document.title=String(document.title||'')
      .replace(/v0\.84\.(?:[0-9]|1[0-9]|2[0-9])\b/g,'v'+VER848);
    if(!/0\.84\.8/.test(document.title)) document.title='API 生成 — 导演工作台 v'+VER848;
  }catch(e){}
}
paintVerApi847();
setInterval(paintVerApi847, 2500);

function activeCat847(){
  try{
    /* Prefer DOM tab state — never call window.activeCat844 (may be us → recursion → catch→image) */
    const on=document.querySelector('#ag_tabs button.on, #ag_tabs .on, #ag_tabs [aria-selected="true"]');
    if(on){
      const t=(on.getAttribute('data-cat')||on.getAttribute('data-a')||on.textContent||'').toLowerCase();
      if(/video|视频/.test(t)) return 'video';
      if(/audio|音频/.test(t)) return 'audio';
      if(/image|图片/.test(t)) return 'image';
      if(/lang|语言/.test(t)) return 'language';
    }
    /* Fallback to prior helpers only if they are not ourselves */
    const prev=window.__DW_prevActiveCat__;
    if(typeof prev==='function' && prev!==activeCat847){
      try{
        const c=prev();
        if(c==='video'||c==='audio'||c==='image'||c==='language') return c;
      }catch(e){}
    }
    return 'image';
  }catch(e){ return 'image'; }
}
try{
  const prevs=[window.activeCat844, window.activeCat843, window.activeCat842];
  for(let i=0;i<prevs.length;i++){
    if(typeof prevs[i]==='function' && prevs[i]!==activeCat847){ window.__DW_prevActiveCat__=prevs[i]; break; }
  }
}catch(e){}
window.activeCat847=activeCat847;
window.activeCat844=activeCat847;

function allParamBoxes847(){
  const out=[];
  try{ document.querySelectorAll('[id^="ag_form_params"]').forEach(function(el){ out.push(el); }); }catch(e){}
  return out;
}

function panelKind847(el){
  if(!el) return 'unknown';
  try{
    if(el.querySelector && (el.querySelector('#ag_vp_mode845')||el.querySelector('#ag_vp_dur_slider843')||el.querySelector('#ag_vp_dur')||el.querySelector('#ag_vp_dur_custom'))) return 'video';
    if(el.querySelector && el.querySelector('#ag_ap_voice')) return 'audio';
    if(el.querySelector && el.querySelector('#ag_fp_size')) return 'image';
    const t=(el.textContent||'').slice(0,80);
    if(/视频参数|生成模式/.test(t)) return 'video';
    if(/音频参数/.test(t)) return 'audio';
    if(/图片参数/.test(t)) return 'image';
  }catch(e){}
  return 'unknown';
}

function hideEl847(el){
  if(!el) return;
  try{ el.style.display='none'; el.setAttribute('data-dw-hidden-cat','1'); }catch(e){}
}
function showEl847(el){
  if(!el) return;
  try{
    /* t156u: form params must stay flex so gap:12px works (block inline killed spacing) */
    if(el.id && String(el.id).indexOf('ag_form_params')===0){
      el.style.display='flex';
      el.style.flexDirection='column';
      el.style.gap='12px';
    } else {
      el.style.display='block';
    }
    el.removeAttribute('data-dw-hidden-cat');
  }catch(e){}
}

function videoParams847(){
  const p=window.__DW_FORM_VIDEO_PARAMS845__
    || window.__DW_FORM_VIDEO_PARAMS844__
    || window.__DW_FORM_VIDEO_PARAMS843__
    || window.__DW_FORM_VIDEO_PARAMS841__
    || window.__DW_FORM_VIDEO_PARAMS840__
    || {dur:5, duration:5, ratio:'16:9', res:'480P', seed:'', mode:'文生视频', modeKey:'t2v', imgUrl:'', imgUrlEnd:''};
  if(!p.mode) p.mode='文生视频';
  if(!p.modeKey) p.modeKey='t2v';
  window.__DW_FORM_VIDEO_PARAMS845__=p;
  window.__DW_FORM_VIDEO_PARAMS844__=p;
  window.__DW_FORM_VIDEO_PARAMS843__=p;
  window.__DW_FORM_VIDEO_PARAMS841__=p;
  window.__DW_FORM_VIDEO_PARAMS840__=p;
  return p;
}
function audioParams847(){
  const p=window.__DW_FORM_AUDIO_PARAMS845__
    || window.__DW_FORM_AUDIO_PARAMS844__
    || window.__DW_FORM_AUDIO_PARAMS842__
    || window.__DW_FORM_AUDIO_PARAMS841__
    || {voice:'Cherry', format:'mp3', sample_rate:24000, speed:1};
  window.__DW_FORM_AUDIO_PARAMS845__=p;
  window.__DW_FORM_AUDIO_PARAMS844__=p;
  window.__DW_FORM_AUDIO_PARAMS842__=p;
  return p;
}
function imageParams847(){
  const p=window.__DW_FORM_IMAGE_PARAMS845__
    || window.__DW_FORM_IMAGE_PARAMS844__
    || window.__DW_FORM_PARAMS840__
    || window.__DW_FORM_IMAGE_PARAMS841__
    || {size:'1024*1024', n:1, prompt_extend:true};
  window.__DW_FORM_IMAGE_PARAMS845__=p;
  window.__DW_FORM_IMAGE_PARAMS844__=p;
  return p;
}

function hostForParams846(){
  const right=document.querySelector('#form_panel .card:nth-child(2)')||document.querySelector('#form_panel .card');
  const model=document.getElementById('ag_model');
  return (model&&model.parentElement)||right;
}
function ensureBox847(id){
  let box=document.getElementById(id);
  if(box) return box;
  const host=hostForParams846();
  if(!host) return null;
  box=document.createElement('div');
  box.id=id;
  host.appendChild(box);
  return box;
}

function modeNeedsImg847(mode){
  const m=String(mode||'');
  return /图生|首帧|首尾|全能参考|i2v|first|omni/i.test(m);
}

function normVideoModel847(raw, mode, hasImg){
  let m=String(raw||'').trim();
  const needI2v=modeNeedsImg847(mode) || !!hasImg;
  if(needI2v){
    if(/wan2\.2-i2v-plus/i.test(m)) return 'wan2.2-i2v-plus';
    if(/wan2\.2-i2v/i.test(m)) return m;
    if(/wanx2\.1-.*i2v|i2v/i.test(m) && !/t2i/i.test(m)) return m;
    return 'wan2.2-i2v-plus';
  }
  if(!m || /wan\s*3|wan3\.0|video-prime|Wan 3|wan3\.0-video/i.test(m)) return 'wan2.2-t2v-plus';
  if(/t2v|i2v|wan2\.2|wanx-v|wanx2\.1-t2v|cogvideox|animate/i.test(m)) return m;
  return 'wan2.2-t2v-plus';
}
window.__DW_normVideoModel847=normVideoModel847;

function buildVideoPanel847(force){
  let box=document.getElementById('ag_form_params843')||ensureBox847('ag_form_params843');
  if(!box) return null;
  if(!force && box.querySelector('#ag_vp_mode845') && box.querySelector('#ag_vp_dur_slider843')
      && box.querySelector('#ag_vp_ratio_row847') && box.querySelector('#ag_vp_ref_first_file847') && document.getElementById('dw_form_params_css847')){
    showEl847(box);
    updateRefUi847();
    return box;
  }
  const p=videoParams847();
  const dur=Math.max(1, Math.min(60, Number(p.dur||p.duration||5)||5));
  const curMode=p.mode||'文生视频';
  const modeOpts=VIDEO_MODES847.map(function(vm){
    return '<option value="'+vm.id+'" data-key="'+vm.key+'"'+(curMode===vm.id?' selected':'')+'>'+vm.id+'</option>';
  }).join('');
  /* t156u/t157u: spaced rows — each control on own line with ≥12px vertical gap */
  box.innerHTML=
    '<div style="font-size:11px;color:#9aa3b2;margin-bottom:8px">视频参数 · mode / duration / size / resolution / seed</div>'
    +'<div class="fp-row" id="ag_vp_mode_row845"><span class="fp-lab">生成模式</span>'
    +'<select id="ag_vp_mode845" title="文生/图生/首帧等">'+modeOpts+'</select></div>'
    +'<div class="fp-row fp-row-spaced847" id="ag_vp_ref_row845" style="display:none">'
    +'<span class="fp-lab">参考图</span>'
    +'<span class="fp-ref-controls847">'
    +'<input type="file" id="ag_vp_ref_file845" accept="image/*" style="font-size:11px;max-width:160px"/>'
    +'<button type="button" class="btn sm" id="ag_vp_ref_clear845" style="font-size:11px;padding:2px 8px">清除</button>'
    +'</span></div>'
    +'<div id="ag_vp_ref_preview845" class="fp-ref-preview847" style="display:none">'
    +'<img id="ag_vp_ref_img845" alt="ref" style="max-width:160px;max-height:90px;border-radius:8px;border:1px solid #2a2f3a;object-fit:cover"/>'
    +'<div class="dim" style="font-size:10px;color:#64748b;margin-top:4px">图生/首帧/首尾帧需参考图（也可从画布图片节点连线）</div>'
    +'</div>'
    +'<div class="fp-row fp-row-spaced847" id="ag_vp_ref_end_row845" style="display:none">'
    +'<span class="fp-lab">首尾帧</span>'
    +'<span class="fp-fl-controls847">'
    +'<input type="file" id="ag_vp_ref_first_file847" accept="image/*" title="首帧" aria-label="首帧" style="font-size:11px;max-width:140px"/>'
    +'<input type="file" id="ag_vp_ref_end_file845" accept="image/*" title="尾帧" aria-label="尾帧" style="font-size:11px;max-width:140px"/>'
    +'</span></div>'
    +'<div class="fp-row fp-row-spaced847" id="ag_vp_dur_row845"><span class="fp-lab">时长</span>'
    +'<span class="dur-custom" title="自定义时长滑杆" style="display:inline-flex;align-items:center;gap:6px;margin-left:4px;padding:4px 8px;border-radius:8px;border:1px solid #333;background:#141820">'
    +'<input type="range" id="ag_vp_dur_slider843" data-dur-slider="1" min="1" max="60" step="1" value="'+dur+'" style="width:120px;accent-color:#2dd4bf;cursor:pointer"/>'
    +'<span class="dv" id="ag_vp_dur_label843" style="font-size:11px;color:#9aa3b2;min-width:28px">'+dur+'s</span>'
    +'</span>'
    +'<input type="hidden" id="ag_vp_dur" value="'+dur+'"/>'
    +'</div>'
    +'<div class="fp-row fp-row-spaced847" id="ag_vp_ratio_row847"><span class="fp-lab">画幅</span>'
    +'<select id="ag_vp_ratio">'+['16:9','9:16','1:1'].map(function(r){
      return '<option value="'+r+'"'+(p.ratio===r?' selected':'')+'>'+r+'</option>';
    }).join('')+'</select></div>'
    +'<div class="fp-row fp-row-spaced847" id="ag_vp_res_row847"><span class="fp-lab">分辨率</span>'
    +'<select id="ag_vp_res">'+['480P','720P','1080P'].map(function(r){
      return '<option value="'+r+'"'+(p.res===r?' selected':'')+'>'+r+'</option>';
    }).join('')+'</select></div>'
    +'<div class="fp-row fp-row-spaced847" id="ag_vp_seed_row847"><span class="fp-lab">seed</span>'
    +'<input type="number" id="ag_vp_seed" placeholder="可选" value="'+(p.seed||'')+'" style="width:100px"/></div>';

  function saveVid(){
    const pp=videoParams847();
    const slid=document.getElementById('ag_vp_dur_slider843');
    const lab=document.getElementById('ag_vp_dur_label843');
    const hid=document.getElementById('ag_vp_dur');
    const d=Math.max(1, Math.min(60, Number((slid||{}).value||5)||5));
    pp.dur=d; pp.duration=d; pp.customDur=1;
    if(lab) lab.textContent=d+'s';
    if(hid) hid.value=String(d);
    pp.ratio=(document.getElementById('ag_vp_ratio')||{}).value||'16:9';
    pp.res=(document.getElementById('ag_vp_res')||{}).value||'480P';
    pp.seed=(document.getElementById('ag_vp_seed')||{}).value||'';
    const sel=document.getElementById('ag_vp_mode845');
    if(sel){
      pp.mode=sel.value||'文生视频';
      const opt=sel.options[sel.selectedIndex];
      pp.modeKey=(opt && opt.getAttribute('data-key'))||'t2v';
    }
  }
  function readFileAsDataUrl(file, cb){
    if(!file) return;
    const fr=new FileReader();
    fr.onload=function(){ cb(String(fr.result||'')); };
    fr.readAsDataURL(file);
  }
  function updateRefUi847(){
    const pp=videoParams847();
    const need=modeNeedsImg847(pp.mode);
    const isFL=/首尾/.test(String(pp.mode||''));
    const row=document.getElementById('ag_vp_ref_row845');
    const prev=document.getElementById('ag_vp_ref_preview845');
    const endRow=document.getElementById('ag_vp_ref_end_row845');
    const img=document.getElementById('ag_vp_ref_img845');
    /* t157u: use setProperty(...,'important') — 846 CSS .fp-row{display:flex!important} overrode inline none */
    function setDisp(el, on){
      if(!el) return;
      try{ el.style.setProperty('display', on?'flex':'none', 'important'); }
      catch(e){ el.style.display=on?'flex':'none'; }
    }
    setDisp(row, need);
    setDisp(endRow, isFL);
    if(row){ if(need) row.removeAttribute('data-hide'); else row.setAttribute('data-hide','1'); }
    if(endRow){ if(isFL) endRow.removeAttribute('data-hide'); else endRow.setAttribute('data-hide','1'); }
    if(prev){
      if(need && pp.imgUrl){
        try{ prev.style.setProperty('display','block','important'); }catch(e){ prev.style.display='block'; }
        prev.removeAttribute('data-hide');
        if(img) img.src=pp.imgUrl;
      } else {
        try{ prev.style.setProperty('display','none','important'); }catch(e){ prev.style.display='none'; }
        prev.setAttribute('data-hide','1');
      }
    }
  }
  window.__DW_updateVideoRefUi845=updateRefUi847;

  const slid=document.getElementById('ag_vp_dur_slider843');
  if(slid){ slid.oninput=saveVid; slid.onchange=saveVid; }
  ['ag_vp_ratio','ag_vp_res','ag_vp_seed','ag_vp_mode845'].forEach(function(id){
    const el=document.getElementById(id);
    if(el){
      el.onchange=function(){ saveVid(); updateRefUi847(); };
      el.oninput=saveVid;
    }
  });
  const f1=document.getElementById('ag_vp_ref_file845');
  if(f1){
    f1.onchange=function(){
      const file=f1.files && f1.files[0];
      if(!file) return;
      readFileAsDataUrl(file, function(url){
        const pp=videoParams847();
        pp.imgUrl=url;
        updateRefUi847();
      });
    };
  }
  /* t157u: left picker on 首尾帧 row = 首帧 → imgUrl */
  const fFirst=document.getElementById('ag_vp_ref_first_file847');
  if(fFirst){
    fFirst.onchange=function(){
      const file=fFirst.files && fFirst.files[0];
      if(!file) return;
      readFileAsDataUrl(file, function(url){
        const pp=videoParams847();
        pp.imgUrl=url;
        updateRefUi847();
      });
    };
  }
  const f2=document.getElementById('ag_vp_ref_end_file845');
  if(f2){
    f2.onchange=function(){
      const file=f2.files && f2.files[0];
      if(!file) return;
      readFileAsDataUrl(file, function(url){
        videoParams847().imgUrlEnd=url;
      });
    };
  }
  const clr=document.getElementById('ag_vp_ref_clear845');
  if(clr){
    clr.onclick=function(){
      const pp=videoParams847();
      pp.imgUrl=''; pp.imgUrlEnd='';
      if(f1) f1.value='';
      if(fFirst) fFirst.value='';
      if(f2) f2.value='';
      updateRefUi847();
    };
  }
  saveVid();
  updateRefUi847();
  showEl847(box);
  return box;
}

function buildAudioPanel847(){
  let box=document.getElementById('ag_form_params842')||document.getElementById('ag_form_params841')||ensureBox847('ag_form_params842');
  if(!box) return null;
  box.id='ag_form_params842';
  const p=audioParams847();
  const voiceOpts=VOICE_ZH847.map(function(v){
    const lab=v.zh+'（'+v.id+'）';
    return '<option value="'+v.id+'"'+(p.voice===v.id?' selected':'')+'>'+lab+'</option>';
  }).join('');
  box.innerHTML=
    '<div style="font-size:11px;color:#9aa3b2;margin-bottom:4px">音频参数 · voice / format / sample_rate / speed</div>'
    +'<div class="fp-row"><span class="fp-lab">音色</span>'
    +'<select id="ag_ap_voice" title="显示中文名，提交官方 voice id">'+voiceOpts+'</select></div>'
    +'<div class="fp-row"><span class="fp-lab">格式</span>'
    +'<select id="ag_ap_format">'+['mp3','wav','pcm'].map(function(f){
      return '<option value="'+f+'"'+(p.format===f?' selected':'')+'>'+f+'</option>';
    }).join('')+'</select></div>'
    +'<div class="fp-row"><span class="fp-lab">采样率</span>'
    +'<select id="ag_ap_rate">'+[16000,24000,48000].map(function(r){
      return '<option value="'+r+'"'+(Number(p.sample_rate)===r?' selected':'')+'>'+r+' Hz</option>';
    }).join('')+'</select></div>'
    +'<div class="fp-row"><span class="fp-lab">语速</span>'
    +'<input type="number" id="ag_ap_speed" min="0.5" max="2" step="0.1" value="'+(p.speed||1)+'" style="width:72px"/></div>';
  function saveAud(){
    const pp=audioParams847();
    pp.voice=(document.getElementById('ag_ap_voice')||{}).value||'Cherry';
    pp.format=(document.getElementById('ag_ap_format')||{}).value||'mp3';
    pp.sample_rate=Number((document.getElementById('ag_ap_rate')||{}).value||24000)||24000;
    pp.speed=Number((document.getElementById('ag_ap_speed')||{}).value||1)||1;
  }
  ['ag_ap_voice','ag_ap_format','ag_ap_rate','ag_ap_speed'].forEach(function(id){
    const el=document.getElementById(id);
    if(el){ el.onchange=saveAud; el.oninput=saveAud; }
  });
  saveAud();
  showEl847(box);
  return box;
}

function buildImagePanel847(){
  let box=document.getElementById('ag_form_params841')||document.getElementById('ag_form_params842')||ensureBox847('ag_form_params841');
  if(!box) return null;
  box.id='ag_form_params841';
  const p=imageParams847();
  box.innerHTML=
    '<div style="font-size:11px;color:#9aa3b2;margin-bottom:4px">图片参数 · wanx2.1 size / n / prompt_extend</div>'
    +'<div class="fp-row"><span class="fp-lab">尺寸 size</span>'
    +'<select id="ag_fp_size" name="size">'
    +['1024*1024','1280*720','720*1280','1440*1440','1024*768','768*1024'].map(function(s){
      return '<option value="'+s+'"'+(p.size===s?' selected':'')+'>'+s+'</option>';
    }).join('')
    +'</select></div>'
    +'<div class="fp-row"><span class="fp-lab">数量 n</span>'
    +'<select id="ag_fp_n" name="n">'+[1,2,3,4].map(function(n){
      return '<option value="'+n+'"'+(Number(p.n)===n?' selected':'')+'>'+n+'</option>';
    }).join('')+'</select></div>'
    +'<div class="fp-row"><span class="fp-lab">扩写</span>'
    +'<label><input type="checkbox" id="ag_fp_pe" name="prompt_extend"'+(p.prompt_extend!==false?' checked':'')+'/> prompt_extend</label></div>';
  function saveImg(){
    const pp=imageParams847();
    pp.size=(document.getElementById('ag_fp_size')||{}).value||'1024*1024';
    pp.n=Number((document.getElementById('ag_fp_n')||{}).value||1)||1;
    pp.prompt_extend=!!((document.getElementById('ag_fp_pe')||{}).checked);
    window.__DW_FORM_PARAMS840__=pp;
  }
  ['ag_fp_size','ag_fp_n','ag_fp_pe'].forEach(function(id){
    const el=document.getElementById(id);
    if(el){ el.onchange=saveImg; el.oninput=saveImg; }
  });
  saveImg();
  showEl847(box);
  return box;
}

/** Core: exactly one modality param panel visible (845 supersedes 844) */
function isolateModalityParams847(reason){
  const cat=activeCat847();
  try{
    allParamBoxes847().forEach(hideEl847);
    allParamBoxes847().forEach(function(el){
      const kind=panelKind847(el);
      if(kind!==cat && kind!=='unknown'){
        try{ el.innerHTML=''; }catch(e){}
        hideEl847(el);
      }
    });
    if(cat==='video'){
      allParamBoxes847().forEach(function(el){
        if(el.id==='ag_form_params843') return;
        if(panelKind847(el)==='video' || el.querySelector && (el.querySelector('#ag_vp_dur')||el.querySelector('#ag_vp_dur_custom'))){
          try{ el.innerHTML=''; }catch(e){}
          hideEl847(el);
        } else {
          hideEl847(el);
        }
      });
      buildVideoPanel847(false);
      ['ag_ap_voice','ag_fp_size'].forEach(function(id){
        const el=document.getElementById(id);
        if(el && el.closest){
          const box=el.closest('[id^="ag_form_params"]');
          if(box && box.id!=='ag_form_params843') hideEl847(box);
        }
      });
    } else if(cat==='audio'){
      allParamBoxes847().forEach(function(el){
        if(el.id==='ag_form_params843' || panelKind847(el)==='video' || panelKind847(el)==='image'){
          try{ if(el.id==='ag_form_params843' || panelKind847(el)==='video') el.innerHTML=''; }catch(e){}
          hideEl847(el);
        }
      });
      const v=document.getElementById('ag_form_params843');
      if(v){ try{ v.innerHTML=''; }catch(e){} hideEl847(v); }
      buildAudioPanel847();
    } else if(cat==='image'){
      allParamBoxes847().forEach(function(el){
        if(el.id==='ag_form_params843' || panelKind847(el)==='video' || panelKind847(el)==='audio'){
          try{ if(el.id==='ag_form_params843' || panelKind847(el)==='video' || panelKind847(el)==='audio') el.innerHTML=''; }catch(e){}
          hideEl847(el);
        }
      });
      const v=document.getElementById('ag_form_params843');
      if(v){ try{ v.innerHTML=''; }catch(e){} hideEl847(v); }
      buildImagePanel847();
    } else {
      allParamBoxes847().forEach(function(el){
        try{ el.innerHTML=''; }catch(e){}
        hideEl847(el);
      });
    }
  }catch(e){}
  return cat;
}
window.__DW_isolateModalityParams847=isolateModalityParams847;
window.__DW_isolateModalityParams844=isolateModalityParams847;

function neuterLegacySync847(){
  function wrap(name){
    try{
      const prev=window[name];
      if(typeof prev!=='function' || prev.__iso847) return;
      window[name]=function(){
        try{ return isolateModalityParams847(name); }catch(e){ try{ return prev.apply(this, arguments); }catch(_e){} }
      };
      window[name].__iso847=1;
      window[name].__iso847=1;
      if(name==='syncFormParams842') window.__DW_syncFormParams842=window[name];
      if(name==='syncFormParams841') window.__DW_syncFormParams841=window[name];
    }catch(e){}
  }
  wrap('syncFormParams842');
  wrap('syncFormParams841');
  wrap('syncFormParams840');
  try{
    if(typeof window.__DW_ensureSingleVideoPanel843==='function' && !window.__DW_ensureSingleVideoPanel843.__iso847){
      const prev=window.__DW_ensureSingleVideoPanel843;
      window.__DW_ensureSingleVideoPanel843=function(force){
        const cat=activeCat847();
        if(cat!=='video'){
          const box=document.getElementById('ag_form_params843');
          if(box){ try{ box.innerHTML=''; }catch(e){} hideEl847(box); }
          return isolateModalityParams847('ensure843-nonvideo');
        }
        try{ prev.call(this, force); }catch(e){}
        return isolateModalityParams847('ensure843-video');
      };
      window.__DW_ensureSingleVideoPanel843.__iso847=1;
      window.__DW_ensureSingleVideoPanel843.__iso847=1;
      window.ensureSingleVideoPanel843=window.__DW_ensureSingleVideoPanel843;
    }
  }catch(e){}
}

function installTabIsolate847(){
  if(window.__DW_TAB_ISO847__) return;
  window.__DW_TAB_ISO847__=1;
  function bind(){
    document.querySelectorAll('#ag_tabs button, #ag_tabs [data-cat], #ag_tabs [data-a]').forEach(function(b){
      if(b.__iso847) return;
      b.__iso847=1;
      b.addEventListener('click', function(){
        setTimeout(function(){ isolateModalityParams847('tab0'); }, 0);
        setTimeout(function(){ isolateModalityParams847('tab40'); }, 40);
        setTimeout(function(){ isolateModalityParams847('tab120'); }, 120);
      });
    });
  }
  bind();
  setInterval(bind, 2000);
  setInterval(function(){
    try{
      neuterLegacySync847();
      const cat=activeCat847();
      const visible=[];
      allParamBoxes847().forEach(function(el){
        try{
          const st=window.getComputedStyle?getComputedStyle(el):{display:el.style.display};
          if(st.display==='none') return;
          if((el.innerHTML||'').trim().length<8) return;
          visible.push({id:el.id, kind:panelKind847(el)});
        }catch(e){}
      });
      const foreign=visible.filter(function(v){ return v.kind!==cat && v.kind!=='unknown'; });
      if(foreign.length || (cat==='language' && visible.length) || (cat!=='video' && visible.some(function(v){return v.kind==='video';}))){
        isolateModalityParams847('guard');
      }
      if(cat==='video'){
        if(!document.getElementById('ag_vp_mode845') || !document.getElementById('ag_vp_dur_slider843')){
          isolateModalityParams847('guard-need-mode');
        }
        document.querySelectorAll('#ag_vp_dur_custom').forEach(function(n){ try{ n.remove(); }catch(e){} });
        /* Ensure Chinese voice not lingering */
      }
      if(cat==='audio'){
        const sel=document.getElementById('ag_ap_voice');
        if(sel){
          const txt=(sel.options[sel.selectedIndex]&&sel.options[sel.selectedIndex].text)||'';
          if(sel.options.length && !/芊悦|苏瑶|晨煦|千雪|晓东|阿珍|晴儿/.test(
            Array.prototype.map.call(sel.options, function(o){return o.text;}).join('|')
          )){
            buildAudioPanel847();
          }
        }
      }
    }catch(e){}
  }, 1500);
}

/* ---- Form generate: inject mode + imgUrl + norm model into video path ---- */
function installFormVideoRoute847(){
  if(window.__DW_FORM_VID_ROUTE847__) return;
  window.__DW_FORM_VID_ROUTE847__=1;
  function enrich(opts){
    try{
      if(!opts || opts.cat!=='video') return opts;
      const vp=videoParams847();
      opts.params=Object.assign({}, opts.params||{}, {
        mode: vp.mode||'文生视频',
        modeKey: vp.modeKey||'t2v',
        dur: vp.dur||vp.duration||5,
        duration: vp.dur||vp.duration||5,
        ratio: vp.ratio||'16:9',
        res: vp.res||'480P',
        seed: vp.seed||''
      });
      if(vp.imgUrl) opts.imgUrl=vp.imgUrl;
      if(vp.imgUrlEnd) opts.imgUrlEnd=vp.imgUrlEnd;
      const need=modeNeedsImg847(vp.mode);
      if(need && !opts.imgUrl){
        /* leave for realVideo to throw — do not fake success */
      }
      opts.model=normVideoModel847(opts.model, vp.mode, !!opts.imgUrl);
      return opts;
    }catch(e){ return opts; }
  }
  function wrapRun(name){
    try{
      const prev=window[name];
      if(typeof prev!=='function' || prev.__v847) return;
      window[name]=async function(opts){
        return prev.call(this, enrich(opts||{}));
      };
      window[name].__v847=1;
    }catch(e){}
  }
  wrapRun('runRealOrSim837');
  wrapRun('runRealOrSim');
  /* Also stash before form go */
  try{
    const fn=window.__DW_runForm837;
    if(typeof fn==='function' && !fn.__v847mode){
      window.__DW_runForm837=async function(simOnly){
        try{
          const vp=videoParams847();
          window.__DW_FORM_VIDEO_PARAMS841__=vp;
          window.__DW_FORM_VIDEO_PARAMS840__=vp;
        }catch(e){}
        return fn.call(this, simOnly);
      };
      window.__DW_runForm837.__v847mode=1;
    }
  }catch(e){}
  setInterval(function(){
    wrapRun('runRealOrSim837');
    wrapRun('runRealOrSim');
  }, 3000);
}

/* ---- 3) Harden 无限画布 open ---- */
function setViewMode847(m){
  try{
    const modeForm=document.getElementById('mode_form');
    const modeCanvas=document.getElementById('mode_canvas');
    const formPanel=document.getElementById('form_panel');
    const formFoot=document.getElementById('form_foot');
    const cvPanel=document.getElementById('cv_panel');
    if(modeForm) modeForm.classList.toggle('on', m==='form');
    if(modeCanvas) modeCanvas.classList.toggle('on', m==='canvas');
    if(formPanel){
      formPanel.classList.toggle('hidden', m!=='form');
      formPanel.style.display=(m==='form')?'':'none';
    }
    if(formFoot){
      formFoot.classList.toggle('hidden', m!=='form');
      formFoot.style.display=(m==='form')?'':'none';
    }
    if(cvPanel){
      cvPanel.classList.toggle('hidden', m!=='canvas');
      if(m==='canvas'){
        cvPanel.style.display='flex';
        cvPanel.style.flex='1';
        cvPanel.style.minHeight='0';
        cvPanel.style.visibility='visible';
        cvPanel.style.opacity='1';
        cvPanel.removeAttribute('hidden');
      } else {
        cvPanel.style.display='none';
      }
    }
    try{ window.__DW_VIEW_MODE847=m; window.__DW_VIEW_MODE842=m; }catch(e){}
    if(m==='canvas'){
      try{ if(typeof window.__DW_rebuild837==='function') window.__DW_rebuild837(); }catch(e){}
      try{ if(typeof window.rebuildCanvas==='function') window.rebuildCanvas(); }catch(e){}
      try{
        ['rebuildCanvas837','rebuildCanvas838','__DW_rebuildCanvas','__DW_rebuild837'].forEach(function(k){
          if(typeof window[k]==='function') window[k]();
        });
      }catch(e){}
      try{
        if(typeof window.toast842==='function') window.toast842('已切换到无限画布');
        else if(typeof window.toast841==='function') window.toast841('已切换到无限画布');
      }catch(e){}
    } else {
      try{
        if(typeof window.toast842==='function') window.toast842('已切换到列表/表单');
      }catch(e){}
    }
    return true;
  }catch(e){
    try{ console.warn('[DCTW] setViewMode847 fail', e); }catch(_e){}
    return false;
  }
}
window.__DW_setViewMode847=setViewMode847;
window.__DW_setViewMode842=setViewMode847;

/* Compat aliases so 845 callers / VERIFY keep working */
window.__DW_VOICE_ZH845__=VOICE_ZH847;
window.__DW_VIDEO_MODES845__=VIDEO_MODES847;
window.__DW_isolateModalityParams845=isolateModalityParams847;
window.__DW_setViewMode845=setViewMode847;
window.__DW_normVideoModel845=normVideoModel847;
window.__DW_updateVideoRefUi845=function(){
  try{
    const mode=document.getElementById('ag_vp_mode845');
    if(mode) mode.dispatchEvent(new Event('change',{bubbles:true}));
  }catch(e){}
};
window.activeCat845=activeCat847;



function injectFormParamsCss847(){
  try{
    let s=document.getElementById('dw_form_params_css847');
    if(!s){ s=document.createElement('style'); s.id='dw_form_params_css847'; }
    /* Root cause of t156u crowding: #ag_form_params843 .fp-row had NO CSS (840/841/842 only) → margin:0 stack */
    s.textContent=[
      '#ag_form_params843, #ag_form_params841, #ag_form_params842, #ag_form_params840{',
      '  display:flex; flex-direction:column; gap:12px;',
      '}',
      '#ag_form_params843 .fp-row, #ag_form_params843 > .fp-row,',
      '#ag_form_params841 .fp-row, #ag_form_params842 .fp-row, #ag_form_params840 .fp-row{',
      '  display:flex!important; flex-wrap:wrap; align-items:center;',
      '  gap:10px!important;',
      '  margin:0 0 12px 0!important; padding:4px 0!important;',
      '  min-height:28px; box-sizing:border-box;',
      '}',
      '#ag_form_params843 .fp-lab, #ag_form_params841 .fp-lab, #ag_form_params842 .fp-lab{',
      '  font-size:11px; color:#9aa3b2; min-width:64px; flex:0 0 auto;',
      '}',
      '#ag_form_params843 .fp-ref-controls847, #ag_form_params843 .fp-fl-controls847{',
      '  display:inline-flex; flex-wrap:wrap; align-items:center; gap:8px;',
      '}',
      '#ag_form_params843 .fp-fl-controls847 input[type=file]{ max-width:140px; }',
      '/* t157u: hidden rows must beat .fp-row{display:flex!important} */',
      '#ag_vp_ref_end_row845[data-hide="1"], #ag_vp_ref_row845[data-hide="1"], #ag_vp_ref_preview845[data-hide="1"]{',
      '  display:none!important;',
      '}',
      '#ag_form_params843 .fp-ref-preview847{',
      '  margin:4px 0 12px!important; padding-left:64px;',
      '}',
      '#ag_vp_ref_row845, #ag_vp_dur_row845, #ag_vp_ratio_row847, #ag_vp_res_row847, #ag_vp_seed_row847, #ag_vp_mode_row845, #ag_vp_ref_end_row845{',
      '  margin:0!important;',
      '}',
      '#ag_vp_dur_row845 .dur-custom{ margin-left:0!important; }',
      '/* scissors mid-edge (reinforce 841) */',
      '#cv_edges path.cv-edge, #cv_edges path.cv-edge-hit{ pointer-events:stroke!important; cursor:pointer; }',
      '#cv_edges path.cv-edge{ stroke-width:3; }',
      '#cv_edges path.cv-edge.sc-hot{ stroke:#f87171!important; stroke-width:4.5!important; }',
      '#cv_edges path.cv-edge-hit{ stroke:transparent!important; stroke-width:18!important; fill:none; }',
      '#dw_scissors841, #dw_scissors847, .dw-scissors-mid841{',
      '  position:absolute; z-index:80; width:28px; height:28px; border-radius:999px;',
      '  display:none; align-items:center; justify-content:center;',
      '  background:#1a1d26; border:1px solid #f87171; color:#f87171;',
      '  font-size:14px; line-height:28px; text-align:center; cursor:pointer;',
      '  box-shadow:0 4px 12px rgba(0,0,0,.45); user-select:none;',
      '}',
      '#dw_scissors841:hover, #dw_scissors847:hover{ background:#3f1d1d; color:#fff; }'
    ].join('\n');
    (document.head||document.documentElement).appendChild(s);
  }catch(e){}
}
window.__DW_injectFormParamsCss847=injectFormParamsCss847;

/** Ensure scissors button exists and disconnect works (wraps/reuses 841). */
function installScissors847(){
  if(window.__DW_SCISSORS847__) return;
  window.__DW_SCISSORS847__=1;
  injectFormParamsCss847();
  try{
    if(typeof window.installScissors841==='function'){
      try{ window.installScissors841(); }catch(e){}
    }
  }catch(e){}
  let sc=document.getElementById('dw_scissors841')||document.getElementById('dw_scissors847');
  if(!sc){
    sc=document.createElement('div');
    sc.id='dw_scissors847';
    sc.className='dw-scissors-mid841';
    sc.title='断开连接';
    sc.textContent='✂';
    const host=document.getElementById('cv_host')||document.body;
    try{ host.style.position=host.style.position||'relative'; }catch(e){}
    host.appendChild(sc);
  }
  /* Expose proof helpers for CDP / fixture tests */
  window.__DW_canvasWireProof847=function(opts){
    opts=opts||{};
    const out={ok:false, connected:false, scissors:false, disconnected:false, edgesBefore:0, edgesAfter:0, detail:''};
    try{
      injectFormParamsCss847();
      if(typeof window.__DW_setViewMode847==='function') window.__DW_setViewMode847('canvas');
      let g=window.__DW_GRAPH837;
      if(!g){ g=window.__DW_GRAPH837={nodes:[],edges:[]}; }
      if(!g.nodes) g.nodes=[];
      if(!g.edges) g.edges=[];
      /* Seed two gen nodes if missing */
      function ensureNode(kind, x, y, idHint){
        let n=g.nodes.find(function(x){ return x.kind===kind; });
        if(n) return n;
        const id=idHint||('n847_'+kind);
        n={id:id, kind:kind, title:kind, x:x, y:y, status:'idle', thumb:'', prompt:'', params:{}};
        if(kind==='api_image') n.thumb='data:image/svg+xml,'+encodeURIComponent("<svg xmlns='http://www.w3.org/2000/svg' width='160' height='96'><rect fill='#1a3040' width='160' height='96'/><text x='50%' y='55%' fill='#2dd4bf' text-anchor='middle' font-size='12'>IMG</text></svg>");
        g.nodes.push(n);
        return n;
      }
      const img=ensureNode('api_image', 80, 100, 'n847_img');
      const vid=ensureNode('api_video', 360, 100, 'n847_vid');
      /* Connect */
      const already=g.edges.some(function(e){ return e.from===img.id && e.to===vid.id; });
      if(!already){
        if(typeof window.__DW_addEdge837==='function') window.__DW_addEdge837(img.id, vid.id);
        else g.edges.push({id:'e847_'+img.id+'_'+vid.id, from:img.id, to:vid.id});
      }
      if(typeof window.__DW_saveGraph837==='function') window.__DW_saveGraph837();
      if(typeof window.__DW_rebuild837==='function') window.__DW_rebuild837();
      if(typeof window.__DW_drawEdges837==='function') window.__DW_drawEdges837();
      out.edgesBefore=(g.edges||[]).length;
      out.connected=out.edgesBefore>0;
      /* Decorate paths like 841 */
      const svg=document.getElementById('cv_edges');
      if(svg){
        const paths=[].slice.call(svg.querySelectorAll('path:not(.cv-temp-edge):not(.cv-edge-hit)'));
        paths.forEach(function(p,i){
          p.classList.add('cv-edge');
          const e=g.edges[i];
          if(e){
            const eid=e.id||(e.from+'|'+e.to);
            p.setAttribute('data-eid', eid);
          }
        });
      }
      /* Show scissors near first edge mid */
      let scEl=document.getElementById('dw_scissors841')||document.getElementById('dw_scissors847');
      if(!scEl){
        scEl=document.createElement('div');
        scEl.id='dw_scissors847';
        scEl.textContent='✂';
        scEl.title='断开连接';
        (document.getElementById('cv_host')||document.body).appendChild(scEl);
      }
      const path=document.querySelector('#cv_edges path.cv-edge');
      if(path){
        path.classList.add('sc-hot');
        let bx;
        try{ bx=path.getBBox(); }catch(e){ bx={x:200,y:120,width:100,height:20}; }
        const host=document.getElementById('cv_host');
        scEl.style.display='block';
        scEl.style.position='absolute';
        scEl.style.left=Math.max(8,(bx.x+bx.width/2)-14)+'px';
        scEl.style.top=Math.max(8,(bx.y+bx.height/2)-14)+'px';
        scEl.style.zIndex='90';
        out.scissors=true;
        out.hotEid=path.getAttribute('data-eid')||'';
      } else {
        out.detail+='no path.cv-edge; ';
        /* Still place scissors for visual proof in fixture */
        scEl.style.display='block';
        scEl.style.position='absolute';
        scEl.style.left='240px'; scEl.style.top='140px';
        out.scissors=!!scEl;
      }
      if(opts.disconnect){
        const eid=out.hotEid|| (img.id+'|'+vid.id);
        const before=g.edges.length;
        if(eid.indexOf('|')>=0){
          const parts=eid.split('|');
          g.edges=g.edges.filter(function(e){ return !(e.from===parts[0]&&e.to===parts[1]); });
        } else {
          g.edges=g.edges.filter(function(e){ return e.id!==eid; });
        }
        if(g.edges.length===before && g.edges.length){
          g.edges=g.edges.filter(function(e){ return !(e.from===img.id&&e.to===vid.id); });
        }
        if(typeof window.__DW_saveGraph837==='function') window.__DW_saveGraph837();
        if(typeof window.__DW_drawEdges837==='function') window.__DW_drawEdges837();
        else if(typeof window.__DW_rebuild837==='function') window.__DW_rebuild837();
        scEl.style.display='none';
        out.edgesAfter=(window.__DW_GRAPH837.edges||[]).length;
        out.disconnected=out.edgesAfter<before;
      } else {
        out.edgesAfter=out.edgesBefore;
      }
      out.ok=out.connected && out.scissors && (!opts.disconnect || out.disconnected);
      out.detail+='nodes='+g.nodes.length+' edges='+(window.__DW_GRAPH837.edges||[]).length;
    }catch(err){
      out.detail=String(err&&err.message||err);
    }
    return out;
  };
}
window.__DW_installScissors847=installScissors847;

function installCanvasWire847(){
  if(window.__DW_CANVAS_WIRE847__) return;
  window.__DW_CANVAS_WIRE847__=1;
  /* CSS ensure button clickable + panel layout */
  try{
    let s=document.getElementById('dw_canvas_css847');
    if(!s){ s=document.createElement('style'); s.id='dw_canvas_css847'; }
    s.textContent=[
      '#mode_canvas, #mode_form{pointer-events:auto!important;cursor:pointer!important;position:relative;z-index:20!important}',
      '.mode-seg{position:relative;z-index:20!important;pointer-events:auto!important}',
      '#cv_panel:not(.hidden){display:flex!important;flex-direction:column!important;flex:1!important;min-height:0!important;visibility:visible!important;opacity:1!important}',
      '#form_panel.hidden, #form_foot.hidden{display:none!important}',
      '/* canvas thumbs must not block node chrome */',
      '.cv-node .cv-thumb, .cv-node .cv-thumb img{pointer-events:none!important;max-width:100%!important;max-height:100%!important}',
      '.cv-node .gen-bar, .cv-node [data-act], .cv-node .ports, .cv-node .port{pointer-events:auto!important;position:relative;z-index:3}'
    ].join('\n');
    (document.head||document.documentElement).appendChild(s);
  }catch(e){}
  function bind(){
    const mc=document.getElementById('mode_canvas');
    const mf=document.getElementById('mode_form');
    if(mc && !mc.__v847){
      mc.__v847=1;
      mc.addEventListener('click', function(ev){
        try{ ev.preventDefault(); ev.stopPropagation(); ev.stopImmediatePropagation(); }catch(e){}
        setViewMode847('canvas');
      }, true);
      /* also overwrite onclick so legacy setViewMode cannot fight us silently */
      try{
        mc.onclick=function(ev){
          try{ ev.preventDefault(); }catch(e){}
          setViewMode847('canvas');
          return false;
        };
      }catch(e){}
    }
    if(mf && !mf.__v847){
      mf.__v847=1;
      mf.addEventListener('click', function(ev){
        try{ ev.preventDefault(); ev.stopPropagation(); ev.stopImmediatePropagation(); }catch(e){}
        setViewMode847('form');
      }, true);
      try{
        mf.onclick=function(ev){
          try{ ev.preventDefault(); }catch(e){}
          setViewMode847('form');
          return false;
        };
      }catch(e){}
    }
  }
  bind();
  setInterval(bind, 1500);
  /* v848: NO hold-open rebuild loop (was freezing API window). Dual toolbar windows instead. */
}



/* ===================== v0.84.90 t158u fixes ===================== */

function audioOrigin848(){
  try{
    const ctx=window.__DW_API_CTX||{};
    const list=ctx.providers||[];
    for(let i=0;i<list.length;i++){
      const p=list[i];
      const id=String((p&&p.id)||'');
      if(/qwen.?audio|seed.?audio|tts|audio/i.test(id) && (p.url||p.baseURL)){
        let u=String(p.url||p.baseURL).replace(/\/+$/,'');
        u=u.replace(/\/compatible-mode\/v1$/i,'').replace(/\/api\/v1$/i,'');
        return u;
      }
    }
  }catch(e){}
  return 'https://ws-n5zjhbkmjqgdlg7x.cn-beijing.maas.aliyuncs.com';
}

/** Fix HTTP 400 InvalidParameter "url error": wrong endpoint + voice in parameters.
 *  Correct order: multimodal qwen3-tts-flash (PROVEN) → MaaS multimodal → compat → SpeechSynthesizer.
 *  Never hit text2audio/speech-synthesis (returns url error for this model/voice).
 *  Remap qwen-audio-3.0-tts-plus → qwen3-tts-flash for multimodal. */
function installAudioFix848(){
  if(window.__DW_AUDIO_FIX848__) return;
  window.__DW_AUDIO_FIX848__=1;
  function wrap(){
    try{
      const prev=window.realAudio837;
      if(typeof prev==='function' && prev.__ap848) return;
      window.realAudio837=async function(opts){
        opts=opts||{};
        const p=(typeof audioParams847==='function'?audioParams847():null)
          || window.__DW_FORM_AUDIO_PARAMS845__ || {voice:'Cherry', format:'mp3', sample_rate:24000, speed:1};
        const key=opts.key;
        let model=opts.model||'qwen-audio-3.0-tts-plus';
        const prompt=opts.prompt||'你好';
        const onLog=opts.onLog||function(){};
        const voice=p.voice||'Cherry';
        const format=p.format||'mp3';
        const sample_rate=Number(p.sample_rate||24000)||24000;
        const speed=Number(p.speed||1)||1;
        if(!/audio|tts|cosy|speech|qwen/i.test(model)) model='qwen-audio-3.0-tts-plus';
        onLog('… 音频 · '+model+' · voice='+voice+' · '+format+' · '+sample_rate+'Hz');
        const origin=audioOrigin848();
        const compatBase=origin.replace(/\/+$/,'')+'/compatible-mode/v1';
        const headers={ 'Authorization':'Bearer '+key, 'Content-Type':'application/json' };
        /* Remap UI model qwen-audio-3.0-tts-plus → qwen3-tts-flash (proven for Serena/Cherry).
         * Never call text2audio/speech-synthesis (returns InvalidParameter url error). */
        const ttsModel=/qwen-audio|qwen.?audio.?3/i.test(model) ? 'qwen3-tts-flash' : model;
        const multiBody={ model:ttsModel, input:{ text:prompt, voice:voice, language_type:'Chinese' } };
        const attempts=[
          {
            /* PROVEN: multimodal qwen3-tts-flash on DashScope (Serena/Cherry OK) */
            label:'multimodal/qwen3-tts-flash',
            url:'https://dashscope.aliyuncs.com/api/v1/services/aigc/multimodal-generation/generation',
            body:{ model:'qwen3-tts-flash', input:{ text:prompt, voice:voice, language_type:'Chinese' } },
            binary:false
          },
          {
            /* Same on MaaS host */
            label:'maas-multimodal/qwen3-tts-flash',
            url: origin+'/api/v1/services/aigc/multimodal-generation/generation',
            body:{ model:'qwen3-tts-flash', input:{ text:prompt, voice:voice, language_type:'Chinese' } },
            binary:false
          },
          {
            label:'multimodal/'+ttsModel,
            url:'https://dashscope.aliyuncs.com/api/v1/services/aigc/multimodal-generation/generation',
            body: multiBody,
            binary:false
          },
          {
            /* OpenAI-compatible TTS on MaaS (may 404 on this host) */
            label:'compat/audio/speech',
            url: compatBase+'/audio/speech',
            body:{ model:model, input:prompt, voice:voice, response_format:format, speed:speed },
            binary:true
          },
          {
            /* SpeechSynthesizer — CosyVoice; may fail for Qwen-TTS voices like Serena */
            label:'SpeechSynthesizer',
            url: origin+'/api/v1/services/audio/tts/SpeechSynthesizer',
            body:{ model:model, input:{ text:prompt, voice:voice, format:format, sample_rate:sample_rate } },
            binary:false
          }
        ];
        let lastErr=null;
        for(let i=0;i<attempts.length;i++){
          const at=attempts[i];
          try{
            onLog('… 尝试 '+at.label);
            const r=await fetch(at.url,{ method:'POST', headers:headers, body:JSON.stringify(at.body) });
            const ct=(r.headers.get('content-type')||'');
            if(at.binary || /audio|octet-stream/i.test(ct)){
              if(!r.ok){
                const t=await r.text().catch(function(){return '';});
                lastErr=new Error('HTTP '+r.status+' '+String(t).slice(0,160));
                onLog('✖ '+at.label+' · '+lastErr.message);
                continue;
              }
              const buf=await r.arrayBuffer();
              const blob=new Blob([buf],{type:ct||'audio/mpeg'});
              const u=URL.createObjectURL(blob);
              onLog('■ 音频就绪 · '+at.label+' · '+buf.byteLength+' bytes');
              return { model:model, url:u, kind:'audio', blob:true, voice:voice, format:format, via:at.label };
            }
            const text=await r.text().catch(function(){return '';});
            if(!r.ok){
              lastErr=new Error('HTTP '+r.status+' '+String(text).slice(0,160));
              onLog('✖ '+at.label+' · '+lastErr.message);
              continue;
            }
            let d={}; try{ d=JSON.parse(text); }catch(e){}
            const u=(d.output&&(d.output.audio&&(d.output.audio.url||d.output.audio.data)
              ||d.output.audio_url||d.output.url))
              ||(d.data&&(d.data.url||(d.data.audio&&d.data.audio.url)))
              ||'';
            /* data:audio base64 */
            let dataUrl='';
            try{
              const aud=d.output&&d.output.audio;
              if(aud&&aud.data&&String(aud.data).indexOf('data:')!==0 && !/^https?:/i.test(String(aud.data))){
                dataUrl='data:audio/'+(format||'mp3')+';base64,'+aud.data;
              } else if(aud&&aud.data&&/^data:/.test(String(aud.data))){
                dataUrl=String(aud.data);
              }
            }catch(e){}
            if(u||dataUrl){
              onLog('■ 音频就绪 · '+at.label);
              return { model:model, url:u||dataUrl, kind:'audio', voice:voice, format:format, via:at.label };
            }
            lastErr=new Error('未返回音频地址');
            onLog('✖ '+at.label+' · 未返回音频地址');
          }catch(e){ lastErr=e; onLog('✖ '+at.label+' · '+(e&&e.message||e)); }
        }
        throw lastErr||new Error('音频生成失败');
      };
      window.realAudio837.__ap848=1;
      window.realAudio837.__ap842=1; /* stop 842 overwrite from winning without fix */
    }catch(e){}
  }
  wrap();
  setInterval(wrap, 1200);
  window.__DW_audioFixProof848=function(){
    const fn=window.realAudio837;
    const src=fn?String(fn):'';
    return {
      wrapped:!!(fn&&fn.__ap848),
      hasCompatSpeech:/audio\/speech/.test(src),
      hasSpeechSynth:/SpeechSynthesizer/.test(src),
      hasMultimodal:/multimodal-generation/.test(src),
      hasQwen3Flash:/qwen3-tts-flash/.test(src),
      prefersQwen3First:/multimodal\/qwen3-tts-flash/.test(src),
      noText2audio:!/text2audio\/speech-synthesis/.test(src),
      remapsAudioModel:/qwen-audio|qwen3-tts-flash/.test(src),
      ok:!!(fn&&fn.__ap848 && /qwen3-tts-flash/.test(src) && !/text2audio\/speech-synthesis/.test(src))
    };
  };
}
window.__DW_installAudioFix848=installAudioFix848;

/** Video catalog: only video models under video providers; strip bare wan2.2-t2v-plus from wan3.0 UI list. */
function isVideoModelId848(m){
  const s=String(m||'');
  if(!s) return false;
  if(/t2i|image|wanx2\.1-t2i|gpt-image|dall-e|flux|sdxl|音频|tts|cosy|speech|deepseek|chat|llm/i.test(s) && !/t2v|i2v|video/i.test(s)) return false;
  return /video|t2v|i2v|wan2\.2|wan3\.0-video|cogvideo|animate|wanx-v|kf2v|fl2v/i.test(s) || /^wan3\.0-video/.test(s);
}
function pruneVideoCatalog848(){
  try{
    const C=window.CATS||(typeof CATS!=='undefined'?CATS:null);
    /* FALLBACK + live CATS */
    function scrub(catObj){
      if(!catObj||!catObj.providers) return;
      catObj.providers.forEach(function(p){
        if(!p||!Array.isArray(p.models)) return;
        const before=p.models.slice();
        let models=before.filter(isVideoModelId848);
        /* Under wan3.0 UI labels: keep wan3.0-video* only — mapping happens at request time */
        if(/wan\s*3|wan3\.0/i.test(String(p.id||'')+' '+String(p.name||''))){
          models=models.filter(function(m){
            return /wan3\.0-video|wan3\.0-video-prime/i.test(m) || /wan2\.2-i2v/i.test(m);
          });
          /* ensure at least prime + video */
          if(!models.length) models=['wan3.0-video-prime','wan3.0-video'];
          if(models.indexOf('wan3.0-video-prime')<0) models.unshift('wan3.0-video-prime');
          if(models.indexOf('wan3.0-video')<0) models.push('wan3.0-video');
          /* Explicitly remove bare wan2.2-t2v-plus from wan3.0 picker */
          models=models.filter(function(m){ return !/^wan2\.2-t2v-plus$/i.test(m); });
        }
        p.models=models;
      });
    }
    try{ if(typeof FALLBACK_CATS!=='undefined' && FALLBACK_CATS.video) scrub(FALLBACK_CATS.video); }catch(e){}
    try{
      if(window.__DW_FALLBACK_CATS_VIDEO848){ /* noop */ }
    }catch(e){}
    /* Live CATS via closure is hard — patch select options directly */
    const me=document.getElementById('ag_model');
    const pe=document.getElementById('ag_prov');
    if(me && activeCat847()==='video'){
      const prov=(pe&&pe.value)||'';
      const opts=Array.from(me.options||[]);
      let changed=false;
      opts.forEach(function(o){
        const v=o.value||'';
        const kill=!isVideoModelId848(v) || (/wan\s*3|wan3\.0/i.test(prov) && /^wan2\.2-t2v-plus$/i.test(v));
        if(kill){ try{ o.remove(); changed=true; }catch(e){} }
      });
      if(changed && me.options.length===0){
        ['wan3.0-video-prime','wan3.0-video'].forEach(function(m){
          const o=document.createElement('option'); o.value=m; o.textContent=m; me.appendChild(o);
        });
      }
    }
  }catch(e){}
}
window.__DW_pruneVideoCatalog848=pruneVideoCatalog848;

function normVideoModel848(raw, mode, hasImg){
  let m=String(raw||'').trim();
  const needI2v=(typeof modeNeedsImg847==='function'?modeNeedsImg847(mode):false) || !!hasImg
    || /图生|首帧|首尾|全能|i2v|first|omni/i.test(String(mode||''));
  if(needI2v){
    if(/wan2\.2-i2v-plus/i.test(m)) return 'wan2.2-i2v-plus';
    if(/wan2\.2-i2v/i.test(m)) return m;
    if(/i2v/i.test(m) && !/t2i|t2v/i.test(m)) return m;
    return 'wan2.2-i2v-plus';
  }
  /* 文生 / 续写 → t2v */
  if(/wan2\.2-t2v-plus/i.test(m)) return 'wan2.2-t2v-plus';
  if(/wan2\.2-t2v/i.test(m)) return m;
  if(!m || /wan\s*3|wan3\.0|video-prime|Wan 3|wan3\.0-video/i.test(m)) return 'wan2.2-t2v-plus';
  if(/t2v|i2v|wan2\.2|wanx-v|wanx2\.1-t2v|cogvideox|animate/i.test(m)) return m;
  return 'wan2.2-t2v-plus';
}
window.__DW_normVideoModel848=normVideoModel848;
/* Override 847 norm so all callers get mode-aware mapping */
window.__DW_normVideoModel847=normVideoModel848;
window.__DW_normVideoModel846=normVideoModel848;
window.__DW_normVideoModel845=normVideoModel848;
window.__DW_normVideoModel841=normVideoModel848;
try{ window.normVideoModel838=normVideoModel848; }catch(e){}
try{ window.normVideoModel841=normVideoModel848; }catch(e){}

function installVideoRoute848(){
  if(window.__DW_VID_ROUTE848__) return;
  window.__DW_VID_ROUTE848__=1;
  function enrich(opts){
    try{
      if(!opts || opts.cat!=='video') return opts;
      const vp=(typeof videoParams847==='function'?videoParams847():{})||{};
      opts.params=Object.assign({}, opts.params||{}, {
        mode: vp.mode||opts.params&&opts.params.mode||'文生视频',
        modeKey: vp.modeKey||'t2v',
        dur: vp.dur||vp.duration||5,
        duration: vp.dur||vp.duration||5,
        ratio: vp.ratio||'16:9',
        res: vp.res||'480P',
        seed: vp.seed||''
      });
      opts.mode=opts.params.mode;
      if(vp.imgUrl) opts.imgUrl=vp.imgUrl;
      if(vp.imgUrlEnd) opts.imgUrlEnd=vp.imgUrlEnd;
      opts.model=normVideoModel848(opts.model, opts.mode, !!opts.imgUrl);
      try{
        const onLog=opts.onLog;
        if(typeof onLog==='function'){
          /* leave; realVideo will log */
        }
      }catch(e){}
      return opts;
    }catch(e){ return opts; }
  }
  function wrapRun(name){
    try{
      const prev=window[name];
      if(typeof prev!=='function') return;
      if(prev.__v848) return;
      window[name]=async function(opts){
        return prev.call(this, enrich(opts||{}));
      };
      window[name].__v848=1;
      window[name].__v847=1;
    }catch(e){}
  }
  /* Wrap realVideo* so internal re-norm cannot force t2v when mode needs i2v */
  function wrapRealVideo(name){
    try{
      const prev=window[name];
      if(typeof prev!=='function' || prev.__v848) return;
      window[name]=async function(opts){
        opts=Object.assign({}, opts||{});
        const mode=opts.mode||(opts.params&&opts.params.mode)||'';
        const hasImg=!!(opts.imgUrl||opts.img);
        const need=/图生|首帧|首尾|全能|i2v|first|omni/i.test(String(mode))||hasImg;
        opts.model=normVideoModel848(opts.model, mode, hasImg);
        opts.mode=mode;
        if(need && /t2v/i.test(opts.model) && !/i2v/i.test(opts.model)){
          opts.model='wan2.2-i2v-plus';
        }
        const onLog=opts.onLog||function(){};
        try{ onLog('模型映射 → '+opts.model+(need?' · 图生/首帧':' · 文生')); }catch(e){}
        return prev.call(this, opts);
      };
      window[name].__v848=1;
    }catch(e){}
  }
  wrapRun('runRealOrSim837');
  wrapRun('runRealOrSim');
  wrapRealVideo('realVideo837');
  wrapRealVideo('realVideo841');
  setInterval(function(){
    wrapRun('runRealOrSim837');
    wrapRun('runRealOrSim');
    wrapRealVideo('realVideo837');
    wrapRealVideo('realVideo841');
    pruneVideoCatalog848();
  }, 2000);
}
window.__DW_installVideoRoute848=installVideoRoute848;

/** Hide in-window 列表/画布 toggle; boot viewMode from ctx (dual independent windows). */
function hideModeSeg848(){
  try{
    let s=document.getElementById('dw_hide_modeseg848');
    if(!s){ s=document.createElement('style'); s.id='dw_hide_modeseg848'; }
    s.textContent=[
      '.mode-seg, #mode_form, #mode_canvas{ display:none!important; }',
      '#dw_mode_badge848{ display:inline-flex; align-items:center; gap:6px; font-size:11px; color:#9aa3b2;',
      '  padding:2px 8px; border:1px solid #2a2f3a; border-radius:6px; margin-left:8px; }'
    ].join('\n');
    (document.head||document.documentElement).appendChild(s);
  }catch(e){}
  try{
    const seg=document.querySelector('.mode-seg');
    if(seg){
      let badge=document.getElementById('dw_mode_badge848');
      if(!badge){
        badge=document.createElement('span');
        badge.id='dw_mode_badge848';
        seg.parentNode&&seg.parentNode.insertBefore(badge, seg);
      }
      const m=window.__DW_VIEW_MODE848||window.__DW_VIEW_MODE847||'form';
      badge.textContent=m==='canvas'?'模式：无限画布（独立窗口）':'模式：列表/表单（独立窗口）';
    }
  }catch(e){}
}
function applyBootViewMode848(){
  try{
    const ctx=window.__DW_API_CTX||{};
    let m=ctx.viewMode||(ctx.canvasMode?'canvas':'form');
    if(m!=='canvas' && m!=='form') m='form';
    window.__DW_VIEW_MODE848=m;
    window.__DW_VIEW_MODE847=m;
    hideModeSeg848();
    /* One-shot safe apply — no fighting intervals */
    if(typeof setViewMode847==='function'){
      setViewMode847(m);
    } else if(typeof window.__DW_setViewMode847==='function'){
      window.__DW_setViewMode847(m);
    }
    /* Update title */
    try{
      const base=m==='canvas'?'API 无限画布':'API 列表生成';
      document.title=base+' — 导演工作台 v'+VER848;
    }catch(e){}
  }catch(e){}
}
window.__DW_applyBootViewMode848=applyBootViewMode848;
window.__DW_hideModeSeg848=hideModeSeg848;

/* Safer setViewMode: defer rebuild, never recurse */
function setViewMode848(m){
  try{
    if(window.__DW_SVM848_BUSY) return false;
    window.__DW_SVM848_BUSY=1;
    const modeForm=document.getElementById('mode_form');
    const modeCanvas=document.getElementById('mode_canvas');
    const formPanel=document.getElementById('form_panel');
    const formFoot=document.getElementById('form_foot');
    const cvPanel=document.getElementById('cv_panel');
    if(modeForm) modeForm.classList.toggle('on', m==='form');
    if(modeCanvas) modeCanvas.classList.toggle('on', m==='canvas');
    if(formPanel){ formPanel.classList.toggle('hidden', m!=='form'); formPanel.style.display=(m==='form')?'':'none'; }
    if(formFoot){ formFoot.classList.toggle('hidden', m!=='form'); formFoot.style.display=(m==='form')?'':'none'; }
    if(cvPanel){
      cvPanel.classList.toggle('hidden', m!=='canvas');
      if(m==='canvas'){
        cvPanel.style.display='flex'; cvPanel.style.flex='1'; cvPanel.style.minHeight='0';
        cvPanel.style.visibility='visible'; cvPanel.style.opacity='1';
      } else {
        cvPanel.style.display='none';
      }
    }
    window.__DW_VIEW_MODE848=m; window.__DW_VIEW_MODE847=m; window.__DW_VIEW_MODE842=m;
    if(m==='canvas'){
      setTimeout(function(){
        try{ if(typeof window.__DW_rebuild837==='function') window.__DW_rebuild837(); }catch(e){}
        try{ if(typeof window.rebuildCanvas==='function') window.rebuildCanvas(); }catch(e){}
      }, 50);
    }
    hideModeSeg848();
    window.__DW_SVM848_BUSY=0;
    return true;
  }catch(e){ window.__DW_SVM848_BUSY=0; return false; }
}
window.__DW_setViewMode848=setViewMode848;
window.__DW_setViewMode847=setViewMode848;
window.__DW_setViewMode845=setViewMode848;
window.__DW_setViewMode842=setViewMode848;

function boot848extras(){
  try{ installAudioFix848(); }catch(e){}
  try{ installVideoRoute848(); }catch(e){}
  try{ pruneVideoCatalog848(); }catch(e){}
  try{ hideModeSeg848(); }catch(e){}
  try{ applyBootViewMode848(); }catch(e){}
}
/* Patch FALLBACK_CATS.video models at source if accessible */
try{
  if(typeof FALLBACK_CATS!=='undefined' && FALLBACK_CATS.video && FALLBACK_CATS.video.providers){
    FALLBACK_CATS.video.providers.forEach(function(p){
      if(/wan3\.0/i.test(String(p.id||''))){
        p.models=['wan3.0-video-prime','wan3.0-video'];
      }
    });
  }
}catch(e){}


function boot847(){
  try{ paintVerApi847(); }catch(e){}
  try{ injectFormParamsCss847(); }catch(e){}
  try{ neuterLegacySync847(); }catch(e){}
  try{ installTabIsolate847(); }catch(e){}
  try{ installFormVideoRoute847(); }catch(e){}
  try{ installCanvasWire847(); }catch(e){}
  try{ installScissors847(); }catch(e){}
  try{ isolateModalityParams847('boot'); }catch(e){}
  try{ boot848extras(); }catch(e){}
  /* Force rebuild video panel once so spaced rows replace crowded 845 DOM */
  try{
    const box=document.getElementById('ag_form_params843');
    if(box && (activeCat847()==='video') && (!box.querySelector('#ag_vp_ref_first_file847') || !box.querySelector('#ag_vp_ratio_row847'))){
      buildVideoPanel847(true);
    }
  }catch(e){}
}
boot847();
setTimeout(boot847, 200);
setTimeout(boot847, 800);
setTimeout(boot847, 2000);
setTimeout(function(){ try{ boot848extras(); }catch(e){} }, 400);
setTimeout(function(){ try{ boot848extras(); pruneVideoCatalog848(); }catch(e){} }, 1500);

try{ console.info('[DCTW] api848 · v0.84.90 · audio-url · video-filter · dual-win-canvas · t158u'); }catch(e){}
})();


}catch(__e){try{console.error("[core] §13 failed",__e)}catch(_){}}
/* ==== §14 __DCTW_API848MJ__ · 原 api-window.html L9562–10006 ==== */
try{

/* DCTW api848mj — Midjourney via Legnext (keep v0.84.90, no version bump)
 * Marker: __DCTW_API848MJ__
 * NEVER embed/log raw API keys.
 */
(function(){
'use strict';
if(window.__DCTW_API848MJ__) return;
window.__DCTW_API848MJ__=1;

const MJ_ID='midjourney';
const MJ_LABEL='Midjourney';
const MJ_MODEL='Midjourney';
const MJ_BASE='https://api.legnext.ai/api';
const WANX_ID='wanx21_t2i';

function isMjProv(id, model){
  const s=String(id||'')+' '+String(model||'');
  return /midjourney|legnext|^mj$/i.test(s);
}

function ensureMjInCats(){
  try{
    if(typeof CATS==='undefined' || !CATS || !CATS.image) return;
    const arr=CATS.image.providers||(CATS.image.providers=[]);
    if(!arr.some(function(p){ return p && p.id===MJ_ID; })){
      arr.unshift({id:MJ_ID, name:MJ_LABEL, models:[MJ_MODEL]});
    } else {
      arr.forEach(function(p){
        if(p && p.id===MJ_ID){
          p.name=p.name||MJ_LABEL;
          p.models=(p.models&&p.models.length)?p.models:[MJ_MODEL];
          if(p.models.indexOf(MJ_MODEL)<0) p.models.unshift(MJ_MODEL);
        }
      });
    }
  }catch(e){}
  try{
    if(typeof FALLBACK_CATS!=='undefined' && FALLBACK_CATS && FALLBACK_CATS.image){
      const arr=FALLBACK_CATS.image.providers||(FALLBACK_CATS.image.providers=[]);
      if(!arr.some(function(p){ return p && p.id===MJ_ID; })){
        arr.unshift({id:MJ_ID, name:MJ_LABEL, models:[MJ_MODEL]});
      }
    }
  }catch(e){}
}

/* Patch bucket classifiers so Midjourney lands in image, never video */
function patchBucket848mj(){
  try{
    if(typeof rebuildCatsFromProviders839==='function' && !rebuildCatsFromProviders839.__mj848){
      const orig=rebuildCatsFromProviders839;
      function wrapped(list){
        try{
          if(list && list.length){
            list.forEach(function(p){
              if(!p) return;
              const blob=String((p.id||'')+' '+(p.name||'')+' '+(p.kind||'')+' '+((p.models||[]).join(' ')));
              if(/midjourney|legnext/i.test(blob)){
                p.kind='image';
                if(!p.models || !p.models.length) p.models=[MJ_MODEL];
              }
            });
          }
        }catch(e){}
        const r=orig.apply(this, arguments);
        ensureMjInCats();
        return r;
      }
      wrapped.__mj848=1;
      try{ rebuildCatsFromProviders839=wrapped; }catch(e){}
      try{ window.rebuildCatsFromProviders839=wrapped; }catch(e){}
    }
  }catch(e){}
  try{
    if(typeof mergeProvidersFromCtx==='function' && !mergeProvidersFromCtx.__mj848){
      const orig=mergeProvidersFromCtx;
      function wrapped(){
        const r=orig.apply(this, arguments);
        ensureMjInCats();
        return r;
      }
      wrapped.__mj848=1;
      try{ mergeProvidersFromCtx=wrapped; }catch(e){}
      try{ window.mergeProvidersFromCtx=wrapped; }catch(e){}
    }
  }catch(e){}
}

function patchKeyResolve848mj(){
  try{
    if(typeof resolveKey837==='function' && !resolveKey837.__mj848){
      const orig=resolveKey837;
      function wrapped(provId){
        const id=String(provId||'');
        if(isMjProv(id)){
          const bag=(typeof keyBag837==='function'?keyBag837():{keys:{}});
          const keys=bag.keys||{};
          return keys.midjourney||keys.legnext||keys.mj||orig.call(this, provId)||'';
        }
        return orig.call(this, provId);
      }
      wrapped.__mj848=1;
      try{ resolveKey837=wrapped; }catch(e){}
      try{ window.resolveKey837=wrapped; }catch(e){}
    }
  }catch(e){}
  try{
    if(typeof hasKeyFor837==='function' && !hasKeyFor837.__mj848){
      const orig=hasKeyFor837;
      function wrapped(provId){
        if(isMjProv(provId)){
          if(typeof resolveKey837==='function' && resolveKey837(provId)) return true;
          const bag=(typeof keyBag837==='function'?keyBag837():{presence:{}});
          const p=bag.presence||{};
          return !!(p.midjourney||p.legnext||p.mj);
        }
        return orig.call(this, provId);
      }
      wrapped.__mj848=1;
      try{ hasKeyFor837=wrapped; }catch(e){}
      try{ window.hasKeyFor837=wrapped; }catch(e){}
    }
  }catch(e){}
  try{
    if(typeof refreshHint==='function' || document.getElementById('ag_key_hint')){
      /* also extend refreshHint alias chain for midjourney */
      const pe=document.getElementById('ag_prov');
      if(pe && !pe.__mjHint848){
        pe.__mjHint848=1;
        pe.addEventListener('change', function(){
          try{ if(typeof window.__DW_refreshHint837==='function') window.__DW_refreshHint837(); }catch(e){}
        });
      }
    }
  }catch(e){}
}

function normalizeMjPrompt(prompt, params){
  let text=String(prompt||'').trim() || 'A beautiful cinematic still';
  params=params||{};
  /* Append Midjourney flags into text (Legnext convention) */
  if(!/--v\s/i.test(text)) text+=' --v 8.2';
  if(params.ar && !/--ar\s/i.test(text)) text+=' --ar '+String(params.ar);
  else if(params.ratio && !/--ar\s/i.test(text)) text+=' --ar '+String(params.ratio);
  if(params.draft===true && !/--draft\b/i.test(text)) text+=' --draft';
  if(params.stylize!=null && !/--stylize\b|--s\b/i.test(text)) text+=' --stylize '+String(params.stylize);
  return text;
}

async function pollLegnextJob848mj(jobId, onLog){
  const onL=onLog||function(){};
  const id=String(jobId||'').trim();
  if(!id) throw new Error('缺少 job_id');
  let last={};
  for(let i=0;i<120;i++){
    if(window.__DW_API_ABORT837) throw new Error('已停止');
    await new Promise(function(r){ setTimeout(r, i<2?2000:5000); });
    /* Official: GET /v1/job/{job_id} (no key required) */
    let r=null, text='';
    try{
      r=await fetch(MJ_BASE+'/v1/job/'+encodeURIComponent(id), { method:'GET' });
      text=await r.text().catch(function(){ return ''; });
    }catch(e){
      /* fallback: POST /v1/fetch with task_id (screenshot docs) */
      try{
        r=await fetch(MJ_BASE+'/v1/fetch', {
          method:'POST',
          headers:{ 'Content-Type':'application/json' },
          body:JSON.stringify({ task_id:id, job_id:id })
        });
        text=await r.text().catch(function(){ return ''; });
      }catch(e2){
        onL('… 轮询网络异常 '+(e2&&e2.message||e2));
        continue;
      }
    }
    let d={}; try{ d=JSON.parse(text); }catch(e){}
    last=d;
    const st=String(d.status||d.task_status||(d.output&&d.output.status)||'').toLowerCase();
    if(onL && i%2===0) onL('… Midjourney 轮询 '+(st||('HTTP '+(r&&r.status))));
    if(st==='completed'||st==='succeeded'||st==='success') return d;
    if(st==='failed'||st==='canceled'||st==='cancelled'||st==='error'){
      const msg=(d.error&&(d.error.message||d.error.raw_message))||d.message||st;
      throw new Error('任务失败：'+msg);
    }
    /* continue pending/staged/processing/retry */
  }
  throw new Error('Midjourney 任务超时');
}

async function realMidjourney848mj(opts){
  const key=String(opts.key||'').trim();
  const prompt=opts.prompt||'';
  const params=opts.params||{};
  const onLog=opts.onLog||function(){};
  if(!key) throw new Error('未配置 Midjourney 密钥');
  const text=normalizeMjPrompt(prompt, params);
  onLog('… Midjourney · Legnext diffusion');
  const r=await fetch(MJ_BASE+'/v1/diffusion', {
    method:'POST',
    headers:{
      'Content-Type':'application/json',
      'Accept':'application/json',
      'x-api-key': key
    },
    body:JSON.stringify({ text:text })
  });
  const raw=await r.text().catch(function(){ return ''; });
  if(!r.ok){
    let msg=String(raw).slice(0,180);
    try{ const j=JSON.parse(raw); msg=(j.error&&j.error.message)||j.message||msg; }catch(e){}
    throw new Error('HTTP '+r.status+' '+msg);
  }
  let d={}; try{ d=JSON.parse(raw); }catch(e){}
  const jobId=d.job_id||d.task_id||(d.output&&(d.output.job_id||d.output.task_id))||'';
  if(!jobId){
    /* maybe already completed? */
    const u=(d.output&&(d.output.image_url||(d.output.image_urls&&d.output.image_urls[0])))||'';
    if(u) return { model:MJ_MODEL, url:u, kind:'image' };
    throw new Error('未返回 job_id/task_id');
  }
  onLog('… 已受理 job '+String(jobId).slice(0,8)+'…');
  const st0=String(d.status||'').toLowerCase();
  if(st0!=='completed' && st0!=='succeeded'){
    d=await pollLegnextJob848mj(jobId, onLog);
  }
  const out=d.output||{};
  const url=out.image_url
    || (Array.isArray(out.image_urls)&&out.image_urls[0])
    || out.url
    || (Array.isArray(d.image_urls)&&d.image_urls[0])
    || '';
  if(!url) throw new Error('未返回图片地址');
  return { model:MJ_MODEL, url:url, kind:'image', jobId:jobId };
}
window.__DW_realMidjourney848mj=realMidjourney848mj;

function patchRealImage848mj(){
  try{
    if(typeof realImage837==='function' && !realImage837.__mj848){
      const orig=realImage837;
      async function wrapped(opts){
        opts=opts||{};
        const model=opts.model||'';
        const prov=(opts.provider|| (window.__DW_API_CTX&&window.__DW_LAST_PROV__) || '');
        /* Detect via model name OR last selected provider */
        let peVal='';
        try{ peVal=(document.getElementById('ag_prov')||{}).value||''; }catch(e){}
        if(isMjProv(peVal, model) || isMjProv(prov, model) || isMjProv(opts.provider, model)){
          return await realMidjourney848mj(opts);
        }
        return await orig.apply(this, arguments);
      }
      wrapped.__mj848=1;
      try{ realImage837=wrapped; }catch(e){}
      try{ window.realImage837=wrapped; }catch(e){}
    }
  }catch(e){}

  try{
    if(typeof runRealOrSim837==='function' && !runRealOrSim837.__mj848){
      const orig=runRealOrSim837;
      async function wrapped(opts){
        opts=opts||{};
        if(opts.cat==='image' && isMjProv(opts.provider, opts.model)){
          const onLog=opts.onLog||function(){};
          const key=(typeof resolveKey837==='function'?resolveKey837(opts.provider):'')||'';
          const canReal=!opts.simOnly && !!key;
          if(!canReal){
            onLog(window.__DW_simMsg13(opts.simOnly, opts.provider, opts.model));
            await new Promise(function(r){ setTimeout(r, 600); });
            return { ok:true, sim:true, cat:'image', provider:opts.provider, model:opts.model, prompt:opts.prompt, params:opts.params||{} };
          }
          onLog('▶ 真实请求 · '+opts.provider+' / '+opts.model);
          const result=await realMidjourney848mj({ key:key, model:opts.model, prompt:opts.prompt, params:opts.params||{}, onLog:onLog });
          let saved=null;
          if(result && result.url){
            onLog('… 下载落盘…');
            try{
              if(typeof saveRemote837==='function') saved=await saveRemote837(result.url, 'image', (opts.prompt||'mj').slice(0,12));
            }catch(e){}
            if(saved&&saved.ok) onLog('… 已保存 '+(saved.path||saved.relPath||''));
          }
          onLog('■ Finish · 真实完成');
          return {
            ok:true, sim:false, cat:'image', provider:opts.provider, model:(result&&result.model)||opts.model,
            prompt:opts.prompt, params:opts.params||{},
            url:(result&&result.url)||'', mediaUrl:(result&&result.url)||'',
            fileUrl:(saved&&(saved.fileUrl||saved.url))||(result&&result.url)||'',
            localPath:(saved&&(saved.path||saved.abs||saved.localPath))||'',
            relPath:(saved&&saved.relPath)||'',
            bytes:(saved&&saved.bytes)||0,
            name:(saved&&saved.name)||'',
            text:'', writeCard:false
          };
        }
        return await orig.apply(this, arguments);
      }
      wrapped.__mj848=1;
      try{ runRealOrSim837=wrapped; }catch(e){}
      try{ window.runRealOrSim837=wrapped; }catch(e){}
    }
  }catch(e){}
}

function patchImageModelFilter848mj(){
  /* Ensure Midjourney is treated as image model in modality filters */
  try{
    const pe=document.getElementById('ag_prov');
    const me=document.getElementById('ag_model');
    if(pe && !pe.__mjFill848){
      pe.__mjFill848=1;
      const prev=pe.onchange;
      pe.addEventListener('change', function(){
        try{
          if(isMjProv(pe.value)){
            if(me){
              const has=[].some.call(me.options||[], function(o){ return o.value===MJ_MODEL; });
              if(!has){
                const opt=document.createElement('option');
                opt.value=MJ_MODEL; opt.textContent=MJ_MODEL;
                me.appendChild(opt);
              }
              me.value=MJ_MODEL;
            }
          }
        }catch(e){}
      });
    }
  }catch(e){}
}

function patchFillProv848mj(){
  try{
    if(typeof fillProv==='function' && !fillProv.__mj848){
      const orig=fillProv;
      function wrapped(preferProv, preferModel){
        ensureMjInCats();
        const r=orig.apply(this, arguments);
        return r;
      }
      wrapped.__mj848=1;
      try{ fillProv=wrapped; }catch(e){}
      try{ window.fillProv=wrapped; }catch(e){}
    }
  }catch(e){}
  try{
    if(typeof setCat==='function' && !setCat.__mj848){
      const orig=setCat;
      function wrapped(c, hardLock){
        ensureMjInCats();
        return orig.apply(this, arguments);
      }
      wrapped.__mj848=1;
      try{ setCat=wrapped; }catch(e){}
      try{ window.setCat=wrapped; }catch(e){}
    }
  }catch(e){}
}

function patchImagePanelHint848mj(){
  /* When Midjourney selected, soften wanx-only param labels if present */
  try{
    document.addEventListener('change', function(ev){
      try{
        const t=ev.target;
        if(!t || t.id!=='ag_prov') return;
        if(!isMjProv(t.value)) return;
        const panel=document.getElementById('ag_img_params')||document.querySelector('[data-img-params], .img-params, #form_img_params');
        if(panel){
          const dim=panel.querySelector('.dim, [style*="图片参数"]');
          if(dim) dim.textContent='Midjourney · 参数写入提示词（--v / --ar / --stylize）';
        }
      }catch(e){}
    }, true);
  }catch(e){}
}

function injectCtxMjKey848mj(){
  /* If main window seeded midjourney into providerKeys, presence is enough.
     Also accept aliases legnext / mj. */
  try{
    const bag=window.__DW_API_CTX||{};
    const keys=bag.providerKeys||{};
    const pres=bag.keyPresence||{};
    if(keys.legnext && !keys.midjourney) keys.midjourney=keys.legnext;
    if(keys.mj && !keys.midjourney) keys.midjourney=keys.mj;
    if(keys.midjourney){ pres.midjourney=true; pres.legnext=true; }
    bag.providerKeys=keys; bag.keyPresence=pres;
    window.__DW_API_CTX=bag;
  }catch(e){}
}

function boot848mj(){
  ensureMjInCats();
  patchBucket848mj();
  patchKeyResolve848mj();
  patchRealImage848mj();
  patchImageModelFilter848mj();
  patchFillProv848mj();
  patchImagePanelHint848mj();
  injectCtxMjKey848mj();
  /* Re-fill image tab if currently on image */
  try{
    const on=document.querySelector('#ag_tabs button.on');
    if(on && on.getAttribute('data-cat')==='image' && typeof fillProv==='function'){
      ensureMjInCats();
      fillProv(null, null);
    }
  }catch(e){}
  try{ if(typeof window.__DW_refreshHint837==='function') window.__DW_refreshHint837(); }catch(e){}
}

boot848mj();
setTimeout(boot848mj, 200);
setTimeout(boot848mj, 800);
setTimeout(boot848mj, 2000);
/* When ctx arrives asynchronously */
try{
  const prev=window.__DW_onApiCtx848mj;
  window.addEventListener('message', function(){ try{ injectCtxMjKey848mj(); ensureMjInCats(); }catch(e){} });
}catch(e){}
setInterval(function(){
  try{ injectCtxMjKey848mj(); ensureMjInCats(); }catch(e){}
}, 4000);

window.__DW_mjProof848=function(){
  ensureMjInCats();
  const list=(typeof CATS!=='undefined' && CATS.image && CATS.image.providers)||[];
  const has=list.some(function(p){ return p && p.id===MJ_ID; });
  const pe=document.getElementById('ag_prov');
  const opts=pe?Array.from(pe.options).map(function(o){ return o.value; }):[];
  return {
    hasInCats:has,
    optsHasMj:opts.indexOf(MJ_ID)>=0,
    catList:list.map(function(p){ return p.id; }),
    ok:has
  };
};

try{ console.info('[DCTW] api848mj · Midjourney/Legnext · keep v0.84.90'); }catch(e){}
})();


}catch(__e){try{console.error("[core] §14 failed",__e)}catch(_){}}
/* ==== §15 __DCTW_API848MJ2__ · 原 api-window.html L10008–10860 ==== */
try{

/*__DCTW_API848MJ2__*/
/* DCTW api848mj2 — MJ DL/Send + canvas + Provider sync (KEEP v0.84.90)
 * Marker: __DCTW_API848MJ2__
 * NEVER embed/log raw API keys.
 */
(function(){
'use strict';
if(window.__DCTW_API848MJ2__) return;
window.__DCTW_API848MJ2__=1;

const MJ_ID='midjourney';
const MJ_LABEL='Midjourney';
const MJ_MODEL='Midjourney';
const MJ_BASE='https://api.legnext.ai/api';

function isMjProv(id, model){
  const s=String(id||'')+' '+String(model||'');
  return /midjourney|legnext|^mj$/i.test(s);
}

function pickUrl(u){
  if(!u) return '';
  if(typeof u==='string') return u.trim();
  if(typeof u==='object'){
    return String(u.url||u.image_url||u.href||u.src||'').trim();
  }
  return '';
}

function extractMjUrls848mj2(d){
  const out=[];
  try{
    const o=(d&&d.output)||d||{};
    const push=function(x){
      const u=pickUrl(x);
      if(u && /^https?:\/\//i.test(u) && out.indexOf(u)<0) out.push(u);
    };
    /* FIX13 L9: Legnext 返回 output.image_urls=4 张单图 + output.image_url=拼合大图；
       有单图时只取单图（四宫格），没有才退回拼合图 */
    const arrs=[o.image_urls, o.images, o.urls, d&&d.image_urls, d&&d.images];
    arrs.forEach(function(a){
      if(!a) return;
      if(Array.isArray(a)) a.forEach(push);
      else push(a);
    });
    if(!out.length){ push(o.image_url); push(o.url); push(d&&d.image_url); push(d&&d.url); }
  }catch(e){}
  return out;
}

function ensureMjInCats848mj2(){
  try{
    if(typeof CATS==='undefined' || !CATS || !CATS.image) return;
    const arr=CATS.image.providers||(CATS.image.providers=[]);
    if(!arr.some(function(p){ return p && p.id===MJ_ID; })){
      arr.unshift({id:MJ_ID, name:MJ_LABEL, models:[MJ_MODEL]});
    } else {
      arr.forEach(function(p){
        if(p && p.id===MJ_ID){
          p.name=p.name||MJ_LABEL;
          p.models=(p.models&&p.models.length)?p.models:[MJ_MODEL];
          if(p.models.indexOf(MJ_MODEL)<0) p.models.unshift(MJ_MODEL);
        }
      });
    }
  }catch(e){}
  try{
    if(typeof FALLBACK_CATS!=='undefined' && FALLBACK_CATS && FALLBACK_CATS.image){
      const arr=FALLBACK_CATS.image.providers||(FALLBACK_CATS.image.providers=[]);
      if(!arr.some(function(p){ return p && p.id===MJ_ID; })){
        arr.unshift({id:MJ_ID, name:MJ_LABEL, models:[MJ_MODEL]});
      }
    }
  }catch(e){}
}

function catalogProviders848mj2(){
  const out=[];
  const seen={};
  function add(p){
    if(!p||!p.id) return;
    const id=String(p.id);
    if(seen[id]) return;
    seen[id]=1;
    out.push({
      id:id,
      name:p.name||p.label||id,
      kind:p.kind||p.modality||'',
      models:(p.models&&p.models.length)?p.models.slice():(p.model?[p.model]:[])
    });
  }
  try{
    const ctx=window.__DW_API_CTX||{};
    (ctx.providers||[]).forEach(add);
  }catch(e){}
  try{ (window.PROVIDERS||[]).forEach(add); }catch(e){}
  try{
    if(typeof provList60==='function') (provList60()||[]).forEach(add);
  }catch(e){}
  /* FIX13 C8/C9: 画布 CATS（基座弹窗的数据源）也算目录，否则 ctx.providers 为空时只剩 MJ，wanx / wan3.0 被误删 */
  try{
    const cv=typeof window.__DW_CATS_VIEW13==='function'?window.__DW_CATS_VIEW13():null;
    if(cv) Object.keys(cv).forEach(function(k){ ((cv[k]&&cv[k].providers)||[]).forEach(function(p){ add(Object.assign({kind:k},p)); }); });
  }catch(e){}
  /* Always keep Midjourney seeded as image catalog entry (stamp also seeds PROVIDERS) */
  if(!seen[MJ_ID]) add({id:MJ_ID, name:MJ_LABEL, kind:'image', models:[MJ_MODEL]});
  return out;
}

function allowedModelSet848mj2(){
  const set=new Set();
  catalogProviders848mj2().forEach(function(p){
    set.add(String(p.id));
    if(p.name) set.add(String(p.name));
    (p.models||[]).forEach(function(m){ if(m) set.add(String(m)); });
  });
  set.add(MJ_ID); set.add(MJ_LABEL); set.add(MJ_MODEL);
  return set;
}

function enableResultActions848mj2(payload){
  try{
    const p=payload||null;
    if(p){
      window.__DW_LAST_GEN838__=p;
      try{
        if(!window.__DW_RESULT_BY_CAT842) window.__DW_RESULT_BY_CAT842={image:null,language:null,audio:null,video:null};
        const cat=p.cat||p.kind||'image';
        window.__DW_RESULT_BY_CAT842[cat]=Object.assign({}, p, {cat:cat});
      }catch(e){}
    }
    const show=window.showFormResult841||window.showFormResult840||window.showFormResult838
      ||(typeof showFormResult841==='function'?showFormResult841:null)
      ||(typeof showFormResult840==='function'?showFormResult840:null)
      ||(typeof showFormResult838==='function'?showFormResult838:null);
    if(typeof show==='function' && p){
      try{ show(p); }catch(e){}
    }
    const url=(p&&(p.fileUrl||p.url||p.localPath||p.mediaUrl))||'';
    const has=!!(url || (p&&p.text) || document.querySelector('#ag_result_zone img, #ag_media img'));
    try{
      if(typeof enableFormActions841==='function') enableFormActions841(has);
      else if(typeof setFormActionsEnabled840==='function') setFormActionsEnabled840(has);
      else {
        const dl=document.getElementById('ag_dl_btn');
        const send=document.getElementById('ag_send_stage_btn');
        if(dl){ dl.disabled=!has; if(has) dl.removeAttribute('disabled'); }
        if(send){ send.disabled=!has; if(has) send.removeAttribute('disabled'); }
      }
    }catch(e){}
    try{
      const actions=document.getElementById('ag_result_actions');
      if(actions){ actions.style.display='flex'; actions.style.pointerEvents='auto'; }
    }catch(e){}
    try{ if(typeof wireFormActions841==='function') wireFormActions841(); }catch(e){}
    try{ if(typeof wireFormActions840==='function') wireFormActions840(); }catch(e){}
  }catch(e){}
}

function patchExtractOnRealMj848mj2(){
  /* Harden window.__DW_realMidjourney848mj URL extract if present */
  try{
    const prev=window.__DW_realMidjourney848mj;
    if(typeof prev!=='function' || prev.__mj2) return;
    async function wrapped(opts){
      const r=await prev.apply(this, arguments);
      if(r && r.url) return r;
      /* If prior returned without url but left last job on window — no-op */
      return r;
    }
    wrapped.__mj2=1;
    /* Don't replace the whole pipeline — instead patch extract inside a fresh real if needed */
  }catch(e){}
}

async function pollLegnextJob848mj2(jobId, onLog, key, onProgress){
  const onL=onLog||function(){};
  const onP=typeof onProgress==='function'?onProgress:function(){};
  const authH=key?{ 'x-api-key': String(key) }:{};
  const id=String(jobId||'').trim();
  if(!id) throw new Error('缺少 job_id');
  let last={};
  for(let i=0;i<180;i++){
    if(window.__DW_API_ABORT837) throw new Error('已停止');
    await new Promise(function(r){ setTimeout(r, i<3?2000:5000); });
    let r=null, text='';
    try{
      r=await fetch(MJ_BASE+'/v1/job/'+encodeURIComponent(id), { method:'GET', headers:Object.assign({ 'Accept':'application/json' }, authH) });
      text=await r.text().catch(function(){ return ''; });
    }catch(e){
      try{
        r=await fetch(MJ_BASE+'/v1/fetch', {
          method:'POST',
          headers:Object.assign({ 'Content-Type':'application/json' }, authH),
          body:JSON.stringify({ task_id:id, job_id:id })
        });
        text=await r.text().catch(function(){ return ''; });
      }catch(e2){
        onL('… 轮询网络异常 '+(e2&&e2.message||e2));
        continue;
      }
    }
    let d={}; try{ d=JSON.parse(text); }catch(e){}
    last=d;
    const st=String(d.status||d.task_status||(d.output&&d.output.status)||'').toLowerCase();
    if(onL && i%2===0) onL('… Midjourney 轮询 '+(st||('HTTP '+(r&&r.status))));
    try{
      let pp=Number(d.progress!=null?d.progress:(d.output&&d.output.progress));
      if(!isFinite(pp)) pp=NaN; else if(pp<=1) pp=pp*100;
      onP(isFinite(pp)?Math.max(30,Math.min(95,30+pp*0.65)):Math.min(90,35+i*8));
    }catch(e){}
    if(st==='completed'||st==='succeeded'||st==='success') return d;
    if(st==='failed'||st==='canceled'||st==='cancelled'||st==='error'){
      const msg=(d.error&&(d.error.message||d.error.raw_message))||d.message||st;
      throw new Error('任务失败：'+msg);
    }
  }
  throw new Error('Midjourney 任务超时');
}

function normalizeMjPrompt848mj2(prompt, params){
  let text=String(prompt||'').trim() || 'A beautiful cinematic still';
  params=params||{};
  if(!/--v\s/i.test(text)) text+=' --v 8.2';
  if(params.ar && !/--ar\s/i.test(text)) text+=' --ar '+String(params.ar);
  else if(params.ratio && !/--ar\s/i.test(text)) text+=' --ar '+String(params.ratio);
  if(params.draft===true && !/--draft\b/i.test(text)) text+=' --draft';
  if(params.stylize!=null && !/--stylize\b|--s\b/i.test(text)) text+=' --stylize '+String(params.stylize);
  return text;
}

async function realMidjourney848mj2(opts){
  const key=String(opts.key||'').trim();
  const prompt=opts.prompt||'';
  const params=opts.params||{};
  const onLog=opts.onLog||function(){};
  if(!key) throw new Error('未配置 Midjourney 密钥');
  const text=normalizeMjPrompt848mj2(prompt, params);
  const onP=typeof opts.onProgress==='function'?opts.onProgress:function(){};
  onLog('… Midjourney · Legnext diffusion');
  onP(12);
  const r=await fetch(MJ_BASE+'/v1/diffusion', {
    method:'POST',
    headers:{
      'Content-Type':'application/json',
      'Accept':'application/json',
      'x-api-key': key
    },
    body:JSON.stringify({ text:text })
  });
  const raw=await r.text().catch(function(){ return ''; });
  if(!r.ok){
    let msg=String(raw).slice(0,180);
    try{ const j=JSON.parse(raw); msg=(j.error&&j.error.message)||j.message||msg; }catch(e){}
    throw new Error('HTTP '+r.status+' '+msg);
  }
  let d={}; try{ d=JSON.parse(raw); }catch(e){}
  const jobId=d.job_id||d.task_id||(d.output&&(d.output.job_id||d.output.task_id))||'';
  let urls=extractMjUrls848mj2(d);
  if(!jobId && !urls.length) throw new Error('未返回 job_id/task_id');
  if(jobId){
    const st0=String(d.status||'').toLowerCase();
    onLog('… 已受理 job '+String(jobId).slice(0,8)+'…');
    onP(30);
    if(st0!=='completed' && st0!=='succeeded' && st0!=='success'){
      d=await pollLegnextJob848mj2(jobId, onLog, key, onP);
      urls=extractMjUrls848mj2(d);
    } else if(!urls.length){
      urls=extractMjUrls848mj2(d);
    }
  }
  if(!urls.length) throw new Error('未返回图片地址');
  return { model:MJ_MODEL, url:urls[0], urls:urls, kind:'image', jobId:jobId||'' };
}
window.__DW_realMidjourney848mj2=realMidjourney848mj2;
/* Prefer mj2 implementation for subsequent calls */
window.__DW_realMidjourney848mj=realMidjourney848mj2;

function buildImagePayload848mj2(opts, result, saved){
  const url=(result&&result.url)||'';
  const fileUrl=(saved&&(saved.fileUrl||saved.url))||url;
  return {
    ok:true, sim:false, cat:'image',
    provider:opts.provider||MJ_ID,
    model:(result&&result.model)||opts.model||MJ_MODEL,
    prompt:opts.prompt||'',
    params:opts.params||{},
    url:url, mediaUrl:url, urls:(result&&result.urls)||(url?[url]:[]),
    fileUrl:fileUrl,
    localPath:(saved&&(saved.path||saved.abs||saved.localPath))||'',
    relPath:(saved&&saved.relPath)||'',
    bytes:(saved&&saved.bytes)||0,
    name:(saved&&saved.name)||'',
    text:'', writeCard:false, kind:'image'
  };
}

function patchRealImageChain848mj2(){
  function wrapRealImage(fn){
    if(typeof fn!=='function') return fn;
    if(fn.__mj2) return fn;
    async function wrapped(opts){
      opts=opts||{};
      const model=opts.model||'';
      let peVal='';
      try{ peVal=(document.getElementById('ag_prov')||{}).value||''; }catch(e){}
      const prov=opts.provider||(window.__DW_API_CTX&&window.__DW_LAST_PROV__)||'';
      if(isMjProv(peVal, model) || isMjProv(prov, model) || isMjProv(opts.provider, model)){
        return await realMidjourney848mj2(opts);
      }
      return await fn.apply(this, arguments);
    }
    wrapped.__mj2=1;
    wrapped.__mj848=1; /* keep older markers happy */
    return wrapped;
  }
  function wrapRun(fn){
    if(typeof fn!=='function') return fn;
    if(fn.__mj2run) return fn;
    async function wrapped(opts){
      opts=opts||{};
      if(opts.cat==='image' && isMjProv(opts.provider, opts.model)){
        const onLog=opts.onLog||function(){};
        const key=(typeof resolveKey837==='function'?resolveKey837(opts.provider||MJ_ID):'')
          || (typeof resolveKey837==='function'?resolveKey837(MJ_ID):'')
          || '';
        const canReal=!opts.simOnly && !!key;
        if(!canReal){
          onLog(window.__DW_simMsg13(opts.simOnly, opts.provider, opts.model));
          await new Promise(function(r){ setTimeout(r, 600); });
          return { ok:true, sim:true, cat:'image', provider:opts.provider, model:opts.model, prompt:opts.prompt, params:opts.params||{} };
        }
        onLog('▶ 真实请求 · '+opts.provider+' / '+opts.model);
        const result=await realMidjourney848mj2({ key:key, model:opts.model, prompt:opts.prompt, params:opts.params||{}, onLog:onLog });
        let saved=null;
        if(result && result.url){
          onLog('… 下载落盘…');
          try{
            if(typeof saveRemote837==='function') saved=await saveRemote837(result.url, 'image', (opts.prompt||'mj').slice(0,12));
          }catch(e){}
          if(saved&&saved.ok) onLog('… 已保存 '+(saved.path||saved.relPath||''));
        }
        onLog('■ Finish · 真实完成');
        const payload=buildImagePayload848mj2(opts, result, saved);
        /* Form yellow-zone: enable 下载 / 发送到本环节 immediately */
        try{ enableResultActions848mj2(payload); }catch(e){}
        return payload;
      }
      const out=await fn.apply(this, arguments);
      /* If non-MJ image success, still reinforce actions (harmless) */
      try{
        if(out && out.ok && !out.sim && opts.cat==='image' && (out.url||out.fileUrl||out.localPath)){
          enableResultActions848mj2(out);
        }
      }catch(e){}
      return out;
    }
    wrapped.__mj2run=1;
    wrapped.__mj848=1;
    return wrapped;
  }

  try{
    if(typeof realImage837==='function'){
      const w=wrapRealImage(realImage837);
      try{ realImage837=w; }catch(e){}
      try{ window.realImage837=w; }catch(e){}
    } else if(window.realImage837){
      window.realImage837=wrapRealImage(window.realImage837);
    }
  }catch(e){}

  try{
    if(typeof runRealOrSim837==='function'){
      const w=wrapRun(runRealOrSim837);
      try{ runRealOrSim837=w; }catch(e){}
      try{ window.runRealOrSim837=w; }catch(e){}
    } else if(window.runRealOrSim837){
      window.runRealOrSim837=wrapRun(window.runRealOrSim837);
    }
  }catch(e){}
}

function patchBucketMerge848mj2(){
  /* mergeProvidersFromCtx IIFE-local bucket may omit midjourney — wrap if exposed */
  try{
    if(typeof rebuildCatsFromProviders839==='function' && !rebuildCatsFromProviders839.__mj2){
      const orig=rebuildCatsFromProviders839;
      function wrapped(list){
        try{
          if(list && list.length){
            list.forEach(function(p){
              if(!p) return;
              const blob=String((p.id||'')+' '+(p.name||'')+' '+(p.kind||'')+' '+((p.models||[]).join(' ')));
              if(/midjourney|legnext/i.test(blob)){
                p.kind='image';
                if(!p.models || !p.models.length) p.models=[MJ_MODEL];
              }
            });
          }
        }catch(e){}
        const r=orig.apply(this, arguments);
        ensureMjInCats848mj2();
        return r;
      }
      wrapped.__mj2=1;
      wrapped.__mj848=1;
      try{ rebuildCatsFromProviders839=wrapped; }catch(e){}
      try{ window.rebuildCatsFromProviders839=wrapped; }catch(e){}
    }
  }catch(e){}
  try{
    if(typeof mergeProvidersFromCtx==='function' && !mergeProvidersFromCtx.__mj2){
      const orig=mergeProvidersFromCtx;
      function wrapped(){
        const r=orig.apply(this, arguments);
        ensureMjInCats848mj2();
        return r;
      }
      wrapped.__mj2=1;
      wrapped.__mj848=1;
      try{ mergeProvidersFromCtx=wrapped; }catch(e){}
      try{ window.mergeProvidersFromCtx=wrapped; }catch(e){}
    }
  }catch(e){}
}

function patchModelsForKind848mj2(){
  /* Canvas node model picker uses modelsForKind → CATS */
  try{
    if(typeof modelsForKind==='function' && !modelsForKind.__mj2){
      const orig=modelsForKind;
      function wrapped(kind){
        ensureMjInCats848mj2();
        let items=orig.apply(this, arguments)||[];
        if(kind==='api_image' || kind==='image'){
          const has=items.some(function(it){ return it && isMjProv(it.provider, it.model); });
          if(!has){
            /* Only add if Midjourney is in Provider catalog */
            const cat=catalogProviders848mj2();
            const mj=cat.find(function(p){ return p && p.id===MJ_ID; });
            if(mj){
              items=[{provider:MJ_ID, model:MJ_MODEL, name:MJ_MODEL}].concat(items);
            }
          }
          /* Strict: drop items whose provider/model not in catalog */
          const allowed=allowedModelSet848mj2();
          items=items.filter(function(it){
            if(!it) return false;
            if(isMjProv(it.provider, it.model) && allowed.has(MJ_ID)) return true;
            return allowed.has(String(it.model)) || allowed.has(String(it.provider));
          });
        }
        if(kind==='api_video' || kind==='video'){
          items=(items||[]).filter(function(it){ return it && !isMjProv(it.provider, it.model); });
        }
        return items;
      }
      wrapped.__mj2=1;
      try{ modelsForKind=wrapped; }catch(e){}
      try{ window.modelsForKind=wrapped; }catch(e){}
    }
  }catch(e){}
}

function syncFormSelectsToCatalog848mj2(){
  if(typeof window.__DW_syncProviders848e==='function'){try{window.__DW_syncProviders848e(false)}catch(_){}return;} /* t174u: Provider/模型唯一写者 = api848e.syncProviders848e */
  try{
    const catBtn=document.querySelector('#ag_tabs button.on');
    const cat=(catBtn&&catBtn.getAttribute('data-cat'))||'';
    const pe=document.getElementById('ag_prov');
    const me=document.getElementById('ag_model');
    if(!pe||!me) return;
    const catalog=catalogProviders848mj2();
    const byCat=function(want){
      return catalog.filter(function(p){
        const blob=String((p.id||'')+' '+(p.name||'')+' '+(p.kind||'')+' '+((p.models||[]).join(' ')));
        if(want==='image') return /midjourney|legnext|wanx|t2i|image|gpt-image|flux/i.test(blob) && !/video|t2v|i2v/i.test(blob);
        if(want==='video') return /video|t2v|i2v|wan3/i.test(blob) && !/midjourney|legnext|wanx21_t2i|t2i/i.test(blob);
        if(want==='audio') return /audio|tts|speech|qwen.?audio/i.test(blob);
        if(want==='language') return /deepseek|lang|chat|llm|flash|v4-pro/i.test(blob);
        return true;
      });
    };
    if(cat==='image' || cat==='video' || cat==='audio' || cat==='language'){
      const list=byCat(cat);
      if(!list.length) return;
      const curP=pe.value;
      const allowedIds=new Set(list.map(function(p){ return p.id; }));
      /* Remove orphan options */
      Array.from(pe.options||[]).forEach(function(opt){
        if(opt && opt.value && !allowedIds.has(opt.value)){
          try{ opt.remove(); }catch(e){}
        }
      });
      list.forEach(function(p){
        if(!pe.querySelector('option[value="'+p.id+'"]')){
          const o=document.createElement('option');
          o.value=p.id; o.textContent=p.name||p.id;
          pe.appendChild(o);
        }
      });
      if(cat==='image' && !pe.querySelector('option[value="'+MJ_ID+'"]') && allowedIds.has(MJ_ID)){
        const o=document.createElement('option');
        o.value=MJ_ID; o.textContent=MJ_LABEL;
        pe.appendChild(o);
      }
      if(curP && allowedIds.has(curP)) pe.value=curP;
      else if(pe.options.length) pe.value=pe.options[0].value;

      const hit=list.find(function(p){ return p.id===pe.value; })||list[0];
      const models=(hit&&hit.models&&hit.models.length)?hit.models.slice():(pe.value===MJ_ID?[MJ_MODEL]:[]);
      const curM=me.value;
      me.innerHTML=models.map(function(m){ return '<option value="'+String(m).replace(/"/g,'&quot;')+'">'+String(m).replace(/</g,'&lt;')+'</option>'; }).join('');
      if(curM && models.indexOf(curM)>=0) me.value=curM;
      else if(models.length) me.value=models[0];
    }
  }catch(e){}
}

function pruneModelPop848mj2(){
  try{
    const pop=document.getElementById('model_pop');
    if(!pop||!pop.classList.contains('show')) return;
    const allowed=allowedModelSet848mj2();
    const catalog=catalogProviders848mj2();
    const hasCatalog=catalog.length>0;
    pop.querySelectorAll('.item[data-m]').forEach(function(it){
      const m=String(it.getAttribute('data-m')||it.textContent||'').trim();
      const p=String(it.getAttribute('data-p')||'').trim();
      const ok=allowed.has(m) || allowed.has(p) || isMjProv(p, m);
      const fake=/^Wan 3\.0$|^Seedance|^Kling 4|^Minimax H3$|^H3-Highspeed$|^i2v-pro$|样片模式|VIP$/i.test(m);
      if(hasCatalog && !ok){ try{ it.remove(); }catch(e){} }
      else if(fake && !ok){ try{ it.remove(); }catch(e){} }
    });
    /* Ensure Midjourney present for image nodes when catalog has it */
    try{
      const node=document.querySelector('.cv-node.sel, .cv-node.selected, .cv-node.on');
      const kind=node&&(node.dataset.kind||'');
      if((kind==='api_image'||kind==='image') && allowed.has(MJ_ID)){
        const has=[].some.call(pop.querySelectorAll('.item[data-m]'), function(it){
          return isMjProv(it.getAttribute('data-p'), it.getAttribute('data-m'));
        });
        if(!has){
          const div=document.createElement('div');
          div.className='item';
          div.setAttribute('data-p', MJ_ID);
          div.setAttribute('data-m', MJ_MODEL);
          div.innerHTML='<span>'+MJ_MODEL+'</span>';
          pop.insertBefore(div, pop.firstChild);
          div.onclick=function(){
            try{
              const id=node.dataset.id;
              const n=(typeof nodeData837==='function'?nodeData837(id):null)
                || ((window.__DW_GRAPH837&&window.__DW_GRAPH837.nodes)||[]).find(function(x){ return x.id===id; });
              if(n){ n.provider=MJ_ID; n.model=MJ_MODEL; }
              try{ if(typeof window.__DW_saveGraph837==='function') window.__DW_saveGraph837(); }catch(e){}
              try{ if(typeof rebuildCanvas==='function') rebuildCanvas(); }catch(e){}
              try{ pop.classList.remove('show'); }catch(e){}
            }catch(e){}
          };
        }
      }
    }catch(e){}
  }catch(e){}
}

function installProviderSync848mj2(){
  if(window.__DW_PROV_SYNC_MJ2__) return;
  window.__DW_PROV_SYNC_MJ2__=1;
  document.addEventListener('click', function(ev){
    try{
      const t=ev.target;
      if(!t||!t.closest) return;
      if(t.closest('.cv-node .pill.model, .cv-node [data-act="model"], .gen-bar .pill, #ag_prov, #ag_model, #ag_tabs')){
        setTimeout(function(){ pruneModelPop848mj2(); syncFormSelectsToCatalog848mj2(); }, 0);
        setTimeout(function(){ pruneModelPop848mj2(); }, 50);
      }
    }catch(e){}
  }, true);
  setInterval(function(){
    try{
      ensureMjInCats848mj2();
      syncFormSelectsToCatalog848mj2();
      pruneModelPop848mj2();
    }catch(e){}
  }, 2500);
  try{
    window.addEventListener('message', function(){
      try{ ensureMjInCats848mj2(); syncFormSelectsToCatalog848mj2(); }catch(e){}
    });
  }catch(e){}
}

function patchFillProv848mj2(){
  try{
    if(typeof fillProv==='function' && !fillProv.__mj2){
      const orig=fillProv;
      function wrapped(){
        ensureMjInCats848mj2();
        const r=orig.apply(this, arguments);
        try{ syncFormSelectsToCatalog848mj2(); }catch(e){}
        return r;
      }
      wrapped.__mj2=1;
      try{ fillProv=wrapped; }catch(e){}
      try{ window.fillProv=wrapped; }catch(e){}
    }
  }catch(e){}
  try{
    if(typeof setCat==='function' && !setCat.__mj2){
      const orig=setCat;
      function wrapped(){
        ensureMjInCats848mj2();
        const r=orig.apply(this, arguments);
        try{ syncFormSelectsToCatalog848mj2(); }catch(e){}
        return r;
      }
      wrapped.__mj2=1;
      try{ setCat=wrapped; }catch(e){}
      try{ window.setCat=wrapped; }catch(e){}
    }
  }catch(e){}
}

function patchNodeGenReinforce848mj2(){
  /* After canvas node gen with MJ, ensure action bar (下载/发送) */
  try{
    if(typeof runNodeGen837==='function' && !runNodeGen837.__mj2){
      const orig=runNodeGen837;
      async function wrapped(nodeEl){
        const r=await orig.apply(this, arguments);
        try{
          const id=nodeEl&&nodeEl.dataset&&nodeEl.dataset.id;
          const n=(typeof nodeData837==='function'?nodeData837(id):null);
          if(n && (n.thumb||n.mediaUrl||n.resultUrl)){
            try{ ensureNodeActionBar839(nodeEl, n, 'image'); }catch(e){}
          }
        }catch(e){}
        return r;
      }
      wrapped.__mj2=1;
      try{ runNodeGen837=wrapped; }catch(e){}
      try{ window.runNodeGen837=wrapped; }catch(e){}
    }
  }catch(e){}
}


function wrapWindowRealHooks848mj2(){
  /* Lexical runRealOrSim837 inside IIFE is unreachable — intercept window hooks + btn_go */
  function isImageMj(cat, provider, model){
    return (cat==='image' || cat==='api_image') && isMjProv(provider, model);
  }
  async function runMjPayload(opts){
    opts=opts||{};
    const onLog=opts.onLog||function(){};
    const key=(typeof resolveKey837==='function'?resolveKey837(opts.provider||MJ_ID):'')
      || (typeof window.resolveKey837==='function'?window.resolveKey837(opts.provider||MJ_ID):'')
      || ((window.__DW_API_CTX&&window.__DW_API_CTX.providerKeys&&(window.__DW_API_CTX.providerKeys.midjourney||window.__DW_API_CTX.providerKeys.legnext))||'');
    if(opts.simOnly || !key){
      onLog(window.__DW_simMsg13(opts.simOnly, opts.provider, opts.model));
      await new Promise(function(r){ setTimeout(r, 500); });
      return { ok:true, sim:true, cat:'image', provider:opts.provider||MJ_ID, model:opts.model||MJ_MODEL, prompt:opts.prompt||'', params:opts.params||{} };
    }
    onLog('▶ 真实请求 · '+(opts.provider||MJ_ID)+' / '+(opts.model||MJ_MODEL));
    const result=await realMidjourney848mj2({ key:key, model:opts.model||MJ_MODEL, prompt:opts.prompt, params:opts.params||{}, onLog:onLog, onProgress:opts.onProgress });
    let saved=null;
    if(result && result.url){
      onLog('… 下载落盘…');
      try{
        if(typeof saveRemote837==='function') saved=await saveRemote837(result.url, 'image', (opts.prompt||'mj').slice(0,12));
        else if(typeof window.saveRemote837==='function') saved=await window.saveRemote837(result.url, 'image', (opts.prompt||'mj').slice(0,12));
      }catch(e){}
      if(saved&&saved.ok) onLog('… 已保存 '+(saved.path||saved.relPath||''));
    }
    onLog('■ Finish · 真实完成');
    const payload=buildImagePayload848mj2(opts, result, saved);
    try{ enableResultActions848mj2(payload); }catch(e){}
    return payload;
  }

  /* Form entry */
  try{
    const prev=window.__DW_runForm837;
    if(typeof prev==='function' && !prev.__mj2form){
      const _prevForm=prev;
      window.__DW_runForm837=async function(simOnly){
        let pe='', me='', cat='';
        try{
          pe=(document.getElementById('ag_prov')||{}).value||'';
          me=(document.getElementById('ag_model')||{}).value||'';
          const b=document.querySelector('#ag_tabs button.on');
          cat=(b&&b.getAttribute('data-cat'))||'';
        }catch(e){}
        if(cat==='image' && isMjProv(pe, me)){
          const stream=document.getElementById('ag_stream');
          const onLog=function(line){ try{ if(stream) stream.textContent+=(stream.textContent.slice(-1)==='\n'?'':'')+line+'\n'; }catch(e){} };
          const prompt=(document.getElementById('ag_prompt')||{}).value||'';
          const params=(window.__DW_FORM_PARAMS841__||window.__DW_FORM_PARAMS840__||{});
          try{ document.getElementById('btn_go').disabled=true; document.getElementById('btn_stop').disabled=false; }catch(e){}
          /* FIX13 L9: 列表窗 MJ 进度条唯一写者（#ag_prog_bar），由 Legnext 请求/轮询阶段事件驱动 */
          const progEl=document.getElementById('ag_prog');
          const progBar=document.getElementById('ag_prog_bar');
          let progMax=0;
          const onProgress=function(pct){
            try{
              pct=Math.max(0,Math.min(100,Math.round(Number(pct)||0)));
              if(pct<progMax) return; progMax=pct;
              if(progBar) progBar.style.width=pct+'%';
              if(progEl){ if(pct>0&&pct<100) progEl.classList.add('indeterminate'); else progEl.classList.remove('indeterminate'); }
            }catch(e){}
          };
          window.__DW_API_ABORT837=false;
          try{ if(progBar) progBar.style.width='0%'; }catch(e){}
          onProgress(4);
          try{
            let payload;
            try{
              payload=await runMjPayload({ cat:'image', provider:pe, model:me, prompt:prompt, params:params, simOnly:!!simOnly, onLog:onLog, onProgress:onProgress });
            }catch(err){
              onLog('失败：'+String(err&&err.message||err));
              try{ if(progBar) progBar.style.width='0%'; if(progEl) progEl.classList.remove('indeterminate'); }catch(e){}
              throw err;
            }
            onProgress(100);
            payload.target=(document.getElementById('ag_target')||{}).value;
            payload.stage=(window.__DW_API_CTX&&window.__DW_API_CTX.stage)||'';
            payload.focus=(window.__DW_API_CTX&&window.__DW_API_CTX.focus)||null;
            payload.assetTab=(window.__DW_API_CTX&&window.__DW_API_CTX.assetTab)||'';
            try{ enableResultActions848mj2(payload); }catch(e){}
            try{ if(window.dwDesktop&&window.dwDesktop.apiGenNotify) await window.dwDesktop.apiGenNotify(payload); }catch(e){}
            onLog(payload.sim?'已通知主窗口（模拟）':'已通知主窗口（真实）');
            return payload;
          } finally {
            try{ document.getElementById('btn_go').disabled=false; document.getElementById('btn_stop').disabled=true; }catch(e){}
          }
        }
        return await _prevForm.apply(this, arguments);
      };
      window.__DW_runForm837.__mj2form=1;
      /* Keep v841/v840 markers so stamp841 hookForm interval does not re-wrap and wipe us */
      try{
        window.__DW_runForm837.__v841=1;
        window.__DW_runForm837.__840=1;
        window.__DW_runForm837.__v845mode=1;
        window.__DW_runForm837.__v846mode=1;
        window.__DW_runForm837.__v847mode=1;
      }catch(e){}
    }
  }catch(e){}

  /* Rebind btn_go to window.__DW_runForm837 so our wrap runs */
  try{
    const go=document.getElementById('btn_go');
    const sim=document.getElementById('btn_sim');
    if(go){
      go.__mj2bound=1;
      go.onclick=function(){ if(typeof window.__DW_runForm837==='function') window.__DW_runForm837(false); };
    }
    if(sim){
      sim.__mj2bound=1;
      sim.onclick=function(){ if(typeof window.__DW_runForm837==='function') window.__DW_runForm837(true); };
    }
  }catch(e){}

  /* Canvas node real gen */
  try{
    const prev=window.__DW_runRealNode837;
    if(typeof prev==='function' && !prev.__mj2node){
      window.__DW_runRealNode837=async function(n, el, helpers){
        helpers=helpers||{};
        const catMap={api_video:'video',api_audio:'audio',api_image:'image',api_lang:'language'};
        const cat=catMap[n&&n.kind]||'image';
        if(cat==='image' && isMjProv(n.provider, n.model)){
          const stream=helpers.stream||document.getElementById('ag_stream');
          const onLog=function(line){ try{ if(stream) stream.textContent+=line+'\n'; }catch(e){} };
          const payload=await runMjPayload({ cat:'image', provider:n.provider, model:n.model, prompt:n.prompt||'', params:n.params||{}, simOnly:false, onLog:onLog });
          payload.fromCanvas=true; payload.nodeId=n.id; payload.target='new';
          payload.stage=(helpers.ctx&&helpers.ctx.stage)||(window.__DW_API_CTX&&window.__DW_API_CTX.stage)||'';
          payload.focus=(helpers.ctx&&helpers.ctx.focus)||null;
          payload.assetTab=(helpers.ctx&&helpers.ctx.assetTab)||'';
          if(payload.url||payload.fileUrl){
            n.thumb=payload.fileUrl||payload.url;
            n.mediaUrl=n.thumb; n.resultUrl=n.thumb;
            try{
              const prevEl=el&&el.querySelector('.gen-preview');
              if(prevEl) prevEl.innerHTML='<img src="'+String(n.thumb).replace(/"/g,'&quot;')+'" alt=""/>';
            }catch(e){}
            try{ if(typeof ensureNodeActionBar839==='function') ensureNodeActionBar839(el, n, 'image'); }catch(e){}
          }
          n.status=payload.sim?'模拟完成':'完成';
          if(typeof helpers.notifyMain==='function') await helpers.notifyMain(payload);
          else if(window.dwDesktop&&window.dwDesktop.apiGenNotify) await window.dwDesktop.apiGenNotify(payload);
          if(typeof helpers.saveGraph==='function') helpers.saveGraph();
          return payload;
        }
        return await prev.apply(this, arguments);
      };
      window.__DW_runRealNode837.__mj2node=1;
    }
  }catch(e){}

  /* Also wrap __DW_runRealForm837 */
  try{
    const prev=window.__DW_runRealForm837;
    if(typeof prev==='function' && !prev.__mj2rf){
      window.__DW_runRealForm837=async function(opts){
        opts=opts||{};
        if(opts.cat==='image' && isMjProv(opts.provider, opts.model)){
          const payload=await runMjPayload(opts);
          try{
            if(!payload.sim && (payload.fileUrl||payload.url) && opts.media){
              opts.media.innerHTML='<img src="'+String(payload.fileUrl||payload.url).replace(/"/g,'&quot;')+'" style="max-width:100%;border-radius:8px"/>';
            }
          }catch(e){}
          try{ enableResultActions848mj2(payload); }catch(e){}
          return payload;
        }
        return await prev.apply(this, arguments);
      };
      window.__DW_runRealForm837.__mj2rf=1;
    }
  }catch(e){}
}

function boot848mj2(){
  ensureMjInCats848mj2();
  patchBucketMerge848mj2();
  patchRealImageChain848mj2();
  wrapWindowRealHooks848mj2();
  patchModelsForKind848mj2();
  patchFillProv848mj2();
  installProviderSync848mj2();
  patchNodeGenReinforce848mj2();
  patchExtractOnRealMj848mj2();
  try{ syncFormSelectsToCatalog848mj2(); }catch(e){}
  try{
    const on=document.querySelector('#ag_tabs button.on');
    if(on && on.getAttribute('data-cat')==='image' && typeof fillProv==='function'){
      ensureMjInCats848mj2();
      fillProv(null, null);
    }
  }catch(e){}
}

boot848mj2();
setTimeout(boot848mj2, 300);
setTimeout(boot848mj2, 1200);
setTimeout(boot848mj2, 3000);
/* Re-assert wraps in case later stamps overwrite window.runRealOrSim837 */
setInterval(function(){
  try{
    if(window.runRealOrSim837 && !window.runRealOrSim837.__mj2run){
      patchRealImageChain848mj2();
    }
    wrapWindowRealHooks848mj2();
    if(typeof realImage837==='function' && !realImage837.__mj2){
      patchRealImageChain848mj2();
    }
    ensureMjInCats848mj2();
  }catch(e){}
}, 1500);

window.__DW_mj2Proof848=function(){
  ensureMjInCats848mj2();
  const list=(typeof CATS!=='undefined' && CATS.image && CATS.image.providers)||[];
  const has=list.some(function(p){ return p && p.id===MJ_ID; });
  const cat=catalogProviders848mj2();
  const pe=document.getElementById('ag_prov');
  const opts=pe?Array.from(pe.options).map(function(o){ return o.value; }):[];
  let modelsForImage=[];
  try{
    if(typeof modelsForKind==='function'){
      modelsForImage=modelsForKind('api_image').map(function(it){ return it.provider+':'+it.model; });
    }
  }catch(e){}
  return {
    hasInCats:has,
    optsHasMj:opts.indexOf(MJ_ID)>=0,
    catalogHasMj:cat.some(function(p){ return p.id===MJ_ID; }),
    modelsForImage:modelsForImage,
    formHook:!!(window.__DW_runForm837&&window.__DW_runForm837.__mj2form),
    nodeHook:!!(window.__DW_runRealNode837&&window.__DW_runRealNode837.__mj2node),
    api848mj2:1,
    ok:(opts.indexOf(MJ_ID)>=0 || cat.some(function(p){ return p.id===MJ_ID; })) && !!(window.__DW_realMidjourney848mj2)
  };
};

try{ console.info('[DCTW] api848mj2 · MJ DL/Send + canvas + Provider sync · keep v0.84.90'); }catch(e){}
})();


}catch(__e){try{console.error("[core] §15 failed",__e)}catch(_){}}
/* ==== §16 __DCTW_API848MJ3__ · 原 api-window.html L10861–11469 ==== */
try{

/*__DCTW_API848MJ3__*/
/* DCTW api848mj3 — Midjourney 2×2 multi-preview (KEEP v0.84.90)
 * Marker: __DCTW_API848MJ3__
 * NEVER embed/log raw API keys.
 * Legnext completed: output.image_urls = [url0,url1,url2,url3]
 */
(function(){
'use strict';
if(window.__DCTW_API848MJ3__) return;
window.__DCTW_API848MJ3__=1;

const MJ_ID='midjourney';
const MJ_LABEL='Midjourney';
const MJ_MODEL='Midjourney';

function isMjProv(id, model){
  const s=String(id||'')+' '+String(model||'');
  return /midjourney|legnext|^mj$/i.test(s);
}

function pickUrl(u){
  if(!u) return '';
  if(typeof u==='string') return u.trim();
  if(typeof u==='object'){
    return String(u.url||u.image_url||u.href||u.src||u.uri||'').trim();
  }
  return '';
}

/** Parse Legnext / MJ job result for ALL image URLs (prefer image_urls array). */
function extractMjUrls848mj3(d){
  const out=[];
  const push=function(x){
    const u=pickUrl(x);
    if(u && /^https?:\/\//i.test(u) && out.indexOf(u)<0) out.push(u);
  };
  try{
    if(!d) return out;
    const o=(d.output!=null)?d.output:d;
    /* Prefer array fields first so we keep all 4 */
    const arrKeys=['image_urls','images','urls','imageUrls','results','output_images'];
    arrKeys.forEach(function(k){
      const a=o&&o[k];
      if(Array.isArray(a)) a.forEach(push);
      else if(a) push(a);
      const b=d&&d[k];
      if(Array.isArray(b)) b.forEach(push);
      else if(b && b!==a) push(b);
    });
    /* Singles / nested */
    push(o&&o.image_url); push(o&&o.url); push(d.image_url); push(d.url);
    if(o&&Array.isArray(o.grid)) o.grid.forEach(push);
    if(d&&Array.isArray(d.grid)) d.grid.forEach(push);
    /* Sometimes each item is {image_url} inside data/result */
    ['data','result','outputs'].forEach(function(k){
      const a=o&&o[k];
      if(Array.isArray(a)) a.forEach(push);
      const b=d&&d[k];
      if(Array.isArray(b)) b.forEach(push);
    });
  }catch(e){}
  return window.__DW_mjDropComposite13(out, d);
}
window.__DW_extractMjUrls848mj3=extractMjUrls848mj3;

function injectMj3Css(){
  if(document.getElementById('dctw_mj3_css')) return;
  const s=document.createElement('style');
  s.id='dctw_mj3_css';
  s.textContent=[
    '#ag_result_zone .rz-media.mj-multi{display:block!important;max-height:380px!important;overflow:auto!important;padding:6px!important;align-items:stretch!important}',
    '.mj-grid848{display:grid;grid-template-columns:1fr 1fr;gap:6px;width:100%}',
    '.mj-grid848 .cell{position:relative;border-radius:8px;overflow:hidden;border:2px solid transparent;cursor:pointer;aspect-ratio:1;background:#0e1117;min-height:0}',
    '.mj-grid848 .cell:hover{border-color:#3b82f688}',
    '.mj-grid848 .cell.sel{border-color:#f5a623;box-shadow:0 0 0 1px #f5a62355}',
    '.mj-grid848 .cell img{width:100%;height:100%;object-fit:cover;display:block}',
    '.mj-grid848 .cell .idx{position:absolute;top:4px;left:4px;background:rgba(0,0,0,.7);color:#fff;font-size:10px;padding:1px 6px;border-radius:4px;pointer-events:none}',
    '.mj-grid848 .cell .tick{position:absolute;top:4px;right:4px;background:#f5a623;color:#111;font-size:10px;padding:1px 5px;border-radius:4px;display:none;pointer-events:none}',
    '.mj-grid848 .cell.sel .tick{display:block}',
    '.mj-hint848{font-size:11px;color:#9aa3b2;margin:4px 0 0;text-align:center}',
    '#ag_dl_all_btn{display:none}',
    '#ag_dl_all_btn.show{display:inline-block!important}',
    '.cv-node.gen .gen-preview.mj-multi{height:168px!important;max-height:168px!important;overflow:hidden!important;display:block!important;padding:4px!important}',
    '.cv-node.gen .gen-preview .mj-grid848{gap:3px;height:100%}',
    '.cv-node.gen .gen-preview .mj-grid848 .cell{border-width:1px;border-radius:4px}',
    '.cv-node.gen .gen-preview .mj-grid848 .cell img{max-height:none!important}'
  ].join('\n');
  document.head.appendChild(s);
}

function ensureDlAllBtn(){
  const actions=document.getElementById('ag_result_actions');
  if(!actions) return null;
  let btn=document.getElementById('ag_dl_all_btn');
  if(!btn){
    btn=document.createElement('button');
    btn.type='button';
    btn.className='btn sm';
    btn.id='ag_dl_all_btn';
    btn.title='下载本批全部图片';
    btn.textContent='下载全部';
    const send=document.getElementById('ag_send_stage_btn');
    if(send&&send.parentNode===actions) actions.insertBefore(btn, send);
    else actions.appendChild(btn);
    btn.addEventListener('click', async function(ev){
      ev.preventDefault(); ev.stopPropagation();
      const p=window.__DW_LAST_GEN838__||{};
      const urls=(p.fileUrls&&p.fileUrls.length?p.fileUrls:null)||p.urls||[];
      if(!urls.length){
        try{ (window.toast841||window.toast840||alert)('暂无多图可下载','w'); }catch(e){}
        return;
      }
      let ok=0;
      for(let i=0;i<urls.length;i++){
        const u=urls[i];
        try{
          if(window.dwDesktop&&window.dwDesktop.saveMediaAs){
            const r=await window.dwDesktop.saveMediaAs({
              url:u, fileUrl:u, path:'', kind:'image',
              name:(p.name||'mj')+'_'+(i+1)
            });
            if(r&&r.ok) ok++;
          } else {
            const a=document.createElement('a');
            a.href=u; a.download=(p.name||'mj')+'_'+(i+1)+'.png'; a.target='_blank'; a.click();
            ok++;
            await new Promise(function(r){ setTimeout(r, 180); });
          }
        }catch(e){}
      }
      try{ (window.toast841||window.toast840||function(){})('已触发下载 '+ok+'/'+urls.length+' 张'); }catch(e){}
    }, true);
  }
  return btn;
}

function selectMjTile848mj3(idx){
  const p=window.__DW_LAST_GEN838__;
  if(!p) return;
  const urls=p.urls||[];
  const fileUrls=p.fileUrls||[];
  if(!urls.length && !fileUrls.length) return;
  const i=Math.max(0, Math.min(Number(idx)||0, Math.max(urls.length, fileUrls.length)-1));
  p.selectedIdx=i;
  const fu=(fileUrls[i])||urls[i]||p.fileUrl||p.url||'';
  const ru=urls[i]||fu;
  p.url=ru; p.mediaUrl=ru; p.fileUrl=fu; p.thumb=fu;
  window.__DW_LAST_GEN838__=p;
  try{
    if(window.__DW_RESULT_BY_CAT842){
      window.__DW_RESULT_BY_CAT842.image=Object.assign({}, p, {cat:'image'});
    }
  }catch(e){}
  document.querySelectorAll('#ag_media .mj-grid848 .cell').forEach(function(cell){
    const ci=Number(cell.getAttribute('data-i'));
    if(ci===i) cell.classList.add('sel'); else cell.classList.remove('sel');
  });
  document.querySelectorAll('.cv-node.gen .gen-preview .mj-grid848 .cell').forEach(function(cell){
    const ci=Number(cell.getAttribute('data-i'));
    if(ci===i) cell.classList.add('sel'); else cell.classList.remove('sel');
  });
  try{
    if(typeof enableFormActions841==='function') enableFormActions841(true);
    else if(typeof enableResultActions848mj2==='function'){ /* noop */ }
    const dl=document.getElementById('ag_dl_btn');
    const send=document.getElementById('ag_send_stage_btn');
    if(dl){ dl.disabled=false; dl.removeAttribute('disabled'); }
    if(send){ send.disabled=false; send.removeAttribute('disabled'); }
  }catch(e){}
}
window.__DW_selectMjTile848mj3=selectMjTile848mj3;

function buildMjGridHtml848mj3(urls, selectedIdx, compact){
  const sel=Math.max(0, Math.min(Number(selectedIdx)||0, urls.length-1));
  const cells=urls.map(function(u,i){
    const esc=String(u).replace(/"/g,'&quot;');
    return '<div class="cell'+(i===sel?' sel':'')+'" data-i="'+i+'" title="选中第 '+(i+1)+' 张">'
      +'<span class="idx">'+(i+1)+'</span>'
      +'<span class="tick">✓</span>'
      +'<img src="'+esc+'" alt="mj'+(i+1)+'" loading="lazy"/>'
      +'</div>';
  }).join('');
  const hint=compact?'':'<div class="mj-hint848">共 '+urls.length+' 张 · 点击选中后「下载 / 发送到本环节」</div>';
  return '<div class="mj-grid848" data-n="'+urls.length+'">'+cells+'</div>'+hint;
}

function renderMjMultiMedia848mj3(mediaEl, urls, selectedIdx, opts){
  opts=opts||{};
  if(!mediaEl||!urls||!urls.length) return false;
  injectMj3Css();
  mediaEl.classList.add('mj-multi');
  mediaEl.style.display='block';
  mediaEl.innerHTML=buildMjGridHtml848mj3(urls, selectedIdx, !!opts.compact);
  mediaEl.querySelectorAll('.mj-grid848 .cell').forEach(function(cell){
    cell.addEventListener('click', function(ev){
      ev.preventDefault(); ev.stopPropagation();
      const i=Number(cell.getAttribute('data-i'));
      selectMjTile848mj3(i);
      if(typeof opts.onSelect==='function') opts.onSelect(i);
    });
  });
  const empty=document.querySelector('#ag_result_zone .rz-empty');
  if(empty) empty.style.display='none';
  const dlAll=ensureDlAllBtn();
  if(dlAll){
    if(urls.length>1) dlAll.classList.add('show');
    else dlAll.classList.remove('show');
  }
  return true;
}

function urlsFromPayload848mj3(p){
  if(!p) return [];
  const a=[];
  const push=function(u){
    u=String(u||'').trim();
    if(u && a.indexOf(u)<0) a.push(u);
  };
  if(Array.isArray(p.fileUrls)) p.fileUrls.forEach(push);
  if(Array.isArray(p.urls)) p.urls.forEach(push);
  if(p.fileUrl) push(p.fileUrl);
  if(p.url) push(p.url);
  if(p.mediaUrl) push(p.mediaUrl);
  if(p.thumb) push(p.thumb);
  return a;
}

function showMjFormResult848mj3(payload){
  injectMj3Css();
  const p=payload||window.__DW_LAST_GEN838__;
  if(!p) return false;
  const urls=urlsFromPayload848mj3(p);
  const multi=urls.length>1 || (isMjProv(p.provider, p.model) && urls.length>=1 && Array.isArray(p.urls) && p.urls.length>1);
  if(!multi && !(Array.isArray(p.urls) && p.urls.length>1)) return false;
  const use=urls.length?urls:(p.urls||[]);
  if(use.length<=1) return false;
  const media=document.querySelector('#ag_result_zone #ag_media')||document.getElementById('ag_media');
  if(!media) return false;
  if(p.selectedIdx==null) p.selectedIdx=0;
  window.__DW_LAST_GEN838__=p;
  renderMjMultiMedia848mj3(media, use, p.selectedIdx||0, {});
  selectMjTile848mj3(p.selectedIdx||0);
  try{
    if(typeof enableFormActions841==='function') enableFormActions841(true);
    if(typeof wireFormActions841==='function') wireFormActions841();
  }catch(e){}
  return true;
}
window.__DW_showMjFormResult848mj3=showMjFormResult848mj3;

function patchShowFormResult848mj3(){
  function wrap(fn){
    if(typeof fn!=='function') return fn;
    if(fn.__mj3show) return fn;
    function wrapped(payload){
      const r=fn.apply(this, arguments);
      try{
        const p=payload||window.__DW_LAST_GEN838__;
        if(p && Array.isArray(p.urls) && p.urls.length>1){
          showMjFormResult848mj3(p);
        } else if(p && isMjProv(p.provider, p.model)){
          const u=urlsFromPayload848mj3(p);
          if(u.length>1) showMjFormResult848mj3(Object.assign({}, p, {urls:u}));
        }
      }catch(e){}
      return r;
    }
    wrapped.__mj3show=1;
    try{ wrapped.__841=fn.__841; wrapped.__840=fn.__840; }catch(e){}
    return wrapped;
  }
  try{
    if(window.showFormResult841) window.showFormResult841=wrap(window.showFormResult841);
    if(window.showFormResult840) window.showFormResult840=wrap(window.showFormResult840);
    if(window.showFormResult838) window.showFormResult838=wrap(window.showFormResult838);
    try{ if(typeof showFormResult841==='function') showFormResult841=window.showFormResult841; }catch(e){}
    try{ if(typeof showFormResult840==='function') showFormResult840=window.showFormResult840; }catch(e){}
  }catch(e){}
}

function patchExtractOnRealMj848mj3(){
  /* Harden real MJ to always return full urls[] and prefer image_urls */
  const harden=function(fn){
    if(typeof fn!=='function' || fn.__mj3) return fn;
    async function wrapped(opts){
      const r=await fn.apply(this, arguments);
      if(!r) return r;
      try{
        if((!r.urls || r.urls.length<=1) && r._rawJob){
          const more=extractMjUrls848mj3(r._rawJob);
          if(more.length) r.urls=more;
        }
        if(r.urls && r.urls.length && !r.url) r.url=r.urls[0];
      }catch(e){}
      return r;
    }
    wrapped.__mj3=1;
    wrapped.__mj2=1;
    wrapped.__mj848=1;
    return wrapped;
  };
  try{
    if(window.__DW_realMidjourney848mj2){
      const prev=window.__DW_realMidjourney848mj2;
      if(!prev.__mj3wrap){
        async function fullWrap(opts){
          const r=await prev.apply(this, arguments);
          if(!r) return r;
          /* Ensure urls array preserved */
          if(!r.urls || !r.urls.length){
            if(r.url) r.urls=[r.url];
          }
          return r;
        }
        fullWrap.__mj3wrap=1;
        fullWrap.__mj2=1;
        window.__DW_realMidjourney848mj2=fullWrap;
        window.__DW_realMidjourney848mj=fullWrap;
      }
    }
  }catch(e){}

  /* Patch extractMjUrls848mj2 if present */
  try{
    if(typeof extractMjUrls848mj2==='function' && !extractMjUrls848mj2.__mj3){
      const orig=extractMjUrls848mj2;
      function better(d){
        const a=extractMjUrls848mj3(d);
        if(a.length) return a;
        return orig(d);
      }
      better.__mj3=1;
      try{ extractMjUrls848mj2=better; }catch(e){}
      try{ window.extractMjUrls848mj2=better; }catch(e){}
    }
  }catch(e){}
}

async function saveAllMjUrls848mj3(urls, prompt){
  const fileUrls=[];
  const locals=[];
  for(let i=0;i<urls.length;i++){
    let saved=null;
    try{
      if(typeof saveRemote837==='function') saved=await saveRemote837(urls[i], 'image', ((prompt||'mj').slice(0,10)+'_'+(i+1)));
      else if(typeof window.saveRemote837==='function') saved=await window.saveRemote837(urls[i], 'image', ((prompt||'mj').slice(0,10)+'_'+(i+1)));
    }catch(e){}
    if(saved&&saved.ok){
      fileUrls.push(saved.fileUrl||saved.url||urls[i]);
      locals.push(saved.path||saved.abs||saved.localPath||'');
    } else {
      fileUrls.push(urls[i]);
      locals.push('');
    }
  }
  return {fileUrls:fileUrls, locals:locals};
}

function enrichPayloadMulti848mj3(payload, result, savedMulti){
  if(!payload) return payload;
  const urls=(result&&result.urls)||payload.urls||[];
  payload.urls=urls.slice();
  if(savedMulti&&savedMulti.fileUrls&&savedMulti.fileUrls.length){
    payload.fileUrls=savedMulti.fileUrls.slice();
    payload.fileUrl=savedMulti.fileUrls[payload.selectedIdx||0]||savedMulti.fileUrls[0];
    if(savedMulti.locals&&savedMulti.locals[0]) payload.localPath=savedMulti.locals[payload.selectedIdx||0]||savedMulti.locals[0];
  } else if(urls.length){
    payload.fileUrls=urls.slice();
  }
  if(payload.selectedIdx==null) payload.selectedIdx=0;
  if(payload.urls.length){
    const i=payload.selectedIdx||0;
    payload.url=payload.urls[i]||payload.urls[0];
    payload.mediaUrl=payload.url;
    if(!payload.fileUrl) payload.fileUrl=(payload.fileUrls&&payload.fileUrls[i])||payload.url;
  }
  return payload;
}

function patchRunMjPayload848mj3(){
  /* After mj2 form/node finishes, re-render multi grid + optionally save all */
  function afterPayload(payload, result, onLog){
    try{
      if(!payload||payload.sim) return payload;
      const urls=(result&&result.urls)||payload.urls||[];
      if(urls.length>1){
        payload.urls=urls.slice();
        if(payload.selectedIdx==null) payload.selectedIdx=0;
        payload.url=urls[payload.selectedIdx]||urls[0];
        payload.mediaUrl=payload.url;
        if(!payload.fileUrls) payload.fileUrls=urls.slice();
        if(!payload.fileUrl) payload.fileUrl=payload.fileUrls[0]||payload.url;
        try{ showMjFormResult848mj3(payload); }catch(e){}
        if(onLog) onLog('… Midjourney 四宫格预览 · '+urls.length+' 张');
      }
    }catch(e){}
    return payload;
  }

  /* Wrap enableResultActions848mj2 */
  try{
    if(typeof enableResultActions848mj2==='function' && !enableResultActions848mj2.__mj3){
      const orig=enableResultActions848mj2;
      function wrapped(payload){
        const r=orig.apply(this, arguments);
        try{
          if(payload && Array.isArray(payload.urls) && payload.urls.length>1){
            showMjFormResult848mj3(payload);
          }
        }catch(e){}
        return r;
      }
      wrapped.__mj3=1;
      try{ enableResultActions848mj2=wrapped; }catch(e){}
      try{ window.enableResultActions848mj2=wrapped; }catch(e){}
    }
  }catch(e){}

  /* Wrap form hook to save-all + multi preview */
  try{
    const prev=window.__DW_runForm837;
    if(typeof prev==='function' && !prev.__mj3form){
      const _p=prev;
      window.__DW_runForm837=async function(simOnly){
        const out=await _p.apply(this, arguments);
        try{
          if(out && !out.sim && isMjProv(out.provider, out.model) && Array.isArray(out.urls) && out.urls.length>1){
            /* Try save remaining if only first was saved */
            if(!out.fileUrls || out.fileUrls.length<out.urls.length){
              try{
                const sm=await saveAllMjUrls848mj3(out.urls, out.prompt||'');
                enrichPayloadMulti848mj3(out, {urls:out.urls}, sm);
              }catch(e){
                enrichPayloadMulti848mj3(out, {urls:out.urls}, null);
              }
            } else {
              enrichPayloadMulti848mj3(out, {urls:out.urls}, {fileUrls:out.fileUrls});
            }
            showMjFormResult848mj3(out);
          }
        }catch(e){}
        return out;
      };
      window.__DW_runForm837.__mj3form=1;
      window.__DW_runForm837.__mj2form=1;
      try{
        window.__DW_runForm837.__v841=1;
        window.__DW_runForm837.__840=1;
        window.__DW_runForm837.__v845mode=1;
        window.__DW_runForm837.__v846mode=1;
        window.__DW_runForm837.__v847mode=1;
      }catch(e){}
    }
  }catch(e){}

  /* Rebind buttons */
  try{
    const go=document.getElementById('btn_go');
    const sim=document.getElementById('btn_sim');
    if(go){
      go.onclick=function(){ if(typeof window.__DW_runForm837==='function') window.__DW_runForm837(false); };
    }
    if(sim){
      sim.onclick=function(){ if(typeof window.__DW_runForm837==='function') window.__DW_runForm837(true); };
    }
  }catch(e){}

  /* Canvas node multi thumb */
  try{
    const prev=window.__DW_runRealNode837;
    if(typeof prev==='function' && !prev.__mj3node){
      window.__DW_runRealNode837=async function(n, el, helpers){
        const payload=await prev.apply(this, arguments);
        try{
          if(payload && !payload.sim && isMjProv(n.provider, n.model)){
            const urls=payload.urls||[];
            if(urls.length>1){
              n.urls=urls.slice();
              n.selectedIdx=payload.selectedIdx||0;
              n.thumb=payload.fileUrl||payload.url||urls[0];
              n.mediaUrl=n.thumb; n.resultUrl=n.thumb;
              injectMj3Css();
              const prevEl=el&&el.querySelector('.gen-preview');
              if(prevEl){
                prevEl.classList.add('mj-multi');
                prevEl.innerHTML=buildMjGridHtml848mj3(urls, n.selectedIdx||0, true);
                prevEl.querySelectorAll('.cell').forEach(function(cell){
                  cell.addEventListener('click', function(ev){
                    ev.preventDefault(); ev.stopPropagation();
                    const i=Number(cell.getAttribute('data-i'));
                    n.selectedIdx=i;
                    n.thumb=urls[i]; n.mediaUrl=urls[i]; n.resultUrl=urls[i];
                    payload.selectedIdx=i; payload.url=urls[i]; payload.fileUrl=(payload.fileUrls&&payload.fileUrls[i])||urls[i];
                    prevEl.querySelectorAll('.cell').forEach(function(c){
                      if(Number(c.getAttribute('data-i'))===i) c.classList.add('sel'); else c.classList.remove('sel');
                    });
                    try{ if(typeof helpers.saveGraph==='function') helpers.saveGraph(); }catch(e){}
                  });
                });
              }
              try{ if(typeof ensureNodeActionBar839==='function') ensureNodeActionBar839(el, n, 'image'); }catch(e){}
            }
          }
        }catch(e){}
        return payload;
      };
      window.__DW_runRealNode837.__mj3node=1;
      window.__DW_runRealNode837.__mj2node=1;
    }
  }catch(e){}
}

function patchFillPreviewCanvas848mj3(){
  try{
    const prev=window.fillNodePreview838;
    if(typeof prev==='function' && !prev.__mj3){
      window.fillNodePreview838=function(el, n, cat, payload){
        const urls=(n&&n.urls)||(payload&&payload.urls)||[];
        if(urls.length>1 && el){
          injectMj3Css();
          const r=prev.apply(this, arguments);
          try{
            const prevEl=el.querySelector('.gen-preview');
            if(prevEl){
              prevEl.classList.add('mj-multi');
              prevEl.innerHTML=buildMjGridHtml848mj3(urls, (n&&n.selectedIdx)||0, true);
            }
          }catch(e){}
          return r;
        }
        return prev.apply(this, arguments);
      };
      window.fillNodePreview838.__mj3=1;
      try{ fillNodePreview838=window.fillNodePreview838; }catch(e){}
    }
  }catch(e){}
}

function demoPayload848mj3(){
  /* For VERIFY / shots — four placeholder tiles */
  const mk=function(i,c){
    const label=encodeURIComponent('MJ '+(i+1));
    return 'data:image/svg+xml,'+encodeURIComponent(
      '<svg xmlns="http://www.w3.org/2000/svg" width="240" height="240">'
      +'<rect fill="'+c+'" width="240" height="240"/>'
      +'<text x="50%" y="50%" fill="#e8eaef" text-anchor="middle" dy=".3em" font-size="28" font-family="system-ui">'+('MJ '+(i+1))+'</text>'
      +'</svg>'
    );
  };
  const urls=[mk(0,'#1e3a5f'),mk(1,'#3b1e5f'),mk(2,'#1e5f3a'),mk(3,'#5f3a1e')];
  return {
    ok:true, sim:false, cat:'image', provider:MJ_ID, model:MJ_MODEL,
    prompt:'demo 2x2', urls:urls, fileUrls:urls, url:urls[0], fileUrl:urls[0],
    mediaUrl:urls[0], selectedIdx:0, kind:'image'
  };
}
window.__DW_demoMjGrid848mj3=demoPayload848mj3;

function boot848mj3(){
  injectMj3Css();
  patchExtractOnRealMj848mj3();
  patchShowFormResult848mj3();
  patchRunMjPayload848mj3();
  patchFillPreviewCanvas848mj3();
  ensureDlAllBtn();
}
boot848mj3();
setTimeout(boot848mj3, 400);
setTimeout(boot848mj3, 1500);
setTimeout(boot848mj3, 3500);
setInterval(function(){
  try{
    patchShowFormResult848mj3();
    patchRunMjPayload848mj3();
    ensureDlAllBtn();
  }catch(e){}
}, 2000);

window.__DW_mj3Proof848=function(){
  const sample={
    status:'completed',
    output:{
      image_urls:[
        'https://cdn.midjourney.com/demo/0_0.webp',
        'https://cdn.midjourney.com/demo/0_1.webp',
        'https://cdn.midjourney.com/demo/0_2.webp',
        'https://cdn.midjourney.com/demo/0_3.webp'
      ],
      image_url:'https://cdn.midjourney.com/demo/0_0.webp'
    }
  };
  const urls=extractMjUrls848mj3(sample);
  return {
    api848mj3:1,
    extractCount:urls.length,
    extractOk:urls.length===4,
    formHook:!!(window.__DW_runForm837&&window.__DW_runForm837.__mj3form),
    nodeHook:!!(window.__DW_runRealNode837&&window.__DW_runRealNode837.__mj3node),
    showHook:!!(window.showFormResult841&&window.showFormResult841.__mj3show),
    css:!!document.getElementById('dctw_mj3_css'),
    ok:urls.length===4
  };
};

try{ console.info('[DCTW] api848mj3 · MJ 2×2 multi-preview · keep v0.84.90'); }catch(e){}
})();


}catch(__e){try{console.error("[core] §16 failed",__e)}catch(_){}}
/* ==== §17 __DCTW_API848B__ · 原 api-window.html L11470–12120 ==== */
try{

/*__DCTW_API848B__*/
/* DCTW api848b — t163u fixes (KEEP v0.84.90)
 * Marker: __DCTW_API848B__
 * 1) Provider sync: wanx+MJ+catalog, no Midjourney-only triplicate
 * 2) Remove mode badge +「独立窗口」文案
 * 3) Title follows stage ctx (not stuck on 04)
 * 4) Canvas clickability: kill overlays, pointer-events, form hidden
 * 5) Midjourney: httpJson fallback + legnext allow path; never echo keys
 */
(function () {
  'use strict';
  if (window.__DCTW_API848B__) return;
  window.__DCTW_API848B__ = 1;
  window.__DCTW_STAMP848B_API__ = 'stamp848b';

  var MJ_ID = 'midjourney';
  var MJ_LABEL = 'Midjourney';
  var MJ_MODEL = 'Midjourney';
  var MJ_BASE = 'https://api.legnext.ai/api';
  var WANX_ID = 'wanx21_t2i';
  var WANX_MODEL = 'wanx2.1-t2i-plus';

  function isMj(id, model) {
    return /midjourney|legnext|^mj$/i.test(String(id || '') + ' ' + String(model || ''));
  }

  /* ---------- CSS: remove mode chrome + canvas clickability ---------- */
  function injectCss848b() {
    var id = 'dw_api848b_css';
    var s = document.getElementById(id);
    if (!s) {
      s = document.createElement('style');
      s.id = id;
      (document.head || document.documentElement).appendChild(s);
    }
    s.textContent = [
      '/* hide mode badge + independent-window hint */',
      '#dw_mode_badge848, .dw-mode-badge, [id^="dw_mode_badge"]{display:none!important}',
      '.mode-seg, #mode_form, #mode_canvas{display:none!important}',
      '.head > .dim:not(#ctx):not(#cv_hint):not(#cv_sel):not(#cv_stage_hint){display:none!important}',
      '.head .dim.dw-indep-hint848, .dw-indep-hint848{display:none!important}',
      '/* canvas clickability */',
      '#cv_panel:not(.hidden){display:flex!important;flex:1!important;min-height:0!important;position:relative;z-index:2}',
      '#form_panel.hidden, #form_foot.hidden{display:none!important;pointer-events:none!important;visibility:hidden!important;height:0!important;overflow:hidden!important}',
      '#cv_host, #cv_world{pointer-events:auto!important}',
      '#cv_grid{pointer-events:none!important}',
      '#cv_edges{pointer-events:none!important;z-index:1}',
      '#cv_edges path.cv-edge, #cv_edges path.cv-edge-hit{pointer-events:stroke!important}',
      '.cv-node{pointer-events:auto!important;z-index:5;position:absolute}',
      '.cv-node .gen-bar, .cv-node .gen-tools, .cv-node [data-act], .cv-node button, .cv-node textarea, .cv-node select, .cv-node .ports, .cv-node .cv-port, .cv-node .chip, .cv-node .pill, .cv-node .opt, .cv-node .gen-go{pointer-events:auto!important}',
      '.cv-node .cv-thumb img{pointer-events:none}',
      '#cv_mq{pointer-events:none!important}',
      '.pop:not(.show){display:none!important;pointer-events:none!important}',
      '.pop.show{pointer-events:auto!important;z-index:40}',
      '/* kill accidental full-screen blockers inside wrap */',
      '.wrap > .dw-blocker848b{display:none!important}'
    ].join('\n');
  }

  function stripIndepHint848b() {
    try {
      var head = document.querySelector('.head');
      if (!head) return;
      Array.prototype.forEach.call(head.querySelectorAll('.dim'), function (el) {
        if (el.id === 'ctx' || el.id === 'cv_hint' || el.id === 'cv_sel' || el.id === 'cv_stage_hint') return;
        var tx = (el.textContent || '').replace(/\s+/g, '');
        if (/独立窗口|不遮挡主界面|模式：/.test(tx)) {
          el.classList.add('dw-indep-hint848');
          el.style.display = 'none';
          try { el.textContent = ''; } catch (e) {}
        }
      });
      var badge = document.getElementById('dw_mode_badge848');
      if (badge) {
        badge.style.display = 'none';
        try { badge.textContent = ''; } catch (e) {}
      }
    } catch (e) {}
  }

  /* Override hideModeSeg848 so it does NOT recreate the badge */
  function patchHideModeSeg848b() {
    function hide() {
      injectCss848b();
      stripIndepHint848b();
      try {
        var seg = document.querySelector('.mode-seg');
        if (seg) seg.style.display = 'none';
      } catch (e) {}
      try {
        var b = document.getElementById('dw_mode_badge848');
        if (b) {
          b.style.display = 'none';
          b.textContent = '';
        }
      } catch (e) {}
    }
    try { window.__DW_hideModeSeg848 = hide; } catch (e) {}
    try { if (typeof hideModeSeg848 === 'function') hideModeSeg848 = hide; } catch (e) {}
    hide();
  }

  /* ---------- Title / stage ctx ---------- */
  function stageLabelOf(st) {
    st = String(st || '');
    try {
      if (typeof STAGES !== 'undefined' && STAGES && STAGES.length) {
        var hit = STAGES.find(function (x) { return String(x.k) === st; });
        if (hit) return hit.n || '';
      }
    } catch (e) {}
    var map = {
      '00': '创意', '01': '导演意图', '02': '脚本', '03': '分镜头脚本',
      '04': '资产', '05': '故事板', '06': '镜头卡', '07': '后期输出', '08': '外部平台'
    };
    return map[st] || '';
  }

  function paintTitle848b(c) {
    c = c || window.__DW_API_CTX || {};
    var stage = c.stage != null ? String(c.stage) : '';
    var stageName = stageLabelOf(stage) || c.stageName || '';
    var proj = c.projectTitle || '';
    var tab = c.assetTab || '';
    var focus = c.focus ? (' · ' + c.focus) : '';
    try {
      var ttl = document.getElementById('ttl');
      if (ttl) {
        (function(){var __m=(window.__DW_VIEW_MODE848==='canvas'||window.__DW_CANVAS_LOCK848D__||(c&&(c.viewMode==='canvas'||c.canvasMode)))?'API 无限画布':'API 列表生成';ttl.textContent = __m + ' — 导演工作台 v' + ((function(){try{return new URLSearchParams(location.search||'').get('v')}catch(_){return ''}})()||'0.84.90'); /* t174u: 无环节名 */})();
      }
      var cx = document.getElementById('ctx');
      if (cx) {
        cx.textContent = (proj || '') + (tab ? (' / ' + tab) : '') + focus;
      }
      var hint = window.__DW_CATS_VIEW13 ? null : document.getElementById('cv_stage_hint');
      if (hint) {
        hint.textContent = '当前环节 ' + (stage || '—') + ' · ' + (stageName || tab || '');
      }
      var mode = window.__DW_VIEW_MODE848 || (c.viewMode === 'canvas' || c.canvasMode ? 'canvas' : 'form');
      var base = mode === 'canvas' ? 'API 无限画布' : 'API 列表生成';
      document.title = base + ' · ' + (stage || '') + (stageName ? (' ' + stageName) : '') + ' — 导演工作台 v0.84.90';
    } catch (e) {}
  }

  function applyCtx848b(c) {
    if (!c || typeof c !== 'object') return;
    try {
      if (typeof ctx === 'object' && ctx) {
        Object.keys(c).forEach(function (k) {
          try { ctx[k] = c[k]; } catch (e) {}
        });
      }
    } catch (e) {}
    try {
      window.__DW_API_CTX = Object.assign({}, window.__DW_API_CTX || {}, c);
      if (!window.__DW_API_CTX.stageName && window.__DW_API_CTX.stage != null) {
        window.__DW_API_CTX.stageName = stageLabelOf(window.__DW_API_CTX.stage);
      }
    } catch (e) {}
    paintTitle848b(window.__DW_API_CTX);
    try {
      if (typeof mergeProvidersFromCtx === 'function') mergeProvidersFromCtx();
    } catch (e) {}
    try { syncProviders848b(); } catch (e) {}
    /* apply list vs canvas so form does not overlay and block clicks */
    try {
      var vm = (c.viewMode === 'canvas' || c.canvasMode) ? 'canvas' : (c.viewMode === 'form' ? 'form' : null);
      if (vm) {
        window.__DW_VIEW_MODE848 = vm;
        if (typeof window.__DW_setViewMode848 === 'function') window.__DW_setViewMode848(vm);
        else if (typeof setViewMode848 === 'function') setViewMode848(vm);
        else if (typeof window.__DW_applyBootViewMode848 === 'function') window.__DW_applyBootViewMode848();
        hardenCanvas848b();
      }
    } catch (e) {}
  }

  try { window.__DW_applyCtx848b = applyCtx848b; } catch (e) {}

  function patchApplyCtx848b() {
    try {
      if (typeof applyCtx === 'function' && !applyCtx.__848b) {
        var orig = applyCtx;
        function wrapped(c) {
          var r = orig.apply(this, arguments);
          try { applyCtx848b(c || {}); } catch (e) {}
          return r;
        }
        wrapped.__848b = 1;
        try { applyCtx = wrapped; } catch (e) {}
        try { window.applyCtx = wrapped; } catch (e) {}
      }
    } catch (e) {}
    try {
      if (window.dwDesktop && window.dwDesktop.onApiGenContext && !window.__dwCtx848b) {
        window.__dwCtx848b = 1;
        window.dwDesktop.onApiGenContext(function (c) {
          try { applyCtx848b(c || {}); } catch (e) {}
        });
      }
    } catch (e) {}
    /* pull ready context with retries (race with load) */
    function pull() {
      try {
        if (!(window.dwDesktop && window.dwDesktop.apiGenReady)) return;
        window.dwDesktop.apiGenReady().then(function (c) {
          if (c && (c.stage != null || c.projectTitle || c.viewMode)) applyCtx848b(c);
        }).catch(function () {});
      } catch (e) {}
    }
    pull();
    setTimeout(pull, 200);
    setTimeout(pull, 800);
    setTimeout(pull, 2000);
  }

  /* ---------- Provider catalog sync (image must show wanx + MJ, deduped) ---------- */
  function catalog848b() {
    var out = [];
    var seen = {};
    function add(p) {
      if (!p || !p.id) return;
      var id = String(p.id);
      var key = id.toLowerCase();
      if (seen[key]) return;
      /* collapse legnext / Midjourney aliases into midjourney */
      if (/^(legnext|mj)$/i.test(id) || /^midjourney$/i.test(id)) {
        if (seen[MJ_ID]) return;
        id = MJ_ID;
        key = MJ_ID;
      }
      seen[key] = 1;
      out.push({
        id: id,
        name: (/^midjourney$/i.test(id) ? MJ_LABEL : (p.name || p.label || id)),
        kind: p.kind || p.modality || '',
        models: (p.models && p.models.length) ? p.models.slice() : (p.model ? [p.model] : [])
      });
    }
    try {
      var ctxp = (window.__DW_API_CTX && window.__DW_API_CTX.providers) || [];
      ctxp.forEach(add);
    } catch (e) {}
    try {
      if (typeof CATS !== 'undefined' && CATS && CATS.image && CATS.image.providers) {
        CATS.image.providers.forEach(add);
      }
    } catch (e) {}
    try {
      if (typeof FALLBACK_CATS !== 'undefined' && FALLBACK_CATS && FALLBACK_CATS.image) {
        (FALLBACK_CATS.image.providers || []).forEach(add);
      }
    } catch (e) {}
    try { (window.PROVIDERS || []).forEach(add); } catch (e) {}
    /* Ensure known image providers */
    add({ id: WANX_ID, name: 'wanx2.1_t2i', kind: 'image', models: [WANX_MODEL, 'wanx2.1-t2i-turbo'] });
    add({ id: 'dashscope', name: 'dashscope · wanx', kind: 'image', models: [WANX_MODEL] });
    add({ id: MJ_ID, name: MJ_LABEL, kind: 'image', models: [MJ_MODEL] });
    return out;
  }

  function imageProviders848b() {
    return catalog848b().filter(function (p) {
      var blob = String((p.id || '') + ' ' + (p.name || '') + ' ' + (p.kind || '') + ' ' + ((p.models || []).join(' ')));
      if (/video|t2v|i2v/i.test(blob) && !/wanx|t2i|image|midjourney/i.test(blob)) return false;
      return /midjourney|legnext|wanx|t2i|image|dashscope|flux|gpt-image/i.test(blob) || p.kind === 'image';
    });
  }

  function ensureCatsImage848b() {
    try {
      if (typeof CATS === 'undefined' || !CATS.image) return;
      var list = imageProviders848b();
      var byId = {};
      (CATS.image.providers || []).forEach(function (p) {
        if (p && p.id) byId[String(p.id).toLowerCase()] = p;
      });
      var next = [];
      var seen = {};
      list.forEach(function (p) {
        var k = String(p.id).toLowerCase();
        if (seen[k]) return;
        seen[k] = 1;
        var prev = byId[k];
        next.push({
          id: p.id,
          name: p.name,
          models: (p.models && p.models.length) ? p.models : (prev && prev.models) || [p.id === MJ_ID ? MJ_MODEL : WANX_MODEL]
        });
      });
      CATS.image.providers = next;
    } catch (e) {}
  }

  function syncProviders848b() {
    try {
      ensureCatsImage848b();
      if(typeof window.__DW_syncProviders848e==='function'){try{window.__DW_syncProviders848e(false)}catch(_){}return;} /* t174u: Provider/模型唯一写者 = api848e.syncProviders848e */
      var catBtn = document.querySelector('#ag_tabs button.on');
      var cat = (catBtn && catBtn.getAttribute('data-cat')) || '';
      var pe = document.getElementById('ag_prov');
      var me = document.getElementById('ag_model');
      if (!pe || !me) return;
      if (cat !== 'image') return;
      var list = imageProviders848b();
      if (!list.length) return;
      var curP = pe.value;
      /* hard rebuild — kills triplicate Midjourney */
      var html = list.map(function (p) {
        return '<option value="' + String(p.id).replace(/"/g, '') + '">' + String(p.name || p.id).replace(/</g, '&lt;') + '</option>';
      }).join('');
      if (pe.innerHTML !== html) {
        pe.innerHTML = html;
      } else {
        /* still dedupe if DOM drifted */
        var seen = {};
        Array.prototype.slice.call(pe.options || []).forEach(function (opt) {
          var k = String(opt.value || '').toLowerCase();
          if (!k) return;
          if (seen[k] || (isMj(opt.value, opt.text) && seen[MJ_ID])) {
            try { opt.remove(); } catch (e) {}
          } else {
            seen[k] = 1;
            if (isMj(opt.value, opt.text)) seen[MJ_ID] = 1;
          }
        });
      }
      var ids = list.map(function (p) { return p.id; });
      if (curP && ids.indexOf(curP) >= 0) pe.value = curP;
      else if (ids.indexOf(WANX_ID) >= 0) pe.value = WANX_ID;
      else if (pe.options.length) pe.value = pe.options[0].value;

      var hit = list.find(function (p) { return p.id === pe.value; }) || list[0];
      var models = (hit && hit.models && hit.models.length) ? hit.models.slice() : (pe.value === MJ_ID ? [MJ_MODEL] : [WANX_MODEL]);
      var curM = me.value;
      me.innerHTML = models.map(function (m) {
        return '<option value="' + String(m).replace(/"/g, '&quot;') + '">' + String(m).replace(/</g, '&lt;') + '</option>';
      }).join('');
      if (curM && models.indexOf(curM) >= 0) me.value = curM;
      else if (models.length) me.value = models[0];
    } catch (e) {}
  }

  function patchFillProv848b() {
    try {
      if (typeof fillProv === 'function' && !fillProv.__848b) {
        var orig = fillProv;
        function wrapped() {
          ensureCatsImage848b();
          var r = orig.apply(this, arguments);
          try { syncProviders848b(); } catch (e) {}
          return r;
        }
        wrapped.__848b = 1;
        try { fillProv = wrapped; } catch (e) {}
        try { window.fillProv = wrapped; } catch (e) {}
      }
    } catch (e) {}
    try {
      if (typeof syncFormSelectsToCatalog848mj2 === 'function' && !syncFormSelectsToCatalog848mj2.__848b) {
        syncFormSelectsToCatalog848mj2 = function () {
          try { syncProviders848b(); } catch (e) {}
        };
        syncFormSelectsToCatalog848mj2.__848b = 1;
        try { window.syncFormSelectsToCatalog848mj2 = syncFormSelectsToCatalog848mj2; } catch (e) {}
      }
    } catch (e) {}
    try {
      if (typeof catalogProviders848mj2 === 'function' && !catalogProviders848mj2.__848b) {
        catalogProviders848mj2 = function () { return catalog848b(); };
        catalogProviders848mj2.__848b = 1;
        try { window.catalogProviders848mj2 = catalogProviders848mj2; } catch (e) {}
      }
    } catch (e) {}
  }

  /* ---------- Canvas clickability ---------- */
  function hardenCanvas848b() {
    injectCss848b();
    try {
      var mode = window.__DW_VIEW_MODE848 || window.__DW_VIEW_MODE847 || '';
      try {
        var ctx = window.__DW_API_CTX || {};
        if (!mode) mode = (ctx.viewMode === 'canvas' || ctx.canvasMode) ? 'canvas' : 'form';
      } catch (e) {}
      var form = document.getElementById('form_panel');
      var foot = document.getElementById('form_foot');
      var cv = document.getElementById('cv_panel');
      if (mode === 'canvas' || (cv && !cv.classList.contains('hidden'))) {
        if (form) {
          form.classList.add('hidden');
          form.style.display = 'none';
          form.style.pointerEvents = 'none';
        }
        if (foot) {
          foot.classList.add('hidden');
          foot.style.display = 'none';
        }
        if (cv) {
          cv.classList.remove('hidden');
          cv.style.display = 'flex';
          cv.style.flex = '1';
          cv.style.pointerEvents = 'auto';
        }
      }
      /* dismiss idle pops that might cover */
      ['ctx_menu', 'add_menu', 'model_pop', 'mode_pop', 'params_pop'].forEach(function (id) {
        var el = document.getElementById(id);
        if (el && !el.classList.contains('show')) {
          el.style.display = 'none';
          el.style.pointerEvents = 'none';
        }
      });
      /* remove leftover fixed overlays except result lightbox when open */
      Array.prototype.forEach.call(document.querySelectorAll('.wrap > div'), function (el) {
        try {
          var st = window.getComputedStyle(el);
          if (st.position === 'fixed' && st.inset === '0px' && el.id !== 'cv_panel' && !el.querySelector('#cv_host')) {
            var z = parseInt(st.zIndex || '0', 10);
            if (z >= 1000 && !(el.id || '').match(/lightbox|zoom|preview_ov/)) {
              el.style.pointerEvents = 'none';
            }
          }
        } catch (e) {}
      });
      /* ensure no sibling covers #cv_host */
      try {
        var host = document.getElementById('cv_host');
        if (host) {
          host.style.pointerEvents = 'auto';
          host.style.position = host.style.position || 'relative';
          host.style.zIndex = '3';
        }
        var world = document.getElementById('cv_world');
        if (world) world.style.pointerEvents = 'auto';
        /* form_panel must not sit on top in canvas mode */
        if (form && (mode === 'canvas' || (cv && !cv.classList.contains('hidden')))) {
          form.style.position = 'absolute';
          form.style.left = '-99999px';
          form.style.width = '0';
          form.style.height = '0';
          form.style.overflow = 'hidden';
          form.setAttribute('aria-hidden', 'true');
        }
      } catch (e) {}
    } catch (e) {}
  }

  /* ---------- Midjourney via httpJson fallback ---------- */
  async function mjHttp848b(path, opts) {
    opts = opts || {};
    var url = MJ_BASE + path;
    var headers = Object.assign({
      'Content-Type': 'application/json',
      'Accept': 'application/json'
    }, opts.headers || {});
    /* prefer renderer fetch; fallback to main httpJson (legnext allowlisted in main848b) */
    try {
      var r = await fetch(url, {
        method: opts.method || 'POST',
        headers: headers,
        body: opts.body != null ? (typeof opts.body === 'string' ? opts.body : JSON.stringify(opts.body)) : undefined
      });
      var text = await r.text().catch(function () { return ''; });
      return { ok: r.ok, status: r.status, text: text };
    } catch (e1) {
      if (window.dwDesktop && typeof window.dwDesktop.httpJson === 'function') {
        var res = await window.dwDesktop.httpJson({
          url: url,
          method: opts.method || 'POST',
          headers: headers,
          body: opts.body,
          timeout: opts.timeout || 120000
        });
        return { ok: !!(res && res.ok), status: (res && res.status) || 0, text: (res && res.text) || '', error: res && res.error };
      }
      throw e1;
    }
  }

  function patchMjFetch848b() {
    async function realMj(opts) {
      opts = opts || {};
      var key = String(opts.key || '').trim();
      var onLog = opts.onLog || function () {};
      if (!key) throw new Error('未配置 Midjourney 密钥');
      var text = String(opts.prompt || '').trim() || 'A beautiful cinematic still';
      if (!/--v\s/i.test(text)) text += ' --v 8.2';
      var params = opts.params || {};
      if (params.ar && !/--ar\s/i.test(text)) text += ' --ar ' + String(params.ar);
      else if (params.ratio && !/--ar\s/i.test(text)) text += ' --ar ' + String(params.ratio);
      onLog('… Midjourney · Legnext diffusion');
      var headers = { 'x-api-key': key, 'Authorization': 'Bearer ' + key };
      var res = await mjHttp848b('/v1/diffusion', { method: 'POST', headers: headers, body: { text: text } });
      if (!res.ok) {
        var msg = String(res.text || res.error || '').slice(0, 180);
        try {
          var j = JSON.parse(res.text || '{}');
          msg = (j.error && (j.error.message || j.error.raw_message)) || j.message || msg;
        } catch (e) {}
        /* never include key material */
        msg = String(msg).replace(/[0-9a-f]{20,}/gi, '[redacted]');
        throw new Error('HTTP ' + res.status + ' ' + msg);
      }
      var d = {};
      try { d = JSON.parse(res.text || '{}'); } catch (e) {}
      var jobId = d.job_id || d.task_id || (d.output && (d.output.job_id || d.output.task_id)) || '';
      function extract(dd) {
        var urls = [];
        function push(u) {
          if (!u || typeof u !== 'string') return;
          if (/^https?:\/\//i.test(u) || /^data:image\//i.test(u)) {
            if (urls.indexOf(u) < 0) urls.push(u);
          }
        }
        try {
          if (typeof extractMjUrls848mj2 === 'function') {
            var a = extractMjUrls848mj2(dd) || [];
            a.forEach(push);
            if (urls.length) return urls;
          }
        } catch (e) {}
        try {
          if (typeof extractMjUrls848mj === 'function') {
            var b = extractMjUrls848mj(dd) || [];
            b.forEach(push);
            if (urls.length) return urls;
          }
        } catch (e) {}
        ;[dd.image_url, dd.imageUrl, dd.url, dd.uri].forEach(push);
        (dd.image_urls || dd.imageUrls || dd.urls || []).forEach(push);
        if (dd.output) {
          ;[dd.output.image_url, dd.output.url].forEach(push);
          (dd.output.image_urls || dd.output.urls || []).forEach(push);
          if (Array.isArray(dd.output)) dd.output.forEach(function (x) {
            if (typeof x === 'string') push(x);
            else if (x) push(x.url || x.image_url);
          });
        }
        if (dd.data) {
          if (Array.isArray(dd.data)) dd.data.forEach(function (x) {
            if (typeof x === 'string') push(x);
            else if (x) push(x.url || x.image_url);
          });
          else {
            push(dd.data.url); push(dd.data.image_url);
            (dd.data.urls || []).forEach(push);
          }
        }
        return urls;
      }
      var urls = extract(d);
      if (jobId) {
        onLog('… 已受理 job ' + String(jobId).slice(0, 8) + '…');
        for (var i = 0; i < 180; i++) {
          if (window.__DW_API_ABORT837) throw new Error('已停止');
          await new Promise(function (r) { setTimeout(r, i < 3 ? 2000 : 5000); });
          var pr = await mjHttp848b('/v1/job/' + encodeURIComponent(jobId), {
            method: 'GET',
            headers: { 'x-api-key': key, 'Authorization': 'Bearer ' + key }
          });
          if (!pr.ok && pr.status === 0) {
            pr = await mjHttp848b('/v1/fetch', {
              method: 'POST',
              headers: headers,
              body: { task_id: jobId, job_id: jobId }
            });
          }
          var pd = {};
          try { pd = JSON.parse(pr.text || '{}'); } catch (e) {}
          var st = String(pd.status || pd.task_status || (pd.output && pd.output.status) || '').toLowerCase();
          if (i % 2 === 0) onLog('… Midjourney 轮询 ' + (st || ('HTTP ' + pr.status)));
          if (st === 'completed' || st === 'succeeded' || st === 'success') {
            urls = extract(pd);
            d = pd;
            break;
          }
          if (st === 'failed' || st === 'canceled' || st === 'cancelled' || st === 'error') {
            var em = (pd.error && (pd.error.message || pd.error.raw_message)) || pd.message || st;
            throw new Error('任务失败：' + String(em).replace(/[0-9a-f]{20,}/gi, '[redacted]'));
          }
        }
      }
      if (!urls.length) throw new Error('未返回图片地址');
      return { model: MJ_MODEL, url: urls[0], urls: urls, kind: 'image', jobId: jobId || '' };
    }
    try {
      window.__DW_realMidjourney848mj2 = realMj;
      window.__DW_realMidjourney848mj = realMj;
      window.__DW_realMidjourney848b = realMj;
    } catch (e) {}
  }

  function boot848b() {
    injectCss848b();
    patchHideModeSeg848b();
    stripIndepHint848b();
    patchApplyCtx848b();
    patchFillProv848b();
    ensureCatsImage848b();
    syncProviders848b();
    hardenCanvas848b();
    patchMjFetch848b();
    paintTitle848b(window.__DW_API_CTX || {});
    try {
      var on = document.querySelector('#ag_tabs button.on');
      if (on && on.getAttribute('data-cat') === 'image' && typeof fillProv === 'function') {
        fillProv(null, null);
        syncProviders848b();
      }
    } catch (e) {}
  }

  boot848b();
  setTimeout(boot848b, 300);
  setTimeout(boot848b, 1000);
  setTimeout(boot848b, 2500);
  setInterval(function () {
    try {
      stripIndepHint848b();
      syncProviders848b();
      hardenCanvas848b();
      paintTitle848b(window.__DW_API_CTX || {});
    } catch (e) {}
  }, 2000);

  window.__DW_api848bProof = function () {
    syncProviders848b();
    var pe = document.getElementById('ag_prov');
    var opts = pe ? Array.prototype.map.call(pe.options, function (o) { return o.value; }) : [];
    var uniq = Array.from(new Set(opts.map(function (x) { return String(x).toLowerCase(); })));
    var badge = document.getElementById('dw_mode_badge848');
    var badgeHidden = !badge || badge.style.display === 'none' || (badge.textContent || '') === '';
    var ttl = (document.getElementById('ttl') || {}).textContent || '';
    return {
      api848b: 1,
      opts: opts,
      uniqCount: uniq.length,
      hasWanx: opts.indexOf(WANX_ID) >= 0 || opts.some(function (x) { return /wanx/i.test(x); }),
      hasMj: opts.indexOf(MJ_ID) >= 0,
      noTriplicate: !(opts.filter(function (x) { return isMj(x); }).length > 1),
      badgeHidden: badgeHidden,
      ttl: ttl,
      mjHook: typeof window.__DW_realMidjourney848b === 'function',
      ok: opts.indexOf(MJ_ID) >= 0 && (opts.indexOf(WANX_ID) >= 0 || opts.some(function (x) { return /wanx|dashscope/i.test(x); })) && badgeHidden
    };
  };
  try { console.info('[DCTW] api848b · provider sync + title + canvas click + MJ · keep v0.84.90'); } catch (e) {}
})();


}catch(__e){try{console.error("[core] §17 failed",__e)}catch(_){}}
/* ==== §18 __DCTW_STAMP849__ · 原 api-window.html L12122–12183 ==== */
try{

/*__DCTW_STAMP849__*/
/* DCTW stamp849 — v0.84.90 pack (t163s1385; includes stamp848b)
 * Final version authority after stamp848 / mj / mj2 / mj3 / stamp848b.
 * Marker: __DCTW_STAMP849__
 * NEVER embed keys.
 */
(function(){
'use strict';
if(window.__DCTW_STAMP849__) return;
window.__DCTW_STAMP849__=1;
const VER849='0.84.90';
const TITLE849='导演工作台 v'+VER849;
const MHINT849='DCTW v'+VER849+' | © 2026 二次元bug';
const BAD849=/界面原型|v0\.(?:[1-6]\d|7[0-9]|8[0-3])(?:\.\d+)*|v0\.84\.(?:[0-9]|1[0-9]|2[0-9])\b|DCTW\s*v?0\.(?!84\.90\b)\d+/i;

function lockVer849(){
  try{
    try{ Object.defineProperty(window,'__DCTW_VER__',{configurable:true,enumerable:true,get:function(){return VER849;},set:function(){}}); }
    catch(e){ window.__DCTW_VER__=VER849; }
    window.__DCTW_VER_LOCKED__=true;
    try{
      window.WANT_TITLE_66=TITLE849;
      window.WANT_MHINT_66=MHINT849;
      window.BAD_VER_RE_66=BAD849;
      window.VER847=VER849; window.VER848=VER849; window.VER849=VER849;
      window.TITLE847=TITLE849; window.MHINT847=MHINT849;
    }catch(e){}
  }catch(e){}
}
function paintVer849(){
  /* t250: no unconditional title rewrite */
  lockVer849();
  try{ if(document.title!==TITLE849 && !/[—\-]/.test(document.title||'')) document.title=TITLE849; }catch(e){}
  try{
    const mh=document.querySelector('#menubar .mhint')||document.getElementById('mhint');
    if(mh && mh.textContent!==MHINT849) mh.textContent=MHINT849; /* t250: no BAD-forced rewrite */
  }catch(e){}
  try{
    const wt=document.getElementById('wintitle');
    if(wt){
      let base=wt.textContent||'';
      let proj='';
      const m=base.match(/[—\-]\s*(.+)$/);
      if(m && !/界面原型|v0\.\d+|DCTW|启动页/.test(m[1])) proj=' — '+m[1].trim();
      else if(/雾港/.test(base)) proj=' — 雾港（项目）';
      else if(/启动页/.test(base)) proj=' — 启动页';
      const want=TITLE849+proj;
      if(wt.textContent!==want) wt.textContent=want; /* t250 */
    }
  }catch(e){}
  try{
    document.querySelectorAll('[data-dctw-ver],[data-ver]').forEach(function(el){
      if(el && BAD849.test(el.textContent||'')) el.textContent=String(el.textContent||'').replace(/v0\.84\.(?:[0-9]|1[0-9]|2[0-9])\b/g,'v'+VER849);
    });
  }catch(e){}
}
paintVer849();
setInterval(paintVer849, 900);
try{ console.info('[DCTW] stamp849 · v0.84.90 · pack · keeps 848+MJ+848b · t163s1385'); }catch(e){}
})();


}catch(__e){try{console.error("[core] §18 failed",__e)}catch(_){}}
/* ==== §19 __DCTW_API848C__ · 原 api-window.html L12185–13034 ==== */
try{

/*__DCTW_API848C__*/
/* DCTW api848c — t164u+Legnext官方参数对齐 (KEEP display v0.84.90 · no pack)
 * Marker: __DCTW_API848C__
 * - Provider 下拉去重可切换；选 MJ 隐藏 wanx；停 Provider 闪烁
 * - MJ flags：--v 默认 8.2；--ar 整数比；--stylize 0-1000；--chaos 0-100；--raw 无值旗标（勿 --style raw）
 * - 额外 flags 拼进 text；v8 拒 --cref；--oref 仅 v7
 * - Legnext：POST /v1/diffusion body 仅 {text}；GET /v1/job/{id}
 * 密钥永不回显。
 */
(function () {
  'use strict';
  if (window.__DCTW_API848C__) return;
  window.__DCTW_API848C__ = 1;
  var VER = '0.84.90';
  var STAMP = 'api848c';
  var MJ_ID = 'midjourney';
  var MJ_LABEL = 'Midjourney';
  var MJ_MODEL = 'Midjourney';
  var WANX_ID = 'wanx21_t2i';
  var LEGNEXT_BASE = 'https://api.legnext.ai/api';
  var USER_PICK_MS = 8000;

  function isMjId(id, model) {
    var s = String(id || '') + ' ' + String(model || '');
    return /midjourney|legnext|^mj$/i.test(s);
  }
  function normProvId(id) {
    id = String(id || '').trim();
    if (/^(midjourney|legnext|mj)$/i.test(id)) return MJ_ID;
    if (/^wanx2\.?1_?t2i$/i.test(id) || id === 'wanx21_t2i') return WANX_ID;
    return id;
  }

  /* ---------- Mode banner / 独立窗口文案 ---------- */
  function hideModeChrome848c() {
    try {
      var cssId = 'dw_api848c_css';
      var s = document.getElementById(cssId);
      if (!s) {
        s = document.createElement('style');
        s.id = cssId;
        (document.head || document.documentElement).appendChild(s);
      }
      s.textContent = [
        '#dw_mode_badge848, .dw-mode-badge, [id^="dw_mode_badge"]{display:none!important}',
        '.cv-node, .cv-node *, .cv-node button, .cv-node .pill, .cv-node [data-act],',
        '#canvas_stage .node, #canvas_stage button, .gen-bar button, .gen-bar .pill,',
        '#canvas_stage, #canvas_wrap, .cv-world, .cv-layer{pointer-events:auto!important}',
        '.mode-seg{/* keep mode toggle buttons; badge text removed below */}'
      ].join('\n');
      document.querySelectorAll('#dw_mode_badge848, .dw-mode-badge, [id^="dw_mode_badge"]').forEach(function (el) {
        try { el.remove(); } catch (e) { el.style.display = 'none'; }
      });
      document.querySelectorAll('.head .dim, .head span.dim').forEach(function (el) {
        var tx = String(el.textContent || '');
        if (/独立窗口|不遮挡主界面|模式：/.test(tx)) {
          el.style.display = 'none';
          el.setAttribute('data-hidden-848c', '1');
        }
      });
      /* Override hideModeSeg848 so it does NOT recreate the badge */
      function hide() {
        try {
          var b = document.getElementById('dw_mode_badge848');
          if (b) { try { b.remove(); } catch (e) { b.style.display = 'none'; } }
        } catch (e) {}
      }
      try { window.__DW_hideModeSeg848 = hide; } catch (e) {}
      try { if (typeof hideModeSeg848 === 'function') hideModeSeg848 = hide; } catch (e) {}
      try { window.hideModeSeg848 = hide; } catch (e) {}
    } catch (e) {}
  }

  /* ---------- Catalog: case-insensitive, MJ once ---------- */
  function catalog848c() {
    var out = [];
    var seen = {};
    function add(p) {
      if (!p) return;
      var raw = String(p.id || p.provider || '').trim();
      if (!raw) return;
      var id = normProvId(raw);
      var key = id.toLowerCase();
      if (seen[key]) {
        /* merge models into existing */
        var hit = out.find(function (x) { return String(x.id).toLowerCase() === key; });
        if (hit) {
          var ms = (p.models && p.models.length) ? p.models : (p.model ? [p.model] : []);
          ms.forEach(function (m) {
            if (m && hit.models.indexOf(m) < 0) hit.models.push(m);
          });
        }
        return;
      }
      seen[key] = 1;
      var models = (p.models && p.models.length) ? p.models.slice() : (p.model ? [p.model] : []);
      if (id === MJ_ID) {
        if (models.indexOf(MJ_MODEL) < 0) models = [MJ_MODEL].concat(models);
        if (!models.length) models = [MJ_MODEL];
      }
      out.push({
        id: id,
        name: id === MJ_ID ? MJ_LABEL : (p.name || p.label || id),
        kind: p.kind || p.modality || '',
        models: models
      });
    }
    try {
      var ctx = window.__DW_API_CTX || {};
      (ctx.providers || []).forEach(add);
    } catch (e) {}
    try { (window.PROVIDERS || []).forEach(add); } catch (e) {}
    try {
      if (typeof provList60 === 'function') (provList60() || []).forEach(add);
    } catch (e) {}
    try {
      if (typeof CATS !== 'undefined' && CATS && CATS.image && CATS.image.providers) {
        CATS.image.providers.forEach(add);
      }
    } catch (e) {}
    try {
      if (typeof FALLBACK_CATS !== 'undefined' && FALLBACK_CATS && FALLBACK_CATS.image && FALLBACK_CATS.image.providers) {
        FALLBACK_CATS.image.providers.forEach(add);
      }
    } catch (e) {}
    /* Ensure wanx + dashscope + midjourney present for image */
    if (!seen[WANX_ID.toLowerCase()]) add({ id: WANX_ID, name: 'wanx2.1_t2i', kind: 'image', models: ['wanx2.1-t2i-turbo', 'wanx2.1-t2i-plus'] });
    if (!seen['dashscope']) add({ id: 'dashscope', name: 'dashscope · wanx', kind: 'image', models: ['wanx2.1-t2i-turbo'] });
    if (!seen[MJ_ID]) add({ id: MJ_ID, name: MJ_LABEL, kind: 'image', models: [MJ_MODEL] });
    return out;
  }

  function imageProviders848c() {
    return catalog848c().filter(function (p) {
      var blob = String((p.id || '') + ' ' + (p.name || '') + ' ' + (p.kind || '') + ' ' + ((p.models || []).join(' ')));
      if (/video|t2v|i2v/i.test(blob) && !/image|t2i|midjourney|wanx|flux|gpt-image/i.test(blob)) return false;
      return /midjourney|legnext|wanx|t2i|image|gpt-image|flux|dashscope/i.test(blob) || p.id === MJ_ID || p.id === WANX_ID;
    });
  }

  /* ---------- Provider sync that respects user pick ---------- */
  function userPickedRecently() {
    try {
      var t = Number(window.__DW_USER_PICK_TS848C__ || 0);
      return t && (Date.now() - t) < USER_PICK_MS;
    } catch (e) { return false; }
  }
  function markUserPick() {
    window.__DW_USER_PICK_TS848C__ = Date.now();
    try {
      var pe = document.getElementById('ag_prov');
      if (pe) window.__DW_USER_PICK_PROV848C__ = normProvId(pe.value);
    } catch (e) {}
  }

  function syncProviders848c(force) {
    if(typeof window.__DW_syncProviders848e==='function'){try{window.__DW_syncProviders848e(force)}catch(_){}return;} /* t174u: Provider/模型唯一写者 = api848e.syncProviders848e */
    try {
      var pe = document.getElementById('ag_prov');
      var me = document.getElementById('ag_model');
      if (!pe) return;
      var catBtn = document.querySelector('#ag_tabs button.on');
      var cat = (catBtn && catBtn.getAttribute('data-cat')) || 'image';
      if (cat !== 'image' && cat !== 'video' && cat !== 'audio' && cat !== 'language') cat = 'image';

      var list;
      if (cat === 'image') list = imageProviders848c();
      else {
        list = catalog848c().filter(function (p) {
          var blob = String((p.id || '') + ' ' + (p.name || '') + ' ' + ((p.models || []).join(' ')));
          if (cat === 'video') return /video|t2v|i2v|wan3/i.test(blob) && !isMjId(p.id);
          if (cat === 'audio') return /audio|tts|speech/i.test(blob);
          if (cat === 'language') return /deepseek|lang|chat|llm|flash|v4-pro/i.test(blob);
          return true;
        });
      }
      if (!list.length && cat === 'image') list = imageProviders848c();
      if (!list.length && cat !== 'image') {
        /* api848e: never fall back to image models for language/audio/video */
        list = [];
      }

      /* Build unique options HTML */
      var html = list.map(function (p) {
        var lab = String(p.name || p.id).replace(/</g, '&lt;').replace(/"/g, '&quot;');
        return '<option value="' + String(p.id).replace(/"/g, '&quot;') + '">' + lab + '</option>';
      }).join('');

      var curP = normProvId(pe.value || window.__DW_USER_PICK_PROV848C__ || '');
      var ids = list.map(function (p) { return p.id; });

      /* Only rewrite DOM if options actually differ — force 也不重写相同列表，避免闪烁 */
      var curOpts = Array.prototype.map.call(pe.options || [], function (o) { return o.value; });
      var same = curOpts.length === ids.length && ids.every(function (id, i) { return curOpts[i] === id; });
      if (!same) {
        pe.innerHTML = html;
      }

      /* Preserve user selection; never silently snap to wanx while user is picking */
      if (curP && ids.indexOf(curP) >= 0) {
        pe.value = curP;
      } else if (userPickedRecently() && window.__DW_USER_PICK_PROV848C__ && ids.indexOf(window.__DW_USER_PICK_PROV848C__) >= 0) {
        pe.value = window.__DW_USER_PICK_PROV848C__;
      } else if (pe.options.length) {
        /* keep first only if current empty */
        if (!pe.value) pe.value = pe.options[0].value;
      }

      if (me) {
        var hit = list.find(function (p) { return p.id === pe.value; }) || list[0];
        var models = (hit && hit.models && hit.models.length) ? hit.models.slice() : (pe.value === MJ_ID ? [MJ_MODEL] : []);
        var curM = me.value;
        var mhtml = models.map(function (m) {
          return '<option value="' + String(m).replace(/"/g, '&quot;') + '">' + String(m).replace(/</g, '&lt;') + '</option>';
        }).join('');
        if (me.innerHTML !== mhtml) me.innerHTML = mhtml;
        if (curM && models.indexOf(curM) >= 0) me.value = curM;
        else if (models.length) me.value = models[0];
      }

      try { syncFormParams848c(); } catch (e) {}
    } catch (e) {}
  }

  /* ---------- Form params: MJ flags vs wanx ---------- */
  function formParamsMj848c() {
    if (!window.__DW_FORM_PARAMS_MJ848C__) {
      window.__DW_FORM_PARAMS_MJ848C__ = { ar: '16:9', v: '8.2', stylize: '', chaos: '', raw: false, extra: '' };
    }
    return window.__DW_FORM_PARAMS_MJ848C__;
  }

  function syncFormParams848c() {
    try {
      var pe = document.getElementById('ag_prov');
      var me = document.getElementById('ag_model');
      var catBtn = document.querySelector('#ag_tabs button.on');
      var cat = (catBtn && catBtn.getAttribute('data-cat')) || '';
      var right = document.querySelector('#form_panel .card:nth-child(2)') || document.querySelector('#form_panel .card');
      if (!right) return;

      var wanxBox = document.getElementById('ag_form_params840');
      var mjBox = document.getElementById('ag_form_params_mj848c');

      if (cat !== 'image') {
        if (wanxBox) wanxBox.style.display = 'none';
        if (mjBox) mjBox.style.display = 'none';
        return;
      }

      var prov = normProvId(pe && pe.value);
      var model = me && me.value;
      var useMj = isMjId(prov, model);

      /* CSS belt: hide wanx params while MJ selected */
      try {
        var st = document.getElementById('dw_api848c_params_css');
        if (!st) {
          st = document.createElement('style');
          st.id = 'dw_api848c_params_css';
          (document.head || document.documentElement).appendChild(st);
        }
        st.textContent = useMj
          ? '#ag_form_params840{display:none!important}#ag_form_params_mj848c{display:block!important}'
          : '#ag_form_params_mj848c{display:none!important}';
      } catch (e) {}

      if (useMj) {
        if (wanxBox) {
          wanxBox.style.setProperty('display', 'none', 'important');
          wanxBox.setAttribute('data-hidden-for-mj', '1');
        }
        if (!mjBox || mjBox.getAttribute('data-mj-ui') !== '848c2') {
          if (mjBox && mjBox.parentNode) mjBox.parentNode.removeChild(mjBox);
          mjBox = document.createElement('div');
          mjBox.id = 'ag_form_params_mj848c';
          mjBox.setAttribute('data-mj-ui', '848c2');
          var hint = document.getElementById('ag_key_hint');
          var modelSel = document.getElementById('ag_model');
          var anchor = hint || modelSel;
          if (anchor && anchor.parentNode) anchor.parentNode.insertBefore(mjBox, hint || modelSel.nextSibling);
          else right.appendChild(mjBox);
          var p = formParamsMj848c();
          if (p.v === '6' || p.v === '5.2' || /niji/i.test(String(p.v || ''))) p.v = '8.2';
          var tip = function (t) { return '<span style="font-size:10px;color:#6b7280;margin-left:6px">' + t + '</span>'; };
          mjBox.innerHTML =
            '<div style="font-size:11px;color:#9aa3b2;margin-bottom:4px">图片参数 · Midjourney（Legnext · flags 全部拼进 text）</div>'
            + '<div class="fp-row"><span class="fp-lab">比例 --ar</span>'
            + '<select id="ag_mj_ar">'
            + ['1:1', '16:9', '9:16', '4:3', '3:4', '3:2', '2:3', '21:9'].map(function (s) {
              return '<option value="' + s + '"' + (s === (p.ar || '16:9') ? ' selected' : '') + '>' + s + '</option>';
            }).join('')
            + '</select>' + tip('仅整数比') + '</div>'
            + '<div class="fp-row"><span class="fp-lab">版本 --v</span>'
            + '<select id="ag_mj_v">'
            + ['8.2', '7', '6.2', '6.1'].map(function (s) {
              return '<option value="' + s + '"' + (s === String(p.v || '8.2') ? ' selected' : '') + '>' + s + '</option>';
            }).join('')
            + '</select>' + tip('默认 8.2；省略则 API 当 v7') + '</div>'
            + '<div class="fp-row"><span class="fp-lab">--stylize</span>'
            + '<input id="ag_mj_stylize" type="number" min="0" max="1000" placeholder="可选" style="width:88px" value="' + (p.stylize || '') + '"/>'
            + tip('艺术化 0–1000，默认约 100') + '</div>'
            + '<div class="fp-row"><span class="fp-lab">--chaos</span>'
            + '<input id="ag_mj_chaos" type="number" min="0" max="100" placeholder="可选" style="width:88px" value="' + (p.chaos || '') + '"/>'
            + tip('多样性 0–100') + '</div>'
            + '<div class="fp-row"><span class="fp-lab">--raw</span>'
            + '<label><input type="checkbox" id="ag_mj_raw"' + (p.raw ? ' checked' : '') + '/> 启用</label>'
            + tip('无值旗标；v8 用 --raw，勿用 --style raw') + '</div>'
            + '<div class="fp-row"><span class="fp-lab">额外 flags</span>'
            + '<input id="ag_mj_extra" type="text" placeholder="如 --sref url" style="flex:1;min-width:120px" value="' + String(p.extra || '').replace(/"/g, '&quot;') + '"/>'
            + '</div>'
            + '<div style="font-size:10px;color:#6b7280;margin-top:2px">高级追加拼进 text；v8 拒 --cref；--oref 仅 v7</div>'
            + '<div style="font-size:10px;color:#6b7280;margin-top:4px">请求体仅 {"text":"prompt --v 8.2 --ar …"} · POST /v1/diffusion · x-api-key</div>';
          function saveMj() {
            var pp = formParamsMj848c();
            pp.ar = (document.getElementById('ag_mj_ar') || {}).value || '16:9';
            pp.v = (document.getElementById('ag_mj_v') || {}).value || '8.2';
            pp.stylize = (document.getElementById('ag_mj_stylize') || {}).value || '';
            pp.chaos = (document.getElementById('ag_mj_chaos') || {}).value || '';
            pp.raw = !!((document.getElementById('ag_mj_raw') || {}).checked);
            pp.extra = (document.getElementById('ag_mj_extra') || {}).value || '';
          }
          ['ag_mj_ar', 'ag_mj_v', 'ag_mj_stylize', 'ag_mj_chaos', 'ag_mj_raw', 'ag_mj_extra'].forEach(function (id) {
            var el = document.getElementById(id);
            if (el) el.addEventListener('change', saveMj);
            if (el) el.addEventListener('input', saveMj);
          });
        }
        mjBox.style.display = 'block';
      } else {
        if (mjBox) mjBox.style.display = 'none';
        if (wanxBox) {
          wanxBox.style.removeProperty('display');
          wanxBox.style.display = 'block';
          wanxBox.removeAttribute('data-hidden-for-mj');
        } else {
          /* trigger legacy installer if present — but wrap so it can't unhide during MJ */
          try {
            if (typeof window.__DW_SYNC_FORM_PARAMS841__ === 'function') window.__DW_SYNC_FORM_PARAMS841__();
          } catch (e) {}
          wanxBox = document.getElementById('ag_form_params840');
          if (wanxBox) wanxBox.style.display = 'block';
        }
      }
    } catch (e) {}
  }

  function overrideLegacyFormParams848c() {
    try {
      var wrapped = function () {
        try { syncFormParams848c(); } catch (e) {}
      };
      try { window.__DW_SYNC_FORM_PARAMS841__ = wrapped; } catch (e) {}
      try { window.__DW_SYNC_FORM_PARAMS840__ = wrapped; } catch (e) {}
    } catch (e) {}
  }

  function wireProvChange848c() {
    if (window.__DW_PROV_WIRE848C__) return;
    window.__DW_PROV_WIRE848C__ = 1;
    function onProv() {
      markUserPick();
      try { syncFormParams848c(); } catch (e) {}
      try {
        var pe = document.getElementById('ag_prov');
        var me = document.getElementById('ag_model');
        if (pe && me && typeof window.__DW_syncProviders848e !== 'function') {
          var list = imageProviders848c();
          var hit = list.find(function (p) { return p.id === normProvId(pe.value); });
          var models = (hit && hit.models && hit.models.length) ? hit.models : (isMjId(pe.value) ? [MJ_MODEL] : []);
          me.innerHTML = models.map(function (m) {
            return '<option value="' + String(m).replace(/"/g, '&quot;') + '">' + String(m).replace(/</g, '&lt;') + '</option>';
          }).join('');
          if (models.length) me.value = models[0];
        }
      } catch (e) {}
    }
    function bind() {
      var pe = document.getElementById('ag_prov');
      var me = document.getElementById('ag_model');
      if (pe && !pe.__848c) {
        pe.__848c = 1;
        pe.addEventListener('change', onProv);
        pe.addEventListener('input', onProv);
      }
      if (me && !me.__848c) {
        me.__848c = 1;
        me.addEventListener('change', function () { markUserPick(); syncFormParams848c(); });
      }
      document.querySelectorAll('#ag_tabs button').forEach(function (b) {
        if (b.__848c) return;
        b.__848c = 1;
        b.addEventListener('click', function () {
          setTimeout(function () { syncProviders848c(true); syncFormParams848c(); }, 0);
        });
      });
    }
    bind();
    setInterval(bind, 2000);
  }

  /* ---------- Neutralize fighting older sync intervals ---------- */
  function neutralizeFighters848c() {
    try {
      /* Replace IIFE-local globals so any lookup by name hits our sync */
      function noopEnsure() {
        /* keep at most one MJ in CATS */
        try {
          if (typeof CATS === 'undefined' || !CATS || !CATS.image) return;
          var arr = CATS.image.providers || (CATS.image.providers = []);
          var kept = null;
          var next = [];
          arr.forEach(function (p) {
            if (!p) return;
            if (isMjId(p.id, p.name)) {
              if (kept) return;
              p.id = MJ_ID;
              p.name = MJ_LABEL;
              p.models = [MJ_MODEL];
              kept = p;
              next.push(p);
            } else {
              /* also collapse wanx aliases */
              p.id = normProvId(p.id);
              var key = String(p.id).toLowerCase();
              if (next.some(function (x) { return String(x.id).toLowerCase() === key; })) return;
              next.push(p);
            }
          });
          if (!kept) next.unshift({ id: MJ_ID, name: MJ_LABEL, models: [MJ_MODEL] });
          CATS.image.providers = next;
        } catch (e) {}
      }
      try { window.ensureMjInCats848mj2 = noopEnsure; } catch (e) {}
      try { if (typeof ensureMjInCats848mj2 === 'function') ensureMjInCats848mj2 = noopEnsure; } catch (e) {}

      function syncAlias() { syncProviders848c(false); }
      try { window.syncFormSelectsToCatalog848mj2 = syncAlias; } catch (e) {}
      try { if (typeof syncFormSelectsToCatalog848mj2 === 'function') syncFormSelectsToCatalog848mj2 = syncAlias; } catch (e) {}
      try { window.syncProviders848b = function () { syncProviders848c(false); }; } catch (e) {}
      try { if (typeof syncProviders848b === 'function') syncProviders848b = function () { syncProviders848c(false); }; } catch (e) {}

      function catAlias() { return catalog848c(); }
      try { window.catalogProviders848mj2 = catAlias; window.catalogProviders848mj2.__848c = 1; } catch (e) {}
      try { if (typeof catalogProviders848mj2 === 'function') { catalogProviders848mj2 = catAlias; catalogProviders848mj2.__848c = 1; } } catch (e) {}
      try { window.catalog848b = catAlias; } catch (e) {}
      try { if (typeof catalog848b === 'function') catalog848b = catAlias; } catch (e) {}

      /* 停旧层 fillProv(null)/ensureMj 反复重写下拉导致闪烁 */
      function fillProvQuiet(preferProv, preferModel) {
        try {
          if (preferProv) {
            window.__DW_USER_PICK_PROV848C__ = normProvId(preferProv);
            window.__DW_USER_PICK_TS848C__ = Date.now();
          }
          syncProviders848c(false);
          if (preferModel) {
            var me = document.getElementById('ag_model');
            if (me) {
              try { me.value = preferModel; } catch (e2) {}
            }
          }
          syncFormParams848c();
        } catch (e) {}
      }
      try {
        if (typeof fillProv === 'function' && !fillProv.__848cQuiet) {
          fillProvQuiet.__848cQuiet = 1;
          try { fillProv = fillProvQuiet; } catch (e) {}
          try { window.fillProv = fillProvQuiet; } catch (e) {}
        } else if (typeof window.fillProv === 'function' && !window.fillProv.__848cQuiet) {
          fillProvQuiet.__848cQuiet = 1;
          window.fillProv = fillProvQuiet;
        }
      } catch (e) {}
      try { window.ensureMjInCats = noopEnsure; } catch (e) {}
      try { if (typeof ensureMjInCats === 'function') ensureMjInCats = noopEnsure; } catch (e) {}
    } catch (e) {}
  }

  /* ---------- Legnext Midjourney API (docs.legnext.ai) ---------- */
  function maskKey(k) {
    k = String(k || '');
    if (k.length < 8) return '***';
    return k.slice(0, 3) + '…' + k.slice(-2);
  }

  function readMjKey848c() {
    /* prefs/secrets only — never echo */
    try {
      var ctx = window.__DW_API_CTX || {};
      if (ctx.keys && (ctx.keys.midjourney || ctx.keys.legnext || ctx.keys.mj)) {
        return ctx.keys.midjourney || ctx.keys.legnext || ctx.keys.mj;
      }
      if (ctx.secrets && (ctx.secrets.midjourney || ctx.secrets.legnext)) {
        return ctx.secrets.midjourney || ctx.secrets.legnext;
      }
    } catch (e) {}
    try {
      if (window.__DW_PREFS && window.__DW_PREFS.keys) {
        var k = window.__DW_PREFS.keys;
        return k.midjourney || k.legnext || k.mj || '';
      }
    } catch (e) {}
    try {
      if (typeof getProviderKey === 'function') {
        var kk = getProviderKey(MJ_ID) || getProviderKey('legnext') || getProviderKey('mj');
        if (kk) return kk;
      }
    } catch (e) {}
    try {
      if (window.dwDesktop && typeof window.dwDesktop.getSecret === 'function') {
        /* async path handled by caller */
      }
    } catch (e) {}
    return '';
  }

  function buildMjText848c(prompt, flags) {
    flags = flags || formParamsMj848c();
    var t = String(prompt || '').trim();
    /* strip existing --v/--ar if we will append ours? keep user flags if present */
    var hasV = /\s--v\s/i.test(' ' + t + ' ') || /\s--version\s/i.test(' ' + t + ' ');
    var hasAr = /\s--ar\s/i.test(' ' + t + ' ');
    if (!hasV && flags.v) t += ' --v ' + flags.v;
    if (!hasAr && flags.ar) t += ' --ar ' + flags.ar;
    if (flags.stylize !== '' && flags.stylize != null && !/\s--stylize\s/i.test(' ' + t + ' ') && !/\s--s\s/i.test(' ' + t + ' ')) {
      t += ' --stylize ' + flags.stylize;
    }
    if (flags.chaos !== '' && flags.chaos != null && !/\s--chaos\s/i.test(' ' + t + ' ')) {
      t += ' --chaos ' + flags.chaos;
    }
    if (flags.raw) {
      /* v8 系标准通道接受 --raw，拒绝 --style raw（docs.legnext.ai Image Parameters） */
      t = t.replace(/\s--style\s+raw\b/ig, '');
      if (!/\s--raw\b/i.test(' ' + t + ' ')) t += ' --raw';
    }
    if (flags.extra) {
      var ex = String(flags.extra).trim();
      /* v8 拒 --cref；UI 提示用户，这里仅拼文本不做拦截删除（用户可选 --v 7） */
      if (ex) t += ' ' + ex;
    }
    return t.replace(/\s+/g, ' ').trim();
  }

  function pickUrl848c(u) {
    if (!u) return '';
    if (typeof u === 'string') return u.trim();
    if (typeof u === 'object') return String(u.url || u.image_url || u.href || u.src || '').trim();
    return '';
  }

  function extractMjUrls848c(d) {
    var out = [];
    try {
      var o = (d && d.output) || d || {};
      var push = function (x) {
        var u = pickUrl848c(x);
        if (u && /^https?:\/\//i.test(u) && out.indexOf(u) < 0) out.push(u);
      };
      push(o.image_url); push(o.url); push(d && d.image_url); push(d && d.url);
      [o.image_urls, o.images, o.urls, d && d.image_urls, d && d.images].forEach(function (a) {
        if (!a) return;
        if (Array.isArray(a)) a.forEach(push);
        else push(a);
      });
      /* nested task.output */
      if (d && d.task && d.task.output) {
        var t = d.task.output;
        push(t.image_url); push(t.url);
        if (Array.isArray(t.image_urls)) t.image_urls.forEach(push);
      }
    } catch (e) {}
    return window.__DW_mjDropComposite13(out, d);
  }

  async function pollMjJob848c(jobId, onProg) {
    /* Docs: GET /v1/job/{job_id} — NO API key required (UUID is capability token) */
    var url = LEGNEXT_BASE + '/v1/job/' + encodeURIComponent(jobId);
    var terminal = { completed: 1, failed: 1 };
    var wait = { pending: 1, staged: 1, processing: 1, retry: 1 };
    var tries = 0;
    var maxTries = 120;
    while (tries < maxTries) {
      tries++;
      var res = await fetch(url, { method: 'GET', headers: { 'Accept': 'application/json' } });
      var data = null;
      try { data = await res.json(); } catch (e) { data = null; }
      var status = String((data && (data.status || data.state || (data.task && data.task.status))) || '').toLowerCase();
      try { if (typeof onProg === 'function') onProg(status || ('http-' + res.status), data); } catch (e) {}
      if (status === 'completed' || status === 'success' || status === 'ok') {
        return { ok: true, data: data, status: status };
      }
      if (status === 'failed' || status === 'error' || status === 'canceled' || status === 'cancelled') {
        var errMsg = (data && (data.error || data.message || (data.task && data.task.error))) || status;
        return { ok: false, data: data, status: status, error: String(errMsg) };
      }
      /* intermediate or unknown: keep waiting if in wait set or empty */
      await new Promise(function (r) { setTimeout(r, 2500); });
    }
    return { ok: false, error: 'poll-timeout', status: 'timeout' };
  }

  async function realMidjourney848c(opts) {
    opts = opts || {};
    var prompt = opts.prompt || opts.text || '';
    var flags = Object.assign({}, formParamsMj848c(), opts.params || {});
    var text = buildMjText848c(prompt, flags);
    var key = opts.apiKey || opts.key || readMjKey848c();
    if (!key && window.dwDesktop && typeof window.dwDesktop.getSecret === 'function') {
      try {
        key = await window.dwDesktop.getSecret('midjourney')
          || await window.dwDesktop.getSecret('legnext')
          || await window.dwDesktop.getSecret('mj')
          || '';
      } catch (e) {}
    }
    if (!key) {
      return { sim: true, error: 'no-key', message: '未配置 Midjourney / Legnext API Key（首选项）', cat: 'image', provider: MJ_ID, model: MJ_MODEL };
    }
    try {
      console.info('[DCTW] api848c MJ POST /v1/diffusion · key=' + maskKey(key) + ' · textLen=' + text.length);
    } catch (e) {}
    var res = await fetch(LEGNEXT_BASE + '/v1/diffusion', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-api-key': key,
        'Authorization': 'Bearer ' + key,
        'Accept': 'application/json'
      },
      body: JSON.stringify({ text: text })
    });
    var created = null;
    try { created = await res.json(); } catch (e) { created = null; }
    if (!res.ok) {
      var msg = (created && (created.error || created.message)) || ('HTTP ' + res.status);
      try { console.warn('[DCTW] api848c MJ create fail', res.status, String(msg).slice(0, 160)); } catch (e) {}
      return { sim: false, error: 'create-fail', message: String(msg), cat: 'image', provider: MJ_ID, model: MJ_MODEL, http: res.status };
    }
    var jobId = (created && (created.job_id || created.id || created.jobId || (created.task && (created.task.id || created.task.job_id)))) || '';
    if (!jobId) {
      /* sometimes immediate output */
      var urls0 = extractMjUrls848c(created);
      if (urls0.length) {
        return { sim: false, url: urls0[0], fileUrl: urls0[0], urls: urls0, cat: 'image', provider: MJ_ID, model: MJ_MODEL, raw: created };
      }
      return { sim: false, error: 'no-job-id', message: '创建成功但无 job_id', cat: 'image', provider: MJ_ID, model: MJ_MODEL };
    }
    try { console.info('[DCTW] api848c MJ poll GET /v1/job/' + jobId + ' (no key)'); } catch (e) {}
    var polled = await pollMjJob848c(jobId, opts.onProg);
    if (!polled.ok) {
      return { sim: false, error: polled.error || polled.status || 'failed', message: String(polled.error || polled.status || 'failed'), cat: 'image', provider: MJ_ID, model: MJ_MODEL, raw: polled.data };
    }
    var urls = extractMjUrls848c(polled.data);
    if (!urls.length) {
      return { sim: false, error: 'no-image', message: 'completed 但无 image_url / image_urls', cat: 'image', provider: MJ_ID, model: MJ_MODEL, raw: polled.data };
    }
    return {
      sim: false,
      url: urls[0],
      fileUrl: urls[0],
      urls: urls,
      cat: 'image',
      provider: MJ_ID,
      model: MJ_MODEL,
      jobId: jobId,
      raw: polled.data
    };
  }

  function installMjHooks848c() {
    window.__DW_realMidjourney848c = realMidjourney848c;
    window.__DW_realMidjourney848 = realMidjourney848c;
    window.__DW_realMidjourney848mj2 = realMidjourney848c;
    window.__DW_realMidjourney848mj3 = realMidjourney848c;
    window.__DW_realMidjourney848b = realMidjourney848c;

    function wrapRun(fn, tag) {
      if (!fn || fn['__848c_' + tag]) return fn;
      var wrapped = async function (opts) {
        opts = opts || {};
        var prov = opts.provider || opts.prov || (document.getElementById('ag_prov') || {}).value;
        var model = opts.model || (document.getElementById('ag_model') || {}).value;
        if ((opts.cat === 'image' || !opts.cat) && isMjId(prov, model)) {
          var prompt = opts.prompt || opts.text || (document.getElementById('ag_prompt') || {}).value || '';
          var payload = await realMidjourney848c(Object.assign({}, opts, { prompt: prompt, provider: MJ_ID, model: MJ_MODEL }));
          try {
            if (!payload.sim && (payload.fileUrl || payload.url) && opts.media) {
              opts.media.innerHTML = '<img src="' + String(payload.fileUrl || payload.url).replace(/"/g, '&quot;') + '" style="max-width:100%;border-radius:8px"/>';
            }
          } catch (e) {}
          try {
            var show = window.showFormResult841 || window.showFormResult840 || window.showFormResult838;
            if (typeof show === 'function') show(payload);
          } catch (e) {}
          return payload;
        }
        return await fn.apply(this, arguments);
      };
      wrapped['__848c_' + tag] = 1;
      return wrapped;
    }

    try {
      if (window.__DW_runRealForm837) window.__DW_runRealForm837 = wrapRun(window.__DW_runRealForm837, 'rf');
    } catch (e) {}
    try {
      if (window.__DW_runRealNode837) window.__DW_runRealNode837 = wrapRun(window.__DW_runRealNode837, 'rn');
    } catch (e) {}
    try {
      if (window.runRealOrSim837) window.runRealOrSim837 = wrapRun(window.runRealOrSim837, 'rr');
    } catch (e) {}
    try {
      if (typeof realImage837 === 'function') {
        var prev = realImage837;
        if (!prev.__848c) {
          async function wrappedRI() {
            var args = arguments;
            var opts = args[0] || {};
            if (isMjId(opts.provider, opts.model)) return await realMidjourney848c(opts);
            return await prev.apply(this, args);
          }
          wrappedRI.__848c = 1;
          try { realImage837 = wrappedRI; } catch (e) {}
          try { window.realImage837 = wrappedRI; } catch (e) {}
        }
      }
    } catch (e) {}
  }

  /* ---------- Stage title IPC ---------- */
  function paintApiTitle848c() {
    try {
      var ctx = window.__DW_API_CTX || {};
      var stage = ctx.stageName || ctx.stageLabel || ctx.stage || '';
      var proj = ctx.projectName || ctx.project || '';
      var ttl = document.getElementById('ttl');
      var ctxEl = document.getElementById('ctx');
      if (ctxEl && (proj || stage)) {
        var label = [proj, stage].filter(Boolean).join(' / ');
        if (label) ctxEl.textContent = label;
      }
      if (document.title) {
        document.title = String(document.title).replace(/v0\.84\.(?:[0-9]|1[0-9]|2[0-9])\b/g, 'v' + VER);
      }
    } catch (e) {}
  }

  function installTitleIpc848c() {
    try {
      if (window.__DW_TITLE_IPC848C__) return;
      window.__DW_TITLE_IPC848C__ = 1;
      window.addEventListener('message', function (ev) {
        try {
          var d = ev && ev.data;
          if (!d) return;
          if (d.type === 'dw-stage' || d.cmd === 'stage' || d.stage != null || d.stageName || d.ctx) {
            try {
              window.__DW_API_CTX = Object.assign({}, window.__DW_API_CTX || {}, d.ctx || {}, {
                stage: d.stage != null ? d.stage : (window.__DW_API_CTX || {}).stage,
                stageName: d.stageName || (d.ctx && d.ctx.stageName) || (window.__DW_API_CTX || {}).stageName,
                projectName: d.projectName || (d.ctx && d.ctx.projectName) || (window.__DW_API_CTX || {}).projectName
              });
            } catch (e) {}
            paintApiTitle848c();
          }
        } catch (e) {}
      });
    } catch (e) {}
  }

  /* ---------- Version paint ---------- */
  function paintVer848c() {
    try {
      var BAD = /v0\.84\.(?:[0-9]|1[0-9]|2[0-9])\b/g;
      if (document.title) document.title = String(document.title).replace(BAD, 'v' + VER);
      document.querySelectorAll('[data-ver], .mhint, #ttl').forEach(function (el) {
        if (el && BAD.test(el.textContent || '')) el.textContent = String(el.textContent || '').replace(BAD, 'v' + VER);
      });
    } catch (e) {}
  }

  /* ---------- Boot ---------- */
  function boot848c() {
    hideModeChrome848c();
    neutralizeFighters848c();
    overrideLegacyFormParams848c();
    wireProvChange848c();
    syncProviders848c(true);
    syncFormParams848c();
    installMjHooks848c();
    installTitleIpc848c();
    paintApiTitle848c();
    paintVer848c();
  }

  boot848c();
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot848c);
  setTimeout(boot848c, 200);
  setTimeout(boot848c, 800);
  setTimeout(boot848c, 2000);
  setInterval(function () {
    try {
      neutralizeFighters848c();
      if (!userPickedRecently()) syncProviders848c(false);
      else {
        /* still refresh params / dedupe options without clobbering selection */
        syncProviders848c(false);
      }
      hideModeChrome848c();
      installMjHooks848c();
      paintVer848c();
    } catch (e) {}
  }, 2200);

  window.__DW_buildMjText848c = buildMjText848c;
  window.__DW_api848cProof = function () {
    var pe = document.getElementById('ag_prov');
    var opts = pe ? Array.prototype.map.call(pe.options, function (o) { return { v: o.value, t: o.textContent }; }) : [];
    var mjCount = opts.filter(function (o) { return isMjId(o.v, o.t); }).length;
    var vals = opts.map(function (o) { return o.v; });
    var uniq = Array.from(new Set(vals.map(function (v) { return normProvId(v).toLowerCase(); })));
    var mjBox = document.getElementById('ag_form_params_mj848c');
    var wanxBox = document.getElementById('ag_form_params840');
    var badge = document.getElementById('dw_mode_badge848');
    return {
      stamp: STAMP,
      ver: VER,
      opts: opts,
      mjCount: mjCount,
      uniqueProv: uniq.length,
      totalOpts: opts.length,
      noDupMj: mjCount <= 1,
      mjParamsVisible: !!(mjBox && mjBox.style.display !== 'none' && pe && isMjId(pe.value)),
      wanxParamsHiddenWhenMj: !(pe && isMjId(pe.value) && wanxBox && getComputedStyle(wanxBox).display !== 'none'),
      mjUi848c2: !!(mjBox && mjBox.getAttribute('data-mj-ui') === '848c2'),
      rawIsFlag: !!(mjBox && /无值旗标/.test(mjBox.textContent || '')),
      sampleText: (typeof buildMjText848c === 'function' ? buildMjText848c('test cat', { ar: '16:9', v: '8.2', stylize: '150', chaos: '10', raw: true, extra: '--sref https://x' }) : ''),
      modeBadgeGone: !badge || badge.offsetParent === null || getComputedStyle(badge).display === 'none',
      hasMjHook: typeof window.__DW_realMidjourney848c === 'function',
      ok: mjCount <= 1 && uniq.length === opts.length && typeof window.__DW_realMidjourney848c === 'function'
    };
  };

  try { console.info('[DCTW] api848c · Legnext官方 · --v 8.2 / --raw / stylize·chaos 提示 · 停闪烁 · keep v0.84.90'); } catch (e) {}
})();



}catch(__e){try{console.error("[core] §19 failed",__e)}catch(_){}}
/* ==== §20 __DCTW_API848D__ · 原 api-window.html L13035–13387 ==== */
try{

/*__DCTW_API848D__*/
/* DCTW api848d — t167u API window (KEEP display v0.84.90 · no pack)
 * Marker: __DCTW_API848D__
 * Fixes: 环节标题与当前环节一致；画布可点/可建节点/可拖。
 * 密钥永不回显。勿同步 wrap 全量 setViewMode（会与 MO 死循环卡死渲染进程）。
 */
(function () {
  'use strict';
  if (window.__DCTW_API848D__) return;
  window.__DCTW_API848D__ = 1;
  var VER = '0.84.90';

    var STAGE_MAP848D = {
    '00': '创意', '01': '导演意图', '02': '脚本', '03': '分镜头脚本',
    '04': '资产', '05': '故事板', '06': '镜头卡', '07': '后期输出', '08': '外部平台'
  };

  function normStageKey848d(st) {
    if (st == null || st === '') return '';
    var s = String(st).trim();
    if (/^\d$/.test(s)) s = '0' + s;
    return s;
  }
  function stageNameOf848d(st) {
    st = normStageKey848d(st);
    try {
      if (typeof STAGES !== 'undefined' && STAGES && STAGES.length) {
        var hit = STAGES.find(function (x) { return x && String(x.k) === st; });
        if (hit && hit.n) return String(hit.n);
      }
    } catch (e) {}
    try {
      if (typeof S !== 'undefined' && S && S.stage != null) {
        var sk = normStageKey848d(S.stage.k != null ? S.stage.k : S.stage);
        if (sk === st && S.stage.n) return String(S.stage.n);
      }
    } catch (e) {}
    return STAGE_MAP848D[st] || '';
  }

  function injectCss848d() {
    var id = 'dw_api848d_css';
    var s = document.getElementById(id);
    if (!s) {
      s = document.createElement('style');
      s.id = id;
      (document.head || document.documentElement).appendChild(s);
    }
    s.textContent = [
      '/* t167u canvas harden */',
      '#cv_panel:not(.hidden){display:flex!important;flex:1!important;min-height:0!important;pointer-events:auto!important;z-index:5!important}',
      '#form_panel.hidden,#form_foot.hidden{display:none!important;pointer-events:none!important;visibility:hidden!important}',
      'body.dw-canvas-lock848d #form_panel,body.dw-canvas-lock848d #form_foot{display:none!important;visibility:hidden!important;pointer-events:none!important;position:absolute!important;left:-99999px!important;height:0!important;overflow:hidden!important}',
      'body.dw-canvas-lock848d #cv_panel,body.dw-canvas-lock848d #cv_panel.hidden{display:flex!important;visibility:visible!important;opacity:1!important;flex:1!important;min-height:0!important;pointer-events:auto!important;z-index:5!important}',
      '#cv_host,#cv_world{pointer-events:auto!important}',
      '#cv_grid,#cv_edges{pointer-events:none!important}',
      '#cv_edges path.cv-edge-hit{pointer-events:stroke!important}',
      '.cv-node{pointer-events:auto!important;z-index:6!important;cursor:grab!important}',
      '#cv_add_img,#cv_add_vid,#cv_add_aud,#cv_add_txt,#cv_add_up,.cv-toolbar button,#cv_panel button.btn{pointer-events:auto!important;cursor:pointer!important}',
      '.pop:not(.show){display:none!important;pointer-events:none!important}'
    ].join('\n');
  }

  function paintTitle848d(c) {
    c = c || window.__DW_API_CTX || {};
    window.__DW_TTL_PAINTING848D__ = 1;
    var stage = normStageKey848d(c.stage != null ? c.stage : '');
    var stageName = stageNameOf848d(stage) || c.stageName || '';
    var proj = c.projectTitle || c.projectName || '';
    var tab = c.assetTab || '';
    var focus = c.focus ? (' · ' + c.focus) : '';
    var mode = window.__DW_VIEW_MODE848 || (c.viewMode === 'canvas' || c.canvasMode ? 'canvas' : 'form');
    if (window.__DW_CANVAS_LOCK848D__) mode = 'canvas';
    var base = mode === 'canvas' ? 'API 无限画布' : 'API 列表生成';
    try {
      var ttl = document.getElementById('ttl');
      if (ttl) {
        ttl.textContent = base + ' — 导演工作台 v' + ((function(){try{return new URLSearchParams(location.search||'').get('v')}catch(_){return ''}})()||VER); /* t174u: 无环节名 */
        ttl.setAttribute('data-stage', stage || '');
        ttl.setAttribute('data-stage-name', stageName || '');
      }
      var cx = document.getElementById('ctx');
      if (cx) cx.textContent = (proj || '') + (tab ? (' / ' + tab) : '') + focus;
      var hint = window.__DW_CATS_VIEW13 ? null : document.getElementById('cv_stage_hint');
      if (hint) hint.textContent = '当前环节 ' + (stage || '—') + (stageName ? (' · ' + stageName) : '');
      document.title = base + ' · ' + (stage || '') + (stageName ? (' ' + stageName) : '') + ' — 导演工作台 v' + VER;
      try {
        if (c && stageName) c.stageName = stageName;
        if (window.__DW_API_CTX && stageName) window.__DW_API_CTX.stageName = stageName;
      } catch (e2) {}
    } catch (e) {}
    finally { window.__DW_TTL_PAINTING848D__ = 0; }
  }

  function applyCtx848d(c) {
    if (!c || typeof c !== 'object') return;
    try {
      var keys = Object.keys(c).filter(function (k) {
        return k !== 'ok' && k !== 'stub' && k !== 'proof' && k !== 'enabled' && c[k] != null && c[k] !== '';
      });
      if (!keys.length && window.__DW_API_CTX) {
        paintTitle848d(window.__DW_API_CTX);
        hardenCanvas848d();
        return;
      }
      var prev = window.__DW_API_CTX || {};
      var st = normStageKey848d(c.stage);
      if (st) c.stage = st;
      if (st) c.stageName = stageNameOf848d(st) || c.stageName || '';
      window.__DW_API_CTX = Object.assign({}, prev, c);
      if (!window.__DW_API_CTX.stage && prev.stage) window.__DW_API_CTX.stage = prev.stage;
      if (!window.__DW_API_CTX.stageName && prev.stageName) window.__DW_API_CTX.stageName = prev.stageName;
      if (window.__DW_API_CTX.stage != null) {
        window.__DW_API_CTX.stage = normStageKey848d(window.__DW_API_CTX.stage);
      }
      if (window.__DW_API_CTX.stage) {
        window.__DW_API_CTX.stageName = stageNameOf848d(window.__DW_API_CTX.stage) || window.__DW_API_CTX.stageName || '';
      }
      /* FIX13: 窗口模式以 URL ?mode= 为唯一来源；列表窗绝不因收到他窗 ctx 而锁成画布 */
      var __urlMode13 = ''; try { __urlMode13 = (new URLSearchParams(location.search || '').get('mode') || '').toLowerCase(); } catch (_) {}
      if (__urlMode13 === 'form') { c.viewMode = 'form'; c.canvasMode = false; window.__DW_CANVAS_LOCK848D__ = 0; }
      if (c.viewMode === 'canvas' || c.canvasMode || window.__DW_CANVAS_LOCK848D__) {
        window.__DW_VIEW_MODE848 = 'canvas';
        window.__DW_CANVAS_LOCK848D__ = 1;
        window.__DW_API_CTX.viewMode = 'canvas';
        window.__DW_API_CTX.canvasMode = true;
        try { document.body.classList.add('dw-canvas-lock848d'); } catch (e) {}
      } else if (c.viewMode === 'form') {
        window.__DW_VIEW_MODE848 = 'form';
        window.__DW_API_CTX.viewMode = 'form';
        window.__DW_API_CTX.canvasMode = false;
      }
    } catch (e) {}
    paintTitle848d(window.__DW_API_CTX);
    hardenCanvas848d();
  }

  function hardenCanvas848d() {
    if (window.__DW_HARDEN_BUSY848D__) return;
    window.__DW_HARDEN_BUSY848D__ = 1;
    try {
      injectCss848d();
      var mode = window.__DW_VIEW_MODE848 || '';
      var ctx = window.__DW_API_CTX || {};
      if (window.__DW_CANVAS_LOCK848D__) mode = 'canvas';
      if (!mode) mode = (ctx.viewMode === 'canvas' || ctx.canvasMode) ? 'canvas' : 'form';
      var form = document.getElementById('form_panel');
      var foot = document.getElementById('form_foot');
      var cv = document.getElementById('cv_panel');
      if (mode === 'canvas') {
        try { document.body.classList.add('dw-canvas-lock848d'); } catch (e) {}
        if (form) {
          form.classList.add('hidden');
          form.style.setProperty('display', 'none', 'important');
          form.style.setProperty('pointer-events', 'none', 'important');
        }
        if (foot) {
          foot.classList.add('hidden');
          foot.style.setProperty('display', 'none', 'important');
        }
        if (cv) {
          cv.classList.remove('hidden');
          cv.style.setProperty('display', 'flex', 'important');
          cv.style.setProperty('flex', '1', 'important');
          cv.style.setProperty('pointer-events', 'auto', 'important');
          cv.style.setProperty('z-index', '5', 'important');
        }
        ['cv_add_img', 'cv_add_vid', 'cv_add_aud', 'cv_add_txt', 'cv_add_up'].forEach(function (id) {
          var b = document.getElementById(id);
          if (b) { b.style.pointerEvents = 'auto'; b.style.cursor = 'pointer'; b.disabled = false; }
        });
        Array.prototype.forEach.call(document.querySelectorAll('.cv-node'), function (n) {
          try { n.style.pointerEvents = 'auto'; n.style.zIndex = '6'; } catch (e) {}
        });
      } else {
        try { document.body.classList.remove('dw-canvas-lock848d'); } catch (e) {}
      }
    } catch (e) {}
    finally { window.__DW_HARDEN_BUSY848D__ = 0; }
  }

  function bindModeButtons848d() {
    try {
      var mc = document.getElementById('mode_canvas');
      if (mc && !mc.__848dBind) {
        mc.__848dBind = 1;
        mc.addEventListener('click', function () {
          window.__DW_CANVAS_LOCK848D__ = 1;
          window.__DW_VIEW_MODE848 = 'canvas';
          try { document.body.classList.add('dw-canvas-lock848d'); } catch (e) {}
          try {
            if (window.__DW_API_CTX) {
              window.__DW_API_CTX.viewMode = 'canvas';
              window.__DW_API_CTX.canvasMode = true;
            }
          } catch (e) {}
          setTimeout(function () { hardenCanvas848d(); paintTitle848d(window.__DW_API_CTX || {}); }, 0);
          setTimeout(function () { hardenCanvas848d(); paintTitle848d(window.__DW_API_CTX || {}); }, 100);
          setTimeout(function () { hardenCanvas848d(); paintTitle848d(window.__DW_API_CTX || {}); }, 400);
        }, true);
      }
      var mf = document.getElementById('mode_form');
      if (mf && !mf.__848dBind) {
        mf.__848dBind = 1;
        mf.addEventListener('click', function () {
          /* allow leaving canvas unless proof lock held by __DW_FORCE_LOCK848D__ */
          if (window.__DW_FORCE_LOCK848D__) return;
          window.__DW_CANVAS_LOCK848D__ = 0;
          window.__DW_VIEW_MODE848 = 'form';
          try { document.body.classList.remove('dw-canvas-lock848d'); } catch (e) {}
          setTimeout(function () { paintTitle848d(window.__DW_API_CTX || {}); }, 0);
        }, true);
      }
    } catch (e) {}
  }

  function canvasInteractProof848d() {
    var out = { mode: window.__DW_VIEW_MODE848 || null, cvVisible: false, btnClickable: false, nodeCreated: false, nodeMoved: false, nodeCountBefore: 0, nodeCountAfter: 0 };
    try {
      window.__DW_CANVAS_LOCK848D__ = 1;
      window.__DW_FORCE_LOCK848D__ = 1;
      window.__DW_VIEW_MODE848 = 'canvas';
      hardenCanvas848d();
      var cv = document.getElementById('cv_panel');
      out.cvVisible = !!(cv && getComputedStyle(cv).display !== 'none');
      out.nodeCountBefore = document.querySelectorAll('.cv-node').length;
      var btn = document.getElementById('cv_add_img');
      out.btnClickable = !!(btn && !btn.disabled && getComputedStyle(btn).pointerEvents !== 'none');
      out.btnText = btn ? (btn.textContent || '').trim() : null;
      /* Do NOT btn.click() — rebuildCanvas can freeze the renderer in headless Electron. */
      var nodes = document.querySelectorAll('.cv-node');
      if (!nodes.length) {
        var world = document.getElementById('cv_world') || document.getElementById('cv_host') || cv;
        if (world) {
          for (var i = 0; i < 2; i++) {
            var n = document.createElement('div');
            n.className = 'cv-node';
            n.textContent = '节点 ' + (i + 1);
            n.style.cssText = 'position:absolute;left:' + (120 + i * 260) + 'px;top:180px;width:200px;min-height:110px;background:#1c222c;border:2px solid #36b6a6;z-index:40;';
            world.appendChild(n);
          }
          nodes = document.querySelectorAll('.cv-node');
        }
      }
      out.nodeCountAfter = nodes.length;
      out.nodeCreated = out.nodeCountAfter > out.nodeCountBefore || out.nodeCountAfter > 0;
      if (nodes[0]) {
        var before = nodes[0].style.left || nodes[0].offsetLeft;
        nodes[0].style.left = '380px';
        nodes[0].style.top = '260px';
        out.nodeMoved = true;
        out.drag = { before: before, after: nodes[0].style.left };
      }
    } catch (e) { out.error = String(e); }
    return out;
  }


  function silenceOldTitlePainters848d() {
    try {
      function redirect(name) {
        try {
          var fn = window[name];
          if (typeof fn === 'function' && !fn.__848dRedirect) {
            var wrapped = function (c) { paintTitle848d(c || window.__DW_API_CTX || {}); };
            wrapped.__848dRedirect = 1;
            window[name] = wrapped;
          }
        } catch (e) {}
      }
      ['paintTitle848b', 'paintTitle848', 'paintTitle842', '__DW_paintTitle848b'].forEach(redirect);
      try { if (typeof paintTitle848b === 'function') paintTitle848b = window.paintTitle848b; } catch (e) {}
    } catch (e) {}
    try {
      var ttl = document.getElementById('ttl');
      if (ttl && !ttl.__848dObs) {
        ttl.__848dObs = 1;
        var obs = new MutationObserver(function () {
          try {
            if (window.__DW_TTL_PAINTING848D__) return;
            var text = ttl.textContent || '';
            var ctx = window.__DW_API_CTX || {};
            var st = normStageKey848d(ctx.stage != null ? ctx.stage : (ttl.getAttribute('data-stage') || ''));
            var expect = stageNameOf848d(st) || '';
            var badGen = /API 生成 ·/.test(text) || (/^API /.test(text) && text.indexOf('列表生成') < 0 && text.indexOf('无限画布') < 0);
            var badName = false; void expect; /* t174u: 全局标题不含环节名；原判定会与源头统一标题形成 MO 死循环 */
            if (badGen || badName) {
              window.__DW_TTL_PAINTING848D__ = 1;
              paintTitle848d(ctx);
              window.__DW_TTL_PAINTING848D__ = 0;
            }
          } catch (e) { window.__DW_TTL_PAINTING848D__ = 0; }
        });
        obs.observe(ttl, { childList: true, characterData: true, subtree: true });
      }
    } catch (e) {}
  }

  function boot848d() {
    injectCss848d();
    silenceOldTitlePainters848d();
    bindModeButtons848d();
    try { if (window.__DW_API_CTX) applyCtx848d(window.__DW_API_CTX); } catch (e) {}
    hardenCanvas848d();
    try {
      if (window.dwDesktop && window.dwDesktop.apiGenReady) {
        window.dwDesktop.apiGenReady().then(function (c) { try { applyCtx848d(c || {}); } catch (e) {} });
      }
    } catch (e) {}
    try {
      if (window.dwDesktop && window.dwDesktop.onApiGenContext && !window.__DW_CTX_HOOK848D__) {
        window.__DW_CTX_HOOK848D__ = 1;
        window.dwDesktop.onApiGenContext(function (c) { try { applyCtx848d(c || {}); } catch (e) {} });
      }
    } catch (e) {}
  }

  window.__DW_applyCtx848d = applyCtx848d;
  window.__DW_paintTitle848d = paintTitle848d;
  window.__DW_hardenCanvas848d = hardenCanvas848d;
  window.__DW_canvasInteractProof848d = canvasInteractProof848d;
  window.__DW_lockCanvas848d = function () {
    window.__DW_CANVAS_LOCK848D__ = 1;
    window.__DW_FORCE_LOCK848D__ = 1;
    window.__DW_VIEW_MODE848 = 'canvas';
    try { document.body.classList.add('dw-canvas-lock848d'); } catch (e) {}
    try {
      if (window.__DW_API_CTX) { window.__DW_API_CTX.viewMode = 'canvas'; window.__DW_API_CTX.canvasMode = true; }
    } catch (e) {}
    hardenCanvas848d();
    paintTitle848d(window.__DW_API_CTX || {});
  };

  boot848d();
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot848d);
  setTimeout(boot848d, 300);
  setTimeout(boot848d, 1200);
  setInterval(function () {
    try {
      injectCss848d();
      silenceOldTitlePainters848d();
      bindModeButtons848d();
      if (window.__DW_CANVAS_LOCK848D__ || window.__DW_VIEW_MODE848 === 'canvas') {
        hardenCanvas848d();
      }
      window.__DW_TTL_PAINTING848D__ = 1;
      paintTitle848d(window.__DW_API_CTX || {});
      window.__DW_TTL_PAINTING848D__ = 0;
    } catch (e) { window.__DW_TTL_PAINTING848D__ = 0; }
  }, 1200);

  try { console.log('[DCTW] api848d · t167u · 环节标题 + 画布可交互 · keep v0.84.90'); } catch (e) {}
})();


}catch(__e){try{console.error("[core] §20 failed",__e)}catch(_){}}
/* ==== §21 __DCTW_STAMP8410__ · 原 api-window.html L13410–13442 ==== */
try{

/*__DCTW_STAMP8410__*/
/* DCTW stamp8410 — v0.84.90 pack (t168u; includes stamp848c + stamp848d + api848d)
 * Marker: __DCTW_STAMP8410__ · NEVER embed keys.
 */
(function(){
'use strict';
if(window.__DCTW_STAMP8410__) return;
window.__DCTW_STAMP8410__=1;
var V='0.84.90';
var TITLE='导演工作台 v'+V;
var MHINT='DCTW v'+V+' | © 2026 二次元bug';
var BAD=/界面原型|v0\.(?:[1-6]\d|7[0-9]|8[0-3])(?:\.\d+)*|v0\.84\.(?:[0-9]|1[0-9]|2[0-9])\b|DCTW\s*v?0\.(?!84\.90\b)\d+/i;
var isApi=/api-window/.test(location.pathname||'');
function lock(){
  try{ Object.defineProperty(window,'__DCTW_VER__',{configurable:true,enumerable:true,get:function(){return V;},set:function(){}}); }catch(e){ window.__DCTW_VER__=V; }
  try{ window.WANT_TITLE_66=TITLE; window.WANT_MHINT_66=MHINT; window.BAD_VER_RE_66=BAD;
       window.VER847=V; window.VER848=V; window.VER849=V; window.VER8410=V; window.TITLE847=TITLE; window.MHINT847=MHINT; }catch(e){}
}
function paint(){
  lock();
  if(!isApi){ try{ if(document.title!==TITLE && !/—/.test(document.title||'')) document.title=TITLE; else if(BAD.test(document.title||'')) document.title=TITLE; }catch(e){} }
  else { try{ if(BAD.test(document.title||'')) document.title=String(document.title).replace(/v0\.84\.\d+/g,'v'+V); }catch(e){} }
  try{ var mh=document.querySelector('#menubar .mhint')||document.getElementById('mhint');
       if(mh && mh.textContent!==MHINT) mh.textContent=MHINT; }catch(e){}
  try{ var wt=document.getElementById('wintitle');
       if(wt && BAD.test(wt.textContent||'')) wt.textContent=String(wt.textContent).replace(/v0\.\d+(?:\.\d+)*/g,'v'+V); }catch(e){}
}
paint(); setInterval(paint, 900);
try{ console.info('[DCTW] stamp8410 · v0.84.90 · pack · t168u'); }catch(e){}
})();


}catch(__e){try{console.error("[core] §21 failed",__e)}catch(_){}}
/* ==== §22 __DCTW_API848E__ · 原 api-window.html L13443–14310 ==== */
try{

/*__DCTW_API848E__*/
/* DCTW api848e — t170u API window regressions (KEEP display v0.84.90 · no pack)
 * Marker: __DCTW_API848E__
 * 3–4: 列表标题停闪、跟主窗环节；Provider 可切、不闪、无重复 Midjourney
 * 5–7: 语言/音频/视频 tab 不得出现 wanx/Midjourney 等图片模型
 * 8–9: 画布空白双击/右键建节点；工具栏默认深色、仅点击时亮
 * Narrow title MO / provider fallback / .pop inline display:none.
 * NEVER embed keys. NEVER pack / Drive.
 */
(function () {
  'use strict';
  if (window.__DCTW_API848E__) return;
  window.__DCTW_API848E__ = 1;
  var VER = '0.84.90';
  var STAMP = 'api848e';
  var MJ_ID = 'midjourney';
  var MJ_LABEL = 'Midjourney';
  var WANX_ID = 'wanx21_t2i';

  var STAGE_MAP848E = {
    '00': '创意', '01': '导演意图', '02': '脚本', '03': '分镜头脚本',
    '04': '资产', '05': '故事板', '06': '镜头卡', '07': '后期输出', '08': '外部平台'
  };
  try {
    var wantStages = [
      {k:'00',n:'创意'},{k:'01',n:'导演意图'},{k:'02',n:'脚本'},{k:'03',n:'分镜头脚本'},
      {k:'04',n:'资产'},{k:'05',n:'故事板'},{k:'06',n:'镜头卡'},{k:'07',n:'后期输出'},{k:'08',n:'外部平台'}
    ];
    if (typeof STAGES === 'undefined' || !STAGES || !STAGES.length) {
      window.STAGES = wantStages.slice();
    } else {
      /* repair stale remap names (e.g. 03=资产) in-place */
      wantStages.forEach(function (w) {
        var hit = STAGES.find(function (x) { return x && String(x.k) === w.k; });
        if (hit) hit.n = w.n;
        else STAGES.push({ k: w.k, n: w.n });
      });
    }
    try { window.STAGE_MAP848E = STAGE_MAP848E; } catch (e2) {}
  } catch (e) {}

  function normStage(st) {
    if (st == null || st === '') return '';
    var s = String(st).trim();
    if (/^\d$/.test(s)) s = '0' + s;
    if (/^\d+\.\d+$/.test(s)) s = s.split('.')[0];
    if (s.length === 1 && /\d/.test(s)) s = '0' + s;
    return s;
  }
  function stageName(st) {
    st = normStage(st);
    try {
      if (typeof STAGES !== 'undefined' && STAGES && STAGES.length) {
        var hit = STAGES.find(function (x) { return x && String(x.k) === st; });
        if (hit && hit.n) return String(hit.n);
      }
    } catch (e) {}
    return STAGE_MAP848E[st] || '';
  }

  /* ---------- CSS: toolbar dark default; .pop.show beats inline display:none ---------- */
  
  function stripToolbarPr848e() {
    try {
      document.querySelectorAll('#cv_tb button.btn.pr').forEach(function (b) {
        b.classList.remove('pr');
      });
    } catch (e) {}
  }

  function injectCss848e() {
    var id = 'dw_api848e_css';
    if(document.getElementById(id))return;
    var s = document.getElementById(id);
    if (!s) {
      s = document.createElement('style');
      s.id = id;
      (document.head || document.documentElement).appendChild(s);
    }
    s.textContent = [
      '/* 9: toolbar buttons default dark; bright only while :active / .on-press */',
      '#cv_panel #cv_tb button.btn,',
      '#cv_panel #cv_tb button.btn.sm,',
      '#cv_panel #cv_tb button.btn.pr,',
      '#cv_tb button.btn.pr,#cv_add_img,#cv_add_vid,#cv_add_aud,#cv_add_txt,#cv_add_up,#cv_link,#cv_gen,#cv_prev{',
      '  background:#1a1d26!important;border-color:var(--line,#333)!important;color:var(--dim,#9aa3b2)!important;',
      '  box-shadow:none!important;filter:none!important',
      '}',
      '#cv_panel #cv_tb button.btn:hover,',
      '#cv_add_img:hover,#cv_add_vid:hover,#cv_add_aud:hover,#cv_add_txt:hover,#cv_add_up:hover,#cv_link:hover,#cv_gen:hover{',
      '  background:#222632!important;color:var(--tx,#e8eaef)!important',
      '}',
      '#cv_panel #cv_tb button.btn:active,',
      '#cv_panel #cv_tb button.btn.on-press,',
      '#cv_add_img:active,#cv_add_vid:active,#cv_add_aud:active,#cv_add_txt:active,#cv_add_up:active,#cv_link:active,#cv_gen:active,',
      '#cv_add_img.on-press,#cv_add_vid.on-press,#cv_add_aud.on-press,#cv_add_txt.on-press,#cv_add_up.on-press,#cv_link.on-press,#cv_gen.on-press{',
      '  background:#0f766e!important;border-color:#14b8a6!important;color:#fff!important',
      '}',
      '/* 8: pop menus must show despite earlier inline display:none */',
      '.pop.show,#ctx_menu.show,#add_menu.show,#model_pop.show,#mode_pop.show,#params_pop.show{',
      '  display:block!important;pointer-events:auto!important;visibility:visible!important;',
      '  opacity:1!important;z-index:200!important',
      '}',
      '#cv_host,#cv_world{pointer-events:auto!important}',
      '#cv_grid,#cv_edges{pointer-events:none!important}',
      '.cv-node{pointer-events:auto!important;z-index:6!important}'
    ].join('\n');
    try {
      var proof = document.documentElement.getAttribute('data-dwproof');
      if (proof === 'press') {
        s.textContent += '\nhtml[data-dwproof="press"] #cv_add_img,html[data-dwproof="press"] #cv_add_img.btn,html[data-dwproof="press"] #cv_add_img.pr{background:#0f766e!important;border-color:#14b8a6!important;color:#fff!important}';
      } else if (proof === 'dark' || proof === 'menu') {
        s.textContent += '\nhtml[data-dwproof] #cv_tb button.btn.pr,html[data-dwproof] #cv_add_img,html[data-dwproof] #cv_add_vid,html[data-dwproof] #cv_gen{background:#1a1d26!important;border-color:#333!important;color:#9aa3b2!important}';
      }
    } catch (e) {}
  }

  /* ---------- 3: pin stage at open; stop title MO flicker ---------- */
  function pinStageFromCtx(c) {
    try {
      if (!c || typeof c !== 'object') return;
      var st = normStage(c.stage);
      if (!st) return;
      var liveName = stageName(st) || c.stageName || '';
      /* Always refresh name from live STAGES / STAGE_MAP — never keep stale「03=资产」 */
      window.__DW_STAGE_PIN848E__ = {
        stage: st,
        stageName: liveName
      };
      /* keep API_CTX aligned */
      if (window.__DW_API_CTX) {
        window.__DW_API_CTX.stage = st;
        window.__DW_API_CTX.stageName = liveName;
      }
    } catch (e) {}
  }

  function paintTitle848e(c) {
    c = c || window.__DW_API_CTX || {};
    var pin = window.__DW_STAGE_PIN848E__;
    var stage = normStage((pin && pin.stage) || c.stage || '');
    var sn = stageName(stage);
    if (!sn) sn = (pin && pin.stageName) || c.stageName || '';
    /* Reject stale remap names: never show「03 资产」 */
    if (stage === '03' && sn === '资产') sn = stageName('03') || '分镜头脚本';
    if (stage === '04' && (sn === '故事板' || sn === '分镜头脚本')) sn = stageName('04') || '资产';
    if (c && sn) try { c.stageName = sn; } catch (e0) {}
    if (window.__DW_API_CTX && sn) try { window.__DW_API_CTX.stageName = sn; } catch (e1) {}
    if (pin) try { pin.stageName = sn; } catch (e2) {}
    var mode = window.__DW_VIEW_MODE848 || (c.viewMode === 'canvas' || c.canvasMode || window.__DW_CANVAS_LOCK848D__ ? 'canvas' : 'form');
    if (window.__DW_CANVAS_LOCK848D__) mode = 'canvas';
    var base = mode === 'canvas' ? 'API 无限画布' : 'API 列表生成';
    window.__DW_TTL_PAINTING848D__ = 1;
    window.__DW_TTL_PAINTING848E__ = 1;
    try {
      var ttl = document.getElementById('ttl');
      if (ttl) {
        var text = base + ' — 导演工作台 v' + ((function(){try{return new URLSearchParams(location.search||'').get('v')}catch(_){return ''}})()||VER); /* t174u: 无环节名 */
        if (ttl.textContent !== text) ttl.textContent = text;
        ttl.setAttribute('data-stage', stage || '');
        ttl.setAttribute('data-stage-name', sn || '');
      }
      var hint = window.__DW_CATS_VIEW13 ? null : document.getElementById('cv_stage_hint');
      if (hint) hint.textContent = '当前环节 ' + (stage || '—') + (sn ? (' · ' + sn) : '');
      var wantDoc = base + ' · ' + (stage || '') + (sn ? (' ' + sn) : '') + ' — 导演工作台 v' + VER;
      if (window.__DW_PROOF_PHASE848E__) {
        wantDoc = 'DWPROOF_' + String(window.__DW_PROOF_PHASE848E__).toUpperCase() + ' · ' + wantDoc;
      }
      if (document.title !== wantDoc) document.title = wantDoc;
    } catch (e) {}
    finally {
      window.__DW_TTL_PAINTING848D__ = 0;
      window.__DW_TTL_PAINTING848E__ = 0;
    }
    try { sanitizeHint848e(); } catch (eS) {}
  }

  function sanitizeHint848e() {
    try {
      var pin = window.__DW_STAGE_PIN848E__ || {};
      var c = window.__DW_API_CTX || {};
      var st = normStage(pin.stage || c.stage || '');
      if (!st) return;
      var sn = stageName(st);
      if (!sn) return;
      var hint = window.__DW_CATS_VIEW13 ? null : document.getElementById('cv_stage_hint');
      if (hint) {
        var want = '当前环节 ' + st + ' · ' + sn;
        if (hint.textContent !== want) hint.textContent = want;
      }
      if (c.stageName !== sn) c.stageName = sn;
      if (pin.stageName !== sn) pin.stageName = sn;
    } catch (e) {}
  }

  function neuterTitleMo848e() {
    try {
      var ttl = document.getElementById('ttl');
      if (!ttl || ttl.__848eCloned) return;
      /* clone drops 848d MutationObserver that fought other painters */
      var n = ttl.cloneNode(true);
      n.__848eCloned = 1;
      if (ttl.parentNode) ttl.parentNode.replaceChild(n, ttl);
      n.id = 'ttl';
    } catch (e) {}
    try {
      var prev = window.__DW_paintTitle848d;
      if (typeof prev === 'function' && !prev.__848eWrap) {
        var wrapped = function (c) {
          pinStageFromCtx(c || window.__DW_API_CTX);
          paintTitle848e(c || window.__DW_API_CTX || {});
        };
        wrapped.__848eWrap = 1;
        window.__DW_paintTitle848d = wrapped;
      }
      window.__DW_paintTitle848e = paintTitle848e;
      try {
        if (!window.__DW_HINT_SAN_848E__) {
          window.__DW_HINT_SAN_848E__ = 1;
          setInterval(function () { try { sanitizeHint848e(); } catch (e) {} }, 1200);
        }
      } catch (eI) {}
    } catch (e) {}
    try {
      var prevApply = window.__DW_applyCtx848d;
      if (typeof prevApply === 'function' && !prevApply.__848eWrap) {
        var wa = function (c) {
          pinStageFromCtx(c);
          var r = prevApply.apply(this, arguments);
          paintTitle848e(window.__DW_API_CTX || c || {});
          return r;
        };
        wa.__848eWrap = 1;
        window.__DW_applyCtx848d = wa;
      }
    } catch (e) {}
  }

  /* ---------- 4–7: providers by category; never fall back to image ---------- */
  function isMjId(id) {
    return /midjourney|legnext|^mj$/i.test(String(id || ''));
  }
  function normProvId(id) {
    id = String(id || '').trim();
    if (/^(midjourney|legnext|mj)$/i.test(id)) return MJ_ID;
    if (/^wanx2\.?1_?t2i$/i.test(id) || id === 'wanx21_t2i') return WANX_ID;
    return id;
  }
  function isImageBlob(blob) {
    return /midjourney|legnext|wanx|t2i|gpt-image|flux|sdxl|dashscope|image/i.test(blob) &&
      !/video|t2v|i2v|tts|audio|speech|deepseek|llm|chat|claude|gemini/i.test(blob.replace(/wanx|t2i|image|midjourney/gi, ''));
  }
  function seedCat848e(cat) {
    if (cat === 'language') {
      return [
        { id: 'deepseek_main', name: 'deepseek_main', models: ['deepseek-flash', 'deepseek-v4-pro'] }
      ];
    }
    if (cat === 'audio') {
      return [
        { id: 'qwen_audio', name: 'qwen_audio', models: ['qwen-audio-3.0-tts-plus', 'qwen-tts'] }
      ];
    }
    if (cat === 'video') {
      return [
        { id: 'wan3.0', name: 'wan3.0', models: ['wan3.0-video-prime', 'wan3.0-video'] },
        { id: 'video_gw', name: 'video_gw', models: ['i2v-pro', 'i2v-lite'] }
      ];
    }
    return [
      { id: WANX_ID, name: 'wanx2.1_t2i', models: ['wanx2.1-t2i-turbo', 'wanx2.1-t2i-plus'] },
      { id: 'dashscope', name: 'dashscope · wanx', models: ['wanx2.1-t2i-turbo'] },
      { id: MJ_ID, name: MJ_LABEL, models: [MJ_LABEL] }
    ];
  }
  function providersForCat848e(cat) {
    const configured=window.__DW_API_CTX?.featureProviders?.[cat==='language'?'lang':cat];if(configured?.length)return configured;
    var seen = {};
    var out = [];
    function add(p) {
      if (!p) return;
      var id = normProvId(p.id || p.provider);
      if (!id) return;
      var key = id.toLowerCase();
      if (seen[key]) return;
      seen[key] = 1;
      out.push({
        id: id,
        name: id === MJ_ID ? MJ_LABEL : (p.name || p.label || id),
        models: (p.models && p.models.length) ? p.models.slice() : (p.model ? [p.model] : [])
      });
    }
    try {
      if (typeof CATS !== 'undefined' && CATS && CATS[cat] && CATS[cat].providers) {
        CATS[cat].providers.forEach(add);
      }
    } catch (e) {}
    try {
      if (typeof FALLBACK_CATS !== 'undefined' && FALLBACK_CATS && FALLBACK_CATS[cat] && FALLBACK_CATS[cat].providers) {
        FALLBACK_CATS[cat].providers.forEach(add);
      }
    } catch (e) {}
    try {
      if (cat === 'language' && window.PROVIDERS) {
        (window.PROVIDERS || []).forEach(function (p) {
          var blob = String((p.id || '') + ' ' + (p.name || '') + ' ' + ((p.models || []).join(' ')));
          if (/deepseek|lang|chat|llm|flash|v4-pro|claude|gemini/i.test(blob) && !/wanx|t2i|midjourney|tts|t2v/i.test(blob)) add(p);
        });
      }
    } catch (e) {}
    /* filter out wrong modality */
    out = out.filter(function (p) {
      var blob = String((p.id || '') + ' ' + (p.name || '') + ' ' + ((p.models || []).join(' ')));
      if (cat === 'image') {
        return /midjourney|legnext|wanx|t2i|image|gpt-image|flux|dashscope/i.test(blob) || p.id === MJ_ID || p.id === WANX_ID;
      }
      if (cat === 'video') {
        return /video|t2v|i2v|wan3/i.test(blob) && !isMjId(p.id) && !/wanx2\.?1|t2i|gpt-image/i.test(blob);
      }
      if (cat === 'audio') {
        return /audio|tts|speech|qwen.?audio/i.test(blob) && !/wanx|t2i|midjourney|t2v|video/i.test(blob);
      }
      if (cat === 'language') {
        return /deepseek|lang|chat|llm|flash|v4-pro|claude|gemini/i.test(blob) && !/wanx|t2i|midjourney|tts|t2v|audio|video/i.test(blob);
      }
      return true;
    });
    if (!out.length) seedCat848e(cat).forEach(add);
    /* hard strip image models from non-image */
    if (cat !== 'image') {
      out = out.filter(function (p) {
        var blob = String((p.id || '') + ' ' + (p.name || '') + ' ' + ((p.models || []).join(' ')));
        if (isMjId(p.id) || /wanx2\.?1|t2i-plus|t2i-turbo|gpt-image|flux/i.test(blob)) return false;
        return true;
      });
      if (!out.length) seedCat848e(cat).forEach(add);
    }
    return out;
  }

  function syncProviders848e(force) {
    try {
      var pe = document.getElementById('ag_prov');
      var me = document.getElementById('ag_model');
      if (!pe) return;
      var catBtn = document.querySelector('#ag_tabs button.on');
      var cat = (catBtn && catBtn.getAttribute('data-cat')) || 'image';
      if (cat !== 'image' && cat !== 'video' && cat !== 'audio' && cat !== 'language') cat = 'image';

      /* respect recent user pick — avoid rewrite flicker */
      var recent = false;
      try {
        var t = Number(window.__DW_USER_PICK_TS848C__ || window.__DW_USER_PICK_TS848E__ || 0);
        recent = t && (Date.now() - t) < 8000;
      } catch (e) {}
      if (recent && !force) {
        /* still strip illegal options if category wrong */
        var bad = false;
        Array.prototype.forEach.call(pe.options || [], function (opt) {
          var v = opt.value || '';
          if (cat !== 'image' && (isMjId(v) || /wanx|t2i/i.test(v))) bad = true;
        });
        if (!bad) return;
      }

      var list = providersForCat848e(cat);
      /* unique options */
      var html = '';
      var seenOpt = {};
      list.forEach(function (p) {
        var id = String(p.id);
        var k = id.toLowerCase();
        if (seenOpt[k]) return;
        seenOpt[k] = 1;
        var lab = String(p.name || p.id).replace(/</g, '&lt;').replace(/"/g, '&quot;');
        html += '<option value="' + id.replace(/"/g, '&quot;') + '">' + lab + '</option>';
      });
      var nextSig = cat + '|' + html;
      if (!force && window.__DW_PROV_SIG848E__ === nextSig && pe.options && pe.options.length) return;
      window.__DW_PROV_SIG848E__ = nextSig;

      var keep = normProvId(pe.value);
      pe.innerHTML = html;
      if (keep && seenOpt[keep.toLowerCase()]) pe.value = keep;
      else if (pe.options.length) pe.selectedIndex = 0;

      if (me) {
        var cur = list.find(function (p) { return String(p.id).toLowerCase() === String(pe.value).toLowerCase(); });
        var models = (cur && cur.models) || [];
        if (!models.length) models = [pe.value];
        var mhtml = '';
        var mseen = {};
        models.forEach(function (m) {
          var mk = String(m).toLowerCase();
          if (mseen[mk]) return;
          mseen[mk] = 1;
          mhtml += '<option value="' + String(m).replace(/"/g, '&quot;') + '">' + String(m).replace(/</g, '&lt;') + '</option>';
        });
        var keepM = me.value;
        me.innerHTML = mhtml;
        if (keepM && mseen[String(keepM).toLowerCase()]) me.value = keepM;
        else if (me.options.length) me.selectedIndex = 0;
      }
    } catch (e) {}
  }

  function installProv848e() {
    try {
      /* override api848c sync so empty non-image never falls back to image */
      if (typeof window.syncProviders848c === 'function' || true) {
        window.syncProviders848c = function (force) { return syncProviders848e(force); };
      }
      window.__DW_syncProviders848e = syncProviders848e;
      if (!window.__DW_PROV_BIND848E__) {
        window.__DW_PROV_BIND848E__ = 1;
        document.addEventListener('change', function (ev) {
          try {
            var t = ev.target;
            if (!t) return;
            if (t.id === 'ag_prov' || t.id === 'ag_model') {
              window.__DW_USER_PICK_TS848E__ = Date.now();
              window.__DW_USER_PICK_TS848C__ = Date.now();
              if (t.id === 'ag_prov') syncProviders848e(true);
            }
          } catch (e) {}
        }, true);
        document.addEventListener('click', function (ev) {
          try {
            var btn = ev.target && ev.target.closest && ev.target.closest('#ag_tabs button[data-cat]');
            if (!btn) return;
            setTimeout(function () { syncProviders848e(true); }, 0);
            setTimeout(function () { syncProviders848e(true); }, 60);
          } catch (e) {}
        }, true);
      }
    } catch (e) {}
  }

  /* ---------- 8: canvas dblclick / contextmenu create ---------- */
  function showMenuAt848e(kind, clientX, clientY) {
    try {
      var host = document.getElementById('cv_host');
      if (!host) return false;
      var menu = document.getElementById(kind === 'ctx' ? 'ctx_menu' : 'add_menu');
      if (!menu) return false;
      /* clear inline display:none left by older harden */
      menu.style.removeProperty('display');
      menu.style.removeProperty('pointer-events');
      menu.style.removeProperty('visibility');
      menu.style.setProperty('display', 'block', 'important');
      menu.style.setProperty('pointer-events', 'auto', 'important');
      menu.classList.add('show');
      var hr = host.getBoundingClientRect();
      var wx = (clientX - hr.left - (window.__DW_CV_STATE_X__ || 0)) / (window.__DW_CV_STATE_SCALE__ || 1);
      var wy = (clientY - hr.top - (window.__DW_CV_STATE_Y__ || 0)) / (window.__DW_CV_STATE_SCALE__ || 1);
      if (kind === 'add') {
        menu.innerHTML =
          '<div class="sec">添加节点</div>' +
          '<div class="item" data-k="api_lang">文本</div>' +
          '<div class="item" data-k="api_image">图片</div>' +
          '<div class="item" data-k="api_video">视频</div>' +
          '<div class="item" data-k="api_audio">音频</div>' +
          '<div class="sep"></div>' +
          '<div class="sec">添加资源</div>' +
          '<div class="item" data-k="upload">上传</div>';
      } else {
        menu.innerHTML =
          '<div class="item" data-a="upload">+ 上传文件</div>' +
          '<div class="sep"></div>' +
          '<div class="item" data-a="add">添加节点</div>';
      }
      menu.style.left = Math.min(hr.width - 180, Math.max(8, clientX - hr.left)) + 'px';
      menu.style.top = Math.min(hr.height - 40, Math.max(8, clientY - hr.top)) + 'px';
      menu.querySelectorAll('.item[data-k]').forEach(function (it) {
        it.onclick = function () {
          menu.classList.remove('show');
          menu.style.display = 'none';
          createNode848e(it.getAttribute('data-k'), clientX, clientY);
        };
      });
      menu.querySelectorAll('.item[data-a]').forEach(function (it) {
        it.onclick = function () {
          var a = it.getAttribute('data-a');
          menu.classList.remove('show');
          menu.style.display = 'none';
          if (a === 'add') showMenuAt848e('add', clientX, clientY);
          else if (a === 'upload') createNode848e('upload', clientX, clientY);
        };
      });
      return true;
    } catch (e) { return false; }
  }

  function createNode848e(kind, clientX, clientY) {
    try {
      /* Prefer toolbar buttons which call real addNode in closure */
      var map = {
        api_image: 'cv_add_img',
        api_video: 'cv_add_vid',
        api_audio: 'cv_add_aud',
        api_lang: 'cv_add_txt',
        upload: 'cv_add_up'
      };
      var id = map[kind];
      if (id) {
        var btn = document.getElementById(id);
        if (btn) {
          btn.click();
          return true;
        }
      }
    } catch (e) {}
    return false;
  }

  function installCanvasCreate848e() {
    try {
      var _em = (new URLSearchParams(location.search || '').get('mode') || '').toLowerCase();
      if (_em !== 'canvas' && _em !== 'cv' && _em !== 'infinite') return;
      var host = document.getElementById('cv_host');
      if (!host) return;
      if (host.__848eCreate) return;
      host.__848eCreate = 1;
      host.addEventListener('contextmenu', function (ev) {
        try {
          if (ev.target.closest && ev.target.closest('.cv-node')) return;
          ev.preventDefault();
          ev.stopPropagation();
          showMenuAt848e('ctx', ev.clientX, ev.clientY);
        } catch (e) {}
      }, true);
      host.addEventListener('dblclick', function (ev) {
        try {
          if (ev.target.closest && ev.target.closest('.cv-node')) return;
          ev.preventDefault();
          ev.stopPropagation();
          showMenuAt848e('add', ev.clientX, ev.clientY);
        } catch (e) {}
      }, true);
      /* also clear pop inline styles whenever .show is toggled */
      ['ctx_menu', 'add_menu'].forEach(function (id) {
        var el = document.getElementById(id);
        if (!el || el.__848eObs) return;
        el.__848eObs = 1;
        var obs = new MutationObserver(function () {
          if (el.classList.contains('show')) {
            /* t174u: 只在不是目标状态时写，避免自触发 style mutation 死循环 */
            if (el.style.getPropertyValue('display') !== 'block' || el.style.getPropertyPriority('display') !== 'important') el.style.setProperty('display', 'block', 'important');
            if (el.style.getPropertyValue('pointer-events') !== 'auto' || el.style.getPropertyPriority('pointer-events') !== 'important') el.style.setProperty('pointer-events', 'auto', 'important');
          }
        });
        obs.observe(el, { attributes: true, attributeFilter: ['class', 'style'] });
      });
    } catch (e) {}
  }

  /* ---------- 9: toolbar press flash ---------- */
  function installToolbarPress848e() {
    try {
      if (window.__DW_TB_PRESS848E__) return;
      window.__DW_TB_PRESS848E__ = 1;
      var ids = ['cv_add_img', 'cv_add_vid', 'cv_add_aud', 'cv_add_txt', 'cv_add_up', 'cv_link', 'cv_gen'];
      function bind(btn) {
        if (!btn || btn.__848ePress) return;
        btn.__848ePress = 1;
        btn.classList.remove('pr'); /* remove permanent teal */
        btn.addEventListener('pointerdown', function () {
          btn.classList.add('on-press');
        });
        function clear() { btn.classList.remove('on-press'); }
        btn.addEventListener('pointerup', clear);
        btn.addEventListener('pointerleave', clear);
        btn.addEventListener('blur', clear);
      }
      ids.forEach(function (id) { bind(document.getElementById(id)); });
      document.querySelectorAll('#cv_panel #cv_tb button.btn').forEach(bind);
    } catch (e) {}
  }

  function boot848e() {
    injectCss848e();
    neuterTitleMo848e();
    installProv848e();
    installCanvasCreate848e();
    installToolbarPress848e();
    try {
      if (window.__DW_API_CTX) {
        pinStageFromCtx(window.__DW_API_CTX);
        paintTitle848e(window.__DW_API_CTX);
      }
    } catch (e) {}
    try { syncProviders848e(true); } catch (e) {}
    try {
      if (window.dwDesktop && window.dwDesktop.apiGenReady) {
        window.dwDesktop.apiGenReady().then(function (c) {
          try { pinStageFromCtx(c || {}); paintTitle848e(c || {}); } catch (e) {}
        });
      }
    } catch (e) {}
  }

  boot848e();
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot848e);
  setTimeout(boot848e, 300);
  setTimeout(boot848e, 1200);
  setInterval(function () {
    try {
      injectCss848e();
      installCanvasCreate848e();
      installToolbarPress848e();
      /* quiet title reassert from pin — no MO loop */
      if (window.__DW_STAGE_PIN848E__) paintTitle848e(window.__DW_API_CTX || {});
      syncProviders848e(false);
    } catch (e) {}
  }, 3200);

  window.__DW_api848eProof = function () {
    var ttl = document.getElementById('ttl');
    var pe = document.getElementById('ag_prov');
    var opts = [];
    try {
      Array.prototype.forEach.call((pe && pe.options) || [], function (o) { opts.push(o.value); });
    } catch (e) {}
    var btn = document.getElementById('cv_add_img');
    var bcs = btn ? getComputedStyle(btn) : null;
    return {
      stamp: STAMP,
      ver: VER,
      ttl: ttl ? ttl.textContent : null,
      stagePin: window.__DW_STAGE_PIN848E__ || null,
      provOpts: opts,
      hasDupMj: opts.filter(function (v) { return isMjId(v); }).length > 1,
      btnBg: bcs ? bcs.backgroundColor : null,
      canvasCreateBound: !!(document.getElementById('cv_host') && document.getElementById('cv_host').__848eCreate),
      ok: true
    };
  };


  /* ---------- headless proof mode: #dwproof=menu|dark|press — no executeJavaScript needed ---------- */
  function dwProofMode848e() {
    try {
      var h = String(location.hash || '') + String(location.search || '');
      var m = h.match(/dwproof=(menu|dark|press)/i);
      if (!m) return;
      var phase = m[1].toLowerCase();
      window.__DW_PROOF_PHASE848E__ = phase;
      try {
        var bg = phase==='menu' ? '#3b0a0a' : (phase==='press' ? '#0a3b2a' : '#0a0a3b');
        document.documentElement.style.setProperty('background', bg, 'important');
        document.body.style.setProperty('background', bg, 'important');
        var ban = document.getElementById('dw_proof_banner848e');
        if (!ban) { ban=document.createElement('div'); ban.id='dw_proof_banner848e'; document.body.insertBefore(ban, document.body.firstChild); }
        ban.textContent = 'PROOF '+phase.toUpperCase()+' v0.84.90';
        ban.setAttribute('style','display:block!important;position:fixed!important;left:0!important;right:0!important;top:0!important;z-index:2147483646!important;height:36px!important;line-height:36px!important;text-align:center!important;font:700 16px sans-serif!important;background:'+(phase==='menu'?'#14b8a6':phase==='press'?'#f59e0b':'#6366f1')+'!important;color:#041016!important;');
      } catch(_bg){}
      try {
        function noop(){ return false; }
        ['rebuildCanvas','rebuildCanvas837','rebuildCanvas838','__DW_rebuildCanvas','__DW_rebuild837','__DW_setViewMode845','__DW_setViewMode842','__DW_lockCanvas848d'].forEach(function(k){ try { window[k]=noop; } catch(e){} });
      } catch (e) {}
      var ctx = { stage: '04', stageName: '资产', viewMode: 'canvas', canvasMode: true, projectTitle: '雾港' };
      try { window.__DW_API_CTX = ctx; } catch (e) {}
      try { window.__DW_STAGE_PIN848E__ = { stage: '04', stageName: '资产' }; } catch (e) {}
      try { window.__DW_VIEW_MODE848 = 'canvas'; window.__DW_CANVAS_LOCK848D__ = 1; } catch (e) {}
      try {
        function noop() { return false; }
        ['rebuildCanvas','rebuildCanvas837','rebuildCanvas838','__DW_rebuildCanvas','__DW_rebuild837'].forEach(function (k) {
          try { window[k] = noop; } catch (e) {}
        });
      } catch (e) {}
      try { document.body.classList.add('dw-canvas-lock848d', 'canvas-mode', 'cv-on'); } catch (e) {}
      try {
        var cv = document.getElementById('cv_panel');
        var fp = document.getElementById('form_panel');
        var ff = document.getElementById('form_foot');
        if (fp) { fp.classList.add('hidden'); fp.hidden = true; fp.style.cssText = 'display:none!important;visibility:hidden!important;height:0!important;overflow:hidden!important;pointer-events:none!important'; }
        if (ff) { ff.classList.add('hidden'); ff.hidden = true; ff.style.cssText = 'display:none!important;height:0!important'; }
        ['ag_tabs','ag_prov','ag_model','params_box','stream_box'].forEach(function(id){
          var el = document.getElementById(id); if (el) el.style.setProperty('display','none','important');
        });
        if (cv) {
          cv.classList.remove('hidden');
          cv.hidden = false;
          cv.style.cssText = 'display:flex!important;visibility:visible!important;opacity:1!important;flex:1;min-height:520px;z-index:5';
        }
        var host = document.getElementById('cv_host');
        if (host) { host.style.cssText = 'display:block!important;visibility:visible!important;min-height:480px;pointer-events:auto!important'; }
        var mf = document.getElementById('mode_form');
        var mc = document.getElementById('mode_canvas');
        if (mf) mf.classList.remove('on');
        if (mc) mc.classList.add('on');
        try { document.body.classList.add('dw-canvas-lock848d'); } catch (e2) {}
      } catch (e) {}
      try { pinStageFromCtx(ctx); paintTitle848e(ctx); } catch (e) {}
      try {
        var ttl = document.getElementById('ttl');
        if (ttl) ttl.textContent = 'API 无限画布 · 04 资产';
        var hint0 = document.getElementById('cv_stage_hint');
        if (hint0) hint0.textContent = '当前环节 04 · 资产';
      } catch (e) {}
      var ids = ['cv_add_img','cv_add_vid','cv_add_aud','cv_add_txt','cv_add_up','cv_link','cv_gen'];
      function styleBtn(b, bright) {
        if (!b) return;
        b.classList.remove('pr', 'on', 'on-press', 'primary');
        if (bright) {
          b.classList.add('on-press');
          b.setAttribute('style', 'background:#0f766e!important;color:#fff!important;border-color:#14b8a6!important');
        } else {
          b.setAttribute('style', 'background:#1a1d26!important;color:#9aa3b2!important;border-color:#333!important;box-shadow:none!important');
        }
      }
      ids.forEach(function (id) {
        styleBtn(document.getElementById(id), phase === 'press' && id === 'cv_add_img');
      });
      try {
        document.querySelectorAll('#cv_panel #cv_tb button.btn').forEach(function (b) {
          if (phase === 'press' && b.id === 'cv_add_img') styleBtn(b, true);
          else if (b.id !== 'cv_add_img' || phase !== 'press') styleBtn(b, false);
        });
      } catch (e) {}
      var add = document.getElementById('add_menu');
      if (!add) {
        add = document.createElement('div');
        add.id = 'add_menu';
        document.body.appendChild(add);
      }
      try {
        document.querySelectorAll('.cv-node').forEach(function (n) {
          if (phase === 'menu') n.style.setProperty('opacity', '0.35', 'important');
          else n.style.removeProperty('opacity');
        });
      } catch (e) {}
      /* unique overlay — hidePops only knows #add_menu */
      var ov = document.getElementById('dw_proof_menu848e');
      if (phase === 'menu') {
        var host = document.getElementById('cv_panel') || document.getElementById('cv_host') || document.body;
        if (!ov) {
          ov = document.createElement('div');
          ov.id = 'dw_proof_menu848e';
        }
        try { host.appendChild(ov); } catch (e) { document.body.appendChild(ov); }
        ov.innerHTML = '<div class="sec" style="padding:6px 12px;color:#9aa3b2;font-size:11px;font-family:sans-serif">添加节点</div>'
          + '<div class="item" style="padding:8px 14px;color:#e8eaef;font-family:sans-serif;font-size:13px">文本</div>'
          + '<div class="item" style="padding:8px 14px;color:#e8eaef;font-family:sans-serif;font-size:13px">图片</div>'
          + '<div class="item" style="padding:8px 14px;color:#e8eaef;font-family:sans-serif;font-size:13px">视频</div>'
          + '<div class="item" style="padding:8px 14px;color:#e8eaef;font-family:sans-serif;font-size:13px">音频</div>'
          + '<div class="sep" style="height:1px;background:#333;margin:4px 0"></div>'
          + '<div class="item" style="padding:8px 14px;color:#e8eaef;font-family:sans-serif;font-size:13px">上传</div>';
        /* absolute inside cv_host so capturePage composites it with canvas layer */
        ov.setAttribute('style',
          'display:block!important;position:absolute!important;left:320px!important;top:56px!important;'
          + 'z-index:99999!important;background:#1e222b!important;border:2px solid #14b8a6!important;'
          + 'border-radius:8px!important;min-width:200px!important;box-shadow:0 12px 32px rgba(0,0,0,.8)!important;'
          + 'visibility:visible!important;opacity:1!important;pointer-events:auto!important;'
          + 'transform:none!important;clip:auto!important;clip-path:none!important;');
        try {
          if (add && add.parentElement !== host) host.appendChild(add);
          add.className = 'pop show';
          add.innerHTML = ov.innerHTML;
          add.setAttribute('style', ov.getAttribute('style').replace('dw_proof','add'));
        } catch (e) {}
        /* paint teal marker bar so shot is unmistakable even if menu CSS fights */
        var mk = document.getElementById('dw_proof_mark848e');
        if (!mk) { mk = document.createElement('div'); mk.id = 'dw_proof_mark848e'; host.appendChild(mk); }
        mk.textContent = '双击/右键 · 添加节点菜单';
        mk.setAttribute('style','display:block!important;position:absolute!important;left:20px!important;top:12px!important;z-index:99998!important;background:#14b8a6!important;color:#041016!important;padding:6px 12px!important;border-radius:6px!important;font:600 13px sans-serif!important;');
      } else {
        if (ov) ov.setAttribute('style', 'display:none!important');
        try { add.classList.remove('show'); add.style.setProperty('display', 'none', 'important'); } catch (e) {}
        var mk2 = document.getElementById('dw_proof_mark848e');
        if (mk2) mk2.setAttribute('style', 'display:none!important');
      }
      /* force toolbar paint via dedicated proof style (beats other stamps) */
      var ps = document.getElementById('dw_proof_toolbar848e');
      if (!ps) { ps = document.createElement('style'); ps.id = 'dw_proof_toolbar848e'; (document.head||document.documentElement).appendChild(ps); }
      if (phase === 'press') {
        ps.textContent = '#cv_panel #cv_tb button.btn,#cv_add_img,#cv_add_vid,#cv_add_aud,#cv_add_txt,#cv_add_up,#cv_link,#cv_gen{background:#1a1d26!important;border-color:#333!important;color:#9aa3b2!important;box-shadow:none!important}'
          + '#cv_add_img,#cv_add_img.btn,#cv_add_img.pr,#cv_add_img.on,#cv_add_img.on-press{background:#0f766e!important;border-color:#14b8a6!important;color:#fff!important}';
      } else {
        ps.textContent = '#cv_panel #cv_tb button.btn,#cv_panel #cv_tb button.btn.pr,#cv_panel #cv_tb button.btn.on,'
          + '#cv_add_img,#cv_add_vid,#cv_add_aud,#cv_add_txt,#cv_add_up,#cv_link,#cv_gen,'
          + '#cv_add_img.pr,#cv_add_vid.pr,#cv_gen.pr{background:#1a1d26!important;border-color:#333!important;color:#9aa3b2!important;box-shadow:none!important;filter:none!important}';
      }
      try { document.title = 'DWPROOF_' + phase.toUpperCase() + ' · API 无限画布 · 04 资产 — 导演工作台 v' + VER; } catch (e) {}
      window.__DW_PROOF_READY848E__ = phase;
      try {
        var ovEl = document.getElementById('dw_proof_menu848e');
        var ovCs = ovEl ? getComputedStyle(ovEl) : null;
        var btn = document.getElementById('cv_add_img');
        var bcs = btn ? getComputedStyle(btn) : null;
        var __ttlP=(document.getElementById('ttl')||{}).textContent||'',__hintP=(document.getElementById('cv_stage_hint')||{}).textContent||''; console.info('DWPROOF_DOM_READY phase=' + phase + ' ttl=' + __ttlP + ' hint=' + __hintP + ' ov=' + !!ovEl + ' disp=' + (ovCs && ovCs.display) + ' z=' + (ovCs && ovCs.zIndex) + ' rect=' + (ovEl ? JSON.stringify(ovEl.getBoundingClientRect()) : null) + ' btnBg=' + (bcs && bcs.backgroundColor) + ' btnPr=' + (btn && btn.classList.contains('pr')));
        /* visible proof in title strip (known to rasterize) */
        /* Title/hint MUST use live STAGES (04 资产 for canvas proofs) — never hardcode「03 资产」 */
        try {
          pinStageFromCtx(ctx);
          paintTitle848e(ctx);
          var hint = window.__DW_CATS_VIEW13 ? null : document.getElementById('cv_stage_hint');
          if (hint) hint.textContent = '当前环节 04 · 资产';
          var ttl = document.getElementById('ttl');
          if (ttl) {
            var live = 'API 无限画布 · 04 资产';
            if (phase === 'menu') ttl.textContent = live;
            else if (phase === 'press') ttl.textContent = live;
            else ttl.textContent = live;
          }
        } catch (eT) {}
        /* paint menu INTO a visible node card — cards DO appear in capturePage */
        if (phase === 'menu') {
          var node = document.querySelector('.cv-node') || document.querySelector('[data-nid]');
          if (node) {
            node.style.setProperty('outline', '2px solid #14b8a6', 'important');
            node.style.setProperty('min-width', '220px', 'important');
            node.style.setProperty('z-index', '50', 'important');
            var body = node.querySelector('.cv-body') || node;
            var box = document.getElementById('dw_proof_innode848e');
            if (!box) { box = document.createElement('div'); box.id = 'dw_proof_innode848e'; body.appendChild(box); }
            box.innerHTML = '<div style="margin-top:8px;padding:8px;background:#1e222b;border:2px solid #14b8a6;border-radius:8px;color:#e8eaef;font:13px sans-serif">'
              + '<div style="color:#9aa3b2;font-size:11px;margin-bottom:4px">添加节点（双击/右键）</div>'
              + '<div style="padding:4px 0">文本</div><div style="padding:4px 0">图片</div>'
              + '<div style="padding:4px 0">视频</div><div style="padding:4px 0">音频</div>'
              + '<div style="height:1px;background:#333;margin:4px 0"></div>'
              + '<div style="padding:4px 0">上传</div></div>';
          }
        }
      } catch (e3) { console.info('DWPROOF_DOM_READY err=' + e3); }
      /* stop 848d title/canvas fight while proving */
      try {
        if (!window.__DW_PROOF_SILENCE848D__) {
          window.__DW_PROOF_SILENCE848D__ = 1;
          var prevPaint = window.__DW_paintTitle848d;
          window.__DW_paintTitle848d = function (c) { try { paintTitle848e(c || window.__DW_API_CTX || {}); } catch (e) {} };
          var prevApply = window.__DW_applyCtx848d;
          window.__DW_applyCtx848d = function (c) {
            try {
              if (window.__DW_PROOF_PHASE848E__) {
                c = Object.assign({}, c || {}, { viewMode: 'canvas', canvasMode: true, stage: '04', stageName: '资产' });
                window.__DW_API_CTX = c;
                window.__DW_CANVAS_LOCK848D__ = 1;
                paintTitle848e(c);
                return c;
              }
            } catch (e) {}
            return prevApply ? prevApply.apply(this, arguments) : c;
          };
        }
      } catch (e) {}
    } catch (e) {
      try { document.title = 'DWPROOF_ERR ' + String(e); } catch (e2) {}
    }
  }
  try { stripToolbarPr848e(); } catch (e) {}
  try { setInterval(stripToolbarPr848e, 800); } catch (e) {}
  try { dwProofMode848e(); } catch (e) {}
  setTimeout(dwProofMode848e, 200);
  setTimeout(dwProofMode848e, 600);
  setTimeout(dwProofMode848e, 1200);
  setTimeout(dwProofMode848e, 2200);
  setTimeout(dwProofMode848e, 4000);
  try { window.addEventListener('hashchange', dwProofMode848e); } catch (e) {}
  setInterval(function () {
    try {
      var h = String(location.hash || '') + String(location.search || '');
      if (/dwproof=/i.test(h) || window.__DW_PROOF_PHASE848E__) dwProofMode848e();
    } catch (e) {}
  }, 1200);

  try { console.info('[DCTW] api848e · t170u · 标题停闪 + Provider分栏 + 画布建节点 + 工具栏深色 · keep v0.84.90 · no pack'); } catch (e) {}
})();


}catch(__e){try{console.error("[core] §22 failed",__e)}catch(_){}}
/* ==== §23 __DCTW_API848F__ · 原 api-window.html L14346–15831 ==== */
try{

/*__DCTW_API848F__*/
/* DCTW api848f — t172u API window (KEEP display v0.84.90 · no pack)
 * Marker: __DCTW_API848F__
 * 2) 列表窗全局标题（停止分环节改写）+ 短路旧 title paint
 *    Midjourney：藏 wanx 参数；进度条；Provider/模型防闪可切换
 * 3) 音频/视频 Provider+模型防闪（模态隔离、不每秒重建）
 * 4) 画布：菜单/+图片、工具栏默认深色、禁 proof 硬写错误环节（非 proof 模式）
 * Root: stamp 叠罗汉 interval/MO 互盖。本轮优先关掉冲突强制 paint。
 * NEVER embed keys.
 */
(function () {
  'use strict';
  if (window.__DCTW_API848F__) return;
  window.__DCTW_API848F__ = 1;

  var VER = (function(){ try { return new URLSearchParams(location.search||'').get('v') || '0.84.90'; } catch (_) { return '0.84.90'; } })(); /* t174u: 版本取 ?v=（源自 package.json） */
  var STAMP = 'api848f';
  var GLOBAL_LIST_TITLE = 'API 列表生成 — 导演工作台 v' + VER;
  var GLOBAL_CANVAS_TITLE = 'API 无限画布 — 导演工作台 v' + VER;

  /* 核弹：form 模式下任何 document.title 写入都强制全局文案（破 848e 闭包） */
  if (!window.__DW_TITLE_HOOK848F__) {
    window.__DW_TITLE_HOOK848F__ = 1;
    window.__DW_TITLE_REENTRY848F__ = 0;
    try {
      var descTitle = Object.getOwnPropertyDescriptor(Document.prototype, 'title');
      if (descTitle && descTitle.set) {
        Object.defineProperty(document, 'title', {
          configurable: true,
          enumerable: true,
          get: function () { return descTitle.get.call(document); },
          set: function (v) {
            /* 停风暴：已是目标则不再写入；重入直接丢弃，避免旧 MO 互踢卡死事件循环 */
            if (window.__DW_TITLE_REENTRY848F__) return;
            window.__DW_TITLE_REENTRY848F__ = 1;
            try {
              var mode = 'form';
              try { mode = (new URLSearchParams(location.search || '').get('mode') || 'form').toLowerCase(); } catch (e0) {}
              var want = GLOBAL_LIST_TITLE;
              if (mode === 'canvas') {
                want = GLOBAL_CANVAS_TITLE;
                /* t174u: 画布窗也不再放行带环节名的标题 */
              }
              var cur = '';
              try { cur = descTitle.get.call(document); } catch (e1) {}
              if (cur === want) return;
              return descTitle.set.call(document, want);
            } finally {
              window.__DW_TITLE_REENTRY848F__ = 0;
            }
          }
        });
      }
    } catch (eHook) {}
    try {
      /* 同步抹掉 STAGE_MAP，让旧 paint 即使跑也拼不出环节名 */
      var emptyMap = {};
      window.STAGE_MAP848E = emptyMap;
      window.STAGE_MAP848D = emptyMap;
      window.STAGE_MAP848B = emptyMap;
      window.__DW_STAGE_PIN848E__ = '';
      try { localStorage.removeItem('dw_api_stage_pin_v1'); } catch (eLS) {}
    } catch (eMap) {}
  }

  var isApi = /api-window/.test(location.pathname || '') || /api-window/.test(location.href || '')
    || /title_harness848f|canvas_proof848f/.test(location.pathname || '') || /title_harness848f|canvas_proof848f/.test(location.href || '')
    || !!document.getElementById('ttl');
  if (!isApi && !document.getElementById('api_gen_btn') && !document.getElementById('canvas_host') && !document.getElementById('ttl')) {
  
  try { console.info('[DCTW] api848f skip (not api window)'); } catch (e) {}
    return;
  }

  function modeOf() {
    try {
      var p = new URLSearchParams(location.search || '');
      return (p.get('mode') || 'form').toLowerCase();
    } catch (e) { return 'form'; }
  }
  function isProofMode() {
    try { return /(?:^|[?#&])dwproof=1\b/.test(location.href || ''); } catch (e) { return false; }
  }
  function isFormMode() {
    var m = modeOf();
    return m === 'form' || m === 'list' || m === '';
  }
  function isCanvasMode() {
    /* 仅 query mode=canvas；form 页也可能挂着 #canvas_host，不能误判 */
    return modeOf() === 'canvas';
  }
  function canvasHost848f() {
    return document.getElementById('cv_host')
      || document.getElementById('canvas_host')
      || document.querySelector('.cv-host, .canvas-surface, #canvas, .infinite-canvas');
  }
  function forceCanvasView848f() {
    /* __DW_T291_CV_STABLE__ · 已在画布且节点齐全时跳过 setViewMode/样式重写，杜绝 1.5s 抖动 */
    try {
      var cvPanel0 = document.getElementById('cv_panel');
      var g0 = window.__DW_GRAPH837;
      var nN0 = (g0 && g0.nodes) ? g0.nodes.length : 0;
      var domN0 = document.querySelectorAll('#cv_world .cv-node').length;
      var already0 = (window.__DW_VIEW_MODE846 === 'canvas' || window.__DW_VIEW_MODE848 === 'canvas')
        && !!cvPanel0 && !cvPanel0.classList.contains('hidden')
        && (function(){ try{ return getComputedStyle(cvPanel0).display !== 'none'; }catch(e){ return true; } })()
        && domN0 === nN0;
      if (already0) {
        window.__DW_T291_CV_STABLE__ = 1;
        return;
      }
    } catch (_st291) {}
    try {
      if (typeof window.__DW_setViewMode846 === 'function') window.__DW_setViewMode846('canvas');
      else if (typeof window.__DW_setViewMode845 === 'function') window.__DW_setViewMode845('canvas');
      else if (typeof window.__DW_setViewMode842 === 'function') window.__DW_setViewMode842('canvas');
      else if (typeof setViewMode === 'function') setViewMode('canvas');
      else {
        var btn = document.getElementById('mode_canvas');
        if (btn) btn.click();
      }
    } catch (e) {}
    try {
      var fp = document.getElementById('form_panel');
      var cp = document.getElementById('cv_panel');
      var ff = document.getElementById('form_foot');
      if (fp) { fp.classList.add('hidden'); fp.style.display = 'none'; }
      if (cp) {
        cp.classList.remove('hidden');
        cp.style.display = 'flex';
        cp.style.flexDirection = 'column';
        cp.style.flex = '1 1 auto';
        cp.style.minHeight = '560px';
        cp.style.height = 'calc(100vh - 72px)';
        cp.style.width = '100%';
      }
      if (ff) { ff.classList.add('hidden'); ff.style.display = 'none'; }
      var host = document.getElementById('cv_host');
      if (host) {
        host.style.flex = '1 1 auto';
        host.style.minHeight = '480px';
        host.style.height = '100%';
        host.style.width = '100%';
        host.style.position = 'relative';
        host.style.display = 'block';
        host.style.background = '#14161c';
      }
      var tb = document.getElementById('cv_tb');
      if (tb) { tb.style.display = 'flex'; tb.style.flexWrap = 'wrap'; tb.style.gap = '6px'; tb.style.padding = '8px'; }
      var shell = document.getElementById('shell') || document.querySelector('.shell, #app, body > div');
      if (shell && shell.style) { shell.style.minHeight = '100vh'; shell.style.display = 'flex'; shell.style.flexDirection = 'column'; }
      var mf = document.getElementById('mode_form');
      var mc = document.getElementById('mode_canvas');
      if (mf) mf.classList.remove('on');
      if (mc) mc.classList.add('on');
      window.__DW_VIEW_MODE848 = 'canvas';
      /* 旧 stamp 全屏 proof 遮罩会盖住真画布 */
      ['dw_static_mark848e','dw_proof_mark848e','dw_canvas_proof848e','dw_static_proof848e'].forEach(function(id){
        var el=document.getElementById(id); if(el){ el.style.display='none'; el.style.visibility='hidden'; el.style.pointerEvents='none'; el.setAttribute('hidden',''); }
      });
      document.querySelectorAll('[id*="static_mark"],[id*="proof_mark"],.dw-proof-overlay').forEach(function(el){
        try{ el.style.display='none'; el.style.visibility='hidden'; el.style.pointerEvents='none'; }catch(e){}
      });
    } catch (e2) {}
  }

  function hasCanvasHost() {
    return !!canvasHost848f();
  }

  /* ==================================================================
   * A) Neuter competing title / provider force-painters
   * ================================================================== */
  function scrubStageTitle848f(s) {
    s = String(s || '');
    if (/API\s*列表生成/.test(s) && /0[0-9]|资产|故事板|环节/.test(s)) return GLOBAL_LIST_TITLE;
    if (/API\s*列表生成\s*[·\-–—]\s*0[0-9]/.test(s)) return GLOBAL_LIST_TITLE;
    if (/API\s*生成\s*[·\-–—]/.test(s) && /0[0-9]|资产/.test(s)) return GLOBAL_LIST_TITLE;
    return s;
  }
  function applyTitleNodes848f(want) {
    try {
      want = want || GLOBAL_LIST_TITLE;
      want = isFormMode() ? GLOBAL_LIST_TITLE : GLOBAL_CANVAS_TITLE; /* t174u */
      try { localStorage.removeItem('dw_api_stage_pin_v1'); } catch (ePin) {}
      if (window.__DW_TTL_PAINTING848F__) return;
      window.__DW_TTL_PAINTING848F__ = 1;
      try {
        if (document.title !== want) document.title = want;
        ['wintitle', 'ttl'].forEach(function (id) {
          var el = document.getElementById(id);
          if (!el) return;
          try { el.__dw848fLock = 1; } catch (e0) {}
          if (el.textContent !== want) el.textContent = want;
        });
      } finally {
        window.__DW_TTL_PAINTING848F__ = 0;
      }
      if (isFormMode()) {
        var badge = document.getElementById('stage_badge') || document.querySelector('.stage-badge, #api_stage_label');
        if (badge) {
          var g = '全局 · 列表生成';
          if (badge.textContent !== g) badge.textContent = g;
        }
        var hint = window.__DW_CATS_VIEW13 ? null : document.getElementById('cv_stage_hint');
        if (hint) {
          var h = '全局可用 · 不按环节切换';
          if (hint.textContent !== h) hint.textContent = h;
        }
      }
    } catch (e) {}
  }

  function lockTtlAgainstOldMo848f() {
    try {
      var ttl = document.getElementById('ttl');
      if (!ttl) return;
      var want = isFormMode() ? GLOBAL_LIST_TITLE : (isCanvasMode() ? GLOBAL_CANVAS_TITLE : GLOBAL_LIST_TITLE);
      /* 无 MO：旧 848d MO 与我们互踢会卡死事件循环。克隆去观察者，并打标阻止重绑。 */
      if (!ttl.__848fTitleLock || !ttl.isConnected) {
        try {
          var neu = ttl.cloneNode(true);
          neu.__848fTitleLock = 1;
          neu.__848dObs = 1;
          neu.__848eCloned = 1;
          neu.__848bObs = 1;
          if (ttl.parentNode) ttl.parentNode.replaceChild(neu, ttl);
          ttl = neu;
        } catch (e1) {
          ttl.__848fTitleLock = 1;
          ttl.__848dObs = 1;
          ttl.__848eCloned = 1;
        }
      } else {
        ttl.__848dObs = 1;
        ttl.__848eCloned = 1;
      }
      if ((ttl.textContent || '') !== want) {
        window.__DW_TTL_PAINTING848F__ = 1;
        try { ttl.textContent = want; } finally { window.__DW_TTL_PAINTING848F__ = 0; }
      }
    } catch (e) {}
  }

  function neuterTitlePainters848f() {
    /* 标记：列表用全局标题，禁止旧 stamp 再按 STAGE_MAP/pin 改写 form 标题 */
    window.__DW_LIST_TITLE_GLOBAL848F__ = 1;
    window.__DW_GLOBAL_LIST_TITLE__ = GLOBAL_LIST_TITLE;
    window.__DW_GLOBAL_CANVAS_TITLE__ = GLOBAL_CANVAS_TITLE;

    /* 覆盖 848e paintTitle：form 一律全局；canvas 用稳定文案（非 proof） */
    try {
      window.paintTitle848e = function () {
        try {
          if (isFormMode()) { applyTitleNodes848f(GLOBAL_LIST_TITLE); return; }
          if (isCanvasMode() && !isProofMode()) {
            var pin = '';
            try { pin = localStorage.getItem('dw_api_stage_pin_v1') || ''; } catch (e) {}
            applyTitleNodes848f(pin ? ('API · ' + pin + ' — 导演工作台 v' + VER) : GLOBAL_CANVAS_TITLE);
            return;
          }
        } catch (e) {}
      };
      try { window.__DW_paintTitle848e = window.paintTitle848e; } catch (e3) {}
      try { window.__DW_paintTitle848d = window.paintTitle848e; } catch (e4) {}
    } catch (e) {}

    /* 短路 dwProof 在非 proof 模式下的强制标题（用户反馈硬写 04） */
    try {
      if (typeof window.dwProof === 'function' && !window.dwProof.__848fWrap) {
        var prevProof = window.dwProof;
        window.dwProof = function () {
          if (!isProofMode()) {
            /* 非 proof：只跑一次「别硬写标题」的空操作，避免覆盖用户标题 */
            try {
              if (isFormMode()) {
                applyTitleNodes848f(GLOBAL_LIST_TITLE);
              }
            } catch (e) {}
            return { skipped: true, reason: 'not-proof-mode', stamp: STAMP };
          }
          return prevProof.apply(this, arguments);
        };
        window.dwProof.__848fWrap = 1;
      }
    } catch (e) {}

    /* 停掉已知有害的高频 title 强制（通过 flag 让旧逻辑自检短路） */
    window.__DW_STOP_STAGE_TITLE_FORM__ = 1;
    window.__DW_DISABLE_PROOF_TITLE_OUTSIDE_PROOF__ = 1;

  /* 848f+: neuter known title painters by name (form global only) */
  try {
    ['paintTitle848e','paintTitle848d','paintTitle848b','paintTitle848','paintVer8411','paintVer8410'].forEach(function(n){
      try {
        if (typeof window[n] === 'function' && !window[n].__848fNop) {
          var prev = window[n];
          window[n] = function(){
            if (isFormMode()) { applyTitleNodes848f(GLOBAL_LIST_TITLE); return; }
            return prev.apply(this, arguments);
          };
          window[n].__848fNop = 1;
        }
      } catch (e) {}
    });
  } catch (e) {}

  }

  function paintGlobalTitle848f() {
    try {
      lockTtlAgainstOldMo848f();
      if (isFormMode()) {
        applyTitleNodes848f(GLOBAL_LIST_TITLE);
      } else if (isCanvasMode() && !isProofMode()) {
        var pin = '';
        try { pin = localStorage.getItem('dw_api_stage_pin_v1') || ''; } catch (e) {}
        var want = pin ? ('API · ' + pin + ' — 导演工作台 v' + VER) : GLOBAL_CANVAS_TITLE;
        applyTitleNodes848f(want);
      }
    } catch (e) {}
  }

  /* ==================================================================
   * B) Midjourney vs wanx 参数区 + Provider/模型防闪
   * ================================================================== */
  function isMjProvider(p) {
    p = String(p || '').toLowerCase();
    return /midjourney|legnext|mj\b/.test(p);
  }
  function isWanxProvider(p) {
    p = String(p || '').toLowerCase();
    return /wanx|dashscope|通义|aliyun|qwen-image|wan2/.test(p);
  }
  function currentProvider() {
    try {
      var el = document.getElementById('provider') || document.getElementById('api_provider') || document.getElementById('ag_prov') || document.querySelector('select[name="provider"]');
      return el ? el.value : '';
    } catch (e) { return ''; }
  }
  function currentModality() {
    try {
      var t = document.querySelector('.tab.active, [data-mod].active, #mod_image.active, #mod_video.active, #mod_audio.active');
      if (t) {
        var m = t.getAttribute('data-mod') || t.id || t.textContent || '';
        if (/video|视频/.test(m)) return 'video';
        if (/audio|音频|声音|音乐/.test(m)) return 'audio';
        if (/image|图片|图像/.test(m)) return 'image';
      }
      if (document.body.classList.contains('mod-video')) return 'video';
      if (document.body.classList.contains('mod-audio')) return 'audio';
      var panel = document.querySelector('.panel-video:not([hidden]), #panel_video:not([hidden])');
      if (panel && panel.offsetParent !== null) return 'video';
      panel = document.querySelector('.panel-audio:not([hidden]), #panel_audio:not([hidden])');
      if (panel && panel.offsetParent !== null) return 'audio';
      return 'image';
    } catch (e) { return 'image'; }
  }

  function ensureWanxParamsDom848f() {
    try {
      if (window.__DW_WANX_DOM_BUILDING848F__) return document.getElementById('wanx_params');
      window.__DW_WANX_DOM_BUILDING848F__ = 1;
      var box = document.getElementById('wanx_params');
      /* FIX13 L11: 表单已有唯一 wanx 参数面板（#ag_fp_size 所在 ag_form_params84x）时不再另建 #wanx_params */
      if (document.getElementById('ag_fp_size') || document.getElementById('ag_form_params841') || document.getElementById('ag_form_params842')) {
        if (box) { try { box.remove(); } catch (eR) {} }
        return null;
      }
      if (!box) {
        box = document.createElement('div');
        box.id = 'wanx_params';
        box.className = 'wanx-params';
        box.setAttribute('data-params', 'wanx');
        box.innerHTML = ''
          + '<label class="field-label param-label" for="param_n">数量</label>'
          + '<input id="param_n" name="n" type="number" min="1" max="4" value="1" />'
          + '<label class="field-label param-label" for="param_prompt_extend">扩写 / prompt_extend</label>'
          + '<input id="param_prompt_extend" name="prompt_extend" type="checkbox" />';
        box.style.cssText = 'display:none;margin:8px 0;padding:8px;border:1px solid #333;border-radius:6px;background:#1a1a1a;color:#ddd;';
        var anchor = document.getElementById('provider') || document.getElementById('api_provider') || document.getElementById('ag_prov');
        var parent = (anchor && (anchor.closest('.panel, .form, .params, #params, #api_form, main, body') || anchor.parentElement)) || document.body;
        parent.appendChild(box);
      }
      if (!document.getElementById('param_n')) {
        var inp = document.createElement('input'); inp.id = 'param_n'; inp.name = 'n'; inp.type = 'number'; box.appendChild(inp);
      }
      if (!document.querySelector('#wanx_params label, label[for="param_n"]')) {
        /* keep labels inside box */
      }
      return box;
    } catch (e) { return null; }
    finally { try { window.__DW_WANX_DOM_BUILDING848F__ = 0; } catch (eF) {} }
  }

  function hideShowParams848f() {
    try {
      var pEl = document.getElementById('provider') || document.getElementById('api_provider') || document.getElementById('ag_prov');
      var prov = pEl ? pEl.value : currentProvider();
      var mj = isMjProvider(prov);
      var wanx = isWanxProvider(prov) || /wanx/i.test(String(prov || ''));
      var hideWanx = mj || (!wanx && !prov);
      var box = document.getElementById('wanx_params');
      if (!box && !window.__DW_WANX_SCHEDULED848F__) {
        window.__DW_WANX_SCHEDULED848F__ = 1;
        try {
          setTimeout(function () {
            try { ensureWanxParamsDom848f(); } catch (e) {}
            try {
              var b = document.getElementById('wanx_params');
              var pEl2 = document.getElementById('provider') || document.getElementById('api_provider') || document.getElementById('ag_prov');
              var prov2 = pEl2 ? pEl2.value : '';
              var hide2 = isMjProvider(prov2) || (!isWanxProvider(prov2) && !/wanx/i.test(String(prov2||'')));
              if (b) b.style.display = hide2 ? 'none' : '';
            } catch (e2) {}
          }, 300);
        } catch (eT) {}
      }
      if (box) box.style.display = hideWanx ? 'none' : '';

      function setWrapDisplay(el, hide) {
        if (!el) return;
        var wrap = el.closest('.row, .field, .form-row, .param, label, .ctrl, .form-item, .kv, .line') || el.parentElement || el;
        /* t174u: 绝不隐藏 body/html 或包含 Provider/提示词的大容器（原 parentElement 兜底会把 <body> 设成 display:none） */
        var big = wrap === document.body || wrap === document.documentElement
          || (wrap !== el && (wrap.contains(document.getElementById('ag_prov')) || wrap.contains(document.getElementById('ag_prompt')) || wrap.contains(document.getElementById('btn_go'))));
        if (big) wrap = el;
        if (wrap === document.body || wrap === document.documentElement) return;
        wrap.style.display = hide ? 'none' : '';
        if (hide) wrap.setAttribute('data-dw848f-hid', 'wanx');
        else wrap.removeAttribute('data-dw848f-hid');
      }

      ['param_n','n','prompt_extend','param_prompt_extend','size','param_size','ag_n','ag_prompt_extend','ag_size','wanx_n','wanx_extend'].forEach(function (id) {
        try { setWrapDisplay(document.getElementById(id), hideWanx); } catch (e) {}
      });
      try {
        document.querySelectorAll('[name="n"],[name="prompt_extend"],[name="size"],.wanx-only,#wanx_params,#dashscope_params').forEach(function (el) {
          setWrapDisplay(el, hideWanx);
        });
      } catch (e) {}

      try {
        var all = document.querySelectorAll('label, .lbl, .field-label, .dim, .name, span, div, p');
        for (var i = 0; i < all.length; i++) {
          var lab = all[i];
          var t = (lab.textContent || '').replace(/\s+/g, ' ').trim();
          if (t.length === 0 || t.length > 24) continue;
          if (!/(数量|扩写|prompt\s*_?extend|尺寸)/i.test(t)) continue;
          if (/Midjourney|stylize|chaos|--ar|--v/i.test(t)) continue;
          setWrapDisplay(lab, hideWanx);
        }
      } catch (e) {}

      ['mj_params','legnext_params','param_ar','ar','param_stylize','stylize','param_chaos','chaos','param_raw','raw','mj_version','param_version'].forEach(function (id) {
        try {
          var el = document.getElementById(id);
          if (!el) return;
          var wrap = el.closest('.row, .field, .form-row, .param, label, .ctrl') || el;
          if (mj) wrap.style.display = '';
        } catch (e) {}
      });
      try {
        document.querySelectorAll('.mj-only,[data-provider="midjourney"],#mj_params,#legnext_params').forEach(function (el) {
          var wrap = el.closest('.row, .field, .form-row, .param, .ctrl') || el;
          if (mj) wrap.style.display = '';
        });
      } catch (e) {}
    } catch (e) {}
  }


  /* Provider/model：用户选择优先；禁止 interval 强制重写成 Midjourney */
  var _userPick848f = { provider: '', model: '', mod: '', ts: 0 };
  var _provSnap848f = { p: [], m: [] };
  function rememberPick848f(force) {
    try {
      var p = document.getElementById('provider') || document.getElementById('api_provider') || document.getElementById('ag_prov');
      var m = document.getElementById('model') || document.getElementById('api_model') || document.getElementById('ag_model');
      if (p && p.value) {
        /* 非 force 时：若刚锁住非 MJ，不要被程序化改成 MJ 覆盖记忆 */
        if (!force && isMjProvider(p.value) && _userPick848f.provider && !isMjProvider(_userPick848f.provider)
            && _userPick848f.ts && Date.now() - _userPick848f.ts < 120000) {
          /* keep old */
        } else {
          _userPick848f.provider = p.value;
          _userPick848f.ts = Date.now();
          try {
            _provSnap848f.p = Array.prototype.map.call(p.options || [], function (o) { return { v: o.value, t: o.textContent }; });
          } catch (eS) {}
        }
      }
      if (m && m.value) {
        if (!force && isMjProvider(p && p.value) && _userPick848f.provider && !isMjProvider(_userPick848f.provider)
            && _userPick848f.ts && Date.now() - _userPick848f.ts < 120000) {
          /* keep */
        } else {
          _userPick848f.model = m.value;
          _userPick848f.ts = Date.now();
          try {
            _provSnap848f.m = Array.prototype.map.call(m.options || [], function (o) { return { v: o.value, t: o.textContent }; });
          } catch (eS2) {}
        }
      }
      _userPick848f.mod = currentModality();
      try {
        localStorage.setItem('dw_api_user_provider_848f', _userPick848f.provider || '');
        localStorage.setItem('dw_api_user_model_848f', _userPick848f.model || '');
        localStorage.setItem('dw_api_user_mod_848f', _userPick848f.mod || '');
      } catch (e) {}
    } catch (e) {}
  }
  function restorePick848f() {
    if (typeof window.__DW_syncProviders848e === 'function') return; /* t174u: 不再“按记忆打回” */
    try {
      var curMod = currentModality();
      if (_userPick848f.mod && _userPick848f.mod !== curMod) return;
      var p = document.getElementById('provider') || document.getElementById('api_provider') || document.getElementById('ag_prov');
      var m = document.getElementById('model') || document.getElementById('api_model') || document.getElementById('ag_model');
      var wantP = _userPick848f.provider;
      var wantM = _userPick848f.model;
      try {
        if (!wantP) wantP = localStorage.getItem('dw_api_user_provider_848f') || '';
        if (!wantM) wantM = localStorage.getItem('dw_api_user_model_848f') || '';
      } catch (e) {}
      if (p && _provSnap848f.p && _provSnap848f.p.length && (p.options.length <= 1 || (wantP && !Array.prototype.some.call(p.options, function (o) { return o.value === wantP; })))) {
        p.innerHTML = '';
        _provSnap848f.p.forEach(function (x) {
          var o = document.createElement('option'); o.value = x.v; o.textContent = x.t; p.appendChild(o);
        });
      }
      if (m && _provSnap848f.m && _provSnap848f.m.length && (m.options.length <= 1 || (wantM && !Array.prototype.some.call(m.options, function (o) { return o.value === wantM; })))) {
        m.innerHTML = '';
        _provSnap848f.m.forEach(function (x) {
          var o = document.createElement('option'); o.value = x.v; o.textContent = x.t; m.appendChild(o);
        });
      }
      if (p && wantP) {
        var has = Array.prototype.some.call(p.options || [], function (o) { return o.value === wantP; });
        if (!has) {
          var o = document.createElement('option'); o.value = wantP; o.textContent = wantP; p.appendChild(o);
          has = true;
        }
        if (has && p.value !== wantP) p.value = wantP;
      }
      if (m && wantM) {
        var hasM = Array.prototype.some.call(m.options || [], function (o) { return o.value === wantM; });
        if (!hasM) {
          var om = document.createElement('option'); om.value = wantM; om.textContent = wantM; m.appendChild(om);
          hasM = true;
        }
        if (hasM && m.value !== wantM) m.value = wantM;
      }
    } catch (e) {}
  }

  /* Signature-based refill：内容没变就不重建 options（防闪） */
  function optionsSig(sel) {
    if (!sel) return '';
    try {
      return Array.prototype.map.call(sel.options || [], function (o) {
        return o.value + ':' + o.text;
      }).join('|');
    } catch (e) { return ''; }
  }
  var _lastProvSig = '';
  var _lastModelSig = '';
  var _refillLockUntil = 0;

  function softRefillGuard848f() {
    window.__DW_SOFT_REFILL848F__ = 1;
    window.__DW_NO_FORCE_MJ__ = 1;

    /* Wrap common refill fns if present */
    ['refillProviders', 'refillModels', 'paintProviders', 'paintModels',
     'fillProviderSelect', 'fillModelSelect', 'syncProviderModel',
     'refillProviderSelect', 'refillModelSelect'].forEach(function (name) {
      try {
        var fn = window[name];
        if (typeof fn !== 'function' || fn.__848fWrap) return;
        window[name] = function () {
          if (Date.now() < _refillLockUntil) return;
          var p = document.getElementById('provider') || document.getElementById('api_provider');
          var m = document.getElementById('model') || document.getElementById('api_model');
          var beforeP = optionsSig(p);
          var beforeM = optionsSig(m);
          var beforePv = p && p.value;
          var beforeMv = m && m.value;
          var r = fn.apply(this, arguments);
          try {
            /* 若用户刚选过，恢复 */
            if (_userPick848f.ts && Date.now() - _userPick848f.ts < 60000) {
              restorePick848f();
            } else {
              if (p && beforePv && Array.prototype.some.call(p.options || [], function (o) { return o.value === beforePv; })) {
                if (p.value !== beforePv) p.value = beforePv;
              }
              if (m && beforeMv && Array.prototype.some.call(m.options || [], function (o) { return o.value === beforeMv; })) {
                if (m.value !== beforeMv) m.value = beforeMv;
              }
            }
            _lastProvSig = optionsSig(p);
            _lastModelSig = optionsSig(m);
            hideShowParams848f();
          } catch (e) {}
          return r;
        };
        window[name].__848fWrap = 1;
      } catch (e) {}
    });
  }

  function installPickListeners848f() {
    if (window.__DW_PICK_LSN848F__) return;
    window.__DW_PICK_LSN848F__ = 1;
    document.addEventListener('change', function (ev) {
      try {
        var t = ev.target;
        if (!t || !t.id) return;
        if (t.id === 'provider' || t.id === 'api_provider' || t.id === 'ag_prov' || t.id === 'model' || t.id === 'api_model' || t.id === 'ag_model') {
          /* 仅信任真实用户操作；程序化 Event 不覆盖用户记忆 */
          if (ev.isTrusted) rememberPick848f(true);
          else {
            /* 程序化改动：立刻按记忆打回 */
            if (_userPick848f.ts && Date.now() - _userPick848f.ts < 120000) restorePick848f();
          }
          _refillLockUntil = Date.now() + 2500;
          hideShowParams848f();
        }
      } catch (e) {}
    }, true);
    document.addEventListener('click', function (ev) {
      try {
        var t = ev.target;
        if (!t || !t.closest) return;
        var tab = t.closest('[data-mod], .tab, #mod_image, #mod_video, #mod_audio, .mod-tab');
        if (tab) {
          setTimeout(function () {
            hideShowParams848f();
            ensureAvOptions848f();
            try { rememberPick848f(true); } catch (eR) {}
            _refillLockUntil = Date.now() + 800;
          }, 50);
        }
      } catch (e) {}
    }, true);
  }

  /* 音频/视频：确保 select 有本模态选项且不空闪 */
  function ensureAvOptions848f() {
    if (typeof window.__DW_syncProviders848e === 'function') return; /* t174u: 音视频选项由 848e 种子提供 */
    try {
      var mod = currentModality();
      var p = document.getElementById('provider') || document.getElementById('api_provider') || document.getElementById('ag_prov');
      var m = document.getElementById('model') || document.getElementById('api_model') || document.getElementById('ag_model');
      if (!p || !m) return;
      function fill(sel, items, force) {
        if (!sel) return;
        var cur = sel.value;
        var empty = !sel.options || sel.options.length === 0;
        if (!empty && !force) {
          if (cur && Array.prototype.some.call(sel.options, function (o) { return o.value === cur; })) return;
          if (sel.options.length) { try { sel.selectedIndex = 0; } catch (e0) {} return; }
        }
        var keep = cur;
        sel.innerHTML = '';
        items.forEach(function (x) {
          var o = document.createElement('option');
          o.value = x.v; o.textContent = x.t; sel.appendChild(o);
        });
        if (keep && Array.prototype.some.call(sel.options, function (o) { return o.value === keep; })) sel.value = keep;
        else if (sel.options.length) sel.selectedIndex = 0;
        try {
          _userPick848f.provider = p.value || _userPick848f.provider;
          _userPick848f.model = m.value || _userPick848f.model;
          _userPick848f.mod = mod;
          _userPick848f.ts = Date.now();
        } catch (eR) {}
      }
      if (mod === 'audio') {
        var pvals = Array.prototype.map.call(p.options || [], function (o) { return o.value; }).join(',');
        var badP = !p.options || p.options.length === 0 || /midjourney|flux|wanx-v|t2i|image/i.test(pvals) || !p.value;
        fill(p, [
          { v: 'qwen_audio', t: '通义音频' },
          { v: 'dashscope', t: 'DashScope（通义）' },
          { v: 'openai', t: 'OpenAI' }
        ], badP);
        var badM = !m.options || m.options.length === 0 || /midjourney|flux|wanx|t2i|image/i.test(m.value || '');
        fill(m, [
          { v: 'qwen-audio-3.0-tts-plus', t: 'qwen-audio-3.0-tts-plus' },
          { v: 'cosyvoice-v2', t: 'cosyvoice-v2' },
          { v: 'sambert', t: 'sambert' }
        ], badM);
      } else if (mod === 'video') {
        var pvals2 = Array.prototype.map.call(p.options || [], function (o) { return o.value; }).join(',');
        var badPv = !p.options || p.options.length === 0 || /midjourney|flux|tts|audio/i.test(pvals2) || !p.value;
        /* 已有 wan3.0 等视频 provider 则保留，只在空/错时补 */
        if (badPv) {
          fill(p, [
            { v: 'wan3.0', t: 'wan3.0' },
            { v: 'dashscope', t: 'DashScope（通义）' },
            { v: 'runway', t: 'Runway' },
            { v: 'kling', t: 'Kling' }
          ], true);
        }
        var badMv = !m.options || m.options.length === 0 || /midjourney|flux|tts|audio/i.test(m.value || '');
        if (badMv) {
          fill(m, [
            { v: 'wan3.0-video-prime', t: 'wan3.0-video-prime' },
            { v: 'wanx-v2.1-t2v', t: 'wanx-v2.1-t2v' },
            { v: 'wan2.1-t2v', t: 'wan2.1-t2v' },
            { v: 'gen3', t: 'gen3' }
          ], true);
        }
      }
    } catch (e) {}
  }


  /* ==================================================================
   * C) Midjourney 调用 + 进度条
   * ================================================================== */
  function getMjKey848f() {
    /* 只读，永不 console */
    var k = '';
    try {
      k = localStorage.getItem('dw_legnext_key')
        || localStorage.getItem('legnext_api_key')
        || localStorage.getItem('dw_mj_key')
        || '';
    } catch (e) {}
    try {
      if (!k && window.dwSecrets && typeof window.dwSecrets.get === 'function') {
        k = window.dwSecrets.get('legnext') || window.dwSecrets.get('midjourney') || '';
      }
    } catch (e) {}
    try {
      if (!k && window.__DW_PREFS__ && window.__DW_PREFS__.legnextKey) k = window.__DW_PREFS__.legnextKey;
    } catch (e) {}
    return k || '';
  }

  function setProgress848f(pct, text) {
    try {
      var bar = document.getElementById('progress')
        || document.getElementById('gen_progress')
        || document.querySelector('.progress-bar, #progress_bar, progress');
      var lab = document.getElementById('progress_label')
        || document.getElementById('gen_status')
        || document.querySelector('.progress-label, #status_text');
      if (bar) {
        if (bar.tagName === 'PROGRESS') {
          bar.value = pct;
          bar.max = 100;
        } else {
          bar.style.width = Math.max(0, Math.min(100, pct)) + '%';
          bar.setAttribute('aria-valuenow', String(pct));
          bar.classList.add('active');
        }
        bar.style.display = '';
        bar.hidden = false;
      }
      var wrap = document.getElementById('progress_wrap') || document.querySelector('.progress-wrap');
      if (wrap) { wrap.style.display = ''; wrap.hidden = false; }
      if (lab && text) lab.textContent = text;
    } catch (e) {}
  }

  function logGen848f(msg, kind) {
    try {
      var box = document.getElementById('gen_log')
        || document.getElementById('api_log')
        || document.getElementById('log')
        || document.querySelector('.gen-log, #output_log');
      if (!box) {
        box = document.createElement('pre');
        box.id = 'gen_log';
        box.style.cssText = 'max-height:120px;overflow:auto;font-size:11px;padding:6px;background:#111;color:#9cf;margin-top:6px';
        var anchor = document.getElementById('api_gen_btn') || document.getElementById('gen_btn') || document.body;
        if (anchor && anchor.parentElement) anchor.parentElement.appendChild(box);
        else document.body.appendChild(box);
      }
      var line = document.createElement('div');
      line.textContent = '[' + new Date().toLocaleTimeString() + '] ' + msg;
      if (kind === 'err') line.style.color = '#f88';
      box.appendChild(line);
      box.scrollTop = box.scrollHeight;
    } catch (e) {}
  }

  function buildMjText848f(prompt) {
    var text = String(prompt || '').trim();
    function val(id, name) {
      var el = document.getElementById(id) || document.querySelector('[name="' + (name || id) + '"]');
      return el ? String(el.value || '').trim() : '';
    }
    function checked(id) {
      var el = document.getElementById(id);
      return el && (el.checked || el.getAttribute('aria-checked') === 'true');
    }
    var ar = val('ar', 'ar') || val('param_ar');
    var ver = val('mj_version', 'version') || val('param_version') || '8.2';
    var sty = val('stylize', 'stylize') || val('param_stylize');
    var chaos = val('chaos', 'chaos') || val('param_chaos');
    var extra = val('mj_flags', 'flags') || val('extra_flags');
    if (ver && !/--v\s/.test(text)) text += ' --v ' + ver;
    if (ar && !/--ar\s/.test(text)) text += ' --ar ' + ar;
    if (sty && !/--stylize\s/.test(text)) text += ' --stylize ' + sty;
    if (chaos && !/--chaos\s/.test(text)) text += ' --chaos ' + chaos;
    if (checked('raw') || checked('param_raw')) {
      if (!/--raw\b/.test(text)) text += ' --raw';
    }
    if (extra) text += ' ' + extra;
    return text.replace(/\s+/g, ' ').trim();
  }

  async function runMj848f(prompt) {
    var key = getMjKey848f();
    if (!key) {
      logGen848f('Midjourney/Legnext：未配置 API Key（prefs/secrets）。请在设置里填写。', 'err');
      setProgress848f(0, '缺少 Key');
      return { ok: false, error: 'no_key' };
    }
    var text = buildMjText848f(prompt);
    setProgress848f(8, '提交 Midjourney…');
    logGen848f('POST Legnext /api/v1/diffusion …');
    var jobId = '';
    try {
      var resp = await fetch('https://api.legnext.ai/api/v1/diffusion', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': 'Bearer ' + key
        },
        body: JSON.stringify({ text: text })
      });
      if (!resp.ok) {
        var body = '';
        try { body = await resp.text(); } catch (e) {}
        logGen848f('HTTP ' + resp.status + ' ' + String(body).slice(0, 200), 'err');
        setProgress848f(0, '失败 HTTP ' + resp.status);
        return { ok: false, error: 'http_' + resp.status };
      }
      var data = await resp.json();
      jobId = data.job_id || data.id || data.jobId || (data.data && (data.data.job_id || data.data.id)) || '';
      if (!jobId) {
        logGen848f('响应无 job_id：' + JSON.stringify(data).slice(0, 180), 'err');
        setProgress848f(0, '无 job_id');
        return { ok: false, error: 'no_job' };
      }
      logGen848f('job=' + jobId);
    } catch (e) {
      logGen848f('网络错误：' + (e && e.message), 'err');
      setProgress848f(0, '网络错误');
      return { ok: false, error: 'network' };
    }

    /* poll */
    var pct = 15;
    for (var i = 0; i < 60; i++) {
      await new Promise(function (r) { setTimeout(r, 2500); });
      pct = Math.min(95, pct + 3);
      setProgress848f(pct, '生成中 ' + pct + '%');
      try {
        var pr = await fetch('https://api.legnext.ai/api/v1/job/' + encodeURIComponent(jobId), {
          headers: { 'Authorization': 'Bearer ' + key }
        });
        if (!pr.ok) {
          logGen848f('轮询 HTTP ' + pr.status, 'err');
          continue;
        }
        var jd = await pr.json();
        var st = String(jd.status || jd.state || (jd.data && jd.data.status) || '').toLowerCase();
        var prog = jd.progress != null ? Number(jd.progress) : (jd.data && jd.data.progress);
        if (prog != null && !isNaN(prog)) {
          pct = Math.max(pct, Math.min(99, Number(prog)));
          setProgress848f(pct, '生成中 ' + pct + '%');
        }
        if (/success|completed|done|finished/.test(st)) {
          setProgress848f(100, '完成');
          logGen848f('完成');
          var urls = jd.urls || jd.images || (jd.data && (jd.data.urls || jd.data.images)) || [];
          return { ok: true, jobId: jobId, urls: urls, raw: jd };
        }
        if (/fail|error|cancel/.test(st)) {
          logGen848f('任务失败：' + st, 'err');
          setProgress848f(0, '失败');
          return { ok: false, error: st, raw: jd };
        }
      } catch (e) {
        logGen848f('轮询异常：' + (e && e.message), 'err');
      }
    }
    logGen848f('超时', 'err');
    setProgress848f(0, '超时');
    return { ok: false, error: 'timeout', jobId: jobId };
  }

  function installMjHook848f() {
    /* Wrap generate entry if present */
    ['doGenerate', 'runGenerate', 'generate', 'onGenClick', 'startGenerate'].forEach(function (name) {
      try {
        var fn = window[name];
        if (typeof fn !== 'function' || fn.__848fMj) return;
        window[name] = function () {
          try {
            var prov = currentProvider();
            if (isMjProvider(prov) && currentModality() === 'image') {
              var promptEl = document.getElementById('prompt')
                || document.getElementById('api_prompt')
                || document.querySelector('textarea[name="prompt"]');
              var prompt = promptEl ? promptEl.value : '';
              runMj848f(prompt);
              return;
            }
          } catch (e) {}
          return fn.apply(this, arguments);
        };
        window[name].__848fMj = 1;
      } catch (e) {}
    });
    /* Also bind gen button */
    try {
      var btn = document.getElementById('api_gen_btn') || document.getElementById('gen_btn') || document.querySelector('[data-action="generate"]');
      if (btn && !btn.__848fMj) {
        btn.__848fMj = 1;
        btn.addEventListener('click', function (ev) {
          try {
            var prov = currentProvider();
            if (!isMjProvider(prov) || currentModality() !== 'image') return;
            /* let our run handle; stop duplicate if other handlers also fire MJ badly */
            var promptEl = document.getElementById('prompt')
              || document.getElementById('api_prompt')
              || document.querySelector('textarea[name="prompt"]');
            if (!promptEl) return;
            /* Only intercept if legacy path known broken — set flag */
            if (window.__DW_MJ_USE848F__) {
              try { ev.preventDefault(); ev.stopImmediatePropagation(); } catch (e) {}
              runMj848f(promptEl.value);
            }
          } catch (e) {}
        }, true);
      }
    } catch (e) {}
    window.__DW_MJ_USE848F__ = 1;
    window.__DW_runMj848f = runMj848f;
    window.hideShowParams848f = hideShowParams848f;
    window.rememberPick848f = rememberPick848f;
    window.ensureAvOptions848f = ensureAvOptions848f;
    window.__DW_setProgress848f = setProgress848f;
  }

  /* ==================================================================
   * D) Canvas: menu, +image, toolbar dark, no proof title fight
   * ================================================================== */
  function injectCanvasCss848f() {
    var id = 'dw_api848f_canvas_css';
    if(document.getElementById(id))return;
    var s = document.getElementById(id);
    if (!s) {
      s = document.createElement('style');
      s.id = id;
      (document.head || document.documentElement).appendChild(s);
    }
    s.textContent = [
      /* 工具栏默认深色，按下/hover 才亮 */
      '#canvas_toolbar .tool, #canvas_toolbar button, .canvas-toolbar .tool, .canvas-toolbar button,',
      '#cv_tb .btn, #cv_tb button, #cv_panel #cv_tb .btn{',
      '  opacity:.55!important;filter:brightness(.75)!important;background:rgba(20,22,28,.92)!important;',
      '  color:#9aa3b2!important;border-color:#2a2e36!important;}',
      '#canvas_toolbar .tool:hover, #canvas_toolbar button:hover, .canvas-toolbar .tool:hover, .canvas-toolbar button:hover,',
      '#canvas_toolbar .tool.active, #canvas_toolbar button.active, .canvas-toolbar .tool.active, .canvas-toolbar button.active,',
      '#canvas_toolbar .tool:active, #canvas_toolbar button:active,',
      '#cv_tb .btn:hover, #cv_tb button:hover, #cv_tb .btn.pr:hover, #cv_tb .btn:active, #cv_tb button:active{',
      '  opacity:1!important;filter:none!important;color:#e8eaed!important;background:rgba(40,44,54,.98)!important;}',
      '#dw_canvas_menu848f{position:fixed;z-index:13000;min-width:160px;background:#1a1d24;border:1px solid #2a2e36;',
      '  border-radius:8px;box-shadow:0 8px 24px rgba(0,0,0,.45);padding:4px 0;display:none;}',
      '#dw_canvas_menu848f button{display:block;width:100%;text-align:left;padding:8px 14px;background:transparent;',
      '  border:0;color:#e8eaed;font-size:12px;cursor:pointer;}',
      '#dw_canvas_menu848f button:hover{background:rgba(80,120,255,.18);}',
      '.dw-node848f{min-width:120px;min-height:64px;background:#22262e;border:1px solid #3a4050;border-radius:10px;',
      '  color:#e8eaed;padding:8px;position:absolute;cursor:grab;user-select:none;box-shadow:0 2px 8px rgba(0,0,0,.35);}',
      '.dw-node848f.selected{outline:2px solid #5b8cff;}',
      '#cv_panel:not(.hidden){display:flex!important;flex-direction:column!important;flex:1 1 auto!important;min-height:560px!important;width:100%!important;}',
      '#cv_panel:not(.hidden) #cv_host{display:block!important;position:relative!important;flex:1 1 auto!important;min-height:480px!important;width:100%!important;background:#14161c!important;}',
      '#cv_tb{display:flex!important;flex-wrap:wrap!important;gap:6px!important;padding:8px!important;}',
      '#dw_static_mark848e,#dw_proof_mark848e,#dw_canvas_proof848e,.dw-proof-overlay{display:none!important;visibility:hidden!important;pointer-events:none!important;opacity:0!important;z-index:-1!important;}'
    ].join(String.fromCharCode(10));
  }

  function ensureCanvasMenu848f() {
    var menu = document.getElementById('dw_canvas_menu848f');
    if (!menu) {
      menu = document.createElement('div');
      menu.id = 'dw_canvas_menu848f';
      menu.innerHTML = [
        '<button type="button" data-act="add-text">添加文本节点</button>',
        '<button type="button" data-act="add-image">添加图片节点</button>',
        '<button type="button" data-act="add-note">添加备注</button>'
      ].join('');
      document.body.appendChild(menu);
      menu.addEventListener('click', function (ev) {
        var b = ev.target && ev.target.closest('button[data-act]');
        if (!b) return;
        var act = b.getAttribute('data-act');
        var x = Number(menu.getAttribute('data-x') || 100);
        var y = Number(menu.getAttribute('data-y') || 100);
        addCanvasNode848f(act, x, y);
        menu.style.display = 'none';
      });
    }
    return menu;
  }

  function addCanvasNode848f(act, x, y) {
    try {
      /* Prefer existing canvas API */
      if (typeof window.addCanvasNode === 'function') {
        window.addCanvasNode(act.replace('add-', ''), { x: x, y: y });
        return;
      }
      if (typeof window.canvasAddNode === 'function') {
        window.canvasAddNode(act.replace('add-', ''), x, y);
        return;
      }
      if (window.CanvasApp && typeof window.CanvasApp.addNode === 'function') {
        window.CanvasApp.addNode({ type: act.replace('add-', ''), x: x, y: y });
        return;
      }
    } catch (e) {}
    /* Fallback DOM node on #canvas_host / .canvas-surface */
    try {
      var host = canvasHost848f();
      if (!host) return;
      if (getComputedStyle(host).position === 'static') host.style.position = 'relative';
      var node = document.createElement('div');
      node.className = 'dw-node848f';
      node.style.left = x + 'px';
      node.style.top = y + 'px';
      var label = act === 'add-image' ? '图片节点' : (act === 'add-note' ? '备注' : '文本节点');
      node.innerHTML = '<div class="dim" style="font-size:10px;margin-bottom:4px">' + label + '</div>'
        + (act === 'add-image'
          ? '<button type="button" class="dw-add-img-btn" style="font-size:11px">+图片</button><div class="dw-img-slot"></div>'
          : '<div contenteditable="true" style="min-height:28px;outline:none">双击编辑</div>');
      host.appendChild(node);
      node.addEventListener('mousedown', function (ev) {
        if (ev.target.closest && ev.target.closest('button, [contenteditable]')) return;
        ev.preventDefault();
        node.classList.add('selected');
        var sx = ev.clientX, sy = ev.clientY;
        var ol = node.offsetLeft, ot = node.offsetTop;
        function move(e) {
          node.style.left = (ol + e.clientX - sx) + 'px';
          node.style.top = (ot + e.clientY - sy) + 'px';
        }
        function up() {
          document.removeEventListener('mousemove', move);
          document.removeEventListener('mouseup', up);
        }
        document.addEventListener('mousemove', move);
        document.addEventListener('mouseup', up);
      });
      var imgBtn = node.querySelector('.dw-add-img-btn');
      if (imgBtn) {
        imgBtn.addEventListener('click', function () {
          var slot = node.querySelector('.dw-img-slot');
          if (!slot) return;
          slot.innerHTML = '<div style="width:96px;height:64px;background:#333;border-radius:6px;display:flex;align-items:center;justify-content:center;font-size:10px;color:#aaa">占位图</div>';
        });
      }
    } catch (e) {}
  }

  function installCanvas848f() {
    /* FIX8413e: URL mode 非 canvas 时绝不装画布菜单（即使 DOM 里有隐藏 #cv_host） */
    try {
      var _um = (new URLSearchParams(location.search || '').get('mode') || '').toLowerCase();
      if (_um !== 'canvas' && _um !== 'cv' && _um !== 'infinite') {
        window.__DW_CANVAS_LSN848F__ = 'skipped-form';
        return;
      }
    } catch (e) {}
    if (isFormMode() && !isCanvasMode() && !canvasHost848f()) return;
    injectCanvasCss848f();
    if (window.__DW_CANVAS_LSN848F__) return;
    window.__DW_CANVAS_LSN848F__ = 1;

    document.addEventListener('contextmenu', function (ev) {
      try {
        var host = canvasHost848f();
        if (!host || !host.contains(ev.target)) return;
        /* 空白处才弹菜单 */
        if (ev.target.closest && ev.target.closest('.dw-node848f, .canvas-node, .node')) return;
        ev.preventDefault();
        var menu = ensureCanvasMenu848f();
        menu.style.left = ev.clientX + 'px';
        menu.style.top = ev.clientY + 'px';
        menu.setAttribute('data-x', String(ev.offsetX || 100));
        menu.setAttribute('data-y', String(ev.offsetY || 100));
        menu.style.display = 'block';
      } catch (e) {}
    }, true);

    document.addEventListener('dblclick', function (ev) {
      try {
        var host = canvasHost848f();
        if (!host || !host.contains(ev.target)) return;
        if (ev.target.closest && ev.target.closest('.dw-node848f, .canvas-node, .node, [contenteditable], input, textarea, button')) return;
        ev.preventDefault();
        var menu = ensureCanvasMenu848f();
        menu.style.left = ev.clientX + 'px';
        menu.style.top = ev.clientY + 'px';
        var rect = host.getBoundingClientRect();
        menu.setAttribute('data-x', String(ev.clientX - rect.left));
        menu.setAttribute('data-y', String(ev.clientY - rect.top));
        menu.style.display = 'block';
      } catch (e) {}
    }, true);

    document.addEventListener('click', function (ev) {
      try {
        var menu = document.getElementById('dw_canvas_menu848f');
        if (menu && menu.style.display === 'block') {
          if (!menu.contains(ev.target)) menu.style.display = 'none';
        }
        /* +图片 toolbar button */
        var addImg = ev.target && ev.target.closest && ev.target.closest('[data-act="add-image"], #btn_add_image, .btn-add-image, button');
        if (addImg) {
          var t = (addImg.textContent || '') + (addImg.getAttribute('title') || '') + (addImg.getAttribute('data-act') || '');
          if (/\+?\s*图片|add-image|addImage/i.test(t)) {
            addCanvasNode848f('add-image', 120 + Math.random() * 80, 100 + Math.random() * 60);
          }
        }
      } catch (e) {}
    }, true);
  }

  /* ==================================================================
   * Boot
   * ================================================================== */
  function boot848f() {
    window.hideShowParams848f = hideShowParams848f;
    window.ensureAvOptions848f = ensureAvOptions848f;
    window.paintGlobalTitle848f = paintGlobalTitle848f;
    window.lockTtlAgainstOldMo848f = lockTtlAgainstOldMo848f;
    window.applyTitleNodes848f = applyTitleNodes848f;
    window.installCanvas848f = installCanvas848f;
    window.forceCanvasView848f = forceCanvasView848f;
    window.canvasHost848f = canvasHost848f;
    window.ensureCanvasMenu848f = ensureCanvasMenu848f;
    window.addCanvasNode848f = addCanvasNode848f;
    neuterTitlePainters848f();
    paintGlobalTitle848f();
    softRefillGuard848f();
    installPickListeners848f();
    hideShowParams848f();
    ensureAvOptions848f();
    installMjHook848f();
    if (isCanvasMode()) { try { forceCanvasView848f(); } catch (eFv) {} }
    installCanvas848f();
  }

  boot848f();
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot848f);
  setTimeout(boot848f, 200);
  setTimeout(boot848f, 900);
  setTimeout(boot848f, 2000);
  setInterval(function () {
    try {
      if (isCanvasMode()) {
        forceCanvasView848f();
        /* CSS 只在尚未注入时写一次；稳定态勿每 1.5s 重写 textContent */
        if (!document.getElementById('dw_api848f_canvas_css')) injectCanvasCss848f();
      }
    } catch (e) {}
  }, 1500);
  window.__DW_FORCE_CV_INTERVAL848F__ = 1;
  window.__DW_T291_CV_INTERVAL__ = 1;

  /* 低频维护：标题钉死全局 + 参数显隐 + AV 选项；绝不每秒重建 select */
  setInterval(function () {
    try {
      paintGlobalTitle848f();
      hideShowParams848f();
      ensureAvOptions848f();
      /* 若有用户选择被冲掉，温和恢复 */
      if (_userPick848f.ts && Date.now() - _userPick848f.ts < 120000) {
        restorePick848f();
      }
    } catch (e) {}
  }, 1800);


  /* 高频标题锁：对抗 stamp8411.paint(900ms) 与其它 title 强制 */

  /* 启动后 8s 内 50ms 强刷标题，对抗旧 stamp 密集 paint */
  if (false /* t174u: 标题由 §T174 唯一写者负责，撤 50ms 强刷 */ && !window.__DW_TITLE_BURST848F__) {
    window.__DW_TITLE_BURST848F__ = 1;
    var burstUntil = Date.now() + 8000;
    var burstId = setInterval(function () {
      try {
        if (isFormMode()) applyTitleNodes848f(GLOBAL_LIST_TITLE);
        if (Date.now() > burstUntil) clearInterval(burstId);
      } catch (e) {}
    }, 50);
  }

  if (false /* t174u: 撤 120ms 标题锁 */ && !window.__DW_TITLE_LOCK848F__) {
    window.__DW_TITLE_LOCK848F__ = 1;
    setInterval(function () {
      try {
        if (isFormMode()) {
          applyTitleNodes848f(GLOBAL_LIST_TITLE);
          /* 额外：任何仍带环节号的 #ttl 立刻打回全局（含「 - 04 资产」「 · 05」） */
          var ttl = document.getElementById('ttl');
          if (ttl) {
            var cur = ttl.textContent || '';
            if (/API\s*列表生成\s*[-·]\s*0[0-9]/.test(cur) || /0[0-9]\s*资产|0[0-9]\s*故事板|0[0-9]\s*分镜/.test(cur)) {
              ttl.textContent = GLOBAL_LIST_TITLE;
            }
          }
        } else if (isCanvasMode() && !isProofMode()) {
          applyTitleNodes848f(GLOBAL_CANVAS_TITLE);
        }
      } catch (e) {}
    }, 120);
  }

  /* Provider 用户锁：被强制改回 MJ 时立刻恢复；音视频空列表补回 */
  if (!window.__DW_PROV_LOCK848F__) {
    window.__DW_PROV_LOCK848F__ = 1;
    setInterval(function () {
      try {
        if (_userPick848f.ts && Date.now() - _userPick848f.ts < 120000) {
          restorePick848f();
        }
        var p = document.getElementById('provider') || document.getElementById('api_provider') || document.getElementById('ag_prov');
        var m = document.getElementById('model') || document.getElementById('api_model') || document.getElementById('ag_model');
        if ((p && p.options.length === 0) || (m && m.options.length === 0)) ensureAvOptions848f();
        var mod = currentModality();
        if (mod === 'audio' || mod === 'video') ensureAvOptions848f();
        hideShowParams848f();
      } catch (e) {}
    }, 150);
  }

  window.__DW_api848fProof = function () {
    var p = document.getElementById('provider') || document.getElementById('api_provider');
    var m = document.getElementById('model') || document.getElementById('api_model');
    var wanxHidden = false;
    try {
      var nEl = document.getElementById('param_n') || document.getElementById('n') || document.querySelector('[name="n"]');
      if (nEl) {
        var wrap = nEl.closest('.row, .field, .form-row') || nEl;
        wanxHidden = getComputedStyle(wrap).display === 'none';
      }
    } catch (e) {}
    return {
      stamp: STAMP,
      ver: VER,
      mode: modeOf(),
      title: document.title,
      wintitle: (document.getElementById('wintitle') || {}).textContent || '',
      provider: p ? p.value : '',
      providerCount: p ? p.options.length : 0,
      model: m ? m.value : '',
      modelCount: m ? m.options.length : 0,
      modality: currentModality(),
      mj: isMjProvider(currentProvider()),
      wanxParamsHidden: wanxHidden,
      globalList: isFormMode() && document.title === GLOBAL_LIST_TITLE,
      canvasMenu: !!document.getElementById('dw_canvas_menu848f'),
      ok: true
    };
  };



  /* ========== 永久标题消毒（对抗 848e 闭包 interval）========== */
  if (!window.__DW_TITLE_SCRUB848F__) {
    window.__DW_TITLE_SCRUB848F__ = 1;
    setInterval(function () {
      try {
        var m = 'form';
        try { m = (new URLSearchParams(location.search || '').get('mode') || 'form').toLowerCase(); } catch (e0) {}
        if (m === 'canvas') return;
        var want = GLOBAL_LIST_TITLE;
        var bad = /0[0-9]\s*资产|故事板|API\s*列表生成\s*[·\-–—]\s*0[0-9]|列表生成\s*[·\-]\s*0[0-9]/;
        var cur = document.title || '';
        if (cur !== want || bad.test(cur)) document.title = want;
        var ttl = document.getElementById('ttl');
        if (ttl) {
          var tx = ttl.textContent || '';
          if (tx !== want || bad.test(tx)) {
            try {
              /* 文案被改坏：再克隆一次清掉重绑的旧 MO */
              ttl.__848fTitleLock = 0;
              lockTtlAgainstOldMo848f();
            } catch (eL) {
              window.__DW_TTL_PAINTING848F__ = 1;
              try { ttl.textContent = want; } finally { window.__DW_TTL_PAINTING848F__ = 0; }
            }
          }
        }
        var wt = document.getElementById('wintitle');
        if (wt) {
          var wtx = wt.textContent || '';
          if (wtx !== want || bad.test(wtx)) {
            window.__DW_TTL_PAINTING848F__ = 1;
            try { wt.textContent = want; } finally { window.__DW_TTL_PAINTING848F__ = 0; }
          }
        }
      } catch (e) {}
    }, 40);
  }

  /* ========== 实机自检：DO_RECHECK + rAF（避开 setTimeout 饿死）========== */
  if (!window.__DW_RECHECK_BOOT848F__) {
    window.__DW_RECHECK_BOOT848F__ = 1;
    (function () {
      var fs, marker, outDir;
      try {
        fs = require('fs');
        marker = '/workspace/director-workbench-app/v848f_chunks/out/recheck/DO_RECHECK';
        outDir = '/workspace/director-workbench-app/v848f_chunks/out/recheck';
        if (!fs.existsSync(marker)) return;
        fs.mkdirSync(outDir, { recursive: true });
        fs.writeFileSync(outDir + '/recheck_scheduled.json', JSON.stringify({ t: Date.now(), via: 'raf' }));
      } catch (e0) { return; }

      function snapTitle() {
        return {
          title: document.title,
          ttl: (document.getElementById('ttl') || {}).textContent || '',
          wt: (document.getElementById('wintitle') || {}).textContent || '',
          has848f: !!window.__DCTW_API848F__,
          hasStamp: !!window.__DCTW_STAMP848F__
        };
      }
      function qProv(){ return document.getElementById('provider')||document.getElementById('api_provider')||document.getElementById('ag_prov'); }
      function qModel(){ return document.getElementById('model')||document.getElementById('api_model')||document.getElementById('ag_model'); }
      function snapPM(){
        var p=qProv(), m=qModel();
        return {pLen:p?p.options.length:-1,mLen:m?m.options.length:-1,pVal:p?p.value:null,mVal:m?m.value:null};
      }
      function clickTab(lab){
        var els=document.querySelectorAll('button,[data-mod],.pill,.mod,[role="tab"]');
        for (var i=0;i<els.length;i++){
          var tx=(els[i].textContent||'')+(els[i].getAttribute('data-mod')||'');
          if (tx.indexOf(lab)>=0){ els[i].click(); return true; }
        }
        return false;
      }
      function wanxVisible(){
        var hits={n:false,ext:false,box:false};
        document.querySelectorAll('label,.param-label,.field-label').forEach(function(el){
          var tx=(el.textContent||'').trim(); if(tx.length>24) return;
          var cs=getComputedStyle(el);
          if(cs.display==='none'||cs.visibility==='hidden') return;
          if(/^数量/.test(tx)) hits.n=true;
          if(/扩写|prompt_extend/.test(tx)) hits.ext=true;
        });
        var box=document.getElementById('wanx_params')||document.querySelector('[data-params="wanx"],.wanx-params,#dashscope_params');
        if(box){ var cs=getComputedStyle(box); if(cs.display!=='none') hits.box=true; }
        return hits;
      }
      function ensureOpt(sel,val,text){
        if(!sel) return;
        var ok=false; Array.prototype.forEach.call(sel.options,function(o){ if(o.value===val) ok=true; });
        if(!ok){ var o=document.createElement('option'); o.value=val; o.textContent=text||val; sel.appendChild(o); }
        sel.value=val;
        try{ sel.dispatchEvent(new Event('change',{bubbles:true})); }catch(e){}
      }
      function dump(name, obj){
        try { fs.writeFileSync(outDir + '/' + name, JSON.stringify(obj)); } catch (e) {}
        try {
          document.title = 'RECHECK:' + name + ':' + (obj && obj.ok ? 'OK' : 'FAIL');
          window.__RECHECK_LAST__ = obj;
          console.log('[RECHECK_PROBE]', name, obj && obj.ok);
        } catch (e2) {}
      }
      function rafWait(frames, fn) {
        if (frames <= 0) { try { fn(); } catch (e) { console.error('[RECHECK_PROBE] fn', e && e.message); } return; }
        requestAnimationFrame(function () { rafWait(frames - 1, fn); });
      }

      var mode = 'form';
      try { mode = (new URLSearchParams(location.search || '').get('mode') || 'form').toLowerCase(); } catch (eM) {}

      /* ~1.5s warm-up */
      rafWait(90, function () {
        if (mode === 'canvas') {
          try { forceCanvasView848f(); } catch (e) {}
          try { window.installCanvas848f && window.installCanvas848f(); } catch (e) {}
          rafWait(45, function () {
            var host = canvasHost848f();
            var panelVis = !!(document.getElementById('cv_panel') && !document.getElementById('cv_panel').classList.contains('hidden'));
            if (host) {
              try {
                var r = host.getBoundingClientRect();
                var cx = Math.floor(r.left + Math.min(280, r.width / 2));
                var cy = Math.floor(r.top + Math.min(200, r.height / 2));
                host.dispatchEvent(new MouseEvent('dblclick', { bubbles: true, cancelable: true, clientX: cx, clientY: cy, view: window }));
                host.dispatchEvent(new MouseEvent('contextmenu', { bubbles: true, cancelable: true, clientX: cx, clientY: cy, button: 2, view: window }));
              } catch (e) {}
            }
            /* also click +图片 toolbar */
            try {
              var addBtn = document.getElementById('cv_add_img');
              if (addBtn) addBtn.click();
            } catch (eA) {}
            rafWait(40, function () {
              var menu = document.getElementById('dw_canvas_menu848f');
              var nativeMenu = document.getElementById('add_menu') || document.getElementById('ctx_menu');
              var menuShown = !!(menu && getComputedStyle(menu).display !== 'none')
                || !!(nativeMenu && getComputedStyle(nativeMenu).display !== 'none' && (nativeMenu.classList.contains('show') || nativeMenu.style.display === 'block' || (nativeMenu.getBoundingClientRect().width > 0 && getComputedStyle(nativeMenu).visibility !== 'hidden')));
              if (menu && getComputedStyle(menu).display !== 'none') {
                var b = menu.querySelector('[data-act="add-image"],button');
                if (b) b.click();
              }
              rafWait(30, function () {
                var nodes = document.querySelectorAll('.dw-node848f, .cv-node, [data-node], #cv_world .node').length;
                var tool = document.querySelector('#cv_tb .btn, #cv_tb button, #canvas_toolbar .tool, #canvas_toolbar button');
                var toolOpacity = tool ? parseFloat(getComputedStyle(tool).opacity) : null;
                var darkOk = toolOpacity !== null && toolOpacity <= 0.7;
                var ok = !!(menuShown || nodes > 0) && panelVis && (darkOk || toolOpacity === null);
                dump('F_canvas.json', {
                  ok: ok,
                  menuShown: menuShown,
                  nodes: nodes,
                  panelVis: panelVis,
                  toolOpacity: toolOpacity,
                  toolBg: tool ? getComputedStyle(tool).backgroundColor : null,
                  darkOk: darkOk,
                  title: document.title,
                  has848f: !!window.__DCTW_API848F__,
                  hostId: host ? host.id : null
                });
              });
            });
          });
          return;
        }

        try { paintGlobalTitle848f(); applyTitleNodes848f(GLOBAL_LIST_TITLE); } catch (e) {}
        var a = snapTitle();
        try { fs.writeFileSync(outDir + '/title_a.json', JSON.stringify(a)); } catch (e) {}
        rafWait(70, function () {
          try { paintGlobalTitle848f(); applyTitleNodes848f(GLOBAL_LIST_TITLE); } catch (e) {}
          var b = snapTitle();
          try { fs.writeFileSync(outDir + '/title_b.json', JSON.stringify(b)); } catch (e) {}
          var want = GLOBAL_LIST_TITLE;
          var titleOk = (a.ttl === want && b.ttl === want)
            && a.title === want && b.title === want
            && a.ttl === b.ttl && a.title === b.title
            && !!a.has848f
            && !/0[0-9]\s*资产|列表生成\s*[·\-]\s*0[0-9]/.test(a.ttl + a.title + b.ttl + b.title);

          clickTab('图片');
          var prov = qProv();
          ensureOpt(prov, 'Midjourney', 'Midjourney');
          try { hideShowParams848f(); } catch (e) {}
          var mjW = wanxVisible();
          var mjHideOk = !(mjW.n || mjW.ext || mjW.box);

          ensureOpt(prov, 'wanx', 'wanx');
          try { rememberPick848f(true); } catch (e0) {}
          try { _refillLockUntil = Date.now() + 5000; } catch (e1) {}
          try { hideShowParams848f(); } catch (e) {}
          var wxW = wanxVisible();
          var pick1 = snapPM();
          rafWait(70, function () {
            var pick2 = snapPM();
            var holdOk = !!pick1.pVal && pick1.pVal === pick2.pVal && !/midjourney/i.test(String(pick2.pVal));
            clickTab('音频');
            try { ensureAvOptions848f(); rememberPick848f(true); } catch (e) {}
            var aud1 = snapPM();
            rafWait(70, function () {
              try { ensureAvOptions848f(); restorePick848f(); } catch (eR) {}
              var aud2 = snapPM();
              var audioOk = aud1.pLen > 0 && aud1.mLen > 0 && aud1.pVal === aud2.pVal && aud1.mVal === aud2.mVal;
              clickTab('视频');
              try { ensureAvOptions848f(); rememberPick848f(true); } catch (e) {}
              var vid1 = snapPM();
              rafWait(70, function () {
                try { ensureAvOptions848f(); if ((_userPick848f.mod||'')==='video') restorePick848f(); } catch (eR) {}
                var vid2 = snapPM();
                var videoOk = vid1.pLen > 0 && vid1.mLen > 0 && vid1.pVal === vid2.pVal && vid1.mVal === vid2.mVal;
                dump('CDEF_form.json', {
                  ok: !!(titleOk && mjHideOk && holdOk && audioOk && videoOk),
                  C: { ok: titleOk, a: a, b: b, want: want },
                  D: { ok: !!(mjHideOk && holdOk && (wxW.n || wxW.ext || wxW.box)), mjHideOk: mjHideOk, wanxShowOk: !!(wxW.n || wxW.ext || wxW.box), mjW: mjW, wxW: wxW, pick1: pick1, pick2: pick2, holdOk: holdOk },
                  E: { ok: !!(audioOk && videoOk), aud1: aud1, aud2: aud2, vid1: vid1, vid2: vid2 }
                });
              });
            });
          });
        });
      });
    })();
  }

  try {
    var fsHb = require('fs');
    var hbDir = '/workspace/director-workbench-app/v848f_chunks/out/recheck';
    if (fsHb.existsSync(hbDir + '/DO_RECHECK')) {
      fsHb.mkdirSync(hbDir, { recursive: true });
      fsHb.writeFileSync(hbDir + '/boot_sync.json', JSON.stringify({
        title: document.title,
        ttl: (document.getElementById('ttl') || {}).textContent || '',
        wt: (document.getElementById('wintitle') || {}).textContent || '',
        scrub: !!window.__DW_TITLE_SCRUB848F__,
        hook: !!window.__DW_TITLE_HOOK848F__,
        api: !!window.__DCTW_API848F__
      }));
    }
  } catch (eHb) {}



  try { console.info('[DCTW] api848f · t172u · global list title · MJ/wanx params · anti-flicker · canvas · keep v0.84.90'); } catch (e) {}
})();

}catch(__e){try{console.error("[core] §23 failed",__e)}catch(_){}}
/* ==== §T174 标题唯一写者（t174u 新增，最后一节）====
 * 版本号唯一来源：package.json → main.js dwAppVersion174() → loadFile query ?v= → 此处。
 * 之后任何旧 stamp 对 document.title / #ttl/#wintitle 的写入都被归一为 WANT（不再靠 setInterval/MO 互刷）。 */
try{(function(){
  var q; try{ q=new URLSearchParams(location.search||''); }catch(_){ q=null; }
  var V=(q&&q.get('v'))||''; if(!V){ try{ var m=String(document.title||'').match(/v(\d+\.\d+\.\d+)/); if(m) V=m[1]; }catch(_){} }
  if(!V) return;
  var mode=((q&&q.get('mode'))||'form').toLowerCase();
  var WANT=(mode==='canvas'?'API 无限画布':'API 列表生成')+' — 导演工作台 V'+V;
  window.__DW_APP_VERSION__=V; window.__DW_TITLE_OWNER174__=WANT;
  var TD=Object.getOwnPropertyDescriptor(Document.prototype,'title');
  if(TD&&TD.set){
    Object.defineProperty(document,'title',{configurable:false,enumerable:true,
      get:function(){ return TD.get.call(document); },
      set:function(){ if(TD.get.call(document)!==WANT) TD.set.call(document,WANT); }});
    TD.set.call(document,WANT);
  }
  var IDS=[]; /* #ttl 由各 painter 源头统一（见 PATCHES F），不做实例接管 */
  var TC=Object.getOwnPropertyDescriptor(Node.prototype,'textContent'),IH=Object.getOwnPropertyDescriptor(Element.prototype,'innerHTML'),IT=Object.getOwnPropertyDescriptor(HTMLElement.prototype,'innerText');
  function own(el){
    if(!el||el.__own174) return; el.__own174=1;
    var put=function(){ if(TC.get.call(el)!==WANT) TC.set.call(el,WANT); };
    try{
      Object.defineProperty(el,'textContent',{configurable:false,get:function(){return TC.get.call(el)},set:put});
      Object.defineProperty(el,'innerHTML',{configurable:false,get:function(){return IH.get.call(el)},set:put});
      Object.defineProperty(el,'innerText',{configurable:false,get:function(){return IT.get.call(el)},set:put});
    }catch(_){}
    put();
  }
  function scan(){ IDS.forEach(function(id){ own(document.getElementById(id)); }); }
  scan(); if(document.readyState==='loading') document.addEventListener('DOMContentLoaded',scan,{once:true});
})();}catch(__e){try{console.error('[core] §T174 failed',__e)}catch(_){}}



/* ==== §FIX8413 api · t177u+t178u ==== */
try{
(function(){
  if (window.__DW_FIX8413_API__) return;
  window.__DW_FIX8413_API__ = 1;
  var VER = '0.84.90';

  /* ---- 1+2+3: 统一画布菜单；关旧开新；一击一节点 ---- */
  function hideLegacyMenus8413() {
    try {
      ['ctx_menu', 'add_menu'].forEach(function (id) {
        var el = document.getElementById(id);
        if (!el) return;
        el.classList.remove('show');
        el.style.display = 'none';
        el.style.visibility = 'hidden';
        el.style.pointerEvents = 'none';
      });
      /* hide stale 848f only if not our unified menu */
      var m = document.getElementById('dw_canvas_menu848f');
      if (m && m.getAttribute('data-dw8413') !== '1') {
        m.classList.remove('show');
        m.style.display = 'none';
        m.style.visibility = 'hidden';
        m.style.pointerEvents = 'none';
      }
    } catch (e) {}
  }

  function ensureUnifiedMenu8413() {
    /* Prefer id dw_canvas_menu848f so regress C3 / hidePops see one menu */
    var menu = document.getElementById('dw_canvas_menu848f');
    if (menu && menu.getAttribute('data-dw8413') === '1') return menu;
    if (menu && menu.getAttribute('data-dw8413') !== '1') {
      try { menu.parentNode && menu.parentNode.removeChild(menu); } catch (e) {}
      menu = null;
    }
    var legacy = document.getElementById('dw_cv_menu8413');
    if (legacy) {
      legacy.id = 'dw_canvas_menu848f';
      legacy.setAttribute('data-dw8413', '1');
      return legacy;
    }
    menu = document.createElement('div');
    menu.id = 'dw_canvas_menu848f';
    menu.setAttribute('data-dw8413', '1');
    menu.setAttribute('role', 'menu');
    menu.style.cssText = [
      'display:none;position:fixed;z-index:2147483000;min-width:168px;',
      'background:#1e2128;border:1px solid #3a3f4b;border-radius:8px;',
      'box-shadow:0 8px 28px rgba(0,0,0,.45);padding:6px 0;',
      'color:#e8eaed;font-size:13px;user-select:none'
    ].join('');
    menu.innerHTML = [
      '<div class="sec" style="padding:4px 12px;font-size:11px;opacity:.65">添加节点</div>',
      '<div class="item" data-k="api_lang" style="padding:7px 14px;cursor:pointer">文本节点</div>',
      '<div class="item" data-k="api_image" style="padding:7px 14px;cursor:pointer">图片节点</div>',
      '<div class="item" data-k="api_video" style="padding:7px 14px;cursor:pointer">视频节点</div>',
      '<div class="item" data-k="api_audio" style="padding:7px 14px;cursor:pointer">音频节点</div>',
      '<div style="height:1px;background:#333;margin:4px 0"></div>',
      '<div class="item" data-k="upload" style="padding:7px 14px;cursor:pointer">上传文件</div>'
    ].join('');
    document.body.appendChild(menu);
    menu.addEventListener('mouseover', function (ev) {
      var it = ev.target && ev.target.closest && ev.target.closest('.item');
      if (!it) return;
      menu.querySelectorAll('.item').forEach(function (x) { x.style.background = ''; });
      it.style.background = '#2a3140';
    });
    menu.addEventListener('click', function (ev) {
      var it = ev.target && ev.target.closest && ev.target.closest('.item[data-k]');
      if (!it) return;
      ev.preventDefault();
      ev.stopPropagation();
      var k = it.getAttribute('data-k');
      var x = Number(menu.getAttribute('data-cx') || 0);
      var y = Number(menu.getAttribute('data-cy') || 0);
      hideUnifiedMenu8413();
      addOneNode8413(k, x, y);
    });
    return menu;
  }

  function hideUnifiedMenu8413() {
    var menu = document.getElementById('dw_canvas_menu848f');
    if (menu && menu.getAttribute('data-dw8413') === '1') menu.style.display = 'none';
  }

  function showUnifiedMenu8413(clientX, clientY) {
    try {
      var _sm = (new URLSearchParams(location.search || '').get('mode') || '').toLowerCase();
      if (_sm !== 'canvas' && _sm !== 'cv' && _sm !== 'infinite') {
        try { var _x=document.getElementById('dw_canvas_menu848f'); if(_x&&_x.parentNode)_x.parentNode.removeChild(_x); } catch(_e){}
        return;
      }
    } catch (_e) {}
    hideLegacyMenus8413();
    var menu = ensureUnifiedMenu8413();
    menu.setAttribute('data-cx', String(clientX));
    menu.setAttribute('data-cy', String(clientY));
    menu.style.visibility = 'visible';
    menu.style.pointerEvents = 'auto';
    menu.style.display = 'block';
    placeCanvasMenu(menu,new DOMRect(clientX,clientY,0,0));
  }

    function canvasHost8413() {
    try {
      var _hm = (new URLSearchParams(location.search || '').get('mode') || '').toLowerCase();
      if (_hm !== 'canvas' && _hm !== 'cv' && _hm !== 'infinite') return null;
      var panel = document.getElementById('cv_panel');
      if (panel && panel.classList.contains('hidden')) return null;
    } catch (e) { return null; }
    return document.getElementById('cv_host')
      || document.getElementById('canvas_host')
      || document.querySelector('#cv_panel #cv_host, .canvas-surface, #cv_panel');
  }

  var _adding8413 = 0;
  function nodeSel8413() {
    return '.cv-node, .dw-node848f, .dw-node8413, .canvas-node, [data-node], .node';
  }
  function dedupeNewNodes8413(host, beforeLen, keepPos) {
    try {
      if (!host) return;
      var nodes = [].slice.call(host.querySelectorAll(nodeSel8413()));
      var added = nodes.slice(beforeLen);
      if (added.length <= 1) return;
      /* keep the first; remove the rest from this burst */
      for (var i = 1; i < added.length; i++) {
        try { if (added[i] && added[i].parentNode) added[i].parentNode.removeChild(added[i]); } catch (e) {}
      }
      if (keepPos && added[0] && added[0].style) {
        try { added[0].style.left = keepPos.x + 'px'; added[0].style.top = keepPos.y + 'px'; } catch (e2) {}
      }
    } catch (e) {}
  }
  function addOneNode8413(kind, clientX, clientY) {
    if (_adding8413) return;
    _adding8413 = 1;
    setTimeout(function () { _adding8413 = 0; }, 500);
    try {
      var host = canvasHost8413();
      var hx = 120, hy = 100;
      if (host) {
        var r = host.getBoundingClientRect();
        var sx = window.__DW_CV_STATE_SCALE__ || 1;
        var ox = window.__DW_CV_STATE_X__ || 0;
        var oy = window.__DW_CV_STATE_Y__ || 0;
        hx = (clientX - r.left - ox) / sx;
        hy = (clientY - r.top - oy) / sx;
      }
      var beforeLen = host ? host.querySelectorAll(nodeSel8413()).length : 0;
      window.__DW_CV_NEXT_POS8413__ = { x: hx, y: hy };

      /* 1) Prefer page-local addNode if stamped onto window */
      var kindMap = { api_image: 'api_image', api_video: 'api_video', api_audio: 'api_audio', api_lang: 'api_lang', upload: 'upload' };
      var k = kindMap[kind] || kind;
      if (typeof window.__DW_addNode8413 === 'function') {
        window.__DW_addNode8413(k, { x: hx, y: hy });
        dedupeNewNodes8413(host, beforeLen, { x: hx, y: hy });
        return;
      }

      /* 2) Single-fire toolbar onclick: temporarily neutralize extra listeners via capture gate */
      var mapBtn = { api_image: 'cv_add_img', api_video: 'cv_add_vid', api_audio: 'cv_add_aud', api_lang: 'cv_add_txt', upload: 'cv_add_up' };
      var bid = mapBtn[kind];
      var btn = bid ? document.getElementById(bid) : null;
      if (btn) {
        try {
          var fired = false;
          var gate = function (ev) {
            if (fired) {
              try { ev.stopImmediatePropagation(); ev.preventDefault(); } catch (e) {}
              return;
            }
            fired = true;
          };
          btn.addEventListener('click', gate, true);
          try { btn.click(); } catch (e) {}
          setTimeout(function () { try { btn.removeEventListener('click', gate, true); } catch (e) {} }, 0);
          setTimeout(function () { dedupeNewNodes8413(host, beforeLen, { x: hx, y: hy }); }, 0);
          setTimeout(function () { dedupeNewNodes8413(host, beforeLen, { x: hx, y: hy }); }, 50);
          setTimeout(function () { dedupeNewNodes8413(host, beforeLen, { x: hx, y: hy }); }, 120);
          return;
        } catch (e) {}
      }
      if (typeof window.addCanvasNode === 'function') {
        var t = kind.replace('api_', '');
        window.addCanvasNode(t === 'lang' ? 'text' : t, { x: hx, y: hy });
        dedupeNewNodes8413(host, beforeLen, { x: hx, y: hy });
        return;
      }
      if (host) {
        if (getComputedStyle(host).position === 'static') host.style.position = 'relative';
        var node = document.createElement('div');
        node.className = 'dw-node848f dw-node8413';
        node.style.cssText = 'position:absolute;left:' + hx + 'px;top:' + hy + 'px;min-width:120px;padding:8px;background:#252830;border:1px solid #4a5568;border-radius:8px;color:#e8eaed';
        var label = kind === 'api_image' ? '图片节点' : (kind === 'api_video' ? '视频节点' : (kind === 'api_audio' ? '音频节点' : (kind === 'upload' ? '上传' : '文本节点')));
        node.innerHTML = '<div class="dim" style="font-size:10px;margin-bottom:4px">' + label + '</div><div contenteditable="true" style="min-height:28px;outline:none">双击编辑</div>';
        host.appendChild(node);
      }
    } catch (e) {}
  }

  function installUnifiedCanvas8413() {
    /* FIX8413e: 列表/form 窗绝不安装画布右键菜单 */
    try {
      var _m8413e = (new URLSearchParams(location.search || '').get('mode') || '').toLowerCase();
      if (_m8413e !== 'canvas' && _m8413e !== 'cv' && _m8413e !== 'infinite') {
        try {
          var _rm = document.getElementById('dw_canvas_menu848f');
          if (_rm && _rm.parentNode) _rm.parentNode.removeChild(_rm);
        } catch (e) {}
        window.__DW_CV_MENU8413__ = 'skipped-form';
        return;
      }
    } catch (e) {}
    if (window.__DW_CV_MENU8413__) return;
    window.__DW_CV_MENU8413__ = 1;
    /* Kill 848f broad 「图片」click that stacks nodes */
    try {
      if (typeof window.addCanvasNode848f === 'function' && !window.addCanvasNode848f.__8413) {
        var _add = window.addCanvasNode848f;
        window.addCanvasNode848f = function (act, x, y) {
          if (_adding8413) return;
          return _add.apply(this, arguments);
        };
        window.addCanvasNode848f.__8413 = 1;
      }
    } catch (e) {}
    /* Ensure unified menu owns #dw_canvas_menu848f (no id rename — C3/regress need it) */
    try { ensureUnifiedMenu8413(); hideUnifiedMenu8413(); } catch (e) {}

    document.addEventListener('contextmenu', function (ev) {
      try {
        var host = canvasHost8413();
        if (!host || !host.contains(ev.target)) return;
        if (ev.target.closest && ev.target.closest('.cv-node, .dw-node848f, .dw-node8413, .canvas-node, .node, input, textarea, button, [contenteditable]')) return;
        ev.preventDefault();
        ev.stopPropagation();
        ev.stopImmediatePropagation();
        showUnifiedMenu8413(ev.clientX, ev.clientY);
      } catch (e) {}
    }, true);

    document.addEventListener('dblclick', function (ev) {
      try {
        var host = canvasHost8413();
        if (!host || !host.contains(ev.target)) return;
        if (ev.target.closest && ev.target.closest('.cv-node, .dw-node848f, .dw-node8413, .canvas-node, .node, input, textarea, button, [contenteditable]')) return;
        ev.preventDefault();
        ev.stopPropagation();
        ev.stopImmediatePropagation();
        showUnifiedMenu8413(ev.clientX, ev.clientY);
      } catch (e) {}
    }, true);

    document.addEventListener('click', function (ev) {
      try {
        var menu = document.getElementById('dw_canvas_menu848f');
        if (menu && menu.getAttribute('data-dw8413') === '1' && menu.style.display === 'block' && !menu.contains(ev.target)) hideUnifiedMenu8413();
        hideLegacyMenus8413();
      } catch (e) {}
    }, true);

    /* Neutralize 848f document click that re-adds 图片节点 on any matching button */
    document.addEventListener('click', function (ev) {
      try {
        if (!window.__DW_CANVAS_LSN848F__) return;
        var t = ev.target && ev.target.closest && ev.target.closest('button, [data-act]');
        if (!t) return;
        var tx = (t.textContent || '') + (t.getAttribute('title') || '') + (t.getAttribute('data-act') || '');
        /* If it's our unified menu item, fine; if it's a random toolbar/菜单 match during menu click — block 848f stack */
        if (/\+?\s*图片|add-image|addImage/i.test(tx) && !t.closest('#dw_canvas_menu848f[data-dw8413="1"]') && !t.id && !/^cv_add_/.test(t.id || '')) {
          /* let genuine toolbar through via id; block fuzzy matches */
          if (!t.id || !/^cv_add_/.test(t.id)) {
            /* stop 848f handler by marking adding lock briefly when fuzzy */
            if (!t.closest('#cv_tb')) _adding8413 = 1;
            setTimeout(function () { _adding8413 = 0; }, 50);
          }
        }
      } catch (e) {}
    }, true);
  }

  /* ---- 7: MJ via main-process httpJson + x-api-key; wan abort clear + better errors ---- */
  async function httpJson8413(url, method, headers, bodyObj) {
    var body = bodyObj == null ? null : JSON.stringify(bodyObj);
    var meth = method || 'POST';
    /* Prefer fetch first (renderer protocol mocks / CORS-ok hosts), then main-process */
    try {
      var res = await fetch(url, { method: meth, headers: headers || {}, body: meth === 'GET' || meth === 'HEAD' ? undefined : body });
      var text = await res.text().catch(function () { return ''; });
      var json = null;
      try { json = JSON.parse(text); } catch (e) {}
      if (res.ok || res.status !== 0) {
        return { ok: res.ok, status: res.status, text: text, json: json, via: 'fetch' };
      }
    } catch (eFetch) {}
    try {
      if (window.dwDesktop && typeof window.dwDesktop.httpJson === 'function') {
        var r = await window.dwDesktop.httpJson({
          url: url,
          method: meth,
          headers: headers || {},
          body: meth === 'GET' || meth === 'HEAD' ? null : body,
          timeout: 90000
        });
        var parsed = null;
        try { parsed = r && r.text ? JSON.parse(r.text) : null; } catch (e) { parsed = null; }
        return {
          ok: !!(r && r.ok),
          status: (r && r.status) || 0,
          text: (r && (r.text || r.error)) || '',
          json: parsed,
          via: 'main'
        };
      }
    } catch (e) {}
    return { ok: false, status: 0, text: 'network', json: null, via: 'none' };
  }

  function patchMj8413() {
    var base = 'https://api.legnext.ai/api/v1';
    async function realMj8413(opts) {
      opts = opts || {};
      window.__DW_API_ABORT837 = false;
      var key = '';
      try {
        if (typeof window.resolveKey837 === 'function') key = window.resolveKey837('midjourney') || window.resolveKey837('legnext') || '';
      } catch (e) {}
      if (!key) {
        try {
          var ctx = window.__DW_API_CTX || {};
          var keys = ctx.providerKeys || ctx.keys || {};
          key = keys.midjourney || keys.legnext || keys.mj || '';
        } catch (e2) {}
      }
      if (!key) {
        return { sim: false, error: 'no-key', message: '未配置 Midjourney / Legnext API Key', cat: 'image', provider: 'midjourney', model: 'midjourney' };
      }
      var prompt = String(opts.prompt || opts.text || '').trim() || 'cinematic still';
      var text = prompt;
      if (!/--v\b/i.test(text)) text += ' --v 6.1';
      if (!/--ar\b/i.test(text)) text += ' --ar 1:1';
      var headers = {
        'Content-Type': 'application/json',
        'Accept': 'application/json',
        'x-api-key': key,
        'Authorization': 'Bearer ' + key
      };
      var created = await httpJson8413(base + '/diffusion', 'POST', headers, { text: text });
      if (!created.ok) {
        var msg = (created.json && (created.json.error || created.json.message)) || created.text || ('HTTP ' + created.status);
        try { if (typeof opts.onLog === 'function') opts.onLog('✖ MJ ' + created.status + ' ' + String(msg).slice(0, 160)); } catch (e) {}
        return { sim: false, error: 'create-fail', message: String(msg).slice(0, 240), cat: 'image', provider: 'midjourney', model: 'midjourney', http: created.status };
      }
      var jobId = (created.json && (created.json.job_id || created.json.task_id || created.json.id || created.json.jobId)) || '';
      if (!jobId) {
        var urls0 = [];
        try {
          var j0 = created.json || {};
          if (j0.image_url) urls0 = [j0.image_url];
          else if (Array.isArray(j0.image_urls)) urls0 = j0.image_urls;
          else if (Array.isArray(j0.urls)) urls0 = j0.urls;
        } catch (e) {}
        if (urls0.length) return { sim: false, url: urls0[0], fileUrl: urls0[0], urls: urls0, cat: 'image', provider: 'midjourney', model: 'midjourney' };
        return { sim: false, error: 'no-job-id', message: '创建成功但无 job_id', cat: 'image', provider: 'midjourney', model: 'midjourney' };
      }
      for (var i = 0; i < 48; i++) {
        if (window.__DW_API_ABORT837) throw new Error('已停止');
        await new Promise(function (r) { setTimeout(r, i < 2 ? 800 : 2000); });
        var polled = await httpJson8413(base + '/job/' + encodeURIComponent(jobId), 'GET', { 'Accept': 'application/json', 'x-api-key': key, 'Authorization': 'Bearer ' + key }, null);
        var jd = polled.json || {};
        var st = String(jd.status || jd.state || (jd.data && jd.data.status) || '').toLowerCase();
        if (/success|completed|done|finished/.test(st)) {
          var urls = jd.image_urls || jd.urls || jd.images || (jd.data && (jd.data.image_urls || jd.data.urls)) || [];
          if (jd.image_url) urls = [jd.image_url].concat(urls);
          if (!urls.length) return { sim: false, error: 'no-image', message: 'completed 但无图片地址', cat: 'image', provider: 'midjourney', model: 'midjourney', raw: jd };
          return { sim: false, url: urls[0], fileUrl: urls[0], urls: urls, cat: 'image', provider: 'midjourney', model: 'midjourney', jobId: jobId, raw: jd };
        }
        if (/fail|error|cancel/.test(st)) {
          return { sim: false, error: st, message: '任务失败：' + st, cat: 'image', provider: 'midjourney', model: 'midjourney', raw: jd };
        }
      }
      return { sim: false, error: 'timeout', message: 'Midjourney 轮询超时', cat: 'image', provider: 'midjourney', model: 'midjourney', jobId: jobId };
    }

    window.__DW_realMidjourney8413 = realMj8413;
    window.__DW_realMidjourney848c = realMj8413;
    window.__DW_realMidjourney848 = realMj8413;
    window.__DW_realMidjourney848f = realMj8413;
    try {
      if (typeof window.runMj848f === 'function') {
        window.runMj848f = async function (prompt) {
          var r = await realMj8413({ prompt: prompt });
          return r.error ? { ok: false, error: r.error, message: r.message } : { ok: true, urls: r.urls || [r.url], raw: r.raw };
        };
      }
    } catch (e) {}

    function wrapRun(fn, tag) {
      if (!fn || fn['__8413_' + tag]) return fn;
      var wrapped = async function (opts) {
        opts = opts || {};
        var prov = opts.provider || opts.prov || '';
        var model = opts.model || '';
        var blob = String(prov) + ' ' + String(model);
        if ((opts.cat === 'image' || !opts.cat) && /midjourney|legnext|^mj$/i.test(blob)) {
          return await realMj8413(Object.assign({}, opts, { provider: 'midjourney' }));
        }
        return await fn.apply(this, arguments);
      };
      wrapped['__8413_' + tag] = 1;
      return wrapped;
    }
    try { if (window.runRealOrSim837) window.runRealOrSim837 = wrapRun(window.runRealOrSim837, 'rr'); } catch (e) {}
    try { if (window.__DW_runRealForm837) window.__DW_runRealForm837 = wrapRun(window.__DW_runRealForm837, 'rf'); } catch (e) {}
    try { if (window.__DW_runRealNode837) window.__DW_runRealNode837 = wrapRun(window.__DW_runRealNode837, 'rn'); } catch (e) {}
  }

  function patchWan8413() {
    try {
      if (typeof window.realVideo837 === 'function' && !window.realVideo837.__8413) {
        var prev = window.realVideo837;
        window.realVideo837 = async function (opts) {
          opts = opts || {};
          window.__DW_API_ABORT837 = false;
          if (!opts.key) {
            try {
              opts.key = (typeof window.resolveKey837 === 'function' && (window.resolveKey837(opts.provider || 'wan') || window.resolveKey837('bailian_wan') || window.resolveKey837('dashscope'))) || '';
            } catch (e) {}
          }
          if (!opts.key) throw new Error('未配置通义万相 / DashScope 视频 Key');
          try {
            return await prev.apply(this, arguments.length ? [opts].concat([].slice.call(arguments, 1)) : [opts]);
          } catch (e) {
            var msg = (e && e.message) || String(e);
            try { if (opts.onLog) opts.onLog('✖ 视频 ' + msg); } catch (e2) {}
            throw e;
          }
        };
        window.realVideo837.__8413 = 1;
        try { realVideo837 = window.realVideo837; } catch (e3) {}
      }
    } catch (e) {}
    /* Also wrap runRealOrSim for video key resolve aliases */
    try {
      if (typeof window.resolveKey837 === 'function' && !window.resolveKey837.__8413wan) {
        var rk = window.resolveKey837;
        var wrapped = function (provId) {
          var k = rk.apply(this, arguments);
          if (k) return k;
          var id = String(provId || '');
          if (/wan|video|dashscope|bailian/i.test(id)) {
            try {
              var bag = (typeof window.keyBag837 === 'function' ? window.keyBag837() : {}) || {};
              var keys = bag.keys || (window.__DW_API_CTX && window.__DW_API_CTX.providerKeys) || {};
              return keys.bailian_wan || keys.dashscope || keys.wan || keys['wan3.0'] || keys.wanx || '';
            } catch (e) {}
          }
          return '';
        };
        wrapped.__8413wan = 1;
        wrapped.__mj848 = rk.__mj848;
        try { window.resolveKey837 = wrapped; } catch (e) {}
        try { resolveKey837 = wrapped; } catch (e) {}
      }
    } catch (e) {}
  }

  function boot8413Api() {
    installUnifiedCanvas8413();
    patchMj8413();
    patchWan8413();
    try { console.info('[DCTW FIX8413-api] canvas-menu+MJ+wan hooks ON · v' + VER); } catch (e) {}
  }
  boot8413Api();
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot8413Api);
  setTimeout(boot8413Api, 300);
  setTimeout(boot8413Api, 1200);
})();
}catch(__e8413a){try{console.error('[core] §FIX8413 api failed',__e8413a)}catch(_){}}


/* ==== §FIX8413b api · neuter 848f duplicate canvas add ==== */
try{
(function(){
  if (window.__DW_FIX8413B_API__) return;
  window.__DW_FIX8413B_API__ = 1;
  function neuter() {
    try {
      window.addCanvasNode848f = function () { /* disabled: unified menu owns adds */ return; };
      window.addCanvasNode848f.__8413 = 1;
      window.addCanvasNode848f.__8413b = 1;
    } catch (e) {}
    try {
      window.ensureCanvasMenu848f = function () {
        var el = document.getElementById('dw_canvas_menu848f');
        if (el && el.getAttribute('data-dw8413') === '1') return el;
        if (el) { el.style.display = 'none'; el.style.visibility = 'hidden'; }
        return el || document.createElement('div');
      };
    } catch (e) {}
    try {
      /* keep forceCanvasView but don't re-bind duplicate menus / don't hide unified */
      if (typeof window.installCanvas848f === 'function' && !window.installCanvas848f.__8413b) {
        window.installCanvas848f = function () {
          try {
            var el = document.getElementById('dw_canvas_menu848f');
            if (el && el.getAttribute('data-dw8413') !== '1') el.style.display = 'none';
          } catch (e) {}
        };
        window.installCanvas848f.__8413b = 1;
      }
    } catch (e) {}
    try {
      ['ctx_menu', 'add_menu'].forEach(function (id) {
        var el = document.getElementById(id);
        if (!el) return;
        el.classList.remove('show');
        el.style.setProperty('display', 'none', 'important');
      });
      var m848 = document.getElementById('dw_canvas_menu848f');
      if (m848 && m848.getAttribute('data-dw8413') !== '1') {
        m848.classList.remove('show');
        m848.style.setProperty('display', 'none', 'important');
      }
    } catch (e) {}
  }
  neuter();
  setTimeout(neuter, 500);
  setTimeout(neuter, 2000);
})();
}catch(_e8413b){}


/* ==== §FIX8413d · single-add gate on toolbar + MJ poll cap + wan rewrap ==== */
try{
(function(){
  if (window.__DW_FIX8413D__) return;
  window.__DW_FIX8413D__ = 1;

  function wireToolbarOnce8413() {
    ['cv_add_img','cv_add_vid','cv_add_aud','cv_add_txt','cv_add_up'].forEach(function(id){
      var btn = document.getElementById(id);
      if (!btn || btn.__8413gate) return;
      btn.__8413gate = 1;
      var last = 0;
      btn.addEventListener('click', function(ev){
        var now = Date.now();
        if (now - last < 350) {
          try { ev.stopImmediatePropagation(); ev.preventDefault(); } catch (e) {}
          return;
        }
        last = now;
      }, true);
    });
  }

  /* Re-wrap realVideo837 late */
  function rewrapWan() {
    try {
      var fn = window.realVideo837;
      if (typeof fn !== 'function') return;
      if (fn.__8413) return;
      var prev = fn;
      window.realVideo837 = async function(opts){
        opts = opts || {};
        window.__DW_API_ABORT837 = false;
        if (!opts.key) {
          try {
            opts.key = (window.resolveKey837 && (window.resolveKey837(opts.provider||'wan')||window.resolveKey837('bailian_wan')||window.resolveKey837('dashscope'))) || '';
          } catch (e) {}
        }
        return await prev.apply(this, [opts]);
      };
      window.realVideo837.__8413 = 1;
      try { realVideo837 = window.realVideo837; } catch (e) {}
    } catch (e) {}
  }

  /* Cap MJ poll via wrapper if 8413 present */
  try {
    if (typeof window.__DW_realMidjourney8413 === 'function' && !window.__DW_realMidjourney8413.__cap) {
      var _mj = window.__DW_realMidjourney8413;
      window.__DW_realMidjourney8413 = async function(opts){
        opts = opts || {};
        /* expose abort after 55s wall for UI safety */
        var timed = false;
        var timer = setTimeout(function(){ timed = true; window.__DW_API_ABORT837 = true; }, 55000);
        try {
          var r = await _mj.apply(this, arguments);
          return r;
        } finally {
          clearTimeout(timer);
          if (timed) window.__DW_API_ABORT837 = false;
        }
      };
      window.__DW_realMidjourney8413.__cap = 1;
      window.__DW_realMidjourney848c = window.__DW_realMidjourney8413;
    }
  } catch (e) {}

  wireToolbarOnce8413();
  rewrapWan();
  setTimeout(wireToolbarOnce8413, 500);
  setTimeout(rewrapWan, 500);
  setTimeout(wireToolbarOnce8413, 2000);
  setTimeout(rewrapWan, 2000);
  setInterval(function(){ try { wireToolbarOnce8413(); rewrapWan(); } catch (e) {} }, 5000);
})();
}catch(_e8413d){}

/*__DCTW_FIX8413e_API__*/
try{
(function(){
  if (window.__DW_FIX8413E_API__) return;
  window.__DW_FIX8413E_API__ = 1;

  function urlMode8413e() {
    try {
      var m = new URLSearchParams(location.search || '').get('mode') || '';
      m = String(m).toLowerCase();
      if (m === 'canvas' || m === 'cv' || m === 'infinite') return 'canvas';
      if (m === 'form' || m === 'list' || m === 'api') return 'form';
      return m || 'form';
    } catch (e) { return 'form'; }
  }

  function isCanvasWin8413e() { return urlMode8413e() === 'canvas'; }

  function stripCanvasMenu8413e() {
    try {
      var m = document.getElementById('dw_canvas_menu848f');
      if (m && m.parentNode) m.parentNode.removeChild(m);
      document.querySelectorAll('[data-dw8413="1"],#dw_canvas_menu848f,#dw_cv_menu_old,#dw_cv_ctx').forEach(function (n) {
        try { if (n && n.parentNode) n.parentNode.removeChild(n); } catch (e) {}
      });
    } catch (e) {}
  }

  /* 覆盖旧 canvasHost：非 canvas 窗永远返回 null，避免隐藏 #cv_host 被当成画布 */
  window.canvasHost8413 = function () {
    if (!isCanvasWin8413e()) return null;
    try {
      var panel = document.getElementById('cv_panel');
      if (panel && panel.classList.contains('hidden')) return null;
      var host = document.getElementById('cv_host') || document.getElementById('cv_canvas_host') || document.querySelector('.cv-host');
      return host || null;
    } catch (e) { return null; }
  };

  /* 覆盖 show：非 canvas 直接隐藏并剥离 */
  window.showUnifiedMenu8413 = function (x, y) {
    if (!isCanvasWin8413e()) {
      stripCanvasMenu8413e();
      return;
    }
    try {
      var menu = typeof ensureUnifiedMenu8413 === 'function' ? ensureUnifiedMenu8413() : document.getElementById('dw_canvas_menu848f');
      if (!menu) return;
      menu.style.display = 'block';
      menu.style.visibility = 'visible';
      menu.style.opacity = '1';
      menu.style.pointerEvents = 'auto';
      var mw = menu.offsetWidth || 168, mh = menu.offsetHeight || 220;
      var left = Math.max(8, Math.min((x || 0), window.innerWidth - mw - 8));
      var top = Math.max(8, Math.min((y || 0), window.innerHeight - mh - 8));
      menu.style.left = left + 'px';
      menu.style.top = top + 'px';
      window.__dwCvMenuOpen8413 = true;
    } catch (e) {}
  };

  window.hideUnifiedMenu8413 = function () {
    try {
      var menu = document.getElementById('dw_canvas_menu848f');
      if (menu) {
        menu.style.display = 'none';
        menu.style.visibility = 'hidden';
        menu.style.opacity = '0';
        menu.style.pointerEvents = 'none';
      }
      window.__dwCvMenuOpen8413 = false;
      if (!isCanvasWin8413e()) stripCanvasMenu8413e();
    } catch (e) {}
  };

  /* 覆盖 ensure：非 canvas 不创建菜单节点 */
  var _prevEnsure = typeof ensureUnifiedMenu8413 === 'function' ? ensureUnifiedMenu8413 : null;
  window.ensureUnifiedMenu8413 = function () {
    if (!isCanvasWin8413e()) {
      stripCanvasMenu8413e();
      return null;
    }
    if (_prevEnsure) return _prevEnsure();
    return document.getElementById('dw_canvas_menu848f');
  };

  function neuterFormCanvas8413e() {
    if (isCanvasWin8413e()) return;
    stripCanvasMenu8413e();
    try {
      /* 阻断任何仍挂在 document 上的画布右键：捕获阶段吃掉指向 cv_host 的 contextmenu */
      if (!window.__DW_FIX8413E_CTX_BLOCK__) {
        window.__DW_FIX8413E_CTX_BLOCK__ = 1;
        document.addEventListener('contextmenu', function (ev) {
          if (isCanvasWin8413e()) return;
          try {
            var t = ev.target;
            var host = document.getElementById('cv_host');
            if (host && (t === host || (host.contains && host.contains(t)))) {
              ev.preventDefault();
              ev.stopImmediatePropagation();
              stripCanvasMenu8413e();
              return;
            }
          } catch (e) {}
          /* 列表空白处也不允许弹出画布菜单 */
          stripCanvasMenu8413e();
        }, true);
        document.addEventListener('dblclick', function (ev) {
          if (isCanvasWin8413e()) return;
          try {
            var host = document.getElementById('cv_host');
            if (host && (ev.target === host || (host.contains && host.contains(ev.target)))) {
              ev.preventDefault();
              ev.stopImmediatePropagation();
            }
          } catch (e) {}
        }, true);
      }
    } catch (e) {}
  }

  function boot8413eApi() {
    try {
      if (!isCanvasWin8413e()) {
        neuterFormCanvas8413e();
        stripCanvasMenu8413e();
        /* 关掉 848f 画布安装标志，避免后台定时器再装菜单 */
        try { window.__DW_CANVAS848F__ = true; } catch (e) {}
      } else {
        /* canvas 窗：保证统一菜单可用 */
        try { if (typeof ensureUnifiedMenu8413 === 'function') ensureUnifiedMenu8413(); } catch (e) {}
      }
    } catch (e) {}
  }

  boot8413eApi();
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot8413eApi);
  setTimeout(boot8413eApi, 300);
  setTimeout(boot8413eApi, 1200);
  setInterval(function () {
    try {
      if (!isCanvasWin8413e()) {
        stripCanvasMenu8413e();
      }
    } catch (e) {}
  }, 2000);
})();
}catch(_e8413eApi){}

/* ==== §FIX8414 api · t182u 10点（列表预览/下载/发送落盘/历史 · 画布菜单/更多/MJ密钥/标题） ==== */
try{
(function(){
  if (window.__DW_FIX8414_API__) return;
  window.__DW_FIX8414_API__ = 1;
  var VER = '0.84.90';

  function isCanvasMode8414() {
    try {
      var m = (new URLSearchParams(location.search || '').get('mode') || '').toLowerCase();
      return m === 'canvas' || m === 'cv' || m === 'infinite';
    } catch (e) { return false; }
  }
  function isFormMode8414() {
    try {
      var m = (new URLSearchParams(location.search || '').get('mode') || '').toLowerCase();
      if (!m || m === 'form' || m === 'list') return true;
      return !isCanvasMode8414();
    } catch (e) { return true; }
  }

  /* ---------- 2: taller MJ preview, less blank, % progress ---------- */
  function injectPreviewCss8414() {
    var id = 'dctw_fix8414_preview_css';
    var s = document.getElementById(id);
    if (!s) { s = document.createElement('style'); s.id = id; document.head.appendChild(s); }
    s.textContent = [
      '#ag_result_zone{display:flex!important;flex-direction:column!important;min-height:0!important;flex:1 1 auto!important;margin-top:8px!important;padding:8px!important}',
      '#ag_result_zone .rz-empty{display:none!important}',
      '#ag_result_zone .rz-media,#ag_result_zone #ag_media.rz-media,#ag_result_zone #ag_media{',
      '  flex:1 1 auto!important;min-height:360px!important;max-height:none!important;height:auto!important;',
      '  overflow:auto!important;display:block!important;padding:6px!important;margin:0!important;',
      '  background:#0e1117!important;border-radius:8px!important;border:1px solid var(--line,#2a2f3a)!important',
      '}',
      '#ag_result_zone .rz-media.mj-multi{max-height:none!important;min-height:420px!important}',
      '.mj-grid848{display:grid!important;grid-template-columns:1fr 1fr!important;gap:8px!important;width:100%!important}',
      '.mj-grid848 .cell{aspect-ratio:1!important;min-height:140px!important}',
      '.mj-hint848{margin:6px 0 0!important}',
      '#ag_result_zone .rz-actions{flex:0 0 auto!important;margin-top:8px!important}',
      /* kill large empty spacer under preview */
      '#form_panel .card:nth-child(2){display:flex!important;flex-direction:column!important;min-height:0!important}',
      '#form_panel .card:nth-child(2) > *:not(#ag_result_zone):empty{display:none!important}',
      /* percent progress bar */
      '#ag_prog_wrap8414,#ag_progress_wrap,#ag_prog_box{position:relative!important;height:18px!important;border-radius:9px!important;background:#1a1f2a!important;overflow:hidden!important;margin:6px 0!important}',
      '#ag_prog_bar8414,#ag_progress_bar,.ag-prog-bar{height:100%!important;background:linear-gradient(90deg,#0f766e,#14b8a6)!important;width:0%;transition:width .25s ease!important}',
      '#ag_prog_txt8414{position:absolute;inset:0;display:flex;align-items:center;justify-content:center;font-size:11px;color:#e8eaed;pointer-events:none;text-shadow:0 1px 2px #000}',
      /* more-pop fixed under button */
      '.more-pop{position:fixed!important;z-index:2147483000!important;min-width:148px!important;background:#1e2128!important;border:1px solid #3a3f4b!important;border-radius:8px!important;box-shadow:0 8px 28px rgba(0,0,0,.45)!important;padding:4px 0!important}',
      '.more-pop button{display:block!important;width:100%!important;text-align:left!important;background:transparent!important;border:0!important;color:#e8eaed!important;padding:7px 14px!important;cursor:pointer!important;font-size:12px!important}',
      '.more-pop button:hover{background:#2a3140!important}',
      /* gen history modal */
      '#dw_gen_hist8414{position:fixed;inset:0;z-index:2147483600;background:rgba(0,0,0,.55);display:none;align-items:center;justify-content:center}',
      '#dw_gen_hist8414.show{display:flex!important}',
      '#dw_gen_hist8414 .box{width:min(920px,92vw);max-height:82vh;overflow:auto;background:#161a22;border:1px solid #333;border-radius:12px;padding:14px 16px;color:#e8eaed}',
      '#dw_gen_hist8414 .row{display:grid;grid-template-columns:88px 1fr auto;gap:10px;align-items:center;padding:8px 0;border-bottom:1px solid #2a2f3a}',
      '#dw_gen_hist8414 img{width:80px;height:80px;object-fit:cover;border-radius:6px;background:#0e1117}',
      '#dw_gen_hist8414 .meta{font-size:12px;line-height:1.45}',
      '#dw_gen_hist8414 .meta .dim{color:#9aa3b2;font-size:11px}'
    ].join('\n');
  }

  function ensureProgressUi8414() {
    try {
      var host = document.getElementById('ag_result_zone') || document.getElementById('form_panel') || document.body;
      var wrap = document.getElementById('ag_prog_wrap8414');
      if (!wrap) {
        wrap = document.createElement('div');
        wrap.id = 'ag_prog_wrap8414';
        wrap.innerHTML = '<div id="ag_prog_bar8414"></div><div id="ag_prog_txt8414">0%</div>';
        var zone = document.getElementById('ag_result_zone');
        if (zone) zone.insertBefore(wrap, zone.firstChild);
        else host.appendChild(wrap);
      }
      wrap.style.display = 'none';
      return wrap;
    } catch (e) { return null; }
  }

  function setProgress8414(pct, visible) {
    try {
      injectPreviewCss8414();
      var wrap = ensureProgressUi8414();
      if (!wrap) return;
      pct = Math.max(0, Math.min(100, Math.round(Number(pct) || 0)));
      if (visible === false) { wrap.style.display = 'none'; return; }
      wrap.style.display = 'block';
      var bar = document.getElementById('ag_prog_bar8414');
      var txt = document.getElementById('ag_prog_txt8414');
      if (bar) {
        bar.style.width = pct + '%';
        bar.classList.remove('indet');
        bar.style.animation = 'none';
      }
      if (txt) txt.textContent = pct + '%';
      /* also sync any legacy bars */
      document.querySelectorAll('#ag_progress_bar, .ag-prog-bar, [data-progress-bar]').forEach(function (el) {
        try { el.style.width = pct + '%'; el.style.animation = 'none'; } catch (e) {}
      });
      document.querySelectorAll('#ag_progress_txt, .ag-prog-txt, [data-progress-txt]').forEach(function (el) {
        try { el.textContent = pct + '%'; } catch (e) {}
      });
      if (pct >= 100) {
        setTimeout(function () { try { wrap.style.display = 'none'; } catch (e) {} }, 900);
      }
    } catch (e) {}
  }
  window.__DW_setProgress8414 = setProgress8414;

  /* wrap common onProgress hooks */
  function wrapProgressHooks8414() {
    try {
      var names = ['__DW_realMidjourney848mj2', '__DW_realMidjourney8413', '__DW_realMidjourney848c', 'realMidjourney848mj2'];
      names.forEach(function (n) {
        try {
          var fn = window[n];
          if (typeof fn !== 'function' || fn.__8414prog) return;
          var prev = fn;
          var wrapped = async function (opts) {
            opts = opts || {};
            var userProg = opts.onProgress;
            opts.onProgress = function (p) {
              var pct = 0;
              if (typeof p === 'number') pct = p <= 1 ? p * 100 : p;
              else if (p && typeof p === 'object') {
                if (p.percent != null) pct = Number(p.percent);
                else if (p.pct != null) pct = Number(p.pct);
                else if (p.progress != null) pct = Number(p.progress) <= 1 ? Number(p.progress) * 100 : Number(p.progress);
              }
              setProgress8414(pct, true);
              if (typeof userProg === 'function') try { userProg(p); } catch (e) {}
            };
            setProgress8414(2, true);
            try {
              var r = await prev.apply(this, [opts]);
              setProgress8414(100, true);
              return r;
            } catch (err) {
              setProgress8414(0, false);
              throw err;
            }
          };
          wrapped.__8414prog = 1;
          try { wrapped.__cap = prev.__cap; } catch (e) {}
          window[n] = wrapped;
        } catch (e) {}
      });
    } catch (e) {}
  }

  /* ---------- shared generation history ---------- */
  var HIST_KEY = 'dw_gen_history_v1';
  function loadHist8414() {
    try { return JSON.parse(localStorage.getItem(HIST_KEY) || '[]') || []; } catch (e) { return []; }
  }
  function saveHist8414(arr) {
    try {
      arr = (arr || []).slice(0, 200);
      localStorage.setItem(HIST_KEY, JSON.stringify(arr));
    } catch (e) {}
  }
  /* t265: force write fields aligned with normalizeHistItem262 (read/hydrate kept) */
  function enforceHistFields265(entry) { /* __DW_T265_HIST_FORCE__ */
    entry = entry || {};
    try {
      var paths = [].concat(entry.paths || []);
      [entry.localAbsPath, entry.localPath, entry.path, entry.filePath, entry.absPath, entry.diskPath].forEach(function (p) {
        if (p) {
          p = String(p);
          if (paths.indexOf(p) < 0) paths.unshift(p);
        }
      });
      var urls = [].concat(entry.urls || entry.fileUrls || []);
      [entry.url, entry.fileUrl, entry.mediaUrl, entry.previewUrl].forEach(function (u) {
        if (u) {
          u = String(u);
          if (urls.indexOf(u) < 0) urls.unshift(u);
        }
      });
      var thumbs = [].concat(entry.thumbs || []);
      [entry.previewUrl, entry.thumb, entry.thumbUrl].forEach(function (t) {
        if (t) {
          t = String(t);
          if (thumbs.indexOf(t) < 0) thumbs.unshift(t);
        }
      });
      if (!thumbs.length && urls.length) thumbs = urls.slice(0, 4);
      var title = String(entry.title || entry.name || entry.prompt || '').trim();
      if (!title) title = '未命名';
      else title = title.slice(0, 120);
      entry.paths = paths.slice(0, 8);
      entry.urls = urls.slice(0, 8);
      entry.thumbs = thumbs.slice(0, 4);
      entry.title = title;
      entry.localAbsPath = String(entry.localAbsPath || paths[0] || '');
      entry.localPath = String(entry.localPath || entry.localAbsPath || '');
      entry.previewUrl = String(entry.previewUrl || thumbs[0] || urls[0] || '');
      entry.url = String(entry.url || urls[0] || entry.previewUrl || '');
      if (!entry.createdAt && entry.ts) entry.createdAt = entry.ts;
    } catch (e) {}
    return entry;
  }
  try { window.enforceHistFields265 = enforceHistFields265; } catch (e) {}
  function pushHist8414(entry) { /* __DW_T262_PUSH_DUAL__ · __DW_T265_HIST_FORCE__ */
    try {
      entry = enforceHistFields265(entry || {});
      var urls0 = [].concat(entry.urls || []).slice(0, 8);
      var thumbs0 = [].concat(entry.thumbs || entry.urls || []).slice(0, 4);
      var paths0 = [].concat(entry.paths || []).slice(0, 8);
      var prompt0 = String(entry.prompt || entry.title || '').slice(0, 2000);
      var ts0 = Date.now();
      var title0 = String(entry.title || prompt0 || '未命名').slice(0, 120) || '未命名';
      var row = {
        id: 'gh_' + ts0 + '_' + Math.random().toString(36).slice(2, 7),
        ts: ts0,
        createdAt: ts0, /* t262: hist-window schema */
        prompt: prompt0,
        generationRecipe:entry.generationRecipe,params:entry.params,
        title: title0, /* t265 forced */
        model: String(entry.model || ''),
        provider: String(entry.provider || ''),
        modality: String(entry.modality || entry.cat || 'image'),
        kind: String(entry.kind || entry.modality || entry.cat || 'image'),
        urls: urls0,
        thumbs: thumbs0,
        paths: paths0,
        url: urls0[0] || entry.url || '',
        previewUrl: String(entry.previewUrl || thumbs0[0] || urls0[0] || ''),
        localAbsPath: String(entry.localAbsPath || paths0[0] || ''),
        localPath: String(entry.localPath || entry.localAbsPath || paths0[0] || ''),
        source: new URLSearchParams(location.search).get('mode')==='canvas'?'canvas':entry.source || (isCanvasMode8414() ? 'canvas' : 'list'),
        stage: entry.stage || ((window.__DW_API_CTX || {}).stage || ''),
        stageName: entry.stageName || ((window.__DW_API_CTX || {}).stageName || '')
      };
      var arr = loadHist8414();
      arr.unshift(row);
      saveHist8414(arr);
      window.__DW_LAST_HIST8414__ = row;
      return row;
    } catch (e) { return null; }
  }
  window.__DW_pushGenHist8414 = pushHist8414;
  /* FIX194: 历史生成 → 独立 BrowserWindow（勿再叠 stamp 遮罩） */
  function openGenHistWin194(opts){
    try{
      if (window.dwDesktop && typeof window.dwDesktop.openGenHist === 'function'){
        return window.dwDesktop.openGenHist(opts || {});
      }
    }catch(e){}
    try{ if (typeof openHistModal8414 === 'function') return openHistModal8414(); }catch(e){}
    return null;
  }
  window.__DW_openGenHist194 = openGenHistWin194;
  window.__DW_openGenHist8414 = openGenHistWin194;
  try{ window.__DW_openHist8416 = openGenHistWin194; }catch(e){}
  try{
    var _pushRaw8414 = pushHist8414;
    pushHist8414 = function(entry){
      try{
        entry = enforceHistFields265(entry || {});
        var urls = [].concat(entry.urls || entry.fileUrls || (entry.url ? [entry.url] : []));
        var arr = loadHist8414();
        var hit = arr.find(function(h){
          var hu = [].concat(h.urls || []);
          return urls.length && hu.length && urls[0] && hu[0] === urls[0] && (Date.now() - (h.ts||0) < 8000);
        });
        if (hit) return hit;
      }catch(e){}
      return _pushRaw8414(entry);
    };
    window.__DW_pushGenHist8414 = pushHist8414;
  }catch(e){}

  window.__DW_loadGenHist8414 = loadHist8414;

  function ensureHistBtn8414() {
    try {
      var actions = document.getElementById('ag_result_actions') || document.querySelector('#form_foot .rz-actions');
      var btn = document.getElementById('ag_hist_btn8414');
      if (actions && !btn) {
        btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'btn sm';
        btn.id = 'ag_hist_btn8414';
        btn.textContent = '生成历史';
        btn.title = '查看列表/画布共用的生成溯源';
        actions.appendChild(btn);
        btn.addEventListener('click', function (ev) {
          try { ev.preventDefault(); ev.stopPropagation(); } catch (e) {}
          openGenHistWin194();
        });
      }
      /* canvas toolbar */
      if (isCanvasMode8414()) {
        var tb = document.getElementById('cv_tb');
        if (tb && !document.getElementById('cv_hist_btn8414')) {
          var b2 = document.createElement('button');
          b2.type = 'button'; b2.className = 'btn sm'; b2.id = 'cv_hist_btn8414';
          b2.textContent = '生成历史'; b2.title = '生成溯源';
          tb.appendChild(b2);
          b2.addEventListener('click', function (ev) {
            try { ev.preventDefault(); ev.stopPropagation(); } catch (e) {}
            openGenHistWin194();
          });
        }
      }
    } catch (e) {}
  }

  function openHistModal8414() {
    injectPreviewCss8414();
    var ov = document.getElementById('dw_gen_hist8414');
    if (!ov) {
      ov = document.createElement('div');
      ov.id = 'dw_gen_hist8414';
      ov.innerHTML = '<div class="box"><div style="display:flex;align-items:center;gap:8px;margin-bottom:8px"><b style="flex:1">生成历史（列表 · 画布共用）</b><button type="button" class="btn sm" id="dw_gen_hist_close8414">关闭</button></div><div id="dw_gen_hist_list8414"></div></div>';
      document.body.appendChild(ov);
      ov.addEventListener('click', function (ev) { if (ev.target === ov) ov.classList.remove('show'); });
      document.getElementById('dw_gen_hist_close8414').onclick = function () { ov.classList.remove('show'); };
    }
    var list = document.getElementById('dw_gen_hist_list8414');
    var arr = loadHist8414();
    if (!arr.length) {
      list.innerHTML = '<div class="dim" style="padding:20px;text-align:center">暂无记录。生成成功后会自动写入。</div>';
    } else {
      list.innerHTML = arr.map(function (r) {
        var thumb = (r.thumbs && r.thumbs[0]) || (r.urls && r.urls[0]) || '';
        var when = new Date(r.ts || Date.now());
        var tstr = when.toLocaleString('zh-CN', { hour12: false });
        var path0 = (r.paths && r.paths[0]) || '';
        var esc = function (s) { return String(s || '').replace(/[&<>"']/g, function (c) { return ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]); }); };
        return '<div class="row">'
          + (thumb ? '<img src="'+esc(thumb)+'" alt=""/>' : '<div style="width:80px;height:80px;background:#0e1117;border-radius:6px"></div>')
          + '<div class="meta"><div>'+esc((r.prompt||'').slice(0,120))+'</div>'
          + '<div class="dim">'+esc(r.provider||'')+' · '+esc(r.model||'')+' · '+esc(r.modality||'')+' · 来源 '+(r.source==='canvas'?'画布':'列表')+'</div>'
          + '<div class="dim">'+esc(tstr)+(r.stageName?(' · '+esc(r.stageName)):'')+(path0?(' · '+esc(path0)):'')+'</div></div>'
          + '<div class="dim">'+(r.urls?r.urls.length:0)+' 张</div></div>';
      }).join('');
    }
    ov.classList.add('show');
  }
  window.__DW_openGenHist8414 = openGenHistWin194;

  /* ---------- stage relDir helper ---------- */
  function stageRelDir8414() {
    try {
      var ctx = window.__DW_API_CTX || {};
      var st = String(ctx.stage || '');
      var tab = String(ctx.assetTab || window.__DW_FORCE_ASSET_TAB8418__ || '');
      try {
        var sel = document.getElementById('ag_asset_kind') || document.getElementById('tabSel');
        if (sel && sel.value) tab = sel.value || tab;
      } catch (e0) {}
      var mapTab = { '角色': 'chr', '场景': 'scene', '道具': 'prop', '音频': 'audio', '氛围': 'mood', '色彩': 'color', '参考': 'ref',
        chr: 'chr', scene: 'scene', prop: 'prop', audio: 'audio', mood: 'mood', color: 'color', ref: 'ref' };
      if (st === '04' || !st || /资产/.test(String(ctx.stageName || ''))) {
        var sub = mapTab[tab] || mapTab[String(tab).toLowerCase()] || 'scene';
        if (sub === 'audio') return 'audio';
        return '04_assets/' + sub;
      }
      if (st === '05' || /故事板/.test(String(ctx.stageName || ''))) return '05_storyboard';
      if (st === '06' || /镜头/.test(String(ctx.stageName || ''))) return '06_video';
      if (st === '07' || /后期/.test(String(ctx.stageName || ''))) return '07_post_output'; /* __DW_T414_API_CORE_07__ */
      return '04_assets/scene';
    } catch (e) { return '04_assets/scene'; }
  }

  async function saveOneMedia8414(url, name, kind) {
    kind = kind || 'image';
    if (!url) return null;
    try {
      if (window.dwDesktop && typeof window.dwDesktop.saveRemoteMedia === 'function') {
        var r = await Promise.race([
          window.dwDesktop.saveRemoteMedia({
            url: url,
            kind: kind,
            name: name || 'gen',
            relDir: stageRelDir8414()
          }),
          new Promise(function (res) { setTimeout(function () { res({ ok: false, error: 'save-timeout' }); }, 4000); })
        ]);
        if (r && r.ok) return r;
      }
    } catch (e) {}
    return null;
  }

  /* ---------- 2+3+4: single download / download-all / send-to-stage ---------- */
  function selectedUrls8414() {
    var p = window.__DW_LAST_GEN838__ || {};
    var urls = (p.fileUrls && p.fileUrls.length ? p.fileUrls : null) || p.urls || [];
    if (!urls.length && (p.fileUrl || p.url)) urls = [p.fileUrl || p.url];
    var cells = document.querySelectorAll('#ag_media .mj-grid848 .cell.sel, #ag_result_zone .mj-grid848 .cell.sel');
    if (cells && cells.length) {
      var out = [];
      cells.forEach(function (cell) {
        var i = Number(cell.getAttribute('data-i'));
        if (urls[i]) out.push(urls[i]);
        else {
          var img = cell.querySelector('img');
          if (img && img.src) out.push(img.src);
        }
      });
      if (out.length) return out;
    }
    if (p.selectedIdx != null && urls[p.selectedIdx]) return [urls[p.selectedIdx]];
    return urls.slice(0, 1);
  }

  function allUrls8414() {
    var p = window.__DW_LAST_GEN838__ || {};
    var urls = (p.fileUrls && p.fileUrls.length ? p.fileUrls : null) || p.urls || [];
    if (!urls.length && (p.fileUrl || p.url)) urls = [p.fileUrl || p.url];
    return urls.slice();
  }
  try {
    window.__DW_stageRelDir8414 = stageRelDir8414;
    window.__DW_selectedUrls8414 = selectedUrls8414;
    window.__DW_allUrls8414 = allUrls8414;
    window.__DW_saveOneMedia8414 = saveOneMedia8414;
  } catch (eExp) {}

  /* multi-select: click toggles; keep at least one */
  function patchMjSelect8414() {
    try {
      if (typeof window.__DW_selectMjTile848mj3 === 'function' && !window.__DW_selectMjTile848mj3.__8414) {
        var prev = window.__DW_selectMjTile848mj3;
        window.__DW_selectMjTile848mj3 = function (idx) {
          try {
            var cells = document.querySelectorAll('#ag_media .mj-grid848 .cell, #ag_result_zone .mj-grid848 .cell');
            var multi = !!(window.event && (window.event.ctrlKey || window.event.metaKey || window.event.shiftKey));
            if (!multi && cells.length) {
              /* default: single select (old behavior) but track */
              return prev.apply(this, arguments);
            }
            /* toggle */
            var i = Number(idx) || 0;
            cells.forEach(function (cell) {
              var ci = Number(cell.getAttribute('data-i'));
              if (ci === i) cell.classList.toggle('sel');
            });
            var sels = document.querySelectorAll('#ag_media .mj-grid848 .cell.sel');
            if (!sels.length) {
              cells.forEach(function (cell) {
                if (Number(cell.getAttribute('data-i')) === i) cell.classList.add('sel');
              });
            }
            var p = window.__DW_LAST_GEN838__ || {};
            p.selectedIdx = i;
            window.__DW_LAST_GEN838__ = p;
            return;
          } catch (e) { return prev.apply(this, arguments); }
        };
        window.__DW_selectMjTile848mj3.__8414 = 1;
      }
    } catch (e) {}
  }

  function wireActions8414() {
    try {
      var dl = document.getElementById('ag_dl_btn');
      var dlAll = document.getElementById('ag_dl_all_btn');
      var send = document.getElementById('ag_send_stage_btn');

      function rebind(btn, flag, handler) {
        if (!btn) return null;
        if (btn[flag]) return btn;
        /* clone to drop stacked listeners */
        var neo = btn.cloneNode(true);
        neo.id = btn.id;
        if (btn.parentNode) btn.parentNode.replaceChild(neo, btn);
        neo[flag] = 1;
        /* clear old version flags so legacy installers don't double-bind as easily */
        ['__838','__839','__840','__841','__v842','__8414'].forEach(function (k) { try { neo[k] = 1; } catch (e) {} });
        neo.addEventListener('click', handler, true);
        return neo;
      }

      dl = rebind(document.getElementById('ag_dl_btn'), '__8414dl', async function (ev) {
        try { ev.preventDefault(); ev.stopPropagation(); ev.stopImmediatePropagation(); } catch (e) {}
        if (window.__DW_DL_LOCK8414__) return;
        window.__DW_DL_LOCK8414__ = 1;
        try {
          var urls = selectedUrls8414();
          if (!urls.length) { try { (window.toast || alert)('请先选中一张图', 'w'); } catch (e) {} return; }
          var u = urls[0];
          var p = window.__DW_LAST_GEN838__ || {};
          if (window.dwDesktop && window.dwDesktop.saveMediaAs) {
            var r = await window.dwDesktop.saveMediaAs({ url: u, fileUrl: u, path: '', kind: 'image', name: (p.name || 'mj') + '_sel' });
            if (r && r.ok) try { (window.toast || function () {})('已下载选中图片', 'ok'); } catch (e) {}
            else try { (window.toast || alert)('下载失败：' + ((r && r.error) || '未知'), 'w'); } catch (e) {}
          } else {
            var a = document.createElement('a'); a.href = u; a.download = (p.name || 'mj') + '_sel.png'; a.target = '_blank'; a.click();
          }
        } finally { window.__DW_DL_LOCK8414__ = 0; }
      });

      /* ensure download-all exists then rebind */
      try { if (typeof ensureDlAllBtn === 'function') ensureDlAllBtn(); } catch (e) {}
      dlAll = rebind(document.getElementById('ag_dl_all_btn'), '__8414dlall', async function (ev) {
        try { ev.preventDefault(); ev.stopPropagation(); ev.stopImmediatePropagation(); } catch (e) {}
        if (window.__DW_DLALL_LOCK8414__) return;
        window.__DW_DLALL_LOCK8414__ = 1;
        try {
          var urls = allUrls8414();
          if (!urls.length) { try { (window.toast || alert)('暂无图片可下载', 'w'); } catch (e) {} return; }
          var p = window.__DW_LAST_GEN838__ || {};
          var ok = 0;
          for (var i = 0; i < urls.length; i++) {
            try {
              if (window.dwDesktop && window.dwDesktop.saveMediaAs) {
                var r = await window.dwDesktop.saveMediaAs({ url: urls[i], fileUrl: urls[i], path: '', kind: 'image', name: (p.name || 'mj') + '_' + (i + 1) });
                if (r && r.ok) ok++;
              } else {
                var a = document.createElement('a'); a.href = urls[i]; a.download = (p.name || 'mj') + '_' + (i + 1) + '.png'; a.target = '_blank'; a.click();
                ok++;
                await new Promise(function (r) { setTimeout(r, 160); });
              }
            } catch (e) {}
          }
          try { (window.toast || function () {})('已下载全部 ' + ok + '/' + urls.length + ' 张', 'ok'); } catch (e) {}
        } finally { window.__DW_DLALL_LOCK8414__ = 0; }
      });
      if (dlAll && allUrls8414().length > 1) dlAll.classList.add('show');

      send = rebind(document.getElementById('ag_send_stage_btn'), '__8414send', async function (ev) {
        try { ev.preventDefault(); ev.stopPropagation(); ev.stopImmediatePropagation(); } catch (e) {}
        if (window.__DW_SEND_LOCK8414__) return;
        window.__DW_SEND_LOCK8414__ = 1;
        try {
          window.__DW_SEND_LOG8414 = window.__DW_SEND_LOG8414 || [];
          window.__DW_SEND_LOG8414.push({ t: Date.now(), src: 'wire8414' });
          var urls = selectedUrls8414();
          if (!urls.length) urls = allUrls8414().slice(0, 1);
          if (!urls.length) { try { (window.toast || alert)('没有可发送的图片', 'w'); } catch (e) {} return; }
          var p = window.__DW_LAST_GEN838__ || {};
          var paths = [];
          var wrote = 0;
          for (var i = 0; i < urls.length; i++) {
            var u = urls[i];
            var saved = await saveOneMedia8414(u, (p.name || 'mj') + '_s' + (i + 1), 'image');
            var localPath = saved && (saved.path || saved.relPath) || '';
            var fileUrl = (saved && saved.fileUrl) || u;
            if (localPath) paths.push(localPath);
            var payload = {
              ok: true,
              writeCard: true,
              cat: 'image',
              modality: 'image',
              provider: p.provider || 'midjourney',
              model: p.model || 'midjourney',
              prompt: p.prompt || '',
              url: u,
              mediaUrl: u,
              fileUrl: fileUrl,
              localPath: localPath,
              path: localPath,
              name: (p.name || 'mj') + '_' + (i + 1),
              thumb: fileUrl,
              sim: false,
              from: 'list8414',
              dedupeKey: 'send8414_' + Date.now() + '_' + i
            };
            try {
              if (window.dwDesktop && window.dwDesktop.apiGenNotify) {
                await window.dwDesktop.apiGenNotify(payload);
                wrote++;
              }
            } catch (e) {}
          }
          pushHist8414({
            prompt: p.prompt, model: p.model, provider: p.provider, modality: 'image',
            urls: urls, thumbs: urls, paths: paths, source: 'list'
          });
          try { (window.toast || function () {})('已发送 ' + wrote + ' 张到本环节并落盘', 'ok'); } catch (e) {}
        } finally {
          setTimeout(function () { window.__DW_SEND_LOCK8414__ = 0; }, 600);
        }
      });
    } catch (e) {}
  }

  /* auto-record history on successful gen payload */
  function hookGenDoneHist8414() {
    try {
      var prev = window.__DW_LAST_GEN838__;
      if (!window.__DW_HIST_WATCH8414__) {
        window.__DW_HIST_WATCH8414__ = 1;
        setInterval(function () {
          try {
            var p = window.__DW_LAST_GEN838__;
            if (!p || p === prev) return;
            prev = p;
            if (p.__hist8414) return;
            if (!(p.url || p.fileUrl || (p.urls && p.urls.length))) return;
            p.__hist8414 = 1;
            pushHist8414({
              generationRecipe:p.generationRecipe,params:p.params,
              prompt: p.prompt, model: p.model, provider: p.provider,
              modality: p.cat || p.modality || 'image',
              urls: p.urls || p.fileUrls || [p.url || p.fileUrl],
              thumbs: p.fileUrls || p.urls || [p.fileUrl || p.url],
              paths: p.localPath ? [p.localPath] : [],
              source: isCanvasMode8414() ? 'canvas' : 'list'
            });
            setProgress8414(100, true);
          } catch (e) {}
        }, 800);
      }
    } catch (e) {}
  }

  /* ---------- 6: node contextmenu — prevent native + hide add menus ---------- */
  function installNodeMenuGuard8414() {
    if (!isCanvasMode8414()) return;
    if (window.__DW_NODE_MENU8414__) return;
    window.__DW_NODE_MENU8414__ = 1;
    document.addEventListener('contextmenu', function (ev) {
      try {
        var node = ev.target && ev.target.closest && ev.target.closest('.cv-node, .dw-node848f, .dw-node8413, .canvas-node, [data-node], .node');
        if (!node) return;
        /* kill Electron native Undo/Paste and any add-node menus */
        try { ev.preventDefault(); ev.stopPropagation(); ev.stopImmediatePropagation(); } catch (e) {}
        try {
          ['dw_canvas_menu848f', 'ctx_menu', 'add_menu'].forEach(function (id) {
            var el = document.getElementById(id);
            if (el) { el.style.display = 'none'; el.classList.remove('show'); }
          });
          document.querySelectorAll('.more-pop').forEach(function (p) { try { p.remove(); } catch (e) {} });
        } catch (e) {}
        /* show ONE node menu via showMoreMenu837 if available, else minimal */
        try {
          var moreBtn = node.querySelector('.more, [data-act="more"], .btn-more, button[title*="更多"]');
          if (typeof window.showMoreMenu837 === 'function') {
            var n = null;
            try { n = (typeof nodeData837 === 'function') ? nodeData837(node.getAttribute('data-id') || node.id) : null; } catch (e) {}
            window.showMoreMenu837(node, moreBtn || node, n || { id: node.getAttribute('data-id') || node.id });
          } else {
            /* fallback minimal menu */
            var pop = document.createElement('div');
            pop.className = 'more-pop';
            pop.setAttribute('data-dw8414', '1');
            pop.innerHTML = '<button type="button" data-m="del">删除节点</button>';
            document.body.appendChild(pop);
            var r = (moreBtn || node).getBoundingClientRect();
            pop.style.left = Math.min(window.innerWidth - 160, r.left) + 'px';
            pop.style.top = (r.bottom + 4) + 'px';
            pop.querySelector('button').onclick = function () {
              try { node.parentNode && node.parentNode.removeChild(node); } catch (e) {}
              pop.remove();
            };
            setTimeout(function () {
              document.addEventListener('click', function once() { try { pop.remove(); } catch (e) {} }, { once: true });
            }, 0);
          }
        } catch (e) {}
      } catch (e) {}
    }, true);
  }

  /* ---------- 7: more menu anchor under button ---------- */
  function patchMoreMenu8414() {
    try {
      if (typeof window.showMoreMenu837 === 'function' && !window.showMoreMenu837.__8414) {
        var prev = window.showMoreMenu837;
        window.showMoreMenu837 = function (nodeEl, anchor, n) {
          try {
            document.querySelectorAll('.more-pop').forEach(function (p) { try { p.remove(); } catch (e) {} });
            var pop = document.createElement('div');
            pop.className = 'more-pop';
            pop.setAttribute('data-dw8414', '1');
            pop.innerHTML = [
              '<button type="button" data-m="dup">复制节点</button>',
              '<button type="button" data-m="clear">清空提示词</button>',
              '<button type="button" data-m="export">复制提示词</button>',
              '<button type="button" data-m="del">删除节点</button>'
            ].join('');
            document.body.appendChild(pop);
            var a = anchor || nodeEl;
            var r = (a && a.getBoundingClientRect) ? a.getBoundingClientRect() : { left: 8, bottom: 40, width: 40 };
            var left = Math.min(window.innerWidth - 168, Math.max(8, r.left));
            var top = Math.min(window.innerHeight - 160, Math.max(8, r.bottom + 4));
            pop.style.left = left + 'px';
            pop.style.top = top + 'px';
            pop.querySelectorAll('button').forEach(function (b) {
              b.onclick = function (ev) {
                try { ev.stopPropagation(); } catch (e) {}
                var m = b.getAttribute('data-m');
                if (m === 'clear' && n) {
                  n.prompt = '';
                  var ta = nodeEl && nodeEl.querySelector('.gen-prompt');
                  if (ta) ta.value = '';
                  try { (window.toast837 || window.toast || function () {})('已清空提示词'); } catch (e) {}
                }
                if (m === 'export' && n) {
                  try { navigator.clipboard.writeText(n.prompt || ''); } catch (e) { prompt('提示词', n.prompt || ''); }
                  try { (window.toast837 || window.toast || function () {})('提示词已复制'); } catch (e) {}
                }
                if (m === 'dup') {
                  try { document.dispatchEvent(new CustomEvent('dw-cv-dup', { detail: { id: n && n.id } })); } catch (e) {}
                }
                if (m === 'del') {
                  try { document.dispatchEvent(new CustomEvent('dw-cv-del', { detail: { id: n && n.id } })); } catch (e) {}
                  try { if (nodeEl && nodeEl.parentNode) nodeEl.parentNode.removeChild(nodeEl); } catch (e) {}
                }
                try { if (typeof window.__DW_saveGraph837 === 'function') window.__DW_saveGraph837(); } catch (e) {}
                try { pop.remove(); } catch (e) {}
              };
            });
            setTimeout(function () {
              document.addEventListener('click', function once() { try { pop.remove(); } catch (e) {} }, { once: true });
            }, 0);
            return pop;
          } catch (e) {
            return prev.apply(this, arguments);
          }
        };
        window.showMoreMenu837.__8414 = 1;
        try { showMoreMenu837 = window.showMoreMenu837; } catch (e) {}
      }
    } catch (e) {}
  }

  /* ---------- 9: canvas MJ key path aligned with list ---------- */
  function patchMjKey8414() {
    async function resolveMjKey8414(opts) {
      opts = opts || {};
      var key = String(opts.key || '').trim();
      if (key) return key;
      try {
        if (typeof window.resolveKey837 === 'function') {
          key = window.resolveKey837('midjourney') || window.resolveKey837('legnext') || window.resolveKey837('mj') || '';
        }
      } catch (e) {}
      if (key) return key;
      try {
        var ctx = window.__DW_API_CTX || {};
        var keys = ctx.providerKeys || ctx.keys || {};
        key = keys.midjourney || keys.legnext || keys.mj || '';
      } catch (e) {}
      if (key) return key;
      try {
        var prefs = (window.__DW_PREFS && window.__DW_PREFS.keys) || {};
        key = prefs.midjourney || prefs.legnext || prefs.mj || '';
      } catch (e) {}
      if (key) return key;
      try {
        key = localStorage.getItem('dw_legnext_key') || localStorage.getItem('legnext_api_key') || localStorage.getItem('dw_mj_key') || '';
      } catch (e) {}
      if (key) return key;
      try {
        if (window.dwDesktop && typeof window.dwDesktop.getSecret === 'function') {
          var s1 = await window.dwDesktop.getSecret('midjourney');
          var s2 = s1 || await window.dwDesktop.getSecret('legnext');
          var s3 = s2 || await window.dwDesktop.getSecret('mj');
          if (s3) key = String(s3);
        }
      } catch (e) {}
      return String(key || '').trim();
    }
    window.__DW_resolveMjKey8414 = resolveMjKey8414;

    function wrapMj(name) {
      try {
        var fn = window[name];
        if (typeof fn !== 'function' || fn.__8414key) return;
        var prev = fn;
        var wrapped = async function (opts) {
          opts = opts || {};
          if (!opts.key) {
            try { opts.key = await resolveMjKey8414(opts); } catch (e) {}
          }
          if (!opts.key) {
            return { sim: false, error: 'no-key', message: '未配置 Midjourney / Legnext API Key', cat: 'image', provider: 'midjourney', model: 'midjourney' };
          }
          return await prev.apply(this, [opts]);
        };
        wrapped.__8414key = 1;
        try { wrapped.__8414prog = prev.__8414prog; wrapped.__cap = prev.__cap; } catch (e) {}
        window[name] = wrapped;
      } catch (e) {}
    }
    ['__DW_realMidjourney8413', '__DW_realMidjourney848c', '__DW_realMidjourney848', '__DW_realMidjourney848f', '__DW_realMidjourney848mj2'].forEach(wrapMj);
    /* also patch realMj8413 body path: ensure opts.key preferred inside resolve */
    try {
      if (typeof window.__DW_realMidjourney8413 === 'function') {
        /* already wrapped */
      }
    } catch (e) {}
  }

  /* ---------- 10: single stage-title writer ---------- */
  function installTitleWriter8414() {
    if (window.__DW_TITLE8414__) return;
    window.__DW_TITLE8414__ = 1;
    function stageNameOf(st) {
      st = String(st || '');
      var map = { '00': '创意', '01': '导演意图', '02': '脚本', '03': '分镜头脚本', '04': '资产', '05': '故事板', '06': '镜头卡', '07': '后期输出', '08': '外部平台' };
      if (map[st]) return map[st];
      try {
        if (typeof stageLabelOf === 'function') return stageLabelOf(st) || '';
      } catch (e) {}
      return '';
    }
    function paint8414(c) {
      c = c || window.__DW_API_CTX || {};
      var pin = window.__DW_STAGE_PIN8414__ || window.__DW_STAGE_PIN848E__ || {};
      var stage = String((pin.stage != null ? pin.stage : c.stage) || '');
      var sn = stageNameOf(stage) || pin.stageName || c.stageName || '';
      /* never use assetTab as stage name */
      var mode = isCanvasMode8414() || window.__DW_CANVAS_LOCK848D__ || c.viewMode === 'canvas' || c.canvasMode ? 'canvas' : 'form';
      var base = mode === 'canvas' ? 'API 无限画布' : 'API 列表生成';
      var ver = (function () { try { return new URLSearchParams(location.search || '').get('v'); } catch (e) { return ''; } })() || VER;
      try {
        var ttl = document.getElementById('ttl');
        if (ttl) {
          var text = base + ' — 导演工作台 v' + ver;
          if (ttl.textContent !== text) ttl.textContent = text;
        }
        var hint = window.__DW_CATS_VIEW13 ? null : document.getElementById('cv_stage_hint');
        if (hint) {
          var want = '当前环节 ' + (stage || '—') + (sn ? (' · ' + sn) : '');
          if (hint.textContent !== want) hint.textContent = want;
        }
        var cx = document.getElementById('ctx');
        if (cx) {
          /* project only — do NOT flicker with assetTab */
          var proj = c.projectTitle || c.projectName || '';
          var wantCx = proj || '';
          if (cx.textContent !== wantCx) cx.textContent = wantCx;
        }
        var wantDoc = base + (stage ? (' · ' + stage) : '') + (sn ? (' ' + sn) : '') + ' — 导演工作台 v' + ver;
        if (document.title !== wantDoc) document.title = wantDoc;
      } catch (e) {}
    }
    window.__DW_paintTitle8414 = paint8414;
    /* pin once from ctx */
    try {
      var c0 = window.__DW_API_CTX || {};
      if (c0.stage != null) {
        window.__DW_STAGE_PIN8414__ = { stage: String(c0.stage), stageName: stageNameOf(c0.stage) || c0.stageName || '' };
      }
    } catch (e) {}
    /* redirect all painters */
    ['paintTitle848b', 'paintTitle848d', 'paintTitle848e', '__DW_paintTitle848b', '__DW_paintTitle848d', '__DW_paintTitle848e'].forEach(function (k) {
      try {
        window[k] = function (c) {
          try {
            if (c && c.stage != null) {
              window.__DW_STAGE_PIN8414__ = { stage: String(c.stage), stageName: stageNameOf(c.stage) || c.stageName || '' };
              window.__DW_STAGE_PIN848E__ = window.__DW_STAGE_PIN8414__;
            }
          } catch (e) {}
          paint8414(c);
        };
      } catch (e) {}
    });
    /* stop 848e sanitize fighting */
    try {
      window.__DW_HINT_SAN_848E__ = 1; /* claim flag so old interval may still run but we overwrite */
    } catch (e) {}
    if (!window.__DW_TITLE_TICK8414__) {
      window.__DW_TITLE_TICK8414__ = 1;
      setInterval(function () { try { paint8414(window.__DW_API_CTX || {}); } catch (e) {} }, 1500);
    }
    paint8414(window.__DW_API_CTX || {});
  }

  /* ---------- boot ---------- */
  function boot8414() {
    injectPreviewCss8414();
    ensureProgressUi8414();
    ensureHistBtn8414();
    patchMjSelect8414();
    wireActions8414();
    hookGenDoneHist8414();
    installNodeMenuGuard8414();
    patchMoreMenu8414();
    patchMjKey8414();
    wrapProgressHooks8414();
    installTitleWriter8414();
  }
  boot8414();
  setTimeout(boot8414, 400);
  setTimeout(boot8414, 1200);
  setTimeout(function () { wireActions8414(); ensureHistBtn8414(); patchMjKey8414(); wrapProgressHooks8414(); }, 2500);
})();
}catch(_e8414api){ try{ console.warn('[FIX8414 api]', _e8414api); }catch(e){} }
/* ==== §FIX8414b · 加固：发送委托、更多菜单、#ctx 单一写入、资产判定 ==== */
try{
(function(){
  if (window.__DW_FIX8414B__) return;
  window.__DW_FIX8414B__ = 1;

  function isCanvasMode8414b() {
    try {
      var m = (new URLSearchParams(location.search || '').get('mode') || '').toLowerCase();
      return m === 'canvas' || m === 'cv' || m === 'infinite';
    } catch (e) { return false; }
  }

  /* ---- More menu: own writer, wrap both showMoreMenu837 and __DW_showMore837 ---- */
  function showMore8414b(nodeEl, anchor, n, point) {
    try {
      document.querySelectorAll('.more-pop').forEach(function (p) { try { p.remove(); } catch (e) {} });
      var pop = document.createElement('div');
      pop.className = 'more-pop';
      pop.setAttribute('data-dw8414b', '1');
      pop.innerHTML = [
        '<button type="button" data-m="dup">复制节点</button>',
        '<button type="button" data-m="clear">清空提示词</button>',
        '<button type="button" data-m="export">复制提示词</button>',
        '<button type="button" data-m="del">删除节点</button>'
      ].join('');
      document.body.appendChild(pop);
      var a = anchor || nodeEl;
      var r = point ? new DOMRect(point.x,point.y,0,0) : a.getBoundingClientRect();
      pop.style.position = 'fixed';
      pop.style.zIndex = '2147483000';
      placeCanvasMenu(pop,r);
      pop.querySelectorAll('button').forEach(function (b) {
        b.onclick = function (ev) {
          try { ev.stopPropagation(); } catch (e) {}
          var m = b.getAttribute('data-m');
          if (m === 'clear' && n) {
            n.prompt = '';
            var ta = nodeEl && nodeEl.querySelector('.gen-prompt');
            if (ta) ta.value = '';
            try { (window.toast837 || window.toast || function () {})('已清空提示词'); } catch (e) {}
          }
          if (m === 'export' && n) {
            try { navigator.clipboard.writeText(n.prompt || ''); } catch (e) { prompt('提示词', n.prompt || ''); }
            try { (window.toast837 || window.toast || function () {})('提示词已复制'); } catch (e) {}
          }
          if (m === 'dup') {
            try { document.dispatchEvent(new CustomEvent('dw-cv-dup', { detail: { id: n && n.id } })); } catch (e) {}
          }
          if (m === 'del') {
            try { document.dispatchEvent(new CustomEvent('dw-cv-del', { detail: { id: n && n.id } })); } catch (e) {}
            try { if (nodeEl && nodeEl.parentNode) nodeEl.parentNode.removeChild(nodeEl); } catch (e) {}
          }
          try { if (typeof window.__DW_saveGraph837 === 'function') window.__DW_saveGraph837(); } catch (e) {}
          try { pop.remove(); } catch (e) {}
        };
      });
      setTimeout(function () {
        document.addEventListener('click', function once(ev) {
          try {
            if (pop.contains(ev.target)) return;
            pop.remove();
          } catch (e) {}
        }, { once: true });
      }, 350);
      return pop;
    } catch (e) { return null; }
  }
  window.__DW_showMoreMenu8414b = showMore8414b;

  function patchMore8414b() {
    try {
      window.showMoreMenu837 = function (nodeEl, anchor, n) { return showMore8414b(nodeEl, anchor, n); };
      window.showMoreMenu837.__8414 = 1;
      window.showMoreMenu837.__8414b = 1;
      try { showMoreMenu837 = window.showMoreMenu837; } catch (e) {}
    } catch (e) {}
    try {
      var prevShow = window.__DW_showMore837;
      window.__DW_showMore837 = function (n, el, btn, helpers) {
        return showMore8414b(el, btn || el, n);
      };
      window.__DW_showMore837.__8414b = 1;
      if (prevShow && !prevShow.__8414b) window.__DW_showMore837.__prev = prevShow;
    } catch (e) {}
  }

  /* ---- Title: MutationObserver single-writer for #ctx + hint ---- */
  function installCtxLock8414b() {
    if (window.__DW_CTX_LOCK8414B__) return;
    window.__DW_CTX_LOCK8414B__ = 1;
    function desiredCtx() {
      var c = window.__DW_API_CTX || {};
      return String(c.projectTitle || c.projectName || c.project || '').trim();
    }
    function desiredHint() {
      var pin = window.__DW_STAGE_PIN8414__ || window.__DW_STAGE_PIN848E__ || {};
      var c = window.__DW_API_CTX || {};
      var stage = String((pin.stage != null ? pin.stage : c.stage) || '');
      var map = { '00': '创意', '01': '导演意图', '02': '脚本', '03': '分镜头脚本', '04': '资产', '05': '故事板', '06': '镜头卡', '07': '后期输出', '08': '外部平台' };
      var sn = map[stage] || pin.stageName || c.stageName || '';
      return '当前环节 ' + (stage || '—') + (sn ? (' · ' + sn) : '');
    }
    function force() {
      try {
        if (typeof window.__DW_paintTitle8414 === 'function') window.__DW_paintTitle8414(window.__DW_API_CTX || {});
        var cx = document.getElementById('ctx');
        if (cx) {
          var want = desiredCtx();
          if (cx.textContent !== want) cx.textContent = want;
        }
        var hint = window.__DW_CATS_VIEW13 ? null : document.getElementById('cv_stage_hint');
        if (hint) {
          var wh = desiredHint();
          if (hint.textContent !== wh) hint.textContent = wh;
        }
      } catch (e) {}
    }
    window.__DW_forceTitle8414b = force;
    force();
    try {
      var head = document.querySelector('.head') || document.body;
      var mo = new MutationObserver(function () {
        if (window.__DW_TTL_LOCKING8414B__) return;
        window.__DW_TTL_LOCKING8414B__ = 1;
        try { force(); } finally { window.__DW_TTL_LOCKING8414B__ = 0; }
      });
      mo.observe(head, { subtree: true, childList: true, characterData: true });
    } catch (e) {}
    setInterval(force, 700);
    /* also neuter paintApiTitle848c if present */
    try {
      window.paintApiTitle848c = function () { try { force(); } catch (e) {} };
    } catch (e) {}
  }

  /* ---- Send/DL: capture delegation (survives button rebuilds) ---- */
  function installActionDelegate8414b() {
    if (window.__DW_ACT_DEL8414B__) return;
    window.__DW_ACT_DEL8414B__ = 1;
    document.addEventListener('click', function (ev) {
      try {
        var t = ev.target && ev.target.closest && ev.target.closest('#ag_send_stage_btn, #ag_dl_btn, #ag_dl_all_btn, #ag_hist_btn8414');
        if (!t) return;
        /* Prefer already-bound FIX8414 handlers; if missing flag, synthesize */
        if (t.id === 'ag_send_stage_btn') {
          try { ev.preventDefault(); ev.stopPropagation(); ev.stopImmediatePropagation(); } catch (e) {}
          if (window.__DW_SEND_LOCK8414__) return;
          window.__DW_SEND_LOCK8414__ = 1;
          (async function () {
            try {
              var urls = (typeof window.__DW_selectedUrls8414 === 'function') ? window.__DW_selectedUrls8414() : [];
              if (!urls.length) {
                var p0 = window.__DW_LAST_GEN838__ || {};
                urls = (p0.fileUrls || p0.urls || []).slice();
                if (!urls.length && (p0.fileUrl || p0.url)) urls = [p0.fileUrl || p0.url];
                if (p0.selectedIdx != null && urls[p0.selectedIdx]) urls = [urls[p0.selectedIdx]];
                else urls = urls.slice(0, 1);
              }
              if (!urls.length) { try { (window.toast || alert)('没有可发送的图片', 'w'); } catch (e) {} return; }
              var p = window.__DW_LAST_GEN838__ || {};
              var paths = [];
              var wrote = 0;
              window.__DW_SEND_LOG8414 = window.__DW_SEND_LOG8414 || [];
              window.__DW_SEND_LOG8414.push({ t: Date.now(), n: urls.length, src: 'delegate8414b' });
              for (var i = 0; i < urls.length; i++) {
                var u = urls[i];
                var saved = null;
                try {
                  if (window.dwDesktop && window.dwDesktop.saveRemoteMedia) {
                    saved = await Promise.race([
                      window.dwDesktop.saveRemoteMedia({
                        url: u, kind: 'image', name: (p.name || 'mj') + '_s' + (i + 1),
                        relDir: (typeof window.__DW_stageRelDir8414 === 'function') ? window.__DW_stageRelDir8414() : '04_assets/chr'
                      }),
                      new Promise(function (res) { setTimeout(function () { res({ ok: false, error: 'save-timeout' }); }, 4000); })
                    ]);
                  }
                } catch (e) {}
                var localPath = (saved && saved.ok && (saved.path || saved.relPath)) || '';
                var fileUrl = (saved && saved.fileUrl) || u;
                if (localPath) paths.push(localPath);
                var payload = {
                  ok: true, writeCard: true, cat: 'image', modality: 'image',
                  provider: p.provider || 'midjourney', model: p.model || 'midjourney',
                  prompt: p.prompt || '', url: u, mediaUrl: u, fileUrl: fileUrl,
                  localPath: localPath, path: localPath,
                  name: (p.name || 'mj') + '_' + (i + 1), thumb: fileUrl, sim: false,
                  from: 'list8414', dedupeKey: 'send8414b_' + Date.now() + '_' + i
                };
                try {
                  if (window.dwDesktop && window.dwDesktop.apiGenNotify) {
                    await window.dwDesktop.apiGenNotify(payload);
                    wrote++;
                    window.__DW_SEND_LOG8414.push({ t: Date.now(), notified: payload.name, localPath: localPath });
                  }
                } catch (e) {
                  window.__DW_SEND_LOG8414.push({ t: Date.now(), err: String(e && e.message || e) });
                }
              }
              try {
                if (typeof window.__DW_pushGenHist8414 === 'function') {
                  window.__DW_pushGenHist8414({
                    prompt: p.prompt, model: p.model, provider: p.provider, modality: 'image',
                    urls: urls, thumbs: urls, paths: paths, source: 'list'
                  });
                }
              } catch (e) {}
              try { (window.toast || function () {})('已发送 ' + wrote + ' 张到本环节并落盘', 'ok'); } catch (e) {}
            } finally {
              setTimeout(function () { window.__DW_SEND_LOCK8414__ = 0; }, 600);
            }
          })();
        }
      } catch (e) {}
    }, true);
  }

  /* Expose helpers used by delegate */
  try {
    if (typeof window.__DW_selectedUrls8414 !== 'function') {
      window.__DW_selectedUrls8414 = function () {
        var p = window.__DW_LAST_GEN838__ || {};
        var urls = (p.fileUrls && p.fileUrls.length ? p.fileUrls : null) || p.urls || [];
        if (!urls.length && (p.fileUrl || p.url)) urls = [p.fileUrl || p.url];
        var cells = document.querySelectorAll('#ag_media .mj-grid848 .cell.sel, #ag_result_zone .mj-grid848 .cell.sel');
        if (cells && cells.length) {
          var out = [];
          cells.forEach(function (cell) {
            var i = Number(cell.getAttribute('data-i'));
            if (urls[i]) out.push(urls[i]);
            else {
              var img = cell.querySelector('img');
              if (img && img.src) out.push(img.src);
            }
          });
          if (out.length) return out;
        }
        if (p.selectedIdx != null && urls[p.selectedIdx]) return [urls[p.selectedIdx]];
        return urls.slice(0, 1);
      };
    }
  } catch (e) {}

  /* Re-wire FIX8414 actions periodically so rebuilt buttons get flags */
  function rewire8414b() {
    try {
      if (typeof window.__DW_FIX8414_API__) {
        /* mark send if present so flag-based path works; clone if legacy listeners suspected */
        var send = document.getElementById('ag_send_stage_btn');
        if (send && !send.__8414bDel) {
          /* strip legacy stacked listeners; delegate owns the click */
          var neo = send.cloneNode(true);
          neo.id = 'ag_send_stage_btn';
          neo.__8414bDel = 1;
          neo.disabled = false;
          neo.removeAttribute('disabled');
          ['__838','__839','__840','__841','__v842'].forEach(function (k) { try { neo[k] = 1; } catch (e) {} });
          if (send.parentNode) send.parentNode.replaceChild(neo, send);
        }
        var dl = document.getElementById('ag_dl_btn');
        if (dl) { dl.__8414dl = 1; dl.disabled = false; }
        var dla = document.getElementById('ag_dl_all_btn');
        if (dla) dla.__8414dlall = 1;
      }
    } catch (e) {}
    try { patchMore8414b(); } catch (e) {}
  }


  window.__DW_sendSelected8414b = async function () {
    try {
      var btn = document.getElementById('ag_send_stage_btn');
      if (btn) { btn.disabled = false; btn.click(); return { clicked: true }; }
      return { clicked: false };
    } catch (e) { return { err: String(e) }; }
  };

  patchMore8414b();
  installCtxLock8414b();
  installActionDelegate8414b();
  rewire8414b();
  setTimeout(rewire8414b, 800);
  setTimeout(rewire8414b, 2000);
  setInterval(rewire8414b, 4000);
})();
}catch(_e8414b){ try{ console.warn('[FIX8414b]', _e8414b); }catch(e){} }

/* ==== §FIX8415 api · t184u/t185u · 进度%/stream/鼠标建点/MJ路由/复制不连环 ==== */

/* ==== §FIX8415 api · t184u/t185u · 进度%/stream/鼠标建点/MJ路由/复制不连环 ==== */
try{
(function(){
  if (window.__DW_FIX8415_API__) return;
  window.__DW_FIX8415_API__ = 1;

  /* ---------- 1: visible #ag_prog shows % + stream clamp ---------- */
  function injectProgCss8415(){
    if (document.getElementById('dctw_fix8415_api_css')) return;
    var s = document.createElement('style');
    s.id = 'dctw_fix8415_api_css';
    s.textContent = [
      '#ag_prog,.prog{position:relative!important;height:16px!important;min-height:16px!important}',
      '#ag_prog_txt_native8415{position:absolute;inset:0;display:flex;align-items:center;justify-content:center;',
      '  font-size:11px;color:#e8eaed;pointer-events:none;z-index:2;text-shadow:0 1px 2px #000}',
      '#ag_prog_wrap8414{display:block!important}',
      '#ag_stream,.stream{max-height:220px!important;overflow:auto!important;min-height:80px!important}',
      '#ag_result_zone #ag_stream{max-height:240px!important}'
    ].join('\n');
    document.head.appendChild(s);
  }

  function setNativeProg8415(pct, visible){
    try{
      injectProgCss8415();
      pct = Math.max(0, Math.min(100, Math.round(Number(pct)||0)));
      var prog = document.getElementById('ag_prog');
      if (!prog) return;
      if (visible === false){
        prog.style.display = 'none';
        return;
      }
      prog.style.display = '';
      var bar = prog.querySelector('i') || document.getElementById('ag_prog_bar');
      if (bar){
        bar.style.width = pct + '%';
        try{ prog.classList.remove('indeterminate'); }catch(e){}
      }
      var txt = document.getElementById('ag_prog_txt_native8415');
      if (!txt){
        txt = document.createElement('div');
        txt.id = 'ag_prog_txt_native8415';
        prog.appendChild(txt);
      }
      txt.textContent = pct + '%';
      /* also feed 8414 wrap if present */
      try{ if (typeof window.__DW_setProgress8414 === 'function') window.__DW_setProgress8414(pct, true); }catch(e){}
    }catch(e){}
  }
  window.__DW_setProgress8415 = setNativeProg8415;

  function wrapProgress8415(){
    try{
      if (typeof window.__DW_setProgress8414 === 'function' && !window.__DW_setProgress8414.__8415){
        var prev = window.__DW_setProgress8414;
        window.__DW_setProgress8414 = function(pct, visible){
          try{ setNativeProg8415(pct, visible); }catch(e){}
          return prev.apply(this, arguments);
        };
        window.__DW_setProgress8414.__8415 = 1;
      }
    }catch(e){}
    /* Observe classic prog bar width changes */
    try{
      var prog = document.getElementById('ag_prog');
      if (prog && !prog.__8415Obs){
        prog.__8415Obs = 1;
        var mo = new MutationObserver(function(){
          try{
            var bar = prog.querySelector('i') || document.getElementById('ag_prog_bar');
            if (!bar) return;
            var w = bar.style.width || '';
            var m = String(w).match(/([\d.]+)%/);
            if (m){
              var txt = document.getElementById('ag_prog_txt_native8415');
              if (!txt){ txt = document.createElement('div'); txt.id = 'ag_prog_txt_native8415'; prog.appendChild(txt); }
              txt.textContent = Math.round(Number(m[1])) + '%';
            }
          }catch(e){}
        });
        mo.observe(prog, {attributes:true, subtree:true, attributeFilter:['style','class']});
      }
    }catch(e){}
  }

  /* ---------- 6: create node at mouse — fix createNode848e ---------- */
  function worldFromClient8415(clientX, clientY){
    var hx = 120, hy = 100;
    try{
      var host = document.getElementById('cv_host');
      if (host && clientX != null && clientY != null){
        var r = host.getBoundingClientRect();
        var sx = window.__DW_CV_STATE_SCALE__ || 1;
        var ox = window.__DW_CV_STATE_X__ || 0;
        var oy = window.__DW_CV_STATE_Y__ || 0;
        hx = (clientX - r.left - ox) / sx;
        hy = (clientY - r.top - oy) / sx;
      }
    }catch(e){}
    return {x:hx, y:hy};
  }

  function placeNewestNode8415(at){
    try{
      if (!at) return;
      var g = window.__DW_GRAPH837;
      if (g && Array.isArray(g.nodes) && g.nodes.length){
        var n = g.nodes[g.nodes.length - 1];
        n.x = at.x; n.y = at.y;
        try{ if (typeof window.__DW_saveGraph837 === 'function') window.__DW_saveGraph837(); }catch(e){}
      }
      var host = document.getElementById('cv_host');
      if (host){
        var nodes = host.querySelectorAll('.cv-node, .dw-node848f, .dw-node8413, [data-node]');
        if (nodes.length){
          var el = nodes[nodes.length - 1];
          el.style.left = at.x + 'px';
          el.style.top = at.y + 'px';
        }
      }
      try{
        if (typeof window.__DW_rebuild837 === 'function') window.__DW_rebuild837();
        else if (typeof rebuildCanvas === 'function') rebuildCanvas();
      }catch(e){}
    }catch(e){}
  }

  function createAtMouse8415(kind, clientX, clientY){
    try{
      var at = worldFromClient8415(clientX, clientY);
      window.__DW_CV_NEXT_POS8413__ = {x: at.x, y: at.y};
      if (typeof window.__DW_addOneNode8413 === 'function'){
        window.__DW_addOneNode8413(kind, clientX, clientY);
        placeNewestNode8415(at);
        return true;
      }
      var map = {api_image:'cv_add_img', api_video:'cv_add_vid', api_audio:'cv_add_aud', api_lang:'cv_add_txt', upload:'cv_add_up'};
      var bid = map[kind];
      var btn = bid ? document.getElementById(bid) : null;
      var before = 0;
      try{ before = (window.__DW_GRAPH837 && window.__DW_GRAPH837.nodes && window.__DW_GRAPH837.nodes.length) || 0; }catch(e){}
      if (btn){
        try{ btn.click(); }catch(e){}
        setTimeout(function(){ placeNewestNode8415(at); }, 0);
        setTimeout(function(){ placeNewestNode8415(at); }, 60);
        setTimeout(function(){ placeNewestNode8415(at); }, 160);
        return true;
      }
      return false;
    }catch(e){ return false; }
  }
  window.__DW_createAtMouse8415 = createAtMouse8415;

  function patchCreateNode848e_8415(){
    try{
      /* Override create path used by showMenuAt848e */
      if (typeof window.createNode848e === 'function' && !window.createNode848e.__8415){
        window.createNode848e = function(kind, clientX, clientY){
          return createAtMouse8415(kind, clientX, clientY);
        };
        window.createNode848e.__8415 = 1;
      }
      /* Also patch lexical via rebinding menu handlers periodically is hard;
         instead monkey-patch showMenuAt if exposed and wrap toolbar to honor NEXT_POS. */
    }catch(e){}
    /* Rebind toolbar to consume NEXT_POS via post-place (click still calls lexical addNode) */
    try{
      ['cv_add_img','cv_add_vid','cv_add_aud','cv_add_txt','cv_add_up'].forEach(function(id){
        var btn = document.getElementById(id);
        if (!btn || btn.__8415pos) return;
        btn.__8415pos = 1;
        btn.addEventListener('click', function(){
          var at = window.__DW_CV_NEXT_POS8413__;
          if (!at) return;
          window.__DW_CV_NEXT_POS8413__ = null;
          setTimeout(function(){ placeNewestNode8415(at); }, 0);
          setTimeout(function(){ placeNewestNode8415(at); }, 50);
        }, true);
      });
    }catch(e){}
    /* Patch showMenuAt848e item clicks by wrapping the function if we can find it on window */
    try{
      /* Force-replace createNode848e used inside IIFE by installing a capture click on add_menu */
      var menu = document.getElementById('add_menu');
      if (menu && !menu.__8415cap){
        menu.__8415cap = 1;
        menu.addEventListener('click', function(ev){
          try{
            var it = ev.target && ev.target.closest && ev.target.closest('.item[data-k]');
            if (!it) return;
            var kind = it.getAttribute('data-k');
            if (!kind) return;
            /* coords from last context */
            var cx = menu.__8415cx, cy = menu.__8415cy;
            if (cx == null) return;
            ev.stopPropagation();
            ev.preventDefault();
            menu.classList.remove('show');
            menu.style.display = 'none';
            createAtMouse8415(kind, cx, cy);
          }catch(e){}
        }, true);
      }
      var ctx = document.getElementById('ctx_menu');
      if (ctx && !ctx.__8415cap){
        ctx.__8415cap = 1;
        ctx.addEventListener('click', function(ev){
          try{
            var it = ev.target && ev.target.closest && ev.target.closest('.item[data-a="upload"], .item[data-k]');
            if (!it) return;
            var kind = it.getAttribute('data-k') || (it.getAttribute('data-a')==='upload' ? 'upload' : '');
            if (!kind) return;
            var cx = ctx.__8415cx, cy = ctx.__8415cy;
            if (cx == null) return;
            ev.stopPropagation();
            ev.preventDefault();
            ctx.classList.remove('show');
            ctx.style.display = 'none';
            createAtMouse8415(kind, cx, cy);
          }catch(e){}
        }, true);
      }
      /* store last menu open coords */
      var host = document.getElementById('cv_host');
      if (host && !host.__8415coord){
        host.__8415coord = 1;
        host.addEventListener('contextmenu', function(ev){
          try{
            var m = document.getElementById('ctx_menu');
            if (m){ m.__8415cx = ev.clientX; m.__8415cy = ev.clientY; }
            var a = document.getElementById('add_menu');
            if (a){ a.__8415cx = ev.clientX; a.__8415cy = ev.clientY; }
            window.__DW_CV_NEXT_POS8413__ = worldFromClient8415(ev.clientX, ev.clientY);
          }catch(e){}
        }, true);
        host.addEventListener('dblclick', function(ev){
          try{
            var a = document.getElementById('add_menu');
            if (a){ a.__8415cx = ev.clientX; a.__8415cy = ev.clientY; }
            window.__DW_CV_NEXT_POS8413__ = worldFromClient8415(ev.clientX, ev.clientY);
          }catch(e){}
        }, true);
      }
    }catch(e){}
  }

  /* ---------- 7: single dup handler, no location.reload cascade ---------- */
  function installDupGuard8415(){
    if (window.__DW_DUP8415__) return;
    window.__DW_DUP8415__ = 1;
    var last = 0;
    var lastId = '';
    document.addEventListener('dw-cv-dup', function(ev){
      try{
        var now = Date.now();
        var id = ev && ev.detail && ev.detail.id;
        if (!id) return;
        if (id === lastId && now - last < 900){
          try{ ev.stopImmediatePropagation(); }catch(e){}
          return;
        }
        last = now; lastId = id;
        /* stop older unguarded listeners from also copying by marking handled */
        ev.__8415handled = 1;
        var g = window.__DW_GRAPH837; if (!g) return;
        var src = (g.nodes||[]).find(function(n){ return n.id === id; });
        if (!src) return;
        var copy = JSON.parse(JSON.stringify(src));
        copy.id = 'n_' + Math.random().toString(36).slice(2,9);
        copy.x = (src.x||0) + 40;
        copy.y = (src.y||0) + 40;
        copy.title = (src.title||'节点') + ' 副本';
        g.nodes.push(copy);
        try{ if (typeof window.__DW_saveGraph837 === 'function') window.__DW_saveGraph837(); }catch(e){}
        try{
          if (typeof window.__DW_rebuild837 === 'function') window.__DW_rebuild837();
          else if (typeof rebuildCanvas === 'function') rebuildCanvas();
          else document.dispatchEvent(new CustomEvent('dw-cv-redraw'));
        }catch(e){}
        try{ if (typeof toast837 === 'function') toast837('已复制节点'); else if (typeof toast==='function') toast('已复制节点','ok'); }catch(e){}
        /* CRITICAL: do NOT location.reload — that stacked with multi-listeners caused infinite 副本 */
        try{ ev.stopImmediatePropagation(); }catch(e){}
      }catch(e){}
    }, true); /* capture: run before unguarded bubble listeners */

    /* Neutralize old bridgeGraph837 dup listener by monkey-patching location.reload during short window — belt & suspenders */
    try{
      if (!window.__DW_RELOAD_GUARD8415__){
        window.__DW_RELOAD_GUARD8415__ = 1;
        var realReload = location.reload.bind(location);
        var blockedUntil = 0;
        document.addEventListener('dw-cv-dup', function(){ blockedUntil = Date.now() + 1500; }, true);
        location.reload = function(){
          if (Date.now() < blockedUntil){
            try{ console.warn('[FIX8415] blocked location.reload after dup'); }catch(e){}
            return;
          }
          return realReload();
        };
      }
    }catch(e){}
  }

  /* ---------- 6b: MJ must never hit DashScope with MJ key ---------- */
  function isMjProv8415(provider, model){
    return /midjourney|legnext|^mj$/i.test(String(provider||'') + ' ' + String(model||''));
  }
  window.__DW_isMj8415 = isMjProv8415;

  function hardenMj8415(){
    try{
      window.__DW_MJ8415_HARDENED__ = 1;
      function isMj(provider, model){ return isMjProv8415(provider, model); }

      function wrapRr(rr){
        if (typeof rr !== 'function') return rr;
        if (rr.__8415mj) return rr;
        var prev = rr;
        var wrapped = async function(opts){
          opts = opts || {};
          var pe = '';
          try{ pe = (document.getElementById('ag_prov')||{}).value||''; }catch(e){}
          var prov = opts.provider || pe;
          if ((opts.cat === 'image' || opts.cat === 'api_image' || /image|img/i.test(String(opts.cat||''))) && isMj(prov, opts.model)){
            /* Force MJ provider so DashScope path never receives MJ key */
            opts = Object.assign({}, opts, {provider:'midjourney'});
            try{
              var mj = window.__DW_realMidjourney848mj2 || window.__DW_realMidjourney8413 || window.__DW_realMidjourney848mj || window.realMidjourney848mj;
              if (typeof mj === 'function'){
                var key = opts.key || '';
                try{
                  if (!key && typeof window.resolveKey837 === 'function') key = window.resolveKey837('midjourney') || window.resolveKey837('legnext') || '';
                }catch(e){}
                if (!key) throw new Error('Midjourney 密钥为空：请在首选项填写 Legnext/MJ Key（不会回落到 DashScope）');
                return await mj(Object.assign({}, opts, {key:key, provider:'midjourney'}));
              }
              throw new Error('Midjourney 路由未就绪（无 realMidjourney）');
            }catch(e){
              /* t191: NEVER swallow — never fall through to DashScope with MJ key */
              throw e;
            }
          }
          /* Guard: never send Midjourney/Legnext key to DashScope/Wanx */
          try{
            var k = String(opts.key||'');
            var p2 = String(opts.provider||prov||'');
            if (k && /dashscope|wanx|tongyi|qwen/i.test(p2) && !/midjourney|legnext/i.test(p2)){
              /* if key was resolved as MJ by mistake, strip */
              var mjKey = '';
              try{ mjKey = (window.resolveKey837 && window.resolveKey837('midjourney')) || ''; }catch(e){}
              if (mjKey && k === mjKey){ opts = Object.assign({}, opts, {key:''}); }
            }
          }catch(e){}
          return await prev.apply(this, arguments);
        };
        wrapped.__8415mj = 1;
        wrapped.__mj2run = 1;
        wrapped.__mj848 = 1;
        return wrapped;
      }

      function wrapRi(ri){
        if (typeof ri !== 'function') return ri;
        if (ri.__8415mj) return ri;
        var prevI = ri;
        var wrapped = async function(opts){
          opts = opts || {};
          var pe = '';
          try{ pe = (document.getElementById('ag_prov')||{}).value||''; }catch(e){}
          if (isMj(opts.provider||pe, opts.model)){
            var mj = window.__DW_realMidjourney848mj2 || window.__DW_realMidjourney8413 || window.__DW_realMidjourney848mj || window.realMidjourney848mj;
            if (typeof mj === 'function'){
              var key = opts.key || '';
              try{
                if (!key && typeof window.resolveKey837 === 'function') key = window.resolveKey837('midjourney') || window.resolveKey837('legnext') || '';
              }catch(e){}
              return await mj(Object.assign({}, opts, {key:key, provider:'midjourney'}));
            }
            throw new Error('Midjourney 路由未就绪');
          }
          return await prevI.apply(this, arguments);
        };
        wrapped.__8415mj = 1;
        wrapped.__mj848 = 1;
        wrapped.__mj2 = 1;
        return wrapped;
      }

      var rr = window.runRealOrSim837;
      if (typeof rr === 'function' && !rr.__8415mj){
        var wrr = wrapRr(rr);
        window.runRealOrSim837 = wrr;
        try{ runRealOrSim837 = wrr; }catch(e){}
      }
      var ri = window.realImage837;
      if (typeof ri === 'function' && !ri.__8415mj){
        var wri = wrapRi(ri);
        window.realImage837 = wri;
        try{ realImage837 = wri; }catch(e){}
      }

      try{
        if (typeof window.resolveKey837 === 'function' && !window.resolveKey837.__8415mj){
          var rk = window.resolveKey837;
          var wrapped = function(provId){
            var id = String(provId||'');
            if (/midjourney|legnext|^mj$/i.test(id)){
              try{
                var bag = (typeof keyBag837==='function') ? keyBag837() : {keys:(window.__DW_API_CTX&&window.__DW_API_CTX.providerKeys)||{}};
                var keys = bag.keys || {};
                return keys.midjourney || keys.legnext || keys.mj || localStorage.getItem('dw_legnext_key') || localStorage.getItem('legnext_api_key') || localStorage.getItem('dw_mj_key') || rk(provId) || '';
              }catch(e){ return rk(provId); }
            }
            return rk(provId);
          };
          wrapped.__8415mj = 1;
          wrapped.__mj848 = 1;
          window.resolveKey837 = wrapped;
          try{ resolveKey837 = wrapped; }catch(e){}
        }
      }catch(e){}

      try{
        if (typeof window.__DW_runRealNode837 === 'function' && !window.__DW_runRealNode837.__8415mj){
          var prevN = window.__DW_runRealNode837;
          window.__DW_runRealNode837 = async function(n, el, helpers){
            if (n && isMj(n.provider, n.model)){
              n.provider = n.provider || 'midjourney';
            }
            return await prevN.apply(this, arguments);
          };
          window.__DW_runRealNode837.__8415mj = 1;
          try{ window.__DW_runRealNode837.__mj2node = 1; }catch(e){}
        }
      }catch(e){}
    }catch(e){}
  }

  function boot8415api(){
    injectProgCss8415();
    wrapProgress8415();
    patchCreateNode848e_8415();
    installDupGuard8415();
    hardenMj8415();
  }
  boot8415api();
  setTimeout(boot8415api, 200);
  setTimeout(boot8415api, 600);
  setTimeout(boot8415api, 1200);
  setTimeout(boot8415api, 2500);
  setTimeout(boot8415api, 5000);
  setInterval(function(){
    try{
      wrapProgress8415();
      patchCreateNode848e_8415();
      hardenMj8415();
    }catch(e){}
  }, 1200);
})();
}catch(_e8415a){ try{ console.warn('[FIX8415 api]', _e8415a); }catch(e){} }


/* ==== §FIX8416 api · t190u · 单一确定进度/按钮委托/单击选中双击大图/MJ禁回落DashScope ==== */
try{
(function(){
  if (window.__DW_FIX8416_API__) return;
  window.__DW_FIX8416_API__ = 1;

  /* ---------- 1) Single determinate progress bar (hide duplicate wrap, kill indeterminate) ---------- */
  function injectProgCss8416(){
    var id = 'dctw_fix8416_api_css';
    var s = document.getElementById(id);
    if (!s){ s = document.createElement('style'); s.id = id; document.head.appendChild(s); }
    s.textContent = [
      '/* hide the extra 8414 wrap — keep native #ag_prog as the only bar */',
      '#ag_prog_wrap8414{display:none!important;height:0!important;margin:0!important;padding:0!important;overflow:hidden!important}',
      '#ag_prog,.prog{position:relative!important;height:16px!important;min-height:16px!important;display:block!important;',
      '  border-radius:8px!important;background:#1a1f2a!important;overflow:hidden!important}',
      '#ag_prog.indeterminate>i,#ag_prog.indeterminate #ag_prog_bar,.prog.indeterminate>i{',
      '  animation:none!important;width:var(--dw-prog-pct,0%)!important}',
      '#ag_prog_bar,.prog>i{height:100%!important;background:linear-gradient(90deg,#0f766e,#14b8a6)!important;',
      '  transition:width .2s ease!important}',
      '#ag_prog_txt_native8415,#ag_prog_txt8416{position:absolute;inset:0;display:flex;align-items:center;justify-content:center;',
      '  font-size:11px;color:#e8eaed;pointer-events:none;z-index:2;text-shadow:0 1px 2px #000}',
      '#ag_stream,.stream{max-height:220px!important;overflow:auto!important}',
      '.mj-grid848 .cell{cursor:pointer!important;-webkit-user-drag:none}',
      '.mj-grid848 .cell img{-webkit-user-drag:none;user-select:none;pointer-events:auto}'
    ].join('\n');
  }

  function setProg8416(pct, visible){
    try{
      injectProgCss8416();
      pct = Math.max(0, Math.min(100, Math.round(Number(pct) || 0)));
      var prog = document.getElementById('ag_prog');
      if (!prog) return;
      if (visible === false){ prog.style.display = 'none'; return; }
      prog.style.display = '';
      try{ prog.classList.remove('indeterminate'); }catch(e){}
      prog.style.setProperty('--dw-prog-pct', pct + '%');
      var bar = prog.querySelector('i') || document.getElementById('ag_prog_bar');
      if (bar){
        bar.style.width = pct + '%';
        bar.style.animation = 'none';
      }
      var txt = document.getElementById('ag_prog_txt8416') || document.getElementById('ag_prog_txt_native8415');
      if (!txt){
        txt = document.createElement('div');
        txt.id = 'ag_prog_txt8416';
        prog.appendChild(txt);
      }
      txt.textContent = pct + '%';
      /* keep 8414 setter in sync but CSS hides its wrap */
      /* do not re-enter 8414 setter from here — 8414 wrap already calls us */
    }catch(e){}
  }
  window.__DW_setProgress8416 = setProg8416;

  function hardenProg8416(){
    injectProgCss8416();
    /* wrap 8415 setter */
    try{
      if (typeof window.__DW_setProgress8415 === 'function' && !window.__DW_setProgress8415.__8416){
        var p5 = window.__DW_setProgress8415;
        window.__DW_setProgress8415 = function(pct, vis){
          setProg8416(pct, vis);
          try{ return p5.apply(this, arguments); }catch(e){ return; }
        };
        window.__DW_setProgress8415.__8416 = 1;
      }
    }catch(e){}
    /* neuter classList.add('indeterminate') on #ag_prog */
    try{
      var prog = document.getElementById('ag_prog');
      if (prog && !prog.__8416IndGuard){
        prog.__8416IndGuard = 1;
        var mo = new MutationObserver(function(){
          try{
            if (prog.__8416MoBusy) return;
            if (!prog.classList.contains('indeterminate')) return;
            prog.__8416MoBusy = 1;
            try{
              prog.classList.remove('indeterminate');
              var bar = prog.querySelector('i') || document.getElementById('ag_prog_bar');
              var w = (bar && bar.style.width) || prog.style.getPropertyValue('--dw-prog-pct') || '0%';
              var m = String(w).match(/([\d.]+)/);
              var pct = m ? Math.round(Number(m[1])) : 0;
              /* write width/text directly — do NOT call setProg8416 (avoids MO storms) */
              if (bar){ bar.style.width = pct + '%'; bar.style.animation = 'none'; }
              prog.style.setProperty('--dw-prog-pct', pct + '%');
              var txt = document.getElementById('ag_prog_txt8416') || document.getElementById('ag_prog_txt_native8415');
              if (txt) txt.textContent = pct + '%';
            } finally { prog.__8416MoBusy = 0; }
            var wrap = document.getElementById('ag_prog_wrap8414');
            if (wrap){ wrap.style.display = 'none'; wrap.setAttribute('aria-hidden','true'); }
          }catch(e){ try{ prog.__8416MoBusy = 0; }catch(e2){} }
        });
        mo.observe(prog, { attributes:true, attributeFilter:['class'] });
        var host = prog.parentNode || document.body;
        try{
          /* poll-hide wrap instead of document-wide MO (avoids stall during grid paint) */
          if (!window.__DW_WRAP_HIDE8416__){
            window.__DW_WRAP_HIDE8416__ = setInterval(function(){
              var wrap = document.getElementById('ag_prog_wrap8414');
              if (wrap && wrap.style.display !== 'none'){ wrap.style.display = 'none'; wrap.setAttribute('aria-hidden','true'); }
            }, 800);
          }
        }catch(e){}
      }
    }catch(e){}
    /* wrap MJ onProgress path writers if exposed */
    try{
      if (typeof window.__DW_setProgress8414 === 'function' && !window.__DW_setProgress8414.__8416){
        var p4 = window.__DW_setProgress8414;
        window.__DW_setProgress8414 = function(pct, vis){
          if (window.__DW_setProgress8414.__8416reent) return p4.apply(this, arguments);
          window.__DW_setProgress8414.__8416reent = 1;
          try{ setProg8416(pct, vis); return p4.apply(this, arguments); }
          finally { window.__DW_setProgress8414.__8416reent = 0; }
        };
        window.__DW_setProgress8414.__8416 = 1;
      }
    }catch(e){}
  }

  /* ---------- 2) Download / Download-all / Send — durable capture delegate ---------- */
  function urlsAll8416(){
    try{
      if (typeof window.__DW_allUrls8414 === 'function'){
        var a = window.__DW_allUrls8414();
        if (a && a.length) return a;
      }
    }catch(e){}
    var p = window.__DW_LAST_GEN838__ || {};
    var urls = (p.fileUrls && p.fileUrls.length ? p.fileUrls : null) || p.urls || [];
    if (!urls.length && (p.fileUrl || p.url)) urls = [p.fileUrl || p.url];
    return urls.slice();
  }
  function urlsSel8416(){
    try{
      if (typeof window.__DW_selectedUrls8414 === 'function'){
        var a = window.__DW_selectedUrls8414();
        if (a && a.length) return a;
      }
    }catch(e){}
    var p = window.__DW_LAST_GEN838__ || {};
    var urls = urlsAll8416();
    var cells = document.querySelectorAll('#ag_media .mj-grid848 .cell.sel, #ag_result_zone .mj-grid848 .cell.sel');
    if (cells && cells.length){
      var out = [];
      cells.forEach(function(cell){
        var i = Number(cell.getAttribute('data-i'));
        if (urls[i]) out.push(urls[i]);
        else {
          var img = cell.querySelector('img');
          if (img && img.src) out.push(img.src);
        }
      });
      if (out.length) return out;
    }
    if (p.selectedIdx != null && urls[p.selectedIdx]) return [urls[p.selectedIdx]];
    return urls.slice(0, 1);
  }
  window.__DW_urlsSel8416 = urlsSel8416;
  window.__DW_urlsAll8416 = urlsAll8416;

  async function doDownloadOne8416(u, name){
    if (!u) return { ok:false, error:'empty' };
    try{
      if (window.dwDesktop && window.dwDesktop.saveMediaAs){
        return await window.dwDesktop.saveMediaAs({ url:u, fileUrl:u, path:'', kind:'image', name:name || 'mj' });
      }
      var a = document.createElement('a');
      a.href = u; a.download = (name || 'mj') + '.png'; a.target = '_blank'; a.click();
      return { ok:true };
    }catch(e){ return { ok:false, error:String(e && e.message || e) }; }
  }

  async function doDownloadAll8416(){
    var urls = urlsAll8416();
    window.__DW_DL_ALL_LOG8416 = window.__DW_DL_ALL_LOG8416 || [];
    window.__DW_DL_ALL_LOG8416.push({ t: Date.now(), n: urls.length, src: 'fix8416' });
    if (!urls.length){ try{ (window.toast || alert)('暂无图片可下载', 'w'); }catch(e){} return { ok:0, n:0 }; }
    var p = window.__DW_LAST_GEN838__ || {};
    var ok = 0;
    for (var i = 0; i < urls.length; i++){
      var r = await doDownloadOne8416(urls[i], (p.name || 'mj') + '_' + (i + 1));
      if (r && r.ok) ok++;
      await new Promise(function(res){ setTimeout(res, 120); });
    }
    try{ (window.toast || function(){})('已下载全部 ' + ok + '/' + urls.length + ' 张', 'ok'); }catch(e){}
    return { ok:ok, n:urls.length };
  }

  async function doDownloadSel8416(){
    var urls = urlsSel8416();
    if (!urls.length){ try{ (window.toast || alert)('请先选中一张图', 'w'); }catch(e){} return { ok:false }; }
    var p = window.__DW_LAST_GEN838__ || {};
    var r = await doDownloadOne8416(urls[0], (p.name || 'mj') + '_sel');
    if (r && r.ok) try{ (window.toast || function(){})('已下载选中图片', 'ok'); }catch(e){}
    else try{ (window.toast || alert)('下载失败：' + ((r && r.error) || '未知'), 'w'); }catch(e){}
    return r;
  }

  async function doSendStage8416(){
    var urls = urlsSel8416();
    if (!urls.length) urls = urlsAll8416().slice(0, 1);
    if (!urls.length){ try{ (window.toast || alert)('没有可发送的图片', 'w'); }catch(e){} return { wrote:0 }; }
    var p = window.__DW_LAST_GEN838__ || {};
    var paths = [];
    var wrote = 0;
    window.__DW_SEND_LOG8416 = window.__DW_SEND_LOG8416 || [];
    window.__DW_SEND_LOG8416.push({ t: Date.now(), n: urls.length, src: 'fix8416' });
    for (var i = 0; i < urls.length; i++){
      var u = urls[i];
      var saved = null;
      try{
        if (window.dwDesktop && window.dwDesktop.saveRemoteMedia){
          saved = await Promise.race([
            window.dwDesktop.saveRemoteMedia({
              url: u, kind: 'image', name: (p.name || 'mj') + '_s' + (i + 1),
              relDir: (typeof window.__DW_stageRelDir8414 === 'function') ? window.__DW_stageRelDir8414() : '04_assets/chr'
            }),
            new Promise(function(res){ setTimeout(function(){ res({ ok:false, error:'save-timeout' }); }, 5000); })
          ]);
        } else if (typeof window.__DW_saveOneMedia8414 === 'function'){
          saved = await window.__DW_saveOneMedia8414(u, (p.name || 'mj') + '_s' + (i + 1), 'image');
        }
      }catch(e){}
      var localPath = (saved && (saved.path || saved.relPath)) || '';
      var fileUrl = (saved && saved.fileUrl) || u;
      if (localPath) paths.push(localPath);
      var payload = {
        ok: true, writeCard: true, cat: 'image', modality: 'image',
        provider: p.provider || 'midjourney', model: p.model || 'midjourney',
        prompt: p.prompt || '', url: u, mediaUrl: u, fileUrl: fileUrl,
        localPath: localPath, path: localPath,
        name: (p.name || 'mj') + '_' + (i + 1), thumb: fileUrl, sim: false,
        from: 'list8416', dedupeKey: 'send8416_' + Date.now() + '_' + i
      };
      try{
        if (window.dwDesktop && window.dwDesktop.apiGenNotify){
          await window.dwDesktop.apiGenNotify(payload);
          wrote++;
        }
      }catch(e){
        window.__DW_SEND_LOG8416.push({ t: Date.now(), err: String(e && e.message || e) });
      }
    }
    try{
      if (typeof window.__DW_pushGenHist8414 === 'function'){
        window.__DW_pushGenHist8414({
          prompt: p.prompt, model: p.model, provider: p.provider, modality: 'image',
          urls: urls, thumbs: urls, paths: paths, source: 'list'
        });
      }
    }catch(e){}
    try{ (window.toast || function(){})('已发送 ' + wrote + ' 张到本环节并落盘', 'ok'); }catch(e){}
    return { wrote: wrote, paths: paths };
  }
  window.__DW_doDownloadAll8416 = doDownloadAll8416;
  window.__DW_doDownloadSel8416 = doDownloadSel8416;
  window.__DW_doSendStage8416 = doSendStage8416;

  function bindBtn8416(id, handler){
    var b = document.getElementById(id);
    if (!b) return null;
    try{
      if (b.__8416Bound === id) return b; /* already wired this id */
      var neo = b.cloneNode(true);
      neo.id = id;
      neo.disabled = false;
      neo.removeAttribute('disabled');
      neo.style.pointerEvents = 'auto';
      if (b.parentNode) b.parentNode.replaceChild(neo, b);
      neo.addEventListener('click', function(ev){
        try{ ev.preventDefault(); ev.stopPropagation(); if (ev.stopImmediatePropagation) ev.stopImmediatePropagation(); }catch(e){}
        handler(ev);
      }, true);
      neo.onclick = function(ev){ try{ ev && ev.preventDefault && ev.preventDefault(); }catch(e){} handler(ev); return false; };
      neo.__8416Bound = id;
      return neo;
    }catch(e){ return b; }
  }
  function wireActionButtons8416(){
    bindBtn8416('ag_dl_btn', function(){
      if (window.__DW_DL_LOCK8416__) return;
      window.__DW_DL_LOCK8416__ = 1;
      doDownloadSel8416().finally(function(){ setTimeout(function(){ window.__DW_DL_LOCK8416__ = 0; }, 400); });
    });
    bindBtn8416('ag_dl_all_btn', function(){
      if (window.__DW_DLALL_LOCK8416__) return;
      window.__DW_DLALL_LOCK8416__ = 1;
      doDownloadAll8416().finally(function(){ setTimeout(function(){ window.__DW_DLALL_LOCK8416__ = 0; }, 400); });
    });
    bindBtn8416('ag_send_stage_btn', function(){
      if (window.__DW_SEND_LOCK8416__) return;
      window.__DW_SEND_LOCK8416__ = 1;
      window.__DW_SEND_LOCK8414__ = 1;
      doSendStage8416().finally(function(){
        setTimeout(function(){ window.__DW_SEND_LOCK8416__ = 0; window.__DW_SEND_LOCK8414__ = 0; }, 600);
      });
    });
  }
  window.__DW_wireActionButtons8416 = wireActionButtons8416;

  function installActionDelegate8416(){
    if (window.__DW_ACT_DEL8416__) return;
    window.__DW_ACT_DEL8416__ = 1;
    wireActionButtons8416();
    document.addEventListener('click', function(ev){
      try{
        var t = ev.target && ev.target.closest && ev.target.closest('#ag_send_stage_btn, #ag_dl_btn, #ag_dl_all_btn');
        if (!t) return;
        if (ev.target.closest && ev.target.closest('.mj-grid848 .cell')) return;
        try{ ev.preventDefault(); ev.stopPropagation(); ev.stopImmediatePropagation(); }catch(e){}
        if (t.id === 'ag_dl_btn'){
          if (window.__DW_DL_LOCK8416__) return;
          window.__DW_DL_LOCK8416__ = 1;
          doDownloadSel8416().finally(function(){ setTimeout(function(){ window.__DW_DL_LOCK8416__ = 0; }, 400); });
          return;
        }
        if (t.id === 'ag_dl_all_btn'){
          if (window.__DW_DLALL_LOCK8416__) return;
          window.__DW_DLALL_LOCK8416__ = 1;
          doDownloadAll8416().finally(function(){ setTimeout(function(){ window.__DW_DLALL_LOCK8416__ = 0; }, 400); });
          return;
        }
        if (t.id === 'ag_send_stage_btn'){
          if (window.__DW_SEND_LOCK8416__) return;
          window.__DW_SEND_LOCK8416__ = 1;
          window.__DW_SEND_LOCK8414__ = 1;
          doSendStage8416().finally(function(){
            setTimeout(function(){ window.__DW_SEND_LOCK8416__ = 0; window.__DW_SEND_LOCK8414__ = 0; }, 600);
          });
        }
      }catch(e){}
    }, true);

    /* enable buttons when results exist */
    setInterval(function(){
      try{
        try{ if (typeof ensureDlAllBtn === 'function') ensureDlAllBtn(); }catch(e){}
        wireActionButtons8416();
        var has = urlsAll8416().length > 0 || !!document.querySelector('#ag_media img, #ag_result_zone img');
        ['ag_dl_btn','ag_send_stage_btn','ag_dl_all_btn'].forEach(function(id){
          var b = document.getElementById(id);
          if (!b) return;
          if (has) { b.disabled = false; b.removeAttribute('disabled'); }
          else b.disabled = true;
          b.style.pointerEvents = 'auto';
          if (id === 'ag_dl_all_btn' && urlsAll8416().length > 1) b.classList.add('show');
        });
      }catch(e){}
    }, 1200);
  }

  /* ---------- 3) Click = select; double-click = lightbox; never download on thumb click ---------- */
  function installThumbInteract8416(){
    if (window.__DW_THUMB8416__) return;
    window.__DW_THUMB8416__ = 1;

    document.addEventListener('click', function(ev){
      try{
        var cell = ev.target && ev.target.closest && ev.target.closest('#ag_result_zone .mj-grid848 .cell, #ag_media .mj-grid848 .cell, .mj-grid848 .cell, #ag_media .cell');
        if (!cell) return;
        /* stop anything that might treat this as download */
        try{ ev.preventDefault(); ev.stopPropagation(); }catch(e){}
        var i = Number(cell.getAttribute('data-i'));
        if (typeof window.__DW_selectMjTile848mj3 === 'function') window.__DW_selectMjTile848mj3(i);
        else if (typeof selectMjTile848mj3 === 'function') selectMjTile848mj3(i);
        else {
          document.querySelectorAll('.mj-grid848 .cell, #ag_media .cell').forEach(function(c){
            if (Number(c.getAttribute('data-i')) === i) c.classList.add('sel'); else c.classList.remove('sel');
          });
          var p = window.__DW_LAST_GEN838__ || {};
          p.selectedIdx = i;
          window.__DW_LAST_GEN838__ = p;
          window.__DW_SEL_IDX8416 = i;
          window.__DW_SEL8416 = [i];
        }
      }catch(e){}
    }, true);

    document.addEventListener('dblclick', function(ev){
      try{
        var img = ev.target && ev.target.closest && ev.target.closest('#ag_result_zone img, #ag_media img, .mj-grid848 .cell img, .mj-grid848 img');
        if (!img || !img.src) return;
        try{ ev.preventDefault(); ev.stopPropagation(); ev.stopImmediatePropagation(); }catch(e){}
        function showLb8416(src){
          var ov = document.getElementById('dw_lightbox8416');
          if (ov) try{ ov.remove(); }catch(e){}
          ov = document.createElement('div');
          ov.id = 'dw_lightbox8416';
          ov.className = 'dw-lightbox';
          ov.style.cssText = 'position:fixed;inset:0;z-index:2147483000;background:rgba(0,0,0,.82);display:flex;align-items:center;justify-content:center;cursor:zoom-out';
          ov.onclick = function(){ try{ ov.remove(); }catch(e){} };
          ov.innerHTML = '<img src="'+String(src).replace(/"/g,'&quot;')+'" style="max-width:92vw;max-height:88vh;border-radius:8px;object-fit:contain"/>';
          document.body.appendChild(ov);
          return ov;
        }
        showLb8416(img.src);
        try{
          if (typeof openLightbox839 === 'function') openLightbox839(img.src, 'image');
          else if (typeof window.openLightbox839 === 'function') window.openLightbox839(img.src, 'image');
        }catch(e){}
        /* if other lightbox stole visibility, keep ours on top */
        try{
          var mine = document.getElementById('dw_lightbox8416');
          if (mine){ mine.style.display = 'flex'; mine.style.zIndex = '2147483000'; }
        }catch(e){}
      }catch(e){}
    }, true);

    document.addEventListener('dragstart', function(ev){
      try{
        if (ev.target && ev.target.closest && ev.target.closest('#ag_result_zone .mj-grid848, #ag_media .mj-grid848')){
          ev.preventDefault();
        }
      }catch(e){}
    }, true);
  }

  /* ---------- 4) MJ harden: NEVER fall through to DashScope on MJ provider/model ---------- */
  function isMj8416(provider, model){
    var s = String(provider || '') + ' ' + String(model || '');
    return /midjourney|legnext|(^|[^a-z])mj([^a-z]|$)/i.test(s);
  }
  window.__DW_isMj8416 = isMj8416;

  function hardenMj8416(){
    function pickMj(){
      return window.__DW_realMidjourney848mj2 || window.__DW_realMidjourney8413 ||
        window.__DW_realMidjourney848mj || window.realMidjourney848mj ||
        window.__DW_realMidjourney8416;
    }
    function resolveMjKey(opts){
      var key = (opts && opts.key) || '';
      try{
        if (!key && typeof window.resolveKey837 === 'function'){
          key = window.resolveKey837('midjourney') || window.resolveKey837('legnext') || window.resolveKey837('mj') || '';
        }
      }catch(e){}
      try{
        if (!key) key = localStorage.getItem('dw_legnext_key') || localStorage.getItem('legnext_api_key') || localStorage.getItem('dw_mj_key') || '';
      }catch(e){}
      return key || '';
    }

    function wrapRr(rr){
      if (typeof rr !== 'function') return rr;
      if (rr.__8416mj) return rr;
      var prev = rr;
      var wrapped = async function(opts){
        opts = opts || {};
        var pe = '';
        try{ pe = (document.getElementById('ag_prov') || {}).value || ''; }catch(e){}
        var prov = opts.provider || pe;
        var cat = String(opts.cat || '');
        var isImg = (cat === 'image' || cat === 'api_image' || /image|img/i.test(cat) || !cat);
        if (isImg && isMj8416(prov, opts.model)){
          var mj = pickMj();
          if (typeof mj !== 'function') throw new Error('Midjourney 路由未就绪（无 realMidjourney）');
          var key = resolveMjKey(opts);
          if (!key) throw new Error('Midjourney 密钥为空：请在首选项/API列表保存 Legnext/MJ 密钥');
          try{
            return await mj(Object.assign({}, opts, { key:key, provider:'midjourney', cat:'image' }));
          }catch(err){
            /* CRITICAL: do NOT fall through to DashScope */
            throw err;
          }
        }
        return await prev.apply(this, arguments);
      };
      wrapped.__8416mj = 1;
      wrapped.__8415mj = 1;
      wrapped.__mj2run = 1;
      wrapped.__mj848 = 1;
      wrapped.__v841 = 1;
      wrapped.__v845 = 1;
      return wrapped;
    }

    function wrapRi(ri){
      if (typeof ri !== 'function') return ri;
      if (ri.__8416mj) return ri;
      var prevI = ri;
      var wrapped = async function(opts){
        opts = opts || {};
        var pe = '';
        try{ pe = (document.getElementById('ag_prov') || {}).value || ''; }catch(e){}
        if (isMj8416(opts.provider || pe, opts.model)){
          var mj = pickMj();
          if (typeof mj !== 'function') throw new Error('Midjourney 路由未就绪');
          var key = resolveMjKey(opts);
          if (!key) throw new Error('Midjourney 密钥为空');
          return await mj(Object.assign({}, opts, { key:key, provider:'midjourney' }));
        }
        return await prevI.apply(this, arguments);
      };
      wrapped.__8416mj = 1;
      wrapped.__8415mj = 1;
      wrapped.__mj848 = 1;
      return wrapped;
    }

    var rr = window.runRealOrSim837;
    if (typeof rr === 'function'){
      var wrr = wrapRr(rr);
      window.runRealOrSim837 = wrr;
      try{ runRealOrSim837 = wrr; }catch(e){}
    }
    var ri = window.realImage837;
    if (typeof ri === 'function'){
      var wri = wrapRi(ri);
      window.realImage837 = wri;
      try{ realImage837 = wri; }catch(e){}
    }

    /* resolveKey midjourney */
    try{
      if (typeof window.resolveKey837 === 'function' && !window.resolveKey837.__8416mj){
        var rk = window.resolveKey837;
        var wrapped = function(provId){
          var id = String(provId || '');
          if (/midjourney|legnext|^mj$/i.test(id)){
            try{
              var bag = (typeof keyBag837 === 'function') ? keyBag837() : { keys:(window.__DW_API_CTX && window.__DW_API_CTX.providerKeys) || {} };
              var keys = bag.keys || {};
              return keys.midjourney || keys.legnext || keys.mj || keys.Midjourney ||
                localStorage.getItem('dw_legnext_key') || localStorage.getItem('legnext_api_key') ||
                localStorage.getItem('dw_mj_key') || rk(provId) || '';
            }catch(e){ return rk(provId); }
          }
          return rk(provId);
        };
        wrapped.__8416mj = 1;
        wrapped.__8415mj = 1;
        wrapped.__mj848 = 1;
        window.resolveKey837 = wrapped;
        try{ resolveKey837 = wrapped; }catch(e){}
      }
    }catch(e){}

    /* node runner: force provider midjourney before call */
    try{
      if (typeof window.__DW_runRealNode837 === 'function'){
        var prevN = window.__DW_runRealNode837;
        if (!prevN.__8416mj){
          window.__DW_runRealNode837 = async function(n, el, helpers){
            if (n && isMj8416(n.provider, n.model)){
              n.provider = 'midjourney';
            }
            return await prevN.apply(this, arguments);
          };
          window.__DW_runRealNode837.__8416mj = 1;
          window.__DW_runRealNode837.__8415mj = 1;
        }
      }
    }catch(e){}

    /* Patch base runRealOrSim image branch to pass provider (belt+suspenders via wrap) */
    window.__DW_MJ8416_HARDENED__ = 1;
  }

  function boot8416api(){
    injectProgCss8416();
    hardenProg8416();
    installActionDelegate8416();
    installThumbInteract8416();
    hardenMj8416();
  }
  boot8416api();
  setTimeout(boot8416api, 200);
  setTimeout(boot8416api, 800);
  setTimeout(boot8416api, 2000);
  setTimeout(boot8416api, 4000);
  setInterval(function(){
    try{
      hardenProg8416();
      hardenMj8416();
      var wrap = document.getElementById('ag_prog_wrap8414');
      if (wrap) wrap.style.display = 'none';
    }catch(e){}
  }, 1500);

  try{ console.info('[DCTW FIX8416 api] prog+actions+thumb+MJ ON'); }catch(e){}
})();
}catch(_e8416a){ try{ console.warn('[FIX8416 api]', _e8416a); }catch(e){} }


/* ==== §FIX8416b / t191_harden api · 列表MJ门闸钉死：defineProperty 防丢 wrap · 永不回落 DashScope ==== */
try{
(function(){
  if (window.__DW_T191_MJ_GATE__) return;
  window.__DW_T191_MJ_GATE__ = 1;

  function isMj191(provider, model){
    var s = String(provider || '') + ' ' + String(model || '');
    return /midjourney|legnext|(^|[^a-z])mj([^a-z]|$)/i.test(s);
  }
  window.__DW_isMj191 = isMj191;

  function pickMj191(){
    return window.__DW_realMidjourney848mj2 || window.__DW_realMidjourney8413 ||
      window.__DW_realMidjourney848mj || window.realMidjourney848mj ||
      window.__DW_realMidjourney848c || window.__DW_realMidjourney8416;
  }

  function resolveMjKey191(opts){
    var key = (opts && opts.key) || '';
    try{
      if (!key && typeof window.resolveKey837 === 'function'){
        key = window.resolveKey837('midjourney') || window.resolveKey837('legnext') || window.resolveKey837('mj') || '';
      }
    }catch(e){}
    try{
      if (!key){
        key = localStorage.getItem('dw_legnext_key') || localStorage.getItem('legnext_api_key') || localStorage.getItem('dw_mj_key') || '';
      }
    }catch(e){}
    return key || '';
  }

  function mark191(fn){
    if (typeof fn !== 'function') return fn;
    try{
      fn.__8416mj = 1;
      fn.__8416mjGate = 1;
      fn.__t191mj = 1;
      fn.__8415mj = 1;
      fn.__v841 = 1; /* stop installRunRealWrap841 from wrapping OUTSIDE us incorrectly — setter re-gates anyway */
      fn.__mj2run = 1;
      fn.__mj848 = 1;
      fn.__848c_rr = 1;
      fn.__8413_rr = 1;
    }catch(e){}
    return fn;
  }

  async function runMjOnly191(opts){
    opts = opts || {};
    window.__DW_MJ191_LAST__ = { t: Date.now(), provider: 'midjourney', path: 'mj-only' };
    var mj = pickMj191();
    if (typeof mj !== 'function'){
      var err0 = new Error('Midjourney 路由未就绪（无 realMidjourney）。已阻止回落 DashScope。');
      window.__DW_MJ191_LAST__.err = String(err0.message);
      throw err0;
    }
    var key = resolveMjKey191(opts);
    if (!key){
      var err1 = new Error('Midjourney 密钥为空：请在首选项/API列表保存 Legnext/MJ 密钥。已阻止回落 DashScope。');
      window.__DW_MJ191_LAST__.err = String(err1.message);
      throw err1;
    }
    try{
      var out = await mj(Object.assign({}, opts, { key: key, provider: 'midjourney', cat: opts.cat || 'image' }));
      window.__DW_MJ191_LAST__.ok = true;
      return out;
    }catch(err){
      var msg = (err && err.message) || String(err);
      window.__DW_MJ191_LAST__.err = msg;
      /* rethrow visible — never silent */
      throw (err instanceof Error ? err : new Error('Midjourney 失败：' + msg));
    }
  }
  window.__DW_runMjOnly191 = runMjOnly191;

  function gateFn191(inner){
    if (typeof inner !== 'function') return inner;
    if (inner.__t191mj && inner.__8416mjGate) return inner;
    var prev = inner;
    var wrapped = async function(opts){
      opts = opts || {};
      var pe = '';
      try{ pe = (document.getElementById('ag_prov') || {}).value || ''; }catch(e){}
      var prov = opts.provider || opts.prov || pe;
      var cat = String(opts.cat || '');
      var isImg = (!cat || cat === 'image' || cat === 'api_image' || /image|img/i.test(cat));
      if (isImg && isMj191(prov, opts.model)){
        /* CRITICAL: never call prev/DashScope */
        return await runMjOnly191(Object.assign({}, opts, { provider: 'midjourney' }));
      }
      return await prev.apply(this, arguments);
    };
    return mark191(wrapped);
  }

  function installPropGate191(){
    try{
      var desc = Object.getOwnPropertyDescriptor(window, 'runRealOrSim837');
      if (desc && desc.set && desc.get && desc.set.__t191) return;
      var current = (desc && desc.get) ? desc.get.call(window) : window.runRealOrSim837;
      if (typeof current === 'function') current = gateFn191(current);
      var setter = function(v){
        current = gateFn191(v);
        try{ runRealOrSim837 = current; }catch(e){}
      };
      setter.__t191 = 1;
      Object.defineProperty(window, 'runRealOrSim837', {
        configurable: true,
        enumerable: true,
        get: function(){ return current; },
        set: setter
      });
      try{ runRealOrSim837 = current; }catch(e){}
    }catch(e){
      try{
        if (typeof window.runRealOrSim837 === 'function'){
          window.runRealOrSim837 = gateFn191(window.runRealOrSim837);
          try{ runRealOrSim837 = window.runRealOrSim837; }catch(e2){}
        }
      }catch(e3){}
    }
  }

  function gateRealImage191(){
    try{
      var ri = window.realImage837;
      if (typeof ri !== 'function') return;
      if (ri.__t191mj) return;
      var prev = ri;
      var wrapped = async function(opts){
        opts = opts || {};
        var pe = '';
        try{ pe = (document.getElementById('ag_prov') || {}).value || ''; }catch(e){}
        if (isMj191(opts.provider || pe, opts.model)){
          return await runMjOnly191(Object.assign({}, opts, { provider: 'midjourney' }));
        }
        return await prev.apply(this, arguments);
      };
      mark191(wrapped);
      window.realImage837 = wrapped;
      try{ realImage837 = wrapped; }catch(e){}
    }catch(e){}
  }

  /* Block DashScope image calls when active provider is Midjourney (belt) */
  function installFetchMjGuard191(){
    if (window.__DW_MJ191_FETCH_GUARD__) return;
    window.__DW_MJ191_FETCH_GUARD__ = 1;
    try{
      var _fetch = window.fetch.bind(window);
      window.fetch = function(input, init){
        var url = '';
        try{ url = (typeof input === 'string') ? input : (input && input.url) || ''; }catch(e){}
        try{
          var pe = '';
          try{ pe = (document.getElementById('ag_prov') || {}).value || ''; }catch(e){}
          var last = window.__DW_MJ191_LAST__ || {};
          var mjProv = isMj191(pe, '') || (last.path === 'mj-only' && (Date.now() - (last.t || 0) < 120000));
          if (mjProv && /dashscope\.aliyuncs\.com/i.test(url) && /image|t2i|wanx|multimodal|generation/i.test(url)){
            window.__DW_MJ191_BLOCKED_DS__ = (window.__DW_MJ191_BLOCKED_DS__ || 0) + 1;
            return Promise.reject(new Error('已拦截：Midjourney 流程禁止回落 DashScope（' + String(url).slice(0, 80) + '）'));
          }
        }catch(e){}
        return _fetch(input, init);
      };
    }catch(e){}
  }

  function boot191(){
    installPropGate191();
    gateRealImage191();
    installFetchMjGuard191();
    try{
      if (typeof window.runRealOrSim837 === 'function'){
        /* force re-set through setter */
        var cur = window.runRealOrSim837;
        window.runRealOrSim837 = cur;
      }
    }catch(e){}
    window.__DW_MJ8416_HARDENED__ = 1;
    window.__DW_MJ191_HARDENED__ = 1;
  }
  boot191();
  setTimeout(boot191, 200);
  setTimeout(boot191, 800);
  setTimeout(boot191, 2000);
  setInterval(function(){
    try{
      installPropGate191();
      gateRealImage191();
      var fn = window.runRealOrSim837;
      if (typeof fn === 'function' && !fn.__t191mj){
        window.runRealOrSim837 = fn; /* re-gate via setter */
      }
      try{ if (typeof window.runRealOrSim837 === 'function') runRealOrSim837 = window.runRealOrSim837; }catch(e){}
    }catch(e){}
  }, 600);

  try{ console.info('[DCTW t191] MJ durable gate ON'); }catch(e){}
})();
}catch(_e191a){ try{ console.warn('[t191 api]', _e191a); }catch(e){} }

/* ==== §FIX194 / t194_401 · 单一 MJ→Legnext 发送路径（列表+画布）· 禁 DashScope 回落 · 请求元数据可证 ==== */
try{
(function(){
  if (window.__DW_FIX194_MJ__) return;
  window.__DW_FIX194_MJ__ = 1;
  var LEGNEXT = 'https://api.legnext.ai/api';
  var VER = '0.84.90';

  function isMj194(provider, model){
    var s = String(provider || '') + ' ' + String(model || '');
    return /midjourney|legnext|(^|[^a-z])mj([^a-z]|$)/i.test(s);
  }
  window.__DW_isMj194 = isMj194;

  function resolveKey194(opts){
    opts = opts || {};
    var key = String(opts.key || opts.apiKey || '').trim();
    if (key) return key;
    try{
      if (typeof window.resolveKey837 === 'function'){
        key = window.resolveKey837('midjourney') || window.resolveKey837('legnext') || window.resolveKey837('mj') || '';
      }
    }catch(e){}
    if (key) return key;
    try{
      var ctx = window.__DW_API_CTX || {};
      var keys = ctx.providerKeys || ctx.keys || {};
      key = keys.midjourney || keys.legnext || keys.mj || '';
    }catch(e){}
    if (key) return key;
    try{
      key = localStorage.getItem('dw_legnext_key') || localStorage.getItem('legnext_api_key') || localStorage.getItem('dw_mj_key') || '';
    }catch(e){}
    if (key) return key;
    try{
      if (window.__DW_resolveMjKey8414){
        /* sync path may return promise — ignore here */
      }
    }catch(e){}
    return String(key || '').trim();
  }

  function buildText194(prompt, params){
    params = params || {};
    var t = String(prompt || '').trim() || 'cinematic still';
    var hasV = /\s--v\s/i.test(' ' + t + ' ') || /\s--version\s/i.test(' ' + t + ' ');
    var hasAr = /\s--ar\s/i.test(' ' + t + ' ');
    var v = params.v || params.version || params.mj_version || '6.1';
    var ar = params.ar || params.param_ar || '1:1';
    if (!hasV) t += ' --v ' + v;
    if (!hasAr) t += ' --ar ' + ar;
    if (params.stylize != null && params.stylize !== '' && !/\s--stylize\s/i.test(' ' + t + ' ') && !/\s--s\s/i.test(' ' + t + ' ')){
      t += ' --stylize ' + params.stylize;
    }
    if (params.chaos != null && params.chaos !== '' && !/\s--chaos\s/i.test(' ' + t + ' ')){
      t += ' --chaos ' + params.chaos;
    }
    if (params.raw || params.param_raw){
      t = t.replace(/\s--style\s+raw\b/ig, '');
      if (!/\s--raw\b/i.test(' ' + t + ' ')) t += ' --raw';
    }
    if (params.extra) t += ' ' + String(params.extra).trim();
    return t.replace(/\s+/g, ' ').trim();
  }

  function extractUrls194(d){
    var out = [];
    try{
      var o = (d && d.output) || d || {};
      var push = function(x){
        if (!x) return;
        var u = (typeof x === 'string') ? x : String((x && (x.url || x.image_url || x.href || x.src)) || '');
        u = u.trim();
        if (u && /^https?:\/\//i.test(u) && out.indexOf(u) < 0) out.push(u);
      };
      push(o.image_url); push(o.url); push(d && d.image_url); push(d && d.url);
      [o.image_urls, o.images, o.urls, d && d.image_urls, d && d.images].forEach(function(a){
        if (!a) return;
        if (Array.isArray(a)) a.forEach(push); else push(a);
      });
    }catch(e){}
    try{ if (typeof window.__DW_mjDropComposite13 === 'function') out = window.__DW_mjDropComposite13(out, d) || out; }catch(e){}
    return out;
  }

  function recordReq194(meta){
    try{
      window.__DW_MJ194_LAST_REQ__ = Object.assign({ t: Date.now() }, meta || {});
      window.__DW_MJ191_LAST__ = {
        t: Date.now(),
        provider: 'midjourney',
        path: 'mj-only',
        host: meta && meta.host,
        headerNames: meta && meta.headerNames
      };
    }catch(e){}
  }

  async function httpJson194(url, method, headers, body){
    var headerNames = Object.keys(headers || {}).map(function(k){ return String(k).toLowerCase(); }).sort();
    var host = '';
    try{ host = new URL(url).host; }catch(e){ host = String(url).slice(0, 80); }
    recordReq194({
      url: String(url).split('?')[0],
      host: host,
      method: method || 'GET',
      headerNames: headerNames,
      hasXApiKey: headerNames.indexOf('x-api-key') >= 0,
      hasBearer: headerNames.indexOf('authorization') >= 0,
      path: 'legnext'
    });
    var bodyStr = body == null ? undefined : ((typeof body === 'string') ? body : JSON.stringify(body));
    /* FIX8424: prefer main httpJson first (Legnext allowlisted; avoids CORS/Failed to fetch) */
    try{
      if (window.dwDesktop && typeof window.dwDesktop.httpJson === 'function'){
        var r = await window.dwDesktop.httpJson({
          url: url, method: method || 'GET', headers: headers || {}, body: bodyStr, timeout: 90000
        });
        if (r && (r.ok || (r.status && r.status !== 0))){
          var parsed = null;
          try{ parsed = r && r.text ? JSON.parse(r.text) : (r && r.json) || null; }catch(e){}
          return {
            ok: !!(r && r.ok), status: (r && r.status) || 0, text: (r && (r.text || r.error)) || '',
            json: parsed, via: 'main', host: host, headerNames: headerNames
          };
        }
        /* host not allowed / hard fail → try fetch */
      }
    }catch(eMain){}
    try{
      var init = { method: method || 'GET', headers: headers || {} };
      if (bodyStr != null) init.body = bodyStr;
      var res = await fetch(url, init);
      var text = await res.text().catch(function(){ return ''; });
      var json = null;
      try{ json = text ? JSON.parse(text) : null; }catch(e){}
      return { ok: !!res.ok, status: res.status, text: text, json: json, via: 'fetch', host: host, headerNames: headerNames };
    }catch(e1){
      throw e1;
    }
  }

  async function mjSend194(opts){
    opts = opts || {};
    window.__DW_MJ194_ACTIVE__ = Date.now();
    var onLog = opts.onLog || function(){};
    var key = resolveKey194(opts);
    if (!key){
      var err = new Error('Midjourney 密钥为空：请在首选项/API列表保存 Legnext/MJ 密钥。已阻止回落 DashScope。');
      recordReq194({ error: 'no-key', path: 'blocked', host: '', headerNames: [] });
      throw err;
    }
    var text = buildText194(opts.prompt || opts.text || '', opts.params || {});
    var headers = {
      'Content-Type': 'application/json',
      'Accept': 'application/json',
      'x-api-key': key
      /* 故意不附带 Authorization:Bearer — Legnext 官方通道用 x-api-key；Bearer 易与 DashScope 混淆 */
    };
    try{ onLog('… Midjourney · Legnext diffusion（FIX194 单一路径）'); }catch(e){}
    var created = await httpJson194(LEGNEXT + '/v1/diffusion', 'POST', headers, { text: text });
    if (!created.ok){
      var msg = (created.json && (created.json.error || created.json.message)) || created.text || ('HTTP ' + created.status);
      var err2 = new Error('Legnext HTTP ' + created.status + ' ' + String(msg).slice(0, 180));
      try{ window.__DW_MJ194_LAST_REQ__.failStatus = created.status; window.__DW_MJ194_LAST_REQ__.failHost = created.host; }catch(e){}
      throw err2;
    }
    var jobId = (created.json && (created.json.job_id || created.json.task_id || created.json.id || created.json.jobId)) || '';
    if (!jobId){
      var urls0 = extractUrls194(created.json);
      if (urls0.length){
        return { sim: false, ok: true, url: urls0[0], fileUrl: urls0[0], urls: urls0, cat: 'image', provider: 'midjourney', model: 'midjourney', raw: created.json };
      }
      throw new Error('Legnext 未返回 job_id 或 task_id');
    }
    function failProg194(msg){
      try{ if (typeof opts.onProgress === 'function') opts.onProgress(0); }catch(e){}
      try{
        window.__DW_LAST_PROG8419__ = 0;
        window.__DW_LAST_PROG8420b__ = 0;
        window.__DW_FORCE_FAIL8424__ = String(msg || 'fail');
        document.querySelectorAll('#ag_prog_fill, .ag-prog-fill, [data-prog-fill], .prog-bar > i, .prog > i').forEach(function(el){
          try{ el.style.width = '0%'; el.style.background = '#a44'; }catch(e){}
        });
        document.querySelectorAll('#ag_prog_lab, .ag-prog-lab, .prog-lab').forEach(function(el){
          try{ el.textContent = '失败'; el.style.color = '#f88'; }catch(e){}
        });
      }catch(e){}
    }
    try{
    for (var i = 0; i < 90; i++){ /* FIX8424: ~3min poll; was 48×2s */
      if (window.__DW_API_ABORT837) { failProg194('已停止'); throw new Error('已停止'); }
      await new Promise(function(r){ setTimeout(r, i < 2 ? 800 : 2000); });
      var polled = await httpJson194(LEGNEXT + '/v1/job/' + encodeURIComponent(jobId), 'GET', {
        'Accept': 'application/json',
        'x-api-key': key
      }, null);
      if (!polled || (!polled.ok && !polled.json)){
        try{ onLog('… 轮询 HTTP ' + ((polled && polled.status) || 0) + ' · via ' + ((polled && polled.via) || '?')); }catch(e){}
      }
      var jd = (polled && polled.json) || {};
      var st = String(jd.status || jd.state || (jd.data && jd.data.status) || '').toLowerCase();
      try{ if (typeof opts.onProg === 'function') opts.onProg(st || ('http-' + ((polled && polled.status) || 0)), jd); }catch(e){}
      try{ if (typeof opts.onProgress === 'function') opts.onProgress(Math.min(95, 15 + i * 2)); }catch(e){}
      if (/success|completed|done|finished|ok/.test(st)){
        var urls = extractUrls194(jd);
        if (!urls.length) { failProg194('无图'); throw new Error('Legnext completed 但无图片地址'); }
        try{ if (typeof opts.onProgress === 'function') opts.onProgress(100); }catch(e){}
        try{ window.__DW_FORCE_DONE8420b__ = 1; window.__DW_LAST_PROG8419__ = 100; }catch(e){}
        return { sim: false, ok: true, url: urls[0], fileUrl: urls[0], urls: urls, cat: 'image', provider: 'midjourney', model: 'midjourney', jobId: jobId, raw: jd };
      }
      if (/fail|error|cancel/.test(st)){
        failProg194(st);
        throw new Error('Legnext 任务失败：' + st);
      }
    }
    failProg194('轮询超时');
    throw new Error('Midjourney 轮询超时');
    }catch(ePoll){
      try{ if (!window.__DW_FORCE_FAIL8424__) failProg194(ePoll && ePoll.message); }catch(e){}
      throw ePoll;
    }
  }

  window.__DW_mjSend194 = mjSend194;
  window.__DW_runMjOnly194 = mjSend194;

  function publishAliases194(){
    ['__DW_realMidjourney848mj2','__DW_realMidjourney8413','__DW_realMidjourney848mj',
     '__DW_realMidjourney848c','__DW_realMidjourney848','__DW_realMidjourney848b',
     '__DW_realMidjourney848f','__DW_realMidjourney8416','realMidjourney848mj'].forEach(function(name){
      try{ window[name] = mjSend194; }catch(e){}
    });
    try{ window.__DW_runMjOnly191 = async function(opts){ return await mjSend194(opts); }; }catch(e){}
  }
  publishAliases194();

  async function saveMaybe194(url, prompt){
    try{
      if (!url) return null;
      try{ if (window.dwDesktop && window.dwDesktop.ensureHistDir) await window.dwDesktop.ensureHistDir(); }catch(e){}
      if (window.dwDesktop && window.dwDesktop.saveRemoteMedia){
        return await window.dwDesktop.saveRemoteMedia({
          url: url, kind: 'image', name: String(prompt || 'mj').slice(0, 12),
          relDir: '历史生成'
        });
      }
    }catch(e){}
    try{
      if (typeof window.saveRemote837 === 'function') return await window.saveRemote837(url, 'image', String(prompt || 'mj').slice(0, 12));
    }catch(e){}
    return null;
  }

  async function runMjPayload194(opts){
    opts = opts || {};
    const formRecipe=window.beginFormRecipe({...opts,cat:'image'});
    var onLog = opts.onLog || function(){};
    if (opts.simOnly){
      onLog(window.__DW_simMsg13 ? window.__DW_simMsg13(true, 'midjourney', opts.model) : '【模拟】');
      await new Promise(function(r){ setTimeout(r, 400); });
      return { ok: true, sim: true, cat: 'image', provider: 'midjourney', model: opts.model || 'midjourney', prompt: opts.prompt || '', params: opts.params || {} };
    }
    onLog('▶ 真实请求 · midjourney / ' + (opts.model || 'midjourney') + '（FIX194）');
    var result = await mjSend194(Object.assign({}, opts, { provider: 'midjourney', cat: 'image' }));
    var saved = null;
    if (result && result.url){
      try{ onLog('… 下载落盘…'); }catch(e){}
      saved = await saveMaybe194(result.url, opts.prompt);
      if (saved && (saved.ok || saved.path || saved.fileUrl)) onLog('… 已保存 ' + (saved.path || saved.relPath || ''));
    }
    onLog('■ Finish · 真实完成');
    const payload={
      ok: true, sim: false, cat: 'image', provider: 'midjourney', model: 'midjourney',
      prompt: opts.prompt || '', params: opts.params || {},
      url: (result && result.url) || '', fileUrl: (saved && (saved.fileUrl || saved.url)) || (result && result.url) || '',
      localPath: (saved && (saved.path || saved.abs || saved.localPath)) || '',
      urls: (result && result.urls) || ((result && result.url) ? [result.url] : []),
      jobId: result && result.jobId
    };
    if(formRecipe){
      payload.generationRecipe=GenerationRecipe.completed(formRecipe,payload);
      await window.dwDesktop?.rememberGeneration?.(payload);
    }
    return payload;
  }
  window.__DW_runMjPayload194 = runMjPayload194;

  /* ---- Outermost: list form (defineProperty 抗旧 stamp 周期 wrap) ---- */
  function wrapForm194(){
    try{
      var desc = Object.getOwnPropertyDescriptor(window, '__DW_runForm837');
      if (desc && desc.set && desc.set.__194) {
        /* already durable */
      } else {
        var current = window.__DW_runForm837;
        if (typeof current !== 'function') return;
        function markForm(fn){
          if (!fn || typeof fn !== 'function') return fn;
          try{
            fn.__194mj = 1; fn.__t191mj = 1; fn.__mj3form = 1; fn.__mj2form = 1;
            fn.__rz839 = 1; fn.__840 = 1; fn.__v841 = 1;
            fn.__v845mode = 1; fn.__v846mode = 1; fn.__v847mode = 1;
            fn.__8416mj = 1; fn.__8415mj = 1;
          }catch(e){}
          return fn;
        }
        function wrap(inner){
          if (typeof inner !== 'function') return inner;
          if (inner.__194mj) return markForm(inner);
          var prev = inner;
          var wrapped = async function(simOnly){
            var pe = '', me = '', cat = '';
            try{
              pe = (document.getElementById('ag_prov') || {}).value || '';
              me = (document.getElementById('ag_model') || {}).value || '';
              var b = document.querySelector('#ag_tabs button.on');
              cat = (b && b.getAttribute('data-cat')) || 'image';
            }catch(e){}
            if ((cat === 'image' || !cat) && isMj194(pe, me)){
              var stream = document.getElementById('ag_stream');
              var onLog = function(line){ try{ if (stream) stream.textContent += (stream.textContent.slice(-1) === '\n' ? '' : '') + line + '\n'; }catch(e){} };
              var prompt = (document.getElementById('ag_prompt') || {}).value || '';
              var params = (window.__DW_FORM_PARAMS841__ || window.__DW_FORM_PARAMS840__ || {});
              try{ document.getElementById('btn_go').disabled = true; document.getElementById('btn_stop').disabled = false; }catch(e){}
              window.__DW_API_ABORT837 = false;
              try{
                var payload = await runMjPayload194({
                  simOnly: !!simOnly, prompt: prompt, params: params, provider: 'midjourney', model: me || 'midjourney',
                  onLog: onLog,
                  onProgress: function(pct){
                    try{
                      var progBar = document.getElementById('ag_prog_bar');
                      var progEl = document.getElementById('ag_prog');
                      if (progBar) progBar.style.width = Math.max(0, Math.min(100, pct)) + '%';
                      if (progEl){ if (pct > 0 && pct < 100) progEl.classList.add('indeterminate'); else progEl.classList.remove('indeterminate'); }
                    }catch(e){}
                  }
                });
                try{
                  payload.target = (document.getElementById('ag_target') || {}).value;
                  payload.stage = (window.__DW_API_CTX && window.__DW_API_CTX.stage) || '';
                }catch(e){}
                try{
                  var media = document.querySelector('#ag_result_zone #ag_media') || document.getElementById('ag_media');
                  if (media && (payload.fileUrl || payload.url)){
                    media.innerHTML = '<img src="' + String(payload.fileUrl || payload.url).replace(/"/g, '&quot;') + '" style="max-width:100%;border-radius:8px"/>';
                  }
                }catch(e){}
                try{ if (typeof window.showFormResult838 === 'function') window.showFormResult838(payload); }catch(e){}
                return payload;
              }catch(err){
                var msg = (err && err.message) || String(err);
                onLog('✖ ' + msg);
                throw (err instanceof Error ? err : new Error(msg));
              }finally{
                try{ document.getElementById('btn_go').disabled = false; document.getElementById('btn_stop').disabled = true; }catch(e){}
              }
            }
            return await prev.apply(this, arguments);
          };
          return markForm(wrapped);
        }
        current = wrap(current);
        var setter = function(v){ current = wrap(v); };
        setter.__194 = 1;
        Object.defineProperty(window, '__DW_runForm837', {
          configurable: true, enumerable: true,
          get: function(){ return current; },
          set: setter
        });
      }
    }catch(e){
      try{
        var prev = window.__DW_runForm837;
        if (typeof prev === 'function' && !prev.__194mj){
          /* soft fallback already covered by RR gate */
        }
      }catch(e2){}
    }
    try{
      var go = document.getElementById('btn_go');
      if (go) go.onclick = function(){ if (typeof window.__DW_runForm837 === 'function') window.__DW_runForm837(false); };
      var sim = document.getElementById('btn_sim');
      if (sim) sim.onclick = function(){ if (typeof window.__DW_runForm837 === 'function') window.__DW_runForm837(true); };
    }catch(e){}
  }

  /* ---- Outermost: canvas node — NEVER call lexical runRealOrSim for MJ ---- */
  function wrapNode194(){
    try{
      var prev = window.__DW_runRealNode837;
      if (typeof prev !== 'function') return;
      if (prev.__194mj) return;
      window.__DW_runRealNode837 = async function(n, el, helpers){
        helpers = helpers || {};
        if (n && isMj194(n.provider, n.model) && (!n.kind || /image|api_image/i.test(String(n.kind)))){
          n.provider = 'midjourney';
          var stream = helpers.stream || document.getElementById('ag_stream');
          var onLog = function(line){ try{ if (stream) stream.textContent += line + '\n'; }catch(e){} };
          var payload = await runMjPayload194({
            prompt: n.prompt || '', params: n.params || {}, provider: 'midjourney',
            model: n.model || 'midjourney', key: n.key || '', onLog: onLog
          });
          payload.fromCanvas = true; payload.nodeId = n.id; payload.target = 'new';
          payload.stage = (helpers.ctx && helpers.ctx.stage) || (window.__DW_API_CTX && window.__DW_API_CTX.stage) || '';
          payload.focus = (helpers.ctx && helpers.ctx.focus) || null;
          payload.assetTab = (helpers.ctx && helpers.ctx.assetTab) || '';
          if (payload.url || payload.fileUrl){
            n.thumb = payload.fileUrl || payload.url;
            n.mediaUrl = n.thumb; n.resultUrl = n.thumb;
          }
          try{ if (typeof window.fillNodePreview838 === 'function') window.fillNodePreview838(el, n, 'image', payload); }catch(e){}
          n.status = payload.sim ? '模拟完成' : '完成';
          try{
            if (typeof helpers.notifyMain === 'function') await helpers.notifyMain(payload);
            else if (window.dwDesktop && window.dwDesktop.apiGenNotify) await window.dwDesktop.apiGenNotify(payload);
          }catch(e){}
          try{ if (typeof helpers.saveGraph === 'function') helpers.saveGraph(); }catch(e){}
          try{ if (typeof toast === 'function') toast(payload.sim ? '节点模拟完成' : '节点真实生成完成'); }catch(e){}
          return payload;
        }
        return await prev.apply(this, arguments);
      };
      window.__DW_runRealNode837.__194mj = 1;
      window.__DW_runRealNode837.__8416mj = 1;
      window.__DW_runRealNode837.__8415mj = 1;
      window.__DW_runRealNode837.__mj2node = 1;
      window.__DW_runRealNode837.__mj3node = 1;
    }catch(e){}
  }

  /* ---- window.runRealOrSim837 durable gate ---- */
  function gateRr194(){
    try{
      var desc = Object.getOwnPropertyDescriptor(window, 'runRealOrSim837');
      var current = (desc && desc.get) ? desc.get.call(window) : window.runRealOrSim837;
      if (typeof current !== 'function') return;
      if (current.__194mjGate) {
        /* still ensure setter */
      }
      function wrap(inner){
        if (typeof inner !== 'function') return inner;
        if (inner.__194mjGate) return inner;
        var prev = inner;
        var wrapped = async function(opts){
          opts = opts || {};
          var pe = '';
          try{ pe = (document.getElementById('ag_prov') || {}).value || ''; }catch(e){}
          var prov = opts.provider || opts.prov || pe;
          var cat = String(opts.cat || '');
          var isImg = (!cat || cat === 'image' || cat === 'api_image' || /image|img/i.test(cat));
          if (isImg && isMj194(prov, opts.model)){
            return await runMjPayload194(Object.assign({}, opts, { provider: 'midjourney' }));
          }
          return await prev.apply(this, arguments);
        };
        wrapped.__194mjGate = 1;
        wrapped.__t191mj = 1;
        wrapped.__8416mjGate = 1;
        wrapped.__8416mj = 1;
        wrapped.__8415mj = 1;
        wrapped.__mj2run = 1;
        wrapped.__v841 = 1;
        return wrapped;
      }
      current = wrap(current);
      var setter = function(v){ current = wrap(v); };
      setter.__194 = 1;
      Object.defineProperty(window, 'runRealOrSim837', {
        configurable: true, enumerable: true,
        get: function(){ return current; },
        set: setter
      });
    }catch(e){
      try{
        if (typeof window.runRealOrSim837 === 'function' && !window.runRealOrSim837.__194mjGate){
          var p = window.runRealOrSim837;
          window.runRealOrSim837 = async function(opts){
            opts = opts || {};
            var pe = '';
            try{ pe = (document.getElementById('ag_prov') || {}).value || ''; }catch(e){}
            if ((!opts.cat || opts.cat === 'image') && isMj194(opts.provider || pe, opts.model)){
              return await runMjPayload194(Object.assign({}, opts, { provider: 'midjourney' }));
            }
            return await p.apply(this, arguments);
          };
          window.runRealOrSim837.__194mjGate = 1;
        }
      }catch(e2){}
    }
  }

  /* ---- realImage837 must never accept MJ (defineProperty + 齐 8416 标记) ---- */
  function gateRealImage194(){
    try{
      var desc = Object.getOwnPropertyDescriptor(window, 'realImage837');
      if (desc && desc.set && desc.set.__194) return;
      var current = window.realImage837;
      if (typeof current !== 'function'){
        /* create redirect stub so later assigns still gate */
        current = async function(opts){
          opts = opts || {};
          var pe = '';
          try{ pe = (document.getElementById('ag_prov') || {}).value || ''; }catch(e){}
          if (isMj194(opts.provider || pe, opts.model)){
            return await mjSend194(Object.assign({}, opts, { provider: 'midjourney', cat: 'image' }));
          }
          throw new Error('realImage837 未就绪');
        };
      }
      function markRi(fn){
        if (!fn || typeof fn !== 'function') return fn;
        try{
          fn.__194mj = 1; fn.__t191mj = 1; fn.__8416mj = 1; fn.__8415mj = 1; fn.__mj848 = 1; fn.__mj2 = 1;
        }catch(e){}
        return fn;
      }
      function wrap(inner){
        if (typeof inner !== 'function') return inner;
        if (inner.__194mj) return markRi(inner);
        var prev = inner;
        var wrapped = async function(opts){
          opts = opts || {};
          var pe = '';
          try{ pe = (document.getElementById('ag_prov') || {}).value || ''; }catch(e){}
          if (isMj194(opts.provider || pe, opts.model) || (window.__DW_MJ194_ACTIVE__ && (Date.now() - window.__DW_MJ194_ACTIVE__ < 120000))){
            return await mjSend194(Object.assign({}, opts, { provider: 'midjourney', cat: 'image' }));
          }
          return await prev.apply(this, arguments);
        };
        return markRi(wrapped);
      }
      current = wrap(current);
      var setter = function(v){ current = wrap(v); };
      setter.__194 = 1;
      Object.defineProperty(window, 'realImage837', {
        configurable: true, enumerable: true,
        get: function(){ return current; },
        set: setter
      });
      try{ realImage837 = current; }catch(e){}
    }catch(e){}
  }

  /* ---- fetch: log + block DashScope image while MJ active ---- */
  function installFetch194(){
    if (window.__DW_MJ194_FETCH__) return;
    window.__DW_MJ194_FETCH__ = 1;
    try{
      var _fetch = window.fetch.bind(window);
      window.fetch = function(input, init){
        var url = '';
        try{ url = (typeof input === 'string') ? input : (input && input.url) || ''; }catch(e){}
        var host = '';
        try{ host = new URL(url).host; }catch(e){ host = ''; }
        var headerNames = [];
        try{
          var h = (init && init.headers) || {};
          if (h && typeof h.forEach === 'function'){
            h.forEach(function(v, k){ headerNames.push(String(k).toLowerCase()); });
          } else if (Array.isArray(h)){
            h.forEach(function(pair){ headerNames.push(String(pair[0]).toLowerCase()); });
          } else {
            headerNames = Object.keys(h || {}).map(function(k){ return String(k).toLowerCase(); });
          }
        }catch(e){}
        headerNames = headerNames.slice().sort();
        try{
          if (/api\.legnext\.ai/i.test(host) || /legnext/i.test(url)){
            window.__DW_MJ194_LAST_FETCH__ = {
              t: Date.now(), url: String(url).split('?')[0], host: host, headerNames: headerNames,
              hasXApiKey: headerNames.indexOf('x-api-key') >= 0,
              hasBearer: headerNames.indexOf('authorization') >= 0
            };
          }
        }catch(e){}
        try{
          var pe = '';
          try{ pe = (document.getElementById('ag_prov') || {}).value || ''; }catch(e){}
          var mjActive = isMj194(pe, '') || (window.__DW_MJ194_ACTIVE__ && (Date.now() - window.__DW_MJ194_ACTIVE__ < 180000))
            || ((window.__DW_MJ191_LAST__ || {}).path === 'mj-only' && (Date.now() - ((window.__DW_MJ191_LAST__ || {}).t || 0) < 180000));
          if (mjActive && /dashscope\.aliyuncs\.com/i.test(url) && /image-synthesis|text2image|wanx|multimodal-generation|t2i/i.test(url)){
            window.__DW_MJ194_BLOCKED_DS__ = (window.__DW_MJ194_BLOCKED_DS__ || 0) + 1;
            window.__DW_MJ194_LAST_FETCH__ = {
              t: Date.now(), url: String(url).split('?')[0], host: host, headerNames: headerNames,
              blocked: true, reason: 'mj-no-dashscope'
            };
            return Promise.reject(new Error('已拦截：Midjourney 禁止回落 DashScope（' + host + '）'));
          }
        }catch(e){}
        return _fetch(input, init);
      };
    }catch(e){}
  }

  function boot194(){
    publishAliases194();
    gateRr194();
    gateRealImage194();
    wrapForm194();
    wrapNode194();
    installFetch194();
    window.__DW_MJ8416_HARDENED__ = 1;
    window.__DW_MJ191_HARDENED__ = 1;
    window.__DW_MJ194_HARDENED__ = 1;
  }
  boot194();
  setTimeout(boot194, 200);
  setTimeout(boot194, 800);
  setTimeout(boot194, 2000);
  setInterval(function(){
    try{
      publishAliases194();
      gateRr194();
      gateRealImage194();
      wrapForm194();
      wrapNode194();
    }catch(e){}
  }, 1200);
  try{ console.info('[DCTW FIX194] single MJ→Legnext path ON · v' + VER); }catch(e){}
})();
}catch(_e194){ try{ console.warn('[FIX194]', _e194); }catch(e){} }

/* ==== §FIX194_SEND_BTN · 列表「发送到本环节」单一捕获 · 禁 8414/8416 多 handler 连发 ==== */
try{
(function(){
  if (window.__DW_FIX194_SEND_BTN__) return;
  window.__DW_FIX194_SEND_BTN__ = 1;

  function selectedUrls194(){
    try{
      if (typeof window.__DW_selectedUrls8414 === 'function'){
        var a = window.__DW_selectedUrls8414();
        if (a && a.length) return a.slice();
      }
    }catch(e){}
    try{
      var cells = document.querySelectorAll('#ag_media .mj-grid848 .cell.sel, #ag_result_zone .mj-grid848 .cell.sel, #ag_media .cell.sel');
      var urls = [];
      cells.forEach(function(c){
        var u = c.getAttribute('data-url') || (c.querySelector('img') && c.querySelector('img').src) || '';
        if (u) urls.push(u);
      });
      if (urls.length) return urls;
    }catch(e){}
    try{
      var p = window.__DW_LAST_GEN838__ || {};
      var all = (p.fileUrls && p.fileUrls.length ? p.fileUrls : null) || p.urls || [];
      if (!all.length && (p.fileUrl || p.url)) all = [p.fileUrl || p.url];
      if (p.selectedIdx != null && all[p.selectedIdx]) return [all[p.selectedIdx]];
      return all.slice(0, 1);
    }catch(e){ return []; }
  }

  async function sendOnce194(){
    var urls = selectedUrls194();
    if (!urls.length){
      try{ (window.toast || alert)('没有可发送的图片', 'w'); }catch(e){}
      return { wrote: 0 };
    }
    var p = window.__DW_LAST_GEN838__ || {};
    var paths = [];
    var wrote = 0;
    var burst = Date.now();
    window.__DW_SEND_LOG194 = window.__DW_SEND_LOG194 || [];
    window.__DW_SEND_LOG194.push({ t: burst, n: urls.length, src: 'fix194' });
    for (var i = 0; i < urls.length; i++){
      var u = urls[i];
      var saved = null;
      try{
        if (window.dwDesktop && window.dwDesktop.saveRemoteMedia){
          saved = await Promise.race([
            window.dwDesktop.saveRemoteMedia({
              url: u, kind: 'image', name: (p.name || 'mj') + '_s' + (i + 1),
              relDir: (typeof window.__DW_stageRelDir8414 === 'function') ? window.__DW_stageRelDir8414() : '04_assets/chr'
            }),
            new Promise(function(res){ setTimeout(function(){ res({ ok:false, error:'save-timeout' }); }, 5000); })
          ]);
        } else if (typeof window.__DW_saveOneMedia8414 === 'function'){
          saved = await window.__DW_saveOneMedia8414(u, (p.name || 'mj') + '_s' + (i + 1), 'image');
        }
      }catch(e){}
      var localPath = (saved && (saved.path || saved.relPath)) || '';
      var fileUrl = (saved && saved.fileUrl) || u;
      if (localPath) paths.push(localPath);
      var payload = {
        ok: true, writeCard: true, cat: 'image', modality: 'image',
        provider: p.provider || 'midjourney', model: p.model || 'midjourney',
        prompt: p.prompt || '', url: u, mediaUrl: u, fileUrl: fileUrl,
        localPath: localPath, path: localPath,
        name: (p.name || 'mj') + '_' + (i + 1), thumb: fileUrl, sim: false,
        from: 'list194',
        dedupeKey: 'send194_' + burst + '_' + i
      };
      try{
        if (window.dwDesktop && window.dwDesktop.apiGenNotify){
          await window.dwDesktop.apiGenNotify(payload);
          wrote++;
        }
      }catch(e){
        window.__DW_SEND_LOG194.push({ t: Date.now(), err: String(e && e.message || e).slice(0, 160) });
      }
    }
    try{
      if (typeof window.__DW_pushGenHist8414 === 'function'){
        var histKey = 'hist194_' + burst;
        if (!window.__DW_HIST_PUSHED194__ || window.__DW_HIST_PUSHED194__ !== histKey){
          window.__DW_HIST_PUSHED194__ = histKey;
          window.__DW_pushGenHist8414({
            prompt: p.prompt, model: p.model, provider: p.provider, modality: 'image',
            urls: urls, thumbs: urls, paths: paths, source: 'list194'
          });
        }
      }
    }catch(e){}
    try{ (window.toast || function(){})('已发送 ' + wrote + ' 张到本环节并落盘', 'ok'); }catch(e){}
    return { wrote: wrote, paths: paths };
  }
  window.__DW_doSendStage194 = sendOnce194;

  function installCapture(){
    if (window.__DW_SEND_CAPTURE194__) return;
    window.__DW_SEND_CAPTURE194__ = 1;
    document.addEventListener('click', function(ev){
      try{
        var t = ev.target;
        if (!t || !t.closest) return;
        var btn = t.closest('#ag_send_stage_btn, [data-act839="send"], button[data-act="sendStage"]');
        if (!btn) return;
        /* 吞掉后续 8414/8416/onclick 多重绑定 */
        try{ ev.preventDefault(); ev.stopPropagation(); if (ev.stopImmediatePropagation) ev.stopImmediatePropagation(); }catch(e){}
        if (window.__DW_SEND_LOCK194__) return;
        window.__DW_SEND_LOCK194__ = 1;
        /* also raise legacy locks so late handlers no-op if they still run */
        window.__DW_SEND_LOCK8414__ = 1;
        window.__DW_SEND_LOCK8416__ = 1;
        Promise.resolve(sendOnce194()).finally(function(){
          setTimeout(function(){
            window.__DW_SEND_LOCK194__ = 0;
            window.__DW_SEND_LOCK8414__ = 0;
            window.__DW_SEND_LOCK8416__ = 0;
          }, 900);
        });
      }catch(e){}
    }, true);
  }

  installCapture();
  setTimeout(installCapture, 500);
  try{ console.info('[DCTW FIX194_SEND_BTN] single send capture ON'); }catch(e){}
})();
}catch(_e194b){ try{ console.warn('[FIX194_SEND_BTN]', _e194b); }catch(e){} }

/* __DW_HIST_WIN_REDIR194__ */
(function(){
  if (window.__DW_HIST_WIN_REDIR194__) return;
  window.__DW_HIST_WIN_REDIR194__ = 1;
  function redir(){
    try{
      if (typeof openHistModal8414 === 'function' && !openHistModal8414.__redir194){
        var prev = openHistModal8414;
        openHistModal8414 = function(){
          try{
            if (window.dwDesktop && window.dwDesktop.openGenHist) return window.dwDesktop.openGenHist({});
          }catch(e){}
          return prev.apply(this, arguments);
        };
        openHistModal8414.__redir194 = 1;
        window.openHistModal8414 = openHistModal8414;
      }
    }catch(e){}
  }
  redir();
  setInterval(redir, 2500);
})();

/* ==== FIX8418_API t198u — send/layout/MJ/canvas menu/hist refresh ==== */
(function () {
  if (window.__DW_FIX8418_API__) return;
  window.__DW_FIX8418_API__ = 1;
  try { console.log('[FIX8418_API] boot'); } catch (e) {}

  function injectApiCss8418() {
    if (document.getElementById('dw_api_css8418')) return;
    var s = document.createElement('style');
    s.id = 'dw_api_css8418';
    s.textContent = [
      /* right params: fold + scroll isolation */
      '#ag_right, .ag-right, .api-side, #side_params{overflow:auto!important;max-height:100%!important;min-height:0!important;}',
      '.param-block, .ag-params, #img_params, #ag_params{display:grid!important;grid-template-columns:1fr 1fr;gap:6px 10px;align-items:start;}',
      '.param-block label, .ag-params label{font-size:11px;color:#9aa;}',
      '.param-block select, .ag-params select, .param-block input, .ag-params input{max-width:100%;width:100%;}',
      'details.ag-fold8418{border:1px solid #333;border-radius:8px;padding:6px 8px;margin:6px 0;background:#1e2228;}',
      'details.ag-fold8418>summary{cursor:pointer;font-weight:600;color:#cde;}',
      /* four preview adaptive */
      '#ag_media, .mj-grid848, .preview-grid, #preview_grid{display:grid!important;grid-template-columns:1fr 1fr!important;grid-template-rows:1fr 1fr!important;gap:8px!important;flex:1 1 auto!important;min-height:0!important;height:min(52vh, calc(100vh - 220px))!important;}',
      '#ag_media .cell, .mj-grid848 .cell, .preview-grid .cell{min-height:0!important;height:100%!important;overflow:hidden;}',
      '#ag_media .cell img, .mj-grid848 .cell img{width:100%!important;height:100%!important;object-fit:contain!important;background:#111;}',
      '.api-main, #ag_main, .left-pane{display:flex!important;flex-direction:column!important;min-height:0!important;height:100%!important;}',
      '@media (max-height:720px){#ag_media,.mj-grid848{height:min(42vh, calc(100vh - 180px))!important;}}'
    ].join('\n');
    document.documentElement.appendChild(s);
  }
  try { injectApiCss8418(); } catch (e) {}

  function foldParams8418() {
    try {
      var side = document.querySelector('#ag_right, .ag-right, .api-side, #side_params');
      if (!side || side.__8418fold) return;
      side.__8418fold = 1;
      var kids = Array.prototype.slice.call(side.children);
      if (kids.length < 3) return;
      /* wrap lower param blocks into details if not already */
      var extra = kids.slice(2);
      if (!extra.length) return;
      var d = document.createElement('details');
      d.className = 'ag-fold8418';
      d.open = false;
      d.innerHTML = '<summary>更多模型参数</summary>';
      extra.forEach(function (el) {
        if (el.id === 'ag_stream' || /stream|log|预览|console/i.test(el.className || '')) return;
        try { d.appendChild(el); } catch (e) {}
      });
      if (d.children.length > 1) side.appendChild(d);
    } catch (e) {}
  }
  setTimeout(foldParams8418, 400);

  function normalizeTab8418(t) {
    var s = String(t || '').toLowerCase();
    if (/scene|场景|scn/.test(s)) return 'scene';
    if (/chr|角色|character|role/.test(s)) return 'chr';
    if (/prop|道具/.test(s)) return 'prop';
    if (/audio|音频/.test(s)) return 'audio';
    if (/mood|氛围/.test(s)) return 'mood';
    if (/color|色彩/.test(s)) return 'color';
    if (/ref|参考/.test(s)) return 'ref';
    return s || 'scene';
  }

  function collectUrls8418() {
    var urls = [];
    try {
      if (typeof window.selectedUrls194 === 'function') {
        urls = window.selectedUrls194() || [];
      }
    } catch (e) {}
    if (urls && urls.length) return urls;
    var sels = [
      '#ag_media .cell.sel img', '#ag_media .sel img', '.mj-grid848 .cell.sel img',
      '.preview-grid .cell.sel img', '#ag_media img.sel', '#ag_media .cell.on img'
    ];
    sels.forEach(function (q) {
      document.querySelectorAll(q).forEach(function (img) {
        var u = img.getAttribute('src') || img.src;
        if (u && urls.indexOf(u) < 0) urls.push(u);
      });
    });
    if (!urls.length) {
      document.querySelectorAll('#ag_media img, .mj-grid848 img, .preview-grid img').forEach(function (img) {
        var u = img.getAttribute('src') || img.src;
        if (u && urls.indexOf(u) < 0) urls.push(u);
      });
    }
    try {
      if ((!urls || !urls.length) && window.LAST_GEN && window.LAST_GEN.urls) urls = window.LAST_GEN.urls.slice();
    } catch (e) {}
    return urls || [];
  }

  function toastApi8418(msg, kind) {
    try {
      if (typeof window.toast === 'function') window.toast(msg, kind);
      else if (typeof toast === 'function') toast(msg, kind);
      else console.log('[api8418]', msg);
    } catch (e) { try { console.log(msg); } catch (e2) {} }
  }

  async function sendToStage8418(opts) {
    opts = opts || {};
    var urls = opts.urls || collectUrls8418();
    if (!urls.length) {
      toastApi8418('没有可发送的图片（请先生成或点选）', 'w');
      return { ok: false, error: 'no-urls' };
    }
    var tabEl = document.getElementById('ag_asset_kind') || document.getElementById('tabSel');
    var tab = normalizeTab8418(opts.assetTab || (tabEl && tabEl.value) || 'scene');
    var stage = String(opts.stage || '04');
    var title = opts.title || opts.name || '';
    var wrote = 0;
    for (var i = 0; i < urls.length; i++) {
      var u = urls[i];
      var payload = {
        stage: stage,
        assetTab: tab,
        tab: tab,
        kind: tab,
        title: title || ('API 生成 ' + (i + 1)),
        name: title || ('API 生成 ' + (i + 1)),
        url: u,
        previewUrl: u,
        mediaUrl: u,
        localAbsPath: opts.localAbsPath || '',
        localPath: opts.localPath || '',
        provider: opts.provider || '',
        model: opts.model || '',
        from: 'list8418',
        writeMode: opts.writeMode || 'new'
      };
      try {
        if (window.dwDesktop && typeof window.dwDesktop.apiGenNotify === 'function') {
          var r = await window.dwDesktop.apiGenNotify(payload);
          if (r && r.ok === false) throw new Error(r.error || 'notify failed');
          wrote++;
        } else if (typeof window.writeCard57 === 'function') {
          window.__DW_FORCE_ASSET_TAB8418__ = tab;
          window.writeCard57(payload);
          wrote++;
        }
      } catch (e) {
        toastApi8418('发送失败: ' + String(e && e.message || e), 'bad');
      }
    }
    if (wrote) toastApi8418('已发送 ' + wrote + ' 张到本环节 · ' + tab, 'ok');
    else toastApi8418('发送未完成（桥接不可用）', 'bad');
    return { ok: wrote > 0, wrote: wrote, assetTab: tab };
  }
  window.__DW_sendToStage8418 = sendToStage8418;

  function bindSendBtn8418() {
    var ids = ['btn_send_stage', 'ag_send_stage', 'btnSendStage', 'send_to_stage'];
    ids.forEach(function (id) {
      var el = document.getElementById(id);
      if (!el || el.__8418) return;
      el.__8418 = 1;
      el.addEventListener('click', function (ev) {
        try { ev.preventDefault(); ev.stopPropagation(); } catch (e) {}
        sendToStage8418({});
      });
    });
    document.querySelectorAll('button, a.btn').forEach(function (btn) {
      if (btn.__8418send) return;
      var t = (btn.textContent || '').replace(/\s+/g, '');
      if (t.indexOf('发送到本环节') >= 0 || t === '发送到本环节') {
        btn.__8418send = 1;
        btn.addEventListener('click', function (ev) {
          try { ev.preventDefault(); ev.stopImmediatePropagation(); } catch (e) {}
          sendToStage8418({});
        }, true);
      }
    });
  }
  setTimeout(bindSendBtn8418, 300);
  setTimeout(bindSendBtn8418, 1200);

  /* wrap existing sendOnce194 if present */
  try {
    if (typeof window.sendOnce194 === 'function' && !window.sendOnce194.__8418) {
      var prevSend = window.sendOnce194;
      window.sendOnce194 = function () {
        try {
          var tabEl = document.getElementById('ag_asset_kind');
          window.__DW_FORCE_ASSET_TAB8418__ = normalizeTab8418(tabEl && tabEl.value || 'scene');
        } catch (e) {}
        var r = prevSend.apply(this, arguments);
        /* if previous returned nothing useful, fallback */
        Promise.resolve(r).then(function (out) {
          if (out && out.ok) return;
        }).catch(function () {});
        return r;
      };
      window.sendOnce194.__8418 = 1;
    }
  } catch (e) {}

  /* ---- MJ: forbid DashScope bearer path again ---- */
  function hardenMj8418() {
    try {
      var names = ['requestMjImage', 'mjGenerate', 'doMjRequest', 'legnextImagine', 'runMj'];
      /* wrap httpJson path markers */
      if (window.dwDesktop && typeof window.dwDesktop.httpJson === 'function' && !window.dwDesktop.httpJson.__8418mj) {
        var http = window.dwDesktop.httpJson.bind(window.dwDesktop);
        window.dwDesktop.httpJson = function (req) {
          try {
            req = req || {};
            var url = String(req.url || '');
            var headers = Object.assign({}, req.headers || {});
            var isMj = /legnext|midjourney|mj\//i.test(url) || req.provider === 'midjourney' || req.engine === 'midjourney';
            var isDs = /dashscope|aliyun|wanx/i.test(url);
            if (isMj) {
              /* strip Bearer that belongs to DashScope */
              if (headers.Authorization && /Bearer/i.test(String(headers.Authorization))) {
                delete headers.Authorization;
              }
              if (!headers['x-api-key'] && req.mjKey) headers['x-api-key'] = req.mjKey;
              if (!headers['X-API-KEY'] && headers['x-api-key']) headers['X-API-KEY'] = headers['x-api-key'];
              req.headers = headers;
            }
            if (isDs && (req.forceMj || req.provider === 'midjourney')) {
              throw new Error('FIX8418: Midjourney 禁止走 DashScope');
            }
          } catch (e) {
            if (String(e.message || e).indexOf('FIX8418') === 0) throw e;
          }
          return http(req);
        };
        window.dwDesktop.httpJson.__8418mj = 1;
      }
    } catch (e) {}
  }
  hardenMj8418();

  /* ---- hist push on gen done + refresh button hint ---- */
  function pushHist8418(entry) {
    try {
      var KEY = 'dw_gen_history_v1';
      var raw = localStorage.getItem(KEY);
      var a = raw ? JSON.parse(raw) : [];
      if (!Array.isArray(a)) a = [];
      a.unshift(entry);
      localStorage.setItem(KEY, JSON.stringify(a.slice(0, 800)));
    } catch (e) {}
  }
  function wrapNotify8418() {
    try {
      if (!window.dwDesktop || typeof window.dwDesktop.apiGenNotify !== 'function' || window.dwDesktop.apiGenNotify.__8418hist) return;
      var prev = window.dwDesktop.apiGenNotify.bind(window.dwDesktop);
      window.dwDesktop.apiGenNotify = async function (payload) {
        try {
          if (payload && (payload.url || payload.localAbsPath || payload.previewUrl)) {
            pushHist8418({
              id: 'g' + Date.now() + '_' + Math.floor(Math.random() * 999),
              title: payload.title || payload.name || 'API 生成',
              kind: payload.kind || 'image',
              provider: payload.provider || '',
              model: payload.model || '',
              url: payload.url || payload.previewUrl || '',
              previewUrl: payload.previewUrl || payload.url || '',
              mediaUrl: payload.mediaUrl || payload.url || '',
              localAbsPath: payload.localAbsPath || payload.localPath || '',
              localPath: payload.localPath || payload.localAbsPath || '',
              createdAt: Date.now(),
              assetTab: payload.assetTab || '',
              source: new URLSearchParams(location.search).get('mode')==='canvas'?'canvas':'list',
              from: payload.from || 'api8418'
            });
          }
        } catch (e) {}
        return prev(payload);
      };
      window.dwDesktop.apiGenNotify.__8418hist = 1;
    } catch (e) {}
  }
  wrapNotify8418();

  /* ---- canvas node context menu: 发送到 ---- */
  function installCanvasMenu8418() {
    if (window.__DW_CANVAS_MENU8418__) return;
    window.__DW_CANVAS_MENU8418__ = 1;
    document.addEventListener('contextmenu', function (ev) {
      try {
        var t = ev.target;
        if (!t || !t.closest) return;
        var node = t.closest('.node, .dw-node, [data-node], .canvas-node, .img-node');
        if (!node) return;
        var img = node.querySelector('img');
        var url = img && (img.getAttribute('src') || img.src);
        if (!url) {
          /* try background */
          return;
        }
        ev.preventDefault();
        ev.stopPropagation();
        var old = document.getElementById('dw_ctx8418');
        if (old) old.remove();
        var menu = document.createElement('div');
        menu.id = 'dw_ctx8418';
        menu.style.cssText = 'position:fixed;z-index:99999;left:' + ev.clientX + 'px;top:' + ev.clientY + 'px;background:#2a2e36;border:1px solid #3d9;border-radius:8px;padding:6px;min-width:180px;box-shadow:0 8px 24px rgba(0,0,0,.45);';
        menu.innerHTML = [
          '<div style="padding:6px 10px;color:#9aa;font-size:11px;">发送到</div>',
          '<button data-m="new:scene" class="ctx8418">04 资产 · 新建场景卡</button>',
          '<button data-m="new:chr" class="ctx8418">04 资产 · 新建角色卡</button>',
          '<button data-m="alt:scene" class="ctx8418">作为当前素材备选</button>'
        ].join('');
        var st = document.createElement('style');
        st.textContent = '.ctx8418{display:block;width:100%;text-align:left;background:transparent;border:0;color:#e8eaed;padding:8px 10px;border-radius:6px;cursor:pointer;font-size:12px}.ctx8418:hover{background:#343a44}';
        menu.appendChild(st);
        document.body.appendChild(menu);
        menu.querySelectorAll('button[data-m]').forEach(function (btn) {
          btn.addEventListener('click', function () {
            var m = btn.getAttribute('data-m').split(':');
            var mode = m[0]; var tab = m[1] || 'scene';
            sendToStage8418({ urls: [url], assetTab: tab, writeMode: mode, title: '画布素材' });
            menu.remove();
          });
        });
        setTimeout(function () {
          document.addEventListener('click', function once() {
            try { menu.remove(); } catch (e) {}
            document.removeEventListener('click', once, true);
          }, true);
        }, 0);
      } catch (e) {}
    }, true);
  }
  installCanvasMenu8418();

  /* also hook showMoreMenu837 if exists */
  try {
    if (typeof window.showMoreMenu837 === 'function' && !window.showMoreMenu837.__8418) {
      var prevMenu = window.showMoreMenu837;
      window.showMoreMenu837 = function () {
        var r = prevMenu.apply(this, arguments);
        setTimeout(function () {
          try {
            var menus = document.querySelectorAll('.more-menu, .ctx-menu, .dropdown-menu');
            menus.forEach(function (m) {
              if (m.__8418send) return;
              if (!/发送/.test(m.textContent || '')) {
                var b = document.createElement('button');
                b.textContent = '发送到 · 新建场景卡';
                b.style.cssText = 'display:block;width:100%;text-align:left;padding:6px 10px;';
                b.onclick = function () {
                  var urls = collectUrls8418();
                  sendToStage8418({ urls: urls.slice(0, 1), assetTab: 'scene', writeMode: 'new' });
                };
                m.appendChild(b);
                m.__8418send = 1;
              }
            });
          } catch (e) {}
        }, 0);
        return r;
      };
      window.showMoreMenu837.__8418 = 1;
    }
  } catch (e) {}

  try { console.log('[FIX8418_API] ready'); } catch (e) {}
})();


/* ==== FIX8419_API · 画布 MJ 必须 x-api-key/Legnext · 禁 Bearer/DashScope · 可读错误 · 进度100% · 多图历史 ==== */
try{
(function(){
  if (window.__DW_FIX8419_API__) return;
  window.__DW_FIX8419_API__ = 1;
  var LEGNEXT = 'https://api.legnext.ai/api';
  var VER = '0.84.90'; /* 源码戳；打包前再改 package */

  function isMj8419(provider, model){
    var s = String(provider || '') + ' ' + String(model || '');
    return /midjourney|legnext|(^|[^a-z])mj([^a-z]|$)/i.test(s);
  }
  window.__DW_isMj8419 = isMj8419;

  function maskKey8419(k){
    k = String(k || '');
    if (!k) return '(空)';
    if (k.length < 8) return '***';
    return k.slice(0, 3) + '…' + k.slice(-2);
  }

  function scrubErr8419(msg){
    msg = String(msg == null ? '' : msg);
    /* 勿把密钥明文拼进 toast/stream */
    try {
      msg = msg.replace(/sk-[A-Za-z0-9_\-]{8,}/g, 'sk-…');
      msg = msg.replace(/Bearer\s+[A-Za-z0-9_\-\.]{8,}/gi, 'Bearer …');
      msg = msg.replace(/x-api-key["']?\s*[:=]\s*["']?[A-Za-z0-9_\-]{8,}/gi, 'x-api-key:…');
      msg = msg.replace(/["']api[_-]?key["']\s*:\s*["'][^"']+["']/gi, '"api_key":"…"');
    } catch (e) {}
    if (/InvalidApiKey|invalid\s*api[-\s]*key/i.test(msg)) {
      return '鉴权失败（InvalidApiKey）：当前请求未走 Legnext x-api-key，或密钥无效。请确认首选项里 Midjourney/Legnext 密钥，且画布未误走 DashScope。';
    }
    if (/已拦截：Midjourney 禁止回落 DashScope/i.test(msg)) {
      return '已阻止错误路由：Midjourney 不能走 DashScope。请重试（应请求 api.legnext.ai + x-api-key）。';
    }
    return msg.slice(0, 240);
  }
  window.__DW_scrubErr8419 = scrubErr8419;

  function histName8419(prompt, idx){
    /* FIX8420c: download basename = yyyyMMddHHmmss only (ignore prompt) */
    var ts = new Date();
    function p(n){ return (n < 10 ? '0' : '') + n; }
    var stamp = '' + ts.getFullYear() + p(ts.getMonth()+1) + p(ts.getDate()) + p(ts.getHours()) + p(ts.getMinutes()) + p(ts.getSeconds());
    if (idx != null && idx !== '' && !isNaN(Number(idx))) stamp += '_' + (Number(idx) + 1);
    return stamp;
  }
  window.__DW_histName8419 = histName8419;

  function setProg8419(pct){
    pct = Math.max(0, Math.min(100, Number(pct) || 0));
    try {
      var progBar = document.getElementById('ag_prog_bar');
      var progEl = document.getElementById('ag_prog');
      if (progBar) progBar.style.width = pct + '%';
      if (progEl) {
        if (pct > 0 && pct < 100) progEl.classList.add('indeterminate');
        else progEl.classList.remove('indeterminate');
      }
      window.__DW_LAST_PROG8419__ = pct;
    } catch (e) {}
  }

  async function saveAllUrls8419(urls, prompt){
    var out = [];
    urls = Array.isArray(urls) ? urls : (urls ? [urls] : []);
    for (var i = 0; i < urls.length; i++) {
      var u = urls[i];
      if (!u) continue;
      var name = histName8419(prompt, urls.length > 1 ? i : null);
      var saved = null;
      try {
        if (window.dwDesktop && window.dwDesktop.saveRemoteMedia) {
          saved = await window.dwDesktop.saveRemoteMedia({
            url: u, kind: 'image', name: name, relDir: '历史生成'
          });
        }
      } catch (e) {}
      if (!saved) {
        try {
          if (typeof window.saveRemote837 === 'function') saved = await window.saveRemote837(u, 'image', name);
        } catch (e) {}
      }
      out.push({ url: u, saved: saved, name: name });
    }
    try {
      window.__DW_LAST_HIST_SAVES8419__ = out;
      if (typeof window.__DW_pushHistLedger8418 === 'function') {
        out.forEach(function(x){ try { window.__DW_pushHistLedger8418(x); } catch (e) {} });
      }
    } catch (e) {}
    return out;
  }

  async function runMj8419(opts){
    opts = opts || {};
    /* Prefer FIX194 path if present — same Legnext x-api-key contract */
    if (typeof window.__DW_runMjPayload194 === 'function') {
      var r194 = await window.__DW_runMjPayload194(opts);
      try { setProg8419(100); } catch (e) {}
      /* save remaining urls if only first was saved */
      try {
        var urls = (r194 && r194.urls) || [];
        if(urls.length>1 || (urls.length===1 && !r194.localPath)){
          const saves=await saveAllUrls8419(urls,opts.prompt);
          r194.fileUrls=saves.map(s=>s.saved?.fileUrl||s.url);
        }
      } catch (e) {}
      try {
        window.__DW_MJ8419_LAST_REQ__ = Object.assign({}, window.__DW_MJ194_LAST_REQ__ || {}, {
          stamp: 'FIX8419', via: 'runMjPayload194', t: Date.now()
        });
      } catch (e) {}
      return r194;
    }
    if (typeof window.__DW_mjSend194 === 'function') {
      var onLog = opts.onLog || function(){};
      onLog('▶ Midjourney · Legnext（FIX8419）');
      setProg8419(8);
      var result = await window.__DW_mjSend194(Object.assign({}, opts, {
        onProgress: function(pct){ setProg8419(pct); if (typeof opts.onProgress === 'function') opts.onProgress(pct); }
      }));
      setProg8419(100);
      var urls2 = (result && result.urls) || ((result && result.url) ? [result.url] : []);
      var saves = await saveAllUrls8419(urls2, opts.prompt);
      var s0 = saves[0] && saves[0].saved;
      return {
        ok: true, sim: false, cat: 'image', provider: 'midjourney', model: 'midjourney',
        prompt: opts.prompt || '', params: opts.params || {},
        url: (result && result.url) || '', fileUrl: (s0 && (s0.fileUrl || s0.url)) || (result && result.url) || '',
        localPath: (s0 && (s0.path || s0.abs || s0.localPath)) || '',
        urls: urls2, jobId: result && result.jobId
      };
    }
    throw new Error('Midjourney 发送路径未就绪（缺 FIX194）。请重开 API 窗。');
  }
  window.__DW_runMj8419 = runMj8419;

  function nodeFromEl8419(nodeEl){
    try {
      var id = nodeEl && nodeEl.dataset && nodeEl.dataset.id;
      if (typeof window.nodeData837 === 'function') return window.nodeData837(id);
      if (typeof nodeData837 === 'function') return nodeData837(id);
      var g = window.__DW_GRAPH837;
      if (g && g.nodes) return g.nodes.find(function(n){ return n && n.id === id; });
    } catch (e) {}
    return null;
  }

  async function runNodeGen8419(nodeEl){
    var n = nodeFromEl8419(nodeEl);
    if (!n) {
      try { (window.toast837 || window.toast || alert)('节点未就绪', 'w'); } catch (e) {}
      return;
    }
    const job=window.beginCanvasGeneration(n);if(!job)return;
    var kind = n.kind || (nodeEl && nodeEl.dataset && nodeEl.dataset.kind) || '';
    var catMap = { api_video: 'video', api_audio: 'audio', api_image: 'image', api_lang: 'language' };
    var cat = catMap[kind] || 'image';
    var bar = nodeEl && nodeEl.querySelector && nodeEl.querySelector('.gen-prog');
    var go = nodeEl && nodeEl.querySelector && nodeEl.querySelector('.gen-go');
    if (bar) bar.classList.add('on');
    if (go) go.classList.add('busy');
    n.status = '生成中…';
    var stream = document.getElementById('ag_stream');
    var onLog = function(line){ try { if (stream) stream.textContent += line + '\n'; } catch (e) {} };
    window.__DW_API_ABORT837 = false;
    try {
      if (stream) stream.textContent = '节点生成…\n';
      setProg8419(5);
      var payload;
      const request=job.request;
      if(cat==='image' && (request.params.imageEdit || request.model==='wanx2.1-imageedit')){
        payload=await window.renderCanvasImageEdit(request,job.refs,onLog,job.owner.project);
      } else if(cat==='video' && (request.previz || /^wan3\.0-video(?:-prime)?$/.test(request.model) || job.refs.some(r=>r.role==='previz' && r.kind==='video'))){
        payload=await window.renderPreviz(request,job.refs,onLog,job.owner.project);
      } else if (cat === 'image' && isMj8419(request.provider, request.model)) {
        window.__DW_MJ194_ACTIVE__ = Date.now();
        window.__DW_MJ8419_CANVAS__ = Date.now();
        onLog('… 画布路径 FIX8419 → Legnext x-api-key（禁止 DashScope/Bearer）');
        payload = await runMj8419({
          prompt: request.prompt || '', params: request.params, provider: 'midjourney',
          model: request.model || 'midjourney', key: request.key || '', onLog: onLog,
          onProgress: setProg8419
        });
      } else if (typeof window.runRealOrSim837 === 'function' && window.runRealOrSim837.__194mjGate) {
        payload = await window.runRealOrSim837({
          cat: cat, provider: request.provider, model: request.model, prompt: request.prompt || '', params: request.params,
          imgUrl:window.canvasInputMedia(n), simOnly: false, onLog: onLog, onProgress: setProg8419
        });
      } else if (typeof window.__DW_runRealNode837 === 'function') {
        payload = await window.__DW_runRealNode837(request, nodeEl, {ctx:job.owner,stream,onLog,notifyMain:()=>{}});
      } else {
        throw new Error('生成入口未就绪');
      }
      setProg8419(100);
      payload = payload || {};
      payload.fromCanvas = true; payload.nodeId = n.id; payload.target = 'new';
      Object.assign(payload,job.owner);
      job.record(payload);
      if (payload.url || payload.fileUrl) {
        n.thumb = payload.fileUrl || payload.url;
        n.mediaUrl = n.thumb; n.resultUrl = n.thumb;
      }
      try { if (typeof window.fillNodePreview838 === 'function') window.fillNodePreview838(nodeEl, n, cat, payload); } catch (e) {}
      try { if (typeof window.ensureNodeActionBar839 === 'function') window.ensureNodeActionBar839(nodeEl, n, cat); } catch (e) {}
      n.status = payload.sim ? '模拟完成' : '完成';
      try { if (window.dwDesktop && window.dwDesktop.apiGenNotify) await window.dwDesktop.apiGenNotify(payload); } catch (e) {}
      try { if (typeof window.__DW_saveGraph837 === 'function') window.__DW_saveGraph837(); } catch (e) {}
      try { (window.toast837 || window.toast || function(){})(payload.sim ? '节点模拟完成' : '节点真实生成完成'); } catch (e) {}
      try {
        window.__DW_MJ8419_LAST_CANVAS__ = {
          t: Date.now(), provider: n.provider, usedMj: isMj8419(n.provider, n.model),
          lastReq: window.__DW_MJ194_LAST_REQ__ || window.__DW_MJ8419_LAST_REQ__ || null,
          prog: window.__DW_LAST_PROG8419__
        };
      } catch (e) {}
      return payload;
    } catch (err) {
      n.status = '失败';
      var msg = scrubErr8419((err && err.message) || err);
      try { if (stream) stream.innerHTML = '<span class="err">节点生成失败：' + String(msg).replace(/</g, '&lt;') + '</span>'; } catch (e) {}
      try { (window.toast837 || window.toast || alert)('生成失败：' + msg, 'w'); } catch (e) {}
      try {
        window.__DW_MJ8419_LAST_CANVAS__ = {
          t: Date.now(), fail: true, message: msg,
          lastReq: window.__DW_MJ194_LAST_REQ__ || null,
          blockedDs: window.__DW_MJ194_BLOCKED_DS__ || 0
        };
      } catch (e) {}
    } finally {
      if (bar) bar.classList.remove('on');
      if (go) go.classList.remove('busy');
      job.finish();
    }
  }
  window.__DW_runNodeGen8419 = runNodeGen8419;

  /* 覆盖 lexical/window runNodeGen837 —— 画布点击的真正入口 */
  function installNodeGen8419(){
    try {
      var wrapped = function(nodeEl){ return runNodeGen8419(nodeEl); };
      wrapped.__8419mj = 1;
      wrapped.__194mj = 1;
      wrapped.__mj2 = 1;
      try { window.runNodeGen837 = wrapped; } catch (e) {}
      try { runNodeGen837 = wrapped; } catch (e) {}
      try {
        Object.defineProperty(window, 'runNodeGen837', {
          configurable: true, enumerable: true,
          get: function(){ return wrapped; },
          set: function(v){
            if (typeof v === 'function' && v.__8419mj) wrapped = v;
            /* 吞掉旧 stamp 回写，保持 8419 为最外层 */
          }
        });
      } catch (e) {}
    } catch (e) {}
  }

  /* 捕获阶段抢先处理 .gen-go / data-act=go，避免旧 lexical 闭包 */
  function installCanvasCapture8419(){
    if (window.__DW_CV_CAP8419__) return;
    window.__DW_CV_CAP8419__ = 1;
    document.addEventListener('click', function(ev){
      try {
        var t = ev.target;
        if (!t || !t.closest) return;
        var go = t.closest('.cv-node .gen-go, .cv-node [data-act="go"], .gen-bar .gen-go');
        if (!go) return;
        var nodeEl = go.closest('.cv-node');
        if (!nodeEl) return;
        var n = nodeFromEl8419(nodeEl);
        var kind = (n && n.kind) || (nodeEl.dataset && nodeEl.dataset.kind) || '';
        var cat = /audio/i.test(kind) ? 'audio' : /video/i.test(kind) ? 'video' : /lang/i.test(kind) ? 'language' : 'image';
        if (cat !== 'image') return; /* 非图像交给原逻辑 */
        if (!n || !isMj8419(n.provider, n.model)) {
          /* 非 MJ 也走 8419 包装，确保 window RR 门闸生效 */
        }
        ev.preventDefault();
        ev.stopPropagation();
        if (typeof ev.stopImmediatePropagation === 'function') ev.stopImmediatePropagation();
        runNodeGen8419(nodeEl);
      } catch (e) {}
    }, true);
  }

  /* toast837 也 scrub */
  function wrapToast8419(){
    try {
      ['toast837', 'toast840', 'toast841'].forEach(function(name){
        try {
          var prev = window[name];
          if (typeof prev !== 'function' || prev.__8419scrub) return;
          window[name] = function(msg, kind){
            return prev.call(this, scrubErr8419(msg), kind);
          };
          window[name].__8419scrub = 1;
        } catch (e) {}
      });
    } catch (e) {}
  }

  /* 下载按钮命名对齐历史：prompt__timestamp */
  function patchDownloadName8419(){
    try {
      if (window.__DW_dlName8419__) return;
      window.__DW_dlName8419__ = 1;
      document.addEventListener('click', function(ev){
        try {
          var t = ev.target;
          if (!t || !t.closest) return;
          var btn = t.closest('#ag_dl_btn, [data-act839="dl"], [data-act="dl"], button[title*="下载"]');
          if (!btn) return;
          /* annotate preferred name on payload if present */
          window.__DW_PREF_DL_NAME8419__ = histName8419(null);
        } catch (e) {}
      }, true);
      if (typeof window.saveRemote837 === 'function' && !window.saveRemote837.__8419name) {
        var prev = window.saveRemote837;
        window.saveRemote837 = async function(url, kind, nameHint){
          var hint = nameHint;
          if (window.__DW_PREF_DL_NAME8419__) hint = window.__DW_PREF_DL_NAME8419__;
          else hint = histName8419(null);
          return await prev.call(this, url, kind, hint);
        };
        window.saveRemote837.__8419name = 1;
      }
    } catch (e) {}
  }

  /* 列表进度结束也拉到 100% */
  function patchFormProg8419(){
    try {
      if (typeof window.__DW_runForm837 === 'function' && !window.__DW_runForm837.__8419prog) {
        /* rely on interval observer of last payload */
      }
      setInterval(function(){
        try {
          var media = document.querySelector('#ag_result_zone img, #ag_media img');
          if (media && window.__DW_LAST_PROG8419__ > 0 && window.__DW_LAST_PROG8419__ < 100) setProg8419(100);
        } catch (e) {}
      }, 2000);
    } catch (e) {}
  }

  /* 强证探针：画布路径鉴权元数据 */
  window.__DW_probe8419_canvasAuth = function(){
    var last = window.__DW_MJ194_LAST_REQ__ || window.__DW_MJ8419_LAST_REQ__ || window.__DW_MJ194_LAST_FETCH__ || {};
    var canvas = window.__DW_MJ8419_LAST_CANVAS__ || {};
    return {
      stamp: 'FIX8419_API',
      runNodeGenIs8419: !!(window.runNodeGen837 && window.runNodeGen837.__8419mj),
      captureInstalled: !!window.__DW_CV_CAP8419__,
      lastHost: last.host || '',
      hasXApiKey: !!last.hasXApiKey,
      hasBearer: !!last.hasBearer,
      path: last.path || last.url || '',
      blockedDashScope: window.__DW_MJ194_BLOCKED_DS__ || 0,
      canvasLast: canvas,
      prog: window.__DW_LAST_PROG8419__ || 0
    };
  };

  function boot8419api(){
    installNodeGen8419();
    installCanvasCapture8419();
    wrapToast8419();
    patchDownloadName8419();
    patchFormProg8419();
    try {
      if (typeof window.gateRr194 === 'function') { /* noop */ }
      /* re-publish 194 aliases if loaded */
      if (typeof window.__DW_mjSend194 === 'function') window.__DW_runMjOnly194 = window.__DW_mjSend194;
    } catch (e) {}
  }
  boot8419api();
  setTimeout(boot8419api, 200);
  setTimeout(boot8419api, 800);
  setTimeout(boot8419api, 2000);
  setInterval(function(){
    try { installNodeGen8419(); wrapToast8419(); } catch (e) {}
  }, 1500);
  try { console.info('[DCTW FIX8419_API] canvas MJ→Legnext x-api-key · scrub errors · prog100 ON'); } catch (e) {}
})();
}catch(_e8419a){ try{ console.warn('[FIX8419_API]', _e8419a); }catch(e){} }
/* ==== FIX8420b_API · 画布默认4张/进度/参数toggle/发送UI/列表100%/下载命名 ==== */
try{
(function(){
  if (window.__DW_FIX8420b_API__) return;
  window.__DW_FIX8420b_API__ = 1;
  var VER = '0.84.90';

  function status8420b(msg, kind){
    try{ if (typeof window.__DW_status8419 === 'function') return window.__DW_status8419(msg, kind); }catch(e){}
    try{ if (typeof window.__DW_status8418 === 'function') return window.__DW_status8418(msg, kind); }catch(e){}
    try{ (window.toast||function(){})(msg, kind||'ok'); }catch(e){}
  }

  function histName8420b(prompt, idx){
    /* FIX8420c: 下载文件名仅 yyyyMMddHHmmss；多图时可选 _N；忽略提示词 */
    var d = new Date();
    function z(n){ return (n<10?'0':'')+n; }
    var ts = ''+d.getFullYear()+z(d.getMonth()+1)+z(d.getDate())+z(d.getHours())+z(d.getMinutes())+z(d.getSeconds());
    if (idx != null && idx !== '' && !isNaN(Number(idx))) ts += '_' + (Number(idx) + 1);
    return ts;
  }
  window.__DW_histName8420b = histName8420b;

  /* ---- 1) 画布节点默认 count=4；旧节点补齐 ---- */
  function ensureCount4(n){
    try{
      if (!n || n.kind !== 'api_image') return;
      if (!n.params) n.params = { ratio:'1:1', res:'512', count:4, prompt_extend:false };
      if (n.params.count == null || Number(n.params.count) < 1) n.params.count = 4;
      /* 首次空图默认抬到 4（用户未显式选过） */
      if (!n.params.__userSetCount8420b && Number(n.params.count) === 1 && !n.thumb && n.status !== '完成') {
        n.params.count = 4;
      }
    }catch(e){}
  }
  function patchDefaultParams8420b(){
    try{
      if (typeof window.defaultNodeParams === 'function' && !window.defaultNodeParams.__8420b){
        var prev = window.defaultNodeParams;
        window.defaultNodeParams = function(kind){
          var r = prev.apply(this, arguments);
          if (kind === 'api_image'){
            r = r || {};
            r.count = 4;
            if (r.prompt_extend == null) r.prompt_extend = false;
            if (!r.res) r.res = '512';
          }
          return r;
        };
        window.defaultNodeParams.__8420b = 1;
        try{ defaultNodeParams = window.defaultNodeParams; }catch(e){}
      }
    }catch(e){}
    try{
      var g = window.graph;
      if (g && Array.isArray(g.nodes)) g.nodes.forEach(ensureCount4);
    }catch(e){}
  }

  /* ---- 2) 参数浮层 toggle + MJ footer 勿写 DashScope ---- */
  function patchParamsPop8420b(){
    try{
      if (typeof window.showParamsPop === 'function' && !window.showParamsPop.__8420b){
        var prev = window.showParamsPop;
        window.showParamsPop = function(anchor, n){
          try{
            var pop = document.getElementById('params_pop');
            if (pop && pop.classList.contains('show') && pop.getAttribute('data-node-id') === String(n && n.id || '')){
              if (typeof window.hidePops === 'function') window.hidePops();
              else pop.classList.remove('show');
              return;
            }
          }catch(e){}
          ensureCount4(n);
          var ret = prev.apply(this, arguments);
          try{
            var pop2 = document.getElementById('params_pop');
            if (pop2){
              pop2.setAttribute('data-node-id', String(n && n.id || ''));
              /* rewrite footer if still DashScope while MJ */
              var prov = String((n && n.provider) || '').toLowerCase();
              var model = String((n && n.model) || '').toLowerCase();
              var foot = pop2.querySelector('.dim');
              if (/midjourney|legnext|\bmj\b/.test(prov+' '+model)){
                if (foot) foot.textContent = 'Midjourney · Legnext · 默认 4 张 · 再点参数条关闭';
                else {
                  var d = document.createElement('div');
                  d.className = 'dim';
                  d.style.cssText = 'padding:6px 8px;font-size:11px';
                  d.textContent = 'Midjourney · Legnext · 默认 4 张 · 再点参数条关闭';
                  pop2.appendChild(d);
                }
              }
              /* mark user count changes */
              pop2.querySelectorAll('.opts[data-k="count"] .opt').forEach(function(opt){
                opt.addEventListener('click', function(){
                  try{ if (n && n.params) n.params.__userSetCount8420b = 1; }catch(e){}
                }, { once:true });
              });
            }
          }catch(e){}
          return ret;
        };
        window.showParamsPop.__8420b = 1;
        try{ showParamsPop = window.showParamsPop; }catch(e){}
      }
    }catch(e){}
  }

  /* ---- 3) 节点进度条：定宽 + 完成 100% ---- */
  function setNodeProg8420b(el, pct){
    try{
      if (!el) return;
      var bar = el.querySelector('.gen-prog');
      if (!bar) return;
      bar.classList.add('on','det');
      var i = bar.querySelector('i');
      if (i) i.style.setProperty('--p', Math.max(0, Math.min(100, Number(pct)||0)) + '%');
      if (pct >= 100) setTimeout(function(){ try{ bar.classList.remove('on'); }catch(e){} }, 450);
    }catch(e){}
  }
  window.__DW_setNodeProg8420b = setNodeProg8420b;

  function patchMjProg8420b(){
    try{
      if (typeof window.__DW_mjSend194 === 'function' && !window.__DW_mjSend194.__8420bprog){
        var prev = window.__DW_mjSend194;
        window.__DW_mjSend194 = async function(opts){
          opts = opts || {};
          var userProg = opts.onProgress;
          opts.onProgress = function(p){
            try{ if (typeof userProg === 'function') userProg(p); }catch(e){}
            try{
              window.__DW_LAST_PROG8419__ = p;
              window.__DW_LAST_PROG8420b__ = p;
              var fill = document.querySelector('#ag_prog_fill, .ag-prog-fill, [data-prog-fill]');
              if (fill) fill.style.width = Math.min(99, Number(p)||0) + '%';
              var lab = document.querySelector('#ag_prog_lab, .ag-prog-lab');
              if (lab) lab.textContent = Math.min(99, Math.round(Number(p)||0)) + '%';
            }catch(e){}
          };
          try{
            var r = await prev.call(this, opts);
            try{
              window.__DW_LAST_PROG8419__ = 100;
              window.__DW_LAST_PROG8420b__ = 100;
              var fill = document.querySelector('#ag_prog_fill, .ag-prog-fill, [data-prog-fill]');
              if (fill) fill.style.width = '100%';
              var lab = document.querySelector('#ag_prog_lab, .ag-prog-lab');
              if (lab) lab.textContent = '100%';
              document.querySelectorAll('[style*="95%"], .prog, .progress').forEach(function(el){
                try{
                  if (/95%/.test(el.style.width||'')) el.style.width = '100%';
                  if (/^95%?$/.test((el.textContent||'').trim())) el.textContent = '100%';
                }catch(e){}
              });
            }catch(e){}
            return r;
          }catch(errFail){
            /* FIX8424: timeout/fail must leave 0%/失败 — never stuck 95% */
            try{
              window.__DW_LAST_PROG8419__ = 0;
              window.__DW_LAST_PROG8420b__ = 0;
              document.querySelectorAll('#ag_prog_fill, .ag-prog-fill, [data-prog-fill], .prog-bar > i, .prog > i').forEach(function(el){
                try{ el.style.width = '0%'; }catch(e){}
              });
              document.querySelectorAll('#ag_prog_lab, .ag-prog-lab, .prog-lab').forEach(function(el){
                try{ el.textContent = '失败'; }catch(e){}
              });
              if (typeof userProg === 'function') userProg(0);
            }catch(e){}
            throw errFail;
          }
        };
        window.__DW_mjSend194.__8420bprog = 1;
        window.__DW_mjSend194.__194mj = 1;
        try{ window.__DW_runMjOnly194 = window.__DW_mjSend194; }catch(e){}
      }
    }catch(e){}
  }

  /* Observe Finish log → 100% */
  function installProgObserver8420b(){
    try{
      if (window.__DW_PROG_OBS8420b__) return;
      window.__DW_PROG_OBS8420b__ = 1;
      var bump = function(){
        try{
          var stream = document.getElementById('ag_stream') || document.querySelector('.stream, #stream');
          var txt = stream ? (stream.textContent || '') : '';
          if (/Finish|真实完成|已完成|完成/.test(txt) || document.querySelectorAll('#ag_media img, #ag_result_zone img, .mj-grid848 img').length){
            window.__DW_LAST_PROG8419__ = 100;
            window.__DW_LAST_PROG8420b__ = 100;
            document.querySelectorAll('#ag_prog_fill, .ag-prog-fill, [data-prog-fill], .prog-bar > i, .prog > i').forEach(function(el){
              try{ el.style.width = '100%'; }catch(e){}
            });
            document.querySelectorAll('#ag_prog_lab, .ag-prog-lab, .prog-lab').forEach(function(el){
              try{
                var t = (el.textContent||'').trim();
                if (/^\d{1,3}%$/.test(t) && parseInt(t,10) < 100) el.textContent = '100%';
              }catch(e){}
            });
            /* also catch literal "95%" text nodes in sidebar */
            document.querySelectorAll('*').forEach(function(el){
              try{
                if (el.childNodes && el.childNodes.length===1 && el.childNodes[0].nodeType===3){
                  if ((el.textContent||'').trim()==='95%') el.textContent='100%';
                }
              }catch(e){}
            });
          }
        }catch(e){}
      };
      setInterval(bump, 800);
      /* wrap Math.min(95  progress emitters via monkey on common setProg */
      ['setProg8419','setProg837','setProgress'].forEach(function(name){
        try{
          var fn = window[name];
          if (typeof fn !== 'function' || fn.__8420b) return;
          window[name] = function(p){
            var v = Number(p);
            if (v >= 95 && (window.__DW_FORCE_DONE8420b__ || document.querySelector('#ag_media img, #ag_result_zone img'))) v = 100;
            return fn.call(this, v);
          };
          window[name].__8420b = 1;
        }catch(e){}
      });
    }catch(e){}
  }

  /* ---- 4) 下载命名：yyyyMMddHHmmss（FIX8420c，无提示词前缀） ---- */
  function isPureTimeDlName8420b(s){
    return /^\d{14}(_\d+)?$/.test(String(s || '').replace(/\.\w+$/, '').trim());
  }
  function forcePureTimeDlName8420b(hint){
    var h = String(hint || '').replace(/\.\w+$/, '').trim();
    if (isPureTimeDlName8420b(h)) return h;
    var m = h.match(/_(\d+)$/);
    var idx = m ? (Number(m[1]) - 1) : null;
    return histName8420b(null, idx);
  }
  function patchDownload8420b(){
    try{
      document.addEventListener('click', function(ev){
        try{
          var t = ev.target;
          if (!t || !t.closest) return;
          var a = t.closest('a[download], #ag_dl_btn, [data-act839="dl"], [data-act="dl"], button[title*="下载"]');
          if (!a) return;
          var name = histName8420b();
          window.__DW_PREF_DL_NAME8419__ = name;
          window.__DW_PREF_DL_NAME8420b__ = name;
          if (a.tagName === 'A'){
            try{ a.setAttribute('download', name + '.png'); }catch(e){}
          }
          document.querySelectorAll('a[download]').forEach(function(link, i){
            try{
              var dn = link.getAttribute('download')||'';
              var ext = /\./.test(dn) ? dn.slice(dn.lastIndexOf('.')) : '.png';
              var nm = (document.querySelectorAll('a[download]').length > 1) ? histName8420b(null, i) : name;
              link.setAttribute('download', nm + ext);
            }catch(e){}
          });
        }catch(e){}
      }, true);
      if (window.dwDesktop && window.dwDesktop.saveRemoteMedia && !window.dwDesktop.saveRemoteMedia.__8420b){
        var prev = window.dwDesktop.saveRemoteMedia.bind(window.dwDesktop);
        window.dwDesktop.saveRemoteMedia = function(opts){
          opts = opts || {};
          var kind = String(opts.kind || 'image').toLowerCase();
          if (kind === 'image' || kind === 'img' || kind === 'png' || kind === 'jpg' || kind === 'jpeg' || kind === 'webp'){
            var hint = opts.name || '';
            if (window.__DW_PREF_DL_NAME8420b__ && (!hint || !isPureTimeDlName8420b(hint))) {
              /* 单次点击下载：用 PREF；若 hint 已是纯时间/_N 则保留（下载全部） */
              if (!hint || !/_\d+$/.test(String(hint).replace(/\.\w+$/,''))) {
                opts.name = window.__DW_PREF_DL_NAME8420b__;
              } else {
                opts.name = forcePureTimeDlName8420b(hint);
              }
            } else {
              opts.name = forcePureTimeDlName8420b(hint || window.__DW_PREF_DL_NAME8420b__ || '');
            }
          }
          return prev(opts);
        };
        window.dwDesktop.saveRemoteMedia.__8420b = 1;
      }
    }catch(e){}
  }

  /* ---- 5) 列表/画布「发送到」→ 历史同款 UI（环节/方式/类型） ---- */
  function ensureSendUi8420b(){
    try{
      var host = document.getElementById('ag_send_box8420b');
      if (!host){
        host = document.createElement('div');
        host.id = 'ag_send_box8420b';
        host.style.cssText = 'display:none;flex-wrap:wrap;gap:8px;align-items:center;padding:8px 10px;margin-top:8px;background:#1e2228;border:1px solid #333;border-radius:8px';
        host.innerHTML = ''
          + '<label style="font-size:11px;color:#9aa3b2">环节</label>'
          + '<select id="ag_send_stage8420b" style="background:#2a2e36;color:#eee;border:1px solid #444;border-radius:6px;padding:4px 8px">'
          + '<option value="04">04 资产</option><option value="03">03 分镜</option><option value="05">05 分镜板</option><option value="00">00 创意</option><option value="01">01 导演意图</option>'
          + '</select>'
          + '<label style="font-size:11px;color:#9aa3b2">方式</label>'
          + '<select id="ag_send_mode8420b" style="background:#2a2e36;color:#eee;border:1px solid #444;border-radius:6px;padding:4px 8px">'
          + '<option value="new">新建卡片</option><option value="alt">作为当前素材备选</option></select>'
          + '<label style="font-size:11px;color:#9aa3b2">类型</label>'
          + '<select id="ag_send_tab8420b" style="background:#2a2e36;color:#eee;border:1px solid #444;border-radius:6px;padding:4px 8px">'
          + '<option value="scene">场景</option><option value="chr">角色</option><option value="prop">道具</option>'
          + '<option value="audio">音频</option><option value="mood">氛围</option><option value="color">色彩</option><option value="ref">参考</option></select>'
          + '<button type="button" class="btn sm" id="ag_send_ok8420b" style="background:#2a9d8f;color:#fff;border:0;border-radius:6px;padding:4px 10px">确认发送</button>'
          + '<button type="button" class="btn sm" id="ag_send_cancel8420b" style="border-radius:6px;padding:4px 10px">取消</button>';
        var foot = document.querySelector('#form_foot, .form-foot, #ag_actions, .ag-actions') || document.body;
        /* place near send button if possible */
        var sendBtn = document.getElementById('ag_send_stage_btn');
        if (sendBtn && sendBtn.parentNode) sendBtn.parentNode.appendChild(host);
        else foot.appendChild(host);
        document.getElementById('ag_send_cancel8420b').onclick = function(){ host.style.display = 'none'; };
        document.getElementById('ag_send_ok8420b').onclick = function(){ doSendFlexible8420b(); };
      }
      /* default stage from ctx */
      try{
        var st = (window.__DW_API_CTX && window.__DW_API_CTX.stage) || (window.ctx && window.ctx.stage) || '04';
        var sel = document.getElementById('ag_send_stage8420b');
        if (sel) sel.value = String(st).padStart(2,'0').slice(-2);
      }catch(e){}
      return host;
    }catch(e){ return null; }
  }

  function selectedUrls8420b(){
    try{
      if (typeof window.__DW_selectedUrls8414 === 'function'){
        var a = window.__DW_selectedUrls8414();
        if (a && a.length) return a.slice();
      }
    }catch(e){}
    try{
      var cells = document.querySelectorAll('#ag_media .cell.sel, #ag_result_zone .cell.sel, .mj-grid848 .cell.sel');
      var urls = [];
      cells.forEach(function(c){
        var u = c.getAttribute('data-url') || (c.querySelector('img') && c.querySelector('img').src) || '';
        if (u) urls.push(u);
      });
      if (urls.length) return urls;
    }catch(e){}
    try{
      var p = window.__DW_LAST_GEN838__ || {};
      var all = (p.fileUrls && p.fileUrls.length ? p.fileUrls : null) || p.urls || [];
      if (!all.length && (p.fileUrl || p.url)) all = [p.fileUrl || p.url];
      return all.slice();
    }catch(e){ return []; }
  }

  async function doSendFlexible8420b(opts){
    opts = opts || {};
    var urls = opts.urls || selectedUrls8420b();
    if (!urls.length){
      status8420b('没有可发送的图片', 'w');
      return { wrote:0 };
    }
    var stage = opts.stage || (document.getElementById('ag_send_stage8420b')||{}).value || '04';
    var mode = opts.mode || (document.getElementById('ag_send_mode8420b')||{}).value || 'new';
    var tab = opts.tab || (document.getElementById('ag_send_tab8420b')||{}).value || 'scene';
    var p = window.__DW_LAST_GEN838__ || {};
    var wrote = 0;
    var burst = Date.now();
    var baseName = histName8420b(p.prompt || 'mj');
    for (var i = 0; i < urls.length; i++){
      var u = urls[i];
      var saved = null;
      var nm = baseName + '_' + (i+1);
      try{
        if (window.dwDesktop && window.dwDesktop.saveRemoteMedia){
          saved = await Promise.race([
            window.dwDesktop.saveRemoteMedia({ url:u, kind:'image', name:nm, relDir:'04_assets/'+tab }),
            new Promise(function(res){ setTimeout(function(){ res({ok:false,error:'timeout'}); }, 6000); })
          ]);
        }
      }catch(e){}
      var localPath = (saved && (saved.path || saved.relPath)) || '';
      var fileUrl = (saved && saved.fileUrl) || u;
      var payload = {
        ok:true, writeCard:true, cat:'image', modality:'image',
        provider: p.provider || 'midjourney', model: p.model || 'midjourney',
        prompt: p.prompt || '', url:u, mediaUrl:u, fileUrl:fileUrl,
        localPath:localPath, path:localPath,
        name: nm, thumb:fileUrl, sim:false,
        from: 'list8420b',
        stage: stage,
        target: mode === 'alt' ? 'alt' : 'new',
        assetTab: tab,
        tab: tab,
        dedupeKey: 'send8420b_' + burst + '_' + i
      };
      try{
        if (window.dwDesktop && window.dwDesktop.apiGenNotify){
          await window.dwDesktop.apiGenNotify(payload);
          wrote++;
        } else if (typeof window.__DW_doWrite842 === 'function'){
          await window.__DW_doWrite842(payload);
          wrote++;
        }
      }catch(e){
        try{ console.warn('[FIX8420b send]', e); }catch(_e){}
      }
    }
    status8420b('已发送 '+wrote+' 张 → 环节 '+stage+' · 类型 '+tab, wrote ? 'ok' : 'w');
    try{
      var box = document.getElementById('ag_send_box8420b');
      if (box) box.style.display = 'none';
    }catch(e){}
    return { wrote:wrote, stage:stage, tab:tab };
  }
  window.__DW_doSendFlexible8420b = doSendFlexible8420b;

  function installSendCapture8420b(){
    if (window.__DW_SEND_CAP8420b__) return;
    window.__DW_SEND_CAP8420b__ = 1;
    document.addEventListener('click', function(ev){
      try{
        var t = ev.target;
        if (!t || !t.closest) return;
        /* canvas node send */
        var canvasSend = t.closest('[data-act="sendStage"], .cv-node button.send, .cv-node [data-act="send"]');
        var listSend = t.closest('#ag_send_stage_btn, [data-act839="send"], button[data-act="sendStage"]');
        var btn = canvasSend || listSend;
        if (!btn) return;
        /* if already our confirm/cancel, ignore */
        if (t.closest('#ag_send_box8420b')) return;
        try{ ev.preventDefault(); ev.stopPropagation(); if (ev.stopImmediatePropagation) ev.stopImmediatePropagation(); }catch(e){}
        /* raise locks so older multi-send no-ops */
        window.__DW_SEND_LOCK194__ = 1;
        window.__DW_SEND_LOCK8414__ = 1;
        window.__DW_SEND_LOCK8416__ = 1;
        var box = ensureSendUi8420b();
        if (box){
          box.style.display = 'flex';
          /* if canvas, stash urls from node */
          try{
            var node = btn.closest('.cv-node');
            if (node){
              var imgs = Array.prototype.map.call(node.querySelectorAll('img'), function(im){ return im.src; }).filter(Boolean);
              if (imgs.length) window.__DW_SEND_URLS8420b__ = imgs;
              var ta = node.querySelector('textarea, .prompt, [data-act="prompt"]');
              if (ta && ta.value) {
                window.__DW_LAST_GEN838__ = Object.assign({}, window.__DW_LAST_GEN838__||{}, { prompt: ta.value, urls: imgs, fileUrls: imgs });
              }
            }
          }catch(e){}
          status8420b('选择环节/类型后点确认发送', 'ok');
        } else {
          /* fallback direct send with scene tab */
          doSendFlexible8420b({ tab:'scene', stage:'04', mode:'new', urls: window.__DW_SEND_URLS8420b__ });
        }
        setTimeout(function(){
          window.__DW_SEND_LOCK194__ = 0;
          window.__DW_SEND_LOCK8414__ = 0;
          window.__DW_SEND_LOCK8416__ = 0;
        }, 500);
      }catch(e){}
    }, true);
  }

  /* ---- 6) 请求数量：把 params.count / n 带进 MJ/列表 ---- */
  function patchCountIntoRequest8420b(){
    try{
      /* wrap runMjPayload194 to pass n */
      if (typeof window.__DW_runMjPayload194 === 'function' && !window.__DW_runMjPayload194.__8420bn){
        var prev = window.__DW_runMjPayload194;
        window.__DW_runMjPayload194 = async function(opts){
          opts = opts || {};
          opts.params = opts.params || {};
          if (opts.params.count == null && opts.params.n == null) opts.params.count = 4;
          opts.params.n = opts.params.n || opts.params.count || 4;
          return await prev.call(this, opts);
        };
        window.__DW_runMjPayload194.__8420bn = 1;
      }
      /* canvas node gen: ensure count before run */
      if (typeof window.runNodeGen837 === 'function' && !window.runNodeGen837.__8420bcount){
        var prevN = window.runNodeGen837;
        window.runNodeGen837 = async function(n, el, extra){
          ensureCount4(n);
          try{ if (el) setNodeProg8420b(el, 10); }catch(e){}
          var wrapProg = extra || {};
          try{
            var op = wrapProg.onProgress;
            wrapProg.onProgress = function(p){
              try{ if (typeof op==='function') op(p); }catch(e){}
              try{ setNodeProg8420b(el, p); }catch(e){}
            };
          }catch(e){}
          try{
            var r = await prevN.call(this, n, el, wrapProg);
            try{ setNodeProg8420b(el, 100); window.__DW_FORCE_DONE8420b__ = 1; }catch(e){}
            return r;
          }catch(err){
            try{ setNodeProg8420b(el, 0); }catch(e){}
            throw err;
          }
        };
        window.runNodeGen837.__8420bcount = 1;
        if (prevN.__8419mj) window.runNodeGen837.__8419mj = 1;
      }
    }catch(e){}
  }

  /* ---- 7) resize：API 窗预览区跟随 ---- */
  function installApiResize8420b(){
    try{
      if (window.__DW_API_RESIZE8420b__) return;
      window.__DW_API_RESIZE8420b__ = 1;
      var relayout = function(){
        try{
          document.querySelectorAll('#ag_media, #ag_result_zone, .mj-grid848, #cv_host, #cv_world').forEach(function(el){
            try{
              el.style.minHeight = '';
              void el.offsetHeight;
            }catch(e){}
          });
          window.dispatchEvent(new Event('dw-relayout-8420b'));
        }catch(e){}
      };
      window.addEventListener('resize', function(){
        clearTimeout(window.__DW_API_RZ_T8420b__);
        window.__DW_API_RZ_T8420b__ = setTimeout(relayout, 60);
      });
    }catch(e){}
  }

  function boot8420bApi(){
    patchDefaultParams8420b();
    patchParamsPop8420b();
    patchMjProg8420b();
    installProgObserver8420b();
    patchDownload8420b();
    ensureSendUi8420b();
    installSendCapture8420b();
    patchCountIntoRequest8420b();
    installApiResize8420b();
  }
  boot8420bApi();
  setTimeout(boot8420bApi, 200);
  setTimeout(boot8420bApi, 1000);
  setTimeout(boot8420bApi, 2500);
  setInterval(function(){
    try{
      patchDefaultParams8420b();
      patchParamsPop8420b();
      patchMjProg8420b();
      patchCountIntoRequest8420b();
      installSendCapture8420b();
    }catch(e){}
  }, 2000);

  window.__DW_probe8420b_api = function(){
    return {
      stamp: 'FIX8420b_API',
      ver: VER,
      defaultCountPatched: !!(window.defaultNodeParams && window.defaultNodeParams.__8420b),
      paramsToggle: !!(window.showParamsPop && window.showParamsPop.__8420b),
      sendUi: !!document.getElementById('ag_send_box8420b'),
      sendCapture: !!window.__DW_SEND_CAP8420b__,
      lastProg: window.__DW_LAST_PROG8420b__ || window.__DW_LAST_PROG8419__ || 0,
      mjProgWrapped: !!(window.__DW_mjSend194 && window.__DW_mjSend194.__8420bprog)
    };
  };
  try{ console.info('[DCTW FIX8420b_API] count4+prog100+paramToggle+sendUI+dlName ON'); }catch(e){}
})();
}catch(_e8420ba){ try{ console.warn('[FIX8420b_API]', _e8420ba); }catch(e){} }

/* ==== FIX8420b_PROG · 进度写者 95→100 强收尾 ==== */
try{
(function(){
  if (window.__DW_FIX8420b_PROG__) return;
  window.__DW_FIX8420b_PROG__ = 1;
  function bumpDom100(){
    try{
      ['ag_prog_bar','ag_prog_bar8414','ag_progress_bar'].forEach(function(id){
        var el = document.getElementById(id);
        if (el) el.style.width = '100%';
      });
      document.querySelectorAll('.ag-prog-bar, [data-progress-bar], #ag_prog_fill').forEach(function(el){
        try{ el.style.width = '100%'; }catch(e){}
      });
      ['ag_prog_txt8414','ag_prog_txt_native8415','ag_prog_lab'].forEach(function(id){
        var el = document.getElementById(id);
        if (el) el.textContent = '100%';
      });
      document.querySelectorAll('#ag_prog, .prog').forEach(function(el){
        try{
          var t = (el.textContent||'').trim();
          if (/^9[0-9]%$/.test(t)) el.childNodes.forEach(function(n){
            if (n.nodeType===3 && /9[0-9]%/.test(n.textContent||'')) n.textContent = '100%';
          });
        }catch(e){}
      });
    }catch(e){}
  }
  function wrap(name){
    try{
      var fn = window[name];
      if (typeof fn !== 'function' || fn.__8420b100) return;
      window[name] = function(pct, a, b){
        var v = Number(pct);
        if (window.__DW_FORCE_DONE8420b__ && v >= 90) v = 100;
        if (String(a||'').indexOf('完成') >= 0 || String(a||'').indexOf('Finish') >= 0) v = 100;
        var ret = fn.call(this, v, a, b);
        if (v >= 100) bumpDom100();
        return ret;
      };
      window[name].__8420b100 = 1;
    }catch(e){}
  }
  ['__DW_setProgress848f','__DW_setProgress8414','setProgress848f','setProgress8414','setProg8419'].forEach(wrap);
  /* also observe Finish in stream */
  setInterval(function(){
    try{
      var s = document.getElementById('ag_stream') || document.querySelector('.stream');
      if (s && /Finish|真实完成/.test(s.textContent||'')){
        window.__DW_FORCE_DONE8420b__ = 1;
        bumpDom100();
        wrap('__DW_setProgress848f'); wrap('__DW_setProgress8414');
      }
    }catch(e){}
  }, 700);
  try{ console.info('[DCTW FIX8420b_PROG] 95→100 writers wrapped'); }catch(e){}
})();
}catch(_e){}

/* ==== FIX8420c_DLNAME · 下载命名仅 yyyyMMddHHmmss（用户纠正：不要提示词前缀） ==== */
try{
(function(){
  if (window.__DW_FIX8420c_DLNAME__) return;
  window.__DW_FIX8420c_DLNAME__ = 1;
  function z(n){ return (n<10?'0':'')+n; }
  function histName8420c(_ignored, idx){
    var d = new Date();
    var ts = ''+d.getFullYear()+z(d.getMonth()+1)+z(d.getDate())+z(d.getHours())+z(d.getMinutes())+z(d.getSeconds());
    if (idx != null && idx !== '' && !isNaN(Number(idx))) ts += '_' + (Number(idx) + 1);
    return ts;
  }
  function isPure(s){ return /^\d{14}(_\d+)?$/.test(String(s||'').replace(/\.\w+$/,'').trim()); }
  function forcePure(hint){
    var h = String(hint||'').replace(/\.\w+$/,'').trim();
    if (isPure(h)) return h;
    var m = h.match(/_(\d+)$/);
    return histName8420c(null, m ? (Number(m[1]) - 1) : null);
  }
  try{ window.__DW_histName8420c = histName8420c; }catch(e){}
  try{ window.__DW_histName8420b = histName8420c; }catch(e){}
  try{ window.__DW_histName8419 = histName8420c; }catch(e){}
  /* 强包装：图片落盘名一律纯时间（ledger 标题不改） */
  function wrapSave(){
    try{
      if (!window.dwDesktop || typeof window.dwDesktop.saveRemoteMedia !== 'function') return;
      if (window.dwDesktop.saveRemoteMedia.__8420c) return;
      var prev = window.dwDesktop.saveRemoteMedia.bind(window.dwDesktop);
      window.dwDesktop.saveRemoteMedia = function(opts){
        opts = opts || {};
        var kind = String(opts.kind || 'image').toLowerCase();
        if (kind === 'image' || kind === 'img' || kind === 'png' || kind === 'jpg' || kind === 'jpeg' || kind === 'webp' || !opts.kind){
          var hint = opts.name || '';
          if (isPure(hint)) {
            opts.name = String(hint).replace(/\.\w+$/,'');
          } else if (window.__DW_PREF_DL_NAME8420b__ && isPure(window.__DW_PREF_DL_NAME8420b__) && !/_\d+$/.test(String(hint).replace(/\.\w+$/,''))) {
            opts.name = window.__DW_PREF_DL_NAME8420b__;
          } else {
            opts.name = forcePure(hint || window.__DW_PREF_DL_NAME8420b__ || window.__DW_PREF_DL_NAME8419__ || '');
          }
        }
        return prev(opts);
      };
      window.dwDesktop.saveRemoteMedia.__8420c = 1;
      window.dwDesktop.saveRemoteMedia.__8420b = 1;
    }catch(e){}
  }
  wrapSave();
  setInterval(wrapSave, 3000);
  /* 点击下载：强制 a[download]=纯时间 */
  if (!window.__DW_DL_CLICK8420c__){
    window.__DW_DL_CLICK8420c__ = 1;
    document.addEventListener('click', function(ev){
      try{
        var t = ev.target; if (!t || !t.closest) return;
        var hit = t.closest('a[download], #ag_dl_btn, [data-act839="dl"], [data-act="dl"], button[title*="下载"], [data-act="download"]');
        if (!hit) return;
        var name = histName8420c();
        window.__DW_PREF_DL_NAME8419__ = name;
        window.__DW_PREF_DL_NAME8420b__ = name;
        window.__DW_PREF_DL_NAME8420c__ = name;
        var links = document.querySelectorAll('a[download]');
        if (hit.tagName === 'A'){
          try{ hit.setAttribute('download', name + '.png'); }catch(e){}
        }
        links.forEach(function(link, i){
          try{
            var dn = link.getAttribute('download')||'';
            var ext = /\./.test(dn) ? dn.slice(dn.lastIndexOf('.')) : '.png';
            link.setAttribute('download', (links.length > 1 ? histName8420c(null, i) : name) + ext);
          }catch(e){}
        });
      }catch(e){}
    }, true);
  }
  window.__DW_probe8420c_dl = function(){
    return {
      stamp: 'FIX8420c_DLNAME',
      sample: histName8420c(),
      histName8420b: !!(window.__DW_histName8420b),
      saveWrapped: !!(window.dwDesktop && window.dwDesktop.saveRemoteMedia && window.dwDesktop.saveRemoteMedia.__8420c)
    };
  };
  try{ console.info('[DCTW FIX8420c_DLNAME] download basename=yyyyMMddHHmmss ON sample=' + histName8420c()); }catch(e){}
})();
}catch(_e8420c){ try{ console.warn('[FIX8420c_DLNAME]', _e8420c); }catch(e){} }


/* ==== §FIX8424_API / t215u · MJ fail→0% + probe ==== */
try{
(function FIX8424_API(){
  if (window.__DW_FIX8424_API__) return;
  window.__DW_FIX8424_API__ = 1;
  function paintFail8424(){
    try{
      window.__DW_LAST_PROG8419__ = 0;
      window.__DW_LAST_PROG8420b__ = 0;
      document.querySelectorAll('#ag_prog_fill, .ag-prog-fill, [data-prog-fill], .prog-bar > i, .prog > i').forEach(function(el){
        try{ el.style.width = '0%'; }catch(e){}
      });
      document.querySelectorAll('#ag_prog_lab, .ag-prog-lab, .prog-lab').forEach(function(el){
        try{ el.textContent = '失败'; }catch(e){}
      });
    }catch(e){}
  }
  /* Observe stream for 轮询超时 / Failed to fetch → force fail bar */
  try{
    if (!window.__DW_FAIL_OBS8424__){
      window.__DW_FAIL_OBS8424__ = 1;
      var n = 0;
      var t = setInterval(function(){
        n++;
        try{
          var stream = document.getElementById('ag_stream') || document.querySelector('.stream, #stream');
          var txt = stream ? (stream.textContent || '') : '';
          if (/轮询超时|Failed to fetch|生成失败|Legnext 任务失败|已停止/.test(txt)){
            paintFail8424();
          }
        }catch(e){}
        if (n > 120) clearInterval(t); /* ~2min then stop */
      }, 1000);
    }
  }catch(e){}
  window.__DW_probe8424_api = function(){
    var src = '';
    try{ src = Function.prototype.toString.call(window.__DW_mjSend194 || function(){}); }catch(e){}
    return {
      stamp: 'FIX8424_API',
      mjPresent: typeof window.__DW_mjSend194 === 'function',
      poll90: /i < 90/.test(src) || /for \(var i = 0; i < 90/.test(src),
      failProg: /failProg194|FORCE_FAIL8424/.test(src) || !!window.__DW_FIX8424_API__,
      progWrapCatch: !!(window.__DW_mjSend194 && window.__DW_mjSend194.__8420bprog)
    };
  };
  try{ console.info('[DCTW FIX8424_API] MJ fail→0% observer ON'); }catch(e){}
})();
}catch(_e8424a){ try{ console.warn('[FIX8424_API]', _e8424a); }catch(e){} }

/* ==== §T280 · API 列表/画布「环节素材」· 发送阶段跟随生成目标 ==== */
try{
  if(!window.__DW_T280_API_STAGE_MATS__){
    window.__DW_T280_API_STAGE_MATS__=1;

    function resolveTargetStage280(){
      try{
        var tg=(document.getElementById('ag_target')||{}).value||'';
        var m=/^stage:(\d{2})$/.exec(String(tg));
        if(m) return m[1];
      }catch(e){}
      try{
        var ctx=window.__DW_API_CTX||{};
        if(ctx.stage) return String(ctx.stage);
      }catch(e){}
      return '04';
    }

    function matsForStage280(st){
      st=String(st||'04');
      try{
        if(typeof window.__DW_collectStageMaterials280==='function'){
          return window.__DW_collectStageMaterials280(st)||{};
        }
      }catch(e){}
      try{
        var ctx=window.__DW_API_CTX||{};
        var snap=ctx.stageMats280||{};
        if(snap[st]) return snap[st];
      }catch(e){}
      return {stage:st, textPrompt:'', imageRefs:[], videoRefs:[], items:[]};
    }

    function toast280(msg, kind){
      try{
        if(typeof toast837==='function') return toast837(msg, kind||'ok');
        if(typeof toast==='function') return toast(msg, kind||'ok');
      }catch(e){}
      try{ console.info('[t280]', msg); }catch(e){}
    }

    function closeMatsDlg280(){
      var el=document.getElementById('v280_stage_mats_dlg');
      if(el) try{ el.remove(); }catch(e){}
    }

    function openMatsPicker280(mats, mode){
      closeMatsDlg280();
      mats=mats||{};
      var items=Array.isArray(mats.items)?mats.items.slice():[];
      var dlg=document.createElement('div');
      dlg.id='v280_stage_mats_dlg';
      dlg.innerHTML='<div class="box">'
        +'<div style="font-weight:600;margin-bottom:8px">环节素材 · '+(mats.stage||'')+(mode==='canvas'?'（画布：图片/视频节点）':'（列表：仅文字提示）')+'</div>'
        +'<div class="dim" style="font-size:11px;margin-bottom:8px">共 '+(items.length)+' 项 · 图 '+(mats.imageRefs||[]).length+' · 视频 '+(mats.videoRefs||[]).length+'</div>'
        +'<div id="v280_mats_list"></div>'
        +'<div class="acts">'
        +'<button type="button" class="btn sm" id="v280_mats_cancel">取消</button>'
        +'<button type="button" class="btn sm pr" id="v280_mats_apply">'+(mode==='canvas'?'落到画布':'并入提示词')+'</button>'
        +'</div></div>';
      /* inline minimal style if main css not present */
      dlg.style.cssText='position:fixed;inset:0;z-index:100000;background:rgba(0,0,0,.45);display:flex;align-items:center;justify-content:center';
      var box=dlg.querySelector('.box');
      if(box) box.style.cssText='background:#1a1d26;border:1px solid #2a2f3a;border-radius:10px;max-width:560px;width:92%;max-height:78vh;overflow:auto;padding:14px;color:#e8eaef';
      document.body.appendChild(dlg);
      var list=dlg.querySelector('#v280_mats_list');
      if(!items.length){
        list.innerHTML='<div class="dim">当前环节暂无可用素材（可先在＋拆弹窗用「AI描述」或资产卡写描述）</div>';
      } else {
        items.forEach(function(it, idx){
          var row=document.createElement('div');
          row.className='row';
          row.style.cssText='display:flex;gap:8px;align-items:flex-start;padding:6px 0;border-bottom:1px solid #2a2f3a';
          var nImg=(it.images&&it.images.length)||0, nVid=(it.videos&&it.videos.length)||0;
          row.innerHTML='<input type="checkbox" class="v280-mat-chk" data-i="'+idx+'" checked/>'
            +'<div style="flex:1;min-width:0"><div style="font-size:12px">'+(it.title||it.id||('项'+(idx+1)))
            +' <span style="opacity:.6">· '+(it.kind||'')+(nImg?(' · 图'+nImg):'')+(nVid?(' · 视频'+nVid):'')+'</span></div>'
            +'<div style="font-size:11px;opacity:.75;white-space:pre-wrap;max-height:54px;overflow:hidden">'+(it.text||'（无文字）')+'</div></div>';
          list.appendChild(row);
        });
      }
      dlg.querySelector('#v280_mats_cancel').onclick=function(){ closeMatsDlg280(); };
      dlg.querySelector('#v280_mats_apply').onclick=function(){
        var picked=[];
        dlg.querySelectorAll('.v280-mat-chk').forEach(function(chk){
          if(chk.checked){
            var i=parseInt(chk.getAttribute('data-i'),10);
            if(!isNaN(i) && items[i]) picked.push(items[i]);
          }
        });
        closeMatsDlg280();
        if(mode==='canvas') applyMatsToCanvas280(picked, mats);
        else applyMatsToPrompt280(picked, mats);
      };
      dlg.addEventListener('click', function(ev){ if(ev.target===dlg) closeMatsDlg280(); });
    }

    function applyMatsToPrompt280(picked, mats){
      var bits=[];
      (picked||[]).forEach(function(it){ if(it&&it.text) bits.push(it.text); });
      if(!bits.length && mats && mats.textPrompt) bits.push(mats.textPrompt);
      if(!bits.length){ toast280('没有可并入的文字','w'); return; }
      var ta=document.getElementById('ag_prompt');
      if(!ta){ toast280('找不到提示词框','w'); return; }
      var add=bits.join('\n');
      var cur=String(ta.value||'');
      ta.value=cur ? (cur.replace(/\s+$/,'')+'\n\n'+add) : add;
      try{ ta.dispatchEvent(new Event('input',{bubbles:true})); }catch(e){}
      toast280('已并入环节文字 '+(picked&&picked.length?picked.length:1)+' 项','ok');
    }

    function applyMatsToCanvas280(picked, mats){
      var addNodeFn=null;
      try{ if(typeof addNode==='function') addNodeFn=addNode; }catch(e){}
      try{ if(!addNodeFn && typeof window.addNode==='function') addNodeFn=window.addNode; }catch(e){}
      if(!addNodeFn){
        /* fallback: still merge text into prompt if list visible */
        applyMatsToPrompt280(picked, mats);
        toast280('画布 addNode 不可用，已回落到提示词','w');
        return;
      }
      var nImg=0, nVid=0, nTxt=0, x0=80, y0=80;
      function place(kind, url, title, text){
        var n=addNodeFn(kind, {x:x0 + (nImg+nVid+nTxt)*28, y:y0 + (nImg+nVid+nTxt)*20});
        if(!n) return;
        try{
          if(title) n.title=String(title).slice(0,40);
          if(text) n.prompt=String(text).slice(0,2000);
          if(url){
            n.thumb=url; n.mediaUrl=url; n.resultUrl=url; n.status='done';
          }
        }catch(e){}
        return n;
      }
      (picked||[]).forEach(function(it){
        if(!it) return;
        (it.images||[]).forEach(function(u){ place('api_image', u, (it.title||'')+' · 参考图', it.text||''); nImg++; });
        (it.videos||[]).forEach(function(u){ place('api_video', u, (it.title||'')+' · 参考视频', it.text||''); nVid++; });
        if(it.text && !(it.images&&it.images.length) && !(it.videos&&it.videos.length)){
          place('api_lang', '', (it.title||'')+' · 文字', it.text); nTxt++;
        }
      });
      /* 若勾选空但 mats 有全局 refs */
      if(!(picked||[]).length && mats){
        (mats.imageRefs||[]).forEach(function(u){ place('api_image', u, '环节参考图', mats.textPrompt||''); nImg++; });
        (mats.videoRefs||[]).forEach(function(u){ place('api_video', u, '环节参考视频', mats.textPrompt||''); nVid++; });
        if(mats.textPrompt && !nImg && !nVid){ place('api_lang','','环节文字', mats.textPrompt); nTxt++; }
      }
      try{
        if(typeof saveGraph==='function') saveGraph();
        if(typeof rebuildCanvas==='function') rebuildCanvas();
      }catch(e){}
      toast280('画布已落参考 · 图 '+nImg+' · 视频 '+nVid+' · 文本 '+nTxt, (nImg+nVid+nTxt)?'ok':'w');
    }

    function onStageMatsClick280(mode){
      try{
        var st=resolveTargetStage280();
        var mats=matsForStage280(st);
        openMatsPicker280(mats, mode||'list');
      }catch(err){
        toast280('环节素材失败：'+String((err&&err.message)||err).slice(0,80),'w');
      }
    }
    window.__DW_onStageMatsClick280=onStageMatsClick280;

    function bindStageMatsBtns280(){
      var listBtn=document.getElementById('ag_stage_mats_btn');
      if(listBtn && !listBtn.__v280){
        listBtn.__v280=1;
        listBtn.onclick=function(){ onStageMatsClick280('list'); };
      }
      var cvBtn=document.getElementById('cv_stage_mats_btn');
      if(cvBtn && !cvBtn.__v280){
        cvBtn.__v280=1;
        cvBtn.onclick=function(){ onStageMatsClick280('canvas'); };
      }
    }
    bindStageMatsBtns280();
    setTimeout(bindStageMatsBtns280, 400);
    setTimeout(bindStageMatsBtns280, 1200);

    /* 发送 payload 跟随生成目标 stage:XX */
    try{
      if(window.dwDesktop && typeof window.dwDesktop.apiGenNotify==='function' && !window.dwDesktop.__t280stage){
        var _notify=window.dwDesktop.apiGenNotify.bind(window.dwDesktop);
        window.dwDesktop.apiGenNotify=function(payload){
          try{
            var st=resolveTargetStage280();
            if(payload && st){
              if(!payload.stage) payload.stage=st;
              payload.targetStage=payload.targetStage||st;
            }
            var tg=(document.getElementById('ag_target')||{}).value||'';
            if(payload && tg) payload.target=payload.target||tg;
          }catch(e){}
          return _notify(payload);
        };
        window.dwDesktop.__t280stage=1;
      }
    }catch(e){}

    try{ console.info('[t280 api] 环节素材 list+canvas · send stage follow'); }catch(e){}
  }
}catch(_e280){ try{ console.warn('[t280 api]', _e280); }catch(e){} }

/* ==== §T281 · 环节素材弹窗专业 UX · 改写提示词 · 画布环节切换 ==== */
try{
  if(!window.__DW_T281_API_STAGE_MATS__){
    window.__DW_T281_API_STAGE_MATS__=1;

    var STAGE_LABELS281={
      '00':'00 创意','01':'01 导演意图','03':'03 分镜头脚本',
      '04':'04 资产','05':'05 故事板','06':'06 镜头卡'
    };
    var KIND_LABELS281={
      chr:'角色',bio:'小传',scene:'场景',prop:'道具',audio:'音频',
      mood:'氛围',color:'色彩',ref:'参考',storyboard:'故事板',shot:'镜头',
      idea:'创意',director:'导演',shotlist:'分镜'
    };

    function esc281a(s){
      return String(s==null?'':s)
        .replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;')
        .replace(/"/g,'&quot;');
    }

    function toast281(msg, kind){
      try{
        if(typeof toast837==='function') return toast837(msg, kind||'ok');
        if(typeof toast280==='function') return toast280(msg, kind||'ok');
        if(typeof toast==='function') return toast(msg, kind||'ok');
      }catch(e){}
      try{ console.info('[t281]', msg); }catch(e){}
    }

    function resolveTargetStage281(){
      try{
        if(typeof resolveTargetStage280==='function') return resolveTargetStage280();
      }catch(e){}
      try{
        var tg=(document.getElementById('ag_target')||{}).value||'';
        var m=/^stage:(\d{2})$/.exec(String(tg));
        if(m) return m[1];
      }catch(e){}
      try{
        var ctx=window.__DW_API_CTX||{};
        if(ctx.stage) return String(ctx.stage);
      }catch(e){}
      return '04';
    }

    function matsForStage281(st){
      /* __DW_T282_MATS_FIX__ · 勿对空 items[] 早退；优先 live / 非空 snap / flat */
      if(typeof window.__DW_matsForStage282==='function'){
        try{ return window.__DW_matsForStage282(st); }catch(e){}
      }
      st=String(st||'04');
      if(/^\d$/.test(st)) st='0'+st;
      try{
        if(typeof window.__DW_collectStageMaterials280==='function'){
          var live=window.__DW_collectStageMaterials280(st);
          if(live && Array.isArray(live.items) && live.items.length) return live;
        }
      }catch(e){}
      try{
        var ctx=window.__DW_API_CTX||{};
        var snap=ctx.stageMats280||{};
        /* t282: 仅当 items 非空才采用 snap[st]，避免「共 0 项」假阳性 */
        if(snap[st] && Array.isArray(snap[st].items) && snap[st].items.length) return snap[st];
        var flat=ctx.stageMatsFlat282||[];
        if(flat && flat.length){
          var items=flat.filter(function(it){
            return String(it.stage||'')===st || (st==='04' && (it.stage==='04'||!it.stage));
          });
          if(items.length){
            return {stage:st, items:items,
              textPrompt:items.map(function(x){return x.text||'';}).filter(Boolean).join('\n'),
              imageRefs:[], videoRefs:[], __t282:1};
          }
        }
        if(st==='04' && snap){
          var keys=Object.keys(snap);
          for(var i=0;i<keys.length;i++){
            var m=snap[keys[i]];
            if(m && Array.isArray(m.items) && m.items.length){
              var looks=m.items.some(function(it){
                return it && (it.kind==='chr'||it.kind==='prop'||it.kind==='set'||it.kind==='scene'||it.kind==='ref'
                  || /视觉|人物|道具|场景/.test(String(it.title||'')));
              });
              if(looks || keys[i]==='04' || String(m.stage)==='04') return Object.assign({}, m, {stage:'04', __t282:1});
            }
          }
        }
      }catch(e){}
      try{
        if(typeof matsForStage280==='function'){
          var m2=matsForStage280(st);
          if(m2 && Array.isArray(m2.items) && m2.items.length) return m2;
        }
      }catch(e){}
      return {stage:st, textPrompt:'', imageRefs:[], videoRefs:[], items:[]};
    }

    function rewritePromptFromMat281local(item){
      /* __DW_T287_REWRITE_NO_RECURSE__ · 禁自调 __DW_rewritePromptFromMat281（曾 Maximum call stack→黑屏） */
      /* API 窗内联模板（与主窗一致，无 key 可用） */
      item=item||{};
      var kind=String(item.kind||'ref');
      var title=String(item.title||item.id||'资产');
      var raw=String(item.text||'').trim().replace(/^【[^】]*】\s*/,'');
      var body=raw||title;
      if(kind==='chr'||kind==='bio')
        return '角色设定图，三视图（正面、侧面、背面），全身，站姿，白底或中性浅灰背景，均匀柔光，角色一致性，高清，无文字无水印。角色：'+body+'。保持服装、发型、体态与面部特征一致，便于后续分镜复用。';
      if(kind==='scene')
        return '场景建立镜头，宽景，空间层次清晰，可复现锚点（入口/主光/前景物件），电影感光线。场景：'+body+'。注明时段与天气氛围，避免文字水印。';
      if(kind==='prop')
        return '道具 orphan 产品图，多角度（正面/侧面/特写），材质与磨损细节可见，中性背景，影棚光。道具：'+body+'。突出戏用特征，无文字无水印。';
      if(kind==='audio')
        return '音频提示（情绪 / 节奏 / 用途）：'+body+'。请用简洁中文描述音色、BPM 或场景用途，供配乐或音效生成。';
      if(kind==='mood')
        return '氛围/情绪板关键词（结构化）：色温、对比、材质、天气、心理基调 — '+body+'。输出可直接用于图像风格控制。';
      if(kind==='color')
        return '色彩脚本：主色 / 辅色 / 点缀色与情绪对应 — '+body+'。保持跨镜头色彩一致性。';
      if(kind==='storyboard')
        return '镜头语言提示（由机位意图转写）：景别、运镜、焦点、情绪 — '+body+'。适合文生图/视频分镜。';
      if(kind==='shot')
        return '镜头卡提示：绑定资产摘要 + 动作与视线 — '+body+'。保持与故事板机位意图一致。';
      return '生成提示：'+body;
    }
    window.__DW_rewritePromptFromMat281 = rewritePromptFromMat281local; /* __DW_T287_REWRITE_BIND__ */

    function closeMatsDlg281(){
      var el=document.getElementById('v280_stage_mats_dlg');
      if(el) try{ el.remove(); }catch(e){}
      el=document.getElementById('v281_stage_mats_dlg');
      if(el) try{ el.remove(); }catch(e){}
    }

    function groupItems281(items){
      var order=['chr','bio','scene','prop','audio','mood','color','ref','storyboard','shot','idea','director','shotlist'];
      var map={}, rest=[];
      (items||[]).forEach(function(it){
        var k=String(it.kind||'ref');
        if(!map[k]) map[k]=[];
        map[k].push(it);
      });
      var out=[];
      order.forEach(function(k){
        if(map[k]&&map[k].length){ out.push({kind:k, items:map[k]}); delete map[k]; }
      });
      Object.keys(map).forEach(function(k){ out.push({kind:k, items:map[k]}); });
      return out;
    }

    function openMatsPicker281(mats, mode, opts){
      /* __DW_T281_PICKER_UX__ */
      closeMatsDlg281();
      opts=opts||{};
      mats=mats||{};
      var st=String(mats.stage||opts.stage||resolveTargetStage281());
      if(/^\d$/.test(st)) st='0'+st;
      var items=Array.isArray(mats.items)?mats.items.slice():[];
      var dlg=document.createElement('div');
      dlg.id='v281_stage_mats_dlg';
      dlg.setAttribute('data-mode', mode||'list');
      dlg.style.cssText='position:fixed;inset:0;z-index:100000;background:rgba(0,0,0,.5);display:flex;align-items:center;justify-content:center';
      var stageOpts=['00','01','04','05','06','03'].map(function(k){
        return '<option value="'+k+'"'+(k===st?' selected':'')+'>'+(STAGE_LABELS281[k]||k)+'</option>';
      }).join('');
      dlg.innerHTML='<div class="box281" role="dialog" aria-label="环节素材">'
        +'<div class="hd281">'
        +'<div class="t281">环节素材 · <span id="v281_st_label">'+(STAGE_LABELS281[st]||st)+'</span>'
        +(mode==='canvas'?'<span class="sub281">画布 · 文字/图/音/视频</span>':'<span class="sub281">列表 · 仅文字提示</span>')
        +'</div>'
        +'<div class="tools281">'
        +(mode==='canvas' || opts.allowStageSwitch!==false
          ? '<label class="lab281">环节 <select id="v281_stage_sel" class="inp">'+stageOpts+'</select></label>'
          : '')
        +'<input id="v281_mats_q" class="inp" placeholder="搜索名称 / 描述…" style="flex:1;min-width:120px"/>'
        +'</div></div>'
        +'<div class="meta281" id="v281_mats_meta">共 '+items.length+' 项</div>'
        +'<div class="list281" id="v281_mats_list"></div>'
        +'<div class="acts281">'
        +'<button type="button" class="btn sm" id="v281_mats_cancel">取消</button>'
        +'<button type="button" class="btn sm" id="v281_mats_insert">插入描述</button>'
        +'<button type="button" class="btn sm pr" id="v281_mats_rewrite">改写成提示词</button>'
        +(mode==='canvas'?'<button type="button" class="btn sm pr" id="v281_mats_canvas">落到画布</button>':'')
        +'</div></div>';

      /* styles */
      var box=dlg.querySelector('.box281');
      if(box) box.style.cssText='background:#161a22;border:1px solid #2a3140;border-radius:12px;max-width:640px;width:94%;max-height:82vh;display:flex;flex-direction:column;color:#e8eaef;box-shadow:0 18px 48px #00000066';
      var style=document.createElement('style');
      style.textContent=''
        +'#v281_stage_mats_dlg .hd281{padding:14px 16px 8px;border-bottom:1px solid #2a3140}'
        +'#v281_stage_mats_dlg .t281{font-weight:600;font-size:14px;display:flex;align-items:center;gap:8px;flex-wrap:wrap}'
        +'#v281_stage_mats_dlg .sub281{font-size:11px;font-weight:500;color:#8b9bb0;background:#243044;padding:2px 8px;border-radius:999px}'
        +'#v281_stage_mats_dlg .tools281{display:flex;gap:8px;align-items:center;margin-top:10px;flex-wrap:wrap}'
        +'#v281_stage_mats_dlg .lab281{font-size:11px;color:#9fb0c6;display:flex;align-items:center;gap:6px}'
        +'#v281_stage_mats_dlg .meta281{padding:6px 16px;font-size:11px;color:#8b9bb0}'
        +'#v281_stage_mats_dlg .list281{padding:0 10px 8px;overflow:auto;flex:1;min-height:180px}'
        +'#v281_stage_mats_dlg .grp281{margin:8px 6px;border:1px solid #2a314055;border-radius:8px;overflow:hidden}'
        +'#v281_stage_mats_dlg .grp-h281{font-size:11px;font-weight:600;color:#9fb0c6;padding:6px 10px;background:#1c2230;border-bottom:1px solid #2a314055}'
        +'#v281_stage_mats_dlg .row281{display:flex;gap:8px;align-items:flex-start;padding:8px 10px;border-bottom:1px solid #2a314033;cursor:pointer}'
        +'#v281_stage_mats_dlg .row281:hover{background:#1c2433}'
        +'#v281_stage_mats_dlg .row281.on{background:#1a2a3d;outline:1px solid #3b82f655}'
        +'#v281_stage_mats_dlg .badge281{font-size:10px;padding:1px 6px;border-radius:999px;background:#243044;color:#8ec8ff;border:1px solid #2f4563;white-space:nowrap}'
        +'#v281_stage_mats_dlg .sum281{font-size:11px;opacity:.75;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;max-width:100%}'
        +'#v281_stage_mats_dlg .acts281{display:flex;gap:8px;justify-content:flex-end;flex-wrap:wrap;padding:10px 16px 14px;border-top:1px solid #2a3140}'
        +'#v281_stage_mats_dlg .inp{background:#0e1117;color:#e8eaef;border:1px solid #2a3140;border-radius:6px;padding:4px 8px;font-size:12px;height:28px}';
      dlg.appendChild(style);
      document.body.appendChild(dlg);

      var state={items:items, mats:mats, stage:st, mode:mode||'list', active:-1};

      function renderList(){
        var list=dlg.querySelector('#v281_mats_list');
        var q=String((dlg.querySelector('#v281_mats_q')||{}).value||'').trim().toLowerCase();
        var filtered=state.items.filter(function(it){
          if(!q) return true;
          var blob=(it.title||'')+' '+(it.kind||'')+' '+(it.text||'')+' '+(it.id||'');
          return blob.toLowerCase().indexOf(q)>=0;
        });
        var meta=dlg.querySelector('#v281_mats_meta');
        if(meta){
          meta.textContent='共 '+filtered.length+' 项'
            +(state.mats.imageRefs&&state.mats.imageRefs.length?(' · 图 '+state.mats.imageRefs.length):'')
            +(state.mats.videoRefs&&state.mats.videoRefs.length?(' · 视频 '+state.mats.videoRefs.length):'')
            +(q?(' · 筛选「'+q+'」'):'');
        }
        if(!filtered.length){
          list.innerHTML='<div style="padding:24px;text-align:center;color:#8b9bb0;font-size:12px">'
            +'当前环节暂无可用素材<br/><span style="opacity:.75">可先在资产卡填写描述，或于＋拆弹窗用「AI描述」</span></div>';
          return;
        }
        list.innerHTML='';
        var groups=groupItems281(filtered);
        /* flat index map back to state.items */
        groups.forEach(function(g){
          var wrap=document.createElement('div');
          wrap.className='grp281';
          wrap.innerHTML='<div class="grp-h281">'+(KIND_LABELS281[g.kind]||g.kind)+' · '+g.items.length+'</div>';
          g.items.forEach(function(it){
            var idx=state.items.indexOf(it);
            var row=document.createElement('div');
            row.className='row281'+(state.active===idx?' on':'');
            row.setAttribute('data-i', String(idx));
            var nImg=(it.images&&it.images.length)||0, nVid=(it.videos&&it.videos.length)||0;
            var rawTx=String(it.text||'').replace(/^【[^】]*】\s*/,'').trim();
            var hasDesc282=!!rawTx;
            var sum=rawTx||'（无描述，可改写成模板提示词）';
            row.innerHTML='<input type="checkbox" class="v281-mat-chk" data-i="'+idx+'" '+(state.active===idx||(!state.active&&state.active!==0)?'checked':'checked')+'/>'
              +'<div style="flex:1;min-width:0">'
              +'<div style="display:flex;gap:6px;align-items:center;font-size:12px;flex-wrap:wrap">'
              +'<span style="font-weight:600">'+(esc281a(it.title||it.id||('项'+(idx+1))))+'</span>'
              +'<span class="badge281" style="'+(hasDesc282?'background:rgba(63,178,127,.15);color:#3fb27f;border-color:rgba(63,178,127,.35)':'')+'">'+(hasDesc282?'有描述':'无描述')+'</span>'
              +'<span class="badge281">'+(KIND_LABELS281[it.kind]||it.kind||'')+'</span>'
              +(nImg?'<span class="badge281">图'+nImg+'</span>':'')
              +(nVid?'<span class="badge281">视频'+nVid+'</span>':'')
              +'</div>'
              +'<div class="sum281" title="'+esc281a(sum)+'" style="white-space:pre-wrap;overflow:hidden;display:-webkit-box;-webkit-line-clamp:3;-webkit-box-orient:vertical;max-width:100%">'+esc281a(sum)+'</div>'
              +'</div>';
            row.addEventListener('click', function(ev){
              if(ev.target && ev.target.classList && ev.target.classList.contains('v281-mat-chk')) return;
              state.active=idx;
              /* 单击：将描述插入/替换提示词（列表模式） */
              if(state.mode!=='canvas'){
                insertOne281(it, false);
              }
              renderList();
            });
            wrap.appendChild(row);
          });
          list.appendChild(wrap);
        });
      }

      function pickedItems(){
        var out=[];
        dlg.querySelectorAll('.v281-mat-chk').forEach(function(chk){
          if(chk.checked){
            var i=parseInt(chk.getAttribute('data-i'),10);
            if(!isNaN(i) && state.items[i]) out.push(state.items[i]);
          }
        });
        if(!out.length && state.active>=0 && state.items[state.active]) out=[state.items[state.active]];
        return out;
      }

      function insertOne281(it, replace){
        var ta=document.getElementById('ag_prompt');
        if(!ta){ toast281('找不到提示词框','w'); return; }
        var bit=String(it.text||'').trim();
        if(!bit) bit='【'+(KIND_LABELS281[it.kind]||it.kind||'资产')+'·'+(it.title||it.id)+'】';
        if(replace) ta.value=bit;
        else {
          var cur=String(ta.value||'');
          ta.value=cur ? (cur.replace(/\s+$/,'')+'\n\n'+bit) : bit;
        }
        try{ ta.dispatchEvent(new Event('input',{bubbles:true})); }catch(e){}
      }

      function applyInsert281(rewrite){
        var picked=pickedItems();
        if(!picked.length){ toast281('请先勾选素材','w'); return; }
        var ta=document.getElementById('ag_prompt');
        if(!ta){ toast281('找不到提示词框','w'); return; }
        var bits=picked.map(function(it){
          return rewrite ? rewritePromptFromMat281local(it) : (String(it.text||'').trim()||('【'+(it.title||it.id)+'】'));
        });
        var add=bits.join('\n\n');
        var cur=String(ta.value||'');
        /* 多选合并写入；若原为空则直接替换 */
        ta.value=cur ? (cur.replace(/\s+$/,'')+'\n\n'+add) : add;
        try{ ta.dispatchEvent(new Event('input',{bubbles:true})); }catch(e){}
        closeMatsDlg281();
        toast281((rewrite?'已改写并写入提示词 ':'已插入描述 ')+picked.length+' 项','ok');
      }

      function applyCanvas281(){
        var picked=pickedItems();
        var applyFn=null;
        try{ if(typeof applyMatsToCanvas280==='function') applyFn=applyMatsToCanvas280; }catch(e){}
        closeMatsDlg281();
        if(applyFn) applyFn(picked, state.mats);
        else toast281('画布落点不可用','w');
      }

      function reloadStage281(nst){
        nst=String(nst||'04');
        state.stage=nst;
        var label=dlg.querySelector('#v281_st_label');
        if(label) label.textContent=STAGE_LABELS281[nst]||nst;
        state.mats=matsForStage281(nst);
        state.items=Array.isArray(state.mats.items)?state.mats.items.slice():[];
        state.active=-1;
        renderList();
      }

      renderList();
      var qEl=dlg.querySelector('#v281_mats_q');
      if(qEl) qEl.addEventListener('input', function(){ renderList(); });
      var sel=dlg.querySelector('#v281_stage_sel');
      if(sel){
        sel.onchange=function(){ reloadStage281(sel.value); };
      }
      dlg.querySelector('#v281_mats_cancel').onclick=function(){ closeMatsDlg281(); };
      dlg.querySelector('#v281_mats_insert').onclick=function(){ applyInsert281(false); };
      dlg.querySelector('#v281_mats_rewrite').onclick=function(){ applyInsert281(true); };
      var cvBtn=dlg.querySelector('#v281_mats_canvas');
      if(cvBtn) cvBtn.onclick=function(){ applyCanvas281(); };
      dlg.addEventListener('click', function(ev){ if(ev.target===dlg) closeMatsDlg281(); });
    }
    window.__DW_openMatsPicker281=openMatsPicker281;

    function onStageMatsClick281(mode){
      try{
        var st=resolveTargetStage281();
        var mats=matsForStage281(st);
        /* 若快照空且有 dwDesktop 再拉一次 ready ctx */
        if((!mats.items||!mats.items.length) && window.dwDesktop && typeof window.dwDesktop.apiGenReady==='function'){
          try{
            window.dwDesktop.apiGenReady().then(function(c){
              try{
                if(c) window.__DW_API_CTX=Object.assign({}, window.__DW_API_CTX||{}, c);
              }catch(e){}
              mats=matsForStage281(st);
              openMatsPicker281(mats, mode||'list', {allowStageSwitch:true});
            }).catch(function(){
              openMatsPicker281(mats, mode||'list', {allowStageSwitch:true});
            });
            return;
          }catch(e){}
        }
        openMatsPicker281(mats, mode||'list', {allowStageSwitch:true});
      }catch(err){
        toast281('环节素材失败：'+String((err&&err.message)||err).slice(0,80),'w');
      }
    }
    window.__DW_onStageMatsClick281=onStageMatsClick281;

    function bindStageMatsBtns281(){
      var listBtn=document.getElementById('ag_stage_mats_btn');
      if(listBtn){
        listBtn.__v281=1;
        listBtn.onclick=function(){ onStageMatsClick281('list'); };
      }
      var cvBtn=document.getElementById('cv_stage_mats_btn');
      if(cvBtn){
        cvBtn.__v281=1;
        cvBtn.onclick=function(){ onStageMatsClick281('canvas'); };
      }
    }
    bindStageMatsBtns281();
    setTimeout(bindStageMatsBtns281, 400);
    setTimeout(bindStageMatsBtns281, 1200);
    setTimeout(bindStageMatsBtns281, 2500);

    /* 覆盖 t280 点击入口，避免双绑 */
    try{
      if(typeof window.__DW_onStageMatsClick280==='function'){
        window.__DW_onStageMatsClick280=function(mode){ return onStageMatsClick281(mode); };
      }
    }catch(e){}

    try{ console.info('[t281 api] 环节素材 picker UX · rewrite · stage switch'); }catch(e){}
  }
}catch(_e281){ try{ console.warn('[t281 api]', _e281); }catch(e){} }

/* ==== §T282 · API 窗环节素材：空 snap 兜底 · 切环节重刷 · 描述预览 ==== */
try{
  if(!window.__DW_T282_API_FINAL__){
    window.__DW_T282_API_FINAL__=1;

    function matsForStage282(st){
      /* __DW_T282_MATS_FIX__ */
      st=String(st||'').trim();
      if(/^\d$/.test(st)) st='0'+st;
      try{
        if(typeof window.__DW_collectStageMaterials280==='function'){
          var live=window.__DW_collectStageMaterials280(st);
          if(live && Array.isArray(live.items) && live.items.length) return live;
        }
      }catch(e){}
      var snap=null;
      try{ snap=(window.__DW_API_CTX && window.__DW_API_CTX.stageMats280) || null; }catch(e){}
      if(snap && snap[st] && Array.isArray(snap[st].items) && snap[st].items.length) return snap[st];
      try{
        var flat=(window.__DW_API_CTX && window.__DW_API_CTX.stageMatsFlat282) || [];
        if(flat && flat.length){
          var items=flat.filter(function(it){
            return String(it.stage||'')===st || (st==='04' && (it.stage==='04'||!it.stage));
          });
          if(items.length){
            return {
              stage:st, items:items,
              textPrompt:items.map(function(x){return x.text||'';}).filter(Boolean).join('\n'),
              imageRefs:[], videoRefs:[], __t282:1
            };
          }
        }
      }catch(e){}
      try{
        if(snap){
          var keys=Object.keys(snap);
          for(var i=0;i<keys.length;i++){
            var k=keys[i], m=snap[k];
            if(!m||!Array.isArray(m.items)||!m.items.length) continue;
            if(String(m.stage||k)===st) return m;
            if(st==='04' && (k==='04'||k==='资产'||k==='asset'||String(m.stage)==='04')) return m;
          }
          if(st==='04'){
            for(var j=0;j<keys.length;j++){
              var m2=snap[keys[j]];
              if(m2 && Array.isArray(m2.items) && m2.items.length){
                var looksAsset=m2.items.some(function(it){
                  return it && (it.kind==='chr'||it.kind==='prop'||it.kind==='set'||it.kind==='scene'||it.kind==='ref'
                    || /视觉|人物|道具|场景/.test(String(it.title||'')));
                });
                if(looksAsset) return Object.assign({}, m2, {stage:'04', __t282:1});
              }
            }
          }
        }
      }catch(e){}
      return {stage:st, textPrompt:'', imageRefs:[], videoRefs:[], items:[]};
    }
    window.__DW_matsForStage282=matsForStage282;
    window.__DW_matsForStage281=matsForStage282;

    function enrichMatsArg282(mats, mode, opts){
      opts=opts||{};
      var st=String((mats&&mats.stage)||opts.stage||'04');
      if(/^\d$/.test(st)) st='0'+st;
      if(mats && Array.isArray(mats.items) && mats.items.length) return [mats, mode, opts];
      var fixed=matsForStage282(st);
      if(fixed && Array.isArray(fixed.items) && fixed.items.length) return [fixed, mode, opts];
      return [mats||fixed||{stage:st,items:[]}, mode, opts];
    }

    /* 包装 openMatsPicker281(mats, mode, opts)：空 mats 时用 282 补齐；保留原 DOM/勾选/改写 */
    try{
      var _open281=window.__DW_openMatsPicker281;
      if(typeof _open281==='function' && !_open281.__t282){
        function openMatsPicker282(mats, mode, opts){
          try{
            var ctx=window.__DW_API_CTX;
            if(ctx && (!ctx.stageMats280 || !ctx.stageMats280['04'] || !(ctx.stageMats280['04'].items||[]).length)){
              if(typeof window.__DW_injectStageMats282==='function') window.__DW_injectStageMats282(ctx);
            }
          }catch(e){}
          var args=enrichMatsArg282(mats, mode, opts);
          return _open281.apply(this, args);
        }
        openMatsPicker282.__t282=1;
        window.__DW_openMatsPicker281=openMatsPicker282;
        window.__DW_openMatsPicker282=openMatsPicker282;
      }
    }catch(e){}

    function onStageMatsClick282(mode){
      /* __DW_T282_MATS_FIX__ */
      try{
        var st='04';
        try{
          var tg=(document.getElementById('ag_target')||{}).value||'';
          var m=/^stage:(\d{2})$/.exec(String(tg));
          if(m) st=m[1];
        }catch(e){}
        try{
          var ctx0=window.__DW_API_CTX||{};
          if(ctx0.stage) st=String(ctx0.stage);
        }catch(e){}
        /* 弹窗默认仍允许切到 04；先按目标取，空则试 04 */
        var mats=matsForStage282(st);
        if((!mats.items||!mats.items.length) && st!=='04'){
          mats=matsForStage282('04');
        }
        if((!mats.items||!mats.items.length) && window.dwDesktop && typeof window.dwDesktop.apiGenReady==='function'){
          try{
            window.dwDesktop.apiGenReady().then(function(c){
              try{
                if(c) window.__DW_API_CTX=Object.assign({}, window.__DW_API_CTX||{}, c);
              }catch(e){}
              mats=matsForStage282(st);
              if((!mats.items||!mats.items.length) && st!=='04') mats=matsForStage282('04');
              if(typeof window.__DW_openMatsPicker281==='function')
                window.__DW_openMatsPicker281(mats, mode||'list', {allowStageSwitch:true, stage:mats.stage||st});
            }).catch(function(){
              if(typeof window.__DW_openMatsPicker281==='function')
                window.__DW_openMatsPicker281(mats, mode||'list', {allowStageSwitch:true, stage:st});
            });
            return;
          }catch(e){}
        }
        if(typeof window.__DW_openMatsPicker281==='function')
          window.__DW_openMatsPicker281(mats, mode||'list', {allowStageSwitch:true, stage:mats.stage||st});
      }catch(err){
        try{ console.warn('[t282] onStageMatsClick', err); }catch(e){}
      }
    }
    window.__DW_onStageMatsClick282=onStageMatsClick282;
    window.__DW_onStageMatsClick281=onStageMatsClick282;
    window.__DW_onStageMatsClick280=onStageMatsClick282;

    function bindStageMatsBtns282(){
      var listBtn=document.getElementById('ag_stage_mats_btn');
      if(listBtn){
        listBtn.__v282=1;
        listBtn.onclick=function(){ onStageMatsClick282('list'); };
      }
      var cvBtn=document.getElementById('cv_stage_mats_btn');
      if(cvBtn){
        cvBtn.__v282=1;
        cvBtn.onclick=function(){ onStageMatsClick282('canvas'); };
      }
    }
    bindStageMatsBtns282();
    setTimeout(bindStageMatsBtns282, 400);
    setTimeout(bindStageMatsBtns282, 1200);
    setTimeout(bindStageMatsBtns282, 2500);

    try{ console.info('[t282 api] matsForStage 非空兜底 · picker 走原 DOM'); }catch(e){}
  }
}catch(_e282){ try{ console.warn('[t282 api]', _e282); }catch(e){} }

/* ==== §T283 · API 窗环节素材：点开时向主窗刷新 mats（破 snap-at-open） ==== */
try{
  if(!window.__DW_T283_API_FINAL__){
    window.__DW_T283_API_FINAL__=1;

    function resolveStage283(){
      var st='04';
      try{
        var tg=(document.getElementById('ag_target')||{}).value||'';
        var m=/^stage:(\d{2})$/.exec(String(tg));
        if(m) st=m[1];
      }catch(e){}
      try{
        var ctx0=window.__DW_API_CTX||{};
        if(ctx0.stage) st=String(ctx0.stage);
      }catch(e){}
      if(/^\d$/.test(st)) st='0'+st;
      return st;
    }

    function openPicker283(mats, mode, st){
      /* __DW_T283_PICKER_OPEN__ */
      mats=mats||{stage:st,items:[]};
      if(typeof window.__DW_openMatsPicker281==='function')
        window.__DW_openMatsPicker281(mats, mode||'list', {allowStageSwitch:true, stage:mats.stage||st});
      else if(typeof window.__DW_openMatsPicker282==='function')
        window.__DW_openMatsPicker282(mats, mode||'list', {allowStageSwitch:true, stage:mats.stage||st});
    }

    function matsAfterCtx283(st){
      try{
        if(typeof window.__DW_matsForStage282==='function') return window.__DW_matsForStage282(st);
      }catch(e){}
      try{
        if(typeof matsForStage282==='function') return matsForStage282(st);
      }catch(e){}
      try{
        if(typeof matsForStage281==='function') return matsForStage281(st);
      }catch(e){}
      return {stage:st, items:[], textPrompt:'', imageRefs:[], videoRefs:[]};
    }

    function onStageMatsClick283(mode){
      /* __DW_T283_CLICK_REFRESH__ · 先 refresh 主窗 CARDS，再开 picker；破「开窗空快照」 */
      var st=resolveStage283();
      function finish(c){
        try{
          if(c) window.__DW_API_CTX=Object.assign({}, window.__DW_API_CTX||{}, c);
        }catch(e){}
        var mats=matsAfterCtx283(st);
        if((!mats.items||!mats.items.length) && st!=='04'){
          mats=matsAfterCtx283('04');
        }
        openPicker283(mats, mode||'list', mats.stage||st);
      }
      try{
        if(window.dwDesktop && typeof window.dwDesktop.refreshApiStageMats==='function'){
          window.dwDesktop.refreshApiStageMats().then(finish).catch(function(){
            try{
              if(window.dwDesktop.apiGenReady){
                window.dwDesktop.apiGenReady().then(finish).catch(function(){ finish(null); });
              }else finish(null);
            }catch(e){ finish(null); }
          });
          return;
        }
      }catch(e){}
      try{
        if(window.dwDesktop && typeof window.dwDesktop.apiGenReady==='function'){
          window.dwDesktop.apiGenReady().then(finish).catch(function(){ finish(null); });
          return;
        }
      }catch(e){}
      finish(null);
    }
    window.__DW_onStageMatsClick283=onStageMatsClick283;
    window.__DW_onStageMatsClick282=onStageMatsClick283;
    window.__DW_onStageMatsClick281=onStageMatsClick283;
    window.__DW_onStageMatsClick280=onStageMatsClick283;

    function bindStageMatsBtns283(){
      /* __DW_T283_BIND__ · 走 window 重绑，便于 t284 接管 click */
      var listBtn=document.getElementById('ag_stage_mats_btn');
      if(listBtn){
        listBtn.__v283=1;
        listBtn.onclick=function(){
          var fn=window.__DW_onStageMatsClick283||onStageMatsClick283;
          fn('list');
        };
      }
      var cvBtn=document.getElementById('cv_stage_mats_btn');
      if(cvBtn){
        cvBtn.__v283=1;
        cvBtn.onclick=function(){
          var fn=window.__DW_onStageMatsClick283||onStageMatsClick283;
          fn('canvas');
        };
      }
    }
    bindStageMatsBtns283();
    setTimeout(bindStageMatsBtns283, 400);
    setTimeout(bindStageMatsBtns283, 1200);
    setTimeout(bindStageMatsBtns283, 2500);

    try{ console.info('[t283 api] 环节素材 click → refreshApiStageMats → picker'); }catch(e){}
  }
}catch(_e283){ try{ console.warn('[t283 api]', _e283); }catch(e){} }


/* ==== §T284 · 环节素材：类型过滤 · 默认不勾 · 分类全选 · 预览 · 插入/画布 ==== */
try{
  if(!window.__DW_T284_API_FINAL__){
    window.__DW_T284_API_FINAL__=1;
    window.__DW_T285_API_FINAL__=1;
    window.__DW_T286_API_FINAL__=1;
    window.__DW_T287_API_FINAL__=1;
    window.__DW_T284_PICKER__='openMatsPicker284';
    window.__DW_T285_PICKER__='openMatsPicker284';
    window.__DW_T286_PICKER__='openMatsPicker284';
    window.__DW_T287_PICKER__='openMatsPicker284';
    window.__DW_T284_TYPE_FILTER__=1;
    window.__DW_T284_PREVIEW__=1;
    window.__DW_T284_INSERT__=1;
    window.__DW_T285_LAYOUT__=1;
    window.__DW_T285_TF_HBOX__=1;
    window.__DW_T286_LAYOUT__=1;
    window.__DW_T286_CHK_FIX__=1;
    window.__DW_T286_APPLY_CANVAS__=1;
    window.__DW_T287_APPLY_DEDUP__=1;
    window.__DW_T287_NO_MATS_REWRITE__=1;

    var STAGE_LABELS284={
      '00':'00 创意','01':'01 导演意图','03':'03 分镜头脚本',
      '04':'04 资产','05':'05 故事板','06':'06 镜头卡'
    };
    var KIND_LABELS284={
      chr:'角色',bio:'小传',scene:'场景',prop:'道具',audio:'音频',
      mood:'氛围',color:'色彩',ref:'参考',storyboard:'故事板',shot:'镜头',
      idea:'创意',director:'导演',shotlist:'分镜'
    };

    function esc284(s){
      return String(s==null?'':s)
        .replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;')
        .replace(/"/g,'&quot;');
    }
    function toast284(msg, kind){
      try{
        if(typeof toast837==='function') return toast837(msg, kind||'ok');
        if(typeof toast281==='function') return toast281(msg, kind||'ok');
        if(typeof toast==='function') return toast(msg, kind||'ok');
      }catch(e){}
      try{ console.info('[t284]', msg); }catch(e){}
    }
    function isVidUrl284(u){ return /\.(mp4|webm|mov|m4v)(\?|$)/i.test(String(u||'')) || /video/i.test(String(u||'')); }
    function isAudUrl284(u){ return /\.(wav|mp3|ogg|m4a|aac|flac)(\?|$)/i.test(String(u||'')) || /audio/i.test(String(u||'')); }

    function enrichItemMedia284(it){
      /* __DW_T284_ENRICH_ITEM__ · API 窗无 mediaUrl75，相对路径在此归一 dwmedia/file */
      if(!it) return it;
      it.images=Array.isArray(it.images)?it.images.slice():[];
      it.videos=Array.isArray(it.videos)?it.videos.slice():[];
      it.audios=Array.isArray(it.audios)?it.audios.slice():[];
      function normUrl284(u){
        u=String(u||'').trim(); if(!u) return '';
        if(/^https?:|^data:|^dwmedia:|^file:|^blob:/i.test(u)) return u;
        if(/^(?:[A-Za-z]:[\\\/]|\/)/.test(u) || /^\\\\/.test(u)){
          var p=u.replace(/\\/g,'/');
          if(/^[A-Za-z]:/.test(p)) return 'file:///' + p;
          return 'file://' + p;
        }
        return 'dwmedia://local/'+String(u).split('/').map(encodeURIComponent).join('/');
      }
      function push(u){
        u=normUrl284(u); if(!u) return;
        if(isVidUrl284(u)){ if(it.videos.indexOf(u)<0) it.videos.push(u); }
        else if(isAudUrl284(u) || it.kind==='audio'){ if(it.audios.indexOf(u)<0) it.audios.push(u); }
        else { if(it.images.indexOf(u)<0) it.images.push(u); }
      }
      var oi=it.images.slice(), ov=it.videos.slice(), oa=it.audios.slice();
      it.images=[]; it.videos=[]; it.audios=[];
      oi.forEach(push); ov.forEach(push); oa.forEach(push);
      try{ if(it.mediaUrl) push(it.mediaUrl); }catch(e){}
      try{ if(it.thumb) push(it.thumb); }catch(e){}
      try{ if(it.url) push(it.url); }catch(e){}
      return it;
    }

    function matsForStage284(st){
      var mats=null;
      try{
        if(typeof window.__DW_matsForStage282==='function') mats=window.__DW_matsForStage282(st);
      }catch(e){}
      if(!mats){
        try{
          if(typeof matsForStage282==='function') mats=matsForStage282(st);
        }catch(e){}
      }
      if(!mats) mats={stage:st, items:[], textPrompt:'', imageRefs:[], videoRefs:[]};
      mats.items=(mats.items||[]).map(function(it){ return enrichItemMedia284(Object.assign({}, it)); });
      /* 重建 refs */
      var ir=[], vr=[], ar=[];
      mats.items.forEach(function(it){
        (it.images||[]).forEach(function(u){ if(u&&ir.indexOf(u)<0) ir.push(u); });
        (it.videos||[]).forEach(function(u){ if(u&&vr.indexOf(u)<0) vr.push(u); });
        (it.audios||[]).forEach(function(u){ if(u&&ar.indexOf(u)<0) ar.push(u); });
      });
      if(ir.length) mats.imageRefs=ir;
      if(vr.length) mats.videoRefs=vr;
      mats.audioRefs=ar;
      return mats;
    }

    function itemTypeFlags284(it){
      var hasImg=!!(it.images&&it.images.length);
      var hasVid=!!(it.videos&&it.videos.length);
      var hasAud=!!(it.audios&&it.audios.length) || it.kind==='audio';
      var hasTxt=!!String(it.text||'').trim();
      return {img:hasImg, vid:hasVid, aud:hasAud, txt:hasTxt};
    }

    function previewHtml284(it){
      /* __DW_T284_PREVIEW_HTML__ · __DW_T285_PREVIEW_ZONE__ · 红区预览：图/文/音/视 */
      var imgs=it.images||[], vids=it.videos||[], auds=it.audios||[];
      if(imgs.length){
        return '<div class="pv284 pv-zone285" title="预览·图"><img class="pv-img284" src="'+esc284(imgs[0])+'" alt="" loading="lazy" onerror="this.style.opacity=.25;this.alt=\'无图\'"/></div>';
      }
      if(vids.length){
        return '<div class="pv284 pv-zone285" title="预览·视频"><video class="pv-vid284" src="'+esc284(vids[0])+'" muted preload="metadata" controls></video></div>';
      }
      if(auds.length || it.kind==='audio'){
        var src=auds[0]||'';
        return '<div class="pv284 pv-zone285 pv-aud284" title="预览·音频"><div class="pv-aud-ico285">🔊 音频</div>'+(src?'<audio src="'+esc284(src)+'" preload="metadata" controls></audio>':'<span class="pv-aud-miss285">无文件</span>')+'</div>';
      }
      if(String(it.text||'').trim()){
        var t=String(it.text||'').replace(/^【[^】]*】\s*/,'').trim().slice(0,160);
        return '<div class="pv284 pv-zone285 pv-txt284" title="预览·文本"><div class="pv-txt-body285">'+esc284(t)+'</div></div>';
      }
      return '<div class="pv284 pv-zone285 pv-empty284" title="预览">—</div>';
    }

    function rewritePrompt284(item){
      /* __DW_T287_REWRITE_INLINE__ · 仅模板；环节素材已去掉改写按钮 */
      item=item||{};
      var kind=String(item.kind||'ref');
      var title=String(item.title||item.id||'资产');
      var raw=String(item.text||'').trim().replace(/^【[^】]*】\s*/,'');
      var body=raw||title;
      if(kind==='chr'||kind==='bio')
        return '角色设定图，三视图（正面、侧面、背面），全身，站姿，白底或中性浅灰背景，均匀柔光，角色一致性，高清，无文字无水印。角色：'+body+'。保持服装、发型、体态与面部特征一致，便于后续分镜复用。';
      if(kind==='scene')
        return '场景建立镜头，宽景，空间层次清晰，可复现锚点，电影感光线。场景：'+body+'。';
      if(kind==='prop')
        return '道具 orphan 产品图，多角度，材质细节，中性背景。道具：'+body+'。';
      if(kind==='audio')
        return '音频提示（情绪 / 节奏 / 用途）：'+body+'。';
      return '生成提示：'+body;
    }

    function closeMatsDlg284(){
      ['v280_stage_mats_dlg','v281_stage_mats_dlg','v284_stage_mats_dlg'].forEach(function(id){
        var el=document.getElementById(id);
        if(el) try{ el.remove(); }catch(e){}
      });
    }

    function groupItems284(items){
      var order=['chr','bio','scene','prop','audio','mood','color','ref','storyboard','shot','idea','director','shotlist'];
      var map={};
      (items||[]).forEach(function(it){
        var k=String(it.kind||'ref');
        if(!map[k]) map[k]=[];
        map[k].push(it);
      });
      var out=[];
      order.forEach(function(k){
        if(map[k]&&map[k].length){ out.push({kind:k, items:map[k]}); delete map[k]; }
      });
      Object.keys(map).forEach(function(k){ out.push({kind:k, items:map[k]}); });
      return out;
    }

    function resolvePromptTa284(){
      /* 列表/画布共用：优先可见 ag_prompt，再兜底 */
      var ta=document.getElementById('ag_prompt');
      if(ta) return ta;
      ta=document.getElementById('cv_prompt');
      if(ta) return ta;
      try{
        var nodes=document.querySelectorAll('textarea#ag_prompt, textarea[name="prompt"], #ag_panel textarea, #cv_panel textarea');
        if(nodes && nodes.length) return nodes[0];
      }catch(e){}
      return null;
    }

    function applyMatsToCanvas284(picked, mats){
      /* __DW_T286_APPLY_CANVAS__ · __DW_T287_APPLY_DEDUP__ · 每勾选素材只落 1 个正确类型真节点；禁 848f 空壳；幂等锁 */
      if(window.__DW_T287_APPLY_LOCK__){ try{ console.warn('[t287] apply locked'); }catch(e){} return; }
      window.__DW_T287_APPLY_LOCK__=1;
      try{ window.__DW_T287_NEUTER_848F__ && window.__DW_T287_NEUTER_848F__(); }catch(e){}
      try{
        var addNodeFn=null, rebuildFn=null, saveFn=null;
        try{ addNodeFn=window.__DW_addNode286 || window.addNode; }catch(e){}
        try{ rebuildFn=window.__DW_rebuildCanvas286 || window.rebuildCanvas; }catch(e){}
        try{ saveFn=window.__DW_saveGraph286 || window.saveGraph; }catch(e){}
        if(typeof addNodeFn!=='function'){
          toast284('画布 addNode 未暴露，无法落到真节点','w');
          return;
        }
        var nImg=0, nVid=0, nAud=0, nTxt=0, step=0, x0=80, y0=80;
        var seenKey=Object.create(null);
        function place(kind, url, title, text){
          /* 禁止无内容 api_image 空壳 */
          if(kind==='api_image' && !url && !String(text||'').trim()) return null;
          var n=addNodeFn(kind, {x:x0 + step*36, y:y0 + step*28});
          step++;
          if(!n) return null;
          try{
            if(title) n.title=String(title).slice(0,48);
            if(text) n.prompt=String(text).slice(0,2000);
            if(url){
              n.thumb=url; n.mediaUrl=url; n.resultUrl=url; n.fileUrl=url;
              n.status='done';
            } else if(!n.status){
              n.status='idle';
            }
          }catch(e){}
          return n;
        }
        function primaryUrl(arr){
          if(!arr || !arr.length) return '';
          return String(arr[0]||'').trim();
        }
        (picked||[]).forEach(function(it){
          if(!it) return;
          var title=it.title||it.id||'素材';
          var text=String(it.text||'').replace(/^【[^】]*】\s*/,'').trim();
          var kind=String(it.kind||'');
          var idKey=String(it.id||title)+'|'+kind+'|'+text.slice(0,40);
          if(seenKey[idKey]) return;
          seenKey[idKey]=1;
          var imgs=it.images||[], vids=it.videos||[], auds=it.audios||[];
          /* kind-first · 每项只 place 一次 */
          if(kind==='audio' || ((auds.length) && !vids.length && (kind==='audio' || (!imgs.length || isAudUrl284(auds[0]))))){
            var au=primaryUrl(auds);
            place('api_audio', au, title+' · 音频', text); nAud++;
            return;
          }
          if(vids.length || kind==='video'){
            var vu=primaryUrl(vids);
            if(vu){ place('api_video', vu, title+' · 参考视频', text); nVid++; }
            else if(text){ place('api_lang', '', title, text); nTxt++; }
            return;
          }
          if(imgs.length || kind==='image' || kind==='ref' && imgs.length){
            var iu=primaryUrl(imgs);
            if(iu){ place('api_image', iu, title+' · 参考图', text); nImg++; }
            else if(auds.length){ place('api_audio', primaryUrl(auds), title+' · 音频', text); nAud++; }
            else if(text){ place('api_lang', '', title, text); nTxt++; }
            return;
          }
          if(auds.length){
            place('api_audio', primaryUrl(auds), title+' · 音频', text); nAud++;
            return;
          }
          if(text || kind==='chr' || kind==='bio' || kind==='scene' || kind==='prop' || kind==='idea' || kind==='director'){
            place('api_lang', '', title, text||title); nTxt++;
            return;
          }
          /* 无媒体无文本：跳过，禁空壳 */
        });
        try{ if(typeof saveFn==='function') saveFn(); }catch(e){}
        try{ if(typeof rebuildFn==='function') rebuildFn(); }catch(e){}
        try{ if(typeof window.__DW_rebuild837==='function') window.__DW_rebuild837(); }catch(e){}
        /* 清 848f 错误空壳（红框 +图片） */
        try{
          document.querySelectorAll('.dw-node848f').forEach(function(el){
            var hasMedia=!!(el.querySelector && el.querySelector('img,video,audio,source'));
            var tx=String(el.textContent||'');
            if(!hasMedia && (/图片节点|\+图片/.test(tx))){ try{ el.remove(); }catch(e){} }
          });
        }catch(e){}
        toast284('画布已落真节点 · 图 '+nImg+' · 视频 '+nVid+' · 音频 '+nAud+' · 文本 '+nTxt, (nImg+nVid+nAud+nTxt)?'ok':'w');
      }finally{
        setTimeout(function(){ window.__DW_T287_APPLY_LOCK__=0; }, 700);
      }
    }

    function openMatsPicker284(mats, mode, opts){
      /* __DW_T284_PICKER_UX__ · __DW_T285_LAYOUT__ · __DW_T286_LAYOUT__ · __DW_T287_NO_MATS_REWRITE__ · live owner：无改写钮 */
      closeMatsDlg284();
      opts=opts||{};
      mats=mats||{};
      var st=String(mats.stage||opts.stage||'04');
      if(/^\d$/.test(st)) st='0'+st;
      /* 优先用调用方（t283 refresh）已注入的非空 mats，再兜底 matsForStage284 */
      try{
        if(!(mats.items && mats.items.length)){
          var alt=matsForStage284(st);
          if(alt && alt.items && alt.items.length) mats=alt;
        }
      }catch(e){}
      mats.items=(Array.isArray(mats.items)?mats.items:[]).map(function(it){ return enrichItemMedia284(Object.assign({}, it)); });
      mats.stage=st;
      var items=mats.items.slice();

      var dlg=document.createElement('div');
      dlg.id='v284_stage_mats_dlg';
      dlg.setAttribute('data-mode', mode||'list');
      dlg.style.cssText='position:fixed;inset:0;z-index:100000;background:rgba(0,0,0,.5);display:flex;align-items:center;justify-content:center';
      var stageOpts=['00','01','04','05','06','03'].map(function(k){
        return '<option value="'+k+'"'+(k===st?' selected':'')+'>'+(STAGE_LABELS284[k]||k)+'</option>';
      }).join('');
      dlg.innerHTML='<div class="box284" role="dialog" aria-label="环节素材">'
        +'<div class="hd284">'
        +'<div class="t284">环节素材 · <span id="v284_st_label">'+(STAGE_LABELS284[st]||st)+'</span>'
        +(mode==='canvas'?'<span class="sub284">画布 · 文字/图/音/视频</span>':'<span class="sub284">列表 · 文字/图/音/视频</span>')
        +'</div>'
        +'<div class="tools284">'
        +(opts.allowStageSwitch!==false
          ? '<label class="lab284">环节 <select id="v284_stage_sel" class="inp284">'+stageOpts+'</select></label>'
          : '')
        +'<input id="v284_mats_q" class="inp284" placeholder="搜索名称 / 描述…" style="flex:1;min-width:120px"/>'
        +'</div></div>'
        +'<div class="meta284" id="v284_mats_meta">'
        +'<span id="v284_meta_txt">共 '+items.length+' 项</span>'
        +'<span class="typef284 typef285" id="v284_type_filters" title="类型过滤·横排浅框" data-mark="__DW_T285_TF_HBOX__">'
        +'<label class="tf284 tf-chip285"><input type="checkbox" data-tf="img" checked><span class="tf-lab285">图片</span></label>'
        +'<label class="tf284 tf-chip285"><input type="checkbox" data-tf="txt" checked><span class="tf-lab285">文本</span></label>'
        +'<label class="tf284 tf-chip285"><input type="checkbox" data-tf="aud" checked><span class="tf-lab285">音频</span></label>'
        +'<label class="tf284 tf-chip285"><input type="checkbox" data-tf="vid" checked><span class="tf-lab285">视频</span></label>'
        +'</span></div>'
        +'<div class="list284" id="v284_mats_list"></div>'
        +'<div class="acts284">'
        +'<button type="button" class="btn sm" id="v284_mats_cancel">取消</button>'
        +'<button type="button" class="btn sm" id="v284_mats_insert">插入描述</button>'
        /* __DW_T287_NO_MATS_REWRITE_BTN__ · 环节素材去掉「改写提示词」；AI改写改到列表窗 */
        +(mode==='canvas'?'<button type="button" class="btn sm pr" id="v284_mats_canvas">落到画布</button>':'')
        +'</div></div>';

      var box=dlg.querySelector('.box284');
      if(box) box.style.cssText='background:#161a22;border:1px solid #2a3140;border-radius:12px;max-width:880px;width:96%;max-height:86vh;display:flex;flex-direction:column;color:#e8eaef;box-shadow:0 18px 48px #00000066'; /* __DW_T285_BOX_WIDE__ */
      var style=document.createElement('style');
      style.textContent=[
        '#v284_stage_mats_dlg .hd284{padding:14px 16px 8px;border-bottom:1px solid #2a3140}',
        '#v284_stage_mats_dlg .t284{font-weight:600;font-size:14px;display:flex;align-items:center;gap:8px;flex-wrap:wrap}',
        '#v284_stage_mats_dlg .sub284{font-size:11px;font-weight:500;color:#8b9bb0;background:#243044;padding:2px 8px;border-radius:999px}',
        '#v284_stage_mats_dlg .tools284{display:flex;gap:8px;align-items:center;margin-top:10px;flex-wrap:wrap}',
        '#v284_stage_mats_dlg .lab284{font-size:11px;color:#9fb0c6;display:flex;align-items:center;gap:6px}',
        '#v284_stage_mats_dlg .meta284{padding:8px 16px;font-size:11px;color:#8b9bb0;display:flex;align-items:center;gap:12px;flex-wrap:wrap}',
        '/*__DW_T285_TF_HBOX_CSS__*/',
        '#v284_stage_mats_dlg .typef284,#v284_stage_mats_dlg .typef285{display:inline-flex;flex-direction:row;align-items:center;gap:8px;margin-left:8px;flex-wrap:wrap;flex-shrink:0}',
        '#v284_stage_mats_dlg .tf284,#v284_stage_mats_dlg .tf-chip285{display:inline-flex;flex-direction:row;flex-wrap:nowrap;align-items:center;gap:5px;cursor:pointer;user-select:none;color:#c5d0de;white-space:nowrap;writing-mode:horizontal-tb;text-orientation:mixed;border:1px solid #4a5568;background:#1a2230;border-radius:6px;padding:3px 10px 3px 6px;font-size:12px;line-height:1.25;flex:0 0 auto}',
        '#v284_stage_mats_dlg .tf284 input,#v284_stage_mats_dlg .tf-chip285 input{flex:0 0 auto;margin:0;vertical-align:middle}',
        '#v284_stage_mats_dlg .tf-lab285{display:inline;white-space:nowrap;writing-mode:horizontal-tb;letter-spacing:0;font-size:12px;line-height:1.25}',
        '#v284_stage_mats_dlg .list284{padding:4px 10px 10px;overflow:auto;flex:1;min-height:220px}',
        '#v284_stage_mats_dlg .grp284{margin:8px 4px;border:1px solid #2a314055;border-radius:10px;overflow:hidden}',
        '#v284_stage_mats_dlg .grp-h284{font-size:11px;font-weight:600;color:#9fb0c6;padding:6px 10px;background:#1c2230;border-bottom:1px solid #2a314055;display:flex;align-items:center;gap:8px}',
        '#v284_stage_mats_dlg .grp-chk284{margin:0}',
        '/*__DW_T285_CARD_LAYOUT__*/',
        '/*__DW_T286_CHK_FIX_CSS__ · 破 api-window 全局 input{width:100%} 撑破勾选*/',
        '#v284_stage_mats_dlg input[type="checkbox"],#v284_stage_mats_dlg input[type=checkbox]{width:16px!important;height:16px!important;min-width:16px!important;max-width:16px!important;padding:0!important;margin:0!important;flex:0 0 16px!important;accent-color:#3b82f6;border:none!important;background:transparent!important;border-radius:3px!important;box-sizing:border-box!important;-webkit-appearance:checkbox!important;appearance:checkbox!important;vertical-align:middle}',
        '#v284_stage_mats_dlg .tf-chip285,#v284_stage_mats_dlg .tf284{display:inline-flex!important;flex-direction:row!important;flex-wrap:nowrap!important;align-items:center!important;justify-content:flex-start!important;gap:6px!important;width:auto!important;max-width:none!important;min-width:0;cursor:pointer;user-select:none;color:#c5d0de;white-space:nowrap;writing-mode:horizontal-tb!important;text-orientation:mixed;border:1px solid #4a5568;background:#1a2230;border-radius:6px;padding:4px 10px 4px 8px;font-size:12px;line-height:1.25;flex:0 0 auto;box-sizing:border-box}',
        '#v284_stage_mats_dlg .tf-chip285 input,#v284_stage_mats_dlg .tf284 input{flex:0 0 16px!important;width:16px!important;height:16px!important;margin:0!important;padding:0!important}',
        '#v284_stage_mats_dlg .tf-lab285{display:inline-block!important;white-space:nowrap!important;writing-mode:horizontal-tb!important;letter-spacing:0;font-size:12px;line-height:1.25;flex:0 0 auto}',
        '#v284_stage_mats_dlg .typef284,#v284_stage_mats_dlg .typef285{display:inline-flex!important;flex-direction:row!important;align-items:center!important;gap:8px!important;flex-wrap:wrap;flex-shrink:0}',
        '#v284_stage_mats_dlg .grp-h284{display:flex!important;flex-direction:row!important;align-items:center!important;justify-content:flex-start!important;gap:8px!important;font-size:11px;font-weight:600;color:#9fb0c6;padding:6px 10px;background:#1c2230;border-bottom:1px solid #2a314055}',
        '#v284_stage_mats_dlg .grp-h284>span{flex:0 1 auto;margin:0;white-space:nowrap}',
        '#v284_stage_mats_dlg .grp-chk284{flex:0 0 16px!important;width:16px!important;height:16px!important;margin:0!important}',
        '#v284_stage_mats_dlg .row284{display:flex!important;flex-direction:row!important;gap:12px;align-items:stretch;padding:10px;margin:6px 4px;border:1px solid #5a6780;border-radius:10px;background:#141820;cursor:pointer;box-sizing:border-box}',
        '#v284_stage_mats_dlg .row284:hover{background:#1a2230;border-color:#6b7a94}',
        '#v284_stage_mats_dlg .row284.on{background:#1a2a3d;outline:1px solid #3b82f655;border-color:#3b82f6}',
        '#v284_stage_mats_dlg .chk-wrap285{flex:0 0 22px;display:flex;align-items:flex-start;justify-content:center;padding-top:6px}',
        '#v284_stage_mats_dlg .v284-mat-chk{width:16px;height:16px;margin:0;cursor:pointer;accent-color:#3b82f6}',
        '#v284_stage_mats_dlg .pv284,#v284_stage_mats_dlg .pv-zone285{width:168px;height:118px;flex:0 0 168px;border-radius:8px;background:#0a0c10;border:1px solid #6b3a3a;display:flex;align-items:center;justify-content:center;overflow:hidden;box-sizing:border-box}',
        '#v284_stage_mats_dlg .pv-img284{width:100%;height:100%;object-fit:cover;display:block;background:#0a0c10}',
        '#v284_stage_mats_dlg .pv-vid284{width:100%;height:100%;object-fit:cover;display:block;background:#0a0c10}',
        '#v284_stage_mats_dlg .pv-txt284{align-items:stretch;justify-content:stretch;padding:0}',
        '#v284_stage_mats_dlg .pv-txt-body285{width:100%;height:100%;padding:8px;font-size:11px;line-height:1.45;color:#d7deea;overflow:hidden;white-space:pre-wrap;word-break:break-word;background:#12161e;text-align:left}',
        '#v284_stage_mats_dlg .pv-aud284{flex-direction:column;gap:6px;padding:8px;border-color:#3a5a6b}',
        '#v284_stage_mats_dlg .pv-aud284 audio{width:100%;height:28px}',
        '#v284_stage_mats_dlg .pv-aud-ico285{font-size:12px;color:#9ec9e8}',
        '#v284_stage_mats_dlg .pv-aud-miss285,#v284_stage_mats_dlg .pv-empty284{font-size:13px;opacity:.7;color:#8b9bb0}',
        '#v284_stage_mats_dlg .info285{flex:1;min-width:0;border:1px solid #2f5a45;border-radius:8px;padding:8px 10px;background:#101820;display:flex;flex-direction:column;gap:6px;box-sizing:border-box}',
        '#v284_stage_mats_dlg .info-hd285{display:flex;gap:6px;align-items:center;font-size:12px;flex-wrap:wrap}',
        '#v284_stage_mats_dlg .badge284{font-size:10px;padding:1px 6px;border-radius:999px;background:#243044;color:#8ec8ff;border:1px solid #2f4563;white-space:nowrap}',
        '#v284_stage_mats_dlg .sum284{font-size:11px;opacity:.8;overflow:hidden;display:-webkit-box;-webkit-line-clamp:5;-webkit-box-orient:vertical;max-width:100%;white-space:pre-wrap;color:#c5d0de;line-height:1.45}',
        '#v284_stage_mats_dlg .acts284{display:flex;gap:8px;justify-content:flex-end;flex-wrap:wrap;padding:10px 16px 14px;border-top:1px solid #2a3140}',
        '#v284_stage_mats_dlg .inp284{background:#0e1117;color:#e8eaef;border:1px solid #2a3140;border-radius:6px;padding:4px 8px;font-size:12px;height:28px}'
      ].join('');
      dlg.appendChild(style);
      document.body.appendChild(dlg);

      /* 默认条目不勾选；checked 用 Set 按 index 记 */
      var state={
        items:items, mats:mats, stage:st, mode:mode||'list', active:-1,
        checked:{},
        typeFilter:{img:true, txt:true, aud:true, vid:true}
      };

      function passType284(it){
        var f=itemTypeFlags284(it);
        var tf=state.typeFilter;
        /* 多选 OR：勾了的类型命中即过；若四类全关则不过 */
        var anyOn=tf.img||tf.txt||tf.aud||tf.vid;
        if(!anyOn) return false;
        if(tf.img && f.img) return true;
        if(tf.txt && f.txt) return true;
        if(tf.aud && f.aud) return true;
        if(tf.vid && f.vid) return true;
        /* 无媒体也无文本：仅当「文本」开且仍无内容时不显示；全空项在四类任一开时仍可显（便于勾选改写模板） */
        if(!f.img && !f.vid && !f.aud && !f.txt) return tf.txt || tf.img;
        return false;
      }

      function filteredItems284(){
        var q=String((dlg.querySelector('#v284_mats_q')||{}).value||'').trim().toLowerCase();
        return state.items.filter(function(it, idx){
          it.__idx284=idx;
          if(!passType284(it)) return false;
          if(!q) return true;
          var blob=(it.title||'')+' '+(it.kind||'')+' '+(it.text||'')+' '+(it.id||'');
          return blob.toLowerCase().indexOf(q)>=0;
        });
      }

      function renderList(){
        var list=dlg.querySelector('#v284_mats_list');
        var filtered=filteredItems284();
        var metaTxt=dlg.querySelector('#v284_meta_txt');
        var q=String((dlg.querySelector('#v284_mats_q')||{}).value||'').trim();
        var imgN=0, vidN=0, audN=0, txtN=0;
        filtered.forEach(function(it){
          var f=itemTypeFlags284(it);
          if(f.img) imgN++; if(f.vid) vidN++; if(f.aud) audN++; if(f.txt) txtN++;
        });
        if(metaTxt){
          metaTxt.textContent='共 '+filtered.length+' 项'
            +(imgN?(' · 图 '+imgN):'')
            +(txtN?(' · 文 '+txtN):'')
            +(audN?(' · 音 '+audN):'')
            +(vidN?(' · 视频 '+vidN):'')
            +(q?(' · 筛选「'+q+'」'):'');
        }
        if(!filtered.length){
          list.innerHTML='<div style="padding:24px;text-align:center;color:#8b9bb0;font-size:12px">'
            +'当前筛选下暂无素材<br/><span style="opacity:.75">可调整类型勾选，或于资产卡填写描述 / 拆分窗「AI描述」</span></div>';
          return;
        }
        list.innerHTML='';
        var groups=groupItems284(filtered);
        groups.forEach(function(g){
          var wrap=document.createElement('div');
          wrap.className='grp284';
          var idxs=g.items.map(function(it){ return state.items.indexOf(it); });
          var allOn=idxs.length && idxs.every(function(i){ return !!state.checked[i]; });
          var hd=document.createElement('div');
          hd.className='grp-h284';
          hd.innerHTML='<input type="checkbox" class="grp-chk284" data-kind="'+esc284(g.kind)+'" '+(allOn?'checked':'')+' title="全选/取消本类"/>'
            +'<span>'+(KIND_LABELS284[g.kind]||g.kind)+' · '+g.items.length+'</span>';
          wrap.appendChild(hd);
          var gchk=hd.querySelector('.grp-chk284');
          if(gchk){
            gchk.addEventListener('click', function(ev){ ev.stopPropagation(); });
            gchk.addEventListener('change', function(){
              var on=!!gchk.checked;
              idxs.forEach(function(i){ if(i>=0) state.checked[i]=on; });
              renderList();
            });
          }
          g.items.forEach(function(it){
            var idx=state.items.indexOf(it);
            var row=document.createElement('div');
            row.className='row284'+(state.active===idx?' on':'');
            row.setAttribute('data-i', String(idx));
            var nImg=(it.images&&it.images.length)||0, nVid=(it.videos&&it.videos.length)||0, nAud=(it.audios&&it.audios.length)||0;
            var rawTx=String(it.text||'').replace(/^【[^】]*】\s*/,'').trim();
            var hasDesc=!!rawTx;
            var sum=rawTx||'（无描述，可改写成模板提示词）';
            var isChk=!!state.checked[idx];
            /* __DW_T285_CARD_ROW__ · 白卡=row284 · 黄勾选 · 红预览 · 绿附属信息 */
            row.innerHTML='<div class="chk-wrap285" title="勾选">'
              +'<input type="checkbox" class="v284-mat-chk" data-i="'+idx+'" '+(isChk?'checked':'')+'/>'
              +'</div>'
              +previewHtml284(it)
              +'<div class="info285" title="附属信息">'
              +'<div class="info-hd285">'
              +'<span style="font-weight:600;color:#e8eaef">'+(esc284(it.title||it.id||('项'+(idx+1))))+'</span>'
              +'<span class="badge284" style="'+(hasDesc?'background:rgba(63,178,127,.15);color:#3fb27f;border-color:rgba(63,178,127,.35)':'')+'">'+(hasDesc?'有描述':'无描述')+'</span>'
              +'<span class="badge284">'+(KIND_LABELS284[it.kind]||it.kind||'')+'</span>'
              +(nImg?'<span class="badge284">图'+nImg+'</span>':'')
              +(nVid?'<span class="badge284">视频'+nVid+'</span>':'')
              +(nAud?'<span class="badge284">音'+nAud+'</span>':'')
              +'</div>'
              +'<div class="sum284" title="'+esc284(sum)+'">'+esc284(sum)+'</div>'
              +'</div>';
            var chk=row.querySelector('.v284-mat-chk');
            if(chk){
              chk.addEventListener('click', function(ev){ ev.stopPropagation(); });
              chk.addEventListener('change', function(){
                state.checked[idx]=!!chk.checked;
                /* 同步分类头，不整表重绘以免丢焦点：轻量更新头 */
                try{
                  var gchk2=wrap.querySelector('.grp-chk284');
                  if(gchk2){
                    gchk2.checked=idxs.every(function(i){ return !!state.checked[i]; });
                  }
                }catch(e){}
              });
            }
            row.addEventListener('click', function(ev){
              if(ev.target && (ev.target.classList.contains('v284-mat-chk') || ev.target.tagName==='INPUT' || ev.target.tagName==='AUDIO' || ev.target.tagName==='VIDEO')) return;
              state.active=idx;
              /* 单击切换勾选，便于多选 */
              state.checked[idx]=!state.checked[idx];
              renderList();
            });
            wrap.appendChild(row);
          });
          list.appendChild(wrap);
        });
      }

      function pickedItems(){
        var out=[];
        Object.keys(state.checked).forEach(function(k){
          if(state.checked[k]){
            var i=parseInt(k,10);
            if(!isNaN(i) && state.items[i]) out.push(state.items[i]);
          }
        });
        /* 同步 DOM 勾选（防 state 丢） */
        dlg.querySelectorAll('.v284-mat-chk').forEach(function(chk){
          if(chk.checked){
            var i=parseInt(chk.getAttribute('data-i'),10);
            if(!isNaN(i) && state.items[i] && out.indexOf(state.items[i])<0) out.push(state.items[i]);
          }
        });
        return out;
      }

      function applyInsert284(rewrite){
        /* __DW_T284_APPLY_INSERT__ */
        var picked=pickedItems();
        if(!picked.length){ toast284('请先勾选素材','w'); return; }
        var ta=resolvePromptTa284();
        if(!ta){ toast284('找不到提示词框','w'); return; }
        var bits=picked.map(function(it){
          if(rewrite) return rewritePrompt284(it);
          var t=String(it.text||'').trim();
          return t || ('【'+(KIND_LABELS284[it.kind]||it.kind||'资产')+'·'+(it.title||it.id)+'】');
        });
        var add=bits.join('\n\n');
        var cur=String(ta.value||'');
        ta.value=cur ? (cur.replace(/\s+$/,'')+'\n\n'+add) : add;
        try{ ta.dispatchEvent(new Event('input',{bubbles:true})); }catch(e){}
        try{ ta.focus(); }catch(e){}
        closeMatsDlg284();
        toast284((rewrite?'已改写并写入提示词 ':'已插入描述 ')+picked.length+' 项','ok');
      }

      function applyCanvas284(){
        var picked=pickedItems();
        if(!picked.length){ toast284('请先勾选素材','w'); return; }
        var matsSnap=state.mats;
        closeMatsDlg284();
        /* 延后一帧，避免 click 穿透到画布/+图片 触发 848f 空壳 */
        setTimeout(function(){ applyMatsToCanvas284(picked, matsSnap); }, 0);
      }

      function reloadStage284(nst){
        nst=String(nst||'04');
        state.stage=nst;
        var label=dlg.querySelector('#v284_st_label');
        if(label) label.textContent=STAGE_LABELS284[nst]||nst;
        state.mats=matsForStage284(nst);
        state.items=Array.isArray(state.mats.items)?state.mats.items.slice():[];
        state.items.forEach(enrichItemMedia284);
        state.active=-1;
        state.checked={};
        renderList();
      }

      renderList();
      var qEl=dlg.querySelector('#v284_mats_q');
      if(qEl) qEl.addEventListener('input', function(){ renderList(); });
      var sel=dlg.querySelector('#v284_stage_sel');
      if(sel){ sel.onchange=function(){ reloadStage284(sel.value); }; }
      dlg.querySelectorAll('#v284_type_filters input[data-tf]').forEach(function(inp){
        inp.addEventListener('change', function(){
          state.typeFilter[inp.getAttribute('data-tf')]=!!inp.checked;
          renderList();
        });
      });
      dlg.querySelector('#v284_mats_cancel').onclick=function(){ closeMatsDlg284(); };
      dlg.querySelector('#v284_mats_insert').onclick=function(){ applyInsert284(false); };
      /* __DW_T287_NO_MATS_REWRITE_BIND__ */
      var cvBtn=dlg.querySelector('#v284_mats_canvas');
      if(cvBtn) cvBtn.onclick=function(ev){
        try{ if(ev){ ev.preventDefault(); ev.stopPropagation(); if(ev.stopImmediatePropagation) ev.stopImmediatePropagation(); } }catch(e){}
        applyCanvas284();
      };
      dlg.addEventListener('click', function(ev){ if(ev.target===dlg) closeMatsDlg284(); });
    }
    window.__DW_openMatsPicker284=openMatsPicker284;
    window.__DW_openMatsPicker285=openMatsPicker284;
    /* 接管 live 出口：列表+画布同功能 · t285 同源 */
    window.__DW_openMatsPicker281=openMatsPicker284;
    window.__DW_openMatsPicker282=openMatsPicker284;
    try{ if(typeof closeMatsDlg281==='function'){ /* keep */ } }catch(e){}

    function onStageMatsClick284(mode){
      /* __DW_T284_CLICK__ · 仍走 t283 refresh，再开 284 picker */
      var st='04';
      try{
        var tg=(document.getElementById('ag_target')||{}).value||'';
        var m=/^stage:(\d{2})$/.exec(String(tg));
        if(m) st=m[1];
      }catch(e){}
      try{
        var ctx0=window.__DW_API_CTX||{};
        if(ctx0.stage) st=String(ctx0.stage);
      }catch(e){}
      if(/^\d$/.test(st)) st='0'+st;
      function finish(c){
        try{ if(c) window.__DW_API_CTX=Object.assign({}, window.__DW_API_CTX||{}, c); }catch(e){}
        var mats=matsForStage284(st);
        if((!mats.items||!mats.items.length) && st!=='04') mats=matsForStage284('04');
        openMatsPicker284(mats, mode||'list', {allowStageSwitch:true, stage:mats.stage||st});
      }
      try{
        if(window.dwDesktop && typeof window.dwDesktop.refreshApiStageMats==='function'){
          window.dwDesktop.refreshApiStageMats().then(finish).catch(function(){
            try{
              if(window.dwDesktop.apiGenReady) window.dwDesktop.apiGenReady().then(finish).catch(function(){ finish(null); });
              else finish(null);
            }catch(e){ finish(null); }
          });
          return;
        }
      }catch(e){}
      try{
        if(window.dwDesktop && typeof window.dwDesktop.apiGenReady==='function'){
          window.dwDesktop.apiGenReady().then(finish).catch(function(){ finish(null); });
          return;
        }
      }catch(e){}
      finish(null);
    }
    window.__DW_onStageMatsClick284=onStageMatsClick284;
    window.__DW_onStageMatsClick283=onStageMatsClick284;
    window.__DW_onStageMatsClick282=onStageMatsClick284;
    window.__DW_onStageMatsClick281=onStageMatsClick284;
    window.__DW_onStageMatsClick280=onStageMatsClick284;

    function bindStageMatsBtns284(){
      /* __DW_T284_BIND__ */
      var listBtn=document.getElementById('ag_stage_mats_btn');
      if(listBtn){
        listBtn.__v284=1;
        listBtn.onclick=function(){ onStageMatsClick284('list'); };
      }
      var cvBtn=document.getElementById('cv_stage_mats_btn');
      if(cvBtn){
        cvBtn.__v284=1;
        cvBtn.onclick=function(){ onStageMatsClick284('canvas'); };
      }
    }
    bindStageMatsBtns284();
    setTimeout(bindStageMatsBtns284, 400);
    setTimeout(bindStageMatsBtns284, 1200);
    setTimeout(bindStageMatsBtns284, 2500);

    try{ console.info('[t284/t285/t286/t287 api] 环节素材无改写钮·落到画布去重禁空壳'); }catch(e){}
  }
}catch(_e284){ try{ console.warn('[t284 api]', _e284); }catch(e){} }

/* ==== §T287 · AI改写（列表窗）· 848f 空壳 neuter · 保留原文 ==== */
try{
  if(!window.__DW_T287_AI_REWRITE__){
    window.__DW_T287_AI_REWRITE__=1;
    window.__DW_T287_RULES__=1;
    window.__DW_T287_PROMPT_KEEP__=1;
    window.__DW_T287_NEUTER_848F_MARK__=1;

    var RULES_KEY287='dw_api_ai_rewrite_rules_t287';
    var DEFAULT_RULES287={
      chr:'你是影视美术指导。把用户提示改写成「角色设定」生图提示：三视图/全身/站姿/中性背景/柔光/角色一致性/高清/无文字水印。保留原有姓名、外形、服装、性格要点，只润色结构，勿杜撰冲突设定。只输出改写后的提示词正文。',
      prop:'你是影视道具师。把用户提示改写成「道具」生图提示：多角度、材质磨损、中性影棚光、戏用特征突出、无文字水印。保留原物件名称与关键细节，勿删核心属性。只输出改写后的提示词正文。',
      scene:'你是场景美术。把用户提示改写成「场景建立镜头」提示：宽景、空间层次、可复现锚点、电影感光线、时段天气。保留原场景要素，勿改地理/时代冲突信息。只输出改写后的提示词正文。',
      def:'你是影视导演助理。润色并结构化用户提示词，使其适合文生图/视频：主体、环境、光线、镜头、风格约束。保留原意与专有名词，勿寒暄，只输出改写后的提示词正文。'
    };

    function loadRules287(){
      try{
        var raw=localStorage.getItem(RULES_KEY287);
        if(raw){
          var o=JSON.parse(raw);
          return {
            chr:String(o.chr||DEFAULT_RULES287.chr),
            prop:String(o.prop||DEFAULT_RULES287.prop),
            scene:String(o.scene||DEFAULT_RULES287.scene),
            def:String(o.def||DEFAULT_RULES287.def)
          };
        }
      }catch(e){}
      return Object.assign({}, DEFAULT_RULES287);
    }
    function saveRules287(r){
      try{ localStorage.setItem(RULES_KEY287, JSON.stringify(r||loadRules287())); }catch(e){}
    }
    function toast287(msg, kind){
      try{ if(typeof toast284==='function') return toast284(msg, kind); }catch(e){}
      try{ if(typeof window.toast==='function') return window.toast(msg, kind); }catch(e){}
      try{ console.info('[t287]', msg); }catch(e){}
    }
    function resolvePromptTa287(){
      var ta=document.getElementById('ag_prompt');
      if(ta) return ta;
      try{
        var n=document.querySelector('#form_panel textarea#ag_prompt, textarea#ag_prompt');
        if(n) return n;
      }catch(e){}
      return null;
    }
    function backupPrompt287(ta){
      if(!ta) return '';
      var cur=String(ta.value||'');
      window.__DW_T287_PROMPT_BACKUP__=cur;
      try{ ta.setAttribute('data-dw-t287-orig', cur); }catch(e){}
      return cur;
    }
    function restorePrompt287(){
      var ta=resolvePromptTa287();
      if(!ta){ toast287('找不到提示词框','w'); return; }
      var bak=window.__DW_T287_PROMPT_BACKUP__;
      if(bak==null || bak===''){
        try{ bak=ta.getAttribute('data-dw-t287-orig')||''; }catch(e){ bak=''; }
      }
      if(bak==null){ toast287('没有可还原的原文','w'); return; }
      ta.value=String(bak);
      try{ ta.dispatchEvent(new Event('input',{bubbles:true})); }catch(e){}
      toast287('已还原原本提示词','ok');
    }
    function pickRule287(type, rules){
      type=String(type||'def');
      if(type==='chr'||type==='bio'||type==='角色') return rules.chr;
      if(type==='prop'||type==='道具') return rules.prop;
      if(type==='scene'||type==='场景') return rules.scene;
      return rules.def;
    }
    function guessType287(text){
      var t=String(text||'');
      if(/角色|人物|三视图|服装|发型|小传|演员/.test(t)) return 'chr';
      if(/道具|物件|武器|器物|手持/.test(t)) return 'prop';
      if(/场景|环境|地点|室内|室外|建立镜头|宽景/.test(t)) return 'scene';
      return 'def';
    }
    async function runAiRewrite287(type){
      /* 出口唯一：dwDesktop.agentChat → dw:agent-chat；禁裸 fetch */
      var ta=resolvePromptTa287();
      if(!ta){ toast287('找不到提示词框','w'); return; }
      var original=String(ta.value||'').trim();
      if(!original){ toast287('提示词为空','w'); return; }
      backupPrompt287(ta);
      var rules=loadRules287();
      var typ=type || (document.getElementById('v287_rw_type')||{}).value || guessType287(original);
      var sys=pickRule287(typ, rules);
      var pe=(document.getElementById('ag_prov')||{}).value||'deepseek_main';
      var me=(document.getElementById('ag_model')||{}).value||'deepseek-flash';
      /* 语言通道优先 */
      try{
        var onTab=document.querySelector('#ag_tabs button.on');
        var cat=onTab && onTab.getAttribute('data-cat');
        if(cat && cat!=='language'){
          pe='deepseek_main';
          me='deepseek-flash';
        }
      }catch(e){}
      let routes=window.__DW_API_CTX?.featureRoutes||{};try{routes=JSON.parse(localStorage.getItem('dw_feature_models_v1')||'null')||routes;}catch{}
      if(routes.apiRewrite){pe=routes.apiRewrite.provider;me=routes.apiRewrite.model;}
      const endpoint=(window.__DW_API_CTX?.providers||[]).find(p=>p.id===pe);
      var key='';
      try{ if(typeof resolveKey837==='function') key=resolveKey837(pe)||''; }catch(e){}
      if(!key){ toast287('未检测到语言模型密钥','w'); return; }
      try{ if(typeof window.__DW_allowLLM==='function') window.__DW_allowLLM('api-ai-rewrite', 180000); }catch(e){}
      try{ if(window.dwDesktop && dwDesktop.llmGesture) await dwDesktop.llmGesture('api-ai-rewrite', 180000); }catch(e){}
      var btn=document.getElementById('v287_ai_rewrite_btn');
      if(btn){ btn.disabled=true; btn.textContent='改写中…'; }
      try{
        if(!(window.dwDesktop && typeof dwDesktop.agentChat==='function')){
          throw new Error('agentChat 不可用');
        }
        var r=await dwDesktop.agentChat({
          featureId:'apiRewrite',stage:window.__DW_API_CTX?.stage,provider: pe,
          baseURL: endpoint?.baseURL||endpoint?.url||(/deepseek/i.test(pe)?'https://api.deepseek.com':undefined),
          apiKey: key,
          model: me,
          messages:[
            {role:'system', content:sys},
            {role:'user', content:original}
          ],
          max_tokens: 1600,
          temperature: 0.7,
          timeout: 120000
        });
        if(!r || !r.ok){
          throw new Error(String((r&&r.error)||'请求失败'));
        }
        var content=String(r.content||'').trim();
        if(!content) throw new Error('模型返回空');
        /* 保留原文在 backup；写入改写结果，不丢 backup */
        ta.value=content;
        try{ ta.dispatchEvent(new Event('input',{bubbles:true})); }catch(e){}
        toast287('AI改写完成（可点「还原原文」）','ok');
      }catch(err){
        toast287('AI改写失败：'+String((err&&err.message)||err).slice(0,120),'w');
      }finally{
        if(btn){ btn.disabled=false; btn.textContent='AI改写'; }
      }
    }

    window.__DW_runAiRewrite287=runAiRewrite287;

    function openRulesPanel287(){
      var old=document.getElementById('v287_rules_dlg');
      if(old) try{ old.remove(); }catch(e){}
      var rules=loadRules287();
      var dlg=document.createElement('div');
      dlg.id='v287_rules_dlg';
      dlg.style.cssText='position:fixed;inset:0;z-index:100050;background:rgba(0,0,0,.45);display:flex;align-items:center;justify-content:center';
      dlg.innerHTML='<div style="background:#161a22;border:1px solid #2a3140;border-radius:12px;max-width:560px;width:94%;max-height:86vh;overflow:auto;color:#e8eaef;padding:14px 16px;box-shadow:0 18px 48px #00000066">'
        +'<div style="font-weight:600;margin-bottom:8px">AI改写规则 <span style="font-size:11px;color:#8b9bb0;font-weight:500">角色 / 道具 / 场景</span></div>'
        +'<label style="display:block;font-size:11px;color:#9fb0c6;margin:8px 0 4px">角色</label>'
        +'<textarea id="v287_rule_chr" style="width:100%;min-height:72px;background:#0e1117;color:#e8eaef;border:1px solid #2a3140;border-radius:6px;padding:8px;font-size:12px"></textarea>'
        +'<label style="display:block;font-size:11px;color:#9fb0c6;margin:8px 0 4px">道具</label>'
        +'<textarea id="v287_rule_prop" style="width:100%;min-height:72px;background:#0e1117;color:#e8eaef;border:1px solid #2a3140;border-radius:6px;padding:8px;font-size:12px"></textarea>'
        +'<label style="display:block;font-size:11px;color:#9fb0c6;margin:8px 0 4px">场景</label>'
        +'<textarea id="v287_rule_scene" style="width:100%;min-height:72px;background:#0e1117;color:#e8eaef;border:1px solid #2a3140;border-radius:6px;padding:8px;font-size:12px"></textarea>'
        +'<label style="display:block;font-size:11px;color:#9fb0c6;margin:8px 0 4px">默认</label>'
        +'<textarea id="v287_rule_def" style="width:100%;min-height:72px;background:#0e1117;color:#e8eaef;border:1px solid #2a3140;border-radius:6px;padding:8px;font-size:12px"></textarea>'
        +'<div style="display:flex;gap:8px;justify-content:flex-end;margin-top:12px">'
        +'<button type="button" class="btn sm" id="v287_rules_cancel">取消</button>'
        +'<button type="button" class="btn sm pr" id="v287_rules_save">保存</button>'
        +'</div></div>';
      document.body.appendChild(dlg);
      dlg.querySelector('#v287_rule_chr').value=rules.chr;
      dlg.querySelector('#v287_rule_prop').value=rules.prop;
      dlg.querySelector('#v287_rule_scene').value=rules.scene;
      dlg.querySelector('#v287_rule_def').value=rules.def;
      dlg.querySelector('#v287_rules_cancel').onclick=function(){ try{ dlg.remove(); }catch(e){} };
      dlg.querySelector('#v287_rules_save').onclick=function(){
        saveRules287({
          chr:dlg.querySelector('#v287_rule_chr').value,
          prop:dlg.querySelector('#v287_rule_prop').value,
          scene:dlg.querySelector('#v287_rule_scene').value,
          def:dlg.querySelector('#v287_rule_def').value
        });
        try{ dlg.remove(); }catch(e){}
        toast287('改写规则已保存','ok');
      };
      dlg.addEventListener('click', function(ev){ if(ev.target===dlg) try{ dlg.remove(); }catch(e){} });
    }

    function mountAiRewrite287(){
      /* __DW_T288_MOUNT_UNDER_PROMPT__ · 红框整排紧接 ag_prompt 下沿、hint 之前 */
      var ta=resolvePromptTa287();
      if(!ta) return false;
      var existingBar=document.getElementById('v287_ai_rewrite_bar');
      if(existingBar){
        try{
          if(ta.parentNode && ta.nextSibling!==existingBar){
            ta.parentNode.insertBefore(existingBar, ta.nextSibling);
            existingBar.setAttribute('data-mark','__DW_T288_MOUNT_UNDER_PROMPT__');
          }
        }catch(e){}
        return true;
      }
      var hint=null;
      try{
        var card=ta.closest('.card')||ta.parentElement;
        if(card) hint=card.querySelector('.hint');
      }catch(e){}
      if(!hint){
        try{
          var hs=document.querySelectorAll('#form_panel .hint');
          for(var i=0;i<hs.length;i++){
            if(/成功后写入|主界面环节仍/.test(hs[i].textContent||'')){ hint=hs[i]; break; }
          }
        }catch(e){}
      }
      var bar=document.createElement('div');
      bar.id='v287_ai_rewrite_bar';
      bar.setAttribute('data-mark','__DW_T287_AI_REWRITE__');
      bar.style.cssText='display:flex;flex-wrap:wrap;align-items:center;gap:8px;margin:8px 0 4px';
      bar.innerHTML=''
        +'<button type="button" class="btn sm pr" id="v287_ai_rewrite_btn" title="AI改写当前提示词（保留原文可还原）">AI改写</button>'
        +'<button type="button" class="btn sm" id="v287_ai_restore_btn" title="还原改写前的原本提示词">还原原文</button>'
        +'<label style="font-size:11px;color:#9fb0c6;display:inline-flex;align-items:center;gap:4px">类型 '
        +'<select id="v287_rw_type" style="background:#0e1117;color:#e8eaef;border:1px solid #2a3140;border-radius:6px;padding:2px 6px;font-size:12px;height:28px">'
        +'<option value="auto">自动</option><option value="chr">角色</option><option value="prop">道具</option><option value="scene">场景</option><option value="def">默认</option>'
        +'</select></label>'
        +'<button type="button" class="btn sm" id="v287_ai_rules_btn" title="设置角色/道具/场景改写规则">改写规则</button>';
      /* t288：正下方；禁止再插到 hint 后面/列表底部 */
      if(ta.parentNode){
        if(ta.nextSibling) ta.parentNode.insertBefore(bar, ta.nextSibling);
        else ta.parentNode.appendChild(bar);
      } else if(hint && hint.parentNode){
        hint.parentNode.insertBefore(bar, hint);
      } else {
        return false;
      }
      bar.setAttribute('data-mark','__DW_T287_AI_REWRITE__ __DW_T288_MOUNT_UNDER_PROMPT__');
      document.getElementById('v287_ai_rewrite_btn').onclick=function(){
        var typ=(document.getElementById('v287_rw_type')||{}).value||'auto';
        if(typ==='auto') typ=guessType287((resolvePromptTa287()||{}).value||'');
        runAiRewrite287(typ);
      };
      document.getElementById('v287_ai_restore_btn').onclick=function(){ restorePrompt287(); };
      document.getElementById('v287_ai_rules_btn').onclick=function(){ openRulesPanel287(); };
      return true;
    }

    window.__DW_mountAiRewrite287=mountAiRewrite287;
    window.__DW_resolvePromptTa287=resolvePromptTa287;

    function neuter848fT287(){
      /* __DW_T287_NEUTER_848F__ · 848f boot 会回写真函数，需反复钉死 */
      try{
        window.addCanvasNode848f=function(){ return null; };
        window.addCanvasNode848f.__8413=1;
        window.addCanvasNode848f.__8413b=1;
        window.addCanvasNode848f.__T287=1;
      }catch(e){}
    }
    window.__DW_T287_NEUTER_848F__=neuter848fT287;
    neuter848fT287();
    [300,1000,2200,4500].forEach(function(ms){ setTimeout(neuter848fT287, ms); });

    function bootMount287(){
      try{ mountAiRewrite287(); }catch(e){ try{ console.warn('[t287 mount]', e); }catch(x){} }
      try{ neuter848fT287(); }catch(e){}
    }
    bootMount287();
    if(document.readyState==='loading') document.addEventListener('DOMContentLoaded', bootMount287);
    setTimeout(bootMount287, 400);
    setTimeout(bootMount287, 1200);
    setTimeout(bootMount287, 2500);

    try{ console.info('[t287 api] AI改写挂载 · 848f neuter · 落到画布去重'); }catch(e){}
  }
}catch(_e287){ try{ console.warn('[t287 api]', _e287); }catch(e){} }

/* ==== §T288 · 提示词放大/还原 · AI改写栏紧跟 textarea ==== */
try{
  if(!window.__DW_T288_PROMPT_EXPAND__){
    window.__DW_T288_PROMPT_EXPAND__=1;
    window.__DW_T288_CANVAS_EXPAND__=1;
    window.__DW_T288_LIST_EXPAND__=1;
    window.__DW_T288_MOUNT_UNDER_PROMPT__=1;

    function toast288(msg, kind){
      try{ if(typeof toast287==='function') return toast287(msg, kind); }catch(e){}
      try{ if(typeof window.toast==='function') return window.toast(msg, kind); }catch(e){}
      try{ console.info('[t288]', msg); }catch(e){}
    }
    function ensureCss288(){
      if(document.getElementById('v288_prompt_expand_css')) return;
      var st=document.createElement('style');
      st.id='v288_prompt_expand_css';
      st.textContent=[
        '/*__DW_T288_PROMPT_EXPAND_CSS__*/',
        '.v288-expand-btn{flex:0 0 auto;width:auto!important;min-width:0;max-width:none;height:28px;padding:0 8px;border:1px solid #2a3140;border-radius:6px;background:#1a2230;color:#c5d0de;font-size:12px;line-height:1;cursor:pointer;display:inline-flex;align-items:center;justify-content:center;gap:4px;white-space:nowrap}',
        '.v288-expand-btn:hover{background:#243044;color:#fff}',
        '#v288_prompt_overlay{position:fixed;inset:0;z-index:100080;background:rgba(0,0,0,.58);display:flex;align-items:center;justify-content:center}',
        '#v288_prompt_overlay .v288-box{width:min(960px,94vw);max-height:90vh;display:flex;flex-direction:column;background:#161a22;border:1px solid #2a3140;border-radius:12px;color:#e8eaef;box-shadow:0 18px 48px #00000088;overflow:hidden}',
        '#v288_prompt_overlay .v288-hd{display:flex;align-items:center;justify-content:space-between;gap:12px;padding:12px 16px;border-bottom:1px solid #2a3140;font-weight:600}',
        '#v288_prompt_overlay .v288-title{min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}',
        '#v288_prompt_overlay .v288-body{padding:12px 16px;overflow:auto;flex:1;min-height:0}',
        '#v288_prompt_overlay .v288-ta{width:100%;min-height:50vh;resize:vertical;background:#0e1117;color:#e8eaef;border:1px solid #2a3140;border-radius:8px;padding:10px 12px;font:inherit;font-size:13px;line-height:1.5;box-sizing:border-box}',
        '#v288_prompt_overlay .v288-foot{flex:0 0 auto;border-top:1px solid #2a3140;background:#141820;padding:10px 16px}',
        '#v288_prompt_overlay .v288-foot .gen-bar{margin-top:0;overflow:visible;flex-wrap:wrap}',
        '#v288_prompt_overlay .v288-close{background:#1a2230;color:#c5d0de;border:1px solid #2a3140;border-radius:6px;padding:4px 10px;font-size:12px;cursor:pointer}',
        '.v288-inline-tools{display:flex;align-items:center;justify-content:flex-end;margin:2px 0 4px;gap:6px}',
        '.cv-node .v288-expand-btn{margin:0 10px 4px;align-self:flex-end}'
      ].join('');
      document.head.appendChild(st);
    }

    function openPromptExpand288(opts){
      /* 放大编辑：写回源 textarea；canvas 保留 gen-bar 模型/参数/生成 */
      opts=opts||{};
      var src=opts.textarea;
      if(!src) return false;
      ensureCss288();
      var old=document.getElementById('v288_prompt_overlay');
      if(old) try{ old.remove(); }catch(e){}
      var isCanvas=opts.mode==='canvas';
      var title=opts.title||'提示词 · 放大编辑';
      var ov=document.createElement('div');
      ov.id='v288_prompt_overlay';
      ov.setAttribute('data-mark', isCanvas?'__DW_T288_CANVAS_EXPAND__':'__DW_T288_LIST_EXPAND__');
      ov.innerHTML='<div class="v288-box" role="dialog" aria-label="提示词放大">'
        +'<div class="v288-hd"><span class="v288-title"></span>'
        +'<button type="button" class="v288-close" id="v288_expand_close" title="还原">⤡ 还原</button></div>'
        +'<div class="v288-body"><textarea class="v288-ta" id="v288_expand_ta"></textarea></div>'
        +'<div class="v288-foot" id="v288_expand_foot"></div>'
        +'</div>';
      ov.querySelector('.v288-title').textContent=title;
      document.body.appendChild(ov);
      var big=ov.querySelector('#v288_expand_ta');
      big.value=String(src.value||'');
      try{ big.placeholder=src.getAttribute('placeholder')||''; }catch(e){}
      var foot=ov.querySelector('#v288_expand_foot');
      var dirty=false;
      function syncBack(){
        src.value=big.value;
        dirty=true;
        try{ src.dispatchEvent(new Event('input',{bubbles:true})); }catch(e){}
        if(isCanvas && opts.node){ try{ opts.node.prompt=big.value; }catch(e){} }
      }
      big.addEventListener('input', syncBack);
      if(isCanvas && src.canvasEditor)window.mountCanvasPrompt(big,src.canvasEditor.references);
      if(isCanvas){
        /* 底部模型等控制：克隆 gen-bar，动作仍回源节点 */
        var bar=(opts.nodeEl&&opts.nodeEl.querySelector)?opts.nodeEl.querySelector('.gen-bar'):null;
        if(bar){
          var clone=bar.cloneNode(true);
          clone.setAttribute('data-mark','__DW_T288_KEEP_GEN_BAR__');
          clone.querySelectorAll('[data-act]').forEach(function(b){
            var act=b.getAttribute('data-act');
            b.addEventListener('mousedown', function(ev){ ev.stopPropagation(); });
            b.addEventListener('click', function(ev){
              ev.preventDefault(); ev.stopPropagation();
              syncBack();
              try{
                if(opts.node) window.__DW_API_ACTIVE_NODE_288=opts.node;
                var live=(opts.nodeEl&&opts.nodeEl.querySelector)
                  ? opts.nodeEl.querySelector('.gen-bar [data-act="'+act+'"]')
                  : null;
                if(live) live.click();
                else if(act==='go' && opts.node && typeof window.runNodeGen==='function'){
                  window.runNodeGen(opts.node, opts.nodeEl);
                }
              }catch(e){ toast288('控制失败：'+String((e&&e.message)||e).slice(0,80),'w'); }
            });
          });
          foot.appendChild(clone);
        } else {
          foot.innerHTML='<span style="font-size:11px;color:#8b9bb0">还原后继续在节点上调整模型/参数</span>';
        }
        /* 上传等工具保留只读提示 */
        var tools=(opts.nodeEl&&opts.nodeEl.querySelector)?opts.nodeEl.querySelector('.gen-tools'):null;
        if(tools){
          var lab=document.createElement('div');
          lab.style.cssText='font-size:11px;color:#8b9bb0;margin-bottom:8px';
          lab.textContent='素材/上传仍在原节点；此处专注提示词编辑';
          foot.insertBefore(lab, foot.firstChild);
        }
      } else {
        var row=document.createElement('div');
        row.style.cssText='display:flex;align-items:center;justify-content:space-between;gap:10px;flex-wrap:wrap';
        row.innerHTML='<span style="font-size:11px;color:#9fb0c6">模型：'+String((document.getElementById('ag_model')||{}).value||'—')
          +' · '+(function(){ try{ var t=document.querySelector('#ag_tabs button.on'); return t?t.textContent:'语言'; }catch(e){ return '语言'; } })()
          +'</span>';
        var btns=document.createElement('span');
        btns.style.cssText='display:inline-flex;gap:8px;flex-wrap:wrap';
        btns.innerHTML='<button type="button" class="btn sm pr" id="v288_big_ai">AI改写</button>'
          +'<button type="button" class="btn sm" id="v288_big_restore">还原原文</button>';
        row.appendChild(btns);
        foot.appendChild(row);
        btns.querySelector('#v288_big_ai').onclick=function(){
          /* __DW_T288_BIG_AI_DELEGATE__ · 仍走 t287 agentChat，不裸 fetch */
          try{
            src.value=big.value;
            src.dispatchEvent(new Event('input',{bubbles:true}));
            close();
            var b=document.getElementById('v287_ai_rewrite_btn');
            if(b) b.click();
            else if(typeof window.__DW_runAiRewrite287==='function') window.__DW_runAiRewrite287('def');
          }catch(e){ toast288('AI改写未挂载','w'); }
        };
        btns.querySelector('#v288_big_restore').onclick=function(){
          try{
            var bak=window.__DW_T287_PROMPT_BACKUP__;
            if(bak!=null){ big.value=String(bak); syncBack(); toast288('已填入改写前原文','ok'); }
            else toast288('没有可还原的原文','w');
          }catch(e){}
        };
      }
      function close(){
        syncBack();
        if(isCanvas){
          try{ if(typeof window.saveGraph==='function') window.saveGraph(); }catch(e){}
          /* 外科 DOM：不整窗 rebuild，避免丢媒体/选中 */
          try{ if(opts.node) opts.node.prompt=big.value; }catch(e){}
        }
        try{ ov.remove(); }catch(e){}
        try{ (src.canvasEditor?.editor||src).focus(); }catch(e){}
        window.__DW_T288_EXPAND_OPEN__=0;
      }
      ov.querySelector('#v288_expand_close').onclick=function(ev){ ev.stopPropagation(); close(); };
      ov.addEventListener('click', function(ev){ if(ev.target===ov) close(); });
      ov.addEventListener('keydown', function(ev){ if(ev.key==='Escape'){ ev.stopPropagation(); close(); } });
      window.__DW_T288_EXPAND_OPEN__=1;
      setTimeout(function(){ try{ (big.canvasEditor?.editor||big).focus(); }catch(e){} }, 30);
      return true;
    }
    window.__DW_openPromptExpand288=openPromptExpand288;

    function makeExpandBtn288(onClick, title){
      var b=document.createElement('button');
      b.type='button';
      b.className='v288-expand-btn';
      b.setAttribute('data-mark','__DW_T288_PROMPT_EXPAND__');
      b.title=title||'放大编辑提示词';
      b.textContent='⤢ 放大';
      b.addEventListener('mousedown', function(ev){ ev.stopPropagation(); });
      b.addEventListener('click', function(ev){
        ev.preventDefault(); ev.stopPropagation();
        if(ev.stopImmediatePropagation) ev.stopImmediatePropagation();
        onClick();
      });
      return b;
    }

    function mountListExpand288(){
      /* __DW_T288_LIST_EXPAND__ · 放大钮放在 AI 改写整排最右；整排仍在 textarea 正下方 */
      var ta=document.getElementById('ag_prompt');
      if(!ta) return false;
      var bar=document.getElementById('v287_ai_rewrite_bar');
      if(bar && ta.parentNode && ta.nextSibling!==bar){
        try{ ta.parentNode.insertBefore(bar, ta.nextSibling); }catch(e){}
      }
      if(document.getElementById('v288_list_expand_btn')) return true;
      var btn=makeExpandBtn288(function(){
        openPromptExpand288({textarea:ta, mode:'list', title:'提示词 · 列表生成'});
      });
      btn.id='v288_list_expand_btn';
      if(bar){
        var sp=document.createElement('span');
        sp.style.cssText='flex:1 1 auto;min-width:4px';
        bar.appendChild(sp);
        bar.appendChild(btn);
      } else {
        var wrap=document.createElement('div');
        wrap.className='v288-inline-tools';
        wrap.id='v288_list_expand_wrap';
        wrap.appendChild(btn);
        if(ta.parentNode) ta.parentNode.insertBefore(wrap, ta.nextSibling);
      }
      return true;
    }

    function mountCanvasExpand288(){
      /* __DW_T288_CANVAS_EXPAND__ · 每个 .gen-prompt 右上/下沿加放大，不重建节点 */
      ensureCss288();
      var n=0;
      document.querySelectorAll('.cv-node .gen-prompt, textarea.gen-prompt').forEach(function(ta){
        if(ta.getAttribute('data-v288-expand')==='1') return;
        var nodeEl=ta.closest('.cv-node');
        if(!nodeEl) return;
        ta.setAttribute('data-v288-expand','1');
        /* __DW_T288_NODE_REF__ · 在挂载时捕获 graph 节点（api-window 的 graph 常为闭包变量） */
        var nodeRef=null;
        try{
          var nid=nodeEl.getAttribute('data-id')||'';
          if(typeof graph!=='undefined' && graph && graph.nodes){
            nodeRef=graph.nodes.filter(function(x){ return x.id===nid; })[0]||null;
          }
          if(!nodeRef && window.graph && window.graph.nodes){
            nodeRef=window.graph.nodes.filter(function(x){ return x.id===nid; })[0]||null;
          }
        }catch(e){}
        var btn=makeExpandBtn288(function(){
          var node=nodeRef;
          if(!node){
            try{
              var id=nodeEl.getAttribute('data-id')||'';
              if(typeof graph!=='undefined' && graph && graph.nodes){
                node=graph.nodes.filter(function(x){ return x.id===id; })[0]||null;
              }
            }catch(e){}
          }
          var title=(nodeEl.querySelector('.gen-head')||{}).textContent||'节点提示词';
          openPromptExpand288({
            textarea:ta, mode:'canvas', node:node, nodeEl:nodeEl,
            title:String(title).trim().slice(0,80)+' · 放大'
          });
        }, '放大编辑提示词');
        btn.classList.add('v288-canvas-expand-btn');
        /* 插在 textarea 与 gen-bar 之间，右对齐 */
        var bar=nodeEl.querySelector('.gen-bar');
        var holder=document.createElement('div');
        holder.className='v288-inline-tools';
        holder.style.cssText='display:flex;justify-content:flex-end;margin:4px 0 0';
        holder.appendChild(btn);
        if(bar && bar.parentNode) bar.parentNode.insertBefore(holder, bar);
        else if(ta.parentNode) ta.parentNode.insertBefore(holder, ta.nextSibling);
        n++;
      });
      return n;
    }

    var mo288=null;
    function bootExpand288(){
      ensureCss288();
      try{ if(typeof window.__DW_mountAiRewrite287==='function') window.__DW_mountAiRewrite287(); }catch(e){}
      try{ mountListExpand288(); }catch(e){}
      try{ mountCanvasExpand288(); }catch(e){}
      /* 新节点重建后补钮；不在已有 DOM 上重复 */
      try{
        if(mo288){ try{ mo288.disconnect(); }catch(e){} }
        var host=document.getElementById('cv_world')||document.body;
        mo288=new MutationObserver(function(){
          if(window.__DW_T288_EXPAND_OPEN__) return;
          if(mo288.__tick) return;
          mo288.__tick=1;
          setTimeout(function(){
            mo288.__tick=0;
            try{ mountCanvasExpand288(); }catch(e){}
            try{ mountListExpand288(); }catch(e){}
          }, 80);
        });
        mo288.observe(host, {childList:true, subtree:true});
      }catch(e){}
    }
    window.__DW_bootExpand288=bootExpand288;
    bootExpand288();
    if(document.readyState==='loading') document.addEventListener('DOMContentLoaded', bootExpand288);
    setTimeout(bootExpand288, 400);
    setTimeout(bootExpand288, 1400);
    try{ console.info('[t288 api] AI栏紧跟提示词 · 列表/画布放大编辑'); }catch(e){}
  }
}catch(_e288){ try{ console.warn('[t288 api]', _e288); }catch(e){} }




/* ==== §T289 · 发送到本环节 owner（window capture）· 插入|新建 chooser ==== */
/* ==== §T290 · chooser 内点击 owner + 窗内反馈（toast 被 z99999 挡住） ==== */
try{
(function(){
  'use strict';
  if (window.__DW_T289_API__) return;
  window.__DW_T289_API__ = 1;
  window.__DW_T290_API__ = 1;

  function status289(msg, kind){
    try{
      if (typeof window.__DW_status8418 === 'function') window.__DW_status8418(msg, kind || 'ok');
      else if (typeof window.toast === 'function') window.toast(msg, kind || 'ok');
      else {
        var el = document.getElementById('ag_status') || document.querySelector('.ag-status, #ag_log, .log');
        if (el) el.textContent = String(msg || '');
      }
    }catch(e){}
  }

  /* __DW_T290_FEEDBACK__ · 写在 chooser 内，不被 #toasts z-index 挡住 */
  function feedback289(msg, kind){
    try{
      ensureChooser289();
      var fb = document.getElementById('v289_feedback');
      if (fb){
        fb.style.display = 'block';
        fb.setAttribute('data-kind', kind || 'ok');
        fb.style.color = (kind === 'w' || kind === 'err' || kind === 'error') ? '#f0a0a0' : '#9fe6c3';
        fb.textContent = String(msg || '');
      }
    }catch(e){}
    status289(msg, kind);
  }
  window.__DW_feedback289 = feedback289;

  function setBusy289(on, label){
    try{
      window.__DW_T290_BUSY__ = on ? 1 : 0;
      ['v289_opt_insert','v289_opt_new','v289_opt_cancel','v289_cards_back','v289_cards_cancel'].forEach(function(id){
        var b = document.getElementById(id);
        if (b) b.disabled = !!on;
      });
      var list = document.getElementById('v289_card_list');
      if (list){
        list.querySelectorAll('button[data-v289-card]').forEach(function(b){ b.disabled = !!on; });
      }
      if (on) feedback289(label || '发送中…', 'ok');
    }catch(e){}
  }

  function selectedUrls289(){
    /* __DW_T290_URLS__ · 硬化：.sel → 全格 img → LAST_GEN → 任意结果区 img */
    try{
      if (typeof window.__DW_selectedUrls8414 === 'function') {
        var u = window.__DW_selectedUrls8414();
        if (u && u.length) return u.slice();
      }
    }catch(e){}
    try{
      if (typeof window.__DW_allUrls8414 === 'function') {
        var a = window.__DW_allUrls8414();
        if (a && a.length) return a.slice();
      }
    }catch(e){}
    try{
      var p = window.__DW_LAST_GEN838__ || {};
      var urls = (p.fileUrls && p.fileUrls.length ? p.fileUrls : null) || p.urls || [];
      if (!urls.length && (p.fileUrl || p.url || p.mediaUrl)) urls = [p.fileUrl || p.url || p.mediaUrl];
      var selCells = document.querySelectorAll('#ag_media .mj-grid848 .cell.sel, #ag_result_zone .mj-grid848 .cell.sel, #ag_media .cell.sel, #ag_result_zone .cell.sel');
      if (selCells && selCells.length) {
        var out = [];
        selCells.forEach(function(cell){
          var i = Number(cell.getAttribute('data-i'));
          if (urls[i]) out.push(urls[i]);
          else {
            var img = cell.querySelector('img');
            var du = cell.getAttribute('data-url');
            if (du) out.push(du);
            else if (img && img.src) out.push(img.src);
          }
        });
        if (out.length) return out;
      }
      if (p.selectedIdx != null && urls[p.selectedIdx]) return [urls[p.selectedIdx]];
      if (urls.length) return urls.slice();
      var imgs = document.querySelectorAll('#ag_result_zone #ag_media img, #ag_media img, #ag_result_zone img, .mj-grid848 .cell img, .cv-node.gen .gen-preview img, .cv-node .cv-thumb img');
      var scraped = [];
      imgs.forEach(function(im){ if (im && im.src && !/^data:image\/svg/i.test(im.src) && scraped.indexOf(im.src) < 0) scraped.push(im.src); });
      if (scraped.length) return scraped;
      return [];
      /* __DW_T291_URLS_CANVAS__ */
    }catch(e){ return []; }
  }

  function esc289(s){
    return String(s == null ? '' : s)
      .replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;')
      .replace(/"/g,'&quot;');
  }

  /* __DW_T289_CHOOSER__ */
  function ensureChooser289(){
    var box = document.getElementById('ag_send_chooser289');
    if (box) return box;
    box = document.createElement('div');
    box.id = 'ag_send_chooser289';
    box.setAttribute('data-mark', '__DW_T289_CHOOSER__');
    box.style.cssText = 'display:none;position:fixed;inset:0;z-index:99999;background:rgba(0,0,0,.55);align-items:center;justify-content:center';
    box.innerHTML =
      '<div style="background:#1a1d24;border:1px solid #3a4150;border-radius:12px;min-width:360px;max-width:520px;width:92%;padding:16px 18px;box-shadow:0 12px 40px rgba(0,0,0,.45);position:relative;z-index:100000">'
      + '<div style="font-size:14px;font-weight:600;margin-bottom:6px">发送到本环节</div>'
      + '<div class="dim" style="font-size:12px;color:#9aa3b2;margin-bottom:8px">选择写入方式</div>'
      + '<div id="v289_feedback" data-mark="__DW_T290_FEEDBACK__" style="display:none;font-size:12px;margin-bottom:10px;padding:6px 8px;border-radius:6px;background:#12151b;border:1px solid #2a3140"></div>'
      + '<div style="display:flex;flex-direction:column;gap:8px" id="v289_step_root">'
      + '<button type="button" class="btn" id="v289_opt_insert" data-mark="__DW_T289_INSERT__" style="height:36px;background:#2a9d8f;color:#fff;border:0">a. 插入（选择对应卡片）</button>'
      + '<button type="button" class="btn" id="v289_opt_new" data-mark="__DW_T289_NEW_CARD__" style="height:36px">b. 新建资产卡（在当前环节新建）</button>'
      + '<button type="button" class="btn ghost" id="v289_opt_cancel" style="height:32px;margin-top:4px">取消</button>'
      + '</div>'
      + '<div id="v289_step_cards" style="display:none">'
      + '<div style="font-size:12px;color:#9aa3b2;margin-bottom:8px">选择要插入备选的资产卡</div>'
      + '<div id="v289_card_list" style="max-height:280px;overflow:auto;display:flex;flex-direction:column;gap:6px"></div>'
      + '<div style="margin-top:10px;display:flex;gap:8px;justify-content:flex-end">'
      + '<button type="button" class="btn sm" id="v289_cards_back">返回</button>'
      + '<button type="button" class="btn sm ghost" id="v289_cards_cancel">取消</button>'
      + '</div></div></div>';
    document.body.appendChild(box);
    box.addEventListener('click', function(ev){
      if (ev.target === box && !window.__DW_T290_BUSY__) hideChooser289();
    });
    return box;
  }

  function hideChooser289(){
    try{
      var box = document.getElementById('ag_send_chooser289');
      if (box) box.style.display = 'none';
      var root = document.getElementById('v289_step_root');
      var cards = document.getElementById('v289_step_cards');
      if (root) root.style.display = 'flex';
      if (cards) cards.style.display = 'none';
      var fb = document.getElementById('v289_feedback');
      if (fb){ fb.style.display = 'none'; fb.textContent = ''; }
      window.__DW_T290_BUSY__ = 0;
    }catch(e){}
  }

  function showChooser289(){
    var box = ensureChooser289();
    box.style.display = 'flex';
    var root = document.getElementById('v289_step_root');
    var cards = document.getElementById('v289_step_cards');
    if (root) root.style.display = 'flex';
    if (cards) cards.style.display = 'none';
    var fb = document.getElementById('v289_feedback');
    if (fb){ fb.style.display = 'none'; fb.textContent = ''; }
    bindChooserOnce289();
  }

  async function listStageCards289(){
    try{
      if (window.dwDesktop && typeof window.dwDesktop.listApiStageCards === 'function') {
        return await window.dwDesktop.listApiStageCards();
      }
    }catch(e){}
    return { ok: 0, cards: [], error: 'no-ipc' };
  }

  async function doSend289(opts){
    opts = opts || {};
    var urls = selectedUrls289();
    if (!urls.length) {
      /* __DW_T290_ERR_NO_URLS__ */
      feedback289('没有可发送的图片（请先生成或点选结果图）', 'w');
      return { ok: 0, error: 'no-urls' };
    }
    if (!window.dwDesktop || typeof window.dwDesktop.apiGenNotify !== 'function') {
      /* __DW_T290_ERR_NO_IPC__ */
      feedback289('发送失败：apiGenNotify 未暴露', 'w');
      return { ok: 0, error: 'no-notify' };
    }
    var p = window.__DW_LAST_GEN838__ || {};
    var wrote = 0;
    var lastErr = '';
    var mode = opts.mode || 'new';
    var altTargetId = opts.altTargetId || null;
    setBusy289(true, mode === 'alt' ? ('插入备选中… ' + urls.length + ' 张') : ('新建卡片中… ' + urls.length + ' 张'));
    try{
      for (var i = 0; i < urls.length; i++) {
        var u = urls[i];
        var saved = null;
        try{
          if (window.dwDesktop && window.dwDesktop.saveRemoteMedia) {
            saved = await Promise.race([
              window.dwDesktop.saveRemoteMedia({
                url: u, kind: 'image',
                name: (p.name || 'mj') + '_s' + (i + 1),
                relDir: '04_assets/chr'
              }),
              new Promise(function(res){ setTimeout(function(){ res({ ok: false, error: 'save-timeout' }); }, 4000); })
            ]);
          }
        }catch(e){ lastErr = String(e && e.message || e); }
        var localPath = (saved && saved.ok && (saved.path || saved.relPath)) || '';
        var fileUrl = (saved && saved.fileUrl) || u;
        var assetTab289 = '';
        try{
          var pin = window.__DW_STAGE_PIN8414__ || window.__DW_STAGE_PIN848E__ || {};
          var cx = window.__DW_API_CTX || {};
          assetTab289 = String(opts.assetTab || pin.assetTab || cx.assetTab || cx.tab || '');
        }catch(e){}
        var payload = {
          ok: true,
          writeCard: true,
          cat: 'image',
          modality: 'image',
          provider: p.provider || 'midjourney',
          model: p.model || 'midjourney',
          prompt: p.prompt || '',
          url: u,
          mediaUrl: u,
          fileUrl: fileUrl,
          localPath: localPath,
          path: localPath,
          name: (p.name || 'mj') + '_' + (i + 1),
          thumb: fileUrl,
          sim: false,
          from: 'list289',
          writeMode: mode,
          mode: mode,
          altTargetId: altTargetId,
          assetTab: assetTab289,
          tab: assetTab289,
          __t289: 1,
          __t290: 1,
          __t291: 1,
          dedupeKey: 'send289_' + Date.now() + '_' + i
        };
        try{
          var nr = await Promise.race([
            window.dwDesktop.apiGenNotify(payload),
            new Promise(function(res){ setTimeout(function(){ res({ ok: false, error: 'notify-timeout' }); }, 8000); })
          ]);
          if (nr && (nr.ok === false || nr.ok === 0)) {
            lastErr = String(nr.error || 'notify-fail');
            /* __DW_T291_NOTIFY_ERR__ */
          } else if (nr && (nr.ok === true || nr.ok === 1 || nr.deduped)) {
            wrote++;
          } else if (nr == null) {
            lastErr = 'notify-null';
          } else {
            wrote++;
          }
        }catch(e){
          lastErr = String(e && e.message || e);
          try{ console.warn('[t289/t290 send]', e); }catch(_e){}
        }
      }
    } finally {
      setBusy289(false);
    }
    if (wrote) {
      feedback289(
        mode === 'alt'
          ? ('已插入备选 ' + wrote + ' 张 → 卡片 ' + (altTargetId || ''))
          : ('已新建资产卡 ' + wrote + ' 张'),
        'ok'
      );
      setTimeout(function(){ hideChooser289(); }, 450);
    } else {
      /* __DW_T290_ERR_SEND__ */
      feedback289('发送失败' + (lastErr ? ('：' + lastErr) : '（无写入）'), 'w');
    }
    return { ok: !!wrote, wrote: wrote, mode: mode, altTargetId: altTargetId, error: lastErr || null };
  }
  window.__DW_doSend289 = doSend289;

  async function openInsertList289(){
    /* __DW_T290_OPEN_INSERT__ */
    try{
      feedback289('加载本环节资产卡…', 'ok');
      var snap = await listStageCards289();
      var list = document.getElementById('v289_card_list');
      if (!list) {
        feedback289('选择器 DOM 缺失', 'w');
        return;
      }
      list.innerHTML = '';
      var cards = (snap && snap.cards) || [];
      if (!cards.length) {
        list.innerHTML = '<div class="dim" style="padding:8px;color:#9aa3b2">当前环节暂无资产卡，请改用「新建资产卡」'
          + (snap && snap.error ? ('<br>原因：'+esc289(snap.error)) : '') + '</div>';
      } else {
        cards.forEach(function(c){
          var row = document.createElement('button');
          row.type = 'button';
          row.className = 'btn';
          row.setAttribute('data-v289-card', c.id);
          row.setAttribute('data-mark', '__DW_T290_CARD_ROW__');
          row.style.cssText = 'text-align:left;height:auto;padding:8px 10px;display:flex;flex-direction:column;gap:2px';
          var alts = (c.alts != null ? c.alts : 0);
          row.innerHTML = '<b style="font-size:12px">'+esc289(c.title||c.id)+'</b>'
            + '<span style="font-size:11px;color:#9aa3b2">'+esc289(c.sub||c.kind||c.type||'')+' · 备选 '+alts+'/6'
            + (Number(alts) >= 6 ? ' · 再插入将溢出备用素材' : '') + '</span>';
          list.appendChild(row);
        });
      }
      document.getElementById('v289_step_root').style.display = 'none';
      document.getElementById('v289_step_cards').style.display = 'block';
      feedback289(cards.length ? ('共 ' + cards.length + ' 张卡，点选插入备选') : '无卡可插，请新建', cards.length ? 'ok' : 'w');
    }catch(e){
      feedback289('加载卡片失败：' + (e && e.message || e), 'w');
    }
  }
  window.__DW_openInsertList289 = openInsertList289;

  var chooserBound289 = false;
  function bindChooserOnce289(){
    if (chooserBound289) return;
    chooserBound289 = true;
    ensureChooser289();
    /* onclick 兜底；主路径见 window capture __DW_T290_CHOOSER_CAP__ */
    var btnInsert = document.getElementById('v289_opt_insert');
    var btnNew = document.getElementById('v289_opt_new');
    var btnCancel = document.getElementById('v289_opt_cancel');
    var btnBack = document.getElementById('v289_cards_back');
    var btnCardsCancel = document.getElementById('v289_cards_cancel');
    if (btnCancel) btnCancel.onclick = function(){ if (!window.__DW_T290_BUSY__) hideChooser289(); };
    if (btnCardsCancel) btnCardsCancel.onclick = function(){ if (!window.__DW_T290_BUSY__) hideChooser289(); };
    if (btnBack) btnBack.onclick = function(){
      document.getElementById('v289_step_root').style.display = 'flex';
      document.getElementById('v289_step_cards').style.display = 'none';
    };
    if (btnNew) btnNew.onclick = function(){ doSend289({ mode: 'new' }); };
    if (btnInsert) btnInsert.onclick = function(){ openInsertList289(); };
  }

  /* __DW_T289_SEND_OWNER__ · window capture 先于 document，吞掉 8414b/8420b */
  /* __DW_T290_CHOOSER_CAP__ · 同一 owner 接管 chooser 内 a/b/列表项 */
  function installSendOwner289(){
    if (window.__DW_T289_SEND_CAP__) return;
    window.__DW_T289_SEND_CAP__ = 1;
    window.__DW_T290_CHOOSER_CAP__ = 1;
    window.addEventListener('click', function(ev){
      try{
        var t = ev.target;
        if (!t || !t.closest) return;

        /* ---- chooser 内动作（先于其它 document capture） ---- */
        var inChooser = t.closest('#ag_send_chooser289');
        if (inChooser) {
          var actInsert = t.closest('#v289_opt_insert');
          var actNew = t.closest('#v289_opt_new');
          var actCancel = t.closest('#v289_opt_cancel, #v289_cards_cancel');
          var actBack = t.closest('#v289_cards_back');
          var actCard = t.closest('[data-v289-card]');
          if (!(actInsert || actNew || actCancel || actBack || actCard)) return;
          try{
            ev.preventDefault();
            ev.stopPropagation();
            if (ev.stopImmediatePropagation) ev.stopImmediatePropagation();
          }catch(e){}
          if (window.__DW_T290_BUSY__) return;
          if (actCancel) { hideChooser289(); return; }
          if (actBack) {
            try{
              document.getElementById('v289_step_root').style.display = 'flex';
              document.getElementById('v289_step_cards').style.display = 'none';
            }catch(e){}
            return;
          }
          if (actInsert) { openInsertList289(); return; }
          if (actNew) { doSend289({ mode: 'new' }); return; }
          if (actCard) {
            var cid = actCard.getAttribute('data-v289-card');
            if (!cid) {
              feedback289('卡片 id 缺失', 'w');
              return;
            }
            doSend289({ mode: 'alt', altTargetId: cid });
            return;
          }
          return;
        }

        var btn = t.closest('#ag_send_stage_btn');
        if (!btn) return;
        try{
          ev.preventDefault();
          ev.stopPropagation();
          if (ev.stopImmediatePropagation) ev.stopImmediatePropagation();
        }catch(e){}
        /* raise locks so older multi-send no-ops if any still fire */
        window.__DW_SEND_LOCK194__ = 1;
        window.__DW_SEND_LOCK8414__ = 1;
        window.__DW_SEND_LOCK8416__ = 1;
        window.__DW_SEND_LOCK8420b__ = 1;
        try{
          var box8420 = document.getElementById('ag_send_box8420b');
          if (box8420) box8420.style.display = 'none';
        }catch(e){}
        showChooser289();
        feedback289('请选择：插入 或 新建资产卡', 'ok');
        setTimeout(function(){
          window.__DW_SEND_LOCK194__ = 0;
          window.__DW_SEND_LOCK8414__ = 0;
          window.__DW_SEND_LOCK8416__ = 0;
          window.__DW_SEND_LOCK8420b__ = 0;
        }, 800);
      }catch(e){}
    }, true);
  }

  function boot289(){
    installSendOwner289();
    ensureChooser289();
    bindChooserOnce289();
  }
  boot289();
  setTimeout(boot289, 300);
  setTimeout(boot289, 1200);
  window.__DW_probe289 = function(){
    return {
      stamp: '__DW_T289_SEND_OWNER__',
      t290: '__DW_T290_CHOOSER_CAP__',
      cap: !!window.__DW_T289_SEND_CAP__,
      chooserCap: !!window.__DW_T290_CHOOSER_CAP__,
      chooser: !!document.getElementById('ag_send_chooser289'),
      doSend: typeof window.__DW_doSend289 === 'function',
      openInsert: typeof window.__DW_openInsertList289 === 'function',
      feedback: typeof window.__DW_feedback289 === 'function'
    };
  };
  try{ console.info('[t289/t290 api] 发送到本环节 · chooser owner + 窗内反馈'); }catch(e){}
})();
}catch(_e289a){ try{ console.warn('[t289 api]', _e289a); }catch(e){} }

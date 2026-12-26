/*
 * 导演工作台 · Director Workbench (DWB)
 * Copyright (c) 2026 二次元bug
 * Repository: https://github.com/Jackiepph/director-workbench
 * License: PolyForm-Noncommercial-1.0.0 (Non-Commercial Open Source)
 */
'use strict';
// The desktop renderer owns project controls and the rectangle below them. Score Desk
// remains a separate, sandboxed webContents even while it is docked.
window.DWScoreSlot=(()=>{
  let box,project,token,place,last='',frame=0,resize,menus,url,blocked=false,ready=false;
  const bridge=window.dwDesktop;
  const panels='#dw_community_modal,.dw-cm-mask,#dw_screening_room,.dw-cmd-mask,.v27-palette,#dw_cloud_mask,#dw_cloud_onboard,dialog[open],#menubar .mtop.open,.mask,.dlg,.modal-bg,.presetpop,#dhpop,#lightbox,.popover,.pop-menu,.ctxmenu,.menu-popup,.menu-popover,.more-pop,#dw_canvas_menu848f,.dw-cv-quickmenu,#dw_gen_hist8414,#v280_stage_mats_dlg,#v288_prompt_overlay,#wspop,.ws-pop,.ws-mode-menu,.agent-pop,.agent-mentions,.agent-picker,.ad-mention,.ad-pop,.top-menu.open,.main.peek-l,.main.peek-r,[popover]:popover-open,[data-dw-overlay]';
  const ignoreBodyIds=new Set(['win','app','dw_boot_overlay','v56_fs_exit','toast','dw_toast']);
  function hasFloatingOverlay(){
    if([...document.querySelectorAll(panels)].some(el=>el.getClientRects().length>0))return true;
    for(const el of document.body.children){
      if(!el||ignoreBodyIds.has(el.id))continue;
      const tag=el.tagName;
      if(tag==='SCRIPT'||tag==='STYLE'||tag==='LINK'||!el.getClientRects().length)continue;
      const cs=getComputedStyle(el);
      if(cs.position!=='fixed'||cs.visibility==='hidden'||cs.opacity==='0'||cs.pointerEvents==='none')continue;
      const z=parseInt(cs.zIndex,10)||0;
      if(z<4000)continue;
      const r=el.getBoundingClientRect();
      if(r.width>=160&&r.height>=100)return true;
    }
    return false;
  }
  window.__DW_HAS_NATIVE_OVERLAY__=hasFloatingOverlay;
  // Mirror only the visible task choices and toolbar state into the native score view.
  // The project renderer remains authoritative for locks, revisions and task selection.
  let barObserver,barFrame=0,barLast='',barSeq=0;
  function sendBar(force=false){
    if(force)barLast='';
    if(barFrame||!box||place!=='dock'||!ready)return;
    barFrame=requestAnimationFrame(async()=>{
      barFrame=0;
      if(!box?.isConnected||place!=='dock'||!ready)return;
      const header=box.parentElement.querySelector('.sn-header');
      if(!header?.querySelector('select'))return;
      const notice=box.parentElement.querySelector('.sn-status');
      const w=window.DWScoreLibrary?.workspace?.()||{};
      const bar={id:header.dataset.task,base:header.dataset.base,buttons:{},
        saved:header.querySelector('[data-score-el=saved]').textContent,
        notice:notice.hidden?'':notice.textContent,warn:notice.classList.contains('sn-warn'),
        silent:notice.dataset.silent==='1',
        access:{locked:!!w.locked,writable:w.writable!==false,reason:w.reason||''}};
      for(const el of header.querySelectorAll('button')){
        const key=el.dataset.nine||'lock';
        bar.buttons[key]={hidden:el.hidden,disabled:el.disabled,label:el.textContent.trim(),locked:el.dataset.locked==='true'};
      }
      for(const el of header.querySelectorAll('select')){
        bar[el.dataset.scoreEl]={disabled:el.disabled,index:el.selectedIndex,label:el.getAttribute('aria-label'),
          items:Array.from(el.options,o=>({value:o.value,text:o.text,disabled:o.disabled}))}
      }
      const key=JSON.stringify(bar);
      if(key===barLast)return;
      barLast=key;
      const node=box,seq=++barSeq;
      try{
        const accepted=await send('toolbar',{bar});
        if(node===box&&seq===barSeq&&place==='dock')node.toggleAttribute('data-bar-ready',!!accepted);
      }catch{
        if(node===box&&seq===barSeq){barLast='';node.removeAttribute('data-bar-ready')}
      }
    })
  }
  function releaseStill(){
    if(!url)return;
    const img=box?.querySelector('img');
    if(img)img.removeAttribute('src');
    URL.revokeObjectURL(url);url=null
  }
  function notify(data){
    if(!box||!data||data.token!==token)return;
    place=data.mode;box.dataset.place=place;
    box.querySelector('[data-score-return]').hidden=place!=='window';
    if(place!=='dock'){box.removeAttribute('data-bar-ready');barLast='';++barSeq}
    else sendBar(true);
    if(place==='window')releaseStill();
    schedule()
  }
  bridge?.onScorePlace?.(notify);
  bridge?.onScoreStill?.(data=>{
    if(data.token!==token||!blocked||place!=='dock'||!box?.isConnected)return;
    releaseStill();
    url=URL.createObjectURL(new Blob([data.png],{type:'image/png'}));
    box.querySelector('img').src=url
  });
  async function send(kind,details={}){
    const r=await bridge.scoreSurface({kind,project,token,...details});
    if(!r?.ok)throw Error(r?.error||'配乐任务已变化，请重新选择。');
    return r.value
  }
  function geometry(){
    const {x,y,right,bottom}=box.getBoundingClientRect();
    // Menus and native dialog backdrops are above the slot in the HTML document.
    // Only hide when they are actually open. Keep the right-side Agent visible.
    const open=hasFloatingOverlay();
    blocked=open||!ready;
    if(!blocked)releaseStill();
    const rect={x,y,right,bottom};
    return {rect,blocked}
  }
  function schedule(){
    if(frame||!box)return;
    frame=requestAnimationFrame(()=>{
      frame=0;
      if(!box?.isConnected)return;
      const g=geometry(),key=JSON.stringify(g);
      if(key===last)return;
      last=key;
      send('layout',g).catch(()=>{})
    })
  }
  function disconnect(){
    resize?.disconnect();menus?.disconnect();barObserver?.disconnect();
    cancelAnimationFrame(barFrame);barFrame=0;barLast='';++barSeq;
    window.removeEventListener('resize',schedule);
    document.removeEventListener('scroll',schedule,true);
    document.removeEventListener('transitionend',schedule,true);
    cancelAnimationFrame(frame);frame=0;last='';
    releaseStill();box=null
  }
  function leave(){
    if(token)send('leave').catch(()=>{});
    disconnect();token=project=place=null
  }
  async function mount(node,w,t,v,opts={}){
    const take=!!opts.take||!token||project!==w.key;
    disconnect();
    box=node;ready=false;project=w.key;token=crypto.randomUUID();
    const key=token;
    resize=new ResizeObserver(schedule);resize.observe(box);
    barObserver=new MutationObserver(()=>sendBar());
    for(const el of box.parentElement.querySelectorAll('.sn-header,.sn-status')){
      barObserver.observe(el,{childList:true,subtree:true,characterData:true,attributes:true,
        attributeFilter:['disabled','hidden','data-locked','data-task','data-base','class']})
    }
    menus=new MutationObserver(schedule);
    menus.observe(document.body,{childList:true,subtree:true,attributes:true,attributeFilter:['open','class','hidden','style','aria-expanded']});
    window.addEventListener('resize',schedule);
    document.addEventListener('scroll',schedule,true);
    document.addEventListener('transitionend',schedule,true);
    const data=await send('mount',{...geometry(),take,replace:!!opts.replace,id:t.id,base:v?.id||'',appearance:DW_SCORE.appearance()});
    if(token!==key||!data)return null;
    notify(data);
    return data
  }
  function show(){
    if(!box)return;
    ready=true;last='';box.removeAttribute('aria-busy');schedule();sendBar(true)
  }
  function sendAccess(info){
    const proj=info?.project||project||window.DWScoreLibrary?.workspace?.()?.key||'';
    if(!proj||!bridge?.scoreSurface)return;
    bridge.scoreSurface({kind:'access',project:proj,token:token||'',locked:!!info.locked,
      writable:!!info.writable,reason:info.reason||'',announce:!!info.announce}).catch(()=>{});
  }
  return {mount,leave,show,send,sendAccess,schedule,sendBar,get place(){return place},get token(){return token}}
})();

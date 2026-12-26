/*
 * 导演工作台 · Director Workbench (DWB)
 * Copyright (c) 2026 二次元bug
 * Repository: https://github.com/Jackiepph/director-workbench
 * License: PolyForm-Noncommercial-1.0.0 (Non-Commercial Open Source)
 */
'use strict';
// Shared controls for the native score editor and the project strip shown while it is detached.
window.DWScoreToolbar=(()=>{
  const shapes={
    list:'M9 5h12M9 12h12M9 19h12M3 5h1M3 12h1M3 19h1',
    new:'M12 5v14M5 12h14',
    layers:'m12 3 10 5-10 5L2 8zM2 12l10 5 10-5M2 16l10 5 10-5',
    suggestion:'M12 4a7 7 0 0 0-4 12v2h8v-2a7 7 0 0 0-4-12zm-2 17h4m5-18v4m-2-2h4',
    cancel:'M5 5h14v14H5z',
    unlock:'M6 10h12a2 2 0 0 1 2 2v7a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2v-7a2 2 0 0 1 2-2zm2 0V7a4 4 0 0 1 8-1m-4 9v2',
    lock:'M6 10h12a2 2 0 0 1 2 2v7a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2v-7a2 2 0 0 1 2-2zm2 0V7a4 4 0 1 1 8 0v3m-4 5v2',
    window:'M10 5H5a2 2 0 0 0-2 2v12a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-5M14 3h7v7M21 3 10 14',
    dock:'M4 4h16a1 1 0 0 1 1 1v14a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1V5a1 1 0 0 1 1-1zm4 0v16m10-8h-7m3-3-3 3 3 3',
    back:'M20 12H4m7-7-7 7 7 7',
    info:'M21 12a9 9 0 1 1-18 0 9 9 0 1 1 18 0ZM12 11v5m0-9v.4',
    undo:'m8 4-5 5 5 5M3 9h11a6 6 0 0 1 0 12h-3',
    redo:'m16 4 5 5-5 5m5-5H10a6 6 0 0 0 0 12h3',
    open:'M3 18V6a2 2 0 0 1 2-2h5l2 3h6a2 2 0 0 1 2 2v1M3 19l3-8h16l-3 9H3z',
    save:'M5 3h11l5 5v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2zm2 0v6h9V3M7 21v-8h10v8',
    export:'M12 16V3M7 8l5-5 5 5M4 14v5a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-5',
    timeline:'M3 4h18M6 3v4m12-4v4M3 10h6m-6 4h5m7-4v11m-4-4 4 4 4-4',
    bookmark:'M6 21V5a2 2 0 0 1 2-2h8a2 2 0 0 1 2 2v16l-6-4-6 4zm3-11h6m-3-3v6',
    agent:'M4 5h10m6 7v4a2 2 0 0 1-2 2h-8l-5 4v-4H4a2 2 0 0 1-2-2V7a2 2 0 0 1 2-2m14-3c.6 3.5 1 4 4 5-3 1-3.4 1.5-4 5-.6-3.5-1-4-4-5 3-1 3.4-1.5 4-5ZM6 11h.3m3.7 0h.3',
    apply:'M4 5h8M4 9h5m-5 5v5a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-5m-10-3 4 4 7-9',
    overflow:'M5 12h.4m6.4 0h.4m6.4 0h.4'
  };
  const $=id=>document.getElementById(id);
  const bar=$('scoreBar'),railActs=$('railActions'),ns='http://www.w3.org/2000/svg';
  function icon(button,key){
    if(!shapes[key])return;
    let svg=button.querySelector('svg');
    if(!svg){
      const label=document.createElement('span');
      label.className='sb-label';label.textContent=button.textContent.trim();
      svg=document.createElementNS(ns,'svg');
      svg.setAttribute('viewBox','0 0 24 24');svg.setAttribute('aria-hidden','true');
      svg.appendChild(document.createElementNS(ns,'path'));
      button.replaceChildren(svg,label);
    }
    button.dataset.icon=key;svg.firstChild.setAttribute('d',shapes[key]);
  }
  function decorate(root){
    for(const button of root.querySelectorAll('button')){
      const k=button.dataset.icon||button.dataset.nine||(button.dataset.locked==='true'?'lock':'unlock');
      icon(button,k);
      const label=(button.querySelector('.sb-label')||button).textContent.trim().replace(/^＋\s*/,'');
      if(!button.title)button.title=label;
      button.setAttribute('aria-label',label);
    }
  }
  if(!bar)return {decorate};
  decorate(bar);
  if(railActs)decorate(railActs);
  const commands=Array.from(bar.querySelectorAll('[data-command]'));
  const task=$('sbTasks'),version=$('sbVersions'),info=$('sbInfo'),more=$('sbMore');
  const details=$('sbDetails'),extras=$('sbExtras');
  const railToggle=$('railActionsToggle'),railPop=$('railActionsPop');
  let token='',state=null,previousNotice='',active=false,lastLocked=null;
  const groups=Array.from(bar.querySelectorAll('[data-compact]'),el=>{
    const anchor=document.createComment('toolbar group');
    el.before(anchor);return {el,anchor};
  });
  const railPopGroups=railActs?Array.from(railActs.querySelectorAll('[data-rail-pop]'),el=>{
    const anchor=document.createComment('rail group');
    el.before(anchor);return {el,anchor};
  }):[];
  // Move the existing controls so their listeners, focus targets and disabled states survive a resize.
  function fit(){
    for(const {el,anchor} of groups){
      const compact=bar.clientWidth<Number(el.dataset.compact)&&!el.hidden;
      if(compact&&el.parentNode!==extras)extras.append(el);
      if(!compact&&el.parentNode===extras)anchor.after(el);
    }
    more.hidden=!extras.childElementCount;
    if(more.hidden&&extras.matches(':popover-open'))extras.hidePopover();
    if(railPop&&railToggle){
      const narrow=window.innerWidth<=900;
      for(const {el,anchor} of railPopGroups){
        if(narrow&&el.parentNode!==railPop)railPop.append(el);
        if(!narrow&&el.parentNode===railPop)anchor.after(el);
      }
      railToggle.hidden=!narrow||!railPop.childElementCount;
      if(railToggle.hidden&&railPop.matches(':popover-open'))railPop.hidePopover();
    }
    if(details.matches(':popover-open'))align(details,info);
    if(extras.matches(':popover-open'))align(extras,more);
    if(railPop?.matches(':popover-open'))align(railPop,railToggle);
  }
  function align(panel,button){
    const r=button.getBoundingClientRect();
    panel.style.left=Math.max(6,Math.min(innerWidth-panel.offsetWidth-8,r.right-panel.offsetWidth))+'px';
    panel.style.top=Math.max(6,Math.min(innerHeight-panel.offsetHeight-8,r.bottom+7))+'px';
  }
  for(const [panel,button] of [[details,info],[extras,more],[railPop,railToggle]]){
    if(!panel||!button)continue;
    panel.addEventListener('toggle',()=>{if(panel.matches(':popover-open'))align(panel,button)});
  }
  extras.addEventListener('click',e=>{if(e.target.closest('button'))extras.hidePopover()});
  railPop?.addEventListener('click',e=>{if(e.target.closest('button'))railPop.hidePopover()});
  new ResizeObserver(fit).observe(bar);
  window.addEventListener('resize',fit);

  function label(button,text,titleText){
    if(!button)return;
    const span=button.querySelector('.sb-label');
    if(span&&span.textContent!==text)span.textContent=text;
    const tip=titleText||text;
    if(button.title!==tip)button.title=tip;
    if(button.getAttribute('aria-label')!==text)button.setAttribute('aria-label',text);
  }
  function syncLockButton(locked,customLabel){
    const b=bar.querySelector('[data-command="lock"]');
    if(!b)return;
    const on=!!locked;
    const text=customLabel||scoreText(on?'已锁定':'锁定环节');
    const tip=scoreText(on?'已锁定：上游写入不会覆盖本环节，点击解锁':'未锁定：上游拆分 / 更新可写入本环节，点击锁定');
    icon(b,on?'lock':'unlock');
    b.classList.toggle('sb-warn',on);
    b.classList.toggle('on',on);
    b.setAttribute('aria-pressed',String(on));
    label(b,text,tip);
  }
  function describe(){
    const notice=$('sbNotice'),saved=$('sbSaved'),local=$('saveState');
    if(typeof song!=='undefined'&&song)$('sbDuration').textContent=timeText(song.d);
    const warnings=state?.warn&&state.notice||$('dwState').dataset.error==='true'||local.dataset.status==='error';
    info.classList.toggle('sb-warn',!!warnings);
    info.classList.toggle('sb-pending',local.dataset.status==='pending');
    const rows=[...new Set([$('dwName').textContent,$('dwState').textContent,local.textContent].filter(Boolean))];
    for(const line of [saved,notice]){
      const text=line.textContent;
      line.hidden=!text||rows.includes(text)||(line===saved&&text===scoreText('本机草稿'));
      if(!line.hidden)rows.push(text);
    }
    const title=[(info.querySelector('.sb-label')||info).textContent,...rows].join('\n');
    if(info.title!==title)info.title=title;
    const name=$('projectName');
    if(name.title!==(name.value||name.placeholder))name.title=name.value||name.placeholder;
    for(const b of [$('dwDock'),$('dwApply')]){
      if(!b)continue;
      const t=(b.querySelector('.sb-label')||b).textContent.trim();
      if(t)label(b,t);
    }
  }
  const observe=new MutationObserver(describe);
  for(const el of [$('dwName'),$('dwState'),$('saveState'),$('dwDock'),$('dwApply')])
    if(el)observe.observe(el,{subtree:true,characterData:true,childList:true,attributes:true,attributeFilter:['data-error','data-status']});
  $('projectName').addEventListener('input',describe);
  window.addEventListener('score-appearance',describe);
  function place(data){
    const dock=data.mode==='dock';
    if(token===data.token&&active===dock)return;
    token=data.token;active=dock;state=null;previousNotice='';lastLocked=null;
    if(extras.matches(':popover-open'))extras.hidePopover();
    if(details.matches(':popover-open'))details.hidePopover();
    if(railPop?.matches(':popover-open'))railPop.hidePopover();
    for(const el of bar.querySelectorAll('.sb-stage'))el.hidden=!dock;
    for(const el of bar.querySelectorAll('.sb-studio'))el.hidden=dock;
    for(const b of commands){b.disabled=true;b.hidden=['cancel','suggestion'].includes(b.dataset.command)}
    for(const s of [task,version]){s.replaceChildren();s.disabled=true;s.title=''}
    $('sbSaved').textContent=$('sbNotice').textContent='';
    describe();fit();
  }
  function choices(select,model){
    const items=model.items;
    if(select.options.length!==items.length||items.some((o,i)=>{
      const a=select.options[i];return a.value!==o.value||a.text!==o.text||a.disabled!==o.disabled;
    })){
      select.replaceChildren(...items.map(o=>{
        const entry=new Option(o.text,o.value);entry.disabled=o.disabled;return entry
      }));
    }
    select.selectedIndex=model.index;select.disabled=model.disabled;
    select.title=select.selectedOptions[0]?.text||model.label;
    select.setAttribute('aria-label',model.label);
  }
  function sync(data){
    if(!active)return false;
    state=data;choices(task,state.tasks);choices(version,state.versions);
    for(const b of commands){
      const k=b.dataset.command,item=state.buttons[k];
      b.hidden=!item||item.hidden;b.disabled=!item||item.disabled;
      if(!item)continue;
      if(k==='lock'){
        lastLocked=!!item.locked;
        syncLockButton(item.locked,item.label.replace(/^＋\s*/,''));
      }else{
        label(b,item.label.replace(/^＋\s*/,''));
      }
    }
    $('sbSaved').textContent=state.saved;
    $('sbNotice').textContent=state.notice;
    $('sbNotice').classList.toggle('sb-warn',state.warn);
    if(state.notice&&!state.silent&&previousNotice!==state.notice&&!document.querySelector('dialog[open]'))toast(state.notice);
    previousNotice=state.notice;
    describe();fit();return true
  }
  function access(data){
    if(!data)return;
    const prev=lastLocked;
    const next=!!data.locked;
    lastLocked=next;
    syncLockButton(next);
    if(data.announce||(prev!==null&&prev!==next)){
      toast(next?scoreText('09 配乐已锁定 · 仍可本地试听与编辑，暂不可保存至 09 或写回'):scoreText('09 配乐已解锁'));
    }
    describe();
  }
  async function send(command,value){
    if(!active||!state)return;
    const here=token;
    try{
      const r=await window.scoreNative.surface({kind:'tool',token,id:state.id,base:state.base,command,value});
      if(r?.error&&here===token)toast(r.error);
    }catch(e){if(here===token)toast(e.message)}
  }
  for(const b of commands)b.onclick=()=>send(b.dataset.command);
  task.onchange=()=>send('tasks',task.value);
  version.onchange=()=>send('versions',version.value);
  describe();fit();
  return {decorate,place,sync,access,describe};
})();

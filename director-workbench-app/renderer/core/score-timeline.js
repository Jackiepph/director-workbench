/*
 * 导演工作台 · Director Workbench (DWB)
 * Copyright (c) 2026 二次元bug
 * Repository: https://github.com/Jackiepph/director-workbench
 * License: PolyForm-Noncommercial-1.0.0 (Non-Commercial Open Source)
 */
/* global ACT, S, BOARDS, TL, cardStoreProject, curProject, tlClips, tlStop, tlUpdate, toast, render */
(() => {
  'use strict';
  const desktop=window.dwDesktop;
  if (!desktop?.openScoreDesk) return;
  // Listen to the classes and language the main window actually applies, including preferences and expert mode.
  function appearance() {
    const classes=document.body.classList;
    const lang=window.DW_I18N?.getLang?.() || S.lang || 'zh';
    return {theme:classes.contains('light')?'light':classes.contains('theme-slate')?'slate':'dark',
      lang,expert:classes.contains('expert')};
  }
  if (desktop.syncScoreAppearance) {
    let previous='';
    const publish=()=>{
      const prefs=appearance(),key=JSON.stringify(prefs);
      if (key===previous) return;
      previous=key;
      desktop.syncScoreAppearance(prefs).catch(()=>{if(previous===key) previous='';});
    };
    const changes=new MutationObserver(publish);
    changes.observe(document.body,{attributes:true,attributeFilter:['class']});
    changes.observe(document.documentElement,{attributes:true,attributeFilter:['lang']});
    window.addEventListener('DOMContentLoaded',publish,{once:true});
  }
  const sec=t=>Math.round(t*1000)/1000;
  const clipText=(s,n=150)=>String(s??'').replace(/\s+/g,' ').trim().slice(0,n);
  const titleFor={'05':'故事板','06':'镜头卡','07':'成片'};
  const hint='请先在工作台打开 05 故事板、06 镜头卡或 07 成片的时间轴。';
  const warn=e=>toast(e?.message || String(e),'w');
  let active='',loaded='',pending='',generation=0,editing=false;
  const style=document.createElement('style');
  style.id='dw-score-controls';
  style.textContent=[
    '.left .dhs-tool-list > button.navi[data-act="scoreOpen"]{width:100%;text-align:left;cursor:pointer;font:inherit}',
    '.rail .rb[data-act="scoreOpen"]{border:none;background:transparent;padding:0;color:var(--ok)}',
    '.left .dhs-tool-list > button.navi[data-act="scoreOpen"]:focus-visible{outline:2px solid var(--ac)}',
    'button.btn.dw-score-btn{display:inline-flex;align-items:center;gap:5px;border:1px solid var(--studio-ac-line);background:var(--acs);color:var(--ok);white-space:nowrap}',
    'button.btn.dw-score-btn:hover{background:var(--hover);color:var(--ok)}',
    '#tl_inner .aclip.dw-score-item{background:linear-gradient(105deg,#15655d,#205366)!important;box-shadow:inset 3px 0 #6ae5c8}',
    '#tl_inner .aclip.dw-score-item.is-missing{background:#653a34!important;box-shadow:inset 3px 0 #ffad83}',
    '#tl_inner .aclip.dw-score-item>span{position:absolute;z-index:1;left:1px;right:19px;top:50%;transform:translateY(-50%);pointer-events:none;display:block;overflow:hidden;text-overflow:ellipsis;line-height:1.4;font-size:11px;text-shadow:0 1px 2px #061114;color:#f2fffe}',
    '#tl_inner .dw-score-item .dw-wave-cv{position:absolute;inset:0;width:100%;height:100%;pointer-events:none;opacity:.45}',
    '#tl_inner .tl-row.dw-score-stack{height:calc(var(--tl-ha,30px)*var(--dw-lanes))!important}',
    '#tl_inner .dw-score-stack>.dw336-a{top:calc(3px + var(--tl-ha,30px)*var(--dw-lane));height:calc(var(--tl-ha,30px) - 6px);bottom:auto}',
    '#tl_inner .aclip.dw-score-item>button{z-index:2}'
  ].join('\n');
  document.head.appendChild(style);
  function permission(p,k) {
    return window.DW_CLOUD_UI?.getStagePermission(p.id || p.title || p.name,k)?.access || 'edit';
  }
  function stageInfo(previewStage) {
    if(previewStage && (S.stage!=='09'||!/^0[567]$/.test(previewStage)))return {error:hint};
    const p=curProject(),stage=previewStage||String(S.stage || '');
    if (!p || !titleFor[stage] || S.screen!=='main' || S.view!=='stage') return {error:hint};
    const key=p.boards?.[stage];
    if (!key || !BOARDS[key]) return {error:hint};
    const access=permission(p,stage);
    if (access==='none') return {error:'当前账号没有该环节的访问权限。'};
    const project=cardStoreProject(p);
    const scope=JSON.stringify([project.id,project.name,project.root,stage,key]);
    const locked=window.__DW_isStageLocked?.(stage,p);
    const reason=locked?'当前环节已锁定，请解锁后写回。':
      access!=='edit' || document.body.classList.contains('dw-perm-readonly')?'当前环节只读，可在声场中试听或另存。':
      window.__DW_isStageLocked?.('04',p)?'04 资产已锁定，暂时无法保存音乐文件。':
      permission(p,'04')!=='edit'?'音乐文件保存在 04 资产，当前账号无该环节编辑权限。':'';
    return {scope,stage,project,key,title:clipText(p.title || project.name,80)+' · '+stage+' '+titleFor[stage],
      writable:!reason,reason};
  }
  function arrangeMusic() {
    const row=document.querySelector('#tl_inner .dw-score-item')?.parentElement;
    if(!row)return;
    const blocks=Array.from(row.querySelectorAll(':scope > .dw336-a'),el=>({
      el,left:parseFloat(el.style.left)||0,width:parseFloat(el.style.width)||0
    })).sort((a,b)=>a.left-b.left);
    const ends=[];
    for(const {el,left,width} of blocks){
      let lane=ends.findIndex(end=>end<=left);
      if(lane<0)lane=ends.length;
      ends[lane]=left+width;
      el.style.setProperty('--dw-lane',String(lane));
    }
    row.style.setProperty('--dw-lanes',String(Math.max(1,ends.length)));
    row.classList.toggle('dw-score-stack',ends.length>1);
  }
  function workRange(total) {
    const marks=window.__DW670_work?.();
    const nle=(!TL.workBoard || TL.workBoard===TL.key) && (TL.workIn!=null || TL.workOut!=null);
    const current=nle?{in:TL.workIn,out:TL.workOut}:marks;
    if (!current || (!current.in && current.out==null)) return null;
    const start=sec(Math.max(0,Number(current.in)||0)),end=sec(Math.min(total,Number(current.out??total)));
    return end>start?{start,end}:null;
  }
  function context(mode='timeline') {
    if(mode==='script') {
      const p=curProject();
      if(!p) return {error:'请先在导演工作台打开项目。'};
      if(permission(p,'02')==='none') return {error:'当前账号没有 02 剧本的访问权限。'};
      if(window.__DW551_loaded && !window.__DW551_loaded())return {error:'项目正在载入，请稍后读取。'};
      const selected=typeof SCRIPT!=='undefined' && SCRIPT[p.id]?.versions?.length ? scrCur(p) : null;
      const draft=S.stage==='02' && S.scrEdit && document.getElementById('scr_ta');
      const text=String(draft?draft.value:selected?.v?.text || '').trim();
      if(!text) return {error:'当前项目尚无剧本正文，请先在 02 剧本中录入。'};
      if(text.length>2000000) return {error:'剧本过长，请先选取要用的片段。'};
      return {project:cardStoreProject(p),text,title:clipText(p.title,80)+' · 02 剧本'+
        (draft?' · 编辑中':' · 版本 '+(selected.vi+1))};
    }
    // Rebuild only the preview snapshot from the current project's board. A real
    // timeline is still required for selection, editing and writing back.
    const previewStage=mode?.previewStage;
    const c=stageInfo(previewStage);
    if (mode==='stage' || c.error) return c;
    const wrap=previewStage?null:document.querySelector('.tl-wrap[data-tl]');
    if (!previewStage && (!wrap || TL.key!==c.key || wrap.dataset.tl!==String(c.key))) return {error:hint};
    if (window.__DW551_loaded && !window.__DW551_loaded()) return {error:'项目正在载入，稍后可重新读取时间轴。'};
    let layout=tlClips(c.key);
    if(previewStage&&mode.unnumbered){
      layout={...layout,clips:layout.clips.map(k=>({...k,c:{...k.c,shot:{...k.c.shot,no:''}}}))};
    }
    if (!layout?.clips.length || layout.total<.1) return {error:'时间轴上还没有镜头。先加入画面，或直接在声场中独立创作。'};
    const sources=new Map((window.__DW336_inputs?.(layout.clips.map(k=>k.id)) || []).map(row=>[row.id,row.path]));
    const total=sec(layout.total);
    // Read actual repositioned/trimmed dialogue blocks before falling back to card text.
    const lines=[];
    if (permission(curProject(),'03')!=='none') {
      let dialogue=wrap;
      if(previewStage){
        // Use exactly the timeline's dialogue positions, including edits. Keep
        // this fragment inert and never mount or navigate to another stage.
        const template=document.createElement('template');
        template.innerHTML=window.__DW340_dlgHtml?.(c.key,60,layout.clips)||'';
        dialogue=template.content;
      }
      for (const el of dialogue.querySelectorAll('.dw340-dlg[data-txt][data-t0][data-dur]')) {
        const a=+el.dataset.t0, text=clipText(el.dataset.txt,1000);
        const start=sec(Math.max(0,a)),end=sec(Math.min(total,a+(+el.dataset.dur)));
        if (end>start && text) lines.push({start,end,text,no:el.dataset.shot||''});
      }
    }
    const clips=layout.clips.map(({id,c:card,start,dur},i)=>{
      const field=key=>Array.isArray(card.fields)?card.fields.find(r=>r?.[0]===key)?.[1]:'';
      const no=previewStage&&mode.unnumbered?'':clipText(card.shotlist?.no || card.shot?.no || card.shotNo || field('镜号'),32);
      const label=clipText([no,card.title].filter(Boolean).join(' ') || '镜头 '+(i+1),80);
      const desc=clipText(card.cap?.action || card.shotlist?.action || card.cap?.desc || field('画面') || field('画面内容') || field('动作') || '',400);
      const text=clipText(card.cap?.dlg || card.shotlist?.dlg || field('对白') || '',1000);
      const end=sec(start+dur);
      if (permission(curProject(),'03')!=='none' && text && !/^(?:[-—…]+|无|无对白|空)$/.test(text) &&
          !lines.some(x=>x.text===text || no && x.no===no || x.start>=start && x.start<end)) {
        lines.push({start:sec(start),end,text,no});
      }
      return {id,label,desc,start:sec(start),end,trim:sec(Math.max(0,Number(card.trimIn)||0)),
        speed:Number(card.speed)||1,path:sources.get(id) || ''};
    });
    lines.sort((a,b)=>a.start-b.start);
    if(previewStage)return {...c,total,clips,lines,t:0,work:null,writable:false};
    return {...c,total,clips,lines,t:sec(Math.min(total,Math.max(0,TL.t||0))),work:workRange(total)};
  }
  function install(track,focus=false) {
    const c=stageInfo();
    if (c.error || c.scope!==track.scope || c.key!==track.key) return false;
    const tracks=window.__DW336_A, key=c.key+'#music';
    if (!tracks) return false;
    const list=tracks[key] || [],old=list.filter(x=>x.score);
    const items=track.items.map(x=>({...x,scope:c.scope}));
    // A gain change must not replace a playing media element or reset the user's scroll position.
    const onlyMix=old.length===items.length&&items.every((x,i)=>{
      const prev=old[i];
      return x.id===prev.id&&x.file===prev.file&&x.name===prev.name&&x.at===prev.at&&x.dur===prev.dur&&
        x.path===prev.path&&x.missing===prev.missing&&x.scope===prev.scope
    });
    if(onlyMix){
      items.forEach((x,i)=>Object.assign(old[i],x));
      window.DWScoreMix?.refresh();
    }
    const changed=!onlyMix;
    loaded=c.scope;
    if (changed) tracks[key]=[...list.filter(x=>!x.score),...items];
    const here=TL.key===c.key && document.getElementById('tl_inner');
    if (focus && here) {
      tlStop();
      TL.t=track.current.at;
    }
    if ((changed || focus) && here) {
      render();
      if (focus) {
        tlUpdate();
        window.syncTimelineMonitor309?.({forceSeek:true});
        const node=Array.from(document.querySelectorAll('.dw-score-item')).find(el=>el.dataset.aid===track.current.id);
        const pane=document.getElementById('tl_scroll');
        if (node && pane) {
          if (node.offsetLeft<pane.scrollLeft+80 || node.offsetLeft>pane.scrollLeft+pane.clientWidth-90) pane.scrollLeft=Math.max(0,node.offsetLeft-110);
          if (node.offsetTop+node.offsetHeight>pane.scrollTop+pane.clientHeight) pane.scrollTop=pane.scrollHeight;
        }
      }
    }
    if (changed && items.some(x=>x.missing)) warn('部分声场文件不在本机，音乐块已标记，播放和导出将跳过缺失音频。');
    return true;
  }
  async function call(req) {
    const r=await desktop.scoreTrack(req);
    if (!r?.ok) throw Error(r?.error || '无法读取音乐轨。');
    return r.value;
  }
  async function sync(force=false) {
    if (editing) return;
    const c=stageInfo();
    if (c.error) {active='';loaded='';pending='';generation++;return;}
    if (active!==c.scope) {
      active=c.scope; loaded='';pending='';generation++;
      const k=c.key+'#music',a=window.__DW336_A?.[k];
      if (a?.some(x=>x.score && x.scope!==active)) {
        window.__DW336_A[k]=a.filter(x=>!x.score || x.scope===active);
        queueMicrotask(()=>{if(active===c.scope) render();});
      }
    }
    if ((!force && loaded===active) || pending===active) return;
    if (window.__DW551_loaded && !window.__DW551_loaded()) return;
    const ticket=++generation;
    pending=c.scope;
    try {
      const value=await call({kind:'list',scope:c.scope});
      if (generation===ticket) install(value);
    } catch(e) {
      if (ticket===generation) {
        loaded=c.scope;
        if (document.getElementById('tl_inner')) warn(e);
      }
    } finally { if (ticket===generation) pending=''; }
  }
  async function open(source,id) {
    try {
      if (TL.playing) tlStop();
      const res=await desktop.openScoreDesk({source,id,appearance:appearance()});
      if (!res?.ok) throw Error(res?.error || '未能打开声场。');
    } catch(e) { warn(e); }
  }
  function canMove(a) {
    const c=stageInfo();
    if (editing || c.scope!==a.scope || !c.writable) {
      warn(c.reason || c.error || '音乐轨正在更新，请稍候。');
      return false;
    }
    return true;
  }
  async function change(a,kind,previous) {
    const at=a.at;
    if (!canMove(a)) { a.at=previous; render(); return; }
    editing=true;generation++;pending='';
    try {
      const result=await call({kind,scope:a.scope,id:a.id,at,previous,file:a.file});
      const here=install(result);
      if (here && kind==='move') render();
      if (here && kind==='unlink') toast('已从音乐轨移除。WAV 和声场工程仍保留在项目音频目录。','ok');
    } catch(e) { a.at=previous;render();warn(e);loaded=''; }
    finally { editing=false;sync(); }
  }
  async function saveMix(a,before,mix) {
    const c=stageInfo(),env=window.DWScoreEnvelope;
    if(editing || !c.writable || c.scope!==a.scope || !window.__DW336_A?.[c.key+'#music']?.includes(a) ||
       !env.same(env.values(a),before))throw Error(c.reason || c.error || '这段配乐已变化，请重新读取时间轴。');
    if(!env.valid(mix,a.dur))throw Error('音量或淡入淡出时长超出范围。');
    editing=true;generation++;pending='';
    try {
      const result=await call({kind:'mix',scope:a.scope,id:a.id,previous:a.at,file:a.file,dur:a.dur,before,mix});
      return install(result);
    } catch(e) { loaded='';throw e; }
    finally { editing=false;sync(); }
  }
  ACT.scoreOpen=()=>open('library');
  ACT.scoreTimeline=()=>open('timeline');
  ACT.scoreNine=()=>window.DWScoreNine.fromTimeline();
  window.DW_SCORE={
    context,canMove,appearance,permission,saveMix,
    move:(a,at0)=>change(a,'move',at0),
    unlink:a=>change(a,'unlink',a.at),
    attached(track) {
      generation++;pending='';
      const ok=install(track,true);
      if (ok) toast('声场配乐已放入音乐轨 · 双击音乐块可继续编曲','ok');
      return ok;
    }
  };
  document.addEventListener('dblclick',e=>{
    const el=e.target.closest?.('.dw-score-item');
    if (!el || e.target.closest('button')) return;
    e.preventDefault(); e.stopPropagation();
    open('timeline',el.dataset.aid);
  },true);
  window.DW_RUNTIME?.on('render:after',()=>{arrangeMusic();sync();});
  window.addEventListener('focus',()=>sync(true));
  window.addEventListener('DOMContentLoaded',()=>sync());
})();

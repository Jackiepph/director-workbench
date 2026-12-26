/*
 * 导演工作台 · Director Workbench (DWB)
 * Copyright (c) 2026 二次元bug
 * Repository: https://github.com/Jackiepph/director-workbench
 * License: PolyForm-Noncommercial-1.0.0 (Non-Commercial Open Source)
 */
/* global TL, tlPlay, tlStop, tlUpdate, toast, DW_SCORE */
'use strict';
(()=>{
  const env=window.DWScoreEnvelope;
  if(!env||!window.DW_SCORE)return;
  const tr=s=>window.DW_I18N?.t(s)||s;
  const ms=n=>Math.round(n*1000)/1000;
  const pct=n=>Math.round(n*1000)/10;
  const itemFor=el=>window.__DW336_A?.[el.dataset.track]?.find(a=>a.id===el.dataset.aid&&a.score);
  const icons={
    mix:'M3 6h3m4 0h11M8 4a2 2 0 1 0 0 4 2 2 0 0 0 0-4ZM3 12h11m4 0h3m-5-2a2 2 0 1 0 0 4 2 2 0 0 0 0-4ZM3 18h3m4 0h11M8 16a2 2 0 1 0 0 4 2 2 0 0 0 0-4Z',
    close:'M6 6l12 12M18 6 6 18',play:'M6 4v16l13-8Z',pause:'M6 5h4v14H6ZM14 5h4v14h-4Z',
    gain:'M3 9h4l5-4v14l-5-4H3ZM16 9a4 4 0 0 1 0 6M19 6a8 8 0 0 1 0 12',
    fadeIn:'M3 18 16 6h5M3 20h18',fadeOut:'M3 6h5l13 12M3 20h18',
    reset:'M4 5v6h6M4 11a8 8 0 1 1 2 7'
  };
  const icon=k=>'<svg class="ic" viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="'+icons[k]+'"/></svg>';
  let active=null,context=null;
  const audioGraph=new WeakMap();
  function sync(audio,item,offset){
    const m=active?.a===item?active.draft:item,d=item.dur;
    let node=audioGraph.get(audio);
    if(node===undefined){
      try{
        context ||= new AudioContext({latencyHint:'interactive'});
        if(context.state==='suspended')context.resume().catch(()=>{});
        const gain=context.createGain(),source=context.createMediaElementSource(audio);
        if(audio.muted||window.__DW_GLOBAL_MUTE__)gain.gain.value=0;
        source.connect(gain);gain.connect(context.destination);
        node={source,gain,stamp:null};
      }catch{node=null}
      audioGraph.set(audio,node);
    }
    const silenced=!!audio.muted||!!window.__DW_GLOBAL_MUTE__;
    if(!node){
      audio.volume=silenced?0:Math.min(1,env.level(m,d,offset));
      return;
    }
    const now=context.currentTime,ref=now-offset,p=node.gain.gain;
    if(silenced){
      audio.volume=0;
      if(node.stamp!=='muted'){
        p.cancelScheduledValues(now);
        p.setValueAtTime(0,now);
        node.stamp='muted';
      }
      return;
    }
    if(audio.volume!==1)audio.volume=1;
    // Schedule in the audio clock, not in frame-sized steps. Rebuild only on seek, drift or edit.
    if(node.stamp!==null&&node.stamp!=='muted'&&Math.abs(node.stamp-ref)<.035&&env.same(node.mix,m))return;
    const smooth=node.stamp!==null&&node.stamp!=='muted' ? .012 : 0;
    if(smooth&&p.cancelAndHoldAtTime)p.cancelAndHoldAtTime(now);
    else p.cancelScheduledValues(now);
    const value=env.level(m,d,offset+smooth);
    if(smooth)p.linearRampToValueAtTime(value,now+smooth);
    else p.setValueAtTime(value,now);
    if(m.fadeIn>offset+smooth)p.linearRampToValueAtTime(m.gain,ref+m.fadeIn);
    if(m.fadeOut>0){
      if(d-m.fadeOut>offset+smooth)p.setValueAtTime(m.gain,ref+d-m.fadeOut);
      if(d>offset+smooth)p.linearRampToValueAtTime(0,ref+d);
    }
    node.stamp=ref;node.mix=env.values(m);
  }
  function release(audio){
    const node=audioGraph.get(audio);
    if(node){node.source.disconnect();node.gain.disconnect()}
    audioGraph.delete(audio);
  }
  function line(m,d,high){
    const l=pct(m.fadeIn/d),r=100-pct(m.fadeOut/d),y=high?96-m.gain*45:Math.max(6,38-m.gain*24);
    return 'M0 '+(m.fadeIn?100:y)+' L'+l+' '+y+' H'+r+' L100 '+(m.fadeOut?100:y);
  }
  function markup(a,width){
    const m=env.values(a);
    return '<svg class="ic sm-ramps" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">'+
      '<path class="sm-shade"/><path class="sm-curve" vector-effect="non-scaling-stroke"/></svg>'+
      (width>=46?'<button class="sm-trigger" type="button" aria-haspopup="dialog" aria-label="'+tr('片段混音')+'" title="'+tr('调整音量和淡入淡出')+'">'+icon('mix')+'</button>':'')+
      (width>=155?'<b class="sm-badge">'+pct(m.gain)+'%</b>':'');
  }
  function paintClip(el,a,m){
    const path=el.querySelector('.sm-curve');
    if(!path)return;
    const d=line(m,a.dur,false);
    path.setAttribute('d',d);
    el.querySelector('.sm-shade').setAttribute('d',d+' V0 H0 Z');
    el.classList.toggle('sm-shaped',!!m.fadeIn||!!m.fadeOut);
    el.classList.toggle('sm-quiet',m.gain===0);
    const badge=el.querySelector('.sm-badge');
    if(badge){badge.textContent=pct(m.gain)+'%';badge.hidden=m.gain===1}
    el.style.setProperty('--sm-end',((el.querySelector('.sm-trigger')?42:19)+(badge&&!badge.hidden?43:0))+'px');
    el.title=a.name+' · '+tr('音量')+' '+pct(m.gain)+'% · '+tr('淡入')+' '+m.fadeIn+' s · '+tr('淡出')+' '+m.fadeOut+' s\n'+tr('单击混音，双击编曲，拖动移动');
  }
  function refresh(){
    if(active&&(!active.el.isConnected||itemFor(active.el)!==active.a))dismiss(active);
    document.querySelectorAll('.dw-score-item:not(.is-missing)').forEach(el=>{
      const a=itemFor(el);
      if(a)paintClip(el,a,active?.a===a?active.draft:env.values(a));
    });
  }
  const labels={gain:'音量',fadeIn:'淡入',fadeOut:'淡出'};
  function control(k){
    const name=tr(labels[k]),unit=k==='gain'?'%':'s';
    return '<div class="sm-row"><label for="sm_'+k+'">'+icon(k)+name+'</label>'+
      '<input id="sm_'+k+'" type="range" min="0" data-mix="'+k+'" aria-label="'+name+'">'+
      '<div class="sm-number"><input type="number" min="0" data-mix="'+k+'" aria-label="'+name+' ('+unit+')"><small>'+unit+'</small></div></div>';
  }
  function grip(k){
    const name=tr(k==='fadeIn'?'拖动调整淡入':'拖动调整淡出');
    return '<div class="sm-grip" role="slider" tabindex="0" data-grip="'+k+'" aria-label="'+tr(labels[k])+
      '" aria-valuemin="0" title="'+name+'"></div>';
  }
  function adjust(s,k,value){
    const other=k==='fadeIn'?'fadeOut':'fadeIn';
    s.draft[k]=ms(Math.min(s.a.dur-s.draft[other],Math.max(0,value)));
    update(s);
  }
  function bindGrips(s){
    for(const el of s.box.querySelectorAll('[data-grip]')){
      const k=el.dataset.grip;
      el.onpointerdown=e=>{
        if(s.saving||e.button!==0)return;
        e.preventDefault();
        el.setPointerCapture(e.pointerId);
        const x=e.clientX,base=s.draft[k],width=el.parentElement.clientWidth;
        el.onpointermove=ev=>{
          if(ev.pointerId===e.pointerId&&!s.saving){
            const diff=(ev.clientX-x)*s.a.dur/width*(k==='fadeIn'?1:-1);
            adjust(s,k,base+diff);
          }
        };
        el.onlostpointercapture=()=>{el.onpointermove=null};
      };
    }
  }
  function panel(){
    const box=document.createElement('section');
    box.id='dw_score_mix';box.setAttribute('role','dialog');box.setAttribute('aria-labelledby','sm_title');
    box.innerHTML='<header>'+icon('mix')+'<strong id="sm_title">'+tr('片段混音')+'</strong><span class="sm-duration"></span>'+
      '<button type="button" class="btn sm ghost" data-mix-close aria-label="'+tr('关闭')+'">'+icon('close')+'</button></header>'+
      '<div class="sm-name"></div><div class="sm-diagram">'+
      '<svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true"><path class="sm-area"/>'+
      '<path class="sm-unity" d="M0 51H100" vector-effect="non-scaling-stroke"/>'+
      '<path class="sm-line" vector-effect="non-scaling-stroke"/></svg><i hidden></i>'+grip('fadeIn')+grip('fadeOut')+'</div>'+
      Object.keys(labels).map(control).join('')+
      '<div class="sm-notice" role="status" hidden></div><footer>'+
      '<button type="button" class="btn sm" data-mix-listen></button>'+
      '<button type="button" class="btn sm ghost" data-mix-reset>'+icon('reset')+tr('重置')+'</button><div class="sp1"></div>'+
      '<button type="button" class="btn sm" data-mix-close>'+tr('取消')+'</button>'+
      '<button type="button" class="btn sm pr" data-mix-save>'+tr('应用')+'</button></footer>';
    return box;
  }
  function listenState(s){
    const {box,a}=s,running=!!TL.playing;
    if(s.playing!==running){
      s.playing=running;
      box.querySelector('[data-mix-listen]').innerHTML=icon(running?'pause':'play')+tr(running?'暂停':'试听片段');
    }
    const t=TL.t-a.at,cursor=box.querySelector('.sm-diagram i');
    cursor.hidden=t<0||t>a.dur;
    cursor.style.left=pct(t/a.dur)+'%';
  }
  function position(s){
    const r=s.el.getBoundingClientRect(),b=s.box,edge=10;
    const x=Math.min(innerWidth-edge-b.offsetWidth,Math.max(edge,s.anchor-b.offsetWidth*.72));
    const y=r.top>b.offsetHeight+edge*2?r.top-b.offsetHeight-edge:Math.min(innerHeight-b.offsetHeight-edge,r.bottom+edge);
    b.style.left=Math.max(edge,x)+'px';b.style.top=Math.max(edge,y)+'px';
  }
  function update(s,focused){
    const {box,a,draft:m}=s;
    const d=line(m,a.dur,true);
    box.querySelector('.sm-area').setAttribute('d',d+' V100 H0 Z');
    box.querySelector('.sm-line').setAttribute('d',d);
    const diagram=box.querySelector('.sm-diagram');
    const width=diagram.clientWidth,left=m.fadeIn*width/a.dur,right=width-m.fadeOut*width/a.dur;
    const midpoint=Math.min(width-14,Math.max(14,(left+right)/2));
    for(const el of diagram.querySelectorAll('[data-grip]')){
      const k=el.dataset.grip,start=k==='fadeIn';
      // Keep both endpoints reachable even when there is no plateau between the fades.
      el.style.left=(start?Math.max(7,Math.min(midpoint-7,left)):Math.min(width-7,Math.max(midpoint+7,right)))+'px';
      el.style.top='clamp(7px,'+(96-45*m.gain)+'%,calc(100% - 7px))';
      el.setAttribute('aria-valuenow',m[k]);
      el.setAttribute('aria-valuetext',m[k]+' s');
      el.setAttribute('aria-valuemax',ms(a.dur-m[start?'fadeOut':'fadeIn']));
    }
    for(const input of box.querySelectorAll('input[data-mix]')){
      const k=input.dataset.mix,isGain=k==='gain',v=isGain?pct(m.gain):m[k];
      const max=isGain?200:ms(a.dur-m[k==='fadeIn'?'fadeOut':'fadeIn']);
      input.max=max;
      input.step=isGain?1:.001;
      input.disabled=s.saving;
      if(!s.saving&&input.type==='range')input.disabled=max<=0;
      if(input!==focused||input.type==='range')input.value=v;
      input.style.setProperty('--fill',(max?100*v/max:0)+'%');
    }
    box.querySelector('[data-mix-save]').disabled=s.saving||env.same(m,s.before);
    paintClip(s.el,a,m);
    const muted=window.__DW610_state?.m;
    show(s,muted&&(!muted.on||muted.mute)?tr('音乐轨已静音'):m.gain===0?tr('当前片段已静音'):'');
    if(TL.playing)window.__DW336_syncAudio?.(TL.t,true);
  }
  function show(s,text){
    const n=s.box.querySelector('.sm-notice');
    n.textContent=text;n.hidden=!text;
  }
  function stop(s){
    if(TL.key===s.key&&s.started&&TL.playing){tlStop();window.__DW336_syncAudio?.(TL.t,false)}
    s.started=false;
  }
  function dismiss(s){
    if(s!==active)return;
    active=null;
    cancelAnimationFrame(s.frame);
    stop(s);
    s.box.remove();s.el.classList.remove('sm-open');
    if(s.el.isConnected)paintClip(s.el,s.a,env.values(s.a));
    if(TL.playing)window.__DW336_syncAudio?.(TL.t,true);
  }
  function audition(s){
    if(TL.playing){tlStop();window.__DW336_syncAudio?.(TL.t,false);s.started=false;return}
    window.DW_NLE_PRO?.stopShuttle();
    TL.t=s.a.at;tlUpdate();tlPlay();
    s.started=!!TL.playing;
  }
  async function save(s){
    if(s.saving||env.same(s.before,s.draft))return;
    s.saving=true;
    s.box.querySelectorAll('button,input').forEach(el=>el.disabled=true);
    try{
      const ok=await DW_SCORE.saveMix(s.a,s.before,s.draft);
      if(ok)toast(tr('片段混音已保存'),'ok');
      dismiss(s);
    }catch(e){
      if(s===active){
        s.saving=false;s.box.querySelectorAll('button').forEach(b=>b.disabled=false);
        update(s);show(s,tr(e.message));position(s);
      }else toast(tr(e.message),'w');
    }
  }
  function open(el,x){
    if(active?.saving||active?.el===el)return;
    if(active)dismiss(active);
    const a=itemFor(el);
    if(!a||a.missing||!DW_SCORE.canMove(a))return;
    const box=panel(),s=active={box,a,key:TL.key,el,anchor:x||el.getBoundingClientRect().right,
      draft:env.values(a),before:env.values(a),saving:false,started:false};
    box.querySelector('.sm-duration').textContent=a.dur+' s';
    box.querySelector('.sm-name').textContent=a.name;
    box.querySelector('.sm-name').title=a.name;
    box.oninput=e=>{
      const input=e.target,k=input.dataset.mix;
      if(!k||input.value===''||!Number.isFinite(input.valueAsNumber))return;
      const n=Math.min(Number(input.max),Math.max(0,input.valueAsNumber));
      s.draft[k]=ms(k==='gain'?Math.round(n)/100:n);
      update(s,input);
    };
    box.onchange=()=>update(s);
    box.onfocusout=e=>{if(e.target.type==='number')update(s)};
    box.onclick=e=>{
      const b=e.target.closest('button');
      if(!b||s.saving)return;
      if(b.hasAttribute('data-mix-close'))dismiss(s);
      if(b.hasAttribute('data-mix-reset')){s.draft=env.values();update(s)}
      if(b.hasAttribute('data-mix-listen'))audition(s);
      if(b.hasAttribute('data-mix-save'))save(s);
    };
    bindGrips(s);
    el.classList.add('sm-open');
    document.body.appendChild(box);
    update(s);listenState(s);position(s);
    box.querySelector('#sm_gain').focus({preventScroll:true});
    function frame(){
      if(s!==active)return;
      if(!s.el.isConnected||s.key!==TL.key||!box.isConnected||itemFor(el)!==a){dismiss(s);return}
      if(s.started&&TL.t>=a.at+a.dur)stop(s);
      if(!TL.playing)s.started=false;
      if(s.playing!==TL.playing||s.t!==TL.t){s.t=TL.t;listenState(s)}
      s.frame=requestAnimationFrame(frame);
    }
    s.frame=requestAnimationFrame(frame);
  }
  let clickTimer=0,pressed=null;
  document.addEventListener('mousedown',e=>{
    const el=e.target.closest?.('.dw-score-item:not(.is-missing)');
    pressed=el&&e.button===0?{el,x:e.clientX,y:e.clientY}:null;
    clearTimeout(clickTimer);
    if(active&&!active.saving&&!active.box.contains(e.target)&&!e.target.closest?.('#tl_play'))dismiss(active);
  },true);
  document.addEventListener('click',e=>{
    const el=e.target.closest?.('.dw-score-item:not(.is-missing)');
    if(!el||e.target.closest('[data-act="tlAudioDel"]'))return;
    if(e.target.closest('.sm-trigger')){
      e.preventDefault();e.stopPropagation();open(el,e.clientX);return;
    }
    if(e.detail>1||(pressed?.el===el&&Math.hypot(e.clientX-pressed.x,e.clientY-pressed.y)>=3))return;
    clearTimeout(clickTimer);
    clickTimer=setTimeout(()=>{if(el.isConnected)open(el,e.clientX)},260);
  },true);
  document.addEventListener('contextmenu',e=>{
    const el=e.target.closest?.('.dw-score-item:not(.is-missing)');
    if(!el)return;
    e.preventDefault();e.stopPropagation();open(el,e.clientX);
  },true);
  window.addEventListener('keydown',e=>{
    const s=active;
    if(!s)return;
    if(e.key==='Escape'){e.stopImmediatePropagation();e.preventDefault();if(!s.saving)dismiss(s);return}
    if(!s.box.contains(e.target))return;
    e.stopImmediatePropagation();
    if(e.target.closest('button')||s.saving)return;
    const k=e.target.dataset.grip;
    if(k&&['ArrowLeft','ArrowRight','ArrowUp','ArrowDown','Home','End'].includes(e.key)){
      e.preventDefault();
      const step=e.shiftKey ? .1 : .01;
      const dir=e.key==='ArrowUp'?1:e.key==='ArrowDown'?-1:(e.key==='ArrowLeft'?-1:1)*(k==='fadeIn'?1:-1);
      adjust(s,k,e.key==='Home'?0:e.key==='End'?s.a.dur:s.draft[k]+dir*step);return;
    }
    if(e.key==='Enter'){e.preventDefault();save(s)}
    if(e.key===' '&&!e.repeat){e.preventDefault();audition(s)}
  },true);
  window.addEventListener('resize',()=>{if(active)position(active)});
  window.DW_RUNTIME?.on('render:after',refresh);
  window.DWScoreMix=Object.freeze({sync,release,markup,refresh});
})();

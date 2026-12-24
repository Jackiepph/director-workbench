/*
 * 导演工作台 · Director Workbench (DWB)
 * Copyright (c) 2026 二次元bug
 * Repository: https://github.com/Jackiepph/director-workbench
 * License: PolyForm-Noncommercial-1.0.0 (Non-Commercial Open Source)
 */
'use strict';
(()=>{
  const byId=id=>document.getElementById(id);
  const wrap=document.querySelector('.wrap'),main=wrap.querySelector('main');
  const rail=wrap.querySelector('.rail'),upper=main.querySelector('.upper');
  const inspector=upper.querySelector('.inspector'),panes=byId('previewPanes'),wave=byId('melodyPanel');
  const key='dw.score.layout.v1',settings={};
  try{
    const saved=JSON.parse(localStorage.getItem(key));
    for(const k of ['rail','inspector','height','x','y'])if(Number.isFinite(saved?.[k]))settings[k]=saved[k];
  }catch{}
  const persist=()=>{try{localStorage.setItem(key,JSON.stringify(settings))}catch{}};
  const clamp=(v,min,max)=>Math.max(min,Math.min(v,max));
  const symbols={
    guide:'M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0Zm-12-2a3 3 0 1 1 4 3c-1 .5-1 1-1 2m0 2v.2',
    resume:'M3 10a9 9 0 1 1 1 7M3 4v6h6m3-3v6l3 2',
    shortcuts:'M3 5h18v14H3zM6 9h.4m3.6 0h.4m3.6 0h.4m3.6 0h.4M6 12h.4m3.6 0h.4m3.6 0h.4m3.6 0h.4M8 15h8',
    about:'M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0ZM12 11v5m0-9v.4'
  };
  for(const [id,d] of Object.entries(symbols)){
    const b=byId(id);if(!b)continue;const label=document.createElement('span');
    label.className='rail-copy';label.textContent=b.textContent;
    b.setAttribute('aria-label',b.textContent);if(!b.title)b.title=b.textContent;
    b.replaceChildren(label);
    b.insertAdjacentHTML('beforeend','<svg class="rail-symbol" viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="'+d+'"/></svg>');
  }
  const grip=(parent,id,label,before)=>{
    const el=document.createElement('div');
    el.id=id+'Grip';el.className='score-grip';el.tabIndex=0;el.title=label;
    el.setAttribute('aria-label',label);el.setAttribute('role','separator');
    parent.insertBefore(el,before||null);return el;
  };
  const bars={
    rail:grip(main,'rail','拖动调整配乐手法栏，双击复位',main.firstChild),
    inspector:grip(upper,'inspector','拖动调整编曲面板，双击复位',inspector),
    height:grip(upper,'height','拖动调整预览高度，双击复位'),
    wave:grip(panes,'wave','拖动调整画面与波形比例，双击复位',wave)
  };
  function bounds(id){
    if(id==='rail')return {min:62,max:Math.min(300,wrap.clientWidth-705),size:rail.offsetWidth};
    if(id==='height'){
      const tracks=main.querySelector('.tracks');
      const available=main.clientHeight-(tracks.offsetTop-upper.offsetHeight);
      return {min:parseFloat(getComputedStyle(upper).minHeight)||228,max:available-Math.max(193,tracks.offsetHeight-byId('score').offsetHeight+80),
        unit:main.clientHeight,size:upper.offsetHeight,vertical:true};
    }
    if(id==='inspector')return {min:Math.min(287,upper.clientWidth*.45),max:Math.min(520,Math.max(upper.clientWidth*.45,upper.clientWidth-394)),size:inspector.offsetWidth,reverse:true};
    const vertical=getComputedStyle(panes).flexDirection==='column';
    const unit=vertical?panes.clientHeight:panes.clientWidth;
    return {key:vertical?'y':'x',min:Math.min(vertical?52:104,unit*.3),max:unit*.72,unit,
      size:vertical?wave.offsetHeight:wave.offsetWidth,vertical,reverse:true};
  }
  function render(){
    for(const [id,el] of Object.entries(bars)){
      if(!el.getClientRects().length)continue;
      const b=bounds(id),v=settings[b.key||id];
      const size=v==null?b.size:clamp(Math.round(v*(b.unit||1)),b.min,b.max);
      if(id==='rail'){
        const icons=v!=null&&size<135;
        wrap.toggleAttribute('data-icons',icons);
        wrap.style.setProperty('--user-rail',v==null?'':(icons?62:size)+'px');
      }else if(id==='inspector'){
        main.style.setProperty('--user-inspector',v==null?'':size+'px');
      }else if(id==='height'){
        main.toggleAttribute('data-height',v!=null);
        main.style.setProperty('--user-height',v==null?'':size+'px');
      }else{
        panes.style.setProperty('--wave-'+b.key,v==null?'':size+'px');
      }
      el.setAttribute('aria-orientation',b.vertical?'horizontal':'vertical');
      el.setAttribute('aria-valuemin',Math.round(b.min));
      el.setAttribute('aria-valuemax',Math.round(b.max));
      const actual=bounds(id).size;
      el.setAttribute('aria-valuenow',Math.round(actual));
      const pct=Math.round(actual*100/b.unit);
      el.dataset.readout=id==='wave'?(100-pct)+'% / '+pct+'%':Math.round(actual)+' px';
    }
  }
  for(const [id,el] of Object.entries(bars)){
    const set=(b,n)=>{
      settings[b.key||id]=clamp(n,b.min,b.max)/(b.unit||1);render();
    };
    const reset=()=>{delete settings[bounds(id).key||id];render();persist()};
    el.addEventListener('dblclick',reset);
    el.addEventListener('pointerdown',e=>{
      if(e.button!==0||!e.isPrimary||document.body.hasAttribute('data-score-drag'))return;
      const b=bounds(id),start=b.vertical?e.clientY:e.clientX;
      const drag=new AbortController(),opts={capture:true,signal:drag.signal};
      // The host can transfer capture when a native panel or window opens.
      const finish=ev=>{
        if(ev.pointerId!=null&&ev.pointerId!==e.pointerId)return;
        drag.abort();el.removeAttribute('data-moving');delete document.body.dataset.scoreDrag;
        document.body.style.removeProperty('--score-cursor');persist();
      };
      window.addEventListener('pointermove',ev=>{
        if(ev.pointerId!==e.pointerId)return;
        const delta=(b.vertical?ev.clientY:ev.clientX)-start;
        set(b,b.size+(b.reverse?-delta:delta));
      },opts);
      for(const event of ['pointerup','pointercancel','blur'])window.addEventListener(event,finish,opts);
      el.addEventListener('lostpointercapture',finish,opts);
      if(el.isConnected)el.setPointerCapture(e.pointerId);
      el.toggleAttribute('data-moving',true);
      document.body.dataset.scoreDrag=id;
      document.body.style.setProperty('--score-cursor',b.vertical?'row-resize':'col-resize');
      e.preventDefault();
    });
    el.addEventListener('keydown',e=>{
      const b=bounds(id),keys=b.vertical?['ArrowUp','ArrowDown']:['ArrowLeft','ArrowRight'];
      if(e.key!=='Home'&&!keys.includes(e.key))return;
      e.preventDefault();e.stopPropagation();
      if(e.key==='Home')return reset();
      const delta=(keys.indexOf(e.key)?1:-1)*(b.reverse?-1:1);
      const size=b.size+delta*(e.shiftKey?32:8);
      set(b,id==='rail'&&size<135?(delta>0?145:62):size);persist();
    });
  }
  let pending=0;
  const observer=new ResizeObserver(()=>{
    if(!pending)pending=requestAnimationFrame(()=>{pending=0;render()});
  });
  for(const el of [main,upper,panes,wave,byId('activePlan'),byId('recovery')])observer.observe(el);
  render();
})();

/*
 * 导演工作台 · Director Workbench (DWB)
 * Copyright (c) 2026 二次元bug
 * Repository: https://github.com/Jackiepph/director-workbench
 * License: PolyForm-Noncommercial-1.0.0 (Non-Commercial Open Source)
 */
/* Shared storyboard / shot take review. All playheads use seconds from the start of each source. */
(() => {
  ACT.compareTakes = function(cardId){
    const card=CARDS[cardId], project=curProject();
    if(!project || !['storyboard','shot'].includes(card?.type) || document.querySelector('.take-review'))return;
    const sources=window.reviewTakeSources(card);
    if(sources.length<2){toast('至少需要两个不同的素材','w');return;}
    const selected=new Set([0,1]), players=new Map(), frames=new Map(), failed=new Set();
    const projectRate=Number(project.delivery?.fps)>0?Number(project.delivery.fps):24;
    const stepRate=()=>sources[active].fps || projectRate;
    let active=0,time=0,playing=false,starting=false,buffering=false,busy=false,draft=null,raf=0,epoch=0;
    const dialog=document.createElement('dialog');
    dialog.className='take-review';
    dialog.setAttribute('aria-labelledby','take-heading');
    dialog.innerHTML=`<header><div><h2 id="take-heading">同屏对比</h2><span class="take-card-name"></span></div><button type="button" class="btn sm" data-op="close" aria-label="关闭对比">关闭</button></header>
      <div class="take-choices" aria-label="对比版本"><span>选 2 至 4 个版本</span></div>
      <div class="take-grid"></div>
      <div class="take-transport"><button class="btn sm" data-op="play">同步播放</button>
        <button class="btn sm" data-op="prev" aria-label="上一帧" title="上一帧">◀│</button><button class="btn sm" data-op="next" aria-label="下一帧" title="下一帧">│▶</button>
        <output class="take-clock"></output><input type="range" value="0" min="0" max="0" step="any" aria-label="同步播放位置"><span class="take-rate"></span></div>
      <details class="take-diffs"><summary>生成差异</summary><div></div></details>
      <section class="take-notes"><div class="take-detail"><strong class="take-target"></strong><button class="btn sm" data-op="reuse">复用到下一镜</button><button class="btn pr sm" data-op="promote">设为主素材</button></div>
        <div class="take-compose"><textarea rows="2" aria-label="画面批注" placeholder="为选中版本的当前画面写批注…"></textarea><div><button class="btn sm" data-op="save">保存批注</button><button class="btn sm" data-op="discard" hidden>放弃草稿</button></div></div>
        <div class="take-list" aria-label="此版本的批注"></div></section><div class="take-status" role="status"></div>`;
    const $=s=>dialog.querySelector(s), op=name=>$('[data-op="'+name+'"]');
    const range=$('input[type=range]'), grid=$('.take-grid'), input=$('textarea');
    const status=message=>{$('.take-status').textContent=message;};
    $('.take-card-name').textContent=card.title;

    function stamp(seconds){
      const ms=Math.round(Math.max(0,Number(seconds)||0)*1000);
      return String(Math.floor(ms/60000)).padStart(2,'0')+':'+String(Math.floor(ms/1000)%60).padStart(2,'0')+'.'+String(ms%1000).padStart(3,'0');
    }
    const duration=v=>Number.isFinite(v.duration)?v.duration:0;
    function master(){
      let leader=null;
      for(const v of players.values())if(!leader || duration(v)>duration(leader))leader=v;
      return leader;
    }
    function paintClock(){
      $('.take-rate').textContent=(sources[active].fps?'素材 ':'项目 ')+Number(stepRate().toFixed(2))+' fps';
      range.max=duration(master()||{});
      range.value=time;
      $('.take-clock').textContent=stamp(time)+' / '+stamp(range.max);
    }
    function seekVideo(v,t){
      if(!v.readyState || !duration(v))return;
      const target=Math.min(t,Math.max(0,duration(v)-0.00001));
      if(Math.abs(v.currentTime-target)>0.00001)v.currentTime=target;
    }
    function seek(t,allowLoading=false){
      const requested=Math.max(0,Number(t)||0);
      const waitingForMedia=allowLoading && [...players.values()].some(v=>!duration(v));
      time=waitingForMedia ? requested : Math.min(requested,duration(master()||{}));
      for(const v of players.values())seekVideo(v,time);
      paintClock();
    }
    function stop(align=true){
      epoch++;cancelAnimationFrame(raf);
      if(playing && align && master())time=master().currentTime;
      starting=playing=buffering=false;
      for(const v of players.values())v.pause();
      if(align)seek(time);
      op('play').textContent='同步播放';
    }
    function tick(){
      const leader=master();
      if(!playing || !leader)return;
      time=leader.currentTime;
      for(const v of players.values()){
        if(v===leader || v.ended || v.seeking)continue;
        if(time<duration(v) && Math.abs(v.currentTime-time)>0.065)seekVideo(v,time);
      }
      paintClock();
      if(leader.ended){stop();return;}
      raf=requestAnimationFrame(tick);
    }
    async function play(){
      if(playing || starting || buffering){stop();status('');return;}
      const leader=master();
      if(!leader || selected.size<2 || op('play').disabled)return;
      seek(time>=duration(leader)-0.001?0:time);
      const token=++epoch;
      starting=true;op('play').textContent='同步暂停';
      try{
        await Promise.all([...players.values()].filter(v=>time<duration(v)-0.00001).map(v=>v.play()));
        if(token!==epoch)return;
        starting=false;playing=true;tick();
      }catch(err){
        if(token===epoch){stop();status('播放未开始，请确认选中视频均可解码后重试。');}
      }
    }
    function noteTime(){
      const v=players.get(active);
      if(!v)return null;
      const frame=frames.get(v);
      return frame!==undefined && frame<=v.currentTime+0.001?frame:v.currentTime;
    }
    function updateControls(){
      const locked=busy || !!draft, enough=selected.size>=2;
      const available=players.size>0 && [...players.values()].every(v=>v.readyState>=1 && duration(v)>0);
      const current=players.get(active);
      for(const el of $('.take-choices').querySelectorAll('button')){
        const i=Number(el.dataset.choice), on=selected.has(i);
        el.setAttribute('aria-pressed',String(on));
        el.disabled=locked || (!on && selected.size===4) || (on && selected.size===1);
      }
      for(const tile of grid.children)tile.setAttribute('aria-pressed',String(Number(tile.dataset.tile)===active));
      op('play').disabled=range.disabled=op('prev').disabled=op('next').disabled=locked || !enough || !available || [...selected].some(i=>failed.has(i));
      op('save').disabled=busy || !input.value.trim() || !enough || failed.has(active) || !!current?.seeking || (current && current.readyState<2);
      op('reuse').disabled=locked || !sources[active].recipe?.prompt;
      op('reuse').title=sources[active].recipe?.prompt?'使用此版本的生成记录':'此素材缺少生成记录';
      op('promote').disabled=locked || !enough || sources[active].index===-1 || failed.has(active);
      op('discard').hidden=!draft;input.disabled=busy || !enough || failed.has(active);
      $('.take-target').textContent=sources[active].name+(draft && draft.at!==null?' · '+stamp(draft.at):'');
      paintClock();
    }
    function showNotes(){
      const list=$('.take-list');list.replaceChildren();
      const notes=(card.takeNotes||[]).filter(n=>n.key===sources[active].key).sort((a,b)=>(a.time??0)-(b.time??0));
      for(const note of notes){
        const row=document.createElement('button');row.className='take-note';row.type='button';
        const mark=document.createElement('time');mark.textContent=note.time===null?'图片':stamp(note.time);
        const text=document.createElement('span');text.textContent=note.text;row.append(mark,text);
        row.onclick=()=>{if(draft || busy)return;stop();if(note.time!==null)seek(note.time+0.0005,true);};
        list.append(row);
      }
    }
    function showDifferences(){
      const box=$('.take-diffs div'),summary=$('.take-diffs summary');box.replaceChildren();
      const [base,...rest]=[...selected].sort((a,b)=>a-b).map(i=>sources[i]);
      const label=s=>s.index===-1?'主素材':'备选 '+(s.index+1);
      let count=0,unknown=false;
      for(const s of rest){
        const title=document.createElement('strong');title.textContent=label(base)+' → '+label(s);box.append(title);
        if(!base.recipe || !s.recipe){
          unknown=true;const msg=document.createElement('p');
          msg.textContent=[base,s].filter(x=>!x.recipe).map(x=>label(x)+'缺少生成记录'+(x.model?'（'+x.model+'）':'')).join('；');box.append(msg);continue;
        }
        if(base.recipe.partial || s.recipe.partial){
          unknown=true;const msg=document.createElement('p');msg.textContent='旧记录仅包含部分生成设置。';box.append(msg);
        }
        const changes=GenerationRecipe.differences(base.recipe,s.recipe);count+=changes.length;
        if(!changes.length){const msg=document.createElement('p');msg.textContent='已记录的生成设置相同';box.append(msg);}
        for(const [key,before,after] of changes){
          const row=document.createElement('div');row.className='take-diff-row';
          const label=document.createElement('span');label.textContent=key;row.append(label);
          const pair=[Array.from(before),Array.from(after)];
          const shared=Math.min(pair[0].length,pair[1].length);
          let head=0,tail=0;
          while(head<shared && pair[0][head]===pair[1][head])head++;
          while(tail<shared-head && pair[0].at(-tail-1)===pair[1].at(-tail-1))tail++;
          for(const chars of pair){
            const cell=document.createElement('span'),mark=document.createElement('mark');
            const end=chars.length-tail;
            cell.title=chars.join('');
            cell.append((head>18?'…':'')+chars.slice(Math.max(0,head-18),head).join(''));
            const change=chars.slice(head,end);mark.textContent=change.length>240?change.slice(0,240).join('')+'…':change.join('');
            cell.append(mark,chars.slice(end,end+18).join('')+(tail>18?'…':''));row.append(cell);
          }
          box.append(row);
        }
      }
      summary.textContent='生成差异 · '+(rest.length?(count+' 项变化'+(unknown?' · 含未记录版本':'')):'再选一个版本');
    }
    function deactivate(v){
      if(!v)return;
      v.pause();v.removeAttribute('src');v.load();
    }
    function renderTiles(){
      stop(false);
      for(const [i,v] of players){if(!selected.has(i)){players.delete(i);frames.delete(v);deactivate(v);}}
      for(const el of [...grid.children])if(!selected.has(Number(el.dataset.tile)))el.remove();
      for(const i of [...selected].sort((a,b)=>a-b)){
        if(grid.querySelector('[data-tile="'+i+'"]'))continue;
        const src=sources[i],tile=document.createElement('button');
        tile.type='button';tile.className='take-tile';tile.dataset.tile=i;
        const caption=document.createElement('span');caption.className='take-caption';
        caption.textContent=(src.index===-1?'主素材':'备选 '+(src.index+1))+' · '+src.name;
        const el=document.createElement(src.video?'video':'img');
        const error=document.createElement('span');error.className='take-error';
        el.addEventListener('error',()=>{
          if(!tile.isConnected || !el.getAttribute('src'))return;
          failed.add(i);error.textContent='素材无法读取';stop();updateControls();
        });
        tile.onclick=()=>{if(!busy && !draft){active=i;showNotes();updateControls();}};
        if(src.video){
          el.muted=true;el.playsInline=true;el.preload='auto';players.set(i,el);
          el.addEventListener('loadedmetadata',()=>{seekVideo(el,time);updateControls();});
          el.addEventListener('waiting',()=>{
            if(!playing || el.seeking || el.ended)return;
            const t=master().currentTime;
            stop(false);buffering=true;seek(t);
            op('play').textContent='同步暂停';status('正在缓冲，所有版本已暂停');
            const token=epoch;
            const resume=()=>{
              if(!buffering || token!==epoch)return;
              if([...players.values()].every(v=>time>=duration(v) || (!v.seeking && v.readyState>=3))){
                buffering=false;status('');play();
              }else raf=requestAnimationFrame(resume);
            };
            raf=requestAnimationFrame(resume);
          });
          el.addEventListener('seeking',()=>{frames.delete(el);updateControls();});
          for(const event of ['seeked','loadeddata','canplay'])el.addEventListener(event,updateControls);
          if(!src.probed && /^file:/i.test(src.url) && window.dwDesktop?.takeFrameRate){
            src.probed=true;
            window.dwDesktop.takeFrameRate(src.url).then(fps=>{if(fps){src.fps=fps;if(dialog.open)paintClock();}}).catch(()=>{});
          }
          if(el.requestVideoFrameCallback){
            const observe=(_,meta)=>{
              if(players.get(i)!==el)return;
              frames.set(el,meta.mediaTime);el.requestVideoFrameCallback(observe);
            };
            el.requestVideoFrameCallback(observe);
          }
        }else{el.alt=src.name;}
        // Legacy card thumbnail handlers rewrite light-DOM video sources using the focused card.
        // Comparison players must keep the individual source selected for each pane.
        const picture=document.createElement('span');picture.className='take-picture';
        picture.attachShadow({mode:'open'}).append(el);
        el.style.cssText='display:block;width:100%;height:100%;object-fit:contain;pointer-events:none';
        tile.append(picture,caption,error);tile.style.order=i;grid.append(tile);
        el.src=src.url;
      }
      grid.dataset.count=selected.size;
      seek(time);showNotes();showDifferences();updateControls();
    }
    for(const [i,src] of sources.entries()){
      const button=document.createElement('button');button.type='button';button.className='btn sm';button.dataset.choice=i;
      button.textContent=src.index===-1?'主素材':'备选 '+(src.index+1);button.title=src.name;
      button.onclick=()=>{
        if(selected.has(i))selected.delete(i);else selected.add(i);
        if(!selected.has(active))active=selected.values().next().value;
        failed.delete(i);status(selected.size===1?'再选一个版本开始对比。':'');
        renderTiles();
      };
      $('.take-choices').append(button);
    }
    function step(by){
      stop();const fps=stepRate();
      seek(Math.max(0,(Math.round(time*fps)+by)/fps)+0.0005);
    }
    op('play').onclick=play;op('prev').onclick=()=>step(-1);op('next').onclick=()=>step(1);
    range.oninput=()=>{const value=range.value;stop(false);seek(value);};
    input.onfocus=()=>{if(playing || starting || buffering){stop();status('');}};
    input.oninput=()=>{
      if(!input.value.trim())draft=null;
      else if(!draft)draft={key:sources[active].key,at:noteTime()};
      updateControls();
    };
    op('discard').onclick=()=>{input.value='';draft=null;status('');updateControls();};
    async function persist(){
      if(curProject()!==project || CARDS[cardId]!==card)throw Error('当前项目或卡片已切换，请重新打开对比。');
      if(window.dwDesktop?.cardsSave){await window.__DW551_loading?.();await window.saveCardSnapshot(project);}
    }
    op('save').onclick=async()=>{
      if(!draft || !input.value.trim() || busy)return;
      const note={key:draft.key,time:draft.at,text:input.value.trim()};
      busy=true;updateControls();(card.takeNotes??=[]).push(note);
      try{
        await persist();draft=null;input.value='';showNotes();status('批注已保存');
      }catch(err){
        card.takeNotes=card.takeNotes.filter(n=>n!==note);status('保存失败 · '+err.message);
      }finally{busy=false;updateControls();}
    };
    op('promote').onclick=async()=>{
      if(busy || draft || selected.size<2)return;
      stop();busy=true;updateControls();
      try{
        const choice=window.cardReviewSources(card).find(item=>item.key===sources[active].key);
        if(curProject()!==project || CARDS[cardId]!==card || !choice)throw Error('素材已变化，请重新打开对比。');
        if(choice.index!==-1){
          const result=await window.__DW_promoteAlt289(cardId,choice.index);
          if(!result?.ok)throw Error(result?.error||'切换失败');
        }else await persist();
        dialog.close();
      }catch(err){status('主素材保存失败 · '+err.message);}
      finally{busy=false;updateControls();}
    };
    function close(){
      if(busy)return;
      if(draft){status('请先保存批注或放弃草稿。');input.focus();return;}
      dialog.close();
    }
    op('reuse').onclick=()=>{
      if(busy||draft)return;
      stop();
      if(ACT.reuseTake(cardId,sources[active].key))dialog.close();
    };
    op('close').onclick=close;
    dialog.oncancel=e=>{e.preventDefault();close();};
    const keydown=e=>{
      if(!dialog.open)return;
      if(e.key==='Escape'){e.preventDefault();e.stopImmediatePropagation();close();return;}
      if(e.target===input || e.target===range)return;
      if(e.code==='Space' && !op('play').disabled && (e.target===dialog || grid.contains(e.target) || e.target===op('play'))){
        e.preventDefault();e.stopImmediatePropagation();play();
      }else if(['ArrowLeft','ArrowRight'].includes(e.key) && !op('next').disabled){
        e.preventDefault();e.stopImmediatePropagation();step(e.key==='ArrowLeft'?-1:1);
      }
    };
    dialog.addEventListener('keydown',e=>e.stopPropagation());
    dialog.onclose=()=>{
      stop(false);window.removeEventListener('keydown',keydown,true);
      const all=[...players.values()];players.clear();all.forEach(deactivate);dialog.remove();
      document.querySelector('#v289_alts_zone [data-act="compareTakes"]')?.focus({preventScroll:true});
    };
    document.body.append(dialog);dialog.showModal();renderTiles();
    window.addEventListener('keydown',keydown,true);
  };
})();

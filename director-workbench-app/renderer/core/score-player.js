/*
 * 导演工作台 · Director Workbench (DWB)
 * Copyright (c) 2026 二次元bug
 * Repository: https://github.com/Jackiepph/director-workbench
 * License: PolyForm-Noncommercial-1.0.0 (Non-Commercial Open Source)
 */
'use strict';
window.DWScorePlayer=(()=>{
  const music=DWMusic;
  const mediaURL=path=>{
    const parts=String(path).replace(/\\/g,'/').split('/');
    if(parts[0]===''&&parts[1]===''&&parts[2])return 'file://'+parts.slice(2).map(encodeURIComponent).join('/');
    return 'file://'+(parts[0]?'/' : '')+parts.map((s,i)=>i===0&&/^[A-Za-z]:$/.test(s)?s:encodeURIComponent(s)).join('/');
  };
  function wait(video,event,signal){
    return new Promise((resolve,reject)=>{
      const clear=()=>{clearTimeout(timer);video.removeEventListener(event,ok);video.removeEventListener('error',bad);signal?.removeEventListener('abort',bad)};
      const ok=()=>{clear();resolve()},bad=()=>{clear();reject(signal?.reason||Error('画面读取失败，可重新关联原时间轴。'))};
      const timer=setTimeout(bad,12000);
      video.addEventListener(event,ok,{once:true});video.addEventListener('error',bad,{once:true});
      signal?.addEventListener('abort',bad,{once:true});if(signal?.aborted)bad()
    })
  }
  async function sheet(preview,task,signal){
    if(!preview?.path)throw Error('请先关联选区画面。');
    const video=document.createElement('video');
    video.muted=true;video.preload='auto';video.src=mediaURL(preview.path);
    try{
      await wait(video,'loadeddata',signal);
      const shots=task.source.shots;
      const count=Math.min(12,Math.max(3,shots.length,Math.ceil(task.duration/2)));
      const cols=count<5?2:count<10?3:4,w=video.videoWidth>=video.videoHeight?384:236,h=w===384?216:354;
      const out=document.createElement('canvas');out.width=w*cols;out.height=(h+26)*Math.ceil(count/cols);
      const g=out.getContext('2d');g.fillStyle='#10151e';g.fillRect(0,0,out.width,out.height);
      const scale=Math.min((w-4)/video.videoWidth,(h-4)/video.videoHeight),sw=scale*video.videoWidth,sh=scale*video.videoHeight;
      const times=shots.length>=count?Array.from({length:count},(_,i)=>shots[Math.round(i*(shots.length-1)/(count-1))]).map(q=>q.at+.45*(q.end-q.at)):
        shots.map(q=>q.at+.45*(q.end-q.at));
      while(times.length<count){
        const marks=[0,...times,task.duration];let slot=0;
        for(let i=1;i<=times.length;i++)if(marks[i+1]-marks[i]>marks[slot+1]-marks[slot])slot=i;
        times.splice(slot,0,(marks[slot]+marks[slot+1])/2)
      }
      for(const [i,t] of times.entries()){
        signal.throwIfAborted();
        video.currentTime=preview.start+t;await wait(video,'seeked',signal);
        const x=i%cols*w,y=Math.floor(i/cols)*(h+26);
        g.drawImage(video,x+(w-sw)/2,y+(h-sh)/2,sw,sh);
        g.font='14px Consolas,monospace';g.fillStyle='#80f2df';g.fillText('+'+t.toFixed(3)+' s',x+10,y+h+17)
      }
      return out.toDataURL('image/jpeg',.82)
    }finally{video.removeAttribute('src');video.load()}
  }
  function time(t){
    const ms=Math.round(Math.max(0,t)*1000),two=x=>String(x).padStart(2,'0');
    return two(Math.floor(ms/60000))+':'+two(Math.floor(ms/1000)%60)+'.'+String(ms%1000).padStart(3,'0')
  }
  const cache=new WeakMap();
  function notesFor(c){if(!cache.has(c))cache.set(c,music.compose(c));return cache.get(c)}
  let root,task,song,pos=0,token=0,raf=0,graph=null,pending=false,observer,video,start=0,fail,original=false;
  const tr=s=>window.DW_I18N?.t(s)||s;
  const get=id=>root?.querySelector('[data-score-el="'+id+'"]');
  function draw(){
    const canvas=get('notes');
    if(!canvas)return;
    const width=canvas.clientWidth,height=canvas.clientHeight,dpr=Math.min(2,devicePixelRatio||1);
    if(!width||!height)return;
    canvas.width=width*dpr;canvas.height=height*dpr;
    const g=canvas.getContext('2d'),css=getComputedStyle(root),ac=css.getPropertyValue('--ac').trim()||'#2ee6c8',b=css.getPropertyValue('--blue').trim()||'#74c0fc';
    g.scale(dpr,dpr);const x=t=>width*t/task.duration;
    g.fillStyle=css.getPropertyValue('--line2').trim()||'#7f8fae33';
    const period=[.25,.5,1,2,5,10,15,30].find(s=>x(s)>52)||30;
    for(let t=0;t<task.duration;t+=period)g.fillRect(Math.round(x(t)),0,1,height);
    if(!song)return;
    let index=0;
    for(const q of song.cues){
      const end=music.segmentEnd(song,index++),value=q.level*(q.dialogue?.5:1);
      g.fillStyle=q.dialogue?b:ac;g.globalAlpha=.095;g.fillRect(x(q.at),height*(1-value),x(end-q.at),height*value);
      g.globalAlpha=.38;g.fillRect(x(q.at),height*(1-value),x(end-q.at),1)
    }
    const notes=notesFor(song).filter(e=>e.tr===music.songLead(song)&&music.audible(song,e.tr));
    const lo=Math.min(...notes.map(n=>n.pitch),55),hi=Math.max(...notes.map(n=>n.pitch),72);
    for(const n of notes){
      const q=song.cues[music.segmentIndex(song,n.t)];
      g.fillStyle=q.dialogue?b:ac;g.globalAlpha=.25+.72*music.expression(song,n.t);
      g.beginPath();g.roundRect(x(n.t),5+(height-14)*(hi-n.pitch)/(hi-lo),Math.max(1,x(n.len)-1),4,1.5);g.fill()
    }
    if(music.hitGap(song)){g.globalAlpha=1;g.fillStyle='#f7b954';g.fillRect(x(song.hit),0,1.5,height)}
  }
  function now(){
    return graph?Math.max(graph.offset,Math.min(task.duration,graph.offset+graph.ctx.currentTime-graph.start)):pos
  }
  function clock(){
    if(!root?.isConnected)return;
    get('now').textContent=time(pos);get('needle').style.left=Math.min(99.95,100*pos/task.duration)+'%';
    get('bar').setAttribute('aria-valuenow',String(music.roundTime(pos)));
    if(video&&graph&&!video.hidden&&!video.seeking&&Math.abs(video.currentTime-start-pos)>.16)video.currentTime=start+pos
  }
  function controls(){
    if(!root)return;
    const button=get('play');if(!button)return;
    button.textContent=tr(pending?'取消启动':graph?'暂停':'试听');
    button.setAttribute('aria-pressed',String(!!graph));clock()
  }
  function pause(reset=false){
    ++token;pending=false;cancelAnimationFrame(raf);
    pos=reset?0:now();graph?.close();graph=null;
    if(video)video.pause();controls()
  }
  function frame(){
    if(!root?.isConnected||!graph){pause();return}
    pos=now();clock();if(pos>=task.duration){pause();return}
    raf=requestAnimationFrame(frame)
  }
  async function play(){
    if(!song||pending||graph)return;
    const ticket=++token,c=song;
    if(pos>=task.duration-.002)pos=0;
    pending=true;controls();
    try{
      const ctx=music.audioContext(),[buffers]=await Promise.all([music.prepare(c,notesFor(c)),ctx.resume(),dwDesktop.projectScore({kind:'stopDesk'})]);
      if(ticket!==token||!root?.isConnected)return;
      if(video&&!video.hidden&&Math.abs(video.currentTime-start-pos)>.02)video.currentTime=start+pos;
      graph=music.buildGraph(ctx,c,buffers,pos,false);pending=false;
      const delay=Math.max(0,1000*(graph.start-ctx.currentTime+(ctx.outputLatency||0)-.018));
      if(video&&!video.hidden)setTimeout(()=>{
        if(ticket!==token||!graph||!video)return;
        video.play().catch(()=>{if(ticket===token)fail('视频无法播放，仍可试听音乐。')})
      },delay);
      controls();raf=requestAnimationFrame(frame)
    }catch(e){if(ticket===token){pause();fail(e.message)}}
  }
  function seek(t){
    const resume=!!graph||pending;pause();pos=music.clamp(t,0,task.duration);
    if(video&&!video.hidden&&video.readyState)video.currentTime=start+pos;
    controls();if(resume&&pos<task.duration)play()
  }
  function attach(preview){
    if(!video||!preview?.path)return;
    start=preview.start||0;
    video.muted=!original;video.volume=.65;
    video.onloadeddata=()=>{
      if(!video||!video.isConnected)return;
      video.currentTime=start+pos;video.hidden=false;get('noFilm').hidden=true;
      if(graph)video.play().catch(()=>{})
    };
    video.onerror=()=>{if(video){video.hidden=true;get('noFilm').hidden=false;fail('画面读取失败，可重新关联原时间轴。')}};
    video.src=mediaURL(preview.path)
  }
  function bind(el,t,preview,report,resume=false){
    const prior=task?.id===t.id?now():0;unbind();
    root=el;task=t;song=t.versions[t.index]?.song;fail=report;pos=prior;
    video=get('video');attach(preview);get('original').checked=original;
    get('original').onchange=e=>{original=e.target.checked;video.muted=!original};
    const bar=get('bar');
    bar.onclick=e=>{const r=bar.getBoundingClientRect();seek(t.duration*(e.clientX-r.left)/r.width)};
    bar.onkeydown=e=>{const actions={ArrowLeft:()=>seek(pos-.5),ArrowRight:()=>seek(pos+.5),Home:()=>seek(0),End:()=>seek(t.duration)};
      if(actions[e.key]){e.preventDefault();e.stopPropagation();actions[e.key]()}};
    get('play').onclick=()=>graph||pending?pause():play();get('rewind').onclick=()=>seek(0);
    observer=new ResizeObserver(draw);observer.observe(get('notes'));draw();controls();if(resume)play()
  }
  function unbind(){
    pause();observer?.disconnect();observer=null;
    if(video){video.onloadeddata=video.onerror=null;video.removeAttribute('src');video.load();video=null}
    root=null;song=null;start=0
  }
  const active=()=>!!graph||pending;
  window.dwDesktop?.onStopScore?.(()=>pause());
  return {bind,unbind,play,pause,seek,active,draw,time,sheet,attach,notesFor};
})();

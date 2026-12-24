/*
 * 导演工作台 · Director Workbench (DWB)
 * Copyright (c) 2026 二次元bug
 * Repository: https://github.com/Jackiepph/director-workbench
 * License: PolyForm-Noncommercial-1.0.0 (Non-Commercial Open Source)
 */
/* The visualizer taps the final stereo signal on a parallel, output-free branch.
 * Only the transport calls frame(). No audio or animation loops run while stopped. */
const scoreScope = (() => {
  'use strict';
  const art=document.getElementById('art'),small=document.getElementById('miniScope');
  const panes=document.getElementById('previewPanes'),panel=document.getElementById('melodyPanel');
  const filmScope=document.getElementById('filmScope'),toggle=document.getElementById('toggleWave');
  const meter=document.getElementById('scoreMeter'),readout=document.getElementById('peakLevel');
  const reduce=matchMedia('(prefers-reduced-motion: reduce)');
  const count=2048, points=256;
  const left=new Float32Array(count),right=new Float32Array(count);
  const bins=new Float32Array(count/2),trace=new Float32Array(points+1);
  const clamp=(value,lo=0,hi=1)=>Math.max(lo,Math.min(hi,value));
  const smooth=(value,target,attack,release)=>value+(target-value)*(target>value?attack:release);
  let main,mini,palette,active=null,style=0,level=0,peak=0,low=0,high=0;
  let drift=0,lastFrame=-Infinity,lastText=-Infinity,still=false,held=false;

  // The split is a viewing preference. Keep it out of the score, undo and media transport.
  function setPreview(loaded,width,height) {
    toggle.hidden=!loaded;
    panel.hidden=!loaded || toggle.getAttribute('aria-pressed')!=='true';
    const ratio=width && height ? width/height : 16/9;
    panes.style.setProperty('--film-ratio',String(ratio));
    panes.classList.toggle('portrait',ratio<=1);
  }
  toggle.onclick=()=>{
    panel.hidden=!panel.hidden;
    toggle.setAttribute('aria-pressed',String(!panel.hidden));
    resize(style);
  };
  function connect(ctx,output) {
    const split=ctx.createChannelSplitter(2);
    const channels=[0,1].map(i=>{
      const tap=ctx.createAnalyser();
      tap.fftSize=count; tap.smoothingTimeConstant=.46;
      split.connect(tap,i,0);
      return tap;
    });
    output.connect(split);
    return {channels,rate:ctx.sampleRate,close(){
      split.disconnect();
      if(active===this) stop();
    }};
  }
  // Native playback reads the same 2048-sample window directly from the final
  // stereo mix. Connecting the media element to Web Audio would reintroduce
  // the very device clock this output path bypasses.
  function fromBuffer(buffer,media) {
    const samples=[buffer.getChannelData(0),buffer.getChannelData(1)];
    return {rate:buffer.sampleRate, samples,media,close(){if(active===this)stop()}};
  }
  function surface(el) {
    const {width:w,height:h}=el.getBoundingClientRect();
    if(w<1 || h<1)return null;
    const scale=Math.min(window.devicePixelRatio||1,2);
    const x=Math.round(w*scale),y=Math.round(h*scale);
    if(el.width!==x)el.width=x;
    if(el.height!==y)el.height=y;
    const g=el.getContext('2d');
    g.setTransform(x/w,0,0,y/h,0,0);
    return {g,w,h};
  }
  function resize(id) {
    style=id;
    const css=getComputedStyle(document.body);
    const color=name=>css.getPropertyValue('--'+name).trim();
    palette={wave:color('ac'),edge:color('blue'),center:color('scope-core'),grid:color('tx3')};
    // Only one large sweep is visible. Both views share the same samples and transport clock.
    const split=!panel.hidden;
    main=surface(split?filmScope:art); mini=surface(small);
    if(main) {
      const {g,w}=main;
      const copy=document.querySelector('.heroText');
      const end=split?0:clamp((copy.offsetLeft+copy.offsetWidth)/w,.32,.7);
      const tint=g.createLinearGradient(0,0,w,0);
      tint.addColorStop(0,'transparent');
      if(!split)tint.addColorStop(end-.02,'transparent');
      tint.addColorStop(end+.13,palette.edge);tint.addColorStop(Math.max(.79,end+.19),palette.wave);
      tint.addColorStop(1,split?'transparent':palette.edge);
      const glow=g.createLinearGradient(0,0,w,0);
      glow.addColorStop(end+.005,'transparent');
      glow.addColorStop(split ? .21 : Math.max(.64,end+.15),palette.center);
      glow.addColorStop(split ? .83 : 1,palette.wave);
      if(split)glow.addColorStop(1,'transparent');
      main.tint=tint;main.glow=glow;main.split=split;main.left=split?0:Math.max(.26,end-.12);
    }
    paint();
  }
  function read(tap,dt) {
    if(tap.samples){
      const end=Math.min(tap.samples[0].length,Math.round(tap.media.currentTime*tap.rate));
      const start=Math.max(0,end-count),pad=count-(end-start);
      left.fill(0,0,pad);right.fill(0,0,pad);
      left.set(tap.samples[0].subarray(start,end),pad);
      right.set(tap.samples[1].subarray(start,end),pad);
    }else{
      tap.channels[0].getFloatTimeDomainData(left);
      tap.channels[1].getFloatTimeDomainData(right);
    }
    let p=0,energy=0,l=0,r=0;
    for(let i=0;i<count;i++){
      const x=left[i],y=right[i];
      p=Math.max(p,Math.abs(x),Math.abs(y));
      l+=x*x; r+=y*y;
    }
    energy=Math.sqrt((l+r)/(count*2));
    peak=Math.max(p,peak*Math.exp(-dt/240));
    // Read the louder channel so hard panning or opposite phases cannot cancel the display.
    const samples=l>=r?left:right;
    let bass=0,air=0;
    if(tap.samples){
      // Estimate band energy with two one-pole filters on the PCM window.
      const lp=1-Math.exp(-2*Math.PI*170/tap.rate),hp=1-Math.exp(-2*Math.PI*1600/tap.rate);
      let base=samples[0],body=base;
      for(const x of samples){
        base+=lp*(x-base);body+=hp*(x-body);
        bass+=base*base;air+=(x-body)**2;
      }
      bass=Math.sqrt(bass/count);air=Math.sqrt(air/count);
    }else{
      tap.channels[l>=r?0:1].getFloatFrequencyData(bins);
      const step=tap.rate/count;
      for(let i=1;i<bins.length && i*step<10000;i++){
        if(i*step<170)bass=Math.max(bass,10**(bins[i]/20));
        if(i*step>1600)air=Math.max(air,10**(bins[i]/20));
      }
    }
    low=smooth(low,clamp(Math.sqrt(bass*9)),.58,.22);
    high=smooth(high,clamp(Math.sqrt(air*45)),.67,.27);
    level=smooth(level,clamp(Math.sqrt(energy*3.85)),.76,.22);
    const silent=p<.00002;
    if(silent && level<.004){level=low=high=peak=0;trace.fill(0);return;}
    drift+=dt*.001*(1.6+3.1*level+2.3*low)*level;
    // Align each sweep at a positive zero crossing. Average nearby samples to limit high-frequency flicker.
    let start=8;
    for(let i=8;i<470;i++)if(samples[i-1]<0&&samples[i]>=0){start=i;break;}
    for(let j=0;j<=points;j++){
      const i=start+j*6;
      const s=(samples[i-2]+samples[i-1]+samples[i]+samples[i+1]+samples[i+2])*.2;
      trace[j]=trace[j]*.35+.65*clamp(s*1.8/Math.max(.15,p),-1,1);
    }
  }
  function drawSmall() {
    if(!mini)return;
    const {g,w,h}=mini;
    g.clearRect(0,0,w,h);
    g.lineWidth=1;g.globalAlpha=.28;g.strokeStyle=palette.grid;
    g.beginPath();g.moveTo(0,h/2);g.lineTo(w,h/2);g.stroke();
    g.strokeStyle=palette.wave;g.globalAlpha=1;g.lineWidth=1.3;
    if(active){
      g.beginPath();
      for(let j=0;j<=points;j+=2)g.lineTo(w*j/points,h*(.5-trace[j]*level*.47));
      g.stroke();
    } else {
      g.lineCap='round';g.globalAlpha=.45;
      g.beginPath();
      for(let j=0;j<w;j+=4){g.moveTo(j,h/2-1.5);g.lineTo(j,h/2+1.5)}
      g.stroke();g.globalAlpha=1;
    }
  }
  const axis=new Float32Array(points+1),spread=new Float32Array(points+1);
  const taper=Float32Array.from({length:points+1},(_,j)=>Math.sin(Math.PI*j/points)**.72);
  function paint() {
    drawSmall();
    if(!main)return;
    const {g,w,h,tint,glow,left:x0,split}=main;
    const span=split?1:1.02-x0;
    g.clearRect(0,0,w,h);
    const live=!!active || (split && held);
    // Softer passages need a little extra height in the smaller film pane, silence stays flat.
    const amp=live?(split?Math.sqrt(level):level):.57;
    const phase=style*.65+drift;
    const radius=split?Math.min(h*.375,w*.41):Math.min(h*.41,w*.20);
    const edges=live?high:0,body=live?low:.31;
    const mid=h*(split ? .53 : .51);
    if(split){
      g.strokeStyle=palette.grid;g.globalAlpha=.2;g.lineWidth=1;
      g.beginPath();g.moveTo(0,mid);g.lineTo(w,mid);g.stroke();
    }
    // The mesh responds to bass, spectral brightness and RMS, the bright line follows the actual samples.
    for(let j=0;j<=points;j++) {
      const u=j/points,theta=u*13+phase;
      const envelope=split?taper[j]:clamp((u-.16)*2.05)*(.35+.65*Math.sin(Math.PI*u*.91));
      const shape=.52*Math.sin(theta)+.32*Math.sin(2.05*theta-phase*1.7)+.13*Math.cos(31*u+phase);
      axis[j]=mid+radius*envelope*amp*(shape*(.9+body*.33)+trace[j]*(.12+edges*.1));
      spread[j]=radius*envelope*amp*((.54+body*.34)*Math.cos(theta*.78+.42)+.17*Math.sin(28*u-phase));
    }
    g.lineJoin='round';g.lineCap='round';g.strokeStyle=tint;
    const ribbons=reduce.matches?12:26;
    for(let i=0;i<=ribbons;i++){
      const v=i/ribbons*2-1;
      g.beginPath();
      for(let j=0;j<=points;j+=2) {
        const u=j/points;
        const y=axis[j]+v*spread[j]+v*v*amp*radius*.22*Math.sin(u*21+v+phase)*(split?taper[j]:1);
        g.lineTo((x0+u*span)*w,clamp(y,h*.035,h*.965));
      }
      g.globalAlpha=(.18+.26*(1-Math.abs(v)))*(live?.66+.58*amp:.87);
      g.lineWidth=i%5===0?1.25:.85;g.stroke();
    }
    if(live){
      g.strokeStyle=glow;
      g.beginPath();
      for(let j=0;j<=points;j++) {
        const u=j/points;
        const y=axis[j]-trace[j]*amp*radius*.52*(split?taper[j]:1);
        g.lineTo((x0+u*span)*w,clamp(y,h*.025,h*.975));
      }
      g.globalAlpha=.13;g.lineWidth=4;g.stroke();
      g.globalAlpha=.92;g.lineWidth=1.5;g.stroke();
    }
    g.globalAlpha=1;
  }
  function frame(tap,now) {
    if(!tap || (document.hidden && window.DW_SCORE_HOST?.parked()))return;
    if(tap!==active){
      if(held)resetSignal();
      active=tap;meter.setAttribute('data-running','');
      lastFrame=lastText=-Infinity;still=false;
    }
    if(now-lastFrame<(reduce.matches?95:1000/40-1))return;
    const dt=Math.min(48,Math.max(0,now-lastFrame));lastFrame=now;
    read(tap,dt);
    if(now-lastText>=100 || !peak){
      const text=peak>.00002?(20*Math.log10(peak)).toFixed(1)+' dB':'−∞ dB';
      if(readout.textContent!==text)readout.textContent=text;
      lastText=now;
    }
    if(!still || level)paint();
    still=!level;
  }
  function resetSignal(){
    held=false;level=peak=low=high=drift=0;trace.fill(0);
  }
  // Pause holds just the sampled trace and ribbon parameters. Never keep an audio graph alive.
  function holdFrame(){
    held=!!active && !panel.hidden;
  }
  function clearFrame(){
    if(held){resetSignal();paint()}
  }
  function stop(){
    active=null;
    if(!held)resetSignal();
    meter.removeAttribute('data-running');readout.textContent='−∞ dB';
    paint();
  }
  return {connect,fromBuffer,frame,resize,setPreview,holdFrame,clearFrame};
})();

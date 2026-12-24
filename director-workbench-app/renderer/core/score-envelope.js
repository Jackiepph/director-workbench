/*
 * 导演工作台 · Director Workbench (DWB)
 * Copyright (c) 2026 二次元bug
 * Repository: https://github.com/Jackiepph/director-workbench
 * License: PolyForm-Noncommercial-1.0.0 (Non-Commercial Open Source)
 */
'use strict';
// A mix belongs to a timeline block. Its time origin stays at the start of the rendered WAV.
(function(){
  const ms=v=>Math.round(v*1000)/1000;
  const within=(v,limit)=>Number.isFinite(v)&&v>=0&&v<=limit;
  function valid(x,d){
    return !!x&&within(x.gain,2)&&within(x.fadeIn,d)&&within(x.fadeOut,d)&&x.fadeIn+x.fadeOut<=d+1e-7;
  }
  function values(x={}){
    return {gain:x.gain===undefined?1:x.gain,fadeIn:x.fadeIn===undefined?0:x.fadeIn,fadeOut:x.fadeOut===undefined?0:x.fadeOut};
  }
  function same(x,y){
    return !!x&&!!y&&x.gain===y.gain&&x.fadeIn===y.fadeIn&&x.fadeOut===y.fadeOut;
  }
  // When replacing a block with a shorter revision, preserve the proportions of its two ramps.
  function fit(x,d){
    const {gain,fadeIn,fadeOut}=values(x);
    const factor=d/Math.max(d,fadeIn+fadeOut);
    const start=ms(fadeIn*factor);
    return {gain:ms(gain),fadeIn:start,fadeOut:ms(Math.max(0,Math.min(d-start,fadeOut*factor)))};
  }
  function level(x,d,t){
    if(t<0||t>=d)return 0;
    return x.gain*Math.min(1,x.fadeIn?t/x.fadeIn:1,x.fadeOut?(d-t)/x.fadeOut:1);
  }
  const api=Object.freeze({valid,values,same,fit,level});
  if(typeof module!=='undefined'&&module.exports)module.exports=api;
  else window.DWScoreEnvelope=api;
})();

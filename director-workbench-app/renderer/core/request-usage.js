/*
 * 导演工作台 · Director Workbench (DWB)
 * Copyright (c) 2026 二次元bug
 * Repository: https://github.com/Jackiepph/director-workbench
 * License: PolyForm-Noncommercial-1.0.0 (Non-Commercial Open Source)
 */
'use strict';
(function(){
  function classify(url,method,body,mode,stage,feature){
    if(String(method).toUpperCase()!=='POST')return null;
    let path;try{path=new URL(url).pathname.toLowerCase();}catch{return null;}
    if(typeof body==='string')try{body=JSON.parse(body);}catch{return null;}
    const model=String(body?.model||(/\/diffusion$/.test(path)?'Midjourney':''));
    let kind;
    if(/chat\/completions|\/responses\/?$|text-generation/.test(path))kind='lang';
    else if(/video-generation|videos?\/generations|video-synthesis/.test(path))kind='video';
    else if(/speech|audio\/tts|text2audio/.test(path))kind='audio';
    else if(/images?\/generations|image-synthesis|text2image|\/diffusion$/.test(path))kind='image';
    else if(/multimodal-generation/.test(path))kind=/tts|audio/i.test(model)?'audio':/video|i2v|t2v/i.test(model)?'video':'image';
    if(!kind || !feature&&!['form','canvas'].includes(mode))return null;
    return {featureId:feature||mode+'.'+kind,modality:kind,model:model||'未知模型',stage:String(stage||'—')};
  }
  function result(meta,ok,usage,model,blocked=false){
    const p=Number(usage?.prompt_tokens||usage?.input_tokens)||0,c=Number(usage?.completion_tokens||usage?.output_tokens)||0;
    return {...meta,model:model||meta.model,ok,status:blocked?'blocked':ok?'ok':'error',promptTokens:p,completionTokens:c,totalTokens:Number(usage?.total_tokens)||p+c,ts:Date.now()};
  }
  if(typeof module!=='undefined'){module.exports={classify,result};return;}
  const mode=new URLSearchParams(location.search).get('mode'),native=window.fetch.bind(window);
  window.fetch=async function(input,init){
    const meta=classify(typeof input==='string'?input:input?.url,init?.method,init?.body,mode,window.__DW_API_CTX?.stage);
    if(!meta)return native(input,init);
    try{
      const response=await native(input,init);
      if(meta.modality==='lang'&&response.headers.get('content-type')?.includes('json')){
        response.clone().json().catch(()=>({})).then(j=>dwDesktop.reportApiUsage(result(meta,response.ok,j.usage,j.model)));
      }else dwDesktop.reportApiUsage(result(meta,response.ok));
      return response;
    }catch(e){dwDesktop.reportApiUsage(result(meta,false));throw e;}
  };
})();

/*
 * 导演工作台 · Director Workbench (DWB)
 * Copyright (c) 2026 二次元bug
 * Repository: https://github.com/Jackiepph/director-workbench
 * License: PolyForm-Noncommercial-1.0.0 (Non-Commercial Open Source)
 */
'use strict';
(function(){
  const protocol='OpenAI Responses';
  function headersFor(url){
    // 星驰配置指定的扩展头只发给该服务商。
    return new URL(url).origin==='https://api.xingchiapi.com'
      ? {'x-openai-actor-authorization':'local-image-extension'} : {};
  }
  function inputMessage(message){
    if(typeof message.content==='string')return {role:message.role,content:message.content};
    if(!Array.isArray(message.content))throw Error('消息缺少内容');
    const content=message.content.map(part=>{
      if(part.type==='text')return {type:message.role==='assistant'?'output_text':'input_text',text:part.text};
      if(part.type==='image_url')return {type:'input_image',image_url:part.image_url.url,detail:part.image_url.detail||'auto'};
      throw Error('Responses 暂不支持此消息内容：'+part.type);
    });
    return {role:message.role,content};
  }
  function bodyFor(chat){
    const body={model:chat.model,input:chat.messages.map(inputMessage),store:false,stream:false};
    const limit=chat.max_completion_tokens??chat.max_tokens;
    if(limit!=null)body.max_output_tokens=limit;
    const format=chat.response_format;
    if(format)body.text={format:format.type==='json_schema'?{...format.json_schema,type:'json_schema'}:format};
    return body;
  }
  function asCompletion(data){
    if(data.error || ['failed','cancelled','queued','in_progress'].includes(data.status)){
      throw Error(data.error?.message||'Responses 请求状态：'+data.status);
    }
    const text=(data.output||[]).filter(item=>item.type==='message' && (!item.role||item.role==='assistant'))
      .flatMap(item=>(item.content||[]).map(part=>part.type==='output_text'?part.text:part.type==='refusal'?part.refusal:'')).join('') || data.output_text;
    if(typeof text!=='string'||!text.trim())throw Error('Responses 未返回文本'+(data.incomplete_details?.reason?'：'+data.incomplete_details.reason:''));
    const usage=data.usage && {...data.usage,prompt_tokens:data.usage.input_tokens,completion_tokens:data.usage.output_tokens};
    const reason=data.incomplete_details?.reason;
    return {model:data.model,choices:[{message:{role:'assistant',content:text},finish_reason:reason==='max_output_tokens'?'length':reason||'stop'}],usage};
  }
  const wire={protocol,headersFor,bodyFor,asCompletion};
  if(typeof module!=='undefined' && module.exports){module.exports=wire;return;}
  window.responsesWire=wire;
  window.fetchProviderText=async function(provider,base,init){
    const endpoint=base+'/chat/completions';
    if(provider?.proto!==protocol)return fetch(endpoint,init);
    const url=base+'/responses',body=bodyFor(JSON.parse(init.body));
    const headers={...init.headers,...headersFor(url)};
    let data;
    if(window.dwDesktop?.httpJson && !init.signal){
      const r=await dwDesktop.httpJson({provider:provider.id,url,method:'POST',headers,body,featureId:init.dwFeature});
      if(!r.ok)throw Error(r.error||('HTTP '+r.status+' '+String(r.text||'').slice(0,300)));
      data=JSON.parse(r.text);
    }else{
      const response=await fetch(url,{...init,headers,redirect:'error',body:JSON.stringify(body)});
      if(!response.ok)return response;
      data=await response.json();
    }
    return Response.json(asCompletion(data));
  };
})();

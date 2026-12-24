/*
 * 导演工作台 · Director Workbench (DWB)
 * Copyright (c) 2026 二次元bug
 * Repository: https://github.com/Jackiepph/director-workbench
 * License: PolyForm-Noncommercial-1.0.0 (Non-Commercial Open Source)
 */
'use strict';
// Scoring is a single structured completion. Do not change the normal Agent or send
// provider-specific parameters to other OpenAI-compatible endpoints.
function configure(body,url,useResponses){
  if(useResponses || new URL(url).hostname!=='api.deepseek.com')return;
  body.response_format={type:'json_object'};
  body.max_tokens=Math.max(8192,body.max_tokens);
  if(/^deepseek-(?:flash|v4(?:\.\d+)?-(?:flash|pro)(?:-|$)|chat$)/i.test(body.model))
    body.thinking={type:'disabled'};
}
const isPlan=o=>!!o&&typeof o==='object'&&('style' in o||'duration' in o)&&('melody' in o||'cues' in o);
function finalText(value){
  if(typeof value==='string')return value;
  if(isPlan(value))return JSON.stringify(value);
  if(!Array.isArray(value))return '';
  return value.map(p=>{
    if(typeof p==='string')return p;
    if(!p||!['text','output_text','json','output_json',undefined].includes(p.type))return '';
    const part=p.text?.value??p.text??p.json;
    return typeof part==='string'?part:isPlan(part)?JSON.stringify(part):'';
  }).join('');
}
function decodeStream(raw){
  const chunks=[];
  let done=false,reason='',model,usage,thinking=false,blocked=false;
  for(const line of raw.split(/\r?\n/)){
    if(!line.startsWith('data:'))continue;
    const value=line.slice(5).trim();
    if(!value)continue;
    if(value==='[DONE]'){done=true;break}
    let event;
    try{event=JSON.parse(value)}catch{return {error:true}}
    if(event.error||event.type==='response.failed')return {error:true};
    if(event.response&&['response.completed','response.incomplete'].includes(event.type))return event.response;
    const choice=event.choices?.[0],part=choice?.delta||choice?.message;
    if(choice?.index>0)continue;
    if(event.type==='response.output_text.delta')chunks.push(finalText(event.delta));
    else chunks.push(finalText(part?.content??choice?.text));
    thinking ||= !!part?.reasoning_content;
    blocked ||= !!part?.refusal;
    reason=choice?.finish_reason||reason;
    model=event.model||model;usage=event.usage||usage;
  }
  return {model,usage,choices:[{message:{content:chunks.join(''),reasoning_content:thinking,refusal:blocked},
    finish_reason:reason||(done?'stop':'length')}]};
}
function completion(text){
  const raw=String(text||'').replace(/^\uFEFF/,'').trim();
  let data;
  try{data=JSON.parse(raw||'{}')}catch{
    if(/^data:\s*/m.test(raw))data=decodeStream(raw);
    // Allow a provider returning plain, fenced final JSON. Never forward a raw protocol envelope.
    else if(/^\x60{3}(?:json)?\s*\{/i.test(raw))data={content:raw};
    else data={unrecognized:!!raw};
  }
  if(data?.data?.choices||isPlan(data?.data))data=data.data;
  const choice=data?.choices?.[0],message=choice?.message||data?.message;
  const responseOutput=Array.isArray(data?.output)?data.output.filter(p=>p?.type==='message'&&(!p.role||p.role==='assistant')):[];
  const parts=responseOutput.flatMap(p=>Array.isArray(p.content)?p.content:[]);
  const reason=String(choice?.finish_reason||data?.incomplete_details?.reason||data?.finish_reason||data?.done_reason||'');
  const usage=data?.usage;
  const info={finishReason:reason,model:typeof data?.model==='string'?data.model:'',
    usage:usage?.input_tokens!=null?{...usage,prompt_tokens:usage.input_tokens,completion_tokens:usage.output_tokens}:usage};
  if(message?.refusal||/content_filter|safety|refusal/i.test(reason)||parts.some(p=>p?.type==='refusal')||
     Array.isArray(message?.content)&&message.content.some(p=>p?.type==='refusal'))
    return {...info,scoreIssue:'blocked'};
  if(data?.error||['failed','cancelled','queued','in_progress'].includes(data?.status))return {...info,scoreIssue:'failed'};
  if(data?.status==='incomplete')info.finishReason='length';
  const candidate=[message?.parsed,message?.content,choice?.text,choice?.delta?.content,
    data?.output_parsed,data?.output_text,parts,data?.content,data?.response,data];
  // Only use declared final answer fields. Never treat a model's reasoning or tool arguments as a score.
  let inlineReasoning=false;
  for(const value of candidate){
    let content=finalText(value).trim();
    while(/^<think>/i.test(content)){
      inlineReasoning=true;
      const end=content.search(/<\/think>/i);
      content=end<0?'':content.slice(end+8).trim();
    }
    if(content)return {...info,content};
  }
  const thinking=inlineReasoning||message?.reasoning_content||message?.reasoning||usage?.completion_tokens_details?.reasoning_tokens||
    usage?.output_tokens_details?.reasoning_tokens||data?.output?.some?.(o=>o?.type==='reasoning');
  const unknown=data?.unrecognized||(!choice&&!message&&!data?.output&&!Object.hasOwn(data||{},'content')&&
    !Object.hasOwn(data||{},'output_text')&&Object.keys(data||{}).length>0);
  return {...info,scoreIssue:thinking?'reasoning':unknown?'protocol':'empty'};
}
function scoreAnswer(result){
  const truncated=/length|max_(?:output_)?tokens/i.test(result.finishReason||'');
  const content=String(result.content||'').trim();
  if(result.scoreIssue==='blocked')throw Error('模型拒绝了这次请求。请修改配乐意图或检查附图。');
  if(result.scoreIssue==='failed')throw Error('服务商未完成请求，请检查模型设置后重试。');
  if(!content&&truncated)throw Error('模型达到单次输出上限，配乐 JSON 被截断。请缩短选区或切换模型。');
  if(result.scoreIssue==='reasoning')throw Error('模型只返回了推理，没有配乐正文。请重试或切换非思考模型。');
  if(result.scoreIssue==='protocol')throw Error('无法识别模型的回复格式，请检查 API 中心的接口协议。');
  if(!content)throw Error('模型返回了空正文。已保留原配乐，可重新生成或切换模型。');
  if(content.length>480000)throw Error('模型回复过长，请缩短选区。');
  return {text:content,truncated};
}
module.exports={configure,completion,scoreAnswer};

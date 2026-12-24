/*
 * 导演工作台 · Director Workbench (DWB)
 * Copyright (c) 2026 二次元bug
 * Repository: https://github.com/Jackiepph/director-workbench
 * License: PolyForm-Noncommercial-1.0.0 (Non-Commercial Open Source)
 */
'use strict';
const http=require('node:http');
const https=require('node:https');
const {randomUUID}=require('node:crypto');
const {AsyncLocalStorage}=require('node:async_hooks');
const {setTimeout:delay}=require('node:timers/promises');

const aborted=()=>Object.assign(Error('请求已取消'),{code:'ABORT_ERR'});
const context=new AsyncLocalStorage();

function createGateway({concurrency=4,retries=3,backoff=250}={}) {
  const limit=Math.max(1,Math.min(64,Math.floor(Number(concurrency)||4)));
  const queue=[], requests=new Map(),owners=new Map();
  let active=0;
  function pump(){
    while(active<limit && queue.length){
      const job=queue.shift();
      job.signal?.removeEventListener('abort',job.cancel);
      active++;
      Promise.resolve().then(job.work).then(job.resolve,job.reject).finally(()=>{active--;pump();});
    }
  }
  function slot(signal,work){
    signal?.throwIfAborted();
    return new Promise((resolve,reject)=>{
      const job={work,resolve,reject,signal,cancel(){
        const at=queue.indexOf(job);
        if(at>=0)queue.splice(at,1);
        reject(aborted());
      }};
      signal?.addEventListener('abort',job.cancel,{once:true});
      queue.push(job);
      pump();
    });
  }
  function run({requestId=randomUUID(),scope='',owner},work){
    if(!requestId || typeof requestId!=='string' || requests.has(requestId))throw Error('请求 ID 无效或正在使用');
    const controller=new AbortController();
    const stop=()=>controller.abort(aborted());
    requests.set(requestId,{owner,scope,stop});
    if(owner?.once && !owners.has(owner)){
      const destroy=()=>{for(const r of requests.values())if(r.owner===owner)r.stop();};
      owner.once('destroyed',destroy);owners.set(owner,{count:0,destroy});
    }
    const group=owners.get(owner);
    if(group)group.count++;
    const signal=controller.signal;
    let onAbort;
    const cancelled=new Promise((_,reject)=>{
      onAbort=()=>reject(signal.reason);
      signal.addEventListener('abort',onAbort,{once:true});
    });
    const workPromise=context.run({signal,gateway},async()=>work(signal));
    const promise=Promise.race([workPromise,cancelled]).finally(()=>{
      signal.removeEventListener('abort',onAbort);
      requests.delete(requestId);
      if(group && --group.count===0){
        owner.removeListener('destroyed',group.destroy);
        owners.delete(owner);
      }
    });
    return {requestId,promise};
  }
  function cancel({requestId,scope}={},owner){
    let count=0;
    for(const [id,r] of requests){
      if(owner!==undefined && r.owner!==owner)continue;
      if(requestId ? id!==requestId : scope===undefined || r.scope!==scope)continue;
      r.stop();count++;
    }
    return {ok:true,count};
  }
  async function request(url,opts={},consume=bufferResponse){
    const signal=opts.signal || context.getStore()?.signal;
    for(let attempt=0;;attempt++){
      const result=await slot(signal,async()=>{
        const res=await openResponse(url,opts,signal);
        const status=res.statusCode;
        if((status===429 || status===503) && attempt<retries){
          const header=res.headers['retry-after'];
          const seconds=Number(header);
          const after=header==null?0:Number.isFinite(seconds)?seconds*1000:Date.parse(header)-Date.now();
          res.destroy();
          const interval=backoff*2**attempt;
          return {wait:Math.max(interval+Math.random()*interval*0.2,after||0)};
        }
        try{return {value:await consume(res)};}
        catch(error){res.destroy();throw error;}
      });
      if(Object.hasOwn(result,'value'))return result.value;
      let remaining=result.wait;
      while(remaining>0){
        const ms=Math.min(remaining,2**31-1);
        await delay(ms,undefined,{signal});
        remaining-=ms;
      }
    }
  }
  async function stream(url,options,onChunk){
    let terminal;
    await request(url,options,async res=>{
      const status=res.statusCode;
      if(status<200 || status>=300){const r=await bufferResponse(res);throw Object.assign(Error(r.buf.toString('utf8').slice(0,1024)||'HTTP '+status),{status});}
      let usage=null,finishReason='',complete=false,buffer='',data=[],event='';
      function dispatch(){
        if(!data.length){event='';return;}
        const raw=data.join('\n'),type=event;
        event='';data=[];
        if(raw==='[DONE]'){complete=true;return;}
        const packet=JSON.parse(raw),kind=packet.type||type,choice=packet.choices?.[0];
        if(kind==='error'||kind==='response.failed'||packet.error)throw Error(packet.error?.message||packet.response?.error?.message||'AI 流返回错误');
        usage=packet.usage || packet.response?.usage || usage;
        finishReason=choice?.finish_reason || finishReason;
        let delta=choice?.delta?.content || '',reasoning=choice?.delta?.reasoning_content || choice?.delta?.reasoning || '';
        if(kind==='response.output_text.delta' || kind==='response.refusal.delta')delta=packet.delta;
        if(/^response\.reasoning.*\.delta$/.test(kind))reasoning=packet.delta;
        if(kind==='response.completed' || kind==='response.incomplete'){
          complete=true;
          finishReason=packet.response?.incomplete_details?.reason || (kind==='response.completed'?'stop':'incomplete');
        }
        if(delta||reasoning)onChunk({delta,reasoning,done:false,ok:true,status,usage,finishReason});
      }
      function line(value){
        if(!value){dispatch();return;}
        const index=value.indexOf(':'),field=index<0?value:value.slice(0,index);
        const body=index<0?'':value.slice(index+1).replace(/^ /,'');
        if(field==='data')data.push(body);
        else if(field==='event')event=body;
      }
      res.setEncoding('utf8');
      for await(const chunk of res){
        buffer+=chunk;
        let pos;
        while((pos=buffer.search(/[\r\n]/))>=0){
          if(buffer[pos]==='\r' && pos===buffer.length-1)break;
          const width=buffer.startsWith('\r\n',pos)?2:1;
          line(buffer.slice(0,pos));buffer=buffer.slice(pos+width);
        }
        if(complete)break;
      }
      if(buffer && !complete)line(buffer.replace(/\r$/,''));
      dispatch();
      if(!complete && !finishReason)throw Error('AI 流提前结束');
      terminal={delta:'',reasoning:'',done:true,ok:true,status,usage,finishReason:finishReason||'stop'};
    });
    return terminal;
  }
  function openStream(url,options){
    // Deliver headers immediately, but hold the slot until the socket drains or the caller destroys it.
    return new Promise((resolve,reject)=>{
      request(url,options,res=>new Promise(done=>{
        res.once('close',done);
        res.once('end',done);
        resolve({status:res.statusCode,headers:res.headers,stream:res});
      })).catch(reject);
    });
  }
  const gateway={run,cancel,request,stream,openStream,abortAll(){for(const r of requests.values())r.stop();}};
  return gateway;
}

function openResponse(address,opts,signal,redirects=0){
  return new Promise((resolve,reject)=>{
    const url=new URL(address);
    if(!['https:','http:'].includes(url.protocol))throw Error('不支持的 URL 协议');
    const local=['localhost','127.0.0.1','[::1]'].includes(url.hostname);
    if(url.protocol==='http:' && !(local && opts.configuredOrigin===url.origin))throw Error('仅允许 HTTPS 或已配置的本机服务');
    const headers={'User-Agent':'DCTW/0.84.90 Electron',Accept:'application/json, */*',...opts.headers};
    let body=opts.body;
    if(body!=null){
      if(typeof body!=='string' && !Buffer.isBuffer(body))body=JSON.stringify(body);
      if(!headers['Content-Type'] && !headers['content-type'])headers['Content-Type']='application/json';
      headers['Content-Length']=Buffer.byteLength(body);
    }
    const req=(url.protocol==='http:'?http:https).request({
      protocol:url.protocol,
      hostname:url.hostname.replace(/^\[|\]$/g,''),
      ...(url.port?{port:Number(url.port)}:{}),
      path:url.pathname+url.search,
      method:opts.method||'GET',
      headers,
      signal
    },res=>{
      res.on('error',()=>{}); // The consumer attaches its iterator after headers arrive.
      if(opts.redirects && redirects<5 && [301,302,303,307,308].includes(res.statusCode) && res.headers.location){
        res.destroy();
        return resolve(openResponse(new URL(res.headers.location,url),{method:'GET',timeout:opts.timeout,redirects:true},signal,redirects+1));
      }
      resolve(res);
    });
    req.on('error',reject);
    req.setTimeout(Number(opts.timeout)||60000,()=>req.destroy(Error('请求超时')));
    req.end(body);
  });
}
async function bufferResponse(res){
  const chunks=[];
  for await(const chunk of res)chunks.push(chunk);
  return {status:res.statusCode,headers:res.headers,buf:Buffer.concat(chunks)};
}
const shared=createGateway({concurrency:process.env.DW_AI_CONCURRENCY});
const currentGateway=()=>context.getStore()?.gateway || shared;
async function dwRequest(address,opts={}){
  const url=new URL(address);
  if(url.protocol==='http:' && allowedHost(url.hostname))url.protocol='https:';
  const gateway=currentGateway(),options={...opts,redirects:true};
  return opts.stream?gateway.openStream(url,options):gateway.request(url,options);
}
function allowedHost(host){
  return ['aliyuncs.com','legnext.ai','deepseek.com'].some(domain=>host===domain || host.endsWith('.'+domain));
}
const currentSignal=()=>context.getStore()?.signal;
module.exports={createGateway,shared,currentGateway,currentSignal,dwRequest,allowedHost};

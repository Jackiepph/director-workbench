/*
 * 导演工作台 · Director Workbench (DWB)
 * Copyright (c) 2026 二次元bug
 * Repository: https://github.com/Jackiepph/director-workbench
 * License: PolyForm-Noncommercial-1.0.0 (Non-Commercial Open Source)
 */
'use strict';
const {shared,dwRequest,allowedHost:dwAllowedHost}=require('./ai-gateway');
module.exports=function registerAI({ipcMain,app,session,windows,requestWindow}){
  let dwLlmLangEnabled833 = true; // shipped default ON (v0.84.90)
  let dwLlmGesture833 = null; // { reason, until }
  const dwLlmBlockLog833 = [];

  function dwIsChatUrl833(urlStr) {
    try {
      const s = String(urlStr || '');
      return /\/responses\/?$/i.test(new URL(s).pathname) || /\/chat\/completions\b/i.test(s) || /\/compatible-mode\/[^?\s]*\/chat\b/i.test(s);
    } catch (_) { return false; }
  }
  function dwLlmAllowedNow833() {
    if (!dwLlmLangEnabled833) return false;
    if (!dwLlmGesture833) return false;
    if (dwLlmGesture833.until && Date.now() > dwLlmGesture833.until) {
      dwLlmGesture833 = null;
      return false;
    }
    return true;
  }
  function dwLogBlock833(tag, url) {
    try {
      const row = { t: Date.now(), tag: String(tag || ''), url: String(url || '').replace(/sk-[A-Za-z0-9._-]{8,}/g, 'sk-…').slice(0, 160) };
      dwLlmBlockLog833.push(row);
      if (dwLlmBlockLog833.length > 100) dwLlmBlockLog833.shift();
      console.info('[DW-LLM833-MAIN]', row.tag, row.url);
    } catch (_) {}
  }
  function dwInstallWebRequestGate833() {
    try {
      const filter = { urls: [
        '*://*/chat/completions*',
        '*://*/responses*',
        '*://*/*/responses*',
        '*://*/compatible-mode/*/chat*',
        '*://api.deepseek.com/*',
        '*://*.deepseek.com/*/chat/*'
      ] };
      const handler = (details, callback) => {
        try {
          const url = details && details.url || '';
          const isChat = dwIsChatUrl833(url) || (/api\.deepseek\.com/i.test(url) && /\/chat\b/i.test(url));
          if (!isChat) { callback({}); return; }
          /* FIX8421: require gesture; renderer now awaits dw:llm-gesture before fetch */
          if (!dwLlmAllowedNow833()) {
            dwLogBlock833('webRequest-BLOCK', url);
            callback({ cancel: true });
            return;
          }
          dwLogBlock833('webRequest-ALLOW', url);
          callback({});
        } catch (_) {
          callback({ cancel: true });
        }
      };
      try { session.defaultSession.webRequest.onBeforeRequest(filter, handler); } catch (e) { console.error('[dw] webRequest gate', e); }
    } catch (e) { console.error('[dw] install webRequest', e); }
  }
  ipcMain.handle('dw:llm-set-enabled', async (_e, on) => {
    const next833 = !!on;
    if (!next833) {dwLlmGesture833=null;shared.abortAll();}
    /* t277: 只在真正发生变化时写日志（渲染层启动重试会重复推送同一个值） */
    if (next833 !== dwLlmLangEnabled833) {
      dwLlmLangEnabled833 = next833;
      console.info('[DW-LLM833-MAIN] kill-switch →', next833 ? 'ON' : 'OFF');
    }
    return { ok: true, enabled: dwLlmLangEnabled833 };
  });
  ipcMain.handle('dw:llm-get-enabled', async () => ({ ok: true, enabled: !!dwLlmLangEnabled833 }));
  ipcMain.handle('dw:llm-gesture', async (_e, reason, ms) => {
    /* FIX8421: set gesture synchronously before return so awaited renderer fetch sees it */
    if (!dwLlmLangEnabled833) return { ok: false, enabled: false };
    const until = Date.now() + Math.max(1000, Number(ms) || 120000);
    dwLlmGesture833 = { reason: String(reason || 'user'), until, ok: true };
    return { ok: true, enabled: true, until };
  });
  ipcMain.handle('dw:llm-block-log', async () => ({ ok: true, enabled: !!dwLlmLangEnabled833, log: dwLlmBlockLog833.slice(-40) }));

  const { agentChat } = require('./agentChat');
  const { joinChatCompletionsUrl, providerBaseURL, DEFAULT_DEEPSEEK_BASE } = require('./providers');

  function dwLlmQuitCleanup835(why) {
    try {
      dwLlmGesture833 = null;
      console.info('[DW-LLM835-MAIN] quit cleanup ·', why || '', '· enabled=', !!dwLlmLangEnabled833);
    } catch (_) {}
  }

  try { app.on('before-quit', () => { try { dwLlmQuitCleanup835('before-quit'); } catch (_) {} }); } catch (_) {}
  try { app.on('will-quit', () => { try { dwLlmQuitCleanup835('will-quit'); } catch (_) {} }); } catch (_) {}
  try { app.on('window-all-closed', () => { try { dwLlmQuitCleanup835('window-all-closed'); } catch (_) {} }); } catch (_) {}
  try {
    try { ipcMain.removeHandler('dw:llm-quit-cleanup'); } catch (_) {}
    ipcMain.handle('dw:llm-quit-cleanup', async () => { dwLlmQuitCleanup835('ipc'); return { ok: true }; });
  } catch (_) {}


  const responsesWire=require('../renderer/core/responses-wire');
  async function configuredTextProvider(base,provider,model){
    if(!base || !windows.main || windows.main.isDestroyed())return null;
    const candidates=await requestWindow(windows.main,'providers');
    const requested=String(base).replace(/\/+$/,'');
    const matches=candidates.filter(p=>p.base===requested);
    const id=typeof provider==='string'?provider:provider?.id;
    if(id)return matches.find(p=>p.id===id);
    const byModel=matches.filter(p=>p.models?.includes(model));
    const choices=byModel.length?byModel:matches;
    if(choices.some(p=>p.proto===responsesWire.protocol) && choices.some(p=>p.proto!==responsesWire.protocol))throw Error('同一地址配置了多个协议，请指定服务商');
    return choices[0];
  }

  // 主进程发 JSON 请求（仅 aliyuncs.com），避免渲染进程 CORS
  const requestUsage=require('../renderer/core/request-usage');
  function emitUsage(entry){if(windows.main&&!windows.main.isDestroyed())windows.main.webContents.send('dw:api-usage-entry',entry);}
  ipcMain.on('dw:api-usage-report',(e,entry)=>{if([windows.canvas,windows.form,windows.api].some(w=>w?.webContents===e.sender))emitUsage(entry);});
  async function meteredRequest(event,req,run){
    const mode=event.sender===windows.canvas?.webContents?'canvas':event.sender===windows.form?.webContents?'form':null;
    const stage=req?.stage||windows.apiContext[mode]?.stage;
    const meta=requestUsage.classify(req?.url||'http://local/chat/completions',req?.method||'POST',req?.body||req,mode,stage,req?.featureId);
    const r=await run(event,req);
    if(meta){let data=r||{};if(r?.text&&meta.modality==='lang')try{data=JSON.parse(r.text);}catch{} emitUsage(requestUsage.result(meta,!!r?.ok,data.usage,data.model,r?.sent===false));}
    return r;
  }
  for(const channel of ['dw:http-json','dw:fetch-json'])ipcMain.handle(channel,(e,req)=>tracked(e,req,handleHttpJson));
  const handleHttpJson=async (_e, req) => {
    try {
      req = req || {};
      const u = new URL(String(req.url || ''));
      if(_e.sender===windows.main?.webContents && req.method==='GET' && u.pathname.endsWith('/models') && !u.search && !u.hash){
        const base=String(req.url).slice(0,-'/models'.length);
        const profile=await configuredTextProvider(base,req.provider);
        if(profile){
          const headers={...req.headers,...(profile.proto===responsesWire.protocol?responsesWire.headersFor(u.href):{})};
          return require('./httpJson').httpJson(u.href,{method:'GET',headers,timeout:8000,configuredOrigin:u.origin});
        }
      }
      // v0.84.90: never allow language chat via main-process bypass
      if (dwIsChatUrl833(u.toString())) {
        if (!dwLlmAllowedNow833()) {
          dwLogBlock833('http-json-BLOCK', u.toString());
          return { ok: false, sent:false, status: 0, error: '语言大模型已关闭或未授权' };
        }
        dwLogBlock833('http-json-ALLOW', u.toString());
      }
      const textWindow=[windows.main,windows.canvas,windows.form,windows.api].some(win=>win?.webContents===_e.sender);
      if(textWindow && req.method==='POST' && u.pathname.endsWith('/responses') && !u.search && !u.hash){
        const profile=await configuredTextProvider(u.href.slice(0,-'/responses'.length),req.provider);
        if(profile?.proto!==responsesWire.protocol)return {ok:false,sent:false,status:0,error:'请先为这个地址选择 OpenAI Responses 协议'};
        return require('./httpJson').httpJson(u.href,{method:'POST',headers:{...req.headers,...responsesWire.headersFor(u.href)},body:req.body,timeout:req.timeout,configuredOrigin:u.origin});
      }
      if(_e.sender===windows.main?.webContents && req.featureId==='split' && req.method==='POST' && u.pathname.endsWith('/chat/completions') && !u.search && !u.hash){
        const base=u.href.slice(0,-'/chat/completions'.length);
        const chat=typeof req.body==='string'?JSON.parse(req.body):req.body;
        const profile=await configuredTextProvider(base,req.provider,chat.model);
        if(profile){
          const opts={method:'POST',headers:req.headers,body:req.body,timeout:req.timeout,configuredOrigin:u.origin};
          if(profile.proto!==responsesWire.protocol)return require('./httpJson').httpJson(u.href,opts);
          const url=base+'/responses';
          const reply=await require('./httpJson').httpJson(url,{...opts,headers:{...req.headers,...responsesWire.headersFor(url)},body:responsesWire.bodyFor(chat)});
          if(!reply.ok)return {...reply,error:reply.error||reply.text};
          return {...reply,text:JSON.stringify(responsesWire.asCompletion(JSON.parse(reply.text)))};
        }
      }
      if(!dwAllowedHost(u.hostname))return {ok:false,sent:false,status:0,error:'主机不在允许列表：'+u.hostname};
      /* t245: GET /models probes must not hang past 8s even if renderer race fails */
      const _method = req.method || 'POST';
      const _isModels = /\/models\/?$/i.test(u.pathname||'') && String(_method).toUpperCase()==='GET';
      const _timeout = _isModels ? Math.min(Number(req.timeout)||8000, 8000) : (req.timeout || 60000);
      const r = await dwRequest(u.toString(), { method: _method, headers: req.headers || {}, body: req.body, timeout: _timeout });
      return { ok: r.status >= 200 && r.status < 300, status: r.status, text: r.buf.toString('utf8') };
    } catch (err) {
      return { ok: false, status: 0, error: String(err && err.message || err) };
    }
  };

  ipcMain.handle('dw:agent-chat',(e,req)=>tracked(e,req,handleAgentChat));
  const handleAgentChat=async (_e,payload,forScore=false)=>{
    try {
      payload = payload || {};
      if (!dwLlmLangEnabled833) {
        return { ok: false, status: 0, error: '语言大模型已关闭（kill-switch）', sent: false };
      }
      /* mark gesture so incidental dw:http-json / webRequest paths stay consistent */
      try {
        dwLlmGesture833 = { reason: 'dw:agent-chat', until: Date.now() + Math.max(60000, Number(payload.timeout) || 120000), ok: true };
      } catch (_) {}
      const base =
        (payload.baseURL != null && String(payload.baseURL)) ||
        (payload.base != null && String(payload.base)) ||
        providerBaseURL(payload.provider) ||
        '';
      const apiKey = String(payload.apiKey || payload.key || '').trim();
      const model = String(payload.model || '').trim();
      const profile=await configuredTextProvider(base,payload.provider,model);
      const configuredEndpoint=profile?.base;
      const messages = Array.isArray(payload.messages) ? payload.messages : null;
      if (!messages || !messages.length) {
        const text = String(payload.text || payload.message || '').trim();
        if (!text) return { ok: false, status: 0, error: 'messages 为空', sent: false };
        return agentChat({
          baseURL: base || DEFAULT_DEEPSEEK_BASE,configuredEndpoint,proto:profile?.proto,
          apiKey,
          model: model || undefined,
          messages: [{ role: 'user', content: text }],
          max_tokens: payload.max_tokens,
          temperature: payload.temperature,
          timeout: payload.timeout || 120000,
        });
      }
      return agentChat({
        baseURL: base,configuredEndpoint,proto:profile?.proto,forScore,
        apiKey,
        model: model || undefined,
        messages,
        max_tokens: payload.max_tokens != null ? payload.max_tokens : 1600,
        temperature: payload.temperature != null ? payload.temperature : 0.7,
        timeout: payload.timeout || 120000,
        provider: payload.provider,
      });
    } catch (err) {
      return { ok: false, status: 0, error: String(err && err.message || err), sent: false };
    }
  };
  ipcMain.handle('dw:assert-url-preview', async (_e, baseURL) => {
    try { return joinChatCompletionsUrl(baseURL); }
    catch (err) { return { ok: false, error: String(err && err.message || err) }; }
  });


  ipcMain.handle('dw:plib-rewrite', (event,req)=>shared.run({owner:event.sender,requestId:req?.requestId,scope:req?.scope},()=>rewrite(event,req)).promise);
  async function rewrite(event,{text,rule}={}){
    if(event.sender !== windows.library?.webContents || !windows.main || windows.main.isDestroyed())
      return {ok:false,error:'请从项目的提示词库发起改写'};
    if(!dwLlmLangEnabled833)return {ok:false,error:'请在首选项中开启语言模型调用'};
    if(typeof text!=='string' || !text.trim() || typeof rule!=='string')return {ok:false,error:'请先填写模板正文'};
    try{
      const creds=await requestWindow(windows.main,'libraryProfile');
      if(!creds)return {ok:false,error:'请在主窗口的 API 与模型设置中配置语言模型'};
      if(!dwLlmLangEnabled833)return {ok:false,error:'语言模型调用已关闭'};
      const profile=await configuredTextProvider(creds.baseURL,creds.provider,creds.model);
      const result=await agentChat({...creds,configuredEndpoint:profile?.base,proto:profile?.proto,messages:[
        {role:'system',content:rule+'\n保留 {{字段}} 占位符及其原名。'},
        {role:'user',content:text}
      ],max_tokens:4096,temperature:0.7,timeout:120000});
      emitUsage(requestUsage.result({featureId:'library',stage:creds.stage,model:creds.model,modality:'lang'},result.ok,result.usage,result.model,result.sent===false));
      return result.ok?{ok:true,content:result.content}:{ok:false,error:result.error||'改写失败'};
    }catch(error){return {ok:false,error:String(error.message||error)};}
  }

  async function tracked(event,req,handler){
    try{
      return await shared.run({owner:event.sender,requestId:req?.requestId,scope:req?.scope},
        ()=>meteredRequest(event,req,handler)).promise;
    }catch(error){return {ok:false,status:0,error:error.message};}
  }
  ipcMain.handle('dw:ai-cancel',(event,req)=>shared.cancel(req,event.sender));
  app.on('before-quit',()=>shared.abortAll());
  ipcMain.handle('dw:ai-stream-start',(event,req={})=>{
    const owner=event.sender;
    if(![windows.main,windows.form,windows.canvas].some(w=>w?.webContents===owner) || !dwLlmLangEnabled833)
      return {ok:false,error:'请在工作台开启语言模型调用'};
    try{
      const send=data=>{if(!owner.isDestroyed())owner.send('dw:ai-stream-chunk',{requestId:job.requestId,delta:'',reasoning:'',usage:null,finishReason:'',error:null,...data});};
      const job=shared.run({owner,requestId:req.requestId,scope:req.scope},async signal=>{
        const explicit=req.url?new URL(req.url):null;
        if(explicit && (explicit.search || explicit.hash || !/\/(chat\/completions|responses)$/.test(explicit.pathname)))throw Error('无效的流式接口地址');
        const base=explicit?explicit.href.replace(/\/(?:chat\/completions|responses)$/,''):req.baseURL || req.base || providerBaseURL(req.provider) || DEFAULT_DEEPSEEK_BASE;
        const url=new URL(base);
        const input=typeof req.body==='string'?JSON.parse(req.body):req.body || {model:req.model,messages:req.messages || [{role:'user',content:req.text || req.message}],max_tokens:req.max_tokens,temperature:req.temperature};
        const profile=await configuredTextProvider(base,req.provider,input.model);
        signal.throwIfAborted();
        if(!profile && !dwAllowedHost(url.hostname))throw Error('服务地址未经配置');
        if(explicit?.pathname.endsWith('/responses') && profile && profile.proto!==responsesWire.protocol)throw Error('所选服务商协议与请求地址不一致');
        const responses=profile?.proto===responsesWire.protocol || explicit?.pathname.endsWith('/responses');
        const address=base.replace(/\/+$/,'')+(responses?'/responses':'/chat/completions');
        const body=responses && !input.input?responsesWire.bodyFor(input):input;
        const key=req.apiKey || req.key;
        const headers={...req.headers,...(key?{Authorization:'Bearer '+key}:{}),...(responses?responsesWire.headersFor(address):{}),Accept:'text/event-stream'};
        return shared.stream(address,{method:'POST',headers,body:{...body,stream:true},signal,timeout:req.timeout,configuredOrigin:profile?url.origin:undefined},send);
      });
      job.promise.then(send,error=>send({ok:false,done:true,status:error.status || 0,error:error.message})).catch(()=>{});
      return {ok:true,requestId:job.requestId};
    }catch(error){return {ok:false,error:error.message};}
  });
  return {installWebRequestGate:dwInstallWebRequestGate833,languageEnabled:()=>dwLlmLangEnabled833,
    score:(sender,payload)=>tracked({sender},payload,(event,request)=>handleAgentChat(event,request,true))};
};

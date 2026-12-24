/*
 * 导演工作台 · Director Workbench (DWB)
 * Copyright (c) 2026 二次元bug
 * Repository: https://github.com/Jackiepph/director-workbench
 * License: PolyForm-Noncommercial-1.0.0 (Non-Commercial Open Source)
 */
'use strict';
/**
 * Agent 对话按选中的服务商协议发送并返回统一的文本和用量。
 * 空 base → 不发网络。
 */
const { joinChatCompletionsUrl, providerBaseURL, maskKey, DEFAULT_DEEPSEEK_MODEL } = require('./providers');
const { httpJson } = require('./httpJson');
const responses=require('../renderer/core/responses-wire');

/**
 * @param {{
 *   provider?: object,
 *   baseURL?: string,
 *   apiKey?: string,
 *   model?: string,
 *   messages: Array<{role:string, content:string}>,
 *   max_tokens?: number,
 *   temperature?: number,
 *   timeout?: number,
 * }} input
 */
async function agentChat(input) {
  input = input || {};
  const base =
    (input.baseURL != null && String(input.baseURL)) ||
    providerBaseURL(input.provider) ||
    '';
  const joined = joinChatCompletionsUrl(base);
  if (!joined.ok) {
    return {
      ok: false,
      status: 0,
      error: joined.error,
      sent: false,
      debug: { baseMasked: base ? '[set]' : '[empty]', key: maskKey(input.apiKey) },
    };
  }

  const apiKey = String(input.apiKey || '').trim();
  const useResponses=input.proto===responses.protocol;
  if(useResponses)joined.url=joined.base+'/responses';
  const verified=!!input.configuredEndpoint && input.configuredEndpoint===base.replace(/\/+$/,'');
  const local=verified && ['127.0.0.1','localhost','[::1]'].includes(new URL(joined.url).hostname);
  if (!apiKey && !local) {
    return {
      ok: false,
      status: 0,
      error: '未配置 API Key',
      sent: false,
      url: joined.url,
      debug: { key: '' },
    };
  }

  const model = String(input.model || DEFAULT_DEEPSEEK_MODEL).trim() || DEFAULT_DEEPSEEK_MODEL;
  const messages = Array.isArray(input.messages) ? input.messages : [];
  if (!messages.length) {
    return { ok: false, status: 0, error: 'messages 为空', sent: false, url: joined.url };
  }

  const body = {
    model,
    messages,
    max_tokens: input.max_tokens != null ? Number(input.max_tokens) : 512,
    temperature: input.temperature != null ? Number(input.temperature) : 0.7,
  };

  const scoring=input.forScore?require('./score-response'):null;
  if(scoring)scoring.configure(body,joined.url,useResponses);
  const res = await httpJson(joined.url, {
    method: 'POST',
    headers: {
      ...(apiKey?{Authorization:'Bearer '+apiKey}:{}),
      ...(useResponses?responses.headersFor(joined.url):{}),
    },
    body:useResponses?responses.bodyFor(body):body,configuredOrigin:verified?new URL(joined.url).origin:'',
    timeout: input.timeout || 90000,
  });

  if (!res.ok) {
    let detail = res.error || '';
    if (!detail && res.text) {
      detail = String(res.text).slice(0, 400);
      try {
        const j = JSON.parse(res.text);
        if (j.error && (j.error.message || j.error)) {
          detail = typeof j.error === 'string' ? j.error : String(j.error.message || JSON.stringify(j.error));
        }
      } catch (_) {}
    }
    return {
      ok: false,
      status: res.status || 0,
      error: res.status===403 && /仅支持编程客户端|第三方聊天客户端暂不支持/.test(detail)
        ? '服务商限制此接口只能由指定编程客户端使用。请联系服务商开通工作台可用的通用 API，或在对话框下方选择其他服务商。'
        : detail || '服务商未返回错误详情',
      sent: true,
      url: joined.url,
      debug: { key: maskKey(apiKey), model },
    };
  }

  if(scoring){
    const answer=scoring.completion(res.text);
    return {ok:!answer.scoreIssue,status:res.status,sent:true,url:joined.url,...answer,model:answer.model||model};
  }
  let content = '';
  let usage = null,finishReason='';
  let modelOut = model;
  try {
    const data = JSON.parse(res.text || '{}');
    const j = useResponses?responses.asCompletion(data):data;
    content =
      (j.choices && j.choices[0] && j.choices[0].message && j.choices[0].message.content) ||
      (j.choices && j.choices[0] && j.choices[0].text) ||
      '';
    /* t246: surface usage so renderer can record API用量 (Agent bypasses window.fetch) */
    finishReason=j?.choices?.[0]?.finish_reason||'';
    if (j && j.usage) usage = j.usage;
    if (j && j.model) modelOut = String(j.model);
  } catch (err) {
    if(useResponses)return {ok:false,status:res.status,sent:true,url:joined.url,error:err.message};
    content = String(res.text || '').slice(0, 2000);
  }

  return {
    ok: true,
    status: res.status,
    content: String(content || ''),
    usage: usage,
    model: modelOut,finishReason,
    sent: true,
    url: joined.url,
    debug: { key: maskKey(apiKey), model: modelOut },
  };
}

module.exports = { agentChat };

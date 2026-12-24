/*
 * 导演工作台 · Director Workbench (DWB)
 * Copyright (c) 2026 二次元bug
 * Repository: https://github.com/Jackiepph/director-workbench
 * License: PolyForm-Noncommercial-1.0.0 (Non-Commercial Open Source)
 */
'use strict';
/**
 * 主进程唯一 JSON HTTPS 出站。
 * 简单 allowlist；无 webRequest gesture 门纠缠。
 */
const {currentGateway}=require('./ai-gateway');
const { URL } = require('url');

const DEFAULT_ALLOW = [
  /^api\.deepseek\.com$/i,
  /(^|\.)deepseek\.com$/i,
];

function hostAllowed(hostname, extraAllow) {
  const host = String(hostname || '').toLowerCase();
  const list = (extraAllow && extraAllow.length) ? DEFAULT_ALLOW.concat(extraAllow) : DEFAULT_ALLOW;
  return list.some((re) => re.test(host));
}

function connectionError(host,err){
  const problems=[err,...(err?.errors||[]),err?.cause].filter(Boolean);
  const codes=[...new Set(problems.map(e=>e.code).filter(Boolean))];
  const reasons={
    ENOTFOUND:'域名解析失败',EAI_AGAIN:'域名解析暂时失败',ECONNREFUSED:'连接被拒绝',
    ENETUNREACH:'网络不可达',EHOSTUNREACH:'主机不可达',ETIMEDOUT:'连接超时',
    ECONNRESET:'连接被中断',CERT_HAS_EXPIRED:'服务端证书已过期',
    ERR_TLS_CERT_ALTNAME_INVALID:'证书与域名不匹配'
  };
  const detail=codes.map(c=>reasons[c]?reasons[c]+' ('+c+')':c).join('、')
    ||problems.map(e=>e.message).find(Boolean)||'连接失败';
  return host+' 未返回 HTTP 响应。'+detail+'。请检查服务地址和本机到该地址的网络连接。';
}

/**
 * @param {string} urlStr
 * @param {{ method?: string, headers?: object, body?: string|object, timeout?: number, allowHosts?: RegExp[] }} opts
 * @returns {Promise<{ ok: boolean, status: number, text?: string, error?: string, headers?: object }>}
 */
async function httpJson(urlStr, opts) {
  opts = opts || {};

  let u;
  try {
    u = new URL(String(urlStr || ''));
  } catch (e) {
    return { ok: false, status: 0, error: 'Invalid URL：' + (e && e.message ? e.message : String(e)) };
  }
  const configured=!!opts.configuredOrigin && opts.configuredOrigin===u.origin;
  const local=configured && ['localhost','127.0.0.1','[::1]'].includes(u.hostname);
  if (u.protocol === 'http:' && !local) {
    // 尖兵：对 allowlist 主机升级 https
    if (hostAllowed(u.hostname, opts.allowHosts)) u.protocol = 'https:';
  }
  if (u.protocol !== 'https:' && !(local && u.protocol==='http:')) {
    return { ok: false, status: 0, error: '仅允许 https，得到 ' + u.protocol };
  }
  if (!configured && !hostAllowed(u.hostname, opts.allowHosts)) {
    return { ok: false, status: 0, error: '主机不在 allowlist：' + u.hostname };
  }

  try {
    const r=await currentGateway().request(u,{...opts,method:opts.method || 'POST'});
    return {ok:r.status>=200 && r.status<300,status:r.status,text:r.buf.toString('utf8'),headers:r.headers};
  } catch(error) {
    return {ok:false,status:0,error:connectionError(u.host,error)};
  }
}
module.exports = {httpJson,hostAllowed,DEFAULT_ALLOW};

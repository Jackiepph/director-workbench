/*
 * 导演工作台 · Director Workbench (DWB)
 * Copyright (c) 2026 二次元bug
 * Repository: https://github.com/Jackiepph/director-workbench
 * License: PolyForm-Noncommercial-1.0.0 (Non-Commercial Open Source)
 */
'use strict';
/**
 * 统一 Provider：baseURL = baseURL || url；去尾斜杠。
 * 兼容旧 prefs 字段，不内置真实密钥。
 */

const DEFAULT_DEEPSEEK_BASE = 'https://api.deepseek.com/v1';
const DEFAULT_DEEPSEEK_MODEL = 'deepseek-chat';

function normalizeBaseURL(raw) {
  const s = String(raw == null ? '' : raw).trim();
  if (!s) return '';
  return s.replace(/\/+$/, '');
}

/** 从 provider 对象取统一 base（兼容 url / baseURL） */
function providerBaseURL(p) {
  if (!p || typeof p !== 'object') return '';
  return normalizeBaseURL(p.baseURL || p.url || '');
}

function ensureAbsoluteHttpUrl(urlStr) {
  const s = String(urlStr || '').trim();
  if (!s) return { ok: false, error: '空 URL' };
  let u;
  try {
    u = new URL(s);
  } catch (e) {
    return { ok: false, error: '非法 URL：' + (e && e.message ? e.message : 'Invalid URL') };
  }
  if (u.protocol !== 'https:' && u.protocol !== 'http:') {
    return { ok: false, error: '仅允许 http(s)，得到 ' + u.protocol };
  }
  return { ok: true, url: u };
}

/**
 * 拼 chat/completions 绝对地址。
 * 若 base 已以 /chat/completions 结尾则原样（规范化）返回。
 * 空 base → 失败，禁止相对路径。
 */
function joinChatCompletionsUrl(baseURL) {
  const base = normalizeBaseURL(baseURL);
  if (!base) {
    return { ok: false, error: 'Provider baseURL 为空：拒绝拼装相对路径 /chat/completions（防 Invalid URL）' };
  }
  let pathBase = base;
  if (/\/chat\/completions\/?$/i.test(pathBase)) {
    pathBase = pathBase.replace(/\/chat\/completions\/?$/i, '');
  }
  const abs = pathBase + '/chat/completions';
  const check = ensureAbsoluteHttpUrl(abs);
  if (!check.ok) {
    return { ok: false, error: check.error || '拼装后仍非绝对 URL', url: abs };
  }
  return { ok: true, url: check.url.toString(), base: pathBase };
}

function maskKey(key) {
  const k = String(key || '');
  if (!k) return '';
  if (k.length <= 8) return '***';
  return k.slice(0, 4) + '…' + k.slice(-4);
}

function defaultDeepseekProvider() {
  return {
    id: 'deepseek_main',
    name: 'DeepSeek',
    proto: 'OpenAI-compatible',
    baseURL: DEFAULT_DEEPSEEK_BASE,
    url: DEFAULT_DEEPSEEK_BASE,
    models: [DEFAULT_DEEPSEEK_MODEL, 'deepseek-flash', 'deepseek-v4-pro'],
  };
}

module.exports = {
  DEFAULT_DEEPSEEK_BASE,
  DEFAULT_DEEPSEEK_MODEL,
  normalizeBaseURL,
  providerBaseURL,
  ensureAbsoluteHttpUrl,
  joinChatCompletionsUrl,
  maskKey,
  defaultDeepseekProvider,
};

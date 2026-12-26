/*
 * 导演工作台 · Director Workbench (DWB)
 * Copyright (c) 2026 二次元bug
 * Repository: https://github.com/Jackiepph/director-workbench
 * License: PolyForm-Noncommercial-1.0.0 (Non-Commercial Open Source)
 */
'use strict';
/**
 * 导演工作台 · 远程公告与版本检测主进程模块
 * - 零服务器成本：直接读取 GitHub 仓库根目录 notice.json（自动回退 jsDelivr 全球加速 CDN）
 * - 4.5s 超时 + 断网静默降级，绝不阻塞启动、绝不弹窗报错
 * - 严格校验 URL 仅允许 https:// 或 http://
 */
const path = require('node:path');

const REPO_OWNER = 'Jackiepph';
const REPO_NAME = 'director-workbench';
const REPO_BRANCH = 'main';

function sanitizeNotice(raw) {
  if (!raw || typeof raw !== 'object') return null;
  const id = String(raw.id || '').trim().slice(0, 80);
  const title = String(raw.title || '').trim().slice(0, 120);
  if (!id || !title) return null;
  const bodyRaw = Array.isArray(raw.body) ? raw.body : (typeof raw.body === 'string' ? raw.body.split(/\r?\n/) : []);
  const body = bodyRaw.map(s => String(s || '').trim()).filter(Boolean).slice(0, 20);
  const actions = Array.isArray(raw.actions)
    ? raw.actions
        .filter(a => a && typeof a.label === 'string' && typeof a.url === 'string' && /^https?:\/\//i.test(a.url.trim()))
        .slice(0, 4)
        .map(a => ({ label: a.label.trim().slice(0, 48), url: a.url.trim().slice(0, 512) }))
    : [];
  return {
    id,
    title,
    level: ['info', 'update', 'important'].includes(raw.level) ? raw.level : 'info',
    latestVersion: String(raw.latestVersion || '').trim().slice(0, 32),
    publishedAt: String(raw.publishedAt || '').trim().slice(0, 32),
    forceShow: Boolean(raw.forceShow),
    body,
    actions
  };
}

async function fetchJsonWithTimeout(url, timeoutMs = 4500) {
  const ctrl = new AbortController();
  const timer = setTimeout(() => ctrl.abort(), timeoutMs);
  try {
    const res = await fetch(url, {
      method: 'GET',
      cache: 'no-store',
      headers: { 'Accept': 'application/json', 'User-Agent': 'DirectorWorkbench-Notice/1.0' },
      signal: ctrl.signal
    });
    if (!res.ok) return null;
    const text = await res.text();
    return JSON.parse(text);
  } catch (_) {
    return null;
  } finally {
    clearTimeout(timer);
  }
}

module.exports = function registerNoticeIpc(services) {
  const { ipcMain } = services;
  let currentVersion = '1.37.0';
  try {
    currentVersion = require(path.join(__dirname, '..', 'package.json')).version || currentVersion;
  } catch (_) {}

  ipcMain.handle('dw:fetch-notice', async (_e, opts) => {
    const bust = Date.now();
    const hourBucket = Math.floor(bust / 3600000);
    const urls = [
      `https://raw.githubusercontent.com/${REPO_OWNER}/${REPO_NAME}/${REPO_BRANCH}/notice.json?t=${bust}`,
      `https://cdn.jsdelivr.net/gh/${REPO_OWNER}/${REPO_NAME}@${REPO_BRANCH}/notice.json?h=${hourBucket}`
    ];
    for (const url of urls) {
      const raw = await fetchJsonWithTimeout(url, opts?.timeoutMs || 4500);
      const notice = sanitizeNotice(raw);
      if (notice) {
        return {
          ok: true,
          currentVersion,
          notice,
          source: url.includes('jsdelivr') ? 'jsdelivr' : 'github-raw'
        };
      }
    }
    return { ok: false, offline: true, currentVersion, notice: null };
  });
};

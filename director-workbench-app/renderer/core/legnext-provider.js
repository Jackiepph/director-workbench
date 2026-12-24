/*
 * 导演工作台 · Director Workbench (DWB)
 * Copyright (c) 2026 二次元bug
 * Repository: https://github.com/Jackiepph/director-workbench
 * License: PolyForm-Noncommercial-1.0.0 (Non-Commercial Open Source)
 */
'use strict';

// The built-in MJ adapter always submits to Legnext. Never forward its key to an editable host.
const legnextProvider = (() => {
  const id = 'midjourney';
  const base = 'https://api.legnext.ai/api';
  const protocol = 'Legnext 专用';
  const matches = p => p?.id === id;
  const configuredKey = keys => String(keys?.midjourney || keys?.legnext || '').trim();
  function normalize(p) {
    if (!matches(p)) return;
    if (p.proto !== protocol || (p.baseURL || p.url) !== base) p.st = 'g';
    Object.assign(p, {proto:protocol, url:base, baseURL:base, baseUrl:base, kind:'image', modality:'图像', apiStyle:'legnext'});
  }

  // Preserve other providers, custom models, deletion flags and unrelated settings.
  function migrate(storage) {
    const prefs = JSON.parse(storage.getItem('dw_providers_v1') || 'null');
    const list = Array.isArray(prefs) ? prefs : prefs?.providers;
    const p = list?.find(matches);
    if (p) {
      const before = JSON.stringify(p);
      normalize(p);
      if (JSON.stringify(p) !== before) storage.setItem('dw_providers_v1', JSON.stringify(prefs));
    }
    const keys = JSON.parse(storage.getItem('dw_provider_keys_v1') || '{}') || {};
    const key = configuredKey(keys);
    if (key && (keys.midjourney !== key || keys.legnext !== key)) {
      keys.midjourney = keys.legnext = key;
      storage.setItem('dw_provider_keys_v1', JSON.stringify(keys));
    }
  }

  async function probe(key, desktop) {
    const fail = msg => ({ok:false, msg:'Midjourney · ' + msg});
    if (!key || /^[*•]+$/.test(key)) return {...fail('未配置 Legnext 密钥'), untested:true};
    const req = {provider:id, method:'GET', url:base+'/account/balance',
      headers:{Accept:'application/json', 'x-api-key':key}, timeout:7500};
    let timer;
    try {
      const response = await Promise.race([
        desktop.httpJson(req),
        new Promise(resolve => { timer = setTimeout(() => resolve({error:'timeout'}), req.timeout); })
      ]);
      const status = response?.status;
      if (status === 401 || status === 403) return fail('Legnext 鉴权失败 HTTP '+status+'，请检查密钥或权限');
      if (status === 429) return fail('Legnext 请求频繁，请稍后再试');
      if (!status) return fail(/timeout|超时/i.test(response?.error || '') ? 'Legnext 连接超时' : '无法连接 Legnext');
      if (!response.ok) return fail('Legnext HTTP '+status);
      let data;
      try { data = JSON.parse(response.text)?.data; } catch {}
      const credits = data?.available_credits ?? data?.available_points;
      if (credits == null || typeof credits === 'boolean' || !String(credits).trim() || !Number.isFinite(Number(credits))) {
        return fail('Legnext 返回异常，未能验证账户');
      }
      return {ok:true, msg:'Midjourney · Legnext 鉴权通过' + (Number(credits) <= 0 ? '，可用额度已用完' : '')};
    } catch {
      return fail('无法连接 Legnext，请检查网络');
    } finally {
      clearTimeout(timer);
    }
  }
  return {id, base, protocol, matches, normalize, migrate, configuredKey, probe};
})();

/*
 * 导演工作台 · Director Workbench (DWB)
 * Copyright (c) 2026 二次元bug
 * Repository: https://github.com/Jackiepph/director-workbench
 * License: PolyForm-Noncommercial-1.0.0 (Non-Commercial Open Source)
 */
/* 导演工作台 · Phase 1–3 运行时底座：幂等 DOM 写入 + rAF 渲染合并 + 轻量化 EventBus */
(function (root) {
  'use strict';
  if (root.DW_RUNTIME) return;

  const listeners = new Map();
  let renderPending = false;
  let renderWaiters = [];

  // Style batching: funnel dynamic style injections into 2 ordered <style> nodes
  // (before studio-theme.css for sync boot patches, end of head for lazy/post-theme overrides).
  const styleEntries = new Map();
  let anonStyleSeq = 0;
  let dirtySync = false;
  let dirtyLazy = false;
  let flushScheduled = false;
  let syncNode = null;
  let lazyNode = null;
  let bootClosed = false;

  if (root.document) {
    const closeBoot = () => { bootClosed = true; };
    if (root.document.readyState === 'complete' || root.document.readyState === 'interactive') {
      queueMicrotask(closeBoot);
    } else {
      root.document.addEventListener('DOMContentLoaded', closeBoot, { once: true });
    }
  }

  function ensureBucketNode(kind) {
    if (!root.document || !root.document.head) return null;
    if (kind === 'sync') {
      if (syncNode && syncNode.isConnected) return syncNode;
      syncNode = root.document.getElementById('dw_runtime_sync_css');
      if (!syncNode) {
        syncNode = root.document.createElement('style');
        syncNode.id = 'dw_runtime_sync_css';
        const anchor = root.document.body?.querySelector('link[href*="studio-theme.css"]') || root.document.head.querySelector('link[href*="studio-theme.css"]');
        if (anchor && anchor.parentNode) anchor.parentNode.insertBefore(syncNode, anchor);
        else root.document.head.appendChild(syncNode);
      }
      return syncNode;
    }
    if (lazyNode && lazyNode.isConnected) return lazyNode;
    lazyNode = root.document.getElementById('dw_runtime_lazy_css');
    if (!lazyNode) {
      lazyNode = root.document.createElement('style');
      lazyNode.id = 'dw_runtime_lazy_css';
      root.document.head.appendChild(lazyNode);
    }
    return lazyNode;
  }

  function flushStyles() {
    flushScheduled = false;
    if (dirtySync) {
      dirtySync = false;
      const node = ensureBucketNode('sync');
      if (node) {
        const parts = [];
        for (const e of styleEntries.values()) {
          if (e.mounted && e.bucket === 'sync' && e.css) parts.push(`/* ${e.id} */\n${e.css}`);
        }
        const next = parts.join('\n\n');
        if (node.textContent !== next) node.textContent = next;
      }
    }
    if (dirtyLazy) {
      dirtyLazy = false;
      const node = ensureBucketNode('lazy');
      if (node) {
        const parts = [];
        for (const e of styleEntries.values()) {
          if (e.mounted && e.bucket === 'lazy' && e.css) parts.push(`/* ${e.id} */\n${e.css}`);
        }
        const next = parts.join('\n\n');
        if (node.textContent !== next) node.textContent = next;
      }
    }
  }

  function markStyleDirty(bucket) {
    if (bucket === 'sync') dirtySync = true;
    else dirtyLazy = true;
    if (!flushScheduled) {
      flushScheduled = true;
      queueMicrotask(flushStyles);
    }
  }

  const rt = {
    setAttr(el, name, value) {
      if (!el) return false;
      const next = String(value == null ? '' : value);
      if (el.getAttribute(name) === next) return false;
      el.setAttribute(name, next);
      return true;
    },
    setText(el, value) {
      if (!el) return false;
      const next = String(value == null ? '' : value);
      if (el.textContent === next) return false;
      el.textContent = next;
      return true;
    },
    setClass(el, cls) {
      if (!el) return false;
      const next = String(cls || '');
      if (el.className === next) return false;
      el.className = next;
      return true;
    },
    setStyle(el, prop, value) {
      if (!el || !el.style) return false;
      const next = String(value == null ? '' : value);
      if (el.style[prop] === next) return false;
      el.style[prop] = next;
      return true;
    },
    setCssText(el, css, stampKey, stampVal) {
      if (!el || !el.style) return false;
      if (stampKey && el.dataset && el.dataset[stampKey] === String(stampVal)) return false;
      if (!stampKey && el.dataset && el.dataset.dwCssSig === css) return false;
      el.style.cssText = css;
      if (el.dataset) {
        if (stampKey) el.dataset[stampKey] = String(stampVal);
        else el.dataset.dwCssSig = css;
      }
      return true;
    },
    toggleClass(el, cls, force) {
      if (!el || !el.classList) return false;
      const has = el.classList.contains(cls);
      const want = force === undefined ? !has : !!force;
      if (has === want) return false;
      el.classList.toggle(cls, want);
      return true;
    },
    createStyleProxy() {
      const entry = {
        id: 'dw_anon_' + (++anonStyleSeq),
        explicitId: false,
        css: '',
        mounted: false,
        bucket: bootClosed ? 'lazy' : 'sync',
        attrs: Object.create(null)
      };
      const proxy = {
        __isDwStyleProxy: true,
        __entry: entry,
        style: Object.create(null),
        get id() { return entry.explicitId ? entry.id : ''; },
        set id(v) {
          const nid = String(v || '').trim();
          if (!nid) return;
          if (styleEntries.has(nid) && styleEntries.get(nid) !== entry) {
            // Re-point proxy to existing slot entry cleanly
            const prev = styleEntries.get(nid);
            entry.alias = prev;
            return;
          }
          if (entry.explicitId && styleEntries.get(entry.id) === entry) styleEntries.delete(entry.id);
          entry.id = nid;
          entry.explicitId = true;
          styleEntries.set(nid, entry);
        },
        get textContent() { return (entry.alias || entry).css; },
        set textContent(v) {
          const target = entry.alias || entry;
          const next = String(v == null ? '' : v);
          if (target.css === next) return;
          target.css = next;
          if (target.mounted) markStyleDirty(target.bucket);
        },
        get innerHTML() { return (entry.alias || entry).css; },
        set innerHTML(v) { proxy.textContent = v; },
        setAttribute(k, v) { entry.attrs[String(k)] = String(v); if (k === 'id') proxy.id = v; },
        getAttribute(k) { return entry.attrs[String(k)] ?? null; },
        remove() {
          const target = entry.alias || entry;
          target.mounted = false;
          if (target.explicitId) styleEntries.delete(target.id);
          markStyleDirty(target.bucket);
        }
      };
      styleEntries.set(entry.id, entry);
      return proxy;
    },
    mountStyle(node) {
      if (!node) return node;
      if (node.__isDwStyleProxy) {
        const target = node.__entry.alias || node.__entry;
        target.bucket = bootClosed ? 'lazy' : 'sync';
        if (!target.mounted) {
          target.mounted = true;
          styleEntries.set(target.id, target);
          if (target.css) markStyleDirty(target.bucket);
        }
        return node;
      }
      if (root.document && (root.document.head || root.document.documentElement)) {
        (root.document.head || root.document.documentElement).appendChild(node);
      }
      return node;
    },
    getStyle(id) {
      if (!id) return null;
      const e = styleEntries.get(String(id));
      if (e) {
        return {
          id: e.id,
          get textContent() { return e.css; },
          set textContent(v) {
            const next = String(v == null ? '' : v);
            if (e.css === next) return;
            e.css = next;
            if (e.mounted) markStyleDirty(e.bucket);
          },
          remove() { e.mounted = false; styleEntries.delete(e.id); markStyleDirty(e.bucket); }
        };
      }
      return (root.document && root.document.getElementById(String(id))) || null;
    },
    flushStyles,
    styleMetrics() {
      return {
        domStyleTags: root.document ? root.document.querySelectorAll('style').length : 0,
        batchedSlots: styleEntries.size,
        mountedSlots: [...styleEntries.values()].filter((e) => e.mounted).length
      };
    },
    scheduleRender(fn) {
      const target = typeof fn === 'function' ? fn : root.render;
      if (typeof target !== 'function') return Promise.resolve();
      return new Promise((resolve) => {
        renderWaiters.push(resolve);
        if (renderPending) return;
        renderPending = true;
        const flush = () => {
          renderPending = false;
          const waiters = renderWaiters.splice(0, renderWaiters.length);
          try { target(); } catch (e) { try { console.warn('[dw-runtime] render failed', e); } catch (_) {} }
          for (const done of waiters) done();
        };
        if (typeof root.requestAnimationFrame === 'function') root.requestAnimationFrame(flush);
        else setTimeout(flush, 16);
      });
    },
    on(event, fn) {
      if (!event || typeof fn !== 'function') return () => {};
      let set = listeners.get(event);
      if (!set) {
        set = new Set();
        listeners.set(event, set);
      }
      set.add(fn);
      return () => {
        set.delete(fn);
        if (set.size === 0) listeners.delete(event);
      };
    },
    emit(event, payload) {
      const set = listeners.get(event);
      if (!set || !set.size) return;
      for (const fn of Array.from(set)) {
        try { fn(payload); } catch (e) { try { console.warn('[dw-runtime] listener error', event, e); } catch (_) {} }
      }
    }
  };

  root.DW_RUNTIME = rt;
})(typeof window !== 'undefined' ? window : globalThis);

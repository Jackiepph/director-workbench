/*
 * 导演工作台 · Director Workbench (DWB)
 * Copyright (c) 2026 二次元bug
 * Repository: https://github.com/Jackiepph/director-workbench
 * License: PolyForm-Noncommercial-1.0.0 (Non-Commercial Open Source)
 */
(function (global) {
  'use strict';

  const fpsCache = new Map();
  const finite = (v, d = 0) => Number.isFinite(Number(v)) ? Number(v) : d;
  const clamp = (v, lo, hi) => Math.min(hi, Math.max(lo, v));
  const validFPS = v => finite(v) > 0 ? finite(v) : 24;
  const pad = n => String(n).padStart(2, '0');
  const copy = v => structuredClone(v);

  function secToFrame(sec, fps = 24) {
    return Math.max(0, Math.floor(finite(sec) * validFPS(fps) + 1e-6));
  }
  function frameToSec(frame, fps = 24) {
    return Math.max(0, Math.trunc(finite(frame))) / validFPS(fps);
  }
  function frameCenterSec(frame, fps = 24) {
    const f = Math.max(0, Math.trunc(finite(frame)));
    return (f + 0.5) / validFPS(fps);
  }
  function formatTC(sec, fps = 24) {
    const n = secToFrame(sec, fps), base = Math.max(1, Math.round(validFPS(fps)));
    const s = Math.floor(n / base);
    return [Math.floor(s / 3600), Math.floor(s / 60) % 60, s % 60, n % base].map(pad).join(':');
  }
  function defaultGrade() {
    return {
      revision: 1, inputSpace: 'Rec709', workingSpace: 'Rec709', outputSpace: 'Rec709',
      primary: { exposure: 0, contrast: 1, saturation: 1, temp: 0, tint: 0 },
      lut: { assetId: null, mix: 1 }, nodes: [], bypass: true
    };
  }
  function parseFPS(value) {
    if (typeof value === 'string' && value.includes('/')) {
      const [a, b] = value.split('/').map(Number);
      return finite(a / b);
    }
    return finite(value);
  }
  async function probeFPS(src) {
    if (fpsCache.has(src)) return fpsCache.get(src);
    const task = (async () => {
      const bridge = global.dwDesktop;
      for (const name of ['probeMedia', 'takeFrameRate']) {
        try {
          const r = await bridge?.[name]?.(src);
          const stream = r?.streams?.find?.(s => s.codec_type === 'video');
          for (const v of [r?.fps, r?.frameRate, r?.video?.fps, r?.avg_frame_rate,
            stream?.avg_frame_rate, stream?.r_frame_rate, r]) {
            const f = parseFPS(v);
            if (f > 0 && f <= 1000) return f;
          }
        } catch (_) {}
      }
      return 0;
    })();
    fpsCache.set(src, task);
    const result = await task;
    if (!result) fpsCache.delete(src);
    return result;
  }

  const VS = `#version 300 es
    out vec2 uv;
    void main(){
      vec2 p=vec2(float((gl_VertexID<<1)&2),float(gl_VertexID&2));
      uv=vec2(p.x,1.0-p.y);
      gl_Position=vec4(p*2.0-1.0,0.0,1.0);
    }`;
  const FS = `#version 300 es
    precision highp float;
    in vec2 uv;
    out vec4 color;
    uniform sampler2D u_video;
    uniform float u_exposure,u_contrast,u_saturation,u_temp,u_tint;
    uniform bool u_bypass;
    void main(){
      vec3 c=texture(u_video,uv).rgb;
      if(!u_bypass){
        c*=exp2(u_exposure);
        c+=vec3(u_temp*.1+u_tint*.05,-u_tint*.1,-u_temp*.1+u_tint*.05);
        c=(c-.5)*u_contrast+.5;
        c=mix(vec3(dot(c,vec3(.2126,.7152,.0722))),c,u_saturation);
      }
      color=vec4(clamp(c,0.0,1.0),1.0);
    }`;

  function createPlayer(stageEl, opts = {}) {
    if (!stageEl?.append || stageEl.nodeType !== 1) throw new TypeError('Invalid stageEl');
    const video = document.createElement('video'), canvas = document.createElement('canvas');
    const originalPosition = stageEl.style.position;
    const positioned = getComputedStyle(stageEl).position === 'static';
    if (positioned) stageEl.style.position = 'relative';
    video.playsInline = true;
    video.preload = 'metadata';
    video.controls = false;
    canvas.className = 'dw-sr-gl';
    for (const el of [video, canvas]) {
      Object.assign(el.style, { position: 'absolute', inset: '0', width: '100%',
        height: '100%', objectFit: 'contain', objectPosition: 'center', pointerEvents: 'none' });
    }
    canvas.style.display = 'none';
    stageEl.append(video, canvas);
    const listeners = new Map(), controller = new AbortController();
    const listen = (el, type, fn) => el.addEventListener(type, fn, { signal: controller.signal });
    let src = '', fps = validFPS(opts.fps), rate = 1, grade = defaultGrade();
    let loopIn = 0, loopOut = 0, loopOn = false, reverse = false, ready = false;
    let dead = false, generation = 0, raf = 0, rvfc = null, lastTick = 0;
    let mode = 'video', gl = null, program = null, texture = null, failed = false;
    let reverseTime = 0, lastTime = -1, pendingSeek = null, dirty = true;
    const uniforms = {}, shaders = [];
    const duration = () => Math.max(0, finite(video.duration));
    const time = () => Math.max(0, finite(video.currentTime));
    const playing = () => reverse || (!video.paused && !video.ended);
    function getState() {
      const t = time();
      return { src, time: t, frame: secToFrame(t, fps), fps, duration: duration(),
        width: video.videoWidth, height: video.videoHeight, playing: playing(), rate,
        volume: video.volume, muted: video.muted, loopIn, loopOut, loopOn, renderMode: mode, ready };
    }
    function on(event, fn) {
      if (dead || typeof fn !== 'function') return () => {};
      if (!listeners.has(event)) listeners.set(event, new Set());
      const set = listeners.get(event);
      set.add(fn);
      return () => set.delete(fn);
    }
    function emit(event, data = getState()) {
      if (dead) return;
      for (const fn of [...(listeners.get(event) || [])]) {
        try { fn(data); } catch (e) { console.error('[DW_MEDIA_ENGINE]', e); }
      }
    }
    const changed = () => emit('statechange');
    function show(next) {
      const previous = mode;
      mode = next;
      canvas.style.display = next === 'webgl2' ? 'block' : 'none';
      video.style.visibility = next === 'webgl2' ? 'hidden' : 'visible';
      if (previous !== mode) changed();
    }
    function releaseGL() {
      if (!gl) return;
      if (texture) gl.deleteTexture(texture);
      if (program) gl.deleteProgram(program);
      for (const s of shaders) gl.deleteShader(s);
      shaders.length = 0;
      program = texture = null;
    }
    function fallback() {
      failed = true;
      show('video-fallback');
      releaseGL();
    }
    function initGL() {
      gl = canvas.getContext('webgl2', { alpha: false, antialias: false, preserveDrawingBuffer: true });
      if (!gl) throw new Error('WebGL2 unavailable');
      program = gl.createProgram();
      for (const [type, source] of [[gl.VERTEX_SHADER, VS], [gl.FRAGMENT_SHADER, FS]]) {
        const shader = gl.createShader(type);
        shaders.push(shader);
        gl.shaderSource(shader, source);
        gl.compileShader(shader);
        if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(shader));
        gl.attachShader(program, shader);
      }
      gl.linkProgram(program);
      if (!gl.getProgramParameter(program, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(program));
      gl.useProgram(program);
      for (const key of ['exposure', 'contrast', 'saturation', 'temp', 'tint', 'bypass', 'video'])
        uniforms[key] = gl.getUniformLocation(program, 'u_' + key);
      texture = gl.createTexture();
      gl.bindTexture(gl.TEXTURE_2D, texture);
      for (const k of [gl.TEXTURE_MIN_FILTER, gl.TEXTURE_MAG_FILTER])
        gl.texParameteri(gl.TEXTURE_2D, k, gl.LINEAR);
      for (const k of [gl.TEXTURE_WRAP_S, gl.TEXTURE_WRAP_T])
        gl.texParameteri(gl.TEXTURE_2D, k, gl.CLAMP_TO_EDGE);
      gl.uniform1i(uniforms.video, 0);
    }
    function draw() {
      if (dead || failed || video.readyState < 2 || !video.videoWidth) return;
      dirty = false;
      try {
        if (!program) initGL();
        if (canvas.width !== video.videoWidth) canvas.width = video.videoWidth;
        if (canvas.height !== video.videoHeight) canvas.height = video.videoHeight;
        gl.viewport(0, 0, canvas.width, canvas.height);
        gl.useProgram(program);
        gl.bindTexture(gl.TEXTURE_2D, texture);
        gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, video);
        for (const [k, v] of Object.entries(defaultGrade().primary))
          gl.uniform1f(uniforms[k], finite(grade.primary[k], v));
        gl.uniform1i(uniforms.bypass, grade.bypass !== false ? 1 : 0);
        gl.drawArrays(gl.TRIANGLES, 0, 3);
        if (gl.isContextLost() || gl.getError() !== gl.NO_ERROR) throw new Error('WebGL draw failed');
        show('webgl2');
      } catch (_) { fallback(); }
    }
    listen(canvas, 'webglcontextlost', e => { e.preventDefault(); fallback(); });
    function seek(sec) {
      if (dead) return;
      const t = clamp(finite(sec), 0, duration() || Infinity);
      reverseTime = t;
      if (video.readyState < 1) { pendingSeek = t; return; }
      try { video.currentTime = t; dirty = true; } catch (e) { emit('error', e); }
    }
    function pause() {
      reverse = false; lastTick = 0; video.pause(); changed();
    }
    async function play() {
      if (dead || !src) return false;
      if (rate < 0) {
        video.pause(); reverse = true; lastTick = 0;
        reverseTime = time() || (loopOn ? loopOut : duration());
        changed(); return true;
      }
      reverse = false;
      const token = generation;
      try { await video.play(); return !dead && token === generation; }
      catch (e) {
        if (!dead && token === generation && e.name !== 'AbortError') emit('error', e);
        return false;
      }
    }
    function setRate(value) {
      const v = finite(value, 1), active = playing();
      if (!v) { pause(); return; }
      rate = Math.sign(v) * clamp(Math.abs(v), .25, 4);
      video.playbackRate = Math.abs(rate);
      if (active) void play();
      changed();
    }
    function stepFrame(delta = 1) {
      pause();
      const targetFrame = Math.max(0, secToFrame(time(), fps) + Math.trunc(finite(delta)));
      const d = duration();
      const targetSec = d > 0 ? clamp(frameCenterSec(targetFrame, fps), 0, Math.max(0, d - 0.001)) : frameCenterSec(targetFrame, fps);
      seek(targetSec);
    }
    function setLoop(a, b, enabled = true) {
      loopIn = Math.max(0, finite(a)); loopOut = Math.max(0, finite(b));
      loopOn = !!enabled && loopOut > loopIn; changed();
    }
    function tick(now) {
      if (dead) return;
      raf = requestAnimationFrame(tick);
      if (reverse && ready) {
        reverseTime -= (lastTick ? (now - lastTick) / 1000 : 0) * Math.abs(rate);
        if (reverseTime <= (loopOn ? loopIn : 0)) {
          if (loopOn) reverseTime = Math.min(loopOut, duration() || loopOut);
          else { reverseTime = 0; pause(); }
        }
        if (!video.seeking || !reverse) seek(reverseTime);
      } else if (loopOn && playing() && time() >= loopOut) seek(loopIn);
      lastTick = reverse ? now : 0;
      if (dirty || (!video.requestVideoFrameCallback && playing())) draw();
      if (lastTime !== time()) { lastTime = time(); emit('timeupdate'); }
    }
    function watchFrame() {
      if (dead || !video.requestVideoFrameCallback) return;
      rvfc = video.requestVideoFrameCallback(() => { rvfc = null; draw(); watchFrame(); });
    }
    function load(value, meta = {}) {
      if (dead) return;
      const token = ++generation;
      pause(); ready = false; pendingSeek = null; lastTime = -1;
      src = String(value ?? ''); fps = validFPS(parseFPS(meta?.fps) || opts.fps);
      show(failed ? 'video-fallback' : 'video');
      video.removeAttribute('src'); video.removeAttribute('crossorigin');
      if (/^(dwmedia:\/\/|https?:\/\/)/i.test(src)) video.crossOrigin = 'anonymous';
      if (src) video.src = src;
      video.load(); changed();
      if (src) void probeFPS(src).then(f => {
        if (!dead && token === generation && f > 0) { fps = f; changed(); emit('timeupdate'); }
      });
    }
    listen(video, 'loadedmetadata', () => {
      if (!src || video.readyState < 1) return;
      ready = true; dirty = true;
      if (pendingSeek !== null) { const t = pendingSeek; pendingSeek = null; seek(t); }
      emit('loaded'); changed(); emit('resize');
    });
    for (const name of ['loadeddata', 'seeked', 'resize'])
      listen(video, name, () => { dirty = true; draw(); if (name === 'resize') emit('resize'); });
    for (const name of ['play', 'pause', 'volumechange', 'durationchange', 'ratechange'])
      listen(video, name, changed);
    listen(video, 'ended', () => { if (loopOn && !reverse) { seek(loopIn); void play(); } else changed(); });
    listen(video, 'error', () => { ready = false; show(failed ? 'video-fallback' : 'video'); emit('error', video.error); changed(); });
    const observer = new ResizeObserver(() => emit('resize'));
    observer.observe(stageEl);
    function getVideoRect() {
      const W = stageEl.clientWidth, H = stageEl.clientHeight, vw = video.videoWidth, vh = video.videoHeight;
      if (!W || !H || !vw || !vh) return { x: 0, y: 0, w: 0, h: 0 };
      const scale = Math.min(W / vw, H / vh), w = vw * scale, h = vh * scale;
      return { x: (W - w) / 2, y: (H - h) / 2, w, h };
    }
    function captureFrameWithOverlay(overlay) {
      if (dead || video.readyState < 2 || !video.videoWidth) return null;
      try {
        draw();
        const out = document.createElement('canvas'), r = getVideoRect();
        out.width = video.videoWidth; out.height = video.videoHeight;
        const ctx = out.getContext('2d');
        ctx.drawImage(mode === 'webgl2' ? canvas : video, 0, 0, out.width, out.height);
        if (overlay && overlay.width && overlay.height && r.w && r.h) {
          const sx = overlay.width / stageEl.clientWidth, sy = overlay.height / stageEl.clientHeight;
          ctx.drawImage(overlay, r.x * sx, r.y * sy, r.w * sx, r.h * sy, 0, 0, out.width, out.height);
        }
        const url = out.toDataURL('image/png');
        return url.startsWith('data:image/png') ? url : null;
      } catch (_) { return null; }
    }
    function setGrade(value) {
      const g = copy(value || {}), d = defaultGrade();
      grade = { ...d, ...g, primary: { ...d.primary, ...g.primary }, lut: { ...d.lut, ...g.lut } };
      dirty = true; draw(); changed();
    }
    function destroy() {
      if (dead) return;
      dead = true; generation++; reverse = false;
      cancelAnimationFrame(raf);
      if (rvfc !== null) video.cancelVideoFrameCallback?.(rvfc);
      controller.abort(); observer.disconnect(); listeners.clear();
      video.pause(); video.removeAttribute('src'); video.load();
      releaseGL(); gl?.getExtension('WEBGL_lose_context')?.loseContext(); gl = null;
      canvas.remove(); video.remove();
      if (positioned && stageEl.style.position === 'relative') stageEl.style.position = originalPosition;
    }
    raf = requestAnimationFrame(tick); watchFrame();
    if (opts.src) load(opts.src, opts);
    return { load, play, pause, toggle: () => playing() ? pause() : play(), seek, stepFrame, setRate,
      setVolume: v => { video.volume = clamp(finite(v, 1), 0, 1); },
      setMuted: m => { video.muted = !!m; }, setLoop, setGrade, getGrade: () => copy(grade),
      getState, getVideoRect, captureFrameWithOverlay, on, destroy };
  }
  global.DW_MEDIA_ENGINE = Object.freeze({ formatTC, secToFrame, frameToSec, frameCenterSec, defaultGrade, createPlayer });
})(window);

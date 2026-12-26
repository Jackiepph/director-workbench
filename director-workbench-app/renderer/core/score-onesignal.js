/*
 * 导演工作台 · Director Workbench (DWB)
 * Copyright (c) 2026 二次元bug
 * Repository: https://github.com/Jackiepph/director-workbench
 * License: PolyForm-Noncommercial-1.0.0 (Non-Commercial Open Source)
 *
 * V7 ONE SIGNAL Unified Continuous Cinema Score Compiler (Pure Function, Zero DOM)
 * Architecture:
 *   4 Entry Points (Style 6 / ShotPlan / AI API & Agent / Reference DNA)
 *   -> Unified Director Cue Blueprint (at in seconds, mood, texture, joy, dialogue, silence)
 *   -> DWOneSignal.compile(song, opts)
 *   -> V4.1 Pure-Acoustic / Trailer-Epic / Modern-Hybrid 7-Track Performance Events
 */
(function (root) {
  'use strict';

  const PROFILES = Object.freeze({
    'pure-acoustic': {
      id: 'pure-acoustic',
      name: '纯原声电影',
      short: '纯原声电影',
      soundMode: 'acoustic',
      space: 20,
      desc: '100% 实录钢琴、毡琴、竖琴与双席室内乐弦乐（零跳弓、零电子音、零鼓机）'
    },
    'trailer-epic': {
      id: 'trailer-epic',
      name: '宣传片史诗',
      short: '宣传片史诗',
      soundMode: 'acoustic',
      space: 19,
      desc: '大气电影宣传片交响编制：原声弦乐与竖琴之上叠加圆号与克制影院定音鼓'
    },
    'modern-hybrid': {
      id: 'modern-hybrid',
      name: '现代流行',
      short: '现代流行',
      soundMode: 'hybrid',
      space: 21,
      desc: '现代电钢、宽广合成铺底、低音与轻律动鼓组，保留丝滑连奏脉搏'
    }
  });

  const PROFILE_IDS = Object.freeze(['pure-acoustic', 'trailer-epic', 'modern-hybrid']);
  const TEXTURES = Object.freeze(['normal', 'half', 'accel']);
  const TEXTURE_NAMES = Object.freeze({ normal: '流淌', half: '半速', accel: '加速' });

  // Strict VSCO-2 native golden-range caps (prevents pitch-shift artifacts & shrill AI strings!)
  const NATIVE_MAX = Object.freeze({
    piano: 81, soft: 81, harp: 81, cello: 64, viola: 71, violin: 76,
    brass: 64, flute: 76, drum: 60, tick: 86,
    epiano: 84, synthPad: 81, synthPluck: 84, bell: 84, subBass: 52, popLead: 84,
    kick: 48, snare: 52, rim: 52, hat: 54
  });

  const CRYSTAL_CUTOFF = Object.freeze({
    piano: 9600, soft: 5600, harp: 9800, cello: 3100, viola: 3450, violin: 3750,
    brass: 3200, flute: 4800, drum: 6800, tick: 9000,
    epiano: 9200, synthPad: 5200, synthPluck: 9400, bell: 10800, subBass: 900, popLead: 8600
  });

  const clamp = (x, a, b) => Math.min(b, Math.max(a, x));
  const r4 = (x) => Math.round(x * 10000) / 10000;
  const r3 = (x) => Math.round(x * 1000) / 1000;

  function mulberry32(seed) {
    let a = (seed >>> 0) || 20261235;
    return function () {
      a |= 0;
      a = (a + 0x6D2B79F5) | 0;
      let t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }

  function hashStr(str) {
    let h = 2166136261 >>> 0;
    const s = String(str || '');
    for (let i = 0; i < s.length; i++) {
      h ^= s.charCodeAt(i);
      h = Math.imul(h, 16777619) >>> 0;
    }
    return h >>> 0;
  }

  function accelTime(tStart, T, bpm0, bpm1, beatIdx) {
    const a = 0.5 * (bpm1 - bpm0) / Math.max(T, 0.05);
    const b = bpm0;
    const c = -60 * beatIdx;
    if (Math.abs(a) < 1e-9) return tStart + (60 * beatIdx) / bpm0;
    const disc = b * b - 4 * a * c;
    if (disc < 0) return tStart + T;
    return tStart + (-b + Math.sqrt(disc)) / (2 * a);
  }

  // ===========================================================================
  // 1. MULTI-GENRE THEME DNA LIBRARY (Fixed Musical Syntax, Fresh Per-Film Melody!)
  // ===========================================================================
  // Intervals relative to tonic (semitones) for rich cinematic 9th/add9 voicings
  const CHORD_TEMPLATES = {
    Iadd9:   { b: 0,  c: 12, n: [0, 4, 7, 14],  m: [7, 16],  h: [0, 7, 14, 16],  v: 12 },
    I_3:     { b: 4,  c: 12, n: [0, 4, 7, 12],  m: [7, 16],  h: [4, 7, 12, 16],  v: 12 },
    V_3:     { b: 7,  c: 11, n: [2, 7, 11, 14], m: [7, 14],  h: [2, 7, 11, 14],  v: 14 },
    Vadd9:   { b: 7,  c: 7,  n: [2, 7, 9, 11],  m: [7, 14],  h: [2, 9, 11, 14],  v: 14 },
    Vsus4:   { b: 7,  c: 7,  n: [0, 2, 7, 12],  m: [7, 12],  h: [0, 2, 7, 14],   v: 12 },
    vi9:     { b: 9,  c: 9,  n: [0, 4, 7, 11],  m: [4, 12],  h: [0, 4, 7, 11],   v: 12 },
    IVmaj9:  { b: 5,  c: 5,  n: [0, 4, 5, 9],   m: [5, 12],  h: [0, 5, 9, 16],   v: 12 },
    ii9:     { b: 2,  c: 14, n: [2, 5, 9, 16],  m: [5, 9],   h: [2, 9, 12, 16],  v: 14 },
    iii7:    { b: 4,  c: 11, n: [-1, 4, 7, 14], m: [7, 11],  h: [-1, 7, 11, 14], v: 14 },
    // Radiant Joy / Lydian Subdominant-Tonic Palette (e.g. bright G-Major lift from D Major!)
    I7dom:   { b: 0,  c: 12, n: [0, 4, 10, 14], m: [7, 16],  h: [0, 7, 10, 14],  v: 12 },
    JoyI:    { b: 5,  c: 12, n: [5, 9, 12, 14], m: [9, 12],  h: [5, 9, 12, 14],  v: 12 },
    JoyIV:   { b: -2, c: 5,  n: [2, 5, 12, 14], m: [5, 14],  h: [5, 10, 12, 17], v: 14 },
    JoyI3:   { b: 9,  c: 12, n: [5, 9, 12, 17], m: [12, 17], h: [5, 9, 12, 17],  v: 12 },
    Joyii:   { b: 7,  c: 14, n: [2, 5, 9, 14],  m: [10, 17], h: [2, 7, 9, 14],   v: 14 },
    // Minor / Dorian Dramatic Chords
    i9:      { b: 0,  c: 12, n: [0, 3, 7, 14],  m: [7, 15],  h: [0, 7, 14, 15],  v: 12 },
    bVImaj9: { b: 8,  c: 8,  n: [0, 3, 7, 10],  m: [8, 15],  h: [0, 8, 12, 15],  v: 12 },
    bVIIadd9:{ b: 10, c: 10, n: [2, 5, 10, 12], m: [5, 14],  h: [2, 10, 12, 14], v: 14 },
    iv9:     { b: 5,  c: 5,  n: [0, 5, 8, 15],  m: [5, 12],  h: [0, 5, 8, 15],   v: 12 },
    v7:      { b: 7,  c: 7,  n: [2, 7, 10, 14], m: [7, 14],  h: [2, 7, 10, 14],  v: 14 }
  };

  const THEME_WORLDS = {
    lyrical: {
      id: 'lyrical',
      label: '温暖电影大调',
      scale: [0, 2, 4, 7, 9, 11, 12, 14, 16, 17, 19],
      joyScale: [5, 7, 9, 12, 14, 16, 17, 19],
      progs: {
        comic:  ['Iadd9', 'V_3', 'vi9', 'IVmaj9', 'Iadd9', 'IVmaj9', 'ii9', 'Vadd9'],
        calm:   ['Iadd9', 'IVmaj9', 'I_3', 'ii9', 'Vsus4', 'vi9', 'IVmaj9', 'Vadd9'],
        wonder: ['Iadd9', 'IVmaj9', 'Vadd9', 'vi9', 'IVmaj9', 'I_3', 'ii9', 'I7dom'],
        grand:  ['Iadd9', 'V_3', 'vi9', 'IVmaj9', 'Iadd9', 'I_3', 'IVmaj9', 'Vadd9'],
        tense:  ['vi9', 'IVmaj9', 'ii9', 'iii7', 'IVmaj9', 'Vadd9', 'vi9', 'Vsus4'],
        climax: ['Iadd9', 'V_3', 'vi9', 'IVmaj9', 'ii9', 'I_3', 'IVmaj9', 'Vadd9'],
        warm:   ['Iadd9', 'V_3', 'vi9', 'IVmaj9', 'I_3', 'IVmaj9', 'ii9', 'Vadd9'],
        coda:   ['IVmaj9', 'Iadd9', 'Iadd9', 'Iadd9'],
        joy:    ['JoyI', 'I_3', 'JoyIV', 'JoyI3', 'JoyI', 'Joyii', 'I7dom', 'JoyI']
      }
    },
    suspense: {
      id: 'suspense',
      label: '悬疑张力小调',
      scale: [0, 2, 3, 5, 7, 8, 10, 12, 14, 15, 17, 19],
      joyScale: [3, 5, 7, 10, 12, 14, 15, 17],
      progs: {
        comic:  ['i9', 'bVImaj9', 'bVIIadd9', 'i9', 'iv9', 'bVImaj9', 'bVIIadd9', 'v7'],
        calm:   ['i9', 'iv9', 'bVImaj9', 'v7', 'i9', 'bVImaj9', 'iv9', 'v7'],
        wonder: ['i9', 'bVImaj9', 'bVIIadd9', 'iv9', 'bVImaj9', 'bVIIadd9', 'i9', 'v7'],
        grand:  ['i9', 'bVIIadd9', 'bVImaj9', 'bVIIadd9', 'iv9', 'bVImaj9', 'bVIIadd9', 'i9'],
        tense:  ['i9', 'iv9', 'bVImaj9', 'v7', 'i9', 'bVIIadd9', 'iv9', 'v7'],
        climax: ['i9', 'bVImaj9', 'bVIIadd9', 'iv9', 'bVImaj9', 'v7', 'bVIIadd9', 'i9'],
        warm:   ['bVImaj9', 'bVIIadd9', 'i9', 'iv9', 'bVImaj9', 'bVIIadd9', 'i9', 'i9'],
        coda:   ['bVImaj9', 'i9', 'i9', 'i9'],
        joy:    ['JoyI', 'I_3', 'JoyIV', 'JoyI3', 'JoyI', 'Joyii', 'I7dom', 'JoyI']
      }
    },
    scifi: {
      id: 'scifi',
      label: '星轨奇幻多利亚',
      scale: [0, 2, 3, 5, 7, 9, 10, 12, 14, 15, 17, 19],
      joyScale: [5, 7, 9, 12, 14, 16, 17, 19],
      progs: {
        comic:  ['i9', 'IVmaj9', 'bVIIadd9', 'i9', 'i9', 'IVmaj9', 'bVIIadd9', 'v7'],
        calm:   ['i9', 'IVmaj9', 'i9', 'bVIIadd9', 'iv9', 'IVmaj9', 'bVIIadd9', 'i9'],
        wonder: ['i9', 'IVmaj9', 'bVIIadd9', 'Iadd9', 'IVmaj9', 'i9', 'bVIIadd9', 'Vadd9'],
        grand:  ['Iadd9', 'bVIIadd9', 'IVmaj9', 'Iadd9', 'vi9', 'IVmaj9', 'bVIIadd9', 'Vadd9'],
        tense:  ['i9', 'bVIIadd9', 'iv9', 'v7', 'i9', 'bVImaj9', 'bVIIadd9', 'v7'],
        climax: ['Iadd9', 'bVIIadd9', 'IVmaj9', 'vi9', 'IVmaj9', 'Iadd9', 'bVIIadd9', 'Vadd9'],
        warm:   ['Iadd9', 'IVmaj9', 'vi9', 'Vadd9', 'IVmaj9', 'Iadd9', 'ii9', 'Vadd9'],
        coda:   ['IVmaj9', 'Iadd9', 'Iadd9', 'Iadd9'],
        joy:    ['JoyI', 'I_3', 'JoyIV', 'JoyI3', 'JoyI', 'Joyii', 'I7dom', 'JoyI']
      }
    },
    pentatonic: {
      id: 'pentatonic',
      label: '东方治愈五声',
      scale: [0, 2, 4, 7, 9, 12, 14, 16, 19],
      joyScale: [5, 7, 9, 12, 14, 17, 19],
      progs: {
        comic:  ['Iadd9', 'IVmaj9', 'vi9', 'Vadd9', 'Iadd9', 'ii9', 'IVmaj9', 'Vadd9'],
        calm:   ['Iadd9', 'IVmaj9', 'vi9', 'Vsus4', 'Iadd9', 'IVmaj9', 'ii9', 'Vsus4'],
        wonder: ['Iadd9', 'IVmaj9', 'vi9', 'I_3', 'IVmaj9', 'ii9', 'Vsus4', 'Iadd9'],
        grand:  ['Iadd9', 'V_3', 'vi9', 'IVmaj9', 'Iadd9', 'IVmaj9', 'Vadd9', 'Iadd9'],
        tense:  ['vi9', 'ii9', 'IVmaj9', 'Vsus4', 'vi9', 'iii7', 'ii9', 'Vsus4'],
        climax: ['Iadd9', 'V_3', 'IVmaj9', 'vi9', 'IVmaj9', 'I_3', 'ii9', 'Vadd9'],
        warm:   ['Iadd9', 'IVmaj9', 'vi9', 'IVmaj9', 'I_3', 'ii9', 'Vsus4', 'Iadd9'],
        coda:   ['IVmaj9', 'Iadd9', 'Iadd9', 'Iadd9'],
        joy:    ['JoyI', 'I_3', 'JoyIV', 'JoyI3', 'JoyI', 'Joyii', 'I7dom', 'JoyI']
      }
    }
  };

  function resolveChord(name, rootMidi) {
    const tpl = CHORD_TEMPLATES[name] || CHORD_TEMPLATES.Iadd9;
    const bassBase = rootMidi - 24; // e.g., D4 (62) -> D2 (38)
    const bass = clamp(bassBase + tpl.b, 36, 52);
    const cello = clamp(bassBase + tpl.c, 40, 62);
    const notes = tpl.n.map(off => clamp(rootMidi + off, 55, 79));
    const mid = tpl.m.map(off => clamp(rootMidi - 12 + off, 50, 71));
    const arpHarp = tpl.h.map(off => clamp(rootMidi + off, 57, 81));
    const vln = clamp(rootMidi + tpl.v, 62, 76);
    const horn = [clamp(bass + 12, 43, 57), clamp(bass + 19, 48, 62), clamp(bass + 16, 46, 60)];
    return { bass, cello, notes, mid, arpHarp, vln, horn };
  }

  function detectWorld(song, opts) {
    if (opts && opts.world && THEME_WORLDS[opts.world]) return THEME_WORLDS[opts.world];
    const text = [song.summary || '', ...(song.cues || []).map(q => q.label || '')].join(' ').toLowerCase();
    if (/国风|古风|东方|山水|江南|五声|童谣|田园|pentatonic/.test(text)) return THEME_WORLDS.pentatonic;
    if (/科幻|星轨|太空|赛博|未来|机械|矩阵|neural|cyber|scifi|space/.test(text)) return THEME_WORLDS.scifi;
    const cues = song.cues || [];
    const tenseRatio = cues.length ? cues.filter(q => q.mood === 'tense').length / cues.length : 0;
    if (tenseRatio >= 0.55 || /悬疑|惊悚|阴谋|暗黑|侦探|mystery|thriller|dark/.test(text)) return THEME_WORLDS.suspense;
    return THEME_WORLDS.lyrical;
  }

  function inferCueSemantics(q, idx, cues, dur, prevMood) {
    const text = String(q.label || '').toLowerCase();
    const silence = Boolean(q.silence) || Number(q.level) <= 0.005 ||
      (/真留白|绝对静音|纯留白|梦醒留白|呼吸静音|\bsilence\b/.test(text) && !q.joy);
    const joy = !silence && (Boolean(q.joy) ||
      /快乐|乐园|旋转木马|欢快|开心|狂欢|彩窗|美食大教堂|梦幻乐园|\b(?:joy|happy|paradise|carousel|euphoria)\b/.test(text));

    let mood = q.mood;
    if (!mood || mood === 'auto') {
      if (typeof root.DWMusic?.inferMood === 'function') {
        mood = root.DWMusic.inferMood(q, q.at / Math.max(1, dur), 0);
      } else {
        mood = q.dialogue ? 'calm' : (q.at / Math.max(1, dur) > 0.88 ? 'coda' : 'warm');
      }
    }

    let texture = q.texture && TEXTURES.includes(q.texture) ? q.texture : null;
    if (!texture) {
      if (/加速|下坠|俯冲|冲刺|坠落|freefall|\baccel\b/.test(text)) {
        texture = 'accel';
      } else if (/半速|回到现实|缓慢|慢下来|疲惫|泡面|深夜独白|\bhalf\b/.test(text)) {
        texture = 'half';
      } else if (mood === 'calm' && (prevMood === 'climax' || prevMood === 'silence')) {
        texture = 'half';
      } else {
        texture = 'normal';
      }
    }

    // Precedence locked with GPT-6.3 Astra: silence > half > accel
    if (silence) texture = 'normal';
    else if (texture === 'half' && q.texture !== 'accel') texture = 'half';

    return {
      at: q.at,
      end: cues[idx + 1] ? cues[idx + 1].at : dur,
      label: q.label || '',
      level: clamp(Number(q.level ?? 0.9), 0, 1),
      dialogue: Boolean(q.dialogue),
      mood,
      texture,
      joy,
      silence
    };
  }

  // Generate a film-unique, singing, long-breathed Motif Family (Alpha / Answer / Gamma / Joy / Anthem)
  // Uses fixed musical syntax (dotted-quarter singing phrasing, stepwise + 3rd/5th arcs) varied cleanly by seed!
  function buildThemeBank(seed, world, rootMidi) {
    const rng = mulberry32(seed ^ hashStr(world.id));
    const sc = world.scale;
    const jSc = world.joyScale || world.scale;
    const pick = (arr) => arr[Math.floor(rng() * arr.length)];
    const deg = (scale, idx) => clamp(rootMidi + scale[clamp(idx, 0, scale.length - 1)], 55, 81);

    // Classic ONE SIGNAL iconic contours (variant 0 = proven golden contour; other seeds derive fresh siblings!)
    const alphaContours = [
      [0, 2, 3, 4, 6, 7, 8],
      [0, 1, 3, 4, 6, 5, 7],
      [2, 3, 4, 6, 7, 6, 8],
      [0, 2, 4, 3, 6, 7, 6],
      [3, 4, 6, 4, 7, 8, 6]
    ];
    const answerContours = [
      [8, 7, 6, 4, 3, 4, 6],
      [7, 6, 4, 3, 2, 3, 4],
      [8, 6, 5, 4, 3, 4, 6],
      [7, 5, 4, 3, 4, 6, 4]
    ];
    const gammaContours = [
      [6, 3, 4, 6, 8, 7, 6, 7],
      [4, 3, 4, 6, 7, 6, 4, 6],
      [6, 4, 6, 7, 8, 6, 7, 8]
    ];
    const joyContours = [
      [0, 2, 3, 4, 6, 5, 4, 3],
      [2, 3, 4, 6, 7, 6, 5, 3],
      [0, 2, 4, 3, 6, 4, 5, 3]
    ];

    const isCanonical = (seed % 17 === 0) || seed === 20261235;
    const cAlpha  = isCanonical ? alphaContours[0]  : pick(alphaContours);
    const cAnswer = isCanonical ? answerContours[0] : pick(answerContours);
    const cGamma  = isCanonical ? gammaContours[0]  : pick(gammaContours);
    const cJoyLo  = isCanonical ? joyContours[0]    : pick(joyContours);
    const cJoyHi  = isCanonical ? joyContours[1]    : pick(joyContours);

    return {
      alpha:  cAlpha.map(i => deg(sc, i)),
      answer: cAnswer.map(i => deg(sc, i)),
      gamma:  cGamma.map(i => deg(sc, i)),
      joyLo:  cJoyLo.map(i => deg(jSc, i)),
      joyHi:  cJoyHi.map(i => deg(jSc, i)),
      anthem: [deg(sc, 6), deg(sc, 8), deg(sc, 10), deg(sc, 9), deg(sc, 8), deg(sc, 7)]
    };
  }

  function normalizeProfile(profile, song) {
    if (profile && PROFILES[profile]) return profile;
    const p = song && song.performance;
    if (p && p.orchestrationProfile && PROFILES[p.orchestrationProfile]) return p.orchestrationProfile;
    if (p && p.soundMode === 'hybrid') return 'modern-hybrid';
    if (p && p.soundMode === 'electronic') return 'modern-hybrid';
    return 'pure-acoustic';
  }

  // Fold external AI/user melody pitches cleanly into safe acoustic register (prevent shrill jumps!)
  function sanitizeExternalMelody(melody, dur, lo = 52, hi = 81) {
    if (!Array.isArray(melody) || !melody.length) return [];
    const out = [];
    let prev = null;
    const sorted = melody
      .filter(e => e && Number.isFinite(e.at) && Number.isFinite(e.len) && Number.isFinite(e.note))
      .slice()
      .sort((a, b) => a.at - b.at);
    for (const e of sorted) {
      if (e.at < 0 || e.at >= dur - 0.02 || e.len < 0.02) continue;
      let p = Math.round(e.note);
      while (p > hi) p -= 12;
      while (p < lo) p += 12;
      if (prev !== null && Math.abs(p - prev) > 14) {
        if (p - 12 >= lo && Math.abs((p - 12) - prev) < Math.abs(p - prev)) p -= 12;
        else if (p + 12 <= hi && Math.abs((p + 12) - prev) < Math.abs(p - prev)) p += 12;
      }
      prev = p;
      out.push({
        at: r4(e.at),
        len: r4(Math.min(e.len, dur - e.at - 0.01)),
        note: clamp(p, lo, hi)
      });
    }
    return out;
  }

  // ===========================================================================
  // 2. MAIN V7 ONE SIGNAL UNIFIED COMPILER
  // ===========================================================================
  function compile(song, opts = {}) {
    if (!song || !Number.isFinite(song.d) || song.d < 0.5) {
      throw new Error('DWOneSignal.compile 需要有效的 song 工程对象');
    }

    const dur = r3(clamp(Number(song.d), 0.5, 360));
    const profileId = normalizeProfile(opts.profile || opts.orchestrationProfile, song);
    const profile = PROFILES[profileId];
    const isPureAcoustic = profileId === 'pure-acoustic';
    const isEpic = profileId === 'trailer-epic';
    const isModern = profileId === 'modern-hybrid';

    // Single unified breathing pulse! (Keep user's BPM if reasonable, else 120 BPM standard!)
    const rawBpm = Number(opts.bpm || song.bpm || 120);
    const bpm = clamp(Math.round(rawBpm >= 72 && rawBpm <= 140 ? rawBpm : 120), 72, 140);
    const BEAT = 60 / bpm;
    const BAR = BEAT * 4;
    const totalBars = Math.max(1, Math.ceil(dur / BAR));

    // Seed & Key/World Selection (deterministic & reproducible!)
    const prevPerf = song.performance && song.performance.version === 3 ? song.performance : null;
    const seed = (Number.isInteger(opts.seed) ? opts.seed
      : (prevPerf && Number.isInteger(prevPerf.seed) ? prevPerf.seed
      : (20261235 + (Number(song.variant) || 0) * 1009))) >>> 0;
    const world = detectWorld(song, opts);

    // Choose musical tonic around C4..F4 (default D4 = 62 for radiant ONE SIGNAL clarity!)
    const keyCandidates = [62, 60, 65, 64, 59]; // D4, C4, F4, E4, B3
    const rootMidi = Number.isInteger(opts.keyRoot)
      ? clamp(60 + ((opts.keyRoot % 12 + 12) % 12), 57, 67)
      : (seed === 20261235 ? 62 : keyCandidates[(seed + (Number(song.variant) || 0)) % keyCandidates.length]);

    const theme = buildThemeBank(seed, world, rootMidi);

    // Resolve all cues cleanly on the sacred `at` (seconds) timeline
    const rawCues = Array.isArray(song.cues) && song.cues.length
      ? song.cues
      : [{ at: 0, label: '全曲', level: 0.92, dialogue: false, mood: 'warm' }];
    const cues = [];
    for (let i = 0; i < rawCues.length; i++) {
      const prevM = i ? (cues[i - 1].silence ? 'silence' : cues[i - 1].mood) : null;
      cues.push(inferCueSemantics(rawCues[i], i, rawCues, dur, prevM));
    }

    const cueAt = (t) => {
      let idx = 0;
      while (idx + 1 < cues.length && t >= cues[idx + 1].at) idx++;
      return cues[idx];
    };

    // External melody takes priority over built-in ThemeDNA when supplied by user or AI!
    const extMelody = opts.ignoreExternalMelody
      ? []
      : sanitizeExternalMelody(opts.melody || song.melody, dur, 52, isModern ? 84 : 81);

    const hasExtInRange = (a, b) => extMelody.some(m => m.at < b - 0.05 && m.at + m.len > a + 0.05);

    // Build Silence & Gentle Dialogue Breath Windows from cues (preserving manual windows unless reset)
    const autoWindows = [];
    for (const q of cues) {
      const span = q.end - q.at;
      if (span < 0.25) continue;
      if (q.silence) {
        const fOut = r3(Math.min(0.26, Math.max(0.04, q.at)));
        const fIn = r3(Math.min(1.55, Math.max(0.08, dur - q.end)));
        autoWindows.push({
          from: r3(q.at),
          to: r3(q.end),
          gain: 0.00,
          edge: Math.max(fOut, fIn),
          fadeOut: fOut,
          fadeIn: fIn,
          preReverb: false,
          label: (q.label || '剧作真留白').slice(0, 28)
        });
      } else if (q.dialogue) {
        // Orchestration carries clarity; master bus only breathes gently (-2.4 dB) with preReverb=true!
        const fOut = r3(Math.min(0.55, Math.max(0.05, q.at)));
        const fIn = r3(Math.min(0.75, Math.max(0.05, dur - q.end)));
        autoWindows.push({
          from: r3(q.at),
          to: r3(q.end),
          gain: 0.76,
          edge: Math.max(fOut, fIn),
          fadeOut: fOut,
          fadeIn: fIn,
          preReverb: true,
          label: ((q.label || '对白') + '·柔避').slice(0, 28)
        });
      }
    }

    // Merge consecutive overlapping windows safely
    const silenceWindows = [];
    for (const w of autoWindows.sort((a, b) => a.from - b.from)) {
      if (silenceWindows.length && w.from <= silenceWindows[silenceWindows.length - 1].to + 0.02) {
        const prev = silenceWindows[silenceWindows.length - 1];
        if (w.gain < prev.gain) {
          // Strict silence wins overlap
          prev.to = Math.max(prev.from + 0.05, w.from - 0.02);
          if (prev.to > prev.from + 0.04) silenceWindows.push(w);
          else silenceWindows[silenceWindows.length - 1] = w;
        }
        continue;
      }
      silenceWindows.push(w);
    }

    // Helper: nearest upcoming strict silence boundary after time t (so no legato tail leaks in)
    const nextSilenceStart = (t) => {
      for (const w of silenceWindows) {
        if (w.gain <= 0.005 && w.from > t - 0.01) return w.from;
      }
      return dur;
    };

    const events = [];
    const MAX_EVENTS = 11500;

    function add(tr, t, len, pitch, vel, voice, evOpts = {}) {
      if (events.length >= MAX_EVENTS) return;
      // Hard pure-acoustic & anti-bow guardrail!
      if (isPureAcoustic && !['piano', 'soft', 'harp', 'cello', 'viola', 'violin'].includes(voice)) return;
      if (isEpic && voice === 'bow') return;
      const cap = NATIVE_MAX[voice] || 81;
      const pClamped = clamp(Math.round(pitch), voice === 'subBass' ? 28 : 36, cap);
      const s = r4(t);
      if (s < 0 || s >= dur - 0.025 || vel <= 0.004) return;
      const maxEnd = Math.min(dur - 0.008, evOpts.maxEnd || dur);
      const cl = r4(Math.min(len, maxEnd - s));
      if (cl < 0.03) return;
      let cut = evOpts.cutoff !== undefined ? evOpts.cutoff : (CRYSTAL_CUTOFF[voice] || 8000);
      if (voice === 'piano' && evOpts.cutoff === undefined && vel < 0.56) {
        cut = Math.round(6800 + ((vel - 0.25) / 0.31) * 2800);
      }
      const ev = {
        tr,
        t: s,
        len: cl,
        pitch: pClamped,
        vel: r3(clamp(vel, 0.05, 1.04)),
        voice,
        cutoff: clamp(Math.round(cut), 900, 12000)
      };
      if (evOpts.swell !== undefined) ev.swell = r3(clamp(evOpts.swell, -1, 1));
      if (evOpts.panOff !== undefined) ev.panOff = r3(clamp(evOpts.panOff, -0.5, 0.5));
      if (evOpts.phraseId !== undefined) ev.phraseId = evOpts.phraseId;
      if (evOpts.anchor) ev.anchor = true;
      events.push(ev);
    }

    // ★ ONE SIGNAL ZERO-BREAKPOINT LEGATO HELPER (BAR + 0.36s + MID-BAR RE-BOW @ +47.5%) ★
    function addLegatoBar(tr, t, pitch, v, voice, legOpts = {}) {
      const lim = Math.min(legOpts.maxEnd || dur, nextSilenceStart(t));
      const ov = Math.min(0.36, BEAT * 0.72);
      const d1 = Math.min(BAR + ov, lim - t);
      if (d1 > 0.08) {
        add(tr, t, d1, pitch, v, voice, {
          swell: legOpts.swell ?? 0.14,
          cutoff: legOpts.cutoff,
          anchor: legOpts.anchor,
          maxEnd: lim
        });
      }
      const t2 = t + BAR * 0.475;
      const d2 = Math.min(BAR * 0.725, lim - t2);
      if (!legOpts.noRebow && BAR >= 1.2 && d2 > 0.28) {
        add(tr, t2, d2, pitch, v * 0.58, voice, {
          swell: (legOpts.swell ?? 0.14) * 0.6,
          cutoff: legOpts.cutoff,
          maxEnd: lim
        });
      }
    }

    function addHarpGliss(startTime, spanSec, vel = 0.44, joyMode = false) {
      const lim = nextSilenceStart(startTime);
      const sc = (joyMode ? world.joyScale : world.scale).slice(0, 9);
      const step = spanSec / Math.max(1, sc.length);
      sc.forEach((off, i) => {
        const at = startTime + i * step;
        if (at >= lim - 0.05) return;
        add(2, at, 1.15 + i * 0.05, rootMidi + off, vel * (0.78 + 0.03 * i), isModern ? 'synthPluck' : 'harp', {
          panOff: -0.14 + (i / sc.length) * 0.28,
          maxEnd: lim
        });
      });
    }

    // Collect `accel` cue intervals so we can render continuous integral accelerando seamlessly!
    const accelCues = cues.filter(q => !q.silence && q.texture === 'accel' && (q.end - q.at) >= 1.2);
    const inAccelRange = (t) => accelCues.some(q => t >= q.at - 0.05 && t < q.end - 0.05);

    // Precompute bar states across the single unified grid
    const barStates = [];
    for (let b = 0; b < totalBars; b++) {
      const t = b * BAR;
      const q = cueAt(Math.min(dur - 0.01, t + BAR * 0.35));
      const mood = q.mood;
      const progKey = q.joy ? 'joy' : (world.progs[mood] ? mood : 'warm');
      const prog = world.progs[progKey];
      const chName = prog[b % prog.length];
      barStates.push({ b, t, q, mood, chName, ch: resolveChord(chName, rootMidi) });
    }

    // =========================================================================
    // A. CONTINUOUS 6-TRACK SYMPHONIC BED ACROSS UNIFIED PULSE
    // =========================================================================
    let phraseEndBar = -1;
    let phraseStep = 0;

    for (let b = 0; b < totalBars; b++) {
      const st = barStates[b];
      const { t, q, mood, ch } = st;
      if (q.silence || inAccelRange(t + BAR * 0.2)) continue;

      const prevQ = b > 0 ? barStates[b - 1].q : q;
      const nextQ = b + 1 < totalBars ? barStates[b + 1].q : q;
      const isLast = b === totalBars - 1;
      const isCoda = mood === 'coda' || (isLast && dur >= 16);
      const isHalf = q.texture === 'half';
      const isJoy = q.joy;
      const isDlg = q.dialogue;
      const isClimax = mood === 'climax' || mood === 'grand';
      const isTense = mood === 'tense';
      const lvl = clamp(0.45 + 0.55 * q.level, 0.32, 1.04);
      const barLimit = nextSilenceStart(t);

      // --- TR 1: CONTINUOUS LEGATO BASS FOUNDATION ---
      const bassV = (isCoda ? (isLast ? 0.24 : 0.32) : isClimax ? 0.46 : isTense ? 0.42 : isJoy ? 0.38 : isHalf || isDlg ? 0.30 : 0.36) * lvl;
      if (isModern && !isCoda && !isDlg) {
        add(1, t, BEAT * 1.85, ch.bass, bassV * 1.15, 'subBass', { maxEnd: barLimit });
        add(1, t + BEAT * 2.5, BEAT * 1.45, ch.bass, bassV * 0.95, 'subBass', { maxEnd: barLimit });
      } else {
        addLegatoBar(1, t, ch.bass, bassV, 'cello', { maxEnd: barLimit, anchor: b === 0 || q !== prevQ });
        if ((isClimax || isTense || isEpic) && !isDlg && !isCoda) {
          add(1, t, BEAT * 2.1, ch.bass, bassV * 0.72, 'piano', { cutoff: 5800, maxEnd: barLimit });
          if (isClimax) add(1, t + BEAT * 2, BEAT * 2.1, ch.bass, bassV * 0.64, 'piano', { cutoff: 5800, maxEnd: barLimit });
        }
      }

      // --- TR 2: WARM LEGATO CELLO BODY + LIQUID 4-BEAT HARP & AUTO TRANSITION GLISSANDOS ---
      const bodyV = (isCoda ? 0.26 : isClimax ? 0.40 : isTense ? 0.36 : isHalf || isDlg ? 0.25 : 0.32) * lvl;
      if (!isModern) {
        addLegatoBar(2, t, ch.cello, bodyV, 'cello', { maxEnd: barLimit });
      }

      const bigEntry = b > 0 && (
        (isJoy && !prevQ.joy) ||
        (isClimax && prevQ.mood !== 'climax' && prevQ.mood !== 'grand') ||
        (mood === 'warm' && (prevQ.mood === 'calm' || prevQ.mood === 'tense') && !isDlg)
      );
      const preLift = !isLast && !nextQ.silence && (
        (nextQ.joy && !isJoy) ||
        (nextQ.mood === 'climax' && mood !== 'climax') ||
        (nextQ.texture === 'accel' && q.texture !== 'accel')
      );

      if (bigEntry && !isDlg) {
        addHarpGliss(t, Math.min(0.68, BAR * 0.36), (isClimax ? 0.48 : 0.44) * lvl, isJoy);
      } else if (preLift && !isDlg) {
        addHarpGliss(t + BEAT * 2.0, Math.min(0.95, BAR * 0.48), 0.45 * lvl, nextQ.joy);
      } else if (isCoda) {
        if (!isLast) addHarpGliss(t + 0.25, Math.min(0.92, BAR * 0.46), 0.34 * lvl, false);
      } else if (isHalf) {
        add(2, t + 0 * BEAT, BEAT * 2.2, ch.arpHarp[0], 0.25 * lvl, isModern ? 'bell' : 'harp', { panOff: -0.08, maxEnd: barLimit });
        add(2, t + 2 * BEAT, BEAT * 2.2, ch.arpHarp[2], 0.23 * lvl, isModern ? 'bell' : 'harp', { panOff: 0.08, maxEnd: barLimit });
      } else if (b > 0 || totalBars <= 4) {
        const hV = (isJoy ? 0.40 : isClimax ? 0.42 : isDlg ? 0.23 : 0.34) * lvl;
        const hVoice = isModern ? 'synthPluck' : 'harp';
        for (let k = 0; k < 4; k++) {
          add(2, t + k * BEAT, BEAT * 1.68, ch.arpHarp[k], hV * (k === 0 ? 1.06 : 0.86), hVoice, {
            cutoff: isDlg ? 6200 : CRYSTAL_CUTOFF[hVoice],
            panOff: k % 2 ? 0.10 : -0.10,
            maxEnd: barLimit
          });
          if (isJoy && !isDlg && b % 2 === 1) {
            add(2, t + (k + 0.5) * BEAT, BEAT * 1.25, ch.arpHarp[(k + 2) % 4], hV * 0.58, hVoice, {
              panOff: k % 2 ? -0.10 : 0.10,
              maxEnd: barLimit
            });
          }
        }
      }

      // --- TR 0: CONTINUOUS CRYSTALLINE PIANO / FELT-PIANO / EPIANO MOTOR ---
      if (isCoda) {
        add(0, t + 0.00, Math.min(BAR * 1.6, barLimit - t), ch.notes[0], 0.42 * lvl, 'soft', { maxEnd: barLimit });
        add(0, t + 0.05, Math.min(BAR * 1.55, barLimit - t), ch.notes[1], 0.38 * lvl, 'soft', { maxEnd: barLimit });
        add(0, t + 0.10, Math.min(BAR * 1.50, barLimit - t), ch.notes[2], 0.40 * lvl, 'soft', { maxEnd: barLimit });
      } else if (isHalf) {
        for (let k = 0; k < 4; k++) {
          const acc = k === 0 ? 1.06 : (k === 2 ? 0.94 : 0.80);
          add(0, t + k * BEAT, BEAT * 1.85, ch.notes[k], 0.42 * lvl * acc, isModern ? 'epiano' : 'soft', { maxEnd: barLimit });
        }
      } else if (isDlg || mood === 'calm') {
        const arp = [ch.notes[0], ch.notes[1], ch.notes[2], ch.notes[3], ch.notes[2], ch.notes[1], ch.notes[2], ch.notes[3]];
        for (let k = 0; k < 8; k++) {
          const acc = k === 0 ? 1.04 : (k === 4 ? 0.92 : (k % 2 === 0 ? 0.82 : 0.70));
          add(0, t + k * (BEAT / 2), BEAT * 1.12, arp[k], 0.40 * lvl * acc, isModern ? 'epiano' : 'soft', {
            cutoff: 4800, maxEnd: barLimit
          });
        }
      } else {
        const pat = (b % 2 === 0)
          ? [ch.notes[0], ch.notes[2], ch.notes[1], ch.notes[3], ch.notes[2], ch.notes[1], ch.notes[3], ch.notes[2]]
          : [ch.notes[0], ch.notes[1], ch.notes[2], ch.notes[3], ch.notes[1], ch.notes[2], ch.notes[3], ch.notes[2]];
        const pVoice = isModern && !isClimax ? 'epiano' : 'piano';
        const vP = (isClimax ? 0.58 : isJoy ? 0.52 : isTense ? 0.52 : 0.48) * lvl;
        for (let k = 0; k < 8; k++) {
          const acc = k === 0 ? 1.08 : (k === 4 ? 0.96 : (k % 2 === 0 ? 0.84 : 0.72));
          add(0, t + k * (BEAT / 2), BEAT * 1.10, pat[k], vP * acc, pVoice, { anchor: b === 0 && k === 0, maxEnd: barLimit });
        }
      }

      // --- TR 3: LEGATO VIOLA (PURE ACOUSTIC) / FRENCH HORN (TRAILER-EPIC) / SYNTH PAD (MODERN) ---
      if (b >= 1 || totalBars <= 4) {
        const viaV = (isCoda ? 0.22 : isClimax ? 0.36 : isTense ? 0.34 : isHalf || isDlg ? 0.22 : 0.28) * lvl;
        if (isModern) {
          addLegatoBar(3, t, ch.mid[1], viaV * 1.05, 'synthPad', { maxEnd: barLimit });
        } else {
          addLegatoBar(3, t, ch.mid[1], viaV, 'viola', { maxEnd: barLimit });
          if ((isClimax || isTense || isJoy) && !isDlg && !isCoda) {
            addLegatoBar(3, t, ch.mid[0], viaV * 0.76, 'viola', { maxEnd: barLimit });
          }
          if (isEpic && (isClimax || isTense) && !isDlg && !isCoda) {
            addLegatoBar(3, t, ch.horn[0], 0.36 * lvl, 'brass', { maxEnd: barLimit });
            addLegatoBar(3, t, ch.horn[1], 0.30 * lvl, 'brass', { maxEnd: barLimit });
          }
        }
      }

      // --- TR 4: STRICTLY SILENT IN PURE-ACOUSTIC; EPIC DRUM IN TRAILER-EPIC; GROOVE IN MODERN ---
      if (!isPureAcoustic && !isDlg && !isCoda && !isHalf) {
        if (isEpic && (isClimax || isTense || mood === 'wonder')) {
          const dv = (isClimax ? 0.56 : 0.36) * lvl;
          add(4, t, 0.68, 60, dv, 'drum', { maxEnd: barLimit });
          if (isClimax || isTense) add(4, t + BEAT * 2.5, 0.54, 60, dv * 0.72, 'drum', { maxEnd: barLimit });
          add(4, t + BEAT * 1, 0.06, 84, 0.14 * lvl, 'tick', { maxEnd: barLimit });
          add(4, t + BEAT * 3, 0.06, 84, 0.14 * lvl, 'tick', { maxEnd: barLimit });
        } else if (isModern) {
          const dv = (isClimax ? 0.68 : 0.54) * lvl;
          add(4, t, 0.24, 36, dv * 0.90, 'kick', { maxEnd: barLimit });
          add(4, t + BEAT * 2.5, 0.22, 36, dv * 0.76, 'kick', { maxEnd: barLimit });
          add(4, t + BEAT * 1.0, 0.18, 38, dv * 0.80, isClimax ? 'snare' : 'rim', { maxEnd: barLimit });
          add(4, t + BEAT * 3.0, 0.18, 38, dv * 0.84, isClimax ? 'snare' : 'rim', { maxEnd: barLimit });
          for (let h = 0; h < 8; h++) {
            add(4, t + h * BEAT * 0.5, 0.10, 42, dv * (h % 2 === 0 ? 0.42 : 0.26), 'hat', { panOff: 0.15, maxEnd: barLimit });
          }
        }
      }

      // --- TR 5: VELVET VIOLIN HALO (STRICT <= 76 MIDI / E5 — NEVER SHRILL!) ---
      if (!isCoda && !isDlg && (isClimax || isTense || isJoy || (mood === 'warm' && b >= 2))) {
        const vlnV = (isClimax ? 0.34 : isTense ? 0.30 : isJoy ? 0.26 : 0.24) * lvl;
        addLegatoBar(5, t, ch.vln, vlnV, 'violin', { swell: 0.20, maxEnd: barLimit });
      }

      // --- TR 6: UNIFIED LEITMOTIF SINGING LINE (SKIPPED WHERE EXTERNAL MELODY OWNS LEAD!) ---
      const spanEnd = Math.min(dur, t + BAR * 2);
      if (b > phraseEndBar && !hasExtInRange(t, Math.min(dur, t + BAR))) {
        const remain = totalBars - b;
        const leadVoice = isCoda || isHalf || isDlg || mood === 'calm'
          ? 'soft'
          : (isModern && isClimax ? 'popLead' : 'piano');
        const lVel = (isCoda ? 0.48 : isClimax ? 0.84 : isJoy ? 0.80 : isHalf || isDlg ? 0.52 : 0.74) * lvl;

        if (isCoda) {
          add(6, t + 0.12, Math.min(BAR * 1.65, barLimit - t - 0.12), theme.alpha[4], lVel, 'soft', { maxEnd: barLimit });
          phraseEndBar = b;
        } else if (isDlg) {
          // Sparse tender low-mid breathing answer leaving vocal band crystal-clear!
          const pLow = clamp(theme.alpha[phraseStep % 4] - (theme.alpha[phraseStep % 4] > 71 ? 12 : 0), 57, 71);
          add(6, t + BEAT * 0.5, BEAT * 2.8, pLow, lVel * 0.84, 'soft', { maxEnd: barLimit });
          phraseStep++;
          phraseEndBar = b;
        } else if (isClimax && remain >= 2 && !barStates[b + 1].q.silence && !hasExtInRange(t, spanEnd)) {
          // Pure-Acoustic Grand Anthem (2-bar or 3-bar soaring singing melody!)
          const seq = [
            [0.0, 2.05, theme.anthem[0], 1.00],
            [2.0, 2.05, theme.anthem[1], 1.04],
            [4.0, 2.05, theme.anthem[2], 1.08],
            [6.0, 2.05, theme.anthem[3], 1.02]
          ];
          for (const [bt, ln, mp, mul] of seq) {
            const at = t + bt * BEAT;
            add(6, at, ln * BEAT, mp, lVel * mul, leadVoice, { anchor: bt === 0, maxEnd: barLimit });
            add(0, at, ln * BEAT * 0.92, mp - 12, lVel * 0.54 * mul, 'piano', { maxEnd: barLimit });
          }
          phraseStep++;
          phraseEndBar = b + 1;
        } else if (isJoy && remain >= 2 && !barStates[b + 1].q.silence && !hasExtInRange(t, spanEnd)) {
          const notesArr = phraseStep % 2 === 0 ? theme.joyLo : theme.joyHi;
          const rhythm = [[0, 1.50, 0.94], [1.5, 0.60, 0.90], [2.0, 1.50, 1.00], [3.5, 0.65, 0.98],
                          [4.0, 1.60, 1.04], [5.5, 0.65, 0.94], [6.0, 1.10, 0.96], [7.0, 1.20, 0.94]];
          rhythm.forEach(([bt, ln, mul], idx) => {
            add(6, t + bt * BEAT, ln * BEAT, notesArr[idx % notesArr.length], lVel * mul, leadVoice, {
              anchor: idx === 0, maxEnd: barLimit
            });
          });
          phraseStep++;
          phraseEndBar = b + 1;
        } else if (remain >= 2 && !barStates[b + 1].q.silence && !barStates[b + 1].q.dialogue && !hasExtInRange(t, spanEnd)) {
          const cycle = phraseStep % 3;
          const seq = cycle === 0
            ? [[0.0, 1.55, theme.alpha[0], 0.94], [1.5, 0.65, theme.alpha[1], 0.88], [2.0, 1.55, theme.alpha[2], 0.98],
               [3.5, 0.70, theme.alpha[3], 0.92], [4.0, 2.05, theme.alpha[4], 1.04], [6.0, 1.10, theme.alpha[5], 0.96], [7.0, 1.25, theme.alpha[6], 1.02]]
            : cycle === 1
            ? [[0.0, 1.55, theme.answer[0], 1.00], [1.5, 0.65, theme.answer[1], 0.90], [2.0, 1.55, theme.answer[2], 0.96],
               [3.5, 0.70, theme.answer[3], 0.88], [4.0, 2.55, theme.answer[4], 0.94], [6.5, 0.65, theme.answer[5], 0.86], [7.0, 1.25, theme.answer[6], 0.92]]
            : [[0.0, 1.05, theme.gamma[0], 1.00], [1.0, 0.65, theme.gamma[1], 0.86], [1.5, 1.10, theme.gamma[2], 0.92],
               [2.5, 1.65, theme.gamma[3], 1.02], [4.0, 1.05, theme.gamma[4], 1.04], [5.0, 1.05, theme.gamma[5], 0.94], [6.0, 1.05, theme.gamma[6], 0.96], [7.0, 1.25, theme.gamma[7], 0.94]];
          for (const [bt, ln, mp, mul] of seq) {
            add(6, t + bt * BEAT, ln * BEAT, mp, lVel * mul, leadVoice, { anchor: bt === 0, maxEnd: barLimit });
          }
          phraseStep++;
          phraseEndBar = b + 1;
        } else {
          add(6, t + 0.0, 1.75 * BEAT, theme.alpha[2], lVel * 0.92, leadVoice, { maxEnd: barLimit });
          add(6, t + 2.0 * BEAT, 1.85 * BEAT, theme.alpha[4], lVel * 0.96, leadVoice, { maxEnd: barLimit });
          phraseEndBar = b;
        }
      }
    }

    // =========================================================================
    // B. CONTINUOUS INTEGRAL ACCELERANDO SEGMENTS (`texture: 'accel'`)
    // =========================================================================
    for (const aq of accelCues) {
      const aStart = aq.at, aDur = Math.max(1.2, aq.end - aq.at);
      const bpmEnd = Math.min(168, Math.round(bpm * 1.36));
      const totalBeats = (0.5 * (bpm + bpmEnd) * aDur) / 60;
      const segNames = world.progs.tense.slice(0, 4);
      const segChords = segNames.map(nm => resolveChord(nm, rootMidi));
      let lastSeg = -1;

      for (let half = 0; half * 0.5 < totalBeats; half++) {
        const t = accelTime(aStart, aDur, bpm, bpmEnd, half * 0.5);
        const tNext = accelTime(aStart, aDur, bpm, bpmEnd, (half + 1) * 0.5);
        if (t >= aq.end - 0.03) break;
        const prog = clamp((t - aStart) / aDur, 0, 1);
        const step = Math.max(0.085, tNext - t);
        const seg = Math.min(3, Math.floor(prog * 4));
        const sc = segChords[seg];
        const inPat = half % 8;
        const acc = inPat % 4 === 0 ? 1.0 : (inPat % 2 === 0 ? 0.84 : 0.72);
        const intens = (0.58 + 0.26 * prog) * clamp(0.55 + 0.45 * aq.level, 0.4, 1.04);
        const lim = aq.end - 0.015;

        const arpPool = [sc.notes[0], sc.notes[1], sc.notes[2], sc.notes[3], sc.notes[2], sc.notes[1], sc.notes[3], sc.notes[2]];
        add(0, t, step * 1.35, arpPool[inPat], intens * acc, 'piano', { anchor: half === 0, maxEnd: lim });
        if (inPat % 2 === 0) {
          add(0, t, step * 1.85, sc.bass + 12, intens * 0.70, 'piano', { cutoff: 5400, maxEnd: lim });
        }
        if (inPat === 0 || inPat === 4) {
          if (!hasExtInRange(t, t + step * 3)) {
            add(6, t, step * 3.1, theme.anthem[(seg * 2 + (inPat === 4 ? 1 : 0)) % theme.anthem.length], intens * 0.96, 'piano', { maxEnd: lim });
          }
          add(2, t, step * 2.1, sc.arpHarp[(inPat / 2) % 4], 0.42 + 0.08 * prog, isModern ? 'synthPluck' : 'harp', { maxEnd: lim });
        }
        if (seg !== lastSeg) {
          lastSeg = seg;
          const rem = Math.min(aDur / 4 + 0.25, lim - t);
          add(1, t, rem, sc.bass, 0.48 + 0.08 * prog, isModern ? 'subBass' : 'cello', { swell: 0.28, maxEnd: lim });
          add(3, t, rem, sc.mid[1], 0.38 + 0.08 * prog, isModern ? 'synthPad' : 'viola', { swell: 0.30, maxEnd: lim });
          add(5, t, rem, sc.vln, 0.34 + 0.08 * prog, 'violin', { swell: 0.32, maxEnd: lim });
        }
      }
    }

    // =========================================================================
    // C. EXTERNAL USER / AI MELODY INTEGRATION ON TRACK 6
    // =========================================================================
    if (extMelody.length) {
      for (const m of extMelody) {
        const q = cueAt(m.at);
        if (q.silence) continue;
        const lim = nextSilenceStart(m.at);
        const voice = (q.dialogue || q.mood === 'calm' || q.mood === 'coda' || q.texture === 'half')
          ? 'soft'
          : (isModern && (q.mood === 'climax' || q.mood === 'grand') ? 'popLead' : 'piano');
        const vel = (q.dialogue ? 0.56 : q.mood === 'climax' ? 0.86 : 0.76) * clamp(0.45 + 0.55 * q.level, 0.35, 1.04);
        add(6, m.at, Math.max(m.len, 0.14), m.note, vel, voice, { maxEnd: lim });
      }
    }

    events.sort((a, b) => a.t - b.t || a.tr - b.tr);

    // Stage depth & concert seating matched to verified V7 / V35 acoustic balances
    const stageDepth = isModern
      ? [
        { dry: 1.02, er: 0.10, hall: 0.15 },
        { dry: 1.06, er: 0.04, hall: 0.06 },
        { dry: 0.96, er: 0.14, hall: 0.22 },
        { dry: 0.88, er: 0.19, hall: 0.30 },
        { dry: 1.06, er: 0.07, hall: 0.09 },
        { dry: 0.84, er: 0.20, hall: 0.30 },
        { dry: 1.02, er: 0.12, hall: 0.17 }
      ]
      : [
        { dry: 0.98, er: 0.14, hall: 0.20 },
        { dry: 0.92, er: 0.16, hall: 0.24 },
        { dry: 0.94, er: 0.16, hall: 0.26 },
        { dry: 0.88, er: 0.18, hall: 0.26 },
        { dry: 0.92, er: 0.15, hall: 0.20 },
        { dry: 0.80, er: 0.22, hall: 0.32 },
        { dry: 1.00, er: 0.13, hall: 0.19 }
      ];

    const mix = [
      { volume: 0.2,  pan: -14, mute: false, solo: false, voice: 'auto' },
      { volume: 0.0,  pan:   0, mute: false, solo: false, voice: 'auto' },
      { volume: 0.4,  pan:  16, mute: false, solo: false, voice: 'auto' },
      { volume: 0.0,  pan: -16, mute: false, solo: false, voice: 'auto' },
      { volume: isEpic ? -1.0 : 0.0, pan: 6, mute: false, solo: false, voice: 'auto' },
      { volume: -0.8, pan:  18, mute: false, solo: false, voice: 'auto' },
      { volume: 1.4,  pan:   0, mute: false, solo: false, voice: 'auto' }
    ];

    const anchors = Array.from(new Set(cues.map(q => r3(q.at)))).sort((a, b) => a - b);

    // Keep user's custom trackEnvelopes (and custom silenceWindows if explicitly preserved)
    const keepWins = opts.preserveWindows && prevPerf && Array.isArray(prevPerf.silenceWindows) && prevPerf.silenceWindows.length
      ? prevPerf.silenceWindows
      : silenceWindows;

    const perf = {
      version: 3,
      composerVersion: 7,
      orchestrationProfile: profileId,
      soundMode: profile.soundMode,
      seed,
      events,
      anchors,
      timeMap: [],
      silenceWindows: keepWins,
      stageDepth,
      fxEvents: [],
      fxBypass: isPureAcoustic,
      calBypass: false,
      spaceBypass: false,
      gateBypass: false
    };
    if (prevPerf && prevPerf.trackEnvelopes) {
      perf.trackEnvelopes = JSON.parse(JSON.stringify(prevPerf.trackEnvelopes));
    }

    const summary = `电影连奏 · ${profile.name} · ${bpm} BPM · ${world.label}（${cues.length} 段）`;

    return {
      performance: perf,
      mix,
      space: profile.space,
      bpm,
      summary,
      meta: {
        composerVersion: 7,
        profileId,
        worldId: world.id,
        rootMidi,
        seed,
        eventCount: events.length,
        usedExternalMelody: extMelody.length > 0
      }
    };
  }

  // Apply compiled V7 ONE SIGNAL performance directly onto a Style 6 song in-place!
  function applyToSong(song, opts = {}) {
    if (!song) return song;
    song.id = 6;
    const built = compile(song, opts);
    song.bpm = built.bpm;
    song.space = built.space;
    song.melody = null; // External melody (if any) is compiled into Track 6; keep 7-track V3 layout clean!
    song.mix = built.mix;
    if (!opts.keepSummary || !song.summary) song.summary = built.summary;
    if (root.DWMusic && root.DWMusic.v3 && typeof root.DWMusic.v3.validatePerformance === 'function') {
      song.performance = root.DWMusic.v3.validatePerformance(built.performance, song.d);
      return root.DWMusic.checkedSong(song);
    }
    song.performance = built.performance;
    return song;
  }

  const api = Object.freeze({
    VERSION: 7,
    PROFILES,
    PROFILE_IDS,
    TEXTURES,
    TEXTURE_NAMES,
    THEME_WORLDS,
    NATIVE_MAX,
    compile,
    applyToSong,
    normalizeProfile,
    inferCueSemantics
  });

  if (typeof module !== 'undefined' && module.exports) {
    module.exports = api;
  }
  if (root && typeof root === 'object') {
    root.DWOneSignal = api;
  }
})(typeof window !== 'undefined' ? window : globalThis);

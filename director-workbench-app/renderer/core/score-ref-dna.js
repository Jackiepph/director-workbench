/*
 * 导演工作台 · Director Workbench (DWB)
 * Phase 3: Original Video Waveform Extractor, Speech Auto-Ducking,
 *          Reference Music Style DNA Analyzer & Local V3.5 Modern Generator
 */
(() => {
  'use strict';

  const NOTE_NAMES = ['C', 'C#', 'D', 'Eb', 'E', 'F', 'F#', 'G', 'Ab', 'A', 'Bb', 'B'];
  // Krumhansl-Schmuckler major & minor key profiles
  const PROF_MAJ = [6.35, 2.23, 3.48, 2.33, 4.38, 4.09, 2.52, 5.19, 2.39, 3.66, 2.29, 2.88];
  const PROF_MIN = [6.33, 2.68, 3.52, 5.38, 2.60, 3.53, 2.54, 4.75, 3.98, 2.69, 3.34, 3.17];

  const clamp = (x, a, b) => Math.min(b, Math.max(a, x));
  const r3 = (x) => Math.round(x * 1000) / 1000;

  let currentVideoWave = null; // { key, peaks: Float32Array, rms: Float32Array, duration, sampleRate, speechRegions: [] }
  let currentRefDNA = null;    // Latest analyzed reference audio DNA object

  function mixMono(audioBuffer, startSec = 0, maxDurSec = Infinity) {
    const sr = audioBuffer.sampleRate;
    const i0 = Math.max(0, Math.floor(startSec * sr));
    const i1 = Math.min(audioBuffer.length, Math.floor((startSec + maxDurSec) * sr));
    const n = Math.max(0, i1 - i0);
    const mono = new Float32Array(n);
    const chCount = audioBuffer.numberOfChannels;
    for (let c = 0; c < chCount; c++) {
      const data = audioBuffer.getChannelData(c);
      const scale = 1 / chCount;
      for (let i = 0; i < n; i++) mono[i] += data[i0 + i] * scale;
    }
    return { mono, sr, dur: n / sr };
  }

  // Extract visual peak & RMS envelope for drawing behind #envLane
  function extractWaveformEnvelope(audioBuffer, startSec, durSec, bins = 640) {
    const { mono, sr, dur } = mixMono(audioBuffer, startSec, durSec);
    const peaks = new Float32Array(bins);
    const rms = new Float32Array(bins);
    if (!mono.length) return { peaks, rms, duration: durSec, maxPeak: 0 };
    const step = mono.length / bins;
    let maxPeak = 1e-6;
    for (let b = 0; b < bins; b++) {
      const a = Math.floor(b * step);
      const z = Math.min(mono.length, Math.max(a + 1, Math.floor((b + 1) * step)));
      let pk = 0, sq = 0;
      const stride = Math.max(1, Math.floor((z - a) / 64));
      let cnt = 0;
      for (let i = a; i < z; i += stride) {
        const v = Math.abs(mono[i]);
        if (v > pk) pk = v;
        sq += v * v;
        cnt++;
      }
      peaks[b] = pk;
      rms[b] = cnt ? Math.sqrt(sq / cnt) : 0;
      if (pk > maxPeak) maxPeak = pk;
    }
    // Normalize peaks for clean visual readability
    for (let b = 0; b < bins; b++) {
      peaks[b] = clamp(peaks[b] / maxPeak, 0, 1);
      rms[b] = clamp(rms[b] / maxPeak, 0, 1);
    }
    return { peaks, rms, duration: dur || durSec, maxPeak };
  }

  // Detect speech / prominent foreground audio islands (300Hz..3.4kHz speech-weighted energy)
  function detectDialogueWindows(audioBuffer, startSec, durSec) {
    const { mono, sr } = mixMono(audioBuffer, startSec, durSec);
    if (mono.length < sr * 0.4) return [];

    // Fast speech bandpass (300Hz HPF + 3400Hz LPF)
    const cLo = 1 - Math.exp(-2 * Math.PI * 300 / sr);
    const cHi = 1 - Math.exp(-2 * Math.PI * 3400 / sr);
    const hop = Math.max(1, Math.round(sr * 0.05)); // 50ms frames
    const frames = Math.floor(mono.length / hop);
    const energy = new Float32Array(frames);

    let lp = 0, hp = 0;
    for (let f = 0; f < frames; f++) {
      const base = f * hop;
      let sum = 0;
      for (let i = 0; i < hop; i++) {
        const x = mono[base + i];
        lp += cHi * (x - lp);
        hp += cLo * (lp - hp);
        const bp = lp - hp;
        sum += bp * bp;
      }
      energy[f] = Math.sqrt(sum / hop);
    }

    const sorted = Array.from(energy).sort((a, b) => a - b);
    const floor = sorted[Math.floor(sorted.length * 0.30)] || 0.002;
    const p92 = sorted[Math.floor(sorted.length * 0.92)] || 0.02;
    const thresh = Math.max(floor * 2.6, p92 * 0.32, 0.008);

    // Build contiguous active regions
    const raw = [];
    let inSeg = false, segStart = 0;
    for (let f = 0; f < frames; f++) {
      const active = energy[f] >= thresh;
      if (active && !inSeg) { inSeg = true; segStart = f; }
      else if (!active && inSeg) { inSeg = false; raw.push([segStart * 0.05, f * 0.05]); }
    }
    if (inSeg) raw.push([segStart * 0.05, frames * 0.05]);

    // Merge close islands (< 0.85s gap) and filter micro bursts (< 0.45s)
    const merged = [];
    for (const seg of raw) {
      if (merged.length && seg[0] - merged[merged.length - 1][1] < 0.85) {
        merged[merged.length - 1][1] = seg[1];
      } else {
        merged.push([seg[0], seg[1]]);
      }
    }

    const totalDur = Math.min(durSec, mono.length / sr);
    const windows = [];
    for (let i = 0; i < merged.length; i++) {
      const [a, b] = merged[i];
      if (b - a < 0.45) continue;
      // Don't swallow the whole track if the video has continuous loud sound
      if (b - a > totalDur * 0.65) continue;
      const from = r3(clamp(a, 0.05, totalDur - 0.1));
      const to = r3(clamp(b, from + 0.12, totalDur - 0.05));
      windows.push({
        from,
        to,
        gain: 0.16,
        edge: 0.40,
        fadeOut: r3(Math.min(0.38, Math.max(0.05, from))),
        fadeIn: r3(Math.min(0.42, Math.max(0.05, totalDur - to))),
        preReverb: true,
        label: '原声避让 ' + (windows.length + 1)
      });
      if (windows.length >= 16) break;
    }
    return windows;
  }

  // Decode video URL / File audio track safely in browser/Electron
  async function loadVideoWaveform(url, startSec, durSec) {
    if (!url) {
      currentVideoWave = null;
      return null;
    }
    const key = `${url}|${r3(startSec)}|${r3(durSec)}`;
    if (currentVideoWave && currentVideoWave.key === key) return currentVideoWave;

    try {
      const resp = await fetch(url);
      if (!resp.ok) throw new Error('HTTP ' + resp.status);
      const ab = await resp.arrayBuffer();
      const ctx = new (window.OfflineAudioContext || window.webkitOfflineAudioContext)(1, 1024, 48000);
      const decoded = await ctx.decodeAudioData(ab.slice(0));
      const env = extractWaveformEnvelope(decoded, startSec, durSec, 680);
      const speechWindows = detectDialogueWindows(decoded, startSec, durSec);
      currentVideoWave = {
        key,
        peaks: env.peaks,
        rms: env.rms,
        duration: durSec,
        speechWindows
      };
      return currentVideoWave;
    } catch (err) {
      currentVideoWave = null;
      return null;
    }
  }

  // Goertzel power at a single target frequency
  function goertzelPower(samples, sr, targetHz) {
    const N = samples.length;
    const k = Math.round((N * targetHz) / sr);
    const omega = (2 * Math.PI * k) / N;
    const coeff = 2 * Math.cos(omega);
    let q0 = 0, q1 = 0, q2 = 0;
    for (let i = 0; i < N; i++) {
      q0 = coeff * q1 - q2 + samples[i];
      q2 = q1;
      q1 = q0;
    }
    return Math.max(0, q1 * q1 + q2 * q2 - coeff * q1 * q2) / (N * N);
  }

  // Local millisecond DSP Reference Music DNA Analyzer
  function analyzeReferenceAudio(audioBuffer, fileName = '参考音乐') {
    const maxSec = Math.min(audioBuffer.duration, 60);
    const { mono, sr, dur } = mixMono(audioBuffer, 0, maxSec);
    if (mono.length < sr * 1.5) throw new Error('参考音频太短（至少需要 2 秒）。');

    // 1. Multi-band spectral & transient decomposition (Sub / Mid / High)
    const cSub = 1 - Math.exp(-2 * Math.PI * 130 / sr);
    const cMid = 1 - Math.exp(-2 * Math.PI * 1800 / sr);
    const cHi  = 1 - Math.exp(-2 * Math.PI * 4500 / sr);
    let sSub = 0, sMid = 0, sHi = 0;
    let eSub = 0, eMid = 0, ePres = 0, eAir = 0, eTot = 1e-12;

    const hop = Math.max(1, Math.round(sr * 0.02)); // 20ms onset envelope (50 Hz)
    const nFrames = Math.floor(mono.length / hop);
    const env = new Float32Array(nFrames);
    const hiEnv = new Float32Array(nFrames);

    for (let f = 0; f < nFrames; f++) {
      const base = f * hop;
      let sum = 0, hSum = 0;
      for (let i = 0; i < hop; i++) {
        const x = mono[base + i];
        sSub += cSub * (x - sSub);
        sMid += cMid * (x - sMid);
        sHi  += cHi  * (x - sHi);
        const low = sSub;
        const mid = sMid - sSub;
        const pres = sHi - sMid;
        const air = x - sHi;
        eSub += low * low;
        eMid += mid * mid;
        ePres += pres * pres;
        eAir += air * air;
        sum += x * x;
        hSum += air * air;
      }
      env[f] = Math.sqrt(sum / hop);
      hiEnv[f] = Math.sqrt(hSum / hop);
    }
    eTot = Math.max(1e-12, eSub + eMid + ePres + eAir);
    const subRatio = eSub / eTot;
    const midRatio = (eMid + ePres) / eTot;
    const airRatio = eAir / eTot;

    // 2. Onset flux & Autocorrelation BPM estimation (64..156 BPM)
    const flux = new Float32Array(nFrames);
    let fluxPeakCount = 0, fluxSum = 0;
    for (let f = 1; f < nFrames; f++) {
      const d = Math.max(0, env[f] - env[f - 1]) + 0.6 * Math.max(0, hiEnv[f] - hiEnv[f - 1]);
      flux[f] = d;
      fluxSum += d;
    }
    const fluxMean = fluxSum / Math.max(1, nFrames);
    for (let f = 1; f < nFrames - 1; f++) {
      if (flux[f] > fluxMean * 2.1 && flux[f] >= flux[f - 1] && flux[f] >= flux[f + 1]) fluxPeakCount++;
    }
    const transientsPerSec = fluxPeakCount / Math.max(1, dur);

    const frameRate = sr / hop; // ~50 Hz
    const minLag = Math.max(8, Math.round(frameRate * 60 / 156));
    const maxLag = Math.min(Math.floor(nFrames / 3), Math.round(frameRate * 60 / 64));
    let bestLag = Math.round(frameRate * 60 / 116);
    let bestScore = -1;
    for (let lag = minLag; lag <= maxLag; lag++) {
      let ac = 0;
      const lim = nFrames - lag;
      for (let i = 0; i < lim; i++) ac += flux[i] * flux[i + lag];
      ac /= Math.max(1, lim);
      // Natural musical tempo prior centered around 92..132 BPM
      const candBpm = (frameRate * 60) / lag;
      const prior = Math.exp(-Math.pow((candBpm - 114) / 38, 2));
      const score = ac * (0.72 + 0.28 * prior);
      if (score > bestScore) { bestScore = score; bestLag = lag; }
    }
    let bpm = Math.round((frameRate * 60) / bestLag);
    if (bpm < 68) bpm = Math.min(148, bpm * 2);
    if (bpm > 150) bpm = Math.max(68, Math.round(bpm / 2));
    bpm = clamp(bpm, 56, 148);

    // 3. 12-Tone Chroma & Major/Minor Key Detection via multi-octave Goertzel on decimated slice
    const dec = Math.max(1, Math.floor(sr / 8000));
    const dsr = sr / dec;
    const winLen = Math.min(Math.floor(mono.length / dec), Math.round(dsr * 18));
    const startOff = Math.floor((Math.floor(mono.length / dec) - winLen) * 0.25);
    const ds = new Float32Array(winLen);
    for (let i = 0; i < winLen; i++) ds[i] = mono[(startOff + i) * dec];

    const chroma = new Float64Array(12);
    const blockLen = Math.min(4096, ds.length);
    const blocks = Math.max(1, Math.min(8, Math.floor(ds.length / blockLen)));
    for (let b = 0; b < blocks; b++) {
      const slice = ds.subarray(b * blockLen, b * blockLen + blockLen);
      for (let pc = 0; pc < 12; pc++) {
        for (const oct of [3, 4, 5]) {
          const midi = 12 * (oct + 1) + pc;
          const hz = 440 * Math.pow(2, (midi - 69) / 12);
          chroma[pc] += goertzelPower(slice, dsr, hz);
        }
      }
    }
    const cMax = Math.max(...chroma, 1e-12);
    for (let pc = 0; pc < 12; pc++) chroma[pc] /= cMax;

    let bestKey = 2, bestMode = 'major', bestCorr = -Infinity;
    for (let root = 0; root < 12; root++) {
      let sMaj = 0, sMin = 0;
      for (let i = 0; i < 12; i++) {
        const val = chroma[(root + i) % 12];
        sMaj += val * PROF_MAJ[i];
        sMin += val * PROF_MIN[i];
      }
      if (sMaj > bestCorr) { bestCorr = sMaj; bestKey = root; bestMode = 'major'; }
      if (sMin > bestCorr) { bestCorr = sMin; bestKey = root; bestMode = 'minor'; }
    }

    // 4. 8-Segment Energy Contour
    const energyArc = [];
    const segLen = Math.max(1, Math.floor(nFrames / 8));
    let maxSeg = 1e-6;
    for (let s = 0; s < 8; s++) {
      let sm = 0;
      const a = s * segLen, z = Math.min(nFrames, a + segLen);
      for (let i = a; i < z; i++) sm += env[i];
      const v = sm / Math.max(1, z - a);
      energyArc.push(v);
      if (v > maxSeg) maxSeg = v;
    }
    const arcPct = energyArc.map(v => Math.round(clamp(v / maxSeg, 0.08, 1) * 100));

    // 5. Era & Groove Profile Classification
    const hasModernDrums = transientsPerSec >= 1.6 || (subRatio > 0.24 && airRatio > 0.045);
    const isBrightPop = bestMode === 'major' && (airRatio > 0.035 || bpm >= 102);
    const isLoFi = bpm <= 98 && airRatio < 0.06 && subRatio > 0.16;
    const isAmbient = !hasModernDrums && transientsPerSec < 1.3;

    let archetype, grooveLabel, voices, drumStyle, feelDesc;
    if (isAmbient) {
      archetype = 'healing-piano';
      grooveLabel = '舒缓留白 / 无鼓氛围';
      voices = ['epiano', 'soft', 'synthPad', 'bell', 'cello'];
      drumStyle = 'none';
      feelDesc = '轻盈治愈、呼吸感强，以暖电钢、毛毡钢琴与宽广铺底营造空间留白';
    } else if (isLoFi) {
      archetype = 'city-lofi';
      grooveLabel = '都市 Lo-Fi / 轻摇摆边击';
      voices = ['epiano', 'subBass', 'synthPad', 'rim', 'kick', 'hat', 'bell'];
      drumStyle = 'chill';
      feelDesc = '松弛现代都市感，暖电钢七/九和弦配合轻柔边击鼓点与圆润低音';
    } else if (isBrightPop) {
      archetype = 'modern-pop';
      grooveLabel = '现代明快流行 / 日系动漫律动';
      voices = ['piano', 'epiano', 'subBass', 'synthPluck', 'synthPad', 'kick', 'snare', 'rim', 'hat', 'bell', 'violin'];
      drumStyle = bpm >= 112 ? 'chorus' : 'chill';
      feelDesc = '明亮抓耳的现代流行/动漫配乐质感，切分钢琴电钢、清爽鼓组与温暖副歌层次';
    } else {
      archetype = 'hybrid-synth';
      grooveLabel = '现代电子混合电影脉冲';
      voices = ['synthPluck', 'synthPad', 'subBass', 'piano', 'kick', 'snare', 'hat', 'violin'];
      drumStyle = 'four';
      feelDesc = '现代合成器脉冲与电影弦乐混合张力，紧致四拍子推进与宽广空间感';
    }

    const keyLabel = NOTE_NAMES[bestKey] + (bestMode === 'major' ? ' 大调' : ' 小调');
    const dna = {
      name: String(fileName || '参考音乐').replace(/\.[^.]+$/, '').slice(0, 48),
      duration: r3(audioBuffer.duration),
      bpm,
      keyRoot: bestKey,
      mode: bestMode,
      keyLabel,
      archetype,
      grooveLabel,
      drumStyle,
      hasModernDrums,
      voices,
      feelDesc,
      subPct: Math.round(subRatio * 100),
      midPct: Math.round(midRatio * 100),
      airPct: Math.round(airRatio * 100),
      transientsPerSec: r3(transientsPerSec),
      energyArc: arcPct
    };
    currentRefDNA = dna;
    return dna;
  }

  // Format Style DNA cleanly into prompt guidance for built-in LLM (original, copyright-safe!)
  function dnaToPromptText(dna, soundMode) {
    if (!dna) return '';
    const acoustic = soundMode === 'acoustic' || (typeof song !== 'undefined' && song?.performance?.soundMode === 'acoustic');
    const lines = [
      `【参考音乐风格 DNA（源自《${dna.name}》，仅借鉴律动、调式色彩与能量结构，严禁抄袭原旋律）】`,
      `- 速度与律动：约 ${dna.bpm} BPM，${dna.grooveLabel}（每秒瞬态密度 ${dna.transientsPerSec}）。`,
      `- 调式与和声色彩：${dna.keyLabel}（${dna.mode === 'major' ? '明亮治愈、优先使用 maj7 / add9 / sus2 等现代和弦' : '现代微醺小调、可用 m9 / 借用大六级增强情绪层次'}）。`,
      `- 频谱质地：低频能量 ${dna.subPct}% / 中频 ${dna.midPct}% / 高频空气感 ${dna.airPct}%。`,
      `- 整体气质：${dna.feelDesc}。`,
      `- 段落动态能量轮廓（8 等分 %）：[${dna.energyArc.join(', ')}]。请按此气质为当前影片原创主题旋律与分段情绪。`
    ];
    if (acoustic) {
      lines.push('- 【纯原声锁定】仅使用实录原声钢琴、毛毡弱音钢琴、大提琴、中提琴、竖琴与温润中音区连奏小提琴（严禁电子合成器、电钢、鼓机与过度默剧式动作贴合）。');
    }
    return lines.join('\n');
  }

  // Instant Local V7 ONE-SIGNAL Generator directly matching an uploaded Reference Track's DNA
  function composeV35FromDNA(song, dna) {
    if (!song || !dna) return song;
    if (window.DWOneSignal && typeof window.DWOneSignal.applyToSong === 'function') {
      const prevProfile = song?.performance?.orchestrationProfile;
      const profile = prevProfile && window.DWOneSignal.PROFILES[prevProfile]
        ? prevProfile
        : (song?.performance?.soundMode === 'hybrid'
          ? 'modern-hybrid'
          : (dna.hasModernDrums && song?.performance?.soundMode !== 'acoustic' ? 'modern-hybrid' : 'pure-acoustic'));
      const world = dna.mode === 'minor' ? 'suspense' : (dna.archetype === 'healing-piano' ? 'pentatonic' : 'lyrical');
      const seed = ((dna.bpm || 120) * 9973 + (dna.keyRoot || 2) * 131 + (dna.subPct || 20) * 17) >>> 0;
      const bpm = clamp(dna.bpm || 120, 76, 136);
      // If user has only 1 default cue, map the reference DNA's 8-band energy arc into 4 organic acts!
      if (!song.cues || song.cues.length <= 1) {
        const arc = Array.isArray(dna.energyArc) && dna.energyArc.length >= 4 ? dna.energyArc : [55, 70, 85, 92, 95, 80, 65, 50];
        const avg = (a, b) => (arc[a] + arc[b]) / 200;
        const d = song.d;
        const acts = [
          { at: 0, label: '入题铺陈', level: clamp(0.76 + avg(0, 1) * 0.2, 0.72, 0.96), dialogue: false, mood: 'warm' },
          { at: r3(d * 0.25), label: '展开推进', level: clamp(0.82 + avg(2, 3) * 0.16, 0.78, 0.98), dialogue: false, mood: dna.mode === 'major' ? 'wonder' : 'tense', joy: dna.mode === 'major' && avg(2, 3) > 0.65 },
          { at: r3(d * 0.56), label: '情感高光', level: clamp(0.88 + avg(4, 5) * 0.12, 0.85, 1.0), dialogue: false, mood: avg(4, 5) > 0.72 ? 'climax' : 'grand' },
          { at: r3(d * 0.84), label: '温暖尾声', level: clamp(0.76 + avg(6, 7) * 0.16, 0.70, 0.92), dialogue: false, mood: 'coda' }
        ].filter((q, idx) => idx === 0 || q.at > 0.5 && q.at < d - 0.5);
        if (acts.length >= 2) song.cues = acts;
      }
      window.DWOneSignal.applyToSong(song, {
        profile,
        bpm,
        keyRoot: dna.keyRoot,
        world,
        seed,
        preserveWindows: true
      });
      const profName = window.DWOneSignal.PROFILES[profile]?.name || profile;
      song.summary = `参考《${dna.name}》风格 · 电影连奏（${bpm} BPM · ${dna.keyLabel} · ${profName}）`;
      return DWMusic.checkedSong(song);
    }
    const acousticOnly = Boolean(song?.performance?.soundMode === 'acoustic');
    const dur = song.d;
    const bpm = clamp(dna.bpm || 116, 62, 146);
    const beat = 60 / bpm;
    const bar = beat * 4;
    const totalBars = Math.max(1, Math.ceil(dur / bar));
    const rootMidi = 48 + dna.keyRoot; // C3..B3
    const scale = dna.mode === 'major'
      ? [0, 2, 4, 5, 7, 9, 11]
      : [0, 2, 3, 5, 7, 8, 10];
    const degToMidi = (octBase, deg) => {
      const idx = ((deg % 7) + 7) % 7;
      const octShift = Math.floor(deg / 7) * 12;
      return clamp(octBase + scale[idx] + octShift, 30, 96);
    };

    // Modern pop progressions (Royal Road IV-V-iii-vi for major, vi-IV-I-V / i-VI-III-VII for minor)
    const prog = dna.mode === 'major' ? [3, 4, 2, 5, 1, 4, 0, 4] : [0, 5, 2, 6, 3, 5, 4, 4];
    const events = [];
    const add = (tr, t, len, pitch, vel, voice, opts = {}) => {
      const s = r3(t);
      const l = r3(Math.min(len, dur - s - 0.005));
      if (s < 0 || s >= dur - 0.02 || l < 0.02) return;
      events.push({
        tr, t: s, len: l,
        pitch: clamp(Math.round(pitch), 24, 100),
        vel: clamp(r3(vel), 0.05, 1.1),
        voice,
        ...opts
      });
    };

    const seed = (dna.bpm * 9973 + dna.keyRoot * 131 + dna.subPct * 17) >>> 0;
    const hookPat = dna.mode === 'major'
      ? [[0, 0.5, 2], [0.5, 0.5, 4], [1.0, 1.0, 5], [2.0, 0.5, 4], [2.5, 0.5, 2], [3.0, 0.9, 1]]
      : [[0, 0.75, 4], [0.75, 0.5, 2], [1.25, 0.75, 3], [2.0, 1.0, 2], [3.0, 0.9, 0]];

    for (let b = 0; b < totalBars; b++) {
      const bt = b * bar;
      const p = clamp(bt / dur, 0, 0.999);
      const arcVal = (dna.energyArc[Math.floor(p * 8)] || 65) / 100;
      const cue = song.cues && song.cues.length
        ? song.cues[DWMusic.segmentIndex(song, Math.min(dur - 0.001, bt + bar * 0.3))]
        : { level: 0.9, dialogue: false };
      const energy = clamp((0.45 + 0.55 * arcVal) * (cue.dialogue ? 0.55 : 1), 0.25, 1.05);
      const deg = prog[b % prog.length];
      const bassP = degToMidi(rootMidi - 12, deg);
      const chordP = [
        degToMidi(rootMidi, deg),
        degToMidi(rootMidi, deg + 2),
        degToMidi(rootMidi, deg + 4),
        degToMidi(rootMidi, deg + 6)
      ];
      const isPeak = energy > 0.76 && !cue.dialogue;
      const pid = Math.floor(b / 2) + 1;

      // Track 0: Pure Acoustic Piano arpeggio (when acousticOnly) or Modern Rhodes/Piano comping
      if (acousticOnly) {
        const arpVoice = energy < 0.52 ? 'soft' : 'piano';
        const arpCut = arpVoice === 'soft' ? 4200 : 6200;
        add(0, bt, beat * 2.4, clamp(bassP + 12, 38, 60), 0.50 * energy, arpVoice, { phraseId: pid, cutoff: arpCut });
        add(0, bt + beat * 2.0, beat * 2.2, clamp(bassP + 19, 45, 67), 0.42 * energy, arpVoice, { phraseId: pid, cutoff: arpCut });
        for (let k = 0; k < 8; k++) {
          const ap = clamp(chordP[k % chordP.length], 50, 79);
          add(0, bt + k * beat * 0.5, beat * 1.1, ap, 0.48 * energy * (k % 2 === 0 ? 1.0 : 0.74), arpVoice, { phraseId: pid, cutoff: arpCut });
        }
      } else {
        const keyVoice = dna.archetype === 'modern-pop' && isPeak ? 'piano' : 'epiano';
        chordP.forEach((cp, k) => {
          add(0, bt, beat * 1.45, cp, 0.50 * energy * (k === 0 ? 1 : 0.84), 'epiano', { phraseId: pid });
          add(0, bt + beat * 1.5, beat * 0.9, cp, 0.42 * energy, keyVoice, { phraseId: pid });
          add(0, bt + beat * 2.5, beat * 1.2, cp, 0.46 * energy, 'epiano', { phraseId: pid });
        });
      }

      // Track 1: Warm Cello (in acousticOnly/ambient) or Sub-Bass
      if (acousticOnly) {
        add(1, bt, bar * 1.06, clamp(bassP, 36, 55), 0.52 * energy, 'cello', { phraseId: pid, swell: 0.22, cutoff: 2600 });
      } else {
        const bassVoice = dna.archetype === 'healing-piano' ? 'cello' : 'subBass';
        add(1, bt, beat * 1.4, bassP, 0.62 * energy, bassVoice, { phraseId: pid });
        add(1, bt + beat * 2.5, beat * 1.35, bassP, 0.54 * energy, bassVoice, { phraseId: pid });
      }

      // Track 2: Translucent Harp (acousticOnly) or synthPluck/bell
      if (energy > 0.42) {
        if (acousticOnly) {
          [0, 2].forEach((off, idx) => {
            add(2, bt + off * beat, beat * 1.8, clamp(chordP[(idx + 1) % chordP.length] + 12, 55, 79), 0.30 * energy, 'harp', {
              phraseId: pid, cutoff: 5800, panOff: idx % 2 ? 0.16 : -0.16
            });
          });
        } else {
          const pVoice = dna.archetype === 'healing-piano' ? 'bell' : 'synthPluck';
          [0.5, 1.5, 2.5, 3.5].forEach((off, idx) => {
            add(2, bt + off * beat, beat * 0.85, chordP[idx % chordP.length] + 12, 0.38 * energy, pVoice, {
              phraseId: pid,
              panOff: idx % 2 ? 0.2 : -0.2
            });
          });
        }
      }

      // Track 3: Silky Viola (acousticOnly) or Wide Analog Synth Pad
      if (acousticOnly) {
        add(3, bt, bar * 1.06, clamp(chordP[1], 52, 69), 0.38 * energy, 'viola', { phraseId: pid, swell: 0.24, cutoff: 3000 });
      } else {
        [chordP[0] + 12, chordP[2] + 12].forEach((pp, k) => {
          add(3, bt, bar * 1.04, pp, 0.44 * energy, 'synthPad', { phraseId: pid, panOff: k ? 0.22 : -0.22 });
        });
      }

      // Track 4: Modern Drum Groove (strictly disabled in Pure-Acoustic Lock!)
      if (!acousticOnly && dna.drumStyle !== 'none' && !cue.dialogue && b < totalBars - 1) {
        const dv = 0.68 * energy;
        add(4, bt, 0.25, 36, dv * 0.92, 'kick', { phraseId: pid });
        add(4, bt + beat * 2.5, 0.22, 36, dv * 0.78, 'kick', { phraseId: pid });
        const backVoice = (dna.drumStyle === 'chorus' || isPeak) ? 'snare' : 'rim';
        add(4, bt + beat * 1.0, 0.18, 38, dv * 0.82, backVoice, { phraseId: pid });
        add(4, bt + beat * 3.0, 0.18, 38, dv * 0.86, backVoice, { phraseId: pid });
        for (let h = 0; h < 8; h++) {
          add(4, bt + h * beat * 0.5, 0.10, 42, dv * (h % 2 === 0 ? 0.46 : 0.30), 'hat', { phraseId: pid, panOff: 0.16 });
        }
      }

      // Track 5: Velvety Mid-Register Violin halo (<= E5 = 76) or shimmering bell/violin
      if (isPeak) {
        if (acousticOnly) {
          add(5, bt, bar * 1.02, clamp(chordP[2], 62, 76), 0.36 * energy, 'violin', { phraseId: pid, swell: 0.28, cutoff: 3200 });
        } else {
          add(5, bt, bar * 0.95, chordP[2] + 12, 0.44 * energy, 'violin', { phraseId: pid, swell: 0.3 });
          add(5, bt, 0.75, chordP[3] + 12, 0.42 * energy, 'bell', { phraseId: pid });
        }
      }

      // Track 6: Original Singing Melody (pure acoustic piano/soft in acousticOnly)
      const leadVoice = acousticOnly
        ? (energy < 0.52 ? 'soft' : 'piano')
        : (dna.archetype === 'healing-piano' ? 'epiano' : (isPeak ? 'popLead' : 'piano'));
      if (b % 4 !== 3 || isPeak) {
        const shift = (b % 4 === 1) ? 1 : (b % 4 === 2 ? 2 : 0);
        hookPat.forEach(([off, ln, dOff]) => {
          const mp = clamp(degToMidi(rootMidi + 12, deg + dOff + shift), 55, acousticOnly ? 81 : 92);
          add(6, bt + off * beat, ln * beat * (acousticOnly ? 1.15 : 0.92), mp, 0.68 * energy, leadVoice, {
            phraseId: pid,
            ...(acousticOnly ? { cutoff: leadVoice === 'soft' ? 4200 : 6200 } : {})
          });
        });
      }
    }

    song.id = 6;
    song.bpm = bpm;
    song.space = acousticOnly ? 18 : (dna.archetype === 'healing-piano' ? 28 : 20);
    song.melody = null;
    song.mix = DWMusic.defaultMix(song);
    song.mix[6].volume = 1.4;
    if (acousticOnly) song.mix[5].volume = -1.2;
    song.summary = `参考《${dna.name}》风格 DNA 生成（${bpm} BPM · ${dna.keyLabel} · ${acousticOnly ? '纯原声锁定' : dna.grooveLabel}）`;
    const prevWins = (song.performance && song.performance.version === 3 && Array.isArray(song.performance.silenceWindows))
      ? song.performance.silenceWindows
      : [];
    song.performance = DWMusic.v3.validatePerformance({
      version: 3,
      seed,
      events,
      anchors: (song.cues || []).map(q => q.at),
      timeMap: [],
      silenceWindows: prevWins,
      stageDepth: acousticOnly
        ? [
          { dry: 1.00, er: 0.13, hall: 0.17 },
          { dry: 0.94, er: 0.15, hall: 0.21 },
          { dry: 0.90, er: 0.17, hall: 0.26 },
          { dry: 0.90, er: 0.18, hall: 0.24 },
          { dry: 0.90, er: 0.16, hall: 0.20 },
          { dry: 0.80, er: 0.22, hall: 0.34 },
          { dry: 1.00, er: 0.12, hall: 0.16 }
        ]
        : [
          { dry: 1.04, er: 0.09, hall: 0.14 },
          { dry: 1.06, er: 0.04, hall: 0.06 },
          { dry: 0.96, er: 0.14, hall: 0.24 },
          { dry: 0.88, er: 0.20, hall: 0.34 },
          { dry: 1.08, er: 0.07, hall: 0.08 },
          { dry: 0.88, er: 0.18, hall: 0.32 },
          { dry: 1.04, er: 0.11, hall: 0.17 }
        ],
      fxEvents: [],
      fxBypass: acousticOnly,
      calBypass: false,
      spaceBypass: false,
      gateBypass: false,
      soundMode: acousticOnly ? 'acoustic' : 'hybrid'
    }, dur);
    return DWMusic.checkedSong(song);
  }

  window.DW_REF_DNA = {
    getVideoWave: () => currentVideoWave,
    clearVideoWave: () => { currentVideoWave = null; },
    loadVideoWaveform,
    detectDialogueWindows,
    analyzeReferenceAudio,
    getRefDNA: () => currentRefDNA,
    clearRefDNA: () => { currentRefDNA = null; },
    dnaToPromptText,
    composeV35FromDNA
  };
})();

/*
 * 导演工作台 · Director Workbench (DWB)
 * Copyright (c) 2026 二次元bug
 * Repository: https://github.com/Jackiepph/director-workbench
 * License: PolyForm-Noncommercial-1.0.0 (Non-Commercial Open Source)
 */
'use strict';
// Only the music track belongs to this service. The board, cards and original media stay untouched.
const fs = require('node:fs/promises');
const path = require('node:path');
const { randomUUID, createHash } = require('node:crypto');
const { target, noLink } = require('./cloud-files');
const { atomicWrite, optional } = require('./store-files');
const envelope = require('../renderer/core/score-envelope');
const AUDIO = '04_assets/audio';
const PROJECTS = AUDIO + '/声场工程';
const time = n => Math.round(n * 1000) / 1000;
const between = (n, min, max) => Number.isFinite(n) && n >= min && n <= max;
const sha = text => createHash('sha256').update(text).digest('hex');
function validateWave(bytes, duration) {
  if (!(bytes instanceof Uint8Array) || !between(duration, .1, 360) ||
      bytes.length !== 44 + Math.round(duration * 48000) * 6) throw Error('配乐数据不完整，请重新渲染。');
  const b = Buffer.from(bytes.buffer, bytes.byteOffset, bytes.byteLength);
  if (b.toString('ascii',0,4) !== 'RIFF' || b.toString('ascii',8,16) !== 'WAVEfmt ' ||
      b.readUInt32LE(4) !== b.length-8 || b.readUInt16LE(20) !== 1 ||
      b.readUInt16LE(22) !== 2 || b.readUInt32LE(24) !== 48000 || b.readUInt16LE(34) !== 24 ||
      b.toString('ascii',36,40) !== 'data' || b.readUInt32LE(40) !== b.length-44) {
    throw Error('需要声场生成的 48 kHz、24 位立体声 WAV。');
  }
  return b;
}
function cleanTitle(s) {
  return String(s || '').replace(/[<>:"/\\|?*\x00-\x1f]/g, '_').trim().replace(/[. ]+$/, '').slice(0, 52) || '未命名配乐';
}
function validateManifest(data, stage) {
  const ids = new Set();
  if (data?.type !== 'DCTW.ScoreTrack' || data.version !== 1 || data.stage !== stage ||
      !Array.isArray(data.items) || data.items.length > 1000 ||
      !data.items.every(x => x && /^sc_[a-f0-9-]{36}$/.test(x.id) && !ids.has(x.id) && ids.add(x.id) &&
        typeof x.name === 'string' && x.name.length <= 90 && typeof x.file === 'string' &&
        /^声场_0[567]_[^\\/:*?"<>|\x00-\x1f]{1,60}_[a-f0-9]{12}\.wav$/.test(x.file) &&
        between(x.at,0,1e7) && between(x.dur,.1,360) && envelope.valid(envelope.values(x),x.dur))) {
    throw Error('音乐轨记录有误，已停止写入并保留原文件。');
  }
  return data;
}
/*
 * SCORE_STORE_MUSIC_ONLY_V3
 *
 * 完整替换 main/score-store.js 中原有 musicOnly(name, data)。
 * 主进程独立验证所有 V3 嵌套字段，不信任渲染进程提交的数据。
 * 无 performance 的既有工程沿用原字段顺序、原 JSON 序列化和原体积限制。
 * validateWave 保持原样。
 */

function musicOnly(name, data) {
  const MAX_V3_EVENTS = 8192;
  const MAX_V3_FX = 64;
  const MAX_V3_ANCHORS = 8192;
  const MAX_V3_MAPS = 2048;
  const MAX_V3_WINDOWS = 1024;
  const DEFAULT_SEED = 20261224;
  const SAMPLE_RATE = 48000;
  const EPS = 1e-8;

  const DEFAULT_STAGE = [
    { dry: 1.00, er: 0.11, hall: 0.13 },
    { dry: 0.94, er: 0.17, hall: 0.23 },
    { dry: 0.90, er: 0.19, hall: 0.28 },
    { dry: 0.86, er: 0.23, hall: 0.35 },
    { dry: 0.96, er: 0.10, hall: 0.13 },
    { dry: 0.88, er: 0.21, hall: 0.32 },
    { dry: 0.92, er: 0.16, hall: 0.24 }
  ];

  const take = (obj, fields) => Object.fromEntries(
    fields.split(" ").map(key => [key, obj[key]])
  );

  function fail(message) {
    throw new Error("配乐工程 V3 数据无效。" + message);
  }

  function own(object, key) {
    return Object.prototype.hasOwnProperty.call(object, key);
  }

  function objectValue(value, path) {
    if (!value || typeof value !== "object" || Array.isArray(value)) {
      fail(path + " 必须是对象");
    }

    const prototype = Object.getPrototypeOf(value);

    if (prototype !== Object.prototype && prototype !== null) {
      fail(path + " 必须是普通数据对象");
    }

    return value;
  }

  function numeric(value, low, high, path) {
    if (
      typeof value !== "number" ||
      !Number.isFinite(value) ||
      value < low ||
      value > high
    ) {
      fail(path + " 必须是范围 [" + low + ", " + high + "] 内的有限数字");
    }

    return value;
  }

  function intValue(value, low, high, path) {
    numeric(value, low, high, path);

    if (!Number.isSafeInteger(value)) {
      fail(path + " 必须是安全整数");
    }

    return value;
  }

  function boolValue(value, path) {
    if (typeof value !== "boolean") {
      fail(path + " 必须是布尔值");
    }

    return value;
  }

  function arrayValue(value, max, path) {
    if (!Array.isArray(value) || value.length > max) {
      fail(path + " 必须是长度不超过 " + max + " 的数组");
    }

    for (let i = 0; i < value.length; i++) {
      if (!own(value, i)) {
        fail(path + " 不允许稀疏数组");
      }
    }

    return value;
  }

  function voiceValue(value, path) {
    if (
      typeof value !== "string" ||
      value.length < 1 ||
      value.length > 64 ||
      !/^[A-Za-z0-9_\-\u3400-\u9fff]+$/.test(value) ||
      value === "__proto__" ||
      value === "prototype" ||
      value === "constructor"
    ) {
      fail(path + " 包含无效音色标识");
    }

    return value;
  }

  function validatePerformance(perf, duration) {
    objectValue(perf, "performance");

    const d = numeric(duration, 1 / SAMPLE_RATE, 360, "duration");

    if (perf.version !== 3) {
      fail("不支持的演奏数据版本");
    }

    const result = {
      version: 3,

      seed: intValue(
        perf.seed === undefined ? DEFAULT_SEED : perf.seed,
        -2147483648,
        4294967295,
        "performance.seed"
      ),

      events: [],
      anchors: [],
      timeMap: [],
      silenceWindows: [],
      stageDepth: [],
      fxEvents: [],
      fxBypass: false
    };

    const events = arrayValue(
      perf.events,
      MAX_V3_EVENTS,
      "performance.events"
    );

    result.events = events.map(function (raw, index) {
      const path = "performance.events[" + index + "]";
      const e = objectValue(raw, path);

      const t = numeric(e.t, 0, d, path + ".t");
      const len = numeric(
        e.len,
        1 / SAMPLE_RATE,
        360,
        path + ".len"
      );

      if (t >= d || t + len > d + EPS) {
        fail(path + " 超出工程时间范围");
      }

      const out = {
        tr: intValue(e.tr, 0, 6, path + ".tr"),
        t,
        len: Math.min(len, d - t),
        pitch: numeric(e.pitch, 0, 127, path + ".pitch"),
        vel: numeric(e.vel, 0.01, 1.2, path + ".vel"),
        voice: voiceValue(e.voice, path + ".voice")
      };

      if (e.expr !== undefined) {
        out.expr = numeric(e.expr, 0.2, 1.5, path + ".expr");
      }

      if (e.swell !== undefined) {
        out.swell = numeric(e.swell, -1, 1, path + ".swell");
      }

      if (e.panOff !== undefined) {
        out.panOff = numeric(e.panOff, -0.6, 0.6, path + ".panOff");
      }

      if (e.cutoff !== undefined) {
        out.cutoff = e.cutoff === 0
          ? 0
          : numeric(e.cutoff, 400, 18000, path + ".cutoff");
      }

      if (e.phraseId !== undefined) {
        out.phraseId = intValue(
          e.phraseId,
          -2147483648,
          2147483647,
          path + ".phraseId"
        );
      }

      if (e.anchor !== undefined) {
        out.anchor = boolValue(e.anchor, path + ".anchor");
      }

      return out;
    });

    const anchors = arrayValue(
      perf.anchors === undefined ? [] : perf.anchors,
      MAX_V3_ANCHORS,
      "performance.anchors"
    );

    result.anchors = Array.from(
      new Set(
        anchors.map(function (a, index) {
          return numeric(a, 0, d, "performance.anchors[" + index + "]");
        })
      )
    ).sort(function (a, b) {
      return a - b;
    });

    const maps = arrayValue(
      perf.timeMap === undefined ? [] : perf.timeMap,
      MAX_V3_MAPS,
      "performance.timeMap"
    );

    result.timeMap = maps.map(function (raw, index) {
      const path = "performance.timeMap[" + index + "]";
      const m = objectValue(raw, path);

      const out = {
        t0: numeric(m.t0, 0, d, path + ".t0"),
        t1: numeric(m.t1, 0, d, path + ".t1"),
        k: numeric(m.k, -0.45, 0.45, path + ".k")
      };

      if (out.t1 - out.t0 < 1 / SAMPLE_RATE) {
        fail(path + " 时间区间过短或方向错误");
      }

      return out;
    }).sort(function (a, b) {
      return a.t0 - b.t0;
    });

    for (let i = 1; i < result.timeMap.length; i++) {
      const previous = result.timeMap[i - 1];
      const current = result.timeMap[i];

      if (current.t0 < previous.t1) {
        fail("timeMap 区间不能重叠");
      }
    }

    const windows = arrayValue(
      perf.silenceWindows === undefined ? [] : perf.silenceWindows,
      MAX_V3_WINDOWS,
      "performance.silenceWindows"
    );

    result.silenceWindows = windows.map(function (raw, index) {
      const path = "performance.silenceWindows[" + index + "]";
      const w = objectValue(raw, path);

      const edgeVal = numeric(w.edge === undefined ? 0.08 : w.edge, 0.005, 5.0, path + ".edge");
      const out = {
        from: numeric(w.from, 0, d, path + ".from"),
        to: numeric(w.to, 0, d, path + ".to"),
        gain: numeric(w.gain, 0, 1, path + ".gain"),
        edge: edgeVal
      };
      if (w.fadeOut !== undefined) {
        out.fadeOut = numeric(w.fadeOut, 0.005, 5.0, path + ".fadeOut");
      }
      if (w.fadeIn !== undefined) {
        out.fadeIn = numeric(w.fadeIn, 0.005, 5.0, path + ".fadeIn");
      }
      if (w.label !== undefined && w.label !== null) {
        out.label = String(w.label).trim().slice(0, 40);
      }
      if (w.preReverb !== undefined) {
        out.preReverb = boolValue(w.preReverb, path + ".preReverb");
      }

      if (out.to <= out.from) {
        fail(path + " 静音窗口必须具有正长度");
      }

      return out;
    }).sort(function (a, b) {
      return a.from - b.from;
    });

    for (let i = 1; i < result.silenceWindows.length; i++) {
      const previous = result.silenceWindows[i - 1];
      const current = result.silenceWindows[i];

      if (
        current.from < previous.to ||
        (
          current.from === previous.to &&
          current.gain !== previous.gain
        )
      ) {
        fail("silenceWindows 含有冲突的目标窗口");
      }
    }

    const stage = perf.stageDepth === undefined
      ? DEFAULT_STAGE
      : arrayValue(
          perf.stageDepth,
          7,
          "performance.stageDepth"
        );

    if (stage.length !== 7) {
      fail("stageDepth 必须精确对应七条轨道");
    }

    result.stageDepth = stage.map(function (raw, index) {
      const path = "performance.stageDepth[" + index + "]";
      const s = objectValue(raw, path);

      return {
        dry: numeric(s.dry, 0, 1.5, path + ".dry"),
        er: numeric(s.er, 0, 1.2, path + ".er"),
        hall: numeric(s.hall, 0, 1.2, path + ".hall")
      };
    });

    const fx = arrayValue(
      perf.fxEvents === undefined ? [] : perf.fxEvents,
      MAX_V3_FX,
      "performance.fxEvents"
    );

    result.fxEvents = fx.map(function (raw, index) {
      const path = "performance.fxEvents[" + index + "]";
      const e = objectValue(raw, path);

      if (e.kind !== "sub" && e.kind !== "airSwell") {
        fail(path + ".kind 不受支持");
      }

      const at = numeric(e.at, 0, d, path + ".at");

      const len = numeric(
        e.len,
        1 / SAMPLE_RATE,
        360,
        path + ".len"
      );

      if (at >= d || at + len > d + EPS) {
        fail(path + " 超出工程时间范围");
      }

      const out = {
        at,
        len: Math.min(len, d - at),
        kind: e.kind,
        vel: numeric(e.vel, 0.01, 1, path + ".vel")
      };

      if (e.pitch !== undefined) {
        out.pitch = numeric(e.pitch, 24, 60, path + ".pitch");
      }

      if (e.gain !== undefined) {
        out.gain = numeric(e.gain, 0, 1, path + ".gain");
      }

      return out;
    });

    if (perf.fxBypass !== undefined) {
      result.fxBypass = boolValue(perf.fxBypass, "performance.fxBypass");
    }
    if (perf.calBypass !== undefined) {
      result.calBypass = boolValue(perf.calBypass, "performance.calBypass");
    }
    if (perf.spaceBypass !== undefined) {
      result.spaceBypass = boolValue(perf.spaceBypass, "performance.spaceBypass");
    }
    if (perf.gateBypass !== undefined) {
      result.gateBypass = boolValue(perf.gateBypass, "performance.gateBypass");
    }
    if (perf.soundMode !== undefined && perf.soundMode !== null) {
      if (perf.soundMode !== "acoustic" && perf.soundMode !== "hybrid" && perf.soundMode !== "electronic") {
        fail("performance.soundMode 必须是 acoustic / hybrid / electronic");
      }
      result.soundMode = perf.soundMode;
    }
    if (perf.composerVersion !== undefined && perf.composerVersion !== null) {
      if (!Number.isInteger(perf.composerVersion) || perf.composerVersion < 3 || perf.composerVersion > 99) {
        fail("performance.composerVersion 无效");
      }
      result.composerVersion = perf.composerVersion;
    }
    if (perf.orchestrationProfile !== undefined && perf.orchestrationProfile !== null) {
      if (perf.orchestrationProfile !== "pure-acoustic" && perf.orchestrationProfile !== "trailer-epic" && perf.orchestrationProfile !== "modern-hybrid") {
        fail("performance.orchestrationProfile 必须是 pure-acoustic / trailer-epic / modern-hybrid");
      }
      result.orchestrationProfile = perf.orchestrationProfile;
    }
    if (perf.stylePreset !== undefined && perf.stylePreset !== null) {
      const validPresets = ["balanced", "layered-pulse", "flowing-lullaby", "intimate-silence", "fractured-signal", "syncopated-impact", "descending-strings"];
      if (typeof perf.stylePreset !== "string" || !validPresets.includes(perf.stylePreset)) {
        fail("performance.stylePreset 无效");
      }
      result.stylePreset = perf.stylePreset;
    }
    if (perf.trackEnvelopes !== undefined && perf.trackEnvelopes !== null) {
      const teObj = objectValue(perf.trackEnvelopes, "performance.trackEnvelopes");
      const cleanTe = {};
      for (const k of Object.keys(teObj)) {
        const idx = Number(k);
        if (!Number.isInteger(idx) || idx < 0 || idx > 6) {
          fail("performance.trackEnvelopes 键必须是 0..6");
        }
        const pts = arrayValue(teObj[k], 128, "performance.trackEnvelopes." + k).map(function (pt, pi) {
          const pObj = objectValue(pt, "performance.trackEnvelopes." + k + "[" + pi + "]");
          return {
            t: numeric(pObj.t, 0, d, "trackEnvelopes." + k + "[" + pi + "].t"),
            db: numeric(pObj.db, -24, 9, "trackEnvelopes." + k + "[" + pi + "].db")
          };
        }).sort(function (a, b) {
          return a.t - b.t;
        });
        if (pts.length) cleanTe[String(idx)] = pts;
      }
      if (Object.keys(cleanTe).length) result.trackEnvelopes = cleanTe;
    }

    return result;
  }

  const song = c => {
    if (!c) {
      return null;
    }

    const s = take(
      c,
      "id d bpm hit variant engine space master fadeIn fadeOut duck from to summary fromShots"
    );

    s.loop = take(c.loop, "a b on");

    s.mix = c.mix.map(m => take(
      m,
      "volume pan mute solo voice"
    ));

    s.cues = c.cues.map(q => {
      const row = take(q, "at label level dialogue");

      if (q.mood) {
        row.mood = q.mood;
      }
      if (q.texture && (q.texture === "normal" || q.texture === "half" || q.texture === "accel")) {
        row.texture = q.texture;
      }
      if (q.joy === true) {
        row.joy = true;
      }
      if (q.silence === true) {
        row.silence = true;
      }

      return row;
    });

    s.melody = c.melody?.map(n => take(
      n,
      "at len note"
    )) || null;

    if (
      own(c, "performance") &&
      c.performance !== undefined &&
      c.performance !== null
    ) {
      if (c.performance.version !== 3) {
        fail("拒绝覆盖无法识别的演奏数据版本");
      }

      if (Number(c.id) !== 6) {
        fail("V3 演奏数据只能随 Style 6 工程保存");
      }

      if (!Array.isArray(c.mix) || c.mix.length !== 7) {
        fail("Style 6 V3 工程必须具有七条混音轨道");
      }

      s.performance = validatePerformance(c.performance, c.d);
    }

    return s;
  };

  const obj = {
    type: "ScoreDesk",
    version: 2,

    song: song(data.song),
    manualSong: song(data.manualSong),

    fields: {
      projectName: name,
      scriptText: "",
      wish: "",
      scene: "",
      aiStyle: "",
      planJSON: "",
      modelName: ""
    },

    preview: {
      sync: true,
      sound: false,
      volume: 40
    },

    video: null
  };

  const json = JSON.stringify(obj, null, 2);

  if (Buffer.byteLength(json) > 2 * 1024 * 1024) {
    throw Error("配乐工程过大，请先单独保存项目。");
  }

  return json;
}
function createScoreStore({cardsDir550, validateDirectory}) {
  async function locate(c) {
    if (!c?.project?.name || !c.scope || !/^0[567]$/.test(c.stage)) throw Error('请打开项目的故事板、镜头卡或成片。');
    const root = path.resolve(cardsDir550(c.project));
    await validateDirectory(c.project, root);
    const stat = await noLink(root);
    if (!stat?.isDirectory()) throw Error('找不到项目文件夹，请先在工作台保存项目。');
    const file = await target(root, PROJECTS + '/音乐轨-' + c.stage + '.json');
    return {root, file};
  }
  async function read(c) {
    const {root,file} = await locate(c);
    const stat = await noLink(file);
    if (stat && (!stat.isFile() || stat.size > 2*1024*1024)) throw Error('音乐轨记录无法读取，已保留原文件。');
    const text = await optional(()=>fs.readFile(file,'utf8'), null);
    const data = text === null ? {type:'DCTW.ScoreTrack',version:1,stage:c.stage,items:[]}
                              : validateManifest(JSON.parse(text), c.stage);
    return {root,file,data,hash:sha(text ?? '')};
  }
  async function view(c, state) {
    state ||= await read(c);
    const items = await Promise.all(state.data.items.map(async x=>{
      const abs = await target(state.root,AUDIO+'/'+x.file);
      const ok = (await noLink(abs))?.isFile();
      return {id:x.id,name:x.name,file:x.file,at:x.at,dur:x.dur,
        path:ok ? abs : '',score:true,missing:!ok,...envelope.values(x)};
    }));
    return {scope:c.scope,stage:c.stage,key:c.key,items};
  }
  const editPath = (root,file) => target(root,PROJECTS+'/'+file.slice(0,-4)+'.声场.json');
  async function reopen(c, id) {
    const {data,root} = await read(c);
    const clip = data.items.find(x=>x.id===id);
    if (!clip) throw Error('这段配乐已移除，请重新选择。');
    const project = await editPath(root,clip.file);
    const stat = await noLink(project);
    if (!stat?.isFile() || stat.size>2*1024*1024) throw Error('未找到可编辑的声场工程，原音乐轨已保留。');
    const p = JSON.parse(await fs.readFile(project,'utf8'));
    if (p?.type!=='ScoreDesk' || p.song?.d!==clip.dur) throw Error('声场工程与音频时长不符。');
    return {clip,song:p.song,manualSong:p.manualSong || null};
  }
  async function change(c, op, check) {
    if (!c.writable) throw Error(c.reason || '环节只读，无法修改音乐轨。');
    const state = await read(c);
    const {root,file,data} = state;
    const ix = data.items.findIndex(x=>x.id===op.id);
    const old = data.items[ix];
    if (op.id && (!old || old.file!==op.file || old.at!==op.previous)) {
      throw Error('这段配乐已变化，请重新读取时间轴。');
    }
    if (!op.id && op.kind!=='write') throw Error('请先选择配乐。');
    let current;
    const created = [];
    try {
      if (op.kind==='unlink') data.items.splice(ix,1);
      else if (op.kind==='mix') {
        if (!envelope.same(envelope.values(old),op.before) || old.dur!==op.dur)
          throw Error('这段配乐已变化，请重新读取时间轴。');
        if (!envelope.valid(op.mix,old.dur)) throw Error('音量或淡入淡出时长超出范围。');
        Object.assign(old,envelope.fit(op.mix,old.dur));
      }
      else if (op.kind==='move' && between(op.at,0,1e7)) old.at = time(op.at);
      else if (op.kind==='write' && between(op.at,0,1e7)) {
        const dur = op.song.d;
        const wave = validateWave(op.wave,dur);
        const name = cleanTitle(op.name);
        const stem = '声场_'+c.stage+'_'+name.slice(0,28)+'_'+randomUUID().replaceAll('-','').slice(0,12);
        current = {id:old?.id || 'sc_'+randomUUID(),name,dur,at:time(op.at),file:stem+'.wav',...envelope.fit(old,dur)};
        if (old) data.items[ix] = current;
        else data.items.push(current);
        const json = musicOnly(name,op);
        const dest = await target(root,AUDIO+'/'+current.file);
        const project = await editPath(root,current.file);
        await fs.mkdir(path.dirname(project),{recursive:true});
        for (const [out,bytes] of [[dest,wave],[project,json]]) {
          const handle = await fs.open(out,'wx');
          created.push(out);
          try { await handle.writeFile(bytes); await handle.sync(); } finally { await handle.close(); }
        }
      } else throw Error('无效的音乐轨操作。');
      validateManifest(data,c.stage);
      const result = await view(c,state);
      await check();
      const latest = await read(c);
      if (latest.file!==file || latest.hash!==state.hash) throw Error('音乐轨已在别处更新，请重新打开时间轴。');
      await atomicWrite(file, JSON.stringify(data,null,2));
      return {...result,current};
    } catch (error) {
      // Only new, exclusively created versions can be rolled back here.
      for (const dest of created) await fs.unlink(dest).catch(()=>{});
      throw error;
    }
  }
  return {locate,view,reopen,change};
}
module.exports = {createScoreStore,validateWave,time,between,sha};

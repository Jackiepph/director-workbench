/*
 * 导演工作台 · Director Workbench (DWB)
 * Copyright (c) 2026 二次元bug
 * Repository: https://github.com/Jackiepph/director-workbench
 * License: PolyForm-Noncommercial-1.0.0 (Non-Commercial Open Source)
 */
'use strict';
const path=require('node:path');
const fs=require('node:fs');
const fsp=fs.promises;
const {Worker}=require('node:worker_threads');
const envelope=require('../renderer/core/score-envelope');
const {pipeline}=require('node:stream/promises');
const {randomUUID,createHash}=require('node:crypto');
const {pathToFileURL}=require('node:url');
const {dwRequest,shared}=require('./ai-gateway');
const {shortCache}=require('./media-index');
const {extract,nonempty}=require('./thumbnail-cache');
const {readJson,atomicWrite}=require('./store-files');
const {mediaResponse,locateMedia,registerStudyFile}=require('./media-protocol');

function createMediaService({wugangDir,resolveFfmpeg}){
  const inflight=new Map(),waiting=[];
  let active=0;
  async function decodeSlot(work){
    if(active>=2)await new Promise(resolve=>waiting.push(resolve));
    else active++;
    try{return await work();}
    finally{if(waiting.length)waiting.shift()();else active--;}
  }
  async function waveformPng(req) {
    try {
      const r = req || {};
      const src = String(r.path || '');
      const cacheDir = path.join(wugangDir(), '_cache', 'waveforms');
      const st0 = await fsp.stat(src).catch(() => null);
      if (!st0?.isFile()) return { ok: false, error: 'NO_SRC' };
      const ff = await resolveFfmpeg();
      if (!ff) return { ok: false, error: 'NO_FFMPEG' };
      await fsp.mkdir(cacheDir, {recursive: true});
      const w = Math.trunc(Math.max(200, Math.min(2000, Number(r.width) || 900)));
      const h = Math.trunc(Math.max(40, Math.min(400, Number(r.height) || 120)));
      const key = createHash('md5').update(src + '|' + st0.size + '|' + st0.mtimeMs + '|' + w + 'x' + h).digest('hex');
      const png = path.join(cacheDir, key + '.png');
      if (!await nonempty(png)) {
        const temp = path.join(cacheDir, '.'+randomUUID()+'.png');
        const args = ['-y', '-t', '120', '-i', src, '-filter_complex',
          'aformat=channel_layouts=mono,apad=whole_len=' + w + ',showwavespic=s=' + w + 'x' + h + ':colors=#7fd4c8',
          '-frames:v', '1', temp];
        try {
          if (!await extract(ff, args, temp, 20000)) return { ok: false, error: 'FFMPEG_FAIL' };
          await fsp.rename(temp, png);
        } finally { await fsp.rm(temp, {force: true}).catch(() => {}); }
      }
      const buf = await fsp.readFile(png);
      return { ok: true, dataUrl: 'data:image/png;base64,' + buf.toString('base64'), file: png };
    } catch (e) { return { ok: false, error: String((e && e.message) || e) }; }
  }

  async function audioPeaks({path:source,bins=1024}){
    if(!Number.isInteger(bins)||bins<1||bins>65536)throw Error('bins 必须为 1 至 65536 之间的整数');
    const dir=path.join(wugangDir(),'_cache','peaks');
    source=await fsp.realpath(source);
    const stat=await fsp.stat(source);
    if(!stat.isFile())throw Error('NO_SRC');
    const key=createHash('sha256').update(JSON.stringify([source,stat.size,stat.mtimeMs,bins,1])).digest('hex');
    const file=path.join(dir,key+'.json');
    if(!inflight.has(file)){
      const promise=(async()=>{
        const cached=await readJson(file);
        if(cached)return {ok:true,...cached,file};
        const ffmpeg=await resolveFfmpeg();
        if(!ffmpeg)throw Error('NO_FFMPEG');
        await fsp.mkdir(dir,{recursive:true});
        const data=await decodeSlot(()=>new Promise((resolve,reject)=>{
          const worker=new Worker(path.join(__dirname,'audio-peaks-worker.js'),{workerData:{
            ffmpeg,source,bins,temp:path.join(dir,randomUUID()+'.pcm.tmp')
          }});
          worker.once('message',reply=>reply.error?reject(Error(reply.error)):resolve(reply.data));
          worker.once('error',reject);
          worker.once('exit',code=>{if(code)reject(Error('音频分析进程退出 '+code));});
        }));
        await atomicWrite(file,JSON.stringify(data));
        return {ok:true,...data,file};
      })().finally(()=>inflight.delete(file));
      inflight.set(file,promise);
    }
    return inflight.get(file);
  }
  return {audioPeaks,waveformPng};
}
function registerMedia({ipcMain,app,dialog,BrowserWindow,windows,wugangDir,projectRoot,cardsDir550,ensureDir,mediaRoots}){
  function handleDownload(channel,handler){
    ipcMain.handle(channel,async(event,req)=>{
      try{return await shared.run({requestId:req?.requestId,scope:req?.scope,owner:event.sender},()=>handler(event,req)).promise;}
      catch(error){return {ok:false,status:0,error:error.message};}
    });
  }
  const cachedExecutable = shortCache(1, 60000);
  function resolveFfmpeg() {
    return cachedExecutable('ffmpeg', async () => {
      const candidates = [process.env.DW_FFMPEG, path.join(path.dirname(process.execPath), 'ffmpeg.exe'),
        path.join(app.getAppPath(), 'bin', 'ffmpeg.exe'), path.join(__dirname, '..', 'bin', 'ffmpeg.exe'),
        path.join(projectRoot(), '..', 'bin', 'ffmpeg.exe')];
      for (const file of new Set(candidates.filter(Boolean))) {
        if ((await fsp.stat(file).catch(() => null))?.isFile()) return file;
      }
      const exec = require('node:util').promisify(require('node:child_process').execFile);
      try {
        const { stdout } = await exec('where', ['ffmpeg'], { encoding: 'utf8', windowsHide: true, timeout: 5000 });
        return stdout.split(/\r?\n/)[0].trim();
      } catch { return ''; }
    });
  }
  ipcMain.handle('dw:default-export-dir', async (_event, project) => {
    try { const d = path.join(cardsDir550(project), '_exports'); ensureDir(d); return { ok: true, path: d }; }
    catch (e) { return { ok: false, error: String((e && e.message) || e) }; }
  });

  async function probeVideoFile(src){
    if(!src || !/\.(?:mp4|mov|webm|m4v|mkv|avi|mpg|mpeg|ogv|ts|m2ts)$/i.test(src))return {ok:false};
    const st=await fsp.stat(src).catch(()=>null);
    if(!st?.isFile())return {ok:false};
    const ff=await resolveFfmpeg();
    if(!ff)return {ok:false};
    return await new Promise(resolve=>{
      require('node:child_process').execFile(ff,['-nostdin','-hide_banner','-protocol_whitelist','file','-i',src],
        {windowsHide:true,timeout:5000,maxBuffer:256*1024},(_err,_out,info)=>{
          const raw=String(info||'');
          const stream=raw.split(/\r?\n/).find(line=>line.includes('Video:') && !line.includes('attached pic'))||'';
          const rate=Number(/\b([\d.]+)\s*(?:fps|tbr)\b/.exec(stream)?.[1]);
          const dim=/\b(\d{2,5})x(\d{2,5})\b/.exec(stream);
          const dm=/Duration:\s*(\d+):(\d+):([\d.]+)/.exec(raw);
          const dur=dm?(Number(dm[1])*3600+Number(dm[2])*60+Number(dm[3])):0;
          resolve({
            ok:true,
            fps:(rate>0 && rate<=240)?rate:0,
            duration:Number.isFinite(dur)?dur:0,
            width:dim?Number(dim[1]):0,
            height:dim?Number(dim[2]):0
          });
        });
    });
  }

  ipcMain.handle('dw:probe-media', async (event, input) => {
    if(event.sender!==windows.main?.webContents)return {ok:false};
    try{
      const raw=typeof input==='string'?input:(input?.url||input?.path||'');
      if(!raw)return {ok:false};
      let src='';
      if(/^dwmedia:\/\//i.test(raw)) src=await locateMedia(raw,await mediaRoots());
      else if(/^file:\/\//i.test(raw)) src=require('node:url').fileURLToPath(raw);
      else src=raw;
      return await probeVideoFile(src);
    }catch(_){return {ok:false};}
  });

  ipcMain.handle('dw:pick-study-video', async () => {
    try{
      const win=BrowserWindow.getFocusedWindow()||windows.main;
      const r=await dialog.showOpenDialog(win||undefined,{
        title:'导入本地影片拉片学习',
        properties:['openFile'],
        filters:[
          {name:'视频文件',extensions:['mp4','mov','mkv','webm','m4v','avi','ts','m2ts']},
          {name:'所有文件',extensions:['*']}
        ]
      });
      if(r.canceled || !r.filePaths?.length)return {ok:false,canceled:true};
      const filePath=r.filePaths[0];
      const reg=registerStudyFile(filePath);
      const meta=await probeVideoFile(filePath).catch(()=>({}));
      const name=path.basename(filePath);
      return {
        ok:true,
        id:'study:'+reg.token,
        studyId:'study:'+reg.token,
        name,title:name,
        path:filePath,
        url:reg.url,
        fps:meta?.fps||24,
        duration:meta?.duration||0,
        width:meta?.width||0,
        height:meta?.height||0
      };
    }catch(err){
      return {ok:false,error:String(err&&err.message||err)};
    }
  });

  ipcMain.handle('dw:register-study-video', async (event, req) => {
    if(event.sender!==windows.main?.webContents)return {ok:false};
    try{
      const filePath=String(req?.path||'');
      if(!filePath)return {ok:false,error:'缺少路径'};
      const st=await fsp.stat(filePath).catch(()=>null);
      if(!st?.isFile())return {ok:false,error:'影片文件已移动或不存在'};
      const reg=registerStudyFile(filePath);
      const meta=await probeVideoFile(filePath).catch(()=>({}));
      return {ok:true,url:reg.url,path:reg.path,fps:meta?.fps||0,duration:meta?.duration||0};
    }catch(err){
      return {ok:false,error:String(err&&err.message||err)};
    }
  });

  ipcMain.handle('dw:take-frame-rate', async (event, url) => {
    if(event.sender!==windows.main?.webContents)return 0;
    try{
      const src=require('node:url').fileURLToPath(url);
      if(!/\.(?:mp4|mov|webm|m4v|mkv)$/i.test(src) || !fs.statSync(src).isFile())return 0;
      const ff=await resolveFfmpeg();
      if(!ff)return 0;
      return await new Promise(resolve=>{
        // With no output FFmpeg only inspects the stream headers.
        require('node:child_process').execFile(ff,['-nostdin','-hide_banner','-protocol_whitelist','file','-i',src],
          {windowsHide:true,timeout:5000,maxBuffer:256*1024},(_err,_out,info)=>{
            const stream=String(info).split(/\r?\n/).find(line=>line.includes('Video:') && !line.includes('attached pic'));
            const rate=Number(/\b([\d.]+) fps\b/.exec(stream||'')?.[1]);
            resolve(rate>0 && rate<=240?rate:0);
          });
      });
    }catch(e){return 0;}
  });
  ipcMain.handle('dw:ffmpeg-info', async () => {
    const ff = await resolveFfmpeg();
    return { ok: !!ff, path: ff, hint: ff ? '' : '未找到 ffmpeg（可放到 bin/ffmpeg.exe 或加入 PATH）' };
  });

  ipcMain.handle('dw:list-audio-assets', async (_event,project) => {
    try {
      const dir = path.join(cardsDir550(project), '04_assets', 'audio');
      ensureDir(dir);
      const out = [];
      fs.readdirSync(dir).forEach((n) => {
        if (n.startsWith('.')) return;
        const fp = path.join(dir, n);
        let st = null;
        try { st = fs.statSync(fp); } catch (_) { return; }
        if (!st.isFile()) return;
        if (!/\.(mp3|wav|m4a|aac|flac|ogg)$/i.test(n)) return;
        out.push({ name: n, path: fp, size: (st.size / 1048576).toFixed(1) + ' MB' });
      });
      return { ok: true, dir, files: out };
    } catch (e) {
      return { ok: false, error: String((e && e.message) || e), files: [] };
    }
  });

  ipcMain.handle('dw:pick-audio', async () => {
    try {
      const r = await dialog.showOpenDialog(windows.main, {
        title: '选择音频',
        properties: ['openFile'],
        filters: [{ name: '音频', extensions: ['mp3', 'wav', 'm4a', 'aac', 'flac', 'ogg'] }]
      });
      if (r.canceled || !r.filePaths || !r.filePaths.length) return { ok: false };
      const fp = r.filePaths[0];
      return { ok: true, path: fp, name: path.basename(fp) };
    } catch (e) {
      return { ok: false, error: String((e && e.message) || e) };
    }
  });

  let exportProc630 = null;
  let exportBusy=false, exportCancelled=false;
  ipcMain.handle('dw:export-cancel', async () => {
    if(exportBusy){exportCancelled=true;exportProc630?.kill();}
    return { ok: true };
  });

  ipcMain.handle('dw:export-ffmpeg', async (_e, req) => {
    if(exportBusy)return {ok:false,error:'已有视频正在导出'};
    exportBusy=true;exportCancelled=false;
    let tempOut;
    try {
      const r = req || {};
      const ff = (r.ffmpeg && (await fsp.stat(r.ffmpeg).catch(() => null))?.isFile()) ? r.ffmpeg : await resolveFfmpeg();
      if (!ff) return { ok: false, error: 'NO_FFMPEG' };
      /* __DW_T691_OUTDIR__ · 默认 雾港/_exports，可自定义到任意目录 */
      const dir=r.outDir || path.join(cardsDir550(r.project),'_exports');
      ensureDir(dir);
      /* __DW_T890_UNIQUE_NAME__ · 时间戳精确到秒 + 环节/范围，避免同一分钟内互相覆盖 */
      const d0 = new Date();
      const pad2 = (n) => String(n).padStart(2, '0');
      const stamp = '' + d0.getFullYear() + pad2(d0.getMonth() + 1) + pad2(d0.getDate())
        + '_' + pad2(d0.getHours()) + pad2(d0.getMinutes()) + pad2(d0.getSeconds());
      const stageTag = String(r.stage || '').replace(/[^0-9]/g, '') || 'XX';
      const scopeTag = String(r.scope || 'all').replace(/[^a-z]/gi, '') || 'all';
      let baseName = String(r.outName || '').trim();
      if (!baseName) baseName = 'export_' + stageTag + '_' + scopeTag + '_' + stamp;
      baseName = baseName.replace(/[^\w一-龥.-]+/g, '_');
      const prores=r.codec==='prores_ks', extension=prores?'.mov':'.mp4';
      let out = path.join(dir, baseName + extension);
      let n = 1;
      while (fs.existsSync(out)) { out = path.join(dir, baseName + '_' + (n++) + extension); }
      tempOut=path.join(dir,'.dw-export-'+require('crypto').randomUUID()+extension);
      const inputs = Array.isArray(r.inputs) ? r.inputs.filter((x) => x && x.path && fs.existsSync(x.path)) : [];
      if (!inputs.length) return { ok: false, error: '没有可用的视频源（先在 06 镜头卡选用视频 / 07 上传成片）' };
      const [w, h] = String(r.res || '1920x1080').split('x').map(Number);
      const fps = Math.max(1, Number(r.fps) || 30);
      const cpProbe = require('child_process');
      /* __DW_T860_ASYNC_PROBE__ · 音轨探测改成异步，避免阻塞主进程（原 spawnSync 每条最多卡 8s） */
      const hasAudioAsync = (f) => new Promise((resolve) => {
        try {
          const pr = cpProbe.spawn(ff, ['-hide_banner', '-i', f], { windowsHide: true });
          let buf = '';
          const done = (v) => { try { pr.kill(); } catch (_) {} resolve(v); };
          pr.stderr.on('data', (d) => { buf += d.toString(); if (/Stream #.*Audio:/.test(buf)) done(true); });
          pr.on('error', () => done(false));
          pr.on('close', () => done(/Stream #.*Audio:/.test(buf)));
          setTimeout(() => done(/Stream #.*Audio:/.test(buf)), 6000);
        } catch (_) { resolve(false); }
      });
      const durs = [];
      const args = ['-y'];
      inputs.forEach((x) => {
        const ss = Math.max(0, Number(x.in) || 0);
        const to = Number(x.out) || 0;
        const dur = Math.max(0.05, to > ss ? (to - ss) : (Number(x.dur) || 2));
        durs.push(dur/(Number(x.speed)||1));
        /* __DW_T786_IMAGES__ · 图片素材按“静帧循环”进入时间轴，导出才与时间轴一致 */
        const isImg = /\.(jpe?g|png|webp|bmp|gif)$/i.test(String(x.path));
        if (isImg) {
          args.push('-loop', '1', '-t', String(dur), '-i', x.path);
        } else {
          if (ss > 0) args.push('-ss', String(ss));
          args.push('-t', String(dur));
          args.push('-i', x.path);
        }
      });
      const withAudio = await Promise.all(inputs.map((x) => {
        if (/\.(jpe?g|png|webp|bmp|gif)$/i.test(String(x.path))) return Promise.resolve(false);
        return hasAudioAsync(x.path);
      }));
      if(exportCancelled)return {ok:false,error:'已取消导出'};
      const pix=prores?'yuv422p10le':'yuv420p';
      const vchain = inputs.map((clip,i) => '['+i+':v]setpts=(PTS-STARTPTS)/'+(Number(clip.speed)||1)+',scale='+w+':'+h+':force_original_aspect_ratio=decrease,pad='+w+':'+h+':(ow-iw)/2:(oh-ih)/2,setsar=1,fps='+fps+',format='+pix+'[v'+i+']');
      const extraInputs = [];
      let nextIdx = inputs.length;
      const achain = inputs.map((_, i) => {
        if (withAudio[i]) {
          return '[' + i + ':a]aresample=48000,aformat=sample_fmts=fltp:channel_layouts=stereo,atempo='+(Number(inputs[i].speed)||1)+',asetpts=N/SR/TB,atrim=0:' + durs[i] + ',apad=whole_dur=' + durs[i] + ',atrim=0:' + durs[i] + '[a' + i + ']';
        }
        /* 没有音轨 → 生成等长静音 */
        extraInputs.push(['-f', 'lavfi', '-t', String(durs[i]), '-i', 'anullsrc=r=48000:cl=stereo']);
        const idx = nextIdx++;
        return '[' + idx + ':a]aformat=sample_fmts=fltp:channel_layouts=stereo,atrim=0:' + durs[i] + '[a' + i + ']';
      });
      /* 静音输入追加在主输入之后（索引从 inputs.length 起，与 achain 中的 nextIdx 一致） */
      args.push(...extraInputs.flat());
      const chain = vchain.concat(achain).join(';')
        + ';' + inputs.map((_, i) => '[v' + i + '][a' + i + ']').join('') + 'concat=n=' + inputs.length + ':v=1:a=1[vout][aout]';
      /* __DW_T761_MIX__ · 时间轴「音效/音乐」轨混入成片 */
      let amixTail = '[aout]';
      let chainFinal = chain;
      {
        const extra=Array.isArray(r.extraAudio)?r.extraAudio.filter(a=>a?.path&&fs.existsSync(a.path)&&!(a.score&&a.gain===0)):[];
        if(extra.length){
          const parts=[],ordinary=[],scores=[];
          const samples=n=>Math.max(0,Math.round(n*48000));
          extra.forEach((a,k)=>{
            const idx=nextIdx++,start=Math.max(0,Number(a.in)||0),delay=Math.max(0,Math.round((Number(a.at)||0)*1000));
            const dur=Math.max(1/48000,Number(a.dur)||3);
            const mix=a.score?envelope.values(a):{gain:Math.max(0,Math.min(2,Number(a.gain??.85))),fadeIn:0,fadeOut:0};
            const full=Number(a.sourceDuration??(start+dur));
            if(a.score&&(!Number.isFinite(full)||full>120.001||!envelope.valid(mix,full)))throw Error('音量或淡入淡出时长超出范围。');
            const label='[x'+k+']',filters=['aresample=48000','aformat=sample_fmts=fltp:channel_layouts=stereo'];
            args.push('-ss',String(start),'-i',a.path);
            if(mix.fadeIn||mix.fadeOut){
              // Evaluate fades at the original WAV sample, even when exporting a work area in the middle.
              filters.push('asettb=1/48000','asetpts=N+'+samples(start));
              if(mix.fadeIn)filters.push('afade=t=in:ss=0:ns='+Math.max(1,samples(mix.fadeIn)));
              if(mix.fadeOut)filters.push('afade=t=out:ss='+samples(full-mix.fadeOut)+':ns='+Math.max(1,samples(mix.fadeOut)));
              filters.push('asetpts=N/SR/TB');
            }
            filters.push('atrim=end_sample='+Math.max(1,samples(dur)),'volume='+mix.gain,'adelay='+delay+'|'+delay);
            parts.push('['+idx+':a]'+filters.join(',')+label);
            (a.score?scores:ordinary).push(label);
          });
          // Preserve existing SFX balance. Adding a silent or delayed score must not turn down dialogue.
          if(ordinary.length){
            parts.push(amixTail+ordinary.join('')+'amix=inputs='+(ordinary.length+1)+':duration=first:dropout_transition=0[baseaudio]');
            amixTail='[baseaudio]';
          }
          if(scores.length){
            parts.push(amixTail+scores.join('')+'amix=inputs='+(scores.length+1)+':duration=first:normalize=0,'+
              'alimiter=limit=0.98:level=0:latency=1[aoutmix]');
            amixTail='[aoutmix]';
          }
          chainFinal=chain+';'+parts.join(';');
        }
      }
      args.push('-filter_complex', chainFinal || chain, '-map', '[vout]', '-map', amixTail,
        '-c:v', r.codec || 'libx264', '-b:v', r.bitrate || '20M', '-pix_fmt', pix,
        '-c:a', 'aac', '-b:a', '192k', '-ar', '48000',
        '-progress', 'pipe:1', '-nostats', tempOut);
      const cp = require('child_process');
      exportProc630 = cp.spawn(ff, args, { windowsHide: true, shell: /\.(cmd|bat)$/i.test(ff) });
      const totalDur=durs.reduce((sum,d)=>sum+d,0);
      let buf = '';
      exportProc630.stdout.on('data', (d) => {
        buf += d.toString();
        const lines = buf.split(String.fromCharCode(10)).map(function (x) { return x.replace(String.fromCharCode(13), ''); });
        buf = lines.pop() || '';
        for (const ln of lines) {
          const m = /^out_time_(?:ms|us)=(\d+)/.exec(ln);
          if (m && totalDur > 0 && windows.main && !windows.main.isDestroyed()) {
            const t = Number(m[1]) / 1e6;
            windows.main.webContents.send('dw:export-progress', { pct: Math.max(0, Math.min(99, Math.round(t / totalDur * 100))), t, total: totalDur });
          }
          if (/^progress=end/.test(ln) && windows.main && !windows.main.isDestroyed()) {
            windows.main.webContents.send('dw:export-progress', { pct: 100, done: true });
          }
        }
      });
      let stderr='';
      exportProc630.stderr.on('data',d=>{stderr=(stderr+d).slice(-1600);});
      const result=await new Promise((resolve) => {
        exportProc630.on('error', (err) => { exportProc630 = null; resolve({ ok: false, error: String(err && err.message || err) }); });
        exportProc630.on('close', (code) => {
          exportProc630 = null;
          resolve(code===0 && !exportCancelled ? {ok:true,out,dir,ffmpeg:ff} : {ok:false,error:exportCancelled?'已取消导出':'ffmpeg '+code+' · '+stderr.trim().split(/\r?\n/).slice(-2).join(' ')});
        });
      });
      if(result.ok)await fs.promises.rename(tempOut,out);
      return result;
    } catch (e) {
      return { ok: false, error: String((e && e.message) || e) };
    } finally {
      exportProc630=null;exportBusy=false;
      if(tempOut)await fs.promises.unlink(tempOut).catch(()=>{});
    }
  });

  ipcMain.handle('dw:write-export-spec', async (_e, spec) => {
    try {
      const dir = path.join(wugangDir(), '_exports');
      ensureDir(dir);
      const stamp = new Date().toISOString().replace(/[-:T]/g, '').slice(0, 12);
      const base = 'export_' + stamp;
      const sp = spec || {};
      const fps = Number(sp.fps) || 30;
      const [w, h] = String(sp.res || '1920x1080').split('x').map(Number);
      const codec = sp.codec || 'libx264';
      const br = sp.bitrate || '20M';
      const clips = Array.isArray(sp.clipIds) ? sp.clipIds : [];
      const parts = clips.length ? clips : ['clip1'];
      const filter = parts.map((_, i) => '[' + i + ':v]scale=' + w + ':' + h + ':force_original_aspect_ratio=decrease,pad=' + w + ':' + h + ':(ow-iw)/2:(oh-ih)/2,setsar=1,fps=' + fps + '[v' + i + ']').join(';')
        + ';' + parts.map((_, i) => '[v' + i + ']').join('') + 'concat=n=' + parts.length + ':v=1:a=0[vout]';
      const cmd = ['ffmpeg', '-y']
        .concat(parts.map((id) => '-i "<源:' + id + '>"'))
        .concat(['-filter_complex', JSON.stringify(filter), '-map', '[vout]', '-c:v', codec, '-b:v', br, '-pix_fmt', 'yuv420p', '"' + path.join(dir, base + '.mp4') + '"'])
        .join(' ');
      const payload = Object.assign({}, sp, { base, width: w, height: h, filter, ffmpeg: cmd, note: clips.length ? '' : '未选择镜头：按整条工作区导出（示例占位）' });
      const specPath = path.join(dir, base + '.json');
      fs.writeFileSync(specPath, JSON.stringify(payload, null, 2), 'utf8');
      fs.writeFileSync(path.join(dir, base + '.cmd.txt'), cmd + String.fromCharCode(13) + String.fromCharCode(10), 'utf8');
      return { ok: true, path: specPath, dir, cmd };
    } catch (e) {
      return { ok: false, error: String((e && e.message) || e) };
    }
  });

  /* ===== __DW_T671_WAVEFORM__ · 用 ffmpeg 生成音频波形 PNG（缓存），供时间轴显示 ===== */
  /* ===== __DW_T990_THUMB_CACHE__ · 缩略图磁盘缓存：重启不变、切换秒开 ===== */
  const THUMB_DIR = () => {
    try { return path.join(wugangDir(), '_cache', 'thumbs'); }
    catch (_) { return path.join(projectRoot(), '_cache', 'thumbs'); }
  };
  const { thumbnailCache } = require('./thumbnail-cache');
  const thumbnails = thumbnailCache(app, resolveFfmpeg);
  setTimeout(async () => {
    try { await thumbnails.prune(THUMB_DIR()); } catch (_) {}
  }, 8000).unref();

  ipcMain.handle('dw:thumb-manifest', async (_e, req) => {
    try { return { ok: true, items: await thumbnails.manifest(THUMB_DIR(), req) }; }
    catch (err) { return { ok: false, items: [], error: err.message }; }
  });
  ipcMain.handle('dw:thumb-get', async (_e, req) => {
    try { return await thumbnails.get(THUMB_DIR(), req); }
    catch (err) { return { ok: false, error: err.message }; }
  });

  async function saveMediaFile(file, source) {
    const temp = path.join(path.dirname(file), '.dw-save-'+randomUUID()+'.tmp');
    try {
      if (typeof source === 'string') await fsp.copyFile(source, temp, fs.constants.COPYFILE_EXCL);
      else await pipeline(source, fs.createWriteStream(temp, {flags:'wx'}));
      const {size} = await fsp.stat(temp);
      await fsp.rename(temp,file);
      return size;
    } catch (err) {
      await fsp.rm(temp,{force:true}).catch(() => {});
      throw err;
    }
  }
  let lastMediaStamp = 0;

  // 下载远程生成物到 project-data/_generated/{images|audio|video}，返回 file:// 地址
  handleDownload('dw:save-remote-media', async (_e, req) => {
    try {
      req = req || {};
      const kind = req.kind === 'audio' ? 'audio' : (req.kind === 'video' ? 'video' : 'image');
      const destinationProject=req.project?cardsDir550(req.project):wugangDir();
      const r = await dwRequest(String(req.url || ''), { method: 'GET', timeout: 90000, stream: true });
      if (r.status < 200 || r.status >= 300) {
        r.stream.destroy();
        return { ok: false, status: r.status, error: 'HTTP ' + r.status };
      }
      try {
        const ct = String(r.headers['content-type'] || '');
        let ext = '';
        try { ext = (path.extname(new URL(String(req.url)).pathname) || '').replace('.', '').toLowerCase(); } catch (_) {}
        if (!/^[a-z0-9]{2,4}$/.test(ext)) ext = '';
        if (!ext) {
          if (/png/i.test(ct)) ext = 'png'; else if (/jpe?g/i.test(ct)) ext = 'jpg'; else if (/webp/i.test(ct)) ext = 'webp';
          else if (/wav/i.test(ct)) ext = 'wav'; else if (/mpeg|mp3/i.test(ct)) ext = 'mp3'; else if (/mp4/i.test(ct)) ext = 'mp4';
          else ext = kind === 'audio' ? 'wav' : (kind === 'video' ? 'mp4' : 'png');
        }
        const base = String(req.name || kind).replace(/[^\w\u4e00-\u9fa5-]+/g, '_').slice(0, 40) || kind;
        // v0.77: prefer project tree subdir (e.g. 04_assets/chr) under 雾港
        let destDir;
        const relDir = String(req.relDir || req.subdir || '').replace(/\\/g, '/').replace(/^\/+/, '').replace(/\.\./g, '');
        if (relDir) {
          destDir = path.join(destinationProject, ...relDir.split('/').filter(Boolean));
        } else {
          /* FIX194: 生成默认落「历史生成」；发送到环节时由调用方显式传 04_assets/... */
          destDir = path.join(destinationProject, kind === 'audio' ? 'audio' : (kind === 'video' ? '06_video' : '历史生成'));
        }
        await fsp.mkdir(path.join(destinationProject, '历史生成'), {recursive:true});
        await fsp.mkdir(destDir, {recursive:true});
        lastMediaStamp = Math.max(Date.now(),lastMediaStamp+1);
        const file = path.join(destDir, base + '_' + lastMediaStamp + '.' + ext);
        const bytes = await saveMediaFile(file,r.stream);
        const relPath = path.relative(destinationProject, file).split(path.sep).join('/');
        return { ok: true, status: r.status, path: file, relPath, relDir: relDir || path.relative(destinationProject, destDir).split(path.sep).join('/'), fileUrl: pathToFileURL(file).toString(), bytes, contentType: ct, name: path.basename(file) };
      } finally { r.stream.destroy(); }
    } catch (err) {
      return { ok: false, status: 0, error: String(err && err.message || err) };
    }
  });

  // v0.84.90: native save dialog for API form 「下载」
  handleDownload('dw:save-media-as', async (_e, req) => {
    try {
      req = req || {};
      const { dialog } = require('electron');
      const kind = req.kind === 'audio' ? 'audio' : (req.kind === 'video' ? 'video' : 'image');
      let ext = kind === 'audio' ? 'wav' : (kind === 'video' ? 'mp4' : 'png');
      const url = String(req.url || req.fileUrl || req.mediaUrl || '');
      let local = String(req.path || req.localPath || '');
      if (local && !(await fsp.stat(local).catch(() => null))?.isFile()) local = '';
      if (!local && /^file:/i.test(url)) local = require('node:url').fileURLToPath(url);
      const remote = !local && /^https?:/i.test(url);
      if (!local && !remote) return { ok: false, error: '无可保存内容' };
      const suffix = path.extname(local || new URL(url).pathname).slice(1).toLowerCase();
      if (/^[a-z0-9]{2,5}$/.test(suffix)) ext = suffix;
      const base = String(req.name || kind).replace(/[^\w\u4e00-\u9fa5.-]+/g, '_').slice(0, 60) || kind;
      const filters = kind === 'video'
        ? [{ name: 'Video', extensions: ['mp4', 'webm', 'mov'] }]
        : (kind === 'audio'
          ? [{ name: 'Audio', extensions: ['wav', 'mp3', 'm4a'] }]
          : [{ name: 'Image', extensions: ['png', 'jpg', 'jpeg', 'webp'] }]);
      const win = BrowserWindow.getFocusedWindow() || windows.main;
      const result = await dialog.showSaveDialog(win || undefined, {
        title: '下载生成素材',
        defaultPath: base + '.' + ext,
        filters: filters.concat([{ name: 'All', extensions: ['*'] }])
      });
      if (result.canceled || !result.filePath) return { ok: false, canceled: true };
      let source = local;
      if (remote) {
        const r = await dwRequest(url,{method:'GET',timeout:90000,stream:true});
        if (r.status < 200 || r.status >= 300) {
          r.stream.destroy();
          return { ok:false, error:'HTTP '+r.status };
        }
        source = r.stream;
      }
      const bytes = await saveMediaFile(result.filePath,source);
      return { ok: true, path: result.filePath, bytes };
    } catch (err) {
      return { ok: false, error: String(err && err.message || err) };
    }
  });


  const service=createMediaService({wugangDir,resolveFfmpeg});
  ipcMain.handle('dw:waveform-png',(_event,req)=>service.waveformPng(req));
  ipcMain.handle('dw:audio-peaks',async(_event,req)=>{
    try{return await service.audioPeaks(req);}catch(error){return {ok:false,error:error.message};}
  });
  return {resolveFfmpeg,registerDwMediaProtocol(protocol){
    protocol.handle('dwmedia',async request=>mediaResponse(request,await mediaRoots()));
  }};
}
module.exports={createMediaService,registerMedia,mediaResponse,locateMedia};

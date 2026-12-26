/*
 * 导演工作台 · Director Workbench (DWB)
 * Copyright (c) 2026 二次元bug
 * Repository: https://github.com/Jackiepph/director-workbench
 * License: PolyForm-Noncommercial-1.0.0 (Non-Commercial Open Source)
 */
'use strict';
const fs = require('node:fs/promises');
const path = require('node:path');
const { spawn } = require('node:child_process');
const { fileURLToPath } = require('node:url');
const { randomUUID, createHash } = require('node:crypto');
const { time, between, validateWave } = require('./score-store');
const { atomicWrite } = require('./store-files');
const VIDEO = /\.(?:mp4|webm|mov|mkv|m4v|avi|ogv|mpeg|mpg|wmv|3gp)$/i;
const STILL = /\.(?:png|jpe?g|webp|bmp|gif)$/i;
const num = n=>String(+n.toFixed(6));
const local = ['-protocol_whitelist','file,pipe'];
async function sourcePath(value, still=false) {
  let file = String(value || '');
  if (file.startsWith('file:')) file = fileURLToPath(file);
  if (!path.isAbsolute(file) || /[\0\n\r]/.test(file) ||
      (!VIDEO.test(file) && !(still && STILL.test(file))) || !(await fs.stat(file)).isFile()) {
    throw Error('请先将视频或图片保存到本机，再读取画面。');
  }
  return path.resolve(file);
}
function validateSpan(start,duration) {
  if (!between(start,0,1e8) || !between(duration,.1,360)) throw Error('片段长度需在 0.1 至 360 秒之间。');
}
function tempo(speed) {
  const parts=[];
  while (speed<.5) { parts.push('atempo=0.5'); speed*=2; }
  while (speed>2) { parts.push('atempo=2'); speed/=2; }
  return [...parts,'atempo='+num(speed)].join(',');
}
function createScoreMedia({app,dialog,resolveFfmpeg,win,getParent=()=>win,getLanguage=()=>'zh'}) {
  const folder = path.join(app.getPath('temp'),'DCTW-Score-'+randomUUID());
  let stopped = false;
  const jobs = new Map();
  const previewCache = new Map();
  function cancel(id) {
    const job = jobs.get(id);
    if (job) { job.cancelled = true; for (const child of job.procs) child.kill(); }
  }
  async function dispose() {
    stopped=true;
    for (const id of jobs.keys()) cancel(id);
    // This path is created internally with a fresh UUID for this window.
    if (path.dirname(folder)===path.resolve(app.getPath('temp')) && /^DCTW-Score-[a-f0-9-]{36}$/.test(path.basename(folder))) {
      await fs.rm(folder,{recursive:true,force:true,maxRetries:5,retryDelay:180}).catch(()=>{});
    }
  }
  async function withJob(id, work) {
    if (stopped || jobs.has(id)) throw Error('当前操作正在进行。');
    const job = {procs:new Set(),cancelled:false};
    jobs.set(id,job);
    try {
      let exe = await resolveFfmpeg();
      if (!exe) throw Error('未找到工作台的 FFmpeg，请检查 bin 文件夹。');
      exe = exe.replace(/([\\/])app\.asar([\\/])/i,'$1app.asar.unpacked$2');
      if (stopped || job.cancelled) throw Error('操作已取消。');
      await fs.mkdir(folder,{recursive:true});
      const run = (args,probe=false,timeout=180000,onStdout=null)=>new Promise((resolve,reject)=>{
        if (stopped || job.cancelled) return reject(Error('操作已取消。'));
        const proc = spawn(exe,['-hide_banner','-nostdin',...args],{windowsHide:true,shell:false,stdio:['ignore','pipe','pipe']});
        job.procs.add(proc);
        let out='',err='',timeoutHit=false;
        const timer = setTimeout(()=>{timeoutHit=true;proc.kill();},timeout);
        proc.stderr.on('data',b=>{err=(err+b.toString()).slice(-8000);});
        proc.stdout.on('data',b=>{
          const chunk=b.toString();
          if(onStdout)try{onStdout(chunk)}catch{}
          if(out.length<1024*1024)out+=chunk;
        });
        proc.once('error',e=>{clearTimeout(timer);job.procs.delete(proc);reject(e);});
        proc.once('close',code=>{
          clearTimeout(timer);job.procs.delete(proc);
          if (stopped || job.cancelled) return reject(Error('操作已取消。'));
          if (timeoutHit) return reject(Error('处理画面超时，可缩短范围重试。'));
          if (probe) return resolve(err);
          if (!code) return resolve(out);
          reject(Error('画面处理失败，'+(err.trim().slice(-480) || '请检查本地视频能否解码。')));
        });
      });
      return await work(run);
    } finally {
      cancel(id);
      jobs.delete(id);
    }
  }
  async function probe(run, file) {
    const s=await run([...local,'-i',file],true,25000);
    const dims=s.match(/Stream #.*?Video:.*?\b(\d{2,5})x(\d{2,5})\b/);
    const dur=s.match(/Duration: (\d+):(\d+):([\d.]+)/);
    return {video:/Stream #.*?Video:/.test(s),audio:/Stream #.*?Audio:/.test(s),
      duration:dur ? Number(dur[1])*3600+Number(dur[2])*60+Number(dur[3]) : 0,
      ratio:dims ? Number(dims[1])/Number(dims[2]) : 16/9};
  }
  // Build a local reference movie. Cuts snap to the cumulative frame index, never
  // to a sum of individually rounded shots. The WAV and cue times remain in ms.
  async function preview(pieces,duration,forceProxy,progress) {
    validateSpan(0,duration);
    if (!pieces.length || pieces.length>128) throw Error('每次可读取 1 至 128 个镜头，请缩短范围。');
    const emit = (msg, detail) => { try { progress?.(msg, detail); } catch {} };
    // Fast proxy cache hit when the exact same shot selection was already synthesized in this session
    const cacheSig = createHash('sha1').update(JSON.stringify({
      d: duration, f: !!forceProxy,
      p: pieces.map(s => [s.path || '', s.at, s.end, s.from, s.speed])
    })).digest('hex');
    const cached = previewCache.get(cacheSig);
    if (cached && cached.path) {
      const ok = await fs.stat(cached.path).then(st => st.isFile() && st.size > 0).catch(() => false);
      if (ok) {
        emit('已复用参考画面缓存', { phase: 'done', pct: 96, done: pieces.length, total: pieces.length, cached: true });
        return { ...cached };
      }
      previewCache.delete(cacheSig);
    }
    return withJob('preview',async run=>{
      // Validate inputs and resolve file paths first
      const resolved = new Array(pieces.length).fill(null);
      const uniqueFiles = new Map();
      for (let i=0; i<pieces.length; i++) {
        const s=pieces[i];
        if (!between(s.speed,.01,100) || !between(s.from,0,1e8)) throw Error('镜头的速度或入点无效。');
        if (!s.path) continue;
        try {
          const file=await sourcePath(s.path,true);
          resolved[i]=file;
          if (!uniqueFiles.has(file)) uniqueFiles.set(file,null);
        } catch {}
      }
      // 4-way concurrent probing (cuts 14-shot probe time by ~3-4x!)
      const fileList = [...uniqueFiles.keys()];
      let probedFiles = 0;
      const concurrency = Math.min(4, Math.max(1, fileList.length));
      let cursor = 0;
      const worker = async () => {
        while (cursor < fileList.length) {
          const file = fileList[cursor++];
          const meta = await probe(run, file);
          uniqueFiles.set(file, meta);
          probedFiles++;
          const doneShots = Math.min(pieces.length, Math.max(1, Math.round((probedFiles / Math.max(1, fileList.length)) * pieces.length)));
          const pct = 6 + Math.round((probedFiles / Math.max(1, fileList.length)) * 24);
          emit('读取镜头素材　' + doneShots + ' / ' + pieces.length, {
            phase: 'probe', pct, done: doneShots, total: pieces.length
          });
        }
      };
      if (fileList.length) {
        emit('正在读取镜头素材　0 / ' + pieces.length, { phase: 'probe', pct: 5, done: 0, total: pieces.length });
        await Promise.all(Array.from({ length: concurrency }, worker));
      }
      for (let i=0; i<pieces.length; i++) {
        const s=pieces[i], file=resolved[i];
        if (!file) continue;
        const meta=uniqueFiles.get(file);
        if (!meta?.video || (!STILL.test(file) && meta.duration && meta.duration<=s.from)) continue;
        s.media={...meta,file,still:STILL.test(file)};
      }
      const first=pieces.find(s=>s.media);
      const missing=pieces.filter(s=>!s.media).length;
      if (!first) return {path:'',start:0,missing,proxy:false};
      if (pieces.length===1 && !forceProxy && !first.media.still && first.speed===1 &&
          first.media.duration>=first.from+duration-.01 && /\.(mp4|webm|m4v)$/i.test(first.media.file)) {
        emit('参考画面已就绪', { phase: 'done', pct: 95, done: 1, total: 1 });
        return {path:first.media.file,start:first.from,missing,proxy:false};
      }
      emit('正在合成参考画面与原声　0%', { phase: 'encode', pct: 32, encPct: 0, done: pieces.length, total: pieces.length, duration });
      const ratio=first.media.ratio;
      const [w,h]=ratio<.85 ? [540,960] : ratio<1.25 ? [720,720] : [960,540];
      const fps=30, args=['-v','error','-filter_complex_threads','4'], filters=[], vs=[], as=[];
      let frame=0,idx=0;
      for (const [i,s] of pieces.entries()) {
        const d=time(s.end-s.at), last=i===pieces.length-1;
        const until=last?Math.ceil(duration*fps):Math.round(s.end*fps);
        const count=Math.max(0,until-frame);
        frame=until;
        const a='[a'+i+']',v='[v'+i+']',m=s.media;
        if (m) {
          args.push(...local,'-threads','2');
          if (!m.still) args.push('-ss',num(s.from),'-t',num(d*s.speed+.06));
          args.push('-i',m.file);
        }
        if (count) {
          const source=m?'['+idx+':v:0]setpts=(PTS-STARTPTS)/'+num(s.speed)+
            ',scale='+w+':'+h+':force_original_aspect_ratio=decrease:force_divisible_by=2,pad='+w+':'+h+':(ow-iw)/2:(oh-ih)/2,setsar=1'+
            ',tpad=stop_mode=clone:stop_duration='+num(d+.2)+',fps='+fps :
            'color=c=0x1b2329:s='+w+'x'+h+':r='+fps;
          filters.push(source+',format=yuv420p,trim=end_frame='+count+',setpts=PTS-STARTPTS'+v);
          vs.push(v);
        }
        const audio=m?.audio?'['+idx+':a:0]aresample=48000,aformat=sample_fmts=fltp:channel_layouts=stereo,'+
          tempo(s.speed)+',apad=whole_dur='+num(d):'anullsrc=r=48000:cl=stereo';
        filters.push(audio+',atrim=end_sample='+Math.round(d*48000)+',asetpts=N/SR/TB'+a);
        as.push(a);
        if (m) idx++;
      }
      filters.push(vs.join('')+'concat=n='+vs.length+':v=1:a=0[vout]');
      filters.push(as.join('')+'concat=n='+as.length+':v=0:a=1[aout]');
      const id=randomUUID(),graph=path.join(folder,id+'.txt'),dest=path.join(folder,'时间轴预览-'+id.slice(0,10)+'.mp4');
      const spec=filters.join(';\n');
      const external=spec.length+args.join(' ').length>23500;
      if(external)await fs.writeFile(graph,spec);
      try {
        let lastEmit = 0, lastEncPct = -1, progBuf = '';
        const onProg = (chunk) => {
          progBuf += chunk;
          const lines = progBuf.split(/\r?\n/);
          progBuf = lines.pop() || '';
          for (const line of lines) {
            const m = line.match(/^out_time_us=(\d+)/);
            if (!m) continue;
            const curSec = Number(m[1]) / 1e6;
            const encPct = Math.min(99, Math.max(0, Math.round((curSec / Math.max(duration, 0.1)) * 100)));
            const now = Date.now();
            if (encPct !== lastEncPct && (now - lastEmit >= 110 || encPct >= 99)) {
              lastEmit = now; lastEncPct = encPct;
              const pct = 32 + Math.round(encPct * 0.62);
              const shotIdx = Math.min(pieces.length - 1, Math.max(0, pieces.findIndex(s => curSec < s.end)));
              emit('正在合成参考画面与原声　' + encPct + '%', {
                phase: 'encode', pct, encPct, curSec: time(curSec), duration,
                shotIndex: shotIdx >= 0 ? shotIdx : pieces.length - 1,
                done: pieces.length, total: pieces.length
              });
            }
          }
        };
        const encode=opt=>run([...args,...opt,'-map','[vout]','-map','[aout]','-c:v','libx264',
          '-threads','0','-pix_fmt','yuv420p','-preset','ultrafast','-crf','23','-c:a','aac','-ar','48000','-b:a','160k',
          '-progress','pipe:1','-nostats',dest],false,600000,onProg);
        if(!external) await encode(['-filter_complex',spec]);
        else {
          try { await encode(['-/filter_complex',graph]); }
          catch(e){
            if(!/Unrecognized option|Option not found/i.test(e.message)) throw e;
            await encode(['-filter_complex_script',graph]);
          }
        }
      } finally { if(external) await fs.unlink(graph).catch(()=>{}); }
      const out = {path:dest,start:0,proxy:true,missing};
      previewCache.set(cacheSig, out);
      if (previewCache.size > 12) previewCache.delete(previewCache.keys().next().value);
      emit('参考画面合成完成', { phase: 'done', pct: 95, encPct: 100, done: pieces.length, total: pieces.length, duration });
      return out;
    });
  }


  async function inspect({op,id,source,start,duration,times}) {
    validateSpan(start,duration);
    if (!Number.isSafeInteger(id)) throw Error('未识别的任务。');
    const file=await sourcePath(source);
    return withJob(id,async run=>{
      const args=['-v','error',...local,'-ss',num(start),'-t',num(duration),'-threads','3','-i',file,'-map','0:v:0','-an','-sn','-dn'];
      if (op==='cuts') {
        const raw=await run([...args,'-vf',"scale=96:64:flags=bilinear,select='gt(scene,0.125)',metadata=mode=print:file=-",'-f','null','-']);
        const cuts=[];
        for (const m of raw.matchAll(/pts_time:\s*([0-9.]+)/g)) {
          const t=time(+m[1]);
          if (between(t,.055,duration-.055) && (!cuts.length || t-cuts.at(-1)>=.2)) cuts.push(t);
          if (cuts.length>=127) break;
        }
        return {cuts};
      }
      if (op!=='frames' || !Array.isArray(times) || !times.length || times.length>128 ||
          times.some((t,i)=>!between(t,0,duration) || i && t<times[i-1])) throw Error('关键帧时间有误。');
      const prefix=path.join(folder,randomUUID()+'-');
      const list=times.map((_,i)=>prefix+String(i+1).padStart(2,'0')+'.jpg');
      const expression=times.map((t,i)=>'gte(t,'+num(Math.max(0,t-.016))+')*eq(selected_n,'+i+')').join('+');
      try {
        await run([...args,'-vf',"tpad=stop_mode=clone:stop_duration=0.3,select='"+expression+"',scale=480:480:force_original_aspect_ratio=decrease",
          '-frames:v',String(times.length),'-fps_mode','vfr','-q:v','3',prefix+'%02d.jpg']);
        return {frames:await Promise.all(list.map(p=>fs.readFile(p,'base64')))};
      } finally { await Promise.all(list.map(p=>fs.unlink(p).catch(()=>{}))); }
    });
  }
  async function choose(name,ext) {
    const title={zh:'声场 · 保存到本机',en:'Score Desk · Save locally',
      ja:'スコア制作 · この PC に保存',ko:'스코어 데스크 · 로컬에 저장'}[getLanguage()];
    const result=await dialog.showSaveDialog(getParent(),{title,defaultPath:path.basename(name),
      filters:[{name:ext.toUpperCase(),extensions:[ext]}],properties:['showOverwriteConfirmation']});
    if (result.canceled || !result.filePath) return null;
    if (path.extname(result.filePath).toLowerCase()!=='.'+ext) throw Error('文件扩展名应为 .'+ext);
    return result.filePath;
  }
  async function save({name,bytes}) {
    const ext=path.extname(name).slice(1).toLowerCase();
    if (!['wav','mid','txt','json','jpg'].includes(ext) || !(bytes instanceof Uint8Array) ||
        !bytes.length || bytes.length>160*1024*1024) throw Error('无效的保存格式或文件大小。');
    const dest=await choose(name,ext);
    if (!dest) return {cancelled:true};
    await atomicWrite(dest,bytes);
    return {path:dest};
  }
  async function movie({name,bytes,source,start,duration,original}) {
    validateSpan(start,duration);
    const wave=validateWave(bytes,duration);
    const file=await sourcePath(source);
    const dest=await choose(name,'mp4');
    if (!dest) return {cancelled:true};
    const canonical=async p=>(await fs.realpath(p).catch(()=>path.resolve(p))).toLowerCase();
    if (await canonical(dest)===await canonical(file)) throw Error('请另取文件名，不能覆盖参考视频。');
    return withJob('movie',async run=>{
      const m=await probe(run,file);
      if (!m.video) throw Error('无法读取本地画面。');
      const id=randomUUID(),temp=path.join(path.dirname(dest),'.score-'+id+'.mp4'),wav=path.join(folder,id+'.wav');
      const mix=m.audio && between(original,.0001,1);
      try {
        await fs.writeFile(wav,wave,{flag:'wx'});
        const args=['-v','error',...local,'-ss',num(start),'-i',file,'-i',wav];
        if (mix) args.push('-filter_complex','[0:a:0]volume='+num(original)+'[orig];[1:a:0][orig]amix=inputs=2:duration=first:normalize=0,alimiter=limit=0.96:latency=1[music]');
        args.push('-t',num(duration),'-map','0:v:0','-map',mix?'[music]':'1:a:0',
          '-vf','pad=ceil(iw/2)*2:ceil(ih/2)*2','-c:v','libx264','-preset','veryfast','-crf','17','-pix_fmt','yuv420p','-threads','4',
          '-c:a','aac','-b:a','256k','-ar','48000','-movflags','+faststart',temp);
        await run(args,false,1800000);
        await fs.rename(temp,dest);
        return {path:dest,silent:!!original && !m.audio};
      } finally {
        await fs.unlink(wav).catch(()=>{}); await fs.unlink(temp).catch(()=>{});
      }
    });
  }
  return {preview,inspect,cancel,save,movie,dispose};
}
module.exports={createScoreMedia};

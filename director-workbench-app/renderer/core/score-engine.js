/*
 * 导演工作台 · Director Workbench (DWB)
 * Copyright (c) 2026 二次元bug
 * Repository: https://github.com/Jackiepph/director-workbench
 * License: PolyForm-Noncommercial-1.0.0 (Non-Commercial Open Source)
 */
// 声场 2.0 · 采样、编曲、试听、项目、AI 与导出，文件操作经 Electron 的 scoreNative 处理。

'use strict';
const {MAX_DURATION,MAX_CUES,MAX_MELODY,MOODS,moodNames,styles,clamp,cueGain,roundTime,dbGain,dbLabel,timbreNames,songLead,baseName,swappable,channelList,defaultMix,newSong,rescale,hitGap,audible,voiceFor,segmentIndex,segmentEnd,expression,volumeChanges,compose,rate,mixNote,audioContext,prepare,setMix,envelopeAt,buildGraph,renderStereo,encodeWave,inRange,checkedSong,normalizePlan,spotTempo,recommendedHit,shotPlan,planObject}=window.DWMusic;
function parsePlan(text,expected){return DWMusic.parsePlan(text,expected,$('aiStyle').value)}
const $=id=>document.getElementById(id);
const voiceColor=i=>"var(--voice-"+(i%7)+")";

const format=t=>String(Math.floor(t/60)).padStart(2,'0')+':'+String(Math.floor(t%60)).padStart(2,'0');
const n=id=>Number($(id).value);

let song=newSong(),manualSong=null,events=[],chosen=0;
const config=()=>song;

function canvasSize(c){
 const box=c.getBoundingClientRect(),ratio=Math.min(devicePixelRatio||1,2);
 c.width=Math.max(1,Math.round(box.width*ratio));c.height=Math.max(1,Math.round(box.height*ratio));
 const g=c.getContext('2d');g.setTransform(ratio,0,0,ratio,0,0);return [g,box.width,box.height];
}
function stamp(c,id){
 const [g,w,h]=canvasSize(c);g.strokeStyle=trackTone(id);g.lineWidth=1.8;g.lineCap='round';
 for(let i=0;i<10;i++){const x=2+i*(w-4)/9,level=[.15+i/12,.25+.65*Math.abs(Math.sin(i*.56)),i%4===0?.8:.14,.26+((i*13)%7)/10,.18+(i%4)/4,.95-i/12,[.30,.46,.62,.44,.58,.80,.96,.72,.52,.32][i]][id]??.5;
  g.beginPath();g.moveTo(x,h/2-h*.43*level);g.lineTo(x,h/2+h*.43*level);g.stroke()}
}
function drawArt(){scoreScope.resize(chosen)}

function save(url,filename){const a=document.createElement('a');a.href=url;a.download=filename;document.body.append(a);a.click();a.remove()}

for(const [i,s] of styles.entries()){
 $('aiStyle').add(new Option(s.name+' · '+s.author,i));
}

let savingFile=false;
async function saveBlob(blob,name){
 if(!desktopFiles||!window.scoreSaveReady){
  const url=URL.createObjectURL(blob);save(url,name);setTimeout(()=>URL.revokeObjectURL(url),60000);return;
 }
 if(savingFile){toast('文件正在保存，请稍候。');return}
 const id=++movieToken,project=name.endsWith('.声场.json');
 const report=(s,brief)=>{
  if($('exportDialog').open)exportStatus(s);
  else toast(s);
  if(project)saveStatus(brief,brief==='文件保存失败'?'error':'');
  if($('taskDialog').open)$('dialogCopyStatus').textContent=s;
  if($('guideDialog').open)$('guideMsg').textContent=s;
 };
 savingFile=true;
 try{
  const bytes=new Uint8Array(await blob.arrayBuffer());
  const out=await desktopFiles.save({name,bytes});
  if(out.cancelled){report('已取消保存。','已取消保存');return}
  report('已保存到 '+out.path,'项目文件已保存');
 }catch(e){
   report('保存失败　'+e.message,'文件保存失败');
 }finally{savingFile=false}
}


const desktopFiles=window.scoreNative;
window.scoreSaveReady=!!desktopFiles;
if(desktopFiles?.encoder)desktopFiles.encoder().then(ok=>{window.scoreMovieReady=ok}).catch(()=>{});
const selectedPathRequest=null;
function finishSelectedPath(){}
function requestSelectedPath(file){
 try{filmPath=desktopFiles.filePath(file)||''}catch{filmPath=''}
 $('filmPath').value=filmPath;
 $('pathMsg').textContent=filmPath?'原片路径：'+filmPath:'未能取得视频路径，请从本机重新选择原片。';
}
function desktopCopyTask(text){return desktopFiles.copy({text})}
function localVideo(text){
 let path=text.trim().replace(/^"(.*)"$/,'$1');
 if(/^file:\/\//i.test(path)){
  const u=new URL(path);if(u.search||u.hash)throw Error('文件网址中的 # 和 ? 需要转义，或直接粘贴 Windows 路径。');
  path=(u.hostname?'//'+u.hostname:'')+decodeURIComponent(u.pathname);
  if(/^\/[A-Za-z]:\//.test(path))path=path.slice(1);
 }
 path=path.replaceAll('/','\\');
 if(!/^(?:[A-Za-z]:\\|\\\\[^\\]+\\[^\\]+\\)/.test(path)||/[\r\n\x00]/.test(path)||/^(?:[A-Za-z]:\\fakepath\\|\\\\[?.]\\)/i.test(path))throw Error('请粘贴包含盘符或共享目录的完整视频路径。');
 const parts=path.split('\\'),name=parts.at(-1);if(!name)throw Error('请选择视频文件，路径需要包含文件名。');
 let url;if(parts[0])url='file:///'+parts[0]+'/'+parts.slice(1).map(encodeURIComponent).join('/');
 else url='file://'+parts[2]+'/'+parts.slice(3).map(encodeURIComponent).join('/');
 return {path,name,url:new URL(url).href};
}

function waitMedia(v,event,signal){
 return new Promise((resolve,reject)=>{
  function finish(err){clearTimeout(timer);v.removeEventListener(event,ok);v.removeEventListener('error',bad);signal?.removeEventListener('abort',abort);err?reject(err):resolve()}
  const ok=()=>finish(),bad=()=>finish(Error('关键帧解码失败，请换用可播放的 MP4 或 WebM。')),abort=()=>finish(Error('已取消。'));
  const timer=setTimeout(bad,20000);v.addEventListener(event,ok,{once:true});v.addEventListener('error',bad,{once:true});signal?.addEventListener('abort',abort,{once:true});if(signal?.aborted)abort();
 });
}

// 文件选择器使用浏览器直接抽帧。已保存路径由桌面端读取，避免本地文件画布权限问题。
async function stills(span,times,signal,width=480){
 const out=[],height=width;
 signal.throwIfAborted();
 if(desktopFiles&&window.scoreMovieReady&&filmPath&&filmURL.startsWith('file:')){
  const id=++movieToken;
  const abort=()=>desktopFiles.cancel({id});
  signal.addEventListener('abort',abort,{once:true});
  try{
   const result=await movieRequest(id,'frames',{source:filmPath,start:span.start,duration:span.d,times},300000);
   signal.throwIfAborted();
   await Promise.all(result.frames.map(async (src,i)=>{
    const img=new Image();img.src='data:image/jpeg;base64,'+src;await img.decode();
    out[i]=img;
   }));
   return out;
  }finally{signal.removeEventListener('abort',abort)}
 }
 const v=node('video');v.muted=true;v.playsInline=true;v.preload='auto';
 try{
  const loaded=waitMedia(v,'loadeddata',signal);v.src=filmURL;await loaded;
  for(const at of times){
   const t=Math.max(0,Math.min(span.start+at,span.start+span.d-.001,v.duration-.001));
   if(Math.abs(v.currentTime-t)>.0001){const seek=waitMedia(v,'seeked',signal);v.currentTime=t;await seek}
   signal.throwIfAborted();
   const canvas=node('canvas'),scale=Math.min(width/v.videoWidth,height/v.videoHeight);
   canvas.width=Math.max(1,Math.round(v.videoWidth*scale));canvas.height=Math.max(1,Math.round(v.videoHeight*scale));
   canvas.getContext('2d').drawImage(v,0,0,canvas.width,canvas.height);
   out.push(canvas);
  }
  return out;
 }finally{v.removeAttribute('src');v.load()}
}
async function frameSheet(span,signal){
 const times=keyTimes(span),count=times.length,cols=count<4?2:count<=9?3:4;
 const portrait=film.videoWidth<film.videoHeight,w=portrait?286:408,h=portrait?404:236;
 const frames=await stills(span,times,signal),canvas=node('canvas');
 canvas.width=w*cols;canvas.height=(h+32)*Math.ceil(count/cols);
 const g=canvas.getContext('2d');g.fillStyle='#101416';g.fillRect(0,0,canvas.width,canvas.height);
 for(let i=0;i<count;i++){
  const frame=frames[i],at=times[i];
  const x=i%cols*w,y=Math.floor(i/cols)*(h+32),scale=Math.min((w-5)/frame.width,(h-2)/frame.height);
  const dw=frame.width*scale,dh=frame.height*scale;g.drawImage(frame,x+(w-dw)/2,y+(h-dh)/2,dw,dh);
  g.font='15px monospace';g.fillStyle='#d4ef91';g.textAlign='center';
  g.fillText('CUE +'+at.toFixed(3)+'s   FILM '+(at+span.start).toFixed(3)+'s',x+w/2,y+h+20);
 }
 return canvas;
}
let thumbController=null;
function stopThumbs(){thumbController?.abort();thumbController=null}
async function cutPictures(cuts){
 stopThumbs();
 if(!cuts.length||cuts.length>12||!hasFilm())return;
 const controller=thumbController=new AbortController();
 const list=$('cutList');
 const times=cuts.map((t,i)=>roundTime(t+Math.min(.33,((cuts[i+1]??song.d)-t)*.37)));
 try{
  const frames=await stills(clip(),times,controller.signal,164);
  controller.signal.throwIfAborted();
  frames.forEach((frame,i)=>{
   frame.className='cutThumb';frame.setAttribute('aria-hidden','true');list.children[i]?.prepend(frame);
  });
  list.classList.add('illustrated');
 }catch{}finally{if(thumbController===controller)thumbController=null}
}


function assignment(span){
 if(desktopFiles&&filmURL&&!filmPath)throw Error('正在等待原片路径；如仍未读到，请重新选择视频。');
 if(loadingFilm)throw Error('视频正在读取中，请稍后再试。');
 const script=$('scriptText').value.trim(),wish=$('wish').value.trim(),locked=$('aiStyle').value;
 if(!script&&!filmURL&&!wish)throw Error('请先粘贴剧本、选择视频，或填写想要的配乐效果。');
 const indexed=styles.map((s,i)=>i+' '+s.name+'：'+s.rules.join(' ')).join('\n');
 const curProf=song?.performance?.orchestrationProfile||'pure-acoustic';
 return ['你是影视作曲师与音乐导演。请根据剧本、配乐意图和附上的视频或带时间码关键帧，为导演工作台 09 声场配乐台输出配乐导演蓝图。',
 '时长 '+span.d+' 秒。'+(filmURL?'参考文件 '+filmName+'，只处理原片 '+span.start+' 至 '+(span.start+span.d).toFixed(3)+' 秒。':'本次按文字创作。')+' 所有输出时间均从所选片段的 0 秒起算。'+(filmPath?'\n视频本地完整路径：'+filmPath+'\n可访问本机文件的 AI 请直接读取上述文件。':''),
 '剧本：'+(script||'以画面为准'),'配乐意图：'+(wish||'根据画面决定，保持全片一气呵成的电影连奏流畅度，用配器自然给对白让位。'),
 locked===''?'在以下七种手法中选一种最适合全段的（中长片、短片或多幕情绪起伏优先选 6 全片连奏交响）：\n'+indexed:'本次用手法 '+locked+'，规则如下：\n'+styles[+locked].name+'：'+styles[+locked].rules.join(' '),
 ...timelineHints(),
 '【全片连奏交响编曲规范（选用手法 6 时强制遵守）】\n- 统一核心节拍：全片选定一个核心速度（推荐 112–120 BPM），绝不要在段落间频繁切换速度。\n- 编配风格 orchestrationProfile：可选 "pure-acoustic"（纯原声电影，默认，无跳弓/无电子/无鼓机）、"trailer-epic"（宣传片史诗，含圆号与影院定音鼓）或 "modern-hybrid"（现代流行混合）。当前面板档位为 "'+curProf+'"。\n- 题材调式 world（可选）："lyrical"（温暖电影大调）、"suspense"（悬疑张力小调）、"scifi"（星轨奇幻多利亚）、"pentatonic"（东方治愈五声）。\n- 按实际戏剧转折写 cues（第一项 at=0，按秒递增）：每段含 at、label、level（0–1）、dialogue（true 时本地引擎自动切换弱音毡琴柔避不断流）、mood（comic/calm/wonder/grand/tense/climax/warm/coda），并可附加 texture（"normal" 流淌 / "half" 同节拍半速治愈 / "accel" 俯冲加速）、joy（true 明亮快乐乐园转调）、silence（true 仅用于全片极少数剧作级真留白，如梦醒/急停对话）。',
 '旋律字段 melody：手法 0–5 必填 1–'+MAX_MELODY+' 个单声部音符（at/len 为秒，note 为整数 MIDI）；手法 6 可写简洁的核心主旋律骨架，也可直接传 [] 交由本地电影连奏引擎根据 world/seed 与各段语义自动生成贯通全片的主旋律与跨小节连奏弦乐（零断谷、零刺耳音域）。手法 0、4 的 hit 必填重击秒数，其余手法写 null。',
 '只返回一个有效 JSON 对象，字段为 style（整数 0–'+(styles.length-1)+'）、duration（精确等于 '+span.d+'）、bpm（整数 48–150）、hit、summary（一句话讲清音乐和镜头关系）、orchestrationProfile（手法6可选）、world（手法6可选）、cues（1–'+MAX_CUES+' 项）、melody。所有秒数最多三位小数。结构示意：',
 '{"style":'+(span.d>=30?6:1)+',"duration":'+span.d+',"bpm":'+(span.d>=30?120:88)+',"hit":null,"orchestrationProfile":"'+curProf+'","world":"lyrical","summary":"…","cues":[{"at":0,"label":"片头入题","level":0.88,"dialogue":false,"mood":"warm","texture":"normal"}],"melody":[]}'].join('\n\n');
}


async function localAPI(path,signal,body){
 let res;try{res=await fetch('http://127.0.0.1:11434/api/'+path,{method:body?'POST':'GET',headers:body?{'Content-Type':'application/json'}:undefined,body:body?JSON.stringify(body):undefined,signal,redirect:'error'})}
 catch(e){if(signal.aborted)throw e;throw Error('未能连接本机 Ollama。请检查服务是否启动、浏览器是否允许访问本机，或使用上方的复制任务入口。')}
 if(!res.ok){let msg='';try{msg=(await res.json()).error||''}catch{}throw Error('本机模型返回 '+res.status+'。'+msg)}
 return res.json();
}
$('listModels').onclick=()=>withJob(async signal=>{say('正在读取本机模型…');const data=await localAPI('tags',signal);const names=(data.models||[]).map(m=>m.name).filter(Boolean);
 $('localModels').replaceChildren(...names.map(x=>new Option(x,x)));if(!$('modelName').value&&names.length)$('modelName').value=names[0];say(names.length?'已读取 '+names.length+' 个模型，可在模型名输入框中选择。':'本机服务尚未列出已安装模型。')});
$('runModel').onclick=()=>withJob(async signal=>{
 const model=$('modelName').value.trim();if(!model)throw Error('请先填写或读取本机模型名。');
 const span=clip(),task=assignment(span),message={role:'user',content:task};
 const info=await localAPI('show',signal,{model});
 if(info.remote_model||info.remote_host||/(:|-|\/)cloud($|:)/i.test(model))throw Error('这个模型由云端运行，请选择已下载到本机的模型。');
 if(filmURL&&Array.isArray(info.capabilities)&&!info.capabilities.includes('vision'))throw Error('这个模型不能读图，请改用本机视觉模型，或将任务与原视频一起发给支持视频的 AI。');
 if(filmURL){say('正在从视频提取带时间码的关键帧…');const sheet=await frameSheet(span,signal);message.images=[sheet.toDataURL('image/jpeg',.84).split(',')[1]]}
 say('本机 AI 正在编写配乐方案和原创旋律…');
 const res=await localAPI('chat',signal,{model,stream:false,format:'json',messages:[message],options:{temperature:.35}});signal.throwIfAborted();
 if(typeof res.message?.content!=='string')throw Error('模型未返回可读取的配乐 JSON。');
 $('planJSON').value=res.message.content;await applyAndPlay(res.message.content,span.d,'Ollama');
});

// 同一套音源、分轨和包络同时用于实时监听与离线渲染。


const film=$('film');
let filmName='',filmURL='',filmPath='',clipStart=0,filmLength=0,missingFilm=null,loadingFilm=false,filmSerial=0;
let position=0,playing=false,starting=false,graph=null,playSerial=0,frameID=0,dragging=false,resumeSeek=false;
const clip=()=>({start:clipStart,d:song.d});
const hasFilm=()=>!!(filmURL&&filmLength&&!film.error);
const originalGain=()=>$('originalSound').checked?n('originalLevel')/100:0;
function timeText(t){
 const v=Math.max(0,Math.round(t*1000));
 return format(v/1000)+'.'+String(v%1000).padStart(3,'0');
}
let globalMuted=false;
try{globalMuted=localStorage.getItem('dw.score.globalMute')==='1'}catch{}
function applyGlobalMute(){
 const b=$('muteAll');
 if(b){
  b.setAttribute('aria-pressed',String(globalMuted));
  b.classList.toggle('is-muted',globalMuted);
  b.title=globalMuted?'全局静音已开启（已静音配乐与视频原声）· 点击恢复':'全局静音（静音配乐与视频原声）';
  b.innerHTML=globalMuted
   ?'<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" style="display:block"><path d="M11 5 6 9H2v6h4l5 4V5Z"/><path d="m22 9-6 6M16 9l6 6"/></svg>'
   :'<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" style="display:block"><path d="M11 5 6 9H2v6h4l5 4V5Z"/><path d="M15.5 8.5a5 5 0 0 1 0 7M18.8 5.8a9 9 0 0 1 0 12.4"/></svg>';
 }
 film.muted=globalMuted||!originalGain();
 if(graph){
  if(graph.native&&graph.ctx)graph.ctx.muted=globalMuted;
  else if(graph.master?.gain){
   const t=graph.ctx.currentTime;
   graph.master.gain.cancelScheduledValues(t);
   graph.master.gain.setTargetAtTime(globalMuted?0:dbGain(song.master),t,0.015);
  }
 }
}
function previewGain(){
 film.muted=globalMuted||!originalGain();film.volume=n('originalLevel')/100;
 $('originalLevel').disabled=!$('originalSound').checked;
 $('originalOut').textContent=$('originalLevel').value+'%';paintSlider($('originalLevel'));
}
// A docked WebContentsView may leave a native fullscreen request pending.
// Expand inside the editor first so film, waveform and seek controls stay together.
const monitor=$('monitor');
function zoomPreview(on){
 if(on===monitor.classList.contains('zoomed'))return;
 monitor.classList.toggle('zoomed',on);
 const expand=$('expand');
 expand.textContent=on?'↙':'⛶';
 expand.title=on?'退出放大预览（F / Esc）':'全屏预览（F）';
 expand.setAttribute('aria-label',on?'退出放大预览':'全屏预览');
 if(on){
  expand.focus({preventScroll:true});
  if(document.hasFocus()&&document.fullscreenEnabled)
   monitor.requestFullscreen().catch(()=>{}); // Window-size preview remains available.
 }else if(document.fullscreenElement===monitor)document.exitFullscreen().catch(()=>{});
 showTime();
}
function showFilm(){
 window.DW_SCORE_API?.sync();
 window.DW_SCORE_HOST?.update();
 const loaded=hasFilm();
 if(!loaded)zoomPreview(false);
 scoreScope.setPreview(loaded,film.videoWidth,film.videoHeight);
 film.hidden=!loaded;$('hero').hidden=loaded;$('pictureOptions').hidden=!loaded;
 $('expand').hidden=!loaded;$('videoBox').hidden=!loaded;$('dropFilm').hidden=false;
 monitor.classList.toggle('has-film',loaded);
 $('spotScore').hidden=!loaded;
 const pickLabel=loaded?'更换视频':missingFilm?'重新关联视频':'选择 / 导入参考视频';
 $('pickTop').title=pickLabel;$('pickTop').setAttribute('aria-label',pickLabel);
 $('pictureMeta').textContent=loaded?(window.DW_SCORE_HOST?.previewLabel()||filmName):'画面预览';
 $('pictureMeta').title=filmPath||filmName;
 $('clipBadge').textContent=loaded?song.d+' s':'';
 $('filmInfo').textContent=loaded?filmName+' · '+film.videoWidth+' × '+film.videoHeight+' · 原片 '+filmLength+' 秒，单次最多 '+MAX_DURATION+' 秒。':'可只用剧本，或选择 0.1 至 '+MAX_DURATION+' 秒的视频片段。';
 $('wholeFilm').textContent=filmLength>MAX_DURATION?'选取前 '+MAX_DURATION+' 秒':'选取全片';
 $('pathStatus').textContent=loaded?(filmPath?'已关联原片':selectedPathRequest?'获取路径中…':'已载入视频'):missingFilm?'请重新关联 '+missingFilm.name:'选择视频后自动匹配片段时长';
 $('pathStatus').title=filmPath||missingFilm?.path||'';
 $('dialogFrames').disabled=$('saveFrames').disabled=$('scanCuts').disabled=!loaded;
 $('matchSpan').hidden=!loaded;$('matchSpan').textContent='调整片段';
 $('duration').readOnly=loaded;
 $('duration').title=loaded?'已跟随所选视频片段，点「调整片段」可修改。':'片段时长，单位为秒';
 $('filmError').hidden=true;previewGain();
 drawArt();
}
function currentTime(){
 return graph?clamp(graph.offset+Math.max(0,graph.ctx.currentTime-graph.start),0,song.d):position;
}
function showTime(t=position){
 t=clamp(t,0,song.d);
 scoreView.head(t);
 $('seek').value=t;paintSlider($('seek'));
 if(monitor.classList.contains('zoomed')){
  $('fullSeek').max=song.d;$('fullSeek').value=t;paintSlider($('fullSeek'));
  $('fullTime').textContent=timeText(t)+' / '+timeText(song.d);
 }
 $('counter').textContent=$('cueClock').textContent=$('noteClock').textContent=timeText(t);
 const i=segmentIndex(song,t),q=song.cues[i];
 $('nowCue').hidden=!hasFilm()||song.cues.length===1&&q.label==='全曲'&&!q.dialogue;
 const label=q.label+(q.dialogue?' · 对白':'');
 if($('nowCue').dataset.source!==label){$('nowCue').dataset.source=label;$('nowCue').textContent=label;}
 for(const id of ['cueStrip','cueList','cueEditor']){
  const list=$(id),active=list.children[i];
  if(active&&!active.classList.contains('current')){
   list.querySelector('.current')?.classList.remove('current');active.classList.add('current');
  }
 }
}
function showTransport(){
 for(const id of ['play','cuePlay','notesPlay','mixPlay','fullPlay']){
  const b=$(id);if(!b)continue;
  b.textContent=starting?'准备中…':playing?'Ⅱ　暂停':position>.001&&position<song.d-.001?'▶　继续':'▶　试听';
 }
}
function alignFilm(t,force=false){
 if(!hasFilm()||!$('syncFilm').checked)return;
 const target=clamp(clipStart+t,0,Math.max(0,filmLength-.001));
 if(force||Math.abs(film.currentTime-target)>.09&&!film.seeking)try{film.currentTime=target}catch{}
}
// Audio time owns the transport. A docked WebContentsView can stop receiving
// animation frames after reparenting, resizing or covering it with a menu.
let clockTimer=0;
// A suspended output clock can recur on every new AudioContext. Keep a
// completely separate media-element path, including during sample decoding.
// Cache only the current mix so seeks, pause/resume and loops stay cheap.
let compatible=false,previewMix=null,remixTimer=0;
let pendingRender=Promise.resolve();
const outputError='音频设备无响应，请检查声音输出后重试。';
function selectOutput(value,persist=true){
 compatible=value;
 $('compatPlay').setAttribute('aria-pressed',String(value));
 if(!value)previewMix=null;
 if(persist)try{localStorage.setItem('dw.score.compatPlayback',value?'1':'0')}catch{}
}
function recoverOutput(ctx){
 stopPlayback();
 if(ctx&&ctx.state!=='closed')ctx.close().catch(()=>{});
 selectOutput(true,false);
 toast('音频中断，已临时切换兼容试听。');
 startPlayback();
}
async function withOutputTimeout(promise,ms){
 let timer;
 try{
  return await Promise.race([promise,new Promise((_,reject)=>{
   timer=setTimeout(()=>reject(Error(outputError)),ms);
  })]);
 }finally{clearTimeout(timer)}
}
async function preparePreview(c,notes){
 const key=JSON.stringify({...c,loop:undefined});
 if(previewMix?.key===key&&previewMix.notes===notes)return previewMix.ready;
 const entry=previewMix={key,notes};
 // Finish a cancelled render before allocating another stereo buffer.
 entry.ready=pendingRender.then(async()=>{
  if(previewMix!==entry)return null;
  const buffer=await renderStereo(JSON.parse(key),notes,p=>{
   if(previewMix===entry&&starting)message('正在准备兼容试听… · '+p+'%');
  });
  if(previewMix!==entry)return null;
  const wav=new Blob([encodeWave(buffer)],{type:'audio/wav'});
  return {buffer,wav};
 });
 pendingRender=entry.ready.then(()=>{},()=>{});
 try{return await entry.ready}
 catch(e){if(previewMix===entry)previewMix=null;throw e}
}
function mediaGraph(mix,at){
 const ctx=new Audio(),url=URL.createObjectURL(mix.wav);
 const scope=scoreScope.fromBuffer(mix.buffer,ctx);
 ctx.src=url;
 if(at>0)ctx.currentTime=at;
 return {ctx,scope,native:true,start:0,offset:0,close(){
  ctx.ontimeupdate=ctx.onended=ctx.onerror=null;
  ctx.pause();ctx.removeAttribute('src');ctx.load();
  scope.close();URL.revokeObjectURL(url);
 }};
}
// A rendered mix is immutable. Coalesce slider events instead of rendering
// a full song on every pointer move. Stop/seek must cancel a pending restart.
function queueRemix(){
 if(!compatible||(!playing&&!starting))return;
 clearTimeout(remixTimer);
 remixTimer=setTimeout(()=>{stopPlayback();startPlayback()},160);
}
function updateMix(){
 if(compatible)queueRemix();
 else if(graph){
  setMix(graph,song);
  if(globalMuted&&graph.master?.gain){
   const t=graph.ctx.currentTime;
   graph.master.gain.cancelScheduledValues(t);
   graph.master.gain.setTargetAtTime(0,t,0.015);
  }
 }
}
function runClock(token){
 const ctx=graph.ctx;
 let lastPaint=performance.now(),lastSound=lastPaint,lastTime=ctx.currentTime;
 const active=()=>token===playSerial&&playing&&graph?.ctx===ctx;
 function paint(now){
  lastPaint=now;
  try{updateClock(now)}catch(e){
   stopPlayback();toast("试听失败　"+e.message);message("试听失败　"+e.message);
  }
 }
 function frame(){
  if(!active())return;
  paint(performance.now());
  if(active())frameID=requestAnimationFrame(frame);
 }
 frameID=requestAnimationFrame(frame);
 // Media events also reach a docked view while compositor frames are suppressed.
 if(graph.native){
  ctx.ontimeupdate=ctx.onended=()=>{if(active())paint(performance.now())};
  ctx.onerror=()=>{if(active()){stopPlayback();message(outputError);toast(outputError)}};
 }
 clockTimer=setInterval(()=>{
  if(!active())return;
  const now=performance.now();
  if(ctx.currentTime!==lastTime){lastTime=ctx.currentTime;lastSound=now}
  if(!graph.native&&(ctx.state!=='running'||now-lastSound>850)){
   recoverOutput(ctx);return;
  }
  if(graph.native&&now-lastSound>2000){
   stopPlayback();message(outputError);toast(outputError);return;
  }
  if(now-lastPaint>=85)paint(now);
 },50);
}
function stopPlayback(remember=true){
 clearInterval(clockTimer);clockTimer=0;
 clearTimeout(remixTimer);remixTimer=0;
 if(playing&&graph&&remember)position=currentTime();
 playSerial++;cancelAnimationFrame(frameID);
 graph?.close();graph=null;playing=starting=false;
 film.pause();showTransport();showTime();
}
function seekPreview(t,restart=playing||starting){
 const dest=clamp(roundTime(t),0,song.d);
 stopPlayback(false);scoreScope.clearFrame();position=dest;
 scoreView.reveal(position);alignFilm(position,true);showTime();showTransport();
 if(restart&&dest<song.d)startPlayback();
}
function updateClock(now){
 if(!playing||!graph)return;
 const next=currentTime();
 if(next===position&&graph.ctx.currentTime>=graph.start&&!graph.ctx.ended)return;
 position=next;
 const limit=song.loop.on?song.loop.b:song.d;
 if(position>=limit-.0005){
  if(song.loop.on&&graph.native&&!graph.ctx.paused){
   graph.ctx.currentTime=position=song.loop.a;
   alignFilm(position,true);showTime();
  }else if(song.loop.on)seekPreview(song.loop.a,true);
  else{seekPreview(0,false);message('试听结束。')}
  return;
 }
 showTime();
 scoreScope.frame(graph.scope,now);
 if(graph.ctx.currentTime>=graph.start)alignFilm(position);
}
async function startPlayback(){
 if(playing||starting||window.DW_SCORE_HOST?.parked())return;
 if(loadingFilm){message('正在载入参考画面，请稍后试听。');return}
 window.scoreNative?.workspace?.({kind:'stopHome'}).catch(()=>{});
 const token=++playSerial;
 if(position>=song.d-.001)position=0;
 if(song.loop.on&&(position<song.loop.a||position>=song.loop.b-.001))position=song.loop.a;
 scoreView.reveal(position);starting=true;showTransport();
 try{
  const notes=events,c=song,useMedia=compatible;
  let ctx,buffers,mix;
  if(useMedia){
   message('正在准备兼容试听…');
   mix=await preparePreview(c,notes);
  }else{
   try{
    ctx=audioContext();
    await withOutputTimeout(ctx.resume(),1800);
   }catch{
    if(token===playSerial)recoverOutput(ctx);
    return;
   }
   if(token!==playSerial)return;
   buffers=await prepare(c,notes,ctx);
  }
  if(token!==playSerial||c!==song||events!==notes)return;
  const video=hasFilm()&&$('syncFilm').checked;
  if(video){
   previewGain();
   if(Math.abs(film.currentTime-clipStart-position)>.025)alignFilm(position,true);
   if(film.seeking)await Promise.race([waitMedia(film,'seeked'),new Promise(r=>setTimeout(r,500))]);
   if(token!==playSerial)return;
  }
  if(useMedia){
   graph=mediaGraph(mix,position);
   ctx=graph.ctx;
   if(globalMuted)ctx.muted=true;
   await withOutputTimeout(ctx.play(),4000);
   if(token!==playSerial)return;
  }else{
   graph=buildGraph(ctx,c,buffers,position,false);
   if(globalMuted&&graph.master?.gain){
    graph.master.gain.cancelScheduledValues(ctx.currentTime);
    graph.master.gain.setValueAtTime(0,ctx.currentTime);
   }
  }
  playing=true;starting=false;showTransport();
  if(video){
   const delay=Math.max(0,(graph.start-ctx.currentTime+(ctx.outputLatency||0)-.018)*1000);
   setTimeout(()=>{
    if(token!==playSerial||!playing||!$('syncFilm').checked)return;
    film.play().catch(()=>{
     if(token!==playSerial||!$('syncFilm').checked)return;
     $('syncFilm').checked=false;film.pause();
     message('视频无法播放，仍可试听音乐。');toast($('message').textContent);
    });
   },delay);
  }
  message(song.loop.on?'循环试听 '+timeText(song.loop.a)+' – '+timeText(song.loop.b):'正在试听 · '+styles[c.id].name+' · '+c.bpm+' BPM');
  if(useMedia)message('兼容试听 · '+styles[c.id].name+' · '+c.bpm+' BPM');
  runClock(token);
 }catch(e){
  if(token!==playSerial)return;
  stopPlayback();message('试听失败　'+e.message);toast($('message').textContent);
 }
}
function togglePlay(){
 if(playing||starting){
  scoreScope.holdFrame();stopPlayback();alignFilm(position,true);message('已暂停');
 }else startPlayback();
}
function showLoop(){
 $('loop').setAttribute('aria-pressed',song.loop.on);
 $('setA').textContent=song.loop.a>0?'A '+song.loop.a+'s':'A 起点';
 $('setB').textContent=song.loop.b<song.d?'B '+song.loop.b+'s':'B 终点';
 $('region').hidden=!song.loop.on;
 scoreView.loop();
}
function setLoop(a,b,on,go=false){
 a=roundTime(a);b=roundTime(b);
 if(a<0||b>song.d||b-a<.07999){toast('循环区间至少为 0.08 秒，终点需要在起点之后。');return}
 song.loop={a,b,on};showLoop();record();
 if(go)seekPreview(a,true);
 else if(on&&playing&&(position<a||position>=b))seekPreview(a,true);
 message(on?'已开启循环 · '+a+' 至 '+b+' 秒':'循环已关闭');
}
function changeClip(a,b){
 a=roundTime(a);b=roundTime(b);const d=roundTime(b-a);
 if(!hasFilm()||!Number.isFinite(a+b)||a<0||b>filmLength||d<.1||d>MAX_DURATION)throw Error('请在原片范围内选择 0.1 至 '+MAX_DURATION+' 秒的片段。');
 stopPlayback();position=0;clipStart=a;rescale(song,d);
 if(manualSong)rescale(manualSong,d);
 refresh();showFilm();alignFilm(0,true);resetTaskCopy();
 window.DW_V3_UI?.syncVideoWave?.();
 record();message('已匹配画面 · 原片 '+a+' 至 '+b+' 秒');
}
function openClip(){
 $('clipFrom').value=clipStart;$('clipTo').value=hasFilm()?roundTime(clipStart+song.d):'';
 $('clipFrom').max=$('clipTo').max=filmLength;$('spanError').textContent='';
 $('filmPath').value=filmPath||missingFilm?.path||'';
 $('pathBox').hidden=!missingFilm;
 if(!selectedPathRequest)$('pathMsg').textContent=filmPath||missingFilm?.path||'';
 openDialog('clipDialog');
}
function detachFilm(){
 window.DW_SCORE_HOST?.unlink(true);
 finishSelectedPath('');filmSerial++;stopPlayback();cancelJob();abortScan();
 film.removeAttribute('src');film.load();
 if(filmURL.startsWith('blob:'))URL.revokeObjectURL(filmURL);
 filmName=filmURL=filmPath='';clipStart=filmLength=position=0;missingFilm=null;loadingFilm=false;
 $('videoFile').value=$('filmPath').value=$('pathMsg').textContent='';
 window.DW_REF_DNA?.clearVideoWave?.();
 resetTaskCopy();
}
function fileFailure(e){
 const msg=e.message||'无法载入视频。请选用 H.264 编码的 MP4 或 WebM。';
 $('pathMsg').textContent=$('spanError').textContent=msg;toast(msg);
}
async function setFilm(file,source=null,restore=null){
 if(!file&&!source){detachFilm();showFilm();refresh();baseline();message('已移除画面，保留当前编曲和时长。');return true}
 const serial=++filmSerial;
 stopPlayback();loadingFilm=true;
 const url=file?URL.createObjectURL(file):source.url;
 const name=file?file.name:source.name;
 const test=document.createElement('video');test.preload='auto';test.muted=true;
 let committed=false;
 const oldName=filmName;
 $('pathMsg').textContent='正在读取本地视频…';message('正在读取 '+name+' …');
 try{
  const ready=waitMedia(test,'loadeddata');test.src=url;await ready;
  if(serial!==filmSerial)return false;
  const length=Math.floor(test.duration*1000+.00001)/1000;
  if(!Number.isFinite(length)||length<.1||!test.videoWidth)throw Error('请载入可播放的视频，至少 0.1 秒。');
  let start=restore?.start||0,d=restore?.d||Math.min(MAX_DURATION,length);
  if(start<0||start+d>length+.002||d<.1||d>MAX_DURATION)throw Error('视频短于已保存的片段，请重新关联原片。');
  d=Math.min(d,roundTime(length-start));
  detachFilm();committed=true;
  const current=filmSerial;
  loadingFilm=true;filmURL=url;filmName=name;filmPath=source?.path||'';filmLength=length;clipStart=start;
  $('filmPath').value=filmPath;
  if(file&&desktopFiles)requestSelectedPath(file);
  else $('pathMsg').textContent=filmPath||'网页版只提供文件名，可从路径打开，或在桌面版选择视频。';
  const actual=waitMedia(film,'loadeddata');film.src=url;await actual;
  if(current!==filmSerial)return false;
  if(selectedPathRequest)await selectedPathRequest.promise;
  if(current!==filmSerial)return false;
  loadingFilm=false;
  rescale(song,d);if(manualSong)rescale(manualSong,d);
  const title=$('projectName').value.trim();
  if(!restore&&(!title||title==='未命名配乐'||title===oldName.replace(/\.[^.]+$/,'')))$('projectName').value=name.replace(/\.[^.]+$/,'').slice(0,90);
  showFilm();refresh();alignFilm(0,true);baseline(!restore?.restoring);
  window.DW_V3_UI?.syncVideoWave?.();
  $('clipDialog').close();message('画面已载入 · '+d+' 秒'+(length>MAX_DURATION?' · 已取前 '+MAX_DURATION+' 秒，可调整片段':''));
  return true;
 }catch(e){
  if(serial!==filmSerial&&!committed||committed&&filmURL!==url)return false;
  if(committed){detachFilm();showFilm();refresh()}
  loadingFilm=false;fileFailure(Error(e.message.includes('解码失败')?'未能播放这个文件。请检查文件位置和编码，或重新选择本地 MP4。':e.message));return false;
 }finally{
  test.removeAttribute('src');test.load();
  if(!committed&&file)URL.revokeObjectURL(url);
 }
}
function loadVideoPath(){
 try{
  const source=localVideo($('filmPath').value);
  if(!/\.(mp4|webm|mov|mkv|m4v|avi|ogv|mpeg|mpg|wmv|3gp)$/i.test(source.name))throw Error('请粘贴视频文件的完整路径。');
  return setFilm(null,source,missingFilm||null);
 }catch(e){fileFailure(e)}
}
function startSeek(){
 if(!dragging){dragging=true;resumeSeek=playing||starting;stopPlayback()}
}
function endSeek(){
 if(!dragging)return;dragging=false;
 if(resumeSeek&&position<song.d)startPlayback();
}
function gridSeek(e){
 const box=$('grid').getBoundingClientRect();seekPreview(scoreView.timeAt(clamp((e.clientX-box.left)/box.width,0,1)),false);
}
function initPreview(){
 $('selectHelp').textContent=desktopFiles?'选择或拖入视频后，AI 配乐任务会自动带上原片完整路径。':'浏览器选择文件时仅能取得文件名。需带完整路径时请在桌面版选取，或直接从路径打开。';
 for(const id of ['chooseFilm','pickTop','chooseAgain'])$(id).onclick=()=>$('videoFile').click();
 $('hero').onclick=()=>$('videoFile').click();
 $('videoFile').onchange=e=>{
  const f=e.target.files[0];e.target.value='';if(f)setFilm(f,null,missingFilm);
 };
 $('manualPath').onclick=()=>{$('pathBox').hidden=false;$('filmPath').focus()};
 $('loadPath').onclick=loadVideoPath;
 $('filmPath').onkeydown=e=>{if(e.key==='Enter')loadVideoPath()};
 $('editClip').onclick=$('matchSpan').onclick=openClip;
 $('useStart').onclick=()=>$('clipFrom').value=roundTime(clipStart+currentTime());
 $('useEnd').onclick=()=>$('clipTo').value=roundTime(clipStart+currentTime());
 $('wholeFilm').onclick=()=>{$('clipFrom').value=0;$('clipTo').value=Math.min(MAX_DURATION,filmLength)};
 $('commitSpan').onclick=()=>{
  try{
   if(!$('clipFrom').value||!$('clipTo').value)throw Error('请填写片段起止时间。');
   changeClip(n('clipFrom'),n('clipTo'));$('clipDialog').close();
  }catch(e){$('spanError').textContent=e.message}
 };
 $('dropFilm').onclick=()=>setFilm(null);
 $('originalSound').onchange=()=>{previewGain();record()};
 $('originalLevel').oninput=()=>{previewGain();record('original')};
 $('syncFilm').onchange=()=>{if(!$('syncFilm').checked)film.pause();else seekPreview(currentTime());record()};
 $('film').onclick=togglePlay;
 $('expand').onclick=()=>zoomPreview(hasFilm()&&!monitor.classList.contains('zoomed'));
 document.addEventListener('fullscreenchange',()=>{
  if(!document.fullscreenElement)zoomPreview(false);
  else if(document.fullscreenElement===monitor&&!monitor.classList.contains('zoomed'))document.exitFullscreen().catch(()=>{});
 });
 for(const id of ['play','cuePlay','mixPlay','notesPlay','fullPlay'])$(id).onclick=togglePlay;
 $('rewind').onclick=()=>{if(song.loop.on&&song.loop.a>0)setLoop(song.loop.a,song.loop.b,false);seekPreview(0)};
 $('loop').onclick=()=>setLoop(song.loop.a,song.loop.b,!song.loop.on);
 try{if(localStorage.getItem('dw.score.compatPlayback')==='1')selectOutput(true)}catch{}
 $('compatPlay').onclick=()=>{
  const resume=playing||starting;
  if(resume)stopPlayback();
  selectOutput(!compatible);
  message(compatible?'兼容试听':'已切换到实时试听。');
  if(resume)startPlayback();
 };
 if($('muteAll')){
  applyGlobalMute();
  $('muteAll').onclick=()=>{
   globalMuted=!globalMuted;
   try{localStorage.setItem('dw.score.globalMute',globalMuted?'1':'0')}catch{}
   applyGlobalMute();
   toast(globalMuted?'已开启 09 配乐全局静音':'已恢复 09 配乐声音');
  };
 }
 $('setA').onclick=()=>setLoop(currentTime(),song.loop.b,true);
 $('setB').onclick=()=>setLoop(song.loop.a,currentTime(),true);
 $('resetLoop').onclick=()=>setLoop(0,song.d,false);
 $('seek').onpointerdown=startSeek;$('seek').oninput=e=>{const t=Number(e.target.value);startSeek();seekPreview(t,false)};
 $('seek').onchange=endSeek;$('seek').onblur=endSeek;
 $('fullSeek').onpointerdown=startSeek;$('fullSeek').oninput=$('seek').oninput;
 $('fullSeek').onchange=endSeek;$('fullSeek').onblur=endSeek;
 scoreView.init();
 window.addEventListener('pointerup',endSeek);window.addEventListener('pointercancel',endSeek);
 document.addEventListener('dragover',e=>{if(e.dataTransfer.types.includes('Files')){e.preventDefault();$('stage').classList.add('drop')}});
 document.addEventListener('dragleave',e=>{if(!e.relatedTarget)$('stage').classList.remove('drop')});
 document.addEventListener('drop',e=>{
  $('stage').classList.remove('drop');if(!e.dataTransfer.files.length)return;e.preventDefault();
  if(document.querySelector('dialog[open]')&&!$('clipDialog').open||job)return;
  const file=e.dataTransfer.files[0];
  if(/\.json$/i.test(file.name)){openProjectFile(file);return}
  setFilm(file,null,missingFilm);
 });
}



function node(tag,cls='',text=''){
 const el=document.createElement(tag);el.className=cls;
 if(text!=='')el.textContent=text;return el;
}
function button(text,cls,title,func){
 const b=node('button',cls,text);b.type='button';b.title=title;b.setAttribute('aria-label',title);b.onclick=func;return b;
}
function slider(min,max,value,step,title){
 const s=node('input');s.type='range';s.min=min;s.max=max;s.step=step;s.value=value;
 s.title=title;s.setAttribute('aria-label',title);paintSlider(s);return s;
}
function paintSlider(s){s.style.setProperty('--pct',clamp(100*(Number(s.value)-Number(s.min))/(Number(s.max)-Number(s.min)),0,100)+'%')}
function message(text){$('message').textContent=text}
let dismissToast=0;
function toast(text){
 clearTimeout(dismissToast);const box=$('toast');
 const container=document.querySelector('dialog[open]')||document.fullscreenElement||document.body;
 if(box.parentElement!==container)container.append(box);
 box.textContent=text;box.hidden=false;
 dismissToast=setTimeout(()=>{box.hidden=true},3450);
}
function openDialog(id){
 const dialog=$(id);if(!dialog.open)dialog.showModal();dialog.scrollTop=0;
}
function pane(id){
 for(const b of document.querySelectorAll('button[data-pane]')){
  const on=b.dataset.pane===id;
  b.setAttribute('aria-pressed',on);$(b.dataset.pane).hidden=!on;
 }
}
const trackTone=(i,css=getComputedStyle(document.body))=>css.getPropertyValue('--voice-'+(i%7)).trim();
function createPresets(){
 for(const [i,s] of styles.entries()){
  const b=button('','preset'+(i<6?' has-conv':''),s.name+' · '+s.author,()=>selectStyle(i));
  b.dataset.styleId=String(i);
  const glyph=node('span','glyph'),text=node('span','presetText');glyph.append(node('canvas'));
  text.append(node('strong','',s.name),node('small','',s.author));b.append(glyph,text);
  if(i<6){
   const wrap=node('div','presetItem');
   const conv=button('转连奏','preset-conv','按「'+s.name+'」风格转为全片连奏交响',e=>{e.stopPropagation();convertStyleToContinuous(i)});
   conv.dataset.convStyle=String(i);
   wrap.append(b,conv);
   $('presets').append(wrap);
  }else{
   $('presets').append(b);
  }
 }
}
function convertStyleToContinuous(styleIdOrPreset){
 if(!window.DWOneSignal){selectStyle(6);return}
 const presetId=window.DWOneSignal.normalizeStylePreset(styleIdOrPreset);
 const presetCfg=window.DWOneSignal.STYLE_PRESETS?.[presetId];
 if(!presetCfg){selectStyle(6);return}
 const alreadySame=song.id===6&&song.performance?.composerVersion===7&&(song.performance.stylePreset||'balanced')===presetId;
 if(alreadySame){
  toast('当前全片连奏已应用「'+presetCfg.name+'」风格，可点下方「换旋律」换一条新主题。');
  return;
 }
 const old=song;
 const prof=old?.performance?.orchestrationProfile||'pure-acoustic';
 const keepWins=Boolean(old.id===6&&old.performance?.silenceWindows?.length);
 const c=old.id===6?structuredClone(old):newSong(6,old.d);
 if(old.id!==6){
  for(const key of ['master','engine','fadeIn','fadeOut','duck','from','to','cues','loop','melody'])c[key]=structuredClone(old[key]);
  c.fromShots=!!old.fromShots;
 }
 window.DWOneSignal.applyToSong(c,{
  profile:prof,
  stylePreset:presetId,
  melody:c.melody,
  preserveWindows:keepWins,
  keepSummary:false
 });
 const resume=playing||starting;
 stopPlayback();song=c;
 if(position>=c.d-.08)position=0;
 pane('music');refresh();record();if(resume)startPlayback();
 const profName=window.DWOneSignal.PROFILES?.[prof]?.name||'纯原声电影';
 const label=presetId==='balanced'?'多幕平衡':presetCfg.name;
 message('已按「'+label+'」风格转为全片连奏交响 · '+profName+' · '+c.bpm+' BPM');
 toast('已切换全片连奏风格：「'+label+'」（'+c.bpm+' BPM）');
}
window.DW_SCORE_CONVERT_STYLE=convertStyleToContinuous;
function selectStyle(id){
 if(song.id===id){pane('music');return}
 const c=newSong(id,song.d),old=song;
 for(const key of ['master','engine','fadeIn','fadeOut','duck','from','to','cues','loop','melody','summary'])c[key]=structuredClone(old[key]);
 if(id===6&&window.DWOneSignal){
  const prof=old?.performance?.orchestrationProfile||'pure-acoustic';
  const preset=old?.performance?.stylePreset||'balanced';
  window.DWOneSignal.applyToSong(c,{profile:prof,stylePreset:preset,melody:c.melody,keepSummary:Boolean(old.summary)});
 }else if(old.melody){
  c.bpm=old.bpm;c.mix=defaultMix(c);c.mix[songLead(c)]=structuredClone(old.mix[songLead(old)]);
 }
 c.fromShots=!!old.fromShots;
 if(hitGap(old)&&hitGap(c))c.hit=old.hit;
 const resume=playing||starting;
 stopPlayback();song=c;
 // Switching away from a long/V3 cue onto a style whose post-hit/outro tail is silent: jump cleanly to 0s!
 if(position>=c.d*.8||(hitGap(c)&&position>=c.hit-.15)||expression(c,position)<.05)position=0;
 pane('music');refresh();record();if(resume)startPlayback();
 message('已切换至'+styles[id].name+(id===6&&window.DWOneSignal?' · 电影连奏':(song.melody?'，保留原创旋律与分段。':' · '+styles[id].tags.join(' / '))));
}
// View state stays out of song data, undo history and exports. The mixer and
// canvases remain viewport-sized even when inspecting a long score at 32x.
const scoreView=(()=>{
 const grid=$('grid'),zoom=$('scoreZoom'),pan=$('scorePan'),follow=$('scoreFollow');
 let scale=1,left=0,duration=0,following=true,drag=null,seekId=null;
 const span=()=>song.d/scale;
 const ratio=t=>(t-left)/span();
 const percent=t=>ratio(t)*100+'%';
 const outside=t=>t<left-.00051||t>left+span()+.00051;
 function setFollow(on){
  following=on;follow.setAttribute('aria-pressed',String(on));
 }
 function update(start,level=scale){
  scale=clamp(level,1,32);left=clamp(start,0,song.d-span());
  if(scale===1)setFollow(true);
  drawLanes();
 }
 function zoomTo(level,anchor){
  // Toolbar zoom keeps the cursor time fixed. Wheel zoom keeps the time
  // under the mouse fixed, including when the playhead is off screen.
  const at=anchor??(outside(position) ? .5 : clamp(ratio(position),0,1));
  const next=clamp(level,1,32),start=left+at*(span()-song.d/next);
  update(start,next);
  if(outside(position))setFollow(false);
 }
 function move(start){
  if(scale===1)return;
  setFollow(false);update(start);
 }
 function reveal(t){
  if(outside(t))update(t-span()*.12);
 }
 function head(t){
  if(following&&playing)reveal(t);
  $('head').style.left=percent(t);
 }
 function loop(){
  $('region').style.left=percent(song.loop.a);
  $('region').style.width=(song.loop.b-song.loop.a)/span()*100+'%';
 }
 function cues(){
  const blocks=$('cueStrip').children;
  for(let i=0;i<blocks.length;i++){
   const q=song.cues[i],block=blocks[i];
   if(!q){block.hidden=true;continue}
   const a=Math.max(left,q.at),b=Math.min(left+span(),segmentEnd(song,i));
   block.hidden=b<=a;
   if(block.hidden)continue;
   block.style.left=percent(a);block.style.width=(b-a)/span()*100+'%';
  }
 }
 function layout(){
  if(duration!==song.d){duration=song.d;scale=1;left=0;setFollow(true)}
  const scaleText=Math.round(scale*100)+'%';
  $('scoreScale').textContent=scaleText;
  zoom.value=Math.log2(scale);zoom.setAttribute('aria-valuetext',scaleText);paintSlider(zoom);
  $('scoreZoomOut').disabled=scale===1;$('scoreZoomIn').disabled=scale===32;
  pan.disabled=scale===1;
  pan.style.setProperty('--thumb',100/scale+'%');
  pan.value=scale===1?0:1000*left/(song.d-span());
  pan.setAttribute('aria-valuetext',timeText(left)+' – '+timeText(left+span()));
  $('head').style.left=percent(position);$('hitMark').style.left=percent(song.hit);
  loop();cues();
  return {left,span:span(),end:left+span()};
 }
 // Keep dragging when crossing the edge of a thumb in a docked WebContentsView.
 // Preserve the grab offset so picking up a wide pan thumb never jumps the view.
 function beginSlider(e){
  const input=e.currentTarget;
  if(input.disabled||drag||dragging||e.button!==0)return;
  e.preventDefault();input.focus({preventScroll:true});
  const box=input.getBoundingClientRect();
  const width=input===pan?Math.max(22,box.width/scale):12,travel=box.width-width;
  if(travel<=0)return;
  const center=box.left+width/2+travel*Number(input.value)/Number(input.max);
  const offset=Math.abs(e.clientX-center)<=width/2?e.clientX-center:0;
  drag={id:e.pointerId,input,origin:box.left+width/2+offset,travel};
  try{input.setPointerCapture(e.pointerId)}catch{}
  if(!offset)slide(e);
 }
 function slide(e){
  const {input,origin,travel}=drag;
  const f=clamp((e.clientX-origin)/travel,0,1);
  if(input===pan)move(f*(song.d-span()));
  else{input.value=f*Number(input.max);input.oninput()}
 }
 function init(){
  $('scoreZoomOut').onclick=()=>zoomTo(scale/2);
  $('scoreZoomIn').onclick=()=>zoomTo(scale*2);
  $('scoreFit').onclick=()=>update(0,1);
  follow.onclick=()=>{setFollow(!following);if(following)reveal(position)};
  zoom.oninput=()=>zoomTo(2**Number(zoom.value));
  pan.oninput=()=>move((song.d-span())*Number(pan.value)/1000);
  grid.addEventListener('wheel',e=>{
   const rect=grid.getBoundingClientRect();
   if(!rect.width)return;
   const delta=(Math.abs(e.deltaX)>Math.abs(e.deltaY)?e.deltaX:e.deltaY)*
    (e.deltaMode===1?16:e.deltaMode===2?rect.width:1);
   if(e.ctrlKey||e.metaKey){
    e.preventDefault();
    zoomTo(scale*2**clamp(-delta/280,-1,1),clamp((e.clientX-rect.left)/rect.width,0,1));
   }else if(scale>1&&(e.shiftKey||Math.abs(e.deltaX)>Math.abs(e.deltaY))){
    e.preventDefault();move(left+delta*span()/rect.width);
   }
  },{passive:false});
  zoom.onpointerdown=pan.onpointerdown=beginSlider;
  grid.onpointerdown=e=>{
   if(e.target&&e.target.id==='envLane'&&!(e.button===1||(e.button===0&&e.shiftKey)))return;
   if(window.DW_V3_UI?.isTrackEnvActive?.(e.target)&&!(e.button===1||(e.button===0&&e.shiftKey)))return;
   if(drag||dragging)return;
   if(e.button===1||(e.button===0&&e.shiftKey)){
    e.preventDefault();
    if(scale===1)return;
    drag={id:e.pointerId,x:e.clientX,start:left};
    grid.classList.add('panning');
   }else if(e.button===0){
    seekId=e.pointerId;startSeek();gridSeek(e);
   }else return;
   // Embedded editors can lose native capture without a lostpointercapture event.
   if(grid.isConnected)try{grid.setPointerCapture(e.pointerId)}catch{}
  };
  window.addEventListener('pointermove',e=>{
   if(drag?.id===e.pointerId&&drag.input)slide(e);
   else if(drag?.id===e.pointerId)move(drag.start+(drag.x-e.clientX)*span()/grid.getBoundingClientRect().width);
   else if(dragging&&seekId===e.pointerId)gridSeek(e);
  });
  function finish(e){
   if(drag&&(e.type==='blur'||drag.id===e.pointerId)){drag=null;grid.classList.remove('panning')}
   if(seekId!==null&&(e.type==='blur'||seekId===e.pointerId)){seekId=null;endSeek()}
  }
  for(const type of ['pointerup','pointercancel','blur'])window.addEventListener(type,finish);
  grid.onlostpointercapture=zoom.onlostpointercapture=pan.onlostpointercapture=finish;
 }
 return {init,layout,head,reveal,loop,cues,timeAt:f=>left+span()*f};
})();

function drawLanes(){
 const c=song,channels=channelList(c);
 const css=getComputedStyle(document.body),colorFor=name=>css.getPropertyValue('--'+name).trim();
 const view=scoreView.layout(),{span,end}=view;
 const tick=[.001,.002,.005,.01,.02,.05,.1,.2,.25,.5,1,2,5,10,15,20,30,60,120,300].find(t=>span/t<=Math.max(2,$('grid').clientWidth/65))||600;
 const first=Math.ceil(view.left/tick);
 $('ruler').replaceChildren();
 for(let j=first;j*tick<end;j++){
  const t=roundTime(j*tick),marker=node('span','rulerLabel',t+'s');
  marker.style.cssText='position:absolute;left:calc('+(t-view.left)/span*100+'% + 4px);white-space:nowrap';
  $('ruler').append(marker);
 }
 $('hitMark').hidden=!hitGap(c);
 for(const [row,tr] of channels.entries()){
  const lane=$('lanes').children[row];if(!lane)continue;
  const [g,w,h]=canvasSize(lane),notes=events.filter(e=>e.tr===tr),base=notes.map(e=>e.pitch);
  const low=Math.min(...base),high=Math.max(...base);
  g.fillStyle=colorFor(row%2?'bg2':'well');g.fillRect(0,0,w,h);
  g.fillStyle=colorFor('line');for(let j=Math.max(1,first);j*tick<end;j++)g.fillRect(Math.round(w*(j*tick-view.left)/span),0,1,h);
  for(const [i,q] of c.cues.entries()){
   const x=(q.at-view.left)*w/span;
   if(q.dialogue){g.fillStyle=colorFor('acs');g.fillRect(x,0,(segmentEnd(c,i)-q.at)*w/span,h)}
   if(q.at){g.fillStyle=colorFor('tx3');g.fillRect(x,0,1,h)}
  }
  if(!notes.length){
   g.fillStyle=colorFor('tx2');g.font='12px "Microsoft YaHei UI",sans-serif';g.fillText(scoreText('当前片段未进场'),9,h*.62);continue;
  }
  const color=trackTone(tr,css);g.fillStyle=color;
  for(const e of notes){
   const y=high===low?h/2:7+(h-14)*(1-(e.pitch-low)/(high-low));
   if(e.t>=end||e.t+e.len<=view.left)continue;
   const left=(e.t-view.left)/span*w,width=Math.max(2,e.len/span*w-.8),size=clamp(4+e.v*12,4,8);
   g.globalAlpha=audible(c,tr)?.18+Math.min(.78,(.41+e.v*1.6)*expression(c,e.t)):.12;
   g.beginPath();g.roundRect(left,y-size/2,width,size,Math.min(2,width*.5));g.fill();
  }
  g.globalAlpha=1;
 }
 window.DW_V3_UI?.drawOverlays?.(view);
}
function drawCueStrip(){
 $('cueStrip').replaceChildren();
 song.cues.forEach((q,i)=>{
  const text=(q.dialogue?'对白 · ':'')+q.label;
  const block=node('span','cueBlock'+(q.dialogue?' dialogue':''),text);
  const moodTag=song.id===6&&q.mood&&moodNames[q.mood]?' · '+moodNames[q.mood]:'';
  block.title=timeText(q.at)+'  '+text+moodTag+'  '+Math.round(q.level*100)+'%';$('cueStrip').append(block);
 });
 scoreView.cues();
}
function applyMix(redraw=false){
 updateMix();
 const rowOff=$('names').querySelector('.env-row')?2:1;
 for(const [row,tr] of channelList(song).entries()){
  const el=$('names').children[row+rowOff];if(!el)continue;
  const m=song.mix[tr];
  el.classList.toggle('dim',!audible(song,tr));
  el.querySelector('.muted').setAttribute('aria-pressed',m.mute);el.querySelector('.solo').setAttribute('aria-pressed',m.solo);
  const vol=el.querySelector('input');vol.value=m.volume;paintSlider(vol);
  vol.title=baseName(song,tr)+'　'+dbLabel(m.volume)+' dB';
  el.querySelector('output').textContent=dbLabel(m.volume);
 }
 if(redraw)drawLanes();
}
function buildTracks(){
 const top=node('div','mixHeading');top.append(node('span','','音轨　 M / S'),node('span','','音量 dB'));
 $('names').replaceChildren(top);$('lanes').replaceChildren();
 window.DW_V3_UI?.mountEnvRow?.($('names'));
 for(const tr of channelList(song)){
  const m=song.mix[tr],name=baseName(song,tr);
  const row=node('div','channel');row.style.setProperty('--tone',voiceColor(tr));
  const b=button(name,'trackLabel',name+' · 点击调整声像与配器',()=>openMix(tr));
  const mute=button('M','ms muted','静音 '+name,()=>{m.mute=!m.mute;if(m.mute)m.solo=false;applyMix(true);record()});
  const solo=button('S','ms solo','独听 '+name,()=>{m.solo=!m.solo;if(m.solo)m.mute=false;applyMix(true);record()});
  const vol=slider(-36,6,m.volume,.5,name+' 音量');
  vol.oninput=()=>{m.volume=Number(vol.value);applyMix();record('vol'+tr)};
  vol.ondblclick=()=>{vol.value=0;vol.oninput()};
  const lane=node('canvas','lane');
  row.dataset.tr=String(tr);lane.dataset.tr=String(tr);
  row.append(b,mute,solo,vol,node('output','trackDb'));
  $('names').append(row);$('lanes').append(lane);
 }
 window.DW_V3_UI?.afterBuildTracks?.();
 $('trackMeta').textContent=channelList(song).length+' 轨 · '+song.cues.length+' 段';
 applyMix(true);drawCueStrip();
}
function recompose(){
 const resume=playing||starting;
 if(resume)stopPlayback();
 previewMix=null;events=compose(song);drawLanes();
 if(resume)startPlayback();
}
function refreshEnvelope(){
 if(compatible)queueRemix();
 else if(graph){
  const t=Math.max(graph.start,graph.ctx.currentTime),offset=currentTime();
  graph.control.gain.cancelScheduledValues(t);
  envelopeAt(graph.control.gain,volumeChanges(song),t,offset,expression(song,offset),song.id===6);
 }
 drawCueStrip();drawLanes();showTime();
}
function fillControls(){
 const c=song;
 for(const [id,v] of Object.entries({duration:c.d,engine:c.engine,tempo:c.bpm,space:c.space,master:c.master,fadeIn:c.fadeIn,fadeOut:c.fadeOut,start:c.from,end:c.to})){
  $(id).value=v;
 }
 $('lead').value=c.mix[songLead(c)].voice;
 $('hitField').hidden=!hitGap(c);$('hit').max=roundTime(c.d-.001);$('hit').value=c.hit;
 $('fadeIn').max=$('fadeOut').max=Math.min(30,c.d/2);
 $('start').max=roundTime(c.d-.001);$('end').max=c.d;
 $('tempoOut').textContent=c.bpm+' BPM';$('hitOut').textContent=c.hit+' s';
 $('masterOut').textContent=dbLabel(c.master)+' dB';$('spaceOut').textContent=c.space+'%';
 $('duck').checked=c.duck;$('duckFields').hidden=!c.duck;
 $('total').textContent='/ '+timeText(c.d);$('seek').max=c.d;
 $('variant').textContent='换一版 · '+(c.variant+1)+'/4';
 for(const el of document.querySelectorAll('#music input[type=range]'))paintSlider(el);
}
function refresh(){
 window.DW_SCORE_API?.sync();
 window.DW_SCORE_HOST?.update();
 const resume=playing||starting;if(resume)stopPlayback();
 scoreScope.clearFrame();
 chosen=song.id;position=clamp(position,0,song.d);
 const s=styles[chosen];
 const activePresetId=(chosen===6&&song.performance?.composerVersion===7&&window.DWOneSignal)
  ?window.DWOneSignal.normalizeStylePreset(song.performance.stylePreset,song):null;
 const activePresetCfg=activePresetId&&window.DWOneSignal?.STYLE_PRESETS?.[activePresetId];
 $('styleName').textContent=(activePresetCfg&&activePresetId!=='balanced')
  ?(s.name+' · '+activePresetCfg.name)
  :(s.name+' · '+s.author);
 $('english').textContent=s.en;$('title').textContent=s.name;$('desc').textContent=s.desc;
 document.querySelectorAll('#presets .preset').forEach((b,i)=>b.setAttribute('aria-pressed',i===chosen));
 document.querySelectorAll('#presets .preset-conv').forEach(btn=>{
  const sid=Number(btn.dataset.convStyle);
  const linked=Boolean(activePresetId&&window.DWOneSignal?.STYLE_ID_TO_PRESET?.[sid]===activePresetId);
  btn.classList.toggle('is-linked',linked);
  btn.textContent=linked?'连奏中':'转连奏';
  btn.title=linked?'当前全片连奏正采用「'+styles[sid].name+'」风格':'按「'+styles[sid].name+'」风格转为全片连奏交响';
 });
 const symphSub=document.querySelector('#presets .preset[data-style-id="6"] small');
 if(symphSub)symphSub.textContent=(activePresetCfg&&activePresetId!=='balanced')?('连奏 · '+activePresetCfg.name):styles[6].author;
 $('activePlan').hidden=!song.melody;
 $('spotFromCues').textContent=hasFilm()?'按镜头编曲':'按当前分段编曲';
 $('planTitle').textContent=song.melody?song.summary+'　'+song.melody.length+' 个音符':'';
 $('planTitle').title=song.summary;
 drawArt();
 previewMix=null;events=compose(song);fillControls();buildTracks();renderSegments();showLoop();showTime();showTransport();
 window.DW_V3_UI?.syncBar?.();
 if($('mixDialog').open)renderMix();
 if($('notesDialog').open)renderNotes();
 if(resume)startPlayback();
}
function styleRange(id,key,output,update){
 const el=$(id);
 el.oninput=()=>{
  song[key]=Number(el.value);paintSlider(el);
  $(id+'Out').textContent=output(song[key]);if(update==='mix')updateMix();
  if(update!=='mix')drawLanes();
 };
 el.onchange=()=>{if(key==='bpm'&&song.id===6&&song.performance?.composerVersion===7)recompileCueIfV7();else if(update!=='mix')recompose();record();resetTaskCopy()};
}
function initUI(){
 createPresets();
 for(const s of Object.keys(timbreNames))if(!$('lead').querySelector('option[value="'+s+'"]'))$('lead').add(new Option(timbreNames[s],s));
 for(const b of document.querySelectorAll('button[data-pane]'))b.onclick=()=>pane(b.dataset.pane);
 for(const b of document.querySelectorAll('button[data-close]'))b.onclick=()=>b.closest('dialog').close();
 $('shortcuts').onclick=$('about').onclick=()=>openDialog('helpDialog');
 $('variant').onclick=()=>{song.variant=(song.variant+1)%4;refresh();record();message('伴奏方案 '+(song.variant+1)+'/4 · 保留分段、混音与原有 AI 旋律。')};
 $('engine').onchange=()=>{song.engine=$('engine').value;refresh();record()};
 $('lead').onchange=()=>{song.mix[songLead(song)].voice=$('lead').value;refresh();record()};
 $('duration').onchange=()=>{
  const d=roundTime(n('duration'));
  if(hasFilm()||d<.1||d>MAX_DURATION||!Number.isFinite(d)){fillControls();toast('时长须在 0.1 至 '+MAX_DURATION+' 秒之间。有视频时请点「调整片段」。');return}
  rescale(song,d);if(manualSong)rescale(manualSong,d);
  refresh();record();resetTaskCopy();
 };
 styleRange('tempo','bpm',v=>v+' BPM');styleRange('hit','hit',v=>v+' s');
 styleRange('space','space',v=>v+'%','mix');styleRange('master','master',v=>dbLabel(v)+' dB','mix');
 $('hitHere').onclick=()=>{
  const t=roundTime(currentTime());
  if(t<.001||t>=song.d){toast('请先在时间轴定位重击点。');return}
  song.hit=t;refresh();record();message('重击已设在 '+t+' 秒。');
 };
 for(const id of ['fadeIn','fadeOut'])$(id).onchange=()=>{
  song[id]=roundTime(clamp(n(id),0,Math.min(30,song.d/2)));refresh();record();
 };
 const updateDuck=()=>{
  const a=roundTime(n('start')),b=roundTime(n('end'));
  if(a>=b||a<0||b>song.d){toast('对白区间需在片段内，起点应早于终点。');fillControls();return}
  song.duck=$('duck').checked;song.from=a;song.to=b;fillControls();refreshEnvelope();record();resetTaskCopy();
 };
 $('duck').onchange=$('start').onchange=$('end').onchange=updateDuck;
 $('extraMix').onclick=()=>openMix();
 $('mixReset').onclick=$('resetTracks').onclick=()=>{
  const reset=defaultMix(song);
  song.mix=reset.map((m,i)=>({...m,voice:song.mix[i].voice}));song.master=0;song.space=newSong(song.id).space;
  refresh();record();toast('已恢复默认音量、声像和混响，保留乐器选择。');
 };
 let pendingDraw=0;
 function redraw(){
  cancelAnimationFrame(pendingDraw);pendingDraw=requestAnimationFrame(()=>{
   drawArt();
   document.querySelectorAll('.glyph canvas').forEach(stamp);drawLanes();
  });
 }
 const resize=new ResizeObserver(redraw);resize.observe($('stage'));resize.observe($('grid'));redraw();
 resize.observe($('filmScope'));resize.observe($('miniScope'));resize.observe(document.querySelector('.heroText'));
 window.addEventListener('score-appearance',redraw);
}



function field(label,input){
 const el=node('label','',label);el.append(input);return el;
}
function numberInput(v,lo,hi,step,title){
 const input=node('input');input.type='number';input.min=lo;input.max=hi;input.step=step;input.value=v;
 input.title=title;input.setAttribute('aria-label',title);return input;
}
const percent=v=>Math.round(v*100)+'%';
function segChange(rebuild=true,key=''){
 refreshEnvelope();
 if(rebuild)renderSegments();
 $('trackMeta').textContent=channelList(song).length+' 轨 · '+song.cues.length+' 段';
 showTime();record(key);resetTaskCopy();
}
function atCue(i,play=false){
 const q=song.cues[i];
 if(song.loop.on&&(q.at<song.loop.a||q.at>=song.loop.b))setLoop(song.loop.a,song.loop.b,false);
 seekPreview(q.at,play||playing||starting);
}
function loopSection(i){
 const a=song.cues[i].at,b=segmentEnd(song,i);
 if(song.loop.on&&song.loop.a===a&&song.loop.b===b)setLoop(a,b,false);
 else setLoop(a,b,true,true);
 renderSegments();
}
function recompileCueIfV7(){
 if(song.id===6&&song.performance?.composerVersion===7&&window.DWOneSignal){
  try{
   DWMusic.v3.recompileOneSignal(song,{
    profile:song.performance.orchestrationProfile||'pure-acoustic',
    stylePreset:song.performance.stylePreset||'balanced',
    bpm:song.bpm,
    preserveWindows:Boolean(song.performance.silenceWindows?.length),
    keepSummary:true
   });
  }catch{}
 }
 recompose();
}
function buildCue(q,i,big){
 const hasMood=song.id===6;
 const box=node('div',big?'cueRow'+(hasMood?' hasMood':''):'cueMini'),end=segmentEnd(song,i);
 const jump=button(q.at+'s','jump',timeText(q.at)+' 至 '+timeText(end),()=>atCue(i));
 const looped=song.loop.on&&song.loop.a===q.at&&song.loop.b===end;
 const loop=button(looped?'取消':'循环','mini',looped?'停止该段循环':'循环试听此段',()=>loopSection(i));loop.setAttribute('aria-pressed',looped);
 const volume=slider(0,100,Math.round(q.level*100),1,q.label+' 配乐强度');
 const db=node('output','',percent(q.level));
 volume.oninput=()=>{
  q.level=Number(volume.value)/100;db.textContent=percent(q.level);paintSlider(volume);
  const other=$(big?'cueList':'cueEditor').children[i];
  if(other){const v=other.querySelector('input[type=range]');v.value=volume.value;paintSlider(v);other.querySelector('output').textContent=db.textContent}
  segChange(false,'level'+i);
 };
 const check=node('input');check.type='checkbox';check.checked=q.dialogue;
 check.onchange=()=>{q.dialogue=check.checked;if(song.id===6)recompileCueIfV7();segChange()};
 const dialogue=node('label');dialogue.title='对白避让：自动切换柔和毡琴并轻微压低，不断流护人声';dialogue.append(check,' 对白');
 let moodSelect=null,texSelect=null,joyLabel=null,silLabel=null;
 if(hasMood){
  moodSelect=node('select','cueMood');
  moodSelect.setAttribute('aria-label','本段情绪');moodSelect.title='本段情绪';
  for(const [k,v] of Object.entries(moodNames))moodSelect.add(new Option(v,k));
  moodSelect.value=q.mood&&MOODS.includes(q.mood)?q.mood:'auto';
  moodSelect.onchange=()=>{
   if(moodSelect.value==='auto')delete q.mood;else q.mood=moodSelect.value;
   recompileCueIfV7();segChange();
  };
  texSelect=node('select','cueTex');
  texSelect.setAttribute('aria-label','本段节奏感');texSelect.title='本段节奏感：流淌 / 同节拍半速治愈 / 平滑加速俯冲';
  for(const [k,v] of [['normal','流淌'],['half','半速'],['accel','加速']])texSelect.add(new Option(v,k));
  texSelect.value=q.texture&&['normal','half','accel'].includes(q.texture)?q.texture:'normal';
  texSelect.onchange=()=>{
   if(texSelect.value==='normal')delete q.texture;else q.texture=texSelect.value;
   recompileCueIfV7();segChange();
  };
  const jc=node('input');jc.type='checkbox';jc.checked=Boolean(q.joy);
  jc.onchange=()=>{if(jc.checked)q.joy=true;else delete q.joy;recompileCueIfV7();segChange()};
  joyLabel=node('label','cueFlag');joyLabel.title='明亮快乐乐园色彩（自动转入明快大调）';joyLabel.append(jc,' 快乐');
  const sc=node('input');sc.type='checkbox';sc.checked=Boolean(q.silence);
  sc.onchange=()=>{if(sc.checked)q.silence=true;else delete q.silence;recompileCueIfV7();segChange()};
  silLabel=node('label','cueFlag');silLabel.title='剧作真留白（严格零静音呼吸，慎用）';silLabel.append(sc,' 留白');
 }
 if(!big){
  const row=node('div','row'),control=node('div','row');
  const label=node('span','',q.label);label.title='点击编辑 '+q.label;label.onclick=()=>openSegments(i);
  row.append(jump,label,loop);control.append(volume,db,dialogue);box.append(row,control);
  if(moodSelect){
   const mrow=node('div','row cueMoodRow');mrow.append(moodSelect,texSelect,joyLabel,silLabel);box.append(mrow);
  }
 }else{
  const a=numberInput(q.at,i?roundTime(song.cues[i-1].at+.001):0,roundTime(end-.001),.001,'本段起点（秒）');
  a.disabled=i===0;
  a.onchange=()=>{
   const val=roundTime(Number(a.value));
   if(!a.value||val<Number(a.min)||val>Number(a.max)){a.value=q.at;toast('起点需要位于前后两段起点之间。');return}
   q.at=val;if(song.id===6)recompileCueIfV7();segChange();
  };
  const title=node('input');title.type='text';title.value=q.label;title.maxLength=90;title.setAttribute('aria-label','段落名称');
  title.onchange=()=>{q.label=title.value.trim()||q.label;if(song.id===6&&!q.mood)recompileCueIfV7();segChange()};
  const del=button('删除','mini','删除分段起点并合并到上一段',()=>{song.cues.splice(i,1);if(song.id===6)recompileCueIfV7();segChange()});del.disabled=i===0;
  if(moodSelect){
   const wrap=node('div','cueV7Cell');wrap.append(moodSelect,texSelect,joyLabel,silLabel);
   box.append(jump,a,title,wrap,volume,db,dialogue,loop,del);
  }else box.append(jump,a,title,volume,db,dialogue,loop,del);
 }
 return box;
}
function renderSegments(){
 const cues=song.cues;
 $('cueHint').textContent=cues.length+' / '+MAX_CUES+' 段　点时间定位，点段名编辑。';
 $('cueList').replaceChildren(...cues.map((q,i)=>buildCue(q,i,false)));
 if($('cueDialog').open)$('cueEditor').replaceChildren(...cues.map((q,i)=>buildCue(q,i,true)));
 else $('cueEditor').replaceChildren();
 $('clearSegments').disabled=cues.length<2;
 $('cueStatus').textContent='共 '+cues.length+' 段 · 强度 0% 为静音。第一段固定从 0 秒开始。';
 showTime();
}
function openSegments(i=segmentIndex(song,position)){
 openDialog('cueDialog');renderSegments();$('cueEditor').children[i]?.scrollIntoView({block:'nearest'});
}
function splitCue(at=roundTime(currentTime()),label=''){
 if(song.cues.length>=MAX_CUES||at<=0||at>=song.d||song.cues.some(q=>Math.abs(at-q.at)<.0009))return false;
 const i=segmentIndex(song,at);
 if(i===0&&song.cues.length===1&&song.cues[0].label==='全曲')song.cues[0].label='镜头 1';
 song.cues.splice(i+1,0,{...song.cues[i],at,label:label||'镜头 '+(song.cues.length+1)});return true;
}
function addSegment(){
 if(!splitCue()){toast(song.cues.length>=MAX_CUES?'最多可设置 '+MAX_CUES+' 段。':'先将播放头移到需要分段的位置，避开已有起点和片尾。');return}
 if(song.id===6)recompose();
 segChange();const index=segmentIndex(song,position);
 $($('cueDialog').open?'cueEditor':'cueList').children[index]?.scrollIntoView({block:'nearest'});
}
const pitchName=p=>['C','C♯','D','E♭','E','F','F♯','G','A♭','A','B♭','B'][p%12]+(Math.floor(p/12)-1);
function notesChanged(){
 song.melody.sort((a,b)=>a.at-b.at);recompose();renderNotes();record();
 $('planTitle').textContent=song.summary+'　'+song.melody.length+' 个音符';
}
function renderNotes(){
 const notes=song.melody||[];
 $('notesEditor').replaceChildren(...notes.map((note,i)=>{
  const row=node('div','noteRow');
  const listen=button(pitchName(note.note),'jump','从 '+note.at+' 秒试听',()=>{
   if(song.loop.on&&(note.at<song.loop.a||note.at>=song.loop.b))setLoop(song.loop.a,song.loop.b,false);
   seekPreview(note.at,true);
  });
  const at=numberInput(note.at,0,roundTime(song.d-.001),.001,'起点'),len=numberInput(note.len,.001,song.d,.001,'时长'),pitch=numberInput(note.note,0,127,1,'音高');
  at.onchange=len.onchange=pitch.onchange=()=>{
   const a=roundTime(Number(at.value)),l=roundTime(Number(len.value)),p=Number(pitch.value);
   try{
    if(!at.value||!len.value||!pitch.value||a<0||l<.001||a+l>song.d+.00001||!Number.isInteger(p)||p<0||p>127)throw Error('请检查音高 0–127 和片段边界。');
    if(notes.some(e=>e!==note&&e.at<a+l-.00001&&e.at+e.len>a+.00001))throw Error('旋律为单声部，请避开已有的音符。');
    note.at=a;note.len=l;note.note=p;notesChanged();
   }catch(e){toast(e.message);at.value=note.at;len.value=note.len;pitch.value=note.note}
  };
  const del=button('删除','mini','删除第 '+(i+1)+' 个音符',()=>{notes.splice(i,1);notesChanged()});del.disabled=notes.length===1;
  row.append(listen,field('起点',at),field('时长',len),field('音高',pitch),del);return row;
 }));
 $('notesStatus').textContent=notes.length+' / '+MAX_MELODY+' 个音符 · 修改后可用「导出作品」保存当前方案。';
}
function addNote(){
 const notes=song.melody,at=roundTime(currentTime());
 if(!notes||notes.length>=MAX_MELODY||at>=song.d||notes.some(e=>e.at<=at&&e.at+e.len>at+.00001)){toast('请将播放头停在旋律空白处，最多 '+MAX_MELODY+' 个音符。');return}
 const i=notes.findIndex(e=>e.at>at),end=i<0?song.d:notes[i].at;
 const len=roundTime(Math.min(end-at,30/song.bpm));
 if(len<.001)return;
 const note={at,len,note:notes[(i<0?notes.length:i)-1]?.note??64};notes.push(note);notesChanged();
 $('notesEditor').children[notes.indexOf(note)].scrollIntoView({block:'nearest'});
}
function renderMix(){
 $('channelList').replaceChildren(...channelList(song).map(tr=>{
  const m=song.mix[tr],row=node('div','stripRow'),name=baseName(song,tr);
  const label=node('span','',name);label.style.color=voiceColor(tr);
  const voices=node('select');voices.setAttribute('aria-label',name+' 配器');
  for(const [k,v] of Object.entries(timbreNames))voices.add(new Option(v,k));
  voices.value=m.voice;
  voices.onchange=()=>{m.voice=voices.value;fillControls();recompose();record()};
  const pan=slider(-100,100,m.pan,1,name+' 声像');
  const read=node('output','',m.pan);
  pan.oninput=()=>{m.pan=Number(pan.value);read.textContent=m.pan;paintSlider(pan);applyMix();record('pan'+tr)};
  pan.ondblclick=()=>{pan.value=0;pan.oninput()};
  row.append(label,voices,pan,read);row.dataset.track=tr;
  return row;
 }));
}
function openMix(tr){
 renderMix();openDialog('mixDialog');
 if(tr!==undefined){
  const row=$('channelList').querySelector('[data-track="'+tr+'"]');row.querySelector('select').focus();
 }
}
let scanController=null;
function abortScan(){scanController?.abort();stopThumbs()}
async function detectCuts(url,span,signal,progress){
 const video=document.createElement('video');video.muted=true;video.preload='auto';
 const canvas=node('canvas'),g=canvas.getContext('2d',{willReadFrequently:true});
 const distance=(a,b)=>{
  let delta=0;
  for(let i=0;i<a.length;i+=4)delta+=(Math.abs(a[i]-b[i])+2*Math.abs(a[i+1]-b[i+1])+Math.abs(a[i+2]-b[i+2]));
  return delta/a.length;
 };
 async function sample(t){
  signal.throwIfAborted();
  if(Math.abs(span.start+t-video.currentTime)>.0001){
   const wait=waitMedia(video,'seeked',signal);
   video.currentTime=span.start+t;await wait;
  }
  g.drawImage(video,0,0,canvas.width,canvas.height);
  return g.getImageData(0,0,canvas.width,canvas.height).data;
 }
 try{
  const ready=waitMedia(video,'loadeddata',signal);video.src=url;await ready;
  canvas.width=video.videoWidth>video.videoHeight?48:28;canvas.height=video.videoWidth>video.videoHeight?28:48;
  const count=clamp(Math.ceil(span.d/.185),2,350),step=(span.d-.03)/count;
  const frames=[],deltas=[];
  for(let i=0;i<=count;i++){
   const data=await sample(i*step);if(i)deltas.push({i,v:distance(frames[i-1],data)});
   frames.push(data);progress(Math.round(i/count*78));
  }
  const median=deltas.map(a=>a.v).sort((a,b)=>a-b)[Math.floor(count/2)];
  const candidates=deltas.filter(({i,v})=>{
   const prev=deltas[i-2]?.v??0,next=deltas[i]?.v??0;
   return v>Math.max(13,median*2.2)&&v>prev&&v>=next&&v>Math.min(prev,next)*1.55;
  }).sort((a,b)=>b.v-a.v).slice(0,MAX_CUES-1).sort((a,b)=>a.i-b.i);
  const cuts=[];
  for(const [j,{i}] of candidates.entries()){
   let a=(i-1)*step,b=i*step,left=frames[i-1],right=frames[i];
   for(let round=0;b-a>.009&&round<7;round++){
    const t=(a+b)/2,middle=await sample(t);
    if(distance(left,middle)>distance(middle,right)){b=t;right=middle}else{a=t;left=middle}
   }
   if(distance(left,right)>10&&b>.055&&b<span.d-.055&&(!cuts.length||b-cuts.at(-1)>.18))cuts.push(roundTime(b));
   progress(78+Math.round(22*(j+1)/candidates.length));
  }
  return cuts;
 }finally{video.removeAttribute('src');video.load()}
}
async function runScan(){
 if(!hasFilm()||scanController)return;
 stopThumbs();$('cutList').classList.remove('illustrated');
 const controller=new AbortController();scanController=controller;
 $('cutList').replaceChildren();$('writeSpot').disabled=$('applyCuts').disabled=$('scanStart').disabled=true;$('stopScan').hidden=false;stopPlayback();
 try{
  let cuts=null;
  if(desktopFiles&&window.scoreMovieReady&&filmPath){
   const id=++movieToken;
   const abort=()=>desktopFiles.cancel({id});
   controller.signal.addEventListener('abort',abort,{once:true});
   $('scanInfo').textContent='正在本机逐帧检查切镜点…';
   try{
    const r=await movieRequest(id,'cuts',{source:filmPath,start:clipStart,duration:song.d},300000);
    if(Array.isArray(r.cuts))cuts=r.cuts;
   }catch{controller.signal.throwIfAborted()}
   finally{controller.signal.removeEventListener('abort',abort)}
  }
  if(!cuts)cuts=await detectCuts(filmURL,clip(),controller.signal,v=>$('scanInfo').textContent='正在本机比较画面… '+v+'%');
  controller.signal.throwIfAborted();
  const available=cuts.filter(t=>!song.cues.some(q=>Math.abs(q.at-t)<.055));
  $('scanInfo').textContent=available.length?'找到 '+available.length+' 个可能的切镜点。取消勾选可排除，已编辑的分段将保留。':'没有检测到新的明显硬切，可用「在此分段」手动标记。';
  for(const [i,t] of available.entries()){
   const item=node('label','cutCheck'),check=node('input');check.type='checkbox';check.value=t;check.checked=i+song.cues.length<MAX_CUES;
   item.append(check,' '+t+' s');$('cutList').append(item);
  }
  $('applyCuts').disabled=!available.length;
  cutPictures(available);
 }catch(e){
  $('scanInfo').textContent=controller.signal.aborted?'已停止检测。':e.name==='SecurityError'?'浏览器不允许分析路径视频，请通过「选择视频」重新载入。':e.message;
 }finally{
  scanController=null;$('scanStart').disabled=false;$('stopScan').hidden=true;
  if(!$('spotOptions').hidden)updateSpot();
 }
}
function initEditors(){
 $('cueExpand').onclick=()=>openSegments();
 $('addCue').onclick=$('splitInEditor').onclick=addSegment;
 $('clearSegments').onclick=()=>{song.cues=[{...song.cues[0],label:'全曲'}];setLoop(0,song.d,false);segChange()};
 $('editMelody').onclick=()=>{renderNotes();openDialog('notesDialog')};$('newNote').onclick=addNote;
 $('scanCuts').onclick=()=>openSpot(false);
 $('scanStart').onclick=runScan;$('stopScan').onclick=abortScan;$('scanDialog').onclose=abortScan;
 $('applyCuts').onclick=()=>{
  const times=[...$('cutList').querySelectorAll('input:checked')].map(s=>Number(s.value));
  if(!times.length||times.length+song.cues.length>MAX_CUES){toast('请至少选择一个时间点，加入后总数最多 '+MAX_CUES+' 段。');return}
  let n=0;for(const t of times)if(splitCue(t))n++;
  if(song.id===6)recompose();
  segChange();$('scanDialog').close();message('已加入 '+n+' 个切镜点。分段会一同写入 AI 配乐任务。');toast('已加入 '+n+' 个分段。');
 };
}



let draftKey='shengchang.desk.project.2';
const projectFields=['projectName','scriptText','wish','scene','aiStyle','planJSON','modelName'];
let lastDraft=null,draftTimer=0,historyItems=[],historyIndex=-1,historyGroup='',groupTick=0,restoring=false,draftDirty=false;
function snapshot(){
 return {type:'ScoreDesk',version:2,song,manualSong,fields:Object.fromEntries(projectFields.map(id=>[id,$(id).value||(id==='projectName'?'未命名配乐':'')])),
  video:hasFilm()?{path:filmPath,name:filmName,start:clipStart,d:song.d}:missingFilm?{...missingFilm,d:song.d}:null,
  preview:{sync:$('syncFilm').checked,sound:$('originalSound').checked,volume:n('originalLevel')}};
}
function saveAsName(suffix){
 const name=($('projectName').value||'未命名配乐').replace(/[<>:"\/\\|?*\x00-\x1f]/g,'_').trim().replace(/[ .]+$/g,'');
 return (name||'声场')+suffix;
}
function exportJson(object,name){saveBlob(new Blob([JSON.stringify(object,null,2)],{type:'application/json;charset=utf-8'}),name)}
function checkedProject(p){
 if(p?.type!=='ScoreDesk'||p.version!==2)throw Error('请选择由声场 2.0 保存的项目 JSON 文件。');
 checkedSong(p.song);if(p.manualSong)checkedSong(p.manualSong);
 if(!p.fields||projectFields.some(id=>typeof p.fields[id]!=='string')||p.fields.projectName.length>90||!/^[0-6]?$/.test(p.fields.aiStyle))throw Error('项目的文字字段无效。');
 if(!p.preview||typeof p.preview.sync!=='boolean'||typeof p.preview.sound!=='boolean'||!inRange(p.preview.volume,0,100))throw Error('项目的原声设置无效。');
 const v=p.video;
 if(v&&(v.d!==p.song.d||typeof v.path!=='string'||typeof v.name!=='string'||!inRange(v.start,0,1e8)||v.name.length>640||v.path.length>32768))throw Error('项目的视频信息无效。');
 return p;
}
function updateHistory(){
 $('undo').disabled=historyIndex<=0;$('redo').disabled=historyIndex>=historyItems.length-1;
}
function saveStatus(text,status=''){
 const el=$('saveState');el.dataset.status=status;el.textContent=text;
}
function writeDraft(){
 clearTimeout(draftTimer);
 if(!draftDirty||restoring||loadingFilm)return;
 try{
  const data=historyItems[historyIndex];if(!data)return;
  localStorage.setItem(draftKey,data);window.DW_SCORE_HOST?.draftSaved();draftDirty=false;saveStatus('草稿已存于本机');
 }catch{saveStatus('请手动保存项目','error')}
}
function queueDraft(){
 clearTimeout(draftTimer);draftDirty=true;
 saveStatus('保存草稿中…','pending');draftTimer=setTimeout(writeDraft,450);
}
function baseline(save=true){
 historyItems=[JSON.stringify(snapshot())];historyIndex=0;historyGroup='';updateHistory();
 if(save&&!restoring)queueDraft();
}
function record(group=''){
 if(restoring||loadingFilm)return;
 const data=JSON.stringify(snapshot());
 if(data===historyItems[historyIndex])return;
 const now=performance.now();
 if(group&&historyGroup===group&&now-groupTick<900&&historyIndex===historyItems.length-1&&historyIndex>0)historyItems[historyIndex]=data;
 else{
  historyItems.length=historyIndex+1;historyItems.push(data);
  const limit=Math.min(50,Math.max(3,Math.floor(6000000/data.length)));
  if(historyItems.length>limit)historyItems.splice(0,historyItems.length-limit);historyIndex=historyItems.length-1;
 }
 historyGroup=group;groupTick=now;queueDraft();updateHistory();
}
function restoreValues(p){
 song=p.song;manualSong=p.manualSong||null;
 for(const id of projectFields)$(id).value=p.fields[id];
 $('originalSound').checked=p.preview.sound;$('originalLevel').value=p.preview.volume;$('syncFilm').checked=p.preview.sync;
 previewGain();resetTaskCopy();$('aiMsg').textContent='';
}
function travel(amount){
 const dest=historyIndex+amount;if(!historyItems[dest]||restoring||loadingFilm||job)return;
 const p=JSON.parse(historyItems[dest]),resume=playing||starting;
 stopPlayback();historyIndex=dest;historyGroup='';
 restoreValues(p);if(hasFilm()&&p.video)clipStart=p.video.start;
 else missingFilm=p.video;
 showFilm();refresh();alignFilm(position,true);updateHistory();queueDraft();
 message(amount<0?'已撤销上一步。':'已重做。');if(resume)startPlayback();
}
async function restoreProject(p){
 checkedProject(p);window.DW_SCORE_HOST?.unlink();if(loadingFilm||restoring)throw Error('视频正在载入，请稍后再试。');
 restoring=true;clearTimeout(draftTimer);
 const keep=p.video&&hasFilm()&&filmPath&&p.video.path===filmPath&&p.video.start+p.video.d<=filmLength+.001;
 try{
  stopPlayback();position=0;
  if(!keep)detachFilm();
  restoreValues(p);showFilm();refresh();
  if(keep){clipStart=p.video.start;alignFilm(0,true)}
  else if(p.video){
   const v=p.video;let ok=false;
   if(/^[a-zA-Z]:[\\/]/.test(v.path)&&/\.(mp4|webm|mov|mkv|m4v|avi|ogv|mpeg|mpg|wmv|3gp)$/i.test(v.path)){
    try{
     const source=localVideo(v.path);
     if(source.name.toLowerCase()===v.name.toLowerCase())ok=await setFilm(null,source,{...v,restoring:true});
    }catch{}
   }
   if(!ok){missingFilm=v;$('pathMsg').textContent='未找到视频，请重新关联 '+v.name}
  }
  showFilm();refresh();baseline(false);
  $('recovery').hidden=true;if(!lastDraft)$('resume').hidden=true;
  const msg=missingFilm?'已恢复编曲，请在画面区重新关联「'+missingFilm.name+'」。':'已恢复项目 · '+$('projectName').value;
  message(msg);toast(msg);
 }finally{restoring=false;queueDraft()}
}
async function readSmallFile(file){
 if(file.size>5*1024*1024)throw Error('请选择小于 5 MB 的项目或方案文件。');
 return (await file.text()).replace(/^\uFEFF/,'');
}
async function openProjectFile(file){
 try{
  const text=await readSmallFile(file),p=JSON.parse(text);
  if(p?.type==='ScoreDesk')await restoreProject(p);
  else if(p?.style!=null){pane('aiPanel');$('planJSON').value=text;await applyAndPlay(text,hasFilm()?song.d:undefined)}
  else throw Error('这个文件不是声场项目或 AI 配乐方案。');
 }catch(e){toast(e instanceof SyntaxError?'文件不是有效的 JSON，请检查后重试。':e.message)}
}
async function saveProject(){
 if(loadingFilm||restoring){toast('正在读取视频，请稍后保存。');return}
 if(selectedPathRequest)await selectedPathRequest.promise;
 try{
  const p=checkedProject(snapshot());exportJson(p,saveAsName('.声场.json'));
  saveStatus('已请求保存项目');toast('项目包含编曲、混音、文字和视频路径。请保留原片。');
 }catch(e){toast(e.message)}
}
function initProject(){
 $('projectOpen').onclick=()=>$('openFile').click();
 $('openFile').onchange=e=>{const file=e.target.files[0];e.target.value='';if(file)openProjectFile(file)};
 $('projectSave').onclick=saveProject;
 $('undo').onclick=()=>travel(-1);$('redo').onclick=()=>travel(1);
 $('later').onclick=()=>{$('recovery').hidden=true};
 $('resume').onclick=$('recoverNow').onclick=async()=>{
  if(!lastDraft)return;
  try{await restoreProject(structuredClone(lastDraft));lastDraft=null;$('resume').hidden=true}
  catch(e){toast(e.message)}
 };
 for(const id of projectFields)$(id).addEventListener('input',()=>record('text'+id));
 $('projectName').onblur=()=>{if($('projectName').value && !$('projectName').value.trim()){$('projectName').value='';record()}};
 try{
  const raw=localStorage.getItem(draftKey);
  if(raw){
   lastDraft=checkedProject(JSON.parse(raw));$('resume').hidden=false;$('recovery').hidden=false;
   $('recoveryText').textContent='上次草稿　'+lastDraft.fields.projectName+' · '+styles[lastDraft.song.id].name+' · '+lastDraft.song.d+' 秒';
  }
 }catch{}
 baseline(false);
 window.addEventListener('pagehide',writeDraft);
 document.addEventListener('visibilitychange',()=>{if(document.hidden)writeDraft()});
}



let copyAttempt=0,job=null;
function keyTimes(span){
 const count=clamp(Math.ceil(span.d/1.8),3,12);
 if(song.cues.length<2)return Array.from({length:count},(_,i)=>roundTime((span.d-Math.min(.08,span.d*.3))*i/(count-1)));
 const data=song.cues.map((q,i)=>roundTime(q.at+.43*(segmentEnd(song,i)-q.at)));
 if(data.length>12)return Array.from({length:12},(_,i)=>data[Math.round(i*(data.length-1)/11)]);
 while(data.length<count){
  const list=[0,...data,span.d];let best=0;
  for(let j=1;j<list.length-1;j++)if(list[j+1]-list[j]>list[best+1]-list[best])best=j;
  data.splice(best,0,roundTime((list[best+1]+list[best])/2));
 }
 return data;
}
function timelineHints(){
 const hints=window.DW_SCORE_HOST?.hints() || [];
 if(song.cues.length>1||song.cues[0].dialogue||song.cues[0].level!==1)hints.push('画面分段参考（相对秒数）。请保留已标明的对白和静音区间，结合画面决定其余力度。\n'+JSON.stringify(song.cues));
 if(song.duck)hints.push('对白区间 '+song.from+' 至 '+song.to+' 秒，需避让人声。');
 return hints;
}
function mountPlan(p,fromShots=false){
 mountArrangement(DWMusic.songFromPlan(p,song,fromShots));
}
function mountArrangement(c){
 if(!song.melody)manualSong=structuredClone(song);
 stopPlayback();position=0;song=c;refresh();alignFilm(0,true);resetTaskCopy();record();
}
async function applyAndPlay(text,expected,origin='手动粘贴'){
 if(loadingFilm)throw Error('视频正在载入，请稍后再试。');
 const plan=parsePlan(text,window.DW_SCORE_HOST?.expected()??expected);
 $('planJSON').value=text;
 mountPlan(plan);$('jsonDialog').close();$('ollamaDialog').close();
 await window.DW_SCORE_HOST?.candidate(origin);
 say('已载入 '+plan.cues.length+' 段 · '+(plan.melody?.length?plan.melody.length+' 个原创音符':'电影连奏自动编曲')+'。');
 await startPlayback();
}
async function loadPlanText(text){
 try{
  if(!text.trim())throw Error('请先粘贴 AI 返回的 JSON。');
  await applyAndPlay(text,hasFilm()?song.d:undefined);
 }catch(e){$('jsonError').textContent=e.message;say(e.message);toast(e.message)}
}
function selectField(field){
 field.focus({preventScroll:true});field.select();field.scrollTop=0;
}
async function copyText(text,field,id){
 if(desktopFiles){
  try{await desktopCopyTask(text,id);return true}catch{}
 }
 try{await navigator.clipboard.writeText(text);return true}catch{}
 const dialog=document.querySelector('dialog[open]');
 let temp;
 if(!field||field.getClientRects().length===0){
  temp=node('textarea');temp.style.cssText='position:fixed;left:-10000px;top:0;opacity:0';temp.value=text;
  (dialog||document.body).append(temp);field=temp;
 }
 try{
  selectField(field);
  return document.execCommand('copy');
 }catch{return false}
 finally{temp?.remove()}
}
function saveText(text,name){saveBlob(new Blob(['\uFEFF',text],{type:'text/plain;charset=utf-8'}),name)}
function resetTaskCopy(){
 copyAttempt++;$('copyTask').textContent='复制 AI 配乐任务';
 $('taskCopyStatus').textContent=$('dialogCopyStatus').textContent='';$('readTask').hidden=true;
 if($('taskDialog').open)updateTask();
 else $('taskText').value='';
}
function updateTask(){
 try{$('taskText').value=assignment(clip());$('saveTask').disabled=$('selectTask').disabled=false}
 catch(e){$('taskText').value='';$('taskText').placeholder=e.message;$('saveTask').disabled=$('selectTask').disabled=true}
}
function openTask(){openDialog('taskDialog');updateTask()}
async function copyTask(){
 const id=++copyAttempt;
 const notify=s=>{$('taskCopyStatus').textContent=$('dialogCopyStatus').textContent=s};
 $('copyTask').textContent='正在复制…';
 if(selectedPathRequest){notify('正在读取原片路径…');await selectedPathRequest.promise}
 if(id!==copyAttempt)return;
 let text;
 try{text=assignment(clip())}catch(e){
  $('copyTask').textContent='复制 AI 配乐任务';notify(e.message);
  if(!filmURL&&!$('taskDialog').open)openTask();
  return;
 }
 $('taskText').value=text;$('readTask').hidden=false;notify('任务已生成，正在写入剪贴板…');
 const result=await copyText(text,$('taskText'),id);
 if(id!==copyAttempt)return;
 if(result){
  $('copyTask').textContent='✓ 已复制任务';
  notify(filmPath?'已带上原片完整路径。在线 AI 仍需附原视频或关键帧图。':hasFilm()?'已复制任务。请另附视频或关键帧图。':'任务已复制，可直接粘贴到 AI 对话中。');toast('已复制 AI 配乐任务');
 }else{
  $('copyTask').textContent='重试复制';openTask();selectField($('taskText'));notify('剪贴板暂不可用。已全选任务，请按 Ctrl+C，或保存 TXT。');
 }
}
function say(s){
 $('aiMsg').textContent=$('ollamaMsg').textContent=s;
 if($('taskDialog').open)$('dialogCopyStatus').textContent=s;
 if(job)$('busyText').textContent=s;
}
function cancelJob(){job?.abort()}
async function withJob(fn,propagate=false){
 if(job){if(propagate)throw Error('已有任务正在处理。');toast('已有任务正在处理。');return}
 const control=new AbortController();job=control;
 const buttons=['listModels','runModel','applyPlan','saveFrames','dialogFrames'];
 for(const id of buttons)$(id).disabled=true;
 const box=$('busy');(document.querySelector('dialog[open]')||document.body).append(box);
 box.hidden=$('cancelAI').hidden=false;
 try{return await fn(control.signal)}
 catch(e){
  const msg=control.signal.aborted?'任务已取消，当前编曲已保留。':e.name==='SecurityError'?'当前路径的视频未获抽帧授权，请从「选择视频」重新选择原片。':e.message;
  say(msg);toast(msg);
  if(propagate)throw Error(msg);
 }finally{
  job=null;box.hidden=true;for(const id of buttons)$(id).disabled=false;
  $('saveFrames').disabled=$('dialogFrames').disabled=!hasFilm();
 }
}
function saveFrames(){
 return withJob(async signal=>{
  say('正在本地提取关键帧…');const canvas=await frameSheet(clip(),signal);
  const blob=await new Promise(ok=>canvas.toBlob(ok,'image/jpeg',.9));signal.throwIfAborted();if(!blob)throw Error('未能导出关键帧图。');
  saveBlob(blob,saveAsName('-关键帧.jpg'));say('已生成带片段时间与原片时间的关键帧图。');
 });
}
function productionNotes(){
 const c=song,s=styles[c.id];
 return [($('projectName').value||'未命名配乐')+' · '+s.name,$('scene').value.trim(),
  c.d+' 秒　'+c.bpm+' BPM　'+(c.engine==='sample'?'实录采样':'经典合成')+(hitGap(c)?'　重击 '+c.hit+' 秒':''),
  s.rules.join('\n'),c.summary,
  c.cues.map((q,i)=>q.at+'–'+segmentEnd(c,i)+' 秒　'+q.label+(q.mood&&moodNames[q.mood]?'　'+moodNames[q.mood]:'')+'　'+percent(q.level)+(q.dialogue?'　对白避让':'')).join('\n'),
  c.duck?'对白避让 '+c.from+' 至 '+c.to+' 秒':'',
  channelList(c).map(i=>baseName(c,i)+'　'+timbreNames[c.mix[i].voice]+'　'+(audible(c,i)?dbLabel(c.mix[i].volume)+' dB':'静音')+'　声像 '+c.mix[i].pan).join('\n'),
  '混响 '+c.space+'%　总音量 '+dbLabel(c.master)+' dB　淡入 '+c.fadeIn+' 秒　淡出 '+c.fadeOut+' 秒'
 ].filter(Boolean).join('\n\n');
}
function initAI(){
 $('guide').onclick=()=>{
  const s=styles[song.id];$('guideStyle').textContent=s.name+' · '+s.author;$('guideMsg').textContent='';
  $('rules').replaceChildren(...s.rules.map(r=>node('li','',r)));openDialog('guideDialog');
 };
 $('copy').onclick=async()=>{$('guideMsg').textContent=await copyText(productionNotes(),null,++copyAttempt)?'制作单已复制。':'无法访问剪贴板，可保存 TXT。'};
 $('txt').onclick=()=>saveText(productionNotes(),saveAsName('-制作单.txt'));
 $('scriptOpen').onclick=$('readTask').onclick=openTask;
 $('selectTask').onclick=()=>{selectField($('taskText'));$('dialogCopyStatus').textContent='已全选，按 Ctrl+C 复制。'};
 $('saveTask').onclick=()=>saveText($('taskText').value,saveAsName('-AI配乐任务.txt'));
 $('dialogCopy').onclick=$('copyTask').onclick=copyTask;
 $('saveFrames').onclick=$('dialogFrames').onclick=saveFrames;
 $('aiExpand').onclick=()=>{$('expandedJSON').value=$('planJSON').value;$('jsonError').textContent='';openDialog('jsonDialog')};
 $('jsonDialog').onclose=()=>{if($('expandedJSON').value!==$('planJSON').value){$('planJSON').value=$('expandedJSON').value;record()}};
 $('jsonFileOpen').onclick=()=>$('jsonFile').click();
 $('jsonFile').onchange=async e=>{
  const f=e.target.files[0];e.target.value='';if(!f)return;
  try{$('expandedJSON').value=await readSmallFile(f);$('jsonError').textContent=''}catch(err){$('jsonError').textContent=err.message}
 };
 $('expandedApply').onclick=()=>loadPlanText($('expandedJSON').value);
 $('applyPlan').onclick=()=>loadPlanText($('planJSON').value);
 $('exitPlan').onclick=()=>{
  if(!song.melody)return;
  stopPlayback();position=0;song=manualSong||newSong(song.id,song.d);manualSong=null;
  if(hasFilm()&&roundTime(clipStart+song.d)>filmLength)rescale(song,roundTime(filmLength-clipStart));
  refresh();showFilm();alignFilm(0,true);record();resetTaskCopy();pane('music');message('已恢复载入 AI 方案前的手动编曲。');
 };
 $('ollamaOpen').onclick=()=>openDialog('ollamaDialog');
 $('ollamaDialog').onclose=$('taskDialog').onclose=cancelJob;
 $('cancelAI').onclick=cancelJob;
 for(const id of ['scriptText','wish','aiStyle'])$(id).addEventListener('input',resetTaskCopy);
 for(const id of ['scriptText','wish','modelName','aiStyle','planJSON','duration'])$(id).addEventListener('input',cancelJob);
}



function guideCues(){
 const list=structuredClone(song.cues);
 for(const el of $('cutList').querySelectorAll('input:checked')){
  const at=Number(el.value);if(list.some(q=>Math.abs(q.at-at)<.001)||at>=song.d||at<=0)continue;
  const i=list.findLastIndex(q=>q.at<at);
  list.splice(i+1,0,{...list[i],at,label:'镜头 '+(list.length+1)});
 }
 if(list.length>1&&list[0].label==='全曲')list[0].label='镜头 1';
 return list;
}
function spotSettings(){
 const id=n('spotStyle'),cues=guideCues(),d=song.d;
 const bpm=$('spotSpeed').value==='keep'?song.bpm:spotTempo(cues,d,id);
 const hit=id===0||id===4?($('spotHit').value===''?recommendedHit(cues,id,d):n('spotHit')):null;
 return {id,cues,d,bpm,hit,density:n('spotDensity'),variant:id===song.id?song.variant:0};
}
function updateSpot(){
 const select=$('spotHit'),old=select.value,points=guideCues();
 select.replaceChildren(new Option('自动选择',''));
 for(const [i,q] of points.entries())if(i)select.add(new Option(q.at+' s · '+q.label,q.at));
 if([...select.options].some(o=>o.value===old))select.value=old;
 const {id,bpm,hit}=spotSettings();
 $('spotHitField').hidden=hit===null;
 $('writeSpot').disabled=points.length>MAX_CUES||!!scanController;
 $('spotInfo').textContent=points.length>MAX_CUES?'最多 '+MAX_CUES+' 段，请取消部分切点。':styles[id].name+' · '+points.length+' 个分段 · '+bpm+' BPM'+(hit===null?'':' · 重击 '+hit+' 秒');
}
function openSpot(compose){
 const has=hasFilm();$('scanTitle').textContent=compose?'按镜头编曲':'检测切镜';
 $('spotOptions').hidden=!compose;$('applyCuts').hidden=compose;$('cutList').replaceChildren();
 $('scanStart').hidden=!has;$('scanStart').textContent=compose?'重新检测切镜':'开始检测';
 $('applyCuts').disabled=true;
 $('scanInfo').textContent=compose?'当前有 '+song.cues.length+' 段。将沿用已标记的分段。':'将在本机逐帧比较画面，提取可能的硬切时间。';
 $('spotStyle').value=song.id;$('spotHit').value='';openDialog('scanDialog');
 if(compose){updateSpot();if(has&&song.cues.length===1)runScan()}
}
function initSpot(){
 styles.forEach((s,i)=>$('spotStyle').add(new Option(s.name,i)));
 $('spotScore').onclick=$('spotFromCues').onclick=()=>openSpot(true);
 for(const id of ['cutList','spotStyle','spotHit','spotDensity','spotSpeed'])$(id).onchange=updateSpot;
 $('writeSpot').onclick=()=>{
  try{
   const p=shotPlan(spotSettings());
   if(p.cues.every(q=>q.level===0))throw Error('现有分段均为静音，请先调高至少一段的强度。');
   mountPlan(normalizePlan(p,p.duration),true);$('scanDialog').close();pane('segments');startPlayback();
  }catch(e){toast(e.message)}
 };
}



function midiFile(c,notes){
 const ppq=960,us=Math.round(60000000/c.bpm),tick=t=>Math.round(t*ppq*1000000/us),last=tick(c.d);
 const programs=[[0,38,48,60,0,89],[0,0,73,48],[0,42,122],[0,38,38,0],[40,38,0,60],[42,41,40],[0,42,46,60,45,40,0]];
 const instrument={piano:0,soft:0,harp:46,flute:73,violin:40,viola:41,cello:42,bow:45,brass:60};
 const tracks=channelList(c);
 const bytes=[77,84,104,100,0,0,0,6,0,1,0,tracks.length+1,ppq>>8,ppq&255];
 function vlq(n){const b=[n&127];while((n=Math.floor(n/128))>0)b.unshift((n&127)|128);return b}
 function track(messages){
  const data=[];let time=0;
  messages.sort((a,b)=>a[0]-b[0]).forEach(([at,...msg])=>{data.push(...vlq(at-time),...msg);time=at});
  data.push(...vlq(Math.max(0,last-time)),255,47,0);const len=data.length;
  bytes.push(77,84,114,107,(len>>>24)&255,(len>>>16)&255,(len>>>8)&255,len&255);
  for(const b of data)bytes.push(b);
 }
 function label(at,kind,text){const data=new TextEncoder().encode(text);return [tick(at),255,kind,...vlq(data.length),...data]}
 const header=[[0,255,81,3,(us>>16)&255,(us>>8)&255,us&255],[0,255,88,4,4,2,24,8]];
 for(const q of c.cues)header.push(label(q.at,6,q.label+(q.dialogue?' [对白]':'')));
 if(hitGap(c))header.push(label(c.hit,6,'重击'));
 track(header);
 const automation=volumeChanges(c);
 const tail=Math.min(c.d*.5,Math.max(.045,c.fadeOut));
 for(const [a,b] of [[0,c.fadeIn],[c.d-tail,c.d]])if(b>a)for(let j=0;j<=25;j++)automation.push({at:a+(b-a)*j/25});
 automation.sort((a,b)=>a.at-b.at);
 for(const tr of tracks){
  const m=c.mix[tr],drum=m.voice==='auto'&&(c.id===0&&tr===4||c.id===3&&tr===3||c.id===4&&tr===2);
  const ch=drum?9:tr,messages=[label(0,3,baseName(c,tr))];
  if(!drum)messages.push([0,192+ch,instrument[m.voice]??programs[c.id][tr]??[0,0,0,0,40,40,0][c.id]]);
  messages.push([0,176+ch,7,audible(c,tr)?clamp(Math.round(96*dbGain(m.volume+c.master)),1,127):0],[0,176+ch,10,Math.round(63.5*(1+m.pan/100))],[0,176+ch,91,Math.round(c.space*1.27)]);
  for(const {at} of automation){
   const gain=expression(c,at)*Math.min(1,c.fadeIn?at/c.fadeIn:1,(c.d-at)/tail);
   messages.push([tick(at),176+ch,11,clamp(Math.round(127*gain),0,127)]);
  }
  function note(t,len,p,v){
   const on=Math.min(tick(t),last-1),off=clamp(tick(t+len),on+1,last);
   messages.push([on,144+ch,p,clamp(Math.round(140*Math.sqrt(v)),1,127)],[off,128+ch,p,0]);
  }
  for(const e of notes.filter(e=>e.tr===tr)){
   if(e.voice==='rise'){
    const step=60/c.bpm/2;
    for(let i=0;i*step<e.len;i++)note(e.t+i*step,Math.min(step,e.len-i*step),e.pitch+(i%12),e.v);
   }else note(e.t,e.len,drum?(e.voice==='noise'?42:e.pitch>60?76:36):e.pitch,e.v);
  }
  track(messages);
 }
 return new Blob([Uint8Array.from(bytes)],{type:'audio/midi'});
}
let exporting=false,movieToken=0;
function exportStatus(s){$('exportStatus').textContent=s}
function exportDialog(){
 if(exporting){openDialog('exportDialog');return}
 const solo=channelList(song).filter(i=>song.mix[i].solo);
 $('exportInfo').textContent=styles[song.id].name+' · '+song.d+' 秒 · '+song.bpm+' BPM · 导出完整片段'+(solo.length?'，仅含独听声部':'，沿用当前静音设置')+'。';
 const canMovie=!!(desktopFiles&&window.scoreMovieReady&&hasFilm()&&filmPath);
 $('movie').disabled=!canMovie;
 $('movieInfo').textContent=!desktopFiles?'使用桌面版可导出本地视频。':!window.scoreMovieReady?'未找到本机 FFmpeg，可先导出 WAV。':!canMovie?'请先选择本地视频文件。':(originalGain()?'保留视频原声 '+Math.round(originalGain()*100)+'%':'不含原声')+' · 从原片 '+clipStart+' 秒开始，另存为新视频';
 $('savePlan').querySelector('small').textContent=song.melody?'保存编辑后的分段和 AI 原创旋律':'提取主奏与分段供 AI 修改，完整混音请用「保存项目」';
 exportStatus('');openDialog('exportDialog');
}
function movieRequest(id,op,data){return desktopFiles.inspect({id,op,...data})}
async function sendMovie(bytes,c){
 exportStatus('请选择保存位置，正在本机合成画面与配乐…');
 const out=await desktopFiles.movie({bytes,source:filmPath,start:clipStart,duration:c.d,original:originalGain(),name:saveAsName('-配乐.mp4')});
 exportStatus(out.cancelled?'已取消导出。':'已导出视频　'+out.path+(out.silent?'　原片没有音轨，已仅加入配乐。':''));
}
async function doExport(format){
 if(exporting||loadingFilm||savingFile)return;
 const c=structuredClone(song),notes=events;
 if(format==='plan'){
  try{exportJson(planObject(c),saveAsName('-配乐方案.json'));exportStatus(savingFile?'请选择 JSON 保存位置。':'已生成 JSON 方案。')}catch(e){exportStatus(e.message)}
  return;
 }
 if(format==='midi'){saveBlob(midiFile(c,notes),saveAsName('.mid'));exportStatus(savingFile?'请选择 MIDI 保存位置。':'已生成多轨 MIDI。请在编曲软件中选择回放音源。');return}
 if(!notes.some(e=>audible(c,e.tr))||c.cues.every(q=>q.level===0)){exportStatus('当前配乐全部静音，请先检查分轨和分段强度。');return}
 stopPlayback();exporting=true;
 const buttons=[...$('exportDialog').querySelectorAll('button')],old=buttons.map(b=>b.disabled);buttons.forEach(b=>b.disabled=true);
 exportStatus('正在本机渲染 '+c.d+' 秒配乐…');
 try{
  const audio=await renderStereo(c,notes,p=>exportStatus('正在渲染 '+c.d+' 秒配乐… '+p+'%'));
  const bytes=encodeWave(audio);
  if(format==='wav'){
   exportStatus('请选择 WAV 保存位置。');
   await saveBlob(new Blob([bytes],{type:'audio/wav'}),saveAsName('.wav'));
   if(!window.scoreSaveReady)exportStatus('已生成 '+c.d+' 秒立体声 WAV · '+(bytes.length/1048576).toFixed(2)+' MB。');
  }else await sendMovie(bytes,c);
 }catch(e){exportStatus('导出失败　'+e.message)}
 finally{exporting=false;buttons.forEach((b,i)=>b.disabled=old[i])}
}
function initExport(){
 $('exportOpen').onclick=exportDialog;
 $('exportDialog').oncancel=e=>{if(exporting)e.preventDefault()};
 for(const [id,format] of [['wav','wav'],['midi','midi'],['savePlan','plan'],['movie','movie']])$(id).onclick=()=>doExport(format);
}




function openLaunchVideo(){
 const v=new URLSearchParams(location.hash.slice(1)).get('film');
 if(!v)return;
 $('filmPath').value=v;loadVideoPath();
 try{history.replaceState(null,'',location.pathname+location.search)}catch{}
}
function keys(e){
 if(e.isComposing||e.altKey||e.defaultPrevented||exporting)return;
 const t=e.target,k=e.key.toLowerCase(),mod=e.ctrlKey||e.metaKey;
 const match=sel=>Boolean(t&&typeof t.matches==='function'&&t.matches(sel));
 const typing=match('textarea,select,input:not([type=checkbox]):not([type=range]),[contenteditable=true]');
 if(mod&&k==='s'&&!document.querySelector('dialog[open]')){e.preventDefault();saveProject();return}
 if(typing)return;
 const modal=document.querySelector('dialog[open]');
 if(mod){
  if(!modal&&(k==='z'||k==='y')){e.preventDefault();travel(k==='y'||e.shiftKey?1:-1)}
  return;
 }
 if(!modal&&k==='escape'&&monitor.classList.contains('zoomed')){e.preventDefault();zoomPreview(false);return}
 if(modal&&!['notesDialog','cueDialog','mixDialog'].includes(modal.id))return;
 if(e.code==='Space'&&!match('input[type=checkbox]')){e.preventDefault();if(!e.repeat)togglePlay();return}
 if(match('input[type=range]')&&['arrowleft','arrowright','home','end'].includes(k))return;
 if(k==='arrowleft'||k==='arrowright'){e.preventDefault();seekPreview(currentTime()+(k==='arrowleft'?-1:1)*(e.shiftKey?.1:1));return}
 if(k==='home'){e.preventDefault();$('rewind').click();return}
 if(e.repeat)return;
 const action={'[':'setA',']':'setB',l:'loop',f:'expand'}[k];
 if(action){e.preventDefault();$(action).click()}
}
initUI();initPreview();initEditors();initAI();initProject();initExport();initSpot();
showFilm();refresh();message('点时间轴定位 · 空格试听 · M 静音 · S 独听');
window.addEventListener('keydown',keys);window.addEventListener('hashchange',openLaunchVideo);openLaunchVideo();



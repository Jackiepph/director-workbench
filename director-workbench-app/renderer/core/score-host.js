/*
 * 导演工作台 · Director Workbench (DWB)
 * Copyright (c) 2026 二次元bug
 * Repository: https://github.com/Jackiepph/director-workbench
 * License: PolyForm-Noncommercial-1.0.0 (Non-Commercial Open Source)
 */
/* Voice and project state live in score-engine.js. This bridge owns only the active timeline binding. */
(() => {
 'use strict';
 const api=window.scoreNative, baseDraft=draftKey, timelineDraft=baseDraft+'.workbench';
 let recoverable=null;
 let link=null,info=null,placing=false,range='all',busy=false,opening=0,adopting=false,workspaceAccess=null;
 const pick=()=>$('dwVersions').value;
 const inputTimes=()=>[+$('dwIn').value,+$('dwOut').value];
 const tell=(text,error=false)=>{ $('dwState').textContent=text; $('dwState').dataset.error=String(error); };
 const note=text=>{ $('dwWarn').textContent=text || ''; };
 const progress=text=>{ $('dwProgress').textContent=text || ''; };
 const working=()=>busy || loadingFilm || restoring || exporting || savingFile || job || scanController;
 const offset=()=>link?.preview?.path&&link?.fixed!==false?roundTime(clipStart-link.preview.start):0;
 const placement=()=>roundTime(link.start+offset());
 const bounds=()=>link&&(link.projectOnly&&!link.fixed||offset()>=0&&roundTime(placement()+song.d)<=link.end);
 const title=(a,b)=>timeText(a)+' – '+timeText(b);
 function update(){
  if(busy) return;
  $('dwRead').disabled=false;
  const nine=!!(place.stage||link?.projectOnly||shared);
  const accessReason=(link?.projectOnly&&link.reason)||(place.stage&&workspaceAccess&&!workspaceAccess.writable?workspaceAccess.reason:'');
  $('dwNine').disabled=!!accessReason;
  $('dwApply').disabled=!!accessReason||!!link?.changed;
  $('dwApply').hidden=false;
  const applyText=nine?'采用并写回':!link?'放入音乐轨':link.written?'更新音乐轨':'写回音乐轨';
  const applyLabel=$('dwApply').querySelector('.sb-label');
  if(applyLabel)applyLabel.textContent=applyText;else $('dwApply').textContent=applyText;
  $('dwApply').title=applyText;$('dwApply').setAttribute('aria-label',applyText);
  $('dwName').textContent=link?link.title.replace(/ · 09 配乐(?= |$)/,' · '+scoreText('09 配乐'))+'　'+title(placement(),roundTime(placement()+song.d)):'独立创作';
  if(!link&&place.stage){tell(accessReason||'点「保存至 09」将独立配乐加入当前项目。',!!accessReason);return}
  if(!link){tell('可从 05 故事板、06 镜头卡或 07 成片读取时间轴');return;}
  if(!bounds()){tell('这段配乐已超出原范围，请调整片段或重新读取时间轴。',true);return;}
  if(link.projectOnly){tell(accessReason||(link.changed?'剪辑已变，请重新选取时间轴。':link.fixed?link.shots.length+' 个镜头 · '+link.lines.length+' 处对白':'编辑后点「保存至 09」保留新版本。'),!!accessReason||link.changed);return}
  const ref=link.preview;
  const status=ref?.missing?(ref.path?' · '+ref.missing+' 个镜头缺素材，用空画面保留时长':' · 未找到本地画面，按文字和镜头时长编曲'):
    ref?.proxy?' · 临时预览保留至关窗':'';
  const basic=link.shots.length+' 个镜头 · '+link.lines.length+' 处对白';
  tell(basic+status+(link.reason?' · '+link.reason:link.written?' · 更新将保留旧文件':''),!!link.reason || !!ref?.missing);
 }
 function unlink(filmOnly=false){
  if(adopting)return;
  if(filmOnly&&link?.projectOnly&&!link.fixed)return;
  if(currentBinding())api.surface({kind:'free'}).catch(()=>{});
  shared=null;scriptOrigin=null;workspaceAccess=null;
  if(!link)return;
  writeDraft();
  link=null; draftKey=baseDraft;
  update();
 }
 function draftSaved(){
  rememberFilm(currentBinding());syncDraft();
  if(draftKey!==timelineDraft || !link || link.projectOnly || !bounds())return;
  const record={stamp:link.stamp,at:placement(),dur:song.d};
  localStorage.setItem(timelineDraft+'.origin',JSON.stringify(record));
 }
 function loadDraft(stamp){
  try{
   const record=JSON.parse(localStorage.getItem(timelineDraft+'.origin'));
   if(record?.stamp!==stamp)return null;
   const p=checkedProject(JSON.parse(localStorage.getItem(timelineDraft)));
   if(record.dur!==p.song.d || !Number.isFinite(record.at))return null;
   return {...record,p};
  }catch{return null;}
 }
 function hints(){
  if(!link?.preview || !bounds()||link.projectOnly&&!link.fixed) return [];
  const notes=['工作台来源 '+link.title+'，配乐对应时间轴 '+placement()+' 至 '+roundTime(placement()+song.d)+' 秒。以下分镜均为相对秒数。'];
  if(link.preview.proxy) {
   notes.push('参考视频是本机临时合成的时间轴画面，请在声场关闭前读取。原始素材对应如下。');
   for(const shot of link.shots) {
    const a=Math.max(shot.at,offset()),b=Math.min(shot.end,offset()+song.d);
    if(b<=a)continue;
    const src=shot.path?shot.path+'，素材入点 '+roundTime(shot.from+(a-shot.at)*shot.speed)+' 秒，速度 '+shot.speed+' 倍':'缺失画面，保留时长';
    notes.push(roundTime(a-offset())+'–'+roundTime(b-offset())+' 秒　'+shot.label+'　'+src);
   }
  }
  return [notes.join('\n')];
 }
 function setBusy(value){
  busy=value;
  $('dwAgent').disabled=$('dwNine').disabled=value;
  $('dwGo').disabled=$('dwRefresh').disabled=$('dwApply').disabled=$('dwRead').disabled=value;
  $('dwOptions').inert=value;
  $('dwClose').textContent=value?'取消读取':'关闭';
  if(!value) update();
 }
 function paint(){
  if(!info) return;
  const [a,b]=inputTimes(),d=roundTime(b-a);
  const count=info.clips.filter(s=>s.start<b && s.end>a).length;
  const valid=$('dwIn').value!=='' && $('dwOut').value!=='' && a>=0 && b<=info.total && d>=.1 && d<=360 && count>0 && (placing || count<=128);
  const id=pick(), edit=!!id;
  $('dwCount').textContent=valid?d+' 秒 · '+count+' 镜':'检查范围';
  const from=clamp(a/info.total,0,1);
  Object.assign($('dwSlice').style,{left:from*100+'%',width:clamp(d/info.total,0,1-from)*100+'%'});
  for(const btn of document.querySelectorAll('#dwRange [data-range]')){
   btn.setAttribute('aria-pressed',String(!edit && btn.dataset.range===range));
   btn.disabled=edit || (btn.dataset.range==='work' && !info.work);
   btn.title=btn.dataset.range==='work' && !info.work?'请在工作台设置入点或出点':'';
  }
  $('dwIn').disabled=edit;
  $('dwOut').disabled=edit || placing;
  $('dwSettings').hidden=edit || placing;
  $('dwGo').disabled=busy || !valid || (placing && !info.writable);
  $('dwGo').textContent=placing?'确认放入音乐轨':edit?'打开这段配乐':$('dwCompose').checked?'载入并编曲':'载入镜头';
  $('dwExplain').textContent=placing?'把当前 '+song.d+' 秒配乐放到指定起点。将添加独立的音乐块，保留轨道上的其他音频。':
    id==='draft'?'恢复本机最近的编曲与配乐意图，按原位置重建预览。写回时会新增音乐块。':
    edit?'读取已保存的编曲和混音，按音乐块当前位置重新匹配画面。更新时会保留之前的 WAV 和工程文件。':
    '载入镜头、对白和视频原声。缺失画面会保留时长，已有音乐不会混入参考视频。满意后点「写回音乐轨」保存到项目。';
  if(!placing && (link || historyIndex>0 || hasFilm())) $('dwExplain').textContent+='\n当前编曲将被替换，需要留存请先保存项目。';
  const overlap=!edit && info.items.some(i=>i.at<b && i.at+i.dur>a);
  note(!valid?(placing?'剩余时长不足，请调整放置起点，或先将配乐缩短到 '+info.total+' 秒以内。':
    count>128?'超过 128 个镜头，请缩短范围。':'请选择时间轴内 0.1 至 360 秒的片段。长片可分段配乐。'):
    info.reason || (overlap?'该范围已有声场配乐。新建会叠加播放，也可以选择已有配乐继续编辑。':''));
 }
 function chooseRange(type){
  if(!info)return;
  range=type;
  const cur=info.clips.find(x=>x.start<=info.t && x.end>info.t) || info.clips.at(-1);
  let a=0,b=info.total;
  if(type==='work' && info.work){a=info.work.start;b=info.work.end;}
  else if(type==='clip'){a=cur.start;b=cur.end;}
  else if(type==='custom'){
   a=placing?Math.min(info.t,Math.max(0,roundTime(info.total-song.d))):Math.min(info.t,Math.max(0,roundTime(info.total-360)));
   b=Math.min(info.total,roundTime(a+360));
  }
  const row=pick()==='draft'?recoverable:info.items.find(x=>x.id===pick());
  if(row){a=row.at;b=roundTime(a+row.dur);}
  $('dwIn').value=a;
  $('dwOut').value=placing?roundTime(a+song.d):b;
  paint();
 }
 function drawScale(){
  const {total,t,clips}=info;
  $('dwShots').replaceChildren();
  const step=Math.max(1,Math.ceil(clips.length/500));
  for(let i=0;i<clips.length;i+=step) {
   const item=clips[i],end=clips[i+step]?.start??total;
   const pct=100*(end-item.start)/total;
   const el=node('i','',pct>6?String(i+1).padStart(2,'0'):'');
   el.title=item.label;
   el.style.left=(100*item.start/total)+'%';el.style.width=pct+'%';
   $('dwShots').append(el);
  }
  $('dwMarker').style.left=(100*t/total)+'%';
  $('dwTimeTotal').textContent=timeText(total);
 }
 async function dialog(place=false,id=''){
  if(working()){toast('请先等待当前任务完成。');return;}
  if(document.querySelector('dialog[open]:not(#dwRange)')){toast('请先关闭当前面板，再读取时间轴。');return;}
  const seq=++opening;placing=place;
  info=null;note('');progress('正在获取工作台时间轴…');
  $('dwOptions').hidden=true;
  $('dwProject').textContent='';$('dwOverview').textContent='';
  $('dwDialogTitle').textContent=place?'放入音乐轨':id?'继续编辑配乐':'时间轴配乐';
  $('dwGo').hidden=true;
  openDialog('dwRange');
  try {
   const next=await api.info();
   if(seq!==opening || !$('dwRange').open) return;
   info=next;
   $('dwProject').textContent=info.title;
   $('dwOverview').textContent=info.total+' 秒 · '+info.clips.length+' 镜';
   $('dwIn').max=$('dwOut').max=info.total;
   $('dwVersions').replaceChildren(new Option('新建配乐',''));
   for(const x of info.items) $('dwVersions').add(new Option(timeText(x.at)+'　'+x.name+' · '+x.dur+' 秒'+(x.missing?'（音频缺失）':''),x.id));
   recoverable=loadDraft(info.stamp);
   if(recoverable)$('dwVersions').add(new Option('恢复本机草稿 · '+recoverable.p.fields.projectName+' · '+recoverable.dur+' 秒','draft'));
   if(id && !info.items.some(x=>x.id===id)) throw Error('这段配乐刚刚发生了变化，请重新读取。');
   $('dwVersions').value=id || '';
   $('dwStyle').value=String(song.id);
   $('dwExisting').hidden=place || (!info.items.length && !recoverable);
   document.querySelector('#dwRange .dw-choices').hidden=place;
   $('dwOptions').hidden=false;
   $('dwGo').hidden=false;
   progress('');
   drawScale();
   chooseRange(place?'custom':info.work?'work':info.total>360 || info.clips.length>128?'clip':'all');
   $('dwGo').focus({preventScroll:true});
  } catch(e) {
   if(seq===opening){progress('');note(e.message);$('dwRefresh').focus();}
  }
 }
 const {buildCues}=DWMusic;
 function makeScore(data) {
  if(data.projectOnly&&!data.edit)return {c:newSong(0,data.duration),manual:null};
  if(data.edit) return {c:checkedSong(data.edit.song),manual:data.edit.manualSong?checkedSong(data.edit.manualSong):null};
  const id=n('dwStyle'),d=data.duration,c=newSong(id,d);
  c.cues=buildCues(data);
  c.engine=song.engine;
  if(!$('dwCompose').checked) return {c,manual:null};
  const manual=structuredClone(c);
  const bpm=spotTempo(c.cues,d,id);
  const shots=c.cues.filter(q=>data.shots.some(s=>s.at===q.at));
  const hit=(id===0||id===4)?recommendedHit(shots,id,d):null;
  const p=normalizePlan(shotPlan({id,cues:c.cues,d,bpm,hit,density:1,variant:0}),d);
  const summary=p.summary.replace(p.cues.length+' 个镜头',data.shots.length+' 个镜头');
  Object.assign(c,{bpm,hit:p.hit??c.hit,summary,cues:p.cues,melody:p.melody,fromShots:true});
  c.mix=defaultMix(c);checkedSong(c);
  return {c,manual};
 }
 function script(data) {
  const shots=data.shots.map(s=>s.at+'–'+s.end+' 秒　'+s.label+(s.desc?'　'+s.desc:'')+(s.speed!==1?'　'+s.speed+' 倍速':'')+(s.path?'':'　[画面待补]'));
  const lines=data.lines.map(s=>s.at+'–'+s.end+' 秒　'+s.text);
  return shots.join('\n')+(lines.length?'\n\n对白（片段时间）\n'+lines.join('\n'):'');
 }


 // User-picked media lives only in this local session. A task never inherits
 // another project's video when switching versions, tasks or accounts.
 const localFilms=new Map();
 function rememberFilm(b){
  if(!b||link?.token||link?.fixed)return;
  if(!hasFilm()||!filmPath){localFilms.delete(b.id);return}
  localFilms.set(b.id,{project:b.project,path:filmPath,start:clipStart,
    sync:$('syncFilm').checked,sound:$('originalSound').checked,level:n('originalLevel')});
  if(localFilms.size>48)localFilms.delete(localFilms.keys().next().value)
 }
 async function attach(data,opts) {
  const saved=!data.projectOnly&&pick()==='draft'?recoverable?.p:null;
  const {c,manual}=saved?structuredClone({c:saved.song,manual:saved.manualSong}):makeScore(data);
  writeDraft();
  const previous=checkedProject(structuredClone(snapshot()));
  const b=currentBinding(),same=!!(data.projectOnly&&b?.project===data.project&&b.id===data.id);
  const cursor=same?Math.min(currentTime(),c.d):0,resume=same&&(playing||starting);
  rememberFilm(b);
  const local=data.projectOnly&&!data.fixed&&localFilms.get(data.id);
  const picked=local&&local.project===data.project?local:null;
  if(picked)data.preview={path:picked.path,start:picked.start,missing:0};
  const reuse=same&&hasFilm()&&data.preview.path===filmPath&&data.preview.start===clipStart&&clipStart+c.d<=filmLength+.002;
  const keepPrevious=!!(link || historyIndex>0 || hasFilm());
  stopPlayback();adopting=true;
  try {
   progress('载入参考画面…');
   if(!reuse&&data.preview.path) {
    const load=()=>setFilm(null,localVideo(data.preview.path),{start:data.preview.start,d:data.duration,restoring:true});
    let ok=await load();
    if(!ok && !data.preview.proxy && !data.projectOnly){
     progress('转换本机视频格式…');
     data=await api.prepare({...opts,forceProxy:true});
     ok=await load();
    }
    if(!ok&&data.projectOnly){detachFilm();data.preview={path:'',start:0,missing:1}}
   else if(!ok) throw Error('无法播放参考画面，请检查工作台中的素材。');
   } else if(!reuse)detachFilm();
   if(b&&data.projectOnly&&b.project!==data.project){lastDraft=null;$('resume').hidden=true}
   else if(keepPrevious&&!same){lastDraft=previous;$('resume').hidden=false;}
   $('recovery').hidden=true;
   $('projectName').value=(data.edit?.name || data.name || data.title+' · '+styles[c.id].name).slice(0,90);
   $('scriptText').value=data.projectOnly?data.script:script(data);
   $('wish').value=data.projectOnly?data.wish:'根据镜头变化编曲，保留标注的对白时间。';
   $('scene').value=data.title+'　'+title(data.start,data.end);
   $('planJSON').value=data.paste||'';$('aiStyle').value=data.style||'';$('aiMsg').textContent='';
   if(!same){
    $('syncFilm').checked=picked?.sync??true;$('originalSound').checked=picked?.sound??!!data.preview.path;
    $('originalLevel').value=picked?.level??65;previewGain()
   }
   if(saved)restoreValues(structuredClone(saved));
   position=cursor;song=c;manualSong=manual;
   if(!data.projectOnly&&b)await api.surface({kind:'free'});
   shared=null;scriptOrigin=data.fromScript?data.project:null;
   link={...data,written:!!data.edit,stamp:opts.stamp};
   workspaceAccess=data.projectOnly?{locked:/锁定/.test(data.reason||''),writable:!data.reason,reason:data.reason||''}:null;
   draftKey=data.projectOnly?baseDraft+'.nine':timelineDraft;
   resetTaskCopy();showFilm();refresh();alignFilm(cursor,true);
   $('studioFrames').checked=false;window.DW_SCORE_API?.sync();
   baseline();if(!same)pane(data.projectOnly&&!data.fixed?'music':'segments');
   if(resume&&cursor<c.d)startPlayback();
   message('已对齐 '+data.shots.length+' 个镜头。空格试听，编辑分段可调整对白避让。');
   $('dwRange').close();
  } finally {adopting=false;}
 }
 async function apply(target) {
  const c=structuredClone(checkedSong(song)),notes=events;
  if(!notes.some(e=>audible(c,e.tr)) || c.cues.every(q=>q.level===0)) throw Error('当前配乐已全部静音，请先调整分轨或分段强度。');
  const data={token:target.token,name:$('projectName').value.trim()||styles[c.id].name,song:c,
    manualSong:manualSong?structuredClone(manualSong):null,offset:target===link?offset():0};
  stopPlayback();
  const status=msg=>{ if($('dwRange').open)progress(msg); else tell(msg); };
  status('正在渲染 48 kHz 立体声配乐…');
  const buffer=await renderStereo(c,notes,p=>status('正在渲染配乐　'+p+'%'));
  const wave=encodeWave(buffer);
  status('正在检查时间轴并保存配乐…');
  const result=await api.apply({...data,wave});
  if(draftKey===timelineDraft){
   writeDraft();
   try{localStorage.removeItem(timelineDraft+'.origin');}catch{}
  }
  if(target!==link)shared=null;
  link=target;link.written=true;link.reason='';link.id=result.id;
  if($('dwRange').open) $('dwRange').close();
  return result;
 }
 async function perform(fn,fromDialog=false) {
  if(working()) return;
  let failure,result;
  setBusy(true); note('');
  try {
   if(!fromDialog || placing) {
    $('dwClose').disabled=true;
    document.querySelector('header').inert=true;
    document.querySelector('.wrap').inert=true;
   }
   result=await fn();
  }
  catch(e) {failure=e?.message || String(e);}
  finally {
   document.querySelector('header').inert=false;
   document.querySelector('.wrap').inert=false;
   $('dwClose').disabled=false;
   setBusy(false);progress('');
   if(info && $('dwRange').open) paint();
  }
  if(failure) {
   if($('dwRange').open) note(failure);
   else {tell(failure,true);toast(failure);}
  } else if(result?.file) {
   const msg=result.attached?'已写入音乐轨 · '+timeText(result.at)+' · 点击左侧「导演工作台」查看':'已保存到项目，返回该时间轴后可查看。';
   tell(msg);message(msg);toast(msg);
  }
 }
 function begin(){
  if(!info || $('dwGo').disabled) return;
  const [start,end]=inputTimes();
  const opts={scope:info.scope,stamp:info.stamp,start:roundTime(start),end:roundTime(end),id:pick()==='draft'?'':pick(),place:placing};
  perform(async()=>{
   progress(placing?'正在核对位置…':'正在读取时间轴…');
   const data=await api.prepare(opts);
   if(placing)return apply(data);
   await attach(data,opts);
  },true);
 }
 function closeRange(){
  if(busy) {
   if(!$('dwClose').disabled){progress('正在取消…');api.cancel({id:'preview'}).catch(()=>{});}
   return;
  }
  opening++;$('dwRange').close();
 }
 let sourceScriptTitle='';
 async function projectScript(){
  if(working())return;
  const fromTask=$('taskDialog').open;
  try{
   const result=await api.script({token:link?.token,project:link?.project||shared?.project});
   readingKey=result.key||null;
   sourceScriptTitle=result.title;
   $('dwScriptTitle').textContent=sourceScriptTitle;
   $('dwScriptPreview').value=result.text;
   $('dwScriptPreview').setSelectionRange(0,0);
   $('dwScriptPreview').scrollTop=0;
   const append=!!$('scriptText').value.trim();
   $('dwReplace').hidden=!append;
   $('dwAppend').textContent=append?'追加到分镜':'使用这段剧本';
   countScript();
   openDialog('dwScriptPanel');
  }catch(e){
   if(fromTask)$('dialogCopyStatus').textContent=e.message;
   else $('aiMsg').textContent=e.message;
   toast(e.message);
  }
 }
 function countScript(){
  const el=$('dwScriptPreview'),n=el.selectionEnd-el.selectionStart;
  $('dwLength').textContent=(n?'已选 '+n:'全部 '+el.value.length)+' 字';
 }
 function useScript(append){
  const el=$('dwScriptPreview'),field=$('scriptText');
  const selected=el.value.slice(el.selectionStart,el.selectionEnd);
  const text=(selected || el.value).trim();
  if(!text){toast('请选择要配乐的剧本片段。');return;}
  scriptOrigin=readingKey;
  field.value=append && field.value.trim()?field.value.trimEnd()+'\n\n' +sourceScriptTitle+'\n'+text:text;
  $('dwScriptPanel').close();$('aiMsg').textContent='';
  field.dispatchEvent(new Event('input',{bubbles:true}));
  openTask();field.scrollTop=field.scrollHeight;
  $('dialogCopyStatus').textContent='已取用 '+text.length+' 字，只修改本次配乐任务。';
 }
 $('dwGetScript').onclick=$('dwFromScript').onclick=projectScript;
 $('dwScriptPreview').onselect=$('dwScriptPreview').oninput=countScript;
 $('dwScriptClose').onclick=()=>$('dwScriptPanel').close();
 $('dwReplace').onclick=()=>useScript(false);
 $('dwAppend').onclick=()=>useScript(true);

 let shared=null,sharing=null,scriptOrigin=null,readingKey=null;
 let initialState=null;
 let place={mode:'park',stage:false};
 const currentBinding=()=>shared||(link?.projectOnly?link:null);
 function editState(){
   const b=currentBinding();
   return {pristine:historyIndex===0&&historyItems.length===1&&historyItems[0]===initialState,id:b?.id||'',base:b?.base||'',song:checkedSong(structuredClone(song)),manualSong:manualSong&&structuredClone(manualSong),
     name:$('projectName').value.trim()||styles[song.id].name,script:$('scriptText').value,wish:$('wish').value,
     paste:$('planJSON').value,style:$('aiStyle').value,fromScript:!!scriptOrigin}
 }
 function syncDraft(){
   const b=currentBinding();
   if(!b||!place.stage||adopting||loadingFilm||restoring||link?.reason)return;
   api.surface({kind:'live',id:b.id,base:b.base,edit:editState()}).catch(()=>{})
 }
 api.onPlace(data=>{
   const old=place;
   place=data;
   DWScoreToolbar.place(data);
   if(old.stage&&old.token!==data.token&&job)cancelJob();
   if(data.stage&&old.token!==data.token)window.DW_SCORE_API?.refreshModel();
   if(place.mode==='park'&&job)cancelJob();
   const docked=place.mode==='dock';
   document.documentElement.toggleAttribute('data-score-docked',docked);
   $('dwBack').hidden=docked;
   $('dwDock').hidden=docked;
   $('dwDock').querySelector('.sb-label').textContent=data.stage?'收回到 09':'进入 09 配乐';
   update();
   requestAnimationFrame(()=>window.dispatchEvent(new Event('resize')))
 });
 $('dwDock').onclick=()=>api.surface({kind:'dock'}).catch(e=>toast(e.message));
 function payload(w,agent=false,commit=false,origin=''){
   const binding=currentBinding();
   if(!w.writable)throw Error(w.reason||'09 配乐为只读，可试听已有版本。');
   if(binding&&binding.project!==w.key||scriptOrigin&&scriptOrigin!==w.key)
     throw Error('当前工作台已切换项目，请先回到该配乐对应的项目。');
   if(link?.projectOnly&&link.fixed&&(link.duration!==song.d||offset()!==0))
     throw Error('配乐长度和选区不一致，请重新对齐。');
   return {kind:'share',agent,commit,origin,project:w.key,...editState(),
     token:binding?undefined:link?.token,offset:link?offset():0}
 }
 async function share(agent,commit=false){
  if(working())return toast('请先等待当前任务完成。');
  try{
   const w=await api.workspace({kind:'stamp'}),params=payload(w,agent,commit);
   if(currentBinding()||params.token)return sendRevision(params);
   sharing=params;
   $('dwSendProject').textContent=w.title+' · '+params.name+' · '+params.song.d+' s';
   openDialog('dwSend')
  }catch(e){tell(e.message,true);toast(e.message)}
 }
 async function storeRevision(params){
   const r=await api.workspace(params);
   shared={id:r.id,base:r.base,project:params.project,duration:params.song.d};
   rememberFilm(shared);
   if(link?.projectOnly){
     link.id=r.id;link.base=r.base;link.name=params.name;
     link.title=link.title.replace(/ · 09 .+$/,'')+' · 09 配乐 '+r.version;
   }
   message('已保存至 09 配乐。');toast('已保存至 09 配乐。');
   return r;
 }
 function sendRevision(params){
  return perform(async()=>{
    if(params.commit)stopPlayback();
    await storeRevision(params)
  })
 }
 function generationKey(){
   const b=currentBinding();
   return [place.token,b?.project,b?.id,b?.base,link?.token,link?.stamp]
 }
 async function verifyGeneration(){
   const b=currentBinding();
   if(!b)return;
   if(link?.reason)throw Error(link.reason);
   if(link?.changed)throw Error('剪辑已变，请重新选取时间轴。');
   const w=await api.workspace({kind:'stamp'});
   if(!w.writable||w.key!==b.project)throw Error(w.reason||'工作台项目已切换。');
   if(link?.projectOnly&&link.fixed&&(link.duration!==song.d||offset()!==0))
      throw Error('配乐长度和选区不一致，请重新对齐。');
   return w
 }
 async function candidate(origin,prepared=null){
   if(!place.stage||!currentBinding()){
     if(prepared?.agentId)throw Error('配乐任务已变化，请重新选择。');
     return
   }
   if(link?.reason)throw Error(link.reason);
   const params=payload(prepared?.workspace||await api.workspace({kind:'stamp'}),false,false,origin);
   if(prepared){
     params.song=prepared.next;params.paste=prepared.json;
     if(prepared.wish)params.wish=prepared.wish;
     params.agentId=prepared.agentId;
     params.slotToken=place.token;
   }
   const value=await storeRevision(params);update();return value
 }
 $('dwSendOk').onclick=()=>{const p=sharing;$('dwSend').close();if(p)sendRevision(p)};
 $('dwSendCancel').onclick=()=>$('dwSend').close();
 $('dwSend').onclose=()=>{sharing=null};
 $('dwNine').onclick=()=>share(false);
 $('dwAgent').onclick=()=>share(true);
 api.onStop(()=>{if(playing||starting){stopPlayback();alignFilm(position,true)}});
 window.addEventListener('keydown',event=>{
   if(place.mode!=='dock'||event.isComposing||event.defaultPrevented||event.altKey||event.shiftKey||event.repeat||document.querySelector('dialog[open]'))return;
   const k=event.key.toLowerCase();
   if(!event.ctrlKey||!/^([0-9]|h|k)$/.test(k)||event.target?.matches?.('textarea,input,select,[contenteditable=true]'))return;
   event.preventDefault();api.surface({kind:'key',key:k}).catch(e=>toast(e.message))
 });
 api.onEditorRequest(async(action,data)=>{
   if(action==='toolbar'){
     if(place.mode!=='dock'||place.token!==data.token)return false;
     if(data.bar?.access){
       workspaceAccess=data.bar.access;
       if(link&&link.projectOnly)link.reason=workspaceAccess.writable?'':(workspaceAccess.reason||'09 配乐已锁定，请解锁后修改。');
       update();
     }
     return DWScoreToolbar.sync(data.bar);
   }
   if(action==='access'){
     const sameProject=(link?.project&&link.project===data.project)||(shared?.project&&shared.project===data.project)||(place.stage&&place.token&&data.token===place.token);
     if(!sameProject)return false;
     workspaceAccess={locked:!!data.locked,writable:!!data.writable,reason:data.reason||''};
     if(link&&link.projectOnly)link.reason=workspaceAccess.writable?'':(workspaceAccess.reason||'09 配乐已锁定，请解锁后修改。');
     update();
     DWScoreToolbar.access?.(data);
     return true;
   }
   if(action==='cancelScore'){window.DW_SCORE_API.cancel(data.agentId);return true}
   if(working()||document.querySelector('dialog[open]'))throw Error('请先完成当前操作并关闭配乐台面板。');
   if(action==='composeScore'){
     const b=currentBinding();
     if(!b||!place.stage||b.project!==data.project||b.id!==data.id||(b.base||'')!==data.base||data.token!==place.token)
       throw Error('配乐任务已变化，请重新选择。');
     return window.DW_SCORE_API.run({...data,agent:true});
   }
   if(action==='read')return editState();
   const w=await api.workspace({kind:'stamp'});
   if(data.project!==w.key)throw Error('当前工作台已切换项目，请先回到该配乐对应的项目。');
   setBusy(true);
   try{
     await attach(data,{stamp:data.stamp});initialState=historyItems[0];
     message(data.fixed&&!hasFilm()?'未载入参考画面，可单独试听配乐。请从原时间轴重新读取选区。':'编辑后点「保存至 09」保留新版本。');
     return true
   }finally{setBusy(false)}
 });
 window.DW_SCORE_HOST={hints,unlink,update,draftSaved,candidate,generationKey,verifyGeneration,
   parked:()=>place.mode==='park',previewLabel:()=>link?.preview?.proxy||link?.fixed?'画面预览':'',
   origin:()=>place.stage?{stage:'09'}:link?{stage:link.stage}:null,expected:()=>link?.projectOnly&&link.fixed?link.duration:undefined};
 for(const [i,s] of styles.entries())$('dwStyle').add(new Option(s.name,i));
 $('dwBack').onclick=()=>{stopPlayback();api.focusHome().catch(e=>toast(e.message));};
 $('dwRead').onclick=()=>place.stage?api.surface({kind:'source'}).catch(e=>toast(e.message)):dialog();
 $('dwApply').onclick=()=>{
  if(place.stage||link?.projectOnly||shared)return share(false,true);
  if(!link)return dialog(true);
  if(!bounds()){tell('超出关联范围，请先调整片段。',true);return;}
  perform(()=>apply(link));
 };
 $('dwRange').addEventListener('cancel',e=>{e.preventDefault();closeRange();});
 $('dwClose').onclick=closeRange;
 $('dwRefresh').onclick=()=>dialog(placing);
 $('dwGo').onclick=begin;
 $('dwVersions').onchange=()=>chooseRange(range);
 $('dwCompose').onchange=paint;
 for(const btn of document.querySelectorAll('#dwRange [data-range]'))btn.onclick=()=>chooseRange(btn.dataset.range);
 for(const el of [$('dwIn'),$('dwOut')])el.oninput=()=>{
  range='custom';
  if(placing)$('dwOut').value=roundTime(n('dwIn')+song.d);
  paint();
 };
 api.onTimeline(req=>dialog(false,req?.id || ''));
 api.onProgress(msg=>progress(msg));
 update();
})();

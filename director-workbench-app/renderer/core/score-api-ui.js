/*
 * 导演工作台 · Director Workbench (DWB)
 * Copyright (c) 2026 二次元bug
 * Repository: https://github.com/Jackiepph/director-workbench
 * License: PolyForm-Noncommercial-1.0.0 (Non-Commercial Open Source)
 */
'use strict';
// Preview, Agent commands and one-click generation operate on the same editor snapshot.
(()=>{
 const task=window.DWScoreTask,host=window.DW_SCORE_HOST;
 let model=null,nonce=0,lastSource='',mode='api',review=null,active=null,result=null,invalid=null,choosing=false;
 try{if(localStorage.getItem('dw_score_mode')==='paste')mode='paste'}catch{}
 const routeName=cfg=>[cfg?.name,cfg?.model].filter(Boolean).join(' / ');
 const sameModel=(a,b)=>a?.provider===b?.provider&&a?.model===b?.model;
 const showWarning=text=>{$('studioWarn').textContent=text||'';$('studioWarn').hidden=!text};
 const canPick=cfg=>!!(cfg?.enabled&&cfg?.choices?.length);
 const modelLabel=cfg=>cfg?.can?'生成并回填':canPick(cfg)?'选择配乐模型':'打开 API 中心';
 const keyOf=()=>filmURL+'|'+filmSerial+'|'+clipStart+'|'+song.d;
 function controls(){
   const blocked=!!active||choosing;
   $('studioMake').disabled=$('studioModel').disabled=$('studioPreview').disabled=blocked;
   $('studioMake').textContent=active?'处理中…':modelLabel(model);
   $('studioMake').title=model?.can?'生成配乐 JSON，回填并试听':model?.reason||'API 中心';
   $('studioConfirm').disabled=blocked;
   $('studioConfirm').textContent=model?.can?'确认生成并回填':modelLabel(model);
 }
 function sync(){
   if(document.activeElement!==$('studioWish')&&$('studioWish').value!==$('wish').value)$('studioWish').value=$('wish').value;
   const key=keyOf();
   if(lastSource!==key){lastSource=key;$('studioFrames').checked=false}
   const attached=hasFilm()&&model?.can&&model.vision;
   $('studioFrameOpt').hidden=!attached;
   if(!attached)$('studioFrames').checked=false;
   $('studioHint').textContent=$('studioFrames').checked?'将附时间码关键帧，不发送原片和路径。':'仅发送文字，不含原片和路径。';
   if(result&&(result.song!==song||result.text!==$('planJSON').value))clearResult();
   if(invalid&&(invalid.song!==song||invalid.text!==$('planJSON').value))clearInvalid();
 }
 function modelState(cfg){
   if(!sameModel(model,cfg))$('studioFrames').checked=false;
   model=cfg;
   const sel=$('studioModel'),auto=scoreText('跟随默认');
   const list=cfg.choices||[];
   const follow=new Option(cfg.explicit?auto+(cfg.defaultModel?' · '+cfg.defaultModel:''):routeName(cfg)||auto,'');
   if(!cfg.explicit)follow.label=auto+' · '+(cfg.model||scoreText('未配置模型'));
   sel.replaceChildren(follow);
   for(const [index,row] of list.entries()){
     const opt=new Option(routeName(row),String(index));
     sel.add(opt);
     if(cfg.explicit&&sameModel(row,cfg))opt.selected=true;
   }
   if(cfg.explicit&&!cfg.can&&!list.some(r=>sameModel(r,cfg))){
     const opt=new Option(routeName(cfg)||scoreText('未配置模型'),'-1');opt.disabled=true;sel.add(opt);opt.selected=true
   }
   sel.title=(routeName(cfg)||scoreText('未配置模型'))+' · '+scoreText('与 API 中心的配乐模型同步');
   showWarning(cfg.can?'':cfg.reason);sync();controls();
   return cfg;
 }
 async function refreshModel(){
   const seq=++nonce;
   try{
     const cfg=await task.profile();
     return seq===nonce?modelState(cfg):model;
   }catch(e){
     if(seq===nonce)modelState({can:false,enabled:false,reason:e.message,choices:[]});
     return model
   }
 }
 $('studioModel').onchange=async()=>{
   if(choosing||active)return;
   const value=$('studioModel').value,option=value===''?null:model?.choices?.[Number(value)];
   if(value!==''&&!option)return;
   choosing=true;controls();++nonce;
   try{modelState(await task.choose(option?.provider||'',option?.model||''));toast('功能模型已保存')}
   catch(e){await refreshModel();showWarning(e.message)}
   finally{choosing=false;controls()}
 };
 function clearResult(){
   result=null;$('studioResult').hidden=true;
 }
 function clearInvalid(){
   invalid=null;$('studioFix').hidden=true;
 }
 function setMode(value){
   if(mode!==value)clearResult();
   mode=value;const api=value==='api';
   $('studioApi').setAttribute('aria-pressed',api);$('studioPaste').setAttribute('aria-pressed',!api);
   $('studioManual').hidden=api;$('studioBar').hidden=$('studioApiBox').hidden=!api;
   try{localStorage.setItem('dw_score_mode',mode)}catch{}
   if(api){sync();refreshModel()}
 }
 function configure(){
   if($('studioPreviewDialog').open)$('studioPreviewDialog').close();
   if(canPick(model)){
     const choose=$('studioModel');choose.focus();
     try{choose.showPicker()}catch{task.settings().catch(e=>toast(e.message))}
     return
   }
   task.settings().catch(e=>toast(e.message));
 }
 const scope=()=>JSON.stringify([keyOf(),song,$('scriptText').value,$('wish').value,$('aiStyle').value,$('projectName').value,
    $('planJSON').value,host?.generationKey()]);
 function check(snapshot){
   if(loadingFilm||restoring||snapshot.stamp!==scope()||snapshot.song!==song)
     throw Error('选区或编曲已经变化，当前版本已保留。');
 }
 function input(opts){
   const script=$('scriptText').value.trim(),wish=opts.wish||$('wish').value.trim(),locked=$('aiStyle').value;
   if(loadingFilm)throw Error('视频正在读取中，请稍后再试。');
   if(restoring||exporting||savingFile||scanController)throw Error('请先等待当前任务完成。');
   return {duration:song.d,script,wish,locked,
     cues:song.cues.length>1||song.cues[0].dialogue||song.cues[0].level!==1?song.cues:[],
     duck:song.duck?{from:song.from,to:song.to}:null,
     revision:opts.revision||'',prior:opts.revision?planObject(song):null,keep:!!opts.keep};
 }
 async function prepareRequest(signal,opts){
   const fields=input(opts),stamp=scope(),original=song;
   const attach=!!($('studioFrames').checked&&mode==='api'&&(!opts.agent||opts.allowFrames));
   const previous=model;
   const cfg=await refreshModel();
   signal.throwIfAborted();
   if(!cfg?.can&&!opts.preview)throw Error(cfg?.reason||'请先配置配乐模型。');
   if((opts.provider&&!sameModel(opts,cfg))||(previous?.can&&!opts.preview&&!opts.agent&&!sameModel(previous,cfg)))
     throw Error('模型设置已改变，请确认发送范围后重试。');
   if(attach&&(!cfg?.vision||!$('studioFrames').checked))throw Error('该模型未启用图片输入，请在功能模型确认能力或取消附图。');
   if(!fields.wish&&!fields.script&&!fields.cues.length&&!attach&&!fields.revision){
     $('studioWish').focus();throw Error('请填写配乐意图、读取剧本或勾选关键帧。')
   }
   const item={stamp,song:original,fields,cfg,opts,frame:''};
   check(item);
   if(attach){
     say('正在提取时间码关键帧…');
     item.frame=(await frameSheet(clip(),signal)).toDataURL('image/jpeg',.84)
   }
   signal.throwIfAborted();check(item);
   return item;
 }
 function preview(item){
   const {cfg,fields,frame}=item;
   $('studioText').value=task.text({...fields,frame:!!frame});
   $('studioText').scrollTop=0;
   $('studioSheet').hidden=!frame;
   if(frame)$('studioSheet').src=frame;else $('studioSheet').removeAttribute('src');
   $('studioDest').textContent=routeName(cfg)||'未配置模型';
   $('studioKind').textContent=String(fields.duration)+' s · '+scoreText(frame?'时间码关键帧':'仅文字');
   $('studioPreviewStatus').textContent=cfg?.can?'':cfg?.reason||'请先配置配乐模型。';
   review=item;openDialog('studioPreviewDialog');
   $('studioPreviewDialog').querySelector('.body').scrollTop=0;
   say('')
 }
 async function send(item,signal){
   const {fields,cfg,opts,frame}=item;
   signal.throwIfAborted();check(item);
   if(!cfg?.can||!sameModel(cfg,model)||(frame&&!$('studioFrames').checked))
     throw Error('模型设置已改变，请确认发送范围后重试。');
   await host?.verifyGeneration();
   signal.throwIfAborted();check(item);
   if(frame)$('studioFrames').checked=false;
   sync();say('正在通过 API 中心生成配乐…');
   const answer=await task.generate(fields,cfg,frame,signal,host?.origin()?.stage);
   signal.throwIfAborted();check(item);
   const now=await refreshModel();
   if(!now?.can||!sameModel(cfg,now)||frame&&!now.vision)throw Error('模型设置已改变，请确认发送范围后重试。');
   signal.throwIfAborted();check(item);
   let next;
   try{
     const p=task.parse(answer,fields.duration,fields.locked);
     if(fields.keep){
       next=structuredClone(song);next.cues=p.cues;next.summary=p.summary;DWMusic.checkedSong(next)
     }else next=DWMusic.songFromPlan(p,song);
   }catch(e){
     // Keep the user's valid arrangement. The raw answer can be corrected without another request.
     $('planJSON').value=answer.text;
     invalid={song,text:answer.text,message:e.message};
     $('studioFix').hidden=false;
     throw e
   }
   const plan=planObject(next),json=JSON.stringify(plan,null,2);
   const origin=opts.agent?opts.revision?'Agent 修订':'Agent 配乐':'内置 API';
   const workspace=await host?.verifyGeneration();
   signal.throwIfAborted();check(item);
   // Keep the save and mount together. No editor input may race an IndexedDB commit.
   $('cancelAI').hidden=true;
   const editing=[...document.querySelectorAll('body > header,body > .dw-link,body > .wrap')].filter(n=>!n.inert);
   editing.forEach(el=>el.inert=true);
   let saved;
   try{
     saved=await host?.candidate(origin,{next,json,workspace,wish:opts.wish,agentId:opts.agentId||''});
     if(opts.wish){$('wish').value=opts.wish;$('studioWish').value=opts.wish}
     $('planJSON').value=json;
     mountArrangement(next);
   }finally{editing.forEach(el=>el.inert=false)}
   const version=saved?.version||'';
   const details=[scoreText('已回填')+(version?' '+version:''),next.bpm+' BPM',next.d+' s'].join(' · ');
   result={song,text:json};
   $('studioSummary').textContent=details;$('studioResult').hidden=false;
   say('已载入 '+next.cues.length+' 段、'+plan.melody.length+' 个原创音符。');
   $('studioResult').scrollIntoView({block:'nearest'});
   message(details+' · '+scoreText('未写入音乐轨'));
   await startPlayback();
   return {version,id:saved?.id||'',base:saved?.base||'',model:cfg.model,summary:next.summary.slice(0,260),style:next.id,
      bpm:next.bpm,d:next.d,playing:!!playing,notes:plan.melody.length}
 }
 async function run(opts={},prepared=null){
   if(job||active||choosing)throw Error('已有任务正在处理。');
   if(opts.agent){
     opts.allowFrames=mode==='api'&&!$('aiPanel').hidden;
     pane('aiPanel');$('aiPanel').scrollTop=0;
     if(mode!=='api')setMode('api');
   }
   active=opts;controls();clearResult();clearInvalid();
   try{
     return await withJob(async signal=>{
       const item=prepared||await prepareRequest(signal,opts);
       if(opts.preview)return preview(item);
       return send(item,signal)
     },!!opts.agent)
   }finally{
     active=null;controls();
     if(invalid)$('studioFix').scrollIntoView({block:'nearest'});
     else if(!result&&$('aiMsg').textContent)$('aiMsg').scrollIntoView({block:'nearest'});
   }
 }
 function begin(previewOnly){
   if(!previewOnly&&model&&!model.can)return configure();
   run({preview:previewOnly}).catch(e=>toast(e.message))
 }
 $('studioConfirm').onclick=()=>{
   const item=review;
   if(!item||active)return;
   if(!model?.can||!item.cfg?.can)return configure();
   review=null;$('studioPreviewDialog').close();
   run({...item.opts,preview:false},item).catch(e=>toast(e.message))
 };
 $('studioPreviewDialog').onclose=()=>{
   review=null;$('studioSheet').removeAttribute('src');$('studioText').value='';
 };
 $('studioApi').onclick=()=>setMode('api');
 $('studioPaste').onclick=()=>setMode('paste');
 $('studioWish').oninput=()=>{
   $('wish').value=$('studioWish').value;$('wish').dispatchEvent(new Event('input',{bubbles:true}));
 };
 $('wish').addEventListener('input',sync);
 $('studioFrames').onchange=sync;
 $('toggleAI').addEventListener('click',()=>{sync();refreshModel()});
 $('studioSettings').onclick=()=>task.settings().catch(e=>toast(e.message));
 $('studioMake').onclick=()=>begin(false);
 $('studioPreview').onclick=()=>begin(true);
 $('studioInspect').onclick=()=>{
   $('aiExpand').click();
   $('jsonHeading').textContent='配乐 JSON';
   $('expandedNote').textContent=$('studioSummary').textContent;
   $('expandedApply').textContent='已回填';$('expandedApply').disabled=true
 };
 $('expandedCopy').onclick=async()=>{
   const el=$('expandedJSON');
   if(!el.value.trim())return;
   $('expandedNote').textContent=await copyText(el.value,el,++copyAttempt)?'已复制配乐 JSON。':'已全选文字，请按 Ctrl+C。'
 };
 function changedJSON(){
   $('expandedNote').textContent='';
   $('expandedApply').textContent='载入方案并试听';$('expandedApply').disabled=false
 }
 $('expandedJSON').addEventListener('input',changedJSON);
 $('jsonFile').addEventListener('change',changedJSON);
 $('jsonDialog').addEventListener('close',()=>{
   changedJSON();$('jsonHeading').textContent='载入 AI 方案'
 });
 $('studioFix').onclick=()=>{
   $('aiExpand').click();
   $('jsonError').textContent=invalid?.message||''
 };
 $('planJSON').addEventListener('input',()=>{clearResult();clearInvalid()});
 $('jsonDialog').addEventListener('close',sync);
 $('studioCopy').onclick=async()=>{
   try{
     const text=$('planJSON').value.trim()||JSON.stringify(planObject(song),null,2);
     $('planJSON').value=text;
     if(await copyText(text,$('planJSON'),++copyAttempt))toast('已复制配乐 JSON。');else say('已全选文字，请按 Ctrl+C。')
   }catch(e){say(e.message)}
 };
 window.addEventListener('focus',()=>{if(!$('aiPanel').hidden)refreshModel()});
 window.DW_SCORE_API={sync,refreshModel,setMode,run,cancel(id){
   if(active?.agentId===id&&!$('cancelAI').hidden)cancelJob()
 }};
 setMode(mode)
})();

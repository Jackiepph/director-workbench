/*
 * 导演工作台 · Director Workbench (DWB)
 * Copyright (c) 2026 二次元bug
 * Repository: https://github.com/Jackiepph/director-workbench
 * License: PolyForm-Noncommercial-1.0.0 (Non-Commercial Open Source)
 */
'use strict';

function uploadMediaKind(file){
  const mime=file.type.split('/')[0];
  if(['image','audio','video'].includes(mime))return mime;
  if(/\.(mp4|mov|webm|m4v|mkv|avi)$/i.test(file.name))return 'video';
  if(/\.(png|jpe?g|gif|webp|bmp|avif|svg)$/i.test(file.name))return 'image';
  if(/\.(wav|mp3|flac|aac|m4a|ogg)$/i.test(file.name))return 'audio';
  return 'file';
}

function assetUploadThumbnail(host,entry){
  const {file,kind}=entry;
  host.textContent=extOf(file.name);
  if(kind!=='image' && kind!=='video')return ()=>{};
  const url=URL.createObjectURL(file),video=kind==='video',node=document.createElement(video?'video':'img');
  let disposed=false;
  function release(){
    if(disposed)return;disposed=true;
    node.onload=node.onerror=node.onloadedmetadata=node.onloadeddata=node.onseeked=null;
    node.removeAttribute('src');if(video)node.load();node.remove();URL.revokeObjectURL(url);
  }
  node.onerror=()=>{release();host.textContent=extOf(file.name)+' · 无法预览';};
  if(video){
    node.muted=true;node.playsInline=true;node.preload='auto';
    const capture=()=>{
      if(disposed || !node.videoWidth || node.readyState<2 || node.seeking)return;
      const canvas=document.createElement('canvas');
      canvas.width=Math.min(240,node.videoWidth);canvas.height=Math.max(1,Math.round(canvas.width*node.videoHeight/node.videoWidth));
      canvas.getContext('2d').drawImage(node,0,0,canvas.width,canvas.height);
      const badge=document.createElement('small');badge.textContent='▶ '+(entry.duration?entry.duration.toFixed(1)+' 秒':'视频');
      release();host.replaceChildren(canvas,badge);
    };
    node.onloadedmetadata=()=>{
      entry.duration=Number.isFinite(node.duration)?node.duration:undefined;
      entry.width=node.videoWidth;entry.height=node.videoHeight;
      if(entry.duration>0.1)node.currentTime=Math.min(0.25,entry.duration/2);
    };
    node.onloadeddata=node.onseeked=capture;
  }else{
    node.alt=file.name;node.onload=()=>{entry.width=node.naturalWidth;entry.height=node.naturalHeight;};
  }
  host.replaceChildren(node);node.src=url;
  return release;
}

async function uploadScreenplayText(file){
  if(!/\.docx$/i.test(file.name))return (await file.text()).trim();
  // Read the Word body from the ZIP directory without extracting files to disk.
  if(file.size>64*1024*1024)throw Error('Word 文件超过 64 MB');
  const bytes=new Uint8Array(await file.arrayBuffer()),view=new DataView(bytes.buffer);
  const u16=p=>view.getUint16(p,true),u32=p=>view.getUint32(p,true);
  let end=bytes.length-22;
  while(end>=Math.max(0,bytes.length-65557) && u32(end)!==0x06054b50)end--;
  if(end<Math.max(0,bytes.length-65557))throw Error('无法读取 Word 文档目录');
  let pos=u32(end+16);
  for(let i=0;i<u16(end+10);i++){
    if(u32(pos)!==0x02014b50)break;
    const nameLength=u16(pos+28),name=new TextDecoder().decode(bytes.subarray(pos+46,pos+46+nameLength));
    if(name==='word/document.xml'){
      const method=u16(pos+10),header=u32(pos+42);
      if(u32(header)!==0x04034b50 || ![0,8].includes(method) || u32(pos+24)>16*1024*1024)throw Error('Word 文档格式或大小不受支持');
      const start=header+30+u16(header+26)+u16(header+28);
      const blob=new Blob([bytes.subarray(start,start+u32(pos+20))]);
      const stream=method===8?blob.stream().pipeThrough(new DecompressionStream('deflate-raw')):blob.stream();
      const reader=stream.getReader(),chunks=[];let size=0;
      for(;;){
        const {done,value}=await reader.read();if(done)break;
        size+=value.length;
        if(size>16*1024*1024){await reader.cancel();throw Error('Word 正文超过 16 MB');}
        chunks.push(value);
      }
      const xml=new DOMParser().parseFromString(await new Blob(chunks).text(),'application/xml');
      return Array.from(xml.getElementsByTagNameNS('*','p'),p=>Array.from(p.getElementsByTagNameNS('*','t'),t=>t.textContent).join('')).join('\n').trim();
    }
    pos+=46+nameLength+u16(pos+30)+u16(pos+32);
  }
  throw Error('未找到 Word 文档正文');
}

function storeMediaCard({existing,entry,stage,tab,key,project,dest,board,stored,media,src,note='',platform='',undo}){
  let card=existing;
  if(!card){
    const title=entry.title,id='up_'+crypto.randomUUID();
    const types={'00':dest.id==='g_m'||key.endsWith(':mood')?'mood':dest.id==='g_ic'?'idea_intent':key.endsWith(':notes')?'note':'ref','01':'director_intent','02':'script_unit','03':'shotlist','04':'asset_'+tab[2],'05':'storyboard','06':'shot','07':'film','08':'external'};
    card=addCard({id,title,type:types[stage],board:key,stage,ideaId:project.ideaId||project.id,status:'draft',versions:[],alts:[],fields:[['原始文件',stored.name],['来源',src]]});
    if(stage==='04'){
      card.asset={kind:tab[2],refs:[],anchored:[],mutable:[],variants:[]};
      window.__stamp70?.normalizeAssetForKind70(card,tab[2]);
    }
    if(['05','06'].includes(stage))card.cap={desc:'',dlg:'',cam:''};
    if(stage==='05')card.sb={bindings:[],assetRefs:[]};
    if(stage==='06')card.shot={no:'',cam:'',assets:[],assetRefs:[],desc:'',dlg:''};
    if(stage==='03'){
      const scene=board.groups.indexOf(dest)+1, prefix='S'+String(scene).padStart(2,'0')+'-';
      const numbers=dest.order.map(id=>String(CARDS[id]?.shotlist?.no||'')).filter(no=>no.startsWith(prefix)).map(no=>Number(no.slice(prefix.length))||0);
      card.shotlist={scene,no:prefix+String(Math.max(0,...numbers)+10).padStart(4,'0'),desc:title,size:'',cam:'',dlg:'',assets:[],dur:media.dur||3};
    }
    dest.order.push(card.id);
    undo.push(()=>{dest.order=dest.order.filter(id=>id!==card.id);delete CARDS[card.id];});
  }
  const version=V('v'+String(card.versions.length+1).padStart(3,'0'),src,media.at,note);
  if(entry.pastedText){
    card.body=entry.pastedText;version.text=entry.pastedText;
    card.fields=[...(card.fields||[]).filter(f=>f[0]!=='正文'),['正文',entry.pastedText]];
  }
  version.media=media;card.versions=[...card.versions,version];
  Object.assign(card,{sub:(stage==='04'?tab[0]+'资产卡':STAGES.find(s=>s.k===stage)?.n||dest.label)+' · '+version.v,mediaUrl:media.url,localPath:media.path,localAbsPath:media.path,_diskConfirmed:true,mediaKind:media.kind,
    thumbKind:media.isVid?'video':media.kind==='audio'?'audio':'ref',__dwMediaKind298:media.kind,__dwMainSrc293:media.url});
  if(media.isVid){
    const dur=media.dur||3;
    Object.assign(card,{video:{url:media.url,source:'manual',mode:'final',dur,in:0,out:dur},dur,srcDur:dur,trimIn:0,trimOut:dur});
  }else if(card.video){delete card.video;card.dur=null;card.trimIn=0;card.trimOut=card.srcDur=2;}
  if(stage==='07'){
    card.film={...card.film,v:version.v,dur:media.dur||3,note,src,at:media.at,shots:card.film?.shots||[]};
    if(card.video)card.video.film=true;
  }
  if(stage==='08')card.ext={...card.ext,kind:entry.link?'link':media.kind,storage:entry.link?'link':'local',platform:platform||src,url:entry.link||media.url,name:stored.name,at:media.at};
  if(existing){card.status='draft';card.review=null;card.__dwPromoteLock293=media.url;}
  return card;
}

function openStageUpload(project,initialFiles=[]){
  const seed=!curProject();
  const stages=seed?[{k:'00',n:'创意'}]:STAGES.filter(s=>BOARDS[project.boards[s.k]]);
  if(!stages.length){toast('当前项目尚未载入看板','w');return;}
  let stage=stages.find(s=>s.k===S.stage)?.k||stages[0].k;
  let key,board,categories;
  const seedKey=seed?(Object.values(project.boards).includes(curBoardKey())?curBoardKey():project.boards['idea-refs']):null;
  const mask=modal('上传素材',`<div class="au-layout"><section>
    <input type="file" multiple hidden data-files>
    <button type="button" class="au-drop" data-pick>${ic('upload',16)} 选择文件或拖入此处</button>
    <div class="au-queue"></div>
    <details class="au-paste"><summary>粘贴文本或链接</summary>
      <textarea data-paste rows="4" aria-label="文本或链接"></textarea>
      <button class="btn sm" type="button" data-add-text>加入待入库列表</button></details>
    </section><section class="au-settings">
    <label>目标环节<select data-stage>${stages.map(s=>`<option value="${s.k}">${s.k} ${esc(s.n)}</option>`).join('')}</select></label>
    <label><span data-group-label></span><select data-category></select></label>
    <label>入库方式<select data-mode><option value="new">每个文件新建一张卡片</option><option value="alt">添加到已有卡片的备选素材</option><option value="version">保存为已有卡片的新版本</option></select></label>
    <label hidden data-target-label>目标卡片<select data-target></select></label>
    <details><summary>来源与备注</summary>
    <label>素材来源<select data-source><option>手动上传</option><option>外部平台</option></select></label>
    <label hidden data-platform-label>平台名称<input data-platform type="text"></label>
    <label hidden data-link-label>链接或任务号<input data-link type="text"></label>
    <label>导演备注<textarea data-note rows="2"></textarea></label></details>
    </section></div>`,
    `<span class="hint au-status" role="status" aria-live="polite"></span><span class="sp1"></span><button class="btn" data-act="closeModal">取消</button><button class="btn pr" data-save disabled>入库</button>`,'asset-upload');
  const el=q=>mask.querySelector(q), picker=el('[data-files]'), queue=el('.au-queue'), mode=el('[data-mode]'),category=el('[data-category]'),target=el('[data-target]'),status=el('.au-status'),save=el('[data-save]');
  const entries=[];
  let busy=false;
  const pickerStage=el('[data-stage]');
  function chooseStage(){
    stage=pickerStage.value;
    key=seed?seedKey:project.boards[stage];
    board=BOARDS[key];
    categories=stage==='04'?ASSET_TABS.filter(t=>board.groups.some(g=>g.id===t[1])):board.groups.map(g=>[g.label,g.id]);
    if(!categories.length)categories=[['05','06','03'].includes(stage)?['第 1 场','scene_1']:['素材','uploads']];
    el('[data-group-label]').textContent=stage==='04'?'资产分类':'目标分组';
    category.replaceChildren(...categories.map(t=>new Option(t[0],t[1])));
    const preferred=stage==='04'?categories.find(t=>t[0]===S.assetTab):categories.find(t=>board.groups.find(g=>g.id===t[1])?.order.includes(S.focus));
    category.value=(preferred||categories[0])[1];
    scriptMode();targets();
  }
  function group(){return board.groups.find(g=>g.id===category.value)||{id:category.value,label:categories.find(t=>t[1]===category.value)[0],order:[]};}
  function sync(){
    const isNew=mode.value==='new';
    const script=['script','shots'].includes(mode.value);
    el('[data-target-label]').hidden=isNew||script;
    for(const row of entries)row.input.parentElement.hidden=!isNew;
    el('[data-platform-label]').hidden=el('[data-link-label]').hidden=el('[data-source]').value!=='外部平台';
    status.classList.remove('error');
    status.textContent=mode.value==='shots'?'按镜号或段落写入分镜表，原有镜头保留。':entries.length?`已选 ${entries.length} 个文件 · ${group().label}`:'尚未选择文件';
    save.disabled=busy || !entries.length || (isNew?entries.some(item=>!item.input.value.trim()):!script&&!target.value);
  }
  function targets(){
    const cards=group().order.map(id=>CARDS[id]).filter(Boolean);
    target.innerHTML=cards.map(c=>`<option value="${esc(c.id)}">${esc(c.title||c.id)}</option>`).join('');
    if(cards.some(c=>c.id===S.focus))target.value=S.focus;
    for(const option of mode.options)option.disabled=['alt','version'].includes(option.value)&&!cards.length;
    if(!cards.length && ['alt','version'].includes(mode.value))mode.value='new';
    sync();
  }
  function scriptMode(){
    const shot=stage==='03' && entries.every(e=>/\.(txt|md|fountain|docx|csv)$/i.test(e.file.name));
    const old=mode.querySelector('[value="shots"]');
    if(shot && !old)mode.add(new Option('追加到分镜头脚本表格','shots'));
    if(!shot && old)old.remove();
    for(const o of mode.options)if(['new','alt','version'].includes(o.value))o.hidden=shot;
    if(shot)mode.value='shots';
    el('.au-paste summary').textContent=shot?'粘贴剧情或分镜文字':'粘贴文本或链接';
    if(shot)el('.au-paste').open=true;
    const possible=stage==='02' && entries.length===1 && /\.(txt|md|fountain|fdx|docx)$/i.test(entries[0].file.name);
    const option=mode.querySelector('[value="script"]');
    if(possible&&!option){mode.add(new Option('导入为剧本新版本','script'));mode.value='script';}
    if(!possible&&option)option.remove();
  }
  function addFiles(files){
    if(busy)return;
    for(const file of files){
      const kind=uploadMediaKind(file);
      const row=document.createElement('div');row.className='au-row';
      row.innerHTML=`<div class="au-preview"></div><div><div class="au-meta">${esc(file.name)} · ${fmtSize(file.size)}</div>
        <label class="au-title">新卡片名称<input type="text" maxlength="180" aria-label="新卡片名称"></label></div>
        <button class="btn sm" type="button" aria-label="移除 ${esc(file.name)}" title="移除">×</button>`;
      const input=row.querySelector('input');
      input.value=file.name.replace(/\.[^.]+$/,'')||file.name;
      const entry={file,input,kind,row,dispose:()=>{}};
      entries.push(entry);queue.append(row);
      entry.dispose=assetUploadThumbnail(row.querySelector('.au-preview'),entry);
      input.oninput=sync;
      row.querySelector('button').onclick=()=>{
        entry.dispose();entries.splice(entries.indexOf(entry),1);row.remove();scriptMode();sync();
      };
    }
    scriptMode();sync();
  }
  picker.onchange=()=>{addFiles(Array.from(picker.files));picker.value='';};
  el('[data-pick]').onclick=()=>picker.click();
  mask.ondrop=e=>{
    if(!e.dataTransfer?.files.length)return;
    e.preventDefault();e.stopPropagation();fileDragEnd();addFiles(e.dataTransfer.files);
  };
  category.onchange=targets;mode.onchange=sync;target.onchange=sync;el('[data-source]').onchange=sync;
  el('[data-add-text]').onclick=()=>{
    const paste=el('[data-paste]'),value=paste.value.trim();
    if(!value)return paste.focus();
    addFiles([new File([value],'粘贴文本.txt',{type:'text/plain'})]);
    const entry=entries.at(-1);entry.pastedText=value;
    entry.input.value=value.split(/\r?\n/,1)[0].slice(0,32);
    if(/^https?:\/\/\S+$/i.test(value))entry.link=value;
    sync();paste.value='';
  };
  pickerStage.value=stage;pickerStage.onchange=chooseStage;
  const blockEscape=e=>{if(busy && e.key==='Escape'){e.preventDefault();e.stopImmediatePropagation();}};
  window.addEventListener('keydown',blockEscape,true);
  const cleanup=new MutationObserver(()=>{
    if(mask.isConnected)return;
    cleanup.disconnect();window.removeEventListener('keydown',blockEscape,true);
    entries.forEach(item=>item.dispose());
  });
  cleanup.observe(mask.parentNode,{childList:true});
  chooseStage();addFiles(initialFiles);
  save.onclick=async()=>{
    if(busy||save.disabled)return;
    const dest=group(),tab=categories.find(t=>t[1]===dest.id),method=mode.value;
    const existing=method==='new'?null:CARDS[target.value];
    const external=el('[data-source]').value==='外部平台',platform=el('[data-platform]').value.trim();
    if(external&&!platform){el('[data-platform]').closest('details').open=true;el('[data-platform]').focus();status.textContent='请填写平台名称';return;}
    const src=external?'外部平台 · '+platform:'手动上传',note=el('[data-note]').value.trim(),link=external?el('[data-link]').value.trim():'';
    busy=true;save.disabled=true;mask.querySelector('.dlg').inert=true;status.textContent='正在复制素材…';
    let batch,saved=false,ids=[];
    const undo=[],spares=[];
    try{
      await window.__DW551_loading?.();
      if(!window.__DW551_loaded()||window.uploadStoreProject()!==project)throw Error('项目尚未就绪，请重新打开上传窗口');
      if(method==='shots'){
        const inputs=await Promise.all(entries.map(async e=>({name:e.file.name,text:await uploadScreenplayText(e.file)})));
        const rows=inputs.flatMap(input=>/\.csv$/i.test(input.name)?window.parseShotCSV(input.text):parseShotText(input.text,Math.max(1,board.groups.indexOf(dest)+1)));
        if(!rows.length)throw Error('没有可写入的镜头，请检查正文或 CSV 表头');
        if(window.uploadStoreProject()!==project || window.__DW_isStageLocked?.('03',project))throw Error('目标项目已切换或分镜头脚本已锁定');
        await writeImportedShots(project,rows,src);saved=true;
        if(S.stage!=='03')ACT.stage('03');board.view='table';board.layout='table';board.filter='全部';
        closeModal();render();toast('已写入分镜表 · '+rows.length+' 镜','ok');return;
      }
      if(method==='script'){
        const raw=await uploadScreenplayText(entries[0].file);
        const text=entries[0].pastedText && window.__DW3100_format?window.__DW3100_format(raw,''):raw;
        if(!text)throw Error('文件中没有可导入的剧本正文');
        if(window.uploadStoreProject()!==project)throw Error('当前项目已切换');
        scrCur(project);
        const version=await writeScriptRevision(project,text);
        saved=true;recordScriptVersion(project,text,src,entries[0].file.name,'',version);
        if(S.stage!=='02')ACT.stage('02');
        S.scrMode='editor';S.scrVer=null;S.scrEdit=false;
        closeModal();render();toast('剧本已保存为 '+version,'ok');return;
      }
      batch=await dwDesktop.prepareAssetUpload(cardStoreProject(project),tab[2],entries.map(entry=>entry.file),stage);
      if(!mask.isConnected||window.uploadStoreProject()!==project||BOARDS[key]!==board)throw Error('目标环节已变化，请重新选择');
      if(!board.groups.includes(dest)){
        if(board.groups.length)throw Error('目标分组已变化，请重新选择');
        board.groups.push(dest);undo.push(()=>{board.groups=board.groups.filter(g=>g!==dest);});
      }
      if(stage==='03'){
        const edited=project.shotTableEdited;project.shotTableEdited=true;undo.push(()=>{project.shotTableEdited=edited;});
      }
      if(method!=='new' && (!existing||CARDS[existing.id]!==existing||!dest.order.includes(existing.id)))throw Error('目标卡片已变化');
      status.textContent='正在保存卡片…';
      const before=existing && {...existing,versions:existing.versions.slice(),alts:(existing.alts||[]).slice(),log:existing.log.slice()};
      if(existing)undo.push(()=>{for(const k of Object.keys(existing))if(!(k in before))delete existing[k];Object.assign(existing,before);});
      batch.files.forEach((stored,i)=>{
        const entry=entries[i];
        const media={...stored,src,at:nowStr(),type:entry.file.type||extOf(stored.name),kind:entry.kind,
          isImg:entry.kind==='image',isVid:entry.kind==='video',w:entry.width,h:entry.height,dur:entry.duration,link:entry.link||link,note};
        if(method==='alt'){
          existing.alts=[...(existing.alts||[]),{...media,bytes:media.size,ts:Date.now()}];
          while(existing.alts.length>6)spares.push(existing.alts.shift());
          return;
        }
        const card=storeMediaCard({existing,entry:{...entry,title:entry.input.value.trim()},stage,tab,key,project,dest,board,stored,media,src,note,platform,undo});
        ids.push(card.id);
      });
      await saveCardSnapshot(project);saved=true;
      if(existing)ids=[existing.id];
      for(const spare of spares)window.__DW_overflowSpare289(spare,existing,{stage,category:dest.id});
      entries.forEach((entry,i)=>addHist({type:'upload',board:key,target:existing?.id||ids[i],text:src+' · '+entry.file.name+' → '+dest.label+' · '+(method==='alt'?'备选素材':method==='version'?'新版本':'新建卡片')}));
      if(!seed && (stage!==S.stage || S.view==='hub'))ACT.stage(stage);
      if(stage==='04'){S.assetTab=tab[0];S.allAssets=false;}
      if(stage==='02')S.scrMode='board';
      if(stage==='07')S.postTab='archive';
      S.focus=ids[0];S.sel=ids;S.selBoard=key;
      if(method==='new')board.filter='全部';
      closeModal();render();toast('已入库 '+entries.length+' 个文件 → '+stages.find(s=>s.k===stage).n+' / '+tab[0],'ok');
    }catch(error){
      if(!saved)for(const revert of undo.reverse())revert();
      status.classList.add('error');status.textContent=(saved?'卡片已保存，刷新显示失败：':'入库失败：')+error.message;
    }finally{
      if(batch)await dwDesktop.finishAssetUpload(batch.token,saved).catch(error=>console.warn('完成素材复制',error));
      busy=false;mask.querySelector('.dlg').inert=false;save.disabled=saved;
    }
  };
}

window.removeManagedAssetCards=async function(dir,ids){
  try{
    const P=curProject();
    await window.__DW551_loading?.();
    if(!P||P!==curProject()||!window.__DW551_loaded()||window.__DW_isStageLocked?.('04',P))throw Error('请打开项目并解锁资产环节');
    const scope=cardStoreProject(P);
    if((scope.root ? scope.root.replaceAll('/','\\').toLowerCase()!==dir.replaceAll('/','\\').toLowerCase() : scope.name!==dir.split(/[\\/]/).pop()))throw Error('当前项目已切换');
    const board=P.boards['04'],active=new Set(BOARDS[board].groups.flatMap(g=>g.order));
    if(!ids.length||ids.some(id=>!active.has(id)))throw Error('资产卡已变化，请刷新');
    const count=window.removeCardsFromBoard(board,ids);
    await saveCardSnapshot(P);
    addHist({type:'delete',board,target:ids[0],text:'从当前项目移除 '+count+' 张资产卡'});
    render();
    return {ok:true,count};
  }catch(e){return {ok:false,error:e.message};}
};
window.importPublicCards=async function(name,files){
  const P=curProject(),added=[];
  try{
    await window.__DW551_loading?.();
    if(!P || curProject()!==P || cardStoreProject(P).name!==name || !window.__DW551_loaded() || window.__DW_isStageLocked?.('04',P))throw Error('请打开目标项目并解锁资产环节');
    const key=P.boards['04'],board=BOARDS[key];
    for(const it of files){
      const tab=ASSET_TABS.find(t=>t[2]===it.kind),group=board.groups.find(g=>g.id===tab?.[1]);
      if(!group)throw Error('项目中缺少资产分类');
      const kind=uploadMediaKind({type:'',name:it.name}),at=nowStr(),src='公共资产库',media={...it,kind,src,at,isVid:kind==='video',isImg:kind==='image'};
      const version=Object.assign(V('v001',src,at,''),{media});
      const card=addCard({id:'up_'+crypto.randomUUID(),title:it.title||it.name.replace(/\.[^.]+$/,''),sub:tab[0]+'资产卡 · v001',
        board:key,stage:'04',ideaId:P.ideaId||P.id,type:'asset_'+it.kind,status:'draft',versions:[version],alts:[],
        asset:{kind:it.kind,refs:[],anchored:[],mutable:[],variants:[]},mediaUrl:it.url,localPath:it.path,localAbsPath:it.path,_diskConfirmed:true,mediaKind:kind,thumbKind:media.isVid?'video':'ref'});
      group.order.push(card.id);added.push([group,card.id]);
      window.__stamp70?.normalizeAssetForKind70(card,it.kind);
    }
    await saveCardSnapshot(P);
  }catch(e){for(const [g,id] of added){g.order=g.order.filter(x=>x!==id);delete CARDS[id];}return {ok:false,error:e.message};}
  if(curProject()===P)render();
  return {ok:true};
};
const diskScans=new WeakMap();
function diskPath(value){
  if(!value)return '';
  if(/^file:/i.test(value))try{value=decodeURIComponent(new URL(value).pathname).replace(/^\/(?=[a-z]:)/i,'');}catch{return '';}
  if(/^dwmedia:\/\/local\//i.test(value))try{value=decodeURIComponent(new URL(value).pathname.slice(1));}catch{return '';}
  return String(value).replaceAll('\\','/').toLowerCase();
}
function mediaPaths(card){
  if(!card)return [];
  return [card.localPath,card.localAbsPath,card.mediaUrl,card.mediaRel,card.film?.path,card.coverFile,card.video?.url,
    ...(card.versions||[]).flatMap(v=>[v.media?.path,v.media?.url]),...(card.alts||[]).flatMap(a=>[a.path,a.url])].filter(p=>typeof p==='string').map(diskPath);
}
window.rememberRemovedDiskMedia=function(P,c){
  const root=diskPath(assetCoverRoots.get(P)||cardStoreProject(P).root);
  P.diskIndex??=Object.create(null);
  for(const path of mediaPaths(c)){
    if(root&&path.startsWith(root+'/'))P.diskIndex[path.slice(root.length+1)]=true;
    else if(/^0\d_[^/]+\//.test(path))P.diskIndex[path]=true;
  }
};
window.scanWorkflowMedia=function(P){
  if(!P||P!==curProject()||!window.dwDesktop?.scanProjectMedia)return Promise.resolve(0);
  if(diskScans.has(P))return diskScans.get(P);
  const job=scan().finally(()=>{if(diskScans.get(P)===job)diskScans.delete(P);});diskScans.set(P,job);return job;
  async function scan(){
    await window.__DW551_loading?.();
    if(P!==curProject()||!window.__DW551_loaded())return 0;
    const files=await dwDesktop.scanProjectMedia(cardStoreProject(P));
    const known=new Set(),undo=[],errors=[];
    let count=0;
    for(const {k} of STAGES)for(const card of stageCards(P,k))for(const path of mediaPaths(card))known.add(path);
    const index=P.diskIndex??=Object.create(null);
    for(const stored of files){
      const {stage,name}=stored,rel=diskPath(stored.rel),key=P.boards[stage],board=BOARDS[key];
      if(P!==curProject())break;
      if(!board||index[rel]||known.has(rel)||known.has(diskPath(stored.path))||window.__DW_isStageLocked?.(stage,P))continue;
      const src='本地文件夹',kind=uploadMediaKind({type:'',name});
      try{
        const doc=['02','03'].includes(stage)&&/\.(md|txt|fountain|docx|csv)$/i.test(name);
        if(doc){
          if(stored.size>64*1024*1024)throw Error('文档超过 64 MB');
          const response=await fetch(stored.url);
          if(!response.ok)throw Error('文件读取失败');
          const raw=await uploadScreenplayText(new File([await response.blob()],name));
          if(P!==curProject())break;
          if(!raw)continue;
          if(stage==='03'){
            const rows=/\.csv$/i.test(name)?window.parseShotCSV(raw):parseShotText(raw,1);
            if(!rows.length)continue;
            index[rel]=true;
            try{await writeImportedShots(P,rows,src);}catch(e){delete index[rel];throw e;}
          }else{
            scrCur(P);
            const version=await writeScriptRevision(P,raw);
            recordScriptVersion(P,raw,src,name,'',version);index[rel]=true;
          }
        }else{
          const tab=stage==='04'?ASSET_TABS.find(t=>t[2]===stored.category):null;
          let dest=tab?board.groups.find(g=>g.id===tab[1]):stage==='00'?board.groups.find(g=>g.id==='g_r')||board.groups[0]:board.groups[0];
          if(!dest){
            dest={id:tab?.[1]||'scene_1',label:tab?.[0]||(['03','05','06'].includes(stage)?'第 1 场':'素材'),order:[]};
            board.groups.push(dest);undo.push(()=>{board.groups=board.groups.filter(g=>g!==dest);});
          }
          const media={...stored,kind,type:kind,src,at:nowStr(),isImg:kind==='image',isVid:kind==='video'};
          if(stage==='03')P.shotTableEdited=true;
          storeMediaCard({entry:{title:name.replace(/\.[^.]+$/,'')||name},stage,tab:tab||[dest.label,dest.id],key,project:P,dest,board,stored,media,src,undo});
          known.add(diskPath(stored.path));
        }
        count++;
      }catch(e){errors.push(name+' · '+e.message);}
    }
    if(diskScans.get(P)===job)diskScans.delete(P);
    if(count){try{await saveCardSnapshot(P);}catch(e){for(const revert of undo.reverse())revert();throw e;}if(P===curProject())render();}
    if(errors.length)throw Error(errors.slice(0,3).join('；'));
    return count;
  }
};

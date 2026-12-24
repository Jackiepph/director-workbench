/*
 * 导演工作台 · Director Workbench (DWB)
 * Copyright (c) 2026 二次元bug
 * Repository: https://github.com/Jackiepph/director-workbench
 * License: PolyForm-Noncommercial-1.0.0 (Non-Commercial Open Source)
 */
// Resolve the current take in the active project, including older portable libraries.
function cardMediaSources(card, project=curProject()){
  if(!card)return [];
  const root=project && (assetCoverRoots.get(project)||cardStoreProject(project).root);
  const sources=new Set();
  function add(value){
    if(typeof value!=='string'||!value)return;
    if(/^(?:data:(?:image|audio|video)\/|blob:|https?:|dwmedia:)/i.test(value)){sources.add(value);return;}
    let path=value.replace(/\\/g,'/');
    if(/^file:/i.test(path)){
      try{path=decodeURIComponent(new URL(path).pathname).replace(/^\/(?=[A-Za-z]:)/,'');}catch{return;}
    }
    if(!/\.(?:avif|png|jpe?g|gif|webp|bmp|svg|mp4|mov|m4v|webm|wav|mp3|m4a|aac|ogg)$/i.test(path))return;
    const stagePath=path.match(/(?:^|\/)((?:0[0-8]_[^/]+|\.dw_covers)\/.+)$/)?.[1];
    if(root && stagePath && !stagePath.split('/').includes('..'))sources.add(dwDesktop.pathToFileUrl(root+'/'+stagePath));
    if(/^(?:[A-Za-z]:\/|\/\/)/.test(path))sources.add(dwDesktop.pathToFileUrl(path));
  }
  const latest=card.versions?.findLast(v=>v.media)?.media;
  const take=currentTakeSource(card);
  add(take);
  if(!take || take===latest?.url || take===latest?.path){add(latest?.rel);add(latest?.path);add(latest?.url);}
  add(card.mediaUrl);add(card.localAbsPath);add(card.localPath);add(card.video?.path);add(card.video?.url);
  add(card.diskPath);add(card.url);add(card.thumb);
  if(root && /^[a-f0-9]{64}\.png$/i.test(card.coverFile||''))add(root+'/.dw_covers/'+card.coverFile);
  return [...sources];
}
function cardMediaKind(src){
  if(/^(?:data:video\/)|\.(?:mp4|mov|m4v|webm)(?:[?#]|$)/i.test(src))return 'video';
  if(/^(?:data:audio\/)|\.(?:wav|mp3|m4a|aac|ogg)(?:[?#]|$)/i.test(src))return 'audio';
  return 'image';
}
function showLightboxMedia(host,card,small=false){
  if(!card || host.dataset.showingCard===card.id)return;
  host.dataset.showingCard=card.id;
  const urls=cardMediaSources(card);
  const caption=small?document.createElement('span'):null;
  if(caption){caption.className='lb-caption';caption.textContent=card.title||card.id;}
  function paint(i){
    if(host.dataset.showingCard!==card.id)return;
    const url=urls[i];
    const kind=cardMediaKind(url||'');
    const node=url?document.createElement(kind==='image'?'img':kind):document.createElement('span');
    host.replaceChildren(node);
    if(caption)host.append(caption);
    if(!url){node.className='lb-empty';node.textContent=urls.length?'素材文件缺失':'暂无预览';return;}
    node.className='mthumb '+(kind==='video'?'dw-lb-vid303':'dw-lb-img303');
    node.draggable=false;
    node.addEventListener('error',()=>{if(node.parentNode===host)paint(i+1);},{once:true});
    if(kind==='image'){node.alt=card.title||'';if(small)node.loading='lazy';}
    else{node.preload='metadata';node.playsInline=true;node.muted=small;node.controls=!small && kind==='audio';}
    node.src=url;
  }
  paint(0);
}

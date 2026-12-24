/*
 * 导演工作台 · Director Workbench (DWB)
 * Copyright (c) 2026 二次元bug
 * Repository: https://github.com/Jackiepph/director-workbench
 * License: PolyForm-Noncommercial-1.0.0 (Non-Commercial Open Source)
 */
(() => {
  const transfers=new Map();
  const key=(project,site)=>JSON.stringify([project.id,site.id]);
  const current=()=>{const p=curProject(),s=pfCur();return p && s && transfers.get(key(p,s));};
  window.externalCanvasBar=()=>{
    const item=current();
    if(!item)return '';
    return '<div class="pf-transfer"><span class="ell" role="status">'+esc(item.status||item.title)+' · '+item.urls.length+' 个素材</span><span class="sp1"></span>'+
      (item.prompt?'<button class="btn sm" data-act="pfCopyDraft">复制提示词</button>':'')+
      '<button class="btn sm pr" data-act="pfPlaceDraft" '+(item.busy?'disabled':'')+'>'+ (item.repair?'补连并续填提示词':item.sent?'再次投放':'放入当前画布')+'</button>'+
      '<button class="btn sm" data-act="pfDismissDraft" aria-label="收起本次发送" title="收起本次发送">×</button></div>';
  };
  function redraw(){
    const old=document.querySelector('.pf-transfer');
    if(old)old.outerHTML=externalCanvasBar();
    else document.querySelector('.pf-bar')?.insertAdjacentHTML('afterend',externalCanvasBar());
    window.__DW_notifyPlatformView?.();
  }
  window.prepareExternalCanvas=(project,site,refs,prompt,title,category,previz=false,repair=false)=>{
    if(project!==curProject() || !PLATFORMS.some(s=>s.id===site.id))throw Error('项目或目标网站已变更');
    const media=refs.map(ref=>ref.url).filter(Boolean);
    const urls=previz?media:[...new Set(media)];
    if(previz && urls.length!==refs.length)throw Error('请先核对每个参考编号对应的媒体文件');
    if(!urls.length && !prompt)throw Error('没有可发送的素材或提示词');
    if(transfers.get(key(project,site))?.busy)throw Error('该画布正在接收素材');
    const references=previz?refs.map(({name,token})=>({name,token})):undefined;
    const item={project,site,urls,references,prompt,title,category,previz,repair,busy:false,sent:false};
    transfers.set(key(project,site),item);
    if(S.stage!=='08'||S.view!=='stage'){PSTATE.cur=site.id;ACT.stage('08');}
    if(pfCur()?.id!==site.id)ACT.pfSel(site.id);
    redraw();
    return item;
  };
  ACT.pfCopyDraft=async()=>{const item=current();if(!item)return;try{await navigator.clipboard.writeText(item.prompt);toast('提示词已复制，可粘贴到画布文本框','ok');}catch(e){toast(e.message,'w');}};
  ACT.pfDismissDraft=()=>{const item=current();if(item&&!item.busy){transfers.delete(key(item.project,item.site));redraw();}};
  ACT.pfPlaceDraft=async()=>{
    const item=current();if(!item||item.busy)return;
    item.busy=true;item.status='正在投放';redraw();
    try{
      const result=await dwDesktop.externalCanvasDrop({site:item.site.id,project:cardStoreProject(item.project),urls:item.urls,references:item.references,prompt:item.prompt,category:item.category,previz:item.previz,repair:item.repair});
      if(!result.ok)throw Error(result.error);
      item.sent=true;item.status=result.status||'已投放，请查看画布';
      if(item.previz && /^(?:jimeng\.jianying\.com|(?:www\.)?mitangtv\.com)$/.test(new URL(item.site.url).hostname) && /请核对并补齐|尚缺|位置待核对/.test(item.status))item.repair=true;
    }catch(e){item.status=e.message;toast(e.message,'w');}
    finally{item.busy=false;if(current()===item)redraw();}
  };
  ACT.pfStageMaterials=()=>{
    const project=curProject(),site=pfCur();if(!project||!site)return;
    const stages=STAGES.filter(s=>s.k!=='08' && project.boards[s.k]);
    const kinds={image:'图片',video:'视频',audio:'音频'};
    const m=modal('环节素材 <small class="pf-picker-sub">投放到外部平台</small>',
      '<div class="pf-picker-controls"><label>环节<select aria-label="素材环节" data-material-stage>'+stages.map(s=>'<option value="'+esc(s.k)+'">'+esc(s.k+' '+s.n)+'</option>').join('')+'</select></label>'+
      '<label class="pf-picker-search">搜索<input type="search" data-material-search placeholder="卡片名称" aria-label="搜索卡片名称"></label>'+
      '<div class="pf-kind-chips" role="radiogroup" aria-label="素材类型" data-material-kind>'+[['','全部'],...Object.entries(kinds)].map(([k,n],i)=>
        '<label><input type="radio" name="pf-material-kind" value="'+k+'"'+(i?'':' checked')+'><span>'+n+'</span></label>').join('')+'</div></div>'+
      '<div class="pf-picker-meta" data-material-meta></div><div class="pf-materials"></div>',
      '<span class="pf-picker-summary"><b data-material-count></b><span class="pf-picker-target">目标平台 · <strong></strong></span></span><span class="sp1"></span>'+
      '<button class="btn" data-material-clear disabled>清空</button><button class="btn" data-act="closeModal">取消</button><button class="btn pr" data-place-materials disabled>放入当前画布</button>','pf-picker');
    const stage=m.querySelector('[data-material-stage]'),search=m.querySelector('[data-material-search]'),list=m.querySelector('.pf-materials');
    const selected=new Map(),send=m.querySelector('[data-place-materials]'),clear=m.querySelector('[data-material-clear]');
    const kindFilter=m.querySelector('[data-material-kind]'),kindValue=()=>kindFilter.querySelector(':checked')?.value||'';
    m.querySelector('.pf-picker-target strong').textContent=site.name;
    send.title='放入「'+site.name+'」当前打开的画布';
    stage.value=stages.some(s=>s.k==='04')?'04':stages[0]?.k||'';
    function count(){
      const other=[...selected.values()].filter(item=>item.stage!==stage.value).length;
      m.querySelector('[data-material-count]').textContent='已选 '+selected.size+' 项'+(other?'（其它环节 '+other+'）':'');
      send.disabled=!selected.size;clear.disabled=!selected.size;
      for(const box of list.querySelectorAll('[data-group-all]')){
        const ids=box.dataset.groupAll.split('\n').filter(Boolean),on=ids.filter(id=>selected.has(id)).length;
        box.checked=!!ids.length && on===ids.length;box.indeterminate=on>0 && on<ids.length;
      }
    }
    function tile(card,id,url,kind){
      const label=document.createElement('label');
      label.className='pf-material';label.title=card.title||id;
      label.innerHTML='<input type="checkbox"><span class="pf-material-preview"></span><span class="pf-material-copy"><strong></strong><small></small></span>';
      const check=label.querySelector('input'),preview=label.querySelector('.pf-material-preview');
      check.setAttribute('aria-label',label.title);
      label.querySelector('strong').textContent=label.title;
      const missing=text=>{
        label.classList.add('missing');check.disabled=true;check.checked=false;
        if(selected.delete(id))count();
        preview.replaceChildren();preview.append(Object.assign(document.createElement('span'),{textContent:text}));
        label.querySelector('small').textContent='无法投放';
      };
      if(!url){missing('缺图');label.title+=' · 素材未保存到本地';return label;}
      check.checked=selected.has(id);
      check.onchange=()=>{if(check.checked)selected.set(id,{url,name:card.title,stage:stage.value});else selected.delete(id);count();};
      label.querySelector('small').textContent=[kinds[kind],ver(card)].filter(Boolean).join(' · ');
      if(kind==='image'){
        const img=document.createElement('img');
        img.alt='';img.loading='lazy';img.decoding='async';
        img.onerror=()=>missing('文件缺失');
        preview.append(img);img.src=url;
      }else{preview.classList.add(kind);preview.innerHTML=ic(kind==='video'?'film':'wave',22)+'<span>'+kinds[kind]+'</span>';}
      return label;
    }
    function paint(){
      const board=BOARDS[project.boards[stage.value]];
      const query=search.value.trim().toLowerCase(),kind=kindValue();
      const fragment=document.createDocumentFragment();
      let shown=0,total=0;
      for(const group of board?.groups||[]){
        const grid=document.createElement('div');
        grid.className='pf-material-group';
        const ids=[];
        for(const id of group.order){
          const card=CARDS[id];
          if(!card)continue;
          const sources=cardMediaSources(card,project);
          if(!sources.length)continue;
          total++;
          const url=sources.find(u=>u.startsWith('file:'));
          const type=cardMediaKind(url||sources[0]);
          if(!String(card.title||id).toLowerCase().includes(query) || kind && type!==kind)continue;
          grid.append(tile(card,id,url,type));
          if(url)ids.push(id);
        }
        if(!grid.childElementCount)continue;
        shown+=grid.childElementCount;
        const heading=document.createElement('h4');
        heading.innerHTML='<label class="pf-group-all"><input type="checkbox" aria-label="全选本组"><span></span></label><small></small>';
        heading.querySelector('span').textContent=group.label||group.name||group.title||stage.selectedOptions[0]?.textContent||'素材';
        heading.querySelector('small').textContent=grid.childElementCount+' 项';
        const all=heading.querySelector('input');
        all.dataset.groupAll=ids.join('\n');all.disabled=!ids.length;
        all.onchange=()=>{
          for(const label of grid.querySelectorAll('.pf-material:not(.missing) input')){
            if(label.checked!==all.checked){label.checked=all.checked;label.onchange();}
          }
        };
        const section=document.createElement('section');
        section.append(heading,grid);
        fragment.append(section);
      }
      list.replaceChildren(fragment);
      m.querySelector('[data-material-meta]').textContent=total?'显示 '+shown+' / '+total+' 个素材':'';
      if(!list.children.length){
        const empty=document.createElement('div');empty.className='pf-materials-empty';
        empty.textContent=total?'没有符合筛选条件的素材':'当前环节没有素材';
        list.append(empty);
      }
      count();
    }
    stage.onchange=paint;kindFilter.onchange=paint;search.oninput=paint;paint();
    clear.onclick=()=>{selected.clear();for(const box of list.querySelectorAll('.pf-material input'))box.checked=false;count();};
    send.onclick=async()=>{
      try{prepareExternalCanvas(project,site,[...selected.values()],'','环节素材');closeModal();await ACT.pfPlaceDraft();}
      catch(e){toast(e.message,'w');}
    };
  };
  // The tray lists the inbox folder; resync on every return to 08 and after each download settles.
  const stageBefore=ACT.stage;
  ACT.stage=Object.assign(function(k){const result=stageBefore.apply(this,arguments);if(k==='08')window.__DW330_sync?.({rerender:false});return result;},stageBefore);
  window.dwDesktop?.onDownload?.(()=>setTimeout(()=>window.__DW330_sync?.({rerender:false}),0));
  window.dwDesktop?.onDownloadState?.(info=>{
    if(info.state==='started')toast('正在下载 '+info.name+(info.targetShot?'':' · 完成后进入待分配'),'ok');
    if(info.state==='failed'){
      toast('下载未完成：'+info.name+'（'+info.reason+'），已清理残缺文件，请在网页中重新下载','w');
      window.__DW330_sync?.({rerender:false});
    }
  });
})();

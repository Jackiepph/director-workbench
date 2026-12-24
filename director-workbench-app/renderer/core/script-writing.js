/*
 * 导演工作台 · Director Workbench (DWB)
 * Copyright (c) 2026 二次元bug
 * Repository: https://github.com/Jackiepph/director-workbench
 * License: PolyForm-Noncommercial-1.0.0 (Non-Commercial Open Source)
 */
/* 剧本工作区与当前项目的分镜表。 */
function markShotTableEdited(project){
  project.shotTableEdited=true;
  window.shotTableTools?.changed(project);
  if(!window.dwDesktop?.cardsSave) return;
  Promise.resolve(window.__DW551_loading?.()).then(()=>window.saveCardSnapshot(project))
    .catch(error=>toast('分镜头脚本保存失败：'+error.message,'w'));
}

(function(){
  function selectedText(){
    const area=document.querySelector('.scr-body');
    if(!area) return '';
    const textarea=area.querySelector('#scr_ta');
    if(textarea && textarea.selectionEnd>textarea.selectionStart)
      return textarea.value.slice(textarea.selectionStart,textarea.selectionEnd);
    const selection=window.getSelection();
    if(!selection.rangeCount || selection.isCollapsed || !area.contains(selection.anchorNode) || !area.contains(selection.focusNode)) return '';
    const range=selection.getRangeAt(0);
    const view=area.querySelector('#fx_view');
    if(!view) return selection.toString().trim();
    const parts=[];
    for(const line of view.querySelectorAll('.fx-l .tx')){
      if(!range.intersectsNode(line)) continue;
      const local=document.createRange();
      local.selectNodeContents(line);
      if(line.contains(range.startContainer)) local.setStart(range.startContainer,range.startOffset);
      if(line.contains(range.endContainer)) local.setEnd(range.endContainer,range.endOffset);
      const fragment=local.cloneContents();
      fragment.querySelectorAll('.fx-links,.fx-no').forEach(node=>node.remove());
      parts.push(fragment.textContent.replaceAll('\u00a0',' '));
    }
    return parts.join('\n').trim();
  }
  const captures=new WeakMap();
  document.addEventListener('pointerdown',event=>{
    const button=event.target.closest('.scr-bar [data-act="scriptNotes"],.scr-bar [data-act="scriptAskAgent"]');
    if(button && event.button===0){
      captures.set(button,scriptAnnotations.capture() || {quote:selectedText()});
      event.preventDefault();
    }
  },true);
  function context(action){
    const P=curProject();
    if(!P || S.stage!=='02') return null;
    const button=document.querySelector('.scr-bar [data-act="'+action+'"]');
    const selection=captures.get(button) ?? scriptAnnotations.capture() ?? {quote:selectedText()};
    if(button) captures.delete(button);
    const version=scrCur(P).v.v.toUpperCase()+(S.scrEdit?' 草稿':'');
    return {P,version,...selection};
  }
  function quoteHTML(quote){
    return quote?'<blockquote class="writing-quote">'+esc(quote)+'</blockquote>':'';
  }

  // Keep the notebook and its draft alive while the surrounding workbench refreshes.
  const notebooks=new WeakMap();
  function session(ctx){
    let versions=notebooks.get(ctx.P);
    if(!versions){versions=new Map();notebooks.set(ctx.P,versions);}
    const version=ctx.version.split(' ')[0];
    if(!versions.has(version))versions.set(version,makeNotebook(ctx.P));
    return versions.get(version);
  }
  function makeNotebook(P){
    const project=cardStoreProject(P);
    const el=document.createElement('aside');
    el.className='script-notebook';el.setAttribute('aria-label','创作笔记');
    el.innerHTML='<header class="notebook-head"><h3>创作笔记</h3><button class="btn sm writing-new" title="新增笔记">＋ 笔记</button><button class="btn sm notebook-close" title="收起笔记分栏" aria-label="收起笔记分栏">'+ic('x')+'</button></header>'+
      '<div class="notebook-form" hidden><div class="notebook-form-head"><b class="writing-label"></b><select class="note-priority" aria-label="笔记重要程度"><option value="normal">一般</option><option value="attention">关注</option><option value="important">重要</option></select></div><div class="writing-source"></div><textarea class="writing-input" rows="3" aria-label="笔记内容" placeholder="写下修改想法或待办…"></textarea><div class="notebook-actions"><button class="btn sm writing-cancel">取消</button><button class="btn sm pr writing-save">保存笔记</button></div></div>'+
      '<div class="writing-error" role="status"></div><div class="writing-list"></div>';
    const get=selector=>el.querySelector(selector);
    const form=get('.notebook-form'),input=get('.writing-input'),priority=get('.note-priority'),list=get('.writing-list'),status=get('.writing-error');
    const folded=new Set();
    let notes=[],editing=null,source=null,busy=false,loaded=false,selected=null,pending=null;
    const model={el,open:false,load,compose,highlight,close};
    function close(){
      model.open=false;el.remove();syncNotebook();
      document.querySelector('.scr-bar [data-act="scriptNotes"]')?.focus({preventScroll:true});
    }
    get('.notebook-close').onclick=close;
    function renderList(){
      const pos=list.scrollTop;
      const groups=['important','attention','normal'].map(key=>{
        const rows=notes.filter(n=>(n.priority||'normal')===key);
        if(!rows.length)return '';
        const items=rows.map(n=>'<article data-note="'+esc(n.id)+'"'+(selected===n.id?' class="chosen"':'')+'><header><span>'+esc(n.version)+' · '+esc(new Date(n.at).toLocaleDateString())+'</span><button class="btn sm" data-edit title="编辑笔记" aria-label="编辑笔记">'+ic('note')+'</button><button class="btn sm" data-remove title="删除笔记" aria-label="删除笔记">'+ic('x')+'</button></header>'+(n.quote?'<button class="note-excerpt" data-locate title="定位到剧本原文">'+esc(n.quote)+'</button>':'')+'<p>'+esc(n.body)+'</p></article>').join('');
        return '<details data-priority="'+key+'"'+(folded.has(key)?'':' open')+'><summary><i class="note-level '+key+'"></i>'+scriptAnnotations.levels[key]+'<span>'+rows.length+'</span></summary>'+items+'</details>';
      }).join('');
      list.innerHTML=groups || (loaded?'<p class="dim">暂无笔记</p>':'');
      list.scrollTop=pos;
    }
    list.addEventListener('toggle',e=>{
      const d=e.target;if(d.matches('details') && list.contains(d)){if(d.open)folded.delete(d.dataset.priority);else folded.add(d.dataset.priority);}
    },true);
    function highlight(id){
      selected=id;const row=Array.from(list.querySelectorAll('[data-note]')).find(a=>a.dataset.note===id);
      if(!row)return;
      list.querySelector('.chosen')?.classList.remove('chosen');row.classList.add('chosen');
      row.closest('details').open=true;row.scrollIntoView({block:'nearest'});
    }
    function canReplace(){
      return form.hidden || (input.value===(editing?.body||'') && priority.value===(editing?.priority||'normal')) || confirm('放弃这条笔记尚未保存的修改？');
    }
    function compose(ctx,note=null){
      if(busy || !canReplace())return;
      editing=note;source=ctx;form.hidden=false;
      get('.writing-label').textContent=(note?'编辑 · ':'新笔记 · ')+(note?.version||ctx.version);
      get('.writing-source').innerHTML=quoteHTML(note?note.quote:ctx.quote);
      input.value=note?.body||'';priority.value=note?.priority||'normal';
      status.textContent='';input.focus({preventScroll:true});
    }
    async function request(action,fields={}){
      const result=await window.dwDesktop?.scriptNotes?.({project,action,...fields});
      if(!result?.ok)throw Error(result?.error||'无法读取项目笔记');
      notes=result.notes;loaded=true;scriptAnnotations.update(P,notes);renderList();
    }
    async function work(fn){
      if(busy)return;
      busy=true;list.inert=true;form.inert=true;get('.writing-save').disabled=true;status.textContent='';
      try{await fn();}catch(e){status.textContent=e.message;}
      finally{busy=false;list.inert=false;form.inert=false;get('.writing-save').disabled=false;}
    }
    function load(){
      if(!pending)pending=work(()=>request('list')).finally(()=>{pending=null;});
      return pending;
    }
    list.onclick=e=>{
      const row=e.target.closest('[data-note]');if(!row)return;
      const note=notes.find(n=>n.id===row.dataset.note);if(!note)return;
      if(e.target.closest('[data-edit]'))compose(context('scriptNotes'),note);
      else if(e.target.closest('[data-remove]')){
        if(confirm('删除这条创作笔记？'))work(async()=>{
          await request('delete',{id:note.id,previous:note.body});
          if(editing?.id===note.id){editing=null;form.hidden=true;}
        });
      }else if(e.target.closest('[data-locate]')){
        highlight(note.id);if(!scriptAnnotations.locateNote(note))status.textContent='当前剧本中找不到这段原文 · '+note.version;
      }
    };
    get('.writing-new').onpointerdown=e=>e.preventDefault();
    get('.writing-new').onclick=()=>compose(context('scriptNotes'));
    get('.writing-cancel').onclick=()=>{form.hidden=true;editing=null;status.textContent='';};
    get('.writing-save').onclick=()=>work(async()=>{
      if(!input.value.trim())throw Error('请先填写笔记');
      const known=new Set(notes.map(n=>n.id));
      if(editing)await request('update',{id:editing.id,previous:editing.body,previousPriority:editing.priority||'normal',body:input.value,priority:priority.value});
      else await request('add',{version:source.version,quote:source.quote,anchor:source.anchor,body:input.value,priority:priority.value});
      const id=editing?.id||notes.find(n=>!known.has(n.id))?.id;
      form.hidden=true;editing=null;if(id)highlight(id);status.textContent='已保存到当前项目';
    });
    model.editById=(id,ctx)=>{const n=notes.find(n=>n.id===id);if(n){highlight(id);compose(ctx,n);}};
    return model;
  }
  function activeNotebook(){
    const P=curProject();
    if(S.screen!=='main' || S.view!=='stage' || S.stage!=='02' || !P || !document.querySelector('.script-spread'))return null;
    return notebooks.get(P)?.get(scrCur(P).v.v.toUpperCase());
  }
  function syncNotebook(){
    const book=activeNotebook(),spread=document.querySelector('.script-spread');
    if(!spread)return;
    const open=!!book?.open;
    spread.classList.toggle('with-notes',open);
    document.querySelector('.scr-bar [data-act="scriptNotes"]')?.setAttribute('aria-pressed',String(open));
    const previous=spread.querySelector('.script-notebook');
    if(previous && (!open || previous!==book.el))previous.remove();
    if(open && book.el.parentElement!==spread)spread.append(book.el);
  }
  window.scriptNotebook={sync:syncNotebook,async reveal(id){
    const ctx=context('scriptNotes');if(!ctx)return;
    const book=session(ctx);
    if(!book.open){
      book.open=true;syncNotebook();await book.load();
    }
    if(book.open && activeNotebook()===book)book.highlight(id);
  }};
  ACT.scriptNotes=async function(noteId,source){
    const fromSelection=!!source?.P;
    const ctx=fromSelection?source:context('scriptNotes');if(!ctx)return;
    const book=session(ctx);
    if(book.open && !fromSelection && !noteId){book.close();return;}
    book.open=true;syncNotebook();
    await book.load();
    if(!book.open || activeNotebook()!==book)return;
    if(noteId)book.editById(noteId,ctx);
    else if(fromSelection)book.compose(ctx);
  };

  ACT.scriptAskAgent=function(source){
    const ctx=source?.P?source:context('scriptAskAgent');
    if(!ctx) return;
    if(!ctx.quote) return toast('请先在剧本正文中选中要讨论的文字','w');
    const m=modal('引用剧本到当前环节','<label class="f">'+esc(ctx.version)+'</label>'+quoteHTML(ctx.quote)+'<label class="f">给 Agent 的提示</label><textarea class="writing-input" rows="3" placeholder="例如：这段对白怎样更符合人物的语气？"></textarea><div class="writing-error" role="status"></div>',
      '<span class="sp1"></span><button class="btn pr writing-attach">发送到当前环节</button>');
    const prompt=m.querySelector('textarea');
    prompt.focus();
    m.querySelector('.writing-attach').onclick=()=>{
      if(!prompt.value.trim()){ prompt.focus(); return; }
      if(ctx.P!==curProject() || S.stage!=='02') return;
      const draft=S.agentScope==='stage' ? document.querySelector('#ad_in')?.value : '';
      if(S.wsMode!=='agent') ACT.wsAgent();
      if(S.agentRightTab!=='agent') ACT.agentRightTab('agent');
      if(S.agentScope!=='stage') ACT.agentScope('stage');
      const composer=document.querySelector('#ad_in');
      if(!composer){ m.querySelector('.writing-error').textContent='当前环节对话尚未就绪，请重试'; return; }
      const message=prompt.value.trim()+'\n\n【'+ctx.P.title+' · 02 剧本 · '+ctx.version+'】\n'+ctx.quote;
      composer.value=message;
      m.querySelector('.writing-attach').disabled=true;
      const sent=ACT.agentSend();
      m.remove();
      if(draft && !composer.value) composer.value=draft;
      Promise.resolve(sent).catch(error=>toast('发送失败：'+error.message,'w'));
    };
  };
  let menu=null;
  function dismiss(){menu?.remove();menu=null;}
  function inScript(){
    return S.screen==='main' && S.view==='stage' && S.stage==='02' && !document.querySelector('#modals .mask');
  }
  function launch(action,ctx){
    dismiss();
    if(!inScript() || curProject()!==ctx.P || ctx.version!==context('scriptNotes').version)return;
    if(action==='note')ACT.scriptNotes(null,ctx);else ACT.scriptAskAgent(ctx);
  }
  document.addEventListener('contextmenu',event=>{
    if(!inScript() || !event.target.closest('#scr_ed,#scr_ta,#fx_view') || event.target.closest('.fx-links'))return;
    const ctx=context('scriptNotes');
    if(!ctx?.quote)return;
    event.preventDefault();event.stopPropagation();dismiss();
    menu=document.createElement('div');menu.className='script-context-menu';menu.setAttribute('role','menu');
    menu.innerHTML='<button role="menuitem" data-choice="note">创作笔记<kbd>Ctrl+Alt+M</kbd></button><button role="menuitem" data-choice="agent">Agent 协作<kbd>Ctrl+Alt+J</kbd></button><button role="menuitem" data-choice="copy">复制原文<kbd>Ctrl+C</kbd></button>';
    menu.onpointerdown=e=>e.preventDefault();
    menu.onclick=e=>{
      const choice=e.target.closest('button')?.dataset.choice;
      if(choice==='copy'){navigator.clipboard.writeText(ctx.quote).catch(()=>toast('复制失败','w'));dismiss();}
      else if(choice)launch(choice,ctx);
    };
    const box=getSelection()?.rangeCount?getSelection().getRangeAt(0).getBoundingClientRect():null;
    document.body.append(menu);
    menu.style.left=Math.max(4,Math.min(event.clientX||box?.left||0,innerWidth-menu.offsetWidth-4))+'px';
    menu.style.top=Math.max(4,Math.min(event.clientY||box?.bottom||0,innerHeight-menu.offsetHeight-4))+'px';
    if(!event.clientX && !event.clientY)menu.firstChild.focus();
  },true);
  document.addEventListener('pointerdown',e=>{if(menu && !menu.contains(e.target))dismiss();},true);
  document.addEventListener('scroll',e=>{if(menu && !menu.contains(e.target))dismiss();},true);
  window.addEventListener('blur',dismiss);
  window.addEventListener('keydown',e=>{
    if(menu && e.key==='Escape'){e.preventDefault();e.stopImmediatePropagation();dismiss();return;}
    if(!inScript() || e.isComposing || e.repeat || !e.ctrlKey || !e.altKey || e.shiftKey || e.getModifierState('AltGraph'))return;
    if(!['KeyM','KeyJ'].includes(e.code))return;
    if(e.target.closest('input,textarea,[contenteditable=true]') && !e.target.closest('.scr-body'))return;
    const ctx=context('scriptNotes');
    if(!ctx || (!ctx.quote && !e.target.closest('.scr-body')))return;
    e.preventDefault();e.stopImmediatePropagation();
    launch(e.code==='KeyM'?'note':'agent',ctx);
  },true);
})();

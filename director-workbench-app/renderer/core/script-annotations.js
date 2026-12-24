/*
 * 导演工作台 · Director Workbench (DWB)
 * Copyright (c) 2026 二次元bug
 * Repository: https://github.com/Jackiepph/director-workbench
 * License: PolyForm-Noncommercial-1.0.0 (Non-Commercial Open Source)
 */
/* The overlay is outside the editable document so annotations never enter Fountain text or undo history. */
window.scriptAnnotations=(()=>{
  const defaults={line:'dashed',color:'#91a9bc',visible:true};
  const settingsKey='dw_script_annotation_style';
  let style={...defaults};
  try{Object.assign(style,JSON.parse(localStorage.getItem(settingsKey)||'{}'));}catch{}
  const levels={normal:'一般',attention:'关注',important:'重要'};
  const priority=n=>Object.hasOwn(levels,n.priority)?n.priority:'normal';
  const currentVersion=()=>scrCur(curProject()).v.v.toUpperCase();
  let root=null,owner=null,version='',notes=[],layer=null,frame=0,revision=0,tip=null;
  const resize=new ResizeObserver(schedule);
  const changes=new MutationObserver(schedule);

  function documentIndex(el){
    const spans=[];
    let text='';
    function walk(n){
      if(n.nodeType===Node.TEXT_NODE){
        const value=n.data.replaceAll('\u00a0',' ');
        if(value){spans.push({node:n,start:text.length,end:text.length+value.length});text+=value;}
      }else if(n.nodeType===Node.ELEMENT_NODE && !n.matches('.ln,.fx-links,.fx-no')){
        if(n.tagName==='BR'){if(n.nextSibling)text+='\n';return;}
        for(const child of n.childNodes) walk(child);
      }
    }
    for(const child of el.childNodes){
      if(child.previousSibling && (child.nodeType===1 && child.matches('div,p') || child.previousElementSibling?.matches('div,p'))) text+='\n';
      walk(child);
    }
    return {text,spans};
  }
  function capture(){
    const el=document.querySelector('#scr_ed,#fx_view');
    const sel=getSelection();
    if(!el || !sel.rangeCount || sel.isCollapsed || !el.contains(sel.anchorNode) || !el.contains(sel.focusNode))return null;
    const range=sel.getRangeAt(0),{text,spans}=documentIndex(el);
    let start=null,end=0;
    for(const s of spans){
      if(!range.intersectsNode(s.node))continue;
      const a=s.start+(range.startContainer===s.node?range.startOffset:0);
      const b=range.endContainer===s.node?s.start+range.endOffset:s.end;
      if(a<b){if(start===null)start=a;end=b;}
    }
    if(start===null)return null;
    const quote=text.slice(start,end);
    if(!quote.trim())return null;
    return {quote,anchor:{start,before:text.slice(Math.max(0,start-48),start),after:text.slice(end,end+48)}};
  }
  function locate(text,n){
    if(!n.quote)return -1;
    let best=-1,bestScore=-1,ties=0,hits=0;
    const a=n.anchor;
    for(let i=text.indexOf(n.quote);i>=0;i=text.indexOf(n.quote,i+1)){
      hits++;
      let left=0,right=0;
      if(a){
        while(left<(a.before||'').length && text[i-1-left]===a.before[a.before.length-1-left])left++;
        while(right<(a.after||'').length && text[i+n.quote.length+right]===a.after[right])right++;
      }
      const score=(left+right)*2+(a?.start===i?1:0);
      if(score>bestScore){best=i;bestScore=score;ties=1;}else if(score===bestScore)ties++;
    }
    return hits===1 || (ties===1 && bestScore>0)?best:-1;
  }
  function removeTip(){tip?.remove();tip=null;}
  document.addEventListener('scroll',removeTip,true);
  function tooltip(button,items){
    removeTip();
    tip=document.createElement('div');tip.className='script-note-tooltip';tip.setAttribute('role','tooltip');
    tip.textContent=items.map(n=>levels[priority(n)]+' · '+n.body).join('\n\n');
    document.body.append(tip);
    const b=button.getBoundingClientRect(),t=tip.getBoundingClientRect();
    tip.style.left=Math.max(8,Math.min(b.left-t.width-6,innerWidth-t.width-8))+'px';
    tip.style.top=Math.max(8,Math.min(b.top,innerHeight-t.height-8))+'px';
  }
  function reveal(group){
    removeTip();window.scriptNotebook.reveal(group[0].id);
  }
  function schedule(){if(!frame)frame=requestAnimationFrame(()=>{frame=0;draw();});}
  function draw(){
    removeTip();
    if(!root?.isConnected || !layer?.isConnected)return;
    const fragment=document.createDocumentFragment();
    const currentNumber=Number(version.replace(/^v/i,''));
    const applicable=style.visible?notes.filter(n=>{
      const original=/^v(\d+)\b/i.exec(n.version||'');
      return n.quote && original && Number(original[1])<=currentNumber;
    }):[];
    if(!applicable.length){layer.replaceChildren();return;}
    const {text,spans}=documentIndex(root),origin=layer.getBoundingClientRect(),bounds=root.getBoundingClientRect(),groups=[];
    for(const n of applicable){
      const start=locate(text,n);
      if(start<0)continue;
      const end=start+n.quote.length;
      let last=null;
      for(const s of spans){
        if(s.end<=start)continue;
        if(s.start>=end)break;
        const range=document.createRange();
        range.setStart(s.node,Math.max(0,start-s.start));
        range.setEnd(s.node,Math.min(s.end,end)-s.start);
        for(const rect of range.getClientRects()){
          if(!rect.width || !rect.height)continue;
          const line=document.createElement('i');
          line.className='script-note-line';
          line.style.cssText='left:'+(rect.left-origin.left)+'px;top:'+(rect.bottom-origin.top-1)+'px;width:'+rect.width+'px';
          fragment.append(line);last=rect;
        }
      }
      if(!last)continue;
      const y=(last.top+last.bottom)/2-origin.top;
      let group=groups.find(g=>Math.abs(g.y-y)<8);
      if(!group){group={y,items:[]};groups.push(group);}
      group.items.push(n);
    }
    for(const group of groups){
      const items=group.items;
      const button=document.createElement('button');button.type='button';
      const highest=['important','attention','normal'].find(key=>items.some(n=>priority(n)===key));
      button.className='script-note-dot '+highest;
      button.setAttribute('aria-label',levels[highest]+'笔记 · '+items.map(n=>n.body).join(' / '));
      button.style.top=(group.y-9)+'px';
      button.style.left=Math.max(0,Math.min(origin.width-20,bounds.right-origin.left+3))+'px';
      button.onpointerenter=button.onfocus=()=>tooltip(button,items);
      button.onpointerleave=button.onblur=removeTip;
      button.onclick=()=>reveal(items);
      fragment.append(button);
    }
    layer.style.setProperty('--note-line-style',style.line);
    layer.style.setProperty('--note-line-color',style.color);
    layer.replaceChildren(fragment);
  }
  async function fetchNotes(P){
    const token=++revision;
    try{
      const result=await window.dwDesktop?.scriptNotes?.({project:cardStoreProject(P),action:'list'});
      if(token===revision && owner===P && result?.ok){notes=result.notes;schedule();}
    }catch(e){console.warn('读取剧本批注失败',e);}
  }
  function sync(){
    const el=S.stage==='02' && S.screen==='main' && S.view==='stage'?document.querySelector('#scr_ed,#fx_view'):null;
    const P=el?curProject():null,v=P?currentVersion():'';
    if(el!==root || P!==owner || version!==v){
      resize.disconnect();changes.disconnect();layer?.remove();removeTip();layer=null;
      const reload=owner!==P;
      owner=P;version=v;root=el;
      if(el){
        layer=document.createElement('div');layer.className='script-note-layer';
        el.closest('.scr-body').append(layer);
        resize.observe(el);resize.observe(el.closest('.scr-body'));
        changes.observe(el,{subtree:true,childList:true,characterData:true});
        if(reload){notes=[];fetchNotes(P);}
        schedule();
      }
    }
  }
  function update(P,items){
    if(P===owner){revision++;notes=items;schedule();}
  }
  ACT.scriptNoteSettings=()=>{
    const m=modal('笔记设置','<label class="note-setting"><input type="checkbox" name="visible"> 显示正文批注</label><label class="note-setting">下划线样式<select name="line"><option value="dashed">虚线</option><option value="dotted">点线</option><option value="solid">实线</option></select></label><label class="note-setting">下划线颜色<input type="color" name="color"></label><div class="note-sample">这是一段有笔记的剧本原文。</div><div class="note-key">'+Object.entries(levels).map(([k,v])=>'<span><i class="note-level '+k+'"></i>'+v+'</span>').join('')+'</div>',
      '<span class="sp1"></span><button class="btn" data-act="closeModal">取消</button><button class="btn pr note-apply">保存设置</button>','sm');
    const visible=m.querySelector('[name=visible]'),line=m.querySelector('[name=line]'),color=m.querySelector('[name=color]'),sample=m.querySelector('.note-sample');
    visible.checked=style.visible;line.value=style.line;color.value=style.color;
    function preview(){sample.style.textDecoration=visible.checked?'underline '+line.value+' '+color.value:'none';}
    m.oninput=preview;preview();
    m.querySelector('.note-apply').onclick=()=>{
      style={visible:visible.checked,line:line.value,color:color.value};localStorage.setItem(settingsKey,JSON.stringify(style));m.remove();schedule();
    };
  };
  function locateNote(note){
    if(!root?.isConnected || !note.quote)return false;
    const {text,spans}=documentIndex(root),start=locate(text,note);
    if(start<0)return false;
    const hit=spans.find(s=>s.start<=start && s.end>start);
    if(!hit)return false;
    const range=document.createRange();
    range.setStart(hit.node,start-hit.start);range.setEnd(hit.node,Math.min(hit.node.length,start-hit.start+1));
    const body=root.closest('.scr-body'),rect=range.getBoundingClientRect();
    body.scrollTop+=rect.top-body.getBoundingClientRect().top-body.clientHeight/3;
    return true;
  }
  return {capture,update,sync,levels,locateNote};
})();
window.scriptAnnotations.sync();

/*
 * 导演工作台 · Director Workbench (DWB)
 * Copyright (c) 2026 二次元bug
 * Repository: https://github.com/Jackiepph/director-workbench
 * License: PolyForm-Noncommercial-1.0.0 (Non-Commercial Open Source)
 */
/* Keep the existing textarea as the graph editor's backing field. Both views use
   the same connected node IDs, including canvases saved before inline tags existed. */
window.mountCanvasPrompt=function(source,references){
  if(source.canvasEditor)return source.canvasEditor;
  const editor=document.createElement('div'),menu=document.createElement('div');
  editor.className='canvas-rich-prompt';editor.contentEditable='true';editor.spellcheck=false;
  editor.setAttribute('role','textbox');editor.setAttribute('aria-multiline','true');editor.setAttribute('aria-label','带素材引用的提示词');
  menu.className='canvas-ref-options';menu.hidden=true;source.after(editor,menu);source.hidden=true;
  let signature='',lastText=null,syncing=false,replaceRange=null;
  function chip(ref){
    const el=document.createElement('span');el.className='canvas-ref-tag';el.contentEditable='false';
    el.dataset.nodeId=ref.id;el.dataset.mention=ref.mention;el.title=ref.missing?'素材已断开连线':ref.token+' · '+ref.name;
    if(ref.missing)el.classList.add('missing');
    if(ref.thumb && ['image','api_image'].includes(ref.kind)){
      const img=document.createElement('img');img.alt='';img.draggable=false;img.src=ref.thumb;el.append(img);
    }
    el.append(document.createTextNode(ref.mention));return el;
  }
  function refresh(){
    const refs=references(),key=JSON.stringify(refs.map(r=>[r.id,r.mention,r.token,r.thumb,r.missing]));
    if(syncing || (lastText===source.value && signature===key))return;
    signature=key;lastText=source.value;
    editor.replaceChildren(...CanvasReferences.parts(source.value,refs,false,true).map(p=>typeof p==='string'?document.createTextNode(p):chip(p)));
  }
  function close(){menu.hidden=true;menu.replaceChildren();replaceRange=null;}
  function update(){
    // innerText preserves native paragraph and paste behavior. The tag's visible
    // name is also its portable representation in recipes and project storage.
    lastText=source.value=editor.innerText;
    syncing=true;try{source.dispatchEvent(new Event('input',{bubbles:true}));}finally{syncing=false;}
  }
  function insertRef(id){
    const ref=references().find(r=>r.id===id && !r.missing);if(!ref)return;
    const sel=getSelection(),range=replaceRange||((sel.rangeCount && editor.contains(sel.anchorNode))?sel.getRangeAt(0):null);
    editor.focus();
    if(range){sel.removeAllRanges();sel.addRange(range);}
    else{const end=document.createRange();end.selectNodeContents(editor);end.collapse(false);sel.removeAllRanges();sel.addRange(end);}
    close();document.execCommand('insertHTML',false,chip(ref).outerHTML);
  }
  function suggest(){
    close();const sel=getSelection(),anchor=sel.anchorNode;
    if(!sel.isCollapsed || anchor?.nodeType!==3 || !editor.contains(anchor)||anchor.parentElement.closest('.canvas-ref-tag'))return;
    const m=anchor.textContent.slice(0,sel.anchorOffset).match(/@([^@\s]*)$/u);if(!m)return;
    const choices=references().filter(r=>!r.missing && (r.mention.includes(m[1])||r.token.includes(m[1])));
    if(!choices.length)return;
    replaceRange=sel.getRangeAt(0).cloneRange();replaceRange.setStart(anchor,sel.anchorOffset-m[0].length);
    for(const ref of choices){
      const b=document.createElement('button');b.type='button';b.textContent=ref.token+' · '+ref.name;
      b.onmousedown=e=>e.preventDefault();b.onclick=()=>insertRef(ref.id);menu.append(b);
    }
    menu.hidden=false;
  }
  editor.addEventListener('input',e=>{update();if(!e.isComposing)suggest();});
  editor.addEventListener('compositionend',suggest);
  editor.addEventListener('paste',e=>{e.preventDefault();document.execCommand('insertText',false,e.clipboardData.getData('text/plain'));});
  editor.addEventListener('keydown',e=>{if(e.key==='Escape'&&!menu.hidden){e.stopPropagation();close();}});
  editor.addEventListener('blur',()=>{close();lastText=null;refresh();});
  editor.addEventListener('mousedown',e=>e.stopPropagation());
  source.addEventListener('input',refresh);
  source.canvasEditor={editor,refresh,insertRef,references};refresh();return source.canvasEditor;
};

/*
 * 导演工作台 · Director Workbench (DWB)
 * Copyright (c) 2026 二次元bug
 * Repository: https://github.com/Jackiepph/director-workbench
 * License: PolyForm-Noncommercial-1.0.0 (Non-Commercial Open Source)
 */
'use strict';
const CanvasReferences=require('../renderer/core/canvas-references');

// Read and operate the editor's rendered controls. Never modify a site's graph store.
function inspectEditor(command, options) {
  const selector='.react-flow__node[data-id],.vue-flow__node[data-id],[data-node-id],[aria-roledescription="Canvas node" i]';
  const nodes=[...document.querySelectorAll(selector)].filter(el=>!el.parentElement?.closest(selector));
  const idOf=el=>el.dataset.id||el.dataset.nodeId||el.id||el.getAttribute('aria-describedby')||el.querySelector('[id^="canvas-node-description-"]')?.id||'';
  const label=el=>[el.getAttribute('aria-label'),el.title,el.textContent].filter(Boolean).join(' ').trim();
  const key=el=>idOf(el);
  const center=el=>{
    if(!el)return null;
    const r=el.getBoundingClientRect(),x=r.left+r.width/2,y=r.top+r.height/2;
    const hit=document.elementFromPoint(x,y);
    return r.width && r.height && hit && el.contains(hit)?{x,y}:null;
  };
  // Canvas nodes can overlap after import. Find a point belonging to this specific node.
  const visibleNodePoint=el=>{
    if(!el)return null;
    const fractions=[.5,.2,.8,.06,.94];
    const grid=fractions.flatMap(fy=>fractions.map(fx=>[fx,fy]));
    for(const part of [el.querySelector('[data-node-title]'),el.querySelector('img'),el.querySelector('[role=img]'),el].filter(Boolean)){
      const r=part.getBoundingClientRect();
      for(const [fx,fy] of grid){
        const x=r.left+r.width*fx,y=r.top+r.height*fy,hit=document.elementFromPoint(x,y);
        if(hit && el.contains(hit) && !hit.closest('button,[role=menuitem],input,textarea'))return {x,y};
      }
    }
    return center(el);
  };
  if(command==='placement'){
    const area=document.querySelector('.react-flow__pane,.vue-flow__pane,canvas,[data-canvas]');
    if(!area)return null;
    const r=area.getBoundingClientRect();
    for(const [fx,fy] of [[.76,.43],[.65,.68],[.54,.32]]){
      const x=r.x+r.width*fx,y=r.y+r.height*fy,hit=document.elementFromPoint(x,y);
      if(hit && area.contains(hit) && !hit.closest(selector+',button,input,textarea') && getComputedStyle(hit).cursor==='crosshair')return {x,y};
    }
    return null;
  }
  if(command==='nodes')return nodes.map(el=>({
    id:key(el),selected:el.getAttribute('aria-selected')==='true'||el.classList.contains('selected'),names:[el.getAttribute('aria-label'),el.querySelector('img[alt]')?.alt,
      ...[...el.querySelectorAll('[title],input,[data-node-title]')].map(e=>e.title||e.value||e.textContent),
      ...el.innerText.split('\n')].filter(Boolean).map(s=>s.trim())
  })).filter(n=>n.id);
  if(command==='nativeEdge'){
    const source=nodes.find(el=>key(el)===options.source),target=nodes.find(el=>key(el)===options.target);
    const titleOf=el=>el?.matches('[aria-roledescription="Canvas node" i]')?el.getAttribute('aria-label'):el?.querySelector('[aria-roledescription="Canvas node" i]')?.getAttribute('aria-label');
    const from=titleOf(source),to=titleOf(target);
    if(!(from && to))return false;
    if(nodes.filter(n=>titleOf(n)===from).length!==1 || nodes.filter(n=>titleOf(n)===to).length!==1)return false;
    const name='Reference connection from '+from+' to '+to;
    // Count only new connections when the editor gives different nodes identical names.
    return [...document.querySelectorAll('[aria-roledescription="edge" i]')].filter(e=>e.getAttribute('aria-label')===name).length>(options.prior?.[name]||0);
  }
  if(command==='edgeNames'){
    const counts={};
    for(const e of document.querySelectorAll('[aria-roledescription="edge" i]')){
      const name=e.getAttribute('aria-label');if(name)counts[name]=(counts[name]||0)+1;
    }
    return counts;
  }
  if(command==='edges'){
    // React Flow keeps endpoints in the edge wrapper's state; read them so identically named nodes stay distinct.
    const endpoints=el=>{
      try{
        const key=Object.keys(el).find(k=>k.startsWith('__reactFiber'));
        for(let f=key&&el[key],depth=0;f&&depth<4;f=f.return,depth++){
          for(let h=f.memoizedState,i=0;h&&i<40;h=h.next,i++){
            const v=h.memoizedState;
            for(const c of [v,v?.[0],v?.current])if(c && typeof c==='object' && typeof c.source==='string' && typeof c.target==='string')return c;
          }
        }
      }catch{}
      return null;
    };
    return [...document.querySelectorAll('.react-flow__edge,.vue-flow__edge,[data-source][data-target],[aria-roledescription="Canvas edge" i],[aria-roledescription="edge" i]')].map(el=>{
      const known=endpoints(el);
      return [known?.source||el.dataset.source||el.getAttribute('data-source-node'),known?.target||el.dataset.target||el.getAttribute('data-target-node'),el.dataset.id||el.id||'',el.getAttribute('aria-label')||'',known?'identity':''];
    });
  }
  if(command==='saved'){
    const marks=[...document.querySelectorAll('output,span,div,p')].filter(e=>e.childElementCount===0 && e.getClientRects().length).map(e=>e.textContent.trim());
    return marks.some(t=>t==='已保存'||t==='已保存到云端')?'saved':marks.some(t=>/^(保存中|正在保存)/.test(t))?'saving':'unknown';
  }
  const node=nodes.find(el=>key(el)===options.id);
  if(command==='geometry'){
    const viewport=document.querySelector('.react-flow__viewport,.vue-flow__transformationpane');
    if(!viewport)return null;
    const root=viewport.closest('.react-flow,.vue-flow')||viewport.parentElement;
    const region=root.getBoundingClientRect(),origin=viewport.getBoundingClientRect(),scale=new DOMMatrix(getComputedStyle(viewport).transform).a||1;
    return {scale,originX:origin.x,originY:origin.y,left:Math.max(0,region.left),top:Math.max(0,region.top),right:Math.min(innerWidth,region.right),bottom:Math.min(innerHeight,region.bottom),
      nodes:nodes.map(el=>{const r=el.getBoundingClientRect();return {id:key(el),x:(r.x-origin.x)/scale,y:(r.y-origin.y)/scale,w:r.width/scale,h:r.height/scale};})};
  }
  if(command==='dragPoint')return visibleNodePoint(node);
  if(command==='background'){
    const pane=document.querySelector('.react-flow__pane,.vue-flow__pane');
    if(!pane)return null;
    const r=pane.getBoundingClientRect();
    for(const y of [.46,.67,.31,.79,.21])for(const x of [.53,.65,.4,.76,.28]){
      const point={x:r.left+r.width*x,y:r.top+r.height*y},hit=document.elementFromPoint(point.x,point.y);
      if(hit && pane.contains(hit) && !hit.closest(selector+',button,[role=button],[contenteditable=true]'))return point;
    }
    return null;
  }
  if(command==='fit'||command==='zoomOut'){
    const pattern=command==='fit'?/适应画布|适配视图|画布自适应|缩放至适合|Fit (?:view|to screen|all)/i:/缩小画布|^缩小$|Zoom out/i;
    const buttons=[...document.querySelectorAll('button,[role=button],[aria-label]')];
    return center(buttons.find(el=>[el.title,el.getAttribute('aria-label')].some(s=>pattern.test(s||'')) && center(el)));
  }
  if(['referenceMenu','pickCanvas','finishPicker','pickAsset','pickedCount','canCommit'].includes(command)){
    const exact=el=>[el.getAttribute('aria-label'),el.title,el.innerText?.trim()].filter(Boolean);
    const buttons=[...document.querySelectorAll('button,[role=button],[role=menuitem],[aria-haspopup=menu]')];
    const byName=name=>buttons.filter(el=>exact(el).includes(name) && center(el));
    if(command==='referenceMenu'){
      if(!node?.querySelector('[aria-label^="Create connected node before " i],[aria-label^="Create connected node after " i]'))return null;
      const add=byName('添加参考');return add.length===1?center(add[0]):null;
    }
    if(command==='pickCanvas')return center(byName('从画布选择').find(el=>el.closest('[role=menu]')));
    const finish=buttons.filter(el=>exact(el).some(s=>/^完成(?:\s*[（(]?\d+[）)]?)?$/.test(s)) && center(el) && /从画布选择/.test(el.closest('[role=group]')?.textContent||el.parentElement?.textContent||''));
    const controls=[...finish,...['完成选择','确认选择','结束选择','取消选择'].flatMap(byName)];
    if(!controls.length && !byName('回到节点').length)return null;
    if(command==='finishPicker')return center(controls[0]);
    if(command==='canCommit')return !!finish.length||byName('完成选择').length>0||byName('确认选择').length>0;
    if(command==='pickedCount'){
      const count=/从画布选择\s*(\d+)/.exec(finish[0]?.parentElement?.textContent||'');
      return count?Number(count[1]):0;
    }
    const targets=buttons.filter(el=>el!==node && !el.closest(selector) && !el.disabled &&
      el.getAttribute('aria-disabled')!=='true' && exact(el).some(s=>options.names.includes(s)));
    const sameId=targets.find(el=>[el,el.closest('[data-node-id]')].some(e=>e && (e.dataset.nodeId===options.id || e.dataset.id===options.id)));
    const tile=sameId||(!options.duplicate && targets.length===1 && targets[0]);
    if(tile && !center(tile) && tile.getClientRects().length)tile.scrollIntoView({block:'nearest',inline:'nearest'});
    return center(tile) || visibleNodePoint(node);
  }
  if(command==='center')return visibleNodePoint(node);
  if(command==='after' && node){
    const actions=[...node.querySelectorAll('button,[role=button],[role=menuitem]')];
    const after=actions.find(el=>/^(?:Create connected node after |创建后继节点|创建相连节点|添加关联节点)/i.test(el.getAttribute('aria-label')||el.title||''));
    return center(after);
  }
  if(command==='creator' || command==='type'){
    const types={image:['图片','图像','Image'],video:['视频','Video'],audio:['音频','Audio'],language:['文本','文字','Text']};
    const names=types[options.category]||[];
    const controls=command==='type'?'[role=menuitem],[role=option],[role=menu] button,[role=listbox] button':'button,[role=button]';
    for(const el of document.querySelectorAll(controls)){
      const labels=[el.getAttribute('aria-label'),el.title,el.innerText?.trim()].filter(Boolean);
      const match=names.some(n=>labels.some(s=>[n+'节点','添加'+n+'节点','创建'+n+'节点','Add '+n+' node','Create '+n+' node'].some(v=>v.toLowerCase()===s.toLowerCase())||
        ((command==='type'||el.closest('[role=toolbar],.canvas-toolbar')) && s.toLowerCase()===n.toLowerCase())));
      if(match && center(el))return center(el);
    }
    return null;
  }
  if(!node)return null;
  if(command==='mentionButton'){
    const matches=[...document.querySelectorAll('button,[role=button]')].filter(el=>[el.title,el.getAttribute('aria-label')].includes('引用参考') && el.getClientRects().length && !el.disabled);
    if(matches.length!==1)return null;
    const point=center(matches[0]);if(point)return point;
    matches[0].click();return {invoked:true};
  }
  const refLabels=el=>[el.innerText,el.textContent,el.getAttribute('aria-label'),el.title,...[...el.querySelectorAll('img,[title],[aria-label]')].flatMap(e=>[e.alt,e.title,e.getAttribute('aria-label')])].filter(Boolean)
    .flatMap(s=>s.trim().split(/\r?\n/)).map(s=>s.trim().replace(/^@/,''));
  const isRef=(el,ref)=>refLabels(el).some(s=>{
    if(ref.labels.includes(s)||s.match(/^(图片|视频|音频)\s*(\d+)(?:\s|$|[·：:])/u)?.slice(1).join('')===ref.token)return true;
    const ends=s.split(/…+|\.{3}/);
    const matches=value=>value.startsWith(ends[0]) && value.endsWith(ends[1]);
    return ends.length===2 && ends.every(v=>v.length>=2) && ref.labels.some(matches) && !(ref.others||[]).some(matches);
  });
  if(command==='mention'){
    const optionSelector='[role=option],[role=listbox] button,[role=menuitem],[cmdk-item],[data-mention-option],[role=listbox] li';
    const root=[...document.querySelectorAll('[id$="generation-mention-root-listbox"]')].find(el=>el.getClientRects().length)||document;
    const optionsShown=[...root.querySelectorAll(optionSelector)].filter(el=>el.getClientRects().length && el.getAttribute('aria-disabled')!=='true');
    const native=[...document.querySelectorAll('[role=option][id*="generation-mention-root-referenced"]')].filter(el=>el.getClientRects().length && el.getAttribute('aria-disabled')!=='true');
    const candidates=[...new Set([...native,...optionsShown.filter(el=>!el.parentElement?.closest(optionSelector))])];
    const exact=candidates.filter(el=>refLabels(el).some(s=>options.labels.includes(s)));
    const byId=candidates.filter(el=>{
      const suffix=decodeURIComponent(el.id).split(':canvas-node:')[1];
      return suffix && (options.source===suffix || options.source?.endsWith('-'+suffix));
    });
    const matches=byId.length?byId:exact.length===1?exact:candidates.filter(el=>isRef(el,options));
    if(matches.length!==1)return null;
    // The portal tracks the caret while the composer expands. Invoke the native
    // option itself so a moving popup cannot send a click to a different row.
    if(native.includes(matches[0])){
      matches[0].click();return {invoked:true};
    }
    if(!center(matches[0]))matches[0].scrollIntoView({block:'nearest'});
    const point=center(matches[0]);if(point)return point;
    if(root!==document){matches[0].click();return {invoked:true};}
    return null;
  }
  if(command==='port'){
    const output=options.direction==='source';
    if(!node)return null;
    const candidates=node.querySelectorAll(output?
      '.react-flow__handle.source,.vue-flow__handle.source,[data-handle-type="source"],[data-handle-type="output"],[aria-label^="Output port" i],[aria-label^="输出端口"],[aria-label^="Create connected node after " i]':
      '.react-flow__handle.target,.vue-flow__handle.target,[data-handle-type="target"],[data-handle-type="input"],[aria-label^="Input port" i],[aria-label^="输入端口"],[aria-label^="Create connected node before " i]');
    const point=[...candidates].map(center).find(Boolean);
    if(point || !options.hover)return point||null;
    for(const el of candidates){
      const r=el.getBoundingClientRect(),x=r.x+r.width/2,y=r.y+r.height/2;
      if(r.width && r.height && x>0 && y>0 && x<innerWidth && y<innerHeight)return {x,y};
    }
    return null;
  }
  if(['edit','prompt','rich','focusEnd','needsBoundary','resume','progress','chipCount'].includes(command)){
    const selector='textarea,[contenteditable=true],[role=textbox],[role=combobox]';
    let fields=[...node.querySelectorAll(selector)];
    // JiMeng mounts the selected node's parameter editor in a floating panel.
    if(options.jimeng && node.querySelector('[aria-label^="Create connected node before " i],[aria-label^="Create connected node after " i]')){
      const panel=[...document.querySelectorAll('[role=combobox][aria-label="提示词"]')].filter(el=>el.getClientRects().length);
      if(panel.length===1)fields=fields.concat(panel);
    }
    if(options.mitang && node.matches('.selected,[aria-selected=true]')){
      const panel=[...document.querySelectorAll('[role=combobox][aria-label="生成提示词"]')].filter(el=>el.getClientRects().length);
      if(panel.length===1)fields=fields.concat(panel);
    }
    const input=fields.find(e=>e.getClientRects().length && !e.disabled && !e.readOnly &&
      /提示词|描述|prompt|describe/i.test([e.getAttribute('aria-label'),e.title,e.getAttribute('placeholder'),e.getAttribute('data-placeholder')].join(' ')));
    if(!input)return false;
    if(command==='rich')return input.isContentEditable;
    if(command==='needsBoundary')return input.classList.contains('ProseMirror') && !/\s$/.test(input.textContent);
    if(command==='focusEnd'){
      input.focus({preventScroll:true});
      if(input.isContentEditable){
        const range=document.createRange();range.selectNodeContents(input);range.collapse(false);
        let last=input;
        while(last.lastChild && last.nodeType===1 && last.getAttribute('contenteditable')!=='false')last=last.lastChild;
        if(last.nodeType===3)range.setStart(last,last.length);
        else if(last.matches?.('.ProseMirror-trailingBreak'))range.setStartBefore(last.previousElementSibling?.matches('.ProseMirror-separator')?last.previousElementSibling:last);
        else if(last!==input)range.setStartAfter(last);
        range.collapse(true);
        const sel=getSelection();sel.removeAllRanges();sel.addRange(range);
      }else input.setSelectionRange?.(input.value.length,input.value.length);
      return input.contains(document.activeElement);
    }
    const chipSelector='[contenteditable=false],[data-reference],[data-type=mention],[data-mention-id],[data-slate-void=true],[data-lexical-decorator=true]';
    const chips=()=>[...input.querySelectorAll(chipSelector)].filter(el=>!el.parentElement?.closest(chipSelector));
    if(command==='chipCount')return chips().filter(el=>isRef(el,options)).length;
    let value=input.value||input.innerText||'';
    const normalize=s=>s.replace(/[\s\u200b-\u200d\ufeff]+/g,'');
    if(command==='resume'){
      const clone=input.cloneNode(true);
      for(const el of clone.querySelectorAll(chipSelector))el.remove();
      const plain=normalize(input.isContentEditable?clone.textContent:value).replace(/@$/,'');
      const first=normalize(typeof options.first==='string'?options.first:'');
      const existing=chips();
      if(existing.some((el,i)=>!options.queries[i] || !isRef(el,options.queries[i])))return false;
      if(!first || !(existing.length===0 && first.startsWith(plain) || existing.length<=1 && plain.replace('@','')===first))return false;
      input.focus({preventScroll:true});
      if(input.isContentEditable){
        const range=document.createRange();range.selectNodeContents(input);
        const sel=getSelection();sel.removeAllRanges();sel.addRange(range);
      }else input.select();
      return input.contains(document.activeElement);
    }
    if(command==='prompt' || command==='progress'){
      if(options.chipText && input.isContentEditable){
        const items=chips();
        if(command==='prompt'?items.length!==options.chipText.length:items.length>options.chipText.length)return false;
        if(options.queries && items.some((el,i)=>!isRef(el,options.queries[i])))return false;
        const range=document.createRange();range.setStart(input,0);let text='';
        for(const [i,el] of items.entries()){
          range.setEndBefore(el);text+=range.toString()+options.chipText[i];range.setStartAfter(el);
        }
        range.setEnd(input,input.childNodes.length);value=text+range.toString();
      }
      if(command==='progress'){
        const actual=normalize(value);
        let prefix='',count=0;
        for(const [i,p] of options.parts.entries()){
          prefix+=normalize(p.text);
          if(p.ref)count++;
          if(count===chips().length && prefix && (actual===prefix || actual===prefix+'@'))return {next:i+1,pending:actual!==prefix};
        }
        return false;
      }
      return normalize(value)===normalize(options.prompt);
    }
    if(value.trim())return false;
    input.focus({preventScroll:true});return document.activeElement===input;
  }
}

const pause=ms=>new Promise(resolve=>setTimeout(resolve,ms));
async function poll(read,ms=2200){
  const end=Date.now()+ms;
  do{const value=await read();if(value)return value;await pause(100);}while(Date.now()<end);
  return null;
}
function canvasEditor(frame,verify){
  return async(command,options={})=>{
    verify();
    return frame.executeJavaScript('('+inspectEditor+')('+JSON.stringify(command)+','+JSON.stringify(options)+')');
  };
}
function identifies(node,name){
  const stem=name.replace(/\.[^.]+$/,'');
  return node.names.some(s=>s===name || s===stem || s.endsWith(': '+name) || s.endsWith(': '+stem) || s==='点击重命名：'+name || s==='点击重命名：'+stem);
}
async function connectBranch(read,client,verify,before,names,category,prompt,jimeng=false,previz=false,repair=false,references,site={}){
  const manual=names.length?
    '素材已投放，还需手动完成：在画布中新建生成节点并连接这 '+names.length+' 个素材'+(prompt?'，再粘贴提示词（可点「复制提示词」）':''):
    '提示词已投放，还需手动完成：在画布中新建生成节点并粘贴提示词';
  const old=new Set(before.map(n=>n.id));
  const fresh=async()=>(await read('nodes')).filter(n=>!old.has(n.id));
  // A duplicated filename or an ambiguous editor selection must never bind the wrong asset.
  const inputs=await poll(async()=>{
    const nodes=repair?before:await fresh(),matches=names.map(name=>nodes.filter(n=>identifies(n,name)));
    return matches.every(group=>group.length===1)?matches.map(group=>group[0].id):null;
  },repair?0:jimeng || site.mitang?30000:2200);
  if(!inputs || new Set(inputs).size!==inputs.length)return repair?'无法唯一识别这组素材。请打开原画布，并核对节点文件名。':category?manual:'素材已投放，未能按文件名定位这组节点';
  const seen=new Set((await read('nodes')).map(n=>n.id));
  const mouse=async(type,point,extra={})=>{
    verify();await client.sendCommand('Input.dispatchMouseEvent',{type,...point,...extra});
  };
  const click=async point=>{
    await mouse('mousePressed',point,{button:'left',buttons:1,clickCount:1});
    await mouse('mouseReleased',point,{button:'left',clickCount:1});
  };
  if(!category){
    const arranged=await require('./canvas-layout').arrangeBranch(read,mouse,click,inputs,null,jimeng);
    return arranged?'已排开 '+inputs.length+' 个素材':'素材已投放 · 节点位置待核对';
  }
  const prior=jimeng && !repair?await read('edgeNames'):{};
  async function hasConnection(id,target){
    const edges=await read('edges');
    if(edges.some(([s,t,k,a])=>(s===id && t===target) || [id+'-'+target,'xy-edge__'+id+'-'+target,'vueflow__edge-'+id+'-'+target].includes(k) || a==='Edge from '+id+' to '+target))return true;
    return jimeng && await read('nativeEdge',{source:id,target,prior});
  }
  // Use the source's own create menu when available so the site binds the first reference.
  async function selectNode(id){
    let point=await read('center',{id});
    if(!point && jimeng){
      const fit=await read('fit');if(fit){await click(fit);point=await poll(()=>read('center',{id}),1200);}
    }
    if(!point)return false;
    await mouse('mouseMoved',point);await click(point);return true;
  }
  async function createOutput(){
    let make=await read('creator',{category});
    if(!make && inputs.length && await selectNode(inputs[0])){
      const after=await read('after',{id:inputs[0]});
      if(!after)return null;
      await click(after);make=await poll(()=>read('type',{category}),800);
    }
    if(!make)return null;
    await click(make);
    const findOutput=async()=>{
      const created=(await read('nodes')).filter(n=>!seen.has(n.id) && !identifies(n,'故事板提示词.txt'));
      return created.length===1 && created[0];
    };
    const created=await poll(findOutput,450);
    if(created)return created;
    const placement=await read('placement');if(placement)await click(placement);
    return poll(findOutput);
  }
  let output;
  if(repair){
    const targets=[];
    const candidates=before.filter(n=>!inputs.includes(n.id) && n.names.some(s=>/^(?:点击重命名[：:]\s*)?(?:视频(?:$|\s*\d|节点|\s*node)|video\s+node)/i.test(s)));
    for(const node of candidates){
      for(const id of inputs)if(await hasConnection(id,node.id)){targets.push(node);break;}
    }
    const selected=targets.filter(n=>n.selected);
    const empty=site.mitang?candidates.filter(n=>n.id.startsWith('tool-video-generate-')):[];
    const active=empty.filter(n=>n.selected);
    output=selected.length===1?selected[0]:targets.length===1?targets[0]:!targets.length?(active.length===1?active[0]:empty.length===1?empty[0]:null):null;
    if(!output)return '请选中有部分参考线的视频生成节点，然后再点补连';
    await selectNode(output.id);
  }else{
    output=await createOutput();
    if(!output)return manual;
  }
  const layoutOk=!site.arrange || !inputs.length || await require('./canvas-layout').arrangeBranch(read,mouse,click,inputs,output.id,jimeng);
  const layoutStatus=site.arrange?(layoutOk?' · 输出已排在右侧':' · 节点位置待核对'):'';
  let filled=false,linked=0;
  const unbound=new Set();
  async function fillPrompt(){
    if(site.mitang)await selectNode(output.id);
    const editor={id:output.id,jimeng,mitang:site.mitang};
    if(!prompt)return false;
    const empty=await poll(()=>read('edit',editor),1000);
    if(!empty && !repair)return false;
    const insert=async text=>{verify();await client.sendCommand('Input.insertText',{text});};
    const key=async(name,code)=>{
      for(const type of ['keyDown','keyUp']){verify();await client.sendCommand('Input.dispatchKeyEvent',{type,key:name,code:name,windowsVirtualKeyCode:code});}
    };
    if(previz && (jimeng||references?.length)){
      const counts={};
      const refs=CanvasReferences.named(references||names.map(name=>{
        const kind=/\.(mp4|mov|webm|m4v)$/i.test(name)?'视频':/\.(mp3|wav|m4a|aac|ogg)$/i.test(name)?'音频':'图片';
        return {name,token:kind+(counts[kind]=(counts[kind]||0)+1)};
      }));
      const parts=CanvasReferences.parts(prompt,refs,!references);
      const stem=s=>s.replace(/\.[^.]+$/,'');
      const aliases=refs.map((r,i)=>[names[i],stem(names[i]),r.name,stem(r.name)]);
      const queryFor=part=>{
        const i=refs.indexOf(part),others=aliases.filter((_,j)=>i!==j).flat();
        return {...editor,source:inputs[i],token:part.token,labels:aliases[i].filter(s=>!others.includes(s)),others};
      };
      const mentioned=parts.filter(p=>typeof p!=='string'),queries=mentioned.map(queryFor);
      const mapped=parts.map(p=>typeof p==='string'?{text:p}:{text:references?p.mention:p.token,ref:true});
      const check={...editor,prompt:mapped.map(p=>p.text).join(''),chipText:mapped.filter(p=>p.ref).map(p=>p.text),queries};
      let next=0;
      if(!empty){
        if(await read('prompt',check))return true;
        const progress=await read('progress',{...check,parts:mapped});
        if(progress){
          next=progress.next;
          if(progress.pending){if(!await read('focusEnd',editor))return false;await key('Backspace',8);}
        }else{
          if(!await read('resume',{...editor,first:parts[0],queries}))return false;
          await key('Backspace',8);
          if(!await poll(()=>read('edit',editor),1000))return false;
        }
      }
      if(!await read('rich',editor)){
        for(const part of parts)if(typeof part!=='string')unbound.add(part.mention);
        await insert(prompt);return !!await read('prompt',{...editor,prompt});
      }
      for(const part of parts.slice(next)){
        if(!await read('focusEnd',editor))return false;
        if(typeof part==='string'){await insert(part);continue;}
        const query=queryFor(part);
        const prior=await read('chipCount',query);
        // The native editor recognizes a mention at a word boundary. Chinese
        // punctuation and the preceding inline chip are common in shot templates.
        if(jimeng && await read('needsBoundary',editor))await insert(' ');
        verify();await client.sendCommand('Input.dispatchKeyEvent',{type:'keyDown',key:'@',code:'Digit2',modifiers:8,windowsVirtualKeyCode:50,text:'@'});
        verify();await client.sendCommand('Input.dispatchKeyEvent',{type:'keyUp',key:'@',code:'Digit2',modifiers:8,windowsVirtualKeyCode:50});
        let choice=await poll(()=>read('mention',query),1500);
        if(!choice && jimeng){
          const button=await read('mentionButton',editor);
          if(button && !button.invoked)await click(button);
          choice=await poll(()=>read('mention',query),6500);
        }
        if(choice){
          if(!choice.invoked)await click(choice);
          if(!await poll(async()=>await read('chipCount',query)>prior,1800)){await key('Escape',27);unbound.add(part.mention);return false;}
          continue;
        }
        unbound.add(part.mention);
        await key('Escape',27);
        return false;
      }
      return !!await poll(()=>read('prompt',check),1600);
    }else await insert(prompt);
    return !!await poll(()=>read('prompt',{...editor,prompt}),1000);
  }
  if(!previz)filled=await fillPrompt();
  const hasEdge=id=>hasConnection(id,output.id);
  const savedCount=async()=>{
    if(!jimeng && !site.mitang)return null;
    let stable=0;
    const end=Date.now()+8000;
    while(Date.now()<end && stable<2){stable=await read('saved')==='saved'?stable+1:0;await pause(350);}
    const missing=[];
    for(let i=0;i<inputs.length;i++)if(!await hasEdge(inputs[i]))missing.push(names[i]);
    return {count:inputs.length-missing.length,missing,saved:stable>=2};
  };
  async function pickOne(id,name){
    await selectNode(output.id);
    const add=await poll(()=>read('referenceMenu',{id:output.id}),900);
    if(!add)return false;
    await click(add);
    const choose=await poll(()=>read('pickCanvas'),1000);
    if(!choose)return false;
    await click(choose);
    try{
      const options={id,names:[name,name.replace(/\.[^.]+$/,'')],duplicate:before.some(n=>n.id!==id && identifies(n,name))};
      let previous=null;
      const point=await poll(async()=>{
        const p=await read('pickAsset',options);
        const steady=p && previous && Math.abs(p.x-previous.x)<1 && Math.abs(p.y-previous.y)<1;
        previous=p;return steady && p;
      },3500);
      if(!point)return false;
      if(await hasEdge(id))return true;
      const count=await read('pickedCount');
      await click(point);
      await poll(async()=>await read('pickedCount')>count || await hasEdge(id) || await read('canCommit'),10000);
    }finally{
      const done=await read('finishPicker');if(done)await click(done);
    }
    return !!await poll(()=>hasEdge(id),3000);
  }
  async function dragLink(id){
    if(jimeng || site.mitang)await selectNode(id);
    const source=await read('port',{id,direction:'source'});
    let target=await read('port',{id:output.id,direction:'target',hover:site.mitang}) || ((jimeng||site.mitang) && await read('center',{id:output.id}));
    if(!source || !target)return false;
    await mouse('mouseMoved',source);
    await mouse('mousePressed',source,{button:'left',buttons:1,clickCount:1});
    try{
      for(let step=1;step<=10;step++){
        await mouse('mouseMoved',{x:source.x+(target.x-source.x)*step/10,y:source.y+(target.y-source.y)*step/10},{buttons:1,button:'left'});await pause(16);
      }
      if(site.mitang){
        const port=await read('port',{id:output.id,direction:'target',hover:true});
        if(port){target=port;await mouse('mouseMoved',target,{buttons:1,button:'left'});await pause(90);}
      }
    }finally{await mouse('mouseReleased',target,{button:'left',clickCount:1});}
    return !!await poll(()=>hasEdge(id),1000);
  }
  const textNodes=!previz && prompt && !filled?(await fresh()).filter(n=>identifies(n,'故事板提示词.txt')):[];
  const textId=textNodes.length===1?textNodes[0].id:null;
  for(const [i,id] of inputs.entries()){
    let ok=await hasEdge(id);
    if(jimeng){
      for(let attempt=0;!ok && attempt<2;attempt++)ok=await hasEdge(id) || await pickOne(id,names[i]);
    }
    if(!ok)ok=await hasEdge(id) || await dragLink(id);
    if(ok)linked++;
    // A later image must never take the number of a failed earlier reference.
    else if(previz && !repair)break;
  }
  if(textId)filled=await hasEdge(textId) || await dragLink(textId);
  const check=inputs.length?await savedCount():null;
  if(check)linked=check.count;
  if(repair && (!prompt || linked!==inputs.length))return '补连核对 '+linked+'/'+inputs.length+layoutStatus+(check?.missing.length?' · 尚缺 '+check.missing.join('、'):'');
  if(previz && linked===inputs.length){if(jimeng)await selectNode(output.id);filled=await fillPrompt();}
  return (inputs.length?'已投放 · '+(check?.saved?(jimeng?'即梦':'微梦云')+'已保存连线 ':'已确认连线 ')+linked+'/'+inputs.length+(linked<inputs.length?' · 尚缺 '+(check?.missing.join('、')||'参考连线'):''):'已创建生成节点')+
    layoutStatus+(prompt && !filled?' · 请核对并补齐节点提示词':previz && filled?(unbound.size?' · 已填写提示词':' · 已核对提示词和素材引用'):'')+(unbound.size?' · 需在提示词中用 @ 选择：'+[...unbound].join('、'):'');
}
module.exports={canvasEditor,connectBranch};

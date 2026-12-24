/*
 * 导演工作台 · Director Workbench (DWB)
 * Copyright (c) 2026 二次元bug
 * Repository: https://github.com/Jackiepph/director-workbench
 * License: PolyForm-Noncommercial-1.0.0 (Non-Commercial Open Source)
 */
'use strict';
const fs=require('node:fs/promises');
const path=require('node:path');
const {fileURLToPath}=require('node:url');

async function canvasFiles(urls,roots,keepOrder=false){
  if(!Array.isArray(urls)||urls.length>40)throw Error('每次最多放入 40 个素材');
  const directories=await Promise.all(roots.map(root=>fs.realpath(root).catch(()=>null)));
  const files=[];
  for(const url of keepOrder?urls:new Set(urls)){
    if(typeof url!=='string'||!url.startsWith('file:'))throw Error('请先将参考素材保存到项目文件夹');
    const file=await fs.realpath(fileURLToPath(url)).catch(()=>null);
    if(!file)throw Error('素材文件缺失，请检查本地文件');
    const inside=directories.some(root=>{
      if(!root)return false;
      const rel=path.relative(root,file);
      return rel && !path.isAbsolute(rel) && rel!=='..' && !rel.startsWith('..'+path.sep);
    });
    if(!inside || !/\.(png|jpe?g|webp|gif|bmp|avif|mp4|mov|m4v|webm|mp3|m4a|wav|aac|ogg)$/i.test(file) || !(await fs.stat(file)).isFile())throw Error('请选择项目或公共资产库中的图片、视频或音频');
    files.push(file);
  }
  return files;
}

// The Jimeng canvas accepts text documents through the same upload command as media.
async function uploadToJimeng(web,client,files,prompt,verify){
  const frame=web.mainFrame;
  const findUpload=()=>[...document.querySelectorAll('button,[role=button]')].find(el=>
    el.getClientRects().length && [el.getAttribute('aria-label'),el.title,el.textContent?.trim()].some(s=>s==='上传'||s==='Upload'));
  const button='('+findUpload+')()';
  if(!await frame.executeJavaScript('Boolean('+button+')'))throw Error('请先进入即梦的可编辑画布');
  let scratch;
  try{
    if(prompt){
      scratch=await fs.mkdtemp(path.join(require('node:os').tmpdir(),'dw-canvas-'));
      const file=path.join(scratch,'故事板提示词.txt');
      await fs.writeFile(file,prompt);
      files=[...files,file];
    }
    await client.sendCommand('Page.enable');
    await client.sendCommand('Page.setInterceptFileChooserDialog',{enabled:true});
    let listener,timer;
    try{
      const chooser=new Promise((resolve,reject)=>{
        timer=setTimeout(()=>reject(Error('即梦未打开素材上传入口')),4500);
        listener=(_event,method,params)=>{if(method==='Page.fileChooserOpened')resolve(params);};
        client.on('message',listener);
      });
      verify();
      const [opened]=await Promise.all([chooser,frame.executeJavaScript(button+'.click()',true)]);
      const {frameTree}=await client.sendCommand('Page.getFrameTree');
      verify();
      if(opened.frameId!==frameTree.frame.id || !opened.backendNodeId)throw Error('画布上传入口已改变，请重新选择');
      if(opened.mode==='selectSingle' && files.length>1)throw Error('当前入口一次只接受一个文件，请分次投放');
      await client.sendCommand('DOM.setFileInputFiles',{backendNodeId:opened.backendNodeId,files});
    }finally{
      clearTimeout(timer);if(listener)client.removeListener('message',listener);
      if(client.isAttached())await client.sendCommand('Page.setInterceptFileChooserDialog',{enabled:false}).catch(()=>{});
    }
  }finally{
    if(scratch){
      const remove=()=>fs.rm(scratch,{recursive:true,force:true}).catch(()=>{});
      setTimeout(remove,300000).unref();
    }
  }
}

function uploadOnly(files,prompt){
  const steps=[];
  if(prompt)steps.push('点「复制提示词」粘贴到网站输入框');
  if(files.length)steps.push('用网站自己的上传按钮选择这 '+files.length+' 个素材（已在文件夹中选中）');
  const error=Error('当前页面不接受自动放入，需手动完成：'+steps.join('；')+'。若网站有画布，请先进入可编辑画布再重试');
  error.revealFile=files[0];
  return error;
}

const busy=new WeakSet();
async function dropOnCanvas(web,origin,files,prompt,category,previz=false,repair=false,references){
  if(busy.has(web))throw Error('正在投放，请稍候');
  if(!files.length && !prompt)throw Error('请选择素材或填写提示词');
  const frame=web.mainFrame;
  let documentUrl=web.getURL(),newJimengCanvas=false;
  // A new local canvas gets its saved project URL after the first successful import.
  function onCanvasSaved(_event,url,mainFrame){
    if(!newJimengCanvas || !mainFrame)return;
    const saved=new URL(url);
    if(saved.origin===origin && saved.pathname.includes('/ai-canvas/')){
      newJimengCanvas=false;documentUrl=url;
    }
  }
  const verify=()=>{if(web.isDestroyed()||web.mainFrame!==frame||web.getURL()!==documentUrl||new URL(documentUrl).origin!==origin)throw Error('请打开所选网站的画布后再投放');};
  verify();
  busy.add(web);
  const client=web.debugger;
  let attached=false,aliases;
  try{
    if(previz){
      const seen=new Set(files.map(f=>path.basename(f).toLowerCase()));
      const used=new Set(),ordered=[];
      for(const file of files){
        const name=path.basename(file).toLowerCase();
        if(!used.has(name)){used.add(name);ordered.push(file);continue;}
        aliases??=await fs.mkdtemp(path.join(require('node:os').tmpdir(),'dw-ref-'));
        const parsed=path.parse(file);
        let n=2,alias;
        do{alias=parsed.name+' ('+n+')'+parsed.ext;n++;}while(seen.has(alias.toLowerCase()));
        seen.add(alias.toLowerCase());
        const copy=path.join(aliases,alias);
        await fs.copyFile(file,copy);ordered.push(copy);
      }
      files=ordered;
    }
    // Deliver OS file handles only to the selected site's visible, top-level drop surface.
    if(client.isAttached())throw Error('外部画布正在调试，请关闭其开发者工具后重试');
    client.attach('1.3');attached=true;
    const {canvasEditor,connectBranch}=require('./canvas-connections');
    const read=canvasEditor(frame,verify);
    const jimeng=new URL(origin).hostname==='jimeng.jianying.com';
    const mitang=/^(?:www\.)?mitangtv\.com$/.test(new URL(origin).hostname);
    const site={mitang,arrange:jimeng||mitang};
    const arrangeMaterials=!category && site.arrange && files.length>1;
    const before=category||arrangeMaterials?await read('nodes'):[];
    if(repair){
      if(!site.arrange || !previz)throw Error('请先打开本次投放的预演画布');
      // A pending transfer from an older workbench can still contain the colour picker's display code.
      prompt=require('../renderer/core/canvas-references').promptColors(prompt);
      return await connectBranch(read,client,verify,before,files.map(f=>path.basename(f)),category,prompt,jimeng,true,true,references,site);
    }
    const finish=async()=>{
      if(!category && !arrangeMaterials)return '';
      try{return await connectBranch(read,client,verify,before,files.map(f=>path.basename(f)),category,prompt,jimeng,previz,false,references,site);}
      catch{return '素材已投放，连线未确认，请查看画布';}
    };
    if(jimeng){
      if(!new URL(web.getURL()).pathname.includes('/ai-canvas/')){
        const editor=await frame.executeJavaScript(`!!document.querySelector('[role=application][aria-label="Canvas" i],[aria-label="Canvas editing area" i]') && !!document.querySelector('[aria-label="Canvas toolbar" i]')`);
        if(!editor)throw Error('请先在即梦打开目标画布，再点「放入当前画布」');
        newJimengCanvas=!(await read('nodes')).length;
        if(newJimengCanvas)web.on('did-navigate-in-page',onCanvasSaved);
      }
      await uploadToJimeng(web,client,files,previz?'':prompt,verify);
      return await finish();
    }
    const point=await frame.executeJavaScript('('+function(){
      const candidates=[...document.querySelectorAll('canvas,[data-canvas],.react-flow__pane,[class*="canvas-container"],[class*="canvasContainer"],[class*="flow-renderer"]')];
      const rects=candidates.map(el=>el.getBoundingClientRect()).filter(r=>r.width>=150 && r.height>=100 && r.bottom>0 && r.right>0 && r.top<innerHeight && r.left<innerWidth);
      const r=rects.sort((a,b)=>b.width*b.height-a.width*a.height)[0];
      const x=r?(Math.max(0,r.left)+Math.min(innerWidth,r.right))/2:innerWidth/2;
      const y=r?(Math.max(0,r.top)+Math.min(innerHeight,r.bottom))/2:innerHeight/2;
      const hit=document.elementFromPoint(x,y);
      return hit && !hit.closest('iframe,frame')?{x,y,canvas:!!r}:null;
    }+')()');
    if(!point || (category && !point.canvas))throw uploadOnly(files,prompt);
    delete point.canvas;
    const data={items:prompt && !previz?[{mimeType:'text/plain',data:prompt}]:[],files,dragOperationsMask:1};
    // Inspect the event after website handlers have run. A default browser drop can navigate away.
    await frame.executeJavaScript(`window.__dwCanvasDragOver=null;
      window.addEventListener('dragover',window.__dwCanvasWatch=e=>{window.__dwCanvasDragOver=e;},{capture:true,once:true});void 0`);
    try{
      for(const type of ['dragEnter','dragOver']){
        verify();await client.sendCommand('Input.dispatchDragEvent',{type,...point,data});
      }
      if(!await frame.executeJavaScript('Boolean(window.__dwCanvasDragOver?.defaultPrevented)')){
        verify();await client.sendCommand('Input.dispatchDragEvent',{type:'dragCancel',...point,data});
        throw uploadOnly(files,prompt);
      }
      verify();await client.sendCommand('Input.dispatchDragEvent',{type:'drop',...point,data});
    }finally{
      if(!frame.detached)await frame.executeJavaScript("window.removeEventListener('dragover',window.__dwCanvasWatch,true);delete window.__dwCanvasWatch;delete window.__dwCanvasDragOver;void 0").catch(()=>{});
    }
    return await finish();
  }finally{
    web.removeListener('did-navigate-in-page',onCanvasSaved);if(attached && client.isAttached())client.detach();busy.delete(web);
    if(aliases)setTimeout(()=>fs.rm(aliases,{recursive:true,force:true}).catch(()=>{}),300000).unref();
  }
}
module.exports={canvasFiles,dropOnCanvas,uploadToJimeng};

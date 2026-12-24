/*
 * 导演工作台 · Director Workbench (DWB)
 * Copyright (c) 2026 二次元bug
 * Repository: https://github.com/Jackiepph/director-workbench
 * License: PolyForm-Noncommercial-1.0.0 (Non-Commercial Open Source)
 */
function canvasWanSession(request,project){
  const model=request.model,provider=(window.__DW_API_CTX?.providers||[]).find(p=>p.id===request.provider);
  const base=new URL(provider?.url||provider?.baseURL||'https://dashscope.aliyuncs.com').origin;
  if(!/^https:\/\/(?:dashscope(?:-intl)?|[a-z0-9-]+\.[a-z0-9-]+\.maas)\.aliyuncs\.com$/i.test(base))throw Error('请在万相提供商中配置百炼服务地址');
  const key=window.resolveKey837(request.provider);
  if(!key)throw Error('请在首选项中配置万相提供商的 API Key');
  const headers={Authorization:'Bearer '+key};
  async function json(url,opts){
    const response=await fetch(url,opts),obj=await response.json();
    if(!response.ok || obj.code)throw Error(obj.message||obj.code||'百炼请求失败 '+response.status);
    return obj;
  }
  async function stage(ref){
    if(/^(https?:|oss:)/i.test(ref.url))return ref.url;
    if(!/^(file:|dwmedia:|data:(?:image|video|audio)\/)/i.test(ref.url))throw Error('无法读取 '+ref.name);
    let blob;
    try{
      if(/^file:/i.test(ref.url))blob=new Blob([await dwDesktop.readCanvasReference(ref.url,project)]);
      else {
        const response=await fetch(ref.url);if(!response.ok)throw Error('HTTP '+response.status);
        blob=await response.blob();
      }
    }catch(e){throw Error('无法读取 '+ref.name+' · '+e.message);}
    if(!blob.size)throw Error('素材为空 · '+ref.name);
    const ext=(ref.url.split(/[?#]/)[0].match(/\.([a-z0-9]{2,5})$/i)||ref.name.match(/\.([a-z0-9]{2,5})$/i))?.[1]||blob.type.split('/')[1];
    if(!ext)throw Error('无法识别文件格式 · '+ref.name);
    const uploadBase=/intl|singapore/.test(base)?'https://dashscope-intl.aliyuncs.com':'https://dashscope.aliyuncs.com';
    const {data}=await json(uploadBase+'/api/v1/uploads?action=getPolicy&model='+encodeURIComponent(model),{headers});
    const filename=crypto.randomUUID()+'.'+ext,objectKey=data.upload_dir+'/'+filename;
    const form=new FormData();
    for(const [field,value] of Object.entries({OSSAccessKeyId:data.oss_access_key_id,Signature:data.signature,policy:data.policy,'x-oss-object-acl':data.x_oss_object_acl,'x-oss-forbid-overwrite':data.x_oss_forbid_overwrite,key:objectKey,success_action_status:'200'}))form.append(field,value);
    form.append('file',blob,filename);
    const sent=await fetch(data.upload_host,{method:'POST',body:form});
    if(!sent.ok)throw Error('上传 '+ref.name+' 失败 · '+sent.status);
    return 'oss://'+objectKey;
  }
  return {model,base,key,headers,json,stage};
}
/* Wan 3.0 multi-reference editing. Local inputs are staged only when Generate is clicked. */
window.renderCanvasImageEdit=async function(request,refs,onLog,project){
  if(request.model!=='wanx2.1-imageedit')throw Error('图片编辑节点需要万相图像编辑模型 wanx2.1-imageedit');
  const images=refs.filter(r=>r.kind==='image' && r.url);
  if(images.length!==1 || refs.length!==1)throw Error('图片编辑需要连接一张原图');
  const p=request.params,action=p.imageEdit||'description_edit';
  if(!['description_edit','expand','super_resolution'].includes(action))throw Error('请选择图像编辑方式');
  const {model,base,key,headers,json,stage}=canvasWanSession(request,project);
  const parameters={n:1};
  if(action==='expand')for(const side of ['top','bottom','left','right'])parameters[side+'_scale']=Math.max(1,Math.min(2,Number(p.expandScale)||1.5));
  if(action==='super_resolution')parameters.upscale_factor=Math.max(1,Math.min(4,Math.round(Number(p.upscale)||2)));
  const input={function:action,prompt:request.prompt,base_image_url:await stage(images[0])};
  if(window.__DW_API_ABORT837)throw Error('已停止');
  const task=await json(base+'/api/v1/services/aigc/image2image/image-synthesis',{method:'POST',headers:{...headers,'Content-Type':'application/json','X-DashScope-Async':'enable','X-DashScope-OssResourceResolve':'enable'},body:JSON.stringify({model,input,parameters})});
  if(!task.output?.task_id)throw Error('百炼未返回图片编辑任务编号');
  const done=await pollTask837(base,key,task.output.task_id,onLog),url=done.output?.results?.[0]?.url;
  if(!url)throw Error('图片编辑未返回结果');
  const saved=await window.dwDesktop.saveRemoteMedia({url,kind:'image',project,name:request.title}).catch(()=>null);
  return {ok:true,kind:'image',cat:'image',model,provider:request.provider,url,fileUrl:saved?.fileUrl||url,localPath:saved?.path||'',prompt:request.prompt,params:p,taskId:task.output.task_id,sim:false};
};
window.renderPreviz=async function(request,refs,onLog,project){
  if(!/^wan3\.0-video(?:-prime)?$/.test(request.model))throw Error('预演需要支持多素材编辑的模型，请选择 wan3.0-video 或 wan3.0-video-prime');
  const previz=request.previz||refs.some(r=>r.role==='previz');
  if(previz && !refs.some(r=>r.role==='previz' && r.kind==='video' && r.url))throw Error('请连入预演视频');
  const p=request.params||{};
  const mode=previz?'ref':p.modeKey||({'图生视频':'i2v','首帧生成视频':'first_frame','首尾帧':'first_last','视频续写':'extend','全能参考':'ref'}[p.mode])||(refs.length?'ref':'t2v');
  const frames=mode==='first_last'?2:['i2v','first_frame'].includes(mode)?1:0;
  if(frames && (refs.length!==frames || refs.some(r=>r.kind!=='image'||!r.url)))throw Error('请按首帧、尾帧顺序连接 '+frames+' 张图片');
  if(mode==='extend' && !refs.some(r=>r.kind==='video'&&r.url))throw Error('续写需要连接参考视频');
  if(mode==='ref' && !refs.some(r=>r.url))throw Error('全能参考需要连入素材');
  if(Number(p.count)>1)throw Error('当前视频模型单次生成一条视频，请将数量设为 1');
  const counts={},files=[];
  for(const r of mode==='t2v'?[]:refs){
    if(!r.url)continue;
    const type={video:'reference_video',image:'reference_image',audio:'reference_audio'}[r.kind];
    if(!type)throw Error('无法识别参考素材 '+r.name);
    const label={video:'视频',image:'图片',audio:'音频'}[r.kind]+(counts[r.kind]=(counts[r.kind]||0)+1);
    if(r.token && label!==r.token)throw Error('参考连线已改变，请在智能提示词中重新核对 '+r.token+' 的映射');
    files.push({type:frames?(files.length?'last_frame':'first_frame'):type,ref:r,token:label});
  }
  const refsByNode=files.map(({ref,token})=>({...ref,id:ref.nodeId||ref.refId,token}));
  const bindings=CanvasReferences.connected(request,refsByNode);
  const wirePrompt=CanvasReferences.parts(request.prompt,bindings,false,true).map(part=>{
    if(typeof part==='string')return part;
    if(part.missing)throw Error('请重新连接提示词里的素材 '+part.mention);
    return part.token;
  }).join('');
  const {model,base,key,headers,json,stage}=canvasWanSession(request,project);
  const media=[];
  for(const {ref,type} of files){
    if(window.__DW_API_ABORT837)throw Error('已停止');
    onLog('准备参考 · '+ref.name);
    media.push({type,url:await stage(ref)});
  }
  if(window.__DW_API_ABORT837)throw Error('已停止');
  const result=await json(base+'/api/v1/services/aigc/video-generation/video-synthesis',{
    method:'POST',headers:{...headers,'Content-Type':'application/json','X-DashScope-Async':'enable','X-DashScope-OssResourceResolve':'enable'},
    body:JSON.stringify({model,input:{prompt:mode==='extend'?'续写视频1。'+wirePrompt:wirePrompt,...(media.length?{media}:{})},parameters:{duration:Number(p.dur)||-1,resolution:p.res||'720P',ratio:p.ratio==='自适应'?'adaptive':p.ratio||'16:9',audio:p.audio!==false}})
  });
  if(!result.output?.task_id)throw Error('百炼未返回任务编号');
  const done=await pollTask837(base,key,result.output.task_id,onLog),url=done.output?.video_url;
  if(!url)throw Error('未返回成片地址');
  const saved=await window.dwDesktop.saveRemoteMedia({url,kind:'video',name:request.title||'预演渲染',project}).catch(()=>null);
  if(!saved?.ok)onLog('已取得视频地址，本地下载未完成');
  return {ok:true,cat:'video',kind:'video',model,provider:request.provider,prompt:request.prompt,params:p,url,fileUrl:saved?.fileUrl||url,localPath:saved?.path||'',name:saved?.name,taskId:result.output.task_id,sim:false};
};

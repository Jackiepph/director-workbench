/*
 * 导演工作台 · Director Workbench (DWB)
 * Copyright (c) 2026 二次元bug
 * Repository: https://github.com/Jackiepph/director-workbench
 * License: PolyForm-Noncommercial-1.0.0 (Non-Commercial Open Source)
 */
'use strict';
const fs=require('node:fs/promises');
const path=require('node:path');
const {Readable}=require('node:stream');
const {createHash}=require('node:crypto');

const studyFiles=new Map();
const VIDEO_EXT=/\.(?:mp4|m4v|mov|mkv|webm|avi|mpg|mpeg|ogv|wmv|flv|ts|m2ts)$/i;

function registerStudyFile(absPath){
  const full=path.resolve(String(absPath||''));
  if(!VIDEO_EXT.test(full))throw Error('仅支持常见视频格式文件');
  const token=createHash('sha1').update(full).digest('hex').slice(0,16);
  studyFiles.set(token,full);
  const name=encodeURIComponent(path.basename(full));
  return {token,path:full,url:`dwmedia://study/${token}/${name}`};
}

function resolveStudyAddress(address){
  const m=/^dwmedia:\/\/study\/([a-f0-9]{16})(?:\/|$)/i.exec(String(address||''));
  if(!m)return null;
  return studyFiles.get(m[1].toLowerCase())||null;
}

async function locateMedia(address,roots){
  const studyHit=resolveStudyAddress(address);
  if(studyHit){
    const st=await fs.stat(studyHit);
    if(st.isFile())return studyHit;
    throw Error('拉片学习影片文件不存在');
  }
  if(!/^dwmedia:\/\//i.test(address))throw Error('无效的媒体协议');
  const raw=decodeURIComponent(address.slice('dwmedia://'.length).split(/[?#]/,1)[0]).replace(/\\/g,'/');
  if(/^(?:\/\/|[A-Za-z]:)/.test(raw)||raw.split('/').some(p=>p==='..'||p.includes(':')||p.includes('\0')))throw Error('媒体路径越界');
  let rel=raw.replace(/^\/+/,'');
  while(/^(?:(?:local|media|雾港|wugang)\/|projects\/雾港\/)/i.test(rel))rel=rel.replace(/^(?:(?:local|media|雾港|wugang)\/|projects\/雾港\/)/i,'');
  for(const root of new Set(roots.filter(Boolean))){
    try{
      const base=await fs.realpath(root),file=await fs.realpath(path.resolve(base,rel));
      const child=path.relative(base,file);
      if(child && child!=='..' && !child.startsWith('..'+path.sep) && !path.isAbsolute(child) && (await fs.stat(file)).isFile())return file;
    }catch(e){if(!['ENOENT','ENOTDIR'].includes(e.code))throw e;}
  }
  throw Error('媒体不存在或位于项目目录之外');
}
const mime={mp4:'video/mp4',m4v:'video/mp4',mov:'video/quicktime',mkv:'video/x-matroska',webm:'video/webm',
  mp3:'audio/mpeg',wav:'audio/wav',ogg:'audio/ogg',m4a:'audio/mp4',flac:'audio/flac',aac:'audio/aac',
  jpg:'image/jpeg',jpeg:'image/jpeg',png:'image/png',gif:'image/gif',webp:'image/webp',svg:'image/svg+xml',avif:'image/avif'};
async function mediaResponse(request,roots){
  const cors={'Access-Control-Allow-Origin':'*','Access-Control-Allow-Methods':'GET, HEAD, OPTIONS','Access-Control-Allow-Headers':'Range','Access-Control-Expose-Headers':'Content-Range, Content-Length, Accept-Ranges','Cross-Origin-Resource-Policy':'cross-origin'};
  if(request.method==='OPTIONS')return new Response(null,{status:204,headers:cors});
  let handle;
  try{
    const file=await locateMedia(request.url,roots);
    handle=await fs.open(file,'r');
    const {size}=await handle.stat(),headers={...cors,'Accept-Ranges':'bytes','Content-Type':mime[path.extname(file).slice(1).toLowerCase()]||'application/octet-stream'};
    let start=0,end=size-1,status=200;
    const range=request.headers.get('range');
    if(range){
      const m=/^bytes=(\d*)-(\d*)$/i.exec(range);
      if(m){
        start=m[1]?Number(m[1]):Math.max(0,size-Number(m[2]));
        end=m[1] && m[2]?Math.min(end,Number(m[2])):end;
      }
      if(!m || !m[1]&&!m[2] || start> end || start>=size)return new Response(null,{status:416,headers:{...headers,'Content-Range':'bytes */'+size}});
      headers['Content-Range']='bytes '+start+'-'+end+'/'+size;
      status=206;
    }
    headers['Content-Length']=String(end-start+1);
    let body=null;
    if(request.method!=='HEAD' && size){
      const stream=handle.createReadStream({start,end,signal:request.signal});
      body=Readable.toWeb(stream);handle=null; // stream owns and closes the descriptor
    }
    return new Response(body,{status,headers});
  }catch{return new Response(null,{status:404});}
  finally{if(handle)await handle.close();}
}
module.exports={locateMedia,mediaResponse,registerStudyFile,resolveStudyAddress};

/*
 * 导演工作台 · Director Workbench (DWB)
 * Copyright (c) 2026 二次元bug
 * Repository: https://github.com/Jackiepph/director-workbench
 * License: PolyForm-Noncommercial-1.0.0 (Non-Commercial Open Source)
 */
'use strict';
const fs = require('node:fs');
const path = require('node:path');
const { fileURLToPath } = require('node:url');
const { randomUUID } = require('node:crypto');
const { createScoreStore, sha, time, between } = require('./score-store');
const { createScoreMedia } = require('./score-media');

function cutRange(c,start,end) {
  if (!between(start,0,c.total) || !between(end,start,c.total) || !between(time(end-start),.1,360)) {
    throw Error('请选择时间轴内 0.1 至 360 秒的范围。');
  }
  const parts=[];
  for (const clip of c.clips) {
    const begin=Math.max(start,clip.start), finish=Math.min(end,clip.end);
    if (time(finish-begin)<=0) continue;
    parts.push({...clip,at:time(begin-start),end:time(finish-start),from:time(clip.trim+(begin-clip.start)*clip.speed)});
  }
  if (!parts.length || parts.length>128) throw Error('请选择包含 1 至 128 个镜头的范围。');
  return parts;
}
const {createScoreSurface,registerSurfaces}=require('./score-surface');
function registerScoreDesk(services) {
  const {app,ipcMain,windows,BrowserWindow,WebContentsView,requestWindow,shell,clipboard,resolveFfmpeg} = services;
  const store=createScoreStore(services);
  const entry=path.join(__dirname,'..','renderer','score-desk.html');
  const home=path.join(__dirname,'..','renderer','index.html');
  let desk=null,opening=null,queue=Promise.resolve();
  const serial=fn=>{
    const p=queue.then(fn,fn);
    queue=p.catch(()=>{});
    return p;
  };
  function sender(event,wc,page) {
    if (!wc || wc.isDestroyed() || event.sender!==wc || event.senderFrame!==wc.mainFrame ||
        path.relative(page,fileURLToPath(wc.getURL()))) throw Error('该窗口无法操作配乐。');
  }
  // Request a live, renderer-authorized snapshot instead of trusting project paths from the score window.
  async function context(mode='timeline') {
    const c=await requestWindow(windows.main,'scoreContext',mode);
    if (!c || c.error) throw Error(c?.error || '请在工作台打开 05、06 或 07 时间轴。');
    const {root}=await store.locate(c);
    if (services.production && c.project.root && path.relative(root,c.project.root)) {
      throw Error('项目路径已变化，请在工作台重新打开项目。');
    }
    c.root=root;
    if (mode==='timeline'||mode==='capture'||mode?.previewStage) c.stamp=sha(JSON.stringify([root,c.scope,c.total,c.clips,c.lines]));
    return c;
  }
  async function authorize(ref,write=true) {
    const c=await context(ref.stamp?'timeline':'stage');
    if (ref.scope!==c.scope || (ref.root && ref.root!==c.root)) throw Error('当前项目或环节已切换，请回到原时间轴后再试。');
    if (ref.stamp && ref.stamp!==c.stamp) throw Error('镜头、时长或对白已经变化，请重新读取时间轴。');
    if (write && !c.writable) throw Error(c.reason || '当前环节只读。');
    return c;
  }
  async function info() {
    const c=await context();
    const track=await store.view(c);
    return {title:c.title,stage:c.stage,scope:c.scope,stamp:c.stamp,total:c.total,t:c.t,work:c.work,
      reason:c.reason,writable:c.writable,items:track.items.map(({id,name,at,dur,missing})=>({id,name,at,dur,missing})),
      clips:c.clips.map(({start,end,label})=>({start,end,label}))};
  }
  async function prepare(d,opts) {
    const c=await authorize(opts,false);
    if (!opts.stamp || !c.clips) throw Error('请重新获取时间轴信息。');
    const old=opts.id ? await store.reopen(c,opts.id) : null;
    const start=old?old.clip.at:time(opts.start),end=old?time(old.clip.at+old.clip.dur):time(opts.end);
    const duration=time(end-start);
    const pieces=cutRange(c,start,end);
    const preview=opts.place ? null : await d.media.preview(pieces,duration,!!opts.forceProxy,msg=>{
      if (!d.win.isDestroyed()) d.wc.send('score:progress',msg);
    });
    if (d.win.isDestroyed()) throw Error('配乐台已关闭。');
    await authorize(c,false);
    const token=randomUUID();
    d.targets.set(token,{scope:c.scope,root:c.root,project:c.project,stamp:c.stamp,start,end,old:old?.clip});
    if (d.targets.size>10) d.targets.delete(d.targets.keys().next().value);
    const lines=c.lines.filter(line=>line.end>start && line.start<end)
      .map(line=>({at:time(Math.max(0,line.start-start)),end:time(Math.min(duration,line.end-start)),text:line.text}));
    return {token,title:c.title,stage:c.stage,start,end,duration,preview,lines,reason:c.reason,writable:c.writable,
      edit:old?{name:old.clip.name,song:old.song,manualSong:old.manualSong}:null,
      shots:pieces.map(({label,desc,at,end,from,speed,media})=>({label,desc,at,end,from,speed,path:media?.file || ''}))};
  }
  async function commit(d,opts) {
    const ref=d.targets.get(opts.token);
    if (!ref) throw Error('请重新读取需要配乐的时间轴。');
    const c=await authorize(ref,true);
    const at=time(ref.start+(opts.offset ?? 0));
    if (!between(at,ref.start,ref.end) || time(at+opts.song.d)>ref.end) {
      throw Error('配乐超出已关联的时间范围，请先调整片段或重新指定位置。');
    }
    const {old}=ref;
    const op={kind:'write',at,id:old?.id,file:old?.file,previous:old?.at,
      name:opts.name,song:opts.song,manualSong:opts.manualSong,wave:opts.wave};
    const result=await store.change(c,op,async()=>{
      if (desk!==d || d.win.isDestroyed()) throw Error('配乐台已关闭，已取消写回。');
      await authorize(ref);
    });
    ref.old=result.current;
    let attached=false;
    try { attached=await requestWindow(windows.main,'scoreUpdated',result); } catch {}
    return {at,file:result.current.file,id:result.current.id,attached:!!attached};
  }
  function focus(win) {
    if (!win || win.isDestroyed()) return;
    if (win.isMinimized()) win.restore();
    win.show();win.focus();
  }
  // The score window has its own session. Only pass the three workbench display settings.
  let appearance={theme:'dark',lang:'zh',expert:false};
  function sendAppearance() {
    const wc=desk?.wc;
    if (!wc || wc.isDestroyed()) return;
    wc.send('score:appearance',appearance);
  }
  function setAppearance(prefs) {
    const {theme,lang,expert}=prefs || {};
    if (!['light','dark','slate'].includes(theme) || !['zh','en','ja','ko'].includes(lang) || typeof expert!=='boolean') return false;
    appearance={theme,lang,expert};
    sendAppearance();
    return true;
  }
  async function makeWindow() {
    const appIcon = path.join(__dirname, '..', 'resources', process.platform === 'win32' ? 'icon.ico' : 'icon.png');
    const win=new BrowserWindow({
      title:'声场配乐台',icon:fs.existsSync(appIcon)?appIcon:undefined,width:1480,height:930,minWidth:900,minHeight:640,
      show:false,autoHideMenuBar:true,backgroundColor:appearance.theme==='light' && !appearance.expert?'#f2f5f9':'#0d0f14',
      webPreferences:{contextIsolation:true,nodeIntegration:false,sandbox:true}
    });
    const view=new WebContentsView({
      webPreferences:{preload:path.join(__dirname,'..','preload','score-preload.js'),
        contextIsolation:true,nodeIntegration:false,sandbox:true,webviewTag:false,webSecurity:true,
        partition:'persist:dw-score-desk',backgroundThrottling:false}
    });
    const d=desk=createScoreSurface(services,win,view,focus);
    const wc=d.wc;
    d.targets=new Map();
    d.media=createScoreMedia({...services,win,getParent:()=>d.parent,getLanguage:()=>appearance.lang});
    win.once('closed',()=>{if(desk===d)desk=null;d.media.dispose();});
    wc.on('will-navigate',e=>e.preventDefault());
    wc.setWindowOpenHandler(({url})=>{
      if (url==='https://github.com/sgossner/VSCO-2-CE' ||
          /^https:\/\/x\.com\/(?:cashinmyhouse\/status\/2130897803467723050|i\/article\/2130606682845986816)\/?$/.test(url)) {
        shell.openExternal(url).catch(()=>{});
      }
      return {action:'deny'};
    });
    wc.session.setPermissionRequestHandler((_wc,_permission,cb)=>cb(false));
    wc.session.webRequest.onBeforeRequest({urls:['http://*/*','https://*/*']},(r,next)=>{
      next({cancel:!/^http:\/\/127\.0\.0\.1:11434\/api\/(?:tags|show|generate|chat)$/.test(r.url)});
    });
    try {
      // Set the initial palette before the first paint. Replay updates made during load or reload.
      wc.on('did-finish-load',sendAppearance);
      const {theme,lang,expert}=appearance;
      await wc.loadFile(entry,{query:{theme,lang,expert:expert?'1':'0'}});
      return d;
    } catch (e) { if (!win.isDestroyed()) win.destroy(); throw e; }
  }
  async function ensure() {
    if (!opening && (!desk || desk.win.isDestroyed())) opening=makeWindow().finally(()=>{opening=null;});
    const d=await (opening || desk);
    if (!d || d.win.isDestroyed()) throw Error('声场配乐台已关闭，请重试。');
    return d;
  }
  async function open(request) {
    if (request?.appearance) setAppearance(request.appearance);
    const d=await ensure();
    d.pop();
    if (request?.source==='revision'){
      await d.request('load',request.payload);d.bind(request.payload)
    }
    if (request?.source==='timeline')d.wc.send('score:timeline',{id:request.id||''});
    return true;
  }
  function handle(channel,owner,fn) {
    ipcMain.handle(channel,async(event,req={})=>{
      try {
        if (owner==='desk') sender(event,desk?.wc,entry);
        else sender(event,windows.main?.webContents,home);
        return {ok:true,value:await fn(req,desk)};
      } catch (e) { return {ok:false,error:String(e?.message||e)}; }
    });
  }
  registerSurfaces({services,ensure,handle,focus,setAppearance});
  require('./score-project').registerProjectScores({services,handle,context,authorize,serial,store,open,focus,cutRange});
  require('./score-api').registerScoreAPI({handle,ai:services.ai,windows,requestWindow,focus});
  handle('dw:score-appearance','home',setAppearance);
  handle('dw:open-score','home',open);
  handle('dw:score-track','home',req=>serial(async()=>{
    const c=await authorize({scope:req.scope},req.kind!=='list');
    if (req.kind==='list') return store.view(c);
    if (!['move','unlink','mix'].includes(req.kind)) throw Error('未知的音乐轨操作。');
    return store.change(c,req,()=>authorize(c));
  }));
  handle('score:timeline-info','desk',info);
  handle('score:script','desk',async({token,project},d)=>{
    const w=await requestWindow(windows.main,'scoreWorkspace');
    if(project&&project!==w?.key)throw Error('当前工作台已切换项目，请先回到该配乐对应的项目。');
    const value=await requestWindow(windows.main,'scoreContext','script');
    if(!value || value.error) throw Error(value?.error || '无法读取剧本。');
    if(token && JSON.stringify(d.targets.get(token)?.project)!==JSON.stringify(value.project)) {
      throw Error('当前工作台已切换项目，请先回到该配乐对应的项目。');
    }
    return {title:value.title,text:value.text,key:w?.key||''};
  });
  handle('score:prepare','desk',(req,d)=>prepare(d,req));
  handle('score:apply','desk',(req,d)=>serial(()=>commit(d,req)));
  handle('score:focus-home','desk',()=>focus(windows.main));
  handle('score:copy','desk',({text})=>{
    if (typeof text!=='string' || !text || text.length>4000000) throw Error('复制文字为空或内容过长。');
    clipboard.writeText(text);return true;
  });
  handle('score:encoder','desk',async()=>!!(await resolveFfmpeg()));
  handle('score:inspect','desk',(req,d)=>d.media.inspect(req));
  handle('score:cancel','desk',({id},d)=>d.media.cancel(id));
  handle('score:save','desk',(req,d)=>d.media.save(req));
  handle('score:movie','desk',(req,d)=>d.media.movie(req));
}
module.exports={registerScoreDesk,cutRange};

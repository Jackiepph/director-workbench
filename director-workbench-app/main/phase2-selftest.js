/*
 * 导演工作台 · Director Workbench (DWB)
 * Copyright (c) 2026 二次元bug
 * Repository: https://github.com/Jackiepph/director-workbench
 * License: PolyForm-Noncommercial-1.0.0 (Non-Commercial Open Source)
 */
'use strict';
// Run directly with node main/phase2-selftest.js. All filesystem fixtures are private.
const test=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs/promises');
const path=require('node:path');
const os=require('node:os');
const http=require('node:http');
const {EventEmitter,once}=require('node:events');
const {setTimeout:delay}=require('node:timers/promises');
const {createProjectStore,readSnapshot}=require('./project-store');
const {registerProjectStore}=require('./project-store-ipc');
const {createGateway}=require('./ai-gateway');
const {createMediaService,mediaResponse,locateMedia}=require('./media-service');
const json=async file=>JSON.parse(await fs.readFile(file,'utf8'));
async function temp(t){
  const root=await fs.mkdtemp(path.join(os.tmpdir(),'dw-phase2-'));
  t.after(async()=>{
    assert.equal(path.dirname(root),path.resolve(os.tmpdir()));
    assert.match(path.basename(root),/^dw-phase2-[\w-]+$/);
    await fs.rm(root,{recursive:true,force:true,maxRetries:4});
    assert.equal(await fs.stat(root).catch(()=>null),null);
  });
  return root;
}
class Ipc extends EventEmitter {
  handlers=new Map();
  handle(name,handler){assert.ok(!this.handlers.has(name),name);this.handlers.set(name,handler);}
  removeHandler(name){this.handlers.delete(name);}
  invoke(name,sender,...args){return this.handlers.get(name)({sender},...args);}
}
async function projectFixture(t){
  const root=await temp(t),dir=path.join(root,'fixture'),project={name:'fixture',id:'fixture'};
  const make=()=>createProjectStore({directory:()=>dir,bases:()=>[root],production:true});
  return {root,dir,project,make,store:make()};
}
const card=(id,title=id,stage='05')=>({id,stage,card:{id,title,status:'director_review'}});
test('20 serial saves, atomic visibility, migration and legacy backup',async t=>{
  const {dir,project,store}=await projectFixture(t);
  const file=path.join(dir,'.dw_cards.json');
  await store.cardsSave({project,cards:[card('old')]});
  assert.equal((await store.cardsLoad(project)).schema,1);
  let reading=true,reads=0;
  const reader=(async()=>{while(reading){assert.ok(Array.isArray((await json(file)).cards));reads++;}})();
  try{
    const saved=await Promise.all(Array.from({length:20},(_,i)=>store.cardsSave({schema:2,project,cards:[card('c',String(i))]})));
    assert.deepEqual(saved.map(r=>r.rev),Array.from({length:20},(_,i)=>i+2));
  }finally{reading=false;await reader;}
  assert.ok(reads);
  assert.equal((await json(file)).cards[0].card.title,'19');
  assert.equal((await json(path.join(dir,'.dw_cards.legacy.json'))).cards[0].id,'old');
  assert.equal((await fs.readdir(dir,{recursive:true})).filter(n=>n.endsWith('.tmp')).length,0);
});
test('5300 cards, durable single-card patch, CAS, group updates, summary and restart',async t=>{
  const {dir,project,store,make}=await projectFixture(t);
  const cards=Array.from({length:5300},(_,i)=>card('c'+i));
  const shot=(id,label)=>({...card(id,label,'03'),card:{shotlist:{desc:label}}});
  cards[0]=shot('c0','开场');cards[1]=shot('c1','落幕');
  const groups={shotlist:[{id:'sequence',order:['c0','c1']}],playback:{'05':{active:true}}};
  await store.cardsSave({schema:2,project,cards,groups});
  const file=path.join(dir,'.dw_cards.json'),base=await fs.stat(file,{bigint:true});
  const text=await fs.readFile(file);
  const updated=card('c5299','修改');updated.card.stale=['v1'];updated.card.mediaUrl='cover.png';
  const start=performance.now();
  const one=await store.cardsPatch({project,expectedRev:1,ops:[{op:'upsert',item:updated}]});
  const ms=performance.now()-start;
  assert.equal(one.rev,2);
  const patchBytes=(await fs.stat(path.join(dir,'.dw_patches','2.json'))).size;
  assert.ok(patchBytes<1024);
  assert.equal((await fs.stat(file,{bigint:true})).mtimeNs,base.mtimeNs);
  assert.deepEqual(await fs.readFile(file),text);
  t.diagnostic('5300 cards / one durable change '+ms.toFixed(2)+' ms, patch '+patchBytes+' bytes, unchanged base '+text.length+' bytes');
  assert.equal((await store.cardsPatch({project,expectedRev:1,ops:[]})).error,'REV_CONFLICT');
  const changes=await Promise.all([
    store.cardsPatch({project,expectedRev:2,groups:{shotlist:{sequence:{order:['c1','c0']}}},ops:[{op:'upsert',items:[shot('c1','镜头二'),shot('c0','镜头一')]}]}),
    store.cardsPatch({project,expectedRev:3,ops:[{op:'delete',ids:['c2','c3']}]})
  ]);
  assert.deepEqual(changes.map(r=>r.rev),[3,4]);
  assert.deepEqual(await json(path.join(dir,'03_shotlist','分镜头脚本.json')),{rows:[{desc:'镜头二'},{desc:'镜头一'}]});
  const onDisk=await json(path.join(dir,'.dw_summary.json'));
  assert.equal(onDisk.cardCount,5298);assert.equal(onDisk.stages['05'].pending,5296);
  assert.equal(onDisk.stages['05'].stale,1);assert.equal(onDisk.cover,'cover.png');
  const saved=(await readSnapshot(dir));assert.equal(saved.cards.length,5298);
  const reload=await make().cardsLoad(project);
  assert.equal(reload.rev,4);assert.equal(reload.cards.find(c=>c.id==='c5299').card.title,'修改');
  assert.deepEqual(reload.groups.playback,groups.playback);
  assert.deepEqual(await make().projectSummary(project),{ok:true,...onDisk});
  // Simulate termination after committing the journal but before replacing the sidecars.
  await fs.unlink(path.join(dir,'.dw_summary.json'));
  await fs.writeFile(path.join(dir,'03_shotlist','分镜头脚本.json'),'{}');
  assert.equal((await make().projectSummary(project)).rev,4);
  assert.equal((await json(path.join(dir,'03_shotlist','分镜头脚本.json'))).rows.length,2);
});
test('before-quit drains queued patch, dialogue, settings and script reads',async t=>{
  const {dir,project,store}=await projectFixture(t);
  const ipc=new Ipc(),app=new EventEmitter();
  registerProjectStore(ipc,app,store,{projectByName:()=>project});
  app.quit=()=>app.emit('flushed');
  const pending=ipc.invoke('dw:cards-patch',null,{project,ops:[{op:'upsert',item:card('a')}]});
  const done=once(app,'flushed');
  let prevented=false;
  app.emit('before-quit',{preventDefault(){prevented=true;}});
  await done;
  assert.equal(prevented,true);assert.equal((await pending).rev,1);
  assert.equal((await json(path.join(dir,'.dw_summary.json'))).cardCount,1);
  const write=await ipc.invoke('dw:dialogue-save',null,{project,no:'A',text:'对白'});
  assert.equal(write.ok,true);
  assert.equal((await ipc.invoke('dw:dialogue-list',null,{project})).items[0].text,'对白');
  const delivery={width:1280,height:720,fps:24};
  assert.equal((await ipc.invoke('dw:project-settings',null,{project,delivery})).ok,true);
  assert.deepEqual((await store.cardsLoad(project)).delivery,delivery);
});

async function listen(t,handler){
  const server=http.createServer(handler);
  server.listen(0,'127.0.0.1');await once(server,'listening');
  t.after(()=>new Promise(resolve=>{server.close(resolve);server.closeAllConnections();}));
  return 'http://127.0.0.1:'+server.address().port;
}
test('AI IPC streams both protocols, retries 429, preserves nonstream agentChat',async t=>{
  let attempts=0,first=0,wait=0;
  const origin=await listen(t,async(req,res)=>{
    let raw='';for await(const part of req)raw+=part;
    const body=JSON.parse(raw);
    if(!body.stream){
      if(req.url.endsWith('/responses')){
        assert.equal(body.input[0].role,'user');
        res.end(JSON.stringify({model:'fixture',output:[{type:'message',role:'assistant',content:[{type:'output_text',text:'适配成功'}]}],
          usage:{input_tokens:2,output_tokens:3}}));
        return;
      }
      res.end(JSON.stringify({choices:[{message:{content:'非流式'},finish_reason:'stop'}],usage:{total_tokens:5}}));return;
    }
    if(req.url.endsWith('/responses')){
      assert.ok(body.input);
      res.writeHead(200,{'Content-Type':'text/event-stream'});
      res.write('event: response.reasoning_text.delta\r\ndata: {"delta":"思"}\r\n\r\n');
      await delay(8);
      res.end('data: {"type":"response.output_text.delta","delta":"答"}\n\ndata: {"type":"response.completed","response":{"usage":{"output_tokens":1}}}\n\n');
    }else{
      if(!attempts++){first=performance.now();res.writeHead(429,{'Retry-After':'1'});res.end();return;}
      wait=performance.now()-first;
      res.writeHead(200,{'Content-Type':'text/event-stream'});
      const line=Buffer.from('data: {"choices":[{"delta":{"content":"你"}}]}\r\n\r\n');
      const split=line.indexOf(Buffer.from('你'))+1;
      res.write(line.subarray(0,split));await delay(5);res.write(line.subarray(split));await delay(20);
      res.end('data: {"choices":[{"delta":{"content":"好"},"finish_reason":"stop"}],"usage":{"total_tokens":4}}\n\ndata: [DONE]\n\n');
    }
  });
  const ipc=new Ipc(),web=new EventEmitter(),base=origin+'/v1';
  web.isDestroyed=()=>false;
  web.send=(channel,data)=>web.emit(channel,data);
  const windows={main:{webContents:web,isDestroyed:()=>false},apiContext:{}};
  require('./ai-ipc')({ipcMain:ipc,app:new EventEmitter(),windows,requestWindow:async()=>[
    {id:'chat',base,proto:'OpenAI-compatible'},{id:'responses',base,proto:'OpenAI Responses'}
  ]});
  const args={baseURL:base,messages:[{role:'user',content:'测试'}],model:'fixture'};
  for(const provider of ['chat','responses']){
    const chunks=[];
    const finished=new Promise(resolve=>web.on('dw:ai-stream-chunk',function receive(data){
      if(data.requestId!==provider)return;
      chunks.push(data);
      if(data.done){web.removeListener('dw:ai-stream-chunk',receive);resolve();}
    }));
    assert.deepEqual(ipc.invoke('dw:ai-stream-start',web,{...args,provider,requestId:provider}),{ok:true,requestId:provider});
    await finished;
    assert.equal(chunks.at(-1).ok,true);
    assert.equal(chunks.at(-1).finishReason,'stop');
    assert.equal(chunks.filter(c=>c.done).length,1);
    assert.deepEqual(chunks.filter(c=>!c.done).map(c=>c.delta||c.reasoning),provider==='chat'?['你','好']:['思','答']);
    assert.ok(chunks.at(-1).usage);
  }
  assert.ok(wait>=990);assert.equal(attempts,2);
  t.diagnostic('429 Retry-After: 1, observed '+wait.toFixed(2)+' ms');
  const reply=await ipc.invoke('dw:agent-chat',web,{...args,provider:'chat'});
  assert.equal(reply.content,'非流式');assert.equal(reply.usage.total_tokens,5);
  const adapted=await ipc.invoke('dw:agent-chat',web,{...args,provider:'responses'});
  assert.equal(adapted.content,'适配成功');assert.equal(adapted.usage.completion_tokens,3);
  const split={url:base+'/chat/completions',provider:'responses',method:'POST',featureId:'split',body:args};
  const legacy=await ipc.invoke('dw:fetch-json',web,split);
  assert.equal(legacy.status,200);
  assert.equal(JSON.parse(legacy.text).choices[0].message.content,'适配成功');
  await ipc.invoke('dw:llm-set-enabled',web,false);
  assert.equal((await ipc.invoke('dw:ai-stream-start',web,{...args,provider:'chat'})).ok,false);
});
test('aiCancel closes active socket under 50 ms and cancels queued work by owner/scope',async t=>{
  let peerClosed,firstChunk;
  const closed=new Promise(ok=>{peerClosed=ok;});
  const received=new Promise(ok=>{firstChunk=ok;});
  let calls=0;
  const origin=await listen(t,(req,res)=>{
    calls++;res.writeHead(200,{'Content-Type':'text/event-stream'});
    req.socket.once('close',()=>peerClosed(performance.now()));
    res.write('data: {"choices":[{"delta":{"content":"first"}}]}\n\n');
  });
  const gateway=createGateway({concurrency:1}),owner=new EventEmitter();
  const run=requestId=>gateway.run({owner,requestId,scope:'batch'},()=>
    gateway.stream(origin+'/v1/chat/completions',{configuredOrigin:origin},firstChunk)).promise;
  const running=run('active'),queued=run('waiting');
  const finished=Promise.allSettled([running,queued]);
  await received;
  assert.equal(gateway.cancel({scope:'batch'},{}).count,0);
  const start=performance.now();
  assert.equal(gateway.cancel({scope:'batch'},owner).count,2);
  assert.ok((await finished).every(r=>r.status==='rejected'));
  const elapsed=(await closed)-start;
  assert.ok(elapsed<50,elapsed+' ms');
  assert.equal(calls,1);t.diagnostic('cancel through peer socket close '+elapsed.toFixed(2)+' ms');
});

function wave(){
  const samples=[-32768,-16384,8192,16384,-8192,32767,4096,8192];
  const buf=Buffer.alloc(44+samples.length*2);
  buf.write('RIFF');buf.writeUInt32LE(buf.length-8,4);buf.write('WAVEfmt ',8);
  buf.writeUInt32LE(16,16);buf.writeUInt16LE(1,20);buf.writeUInt16LE(1,22);
  buf.writeUInt32LE(4000,24);buf.writeUInt32LE(8000,28);buf.writeUInt16LE(2,32);buf.writeUInt16LE(16,34);
  buf.write('data',36);buf.writeUInt32LE(samples.length*2,40);
  samples.forEach((s,i)=>buf.writeInt16LE(s,44+2*i));
  return buf;
}
test('FFmpeg worker PCM extrema, persistent peaks, waveform PNG dimensions',async t=>{
  const dir=await temp(t),source=path.join(dir,'audio.wav');
  await fs.writeFile(source,wave());
  const service=createMediaService({wugangDir:()=>dir,resolveFfmpeg:()=>process.env.DW_FFMPEG || (process.platform==='win32'?path.join(__dirname,'../bin/ffmpeg.exe'):'ffmpeg')});
  const args={path:source,bins:4};
  const result=await service.audioPeaks(args);
  assert.deepEqual(result.peaks,[[-1,-0.5],[0.25,0.5],[-0.25,32767/32768],[0.125,0.25]]);
  assert.deepEqual((await json(result.file)).peaks,result.peaks);
  assert.deepEqual(await service.audioPeaks(args),result);
  assert.deepEqual((await service.audioPeaks({...args,bins:16})).peaks.at(-1),[0.25,0.25]);
  const files=new Set();
  for(const [width,height] of [[240,60],[320,60],[240,100]]){
    const out=await service.waveformPng({path:source,width,height});
    assert.equal(out.ok,true,out.error);
    const png=await fs.readFile(out.file);
    assert.equal(png.readUInt32BE(16),width);assert.equal(png.readUInt32BE(20),height);
    files.add(out.file);
  }
  assert.equal(files.size,3);
});
test('dwmedia exact byte ranges, unsatisfiable ranges and realpath confinement',async t=>{
  const dir=await temp(t),root=path.join(dir,'project'),outside=path.join(dir,'project-elsewhere');
  await fs.mkdir(root);await fs.mkdir(outside);
  await fs.writeFile(path.join(root,'fixture.mp4'),'0123456789');
  await fs.writeFile(path.join(outside,'external.mp4'),'external');
  await fs.symlink(outside,path.join(root,'link'),process.platform==='win32'?'junction':'dir');
  const url='dwmedia://local/media/fixture.mp4';
  for(const [range,bytes,contentRange] of [['bytes=2-4','234','bytes 2-4/10'],['bytes=-2','89','bytes 8-9/10'],['bytes=8-','89','bytes 8-9/10']]){
    const res=await mediaResponse(new Request(url,{headers:{Range:range}}),[root]);
    assert.equal(res.status,206);assert.equal(res.headers.get('accept-ranges'),'bytes');
    assert.equal(res.headers.get('content-range'),contentRange);
    assert.equal(await res.text(),bytes);
  }
  assert.equal((await mediaResponse(new Request(url,{headers:{range:'bytes=12-'}}),[root])).status,416);
  for(const raw of ['../project-elsewhere/external.mp4','%2e%2e/external.mp4','link/external.mp4','C:/outside','%5c%5chost/share']){
    await assert.rejects(locateMedia('dwmedia://local/'+raw,[root]));
  }
});

test('503 backoff releases concurrency slot and Retry-After sleep is interruptible',async t=>{
  let attempts=0;
  const backoffs=[];
  const limited=new EventEmitter();
  const origin=await listen(t,(req,res)=>{
    if(req.url==='/backoff' && ++attempts<3){
      backoffs.push(performance.now());res.writeHead(503);res.end();return;
    }
    if(req.url==='/limited'){res.writeHead(429,{'Retry-After':'60'});res.end();limited.emit('sent');return;}
    res.end('ok');
  });
  const gateway=createGateway({concurrency:1,backoff:25});
  const opts={configuredOrigin:origin};
  const reply=await gateway.request(origin+'/backoff',opts);
  assert.equal(reply.status,200);assert.equal(attempts,3);
  assert.ok(backoffs[1]-backoffs[0]>=23);
  assert.ok(performance.now()-backoffs[1]>=48);
  const waiting=once(limited,'sent');
  const job=gateway.run({requestId:'backoff'},()=>gateway.request(origin+'/limited',opts));
  await waiting;
  assert.equal((await gateway.request(origin+'/other',opts)).status,200);
  const stopped=assert.rejects(job.promise);
  gateway.cancel({requestId:'backoff'});
  await stopped;
});
test('IPC cancel interrupts live SSE before upstream finishes, sends one terminal event',async t=>{
  let peer;const closed=new Promise(resolve=>{peer=resolve;});
  const origin=await listen(t,(req,res)=>{
    res.writeHead(200,{'Content-Type':'text/event-stream'});
    req.socket.once('close',()=>peer(performance.now()));
    res.write('data: {"choices":[{"delta":{"content":"token"}}]}\n\n');
  });
  const ipc=new Ipc(),web=new EventEmitter(),base=origin+'/v1';
  web.isDestroyed=()=>false;
  web.send=(channel,payload)=>web.emit(channel,payload);
  require('./ai-ipc')({ipcMain:ipc,app:new EventEmitter(),windows:{main:{webContents:web,isDestroyed:()=>false},apiContext:{}},
    requestWindow:async()=>[{id:'local',base,proto:'OpenAI-compatible'}]});
  const first=once(web,'dw:ai-stream-chunk');
  const start=ipc.invoke('dw:ai-stream-start',web,{baseURL:base,text:'hello',model:'fixture',scope:'card'});
  assert.equal((await first)[0].delta,'token');
  const done=once(web,'dw:ai-stream-chunk'),at=performance.now();
  assert.deepEqual(ipc.invoke('dw:ai-cancel',web,{requestId:start.requestId}),{ok:true,count:1});
  const [end]=await done;
  assert.equal(end.ok,false);assert.equal(end.done,true);assert.equal(end.requestId,start.requestId);
  const elapsed=(await closed)-at;
  assert.ok(elapsed<50,elapsed+' ms');
  t.diagnostic('IPC cancel to peer socket close '+elapsed.toFixed(2)+' ms');
});
test('failed atomic journal write leaves old revision and allows clean retry',async t=>{
  const {dir,project,store}=await projectFixture(t);
  await store.cardsSave({project,schema:2,cards:[card('a')]});
  const journal=path.join(dir,'.dw_patches');
  await fs.writeFile(journal,'blocked');
  const patch={project,expectedRev:1,ops:[{op:'upsert',id:'a',card:{title:'retry'}}]};
  await assert.rejects(store.cardsPatch(patch));
  await fs.unlink(journal);
  assert.equal((await store.projectSummary(project)).rev,1);
  assert.equal((await store.cardsPatch(patch)).rev,2);
  const entry=(await store.cardsLoad(project)).cards[0];
  assert.equal(entry.stage,'05');assert.equal(entry.card.title,'retry');
});
test('entry registers preload routes, child payloads and legacy project hooks without GUI',async t=>{
  const root=await temp(t);
  const ipc=new Ipc(),app=new EventEmitter(),created=[],protocols=new Map();
  class Win extends EventEmitter{
    static getAllWindows(){return created;}
    static fromWebContents(web){return created.find(w=>w.webContents===web);}
    constructor(opts){super();this.opts=opts;this.webContents=new EventEmitter();
      this.webContents.isDestroyed=()=>false;this.webContents.send=(channel,p)=>this.webContents.emit(channel,p);
      created.push(this);}
    loadFile(file){this.file=file;return Promise.resolve();}
    getBounds(){return {x:0,y:0,width:1440,height:900};}
    isDestroyed(){return false;}
    show(){} focus(){} setMenu(){} setMenuBarVisibility(){} setAutoHideMenuBar(){}
  }
  let ready;
  const startup=new Promise(resolve=>{ready=resolve;});
  Object.assign(app,{isPackaged:true,commandLine:{hasSwitch:name=>name==='user-data-dir'},getPath:()=>root,setName(){},whenReady:()=>startup});
  const runtime={app,ipcMain:ipc,BrowserWindow:Win,Menu:{setApplicationMenu(){},getApplicationMenu:()=>null},
    session:{defaultSession:{webRequest:{onBeforeRequest(){}}}},
    protocol:{registerSchemesAsPrivileged(){},handle:(scheme,handler)=>protocols.set(scheme,handler)},shell:{}};
  const Module=require('node:module'),load=Module._load;
  try{
    Module._load=function(name,...args){return name==='electron'?runtime:load.call(this,name,...args);};
    require('./main');
    ready();await delay(1);
  }finally{Module._load=load;}
  assert.equal(path.basename(created[0].file),'index.html');assert.ok(protocols.has('dwmedia'));
  const web=created[0].webContents;
  const preload=await fs.readFile(path.join(__dirname,'../preload/preload.js'),'utf8');
  const absent=[];
  for(const [,channel] of preload.matchAll(/ipcRenderer\.invoke\('(dw:[^']+)'/g)){
    if(!ipc.handlers.has(channel))absent.push(channel);
  }
  assert.deepEqual(absent,[]);
  t.diagnostic(ipc.handlers.size+' registered invoke handlers');
  const project={name:'test',id:'test'},cardData={schema:2,project,cards:[card('smoke')]};
  assert.equal((await ipc.invoke('dw:cards-save',web,cardData)).ok,true);
  assert.equal((await ipc.invoke('dw:cards-load',web,project)).cards[0].id,'smoke');
  assert.equal((await ipc.invoke('dw:cards-patch',web,{project,ops:[{op:'upsert',id:'smoke',card:{status:'approved'}}]})).ok,true);
  const portfolio=await ipc.invoke('dw:agent-portfolio',web,'test');
  assert.equal(portfolio.find(row=>row.name===project.name).stages['05'].approved,1);
  const rows=JSON.stringify({rows:[{desc:'剧本文档'}]});
  const doc={project,name:project.name,dir:'03_shotlist',file:'分镜头脚本.json',version:'v001',text:rows};
  assert.equal((await ipc.invoke('dw:script-save',web,doc)).ok,true);
  assert.equal((await ipc.invoke('dw:script-load',web,doc)).text,rows);
  assert.equal((await ipc.invoke('dw:shot-history',web,{project})).items[0].v,'v001');
  const msg=ipc.invoke('dw:open-prompt-window',web,{text:'x'.repeat(3000)});
  const prompt=created.at(-1),initial=once(prompt.webContents,'dw:window-payload');
  assert.equal((await initial)[0].text.length,3000);assert.equal((await msg).ok,true);
  const reuse=once(prompt.webContents,'dw:window-payload');
  assert.equal((await ipc.invoke('dw:open-prompt-window',web,{text:'新提示词'})).reused,true);
  assert.deepEqual((await reuse)[0],{kind:'prompt',text:'新提示词'});
  const refreshed=once(prompt.webContents,'dw:window-payload');
  prompt.webContents.emit('did-finish-load');
  assert.equal((await refreshed)[0].text,'新提示词');
  const vm=require('node:vm');
  let receive,renamed;
  vm.runInNewContext(await fs.readFile(path.join(__dirname,'window-receiver.js'),'utf8'),{
    window:{dwDesktop:{receiveWorkspaceRequest:cb=>{receive=cb;}},__DW1700_renamed:(from,to)=>{renamed=[from,to];}}
  });
  web.on('dw:window-request',({id,action,args})=>{
    assert.equal(action,'renamed');
    ipc.emit('dw:window-answer',{sender:{}},{id,error:'wrong window'});
    ipc.emit('dw:window-answer',{sender:web},{id,value:receive(action,args)});
  });
  assert.equal((await ipc.invoke('dw:pm-rename',web,{from:'test',to:'new-test'})).ok,true);
  assert.deepEqual(renamed,['test','new-test']);
  const dispose=new EventEmitter();
  dispose.invoke=(name,...args)=>ipc.invoke(name,web,...args);
  let api;
  require('node:vm').runInNewContext(preload,{require:()=>({ipcRenderer:dispose,webFrame:{},contextBridge:{
    exposeInMainWorld:(name,exposed)=>{if(name==='dwDesktop')api=exposed;}
  }}),location:{protocol:'file:',pathname:'/renderer/prompt-window.html'},process:{argv:[]},
  window:{addEventListener(){}},document:{addEventListener(){}},console,setTimeout,clearTimeout});
  for(const method of ['cardsPatch','projectSummary','audioPeaks','aiStreamStart','aiCancel','onWindowPayload','onAiStreamChunk'])assert.equal(typeof api[method],'function');
  let count=0;const off=api.onWindowPayload(()=>count++);
  dispose.emit('dw:window-payload',null,{kind:'prompt'});off();dispose.emit('dw:window-payload',null,{kind:'prompt'});
  assert.equal(count,1);
  const unregister=api.onAiStreamChunk(()=>count++);
  dispose.emit('dw:ai-stream-chunk',null,{});unregister();dispose.emit('dw:ai-stream-chunk',null,{});
  assert.equal(count,2);
});

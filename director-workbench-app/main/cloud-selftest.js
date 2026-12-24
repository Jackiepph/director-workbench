/*
 * 导演工作台 · Director Workbench (DWB)
 * Copyright (c) 2026 二次元bug
 * Repository: https://github.com/Jackiepph/director-workbench
 * License: PolyForm-Noncommercial-1.0.0 (Non-Commercial Open Source)
 */
'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs/promises');
const path = require('node:path');
const os = require('node:os');
const http = require('node:http');
const crypto = require('node:crypto');
const { EventEmitter, once } = require('node:events');
const { createCloudServer } = require('../../director-cloud-server/src/server');
const { createCloudClient } = require('./cloud-client');
const { encryptVault, decryptVault } = require('./cloud-vault');
const { pushProject, pullProject, ensureBlob } = require('./cloud-sync');
const { exportBackup } = require('./webdav-backup');
const { createProjectStore, readSnapshot } = require('./project-store');
const { readJson } = require('./store-files');
const { registerCloud } = require('./cloud-ipc');
const { pathToFileURL } = require('node:url');

async function temp(t) {
  const dir = await fs.mkdtemp(path.join(os.tmpdir(),'dw-cloud-test-'));
  t.after(() => fs.rm(dir,{recursive:true,force:true}));
  return dir;
}
async function online(t, root, storage) {
  const app = createCloudServer({dataDir:path.join(root,'nas')});
  const addr = await app.start(0,'127.0.0.1');
  const url = 'http://127.0.0.1:' + addr.port;
  const events = new EventEmitter();
  const options = {userData:path.join(root,'settings'),safeStorage:storage,onEvent:e=>events.emit(e.type,e)};
  const client = createCloudClient(options);
  client.setConfig({serverUrl:url,mode:'cloud'});
  const connected = new Promise(resolve => {
    function observe(event) {
      if (event.state === 'connected') { events.off('ws:state',observe); resolve(); }
    }
    events.on('ws:state',observe);
  });
  await client.login({username:'test',password:'test'},true);
  await connected;
  t.after(async()=>{client.close(); await app.stop();});
  return {client,events,options,url};
}

test('AES-GCM vault roundtrip, randomized salt and IV, rejects wrong key and damaged tag', () => {
  const payload={providers:[{apiKey:'fixture-key'}]},pass='保险库 demo';
  const bundle=encryptVault(payload,pass), next=encryptVault(payload,pass);
  assert.notEqual(bundle.kdfSalt,next.kdfSalt);assert.notEqual(bundle.iv,next.iv);
  assert.equal(Buffer.from(bundle.authTag,'base64').length,16);
  assert.ok(bundle.meta.savedAt);
  assert.doesNotMatch(JSON.stringify(bundle),/fixture-key/);
  assert.deepEqual(decryptVault(bundle,pass),payload);
  assert.throws(()=>decryptVault(bundle,'wrong'),/^Error: 保险库密码错误或数据已损坏$/);
  assert.throws(()=>decryptVault({...bundle,authTag:bundle.authTag.slice(0,8)},pass),/保险库密码错误或数据已损坏/);
});

test('persisted config, OS-backed credentials, session restore, WebSocket event and origin switch', {timeout:20000}, async t => {
  const root=await temp(t), key=crypto.randomBytes(32);
  const safeStorage={isEncryptionAvailable:()=>true,encryptString(value) {
    const iv=crypto.randomBytes(16),cipher=crypto.createCipheriv('aes-256-ctr',key,iv);
    return Buffer.concat([iv,cipher.update(value),cipher.final()]);
  },decryptString(bytes) {
    const cipher=crypto.createDecipheriv('aes-256-ctr',key,bytes.subarray(0,16));
    return Buffer.concat([cipher.update(bytes.subarray(16)),cipher.final()]).toString();
  }};
  const {client,events,options}=await online(t,root,safeStorage);
  const cfg=client.setConfig({webdav:{url:'https://nas.local/dav/',username:'backup',password:'dav secret',localSyncDir:root}});
  assert.equal(cfg.webdav.hasPassword,true);
  assert.equal(client.getWebdav().password,'dav secret');
  const settings=await readJson(path.join(options.userData,'cloud-config.json'));
  assert.match(settings.webdav.passwordEnc,/^os:/);
  assert.doesNotMatch(JSON.stringify(settings),/dav secret/);
  assert.match((await readJson(path.join(options.userData,'cloud-session.json'))).tokenEnc,/^os:/);
  const event=once(events,'inbox:new');
  const {item}=await client.call('POST','/api/ideas/inbox',{title:'实时消息'});
  assert.equal((await event)[0].item.id,item.id);
  client.close();
  const restored=createCloudClient(options);
  t.after(()=>restored.close());
  assert.equal((await restored.session()).user.username,'test');
  restored.setConfig({serverUrl:'http://127.0.0.1:8788'});
  assert.equal((await restored.session()).user,null);
  await assert.rejects(fs.access(path.join(options.userData,'cloud-session.json')), {code:'ENOENT'});
});

test('patch-aware push, 4MB chunks, full/lite pull, lazy media, dedup, conflicting edits and deletes', {timeout:30000}, async t => {
  const root=await temp(t), {client}=await online(t,root);
  const projectId='film-id',name='夏天',projectDir=path.join(root,'origin',name);
  const media='05_storyboard/片段.mp4', text='02_script/剧本.md';
  const big=crypto.randomBytes(4*1024*1024+3817);
  async function put(rel,bytes) {
    const dest=path.join(projectDir,rel);
    await fs.mkdir(path.dirname(dest),{recursive:true});await fs.writeFile(dest,bytes);
  }
  await put(media,big);await put(text,'第一稿');
  await put('_cache/ignore','x');await put('foo.tmp','x');await put('edit.lock','x');
  await put('.dw_project.json',JSON.stringify({projectId,name}));
  const project={id:projectId,name},store=createProjectStore({directory:()=>projectDir});
  await store.cardsSave({schema:2,project,cards:[{id:'shot',stage:'05',card:{title:'镜头'}}]});
  await store.cardsPatch({project,ops:[{op:'upsert',id:'shot',card:{title:'修改后的镜头'}}]});
  const logs=[],push=()=>pushProject({client,projectDir,projectId,name,onProgress:p=>logs.push(p)});
  const first=await push();
  assert.equal(first.rev,1);assert.equal(first.uploadedBlobs,2);
  assert.ok(logs.filter(p=>p.detail===media && p.stage==='上传').length>=2);
  const manifest=(await client.call('GET','/api/projects/film-id/manifest')).project;
  assert.deepEqual(manifest.files.map(f=>f.relPath),[text,media]);
  assert.equal(manifest.snapshot.cards[0].card.title,'修改后的镜头');
  const pull=(base,mode)=>pullProject({client,projectsRoot:path.join(root,base),projectId,name,mode});
  const full=await pull('full','full'),lite=await pull('lite','lite');
  assert.deepEqual(await fs.readFile(path.join(full.projectDir,media)),big);
  assert.equal((await readSnapshot(full.projectDir)).cards[0].card.title,'修改后的镜头');
  assert.equal(await fs.readFile(path.join(lite.projectDir,text),'utf8'),'第一稿');
  await assert.rejects(fs.access(path.join(lite.projectDir,media)),{code:'ENOENT'});
  assert.equal((await readJson(path.join(lite.projectDir,'.dw_remote_blobs.json')))[media].size,big.length);
  const litePush=await pushProject({client,projectDir:lite.projectDir,projectId,name});
  assert.equal(litePush.uploadedBlobs,0);
  assert.equal((await client.call('GET','/api/projects/film-id/manifest')).project.fileCount,2);
  await ensureBlob({client,projectDir:lite.projectDir,relPath:media});
  assert.deepEqual(await fs.readFile(path.join(lite.projectDir,media)),big);
  assert.deepEqual(await readJson(path.join(lite.projectDir,'.dw_remote_blobs.json')),{});
  await assert.rejects(push(),e=>e.status===409 && e.reply.currentRev===2);
  await pullProject({client,projectsRoot:path.dirname(projectDir),projectId,name,mode:'full'});
  await fs.unlink(path.join(projectDir,text));
  await put('00_refs/note.txt','note');
  await push();
  const localShot=await readSnapshot(full.projectDir);
  localShot.cards[0].card.title='未上传的镜头';
  await fs.writeFile(path.join(full.projectDir,'.dw_cards.json'),JSON.stringify(localShot));
  await fs.writeFile(path.join(full.projectDir,text),'未提交剧本');
  const conflict=await pull('full','full');
  assert.equal((await readJson(conflict.conflictBackup)).snapshot.cards[0].card.title,'未上传的镜头');
  assert.equal(await fs.readFile(path.join(conflict.conflictBackup.slice(0,-5),text),'utf8'),'未提交剧本');
  await assert.rejects(fs.access(path.join(full.projectDir,text)),{code:'ENOENT'});
  assert.equal(await fs.readFile(path.join(full.projectDir,'00_refs/note.txt'),'utf8'),'note');
  assert.equal((await pull('full','full')).conflictBackup,undefined);
});

test('pull validates paths and hashes before committing local files or sync revision', async t => {
  const root=await temp(t), projectsRoot=path.join(root,'library'), dir=path.join(projectsRoot,'sample');
  await fs.mkdir(dir,{recursive:true});await fs.writeFile(path.join(dir,'a.md'),'original');
  const hash=crypto.createHash('sha256').update('remote').digest('hex');
  const project={name:'sample',projectId:'s',rev:3,files:[{relPath:'../outside',sha256:hash,size:6}],snapshot:{},meta:{}};
  const {Readable}=require('node:stream');
  const client={getConfig:()=>({serverUrl:'http://test'}),call:async(m,route)=>route.includes('/manifest')?{project}:Readable.from([Buffer.from('broken')])};
  const pull=()=>pullProject({client,projectsRoot,projectId:'s',mode:'full'});
  await assert.rejects(pull(),/无效/);
  project.files[0].relPath='a.md';
  await assert.rejects(pull(),/校验/);
  assert.equal(await fs.readFile(path.join(dir,'a.md'),'utf8'),'original');
  await assert.rejects(fs.access(path.join(dir,'.dw_cloud_sync.json')),{code:'ENOENT'});
  await assert.rejects(ensureBlob({client,projectDir:dir,relPath:'.dw_cards.json',sha256:hash}),/无效/);
});

test('interrupted local installation replays the verified files before the next project read', async t => {
  const root=await temp(t), dir=path.join(root,'film'),stage=path.join(dir,'.dw_cloud_pull_123456');
  await fs.mkdir(stage,{recursive:true});
  await fs.writeFile(path.join(dir,'clip.txt'),'already installed');
  await fs.writeFile(path.join(stage,'.dw_cloud_sync.json'),JSON.stringify({rev:5}));
  await fs.writeFile(path.join(dir,'.dw_cloud_apply.json'),JSON.stringify({
    stage:path.basename(stage),remove:[],write:['clip.txt','.dw_cloud_sync.json']
  }));
  const {finishPending}=require('./cloud-pull-commit');
  await finishPending(dir);
  await finishPending(dir);
  assert.equal(await fs.readFile(path.join(dir,'clip.txt'),'utf8'),'already installed');
  assert.deepEqual(await readJson(path.join(dir,'.dw_cloud_sync.json')),{rev:5});
  assert.deepEqual((await fs.readdir(dir)).sort(),['.dw_cloud_sync.json','clip.txt']);
});

test('desktop bridge uses renderer argument order, returns structured errors and forwards events', {timeout:15000}, async t => {
  const root=await temp(t), server=createCloudServer({dataDir:path.join(root,'nas')});
  const {port}=await server.start(0,'127.0.0.1');
  const handlers=new Map(), app=new EventEmitter(), web=new EventEmitter();
  const url=pathToFileURL(path.join(__dirname,'../renderer/index.html')).href;
  const frame={url};
  Object.assign(web,{mainFrame:frame,isDestroyed:()=>false,getURL:()=>url,send:(ch,p)=>web.emit(ch,p)});
  Object.assign(app,{getPath:()=>path.join(root,'settings'),whenReady:()=>Promise.resolve()});
  const projectsRoot=path.join(root,'projects'),store=createProjectStore({directory:p=>path.join(projectsRoot,p.name)});
  registerCloud({app,windows:{main:{webContents:web}},ipcMain:{handle:(k,f)=>handlers.set(k,f)},store,resolveProjectsBase:()=>projectsRoot});
  t.after(async()=>{app.emit('before-quit');await server.stop();});
  const ipc=new EventEmitter();
  ipc.invoke=(ch,...args)=>handlers.get(ch)({sender:web,senderFrame:frame},...args);
  let api;
  require('node:vm').runInNewContext(await fs.readFile(path.join(__dirname,'../preload/preload.js'),'utf8'),{
    require:()=>({ipcRenderer:ipc,webFrame:{},contextBridge:{exposeInMainWorld:(k,v)=>{if(k==='dwDesktop')api=v;}}}),
    location:{protocol:'file:',pathname:'/renderer/test.html'},process:{argv:[]},window:{addEventListener(){}},
    document:{addEventListener(){}},console,setTimeout,clearTimeout
  });
  assert.equal((await api.cloudConfigGet()).config.mode,'local');
  const serverUrl='http://127.0.0.1:'+port;
  assert.equal((await api.cloudHealth(serverUrl)).initialized,false);
  const admin=await api.cloudSetupAdmin({serverUrl,username:'admin',password:'pass'});
  assert.equal(admin.user.role,'admin');assert.equal(admin.token,undefined);
  const member=(await api.cloudAdminUserCreate({username:'member',password:'pass',role:'member'})).user;
  assert.equal((await api.cloudAdminUserUpdate(member.id,{displayName:'甲'})).user.displayName,'甲');
  const stages={'00':{access:'edit',canApprove:false}};
  await api.cloudAdminPermSet(member.id,'film',stages);
  assert.deepEqual((await api.cloudAdminPermGet(member.id)).permissions,{film:stages});
  assert.equal((await api.cloudVaultUpload({payload:{apiKey:'private'},passphrase:'vault'})).ok,true);
  assert.deepEqual((await api.cloudVaultDownload({passphrase:'vault'})).payload,{apiKey:'private'});
  assert.equal((await api.cloudVaultDownload({passphrase:'bad'})).ok,false);
  await fs.mkdir(path.join(projectsRoot,'Film'),{recursive:true});
  await fs.writeFile(path.join(projectsRoot,'Film','note.md'),'台词');
  const sync=await api.cloudProjectPush({name:'Film',projectId:'film'});
  assert.equal(sync.rev,1);
  assert.equal((await api.cloudProjectsList()).projects[0].projectId,'film');
  assert.equal((await api.cloudProjectPull({name:'Copy',projectId:'film',mode:'full'})).ok,true);
  assert.equal((await api.cloudBlobEnsure({name:'Copy',relPath:'note.md'})).ok,true);
  await api.cloudConfigSet({webdav:{localSyncDir:path.join(root,'netdisk')}});
  assert.equal((await api.cloudBackupExport({name:'Copy',target:'localDir'})).files,1);
  const connected=await api.cloudSession();
  assert.equal(connected.user.username,'admin');
  const login=await fetch(serverUrl+'/api/auth/login',{method:'POST',body:JSON.stringify({username:'admin',password:'pass'})});
  const {token}=await login.json(),evt=once(web,'dw:cloud-event');
  await fetch(serverUrl+'/api/ideas/inbox',{method:'POST',headers:{Authorization:'Bearer '+token},body:JSON.stringify({title:'片名'})});
  const [pushed]=await evt;
  assert.equal(pushed.type,'inbox:new');
  assert.equal((await api.cloudInboxUpdate(pushed.item.id,{status:'imported'})).item.status,'imported');
  assert.equal((await api.cloudInboxList()).items.length,1);
  await api.cloudInboxDelete(pushed.item.id);
  assert.equal((await api.cloudInboxList()).items.length,0);
  await api.cloudAdminUserDelete(member.id);
  assert.equal((await api.cloudAdminUsersList()).users.length,1);
  assert.equal((await handlers.get('dw:cloud-config-get')({sender:{}})).ok,false);
  assert.equal((await api.cloudLogout()).ok,true);
  assert.equal((await api.cloudSession()).user,null);
  assert.equal((await api.cloudLogin({username:'admin',password:'pass'})).ok,true);
});

test('local folder and WebDAV backups contain committed cards, nested media and encrypted optional vault', async t => {
  const root=await temp(t), projectDir=path.join(root,'project'),localDir=path.join(root,'netdisk');
  await fs.mkdir(path.join(projectDir,'media','嵌套'),{recursive:true});
  const rel='media/嵌套/clip #1.mp4',media=Buffer.from([0,1,255]);
  await fs.writeFile(path.join(projectDir,rel),media);
  await fs.writeFile(path.join(projectDir,'.dw_cards.json'),JSON.stringify({schema:2,cards:[],rev:1}));
  const args={projectDir,projectName:'场景 A',vaultBundle:encryptVault({key:'demo'},'secret')};
  const local=await exportBackup({...args,mode:'localDir',localDir});
  const manifest=await readJson(path.join(local.destination,'project.dwbackup.json'));
  assert.deepEqual(manifest.files,[rel]);assert.deepEqual(manifest.vault,args.vaultBundle);
  assert.equal(manifest.snapshot.rev,1);assert.deepEqual(await fs.readFile(path.join(local.destination,'files',rel)),media);
  await assert.rejects(exportBackup({...args,localDir:path.join(projectDir,'backup'),mode:'localDir'}),/备份目录/);
  const dirs=new Set(['/dav']),puts=new Map();
  const server=http.createServer(async(req,res)=>{
    assert.equal(req.headers.authorization,'Basic '+Buffer.from('me:pw').toString('base64'));
    const file=decodeURIComponent(req.url),parent=path.posix.dirname(file);
    if (!dirs.has(parent)) {res.writeHead(409);res.end();return;}
    if (req.method==='MKCOL') dirs.add(file);
    else {
      assert.equal(req.method,'PUT');
      const parts=[];for await(const p of req)parts.push(p);
      puts.set(file,Buffer.concat(parts));
    }
    res.writeHead(201);res.end();
  });
  server.listen(0,'127.0.0.1');await once(server,'listening');
  t.after(()=>new Promise(r=>{server.close(r);server.closeAllConnections();}));
  const result=await exportBackup({...args,mode:'webdav',webdav:{url:'http://127.0.0.1:'+server.address().port+'/dav',username:'me',password:'pw'}});
  const dst=decodeURIComponent(new URL(result.destination).pathname);
  assert.deepEqual(puts.get(dst+'/files/'+rel),media);
  assert.equal(JSON.parse(puts.get(dst+'/project.dwbackup.json')).snapshot.rev,1);
  assert.equal([...puts.keys()].pop(),dst+'/project.dwbackup.json');
});

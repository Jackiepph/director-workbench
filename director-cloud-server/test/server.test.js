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
const os = require('node:os');
const path = require('node:path');
const http = require('node:http');
const crypto = require('node:crypto');
const { once } = require('node:events');
const { createCloudServer } = require('../src/server');

async function fixture(t) {
  const dataDir = await fs.mkdtemp(path.join(os.tmpdir(), 'dw-server-'));
  let app, base;
  async function start() {
    app = createCloudServer({ dataDir });
    const addr = await app.start(0, '127.0.0.1');
    base = 'http://127.0.0.1:' + addr.port;
  }
  await start();
  t.after(async () => { await app.stop(); await fs.rm(dataDir, { recursive: true, force: true }); });
  async function api(method, route, data, token, status = 200) {
    const res = await fetch(base + route, { method,
      headers: { ...(token && { Authorization: 'Bearer ' + token }), 'Content-Type': Buffer.isBuffer(data) ? 'application/octet-stream' : 'application/json' },
      body: Buffer.isBuffer(data) ? data : JSON.stringify(data) });
    const reply = await res.json();
    assert.equal(res.status, status, method + ' ' + route + ' ' + JSON.stringify(reply));
    assert.equal(reply.ok, status === 200);
    return reply;
  }
  const credentials = { username: 'admin', displayName: '导演', password: 'fixture-admin' };
  const setup = () => api('POST','/api/auth/setup-admin',credentials);
  async function member(admin) {
    const m = { username: 'editor', displayName: '剪辑', password: 'fixture-member', role: 'member' };
    const created = await api('POST','/api/admin/users',m,admin);
    const login = await api('POST','/api/auth/login',m);
    assert.equal(login.user.id, created.user.id);
    return login;
  }
  return { api, setup, member, credentials, dataDir, get base() { return base; },
    restart: async () => { await app.stop(); await start(); } };
}
// Independent RFC 6455 peer for the NAS tests, including on Node 20 without global WebSocket.
async function socketPeer(t, base, token) {
  const key = crypto.randomBytes(16).toString('base64');
  const req = http.get(base + '/api/ws?token=' + encodeURIComponent(token), { headers: {
    Upgrade: 'websocket', Connection: 'upgrade', 'Sec-WebSocket-Version': 13, 'Sec-WebSocket-Key': key } });
  const [response, socket] = await once(req, 'upgrade');
  assert.equal(response.headers['sec-websocket-accept'], crypto.createHash('sha1')
    .update(key + '258EAFA5-E914-47DA-95CA-C5AB0DC85B11').digest('base64'));
  t.after(() => socket.destroy());
  const pending = [], frames = [];
  let input = Buffer.alloc(0);
  socket.on('data', bytes => {
    input = Buffer.concat([input, bytes]);
    while (input.length >= 2) {
      let n = input[1], h = 2;
      if (n === 126) { if (input.length < 4) break; n = input.readUInt16BE(2); h = 4; }
      if (input.length < h + n) break;
      const frame = { op: input[0] & 15, data: input.subarray(h,h+n).toString() };
      if (pending.length) pending.shift()(frame);
      else frames.push(frame);
      input = input.subarray(h+n);
    }
  });
  return { ping() { socket.write(Buffer.from([137, 129, 1, 2, 3, 4, 65 ^ 1])); },
    next: () => frames.length ? Promise.resolve(frames.shift()) : new Promise(r => pending.push(r)), frames };
}

test('health, CORS, published mobile files, setup, password changes, admin guards and durable login', async t => {
  const f = await fixture(t), { api } = f;
  const health = await api('GET','/api/health');
  assert.equal(health.version,'2.0.0'); assert.equal(health.initialized,false); assert.equal(typeof health.time,'number');
  const preflight = await fetch(f.base + '/api/auth/me',{method:'OPTIONS',headers:{Origin:'capacitor://localhost'}});
  assert.equal(preflight.status,204); assert.equal(preflight.headers.get('access-control-allow-origin'),'*');
  assert.match(preflight.headers.get('access-control-allow-headers'),/Authorization/);
  assert.equal((await fetch(f.base,{redirect:'manual'})).headers.get('location'),'/mobile/');
  for (const page of ['/mobile','/mobile/','/mobile/app.js','/mobile/manifest.json','/mobile/sw.js']) {
    const res = await fetch(f.base + page); assert.equal(res.status,200); assert.ok((await res.text()).length);
  }
  assert.equal((await fetch(f.base + '/mobile/missing')).status,404);
  const results = await Promise.all([1,2].map(() => fetch(f.base + '/api/auth/setup-admin',{
    method:'POST',body:JSON.stringify(f.credentials)})));
  assert.deepEqual(results.map(r=>r.status).sort(),[200,409]);
  const admin = await results.find(r=>r.ok).json(), a = admin.token;
  assert.equal(admin.user.role,'admin'); assert.deepEqual(admin.permissions,{});
  assert.equal((await api('GET','/api/health')).initialized,true);
  const claims = JSON.parse(Buffer.from(a.split('.')[1],'base64url'));
  assert.equal(claims.exp-claims.iat,30*86400);
  await api('GET','/api/auth/me',undefined,undefined,401);
  await api('GET','/api/auth/me',undefined,'bad',401);
  await api('POST','/api/auth/login',{...f.credentials,password:'wrong'},undefined,401);
  const member = await f.member(a), m = member.token, id = member.user.id;
  const list = await api('GET','/api/admin/users',undefined,a);
  assert.equal(list.users.length,2); assert.doesNotMatch(JSON.stringify(list),/passwordHash|"salt"|epoch/);
  await api('GET','/api/admin/users',undefined,m,403);
  await api('DELETE','/api/admin/users/'+admin.user.id,undefined,a,409);
  await api('PATCH','/api/admin/users/'+admin.user.id,{disabled:true},a,409);
  await api('PATCH','/api/admin/users/'+admin.user.id,{role:'member'},a,409);
  await api('PATCH','/api/admin/users/'+id,{password:'changed',displayName:'新名字'},a);
  await api('GET','/api/auth/me',undefined,m,401);
  const login = {username:member.user.username,password:'changed'};
  assert.equal((await api('POST','/api/auth/login',login)).user.displayName,'新名字');
  await api('PATCH','/api/admin/users/'+id,{disabled:true},a);
  await api('POST','/api/auth/login',login,undefined,403);
  await f.restart();
  assert.equal((await api('GET','/api/auth/me',undefined,a)).user.id,admin.user.id);
  await api('DELETE','/api/admin/users/'+id,undefined,a);
  assert.equal((await api('GET','/api/admin/users',undefined,a)).users.length,1);
});

test('project permissions, scoped WebSocket events, manifest CAS and concurrent revisions', {timeout:15000}, async t => {
  const f = await fixture(t), a = (await f.setup()).token, member = await f.member(a), m = member.token;
  const adminWS = await socketPeer(t,f.base,a), memberWS = await socketPeer(t,f.base,m);
  const route='/api/projects/film/manifest', perm='/api/admin/permissions/'+member.user.id;
  const project = { baseRev:0,name:'短片',meta:{},snapshot:{cards:[{id:'1',stage:'05',card:{title:'镜头'}}]},files:[] };
  assert.equal((await f.api('PUT',route,project,a)).rev,1);
  assert.equal(JSON.parse((await adminWS.next()).data).type,'project:updated');
  assert.equal((await f.api('GET','/api/projects',undefined,m)).projects.length,0);
  await f.api('GET',route,undefined,m,403);
  const stages={'00':{access:'view',canApprove:false},'05':{access:'edit',canApprove:true}};
  const update=await f.api('PUT',perm+'/film',{stages},a);
  assert.deepEqual(update.permissions,{film:stages});
  assert.equal(JSON.parse((await memberWS.next()).data).type,'permissions:updated');
  assert.deepEqual((await f.api('GET',perm,undefined,a)).permissions,update.permissions);
  assert.deepEqual((await f.api('GET','/api/auth/me',undefined,m)).permissions,update.permissions);
  assert.equal((await f.api('GET','/api/projects',undefined,m)).projects[0].name,'短片');
  assert.deepEqual((await f.api('GET',route,undefined,m)).project.snapshot,project.snapshot);
  await f.api('PUT',route,{...project,baseRev:1},m,403);
  const denied=await f.api('PUT',route,{...project,baseRev:1,touchedStages:['00']},m,403);
  assert.equal(denied.error,'FORBIDDEN_STAGE'); assert.equal(denied.stage,'00');
  await f.api('PUT',route,{...project,touchedStages:['05'],snapshot:{cards:[{id:'2',stage:'06'}]}},m,403);
  await f.api('PUT',perm+'/film',{stages:{...stages,'05':{access:'edit',canApprove:false}}},a);
  assert.equal(JSON.parse((await memberWS.next()).data).type,'permissions:updated');
  await f.api('PUT',route,{...project,baseRev:1,touchedStages:['05'],
    snapshot:{cards:[{id:'1',stage:'05',card:{status:'approved'}}]}},m,403);
  const edit={...project,baseRev:1,touchedStages:['05'],snapshot:{cards:[{id:'1',stage:'05',card:{title:'修改'}}]}};
  assert.equal((await f.api('PUT',route,edit,m)).rev,2);
  assert.equal(JSON.parse((await memberWS.next()).data).rev,2);
  const conflict=await f.api('PUT',route,edit,m,409);
  assert.equal(conflict.error,'REV_CONFLICT'); assert.equal(conflict.currentRev,2);
  const simultaneous=await Promise.all([1,2].map(()=>fetch(f.base+route,{method:'PUT',
    headers:{Authorization:'Bearer '+a},body:JSON.stringify({...edit,baseRev:2})})));
  assert.deepEqual(simultaneous.map(r=>r.status).sort(),[200,409]);
  assert.equal((await f.api('GET',route,undefined,a)).project.rev,3);
});

test('private inbox CRUD and filters, WebSocket ping/pong and unicast, opaque per-user vault', {timeout:15000}, async t => {
  const f=await fixture(t), a=(await f.setup()).token, m=(await f.member(a)).token;
  const ws=await socketPeer(t,f.base,m), adminWS=await socketPeer(t,f.base,a);
  ws.ping(); assert.deepEqual(await ws.next(),{op:10,data:'A'});
  const route='/api/ideas/inbox', create={title:'便签',body:'内容',tags:['夜'],source:'mobile',
    attachments:[{name:'图',mime:'image/png',dataUrl:'data:image/png;base64,YQ=='},{name:'附件',sha256:'a'.repeat(64)}]};
  const first=(await f.api('POST',route,create,m)).item;
  const pushed=JSON.parse((await ws.next()).data);
  assert.equal(pushed.type,'inbox:new');assert.deepEqual(pushed.item,first);
  const second=(await f.api('POST',route,create,m)).item;
  assert.deepEqual((await f.api('GET',route+'?status=all',undefined,m)).items.map(i=>i.id),[second.id,first.id]);
  assert.equal((await f.api('GET',route,undefined,a)).items.length,0);
  await f.api('PATCH',route+'/'+first.id,{status:'archived'},a,404);
  const patch={status:'imported',title:'导入',body:'新正文',tags:[],importedProjectId:'film'};
  const updated=(await f.api('PATCH',route+'/'+first.id,patch,m)).item;
  assert.equal(updated.importedProjectId,'film');
  assert.equal((await f.api('GET',route+'?status=imported',undefined,m)).items[0].id,first.id);
  assert.equal((await f.api('GET',route+'?status=unread',undefined,m)).items[0].id,second.id);
  await f.api('PATCH',route+'/'+first.id,{status:'archived'},m);
  assert.equal((await f.api('GET',route+'?status=archived',undefined,m)).items.length,1);
  await f.api('DELETE',route+'/'+first.id,undefined,m);
  assert.equal(adminWS.frames.length,0);
  assert.deepEqual(await f.api('GET','/api/vault',undefined,m),{ok:true,exists:false,vault:null});
  const bundle={version:1,kdfSalt:'salt',iv:'iv',authTag:'tag',ciphertext:'ciphertext',meta:{savedAt:1}};
  const {updatedAt}=await f.api('PUT','/api/vault',bundle,m);
  await f.restart();
  assert.deepEqual((await f.api('GET','/api/vault',undefined,m)).vault,{...bundle,updatedAt});
  assert.equal((await f.api('GET','/api/vault',undefined,a)).exists,false);
  assert.equal((await f.api('GET',route,undefined,m)).items[0].id,second.id);
});

test('chunk ownership, restart/resume, integrity, atomic blob placement, ranges and empty content', async t => {
  const f=await fixture(t), a=(await f.setup()).token, m=(await f.member(a)).token;
  const bytes=Buffer.from('0123456789'), sha256=crypto.createHash('sha256').update(bytes).digest('hex');
  const init={sha256,size:10,chunkSize:4,mime:'application/octet-stream'};
  const check=()=>f.api('POST','/api/blobs/check',{hashes:[sha256]},a);
  assert.deepEqual((await check()).missing,[sha256]);
  const upload='/api/blobs/upload/', {sessionId}=await f.api('POST',upload+'init',init,a);
  const route=upload+sessionId+'/';
  await f.api('PUT',route+'0',bytes.subarray(0,4),m,404);
  assert.equal((await f.api('PUT',route+'1',bytes.subarray(4,8),a)).received,4);
  await f.restart();
  const resume=await f.api('POST',upload+'init',init,a);
  assert.equal(resume.sessionId,sessionId); assert.deepEqual(resume.uploadedChunks,[1]);
  await f.api('POST',route+'complete',undefined,a,409);
  await f.api('PUT',route+'0',Buffer.from('BAD!'),a);
  await f.api('PUT',route+'2',bytes.subarray(8),a);
  assert.equal((await f.api('POST',route+'complete',undefined,a,400)).error,'HASH_MISMATCH');
  assert.deepEqual((await check()).missing,[sha256]);
  assert.equal((await f.api('PUT',route+'0',bytes.subarray(0,4),a)).chunkIndex,0);
  const done=await f.api('POST',route+'complete',undefined,a);
  assert.equal(done.sha256,sha256);assert.equal(done.size,10);
  assert.deepEqual((await check()).existing,[sha256]);
  assert.deepEqual(await fs.readFile(path.join(f.dataDir,'blobs',sha256.slice(0,2),sha256)),bytes);
  assert.deepEqual(await fs.readdir(path.join(f.dataDir,'uploads')),[]);
  for (const [range,status,want] of [[null,200,'0123456789'],['bytes=3-6',206,'3456'],['bytes=-2',206,'89'],['bytes=7-',206,'789'],['bytes=20-',416,null]]) {
    const res=await fetch(f.base+'/api/blobs/'+sha256,{headers:{Authorization:'Bearer '+a,...(range && {Range:range})}});
    assert.equal(res.status,status);
    if (range === 'bytes=3-6') assert.equal(res.headers.get('content-range'),'bytes 3-6/10');
    if (want!==null) assert.equal(await res.text(),want);
  }
  const empty=crypto.createHash('sha256').digest('hex');
  const zero=await f.api('POST',upload+'init',{sha256:empty,size:0},a);
  assert.equal((await f.api('POST',upload+zero.sessionId+'/complete',undefined,a)).size,0);
});

test('atomic WAL checkpoint recovers metadata and later revisions after restart', async t => {
  const f=await fixture(t), {token}=await f.setup();
  const route='/api/projects/cut/manifest';
  for(let rev=0;rev<66;rev++) {
    const reply=await f.api('PUT',route,{baseRev:rev,name:'剪辑',meta:{iteration:rev},snapshot:{},files:[]},token);
    assert.equal(reply.rev,rev+1);
  }
  assert.equal(JSON.parse(await fs.readFile(path.join(f.dataDir,'state.json'))).seq,64);
  await f.restart();
  const {project}=await f.api('GET',route,undefined,token);
  assert.equal(project.rev,66);assert.equal(project.meta.iteration,65);
  assert.equal((await f.api('PUT',route,{baseRev:66,name:'剪辑',files:[]},token)).rev,67);
});

/*
 * 导演工作台 · Director Workbench (DWB)
 * Copyright (c) 2026 二次元bug
 * Repository: https://github.com/Jackiepph/director-workbench
 * License: PolyForm-Noncommercial-1.0.0 (Non-Commercial Open Source)
 */
'use strict';
const path=require('node:path');
const fs=require('node:fs');
const fsp=fs.promises;
module.exports=function registerScripts({ipcMain,nativeImage,cardsDir550,projectDirByName,ensureDir,scriptDocument}){
  ipcMain.handle('dw:subtitle-srt', async (_e, payload) => {
    try {
      const req = payload || {};
      const cues = Array.isArray(req.cues) ? req.cues : [];
      const pad = (n, w) => String(Math.floor(n)).padStart(w, '0');
      const tc = (t) => {
        t = Math.max(0, Number(t) || 0);
        const ticks=Math.round(t*1000);
        const h=Math.floor(ticks/3600000),m=Math.floor(ticks/60000)%60,sec=Math.floor(ticks/1000)%60,ms=ticks%1000;
        return pad(h, 2) + ':' + pad(m, 2) + ':' + pad(sec, 2) + ',' + pad(ms, 3);
      };
      const NLC = String.fromCharCode(10);
      const body = cues.map((c, i) => (i + 1) + NLC + tc(c.start) + ' --> ' + tc(c.end) + NLC + String(c.text || '') + NLC).join(NLC);
      const stage = String(req.stage || '06').replace(/[^0-9]/g, '') || '06';
      const dirs = { '05': '05_storyboard', '06': '06_shots', '07': '07_delivery' };
      const root=cardsDir550(req.project),dir=path.join(root,dirs[stage] || '06_shots');
      ensureDir(dir);
      const file = path.join(dir, path.basename(String(req.name || ('字幕_' + stage))) + '.srt');
      fs.writeFileSync(file, body, 'utf8');
      return { ok: true, path: file, relPath: path.relative(root, file).split(path.sep).join('/'), count: cues.length };
    } catch (e) { return { ok: false, error: String((e && e.message) || e) }; }
  });


  ipcMain.handle('dw:read-text-file', async (_e, req) => {
    try {
      const fp = String((req && req.path) || '').trim();
      if (!fp) return { ok: false, error: 'NO_PATH' };
      if (!fs.existsSync(fp)) return { ok: false, error: 'NOT_FOUND' };
      const st = fs.statSync(fp);
      if (!st.isFile()) return { ok: false, error: 'NOT_FILE' };
      if (st.size > 8 * 1024 * 1024) return { ok: false, error: 'TOO_LARGE' };
      let text = fs.readFileSync(fp, 'utf8');
      if (text.charCodeAt(0) === 0xFEFF) text = text.slice(1);
      return { ok: true, text: text, size: st.size };
    } catch (e) { return { ok: false, error: String((e && e.message) || e) }; }
  });


  ipcMain.handle('dw:script-notes', (_event, req={}) => {
    try {
      if(!req.project?.name) throw Error('缺少项目');
      const file=path.join(cardsDir550(req.project),'02_script','创作笔记.json');
      const notes=fs.existsSync(file) ? JSON.parse(fs.readFileSync(file,'utf8').replace(/^\uFEFF/,'')) : [];
      if(!Array.isArray(notes)) throw Error('笔记存档格式错误');
      if(req.action==='list') return {ok:true,notes};
      const at=notes.findIndex(n=>n.id===req.id);
      const priority=['normal','attention','important'].includes(req.priority)?req.priority:'normal';
      if(req.action==='add'){
        if(!String(req.body||'').trim()) throw Error('请填写笔记');
        const anchor=req.anchor;
        const location=Number.isInteger(anchor?.start) && anchor.start>=0
          ? {start:anchor.start,before:String(anchor.before||'').slice(-48),after:String(anchor.after||'').slice(0,48)} : undefined;
        notes.unshift({id:require('crypto').randomUUID(),version:String(req.version||''),quote:String(req.quote||''),
          anchor:location,priority,body:req.body.trim(),at:new Date().toISOString()});
      }else{
        if(at<0 || req.previous!==notes[at].body || (req.previousPriority && req.previousPriority!==(notes[at].priority||'normal'))) throw Error('笔记已变化，请重新打开核对');
        if(req.action==='delete') notes.splice(at,1);
        else if(req.action==='update' && String(req.body||'').trim()){
          notes[at].body=req.body.trim();
          if(req.priority) notes[at].priority=priority;
        }
        else throw Error('无效的笔记操作');
      }
      fs.mkdirSync(path.dirname(file),{recursive:true});
      const temp=file+'.'+require('crypto').randomUUID()+'.tmp';
      try{ fs.writeFileSync(temp,JSON.stringify(notes,null,2),'utf8'); fs.renameSync(temp,file); }
      finally{ fs.rmSync(temp,{force:true}); }
      return {ok:true,notes};
    }catch(error){ return {ok:false,error:error.message}; }
  });
  ipcMain.handle('dw:script-save', async (_e, req) => {
    try {
      if(req && req.newScriptRevision){
        const dir = cardsDir550(req.project);
        const sub = path.join(dir,'02_script');
        const hist = path.join(sub,'历史版本');
        fs.mkdirSync(hist,{recursive:true});
        let next = Number(String(req.version).replace(/^v/i,'')) || 1;
        for(const name of fs.readdirSync(hist)){
          const match = /^剧本_v(\d+)\.md$/i.exec(name);
          if(match) next = Math.max(next,Number(match[1])+1);
        }
        for(const removed of removedScriptVersions(hist))next=Math.max(next,Number(removed.slice(1))+1);
        const temp = path.join(sub,'.script-'+require('crypto').randomUUID()+'.tmp');
        const current = path.join(sub,'剧本.md');
        let created = '';
        try{
          if(req.baseline && /^v\d+$/i.test(req.baseline.v)){
            const old = path.join(hist,'剧本_'+req.baseline.v+'.md');
            const saved = fs.readFileSync(current,'utf8');
            if(saved!==req.baseline.text) throw Error('磁盘当前稿已变化，请重新打开项目');
            if(fs.existsSync(old)){
              if(fs.readFileSync(old,'utf8')!==saved) throw Error('历史版本号已被占用');
            }else fs.copyFileSync(current,old,fs.constants.COPYFILE_EXCL);
            next = Math.max(next,Number(req.baseline.v.slice(1))+1);
          }
          fs.writeFileSync(temp,String(req.text),'utf8');
          for(;;){
            const version = 'v'+String(next++).padStart(3,'0');
            const revision = path.join(hist,'剧本_'+version+'.md');
            try{ fs.copyFileSync(temp,revision,fs.constants.COPYFILE_EXCL); }
            catch(err){ if(err.code==='EEXIST') continue; throw err; }
            created = revision;
            fs.renameSync(temp,current);
            return {ok:true,path:current,dir:sub,version};
          }
        }catch(err){
          if(created) fs.rmSync(created,{force:true});
          throw err;
        }finally{
          fs.rmSync(temp,{force:true});
        }
      }
      return await scriptDocument(req || {},true);
    } catch (e) { return { ok: false, error: String((e && e.message) || e) }; }
  });

  // Seed revisions are supplied by the renderer. Remember explicit removals alongside the archive.
  function removedScriptVersions(hist){
    const file = path.join(hist,'.removed-versions.json');
    return fs.existsSync(file) ? JSON.parse(fs.readFileSync(file,'utf8')) : [];
  }
  ipcMain.handle('dw:script-delete-version', (_event, req)=>{
    try{
      const {project,version,current,nextCurrent} = req;
      const valid = v=>/^v\d+$/i.test(v?.v) && typeof v.text==='string';
      if(!project?.name || !valid(version) || !valid(current) || !valid(nextCurrent) || nextCurrent.v===version.v)
        throw Error('请选择要删除和保留的剧本版本');
      const sub = path.join(cardsDir550(project),'02_script'), hist = path.join(sub,'历史版本');
      const archive = v=>path.join(hist,'剧本_'+v+'.md');
      const cur = path.join(sub,'剧本.md'), target = archive(version.v);
      const content = file=>fs.existsSync(file) ? fs.readFileSync(file,'utf8') : null;
      const before = content(cur), archived = content(target);
      if(before!==null && before!==current.text || archived!==null && archived!==version.text)
        throw Error('磁盘版本已变化，请重新打开项目后比较');
      if(version.archived && archived===null) throw Error('磁盘历史稿已变化，请重新打开项目');
      const nextFile = archive(nextCurrent.v), retained = content(nextFile);
      if(retained!==null && retained!==nextCurrent.text) throw Error('保留版本已变化');
      fs.mkdirSync(hist,{recursive:true});
      const manifest = path.join(hist,'.removed-versions.json');
      const removed = removedScriptVersions(hist);
      const undo = [];
      function replace(file,data){
        const tmp = file+'.'+require('crypto').randomUUID()+'.tmp';
        try{ fs.writeFileSync(tmp,data,{flag:'wx'}); fs.renameSync(tmp,file); }
        finally{ fs.rmSync(tmp,{force:true}); }
      }
      function update(file,data){
        const prior=content(file);
        if(prior===data) return;
        replace(file,data);
        undo.push(()=>prior===null ? fs.unlinkSync(file) : replace(file,prior));
      }
      try{
        // A current-only draft needs a numbered archive to retain its identity after a deletion.
        if(retained===null) update(nextFile,nextCurrent.text);
        update(cur,nextCurrent.text);
        if(!removed.includes(version.v)) update(manifest,JSON.stringify([...removed,version.v]));
        if(archived!==null) fs.unlinkSync(target);
      }catch(err){ for(const rollback of undo.reverse()) rollback(); throw err; }
      return {ok:true};
    }catch(err){ return {ok:false,error:err.message}; }
  });

  ipcMain.handle('dw:script-load', async (_e, req) => {
    try {
      if(req?.includeHistory){
        if(!req.project?.name) throw Error('未指定剧本项目');
        const sub = path.join(cardsDir550(req.project),'02_script');
        const hist = path.join(sub,'历史版本');
        const current = path.join(sub,'剧本.md');
        const read = file => ({text:fs.readFileSync(file,'utf8'), at:fs.statSync(file).mtime.toISOString()});
        const versions = [];
        if(fs.existsSync(hist)) for(const entry of fs.readdirSync(hist,{withFileTypes:true})){
          const match = /^剧本_v(\d+)\.md$/i.exec(entry.name);
          if(match && entry.isFile()) versions.push({v:'v'+match[1], ...read(path.join(hist,entry.name))});
        }
        versions.sort((a,b) => Number(a.v.slice(1))-Number(b.v.slice(1)));
        const found = fs.existsSync(current);
        return {ok:true,versions,removed:removedScriptVersions(hist),found,...(found ? read(current) : {})};
      }
      return await scriptDocument(req || {},false);
    } catch (e) { return { ok: false, text: '', error: String((e && e.message) || e) }; }
  });

  ipcMain.handle('dw:script-list', async (_e, req) => {
    try {
      const dir = projectDirByName(req && req.name);
      const sub = path.join(dir, '02_script');
      ensureDir(sub);
      const items = [];
      fs.readdirSync(sub).forEach((n) => {
        if (!/\.(md|txt|fountain)$/i.test(n)) return;
        const fp = path.join(sub, n);
        try {
          const st = fs.statSync(fp);
          if (!st.isFile()) return;
          items.push({ name: n, path: fp, size: st.size, at: st.mtime.toISOString() });
        } catch (_) {}
      });
      items.sort((a, b) => (a.at < b.at ? 1 : -1));
      return { ok: true, items: items, dir: sub };
    } catch (e) { return { ok: false, items: [], error: String((e && e.message) || e) }; }
  });


  ipcMain.handle('dw:save-asset-cover', (_event,req)=>{
    try{
      if(!req?.project?.name || !(req.bytes instanceof Uint8Array) || !req.bytes.length || req.bytes.length>32*1024*1024)
        throw Error('请选择 32 MB 以内的图片');
      const image = nativeImage.createFromBuffer(Buffer.from(req.bytes));
      if(image.isEmpty()) throw Error('无法读取图片');
      const {width,height} = image.getSize();
      const scaled = Math.max(width,height)>960 ? image.resize(width>=height?{width:960}:{height:960}) : image;
      const bytes = scaled.toPNG();
      const file = require('crypto').createHash('sha256').update(bytes).digest('hex')+'.png';
      const dir = cardsDir550(req.project), covers = path.join(dir,'.dw_covers');
      fs.mkdirSync(covers,{recursive:true});
      const dest = path.join(covers,file);
      if(!fs.existsSync(dest)){
        const tmp = dest+'.'+require('crypto').randomUUID()+'.tmp';
        try{ fs.writeFileSync(tmp,bytes,{flag:'wx'}); fs.renameSync(tmp,dest); }
        finally{ fs.rmSync(tmp,{force:true}); }
      }
      return {ok:true,file,dir};
    }catch(err){ return {ok:false,error:err.message}; }
  });
};

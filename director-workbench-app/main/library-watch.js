/*
 * 导演工作台 · Director Workbench (DWB)
 * Copyright (c) 2026 二次元bug
 * Repository: https://github.com/Jackiepph/director-workbench
 * License: PolyForm-Noncommercial-1.0.0 (Non-Commercial Open Source)
 */
'use strict';
const fs = require('node:fs');
const path = require('node:path');

// Parent watches survive replacement of a media directory and also detect a
// directory created after the window opened. Only media trees are recursive.
module.exports = function watchLibrary(publicDir, projectDir, send) {
  const handles = new Map(), changes = new Map();
  let timer, closed = false;
  function notify(scope, name) {
    if (closed) return;
    if (!changes.has(scope)) changes.set(scope,new Set());
    const paths = changes.get(scope);
    if (name && paths.size < 128) paths.add(String(name));
    clearTimeout(timer);
    timer = setTimeout(() => {
      const payload = Object.fromEntries([...changes].map(([scope,paths]) => [scope,[...paths]]));
      changes.clear();
      if (!closed) send(payload);
    },300);
  }
  function stop(dir) {
    handles.get(dir)?.close();
    handles.delete(dir);
  }
  function watch(dir, recursive, callback) {
    if (closed || handles.has(dir)) return;
    try {
      const handle = fs.watch(dir,{recursive,persistent:false},callback);
      handles.set(dir,handle);
      handle.on('error',() => {
        if (handles.get(dir) === handle) stop(dir);
      });
    } catch (err) {
      if (err.code !== 'ENOENT') console.warn('[library watch]',err.code);
    }
  }
  function tree(dir,scope) {
    const parent = path.dirname(dir), leaf = path.basename(dir);
    const attach = () => watch(dir,true,(_event,name) => notify(scope,name));
    watch(parent,false,(event,name) => {
      if (scope === 'project' && name === '.dw_cards.json') notify(scope,name);
      if (name && name !== leaf) return;
      if (event === 'rename' || !name) {
        stop(dir);
        attach();
        notify(scope,leaf);
      }
    });
    attach();
  }
  tree(publicDir,'public');
  if (projectDir) tree(path.join(projectDir,'04_assets'),'project');
  return () => {
    closed = true;
    clearTimeout(timer);
    for (const handle of handles.values()) handle.close();
    handles.clear();
    changes.clear();
  };
};

/*
 * 导演工作台 · Director Workbench (DWB)
 * Copyright (c) 2026 二次元bug
 * Repository: https://github.com/Jackiepph/director-workbench
 * License: PolyForm-Noncommercial-1.0.0 (Non-Commercial Open Source)
 */
'use strict';
const fs = require('node:fs/promises');
const path = require('node:path');
const {setTimeout:delay}=require('node:timers/promises');
const {randomUUID} = require('node:crypto');

async function atomicWrite(file, text) {
  await fs.mkdir(path.dirname(file), {recursive:true});
  const tmp = file + '.' + randomUUID() + '.tmp';
  try {
    await fs.writeFile(tmp, text, {flag:'wx'});
    for(let attempt=0;;attempt++){
      try{await fs.rename(tmp,file);break;}
      catch(error){
        // Windows may temporarily deny replacement while an indexer or preview holds a handle.
        if(attempt===8 || !['EBUSY','EPERM','EACCES'].includes(error.code))throw error;
        await delay(Math.min(120,4*2**attempt));
      }
    }
  } finally {
    await fs.rm(tmp, {force:true});
  }
}

async function optional(run, fallback) {
  try { return await run(); }
  catch (error) { if (error.code === 'ENOENT') return fallback; throw error; }
}
function readJson(file, fallback=null) {
  return optional(async()=>JSON.parse((await fs.readFile(file,'utf8')).replace(/^\uFEFF/,'')), fallback);
}

module.exports = {atomicWrite, optional, readJson};

/*
 * 导演工作台 · Director Workbench (DWB)
 * Copyright (c) 2026 二次元bug
 * Repository: https://github.com/Jackiepph/director-workbench
 * License: PolyForm-Noncommercial-1.0.0 (Non-Commercial Open Source)
 */
'use strict';
const fs=require('node:fs'),path=require('node:path'),{spawnSync}=require('node:child_process');
const root=path.resolve(__dirname,'..'),version=require('../package.json').devDependencies.electron;
const candidates=[process.env.DCTW_ELECTRON,path.join(root,'node_modules/electron/dist/electron.exe'),path.resolve(root,'../../../_shared/node_modules/electron/dist/electron.exe')];
const exe=candidates.find(f=>f&&fs.existsSync(f)&&fs.existsSync(path.join(path.dirname(f),'version'))&&fs.readFileSync(path.join(path.dirname(f),'version'),'utf8').trim()===version);
if(!exe)throw Error('需要 Electron '+version+'。请在源码目录安装依赖，或用 DCTW_ELECTRON 指定运行时。');
const env={...process.env};delete env.ELECTRON_RUN_AS_NODE;
const child=spawnSync(exe,[root,'--source-workspace',...process.argv.slice(2)],{cwd:root,env,stdio:'inherit'});
if(child.error)throw child.error;
process.exitCode=child.status??1;

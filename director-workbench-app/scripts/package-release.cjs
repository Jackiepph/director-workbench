/*
 * 导演工作台 · Director Workbench (DWB)
 * Copyright (c) 2026 二次元bug
 * Repository: https://github.com/Jackiepph/director-workbench
 * License: PolyForm-Noncommercial-1.0.0 (Non-Commercial Open Source)
 */
const fs=require('node:fs');
const path=require('node:path');
const os=require('node:os');
const {execFileSync}=require('node:child_process');
const appDir=path.resolve(__dirname,'..');
const manifest=require('../package.json');

const {releaseNumber}=require('../main/release-version');
function stageApplication(target,version=manifest.version){
  // Ship only executable source and runtime tools. Project libraries live outside the application.
  const copy=(file)=>{
    const dest=path.join(target,file);
    fs.mkdirSync(path.dirname(dest),{recursive:true});
    fs.copyFileSync(path.join(appDir,file),dest);
  };
  for(const [folder,extension] of [['main',/\.js$/],['preload',/\.js$/],['renderer',/\.html$/],['renderer/core',/\.(js|css)$/],['renderer/assets',/\.(png|jpe?g|webp|svg)$/i],['resources',/\.(ico|png)$/i]]){
    const dirPath=path.join(appDir,folder);
    if(!fs.existsSync(dirPath))continue;
    for(const entry of fs.readdirSync(dirPath,{withFileTypes:true}))
      if(entry.isFile() && extension.test(entry.name))copy(path.join(folder,entry.name));
  }
  copy('bin/ffmpeg.exe');
  const {name,productName,main,description,license}=manifest;
  fs.writeFileSync(path.join(target,'package.json'),JSON.stringify({name,version,productName,main,description,license,releaseChannel:'production'},null,2));
}
const releaseDirectory=path.resolve(appDir,'../../打包版本');
function build(output=releaseDirectory){
  const candidates=[path.join(appDir,'node_modules/electron/dist'),path.resolve(appDir,'../../../_shared/node_modules/electron/dist')];
  const runtime=candidates.find(dir=>fs.existsSync(path.join(dir,'electron.exe')) && fs.readFileSync(path.join(dir,'version'),'utf8').trim()===manifest.devDependencies.electron);
  if(!runtime)throw Error('缺少 Electron '+manifest.devDependencies.electron+' Windows x64 运行时');
  fs.mkdirSync(output,{recursive:true});
  const temp=fs.mkdtempSync(path.join(os.tmpdir(),'dctw-release-'));
  try{
    const root=path.join(temp,'导演工作台');
    fs.mkdirSync(root);
    for(const name of fs.readdirSync(runtime)){
      if(['log','resources'].includes(name))continue;
      fs.cpSync(path.join(runtime,name),path.join(root,name==='electron.exe'?'导演工作台.exe':name),{recursive:true});
    }
    const exeOut=path.join(root,'导演工作台.exe');
    const icoPath=path.join(appDir,'resources','icon.ico');
    const iconScript=path.join(__dirname,'embed-exe-icon.ps1');
    if(process.platform==='win32' && fs.existsSync(exeOut) && fs.existsSync(icoPath) && fs.existsSync(iconScript)){
      execFileSync('powershell.exe',['-NoProfile','-ExecutionPolicy','Bypass','-File',iconScript,'-ExePath',exeOut,'-IcoPath',icoPath],{windowsHide:true,stdio:'inherit'});
    }
    const [major,firstMinor]=manifest.version.split('.').map(Number);
    const previous=fs.readdirSync(output).map(file=>/^导演工作台-V(\d+)\.(\d{2})-win-x64\.zip$/i.exec(file))
      .filter(Boolean).map(match=>Number(match[1])*100+Number(match[2]));
    const ledger=path.join(__dirname,'last-release.json');
    const publish=path.resolve(output)===releaseDirectory;
    if(publish && fs.existsSync(ledger))previous.push(JSON.parse(fs.readFileSync(ledger,'utf8')).serial);
    const serial=Math.max(major*100+firstMinor,...previous.map(n=>n+1));
    const version=[Math.floor(serial/100),serial%100,0].join('.');
    stageApplication(path.join(root,'resources/app'),version);
    const name='导演工作台-V'+releaseNumber(version)+'-win-x64.zip';
    const zip=path.join(temp,name);
    execFileSync('tar.exe',['-a','-cf',zip,'导演工作台'],{cwd:temp,windowsHide:true,stdio:'inherit'});
    const dst=path.join(output,name);
    fs.copyFileSync(zip,dst,fs.constants.COPYFILE_EXCL);
    if(publish){
      fs.writeFileSync(ledger+'.tmp',JSON.stringify({serial,version:releaseNumber(version)})+'\n');
      fs.renameSync(ledger+'.tmp',ledger);
      for(const file of ['package.json','package-lock.json']){
        const target=path.join(appDir,file),source=fs.readFileSync(target,'utf8');
        let updated=source.replace(/("version"\s*:\s*")[^"]+/, (_match,prefix)=>prefix+version);
        if(file==='package-lock.json')updated=updated.replace(/(""\s*:\s*\{[^}]*?"version"\s*:\s*")[^"]+/,(_match,prefix)=>prefix+version);
        const check=JSON.parse(updated);
        if(check.version!==version||file==='package-lock.json'&&check.packages[''].version!==version)throw Error('源码版本同步失败：'+file);
        fs.writeFileSync(target+'.tmp',updated);fs.renameSync(target+'.tmp',target);
      }
    }
    return dst;
  }finally{
    if(path.dirname(temp)===path.resolve(os.tmpdir()) && path.basename(temp).startsWith('dctw-release-'))fs.rmSync(temp,{recursive:true,force:true});
  }
}
module.exports={stageApplication,build};
if(require.main===module)console.log(build());

/*
 * 导演工作台 · Director Workbench (DWB)
 * Copyright (c) 2026 二次元bug
 * Repository: https://github.com/Jackiepph/director-workbench
 * License: PolyForm-Noncommercial-1.0.0 (Non-Commercial Open Source)
 */
'use strict';
const electron=require('electron');
const {app,BrowserWindow,ipcMain,protocol,shell}=electron;
const path=require('node:path');
const {createProjectStore}=require('./project-store');
const {finishPending}=require('./cloud-pull-commit');
const {registerProjectStore}=require('./project-store-ipc');
const {registerMedia}=require('./media-service');

protocol.registerSchemesAsPrivileged([{scheme:'dwmedia',privileges:{
  standard:true,secure:true,supportFetchAPI:true,stream:true,bypassCSP:true
}}]);
const APP_NAME='导演工作台';
const PRODUCT_FULL="Director's Collaboration Tool Workspace";
const isDev=!app.isPackaged;
const sourceTest=app.commandLine.hasSwitch('source-workspace');
const production=sourceTest || !isDev || require('../package.json').releaseChannel==='production';
if(production && !app.commandLine.hasSwitch('user-data-dir')){
  app.setPath('userData',path.join(app.getPath('appData'),sourceTest?'DirectorWorkbench-Source':'DirectorWorkbench-Production'));
}
const inherited=sourceTest?path.join(path.dirname(app.getPath('userData')),'DirectorWorkbench-Production','project-library.json'):null;
const productionLibrary=require('./project-library')(app,inherited);
const windows={apiContext:{form:null,canvas:null}};
const workspace={currentDir:'',sites:[],inboxPaths:new Set()};
const paths=require('./workspace-paths')({app,isDev,production,productionLibrary,workspace});
const requestWindow=require('./window-payload')(ipcMain);
const services={app,BrowserWindow,ipcMain,protocol,shell,dialog:electron.dialog,session:electron.session,
  WebContentsView:electron.WebContentsView,Menu:electron.Menu,nativeImage:electron.nativeImage,
  APP_NAME,PRODUCT_FULL,isDev,production,productionLibrary,windows,workspace,requestWindow,...paths};

const platform=require('./platform-windows')(services);
const manager=require('./window-manager')({...services,platform});
const store=createProjectStore({
  directory:paths.projectDirectory,production,
  async validate(project,dir){
    await paths.validateDirectory(project,dir);
    await finishPending(dir);
  },
  bases:()=>[paths.resolveProjectsBase(),path.join(__dirname,'..','projects')],
  changed(dir){
    if(dir===workspace.currentDir && windows.manager && !windows.manager.isDestroyed()){
      windows.manager.webContents.send('dw:project-cards-changed');
      windows.manager.webContents.send('dw:library-changed', {project:[]});
    }
  }
});
const documents=registerProjectStore(ipcMain,app,store,{
  projectByName:name=>name?{name,root:paths.projectDirByName(name)}:undefined,
  trashItem:file=>shell.trashItem(file)
});
require('./cloud-ipc').registerCloud({...services, store, safeStorage:electron.safeStorage});
require('./script-files')({...services,...documents});
require('./project-management')({...services,store,setActiveProject:manager.setActiveProject});
require('./project-media-files')(services);
require('./generation-history')(services);
const ai=require('./ai-ipc')(services);
const media=registerMedia({...services,mediaRoots:()=>{
  const root=paths.resolveProjectsBase();
  return [root,workspace.currentDir || (!production && path.join(root,'雾港'))];
}});

require('./score-desk').registerScoreDesk({...services,ai,clipboard:electron.clipboard,resolveFfmpeg:media.resolveFfmpeg});
require('./notice-ipc')(services);

app.whenReady().then(()=>{
  app.setName(APP_NAME);
  ai.installWebRequestGate();
  global.__WUGANG_SEEDED__=paths.seedProjectData75();
  paths.resolveProjectsBase();
  media.registerDwMediaProtocol(protocol);
  manager.createWindow();
  app.on('activate',()=>{if(!BrowserWindow.getAllWindows().length)manager.createWindow();});
});
app.on('before-quit',()=>manager.destroyAllChildWindows843('before-quit'));
app.on('window-all-closed',()=>{
  platform.destroyPlatformView();
  platform.closePopWindow(true);
  if(process.platform!=='darwin')app.quit();
});

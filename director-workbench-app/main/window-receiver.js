/*
 * 导演工作台 · Director Workbench (DWB)
 * Copyright (c) 2026 二次元bug
 * Repository: https://github.com/Jackiepph/director-workbench
 * License: PolyForm-Noncommercial-1.0.0 (Non-Commercial Open Source)
 */
'use strict';
// This static file runs in the local workspace page's main world, where legacy lexical bindings live.
(()=>{
  const actions={
    scoreProfile:()=>window.featureModels.scoreProfile(),
    scoreChoose:(provider,model)=>window.featureModels.chooseScoreModel(provider,model),
    scoreSettings:()=>{ACT.later('provider:models');requestAnimationFrame(()=>{
      const el=document.querySelector('[data-model-route=scorePlan]');el?.scrollIntoView({block:'center'});el?.focus();
    });return true},
    scoreWorkspace:()=>({...window.DWScoreNine.workspace(),active:S.screen==='main'&&S.stage==='09'&&S.view==='stage'}),
    scoreDock:(action,project)=>window.DWScoreNine.present(action,project),
    scoreLive:data=>window.DWScoreNine.live(data),
    scoreRevision:(id,rev)=>window.DWScoreNine.revision(id,rev),
    scoreReceive:payload=>window.DWScoreNine.receive(payload),
    scoreContext:mode=>mode==='capture'?window.DWScoreNine.capture():window.DW_SCORE.context(mode),
    scoreUpdated:track=>window.DW_SCORE.attached(track),
    adopt:(...args)=>window.__DW2000_adopt?.(...args),
    newIdea:()=>window.ACT?.newIdea?.(),
    hide:names=>window.__DW1310_hideNames?.(names),
    deleted:names=>window.__DW1800_deleted?.(names),
    refresh:()=>window.__DW3620_refresh?.(),
    renamed:(from,to)=>window.__DW1700_renamed?.(from,to),
    openProject:(name,dir)=>window.__DW1310_openProject?.(name,dir),
    removeAssets:(dir,ids)=>window.removeManagedAssetCards(dir,ids),
    importAssets:(name,items)=>window.importPublicCards(name,items),
    providers:()=>typeof PROVIDERS==='undefined'?[]:PROVIDERS.map(p=>({id:p.id,proto:p.proto,models:p.models,base:String(p.baseURL||p.url||'').replace(/\/+$/,'')})),
    libraryProfile:()=>{
      const c=window.featureModels?.credentials('library') || window.getAgentCreds?.();
      return c?.can?{provider:c.p?.id||c.cfg?.prov,baseURL:c.base,apiKey:c.key,model:c.model,stage:S.stage}:null;
    },
    project:()=>curProject() && cardStoreProject(curProject()),
    write:p=>window.__DW_writeFromNotify291?.(p) ?? {ok:0,error:'no-writer291'},
    list:opts=>window.__DW_listStageCards289?.(opts) ?? {ok:0,cards:[],error:'no-list289'},
    materials:()=>{
      if(window.__DW_refreshStageMatsSnap283)return window.__DW_refreshStageMatsSnap283();
      const c=window.__DW_injectStageMats283?.({}) || window.__DW_injectStageMats282?.({});
      const stages=c?.stageMats280 || window.__DW_snapshotAllStageMats282?.() || window.__DW_snapshotAllStageMats280?.();
      return {ok:stages?1:0,stageMats280:stages||{},stageMatsFlat282:c?.stageMatsFlat282||[]};
    }
  };
  window.dwDesktop.receiveWorkspaceRequest((action,args)=>{
    if(!Object.hasOwn(actions,action))throw Error('未知窗口消息');
    return actions[action](...args);
  });
})();

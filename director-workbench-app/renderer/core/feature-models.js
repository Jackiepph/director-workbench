/*
 * 导演工作台 · Director Workbench (DWB)
 * Copyright (c) 2026 二次元bug
 * Repository: https://github.com/Jackiepph/director-workbench
 * License: PolyForm-Noncommercial-1.0.0 (Non-Commercial Open Source)
 */
'use strict';
window.featureModels=(()=>{
  const key='dw_feature_models_v1',iconKey='dw_provider_icons_v1';
  const categories={lang:'文本',image:'图像',video:'视频',audio:'音频'};
  const glyph={lang:'file',image:'stillFrame',video:'film',audio:'music',chat:'bot',spark:'bolt',library:'library'};
  const features=[
    ['format','剧本 AI 排版'],['rewrite','剧本润色'],['split','拆分分镜头脚本'],['assets','从分镜提取资产'],
    ['description','生成资产描述'],['prompt','智能生成 · 提示词润色'],['beats','智能生成 · 节拍建议'],
    ['scorePlan','声场 · 配乐方案（JSON）'],['library','提示词库 · AI 改写'],['apiRewrite','生成窗口 · AI 改写'],['review','提交 Agent 预审'],['chat','导演 Agent 对话']
  ].map(([id,name])=>({id,name,kind:'lang'}));
  for(const [kind,label] of Object.entries(categories)){
    for(const [mode,name] of [['form','列表'],['canvas','画布']])features.push({id:mode+'.'+kind,name:name+' · '+label+'生成',kind});
  }
  const read=k=>{try{return JSON.parse(localStorage.getItem(k)||'{}')||{};}catch{return {};}};
  function options(kind){
    return PROVIDERS.filter(p=>window.modalityOf251?.(p)===categories[kind] && p.models?.length && (kind!=='lang'||/openai/i.test(p.proto)||window.isLocalProv?.(p)));
  }
  function get(id){return read(key)[id]||null;}
  function textCredentials(d,isScore=false){
    if(!d?.provider||!d.model)return null;
    const p=options('lang').find(p=>p.id===d.provider);
    const rawKey=read('dw_provider_keys_v1')[d.provider]||window.__DW_PROVIDER_KEYS?.[d.provider]||'';
    const secret=isScore?String(rawKey).trim():rawKey;
    const url=String(p?.baseURL||p?.url||'');
    const base=(isScore?url.trim():url).replace(/\/+$/,'');
    let model=isScore?String(d.model).trim():d.model;
    // Keep the same provider and use its existing workbench alias map. Never guess a
    // replacement for an arbitrary deleted model or rewrite a user's model settings.
    if(isScore&&p&&!p.models.includes(model)&&/deepseek/i.test([p.id,p.name,base].join(' '))&&
       /^(?:deepseek-(?:chat|coder|reasoner|v4-flash|v4\.1-flash(?:-1017)?)|v4\.1-flash(?:-1017)?)$/i.test(model)){
      const alias=window.__DW_mapDsModel836?.(model);
      if(alias&&p.models.includes(alias))model=alias;
    }
    const can=!!(base&&p?.models.includes(model)&&(secret||window.isLocalProv?.(p)));
    return {p,model,key:secret,base,can,cfg:{prov:d.provider,model}};
  }
  function scoreDefault(){
    const agent=window.__DW_AGENT_CFG;
    const routes=[window.__stamp60?.getDefaults60?.()?.lang,window.workspaceAgents?.scoreRoute?.(),get('chat'),
      agent?.prov&&{provider:agent.prov,model:agent.model}].filter(Boolean);
    const choices=routes.map(v=>textCredentials(v,true)).filter(Boolean);
    return choices.find(v=>v.can)||choices[0]||null;
  }
  function credentials(id){
    if(id==='scorePlan')return get(id)?textCredentials(get(id),true):scoreDefault();
    return textCredentials(window.workspaceAgents?.resolve(id)||get(id));
  }
  const scoreVisionKey='dw_score_vision_v1';
  function scoreProfile(){
    const explicit=get('scorePlan'),fallback=scoreDefault(),v=explicit?textCredentials(explicit,true):fallback;
    const provider=v?.cfg.prov||'',model=v?.model||'',mark=read(scoreVisionKey);
    const choices=[];
    for(const p of options('lang')){
      const first=textCredentials({provider:p.id,model:p.models[0]},true);
      if(!first?.can)continue;
      for(const id of p.models)if(typeof id==='string'&&id.trim())choices.push({provider:p.id,name:p.name||p.id,model:id});
    }
    return {can:!!v?.can,provider,model,name:v?.p?.name||provider,baseURL:v?.base||'',apiKey:v?.key||'',
      choices,explicit:!!explicit,defaultModel:fallback?.can?fallback.model:'',
      vision:!!(v?.can&&mark.provider===provider&&mark.model===model),
      errorText:v?.can?'':!v?.p||!v.p.models?.includes(model)?'请在 API 中心选择可用的声场配乐模型。':'请在 API 中心检查配乐服务商的地址与密钥。'};
  }
  function chooseScoreModel(provider,model){
    const cfg=read(key);
    if(!provider&&!model)delete cfg.scorePlan;
    else{
      if(!scoreProfile().choices.some(v=>v.provider===provider&&v.model===model))return {error:'请在 API 中心选择可用的声场配乐模型。'};
      cfg.scorePlan={provider,model}
    }
    localStorage.setItem(key,JSON.stringify(cfg));
    window.DWScoreNine?.refreshModel();
    return {ok:true}
  }
  function scoreSetting(){
    const v=scoreProfile();
    return '<div class="dw-score-vision"><label><input type="checkbox" data-score-vision '+(v.vision?'checked ':'')+(v.can?'':'disabled ')+'> 此模型支持图片输入</label><small>仅启用关键帧选项，每次附图需在声场单独勾选。</small></div>';
  }
  document.addEventListener('change',e=>{
    if(!e.target.matches('[data-score-vision]'))return;
    const {provider,model,can}=scoreProfile();
    if(e.target.checked&&can)localStorage.setItem(scoreVisionKey,JSON.stringify({provider,model}));
    else localStorage.removeItem(scoreVisionKey);
    toast('功能模型已保存','ok');
  });
  function kindOf(p){return Object.keys(categories).find(k=>categories[k]===window.modalityOf251?.(p))||'lang';}
  function icon(p){
    const value=read(iconKey)[p.id];
    return typeof value==='string'&&/^data:image\/png;base64,[a-zA-Z0-9+/=]+$/.test(value)?'<img src="'+value+'" alt="">':ic(glyph[value]||glyph[kindOf(p)],22);
  }
  const statusText={ok:'连接正常',failed:'连接失败',ready:'已配置，待测试',empty:'未配置 API'};
  function status(p){
    const url=p.baseURL||p.url;
    const configured=url&&(read('dw_provider_keys_v1')[p.id]||window.__DW_PROVIDER_KEYS?.[p.id]||window.isLocalProv?.(p));
    return !configured?'empty':p.st==='ok'?'ok':p.st==='w'?'failed':'ready';
  }
  function paintStatus(){
    for(const badge of document.querySelectorAll('[data-provider-status]')){
      const p=PROVIDERS.find(p=>p.id===badge.dataset.providerStatus);
      if(!p)continue;
      const s=status(p);
      badge.dataset.state=s;badge.title=statusText[s];badge.setAttribute('aria-label',statusText[s]);
      badge.closest('article').querySelector('footer small').textContent=(p.proto||'API')+' · '+statusText[s];
    }
  }
  function cards(){
    return '<div class="model-cards">'+PROVIDERS.map(p=>'<article><header><button class="model-icon" data-model-icon="'+esc(p.id)+'" title="更换服务商图标" aria-label="更换 '+esc(p.name)+' 图标">'+icon(p)+'</button><div><b>'+esc(p.name||p.id)+'</b><small>'+esc(p.id)+'</small></div><span class="model-category"><i class="model-status" data-provider-status="'+esc(p.id)+'" data-state="'+status(p)+'" title="'+statusText[status(p)]+'" aria-label="'+statusText[status(p)]+'"></i>'+esc(categories[kindOf(p)])+'</span></header><p>'+esc((p.models||[]).join(' · ')||'尚未配置模型')+'</p><footer><small>'+esc(p.proto)+' · '+statusText[status(p)]+'</small>'+[['connTestOne','测试'],['provEdit','编辑'],['provDel','删除']].map(([act,label])=>'<button class="btn sm" data-act="'+act+'" data-a="'+esc(p.id)+'">'+label+'</button>').join('')+'</footer></article>').join('')+'</div>';
  }
  function routes(){
    const cfg=read(key);
    const graph=localStorage.getItem('dw_model_route_view')==='graph',groups=new Map();
    const toolbar='<div class="model-view"><span class="seg">'+[['list','列表'],['graph','连线']].map(([k,n])=>'<button data-route-view="'+k+'" aria-pressed="'+(graph===(k==='graph'))+'" class="'+(graph===(k==='graph')?'on':'')+'">'+n+'</button>').join('')+'</span></div>';
    const scoreBase=scoreDefault();
    const rows=features.map(f=>{
      const choice=f.id==='scorePlan'&&cfg[f.id]?{...cfg[f.id],model:credentials('scorePlan')?.model||cfg[f.id].model}:cfg[f.id],list=options(f.kind),available=list.some(p=>p.id===choice?.provider&&p.models.includes(choice.model));
      const global=window.__stamp60?.getDefaults60?.()?.[f.kind];
      const agent=f.id==='scorePlan'?scoreBase?.cfg:window.__DW_AGENT_CFG;
      const inherited=f.kind==='lang'&&!/^(form|canvas)\.|^library$/.test(f.id)?agent?.model:global?.model;
      const inheritedProvider=f.kind==='lang'&&!/^(form|canvas)\.|^library$/.test(f.id)?agent?.prov:global?.provider;
      const provider=choice?.provider||inheritedProvider,model=choice?.model||inherited||'待配置';
      const opts=list.map(p=>'<optgroup label="'+esc(p.name||p.id)+'">'+p.models.map(model=>{
        const val=encodeURIComponent(JSON.stringify([p.id,model]));return '<option value="'+esc(val)+'" '+(choice?.provider===p.id&&choice?.model===model?'selected':'')+'>'+esc((p.name||p.id)+' / '+model)+'</option>';
      }).join('')+'</optgroup>').join('');
      const row='<label><span>'+esc(f.name)+'</span><select data-model-route="'+f.id+'"><option value="">跟随默认'+(inherited?' · '+esc(inherited):'')+'</option>'+(!available&&choice?'<option selected disabled>已失效 · '+esc(choice.model)+'</option>':'')+opts+'</select></label>'+(f.id==='scorePlan'?scoreSetting():'');
      const id=JSON.stringify([f.kind,provider,model]);
      if(!groups.has(id))groups.set(id,{provider,model,rows:[]});
      groups.get(id).rows.push(row);
      return row;
    }).join('');
    if(!graph)return toolbar+'<div class="model-routes">'+rows+'</div>';
    return toolbar+'<div class="model-graph">'+[...groups.values()].map(g=>{
      const p=PROVIDERS.find(p=>p.id===g.provider);
      return '<section><div class="model-branches">'+g.rows.join('')+'</div><div class="model-end"><b>'+esc(g.model)+'</b><small>'+esc(p?.name||g.provider||'默认服务商')+'</small></div></section>';
    }).join('')+'</div>';
  }
  document.addEventListener('click',e=>{
    const b=e.target.closest('[data-route-view]');if(!b)return;
    localStorage.setItem('dw_model_route_view',b.dataset.routeView);render();
  });
  document.addEventListener('change',e=>{
    const sel=e.target.closest('[data-model-route]');if(!sel)return;
    const cfg=read(key),id=sel.dataset.modelRoute;
    if(sel.value){const [provider,model]=JSON.parse(decodeURIComponent(sel.value));cfg[id]={provider,model};}else delete cfg[id];
    localStorage.setItem(key,JSON.stringify(cfg));if(sel.closest('.model-graph'))render();else if(id==='scorePlan'){const row=sel.closest('label')?.nextElementSibling;if(row?.matches('.dw-score-vision'))row.outerHTML=scoreSetting();}toast('功能模型已保存','ok');
  });
  document.addEventListener('click',event=>{
    const btn=event.target.closest('[data-model-icon]');if(!btn)return;
    const id=btn.dataset.modelIcon;
    const m=modal('服务商图标',Object.keys(glyph).map(k=>'<button class="btn" title="'+esc(categories[k]||({chat:'对话',spark:'生成',library:'素材库'})[k])+'" data-glyph="'+k+'">'+ic(glyph[k],20)+'</button>').join('')+'<label class="f">自定义图片<input type="file" accept="image/png,image/jpeg,image/webp" data-icon-file></label>','<button class="btn" data-act="closeModal">取消</button>','sm');
    function save(value){try{const icons=read(iconKey);icons[id]=value;localStorage.setItem(iconKey,JSON.stringify(icons));m.remove();render();}catch(e){toast('图标保存失败：'+e.message,'w');}}
    m.onclick=e=>{const option=e.target.closest('[data-glyph]');if(option)save(option.dataset.glyph);};
    m.querySelector('input').onchange=async e=>{
      const file=e.target.files[0];if(!file)return;
      try{
        if(file.size>8*1024*1024)throw Error('请选择 8 MB 以内的图片');
        const img=new Image(),url=URL.createObjectURL(file);
        try{
          img.src=url;await img.decode();
          const canvas=document.createElement('canvas');canvas.width=canvas.height=72;
          const scale=72/Math.max(img.naturalWidth,img.naturalHeight),w=img.naturalWidth*scale,h=img.naturalHeight*scale;
          canvas.getContext('2d').drawImage(img,(72-w)/2,(72-h)/2,w,h);save(canvas.toDataURL('image/png'));
        }finally{URL.revokeObjectURL(url);}
      }catch(err){toast('无法使用图片：'+err.message,'w');}
    };
  });
  return {features,categories,status,get,scoreProfile,chooseScoreModel,credentials,options,cards,routes,paintStatus,all:()=>read(key)};
})();

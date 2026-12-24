/*
 * 导演工作台 · Director Workbench (DWB)
 * Copyright (c) 2026 二次元bug
 * Repository: https://github.com/Jackiepph/director-workbench
 * License: PolyForm-Noncommercial-1.0.0 (Non-Commercial Open Source)
 */
(() => {
  const mediaTypes={image:'图片',video:'视频',lang:'语言',audio:'音频',other:'通用'};
  const recommended={chr:'character',bio:'character',scene:'scene',prop:'prop',audio:'audio',storyboard:'frame',shot:'seven-part'};

  function contextFor(card,project){
    const sb=card.sb||{}, asset=card.asset||{}, cap=card.cap||{};
    const description=new Set();
    const add=text=>{if(typeof text==='string' && text.trim())description.add(text.trim());};
    add(window.__DW_readAssetDesc280?.(card));
    add(card._assetBody);add(cap.desc);
    for(const [label,value] of card.fields||[]){
      if(value && label!=='标题' && !description.has(String(value)))add(label+'：'+value);
    }
    if(asset.anchored?.length)add('锁定特征：'+asset.anchored.join('、'));
    if(sb.genConfirmed)add('已确认生成方式：'+({i2v:'图生视频',p2v:'预演生视频',t2v:'文生视频'}[sb.genMode]||sb.genMode));
    add(card._filmNotes);
    const camera=(card.fields||[]).filter(f=>['景别','角度','运动','焦距'].includes(f?.[0]) && f[1]).map(f=>f[1]).join(' · ');
    const refs=[],values={title:card.title,description:[...description].join('\n')||card.title,camera:camera||cap.cam||'',dialogue:cap.dlg||'',duration:card.dur?card.dur+' 秒':'',style:card._style,beat_table:card._beats};
    function reference(c,id,binding={}){
      const version=binding.ver || c?.versions?.at(-1)?.v || '';
      const name=c?.title||binding.name||id;
      if(!name)return;
      if(refs.some(r=>r.refId===id && r.version===version))return;
      const main=c && window.cardReviewSources?.(c).find(item=>item.index===-1);
      const historical=c && version && c.versions?.at(-1)?.v!==version;
      const media=historical?c.versions?.find(v=>v.v===version)?.media:null;
      let url=historical?(media?.url||media?.fileUrl||(media?.path && dwDesktop.pathToFileUrl(media.path))||''):(main?.url||c?.mediaUrl||'');
      if(!historical && !/^(?:file:|dwmedia:|https?:|data:)/i.test(url) && c)url=cardMediaSources(c)[0]||'';
      if(!/^(?:file:|dwmedia:|https?:|data:(?:image|video|audio)\/)/i.test(url))url='';
      const kind=/\.(?:mp3|wav|m4a|ogg)(?:[?#]|$)/i.test(url)||c?.asset?.kind==='audio'?'audio':
        (historical?media?.isVid:main?.video)||/\.(?:mp4|webm|mov)(?:[?#]|$)/i.test(url)?'video':'image';
      refs.push({refId:id,name,version,url,kind,optional:!!binding.optional,variant:(Array.isArray(binding)?binding[1]:binding.variant)||'',bindingRole:binding.role||binding.as||'',role:binding.kind||c?.asset?.kind||(id===card.id?'source':'reference')});
      if(binding.optional)return;
      const type=binding.kind||c?.asset?.kind;
      if(type==='scene')values.scene=name;
      if(type==='ref')values.bg_ref=name;
      if(type==='chr'||type==='prop'){
        const key=type==='chr'?'character':'prop';
        values[key+':'+(binding.role||binding.as||name)]=name;
        if(type==='chr')values['character_ref:'+(binding.role||name)]=name;
      }
    }
    reference(card,card.id);
    for(const binding of sb.bindings||[]){
      const id=typeof binding==='string'?binding:binding?.assetId||binding?.id;
      if(id)reference(CARDS[id],id,binding);
    }
    for(const entry of [...(sb.assetRefs||[]),...(card.shot?.assetRefs||[]),...(card.shot?.assets||[])]){
      const id=Array.isArray(entry)?entry[0]:typeof entry==='string'?entry:entry?.assetId||entry?.id;
      if(id && !refs.some(r=>r.refId===id))reference(CARDS[id],id,entry||{});
    }
    const frame=sb.keyframe;
    if(frame?.url)refs.push({refId:card.id+'-keyframe',name:frame.name,version:frame.v,role:'keyframe',kind:'image',url:frame.url});
    const pv=sb.previz || card.versions?.findLast(v=>v.usage_role==='previz');
    values.previzDuration=parseFloat(pv?.dur)||0;
    if(pv||sb.previzName){
      const name=pv?.name||sb.previzName||pv?.file||'预演';
      refs.push({name,kind:'video',role:'previz',version:pv?.v||pv?.version||'',refId:card.id+'-previz',url:pv?.previzMedia?.url||pv?.media?.url||pv?.url||''});values.previz=name;
    }
    values.references=refs.slice(1).map(r=>r.name+(r.version?' '+r.version:'')).join('、');
    const byRole=kinds=>refs.filter(r=>!r.optional && r.refId!==card.id && kinds.includes(r.role)).map(r=>r.name).join('、');
    if(!values.character){ const v=byRole(['chr','character','bio']); if(v) values.character=v; }
    if(!values.prop){ const v=byRole(['prop']); if(v) values.prop=v; }
    if(!values.scene){ const v=byRole(['scene','keyframe']); if(v) values.scene=v; }
    if(!values.audio){ const v=refs.filter(r=>!r.optional && (r.role==='audio'||r.kind==='audio')).map(r=>r.name).join('、'); if(v) values.audio=v; }
    if(card.type==='storyboard' && (pv||sb.genMode==='p2v')){
      for(const group of BOARDS[project.boards['04']]?.groups||[])for(const id of group.order){
        if(CARDS[id] && !refs.some(r=>r.refId===id))reference(CARDS[id],id,{optional:true});
      }
    }
    return {refs:refs.filter(r=>r.url||r.refId!==card.id),values:{...Object.fromEntries(card.fields||[]),...values,...card._slotOverride}};
  }

  const promptWindows=new Map();
  ACT.cardPrompt=async id=>{
    const card=CARDS[id],project=curProject(),stage=S.stage;
    if(!project||!card)return;
    const key=JSON.stringify([project.id,stage,id,ver(card)]);
    const existing=promptWindows.get(key);
    if(existing && !existing.closed && existing.document.querySelector('dialog[open]')){existing.focus();return;}
    const win=window.open('about:blank','dw-prompt-'+crypto.randomUUID(),'popup,width=960,height=760');
    if(!win){toast('无法打开智能生成窗口','w');return;}
    promptWindows.set(key,win);
    const doc=win.document;
    doc.title='智能生成 · '+card.title;
    doc.documentElement.lang='zh-CN';
    for(const href of ['core/card-prompt.css','core/studio-theme.css']){
      const style=doc.createElement('link');
      style.rel='stylesheet';style.href=new URL(href,location.href).href;
      doc.head.append(style);
    }
    doc.body.classList.add('prompt-window');
    for(const mode of ['light','expert']){
      doc.body.classList.toggle(mode,document.body.classList.contains(mode));
    }
    const dialog=doc.createElement('dialog');
    const ctxByMode=Object.fromEntries(['form','canvas'].map(mode=>[mode,window.__DW_buildApiCtx848d(mode)]));
    const openedVersion=ver(card);
    win.addEventListener('pagehide',()=>{if(promptWindows.get(key)===win)promptWindows.delete(key);},{once:true});
    dialog.className='card-prompt';
    dialog.setAttribute('aria-labelledby','card-prompt-title');
    dialog.innerHTML=`<header><div><span class="hint"></span><h2 id="card-prompt-title">${card.type==='storyboard'?'智能生成':'智能提示词'}</h2></div><button class="btn sm" data-op="close" aria-label="关闭">✕</button></header>
      <div class="prompt-body"><label>提示词模板<select data-field="template" disabled></select></label>
      <details class="prompt-source"><summary>卡片描述与参考素材</summary><pre></pre><div class="prompt-refs"></div></details>
      <label class="mapping-switch" hidden><input type="checkbox" data-field="mapping"> 使用参考映射与节拍</label>
      <div class="shot-settings" hidden><div class="slot-heading"><b>参考映射与节拍</b><button class="btn sm" data-op="save-slots">保存镜头设置</button></div><div class="mapping-list"></div><div class="slot-grid"></div><button class="btn sm" data-op="beat-ai">根据描述建议节拍</button><div class="beat-status" role="status" aria-live="polite"></div><div class="beat-proposal" hidden><label>建议节拍<textarea rows="3"></textarea></label><button class="btn sm" data-op="beat-accept">采用节拍</button></div></div>
      <label>提示词草稿<textarea data-field="draft" rows="8" placeholder="选择模板后，可在这里调整画面和约束"></textarea></label>
      <div class="prompt-missing" hidden></div>
      <div class="prompt-edit-actions"><button class="btn sm" data-op="refine">AI 润色</button><button class="btn sm" data-op="sp-audit" hidden>✅ 七段式自检</button><label class="sp-card-switch" hidden title="开启后扫描全文音乐/乐器触发词，适用于独立配乐工作流"><input type="checkbox" data-field="nomusic" checked> 🔇 纯净无配乐</label><button class="btn sm" data-op="open-plib" title="打开独立提示词库窗口管理或编辑模板">提示词库…</button></div>
      <section class="sp-card-audit" hidden></section>
      <details class="prompt-output" hidden><summary>查看发送全文</summary><pre></pre></details>
      <section class="prompt-suggestion" hidden><label>AI 建议<textarea rows="4" readonly></textarea></label><button class="btn sm" data-op="accept">采用建议</button></section>
      <div class="hint" role="status" aria-live="polite">正在读取提示词库…</div></div>
      <footer><button class="btn" data-op="copy">复制</button><span class="sp1"></span><button class="btn" data-op="form">发送到列表</button><button class="btn pr" data-op="canvas">发送到内置画布</button><button class="btn" data-op="external">发送到其它画布</button><select hidden aria-label="选择外部平台" data-site></select><button hidden class="btn" data-op="repair" title="在即梦原视频节点补接缺少的参考">补连已有画布</button></footer>`;
    doc.body.append(dialog);dialog.show();
    const $=sel=>dialog.querySelector(sel),button=k=>$('[data-op="'+k+'"]');
    const draft=$('[data-field=draft]'),select=$('select'),status=message=>{$('.prompt-body > [role=status]').textContent=message;};
    const {refs,values}=contextFor(card,project),drafts=new Map();
    const choices=[],preferred='card-template-'+(card.sb?.genMode==='p2v'?'previz':(card.type==='storyboard' && ['i2v','t2v'].includes(card.sb?.genMode)?'seven-part':recommended[card.asset?.kind||card.type]||'visual'));
    let index=-1,revision=0,sending=false,library={};
    const modular=()=>structured && choices[index]?.id==='card-template-previz';
    const baseDraft=text=>text.replace(/\{\{([^{}]+)\}\}/g,(placeholder,k)=>{
      const key=k.trim(),value=values[key];
      if(Object.hasOwn(cardPromptLibrary.assetSlots,key)||key==='references'||refs.some(r=>r.name===value))return placeholder;
      return value??placeholder;
    });
    $('header .hint').textContent=project.title+' / '+card.title+' · '+ver(card);
    $('.prompt-source pre').textContent=values.description;
    for(const ref of refs.filter(r=>!r.optional)){
      const chip=document.createElement('span');chip.className='chp';chip.textContent=ref.name+(ref.version?' '+ref.version:'')+(ref.url?'':' · 文字');$('.prompt-refs').append(chip);
    }
    const structured=['storyboard','shot'].includes(card.type);
    if(structured)refs.sort((a,b)=>Number(b.role==='previz')-Number(a.role==='previz'));
    button('close').onclick=()=>dialog.close();
    dialog.addEventListener('close',()=>win.close(),{once:true});
    const controls=structured?window.shotPromptControls($('.shot-settings'),card,refs,values,update):null;
    const libraryButton=doc.createElement('button');libraryButton.className='btn sm';libraryButton.textContent='编辑模块风格';
    libraryButton.hidden=true;$('.slot-heading').append(libraryButton);libraryButton.onclick=()=>dwDesktop.openPromptLib();
    win.addEventListener('focus',async()=>{
      if(!modular())return;
      try{
        const latest=await cardPromptLibrary.load();if(win.closed||!modular())return;
        const choice=choices[index],master=latest.video?.find(item=>item?.id===choice.id);
        if(master){if(draft.value===baseDraft(choice.text))draft.value=baseDraft(master.text);choice.text=master.text;}
        library=latest;controls.setLibrary(latest);update();
      }
      catch(e){status(e.message);}
    });
    const mapping=$('[data-field=mapping]');
    mapping.checked=structured && card.sb?.genMode==='p2v';
    $('.mapping-switch').hidden=!structured;
    const activePlan=()=>mapping.checked?controls?.read():null;
    mapping.onchange=update;
    function savePlan(){return controls.save(project,draft.value,modular()?baseDraft(choices[index].text):null);}
    button('save-slots').onclick=async()=>{try{await savePlan();status('镜头设置已保存');}catch(e){status(e.message);}};
    function assembled(){
      const plan=activePlan();
      if(modular() && plan)return cardPromptLibrary.composePreviz(draft.value,plan,library,values.previzDuration);
      if(!plan)return draft.value.trim();
      const base=draft.value.trim().replace(/\{\{([^{}]+)\}\}/g,(token,k)=>String(plan.slots[k.trim()]||token));
      const sections=plan.sections.filter(s=>!base.includes(s.slice(s.indexOf('\n')+1)));
      return [base,...sections].filter(Boolean).join('\n\n');
    }
    const noMusicCb=$('[data-field=nomusic]'), auditPanel=$('.sp-card-audit');
    button('open-plib').onclick=()=>dwDesktop.openPromptLib();
    button('sp-audit').onclick=()=>{ auditPanel.hidden=!auditPanel.hidden; update(); };
    noMusicCb.onchange=update;
    function update(){
      $('.beat-status').textContent='';
      revision++;$('.prompt-suggestion').hidden=true;$('.beat-proposal').hidden=true;
      const hasText=!!draft.value.trim();
      const fullText=assembled();
      const missing=[...new Set(Array.from(fullText.matchAll(/\{\{([^{}]+)\}\}/g),m=>m[1]).filter(k=>!/^node:/i.test(k.trim())))];
      const isSeven=cardPromptLibrary.isSevenPartPrompt?.(fullText) || choices[index]?.id?.startsWith('card-template-seven-part');
      const auditBtn=button('sp-audit'), nmLabel=$('.sp-card-switch');
      auditBtn.hidden=!isSeven; nmLabel.hidden=!isSeven;
      if(isSeven && cardPromptLibrary.auditSevenPart){
        const audit=cardPromptLibrary.auditSevenPart(fullText,{noMusicMode:noMusicCb.checked});
        auditBtn.classList.toggle('sp-ok',audit.failCount===0&&audit.warnCount===0);
        auditBtn.classList.toggle('sp-warn',audit.failCount===0&&audit.warnCount>0);
        auditBtn.classList.toggle('sp-fail',audit.failCount>0);
        auditBtn.textContent=(audit.failCount>0?'🚨':audit.warnCount>0?'⚠️':'✅')+` 七段式自检 ${audit.passCount}/${audit.total}`+(audit.musicHits.length?` · 违禁词(${audit.musicHits.length})`:'')+(auditPanel.hidden?' ▾':' ▴');
        if(!auditPanel.hidden){
          auditPanel.replaceChildren(...audit.checks.map(c=>{
            const row=doc.createElement('div');
            row.className='sp-card-audit-item '+(c.status==='pass'?'ok':c.status==='fail'?'fail':'warn');
            const b=doc.createElement('b');b.textContent=(c.status==='pass'?'✅ ':c.status==='fail'?'🚨 ':'⚠️ ')+c.title;
            const d=doc.createElement('div');d.className='hint';d.textContent=c.msg;
            row.append(b,d);return row;
          }));
        }
      }else{ auditPanel.hidden=true; }
      $('.shot-settings').hidden=!mapping.checked;
      dialog.classList.toggle('has-shot-settings',mapping.checked);
      const error=planError();
      const full=$('.prompt-output');full.hidden=!mapping.checked;full.querySelector('pre').textContent=fullText;
      status(error||'');
      const fields=$('.prompt-missing');fields.hidden=!missing.length;fields.replaceChildren();
      for(const key of missing){
        const fill=document.createElement('button');fill.className='btn sm';fill.textContent='填写「'+key+'」';
        fill.onclick=()=>{
          const token=Array.from(draft.value.matchAll(/\{\{([^{}]+)\}\}/g)).find(m=>m[1]===key);
          if(token){draft.focus();draft.setSelectionRange(token.index,token.index+token[0].length);}
        };
        fields.append(fill);
      }
      for(const op of ['form','canvas','external'])button(op).disabled=sending||index<0||!hasText||!!missing.length||!!error;
      const site=$('[data-site]');
      const chosen=site.hidden?null:PLATFORMS.find(item=>item.id===site.value);
      button('repair').hidden=!modular()||!chosen||!/^https?:\/\/(?:jimeng\.jianying\.com|(?:www\.)?mitangtv\.com)(?:[/:?#]|$)/i.test(chosen.url);
      button('repair').title='整理现有节点，补接缺少的参考素材';
      button('repair').disabled=sending||!!activePlan()?.error;
      if(choices[index]?.id==='card-template-previz'){
        button('form').disabled=true;button('form').title='多素材预演使用画布连线';
      }else button('form').title='';
      button('copy').disabled=!hasText;
    }
    function planError(){
      const plan=activePlan();
      if(plan?.error || !modular() || !plan)return plan?.error;
      const tokens=new Set(plan.refs.map(r=>r.token));
      const plain=CanvasReferences.parts(assembled(),plan.refs).filter(p=>typeof p==='string').join(' ');
      const absent=[...plain.matchAll(/(?:图片|视频|音频)\d+/g)].map(m=>m[0]).find(t=>!tokens.has(t));
      return absent?'提示词中的「'+absent+'」没有对应连线，请检查参考映射或镜头文字':'';
    }
    function choose(){
      if(index>=0)drafts.set(index,draft.value);
      index=Number(select.value);
      mapping.disabled=!!modular();if(modular())mapping.checked=true;
      controls?.setModular(!!modular());libraryButton.hidden=!modular();
      const dynamic=mapping.checked?Object.fromEntries(Object.keys(controls.read().slots).map(key=>[key,''])):{};
      draft.value=drafts.get(index)??(modular()?(card.sb?.promptPlan?.previzDraft??baseDraft(choices[index].text)):cardPromptLibrary.render(choices[index].text,{...values,...dynamic}));update();
    }
    draft.oninput=update;select.onchange=choose;
    button('copy').onclick=async()=>{try{await navigator.clipboard.writeText(assembled());status('已复制提示词');}catch(e){const pre=$('.prompt-output pre');if(mapping.checked){$('.prompt-output').open=true;const range=doc.createRange();range.selectNodeContents(pre);const selection=win.getSelection();selection.removeAllRanges();selection.addRange(range);}else{draft.focus();draft.select();}status('已选中提示词，可按 Ctrl+C 复制');}};
    button('refine').onclick=async()=>{
      if(!draft.value.trim())return;
      const creds=window.featureModels?.credentials('prompt')||window.getAgentCreds?.();
      if(!creds?.can){status('请在首选项中配置语言模型，再使用 AI 润色。');return;}
      const before=revision;
      button('refine').disabled=true;status('正在润色 · '+creds.model);
      try{
        window.__DW_allowLLM?.('card-prompt-rewrite',120000);
        const targetText=modular()?draft.value:assembled();
        const isSeven=cardPromptLibrary.isSevenPartPrompt?.(targetText) || choices[index]?.id?.startsWith('card-template-seven-part');
        const sysPrompt=isSeven && cardPromptLibrary.sevenPartMetaPrompt
          ? cardPromptLibrary.sevenPartMetaPrompt(noMusicCb.checked)+'\n严格保留已有素材引用编号、角色、机位、时长、锁定特征和未填写的 {{占位符}}。仅输出润色后的七段式提示词正文，不要解释。'
          : '你是导演的提示词编辑。只输出润色后的草稿正文。参考映射和节拍由软件附在正文后，请勿重复这些表格。严格保留素材编号、角色、机位、时长、锁定特征和未填写的占位符。仅根据提供的文字创作。';
        const result=await window.agentChatOnce([{role:'system',content:sysPrompt},{role:'user',content:targetText}],creds.model,creds.base,creds.key,'prompt');
        if(!dialog.isConnected||before!==revision)return;
        if(!result?.content?.trim())throw Error('模型返回为空');
        $('.prompt-suggestion textarea').value=result.content.trim();$('.prompt-suggestion').hidden=false;status('可核对建议后采用');
      }catch(e){if(before===revision)status('润色失败 · '+e.message);}
      finally{button('refine').disabled=false;}
    };
    const beatStatus=text=>{$('.beat-status').textContent=text;};
    button('beat-ai').onclick=async()=>{
      const duration=values.previzDuration||parseFloat(card.dur)||parseFloat((card.fields||[]).find(f=>/时长/.test(f[0]))?.[1]);
      if(!(duration>0)){beatStatus('请先填写镜头时长或回传带时长的预演视频。');return;}
      const direction=values.camera||'沿用本镜机位';
      const field=(card.fields||[]).find(([label,value])=>/动作描述|镜头内容|画面描述/.test(label) && /[\p{L}\p{N}]/u.test(String(value)));
      const action=String(field?.[1]||card.cap?.desc||card.sb?.previz?.note||card.title).trim();
      const actions=action.split(/[。！？；\n]+/).map(s=>s.trim()).filter(Boolean);
      const beatActions=actions.length>1 && duration>=1?actions.slice(0,2).concat(actions.length>2?[actions.slice(2).join('，')]:[]):[action];
      const suggestedBeats=beatActions.map((part,i)=>{
        const time=n=>Number((duration*n/beatActions.length).toFixed(3));
        return 'c0'+(i+1)+' '+time(i)+'–'+time(i+1)+'s · '+direction+' · '+part;
      }).join('\n');
      const local={beats:suggestedBeats,layout:[direction,action].join('，'),
        style:values.style||'沿用已绑定参考素材的画风、色调与主光方向。',
        physics:values.audio_rules||'保持动作的重量与接触关系，声音跟随画内动作。',
        finish:'按 '+duration+' 秒交付，保持本项目的画幅与帧率。'};
      const before=revision,creds=window.featureModels?.credentials('beats')||window.getAgentCreds?.(),trigger=button('beat-ai');
      let suggestion=local,source='已根据镜头描述填入本地草案';
      trigger.disabled=true;beatStatus(creds?.can?'正在请求节拍建议 · '+creds.model:'正在整理镜头描述…');
      try{
        if(creds?.can){
          window.__DW_allowLLM?.('card-prompt-beats',120000);
          const result=await window.agentChatOnce([{role:'system',content:'你是遵循电影级「七段式」规范的导演编排助手。根据文字拟定可编辑镜头方案。只输出 JSON 对象，字符串字段 beats、layout、style、physics、finish 分别为分时节拍、机位与空间反居中约束、画风与穿帮锁死、物理与纯净声场（无音乐触发词）、前后接镜与后期交付。beats 每行 c01 0–1.25s · 机位 · 动作（体现因果防抢跑、特效起势/过程/收束、器官级表演），按时间顺序且不重叠，最后止于指定时长。保留参考映射，不声称看过预演。'},{role:'user',content:'时长 '+duration+' 秒\n'+assembled()}],creds.model,creds.base,creds.key,'beats');
          const content=String(result?.content||'').trim().replace(/^```(?:json)?\s*|\s*```$/gi,'');
          if(!content)throw Error('模型返回为空');
          let parsed;try{parsed=JSON.parse(content);}catch{parsed={beats:content};}
          if(typeof parsed?.beats!=='string' || !parsed.beats.trim())throw Error('缺少分时节拍');
          let end=0;
          for(const line of parsed.beats.trim().split(/\n+/)){
            const match=line.match(/^\s*(?:[-•]\s*)?(?:c\d+[a-z]?\s*)?[（(]?\s*(\d+(?:\.\d+)?)\s*(?:秒|s)?\s*(?:[-—–~～]|至)\s*(\d+(?:\.\d+)?)/i);
            if(!match || +match[1]<end || +match[2]<=+match[1] || +match[2]>duration+.001)throw Error('节拍时间范围无效');
            end=+match[2];
          }
          suggestion={...local,...Object.fromEntries(Object.entries(parsed).filter(([k,v])=>Object.hasOwn(local,k)&&typeof v==='string'&&v.trim()))};
          source='已填入模型建议 · '+creds.model;
        }
      }catch(e){source='已使用本地草案（'+e.message+'）';}
      finally{trigger.disabled=false;}
      if(win.closed)return;
      if(before!==revision){beatStatus('内容已编辑，请重新获取建议。');return;}
      const beats=$('[data-slot=beats]'),hadBeats=!!beats.value.trim();
      for(const [k,value] of Object.entries(suggestion)){
        const input=$('[data-slot='+k+']');if(!input.value.trim())input.value=value;
      }
      update();
      if(hadBeats){$('.beat-proposal textarea').value=suggestion.beats;$('.beat-proposal').hidden=false;}
      beatStatus(source+(hadBeats?'。已有节拍已保留，可对照后采用。':'。可直接编辑并保存镜头设置。'));
    };
    button('beat-accept').onclick=()=>{const field=$('[data-slot=beats]');field.value=$('.beat-proposal textarea').value;update();field.focus();};
    button('accept').onclick=()=>{draft.value=$('.prompt-suggestion textarea').value;update();};
    const siteSelect=$('[data-site]');
    siteSelect.onchange=update;
    for(const mode of ['form','canvas','external','repair'])button(mode).onclick=async()=>{
      if(sending || index<0)return;
      if(CARDS[id]!==card || ver(card)!==openedVersion){status('卡片版本已更新，请从新版本打开智能生成');return;}
      const choice=choices[index],context=ctxByMode[mode];
      const cat=choice.cat==='other'?(stage==='05'?'video':'image'):choice.cat==='lang'?'language':choice.cat;
      sending=true;update();
      try{
        if(mode==='external' && siteSelect.hidden){
          const {sites}=await updatePlatformSites('list');
          if(!sites?.length)throw Error('请在外部平台的网站设置中添加网站');
          siteSelect.replaceChildren(...sites.map(site=>new Option(site.name,site.id)));
          siteSelect.value=pfCur()?.id||sites[0].id;siteSelect.hidden=false;siteSelect.focus();
          sending=false;update();status('选择网站后，再点「发送到其它画布」');return;
        }
        const plan=activePlan();
        const previz=choice.id==='card-template-previz'||(cat==='video' && card.sb?.genMode==='p2v');
        const outgoing=(plan?.refs||refs.filter(r=>!r.optional)).filter(r=>previz || r.role!=='previz');
        const error=planError();if(error)throw Error(error);
        const prompt=assembled();
        if(previz && !outgoing.some(r=>r.role==='previz' && r.url))throw Error('请先回传预演视频，并勾选它作为运动参考');
        if(previz && card.type==='storyboard' && !(card.sb?.genMode==='p2v' && card.sb?.genConfirmed))throw Error('请在「生成方式」中选择并确认预演生视频');
        if(previz && mode==='form')throw Error('预演多素材渲染请使用「发送到内置画布」');
        if(plan)await savePlan();
        if(mode==='external'||mode==='repair'){
          const site=PLATFORMS.find(s=>s.id===siteSelect.value);
          if(!site)throw Error('请选择目标网站');
          prepareExternalCanvas(project,site,outgoing,prompt,card.title,cat,!!modular(),mode==='repair');
          dialog.close();
          void ACT.pfPlaceDraft();
          return;
        }
        const result=await window.dwDesktop.openApiGen({...context,focus:id,card:id,prompt,refs:outgoing,
          promptTransfer:{id:crypto.randomUUID(),category:cat,previz,duration:values.previzDuration,template:choice.name,templateId:choice.id,templateText:choice.text,direction:{camera:values.camera,action:card.cap?.desc||''},title:card.title,version:ver(card)}});
        if(!result?.ok)throw Error(result?.error||'生成窗口未打开');
        sending=false;update();status(mode==='canvas'?'已发送至 API 画布':'已发送至生成列表');
      }catch(e){sending=false;update();status('发送失败 · '+e.message);}
    };
    update();
    try{
      library=await cardPromptLibrary.load();controls?.setLibrary(library);
      if(!dialog.isConnected)return;
      for(const [cat,label] of Object.entries(mediaTypes)){
        const group=document.createElement('optgroup');group.label=label;
        for(const item of library[cat]||[]){
          const text=typeof item==='string'?item:item?.text||item?.body||item?.prompt;
          if(!text)continue;
          const name=item.name||item.title||String(text).slice(0,30),option=new Option(name,String(choices.length));
          choices.push({cat,text,name,id:item.id});group.append(option);
        }
        if(group.children.length)select.append(group);
      }
      select.disabled=false;select.value=String(Math.max(0,choices.findIndex(t=>t.id===preferred)));choose();
    }catch(e){status('读取模板失败 · '+e.message);}
  };
})();

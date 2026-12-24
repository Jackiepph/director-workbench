/*
 * 导演工作台 · Director Workbench (DWB)
 * Copyright (c) 2026 二次元bug
 * Repository: https://github.com/Jackiepph/director-workbench
 * License: PolyForm-Noncommercial-1.0.0 (Non-Commercial Open Source)
 */
/* Structured shot instructions stay separate from the artist's free-form draft. */
window.shotPromptControls=function(host,card,refs,values,onChange){
  const plan=card.sb?.promptPlan||card.shot?.promptPlan||{};
  const pv=card.sb?.previz||card.versions?.findLast(v=>v.usage_role==='previz');
  const fields=[
    ['beats','分时节拍','每行一个节拍，例如 0–1.25s · 近景，缓推，人物抬眼',values.beat_table],
    ['layout','机位与动作','预演提供的构图、运镜、走位和切点',pv?.note],
    ['style','画风与光照','最终材质、天气、主光方向与调色',values.style],
    ['physics','物理与声音','接触、惯性、环境声、对白',values.audio_rules],
    ['finish','后期要求','帧率、剪辑或交付要求','']
  ];
  const inputs=new Map(),mapping=[],moduleSelects=new Map();
  let modular=false;
  const list=host.querySelector('.mapping-list'),grid=host.querySelector('.slot-grid');
  const create=tag=>host.ownerDocument.createElement(tag);
  const mappingKey=r=>JSON.stringify([r.refId,r.version||'']);
  const order=new Map((plan.order||[]).map((k,i)=>[k,i]));
  const sorted=[...refs].sort((a,b)=>(order.get(mappingKey(a))??Infinity)-(order.get(mappingKey(b))??Infinity));

  const roleNames={chr:'角色造型',character:'角色造型',scene:'环境与空间',prop:'道具外形',mood:'画风与光照',color:'色彩',source:'原卡画面',previz:'摄影机、走位与节奏',audio:'声音'};
  const hasProxy=refs.some(r=>r.role==='previz');
  function remap(change){
    const before=read().refs;change();
    if(modular){
      const after=new Map(read().refs.map(r=>[mappingKey(r),r]));
      const dialog=host.closest('dialog');
      for(const field of [...inputs.values(),notes,dialog.querySelector('[data-field=draft]'),...mapping.map(item=>item.input)]){
        field.value=CanvasReferences.parts(field.value,before,true).map(part=>typeof part==='string'?part:after.get(mappingKey(part))?.mention||'{{重选参考：'+part.name+'}}').join('');
      }
    }
    onChange();
  }
  function addRow(r,selected){
    const key=mappingKey(r);
    const saved=plan.mapping?.[key];
    const row=document.createElement('label');row.className='mapping-row';
    const check=document.createElement('input');check.type='checkbox';
    check.checked=selected??saved?.use??!(hasProxy && r.refId===card.id);
    const name=document.createElement('span'),input=document.createElement('input');
    name.textContent=r.name+(r.version?' · '+r.version:'')+(r.url?'':' · 文字参考');
    input.placeholder='参考用途 / 预演中的对应物';input.setAttribute('aria-label',name.textContent+'的参考用途');
    const original=saved?.label??(r.bindingRole||roleNames[r.role]||'视觉参考');
    const imported=previzEditors.legacyProxy(original);
    input.value=hasProxy?imported.label:original;
    row.append(check,name,input);list.append(row);
    const entry={key,r,check,input,name,row,color:saved?.proxyColor??(hasProxy?imported.color:'')};
    mapping.push(entry);input.oninput=onChange;
    check.onchange=()=>{
      const use=check.checked;check.checked=!use;remap(()=>{check.checked=use;});
    };
    for(const [step,icon] of [[-1,'↑'],[1,'↓']]){
      const button=create('button');button.type='button';button.className='btn ref-move';button.textContent=icon;
      button.title=(step<0?'上移':'下移')+' '+r.name;
      button.onclick=e=>{
        e.preventDefault();const i=mapping.indexOf(entry),j=i+step;
        if(!mapping[j])return;
        remap(()=>{
          [mapping[i],mapping[j]]=[mapping[j],mapping[i]];
          for(const item of mapping)list.append(item.row);
        });
      };row.append(button);
    }
  }
  const optional=sorted.filter(r=>r.optional);
  for(const r of sorted)if(!r.optional||order.has(mappingKey(r)))addRow(r);
  const add=create('select');add.className='add-pv-asset';add.setAttribute('aria-label','补充本项目资产');
  function fillAssets(){
    add.replaceChildren(new Option('＋ 补充本项目资产',''));
    for(const r of optional.filter(r=>!mapping.some(item=>item.key===mappingKey(r))))add.add(new Option(r.name,mappingKey(r)));
    add.hidden=!modular||add.options.length<2;
  }
  list.after(add);fillAssets();
  add.onchange=()=>{const r=optional.find(r=>mappingKey(r)===add.value);if(r){addRow(r,true);fillAssets();onChange();}};
  for(const [key,label,placeholder,initial] of fields){
    const wrap=document.createElement('label'),input=document.createElement('textarea');
    wrap.textContent=label;input.rows=key==='beats'?4:2;input.dataset.slot=key;
    input.placeholder=placeholder;input.value=plan[key]??initial??'';
    wrap.append(input);host.querySelector('.slot-grid').append(wrap);inputs.set(key,input);input.oninput=onChange;
  }
  const notes=create('textarea'),notesLabel=create('label');notes.rows=2;notes.dataset.assetNotes='';
  notesLabel.textContent='代理与资产的对应关系';notes.placeholder='例如：预演中的黄色代理对应哪个角色，手持道具属于谁';
  notes.value=plan.assetNotes||'';notes.oninput=onChange;notesLabel.append(notes);
  const refPanel=create('details'),refSummary=create('summary');refPanel.className='pv-ref-panel';refSummary.textContent='参考素材';refPanel.append(refSummary);list.before(refPanel);refPanel.hidden=true;
  const modules=create('div');modules.className='pv-modules';modules.hidden=true;grid.after(modules);
  const nav=create('div');nav.className='pv-module-grid';nav.setAttribute('role','group');nav.setAttribute('aria-label','渲染规则模块');modules.append(nav);
  const groups=new Map();
  for(const m of cardPromptLibrary.previzModules){
    const group=create('section'),tile=create('button'),style=create('select'),hint=create('p');
    tile.className='btn';tile.type='button';tile.dataset.module=m.id;tile.textContent=m.title;
    group.className='pv-module-panel';group.id=m.id;tile.setAttribute('aria-controls',m.id);
    group.hidden=m.id!=='pv-layout';tile.setAttribute('aria-pressed',String(!group.hidden));
    tile.onclick=()=>{for(const button of nav.children){const active=button===tile;button.setAttribute('aria-pressed',String(active));groups.get(button.dataset.module).hidden=!active;}};
    style.setAttribute('aria-label',m.title+'风格');nav.append(tile);
    group.append(style,hint);modules.append(group);
    groups.set(m.id,group);moduleSelects.set(m.id,style);
    style.onchange=()=>{hint.textContent=style.selectedOptions[0]?.dataset.rule||'';onChange();};
  }
  const syncColors=previzEditors.palette(groups.get('pv-assets'),onChange);
  const beatField=inputs.get('beats'),rawLabel=beatField.parentElement,rawPanel=create('details');
  const rawSummary=create('summary');rawSummary.textContent='节拍原文';rawPanel.append(rawSummary);
  const events=previzEditors.timeline(groups.get('pv-events'),beatField,Number(pv?.dur)||0,onChange,plan.eventsCleared);
  function setLibrary(library){
    for(const [id,select] of moduleSelects){
      const value=select.value||plan.styles?.[id]||id+'-base';
      select.replaceChildren();
      for(const item of library[id]||[]){
        const opt=new Option(item.name,item.id);opt.dataset.rule=item.text;select.add(opt);
      }
      select.value=[...select.options].some(o=>o.value===value)?value:id+'-base';
      select.nextElementSibling.textContent=select.selectedOptions[0]?.dataset.rule||'';
    }
  }
  function setModular(on){
    modular=on;modules.hidden=!on;grid.hidden=on;host.classList.toggle('pv-mode',on);fillAssets();
    refPanel.hidden=!on;
    if(on)refPanel.append(list,add);else refPanel.after(list,add);
    for(const m of cardPromptLibrary.previzModules)for(const slot of m.fields){
      const label=slot==='assetNotes'?notesLabel:inputs.get(slot).parentElement;
      if(on && slot==='beats'){rawPanel.append(rawLabel);groups.get(m.id).append(rawPanel);}
      else if(on)groups.get(m.id).append(label);
    }
    if(!on)for(const [key] of fields)grid.append(inputs.get(key).parentElement);
    if(on)events.sync();
  }
  function read(){
    const counts={};
    const settings=Object.fromEntries([...inputs].map(([key,input])=>[key,input.value.trim()]));
    settings.mapping={};settings.order=mapping.map(item=>item.key);
    settings.assetNotes=notes.value.trim();settings.styles=Object.fromEntries([...moduleSelects].map(([k,s])=>[k,s.value||k+'-base']));
    const selected=[],lines=[];
    for(const {key,r,check,input,name,color} of mapping){
      settings.mapping[key]={use:check.checked,label:input.value.trim(),proxyColor:color};
      if(!check.checked){name.textContent=r.name+(r.version?' · '+r.version:'');continue;}
      const kind=r.url?r.kind:'text',n=counts[kind]=(counts[kind]||0)+1;
      const token=({video:'视频',image:'图片',audio:'音频',text:'文字参考'}[kind]||'素材')+n;
      name.textContent=token+' · '+r.name+(r.version?' · '+r.version:'');
      lines.push(token+' · '+r.name+(r.version?' '+r.version:'')+' — '+(input.value.trim()||'参考'));
      selected.push({...r,token,bindingRole:input.value.trim(),proxyColor:color});
    }
    if(modular){
      syncColors(mapping.filter(item=>item.check.checked && item.r.kind==='image' && item.r.url));
      events.sync();settings.beats=events.value();settings.eventsCleared=events.cleared();
      refSummary.textContent='参考素材 · 已选 '+selected.length;
    }
    const sections=lines.length?['【参考映射】\n'+lines.join('\n')]:[];
    for(const [key,label] of fields)if(settings[key])sections.push('【'+label+'】\n'+settings[key]);
    let lastEnd=0,error=modular?events.error():'';
    for(const line of settings.beats.split(modular?/\n(?!  │ )/:/\n/).filter(l=>l.trim())){
      const range=line.match(/^\s*(?:[-•]\s*)?(?:c\d+[a-z]?\s*)?[（(]?\s*(\d+(?:\.\d+)?)\s*(?:秒|s)?\s*(?:[-—–~～]|至)\s*(\d+(?:\.\d+)?)\s*(?:秒|s)?/i);
      if(!range){error='节拍需要起止秒数，例如 0–1.25s · 动作';break;}
      const start=Number(range[1]),end=Number(range[2]);
      if(end<=start || start<lastEnd){error='请按时间排列节拍，结束时间应晚于开始时间，相邻段不能重叠';break;}
      if(pv?.dur && end>Number(pv.dur)+.001){error='节拍超过预演时长 '+pv.dur+' 秒';break;}
      lastEnd=end;
    }
    if(modular && !error){
      if(!selected.some(r=>r.role==='previz' && r.url && r.token==='视频1'))error='请将回传预演选为视频1，排在其它视频之前';
      else if(selected.some(r=>!r.url))error='所选参考缺少媒体文件，请补齐文件或取消勾选';
    }
    const slots={beat_table:settings.beats,style:settings.style,layout:settings.layout,audio_rules:settings.physics,post:settings.finish,references:lines.join('\n'),previz_duration:pv?.dur};
    const refs=CanvasReferences.named(selected),motion=refs.find(r=>r.role==='previz');
    const plan={settings,refs,sections,slots,error,cardFields:values,eventPrompt:modular?events.prompt(motion?.mention):''};
    if(modular){
      events.references(refs);
      const fill=cardPromptLibrary.previzFields(plan,pv?.dur);
      for(const select of moduleSelects.values()){
        const hint=select.nextElementSibling,text=fill(select.selectedOptions[0]?.dataset.rule||'');
        if(hint.textContent!==text)hint.textContent=text;
      }
    }
    return plan;
  }
  return {read,setLibrary,setModular,async save(project,body,baseDraft){
    const value=read();if(value.error)throw Error(value.error);
    const owner=card.type==='storyboard'?(card.sb||={}):(card.shot||={});
    owner.promptPlan={...owner.promptPlan,...value.settings,...(modular?{previzDraft:body===baseDraft?null:body}:{})};if(body?.trim())owner.promptFilled=true;card.pipelineEditedAt=Date.now();
    await window.saveCardSnapshot(project);
  }};
};

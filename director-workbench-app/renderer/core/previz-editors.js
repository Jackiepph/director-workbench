/*
 * 导演工作台 · Director Workbench (DWB)
 * Copyright (c) 2026 二次元bug
 * Repository: https://github.com/Jackiepph/director-workbench
 * License: PolyForm-Noncommercial-1.0.0 (Non-Commercial Open Source)
 */
// The project stores reference colours by asset/version and events in the existing beat text format.
window.previzEditors=(()=>{
  const colors=[
    ['红色','#ff4040'],['橙色','#ff9000'],['黄色','#ffff00'],['绿色','#00cc55'],
    ['青色','#00d9d9'],['蓝色','#2878ff'],['紫色','#983dff'],['品红色','#ff00aa'],
    ['棕色','#955831'],['白色','#ffffff'],['灰色','#888888'],['黑色','#171717']
  ];
  function describeColor(hex,includeCode=true){
    const channels=s=>[1,3,5].map(i=>parseInt(s.slice(i,i+2),16));
    const value=channels(hex);
    const distance=s=>channels(s).reduce((sum,n,i)=>sum+(n-value[i])**2,0);
    const nearest=colors.reduce((a,b)=>distance(a[1])<=distance(b[1])?a:b);
    if(!includeCode)return nearest[1]===hex.toLowerCase()?nearest[0]:'近'+nearest[0];
    return (nearest[1]===hex.toLowerCase()?nearest[0]:'自定义色，近'+nearest[0])+'（'+hex.toUpperCase()+'）';
  }
  function legacyProxy(text){
    for(const [name,hex] of colors){
      // Import only an explicit proxy description. A character's yellow coat is an appearance note.
      const proxy=new RegExp(name+'(?=(?:人形|人物|角色|几何)?(?:代理|色块|占位|玩偶))');
      if(proxy.test(text))return {color:hex,label:text.replace(proxy,'')};
    }
    return {color:'',label:text};
  }
  function palette(group,onChange){
    const doc=group.ownerDocument,box=doc.createElement('section');
    box.className='proxy-palette';
    box.innerHTML='<label>预演代理对应的资产<select aria-label="色块对应的资产"></select></label><div class="proxy-colors" role="group" aria-label="预演代理颜色"></div><div class="proxy-custom"><label>自定义<input type="color" aria-label="自定义代理颜色"></label><output></output><button type="button" class="btn sm">清除颜色</button></div>';
    group.append(box);
    const target=box.querySelector('select'),swatches=box.querySelector('.proxy-colors'),custom=box.querySelector('[type=color]'),clear=box.querySelector('button'),label=box.querySelector('output');
    let entries=[],signature='';
    const active=()=>entries.find(item=>item.key===target.value);
    function show(){
      const item=active(),hex=item?.color||'';
      label.textContent=hex?describeColor(hex):'未指定色块';custom.value=hex||'#ffffff';
      custom.disabled=!item;clear.disabled=!hex;
      for(const b of swatches.children){b.disabled=!item;b.setAttribute('aria-pressed',String(b.dataset.color===hex));}
    }
    function choose(hex){const item=active();if(item){item.color=hex;show();onChange();}}
    for(const [name,hex] of colors){
      const b=doc.createElement('button');b.type='button';b.title=name;b.setAttribute('aria-label',name);
      b.dataset.color=hex;b.style.backgroundColor=hex;b.onclick=()=>choose(hex);swatches.append(b);
    }
    target.onchange=show;custom.oninput=()=>choose(custom.value.toLowerCase());clear.onclick=()=>choose('');
    return function sync(selected){
      entries=selected;
      const rows=entries.map(item=>[item.key,item.name.textContent,item.color]);
      const next=JSON.stringify(rows);
      if(next!==signature){
        signature=next;const key=target.value;
        target.replaceChildren(...rows.map(([id,name,color])=>new Option(name+(color?' · '+describeColor(color):''),id)));
        if(entries.some(item=>item.key===key))target.value=key;
      }
      show();
    };
  }
  function timeline(group,raw,duration,onChange,cleared=false){
    const doc=group.ownerDocument,box=doc.createElement('section');
    box.className='pv-timeline';
    box.innerHTML='<div class="pv-event-tools"><span></span><button type="button" class="btn sm" data-add-event>＋ 镜头</button></div><div class="pv-event-list"></div>';
    group.append(box);
    const list=box.querySelector('.pv-event-list'),add=box.querySelector('button');
    box.querySelector('span').textContent=duration?'回传预演 · '+duration+' 秒':'预演时长待回传';
    const motions=['沿用预演','固定镜头','推镜','拉镜','摇镜','移镜','跟拍','环绕','升降','手持','长镜头'];
    const empty=(id,start,end)=>({id,start,end,camera:'沿用预演',body:''});
    const initial=()=>empty('c01','0',duration?String(duration):'');
    let rows=[],last=null,unparsed=false,refs=[],motionName='';
    const copyRule=(name,id)=>'复制 '+name+' 中 '+id+' 的摄影机运动和角色动作。';
    function showRules(){
      for(const [i,rule] of [...list.querySelectorAll('.pv-copy-rule')].entries())rule.textContent=motionName?copyRule(motionName,rows[i].id):'请选择回传预演视频';
    }
    function parse(line,i){
      const m=line.match(/^\s*(?:[-•]\s*)?(c\d+[a-z]?)?\s*[（(]?\s*(\d+(?:\.\d+)?)\s*(?:秒|s)?\s*(?:[-—–~～]|至)\s*(\d+(?:\.\d+)?)\s*(?:秒|s)?\s*[）)]?\s*[·:：、]?\s*([\s\S]*)$/i);
      if(!m)return null;
      const row=empty(m[1]||'c'+String(i+1).padStart(2,'0'),m[2],m[3]);
      const content=m[4].replace(/\n  │ /g,'\n'), split=content.indexOf('内容主体：');
      const legacy=split<0?content:content.slice(0,split);
      for(const text of legacy.split(' · ').filter(Boolean)){
        if(/^(?:机位与运镜|运镜)：/.test(text))row.camera=text.slice(text.indexOf('：')+1).trim()||motions[0];
        else if(motions.includes(text))row.camera=text;
        else if(text!=='沿用预演')row.body=[row.body,text.replace(/^主体动作：/,'')].filter(Boolean).join(' · ');
      }
      if(split>=0)row.body=content.slice(split+'内容主体：'.length);
      return row;
    }
    function line(row){
      return row.id+'（'+row.start+'–'+row.end+'秒） · 运镜：'+row.camera+' · 内容主体：'+row.body.replace(/\n/g,'\n  │ ');
    }
    function commit(){cleared=!rows.length;last=raw.value=rows.map(line).join('\n');onChange();}
    function nextId(){return 'c'+String(Math.max(0,...rows.map(r=>Number(/^c(\d+)/i.exec(r.id)?.[1])||0))+1).padStart(2,'0');}
    function draw(){
      list.replaceChildren();add.disabled=unparsed;
      if(unparsed){list.textContent='请在下方节拍原文中校正起止时间，可继续使用已有文字。';return;}
      rows.forEach((row,i)=>{
        const card=doc.createElement('fieldset');card.className='pv-event';
        const legend=doc.createElement('legend');legend.textContent=row.id||'镜头';card.append(legend);
        const bar=doc.createElement('div');bar.className='pv-event-range';card.append(bar);
        const field=(parent,key,title,hint,numeric=false)=>{
          const label=doc.createElement('label'),el=doc.createElement('input');
          label.append(title,el);el.dataset.eventField=key;el.setAttribute('aria-label',title);
          el.type=numeric?'number':'text';if(numeric){el.min='0';el.step='any';if(duration)el.max=String(duration);}
          el.placeholder=hint;el.value=row[key];el.oninput=()=>{row[key]=el.value;if(key==='id'){legend.textContent=row.id;showRules();}commit();};parent.append(label);
        };
        field(bar,'id','镜号','c01');field(bar,'start','开始（秒）','0',true);field(bar,'end','结束（秒）','',true);
        const remove=doc.createElement('button');remove.type='button';remove.className='btn sm';remove.textContent='移除';remove.setAttribute('aria-label','移除 '+row.id);
        remove.onclick=()=>{
          if(i>0 && Number(rows[i-1].end)===Number(row.start))rows[i-1].end=row.end;
          else if(rows[i+1] && Number(rows[i+1].start)===Number(row.end))rows[i+1].start=row.start;
          rows.splice(i,1);draw();commit();
        };bar.append(remove);
        const camera=doc.createElement('select'),cameraLabel=doc.createElement('label');
        cameraLabel.append('运镜',camera);camera.dataset.eventField='camera';
        for(const value of new Set([...motions,row.camera]))camera.add(new Option(value,value));
        camera.value=row.camera;camera.onchange=()=>{row.camera=camera.value;commit();};
        const body=doc.createElement('textarea'),bodyLabel=doc.createElement('label');
        bodyLabel.append('内容主体',body);body.dataset.eventField='body';body.rows=2;body.value=row.body;
        body.placeholder='写下主体的动作、场景变化或声音；可使用 @素材名。';
        const rule=doc.createElement('p');rule.className='pv-copy-rule';
        const menu=doc.createElement('div');menu.className='pv-inline-refs';menu.hidden=true;
        menu.setAttribute('role','group');menu.setAttribute('aria-label','插入已连接的素材');
        body.oninput=()=>{
          row.body=body.value;commit();
          menu.hidden=!refs.length||!body.value.slice(0,body.selectionStart).endsWith('@');
          if(menu.hidden)return;
          menu.replaceChildren();
          const at=body.selectionStart-1;
          for(const ref of refs){
            const pick=doc.createElement('button');pick.type='button';pick.className='btn sm';pick.textContent=ref.mention;
            pick.onclick=()=>{body.setRangeText(ref.mention,at,at+1,'end');row.body=body.value;menu.hidden=true;body.focus();commit();};
            menu.append(pick);
          }
        };
        body.onkeydown=e=>{if(e.key==='Escape')menu.hidden=true;};
        card.append(cameraLabel,rule,bodyLabel,menu);
        list.append(card);
      });
      showRules();
    }
    add.onclick=()=>{
      const prev=rows.at(-1),id=nextId();let start=prev?.end||'0',end=duration?String(duration):'';
      if(prev && duration && Number(start)>=duration && Number(prev.start)<duration){
        start=String(Number(((Number(prev.start)+duration)/2).toFixed(4)));prev.end=start;
      }
      rows.push(empty(id,start,end));draw();commit();list.lastElementChild?.querySelector('[data-event-field=camera]').focus();
    };
    function sync(){
      if(raw.value===last)return;
      last=raw.value;
      rows=last.trim()?last.trim().split(/\n(?!  │ )/).filter(s=>s.trim()).map(parse):cleared?[]:[initial()];
      unparsed=rows.some(r=>!r);if(unparsed)rows=[];
      draw();
    }
    function prompt(motion){
      if(!motion || unparsed)return raw.value;
      return rows.map(row=>row.id+'（'+row.start+'–'+row.end+'秒） · '+row.camera+'。'+copyRule(motion,row.id)+row.body.trim()).join('\n');
    }
    function references(selected){
      refs=selected;const next=refs.find(r=>r.role==='previz')?.mention||'';
      if(next!==motionName){motionName=next;showRules();}
    }
    return {sync,prompt,references,cleared:()=>cleared,value:()=>raw.value||(!unparsed && rows.length && duration?rows.map(line).join('\n'):''),
      error:()=>unparsed?'':rows.some(r=>!/^c\d+[a-z]?$/i.test(r.id.trim()))?'镜号格式应为 c01、c02 或 c05a':
        new Set(rows.map(r=>r.id.trim().toLowerCase())).size!==rows.length?'镜号重复，请为每段指定独立镜号':''};
  }
  return {legacyProxy,describeColor,palette,timeline};
})();

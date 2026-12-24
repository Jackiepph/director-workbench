/*
 * 导演工作台 · Director Workbench (DWB)
 * Copyright (c) 2026 二次元bug
 * Repository: https://github.com/Jackiepph/director-workbench
 * License: PolyForm-Noncommercial-1.0.0 (Non-Commercial Open Source)
 */
(() => {
  // Consult history on opening review, so scrolling and periodic board paints stay cheap.
  window.reviewTakeSources=function(card){
    const sources=window.cardReviewSources(card);
    if(sources.every(s=>s.recipe))return sources;
    let history;
    try{history=JSON.parse(localStorage.getItem('dw_gen_history_v1')||'[]');}catch{return sources;}
    if(!Array.isArray(history))return sources;
    const identity=value=>{
      if(typeof value!=='string')return '';
      if(/^file:/i.test(value)){try{return decodeURIComponent(new URL(value).pathname).replace(/^\/([a-z]:)/i,'$1').toLowerCase();}catch{return '';}}
      if(/^[a-z]:[\\/]/i.test(value))return value.replace(/\\/g,'/').toLowerCase();
      return /^https?:\/\//i.test(value)?value:'';
    };
    for(const s of sources){
      if(s.recipe)continue;
      const key=identity(s.url);
      if(!key)continue;
      const matches=history.filter(e=>e && !e._hydrated263 && (e.generationRecipe?.prompt || (e.prompt && e.prompt!==e.title)) &&
        [e.url,e.fileUrl,e.localPath,e.localAbsPath,...(e.urls||[]),...(e.thumbs||[]),...(e.paths||[])].some(value=>identity(value)===key));
      const full=matches.filter(e=>e.generationRecipe?.prompt);
      const recipes=(full.length?full:matches).map(e=>e.generationRecipe||{
        schema:1,partial:true,category:s.video?'video':'image',prompt:e.prompt,template:{},direction:{},refs:[],
        provider:e.provider||'',model:e.model||'',params:e.params||{}
      });
      if(recipes.length && recipes.every(r=>JSON.stringify(r)===JSON.stringify(recipes[0])))s.recipe=recipes[0];
    }
    return sources;
  };
  const labels={camera:'机位',action:'动作'};

  ACT.reuseTake=function(cardId,sourceKey){
    const card=CARDS[cardId],project=curProject(),stage=S.stage;
    if(!['05','06'].includes(stage)||!card||document.querySelector('.reuse-take'))return;
    const sources=window.reviewTakeSources(card);
    const targets=stageCards(project,stage).filter(c=>c.type===card.type);
    const index=targets.findIndex(c=>c.id===card.id);
    if(index<0)return;
    const dialog=document.createElement('dialog');dialog.className='card-prompt reuse-take';
    dialog.setAttribute('aria-label','复用到下一镜');
    dialog.innerHTML='<header><div><span class="hint"></span><h2>复用到下一镜</h2></div><button class="btn sm" data-op="close">关闭</button></header>'+
      '<div class="prompt-body"><div class="reuse-pair"><label>来源素材<select data-field="source"></select></label><label>目标镜头<select data-field="target"></select></label></div>'+
      '<div class="reuse-meta"></div><details class="prompt-source"><summary>模板、参考版本与模型参数</summary><pre></pre></details>'+
      '<label>生成时的实际提示词<textarea data-field="original" rows="4" readonly></textarea></label>'+
      '<div class="hint">可以在原文中选中一段，再点「标为机位」或「标为动作」。没有对应原文时，新内容会另起一行。</div>'+
      '<div class="reuse-pair"><label>新机位<textarea rows="2" data-field="camera"></textarea><button type="button" class="btn sm" data-mark="camera">标为机位</button></label>'+
      '<label>新动作<textarea rows="2" data-field="action"></textarea><button type="button" class="btn sm" data-mark="action">标为动作</button></label></div>'+
      '<label>发送预览<textarea rows="5" data-field="preview" readonly></textarea></label>'+
      '<div role="status" class="hint"></div></div><footer><span class="sp1"></span><button class="btn pr" data-op="canvas">发送到 API 画布</button></footer>';
    const $=q=>dialog.querySelector(q),field=k=>$('[data-field="'+k+'"]'),source=field('source'),target=field('target'),original=field('original'),preview=field('preview');
    const send=$('[data-op=canvas]'),status=$('[role=status]'),ranges={},manual=new Set();
    const selected=()=>sources[Number(source.value)];
    const versionName=s=>(s.index===-1?'主素材':'备选 '+(s.index+1))+' · '+s.name;
    for(const [i,s] of sources.entries()){
      const option=new Option(versionName(s)+(s.recipe?.prompt?'':'（缺少生成记录）'),i);
      option.disabled=!s.recipe?.prompt;source.append(option);
    }
    const initial=sources.findIndex(s=>s.key===sourceKey && s.recipe?.prompt);
    const firstAlt=sources.findIndex(s=>s.index!==-1 && s.recipe?.prompt);
    source.value=String(initial>=0?initial:firstAlt>=0?firstAlt:sources.findIndex(s=>s.recipe?.prompt));
    target.add(new Option('请选择目标镜头',''));
    for(const c of targets)if(c.id!==cardId)target.add(new Option(c.title+' · '+c.id,c.id));
    target.value=targets[index+1]?.id||'';
    let busy=false;
    function renderPreview(){
      const recipe=selected()?.recipe;
      let text=original.value;
      const edits=[],added=[];
      for(const key of Object.keys(labels)){
        const r=ranges[key],replacement=field(key).value.trim();
        if(r && replacement && replacement!==original.value.slice(...r)){
          edits.push({r,replacement});
          // Built-in templates also list the components of the combined camera line.
          // Remove that redundant block only when its values match the original camera.
          if(key==='camera' && !manual.has(key)){
            const old=original.value.slice(...r).split(/\s*·\s*/);
            const parts=/^(?:景别|角度|运动|焦距)[：:][ \t]*([^\n]+)(?:\n|$)/gm;
            for(const match of original.value.matchAll(parts)){
              const end=match.index+match[0].length;
              if(old.includes(match[1].trim()) && (end<=r[0]||match.index>=r[1]))edits.push({r:[match.index,end],replacement:''});
            }
          }
        }
        if(!r && replacement)added.push(labels[key]+'：'+replacement);
        $('[data-mark="'+key+'"]').title=r?'原文：'+original.value.slice(...r):'选中需要替换的原文';
      }
      for(const {r,replacement} of edits.sort((a,b)=>b.r[0]-a.r[0]))text=text.slice(0,r[0])+replacement+text.slice(r[1]);
      preview.value=[text,...added].filter(Boolean).join('\n');
      send.disabled=busy||!recipe?.prompt||!target.value;
    }
    function choose(){
      const recipe=selected()?.recipe;
      original.value=recipe?.prompt||'';manual.clear();
      $('.reuse-meta').textContent=recipe?[recipe.template?.name||'未记录模板',recipe.model||'未记录模型',(recipe.partial && !recipe.refs.length?'参考版本未记录':recipe.refs.length+' 项参考')].join(' · '):'此素材缺少生成记录';
      $('.prompt-source pre').textContent=recipe?[
        recipe.partial?'旧记录只包含部分生成信息。':'',recipe.template?.text,
        ...recipe.refs.map((r,i)=>(i+1)+'. '+r.name+' · '+(r.version||'未记录版本')+(r.variant?' · '+r.variant:'')+(r.url?'':' · 文字参考')),
        recipe.provider,JSON.stringify(recipe.params,null,2)
      ].filter(Boolean).join('\n'):'';
      for(const key of Object.keys(labels)){
        ranges[key]=GenerationRecipe.directionRange(original.value,key,recipe?.direction?.[key]);
        field(key).value=ranges[key]?original.value.slice(...ranges[key]):'';
      }
      if(ranges.camera && ranges.action && ranges.camera[0]<ranges.action[1] && ranges.action[0]<ranges.camera[1]){
        ranges.action=null;field('action').value='';
      }
      status.textContent=target.options.length<2?'当前环节只有这一镜。请先添加目标镜头。':'';
      renderPreview();
    }
    source.onchange=choose;target.onchange=renderPreview;
    for(const key of Object.keys(labels)){
      field(key).oninput=renderPreview;
      $('[data-mark="'+key+'"]').onclick=()=>{
        const a=original.selectionStart,b=original.selectionEnd,other=ranges[key==='camera'?'action':'camera'];
        if(a===b){status.textContent='请先在原文中选择需要替换的文字。';return;}
        if(other && a<other[1] && other[0]<b){status.textContent='机位和动作需分别选择两段文字。';return;}
        manual.add(key);ranges[key]=[a,b];field(key).value=original.value.slice(a,b);status.textContent='';
        renderPreview();field(key).focus();field(key).select();
      };
    }
    send.onclick=async()=>{
      if(busy||send.disabled)return;
      const s=selected(),recipe=s.recipe,dest=CARDS[target.value];
      if(curProject()!==project || S.stage!==stage || !stageCards(project,stage).includes(dest) ||
        !window.cardReviewSources(card).some(item=>item.key===s.key)){
        status.textContent='项目、镜头或素材已变更，请重新选择。';return;
      }
      busy=true;renderPreview();
      try{
        const ctx=window.__DW_buildApiCtx848d('canvas');
        const result=await dwDesktop.openApiGen({...ctx,focus:dest.id,card:dest.id,prompt:preview.value,refs:recipe.refs,
          promptTransfer:{id:crypto.randomUUID(),category:recipe.category,title:dest.title,version:dest.versions?.at(-1)?.v||'',
            template:recipe.template?.name,templateId:recipe.template?.id,templateText:recipe.template?.text,
            settings:{model:recipe.model,provider:recipe.provider,params:recipe.params},
            direction:Object.fromEntries(Object.keys(labels).map(k=>[k,field(k).value.trim()||(ranges[k]?original.value.slice(...ranges[k]):'')]))}});
        if(!result?.ok)throw Error(result?.error||'无法打开画布');
        dialog.close();
      }catch(err){status.textContent='发送失败 · '+err.message;}
      finally{busy=false;renderPreview();}
    };
    $('header .hint').textContent=project.title+' / '+card.title;
    $('[data-op=close]').onclick=()=>dialog.close();
    dialog.addEventListener('keydown',e=>e.stopPropagation());
    dialog.onclose=()=>dialog.remove();
    choose();document.body.append(dialog);dialog.showModal();return dialog;
  };
})();

/*
 * 导演工作台 · Director Workbench (DWB)
 * Copyright (c) 2026 二次元bug
 * Repository: https://github.com/Jackiepph/director-workbench
 * License: PolyForm-Noncommercial-1.0.0 (Non-Commercial Open Source)
 */
'use strict';
// Only 09's current-stage composer can route an explicit request to the score editor.
// There is no second chat completion, and free-form chat replies never cause writes.
window.DWScoreAgent=(()=>{
  const desk=window.DWScoreNine;
  const tr=s=>window.DW_I18N?.t(s)||s;
  const active=()=>S.screen==='main'&&S.view==='stage'&&S.stage==='09'&&
    (!S.agentScope||S.agentScope==='stage');
  const composer=()=>document.querySelector('#agent_dock #ad_in')?.closest('.ad-comp');
  let mode='auto',project='',retry=null;
  // Auto is conservative. A question, negation or quoted example stays in chat.
  // The two explicit modes always take precedence over this local classifier.
  function wantsScore(value){
    const t=String(value||'').trim().toLowerCase();
    if(!t)return false;
    const question=/怎么|如何|怎样|为什么|为何|能否解释|什么是|是否|流程|报错|没反应|不能点|按钮|失败|提示词|示例|举例|教我|指南|告诉我|请问|分析一下|有何|能不能点|意思|有什么|能做什么|讨论|(?:建议|意见|方案)(?:吗|呢|么|[？?。！]|$)|\b(?:how|why|what|explain|discuss|suggestions?|example)\b|説明|설명/;
    const negative=/(?:先不|不要|不用|别|不必|暂不|无需|禁止|还不|不想|不需要)[^，。！？,!?]{0,7}(?:生成|创作|回填|作曲|制作|编曲|动手|写|执行|配乐|改)|(?:只|仅).{0,4}(?:聊|建议|分析|讨论|解释|回答|方案)|(?:do not|don't|never|without) (?:write|generate|compose|apply)|生成しない|생성하지/;
    const report=/(?:已经|刚刚|刚才|之前|上次|昨天|刚|曾经|尝试|试着)(?:帮我|给我)?(?:生成|做|写|创作|编|谱)(?:了|过)|(?:生成|制作|创作|编写)(?:了|过)一|当我|如果我|假设|例如/;
    const unrelated=/(?:生成|写|做|润色|改|翻译|总结).{0,12}(?:剧本|脚本|文案|简介|对白|台词|分镜表|提示词|说明|故事|歌词|代码|影评|小说|旁白|海报|视频)(?:[。！!，,]|$)/;
    if(question.test(t)||negative.test(t)||report.test(t)||unrelated.test(t))return false;
    const request=/(?:帮我|请|给我|替我|麻烦|直接|现在|马上|开始|来一|再来|重新|帮忙|帮这|能帮|can you |please )/.test(t);
    if(/[?？]/.test(t)&&!request)return false;
    const create=/(?:生成|写|创作|创编|来|做|制作|谱|编|换|出|作).{0,36}(?:配乐|音乐|旋律|伴奏|一段|一版|一首|一曲|乐曲|曲子|bgm|json)|(?:^|请|直接|帮我|重新|马上|再)(?:生成|回填|作曲|编曲|配乐|谱曲)(?:一下|吧|一段|一个|一版|并回填)?[！!。.]?$|(?:生成|创作|写出).{0,18}回填|(?:配乐|音乐|json|旋律|bgm).{0,8}(?:重新生成|并回填|直接回填)|(?:给|为|帮).{0,26}配(?:个|上|一段|一首)?乐/;
    const modify=/(?:改成|改为|换成|调整为|替换为|再来一版|再(?:轻|快|慢|安静|舒缓|放松|紧张|明亮|柔和|轻快|轻松|欢快)(?:一)?(?:点|些)|再出一版|按这版改|再做一版)|^(?:按|照|采用).{0,16}(?:建议|方案|你说的).{0,6}(?:做|来|修改|调整|生成|回填)/;
    const other=/\b(?:compose|generate|create|write|make|revise|apply|regenerate|produce)\b.{0,58}\b(?:track|music|score|song|melody|soundtrack|cue|bgm|json|version)\b|(?:曲|音楽|劇伴|bgm|json).{0,16}(?:作って|作成|生成)|(?:곡|음악|배경음|bgm|json).{0,16}(?:만들|생성|작곡)/;
    return create.test(t)||modify.test(t)||other.test(t)||
      request&&/(?:编曲|配乐|作曲|谱曲|回填|改一版|生成|重写|调低|降低|调高|改快|改慢|改一下|调整|换掉|一段.{0,8}音乐)/.test(t)
  }
  function intent(value){
    return active()&&(mode==='score'||mode==='auto'&&wantsScore(value))
  }
  function route(){
    const cfg=desk.profile();
    return cfg?.can?JSON.stringify([cfg.provider,cfg.model]):''
  }
  function button(label,field,value=''){
    const b=document.createElement('button');
    b.type='button';b.dataset[field]=value;b.textContent=tr(label);
    return b
  }
  function refresh(){
    const here=active();
    if(!here&&!project)return;
    const form=composer();
    if(!here||project!==curProject()?.id){mode='auto';project=here?curProject()?.id||'09':''}
    if(!form)return;
    const field=form.querySelector('#ad_in'),tools=form.querySelector('.agent-tools'),send=form.querySelector('[data-act="agentSend"]');
    if(!tools||!field||!send)return;
    let bar=form.querySelector('.sn-intent');
    let actions=form.querySelector('.sn-score-tools');
    if(!here){
      if(bar){
        bar.remove();actions?.remove();form.classList.remove('sn-compose');
        send.querySelector('.sn-send-label')?.remove();
        send.title=send.dataset.snTitle;send.setAttribute('aria-label',send.dataset.snAria);
        field.placeholder=field.dataset.snPlaceholder;
      }
      return
    }
    if(!bar){
      bar=document.createElement('div');bar.className='sn-intent';bar.setAttribute('role','group');bar.setAttribute('aria-label',tr('AI 配乐'));
      for(const [key,label] of [['auto','自动'],['score','生成配乐'],['talk','仅讨论']])
        bar.append(button(label,'scoreIntent',key));
      form.prepend(bar);
      field.dataset.snPlaceholder=field.placeholder;send.dataset.snTitle=send.title;
      send.dataset.snAria=send.getAttribute('aria-label')||send.title;
      const label=document.createElement('span');label.className='sn-send-label';label.textContent=tr('生成并回填');
      send.append(label)
    }
    if(!actions){
      actions=document.createElement('div');actions.className='sn-score-tools';
      const view=button('预览','scorePreview');view.title=tr('预览请求');
      const model=button('配乐模型','scoreSettings');
      actions.append(view,model);tools.after(actions)
    }
    for(const item of bar.children)item.setAttribute('aria-pressed',item.dataset.scoreIntent===mode);
    field.placeholder=tr(mode==='talk'?'讨论配乐思路、节奏或对白…':mode==='score'?'描述你想听到的音乐…':'帮我生成一段轻松惬意的音乐…');
    const make=intent(field.value);
    form.classList.toggle('sn-compose',make);
    send.title=make?tr('生成配乐 JSON，回填并试听'):send.dataset.snTitle;
    send.setAttribute('aria-label',make?tr('生成并回填'):send.dataset.snAria);
    const cfg=desk.profile(),model=actions.lastElementChild;
    model.textContent=cfg?.can?cfg.model:tr('配置配乐模型');
    model.title=cfg?.can?[tr('配乐模型'),cfg.name,cfg.model].join(' · '):tr(cfg?.reason||'API 中心')
  }
  function verify(text){
    if(!active())throw Error('请先进入 09 配乐。');
    if(!text)throw Error('请填写配乐意图。');
    if(text.length>5000)throw Error('配乐意图过长，请缩短到 5000 字以内。');
    if(window.__DW_AGENT_CFG?.sim)throw Error('当前为模拟对话。请在 Agent 设置中关闭模拟，或使用配乐台的内置 API。')
  }
  async function send(text,key,model,pending){
    retry=null;
    try{
      verify(text);
      const data=await desk.composeForAgent(text,key,model);
      const details=[data.d+' s',data.bpm+' BPM',data.notes+' '+tr('个音符')].join(' · ');
      pending.mode='real';pending.tool='scorePlan';
      pending.result={kind:'chat',title:tr('已回填')+' '+data.version,
        text:[details,data.summary,tr(data.playing?'已开始试听，未写入音乐轨。':'可点击试听，未写入音乐轨。')].filter(Boolean).join('\n'),
        score:{id:data.id,base:data.base}};
      return {ok:true,score:true,version:data.version}
    }catch(e){
      pending.result={kind:'chat',title:tr('未回填'),text:tr(e.message||'请重试'),scoreRetry:true};
      // Keep the editor ticket only in memory. Never persist a script or a draft inside the chat.
      if(key&&model&&/空正文|只返回了推理|被截断/.test(e.message))retry={result:pending.result,key,model};
      return {ok:false,score:true,error:e.message}
    }finally{pending.pending=false;refresh()}
  }
  function messageActions(result){
    if(!active()||(!result?.score&&!result?.scoreRetry))return '';
    const b=button(result.score?'查看 JSON':'重新编辑',result.score?'scoreView':'scoreRetry');
    b.className='btn sm sn-agent-action';
    if(result!==retry?.result)return b.outerHTML;
    const again=button('重新生成','scoreAgain');
    again.className='btn sm sn-agent-action';
    again.title=tr('使用当前配乐模型再次请求，可能计费。');
    return again.outerHTML+' '+b.outerHTML
  }
  document.addEventListener('click',async e=>{
    const b=e.target.closest?.('#agent_dock button');
    if(!b||!active())return;
    const field=composer()?.querySelector('#ad_in');
    if(!field)return;
    try{
      if(b.hasAttribute('data-score-intent')){
        mode=b.dataset.scoreIntent;refresh();field.focus()
      }else if(b.hasAttribute('data-score-settings'))await DWScoreTask.settings();
      else if(b.hasAttribute('data-score-preview')){
        const text=field.value.trim();verify(text);
        await desk.composeForAgent(text,desk.ticket(),route(),true)
      }else if(b.matches('[data-score-view],[data-score-retry],[data-score-again]')){
        const thread=window.__DW_curThread842?.()||[],seq=b.closest('[data-seq]')?.dataset.seq;
        const i=thread.findIndex((m,index)=>String(m.seq||index)===seq&&m.role==='agent');
        const r=thread[i]?.result;
        if(r?.score)desk.inspectVersion(r.score.id,r.score.base);
        else if(r?.scoreRetry&&thread[i-1]?.role==='user'){
          if(field.value.trim()&&field.value!==thread[i-1].text)throw Error('请先保留输入框中的文字。');
          const again=b.hasAttribute('data-score-again');
          if(again&&(i!==thread.length-1||retry?.result!==r||desk.ticket()!==retry.key||route()!==retry.model))
            throw Error('配乐版本或模型已变，请重新编辑后发送。');
          field.value=thread[i-1].text;mode='score';refresh();field.focus();
          if(again){b.disabled=true;retry=null;await ACT.agentSend()}
        }
      }
    }catch(e){toast(tr(e.message),'w')}
  });
  for(const type of ['input','focusin'])document.addEventListener(type,e=>{
    if(e.target.id==='ad_in')refresh()
  });
  window.DW_RUNTIME?.on('render:after',refresh);
  window.addEventListener('DOMContentLoaded',refresh);
  return {intent,refresh,send,messageActions,route}
})();

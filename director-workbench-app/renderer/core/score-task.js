/*
 * 导演工作台 · Director Workbench (DWB)
 * Copyright (c) 2026 二次元bug
 * Repository: https://github.com/Jackiepph/director-workbench
 * License: PolyForm-Noncommercial-1.0.0 (Non-Commercial Open Source)
 */
'use strict';
// Shared, path-free scoring request. Manual/local copies deliberately use a separate path section.
window.DWScoreTask=(()=>{
  const hidden='[本机路径已省略]';
  const clean=value=>String(value??'')
    .replace(/(?:file:\/\/+|[a-z]:[\\/]|\\\\[^\\/\s]+[\\/]|\/(?:Users|home|Volumes|mnt)\/)[^\r\n，。；、"'<>|]*/gi,hidden)
    .replace(/(?:\bsk-[\w-]{14,}|Bearer\s+\S+)/ig,'[已省略]');
  function text({duration,script='',wish='',locked='',cues=[],duck=null,prior=null,revision='',keep=false,frame=false}){
    const d=Number(duration),maxDur=DWMusic.MAX_DURATION||360,maxCues=DWMusic.MAX_CUES||128,maxMel=DWMusic.MAX_MELODY||1536,maxStyle=DWMusic.styles.length-1;
    if(!Number.isFinite(d)||d<.1||d>maxDur)throw Error('请选择 0.1 至 '+maxDur+' 秒的范围。');
    const list=DWMusic.styles.map((s,i)=>i+' '+s.name+'：'+s.rules.join(' '));
    const exampleStyle=locked===''?(d>=45?6:1):Number(locked);
    const example={style:exampleStyle,duration:d,bpm:exampleStyle===6?120:84,hit:[0,4].includes(exampleStyle)?Number((d*.8).toFixed(3)):null,
      summary:'一句镜头配乐说明',cues:[{at:0,label:'开场',level:.7,dialogue:false,...(exampleStyle===6?{mood:'comic'}:{})}],
      melody:[{at:0,len:Math.min(.4,d),note:62}]};
    const blocks=[
      '为影视片段编写原创配乐和单声部旋律，给对白让位。所有时间均相对选区开头 0 秒，单位为秒，最多三位小数，不能越过 '+d+' 秒。',
      '剧本与分镜\n'+(clean(script).trim()||'按配乐意图创作。'),
      '配乐意图\n'+(clean(wish).trim()||'跟随镜头变化，避免遮盖对白。'),
      window.DW_REF_DNA?.getRefDNA?.()?window.DW_REF_DNA.dnaToPromptText(window.DW_REF_DNA.getRefDNA()):'',
      frame?'附图中 CUE 时间是片段内时间。只根据图像推测画面，不要臆造台词。':'本次没有发送视频或图片，请以已给出的文字和时间为准。',
      locked===''?'从以下七种手法中选择一种（多幕情绪起伏或长片全片连奏优先选手法 6 全片连奏交响）\n'+list.join('\n'):'本次指定手法\n'+list[Number(locked)],
      cues.length?'保留以下分段中标注的对白与静音，结合意图安排其他分段。\n'+JSON.stringify(cues.map(({at,label,level,dialogue,mood})=>({at,label:clean(label),level,dialogue,...(mood?{mood}:{})}))):'',
      duck?'对白避让 '+duck.from+'–'+duck.to+' 秒。':'',
      prior?'在当前版本的基础上修订，未提及的音符和段落保持原样。\n'+JSON.stringify({...prior,summary:clean(prior.summary),cues:prior.cues.map(q=>({...q,label:clean(q.label)}))}):'',
      revision?'本次修改要求优先于原配乐意图。\n'+clean(revision):'',
      keep?'只调整 cues 和 summary。保留旋律、手法、速度和重击。':'',
      '只返回一个有效 JSON 对象。style 为整数 0–'+maxStyle+'，duration 必须等于 '+d+'，bpm 为整数 48–150，手法 0、4 的 hit 是片内实际重击秒数，其他手法填 null。summary 用一句话描述配乐与镜头。',
      'cues 数组 1–'+maxCues+' 项，每项为 {"at":0,"label":"分段名","level":0.6,"dialogue":false}；选用手法 6 时可为每段附加 mood 字段（comic/calm/wonder/grand/tense/climax/warm/coda）以驱动多幕管弦配器与幕间竖琴滑音。第一段从 0 开始，各段时间严格递增。level 为 0–1，0 静音。dialogue=true 会自动衰减约 6 dB，勿重复处理。',
      'melody 数组 1–'+maxMel+' 项，每项为 {"at":0,"len":0.3,"note":62}。len 为正时长，note 为 0–127 整数 MIDI 音高，单声部不可重叠。手法 0、4、5 参考 D 小调，1 参考 C 大调五声音阶，2 参考 A 小调，3 参考 C 小调，6 参考 D 大调/B 小调并用统一核心主题贯通各幕。单声部以简洁的乐句和休止为主。短片段不必填满音符。',
      '以下 JSON 只示范完整结构。请按实际时长写出完整原创乐句，勿照抄示例。\n'+JSON.stringify(example)
    ];
    return blocks.filter(Boolean).join('\n\n')
  }
  async function call(req){
    if(window.scoreNative?.api)return window.scoreNative.api(req);
    const r=await window.dwDesktop.scoreApi(req);
    if(!r?.ok)throw Error(r?.error||'工作台未响应，请重试。');
    return r.value;
  }
  async function generate(input,cfg,frame,signal,stage='09'){
    signal.throwIfAborted();
    if(!cfg?.can)throw Error(cfg?.reason||'请先配置配乐模型。');
    const id=crypto.randomUUID(),cancel=()=>call({kind:'cancel',id}).catch(()=>{});
    signal.addEventListener('abort',cancel,{once:true});
    try{
      const result=await call({kind:'generate',provider:cfg.provider,model:cfg.model,id,
        text:text({...input,frame:!!frame}),duration:input.duration,frame:frame||'',stage});
      signal.throwIfAborted();
      return result;
    }finally{signal.removeEventListener('abort',cancel)}
  }
  function parse(result,d,locked){
    if(result.truncated)throw Error('模型回复被截断，请缩短片段或改用支持长输出的模型。');
    return DWMusic.parsePlan(result.text,d,locked)
  }
  return Object.freeze({clean,text,generate,parse,profile:()=>call({kind:'profile'}),choose:(provider,model)=>call({kind:'choose',provider,model}),settings:()=>call({kind:'settings'})});
})();

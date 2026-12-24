/*
 * 导演工作台 · Director Workbench (DWB)
 * Copyright (c) 2026 二次元bug
 * Repository: https://github.com/Jackiepph/director-workbench
 * License: PolyForm-Noncommercial-1.0.0 (Non-Commercial Open Source)
 */
/* Serializable generation settings, shared by the canvas, card review and history. */
const GenerationRecipe = (() => {
  const kinds={api_image:'image',api_video:'video',api_audio:'audio',api_lang:'language'};
  const clone=value=>JSON.parse(JSON.stringify(value,(key,v)=>
    /^(?:api[_-]?key|key|authorization|access[_-]?token|headers|password|secret)$/i.test(key)?undefined:v));
  function snapshot(node,refs,transfer={}){
    return clone({schema:1,category:kinds[node.kind]||node.category||'image',prompt:node.prompt||'',
      template:{id:transfer.templateId||'',name:transfer.template||'',text:transfer.templateText||''},
      direction:{camera:transfer.direction?.camera||'',action:transfer.direction?.action||''},
      refs:refs.map(r=>({...(r.token?{token:r.token}:{}),refId:r.refId||'',name:r.name||'',version:r.version||'',role:r.role||'',variant:r.variant||'',bindingRole:r.bindingRole||'',kind:r.kind||'image',url:r.url||''})),
      provider:node.provider||'',model:node.model||'',params:node.params||{}});
  }
  function directionRange(prompt,key,known){
    const pattern=key==='camera'?/^(?:机位|镜头机位)[：:][ \t]*([^\n]+)/m:/^(?:动作|动作描述)[：:][ \t]*([^\n]+)/m;
    const match=pattern.exec(prompt);
    if(match){const end=match.index+match[0].length;return [end-match[1].length,end];}
    const start=known?prompt.indexOf(known):-1;
    return start>=0 && prompt.lastIndexOf(known)===start?[start,start+known.length]:null;
  }
  function completed(recipe,payload){
    const prompt=payload.prompt??recipe.prompt,direction={};
    for(const key of ['camera','action']){
      const range=directionRange(prompt,key,recipe.direction[key]);
      direction[key]=range?prompt.slice(...range):'';
    }
    return clone({...recipe,prompt,direction,provider:payload.provider||recipe.provider,
      model:payload.model||recipe.model,params:{...recipe.params,...payload.params}});
  }
  function comparable(v){
    if(Array.isArray(v))return v.map(comparable);
    if(v && typeof v==='object')return Object.fromEntries(Object.keys(v).sort().map(k=>[k,comparable(v[k])]));
    return v;
  }
  const display=v=>v===undefined?'未记录':typeof v==='string'?(v||'无'):JSON.stringify(comparable(v));
  function differences(a,b){
    const rows=[];
    const add=(label,x,y)=>{if(display(x)!==display(y))rows.push([label,display(x),display(y)]);};
    add('生成类型',a.category,b.category);
    add('模板',a.template?.name,b.template?.name);add('模板标识',a.template?.id,b.template?.id);
    add('模板原文',a.template?.text,b.template?.text);
    add('机位',a.direction?.camera,b.direction?.camera);add('动作',a.direction?.action,b.direction?.action);
    if(a.prompt!==b.prompt){
      const before=a.prompt.split('\n'),after=b.prompt.split('\n');
      while(before.length && before[0]===after[0]){before.shift();after.shift();}
      while(before.length && before.at(-1)===after.at(-1)){before.pop();after.pop();}
      add('实际提示词',before.join('\n'),after.join('\n'));
    }
    for(let i=0;i<Math.max(a.refs.length,b.refs.length);i++){
      const x=a.refs[i],y=b.refs[i],key='参考 '+(i+1);
      if(!x||!y){add(key,x?.name||(a.partial?undefined:'无'),y?.name||(b.partial?undefined:'无'));continue;}
      for(const [field,title] of Object.entries({name:'名称',refId:'卡片',version:'版本',role:'类型',variant:'变体',bindingRole:'角色',kind:'媒介'}))
        add(key+' · '+title,x[field],y[field]);
      if(x.url!==y.url){
        const location=url=>url?.startsWith('data:')?'内嵌素材（'+url.slice(5,url.indexOf(';'))+'）':url||'文字参考';
        rows.push([key+' · 素材文件',location(x.url),location(y.url)]);
      }
    }
    add('服务商',a.provider,b.provider);add('模型',a.model,b.model);
    for(const k of new Set([...Object.keys(a.params),...Object.keys(b.params)]))add(k,a.params[k],b.params[k]);
    return rows;
  }
  return {snapshot,completed,differences,directionRange};
})();
if(typeof module==='object' && module.exports)module.exports=GenerationRecipe;

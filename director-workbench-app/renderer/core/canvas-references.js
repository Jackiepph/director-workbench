/*
 * 导演工作台 · Director Workbench (DWB)
 * Copyright (c) 2026 二次元bug
 * Repository: https://github.com/Jackiepph/director-workbench
 * License: PolyForm-Noncommercial-1.0.0 (Non-Commercial Open Source)
 */
/* The composer, the API canvas and the website adapter share the same reference names. */
const CanvasReferences=(()=>{
  function named(refs){
    const names=refs.map(r=>String(r.name||r.token).trim());
    const taken=new Set();
    return refs.map((ref,i)=>{
      let label=names[i];
      if(names.indexOf(label)!==names.lastIndexOf(label))label+='（'+ref.token+'）';
      while(taken.has(label) || (label!==names[i] && names.includes(label)))label+='（'+ref.token+'）';
      taken.add(label);
      return {...ref,mention:'@'+label};
    });
  }
  function parts(text,refs,legacy=false,brackets=false){
    const keys=new Map();
    for(const ref of refs){
      keys.set(ref.mention,ref);
      if(brackets && ref.token)keys.set('['+ref.token+']',ref);
      if(legacy && ref.token){keys.set(ref.token,ref);keys.set('@'+ref.token,ref);}
    }
    if(!keys.size)return [text];
    const escape=s=>s.replace(/[.*+?^${}()|[\]\\]/g,'\\$&');
    const words=[...keys.keys()].sort((a,b)=>b.length-a.length).map(k=>escape(k)+(/\d$/.test(k)?'(?!\\d)':''));
    return text.split(new RegExp('('+words.join('|')+')','g')).filter(Boolean).map(s=>keys.get(s)||s);
  }
  function connected(node,refs){
    const bindings=node.promptBindings||(node.promptBindings=[]);
    const assigned=new Set(bindings.map(b=>b.mention));
    const current=named(refs);
    for(const ref of current){
      if(!bindings.some(b=>b.id===ref.id)){
        let mention=ref.mention;
        while(assigned.has(mention))mention+='（'+ref.token+'）';
        bindings.push({id:ref.id,mention,token:ref.token});assigned.add(mention);
      }
    }
    return bindings.map(b=>{
      const ref=current.find(r=>r.id===b.id);
      return ref?{...ref,mention:b.mention}:{...b,missing:true};
    });
  }
  function promptColors(text){
    return text.replace(/(将预演中的[^@\n（）]{1,16}色)（#[\da-f]{6}）(?=代理替换为)/gi,'$1');
  }
  return {named,parts,connected,promptColors};
})();
if(typeof module!=='undefined' && module.exports)module.exports=CanvasReferences;

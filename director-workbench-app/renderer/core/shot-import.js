/*
 * 导演工作台 · Director Workbench (DWB)
 * Copyright (c) 2026 二次元bug
 * Repository: https://github.com/Jackiepph/director-workbench
 * License: PolyForm-Noncommercial-1.0.0 (Non-Commercial Open Source)
 */
'use strict';
function parseShotText(text,scene){
  const lines=text.trim().split(/\r?\n/).map(s=>s.trim()).filter(Boolean);
  const header=/^(?:[-•]\s*)?(c\d+[a-z]?|镜头\s*\d+|S\d+-\d+)\s*[|｜:：\(（]/i;
  const structured=lines.some(s=>header.test(s));
  const rows=[];let row;
  for(const line of lines){
    const match=header.exec(line);
    if(match){
      const spec=line.slice(match[0].length).trim(),span=/(\d+(?:\.\d+)?)\s*(?:秒|s)?\s*[-~至–—]\s*(\d+(?:\.\d+)?)/i.exec(spec);
      row={scene,desc:spec,dur:span?Math.max(.1,Number(span[2])-Number(span[1])):3,
        size:spec.match(/大特写|特写|中近景|近景|中景|全景|远景/)?.[0]||'',note:match[1]};
      rows.push(row);
    }else if(/^[【\[].+[】\]]$/.test(line)){row=null;}
    else if(structured){if(row)row.desc+='\n'+line;}
    else rows.push({scene,desc:line,dur:3});
  }
  return rows;
}
async function writeImportedShots(P,rows,source){
  const key=P.boards['03'],board=BOARDS[key],before=board.groups,changed=P.shotTableEdited;
  const prev=before.flatMap(g=>g.order.map(id=>CARDS[id]?.shotlist).filter(Boolean));
  const created=[];
  board.groups=before.map(g=>({...g,order:g.order.slice()}));
  try{
    for(const raw of rows){
      const scene=Number(raw.scene)||1;
      let group=board.groups.find(g=>g.id==='sl_s'+String(scene).padStart(2,'0')||g.label.match(/^第\s*(\d+)\s*场/)?.[1]===String(scene));
      if(!group){group={id:'sl_s'+String(scene).padStart(2,'0'),label:'第 '+scene+' 场',order:[]};board.groups.push(group);}
      const used=new Set(group.order.map(id=>CARDS[id]?.shotlist?.no));
      let n=group.order.length+1,no=raw.no;
      while(!no||used.has(no))no='S'+String(scene).padStart(2,'0')+'-'+String(n++).padStart(3,'0');
      const sl={...raw,scene,no,assets:Array.isArray(raw.assets)?raw.assets:String(raw.assets||'').split(/\s+/).filter(Boolean)};
      const id='sl_'+crypto.randomUUID();
      addCard({id,board:key,stage:'03',ideaId:P.ideaId||P.id,title:sl.desc.slice(0,36)||no,type:'shotlist',sub:'分镜头脚本 · '+no,status:'draft',thumbKind:'script',versions:[V('v001',source,nowStr(),'导入分镜表')],shotlist:sl});
      created.push(id);group.order.push(id);
    }
    P.shotTableEdited=true;
    if(prev.length)await archiveShotRows(P,prev);
    await saveCardSnapshot(P);
  }catch(e){board.groups=before;P.shotTableEdited=changed;for(const id of created)delete CARDS[id];throw e;}
}
async function archiveShotRows(P,rows){
  const all=JSON.parse(localStorage.getItem('dw_sl_hist_v1')||'{}'),history=all[P.id]||[];
  const v='v'+String(1+history.reduce((n,r)=>Math.max(n,Number(r.v.slice(1))||0),0)).padStart(3,'0');
  const result=await dwDesktop.scriptSave({project:cardStoreProject(P),historyOnly:true,dir:'03_shotlist',file:'分镜头脚本.json',text:JSON.stringify({rows}),version:v});
  if(!result?.ok)throw Error(result?.error||'分镜历史保存失败');
  all[P.id]=[...history,{v,at:nowStr(),rows}];localStorage.setItem('dw_sl_hist_v1',JSON.stringify(all));
}

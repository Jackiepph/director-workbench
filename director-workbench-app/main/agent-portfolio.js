/*
 * 导演工作台 · Director Workbench (DWB)
 * Copyright (c) 2026 二次元bug
 * Repository: https://github.com/Jackiepph/director-workbench
 * License: PolyForm-Noncommercial-1.0.0 (Non-Commercial Open Source)
 */
'use strict';
const {readSnapshot}=require('./project-store');

// Send the same catalog as project management. Read only the selected library's own snapshots.
module.exports=async function portfolio(items,question){
  const projects=[];
  for(const item of items){
    const row={name:item.name,status:item.status,assetCount:item.assetCount,stages:{},details:[]};
    projects.push(row);
    if(!item.hasCards){row.saved=false;continue;}
    try{
      const data=await readSnapshot(item.path);
      if(!Array.isArray(data.cards))throw Error('卡片存档格式错误');
      const ids=new Set();
      for(const entry of data.cards){
        const c=entry?.card,id=entry?.id;
        if(!id||!c||ids.has(id)||entry.stage==='idea-intent')continue;
        ids.add(id);
        const stage=/^0[0-8]$/.test(entry.stage)?entry.stage:'未归类';
        const stats=row.stages[stage] ||= {total:0,approved:0,pending:0,stale:0};
        stats.total++;if(c.status==='approved')stats.approved++;
        if(c.status==='director_review')stats.pending++;
        if(c.stale?.length)stats.stale++;
        const title=String(c.title||id);
        if((question.includes(item.name)||question.includes(title)) && row.details.length<30)
          row.details.push({stage,title:title.slice(0,100),status:c.status});
      }
      row.saved=true;
    }catch{row.error='卡片存档无法读取';}
  }
  return projects;
};

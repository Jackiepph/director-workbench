/*
 * 导演工作台 · Director Workbench (DWB)
 * Copyright (c) 2026 二次元bug
 * Repository: https://github.com/Jackiepph/director-workbench
 * License: PolyForm-Noncommercial-1.0.0 (Non-Commercial Open Source)
 */
'use strict';

const sleep=ms=>new Promise(resolve=>setTimeout(resolve,ms));
function intersects(a,b,gap=0){
  return a.x<b.x+b.w+gap && b.x<a.x+a.w+gap && a.y<b.y+b.h+gap && b.y<a.y+a.h+gap;
}
function layoutPlan(nodes,ids,outputId,keepInputs){
  const byId=new Map(nodes.map(n=>[n.id,n]));
  const refs=ids.map(id=>byId.get(id)),out=byId.get(outputId);
  if(!refs.length || refs.some(n=>!n) || (outputId && !out))return [];
  const others=nodes.filter(n=>!ids.includes(n.id)&&n.id!==outputId);
  const separated=refs.every((a,i)=>refs.slice(i+1).every(b=>!intersects(a,b,12)));
  const gap=100;
  const left=Math.min(...refs.map(n=>n.x)),top=Math.min(...refs.map(n=>n.y));
  const cols=Math.ceil(Math.sqrt(refs.length));
  const cellW=Math.max(...refs.map(n=>n.w))+gap,cellH=Math.max(...refs.map(n=>n.h))+gap;
  const keep=keepInputs && separated && refs.every(n=>others.every(o=>!intersects(n,o,10)));
  const grid=keep?refs.map(n=>({...n})):refs.map((n,i)=>({...n,
    x:left+(i%cols)*cellW,y:top+Math.floor(i/cols)*cellH}));
  if(!keep){
    while(grid.some(n=>others.some(o=>intersects(n,o,35))))for(const n of grid)n.x+=cellW;
  }
  if(!out)return grid;
  const right=Math.max(...grid.map(n=>n.x+n.w)),bottom=Math.max(...grid.map(n=>n.y+n.h));
  const target={...out,x:right+gap*1.8,y:(Math.min(...grid.map(n=>n.y))+bottom-out.h)/2};
  while(others.some(n=>intersects(target,n,35)))target.x+=out.w+gap;
  return [...grid,target];
}

async function arrangeBranch(read,mouse,click,ids,outputId,jimeng){
  const first=await read('geometry');
  if(!first?.nodes?.length)return false;
  const plan=layoutPlan(first.nodes,ids,outputId,jimeng);
  if(!plan.length)return false;
  const done=(a,b)=>a && Math.abs(a.x-b.x)<12 && Math.abs(a.y-b.y)<12;
  const fit=async()=>{const p=await read('fit');if(p){await click(p);await sleep(400);}};
  async function frameBranch(){
    const view=await read('geometry');
    const member=view.nodes.filter(n=>n.id===outputId||ids.includes(n.id)).concat(plan);
    const bounds={left:Math.min(...member.map(n=>n.x)),right:Math.max(...member.map(n=>n.x+n.w)),
      top:Math.min(...member.map(n=>n.y)),bottom:Math.max(...member.map(n=>n.y+n.h))};
    const width=view.right-view.left,height=view.bottom-view.top;
    const start=await read('background');
    if(!start)return;
    if((bounds.right-bounds.left)*view.scale>width*.83 || (bounds.bottom-bounds.top)*view.scale>height*.77){
      await mouse('mouseWheel',start,{deltaX:0,deltaY:160});await sleep(250);return;
    }
    const dx=(view.left+view.right)/2-(view.originX+(bounds.left+bounds.right)/2*view.scale);
    const dy=(view.top+view.bottom)/2-(view.originY+(bounds.top+bounds.bottom)/2*view.scale);
    if(Math.abs(dx)<40 && Math.abs(dy)<40)return;
    const end={x:Math.min(view.right-50,Math.max(view.left+50,start.x+dx)),y:Math.min(view.bottom-50,Math.max(view.top+50,start.y+dy))};
    await mouse('mouseMoved',start);await mouse('mousePressed',start,{button:'middle',buttons:4,clickCount:1});
    try{for(let i=1;i<=8;i++){
      await mouse('mouseMoved',{x:start.x+(end.x-start.x)*i/8,y:start.y+(end.y-start.y)*i/8},{button:'middle',buttons:4});await sleep(16);
    }}finally{await mouse('mouseReleased',end,{button:'middle',clickCount:1});}
    await sleep(120);
  }
  await fit();
  // Re-measure the viewport after each gesture. Sites may pan while dragging.
  for(let pass=0;pass<9;pass++){
    await frameBranch();
    let changed=false;
    const blocked=[];
    for(const desired of [...plan].reverse()){
      const view=await read('geometry'),node=view.nodes.find(n=>n.id===desired.id);
      let goal=desired;
      // A reference may be exactly on top of the output. Park only that reference
      // for one pass, then return it to its planned cell once the output is free.
      if(node && done(node,goal) && blocked.some(b=>intersects(b,node))){
        const offset=node.h+95;
        goal=[-offset,offset].map(dy=>({...desired,y:node.y+dy})).find(g=>view.nodes.every(n=>n.id===g.id||!intersects(n,g,10)))||desired;
      }
      if(!node||done(node,goal))continue;
      const start=await read('dragPoint',{id:goal.id});
      if(!start){blocked.push(node);continue;}
      const dx=(goal.x-node.x)*view.scale,dy=(goal.y-node.y)*view.scale;
      const ratio=Math.min(1,...[[dx,view.right-38-start.x,start.x-view.left-38],[dy,view.bottom-40-start.y,start.y-view.top-42]].map(([d,pos,neg])=>d>0?pos/d:d<0?neg/-d:1));
      if(ratio<.025)continue;
      const end={x:start.x+dx*ratio,y:start.y+dy*ratio};
      await mouse('mouseMoved',start);
      await mouse('mousePressed',start,{button:'left',buttons:1,clickCount:1});
      try{
        for(let i=1;i<=10;i++){await mouse('mouseMoved',{x:start.x+(end.x-start.x)*i/10,y:start.y+(end.y-start.y)*i/10},{button:'left',buttons:1});await sleep(14);}
      }finally{await mouse('mouseReleased',end,{button:'left',clickCount:1});}
      await sleep(120);
      const moved=(await read('geometry')).nodes.find(n=>n.id===goal.id);
      if(moved && (Math.abs(moved.x-node.x)>1||Math.abs(moved.y-node.y)>1))changed=true;
    }
    const view=await read('geometry');
    const actual=ids.map(id=>view.nodes.find(n=>n.id===id)),output=view.nodes.find(n=>n.id===outputId);
    if(actual.every(n=>n) && (!outputId || output && output.x>=Math.max(...actual.map(n=>n.x+n.w))+60) &&
      actual.every((n,i)=>actual.slice(i+1).every(o=>!intersects(n,o,10))) &&
      actual.concat(output||[]).every(n=>view.nodes.every(o=>ids.includes(o.id)||o.id===outputId||!intersects(n,o))) &&
      actual.every(n=>done(n,plan.find(g=>g.id===n.id))))return true;
    if(!changed && pass>1)break;
    if(!jimeng)await fit();
    const zoom=await read('zoomOut');if(zoom){await click(zoom);await sleep(220);}
  }
  return false;
}
module.exports={layoutPlan,arrangeBranch};

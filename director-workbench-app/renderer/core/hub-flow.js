/*
 * 导演工作台 · Director Workbench (DWB)
 * Copyright (c) 2026 二次元bug
 * Repository: https://github.com/Jackiepph/director-workbench
 * License: PolyForm-Noncommercial-1.0.0 (Non-Commercial Open Source)
 */
'use strict';
// Visual layer only. Positions, forces, drag damping and the camera belong to initNeuro.
window.DWNeuroUI=(()=>{
  const tr=t=>window.DW_I18N?.t(t)||t;
  const title=n=>n.stage+' '+tr(n.label.slice(3));
  function summary(hover,focus,zoom){
    const z=Math.round(zoom*100)+'%';
    if(hover?.kind==='kid'){
      const status={pend:'待验收',stale:'待重审',more:'更多卡片',ok:hover.approved?'已通过':'卡片'};
      return z+'  ·  '+hover.stage+'  '+hover.label+'  ·  '+tr(status[hover.status])
    }
    if(!focus)return tr('缩放')+' '+z;
    const base=z+'  ·  '+title(focus)+'  ·  ';
    return base+(focus.stage==='09'?tr('任务')+' '+focus.total+'  ·  '+tr('已采用')+' '+focus.stats.ok:
      tr('卡片')+' '+focus.total+'  ·  '+tr('已通过')+' '+focus.stats.ok+'  ·  '+tr('待验收')+' '+focus.stats.pend+'  ·  '+tr('待重审')+' '+focus.stats.stale)
  }
  // CSS animates only light along the real connections. The idle graph is never redrawn on a timer.
  const streamCSS=[
    '.track{position:absolute;left:0;top:0;height:14px;overflow:hidden;transform-origin:0 50%;pointer-events:none;opacity:.78;--ink:var(--neuron-stream)}',
    '.track[data-hot]{opacity:.96;--ink:var(--neuron-on)}',
    '.track[data-branch]{--ink:var(--neuron-music)}',
    '.track[data-status=pend]{--ink:var(--neuron-red)}.track[data-status=stale]{--ink:var(--neuron-gold)}',
    '.runner{display:block;width:100%;height:100%;will-change:transform;animation:send 2.3s linear infinite}',
    '.runner:before,.runner:after{position:absolute;content:"";top:50%;border-radius:50%;right:0}',
    '.runner:before{height:1.7px;transform:translateY(-50%);width:min(64%,42px);border-radius:100% 2px 2px 100%;background:linear-gradient(90deg,transparent,var(--ink) 82%,var(--neuron-spark));box-shadow:4px 0 6px -1px var(--ink)}',
    '.runner:after{height:3.4px;width:3.4px;background:var(--neuron-spark);transform:translateY(-50%);box-shadow:0 0 3px 1px var(--ink),0 0 7px var(--ink)}',
    '.track[data-minor] .runner:before{width:min(75%,24px);height:1.3px}.track[data-minor] .runner:after{width:2.4px;height:2.4px}',
    '@keyframes send{0%{transform:translateX(-100%);opacity:0}9%{opacity:.88}54%{opacity:1}72%,100%{transform:translateX(5%);opacity:0}}',
    '.focus{position:absolute;pointer-events:none;top:0;left:0;border-radius:50%;color:var(--neuron-on)}',
    '.focus:before,.focus:after{position:absolute;content:"";inset:0;border-radius:50%;opacity:0}',
    '.focus:before{box-shadow:0 0 11px currentColor,inset 0 0 9px currentColor;animation:light 3s ease-in-out infinite}',
    '.focus:after{border:1px solid currentColor;animation:wave 3s cubic-bezier(.2,.5,.38,1) infinite}',
    '@keyframes wave{0%{opacity:0;transform:scale(.94)}11%{opacity:.54}80%,100%{opacity:0;transform:scale(1.72)}}',
    '@keyframes light{0%,100%{opacity:.17}24%{opacity:.56}84%{opacity:.1}}'
  ].join('\n');
  function connect(host,tracks){
    const halo=document.createElement('b');halo.className='focus';halo.hidden=true;
    tracks.append(halo);
    const hint=document.createElement('div');
    hint.className='neuro-caption';hint.setAttribute('data-no-i18n','');hint.setAttribute('aria-hidden','true');
    host.append(hint);
    const coord=(x,y)=>'translate3d('+x.toFixed(2)+'px,'+y.toFixed(2)+'px,0)';
    function reflect(n,hover,caption,cam,w,h,flow){
      halo.hidden=!n||!flow;
      if(!halo.hidden){
        const r=n.r*cam.k;
        halo.style.width=halo.style.height=2*r+'px';
        halo.style.transform=coord(cam.x+n.x*cam.k-r,cam.y+n.y*cam.k-r);
        if(halo.dataset.key!==n.id){
          halo.dataset.key=n.id;
          for(const a of halo.getAnimations({subtree:true}))a.currentTime=0
        }
      }
      hint.classList.toggle('show',!!caption);
      if(!caption)return;
      if(hint.textContent!==caption)hint.textContent=caption;
      const x=cam.x+hover.x*cam.k,y=cam.y+hover.y*cam.k,r=hover.r*cam.k;
      const up=y-r>35;
      hint.style.left=Math.min(w-92,Math.max(92,x))+'px';
      hint.style.top=(up?y-r-9:y+r+9)+'px';
      hint.dataset.dir=up?'up':'down';
    }
    function trace(beams,i,edge,cam,selected,hover,drag){
      const user=drag||hover;
      let {a,b}=edge;
      const hot=!!(selected||user===a||user===b);
      if(user===b||(user!==a&&b.stage===selected&&b.kind==='stage'))[a,b]=[b,a];
      const dx=b.x-a.x,dy=b.y-a.y,d=Math.hypot(dx,dy),span=(d-a.r-b.r)*cam.k;
      if(span<5)return i;
      const x=cam.x+(a.x+dx*a.r/d)*cam.k,y=cam.y+(a.y+dy*a.r/d)*cam.k;
      let el=beams[i];
      if(!el){
        el=document.createElement('div');el.className='track';
        const light=document.createElement('i');light.className='runner';el.append(light);
        beams.push(el);tracks.append(el);
      }
      const id=a.id+'|'+b.id+(hot?'*':'');
      if(el.dataset.edge!==id){
        el.dataset.edge=id;
        el.toggleAttribute('data-hot',hot);
        el.toggleAttribute('data-branch',!!edge.branch);
        el.toggleAttribute('data-minor',!edge.chain);
        const speed=hot?(edge.chain?1.86:1.58):2.62;
        el.firstChild.style.animationDuration=speed+'s';
        el.firstChild.style.animationDelay=(-(hot?i*.19+.4:i*.7+.82)%speed)+'s'
      }
      if(el.dataset.status!==edge.b.status)el.dataset.status=edge.b.status;
      el.style.width=span.toFixed(2)+'px';
      el.style.transform=coord(x,y-7)+' rotate('+Math.atan2(dy,dx)+'rad)';
      return i+1
    }
    return {reflect,trace}
  }
  const dark={
    blue:'#65aeff',azure:'#65d9f1',cool:'#819afa',violet:'#b298ff',empty:'#7892b6',base:'#071424',text:'#e9f5ff',
    child:'#8fbae5',good:'#5de0cc',hot:'#4affe1',red:'#ff697f',gold:'#ffb14e',spark:'#f3ffff',
    plate:'rgba(10,20,33,.93)',minor:'#89a3c3'
  };
  const light={
    blue:'#2871c6',azure:'#007f9c',cool:'#595bc6',violet:'#7740cd',empty:'#778ba5',base:'#e9f4ff',text:'#102a42',
    child:'#577ea6',good:'#008979',hot:'#007e78',red:'#ce304d',gold:'#b86110',spark:'#ffffff',
    plate:'rgba(255,255,255,.96)',minor:'#526985'
  };
  const tau=Math.PI*2,paintColor=(hex,n)=>hex+Math.round(255*Math.max(0,Math.min(1,n))).toString(16).padStart(2,'0');
  function circle(ctx,x,y,r,c,stroke=0){
    ctx.beginPath();ctx.arc(x,y,r,0,tau);
    if(stroke){ctx.strokeStyle=c;ctx.lineWidth=stroke;ctx.stroke()}
    else{ctx.fillStyle=c;ctx.fill()}
  }
  function glow(ctx,x,y,r,c,alpha){
    const g=ctx.createRadialGradient(x,y,0,x,y,r);
    g.addColorStop(0,paintColor(c,alpha));g.addColorStop(.42,paintColor(c,alpha*.41));g.addColorStop(1,c+'00');
    ctx.fillStyle=g;ctx.fillRect(x-r,y-r,2*r,2*r)
  }
  function tone(p,n,hot){
    if(n.status==='pend')return p.red;
    if(n.status==='stale')return p.gold;
    if(hot)return p.hot;
    if(n.kind==='kid')return n.approved?p.good:n.status==='more'?p.empty:p.child;
    if(n.stage==='09')return p.violet;
    if(!n.total)return p.empty;
    return [p.azure,p.blue,p.blue,p.cool,p.blue,p.azure,p.blue,p.cool,p.azure][+n.stage]||p.blue;
  }
  function paint(ctx,state){
    const {nodes,edges,kk:k,cam,W,H,dragNode,hover,selected,muted,optics,fittedZoom,flow}=state;
    const p=document.body.classList.contains('light')?light:dark;
    const white=p===light,focus=dragNode||hover,ratio=k/fittedZoom;
    const sel=nodes.find(n=>n.kind==='stage'&&n.stage===selected);
    const spots=new Map();
    for(const n of nodes){
      const hot=n===focus||n===sel, sub=focus?.stage===n.stage||selected===n.stage;
      spots.set(n,{n,x:n.x*k,y:n.y*k,r:n.r*k,c:tone(p,n,hot),hot,sub,dull:muted(n)})
    }
    ctx.save();ctx.scale(1/k,1/k);ctx.lineCap='round';
    // Luminous, tapered connections. Their centres remain straight for exact alignment with the travelling highlights.
    for(const edge of edges){
      const a=spots.get(edge.a),b=spots.get(edge.b),main=edge.chain;
      const dx=b.x-a.x,dy=b.y-a.y,d=Math.hypot(dx,dy)||1;
      if(d<=a.r+b.r)continue;
      const ux=dx/d,uy=dy/d;
      const hot=a.hot||b.hot||focus?.kind==='kid'&&focus.stage===a.n.stage&&!main;
      const c=hot?p.hot:edge.branch?p.violet:main?p.blue:p.child;
      const target=(b.n.status==='pend'||b.n.status==='stale'||b.n.approved)?b.c:c;
      const x1=a.x+ux*a.r*.95,y1=a.y+uy*a.r*.95,x2=b.x-ux*b.r*.95,y2=b.y-uy*b.r*.95;
      ctx.globalAlpha=a.dull&&b.dull?.16:sel&&!hot?.58:1;
      const length=d-a.r-b.r;
      if(main||hot){
        ctx.beginPath();ctx.moveTo(x1,y1);ctx.lineTo(x2,y2);
        ctx.strokeStyle=paintColor(c,hot?.12:.057);ctx.lineWidth=hot?5:3.4;ctx.stroke();
      }
      const g=ctx.createLinearGradient(x1,y1,x2,y2);
      g.addColorStop(0,paintColor(hot?p.hot:a.c,hot?.98:main?.92:.73));
      g.addColorStop(.54,paintColor(c,hot?.84:main?.62:.37));
      g.addColorStop(1,paintColor(main?hot?p.hot:b.c:target,hot?.94:main?.83:.64));
      ctx.beginPath();ctx.moveTo(x1,y1);ctx.lineTo(x2,y2);
      ctx.strokeStyle=g;ctx.lineWidth=hot?1.52:main?1.19:.95;ctx.stroke();
      if(length>13){
        for(const [x,y,q,reverse] of [[x1,y1,a,1],[x2,y2,b,-1]]){
          if(q.n.kind!=='stage')continue;
          const neck=Math.min(3.1,q.r*.22),tip=Math.min(length*.37,neck*4.2);
          ctx.beginPath();ctx.moveTo(x+uy*neck,y-ux*neck);
          ctx.quadraticCurveTo(x+ux*reverse*1.8,y+uy*reverse*1.8,x+ux*reverse*tip,y+uy*reverse*tip);
          ctx.quadraticCurveTo(x+ux*reverse*1.8,y+uy*reverse*1.8,x-uy*neck,y+ux*neck);
          ctx.fillStyle=paintColor(hot?c:q.c,hot?.71:.37);ctx.fill()
        }
      }
    }
    // Satellite nodes retain the existing red / amber review states and exact hit radii.
    for(const q of spots.values()){
      if(q.n.kind==='stage')continue;
      const {x,y,r,c,hot,dull,n}=q;
      const alert=n.status==='pend'||n.status==='stale';
      const radius=Math.max(1.65,r)*(hot?1.18:1);
      ctx.globalAlpha=dull?.22:sel&&!q.sub&&!alert?.65:1;
      if(alert||hot||q.sub)glow(ctx,x,y,radius*3.55,c,hot?.75:alert?.54:.32);
      circle(ctx,x,y,radius,c);
      if(!alert&&!hot&&!n.approved)circle(ctx,x,y,radius*.77,white?'#f9fcffac':'#12283cab');
      circle(ctx,x,y,radius*.82,paintColor(p.spark,white?.5:.29),.7);
      circle(ctx,x-radius*.13,y-radius*.13,Math.max(.7,radius*.34),paintColor(p.spark,alert?.86:.7));
    }
    // The middle of each soma lights up while the glass membrane remains visible.
    for(const q of spots.values()){
      const {x,y,r,c,hot,dull,n}=q;
      if(n.kind!=='stage')continue;
      const empty=!n.total&&n.stage!=='09',lit=hot||q.sub;
      ctx.globalAlpha=dull?.24:sel&&!lit?.74:1;
      glow(ctx,x,y,r*(hot?2.36:1.97)+5,c,hot?.58:empty?.13:.31);
      circle(ctx,x,y,r,p.base);
      const field=ctx.createRadialGradient(x-r*.12,y-r*.16,0,x,y,r);
      field.addColorStop(0,paintColor(c,hot?.98:empty?.52:.93));
      field.addColorStop(.27,paintColor(c,hot?.78:empty?.25:.59));
      field.addColorStop(.67,paintColor(c,hot?.37:empty?.09:.21));
      field.addColorStop(.89,paintColor(c,hot?.26:empty?.09:.14));
      field.addColorStop(1,paintColor(c,hot?.6:empty?.25:.39));circle(ctx,x,y,r,field);
      if(r>=8&&!empty){
        for(const e of edges){
          const next=n===e.a?e.b:n===e.b?e.a:null;
          if(!next)continue;
          const direction=Math.atan2(next.y-n.y,next.x-n.x),u=Math.cos(direction),v=Math.sin(direction);
          ctx.beginPath();ctx.moveTo(x+r*u,y+r*v);ctx.quadraticCurveTo(x+r*(u*.49+v*.18),y+r*(v*.49-u*.18),x-r*.1,y-r*.1);
          ctx.lineWidth=Math.min(1.55,r*.038);ctx.strokeStyle=paintColor(c,hot?.55:.44);ctx.stroke();
          circle(ctx,x+r*u*.965,y+r*v*.965,Math.min(r*.076,1.52),paintColor(hot?p.spark:c,.93))
        }
      }
      const border=ctx.createLinearGradient(x-r,y-r,x+r,y+r);
      border.addColorStop(0,paintColor(hot?p.spark:c,hot?1:.86));
      border.addColorStop(.62,paintColor(c,hot?.79:empty?.41:.55));
      border.addColorStop(1,paintColor(c,.92));
      circle(ctx,x,y,r,border,hot?1.52:1.02);
      if(r>=13){
        ctx.beginPath();ctx.arc(x,y,r-2.1,3.58,5.12);
        ctx.lineWidth=1;ctx.strokeStyle=paintColor(p.spark,hot?.55:.32);ctx.stroke()
      }
      const core=Math.max(1.4,r*(hot?.24:empty?.29:.186));
      const cx=x-.057*r,cy=y-.074*r;
      glow(ctx,cx,cy,core*2.4,p.spark,hot?.54:.31);
      circle(ctx,cx,cy,core,paintColor(white?c:p.spark,hot?.94:empty?.62:.78));
      if(!white||!empty)circle(ctx,cx,cy,core*.56,p.spark);
      if(n===sel&&ratio>=1.11&&r>8){
        circle(ctx,x,y,Math.min(r*.79,11.5),p.hot);
        ctx.font='bold '+Math.min(r*.86,12)+'px Consolas,monospace';ctx.fillStyle=white?p.spark:'#052a36';
        ctx.textBaseline='middle';ctx.textAlign='center';ctx.fillText(n.stage,x,y+.4)
      }
    }
    ctx.globalAlpha=1;
    if(ratio>=1.11)labels(ctx,spots,p,state,focus,ratio);
    const caption=focus&&ratio<(focus.kind==='stage'?1.11:1.55)?(focus.kind==='stage'?title(focus):focus.label):'';
    optics.reflect(hover||sel,focus,caption,cam,W,H,flow);
    ctx.restore()
  }
  function labels(ctx,spots,p,state,focus,ratio){
    const {cam,W,H,selected}=state;
    ctx.save();ctx.translate(-cam.x,-cam.y);
    ctx.textAlign='center';ctx.textBaseline='middle';
    const visible=[],blocks=[],font=getComputedStyle(document.body).fontFamily;
    for(const q of spots.values()){
      const {x,y,r,n}=q;
      const u=x+cam.x,v=y+cam.y;
      if(u<-r||v<-r||u>W+r||v>H+r)continue;
      blocks.push({u,v,w:r+2,h:r+2});
      if(n.kind==='stage'||ratio>=1.55){
        const rank=(n===focus?16:0)+(n.kind==='stage'?8:0)+(n.stage===selected?4:0)+(q.dull?0:2)+(n.status==='pend'||n.status==='stale'?1:0);
        visible.push({q,u,v,rank})
      }
    }
    const characters=(s,width)=>{
      if(ctx.measureText(s).width<=width)return s;
      let t='';
      for(const c of s){if(ctx.measureText(t+c+'…').width>width)break;t+=c}
      return t+'…'
    };
    for(const {q,u,v} of visible.sort((a,b)=>b.rank-a.rank)){
      const {n,r,c,hot,dull}=q,stage=n.kind==='stage',important=stage||hot;
      ctx.font=(important?'600 12px ':'11px ')+font;
      const label=characters(stage?title(n):n.label,hot?190:stage?149:106);
      const w=Math.ceil(ctx.measureText(label).width*.5)+5,h=important?10:9;
      const side=u>W*.5?1:-1;
      const dx=r+w+4,dy=r+h+4;
      const vert=[[0,dy],[0,-dy]],hori=[[side*dx,0],[-side*dx,0]];
      const options=stage?[...vert,...hori]:[...hori,...vert];
      let best=Infinity,bx,by;
      for(const [a,b] of options){
        const x=Math.round(u+a),y=Math.round(v+b);
        if(x-w<2||x+w>W-2||y-h<2||y+h>H-2)continue;
        let overlap=0;
        for(const block of blocks){
          const ww=w+block.w-Math.abs(x-block.u),hh=h+block.h-Math.abs(y-block.v);
          if(ww>0&&hh>0)overlap+=ww*hh;
        }
        if(overlap<best){best=overlap;bx=x;by=y}
        if(!best)break
      }
      if(bx===undefined||!important&&best>0||!hot&&best>210)continue;
      blocks.push({u:bx,v:by,w:w+1,h:h+1});
      ctx.globalAlpha=dull?.42:1;
      if(important){
        ctx.fillStyle=p.plate;ctx.beginPath();ctx.roundRect(bx-w,by-h,2*w,2*h,5);ctx.fill();
        if(hot){ctx.strokeStyle=paintColor(c,.7);ctx.lineWidth=1;ctx.stroke()}
      }else{
        ctx.lineJoin='round';ctx.strokeStyle=p.plate;ctx.lineWidth=3.5;ctx.strokeText(label,bx,by+.5)
      }
      ctx.fillStyle=hot?c:stage?p.text:n.status==='ok'?p.minor:c;ctx.fillText(label,bx,by+.5)
    }
    ctx.restore()
  }
  return {streamCSS,connect,paint,summary};
})();

/*
 * 导演工作台 · Director Workbench (DWB)
 * Copyright (c) 2026 二次元bug
 * Repository: https://github.com/Jackiepph/director-workbench
 * License: PolyForm-Noncommercial-1.0.0 (Non-Commercial Open Source)
 */
'use strict';

window.workspaceAgents=(()=>{
  const key='dw_agent_routes_v1',roles={producer:'AI 制片',stage:'环节助手',review:'预审助手',executive:'总制片'};
  let libraryRoot='';
  initialProjectCatalog?.then(result=>{libraryRoot=result?.root||'';});
  function portfolioThread(){return 'executive:'+libraryRoot.toLowerCase();}
  function config(){try{return JSON.parse(localStorage.getItem(key))||{};}catch{return {};}}
  function role(id){return id==='review'?'review':S.agentScope==='executive'?'executive':S.agentScope==='global'?'producer':'stage';}
  function resolve(id){
    if(!['chat','review'].includes(id))return null;
    const cfg=config(),r=role(id);
    return (r!=='executive' && cfg[r+':'+S.stage])||cfg[r]||null;
  }
  function scoreRoute(){
    const cfg=config();
    return cfg['stage:09']||cfg.stage||null;
  }
  function select(key,value,label,fallback){
    const encode=(p,m)=>esc(JSON.stringify([p,m]));
    const list=featureModels.options('lang'),available=list.some(p=>p.id===value?.provider&&p.models.includes(value.model));
    return '<select aria-label="'+esc(label)+'" data-agent-route="'+esc(key)+'"><option value="">'+esc(fallback)+'</option>'
      +(value&&!available?'<option selected disabled>'+esc(value.model)+'（已移除）</option>':'')
      +list.map(p=>'<optgroup label="'+esc(p.name||p.id)+'">'+p.models.map(m=>'<option value="'+encode(p.id,m)+'" '+(value?.provider===p.id&&value.model===m?'selected':'')+'>'+esc((p.name||p.id)+' / '+m)+'</option>').join('')+'</optgroup>').join('')+'</select>';
  }
  function inherited(r){return featureModels.get(r==='review'?'review':'chat')?.model||window.__DW_AGENT_CFG?.model||'待配置';}
  function settings(routes){
    const cfg=config();
    if(!routes)return '<div class="agent-settings">'+Object.entries(roles).map(([id,name],i)=>'<label><b>'+name+'</b><small>'+['项目进度、跨环节协调与软件操作','当前环节及卡片内容','依据当前环节规则检查提交版本','整个项目库的进度、待办与工作台操作'][i]+'</small>'+select(id,cfg[id],name,'跟随功能模型 · '+inherited(id))+'</label>').join('')+'</div>';
    const scoped=Object.keys(roles).filter(id=>id!=='executive');
    return '<table class="t agent-routing"><thead><tr><th>环节</th>'+scoped.map(r=>'<th>'+roles[r]+'</th>').join('')+'</tr></thead><tbody>'+STAGES.map(s=>'<tr><th>'+esc(s.k+' '+s.n)+'</th>'+scoped.map(r=>{const key=r+':'+s.k;return '<td>'+select(key,cfg[key],s.n+' '+roles[r],'跟随实例 · '+(cfg[r]?.model||inherited(r)))+'</td>';}).join('')+'</tr>').join('')+'</tbody></table>';
  }
  function composer(){
    const r=role('chat'),cfg=config(),key=r==='executive'?r:r+':'+S.stage;
    const fallback=r==='executive'?'跟随功能模型 · '+inherited(r):'跟随实例 · '+(cfg[r]?.model||inherited(r));
    return '<div class="agent-tools"><button type="button" class="btn sm" data-agent-context title="查看随消息发送的上下文" aria-label="查看上下文">@</button>'+select(key,cfg[key],'对话模型',fallback)+'</div>';
  }
  function context(P,scope){
    if(!P)return '尚未打开项目';
    const cards=stageCards(P,S.stage)||[],card=S.view==='detail'&&cards.find(c=>c.id===S.focus);
    const location=card?'卡片详情 · '+card.title+'\n'+(card.fields||[]).slice(0,14).map(f=>f.join(' · ')).join('\n')+'\n'+[STATUS[card.status]?.t,card.versions?.at(-1)?.v,card.body,card.desc,card.asset?.desc,card.cap?.desc].filter(v=>typeof v==='string'&&v).join('\n').slice(0,2200):
      (S.view==='hub'?'项目主页':S.view==='later'?S.later:'环节看板')+' · '+(STAGES.find(s=>s.k===S.stage)?.n||'');
    const desk=window.DWScoreNine;
    if(scope!=='global')return '中央面板显示 '+location+(desk?'\n'+desk.agentContext():'');
    const menus=MENUS.flatMap(m=>(m.items||[]).map(i=>i?.t).filter(t=>typeof t==='string')).join('、');
    return '中央面板显示 '+location+'\n项目进度\n'+STAGES.map(s=>{if(s.k==='09'&&desk)return desk.progress(P);const list=stageCards(P,s.k);return s.k+' '+s.n+' · '+list.length+' 张 · 已通过 '+list.filter(c=>c.status==='approved').length;}).join('\n')
      +'\n'+(desk?.guide||'')+'\n软件操作指南\n文件菜单新建创意并选择项目库。上传或刷新可从当前项目目录入库。剧本支持版本、AI 排版与润色，分镜头脚本支持导入与拆镜，资产支持分类、主素材、备选和公共库。故事板、镜头卡和成片可以编排播放顺序。外部平台支持网站配置导入导出。窗口布局包含数据模式和 Agent 模式。API 配置包含服务商、功能模型、Agent 实例、环节路由、调用诊断和预审规则。API 用量可按功能与环节查看。\n菜单及操作 '+menus+'\nAPI 功能 '+featureModels.features.map(f=>f.name).join('、');
  }
  function catalogText(rows){
    const counts=new Map();
    for(const row of rows)counts.set(row.status,(counts.get(row.status)||0)+1);
    return '当前项目库共 '+rows.length+' 项，其中已孵化项目 '+(counts.get('已孵化')||0)+' 个'
      +[...counts].filter(([s])=>s!=='已孵化').map(([s,n])=>'，'+s+' '+n+' 个').join('')+'。'
      +(rows.length?'\n'+rows.map(r=>r.name+'（'+r.status+'）').join('、'):'');
  }
  function isCatalogQuestion(text){
    return /^(?:请问|请告诉我|帮我看看)?(?:目前|现在|当前|项目库里|库里|我们|我)?(?:总共|一共|总计)?(?:有几个项目|有多少(?:个)?项目|有哪些项目|项目有几个|项目有多少(?:个)?|项目总数|项目列表|列出(?:全部|所有)项目)[呢吗啊？?。！!\s]*$/.test(text.trim());
  }
  async function executiveContext(question=''){
    const rows=await dwDesktop.agentPortfolio(question);
    const scores=await window.DWScoreNine?.portfolio(rows).catch(()=>new Map());
    const guide=MENUS.map(m=>m.m+' → '+(m.items||[]).filter(i=>i?.t).map(i=>i.t+(i.kb?'（'+i.kb+'）':'')).join('、')).join('\n');
    return catalogText(rows)+'\n各项目已保存进度（环节：卡片数 / 已通过 / 待验收 / 待重审）\n'
      +rows.map(r=>{
        const stages=Object.entries(r.stages).map(([k,s])=>(STAGES.find(v=>v.k===k)?.n||k)+' '+[s.total,s.approved,s.pending,s.stale].join('/'));
        const detail=r.details.map(c=>c.title+'（'+(STATUS[c.status]?.t||c.status||'状态未记录')+'）');
        return r.name+(scores?.has(r.name)?' · '+scores.get(r.name):'')+' · 资产文件 '+r.assetCount+' · '+(r.error||(r.saved?(stages.join('，')||'存档中没有环节卡片'):'暂无卡片存档'))+(detail.length?'\n相关卡片（最多 30 张） '+detail.join('、'):'');
      }).join('\n')+'\n软件操作指南\n'+guide+'\n制作环节：'+STAGES.filter(s=>!s.optional).map(s=>s.k+' '+s.n).join(' → ')
      +'\n'+(window.DWScoreNine?.guide||'')+'\n导演中枢汇总环节、待验收和待重审。各环节耗时单击看详情，双击进入环节。'
      +'\n故事板的镜头制作依次绑定资产、确认生成方式、回传预演、打开智能生成。预演转 AI 渲染可发到内置画布或配置的外部画布。生成历史可发到目标卡片备选，再设为主素材。'
      +'\n公共资产库可在管理模式勾选素材并复制到当前项目或公共库。外部平台在网站设置中增删或导入导出网站，下载素材进入待分配。'
      +'\n首选项 → API 与模型 → 管理服务商与功能模型，可编辑地址、接口协议、模型与密钥，密钥栏显示有或空。Agent 实例可设默认模型，侧栏输入框下方可切换对话模型。'
      +'\n功能模型：'+featureModels.features.map(f=>f.name).join('、');
  }
  document.addEventListener('change',e=>{
    const sel=e.target.closest('[data-agent-route]');if(!sel)return;
    const cfg=config(),k=sel.dataset.agentRoute;
    if(sel.value){const [provider,model]=JSON.parse(sel.value);cfg[k]={provider,model};}else delete cfg[k];
    localStorage.setItem(key,JSON.stringify(cfg));toast('已保存模型选择','ok');
  });
  document.addEventListener('click',async e=>{
    if(!e.target.closest('[data-agent-context]'))return;
    const scope=S.agentScope;
    try{
      const info=scope==='executive'?await executiveContext():context(curProject(),scope);
      if(scope===S.agentScope)modal('会话上下文','<pre class="agent-context">'+esc(info)+'</pre>');
    }catch(error){toast(String(error.message||error),'w');}
  });
  return {resolve,scoreRoute,context,settings,composer,executiveContext,isCatalogQuestion,catalogText,portfolioThread};
})();

let dataDetailStage='';
document.addEventListener('click',event=>{
  const button=event.target.closest('[data-project-view]');
  if(!button)return;
  const view=button.dataset.projectView;
  dataDetailStage=button.dataset.stage||'';
  localStorage.setItem('dw_project_data_view',view);
  render();
  if(dataDetailStage)document.querySelector('.workflow-stage[open]')?.scrollIntoView({block:'nearest'});
});

let dataDetailFilter='all',dataDetailQuery='';
document.addEventListener('click',e=>{
  const f=e.target.closest?.('[data-data-filter]');
  if(f){dataDetailFilter=f.dataset.dataFilter||'all';render();return;}
  const jump=e.target.closest?.('[data-data-jump-stage]');
  if(jump){ACT.stage(jump.dataset.dataJumpStage);return;}
  const openC=e.target.closest?.('[data-data-open-card]');
  if(openC){
    const cid=openC.dataset.dataOpenCard, sk=openC.dataset.dataOpenStage;
    if(sk&&typeof ACT?.stage==='function') ACT.stage(sk);
    if(cid&&typeof openCardAny==='function') setTimeout(()=>{ try{ openCardAny(cid); }catch(_){} }, 20);
    return;
  }
},true);
document.addEventListener('input',e=>{
  const q=e.target.closest?.('#dw_data_search');
  if(!q)return;
  dataDetailQuery=q.value||'';
  const pos=q.selectionStart;
  render();
  const next=document.getElementById('dw_data_search');
  if(next){next.focus();try{next.setSelectionRange(pos,pos);}catch(_){}}
},true);

window.projectDataPage=function(){
  const P=curProject();if(!P)return '<div class="empty">请先打开项目</div>';
  const mode=localStorage.getItem('dw_project_data_view')==='detail'?'detail':'overview';
  // Keep the original review totals on 00–08. Optional score tasks have separate adoption counts.
  const score=window.DWScoreNine?.stats(P);
  const scoreButton=window.DWScoreLibrary?.workspace(P).key?'<button class="btn sm" data-act="stage" data-a="09" data-score-data>09 配乐'+
    (score?.total?' · 已采用 '+score.adopted+' / '+score.total:'')+'</button>':'';
  const stages=STAGES.filter(s=>!s.optional).map(stage=>{
    const cards=stageCards(P,stage.k);
    return {...stage,cards,stats:counts(cards)};
  });
  const toolbar='<div class="tb"><b>数据驾驶舱　'+esc(P.title||P.name||P.id)+'</b><span class="sp1"></span>'+scoreButton+'<span class="seg">'+[['overview','可视化概览'],['detail','数据明细']].map(([view,label])=>'<button data-project-view="'+view+'" aria-pressed="'+(mode===view)+'" class="'+(mode===view?'on':'')+'">'+label+'</button>').join('')+'</span></div>';
  if(mode==='overview'){
    const unique=Array.from(new Map(stages.flatMap(s=>s.cards.map(c=>[c.id,c]))).values());
    const total=unique.length,stats=counts(unique);
    const passPct=total?Math.round(stats.ok*100/total):0;
    const shotCards=stages.find(s=>s.k==='06')?.cards||[];
    const sbCards=stages.find(s=>s.k==='05')?.cards||[];
    const durSrc=shotCards.length?shotCards:sbCards;
    const totalSec=durSrc.reduce((acc,c)=>acc+(Number(c.dur)||0),0);
    const fmtDur=s=>{const m=Math.floor(s/60),sec=Math.round(s%60);return m>0?(m+'分'+String(sec).padStart(2,'0')+'秒'):(sec+'秒');};
    const visualCards=unique.filter(c=>['storyboard','shot','asset','ref','mood','video','film'].includes(c.type)||c.mediaUrl||c.thumb);
    const readyMedia=visualCards.filter(c=>c.mediaUrl||c.thumb||c.versions?.some(v=>v.media?.url)).length;
    const mediaPct=visualCards.length?Math.round(readyMedia*100/visualCards.length):100;

    const metrics=[
      ['项目卡片',total,'','覆盖 '+stages.filter(s=>s.cards.length).length+'/'+stages.length+' 环节'],
      ['已通过',stats.ok,'ok','通过率 '+passPct+'%'],
      ['待验收',stats.pend,'warn',stats.pend?'等待导演审阅':'当前已清空'],
      ['待重审',stats.stale,'bad',stats.stale?'上游变更触发':'无上游冲突'],
      ['预估片长',fmtDur(totalSec),'mono',shotCards.length?('镜头卡 '+shotCards.length+' 镜'):('故事板 '+sbCards.length+' 格')],
      ['素材就绪',mediaPct+'%','ok',readyMedia+' / '+(visualCards.length||0)+' 张有画面']
    ];
    const max=Math.max(1,...stages.map(s=>s.cards.length));
    const colors=[
      ['approved','已通过','#2ec4b0'],
      ['pending','待验收','#e59866'],
      ['review','预审中','#6ea8fe'],
      ['changes','需修改','#d67ab1'],
      ['draft','草稿','#6c7585']
    ];
    const statusTotals=[
      stats.ok,
      stats.pend,
      stats.rev,
      unique.filter(c=>c.status==='needs_changes').length,
      stats.draft
    ];
    const otherCnt=Math.max(0,total-statusTotals.reduce((a,b)=>a+b,0));
    if(otherCnt>0){colors.push(['other','其他','#aa9e88']);statusTotals.push(otherCnt);}

    // SVG Donut chart
    const R=54,C=2*Math.PI*R;
    let offset=0;
    const donutSegs=statusTotals.map((v,i)=>{
      if(!v||!total)return '';
      const len=C*(v/total);
      const seg='<circle cx="70" cy="70" r="'+R+'" fill="none" stroke="'+colors[i][2]+'" stroke-width="14" stroke-dasharray="'+len.toFixed(2)+' '+(C-len).toFixed(2)+'" stroke-dashoffset="'+(-offset).toFixed(2)+'"><title>'+colors[i][1]+'：'+v+' 张 ('+Math.round(v*100/total)+'%)</title></circle>';
      offset+=len;
      return seg;
    }).join('');
    const donutSvg='<svg class="data-donut-svg" viewBox="0 0 140 140" aria-label="审阅状态分布">'
      +'<circle cx="70" cy="70" r="'+R+'" fill="none" stroke="var(--bg)" stroke-width="14"/>'
      +'<g transform="rotate(-90 70 70)">'+donutSegs+'</g>'
      +'<text x="70" y="66" text-anchor="middle" class="data-donut-val">'+passPct+'%</text>'
      +'<text x="70" y="84" text-anchor="middle" class="data-donut-sub">总通过率</text></svg>';

    // Bottleneck detection
    const bottleneck=[...stages].sort((a,b)=>(b.stats.pend+b.stats.stale)-(a.stats.pend+a.stats.stale))[0];
    const bnScore=bottleneck?(bottleneck.stats.pend+bottleneck.stats.stale):0;
    const bnHtml=bnScore>0
      ?'<div class="data-bn"><div><span class="data-bn-tag">当前瓶颈</span><b>'+esc(bottleneck.k+' '+bottleneck.n)+'</b><small>待验收 '+bottleneck.stats.pend+' · 待重审 '+bottleneck.stats.stale+'</small></div><button type="button" class="btn sm pr" data-data-jump-stage="'+bottleneck.k+'">前往处理 →</button></div>'
      :'<div class="data-bn ok"><div><span class="data-bn-tag">管线健康</span><b>暂无阻塞环节</b><small>所有环节无积压待审与待重审卡片</small></div></div>';

    const donutBreakdown=colors.map(([key,label,hex],i)=>{
      const v=statusTotals[i]||0,pct=total?Math.round(v*100/total):0;
      return '<div class="data-bd-row"><i style="background:'+hex+'"></i><span>'+label+'</span><b>'+v+'</b><small>'+pct+'%</small></div>';
    }).join('');

    const rows=stages.map(s=>{
      const {ok,pend,rev,stale,draft}=s.stats,n=s.cards.length;
      const changes=s.cards.filter(c=>c.status==='needs_changes').length;
      const parts=[ok,pend,rev,changes,draft];
      if(otherCnt>0)parts.push(Math.max(0,n-ok-pend-rev-changes-draft));
      const segments=parts.map((v,i)=>v?'<i class="data-'+colors[i][0]+'" style="width:'+(100*v/max)+'%" title="'+colors[i][1]+' '+v+'"></i>':'').join('');
      const stPct=n?Math.round(ok*100/n):0;
      const label=s.n+'，'+n+' 张卡片，已通过 '+ok+'，待验收 '+pend+'，预审中 '+rev+'，待重审 '+stale;
      return '<button class="data-stage-row" data-project-view="detail" data-stage="'+s.k+'" aria-label="'+esc(label+'，查看明细')+'"><span>'+esc(s.k+' '+s.n)+'</span><span class="data-stage-bar">'+segments+'</span><b>'+n+'</b><small '+(stale?'class="needs-review"':'')+'>'+(stale?stale:(n?stPct+'%':'—'))+'</small></button>';
    }).join('');

    // 14-day activity bar chart from HISTORY
    const boards=new Set(Object.values(P.boards||{}));
    const projHist=HISTORY.filter(e=>!e.board||boards.has(e.board));
    const days=[];
    const today=new Date();today.setHours(0,0,0,0);
    for(let i=13;i>=0;i--){
      const d=new Date(today.getTime()-i*86400000);
      const key=d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0');
      days.push({key,label:(d.getMonth()+1)+'/'+d.getDate(),count:0});
    }
    const dayMap=new Map(days.map(d=>[d.key,d]));
    for(const ev of projHist){
      const raw=String(ev.t||ev.at||'');
      const m=raw.match(/(\d{4})[-/](\d{1,2})[-/](\d{1,2})/)||raw.match(/^(\d{1,2})[-/](\d{1,2})/);
      if(!m)continue;
      const k=m.length===4?(m[1]+'-'+m[2].padStart(2,'0')+'-'+m[3].padStart(2,'0')):(today.getFullYear()+'-'+m[1].padStart(2,'0')+'-'+m[2].padStart(2,'0'));
      const slot=dayMap.get(k);if(slot)slot.count++;
    }
    const maxAct=Math.max(1,...days.map(d=>d.count));
    const actCols=days.map((d,idx)=>{
      const pct=d.count?Math.max(12,Math.round(100*d.count/maxAct)):4;
      const showLbl=(idx%2===0||idx===13);
      return '<div class="data-act-col" title="'+d.label+'：'+d.count+' 次记录">'
        +'<div class="data-act-track"><i class="'+(d.count?'has':'')+'" style="height:'+pct+'%"></i></div>'
        +'<span>'+(showLbl?d.label:'')+'</span></div>';
    }).join('');
    const activityCard='<section class="data-card"><header><h3>近 14 天制作活跃度</h3><span class="data-sub">累计 '+projHist.length+' 条记录</span></header><div class="data-act-bars" role="img" aria-label="近14天制作活跃度">'+actCols+'</div></section>';

    // 04 Asset composition breakdown
    const b04=BOARDS[P.boards?.['04']];
    const assetGroups=(b04?.groups||[]).map(g=>({label:g.label||g.id,count:(g.order||[]).length})).filter(g=>g.count>0);
    const maxAsset=Math.max(1,...assetGroups.map(g=>g.count));
    const assetColors=['#2ec4b0','#6ea8fe','#e59866','#b190d2','#d67ab1','#72c48c','#aa9e88'];
    const assetCard='<section class="data-card"><header><h3>04 资产构成分布</h3><span class="data-sub">共 '+assetGroups.reduce((a,g)=>a+g.count,0)+' 项资产</span></header>'
      +(assetGroups.length?'<div class="data-asset-bars">'+assetGroups.map((g,i)=>'<div class="data-asset-row"><span title="'+esc(g.label)+'">'+esc(g.label)+'</span><div class="data-asset-track"><i style="width:'+Math.round(100*g.count/maxAsset)+'%;background:'+assetColors[i%assetColors.length]+'"></i></div><b>'+g.count+'</b></div>').join('')+'</div>':'<div class="data-empty-tip">暂无资产分类数据</div>')
      +'</section>';

    // Priority review queue & recent cards/activity (fills wide/fullscreen cleanly)
    const cardStageMap=new Map();
    stages.forEach(s=>s.cards.forEach(c=>cardStageMap.set(c.id,s)));
    const urgentCards=unique
      .filter(c=>(c.stale&&c.stale.length)||c.status==='director_review'||c.status==='needs_changes')
      .sort((a,b)=>((b.stale?.length?3:0)+(b.status==='director_review'?2:1))-((a.stale?.length?3:0)+(a.status==='director_review'?2:1)))
      .slice(0,8);
    const urgentCard='<section class="data-card"><header><h3>待优先处理队列</h3><span class="data-sub">共 '+unique.filter(c=>(c.stale&&c.stale.length)||c.status==='director_review'||c.status==='needs_changes').length+' 项 · 点击直达</span></header>'
      +(urgentCards.length
        ?'<div class="data-queue-list">'+urgentCards.map(c=>{
          const st=cardStageMap.get(c.id);
          const tag=(c.stale&&c.stale.length)?'<span class="data-q-tag bad">待重审</span>':(c.status==='director_review'?'<span class="data-q-tag warn">待验收</span>':'<span class="data-q-tag chg">需修改</span>');
          return '<button type="button" class="data-queue-row" data-data-open-card="'+esc(c.id)+'" data-data-open-stage="'+esc(st?.k||'')+'"><span class="data-q-st">'+esc(st?(st.k+' '+st.n):'—')+'</span><b class="data-q-t">'+esc(c.title||c.id)+'</b>'+tag+'</button>';
        }).join('')+'</div>'
        :'<div class="data-empty-tip">当前所有卡片均已审阅完毕</div>')
      +'</section>';

    const recentEvs=projHist.slice(-8).reverse();
    const fallbackRecent=unique.slice().sort((a,b)=>String(b.updated||b.at||'').localeCompare(String(a.updated||a.at||''))).slice(0,8);
    const recentCard='<section class="data-card"><header><h3>'+(recentEvs.length?'近期项目动态':'最近更新卡片')+'</h3><span class="data-sub">'+(recentEvs.length?('最新 '+recentEvs.length+' 条记录'):('按更新时间排序'))+'</span></header>'
      +(recentEvs.length
        ?'<div class="data-queue-list">'+recentEvs.map(ev=>'<div class="data-queue-row static"><span class="data-q-st">'+esc(ev.actor||'系统')+'</span><b class="data-q-t">'+esc(ev.text||ev.type||'更新')+'</b><small class="data-q-time">'+esc(ev.at||ev.t||'')+'</small></div>').join('')+'</div>'
        :(fallbackRecent.length
          ?'<div class="data-queue-list">'+fallbackRecent.map(c=>{
            const st=cardStageMap.get(c.id);
            const stTxt=STATUS?.[c.status]?.t||c.status||'草稿';
            return '<button type="button" class="data-queue-row" data-data-open-card="'+esc(c.id)+'" data-data-open-stage="'+esc(st?.k||'')+'"><span class="data-q-st">'+esc(st?(st.k+' '+st.n):'—')+'</span><b class="data-q-t">'+esc(c.title||c.id)+'</b><small class="data-q-time">'+esc(stTxt)+'</small></button>';
          }).join('')+'</div>'
          :'<div class="data-empty-tip">暂无近期动态</div>'))
      +'</section>';

    return toolbar+'<div class="scroll project-data">'
      +'<div class="data-metrics">'+metrics.map(([label,val,tone,sub])=>'<div class="'+(tone?'tone-'+tone:'')+'"><span>'+label+'</span><b>'+val+'</b><small>'+esc(sub)+'</small></div>').join('')+'</div>'
      +'<div class="data-dash-grid">'
        +'<section class="data-card data-donut-card"><header><h3>审阅状态全景</h3><span class="data-sub">共 '+total+' 张卡片</span></header><div class="data-donut-body">'+donutSvg+'<div class="data-bd-list">'+donutBreakdown+'</div></div>'+bnHtml+'</section>'
        +'<section class="data-stage-chart"><header><h3>00–08 各环节进度与分布</h3><div class="data-legend">'+colors.map(([key,label])=>'<span><i class="data-'+key+'"></i>'+label+'</span>').join('')+'</div></header><div class="data-stage-row data-chart-head"><span>制作环节</span><span>审阅状态分布（点击下钻明细）</span><span>卡片</span><span>待重审/通过率</span></div>'+rows+'</section>'
      +'</div>'
      +'<div class="data-dash-grid data-dash-bottom">'+activityCard+assetCard+'</div>'
      +'<div class="data-dash-grid data-dash-bottom">'+urgentCard+recentCard+'</div>'
      +'</div>';
  }

  const filterChips=[['all','全部'],['approved','已通过'],['director_review','待验收'],['stale','待重审'],['needs_changes','需修改'],['draft','草稿']];
  const qNorm=dataDetailQuery.trim().toLowerCase();
  const matchCard=c=>{
    if(dataDetailFilter==='stale'){if(!(c.stale&&c.stale.length))return false;}
    else if(dataDetailFilter!=='all'&&c.status!==dataDetailFilter)return false;
    if(qNorm){
      const hay=(String(c.title||'')+' '+String(c.id||'')+' '+String(c.sub||'')).toLowerCase();
      if(!hay.includes(qNorm))return false;
    }
    return true;
  };
  const filterBar='<div class="data-detail-bar"><span class="seg">'+filterChips.map(([k,l])=>'<button type="button" class="'+(dataDetailFilter===k?'on':'')+'" data-data-filter="'+k+'">'+l+'</button>').join('')+'</span><input id="dw_data_search" class="inp sm" type="search" placeholder="筛选卡片名称 / ID…" value="'+esc(dataDetailQuery)+'"></div>';

  const sections=stages.map(s=>{
    const {cards,stats:byStatus}=s;
    const shown=cards.filter(matchCard);
    const versions=s.k==='02'?(SCRIPT[P.id]?.versions||[]):[];
    return '<details class="workflow-stage" data-stage="'+s.k+'" '+(dataDetailStage===s.k?'open':'')+'><summary><b>'+esc(s.k+' '+s.n)+'</b><span>'+shown.length+' / '+cards.length+' 张卡片 · 待验收 '+byStatus.pend+' · 待重审 '+byStatus.stale+'</span></summary>'
      +(versions.length?'<p>剧本版本　'+versions.map(v=>esc(v.v)+' · '+String(v.text||'').length+' 字').join('　')+'</p>':'')
      +(shown.length?'<table class="t"><tr><th>名称</th><th>审阅状态</th><th>版本</th><th>来源文件</th><th>备选</th></tr>'+shown.map(c=>{const v=c.versions?.at(-1);const stObj=STATUS[c.status];return '<tr><td><button class="btn sm" data-act="openCard" data-a="'+esc(c.id+'|'+s.k)+'">'+esc(c.title||c.id)+'</button></td><td><span class="chp '+(stObj?.c||'')+'">'+esc(stObj?.t||c.status||'—')+'</span>'+(c.stale?.length?' <span class="chp warn">待重审</span>':'')+'</td><td>'+esc(v?.v||'—')+'</td><td>'+esc(v?.media?.name||v?.src||'—')+'</td><td>'+(c.alts?.length||0)+'</td></tr>';}).join('')+'</table>':'<p>当前筛选条件下暂无卡片</p>')+'</details>';
  });
  const d=P.delivery||{},boards=new Set(Object.values(P.boards)),history=HISTORY.filter(e=>boards.has(e.board));
  return toolbar+'<div class="scroll project-data"><p>'+esc(cardStoreProject(P).root||'')+(d.width?'　'+esc(d.width+' × '+d.height+' · '+d.fps+' fps'):'')+'</p>'+filterBar+sections.join('')+'<details class="workflow-stage"><summary>项目操作记录 · '+history.length+'</summary>'+histList(history.slice().reverse())+'</details></div>';
};

window.workspaceApiStatus=function(){
  const groups={ok:0,failed:0,ready:0,empty:0};
  for(const p of PROVIDERS)groups[featureModels.status(p)]++;
  const tip='连接正常 '+groups.ok+' · 连接失败 '+groups.failed+' · 待测试 '+groups.ready+' · 未配置 '+groups.empty;
  return '<button class="sp api-summary" data-act="go" data-a="later:provider:providers" title="'+tip+'">API <i class="dot"></i>'+groups.ok+(groups.failed?' <i class="dot w"></i>'+groups.failed:'')+'</button>';
};
window.updateWorkspaceApiStatus=function(){
  const old=document.querySelector('#statusbar .api-summary');if(!old)return;
  const html=workspaceApiStatus();if(old.dataset.signature!==html){old.outerHTML=html;document.querySelector('.api-summary').dataset.signature=html;}
};

function detailSurface(event) {
  const host=event.target.closest?.('.detail .bigth');
  if(!host || event.composedPath().some(el=>el.tagName==='NAV' || el.tagName==='BUTTON'))return;
  const media=(host.shadowRoot||host).querySelector('img,video,svg');
  if(media)return {host,media};
}
function lightboxSurface(event) {
  const host=event.target.closest?.('#lightbox .lbimg, #lightbox .lbstage');
  if(!host || event.target.closest('button, a, [data-act], audio, video') || host.querySelector('video,audio'))return;
  const media=host.querySelector('img');
  if(media)return {host,media,lightbox:true};
}

// Image coordinates stay in viewport pixels. Only a resize needs a new layout measurement.
const lightboxPoses=new WeakMap();
function lightboxPose(host,media){
  let p=lightboxPoses.get(media);
  if(p && p.geometry)return p;
  if(!p){
    p={x:0,y:0,zoom:1,frame:0};
    lightboxPoses.set(media,p);
  }
  const r=host.getBoundingClientRect();
  if(!r.width || !r.height || !media.naturalWidth)return;
  const fit=Math.min(r.width/media.naturalWidth,r.height/media.naturalHeight);
  p.geometry={cx:r.left+r.width/2,cy:r.top+r.height/2,w:r.width,h:r.height,
    iw:media.naturalWidth*fit,ih:media.naturalHeight*fit,unitX:host.clientWidth/r.width,unitY:host.clientHeight/r.height};
  return p;
}
function updateLightboxPose(media,p,x,y,zoom){
  const g=p.geometry;
  const xLimit=(g.w+g.iw*zoom)/2-Math.min(24,g.iw*zoom/2,g.w/2);
  const yLimit=(g.h+g.ih*zoom)/2-Math.min(24,g.ih*zoom/2,g.h/2);
  p.x=Math.max(-xLimit,Math.min(xLimit,x));
  p.y=Math.max(-yLimit,Math.min(yLimit,y));
  p.zoom=zoom;
  if(!p.frame)p.frame=requestAnimationFrame(()=>{
    p.frame=0;
    if(media.isConnected)media.style.setProperty('transform','translate3d('+p.x*g.unitX+'px,'+p.y*g.unitY+'px,0) scale('+p.zoom+')','important');
  });
}
function invalidateLightboxGeometry(){
  const img=document.querySelector('#lightbox .lbimg img');
  const p=lightboxPoses.get(img);
  if(p)p.geometry=null;
}
window.addEventListener('resize',invalidateLightboxGeometry);
window.addEventListener('wheel',event=>{
  const surface=lightboxSurface(event);
  if(!surface || !event.deltaY)return;
  const {host,media}=surface,p=lightboxPose(host,media);
  if(!p)return;
  event.preventDefault();event.stopImmediatePropagation();
  const next=Math.max(.25,Math.min(5,p.zoom*(event.deltaY>0?.9:1/.9)));
  const ratio=next/p.zoom;
  const ax=event.clientX-p.geometry.cx,ay=event.clientY-p.geometry.cy;
  updateLightboxPose(media,p,ax+(p.x-ax)*ratio,ay+(p.y-ay)*ratio,next);
},{capture:true,passive:false});

function movePreview(media,zoom,dx,dy){
  Object.assign(media.dataset,{zoom,dx,dy});
  media.style.transformOrigin='0 0';
  media.style.transform='translate('+dx+'px,'+dy+'px) scale('+zoom+')';
}
document.addEventListener('wheel',event=>{
  const surface=detailSurface(event);
  if(!surface||!event.deltaY)return;
  const {host,media}=surface,rect=host.getBoundingClientRect();
  const zoom=Number(media.dataset.zoom)||1;
  const next=Math.max(.25,Math.min(8,zoom*(event.deltaY<0?1.2:1/1.2)));
  const x=(event.clientX-rect.left)*host.clientWidth/rect.width;
  const y=(event.clientY-rect.top)*host.clientHeight/rect.height;
  const dx=next<=1?(1-next)*host.clientWidth/2:x-(x-(Number(media.dataset.dx)||0))*next/zoom;
  const dy=next<=1?(1-next)*host.clientHeight/2:y-(y-(Number(media.dataset.dy)||0))*next/zoom;
  event.preventDefault();
  event.stopPropagation();
  movePreview(media,next,dx,dy);
  host.title='预览缩放 '+Math.round(next*100)+'%';
},{passive:false,capture:true});

let previewDrag;
let releasedImagePointer;
window.addEventListener('pointerdown',event=>{
  if(event.button!==0||!event.isPrimary)return;
  releasedImagePointer=undefined;
  const surface=lightboxSurface(event)||detailSurface(event);
  if(!surface||surface.media.tagName!=='IMG')return;
  const {host,media}=surface;
  event.preventDefault();
  event.stopPropagation();
  if(surface.lightbox)invalidateLightboxGeometry();
  host.setPointerCapture(event.pointerId);
  host.classList.add('panning');
  previewDrag={...surface,card:host.dataset.lbCard,id:event.pointerId,x:event.clientX,y:event.clientY,dx:Number(media.dataset.dx)||0,dy:Number(media.dataset.dy)||0};
},true);
window.addEventListener('pointermove',event=>{
  if(!previewDrag||event.pointerId!==previewDrag.id)return;
  const {host,media,x,y,dx,dy}=previewDrag;
  if(!host.isConnected||previewDrag.card!==host.dataset.lbCard||!(event.buttons&1)){finishPreviewDrag(event);return;}
  if(previewDrag.lightbox){
    const p=lightboxPose(host,media);
    if(p)updateLightboxPose(media,p,p.x+event.clientX-x,p.y+event.clientY-y,p.zoom);
    previewDrag.x=event.clientX;
    previewDrag.y=event.clientY;
    return;
  }
  const rect=host.getBoundingClientRect();
  if(!rect.width||!rect.height)return;
  const zoom=Number(media.dataset.zoom)||1;
  // Keep a strip of the displayed image inside the viewport so it can always be recovered.
  const fit=Math.min(host.clientWidth/(media.naturalWidth||1),host.clientHeight/(media.naturalHeight||1));
  function limit(value,frame,visible){
    const margin=Math.min(24,visible*zoom/2,frame/2),edge=(frame-visible)*zoom/2;
    return Math.max(margin-edge-visible*zoom,Math.min(frame-margin-edge,value));
  }
  movePreview(media,zoom,limit(dx+(event.clientX-x)*host.clientWidth/rect.width,host.clientWidth,media.naturalWidth*fit),
    limit(dy+(event.clientY-y)*host.clientHeight/rect.height,host.clientHeight,media.naturalHeight*fit));
},true);
function finishPreviewDrag(event){
  if(previewDrag?.id!==event.pointerId)return;
  // Capture can be lost to another surface while the button is still held; window listeners keep tracking.
  if(event.type==='lostpointercapture' && previewDrag.host.isConnected)return;
  const {host,id,lightbox}=previewDrag;
  // Chromium may dispatch the following click to the common ancestor of press and release.
  if(lightbox && event.type==='pointerup')releasedImagePointer=id;
  previewDrag=null;
  host.classList.remove('panning');
  if(host.hasPointerCapture(id))host.releasePointerCapture(id);
}
for(const name of ['pointerup','pointercancel','lostpointercapture'])window.addEventListener(name,finishPreviewDrag,true);
window.addEventListener('blur',()=>{if(previewDrag)finishPreviewDrag({pointerId:previewDrag.id});});
for(const name of ['dragstart','click'])window.addEventListener(name,event=>{
  const released=event.type==='click' && event.detail>0 && releasedImagePointer!==undefined &&
    (event.pointerId==null || event.pointerId===releasedImagePointer);
  if(released || lightboxSurface(event) || detailSurface(event)?.media.tagName==='IMG'){
    releasedImagePointer=undefined;
    event.preventDefault();
    event.stopImmediatePropagation();
  }
},true);

// Storyboard production buttons re-render the detail and inspector; keep the block where the user clicked it.
let storyAnchor=null,storyAnchorFrame=0,restoringStoryAnchor=false;
function storyScroller(el){
  for(let e=el?.parentElement;e;e=e.parentElement){
    if(e.scrollHeight>e.clientHeight+2 && /auto|scroll/.test(getComputedStyle(e).overflowY))return e;
  }
}
function restoreStoryAnchor(){
  storyAnchorFrame=0;
  if(!storyAnchor)return;
  if(S.focus!==storyAnchor.card || performance.now()>storyAnchor.until){storyAnchor=null;return;}
  const block=document.querySelector('.center .story-flow');
  const scroller=storyScroller(block);
  if(!scroller)return;
  if(scroller.scrollTop>0 && storyAnchor.lastScroll!=null && Math.abs(scroller.scrollTop-storyAnchor.lastScroll)>=2){
    storyAnchor=null;
    return;
  }
  const delta=block.getBoundingClientRect().top-storyAnchor.top;
  if(Math.abs(delta)>=1){
    restoringStoryAnchor=true;
    scroller.scrollTop+=delta;
    storyAnchor.lastScroll=scroller.scrollTop;
    requestAnimationFrame(()=>{restoringStoryAnchor=false;});
  }else{
    storyAnchor.lastScroll=scroller.scrollTop;
  }
}
new MutationObserver(()=>{if(storyAnchor && !storyAnchorFrame)storyAnchorFrame=requestAnimationFrame(restoreStoryAnchor);})
  .observe(document.documentElement,{childList:true,subtree:true,attributes:true,attributeFilter:['class','style','hidden','open']});
for(const name of ['resize','load','loadedmetadata'])window.addEventListener(name,()=>{if(storyAnchor && !storyAnchorFrame)storyAnchorFrame=requestAnimationFrame(restoreStoryAnchor);},true);
window.addEventListener('scroll',event=>{
  if(!storyAnchor || restoringStoryAnchor)return;
  const block=document.querySelector('.center .story-flow');
  if(!block)return;
  if(event.target===storyScroller(block) && event.target.scrollTop>0 && Math.abs(event.target.scrollTop-(storyAnchor.lastScroll??0))>=2){
    storyAnchor=null;
  }
},true);
window.addEventListener('click',event=>{
  const button=event.target.closest?.('.center .story-flow [data-act]');
  if(!button)return;
  const block=button.closest('.story-flow');
  const scroller=storyScroller(block);
  storyAnchor={card:S.focus,top:block.getBoundingClientRect().top,lastScroll:scroller?scroller.scrollTop:0,until:performance.now()+120000};
},true);
for(const name of ['wheel','keydown'])window.addEventListener(name,event=>{
  if(storyAnchor && (name==='wheel' || /^(?:Page|Arrow|Home|End| )/.test(event.key)) && event.target.closest?.('.center'))storyAnchor=null;
},true);
window.addEventListener('pointerdown',event=>{
  if(storyAnchor && event.target.closest?.('.center') && !event.target.closest('.story-flow'))storyAnchor=null;
},true);

dwDesktop.onApiUsage?.(entry=>window.recordUsage836?.({...entry,button:featureModels.features.find(f=>f.id===entry.featureId)?.name||entry.featureId}));
window.workflowUsageChart=function(u,filter){
  const rows=new Map();
  function add(kind,model,feature,stage,n){
    if(filter.feature&&feature!==filter.feature || filter.stage&&stage!==filter.stage)return;
    const id=JSON.stringify([kind==='text'?'lang':kind,model]);rows.set(id,(rows.get(id)||0)+n);
  }
  if(u.series)for(const [dims,n] of Object.entries(u.series))add(...JSON.parse(dims),n);
  else for(const e of u.recent||[])if(e.status!=='blocked')add(e.modality||'lang',e.model,e.feature,e.stage,1);
  const most=Math.max(1,...rows.values());
  return '<section class="usage-bars"><b>模型调用次数</b>'+([...rows.entries()].sort((a,b)=>b[1]-a[1]).map(([id,n])=>{
    const [kind,model]=JSON.parse(id);
    return '<div><span>'+esc((featureModels.categories[kind]||kind)+' · '+model)+'</span><i data-kind="'+esc(kind)+'" style="width:'+100*n/most+'%"></i><b>'+n+'</b></div>';
  }).join('')||'<small>当前筛选范围暂无调用</small>')+'</section>';
};

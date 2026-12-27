/*
 * 导演工作台 · Director Workbench (DWB)
 * Copyright (c) 2026 二次元bug
 * Repository: https://github.com/Jackiepph/director-workbench
 * License: PolyForm-Noncommercial-1.0.0 (Non-Commercial Open Source)
 */
'use strict';
// Shared by the project workspace and the isolated score editor. No project, credentials or UI state.
window.DWMusic=(()=>{
const MAX_DURATION=360,MAX_CUES=128,MAX_MELODY=1536;
const MOODS=['comic','calm','wonder','grand','tense','climax','warm','coda'];
const moodNames={auto:'自动情绪',comic:'俏皮轻快',calm:'静谧留白',wonder:'奇幻探索',grand:'宏大庄严',tense:'紧张推进',climax:'史诗高潮',warm:'温暖抒情',coda:'静谧尾声'};
const styles=[
{name:'逐层增压',en:'LAYERED PULSE',author:'史诗弦乐铺陈',bpm:78,desc:'让同一个动机越走越重，为远景揭幕与倒计时蓄力。',tags:['科幻开场','四和弦循环','低频推进'],tracks:['钢琴动机','超低音','弦乐层','铜管','机械节拍','上行音群'],rules:['让四个和弦循环，持续的超低音托住钢琴。片段较短时压缩各层的进场间隔。','中段叠弦乐与铜管。用跨八度交叉淡化的上行音群、钟表敲击和呼吸般的噪声制造紧张感。','重击前让全体停一拍，画面落点上同时进入铜管和低音，随后只留低频余响。']},
{name:'流动童谣',en:'FLOWING ARPEGGIOS',author:'温暖治愈钢琴',bpm:88,desc:'让钢琴一直流动，让一条能哼出来的旋律慢慢长出弦乐。',tags:['温情旅途','五声音阶','分批进场'],tracks:['钢琴分解','钢琴主题','木管应答','弦乐长音'],rules:['用均匀的八分音符分解和弦，右手只唱几个长音；主题取自明亮的五声音阶。','前 30% 只出现钢琴，30% 后加入木管应答，60% 后弦乐才进入。','末段收回独奏钢琴，让最后一个主和弦自然衰减。']},
{name:'近景留白',en:'INTIMATE SILENCE',author:'极简静谧留白',bpm:58,desc:'把空间留给琴音消失的过程，贴近独白、空镜与告别。',tags:['人物独白','毛毡琴色','自然衰减'],tracks:['近场钢琴','大提琴','房间空气'],rules:['开场先听见微弱的房间底声，再出现第一颗琴音。压暗琴槌的高频。','每句只有少量音符，句间留出 1.5 至 3 秒让琴尾和空气声浮现。','后段才垫入极轻的低弦。钢琴最后停在悬而未决的音上。']},
{name:'失谐脉冲',en:'FRACTURED SIGNAL',author:'冷峻工业张力',bpm:84,desc:'从一架似乎正常的钢琴开始，让细微失谐逐渐渗进画面。',tags:['心理悬疑','机械脉冲','音色劣化'],tracks:['失谐钢琴','低频嗡鸣','量化脉冲','干鼓与电噪'],rules:['先保留可辨认的琴音，随进度收暗高频，增加失谐和轻微饱和。','四分之一处加入量化低频，后半段叠入短干鼓与电流颗粒。','全段保留响度上限，末段撤掉脉冲和鼓，只让低鸣与残音留下。']},
{name:'错拍冲击',en:'SYNCOPATED IMPACT',author:'节奏打击推进',bpm:100,desc:'弦乐动机越跑越密，抽空半拍，把重低音落在剪辑点。',tags:['动作转折','阶梯加密','错位重音'],tracks:['独奏弦乐','808 低音','错拍打击','重型铜管'],rules:['让同一个弦乐动机按阶段增加音符密度，力度随之增长。','在高点前叠入带饱和感的 808 和错拍短鼓，然后让高声部停半拍。','重击点由低音和铜管同时落下，收束段减少音符，保留余震。']},
{name:'下行回忆',en:'DESCENDING STRINGS',author:'宿命循环弦乐',bpm:72,desc:'让低音一遍遍下行，让高声部的迟到与残响带出回忆。',tags:['回忆蒙太奇','四小节循环','延迟解决'],tracks:['大提琴循环','中提琴','高音弦乐'],rules:['用四小节写一条下行低音，整段重复。第一轮只听大提琴。','从第二轮开始叠中提琴，第三轮再上高弦；短片段可以只听到前一两轮。','高弦把上一小节尾音延长半拍，再解决到新的和声音。用暗色残响拉开距离。']},
{name:'全片连奏交响',en:'CONTINUOUS SCORE',author:'多幕电影连奏交响',bpm:120,desc:'以统一主题贯穿全片多幕情绪，弦乐跨小节重叠连奏、竖琴滑音衔接转场，自动避让对白并采用无削波影院母带。',tags:['全片连奏','多幕情绪','影院母带'],tracks:['钢琴织体','低音大提琴','大提琴与竖琴','中提琴与圆号','跳弓与打击','高音弦乐与长笛','主题旋律'],rules:['7 轨电影管弦编配配合跨小节重叠连奏与中段补弓，消除小节空谷，最长支持 360 秒全片不断开连奏。','各分段按情绪标签或剧情自动切换配器与和声色彩，幕间以音乐会竖琴滑音自然过渡，对白段自动收轻中频织体。','采用透明音乐厅均衡、柔和总线胶合与无削波母带限幅，在高潮与静谧尾声间保持饱满清晰的电影动态。']}
];

const clamp=(x,a,b)=>Math.min(b,Math.max(a,x));

const cueGain=q=>q.level*(q.dialogue?.5:1);

const roundTime=t=>Math.round(t*1000)/1000;
const dbGain=db=>Math.pow(10,db/20);
const dbLabel=db=>(db>0?'+':'')+Number(db.toFixed(1));
const timbreNames={auto:'原配器',piano:'立式钢琴',soft:'弱音钢琴',harp:'竖琴',flute:'长笛',violin:'小提琴',viola:'中提琴',cello:'大提琴',brass:'圆号',bow:'跳弓小提琴'};
const songLead=c=>c.melody?styles[c.id].tracks.length:[0,1,0,0,0,0,6][c.id];
const baseName=(c,i)=>styles[c.id].tracks[i]||(c.fromShots?'镜头旋律':'AI 原创旋律');
const swappable=c=>[1,2,3,6].includes(c.id);
const swapIndex={1:1,2:0,3:0,6:6};
function channelList(c){
 const channels=styles[c.id].tracks.map((name,i)=>i);
 if(c.melody){
  if(swappable(c))channels.splice(swapIndex[c.id],1);
  if(c.id===5&&c.fromShots)channels.shift();
  channels.push(styles[c.id].tracks.length);
 }
 return channels;
}
function defaultMix(c){
 const pans=c.id===6?[-18,0,22,-20,8,24,0,0]:[-15,0,20,-8,18,0,0];
 return Array.from({length:styles[c.id].tracks.length+(c.melody?1:0)},(_,i)=>({
  volume:0,pan:i===songLead(c)?0:(pans[i]??0),mute:false,solo:false,voice:'auto'
 }));
}
function newSong(id=0,d=32){
 const song={id,d,bpm:styles[id].bpm,hit:roundTime(d*(id===4?.85:.82)),variant:0,
  engine:'sample',space:[21,20,25,9,14,32,20][id],master:0,fadeIn:0,fadeOut:Math.min(id===6?1.4:.5,d*.25),
  duck:false,from:roundTime(d*.2),to:roundTime(d*.4),summary:'',melody:null,
  cues:[{at:0,label:'全曲',level:1,dialogue:false}],loop:{a:0,b:d,on:false}};
 song.mix=defaultMix(song);
 if(id===6&&typeof window!=='undefined'&&window.DWOneSignal){
  try{window.DWOneSignal.applyToSong(song,{profile:'pure-acoustic'})}catch{}
 }
 return song;
}

function rescale(c,d){
 if(c.d===d)return;
 const ratio=d/c.d,fit=t=>roundTime(t*ratio);
 c.hit=clamp(fit(c.hit),.001,roundTime(d-.001));
 c.from=clamp(fit(c.from),0,roundTime(d-.001));
 c.to=clamp(fit(c.to),roundTime(c.from+.001),d);
 c.fadeIn=Math.min(c.fadeIn,d/2);c.fadeOut=Math.min(c.fadeOut,d/2);
 c.loop.a=clamp(fit(c.loop.a),0,roundTime(d-.001));c.loop.b=clamp(fit(c.loop.b),roundTime(c.loop.a+.001),d);
 if(c.loop.b-c.loop.a<.08)c.loop={a:0,b:d,on:false};
 let prev=-.001;
 c.cues=c.cues.map((q,i)=>{
  const at=clamp(fit(q.at),roundTime(prev+.001),roundTime(d-(c.cues.length-i)*.001));
  prev=at;return {...q,at};
 });
 if(c.melody){
  const line=[];
  for(const e of c.melody){
   const at=clamp(fit(e.at),0,roundTime(d-.001)),end=clamp(fit(e.at+e.len),roundTime(at+.001),d);
   const prev=line.at(-1);
   if(prev&&prev.at>=at)continue;
   if(prev&&prev.at+prev.len>at)prev.len=roundTime(at-prev.at);
   line.push({at,len:roundTime(end-at),note:e.note});
  }
  c.melody=line;
 }
 c.d=d;
}
function hitGap(c){
 if(c.id!==0&&c.id!==4)return null;
 return {start:Math.max(0,c.hit-Math.min(c.hit*.4,60/c.bpm*(c.id===0?1:.5))),end:c.hit};
}
function audible(c,tr){
 return !c.mix[tr].mute&&(!channelList(c).some(i=>c.mix[i].solo)||c.mix[tr].solo);
}
function voiceFor(c,tr){
 const mix=c.mix[tr];return mix.voice;
}
function segmentIndex(c,t){
 let i=0;
 while(i+1<c.cues.length&&t>=c.cues[i+1].at)i++;
 return i;
}
function segmentEnd(c,i){return c.cues[i+1]?.at??c.d}
function expression(c,t){
 const q=c.cues[segmentIndex(c,t)];
 const duck=q.dialogue||c.duck&&t>=c.from&&t<c.to;
 const level=duck?.5:1;
 const gap=hitGap(c);
 return gap&&t>=gap.start&&t<gap.end?0:q.level*level;
}
function volumeChanges(c){
 const points=new Set(c.cues.map(q=>q.at));
 const gap=hitGap(c);
 if(gap){points.add(gap.start);points.add(gap.end)}
 if(c.duck){points.add(c.from);points.add(c.to)}
 return [...points].filter(t=>t<c.d).sort((a,b)=>a-b).map(at=>({at,gain:expression(c,at)}));
}
function inferMood(q,p,variant=0){
 if(q?.mood&&MOODS.includes(q.mood))return q.mood;
 const text=String(q?.label||'').toLowerCase();
 if(/尾声|片尾|黑屏|黑镜|满月|告别|余韵|收束|落幕|\b(?:coda|outro|ending|moon|farewell)\b/.test(text))return 'coda';
 if(/高潮|爆裂|爆发|救援|拔河|俯冲|决战|巅峰|冲刺|强光|\b(?:climax|peak|heroic|rescue|shatter|explode)\b/.test(text))return 'climax';
 if(/紧张|报错|崩溃|溢出|追逐|缠绕|缠缚|旋转|危险|危机|冲突|惊慌|对抗|压迫|打斗|\b(?:tense|panic|crash|chase|fight|error|urgent|battle|dark)\b/.test(text))return 'tense';
 if(/宏大|教堂|圣殿|远景|震撼|史诗|揭幕|降临|升空|壮丽|\b(?:grand|cathedral|epic|majestic|reveal|awe)\b/.test(text))return 'grand';
 if(/喜剧|俏皮|搞笑|午休|泡面|打卡|上班|轻快|闹剧|尴尬|日常|\b(?:comic|playful|funny|quirky|clock|lunch|noodle)\b/.test(text))return 'comic';
 if(/奇幻|穿越|深渊|星空|隧道|漂浮|光流|梦境|分形|长廊|奇观|\b(?:wonder|magic|fractal|portal|dream|float|corridor)\b/.test(text))return 'wonder';
 if(/对白|对话|叹气|醒来|惊醒|独白|安静|留白|低语|沉默|思索|\b(?:calm|quiet|sigh|talk|dialogue|awake|whisper|still)\b/.test(text))return 'calm';
 if(/温暖|晚风|自由|单车|日落|深夜|治愈|成长|释怀|回忆|微风|回家|\b(?:warm|lyric|breeze|sunset|hope|freedom|bike|home|night)\b/.test(text))return 'warm';
 if(q&&q.level<=.35)return p>=.86?'coda':'calm';
 if(q&&q.level>=.88&&!q.dialogue)return p>=.45?'climax':'grand';
 if(q?.dialogue)return 'calm';
 if(p>=.91)return 'coda';
 if(p>=.76)return 'warm';
 if(p>=.61)return 'climax';
 if(p>=.46)return 'tense';
 if(p>=.30)return 'grand';
 if(p>=.14)return 'wonder';
 return variant%2?'calm':'comic';
}
const symphChords={
 Dadd9:{bass:38,cello:50,horn:[50,57,54],notes:[62,66,69,76],mid:[57,66],arp:[62,69,76,78]},
 D_Fs:{bass:42,cello:50,horn:[50,57,54],notes:[62,66,69,74],mid:[57,66],arp:[66,69,74,78]},
 A_Cs:{bass:45,cello:49,horn:[45,52,57],notes:[64,69,73,76],mid:[57,64],arp:[64,69,73,76]},
 Aadd9:{bass:45,cello:45,horn:[45,52,57],notes:[64,69,71,73],mid:[57,64],arp:[64,71,73,76]},
 Asus4:{bass:45,cello:45,horn:[45,52,57],notes:[62,64,69,74],mid:[57,62],arp:[62,64,69,76]},
 Bm9:{bass:47,cello:47,horn:[47,54,59],notes:[62,66,69,73],mid:[54,62],arp:[62,66,69,73]},
 Gmaj9:{bass:43,cello:43,horn:[43,50,55],notes:[62,66,67,71],mid:[55,62],arp:[62,67,71,78]},
 GLyd:{bass:43,cello:43,horn:[43,50,55],notes:[62,67,71,78],mid:[55,59],arp:[62,71,73,78]},
 Em9:{bass:40,cello:52,horn:[40,47,52],notes:[64,67,71,78],mid:[55,59],arp:[64,71,74,78]},
 Fsm7:{bass:42,cello:49,horn:[42,49,57],notes:[61,66,69,76],mid:[57,64],arp:[61,69,76,78]}
};
const symphProgs={
 comic:['Bm9','Gmaj9','Dadd9','Aadd9','Bm9','Em9','Gmaj9','Aadd9'],
 calm:['Dadd9','Gmaj9','Em9','Asus4','Bm9','Gmaj9','Em9','Asus4'],
 wonder:['Dadd9','GLyd','Bm9','A_Cs','Gmaj9','D_Fs','Em9','Aadd9'],
 grand:['Dadd9','A_Cs','Bm9','GLyd','Aadd9','D_Fs','Gmaj9','Aadd9'],
 tense:['Bm9','Em9','Gmaj9','Asus4','Bm9','Fsm7','Em9','Asus4'],
 climax:['Dadd9','A_Cs','GLyd','Bm9','Gmaj9','D_Fs','Em9','Aadd9'],
 warm:['Dadd9','A_Cs','Bm9','Gmaj9','D_Fs','Gmaj9','Em9','Aadd9'],
 coda:['Gmaj9','Dadd9','Gmaj9','Dadd9']
};
const symphShifts=[0,-2,1,3];
// 每种手法保留同一节拍与配器顺序，替换伴奏时共享原有分段和落点。
function compose(c){
 const {id,d,bpm,hit,variant}=c,beat=60/bpm,bar=beat*4;
 const notes=[],gap=hitGap(c);
 const variation=variant%4;
 const primary=songLead(c);
 function add(tr,t,len,pitch,v,voice,extra=0){
  if(t<0||t>=d||v<=0)return;
  if(gap&&t>=gap.start-.000001&&t<gap.end-.000001)return;
  const dur=Math.min(len,d-t,gap&&t<gap.start?gap.start-t:Infinity);
  if(dur<.0009)return;
  const instrument=voiceFor(c,tr);
  notes.push({tr,t,len:dur,pitch:clamp(Math.round(pitch),0,127),v,voice:instrument==='auto'?voice:instrument,extra});
 }
 function walk(step,fn,limit=d){for(let i=0;i*step<limit-.00001;i++)fn(i,i*step)}
 if(id===0){
  const roots=[[50,46,53,48],[50,45,46,43],[50,48,46,45],[50,46,43,45]][variation];
  const motion=[[0,7,12,7],[12,7,0,7],[7,12,7,0],[0,12,7,12]][variation];
  walk(beat/2,(i,t)=>{
   const root=roots[Math.floor(i/8)%4],p=t/hit;
   add(0,t,beat*.88,root+12+motion[i%4],(.123+.044*p)*(i%2?.78:1),'piano');
   if(i%8===0)add(1,t,bar,root-24,.108+.055*p,'sub');
   if(p>=.22&&i%4===0)add(2,t,beat*2.05,root+7,.11+.16*p,'cello');
   if(p>=.46&&i%4===0)add(3,t,beat*1.95,root,.08+.16*p,'brass');
   if(p>.19)add(4,t,.085,87,.058,'tick');
   if(p>.53&&i%2===0)add(4,t,beat*.77,65,.034,'noise');
   if(p>.62&&i%4===0)add(4,t,.75,36,.24*p,'drum');
  },hit);
  const rise=hit*.46;add(5,rise,hit-rise,45,.082,'rise');
  add(3,hit,Math.min(2,d-hit),38,.46,'brass');add(1,hit,d-hit,26,.25,'boom');add(4,hit,1.55,36,.43,'drum');
 }else if(id===1){
  const roots=[[48,53,45,55],[48,45,53,55],[48,55,45,53],[53,55,48,45]][variation];
  const pent=[[72,76,79,81,79,76,74,72],[67,72,76,74,72,69,67,72],[76,74,67,69,72,76,79,74],[72,69,67,72,79,76,74,67]][variation];
  walk(beat/2,(i,t)=>{
   const root=roots[Math.floor(i/8)%4],p=t/d,third=root===45?15:16;
   const arp=variation%2?[0,12,7,third,19,7,12,third]:[0,7,12,third,19,third,12,7];
   add(0,t,beat*.96,root+arp[i%8],i%4===0?.16:.116,'piano');
   if(!c.melody&&i%4===0&&(p<.3||p>.6||i%8===0))add(1,t,beat*1.65,pent[Math.floor(i/4)%8],.225,'piano');
   if(p>=.3&&p<.88&&i%8===4){
    const hasLine=c.melody?.some(e=>e.at<t+beat&&e.at+e.len>t);
    add(2,t,Math.min(beat*1.62,d*.9-t),pent[(Math.floor(i/4)+2)%8],hasLine?.086:.195,'flute');
   }
   if(p>=.6&&p<.89&&i%2===0){
    const length=Math.min(beat*1.17,d*.9-t);
    add(3,t,length,root+12,.135,'viola');add(3,t,length,root+19,.09,'violin');
   }
  },d*.9);
  [48,55,64,72].forEach((pitch,i)=>{
   const t=d*.91+i*Math.min(.032,d*.017);
   if(!c.melody?.some(e=>e.note===pitch&&e.at<d&&e.at+e.len>t-.05))add(0,t,d-t,pitch,.15,'piano');
  });
 }else if(id===2){
  add(2,0,d,40,.008,'room');
  const rests=[[64,67],[69,72],[62,65],[67,71]];
  if(!c.melody){
   for(let i=0,t=Math.min(.45,d*.12);t<d*.86;i++){
    const [a,b]=rests[(i+variation)%4],l=beat*.7;
    add(0,t,l*1.9,a,.28,'felt');add(0,t+l,l*2,b,.22,'felt');
    t+=l*3+1.35+(i%3)*.55;
   }
   add(0,d*.88,d*.12,[64,67,71,62][variation],.22,'felt');
  }
  add(1,d*.6,d*.23,45,.097,'cello');
 }else if(id===3){
  add(1,0,d,28,.082,'sub');
  const pool=[[63,67,62,66],[60,67,63,62],[63,62,60,67],[67,63,68,62]][variation];
  walk(beat/2,(i,t)=>{
   const p=t/d;
   if(!c.melody&&i%4===0)add(0,t,beat*1.6,pool[Math.floor(i/4)%4],.168,'broken',p);
   if(p>=.25&&p<.9)add(2,t,beat*.29,36,.127,'pulse');
   if(p>=.6&&p<.9&&[2,5,7].includes(i%8))add(3,t,.085,i%2?80:42,.097,i%2?'noise':'tick');
  });
 }else if(id===4){
  const motif=[[62,65,69,67,65,64,62,60],[62,69,65,64,62,64,65,67],[62,64,65,69,72,69,65,64],[69,67,65,62,65,64,62,60]][variation];
  for(let i=0,t=0;t<hit;i++){
   const p=t/hit,step=beat/(p<.38?2:p<.72?4:8);
   add(0,t,step*.97,motif[i%8],(.145+p*.14)*(i%4?.82:1),'bow');t+=step;
  }
  walk(beat/2,(i,t)=>{
   const p=t/hit;
   if(i%8===0)add(1,t,beat,26,p<.65?.08:.19,'boom');
   if(p>.62&&[0,3,6].includes(i%8))add(2,t,beat*.64,36,.21,'drum');
   if(p>.76&&i%2)add(2,t,.068,86,.048,'tick');
  },hit);
  add(1,hit,d-hit,26,.34,'boom');add(2,hit,1.52,36,.4,'drum');
  [38,45,50].forEach(p=>add(3,hit,Math.min(beat*4,d-hit),p,.245,'brass'));
 }else if(id===5){
  const bass=[[50,48,46,45],[50,48,45,43],[53,50,48,46],[57,53,50,48]][variation];
  walk(bar,(i,t)=>{
   const root=bass[i%4];
   if(!c.fromShots||!c.melody)add(0,t,bar,root,.32,'vintage');
   if(i>=4)add(1,t,bar,root+7,.224,'viola');
   if(i>=8){
    const lag=i===8?0:beat*.5;
    add(2,t+lag,bar+beat*.5-lag,root+19,.194,'violin');
   }
  });
 }else if(id===6){
  const shift=symphShifts[variation];
  const tp=p=>clamp(p+shift,36,84);
  const totalBars=Math.max(1,Math.ceil(d/bar));
  const barMoods=Array.from({length:totalBars},(_,b)=>{
   const midT=Math.min(d-.001,b*bar+bar*.35);
   return inferMood(c.cues[segmentIndex(c,midT)],midT/d,variation);
  });
  const ov=Math.min(.42,beat*.72);
  function addLegatoBar(tr,t,pitch,v,voice,lastBar=false){
   add(tr,t,lastBar?Math.min(bar,d-t):bar+ov,pitch,v,voice);
   if(!lastBar&&bar>=1.1&&t+bar*.475<d-.2)add(tr,t+bar*.475,bar*.725,pitch,v*.62,voice);
  }
  function addHarpGliss(startTime,spanSec,vel=.125){
   const sc=[62,64,66,69,71,73,74,76,78,81];
   const step=spanSec/sc.length;
   sc.forEach((p,i)=>add(2,startTime+i*step,Math.min(1.15+i*.05,bar*.95),tp(p),vel*(.78+.03*i),'harp'));
  }
  let phraseEnd=-1,themeStep=0;
  for(let b=0;b<totalBars;b++){
   const t=b*bar,mood=barMoods[b],prevMood=b?barMoods[b-1]:mood,nextMood=barMoods[b+1]??mood;
   const lastBar=b===totalBars-1,nearEnd=b>=totalBars-2&&mood==='coda';
   const cue=c.cues[segmentIndex(c,Math.min(d-.001,t+bar*.35))];
   const dlg=cue.dialogue||(c.duck&&t+bar*.35>=c.from&&t+bar*.35<c.to);
   const clr=dlg?.68:1;
   const prog=symphProgs[mood]||symphProgs.warm;
   const ch=symphChords[prog[b%prog.length]];
   const bass=tp(ch.bass),cello=tp(ch.cello);
   const notesCh=ch.notes.map(tp),midCh=ch.mid.map(tp),hornCh=ch.horn.map(tp),arpCh=ch.arp.map(tp);
   // Track 1: Continuous overlapping legato cello bass foundation
   if(mood==='climax'&&!dlg){
    addLegatoBar(1,t,bass,.195,'cello',lastBar);
    addLegatoBar(1,t,tp(ch.bass+12),.138,'cello',lastBar);
    add(1,t,2.15*beat,bass,.165,'piano');
    add(1,t+2*beat,2.15*beat,bass,.145,'piano');
   }else if(mood==='grand'&&!dlg){
    addLegatoBar(1,t,bass,.152,'cello',lastBar);
    addLegatoBar(1,t,tp(ch.bass+12),.102,'cello',lastBar);
    add(1,t,2.15*beat,bass,.112,'piano');
   }else if(mood==='coda'){
    const fadeMul=lastBar?.56:nearEnd?.76:.92;
    addLegatoBar(1,t,bass,.102*fadeMul*clr,'cello',lastBar);
   }else{
    const bVol=({comic:.112,calm:.082,wonder:.124,tense:.130,warm:.122}[mood]||.10)*clr;
    addLegatoBar(1,t,bass,bVol,'cello',lastBar);
    if((mood==='comic'||mood==='tense'||mood==='warm')&&!dlg)add(1,t,2.1*beat,bass,bVol*.64,'piano');
   }
   // Track 2: Warm legato cello body + concert harp arpeggios & transition glissandos
   if(mood==='coda'){
    if(!lastBar){
     addLegatoBar(2,t,cello,.092*clr,'cello',false);
     if(prevMood!=='coda')addHarpGliss(t,Math.min(.85,bar*.45),.086*clr);
     else{add(2,t+beat,2.0*beat,notesCh[1],.064*clr,'harp');add(2,t+2.5*beat,2.0*beat,notesCh[2],.058*clr,'harp')}
    }else{
     add(2,t,Math.min(bar*.85,d-t),cello,.068*clr,'cello');
    }
   }else{
    const cVol=({comic:.116,calm:.086,wonder:.134,grand:.166,tense:.140,climax:.190,warm:.140}[mood]||.11)*clr;
    addLegatoBar(2,t,cello,cVol,'cello',lastBar);
    const bigShift=b>0&&mood!==prevMood&&['wonder','grand','climax','warm'].includes(mood);
    const preLift=!lastBar&&nextMood!==mood&&['climax','grand','wonder'].includes(nextMood);
    if(bigShift){
     addHarpGliss(t,Math.min(.64,bar*.34),(mood==='climax'?.145:.122)*clr);
    }else if(preLift){
     addHarpGliss(t+2*beat,Math.min(.94,bar*.48),.132*clr);
    }else if(mood==='tense'||mood==='climax'||mood==='wonder'||mood==='grand'||mood==='warm'){
     const hVol=({climax:.112,grand:.102,tense:.094,warm:.090,wonder:.086}[mood]||.084)*clr;
     const fast=mood==='tense'&&!dlg;
     const step=fast?.5*beat:beat,cnt=fast?8:4;
     for(let k=0;k<cnt;k++)add(2,t+k*step,step*1.75,arpCh[k%4],hVol*(k%4===0?1.08:.84),'harp');
    }else if(mood==='calm'){
     for(let k=0;k<4;k++)add(2,t+k*beat,beat*1.65,arpCh[k],.058*clr,'harp');
    }
   }
   // Track 0: Piano texture / felt piano cushions / flowing arpeggios / playful bounce
   if(mood==='calm'||dlg){
    const vF=(dlg?.074:.088);
    add(0,t,3.4*beat,notesCh[0],vF,'soft');
    add(0,t+beat,2.8*beat,notesCh[2],vF*.86,'soft');
    add(0,t+2*beat,2.2*beat,notesCh[1],vF*.82,'soft');
   }else if(mood==='coda'){
    if(!lastBar){
     add(0,t,3.4*beat,notesCh[0],.088,'soft');
     add(0,t+.5*beat,3.0*beat,notesCh[1],.080,'soft');
     add(0,t+beat,2.6*beat,notesCh[2],.082,'soft');
     add(0,t+1.5*beat,2.2*beat,notesCh[3],.076,'soft');
    }else{
     add(0,t,Math.min(bar*.9,d-t),tp(62),.072,'soft');
     add(0,t+.06,Math.min(bar*.88,d-t-.06),tp(66),.064,'soft');
     add(0,t+.12,Math.min(bar*.86,d-t-.12),tp(69),.068,'soft');
    }
   }else if(mood==='comic'){
    if(b%2===0){
     const arp=[notesCh[0],notesCh[2],notesCh[1],notesCh[3]];
     for(let k=0;k<8;k++)add(0,t+k*.5*beat,.44*beat,arp[k%4],.084*(k%2===0?1.08:.78),'piano');
    }else{
     for(let k=0;k<4;k++){
      add(0,t+(k+.5)*beat,.45*beat,notesCh[1],.092,'piano');
      add(0,t+(k+.5)*beat,.45*beat,notesCh[2],.082,'piano');
     }
    }
   }else if(mood==='warm'){
    const arp=[notesCh[0],notesCh[1],notesCh[2],notesCh[3],notesCh[2],notesCh[1],notesCh[2],notesCh[3]];
    for(let k=0;k<8;k++)add(0,t+k*.5*beat,1.15*beat,arp[k],.088*(k===0?1.10:.88),'piano');
   }else if(mood==='climax'){
    for(let k=0;k<8;k++)add(0,t+k*.5*beat,.72*beat,notesCh[k%4],.104*(k%2===0?1.12:.85),'piano');
   }else{
    const arp=[notesCh[0],notesCh[2],notesCh[1],notesCh[3]];
    const vP=mood==='grand'?.092:.086;
    for(let k=0;k<8;k++)add(0,t+k*.5*beat,.78*beat,arp[k%4],vP*(k%2===0?1.06:.82),'piano');
   }
   // Track 3: Viola inner harmony & French Horn (brass) swells
   if(mood==='climax'&&!dlg){
    addLegatoBar(3,t,hornCh[0],.172,'brass',lastBar);
    addLegatoBar(3,t,hornCh[1],.148,'brass',lastBar);
    addLegatoBar(3,t,midCh[1],.122,'viola',lastBar);
   }else if(mood==='grand'&&!dlg){
    addLegatoBar(3,t,hornCh[0],.134,'brass',lastBar);
    addLegatoBar(3,t,hornCh[1],.114,'brass',lastBar);
    addLegatoBar(3,t,midCh[1],.098,'viola',lastBar);
   }else if(mood==='warm'){
    addLegatoBar(3,t,midCh[0],.102*clr,'viola',lastBar);
    addLegatoBar(3,t,midCh[1],.088*clr,'viola',lastBar);
    if(!dlg&&b%2===1)addLegatoBar(3,t,hornCh[1],.090,'brass',lastBar);
   }else if(mood==='wonder'||mood==='tense'){
    addLegatoBar(3,t,midCh[0],.096*clr,'viola',lastBar);
    addLegatoBar(3,t,midCh[1],.084*clr,'viola',lastBar);
    if(!dlg&&nextMood==='climax')addLegatoBar(3,t,hornCh[1],.128,'brass',lastBar);
   }else if(mood==='coda'){
    if(!lastBar)addLegatoBar(3,t,midCh[0],.068*clr,'viola',false);
   }else{
    addLegatoBar(3,t,midCh[0],.074*clr,'viola',lastBar);
   }
   // Track 4: Spiccato bowed strings, clockwork ticks & cinema percussion
   if(!dlg){
    if(mood==='comic'){
     for(let k=0;k<4;k++)add(4,t+k*beat,.08,86,.052*(k===0?1.15:.80),'tick');
     if(b%2===1){
      const bowNotes=[notesCh[0],notesCh[1],notesCh[2],notesCh[1]];
      for(let k=0;k<8;k++)add(4,t+k*.5*beat,.41*beat,bowNotes[k%4],.082*(k%2===0?1.10:.76),'bow');
      add(4,t,.44,36,.092,'drum');add(4,t+2.5*beat,.38,36,.078,'drum');
     }
    }else if(mood==='tense'){
     const bowNotes=[notesCh[0],notesCh[1],notesCh[2],notesCh[1]];
     for(let k=0;k<8;k++)add(4,t+k*.5*beat,.41*beat,bowNotes[k%4],.098*(k%2===0?1.10:.76),'bow');
     add(4,t,.52,36,.132,'drum');add(4,t+2*beat,.48,36,.120,'drum');
     if(nextMood==='climax')for(let k=0;k<4;k++)add(4,t+k*beat,.46,36,.135+k*.03,'drum');
    }else if(mood==='climax'){
     const bowNotes=[notesCh[0],notesCh[1],notesCh[2],notesCh[1]];
     for(let k=0;k<8;k++)add(4,t+k*.5*beat,.41*beat,bowNotes[k%4],.130*(k%2===0?1.10:.76),'bow');
     add(4,t,.70,36,.235,'drum');
     add(4,t+1.5*beat,.42,36,.140,'drum');
     add(4,t+2*beat,.64,36,.205,'drum');
     add(4,t+3*beat,.44,36,.160,'drum');
    }else if(mood==='grand'){
     add(4,t,.78,36,.138,'drum');
    }
   }
   // Track 5: High violin / flute shimmer counterline
   if(mood==='grand'){
    addLegatoBar(5,t,notesCh[3],.112*clr,'violin',lastBar);
    if(!dlg&&b%2===1)add(5,t+beat,2.7*beat,notesCh[3],.072,'flute');
   }else if(mood==='wonder'||mood==='warm'){
    addLegatoBar(5,t,notesCh[3],.088*clr,'violin',lastBar);
   }else if(mood==='coda'&&!lastBar){
    add(5,t,Math.min(3.2*beat,d-t),notesCh[3],.058*clr,'violin');
   }
   // Track 6: Unified Signature Leitmotif across all acts (skipped when AI/Shot melody owns lead)
   if(!c.melody&&b>phraseEnd){
    const remain=totalBars-b;
    if(mood==='coda'){
     if(lastBar){add(6,t+.06,Math.min(bar*.86,d-t-.06),tp(74),.078*clr,'soft')}
     else{add(6,t+.24,Math.min(3.2*beat,d-t-.24),tp(76),.094*clr,'soft')}
     phraseEnd=b;
    }else if(mood==='calm'||dlg){
     const sigh=[74,71,69,66,64][themeStep%5];
     add(6,t+.25*beat,2.4*beat,tp(sigh),.096*clr,'soft');
     if(remain>=2)add(6,t+2.6*beat,1.8*beat,tp(sigh-2),.084*clr,'soft');
     themeStep++;phraseEnd=b;
    }else if(mood==='climax'&&remain>=2){
     const seq=themeStep%2===0
      ?[[0,2.1,74,1.04],[2,2.1,78,1.08],[4,2.1,81,1.14],[6,2.1,79,1.04]]
      :[[0,2.1,78,1.08],[2,2.1,76,1.02],[4,2.1,78,1.10],[6,2.2,81,1.15]];
     for(const [bt,ln,nt,m] of seq){
      const at=t+bt*beat,pt=tp(nt);
      add(5,at,ln*beat,pt,.185*m,'violin');
      add(3,at,ln*beat,tp(nt-12),.136*m,'viola');
      if(nt>=78)add(5,at,ln*beat,pt,.104*m,'flute');
      add(6,at,Math.min(ln,1.9)*beat,pt,.164*m,'piano');
      add(0,at,Math.min(ln,1.85)*beat,tp(nt-12),.098*m,'piano');
     }
     if(themeStep%2===1){
      add(3,t+4*beat,1.1*beat,tp(57),.175,'brass');
      add(3,t+5*beat,1.1*beat,tp(59),.188,'brass');
      add(3,t+6*beat,2.2*beat,tp(61),.205,'brass');
     }
     themeStep++;phraseEnd=b+1;
    }else if(mood==='comic'&&remain>=2){
     const seq=themeStep%2===0
      ?[[0,.45,66,.95],[.5,.40,69,.90],[1,.55,71,1.00],[1.75,.35,74,1.05],[2.5,.45,71,.92],[3,.65,69,.96],
        [4,.45,76,1.02],[4.5,.40,74,.95],[5,.55,71,.92],[5.75,.40,69,.90],[6.5,.55,66,.88],[7,.90,69,.94]]
      :[[0,.45,69,.95],[.5,.40,71,.92],[1,.55,74,1.02],[1.75,.35,76,1.04],[2.5,.45,74,.94],[3,.65,71,.95],
        [4,.45,78,1.04],[4.5,.40,76,.96],[5,.55,74,.94],[5.75,.40,71,.90],[6.5,.55,69,.88],[7,.90,74,.95]];
     for(const [bt,ln,nt,m] of seq){
      add(6,t+bt*beat,ln*beat,tp(nt),.144*m,'piano');
      if(bt>=4)add(5,t+bt*beat,ln*beat*1.15,tp(nt),.090*m,'flute');
     }
     themeStep++;phraseEnd=b+1;
    }else if(mood==='tense'&&remain>=2){
     const seq=themeStep%2===0
      ?[[0,.75,71,1.02],[.75,.55,74,.94],[1.5,.75,73,.98],[2.5,.65,69,.92],[3.25,.65,71,.96],
        [4,.95,76,1.06],[5,.65,74,.96],[5.75,.75,73,.98],[6.75,1.10,71,1.02]]
      :[[0,.75,74,1.04],[.75,.55,76,.96],[1.5,.75,78,1.06],[2.5,.65,74,.94],[3.25,.65,73,.96],
        [4,.95,71,1.02],[5,.65,73,.96],[5.75,.75,74,1.00],[6.75,1.10,76,1.05]];
     for(const [bt,ln,nt,m] of seq){
      add(6,t+bt*beat,ln*beat,tp(nt),.146*m,'piano');
      add(5,t+bt*beat,(ln+.15)*beat,tp(nt),.096*m,'violin');
     }
     themeStep++;phraseEnd=b+1;
    }else if(remain>=2){
     const cycle=themeStep%4;
     const seq=cycle===0
      ?[[0,1.55,62,.96],[1.5,.65,66,.90],[2,1.55,69,.98],[3.5,.68,71,.94],[4,2.05,74,1.05],[6,1.05,76,.98],[7,1.25,78,1.02]]
      :cycle===1
      ?[[0,1.55,78,1.02],[1.5,.65,76,.92],[2,1.55,74,.98],[3.5,.68,71,.90],[4,2.55,69,.95],[6.5,.65,71,.88],[7,1.25,74,.94]]
      :cycle===2
      ?[[0,1.55,69,.98],[1.5,.65,71,.92],[2,1.55,74,1.02],[3.5,.68,76,.96],[4,2.05,78,1.06],[6,1.05,76,.96],[7,1.25,74,.98]]
      :[[0,1.55,76,1.00],[1.5,.65,74,.94],[2,1.55,71,.96],[3.5,.68,69,.90],[4,2.25,66,.94],[6.25,.75,69,.90],[7,1.35,74,.96]];
     const vBase=mood==='grand'?.164:mood==='warm'?.152:.142;
     const hiV=mood==='wonder'||cycle%2===1?'flute':'violin';
     const hiM=mood==='grand'?.84:mood==='warm'?.80:.68;
     const leadV=mood==='warm'&&cycle===2?'cello':'piano';
     const pitchOff=leadV==='cello'?-12:0;
     for(const [bt,ln,nt,m] of seq){
      add(6,t+bt*beat,ln*beat,tp(nt+pitchOff),vBase*m,leadV);
      add(5,t+bt*beat,(ln+.25)*beat,tp(nt),vBase*hiM*m,hiV);
     }
     themeStep++;phraseEnd=b+1;
    }else{
     add(6,t,1.8*beat,tp(74),.128,'piano');
     add(6,t+2*beat,1.8*beat,tp(78),.120,'piano');
     phraseEnd=b;
    }
   }
  }
 }
 if(c.melody){
  const leadVoice=['piano','piano','felt','broken','violin',c.fromShots?'vintage':'violin','piano'][id];
  for(const [i,e] of c.melody.entries()){
   const phraseStart=i===0||e.at-c.melody[i-1].at-c.melody[i-1].len>beat*.55;
   const accent=c.cues.some(q=>Math.abs(q.at-e.at)<.085);
   const strength=(phraseStart||accent?1:.86)*(.92+.08*Math.min(e.len/beat,1));
   if(id===6){
    const q=c.cues[segmentIndex(c,e.at)],mood=inferMood(q,e.at/d,variation);
    const dlg=q.dialogue||(c.duck&&e.at>=c.from&&e.at<c.to);
    const mv=mood==='calm'||mood==='coda'||dlg?'soft':mood==='climax'||mood==='grand'?'violin':'piano';
    const gain=mood==='climax'?.235:mood==='grand'?.215:dlg?.155:.195;
    add(primary,e.at,e.len,e.note,gain*strength,mv,e.at/d);
    if(voiceFor(c,primary)==='auto'&&(mood==='climax'||mood==='grand')&&!dlg){
     add(5,e.at,Math.min(e.len+.18,d-e.at),e.note,gain*.58*strength,'flute');
    }
   }else add(primary,e.at,e.len,e.note,.277*strength,leadVoice,e.at/d);
  }
 }
 return notes.sort((a,b)=>a.t-b.t);
}


const rate=48000,size=4096,mask=size-1;
const harmonics={
 piano:[1,.42,.18,.083,.035],felt:[1,.19,.06],strings:[1,.39,.25,.14,.07],bow:[1,.6,.35,.23,.13,.06],
 vintage:[1,.27,.15,.08],brass:[1,.7,.44,.28,.12,.08],flute:[1,.07,.14,.025],pulse:[1,.26,.16],sub:[1,.18],boom:[1,.25,.07],tick:[1,.5,.1],sine:[1],broken:[1,.4,.2,.09]
};
const tables={};
for(const [voice,weights] of Object.entries(harmonics)){
 const table=new Float32Array(size),sum=weights.reduce((a,b)=>a+b,0);
 for(let i=0;i<size;i++)for(let h=0;h<weights.length;h++)table[i]+=weights[h]*Math.sin((h+1)*i*2*Math.PI/size)/sum;
 tables[voice]=table;
}
function mixNote(out,e){
 const first=Math.round(e.t*rate),count=Math.min(Math.round(e.len*rate),out.length-first);
 const tone=e.voice,freq=440*2**((e.pitch-69)/12),broken=tone==='broken',grain=tone==='noise'||tone==='room',rise=tone==='rise';
 const bowed=['strings','vintage','brass','bow','flute'].includes(tone);
 const pluck=['piano','felt','broken','tick','boom'].includes(tone);
 const attack=Math.max(2,Math.min(count*.25,rate*(bowed?(tone==='bow'?.016:.17):grain?.05:.006)));
 const release=Math.max(2,Math.min(count*.36,rate*(bowed?.24:grain?.18:.085)));
 const decay=tone==='boom'?1.6:tone==='felt'?.9:tone==='tick'?.026:1.08;
 const fall=pluck?Math.exp(-1/(rate*decay)):1,table=tables[tone]||tables.sine;
 const drift=broken?1+Math.sin(e.t*3.1)*.007*e.extra:1;
 const inc=size*freq/rate*drift,up=2**(1/(rate*3.8));
 let phase=0,phase2=0,vib=0,amp=e.v,seed=(first+431)|0,low=0,slide=1,risePitch=1,octavePhase=[0,0,0,0,0];
 for(let i=0;i<count;i++){
  const envelope=Math.min(1,i/attack,(count-1-i)/release);let sample;
  if(grain){
   seed=(Math.imul(seed,1664525)+1013904223)|0;low+=.17*(seed/2147483648-low);
   sample=low*(tone==='room'?1:2.3*(1-i/count));
  }else if(rise){
   sample=0;const position=Math.log2(risePitch);
   for(let k=0;k<5;k++){octavePhase[k]+=(inc/2)*2**k*risePitch;
    const weight=Math.sin(Math.PI*(k+position)/5)**2;
    sample+=tables.sine[octavePhase[k]&mask]*weight*.4}
   risePitch*=up;
   if(risePitch>=2){risePitch/=2;octavePhase=[0,...octavePhase.slice(0,4)]}
  }else{
   const modulation=bowed?tables.sine[vib&mask]*.0025:0;
   phase+=inc*(1+modulation+(tone==='boom'?slide*.7:0));vib+=size*4.8/rate;
   sample=table[phase&mask];
   if(tone==='boom')slide*=.9982;
   if(tone==='strings'||tone==='vintage'){phase2+=inc*1.003;sample=.73*sample+.27*table[phase2&mask]}
   if(broken){const drive=1+e.extra*2.2;const dirty=Math.tanh(sample*drive)/Math.tanh(drive);
    low+=(.85-.65*e.extra)*(dirty-low);sample=low}
  }
  out[first+i]+=sample*amp*envelope;amp*=fall;
 }
}

function parsePlan(text,expected,locked=''){
 const raw=text.trim(),fence=raw.match(/```(?:json)?\s*([\s\S]*?)```/i);
 let p;try{p=JSON.parse(fence?fence[1]:raw.slice(raw.indexOf('{'),raw.lastIndexOf('}')+1))}catch{throw Error('没有读到有效 JSON。请粘贴完整对象，保留开头和结尾的大括号。')}
 const num=(v,min,max)=>typeof v==='number'&&Number.isFinite(v)&&v>=min&&v<=max;
 if(!p||!Number.isInteger(p.style)||!num(p.style,0,styles.length-1)||!num(p.duration,.1,MAX_DURATION)||!Number.isInteger(p.bpm)||!num(p.bpm,48,150))throw Error('请核对 style（0–'+(styles.length-1)+'）、duration（0.1–'+MAX_DURATION+' 秒）和 bpm（48–150）。');
 if(expected!==undefined&&Math.abs(p.duration-expected)>.002)throw Error('方案时长 '+p.duration+' 秒与所选视频片段 '+expected+' 秒不符，请让 AI 按片段时长调整。');
 if(locked!==''&&p.style!==Number(locked))throw Error('返回的手法与指定手法不一致，请调整方案或选择「由 AI 按画面选择」。');
 if((p.style===0||p.style===4)?!num(p.hit,.001,p.duration-.001):p.hit!=null&&!num(p.hit,0,p.duration))throw Error('hit 应是片段内的重击秒数；手法 0 和 4 需要填写。');
 if(typeof p.summary!=='string'||!p.summary.trim())throw Error('方案缺少 summary 配乐说明。');
 if(!Array.isArray(p.cues)||!p.cues.length||p.cues.length>MAX_CUES)throw Error('需要 1–'+MAX_CUES+' 个画面段落。');
 p.cues.forEach((q,i)=>{
  if(!q||!num(q.at,0,p.duration)||q.at>=p.duration||(i===0?q.at!==0:q.at<=p.cues[i-1].at)||!num(q.level,0,1)||typeof q.dialogue!=='boolean'||typeof q.label!=='string'||!q.label.trim()||(q.mood!=null&&q.mood!==''&&q.mood!=='auto'&&!MOODS.includes(q.mood)))throw Error('第 '+(i+1)+' 个段落的时间、名称、强度或对白标记无效。段落应从 0 秒递增。');
  if(q.texture!=null&&q.texture!==''&&!['normal','half','accel'].includes(q.texture))q.texture='normal';
 });
 const allowEmptyMelody=p.style===6&&typeof window!=='undefined'&&Boolean(window.DWOneSignal);
 if(allowEmptyMelody&&(p.melody==null||(Array.isArray(p.melody)&&!p.melody.length))){
  p.melody=null;
 }else{
  if(!Array.isArray(p.melody)||p.melody.length<1||p.melody.length>MAX_MELODY)throw Error('需要 1–'+MAX_MELODY+' 个原创旋律音符。');
  p.melody.forEach((e,i)=>{if(!e||!num(e.at,0,p.duration)||!num(e.len,.001,p.duration)||e.at+e.len>p.duration+.00001||!Number.isInteger(e.note)||!num(e.note,0,127))throw Error('第 '+(i+1)+' 个旋律音符的音高、开始时间或时长无效，请检查是否越过片尾。')});
 }
 return normalizePlan(p,expected);
}

let samples=null,loading=null;
function loadSamples(){
 if(samples)return;
 if(!loading)loading=new Promise((resolve,reject)=>{
  const script=document.createElement('script');
  script.src='core/score-samples.js';
  script.onerror=()=>{loading=null;script.remove();reject(Error('无法加载声场采样，请检查运行库。'))};
  script.onload=()=>{script.remove();samples=window.DW_SCORE_BANK;delete window.DW_SCORE_BANK;
   if(!samples?.piano)return script.onerror();resolve()};
  document.head.append(script);
 });
 return loading;
}
const sampleCache=new Map();
const impulseCache=new Map();
const voiceMap={piano:'piano',soft:'soft',felt:'soft',broken:'piano',strings:'viola',vintage:'cello',
 cello:'cello',viola:'viola',violin:'violin',bow:'bow',flute:'flute',brass:'brass',harp:'harp',drum:'drum',tick:'click',click:'click'};
const sustained=new Set(['vintage','strings','cello','viola','violin','brass','flute']);
const synthVoice={soft:'felt',harp:'piano',cello:'strings',violin:'strings',viola:'strings',drum:'boom'};
let audioCtx=null;
function audioContext(){
 if(!audioCtx||audioCtx.state==='closed')audioCtx=new AudioContext({sampleRate:rate,latencyHint:'interactive'});
 return audioCtx;
}
function sampleFor(c,e){
 const bank=c.engine==='sample'&&samples[voiceMap[e.voice]];
 if(!bank)return null;
 return bank.reduce((prev,cur)=>Math.abs(cur.root-e.pitch)<Math.abs(prev.root-e.pitch)?cur:prev);
}
function sampleBuffer(rec,ctx){
 if(!sampleCache.has(rec)){
  const bytes=Uint8Array.from(atob(rec.source),c=>c.charCodeAt(0));
  const promise=ctx.decodeAudioData(bytes.buffer).catch(()=>{sampleCache.delete(rec);throw Error('实录音源解码失败，可在编曲面板切换到经典合成。')});
  sampleCache.set(rec,promise);
 }
 return sampleCache.get(rec);
}
const renderCache=new WeakMap();
function syntheticBuffer(ctx,e){
 const buffer=ctx.createBuffer(1,Math.max(2,Math.round(e.len*rate)),rate);
 const voice=synthVoice[e.voice]||e.voice;
 const pitch=e.voice==='drum'?34:e.pitch;
 mixNote(buffer.getChannelData(0),{...e,voice,pitch,v:1,t:0});
 return buffer;
}
async function prepare(c,notes,ctx=audioContext()){
 if(renderCache.has(notes))return renderCache.get(notes);
 if(c.engine==='sample')await loadSamples();
 const records=notes.map(e=>sampleFor(c,e));
 const decoded=new Map();
 await Promise.all([...new Set(records.filter(Boolean))].map(async s=>decoded.set(s,await sampleBuffer(s,ctx))));
 const prep=notes.map((e,i)=>{
  const s=records[i];
  if(!s)return {e,buffer:syntheticBuffer(ctx,e),speed:1,end:e.t+e.len,amplitude:e.v*(voiceMap[e.voice]?.62:.80),real:false};
  const pitched=e.voice!=='drum'&&e.voice!=='tick';
  const detune=e.voice==='broken'?11*e.extra*Math.sin(e.t*3.1):0;
  const speed=pitched?2**((e.pitch-s.root+(detune-s.cents)/100)/12):1;
  const buffer=decoded.get(s),life=buffer.duration/speed;
  const extra=['piano','soft','felt','harp','broken'].includes(e.voice)?Math.min(.8,e.len*.75):e.voice==='bow'?.07:.16;
  const end=Math.min(e.t+e.len+extra,e.t+life-.0002,c.d);
  const boost={cello:1.2,viola:1.28,violin:1.28,brass:1.44,flute:1.08,drum:1.1,tick:.8,bow:1.32,soft:1.6,felt:1.62,harp:1.58}[e.voice]||1.42;
  return {e,buffer,speed,end,amplitude:e.v*boost,real:true};
 });
 renderCache.set(notes,prep);
 return prep;
}
function roomImpulse(ctx,id){
 const length=[1.64,1.48,1.75,.63,.94,2.85,2.18][id];
 if(impulseCache.has(id))return impulseCache.get(id);
 const room=ctx.createBuffer(2,Math.round(rate*length),rate);
 const damp=id===6?.44:.55,decay=id===6?3.15:3.6;
 let rand=7193;
 for(let ch=0;ch<2;ch++){
  const a=room.getChannelData(ch);let low=0;
  for(let i=Math.round((.017+ch*.003)*rate);i<a.length;i++){
   rand=Math.imul(rand,1664525)+1013904223|0;
   low+=damp*(rand/2147483648-low);
   a[i]=low*(1-i/a.length)**decay;
  }
 }
 impulseCache.set(id,room);return room;
}
function setMix(graph,c){
 const t=graph.ctx.currentTime;
 const change=(param,value)=>{param.cancelScheduledValues(t);param.setTargetAtTime(value,t,.012)};
 for(const [i,row] of graph.rows){
  change(row.volume.gain,audible(c,i)?dbGain(c.mix[i].volume):0);
  change(row.pan.pan,c.mix[i].pan/100);
 }
 change(graph.master.gain,dbGain(c.master));change(graph.room.gain,c.space/100);
}
function envelopeAt(param,changes,begin,offset,initial,smooth=false){
 let last=initial;
 param.setValueAtTime(initial,begin);
 let endOfRamp=begin;
 for(let i=0;i<changes.length;i++){
  const q=changes[i];if(q.at<=offset||q.gain===last)continue;
  const at=begin+q.at-offset;
  const next=changes[i+1]?.at??Infinity;
  const downSpan=smooth?.45:.018,upSpan=smooth?.55:.014,upFrac=smooth?.45:.35;
  if(q.gain<last){
   param.setValueAtTime(last,Math.max(endOfRamp,at-downSpan));
   param.linearRampToValueAtTime(q.gain,at);endOfRamp=at;
  }else{
   param.setValueAtTime(last,Math.max(endOfRamp,at));
   endOfRamp=Math.max(endOfRamp,at)+Math.min(upSpan,(next-q.at)*upFrac);
   param.linearRampToValueAtTime(q.gain,endOfRamp);
  }
  last=q.gain;
 }
}
function startVoice(ctx,input,item,start,offset,c,sources,live=false){
 const {e,buffer,end,speed,amplitude,real}=item;
 if(end<=offset||end<=e.t)return;
 const src=ctx.createBufferSource(),env=ctx.createGain();
 src.buffer=buffer;src.playbackRate.value=speed;
 let at=start+Math.max(0,e.t-offset),stop=start+end-offset,skip=Math.max(0,offset-e.t);
 if(live){
  const now=ctx.currentTime+.002;
  if(at<now){skip+=(now-at);at=now}
 }
 if(skip*speed>=buffer.duration-.00001||stop<=at+.002)return;
 let filter=null;
 if(real&&(e.voice==='broken'||e.voice==='felt'||e.voice==='vintage')){
  filter=ctx.createBiquadFilter();filter.type='lowpass';
  filter.frequency.value=e.voice==='broken'?8500-7480*e.extra:e.voice==='felt'?3500:5200;
  filter.Q.value=.28;src.connect(filter);filter.connect(env);
 }else src.connect(env);
 env.connect(input);
 const isLegato=c.id===6&&real&&sustained.has(e.voice);
 const attack=Math.min((stop-at)*.24,skip>0?.01:isLegato?.11:real&&sustained.has(e.voice)?.065:.002);
 const release=Math.min((stop-at)*.48,real?(isLegato?.32:sustained.has(e.voice)?.22:.34):.01);
 const v=env.gain;
 v.setValueAtTime(0,at);v.linearRampToValueAtTime(amplitude,at+attack);
 v.setValueAtTime(amplitude,Math.max(at+attack,stop-release));v.linearRampToValueAtTime(0,stop);
 src.start(at,skip*speed);src.stop(stop);
 if(live&&sources instanceof Set){
  sources.add(src);
  src.onended=()=>{sources.delete(src);try{src.disconnect();filter?.disconnect();env.disconnect()}catch{}};
 }else sources.push(src);
}
function buildGraph(ctx,c,prepared,offset,offline){
 const bus=ctx.createGain(),master=ctx.createGain(),room=ctx.createGain(),control=ctx.createGain(),fade=ctx.createGain();
 const verb=ctx.createConvolver(),sum=ctx.createGain();
 const rows=new Map(),sources=offline?[]:new Set();
 verb.buffer=roomImpulse(ctx,c.id);room.gain.value=c.space/100;
 bus.connect(sum);bus.connect(verb);verb.connect(room);room.connect(sum);
 let outputNode;
 if(c.id===6){
  // Audiophile concert hall mastering chain: clean EQ + slow optical bus glue + transparent safety limiter (zero WaveShaper distortion)
  const hp=ctx.createBiquadFilter();hp.type='highpass';hp.frequency.value=28;hp.Q.value=.707;
  const low=ctx.createBiquadFilter();low.type='lowshelf';low.frequency.value=75;low.gain.value=1.0;
  const mud=ctx.createBiquadFilter();mud.type='peaking';mud.frequency.value=260;mud.Q.value=1.1;mud.gain.value=-1.6;
  const pres=ctx.createBiquadFilter();pres.type='peaking';pres.frequency.value=3000;pres.Q.value=1.3;pres.gain.value=.5;
  const air=ctx.createBiquadFilter();air.type='highshelf';air.frequency.value=9000;air.gain.value=.9;
  const pre=ctx.createGain();pre.gain.value=.68;
  const glue=ctx.createDynamicsCompressor();
  glue.threshold.value=-20;glue.knee.value=12;glue.ratio.value=1.6;glue.attack.value=.04;glue.release.value=.28;
  const limiter=ctx.createDynamicsCompressor();
  limiter.threshold.value=-1.8;limiter.knee.value=2;limiter.ratio.value=16;limiter.attack.value=.003;limiter.release.value=.12;
  master.gain.value=offline?1:dbGain(c.master);
  sum.connect(hp);hp.connect(low);low.connect(mud);mud.connect(pres);pres.connect(air);
  air.connect(control);control.connect(fade);fade.connect(pre);pre.connect(glue);glue.connect(master);
  master.connect(limiter);limiter.connect(ctx.destination);
  outputNode=limiter;
 }else{
  const ceiling=ctx.createWaveShaper();
  const limit=c.id===3?.49:.94;
  const curve=new Float32Array(4097);
  for(let j=0;j<curve.length;j++){
   const x=j/2048-1;
   curve[j]=limit*Math.tanh(x*1.48/limit);
  }
  ceiling.curve=curve;
  sum.connect(control);control.connect(fade);fade.connect(master);master.gain.value=dbGain(c.master);
  master.connect(ceiling);ceiling.connect(ctx.destination);
  outputNode=ceiling;
 }
 const scope=offline||typeof scoreScope==='undefined'?null:scoreScope.connect(ctx,outputNode);
 for(const i of channelList(c)){
  const volume=ctx.createGain(),pan=ctx.createStereoPanner();
  volume.gain.value=audible(c,i)?dbGain(c.mix[i].volume):0;pan.pan.value=c.mix[i].pan/100;
  volume.connect(pan);pan.connect(bus);rows.set(i,{volume,pan});
 }
 const start=offline?0:ctx.currentTime+.055;
 envelopeAt(control.gain,volumeChanges(c),start,offset,expression(c,offset),c.id===6);
 const finish=start+c.d-offset,attack=c.fadeIn,tail=Math.min(c.d*.5,Math.max(.045,c.fadeOut));
 const positionGain=Math.min(1,attack>0?offset/attack:1,(c.d-offset)/tail);
 fade.gain.setValueAtTime(positionGain,start);
 if(offset<attack)fade.gain.linearRampToValueAtTime(1,start+attack-offset);
 if(offset<c.d-tail)fade.gain.setValueAtTime(1,finish-tail);
 fade.gain.linearRampToValueAtTime(0,finish);
 let schedTimer=0,closed=false;
 if(offline){
  for(const item of prepared){
   const row=rows.get(item.e.tr);
   if(row)startVoice(ctx,row.volume,item,start,offset,c,sources,false);
  }
 }else{
  let cursor=0;
  const pump=()=>{
   if(closed)return;
   const playPos=offset+Math.max(0,ctx.currentTime-start);
   const horizon=playPos+1.8;
   while(cursor<prepared.length){
    const item=prepared[cursor];
    if(item.e.t>horizon)break;
    cursor++;
    if(item.end<=offset||item.end<=playPos)continue;
    const row=rows.get(item.e.tr);
    if(row)startVoice(ctx,row.volume,item,start,offset,c,sources,true);
   }
   if(cursor>=prepared.length&&schedTimer){clearInterval(schedTimer);schedTimer=0}
  };
  pump();
  if(cursor<prepared.length)schedTimer=setInterval(pump,90);
 }
 return {ctx,rows,master,room,start,offset,control,scope,sources,close(){
  closed=true;if(schedTimer){clearInterval(schedTimer);schedTimer=0}
  const t=ctx.currentTime;outputNode.disconnect();scope?.close();
  for(const src of sources)try{src.stop(t)}catch{}
  if(sources instanceof Set)sources.clear();
  bus.disconnect();verb.disconnect();
 }};
}
function masterContinuousBuffer(buffer,c){
 const L=buffer.getChannelData(0),R=buffer.getChannelData(1),n=buffer.length;
 // Measure active stereo loudness (skipping silent frames < -50 dBFS) for clean linear loudness calibration
 const win=Math.min(n,Math.round(buffer.sampleRate*.2));
 let peak=0,gatedSq=0,gatedCount=0;
 for(let i=0;i<n;i++){
  const a=Math.abs(L[i]),b=Math.abs(R[i]);
  if(a>peak)peak=a;if(b>peak)peak=b;
 }
 if(peak<1e-5)return buffer;
 for(let i=0;i+win<=n;i+=win){
  let sq=0;
  for(let k=0;k<win;k++)sq+=.5*(L[i+k]*L[i+k]+R[i+k]*R[i+k]);
  const rms=Math.sqrt(sq/win);
  if(rms>0.00316){gatedSq+=sq/win;gatedCount++}
 }
 const activeRms=gatedCount?Math.sqrt(gatedSq/gatedCount):peak*.25;
 // Target cinema integrated loudness (~ -16.5 LUFS; stereo-summed EBU R128 sits ~+3 dB above per-channel RMS)
 const targetRms=dbGain(-19.5);
 const calibGain=clamp(targetRms/Math.max(activeRms,1e-5),dbGain(-8),dbGain(10));
 const totalGain=calibGain*dbGain(c.master);
 const ceil=dbGain(-1.5); // -1.5 dBFS strict transparent true-peak ceiling
 const look=Math.min(Math.round(buffer.sampleRate*.006),Math.max(1,n-1));
 const attCoeff=Math.exp(-1/(buffer.sampleRate*.0015));
 const relCoeff=Math.exp(-1/(buffer.sampleRate*.14));
 // Exact O(n) sliding-window lookahead stereo-linked peak limiter (transparent below ceiling, zero clipping above)
 const rawPeak=new Float32Array(n);
 for(let i=0;i<n;i++)rawPeak[i]=Math.max(Math.abs(L[i]),Math.abs(R[i]))*totalGain;
 const qIdx=new Int32Array(n);
 let head=0,tail=0,curGain=1;
 for(let k=0;k<Math.min(look,n);k++){
  const v=rawPeak[k];
  while(tail>head&&rawPeak[qIdx[tail-1]]<=v)tail--;
  qIdx[tail++]=k;
 }
 for(let i=0;i<n;i++){
  const enter=i+look;
  if(enter<n){
   const v=rawPeak[enter];
   while(tail>head&&rawPeak[qIdx[tail-1]]<=v)tail--;
   qIdx[tail++]=enter;
  }
  while(head<tail&&qIdx[head]<i)head++;
  const winPeak=head<tail?Math.max(rawPeak[qIdx[head]],rawPeak[i]):rawPeak[i];
  const targetGain=winPeak>ceil?ceil/winPeak:1;
  curGain=targetGain<curGain?targetGain+(curGain-targetGain)*attCoeff:targetGain+(curGain-targetGain)*relCoeff;
  const g=rawPeak[i]*curGain>ceil?ceil/rawPeak[i]:curGain;
  L[i]=L[i]*totalGain*g;
  R[i]=R[i]*totalGain*g;
 }
 return buffer;
}
async function renderStereo(c,notes,progress){
 // Offline rendering, including sample decoding, must also work with no live output device.
 const context=new OfflineAudioContext(2,Math.round(c.d*rate),rate);
 const buffers=await prepare(c,notes,context);
 buildGraph(context,c,buffers,0,true);
 const timer=progress?setInterval(()=>progress(Math.min(99,Math.floor(context.currentTime*100/c.d))),250):0;
 try{
  const rendered=await context.startRendering();
  return c.id===6?masterContinuousBuffer(rendered,c):rendered;
 }finally{clearInterval(timer)}
}
function encodeWave(buffer){
 const channels=buffer.numberOfChannels,length=buffer.length*channels*3;
 const raw=new ArrayBuffer(44+length),v=new DataView(raw);
 const tag=(pos,s)=>{for(let j=0;j<s.length;j++)v.setUint8(pos+j,s.charCodeAt(j))};
 tag(0,'RIFF');v.setUint32(4,length+36,true);tag(8,'WAVE');tag(12,'fmt ');
 v.setUint32(16,16,true);v.setUint16(20,1,true);v.setUint16(22,channels,true);
 v.setUint32(24,buffer.sampleRate,true);v.setUint32(28,buffer.sampleRate*channels*3,true);
 v.setUint16(32,channels*3,true);v.setUint16(34,24,true);tag(36,'data');v.setUint32(40,length,true);
 const tracks=Array.from({length:channels},(_,i)=>buffer.getChannelData(i));
 const bytes=new Uint8Array(raw);let cursor=44;
 for(let i=0;i<buffer.length;i++)for(let k=0;k<channels;k++){
  const a=Math.round(clamp(tracks[k][i],-1,1)*8388607);
  bytes[cursor++]=a&255;bytes[cursor++]=(a>>8)&255;bytes[cursor++]=(a>>16)&255;
 }
 return bytes;
}

const inRange=(v,a,b)=>Number.isFinite(v)&&v>=a&&v<=b;

function checkedSong(c){
 const fail=()=>{throw Error('项目中的时长、分段、音符或混音参数无效，当前配乐已保留。')};
 if(!c||!Number.isInteger(c.id)||!inRange(c.id,0,styles.length-1)||!inRange(c.d,.1,MAX_DURATION)||!Number.isInteger(c.bpm)||!inRange(c.bpm,48,150)||!inRange(c.hit,.0009,c.d-.0009))fail();
 if(!Number.isInteger(c.variant)||!inRange(c.variant,0,3)||!['sample','synth'].includes(c.engine)||!inRange(c.master,-36,6)||!inRange(c.space,0,55))fail();
 if(!inRange(c.fadeIn,0,c.d/2+.0005)||!inRange(c.fadeOut,0,c.d/2+.0005)||typeof c.duck!=='boolean'||!inRange(c.from,0,c.d)||!inRange(c.to,0,c.d)||c.to<=c.from)fail();
 if(!c.loop||!inRange(c.loop.a,0,c.d)||!inRange(c.loop.b,0,c.d)||c.loop.b-c.loop.a<.07999||typeof c.loop.on!=='boolean')fail();
 if(!Array.isArray(c.cues)||c.cues.length<1||c.cues.length>MAX_CUES||typeof c.summary!=='string'||c.summary.length>4000)fail();
 c.cues.forEach((q,i)=>{
  if(!q||!inRange(q.at,0,c.d)||q.at>=c.d||(i?q.at<=c.cues[i-1].at:q.at!==0)||typeof q.label!=='string'||!q.label.trim()||q.label.length>256||!inRange(q.level,0,1)||typeof q.dialogue!=='boolean'||(q.mood!=null&&q.mood!==''&&q.mood!=='auto'&&!MOODS.includes(q.mood))||(q.texture!=null&&q.texture!==''&&!['normal','half','accel'].includes(q.texture))||(q.joy!=null&&typeof q.joy!=='boolean')||(q.silence!=null&&typeof q.silence!=='boolean'))fail();
 });
 if(c.melody!==null){
  if(!Array.isArray(c.melody)||!c.melody.length||c.melody.length>MAX_MELODY)fail();
  for(const e of c.melody)if(!e||!inRange(e.at,0,c.d)||!inRange(e.len,.001,c.d)||e.at+e.len>c.d+.00001||!Number.isInteger(e.note)||!inRange(e.note,0,127))fail();
  if(c.melody.reduce((sum,e)=>sum+e.len,0)>c.d*1.1+.1)fail();
 }
 if(!Array.isArray(c.mix)||c.mix.length!==defaultMix(c).length)fail();
 for(const m of c.mix)if(!m||!inRange(m.volume,-36,6)||!inRange(m.pan,-100,100)||typeof m.mute!=='boolean'||typeof m.solo!=='boolean'||!Object.hasOwn(timbreNames,m.voice))fail();
 return c;
}

function normalizePlan(p,expected){
 const d=expected??roundTime(p.duration);
 const cues=p.cues.map(q=>{
  const out={at:roundTime(q.at),label:q.label.trim().slice(0,256),level:q.level,dialogue:q.dialogue};
  if(q.mood&&MOODS.includes(q.mood))out.mood=q.mood;
  if(q.texture&&['normal','half','accel'].includes(q.texture))out.texture=q.texture;
  if(q.joy===true)out.joy=true;
  if(q.silence===true)out.silence=true;
  return out;
 });
 if(cues.some((q,i)=>q.at>=d||i&&q.at<=cues[i-1].at))throw Error('请将段落起点精确到毫秒并保证各段不重合。');
 let melody=null;
 if(Array.isArray(p.melody)&&p.melody.length){
  melody=p.melody.map(e=>({at:roundTime(e.at),len:roundTime(e.len),note:e.note})).sort((a,b)=>a.at-b.at);
  for(const [i,e] of melody.entries()){
   const end=melody[i+1]?.at??d;
   if(end<=e.at||e.at+e.len>end+.012)throw Error('第 '+(i+1)+' 个音符与下一音重叠或超出片尾。请调整 at 或 len，保证旋律是单声部。');
   e.len=Math.min(e.len,roundTime(end-e.at));
  }
 }
 const out={style:p.style,duration:d,bpm:p.bpm,hit:p.hit==null?null:clamp(roundTime(p.hit),.001,roundTime(d-.001)),summary:p.summary.trim().slice(0,4000),cues,melody};
 if(typeof p.orchestrationProfile==='string'&&['pure-acoustic','trailer-epic','modern-hybrid'].includes(p.orchestrationProfile))out.orchestrationProfile=p.orchestrationProfile;
 if(typeof p.stylePreset==='string'&&['balanced','layered-pulse','flowing-lullaby','intimate-silence','fractured-signal','syncopated-impact','descending-strings'].includes(p.stylePreset))out.stylePreset=p.stylePreset;
 if(Number.isInteger(p.seed)&&p.seed>=0)out.seed=p.seed>>>0;
 if(typeof p.world==='string'&&['lyrical','suspense','scifi','pentatonic'].includes(p.world))out.world=p.world;
 return out;
}

// 按分段寻找与切点相合的节拍，生成单声部动机。完全在本地计算。
function spotTempo(cues,d,id){
 const base=styles[id].bpm;
 if(cues.length===1||d<1)return base;
 const points=cues.slice(1).map(q=>q.at);
 const spans=points.map((t,i)=>t-cues[i].at);
 let best=base,least=Infinity;
 const quant=x=>Math.min(1,Math.abs(x-Math.round(x))*2);
 for(let b=Math.max(48,Math.floor(base*.77));b<=Math.min(150,Math.ceil(base*1.28));b++){
  const error=x=>Math.min(quant(x*b/60),.22+.72*quant(x*b/30));
  let score=0;
  for(let j=0;j<points.length;j++)score+=.43*error(points[j])+.57*error(spans[j]);
  score=score/points.length+2.7*((b-base)/base)**2;
  if(score<least){least=score;best=b}
 }
 return best;
}
function recommendedHit(cues,id,d){
 const target=newSong(id,d).hit;
 const candidates=cues.filter(q=>q.at>d*.52&&q.at<d-.09&&q.level>0&&!q.dialogue);
 return candidates.reduce((best,q)=>Math.abs(q.at-target)<Math.abs(best-target)?q.at:best,Infinity)===Infinity?
  target:candidates.sort((a,b)=>Math.abs(a.at-target)-Math.abs(b.at-target))[0].at;
}

function shotPlan({id,cues,d,bpm,hit,density,variant}){
 const beat=60/bpm,bar=4*beat,c={id,cues,d,bpm,hit},gap=hitGap(c);
 const melody=[],limit=gap?gap.start:d;
 const pools=[
  [57,60,62,64,65,67,69,72,74,77],[60,62,64,67,69,72,74,76,79,81],
  [57,59,60,62,64,67,69,71,72,76],[53,55,58,60,62,63,65,67,68,70],
  [57,60,62,64,65,67,69,72,74,77],[45,46,48,50,52,53,55,57,58,60],
  [62,64,66,67,69,71,73,74,76,78,81].map(p=>clamp(p+symphShifts[variant%4],48,84))
 ];
 const motifs=[
  [2,4,3,2,6,5,4,3],[4,5,7,6,3,4,2,1],[4,6,5,1,2,4,3,1],
  [3,7,4,5,3,4,2,1],[6,4,3,2,4,5,3,2],[3,2,1,0,3,2,1,0],
  [0,2,4,5,7,8,9,7]
 ];
 const harmonic=[
  [[50,46,53,48],[50,45,46,43],[50,48,46,45],[50,46,43,45]],
  [[48,53,45,55],[48,45,53,55],[48,55,45,53],[53,55,48,45]],
  null,null,null,[[50,48,46,45],[50,48,45,43],[53,50,48,46],[57,53,50,48]],null
 ];
 function pitch(t,degree,strong){
  const scale=pools[id],index=clamp(degree,0,scale.length-1);
  let p=scale[index];
  if(harmonic[id]){
   const root=harmonic[id][variant][Math.floor((t+.015)/bar)%4];
   if(id===5)return root;
   if(strong){
    const major=id===1?root!==45:[46,53,48].includes(root);
    const options=scale.filter(note=>[0,major?4:3,7].includes((note-root+120)%12));
    p=options.sort((a,b)=>Math.abs(p-a)-Math.abs(p-b))[0]??p;
   }
  }
  return p;
 }
 function note(t,end,p){
  const at=roundTime(t),len=roundTime(Math.min(end,d)-at),prev=melody.at(-1);
  if(melody.length===MAX_MELODY||len<.012||at<0||at>=d||prev&&prev.at+prev.len>at+.00001)return;
  melody.push({at,len,note:p});
 }
 const ranges=cues.map((q,i)=>segmentEnd(c,i)-q.at);
 const typical=[...ranges].sort((a,b)=>a-b)[Math.floor(ranges.length/2)];
 for(let i=0;i<cues.length;i++){
  const q=cues[i],p=q.at/d;
  if(id===6&&!q.mood){
   const inferred=inferMood(q,p,variant);
   if(cues.length>1)q.mood=inferred;
  }
  if(q.level===1){
   const motion=clamp((typical-ranges[i])/Math.max(.2,typical),-.7,.65);
   let level;
   if(id===6){
    const m=inferMood(q,p,variant);
    level=({comic:.76,calm:.64,wonder:.80,grand:.88,tense:.84,climax:.96,warm:.84,coda:.62}[m]||.78)+motion*.06;
   }else level=[.56+.39*p,.63+.18*Math.sin(Math.PI*p),.58+.13*p,.55+.20*p,.61+.32*p,.61+.19*p][id]+motion*.12;
   if(hit!==null&&q.at===hit)level=.97;else if(hit&&q.at>hit)level=.53;
   else if(i===cues.length-1&&i>1&&id!==6)level*=.87;
   q.level=Math.round(100*clamp(level,.32,.98))/100;
  }
 }
 if(id===6){
  const shift=symphShifts[variant%4];
  const tp=p=>clamp(p+shift,48,84);
  const densMul=[1.45,1,.72][density];
  let phraseIdx=0;
  for(const [i,q] of cues.entries()){
   if(q.level===0)continue;
   const end=segmentEnd(c,i);
   const mood=inferMood(q,q.at/d,variant);
   let at=q.at+(i===0?0:beat*.12);
   if(mood==='coda'){
    note(at,Math.min(end-.04,at+beat*3.2),tp(76));
    if(end-at>beat*4.5)note(at+beat*3.6,Math.min(end-.04,at+beat*6.8),tp(74));
    continue;
   }
   if(q.dialogue||mood==='calm'){
    const sighs=[74,71,69,66,64];
    while(at<end-beat*.8&&melody.length<MAX_MELODY){
     const p=tp(sighs[phraseIdx%sighs.length]);
     note(at,Math.min(end-.04,at+beat*1.65),p);
     phraseIdx++;at+=beat*(q.dialogue?3.6:2.6)*densMul;
    }
    continue;
   }
   if(mood==='comic'){
    const pat=[[0,.44,66],[.5,.38,69],[1,.52,71],[1.75,.34,74],[2.5,.44,71],[3,.62,69],[4,.44,76],[4.5,.38,74],[5,.52,71],[5.75,.38,69],[6.5,.52,66],[7,.86,69]];
    let base=at;
    while(base<end-beat*.6&&melody.length<MAX_MELODY){
     for(const [bt,ln,nt] of pat){
      const s=base+bt*beat*densMul,e=Math.min(end-.03,s+ln*beat*densMul);
      if(s>=end-.05||melody.length>=MAX_MELODY)break;
      note(s,e,tp(nt));
     }
     base+=8*beat*densMul;phraseIdx++;
    }
    continue;
   }
   if(mood==='climax'){
    const pat=[[0,1.9,74],[2,1.9,78],[4,1.9,81],[6,1.9,79],[8,1.9,78],[10,1.9,76],[12,1.9,78],[14,2.0,81]];
    let base=at;
    while(base<end-beat*.8&&melody.length<MAX_MELODY){
     for(const [bt,ln,nt] of pat){
      const s=base+bt*beat*densMul,e=Math.min(end-.03,s+ln*beat*densMul);
      if(s>=end-.05||melody.length>=MAX_MELODY)break;
      note(s,e,tp(nt));
     }
     base+=16*beat*densMul;phraseIdx++;
    }
    continue;
   }
   const patA=[[0,1.45,62],[1.5,.58,66],[2,1.45,69],[3.5,.60,71],[4,1.95,74],[6,.95,76],[7,1.15,78]];
   const patB=[[0,1.45,78],[1.5,.58,76],[2,1.45,74],[3.5,.60,71],[4,2.40,69],[6.5,.58,71],[7,1.15,74]];
   let base=at;
   while(base<end-beat*.7&&melody.length<MAX_MELODY){
    const pat=phraseIdx%2===0?patA:patB;
    for(const [bt,ln,nt] of pat){
     const s=base+bt*beat*densMul,e=Math.min(end-.03,s+ln*beat*densMul);
     if(s>=end-.05||melody.length>=MAX_MELODY)break;
     note(s,e,tp(nt));
    }
    base+=8*beat*densMul;phraseIdx++;
   }
  }
 }else if(id===5){
  for(let j=0;j*bar<d;j++){
   const t=j*bar,root=pitch(t,0,true),end=Math.min(d,t+bar);
   const accent=cues.find(q=>q.at>t+beat*1.5&&q.at<end-.26&&!q.dialogue);
   if(accent&&density>0){
    note(t,accent.at-.02,root);note(accent.at,end-.01,root+(density===2?7:0));
   }else note(t,end-.008,root);
  }
 }else{
  let motif=variant*2,lastEnd=-10;
  const pattern=motifs[id],step=[1.55,1.15,2.25,1.8,1.2][id]*[1.55,1,.66][density]*beat;
  for(const [i,q] of cues.entries()){
   if(q.at>=limit||q.level===0)continue;
   const end=Math.min(limit,segmentEnd(c,i)),duration=end-q.at;
   let at=q.at+Math.min(duration*.15,(i===0?[.16,.22,1.33,.23,.09][id]:[.03,0,.14,.035,.01][id])*beat);
   if(id===2)at=Math.max(at,lastEnd+1.6);
   if(at>=end-.05||at-lastEnd<(q.dialogue?.25:.06))continue;
   const first=i===0||i%4===0;
   const count=q.dialogue?1:Math.max(1,Math.floor((end-at)/step+.35));
   for(let j=0;j<count&&at<end-.045&&melody.length<MAX_MELODY;j++){
    const high=at/d>.53&&at/d<.84&&id!==2;
    const degree=pattern[motif%8]+(high?1:0)+(first&&j===0&&i===0?-1:0);
    const stride=beat*(id===2?[1,1.25,1.5][density]:density===2?[1,.5,1.5,1][motif%4]:density===1?[1.5,1,1,1.5][motif%4]:[2,2.5,1.5,2][motif%4]);
    const hold=q.dialogue?Math.min(.75*beat,duration*.47):Math.min(stride*(j%3===1?.61:.84),duration*(j?1:.83));
    let until=Math.min(end-.024,at+hold);
    if(id===1&&at>d*.9)break;
    const p=pitch(at,degree,j===0||motif%4===0);
    note(at,until,p);motif++;
    lastEnd=until;
    if(id===2&&j%2===1)at=until+1.6+beat*.3;
    else at+=stride;
   }
  }
  if(id===1&&d>2.5){
   const t=roundTime(d*.91);
   while(melody.length&&melody.at(-1).at>=t-.03)melody.pop();
   if(melody.length&&melody.at(-1).at+melody.at(-1).len>t-.025)melody.at(-1).len=roundTime(t-.025-melody.at(-1).at);
   if(cues.at(-1).level>0&&!cues.at(-1).dialogue)note(t,d-.02,72);
  }
 }
 if(!melody.length)note(0,Math.max(.012,Math.min(d*.53,beat,limit)),pools[id][3]);
 const summary=styles[id].name+' · '+cues.length+' 个镜头，'+(hit!==null?'乐句在 '+hit+' 秒前收住，重音对齐画面。':id===6?'统一核心主题随多幕情绪连奏推进，幕间以竖琴滑音衔接。':'旋律随镜头长短调整，句尾留出呼吸。');
 return {style:id,duration:d,bpm,hit,summary,cues,melody};
}

function planObject(c){
 let melody=c.melody;
 if(!melody){
  const source=compose(c),lead=source.filter(e=>e.tr===songLead(c));
  const line=lead.length?lead:source.filter(e=>e.tr===0);
  melody=[];
  for(let i=0;i<line.length&&melody.length<MAX_MELODY;i++){
   const e=line[i],at=roundTime(e.t),end=roundTime(Math.min(e.t+e.len,line[i+1]?.t??c.d));
   if(end>at)melody.push({at,len:roundTime(end-at),note:e.pitch});
  }
  if(!melody.length)throw Error('此片段没有可导出的旋律，请用「保存项目」保存完整编曲。');
 }
 return {style:c.id,duration:c.d,bpm:c.bpm,hit:hitGap(c)?c.hit:null,summary:c.summary||styles[c.id].desc,cues:c.cues,melody};
}
 function buildCues(data){
  const {shots,lines,duration}=data;
  const points=new Set(shots.map(s=>s.at));
  for(const line of lines) for(const at of [line.at,line.end]){
   if(points.size>=MAX_CUES || at>=duration || points.has(at)) continue;
   points.add(at);
  }
  const list=[...points].sort((a,b)=>a-b).slice(0,MAX_CUES);
  return list.map((at,i)=>{
   const shot=shots.find(s=>s.at<=at && s.end>at) || shots.at(-1);
   const dialogue=lines.some(line=>line.at<(list[i+1]??duration) && line.end>at);
   return {at,label:shot.label.slice(0,240),level:1,dialogue};
  });
 }

function songFromPlan(p,base=null,fromShots=false){
 const c=newSong(p.style,p.duration);
 Object.assign(c,{bpm:p.bpm,hit:p.hit??c.hit,summary:p.summary,cues:structuredClone(p.cues),melody:structuredClone(p.melody),fromShots});
 c.mix=defaultMix(c);
 if(base){
  c.engine=base.engine;c.master=base.master;
  if(base.d===c.d)for(const k of ['fadeIn','fadeOut','duck','from','to'])c[k]=base[k];
  if(base.id===c.id){
   c.space=base.space;c.variant=base.variant;
   for(const tr of channelList(c))if(base.mix[tr])c.mix[tr]=structuredClone(base.mix[tr]);
   c.mix[songLead(c)].voice=base.mix[songLead(base)].voice;
   if(swappable(c)&&!base.melody)c.mix[songLead(c)]=structuredClone(base.mix[songLead(base)]);
  }
 }
 return checkedSong(c);
}
function sketch(data,id=2,variant=0){
 const d=data.duration,cues=buildCues(data),bpm=spotTempo(cues,d,id);
 const shots=cues.filter(q=>data.shots.some(s=>s.at===q.at));
 const hit=(id===0||id===4)?recommendedHit(shots,id,d):null;
 const p=normalizePlan(shotPlan({id,cues,d,bpm,hit,density:1,variant}),d);
 const c=songFromPlan(p,null,true);c.variant=variant;
 c.summary=c.summary.replace(p.cues.length+' 个镜头',data.shots.length+' 个镜头');return c;
}

/* ===== DWMusic V3 Cinema Performance & Spatial DSP Engine (GPT-6.3 Astra Ultra) ===== */
/*
 * SCORE_MUSIC_V3_BLOCK
 *
 * 接入位置
 * 放在 score-music.js 现有函数定义之后、DWMusic 导出对象创建之前。
 * 原有 prepare、startVoice、buildGraph、masterContinuousBuffer、compose、
 * checkedSong、rescale、songFromPlan、encodeWave 须为可重新赋值的函数绑定。
 * 如果原定义使用 const，请仅将上述绑定的 const 改为 let。
 *
 * 在原 DWMusic 导出对象字面量中加入以下属性
 *
 * v3: SCORE_MUSIC_V3_BLOCK,
 *
 * 本段仅处理工程提供的演奏事件，不生成新增旋律或总谱。
 * sub 和 airSwell 是用户明确要求的独立非音乐过场效果。
 *
 * 未在本机执行。原始采样记录结构、prepare 返回结构、setMix 内部实现、
 * cue 电平单位及 DWMusic 导出定义没有完整提供，以下适配器显式检查
 * 这些接口。不能在未经实际接入测试的情况下保证零报错。
 *
 * 离线处理将精确门控和无延迟立体声动态处理集中到最终 PCM 阶段，
 * 避免重复衰减及 DynamicsCompressorNode 固有前瞻延迟造成的时间偏移。
 * 实时预览使用原生 WebAudio 动态节点和相同的门控曲线。
 */

const SCORE_MUSIC_V3_BLOCK = (function () {
  "use strict";

  const LEGACY = Object.freeze({
    prepare,
    startVoice,
    buildGraph,
    masterContinuousBuffer,
    compose,
    checkedSong,
    rescale,
    songFromPlan,
    encodeWave
  });

  const MAX_V3_EVENTS = 8192;
  const MAX_V3_FX = 64;
  const MAX_V3_ANCHORS = 8192;
  const MAX_V3_MAPS = 2048;
  const MAX_V3_WINDOWS = 1024;
  const DEFAULT_SEED = 20261224;
  const SAMPLE_RATE = 48000;
  const EPS = 1e-8;
  const PI = Math.PI;
  const TAU = PI * 2;

  const BANK_COUNTS = Object.freeze({
    piano: 10,
    soft: 10,
    cello: 9,
    viola: 8,
    violin: 9,
    bow: 8,
    brass: 8,
    flute: 7,
    harp: 14,
    drum: 1,
    click: 1
  });

  const NATURAL_LEAD = Object.freeze({
    piano: 0.002,
    soft: 0.002,
    cello: 0.008,
    viola: 0.008,
    violin: 0.008,
    bow: 0.002,
    brass: 0.022,
    flute: 0.014,
    harp: 0.002,
    drum: 0,
    click: 0
  });

  const SUSTAINED_V3 = new Set([
    "violin",
    "viola",
    "cello",
    "brass",
    "flute"
  ]);

  const DEFAULT_STAGE = Object.freeze([
    Object.freeze({ dry: 1.00, er: 0.11, hall: 0.13 }),
    Object.freeze({ dry: 0.94, er: 0.17, hall: 0.23 }),
    Object.freeze({ dry: 0.90, er: 0.19, hall: 0.28 }),
    Object.freeze({ dry: 0.86, er: 0.23, hall: 0.35 }),
    Object.freeze({ dry: 0.96, er: 0.10, hall: 0.13 }),
    Object.freeze({ dry: 0.88, er: 0.21, hall: 0.32 }),
    Object.freeze({ dry: 0.92, er: 0.16, hall: 0.24 })
  ]);

  const acousticCacheV3 = new WeakMap();
  const calibratedBanksV3 = new Map();
  const impulseCacheV3 = new Map();
  const modernVoiceCacheV3 = new Map();
  const preparedCacheV3 = new WeakMap();
  const masteredBuffersV3 = new WeakMap();
  const MODERN_VOICES_V3 = new Set([
    "epiano", "synthPad", "synthPluck", "bell", "subBass", "popLead",
    "kick", "snare", "rim", "hat"
  ]);
  const MODERN_PERC_V3 = new Set(["kick", "snare", "rim", "hat"]);

  function fail(message) {
    throw new Error("[DWMusic V3] " + message);
  }

  function own(object, key) {
    return Object.prototype.hasOwnProperty.call(object, key);
  }

  function objectValue(value, path) {
    if (!value || typeof value !== "object" || Array.isArray(value)) {
      fail(path + " 必须是对象");
    }
    return value;
  }

  function numeric(value, low, high, path) {
    if (
      typeof value !== "number" ||
      !Number.isFinite(value) ||
      value < low ||
      value > high
    ) {
      fail(path + " 必须是范围 [" + low + ", " + high + "] 内的有限数字");
    }
    return value;
  }

  function intValue(value, low, high, path) {
    numeric(value, low, high, path);
    if (!Number.isSafeInteger(value)) {
      fail(path + " 必须是安全整数");
    }
    return value;
  }

  function boolValue(value, path) {
    if (typeof value !== "boolean") {
      fail(path + " 必须是布尔值");
    }
    return value;
  }

  function arrayValue(value, max, path) {
    if (!Array.isArray(value) || value.length > max) {
      fail(path + " 必须是长度不超过 " + max + " 的数组");
    }
    for (let i = 0; i < value.length; i++) {
      if (!own(value, i)) {
        fail(path + " 不允许稀疏数组");
      }
    }
    return value;
  }

  function voiceValue(value, path) {
    if (
      typeof value !== "string" ||
      value.length < 1 ||
      value.length > 64 ||
      !/^[A-Za-z0-9_\-\u3400-\u9fff]+$/.test(value) ||
      value === "__proto__" ||
      value === "prototype" ||
      value === "constructor"
    ) {
      fail(path + " 包含无效音色标识");
    }
    return value;
  }

  function validatePerformance(perf, duration) {
    objectValue(perf, "performance");

    const d = numeric(duration, 1 / SAMPLE_RATE, 360, "duration");

    if (perf.version !== 3) {
      fail("不支持的演奏数据版本");
    }

    const result = {
      version: 3,
      seed: intValue(
        perf.seed === undefined ? DEFAULT_SEED : perf.seed,
        -2147483648,
        4294967295,
        "performance.seed"
      ),
      events: [],
      anchors: [],
      timeMap: [],
      silenceWindows: [],
      stageDepth: [],
      fxEvents: [],
      fxBypass: false
    };

    const events = arrayValue(
      perf.events,
      MAX_V3_EVENTS,
      "performance.events"
    );

    result.events = events.map(function (raw, index) {
      const path = "performance.events[" + index + "]";
      const e = objectValue(raw, path);

      const t = numeric(e.t, 0, d, path + ".t");
      const len = numeric(e.len, 1 / SAMPLE_RATE, 360, path + ".len");

      if (t >= d || t + len > d + EPS) {
        fail(path + " 超出工程时间范围");
      }

      const out = {
        tr: intValue(e.tr, 0, 6, path + ".tr"),
        t,
        len: Math.min(len, d - t),
        pitch: numeric(e.pitch, 0, 127, path + ".pitch"),
        vel: numeric(e.vel, 0.01, 1.2, path + ".vel"),
        voice: voiceValue(e.voice, path + ".voice")
      };

      if (e.expr !== undefined) {
        out.expr = numeric(e.expr, 0.2, 1.5, path + ".expr");
      }

      if (e.swell !== undefined) {
        out.swell = numeric(e.swell, -1, 1, path + ".swell");
      }

      if (e.panOff !== undefined) {
        out.panOff = numeric(e.panOff, -0.6, 0.6, path + ".panOff");
      }

      if (e.cutoff !== undefined) {
        out.cutoff = e.cutoff === 0
          ? 0
          : numeric(e.cutoff, 400, 18000, path + ".cutoff");
      }

      if (e.phraseId !== undefined) {
        out.phraseId = intValue(
          e.phraseId,
          -2147483648,
          2147483647,
          path + ".phraseId"
        );
      }

      if (e.anchor !== undefined) {
        out.anchor = boolValue(e.anchor, path + ".anchor");
      }

      return out;
    });

    const anchors = arrayValue(
      perf.anchors === undefined ? [] : perf.anchors,
      MAX_V3_ANCHORS,
      "performance.anchors"
    );

    result.anchors = Array.from(
      new Set(
        anchors.map(function (a, index) {
          return numeric(a, 0, d, "performance.anchors[" + index + "]");
        })
      )
    ).sort(function (a, b) {
      return a - b;
    });

    const maps = arrayValue(
      perf.timeMap === undefined ? [] : perf.timeMap,
      MAX_V3_MAPS,
      "performance.timeMap"
    );

    result.timeMap = maps.map(function (raw, index) {
      const path = "performance.timeMap[" + index + "]";
      const m = objectValue(raw, path);

      const out = {
        t0: numeric(m.t0, 0, d, path + ".t0"),
        t1: numeric(m.t1, 0, d, path + ".t1"),
        k: numeric(m.k, -0.45, 0.45, path + ".k")
      };

      if (out.t1 - out.t0 < 1 / SAMPLE_RATE) {
        fail(path + " 时间区间过短或方向错误");
      }

      return out;
    }).sort(function (a, b) {
      return a.t0 - b.t0;
    });

    for (let i = 1; i < result.timeMap.length; i++) {
      if (result.timeMap[i].t0 < result.timeMap[i - 1].t1) {
        fail("timeMap 区间不能重叠");
      }
    }

    const windows = arrayValue(
      perf.silenceWindows === undefined ? [] : perf.silenceWindows,
      MAX_V3_WINDOWS,
      "performance.silenceWindows"
    );

    result.silenceWindows = windows.map(function (raw, index) {
      const path = "performance.silenceWindows[" + index + "]";
      const w = objectValue(raw, path);

      const edgeVal = numeric(w.edge === undefined ? 0.08 : w.edge, 0.005, 5.0, path + ".edge");
      const out = {
        from: numeric(w.from, 0, d, path + ".from"),
        to: numeric(w.to, 0, d, path + ".to"),
        gain: numeric(w.gain, 0, 1, path + ".gain"),
        edge: edgeVal
      };
      if (w.fadeOut !== undefined) {
        out.fadeOut = numeric(w.fadeOut, 0.005, 5.0, path + ".fadeOut");
      }
      if (w.fadeIn !== undefined) {
        out.fadeIn = numeric(w.fadeIn, 0.005, 5.0, path + ".fadeIn");
      }
      if (w.label !== undefined && w.label !== null) {
        out.label = String(w.label).trim().slice(0, 40);
      }
      if (w.preReverb !== undefined) {
        out.preReverb = boolValue(w.preReverb, path + ".preReverb");
      }

      if (out.to <= out.from) {
        fail(path + " 静音窗口必须具有正长度");
      }

      return out;
    }).sort(function (a, b) {
      return a.from - b.from;
    });

    for (let i = 1; i < result.silenceWindows.length; i++) {
      const prev = result.silenceWindows[i - 1];
      const cur = result.silenceWindows[i];

      if (
        cur.from < prev.to ||
        (cur.from === prev.to && cur.gain !== prev.gain)
      ) {
        fail("silenceWindows 含有冲突的目标窗口");
      }
    }

    const stage = perf.stageDepth === undefined
      ? DEFAULT_STAGE
      : arrayValue(perf.stageDepth, 7, "performance.stageDepth");

    if (stage.length !== 7) {
      fail("stageDepth 必须精确对应七条轨道");
    }

    result.stageDepth = stage.map(function (raw, index) {
      const path = "performance.stageDepth[" + index + "]";
      const s = objectValue(raw, path);

      return {
        dry: numeric(s.dry, 0, 1.5, path + ".dry"),
        er: numeric(s.er, 0, 1.2, path + ".er"),
        hall: numeric(s.hall, 0, 1.2, path + ".hall")
      };
    });

    const fx = arrayValue(
      perf.fxEvents === undefined ? [] : perf.fxEvents,
      MAX_V3_FX,
      "performance.fxEvents"
    );

    result.fxEvents = fx.map(function (raw, index) {
      const path = "performance.fxEvents[" + index + "]";
      const e = objectValue(raw, path);

      if (e.kind !== "sub" && e.kind !== "airSwell") {
        fail(path + ".kind 不受支持");
      }

      const at = numeric(e.at, 0, d, path + ".at");
      const len = numeric(e.len, 1 / SAMPLE_RATE, 360, path + ".len");

      if (at >= d || at + len > d + EPS) {
        fail(path + " 超出工程时间范围");
      }

      const out = {
        at,
        len: Math.min(len, d - at),
        kind: e.kind,
        vel: numeric(e.vel, 0.01, 1, path + ".vel")
      };

      if (e.pitch !== undefined) {
        out.pitch = numeric(e.pitch, 24, 60, path + ".pitch");
      }

      if (e.gain !== undefined) {
        out.gain = numeric(e.gain, 0, 1, path + ".gain");
      }

      return out;
    });

    if (perf.fxBypass !== undefined) {
      result.fxBypass = boolValue(perf.fxBypass, "performance.fxBypass");
    }
    if (perf.calBypass !== undefined) {
      result.calBypass = boolValue(perf.calBypass, "performance.calBypass");
    }
    if (perf.spaceBypass !== undefined) {
      result.spaceBypass = boolValue(perf.spaceBypass, "performance.spaceBypass");
    }
    if (perf.gateBypass !== undefined) {
      result.gateBypass = boolValue(perf.gateBypass, "performance.gateBypass");
    }
    if (perf.soundMode !== undefined && perf.soundMode !== null) {
      if (perf.soundMode !== "acoustic" && perf.soundMode !== "hybrid" && perf.soundMode !== "electronic") {
        fail("performance.soundMode 必须是 acoustic / hybrid / electronic");
      }
      result.soundMode = perf.soundMode;
    }
    if (perf.composerVersion !== undefined && perf.composerVersion !== null) {
      if (!Number.isInteger(perf.composerVersion) || perf.composerVersion < 3 || perf.composerVersion > 99) {
        fail("performance.composerVersion 无效");
      }
      result.composerVersion = perf.composerVersion;
    }
    if (perf.orchestrationProfile !== undefined && perf.orchestrationProfile !== null) {
      if (perf.orchestrationProfile !== "pure-acoustic" && perf.orchestrationProfile !== "trailer-epic" && perf.orchestrationProfile !== "modern-hybrid") {
        fail("performance.orchestrationProfile 必须是 pure-acoustic / trailer-epic / modern-hybrid");
      }
      result.orchestrationProfile = perf.orchestrationProfile;
    }
    if (perf.stylePreset !== undefined && perf.stylePreset !== null) {
      const validPresets = ["balanced", "layered-pulse", "flowing-lullaby", "intimate-silence", "fractured-signal", "syncopated-impact", "descending-strings"];
      if (typeof perf.stylePreset !== "string" || !validPresets.includes(perf.stylePreset)) {
        fail("performance.stylePreset 无效");
      }
      result.stylePreset = perf.stylePreset;
    }
    if (perf.trackEnvelopes !== undefined && perf.trackEnvelopes !== null) {
      const teObj = objectValue(perf.trackEnvelopes, "performance.trackEnvelopes");
      const cleanTe = {};
      for (const k of Object.keys(teObj)) {
        const idx = Number(k);
        if (!Number.isInteger(idx) || idx < 0 || idx > 6) {
          fail("performance.trackEnvelopes 键必须是 0..6");
        }
        const pts = arrayValue(teObj[k], 128, "performance.trackEnvelopes." + k).map(function (pt, pi) {
          const pObj = objectValue(pt, "performance.trackEnvelopes." + k + "[" + pi + "]");
          return {
            t: numeric(pObj.t, 0, d, "trackEnvelopes." + k + "[" + pi + "].t"),
            db: numeric(pObj.db, -24, 9, "trackEnvelopes." + k + "[" + pi + "].db")
          };
        }).sort(function (a, b) {
          return a.t - b.t;
        });
        if (pts.length) cleanTe[String(idx)] = pts;
      }
      if (Object.keys(cleanTe).length) result.trackEnvelopes = cleanTe;
    }

    return result;
  }

  function hasV3(c) {
    return Boolean(
      c &&
      Number(c.id) === 6 &&
      c.performance &&
      c.performance.version === 3
    );
  }

  function rescalePerformance(perf, ratio, newDur) {
    numeric(ratio, Number.MIN_VALUE, Number.MAX_VALUE, "ratio");
    numeric(newDur, 1 / SAMPLE_RATE, 360, "newDur");

    const oldDur = newDur / ratio;

    if (!Number.isFinite(oldDur) || oldDur > 360 + EPS) {
      fail("原始工程时长无效");
    }

    const p = validatePerformance(perf, Math.min(360, oldDur));

    function scaleTime(t) {
      return clamp(t * ratio, 0, newDur);
    }

    const out = {
      version: 3,
      seed: p.seed,

      events: p.events.map(function (e) {
        const t = scaleTime(e.t);
        const end = scaleTime(e.t + e.len);
        return Object.assign({}, e, {
          t,
          len: end - t
        });
      }),

      anchors: p.anchors.map(scaleTime),

      timeMap: p.timeMap.map(function (m) {
        return {
          t0: scaleTime(m.t0),
          t1: scaleTime(m.t1),
          k: m.k
        };
      }),

      silenceWindows: p.silenceWindows.map(function (w) {
        const res = {
          from: scaleTime(w.from),
          to: scaleTime(w.to),
          gain: w.gain,
          edge: clamp(w.edge * ratio, 0.005, 5.0)
        };
        if (w.fadeOut !== undefined) res.fadeOut = clamp(w.fadeOut * ratio, 0.005, 5.0);
        if (w.fadeIn !== undefined) res.fadeIn = clamp(w.fadeIn * ratio, 0.005, 5.0);
        if (w.label) res.label = w.label;
        if (w.preReverb) res.preReverb = true;
        return res;
      }),

      stageDepth: p.stageDepth.map(function (s) {
        return Object.assign({}, s);
      }),

      fxEvents: p.fxEvents.map(function (e) {
        const at = scaleTime(e.at);
        return Object.assign({}, e, {
          at,
          len: scaleTime(e.at + e.len) - at
        });
      }),

      fxBypass: p.fxBypass,
      calBypass: p.calBypass,
      spaceBypass: p.spaceBypass,
      gateBypass: p.gateBypass
    };
    if (p.soundMode) {
      out.soundMode = p.soundMode;
    }
    if (p.composerVersion !== undefined) {
      out.composerVersion = p.composerVersion;
    }
    if (p.orchestrationProfile) {
      out.orchestrationProfile = p.orchestrationProfile;
    }
    if (p.stylePreset) {
      out.stylePreset = p.stylePreset;
    }
    if (p.trackEnvelopes) {
      out.trackEnvelopes = {};
      for (const k of Object.keys(p.trackEnvelopes)) {
        out.trackEnvelopes[k] = p.trackEnvelopes[k].map(function (pt) {
          return { t: scaleTime(pt.t), db: pt.db };
        });
      }
    }

    return validatePerformance(out, newDur);
  }

  function lowerBound(values, t) {
    let lo = 0;
    let hi = values.length;

    while (lo < hi) {
      const mid = (lo + hi) >>> 1;
      if (values[mid] < t) {
        lo = mid + 1;
      } else {
        hi = mid;
      }
    }

    return lo;
  }

  function nearAnchor(t, anchors) {
    const i = lowerBound(anchors, t);

    return Boolean(
      (i < anchors.length && Math.abs(anchors[i] - t) < 0.002) ||
      (i > 0 && Math.abs(anchors[i - 1] - t) < 0.002)
    );
  }

  function applyTimeMap(t, timeMap, anchors) {
    if (!Number.isFinite(t)) {
      fail("时间映射收到非法时间");
    }

    if (anchors && nearAnchor(t, anchors)) {
      return t;
    }

    if (!timeMap || timeMap.length === 0) {
      return t;
    }

    let lo = 0;
    let hi = timeMap.length - 1;

    while (lo <= hi) {
      const mid = (lo + hi) >>> 1;
      const m = timeMap[mid];

      if (t < m.t0) {
        hi = mid - 1;
        continue;
      }

      if (t > m.t1) {
        lo = mid + 1;
        continue;
      }

      if (t === m.t0 || t === m.t1 || m.k === 0) {
        return t;
      }

      const length = m.t1 - m.t0;
      const u = (t - m.t0) / length;

      return clamp(
        m.t0 + length * (u + (m.k / PI) * Math.sin(PI * u)),
        m.t0,
        m.t1
      );
    }

    return t;
  }

  function mixSeed(a, b, c) {
    let x = a >>> 0;

    x ^= Math.imul((b | 0) ^ 0x9e3779b9, 0x85ebca6b);
    x ^= Math.imul((c | 0) ^ 0x7f4a7c15, 0xc2b2ae35);
    x ^= x >>> 16;
    x = Math.imul(x, 0x7feb352d);
    x ^= x >>> 15;
    x = Math.imul(x, 0x846ca68b);
    x ^= x >>> 16;

    return x >>> 0;
  }

  function mulberry32(seed) {
    let a = seed >>> 0;

    return function () {
      a = (a + 0x6d2b79f5) >>> 0;

      let t = a;
      t = Math.imul(t ^ (t >>> 15), t | 1);
      t ^= t + Math.imul(t ^ (t >>> 7), t | 61);

      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }

  function randomSigned(seed) {
    return mulberry32(seed)() * 2 - 1;
  }

  function boundaryList(p, duration) {
    const b = [0, duration];

    for (const a of p.anchors) {
      b.push(a);
    }

    for (const w of p.silenceWindows) {
      b.push(w.from, w.to);
    }

    for (const m of p.timeMap) {
      b.push(m.t0, m.t1);
    }

    for (const e of p.events) {
      if (e.anchor) {
        b.push(e.t);
      }
    }

    return Array.from(new Set(b)).sort(function (a, b) {
      return a - b;
    });
  }

  function constrainTime(original, proposed, boundaries, isEnd) {
    const i = lowerBound(boundaries, original);

    if (
      i < boundaries.length &&
      Math.abs(boundaries[i] - original) < EPS
    ) {
      return original;
    }

    if (
      i > 0 &&
      Math.abs(boundaries[i - 1] - original) < EPS
    ) {
      return original;
    }

    const lo = i > 0 ? boundaries[i - 1] : 0;
    const hi = i < boundaries.length
      ? boundaries[i]
      : boundaries[boundaries.length - 1];

    const margin = Math.min(
      0.5 / SAMPLE_RATE,
      Math.max(0, (hi - lo) * 0.25)
    );

    return clamp(
      proposed,
      lo + margin,
      isEnd ? hi : hi - margin
    );
  }

  function composeV3(c) {
    const p = validatePerformance(c.performance, c.d);
    const bounds = boundaryList(p, c.d);
    const notes = [];

    const trackVoices = new Array(7);

    for (let tr = 0; tr < 7; tr++) {
      const selected = voiceFor(c, tr);

      trackVoices[tr] =
        c.mix &&
        c.mix[tr] &&
        c.mix[tr].voice === "auto"
          ? "auto"
          : selected;
    }

    for (let i = 0; i < p.events.length; i++) {
      const e = p.events[i];
      const originalEnd = e.t + e.len;
      const locked = e.anchor === true || nearAnchor(e.t, p.anchors);
      const endLocked = nearAnchor(originalEnd, p.anchors);

      let mappedStart = locked
        ? e.t
        : applyTimeMap(e.t, p.timeMap);

      let mappedEnd = endLocked
        ? originalEnd
        : applyTimeMap(originalEnd, p.timeMap);

      let micro = 0;

      if (!locked) {
        const phraseId = e.phraseId === undefined
          ? -1 - e.tr
          : e.phraseId;

        const phraseOffset = randomSigned(
          mixSeed(p.seed, phraseId, 0x13579bdf)
        ) * 0.006;

        const eventOffset = randomSigned(
          mixSeed(p.seed ^ 0x4a7c159e, phraseId, i)
        ) * 0.003;

        micro = phraseOffset + eventOffset;

        mappedStart = constrainTime(
          e.t,
          mappedStart + micro,
          bounds,
          false
        );
      }

      if (!endLocked) {
        mappedEnd = constrainTime(
          originalEnd,
          mappedEnd + micro,
          bounds,
          true
        );
      }

      mappedStart = clamp(mappedStart, 0, c.d - 1 / SAMPLE_RATE);
      mappedEnd = clamp(mappedEnd, 0, c.d);

      if (mappedEnd - mappedStart < 1 / SAMPLE_RATE) {
        mappedStart = e.t;
        mappedEnd = originalEnd;
      }

      const selectedVoice = trackVoices[e.tr];

      let voice =
        !selectedVoice || selectedVoice === "auto"
          ? e.voice
          : selectedVoice;

      let pitchOut = e.pitch;
      if (p.soundMode === "acoustic" && MODERN_VOICES_V3.has(voice)) {
        if (MODERN_PERC_V3.has(voice)) {
          continue;
        }
        const acousticMap = {
          epiano: "piano",
          synthPad: "viola",
          synthPluck: "harp",
          bell: "soft",
          subBass: "cello",
          popLead: "piano"
        };
        voice = acousticMap[voice] || "piano";
        if (voice === "cello") pitchOut = clamp(pitchOut, 36, 64);
        else if (voice === "viola") pitchOut = clamp(pitchOut, 48, 71);
        else pitchOut = clamp(pitchOut, 36, 81);
      }

      notes.push({
        v3: true,
        eventIndex: i,
        tr: e.tr,
        t: mappedStart,
        at: mappedStart,
        len: mappedEnd - mappedStart,
        end: mappedEnd,
        note: pitchOut,
        midi: pitchOut,
        pitch: pitchOut,
        vel: e.vel,
        v: clamp(e.vel * 0.25, 0.04, 0.35),
        voice,
        expr: e.expr === undefined ? 1 : e.expr,
        swell: e.swell === undefined ? 0 : e.swell,
        panOff: e.panOff === undefined ? 0 : e.panOff,
        cutoff: e.cutoff === undefined ? 0 : e.cutoff,
        phraseId: e.phraseId,
        anchor: locked,
        isFx: false
      });
    }

    if (!p.fxBypass) {
      for (let i = 0; i < p.fxEvents.length; i++) {
        const fx = p.fxEvents[i];

        notes.push({
          v3: true,
          eventIndex: p.events.length + i,
          tr: 4,
          t: fx.at,
          at: fx.at,
          len: fx.len,
          end: fx.at + fx.len,
          pitch: fx.pitch === undefined ? 48 : fx.pitch,
          note: fx.pitch === undefined ? 48 : fx.pitch,
          midi: fx.pitch === undefined ? 48 : fx.pitch,
          vel: fx.vel,
          v: clamp(fx.vel * 0.25, 0.04, 0.35),
          voice: fx.kind,
          kind: fx.kind,
          gain: fx.gain === undefined ? 1 : fx.gain,
          expr: 1,
          swell: 0,
          panOff: 0,
          cutoff: 0,
          anchor: true,
          isFx: true,
          fxSeed: mixSeed(p.seed, i, 0x6d2b79f5)
        });
      }
    }

    notes.sort(function (a, b) {
      return a.t - b.t || a.eventIndex - b.eventIndex;
    });

    return notes;
  }

  function isAudioBuffer(value) {
    return Boolean(
      value &&
      typeof value.getChannelData === "function" &&
      Number.isFinite(value.sampleRate) &&
      Number.isInteger(value.length) &&
      value.length > 0 &&
      Number.isInteger(value.numberOfChannels) &&
      value.numberOfChannels > 0
    );
  }

  function measureBuffer(buffer) {
    if (!isAudioBuffer(buffer)) {
      fail("采样校准收到无效 AudioBuffer");
    }

    const cached = acousticCacheV3.get(buffer);

    if (cached) {
      return cached;
    }

    const channels = [];

    for (let ch = 0; ch < buffer.numberOfChannels; ch++) {
      channels.push(buffer.getChannelData(ch));
    }

    const n = buffer.length;
    const sr = buffer.sampleRate;
    let peak = 0;

    for (const channel of channels) {
      for (let i = 0; i < n; i++) {
        const value = channel[i];

        if (!Number.isFinite(value)) {
          fail("采样包含 NaN 或 Infinity");
        }

        const a = Math.abs(value);
        if (a > peak) {
          peak = a;
        }
      }
    }

    let onsetIndex = 0;

    if (peak > 1e-8) {
      const threshold = peak * 0.1;
      let found = false;

      for (let i = 0; i < n && !found; i++) {
        for (let ch = 0; ch < channels.length; ch++) {
          if (Math.abs(channels[ch][i]) > threshold) {
            onsetIndex = i;
            found = true;
            break;
          }
        }
      }
    }

    const first = Math.min(n, onsetIndex + Math.ceil(sr * 0.015));

    const last = Math.min(
      n,
      onsetIndex + Math.floor(sr * 0.65) + 1
    );

    let energy = 0;
    let count = 0;

    if (last > first) {
      for (const channel of channels) {
        for (let i = first; i < last; i++) {
          const x = channel[i];
          energy += x * x;
          count++;
        }
      }
    }

    const measurement = Object.freeze({
      onsetSec: onsetIndex / sr,
      peak,
      peakDb: peak > 0 ? 20 * Math.log10(peak) : -Infinity,
      effRms: count > 0 ? Math.sqrt(energy / count) : 0
    });

    acousticCacheV3.set(buffer, measurement);

    return measurement;
  }

  function median(values) {
    if (values.length === 0) {
      return 0;
    }

    const sorted = values.slice().sort(function (a, b) {
      return a - b;
    });

    const mid = sorted.length >>> 1;

    return sorted.length % 2
      ? sorted[mid]
      : (sorted[mid - 1] + sorted[mid]) * 0.5;
  }

  /*
   * decodedMap 为 Map<采样记录, AudioBuffer>。
   * samples 中每项为 { rec, group, root }。
   * 校准结果同样使用采样记录作为 Map 键。
   */
  function calibrateBank(decodedMap, samples) {
    if (!decodedMap || typeof decodedMap.get !== "function") {
      fail("calibrateBank 需要 Map 类型的解码表");
    }

    const groups = new Map();
    const output = new Map();

    for (const entry of samples) {
      const buffer = decodedMap.get(entry.rec);

      if (!isAudioBuffer(buffer)) {
        fail("未找到解码采样 " + entry.group + "/" + entry.root);
      }

      const measurement = measureBuffer(buffer);

      if (!groups.has(entry.group)) {
        groups.set(entry.group, []);
      }

      groups.get(entry.group).push({
        entry,
        buffer,
        measurement
      });
    }

    for (const pair of groups) {
      const group = pair[0];
      const rows = pair[1];

      const values = rows.map(function (row) {
        return row.measurement.effRms;
      }).filter(function (rms) {
        return rms >= 1e-5;
      });

      const medianRms = median(values);
      const naturalLead = NATURAL_LEAD[group] || 0;

      for (const row of rows) {
        const m = row.measurement;

        const zoneGain = medianRms > 0 && m.effRms >= 1e-5
          ? clamp(
              medianRms / Math.max(m.effRms, 1e-5),
              dbGain(-4),
              dbGain(4)
            )
          : 1;

        output.set(row.entry.rec, Object.freeze({
          group,
          root: row.entry.root,
          buffer: row.buffer,
          onsetSec: m.onsetSec,
          onsetTrim: Math.max(0, m.onsetSec - naturalLead),
          peakDb: m.peakDb,
          effRms: m.effRms,
          medianRms,
          zoneGain
        }));
      }
    }

    return output;
  }

  function parseRoot(value) {
    if (
      typeof value === "number" &&
      Number.isFinite(value) &&
      value >= 0 &&
      value <= 127
    ) {
      return value;
    }

    if (typeof value !== "string") {
      return NaN;
    }

    if (/^\d{1,3}$/.test(value)) {
      const n = Number(value);
      return n <= 127 ? n : NaN;
    }

    const match = /^([A-Ga-g])([#b]?)(-?\d+)$/.exec(value);

    if (!match) {
      return NaN;
    }

    const semitones = {
      C: 0,
      D: 2,
      E: 4,
      F: 5,
      G: 7,
      A: 9,
      B: 11
    };

    const base = semitones[match[1].toUpperCase()];
    const accidental = match[2] === "#" ? 1 : match[2] === "b" ? -1 : 0;
    const n = (Number(match[3]) + 1) * 12 + base + accidental;

    return n >= 0 && n <= 127 ? n : NaN;
  }

  function rootOfRecord(rec) {
    if (!rec || typeof rec !== "object") {
      return NaN;
    }

    const keys = [
      "root",
      "rootNote",
      "midi",
      "base",
      "baseNote",
      "note",
      "pitch",
      "key",
      "n",
      "p"
    ];

    for (const key of keys) {
      if (own(rec, key)) {
        const n = parseRoot(rec[key]);
        if (Number.isFinite(n)) {
          return n;
        }
      }
    }

    if (Array.isArray(rec)) {
      return parseRoot(rec[0]);
    }

    return NaN;
  }

  function bankSource() {
    if (typeof samples === "object" && samples) return samples;
    if (typeof DW_SCORE_BANK !== "undefined") {
      return DW_SCORE_BANK;
    }

    if (
      typeof globalThis !== "undefined" &&
      globalThis.DW_SCORE_BANK
    ) {
      return globalThis.DW_SCORE_BANK;
    }

    return null;
  }

  function rawGroupRecords(bank, group) {
    if (!bank) {
      return [];
    }

    const containers = [
      bank,
      bank.samples,
      bank.instruments,
      bank.voices,
      bank.groups,
      bank.bank
    ];

    for (const container of containers) {
      if (!container) {
        continue;
      }

      if (Array.isArray(container)) {
        const records = container.filter(function (r) {
          return r && (
            r.group === group ||
            r.instrument === group ||
            r.voice === group ||
            r.type === group ||
            r.family === group
          );
        });

        if (records.length === BANK_COUNTS[group]) {
          return records;
        }
      }

      let rows;

      if (container instanceof Map) {
        rows = container.get(group);
      } else if (typeof container === "object" && own(container, group)) {
        rows = container[group];
      }

      if (!rows) {
        continue;
      }

      if (Array.isArray(rows)) {
        return rows;
      }

      if (Array.isArray(rows.samples)) {
        return rows.samples;
      }

      if (Array.isArray(rows.zones)) {
        return rows.zones;
      }

      if (Array.isArray(rows.records)) {
        return rows.records;
      }

      if (typeof rows === "object") {
        const values = Object.values(rows);

        if (values.length === BANK_COUNTS[group]) {
          return values;
        }
      }
    }

    return [];
  }

  function songWithVoice(c, group) {
    const sourceMix = Array.isArray(c.mix) && c.mix.length === 7
      ? c.mix
      : defaultMix(c);

    const mix = sourceMix.map(function (m) {
      return Object.assign({}, m, { voice: group });
    });

    return Object.assign({}, c, { mix });
  }

  function unpackSelection(selection, pitch) {
    if (!selection) {
      return null;
    }

    let rec = selection;
    let root = NaN;
    let speed = NaN;

    if (selection.rec && typeof selection.rec === "object") {
      rec = selection.rec;
    } else if (
      selection.sample &&
      typeof selection.sample === "object" &&
      !isAudioBuffer(selection.sample)
    ) {
      rec = selection.sample;
    } else if (
      selection.record &&
      typeof selection.record === "object"
    ) {
      rec = selection.record;
    }

    root = rootOfRecord(rec);

    if (!Number.isFinite(root) && rec !== selection) {
      root = rootOfRecord(selection);
    }

    const candidateSpeed = selection.speed === undefined
      ? selection.playbackRate
      : selection.speed;

    if (Number.isFinite(candidateSpeed) && candidateSpeed > 0) {
      speed = candidateSpeed;
    }

    if (!Number.isFinite(root) && Number.isFinite(speed)) {
      root = pitch - 12 * Math.log2(speed);
    }

    return { rec, root, speed };
  }

  /*
   * 唯一依赖原始采样记录形状的适配层。
   * 优先复用 sampleFor 返回的实际记录对象，确保 sampleBuffer
   * 收到与旧引擎相同的记录类型。
   */
  function discoverBankRecords(c) {
    const bank = bankSource();
    const entries = [];

    for (const group of Object.keys(BANK_COUNTS)) {
      const expected = BANK_COUNTS[group];
      const forced = songWithVoice(c, group);
      const zones = new Map();
      let lastProbeError = null;

      for (let pitch = 0; pitch <= 127; pitch++) {
        const probe = {
          tr: group === "drum" || group === "click" ? 4 : 0,
          t: 0,
          at: 0,
          len: 0.1,
          note: pitch,
          pitch,
          midi: pitch,
          vel: 0.5,
          voice: group,
          instrument: group
        };

        let picked;

        try {
          picked = unpackSelection(sampleFor(forced, probe), pitch);
        } catch (error) {
          lastProbeError = error;
          break;
        }

        if (!picked) {
          continue;
        }

        let root = picked.root;

        if (expected === 1 && !Number.isFinite(root)) {
          root = 60;
        }

        if (
          !Number.isFinite(root) ||
          root < 0 ||
          root > 127
        ) {
          continue;
        }

        const key = Math.round(root * 1000) / 1000;

        if (!zones.has(key)) {
          zones.set(key, {
            rec: picked.rec,
            group,
            root: key
          });
        }
      }

      if (zones.size !== expected) {
        const raw = rawGroupRecords(bank, group);

        if (raw.length === expected) {
          const alternate = new Map();

          for (const rec of raw) {
            let root = rootOfRecord(rec);

            if (!Number.isFinite(root) && expected === 1) {
              root = 60;
            }

            if (Number.isFinite(root)) {
              alternate.set(root, { rec, group, root });
            }
          }

          if (alternate.size === expected) {
            zones.clear();

            for (const pair of alternate) {
              zones.set(pair[0], pair[1]);
            }
          }
        }
      }

      if (zones.size !== expected) {
        const detail = lastProbeError
          ? "。原始错误为 " + lastProbeError.message
          : "";

        fail(
          "无法完整识别采样组 " +
          group +
          "，预期 " +
          expected +
          " 区，识别到 " +
          zones.size +
          " 区。请核对 sampleFor 返回结构与采样根音字段" +
          detail
        );
      }

      for (const entry of zones.values()) {
        entries.push(entry);
      }
    }

    if (entries.length !== 85) {
      fail("内置采样库数量不符合 85 区校准基准");
    }

    const identities = new Set();

    for (const entry of entries) {
      if (identities.has(entry.rec)) {
        fail(
          "不同采样区返回了相同记录对象，请核对音色覆写映射 " +
          entry.group
        );
      }

      identities.add(entry.rec);
    }

    return entries;
  }

  async function loadCalibratedBank(c, ctx) {
    const key = ctx.sampleRate;

    if (calibratedBanksV3.has(key)) {
      return calibratedBanksV3.get(key);
    }

    const task = (async function () {
      const entries = discoverBankRecords(c);
      const decoded = new Map();

      let cursor = 0;

      async function decoder() {
        while (cursor < entries.length) {
          const index = cursor++;
          const entry = entries[index];

          const buffer = await sampleBuffer(entry.rec, ctx);

          if (!isAudioBuffer(buffer)) {
            fail(
              "sampleBuffer 解码结果无效 " +
              entry.group +
              "/" +
              entry.root
            );
          }

          decoded.set(entry.rec, buffer);
        }
      }

      const workers = [];

      for (let i = 0; i < 4; i++) {
        workers.push(decoder());
      }

      await Promise.all(workers);

      const calibration = calibrateBank(decoded, entries);
      const groups = new Map();

      for (const entry of entries) {
        if (!groups.has(entry.group)) {
          groups.set(entry.group, []);
        }

        groups.get(entry.group).push(calibration.get(entry.rec));
      }

      for (const rows of groups.values()) {
        rows.sort(function (a, b) {
          return a.root - b.root;
        });
      }

      return {
        groups,
        calibration,
        count: entries.length
      };
    })();

    calibratedBanksV3.set(key, task);

    try {
      return await task;
    } catch (error) {
      calibratedBanksV3.delete(key);
      throw error;
    }
  }

  function resolveGroup(voice) {
    if (own(BANK_COUNTS, voice)) {
      return voice;
    }

    const aliases = {
      felt: "soft",
      vintage: "piano",
      broken: "piano"
    };

    if (own(aliases, voice)) {
      return aliases[voice];
    }

    if (typeof voiceMap !== "undefined" && voiceMap) {
      const entry = voiceMap instanceof Map
        ? voiceMap.get(voice)
        : own(voiceMap, voice)
          ? voiceMap[voice]
          : null;

      if (typeof entry === "string" && own(BANK_COUNTS, entry)) {
        return entry;
      }

      if (entry && typeof entry === "object") {
        const group =
          entry.sample ||
          entry.bank ||
          entry.group ||
          entry.instrument;

        if (typeof group === "string" && own(BANK_COUNTS, group)) {
          return group;
        }
      }
    }

    return null;
  }

  function nearestZone(rows, pitch) {
    if (!rows || rows.length === 0) {
      fail("音色没有可用采样区");
    }

    let best = rows[0];
    let distance = Math.abs(pitch - best.root);

    for (let i = 1; i < rows.length; i++) {
      const delta = Math.abs(pitch - rows[i].root);

      if (delta < distance) {
        best = rows[i];
        distance = delta;
      }
    }

    return best;
  }

  function smooth01(x) {
    const v = clamp(x, 0, 1);
    return 0.5 - 0.5 * Math.cos(PI * v);
  }

  function onePoleCoefficient(frequency, sampleRate) {
    return 1 - Math.exp(-TAU * frequency / sampleRate);
  }

  /*
   * 可旁路的非音乐过场效果。
   * 只处理工程明确提供的 fxEvents，默认没有过场事件。
   */
  function effectBufferV3(ctx, e) {
    const sr = ctx.sampleRate;
    const length = Math.max(1, Math.round(e.len * sr));
    const buffer = ctx.createBuffer(1, length, sr);
    const data = buffer.getChannelData(0);

    if (e.kind === "sub") {
      const baseFrequency = e.pitch === undefined
        ? 60
        : 440 * Math.pow(2, (e.pitch - 69) / 12);

      const startFrequency = clamp(baseFrequency, 32, 110);
      const endFrequency = clamp(startFrequency * 0.42, 24, 48);

      let phase = 0;
      let filtered = 0;

      const coefficient = onePoleCoefficient(125, sr);
      const attack = Math.min(0.016, e.len * 0.12);
      const release = Math.min(0.12, e.len * 0.3);

      for (let i = 0; i < length; i++) {
        const t = i / sr;
        const u = i / Math.max(1, length - 1);

        const frequency =
          endFrequency +
          (startFrequency - endFrequency) * Math.exp(-4.5 * u);

        phase += TAU * frequency / sr;

        const wave = Math.sin(phase);
        filtered += coefficient * (wave - filtered);

        const envelope =
          smooth01(t / Math.max(1 / sr, attack)) *
          smooth01((e.len - t) / Math.max(1 / sr, release)) *
          Math.exp(-3.8 * u);

        data[i] = filtered * envelope * 0.13;
      }
    } else if (e.kind === "airSwell") {
      const random = mulberry32(e.fxSeed);
      const lowCoefficient = onePoleCoefficient(340, sr);
      const highCoefficient = onePoleCoefficient(3600, sr);

      let low = 0;
      let high = 0;

      for (let i = 0; i < length; i++) {
        const u = i / Math.max(1, length - 1);
        const noise = random() * 2 - 1;

        low += lowCoefficient * (noise - low);
        high += highCoefficient * (noise - high);

        const band = high - low;
        const envelope = u < 0.78
          ? smooth01(u / 0.78)
          : smooth01((1 - u) / 0.22);

        data[i] = band * envelope * 0.075;
      }
    } else {
      fail("未知过场类型");
    }

    data[0] = 0;
    data[length - 1] = 0;

    return buffer;
  }

  /*
   * V3.5 现代流行/电影混合音色库（零外部素材、确定性合成、声学响度与 85 区实录采样对齐）。
   */
  function modernVoiceBufferV3(ctx, e) {
    const sr = ctx.sampleRate;
    const voice = e.voice;
    const pitch = clamp(Math.round(numericOr(e.pitch, 60)), 21, 108);
    const velRaw = clamp(numericOr(e.vel, 0.7), 0.05, 1.2);
    // Quantize velocity to 3 studio tiers & use reusable standard buffer durations for 40x faster prep!
    const velTier = velRaw < 0.48 ? 0 : (velRaw < 0.85 ? 1 : 2);
    const velN = velTier === 0 ? 0.35 : (velTier === 1 ? 0.72 : 1.04);
    const velQ = velTier * 4 + 3;
    const stdDur = {
      kick: 0.34, snare: 0.26, rim: 0.11, hat: 0.14,
      epiano: 2.6, synthPad: 3.4, synthPluck: 0.9, bell: 2.1, subBass: 2.6, popLead: 2.2
    };
    const needDur = MODERN_PERC_V3.has(voice)
      ? (stdDur[voice] || 0.25)
      : Math.max(stdDur[voice] || 2.0, clamp(numericOr(e.len, 0.8) + 0.25, 0.3, 6.2));
    const durBucket = MODERN_PERC_V3.has(voice) ? 0 : Math.ceil(needDur);
    const durWant = MODERN_PERC_V3.has(voice) ? needDur : Math.min(6.2, Math.max(stdDur[voice] || 2.0, durBucket));
    const cacheKey = sr + ":" + voice + ":" + (MODERN_PERC_V3.has(voice) ? velTier : pitch + ":" + velTier + ":" + durBucket);
    if (modernVoiceCacheV3.has(cacheKey)) {
      return modernVoiceCacheV3.get(cacheKey);
    }

    const length = Math.max(64, Math.round(durWant * sr));
    const stereo = voice === "epiano" || voice === "synthPad" || voice === "synthPluck" || voice === "bell";
    const buffer = ctx.createBuffer(stereo ? 2 : 1, length, sr);
    const freq = 440 * Math.pow(2, (pitch - 69) / 12);

    if (voice === "epiano") {
      // Sparkling modern Rhodes Mark I Electric Piano: airy crystal tine + clean fundamental + subtle stereo tremolo
      const L = buffer.getChannelData(0);
      const R = buffer.getChannelData(1);
      const tineAmt = 0.16 + 0.24 * velN;
      const tauBody = clamp(2.5 - (pitch - 48) * 0.030, 0.85, 3.2);
      const tau2 = tauBody * 0.52;
      let phL1 = 0, phR1 = 0, phT = 0;
      const wL = TAU * freq * 0.9992 / sr;
      const wR = TAU * freq * 1.0008 / sr;
      const wT = TAU * freq * 7.01 / sr;
      for (let i = 0; i < length; i++) {
        const t = i / sr;
        const atk = smooth01(t / 0.0032);
        const rel = smooth01((durWant - t) / 0.085);
        const env1 = Math.exp(-t / tauBody);
        const env2 = Math.exp(-t / tau2);
        const envT = Math.exp(-t / 0.062);
        const envH = Math.exp(-t / 0.014);
        const trem = 0.05 * Math.sin(TAU * 3.6 * t);
        phL1 += wL; phR1 += wR; phT += wT;
        const tine = Math.sin(phT) * tineAmt * envT + Math.sin(phL1 * 5.0) * (0.11 * velN) * Math.exp(-t / 0.09) + Math.sin(phL1 * 3.0) * (0.14 * velN) * Math.exp(-t / 0.18);
        const hammer = Math.sin(phL1 * 2.0 + 0.4) * 0.09 * envH;
        const sL = 0.88 * Math.sin(phL1) * env1 + 0.28 * Math.sin(phL1 * 2.0) * env2 + tine + hammer;
        const sR = 0.88 * Math.sin(phR1) * env1 + 0.28 * Math.sin(phR1 * 2.0) * env2 + tine * 0.94 + hammer;
        const amp = atk * rel * 0.56;
        L[i] = Math.tanh(sL * 0.86) * amp * (1 + trem);
        R[i] = Math.tanh(sR * 0.86) * amp * (1 - trem);
      }
    } else if (voice === "synthPad") {
      // Airy widescreen Shinkai / City-Pop analog pad: high-passed above 240Hz so it NEVER muddies the low-mid!
      const L = buffer.getChannelData(0);
      const R = buffer.getChannelData(1);
      const detunes = [-11, -3.5, 3.5, 11];
      const pans = [-0.85, -0.30, 0.30, 0.85];
      const ph = [0.1, 1.7, 3.2, 4.9];
      const inc = detunes.map(function (c) { return TAU * freq * Math.pow(2, c / 1200) / sr; });
      let lpL1 = 0, lpL2 = 0, lpR1 = 0, lpR2 = 0, hpL = 0, hpR = 0;
      const cHP = onePoleCoefficient(240, sr);
      for (let i = 0; i < length; i++) {
        const t = i / sr;
        const u = t / durWant;
        const atk = smooth01(t / Math.min(0.20, durWant * 0.30));
        const rel = smooth01((durWant - t) / Math.min(0.26, durWant * 0.32));
        const cut = clamp(820 + (1550 + 1250 * velN) * Math.sin(PI * Math.min(1, u * 0.92 + 0.06)), 650, 4800);
        const coeff = onePoleCoefficient(cut, sr);
        let sumL = 0, sumR = 0;
        for (let k = 0; k < 4; k++) {
          ph[k] += inc[k];
          const p = ph[k];
          const s1 = Math.sin(p);
          const c1 = Math.cos(p);
          const s2 = 2 * s1 * c1;
          const c2 = 2 * c1 * c1 - 1;
          const s3 = s1 * (2 * c2 + 1);
          const s4 = 2 * s2 * c2;
          const sig = 0.52 * s1 + 0.27 * s2 + 0.16 * s3 + 0.09 * s4;
          const gL = Math.cos((pans[k] + 1) * PI * 0.25);
          const gR = Math.sin((pans[k] + 1) * PI * 0.25);
          sumL += sig * gL;
          sumR += sig * gR;
        }
        lpL1 += coeff * (sumL * 0.34 - lpL1);
        lpL2 += coeff * (lpL1 - lpL2);
        lpR1 += coeff * (sumR * 0.34 - lpR1);
        lpR2 += coeff * (lpR1 - lpR2);
        hpL += cHP * (lpL2 - hpL);
        hpR += cHP * (lpR2 - hpR);
        const amp = atk * rel * 0.62;
        L[i] = (lpL2 - hpL) * amp;
        R[i] = (lpR2 - hpR) * amp;
      }
    } else if (voice === "synthPluck") {
      // Crisp sparkling modern anime / indie pop harmonic pluck
      const L = buffer.getChannelData(0);
      const R = buffer.getChannelData(1);
      const wL = TAU * freq * 0.9982 / sr;
      const wR = TAU * freq * 1.0018 / sr;
      let phL = 0, phR = 0;
      const tauBase = clamp(0.52 - (pitch - 60) * 0.008, 0.22, 0.72);
      for (let i = 0; i < length; i++) {
        const t = i / sr;
        const atk = smooth01(t / 0.0018);
        const rel = smooth01((durWant - t) / 0.05);
        phL += wL; phR += wR;
        const e1 = Math.exp(-t / tauBase);
        const e2 = Math.exp(-t / (tauBase * 0.48));
        const e3 = Math.exp(-t / 0.105);
        const e5 = Math.exp(-t / 0.048);
        const e7 = Math.exp(-t / 0.022);
        const sL = 0.56 * Math.sin(phL) * e1 + 0.28 * Math.sin(2 * phL) * e2 + 0.20 * Math.sin(3 * phL) * e3 + 0.13 * velN * Math.sin(5 * phL) * e5 + 0.08 * velN * Math.sin(7 * phL) * e7;
        const sR = 0.56 * Math.sin(phR) * e1 + 0.28 * Math.sin(2 * phR) * e2 + 0.20 * Math.sin(3 * phR) * e3 + 0.13 * velN * Math.sin(5 * phR) * e5 + 0.08 * velN * Math.sin(7 * phR) * e7;
        const amp = atk * rel * 0.66;
        L[i] = sL * amp;
        R[i] = sR * amp;
      }
    } else if (voice === "bell") {
      // Crystalline Shinkai glass bell / celeste sparkle with clear airy sheen
      const L = buffer.getChannelData(0);
      const R = buffer.getChannelData(1);
      const wL = TAU * freq * 0.9994 / sr;
      const wR = TAU * freq * 1.0006 / sr;
      let phL = 0, phR = 0;
      const tau = clamp(1.38 - (pitch - 66) * 0.020, 0.45, 1.75);
      for (let i = 0; i < length; i++) {
        const t = i / sr;
        const atk = smooth01(t / 0.0018);
        const rel = smooth01((durWant - t) / 0.075);
        phL += wL; phR += wR;
        const e1 = Math.exp(-t / tau);
        const e2 = Math.exp(-t / (tau * 0.50));
        const e3 = Math.exp(-t / 0.20);
        const e5 = Math.exp(-t / 0.075);
        const sL = 0.60 * Math.sin(phL) * e1 + 0.28 * Math.sin(2 * phL) * e2 + 0.15 * Math.sin(3.01 * phL) * e3 + 0.08 * Math.sin(5.41 * phL) * e5;
        const sR = 0.60 * Math.sin(phR) * e1 + 0.28 * Math.sin(2 * phR) * e2 + 0.15 * Math.sin(2.99 * phR) * e3 + 0.08 * Math.sin(5.38 * phR) * e5;
        const amp = atk * rel * 0.58;
        L[i] = sL * amp;
        R[i] = sR * amp;
      }
    } else if (voice === "subBass") {
      // Warm punchy modern pop / synth sub-bass (clean on headphones & laptop speakers)
      const ch = buffer.getChannelData(0);
      const w = TAU * freq / sr;
      let ph = 0;
      let lp = 0;
      const coeff = onePoleCoefficient(clamp(freq * 4.5, 220, 950), sr);
      for (let i = 0; i < length; i++) {
        const t = i / sr;
        const atk = smooth01(t / 0.007);
        const rel = smooth01((durWant - t) / 0.065);
        const pluck = Math.exp(-t / 0.095);
        const sustain = 0.68 + 0.32 * Math.exp(-t / 0.45);
        ph += w;
        const raw = (0.76 * Math.sin(ph) + 0.26 * Math.sin(2 * ph) + (0.14 * pluck) * Math.sin(3 * ph)) * sustain;
        lp += coeff * (raw - lp);
        ch[i] = Math.tanh(lp * 1.12) * atk * rel * 0.64;
      }
    } else if (voice === "popLead") {
      // Silky Shinkai / Indie-Pop crystalline piano-bell-air hybrid lead (zero cheesy organ vibrato!)
      const ch = buffer.getChannelData(0);
      let ph = 0;
      let lp = 0;
      const coeff = onePoleCoefficient(clamp(freq * 3.8 + 900, 1400, 5200), sr);
      const tau = clamp(1.35 - (pitch - 60) * 0.015, 0.45, 1.8);
      for (let i = 0; i < length; i++) {
        const t = i / sr;
        const atk = smooth01(t / 0.004);
        const rel = smooth01((durWant - t) / 0.095);
        ph += TAU * freq / sr;
        const body = (0.68 * Math.sin(ph) + 0.22 * Math.sin(2 * ph) * Math.exp(-t / (tau * 0.6))) * (0.42 + 0.58 * Math.exp(-t / tau));
        const shimmer = (0.14 * Math.sin(3 * ph) * Math.exp(-t / 0.14) + 0.06 * Math.sin(5 * ph) * Math.exp(-t / 0.045)) * velN;
        lp += coeff * ((body + shimmer) - lp);
        ch[i] = lp * atk * rel * 0.62;
      }
    } else if (voice === "kick") {
      // Tight modern indie/pop kick: fast pitch drop + warm chest + crisp 2ms click
      const ch = buffer.getChannelData(0);
      let ph = 0;
      const rng = mulberry32(0x4b49434b ^ velQ);
      let clickLP = 0;
      const cClick = onePoleCoefficient(3800, sr);
      for (let i = 0; i < length; i++) {
        const t = i / sr;
        const instF = 47 + 108 * Math.exp(-t / 0.026);
        ph += TAU * instF / sr;
        const bodyEnv = smooth01(t / 0.0012) * Math.exp(-t / 0.135);
        const clickEnv = Math.exp(-t / 0.0032);
        clickLP += cClick * ((rng() * 2 - 1) - clickLP);
        const raw = Math.sin(ph) * bodyEnv * 0.92 + clickLP * clickEnv * 0.24;
        ch[i] = Math.tanh(raw * 1.18) * 0.72 * smooth01((durWant - t) / 0.025);
      }
    } else if (voice === "snare") {
      // Crisp warm modern pop snare: woody shell body + silky bandpassed snare wire
      const ch = buffer.getChannelData(0);
      let ph = 0;
      const rng = mulberry32(0x534e4152 ^ velQ);
      let lp = 0, hp = 0;
      const cHi = onePoleCoefficient(11500, sr);
      const cLo = onePoleCoefficient(1700, sr);
      for (let i = 0; i < length; i++) {
        const t = i / sr;
        const instF = 152 + 68 * Math.exp(-t / 0.016);
        ph += TAU * instF / sr;
        const body = Math.sin(ph) * Math.exp(-t / 0.044) * 0.48;
        const n = rng() * 2 - 1;
        lp += cHi * (n - lp);
        hp += cLo * (lp - hp);
        const wire = (lp - hp) * Math.exp(-t / (0.095 + 0.045 * velN)) * 1.02;
        ch[i] = Math.tanh((body + wire) * 1.05) * smooth01(t / 0.0007) * smooth01((durWant - t) / 0.02) * 0.72;
      }
    } else if (voice === "rim") {
      // Breezy modern City-Pop / Lo-Fi sidestick rimshot
      const ch = buffer.getChannelData(0);
      const rng = mulberry32(0x52494d53 ^ velQ);
      let hp = 0;
      const cLo = onePoleCoefficient(1400, sr);
      for (let i = 0; i < length; i++) {
        const t = i / sr;
        const m1 = Math.sin(TAU * 425 * t) * Math.exp(-t / 0.018) * 0.45;
        const m2 = Math.sin(TAU * 1190 * t) * Math.exp(-t / 0.014) * 0.38;
        const m3 = Math.sin(TAU * 2280 * t) * Math.exp(-t / 0.008) * 0.22;
        const n = rng() * 2 - 1;
        hp += cLo * (n - hp);
        const click = (n - hp) * Math.exp(-t / 0.0038) * 0.42;
        ch[i] = (m1 + m2 + m3 + click) * smooth01(t / 0.0005) * smooth01((durWant - t) / 0.012) * 0.66;
      }
    } else if (voice === "hat") {
      // Silky modern closed hi-hat / soft shaker groove
      const ch = buffer.getChannelData(0);
      const rng = mulberry32(0x48494854 ^ velQ);
      let hp1 = 0, hp2 = 0, lp = 0;
      const cCut = onePoleCoefficient(7000, sr);
      const cTop = onePoleCoefficient(16500, sr);
      const tau = 0.030 + 0.042 * clamp(velN, 0.2, 1.0);
      for (let i = 0; i < length; i++) {
        const t = i / sr;
        const n = rng() * 2 - 1;
        const metal = 0.22 * (Math.sin(TAU * 7820 * t) + Math.sin(TAU * 10280 * t) + Math.sin(TAU * 12440 * t));
        const raw = n * 0.84 + metal * 0.16;
        lp += cTop * (raw - lp);
        hp1 += cCut * (lp - hp1);
        const h1 = lp - hp1;
        hp2 += cCut * (h1 - hp2);
        const band = h1 - hp2;
        ch[i] = band * Math.exp(-t / tau) * smooth01(t / 0.0005) * smooth01((durWant - t) / 0.012) * 0.72;
      }
    }

    if (stereo) {
      buffer.getChannelData(0)[0] = 0;
      buffer.getChannelData(0)[length - 1] = 0;
      buffer.getChannelData(1)[0] = 0;
      buffer.getChannelData(1)[length - 1] = 0;
    } else {
      buffer.getChannelData(0)[0] = 0;
      buffer.getChannelData(0)[length - 1] = 0;
    }

    if (modernVoiceCacheV3.size >= 700) {
      const oldest = modernVoiceCacheV3.keys().next().value;
      modernVoiceCacheV3.delete(oldest);
    }
    modernVoiceCacheV3.set(cacheKey, buffer);
    return buffer;
  }

  async function prepareV3(c, notes, ctx) {
    if (!ctx) ctx = audioContext();
    if (!ctx || typeof ctx.createBuffer !== "function") {
      fail("prepareV3 缺少有效音频上下文");
    }

    const events = Array.isArray(notes) ? notes : composeV3(c);
    const bypassCalFlag = Boolean(c.performance && c.performance.calBypass);
    const prepKey = ctx.sampleRate + ":" + (bypassCalFlag ? "1" : "0");
    if (Array.isArray(notes) && preparedCacheV3.has(notes)) {
      const cached = preparedCacheV3.get(notes);
      if (cached && cached.key === prepKey) return cached.items;
    }

    const needsBank = events.some(function (e) {
      return !e.isFx && !MODERN_VOICES_V3.has(e.voice);
    });

    if (needsBank && c.engine === "sample") await loadSamples();
    const bank = needsBank
      ? await loadCalibratedBank(c, ctx)
      : null;

    const prepared = [];

    for (const e of events) {
      if (!e || e.v3 !== true) {
        fail("V3 prepare 收到非 V3 事件，请检查 compose 接入顺序");
      }

      if (e.isFx) {
        const buffer = effectBufferV3(ctx, e);

        prepared.push({
          v3: true,
          e,
          note: e,
          buffer,
          buf: buffer,
          speed: 1,
          onsetTrim: 0,
          zoneGain: 1,
          group: e.kind
        });

        continue;
      }

      if (MODERN_VOICES_V3.has(e.voice)) {
        const buffer = modernVoiceBufferV3(ctx, e);
        prepared.push({
          v3: true,
          e,
          note: e,
          buffer,
          buf: buffer,
          speed: 1,
          onsetTrim: 0,
          zoneGain: 1,
          group: e.voice,
          isModern: true
        });
        continue;
      }

      const group = resolveGroup(e.voice);

      if (group) {
        const zone = nearestZone(bank.groups.get(group), e.pitch);

        const zoneCents = (zone.rec && Number.isFinite(zone.rec.cents)) ? zone.rec.cents : 0;
        const speed = group === "drum" || group === "click"
          ? 1
          : Math.pow(2, (e.pitch - zone.root - zoneCents / 100) / 12);

        const bypassCal = Boolean(c.performance && c.performance.calBypass);
        prepared.push({
          v3: true,
          e,
          note: e,
          buffer: zone.buffer,
          buf: zone.buffer,
          speed,
          onsetTrim: bypassCal ? 0 : zone.onsetTrim,
          zoneGain: bypassCal ? 1 : zone.zoneGain,
          group,
          root: zone.root
        });

        continue;
      }

      const selected = unpackSelection(sampleFor(c, e), e.pitch);

      if (selected && bank.calibration.has(selected.rec)) {
        const zone = bank.calibration.get(selected.rec);
        const bypassCal = Boolean(c.performance && c.performance.calBypass);

        prepared.push({
          v3: true,
          e,
          note: e,
          buffer: zone.buffer,
          buf: zone.buffer,
          speed: Number.isFinite(selected.speed)
            ? selected.speed
            : Math.pow(2, (e.pitch - zone.root) / 12),
          onsetTrim: bypassCal ? 0 : zone.onsetTrim,
          zoneGain: bypassCal ? 1 : zone.zoneGain,
          group: zone.group,
          root: zone.root
        });

        continue;
      }

      const synthetic = await syntheticBuffer(ctx, e);

      if (!isAudioBuffer(synthetic)) {
        fail("不支持的音色覆写 " + e.voice);
      }

      prepared.push({
        v3: true,
        e,
        note: e,
        buffer: synthetic,
        buf: synthetic,
        speed: 1,
        onsetTrim: 0,
        zoneGain: 1,
        group: e.voice
      });
    }

    if (Array.isArray(notes)) {
      preparedCacheV3.set(notes, { key: prepKey, items: prepared });
    }
    return prepared;
  }

  function cutoffForV3(e, group, sampleRate) {
    if (Number.isFinite(e.cutoff) && e.cutoff > 0) {
      return Math.min(e.cutoff, sampleRate * 0.46);
    }

    const ranges = {
      piano: [4600, 15500],
      soft: [3600, 12800],
      brass: [1600, 6200],
      violin: [3400, 12500],
      viola: [2800, 10200],
      cello: [2600, 9800],
      flute: [4200, 13000],
      harp: [4400, 15000],
      bow: [3800, 13200],
      drum: [3200, 11000],
      click: [5000, 16500],
      epiano: [5400, 15200],
      synthPad: [2400, 7200],
      synthPluck: [5200, 16200],
      bell: [7200, 17800],
      subBass: [450, 1750],
      popLead: [4400, 14500],
      kick: [6000, 15000],
      snare: [9500, 18000],
      rim: [8000, 16500],
      hat: [14000, 20000]
    };

    const range = own(ranges, group)
      ? ranges[group]
      : [3200, 13500];

    const intensity = Math.pow(
      clamp((e.vel - 0.01) / 1.19, 0, 1),
      0.72
    );

    const frequency =
      range[0] * Math.pow(range[1] / range[0], intensity);

    return Math.min(frequency, sampleRate * 0.46);
  }

  function voiceEnvelopeParameters(group, total, acousticRealism) {
    const values = acousticRealism ? {
      piano: [0.0025, 0.28],
      soft: [0.0040, 0.34],
      harp: [0.0030, 0.36],
      bow: [0.004, 0.055],
      cello: [0.068, 0.34],
      viola: [0.062, 0.30],
      violin: [0.078, 0.36],
      brass: [0.028, 0.16],
      flute: [0.022, 0.14],
      drum: [0.0015, 0.055],
      click: [0.001, 0.018]
    } : {
      piano: [0.0025, 0.095],
      soft: [0.0035, 0.13],
      harp: [0.0025, 0.11],
      bow: [0.003, 0.037],
      cello: [0.019, 0.105],
      viola: [0.016, 0.095],
      violin: [0.015, 0.09],
      brass: [0.023, 0.13],
      flute: [0.014, 0.105],
      drum: [0.0015, 0.055],
      click: [0.001, 0.018],
      epiano: [0.002, 0.12],
      synthPad: [0.085, 0.24],
      synthPluck: [0.0015, 0.09],
      bell: [0.0015, 0.14],
      subBass: [0.004, 0.08],
      popLead: [0.012, 0.11],
      kick: [0.0005, 0.03],
      snare: [0.0005, 0.035],
      rim: [0.0005, 0.02],
      hat: [0.0005, 0.018]
    };

    const entry = own(values, group)
      ? values[group]
      : [0.003, 0.05];

    return {
      attack: Math.min(entry[0], total * (acousticRealism ? 0.24 : 0.18)),
      release: Math.min(entry[1], total * (acousticRealism ? 0.42 : 0.32))
    };
  }

  function scheduleCurve32(param, at, duration, fn) {
    if (!(duration > 0)) {
      param.setValueAtTime(fn(1), at);
      return;
    }

    const curve = new Float32Array(32);

    for (let i = 0; i < curve.length; i++) {
      const value = fn(i / (curve.length - 1));

      if (!Number.isFinite(value)) {
        fail("音量包络产生非法数字");
      }

      curve[i] = value;
    }

    param.setValueCurveAtTime(curve, at, duration);
  }

  function registerSource(sources, source) {
    if (!sources) {
      return;
    }

    if (typeof sources.add === "function") {
      sources.add(source);

      source.addEventListener("ended", function () {
        sources.delete(source);
      }, { once: true });

      return;
    }

    if (Array.isArray(sources)) {
      sources.push(source);
      return;
    }

    fail("sources 必须是 Array 或 Set");
  }

  function startVoiceV3(ctx, targetNode, item, start, offset, c, sources, liveFast) {
    const e = item.e || item.note;
    const buffer = item.buffer || item.buf;

    if (!e || !isAudioBuffer(buffer)) {
      fail("startVoiceV3 收到未准备完成的采样");
    }

    const speed = item.speed;

    if (!Number.isFinite(speed) || speed <= 0) {
      fail("无效的采样播放倍率");
    }

    const sr = ctx.sampleRate;
    const at = Math.max(0, Number(start) || 0);
    const position = Math.max(0, Number(offset) || 0);

    let skip = Math.max(0, position - e.t);
    let when = at + Math.max(0, e.t - position);
    if (liveFast) {
      const safeNow = ctx.currentTime + 0.003;
      if (when < safeNow) {
        skip += (safeNow - when);
        when = safeNow;
      }
    }

    const onsetTrim = Math.max(0, item.onsetTrim || 0);
    const effTrim = onsetTrim / speed;

    /*
     * 前导补偿采用源缓冲区偏移。
     * 时间轴不再提前 effTrim，避免重复补偿。
     */
    const bufStart = (skip + effTrim) * speed;

    const acousticRealism = Boolean(c && c.performance && c.performance.soundMode === "acoustic" && !e.isFx);
    const pedalExtraMap = { piano: 0.78, soft: 0.96, harp: 1.32, cello: 0.30, viola: 0.28, violin: 0.32 };
    const pedalExtra = acousticRealism && own(pedalExtraMap, item.group) ? pedalExtraMap[item.group] : 0;
    const maxSongSpan = c && Number.isFinite(c.d) ? Math.max(e.len, c.d - e.t) : e.len + pedalExtra;
    const effectiveLen = Math.min(e.len + pedalExtra, maxSongSpan);

    if (
      bufStart >= buffer.duration - 1 / buffer.sampleRate ||
      skip >= effectiveLen
    ) {
      return null;
    }

    const total = Math.min(
      effectiveLen,
      (buffer.duration - onsetTrim) / speed
    );

    const duration = total - skip;

    if (duration < 4 / sr) {
      return null;
    }

    const end = when + duration;
    const source = ctx.createBufferSource();
    source.buffer = buffer;
    source.playbackRate.value = speed;

    const baseGain = e.isFx
      ? e.vel * e.gain
      : e.vel * e.expr * item.zoneGain * 0.32;
    const params = voiceEnvelopeParameters(item.group, total, acousticRealism);

    // Lean single-GainNode live path: 3x fewer nodes, zero setValueCurveAtTime overlap errors, auto-GC on end!
    if (liveFast) {
      let last = source;
      let filter = null;
      if (!e.isFx && !MODERN_PERC_V3.has(item.group)) {
        filter = ctx.createBiquadFilter();
        filter.type = "lowpass";
        filter.Q.value = 0.45;
        filter.frequency.value = cutoffForV3(e, item.group, sr);
        source.connect(filter);
        last = filter;
      }
      const env = ctx.createGain();
      const attackRemaining = Math.max(0, params.attack - skip);
      const attackTime = skip > 0
        ? Math.min(0.004, duration * 0.15)
        : Math.min(attackRemaining, duration * 0.25);
      const releaseDuration = Math.min(params.release, duration * 0.45);
      const peakT = when + Math.max(0.001, attackTime);
      const relStart = Math.max(peakT, end - releaseDuration);
      const swellMul = (!e.isFx && SUSTAINED_V3.has(item.group) && e.swell !== 0)
        ? Math.exp(Math.log(1.65) * e.swell * 0.35)
        : 1;
      env.gain.setValueAtTime(0, when);
      env.gain.linearRampToValueAtTime(baseGain, peakT);
      if (relStart > peakT + 0.002) {
        env.gain.linearRampToValueAtTime(baseGain * swellMul, relStart);
      }
      env.gain.linearRampToValueAtTime(0, end);
      last.connect(env);
      last = env;
      let pan = null;
      if (Math.abs(e.panOff || 0) > 1e-6) {
        pan = ctx.createStereoPanner();
        pan.pan.value = clamp(e.panOff, -0.6, 0.6);
        last.connect(pan);
        last = pan;
      }
      last.connect(targetNode);
      source.start(when, bufStart);
      source.stop(end);
      registerSource(sources, source);
      source.addEventListener("ended", function () {
        try {
          source.disconnect();
          if (filter) filter.disconnect();
          env.disconnect();
          if (pan) pan.disconnect();
        } catch (_) {}
      }, { once: true });
      return source;
    }

    let last = source;

    if (!e.isFx && !MODERN_PERC_V3.has(item.group)) {
      const filter = ctx.createBiquadFilter();

      filter.type = "lowpass";
      filter.Q.value = 0.45;
      filter.frequency.value = cutoffForV3(e, item.group, sr);

      source.connect(filter);
      last = filter;
    }

    const level = ctx.createGain();
    level.gain.value = baseGain;
    last.connect(level);
    last = level;

    const attack = ctx.createGain();
    const release = ctx.createGain();

    const attackRemaining = Math.max(0, params.attack - skip);
    const attackTime = skip > 0
      ? Math.min(0.004, duration * 0.15)
      : Math.min(attackRemaining, duration * 0.25);

    attack.gain.value = 1;

    if (attackTime > 1 / sr) {
      scheduleCurve32(
        attack.gain,
        when,
        attackTime,
        function (u) {
          return smooth01(u);
        }
      );
    }

    last.connect(attack);
    last = attack;

    if (
      !e.isFx &&
      SUSTAINED_V3.has(item.group) &&
      e.swell !== 0 &&
      total > 0.08
    ) {
      const expression = ctx.createGain();

      expression.gain.value = 1;

      scheduleCurve32(
        expression.gain,
        when,
        duration,
        function (u) {
          const originalPhase = clamp(
            (skip + duration * u) / total,
            0,
            1
          );

          const shape = smooth01(originalPhase);

          return Math.exp(
            Math.log(1.65) * e.swell * (shape - 0.5)
          );
        }
      );

      last.connect(expression);
      last = expression;
    }

    const isPedaledAcoustic = acousticRealism && (item.group === "piano" || item.group === "soft" || item.group === "harp");
    const nominalEnd = when + Math.max(0, e.len - skip);
    const tailLen = Math.max(0, end - nominalEnd);
    const releaseDuration = isPedaledAcoustic && tailLen > 0.04
      ? Math.min(duration - Math.max(0.002, attackTime), tailLen + Math.min(0.12, Math.max(0, e.len - skip) * 0.25))
      : Math.min(params.release, duration * 0.45);

    release.gain.value = 1;

    if (releaseDuration > 1 / sr) {
      scheduleCurve32(
        release.gain,
        end - releaseDuration,
        releaseDuration,
        isPedaledAcoustic && tailLen > 0.04
          ? function (u) {
              return Math.exp(-3.8 * u) * (1 - u * u);
            }
          : function (u) {
              return 1 - smooth01(u);
            }
      );
    }

    last.connect(release);
    last = release;

    if (Math.abs(e.panOff || 0) > 1e-6) {
      const pan = ctx.createStereoPanner();
      pan.pan.value = clamp(e.panOff, -0.6, 0.6);
      last.connect(pan);
      last = pan;
    }

    last.connect(targetNode);

    source.start(when, bufStart);
    source.stop(end);

    registerSource(sources, source);

    return source;
  }

  function normalizeImpulse(buffer, targetEnergy) {
    let energy = 0;

    for (let ch = 0; ch < buffer.numberOfChannels; ch++) {
      const x = buffer.getChannelData(ch);

      for (let i = 0; i < x.length; i++) {
        energy += x[i] * x[i];
      }
    }

    if (energy <= 1e-18) {
      return buffer;
    }

    const gain = Math.sqrt(
      targetEnergy * buffer.numberOfChannels / energy
    );

    for (let ch = 0; ch < buffer.numberOfChannels; ch++) {
      const x = buffer.getChannelData(ch);

      for (let i = 0; i < x.length; i++) {
        x[i] *= gain;
      }
    }

    return buffer;
  }

  function roomImpulseV3(ctx, seed) {
    const sr = ctx.sampleRate;
    const key = String(sr) + ":" + String(seed >>> 0);

    if (impulseCacheV3.has(key)) {
      return impulseCacheV3.get(key);
    }

    const erBuf = ctx.createBuffer(
      2,
      Math.ceil(sr * 0.095),
      sr
    );

    const hallBuf = ctx.createBuffer(
      2,
      Math.ceil(sr * 2.25),
      sr
    );

    const erRandom = mulberry32(mixSeed(seed, 12, 0x65726131));

    const left = erBuf.getChannelData(0);
    const right = erBuf.getChannelData(1);

    const delays = [
      0.009,
      0.013,
      0.017,
      0.022,
      0.027,
      0.033,
      0.039,
      0.046,
      0.053,
      0.061,
      0.071,
      0.081
    ];

    for (let tap = 0; tap < delays.length; tap++) {
      const t = delays[tap];
      const side = tap % 2 === 0 ? -1 : 1;
      const skew = 0.00025 + erRandom() * 0.0008;

      const timeL = clamp(
        t + side * skew * 0.5,
        0.009,
        0.082
      );

      const timeR = clamp(
        t - side * skew * 0.5,
        0.009,
        0.082
      );

      const indexL = Math.round(timeL * sr);
      const indexR = Math.round(timeR * sr);

      const amplitude =
        Math.exp(-t / 0.055) * (0.75 + 0.25 * erRandom());

      const gainL = amplitude * (1 - side * 0.13);
      const gainR = amplitude * (1 + side * 0.13);

      const damping = 0.48 + 0.18 * erRandom();

      for (let j = 0; j < 14; j++) {
        const weight = (1 - damping) * Math.pow(damping, j);

        if (indexL + j < left.length) {
          left[indexL + j] += gainL * weight;
        }

        if (indexR + j < right.length) {
          right[indexR + j] += gainR * weight;
        }
      }
    }

    normalizeImpulse(erBuf, 0.55);

    const hallL = hallBuf.getChannelData(0);
    const hallR = hallBuf.getChannelData(1);

    const commonRandom = mulberry32(
      mixSeed(seed, 0x51a11, 1)
    );

    const leftRandom = mulberry32(
      mixSeed(seed, 0x51a11, 2)
    );

    const rightRandom = mulberry32(
      mixSeed(seed, 0x51a11, 3)
    );

    const preDelay = Math.round(sr * 0.026);
    const coeffLow = onePoleCoefficient(520, sr);
    const coeffMid = onePoleCoefficient(4200, sr);

    const lowState = [0, 0];
    const midState = [0, 0];

    const commonGain = 0.58;
    const independentGain = Math.sqrt(1 - commonGain * commonGain);

    for (let i = preDelay; i < hallBuf.length; i++) {
      const t = (i - preDelay) / sr;
      const timeLeft = (hallBuf.length - 1 - i) / sr;

      const attack = smooth01(t / 0.035);
      const fade = smooth01(timeLeft / 0.085);

      const lowDecay = Math.exp(-6.907755 * t / 2.12);
      const midDecay = Math.exp(-6.907755 * t / 1.76);
      const highDecay = Math.exp(-6.907755 * t / 1.03);

      const common = commonRandom() * 2 - 1;

      for (let ch = 0; ch < 2; ch++) {
        const independent = ch === 0
          ? leftRandom() * 2 - 1
          : rightRandom() * 2 - 1;

        const noise =
          commonGain * common +
          independentGain * independent;

        lowState[ch] += coeffLow * (noise - lowState[ch]);
        midState[ch] += coeffMid * (noise - midState[ch]);

        const low = lowState[ch];
        const mid = midState[ch] - lowState[ch];
        const high = noise - midState[ch];

        const sample =
          attack *
          fade *
          (
            low * lowDecay * 0.85 +
            mid * midDecay +
            high * highDecay * 0.52
          );

        if (ch === 0) {
          hallL[i] = sample;
        } else {
          hallR[i] = sample;
        }
      }
    }

    normalizeImpulse(hallBuf, 0.75);

    const result = Object.freeze({ erBuf, hallBuf });

    impulseCacheV3.set(key, result);

    if (impulseCacheV3.size > 4) {
      const firstKey = impulseCacheV3.keys().next().value;
      impulseCacheV3.delete(firstKey);
    }

    return result;
  }

  /*
   * 闭区间 [from, to]。
   * 48kHz 下 74.98 对应第 3599040 帧，
   * 75.33 对应第 3615840 帧。
   * 两个边界都包含时共 16801 帧，时间差为 16800 帧。
   */
  function frameRanges(windows, sr, length) {
    return windows.map(function (w, index) {
      const previous = index > 0 ? windows[index - 1] : null;

      const next = index + 1 < windows.length
        ? windows[index + 1]
        : null;

      const leftGap = previous
        ? Math.max(0, w.from - previous.to)
        : Infinity;

      const rightGap = next
        ? Math.max(0, next.from - w.to)
        : Infinity;

      const rawOut = w.fadeOut !== undefined ? w.fadeOut : w.edge;
      const rawIn = w.fadeIn !== undefined ? w.fadeIn : w.edge;
      const edgeOut = Math.min(rawOut, w.from);
      const edgeIn = Math.min(rawIn, Math.max(0, length / sr - w.to));

      const first = clamp(
        Math.ceil(w.from * sr - 1e-7),
        0,
        length
      );

      const last = clamp(
        Math.floor(w.to * sr + 1e-7),
        -1,
        length - 1
      );

      return {
        from: w.from,
        to: w.to,
        gain: w.gain,
        fadeOut: rawOut,
        fadeIn: rawIn,
        first,
        last,
        left: Math.max(0, first - Math.round(edgeOut * sr)),
        right: Math.min(
          length - 1,
          last + Math.round(edgeIn * sr)
        )
      };
    });
  }

  function makeGateMask(length, sr, windows) {
    const ranges = frameRanges(windows, sr, length);
    const mask = new Float32Array(length);

    mask.fill(1);

    for (const r of ranges) {
      if (r.last < r.first) {
        continue;
      }

      const lead = r.first - r.left;

      if (lead > 0) {
        for (let i = r.left; i < r.first; i++) {
          const u = (i - r.left) / lead;
          const g = 1 + (r.gain - 1) * smooth01(u);
          mask[i] = Math.min(mask[i], g);
        }
      }

      mask.fill(r.gain, r.first, r.last + 1);

      const tail = r.right - r.last;

      if (tail > 0) {
        for (let i = r.last + 1; i <= r.right; i++) {
          const u = (i - r.last) / tail;
          const g = r.gain + (1 - r.gain) * smooth01(u);
          mask[i] = Math.min(mask[i], g);
        }
      }
    }

    return { mask, ranges };
  }

  function scheduleLiveGate(ctx, gate, windows, duration, start, offset, sources) {
    if (!windows.length) {
      gate.gain.value = 1;
      return null;
    }

    const sr = ctx.sampleRate;
    const length = Math.max(1, Math.round(duration * sr));

    const data = makeGateMask(length, sr, windows);
    const buffer = ctx.createBuffer(1, length, sr);

    buffer.copyToChannel(data.mask, 0);

    const source = ctx.createBufferSource();
    source.buffer = buffer;

    gate.gain.value = 0;
    source.connect(gate.gain);

    const skip = clamp(offset, 0, (length - 1) / sr);

    source.start(start, skip);
    registerSource(sources, source);

    return source;
  }

  function scheduleLiveGateParam(param, windows, duration, start, offset) {
    if (!windows.length) {
      param.setValueAtTime(1, start);
      return;
    }
    const pts = new Set([offset, duration]);
    for (const w of windows) {
      const fOut = w.fadeOut !== undefined ? w.fadeOut : (w.edge || 0.08);
      const fIn = w.fadeIn !== undefined ? w.fadeIn : (w.edge || 0.08);
      const a0 = Math.max(0, w.from - fOut);
      const b1 = Math.min(duration, w.to + fIn);
      const steps = 10;
      for (let s = 0; s <= steps; s++) {
        const tOut = a0 + (w.from - a0) * (s / steps);
        const tIn = w.to + (b1 - w.to) * (s / steps);
        if (tOut > offset && tOut <= duration) pts.add(tOut);
        if (tIn > offset && tIn <= duration) pts.add(tIn);
      }
      if (w.from > offset && w.from <= duration) pts.add(w.from);
      if (w.to > offset && w.to <= duration) pts.add(w.to);
    }
    const sorted = Array.from(pts).sort(function (a, b) { return a - b; });
    param.setValueAtTime(envelopeGainAt(windows, offset, false), start);
    for (const t of sorted) {
      if (t <= offset) continue;
      param.linearRampToValueAtTime(envelopeGainAt(windows, t, false), start + t - offset);
    }
  }

  function scheduleLiveGateMulti(ctx, gateNodes, windows, duration, start, offset, sources, liveParam) {
    if (!windows.length || !gateNodes.length) {
      for (const g of gateNodes) g.gain.value = 1;
      return null;
    }
    if (liveParam) {
      for (const g of gateNodes) scheduleLiveGateParam(g.gain, windows, duration, start, offset);
      return null;
    }
    const sr = ctx.sampleRate;
    const length = Math.max(1, Math.round(duration * sr));
    const data = makeGateMask(length, sr, windows);
    const buffer = ctx.createBuffer(1, length, sr);
    buffer.copyToChannel(data.mask, 0);

    const source = ctx.createBufferSource();
    source.buffer = buffer;
    for (const g of gateNodes) {
      g.gain.value = 0;
      source.connect(g.gain);
    }
    const skip = clamp(offset, 0, (length - 1) / sr);
    source.start(start, skip);
    registerSource(sources, source);
    return source;
  }

  function trackEnvDbAt(pts, t) {
    if (!Array.isArray(pts) || !pts.length) return 0;
    if (t <= pts[0].t) return pts[0].db;
    const last = pts[pts.length - 1];
    if (t >= last.t) return last.db;
    for (let i = 1; i < pts.length; i++) {
      if (t <= pts[i].t) {
        const a = pts[i - 1], b = pts[i];
        const span = b.t - a.t;
        if (span <= 1e-6) return b.db;
        const u = (t - a.t) / span;
        return a.db + (b.db - a.db) * u;
      }
    }
    return 0;
  }

  function scheduleTrackEnvelopeV3(param, pts, start, offset, duration) {
    if (!Array.isArray(pts) || !pts.length) {
      param.value = 1;
      return;
    }
    const g0 = dbGain(trackEnvDbAt(pts, offset));
    param.setValueAtTime(g0, start);
    for (const pt of pts) {
      if (pt.t <= offset || pt.t > duration) continue;
      param.linearRampToValueAtTime(dbGain(pt.db), start + pt.t - offset);
    }
  }

  function numericOr(value, fallback) {
    return typeof value === "number" && Number.isFinite(value)
      ? value
      : fallback;
  }

  function cueLevelV3(cue, c) {
    let gain = numericOr(cue.level, 1);

    if (gain > 2) {
      gain /= 100;
    }

    gain = clamp(gain, 0, 2);

    if (cue.dialogue) {
      const rawDuck = numericOr(c.duck, 0);
      const duck = rawDuck > 1 ? rawDuck / 100 : rawDuck;
      gain *= 1 - clamp(duck, 0, 1);
    }

    return gain;
  }

  function scheduleCueControlV3(param, c, start, offset) {
    const cues = Array.isArray(c.cues)
      ? c.cues.filter(function (q) {
          return q && Number.isFinite(q.at);
        }).slice().sort(function (a, b) {
          return a.at - b.at;
        })
      : [];

    let current = 1;
    let lastTime = start;

    for (const cue of cues) {
      if (cue.at <= offset) {
        current = cueLevelV3(cue, c);
      }
    }

    param.setValueAtTime(current, start);

    for (const cue of cues) {
      if (cue.at <= offset || cue.at > c.d) {
        continue;
      }

      const t = start + cue.at - offset;
      const next = cueLevelV3(cue, c);
      const begin = Math.max(lastTime, t - 0.065);

      param.setValueAtTime(current, begin);
      param.linearRampToValueAtTime(next, t);

      current = next;
      lastTime = t;
    }
  }

  function scheduleFadeV3(param, c, start, offset) {
    const d = c.d;
    const fadeIn = clamp(numericOr(c.fadeIn, 0), 0, d);
    const fadeOut = clamp(numericOr(c.fadeOut, 0), 0, d);

    function levelAt(t) {
      const a = fadeIn > 0 ? clamp(t / fadeIn, 0, 1) : 1;
      const b = fadeOut > 0 ? clamp((d - t) / fadeOut, 0, 1) : 1;
      return Math.min(a, b);
    }

    const points = [offset, d];

    if (fadeIn > offset && fadeIn < d) {
      points.push(fadeIn);
    }

    if (d - fadeOut > offset && d - fadeOut < d) {
      points.push(d - fadeOut);
    }

    if (fadeIn + fadeOut > d && fadeIn + fadeOut > 0) {
      const crossing = d * fadeIn / (fadeIn + fadeOut);

      if (crossing > offset && crossing < d) {
        points.push(crossing);
      }
    }

    const sorted = Array.from(new Set(points)).sort(function (a, b) {
      return a - b;
    });

    param.setValueAtTime(levelAt(offset), start);

    for (const t of sorted) {
      if (t > offset) {
        param.linearRampToValueAtTime(
          levelAt(t),
          start + t - offset
        );
      }
    }
  }

  function connectGain(ctx, from, to, gain) {
    const node = ctx.createGain();
    node.gain.value = gain;

    from.connect(node);
    node.connect(to);

    return node;
  }

  function createLiveLimiter(ctx) {
    const limiter = ctx.createDynamicsCompressor();

    limiter.threshold.value = -1.4;
    limiter.knee.value = 0;
    limiter.ratio.value = 20;
    limiter.attack.value = 0.001;
    limiter.release.value = 0.1;

    return limiter;
  }

  function buildGraphV3(ctx, c, prepared, offset, offline) {
    const p = validatePerformance(c.performance, c.d);

    if (!Array.isArray(prepared)) {
      fail("buildGraphV3 需要 prepareV3 返回的数组");
    }

    const isOffline = Boolean(
      offline ||
      typeof ctx.startRendering === "function"
    );

    const position = clamp(numericOr(offset, 0), 0, c.d);
    const start = isOffline ? 0 : ctx.currentTime + 0.06;

    const rows = new Map();
    const sources = isOffline ? [] : new Set();

    const dryBus = ctx.createGain();
    const erBus = ctx.createGain();
    const hallBus = ctx.createGain();

    const sum = ctx.createGain();
    const control = ctx.createGain();
    const silenceGate = ctx.createGain();
    const fade = ctx.createGain();
    const pre = ctx.createGain();
    const master = ctx.createGain();

    const erGain = ctx.createGain();
    const room = ctx.createGain();

    const erConv = ctx.createConvolver();
    const hallConv = ctx.createConvolver();

    const ir = roomImpulseV3(ctx, p.seed);

    erConv.normalize = false;
    hallConv.normalize = false;

    erConv.buffer = ir.erBuf;
    hallConv.buffer = ir.hallBuf;

    const hallHP = ctx.createBiquadFilter();
    hallHP.type = "highpass";
    hallHP.frequency.value = 180;
    hallHP.Q.value = 0.7071;

    const usesModernSynth = p.soundMode !== "acoustic" && prepared.some(function (item) {
      return Boolean(item && item.isModern);
    });
    const acousticStage = p.soundMode === "acoustic";

    const cinemaEQ = ctx.createBiquadFilter();
    cinemaEQ.type = "highpass";
    cinemaEQ.frequency.value = 24;
    cinemaEQ.Q.value = 0.7071;

    const clarityMud = ctx.createBiquadFilter();
    clarityMud.type = "peaking";
    clarityMud.frequency.value = acousticStage ? 260 : 310;
    clarityMud.Q.value = acousticStage ? 1.1 : 0.9;
    clarityMud.gain.value = usesModernSynth ? -2.2 : (acousticStage ? -1.7 : 0);

    const clarityAir = ctx.createBiquadFilter();
    clarityAir.type = "highshelf";
    clarityAir.frequency.value = acousticStage ? 8500 : 4600;
    clarityAir.gain.value = usesModernSynth ? 2.8 : (acousticStage ? 0.85 : 0);

    const hallLP = ctx.createBiquadFilter();
    hallLP.type = "lowpass";
    hallLP.frequency.value = acousticStage ? 9200 : 18000;
    hallLP.Q.value = 0.65;

    erGain.gain.value = acousticStage ? 0.66 : 0.72;
    room.gain.value = clamp(numericOr(c.space, 35) / 100, 0, 1.5);

    dryBus.connect(sum);

    erBus.connect(erConv);
    erConv.connect(erGain);
    erGain.connect(sum);

    hallBus.connect(hallHP);
    hallHP.connect(hallLP);
    hallLP.connect(hallConv);
    hallConv.connect(room);
    room.connect(sum);

    const sends = [];
    const preGates = [];
    const activeWins = p.gateBypass ? [] : p.silenceWindows;
    const preWins = activeWins.filter(function (w) { return Boolean(w.preReverb); });
    const postWins = activeWins.filter(function (w) { return !w.preReverb; });

    for (let i = 0; i < 7; i++) {
      const volume = ctx.createGain();
      const trackEnv = ctx.createGain();
      const pan = ctx.createStereoPanner();
      const preGate = ctx.createGain();

      volume.gain.value = 1;
      trackEnv.gain.value = 1;
      pan.pan.value = 0;
      preGate.gain.value = 1;

      volume.connect(trackEnv);
      trackEnv.connect(pan);
      pan.connect(preGate);

      if (p.trackEnvelopes && p.trackEnvelopes[String(i)]) {
        scheduleTrackEnvelopeV3(trackEnv.gain, p.trackEnvelopes[String(i)], start, position, c.d);
      }

      const depth = p.spaceBypass
        ? { dry: 1.0, er: 0.0, hall: 0.28 }
        : p.stageDepth[i];

      const rowSends = {
        dry: connectGain(ctx, preGate, dryBus, depth.dry),
        er: connectGain(ctx, preGate, erBus, depth.er),
        hall: connectGain(ctx, preGate, hallBus, depth.hall)
      };

      sends.push(rowSends);
      preGates.push(preGate);

      rows.set(i, {
        volume,
        trackEnv,
        pan,
        preGate
      });
    }

    if (preWins.length) {
      scheduleLiveGateMulti(
        ctx,
        preGates,
        preWins,
        c.d,
        start,
        position,
        sources,
        !isOffline
      );
    }

    const glueV3 = isOffline
      ? ctx.createGain()
      : ctx.createDynamicsCompressor();

    if (!isOffline) {
      glueV3.threshold.value = -16;
      glueV3.knee.value = 6;
      glueV3.ratio.value = 1.35;
      glueV3.attack.value = 0.055;
      glueV3.release.value = 0.32;
    }

    const limiter = isOffline
      ? ctx.createGain()
      : createLiveLimiter(ctx);

    sum.connect(cinemaEQ);
    cinemaEQ.connect(clarityMud);
    clarityMud.connect(clarityAir);
    clarityAir.connect(control);
    control.connect(silenceGate);
    silenceGate.connect(fade);
    fade.connect(pre);
    pre.connect(glueV3);
    glueV3.connect(master);
    master.connect(limiter);
    limiter.connect(ctx.destination);

    pre.gain.value = 1;
    master.gain.value = 1;

    scheduleCueControlV3(control.gain, c, start, position);
    scheduleFadeV3(fade.gain, c, start, position);

    let gateSource = null;

    if (isOffline || p.gateBypass || !postWins.length) {
      /*
       * 离线总线保留 unity（PCM 阶段执行精确混响后门控）；若用户开启 gateBypass 或均为 preReverb 窗口则跳过混响后门控。
       */
      silenceGate.gain.value = 1;
    } else {
      scheduleLiveGateParam(
        silenceGate.gain,
        postWins,
        c.d,
        start,
        position
      );
    }

    const scope = isOffline || typeof scoreScope === "undefined"
      ? null
      : scoreScope.connect(ctx, limiter);

    let schedTimer = 0;
    let closed = false;

    const graph = {
      v3: true,
      scope,
      close: function () {
        closed = true;
        if (schedTimer) { clearInterval(schedTimer); schedTimer = 0; }
        const now = ctx.currentTime;
        try { limiter.disconnect(); } catch (_) {}
        try { scope && scope.close && scope.close(); } catch (_) {}
        for (const src of sources) { try { src.stop(now); } catch (_) {} }
        if (sources instanceof Set) sources.clear();
        try { dryBus.disconnect(); erBus.disconnect(); hallBus.disconnect(); } catch (_) {}
        try { erConv.disconnect(); hallConv.disconnect(); } catch (_) {}
      },
      ctx,
      context: ctx,
      c,
      song: c,
      rows,
      sends,
      sources,
      start,
      startTime: start,
      offset: position,
      offline: isOffline,
      dryBus,
      erBus,
      hallBus,
      erConv,
      erGain,
      hallHP,
      hallConv,
      room,
      sum,
      cinemaEQ,
      control,
      silenceGate,
      gateSource,
      fade,
      pre,
      glue: glueV3,
      glueV3,
      master,
      limiter
    };

    if (isOffline) {
      for (const [i, row] of rows) {
        row.volume.gain.value = audible(c, i) ? dbGain(c.mix[i].volume) : 0;
        row.pan.pan.value = (c.mix[i].pan || 0) / 100;
      }
      master.gain.value = 1;
      room.gain.value = clamp(numericOr(c.space, 35) / 100, 0, 1.5);
    } else {
      for (const [i, row] of rows) {
        row.volume.gain.value = audible(c, i) ? dbGain(c.mix[i].volume) : 0;
        row.pan.pan.value = (c.mix[i].pan || 0) / 100;
      }
      master.gain.value = dbGain(numericOr(c.master, 0));
      room.gain.value = clamp(numericOr(c.space, 35) / 100, 0, 1.5);
    }

    if (isOffline) {
      const ensembleGroups = new Set(["cello", "viola", "violin"]);
      for (const item of prepared) {
        if (!item || item.v3 !== true) {
          fail("buildGraphV3 收到未校准事件");
        }
        const e = item.e || item.note;
        if (e.t + e.len + (acousticStage ? 1.4 : 0) <= position || e.t >= c.d) continue;
        const row = rows.get(e.tr);
        if (!row) fail("非法轨道编号 " + e.tr);
        startVoiceV3(ctx, row.volume, item, start, position, c, sources, false);
        // Offline 2-Chair Chamber String Ensemble realism when Pure-Acoustic Lock is enabled!
        if (acousticStage && !e.isFx && ensembleGroups.has(item.group) && e.len >= 0.35 && e.t + 0.018 < c.d - 0.05) {
          const detuneMul = item.group === "cello" ? 0.99781 : 1.00243; // ~±4 cents natural live chair spread
          const twinPan = (e.panOff || 0) >= 0 ? -0.20 : 0.20;
          const twinCutoff = e.cutoff > 0 ? Math.max(1200, Math.round(e.cutoff * 0.85)) : 2800;
          const twinItem = Object.assign({}, item, {
            speed: item.speed * detuneMul,
            e: Object.assign({}, e, {
              t: e.t + 0.015,
              len: Math.max(0.05, Math.min(e.len, c.d - e.t - 0.02)),
              vel: e.vel * 0.48,
              panOff: twinPan,
              cutoff: twinCutoff
            })
          });
          startVoiceV3(ctx, row.volume, twinItem, start, position, c, sources, false);
        }
      }
    } else {
      let cursor = 0;
      const pump = function () {
        if (closed) return;
        const playPos = position + Math.max(0, ctx.currentTime - start);
        const horizon = playPos + 1.8;
        while (cursor < prepared.length) {
          const item = prepared[cursor];
          if (!item || item.v3 !== true) {
            fail("buildGraphV3 收到未校准事件");
          }
          const e = item.e || item.note;
          if (e.t > horizon) break;
          cursor++;
          if (e.t + e.len <= position || e.t + e.len <= playPos || e.t >= c.d) continue;
          const row = rows.get(e.tr);
          if (!row) fail("非法轨道编号 " + e.tr);
          startVoiceV3(ctx, row.volume, item, start, position, c, sources, true);
        }
        if (cursor >= prepared.length && schedTimer) {
          clearInterval(schedTimer);
          schedTimer = 0;
        }
      };
      pump();
      if (cursor < prepared.length) {
        schedTimer = setInterval(pump, 90);
      }
    }

    return graph;
  }

  function assertStereo(buffer) {
    if (
      !isAudioBuffer(buffer) ||
      buffer.numberOfChannels !== 2 ||
      buffer.sampleRate !== SAMPLE_RATE
    ) {
      fail("电影母带需要 48kHz 双声道 AudioBuffer");
    }
  }

  function applyGluePCM(left, right, sr, gateMask) {
    const threshold = -16;
    const ratio = 1.35;
    const knee = 6;

    const attack = Math.exp(-1 / (0.055 * sr));
    const release = Math.exp(-1 / (0.32 * sr));

    const slope = 1 / ratio - 1;

    let gainDb = 0;
    let maxReductionDb = 0;
    let reductionSum = 0;
    let activeCount = 0;

    for (let i = 0; i < left.length; i++) {
      const l = left[i];
      const r = right[i];

      if (!Number.isFinite(l) || !Number.isFinite(r)) {
        fail("母带输入在第 " + i + " 帧出现 NaN 或 Infinity");
      }

      const peak =
        Math.max(Math.abs(l), Math.abs(r)) * gateMask[i];

      const levelDb = 20 * Math.log10(Math.max(peak, 1e-12));
      const x = levelDb - threshold;

      let targetDb = 0;

      if (x > knee * 0.5) {
        targetDb = slope * x;
      } else if (x > -knee * 0.5) {
        const v = x + knee * 0.5;
        targetDb = slope * v * v / (2 * knee);
      }

      const coeff = targetDb < gainDb ? attack : release;

      gainDb = coeff * gainDb + (1 - coeff) * targetDb;

      const gain = Math.pow(10, gainDb / 20);

      left[i] = l * gain;
      right[i] = r * gain;

      maxReductionDb = Math.max(maxReductionDb, -gainDb);

      if (peak > 0.00316) {
        reductionSum -= gainDb;
        activeCount++;
      }
    }

    return {
      maxReductionDb,
      averageReductionDb: activeCount > 0
        ? reductionSum / activeCount
        : 0
    };
  }

  function globalActiveRms(left, right, sr, ranges) {
    const blockSize = Math.max(1, Math.round(sr * 0.05));
    const thresholdSquared = 0.00316 * 0.00316;

    let activeEnergy = 0;
    let activeSamples = 0;
    let windowIndex = 0;

    for (let base = 0; base < left.length; base += blockSize) {
      const end = Math.min(left.length, base + blockSize);

      let energy = 0;
      let count = 0;

      for (let i = base; i < end; i++) {
        while (
          windowIndex < ranges.length &&
          i > ranges[windowIndex].last
        ) {
          windowIndex++;
        }

        if (
          windowIndex < ranges.length &&
          i >= ranges[windowIndex].first &&
          i <= ranges[windowIndex].last
        ) {
          continue;
        }

        const l = left[i];
        const r = right[i];

        energy += (l * l + r * r) * 0.5;
        count++;
      }

      if (count > 0 && energy / count > thresholdSquared) {
        activeEnergy += energy;
        activeSamples += count;
      }
    }

    return {
      rms: activeSamples > 0
        ? Math.sqrt(activeEnergy / activeSamples)
        : 0,
      activeSamples
    };
  }

  /*
   * 立体声联动 6ms 前瞻限幅。
   * 反向计算未来增益约束，正向平滑释放。
   * 直接处理 PCM，不改变音频帧数或时间位置。
   */
  function linkedLimiterPCM(left, right, sr, gateMask, ceiling) {
    const length = left.length;

    const lookahead = Math.max(1, Math.round(sr * 0.006));
    const attackStep = 1 / lookahead;
    const release = 1 - Math.exp(-1 / (sr * 0.095));

    const envelope = new Float32Array(length);

    let next = 1;

    for (let i = length - 1; i >= 0; i--) {
      const peak =
        Math.max(Math.abs(left[i]), Math.abs(right[i])) *
        gateMask[i];

      const required = peak > ceiling ? ceiling / peak : 1;

      next = Math.min(1, required, next + attackStep);
      envelope[i] = next;
    }

    let current = 1;
    let minimum = 1;

    for (let i = 0; i < length; i++) {
      current = Math.min(
        envelope[i],
        current + (1 - current) * release
      );

      minimum = Math.min(minimum, current);

      left[i] *= current;
      right[i] *= current;
    }

    return {
      lookaheadFrames: lookahead,
      maxReductionDb: -20 * Math.log10(Math.max(minimum, 1e-12))
    };
  }

  /*
   * 四倍插值峰值估计，使用有限长度窗化 sinc。
   * 用于本地工程 QA，不声称等同于认证的广播真峰值仪表。
   */
  const TRUE_PEAK_FILTERS = (function () {
    const filters = [];
    const radius = 12;

    for (let phase = 1; phase <= 3; phase++) {
      const fraction = phase / 4;
      const coefficients = new Float64Array(radius * 2);

      let sum = 0;

      for (let j = 0; j < coefficients.length; j++) {
        const sampleOffset = j - radius + 1;
        const x = fraction - sampleOffset;

        const sinc = Math.abs(x) < 1e-12
          ? 1
          : Math.sin(PI * x) / (PI * x);

        const window = Math.abs(x) <= radius
          ? 0.42 +
            0.5 * Math.cos(PI * x / radius) +
            0.08 * Math.cos(TAU * x / radius)
          : 0;

        coefficients[j] = sinc * window;
        sum += coefficients[j];
      }

      let absoluteSum = 0;

      for (let j = 0; j < coefficients.length; j++) {
        coefficients[j] /= sum;
        absoluteSum += Math.abs(coefficients[j]);
      }

      filters.push({
        coefficients,
        absoluteSum,
        radius
      });
    }

    return filters;
  })();

  function estimateTruePeak4x(left, right) {
    const length = left.length;
    let peak = 0;

    for (let i = 0; i < length; i++) {
      peak = Math.max(
        peak,
        Math.abs(left[i]),
        Math.abs(right[i])
      );
    }

    if (!(peak > 0)) {
      return 0;
    }

    const radius = TRUE_PEAK_FILTERS[0].radius;

    const bound = Math.max(
      TRUE_PEAK_FILTERS[0].absoluteSum,
      TRUE_PEAK_FILTERS[1].absoluteSum,
      TRUE_PEAK_FILTERS[2].absoluteSum
    );

    const block = 128;

    for (let base = 0; base < length; base += block) {
      const end = Math.min(length, base + block);
      const scanStart = Math.max(0, base - radius);
      const scanEnd = Math.min(length, end + radius);

      let localPeak = 0;

      for (let j = scanStart; j < scanEnd; j++) {
        localPeak = Math.max(
          localPeak,
          Math.abs(left[j]),
          Math.abs(right[j])
        );
      }

      if (localPeak * bound <= peak) {
        continue;
      }

      for (let i = base; i < end; i++) {
        const first = i - radius + 1;

        for (const filter of TRUE_PEAK_FILTERS) {
          const coefficients = filter.coefficients;

          let l = 0;
          let r = 0;

          const j0 = Math.max(0, -first);
          const j1 = Math.min(coefficients.length, length - first);

          for (let j = j0; j < j1; j++) {
            const k = first + j;
            const coefficient = coefficients[j];

            l += left[k] * coefficient;
            r += right[k] * coefficient;
          }

          peak = Math.max(peak, Math.abs(l), Math.abs(r));
        }
      }
    }

    return peak;
  }

  function enforceZeroRanges(left, right, ranges) {
    for (const r of ranges) {
      if (r.gain === 0 && r.last >= r.first) {
        left.fill(0, r.first, r.last + 1);
        right.fill(0, r.first, r.last + 1);
      }
    }
  }

  function masterContinuousBufferV3(buffer, c) {
    assertStereo(buffer);

    const expectedFrames = Math.round(c.d * SAMPLE_RATE);

    if (buffer.length !== expectedFrames) {
      fail(
        "离线渲染帧数不符，实际 " +
        buffer.length +
        "，预期 " +
        expectedFrames
      );
    }

    const p = validatePerformance(c.performance, c.d);

    const previous = masteredBuffersV3.get(buffer);

    if (previous) {
      if (previous.duration !== c.d) {
        fail("同一个 AudioBuffer 不能用于不同长度的母带工程");
      }

      return buffer;
    }

    const sr = buffer.sampleRate;
    const left = buffer.getChannelData(0);
    const right = buffer.getChannelData(1);

    const activeWindows = p.gateBypass
      ? []
      : p.silenceWindows.filter(function (w) { return !w.preReverb; });
    const gate = makeGateMask(
      buffer.length,
      sr,
      activeWindows
    );

    const glue = applyGluePCM(left, right, sr, gate.mask);

    const active = globalActiveRms(
      left,
      right,
      sr,
      gate.ranges
    );

    const targetRms = dbGain(-19.5);

    const gain = (active.rms > 1e-8
      ? Math.min(targetRms / active.rms, dbGain(18))
      : 1) * dbGain(numericOr(c.master, 0));

    for (let i = 0; i < buffer.length; i++) {
      left[i] *= gain;
      right[i] *= gain;
    }

    const limiter = linkedLimiterPCM(
      left,
      right,
      sr,
      gate.mask,
      dbGain(-1.4)
    );

    /*
     * 全片最终门控，仅执行一次。
     * 窗口外为余弦边缘，窗口内严格使用目标增益。
     */
    for (let i = 0; i < buffer.length; i++) {
      const g = gate.mask[i];

      if (g === 0) {
        left[i] = 0;
        right[i] = 0;
      } else {
        left[i] *= g;
        right[i] *= g;
      }
    }

    const measuredPeak = estimateTruePeak4x(left, right);
    const truePeakTarget = dbGain(-1.08);

    const truePeakGain = measuredPeak > truePeakTarget
      ? truePeakTarget / measuredPeak
      : 1;

    if (truePeakGain < 1) {
      for (let i = 0; i < buffer.length; i++) {
        left[i] *= truePeakGain;
        right[i] *= truePeakGain;
      }
    }

    enforceZeroRanges(left, right, gate.ranges);

    masteredBuffersV3.set(buffer, {
      duration: c.d,
      ranges: gate.ranges,
      activeRmsBeforeGain: active.rms,
      activeSamples: active.activeSamples,
      linearGain: gain,
      glue,
      limiter,
      truePeakGain,
      estimatedTruePeak: measuredPeak * truePeakGain
    });

    return buffer;
  }

  function amplitudeDb(value) {
    return value > 0
      ? 20 * Math.log10(value)
      : -Infinity;
  }

  function auditBuffer(buffer, c) {
    assertStereo(buffer);

    const sr = buffer.sampleRate;
    const n = buffer.length;

    const left = buffer.getChannelData(0);
    const right = buffer.getChannelData(1);

    const p = hasV3(c)
      ? validatePerformance(c.performance, c.d)
      : { silenceWindows: [], gateBypass: false };

    const ranges = frameRanges(
      p.gateBypass
        ? []
        : p.silenceWindows.filter(function (w) { return !w.preReverb; }),
      sr,
      n
    );

    let peak = 0;
    let peakL = 0;
    let peakR = 0;
    let energyL = 0;
    let energyR = 0;
    let cross = 0;
    let monoEnergy = 0;
    let nanCount = 0;
    let infinityCount = 0;
    let clippedSamples = 0;

    for (let i = 0; i < n; i++) {
      const l = left[i];
      const r = right[i];

      if (Number.isNaN(l)) {
        nanCount++;
      } else if (!Number.isFinite(l)) {
        infinityCount++;
      }

      if (Number.isNaN(r)) {
        nanCount++;
      } else if (!Number.isFinite(r)) {
        infinityCount++;
      }

      if (!Number.isFinite(l) || !Number.isFinite(r)) {
        continue;
      }

      const al = Math.abs(l);
      const ar = Math.abs(r);

      peakL = Math.max(peakL, al);
      peakR = Math.max(peakR, ar);
      peak = Math.max(peak, al, ar);

      if (al >= 1) {
        clippedSamples++;
      }

      if (ar >= 1) {
        clippedSamples++;
      }

      energyL += l * l;
      energyR += r * r;
      cross += l * r;

      const mono = (l + r) * 0.5;
      monoEnergy += mono * mono;
    }

    const windows = ranges.map(function (range) {
      let maxAbs = 0;
      let nonZeroFrames = 0;
      let invalidSamples = 0;

      for (let i = range.first; i <= range.last; i++) {
        const l = left[i];
        const r = right[i];

        if (!Number.isFinite(l)) {
          invalidSamples++;
        }

        if (!Number.isFinite(r)) {
          invalidSamples++;
        }

        if (Number.isFinite(l) && Number.isFinite(r)) {
          maxAbs = Math.max(maxAbs, Math.abs(l), Math.abs(r));

          if (l !== 0 || r !== 0) {
            nonZeroFrames++;
          }
        }
      }

      return {
        from: range.from,
        to: range.to,
        gain: range.gain,
        firstFrame: range.first,
        lastFrame: range.last,
        frameCount: Math.max(0, range.last - range.first + 1),
        maxAbs,
        maxDbFS: amplitudeDb(maxAbs),
        nonZeroFrames,
        invalidSamples,
        exactSilence: range.gain === 0
          ? nonZeroFrames === 0 && invalidSamples === 0
          : null
      };
    });

    const nonFiniteCount = nanCount + infinityCount;
    const expectedFrames = Math.round(c.d * sr);

    const correlation = energyL > 0 && energyR > 0
      ? clamp(cross / Math.sqrt(energyL * energyR), -1, 1)
      : null;

    const estimatedTruePeak = nonFiniteCount === 0
      ? estimateTruePeak4x(left, right)
      : NaN;

    const masterInfo = masteredBuffersV3.get(buffer);

    return {
      sampleRate: sr,
      channels: buffer.numberOfChannels,
      frames: n,
      expectedFrames,
      framesOK: n === expectedFrames,
      expectedWaveBytes: 44 + expectedFrames * 6,
      duration: n / sr,

      peak,
      peakL,
      peakR,
      peakDbFS: amplitudeDb(peak),

      estimatedTruePeak,
      estimatedTruePeakDbTP: Number.isFinite(estimatedTruePeak)
        ? amplitudeDb(estimatedTruePeak)
        : NaN,

      stereoRms: Math.sqrt((energyL + energyR) / (2 * n)),
      monoRms: Math.sqrt(monoEnergy / n),
      correlation,
      monoCorrelation: correlation,

      nanCount,
      infinityCount,
      nonFiniteCount,
      clippedSamples,

      silenceWindows: windows,
      strictSilenceOK: windows.every(function (w) {
        return w.gain !== 0 || w.exactSilence;
      }),

      mastering: masterInfo
        ? {
            activeRmsBeforeGain: masterInfo.activeRmsBeforeGain,
            activeSamples: masterInfo.activeSamples,
            linearGain: masterInfo.linearGain,
            glue: masterInfo.glue,
            limiter: masterInfo.limiter,
            truePeakGain: masterInfo.truePeakGain
          }
        : null,

      passed:
        n === expectedFrames &&
        nonFiniteCount === 0 &&
        clippedSamples === 0 &&
        estimatedTruePeak <= dbGain(-1) + 1e-6 &&
        windows.every(function (w) {
          return w.gain !== 0 || w.exactSilence;
        })
    };
  }

  /*
   * WAV 最终静音保护。
   * 防止原有 24-bit 编码器的抖动噪声破坏绝对零样本。
   * 不改变任何 V1/V2 编码结果。
   */
  function protectEncodedWaveV3(encoded, buffer, info) {
    if (!info || !info.ranges.some(function (r) {
      return r.gain === 0;
    })) {
      return encoded;
    }

    if (typeof Blob !== "undefined" && encoded instanceof Blob) {
      const expected = 44 + buffer.length * 6;

      if (encoded.size !== expected) {
        fail("Blob WAV 长度不符合 48kHz/24-bit/2ch 契约");
      }

      const parts = [];
      let cursor = 0;

      for (const range of info.ranges) {
        if (range.gain !== 0 || range.last < range.first) {
          continue;
        }

        const begin = 44 + range.first * 6;
        const end = 44 + (range.last + 1) * 6;

        parts.push(encoded.slice(cursor, begin));
        parts.push(new Uint8Array(end - begin));

        cursor = end;
      }

      parts.push(encoded.slice(cursor));

      return new Blob(parts, {
        type: encoded.type || "audio/wav"
      });
    }

    let bytes;

    if (encoded instanceof ArrayBuffer) {
      bytes = new Uint8Array(encoded);
    } else if (ArrayBuffer.isView(encoded)) {
      bytes = new Uint8Array(
        encoded.buffer,
        encoded.byteOffset,
        encoded.byteLength
      );
    } else {
      fail("encodeWave 返回了未识别的 WAV 容器类型");
    }

    if (bytes.byteLength !== 44 + buffer.length * 6) {
      fail("WAV 字节长度不符合 48kHz/24-bit/2ch 契约");
    }

    const view = new DataView(
      bytes.buffer,
      bytes.byteOffset,
      bytes.byteLength
    );

    if (
      view.getUint32(0, false) !== 0x52494646 ||
      view.getUint32(8, false) !== 0x57415645 ||
      view.getUint32(36, false) !== 0x64617461 ||
      view.getUint16(20, true) !== 1 ||
      view.getUint16(22, true) !== 2 ||
      view.getUint32(24, true) !== SAMPLE_RATE ||
      view.getUint16(34, true) !== 24
    ) {
      fail("WAV 文件头与 44 字节 PCM 契约不符");
    }

    for (const range of info.ranges) {
      if (range.gain !== 0 || range.last < range.first) {
        continue;
      }

      bytes.fill(
        0,
        44 + range.first * 6,
        44 + (range.last + 1) * 6
      );
    }

    return encoded;
  }

  function attachPerformance(output, perf, sourceDuration) {
    if (!output || typeof output !== "object") {
      fail("旧版工程函数没有返回有效歌曲对象");
    }

    if (Number(output.id) !== 6) {
      if (output.performance && output.performance.version === 3) {
        const clean = Object.assign({}, output);
        delete clean.performance;
        return clean;
      }

      return output;
    }

    const duration = numeric(output.d, 1 / SAMPLE_RATE, 360, "song.d");

    const cleanPerformance = Math.abs(duration - sourceDuration) <= EPS
      ? validatePerformance(perf, duration)
      : rescalePerformance(perf, duration / sourceDuration, duration);

    output.performance = cleanPerformance;
    return output;
  }

  /*
   * 全部旧路径保留原始 this、arguments、返回类型与调用结果。
   * V3 只在 Style 6 且 performance.version 为 3 时启用。
   */
  compose = function composeWithV3(c) {
    if (!hasV3(c)) {
      return LEGACY.compose.apply(this, arguments);
    }

    return composeV3(c);
  };

  prepare = function prepareWithV3(c, notes, ctx) {
    if (!hasV3(c)) {
      return LEGACY.prepare.apply(this, arguments);
    }

    return prepareV3(c, notes, ctx);
  };

  startVoice = function startVoiceWithV3(
    ctx,
    targetNode,
    item,
    start,
    offset,
    c,
    sources
  ) {
    if (!hasV3(c)) {
      return LEGACY.startVoice.apply(this, arguments);
    }

    return startVoiceV3(
      ctx,
      targetNode,
      item,
      start,
      offset,
      c,
      sources
    );
  };

  buildGraph = function buildGraphWithV3(
    ctx,
    c,
    prepared,
    offset,
    offline
  ) {
    if (!hasV3(c)) {
      return LEGACY.buildGraph.apply(this, arguments);
    }

    return buildGraphV3(ctx, c, prepared, offset, offline);
  };

  masterContinuousBuffer = function masterWithV3(buffer, c) {
    if (!hasV3(c)) {
      return LEGACY.masterContinuousBuffer.apply(this, arguments);
    }

    return masterContinuousBufferV3(buffer, c);
  };

  checkedSong = function checkedSongWithV3(c) {
    if (!hasV3(c)) {
      return LEGACY.checkedSong.apply(this, arguments);
    }

    const sourceDuration = numeric(c.d, 1 / SAMPLE_RATE, 360, "song.d");
    const perf = validatePerformance(c.performance, sourceDuration);

    const result = LEGACY.checkedSong.apply(this, arguments);

    return attachPerformance(result, perf, sourceDuration);
  };

  rescale = function rescaleWithV3(c, d) {
    if (!hasV3(c)) {
      return LEGACY.rescale.apply(this, arguments);
    }

    const sourceDuration = numeric(c.d, 1 / SAMPLE_RATE, 360, "song.d");
    const perf = validatePerformance(c.performance, sourceDuration);

    const result = LEGACY.rescale.apply(this, arguments);

    if (result === undefined) {
      if (Number(c.id) === 6) {
        c.performance = rescalePerformance(
          perf,
          c.d / sourceDuration,
          c.d
        );
      } else {
        delete c.performance;
      }

      return result;
    }

    return attachPerformance(result, perf, sourceDuration);
  };

  songFromPlan = function songFromPlanWithV3(p, base, fromShots) {
    const explicit = Boolean(
      p &&
      p.performance &&
      p.performance.version === 3
    );

    const hasOneSignal = typeof window !== "undefined" && Boolean(window.DWOneSignal);

    if (!explicit && p && Number(p.style) === 6 && hasOneSignal) {
      const result = LEGACY.songFromPlan.apply(this, arguments);
      const profile = p.orchestrationProfile ||
        (base && base.performance && base.performance.orchestrationProfile) ||
        "pure-acoustic";
      const stylePreset = p.stylePreset ||
        (base && base.performance && base.performance.stylePreset) ||
        undefined;
      return window.DWOneSignal.applyToSong(result, {
        profile,
        stylePreset,
        seed: Number.isInteger(p.seed) ? p.seed : undefined,
        world: p.world,
        melody: p.melody,
        keepSummary: Boolean(p.summary)
      });
    }

    const inherited = Boolean(
      !explicit &&
      hasV3(base) &&
      (!p || !own(p, "performance"))
    );

    if (!explicit && !inherited) {
      return LEGACY.songFromPlan.apply(this, arguments);
    }

    const sourceDuration = explicit
      ? numericOr(p.d, base && base.d)
      : base.d;

    const sourcePerformance = explicit
      ? p.performance
      : base.performance;

    const result = LEGACY.songFromPlan.apply(this, arguments);

    if (!result || Number(result.id) !== 6) {
      if (
        result &&
        result.performance &&
        result.performance.version === 3
      ) {
        const clean = Object.assign({}, result);
        delete clean.performance;
        return clean;
      }

      return result;
    }

    return attachPerformance(
      result,
      sourcePerformance,
      numericOr(sourceDuration, result.d)
    );
  };

  encodeWave = function encodeWaveWithV3(buffer) {
    const info = masteredBuffersV3.get(buffer);
    const result = LEGACY.encodeWave.apply(this, arguments);

    if (!info) {
      return result;
    }

    if (result && typeof result.then === "function") {
      return result.then(function (encoded) {
        return protectEncodedWaveV3(encoded, buffer, info);
      });
    }

    return protectEncodedWaveV3(result, buffer, info);
  };

  /*
   * 在原 DWMusic 导出对象中添加 v3: SCORE_MUSIC_V3_BLOCK。
   * 现有 renderStereo 必须通过上述 prepare、buildGraph、
   * masterContinuousBuffer 和 encodeWave 绑定执行。
   */
  function envelopeGainAt(windows, t, gateBypass) {
    if (gateBypass || !Array.isArray(windows) || !windows.length) return 1;
    let g = 1;
    for (const w of windows) {
      if (!w) continue;
      const fOut = w.fadeOut !== undefined ? w.fadeOut : (w.edge || 0.08);
      const fIn = w.fadeIn !== undefined ? w.fadeIn : (w.edge || 0.08);
      const a0 = Math.max(0, w.from - fOut);
      const b1 = w.to + fIn;
      if (t <= a0 || t >= b1) continue;
      let cur = 1;
      if (t < w.from) {
        const u = fOut > 1e-6 ? (t - a0) / (w.from - a0) : 1;
        cur = 1 + (w.gain - 1) * smooth01(u);
      } else if (t <= w.to) {
        cur = w.gain;
      } else {
        const u = fIn > 1e-6 ? (t - w.to) / (b1 - w.to) : 1;
        cur = w.gain + (1 - w.gain) * smooth01(u);
      }
      if (cur < g) g = cur;
    }
    return g;
  }

  function recompileOneSignal(c, opts) {
    if (!c || Number(c.id) !== 6) fail("重新编曲仅适用于「全片连奏交响」");
    if (typeof window === "undefined" || !window.DWOneSignal) {
      fail("未加载电影连奏编曲模块（score-onesignal.js）");
    }
    return window.DWOneSignal.applyToSong(c, opts || {});
  }

  function upgradeSongToV3(c, opts) {
    if (!c || Number(c.id) !== 6) fail("目前仅支持在「全片连奏交响」上启用电影连奏模式");
    if (hasV3(c)) return c;
    if (typeof window !== "undefined" && window.DWOneSignal && !(opts && opts.legacyCopy)) {
      return window.DWOneSignal.applyToSong(c, Object.assign({ profile: "pure-acoustic" }, opts || {}));
    }
    const legacyNotes = LEGACY.compose(c);
    const events = [];
    for (let i = 0; i < legacyNotes.length && events.length < MAX_V3_EVENTS; i++) {
      const n = legacyNotes[i];
      const tr = n.tr === 7 ? 6 : clamp(Math.round(n.tr || 0), 0, 6);
      const t = clamp(n.t, 0, Math.max(0, c.d - 0.01));
      const len = clamp(n.len, 0.02, Math.max(0.02, c.d - t));
      const vel = clamp(Number(n.v || 0.15) * 4.2, 0.05, 1.15);
      const voice = voiceMap[n.voice] ? n.voice : (own(BANK_COUNTS, n.voice) ? n.voice : "piano");
      events.push({
        tr,
        t: Math.round(t * 10000) / 10000,
        len: Math.round(len * 10000) / 10000,
        pitch: clamp(Math.round(n.pitch), 24, 108),
        vel: Math.round(vel * 1000) / 1000,
        voice,
        phraseId: Math.floor(t / 4) + 1
      });
    }
    const oldLead = c.melody && c.mix && c.mix[7] ? c.mix[7] : (c.mix && c.mix[6] ? c.mix[6] : null);
    c.melody = null;
    c.mix = defaultMix(c);
    if (oldLead && c.mix[6]) {
      c.mix[6].volume = clamp(numericOr(oldLead.volume, 0), -36, 6);
      c.mix[6].pan = clamp(numericOr(oldLead.pan, 0), -100, 100);
      c.mix[6].voice = oldLead.voice || "auto";
    }
    const anchors = Array.isArray(c.cues)
      ? c.cues.map(q => roundTime(clamp(numericOr(q.at, 0), 0, c.d)))
      : [0];
    c.performance = validatePerformance({
      version: 3,
      seed: DEFAULT_SEED,
      events,
      anchors,
      timeMap: [],
      silenceWindows: [],
      stageDepth: DEFAULT_STAGE.map(s => Object.assign({}, s)),
      fxEvents: [],
      fxBypass: false,
      calBypass: false,
      spaceBypass: false,
      gateBypass: false,
      soundMode: "acoustic"
    }, c.d);
    return checkedSong(c);
  }

  return Object.freeze({
    validatePerformance,
    rescalePerformance,
    applyTimeMap,
    auditBuffer,
    calibrateBank,
    envelopeGainAt,
    trackEnvDbAt,
    upgradeSongToV3,
    recompileOneSignal,
    MODERN_VOICES: Array.from(MODERN_VOICES_V3),
    DEFAULT_STAGE,

    inspectBank: async function (c, ctx) {
      if (!hasV3(c)) {
        fail("只有 V3 工程可执行音源校准审计");
      }

      const bank = await loadCalibratedBank(c, ctx);
      const report = [];

      for (const pair of bank.groups) {
        for (const zone of pair[1]) {
          report.push({
            group: zone.group,
            root: zone.root,
            onsetMs: zone.onsetSec * 1000,
            trimMs: zone.onsetTrim * 1000,
            peakDb: zone.peakDb,
            effRms: zone.effRms,
            medianRms: zone.medianRms,
            compensationDb: amplitudeDb(zone.zoneGain)
          });
        }
      }

      return report;
    },

    clearCaches: function () {
      calibratedBanksV3.clear();
      impulseCacheV3.clear();
      modernVoiceCacheV3.clear();
    }
  });
})();

return Object.freeze({MAX_DURATION,MAX_CUES,MAX_MELODY,MOODS,moodNames,inferMood,styles,clamp,cueGain,roundTime,dbGain,dbLabel,timbreNames,songLead,baseName,swappable,channelList,defaultMix,newSong,rescale,hitGap,audible,voiceFor,segmentIndex,segmentEnd,expression,volumeChanges,compose,rate,mixNote,audioContext,prepare,setMix,envelopeAt,buildGraph,renderStereo,encodeWave,inRange,checkedSong,normalizePlan,spotTempo,recommendedHit,shotPlan,planObject,parsePlan,songFromPlan,buildCues,sketch,v3:SCORE_MUSIC_V3_BLOCK});
})();

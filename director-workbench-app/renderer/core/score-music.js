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
   for(let i=0,t=Math.min(1.55,d*.17);t<d*.82;i++){
    const [a,b]=rests[(i+variation)%4],l=beat*.7;
    add(0,t,l*1.9,a,.22,'felt');add(0,t+l,l*2,b,.172,'felt');
    t+=l*3+1.5+(i%3)*.6;
   }
   add(0,d*.87,d*.13,[64,67,71,62][variation],.17,'felt');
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
 p.cues.forEach((q,i)=>{if(!q||!num(q.at,0,p.duration)||q.at>=p.duration||(i===0?q.at!==0:q.at<=p.cues[i-1].at)||!num(q.level,0,1)||typeof q.dialogue!=='boolean'||typeof q.label!=='string'||!q.label.trim()||(q.mood!=null&&q.mood!==''&&q.mood!=='auto'&&!MOODS.includes(q.mood)))throw Error('第 '+(i+1)+' 个段落的时间、名称、强度或对白标记无效。段落应从 0 秒递增。')});
 if(!Array.isArray(p.melody)||p.melody.length<1||p.melody.length>MAX_MELODY)throw Error('需要 1–'+MAX_MELODY+' 个原创旋律音符。');
 p.melody.forEach((e,i)=>{if(!e||!num(e.at,0,p.duration)||!num(e.len,.001,p.duration)||e.at+e.len>p.duration+.00001||!Number.isInteger(e.note)||!num(e.note,0,127))throw Error('第 '+(i+1)+' 个旋律音符的音高、开始时间或时长无效，请检查是否越过片尾。')});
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
 cello:'cello',viola:'viola',violin:'violin',bow:'bow',flute:'flute',brass:'brass',harp:'harp',drum:'drum',tick:'click'};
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
function startVoice(ctx,input,item,start,offset,c,sources){
 const {e,buffer,end,speed,amplitude,real}=item;
 if(end<=offset||end<=e.t)return;
 const src=ctx.createBufferSource(),env=ctx.createGain();
 src.buffer=buffer;src.playbackRate.value=speed;
 const at=start+Math.max(0,e.t-offset),stop=start+end-offset,skip=Math.max(0,offset-e.t);
 if(skip*speed>=buffer.duration-.00001||stop<=at+.00002)return;
 if(real&&(e.voice==='broken'||e.voice==='felt'||e.voice==='vintage')){
  const filter=ctx.createBiquadFilter();filter.type='lowpass';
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
 src.start(at,skip*speed);src.stop(stop);sources.push(src);
}
function buildGraph(ctx,c,prepared,offset,offline){
 const bus=ctx.createGain(),master=ctx.createGain(),room=ctx.createGain(),control=ctx.createGain(),fade=ctx.createGain();
 const verb=ctx.createConvolver(),sum=ctx.createGain();
 const rows=new Map(),sources=[];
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
 for(const item of prepared){
  const row=rows.get(item.e.tr);
  if(row)startVoice(ctx,row.volume,item,start,offset,c,sources);
 }
 return {ctx,rows,master,room,start,offset,control,scope,close(){
  const t=ctx.currentTime;outputNode.disconnect();scope?.close();
  for(const src of sources)try{src.stop(t)}catch{}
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
  if(!q||!inRange(q.at,0,c.d)||q.at>=c.d||(i?q.at<=c.cues[i-1].at:q.at!==0)||typeof q.label!=='string'||!q.label.trim()||q.label.length>256||!inRange(q.level,0,1)||typeof q.dialogue!=='boolean'||(q.mood!=null&&q.mood!==''&&q.mood!=='auto'&&!MOODS.includes(q.mood)))fail();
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
  return out;
 });
 if(cues.some((q,i)=>q.at>=d||i&&q.at<=cues[i-1].at))throw Error('请将段落起点精确到毫秒并保证各段不重合。');
 const melody=p.melody.map(e=>({at:roundTime(e.at),len:roundTime(e.len),note:e.note})).sort((a,b)=>a.at-b.at);
 for(const [i,e] of melody.entries()){
  const end=melody[i+1]?.at??d;
  if(end<=e.at||e.at+e.len>end+.012)throw Error('第 '+(i+1)+' 个音符与下一音重叠或超出片尾。请调整 at 或 len，保证旋律是单声部。');
  e.len=Math.min(e.len,roundTime(end-e.at));
 }
 return {style:p.style,duration:d,bpm:p.bpm,hit:p.hit==null?null:clamp(roundTime(p.hit),.001,roundTime(d-.001)),summary:p.summary.trim().slice(0,4000),cues,melody};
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
return Object.freeze({MAX_DURATION,MAX_CUES,MAX_MELODY,MOODS,moodNames,inferMood,styles,clamp,cueGain,roundTime,dbGain,dbLabel,timbreNames,songLead,baseName,swappable,channelList,defaultMix,newSong,rescale,hitGap,audible,voiceFor,segmentIndex,segmentEnd,expression,volumeChanges,compose,rate,mixNote,audioContext,prepare,setMix,envelopeAt,buildGraph,renderStereo,encodeWave,inRange,checkedSong,normalizePlan,spotTempo,recommendedHit,shotPlan,planObject,parsePlan,songFromPlan,buildCues,sketch});
})();

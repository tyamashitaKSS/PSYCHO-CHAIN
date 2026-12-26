'use strict';
// Plan effects from the already resolved events. In particular, a Lightning
// ID is one activation even if it damages several enemies.
const jeffStyle=(()=>{
 const {weapons,point,layer,load,path}=jeffArt;
 // Timings are in the normal-speed battle clock. Card upgrades keep their
 // own contact count. Weapon indices here include Zeus as the first icon.
 const relic={[-2]:2,9:9,16:5,34:6,35:2,36:5,37:6,38:7,39:10,41:4,42:9,43:12,46:1,47:2,48:3,49:8,50:11};
 const specials={
  4:['pitch',375,127],5:['return',287,211],20:['knife',212,0],21:['trial',393,128],
  18:['flash',476,135],19:['volley',412,111],
  36:['ares',856,153,'war'],37:['artemis',1030,153,'hunt'],39:['poseidon',915,172,'tide'],
  40:['overload',1020,106,'olympus'],43:['forge',1070,0],45:['network',640,0]
 };
 // An invocation reveals the relic in its own sanctuary, then returns to
 // the fighter for the applied effect. A copied lightning is just an echo.
 const sanctuaries={38:'banquet',41:'banquet',42:'banquet',43:'vault',
  46:'olympus',47:'olympus',48:'hearth',49:'hearth',50:'hearth'};
 function design(card,pillars,mega,charge=0,passive=false){
  const {id,n,weapon,hades,light}=card;
  const shrine=!passive&&sanctuaries[n];
  const icon=hades?12:weapon!=null?weapon+1:relic[n];
  const attack=card.type==='攻撃',power=card.type==='パワー';
  const max=id==='jZeus'&&pillars===12;
  const type=passive?['echo',133,108]:
   id==='jZeus'?['zeus',max?1460:835,107,'fulmen']:
   hades?['hades',1120,0,'thirteenth']:
   specials[n]|| (weapon!=null?['relic',attack?325:338,126]:
    attack?[light?'bolt':'steel',light?365:265,119]:
    n===6?['discharge',218,104]:
    n===44?['decree',575,0]:
    icon!=null||power?['invoke',shrine?872:n>=36?490:306,0]:
    ['ward',233,0]);
  const [kind,first,gap,portrait]=type;
  const thunder=!!(light&&(attack||n===6));
  const cutMs=shrine?first-155:!portrait?0:max?890:first-(kind==='hades'?260:kind==='artemis'?267:213);
  return {id,n,jeff:true,kind,first,gap,icon,portrait,shrine,cutMs,pillars,mega,max,charge,thunder,
   attack,power,name:(card.name||'').replace(/＋$/,''),passive,beats:[],contacts:[],sounds:[]};
 }
 function select(card,events,actor,root,reduced){
  if(!actor.jeff)return;
  const bolts=events.some(e=>e[2]==='hit'&&e[4]==='lightning');
  const passive=!card||card.owner!=='jeff';
  if(passive&&!bolts||card?.id==='jCollect')return;
  // The last relic in hand may have ended the stance before the redraw.
  const prev=root?.querySelector('.jfSprite');
  const mega=prev?prev.classList.contains('mega'):!!actor.jeff.mega;
  const charge=Number(prev?.dataset.charge||0);
  const plan=design(passive?{id:'jfEcho'}:card,actor.pillars?.length||0,mega,charge,passive);
  plan.order=actor.jeff.order.slice();
  if(reduced)Object.assign(plan,{reduced:true,cutMs:0,first:105,gap:62});
  return plan;
 }
 function score(s,events,flight){
  const counts=new Map(),ticks=new Map(),skip=new Set(),buckets=new Map();
  const direct=[],extra=[];
  for(const ev of events){
   if(ev[0]<0||ev[2]!=='hit')continue;
   if(ev[4]==='lightning'){
    if(!ticks.has(ev[5]))ticks.set(ev[5],ticks.size);
    extra.push({ev,n:ticks.get(ev[5])});
   }else{
    // A trident's three random thrusts are successive, even on distinct enemies.
    const n=s.id==='jw9'?direct.length:counts.get(ev[0])||0;
    counts.set(ev[0],n+1);direct.push({ev,n});
   }
  }
  const count=Math.max(1,...counts.values());
  const boltCount=ticks.size;
  const volleys=Math.min(boltCount,s.reduced?4:s.kind==='overload'?12:9);
  const step=Math.min(s.gap||95,Math.floor((s.reduced?190:786)/Math.max(1,count-1)));
  const end=s.first+step*(count-1);
  const follow=direct.length?end+(s.max?254:s.reduced?62:160):s.first;
  const interval=Math.min(!direct.length&&s.gap?s.gap:109,Math.floor((s.reduced?222:s.kind==='overload'?1120:680)/Math.max(1,volleys-1)));
  flight.card=s;flight.impact=s.first;
  flight.numbers=new Map();
  const register=(ev,at,index,extra)=>{
   // Resolve every event at a real contact. Dense volleys show one total
   // per enemy per beat, keeping the damage, final recoil and knockout time.
   flight.delays.set(ev,at);
   flight.impact=Math.max(flight.impact,at);
   const key=ev[0]+'/'+at;
   let hit=buckets.get(key);
   if(hit){
    hit.value+=ev[3];hit.count++;
    flight.numbers.set(hit.event,'−'+hit.value+' ('+hit.count+'連)');
    skip.add(ev);
   }else{
    hit={event:ev,i:ev[0],at,index,extra,count:1,value:ev[3]};
    s.contacts.push(hit);buckets.set(key,hit);
   }
  };
  for(const {ev,n} of direct)register(ev,s.first+step*n,n,false);
  for(const {ev,n} of extra){
   const j=Math.floor(n*volleys/boltCount);
   register(ev,follow+j*interval,j,true);
  }
  if(skip.size)flight.shown=events.filter(e=>!skip.has(e));
  s.beats=[...new Set(s.contacts.map(h=>h.at))].sort((a,b)=>a-b);
  s.directCount=count;s.bolts=boltCount;s.volleys=volleys;
  s.final=flight.impact;s.mainEnd=direct.length?end:s.final;
  // Pose, crack and first discharge share one contact, even for a volley.
  s.snapAt=s.first;
  s.ms=Math.max(s.first+(!s.reduced&&(s.power||s.kind==='forge')?434:310),
   s.final+(s.reduced?188:s.max||s.kind==='hades'||s.kind==='overload'?543:s.passive?220:s.portrait?395:305));
  planSounds(s);
  return s;
 }
 function planSounds(s){
  const cue=(id,time,rate=1)=>s.sounds.push({id,time,rate});
  if(!s.reduced){
   if(s.portrait||s.kind==='network'||s.shrine||s.kind==='decree'){
    const underworld=s.kind==='hades'||s.kind==='forge';
    cue(underworld?'jfGate':'jfRise',0,s.max?.91:1.08);
    if(s.shrine){
     const strike=({38:'kuParry',41:'kuEdge',42:'kuCut',43:'kuLock',47:'kuWard',49:'jfAnvil',50:'jfArc'})[s.n]||'jfRelic';
     cue(strike,Math.round(s.cutMs*.49),s.n===49?.92:s.n===43?.87:1.06);
    }
    if(s.kind==='artemis')cue('kuEdge',323,.9);
    if(s.kind==='poseidon')cue('jfSurge',298,.94);
    if(s.kind==='ares')cue('kuLock',327,1.08);
    if(s.kind==='hades')cue('kuRush',s.first-279,.96);
    if(s.max)cue('jfDraw',853,.98);
   }else if(s.thunder)cue('jfStatic',0,s.mega?1.04:1.16);
   else if(s.kind==='pitch'||s.kind==='trial')cue('jfRelic',0,1.13);
   else if(s.power)cue('jfRise',0,1.18);
   if(s.kind==='forge'||s.kind==='network')cue('jfRelic',s.first,.86);
   else if(s.kind==='decree')cue('jfBolt',s.first,.92);
   else if(s.icon!=null&&!s.attack&&!s.shrine){
    const sound=({2:'kuWard',4:'kuEdge',8:'jfAnvil',9:'kuRush',11:'kuWard'})[s.icon]||'jfRelic';
    cue(sound,s.first,1.05);
   }else if(s.kind==='ward')cue([-1,7,8,11,23,25].includes(s.n)?'kuWard':'jfRelic',s.first);
  }
  if(s.thunder&&s.mega&&s.beats.length)cue('jfSnap',s.snapAt);
  let last=-Infinity;
  for(const t of s.beats){
   if(t-last<(s.reduced?115:85)&&t!==s.final)continue;
   const hit=s.contacts.find(h=>h.at===t);
   const finish=t===s.mainEnd,main=!hit.extra;
   const rate=[1.01,.95,1.09,.97,1.04][hit.index%5];
   const small=['jfArc','jfFork','jfSpark'][hit.index%3];
   if(main&&s.kind==='zeus'){
    cue(s.max?'zeusMax':'zeus',t);
    if(s.max&&!s.reduced)cue('jfBlast',t+91,.88);
   }else if(main&&s.kind==='hades')cue('jfRift',t);
   else if(main&&s.kind==='knife')cue('kuTip',t,1.17);
   else if(main&&s.kind==='return')cue(hit.index?'kuCut':'kuParry',t,hit.index?.94:1.11);
   else if(main&&s.kind==='pitch')cue('kuLock',t,1.12);
   else if(main&&s.kind==='trial')cue('kuCut',t,.88);
   else if(main&&(s.icon===5||s.kind==='steel'||s.kind==='volley')){
    cue(finish?'kuLock':hit.index%2?'kuTip':'kuCut',t,rate);
   }else if(main&&s.kind==='flash')cue(finish?'jfBolt':hit.index?'kuParry':'kuCut',t,rate);
   else if(main&&s.icon===6)cue('jfArrow',t);
   else if(s.kind==='overload'&&finish)cue('jfBlast',t);
   else if(s.kind==='overload'&&!hit.index)cue('zeus',t,.96);
   else if(main&&s.kind==='relic')cue(s.icon===10?'kuTip':s.icon===3?'jfArrow':'kuCross',t,rate);
   else if(main&&finish||s.kind==='poseidon'&&!hit.index)cue('jfBolt',t,rate);
   else cue(small,t,rate);
   last=t;
  }
 }
 // Without motion, resolve a simultaneous lightning attack as one discharge.
 // The original events still drive damage and all non-lightning sounds.
 function instant(card,events,actor){
  if(!card||card.owner!=='jeff'||!actor.jeff?.mega)return;
  const s=design(card,actor.pillars?.length||0,true);
  if(!s.thunder)return;
  const hit=events.find(e=>e[0]>=0&&e[2]==='hit');
  if(!hit)return;
  Object.assign(s,{reduced:true,first:0,cutMs:0});
  return score(s,[hit],{delays:new Map()});
 }
 function artNames(s){
  const files=new Set();
  if(s.portrait)files.add(s.portrait);
  if(s.shrine)files.add(s.shrine);
  if(s.max||s.kind==='network'||s.kind==='decree')files.add('olympus');
  if(s.max||s.kind==='network'||s.kind==='volley'){
   const icons=s.kind==='volley'?s.order.map(i=>i+1):Array.from({length:12},(_,i)=>i);
   for(const i of icons)files.add(weapons[i]);
  }
  if(s.kind==='zeus'||s.kind==='overload'||s.kind==='flash')files.add(weapons[0]);
  if(s.icon!=null)files.add(weapons[s.icon]);
  if(s.kind==='steel')files.add(weapons[5]);
  if(s.kind==='knife'||s.kind==='return')files.add(weapons[9]);
  if(s.kind==='pitch'||s.kind==='trial'){
   files.add(weapons[s.order?.length?s.order.at(-1)+1:5]);
   if(s.kind==='pitch')files.add(weapons[5]);
  }
  if(s.kind==='hades')files.add('duelist');
  return [...files];
 }
 // Defer the large panels until a related card or hand is in play.
 function prepare(actor,saveData){
  if(!actor.jeff||matchMedia('(prefers-reduced-motion: reduce)').matches)return;
  const files=new Set(),j=actor.jeff;
  const ids=saveData?actor.hand||[]:[...(actor.deck||[]),...(actor.hand||[])];
  if(!j.permanent&&(!saveData||j.order.length>=2))files.add('consentes');
  if(!saveData&&j.order.length>=2)files.add('fulmen');
  for(const id of new Set(ids)){
   const card=cards[id];
   if(!card||card.owner!=='jeff')continue;
   const s=design(card,actor.pillars?.length||0,j.mega);s.order=j.order;
   for(const name of artNames(s))files.add(name);
   if(s.n===43)files.add('thirteenth');
  }
  if(battleArt.warm)battleArt.warm([...files].map(path));
  else for(const name of files)battleArt.load(path(name));
 }
 function live(s,events,units,flight,selector,rect,from){
  score(s,events,flight);
  const h=Math.round(rect.height*1280/rect.width);
  const src=main.querySelector(selector+' .jfSprite');
  const hero=src?point(src,rect):{x:from.x-60,y:from.y,h:from.size};
  const targets=new Map(units.map(u=>[u.i,{...u,h:u.size,foot:u.y+u.size*.39}]));
  const art=s.reduced?{}:load(artNames(s));
  const state={s,art,hero,h,targets};
  // The hand redraw may replace the sprite after the trajectory was captured.
  const release=jeffUI.castPose(selector,s,art);
  flight.jeffPosition=i=>{
   const p=targets.get(i);if(!p)return;
   return {x:rect.left+p.x*rect.width/1280,y:rect.top+(p.y-p.h*.2)*rect.width/1280};
  };
  const draw=(c,t)=>{
   release?.(t);
   jeffFields.draw(c,state,t);
  };
  draw.cleanup=()=>release?.(Infinity);
  return draw;
 }
 function ceremonyState(actor,complete,transform,h){
  const order=complete?Array.from({length:12},(_,i)=>i):[0,...actor.jeff.order.map(i=>i+1)];
  const art=load(['consentes','olympus','jeff-solo',...order.map(i=>weapons[i])]);
  const ms=complete&&transform?2010:complete?1580:1570;
  const cues=[[0,'jfRise'],[358,'jfRelic'],[ms-961,'jfDraw'],[ms-482,'zeus'],[ms-309,'jfFork']];
  if(complete&&transform)cues.push([744,'kuCross',.93]);
  cues.sort((a,b)=>a[0]-b[0]);
  return {order,art,complete,transform,h,ms,cues};
 }
 function ceremony(actor,complete,transform,delay=0){
  if(!motion||matchMedia('(prefers-reduced-motion: reduce)').matches)return 0;
  const battle=main.querySelector('.battle');
  if(!battle||battle.querySelector('.jfRite'))return 0;
  const scene=layer(battle,'jfRite');
  if(!scene)return 0;
  const {canvas,c,h}=scene;
  const state=ceremonyState(actor,complete,transform,h);
  const speed=effectSpeed(),start=performance.now();
  const {cues}=state;
  const wasInert=battle.inert;
  battle.inert=true;
  let next=0;
  function finish(){
   canvas.remove();
   battle.inert=wasInert;
  }
  function tick(now){
   const t=(now-start)*speed-delay;
   if(!canvas.isConnected||!motion||t>=state.ms)return finish();
   if(t>=0){
    try{
     while(next<cues.length&&t>=cues[next][0]){
      const [,id,rate]=cues[next++];gameAudio.play(id,rate);
     }
     c.clearRect(0,0,1280,h);
     jeffFields.ceremony(c,state,t);
    }catch(error){finish();throw error}
   }
   requestAnimationFrame(tick);
  }
  requestAnimationFrame(tick);
  return state.ms+delay;
 }
 return {design,select,score,instant,artNames,prepare,live,ceremony,ceremonyState};
})();

'use strict';
// Epilogue damage is independent of battle HP, the combat RNG and the solo archive.
const finale=(()=>{
 const scripts=typeof module==='undefined'?finaleDialogue:require('./finale-dialogue.js');
 // Keep the full exchange together, including the line on the result screen.
 // Renders keep the selected exchange. A new clear draws independently of battle RNG.
 const selected=new WeakMap(),pools=new Map();
 const questionAt=4.45;
 function nextExchange(key){
   if(!pools.has(key))pools.set(key,{remaining:[],last:null});
   const pool=pools.get(key);
   if(!pool.remaining.length)pool.remaining=scripts[key].slice();
   const choices=pool.remaining.length>1?pool.remaining.filter(row=>row!==pool.last):pool.remaining;
   pool.last=choices[Math.floor(Math.random()*choices.length)];
   pool.remaining.splice(pool.remaining.indexOf(pool.last),1);
   return pool.last;
 }
 const prefix=(typeof journal!=='undefined'&&journal.storagePrefix||'')+'pc19.kosuke.hit.';
 const anonymous=new WeakMap();
 function cleared(g){return g?.phase==='won'&&g.sector===3&&Object.hasOwn(scripts,g.key)}
 // A clear is worth 1,200 base points regardless of the number of strokes.
 // Each pair is the contact time in ms after the cut-in and its base value.
 const standard=[145,180,210,265,400];
 // 二人の鼓動 uses one score for the weapons, hit counter, damage and SE.
 // Timing is local to the attack, leaving the conversation beats untouched.
 const steamScore={
   minigun:Array.from({length:10},(_,i)=>[1290+65*i,10]),
   rocket:[[2590,85],[3040,105]],
   drill:[[3580,30],[3750,35],[3920,40],[4090,45],[4260,50]],
   pile:[[4960,135]],hammer:[[6030,175]],cannon:[[7700,400]]
 };
 const finishers={
   rime:{portrait:'alcor/rime-reversal.webp',lead:'氷の極光剣',name:'極光反転',extra:0,
     contacts:[625,1075,1450,1770,2790].map((ms,i)=>[ms,standard[i]])},
   violette:{portrait:'face',lead:'怪盗の予告状',name:'ロイヤルストレートフラッシュ',
     contacts:[1590,2250,2860,3420,4660].map((ms,i)=>[ms,standard[i]])},
   sumire:{portrait:'sumire/cutins/cut-0.webp',lead:'最後の大勝負',name:'JACKPOT',
     contacts:[1590,2200,3070,3660,4660].map((ms,i)=>[ms,standard[i]])},
   queen:{portrait:'queen/gaze.webp',lead:'第十三条',name:'私が法よ',
     contacts:[[1520,80],[2190,100],[2850,110],[3390,125],[3900,155],[4360,180],[5310,450]]},
   koga:{portrait:'koga/cut-1.webp',lead:'群れの王',name:'FULL COMBO!!',
     contacts:[[1660,30],[1960,35],[2260,40],
       [2630,45],[2760,45],[3060,50],[3190,50],[3490,55],[3620,55],
       [3950,60],[4060,60],[4170,60],[4430,65],[4540,65],[4650,65],[4910,75],[5030,75],[5270,270]]},
   concert:{portrait:'concert/cuts.png',lead:'熱狂ライブ',name:'砕星の終楽章',
     contacts:[[1620,60],[2300,90],[2890,120],[3400,150],[3830,180],[4210,240],[5260,360]]},
   eye:{sample:'eye-ending-point',portrait:'eye/sight-point-single.webp',lead:'魔眼・死点',name:'死点穿ち',
     contacts:[[3840,1200]]},
   steam:{portrait:'steam/overdrive.webp',lead:'蒸気心臓',name:'二人の鼓動',extra:5000,
     contacts:Object.values(steamScore).flat()},
   yato:{sample:'ya-ending-nine',portrait:'yato/cut-4.webp',lead:'終ノ太刀',name:'九重雪月花',
     contacts:[[1920,70],[2150,75],[2380,85],[2700,90],[2910,95],[3120,105],[3400,110],[3590,120],[4280,450]]}
 };
 function damage(ascent,key){
   const level=Number.isInteger(ascent)?Math.min(10,Math.max(0,ascent)):0;
   const base=finishers[key]?.contacts.map(([,points])=>points)??standard;
   const hits=base.map(n=>n*(5+level)/5);
   return {level,hits,rate:((5+level)/5).toFixed(1),amount:hits.reduce((a,b)=>a+b,0)};
 }
 // One immutable entry per clear prevents resyncs or simultaneous tabs overwriting a total.
 function runId(g){
   if(g.coop)return 'party.'+window.online?.inkId+'.'+g.seed+'.'+g.key;
   if(g.record?.id)return g.record.id;
   if(!anonymous.has(g))anonymous.set(g,crypto.randomUUID());
   return anonymous.get(g);
 }
 function record(g){
   if(!cleared(g)||g.lab)return;
   try{
     const key=prefix+runId(g);
     if(localStorage.getItem(key)===null)localStorage.setItem(key,String(damage(g.ascent,g.key).amount));
     return true;
   }catch{return false}
 }
 function total(){
   try{
     let sum=0;
     for(let i=0;i<localStorage.length;i++){
       const key=localStorage.key(i);
       if(!key?.startsWith(prefix))continue;
       const value=Number(localStorage.getItem(key));
       if(Number.isSafeInteger(value)&&value>0)sum+=value;
     }
     return sum;
   }catch{return null}
 }
 const number=n=>n.toLocaleString('ja-JP');
 // Keep the dialogue, SE, score, stage and chapter picker on the same clock.
 // Both Yato mixes run from 8.450 to 14.550. All times below are in seconds.
 function timeline(key){
   const special=!!finishers[key],extra=special?finishers[key].extra??2200:0;
   const attacks=special?finishers[key].contacts.map(([ms])=>(8450+ms)/1000):
     [8.98,9.49,9.96,10.38,11.24];
   const guns=key==='steam'?Object.entries(steamScore):null;
   return {special,attacks,start:8.45,reply:(12350+extra)/1000,repel:(17550+extra)/1000,
     ...(guns?{weapons:guns.flatMap(([key,group])=>group.map(()=>key))}:{}),
     pressure:(18950+extra)/1000,gravity:(19550+extra)/1000,duration:(21800+extra)/1000,delay:extra/1000};
 }
 // Reuse the battle samples. Their audible attacks begin at different points
 // in the recording, so start them during the character's wind-up.
 const attackSounds={
   chain:['chain','chain','chain','chain','chain'],
   blood:['claw','claw','claw','claw','claw'],
   ice:['shot','shot','shot','shot','shatter'],
   alcor:['blade','blade','blade','blade','blade'],
   jeff:['thunder','thunder','thunder','thunder','zeus'],
   concert:['lcLow','lcPulse','lcStorm','lcMoon','lcBass','lcFlare','lcFinal'],
   kanade:['kanadeHit','shionHit','kanadeHit','shionHit','kanadeHit'],
   elias:['eliasNeedle','miraImpact','eliasNeedle','miraImpact','miraImpact']
 };
 const lead={eliasNeedle:.065,miraImpact2:.081,miraImpact3:.125,miraImpact5:.135,kgBite:.035,kgRake:.08,kgRend:.065,chain:.27,claw:.10,shot:.16,shatter:.015,iai:.13,blade:.12,thunder:.06,
   zeus:.08,kanadeHit:.07,shionHit:.09};
 function audioCues(key,speed,stage=1){
   const clock=timeline(key);
   const {attacks,start,reply,repel,duration,special,weapons}=clock;
   const pair=key==='elias'?(typeof module==='undefined'?eliasAttacks:require('./audio.js').eliasAttacks):null;
   const cues=[];
   if(key==='rime'){
     const style=typeof module==='undefined'?rimeStyle:require('./rime-style.js');
     const spec=style.endingScore(clock);
     for(const {id,time,rate,gain} of style.sounds(spec,speed)){
       cues.push({id,at:start+time/1000,rate,level:gain});
     }
   }else if(key==='violette'||key==='sumire'){
     const casino=key==='sumire',rush=speed===2?1.28:1;
     const sounds=casino?['bj-strike','bj-twenty-one','bj-reel-lock','bj-reel-lock','bj-jackpot']:
       ['vt-thrust','vt-cross','vt-edge','vt-thrust','vt-royal'];
     const leads=casino?[.055,.10,.026,.026,.17]:[.035,.052,.035,.035,.09];
     cues.push({at:start+.045,id:casino?'bj-shuffle':'vt-veil',rate:rush},
       {at:start+.4,id:casino?'bj-deal':'vt-deal',rate:1.08*rush});
     attacks.forEach((at,i)=>{
       if(i===4)cues.push({at:at-.78,id:casino?'bj-roll':'vt-spin',rate:rush});
       cues.push({at:at-leads[i]*speed,id:sounds[i],rate:i===4?rush:.92+.086*i});
     });
     cues.push({at:attacks[4]+.12,id:casino?'bj-coins':'vt-suit',rate:1.08*rush});
   }else if(key==='koga'){
     cues.push({at:start+.035,id:'kgSign',rate:1.06},{at:start+.185,id:'kgCrown',rate:1},
       {at:start+.37,id:'kgTriple',rate:1},{at:attacks[0]-.22*speed,id:'kgSingle',rate:1.1});
     const pairStarts=[3,5,7],tripleStarts=[9,12,15];
     for(const [i,at] of attacks.entries()){
       if(pairStarts.includes(i))cues.push({at:at-.11*speed,id:'kgDouble',rate:speed===2?1.42:1.12});
       else if(i===9)cues.push({at:at-.24*speed,id:'kgTriple',rate:speed===2?1.35:1.08});
       const final=i===attacks.length-1;
       const id=final?'kgHeavy':tripleStarts.includes(i)?'kgRend':i%2?'kgRake':'kgBite';
       cues.push({at:at-(lead[id]||.035)*speed,id,rate:final ? .86:1+(i%3)*.095});
     }
     cues.sort((a,b)=>a.at-b.at);
   }else if(key==='steam'){
     const motor=speed===2?1.42:1;
     const first=mode=>attacks[weapons.indexOf(mode)];
     const hammer=first('hammer'),shot=first('cannon');
     cues.push({at:start+.035,id:'stHeartbeat',rate:motor},
       {at:start+.59,id:'stHeartbeat',rate:1.12*motor},
       {at:start+.8,id:'st-lock',rate:1.32},
       {at:first('minigun')-.27,id:'st-spin',rate:motor,level:.56},
       {at:first('rocket')-.37,id:'st-jet',rate:motor},
       {at:attacks[weapons.lastIndexOf('rocket')]-.18,id:'st-jet',rate:1.38},
       {at:first('drill')-.46,id:'st-spin',rate:motor},
       {at:first('drill')-.16,id:'st-grind',rate:1.04*motor},
       {at:first('pile')-.44,id:'st-lock',rate:1.18},
       {at:first('pile')-.13,id:'st-jet',rate:1.58,level:.56},
       {at:first('pile')+.16,id:'st-rewind',rate:1.47},
       {at:hammer-.61,id:'stHeartbeat',rate:.9*motor},
       {at:hammer-.26,id:'st-jet',rate:1.31},
       {at:hammer+.37,id:'st-lock',rate:.79},
       {at:shot-.95,id:'st-charge',rate:motor},
       {at:shot+.48,id:'st-rewind',rate:.9},
       {at:repel+.36,id:'st-jet',rate:.84},
       {at:repel+2.27,id:'st-lock',rate:.79},
       {at:repel+2.94,id:'stHeartbeat',rate:.93});
     for(const [i,at] of attacks.entries()){
       const mode=weapons[i],n=i-weapons.indexOf(mode);
       const impact=(id,lead,rate,level=1)=>cues.push({id:'st-'+id,at:at-lead*speed,rate,level});
       if(mode==='minigun')impact('bolt',.014,1.4+.041*n,speed===2?.42:.55);
       else if(mode==='rocket')impact('slam',.019,n?1.18:.98);
       else if(mode==='drill'&&mode===weapons[i+1])impact('bolt',.01,.94+n*.14);
       else if(mode==='drill')impact('slam',.018,.91);
       else if(mode==='pile')impact('slam',.025,1.07);
       else if(mode==='hammer')impact('slam',.046,.74);
       else impact('cannon',.07,.92);
     }
   }else if(key==='queen'){
     cues.push({at:start+.045,id:'fingerSnap',rate:1},{at:start+.134,id:'rqThrone',rate:.79},
       {at:start+.48,id:'ya-draw',rate:.85},{at:start+.93,id:'rqCoronet',rate:1.16});
     attacks.forEach((at,i)=>{
       const final=i===attacks.length-1;
       cues.push({at:at-.07*speed,id:final?'ya-secret-edge':i%2?'ya-cross':'ya-silver',rate:final?.78:i%2?.8:1.13});
       if(final)cues.push({at:at+.018,id:'rqVerdict',rate:.78});
     });
     // After the last line, a second order fails. The seal splits before
     // the impact already present in the shared Kosuke recording.
     cues.push({at:repel+.343,id:'fingerSnap',rate:.88},
       {at:repel+.85,id:'rqFracture',rate:.87},
       {at:repel+2.30,id:'rqFall',rate:.84});
   }else if(key==='concert'){
     cues.push({at:start+.05,id:'lcRise',rate:1},{at:start+.35,id:'lcCrowd',rate:1.06},{at:start+.96,id:'lcHalo',rate:1});
     attacks.forEach((at,i)=>{
       const id=attackSounds.concert[i];
       if(i===6)cues.push({at:at-.64,id:'lcRise',rate:1.2});
       cues.push({at:at-.006*speed,id,rate:1});
     });
     cues.push({at:attacks.at(-1)+.11,id:'lcCrowd',rate:.92});
   }else if(special)cues.push({at:start,until:reply,id:finishers[key].sample+(speed===2?'-fast':''),rate:1});
   else attackSounds[key].forEach((id,i)=>{
     if(pair&&id==='eliasNeedle')cues.push({at:attacks[i]-.22,id:'eliasLaunch',rate:1});
     const hit=pair&&(id==='miraImpact'?pair.mira[stage-1]:pair.needle);
     cues.push({
       at:attacks[i]-Math.min(.28,(hit?hit.lead/1000:lead[id])*speed),id:hit?.id??id,
       rate:key==='blood'?1+(i%3-1)*.055:key==='chain'?1+i*.065:1
     });
   });
   // Both performers are in the fifth pose.
   if(key==='kanade')cues.push({at:attacks[4]-.025,id:'shionHit',rate:1});
   cues.push({at:repel,until:duration,id:speed===2?'kosukeGravityFast':'kosukeGravity',rate:1,gravity:true});
   if(key==='queen'||key==='steam')cues.sort((a,b)=>a.at-b.at);
   return cues;
 }
 // The standalone ending gallery also uses this effect without the game UI.
 const gallery=new Map();
 function galleryImage(file){
   if(!gallery.has(file)){
     const image=new Image();
     image.decoding='async';
     image.src='assets/images/'+(/yato[./]|koga[./]|^(?:alcor|eye|concert|sumire|steam)\//.test(file)?'web/'+file.replace(/\.png$/,'.webp'):file);
     image.decode?.().catch(()=>{});
     gallery.set(file,image);
   }
   return gallery.get(file);
 }
 const reduced=()=>window.matchMedia('(prefers-reduced-motion: reduce)').matches;
 function preload(key){
   if(!scripts[key]||reduced())return;
   return artwork(key);
 }
 function styleFor(key){
   if(key==='rime'&&typeof rimeStyle!=='undefined')return rimeStyle;
   if((key==='violette'||key==='sumire')&&typeof sumireScenes!=='undefined')return sumireScenes[key];
   if(key==='queen'&&typeof queenFX!=='undefined')return queenFX;
   if(key==='steam'&&typeof steamFX!=='undefined')return steamFX;
   if(key==='koga'&&typeof gravityStage!=='undefined')return gravityStage.koga;
   if(key==='concert'&&typeof concertFX!=='undefined')return concertFX;
   if(key==='eye'&&typeof eyeStyle!=='undefined')return eyeStyle;
   if(key==='yato'&&typeof yatoStyle!=='undefined')return yatoStyle;
 }
 function artwork(key){
   const load=typeof battleArt==='undefined'?galleryImage:battleArt.image;
   const art={sky:load('finale/sky.webp'),boss:load('finale/kosuke.webp'),cut:load('finale/cut.webp'),
     hero:load(key==='rime'?'alcor/rime-swing.webp':key==='steam'?'steam/battle.webp':key==='sumire'?'sumire/battle/sheets/finale.webp':key==='queen'?'queen/stance.webp':key==='concert'?'concert-stance.png':'finale/'+key+'.webp'),face:load(key==='rime'?'alcor/rime.webp':key==='steam'?'steam/select.webp':key==='sumire'?'sumire/select.webp':key==='queen'?'queen/select.webp':key==='concert'?'kanade-another-live.png':key==='kanade'?'kanade.png':'select-'+key+'.png')};
   if(key==='rime')art.reaction=load('alcor/rime-react.webp');
   if(key==='sumire'&&!styleFor(key)){
     art.win=load('sumire/fx/atlas/win-4.webp');
     art.chip=load('sumire/table/chips/gold.webp');
     art.sevens=['s7','d7','c7'].map(name=>load('sumire/table/faces/'+name+'.webp'));
   }
   for(const file of styleFor(key)?.endingFiles??[])art[file]=load(file);
   return art;
 }
 function result(summary,g,auto,speed){
   // Only the real clear path writes. The gallery and the lab share the presentation.
   const {amount,level,rate,hits}=damage(g.ascent,g.key);
   const saved=record(g);
   const sum=g.lab?null:total();
   summary.classList.add('thirdClear');
   const box=document.createElement('div');
   box.className='kosukeResult';
   box.innerHTML='<div class="kosukePhoto" aria-hidden="true"></div><div class="kosukeScore">'+
     '<strong>神門 甲介</strong><span>A'+level+' ×'+rate+' ／ '+hits.length+' HIT</span></div>'+
     '<div><span>今回のダメージ</span><b>'+number(amount)+'</b></div>'+
     '<div><span>このブラウザの累計</span><b class="kosukeTotal"></b></div>';
   const output=box.querySelector('.kosukeTotal');
   output.textContent=g.lab?'集計対象外':sum===null?'取得不可':number(sum);
   if(saved===false){
     const error=document.createElement('small');
     error.textContent='今回のダメージを保存できませんでした';
     box.append(error);
   }
   summary.querySelector('.stats').before(box);
   if(!selected.has(g))selected.set(g,nextExchange(g.key));
   const script=selected.get(g);
   // null selects a loss. A silent clear still uses the clear backdrop and heading.
   const showPose=defeatFX.result(summary,g,script.last??'',auto);
   if(auto)play(g,speed,script,showPose);
 }
 if(typeof window!=='undefined')window.addEventListener('storage',e=>{
   if(e.key&&!e.key.startsWith(prefix))return;
   const output=document.querySelector('.kosukeTotal');
   if(output&&game&&!game.lab)output.textContent=number(total()??0);
 });

 // One seekable presentation. Only play() runs a clock or advances the game UI.
 function duel(g,script){
   const {key,hero}=g,score=damage(g.ascent,key),art=artwork(key);
   const clock=timeline(key);
   const {special,start,attacks,reply,repel,pressure,gravity,duration}=clock;
   const scene=document.createElement('dialog');
   scene.className='finaleScene';
   scene.dataset.hero=key;
   scene.setAttribute('aria-label','第3層突破　神門甲介との対決');
   scene.style.setProperty('--hero',hero.color);
   scene.innerHTML='<canvas width="16" height="9" aria-hidden="true"></canvas>'+
     '<div class="finaleCut"></div><div class="finaleText" aria-live="polite"><b></b><p></p></div>'+
     '<div class="finaleHits"><small>神門 甲介　／　A'+score.level+' ×'+score.rate+'</small><strong></strong><span></span></div>'+
     '<div class="finaleMove">超重力</div><div class="finaleControls"><button type="button">次へ　›</button>'+
     '<button type="button">スキップ　»</button></div><div class="finaleTime"></div>';
   const find=s=>scene.querySelector(s);
   const panel=find('.finaleText'),cut=find('.finaleCut'),bar=find('.finaleTime'),hits=find('.finaleHits');
   const [next,skip]=scene.querySelectorAll('button');
   const beats=[
     [.7,questionAt,'神門 甲介',script.greeting,art.cut,'greeting'],
     [questionAt,start,key==='concert'?'鳴瀬 奏＆シオン':hero.name,script.question,art.face,'question'],
     [reply,repel,'神門 甲介',script.answer,art.cut,'reply']
   ].filter(beat=>beat[3]);
   // Skip the missing hero turn on the shared visual and sound clock.
   const omitted=script.question?0:start-questionAt;
   const finisher=styleFor(key)?.ending?.(art,clock,score.hits);
   if(finisher){
     const {portrait,lead,name}=finishers[key];
     const seal=document.createElement('div');
     seal.className='finaleArt '+(key==='rime'?'finaleRime':finisher.liveStage?'finaleCards':key==='steam'?'finaleSteam':key==='koga'?'finaleKoga':key==='concert'?'finaleLive':key==='eye'?'finalePoint':key==='queen'?'finaleQueen':'finaleNine');
     seal.setAttribute('aria-hidden','true');
     seal.innerHTML='<i></i><b>'+lead+'</b><strong>'+name+'</strong>';
     seal.firstChild.style.backgroundImage='url("'+art[portrait].src+'")';
     hits.after(seal);
   }
   const move=find('.finaleMove');
   let phase,hitCount=0;
   function present(t){
     const step=beats.find(b=>t>=b[0]&&t<b[1]);
     const state=step?.[5]||(t<.7?'arrival':t<reply?'assault':t<gravity?'repulsion':'gravity');
     const changed=state!==phase;
     if(changed){
       phase=scene.dataset.phase=state;
       if(!step&&document.activeElement===next)skip.focus({preventScroll:true});
       next.hidden=!step;
       if(step){
         panel.querySelector('b').textContent=step[2];
         panel.querySelector('p').textContent=step[3];
         cut.style.backgroundImage=step[4].naturalWidth?'url("'+step[4].src+'")':'none';
       }
     }
     if(step){
       const alpha=Math.min(1,(t-step[0])/.22,(step[1]-t)/.19);
       if(changed||alpha<1||cut.style.opacity!=='1'){
         cut.style.opacity=panel.style.opacity=alpha;
         cut.style.transform='translateX('+(state==='question'?-1:1)*8*(1-alpha)+'%)';
       }
     }
     let count=0;
     while(count<attacks.length&&t>=attacks[count])count++;
     if(count!==hitCount){
       hitCount=count;
       if(special)hits.dataset.stroke=count;
       if(clock.weapons)hits.dataset.weapon=clock.weapons[count-1]||'';
       hits.querySelector('span').textContent=count+' HIT';
       hits.querySelector('strong').textContent=number(score.hits.slice(0,count).reduce((a,b)=>a+b,0));
     }
     const label=t>=repel&&t<pressure?'斥力':'超重力';
     if(move.textContent!==label)move.textContent=label;
     const hide=!count||state!=='assault';
     if(hits.hidden!==hide)hits.hidden=hide;
     const elapsed=omitted&&t>=questionAt?Math.max(questionAt,t-omitted):t;
     bar.style.transform='scaleX('+elapsed/(duration-omitted)+')';
     return {step,changed};
   }
   function paint(ctx,t,narrow){
     // The gravity counter has a fixed choreography across the roster. Shift
     // its local clock only after the longer attack, including direct seeks.
     const attack=finisher&&t>=start&&t<reply&&finisher.ready();
     const live=key==='queen'||finisher?.liveStage;
     const time=t>=reply?t-clock.delay:attack&&!live?start+(t-start)*3.9/(reply-start):t;
     const stage=(projectile,melee)=>gravityStage.draw(ctx,art,key,hero.color,time,attack&&!live?[]:attacks,score.hits,narrow,false,projectile,melee);
     if(attack)finisher.draw(ctx,Math.round((t-start)*1000),narrow,stage);
     else if(special&&t>=reply)gravityStage.draw(ctx,art,key,hero.color,time,[],[],narrow);
     else stage();
   }
   return {scene,art,beats,duration,next,skip,present,paint,clock,omitted};
 }
 function play(g,speed,script,showPose){
   if(!cleared(g)||reduced()||document.querySelector('.finaleScene,.defeatScene'))return showPose();
   const {key}=g;
   const {scene,art,duration,next,skip,present,paint,omitted}=duel(g,script);
   defeatFX.preload(key,true);
   // Prefer a software-backed surface for this sequence. Accelerated 2D canvases
   // can lose their shared GPU context during the first additive impact on Edge.
   const context=el=>el.getContext('2d',{alpha:false,willReadFrequently:true});
   let canvas=scene.querySelector('canvas'),ctx=context(canvas),resized=true,recovered=false;
   if(!ctx)return showPose();
   const stage=key==='elias'&&g.elias?eliasKit.miraStage(g.elias.strength):1;
   const cues=audioCues(key,speed,stage),stops=[];
   let frame,start,beat,nextCue=0,lastTime=0,closed=false,lastPaint=-Infinity;
   // Bound the software canvas on high-DPI phones. The dialogue and HUD are DOM elements.
   const mobile=matchMedia('(max-width:700px), (pointer:coarse) and (max-width:1100px)').matches;
   const minUnits=mobile?32:60;
   let maxUnits=mobile?54:90,sampleStart=0,samples=0;
   const valid=()=>game?.key===key&&cleared(game)&&main.querySelector('.thirdClear');
   function resize(){resized=true;samples=0}
   function fitCanvas(){
     resized=false;
     // Match the pixels on screen, keeping the original 16:9 camera and upper bound.
     const units=Math.min(maxUnits,Math.max(1,Math.ceil(canvas.clientWidth*devicePixelRatio/16)));
     if(canvas.width===units*16)return;
     canvas.width=units*16;canvas.height=units*9;
     lastPaint=-Infinity;
   }
   // On slower devices only, reduce the action buffer once per sustained slowdown.
   // Keep text at native resolution. Resizing and painting share the same frame.
   function sampleAction(now){
     if(samples++===0)sampleStart=now;
     if(samples<13)return;
     const elapsed=now-sampleStart;
     if(elapsed>(mobile?480:300)&&elapsed<(mobile?2400:1100)&&canvas.width>minUnits*16){
       maxUnits=Math.max(minUnits,Math.floor(canvas.width/16*.8));
       resized=true;
     }
     samples=0;
   }
   // If the browser still loses the surface, rebuild it once on the existing
   // timeline. Never replay dialogue, hits, audio or the saved clear.
   scene.addEventListener('contextlost',event=>{
     if(closed||event.target!==canvas)return;
     if(recovered)return close(true);
     recovered=true;
     const replacement=canvas.cloneNode(false);
     const fresh=context(replacement);
     if(!fresh)return close(true);
     canvas.replaceWith(replacement);
     canvas=replacement;ctx=fresh;lastPaint=-Infinity;
   },true);
   function close(finished=false){
     if(closed)return;
     closed=true;cancelAnimationFrame(frame);
     window.removeEventListener('resize',resize);
     scene.close();scene.remove();
     canvas.width=0;
     for(const stop of stops)stop();
     if(!valid())return;
     if(!finished||!defeatFX.play(g,speed,script.last??''))showPose();
   }
   function advance(){
     if(beat&&start!=null)start-=Math.max(0,beat[1]-lastTime)*1000/speed;
     beat=null;
   }
   skip.onclick=()=>close();
   // Keep keyboard focus inside the dialog when the dialogue button disappears.
   next.hidden=true;
   next.onclick=advance;
   scene.onkeydown=e=>{
     if(e.key==='Escape'){e.preventDefault();e.stopPropagation();close()}
   };
   scene.oncancel=()=>close();
   document.body.append(scene);scene.showModal();
   window.addEventListener('resize',resize);
   const opened=performance.now();
   const narrow=matchMedia('(max-aspect-ratio: 4/3)');
   function playCues(t){
     while(nextCue<cues.length&&t>=cues[nextCue].at){
       const cue=cues[nextCue++],late=(t-cue.at)/speed;
       if(typeof gameAudio==='undefined'||(cue.until?t>=cue.until:late>.22))continue;
       // Long recordings share the visual clock even after a slow frame or skip.
       const offset=cue.until&&late>.015?late:0;
       try{
         const stop=gameAudio.play(cue.id,cue.rate,offset,cue.level);
         if(typeof stop==='function')stops.push(stop);
       }catch(error){console.warn('SEを再生できませんでした',error)}
     }
   }
   function tick(now){
     try{renderFrame(now)}
     catch(error){
       // A failed frame must not strand the player inside a modal above the clear result.
       console.error('神門甲介の演出を続行できませんでした',error);
       close(true);
     }
   }
   function renderFrame(now){
     if(!valid()||!scene.open)return close();
     if(start==null){
       if(![art.sky,art.boss,art.hero,art.cut,art.face].every(im=>im.complete)){
         if(now-opened>4500)return close();
         frame=requestAnimationFrame(tick);return;
       }
       if(!art.boss.naturalWidth||!art.hero.naturalWidth||!art.sky.naturalWidth)return close();
       start=now;
     }
     const elapsed=(now-start)*speed/1000;
     const t=elapsed<questionAt?elapsed:elapsed+omitted;
     if(t>=duration)return close(true);
     const {step,changed}=present(t);
     if(changed)beat=step;
     playCues(t);
     // Only the distant particles move behind the dialogue. Keep text, SE, hits
     // and the clock at full refresh, and always draw the first frame of a beat.
     if(changed)samples=0;
     if(!step&&t>=8.45)sampleAction(now);
     if(resized)fitCanvas();
     const interval=1000/(step&&t>=1.55?15:mobile?30:60);
     if(changed||now-lastPaint>=interval-1){
       paint(ctx,t,narrow.matches);
       lastPaint=now;
     }
     lastTime=t;
     frame=requestAnimationFrame(tick);
   }
   frame=requestAnimationFrame(tick);
 }
 return {cleared,damage,record,total,preload,result,nextExchange,audioCues,duel,timeline};
})();
if(typeof module!=='undefined')module.exports=finale;

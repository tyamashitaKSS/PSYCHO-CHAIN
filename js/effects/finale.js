'use strict';
// Epilogue damage is independent of battle HP, the combat RNG and the solo archive.
const finale=(()=>{
 const scripts=typeof module==='undefined'?finaleDialogue:require('./finale-dialogue.js');
 // Keep the full exchange together, including the line on the result screen.
 // Renders keep the selected exchange. A new clear draws independently of battle RNG.
 const selected=new WeakMap(),pools=new Map();
 function nextExchange(key){
   if(!pools.has(key))pools.set(key,{remaining:[],last:null});
   const pool=pools.get(key);
   if(!pool.remaining.length)pool.remaining=scripts[key].slice();
   const choices=pool.remaining.length>1?pool.remaining.filter(row=>row!==pool.last):pool.remaining;
   pool.last=choices[Math.floor(Math.random()*choices.length)];
   pool.remaining.splice(pool.remaining.indexOf(pool.last),1);
   return pool.last;
 }
 const prefix='pc19.kosuke.hit.';
 const anonymous=new WeakMap();
 function cleared(g){return g?.phase==='won'&&g.sector===3&&Object.hasOwn(scripts,g.key)}
 function damage(ascent){
   const level=Number.isInteger(ascent)?Math.min(10,Math.max(0,ascent)):0;
   const hits=[145,180,210,265,400].map(n=>n*(5+level)/5);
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
     if(localStorage.getItem(key)===null)localStorage.setItem(key,String(damage(g.ascent).amount));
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
 const attacks=[8.98,9.49,9.96,10.38,11.24];
 // Reuse the battle samples. Their audible attacks begin at different points
 // in the recording, so start them during the character's wind-up.
 const attackSounds={
   chain:['chain','chain','chain','chain','chain'],
   blood:['claw','claw','claw','claw','claw'],
   ice:['shot','shot','shot','shot','shatter'],
   eye:['iai','blade','iai','blade','iai'],
   alcor:['blade','blade','blade','blade','blade'],
   jeff:['thunder','thunder','thunder','thunder','zeus'],
   kanade:['kanadeHit','shionHit','kanadeHit','shionHit','kanadeHit'],
   violette:['violetteHit','violetteHit','violetteHit','violetteHit','violetteHit'],
   elias:['eliasNeedle','miraImpact','eliasNeedle','miraImpact','miraImpact']
 };
 const lead={chain:.27,claw:.10,shot:.16,shatter:.015,iai:.13,blade:.12,thunder:.06,
   zeus:.08,kanadeHit:.07,shionHit:.09,violetteHit:.035};
 function audioCues(key,speed,stage=1){
   const pair=key==='elias'?(typeof module==='undefined'?eliasAttacks:require('./audio.js').eliasAttacks):null;
   const cues=[];
   attackSounds[key].forEach((id,i)=>{
     if(id==='eliasNeedle')cues.push({at:attacks[i]-.22,id:'eliasLaunch',rate:1});
     const hit=pair&&(id==='miraImpact'?pair.mira[stage-1]:pair.needle);
     cues.push({
       at:attacks[i]-Math.min(.28,(hit?hit.lead/1000:lead[id])*speed),id:hit?.id??id,
       rate:key==='blood'?1+(i%3-1)*.055:key==='chain'?1+i*.065:1
     });
   });
   // Both performers are in the fifth pose.
   if(key==='kanade')cues.push({at:attacks[4]-.025,id:'shionHit',rate:1});
   cues.push({at:17.55,id:speed===2?'kosukeGravityFast':'kosukeGravity',rate:1,gravity:true});
   return cues;
 }
 // The standalone ending gallery also uses this effect without the game UI.
 const gallery=new Map();
 function galleryImage(file){
   if(!gallery.has(file)){
     const image=new Image();
     image.decoding='async';
     image.src='assets/images/'+file;
     image.decode?.().catch(()=>{});
     gallery.set(file,image);
   }
   return gallery.get(file);
 }
 const reduced=()=>window.matchMedia('(prefers-reduced-motion: reduce)').matches;
 function preload(key){
   if(!scripts[key]||reduced())return;
   const load=typeof battleArt==='undefined'?galleryImage:battleArt.image;
   return {sky:load('finale/sky.webp'),boss:load('finale/kosuke.webp'),cut:load('finale/cut.webp'),
     hero:load('finale/'+key+'.webp'),face:load(key==='kanade'?'kanade.png':'select-'+key+'.png')};
 }
 function result(summary,g,auto,speed){
   // Only the real clear path writes. The gallery and the lab share the presentation.
   const {amount,level,rate}=damage(g.ascent);
   const saved=record(g);
   const sum=g.lab?null:total();
   summary.classList.add('thirdClear');
   const box=document.createElement('div');
   box.className='kosukeResult';
   box.innerHTML='<div class="kosukePhoto" aria-hidden="true"></div><div class="kosukeScore">'+
     '<strong>神門 甲介</strong><span>A'+level+' ×'+rate+' ／ 5 HIT</span></div>'+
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
   const showPose=defeatFX.result(summary,g,script.last,auto);
   if(auto)play(g,speed,script,showPose);
 }
 if(typeof window!=='undefined')window.addEventListener('storage',e=>{
   if(e.key&&!e.key.startsWith(prefix))return;
   const output=document.querySelector('.kosukeTotal');
   if(output&&game&&!game.lab)output.textContent=number(total()??0);
 });

 function play(g,speed,script,showPose){
   if(!cleared(g)||reduced()||document.querySelector('.finaleScene,.defeatScene'))return showPose();
   const {key,hero}=g,score=damage(g.ascent),art=preload(key);
   defeatFX.preload(key);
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
   // Prefer a software-backed surface for this sequence. Accelerated 2D canvases
   // can lose their shared GPU context during the first additive impact on Edge.
   const context=el=>el.getContext('2d',{alpha:false,willReadFrequently:true});
   let canvas=find('canvas'),ctx=context(canvas),resized=true,recovered=false;
   if(!ctx)return showPose();
   const panel=find('.finaleText'),cut=find('.finaleCut'),bar=find('.finaleTime'),hits=find('.finaleHits');
   const [next,skip]=scene.querySelectorAll('button');
   const beats=[
     [.7,4.45,'神門 甲介',script.greeting,art.cut,'greeting'],
     [4.45,8.45,hero.name,script.question,art.face,'question'],
     [12.35,17.55,'神門 甲介',script.answer,art.cut,'reply']
   ];
   const duration=21.8;
   const stage=key==='elias'&&g.elias?eliasKit.miraStage(g.elias.strength):1;
   const cues=audioCues(key,speed,stage),stops=[];
   let frame,start,phase,beat,nextHit=0,nextCue=0,lastTime=0,closed=false,lastPaint=-Infinity;
   let maxUnits=90,sampleStart=0,samples=0;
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
     if(elapsed>300&&elapsed<1100&&canvas.width>960){
       maxUnits=Math.max(60,Math.floor(canvas.width/16*.8));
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
     if(!finished||!defeatFX.play(g,speed,script.last))showPose();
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
       if(typeof gameAudio==='undefined'||(!cue.gravity&&late>.22))continue;
       // Keep the crush on the impact frame even after a slow frame or a dialogue skip.
       const offset=cue.gravity&&late>.035?late:0;
       try{
         const stop=gameAudio.play(cue.id,cue.rate,offset);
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
       if(!Object.values(art).every(im=>im.complete)){
         if(now-opened>4500)return close();
         frame=requestAnimationFrame(tick);return;
       }
       if(!art.boss.naturalWidth||!art.hero.naturalWidth||!art.sky.naturalWidth)return close();
       start=now;
     }
     const t=(now-start)*speed/1000;
     if(t>=duration)return close(true);
     const step=beats.find(b=>t>=b[0]&&t<b[1]);
     const state=step?.[5]||(t<.7?'arrival':t<12.35?'assault':t<19.55?'repulsion':'gravity');
     const changed=state!==phase;
     if(changed){
       phase=scene.dataset.phase=state;
       beat=step;
       if(!step&&document.activeElement===next)skip.focus({preventScroll:true});
       next.hidden=!step;
       if(step){
         panel.querySelector('b').textContent=step[2];
         panel.querySelector('p').textContent=step[3];
         cut.style.backgroundImage=step[4].naturalWidth?'url("'+step[4].src+'")':'none';
         cut.style.backgroundPosition=state==='reply'?'center bottom':state==='greeting'?'center top':'center 38%';
       }
     }
     if(step){
       const alpha=Math.min(1,(t-step[0])/.22,(step[1]-t)/.19);
       if(changed||alpha<1||cut.style.opacity!=='1'){
         cut.style.opacity=panel.style.opacity=alpha;
         cut.style.transform='translateX('+(state==='question'?-1:1)*8*(1-alpha)+'%)';
       }
     }
     while(nextHit<attacks.length&&t>=attacks[nextHit]){
       nextHit++;
       hits.querySelector('span').textContent=nextHit+' HIT';
       hits.querySelector('strong').textContent=number(score.hits.slice(0,nextHit).reduce((a,b)=>a+b));
     }
     playCues(t);
     if(lastTime<17.55&&t>=17.55)find('.finaleMove').textContent='斥力';
     if(lastTime<18.95&&t>=18.95)find('.finaleMove').textContent='超重力';
     const hide=!nextHit||state!=='assault';
     if(hits.hidden!==hide)hits.hidden=hide;
     bar.style.transform='scaleX('+t/duration+')';
     // Only the distant particles move behind the dialogue. Keep text, SE, hits
     // and the clock at full refresh, and always draw the first frame of a beat.
     if(changed)samples=0;
     if(!step&&t>=8.45)sampleAction(now);
     if(resized)fitCanvas();
     const interval=step&&t>=1.55?1000/15:1000/60;
     if(changed||now-lastPaint>=interval-1){
       gravityStage.draw(ctx,art,key,hero.color,t,attacks,score.hits,narrow.matches);
       lastPaint=now;
     }
     lastTime=t;
     frame=requestAnimationFrame(tick);
   }
   frame=requestAnimationFrame(tick);
 }
 return {cleared,damage,record,total,preload,result,nextExchange,audioCues};
})();
if(typeof module!=='undefined')module.exports=finale;

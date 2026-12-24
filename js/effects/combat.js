'use strict';
// Render only committed events. Each party member has a stream for the same round.
const combat=(()=>{
 const sheets={},bounds={chain:[0,660,1456,2172],blood:[0,663,1482,2172],'blood-beast':[0,656,1508,2172],ice:[0,605,1580,2172],eye:[0,655,1485,2172]};
 for(const key in bounds){
   const image=sheets[key]=new Image();
   battleArt.register([key.split('-')[0]],image,key==='eye'?'yato-moves.png':key+'-motion.png');
 }
 battleArt.register(['blood'],new Image(),'blood-howl.png');
 // The SVG pins stay in the original coordinate system at every art size.
 for(let n=1;n<=5;n++)for(const who of ['E','M'])for(const pose of [1,2,3]){
   battleArt.register([n===1?'elias':'elias'+n],new Image(),'elias/battle/'+who+n+pose+'.webp');
 }
 for(const pose of ['strike','bow','guard','hurt','finale']){
   battleArt.register(['violette'],new Image(),'violette/battle/'+pose+'.png');
 }
 battleArt.register(['chain','blood','ice','eye','alcor','kanade','jeff'],new Image(),'hero-eyes.webp');
 battleArt.register(['kanade'],new Image(),'kanade-battle.png');
 const powerSheets=['heroes','forms','jeff-shrug'].map((name,index)=>{
   const img=new Image();
   battleArt.register([['chain','blood','ice','eye'],['blood','kanade','alcor'],['jeff']][index],img,'power-'+name+'.png',index!==2);
   return img;
 });
 const megaCharge=new Image();
 battleArt.register(['jeff'],megaCharge,'jeff/mega-charge.png',false);
 // Four cells per sheet, in reading order. Use the form before a stance change.
 const powerCells={chain:0,blood:1,ice:2,eye:3,beast:4,kanade:5,alcor:6,fire:7,jeff:8};
 function charge(sprite,actor,events,ms){
   if(actor.key==='elias')return eliasUI.pose(sprite,'charge',ms);
   let form=actor.key;
   if(form==='blood'&&sprite.classList.contains('beast'))form='beast';
   if(form==='alcor'){
     const shift=events.find(([,id,type])=>type==='alcor'&&(id==='再起動'||id==='オーバーヒート'));
     if(shift?shift[1]==='再起動':actor.alcor.fire)form='fire';
   }
   const divine=form==='jeff'&&sprite.classList.contains('mega');
   const cell=powerCells[form],sheet=divine?megaCharge:powerSheets[cell>>2];
   if(cell==null||!sheet.naturalWidth)return;
   const art=document.createElement('i');
   art.className='powerPose';
   art.setAttribute('aria-hidden','true');
   art.style.backgroundImage='url("'+sheet.src+'")';
   art.style.backgroundPosition=(cell%2*100)+'% '+((cell&2)*50)+'%';
   if(form==='jeff'){
     art.style.backgroundSize='contain';
     art.style.backgroundPosition='center bottom';
     art.style.setProperty('--charge',divine?'#ffdb85':'#609aff');
   }
   art.dataset.form=form;
   sprite.append(art);
   const light=art.animate(form==='jeff'?[
     {filter:'drop-shadow(0 0 .55cqw var(--charge))'},
     {filter:'drop-shadow(0 0 1cqw var(--charge)) brightness(1.08)',offset:.55},
     {filter:'drop-shadow(0 0 .55cqw var(--charge))'}
   ]:[
     {filter:'brightness(1.25)'},{filter:'brightness(.92)',offset:.27},
     {filter:'brightness(1.55) drop-shadow(0 0 .55cqw var(--charge))',offset:.72},
     {filter:'brightness(1)'}
   ],ms);
   light.playbackRate=effectSpeed();
   if(form==='jeff'){
     active.get(sprite)?.cancel();
     active.set(sprite,light);
   }
   const stopCharge=divine?jeffUI.charge(sprite,art,light,ms):null;
   const clear=()=>{stopCharge?.();art.remove()};
   const anim=active.get(sprite);
   anim.addEventListener('finish',clear,{once:true});
   anim.addEventListener('cancel',clear,{once:true});
 }
 function eyeFlash(key){
   // Keep the strip independent of hand redraws and input timing.
   const box=main.getBoundingClientRect();
   const strip=document.createElement('div');
   strip.className='heroEyes '+key;
   strip.setAttribute('aria-hidden','true');
   strip.style.cssText=`left:${box.left}px;top:${box.top+box.height*.19}px;width:${box.width}px`;
   document.querySelector('#effects').append(strip);
   const flash=strip.animate([
     {clipPath:'inset(47% 100% 47% 0)',filter:'brightness(2)'},
     {clipPath:'inset(0)',filter:'brightness(1.25)',offset:.2},
     {clipPath:'inset(0)',filter:'brightness(1)',offset:.76},
     {clipPath:'inset(48% 0 48% 100%)',filter:'brightness(1.6)'}
   ],400);
   flash.playbackRate=effectSpeed();
   flash.onfinish=flash.oncancel=()=>strip.remove();
 }
 let playing=false;
 const fadeDuration=750;
 const wait=ms=>new Promise(done=>setTimeout(done,ms/effectSpeed()));
 function pose(sprite,key,n,guard=false){
   if(key==='violette'){
     if(n===0)delete sprite.dataset.vtPose;
     else sprite.dataset.vtPose=n===1?'strike':guard?'guard':'hurt';
     return;
   }
   if(key==='blood'&&sprite.classList.contains('beast'))key='blood-beast';
   if(key==='alcor'){
     sprite.dataset.alPose=guard?'guard':['idle','strike','hurt'][n];
     return;
   }
   if(!sheets[key]?.naturalWidth||sprite.dataset.slam)return;
   if(key==='eye'){
     sprite.dataset.frame=guard?3:n;
     sprite.style.setProperty('--pose',(guard||n%2?100:0)+'% '+Math.floor(n/2)*50+'%');
     return;
   }
   const [a,b]=bounds[key].slice(n,n+2);
   const width=b-a;
   sprite.style.setProperty('--sheet','url("'+sheets[key].src+'")');
   sprite.style.setProperty('--frame',a/(2172-width)*100+'%');
   sprite.style.setProperty('--edge',(724-width)/14.48+'%');
   sprite.style.setProperty('--size',217200/width+'%');
   sprite.dataset.frame=guard?'guard':n;
 }
 const active=new WeakMap();
 function move(sprite,frames,duration){
   active.get(sprite)?.cancel();
   const a=sprite.animate(frames,{duration,easing:'ease-out'});
   a.playbackRate=effectSpeed();
   active.set(sprite,a);
   a.onfinish=()=>{
     if(active.get(sprite)!==a)return;
     delete sprite.dataset.frame;
     delete sprite.dataset.duetPose;
     delete sprite.dataset.alPose;
     delete sprite.dataset.vtPose;
     delete sprite.dataset.swing;
   };
   return a;
 }
 function opening(streams){
   let duration=0;
   for(const {root,actor} of streams){
     const events=actor.events||[];
     if(motion&&root&&events.some(eliasUI.isTrigger)){
       const timing={delays:new Map()};
       duration=Math.max(duration,eliasUI.triggers(events,root,timing));
       gameAudio.action(actor.key,events,timing);
     }else gameAudio.action(actor.key,events);
     duration=Math.max(duration,transform(root,events,true));
   }
   if(!duration)return;
   busy=true;
   setTimeout(()=>{busy=false;flushEnd()},duration/effectSpeed());
 }
 function transform(unit,events,alreadyBeast=false){
   if(!motion||!unit||!events.some(([,id,type])=>type==='sfx'&&id==='howl'))return 0;
   const sprite=unit.querySelector('.sprite');
   // The 2.448 s howl starts as the wolf lifts his head.
   const duration=howlRise+2448;
   // Finish the triggering attack or recoil in human form.
   if(!alreadyBeast)sprite.classList.remove('beast');
   setTimeout(()=>{
     if(!sprite.isConnected)return;
     active.get(sprite)?.cancel();
     delete sprite.dataset.frame;
     sprite.classList.add('beast','howling');
     const fx=document.createElement('div');
     fx.className='howlFX';
     fx.setAttribute('aria-hidden','true');
     sprite.append(fx);
     function layer(name,frames,delay,ms,easing='ease-out'){
       const node=document.createElement('i');
       node.className=name;
       fx.append(node);
       const anim=node.animate(frames,{delay,duration:ms,fill:'both',easing});
       anim.playbackRate=effectSpeed();
     }
     layer('howlAura',[{opacity:0,scale:'.45'},{opacity:1,scale:'1',offset:.24},{opacity:0,scale:'1.3'}],0,duration);
     layer('howlWolf',[
       {opacity:0,scale:'.82',filter:'brightness(4)'},
       {opacity:1,scale:'1.04',filter:'brightness(2.8)',offset:howlRise/duration},
       {opacity:1,scale:'1',filter:'brightness(1)',offset:.16},
       {opacity:1,scale:'1.025',offset:.58},
       {opacity:1,scale:'1',offset:.90},{opacity:0,scale:'.94'}
     ],0,duration,'linear');
     for(let i=0;i<3;i++)layer('howlWave',[
       {opacity:0,scale:'.05'},{opacity:.92,offset:.12},{opacity:0,scale:'1.24'}
     ],howlRise+i*390,1050);
     for(let i=0;i<22;i++){
       const x=Math.sin(i*2.4)*(30+i%5*9),y=45+i*31%105;
       layer('howlSpark',[
         {opacity:0,transform:'translate(0,0)'},
         {opacity:1,offset:.2},
         {opacity:0,transform:'translate('+x*100+'%,-'+y*25+'%) rotate('+x+'deg)'}
       ],i*65,680+i%5*100);
     }
     setTimeout(()=>{fx.remove();sprite.classList.remove('howling')},duration/effectSpeed());
   },howlStart/effectSpeed());
   return howlStart+duration;
 }
 function selfSkill(id,actor,events,performer){
   let card=cards[id];
   if(!card)return false;
   // The same duet card can be a guard, a targeted skill or an attack.
   if(id===duetKit.finale){
     const finale=events.find(e=>e[2]==='duetFinal');
     return finale?.[1]===0;
   }
   if(card.actor===2)card=duetKit.perform(card,performer??actor.duet?.last);
   // Material selection pays for a self skill (廃鉄錬成 and the barricades).
   return card.type==='スキル'&&(card.targetMode==='self'||card.targetMode==='material');
 }
 function attack(unit,actor,events,flight,cardId,performer){
   if(flight?.card?.thunder)return flight.card.ms;
   if(actor.jeff){
     const duration=jeffUI.cast(unit,cardId,actor,flight);
     if(duration)return Math.max(duration,flight.impact+215);
   }
   if(flight?.lightningOnly&&cards[cardId]?.type!=='パワー')return flight.impact+215;
   const howl=transform(unit,events);
   if(!howl&&actor.beast)unit?.querySelector('.sprite')?.classList.add('beast');
   const power=events.some(ev=>ev[2]==='activate');
   if(actor.key==='elias'&&motion&&unit){
     // Mira's actions follow the trigger queue. Do not add a second generic lunge.
     if(events.some(e=>e[2]==='doll'))return 0;
     if(!power&&!selfSkill(cardId,actor,events,performer)&&
       (cards[cardId]?.type==='スキル'||cardId==='elSoul'||events.some(e=>e[2]==='strength'&&e[0]===-1))){
       eliasUI.pose(unit.querySelector('.elPair'),'charge',460);
       return 460;
     }
   }
   if(motion&&unit&&(power||selfSkill(cardId,actor,events,performer))){
     const sprite=unit.querySelector('.sprite');
     const ms=howl?howlStart:flight?.card?.ms||(power?620:400);
     if(flight?.card&&!howl)cardFX.perform(sprite,actor,flight.card,move,pose,a=>active.get(sprite)===a&&a.playState==='running');
     else if(actor.key!=='jeff')move(sprite,[{translate:'0 0'},{translate:'0 4%',offset:.35},{translate:'0 3%',offset:.68},{translate:'0 0'}],ms);
     if(actor.key==='violette')sprite.dataset.vtPose='bow';
     else charge(sprite,actor,events,ms);
     return Math.max(howl,ms);
   }
   if(!howl&&motion&&unit&&flight?.card){
     const sprite=unit.querySelector('.sprite');
     return cardFX.perform(sprite,actor,flight.card,move,pose,a=>active.get(sprite)===a&&a.playState==='running');
   }
   // A targeted debuff can trigger poker damage without being a sword attack.
   if(actor.key==='violette'&&cards[cardId]?.type==='スキル')return howl;
   return Math.max(howl,attackPose(unit,actor,events));
 }
 // Leave the fire trail in world space as the attacker steps back.
 function flameTrail(sprite){
   const stage=sprite.closest('.battle');
   if(!stage)return;
   const box=stage.getBoundingClientRect(),r=sprite.getBoundingClientRect();
   const trail=document.createElement('div');
   trail.className='alFlameTrail';
   // Anchor to the end of the lunge even if a frame arrives late.
   const current=parseFloat(getComputedStyle(sprite).translate)||0;
   const reach=sprite.offsetWidth*(46-current)/100;
   trail.style.left=(r.left+reach-box.left+r.width*.59)/box.width*100+'%';
   trail.style.top=(r.top-box.top-r.height*.015)/box.height*100+'%';
   trail.style.width=r.width*1.39/box.width*100+'%';
   stage.append(trail);
   const speed=effectSpeed();
   const flare=trail.animate([
     {transform:'scale(.45,.55)',opacity:0},
     {transform:'scale(1)',opacity:1,offset:.16},
     {transform:'scale(1.04)',opacity:.95,offset:.38},
     {transform:'translate(14%,-9%) scale(1.12,.8)',opacity:0}
   ],{duration:410/speed,fill:'forwards'});
   flare.onfinish=()=>trail.remove();
   for(let i=0;i<18;i++){
     const spark=document.createElement('i'),t=Math.random();
     spark.style.left=(12+t*78)+'%';
     spark.style.top=(18+t*72)+'%';
     trail.append(spark);
     spark.animate([{transform:'rotate(24deg)',opacity:1},
       {transform:'translate('+(200+Math.random()*800)+'%,-'+(250+Math.random()*2300)+'%) rotate(-22deg)',opacity:0}],
       {duration:310/speed,delay:Math.random()*90/speed,fill:'both'});
   }
 }
 function attackPose(unit,actor,events){
   const {key}=actor;
   if(!motion||!unit||!events.some(([i,,kind])=>i>=0&&kind==='hit'))return 0;
   if(events.some(([,id,type])=>type==='throw'&&['auto','cargo','train'].includes(id)))return 400;
   const sprite=unit.querySelector('.sprite');
   if(key==='alcor'){
     // Solo has already rendered the new stance, while party replay still has the old one.
     const shift=events.find(([,id,t])=>t==='alcor'&&['再起動','オーバーヒート'].includes(id));
     sprite.dataset.swing=events.some(([,id,t])=>t==='alcor'&&id==='極光剣')?'fire':
       shift?(shift[1]==='再起動'?'fire':'sword'):sprite.dataset.stance;
   }
   const special=events.find(ev=>ev[2]==='eclipse');
   const pierce=events.find(ev=>ev[2]==='deathPoint');
   if(pierce){
     const duration=yatoFX.thrust(sprite,pierce[0]);
     if(duration)return duration;
   }
   if(special){
     const stage=main.querySelector('.battle');
     const aura=document.createElement('div');
     aura.className='eclipseFX '+special[1];
     aura.innerHTML='<i></i><i></i><b></b><b></b><strong>'+ (cards[special[1]]?.name||'天地開闢') +'</strong>';
     aura.style.setProperty('--speed',effectSpeed());
     stage.append(aura);
     setTimeout(()=>aura.remove(),1500/effectSpeed());
     pose(sprite,key,4);
     const slash=move(sprite,[{translate:'0'},{translate:'-5%',offset:.43},{translate:'28%',offset:.59},{translate:'0'}],1500);
     setTimeout(()=>{if(active.get(sprite)===slash)pose(sprite,key,5)},720/effectSpeed());
     return 1500;
   }
   pose(sprite,key,0);
   const distance=key==='alcor'?(sprite.dataset.swing==='fire'?'46%':'65%'):key==='blood'||key==='eye'?'30%':'13%';
   const anim=move(sprite,[{translate:'0'},{translate:'-5%',offset:.25},
     {translate:distance,offset:.46},{translate:distance,offset:.57},{translate:'0'}],400);
   setTimeout(()=>{
     if(active.get(sprite)!==anim||anim.playState!=='running')return;
     if(key==='kanade'){
       const strike=events.find(([,id,type])=>type==='sfx'&&(id==='kanadeHit'||id==='shionHit'));
       if(strike)sprite.dataset.duetPose=strike[1];
     }else pose(sprite,key,1);
     if(key==='alcor'&&sprite.dataset.swing==='fire')flameTrail(sprite);
   },105/effectSpeed());
   return 400;
 }
 function vitals(unit,hp,max,block){
   const plate=unit?.querySelector('.plate,.allyVitals');
   if(!plate)return;
   if(!hp)plate.querySelector('.woundRange')?.remove();
   const label=plate.querySelector('strong');
   if(label)label.textContent=hp+' / '+max;
   plate.querySelector('.health div').style.width=hp/max*100+'%';
   const row=plate.querySelector('.healthRow');
   row.querySelector('.blockShield')?.remove();
   if(block>0)row.insertAdjacentHTML('afterbegin',blockShield(block));
 }
 function impact(stream,event,foe,transforming){
   const {root,actor}=stream;
   const [i,,,hp,block,damage,enemyHP,enemyBlock]=event;
   const sprite=root.querySelector('.sprite');
   const beast=event[13]??actor.beast;
   if(beast&&!transforming)sprite.classList.add('beast');
   if(actor.key==='kanade'){
     if(damage)sprite.dataset.duetPose='hurt';
     else delete sprite.dataset.duetPose;
   }else if(actor.key==='elias'){
     if(damage)eliasUI.pose(sprite,'hurt',350);
   }else pose(sprite,actor.key,2,!damage);
   if(actor.key!=='jeff'||!jeffUI.reaction(sprite,damage,move))
    move(sprite,[{translate:'0'},{translate:damage?'-13%':'-3%',filter:damage?'brightness(1.7) drop-shadow(0 0 12px crimson)':'brightness(1.6)',offset:.22},
     {translate:damage?'-13%':'-3%',offset:.36},{translate:'0'}],275);
   vitals(root,hp,actor.max,block);
   if(root.id==='unit-1'&&event.length>8){
     const [blood,yin,yang,strength,thorn]=event.slice(8);
     const before=handFX.capture();
     const interim={...actor,hp,beast,blood,yin,yang,strength,thorn};
     const node=main.querySelector('.bloodSeal,.taiji');
     if(node){
       node.outerHTML=info(interim);
       Object.assign(before.stage.dataset,{yin,yang});
       seals.change(before,interim);
     }
   }
   if(stream.status){
     stream.status.textContent='♥ '+hp+'　◆'+block;
     stream.status.parentElement.style.setProperty('--hp',hp/actor.max*100+'%');
   }
   vitals(foe,enemyHP,actor.enemies[i].max,enemyBlock);
 }
 function parse(stream){
   const actions=[];
   stream.endBolts=[];
   stream.triggers=[];
   let pending=0;
   stream.scale=null;
   let current,group;
   for(const ev of stream.events){
     const [i,value,type]=ev;
     // A weapon can revive Kuon before his action, or a counter can do it during the volley.
     if(jeffUI.isRevival(ev))(current||stream).revival=ev[4];
     if(!group&&(pending>0||type==='doll'||type==='burial')){
       stream.triggers.push(ev);
       if(pending>0)pending--;
       if(type==='doll'||type==='burial')pending=Math.max(pending,ev[4]);
       continue;
     }
     if(type==='shield'&&ev[5]==='scale'){
       stream.scale=ev;
     }else if(type==='enemyAction'){
       current={i,value,guard:ev[4],hp:ev[5],cast:ev[6],start:[],hits:[],after:[]};
       actions.push(current);group=current.start;
     }else if(type==='bindDone'){
       current.bind=ev;
       current.before=current.start;
       group=current.start=[];
     }else if(type==='impact'){
       group=[];current.hits.push({event:ev,group});
     }else if(type==='aftermath')group=current.after;
     else if(type==='enemyDone')current.final=ev;
     else if(type==='roundEnd')group=stream.begin=[];
     else if(!group&&type==='hit'&&ev[4]==='lightning')stream.endBolts.push(ev);
     else group?.push(ev);
   }
   return actions;
 }
 function play(stream,events){
   if(!events?.length)return;
   if(!stream.root){gameAudio.action(stream.actor.key,events);return 0}
   const {root,actor}=stream;
   const selector=root.id?'#'+root.id:'[data-seat="'+root.dataset.seat+'"]';
   const flight=throwFX.play(events,selector);
   const triggerTime=animate(flight,null,actor,root,events);
   return Math.max(flight?.impact||0,triggerTime||0);
 }
 function quickRound(streams){
   // All players share each enemy hit. Keep counterattacks after the impact.
   const actions=streams.map(parse);
   for(const s of streams){
     if(s.endBolts.length)gameAudio.action(s.actor.key,s.endBolts);
     if(s.triggers.length)gameAudio.action(s.actor.key,s.triggers);
   }
   let time=0;
   for(const s of streams)if(s.scale)gameAudio.action(s.actor.key,[[-1,'block','sfx']]);
   for(const [index] of (actions[0]||[]).entries()){
     const group=actions.map(list=>list[index]);
     const hits=Math.max(...group.map(a=>a?.hits.length||0));
     const soundAt=(pick,at)=>streams.forEach((s,j)=>{
       const events=group[j]&&pick(group[j]);
       if(events?.length)gameAudio.action(s.actor.key,events,null,at);
     });
     if(group[0].bind){
       soundAt(a=>a.before,time);
       time+=110;
     }
     soundAt(a=>a.start,time);
     for(let h=0;h<hits;h++){
       gameAudio.schedule('enemy',time);
       soundAt(a=>a.hits[h]?.group,time+40);
       time+=90;
     }
     soundAt(a=>a.after,time);
   }
   for(const s of streams)if(s.begin)gameAudio.action(s.actor.key,s.begin,null,time);
 }
 async function round(streams,result,done){
   const stage=main.querySelector('.battle');
   if(!motion){quickRound(streams);return done()}
   if(!stage||!streams.length||!streams[0].root)return done();
   const actions=streams.map(parse);
   const guarded=streams.filter(s=>s.scale);
   const revival=streams.find(s=>s.revival)?.revival;
   const automatic=streams.map(s=>s.events.filter(e=>e[2]==='autoSkill'));
   if(!revival&&!actions[0].length&&!guarded.length&&!automatic.some(list=>list.length)&&!streams.some(s=>s.endBolts.length||s.triggers.length||s.begin?.length))return done();
   playing=busy=true;pendingEnd=null;selected=-1;
   const discharge=Math.max(...streams.map(s=>play(s,s.endBolts)||0));
   if(discharge)await wait(discharge+215);
   for(let i=0;i<Math.max(...automatic.map(list=>list.length));i++){
     let duration=0;
     streams.forEach(({root,actor},j)=>{
       const ev=automatic[j][i];
       if(ev&&root)duration=Math.max(duration,attack(root,actor,[],null,ev[1]));
     });
     if(duration)await wait(duration);
   }
   if(revival)await wait(jeffUI.kuonCut(stage,{revive:revival}));
   stage.classList.add('clearing');
   await handFX.discard(stage);
   stage.classList.remove('clearing');
   const triggerTime=Math.max(...streams.map(s=>play(s,s.triggers)||0));
   if(triggerTime)await wait(triggerTime);
   stage.classList.add('resolving');
   const band=document.createElement('div');
   band.className='phaseBand';band.textContent='敵のターン';
   band.setAttribute('role','status');stage.append(band);
   try{
     for(const s of guarded){
       const [,,,hp,block]=s.scale;
       vitals(s.root,hp,s.actor.max,block);
       if(s.status)s.status.textContent='♥ '+hp+'　◆'+block;
       play(s,[[-1,'block','sfx'],s.scale]);
       const shield=s.root.querySelector('.blockShield');
       if(shield)move(shield,[{scale:.5},{scale:1.5,filter:'drop-shadow(0 0 10px #50ffbb)',offset:.4},{scale:1}],450);
     }
     await wait(guarded.length?750:400);
     for(const [k,action] of actions[0].entries()){
       if(!stage.isConnected)return;
       const foe=stage.querySelector('#unit'+action.i);
       if(!foe)continue;
       const group=actions.map(list=>list[k]);
       const hits=Math.max(...group.map(a=>a?.hits.length||0));
       foe.classList.add('acting');
       const max=result.enemies[action.i].max;
       if(action.bind){
         foe.querySelector('.bindRange')?.remove();
         foe.querySelector('.bindTag')?.remove();
         vitals(foe,action.bind[1],max,action.bind[3]);
         streams.forEach((s,j)=>play(s,group[j]?.before));
         await wait(300);
         if(!action.bind[1]){
           foe.animate([{opacity:1},{opacity:0}],{duration:fadeDuration/effectSpeed(),fill:'forwards'});
           await wait(fadeDuration);
           foe.classList.remove('acting');
           continue;
         }
       }
       vitals(foe,action.bind?.[1]??action.hp,max,action.guard);
       const sprite=foe.querySelector('.sprite');
       const seal=!action.i&&bossSeals[result.stage];
       const chains=result.stage===53&&action.start.some(ev=>ev[1]==='束縛');
       const cast=action.cast&&finalBossFX.cast(result.stage,action.cast,sprite,streams,group,hits);
       if(seal&&motion&&(hits||chains||cast?.windup))sprite.classList.add('bossCasting');
       if(cast?.windup){
         band.textContent=action.cast.name;
         band.style.textShadow='0 0 .75em '+cast.ink;
         await wait(cast.windup);
         if(!stage.isConnected)return;
       }
       if(seal&&motion&&(hits||chains))bossCastFX(seal,sprite,streams,chains);
       if(chains){
         band.textContent='光鎖・束縛';
         await wait(580);
         band.textContent='敵のターン';
       }
       if(result.foe.rematch&&hits&&action.cast?.ultimate){
         band.textContent=action.cast.name;
         await wait(jeffUI.kuonCut(stage));
         if(!stage.isConnected)return;
       }
       const attackFX=hits&&enemyAttackFX(result.stage,action.i,hits,sprite,streams,group,cast);
       if(result.foe.rematch)jeffUI.kuonMove(sprite,hits);
       else if(attackFX)move(sprite,attackFX.frames,700+150*(hits-1));
       else move(sprite,hits?[{translate:'0'},{translate:'7%',offset:.19},{translate:'-28%',offset:.32},{translate:'-22%',offset:.62},{translate:'0'}]:
         [{filter:'brightness(1)'},{filter:'brightness(1.65) drop-shadow(0 0 14px #ffc677)'},{filter:'brightness(1)'}],700+150*Math.max(0,hits-1));
       streams.forEach((s,j)=>play(s,group[j]?.start));
       if(!hits&&!group.some(a=>a?.start.length)){
         const stage=result.enemies[action.i].stage??result.stage;
         const label=stage===32&&action.i?'眷属の行動':stage===30?(result.tide===2?'浮上':'発射中止'):stage===29?'声枯れ':stage===12?'攻撃中断':action.value<0?'防御':'強化';
         play(streams[0],[[action.i,label,'shield']]);
       }
       if(attackFX&&!cast?.windup)attackFX.launch(0,210);
       await wait(210);
       cast?.impact();
       let tail=0;
       for(let h=0;h<hits;h++){
         if(h){
           if(attackFX)attackFX.launch(h,150);
           await wait(150);
         }
         gameAudio.play('enemy');
         let howl=0;
         streams.forEach((s,j)=>{
           const hit=group[j]?.hits[h];
           if(!hit)return;
           const duration=transform(s.root,hit.group);
           if(s.root)impact(s,hit.event,foe,duration>0);
           howl=Math.max(howl,duration);
           tail=Math.max(tail,play(s,hit.group)||0);
         });
         if(howl)await wait(howl);
       }
       await wait(200);
       sprite.classList.remove('bossCasting');
       streams.forEach((s,j)=>play(s,group[j]?.after));
       if(action.final){
         vitals(foe,action.final[1],max,action.final[3]);
         if(!action.final[1])foe.animate([{opacity:1},{opacity:0}],{duration:fadeDuration/effectSpeed(),fill:'forwards'});
       }
       await wait(Math.max(action.final?.[1]===0?fadeDuration:290,tail-100));
       const revived=group.find(a=>a?.revival)?.revival;
       if(revived)await wait(jeffUI.kuonCut(stage,{revive:revived}));
       if(cast?.windup){
         band.textContent='敵のターン';
         band.style.textShadow='';
       }
       foe.classList.remove('acting');
     }
     if(result.foe?.eden&&result.enemies[0].lastSunset===result.turn-1){
       band.textContent='日没の衝撃　斜陽 × 2';
       move(stage,[{filter:'brightness(1)'},{filter:'brightness(2) sepia(1) saturate(5) hue-rotate(-40deg)'},{filter:'brightness(.35)'},{filter:'brightness(1)'}],650);
       await wait(650);
     }
     if(result.phase==='battle'){
       band.classList.add('friendly');band.textContent='味方のターン';
       await wait(400);
     }
     const opening=Math.max(...streams.map(s=>play(s,s.begin)||0));
     if(streams.some(s=>s.begin?.length))await wait(opening+225);
   }finally{
     playing=busy=false;
     stage.classList.remove('resolving');band.remove();
     if(stage.isConnected){
       done();
     }
   }
 }
 return {opening,round,quickRound,attack,eyeFlash,fadeDuration,get playing(){return playing}};
})();

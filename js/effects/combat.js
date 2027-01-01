'use strict';
// Render only committed events. Each party member has a stream for the same round.
const combat=(()=>{
 const sheets={},bounds={chain:[0,660,1456,2172],blood:[0,663,1482,2172],'blood-beast':[0,656,1508,2172],ice:[0,605,1580,2172],eye:[0,655,1485,2172]};
 for(const key in bounds){
   const image=sheets[key]=new Image();
   battleArt.register([key.split('-')[0]],image,key==='eye'?'yato-moves.png':key+'-motion.png');
 }
 battleArt.register(['blood'],new Image(),'blood-howl.png');
 for(const file of bloodStyle.files)battleArt.register(['blood-art'],null,file);
 battleArt.register(['yato'],new Image(),'finale/yato.webp');
 // Canvas-only sheets don't need a permanent Image owner. Keep their
 // registration (including the mobile variant) separate from residency.
 if(typeof reijiStyle!=='undefined')for(const file of reijiStyle.files)battleArt.register(['chain'],null,file);
 for(const file of yatoStyle.files)battleArt.register(yatoStyle.groups(file),null,file);
 if(typeof concertFX!=='undefined')for(const file of concertFX.files){
   const group=file==='concert/venue.png'?'concert-stage':file==='concert/last-chord.png'?'concert-solo':'concert';
   battleArt.register([group],null,file);
 }
 if(typeof duetFX!=='undefined')for(const file of duetFX.files)battleArt.register(['kanade'],null,file);
 for(const file of eyeStyle.rareFiles)battleArt.register(['eye-rare'],null,file);
 for(const file of eyeStyle.files){
   const advanced=eyeStyle.arts.some(a=>a.image===file||a.land===file);
   battleArt.register([advanced?'eye-arts':'eye'],null,file);
 }
 for(const file of iceStyle.baseFiles)battleArt.register(['ice'],null,file);
 for(const file of iceStyle.extras)battleArt.register(['ice-rare'],null,file);
 for(const file of alcorStyle.baseFiles)battleArt.register(['alcor'],null,file);
 for(const file of alcorStyle.fireFiles)battleArt.register(['alcor-fire'],null,file);
 for(const file of alcorStyle.extras)battleArt.register(['alcor-rare'],null,file);
 // The SVG pins stay in the original coordinate system at every art size.
 for(let n=1;n<=5;n++)for(const who of ['E','M'])for(const pose of [1,2,3]){
   battleArt.register([n===1?'elias':'elias'+n],null,'elias/battle/'+who+n+pose+'.webp');
 }
 for(const pose of ['strike','bow','guard','hurt','finale']){
   battleArt.register(['violette'],new Image(),'violette/battle/'+pose+'.png');
 }
 if(typeof violetteStyle!=='undefined')for(const file of violetteStyle.files){
   battleArt.register(['violette'],null,file);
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
   // Shared skills must keep Rime's scarf and ice sleeves on the fighter canvas.
   if(actor.key==='rime'){
     if(events.some(e=>e[2]==='sfx'&&e[1]==='block'))pose(sprite,'rime',0,true);
     return;
   }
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
 function eyeFlash(key,sign){
   if(key==='blood')return; // The human-to-wolf wipe already includes the eye flash.
   // Keep the strip independent of hand redraws and input timing.
   const box=main.getBoundingClientRect();
   const strip=document.createElement('div');
   strip.className='heroEyes '+key;
   strip.setAttribute('aria-hidden','true');
   strip.style.cssText=`left:${box.left}px;top:${box.top+box.height*.19}px;width:${box.width}px`;
   if(key==='yato')yatoUI.flash(strip,sign);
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
   if(key==='koga'){kogaFX.react(sprite,guard);return}
   if(key==='yato'){
     yatoStyle.stopGuard(sprite);
     if(guard)delete sprite.dataset.yaPose;
     else sprite.dataset.yaPose=['ready','strike','hurt','finish'][n];
     return;
   }
   if(key==='sumire'){sumireFX.react(sprite,n,guard);return}
   if(key==='violette'){
     if(n===0)delete sprite.dataset.vtPose;
     else sprite.dataset.vtPose=n===1?'strike':guard?'guard':'hurt';
     return;
   }
   if(key==='blood'&&sprite.classList.contains('beast'))key='blood-beast';
   if(key==='alcor'||key==='rime'){
     sprite.dataset.alPose=guard?'guard':['idle','strike','hurt'][n];
     if(key==='rime')rimeStyle.rest(sprite);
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
 function move(sprite,frames,duration,easing='ease-out'){
   active.get(sprite)?.cancel();
   const a=sprite.animate(frames,{duration,easing});
   a.playbackRate=effectSpeed();
   active.set(sprite,a);
   a.onfinish=()=>{
     if(active.get(sprite)!==a)return;
     delete sprite.dataset.frame;
     delete sprite.dataset.duetPose;
     delete sprite.dataset.alPose;
     if(sprite.classList.contains('riFighter'))rimeStyle.rest(sprite);
     delete sprite.dataset.vtPose;
     delete sprite.dataset.swing;
     delete sprite.dataset.yaPose;
     if(sprite.classList.contains('kgSprite'))kogaFX.change(sprite,'stance');
   };
   return a;
 }
 function opening(streams){
   let duration=0;
   for(const {root,actor} of streams){
     const events=actor.events||[];
     // A starting power can put 死点穿ち in reserve before the first card.
     // Route those unlocks through the same notification as an in-turn play.
     if(root&&actor.key==='eye'){
       const notices=events.filter(ev=>ev[2]==='awaken');
       if(eyeStyle.awaken(notices))animate(null,null,actor,root,notices);
     }
     if(actor.koga&&root&&motion&&events.some(e=>e[2]==='koga')){
       const fx=kogaFX.flight(events,root.id?'#'+root.id:'[data-seat="'+root.dataset.seat+'"]');
       duration=Math.max(duration,kogaFX.cast(root,actor,events,fx));
     }
     const burial=motion&&root&&actor.steam&&steamFX.opening(events,actor.target);
     if(burial&&!burial.arsenal.quiet){
       steamFX.capture(burial,actor);
       duration=Math.max(duration,animate(burial,null,actor,root,events));
     }else if(motion&&root&&events.some(eliasUI.isTrigger)){
       const timing={delays:new Map()};
       duration=Math.max(duration,eliasUI.triggers(events,root,timing));
       gameAudio.action(actor.key,events,timing);
     }else gameAudio.action(actor.key,events);
     duration=Math.max(duration,transform(root,events));
   }
   if(!duration)return;
   busy=true;
   setTimeout(()=>{busy=false;flushEnd()},duration/effectSpeed());
 }
 function transform(unit,events){
   return bloodStyle.awaken(unit,events);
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
   if(flight?.arsenal)return flight.arsenal.ms;
   if(actor.key==='queen'||actor.key==='sumire')return 0;
   // A follow-up can interrupt the recovery after the last confirmed hit.
   if(flight?.card?.violette)return flight.card.ms;
   if(flight?.card?.concert)concertUI.pulse(unit,flight.card);
   if(flight?.card?.concert)return flight.card.ms;
   if(flight?.card?.duet)return flight.card.ms;
   if(flight?.card?.rime)return flight.card.ready??flight.card.ms;
   if(flight?.card?.alcor){
     const spec=flight.card,sprite=unit?.querySelector('.sprite');
     spec.bindSprite(sprite);
     if(sprite&&!spec.attack&&spec.kind!=='guard'&&!spec.reduced){
       move(sprite,[{translate:'0 0'},{translate:'-3% 3%',offset:.28},{translate:'2% -2%',offset:.56},{translate:'0 0'}],spec.end);
       charge(sprite,actor,events,spec.end);
     }
     return spec.ms;
   }
   if(flight?.card?.reiji){
     flight.card.bindSprite?.(unit?.querySelector('.sprite'));
     return flight.card.ms;
   }
   if(flight?.card?.ice){
     flight.card.bindSprite(unit?.querySelector('.sprite'));
     return flight.card.ms;
   }
   if(actor.key==='koga')return kogaFX.cast(unit,actor,events,flight,cardId);
   if(flight?.card?.bloodArt){
     const sprite=unit?.querySelector('.sprite');
     if(sprite){
       if(actor.beast)sprite.classList.add('beast');
       flight.card.bindSprite(sprite);
     }
     return flight.card.ms;
   }
   if(flight?.card?.jeff){
     const s=flight.card;
     if(unit&&!s.attack&&!s.thunder&&!s.passive&&!s.reduced){
       charge(unit.querySelector('.sprite'),actor,events,Math.min(s.ms,765));
     }
     return s.ms;
   }
   if(actor.jeff){
     const duration=jeffUI.cast(unit,cardId,actor,flight);
     if(duration)return Math.max(duration,flight.impact+215);
   }
   if(flight?.lightningOnly&&cards[cardId]?.type!=='パワー')return flight.impact+215;
   const howl=unit?.classList?.contains('ally')?0:transform(unit,events);
   if(howl)return howl;
   if(actor.beast)unit?.querySelector('.sprite')?.classList.add('beast');
   const power=events.some(ev=>ev[2]==='activate');
   if(actor.key==='elias'&&motion&&unit){
     if(flight?.card?.elias){
       flight.card.bindSprite(unit.querySelector('.elPair'));
       return flight.card.ms;
     }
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
     const ms=flight?.card?.ms||(power?620:400);
     if(flight?.card)cardFX.perform(sprite,actor,flight.card,move,pose,a=>active.get(sprite)===a&&a.playState==='running');
     else if(actor.key!=='jeff')move(sprite,[{translate:'0 0'},{translate:'0 4%',offset:.35},{translate:'0 3%',offset:.68},{translate:'0 0'}],ms);
     if(actor.key==='violette')sprite.dataset.vtPose='bow';
     else charge(sprite,actor,events,ms);
     return ms;
   }
   if(motion&&unit&&flight?.card){
     const sprite=unit.querySelector('.sprite');
     return cardFX.perform(sprite,actor,flight.card,move,pose,a=>active.get(sprite)===a&&a.playState==='running');
   }
   // A targeted debuff can trigger poker damage without being a sword attack.
   if(actor.key==='violette'&&cards[cardId]?.type==='スキル')return 0;
   return attackPose(unit,actor,events);
 }
 // Teammates share the field, not the local action queue. Reuse the card's
 // attack, projectile and contact clocks without running any hand, camera,
 // modal or turn logic. A stage-only move keeps its on-field attack pose.
 function ally(unit,actor,{events,card,target,side,poker,performer}){
   const selector='[data-seat="'+unit.dataset.seat+'"]';
   const flight=throwFX.play(events,selector,card,target,actor,side,poker,true);
   const sprite=unit.querySelector('.sprite');
   if(flight){
     flight.fxStart=performance.now();
     flight.syncRime?.();
     if(flight.card?.alcor)flight.alcorStart=flight.fxStart;
     if(flight.card?.jeff)flight.jeffStart=flight.fxStart;
     flight.vtStart?.();
   }
   if(actor.key==='queen')queenFX.events(events,unit,flight);
   else if(actor.key==='sumire')sumireFX.events(actor,events,unit,card);
   else if(flight?.arsenal)steamFX.play(sprite,flight);
   else if(flight?.card||flight?.kg||flight?.jeffCommand)attack(unit,actor,events,flight,card,performer);
   else if(!attackPose(unit,actor,events)){
     move(sprite,[{translate:'0 0'},{translate:'0 4%',offset:.32},
       {translate:'2% -2%',filter:'brightness(1.4)',offset:.64},{translate:'0 0'}],365);
   }
   const contacts=flight||{hits:[],impact:0};
   const hits=new Map();
   for(const event of flight?.shown||events){
     const [i,,kind,amount]=event;
     if(i<0||kind!=='hit'||!(amount>0))continue;
     const foe=main.querySelector('#unit'+i);
     if(!foe)continue;
     const n=hits.get(i)||0;
     const delay=flight?.delays.get(event)??(170+n*72);
     hitFX.add(foe,actor.key,amount,delay,n,contacts,event[4]==='lightning');
     hits.set(i,n+1);
   }
   healthFX.contacts(flight,actor);
   gameAudio.action(actor.key,flight?.shown||events,flight);
   return hits.size?Math.max(170,contacts.impact||0)+210:0;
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
   if(key==='alcor'||key==='rime'){
     // Solo has already rendered the new stance, while party replay still has the old one.
     const shift=events.find(([,id,t])=>t==='alcor'&&['再起動','オーバーヒート'].includes(id));
     sprite.dataset.swing=events.some(([,id,t])=>t==='alcor'&&id==='極光剣')?'fire':
       shift?(shift[1]==='再起動'?'fire':'sword'):sprite.dataset.stance;
   }
   const pierce=!unit.classList?.contains('ally')&&events.find(ev=>ev[2]==='deathPoint');
   if(pierce){
     const duration=yatoFX.thrust(sprite,pierce[0]);
     if(duration)return duration;
   }
   pose(sprite,key,0);
   const distance=key==='rime'?'61%':key==='alcor'?(sprite.dataset.swing==='fire'?'46%':'65%'):key==='blood'||key==='eye'||key==='yato'?'30%':'13%';
   const anim=move(sprite,[{translate:'0'},{translate:'-5%',offset:.25},
     {translate:distance,offset:.46},{translate:distance,offset:.57},{translate:'0'}],400);
   setTimeout(()=>{
     if(active.get(sprite)!==anim||anim.playState!=='running')return;
     if(key==='kanade'){
       const strike=events.find(([,id,type])=>type==='sfx'&&(id==='kanadeHit'||id==='shionHit'));
       if(strike)sprite.dataset.duetPose=strike[1];
     }else pose(sprite,key,key==='yato'&&events.some(e=>e[2]==='yatoArt')?3:1);
     if(key==='alcor'&&sprite.dataset.swing==='fire')flameTrail(sprite);
   },105/effectSpeed());
   return 400;
 }
 function vitals(unit,hp,max,block){
   const plate=unit?.querySelector('.plate,.allyVitals');
   if(!plate)return;
   if(!hp)plate.querySelector('.woundRange')?.remove();
   if(!healthFX.set(unit,hp,max)){
     const label=plate.querySelector('strong');
     if(label)label.textContent=hp+' / '+max;
     plate.querySelector('.health div').style.width=hp/max*100+'%';
   }
   const row=plate.querySelector('.healthRow');
   row.querySelector('.blockShield')?.remove();
   if(block>0)row.insertAdjacentHTML('afterbegin',blockShield(block));
 }
 function revival(unit,event,actor){
   const [,source,,hp,block]=event;
   if(playing)vitals(unit,hp,actor.max,block);
   const sprite=unit.querySelector('.sprite');
   if(!sprite)return 0;
   sprite.classList.remove('awaitingRevival');
   const rect=sprite.getBoundingClientRect(),speed=effectSpeed();
   const size=Math.min(innerWidth*.44,Math.max(96,rect.height*1.2));
   const fx=document.createElement('div');
   fx.className='revivalFX';
   fx.style.cssText='width:'+size+'px;left:'+(rect.left+rect.width/2)+'px;top:'+(rect.top+rect.height*.5)+'px;--rev-speed:'+speed;
   fx.innerHTML='<i></i><i></i><strong></strong><small></small>';
   fx.querySelector('strong').textContent='蘇生 ＋'+hp;
   fx.querySelector('small').textContent=source;
   for(let j=0;j<22;j++){
     const spark=document.createElement('b');
     spark.style.cssText='left:'+(4+j*37%91)+'%;bottom:'+(6+j*13%38)+'%;animation-delay:'+(j*71%340)/speed+'ms';
     fx.append(spark);
   }
   document.querySelector('#effects').append(fx);
   sprite.animate([{filter:'brightness(.5)'},{filter:'brightness(1.8) drop-shadow(0 0 13px #57ffa3)',offset:.26},
     {filter:'brightness(1.15) drop-shadow(0 0 7px #4eff94)',offset:.68},{filter:'none'}],900/speed);
   setTimeout(()=>fx.remove(),1150/speed);
   return 1150;
 }
 function impact(stream,event,foe,transforming,group){
   const {root,actor}=stream;
   const [i,,,hp,block,damage,enemyHP,enemyBlock]=event;
   const sprite=root.querySelector('.sprite');
   // Remaining swings still land, but a fallen hero cannot parry.
   if(!hp&&!damage){
     vitals(foe,enemyHP,actor.enemies[i].max,enemyBlock);
     return;
   }
   const beast=event[13]??actor.beast;
   if(beast&&!transforming)sprite.classList.add('beast');
   if(actor.key==='concert'&&typeof concertFX!=='undefined')concertFX.reaction(sprite,damage);
   if(actor.key==='queen'&&damage)queenFX.lower(sprite);
   if(actor.key==='rime')sprite.classList.toggle('riBraced',block>0);
   const reacted=actor.key==='rime'&&rimeStyle.reaction(sprite,damage,group?.some(ev=>ev[2]==='pulse'&&ev[1]==='riMirror'));
   const parried=reacted||!damage&&(actor.key==='yato'&&yatoStyle.guard(sprite)||actor.key==='queen'&&queenFX.guard(sprite));
   if(parried){
     active.get(sprite)?.cancel();
   }else if(actor.key==='kanade'){
     if(damage)sprite.dataset.duetPose='hurt';
     else delete sprite.dataset.duetPose;
   }else if(actor.key==='elias'){
     if(damage)eliasUI.pose(sprite,'hurt',350);
   }else pose(sprite,actor.key,2,!damage);
   if(!parried&&(actor.key!=='jeff'||!jeffUI.reaction(sprite,damage,move)))
    move(sprite,[{translate:'0'},{translate:damage?'-13%':'-3%',filter:damage?'brightness(1.7) drop-shadow(0 0 12px crimson)':'brightness(1.6)',offset:.22},
     {translate:damage?'-13%':'-3%',offset:.36},{translate:'0'}],275);
   if(!hp)sprite.classList.add('awaitingRevival');
   vitals(root,hp,actor.max,block);
   // The rose uses the blood seal layout, but hit events carry only blood and stance values.
   if(root.id==='unit-1'&&event.length>8&&(actor.key==='blood'||actor.koga||actor.key==='eye')){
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
 function showBind(foe,[,hp,,block],max){
   foe.querySelector('.bindRange')?.remove();
   foe.querySelector('.bindTag')?.remove();
   vitals(foe,hp,max,block);
   if(!hp)foe.animate([{opacity:1},{opacity:0}],{delay:300/effectSpeed(),duration:fadeDuration/effectSpeed(),fill:'forwards'});
   return 300+(hp?0:fadeDuration);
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
     // Some bosses resolve all binds before committing any enemy action.
     // Allies may receive just the shared bindDone without the caster's hit.
     if(!group&&type==='sfx'&&value==='bindTick')group=stream.triggers;
     if(!current&&type==='bindDone'){
       stream.triggers.push(ev);
       group=null;
       continue;
     }
     // A relic can start an end-of-turn reuse before the first enemy acts.
     // Keep the linked hits, block and Mira events in this same group.
     if(!group&&stream.actor.steam&&steamFX.isEvent(ev))group=stream.triggers;
     if(!group&&type==='revival'){stream.triggers.push(ev);continue}
     if(!group&&stream.actor.key==='koga'&&type!=='enemyAction'&&type!=='roundEnd'&&type!=='autoSkill'&&ev[5]!=='scale'){
       stream.triggers.push(ev);continue;
     }
     if(!group&&(pending>0||type==='doll'||type==='burial')){
       stream.triggers.push(ev);
       if(pending>0)pending--;
       if(type==='doll'||type==='burial')pending=Math.max(pending,ev[4]);
       continue;
     }
     if(type==='shield'&&ev[5]==='scale'){
       stream.scale=ev;
     }else if(type==='enemyAction'){
       current={i,value,guard:ev[4],hp:ev[5],cast:ev[6],label:ev[7],start:[],hits:[],after:[]};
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
     else if(type==='infinityRevive')stream.infinityRevive=ev;
     else if(!group&&type==='hit'&&ev[4]==='lightning')stream.endBolts.push(ev);
     else group?.push(ev);
   }
   return actions;
 }
 function play(stream,events,bossHit){
   if(!events?.length)return;
   const restored=events.find(e=>e[2]==='revival');
   if(restored&&stream.status){
     stream.status.textContent='♥ '+restored[3]+'　◆'+restored[4];
     stream.status.parentElement.style.setProperty('--hp',restored[3]/stream.actor.max*100+'%');
   }
   if(!stream.root){gameAudio.action(stream.actor.key,events);return 0}
   const {root,actor}=stream;
   if(stream.remote){
     if(!matchMedia('(prefers-reduced-motion: reduce)').matches&&events.some(([i,,kind])=>i>=0&&kind==='hit'))ally(root,actor,{events});
     else gameAudio.action(actor.key,events);
     return 0;
   }
   const selector=root.id?'#'+root.id:'[data-seat="'+root.dataset.seat+'"]';
   const flight=throwFX.play(events,selector,null,null,actor);
   const triggerTime=animate(flight,null,actor,root,events,undefined,bossHit);
   return Math.max(flight?.impact||0,triggerTime||0,actor.key==='koga'?kogaFX.cast(root,actor,events,flight):0);
 }
 // Both renderers follow the same committed action and hit clock.
 const bossEffects=stage=>sectorBossFX.handles(stage)?sectorBossFX:finalBossFX;
 // One clang per contact, including a simultaneous block by several party
 // members. A fallen queen cannot parry the rest of the combo.
 function enemySound(streams,group,h,time,stage,hits,kuon=group[0]?.cast?.kuon){
   const guarded=streams.some(({actor},j)=>{
     const hit=group[j]?.hits[h]?.event;
     return actor.key==='queen'&&hit?.[3]>0&&!hit[5];
   });
   let reaction;
   for(const [j,s] of streams.entries()){
     const hit=group[j]?.hits[h]?.event;
     if(s.actor.key!=='rime'||!hit||!hit[3]&&!hit[5])continue;
     reaction=hit[5]?'riHurt':'riWard';
     if(s.root?.id==='unit-1')break;
   }
   if(kuon!=null)kuonFX.sound(kuon,h,time);
   else if(!bossEffects(stage).sound(stage,group[0],h,hits,time)&&!reaction)gameAudio.schedule('enemy',time);
   if(reaction)gameAudio.schedule(reaction,time,.96+.045*(h%3));
   if(guarded)gameAudio.schedule('rqWard',time,1.04+(h%3)*.085);
 }
 function quickRound(streams,stage){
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
     if(!hits){
       if(group[0].cast?.kuon!=null)kuonFX.sound(group[0].cast.kuon,0,time);
       else bossEffects(stage).sound(stage,group[0],0,0,time);
     }
     for(let h=0;h<hits;h++){
       enemySound(streams,group,h,time,stage,hits);
       soundAt(a=>a.hits[h]?.group,time+40);
       time+=90;
     }
     soundAt(a=>a.after,time);
   }
   if(streams[0]?.infinityRevive)gameAudio.schedule('zenith/rise52',time);
   for(const s of streams)if(s.begin)gameAudio.action(s.actor.key,s.begin,null,time);
 }
 async function round(streams,result,done){
   const stage=main.querySelector('.battle');
   if(!motion){quickRound(streams,result.stage);return done()}
   if(!stage||!streams.length||!streams[0].root)return done();
   const actions=streams.map(parse);
   const effects=bossEffects(result.stage);
   effects.prepare(result.stage,actions[0]);
   const guarded=streams.filter(s=>s.scale);
   const revival=streams.find(s=>s.revival)?.revival;
   const infinity=streams[0].infinityRevive;
   const automatic=streams.map(s=>s.events.filter(e=>e[2]==='autoSkill'));
   if(!revival&&!infinity&&!actions[0].length&&!guarded.length&&!automatic.some(list=>list.length)&&!streams.some(s=>s.endBolts.length||s.triggers.length||s.begin?.length))return done();
   playing=busy=true;pendingEnd=null;selected=-1;
   const discharge=Math.max(...streams.map(s=>play(s,s.endBolts)||0));
   if(discharge)await wait(discharge+215);
   for(let i=0;i<Math.max(...automatic.map(list=>list.length));i++){
     let duration=0;
     streams.forEach(({root,actor},j)=>{
       const ev=automatic[j][i];
       if(ev&&root&&!streams[j].remote)duration=Math.max(duration,attack(root,actor,[],null,ev[1]));
     });
     if(duration)await wait(duration);
   }
   if(revival)await wait(jeffUI.kuonCut(stage,{revive:revival}));
   stage.classList.add('clearing');
   await handFX.discard(stage);
   stage.classList.remove('clearing');
   const showGuard=s=>{
     const [,,,hp,block]=s.scale;
     vitals(s.root,hp,s.actor.max,block);
     if(s.status)s.status.textContent='♥ '+hp+'　◆'+block;
     play(s,[[-1,'block','sfx'],s.scale]);
     const shield=s.root.querySelector('.blockShield');
     if(shield)move(shield,[{scale:.5},{scale:1.5,filter:'drop-shadow(0 0 10px #50ffbb)',offset:.4},{scale:1}],450);
   };
   const earlyGuards=guarded.filter(s=>s.actor.steam&&s.triggers.some(e=>e[2]==='steamCard'));
   if(earlyGuards.length){
     earlyGuards.forEach(showGuard);
     await wait(450);
   }
   let triggerTime=Math.max(...streams.map(s=>play(s,s.triggers)||0));
   for(const ev of streams[0].triggers){
     if(ev[2]!=='bindDone')continue;
     const foe=stage.querySelector('#unit'+ev[0]);
     if(foe)triggerTime=Math.max(triggerTime,showBind(foe,ev,result.enemies[ev[0]].max));
   }
   if(triggerTime)await wait(triggerTime);
   // 「二つの心臓」などの終了時攻撃も、敵ターンや勝利画面へ進む前に見せ切る。
   const hasKoga=streams.some(s=>s.actor.key==='koga');
   if(hasKoga&&kogaFX.cutFinished)await kogaFX.cutFinished;
   stage.classList.add('resolving');
   const band=document.createElement('div');
   band.className='phaseBand';band.textContent=infinity&&!actions[0].length?'ターン終了':'敵のターン';
   if(infinity){
     const area=stage.getBoundingClientRect(),controls=stage.querySelector('.controls').getBoundingClientRect();
     band.classList.add('infinityTurn');
     band.style.setProperty('--infinity-band',(controls.top-area.top+controls.height*.17)+'px');
   }
   let kuon;
   if(effects===sectorBossFX){
     band.classList.add('sectorTurn');
     const area=stage.getBoundingClientRect();
     const bottom=Math.max(...Array.from(stage.querySelectorAll('.plate,.tags,.powerRow,.allyVitals'),
       node=>node.getBoundingClientRect().bottom));
     if(area.height&&bottom>area.top)
       band.style.setProperty('--sector-band',Math.min(76,(bottom-area.top)/area.height*100+1.3)+'%');
   }
   band.setAttribute('role','status');stage.append(band);
   try{
     const pendingGuards=guarded.filter(s=>!earlyGuards.includes(s));
     pendingGuards.forEach(showGuard);
     await wait(pendingGuards.length?750:400);
     for(const [k,action] of actions[0].entries()){
       if(!stage.isConnected)return;
       const foe=stage.querySelector('#unit'+action.i);
       if(!foe)continue;
       const group=actions.map(list=>list[k]);
       const hits=Math.max(...group.map(a=>a?.hits.length||0));
       foe.classList.add('acting');
       const max=result.enemies[action.i].max;
       if(action.bind){
         const duration=showBind(foe,action.bind,max);
         streams.forEach((s,j)=>play(s,group[j]?.before));
         await wait(duration);
         if(!action.bind[1]){
           foe.classList.remove('acting');
           continue;
         }
       }
       vitals(foe,action.bind?.[1]??action.hp,max,action.guard);
       const sprite=foe.querySelector('.sprite');
       const seal=!action.i&&bossSeals[result.stage];
       const chains=result.stage===53&&action.start.some(ev=>ev[1]==='束縛');
       const cast=effects.cast(result.stage,action.cast,sprite,streams,group,hits,action.i);
       if(seal&&motion&&(hits||chains||cast?.windup))sprite.classList.add('bossCasting');
       if(cast?.windup){
         band.textContent=action.cast.name;
         band.style.textShadow='0 0 .75em '+cast.ink;
         if(cast.heavy)band.style.setProperty('--cast-ink',cast.ink);
         band.classList.toggle('sectorHeavy',!!cast.heavy);
         await wait(cast.windup);
         if(!stage.isConnected)return;
       }
       if(!cast&&seal&&motion&&(hits||chains))bossCastFX(seal,sprite,streams,chains);
       if(chains){
         band.textContent='光鎖・束縛';
         await wait(580);
         band.textContent='敵のターン';
       }
       kuon=result.foe.rematch?kuonFX.start(stage,sprite,streams,group,hits):null;
       const attackFX=hits&&!cast&&!kuon&&enemyAttackFX(result.stage,action.i,hits,sprite,streams,group);
       if(kuon){
         band.textContent=kuon.name;
         band.classList.add('kuonBand');
       }
       else if(cast)move(sprite,cast.frames,cast.duration,'linear');
       else if(attackFX)move(sprite,attackFX.frames,700+150*(hits-1));
       else move(sprite,hits?[{translate:'0'},{translate:'7%',offset:.19},{translate:'-28%',offset:.32},{translate:'-22%',offset:.62},{translate:'0'}]:
         [{filter:'brightness(1)'},{filter:'brightness(1.65) drop-shadow(0 0 14px #ffc677)'},{filter:'brightness(1)'}],700+150*Math.max(0,hits-1));
       streams.forEach((s,j)=>{
         const events=group[j]?.start;
         // Older replays without a named cast still use gaiusFX.
         play(s,cast&&result.stage===17?events?.filter(ev=>ev[2]!=='gaius'):events);
       });
       if(!hits&&!group.some(a=>a?.start.length)){
         const stage=result.enemies[action.i].stage??result.stage;
         const label=action.label|| (stage===32&&action.i?'眷属の行動':stage===30?(result.tide===2?'浮上':'発射中止'):stage===29?'声枯れ':stage===12?'攻撃中断':action.value<0?'防御':'強化');
         play(streams[0],[[action.i,label,'shield']]);
       }
       if(hits)streams.forEach(({root,actor},j)=>{
         const first=group[j]?.hits[0];
         if(root&&actor.key==='rime'&&first?.event[3]&&!first.event[5])
           rimeStyle.brace(root.querySelector('.riFighter'));
         if(root&&first&&!first.event[5]&&(actor.key==='yato'||actor.key==='queen')){
           const defender=root.querySelector('.sprite');
           if(defender)(actor.key==='queen'?queenFX:yatoStyle).guard(defender,true);
         }
       });
       if(attackFX&&!cast?.windup)attackFX.launch(0,210);
       await wait(kuon?kuon.remaining(0):210);
       if(!hits){
         cast?.impact(0);
         if(kuon){kuon.impact(0);kuonFX.sound(kuon.index,0)}
         else effects.sound(result.stage,action,0,0);
       }
       let tail=0;
       for(let h=0;h<hits;h++){
         if(h){
           cast?.launch(h);
           if(attackFX)attackFX.launch(h,150);
           await wait(kuon?kuon.remaining(h):150);
         }
         cast?.impact(h);
         kuon?.impact(h);
         enemySound(streams,group,h,0,result.stage,hits,kuon?.index);
         let howl=0;
         streams.forEach((s,j)=>{
           const hit=group[j]?.hits[h];
           if(!hit)return;
           const duration=s.remote?0:transform(s.root,hit.group);
           if(s.root)impact(s,hit.event,foe,duration>0,hit.group);
           howl=Math.max(howl,duration);
         const beat=cast&&effects===sectorBossFX?{index:h,total:hits}:null;
         tail=Math.max(tail,play(s,hit.group,beat)||0);
         });
         if(howl)await wait(howl);
       }
       await wait(200);
       sprite.classList.remove('bossCasting');
       const recovery=Math.max(...streams.map((s,j)=>{
         const after=group[j]?.after;
         const duration=play(s,after)||0;
         return !s.remote&&after?.some(e=>e[2]==='revival')?Math.max(duration,transform(s.root,after)||0):0;
       }));
       if(action.final){
         vitals(foe,action.final[1],max,action.final[3]);
         if(!action.final[1])foe.animate([{opacity:1},{opacity:0}],{duration:fadeDuration/effectSpeed(),fill:'forwards'});
       }
       await wait(Math.max(action.final?.[1]===0?fadeDuration:290,tail-100,recovery,(kuon?.recovery||0)-200));
       if(kuon){
         kuon.finish();kuon=null;
         band.classList.remove('kuonBand');
         band.textContent='敵のターン';
       }
       const revived=group.find(a=>a?.revival)?.revival;
       if(revived)await wait(jeffUI.kuonCut(stage,{revive:revived}));
       if(cast?.windup){
         band.textContent='敵のターン';
         band.style.textShadow='';
         band.classList.remove('sectorHeavy');
       }
       foe.classList.remove('acting');
     }
     if(result.foe?.eden&&result.enemies[0].lastSunset===result.turn-1){
       band.textContent='日没の衝撃　斜陽 × 2';
       move(stage,[{filter:'brightness(1)'},{filter:'brightness(2) sepia(1) saturate(5) hue-rotate(-40deg)'},{filter:'brightness(.35)'},{filter:'brightness(1)'}],650);
       await wait(650);
     }
     if(infinity&&stage.isConnected){
       await wait(finalBossFX.revive(stage,band,result,infinity));
       band.classList.remove('infinityBand');
     }
     if(result.phase==='battle'){
       band.classList.add('friendly');band.textContent='味方のターン';
       await wait(400);
     }
     const opening=Math.max(...streams.map(s=>play(s,s.begin)||0));
     if(streams.some(s=>s.begin?.length))await wait(opening+225);
   }finally{
     kuon?.finish();
     stage.classList.remove('resolving');band.remove();
     if(hasKoga&&result.phase!=='battle'&&kogaFX.cutFinished)await kogaFX.cutFinished;
     playing=busy=false;
     if(stage.isConnected){
       done();
     }
   }
 }
 return {vitals,revival,opening,round,quickRound,attack,ally,eyeFlash,fadeDuration,get playing(){return playing}};
})();

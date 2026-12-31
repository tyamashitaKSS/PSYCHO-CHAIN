'use strict';
// The discard hand is shared with Elias. Its preview runs on a separate battle state.
const steamUI=(()=>{
 const K=steamKit;
 const name=id=>cards[id]?.name||'';
 const iconArt=c=>'<i class="stThumb" style="'+illustration(c,true)+'" aria-hidden="true"></i>';
 // Keep the same shape and color in the hand, discard view and chain history.
 const marks={
  block:['ブロック','M12 1 22 5v6q0 8-10 12Q2 19 2 11V5Zm0 3L5 7v4q0 5 7 9 7-4 7-9V7Zm0 2v12q5-3 5-7V8Z'],
  mira:['ミラ','M2 6q0-2 2-2h2v7H2Zm5-2q0-2 2-2h2v9H7Zm5-1h2q2 0 2 2v6h-4Zm5 2h2q2 0 2 2v3h-4ZM2 12.4h9l-2.3 2.5 1.3 1.3 4-4.6h6.5l1.5 2-4 5V22H6v-3.5l-4-4Z'],
  down:['脱力','M22.7 1.3 21 9l-4 4 .1-3-3.1.2.4-3.2-3.4.3 4-4ZM11.8 9l-.4 3.4 3.5-.2-4.2 4.2-3.2-3.1ZM3.6 11.5l8.9 8.9-1.9 2L7 18.8l-3.9 3.9-1.9-1.9 4-3.9-3.6-3.5Z'],
  weak:['弱体','M10.9 1.5 2 5v6c0 4.8 3.3 8.8 8.7 11.4l-1.8-7.5 3.2-3.1-4.5-2.4ZM14.1 2 22 5v6c0 4.2-2.4 7.9-8.1 11l-1.5-6.4 4.4-4.5-5.3-2.8Z']
 };
 function mark(key,style='condition'){
  const symbol=Object.hasOwn(marks,key)&&marks[key];
  if(!symbol)return '';
  const label=K.triggers[key],compact=style==='pocket'||style==='short',iconOnly=style==='cause';
  const alt=iconOnly||compact?' role="img" aria-label="'+label+'"':'';
  return '<span class="stTrigger st-'+style+'" data-st-trigger="'+key+'"'+alt+'>'+
   '<svg viewBox="0 0 24 24" aria-hidden="true" fill="currentColor"><path fill-rule="evenodd" d="'+symbol[1]+'"/></svg>'+
   (iconOnly?'':compact?symbol[0]:label)+'</span>';
 }
 const reuseOrder=Object.keys(K.triggers);
 function legend(compact=false){
  return '<span class="stLegend">'+reuseOrder.map(key=>mark(key,compact?'short':'condition')).join('')+'</span>';
 }
 function compareReuse(a,b){
  const left=reuseOrder.indexOf(cards[a.id]?.steam?.when),right=reuseOrder.indexOf(cards[b.id]?.steam?.when);
  if(left<0&&right<0)return Number(!!cards[b.id]?.steam?.canChannel)-Number(!!cards[a.id]?.steam?.canChannel);
  if(left<0||right<0)return Number(left<0)-Number(right<0);
  return left-right||b.slot-a.slot;
 }
 function pocket(c){return c.steam?.when?mark(c.steam.when,'pocket'):''}
 function describeEffects(ops,g,normal=false){
  return Object.entries(ops).map(([kind,n])=>{
   const value=kind==='block'&&g?.steam?g.blockGain(n,normal):n;
   const effect=K.describe({[kind]:value},g);
   if(!Object.hasOwn(K.triggers,kind))return effect;
   const amount=value!==n?effect.replace(String(value),'<em class="reducedBlock">'+value+'</em>'):effect;
   return '<span class="stCause" data-st-trigger="'+kind+'">'+amount+'</span>';
  }).join('。');
 }
 function nextFlash(s){
  return ((s.flashCount||0)+1)%K.flashBonus.every===0;
 }
 function uses(s){
  if(!s.flashCount)return '捨て札から'+s.uses+'枚使用';
  return '捨て札 '+s.uses+'枚　FB '+s.flashCount%K.flashBonus.every+'/'+K.flashBonus.every;
 }
 function printed(c,g,detail=false){
  const a=c.steam;
  if(a.power)return c.desc;
  const normal=describeEffects(a.hand,g,true);
  if(a.flash!=null){
   const n=a.hand.finish||a.hand.burst;
   const scaled=n&&(a.hand.burst?'全敵に':'')+'最大連鎖×'+n+(g?.steam?'（'+g.steam.best*n+'）':'')+'ダメージ';
   const fb='連鎖後 <i>フラッシュバック</i> '+a.flash;
   const effect=scaled||describeEffects(a.flashEffect,g);
   const end='<br>'+fb+'<br>使用後に廃棄';
   if(c.steamSlot!=null&&g?.steam&&nextFlash(g.steam)){
    const b=K.flashBonus;
    return effect+'<br>'+fb+'<br><i>ミラ追撃</i>・'+g.blockGain(b.block,false)+'ブロック<br>使用後に廃棄';
   }
   if(a.generated)return (c.steamSlot!=null?'':'<i>生成・残留</i><br>')+effect+end;
   if(c.steamSlot!=null||n)return effect+end;
   return (detail?'手札　':'')+normal+'<br>'+fb+'<br>→ '+effect+'。廃棄';
  }
  const burial=Object.keys(a.bury).length?'<br><i>埋葬</i>で'+describeEffects(a.bury,g):'';
  if(!a.when)return (detail?'手札・蘇生　':c.steamSlot!=null?'<i>蘇生</i>で':'')+normal+burial+
   (!detail&&c.steamSlot==null?'。<i>蘇生</i>可':'');
  const reuse=describeEffects(a.grave,g)+(a.once?'（毎ターン1回）':''),trigger=mark(a.when);
  if(detail)return '手札・蘇生　'+normal+'<br>再利用　'+trigger+'で自動発動<br>→ '+reuse+burial;
  const lead=c.steamSlot!=null?'<i>蘇生</i>で':'';
  return lead+normal+'<br><span class="stWhen"><i>再利用</i> '+trigger+'</span>'+
   '<br><span class="stResult">→ '+reuse+'</span>'+burial;
 }
 function relic(id){
  const r=relics[id],file=r.illustration||'web/steam/heart.webp';
  return '<span class="relicIcon stRelic" data-relic="'+id+'" data-hint="" role="img" aria-label="'+r.name+'　'+r.desc+'" style="background-image:url(assets/images/'+file+')"></span>';
 }
 function sprite(){
  const url=battleArt.source('steam/battle.webp');
  return '<div class="sprite stSprite" role="img" aria-label="エリアスとミラ">'+
   '<img class="stRest" src="'+url+'" alt=""><img class="stStrike" src="'+url+'" alt="">'+
   '<i class="stHeart"></i><i class="stPipe"></i><i class="stBlast"></i></div>';
 }
 function gadget(s,g){
  const n=s.weapons||0;
  return '武器 '+n+'回'+(K.powerTotal(g,'stDrive')?' ・ あと'+(3-n%3)+'回で追加攻撃':'');
 }
 function status(g){
  const s=g.steam;
  return '　ミラ筋力 '+s.strength+'　蘇生 残り'+s.channel+'回　最大'+s.best+'連鎖　捨て札から'+s.uses+'回使用　'+gadget(s,g)+(s.flashCount?'　フラッシュバック '+s.flashCount+'枚'+(nextFlash(s)?'（次で追撃）':''):'');
 }
 function panel(g){
  return '<div class="stPanel">'+readout(g.steam,g)+'</div>';
 }
 function readout(s,g=game){
  return '<div class="stNumbers"><strong>ミラ <span>筋力</span> '+s.strength+'</strong><small>'+uses(s)+'</small><small class="stWeapons">'+gadget(s,g)+'</small></div>'+
   '<div class="stMeter">'+meter(s,false)+'</div>'+
   '<div class="stGuide">'+guide(s)+'</div>';
 }
 function meter(s,predict){
  const flash=predict&&s.source==='flash';
  const title=flash?'最大 '+s.best+'連鎖':predict?'予測 '+s.last+'連鎖':s.last?s.last+'連鎖':'連鎖待ち';
  // Short screens only have room for one symbol per card. Mira's attack is not another link.
  const steps=s.trace.filter(t=>t.kind==='card');
  const trail=steps.slice(0,4).map(t=>t.why==='channel'?'蘇生':mark(t.why,'cause')).join('');
  return '<strong>'+title+'</strong><small>今ターン最大 '+s.best+'</small>'+
    (trail?'<span class="stTrail">'+trail+(steps.length>4?'…':'')+'</span>':'');
 }
 function guide(s){
  return s.trace.length?shortTrace(s.trace):legend(true)+'<span class="stAdvice">2連鎖で追撃　／　3連鎖目から筋力＋1</span>';
 }
 function preview(sim){
  const row=main.querySelector('.stPanel');
  if(!row)return;
  const s=sim?.steam||game.steam;
  row.classList.toggle('stForecast',!!sim);
  const flash=sim&&s.source==='flash';
  row.querySelector('.stMeter').innerHTML=meter(s,!!sim);
  const counter=row.querySelector('.stWeapons');
  if(counter)counter.textContent=gadget(s,sim||game);
  const follow=flash&&s.trace.find(t=>t.flash);
  const bonus=follow&&sim.events.find(e=>e[2]==='steamFlash')?.[3]?.bonusBlock;
  row.querySelector('.stGuide').innerHTML=follow?'ミラ筋力＋'+K.flashBonus.strength+'　追撃 '+follow.attack+'　＋'+bonus+'ブロック':
   flash?'フラッシュバック　使用後に廃棄':guide(s);
 }
 // Resolve the actual play on a preview, including burial, blocked debuffs and relics.
 // A revival alone is link one, but only a subsequent reuse lights up its card.
 function previewPlayer(g){
  const player=window.online?.duo&&online.previewParty?online.previewParty()?.player:g;
  if(!player?.steam||!player.map?.length)return player;
  // Only the chain forecast consumes this view. It never visits another
  // room. Keep the active node and all combat inputs while avoiding a deep
  // copy of every route and event branch for every enabled card and target.
  // previewPlay and the discard preview still clone before resolving a play.
  return Object.assign(Object.create(Object.getPrototypeOf(player)),player,{map:[]});
 }
 function previewHand(g,slot,target){
  // Shared cards can require a second selection. Preview one legal cost for 熔炉の盾,
  // which only gains block when at least one card is exhausted.
  const pick=cards[g.hand[slot]]?.pick;
  if(!pick)return g.previewPlay(slot,target);
  const choice=g.cardChoice(slot);
  const amount=pick==='bury'?1:choice.min;
  return g.previewPlay(slot,target,false,choice.slots.slice(0,amount));
 }
 const simulate=(g,op,slot,target)=>op==='elUse'?eliasUI.preview(g,slot,target):previewHand(g,slot,target);
 const hasReuse=sim=>!!sim?.steam?.trace.some(t=>t.kind==='card'&&Object.hasOwn(K.triggers,t.why));
 // Resolve once when aiming starts. A purely defensive chain needs no enemy picker.
 function aimMode(g,op,slot,mode){
  if((mode!=='self'&&mode!=='area')||!Number.isInteger(slot))return mode;
  const player=previewPlayer(g);
  if(!player?.steam||player.steam.flow)return mode;
  const living=player.enemies.filter(e=>e.hp);
  if(living.length<2)return mode;
  const target=player.enemies[player.target]?.hp?player.target:living[0].i;
  const sim=simulate(player,op,slot,target);
  return sim&&K.needsAim(sim)?'single':mode;
 }
 function chainForecast(g,op,slot){
  const revive=op==='elUse',id=(revive?g.discard:g.hand)[slot];
  if(!cards[id]||revive&&K.option(g,slot)?.op!=='channel')return null;
  const first=g.enemies[g.target]?.hp?g.target:g.enemies.find(e=>e.hp)?.i;
  if(first==null)return null;
  // Use the same target and the same resolved count as the chain meter.
  const predict=target=>{
   const sim=simulate(g,op,slot,target);
   return hasReuse(sim)?{target,count:sim.steam.last}:null;
  };
  const current=predict(first);
  if(current||g.targetMode(id)!=='single')return current;
  for(const enemy of g.enemies){
   if(!enemy.hp||enemy.i===first)continue;
   const other=predict(enemy.i);
   if(other)return other;
  }
  return null;
 }
 function setChainCount(card,count){
  if((Number(card.dataset.stChainCount)||0)===count)return;
  card.classList.toggle('stChainReady',count>0);
  let corner=card.querySelector('.stChainCorner');
  if(!count){
   corner?.remove();
   delete card.dataset.stChainCount;
   card.removeAttribute('aria-description');
   return;
  }
  if(!corner){
   corner=document.createElement('span');
   corner.className='stChainCorner';
   corner.setAttribute('aria-hidden','true');
   card.append(corner);
  }
  corner.innerHTML='<span class="stChainCount">'+count+'<span>連鎖</span></span>';
  card.dataset.stChainCount=count;
  card.setAttribute('aria-description','再利用で'+count+'連鎖の予測');
 }
 function inspect(card,g){
  if(!card.isConnected||game!==g||busy||document.body.classList.contains('aiming'))return;
  const [op,index]=card.dataset.do?.split(':')||[];
  if(card.disabled||!['play','elUse'].includes(op))return;
  const slot=Number(index);
  const player=previewPlayer(g);
  if(!player?.steam)return;
  preview(simulate(player,op,slot,Number(card.dataset.stChainTarget??player.target)));
 }
 function bindPreview(hand,g){
  const player=previewPlayer(g);
  if(!player?.steam||player.steam.flow)return;
  const pile=main.querySelector('.pile[data-do="discard"]:not(.elBack)');
  if(pile&&player.steam.channel&&player.discard.some((_,slot)=>chainForecast(player,'elUse',slot))){
   pile.classList.add('stChainReady');
   pile.setAttribute('aria-description','再利用につながる蘇生あり');
  }
  for(const card of hand.querySelectorAll('[data-do^="play:"]:enabled,[data-do^="elUse:"]:enabled')){
   const [op,index]=card.dataset.do.split(':');
   const forecast=chainForecast(player,op,Number(index));
   if(forecast){
    card.dataset.stChainTarget=forecast.target;
    setChainCount(card,forecast.count);
   }
   if(phoneBattle.mobile.matches)continue;
   card.onmouseenter=card.onfocus=()=>inspect(card,g);
   card.onmouseleave=card.onblur=()=>{
    if(card.isConnected&&game===g&&!busy&&!document.body.classList.contains('aiming'))preview(null);
   };
  }
 }
 function shortTrace(trace){
  return trace.map(t=>t.kind==='card'?'<span><b>'+t.count+'</b> '+(t.why==='channel'?'蘇生・':mark(t.why,'cause'))+name(t.id)+'</span>':
   '<em>'+mark('mira','cause')+(t.auto?'追撃':'ミラ')+' '+(t.attack??t.power)+'</em>').join(' → ');
 }
 function targetMode(c,g,slot){return aimMode(g,'elUse',slot,c.steam?.flashTarget??c.targetMode)}
 const waiting=g=>g.coop&&window.online?.finished;
 function usable(g,slot){
  const a=!waiting(g)&&K.option(g,slot);
  return a?{mode:a.op==='flash'?'echo':'rev',cost:a.cost}:null;
 }
 function use(g,request,target){
  if(!request||g!==game||waiting(g)||!g.enemies[target]?.hp)return;
  const x={...request,target};
  if(window.online?.duo)return online.send('steamAction',x);
  if(!game.steamAction(x,true))return render(true);
  if(game.phase==='battle'&&game.justiceForced())pendingEnd={run:game,turn:game.turn};
  resolveAction(x.id,x.target);
  flushEnd();
 }

 const isEvent=e=>steamFX.isEvent(e);
 // Playback uses the values resolved for this physical copy. Older co-op
 // replays only carry the card id, for which the printed effect is the fallback.
 function reuseFrame(frame){
  const [,id,,info,resolved]=frame.ev;
  const ops=resolved||cards[id].steam.grave;
  const gift=Object.entries(ops).map(([kind,n])=>{
   if(kind==='block')return '＋'+n+'ブロック';
   if(kind==='salvo'&&Array.isArray(n)){
    if(!n.length)return '効果なし';
    return n.every(v=>v===n[0])?n[0]+'×'+n.length+'ダメージ':
     '計'+n.reduce((sum,v)=>sum+v,0)+'ダメージ（'+n.length+'発）';
   }
   if(kind==='mira')return resolved?'ミラの攻撃 '+n+'ダメージ':'ミラが攻撃';
   if(kind==='all'&&Array.isArray(n))return '全敵に'+Math.min(...n)+'〜'+Math.max(...n)+'ダメージ';
   if(!n&&(kind==='weak'||kind==='down'))return (kind==='weak'?'弱体':'脱力')+' 無効';
   if(!n&&kind==='mill')return '山札が空';
   if(!n&&kind==='draw')return 'ドローなし';
   return K.describe({[kind]:n});
  }).join(' ／ ');
  return {...frame,condition:info.why,gift:gift||'効果なし',
   caption:mark(info.why,'cause')+'再利用 <b><em>'+info.count+'</em>連鎖</b>'};
 }
 // Choose a vacant side once per action. With a full enemy row and no
 // side gutter, use the temporarily inactive hand instead of the target.
 function placeLinks(panel,root,rect=el=>el.getBoundingClientRect()){
  const layer=panel.parentElement;
  const box=layer.getBoundingClientRect(),w=box.width,h=box.height;
  const sprite=(root===main?main.querySelector('#unit-1'):root)?.querySelector('.stSprite');
  const hero=sprite&&rect(sprite);
  const foes=Array.from(main.querySelectorAll('.foe .sprite'),el=>rect(el));
  if(!hero||!h||!w)return;
  const natural=panel.offsetHeight||.22*w;
  const header=main.querySelector('.battle>header')?.getBoundingClientRect();
  let x=.12,y=Math.max(.095*h,(header?.bottom??box.top)-box.top+4),scale=1;
  if(h>w){
   x=.5;
   const field=main.querySelector('.field')?.getBoundingClientRect();
   const top=Math.max(y,(field?.top||0)-box.top+4);
   const bottom=Math.min(hero.top,...foes.map(r=>r.top))-box.top-5;
   scale=Math.min(2.27,(bottom-top)/natural);
   y=top+Math.max(0,bottom-top-natural*scale)*.48;
   if(foes.length>1)layer.style.setProperty('--stEndY','23%');
  }else if(hero.left+hero.width/2-box.left<w*.245){
   x=.879;
   scale=foes.some(r=>r.right-box.left>w*.795)?0:Math.min(1,(h*.56-y)/natural);
  }
  if(scale<(h>w?1.43:.74)){
   x=h>w?.5:.133;
   scale=Math.min(h>w?2.26:.92,(h>w?.247:.395)*h/natural);
   y=h*.974-natural*scale;
  }
  layer.style.setProperty('--stDock',x*100+'%');
  layer.style.setProperty('--stY',y+'px');
  layer.style.setProperty('--stScale',scale);
  // A short steam jet leads the eye back from the outside edge to Mira's
  // heart. Keep it local when the controls or a row of enemies intervenes.
  const endX=hero.left-box.left+hero.width*.51,endY=hero.top-box.top+hero.height*.255;
  const cardX=x*w,cardY=y+natural*scale*.5;
  const dx=endX-cardX,dy=endY-cardY,d=Math.hypot(dx,dy);
  if(x>.75||y>h*.55||d<1)return;
  const edge=Math.min(d*.86,scale*w/Math.max(Math.abs(dx/d)/.06,Math.abs(dy/d)/.097));
  return {x:endX,y:endY,angle:Math.atan2(dy,dx),length:d-edge};
 }
 function animateReuse(panel,fx,ev,delay,life,impact,jet){
  const count=ev[3].count,angle=(count-1)*36;
  const halo=panel.querySelector('.elVeil'),card=panel.querySelector('.card');
  const gift=panel.querySelector('.elGift'),number=panel.querySelector('.elRite b');
  const spark=document.createElement('i');
  spark.className='stIgnition';panel.prepend(spark);
  if(typeof battlePaint!=='undefined'){
   battlePaint.brass(halo);
   battlePaint.brass(spark);
  }
  // Keep the copy and its result still for the middle of the beat. The
  // escapement steps forward by one tooth as the next copy takes over.
  fx(halo,[{opacity:.1,transform:'scale(.69) rotate('+angle+'deg)'},
   {opacity:1,transform:'scale(1.06) rotate('+(angle+28)+'deg)',offset:.24},
   {opacity:.81,transform:'scale(1) rotate('+(angle+31)+'deg)',offset:.66},
   {opacity:.55,transform:'scale(1.05) rotate('+(angle+36)+'deg)'}],delay,life,'linear');
  fx(card,[{transform:'perspective(45em) rotateY(-68deg) translateY(19%) scale(.83)'},
   {transform:'perspective(45em) rotateY(6deg) scale(1.03)',offset:.17},
   {transform:'none',offset:.27},{transform:'none',offset:.83},
   {transform:'perspective(45em) rotateY(45deg) translateY(-11%) scale(.77)'}],delay,life,'linear');
  fx(number,[{transform:'scale(1.6)',color:'#fff'},{transform:'scale(.94)',offset:.63},
   {transform:'scale(1)'}],delay+46,202);
  fx(gift,[{opacity:0,transform:'translateY(28%) scale(.74)'},
   {opacity:1,transform:'scale(1.12)',offset:.53},{opacity:1,transform:'scale(1)'}],impact-65,167);
  fx(spark,[{opacity:0,transform:'translateX(-55%) scaleX(.05)'},
   {opacity:1,transform:'translateX(4%) scaleX(1)',offset:.45},
   {opacity:0,transform:'translateX(65%) scaleX(.12)'}],impact-106,273);
  if(jet){
   const particle=document.createElement('i');
   particle.className='stJet';particle.dataset.stTrigger=ev[3].why;
   Object.assign(particle.style,{left:jet.x+'px',top:jet.y+'px',rotate:jet.angle+'rad'});
   panel.parentElement.prepend(particle);
   if(typeof battlePaint!=='undefined')battlePaint.brass(particle);
   const trip=fx(particle,[
    {opacity:0,transform:'translateX(-'+jet.length+'px) scaleX(.16)'},
    {opacity:1,transform:'translateX(-'+jet.length*.6+'px) scaleX(1)',offset:.38},
    {opacity:1,transform:'scaleX(.62)',offset:.81},
    {opacity:0,transform:'scale(.1,2)'}],impact-110,194,'linear');
   trip.onfinish=trip.oncancel=()=>particle.remove();
  }
  return fx(panel,[{opacity:0,transform:'translateX(-17%) rotate(-5deg)'},
   {opacity:1,transform:'translateX(0) rotate(0deg)',offset:.139},
   {opacity:1,transform:'translateY(-1%)',offset:.875},
   {opacity:0,transform:'translate(14%,-4%) scale(.86)'}],delay,life,'linear');
 }
 function conclusion(layer,fx,score){
  const {at,span,count}=score.finish;
  const links=score.marks.filter(m=>m.event[2]==='steamCard').slice(-count);
  const row=links.slice(-7).map(({info})=>info.why==='channel'?'<i>蘇生</i>':mark(info.why,'cause'));
  const node=document.createElement('div');
  node.className='stChainStage';
  node.innerHTML='<div><b>'+count+'</b>連鎖</div><small>'+(count>7?'…':'')+row.join('')+'</small>';
  layer.append(node);
  const fade=fx(node,[{opacity:0,transform:'scale(.6) rotate(-9deg)'},
   {opacity:1,transform:'scale(1.15) rotate(-4deg)',offset:.2},
   {opacity:1,transform:'scale(1) rotate(-3deg)',offset:.4},
   {opacity:1,transform:'scale(1) rotate(-3deg)',offset:.77},
   {opacity:0,transform:'translateY(-24%) scale(1.04) rotate(-3deg)'}],at,span,'linear');
  fade.onfinish=fade.oncancel=()=>{node.remove();if(!layer.childElementCount)layer.remove()};
 }
 // One score per action, also used by cooperative replays and the audio clock.
 function timeline(events,flight,visit,root,rect){
  const timing=flight?.arsenal?flight:steamFX.plan(events);
  const score=timing?.arsenal;
  if(!score||score.quiet)return 0;
  if(visit){
   if(root&&(score.burials.length||score.reuses.length)){
    const burials=score.burials.concat(score.reuses.map(reuseFrame)).sort((a,b)=>a.delay-b.delay);
    let jet;
    eliasUI.triggers(events,root,{burials,rect,reuseBlocks:score.reuseBlocks,
     animateReuse(panel,fx,ev,delay,life,impact){
     if(score.reuses[0].ev===ev)jet=placeLinks(panel,root,rect);
      if(score.finish&&score.reuses.at(-1).ev===ev)conclusion(panel.parentElement,fx,score);
      return animateReuse(panel,fx,ev,delay,life,impact,jet);
     }});
   }
   if(flight!==timing&&flight?.delays)for(const [e,ms] of timing.delays)flight.delays.set(e,ms);
   for(const m of score.marks)visit(m.event,m.at,m.span,m.info);
  }
  return score.ms;
 }
 function chainMeter(marks){
  const row=main.querySelector('.stPanel'),s=game.steam;
  if(!row||!s?.last)return;
  const steps=marks.filter(m=>['steamCard','steamHit','strength'].includes(m.event[2]));
  const cards=steps.filter(m=>m.event[2]==='steamCard');
  if(!cards.length||cards.length!==s.last||cards.at(-1).info.key!==s.fired.at(-1))return;
  // Burial and Mira's attack are visible but never advance the counter.
  const progress={strength:s.strength-steps.reduce((sum,m)=>sum+(m.info.gain||0),0),
   weapons:s.weapons,flashCount:s.flashCount,uses:s.uses-cards.length,last:0,best:cards[0].info.bestBefore||0,trace:[]};
  row.innerHTML=readout(progress);
  const numbers=row.querySelector('.stNumbers'),count=row.querySelector('.stMeter'),list=row.querySelector('.stGuide');
  let pulse;
  steps.forEach(({event,at,info},i)=>setTimeout(()=>{
   if(!row.isConnected)return;
   pulse?.cancel();
   if(event[2]==='strength')progress.strength=info.power;
   else{
    progress.trace.push(info);
    if(event[2]==='steamCard'){
     progress.uses++;progress.last=info.count;progress.best=Math.max(progress.best,info.count);
    }
   }
   // Append one result instead of reparsing the entire history, including
   // all earlier SVGs, at each hit. Restore the authoritative final state.
   if(i===steps.length-1)row.innerHTML=readout(s);
   else if(event[2]==='strength')numbers.querySelector('strong').lastChild.data=' '+progress.strength;
   else{
    if(progress.trace.length===1)list.replaceChildren();
    list.insertAdjacentHTML('beforeend',(progress.trace.length===1?'':' → ')+shortTrace([info]));
    if(event[2]==='steamCard'){
     numbers.querySelector('small').textContent=uses(progress);
     count.innerHTML=meter(progress,false);
    }
   }
   if(event[2]!=='steamHit'){
    const tag=row.querySelector(event[2]==='strength'?'.stNumbers strong':'.stMeter strong');
    pulse=tag.animate([{color:'#fff9df',textShadow:'0 0 8px #ffb130',scale:1.2},
     {scale:1,textShadow:'0 0 0 transparent'}],{duration:255/effectSpeed(),easing:'ease-out'});
   }
  },at/effectSpeed()));
 }
 function effects(events,root,flight,rect){
  const sprite=root.querySelector('.stSprite');
  if(!sprite)return 0;
  const partner=root.classList.contains('stPartner');
  const staged=flight?.arsenal?.moves.length&&!partner;
  if(staged){
   const unit=root===main?main.querySelector('#unit-1'):root;
   if(unit&&rect)rect(unit);
   steamFX.play(sprite,flight,rect);
  }
  const animate=(node,frames,delay,duration)=>{
   const a=node.animate(frames,{delay,duration,easing:'ease-out'});
   a.playbackRate=effectSpeed();return a;
  };
  if((root===main||root.id==='unit-1')&&flight?.arsenal&&!flight.arsenal.quiet)chainMeter(flight.arsenal.marks);
  const flash=(sel,at,span)=>animate(sprite.querySelector(sel),
   [{opacity:0,scale:.65},{opacity:1,scale:1.2,offset:.26},{opacity:.8,scale:1},{opacity:0,scale:1.45}],at,span);
  const show=(event,at,span,info)=>{
   if(event[2]==='steamBury'||event[2]==='steamCard'&&info.why!=='channel')return;
   const kind=event[2],label=document.createElement('div');
   label.className='stBeat';label.setAttribute('aria-hidden','true');
   if(kind==='steamHit'){
    if(!staged){
     const face=sprite.querySelector('.stStrike'),idle=sprite.querySelector('.stRest');
     animate(idle,[{opacity:1},{opacity:0,offset:.08},{opacity:0,offset:.93},{opacity:1}],at,span);
     animate(face,[{opacity:0,translate:'-9% 0'},{opacity:1,translate:'-3% 0',offset:.08},
      {opacity:1,translate:'12% 0',offset:.34},{opacity:1,translate:'9% 0',offset:.72},
      {opacity:1,translate:'0 0',offset:.9},{opacity:0,translate:'-2% 0'}],at,span);
     flash('.stBlast',at+100,260);
    }
    label.classList.add(info.auto?'stAuto':'stExtra');
    label.textContent=(info.auto?'ミラ追撃':'カード攻撃')+'　'+(info.attack??info.power);
    if(info.auto){
     label.classList.add('stPursuit');
     label.insertAdjacentHTML('afterbegin',mark('mira','cause'));
    }
   }else if(kind==='strength'){
    flash('.stPipe',at,350);label.classList.add('stGain');
    label.textContent='筋力＋'+info.gain+'　→ '+info.power;
   }else if(kind==='steamCard'){
    flash('.stHeart',at,410);
    label.innerHTML='<b>'+info.count+'</b>'+iconArt(cards[info.id])+'蘇生・'+name(info.id);
   }else if(kind==='steamFlash'){
    flash('.stHeart',at,420);label.classList.add('stFlash');
    label.textContent=event[1]+(info.bonusBlock?'　＋'+info.bonusBlock+'ブロック':'　'+info.count+'連鎖');
   }else if(kind==='steamRepeat'){
    flash('.stHeart',at,390);label.classList.add('stExtra');
    label.textContent='過剰駆動　追加攻撃';
   }else if(kind==='steamPower'){
    flash('.stHeart',at,390);label.classList.add('stExtra');
    label.textContent=event[1]+'　'+info.count+'連鎖';
   }else return;
   sprite.append(label);
   const anim=animate(label,info.auto?[
    {opacity:0,transform:'translate(-84%,25%) scale(.78) rotate(-7deg)'},
    {opacity:1,transform:'translate(-49%,0) scale(1.09) rotate(-4deg)',offset:.22},
    {opacity:1,transform:'translate(-46%,0) rotate(-4deg)',offset:.73},
    {opacity:0,transform:'translate(-25%,-12%) rotate(-3deg)'}]:
    [{opacity:0,transform:'translate(-48%,30%)'},{opacity:1,transform:'translate(-50%,0)',offset:.18},
    {opacity:1,transform:'translate(-50%,-10%)',offset:.78},{opacity:0,transform:'translate(-52%,-55%)'}],at,Math.max(310,span+35));
   anim.onfinish=anim.oncancel=()=>label.remove();
  };
  return timeline(events,flight,show,root,rect);
 }
 // The two-seat local server shows the other player in a small banner.
 // Reuse the committed events so an ally sees the same beats as the actor.
 function partnerEffects(events,seat,flight){
  if(!motion||!events.some(isEvent))return;
  const field=main.querySelector('.field');
  if(!field||!timeline(events,flight))return;
  field.querySelector('.stPartner')?.remove();
  const box=document.createElement('aside');
  box.className='stPartner';box.setAttribute('aria-hidden','true');
  box.innerHTML='<strong>'+seat+'P　エリアス</strong>'+sprite();
  field.append(box);
  const time=effects(events,box,flight);
  setTimeout(()=>box.remove(),(time+240)/effectSpeed());
 }
 return {legend,pocket,mark,sprite,relic,panel,status,shortTrace,partnerEffects,printed,usable,use,targetMode,aimMode,compareReuse,bindPreview,inspect,preview,previewHand,hasReuse,setChainCount,isEvent,duration:timeline,effects};
})();

'use strict';
const eliasUI=(()=>{
 const K=typeof module!=='undefined'?require('../core/game').eliasKit:eliasKit;
 function show(title,body,items){
  const g=game,t=g.turn;
  modal(title,'<div class="elBox"><p>'+body+'</p><div class="elGrid">'+items.map(([title,fn,cls],i)=>
    '<button type="button" data-ep="'+i+'" class="'+(cls||'')+'" '+(fn?'':'disabled')+'>'+title+'</button>').join('')+'</div></div>');
  for(const b of dialog.querySelectorAll('[data-ep]'))b.onclick=()=>{
   dialog.close();
   if(game===g&&game.turn===t&&game.phase==='battle')items[+b.dataset.ep][1]();
  };
 }
 const label=id=>cards[id].name+' <small>'+cardFace.label(cards[id])+'・コスト'+K.score(id)+'</small>';
 // Resolve dolls and buried cards in the same queue so a triggered burial
 // follows its source, even if the source has already left the battlefield.
 const isMove=e=>e[2]==='elMill'||e[2]==='elSoulAdd';
 const isTrigger=e=>isMove(e)||['burial','doll','echo','elFeed'].includes(e[2]);
 const queued=(e,flight)=>isTrigger(e)&&!(e[2]==='echo'&&flight?.card?.elias&&flight.card.echo);
 const travel=920,stagger=105,impactAt=270;
 const triggerLife=(e,flight)=>isMove(e)?travel+(e[3].length-1)*stagger:
  e[2]==='echo'?Math.max(460,(flight?.impact||0)+150)+820:e[2]==='burial'?920:1120;
 // Both versions of Elias use these exact frames. Reuse and Mira's attacks
 // can insert time between two batches without changing the burial itself.
 function triggerFrame(ev,delay,flight){
  const life=triggerLife(ev,flight);
  return {ev,delay,life,impact:delay+impactAt,next:delay+life-100};
 }
 function triggerFrames(events,flight){
  const frames=[];
  let at=flight?.card?.elias?flight.card.lead:0;
  for(const [index,ev] of events.entries())if(queued(ev,flight)){
   const frame=triggerFrame(ev,at,flight);
   frames.push({...frame,index});at=frame.next;
  }
  return frames;
 }
 function triggerDuration(events,flight){
  const last=triggerFrames(events,flight).at(-1);
  return last?last.delay+last.life:0;
 }
 // A single label for each rare power and recipient, even when a whole
 // batch of ailments arrives together. Preserve event identity for timing.
 function rareGains(events){
  const result=new Map(),groups=new Map();
  for(const event of events){
   const info=event[3];
   if(event[2]!=='strength'||!info?.el)continue;
   const key=info.el+info.who,first=groups.get(key);
   if(first){
    first.gain+=info.gain;
    result.set(event,null);
   }else{
    const item={...info,row:groups.size};
    groups.set(key,item);
    result.set(event,item);
   }
  }
  return result;
 }
 function dollResult(ev,enemies){
  const [,,,info,,gain]=ev,notes=[];
  const targets=new Set(info.hits.map(h=>h[0]));
  const damage=info.hits.map(h=>h[1]);
  const total=damage.reduce((s,n)=>s+n,0);
  if(targets.size>1)notes.push('敵'+targets.size+'体に計'+total+'ダメージ');
  else if(targets.size===1){
   const name=enemies[info.hits[0][0]]?.name;
   const amount=damage.length>1?'計'+total+'ダメージ（'+damage.length+'回）':total+'ダメージ';
   notes.push((name?name+'に':'')+amount);
  }
  if(gain)notes.push('＋'+gain+'ブロック');
  notes.push(...info.notes);
  return notes.join(' ／ ')||'効果なし';
 }
 function dollBanner(panel,ev){
  const [,k,,info]=ev;
  const caption={auto:'自動攻撃',extra:'追加攻撃',all:'全体攻撃'}[info.mode];
  const name='ミラ',life='威力 '+info.amount+(info.resonance?'　共鳴 ×'+info.resonance:'');
  panel.className='elDollFlash';
  panel.innerHTML='<svg viewBox="0 0 72 84" aria-hidden="true"><path d="M9 7L63 14M12 15L60 6M13 13V53M59 12V53M36 11V24" fill="none"/><circle cx="36" cy="32" r="9"/><path d="M29 45L43 45L50 68Q36 76 22 68Z"/><path d="M30 46L21 55L13 50M42 46L51 55L59 50M31 71L29 81M41 71L43 81" fill="none"/><circle cx="21" cy="55" r="3"/><circle cx="51" cy="55" r="3"/></svg><div><small></small><strong></strong><div class="elResult"></div></div>';
  panel.querySelector('small').textContent=caption+'　'+life;
  panel.querySelector('strong').textContent=name;
  panel.querySelector('.elResult').textContent=dollResult(ev,game.enemies);
 }
 function echoFlash(panel,id,fx,delay,life){
  const split=delay+life-820;
  panel.className='elEchoFlash';
  panel.innerHTML='<div class="elEchoFace">'+tile(id)+'</div><strong>フラッシュバック</strong>';
  const face=panel.firstElementChild;
  const fade=fx(panel,[
   {opacity:0,transform:'translateY(65%) rotate(-12deg) scale(.62)'},
   {opacity:1,transform:'translateY(5%) rotate(2deg) scale(1.04)',offset:220/life},
   {opacity:1,transform:'translateY(-4%) scale(1)',offset:(life-820)/life},
   {opacity:1,transform:'translateY(-12%)',offset:.85},
   {opacity:0,transform:'translateY(-15%)'}
  ],delay,life);
  fx(face,[{filter:'brightness(1.65)'},{filter:'brightness(1)',offset:.65},{filter:'brightness(1.4)'}],delay,life-820);
  fx(face,[{clipPath:'inset(0 0 0% 0)'},{clipPath:'inset(0 0 100% 0)'}],split,360).effect.updateTiming({easing:'linear'});
  fx(panel.lastElementChild,[{opacity:1},{opacity:0,transform:'translateY(-80%)'}],split+100,280);
  // Emit each row as the dissolving edge crosses it, from bottom to top.
  for(let i=0;i<72;i++){
   const x=(i%8+Math.random())/8,y=(Math.floor(i/8)+Math.random())/9;
   const spark=document.createElement('i');
   spark.style.left=x*100+'%';
   spark.style.bottom=y*100+'%';
   panel.append(spark);
   const drift=(x-.5)*9+Math.random()*4-2,rise=3+Math.random()*8;
   fx(spark,[
    {opacity:0,transform:'scale(.3)'},
    {opacity:1,transform:'scale(1.3) rotate(45deg)',offset:.14},
    {opacity:0,transform:'translate('+drift+'cqw,-'+rise+'cqw) rotate(210deg) scale(.1)'}
   ],split+y*360,320+Math.random()*140);
  }
  return fade;
 }
 function moveCards(panel,ids,field,hero,fx,delay,life,toDeck){
  panel.className='elMill';
  panel.style.left='0';
  const local=hero.id==='unit-1';
  const draw=local&&main.querySelector('.rack [data-do="draw"]');
  const destination=toDeck?draw:local&&main.querySelector('.rack [data-do="discard"]');
  const center=node=>{
   const r=node.getBoundingClientRect();
   return [r.left+r.width/2-field.left,r.top+r.height/2-field.top];
  };
  const [sx,sy]=center(toDeck?hero:draw||hero),[tx,ty]=center(destination||hero);
  const w=field.width,h=field.height;
  const scale=local?Math.min(1.85,Math.max(.82,h/w*1.65)):.64;
  const pose=(x,y,s,r)=>'translate('+x+'px,'+y+'px) translate(-50%,-50%) rotate('+r+'deg) scale('+s+')';
  ids.forEach((id,i)=>{
   const offset=i-(ids.length-1)/2;
   const x=(local?w/2:sx)+offset*.14*w*scale;
   const y=local?h*.45:Math.max(h*.2,sy-.13*w);
   const node=document.createElement('div');
   node.innerHTML=tile(id);
   panel.append(node);
   if(toDeck)fx(node.firstElementChild,[
    {filter:'brightness(2) drop-shadow(0 0 1cqw #83ffcf)'},
    {filter:'brightness(1)',offset:.32},
    {filter:'brightness(1)',offset:.62},
    {filter:'brightness(2.4) drop-shadow(0 0 1.4cqw #83ffcf)'}
   ],delay+i*stagger,travel,'linear');
   fx(node,[
    {opacity:0,transform:pose(sx,sy,.15,-22)},
    {opacity:1,transform:pose(sx+(x-sx)*.35,sy+(y-sy)*.7,.56*scale,-12),offset:.14,easing:'ease-out'},
    {opacity:1,transform:pose(x,y,scale,offset*4),offset:.33},
    {opacity:1,transform:pose(x,y-h*.034,scale,offset*4),offset:.7,easing:'ease-in'},
    {opacity:1,transform:pose(tx-(tx-x)*.14,ty-(ty-y)*.35,.44*scale,toDeck?-14:14),offset:.9},
    {opacity:0,transform:pose(tx,ty,.12,toDeck?-20:20)}
   ],delay+i*stagger,travel,'linear');
  });
  if(destination)fx(destination,[{filter:'none'},{filter:'brightness(2) drop-shadow(0 0 6px #80ffce)',offset:.5},{filter:'none'}],delay+travel-160,life-travel+160).effect.updateTiming({fill:'none'});
  return fx(panel,[{opacity:1},{opacity:1}],delay,life);
 }
 function triggers(events,root,flight){
  const frames=flight?.burials||triggerFrames(events,flight),last=frames.at(-1);
  if(!motion||!last)return 0;
  const hero=root===main?main.querySelector('#unit-1'):root;
  if(!hero)return 0;
  const rect=flight?.rect||((el)=>el.getBoundingClientRect());
  const field=rect(main),box=rect(hero);
  const x=Math.max(.2,Math.min(.8,(box.left+box.width/2-field.left)/field.width+.115));
  const layer=document.createElement('div');
  layer.className='elBurialLayer';layer.inert=true;
  Object.assign(layer.style,{left:field.left+'px',top:field.top+'px',width:field.width+'px',height:field.height+'px'});
  document.querySelector('#effects').append(layer);
  const speed=effectSpeed();
  const shield=hero.querySelector('.blockShield'),value=shield?.querySelector('text');
  const gains=frames.filter(f=>f.ev[5]>0).map(f=>({at:f.impact,n:f.ev[5]}));
  if(flight?.reuseBlocks)gains.push(...flight.reuseBlocks);
  const total=gains.reduce((sum,g)=>sum+g.n,0),finalBlock=Number(value?.textContent);
  if(value&&total>0&&finalBlock>=total&&hero.id==='unit-1'&&game.block===finalBlock&&!combat.playing){
   let shown=finalBlock-total;
   value.textContent=shown;
   for(const {at,n} of gains.sort((a,b)=>a.at-b.at)){
    const updated=shown+=n;
    setTimeout(()=>{if(value.isConnected)value.textContent=updated},at/speed);
   }
  }
  const fx=(node,frames,at,ms,easing='ease-out')=>{
   const a=node.animate(frames,{duration:ms,delay:at,fill:'both',easing});
   a.playbackRate=speed;
   return a;
  };
  let lastBlock=0;
  for(const {ev,index,delay,life,impact,caption,condition,gift} of frames){
   const [,id,type,result,length,gain]=ev;
   if(flight?.delays){
    for(let j=index+1;j<=index+length&&j<events.length;j++){
     const linked=events[j];
     if(isTrigger(linked)){j+=linked[4];continue}
     flight.delays.set(linked,Math.max(impact,flight.delays.get(linked)||0));
    }
   }
   const panel=document.createElement('div');
   panel.style.left=x*100+'%';
   layer.append(panel);
   let fade;
   if(isMove(ev)){
    fade=moveCards(panel,result,field,hero,fx,delay,life,type==='elSoulAdd');
   }else if(type==='echo'){
    fade=echoFlash(panel,id,fx,delay,life);
   }else if(type==='elFeed'){
    fade=feedFlash(panel,hero,field,fx,delay,life,result,id);
   }else if(type==='doll'){
    if(flight?.delays)flight.delays.set(ev,impact);
    dollBanner(panel,ev);
    // Keep the action caption below both faces, even in the final crouch.
    const controls=main.querySelector('.battle .controls')?.getBoundingClientRect();
    panel.style.left='50%';
    if(controls)panel.style.top=(controls.top+controls.height/2-field.top)+'px';
    fade=fx(panel,[
     {opacity:0,transform:'translateY(25%) scale(.92)'},
     {opacity:1,transform:'none',offset:.16},
     {opacity:1,transform:'none',offset:.82},
     {opacity:0,transform:'translateY(-18%)'}
    ],delay,life);
    fx(panel.querySelector('.elResult'),[{opacity:0,transform:'translateX(-6%)'},{opacity:1,transform:'none'}],impact-95,160);
    animateMira(hero,fx,delay,false);
    if(result.resonance)resonate(hero,fx,delay);
   }else{
    flight?.delays?.set(ev,impact);
    panel.className='elBurial';
    if(condition){
     panel.classList.add('stReuse');
     panel.dataset.stTrigger=condition;
    }
    panel.innerHTML='<div class="elVeil"></div><div class="elRite">'+(caption||'埋葬')+'</div>'+tile(id)+'<div class="elGift"></div>';
    panel.lastElementChild.textContent=gift??result;
    if(condition&&flight?.animateReuse)fade=flight.animateReuse(panel,fx,ev,delay,life,impact);
    else{
     fade=fx(panel,[
      {opacity:0,transform:'translateY(42%) scale(.65) rotate(-9deg)'},
      {opacity:1,transform:'translateY(0) scale(1)',offset:.26},
      {opacity:1,transform:'translateY(-3%) scale(1)',offset:.74},
      {opacity:0,transform:'translateY(13%) scale(.75)'}
     ],delay,life);
     fx(panel.querySelector('.elVeil'),[{opacity:0,transform:'scale(.55)'},{opacity:1,offset:.32},{opacity:0,transform:'scale(1.46)'}],impact-100,610);
     fx(panel.querySelector('.card'),[{filter:'brightness(1)'},{filter:'brightness(1.7)',offset:.27},{filter:'brightness(1)'}],impact-80,365);
     fx(panel.lastElementChild,[{opacity:0,transform:'translateY(45%) scale(.85)'},{opacity:1,transform:'translateY(0) scale(1.1)',offset:.5},{opacity:1,transform:'scale(1)'}],impact,195);
    }
   }
   if(gain)lastBlock=impact;
   if(shield&&gain)fx(shield,[{filter:'none'},{filter:'brightness(2) drop-shadow(0 0 8px #68ffde)',offset:.3},{filter:'none'}],impact,360);
   fade.onfinish=fade.oncancel=()=>{panel.remove();if(!layer.childElementCount)layer.remove()};
  }
  if(total&&flight?.delays){
   for(const e of events)if(e[0]===-1&&e[2]==='shield'&&/^\+\d+$/.test(e[1]))flight.delays.set(e,lastBlock);
  }
  return last.delay+last.life;
 }
 function send(x){
  if(window.online?.duo)return online.send('elAction',x);
  if(!game.elAction(x))return show('実行できません','素材・コスト・対象を確認してください。',[]);
  if(x.op==='use'){
   if(game.phase==='battle'&&game.justiceForced())pendingEnd={run:game,turn:game.turn};
   resolveAction(x.id,x.target);flushEnd();
  }
  else render(true);
 }
 function viewFor(g,slot){
  const view=Object.create(g);
  view.discard=g.discard.filter((_,j)=>j!==slot);
  return view;
 }
 function available(g,slot){
  const id=g.discard[slot],n=cards[id].el;
  if(n===2)return g.discard.length>1;
  if(n===38&&g.elias.multiplier)return false;
  if(n===23)return !!g.draw.length;
  if(n===6)return !!g.hand.length;
  if(cards[id].pick){
   const sim=viewFor(g,slot);
   sim.hand=[...g.hand,id];sim.handKeys=[...g.handKeys,-999];
   const q=sim.cardChoice(g.hand.length);
   return !!q&&q.slots.length>=q.min;
  }
  return true;
 }
 function use(slot,target){
  const option=usable(game,slot);
  if(!option)return;
  const {mode,cost}=option;
  const g=game,id=g.discard[slot],c=cards[id];
  // Remember the physical card before opening the target picker (including duplicate copies).
  const request=g.steam&&steamKit.command(g,slot);
  const next=t=>{
   if(g.steam)return steamUI.use(g,request,t);
   const commit=material=>send({op:'use',slot,id,mode,target:t,material});
   if(c.pick)return shared(slot,c,commit);
   if(c.el==null)return commit(undefined);
   choose(-1,c,commit,cost,mode,viewFor(g,slot));
  };
  const living=g.enemies.filter(e=>e.hp);
  if(target!=null&&g.enemies[target]?.hp)return next(target);
  if(living.length>1&&targetMode(g,c,slot)==='single')return targets(next);
  if(living.length)next(g.steam&&g.enemies[g.target]?.hp?g.target:living[0].i);
 }
 function targets(done){
  show('対象を選択','使用する対象を選んでください。',game.enemies.filter(e=>e.hp).map(e=>[e.name+'　HP '+e.hp,()=>done(e.i)]));
 }
 function targetMode(g,c,slot){return g.steam?steamUI.targetMode(c,g,slot):c.targetMode}
 let shown=null;
 function showing(g){
  return picking(g)||!!shown&&shown.battle===(g.elias||g.steam)&&shown.turn===g.turn;
 }
 function discard(){
  if(picking(game))return pickAction("elCancel");
  shown=showing(game)?null:{battle:game.elias||game.steam,turn:game.turn};
  render(true);
 }
 function usable(g,slot){
  if(g.steam)return steamUI.usable(g,slot);
  const option=K.reuseOption(g,g.discard[slot]);
  if(!option||option.cost>g.energy||g.justiceForced()||g.wheelPending||!available(g,slot))return null;
  return option;
 }
 function discardHand(g){
  if(picking(g))return pick.ids.map((id,j)=>tile(id,'elPick:'+j,pick.sel.includes(j)?'elChosen':''));
  // Order the view only. Commands and the kept card refer to the original pile slots.
  const entries=g.discard.map((id,slot)=>({id,slot,...usable(g,slot)}));
  entries.sort((a,b)=>{
   if(a.mode==='echo'||b.mode==='echo')return Number(b.mode==='echo')-Number(a.mode==='echo')||a.cost-b.cost||b.slot-a.slot;
   if(g.steam)return steamUI.compareReuse(a,b);
   return Number(!!b.mode)-Number(!!a.mode)||(a.mode?a.cost-b.cost||b.slot-a.slot:0);
  });
  return entries.map(({id,slot,mode,cost})=>{
   const card=g.steam?{...cards[id],steamSlot:slot,cost:cards[id].steam?.flash??cards[id].cost}:cards[id];
   if(!mode)return tile(id,'','elUnavailable',card,true);
   return tile(id,'elUse:'+slot,mode==='echo'?'elFlashback':'elRevival',{...card,cost});
  });
 }
 function preview(g,slot,target){
  const option=usable(g,slot);
  if(!option)return null;
  if(g.steam){
   // Building a command may assign missing pile keys. Do that only on the preview.
   const sim=g.previewBattle(target??g.target);
   return sim.steamAction(steamKit.command(sim,slot),true)?sim:null;
  }
  const sim=Run.restore(g.snapshot());
  sim.check=()=>sim.syncSight();
  return sim.elAction({op:'use',slot,id:g.discard[slot],mode:option.mode,target})?sim:null;
 }
 function multi(name,list,min,max,done,picks=[]){
  const again=next=>multi(name,list,min,max,done,next);
  show(name,'選択 '+picks.length+' ／ '+max,[
   ['決定',picks.length>=min?()=>done(picks):null,'elOK'],
   ...list.map(([text,i])=>[text,picks.includes(i)?()=>again(picks.filter(j=>j!==i)):picks.length<max?()=>again([...picks,i]):null,picks.includes(i)?'on':''])
  ]);
 }
 function shared(slot,c,commit){
  const sim=Run.restore(game.snapshot());
  sim.hand.push(sim.discard.splice(slot,1)[0]);sim.handKeys.push(-999);
  const q=sim.cardChoice(sim.hand.length-1);
  if(q.source==='hand'&&!q.refs)return chooseInHand(c.name,q,commit);
  multi(c.name,q.slots.map(i=>[label(sim[q.source||'hand'][i]),i]),q.min,q.max,commit);
 }
 // Layout and joint pins use the same original-image coordinates as the gallery.
 const stages=K.stageFloors,stageNames=['Ⅰ','Ⅱ','Ⅲ','Ⅳ','Ⅴ'];
 const poses=['normal','hurt','charge'];
 function spritePath(a){
  const file='elias/'+a.file.replace(/\.png$/,'.webp');
  // The standalone animation preview loads only the original sheets.
  return typeof battleArt==='undefined'?'assets/images/'+file:battleArt.source(file);
 }
 function growth(strength){
  const index=K.miraStage(strength)-1;
  const lo=stages[index],hi=stages[index+1]??100;
  const progress=Math.max(0,Math.min(1,(strength-lo)/(hi-lo)));
  // The last two forms have very little headroom in the bent poses.
  return {stage:index+1,scale:1+progress*[.28,.19,.24,.035,.045][index]};
 }
 function scene(stage,scale,pose,index,tall=false){
  const layout=(who,factor)=>{
   const a=eliasSprites[who+stage+(index+1)];
   // Portrait phones have considerably more space above the character than to the right.
   const center=tall?(who==='E'?174:315):a.x;
   const height=tall?(who==='E'?545:2450):a.h;
   const h=height*factor,w=h*a.width/a.height,x=center-w/2,y=a.floor-h*a.foot[1]/a.height;
   const pins=a.points.map(([u,v])=>[x+w*(a.flip?1-u/a.width:u/a.width),y+h*v/a.height]);
   const flip=a.flip?' transform="translate('+2*center+' 0) scale(-1 1)"':'';
   const image='<image class="'+(who==='E'?'elElias':'elMira')+'" href="'+spritePath(a)+'" x="'+x+'" y="'+y+'" width="'+w+'" height="'+h+'"'+flip+'/>';
   return {image,pins};
  };
  const e=layout('E',1),m=layout('M',scale);
  const threads=e.pins.map(([x,y],j)=>{
   const [u,v]=m.pins[j],sag=pose==='hurt'?60:8;
   return '<path class="elThread" d="M'+x+' '+y+' Q'+(x+u)/2+' '+((y+v)/2+sag)+' '+u+' '+v+'"/>';
  }).join('');
  const energy=pose==='charge'?m.pins.map(([x,y])=>'<circle cx="'+x+'" cy="'+y+'" r="5"/>').join(''):'';
  return '<g class="elScene el-'+(tall?'tall':pose)+'">'+(stage===5?m.image:'')+
    '<g class="elWires">'+threads+'</g>'+(stage===5?'':m.image)+
    (energy?'<g class="elEnergy">'+energy+'</g>':'')+e.image+'</g>';
 }
 function sprite(g){
  const {strength,severed}=g.elias,{stage,scale}=growth(strength);
  const rank=stageNames[stage-1],next=stages[stage];
  const caption=severed?'自動攻撃停止':'筋力 '+strength+'　段階 '+rank+(next?'　次の段階まで '+(next-strength):'　最大段階');
  return '<div class="sprite elPair'+(severed?' elSevered':g.elias.multiplier?' elResonant':'')+'" data-el-stage="'+stage+'" data-el-pose="normal" data-el-strength="'+strength+'">'+
   '<svg viewBox="0 0 1000 760" preserveAspectRatio="xMidYMax meet" role="img" aria-label="エリアスとミラ　'+caption+'">'+
   poses.map((p,i)=>scene(stage,scale,p,i)).join('')+(stage===5?scene(stage,scale,'normal',0,true):'')+'</svg>'+
   '<span class="elStrength" data-term="ミラ" data-elias-term title="'+caption+'">ミラ '+(severed?'自動停止':'<em>'+rank+'</em>　筋力 <b>'+strength+'</b>')+'</span></div>';
 }
 // Bind the temporary pose to the animation rather than the global run. An old
 // hit must never clear a new pose, including between hits in the same volley.
 const currentPose=new WeakMap();
 function pose(node,name,ms,delay=0){
  if(!node||!node.classList.contains('elPair')||!motion)return;
  const start=()=>{
   if(!node.isConnected||!motion)return;
   currentPose.get(node)?.cancel();
   node.dataset.elPose=name;
   const group=node.querySelector('.el-'+name);
   const frames=name==='charge'?[{filter:'brightness(1)'},{filter:'brightness(1.23) drop-shadow(0 0 5px #6effce)',offset:.52},{filter:'brightness(1)'}]:[{opacity:1},{opacity:1}];
   const a=group.animate(frames,{duration:ms,easing:'ease-out'});
   a.playbackRate=effectSpeed();
   currentPose.set(node,a);
   a.onfinish=a.oncancel=()=>{
    if(currentPose.get(node)!==a)return;
    currentPose.delete(node);
    node.dataset.elPose='normal';
   };
  };
  if(delay)setTimeout(start,delay/effectSpeed());else start();
 }
 // Use the committed strike, not the current multiplier (already consumed).
 // Keeping the light inside the charge group makes it follow Mira's lunge.
 function resonate(hero,fx,delay){
  if(matchMedia('(prefers-reduced-motion: reduce)').matches)return;
  const wires=hero.querySelector('.elPair:not(.elSevered) .el-charge .elWires');
  if(!wires)return;
  for(const path of wires.querySelectorAll('.elThread')){
   const light=path.cloneNode(false);
   light.setAttribute('class','elHeartbeat');
   light.setAttribute('pathLength','100');
   light.setAttribute('stroke-dasharray','14 110');
   wires.append(light);
   const pulse=fx(light,[
    {strokeDashoffset:'14',opacity:0},
    {opacity:1,offset:.2},
    {opacity:1,offset:.86},
    {strokeDashoffset:'-100',opacity:0}
   ],delay,impactAt,'linear');
   pulse.onfinish=pulse.oncancel=()=>light.remove();
  }
 }
 function animateMira(hero,fx,delay,feeding){
  const pair=hero.querySelector('.elPair');
  if(!pair)return;
  pose(pair,'charge',650,delay);
  // Move the connected pair together so that the four thread ends stay fixed.
  const frames=feeding?[{translate:'0 0'},{translate:'0 -2%',offset:.52},{translate:'0 0'}]:
   [{translate:'0 0'},{translate:'-2% 0',offset:.2},{translate:'5% -1%',offset:impactAt/650},{translate:'0 0'}];
  fx(pair.querySelector('.el-charge'),frames,delay,650).effect.updateTiming({fill:'none'});
  fx(pair.querySelector('.elStrength'),[{filter:'none'},{filter:'brightness(2) drop-shadow(0 0 8px #73ffbf)'},{filter:'none'}],delay,700).effect.updateTiming({fill:'none'});
 }
 function feedFlash(panel,hero,field,fx,delay,life,ids,gain){
  const severed=!!hero.querySelector('.elSevered');
  const box=(hero.querySelector(severed?'.el-charge .elElias':'.el-charge .elMira')||hero).getBoundingClientRect();
  const destX=box.left+box.width*.5-field.left,destY=box.top+box.height*.45-field.top;
  panel.className='elAbsorb';panel.style.left='0';
  panel.innerHTML='<strong>'+(severed?'エリアス':'ミラ')+'　筋力＋'+gain+'</strong>';
  ids.forEach((id,j)=>{
   const face=document.createElement('div');face.className='elOffer';face.innerHTML=tile(id);panel.append(face);
   const x=field.width*(.5+(j-(ids.length-1)/2)*.09),y=field.height*.66;
   face.style.left=x+'px';face.style.top=y+'px';
   fx(face,[{opacity:0,transform:'translateY(24px)'},{opacity:1,offset:.35},{opacity:0,transform:'translateY(-32px) scale(.4)',filter:'brightness(3)'}],delay+j*45,450);
   for(let k=0;k<12;k++){
    const dot=document.createElement('i');panel.append(dot);
    dot.style.left=x+'px';dot.style.top=y+'px';
    const pos=(a,b)=>'translate('+a+'px,'+b+'px)';
    fx(dot,[{opacity:0,transform:pos(0,0)},{opacity:1,transform:pos(32*Math.sin(k*5),-40+30*Math.cos(k*5)),offset:.22},
     {opacity:0,transform:pos(destX-x,destY-y)}],delay+180+45*j+k*8,540);
   }
  });
  animateMira(hero,fx,delay+400,true);
  return fx(panel,[{opacity:0},{opacity:1,offset:.14},{opacity:1,offset:.84},{opacity:0}],delay,life);
 }
 let pick=null;
 function picking(g){
  return !!pick&&pick.battle===g.elias&&pick.turn===g.turn&&pick.pile===g.discard.join(',');
 }
 function panel(g){
  if(picking(g)){
   const {sel,ids,max,bonus}=pick,gain=sel.reduce((sum,j)=>sum+K.score(ids[j]),bonus);
   const strength=g.elias.severed?g.strength:g.elias.strength;
   return '<div class="elDesk"><div class="elBar"><span aria-live="polite">廃棄 '+sel.length+'/'+max+'　'+(g.elias.severed?'エリアス':'ミラ')+'の筋力 '+strength+' → '+(strength+gain)+'（＋'+gain+'）'+(bonus?' 手記＋'+bonus+'込み':'')+'</span>'+btn('elCancel','キャンセル')+'</div></div>';
  }
  const a=g.elias;
  return '<div class="elDesk"><div class="elBar">'+(a.severed?'自動攻撃停止　エリアス筋力 '+g.strength+'　':'')+(a.free?'冥界の扉　残り'+a.free+'枚　':'')+(a.multiplier?'次のミラの攻撃 ×'+a.multiplier+'　':'')+
   '捨て札から使用　'+a.uses+'回（戦闘中 '+a.totalUses+'回）　山札から捨てた枚数 '+a.milled+'</div></div>';
 }
 function pickAction(cmd,j){
  if(!picking(game))return;
  const {sel,max,commit,ids,required}=pick;
  if(cmd==='elCancel'||cmd==='discard'){pick=null;render(true);return}
  if(cmd==='elPick'&&ids[j]){
   if(sel.includes(j))sel.splice(sel.indexOf(j),1);
   else if(sel.length<max)sel.push(j);
   render(true);return;
  }
  if(cmd==='elConfirm'&&(!required||sel.length)){
   pick=null;shown=null;commit({sel});
  }
 }
 function choose(i,c,commit=x=>commitCard(i,game.hand[i],false,x),price=game.cost(i),mode='hand',g=game){
  const n=c.el,max=K.selection(n,!!c.base);
  if(max){
   if(!g.discard.length)return n===2?show(c.name,'捨て札がありません。',[]):commit({sel:[]});
   pick={battle:game.elias,turn:game.turn,pile:game.discard.join(','),ids:g.discard.slice(),sel:[],max,bonus:mode==='hand'?0:K.reuseGain(game),required:n===2,commit};
   return render(true);
  }
  if(n===6||n===23){
   const list=(n===6?g.hand:g.draw).map((id,j)=>[label(id),j]).filter(x=>n!==6||x[1]!==i);
   if(!list.length)return show(c.name,'選べるカードがありません。',[]);
   if(n===6)return chooseInHand(c.name,{kind:'discard',slots:list.map(x=>x[1])},sel=>commit({sel}));
   if(n===23)list.sort((a,b)=>a[0].localeCompare(b[0]));
   return multi(c.name,list,1,1,sel=>commit({sel}));
  }
  commit({});
 }
 return {isTrigger,triggers,triggerFrame,triggerDuration,rareGains,dollResult,growth,sprite,pose,panel,choose,discard,discardHand,showing,targetMode,use,usable,preview,picking,canConfirm:()=>!pick?.required||!!pick.sel.length,pickAction};
})();
if(typeof module!=='undefined')module.exports=eliasUI;

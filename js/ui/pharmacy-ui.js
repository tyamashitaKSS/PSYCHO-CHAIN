'use strict';
const vialUI=(()=>{
 const {book}=pharmacy;
 const tiers=['コモン','アンコモン','レア','特殊'];
 const seals=['◆','✦','✚','✧'];
 let choosing=null,drag=null;
 function flask(id){
  return '<img class="rxFlask t'+book[id].tier+'" src="assets/images/pharmacy/'+id+'.svg" alt="" draggable="false">';
 }
 function emblem(r){
  return '<span class="relicIcon rxSeal '+r.rarity+'" style="background-image:url(assets/images/pharmacy/'+r.id+'.svg),radial-gradient(circle,#403968,#0e1023)" data-relic="'+r.id+'" data-hint="" role="img" aria-label="'+rarityName(r.id)+'　'+r.name+'　'+r.desc+'"></span>';
 }
 function info(id){
  const v=book[id];return tiers[v.tier]+' ｜ '+v.name+'　'+v.desc;
 }
 function button(op,label,i=0,off=false,title=''){
  return '<button data-rx="'+op+'" data-index="'+i+'" title="'+title+'" '+(off?'disabled':'')+'>'+label+'</button>';
 }
 function shelf(g){
  return '<div class="rxShop">'+g.vials.shop.map((id,i)=>{
   if(!id)return '<span>売り切れ</span>';
   const price=g.marketPrice(book[id].price);
   return button('buy',flask(id)+book[id].name+'　<b>'+price+' G</b>',i,price>g.gold,info(id));
  }).join('')+'</div>';
 }
 function stockButton(id,i,op){
  return button(op,flask(id)+book[id].name+'<small>'+tiers[book[id].tier]+'</small>',i,false,info(id));
 }
 function rewards(g,until){
  const l=g.vials.loot;
  const picking=l.card&&choosing===g.seed+':'+g.sector+':'+g.floor+':'+g.key;
  const rows=[
   l.card?button('cards','<b>▤</b> カード報酬 <small>3枚から1枚選択</small>'):'',
   l.gold?button('gold','<b>◉</b> '+l.gold+' ゴールド'):'',
   ...l.bottles.map((id,i)=>stockButton(id,i,'claim')),
   l.relic?button('relic',relicIcon(l.relic)+relics[l.relic].name+'<small>異常物品</small>',0,false,relics[l.relic].desc):''
  ].join('');
  const heading=g.foe.kind==='boss'?sectorName(g)+' 突破':g.elite?'強敵撃破':'戦闘勝利';
  main.innerHTML='<section class="summary rxSummary"><header><b class="life">♥ '+g.hp+' / '+g.max+'</b><b class="gold">'+g.gold+' G</b><span class="line"></span>'+btn('peek','マップ')+btn('deck','デッキ確認')+relicButton()+'</header>'+
    '<small>'+sectorName(g)+'　／　'+g.foe.name+(g.heal?'　HP ＋'+g.heal:'')+'</small><h2>'+(picking?'カードを1枚選択':heading)+'</h2>'+
    (picking?'<div class="offers">'+g.offers.map(id=>tile(id,(cards[id].pair?'alOffer:':'choose:')+id)).join('')+'</div><nav>'+button('back','戻る')+btn('offerUpgrades','強化後')+btn('skip','スキップ')+'</nav>':
    '<div class="rxRows">'+rows+'</div><nav>'+(rows?'<small>残した報酬は失われます</small>'+button('next','次へ　›'):'')+'</nav>')+'</section>';
  const root=main.firstElementChild;
  if(until>performance.now()){root.inert=true;setTimeout(()=>root.inert=false,until-performance.now())}
 }
 function attach(g){
  const v=g.vials,root=main.firstElementChild;
  if(!root||root.querySelector('.rxRack'))return;
  const bar=root.querySelector('header');
  if(bar&&['battle','map','shop','rest','reward','event'].includes(g.phase)){
   const div=document.createElement('div');
   div.className='rxRack';
   div.innerHTML=v.slots.map((id,i)=>id?'<button class="rxSlot t'+book[id].tier+'" data-slot="'+i+'" aria-label="'+info(id)+'">'+flask(id)+'<sup>'+seals[book[id].tier]+'</sup></button>':'<span class="rxSlot empty">◇</span>').join('');
   bar.insertBefore(div,bar.querySelector(':scope > .line'));
   {
    const hp=bar.querySelector('.life');
    if(hp)hp.dataset.rxSeat=window.online?.seatIndex??0;
   }
  }
  if(g.phase==='event')for(const b of root.querySelectorAll('[data-do^="respond:"]')){
    if(g.choices[+b.dataset.do.split(':')[1]]?.trade){delete b.dataset.do;b.dataset.rx='exchange'}
  }
  if(v.pending.length){
   root.insertAdjacentHTML('beforeend','<aside class="rxPending"><div><strong>薬瓶を入手</strong><p>所持枠に入れる薬瓶を選んでください</p>'+
    v.pending.map((id,i)=>'<div>'+stockButton(id,i,'accept')+button('pass','見送り',i)+'</div>').join('')+'</div></aside>');
  }
 }
 function notify(msg){
  main.querySelector('.rxMessage')?.remove();
  const el=document.createElement('div');el.className='rxMessage';el.textContent=msg;
  main.firstElementChild.append(el);setTimeout(()=>el.remove(),2300);
 }
 function act(a){
  if(busy||!game?.vials)return;
  a.serial??=game.vials.serial;
  if(dialog.open)dialog.close();
  if(window.online?.duo){online.send('vial',a);return true}
  const battle=game.phase==='battle';
  if(!game.vial(a)){notify('今は使用できません');return}
  if(battle&&a.op==='use')resolveAction();else render(true);
  return true;
 }
 function selectCards(a){
  const g=game,boost=g.owns('rx_catalyst')?2:1;
  if(a.id==='redraw')return battle(true,{
   kind:'redraw',name:book[a.id].name,slots:g.hand.map((_,i)=>i),min:0,max:Math.min(3*boost,g.hand.length),
   onPick:picks=>act({...a,picks})
  });
  const source=a.id==='seek'?'draw':'discard';
  const max=Math.min((a.id==='seek'?2:1)*boost,g.handLimit-g.hand.length);
  if(!max||!g[source].length)return notify('対象のカードか手札の空きがありません');
  modal(book[a.id].name+'　／　最大'+max+'枚を選択','<div class="rxPick">'+g[source].map((x,j)=>'<button data-pick="'+j+'" title="'+cards[x].desc+'">'+cards[x].name+'</button>').join('')+'</div><nav><button class="primary" id="rxConfirm">決定</button>'+btn('close','キャンセル')+'</nav>');
  const picks=new Set(),ok=dialog.querySelector('#rxConfirm');
  ok.disabled=true;
  for(const b of dialog.querySelectorAll('[data-pick]'))b.onclick=()=>{
   const j=+b.dataset.pick;
   if(picks.has(j))picks.delete(j);else if(picks.size<max)picks.add(j);
   b.classList.toggle('primary',picks.has(j));ok.disabled=!picks.size;
  };
  ok.onclick=()=>act({...a,picks:[...picks]});
 }
 document.addEventListener('click',ev=>{
  const b=ev.target.closest('[data-rx]');
  if(!b||busy||b.disabled||!game?.vials)return;
  const {vials:v}=game,op=b.dataset.rx,i=+b.dataset.index;
  if(op==='cards'||op==='back'){
   gameAudio.play('confirm');
   choosing=op==='cards'?game.seed+':'+game.sector+':'+game.floor+':'+game.key:null;
   render();return;
  }
  if(op==='exchange'){
   const options=v.slots.map((id,j)=>id&&book[id].tier<2?stockButton(id,j,'trade'):'').join('');
   return modal('調合する薬瓶を選択','<nav>'+(options||'交換できる薬瓶がありません')+'</nav>');
  }
  if(['buy','accept','claim'].includes(op)&&!v.slots.includes(null))return notify('満杯です。上の薬瓶を使用または破棄してください');
  if(op==='next')choosing=null;
  const id=op==='buy'?v.shop[i]:op==='claim'?v.loot.bottles[i]:op==='trade'?v.slots[i]:v.pending[i];
  if(act({op,i,id}))gameAudio.play('confirm');
 });

 function lift(d){
  const {layer,size}=castFX.create(),ghost=d.slot.querySelector('img').cloneNode();
  layer.classList.add('rxCast');
  ghost.classList.add('rxGhost');
  size.append(ghost);layer.append(size);
  const bin=document.createElement('aside');
  bin.className='rxBin';bin.textContent='破棄';
  document.body.append(layer,bin);
  Object.assign(d,{layer,ghost,bin,origin:castFX.center(d.slot),unit:main.clientWidth/1280,
   path:layer.querySelector('svg'),hint:layer.querySelector('.castHint')});
  const mode=book[d.id].mode;
  if(window.online?.duo&&mode==='ally'){
   const seats=document.createElement('div');seats.className='rxSeats';
   seats.innerHTML=online.seats.map((p,j)=>p.hp?'<span data-rx-seat="'+j+'">'+(j+1)+'P '+heroes[p.key].name+' ♥ '+p.hp+'/'+p.max+'</span>':'').join('');
   document.body.append(seats);d.seats=seats;
  }
  if(mode==='area'&&game.phase==='battle'){
   d.zone=main.querySelector('.enemies');
   d.zone?.classList.add('dropZone');
  }
  d.slot.classList.add('castSource');
  document.body.classList.add('aiming','rxDragging');
 }
 function mark(node,on){
  if(node)node.classList.toggle(node.matches('.unit,.enemies')?'castTarget':'rxAim',on);
 }
 function locate(ev){
  const d=drag,v=book[d.id],x=ev.clientX,y=ev.clientY;
  if(!d.slot.isConnected)return cancel();
  if(!d.layer){
   if(Math.hypot(x-d.x,y-d.y)<castFX.distance)return;
   lift(d);
  }
  const hit=document.elementFromPoint(x,y);
  let node,op='use',target;
  if(hit?.closest('.rxBin')){node=d.bin;op='drop'}
  else if(game.phase==='battle'){
   if(v.mode==='enemy'){
    node=hit?.closest('.field .foe:not(.regrowing)');
    if(node){target=Number(node.id.slice(4));if(!game.enemies[target]?.hp)node=null}
   }else if(v.mode==='area')node=hit?.closest('.field .enemies')||hit?.closest('.field .foe');
   else if(v.mode==='ally'){
    node=hit?.closest('.field .hero:not(.down),[data-rx-seat]');
    if(node)target=Number(node.dataset.seat??node.dataset.rxSeat??window.online?.seatIndex??0);
   }else if(v.mode==='self')node=hit?.closest('.field');
  }else if(d.id==='bribe'&&game.phase==='shop'){
   node=hit?.closest('.vendor');op='cash';
  }else if(['heal','life'].includes(d.id)){
   node=hit?.closest('[data-rx-seat]');
   if(node)target=Number(node.dataset.rxSeat);
  }
  if(node&&op==='use'&&d.id==='heal'){
   const p=window.online?.duo?online.seats[target]:game;
   if(!p?.hp||p.hp>=p.max)node=null;
  }
  if(node!==d.highlight){
   mark(d.highlight,false);mark(node,true);d.highlight=node;
  }
  d.action=node?{op,target,i:d.i,id:d.id,serial:d.serial}:null;
  const dx=x-d.origin.x,dy=y-d.origin.y,cx=d.origin.x+dx*.43,cy=d.origin.y+dy*.40;
  d.ghost.style.transform=castFX.position(cx,cy,Math.max(-15,Math.min(15,dx/32)),1.85);
  const self=v.mode==='self'&&op==='use',area=v.mode==='area'&&op==='use';
  const end=self?main.querySelector('#unit-1 .sprite'):area?node:node?.querySelector('.sprite')||node;
  d.dest=end?castFX.center(end):{x,y};
  d.layer.classList.toggle('locked',!!node);
  d.layer.classList.toggle('upward',op!=='drop'&&(self||v.mode==='ally'||op==='cash'));
  d.path.style.display=self||area?'none':'';
  if(!self&&!area)castFX.arrow(d,cx,cy,d.dest);
  const label=op==='drop'?'破棄を確認':op==='cash'?'100Gに換金':
   ['recover','seek','redraw'].includes(d.id)?'カードを選択':'使用';
  const help=game.phase!=='battle'?(d.id==='bribe'&&game.phase==='shop'?'冷泉へ':['life','heal'].includes(d.id)?'HP欄へ':'破棄のみ'):
   ({enemy:'敵に合わせる',area:'敵エリアへ',ally:'自分か仲間へ',self:'戦闘エリアへ',auto:'自動発動'})[v.mode];
  d.hint.textContent=v.name+'　／　'+(node?'離して'+label:help+'　／　Esc で取消');
  d.hint.style.left=innerWidth/2+'px';
 }
 function finish(commit){
  const d=drag;
  if(!d)return;
  drag=null;
  if(d.slot.hasPointerCapture(d.pointer))d.slot.releasePointerCapture(d.pointer);
  if(!d.layer)return;
  const a=commit&&d.slot.isConnected&&d.action;
  mark(d.highlight,false);
  d.zone?.classList.remove('dropZone');
  d.path.remove();d.hint.remove();d.bin.remove();d.seats?.remove();
  document.body.classList.remove('aiming','rxDragging');
  const choose=a&&['recover','seek','redraw'].includes(a.id);
  const fly=a&&a.op!=='drop'&&!choose;
  function done(){
   d.layer.remove();d.slot.classList.remove('castSource');
   if(!a)return;
   if(fly)busy=false;
   if(d.slot.isConnected&&game.vials?.serial===a.serial){
    if(a.op==='drop'){
     modal(book[a.id].name+'を破棄しますか？','<nav>'+btn('close','戻る')+'<button id="rxDrop">破棄する</button></nav>');
     dialog.querySelector('#rxDrop').onclick=()=>act(a);
    }else if(choose)selectCards(a);
    else{
     if(act(a)&&motion)castFX.impact(d.dest);
    }
   }
   flushEnd();
  }
  if(fly)busy=true;
  if(!motion||a&&!fly)return done();
  castFX.fly(d,fly?d.dest:d.origin,!!fly,done);
 }
 function cancel(){finish(false)}
 document.addEventListener('pointerdown',ev=>{
  const slot=ev.target.closest('[data-slot].rxSlot');
  if(!slot||!ev.isPrimary||ev.button!==0||busy||pendingEnd||dialog.open||drag||handSelection||game.wheelPending||
    game.phase==='battle'&&(window.online?.finished||selected>=0||main.querySelector('.dealing')))return;
  ev.preventDefault();ev.stopPropagation();
  const i=+slot.dataset.slot,id=game.vials.slots[i];
  drag={i,id,slot,serial:game.vials.serial,pointer:ev.pointerId,x:ev.clientX,y:ev.clientY};
  slot.setPointerCapture(ev.pointerId);
 },true);
 document.addEventListener('pointermove',ev=>{if(drag?.pointer===ev.pointerId)locate(ev)},true);
 document.addEventListener('pointerup',ev=>{
  if(drag?.pointer!==ev.pointerId)return;
  ev.preventDefault();ev.stopPropagation();locate(ev);finish(true);
 },true);
 for(const type of ['blur','resize','contextmenu'])window.addEventListener(type,cancel);
 for(const type of ['pointercancel','lostpointercapture'])document.addEventListener(type,ev=>{
  if(ev.pointerId===drag?.pointer)cancel();
 });
 document.addEventListener('keydown',e=>{if(e.key==='Escape')cancel()});
 return {emblem,shelf,rewards,attach};
})();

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
 function effect(id){
  if(book[id].cardType&&game?.owns('rx_catalyst'))return book[id].desc.replace('1枚選んで','最大2枚選んで');
  return id==='beast'&&game?.key==='koga'?'マックスが戦闘終了まで暴走し、血液＋10':book[id].desc;
 }
 function info(id){
  const v=book[id];return tiers[v.tier]+' ｜ '+v.name+'　'+effect(id);
 }
 function detail(id){
  return '<div class="relicRow detailVial">'+flask(id)+'<span class="relicCopy"><strong>'+book[id].name+'</strong><small>'+tiers[book[id].tier]+'</small><span>'+effect(id)+'</span></span></div>';
 }
 function button(op,label,i=0,off=false,title=''){
  return '<button data-rx="'+op+'" data-index="'+i+'" title="'+title+'" '+(off?'disabled':'')+'>'+label+'</button>';
 }
 function shelf(g){
  return '<div class="goods rxShop"><h3>'+icon('vial')+'ポーション</h3>'+g.vials.shop.map((id,i)=>{
   if(!id)return '<span class="goodsItem soldVial">'+icon('check')+'購入済み</span>';
   const price=g.vialPrice(id),v=book[id];
   return '<button class="goodsItem '+['common','uncommon','rare'][v.tier]+(price>g.gold?' shortGold':'')+'" data-rx="inspect" data-index="'+i+'" data-title="'+tiers[v.tier]+'　'+v.name+'" data-hint="'+effect(id)+'">'+
     flask(id)+'<span class="product"><small>'+tiers[v.tier]+'</small><strong>'+v.name+'</strong></span><b>'+price+' G</b></button>';
  }).join('')+'</div>';
 }
 function stockButton(id,i,op){
  return '<div class="rxOffer"><button data-view-vial="'+id+'" aria-haspopup="dialog" title="'+info(id)+'">'+
   flask(id)+'<span>'+book[id].name+'<small>'+tiers[book[id].tier]+'</small></span></button>'+
   button(op,op==='trade'?'交換する':'受け取る',i)+(op==='accept'?button('pass','見送り',i):'')+'</div>';
 }
 function rewards(g,until){
  const l=g.vials.loot;
  const picking=l.card&&choosing===g.seed+':'+g.sector+':'+g.floor+':'+g.key;
  const rows=[
   l.card?button('cards','<b>▤</b> カード報酬 <small>3枚から1枚選択</small>'):'',
   l.gold?button('gold','<b>◉</b> '+l.gold+' ゴールド'):'',
   ...l.bottles.map((id,i)=>stockButton(id,i,'claim')),
   l.relic?'<div class="rxOffer"><button data-view-relic aria-haspopup="dialog">'+relicIcon(l.relic)+
    '<span>'+relics[l.relic].name+'<small>異常物品</small></span></button>'+button('relic','受け取る')+'</div>':''
  ].join('');
  const heading=g.foe.kind==='boss'?sectorName(g)+' 突破':g.elite?'強敵撃破':'戦闘勝利';
  main.innerHTML='<section class="summary rxSummary"><header>'+ascentBadge(g)+'<b class="life">♥ '+g.hp+' / '+g.max+'</b><b class="gold">'+g.gold+' G</b><span class="line"></span>'+btn('peek','マップ')+btn('deck','デッキ確認')+relicButton()+'</header>'+
    '<small>'+sectorName(g)+'　／　'+(g.formationInfo?.title||g.foe.name)+(g.heal?'　HP ＋'+g.heal:'')+(g.railPayout?'　'+g.railPayout:'')+'</small><h2>'+(picking?'カードを1枚選択'+(g.concertRules==='live'?'<span class="lsTipHint">下線で用語を確認</span>':''):heading)+'</h2>'+
    (picking?'<div class="offers">'+g.offers.map(rewardCard).join('')+'</div><nav>'+button('back','戻る')+(g.key==='queen'?queenUI.offerButton(g):'')+(g.concertRules==='live'?btn('lcHelp','応援一覧'):'')+btn('offerUpgrades','強化後')+btn('skip','スキップ')+'</nav>':
    '<div class="rxRows">'+rows+'</div><nav>'+(rows?'<small>残した報酬は失われます</small>'+button('next','次へ　›'):'')+'</nav>')+'</section>';
  const root=main.firstElementChild;
  if(until>performance.now()){root.inert=true;setTimeout(()=>root.inert=false,until-performance.now())}
 }
 // Match Run.vial: confirming a swap can leave the same round in progress.
 function sumireLock(g){
   return g.bj?.round?'勝負中':g.bj?.pending?'選択中':'';
 }
 function rack(g,bar){
   const v=g.vials;
   const div=document.createElement('div');
   div.className='rxRack';
   div.innerHTML=v.slots.map((id,i)=>id?'<button class="rxSlot t'+book[id].tier+'" data-slot="'+i+'" aria-haspopup="dialog" aria-label="'+info(id)+'">'+flask(id)+'<sup>'+seals[book[id].tier]+'</sup></button>':'<span class="rxSlot empty">◇</span>').join('');
   const lock=sumireLock(g),count=lock&&v.slots.filter(Boolean).length;
   if(count){
     div.insertAdjacentHTML('beforeend','<span class="rxLockNote" role="status">ポーション '+count+'本所持<br><b>'+lock+'は使用不可</b></span>');
     div.onpointerdown=ev=>{
       if(!ev.isPrimary||ev.button!==0)return;
       // Keep battlefield tooltips from covering the notice during a drag.
       div.setPointerCapture(ev.pointerId);
       notifyLock();
     };
   }
   bar.insertBefore(div,bar.querySelector(':scope > .line'));
   const hp=bar.querySelector('.life');
   if(hp)hp.dataset.rxSeat=window.online?.seatIndex??0;
 }
 function handLocked(){
   return game?.phase==='battle'&&!!(handSelection||selected>=0||game.wheelPending||sumireLock(game)||
     dialog.open&&dialog.hasAttribute('data-hand-pick'));
 }
 // The battle header is built before the hand picker is bound.
 function syncRack(){
   if(game?.phase!=='battle'||!game.vials)return;
   const locked=handLocked();
   for(const slot of main.querySelectorAll('.rxRack button'))slot.disabled=locked;
   if(!locked)return;
   document.querySelector('.padPotionPanel[open]')?.close();
   cancel();
 }
 function attach(g){
  const v=g.vials,root=main.firstElementChild;
  if(!root||root.querySelector('.rxRack'))return;
  const bar=root.querySelector('header');
  if(bar&&['battle','map','shop','rest','reward','event'].includes(g.phase))rack(g,bar);
  if(g.phase==='event')for(const b of root.querySelectorAll('[data-do^="respond:"]')){
    if(g.choices[+b.dataset.do.split(':')[1]]?.trade){delete b.dataset.do;b.dataset.rx='exchange'}
  }
  if(v.pending.length){
   root.insertAdjacentHTML('beforeend','<aside class="rxPending"><div><strong>薬瓶を入手</strong><p>所持枠に入れる薬瓶を選んでください</p>'+
    v.pending.map((id,i)=>stockButton(id,i,'accept')).join('')+'</div></aside>');
  }
 }
 function notify(msg){
  main.querySelector('.rxMessage')?.remove();
  const el=document.createElement('div');el.className='rxMessage';el.textContent=msg;
  main.firstElementChild.append(el);setTimeout(()=>el.remove(),2300);
 }
 function notifyLock(){
   const lock=sumireLock(game);
   if(lock&&game.vials?.slots.some(Boolean))notify(lock+'は使用できません。ポーションは残っています。');
 }
 function act(a){
  if(busy||!game?.vials)return;
  if((a.op==='use'||a.op==='drop')&&handLocked())return;
  a.serial??=game.vials.serial;
  if(dialog.open)dialog.close();
  if((a.op==='use'||a.op==='drop')&&(a.serial!==game.vials.serial||game.vials.slots[a.i]!==a.id)){
   return notify('状況が変わりました。薬瓶を選び直してください');
  }
  if(window.online?.duo){online.send('vial',a);return true}
  const battle=game.phase==='battle';
  if(!game.vial(a)){notify('今は使用できません');return}
  if(battle&&a.op==='use')resolveAction();else render(true);
  return true;
 }
 function needsChoice(id){
  return !!book[id].cardType||['recover','seek','redraw'].includes(id);
 }
 function selectCards(a){
  const g=game,boost=g.owns('rx_catalyst')?2:1;
  if(book[a.id].cardType){
   const ids=g.vialCardOffers(a.i),max=Math.min(boost,g.handLimit-g.hand.length),turn=g.turn;
   if(!ids.length)return notify('対象のカードか手札の空きがありません');
   const variants=ids.map(id=>({...cards[id],cost:0}));
   return pickCards({name:book[a.id].name,desc:(max>1?'濃縮触媒で2枚まで選べます。':'')+'選んだカードはこのターンのみ0コストです。'},
     {kind:'vial',ids,variants,slots:ids.map((_,i)=>i),min:1,max},picks=>{
       const current=game?.vialCardOffers(a.i);
       if(game?.turn!==turn||ids.some((id,j)=>id!==current[j])){
         dialog.close();return notify('状況が変わりました。薬瓶を選び直してください');
       }
       act({...a,picks});
     });
  }
  if(a.id==='redraw'){
   selected=-1;
   return battle(true,{
    kind:'redraw',name:book[a.id].name,slots:g.hand.map((_,i)=>i),min:0,max:Math.min(3*boost,g.hand.length),
    onPick:picks=>act({...a,picks})
   });
  }
  const source=a.id==='seek'?'draw':'discard';
  const max=Math.min((a.id==='seek'?2:1)*boost,g.handLimit-g.hand.length);
  const slots=source==='discard'?g.recoverableSlots():g.draw.map((_,j)=>j);
  if(!max||!slots.length)return notify('対象のカードか手札の空きがありません');
  modal(book[a.id].name+'　／　最大'+max+'枚を選択','<div class="rxPick">'+slots.map(j=>'<button data-pick="'+j+'" title="'+cards[g[source][j]].desc+'">'+cards[g[source][j]].name+'</button>').join('')+'</div><nav><button class="primary" id="rxConfirm">決定</button>'+btn('close','キャンセル')+'</nav>');
  const picks=new Set(),ok=dialog.querySelector('#rxConfirm');
  ok.disabled=true;
  for(const b of dialog.querySelectorAll('[data-pick]'))b.onclick=()=>{
   const j=+b.dataset.pick;
   if(picks.has(j))picks.delete(j);else if(picks.size<max)picks.add(j);
   b.classList.toggle('primary',picks.has(j));ok.disabled=!picks.size;
  };
  ok.onclick=()=>act({...a,picks:[...picks]});
 }
 // After a drag, a browser may deliver a touch release without a click.
 // Only synthesize inspections, never the adjacent pickup or purchase.
 let inspection;
 document.addEventListener('touchstart',ev=>{
  const button=ev.target.closest('[data-view-vial],[data-rx="inspect"],.goodsItem[data-relic]');
  const t=ev.touches[0];
  inspection=button&&ev.touches.length===1?{button,id:t.identifier,x:t.clientX,y:t.clientY}:null;
 },{passive:true});
 function moved(t){
  return !t||t.identifier!==inspection.id||Math.hypot(t.clientX-inspection.x,t.clientY-inspection.y)>10;
 }
 document.addEventListener('touchmove',ev=>{
  if(inspection&&moved(ev.touches[0]))inspection=null;
 },{passive:true});
 document.addEventListener('touchcancel',()=>inspection=null);
 document.addEventListener('touchend',ev=>{
  if(!inspection)return;
  const {button}=inspection;
  const tap=!moved(ev.changedTouches[0]);
  inspection=null;
  if(!tap||!button.isConnected||!ev.cancelable)return;
  ev.preventDefault();
  button.click();
 },{passive:false});
 // Pointer releases handle rack taps even when Safari omits the following click.
 // Keep keyboard activation and click-only input, but never reopen after a drag.
 let pointerSlot;
 document.addEventListener('click',ev=>{
  const slot=ev.target.closest('.rxSlot[data-slot]');
  if(slot){
   if(!ev.detail||slot!==pointerSlot)select(slot);
   pointerSlot=null;
   return;
  }
  const view=ev.target.closest('[data-view-vial]');
  if(view){
   const back=view.closest('dialog')?button('exchange','戻る'):btn('close','戻る');
   return modal('ポーション',detail(view.dataset.viewVial)+'<nav>'+back+'</nav>');
  }
  const b=ev.target.closest('[data-rx]');
  if(!b||busy||b.disabled||!game?.vials)return;
  const {vials:v}=game,op=b.dataset.rx,i=+b.dataset.index;
  if(op==='cards'||op==='back'){
   gameAudio.play('confirm');
   choosing=op==='cards'?game.seed+':'+game.sector+':'+game.floor+':'+game.key:null;
   render();return;
  }
  if(op==='inspect'){
   const id=v.shop[i];
   if(game.phase!=='shop'||!id)return;
   const price=game.vialPrice(id),missing=price-game.gold,full=!v.slots.includes(null);
   const label=full?'薬瓶の所持枠が満杯です':missing>0?'所持金不足（あと '+missing+' G）':price+' G で購入';
   return modal('ポーションの購入',detail(id)+
     marketPayment(game,price,button('buy',label,i,full||missing>0)));
  }
  if(op==='exchange'){
   const options=v.slots.map((id,j)=>id&&book[id].tier<2?stockButton(id,j,'trade'):'').join('');
   return modal('調合する薬瓶を選択','<nav class="rxTrade">'+(options||'交換できる薬瓶がありません')+'</nav>');
  }
  if(['buy','accept','claim'].includes(op)&&!v.slots.includes(null))return notify('満杯です。上の薬瓶を使用または破棄してください');
  if(op==='next')choosing=null;
  const id=op==='buy'?v.shop[i]:op==='claim'?v.loot.bottles[i]:op==='trade'?v.slots[i]:v.pending[i];
  if(act({op,i,id}))gameAudio.play('confirm');
 });

 function resolveVial(a){
   if(handLocked())return;
   if(a.op==='drop'){
     modal(book[a.id].name+'を捨てますか？','<nav>'+btn('close','戻る')+'<button id="rxDrop">捨てる</button></nav>');
     dialog.querySelector('#rxDrop').onclick=()=>act(a);
   }else if(needsChoice(a.id)){
     if(dialog.open)dialog.close();
     selectCards(a);
   }else return act(a);
 }
 // The rack and the battle shortcut use the same targets and validity checks.
 function vialActions(slot){
   const i=Number(slot.dataset.slot),id=game.vials.slots[i],item=book[id],serial=game.vials.serial;
   if(!item)return;
   const choices=[];
   function add(text,target,op='use'){
     choices.push({text,action:{op,target,i,id,serial}});
   }
   const battle=game.phase==='battle',full=battle&&item.cardType&&game.hand.length>=game.handLimit;
   if(id==='bribe'&&game.phase==='shop')add('100 G に換金',undefined,'cash');
   if(battle&&item.mode==='enemy'){
     for(const el of main.querySelectorAll('.enemies .foe:not(.regrowing)')){
       const e=game.enemies[Number(el.id.slice(4))];
       if(e?.hp)add(e.name+'　HP '+e.hp,e.i);
     }
   }else if(item.mode==='ally'&&(battle||['heal','life'].includes(id))){
     const team=window.online?.duo?online.seats:[game];
     team.forEach((p,j)=>{
       if(!p.hp||battle!==(p.phase==='battle')||id==='heal'&&p.hp>=p.max)return;
       add((team.length>1?(j+1)+'P '+heroes[p.key].name:'自分')+'　HP '+p.hp+' / '+p.max,j);
     });
   }else if(battle&&!full&&item.mode!=='auto')add(item.mode==='area'?'敵全体に使用':'使用する');
   const note=full?'手札に空きがありません。':item.mode==='auto'?'自動で発動する薬瓶です。':'今は使用できません。';
   function run(a,confirmed=false){
     if(!slot.isConnected||game?.vials?.serial!==serial||game.vials.slots[i]!==id){
       dialog.close();return notify('状況が変わりました。薬瓶を選び直してください');
     }
     if(a.op==='drop'&&confirmed)return act(a);
     resolveVial(a);
   }
   const buttons=choices.map(({text},j)=>'<button data-use-vial="'+j+'">'+text+'</button>').join('');
   const targets='<nav class="padVial">'+(buttons||note)+'</nav>';
   return {i,id,item,choices,note,targets,run,drop:{op:'drop',i,id,serial}};
 }
 function canSelect(slot){
   return game?.vials&&!slot.disabled&&!busy&&!pendingEnd&&!dialog.open&&!drag&&!handLocked()&&
     (game.phase!=='battle'||!window.online?.finished&&!main.querySelector('.dealing'));
 }
 function select(slot){
   if(!canSelect(slot))return;
   const bottle=vialActions(slot);
   if(!bottle)return;
   const aim=bottle.choices.some(c=>c.action.target!=null)?'<p>使用する対象を選択</p>':'';
   modal('所持ポーション',detail(bottle.id)+aim+bottle.targets+'<nav>'+btn('close','戻る')+'<button data-dispose-vial>捨てる…</button></nav>');
   for(const b of dialog.querySelectorAll('[data-use-vial]'))b.onclick=()=>bottle.run(bottle.choices[b.dataset.useVial].action);
   dialog.querySelector('[data-dispose-vial]').onclick=()=>bottle.run(bottle.drop);
 }
 function potions(){
   if(game?.phase!=='battle'||drag||handLocked())return;
   // Keep an underlying card/performer dialog intact until an action commits.
   const panel=padPanel.open('ポーション');
   panel.classList.add('padPotionPanel');
   const content=document.createElement('div');
   panel.append(content);
   const bottles=[...main.querySelectorAll('.rxSlot[data-slot]')].map(vialActions).filter(Boolean);
   const locked=game.wheelPending||game.queen?.choices.length||game.queenForge?.closing||game.queenForge?.settled||window.online?.finished||!game.hp||pendingEnd;
   function show(title,html){
     panel.querySelector('h3').textContent=title;
     panel.setAttribute('aria-label',title);
     content.innerHTML=html;
     panel.scrollTop=0;
   }
   function choose(bottle,op){
     const {i,item,choices,targets,drop}=bottle;
     function run(a){
       panel.close();
       bottle.run(a,true);
     }
     if(op==='drop'){
       show(item.name+'を捨てますか？','<nav><button data-vial-back>戻る</button><button id="rxDrop">捨てる</button></nav>');
       content.querySelector('#rxDrop').onclick=()=>run(drop);
     }else if(item.mode==='enemy'||item.mode==='ally'){
       show(item.name,'<p>'+effect(bottle.id)+'</p>'+targets+'<nav><button data-vial-back>戻る</button></nav>');
       for(const b of content.querySelectorAll('[data-use-vial]'))b.onclick=()=>run(choices[b.dataset.useVial].action);
     }else return run(choices[0].action);
     content.querySelector('[data-vial-back]').onclick=()=>list(i,op);
   }
   function list(index,action){
     const rows=bottles.map(({i,id,item,choices,note})=>{
       const button=(op,label,disabled)=>'<button data-potion-'+op+'="'+i+'"'+
         (disabled?' disabled':i===index&&action===op?' data-vial-focus':'')+'>'+label+'</button>';
       return '<div class="padBottle">'+flask(id)+'<div><strong>'+item.name+'</strong><p>'+effect(id)+'</p>'+
         (!choices.length?'<small>'+note+'</small>':'')+'</div>'+
         button('use','使用する',locked||!choices.length)+button('drop','捨てる',locked)+'</div>';
     });
     show('ポーション','<div class="padPotions">'+(rows.join('')||'<p>ポーションを持っていません。</p>')+'</div>'+
       (locked&&rows.length?'<p>現在はポーションを操作できません。</p>':'')+'<nav><button data-vial-close>戻る</button></nav>');
     content.querySelector('[data-vial-close]').onclick=()=>panel.close();
     for(const bottle of bottles)for(const op of ['use','drop']){
       const button=content.querySelector('[data-potion-'+op+'="'+bottle.i+'"]');
       button.onclick=()=>choose(bottle,op);
     }
   }
   list();panel.showModal();
 }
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
   needsChoice(d.id)?'カードを選択':'使用';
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
  if(!d.layer){
   if(commit&&d.slot.isConnected&&game?.vials?.serial===d.serial&&game.vials.slots[d.i]===d.id)select(d.slot);
   return;
  }
  const a=commit&&d.slot.isConnected&&d.action;
  mark(d.highlight,false);
  d.zone?.classList.remove('dropZone');
  d.path.remove();d.hint.remove();d.bin.remove();d.seats?.remove();
  document.body.classList.remove('aiming','rxDragging');
  const choose=a&&needsChoice(a.id);
  const fly=a&&a.op!=='drop'&&!choose;
  const concurrent=fly&&motion&&game?.coop;
  function done(){
   if(!concurrent)d.layer.remove();
   d.slot.classList.remove('castSource');
   if(!a)return;
   if(fly)busy=false;
   if(d.slot.isConnected&&game.vials?.serial===a.serial){
    if(resolveVial(a)&&motion)castFX.impact(d.dest);
   }
   flushEnd();
  }
  if(fly)busy=true;
  if(concurrent){
   castFX.fly(d,d.dest,true,()=>d.layer.remove());
   return done();
  }
  if(!motion||a&&!fly)return done();
  castFX.fly(d,fly?d.dest:d.origin,!!fly,done);
 }
 function cancel(){finish(false)}
 document.addEventListener('pointerdown',ev=>{
  const slot=ev.target.closest('[data-slot].rxSlot');
  if(ev.isPrimary)pointerSlot=slot;
  if(!slot||!ev.isPrimary||ev.button!==0||!canSelect(slot))return;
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
 return {emblem,shelf,rewards,rack,attach,select,potions,handLocked,syncRack,notifyLock};
})();

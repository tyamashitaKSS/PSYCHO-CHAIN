'use strict';
function damageDescription(html,rows){
 const hits=rows.filter(r=>r.hits||r.damage||r.block);
 if(!hits.length)return html;
 const power=r=>r.power??r.damage;
 const same=hits.every(r=>power(r)===power(hits[0])&&!!r.hp===!!hits[0].hp);
 const value=r=>power(r)+(r.hp?'':'（撃破）');
 const total=hits.some(r=>r.hits>1)?'合計':'';
 const amount=same?power(hits[0])+'ダメージ'+(hits[0].hp?'':'（撃破）'):
   'ダメージ '+hits.map(r=>String.fromCharCode(65+r.i)+':'+value(r)).join(' / ');
 const exposed=hits.find(r=>r.heartDamage!=null);
 const prediction='<em class="predictedDamage">'+total+amount+(exposed?'（心臓に'+exposed.heartDamage+'）':'')+'</em>';
 // Remove glossary markup before matching formulas, then restore it on the remaining effects.
 const text=html.replace(/<\/?u\b[^>]*>/g,'');
 if(/(?:独奏|掛け合い)　/.test(text)){
   const summary=text.replace(/(?:[A-Z] )?\d+ダメージ・?|(?:[A-Z] )?敵防御−\d+・?/g,'').replace(/・$/,'');
   return prediction+'<br>'+terms(summary);
 }
 if(text.includes('class="pointPower"'))return html.replace(/<div class="pointPower">.*?<\/div>/,'<div class="pointPower">'+prediction+'</div>');
 const patterns=[
   /鎖槍 \d+ × \d+(?:。拘束(?:補正込み|中は威力＋\d+))?/,
   /投擲 \d+|威力\s*\d+/,
   /(?:\d+\s*＋\s*[^。、<>]+?|ブロック分の|ブロックの\d+倍の|ブロック＋\d+)\s*ダメージ/,
   /(?:対象の|各自の|各敵の|付与後の)傷(?:の分だけ|の\d+倍|×\d+)ダメージ/,
   /(?:4ごとに)?\d+\s*ダメージ(?:を\d+回)?(?:。(?:獣化中は\d+回|獣化時は\d+|陽\d+以上で\d+|最低1回|残りエネルギーが0なら追加で\d+ダメージ))?/,
   /\d+×\d+/
 ];
 for(const pattern of patterns)if(pattern.test(text))return terms(text.replace(pattern,prediction));
 return prediction+'<br>'+html;
}

const castFX=(()=>{
 const distance=7;
 const position=(x,y,angle=0,scale=1)=>`translate(${x}px,${y}px) translate(-50%,-50%) rotate(${angle}deg) scale(${scale})`;
 function center(el){
   const r=el.getBoundingClientRect();
   return {x:r.left+r.width/2,y:r.top+r.height/2};
 }
 function create(){
   const layer=document.createElement('div');
   layer.className='castLayer';
   const size=document.createElement('div');
   size.style.cssText='width:'+main.clientWidth+'px;container-type:inline-size';
   layer.setAttribute('aria-hidden','true');
   layer.innerHTML=`<svg class="castPath">
     <path class="castShadow"/><path class="castLine"/><path class="castFlow"/>
     <g><path class="castPoint" d="M-20 -9 L0 0 L-20 9 L-14 0 Z"/></g>
   </svg><div class="castHint"></div>`;
   return {layer,size};
 }
 function arrow(d,cx,cy,end){
   const u=d.unit;
   // Bend perpendicular to the chord. Keep the endpoint tangent forward even for short drags.
   const ax=end.x-cx,ay=end.y-cy,len=Math.hypot(ax,ay);
   d.path.style.visibility=len<7*u?'hidden':'visible';
   if(!len)return;
   const bend=Math.min(80*u,len*.23)*(ax<0?-1:1);
   const mx=cx+ax/2+ay/len*bend,my=cy+ay/2-ax/len*bend;
   const angle=Math.atan2(end.y-my,end.x-mx),size=Math.min(1.8*u,len/52);
   const tx=end.x-Math.cos(angle)*14*size,ty=end.y-Math.sin(angle)*14*size;
   for(const line of d.path.querySelectorAll(':scope > path')){
     line.setAttribute('d',`M${cx} ${cy} Q${mx} ${my} ${tx} ${ty}`);
   }
   d.path.querySelector('g').setAttribute('transform',`translate(${end.x} ${end.y}) rotate(${angle*180/Math.PI}) scale(${size})`);
 }
 function impact(dest){
   const ring=document.createElement('div');
   ring.className='castImpact';
   ring.style.left=dest.x+'px';ring.style.top=dest.y+'px';
   document.body.append(ring);
   setTimeout(()=>ring.remove(),360);
 }
 function fly(d,dest,valid,done){
   const frames=[{transform:d.ghost.style.transform,opacity:1}];
   if(valid)frames.push({transform:position(dest.x,dest.y,20,.48),filter:'brightness(2)',opacity:.95,offset:.78});
   frames.push({transform:position(dest.x,dest.y,valid?35:0,valid ? .05 : 1),opacity:valid?0:1});
   const anim=d.ghost.animate(frames,{duration:(valid?170:145)/effectSpeed(),easing:'ease-out',fill:'forwards'});
   anim.onfinish=anim.oncancel=done;
 }
 return {distance,position,center,create,arrow,impact,fly};
})();

// Dragging previews a target. Only a valid release commits the selection.
(()=>{
 let drag=null,ignoreClick=false;
 const {distance,position,center}=castFX;
 function begin(d){
   const {layer,size}=castFX.create();
   const ghost=d.source.cloneNode(true);
   ghost.removeAttribute('data-do');
   ghost.tabIndex=-1;
   ghost.classList.add('castGhost');
   size.append(ghost);layer.append(size);
   document.body.append(layer);
   Object.assign(d,{layer,ghost,origin:center(d.source),path:layer.querySelector('svg'),
     hint:layer.querySelector('.castHint'),unit:main.clientWidth/1280});
   d.zone=main.querySelector(d.mode==='discard'?'[data-do=draw]':d.mode==='area'?'.enemies':'.rack');
   d.layer.classList.toggle('upward',d.mode==='material'||d.mode==='self');
   if(d.mode!=='single'){d.path.remove();d.zone.classList.add('dropZone')}
   d.source.classList.add('castSource');
   document.body.classList.add('aiming');
   if(d.id==='deathPoint')main.classList.add('pointAim');
   d.checkCut=game.key==='eye'&&d.card.type==='攻撃'&&!d.card.ultimate;
   if(d.checkCut)preview(d);
 }
 function clearPreview(d){
   main.querySelectorAll('.willCut').forEach(el=>el.classList.remove('willCut'));
   seals.preview(null);
   if(game?.violette)violetteUI.preview(null);
   seals.previewCuts(null);
   d.layer.querySelectorAll('.damageSlice').forEach(node=>node.remove());
   if(d.originalDesc){
     d.ghost.querySelector('.desc').replaceWith(d.originalDesc);
     d.originalDesc=null;
   }
 }
 function preview(d){
   clearPreview(d);
   d.bonus='';d.cutPreview=false;
   if(d.checkCut)main.classList.remove('lineAim');
   if((!d.checkCut&&!d.target)||d.mode==='material')return;
   const party=window.online?.duo&&online.previewParty?online.previewParty():{player:game};
   if(!party)return;
   const {player,allies}=party;
   if(!d.target){
     const canCut=player[d.pile][d.index]===d.id&&player.enemies.some(e=>e.hp&&
       player.previewPlay(d.index,e.i)?.events.some(ev=>ev[2]==='cut'));
     main.classList.toggle('lineAim',canCut);
     return;
   }
   const target=d.mode==="single"?Number(d.target.id.slice(4)):player.target;
   if(player[d.pile][d.index]!==d.id)return;
   const choice=d.card.form!=null?{actor:d.card.form}:d.card.duetArt!=null?{actor:d.card.actor}:d.material>=0?d.index:['reserve','discard'].includes(d.card.returnFrom)?0:d.card.returnFrom==='hand'?(d.index===0?1:0):undefined;
   const sim=d.reuse?eliasUI.preview(player,d.index,target):player.previewPlay(d.material>=0?d.material:d.index,target,d.material<0&&d.held,choice);
   seals.preview(sim);
   if(player.violette)violetteUI.preview(sim);
   if(sim&&player.key==='eye'){
     seals.previewCuts(sim);
     d.cutPreview=!!main.querySelector('.eyeStatus em:not(:empty)');
   }
   if(d.checkCut&&sim?.events.some(ev=>ev[2]==='cut'))main.classList.add('lineAim');
   if(sim&&player.key==='eye')for(const [i,line,kind] of sim.events){
     if(kind==='cut')main.querySelector('#unit'+i+' .sight .'+line)?.classList.add('willCut');
   }
   if(d.returning==='reserve'&&sim)d.bonus='　'+(sim.hand.length-player.hand.length+1)+'枚ドロー';
   if(sim?.block>player.block)d.bonus+='　防御 ＋'+(sim.block-player.block);
   if(d.mode==='self'||d.mode==='discard')return;
   const rows=player.previewDamage(d.index,target,d.held,allies,sim);
   const desc=d.ghost.querySelector('.desc');
   if(desc&&rows.length){
     d.originalDesc=desc.cloneNode(true);
     desc.innerHTML=damageDescription(desc.innerHTML,rows);
     desc.classList.toggle('dense',desc.textContent.length>36);
   }
   for(const result of rows){
     const unit=document.getElementById('unit'+result.i);
     if(!unit)continue;
     const health=unit.querySelector('.health').getBoundingClientRect();
     if(result.damage){
       const before=player.enemies[result.i];
       const switched=result.heartDamage!=null||before.max!==result.max;
       const slice=document.createElement('div');
       slice.className='damageSlice';
       Object.assign(slice.style,{left:(health.left+health.width*(switched?0:result.hp/result.max))+'px',top:health.top+'px',
         width:health.width*(switched?before.hp/before.max:result.damage/result.max)+'px',height:health.height+'px'});
       d.layer.append(slice);
     }
   }
 }
 document.addEventListener('party-update',()=>{if(drag?.layer)preview(drag)});
 function move(d,ev){
   const x=ev.clientX,y=ev.clientY;
   const single=d.mode==='single',area=d.mode==='area';
   const r=d.zone.getBoundingClientRect();
   const inside=x>=r.left&&x<=r.right;
   let target=single?document.elementFromPoint(x,y)?.closest('.battle .foe:not(.regrowing)'):
     (area||d.mode==='discard')?(inside&&y>=r.top&&y<=r.bottom?d.zone:null):
     (inside&&y<r.top&&y<d.y-10&&y>=main.getBoundingClientRect().top?main.querySelector('#unit-1'):null);
   if(d.id==='deathPoint'){
     const damage=target?game.pointDamage(game.enemies[Number(target.id.slice(4))]):null;
     seals.showPower(d.source,damage);
     if(!damage)target=null;
   }
   if(d.target!==target){
     d.target?.classList.remove('castTarget');
     d.target=target;
     target?.classList.add('castTarget');
     preview(d);
   }
   const {origin:o,unit:u}=d;
   const end=single&&target?center(target.querySelector(d.id==='deathPoint'?'.deathOrb':'.sprite')):{x,y};
   const dx=x-o.x,dy=y-o.y;
   const piercing=d.id==='deathPoint'&&target;
   // Keep the arrow and the floating card clear of the cut counters below the HP bars.
   const cx=o.x+dx*.43;
   const cy=d.cutPreview?Math.max(o.y+dy*.2,main.getBoundingClientRect().top+535*u):piercing?o.y+dy*.23:o.y+dy*.4;
   d.ghost.style.transform=position(cx,cy,Math.max(-15,Math.min(15,dx/32)),piercing||d.cutPreview ? .72 : .91);
   d.layer.classList.toggle('locked',!!target);
   d.hint.style.left=(innerWidth/2+(cx>innerWidth/2 ? -286 : 250)*u)+'px';
   const label=single&&target?game.enemies[Number(target.id.slice(4))].name:area?'敵全体':d.mode==='discard'?'山札':d.returning==='reserve'?'氷弾を破壊':d.returning?'山札へ戻す':d.mode==='material'?'上へ':d.material>=0?'素材':'自分';
   d.hint.textContent=target?label+d.bonus+'　／　離して'+(d.card.actor===2?'使用者を選択':d.id==='knFinal'&&d.card.form==null?'合体技を選択':(d.card.pick||d.card.owner==='kanade'&&d.card.n===19)?'カードを選択':d.mode==='material'?'物体選択':d.card.returnFrom==='reserve'?'氷弾選択':d.card.returnFrom&&!d.returning?'戻すカードを選択':'発動'):
     (single?'敵に合わせる':area?'敵エリアへ':d.mode==='discard'?'左の山札へ':'手札より上へ')+'　／　Esc で取消';
   if(single)castFX.arrow(d,cx,cy,end);
 }
 function finish(commit){
   const d=drag;
   if(!d)return;
   drag=null;
   if(d.source.hasPointerCapture(d.pointer))d.source.releasePointerCapture(d.pointer);
   if(!d.layer){
     if(!commit)ignoreClick=true;
     return;
   }
   ignoreClick=true;
   document.body.classList.remove('aiming');
   main.classList.remove('pointAim');
   if(d.id==='deathPoint')seals.showPower(d.source);
   d.zone.classList.remove('dropZone');
   d.target?.classList.remove('castTarget');
   clearPreview(d);
   d.path.remove();d.hint.remove();
   const valid=commit&&d.target&&(d.id!=='deathPoint'||game.pointDamage(game.enemies[Number(d.target.id.slice(4))]))&&d.source.isConnected&&game.phase==='battle'&&selected===d.material&&
     game[d.pile][d.index]===d.id&&(d.reuse?eliasUI.usable(game,d.index):game.canPlay(d.material>=0?d.material:d.index,d.material<0&&d.held));
   if(!valid)main.classList.remove('lineAim');
   const destination=d.returning==='reserve'?d.target?.querySelector('.sprite'):d.returning?main.querySelector('[data-do=draw]'):d.mode==='area'?d.target:d.target?.querySelector('.sprite');
   const dest=valid?center(destination):d.origin;
   if(valid){
     if(!d.reuse&&d.mode==='single')game.aim(Number(d.target.id.slice(4)));
     busy=true;
   }
   function done(){
     main.classList.remove('lineAim');
     d.layer.remove();
     d.source.classList.remove('castSource');
     if(!valid)return;
     busy=false;
     if(!d.source.isConnected||selected!==d.material){flushEnd();return}
     if(motion&&!d.held&&d.mode!=='material'&&!d.card.returnFrom&&!d.card.pick&&d.card.owner!=="kanade"&&!d.returning){
       castFX.impact(dest);
     }
     if(d.reuse)eliasUI.use(d.index,d.mode==='single'?Number(d.target.id.slice(4)):undefined);
     else useCard(d.index,d.material<0&&d.held);
     flushEnd();
   }
   if(!motion||valid&&(d.card.owner==="kanade"||d.card.pick||d.held&&!d.returning||d.card.returnFrom&&!d.returning))return done();
   castFX.fly(d,dest,valid,done);
 }
 document.addEventListener('pointerdown',ev=>{
   if(drag||!ev.isPrimary||ev.button!==0)return;
   ignoreClick=false;
   if(game?.wheelPending||handSelection||busy||pendingEnd||main.querySelector('.dealing')||dialog.open||game?.phase!=='battle')return;
   const source=ev.target.closest('.hand .card:not(:disabled),.rewind .card');
   if(!source)return;
   const [cmd,arg]=source.dataset.do.split(':');
   if(cmd==='elPick')return;
   const reuse=cmd==='elUse',held=cmd==='held',index=Number(arg);
   const pile=reuse||cmd==='return'?'discard':held?'reserve':'hand';
   const card=pile==='hand'?game.handCard(index):held?game.heldCard(index):cards[game[pile][index]],returning=selected>=0&&cards[game.hand[selected]].returnFrom;
   if(selected>=0&&(returning?pile!==returning||pile==='hand'&&index===selected:held||!card.atk))return;
   drag={source,reuse,held,index,pile,card,returning,id:game.elias?game[pile][index]:card.id,material:selected,mode:reuse?card.targetMode:pile==='discard'?'discard':selected>=0?'self':card.duetArt!=null||card.form!=null?card.targetMode:game.targetMode(card.id),pointer:ev.pointerId,x:ev.clientX,y:ev.clientY};
   source.setPointerCapture(ev.pointerId);
 });
 document.addEventListener('pointermove',ev=>{
   if(!drag||drag.pointer!==ev.pointerId)return;
   if(!drag.layer){
     if(Math.hypot(ev.clientX-drag.x,ev.clientY-drag.y)<distance)return;
     begin(drag);
   }
   move(drag,ev);
 });
 document.addEventListener('pointerup',ev=>{
   if(!drag||drag.pointer!==ev.pointerId)return;
   if(!drag.layer&&Math.hypot(ev.clientX-drag.x,ev.clientY-drag.y)>=distance)begin(drag);
   if(drag.layer)move(drag,ev);
   finish(true);
 });
 for(const type of ['pointercancel','lostpointercapture'])document.addEventListener(type,ev=>{
   if(drag?.pointer===ev.pointerId)finish(false);
 });
 for(const type of ['blur','resize','contextmenu'])window.addEventListener(type,()=>finish(false));
 document.addEventListener('keydown',ev=>{if(ev.key==='Escape')finish(false)});
 document.addEventListener('click',ev=>{
   if(drag||ignoreClick&&ev.detail>0){
     ev.preventDefault();ev.stopImmediatePropagation();
   }
 },true);
})();

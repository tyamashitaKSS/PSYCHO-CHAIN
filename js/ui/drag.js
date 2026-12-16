'use strict';
// Dragging previews a target. Only a valid release commits the selection.
(()=>{
 let drag=null,ignoreClick=false;
 const distance=7;
 const position=(x,y,angle=0,scale=1)=>`translate(${x}px,${y}px) translate(-50%,-50%) rotate(${angle}deg) scale(${scale})`;
 function center(el){
   const r=el.getBoundingClientRect();
   return {x:r.left+r.width/2,y:r.top+r.height/2};
 }
 function begin(d){
   const layer=document.createElement('div');
   layer.className='castLayer';
   const size=document.createElement('div');
   size.style.cssText='width:'+main.clientWidth+'px;container-type:inline-size';
   layer.setAttribute('aria-hidden','true');
   layer.innerHTML=`<svg class="castPath">
     <path class="castShadow"/><path class="castLine"/><path class="castFlow"/>
     <g><path class="castPoint" d="M-20 -9 L0 0 L-20 9 L-14 0 Z"/></g>
   </svg><div class="castHint"></div>`;
   const ghost=d.source.cloneNode(true);
   ghost.removeAttribute('data-do');
   ghost.tabIndex=-1;
   ghost.classList.add('castGhost');
   size.append(ghost);layer.append(size);
   document.body.append(layer);
   Object.assign(d,{layer,ghost,origin:center(d.source),path:layer.querySelector('svg'),
     hint:layer.querySelector('.castHint'),unit:main.clientWidth/1280});
   d.source.classList.add('castSource');
   document.body.classList.add('aiming');
 }
 function clearPreview(d){
   d.layer.querySelectorAll('.damagePreview,.damageSlice').forEach(node=>node.remove());
 }
 function preview(d){
   clearPreview(d);
   if(!d.target||d.wall)return;
   const party=window.online?.duo&&online.previewParty?online.previewParty():{player:game};
   if(!party)return;
   const {player,allies}=party;
   const target=Number(d.target.id.slice(4));
   if((d.held?player.reserve:player.hand)[d.index]!==d.id)return;
   for(const result of player.previewDamage(d.index,target,d.held,allies)){
     const unit=document.getElementById('unit'+result.i);
     if(!unit)continue;
     const plate=unit.querySelector('.plate').getBoundingClientRect();
     const health=unit.querySelector('.health').getBoundingClientRect();
     const badge=document.createElement('div');
     badge.className='damagePreview'+(result.hp?'':' lethal');
     badge.style.left=(plate.left+plate.width/2)+'px';
     badge.style.top=(plate.top-5*d.unit)+'px';
     const details=[];
     if(result.hits>1)details.push(result.hits+'ヒット');
     if(result.block)details.push('ブロック −'+result.block);
     if(result.after)details.push('敵行動後 −'+result.after);
     badge.innerHTML='<strong>HP −'+result.damage+'</strong>'+
       (result.hp?'<b>残り '+result.hp+'</b>':'<b>撃破</b>')+
       (details.length?'<small>'+details.join(' ／<wbr> ')+'</small>':'');
     d.layer.append(badge);
     if(result.damage){
       const slice=document.createElement('div');
       slice.className='damageSlice';
       Object.assign(slice.style,{left:(health.left+health.width*result.hp/result.max)+'px',top:health.top+'px',
         width:health.width*result.damage/result.max+'px',height:health.height+'px'});
       d.layer.append(slice);
     }
   }
 }
 document.addEventListener('party-update',()=>{if(drag?.layer)preview(drag)});
 function move(d,ev){
   const x=ev.clientX,y=ev.clientY;
   const target=document.elementFromPoint(x,y)?.closest('.battle .foe');
   if(d.target!==target){
     d.target?.classList.remove('castTarget');
     d.target=target;
     target?.classList.add('castTarget');
     preview(d);
   }
   const {origin:o,unit:u}=d;
   const end=target?center(target.querySelector('.sprite')):{x,y};
   const dx=x-o.x,dy=y-o.y;
   const cx=o.x+dx*.43,cy=o.y+dy*.4;
   d.ghost.style.transform=position(cx,cy,Math.max(-15,Math.min(15,dx/32)),.91);
   const mx=(cx+end.x)/2+(dx<0?-1:1)*Math.min(65*u,Math.abs(dy)*.23);
   const my=(cy+end.y)/2-Math.min(125*u,Math.abs(dx)*.28+45*u);
   const angle=Math.atan2(end.y-my,end.x-mx);
   const tx=end.x-Math.cos(angle)*18*u,ty=end.y-Math.sin(angle)*18*u;
   for(const line of d.path.querySelectorAll(':scope > path')){
     line.setAttribute('d',`M${cx} ${cy} Q${mx} ${my} ${tx} ${ty}`);
   }
   d.path.querySelector('g').setAttribute('transform',`translate(${tx} ${ty}) rotate(${angle*180/Math.PI}) scale(${u})`);
   d.layer.classList.toggle('locked',!!target);
   // Keep the prompt on the opposite side of the controls from the lifted card.
   d.hint.style.left=(innerWidth/2+(cx>innerWidth/2 ? -286 : 250)*u)+'px';
   d.hint.textContent=target?game.enemies[Number(target.id.slice(4))].name+'　／　離して'+(d.wall?'物体選択':'発動'):'敵に合わせて発動　／　Esc で取消';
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
   d.target?.classList.remove('castTarget');
   clearPreview(d);
   d.path.remove();d.hint.remove();
   const valid=commit&&d.target&&d.source.isConnected&&game.phase==='battle'&&game.canPlay(d.index,d.held);
   const dest=valid?center(d.target.querySelector('.sprite')):d.origin;
   if(valid){
     game.aim(Number(d.target.id.slice(4)));
     busy=true;
   }
   function done(){
     d.layer.remove();
     d.source.classList.remove('castSource');
     if(!valid)return;
     busy=false;
     if(motion&&!d.held){
       const ring=document.createElement('div');
       ring.className='castImpact';
       ring.style.left=dest.x+'px';ring.style.top=dest.y+'px';
       document.body.append(ring);
       setTimeout(()=>ring.remove(),360);
     }
     useCard(d.index,d.held);
     flushEnd();
   }
   if(!motion||valid&&d.held)return done();
   const frames=[{transform:d.ghost.style.transform,opacity:1}];
   if(valid)frames.push({transform:position(dest.x,dest.y,20,.48),filter:'brightness(2)',opacity:.95,offset:.78});
   frames.push({transform:position(dest.x,dest.y,valid?35:0,valid ? .05 : 1),opacity:valid?0:1});
   const anim=d.ghost.animate(frames,{duration:(valid?170:145)/effectSpeed(),easing:'ease-out',fill:'forwards'});
   anim.onfinish=anim.oncancel=done;
 }
 document.addEventListener('pointerdown',ev=>{
   if(drag||!ev.isPrimary||ev.button!==0)return;
   ignoreClick=false;
   if(busy||selected>=0||dialog.open||game?.phase!=='battle')return;
   const source=ev.target.closest('.hand .card:not(:disabled)');
   if(!source)return;
   const [cmd,arg]=source.dataset.do.split(':');
   const held=cmd==='held',index=Number(arg);
   const card=cards[(held?game.reserve:game.hand)[index]];
   drag={source,held,index,id:card.id,wall:card.needsObject,pointer:ev.pointerId,x:ev.clientX,y:ev.clientY};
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

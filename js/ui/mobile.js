'use strict';
const phoneBattle=(()=>{
 const mobile=matchMedia('(max-width:700px), (pointer:coarse) and (max-width:1100px)');
 const portrait=matchMedia('(max-width:700px) and (orientation:portrait)');
 let tap;
 function close(){
   tap=null;
   const panel=document.querySelector('.phonePreview');
   if(panel?.source?.isConnected&&game?.steam)steamUI.preview(null);
   panel?.remove();
 }
 // Resume can render a hand before the deferred drag script arrives.
 // Resolve the controller at contact time so that hand remains usable.
 function handTouch(ev){
   if(typeof cardCast!=='undefined')cardCast.startTouch(ev);
 }
 // Share a single scrolling line on portrait phones. Move the original
 // power group so its counters and tap descriptions stay attached.
 function layoutEffects(){
   const powers=document.querySelector('.battle #unit-1 .powerRow');
   if(!powers)return;
   if(portrait.matches){
     const tags=powers.previousElementSibling;
     if(tags?.classList.contains('tags'))tags.append(powers);
   }else if(powers.parentElement.classList.contains('tags')){
     powers.parentElement.after(powers);
   }
 }
 portrait.addEventListener('change',layoutEffects);
 function layout(){
   close();
   layoutEffects();
   const hand=document.querySelector('.battle .rack .hand');
   if(!hand)return;
   // Only a playable card needs to claim a swipe. Keep scrolling and
   // compatibility clicks available for dialogs and selection prompts.
   hand.addEventListener('touchstart',handTouch,{passive:false});
   const count=hand.querySelectorAll('.card').length;
   hand.style.setProperty('--columns',count>5?Math.ceil(count/2):Math.max(1,count));
   hand.style.setProperty('--steps',Math.max(1,count-1));
   hand.classList.toggle('twoRows',count>5);
 }
 // Observe taps separately from the drag controller, including disabled cards.
 document.addEventListener('pointerdown',e=>{
   tap=null;
   // Large tablets keep the desktop layout but still need tap previews.
   if((!mobile.matches&&e.pointerType!=='touch')||!e.isPrimary||e.button!==0||typeof castFX==='undefined')return;
   const card=e.target.closest('.battle .hand .card');
   if(e.target.closest('#termTip.tapTermTip,.field>.phonePreview,.phonePreview [data-term]'))return;
   const same=document.querySelector('.phonePreview')?.source===card;
   close();
   if(!card||same||busy||selected>=0||handSelection||game?.wheelPending||card.closest('.picking,.dealing'))return;
   tap={card,id:e.pointerId,x:e.clientX,y:e.clientY};
 },true);
 document.addEventListener('pointermove',e=>{
   if(tap?.id===e.pointerId&&Math.hypot(e.clientX-tap.x,e.clientY-tap.y)>=castFX.distance)tap=null;
 },true);
 document.addEventListener('pointercancel',()=>tap=null,true);
 document.addEventListener('pointerup',e=>{
   if(!tap||e.pointerId!==tap.id)return;
   const {card,x,y}=tap;
   tap=null;
   if(!card.isConnected||Math.hypot(e.clientX-x,e.clientY-y)>=castFX.distance)return;
   if(card.matches('.yaFlip,.kgCard,.qfCard,.bjNumber')&&!card.disabled)return;
   show(card);
 },true);
 function show(card){
   const preview=document.createElement('aside');
   preview.className='phonePreview';
   preview.source=card;
   preview.setAttribute('aria-live','polite');
   const copy=card.cloneNode(true);
   copy.classList.remove('padFocus');
   copy.removeAttribute('disabled');
   copy.style.removeProperty('--tilt');
   copy.style.removeProperty('--lift');
   copy.removeAttribute('data-do');
   const detail=copy.querySelector('[data-ya-detail]');
   if(detail)copy.querySelector('.desc').innerHTML=terms(detail.dataset.hint,'yato');
   const enchantment=copy.querySelector('.enchantBadge');
   if(enchantment)copy.querySelector('strong').append('【'+enchantment.dataset.status+'】');
   copy.removeAttribute('data-slot');
   copy.tabIndex=-1;
   preview.append(copy);
   if(copy.classList.contains('rqCard')){
     // Compact hands show the amount in the label. The enlarged card has room for the type.
     if(copy.querySelector('.rqWrit')&&card.dataset.do?.startsWith('play:')){
       const c=game.handCard(Number(card.dataset.do.slice(5)));
       copy.querySelector('small').innerHTML=terms(queenUI.label(c,copy.classList.contains('retainedCard')),'queen');
     }
     const word=copy.querySelector('.desc [data-queen-term],.rqWrit,small [data-queen-term]')?.dataset.term;
     if(word){
       const note=document.createElement('div');note.className='rqHint';
       const name=document.createElement('b');name.textContent=word;
       note.append(name,queenLexicon.meaning(word));preview.append(note);
     }
   }
   const battle=card.closest('.battle');
   const field=portrait.matches&&battle.closest('.partyBattle')&&battle.querySelector('.field');
   if(field){
     // In the party column a long description scrolls. Dismiss on tap, not touch-down.
     preview.onclick=e=>{if(!e.target.closest('[data-term]'))close()};
     field.append(preview);
   }else battle.append(preview);
   if(copy.classList.contains('lsSong')&&card.dataset.do?.startsWith('play:'))
     concertUI.compare(preview,game,game.handCard(Number(card.dataset.do.slice(5))));
   if(game?.steam)steamUI.inspect(card,game);
 }
 window.addEventListener('resize',()=>{tap=null;close()});
 return {layout,mobile,portrait,show,close};
})();

'use strict';
const phoneBattle=(()=>{
 const mobile=matchMedia('(max-width:700px), (pointer:coarse) and (max-width:1100px)');
 function close(){document.querySelector('.phonePreview')?.remove()}
 function layout(){
   close();
   const hand=document.querySelector('.battle .rack .hand');
   if(!hand)return;
   const count=hand.querySelectorAll('.card').length;
   hand.style.setProperty('--columns',count>5?Math.ceil(count/2):Math.max(1,count));
   hand.style.setProperty('--steps',Math.max(1,count-1));
   hand.classList.toggle('twoRows',count>5);
 }
 // Observe taps separately from the drag controller, including disabled cards.
 let tap;
 document.addEventListener('pointerdown',e=>{
   tap=null;
   if(!mobile.matches||!e.isPrimary||e.button!==0)return;
   const card=e.target.closest('.battle .hand .card');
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
   const preview=document.createElement('aside');
   preview.className='phonePreview';
   preview.source=card;
   preview.setAttribute('aria-live','polite');
   const copy=card.cloneNode(true);
   copy.removeAttribute('disabled');
   copy.style.removeProperty('--tilt');
   copy.style.removeProperty('--lift');
   copy.removeAttribute('data-do');
   copy.removeAttribute('data-slot');
   copy.tabIndex=-1;
   preview.append(copy);
   card.closest('.battle').append(preview);
 },true);
 window.addEventListener('resize',()=>{tap=null;close()});
 return {layout,mobile};
})();

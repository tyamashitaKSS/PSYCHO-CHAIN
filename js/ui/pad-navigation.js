'use strict';
// Navigation is between actions, never between screen pixels. A dialog owns
// focus until it closes. Shoulder buttons also allow linear traversal.
const padNavigation=(()=>{
 const controls='button,select,input:not([type=hidden]),a[href],summary,canvas[tabindex],[role=button]';
 const hand='.hand .card,.rewind .card';
 const overlays='.labConsent,.rqPicker,.jfChoice,.vtPending,.rxPending';
 const directions={left:[-1,0],right:[1,0],up:[0,-1],down:[0,1]};
 const all=(root,selector)=>[...root.querySelectorAll(selector)];
 function scope(){
   const dialog=all(document,'dialog[open]').at(-1);
   if(dialog)return dialog;
   return document.querySelector('.jfClash')||document.querySelector('main :is('+overlays+')')||document.body;
 }
 function shown(el){
   if(!el?.isConnected||el.closest('[hidden],dialog:not([open]),.castLayer,.castGhost,.phonePreview,[aria-hidden=true]'))return false;
   if(el.closest('[inert]')&&!el.matches('.inking .stop'))return false;
   if(!el.getClientRects().length||getComputedStyle(el).visibility!=='visible')return false;
   return el.offsetWidth>0&&el.offsetHeight>0;
 }
 function choices(root){
   const doc=root===document.body&&document.querySelector('main');
   const items=all(root,controls);
   if(root.matches('.rxPending'))items.push(...all(document,'.rxRack .rxSlot[data-slot]'));
   return items.filter(el=>{
     if(doc&&!el.closest('main,#party,#net'))return false;
     if(!shown(el))return false;
     if(el.matches('.inking .stop'))return true;
     if(el.matches(':disabled,[aria-disabled=true]')){
       // Keep unplayable cards readable, but skip invalid material choices.
       return el.matches(hand)&&!handSelection&&selected<0&&!main.querySelector('.vtInline,[data-do=elConfirm]');
     }
     if(el.matches('.foe:not([id^="unit"]),.elUnavailable'))return false;
     if(el.matches('.card[data-do=""]')&&!el.onclick&&!el.closest('.list,.compare,.purchase'))return false;
     return true;
   });
 }
 function key(el){
   if(!el)return '';
   if(el.id)return '#'+el.id;
   const d=el.dataset;
   if(el.matches('.hand .card[data-slot]'))return 'card:'+d.slot;
   if(d.do)return (el.matches('.heroIcons button,.stop')?'icon:':'')+d.do;
   if(d.rx)return 'rx:'+d.rx+':'+d.index;
   if(el.matches('.rxSlot'))return 'slot:'+d.slot;
   const fields=Object.keys(d).filter(k=>!['hint','title','status'].includes(k));
   if(fields.length)return fields.map(k=>k+':'+d[k]).join('|');
   return el.tagName+':'+(el.getAttribute('aria-label')||el.textContent.trim().slice(0,45));
 }
 function first(root,items){
   const find=selector=>items.find(b=>b.matches(selector)&&!b.disabled);
   if(root.matches('dialog')){
     return find('.bjInspect .bjMark')||find('.bjWindow .bjAction,.bjOptions button')||
       find('[data-pad-bind],.padButtonGrid [aria-pressed=true],[data-vial-focus],.padLetters button,.padList [aria-pressed=true],.finaleControls button:first-child,.jfHistory [aria-pressed=true]')||
       find('#guest,#name,#seedInput,.padVial button,.pickList .card,.yaPick,.partName,.kgOptions button,.kgRange input')||
       find('[data-do^="newRun:"] ~ [data-do="close"],#rxDrop ~ button')||
       find('button:not(.tool,.padDismiss,[data-dispose-vial],#rxDrop,[data-do="home"]),input,select')||items[0];
   }
   if(root.matches('.rqPicker'))return find('.rqChoice')||items[0];
   if(root!==document.body)return items[0];
   return find('.title [data-do=resume],.title [data-do=start],.readOpening,.conversation,.giftItem,.heroIcons [aria-pressed=true],.partyLobby [data-party=start]')||
     find('.bjButtons [data-do^="bjConfirm:"],.bjButtons [data-do=bjPending]')||
     find('[data-bj-aim="pick"] .bjFoe')||find('.hand .bjWagerCard')||
     find('.hand .bjCanSwap')||find('.bjButtons [data-do=bjHit],.bjButtons [data-do=bjBurst]')||
     find('.rewind .card,.vtOption,.vtRow button,.hand .card:not(.needsEnergy),.vtInline button')||
     find('.controls [data-do=end],.controls [data-do=elConfirm]')||
     find('.craneStop,.seaTickets button,.valveWheel,.seaBowl canvas,.zenGo,.zenSky button,.zenMirrors button')||
     find('.destination,.offers .card,.rxRows button,[data-rx=next],.store button,.story button,.chestReward button')||
     find('main section :is(button,input,select):not(header *,.tool,.rxSlot,[data-do=home],[data-party=pause])')||
     find('.primary')||items[0];
 }
 function nearest(origin,items,dir){
   const [dx,dy]=directions[dir];
   const a=origin.getBoundingClientRect();
   let best,score=Infinity;
   for(const item of items){
     if(origin===item)continue;
     const b=item.getBoundingClientRect();
     const x=b.left+b.width/2-(a.left+a.width/2);
     const y=b.top+b.height/2-(a.top+a.height/2);
     const forward=x*dx+y*dy;
     if(forward<2)continue;
     const across=Math.abs(y*dx+x*dy);
     const gap=dx?Math.max(0,b.top-a.bottom,a.top-b.bottom):Math.max(0,b.left-a.right,a.left-b.right);
     const cost=forward+across*.55+gap*2.8+across*across/forward*.6;
     if(cost<score){best=item;score=cost}
   }
   return best;
 }
 function move(from,items,action){
   if(!items.length)return;
   if(!from||!items.includes(from))return items[0];
   const i=items.indexOf(from);
   if(!directions[action]){
     const sign=action==='prev'||action==='leftBumper'?-1:1;
     return items[(i+sign+items.length)%items.length];
   }
   const bottle=from.closest('.padBottle');
   if(bottle){
     if(action==='left'||action==='right'){
       return bottle.querySelector(action==='left'?'[data-potion-use]:enabled':'[data-potion-drop]:enabled')||from;
     }
     const next=action==='up'?bottle.previousElementSibling:bottle.nextElementSibling;
     if(next)return next.querySelector(from.hasAttribute('data-potion-use')?'[data-potion-use]:enabled':'[data-potion-drop]:enabled')||next.querySelector('button:enabled');
   }
   // Cards are fanned, raised and animated. Their visual row follows the
   // rendered order (including Jeff's weapons), not the backing array index.
   const row=[hand,'.bjFoe[data-do]','.bjTargets button','.bjButtons button','.heroIcons button','.destination','.seaTickets button','.padPages button','.padEdit button'].find(s=>from.matches(s));
   if(row==='.bjFoe[data-do]'&&(action==='up'||action==='down')){
     const next=nearest(from,items.filter(el=>el.matches(row)),action);
     if(next)return next;
   }
   if(row&&(action==='left'||action==='right')){
     const group=items.filter(b=>b.matches(row));
     const j=group.indexOf(from)+(action==='left'?-1:1);
     if(group[j])return group[j];
     if(row===hand&&group.length>1)return group[(j+group.length)%group.length];
   }
   if(from.matches('.heroIcons button')&&action==='up')return items.find(b=>b.matches('.heroDetails .primary'))||from;
   if(from.matches('.heroDetails .primary')&&action==='down')return items.find(b=>b.matches('.heroIcons [aria-pressed=true]'))||from;
   if(from.matches('.stop')&&from.closest('.inking')){
     const adjacent=nearest(from,items.filter(b=>b.matches('.stop')),action);
     if(adjacent)return adjacent;
   }
   if(from.matches(hand)&&action==='up'){
     const technique=items.find(b=>b.matches('.bjUnbet:enabled,.bjRebet:enabled'));
     if(technique)return technique;
     const confirm=items.find(b=>b.matches('[data-do=elConfirm],.vtRow button,.controls [data-do=end]'));
     if(confirm&&document.querySelector('.choiceCount,.elChosen,.vtInline'))return confirm;
   }
   const target=nearest(from,items.filter(b=>!row||!b.matches(row)),action);
   if(target)return target;
   // Horizontal lists and vertical menus without a perpendicular neighbour
   // can still be left via the linear traversal buttons.
   return from;
 }
 function reveal(el){
   for(let parent=el.parentElement;parent;parent=parent.parentElement){
     if(parent===document.body){
       if(document.body.classList.contains('padNotes'))el.scrollIntoView({block:'nearest',inline:'nearest',behavior:'instant'});
       break;
     }
     if(parent.scrollHeight<=parent.clientHeight&&parent.scrollWidth<=parent.clientWidth)continue;
     const style=getComputedStyle(parent);
     const a=parent.getBoundingClientRect(),b=el.getBoundingClientRect();
     const gap=6;
     if(/auto|scroll/.test(style.overflowY)){
       if(b.bottom>a.bottom-gap)parent.scrollTop+=b.bottom-a.bottom+gap;
       if(b.top<a.top+gap)parent.scrollTop+=b.top-a.top-gap;
     }
     if(/auto|scroll/.test(style.overflowX)){
       if(b.right>a.right-gap)parent.scrollLeft+=b.right-a.right+gap;
       if(b.left<a.left+gap)parent.scrollLeft+=b.left-a.left-gap;
     }
   }
 }
 function scroll(root,focus,axes,elapsed){
   const x=axes[2]||0,y=axes[3]||0;
   if(Math.max(Math.abs(x),Math.abs(y))<.32)return;
   const horizontal=Math.abs(x)>Math.abs(y);
   const delta=(horizontal?x:y)*elapsed*.93;
   const candidates=[];
   for(let parent=focus;parent&&parent!==root;parent=parent.parentElement)candidates.push(parent);
   candidates.push(...all(root,'.routeViewport,.list,.unitEffects,.heroDetails article,.store,.story,.jfHistory,.log,.relicRail,.rewind > div'),root,document.scrollingElement);
   for(const el of candidates){
     if(!el||el===document.scrollingElement&&root!==document.body)continue;
     const style=getComputedStyle(el);
     if(el!==document.scrollingElement&&!/auto|scroll/.test(horizontal?style.overflowX:style.overflowY))continue;
     const before=horizontal?el.scrollLeft:el.scrollTop;
     if(horizontal)el.scrollLeft+=delta;else el.scrollTop+=delta;
     if(before!==(horizontal?el.scrollLeft:el.scrollTop))break;
   }
 }
 return {scope,shown,choices,first,move,key,directions,reveal,scroll,hand};
})();

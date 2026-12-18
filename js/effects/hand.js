'use strict';
const handFX=(()=>{
 const normal='.hand .card[data-do^="play:"]';
 function capture(){
   const stage=main.querySelector('.battle');
   const slots=new Map();
   for(const el of main.querySelectorAll(normal))slots.set(+el.dataset.slot,el.getBoundingClientRect());
   return {stage,slots,serial:+stage?.dataset.serial,turn:+stage?.dataset.round,
     blood:main.querySelector('.bloodSeal')?.dataset.value, yin:stage?.dataset.yin,yang:stage?.dataset.yang};
 }
 function ordered(g){
   // Drawn slots have increasing positive keys. Generated items keep insertion order on the right.
   return g.hand.map((id,i)=>({id,i,key:g.handKeys[i]??-i-1})).sort((a,b)=>b.key-a.key);
 }
 function animate(el,frames,ms,delay=0){
   const anim=el.animate(frames,{duration:ms,delay,fill:'backwards',easing:'cubic-bezier(.22,.7,.25,1)'});
   anim.playbackRate=effectSpeed();
   return anim;
 }
 function deal(old,g,skip){
   const stage=main.querySelector('.battle');
   Object.assign(stage.dataset,{serial:g.cardSerial,round:g.turn,yin:g.yin,yang:g.yang});
   const els=[...main.querySelectorAll(normal)];
   const slots=ordered(g);
   els.forEach((el,i)=>el.dataset.slot=slots[i].key);
   if(!motion||skip)return;
   const same=old.stage&&old.turn===g.turn;
   if(same)seals.change(old,g);
   if(!old.stage&&(g.turn!==1||g.played))return;
   const fresh=els.filter(el=>+el.dataset.slot>(same?old.serial:0)).reverse();
   if(!fresh.length)return;
   const deck=main.querySelector('[data-do="draw"]').getBoundingClientRect();
   const step=els.length>1?Math.min(els[0].offsetWidth,els[1].offsetLeft-els[0].offsetLeft):0;
   const time=280+100*(fresh.length-1);
   stage.classList.add('dealing');
   for(const el of els){
     const slot=+el.dataset.slot;
     if(slot<0)continue;
     const r=el.getBoundingClientRect(),i=fresh.indexOf(el);
     if(i<0){
       const prev=old.slots.get(slot);
       if(prev)animate(el,[{translate:(prev.left-r.left)+'px '+(prev.top-r.top)+'px'},{translate:'0 0'}],time);
       continue;
     }
     const x=deck.left+deck.width/2-r.left-r.width/2;
     const y=deck.top+deck.height/2-r.top-r.height/2;
     const remaining=fresh.length-1-i;
     const frames=[{translate:x+'px '+y+'px',scale:.24,rotate:'-25deg',opacity:0},
       {translate:x*.65+'px -4cqw',scale:.78,rotate:'-8deg',opacity:1,offset:110/(280+100*remaining)}];
     for(let j=0;j<=remaining;j++)frames.push({translate:(j-remaining)*step*.55+'px 0',scale:j?1:1.025,offset:(240+j*100)/(280+100*remaining)});
     frames.push({translate:'0 0',scale:1,rotate:'0deg',opacity:1});
     animate(el,frames,280+remaining*100,i*100);
     if(same)animate(el,[{boxShadow:'0 0 1.4cqw #abdcff'},{}],410,time-60);
   }
   setTimeout(()=>stage.classList.remove('dealing'),time/effectSpeed());
 }
 async function discard(stage){
   const pile=stage.querySelector('[data-do="discard"]'),r=pile.getBoundingClientRect();
   const els=[...stage.querySelectorAll(normal)].filter(el=>!el.classList.contains('retainedCard')).reverse();
   if(!els.length)return;
   const jobs=els.map((el,i)=>{
     const b=el.getBoundingClientRect();
     const x=r.left+r.width/2-b.left-b.width/2,y=r.top+r.height/2-b.top-b.height/2;
     const anim=animate(el,[{translate:'0 0',scale:1,opacity:1},{translate:x*.45+'px -3cqw',scale:.82,rotate:'9deg',opacity:1},
       {translate:x+'px '+y+'px',scale:.14,rotate:'32deg',opacity:0}],220,i*50);
     anim.effect.updateTiming({fill:'forwards'});
     return anim.finished.then(()=>animate(pile,[{filter:'brightness(2)'},{filter:'brightness(1)'}],150)).catch(()=>{});
   });
   await Promise.all(jobs);
 }
 return {ordered,capture,deal,discard};
})();

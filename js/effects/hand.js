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
   return orderedHand(g);
 }
 function animate(el,frames,ms,delay=0){
   const anim=el.animate(frames,{duration:ms,delay,fill:'backwards',easing:'cubic-bezier(.22,.7,.25,1)'});
   anim.playbackRate=effectSpeed();
   return anim;
 }
 // Ash is forged in place, separately from the deck's draw animation.
 function formAsh(card,ms,delay){
   card.classList.add('ashForming');
   const embers=document.createElement('span');
   embers.className='ashEmbers';
   embers.setAttribute('aria-hidden','true');
   card.append(embers);
   for(let i=0;i<16;i++){
     const mote=document.createElement('i');
     mote.style.left=(i*37%100)+'%';
     embers.append(mote);
     animate(mote,[
       {opacity:0,translate:((i%5)-2)+'cqw 2cqw'},
       {opacity:1,offset:.38},
       {opacity:0,translate:'0 -.15cqw'}
     ],ms*.27,delay+ms*(i*13%59)/100);
   }
   const sweep=animate(embers,[{top:'100%'},{top:'0%'}],ms,delay);
   const reveal=animate(card,[
     {clipPath:'inset(100% -8% -6%)',opacity:0},
     {clipPath:'inset(82% -8% -6%)',opacity:1,offset:.18},
     {clipPath:'inset(-6% -8% -6%)',opacity:1}
   ],ms,delay);
   for(const effect of [sweep,reveal])effect.effect.updateTiming({easing:'ease-in-out'});
   reveal.onfinish=reveal.oncancel=()=>{
     embers.remove();
     card.classList.remove('ashForming');
   };
 }
 function birthAsh(stage,els,slots){
   let overflow=0;
   slots.forEach((slot,i)=>{
     if(slot===null){overflow++;return}
     const card=els.find(el=>+el.dataset.slot===slot);
     if(card)formAsh(card,540,i*58);
   });
   if(!overflow)return;
   const pile=stage.querySelector('[data-do=discard]');
   const note=document.createElement('span');
   note.className='ashOverflow';
   note.textContent='灰燼 ＋'+overflow;
   pile.append(note);
   const flash=animate(note,[{opacity:0,translate:'0 1cqw'},{opacity:1,offset:.25},
     {opacity:1,offset:.75},{opacity:0,translate:'0 -1cqw'}],950);
   flash.onfinish=flash.oncancel=()=>note.remove();
 }
 // The gauge can generate and consume six ashes in a single action.
 // Stage those transient cards too, even though they never occupied a rendered slot.
 function fuseAsh(stage,old,g,els){
   if(!g.alcor||old.turn!==g.turn||Number(old.stage?.dataset.played)===g.played)return;
   const fusion=g.events.find(([,name,type])=>type==='alcor'&&name==='灰燼覚醒')?.[3];
   if(!fusion?.id){
     const spawned=g.events.find(ev=>ev[2]==='ashBirth')?.[3];
     if(spawned)birthAsh(stage,els,spawned);
     return;
   }
   const {origins,id,slot}=fusion;
   const destination=els.find(el=>+el.dataset.slot===slot&&el.dataset.face===id);
   const layer=document.createElement('div');
   layer.className='ashFusion dealing';
   layer.inert=true;
   const total=origins.length;
   layer.innerHTML='<div class="fusionTitle"><b>灰燼 × '+total+'　→　極光剣</b><span>'+
     '＋'+total*3+'　計'+g.alcor.sword.damage+'ダメージ　成長＋'+g.alcor.sword.ashes*2+(g.alcor.pending.length?'　・　手札待機':'')+'</span></div>'+
     '<div class="fusionCore"></div>'+tile(id,'','fusionResult')+
     origins.map(()=>tile('alAsh','','fusionAsh')).join('');
   stage.append(layer);
   const result=layer.querySelector('.fusionResult');
   const bounds=result.getBoundingClientRect();
   const center=r=>[(r.left+r.right-bounds.left-bounds.right)/2,(r.top+r.bottom-bounds.top-bounds.bottom)/2];
   const at=(x,y,scale,angle=0)=>'translate('+x+'px,'+y+'px) rotate('+angle+'deg) scale('+scale+')';
   const duration=1520;
   function sequence(node,frames){
     const anim=animate(node,frames,duration);
     anim.effect.updateTiming({easing:'linear',fill:'both'});
     return anim;
   }
   const life=sequence(layer,[{opacity:0},{opacity:1,offset:.1},{opacity:1,offset:.89},{opacity:0}]);
   life.onfinish=life.oncancel=()=>layer.remove();
   layer.querySelectorAll('.fusionAsh').forEach((card,i)=>{
     const origin=origins[i];
     const fresh=origin==='new'||typeof origin==='number'&&!old.slots.has(origin);
     const source=stage.querySelector(origin==='draw'?'[data-do=draw]':
       origin==='discard'?'[data-do=discard]':'.alGauge');
     const [x,y]=center(old.slots.get(origin)||source.getBoundingClientRect());
     const index=i-(total-1)/2;
     const spread=at(index*bounds.width*.73,Math.abs(index)*bounds.height*.05,.69,index*5);
     const stagger=i*.012;
     if(fresh)formAsh(card,390,35+i*21);
     sequence(card,[
       {transform:fresh?spread:at(x,y,.24,index*16),opacity:fresh?1:0,offset:0},
       {transform:spread,opacity:1,offset:.20+stagger},
       {transform:spread,opacity:1,offset:.37+stagger,filter:'brightness(1)',easing:'ease-in'},
       {transform:at(0,0,.36),opacity:1,offset:.52,filter:'brightness(3) sepia(1)'},
       {transform:at(0,0,.1),opacity:0,offset:.55},
       {transform:at(0,0,.1),opacity:0}
     ]);
   });
   sequence(layer.querySelector('.fusionCore'),[
     {opacity:0,scale:.15,offset:.37},{opacity:1,scale:1.12,offset:.54},{opacity:0,scale:1.6,offset:.78}
   ]);
   const target=destination||stage.querySelector('.alGauge');
   const end=target.getBoundingClientRect(),[x,y]=center(end);
   sequence(result,[
     {transform:at(0,0,.2),opacity:0,offset:0},
     {transform:at(0,0,.2),opacity:0,offset:.49},
     {transform:at(0,0,1.09),opacity:1,filter:'brightness(1.7)',offset:.61},
     {transform:at(0,0,1),opacity:1,filter:'brightness(1)',offset:.70},
     {transform:at(0,0,1),opacity:1,offset:.81,easing:'ease-in-out'},
     {transform:at(x,y,destination?1:.15,parseFloat(target.style.getPropertyValue('--tilt'))||0),opacity:1,offset:1}
   ]);
   if(destination){
     const reveal=sequence(destination,[{opacity:0},{opacity:0,offset:.94},{opacity:1}]);
     reveal.onfinish=()=>reveal.cancel();
   }
 }
 function deal(old,g,skip){
   const stage=main.querySelector('.battle');
   Object.assign(stage.dataset,{serial:g.cardSerial,played:g.played,round:g.turn,yin:g.yin,yang:g.yang});
   const els=[...main.querySelectorAll(normal)];
   const slots=ordered(g);
   els.forEach((el,i)=>{
     el.dataset.slot=slots[i].key;
     el.dataset.face=slots[i].id;
   });
   if(!motion||skip)return;
   if(old.stage)fuseAsh(stage,old,g,els);
   if(g.alcor&&old.stage&&old.turn===g.turn){
     const previous=new Map([...old.stage.querySelectorAll(normal)].map(el=>[el.dataset.slot,el]));
     els.forEach((el,i)=>{
       const before=previous.get(el.dataset.slot);
       if(!before||!cards[slots[i].id]?.pair||before.dataset.face===el.dataset.face)return;
       // Fold the old face away, then reveal the new one in the same hand slot.
       // Only the incoming button can receive input.
       const oldFace=before.cloneNode(true);
       oldFace.removeAttribute('data-do');
       oldFace.setAttribute('aria-hidden','true');
       oldFace.inert=true;
       oldFace.disabled=el.disabled;
       oldFace.querySelector('.alShift')?.remove();
       if(el.disabled)oldFace.classList.remove('alCritical','burning');
       oldFace.classList.add('alOldFace');
       el.after(oldFace);
       oldFace.style.left=el.offsetLeft+'px';
       oldFace.style.top=el.offsetTop+'px';
       const delay=Math.min(i,6)*14;
       const fold=animate(oldFace,[{scale:'1 1'},{scale:'0 1.05'}],115,delay);
       fold.effect.updateTiming({fill:'both',easing:'ease-in'});
       fold.onfinish=fold.oncancel=()=>oldFace.remove();
       animate(el,[{scale:'0 1.05'},{scale:'1 1'}],145,delay+115);
     });
   }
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
     if(same&&!el.disabled)animate(el,[{boxShadow:'0 0 1.4cqw #abdcff'},{}],410,time-60);
   }
   setTimeout(()=>stage.classList.remove('dealing'),time/effectSpeed());
 }
 async function discard(stage){
   const pile=stage.querySelector('[data-do="discard"]');
   const els=[...stage.querySelectorAll(normal)].filter(el=>!el.classList.contains('retainedCard')).reverse();
   if(!els.length)return;
   const jobs=els.map((el,i)=>{
     const vortex=el.classList.contains('vortexPull')&&stage.querySelector('#unit0 .sprite');
     const destination=vortex||pile,r=destination.getBoundingClientRect();
     const b=el.getBoundingClientRect();
     const x=r.left+r.width/2-b.left-b.width/2,y=r.top+r.height/2-b.top-b.height/2;
     const anim=animate(el,[{translate:'0 0',scale:1,opacity:1},{translate:x*.45+'px -3cqw',scale:.82,rotate:'9deg',opacity:1},
       {translate:x+'px '+y+'px',scale:.14,rotate:vortex?'285deg':'32deg',opacity:0}],vortex?380:220,i*50);
     anim.effect.updateTiming({fill:'forwards'});
     return anim.finished.then(()=>animate(destination,[{filter:'brightness(2)'},{filter:'brightness(1)'}],150)).catch(()=>{});
   });
   await Promise.all(jobs);
 }
 return {ordered,capture,deal,discard};
})();

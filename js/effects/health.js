'use strict';
// The hand redraws before contact. Keep the displayed HP separate from the
// committed Run, including when another redraw occurs during a combo.
const healthFX=(()=>{
 const plates=new WeakMap();
 const enabled=()=>motion&&!document.hidden&&!matchMedia('(prefers-reduced-motion: reduce)').matches;

 function change(state,hp,instant=false){
   const {bar,label,max}=state,fill=bar.firstElementChild,from=state.hp;
   state.hp=hp;
   if(label)label.textContent=hp+' / '+max;
   fill.style.width=hp/max*100+'%';
   if(from===hp&&!instant)return;

   const loss=hp<from,active=state.trail;
   let edge=from;
   if(active){
     // A second hit extends the orange that's still visible, even halfway
     // through its retreat. Never refill a section that already drained.
     if(loss&&active.loss){
       const progress=active.animation.effect.getComputedTiming().progress??0;
       edge+=(active.edge-from)*(1-progress);
     }
     active.animation.cancel();
     active.growth?.cancel();
     active.part.remove();
     state.trail=null;
   }
   if(instant||!bar.isConnected||!enabled()||!bar.animate)return;
   const part=document.createElement('i');
   part.className=loss?'hpLoss':'hpGain';
   part.setAttribute('aria-hidden','true');
   part.style.left=Math.min(hp,edge)/max*100+'%';
   part.style.width=Math.abs(edge-hp)/max*100+'%';
   bar.append(part);
   const trail=state.trail={part,loss,edge};
   const speed=effectSpeed();
   if(loss){
     trail.animation=part.animate([{transform:'scaleX(1)'},{transform:'scaleX(0)'}],
       {delay:200,duration:340,easing:'cubic-bezier(.45,0,.25,1)',fill:'both'});
   }else{
     const grow={duration:330,easing:'ease-out'};
     trail.growth=fill.animate([{transform:'scaleX('+from/hp+')'},{transform:'scaleX(1)'}],grow);
     trail.growth.playbackRate=speed;
     trail.animation=part.animate([{transform:'scaleX(0)',opacity:1,easing:grow.easing},
       {transform:'scaleX(1)',opacity:1,offset:.6},{transform:'scaleX(1)',opacity:0}],550);
   }
   trail.animation.playbackRate=speed;
   trail.animation.onfinish=trail.animation.oncancel=()=>{
     part.remove();
     if(state.trail===trail)state.trail=null;
   };
 }

 function mount(previous,g){
   const room=g.sector+'/'+g.floor+'/'+g.stage;
   const seats=g.coop&&window.online?.seats;
   for(const unit of main.querySelectorAll('.battle .unit')){
     const ally=unit.classList.contains('ally'),hero=unit.classList.contains('hero');
     const actor=ally?seats?.[unit.dataset.seat]:hero?g:g.enemies[Number(unit.id.slice(4))];
     if(!actor)continue;
     const {hp,max}=actor,bar=unit.querySelector('.health'),label=unit.querySelector('.plate strong');
     const selector=ally?'.ally[data-seat="'+unit.dataset.seat+'"]':'#'+unit.id;
     const old=previous?.querySelector(selector),prior=plates.get(old);
     // Co-op replaces the Run with each confirmed update.
     const identity=hero?actor.key:actor.name;
     const same=prior&&prior.room===room&&(prior.actor===actor||g.coop&&prior.identity===identity);
     if(!same||prior.max!==max||!enabled()){
       plates.set(unit,{actor,identity,bar,label,hp,max,room});
       continue;
     }
     plates.delete(old);
     plates.set(unit,prior);
     if(prior.trail){
       // Keep the old field intact for effects that briefly put it back.
       if(prior.trail.growth){
         const fill=prior.bar.firstElementChild;
         fill.replaceWith(fill.cloneNode());
         bar.firstElementChild.replaceWith(fill);
       }
       bar.append(prior.trail.part);
     }
     Object.assign(prior,{bar,label,actor});
     if(prior.plan?.target===hp){
       change(prior,prior.hp);
       continue;
     }
     prior.plan=null;
     if(prior.hp===hp)continue;
     // The same action installs its hit times synchronously after render().
     // Untimed changes (heals, status effects, party updates) settle here.
     const plan=prior.plan={target:hp};
     queueMicrotask(()=>{
       if(prior.plan!==plan)return;
       prior.plan=null;
       change(prior,hp);
     });
   }
 }

 // Live enemy turns and characters with their own contact clocks.
 function set(unit,hp,max,instant=false){
   const state=plates.get(unit);
   if(!state)return false;
   state.plan=null;
   const resized=state.max!==max;
   state.max=max;
   change(state,hp,instant||resized);
   return true;
 }

 function contacts(flight,actor){
   if(!flight?.delays?.size||!enabled()||combat.playing)return;
   // Some characters supply their own intermediate snapshots via set().
   if(actor===game&&(flight.syncJin||flight.syncRime||flight.arsenal?.plates?.length))return;
   const tracks=new Map();
   for(const [event,at] of flight.delays){
     const [i,,kind,amount]=event;
     if(i<0||kind!=='hit'||!(amount>0)||!Number.isFinite(at))continue;
     if(!tracks.has(i))tracks.set(i,[]);
     tracks.get(i).push({amount,at});
   }
   for(const [i,hits] of tracks){
     const state=plates.get(document.getElementById('unit'+i)),enemy=actor.enemies[i];
     // Do not replay raw damage across revivals, form swaps or shared heals.
     if(!state||!enemy||state.max!==enemy.max||state.hp-enemy.hp!==hits.reduce((n,h)=>n+h.amount,0))continue;
     const plan=state.plan={target:enemy.hp};
     change(state,state.hp);
     // Combine contacts that land in the same frame, including area attacks.
     const start=flight.fxStart??performance.now(),speed=effectSpeed();
     hits.sort((a,b)=>a.at-b.at);
     let next=0;
     function tick(now){
       if(state.plan!==plan)return;
       if(!state.bar.isConnected||!motion){
         state.plan=null;
         change(state,plan.target,true);
         return;
       }
       const elapsed=(now-start)*speed;
       let hp=state.hp;
       while(next<hits.length&&hits[next].at<=elapsed)hp-=hits[next++].amount;
       if(hp!==state.hp)change(state,hp);
       if(next<hits.length)requestAnimationFrame(tick);
       else state.plan=null;
     }
     requestAnimationFrame(tick);
   }
 }
 return {mount,set,contacts};
})();

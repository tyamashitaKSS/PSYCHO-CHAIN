'use strict';
// One clock for the rapier, the actual contact events, the cards and the payout.
// All times are game milliseconds. A 2x game divides that clock only once.
const violetteStyle=(()=>{
 const folder='violette/battle/';
 const poses={idle:'violette-right.png',strike:folder+'strike.png',bow:folder+'bow.png',
   guard:folder+'guard.png',finale:folder+'finale.png',pose:folder+'pose.webp'};
 const tables={flush:folder+'flush.webp',five:folder+'five.webp',jackpot:folder+'jackpot.webp'};
 const files=[poses.pose,...Object.values(tables)];
 // A repeated low hand may follow the winner after the five-card reset.
 // Finish on the best hand, with every individual hit still in game order.
 const grades=[1,1,1,2,3,2,2,4,5,4,4,5];
 const value=[1,2,3,5,7,4,6,10,13,9,11,12];
 const table=i=>i===8?'jackpot':i===9||i===11?'five':'flush';
 const motifs={
   9:'lucky',15:'waltz',56:'heart',34:'sign',35:'suits',38:'jewel',41:'queen',
   46:'crown',47:'kings',52:'loot',57:'ace',53:'echo',58:'red',59:'black'
 };
 const heavy=new Set([24,42,44,48,68]);
 function score(card,events,poker,compact=false){
   if(card?.vId==null&&card?.id!=='TRICKSTER')return null;
   const id=card.id,num=card.vId,art=motifs[num],attack=card.type==='攻撃';
   const power=card.type==='パワー',guard=events.some(e=>e[2]==='sfx'&&e[1]==='block');
   const marker=events.findIndex(e=>e[2]==='sfx'&&e[1]==='violetteChain');
   const snapshot=marker<0?null:events[marker][4]||poker;
   const fx=snapshot?.fx||[],starts=snapshot?.starts;
   const contacts=[],delays=new Map(),rows=[],pre=new Map(),post=new Map();
   // Count direct attacks separately from poker. An area attack consumes
   // one beat, and チェックメイト can strike again *after* the last hand.
   const face=poker?.preview?.at(-1);
   const token=face?vName(face):card.vRank?vName({s:card.vSuit,r:card.vRank}):'';
   let first=compact?0:art?268:power?216:attack?heavy.has(num)?183:153:126;
   const spacing=compact?16:num===7?109:87;
   const hits=(map,event,start)=>{
     const i=event[0],n=map.get(i)||0;
     map.set(i,n+1);
     const time=start+n*spacing;
     contacts.push({i,time,event,n});delays.set(event,time);
     return time;
   };
   let strikeEnd=first,impact=0;
   const boundary=starts?.[0]??(fx.length?0:events.length);
   for(let k=0;k<boundary;k++){
     const e=events[k];
     if(e[2]==='hit'&&e[0]>=0){
       strikeEnd=Math.max(strikeEnd,hits(pre,e,first));impact=strikeEnd;
     }
   }
   let sum=0,best,hand=0,elapsed=0;
   const hands=snapshot?.hands||[];
   const step=(same)=>compact?20:same?78:fx.length>6?154:fx.length>3?182:202;
   const span=fx.reduce((a,f,j)=>a+(j?step(f.i===fx[j-1].i):0),0);
   const interval=Math.min(1,(compact?180:1320)/Math.max(1,span));
   const onset=strikeEnd+(compact?0:pre.size?109:art?70:power?37:38);
   for(const [j,f] of fx.entries()){
     if(j)elapsed+=step(f.i===fx[j-1].i);
     if(hands[hand+1]?.at===j)hand++;
     const time=onset+Math.round(elapsed*interval);
     const row={...f,j,time,total:sum+=f.n,grade:grades[f.i],faces:hands[hand]?.faces||snapshot.lastHand||[]};
     rows.push(row);
     if(!best||value[row.i]>=value[best.i])best=row;
     impact=Math.max(impact,time);
     // An empty range is a scored hand after a knockout, not another hit.
     for(let k=starts?.[j]??marker;k<(starts?.[j+1]??marker);k++){
       const e=events[k];
       if(e[2]==='hit'&&e[0]>=0){
         delays.set(e,time);contacts.push({i:e[0],event:e,time,row});
       }
     }
   }
   const last=rows.at(-1)?.time??strikeEnd;
   if(marker>=0)for(let k=marker+1;k<events.length;k++){
     const e=events[k];
     if(e[2]==='hit'&&e[0]>=0)impact=Math.max(impact,hits(post,e,last+(compact?16:96)));
   }
   for(const ev of events){
     if(ev[2]==='shield'||ev[2]==='sfx'&&ev[1]==='block')delays.set(ev,num===50?last:first);
   }
   const grade=best?.grade||0;
   const big=grade>=3,scene=big?table(best.i):null;
   const curtain=big?Math.max(0,best.time-(grade===5?145:108)):Infinity;
   const bodyEnd=strikeEnd+(attack?218:art?251:power?226:192);
   // Release input while highlights fall. Only a victory waits for the bow.
   const ms=compact?Math.max(110,impact+65):
     Math.max(bodyEnd,impact+92,last+[0,80,126,184,215,274][grade]);
   const end=compact?(grade?640:art?480:210):
     Math.max(ms,impact+243,last+[0,402,550,736,838,1020][grade]);
   const beats=[...new Set(contacts.map(h=>h.time))];
   const p={id,num,title:card.name,art,attack,guard,power,token,compact,heavy:heavy.has(num),violette:true,
     contacts,rows,best,grade,scene,curtain,first,strikeEnd,bodyEnd,last,beats,ms,end};
   return {card:p,delays,hits:[],lances:new Set(),impact,throws:[]};
 }
 function vName({s,r}){return s+({11:'J',12:'Q',13:'K',14:'A'}[r]||r)}
 function sounds(p,speed=1){
   const cues=[];
   const add=(id,time,rate=1)=>cues.push({id,time,rate});
   const {compact,contacts,rows,first,art,attack,guard,power,num,best,grade}=p;
   if(!compact){
     if(attack)add('vt-flick',Math.max(0,first-140),p.heavy?.88:1.09);
     if(art)add(art==='black'||art==='echo'?'vt-veil':'vt-rare',power?76:0,art==='red'?1.13:1);
   }
   const strokes=new Set(contacts.filter(h=>!h.row).map(h=>h.time));
   let strike=0;
   for(const time of strokes){
     if(compact&&strike)break;
     add(p.heavy?'vt-cross':num===7||num===22||num===39?'vt-edge':'vt-thrust',time,[1,1.12,.95,1.17][strike++%4]);
   }
   if(guard)add('vt-ward',num===50?p.last:first,.96);
   if(!attack&&!guard&&!power&&(!art&&!rows.length||compact&&!rows.length))add(art?'vt-rare':'vt-deal',first);
   if(!best)return cues;
   // Give each step a higher chime. On very dense 2x strings, omit only
   // redundant ticks so a bell has room to speak before the next one.
   const last=p.last;
   let previous=-Infinity;
   for(const row of rows){
     if(row.time===last||compact||row.time-previous<51*speed||last-row.time<48*speed)continue;
     add('vt-chip',row.time,2**(row.j/Math.max(6,rows.length-1)));
     previous=row.time;
   }
   const payout=grade===5?best.i===8?'vt-royal':'vt-five':grade>=3?'vt-flush':grade===2?'vt-suit':'vt-pair';
   if(!compact&&grade>=3)add('vt-spin',Math.max(0,last-186),grade===5?1:1.15);
   add(payout,last,compact?1.2:speed>1?1.11:1);
   return cues;
 }
 return {files,poses,tables,motifs,score,sounds};
})();
if(typeof module!=='undefined')module.exports=violetteStyle;

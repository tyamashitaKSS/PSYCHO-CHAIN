'use strict';
// Local vector artwork, painted in a 1280 x 720 battle coordinate system.
const throwFX=(()=>{
 const ink='#121429',white='#fff8eb',cyan='#83efff';
 const palette={rock:'#c79bff',road:'#ff7798',wire:'#69e6ff',auto:'#ff9958',cargo:'#ffb958',train:'#78efff',rain:'#d2a1ff'};
 const length={rock:375,road:440,wire:525,auto:610,cargo:660,train:740,rain:520};
 const heavy=new Set(['auto','cargo','train']);
 const poses=new Image();
 battleArt.register(['chain'],poses,'reiji-slam.png');
 const activeCasts=new Map();
 // All paths below are fixed artwork, independent of the projectile's pose.
 const paths=new Map();
 function paint(c,id,cars=1){
   const path=(d,fill,line=ink,w=2)=>{
     let p=paths.get(d);
     if(!p){p=new Path2D(d);paths.set(d,p)}
     if(fill){c.fillStyle=fill;c.fill(p)}
     if(line){c.strokeStyle=line;c.lineWidth=w;c.stroke(p)}
   };
   const rect=(x,y,w,h,fill)=>{c.fillStyle=fill;c.fillRect(x,y,w,h)};
   const dot=(x,y,r,fill)=>{c.beginPath();c.arc(x,y,r,0,Math.PI*2);c.fillStyle=fill;c.fill()};
   c.lineJoin='round';c.lineCap='round';
   switch(id){
     case 'rock':case 'rain':
       path('M-33 0L-18 -24L8 -29L26 -15L32 10L17 26L-16 22Z','#545176');
       path('M-33 0L-18 -24L8 -29L26 -15L3 -7L-12 10Z','#a69bb9');
       path('M-12 10L3 -7L26 -15L32 10L17 26Z','#68618c');
       path('M-29 -2L-17 -22L7 -26M-11 8L3 -7L24 -14',null,'#e1d5ff',3);
       path('M6 -27L-2 -19L4 -16L-3 -7M16 24L13 11L23 7',null,ink);
       for(const [x,y,r] of [[-36,-21,6],[16,-37,4],[33,23,5],[-23,30,4]])dot(x,y,r,'#af9ed1');
       break;
     case 'road':
       path('M-3 -29H6V74H-3Z','#717c9c');rect(-2,0,3,73,'#e7ecff');
       path('M-41 -54H41Q46 -54 43 -47L5 16Q0 24 -5 16L-43 -47Q-46 -54 -41 -54Z','#ec2953');
       path('M-36 -48H36L0 11Z',null,white,3);
       c.fillStyle=white;c.font='bold 14px "Meiryo",sans-serif';c.textAlign='center';c.fillText('止まれ',0,-28,45);
       rect(-9,-21,18,3,white);dot(1,40,1.7,ink);dot(1,60,1.7,ink);
       break;
     case 'wire':
       path('M-9 116L-6 -116H6L10 116Z','#7c8499');rect(-4,-114,4,226,'#d4dee7');
       for(const y of [-95,-68]){
         rect(-41,y,82,6,ink);rect(-40,y,80,2,'#b8e2ff');
         for(const x of [-35,-21,20,34]){
           rect(x-2,y-12,4,13,ink);
           for(let i=0;i<3;i++)rect(x-4,y-12+i*4,8,2,white);
         }
       }
       path('M-35 -104Q-70 -71 -24 -19T-55 54M34 -79Q61 -56 31 -33T47 20',null,ink,4);
       path('M-35 -104L-57 -81L-40 -77L-65 -38M34 -79L55 -66L43 -51L68 -32',null,cyan,3);
       for(let y=45;y<92;y+=14){rect(-7,y,15,13,ink);path('M-6 '+(y+10)+'l12 -7',null,'#ffd44d',5)}
       break;
     case 'auto':
       path('M-87 17L-81 -16L-58 -21L-31 -44H18L54 -17L82 -10L91 13L82 27H-79Z','#af274c');
       path('M-80 -15L-53 -19L-26 -40H20L53 -16L80 -9L36 -4H-82Z','#ff5f63');
       path('M-49 -19L-26 -39H-8V-18ZM-2 -39H17L46 -17H-2Z','#233455');
       path('M-40 -23L-25 -36H-15M4 -35H16L35 -21',null,cyan,3);
       path('M-80 -3H48L80 -8M-32 19H31',null,'#ffd0af',3);
       rect(-17,1,12,3,ink);rect(69,-5,16,7,white);rect(-85,-8,9,10,'#ffe26a');
       rect(72,9,17,6,ink);rect(-84,18,164,6,ink);
       for(const x of [-54,54]){dot(x,21,20,ink);dot(x,21,13,'#8b91b7');dot(x,21,9,'#32384b');dot(x,21,4,white)}
       break;
     case 'cargo':
       path('M-105 -39L-83 -55H104V39L82 55H-105Z','#702e36');
       path('M-105 -39L-83 -55H104L82 -39Z','#ffb270');
       path('M-105 -39H82V55H-105Z','#c55034');
       for(let x=-99;x<80;x+=11){rect(x,-35,5,86,'#8f382e');rect(x+5,-35,2,86,'#ff8b48')}
       rect(-103,-40,184,4,'#ffbe78');rect(-103,47,184,5,'#66283b');
       rect(-90,-18,93,29,'#582538');
       c.fillStyle='#ffde9d';c.font='bold 19px monospace';c.fillText('T K - 07',-85,3,82);
       for(const x of [86,97])rect(x,-39,3,79,'#e4a269');
       for(let i=0;i<4;i++)path('M'+(29+i*12)+' 41l8 -12',null,'#ffcb58',5);
       break;
     case 'train':
       // Center the train on the enemy line, one carriage per occupied lane.
       c.translate(157*cars-8,0);
       for(let k=cars-1;k>=0;k--){
         c.save();c.translate(-k*314,0);
         path('M-300 -70L-212 -105L-232 -81L-48 -70',null,cyan,3);
         path('M-292 58L-168 63M-175 87L-10 58',null,'#ffcd74',3);
         path('M-306 -59L-295 -72H-14L0 -52V56H-306Z','#a9b2ce');
         rect(-303,-56,293,104,'#566489');rect(-303,13,295,14,'#30d0df');
         rect(-303,30,295,4,'#ffc343');rect(-299,-64,275,5,'#eef8ff');
         for(let i=0;i<6;i++){
           const x=-295+i*43;
           if(i%3===0){rect(x,-48,39,93,'#a8b1c9');rect(x+18,-48,2,93,ink)}
           rect(x+3,-43,33,39,ink);rect(x+5,-40,29,27,'#5789a8');
           rect(x+6,-39,27,6,'#d1fcff');rect(x+6,-30,27,5,'#8ccedc');
         }
         for(const x of [-263,-228,-98,-63]){dot(x,56,14,ink);dot(x,56,8,'#747796')}
         if(!k){
           path('M-57 -65H-5L10 -46V49L0 62H-63V-49Z','#243755');
           path('M-53 -44H-4L3 1H-53Z','#589ac2');
           path('M-52 -42H-21L-48 -3H-52Z','#c7f9ff',null);
           rect(-59,10,66,14,'#4bebfa');rect(-55,45,61,10,'#141a30');
           rect(-45,-58,32,8,'#ffb737');
           for(const x of [-47,-4]){dot(x,32,8,cyan);dot(x,32,5,white)}
         }
         c.restore();
       }
   }
 }
 const clamp=x=>Math.min(1,Math.max(0,x));
 const lerp=(a,b,t)=>a+(b-a)*t;
 function slam(c,job,t){
   const {id,to,cars}=job;
   const train=id==='train',car=id==='auto';
   const scale=train ? .84:car?1.08:1.04;
   const halfWidth=train?157*cars*scale:car?96:108;
   const base=train?69*scale:car?43:56;
   // Hover just above the target, then accelerate when the palm comes down.
   const enter=1-(1-clamp(t/.44))**3,fall=clamp((t-.51)/.49);
   const hover=to.y-104;
   const bottom=lerp(-14,hover,enter)+104*fall*fall;
   const angle=(car?-.29:train?-.018:.08)*(1-fall)+(car ? .16 : 0)*fall;
   const color=palette[id],fade=clamp(1-(t-1)/.17);
   c.save();
   c.globalAlpha=fade;
   c.translate(to.x,bottom-base);
   if(fall>0){
     const extent=170*fall;
     const trail=c.createLinearGradient(0,-extent-base,0,base);
     trail.addColorStop(0,color+'00');trail.addColorStop(1,color+'dc');
     c.fillStyle=trail;
     for(let i=0;i<15;i++){
       const x=halfWidth*(i/7-1);
       const tail=extent*(.52+(i*7%11)*.045);
       c.fillRect(x,-base-tail,i%3?2:4,tail+base*1.5);
     }
   }
   c.rotate(angle);c.scale(scale,scale);
   c.shadowColor='#c978ff';c.shadowBlur=12*(1-fall);
   paint(c,id,cars);
   c.restore();
 }
 function flight(id,from,to,t,seed){
   const s=clamp(t),arc=Math.sin(Math.PI*s);
   let x=lerp(from.x,to.x,s),y=lerp(from.y,to.y,s),turn=0,size=1;
   switch(id){
     case 'rock':
       y+=60*Math.sin(s*Math.PI*2)-46*Math.abs(Math.sin(s*Math.PI*2));
       turn=s*9;size=.85+.22*arc;break;
     case 'road':
       y-=106*arc;turn=-.4+s*13;size=.8+.25*arc;break;
     case 'wire':
       y-=70*arc;turn=-1.2+2.68*s;size=.85+.35*s;break;
     case 'rain':
       x=to.x+((seed%3)-1)*54-(1-s)*130;y=lerp(-50,to.y+seed%2*26,s*s);
       turn=s*8+seed;size=.56+seed%3*.18;break;
   }
   return {x,y,turn,size};
 }
 function draw(c,job,elapsed){
   const {id,from,to,start,duration,seed}=job;
   const t=(elapsed-start)/duration;
   if(t<0)return;
   if(heavy.has(id)){if(t<1.17)slam(c,job,t);return}
   if(t>1.09)return;
   const pos=flight(id,from,to,t,seed),color=palette[id];
   c.save();c.globalAlpha=clamp(t*7)*clamp(1-(t-1)/.09);
   for(let i=0;i<6;i++){
     const offset=(i-2.5)*9;
     const trail=flight(id,from,to,Math.max(0,t-.1-i%3*.05),seed);
     c.beginPath();c.moveTo(trail.x,trail.y+offset);c.lineTo(pos.x,pos.y+offset*.85);
     c.lineWidth=i%2?2:4;c.strokeStyle=i%2?'#fff6':color+'99';c.stroke();
   }
   c.translate(pos.x,pos.y);c.rotate(pos.turn);c.scale(pos.size,pos.size);
   c.shadowColor=color;c.shadowBlur=6;
   paint(c,id);c.restore();
 }
 function burst(c,{x,y,time,id},elapsed){
   const t=(elapsed-time)/300;
   if(t<0||t>1)return;
   c.save();c.translate(x,y);c.globalAlpha=(1-t)**1.6;
   const size=id==='rock' ? .65:id==='cargo'||id==='train'?1.4:1;
   c.scale(size,size);
   if(heavy.has(id)){
     c.strokeStyle=white;c.lineWidth=4*(1-t);
     c.beginPath();c.ellipse(0,4,15+124*Math.sqrt(t),5+22*t,0,0,Math.PI*2);c.stroke();
     for(let i=0;i<14;i++){
       const dx=(i%2?1:-1)*(25+i*7)*t;
       const dy=112*t*t-(64+i%5*28)*t;
       c.save();c.translate(dx,dy);c.rotate(i+7*t);
       c.fillStyle=i%3?'#71668f':white;c.fillRect(-3,-4,6,9);c.restore();
     }
   }
   c.strokeStyle=palette[id];c.lineWidth=6*(1-t);
   c.beginPath();c.ellipse(0,0,18+105*t,15+65*t,0,0,Math.PI*2);c.stroke();
   for(let k=0;k<18;k++){
     const a=k*2.4,r=(30+80*Math.sqrt(t))*(.66+(k%5)*.16);
     c.save();c.rotate(a);
     c.fillStyle=k%2===0?palette[id]:'#fff9e0';
     c.beginPath();c.moveTo(r*.35,-3);c.lineTo(r,0);c.lineTo(r*.35,3);c.fill();c.restore();
   }
   c.restore();
 }
 // Local offsets in the hero sprite's 1280-wide battle coordinates.
 const portals=[[-92,-45],[-38,-97],[-104,39],[43,-94],[100,-35],[106,42],[52,94],[-46,94]];
 function gates(n,awake=false){
   return portals.slice(0,n).map(([x,y])=>
     '<svg class="chainGate'+(awake?' reijiAwake':'')+'" aria-hidden="true" viewBox="-40 -40 80 80" style="left:calc(50% + '+x/12.8+'cqw);top:'+(11.75+y/12.8)+'cqw">'+
     '<circle r="36" fill="#2b085888"/><circle r="32" stroke-dasharray="4 2 1 2" stroke-width="3"/>'+
     '<path d="M0-29 25 14H-25Z M0 29 25-14H-25Z"/><circle r="13"/><path d="M0-11 4 0 0 11-4 0Z" fill="#fff"/></svg>'
   ).join('');
 }
 function drawLance(c,{intensity,origin,target,wave,ultimate,hit},t){
   const age=t-hit;
   if(age< -270||age>260)return;
   const fade=Math.max(0,age/260);
   c.save();
   c.translate(origin.x,origin.y);
   c.globalAlpha=.88*(1-fade);
   c.shadowColor='#972dff';c.shadowBlur=6+intensity*2;
   c.strokeStyle='#dbabff';c.lineWidth=1.6;
   if(ultimate){
     c.save();c.rotate(age*.004+wave);
     c.beginPath();c.arc(0,0,24,0,Math.PI*2);c.fillStyle='#330757bb';c.fill();c.stroke();
     c.setLineDash([4,3]);c.beginPath();c.arc(0,0,29,0,Math.PI*2);c.stroke();
     c.setLineDash([]);c.strokeRect(-15,-15,30,30);c.restore();
   }
   const dx=target.x-origin.x,dy=target.y-origin.y;
   const distance=Math.hypot(dx,dy),tip=distance*Math.min(1,1+age/270);
   c.rotate(Math.atan2(dy,dx));
   c.beginPath();c.moveTo(0,0);c.lineTo(tip,0);c.strokeStyle='#be54ff99';c.lineWidth=3+intensity;c.stroke();
   c.shadowBlur=0;
   for(let x=tip-70;x>0;x-=11){
     c.beginPath();c.ellipse(x,0,7.5,((tip-70-x)/11)%2?2:4,0,0,Math.PI*2);
     c.strokeStyle='#190d32';c.lineWidth=3;c.stroke();
     c.strokeStyle='#c48bff';c.lineWidth=1.2;c.stroke();
   }
   c.translate(tip,0);
   c.shadowBlur=10;
   if(age<65){
     c.beginPath();c.moveTo(0,0);c.lineTo(-58,-11);c.lineTo(-46,-4);c.lineTo(-76,0);c.lineTo(-46,4);c.lineTo(-58,11);c.closePath();
     c.fillStyle='#19092a';c.fill();c.strokeStyle='#edcaff';c.lineWidth=1.8;c.stroke();
     c.fillStyle='#a447ff';c.beginPath();c.moveTo(0,0);c.lineTo(-48,-6);c.lineTo(-39,0);c.fill();
   }
   if(age>=0)for(let k=0;k<11;k++){
     const d=(40+17*(k%4))*Math.sqrt(fade);
     c.rotate(2.4);c.fillStyle=k%2?'#fff0ff':'#b656ff';
     c.beginPath();c.moveTo(d,0);c.lineTo(d*.45,-2);c.lineTo(d+12,0);c.lineTo(d*.45,2);c.fill();
   }
   c.restore();
 }

 // Snapshot the units before a lethal hit removes one or shifts the other.
 function play(events,selector='.hero',cardId,targetIndex,actor=game,side,poker,ally=false){
   if(actor?.key==='steam'&&typeof steamFX!=='undefined'){
     const flight=steamFX.plan(events,cardId,targetIndex,undefined,{ally});
     if(flight)return steamFX.capture(flight,actor);
   }
   if(actor?.key==='violette'&&cardId&&typeof violetteTable!=='undefined'){
     const flight=violetteTable.play(events,selector,cardId,targetIndex,actor,poker,ally);
     if(flight||ally)return flight;
   }
   if(actor?.key==='chain'&&typeof reijiStyle!=='undefined'&&(cardId||events.some(ev=>ev[2]==='chain'))){
     const flight=reijiStyle.play(events,selector,cardId,targetIndex,actor,paint,ally);
     if(flight||ally)return flight;
   }
   if(actor?.key==='queen'){
     const timing=queenFX.timing(events);
     if(timing)return timing;
   }
   if(actor?.key==='koga')return kogaFX.flight(events,selector,cardId,ally);
   if(actor?.key==='concert'&&typeof concertFX!=='undefined'&&
      (cardId===concertKit.lastChord.id||events.some(e=>e[2]==='concertBeat'&&e[1]===cardId))&&
     !matchMedia('(prefers-reduced-motion: reduce)').matches){
     const live=concertFX.play(events,selector,cardId===concertKit.lastChord.id?concertKit.lastChord:cards[cardId],actor,ally);
     if(live||ally)return live;
   }
   const stand=actor.key==='sumire'&&typeof sumireFX!=='undefined'&&sumireFX.stand(events);
   const bolts=events.filter(ev=>ev[2]==='hit'&&ev[4]==='lightning');
   const directHit=events.some(ev=>ev[0]>=0&&ev[2]==='hit'&&ev[4]!=='lightning');
   // The last weapon may end Megalos before the hand is redrawn.
   const card=cards[cardId];
   const duet=actor.key==='kanade'&&typeof duetFX!=='undefined'&&
     !matchMedia('(prefers-reduced-motion: reduce)').matches&&main.querySelector(selector+' .duetPair')&&
     duetFX.score(card,events,actor);
   const jeffAttack=actor.jeff&&card?.type==='攻撃'&&directHit;
   const mega=jeffAttack&&!!main.querySelector(selector+' .jfSprite.mega');
   const divine=actor.jeff&&jeffStyle.select(card,events,actor,main.querySelector(selector),
     matchMedia('(prefers-reduced-motion: reduce)').matches);
   const elias=actor.key==='elias'&&card?.rarity==='rare'&&typeof eliasStyle!=='undefined'&&
     !matchMedia('(prefers-reduced-motion: reduce)').matches&&eliasStyle.select(card,events);
   const rime=actor.key==='rime'&&typeof rimeStyle!=='undefined'&&
     rimeStyle.select(events,matchMedia('(prefers-reduced-motion: reduce)').matches,card);
   const spec=elias||duet||divine||rime||(actor.key==='blood'?bloodStyle.select(cardFX.get(cardId),actor,events,card):
     actor.key==='alcor'?alcorStyle.select(card,actor,events,matchMedia('(prefers-reduced-motion: reduce)').matches,
       main.querySelector(selector+' .alFighter')?.dataset.invasion):
     actor.key==='ice'?iceStyle.select(cardId,card,events,cardFX.get(cardId),matchMedia('(prefers-reduced-motion: reduce)').matches):
     actor.key==='eye'?eyeStyle.select(card?.origin||card?.base||cardId,actor,events,cardFX.get(cardId)):
     yatoStyle.select(cardId,card,actor,directHit,cardFX.get(cardId),side));
   // Decide before allocating a canvas or binding a sprite. A cinematic
   // that takes over the stage gets a field attack on the other screens.
   if(ally&&(spec?.cutMs||spec?.form>=0||spec?.focus||spec?.notice||spec?.shift))return null;
   const waves=1+Math.max(0,...events.filter(ev=>ev[2]==='lanceFX').map(ev=>ev[1]));
   const intensity=Math.min(5,waves);
   const volleys=events.filter(ev=>ev[2]==='throw');
   if(!stand&&!spec&&!bolts.length&&!volleys.length&&!events.some(ev=>ev[2]==='lanceFX'||ev[2]==='iceShot'||ev[2]==='strike'||ev[2]==='bloodFX'||(ev[2]==='hit'&&ev[3]>0)))return null;
   const rect=main.getBoundingClientRect(),scale=rect.width/1280;
   const piercing=events.some(ev=>ev[2]==='deathPoint');
   const point=el=>{
     const b=(el.querySelector('.sprite')||el).getBoundingClientRect();
     return {size:b.height/scale,x:(b.left+b.width/2-rect.left)/scale,y:(b.top+b.height*(piercing ? .42 : .54)-rect.top)/scale};
   };
   const source=main.querySelector(selector)||(stand&&document.querySelector(selector));
   if(!source)return null;
   const from=point(source);if(!stand)from.x+=60;
   const units=[...main.querySelectorAll('.foe')].map(el=>({...point(el),i:Number(el.id.slice(4))}));
   const lanceJobs=[],lances=new Set(),jobs=[],bursts=[],strikes=[],bloodJobs=[],delays=new Map();
   let n=0,impact=piercing?yatoFX.thrustHit:0;
   const contact=new Map(),throws=[];
   const total=volleys.reduce((v,[,ids])=>v+(Array.isArray(ids)?ids.length:1),0);
   const spacing=Math.min(115,520/Math.max(1,total-1));
   for(const ev of events){
     const [index,label,kind]=ev;
     if(kind==='lanceFX'){
       const enemy=units.find(u=>u.i===index);
       if(!enemy)continue;
       const wave=label,ultimate=ev[3],hit=270+wave*(105-10*intensity);
       const [x,y]=portals[wave%5],a=wave*2.4-.8;
       const origin=ultimate?{x:enemy.x+164*Math.cos(a),y:enemy.y+116*Math.sin(a)}:
         {x:from.x-60+x,y:from.y-10+y};
       const target={x:enemy.x-12,y:enemy.y+(wave%3-1)*19};
       delays.set(ev,Math.max(0,hit-190));
       lanceJobs.push({intensity,origin,target,wave,ultimate,hit});
       contact.set(index,hit);impact=Math.max(impact,hit);
       continue;
     }
     if(kind==='hit'&&lanceJobs.length)lances.add(ev);
     if(kind==='bloodFX'){
       if(spec&&label==='rake')continue;
       if(spec?.bloodArt&&label==='arm')continue;
       const target=units.find(u=>u.i===index);
       if(!target&&index!==-1)continue;
       const job=bloodFX.create(bloodJobs,from,target,label,ev[3]);
       bloodJobs.push(job);
       contact.set(index,job.hit);
       impact=Math.max(impact,job.hit);
       continue;
     }
     if(kind==='strike'){
       if(spec)continue;
       const target=units.find(u=>u.i===index);
       if(!target)continue;
       const job=yatoFX.create(from,target,label,ev[3],contact.get(index)??-115);
       strikes.push(job);
       contact.set(index,job.end);
       impact=Math.max(impact,job.end);
       continue;
     }
     if(strikes.length&&(kind==='hit'||kind==='cut')&&index>=0){
       const job=strikes.at(-1);
       delays.set(ev,job.hit+(job.used||0)*job.gap);
       if(kind==='hit')job.used=(job.used||0)+1;
       continue;
     }
     if(kind==='iceShot')continue; // Timed with the matching hit by iceStyle.
     if(kind!=='throw'){
       const windup=index>=0&&(kind==='hit'||kind==='ice'||kind==='sfx'&&label==='shatter')?155:0;
       delays.set(ev,contact.get(index)??(impact||windup));continue;
     }
     contact.clear();
     const one=units.find(u=>u.i===index)||units[0];
     for(const id of Array.isArray(label)?label:[label]){
       const area=!Array.isArray(label)&&['wire','train','rain'].includes(id);
       const targets=area?units:[one],last=targets.at(-1);
       const start=n++*spacing,duration=length[id];
       if(id==='rain'){
         for(const to of targets)for(let seed=0;seed<5;seed++)
           jobs.push({id,from,to,start:start+seed*40,duration:duration-100,seed});
       }else if(id==='train'){
         const to={x:(targets[0].x+last.x)/2,y:last.y};
         jobs.push({id,to,cars:targets.length,start,duration});
       }else jobs.push({id,from,to:last,start,duration,seed:0});
       for(const target of targets){
         const time=start+duration*(id==='wire'&&area?(target.x-from.x)/(last.x-from.x):1);
         bursts.push({...target,time,id});
         contact.set(target.i,Math.max(time,contact.get(target.i)||0));
       }
       throws.push({id,time:start+duration});
       impact=Math.max(impact,start+duration);
     }
   }
   const flight={impact,delays,throws,lances,piercing,hits:[],lightningOnly:bolts.length>0&&!directHit};

   if(!divine&&jeffAttack&&!card.light){
     flight.jeffCommand=mega?'mega':'normal';
     flight.jeffTarget=targetIndex;
     flight.impact=230;
     for(const ev of events)if(ev[2]==='hit'&&ev[0]>=0)delays.set(ev,flight.impact);
   }
   const drawStand=stand&&sumireFX.castStand(stand,flight,from,units,rect);
   const drawCard=elias?eliasStyle.live(elias,selector,events,units,flight,rect):
     duet?duetFX.live(duet,selector,units,flight,rect):
     spec?.rime?rimeStyle.live(spec,events,units,flight,selector,rect,ally):
     spec?.alcor?alcorStyle.live(spec,events,targetIndex,units,flight,selector,actor,rect):
     spec?.ice?iceStyle.live(spec,events,targetIndex,units,flight,selector,actor,rect):
     spec?.jeff?jeffStyle.live(spec,events,units,flight,selector,rect,from):
     spec&&cardFX.prepare(spec,events,targetIndex,from,units,flight,selector,actor);
   const cast=jobs.find(job=>heavy.has(job.id));
   const owner=game.coop?game.floor:game;
   if(cast)activeCasts.set(selector,cast);
   function pose(t){
     if(!cast||cast!==activeCasts.get(selector)||owner!==(game?.coop?game.floor:game))return;
     const sprite=main.querySelector(selector+' .sprite');
     if(!sprite)return;
     if(t>1.25){
       delete sprite.dataset.slam;activeCasts.delete(selector);
     }else if(t>=0&&poses.naturalWidth){
       const next=t<.46?'up':t<.61?'reach':t<.77?'sweep':'down';
       if(sprite.dataset.slam!==next)sprite.dataset.slam=next;
     }
   }
   const rimeOnly=!!spec?.rime&&!drawStand&&!jobs.length&&!bursts.length&&!lanceJobs.length&&!bloodJobs.length&&!strikes.length;
   // Reduced Rime uses a still pose. The hit clock and UI updates remain
   // live, but there is no stage artwork to composite.
   if(rimeOnly&&spec.reduced){
     if(drawCard?.cleanup){
       const begin=performance.now();
       const tick=now=>{
         const time=Math.max(0,now-(flight.fxStart??begin))*effectSpeed();
         if(!motion||time>=spec.ms||!main.querySelector('.battle'))return drawCard.cleanup();
         drawCard(null,time);
         if(!drawCard.finished)requestAnimationFrame(tick);
       };
       requestAnimationFrame(tick);
     }
     return flight;
   }
   let canvas=document.createElement('canvas');
   if(spec)canvas.dataset.card=spec.id;
   if(drawStand)canvas.dataset.bjStand=stand.data.sum;
   if(spec?.bloodArt)canvas.dataset.blood=spec.bloodArt;
   let foreground=!!spec?.cutMs||!!(spec?.alcor&&(spec.notice||spec.focus)&&!spec.reduced);
   const height=drawStand||rime||elias||duet||spec?.jeff||spec?.form!=null||spec?.eye||spec?.ice||spec?.alcor||spec?.bloodArt?Math.round(rect.height/scale):720;
   // The ninth cut reads the completed lake twice through rotating clips.
   // Keep both surfaces on the same backend, as in the ending sequence.
   const split=actor.key==='yato'&&spec?.form===4;
   const limit=split?Math.min(.8,Math.sqrt(800000/(1280*height))):duet?Math.min(1,1920/height):1;
   const resolution=spec?.bloodArt?bloodStyle.canvasScale(rect):
     battleArt.sizeEffect(canvas,rect,height,limit);
   // Blood art computes the same scale internally for its overlays.
   if(spec?.bloodArt){
     canvas.width=Math.round(1280*resolution);
     canvas.height=Math.round(resolution*height);
   }
   canvas.style.cssText='position:fixed;pointer-events:none;z-index:8;left:'+rect.left+'px;top:'+rect.top+'px;width:'+rect.width+'px;height:'+rect.height+'px';
   // Crop in backing pixels so the position and density match the full
   // surface. A hand redraw can move the actor while an effect is live.
   const fullWidth=canvas.width,fullHeight=canvas.height;
   let bounds,ox=0,oy=0;
   function fit(){
     bounds=drawCard.bounds;
     const [l,t,r,b]=bounds||[0,0,1280,height];
     ox=Math.max(0,Math.floor(l*resolution));
     oy=Math.max(0,Math.floor(t*resolution));
     const w=Math.max(1,Math.min(fullWidth,Math.ceil(r*resolution))-ox);
     const h=Math.max(1,Math.min(fullHeight,Math.ceil(b*resolution))-oy);
     if(canvas.width!==w)canvas.width=w;
     if(canvas.height!==h)canvas.height=h;
     const sx=rect.width/fullWidth,sy=rect.height/fullHeight;
     Object.assign(canvas.style,{left:rect.left+ox*sx+'px',top:rect.top+oy*sy+'px',width:w*sx+'px',height:h*sy+'px'});
   }
   if(rimeOnly&&drawCard?.bounds)fit();
   // A hovered card or sticky header must not cover the illustration.
   // Keep the full field in front of the HUD until the art completes.
   if(foreground)canvas.style.zIndex='89';
   canvas.setAttribute('aria-hidden','true');
   document.querySelector('#effects').prepend(canvas);
   const begin=performance.now();
   let c=canvas.getContext('2d',split?{willReadFrequently:true}:undefined);
   if(!c){pose(2);drawCard?.cleanup?.();canvas.remove();return flight}
   function frame(now){
     // The first RAF timestamp can predate this cast if it started mid-frame.
     const elapsed=Math.max(0,now-(flight.eliasStart??flight.jeffStart??flight.alcorStart??flight.fxStart??begin))*effectSpeed();
     if(foreground&&(spec.alcor||spec.rime?elapsed>=spec.ms:spec.ice?spec.land==null&&elapsed>=spec.cutMs:
       spec.rare?elapsed>=spec.beats[0]:!(spec.form>=0||spec.eye||duet)&&elapsed>=spec.cutMs)){canvas.style.zIndex='8';foreground=false}
     if(drawCard?.finished||elapsed>Math.max(spec?.ms||0,flight.impact+305)||!motion||!canvas.isConnected||!main.querySelector('.battle')){pose(2);drawCard?.cleanup?.();canvas.remove();return}
     // Browsers can discard a canvas while the tab is out of view. Resume
     // the same committed animation without replaying its damage or sounds.
     if(c.isContextLost?.()){
       const next=canvas.cloneNode(false),ctx=next.getContext('2d',{willReadFrequently:true});
       if(!ctx){pose(2);drawCard?.cleanup?.();canvas.remove();return}
       next.fxHeight=canvas.fxHeight;
       canvas.replaceWith(next);canvas=next;c=ctx;
       if(rimeOnly)drawCard.holdUntil=0;
     }
     if(rimeOnly){
       if(bounds!==drawCard.bounds)fit();
       if(drawCard.reuse?.(elapsed)){requestAnimationFrame(frame);return}
     }
     if(cast)pose((elapsed-cast.start)/cast.duration);
     c.clearRect(0,0,canvas.width,canvas.height);
     const transform=resolution!==1||ox||oy;
     if(transform){c.save();if(ox||oy)c.translate(-ox,-oy);c.scale(resolution,resolution)}
     for(const job of lanceJobs){
       drawLance(c,job,elapsed);
     }
     for(const job of bloodJobs)bloodFX.draw(c,job,elapsed);
     for(const job of strikes)yatoFX.draw(c,job,elapsed);
     for(const job of jobs)draw(c,job,elapsed);
     for(const b of bursts)burst(c,b,elapsed);

     if(drawCard)drawCard(c,elapsed);
     else for(const hit of flight.hits)if(!hit.lightning)hitFX.draw(c,hit,units,elapsed);
     if(drawStand)drawStand(c,elapsed);
     if(transform)c.restore();
     requestAnimationFrame(frame);
   }
   requestAnimationFrame(frame);
   return flight;
 }
 return {play,gates,paint};
})();

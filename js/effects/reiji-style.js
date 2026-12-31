'use strict';
// Reiji uses one clock for the six-frame poses, stage, travelling objects,
// sound and the damage readout. The battle log remains the source of targets.
const reijiStyle=(()=>{
 const tau=2*Math.PI,clamp=t=>Math.max(0,Math.min(1,t)),mix=(a,b,t)=>a+(b-a)*t;
 const phase=(ms,a,b)=>clamp((ms-a)/(b-a)),out=t=>1-(1-t)**3,smooth=t=>t*t*(3-2*t);
 const windowAt=(ms,a,b,fade)=>phase(ms,a,a+fade)*(1-phase(ms,b-fade,b));
 const white='#fffaff',lilac='#dfa8ff',hot='#ff80f4',blue='#75edff',gold='#ffca73';
 const materials=new Set(['auto','road','rock','cargo','wire']);
 const styles={
   'chain_完全覚醒':'awaken','chain_都市墜落':'collapse',beam:'beam','chain_鎖槍豪雨':'rain',
   'chain_鎖獄崩壊':'prison','chain_一斉投擲':'salvo',DOMINION:'dominion',
   'chain_共振破砕':'shatter',quake:'quake',big:'quake','chain_路面剥離':'quake',
   guard:'guard',barricade:'guard',double:'bind',iron:'bind',tight:'bind',bind:'bind',jail:'bind',spread:'bind'
 };
 const portraits={awaken:'awaken',collapse:'collapse',beam:'barrage',rain:'barrage',dominion:'dominion'};
 const pathFor=name=>name==='dominion'?'boss-powers/DOMINION.webp':'reiji/'+name+'.webp';
 const sheets=['strike','ascend','chaincast','roundhouse','relay','anchor'];
 const files=[...sheets,'arsenal','salvage'].map(pathFor);
 const weights={rock:344,road:296,wire:369,auto:454,cargo:421,train:445,rain:375};
 // Respect the actual upgraded card. For instance 巨神の掌 generates
 // cars before upgrading and shipping containers afterwards.
 const summons=card=>[...materials].filter(id=>card.tune?.[id]>0);
 // Wind-up, pivot, release and recovery. Aimed, fan, sweeping and rising
 // shots have different leading hands but connect on the same short beat.
 const pulses={
   chain_念動弾:[12,24,25,5],chain_散弾念波:[24,28,31,15],
   chain_車列遮断:[24,13,29,15],chain_解放衝撃:[12,6,33,7]
 };
 const barriers={chain_鎖の共振壁:'link',def_拘束転用:'link',def_鎖槍結界:'pike',
   def_廃材障壁:'debris',barricade:'debris',amane_barricade:'debris'};
 const firstGate={reverse:1,chain_瞬撃鎖槍:2,chain_波動返し:4,chain_守勢鎖槍:4,chain_鉄壁鎖槍:4,
   release:3,chain_磁力反転:3,chain_追撃鎖槍:1,chain_連鎖起動:2};
 // The log stores the total AFTER this particular application. Looking at
 // the final enemy state would make all three links of 封鎖線 equally strong.
 function tension(label){
   const count=Number(String(label).match(/\d+$/)?.[0])||0;
   const tier=count>=20?3:count>=10?2:count>=5?1:0;
   const force=1-1/(1+count/11);
   return {count,tier,force};
 }
 const base=c=>c.origin||c.base||c.raw||c.id;
 const supports=c=>!!c&&(c.owner==='chain'||materials.has(base(c)));
 function artFor(kind,portraitScreen=false){
   if(!kind)return [];
   const picture=portraits[kind];
   const stage=picture||kind==='salvo'||kind==='prison';
   return [stage&&(portraitScreen?'vertical':'skyline'),picture,kind==='collapse'&&'towers'].filter(Boolean).map(pathFor);
 }
 function rareAssets(ids){
   const result=new Set();
   for(const id of ids){
     const c=cards[id];
     if(c?.owner==='chain')for(const file of artFor(styles[base(c)],matchMedia('(orientation:portrait)').matches))result.add(file);
   }
   return [...result];
 }
 function styleOf(card,events){
   const id=base(card);
   if(styles[id])return styles[id];
   if(card.tune?.lanceAll||card.tune?.lancePower)return 'lance';
   if(events.some(e=>e[2]==='throw'))return 'object';
   if(card.type==='パワー')return 'power';
   if(events.some(e=>e[2]==='chain'))return 'bind';
   if(card.type==='攻撃')return 'pulse';
   if(summons(card).length)return 'lift';
   return card.tune?.block||card.tune?.boundWall||events.some(e=>e[2]==='shield')?'guard':'lift';
 }
 // Per-target clocks let a spear retarget a surviving foe and a wire
 // cross the entire line, even with DOMINION inserting hits in between.
 function score(card,events,quick=false,turn=0){
   // Start-of-turn powers and vials can bind without playing a card.
   // Keep mixed attacks (lightning, counters, etc.) on their own clock.
   const passive=card==null&&events.some(e=>e[2]==='chain'&&tension(e[1]).count>0)&&
     events.every(e=>['chain','pulse','shield'].includes(e[2])||e[2]==='sfx'&&e[1]==='block');
   if(passive)card={id:'binding',name:'拘束',owner:'chain',type:'スキル'};
   if(!supports(card))return null;
   const id=base(card),kind=styleOf(card,events),portrait=portraits[kind];
   const cinema=!!portrait||kind==='salvo'||kind==='prison';
   const cut=({awaken:1000,collapse:870,beam:700,rain:535,dominion:720})[kind]||0;
   const objects=events.filter(e=>e[2]==='throw').flatMap(e=>e[1]);
   const heavy=objects.some(x=>['auto','train','cargo'].includes(x));
   const followUp=objects.length&&events.some(e=>e[2]==='lanceFX');
   const spacing=Math.min(161,940/Math.max(1,objects.length-1));
   const waves=Math.max(0,...events.filter(e=>e[2]==='lanceFX').map(e=>e[1]));
   const cadence=Math.min(cinema?99:96,(cinema?1120:570)/Math.max(1,waves));
   const move=kind==='object'?objects[0]:null;
   const fast=id==='reverse'||id==='chain_瞬撃鎖槍';
   const onset=({awaken:1580,collapse:cut+465,dominion:1230,beam:cut+360,rain:cut+320,
     prison:1010,salvo:599,object:weights[move]||320,quake:316,shatter:402,bind:passive?152:238,
     lance:fast?171:id==='armor'?250:211,guard:149,power:347,lift:196,pulse:174})[kind];
   const contacts=[],delays=new Map(),throws=[],lances=new Set(),spears=[],drops=[],binds=[];
   const contact=new Map(),fallen=new Map(),targetHit=new Map();
   let impact=onset,throwAt=0,dropping=false;
   for(const ev of events){
     const [i,label,type]=ev;
     if(type==='throw'){
       contact.clear();
       for(const object of [label].flat()){
         throwAt=Math.round(onset+throws.length*spacing);
         throws.push({id:object,i,time:throwAt,group:Array.isArray(label),sweep:[]});
         impact=Math.max(impact,throwAt);
       }
       contact.set(i,throwAt);
     }
     if(type==='cityFall'){
       dropping=true;
       const first=Math.max(onset+153,impact+345);
       for(let k=0;k<label;k++)drops.push(first+k*207+(k===label-1?90:0));
       impact=drops.at(-1);
     }
     if(type==='lanceFX'){
       const time=throwAt?throwAt+64:Math.round(onset+label*cadence);
       // Change both the firing stance and the origin of successive volleys.
       const shot=throwAt?throws.length-1:label;
       const origin=throwAt?Math.max(0,turn-1):cinema?0:waves+(firstGate[id]||0)+(waves>=4?Math.max(0,turn-1):0);
       const lane=(shot+origin)%8;
       const duration=throwAt?115:cinema?180:fast?125:159;
       spears.push({i,wave:label,time,extra:!!throwAt,lane,launch:time-duration});
       delays.set(ev,quick?0:Math.max(0,time-duration));
       contact.set(i,time);
       impact=Math.max(impact,time);
       continue;
     }
     let time=contact.get(i)??(throwAt||onset);
     if(type==='chain'){
       if(kind==='prison'||kind==='shatter')time=onset-(kind==='prison'?400:185);
       if(kind==='awaken')time=onset-95;
       if(passive)time+=98*binds.filter(b=>b.i===i).length;
       if(id==='chain_封鎖線')time+=binds.length*102;
       if(id==='spread'&&binds.length)time+=97;
       // A projectile has to land before it can serve as an anchor.
       // A sign can enable DOMINION on the same throw. Close the links
       // before that spear strikes at +64, even in a dense series of signs.
       const hookMs=throws.at(-1)?.id==='road'?(followUp?48:94):kind==='lance'&&contact.has(i)?94:0;
       if(hookMs)time+=hookMs;
       else if(throwAt)time+=42;
       const load=tension(label);
       if(load.count>0){
         binds.push({i,time,event:ev,hookMs,...load});
         impact=Math.max(impact,time);
       }
     }
     if(type==='hit'&&i>=0){
       if(dropping){
         const n=fallen.get(i)||0;
         time=drops[n]??impact;
         fallen.set(i,n+1);
       }else if(!throwAt&&!contact.has(i)){
         time=onset+(targetHit.get(i)||0)*95;
       }
       targetHit.set(i,(targetHit.get(i)||0)+1);
       impact=Math.max(time,impact);
       const job=throws.at(-1);
       const object=!dropping&&job&&time===job.time?job.id:null;
       const hit={i,time,event:ev,drop:dropping,object};
       contacts.push(hit);
       if((object==='wire'||object==='train')&&!job.group)job.sweep.push(hit);
     }
     delays.set(ev,quick?0:time);
   }
   // The last enemy is struck at the original contact beat. Advance earlier
   // lanes, keeping DOMINION, deaths and the first falling tower in order.
   for(const job of throws){
     const n=job.sweep.length;
     const span=n<2?0:Math.min(throws.length>1?spacing*.52:128,(n-1)*89);
     for(const [k,hit] of job.sweep.entries()){
       hit.time=job.time-Math.round(span*(n-1-k)/Math.max(1,n-1));
       delays.set(hit.event,quick?0:hit.time);
     }
   }
   if(passive)binds.sort((a,b)=>a.time-b.time);
   const beats=[...new Set(contacts.map(x=>x.time))].sort((a,b)=>a-b);
   const strength=Math.max(0,...binds.map(b=>b.force));
   const tail=cinema?(kind==='collapse'?565:458):passive?212:binds.length?Math.round(193+strength*71):
     kind==='guard'||kind==='lift'?156:kind==='pulse'?176:heavy?254:move==='wire'||kind==='quake'?220:198;
   const plan={id,name:card.name,reiji:true,kind,cut,cinema,portrait,heavy,quick,passive,rare:cinema&&!quick,beats,
     move,strength,tier:Math.max(0,...binds.map(b=>b.tier)),onset,contacts,binds,spears,drops,throws,ms:quick?0:impact+tail,impact,
     summons:kind==='lift'?summons(card):[],guarding:!!card.tune?.block&&!cinema&&kind!=='object',
     readyLances:kind==='lift'?(card.tune?.forge||0):0,
     charge:kind==='lift'?(card.tune?.charge||0):0,barrier:barriers[id]};
   // Fold only very rapid contacts, never different targets or phases.
   // The last event of each group carries its number and its death time.
   const groups=new Map(),hidden=new Set(),numbers=new Map();
   for(const {i,time,event,drop} of contacts){
     const group=groups.get(i);
     if(event[3]>0&&group&&(quick||!drop&&time-group.start<112)){
       hidden.add(group.last);
       group.last=event;
       group.total+=event[3];
       numbers.set(event,'−'+group.total);
     }else groups.set(i,event[3]>0&&(quick||!drop)?{start:time,last:event,total:event[3]}:null);
   }
   const shown=events.filter(e=>!hidden.has(e));
   return {card:plan,throws,lances,delays,shown,numbers,hits:[],impact:quick?0:impact};
 }
 function sounds(p){
   const cues=[],{kind,onset,impact,cut,move}=p;
   const cue=(id,at,rate=1)=>cues.push({id,time:Math.max(0,Math.round(at)),rate});
   const landing={rock:'break',road:'metal',wire:'pole',auto:'drop',cargo:'crush',rain:'break',train:'crush'};
   const lock=p.tier>=2?'rj-seal':'rj-lock';
   if(p.quick){
     const contact=landing[move]||landing[p.throws.at(-1)?.id];
     cue(p.drops.length?'rj-crush':p.binds.length?lock:contact?'rj-'+contact:p.spears.length?'rj-tip':
       p.contacts.length?'rj-impact':kind==='guard'?'rj-ward':'rj-cue',0);
     return cues;
   }
   if(cut){cue('rj-haul',0,.81);cue('power',cut*.33,1.12)}
   else if(!p.passive)cue('rj-cue',0,kind==='guard'?1.21:kind==='pulse'?1.05:.96);
   if(kind==='awaken'||kind==='dominion'){
     cue('rj-lock',cut-75,1.03);cue('rj-raise',cut+94,1.15);
     cue('thunder',onset-114,.87);cue('rj-ward',onset+55,1.07);
   }else if(kind==='guard'||kind==='power'||kind==='lift'){
     if(kind==='power')cue('power',15,1.21);
     cue(kind==='guard'?'rj-ward':'rj-raise',kind==='guard'?onset-14:onset-184,kind==='lift'?1.15:.98);
     if(p.readyLances||p.charge||p.barrier==='link'||p.barrier==='pike')cue('rj-link',onset-31,p.charge?1.33:1.1);
   }else if(kind==='pulse'){
     const aimed=p.id==='chain_念動弾',fan=p.id==='chain_散弾念波';
     cue('rj-drive',onset-131,aimed?1.31:fan?.98:1.13);
     if(fan)cue('rj-link',onset-76,1.26);
     cue('rj-impact',onset-14,aimed?1.12:p.id==='chain_解放衝撃'?.89:1.02);
   }else if(kind==='quake'||kind==='shatter'||kind==='prison'){
     cue(kind==='quake'?'rj-raise':'rj-haul',onset-258,.88);
     cue('rj-break',onset-9,.86);
     if(kind!=='quake')cue('rj-crush',onset-20,.87);
   }
   if(p.binds.length){
     const first=p.binds[0].time;
     if(!p.throws.length)cue('rj-haul',first-181,1.16-p.strength*.31);
     // A single closure for simultaneous targets, an accelerating ratchet
     // for sequential links. Heavier bindings settle at a lower pitch.
     const locks=new Map();
     for(const b of p.binds){
       if(!locks.has(b.time)||locks.get(b.time).count<b.count)locks.set(b.time,b);
     }
     let prev=-Infinity;
     const end=p.binds.at(-1).time;
     for(const [at,{tier,force}] of locks){
       if(at-prev<92&&at!==end)continue;
       const rate=(at===end?1.12:1.21)-force*.37;
       cue(tier>=2?'rj-seal':'rj-lock',at-(tier>=2?25:13),rate);
       // The last high-tension pull occurs after the first clasp closes.
       if(at===end&&tier===3)cue('rj-ratchet',at+54,1.04-force*.13);
       prev=at;
     }
   }
   if(p.throws.length){
     if(move==='rock'){
       cue('rj-raise',0,1.41);cue('rj-swing',onset-261,1.36);cue('rj-kick',onset-155,1.04);
     }else if(move==='train'){
       cue('rj-rail',(p.throws[0].sweep[0]?.time??onset)-344);
     }else{
       cue('rj-raise',onset-(move==='wire'?352:407),move==='road'?1.3:.94);
       if(move==='road')cue('rj-spin',onset-261);
       else cue('rj-swing',onset-(move==='wire'?243:197),move==='auto'?.87:move==='wire'?.95:1.06);
     }
     let prev=-Infinity,lastKick=move==='rock'?onset:-Infinity;
     for(const {id,time,sweep} of p.throws){
       if(id==='rock'&&time-lastKick>=135){
         cue('rj-kick',time-155,1.09);
         lastKick=time;
       }
       if(time-prev<108&&time!==p.throws.at(-1).time)continue;
       if(id==='wire'&&sweep.length>1&&time-sweep[0].time>75)cue('rj-impact',sweep[0].time-12,.91);
       const delay=id==='wire'?32:id==='auto'||id==='cargo'?24:12;
       cue('rj-'+(landing[id]||'impact'),time-delay,id==='cargo'?.85:id==='road'?1.25:1);
       if(id==='auto'&&p.throws.length===1)cue('rj-axle',time+44,.96);
       prev=time;
     }
   }
   let last=-Infinity,heard=-Infinity;
   const end=p.spears.at(-1)?.time;
   for(const {time,wave,launch,lane} of p.spears){
     if(time===heard)continue;
     heard=time;
     // In a normal volley alternate full strikes with a short link
     // transient. Share the beat across targets and thin out 40-shot rain.
     if(time-last<158&&time!==end){
       if(kind==='lance')cue('rj-link',time-13,1+lane*.043);
       continue;
     }
     if(time-last>=100)cue('rj-cast',launch-13,1+lane*.043);
     if(!p.throws.length){
       if(time===end&&(p.cinema||wave>=2||p.id==='release'))cue('rj-finish',time-19,p.cinema?.89:1.03);
       else cue('rj-tip',time-12,time===end?.91:1+(wave%3)*.088);
     }
     last=time;
   }
   if(p.drops.length){
     cue('thunder',p.drops[0]-385,.86);
     p.drops.forEach((t,k)=>cue(t===impact?'rj-crush':k%2?'rj-break':'rj-drop',t-22,.95+k*.06));
     cue('thunder',impact+18,.73);
   }
   return cues.sort((a,b)=>a.time-b.time);
 }
 // All lighting and trails are in 1280-wide stage coordinates. No per-frame
 // random calls: pausing or skipping a frame doesn't move the scatter pattern.
 function glow(c,x,y,r,color,alpha=1,aspect=1){
   if(alpha<=0||r<1)return;
   c.save();c.translate(x,y);c.scale(1,aspect);
   const g=c.createRadialGradient(0,0,0,0,0,r);
   g.addColorStop(0,white);g.addColorStop(.15,color);g.addColorStop(1,color+'00');
   c.globalAlpha*=clamp(alpha);c.globalCompositeOperation='lighter';
   c.fillStyle=g;c.fillRect(-r,-r,2*r,2*r);c.restore();
 }
 function line(c,x,y,u,v,w,color){
   c.beginPath();c.moveTo(x,y);c.lineTo(u,v);
   c.strokeStyle=color;c.lineWidth=w;c.stroke();
 }
 function ring(c,x,y,r,thin,color,width=1.5,angle=0){
   if(r<.4)return;
   c.beginPath();c.ellipse(x,y,r,r*thin,angle,0,tau);
   c.strokeStyle=color;c.lineWidth=width;c.stroke();
 }
 function point(c,x,y,l,h,a,color){
   const u=Math.cos(a),v=Math.sin(a);
   c.fillStyle=color;c.beginPath();
   c.moveTo(x+l*u,y+l*v);c.lineTo(x-h*v,y+h*u);
   c.lineTo(x-l*u,y-l*v);c.lineTo(x+h*v,y-h*u);c.closePath();c.fill();
 }
 function flare(c,x,y,r,tint=hot,angle=0){
   if(r<1)return;
   glow(c,x,y,r*.68,tint,.8);glow(c,x,y,r*1.2,tint,.75,.084);
   point(c,x,y,r,r*.024,angle,white);
   point(c,x,y,r*.38,r*.03,angle+1.57,white);
 }
 function gate(c,x,y,r,t,aspect=1,angle=0,color=lilac){
   if(r<2)return;
   c.save();c.translate(x,y);c.rotate(angle);c.scale(1,aspect);
   glow(c,0,0,r*1.39,color,.32);c.rotate(t*.0017);
   c.beginPath();c.arc(0,0,r*.97,0,tau);c.fillStyle='#22054db5';c.fill();
   ring(c,0,0,r,1,color,2.5);ring(c,0,0,r*.92,1,white,1);
   ring(c,0,0,r*.63,1,color,1.4);
   c.setLineDash([r*.022,r*.04,r*.012,r*.033]);ring(c,0,0,r*.84,1,color,r*.06);
   c.setLineDash([]);c.rotate(-t*.004);
   for(let k=0;k<6;k++){
     c.rotate(tau/6);
     line(c,r*.74,0,-r*.37,r*.64,1.6,color);
     point(c,r*.96,0,r*.17,r*.035,0,white);
   }
   ring(c,0,0,r*.26,1,white,1.3);glow(c,0,0,r*.61,hot,.75);
   c.restore();
 }
 // Alternating forged links are cached at high density. Articulation follows
 // the tangent to the bent cable so the links turn as slack is taken up.
 let metal;
 function links(){
   if(metal)return metal;
   metal=document.createElement('canvas');metal.width=192;metal.height=64;
   const c=metal.getContext('2d');
   for(let i=0;i<2;i++){
     c.save();c.translate(48+i*96,32);
     if(i)c.scale(1,.42);
     const g=c.createLinearGradient(0,-23,0,23);
     ['#fffaff','#d994ff','#6326ad','#170e34','#8c46e0','#ffe6ff','#992ddf'].forEach((s,j)=>g.addColorStop(j/6,s));
     c.beginPath();c.moveTo(-19,-15);c.lineTo(19,-15);
     c.arc(19,0,15,-Math.PI/2,Math.PI/2);c.lineTo(-19,15);c.arc(-19,0,15,Math.PI/2,Math.PI*1.5);
     c.closePath();c.strokeStyle='#e09aff';c.lineWidth=18;c.stroke();
     c.strokeStyle='#21083c';c.lineWidth=15;c.stroke();c.strokeStyle=g;c.lineWidth=11;c.stroke();
     line(c,-17,-18,8,-18,3,white);c.restore();
   }
   return metal;
 }
 function chain(c,x,y,u,v,bend,size=1,progress=1){
   const dx=u-x,dy=v-y,d=Math.hypot(dx,dy);
   if(d<3||progress<=0)return;
   const n=Math.min(92,Math.max(1,Math.round((d+.9*Math.abs(bend))/(14*size))));
   const count=Math.ceil(n*clamp(progress)),angle=Math.atan2(dy,dx);
   c.save();c.translate(x,y);c.rotate(angle);
   c.beginPath();c.moveTo(0,0);
   for(let j=1;j<=count;j++){
     const f=Math.min(j/n,progress);
     c.lineTo(d*f,4*f*(1-f)*bend);
   }
   c.lineWidth=size*12;c.strokeStyle='#a335ff55';c.stroke();
   const sheet=links();
   for(let j=0;j<count;j++){
     const f=(j+.5)/n;
     c.save();c.translate(d*f,4*f*(1-f)*bend);
     c.rotate(Math.atan2(4*bend*(1-2*f),d));
     c.drawImage(sheet,(j%2)*96,0,96,64,-12*size,-8*size,24*size,16*size);
     c.restore();
   }
   c.restore();
 }
 // Sprite rectangles are in the original 1536×1024 atlas coordinates. Both
 // WebP sizes are sampled without stretching the blade or the salvage.
 const parts={
   tip:[28,16,1480,404],clasp:[59,424,566,586],link:[742,573,661,327],
   rock:[22,76,473,430,79],road:[643,22,250,504,81],wire:[1145,1,295,536,148],
   auto:[5,662,499,222,271],cargo:[516,609,497,313,245],train:[1035,606,499,313,342]
 };
 function part(c,img,id,x,y,width,scaleY=1){
   if(!img?.naturalWidth)return false;
   const [l,t,w,h]=parts[id],sx=img.naturalWidth/1536,sy=img.naturalHeight/1024;
   const height=width*h/w*scaleY;
   c.drawImage(img,l*sx,t*sy,w*sx,h*sy,x-width*.5,y-height*.5,width,height);
   return true;
 }
 function item(c,s,id,width){
   if(!part(c,s.art.salvage,id,0,0,width||parts[id][4]))s.paint(c,id);
 }
 function spearTip(c,s,x,y,a,k){
   c.save();c.translate(x,y);c.rotate(a);c.scale(k,k);
   glow(c,-83,0,90,'#b559ff',.78,.43);
   if(!part(c,s.art.arsenal,'tip',-77,0,156)){
     c.fillStyle='#360d64';c.strokeStyle='#ffeaff';c.lineWidth=2.4;
     c.beginPath();c.moveTo(0,0);c.lineTo(-130,-19);c.lineTo(-112,-6);
     c.lineTo(-148,0);c.lineTo(-112,6);c.lineTo(-130,19);c.closePath();c.fill();c.stroke();
     point(c,-64,0,65,9,0,lilac);ring(c,-146,0,7,1,white,2);
   }
   point(c,-97,0,13,3,0,white);
   c.restore();
 }
 // Alternating links follow the local tangent, with a dark spine and hot
 // edge to keep the chain readable against bright skies as well as streets.
 function strand(c,s,x,y,tx,ty,bend,size=1,progress=1,whip=0){
   const length=Math.hypot(tx-x,ty-y);
   if(progress<=0||length<3)return;
   if(!s.art.arsenal?.naturalWidth)return chain(c,x,y,tx,ty,bend,size,progress);
   const n=Math.min(72,Math.max(1,Math.round((length+1.28*Math.abs(bend)+Math.abs(whip))/(16*size))));
   const position=f=>4*f*(1-f)*(bend+whip*Math.sin(f*tau));
   c.save();c.translate(x,y);c.rotate(Math.atan2(ty-y,tx-x));
   c.beginPath();c.moveTo(0,0);
   const count=Math.ceil(n*progress);
   for(let j=1;j<=count;j++){
     const f=Math.min(progress,j/n);
     c.lineTo(f*length,position(f));
   }
   c.strokeStyle='#6f0ad9a8';c.lineWidth=14*size;c.stroke();
   c.strokeStyle='#ffeaffc4';c.lineWidth=2.5*size;c.stroke();
   for(let j=0;j<count;j++){
     const f=j/n,z=Math.min(progress,(j+1)/n);
     const dx=(z-f)*length,dy=position(z)-position(f);
     c.save();
     c.translate(f*length+dx*.5,position(f)+dy*.5);
     c.rotate(Math.atan2(dy,dx));
     part(c,s.art.arsenal,'link',0,0,Math.max(17*size,Math.hypot(dx,dy)+9*size),j%2?.48:1);
     c.restore();
   }
   c.restore();
 }
 // Swept strokes taper to a pin at the tail. The same curve drives the
 // tip and its stroke, even when a frame is skipped or the viewer seeks.
 function ribbon(c,path,width,color,opacity=1){
   if(opacity<=0||width<.3)return;
   const a=path(0),b=path(1);
   c.save();c.globalAlpha*=clamp(opacity);
   const g=c.createLinearGradient(a.x,a.y,b.x,b.y);
   g.addColorStop(0,color+'00');g.addColorStop(.46,color+'b6');g.addColorStop(1,white);
   const points=[];
   let last=a;
   for(let k=0;k<=16;k++){
     const f=k/16,v=path(f),next=k===16?v:path(f+.014);
     const angle=Math.atan2(next.y-last.y,next.x-last.x);
     const r=width*Math.pow(Math.sin(f*2.72),1.4);
     points.push([v.x,v.y,-r*Math.sin(angle),r*Math.cos(angle)]);
     last=v;
   }
   c.beginPath();
   for(const [x,y,dx,dy] of points)c.lineTo(x+dx,y+dy);
   for(let j=16;j>=0;j--){
     const [x,y,dx,dy]=points[j];c.lineTo(x-dx,y-dy);
   }
   c.closePath();c.fillStyle=g;c.fill();
   c.beginPath();
   for(const [x,y,dx,dy] of points)c.lineTo(x+dx*.53,y+dy*.53);
   c.strokeStyle='#fff7ff';c.lineWidth=Math.max(1.7,width*.20);c.stroke();
   c.restore();
 }
 function shards(c,x,y,age,angle,col,k=1,n=13){
   if(age<0||age>226)return;
   const q=age/226;
   c.save();c.translate(x,y);c.rotate(angle);c.scale(k,k);c.globalAlpha*=1-q*q;
   for(let j=0;j<n;j++){
     const a=Math.sin(j*8.52)*.92,d=out(q)*(54+120*((j*13)%23)/23);
     const r=(1-q)*(9+5*(j%4));
     point(c,d*Math.cos(a),d*Math.sin(a),r,1+j%3,a,j%3===1?white:col);
   }
   c.restore();
 }
 function cracks(c,x,y,r,t,sign=1){
   c.save();c.translate(x,y);c.scale(sign,1);
   for(let i=0;i<8;i++){
     const a=i*2.4+.32,ray=r*(.78+.26*Math.sin(i*3.4)),end=out(phase(t,0,104));
     c.save();c.scale(1,.28);c.rotate(a);
     c.beginPath();c.moveTo(0,0);
     for(let n=1;n<9;n++){
       const dist=Math.min(n/8,end);
       c.lineTo(ray*dist,Math.sin(i*65+n*4)*ray*.073);
       if(dist===end)break;
     }
     c.strokeStyle='#210530';c.lineWidth=11;c.stroke();
     c.strokeStyle=i%2?gold:lilac;c.lineWidth=3.6;c.stroke();c.restore();
   }
   c.restore();
 }
 function burst(c,x,y,age,k=1,color=hot,ground=false){
   if(age<0||age>=380)return;
   const p=age/380,e=out(p),travel=1-(1-p)**2;
   c.save();c.translate(x,y);c.scale(k,k);c.globalAlpha*=1-p*p;
   if(ground)cracks(c,0,0,202,age);
   if(p<.46)glow(c,0,0,170+60*e,color,1-p/.46);
   c.save();c.globalAlpha*=1-p;
   ring(c,0,0,15+152*e,ground?.22:.88,color,6-5*p,ground?0:-.5);
   ring(c,0,0,36+129*e,ground?.18:.88,white,2.8-2*p,ground?0:-.5);
   c.restore();
   for(let j=0;j<22;j++){
     const a=ground?Math.PI*(1.06+.88*((j*17)%23)/23):j*2.4;
     const d=travel*(80+117*((j*13)%19)/18),dx=d*Math.cos(a),dy=d*Math.sin(a)+p*p*(ground?110:48);
     if(ground&&j%3===0){
       point(c,dx,dy,20-12*p,11-7*p,a+p*8,'#251337');
       point(c,dx+2,dy-4,14-8*p,4-3*p,a+p*8,lilac);
     }else point(c,dx,dy,(12+(j%5)*6)*(1-p),1.7+(j%3),a,j%2?color:white);
   }
   flare(c,0,0,204*(1-phase(p,0,.48)),color,-.13);
   c.restore();
 }
 function rays(c,x,y,t,r,count=14){
   c.save();c.globalCompositeOperation='lighter';
   for(let i=0;i<count;i++){
     const a=i*2.4-t*.0016,d=r*(1-((t*.002+i*.231)%1));
     point(c,x+Math.cos(a)*d,y+Math.sin(a)*d,6+20*d/r,1.5,a,i%3?lilac:white);
   }
   c.restore();
 }
 function trail(c,x,y,u,v,width,color){
   const dx=u-x,dy=v-y,d=Math.hypot(dx,dy);
   if(d<1)return;
   c.save();c.translate(x,y);c.rotate(Math.atan2(dy,dx));c.globalCompositeOperation='lighter';
   const g=c.createLinearGradient(0,0,d,0);
   g.addColorStop(0,color+'00');g.addColorStop(.73,color+'bb');g.addColorStop(1,white);
   point(c,d*.56,0,d*.56,width,0,g);point(c,d*.72,0,d*.32,width*.25,0,white);
   for(let k=-2;k<=2;k++)line(c,d*.18,width*k*1.18,d,0,1.1,g);
   c.restore();
 }

 // [time, cel, root displacement in body heights]. The same boot contact
 // stays planted during the windup. Cels, not stretched limbs, carry the pose.
 const hands=[[.69,.32],[.28,.41],[.81,.36],[.96,.26],[.94,.35],[.78,.27]];
 const castHands=[[.57,.37],[.45,.08],[.92,.31],[.92,.57],[.78,.30],[.20,.46]];
 const highHands=[[.70,.91],[.78,.12],[.78,.26],[.62,.10],[.84,.59],[.61,.92]];
 // In the fourth spinning cel the anchor is the tip of the boot.
 const kickHands=[[.82,.30],[.69,.31],[.82,.20],[.971,.334],[.83,.34],[.56,.9]];
 const relayHands=[[.33,.20],[.92,.25],[.85,.32],[.69,.084],[.28,.25],[.83,.29]];
 const anchorHands=[[.875,.29],[.895,.565],[.924,.907],[.89,.178],[.872,.477],[.162,.268]];
 const joints=[hands,highHands,castHands,kickHands,relayHands,anchorHands];
 const altCel=[0,12,13,15,16,17,0,3,15,7,13,16,16,15,10,14,16,17];
 // A handful of mixed objects shares one recovery. Use the projectile's
 // launch time as the key pose so a kick always lines up with its rock,
 // even after recycling or before the falling buildings take over.
 function combination(p){
   const city=p.kind==='collapse',last=p.throws.at(-1),end=p.impact;
   const keys=[[0,0,0,0]];
   if(city)keys.push([p.cut-139,6,-.03,0],[p.cut+51,7,.024,-.03]);
   else if(p.kind==='salvo')keys.push([116,24,-.05,0],[247,7,.04,0]);
   else keys.push([15,p.move==='rock'?18:24,-.016,0]);
   const motions={
     wire:[[28,-.107,0],[29,.151,0]],road:[[13,-.095,0],[25,.125,0]],
     cargo:[[16,.053,0],[17,-.145,0]],auto:[[9,.07,-.147],[10,.151,-.065]]
   };
   for(const [j,job] of p.throws.entries()){
     const at=job.time-144,space=at-keys.at(-1)[0],spin=p.throws[j-1]?.id==='rock';
     if(spin)keys.push([at-space*.63,22,.081,0]);
     if(job.id==='rock'){
       if(!spin)keys.push([at-space*.66,19,-.024,0]);
       keys.push([at-space*.32,20,.027,0],[at,21,.101,0]);
     }else{
       const [prepare,release]=motions[job.id]||[[24,-.02,0],[25,.135,0]];
       if(!spin||space>136)keys.push([at-Math.min(117,space*(spin?.31:.53)),...prepare]);
       keys.push([at,...release]);
     }
   }
   const t=last.time,rest=[p.ms,0,0,0];
   if(last.id==='rock')keys.push([t-79,22,.097,0],[t-11,23,.12,0]);
   if(city){
     const down=p.drops[0];
     return [...keys,[t+56,7,.027,-.04],[down-159,9,.105,-.28],[down-88,10,.15,-.24],
       [down-12,11,.226,0],[end+67,11,.226,0],[end+113,6,.129,0],[p.ms-58,5,.032,0],rest];
   }
   if(last.id==='road'&&p.binds.some(b=>b.time>t))keys.push([t+35,16,.051,0],[end+12,p.tier===3?35:17,-.085-.122*p.strength,0]);
   else if(last.id!=='rock')keys.push([t-16,last.id==='auto'?11:15,.167,0]);
   return [...keys,[end+78,5,.04,0],[p.ms-43,0,0,0],rest];
 }
 function motionKeys(p){
   const {kind,onset:a,impact:end,move,ms}=p;
   const idle=[ms,0,0,0];
   if(kind==='awaken'||kind==='dominion'||kind==='power'){
     return [[0,0,0,0],[a*.21,6,.01,0],[a*.44,7,0,-.02],[a*.69,8,0,-.21],
       [a,8,0,-.31],[end+63,8,0,-.28],[end+(p.cinema?242:130),7,0,0],idle];
   }
   if(kind==='bind'||kind==='prison'||kind==='shatter'){
     const whip=kind==='prison'?a-400:kind==='shatter'?a-185:a;
     const yank=.08+p.strength*.17;
     const grasp=p.tier>=2?34:16,brace=p.tier===3?35:17;
     const pull=kind==='prison'||kind==='shatter'?a:end;
     const keys=[[0,0,0,0],[whip*.087,12,-.036,0],[whip*.24,13,-.089,0],
       [whip*.43,14,.09,-.015],[whip*.64,15,.16,0],[whip*.78,grasp,.12,0]];
     if(pull>whip+60){
       keys.push([whip,17,-yank*.71,0],[whip+47,16,.06,0]);
       if(pull>whip+178)keys.push([whip+113,29,-.059,0],[pull-53,16,.068,0]);
     }
     keys.push([pull-16,grasp,.066,0],[pull+14,brace,-yank,0]);
     if(p.tier===3)keys.push([pull+48,35,-yank*.79,0],[pull+79,35,-yank*1.08,0]);
     else keys.push([pull+65,brace,-yank,0]);
     return [...keys,[pull+116,12,-.048,0],[ms-39,0,0,0],idle];
   }
   if((kind==='lance'||kind==='beam'||kind==='rain')&&p.spears.length){
     // Eight distinct releases for a fully awakened volley. Only the
     // denser cinematic barrages group waves into readable poses.
     const keys=[[0,0,0,0],[Math.max(12,p.spears[0].launch-77),24,-.04,0]];
     const actions=[[25,.116,0],[26,.185,0],[27,.09,-.17],[14,.09,0],
       [29,.158,0],[31,.106,0],[32,.17,-.22],[33,.159,0]];
     let last=-Infinity;
     for(const {launch,lane} of p.spears){
       if(launch-last<(kind==='lance'?64:80))continue;
       keys.push([launch,...actions[lane]]);
       last=launch;
     }
     const {time:drive,lane}=p.spears.at(-1);
     // Keep the final silhouette through contact, including the airborne
     // flick and the slide. Chain into the pull on binding lances.
     const finish=[[4,.164,0],[23,.195,0],[10,.172,-.04],[15,.166,0],
       [3,.206,-.016],[31,.129,0],[11,.21,0],[33,.191,-.04]][lane];
     if(drive-last>113)keys.push([drive-59,...finish]);
     if(p.binds.length)keys.push([end-29,p.tier>=2?34:16,.081,0],[end+13,p.tier===3?35:17,-.088-.09*p.strength,0]);
     return [...keys,[end+78,5,.064,0],[ms-42,0,0,0],idle];
   }
   if(p.throws.length>1||p.throws.length&&(kind==='salvo'||kind==='collapse'))return combination(p);
   if(kind==='collapse'||kind==='quake'||move==='auto'||move==='rain'){
     const down=p.drops[0]||a;
     return [[0,0,0,0],[a*.08,6,-.03,0],[a*.219,7,.02,-.04],[a*.452,9,.079,-.21],
       [down-145,9,.105,-.28],[down-89,10,.15,-.24],[down-12,11,.226,0],
       [end+67,11,.226,0],[end+113,6,.129,0],[ms-58,5,.032,0],idle];
   }
   if(move==='rock'){
     // Offsets follow the planted boot across the back-facing cels.
     return [[0,0,0,0],[16,18,-.016,0],[80,19,-.02,0],[138,20,.027,0],
       [a-144,21,.101,0],[a-96,21,.11,0],[a-81,22,.094,0],[a-8,23,.129,0],
       [end+49,23,.125,0],[end+106,18,.04,0],[ms-31,0,0,0],idle];
   }
   if(move==='wire'||move==='cargo'){
     const sweep=move==='wire'?p.throws[0].sweep[0]?.time??a:a-79;
     return [[0,0,0,0],[19,24,-.014,0],[81,28,-.069,0],[sweep-110,28,-.123,0],
       [sweep-64,13,-.065,0],[sweep-19,29,.139,0],[a+21,15,.19,0],
       [end+72,17,-.062,0],[ms-70,12,-.04,0],idle];
   }
   if(move==='road'||move==='train'){
     const cast=[[0,0,0,0],[18,24,-.014,0],[a*.29,13,-.075,0],[a*.48,14,.063,0],[a*.72,25,.144,0]];
     if(move==='road'&&p.binds.length){
       const brace=p.tier===3?35:17;
       return [...cast,[a,15,.158,0],[end-20,p.tier>=2?34:16,.082,0],
         [end+13,brace,-.071-.13*p.strength,0],[end+69,brace,-.059,0],[end+119,12,-.044,0],[ms-39,0,0,0],idle];
     }
     return [...cast,[end+42,25,.115,0],[end+96,5,.039,0],[ms-38,0,0,0],idle];
   }
   if(kind==='guard'){
     return [[0,0,0,0],[14,12,-.046,0],[a*.5,30,.035,0],[a,30,.085,0],
       [end+46,30,.059,0],[end+74,5,.031,0],[ms-35,0,0,0],idle];
   }
   if(kind==='lift'){
     if(p.readyLances||p.charge)return [[0,0,0,0],[14,24,-.031,0],[a*.48,13,-.062,0],
       [a-54,p.charge?7:33,.083,0],[end+39,24,.012,0],[ms-42,0,0,0],idle];
     return [[0,0,0,0],[14,12,-.046,0],[a*.5,18,.015,0],
       [a-19,7,.051,0],[end+43,5,.031,0],[ms-35,0,0,0],idle];
   }
   const [start,coil,fire,recover]=pulses[p.id]||[1,2,3,4];
   const lunge=fire===25?.094:fire===33?.142:.192;
   return [[0,0,0,0],[14,start,-.046,0],[46,coil,-.077,0],[83,fire,lunge,-.017],
     [a-35,fire,lunge+.025,0],[end+21,recover,lunge+.016,0],[end+82,5,.084,0],[ms-37,0,0,0],idle];
 }
 function pose(s,t){
   const {keys,from}=s;
   let j=0;
   while(j<keys.length-2&&t>=keys[j+1][0])j++;
   const [m,frame,dx,dy]=keys[j],[n,,ex,ey]=keys[j+1];
   const f=smooth(phase(t,m,n));
   const size=from.size*1.09;
   const x=Math.max(size*.47+3,from.x+mix(dx,ex,f)*size);
   const y=Math.max(size*.963+9,from.y+from.size*.47+mix(dy,ey,f)*size);
   const sheetReady=cel=>s.art[sheets[Math.floor(cel/6)]]?.naturalWidth;
   const fallback=altCel[frame-18]??0;
   const cel=sheetReady(frame)?frame:sheetReady(fallback)?fallback:0;
   const [u,v]=joints[Math.floor(cel/6)][cel%6];
   return {cel,x,y,size,hx:x+(u-.5)*size,hy:y+(v-.956)*size};
 }
 function sprite(c,s,t,ghost=0){
   const {x,y,cel,size}=pose(s,t);
   const img=s.art[sheets[Math.floor(cel/6)]];
   if(!img?.naturalWidth)return;
   const w=img.naturalWidth/3,h=img.naturalHeight/2;
   c.save();
   if(ghost){c.globalAlpha*=ghost;c.globalCompositeOperation='lighter'}
   c.drawImage(img,cel%3*w+1,Math.floor(cel%6/3)*h+1,w-2,h-2,x-size*.5,y-.956*size,size,size);
   c.restore();
 }
 function rest(c,s){
   const {x,y,size}=pose(s,0);
   glow(c,x,y,size*.56,'#a635ff',.52,.11);
   sprite(c,s,0);
 }
 // Specific barriers form at the rim, leaving Reiji's open palm visible.
 function barrier(c,s,t,x,y,r){
   const kind=s.p.barrier;
   if(!kind||r<6)return;
   const q=out(phase(t,36,s.p.onset)),size=r*.32;
   if(kind==='link'){
     for(const sign of [-1,1]){
       const top=y-r*.79*sign,bottom=y+r*.79*sign;
       strand(c,s,x-r*.192,top,x+r*.27,bottom,-r*.088*sign,1.39,q);
       if(q>.8)flare(c,x+r*.27,bottom,27*phase(q,.8,1),blue,.33);
     }
     return;
   }
   for(let j=-1;j<=1;j++){
     const v=out(phase(t,32+(j+1)*17,s.p.onset));
     const dx=x+r*(.11-.13*j*j),dy=y+j*r*.56;
     if(kind==='pike'){
       const angle=Math.atan2(j*.26,1);
       const reach=r*.64*v;
       spearTip(c,s,dx+reach,dy+reach*Math.sin(angle),angle,r/217*v);
     }else{
       c.save();c.translate(dx+.27*r,dy+(1-v)*r*1.26);c.rotate(j*.36+.51*(1-v));
       item(c,s,'rock',size*(1.37-.35*Math.abs(j)));c.restore();
     }
   }
 }
 function performer(c,s,t){
   const {from,p}=s,{x,y,cel,size,hx,hy}=pose(s,t);
   const hover=from.y+from.size*.47-y;
   glow(c,x,from.y+from.size*.47,size*.56,'#a635ff',.52,.11);
   if(hover>12){
     gate(c,x,from.y+from.size*.47,size*.55,t,.22);
     rays(c,x,y-size*.32,t,size*.68);
   }
   const awake=p.kind==='awaken'||p.kind==='dominion'||p.kind==='power';
   if(awake){
     const growth=out(phase(t,p.cut*.54,p.onset));
     gate(c,x,y-.55*size,size*growth*.69,t,.95);
     for(const k of [-1,1]){
       const r=size*(.73+.07*Math.sin(t*.01+k));
       chain(c,x+k*size*.16,y-size*.36,x+k*r,y-size*.99,50*k,.96,growth);
     }
   }
   if(p.kind==='guard'||p.guarding){
     const a=p.onset,r=size*.56*out(phase(t,9,a));
     c.save();c.globalAlpha*=1-phase(t,a+37,p.ms-31);
     gate(c,x+size*.47,y-size*.48,r,t,.34,1.46,blue);
     barrier(c,s,t,x+size*.47,y-size*.48,r);
     if(t>a-44){
       const z=out(phase(t,a-44,a+96));
       ring(c,x+size*(.47+.21*z),y-size*.48,r*(1+.26*z),.35,blue,5*(1-z)+.5,1.46);
       flare(c,x+size*.49,y-size*.48,108*(1-z),blue,1.47);
     }
     c.restore();
   }
   // One short glint on input, before the weapon is even visible.
   if(t<102&&!p.cinema){
     const r=size*.36*(1-phase(t,18,102));
     flare(c,from.x,from.y-.07*size,r,lilac,-.25);
     rays(c,from.x,from.y,t,size*.55,9);
   }
   const dash=cel===2||cel===3&&t<p.onset||cel===10||cel===14||cel===17&&t<p.impact+78||
     cel===21||cel===22||cel===26||cel===27||cel===29||cel>=31&&cel<=33||cel===35&&t<p.impact+91;
   if(p.kind==='pulse'){
     const stride=windowAt(t,36,p.onset+42,48);
     if(stride>0){
       c.save();c.globalAlpha*=stride*.7;
       for(const sign of [-1,1]){
         const x0=from.x-size*.54,y0=from.y+size*(sign*.16-.012);
         trail(c,x0,y0+34,x+size*.17,y-size*(.51+sign*.13),6,lilac);
       }
       c.restore();
     }
   }
   if(dash&&t>45){
     sprite(c,s,t-58,.115);sprite(c,s,t-29,.24);
   }
   sprite(c,s,t);
   if(cel>=13&&cel<=17||cel>=24){
     flare(c,hx,hy,30+6*Math.sin(t*.041),cel===30?blue:hot,.19);
     if(cel===13||cel===17||cel===24)rays(c,hx,hy,t,78,8);
   }
   if(cel===1||cel===2||cel===3||cel===7||cel===8||cel===9||cel===18){
     const r=(cel===3?41:25)+6*Math.sin(t*.03);
     glow(c,hx,hy,r*1.6,hot,.9);
     flare(c,hx,hy,r,lilac);
     if(cel===1||cel===7)rays(c,hx,hy,t,size*.37);
     if(cel===8||cel===9)flare(c,x-(hx-x),hy+1,r*1.4,hot);
   }
 }
 // Forging a card reveals the actual spearheads. Charging a volley leaves
 // only empty gates. Neither uses a hit flash or a false damage readout.
 function armLances(c,s,t){
   const {p,from}=s,n=p.readyLances||p.charge;
   const size=from.size,span=Math.min(101,size*.31);
   const top=Math.max(64,from.y-size*.55);
   const fade=1-phase(t,p.onset+23,p.ms-31);
   for(let j=0;j<n;j++){
     const phaseIn=out(phase(t,26+j*23,p.onset-19+j*8));
     if(!phaseIn||!fade)continue;
     const z=j-(n-1)*.5;
     const x=from.x+span*(1.13+z*.49),y=top+span*(.46+.69*z)+span*.57*(1-phaseIn);
     const a=-.27+.28*z;
     c.save();c.globalAlpha*=fade;
     gate(c,x,y,span*.42*phaseIn,t+185*j,.52,Math.PI/2+a,p.charge?blue:lilac);
     if(p.readyLances){
       const protrude=span*(1.29*phaseIn+.36*(1-fade));
       spearTip(c,s,x+protrude*Math.cos(a),y+protrude*Math.sin(a),a,span*.0077*phaseIn);
     }
     flare(c,x,y,span*.57*windowAt(t,88+j*26,p.onset+65+j*13,63),p.charge?blue:gold,a);
     c.restore();
   }
 }
 function normal(c,s,t){
   const {p,units,from}=s;
   const a=p.onset;
   if(p.kind==='pulse'){
     const {hx,hy}=pose(s,87);
     const aim=p.id==='chain_念動弾',fan=p.id==='chain_散弾念波';
     const hue=aim?blue:p.id==='chain_解放衝撃'?gold:hot;
     if(p.id==='chain_車列遮断'){
       const catchCar=out(phase(t,a-37,a+73));
       c.save();c.globalAlpha*=windowAt(t,a-37,p.ms-27,59);
       c.translate(from.x+from.size*.80,from.y-from.size*(.08+.43*catchCar));c.rotate(-.3*catchCar);
       item(c,s,'auto',Math.min(155,from.size*.52));c.restore();
     }
     for(const u of units){
       if(!u.hits.length)continue;
       const q=phase(t,81,a),tail=phase(t,a-43,a+65);
       if(q<=0||tail>=1)continue;
       const f=q*(.49+.51*q),x=mix(hx,u.x,f),y=mix(hy,u.y,f);
       const angle=Math.atan2(u.y-hy,u.x-hx);
       c.save();c.globalAlpha*=1-tail*.73;
       if(fan){
         // The outer shots spread above and below the hand before converging.
         const width=Math.min(93,u.size*.30);
         for(let j=-1;j<=1;j++){
           const bend=j*width,offset=z=>4*z*(1-z)*bend;
           ribbon(c,v=>{
             const z=mix(tail,f,v);
             return {x:mix(hx,u.x,z),y:mix(hy,u.y,z)+offset(z)};
           },j?6:13,j?lilac:hot,.86);
           const a=Math.atan2(u.y-hy+4*bend*(1-2*f),u.x-hx);
           glow(c,x,y+offset(f),29,j?lilac:hot);
           point(c,x,y+offset(f),33,5,a,white);
         }
       }else{
         trail(c,mix(hx,u.x,tail),mix(hy,u.y,tail),x,y,aim?10:17,hue);
         for(let k=0;k<3;k++){
           const z=clamp(f-k*.115);
           ring(c,mix(hx,u.x,z),mix(hy,u.y,z),(23+f*34-k*6)*(aim?.51:1),.29,k?lilac:white,3-k*.7,angle+1.57);
         }
         glow(c,x,y,aim?36:52,hue);point(c,x,y,aim?76:47,aim?6:9,angle,white);
       }
       c.restore();
     }
   }
   if(p.kind==='quake'||p.kind==='shatter'){
     for(const u of units){
       const q=phase(t,a-186,a),v=phase(t,a,a+205);
       if(!q||v>=1)continue;
       c.save();c.globalAlpha*=q*(1-v);
       const ground=u.y+u.size*.42;
       cracks(c,u.x,ground,155,t-a+166);
       for(let n=-3;n<=3;n++){
         const x=u.x+n*33,y=ground-(q*q+v)*(65+(n*n*27)%67);
         c.save();c.translate(x,y);c.rotate(n+t*.005);c.scale(.53,.53);
         item(c,s,'rock');c.restore();
       }
       c.restore();
     }
   }
   if(p.kind==='lift'){
     if(p.readyLances||p.charge)return armLances(c,s,t);
     const v=windowAt(t,12,p.ms-23,82),q=out(phase(t,16,a));
     const ids=p.summons;
     c.save();c.globalAlpha*=v;
     const x=from.x+from.size*.51,y=from.y-from.size*(.11+.45*q);
     gate(c,x,y+46,65*q,t,.31);
     if(ids.length){
       for(const [n,id] of ids.entries()){
         c.save();c.translate(x+n*59,y+(n?27:0));c.rotate(-.1-.23*q+n*.49);
         c.scale(.51,.51);item(c,s,id);c.restore();
       }
     }else{
       rays(c,x,y,t,92);
       flare(c,x,y,94*windowAt(t,44,p.ms-50,99),hot,-.24);
     }
     c.restore();
   }
 }
 function lockMotion(s,t,u,bind){
   const {p}=s,{time:at,tier,force}=bind;
   const prison=p.kind==='prison'||p.kind==='shatter',age=t-at;
   const release=prison?p.onset:at+64+force*29;
   const unwind=phase(t,release,release+(prison?151:117));
   if(age<-(bind.hookMs||184)||unwind>=1)return;
   const n=Math.max(prison?4:2,2+tier);
   const radius=Math.min(163,Math.max(78,u.size*.48));
   const close=out(phase(age,-23,23)),tuck=phase(age,-123,-22);
   const grip=close*(1-.065*Math.sin(phase(age,23,89)*Math.PI));
   const cinch=tier<3?0:Math.sin(phase(age,42,102)*Math.PI);
   // Follow the enemy's current centre, including the pivot at its feet.
   // A lock stays on the same point as the body is pulled toward Reiji.
   const [,dx,dy,deg,sx,sy]=motionAt(u,t)||[0,0,0,0,1,1];
   const pivot=deg*Math.PI/180;
   const x=u.x+u.size*(dx+.46*sy*Math.sin(pivot));
   const y=u.y+u.size*(dy+.46*(1-sy*Math.cos(pivot)))+radius*.015;
   const w=radius*(1.27-.13*tuck-(.17+.19*force)*grip+.26*unwind)*(1+(sx-1)*.62-.072*cinch);
   const size=(1.14+.58*force)*(1+Math.sin(close*Math.PI)*.18);
   const hue=tier>=2?gold:tier?hot:lilac;
   // The following wrap on this enemy takes over as its cable arrives.
   const next=p.binds.find(b=>b.i===u.i&&b.time>at);
   const alpha=(1-unwind)*(next?1-phase(t,next.time-67,next.time-7):1);
   if(alpha>0)return {u,bind,x,y,age,prison,n,radius,tuck,grip,w,unwind,size,hue,alpha};
 }
 // Route the cable behind the actor's shoulder. The coils and clasp belong
 // in front of the target, even when multiple lines cross the same enemy.
 function tether(c,s,t,hold){
   const {u,bind,x,y,age,prison,radius,grip,alpha}=hold;
   const {tier,force}=bind;
   const hand=pose(s,t),primary=s.p.id==='spread'&&s.targets.get(s.p.binds[0].i);
   const relay=primary&&primary!==u;
   c.save();c.globalAlpha*=alpha;
   if(prison)gate(c,x,y,radius*1.12*out(phase(age,-179,-34)),t,.94);
   // First snag the target. Pulling the slack out of the cable and drawing
   // the turns inward are separate actions, so the latch reads as a blow.
   const lines=prison?4:force>.45?2:1;
   if(age<105){
     c.save();c.globalAlpha*=1-phase(age,40,105);
     for(let k=0;k<lines;k++){
       const sign=k%2?-1:1;
       const both=hand.cel===34||hand.cel===35;
       const ox=prison?x+sign*radius*1.72:relay?primary.x:hand.hx+(both&&k?hand.size*(hand.cel===34?-.212:.091):0);
       const oy=prison?y+(k<2?-1:1)*radius*1.67:relay?primary.y:hand.hy+(both&&k?hand.size*(hand.cel===34?.098:.043):0);
       const enter=bind.hookMs?1:out(phase(age,relay?-101:-182+k*13,-37));
       const slack=(1-enter)*91+Math.sin(enter*Math.PI)*50+21*(1-grip);
       strand(c,s,ox,oy,x,y+sign*11,sign*slack,.82+force*.43,enter,sign*(1-grip)*24);
       if(tier>=2&&age>=-15&&age<74){
         const z=out(phase(age,-15,74));
         const px=mix(x,ox,z),py=mix(y+sign*11,oy,z);
         flare(c,px,py,52*Math.sin(z*Math.PI),gold,Math.atan2(oy-y,ox-x));
       }
     }
     c.restore();
   }
   c.restore();
 }
 function fetters(c,s,t,hold){
   const {bind,x,y,age,prison,n,radius,tuck,grip,w,unwind,size,hue,alpha}=hold;
   const {tier,force}=bind;
   c.save();c.globalAlpha*=alpha;
   glow(c,x,y,w*1.36,'#7f25ec',.22*tuck,.79);
   for(let j=0;j<n;j++){
     const sign=j%2?-1:1;
     const start=bind.hookMs?bind.hookMs*(-.94+j*.085):-129+j*12;
     const wrap=out(phase(age,start,-10+j*3));
     if(wrap<=0)continue;
     const angle=[-.48,.46,-.08,.13,-.94][j]+sign*((1-wrap)*1.36-.067*grip+unwind*.21);
     const offset=[-.017,.015,-.35,.32,-.04][j]*w;
     c.save();c.translate(x,y+offset);c.rotate(angle);
     const h=w*(.33-.19*grip);
     // Only the two outer return bends are visible on the far side.
     c.save();c.globalAlpha*=.64;
     for(const side of [-1,1]){
       c.save();c.scale(side,1);
       strand(c,s,-w,0,-w*.65,-h*.83,-h*.07,size*.84,wrap);
       c.restore();
     }
     c.restore();
     strand(c,s,w,0,-w,0,-h*(j%2?.73:1),size,wrap);
     c.restore();
   }
   if(age>=-46){
     const lift=out(phase(age,-46,4)),strike=1-phase(age,10,107);
     const d=(.42+.27*force)*radius*lift*(1+.27*strike);
     if(tier>=1){
       c.save();c.translate(x,y);c.rotate(.785+(1-lift)*1.1);
       c.strokeStyle=hue;c.lineWidth=2.5;
       const r=d*(.46+.19*strike);
       c.strokeRect(-r,-r,r*2,r*2);c.restore();
     }
     if(age>=0){
       const z=out(phase(age,0,151));
       c.save();c.globalAlpha*=1-z;
       ring(c,x,y,radius*(.27+z*1.17),.85,hue,6-4*z);
       c.restore();
       for(const sign of [-1,1])shards(c,x,y,age,sign*.64+(sign<0?Math.PI:0),hue,.42+.45*force,7+tier*2);
     }
     glow(c,x,y,d*1.05,hot,.51);
     c.save();c.translate(x,y);c.rotate((1-lift)*1.06);
     if(!part(c,s.art.arsenal,'clasp',0,0,d))point(c,0,0,d*.47,d*.3,0,lilac);
     c.restore();
     flare(c,x,y,Math.max(0,d*(strike-.25))*.8,hue,.03);
     if(tier===3&&age>35)flare(c,x,y,78*windowAt(age,39,131,35),gold,-.18);
   }
   if(prison)burst(c,x,y,t-s.p.onset,1.08,hot);
   c.restore();
 }
 function lance(c,s,t,job,j){
   const u=s.targets.get(job.i);
   if(!u)return;
   const {time,wave,launch,lane}=job,{p,from}=s;
   const age=t-time,dense=p.spears.length>12;
   const overhead=p.kind==='rain'||p.kind==='beam';
   const prep=dense?58:87,hold=dense?57:117;
   if(t<launch-prep||age>=hold)return;
   const k=wave*2.4+job.i*.54;
   const final=time===p.spears.at(-1).time;
   const power=final&&!job.extra&&(overhead||wave>=2||p.id==='release');
   const scale=from.size;
   let x,y;
   if(overhead){
     x=u.x+(p.kind==='rain'?1:-1)*(125+166*Math.sin(k));
     y=Math.max(30,u.y-(power?490:352)-68*Math.cos(k));
     if(p.kind==='beam'&&wave%4===1){x=u.x+Math.cos(k)*341;y=u.y+Math.sin(k)*205}
   }else{
     const angles=[[.53,-.18],[.49,.33],[.36,-.68],[-.48,-.39],[.16,-.71],
       [.64,.095],[.73,-.53],[.26,.17]];
     const [ox,oy]=angles[lane];
     x=from.x+scale*ox;
     y=from.y+scale*oy;
     if(lane===3){x=u.x+Math.min(246,1180-u.x);y=u.y-scale*.60}
     if(lane===7){x=u.x-Math.min(scale*.68,(u.x-from.x)*.52);y=u.y+u.size*.41}
     if(job.extra&&lane!==3&&lane!==7){
       x=from.x+scale*(ox-.05);
       y=from.y+scale*(oy-.22+.091*Math.sin(j));
     }
     y=Math.max(62,y);
   }
   const tx=u.x+u.size*.086*Math.cos(k),ty=u.y+u.size*.116*Math.sin(k);
   const dx=tx-x,dy=ty-y,d=Math.hypot(dx,dy)||1;
   const normalX=-dy/d,normalY=dx/d;
   const bend=overhead?Math.sin(k)*19:[0,39,-33,-27,26,-29,43,35][lane]*Math.min(1,d/305);
   const path=f=>({x:x+dx*f+normalX*4*f*(1-f)*bend,y:y+dy*f+normalY*4*f*(1-f)*bend});
   const q=phase(t,launch,time),pull=phase(age,hold*.31,hold);
   const growth=out(phase(t,launch-prep,launch+11));
   const weight=(power?1.24:job.extra?.74:dense?.77:1)*Math.min(1.14,Math.max(.78,d/244));
   const hue=power?gold:lane===1||lane===3?blue:lilac;
   c.save();c.globalAlpha*=1-pull;
   if(!dense||wave%2===0||power)gate(c,x,y,(power?54:36)*growth,t+j*135,.45,Math.atan2(dy,dx)+Math.PI/2,hue);
   else glow(c,x,y,27,hue,growth);
   if(q>0){
     const f=q*(.68+.32*q)*(1-.48*pull*pull);
     const tip=path(f);
     const a=Math.atan2(dy+normalY*4*(1-2*f)*bend,dx+normalX*4*(1-2*f)*bend);
     const blade=weight*Math.min(1,d*f/(180*weight));
     const u0=tip.x-146*blade*Math.cos(a),v0=tip.y-146*blade*Math.sin(a);
     if(!dense&&bend)ribbon(c,z=>path(f*z),9*weight,hue,.7);
     else trail(c,x,y,tip.x,tip.y,8*weight,hue);
     if(p.id==='armor'||p.id==='release'){
       for(const sign of [-1,1]){
         ribbon(c,z=>{
           const w=path(f*z),a=sign*Math.sin(z*10.6-q*5)*22*Math.sin(z*Math.PI);
           return {x:w.x+a*normalX,y:w.y+a*normalY};
         },3.2,hue,.8);
       }
     }
     if(d*f>149*blade)strand(c,s,x,y,u0,v0,bend*.44*(1-q),weight*.92,1,6*(1-q)+pull*23);
     spearTip(c,s,tip.x,tip.y,a,blade);
     if(age>=0){
       flare(c,tx,ty,weight*(power?75:dense?23:44)*(1-pull),hue,a);
       shards(c,tx,ty,age,a,hue,weight*.81,dense?5:11);
     }
   }
   c.restore();
 }
 // Each object has its own point of contact. In a salvo the release is
 // shorter, but the original throw order and each object's path survive.
 function rubble(c,s,t,job,u){
   const age=t-job.time;
   const boot=pose(s,job.time-144);
   const startX=boot.hx+boot.size*.105,startY=boot.hy;
   const levitate=out(phase(age,s.p.throws.length===1?-331:-284,-199));
   const release=phase(age,-141,0),flight=release*(1.27-.27*release);
   const x0=startX-(1-levitate)*36;
   const y0=mix(s.from.y+s.from.size*.35,startY,levitate)-Math.sin(levitate*Math.PI)*19;
   const path=q=>({x:mix(x0,u.x,q),y:mix(y0,u.y,q)-q*(1-q)*68});
   const pos=path(flight);
   const size=Math.min(91,Math.max(67,s.from.size*.32));
   if(age< -151){
     const y=s.from.y+s.from.size*.443;
     c.save();c.globalAlpha*=1-phase(age,-233,-151);
     ring(c,startX-18,y,55+levitate*35,.18,lilac,2.5);
     cracks(c,startX-18,y,67,age+340);
     for(let k=0;k<9;k++){
       const dx=Math.sin(k*1.77)*46;
       const py=mix(y,y0,levitate*(.26+(k%4)*.16));
       point(c,pos.x+dx,py,5+k%3,3,k*2+levitate*5,k%2?lilac:'#9184aa');
     }
     c.restore();
   }
   if(age>=-224&&age< -32){
     // The ribbon rotates around the planted hip. Its leading edge crosses
     // the same boot point which releases the rock at -141 ms.
     const arc=phase(age,-224,-139),fade=1-phase(age,-129,-35);
     for(let k=0;k<3;k++){
       const r=boot.size*(.572-k*.042);
       ribbon(c,f=>{
         const a=(arc*f-1)*3.27;
         return {x:boot.hx+r*(Math.cos(a)-1),y:boot.hy+r*(-.36*Math.sin(a)+.095*(1-Math.cos(a)))+k*7};
       },k?2.6:11,k===2?blue:lilac,fade*(k?.77:.88));
     }
     shards(c,boot.hx,boot.hy,age+141,-.36,gold,.62,13);
     flare(c,boot.hx,boot.hy,94*windowAt(age,-167,-65,28),gold,-.38);
   }
   if(flight>0&&age<70){
     c.save();c.globalAlpha*=1-phase(age,0,70);
     const head=path(flight),tail=path(Math.max(0,flight-.72));
     trail(c,tail.x,tail.y+4,head.x,head.y,20,lilac);
     for(let k=0;k<3;k++){
       const g=path(Math.max(0,flight-.098*(3-k)));
       c.save();c.globalAlpha*=.085*(k+1);c.translate(g.x,g.y);c.rotate(release*4-.3*k);item(c,s,'rock',size*.88);c.restore();
     }
     c.restore();
   }
   c.save();c.globalAlpha*=1-phase(age,0,51);
   glow(c,pos.x,pos.y,size*.92,lilac,.47);
   c.translate(pos.x,pos.y);c.rotate(-.36+levitate*.87+release*4.7);
   item(c,s,'rock',size*(.69+.31*levitate));c.restore();
 }
 function signThrow(c,s,t,job,u){
   const age=t-job.time;
   const origin=pose(s,t);
   const startX=s.from.x+s.from.size*.49,startY=s.from.y-s.from.size*.41;
   const q=phase(age,-179,0),f=q*(.68+q*.32);
   const path=z=>({x:mix(startX,u.x,z),y:mix(startY,u.y,z)-69*z*(1-z)});
   const {x,y}=path(f),spin=phase(age,-287,-15);
   const a=-.52+(tau+.95)*spin;
   const lift=out(phase(age,-286,-157));
   const py=y+(1-lift)*s.from.size*.68;
   if(q>0)ribbon(c,z=>path(z*f),14,'#fa79a5',1-phase(age,0,77));
   if(q<1)strand(c,s,origin.hx,origin.hy,x,py,38*(1-q),.76);
   c.save();c.globalAlpha*=1-phase(age,48,143);c.translate(x,py);
   if(q<.92){
     for(let j=0;j<2;j++){
       ribbon(c,v=>{
         const theta=a+Math.PI*j-v*2.7;
         return {x:79*Math.sin(theta),y:-79*Math.cos(theta)};
       },6,j?lilac:'#ff7696',.82);
     }
   }
   c.rotate(a);item(c,s,'road',85);c.restore();
   if(age>=0)shards(c,u.x,u.y,age,.3,'#ff7590',.83);
 }
 function lanes(job,s,target){
   return job.sweep.map(hit=>({at:hit.time,u:s.targets.get(hit.i)})).filter(e=>e.u)
     .concat(job.sweep.length?[]:[{at:job.time,u:target}]);
 }
 function sweepPoint(row,t){
   for(let n=1;n<row.length;n++){
     const a=row[n-1],b=row[n];
     if(t<=b.at){
       const q=phase(t,a.at,b.at);
       return {x:mix(a.u.x,b.u.x,q),y:mix(a.u.y,b.u.y,q)+Math.sin(Math.PI*q)*17};
     }
   }
   return row.at(-1).u;
 }
 function pole(c,s,t,job,target){
   const row=lanes(job,s,target);
   if(!row.length)return;
   const {at,u}=row[0],age=t-job.time,from=s.from;
   const grip=pose(s,t),back=out(phase(t,at-261,at-157));
   const root={x:from.x+from.size*.51,y:from.y-.125*from.size};
   // The pole travels toward the camera across the near half of an
   // ellipse, then through each occupied lane (vertically on phones).
   function tip(ms){
     if(ms<at){
       const q=phase(ms,at-142,at),a=Math.PI*q;
       const left=Math.max(39,from.x-from.size*1.01);
       return {x:mix(left,u.x,(1-Math.cos(a))*.5),
         y:mix(from.y-89,u.y,q)+Math.sin(a)*from.size*.41};
     }
     const pt=sweepPoint(row,ms),f=out(phase(ms,job.time,job.time+116));
     return {x:pt.x+f*66,y:pt.y-f*96};
   }
   const turn=phase(t,at-146,at),reach=tip(t);
   const x=mix(from.x-from.size*.41,reach.x,back);
   const y=mix(from.y-from.size*.56,reach.y,back);
   const a=mix(from.x-from.size*.23,root.x,turn),b=mix(from.y-from.size*.19,root.y,turn);
   const length=Math.max(72,Math.hypot(x-a,y-b)),angle=Math.atan2(y-b,x-a);
   c.save();c.globalAlpha*=1-phase(age,38,139);
   if(turn>0){
     const start=Math.max(at-142,t-121);
     for(let k=0;k<3;k++){
       ribbon(c,f=>{
         const pt=tip(mix(start,t,f)),r=1-k*.09;
         return {x:mix(a,pt.x,r),y:mix(b,pt.y,r)+k*11};
       },k?3.2:19,k===1?lilac:blue,k?.83:.71);
     }
   }
   if(!s.p.cinema)strand(c,s,grip.hx,grip.hy,a,b,12*(1-turn),.81);
   c.translate(a,b);c.rotate(angle);
   const w=length+47;
   c.translate(length*.5,0);c.rotate(Math.PI*.5);
   const thick=Math.min(193,Math.max(103,w*.48));
   if(!part(c,s.art.salvage,'wire',0,0,thick,w/(thick*536/295))){
     c.scale(1,w/231);s.paint(c,'wire');
   }
   c.restore();
   if(turn>.05&&age<72){
     c.save();c.globalAlpha*=1-phase(age,0,72);
     glow(c,x,y,62,blue,.52);
     for(const sign of [-1,1]){
       c.beginPath();c.moveTo(x,y);
       for(let k=1;k<8;k++)c.lineTo(x+sign*(k*6+Math.sin(3*k+t*.07)*12),y-k*8+Math.cos(k*4+t*.06)*15);
       c.strokeStyle=blue;c.lineWidth=2;c.stroke();
     }
     c.restore();
   }
 }
 function carDrop(c,s,t,job,u,j){
   const age=t-job.time,side=j%2?-1:1;
   const lift=out(phase(age,-443,-282)),release=phase(age,-212,0);
   const fall=release*release*(.58+.42*release);
   const width=Math.min(317,Math.max(237,u.size*1.25));
   const floor=u.y+u.size*.407;
   const apex=Math.max(100,u.y-Math.min(356,Math.max(231,u.size*1.13)));
   const hover=age< -212?Math.sin(phase(age,-282,-212)*Math.PI)*-5:0;
   const size=width*(.71+lift*.23+fall*.11);
   // Hit nose first. Pivot about the front axle, slam the rear wheels
   // down, compress the suspension, then let the chassis settle once.
   const pitch=phase(age,9,63),rebound=phase(age,59,178);
   const angle=-.35*(1-lift)-.13+.36*release-.23*pitch*pitch-.066*Math.sin(rebound*Math.PI);
   const bounce=Math.sin(rebound*Math.PI)*width*.048;
   const axle=.19*Math.cos(angle)+.28*Math.abs(Math.sin(angle));
   const compression=Math.sin(Math.PI*phase(age,51,86))*.028*size;
   const x=u.x+side*((1-lift)*-83+(1-fall)*22)+out(phase(age,0,179))*16;
   const y=mix(apex+(1-lift)*66+hover,floor-size*axle,fall)-bounce+compression;
   c.save();c.globalAlpha*=1-phase(age,64,201);
   const shade=.23+.61*fall;
   glow(c,u.x,floor,width*.62,'#201230',shade,.129);
   ring(c,u.x,floor,width*(.49-.16*fall),.15,gold,1.6+fall*2.8);
   if(release<.36){
     c.save();c.globalAlpha*=1-phase(release,.01,.36);
     gate(c,x,apex+size*.205,size*.55*lift,t,.18,-.04);
     for(const sign of [-1,1]){
       const ax=x+sign*size*.31;
       const high=apex-164;
       if(high>0){
         gate(c,ax+sign*63,high,26,t,.39,-.09);
         flare(c,ax+sign*63,high,28,lilac);
       }
       strand(c,s,ax+sign*63,high,ax,y+11,sign*19,1.23);
       flare(c,ax,y,39,lilac);
     }
     c.restore();
   }
   if(release>.23){
     c.save();c.globalAlpha*=1-phase(age,0,116);
     for(let k=-3;k<=3;k++){
       const bx=x+size*k*.128;
       trail(c,bx-9,apex-104-Math.cos(k*13)*37,bx,y,Math.abs(k)===3?7:16,k%2?gold:lilac);
     }
     c.restore();
   }
   c.save();c.translate(x,y);c.rotate(angle);
   item(c,s,'auto',size);
   flare(c,size*.42,-size*.023,44+release*22,blue,.03);
   c.restore();
   if(age>=0){
     for(const sign of [1,-1]){
       const dt=age-(sign===1?0:58),ax=x+sign*size*.28;
       if(dt<0)continue;
       shards(c,ax,floor,dt,sign<0?3.51:-.38,gold,1);
       const d=phase(dt,0,160),travel=out(d);
       c.save();c.globalAlpha*=1-d;
       ring(c,ax,floor,size*(.05+.39*travel),.096,gold,4-3*d);
       for(let n=0;n<5;n++){
         const px=ax+sign*(21+travel*(60+17*n));
         const py=floor-4*d*(1-d)*(27+(n*29)%58);
         c.save();c.translate(px,py);c.rotate(sign*(n+d*5));
         item(c,s,'rock',11+(n*17)%15);c.restore();
       }
       c.restore();
     }
   }
   c.restore();
 }
 function freight(c,s,t,job,u,j){
   const age=t-job.time,from=s.from;
   const v=out(phase(age,-409,-233)),q=phase(age,-225,0),e=q*q;
   const size=Math.min(271,Math.max(206,u.size*1.14));
   const path=z=>({x:mix(from.x+.58*from.size,u.x,z)-59*Math.sin(z*Math.PI),
     y:mix(Math.max(103,from.y-.51*from.size),u.y+.035*size,z)-64*Math.sin(z*Math.PI)});
   const a=path(e),b=path(Math.max(0,e-.45));
   const r=phase(age,25,151);
   const x=a.x+Math.max(0,age)*.14,y=a.y+(1-v)*143+r*r*42;
   const angle=-.42-.24*v+.91*e-.35*r;
   const width=size*(.6+.23*v+.17*q);
   const base=pose(s,t);
   c.save();c.globalAlpha*=1-phase(age,57,179);
   if(q<.98){
     const left=x-Math.cos(angle)*width*.36,top=y-Math.sin(angle)*width*.36;
     strand(c,s,base.hx,base.hy,left,top,44*(1-q),1.25);
   }
   if(e>.06){
     trail(c,b.x-51,b.y-37,x,y,52,gold);
     for(const sign of [-1,1])ribbon(c,f=>{
       const pt=path(e*f);
       return {x:pt.x-19,y:pt.y+sign*width*.24};
     },8,lilac,.68);
   }
   c.translate(x,y);c.rotate(angle);item(c,s,'cargo',width);
   for(const sign of [-1,1])strand(c,s,-width*.48,sign*width*.23,width*.46,-sign*width*.26,9,1.02);
   part(c,s.art.arsenal,'clasp',0,0,41);
   c.restore();
   if(age>=0){
     shards(c,x+width*.28,y,age,-.52,gold,.9);
     cracks(c,u.x,u.y+u.size*.413,width*.77,age,j%2?-1:1);
   }
 }
 function trainRush(c,s,t,job,u){
   const row=lanes(job,s,u);
   if(!row.length)return;
   const first=row[0],last=row.at(-1),age=t-job.time;
   const dx=last.u.x-first.u.x,dy=last.u.y-first.u.y;
   const vertical=Math.abs(dy)>Math.abs(dx);
   const angle=vertical?Math.sign(dy)*.38:Math.atan2(dy,dx||1)*.75;
   const pos=sweepPoint(row,t);
   const run=Math.min(0,t-first.at)*3.95+Math.max(0,age)*4.8;
   const focus=phase(t,first.at-225,last.at+117);
   const width=320+focus*112,side=vertical?(phase(t,first.at,last.at)-.64)*106:0;
   c.save();c.globalAlpha*=1-phase(age,121,192);
   c.translate(pos.x+run*Math.cos(angle)+side,pos.y+run*Math.sin(angle));
   c.rotate(angle);
   const h=width*.234;
   for(const sign of [-1,1])trail(c,-952,sign*h*.53,59,sign*h,14,blue);
   // Only the leading car has a cab. Reuse the windowed side for the
   // trailing carriages as they recede into the vanishing point.
   const cars=[];
   let x=-width*.437,y=-width*.043,w=width;
   for(let i=0;i<4;i++){
     cars.push({x,y,w});
     const rear=x-w*.469;
     y+=w*.044;
     w*=.624;
     x=rear-w*.121;
   }
   for(let i=cars.length-1;i>=0;i--){
     const {x,y,w}=cars[i];
     c.save();c.translate(x,y);
     if(i){
       c.beginPath();c.rect(-w*.5,-w*.37,w*.641,w*.74);c.clip();
       c.globalAlpha*=1-i*.092;
     }
     item(c,s,'train',w);c.restore();
   }
   for(const side of [-1,1]){
     trail(c,-741,h*.65+side*8,1,h+side*13,4.2,side<0?blue:lilac);
     flare(c,width*(side<0?-.205:.017),width*.034,104,blue,-.05);
   }
   for(let n=0;n<8;n++){
     const z=(t*.009+n*.137)%1;
     point(c,-z*260,h-7-44*z*((n%4)*.27),36*(1-z),1.8,.18,n%2?white:gold);
   }
   c.restore();
 }
 function rockRain(c,s,t,job){
   const age=t-job.time;
   for(const u of s.units){
     for(let k=0;k<3;k++){
       const col=k-1;
       const f=phase(age,-343+46*k,-22+k*11);
       if(f<=0)continue;
       const x=u.x+col*62-111*(1-f*f),y=u.y-(1-f*f)*(327+k*31)+col*15;
       c.save();c.globalAlpha*=1-phase(age,0,64);
       trail(c,x-64,y-155,x,y,16,lilac);
       c.translate(x,y);c.rotate(k+f*4.2);item(c,s,'rock',k===1?88:57);
       c.restore();
     }
   }
 }
 const projectiles={rock:rubble,road:signThrow,wire:pole,auto:carDrop,cargo:freight,train:trainRush,rain:rockRain};
 function projectile(c,s,t,job,j){
   const {id,i,time}=job,age=t-time;
   const target=s.targets.get(i)??s.units[0];
   if(!target||age>214||age< -weights[id])return;
   c.save();
   // Large group throws have one contact; do not obscure the previous
   // impact with a new full-size prop during its preparation.
   const life=s.p.throws.length>1?Math.min(296,weights[id]):weights[id];
   c.globalAlpha*=windowAt(age,-life,214,46);
   if(c.globalAlpha>0)projectiles[id]?.(c,s,t,job,target,j);
   c.restore();
 }
 // Normal encounters use live DOM opponents. The gallery and cut-ins use
 // the same displacement keys, sampled on their own seekable canvas clock.
 function reactions(p,u){
   const rest=[0,0,0,0,1,1],finish=[1,0,0,0,1,1];
   const list=[];
   for(const {i,time,force,tier} of p.binds){
     // Only use the strength of this target's current application.
     // Binds applied at the same time can have different totals.
     if(i!==u.i)continue;
     const yank=.032+force*.088,squeeze=.048+force*.18;
     const frames=[rest,[.14,-yank,.022,-2-tier*.52,1-squeeze,1.013]];
     if(tier===3){
       frames.push([.27,-yank*.81,.016,-2,1-squeeze*.79,1.01],
         [.39,-yank*1.15,.025,-4,1-squeeze*1.12,1.02]);
     }else frames.push([.34,-yank*.94,.016,-2-tier*.52,1-squeeze*.96,1.013]);
     frames.push([.74,.013,0,.7,1.012,.992],finish);
     list.push({at:time,duration:163+46*force,frames});
   }
   if(p.throws.length){
     for(const {time,event,object} of u.hits){
       if(!event[3]||!object||object==='road')continue;
       const smash=object==='auto'||object==='cargo';
       if(smash){
         const car=object==='auto';
         // The car first loads the front tyre. Catch the weight again as
         // the rear axle lands, before the shared rebound off the ground.
         const compression=car?[
           [.10,.007,.033,-2,1.10,.76],[.22,.009,.028,-1,1.07,.805],
           [.316,.008,.037,1,1.12,.72],[.39,.008,.035,1,1.105,.735]
         ]:[[.10,.063,.033,5,1.10,.81],[.28,.067,.035,5,1.10,.81]];
         list.push({at:time,duration:224,frames:[rest,...compression,
           [.59,.028,-.026,-1,.982,1.036],[.84,0,0,0,1.008,.989],finish]});
       }else{
         const swing=object==='wire'||object==='train';
         const dx=swing?.159:.075,dy=swing?-.04:-.029;
         list.push({at:time,duration:188,frames:[rest,[.12,dx,dy,6,.968,1.018],
           [.29,dx*.98,dy,6,.968,1.018],[.72,-.018,0,-1,1,1],finish]});
       }
     }
   }
   return list.sort((a,b)=>a.at-b.at);
 }
 function motionAt(u,t){
   for(let i=u.reactions.length-1;i>=0;i--){
     const {at,duration,frames}=u.reactions[i];
     if(t<at||t>=at+duration)continue;
     const f=(t-at)/duration;
     const n=frames.findIndex(key=>key[0]>f);
     const a=frames[n-1],b=frames[n];
     const k=phase(f,a[0],b[0]);
     return a.map((v,j)=>mix(v,b[j],k));
   }
 }
 function opponent(c,s,u,t){
   const alpha=u.fade==null?1:1-phase(t,u.fade+55,u.fade+355);
   if(alpha<=0)return;
   let age=Infinity;
   for(const hit of u.hits)if(hit.time<=t)age=t-hit.time;
   const pose=motionAt(u,t);
   const recoil=!pose&&age<208?Math.sin(age*.029)*Math.exp(-age/107):0;
   c.save();c.globalAlpha*=alpha;
   glow(c,u.x,s.floor,u.size*.56,lilac,.54,.13);
   c.translate(u.x+recoil*28,u.y-16*recoil+(1-alpha)*32);
   c.rotate(.078*recoil);
   if(pose){
     const [,x,y,angle,sx,sy]=pose;
     c.translate(x*u.size,(y+.46)*u.size);c.rotate(angle*Math.PI/180);
     c.scale(sx,sy);c.translate(0,-.46*u.size);
   }
   if(u.cell?.img?.naturalWidth){
     yatoStyle.ink.opponent(c,u.cell,u.size);
     if(age<72){
       c.globalCompositeOperation='lighter';c.globalAlpha*=.42*(1-age/72);
       yatoStyle.ink.opponent(c,u.cell,u.size);
     }
   }else gate(c,0,0,u.size*.32,t,.94,0,hot);
   c.restore();
 }
 // The painted skyline and the combatants are separate layers. Keep the
 // horizon at the stage floor on both portrait and landscape screens.
 function scene(p,from,units,h,paint,art,dead=new Set()){
   const floor=h>1150?h*.66:h*.5+Math.min(h*.3,255);
   const targets=new Map();
   if(p.cinema){
     const center=p.kind==='awaken'||p.kind==='dominion',tall=h>1150;
     const body=(center?344:306)*(tall?1.39:1);
     from={x:center?640:tall?265:243,y:floor-body*.57-(center&&tall?184:0),size:body};
     units=units.map((u,n)=>{
       const d=Math.min(238,653/Math.max(1,units.length));
       const x=center?(n%2?1054:222)+(Math.floor(n/2)*148)*(n%2?-1:1):876+d*(n-(units.length-1)/2);
       const size=Math.min(center?250:315,Math.max(149,u.size*1.13),d*1.24)*(tall&&units.length<3?1.18:1);
       return {...u,x,y:floor-size*.44,size};
     });
   }
   for(const u of units){
     u.hits=p.contacts.filter(hit=>hit.i===u.i);
     u.beats=[...new Set(u.hits.map(hit=>hit.time))].sort((a,b)=>a-b);
     u.reactions=reactions(p,u);
     if(dead.has(u.i))u.fade=u.hits.at(-1)?.time??p.impact;
     targets.set(u.i,u);
   }
   const locks=p.binds.map(bind=>({bind,u:targets.get(bind.i)})).filter(x=>x.u);
   if(p.kind==='shatter')for(const u of units){
     if(u.hits.length&&!locks.some(x=>x.u===u))locks.push({u,bind:{time:p.onset-177,tier:1,force:.54}});
   }
   return {p,from,units,targets,locks,h,floor,art,paint,keys:motionKeys(p)};
 }
 function stage(c,s,t){
   const {h,art,floor,p}=s;
   c.fillStyle='#09051b';c.fillRect(-40,-40,1360,h+80);
   if(art.vertical?.naturalWidth){
     const bg=art.vertical;
     const w=Math.max(1330,(h+52)*bg.naturalWidth/bg.naturalHeight);
     const height=w*bg.naturalHeight/bg.naturalWidth;
     c.drawImage(bg,(1280-w)*.5,Math.min(-25,floor-height*.658),w,height);
   }else if(art.skyline?.naturalWidth){
     const w=1345+38*phase(t,0,p.ms),height=w*art.skyline.naturalHeight/art.skyline.naturalWidth;
     const y=floor-height*.8;
     c.drawImage(art.skyline,(1280-w)*.5,y,w,height);
     for(const [a,b] of [[y,y+120],[y+height,y+height-110]]){
       const grad=c.createLinearGradient(0,a,0,b);
       grad.addColorStop(0,'#09051b');grad.addColorStop(1,'#09051b00');
       c.fillStyle=grad;c.fillRect(-40,Math.min(a,b)-1,1360,Math.abs(a-b)+2);
     }
   }
   c.fillStyle='#10052048';c.fillRect(-40,-40,1360,h+80);
   const k=phase(t,p.cut,p.impact);
   const x=930,y=floor-425;
   if(h<1150)gate(c,x,y,94+12*k,t,1,-.41,p.kind==='collapse'?gold:lilac);
   else gate(c,882,Math.max(200,floor-h*.445),157+23*k,t,1,-.41,p.kind==='collapse'?gold:lilac);
   for(let j=0;j<46;j++){
     const f=(t*.00032+j*.3187)%1;
     const xx=(91+j*311)%1330+28*Math.sin(f*6+j);
     const yy=floor-Math.max(688,floor)*f;
     point(c,xx,yy,4+8*f,1.8,t*.001+j,j%5?lilac:gold);
   }
   for(const sign of [-1,1]){
     const xx=sign===1?1270:10;
     chain(c,xx-105*sign,floor-640,xx+58*sign,floor-136,sign*(97+17*Math.sin(t*.003)),1.88);
     if(h>1150){
       chain(c,xx+29*sign,-54,xx-90*sign,floor-534,-sign*160,2.6);
       chain(c,xx+55*sign,floor+364,640+sign*177,h+99,sign*128,3.1);
     }
   }
   for(const u of s.units)opponent(c,s,u,t);
 }
 function tower(c,img,x,y,height,k,a,opacity){
   if(!img?.naturalWidth)return;
   const w=img.naturalWidth/3,h=img.naturalHeight;
   c.save();c.translate(x,y);c.rotate(a);c.globalAlpha*=clamp(opacity);
   const left=-height*[.275,.244,.237][k];
   c.drawImage(img,w*k+1,0,w-2,h,left,-height*.965,height*w/h,height);
   c.restore();
 }
 function city(c,s,t){
   const {floor,art,p,units}=s;
   const x=units.length?units.reduce((sum,u)=>sum+u.x,0)/units.length:884;
   const focus=[-156,134,-74,100,0];
   for(let j=0;j<p.drops.length;j++){
     const final=j===p.drops.length-1,at=p.drops[j],age=t-at;
     if(age< -719||age>465)continue;
     const side=j%2?-1:1;
     const endX=final?x:x+focus[j]*Math.min(1,units.length*.57);
     const q=phase(age,-413,0);
     const fall=q*q;
     const tx=mix(endX+side*(final?51:173),endX,fall);
     const heightScale=s.h>1150?Math.min(2.15,s.h/990):1;
     const ty=mix(floor-(final?461:373)*heightScale-17*Math.sin(t*.012+j),floor-24,fall);
     const angle=(final?.09:.384)*side*(1-fall);
     const size=(final?634:370)*(.53+.47*q)*Math.sqrt(heightScale);
     const color=final?gold:hot;
     if(age<=112){
       c.save();c.globalAlpha*=windowAt(age,-719,112,105);
       if(q<.87)gate(c,tx,ty-size*.32,size*.32,t+j*230,.26,angle,color);
       if(q>.16)trail(c,tx+side*103,ty-size*1.22,tx,ty,size*.19,color);
       tower(c,art.towers,tx,ty+Math.max(0,age)*.72,size,final?1:j%2?2:0,angle,1);
       glow(c,tx,ty,58,color,.87);
       if(q>.64)glow(c,endX,floor-6,182,color,q,.14);
       c.restore();
     }
     if(age>=0){
       burst(c,endX,floor-19,age,final?1.64:1.04,gold,true);
       c.save();c.globalAlpha*=.66*(1-phase(age,25,372));
       for(let n=-3;n<=3;n++){
         const k=n*54,a=(n-3)*.55;
         const height=(1-Math.abs(n)*.18)*(final?426:217)*out(phase(age,0,98));
         trail(c,endX+k*.47,floor,endX+k*1.7,floor-height,26,Math.cos(a)>.45?gold:lilac);
       }
       c.restore();
     }
   }
 }
 function inscription(c,p,y,t,end){
   // Set the whole title in the clear strip below the key art. The hands
   // and their silhouettes remain visible even on a narrow phone.
   const q=windowAt(t,50,end,126);
   if(q<=0)return;
   c.save();c.translate(640,y+19*(1-q));c.globalAlpha*=q;
   const name=p.name.replace(/＋$/,'');
   const pitch=name.length>7?40:58;
   const width=name.length*pitch;
   const fade=c.createLinearGradient(-521,0,521,0);
   fade.addColorStop(0,'#10082c00');fade.addColorStop(.35,'#100722ed');
   fade.addColorStop(.65,'#100722ed');fade.addColorStop(1,'#10082c00');
   c.fillStyle=fade;c.fillRect(-521,-51,1042,104);
   c.font='900 '+(pitch-3)+'px "Yu Mincho","Hiragino Mincho ProN",serif';
   c.textAlign='center';c.textBaseline='middle';c.lineJoin='round';
   const g=c.createLinearGradient(0,-23,0,25);
   g.addColorStop(0,white);g.addColorStop(.55,'#feeaff');g.addColorStop(1,'#c175ff');
   for(const sign of [-1,1]){
     const dx=sign*(width*.5+30);
     line(c,dx,0,dx+sign*174*q,0,1.5,lilac);
     point(c,dx,0,17,5.4,0,white);point(c,dx,0,12,3,Math.PI/2,hot);
     ring(c,dx,0,9,1,lilac,1.5);
   }
   for(let j=0;j<name.length;j++){
     const x=(j+.5-name.length/2)*(pitch+8*(1-q));
     c.strokeStyle='#17082c';c.lineWidth=7;c.strokeText(name[j],x,0);
     c.fillStyle=g;c.fillText(name[j],x,0);
   }
   c.restore();
 }
 function cutIn(c,s,t){
   const {p,art,h}=s;
   const pic=art[p.portrait];
   if(!p.cut||t>p.cut+90||!pic?.naturalWidth)return;
   const center=h*.5;
   const k=phase(t,0,p.cut),end=phase(t,p.cut-113,p.cut+90);
   const reveal=out(phase(t,0,164));
   const vanish=smooth(end);
   const b=Math.min(720,h),w=1280*(1+.063*(1-k)),height=w*pic.naturalHeight/pic.naturalWidth;
   const y=center-height*.5;
   c.save();c.globalAlpha*=1-vanish;
   if(h>825&&art.vertical?.naturalWidth){
     stage(c,{...s,units:[]},t);
     c.fillStyle='#0d062666';c.fillRect(0,0,1280,h);
   }else{c.fillStyle='#0a0419';c.fillRect(0,0,1280,h)}
   const opening=b*(h>825?.41:.54)*reveal+63;
   c.save();c.beginPath();
   c.moveTo(0,center-opening+66);c.lineTo(1280,center-opening-66);
   c.lineTo(1280,center+opening-66);c.lineTo(0,center+opening+66);
   c.closePath();c.clip();
   c.drawImage(pic,(1280-w)/2,y,w,height);
   if(p.kind==='awaken'){
     const a=windowAt(k,0,1,.23);
     for(const side of [-1,1]){
       const x=640+side*.247*w,cy=y+height*(side===1?.792:.773);
       const r=26*a;
       gate(c,x,cy,r,side*t*1.33,.98,0,side===1?blue:gold);
       for(let j=-1;j<=1;j++){
         const q=phase(t,418+43*j,p.cut-55);
         if(q>0)chain(c,x,cy,x+side*404,cy+j*158,side*j*(30-18*q),1.06,out(q));
       }
       flare(c,x,cy,r*1.14,hot);
     }
   }
   const [u,v]=p.kind==='awaken'?[.5,.455]:p.kind==='collapse'?[.391,.515]:[.31,.5];
   if(p.kind!=='dominion'){
     const lx=640+(u-.5)*w,ly=y+v*height;
     const shine=windowAt(k,.18,.62,.2);
     c.save();c.globalAlpha*=shine*.72;
     point(c,lx,ly,w*.41,2,p.kind==='awaken'?0:.14,white);
     glow(c,lx,ly,267,hot,.32,.054);c.restore();
   }
   for(let j=0;j<25;j++){
     const z=(.187*j+t*.0012)%1;
     const x=(j*371)%1402+36*z,py=y+height*(1-z);
     point(c,x,py,2+5*j%11,1.8,j*.27, j%3?lilac:gold);
   }
   c.restore();
   for(const side of [-1,1]){
     const cy=center+side*opening;
     line(c,0,cy+66,1280,cy-66,4,'#f8dcff');
     if(reveal<1)chain(c,0,cy+66,1280,cy-66,-16*side,1.44);
   }
   inscription(c,p,center+(h>915?b*.69:b*.394),t,p.cut+14);
   c.restore();
   if(vanish>0)glow(c,640,center,917,hot,Math.sin(Math.PI*vanish)*.62,.65);
 }
 function awakening(c,s,t){
   const {from,p,units}=s;
   const v=phase(t,p.cut-60,p.onset),z=phase(t,p.onset,p.ms);
   const x=from.x,y=from.y-97;
   for(let j=0;j<3;j++){
     const a=j*tau/3+t*.0024;
     const r=235+55*out(v)+152*z;
     const u=x+Math.cos(a)*r,d=y+Math.sin(a)*r*.54;
     const color=[gold,hot,blue][j],sz=out(phase(v,j*.17,.52+j*.17))*(1-z);
     c.save();c.globalAlpha*=clamp(sz*1.9);
     chain(c,x,y,u,d,33,.92);
     gate(c,u,d,58*sz,t*(1+j*.25),.95,0,color);
     if(j===0&&sz>.5){
       c.save();c.translate(u,d);c.rotate(t*.005);c.scale(.57,.57);item(c,s,'rock');c.restore();
     }else if(j===1){
       for(const dir of [-1,1])chain(c,u-27,d+dir*21,u+27,d-dir*21,1,.86);
     }else if(j===2)spearTip(c,s,u+13,d-22,-1.11,.43);
     c.restore();
   }
   if(z>0){
     c.save();c.globalAlpha*=1-z;
     ring(c,x,y,74+814*out(z),.61,white,4);
     for(const u of units)glow(c,u.x,u.y,104,lilac,.52);
     c.restore();
   }
 }
 function render(c,s,t){
   const {p,units,targets,h}=s;
   const {kind,cut,cinema}=p;
   const opacity=cinema?windowAt(t,0,p.ms,110):1-phase(t,p.ms-38,p.ms);
   if(!opacity)return;
   c.save();c.lineJoin='round';c.lineCap='round';
   const early=cut>0&&t<cut-118&&s.art[p.portrait]?.naturalWidth;
   if(!early){
     c.save();
     if(cinema){
       const kick=[...p.drops,p.impact].reduce((a,at)=>Math.max(a,t<at?0:1-phase(t,at,at+220)),0);
       c.translate(kick*6*Math.sin(t*.16),kick*9*Math.cos(t*.09));
       stage(c,s,t);
     }else{
       const focus=windowAt(t,0,p.ms-42,66);
       const pull=p.heavy?.18:p.binds.length?.075+.10*p.strength:.064;
       c.fillStyle='rgba(12,2,31,'+(pull*focus)+')';c.fillRect(0,0,1280,h);
     }
     if(kind==='awaken'||kind==='dominion')awakening(c,s,t);
     const behind=job=>job.id==='wire'&&t<(job.sweep[0]?.time??job.time)-68;
     p.throws.forEach((job,j)=>{if(behind(job))projectile(c,s,t,job,j)});
     const held=[];
     for(const {u,bind} of s.locks){
       const hold=lockMotion(s,t,u,bind);
       if(hold){held.push(hold);tether(c,s,t,hold)}
     }
     if(cinema||s.ready)performer(c,s,t);
     normal(c,s,t);
     if(kind==='prison'||kind==='salvo')inscription(c,p,h*.5+Math.min(294,h*.4),t,p.ms-80);
     p.throws.forEach((job,j)=>{if(!behind(job))projectile(c,s,t,job,j)});
     p.spears.forEach((job,j)=>lance(c,s,t,job,j));
     if(p.drops.length)city(c,s,t);
     for(const hit of p.contacts){
       const u=targets.get(hit.i),age=t-hit.time;
       if(!u||age<0||age>=380||kind==='prison')continue;
       const last=hit.time===p.impact;
       if(p.spears.length>12&&age>135&&!last)continue;
       const heavy=hit.object==='auto'||hit.object==='cargo';
       const weight=hit.drop?(last?.58:.39):last?(cinema?1.08:heavy?.94:.76):heavy?.81:p.contacts.length>10?.29:.58;
       const ground=kind==='quake'||heavy;
       const k=kind==='bind'?.43:p.spears.length&&!last?weight*.7:ground?weight*.88:weight;
       burst(c,u.x,u.y+(ground?.36:hit.drop?.14:0)*u.size,age,k,ground||hit.drop?gold:last?hot:lilac,ground);
       if(kind==='pulse'||hit.object==='rock'||hit.object==='wire'){
         shards(c,u.x,u.y,age,-.11,hit.object==='wire'?blue:hit.object?gold:lilac,.89);
       }
     }
     for(const hold of held)fetters(c,s,t,hold);
     if(kind==='beam'&&t>=p.impact){
       const end=targets.get(p.spears.at(-1)?.i);
       if(end){
         c.save();c.globalAlpha*=1-phase(t,p.impact,p.impact+325);
         trail(c,end.x-73,0,end.x,end.y+55,85,hot);
         cracks(c,end.x,s.floor,233,t-p.impact);c.restore();
       }
     }
     c.restore();
   }
   cutIn(c,s,t);
   // Fade the group as one, keeping the actor opaque against the stage.
   if(opacity<1){
     c.globalCompositeOperation='destination-in';
     c.fillStyle='rgba(0,0,0,'+opacity+')';c.fillRect(-50,-50,1380,h+100);
   }
   c.restore();
 }
 const active=new Map();
 function play(events,selector,cardId,targetIndex,actor,paint,ally=false){
   const card=cards[cardId],quick=matchMedia('(prefers-reduced-motion: reduce)').matches;
   const flight=score(card,events,quick,actor.played||0);
   if(!flight||ally&&flight.card.cinema)return null;
   const p=flight.card;
   p.sounds=sounds(p);
   if(quick)return flight;
   const hero=main.querySelector(selector+' .sprite'),host=document.querySelector('#effects');
   const rect=main.getBoundingClientRect(),scale=rect.width/1280;
   if(!hero||!host||!scale)return null;
   const h=Math.round(rect.height/scale);
   function locate(el){
     const b=el.getBoundingClientRect();
     return {x:(b.left+b.width*.5-rect.left)/scale,y:(b.top+b.height*.54-rect.top)/scale,size:b.height/scale};
   }
   const units=[...main.querySelectorAll('.foe')].map(el=>{
     const u={i:Number(el.id.slice(4)),...locate(el.querySelector('.sprite')||el)};
     if(p.cinema)u.cell=yatoStyle.ink.enemyCell(u);
     return u;
   });
   const dead=new Set((actor.enemies||[]).filter(e=>!e.hp).map(e=>e.i));
   const art={},s=scene(p,locate(hero),units,h,paint,art,dead);
   // The map/hand may still be warming the other sheets. Only promote
   // cels and props for this action so the wind-up isn't stuck behind them.
   const needed=new Set(s.keys.map(([,cel])=>sheets[Math.floor(cel/6)]));
   if(p.cinema||p.throws.length||p.summons.length||p.kind==='quake'||p.kind==='shatter'||
     p.barrier==='debris'||p.id==='chain_車列遮断')needed.add('salvage');
   if(p.cinema||s.locks.length||p.spears.length||p.readyLances||p.barrier==='link'||p.barrier==='pike'||
      p.throws.some(job=>['road','auto','cargo','wire'].includes(job.id)))needed.add('arsenal');
   for(const file of [...Array.from(needed,pathFor),...artFor(p.kind,h>1150)]){
     const name=file.split('/').pop().split('.')[0].toLowerCase();
     const img=(battleArt.texture||battleArt.image)(file);
     art[name]=img;
     if(!img?.naturalWidth)battleArt.load(file,'high');
   }
   const canvas=document.createElement('canvas');
   canvas.dataset.card=p.id;canvas.dataset.reiji=p.kind;
   canvas.setAttribute('aria-hidden','true');
   const resolution=battleArt.sizeEffect(canvas,rect,h);
   canvas.style.cssText='position:fixed;pointer-events:none;z-index:'+(p.cinema?89:8)+';left:'+rect.left+'px;top:'+rect.top+'px;width:'+rect.width+'px;height:'+rect.height+'px';
   const c=canvas.getContext('2d');
   if(!c)return null;
   flight.reijiPosition=(i,kind,el,event)=>{
     const u=i<0?s.from:s.targets.get(i);
     if(!u||!['hit','shield','chain','strength'].includes(kind)||!p.cinema&&(i<0||!['chain','hit'].includes(kind)))return null;
     const lock=kind==='chain',both=p.binds.some(b=>b.i===i)&&u.hits?.length;
     const dx=both?(lock?-Math.max(34,u.size*scale*.20):Math.max(24,u.size*scale*.23)):0;
     const x=rect.left+u.x*scale+dx;
     const y=rect.top+(u.y-(lock?.397:.30)*u.size)*scale;
     if(lock){
       const b=p.binds.find(b=>b.event===event);
       el.classList.add('reijiLock');
       if(b){
         el.dataset.tier=b.tier;
         const next=p.binds.find(other=>other.i===i&&other.time>b.time);
         if(next)el.style.animationDuration=Math.min(485,next.time-b.time)+'ms';
       }
     }else if(kind==='hit')el.classList.add('reijiContact');
     const margin=lock?41:24;
     return {x:Math.min(rect.right-margin,Math.max(rect.left+margin,x)),y,beats:u.beats};
   };
   // A freshly generated hand may add a second row on phones. Capture
   // final sprite positions after the hand redraw, before the first cel.
   const reactionTargets=new WeakSet(),animations=[];
   flight.reijiRecoil=new Set(p.cinema?[]:s.units.filter(u=>u.reactions.length).map(u=>u.i));
   let anchored,plates;
   function anchor(el){
     if(p.cinema||anchored===el)return;
     anchored=el;
     if(el)Object.assign(s.from,locate(el));
     // Protect the existing name and health plates from the broad ground
     // impacts. Their position changes on compact and landscape layouts.
     plates=new Path2D();
     for(const plate of main.querySelectorAll('.field .plate')){
       const r=plate.getBoundingClientRect();
       const args=[(r.left-rect.left)/scale,(r.top-rect.top)/scale,r.width/scale,r.height/scale];
       if(plates.roundRect)plates.roundRect(...args,4/scale);
       else plates.rect(...args);
     }
     for(const u of s.units){
       const target=main.querySelector('#unit'+u.i+' .sprite');
       if(!target||reactionTargets.has(target))continue;
       reactionTargets.add(target);
       Object.assign(u,locate(target));
       if(!u.reactions.length)continue;
       for(const {at,duration,frames} of u.reactions){
         const keys=frames.map(([offset,x,y,angle,sx,sy])=>({offset,
           transform:'translate('+100*x+'%,'+100*y+'%) rotate('+angle+'deg) scale('+sx+','+sy+')',
           filter:offset===0||offset===1?'brightness(1)':'brightness('+(offset<.4?1.53:1.08)+') drop-shadow(0 0 5px #bc78ff)'}));
         const animation=target.animate(keys,{duration,delay:at});
         animation.playbackRate=speed;
         if(flight.fxStart!=null)animation.currentTime=Math.max(0,performance.now()-flight.fxStart)*speed;
         animations.push(animation);
       }
     }
   }
   const owner=game.coop?game.floor:game;
   const begin=performance.now(),speed=effectSpeed();
   active.get(selector)?.();
   let bound,done=false,frameId;
   function release(){
     if(bound)delete bound.dataset.reijiCast;
     bound=null;
   }
   function finish(){
     if(done)return;
     done=true;cancelAnimationFrame(frameId);release();canvas.remove();
     for(const a of animations)if(a.playState!=='finished')a.cancel();
     if(active.get(selector)===finish)active.delete(selector);
   }
   active.set(selector,finish);
   p.bindSprite=el=>{
     release();
     if(done||!el||p.cinema||game?.coop&&flight.fxStart==null)return;
     anchor(el);
     if(!art.strike?.naturalWidth)return;
     bound=el;bound.dataset.reijiCast=p.kind;
   };
   host.prepend(canvas);
   function frame(now){
     // Multiplayer staggers actions. Wait for the audio/label clock so
     // delayed allies neither replay the first pose nor recoil too early.
     if(game?.coop&&flight.fxStart==null){
       if(now-begin>550||!canvas.isConnected)return finish();
       frameId=requestAnimationFrame(frame);
       return;
     }
     const t=Math.max(0,now-(flight.fxStart??begin))*speed;
     if(t>=p.ms||!motion||!canvas.isConnected||!main.querySelector('.battle')||
       owner!==(game?.coop?game.floor:game))return finish();
     if(!p.cinema){
       if(t<p.ms-37&&!bound?.isConnected)p.bindSprite(main.querySelector(selector+' .sprite'));
       if(t>=p.ms-37)release();
       s.ready=!!bound;
     }
     c.setTransform(1,0,0,1,0,0);c.clearRect(0,0,canvas.width,canvas.height);
     c.setTransform(resolution,0,0,resolution,0,0);
     try{
       render(c,s,t);
       if(plates){
         c.save();c.globalCompositeOperation='destination-out';
         c.fillStyle='rgba(0,0,0,.96)';c.fill(plates);c.restore();
       }
     }catch(error){finish();throw error}
     frameId=requestAnimationFrame(frame);
   }
   frameId=requestAnimationFrame(frame);
   return flight;
 }
 return {files,artFor,rareAssets,supports,score,sounds,scene,rest,opponent,render,play};
})();
if(typeof module!=='undefined')module.exports=reijiStyle;

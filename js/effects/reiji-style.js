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
 const files=['strike','ascend','chaincast'].map(pathFor);
 const base=c=>c.origin||c.base||c.raw||c.id;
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
   return card.tune?.block?'guard':'lift';
 }
 // Per-target clocks let a spear retarget a surviving foe and a wire
 // cross the entire line, even with DOMINION inserting hits in between.
 function score(card,events,quick=false){
   if(!card||card.owner!=='chain'&&!materials.has(base(card)))return null;
   const id=base(card),kind=styleOf(card,events),portrait=portraits[kind];
   const cinema=!!portrait||kind==='salvo'||kind==='prison';
   const cut=({awaken:1000,collapse:870,beam:700,rain:535,dominion:720})[kind]||0;
   const objects=events.filter(e=>e[2]==='throw').flatMap(e=>e[1]);
   const heavy=objects.some(x=>['auto','train','cargo'].includes(x));
   const spacing=Math.min(128,640/Math.max(1,objects.length-1));
   const waves=Math.max(0,...events.filter(e=>e[2]==='lanceFX').map(e=>e[1]));
   const cadence=Math.min(kind==='beam'?100:116,(cinema?1120:590)/Math.max(1,waves));
   const onset=({awaken:1580,collapse:cut+465,dominion:1230,beam:cut+360,rain:cut+320,
     prison:1010,salvo:602,object:heavy?555:402,quake:466,shatter:488,bind:352,lance:343,
     guard:235,power:455,lift:308,pulse:328})[kind];
   const contacts=[],delays=new Map(),throws=[],lances=new Set(),spears=[],drops=[],binds=[];
   const contact=new Map(),fallen=new Map(),targetHit=new Map();
   let impact=onset,throwAt=0,dropping=false;
   for(const ev of events){
     const [i,label,type]=ev;
     if(type==='throw'){
       contact.clear();
       for(const object of [label].flat()){
         throwAt=Math.round(onset+throws.length*spacing);
         throws.push({id:object,i,time:throwAt,group:Array.isArray(label)});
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
       spears.push({i,wave:label,time,extra:!!throwAt});
       delays.set(ev,Math.max(0,time-195));
       contact.set(i,time);
       impact=Math.max(impact,time);
       continue;
     }
     let time=contact.get(i)??(throwAt||onset);
     if(type==='chain'){
       if(kind==='prison'||kind==='shatter')time=onset-(kind==='prison'?400:185);
       if(kind==='awaken')time=onset-95;
       binds.push({i,time});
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
       contacts.push({i,time,event:ev,drop:dropping});
     }
     delays.set(ev,quick?0:time);
   }
   const beats=[...new Set(contacts.map(x=>x.time))].sort((a,b)=>a-b);
   const tail=cinema?(kind==='collapse'?565:458):kind==='guard'?290:315;
   const plan={id,name:card.name,reiji:true,kind,cut,cinema,portrait,heavy,quick,rare:cinema&&!quick,beats,
     onset,contacts,binds,spears,drops,throws,ms:quick?0:impact+tail,impact};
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
   const cues=[],{kind,onset,impact,cut}=p;
   const cue=(id,at,rate=1)=>cues.push({id,time:Math.max(0,Math.round(at)),rate});
   if(p.quick){
     cue(p.drops.length?'crash':p.spears.length||p.binds.length?'chain':
       p.contacts.length?'punch':kind==='guard'?'block':'power',0);
     return cues;
   }
   if(cut){cue('chain',0,.83);cue('power',cut*.33,1.12)}
   if(kind==='awaken'||kind==='dominion'){
     cue('bindTick',cut-75,1.03);cue('chain',cut+130,1.21);
     cue('thunder',onset-114,.87);cue('block',onset+55,1.07);
   }else if(kind==='guard'||kind==='power'||kind==='lift'){
     cue(kind==='power'?'power':'bindTick',0,1.16);
     cue(kind==='guard'?'block':'chain',onset-40,.95);
   }else if(kind==='bind'||kind==='prison'||kind==='shatter'){
     cue('chain',kind==='prison'?140:0,.98);
     cue('bindTick',p.binds[0]?.time??onset-145,1.16);
     if(p.contacts.length)cue(kind==='bind'?'punch':'bloodBreak',onset-20,.91);
   }else if(kind==='pulse'||kind==='quake'){
     cue(kind==='pulse'?'pierce':'rock',onset-224,.84);
     cue(kind==='pulse'?'punch':'bloodBreak',onset-15,.95);
   }
   if(p.throws.length){
     cue('chain',onset-375,.97);
     let last=-Infinity;
     for(const {id,time} of p.throws)if(time-last>=120){
       cue(id==='rock'||id==='rain'?'rock':'crash',time,id==='cargo'?.78:1.06);
       last=time;
     }
   }
   let last=-Infinity;
   for(const {time,wave} of p.spears){
     if(time-last<155)continue;
     cue('chain',time-202,1+(wave%4)*.055);
     if(!p.throws.length)cue('pierce',time-16,.9+(wave%3)*.1);
     last=time;
   }
   if(p.spears.length&&p.cinema&&!p.drops.length)cue('crash',impact,.82);
   if(p.drops.length){
     cue('thunder',p.drops[0]-385,.86);
     p.drops.forEach((t,k)=>cue(t===impact?'bloodBreak':k%2?'rock':'crash',t-13,.86+k*.05));
     cue('thunder',impact+18,.73);
   }
   return cues;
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
 function spearTip(c,x,y,a,k){
   c.save();c.translate(x,y);c.rotate(a);c.scale(k,k);
   glow(c,-31,0,63,'#b559ff',.77,.47);
   c.fillStyle='#360d64';c.strokeStyle='#ffeaff';c.lineWidth=2.4;
   c.beginPath();c.moveTo(0,0);c.lineTo(-69,-17);c.lineTo(-57,-6);
   c.lineTo(-81,0);c.lineTo(-57,6);c.lineTo(-69,17);c.closePath();c.fill();c.stroke();
   point(c,-32,0,34,7,0,lilac);point(c,-25,-1.5,27,2,0,white);
   point(c,-53,0,13,4,0,hot);ring(c,-78,0,7,1,white,2);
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
 function motionKeys(p){
   const {kind,onset:a,impact:end}=p;
   if(kind==='awaken'||kind==='dominion'||kind==='power'){
     return [[0,0,0,0],[a*.25,6,.01,0],[a*.47,7,0,-.02],[a*.71,8,0,-.21],
       [a,8,0,-.31],[end+114,8,0,-.28],[end+242,7,0,0],[p.ms,0,0,0]];
   }
   if(kind==='bind'||kind==='prison'||kind==='shatter'){
     const whip=kind==='prison'?a-400:kind==='shatter'?a-185:a;
     return [[0,0,0,0],[whip*.14,12,-.05,0],[whip*.32,13,-.11,0],
       [whip*.48,14,.07,-.015],[whip*.68,15,.17,0],[whip*.87,16,.105,0],
       [a-19,16,.072,0],[a+37,17,-.095,0],[end+132,17,-.108,0],
       [end+209,12,-.045,0],[p.ms-43,0,0,0],[p.ms,0,0,0]];
   }
   if(kind==='beam'||kind==='rain'){
     return [[0,0,0,0],[p.cut-150,12,-.04,0],[p.cut-40,13,-.08,0],
       [a-182,14,.05,0],[a-28,15,.17,0],[a+51,16,.1,0],
       [Math.max(a+60,end-131),16,.01,0],[Math.max(a+91,end),17,-.1,0],
       [end+207,17,-.13,0],[end+310,12,-.07,0],[p.ms,0,0,0]];
   }
   if(kind==='collapse'||kind==='quake'||p.heavy){
     const down=p.drops[0]||a;
     return [[0,0,0,0],[a*.17,6,-.03,0],[a*.35,7,.02,-.04],[a*.61,9,.09,-.37],
       [down-156,9,.12,-.42],[down-98,10,.15,-.35],[down-13,11,.25,0],
       [end+85,11,.25,0],[end+174,6,.18,0],[p.ms-68,5,.01,0],[p.ms,0,0,0]];
   }
   if(kind==='guard'||kind==='lift'){
     return [[0,0,0,0],[a*.28,1,-.035,0],[a*.69,kind==='lift'?7:2,.015,0],
       [a,kind==='lift'?7:3,.058,0],[end+85,5,.035,0],[p.ms-46,0,0,0],[p.ms,0,0,0]];
   }
   const step=kind==='pulse'?.26:.105;
   return [[0,0,0,0],[42,1,-.015,0],[a-219,1,-.095,.008],[a-182,2,-.061,0],
     [a-128,3,step,-.014],[a-40,3,step+.024,0],[end+48,4,step+.015,0],
     [end+134,5,step*.46,0],[p.ms-65,0,0,0],[p.ms,0,0,0]];
 }
 function pose(s,t){
   const {keys,from}=s;
   let j=0;
   while(j<keys.length-2&&t>=keys[j+1][0])j++;
   const [m,cel,dx,dy]=keys[j],[n,,ex,ey]=keys[j+1];
   const f=smooth(phase(t,m,n));
   const size=from.size*1.09;
   const x=from.x+mix(dx,ex,f)*size;
   const y=Math.max(size*.981+9,from.y+from.size*.47+mix(dy,ey,f)*size);
   const [u,v]=(cel>=12?castHands:cel>=6?highHands:hands)[cel%6];
   return {cel,x,y,size,hx:x+(u-.5)*size,hy:y+(v-.956)*size};
 }
 function sprite(c,s,t,ghost=0){
   const {x,y,cel,size}=pose(s,t);
   const img=s.art[cel>=12?'chaincast':cel>=6?'ascend':'strike'];
   if(!img?.naturalWidth)return;
   const w=img.naturalWidth/3,h=img.naturalHeight/2;
   c.save();
   if(ghost){c.globalAlpha*=ghost;c.globalCompositeOperation='lighter'}
   c.drawImage(img,cel%3*w+1,Math.floor(cel%6/3)*h+1,w-2,h-2,x-size*.5,y-.956*size,size,size);
   c.restore();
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
   if(p.kind==='guard')gate(c,x+size*.51,y-size*.48,size*.61*windowAt(t,40,p.ms,116),t,.36,1.46,blue);
   if((cel===2||cel===3&&t<p.onset||cel===10||cel===14||cel===17&&t<p.impact+98)&&t>65){
     sprite(c,s,t-62,.16);sprite(c,s,t-32,.32);
   }
   sprite(c,s,t);
   if(cel===13||cel===14||cel===15||cel===16||cel===17){
     flare(c,hx,hy,34+8*Math.sin(t*.041),hot,.19);
     if(cel===13||cel===17)rays(c,hx,hy,t,91,9);
   }
   if(cel===1||cel===2||cel===3||cel===7||cel===8||cel===9){
     const r=(cel===3?41:25)+6*Math.sin(t*.03);
     glow(c,hx,hy,r*1.6,hot,.9);
     flare(c,hx,hy,r,lilac);
     if(cel===1||cel===7)rays(c,hx,hy,t,size*.37);
     if(cel===8||cel===9)flare(c,x-(hx-x),hy+1,r*1.4,hot);
   }
 }
 function normal(c,s,t){
   const {p,units,from}=s;
   const a=p.onset;
   const {hx,hy}=pose(s,a-114);
   if(p.kind==='pulse'){
     const q=phase(t,a-137,a),tail=phase(t,a-78,a+86);
     for(const u of units){
       if(!p.contacts.some(h=>h.i===u.i)||q<=0||tail>=1)continue;
       const f=q*q,x=mix(hx,u.x,f),y=mix(hy,u.y,f);
       const angle=Math.atan2(u.y-hy,u.x-hx);
       trail(c,mix(hx,u.x,tail),mix(hy,u.y,tail),x,y,18,hot);
       for(let k=0;k<3;k++){
         const z=clamp(f-k*.09);
         ring(c,mix(hx,u.x,z),mix(hy,u.y,z),24+f*35-k*6,.32,k?lilac:white,3-k*.7,angle+1.57);
       }
       glow(c,x,y,55,hot);point(c,x,y,55,11,angle,white);
     }
   }
   if(p.kind==='quake'||p.kind==='shatter'){
     for(const u of units){
       const q=phase(t,a-210,a),v=phase(t,a,a+265);
       c.save();c.globalAlpha*=q*(1-v);
       const ground=u.y+u.size*.42;
       cracks(c,u.x,ground,155,t-a+166);
       for(let n=-3;n<=3;n++){
         const x=u.x+n*33,y=ground-(q*q+v)*(65+(n*n*27)%67);
         c.save();c.translate(x,y);c.rotate(n+t*.005);c.scale(.53,.53);
         s.paint(c,'rock');c.restore();
       }
       c.restore();
     }
   }
   if(p.kind==='lift'){
     const v=windowAt(t,44,p.ms-30,118),items={car:'auto',box:'cargo',pole:'wire',sign:'road'};
     const item=items[p.id];
     c.save();c.globalAlpha*=v;
     const x=from.x+from.size*.46,y=from.y-from.size*(.23+.44*phase(t,44,p.ms));
     gate(c,x,y+44,68,t,.31);
     if(item){
       c.translate(x,y);c.rotate(-.1-.26*phase(t,0,p.ms));c.scale(.61,.61);
       s.paint(c,item);
     }else rays(c,x,y,t,85);
     c.restore();
   }
 }
 function fetters(c,s,t,u,at){
   const {p}=s;
   const hand=pose(s,t);
   const prison=p.kind==='prison'||p.kind==='shatter',tight=p.id==='double'||p.id==='tight';
   const n=prison?4:tight?3:2,unwind=phase(t,prison?p.onset:at+80,prison?p.onset+145:at+274);
   if(t<at-248||unwind===1)return;
   const r=u.size*(.52+unwind*.29),open=phase(t,at-238,at-64);
   c.save();c.globalAlpha*=1-unwind;
   if(prison)gate(c,u.x,u.y,r*1.14*open,t,.94);
   for(let j=0;j<n;j++){
     const sign=j%2?-1:1;
     const x=prison?u.x+sign*r*1.7:hand.hx;
     const y=prison?u.y+(j<2?-1:1)*r*1.67:hand.hy;
     const q=out(phase(t,at-179+j*23,at-21));
     if(open>0)chain(c,x,y,u.x,u.y,sign*(108-91*q-13*phase(t,at,at+39)),.95,q);
     const tighten=phase(t,at-97+j*12,at+30);
     if(!tighten)continue;
     const w=r*(1.33-.47*tighten-.19*phase(t,at,at+54));
     c.save();c.translate(u.x,u.y);c.rotate(sign*(.4+(j>1?.53:0)));
     chain(c,-w,0,w,0,-w*.29,1.17,tighten);
     chain(c,w,0,-w,0,w*.29,1.17,tighten);
     c.restore();
   }
   flare(c,u.x,u.y,93*windowAt(t,at-59,at+141,53),lilac);
   if(prison)burst(c,u.x,u.y,t-p.onset,1.08,hot);
   c.restore();
 }
 function lance(c,s,t,job,j){
   const u=s.targets.get(job.i);
   if(!u)return;
   const {time,wave}=job,{p,from}=s;
   const age=t-time;
   if(age< -305||age>126)return;
   const overhead=p.kind==='rain'||p.kind==='beam';
   const k=wave*2.4+(job.i||0)*.54;
   const power=overhead&&time===p.impact;
   const angleSpread=.25*Math.sin(k);
   let x=from.x+Math.cos(k-.62)*from.size*.53,y=from.y+Math.sin(k-.62)*from.size*.52;
   if(overhead){
     x=u.x+(p.kind==='rain'?1:-1)*(125+152*Math.sin(k));
     y=Math.max(41,u.y-(power?490:352)-68*Math.cos(k));
     if(p.kind==='beam'&&wave%4===1){x=u.x+Math.cos(k)*340;y=u.y+Math.sin(k)*205}
   }
   const tx=u.x-12+19*Math.cos(k),ty=u.y+angleSpread*u.size*.66;
   const dx=tx-x,dy=ty-y,d=Math.hypot(dx,dy),a=Math.atan2(dy,dx);
   const q=phase(age,-198,0),f=q*q,alpha=windowAt(age,-305,126,96);
   const weight=power?1.55:job.extra?.7:overhead?1.04:.88;
   c.save();c.globalAlpha*=alpha;
   gate(c,x,y,(power?82:49)*out(phase(age,-305,-166)),t+j*135,.59,a+Math.PI/2,power?gold:lilac);
   if(f>0){
     const hx=x+dx*f,hy=y+dy*f;
     const length=Math.max(0,d*f-71*weight);
     trail(c,x,y,hx,hy,weight*10,hot);
     if(length>2)chain(c,x,y,x+Math.cos(a)*length,y+Math.sin(a)*length,Math.sin(k)*14*(1-q),weight);
     spearTip(c,hx,hy,a,weight*Math.min(1,f*5));
     if(age>=0)flare(c,tx,ty,weight*93,hot,a);
   }
   c.restore();
 }
 function projectile(c,s,t,job,j){
   const {p,from,units}=s,{id,i,time}=job;
   const target=s.targets.get(i)??units[0];
   if(!target)return;
   const heavy=['cargo','auto','train'].includes(id),rain=id==='rain',train=id==='train';
   const life=heavy?421:324,age=t-time;
   if(age< -life||age>42)return;
   const q=phase(age,-life,0);
   const arc=p.cinema||heavy;
   const a=s.p.onset;
   const hand=pose(s,Math.max(0,a-132));
   for(let k=0;k<(rain?units.length*3:1);k++){
     const u=rain?units[k%units.length]:target,side=j%2?-1:1;
     const dx=rain?Math.sin(7*k)*61:0;
     const startX=rain?u.x+dx-117:arc?from.x+148+side*95:hand.hx;
     const startY=rain?u.y-420:arc?Math.max(200,from.y-176):hand.hy;
     const endX=(train?(units[0].x+units.at(-1).x)*.5:u.x)+dx;
     const endY=u.y+(rain?Math.cos(k)*33:0);
     const travel=Math.pow(phase(q,train?.14:.21,1),1.67);
     const lift=rain?0:Math.sin(Math.PI*q)*(arc?(p.cinema?113:68):96);
     const x=mix(startX,endX,travel),y=mix(startY,endY,travel)-lift;
     const r=rain?.56:train?.84:heavy?1.04:.93;
     c.save();c.globalAlpha*=windowAt(age,-life,42,42);
     const scale=r*mix(.5,1,out(q));
     if(q<.54&&arc)chain(c,from.x,from.y-105,x,y,side*56,.87);
     if(q>.38)trail(c,mix(x,startX,.39),mix(y,startY,.46)-45,x,y,29*r,heavy?gold:lilac);
     glow(c,x,y,heavy?128:63,lilac,.53);
     c.translate(x,y);
     const spin=rain?q*5:train?.16:heavy?mix(-.63,.39,travel):q*5.8+side*j;
     c.rotate(spin);c.scale(scale,scale);
     s.paint(c,id,train?units.length:1);
     if(heavy&&!train)chain(c,-74,0,76,0,18,1.1);
     c.restore();
   }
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
     if(dead.has(u.i))u.fade=u.hits.at(-1)?.time??p.impact;
     targets.set(u.i,u);
   }
   return {p,from,units,targets,h,floor,art,paint,keys:motionKeys(p)};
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
   for(const u of s.units){
     const alpha=u.fade==null?1:1-phase(t,u.fade+55,u.fade+355);
     if(alpha<=0)continue;
     let age=Infinity;
     for(const hit of u.hits)if(hit.time<=t)age=t-hit.time;
     const recoil=age<208?Math.sin(age*.029)*Math.exp(-age/107):0;
     c.save();c.globalAlpha*=alpha;
     glow(c,u.x,floor,u.size*.56,lilac,.54,.13);
     c.translate(u.x+recoil*28,u.y-16*recoil+(1-alpha)*32);
     c.rotate(.078*recoil);
     if(u.cell?.img?.naturalWidth){
       yatoStyle.ink.opponent(c,u.cell,u.size);
       if(age<72){
         c.globalCompositeOperation='lighter';c.globalAlpha*=.42*(1-age/72);
         yatoStyle.ink.opponent(c,u.cell,u.size);
       }
     }else{
       gate(c,0,0,u.size*.32,t,.94,0,hot);
     }
     c.restore();
   }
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
       c.save();c.translate(u,d);c.rotate(t*.005);c.scale(.57,.57);s.paint(c,'rock');c.restore();
     }else if(j===1){
       for(const dir of [-1,1])chain(c,u-27,d+dir*21,u+27,d-dir*21,1,.86);
     }else if(j===2)spearTip(c,u+13,d-22,-1.11,.61);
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
   const opacity=windowAt(t,0,p.ms,cinema?110:51);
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
       const focus=windowAt(t,0,p.ms-52,142);
       c.fillStyle='rgba(12,2,31,'+(.14*focus)+')';c.fillRect(0,0,1280,h);
     }
     if(kind==='awaken'||kind==='dominion')awakening(c,s,t);
     if(cinema||s.ready)performer(c,s,t);
     normal(c,s,t);
     if(kind==='prison'||kind==='salvo')inscription(c,p,h*.5+Math.min(294,h*.4),t,p.ms-80);
     for(const {i,time} of p.binds){
       const u=targets.get(i);
       if(u)fetters(c,s,t,u,time);
     }
     if(kind==='bind'||kind==='prison'||kind==='shatter'){
       for(const u of units)if(!p.binds.some(b=>b.i===u.i)&&u.hits.length)
         fetters(c,s,t,u,p.onset-(kind==='shatter'?177:0));
     }
     p.throws.forEach((job,j)=>projectile(c,s,t,job,j));
     p.spears.forEach((job,j)=>lance(c,s,t,job,j));
     if(p.drops.length)city(c,s,t);
     for(const hit of p.contacts){
       const u=targets.get(hit.i),age=t-hit.time;
       if(!u||age<0||age>=380||kind==='prison')continue;
       const last=hit.time===p.impact;
       const k=hit.drop?(last?.58:.39):last?(cinema?1.14:p.heavy?1.07:.82):p.contacts.length>10?.29:.58;
       burst(c,u.x,u.y+(hit.drop?.14*u.size:0),age,k,hit.drop?gold:last?hot:lilac,kind==='quake');
     }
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
 function play(events,selector,cardId,targetIndex,actor,paint){
   const card=cards[cardId],quick=matchMedia('(prefers-reduced-motion: reduce)').matches;
   const flight=score(card,events,quick);
   if(!flight)return null;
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
   const art={};
   for(const file of [...files,...artFor(p.kind,h>1150)]){
     const name=file.split('/').pop().split('.')[0].toLowerCase();
     art[name]=(battleArt.texture||battleArt.image)(file);
   }
   const s=scene(p,locate(hero),units,h,paint,art,dead);
   const canvas=document.createElement('canvas');
   canvas.dataset.card=p.id;canvas.dataset.reiji=p.kind;
   canvas.setAttribute('aria-hidden','true');
   const resolution=battleArt.sizeEffect(canvas,rect,h);
   canvas.style.cssText='position:fixed;pointer-events:none;z-index:'+(p.cinema?89:8)+';left:'+rect.left+'px;top:'+rect.top+'px;width:'+rect.width+'px;height:'+rect.height+'px';
   const c=canvas.getContext('2d');
   if(!c)return null;
   if(p.cinema){
     flight.reijiPosition=(i,kind)=>{
       const u=i<0?s.from:s.targets.get(i);
       if(!u||!['hit','shield','chain','strength'].includes(kind))return null;
       return {x:rect.left+u.x*scale,y:rect.top+(u.y-u.size*.26)*scale};
     };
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
     if(active.get(selector)===finish)active.delete(selector);
   }
   active.set(selector,finish);
   p.bindSprite=el=>{
     release();
     if(done||!el||p.cinema||!art.strike.naturalWidth||!art.ascend.naturalWidth||!art.chaincast.naturalWidth)return;
     bound=el;bound.dataset.reijiCast=p.kind;
   };
   host.prepend(canvas);
   function frame(now){
     const t=Math.max(0,now-begin)*speed;
     if(t>=p.ms||!motion||!canvas.isConnected||!main.querySelector('.battle')||
       owner!==(game?.coop?game.floor:game))return finish();
     if(!p.cinema){
       if(t<p.ms-48&&!bound?.isConnected)p.bindSprite(main.querySelector(selector+' .sprite'));
       s.ready=!!bound;
       if(t>=p.ms-48)release();
     }
     c.setTransform(1,0,0,1,0,0);c.clearRect(0,0,canvas.width,canvas.height);
     c.setTransform(resolution,0,0,resolution,0,0);
     try{render(c,s,t)}catch(error){finish();throw error}
     frameId=requestAnimationFrame(frame);
   }
   frameId=requestAnimationFrame(frame);
   return flight;
 }
 return {files,artFor,rareAssets,score,sounds,scene,render,play};
})();
if(typeof module!=='undefined')module.exports=reijiStyle;

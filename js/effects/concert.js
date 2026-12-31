'use strict';
// Every visual cue uses the committed card's timing. The player, allies and
// gallery can render the same moment without advancing the simulation or RNG.
const concertFX=(()=>{
 const pi=Math.PI,tau=2*pi,{cos,sin}=Math;
 // Hosted games use this same classic script as a same-origin worker.
 // Keep the server's strict default-src policy intact.
 const backstage=typeof importScripts==='function'&&typeof document==='undefined';
 const scriptURL=globalThis.document?.currentScript?.src;
 const stageFiles=['poses','cuts','venue','shion'].map(id=>'concert/'+id+'.png');
 const soloFile='concert/last-chord.png',files=[...stageFiles,soloFile];
 const ink=typeof yatoStyle==='undefined'?{}:yatoStyle.ink;
 const {glow,stroke,star,ring,ribbon}=ink;
 // The stage is independent of the UI and the simulation. Use one painter
 // for the main thread, the gallery and the optional backdrop worker.
 function stagePainter({glow,stroke,star,ring}){
   const pi=Math.PI,{cos,sin}=Math;
   const clamp=x=>Math.min(1,Math.max(0,x)),phase=(x,a,b)=>clamp((x-a)/(b-a));
   const ease=x=>1-(1-clamp(x))**3,mix=(a,b,t)=>a+(b-a)*t;
   const fade=(x,a,b,d)=>Math.min(phase(x,a,a+d),phase(x,b,b-d));
   const cyan='#57f5ff',blue='#5475ff',pink='#ff59d9',gold='#ffcb59',ivory='#fff9eb',dark='#090b24';
   const spectrum=['#ff638f','#ff9c52','#ffe676','#60fbb6',cyan,'#858aff','#d88bff',pink];
   function crop(c,image,box,x,y,w,h,fx=.5,fy=.5){
     if(!image?.naturalWidth||w<=0||h<=0)return;
     const [sx,sy,sw,sh]=box,a=Math.max(w/sw,h/sh),cw=w/a,ch=h/a;
     c.drawImage(image,sx+(sw-cw)*fx,sy+(sh-ch)*fy,cw,ch,x,y,w,h);
   }
   function fillScene(c,image,w,h){
     if(image?.naturalWidth)crop(c,image,[0,0,image.naturalWidth,image.naturalHeight],0,0,w,h,.5,.58);
     else{c.fillStyle=dark;c.fillRect(0,0,w,h)}
   }
   function bars(c,x,y,w,h,t,color,strength=1){
     c.save();c.translate(x,y);c.globalAlpha*=.68*strength;
     const g=c.createLinearGradient(0,-h,0,8);
     g.addColorStop(0,ivory);g.addColorStop(.3,color);g.addColorStop(1,color+'10');
     // Keep these axis-aligned so the software renderer can fill rectangles
     // directly instead of tessellating a large stepped path for every beat.
     c.fillStyle=g;
     for(let i=-24;i<=24;i++){
       const q=i/24,v=h*(.1+.9*Math.abs(cos(i*1.63+t*.012)*sin(q*5-t*.007)))*(1-q*q);
       c.fillRect(i*w/49,-v,w/67,v);
       c.fillRect(i*w/49,-v-5,w/67,2);
     }
     c.restore();
   }
   function stage(c,venue,h,t,energy,colour){
     fillScene(c,venue,1280,h);
     stageLights(c,h,t,energy,colour);
   }
   function stageLights(c,h,t,energy,colour){
     c.save();c.globalCompositeOperation='lighter';
     for(let j=0;j<6;j++){
       const x=(j%2?1120:160)+(j%2?-1:1)*Math.floor(j/2)*110;
       const y=h*.68,col=j%3===2?colour:j%2?pink:cyan;
       c.save();c.translate(x,y);c.rotate(sin(t*.0022+j*.9)*.82+(j%2?-.28:.28));
       const cone=c.createLinearGradient(0,0,0,-h*.67);
       cone.addColorStop(0,col+'b0');cone.addColorStop(.16,col+'4c');cone.addColorStop(1,col+'00');
       c.fillStyle=cone;c.beginPath();c.moveTo(-6,0);c.lineTo(-148,-h);c.lineTo(148,-h);c.lineTo(6,0);c.fill();c.restore();
       glow(c,x,y,42+30*energy,col,.66);
     }
     bars(c,640,h*.68,1060,75+energy*110,t,colour,.82);
     for(let i=1;i<=58;i++){
       const x=(i*322.63+t*(.009+i%6*.008))%1280,y=h-(i*43.17+t*(.018+.011*(i%6)))%h;
       const size=2+Math.abs(sin(i+t*.004))*(i%5===0?8:3);
       if(i%4===0)star(c,x,y,size,i%2?cyan:colour,t*.001);
       else {c.fillStyle=i%3?cyan+'9c':pink+'91';c.fillRect(x,y,2,size)}
     }
     c.restore();
   }
   // Compose the venue, lighting and audience on the same stage clock.
   // The musicians, hit flashes and captions stay on the foreground canvas.
   function liveStage(c,s,t,col){
     const {venue,h,plan:p}=s;
     const energy=phase(t,340,p.first);
     if(!s.lightLayer){
       if(s.overlay){
         c.clearRect(0,0,1280,h);
         stageLights(c,h,t,energy,col);
       }else stage(c,venue,h,t,energy,col);
       if(p.encore?.tier)spotlights(c,h,t,p);
     }else{
       const light=s.lightLayer;
       stage(light,venue,h,t,energy,col);
       if(p.encore?.tier)spotlights(light,h,t,p);
       c.drawImage(light.canvas,0,0,1280,h);
     }
     if(p.encore?.tier>=2)keyboardVault(c,h,t,p);
     if(p.encore?.tier===3)fireworks(c,h,t,p);
     if(p.encore)audience(c,h,t,p);
   }
   function audience(c,h,t,p){
     const light=fade(t,668,p.ms,220);
     if(light>0){
       c.save();c.globalAlpha*=light;
       const surge=1-phase(Math.abs(t-p.first),0,440);
       for(let i=0;i<p.encore.crowd;i++){
         const x=10+(i*397)%1280,a=.54*sin(t*(.009+.004*p.encore.power)+cos(i*173)*2.8),r=(64+i%8*8)*(1+(.4+.25*p.encore.power)*surge);
         const color=p.encore.tier===3?i%8:i%4===0?4:i%4===2?8:7;
         // Keep the handles on the same arc without rotating and filtering
         // two sprites per stick. Only the small round tip needs a glow.
         const u=sin(a)*r,v=cos(a)*r,bottom=h+16+i%3*13,shade=spectrum[color]||gold;
         stroke(c,x,bottom,x+u,bottom-v,'#070522',15);
         stroke(c,x+u*.52,bottom-v*.52,x+u,bottom-v,shade,11);
         stroke(c,x+u*.52,bottom-v*.52,x+u,bottom-v,ivory,4);
         glow(c,x+u,bottom-v,31,shade,.72);
       }
       c.restore();
     }
   }
   function keyboardVault(c,h,t,p){
     const {tier,power}=p.encore,age=t-p.first;
     const show=fade(t,608,p.ms-96,238);
     if(!show)return;
     const radius=848+50*power,top=Math.max(-37,h*.40-319);
     const sweep=phase(t,740,p.first),glint=1-phase(age,0,390);
     const step=.047,depth=94+power*36;
     c.save();c.globalAlpha*=show*(tier===3?.88:.96);
     c.translate(640,top+radius-100*(1-show));
     c.rotate(-.5*pi-21*step);
     const ivoryKey=c.createLinearGradient(radius,0,radius-depth,0);
     ivoryKey.addColorStop(0,'#171345');ivoryKey.addColorStop(.54,'#476cb0');
     ivoryKey.addColorStop(1,'#d9ffff');
     for(let i=0;i<42;i++){
       const d=Math.abs(i-20.5)/21,lit=clamp(1-6*Math.abs(1-d-sweep))*glint;
       const color=tier===3?spectrum[Math.floor(i*8/42)]:lit>.5?gold:cyan;
       const tip=radius-depth*(.93+.22*lit);
       c.fillStyle=ivoryKey;
       c.beginPath();c.arc(0,0,radius,.001,step-.001);c.arc(0,0,tip,step-.001,.001,true);
       c.closePath();c.fill();
       c.fillStyle=color+(lit>.5?'ec':tier===3?'b0':'51');c.fill();
       ring(c,0,0,tip-3,color,6,1,.001,step-.002);
       ring(c,0,0,tip-9,ivory,2,1,.001,step-.002);
       if(lit>.04)star(c,tip-14,tip*step*.5,26*lit,color,t*.003);
       c.rotate(step);
     }
     c.rotate(-42*step);
     for(let i=0;i<42;i++){
       c.rotate(step);
       if(i%7===2||i%7===6)continue;
       c.fillStyle=dark;c.fillRect(radius-depth*.62,-11,depth*.64,22);
       c.fillStyle='#413666';c.fillRect(radius-depth*.6,-9,depth*.57,14);
       c.fillStyle='#24184d';c.fillRect(radius-depth*.54,-7,depth*.51,12);
       stroke(c,radius-depth*.57,-7,radius,-7,'#ffdcaead',1.6);
     }
     c.restore();
   }
   // Two fans of light open out behind the performers. The trajectories are
   // functions of the stage clock so seeking cannot move or duplicate a spark.
   function spotlights(c,h,t,p){
     const {power,tier,sparks}=p.encore;
     const open=ease(phase(t,595,1380)),a=fade(t,595,p.ms-28,239);
     if(!a)return;
     const height=Math.min(1250,h*.77),ground=h*.714;
     c.save();c.globalAlpha*=a;
     const wash=c.createLinearGradient(0,ground-height,0,ground);
     wash.addColorStop(0,'#04031e30');
     wash.addColorStop(.56,tier===1?'#e768123d':'#0d044330');
     wash.addColorStop(1,tier===1?'#ff8f1833':'#54309f39');
     c.fillStyle=wash;c.fillRect(0,ground-height,1280,height);
     c.restore();
     c.save();c.globalCompositeOperation='lighter';c.globalAlpha*=a;
     for(const side of [-1,1]){
       c.save();c.translate(640+side*556,ground);c.scale(-side,1);
       for(let i=0;i<4;i++){
         const slope=.04+open*i*.29+.07*sin(t*.004+i*.5),end=height*slope;
         const shade=tier===3?spectrum[(side>0?7-i:i)]:i%2===1?'#ff7a12':gold;
         const beam=c.createLinearGradient(0,0,end,-height);
         beam.addColorStop(0,'#fff3c3d9');beam.addColorStop(.35,shade+'9e');beam.addColorStop(1,shade+'00');
         const w=20+power*47;
         c.globalCompositeOperation='source-over';
         c.fillStyle=beam;c.beginPath();c.moveTo(-5,0);c.lineTo(end-w,-height);
         c.lineTo(end+w,-height);c.lineTo(5,0);c.fill();
         c.globalCompositeOperation='lighter';
         stroke(c,0,0,end,-height,beam,3.8);
       }
       glow(c,0,0,130,gold,.84);
       for(let i=0;i<sparks;i++){
         const u=((t-595)/870+i*.618)%1,k=sin(i*13.7);
         const x=u*(135*k+65),y=-4*u*(1-u)*(156+power*279)*(1-.49*Math.abs(sin(i*31)));
         const col=i%3?gold:ivory;
         stroke(c,x,y,x+2*k,y+10*(1-2*u),col,1.5+i%3);
       }
       c.restore();
     }
     c.restore();
   }
   function fireworks(c,h,t,p){
     const age=t-p.first,sky=Math.max(0,h*.22-176),power=p.encore.power;
     c.save();c.globalCompositeOperation='lighter';
     // Shells, followed by two blooms that open out with the final chord.
     for(const [at,x,y,hue] of [[-548,143,111,7],[-408,1137,118,4],[0,184,139,2],[63,1080,132,6]]){
       const u=(age-at)/628;
       if(u<-.42||u>=1)continue;
       c.save();c.translate(x,sky+y);c.globalAlpha*=1-phase(u,.46,1);
       if(u<0){
         const v=u*u*2100;stroke(c,0,v,0,v+78,gold,3);
         star(c,0,v,17,ivory,u);c.restore();continue;
       }
       const r=(129+power*119)*(1-(1-u)**2.7)*(h>1400?1.23:1);
       c.globalCompositeOperation='source-over';
       glow(c,0,0,r*1.41,'#17072a',.9);
       c.globalCompositeOperation='lighter';
       glow(c,0,0,126,spectrum[hue],.75*(1-u));
       star(c,0,0,55*(1-u)**3,ivory,u);
       for(let j=0;j<52;j++){
         const angle=j*2.399,dx=cos(angle),dy=sin(angle);
         const d=r*(j%3?.86+.12*sin(j*11):.48+.18*cos(j*3));
         const fall=u*u*104,tail=d*(.55+.41*u);
         const col=spectrum[(hue+j%3)%8];
         c.beginPath();c.moveTo(dx*tail,dy*tail+fall*.49);
         c.quadraticCurveTo(dx*d*.89,dy*d*.89+fall*.54,dx*d,dy*d+fall);
         c.lineWidth=2.1+j%3;c.strokeStyle=col;c.stroke();
         if(j%5===0)star(c,dx*d,dy*d+fall,12,col,j+u);
         else {c.fillStyle=ivory;c.fillRect(dx*d-1,dy*d+fall-1,3,3)}
       }
       c.restore();
     }
     c.restore();
   }
   return {clamp,phase,ease,mix,fade,cyan,blue,pink,gold,ivory,dark,spectrum,crop,fillScene,bars,stage,liveStage};
 }
 const {clamp,phase,ease,mix,fade,cyan,blue,pink,gold,ivory,dark,spectrum,crop,fillScene,bars,stage,liveStage}=stagePainter(ink);
 // Only the stage clock crosses the thread boundary during playback. Never
 // queue missed frames. A busy worker paints the newest time on its next turn.
 function runBackdrop(painter,brushes){
   let c,scene,paint;
   self.onmessage=({data})=>{
     if(data.canvas){
       // Use the exact brush revision already cached by the page. The
       // worker script's own revision belongs to concert.js.
       if(!brushes){
         importScripts('yato-style.js'+(data.brushRevision?'?'+data.brushRevision:''));
         brushes=yatoStyle.ink.makeBrushes;
       }
       paint=painter(brushes()).liveStage;
       const {canvas,h,plan}=data;
       c=canvas.getContext('2d',{willReadFrequently:true});
       c.scale(canvas.width/1280,canvas.height/h);
       scene={h,plan,overlay:true};
     }
     paint(c,scene,data.t,data.col);
     self.postMessage(data.t);
   };
 }
 if(backstage){runBackdrop(stagePainter);return}
 const stageTick=t=>Math.floor(t*30/1000);
 let backdropProgram;
 function mountBackdrop(front,scene){
   const {venue,plan,h}=scene;
   if(!venue?.src||!scriptURL||!front.transferControlToOffscreen||!ink.makeBrushes||typeof Worker==='undefined')return;
   const layer=document.createElement('canvas');
   const pixels=plan.lastChord?320000:480000;
   const ratio=Math.min(front.width/1280,Math.sqrt(pixels/(1280*h)));
   layer.width=Math.round(1280*ratio);layer.height=Math.round(h*ratio);
   layer.style.cssText=front.style.cssText;layer.style.opacity='0';
   // Match fillScene's cover crop. The still stays in the browser's image
   // cache. It never needs copying across origins or repainting on each beat.
   let background=venue.src;
   layer.style.background=dark+' url("'+background+'") center 58% / cover no-repeat';
   layer.setAttribute('aria-hidden','true');layer.dataset.lcBackdrop='';
   let worker,url,closed=false,ready=false,busy=true,lastTick=-1;
   function release(){
     if(url){URL.revokeObjectURL(url);url=null}
   }
   function close(){
     if(closed)return;
     closed=true;worker?.terminate();release();layer.remove();
   }
   try{
     // Local files cannot load a sibling worker. Bundle only the pure
     // drawing functions in that case, never save data or player input.
     if(location.protocol==='file:'){
       backdropProgram??=new Blob(['"use strict";(',runBackdrop.toString(),')(',stagePainter.toString(),',',ink.makeBrushes.toString(),');'],{type:'text/javascript'});
       url=URL.createObjectURL(backdropProgram);
     }
     worker=new Worker(url||scriptURL);
     worker.onerror=event=>{event.preventDefault();close()};
     worker.onmessageerror=close;
     worker.onmessage=()=>{release();ready=true;busy=false};
     const canvas=layer.transferControlToOffscreen();
     front.before(layer);
     const {first,ms,encore}=plan;
     const brushRevision=document.querySelector('script[src*="/yato-style.js"]')?.src.split('?')[1];
     worker.postMessage({canvas,h,brushRevision,plan:{first,ms,encore},t:210,col:encore?.accent??(plan.field?cyan:gold)},[canvas]);
   }catch{close();return}
   return {close,draw(t,col,alpha){
     if(closed||!ready)return false;
     if(venue.src!==background){
       background=venue.src;
       layer.style.backgroundImage='url("'+background+'")';
     }
     if(layer.style.opacity!==String(alpha))layer.style.opacity=String(alpha);
     // Only the background lights, keys, fireworks and crowd use this
     // slower clock. Contact timing and canvas fades still use every frame.
     const tick=stageTick(t);
     if(alpha&&!busy&&(!plan.lastChord||tick!==lastTick)){
       busy=true;lastTick=tick;worker.postMessage({t,col});
     }
     return true;
   }};
 }
 const profiles={
   lightning:['C09','U11','U12','R08'],rain:['C08','U10','R04','R05','R14'],
   surf:['C06','C11','U05','U09','R06'],spiral:['C02','U03','U06','U07','R03','R15'],
   lance:['C04','U04','U08','R07'],moon:['B03','C03','U01','R18']
 };
 // The committed spend is still available on replays and companions after
 // the owner's energy has dropped to zero. Keep the particle budget bounded
 // even in custom battles, and let every extra unit move the lights further.
 function encoreFor(paid,charge){
   if(charge>=2)paid=[9,12,16,20][Math.min(5,charge)-2];
   const extra=Math.max(0,paid-9),power=extra/(extra+8);
   const tier=paid>=20?3:paid>=16?2:paid>=12?1:0;
   return {tier,power,cutIn:tier===3?soloFile:null,accent:[pink,gold,cyan,pink][tier],
     crowd:57+Math.round(53*power),sparks:Math.round(88*power)};
 }
 // Share one clock with the stage, the gauge and the sounds. Use the peak
 // before heat decays. At most one of each call can occur on the same card.
 function callsFor(play,startAt){
   if(play?.live){
     const calls=[];
     const add=(beat,gain)=>calls.push({beat,gain,at:startAt+calls.length*95,span:405});
     if(play.guard)add(0,play.guard);
     if(play.drawn){
       add(1,play.drawn);
       calls.at(-1).drawKey=play.drawKey;
     }
     if(play.times)add(2,play.cheer);
     return calls;
   }
   const heat=play?.heat??0;
   const gap=[409,266,187][heat];
   return Array.from({length:play?.count||0},(_,j)=>{
     const beat=(play.start+j)%3;
     return {beat,at:startAt+gap*j,span:beat===1?431:beat===0?381:408,
       gain:beat===0?play.guard:beat===2?play.cheer:0,limited:beat===0&&!!play.guardLimited,
       pick:beat===1?play.pick:null,drawn:beat===2&&!!play.drawn,drawKey:beat===2?play.drawKey:null};
   });
 }
 // Resolve the sequence before the old hand is replaced. A prelude and a
 // normal performance of the same card must not play the same animation.
 function score(card,play,events){
   const attack=card.type==='攻撃',power=card.type==='パワー';
   const lastChord=card.code==='LAST';
   const prelude=!!play?.prelude,paid=play?.paid??card.cost;
   const level=play?.live?play.level:prelude?3:card.cost;
   const crown=attack&&!prelude&&level>=9;
   const field=crown&&!!card.score?.all;
   const duet=!!(card.score?.duet&&(play?.refund||play?.full));
   const family=Object.keys(profiles).find(k=>profiles[k].includes(card.code))||'pulse';
   const type=lastChord?'lastChord':!attack?power?'power':card.score?.block?'guard':'lift':prelude?'prelude':crown?field?'orbit':'nova':family;
   const large=attack&&level>=6,cut=large||prelude||power;
   const first=!attack?158:prelude?344:crown?1480:level>=8?650:large?494:level>=4?318:215;
   const gap=crown?174:large?112:84;
   const delays=new Map(),counts=new Map(),contacts=[];
   let impact=first;
   for(const e of events){
     const [i,,kind]=e;
     if(kind!=='hit'||i<0)continue;
     const n=counts.get(i)||0,delay=first+n*gap;
     counts.set(i,n+1);
     delays.set(e,delay);
     contacts.push({i,delay,n,amount:e[3]});
     impact=Math.max(impact,delay);
   }
   for(const e of events){
     if(e[2]==='hit'&&e[0]>=0)continue;
     if(['shield','strength','weak','down','debuff','hit'].includes(e[2]))delays.set(e,first+25);
   }
   const length=impact+(crown?645:large?386:prelude?320:power?433:255);
   const calls=callsFor(play,crown?972:cut?Math.max(55,first-171):24);
   const ms=Math.max(length,...calls.map(q=>q.at+q.span));
   return {id:card.id,code:card.code,concert:true,title:card.name,paid,level,attack,power,prelude,crown,field,duet,large,cut,type,first,
     ms,calls,live:!!play?.live,full:!!play?.full,times:play?.times,remaining:play?.remaining,charge:play?.chord,damage:play?.damage,follow:play?.follow,heat:play?.heat??0,lastChord,encore:lastChord?encoreFor(paid,play?.chord):null,impact,delays,contacts,
     // Keep the combined area of overlapping flashes bounded, even with
     // several enemies. Each foe still receives its own beam and accents.
     finalHit:lastChord&&play?.perfect?(play.flourish||0)+1:0,
     burstScale:lastChord||duet?1/Math.sqrt(Math.max(1,counts.size)):1,
     start:play?.start??0,count:play?.count??1,refund:play?.refund||0,
     boost:play?.cheer||0,selected:play?.selected||[]};
 }
 function portrait(c,cuts,t,index,y,height,lean=62,reverse=false){
   if(!cuts?.naturalWidth||t<=0||t>=1)return;
   const w=1280,e=ease(t*4),end=ease((t-.77)/.23);
   const d=(reverse?-1:1)*w*(e-1+end);
   const sw=cuts.naturalWidth/2,sh=cuts.naturalHeight/2;
   // The full-resolution duet is a single panel, separate from the 2×2 sheet.
   const duet=index===4,color=index===1?pink:index===3||duet?gold:cyan;
   const h=height*(.76+.24*e-.2*end),top=y-h/2;
   c.save();c.translate(d,top);
   c.beginPath();c.moveTo(0,lean);c.lineTo(w,-lean);c.lineTo(w,h-lean);c.lineTo(0,h+lean);c.closePath();
   c.save();c.clip();
   const u=Math.abs(lean)+3,z=1+.058*t;
   c.fillStyle=dark;c.fillRect(0,-u,w,h+2*u);
   const box=duet?[0,0,cuts.naturalWidth,cuts.naturalHeight]:[(index%2)*sw+8,Math.floor(index/2)*sh+8,sw-16,sh-16];
   crop(c,cuts,box,-w*(z-1)*.5,-u,w*z,h+2*u,.5,[.5,.43,.5,.43,.38][index]);
   c.globalCompositeOperation='lighter';c.globalAlpha=.6;
   for(let i=0;i<27;i++){
     const x=(i*409+2400*t)%1620-190,r=i%2?1:-1;
     const v=(r>0?0:h)+r*(i*17%(h*.22))+lean*(1-x/640);
     stroke(c,x,v,x+32+i*3,v-lean*.086,color,1+i%3);
   }
   c.restore();c.shadowColor=color;c.shadowBlur=14;c.strokeStyle=color;c.lineWidth=7;c.stroke();
   c.shadowBlur=0;c.strokeStyle=ivory;c.lineWidth=2;c.stroke();c.restore();
 }
 // Seven lighting patterns share the same keyboard geometry at every
 // zoom. Keep the geometry independent of colours, display size and hero.
 const keybeds=[];
 function keybed(beat){
   if(keybeds[beat])return keybeds[beat];
   const keys=Array.from({length:4},()=>new Path2D()),step=tau/35;
   for(let i=0;i<35;i++){
     const lit=(i+beat)%7===0,a=(i+1)*step,outer=lit?1.05:1;
     const key=keys[lit?0:i%2?1:2],left=a-step*.45,right=a+step*.45;
     key.moveTo(outer*cos(left),outer*sin(left));
     key.arc(0,0,outer,left,right);key.arc(0,0,.78,right,left,true);key.closePath();
     if(i%7===2||i%7===6)continue;
     const x=cos(a+step*.5),y=sin(a+step*.5),black=keys[3];
     black.moveTo(.77*x+.026*y,.77*y-.026*x);
     black.lineTo(.902*x+.026*y,.902*y-.026*x);
     black.lineTo(.902*x-.026*y,.902*y+.026*x);
     black.lineTo(.77*x-.026*y,.77*y+.026*x);black.closePath();
   }
   return keybeds[beat]=keys;
 }
 // A curved ring of keys has perspective, the accidentals sit above the
 // ivory keybed. The unlit part recedes behind the performers.
 function piano(c,x,y,r,t,alpha,colour,flat=false){
   if(alpha<=0||r<=0)return;
   c.save();c.translate(x,y);c.globalAlpha*=alpha;
   c.scale(1,flat?.27:.76);c.rotate(t*.0007);
   ring(c,0,0,r*1.065,colour,2);ring(c,0,0,r*.73,colour,3);
   c.scale(r,r);
   const keys=keybed(Math.floor(t/72)%7);
   c.fillStyle=ivory;c.fill(keys[0]);c.fillStyle=colour+'c9';c.fill(keys[1]);
   c.fillStyle='#e9ffffbb';c.fill(keys[2]);c.fillStyle=dark;c.fill(keys[3]);
   c.restore();
 }
 function lightSurface(h){
   const canvas=document.createElement('canvas');
   const ratio=Math.min(.7,Math.sqrt(320000/(1280*h)));
   canvas.width=Math.round(1280*ratio);canvas.height=Math.round(h*ratio);
   const light=canvas.getContext('2d',{alpha:false,willReadFrequently:true});
   if(light)light.scale(canvas.width/1280,canvas.height/h);
   return light;
 }
 // The six poses have different extents. Pivot at the planted boot, not
 // the centre of the atlas cell. Co-ordinates refer to the 1536 x 1024 master.
 const rects=[
   [56,0,395,510,254,498],[472,32,568,466,772,486],[1050,0,478,498,1334,489],
   [50,527,376,497,242,1016],[508,519,501,505,747,1015],[1094,494,382,493,1292,952]
 ];
 const tips=[[[302,653],[356,669]],[[875,552],[971,597]],[[1154,507],[1392,518]]];
 function figure(c,img,i,x,y,h){
   if(!img?.naturalWidth)return;
   const [l,t,w,b,u,v]=rects[i],r=h/500,sx=img.naturalWidth/1536,sy=img.naturalHeight/1024;
   c.drawImage(img,l*sx,t*sy,w*sx,b*sy,x+(l-u)*r,y+(t-v)*r,w*r,b*r);
 }
 // Shion uses three independent poses per cue. The last three are airborne.
 // Master coordinates: crop, foot pivot, then the lit tips (or the music card).
 const fans=[
   [80,0,242,417,221,412,213,96,270,93],
   [481,0,331,418,619,412,743,58,601,255],
   [909,0,280,413,1040,410,971,67,1136,66],
   [53,424,328,411,207,826,226,523,291,512],
   [437,425,383,405,630,825,745,478,584,583],
   [887,414,353,416,1054,825,940,433,1162,429],
   [52,841,295,407,211,1238,229,930,286,913],
   [421,836,425,411,622,1235,755,883,586,995],
   [868,834,341,420,1051,1240,927,851,1141,851]
 ];
 function fanPose(s,x,y,h,t){
   const p=s.plan,calls=p.calls;
   const q=calls.findLast(a=>a.at<=t);
   const start=p.lastChord?860:calls[0]?.at??0;
   const progress=phase(t,start-48,p.ms-39);
   const heat=q||p.lastChord?p.heat:0;
   const beat=q?.beat??2;
   const jump=4*progress*(1-progress);
   const level=progress<.015||progress>.965?0:heat;
   const frame=fans[level*3+beat];
   const lift=level===2?(.185+.115*(p.encore?.power||0))*jump:level===1?.038*Math.abs(sin(progress*tau)):0;
   const r=h*(.91+.064*level)/410;
   const px=Math.max(r*(frame[4]-frame[0])+6,x-h*(.505+.026*jump));
   const py=y-h*(.065+lift);
   return {frame,r,px,py,beat,level};
 }
 function fan(c,s,x,y,h,t){
   const {frame,r,px,py,beat,level}=fanPose(s,x,y,h,t);
   const [l,b,w,z,u,v]=frame,img=s.shion,scale=img.naturalWidth/1254;
   const power=s.plan.encore?.power||0;
   c.save();c.globalCompositeOperation='lighter';
   glow(c,px,py-h*.53,h*(.55+.09*level),pink,.24+level*.13);
   if(level)bars(c,px,py,h*1.06,h*.52,t,pink,.35*level);
   c.restore();
   c.drawImage(img,l*scale,b*scale,w*scale,z*scale,px+(l-u)*r,py+(b-v)*r,w*r,z*r);
   c.save();c.globalCompositeOperation='lighter';
   for(let j=0;j<2;j++){
     const a=px+(frame[6+j*2]-u)*r,b=py+(frame[7+j*2]-v)*r;
     const colour=beat===1&&j===0?gold:cyan;
     glow(c,a,b,h*(.08+.025*level+.055*power),colour,beat===0?.22:.43+.1*level);
     star(c,a,b,h*(beat===0?.021:.033+level*.012),colour,t*.006+j);
     if(beat===2&&level){
       const d=j===0?-1:1;
       const arc=q=>[a+d*h*(.19+.10*power)*sin((1-q)*pi*.83),b+h*.48*(1-q)**1.65];
       ribbon(c,arc,.04,1,h*.022,colour,.88);
       if(power){
         const tail=q=>[a+d*h*.28*sin((1-q)*pi),b+h*.61*(1-q)**1.7];
         ribbon(c,tail,.08,1,h*.023,s.plan.encore.accent,power);
         star(c,...tail(.5+.37*sin(t*.009+j)),h*.034*power,gold,t*.004);
       }
     }
   }
   c.restore();
 }
 function originOf(s,x,y,h,call){
   const {frame,r,px,py}=fanPose(s,x,y,h,call.at+65);
   return [px+(frame[6]-frame[4])*r,py+(frame[7]-frame[5])*r];
 }
 // Shadow folds rise from the floor and meet at a shield on Kanade's leading side.
 function guardCall(c,x,y,h,a,from){
   const k=ease(a*2.7),ex=x+h*.728,ey=y-h*.435;
   const tether=q=>[mix(from[0],ex,q),mix(from[1],ey,q)-h*.29*sin(q*pi)];
   ribbon(c,tether,clamp(a*2.4-.64),k,h*.031,cyan,.76);
   c.save();c.translate(x+h*.075,y-h*.46);
   for(const d of [-1,1]){
     c.save();c.scale(d,1);
     for(let j=0;j<3;j++){
       const r=h*(.56+j*.035);
       const arc=q=>{
         const b=(q*1.08-.61)*pi;
         return [cos(b)*r+q*h*.12,-sin(b)*r*.91+j*h*.06];
       };
       const head=clamp(1.37*k-j*.09),tail=clamp(a*1.75-.94);
       ribbon(c,arc,tail,head,h*(.085-j*.016),'#120b35',.84,false);
       ribbon(c,arc,tail,head,h*.014,j===1?cyan:'#b794ff',.85);
     }
     c.restore();
   }
   c.restore();
   c.save();c.translate(ex,ey);c.scale(h*.23*k,h*.28*k);
   c.beginPath();c.moveTo(0,-1.12);c.quadraticCurveTo(.41,-.82,.88,-.78);
   c.bezierCurveTo(.91,.12,.64,.68,0,1.08);
   c.bezierCurveTo(-.64,.68,-.91,.12,-.88,-.78);c.quadraticCurveTo(-.41,-.82,0,-1.12);
   c.fillStyle='#160632db';c.fill();c.strokeStyle='#a37bff';c.lineWidth=.105;c.stroke();
   c.scale(.88,.88);c.strokeStyle=cyan;c.lineWidth=.038;c.stroke();
   c.globalCompositeOperation='lighter';
   for(const d of [-1,1])stroke(c,-.48,d*.51,.48,-d*.57,cyan,.095);
   star(c,0,0,.39,cyan,pi*.25);c.restore();
 }
 // The gold slip follows the actual chosen card. A failed search closes in
 // Shion's hand and doesn't send a phantom card into the rack.
 function pickCall(c,s,x,y,h,a,from,pick){
   const end=s.pickTo||{x:x-h*.17,y:y+h*.065};
   const k=pick?phase(a,.21,1):0;
   // Let the slip drop between the performers before it crosses the rack.
   const path=q=>[mix(from[0],end.x,q*q)+h*.035*sin(pi*q),mix(from[1],end.y,q)-h*.08*sin(pi*q)];
   const [px,py]=path(k);
   if(k>0){
     c.save();c.globalCompositeOperation='lighter';
     ribbon(c,path,Math.max(0,k-.6),k,h*.026,gold,.86);
     for(let j=0;j<8;j++){
       const [u,v]=path(clamp(k-j*.053));
       star(c,u+sin(j*4.1)*h*.035,v+cos(j*4.3)*h*.04,h*(.05-j*.005),gold,j+a*6);
     }
     c.restore();
   }
   c.save();c.translate(px,py);
   const r=h*.139*(.74+.45*sin(pi*a));
   glow(c,0,0,1.8*r,gold,.59);
   for(const d of [-1,1,0]){
     const spread=d*sin(pi*clamp(a*1.7));
     if(d&&Math.abs(spread)<.05)continue;
     c.save();c.rotate(.14+spread*.57-.38*k);c.translate(.54*r*spread,0);
     c.fillStyle=d?'#4f3158e0':'#2a1643';
     c.fillRect(-r*.58,-r*.84,1.16*r,1.68*r);
     c.strokeStyle=gold;c.lineWidth=Math.max(1.5,.062*r);c.strokeRect(-r*.58,-r*.84,1.16*r,1.68*r);
     c.lineWidth=.024*r;c.strokeRect(-r*.48,-r*.74,.96*r,1.48*r);
     c.fillStyle=gold;c.beginPath();c.ellipse(-.09*r,.23*r,.22*r,.14*r,-.4,0,tau);c.fill();
     stroke(c,.1*r,.18*r,.1*r,-.43*r,gold,.077*r);
     stroke(c,.1*r,-.43*r,.33*r,-.22*r,gold,.1*r);
     star(c,-.57*r,-.83*r,r*.39,ivory,a*2);c.restore();
   }
   c.restore();
 }
 function cheerCall(c,s,x,y,h,t,a){
   const {frame,r,px,py}=fanPose(s,x,y,h,t);
   const k=ease(a),strength=s.plan.heat;
   c.save();c.globalCompositeOperation='lighter';
   for(const j of [0,1]){
     const d=j?1:-1;
     const u=px+(frame[6+j*2]-frame[4])*r,v=py+(frame[7+j*2]-frame[5])*r;
     for(let i=0;i<3+strength;i++){
       const slope=(.41*i-.27)*d;
       const p=q=>[u+h*q*slope*.59,v-h*q*(.47+.06*i)+h*.12*q*q];
       ribbon(c,p,Math.max(0,a*1.35-.52),k,h*(i%2?.009:.016),i%2?pink:cyan,.93);
       star(c,...p(k),h*.053,pink,a*6);
     }
   }
   ring(c,px,py-h*.67,h*(.2+.55*k),pink,h*.012,.79);
   c.restore();
   for(let i=0;i<4+strength*4;i++){
     const q=phase(a,.014*i,.93),d=(i%2?1:-1);
     const u=px+d*h*(.23+q*(.17+.045*(i%5))),v=py-h*(.67+q*(.69+.21*sin(i*7.5))-.18*q*q);
     const radius=h*(.026+i%3*.012);
     c.save();c.translate(u,v);c.rotate(d*(q-.36)*.83);c.scale(radius,radius);
     c.fillStyle=i%3?'#ff5bcd':'#ffbbef';c.strokeStyle=ivory;c.lineWidth=.12;
     c.beginPath();c.moveTo(0,1);c.bezierCurveTo(-2,-.52,-.57,-1.59,0,-.62);
     c.bezierCurveTo(.57,-1.59,2,-.52,0,1);c.fill();c.stroke();c.restore();
   }
 }
 function accents(c,s,x,y,h,t,front){
   for(const call of s.plan.calls){
     if((call.beat===1)!==front)continue;
     const a=(t-call.at)/call.span;
     if(a<=0||a>=1)continue;
     c.save();c.globalAlpha*=fade(a,0,1,.2);
     if(call.beat===0&&!call.limited)guardCall(c,x,y,h,a,originOf(s,x,y,h,call));
     if(call.beat===1)pickCall(c,s,x,y,h,a,originOf(s,x,y,h,call),call.pick);
     if(call.beat===2)cheerCall(c,s,x,y,h,t,a);
     c.restore();
   }
 }
 function pair(c,img,x,y,h,time,delta,level,beat,rest=false,show=null){
   const force=level/9,big=level>=6,swing=phase(delta,-205,0),fall=phase(delta,10,245);
   const push=ease(swing)*(1-fall*fall);
   const lift=big&&delta>-275&&delta<185?sin(pi*phase(delta,-275,185)):0;
   const pose=rest?0:lift>.36?2:delta>=-155&&delta<168?1:0;
   const kx=x+h*(.084+.122*push),ky=y-h*(.18*lift+.018*sin(time*.012));
   if(show?.shion?.naturalWidth){
     fan(c,show,x,y,h,time);
     c.save();c.globalCompositeOperation='lighter';
     glow(c,kx,ky-h*.45,h*.51,cyan,.18+.18*force);c.restore();
   }else{
     const freq=beat===3?300:beat===2?408:545;
     const step=(time%freq)/freq;
     const high=beat===3&&step>.24&&step<.87;
     const frame=high?2:step<.28||step>.91?0:1;
     const bounce=high?sin(pi*(step-.24)/.63)*.135:.025*sin(pi*step);
     const sx=x-h*(.412+.026*cos(step*tau)),sy=y-h*(.070+bounce),sh=h*.92;
     c.save();c.globalCompositeOperation='lighter';
     glow(c,sx,sy-sh*.65,sh*.37,pink,.36+.24*bounce);
     glow(c,kx,ky-h*.45,h*.51,cyan,.18+.18*force);
     // Shion traces arcs behind the player. Only the keyboard emits attacks.
     for(let j=0;j<2;j++){
       const [tx,ty]=tips[frame][j],[ax,ay]=rects[frame+3].slice(4);
       const px=sx+(tx-ax)*sh/500,py=sy+(ty-ay)*sh/500;
       const arc=p=>[px-(1-p)*sh*(.3+.17*j),py+sh*((1-p)*.19-.15*sin(pi*p))];
       ribbon(c,arc,0,1,sh*.021,j?cyan:pink,.72);glow(c,px,py,sh*.135,j?cyan:pink,.6);
     }
     c.restore();figure(c,img,3+frame,sx,sy,sh);
   }
   if(push>.2&&!rest){
     c.save();c.globalAlpha*=.26*push;
     figure(c,img,pose,kx-h*.12,ky+h*.01,h);c.restore();
   }
   figure(c,img,pose,kx,ky,h);
   const origin={x:kx+h*(pose===0?.01:pose===1?.10:-.13),y:ky-h*(pose===0?.54:pose===1?.48:.65)};
   if(!rest){
     c.save();c.globalCompositeOperation='lighter';
     star(c,origin.x,origin.y,h*(.037+.125*push),cyan,time*.002);
     glow(c,origin.x,origin.y,h*.19,cyan,.3+.65*push);
     c.restore();
   }
   return origin;
 }
 function blast(c,x,y,dt,power,col,chord=false){
   if(dt<0||dt>480)return;
   const a=phase(dt,0,480),r=ease(a)*power;
   // Bound the translucent wash on each foe. The rings still expand to
   // the original radius, even at the end of a full seven-step finish.
   const spread=chord?.55:1.3;
   c.save();c.translate(x,y);c.globalCompositeOperation='lighter';
   c.globalAlpha*=1-a;
   glow(c,0,0,power*(.55+spread*a),col,.72*(1-a));
   ring(c,0,0,r,col,6*(1-a)+.5,.84,-.35);
   ring(c,0,0,r*1.18,ivory,2,.28,.45);
   for(let j=0;j<24;j++){
     const theta=j*2.4,d=r*(.46+(j*19%29)/25);
     const u=cos(theta),v=sin(theta),t=d*(.22+.74*a);
     stroke(c,t*u,t*v,d*u,d*v,j%3?col:ivory,1+j%5);
     if(!(j%4))star(c,d*u,d*v,(7+j%10)*(1-a),col,j+5*a);
   }
   star(c,0,0,power*.78*(1-a)**3,ivory,.29);
   c.restore();
 }
 // The spectrum expands from the actual point of contact, once. Its outer
 // edge carries the colours of the keybed while the inner rim fades away.
 function chordRing(c,x,y,dt,show){
   if(dt<=0||dt>=424)return;
   const a=dt/424,prism=show.tier===3;
   const r=ease(a)*(285+show.power*380);
   c.save();c.translate(x,y);c.rotate(-.24);c.scale(1,.69);
   c.globalAlpha*=fade(dt,0,424,81)*(1-.6*a);
   const rim=c.createRadialGradient(0,0,r*.83,0,0,r);
   const palette=prism?spectrum:[blue,cyan,ivory,cyan];
   rim.addColorStop(0,palette[0]+'00');
   palette.forEach((col,i)=>rim.addColorStop(.22+.74*i/(palette.length-1),col+'c4'));
   rim.addColorStop(1,'#fffbff00');
   // Only the rim has colour. Avoid shading the transparent centre.
   c.fillStyle=rim;c.beginPath();c.arc(0,0,r,0,tau);c.arc(0,0,r*.83,tau,0,true);c.fill();
   c.globalCompositeOperation='lighter';
   ring(c,0,0,r,ivory,2);ring(c,0,0,r*.828,show.accent,2.2);
   for(let i=0;i<16;i++){
     const angle=i*tau/16+a*.49;
     star(c,r*cos(angle),r*sin(angle),12+9*cos(i*1.7),palette[i%palette.length],angle);
   }
   c.restore();
 }
 // One full beam per foe. The reserved hits are 174 ms apart, so repeating
 // the 934 ms beam for each one would stack up to six beams on one target.
 // Keep every contact on its own clock, with a wider burst for the coda.
 function chordAccent(c,{x,y},dt,p,n){
   const final=n===p.finalHit,life=final?400:210;
   if(dt<0||dt>=life)return;
   const u=dt/life,col=final?gold:p.encore.tier===3?spectrum[n%8]:p.encore.accent;
   const r=(final?185:92)*(1+.35*p.encore.power)*Math.max(.72,p.burstScale),a=n*2.4;
   c.save();c.translate(x,y);c.globalCompositeOperation='lighter';
   c.globalAlpha*=1-u;
   ring(c,0,0,r*ease(u),col,5-3*u,.68,a);
   star(c,0,0,r*(1-.87*u),col,a+u*.5);
   if(final)blast(c,0,0,dt,r*1.25,gold,true);
   c.restore();
 }
 function wave(c,source,target,dt,spec,index=0){
   const {large,crown,level,type}=spec;
   const reach=crown?510:large?302:198,t=1+dt/reach;
   if(t<0||dt>424)return;
   const {x,y}=target;
   const head=clamp(t),tail=clamp(t-(crown?1.08:.8)),a=clamp(1-dt/310);
   const colour=spec.duet&&index===1?pink:spec.encore?.accent??(crown?(spec.field?cyan:gold):type==='lightning'?gold:type==='spiral'||type==='prelude'?pink:cyan);
   const drive=spec.encore?.power||0;
   const radius=crown?(255+drive*139)*(spec.burstScale??1):large?158:84+level*8;
   // The beam is already transparent before the outer ring finishes.
   if(spec.lastChord&&!a)return blast(c,x,y,dt,radius,colour,true);
   const dx=x-source.x,dy=y-source.y,distance=Math.hypot(dx,dy);
   const size=(26+level*4)*(crown?1.15+drive*.79:1);
   c.save();c.translate(source.x,source.y);c.rotate(Math.atan2(dy,dx));c.globalCompositeOperation='lighter';
   c.globalAlpha*=a;
   if(type==='lightning'||type==='rain'){
     c.save();c.translate(distance,0);c.rotate(-Math.atan2(dy,dx));
     for(let j=0;j<4;j++){
       const tip=phase(t,.14*j,.62+.14*j);
       const p=q=>[(1-q)*(j-1.5)*215+(type==='lightning'?sin(57*q+j)*cos(q*22)*41*(1-q):0),
         (q-1)*(390+(j%2)*130)];
       ribbon(c,p,Math.max(0,tip-.86),tip,large?17:10,j%2?colour:ivory);
       star(c,...p(tip),25,colour,t);
     }
     c.restore();
   }
   const count=spec.lastChord?Math.max(3,Math.ceil((4+spec.encore.tier)*spec.burstScale)):crown?4:large?3:2;
   if(spec.encore?.tier===3)c.globalCompositeOperation='source-over';
   for(let j=0;j<count;j++){
     const bend=type==='lance'?0:type==='surf'?1.75:type==='moon'?-2.35:0;
     const pulse=type==='lance'?.13:type==='spiral'?1.52:1;
     const line=q=>[q*distance,sin(q*pi)*size*(bend+sin(q*(type==='spiral'?19:11)+j*tau/count-8*t+index*.83)*pulse)];
     const shade=spec.encore?.tier===3?spectrum[Math.round(j*6/(count-1))]:[colour,cyan,pink,ivory,blue,gold][j];
     ribbon(c,line,tail,head,(crown?18+drive*9:large?11:7)*(1-j*.085),shade,.85);
     if(head<1)star(c,...line(head),9+level*2+drive*14,shade,t*pi+j);
   }
   if(spec.encore?.tier===3)c.globalCompositeOperation='lighter';
   c.globalAlpha*=.64;
   for(let j=0;j<(crown?6:4);j++){
     const u=t-.088*j;
     if(u<0||u>1)continue;
     const r=size*(.38+1.65*u);
     ring(c,distance*u,0,r*.26,j%3===0?ivory:colour,2+j%3,3.4,.13*sin(j));
   }
   if(type==='prelude'||type==='moon'||type==='pulse'||type==='power'){
     // Running spectrum, emitted from the keyboard rather than the cheering side.
     for(let k=0;k<29;k++){
       const q=mix(tail,head,k/28),v=sin(k*pi/28)*size*(.15+.58*Math.abs(cos(k*.48+9*t)));
       stroke(c,q*distance,-v,q*distance,v,k%2?ivory:colour,2.3);
     }
   }
   c.restore();
   if(type==='moon'&&t>.12){
     c.save();c.globalCompositeOperation='lighter';c.globalAlpha*=fade(t,.12,1.94,.28);
     const r=83+size;
     glow(c,x,y-r*.65,r*1.4,cyan,.48);
     ring(c,x,y-r*.65,r,ivory,4);ring(c,x,y-r*.65,r*.88,cyan,9,.99,-2,3.92);
     c.restore();
   }
   blast(c,x,y,dt,radius,colour,spec.lastChord);
 }
 function shield(c,x,y,h,t,a,broken=false){
   c.save();c.globalCompositeOperation='lighter';c.globalAlpha*=a;
   const col=broken?'#ff628d':cyan;
   for(let i=0;i<12;i++){
     const b=i*.215-1.32;
     const px=x+cos(b)*h*.5,py=y-h*.5+sin(b)*h*.56;
     c.save();c.translate(px,py);c.rotate(b);c.fillStyle=i%3?col+'77':ivory+'c2';
     c.fillRect(-h*.045,-h*.039,h*(.09+.085*Math.abs(cos(t*.01+i))),h*.078);
     c.restore();
   }
   ring(c,x,y-h*.5,h*.54,col,3,1.04,-1.28,2.56);
   star(c,x+h*.49,y-h*.5,h*.11,ivory,t*.007);c.restore();
 }
 function reaction(sprite,damage){
   if(!sprite||!motion||matchMedia('(prefers-reduced-motion: reduce)').matches)return;
   const layer=document.createElement('canvas');
   layer.width=layer.height=512;layer.className='lcReact';sprite.append(layer);
   const c=layer.getContext('2d'),start=performance.now();
   const frame=now=>{
     const t=Math.max(0,(now-start)*effectSpeed());
     if(!motion||!sprite.isConnected||t>430){layer.remove();return}
     c.clearRect(0,0,512,512);
     if(damage)blast(c,246,248,t,148,'#ff4d80');
     else shield(c,219,419,314,t,1-phase(t,120,430));
     requestAnimationFrame(frame);
   };
   requestAnimationFrame(frame);
 }
 // Draw the typeset, shadowed title once. The flight and fade still use
 // the original timeline without re-rasterizing large glyphs each frame.
 const banners=new WeakMap();
 function bannerArt(key,title,subtitle,col,tall){
   const cached=banners.get(key);
   if(cached&&cached.title===title&&cached.subtitle===subtitle&&cached.col===col&&cached.tall===tall)return cached.canvas;
   const canvas=document.createElement('canvas');
   canvas.width=990;canvas.height=148;
   const c=canvas.getContext('2d',{willReadFrequently:true});
   c.translate(495,74);
   const g=c.createLinearGradient(-490,0,490,0);
   g.addColorStop(0,'#05041a00');g.addColorStop(.24,'#05041adb');g.addColorStop(.76,'#05041adb');g.addColorStop(1,'#05041a00');
   c.fillStyle=g;c.fillRect(-495,-66,990,117);
   c.textAlign='center';c.textBaseline='middle';c.fillStyle=col;c.font=tall?'bold 30px sans-serif':'bold 20px sans-serif';
   c.fillText(subtitle,0,-40);
   c.fillStyle=ivory;c.shadowColor=col;c.shadowBlur=12;c.font='bold '+(tall?62:46)+'px "Yu Mincho","Hiragino Mincho ProN",serif';
   c.fillText(title,0,tall?13:11,810);
   banners.set(key,{canvas,title,subtitle,col,tall});
   return canvas;
 }
 function banner(c,title,subtitle,t,y,col,tall=false,key=c){
   if(t<=0||t>=1)return;
   c.save();c.translate(640+90*(ease(t*4)-1),y);c.globalAlpha*=fade(t,0,1,.14);
   c.drawImage(bannerArt(key,title,subtitle,col,tall),-495,-74);
   for(const d of [-1,1]){
     stroke(c,d*232,11,d*(240+ease(t*3)*175),11,col,2);star(c,d*259,11,15,col,t*3);
   }
   c.restore();
 }
 // Cards costing 9 or more get a set change. The orbital chords go to every
 // actual target, while the single-target star collapses on one point.
 function constellation(c,spec,t,targets){
   const k=phase(t,spec.first-900,spec.first),age=t-spec.first;
   if(k<=0||age>=460)return;
   const col=spec.encore?.accent??(spec.field?cyan:gold),flash=1-phase(age,20,460);
   c.save();c.globalAlpha*=flash;c.globalCompositeOperation='lighter';
   if(spec.field){
     const focus=targets.reduce((p,n)=>[p[0]+n.x/targets.length,p[1]+n.y/targets.length],[0,0]);
     const radius=(117+200*k)*(1-.23*phase(k,.88,1));
     for(let j=0;j<4;j++){
       const phi=j*pi/4+t*.00087;
       ring(c,...focus,radius,[cyan,blue,pink,ivory][j],3,.34,phi);
       for(let z=0;z<5;z++){
         const r=phi+t*.003+z*tau/5;
         const dx=cos(r)*radius,dy=sin(r)*radius*.34;
         star(c,focus[0]+cos(phi)*dx-sin(phi)*dy,focus[1]+sin(phi)*dx+cos(phi)*dy,11+k*8,cyan,r);
       }
     }
   }else for(const {x,y} of targets){
     // Last Chord keeps its own starburst and sound on every target.
     const r=(32+(215+69*(spec.encore?.power||0))*ease(k))*(1-.94*phase(k,.82,1))*(spec.burstScale??1);
     // Once the points converge the core covers them. Keep the coloured
     // rays and the impact star, without ten stacked glows in the centre.
     const collapsed=spec.lastChord&&age>=0;
     c.save();c.translate(x,y);
     if(!collapsed)glow(c,0,0,r*(spec.lastChord?.94:1.3),col,.45);
     c.rotate(k*3.4);
     for(let j=0;j<10;j++){
       c.rotate(tau/10);
       if(!collapsed){
         stroke(c,r,0,-r*cos(.6),r*sin(.6),j%2?ivory:col,2);
         star(c,r,0,19,col,k*3);
       }
       if(age>0)stroke(c,age*.39,0,age*(j%2?1.7:3),0,spec.encore?.tier===3?spectrum[j%8]:col,8*flash);
     }
     if(!collapsed)ring(c,0,0,r*1.07,gold,2);
     star(c,0,0,32+93*phase(k,.4,1),gold,-k*3.4);
     c.restore();
   }
   if(age>0){
     for(const p of targets)for(let i=0;i<12;i++){
       const a=i*2.4,d=(105+i%4*94)*ease(age/345);
       c.save();c.translate(p.x+d*cos(a),p.y+d*sin(a)+age*age*.00048);
       c.rotate(t*.007+i);c.fillStyle=i%3===0?ivory:col;
       c.beginPath();c.moveTo(0,-18);c.lineTo(6,10);c.lineTo(-6,8);c.fill();c.restore();
     }
   }
   c.restore();
 }
 function drawOpponent(c,p,t,contact){
   if(!p.cell?.img?.naturalWidth)return;
   const dt=t-contact,hit=dt>=0?1-phase(dt,0,265):0;
   c.save();c.translate(p.x+27*hit,p.y-6*hit);c.rotate(hit*.06);
   ink.opponent(c,p.cell,p.size);c.restore();
 }
 function callSheet(c,p,t,h,tall){
   const age=t-p.calls[0].at;
   if(age<=0)return;
   const colours=['#85f8ff','#ffe091','#ffa1ef'],names=p.live?['守り','ドロー','追撃']:['影の護り','選曲','声援'];
   const tone=['#d6d5ff','#ffadea','#ffe479'][p.heat];
   const x=tall?640:110,y=tall?h*.203:p.crown?107:123;
   c.save();c.translate(x,y);
   c.globalAlpha*=Math.min(clamp(age/55),clamp((p.ms-t)/100));
   // A short, cumulative readout – only the beats that actually resolved.
   const font=(n,bold=700)=>c.font=bold+' '+n+'px "Yu Gothic UI","Hiragino Sans",sans-serif';
   const plate=(w,h,col)=>{
     c.beginPath();c.moveTo(-w/2+8,-h/2);c.lineTo(w/2,-h/2);
     c.lineTo(w/2-8,h/2);c.lineTo(-w/2,h/2);c.closePath();
     c.fillStyle='#080822e8';c.fill();c.strokeStyle=col+'ac';c.lineWidth=tall?3:1;c.stroke();
   };
   c.textAlign='center';c.textBaseline='middle';
   const wide=tall?520:185;
   plate(wide,tall?73:34,tone);
   c.fillStyle=tone;font(tall?38:17,900);
   const heat=p.live?'シオン　熱狂 '+p.remaining+'/6':['シオン　熱狂 0','シオン　熱狂 1','シオン　熱狂 MAX'][p.heat];
   c.fillText(heat,0,1,wide*.8);
   if(p.heat===2)for(const d of [-1,1])star(c,d*wide*.45,0,tall?25:12,tone,t*.005);
   for(const [i,q] of p.calls.entries()){
     if(t<=q.at)continue;
     const col=colours[q.beat],rise=ease((t-q.at)/90);
     c.save();
     c.translate(tall?(i-(p.calls.length-1)*.5)*386:-24*(1-rise),tall?113+14*(1-rise):49+56*i);
     c.globalAlpha*=rise;
     plate(tall?376:185,tall?128:52,col);
     font(tall?43:19,900);c.fillStyle=col;
     c.fillText(names[q.beat],0,tall?-26:-10);
     const title=typeof cards!=='undefined'&&cards[q.pick]?.name;
     const result=q.beat===0?(q.limited?'上限に到達':'ブロック ＋'+q.gain):
       q.beat===1?(p.live?q.gain+'枚引く':q.pick?title||'手札に追加':'対象なし'):
       p.live?'威力 '+q.gain+(p.times>1?' × '+p.times:''):'次撃 ＋'+q.gain+(q.drawn?'　1枚引く':'');
     font(tall?36:15);c.fillStyle=ivory;c.fillText(result,0,tall?25:12,tall?334:163);
     c.restore();
   }
   c.restore();
 }
 // Illuminate a vaulted keyboard from the two wings towards the centre.
 // Keys are drawn in radial space, with accidentals on a raised second row.
 // Foil launched from the wings tumbles downstage after the one real hit.
 function foil(c,h,t,p){
   const {tier,sparks,power}=p.encore,age=t-p.first;
   if(age<0||age>620)return;
   const u=age/620,reach=Math.min(1040,h*.96);
   c.save();c.globalAlpha*=fade(age,0,620,126);
   for(let i=0;i<sparks*2;i++){
     const x=ease(u)*(63+Math.abs(sin(i*41.33))*720);
     const y=h*.757-reach*(u*(.8+1.49*Math.abs(sin(i*13.83)))*(.81+power*.44)-u*u*1.75);
     c.save();c.translate(i%2?x:1280-x,y);c.rotate(i+u*(3+i%6));
     c.scale(.21+.79*Math.abs(cos(i+u*13)),1);
     c.fillStyle=i%5===0?ivory:tier===3?spectrum[i%8]:i%3?gold:cyan;
     c.fillRect(-4,-9,8,12+i%14);c.restore();
   }
   c.restore();
 }
 // The 20+ solo fills the screen between Shion's call
 // and the projectile. Hold the whole instrument in view, including the
 // thumb above the neck. The five glints use the original 1672x941 art.
 const soloOpen=610,soloHold=46,soloScale=1.05;
 function soloCut(c,s,t,y,full=false){
   const {plan,solo,h}=s,hit=plan.first-510;
   const open=ease(phase(t,435,soloOpen)),shut=phase(t,hit+soloHold,hit+198)**2;
   if(!open||shut>=1)return;
   const amount=open*(1-shut);
   const strike=fade(t,hit-100,hit+166,92),wide=Math.min(soloScale,h/720);
   const zoom=wide*(1+.032*(1-open)+.026*phase(t,510,hit)+.014*strike);
   const span=360*zoom*amount,lean=12+84*(1-amount);
   const center=y+145*(1-open)+shut*80;
   const top=center-span,bottom=center+span;
   c.save();
   c.globalAlpha*=fade(t,435,hit+198,55);
   const border=c.createLinearGradient(0,0,1280,0);
   spectrum.forEach((col,i)=>border.addColorStop(i/(spectrum.length-1),col));
   c.save();
   if(!full){
     c.beginPath();c.moveTo(0,top+lean);c.lineTo(1280,top-lean);
     c.lineTo(1280,bottom-lean);c.lineTo(0,bottom+lean);c.closePath();c.clip();
   }
   c.translate(640,y);c.scale(zoom,zoom);
   // Fit wide phones without clipping the keys or stretching the art.
   if(zoom<1){
     c.fillStyle=dark;c.fillRect(-640/zoom,-360,1280/zoom,720);
     for(const d of [-1,1])stroke(c,d*640,-360,d*640,360,d<0?cyan:pink,9);
   }
   c.drawImage(solo,-640,-360,1280,720);
   c.globalCompositeOperation='lighter';
   if(strike>0){
     const tips=[[173,786],[309,849],[576,850],[713,792],[783,731]];
     for(const [i,[u,v]] of tips.entries()){
       const x=(u/1672-.5)*1280,b=(v/941-.5)*720;
       const a=strike*(.77+.23*cos(i-t*.026));
       glow(c,x,b,a*101,i%2?cyan:gold,.42);
       star(c,x,b,a*53,ivory,-.24);
     }
   }
   c.restore();
   c.save();c.shadowBlur=12;c.shadowColor=cyan;
   for(const v of [top,bottom]){
     stroke(c,0,v+lean,1280,v-lean,border,10);
     stroke(c,0,v+lean,1280,v-lean,ivory,2);
   }
   c.restore();c.restore();
 }
 // Only the position and the opacity of the shout change. Rasterize the
 // outlined lettering once for each of the two font sizes.
 const shouts=[];
 function shoutArt(tall){
   const i=tall?1:0;
   if(shouts[i])return shouts[i];
   const canvas=document.createElement('canvas');
   canvas.width=720;canvas.height=192;
   const c=canvas.getContext('2d',{willReadFrequently:true});
   c.translate(360,141);
   c.shadowBlur=17;c.shadowColor=pink;
   c.font='italic 900 '+(tall?96:79)+'px "Yu Gothic UI","Hiragino Sans",sans-serif';
   c.textAlign='center';c.strokeStyle='#3c104e';c.lineWidth=13;c.lineJoin='round';
   c.strokeText('アンコール！',0,0);c.fillStyle=ivory;c.fillText('アンコール！',0,0);
   return shouts[i]=canvas;
 }
 // Rasterize the call and title while the button is ready. Cache just one
 // title. A change of energy, screen shape or colour rebuilds it on demand.
 const chordBanner={};
 const chordLabel=(paid,info)=>info?.charge?'本奏 '+info.charge+'回　全体 '+info.damage+(info.follow?' ＋ '+info.follow:''):'全消費　'+paid+' × 2 ＝ '+paid*2;
 function prepareChord(title,paid,tall,info){
   shoutArt(tall);
   bannerArt(chordBanner,title,chordLabel(paid,info),encoreFor(paid,info?.charge).accent,tall);
 }
 function encore(c,s,t,y,tall){
   const {plan:p,cuts,h}=s;
   // Shion calls from the audience, Kanade answers. The audience lights
   // converge on a single contact, even when more enemies are on stage.
   const solo=p.encore.cutIn&&s.solo?.naturalWidth;
   const stacked=solo&&tall;
   const shionY=stacked?Math.max(216,h*.5-575):y-118;
   if(solo&&t>435&&t<p.first-312){
     const shade=fade(t,435,p.first-312,125);
     c.save();c.fillStyle='rgba(4,4,24,'+(.55*shade)+')';c.fillRect(0,0,1280,h);c.restore();
   }
   portrait(c,cuts,t/(stacked?1050:solo?552:650),1,shionY,372,-58,true);
   if(!solo)portrait(c,cuts,(t-418)/588,0,y+95,310,41);
   if(p.encore.tier>=2)foil(c,h,t,p);
   const shout=fade(t,55,stacked?1005:solo?556:687,91);
   if(shout>0){
     c.save();c.translate(640+40*(1-ease(t/288)),shionY+171);c.rotate(-.07);
     c.globalAlpha*=shout;c.scale(1+.17*p.encore.power,1+.17*p.encore.power);
     if(p.encore.tier){
       for(const d of [-1,1])for(let i=0;i<3;i++){
         const x=d*((tall?300:254)+i*23);
         const v=-45+(i-1)*39;
         star(c,x,v,12+11*Math.abs(sin(i+t*.008)),p.encore.tier===3?spectrum[2*i]:gold,t*.003+i);
       }
     }
     c.drawImage(shoutArt(tall),-360,-141);c.restore();
   }
   const label=chordLabel(p.paid,p.live?p:null);
   const top=tall?h*.422:Math.min(h*.24,Math.max(82,h*.758-s.from.size*1.38-64));
   banner(c,p.title,label,phase(t,solo?1060:835,p.first+398),top,p.encore.accent,tall,chordBanner);
   if(solo)soloCut(c,s,t,stacked?shionY+575:h*.5);
 }
 function render(c,s,t){
   const {plan:p,from:f,units,poses,cuts,venue,h}=s;
   // During the opaque hold the art can cover the whole stage, including
   // the edges behind the slanted border. Tall screens still show the band.
   if(p.encore?.cutIn&&s.solo?.naturalWidth&&h<=720*soloScale&&t>=soloOpen&&t<=p.first-510+soloHold){
     soloCut(c,s,t,h*.5,true);
     return;
   }
   const e=fade(t,0,p.ms,100),dt=t-p.first;
   const col=p.encore?.accent??(p.crown?(p.field?cyan:gold):p.prelude?pink:cyan);
   const targets=s.targets??=units.filter(u=>p.contacts.some(k=>k.i===u.i));
   const floor=h*.758,shift=p.crown?fade(t,210,p.ms-10,290):0;
   const onStage=shift&&targets.length&&targets.every(u=>u.cell?.img?.naturalWidth);
   const aim=onStage?targets.map(u=>({...u,y:mix(u.y,floor-u.size*.5,shift)})):targets;
   const reducedHeight=Math.min(780,h);
   const y=Math.max(reducedHeight/2,Math.min(h-reducedHeight/2,f.y));
   const step=phase(t,0,p.ms);
   const tall=h>1400;
   if(shift){
     c.save();c.globalAlpha=shift*(onStage?1:.48);
     if(!s.backdrop?.draw(t,col,c.globalAlpha)){
       if(s.live&&!s.lightLayer)s.lightLayer=lightSurface(h);
       if(p.lastChord&&s.lightLayer){
         // Without a worker, draw the complete backdrop into the same
         // bounded surface. Reuse it between lighting ticks.
         const tick=stageTick(t);
         if(s.stageTick!==tick){
           liveStage(s.lightLayer,{venue,h,plan:p},t,col);
           s.stageTick=tick;
         }
         c.drawImage(s.lightLayer.canvas,0,0,1280,h);
       }else liveStage(c,s,t,col);
     }
     if(onStage)for(const u of aim)drawOpponent(c,u,t,p.first);
     c.restore();
     if(aim.length)constellation(c,p,t,aim);
   }else if(p.large||p.prelude||p.power){
     s.backdrop?.draw(t,col,0);
     c.save();c.fillStyle='#090620';c.globalAlpha=e*(p.large?.34:.14);
     c.fillRect(0,0,1280,h);c.restore();
   }
   const height=f.size*(p.crown?1.09:1),x=Math.max(height*.645,f.x+height*.054);
   const base=mix(f.y+height*.455,floor,onStage?shift:0);
   if(p.large||p.power||p.prelude)piano(c,x,base-20,height*.89,t,e*.82,col,true);
   bars(c,x,base-5,height*1.65,height*(p.large?.6:.32),t,col,e);
   if(p.calls.length)accents(c,s,x,base,height,t,false);
   const source=poses?.naturalWidth?pair(c,poses,x,base,height,t,dt,p.level,p.count,!p.attack,s):
     {x:f.x+height*.14,y:f.y};
   if((p.type==='guard'||p.power)&&!p.calls.some(q=>q.beat===0&&!q.limited))shield(c,x,base,height,t,e);
   if(p.calls.length)accents(c,s,x,base,height,t,true);
   if(!p.attack){
     c.save();c.globalCompositeOperation='lighter';c.globalAlpha*=e;
     for(let j=0;j<14;j++){
       const a=t*.004+j*2.399,offset=height*(j%3===0?.55:.43);
       star(c,x+cos(a)*offset,base-height*((j*.137+step)%1),8+j%7,j%2?cyan:pink,a);
     }
     c.restore();
   }
   for(const k of p.contacts){
     const u=aim.find(u=>u.i===k.i);
     if(!u)continue;
     if(p.lastChord&&k.n)chordAccent(c,u,t-k.delay,p,k.n);
     else wave(c,source,u,t-k.delay,p,k.n);
   }
   if(p.lastChord){
     // All enemies are struck on the same downbeat. The spectrum is one
     // expanding wave around the group, independent of the enemy count.
     if(p.encore.tier>=2&&aim.length&&dt>0&&dt<424){
       let x=0,y=0;
       for(const u of aim){x+=u.x;y+=u.y}
       chordRing(c,x/aim.length,y/aim.length,dt,p.encore);
     }
     encore(c,s,t,y,tall);
   }else if(p.crown){
     portrait(c,cuts,t/510,0,y-156,303,49);
     portrait(c,cuts,(t-172)/545,1,y+152,320,-46,true);
     const band=Math.min(560,h*.72);
     if(p.duet&&s.duetArt?.naturalWidth)portrait(c,s.duetArt,(t-515)/730,4,y,band,28);
     else portrait(c,cuts,(t-574)/415,2,y,262,-54);
     const label=(p.live?'本奏':p.level+'コスト')+'　／　'+(p.duet?'二人の合唱':p.field?'全体':'独奏');
     const titleY=p.duet?Math.min(h-75,y+band/2+90):tall?h*.39:h*.888;
     banner(c,p.title,label,phase(t,477,1435),titleY,col,tall);
   }else if(p.cut){
     const idx=p.prelude?1:p.power?2:p.level>=8?3:0;
     const band=p.prelude?146:p.large?174:132;
     const pos=Math.max(band*.5+17,Math.min(f.y-height*.72-band*.5,y-reducedHeight*.34));
     portrait(c,cuts,t/(p.power?312:p.first-65),idx,pos,band,36,idx===1);
   }
   if(p.calls.length&&!s.ally)callSheet(c,p,t,h,tall);
 }
 function play(events,selector,card,actor,ally=false){
   const last=events.find(e=>e[2]==='concertBeat'||e[2]==='concertFinal')?.[3]||actor.concert?.last;
   const plan=score(card,last,events);
   if(ally&&(plan.crown||plan.cut||plan.encore?.cutIn))return null;
   const root=main.querySelector(selector);
   if(!root?.querySelector('.lcStage'))return null;
   const rect=main.getBoundingClientRect(),scale=rect.width/1280;
   if(!(scale>0))return null;
   const point=el=>{
     const b=el.querySelector('.sprite').getBoundingClientRect();
     return {size:b.height/scale,x:(b.left+b.width*.5-rect.left)/scale,y:(b.top+b.height*.53-rect.top)/scale};
   };
   const from=point(root),units=[...main.querySelectorAll('.foe')].map(el=>{
     const u={...point(el),i:Number(el.id.slice(4))};
     if(plan.crown)u.cell=ink.enemyCell(u);
     return u;
   });
   const flight={card:plan,impact:plan.impact,delays:plan.delays,lances:new Set(),throws:[],hits:[],piercing:false};
   const targets=units.filter(u=>plan.contacts.some(k=>k.i===u.i));
   if(plan.crown)flight.stageHitY=i=>{
     const target=targets.find(u=>u.i===i);
     return target&&targets.every(u=>u.cell?.img?.naturalWidth)?
       rect.top+rect.height*.758-target.size*scale*.56:null;
   };
   const get=battleArt.texture||battleArt.image;
   const poses=get(stageFiles[0]),shion=get(stageFiles[3]);
   const cuts=plan.cut?get(stageFiles[1]):null,venue=plan.crown?get(stageFiles[2]):null;
   const solo=plan.encore?.cutIn?get(plan.encore.cutIn):null;
   const duetArt=plan.duet?get('concert/limit-duet.webp'):null;
   const canvas=document.createElement('canvas');
   const h=rect.height/scale;
   // Bound the full-stage passes separately. The combination of many
   // additive lights, text masks and moving clip paths can reset the GPU
   // context on some drivers, particularly in a tall viewport.
   // On a tall field a short prelude can finish before a cold GPU has
   // rasterised the first set of glows. Bound its 2D surface too, keeping
   // the resolution of full performances and power cut-ins unchanged.
   const tallAction=h>1400&&(plan.prelude||!plan.cut);
   const limit=plan.crown?Math.min(.8,Math.sqrt(800000/(1280*h))):
     tallAction?Math.min(1,Math.sqrt(1050000/(1280*h))):Math.min(1,1920/h);
   const resolution=battleArt.sizeEffect(canvas,rect,h,limit);
   const s={from,units,targets,h,plan,poses,cuts,venue,shion,solo,duetArt,ally:root.classList.contains('ally')};
   canvas.dataset.card=card.id;canvas.dataset.live=plan.type;
   canvas.setAttribute('aria-hidden','true');
   canvas.style.cssText='position:fixed;pointer-events:none;left:'+rect.left+'px;top:'+rect.top+'px;width:'+rect.width+'px;height:'+rect.height+'px;z-index:'+(plan.crown?89:8);
   document.querySelector('#effects').prepend(canvas);
   // A prelude draws the keys, cut-in, call sheet and new hand together.
   // Keep those short 2D passes off the GPU's cold shader compilation path.
   const c=canvas.getContext('2d',plan.crown||plan.prelude||tallAction?{willReadFrequently:true}:undefined),start=performance.now();
   if(!c){canvas.remove();return flight}
   c.scale(resolution,resolution);
   if(plan.crown){s.live=true;s.backdrop=mountBackdrop(canvas,s)}
   let hidden,raf,previous,samples=0,lateFrames=0;
   // Timers that settle a victory may fire while animation frames are throttled.
   let cutoff=setTimeout(finish,plan.ms/effectSpeed());
   function finish(){
     const left=(flight.fxStart??start)+plan.ms/effectSpeed()-performance.now();
     if(left>1)cutoff=setTimeout(finish,left);
     else close();
   }
   // render() replaces battle markup after a card. Refresh the cached
   // sprite if it was detached so the idle art never doubles up in co-op.
   function close(){
     clearTimeout(cutoff);
     cancelAnimationFrame(raf);
     hidden?.classList.remove('lcPerforming');
     s.backdrop?.close();
     canvas.remove();
   }
   function frame(now){
     const t=Math.max(0,(now-(flight.fxStart??start))*effectSpeed());
     const sprite=hidden?.isConnected?hidden:main.querySelector(selector+' .lcStage');
     if(t>plan.ms||!motion||!canvas.isConnected||!sprite)return close();
     try{
       if(last?.pick&&!s.pickTo&&!plan.crown&&!s.ally){
         const card=main.querySelector('.hand .lcChosen')?.closest('.card');
         if(card){
           const box=card.getBoundingClientRect();
           s.pickTo={x:(box.left+box.width*.5-rect.left)/scale,y:(box.top+box.height*.24-rect.top)/scale};
         }
       }
       if(poses.naturalWidth&&hidden!==sprite){
         hidden?.classList.remove('lcPerforming');hidden=sprite;hidden.classList.add('lcPerforming');
       }
       // Downscale at most once per performance, after three late frames
       // in six. Use wall time so double speed does not trigger this.
       if(plan.lastChord&&lateFrames<3&&t<plan.ms-400){
         if(previous!=null){
           if(now-previous>24)lateFrames++;
           if(lateFrames===3){
             // Resizing resets the transform. Redraw on this same frame.
             const reduced=battleArt.sizeEffect(canvas,rect,h,Math.min(.6,Math.sqrt(410000/(1280*h))));
             c.setTransform(reduced,0,0,reduced,0,0);
           }else if(++samples===6)samples=lateFrames=0;
         }
         previous=now;
       }
       c.clearRect(0,0,1280,h);
       c.save();render(c,s,t);c.restore();
       raf=requestAnimationFrame(frame);
     }catch(error){close();console.error('ライブ演出の描画エラー',error)}
   }
   raf=requestAnimationFrame(frame);
   return flight;
 }
 // Seven rising costs, not seven cards added to the deck. All timing is
 // read from finale.timeline so a seek, a skip and fast mode stay identical.
 function ending(art,clock,hits){
   const [poses,cuts,venue]=stageFiles.map(file=>art[file]);
   const points=clock.attacks.map(t=>Math.round((t-clock.start)*1000));
   const length=Math.round((clock.reply-clock.start)*1000);
   const ready=()=>[art.boss,poses,cuts,venue].every(img=>img?.naturalWidth);
   function draw(c,t,narrow,back){
     const blend=fade(t,0,length,400);
     if(blend<1)back();
     if(!blend)return;
     c.save();c.setTransform(c.canvas.width/1280,0,0,c.canvas.height/720,0,0);
     const count=points.filter(at=>at<=t).length;
     const active=points.findIndex(at=>t<at+160),i=active<0?6:active;
     const dt=t-points[i],last=count?t-points[count-1]:2000;
     const force=count/7,shake=(count===7?15:5)*(1-clamp(last/189));
     const x=narrow?421:348,target=narrow?895:971;
     const col=count>=6?gold:count%2?cyan:pink;
     c.globalAlpha=blend;c.translate(640+cos(t*.087)*shake,360+sin(t*.063)*shake);
     const zoom=1.015+.035*phase(t,900,4260)+.08*fade(t,4280,5380,450);
     c.scale(zoom,zoom);c.translate(-640,-360);
     stage(c,venue,720,t,force,col);
     const lead={x:target,y:346};
     const attack={large:i>1,level:i+3,crown:i===6,field:false,first:points[6],type:['prelude','pulse','lightning','moon','rain','spiral','nova'][i]};
     const h=357,w=art.boss.naturalWidth/3,b=art.boss.naturalHeight/2;
     const hurt=1-phase(last,40,310),pos=target+45*hurt;
     c.save();c.translate(pos,565);c.rotate(.065*hurt);
     c.drawImage(art.boss,1,1,w-2,b-2,-h*w/b/2,-h,h*w/b,h);
     c.restore();
     if(i===6)constellation(c,attack,t,[lead]);
     piano(c,x,555,231+56*force,t,.74,cyan,true);
     const source=pair(c,poses,x,553,375,t,dt,i+3,3);
     if(dt<380)wave(c,source,lead,dt,attack,i);
     // The previous impact can overlap the next launch in the accelerando.
     if(count&&i===count&&last<410)blast(c,target,346,last,140,col);
     if(count&&last<635){
       const a=phase(last,0,635);
       c.save();c.globalAlpha*=1-a*a;
       c.translate(target-18,242-96*a);c.rotate(-.085);
       c.font='italic bold '+(count===7?86:57)+'px Georgia,serif';c.textAlign='center';
       c.lineJoin='round';c.lineWidth=10;c.strokeStyle=dark;c.strokeText(hits[count-1],0,0);
       c.fillStyle=ivory;c.fillText(hits[count-1],0,0);c.restore();
     }
     c.restore();
     c.save();c.setTransform(c.canvas.width/1280,0,0,c.canvas.height/720,0,0);
     portrait(c,cuts,t/900,0,213,284,45);
     portrait(c,cuts,(t-247)/867,1,496,283,-42,true);
     portrait(c,cuts,(t-867)/629,2,348,268,51);
     banner(c,'熱狂ライブ','奏　＆　シオン',phase(t,160,1520),367,cyan);
     if(t>1330&&t<length-180){
       c.save();c.globalAlpha=fade(t,1330,length-180,211);
       for(let j=0;j<7;j++){
         const bx=640+(j-3)*78,by=621,done=count>j,next=count===j;
         const light=[cyan,cyan,pink,cyan,pink,cyan,gold][j];
         c.save();c.translate(bx,by);c.transform(1,0,-.14,1,0,0);
         c.fillStyle=done?light:dark+'eb';c.strokeStyle=next?ivory:light;
         c.lineWidth=next?4:1.7;
         if(next){c.shadowColor=light;c.shadowBlur=18}
         c.fillRect(-34,-24,68,48);c.strokeRect(-34,-24,68,48);
         c.font='bold 32px Georgia,serif';c.textAlign='center';c.fillStyle=done?dark:ivory;
         c.fillText(j+3,0,11);c.restore();
       }
       c.restore();
     }
     portrait(c,cuts,(t-4330)/665,3,338,357,53);
     banner(c,'砕星の終楽章','9　／　最後の一音',phase(t,4320,5510),516,gold);
     c.restore();
   }
   return {draw,ready};
 }
 return {files,endingFiles:[...stageFiles,'concert/gravity.png'],encoreFor,prepareChord,score,render,play,reaction,ending};
})();
if(typeof module!=='undefined')module.exports=concertFX;

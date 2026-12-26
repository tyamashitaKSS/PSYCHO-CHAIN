'use strict';
// Elias & Mira. A thread runs through a small reliquary, on the same clock as
// the hit, the discard queue and the sound. No combat logic or random rolls.
const eliasStyle=(()=>{
 const {sin,cos,PI:pi}=Math,tau=pi*2;
 const mix=(a,b,u)=>a+(b-a)*u;
 const clamp=x=>Math.max(0,Math.min(1,x));
 const part=(t,a,b)=>clamp((t-a)/(b-a));
 const smooth=x=>x*x*(3-2*x);
 const fade=(t,a,b,c,d)=>smooth(part(t,a,b))*(1-smooth(part(t,c,d)));
 const mint='#98f3cf',gold='#f0cd89',ivory='#fff3d2',rose='#ec9289',ink='#081717';
 // Duration, turning point, and head start before an existing trigger sequence.
 const rites={
   18:['gate',860,360,mint],    19:['waltz',840,530,rose,260],
   44:['study',780,335,mint],   12:['pact',830,425,gold],
   29:['return',820,490,mint,320],49:['stitch',820,380,gold],
   38:['heart',910,285,mint],   47:['vigil',800,375,gold,375],
   50:['shade',700,345,mint],   9:['march',780,340,mint],
   53:['names',840,395,gold],   54:['armor',840,400,mint],
   55:['coin',820,370,gold],    56:['parting',1280,605,rose]
 };
 function select(card,events=[]){
   if(card?.owner!=='elias'||card.rarity!=='rare'||!rites[card.el])return null;
   const [kind,duration,at,color,head=0]=rites[card.el];
   // The painting itself carries the echo caption. Keep the discard chain
   // behind it without replaying another card over the same illustration.
   const echo=kind==='return'&&events.some(e=>e[2]==='echo');
   const ms=echo?1060:duration;
   const candles=kind==='vigil'?Math.min(5,events.find(e=>e[2]==='elMill')?.[3].length||0):0;
   const lead=echo?ms-150:head||(events.some(e=>e[2]==='doll'||e[2]==='elMill')?385:0);
   const sounds=kind==='heart'?[['elPulse',at,.74],['elPulse',at+190,.58]]:
     kind==='parting'?[['elGlass',95,.56],['elSnip',at,.84]]:
     kind==='stitch'?[['elSnip',225,1.14],['elGlass',460,.82]]:
     kind==='shade'?[['elPulse',at,.52]]:
     kind==='return'?[['elSnip',at-175,.91]]:
     kind==='coin'?[['elPulse',175,1.12],['elGlass',at,.92]]:
     [['elGlass',Math.min(190,at-155),color===gold?.75:color===rose?.63:.68]];
   return {elias:true,id:card.id,base:card.base||card.id,title:card.name,kind,ms,at,color,lead,sounds,echo,candles};
 }
 function token(root,id,s){
   const el=root.querySelector('[data-power="'+id+'"]');
   if(!el)return;
   const a=el.animate([{opacity:.45},{filter:'brightness(1.35) drop-shadow(0 0 4px '+s.color+')',offset:.4},{filter:'none'}],
     {duration:340,delay:s.at,fill:'backwards'});
   a.playbackRate=effectSpeed();
 }
 // Sample the actual SVG paths after the pose is bound, including the extra
 // portrait layout for stage V. These points are expressed in canvas units.
 function wires(pair,rect,scale){
   if(!pair||pair.classList.contains('elSevered'))return [];
   const scene=[...pair.querySelectorAll('.elScene')].find(n=>getComputedStyle(n).visibility==='visible');
   if(!scene)return [];
   return [...scene.querySelectorAll('.elThread')].map(path=>{
     const matrix=path.getScreenCTM(),length=path.getTotalLength();
     const points=[0,.5,1].map(u=>{
       const p=path.getPointAtLength(length*u).matrixTransform(matrix);
       return [(p.x-rect.left)/scale,(p.y-rect.top)/scale];
     });
     const [[x,y],[m,n],[a,b]]=points;
     return u=>[mix(x,a,u)+4*u*(1-u)*(m-(x+a)/2),mix(y,b,u)+4*u*(1-u)*(n-(y+b)/2)];
   });
 }
 function parting(pair,memory,s){
   // Strength has already gone to Elias. Hold the previous form until the
   // strings part, then cross-fade to the real, severed sprite and label.
   const present=pair.querySelector('svg');
   memory.classList.add('elMemory');
   memory.querySelector('.elStrength')?.remove();
   memory.setAttribute('aria-hidden','true');
   pair.prepend(memory);
   const speed=effectSpeed();
   const run=(el,frames,delay,duration,fill='both')=>{
     const a=el.animate(frames,{duration,delay,fill,easing:'ease-in-out'});
     a.playbackRate=speed;
     return a;
   };
   run(present,[{opacity:0},{opacity:1}],s.at+215,370,'backwards');
   const dissolve=run(memory.querySelector('svg'),[{opacity:1},{opacity:0}],s.at+170,390);
   dissolve.onfinish=dissolve.oncancel=()=>memory.remove();
   for(const el of memory.querySelectorAll('.elWires'))run(el,[{opacity:1},{opacity:0}],s.at-30,30);
   for(const el of memory.querySelectorAll('.elMira'))run(el,[{opacity:1},{opacity:.36,filter:'grayscale(1)',translate:'0 3%'}],s.at,390);
 }
 function live(s,selector,events,units,flight,rect){
   const before=main.querySelector(selector+' .elPair'),scale=rect.width/1280;
   const memory=s.kind==='parting'&&before&&!before.classList.contains('elSevered')?before.cloneNode(true):null;
   if(s.kind==='parting'&&!memory)s.sounds=s.sounds.slice(0,1);
   const field=main.querySelector('.field').getBoundingClientRect();
   const top=(field.top-rect.top)/scale,h=field.height/scale;
   const box=before?.getBoundingClientRect()||field;
   const hero=(box.left+box.width*.5-rect.left)/scale,center=(box.top+box.height*.43-rect.top)/scale;
   const tall=h>760,coop=document.body.classList.contains('partyBattle');
   const nearest=Math.min(1280,...units.map(u=>u.x));
   const k=Math.min(tall?2.05:1.05,h/(tall?810:378))*(coop?.78:1);
   const x=tall?640:Math.min(900,Math.max(310,hero+Math.min(245,Math.max(156,(nearest-hero)*.54))));
   const y=tall?top+Math.max(138*k,Math.min(h*.215,center-top-222*k)):top+h*.333;
   const sheet=battleArt.image('elias/cards-atlas.webp'),cell=seals.eliasCell(s.base);
   const scene={s,sheet,cell,x,y,k,hero,center,top,h,units,flight,coop,tall,paths:[],targets:[]};
   flight.card=s;
   // Never retime the embedded hits of Mira, a burial, or a relic.
   for(const ev of events){
     if(ev[2]==='doll'||ev[2]==='burial')break;
     if(s.kind==='return'&&ev[0]>=0&&ev[2]==='hit'&&ev[4]!=='lightning'){
       const target=units.find(u=>u.i===ev[0]);
       if(target)scene.targets.push(target);
       flight.delays.set(ev,s.at);
       flight.impact=s.at;
       break;
     }
     if(s.kind==='parting'&&ev[2]==='strength'&&ev[0]===-1)flight.delays.set(ev,s.at+132);
   }
   s.bindSprite=pair=>{
     if(!pair)return;
     if(memory&&pair.classList.contains('elSevered')){
       parting(pair,memory,s);
       scene.paths=wires(memory,rect,scale);
     }else{
       if(memory){
         // In party replay the old DOM remains in place until the next paint.
         const a=pair.querySelector('.el-normal .elWires')?.animate([{opacity:1},{opacity:0}],{delay:s.at-40,duration:40,fill:'forwards'});
         if(a)a.playbackRate=effectSpeed();
       }
       if(!['parting','shade'].includes(s.kind))eliasUI.pose(pair,'charge',Math.min(s.ms-60,s.lead||s.ms));
       scene.paths=wires(pair,rect,scale);
     }
   };
   return (c,t)=>{
     if(t<s.ms)draw(c,scene,t);
     if(s.kind==='waltz')waltz(c,scene,t);
     for(const hit of flight.hits){
       if(hit.lightning)continue;
       if(s.kind==='return'&&hit.delay===s.at&&!hit.eliteColor&&!hit.sealColor){
         const target=scene.targets[0],p=part(t,s.at,s.at+287);
         if(target&&p>0&&p<1)alpha(c,(1-p)**1.4,()=>{
           const {x,y}=target;
           yatoStyle.ink.ring(c,x,y,(17+36*p)*k,mint,1.8*k,.38,-.88);
           yatoStyle.ink.star(c,x,y,(34+24*p)*k,ivory,.72);
         });
       }else hitFX.draw(c,hit,units,t);
     }
   };
 }
 function alpha(c,a,paint){
   if(a<=0)return;
   c.save();c.globalAlpha*=a;paint();c.restore();
 }
 function line(c,points,color,width=1){
   c.beginPath();c.moveTo(...points[0]);
   for(let i=1;i<points.length;i++)c.lineTo(...points[i]);
   c.strokeStyle=color;c.lineWidth=width;c.stroke();
 }
 function curve(c,fn,start,end,color,width){
   if(end<=start)return;
   c.beginPath();c.moveTo(...fn(start));
   for(let i=1;i<=22;i++)c.lineTo(...fn(mix(start,end,i/22)));
   c.strokeStyle=color;c.lineWidth=width;c.stroke();
 }
 function gem(c,x,y,r,color=gold){
   c.beginPath();c.moveTo(x,y-r);c.lineTo(x+r*.58,y);c.lineTo(x,y+r);c.lineTo(x-r*.58,y);c.closePath();
   c.fillStyle=color;c.fill();
 }
 function drop(c,x,y,r,a,color){
   c.save();c.translate(x,y);c.rotate(a);
   c.beginPath();c.moveTo(0,-r);c.bezierCurveTo(3*r/4,0,r*.54,r,0,r);
   c.bezierCurveTo(-r*.54,r,-r*.75,0,0,-r);c.fillStyle=color;c.fill();c.restore();
 }
 function light(c,x,y,r,color=mint){
   const {glow}=yatoStyle.ink;
   glow(c,x,y,r,color,.5);glow(c,x,y,r*.38,color);
   gem(c,x,y,Math.max(2,r*.28),ivory);
 }
 function silk(c,fn,u,color,width=1.35,tail=.35){
   const a=clamp(u-tail),b=clamp(u);
   if(b<=a)return;
   curve(c,fn,a,b,color,width);
   light(c,...fn(b),12*width,color);
 }
 function petal(c,x,y,r,a){
   c.save();c.translate(x,y);c.rotate(a);c.scale(.7+.3*sin(a*2),1);
   c.beginPath();c.moveTo(0,r);c.bezierCurveTo(-r,r*.12,-r,-r*.8,0,-r*.6);
   c.bezierCurveTo(r*.9,-r,r*.52,r*.25,0,r);
   c.fillStyle='#a72f48';c.fill();c.strokeStyle='#f39990';c.lineWidth=.85;c.stroke();
   c.restore();
 }
 // Hand-cut lancet with a gilded rim. The wide lens only appears on 愛の終焉.
 function outline(c,kind,r){
   c.beginPath();
   if(kind==='parting')c.ellipse(0,0,r*1.6,r*.91,-.06,0,tau);
   else if(['heart','coin','waltz','study'].includes(kind))c.arc(0,0,r,0,tau);
   else{
     c.moveTo(0,-r*1.23);
     for(const d of [1,-1]){
       if(d<0)c.moveTo(0,-r*1.23);
       c.bezierCurveTo(d*r*.27,-r*1.05,d*r,-r*.77,d*r,0);
       c.lineTo(d*r,r*.47);c.quadraticCurveTo(d*r*.85,r*.85,0,r*.94);
     }
   }
 }
 function border(c,s,u){
   const {kind,color}=s;
   for(const [r,w,col] of [[78,3,ink],[78,1.4,gold],[74,1,'#ffeac9'],[83,.8,'#b99966']]){
     outline(c,kind,r);c.strokeStyle=col;c.lineWidth=w;c.stroke();
   }
   const side=kind==='parting'?133:83;
   for(const d of [-1,1]){
     const x=d*side;
     c.save();c.translate(x,0);c.scale(d,1);
     line(c,[[0,-35],[6,-10],[14,0],[6,10],[0,35]],gold,1);
     gem(c,5,0,8,ink);gem(c,5,0,5,color);
     for(let i=0;i<3;i++){
       const y=15+i*10;
       drop(c,7+i*3,-y,6-i,.48,gold);
       drop(c,7+i*3,y,6-i,-.48,gold);
     }
     c.restore();
     alpha(c,.4,()=>curve(c,v=>[d*(side+19+v*65),sin(pi*v)*8*sin(u*3)],0,1,gold,.9));
   }
 }
 function portrait(c,scene,t,u){
   const {s,sheet,cell}=scene,{kind}=s;
   const {glow}=yatoStyle.ink;
   c.save();outline(c,kind,77);c.clip();
   c.fillStyle=ink;c.fillRect(-146,-102,292,200);
   // The atlas may still be decoding on a low-data connection.
   if(sheet?.naturalWidth&&cell!=null){
     const w=sheet.naturalWidth/6,h=sheet.naturalHeight/10;
     const size=kind==='parting'?276:['coin','heart','study','waltz'].includes(kind)?220:262;
     const height=size*h/w;
     const focus={parting:.37,waltz:.465,heart:.49,march:.39,armor:.42}[kind]??.52;
     c.drawImage(sheet,w*(cell%6)+.5,h*Math.floor(cell/6)+.5,w-1,h-1,-size/2,-height*focus,size,height);
     if(kind==='armor'||kind==='march'){
       const edge=-height*focus;
       const veil=c.createLinearGradient(0,edge,0,edge+16);
       veil.addColorStop(0,ink);veil.addColorStop(1,ink+'00');
       c.fillStyle=veil;c.fillRect(-80,edge-1,160,18);
     }
   }else{
     glow(c,0,0,85,s.color,.5);
     for(const d of [-1,1])curve(c,v=>[d*34*sin(tau*v),-56+112*v],0,1,gold,2);
     light(c,0,0,30);
   }
   const shade=c.createRadialGradient(0,-8,21,0,0,kind==='parting'?124:88);
   shade.addColorStop(0,'#03161300');shade.addColorStop(.7,'#05141839');shade.addColorStop(1,'#031114cc');
   c.fillStyle=shade;c.fillRect(-146,-102,292,202);
   if(kind==='gate'){
     const gap=78*smooth(part(t,40,410));
     for(const d of [-1,1]){
       c.save();c.scale(d,1);c.translate(gap,0);
       c.fillStyle='#0e2225';c.fillRect(0,-100,80,195);
       for(let i=0;i<5;i++)line(c,[[4+i*16,-97],[4+i*16,76]],gold,1.2);
       line(c,[[3,-18],[35,-61],[67,-18],[35,27],[3,-18]],gold,1);
       gem(c,8,0,6);c.restore();
     }
     glow(c,0,0,95,ivory,.32*sin(pi*part(t,120,580)));
   }
   if(kind==='parting'&&scene.paths.length){
     // A single hairline opens between their faces as the real strings fall.
     const cut=smooth(part(t,s.at-30,s.at+174));
     const seam=v=>[mix(-28,22,v)+2*sin(9*v),mix(-76,77,v)];
     if(cut){
       curve(c,seam,0,cut,ink,1.4+cut*3);
       curve(c,seam,0,cut,'#efb19d',.95);
       if(cut<1)light(c,...seam(cut),14,rose);
     }
   }
   if(kind==='shade'){
     c.fillStyle='rgba(4,18,20,'+(.85*smooth(part(t,290,590)))+')';c.fillRect(-85,-99,170,195);
   }
   if(kind==='coin'){
     const v=part(t,115,620),x=mix(-110,115,v);
     c.rotate(.52);const glint=c.createLinearGradient(x-28,0,x+28,0);
     glint.addColorStop(0,'#fff6ca00');glint.addColorStop(.5,'#fff7cc98');glint.addColorStop(1,'#fff6ca00');
     c.fillStyle=glint;c.fillRect(x-28,-100,56,200);
   }
   c.restore();
   border(c,s,u);
 }
 // Fine marks outside the frame move independently of the painting.
 function tracery(c,scene,t,u){
   const {s}=scene,{kind,color,at}=s;
   const {ring,glow}=yatoStyle.ink;
   const open=smooth(part(t,65,at+98));
   if(kind==='heart'){
     const pulse=v=>fade(t,v-80,v,v+14,v+156);
     const beat=pulse(at)+pulse(at+190);
     glow(c,0,12,53,mint,beat*.57);
     for(const v of [at,at+190]){
       const a=part(t,v-48,v+255);
       alpha(c,sin(pi*a),()=>{
         ring(c,0,0,83+a*39,mint,1.9-a);
         for(const d of [-1,1])curve(c,p=>[d*(102+p*98),-34*beat*Math.sin(p*4*pi)*sin(pi*p)**6],0,1,mint,1.4);
       });
     }
   }else if(kind==='study'||kind==='coin'){
     c.save();c.rotate((kind==='coin'?1:-1)*u*.86);
     const n=kind==='coin'?40:12;
     for(let i=0;i<n;i++){
       c.rotate(tau/n);
       if(i%4===0)gem(c,0,-94,5,color);
       else line(c,[[0,-89],[0,-95]],gold,1.35);
     }
     if(kind==='study'){
       for(const d of [-1,1]){
         ring(c,0,0,132,color,1,.68,d*.6);
         light(c,132*cos(4*u+d),89*sin(4*u+d),11,color);
       }
     }
     c.restore();
   }else if(kind==='pact'){
     const signature=v=>[150*v-81+11*sin(v*32),43+sin(v*32)*(v<.38?17:5)-v*19];
     curve(c,signature,0,open,ink,3.3);curve(c,signature,0,open,gold,1.6);
     light(c,...signature(open),13*(1-part(t,510,660)),gold);
     alpha(c,part(t,435,525),()=>{
       c.translate(65,40);
       c.fillStyle='#772638';c.beginPath();c.arc(0,0,18,0,tau);c.fill();
       ring(c,0,0,16,gold,1.5);ring(c,0,0,13,gold,.7);
       line(c,[[-9,-5],[-7,5],[7,5],[9,-5],[4,0],[0,-7],[-4,0],[-9,-5]],gold,1.3);
     });
   }else if(kind==='stitch'){
     const a=part(t,120,570);
     for(let j=0;j<8;j++){
       const v=clamp(8*a-j),x=16*j-55,y=31-j*5;
       if(!v)continue;
       const p=[x-6,y-9],q=[x-6+12*v,y-9+18*v];
       line(c,[p,q],ink,4);line(c,[p,q],gold,2);
       if(v<1)light(c,...q,16,gold);
     }
   }else if(kind==='names'||kind==='armor'){
     for(const d of [-1,1])for(let i=0;i<4;i++){
       const v=smooth(part(t,40+i*71,350+i*67));
       c.save();c.scale(d,1);
       if(kind==='names'){
         c.translate(67,64);c.rotate((i*.13+.25)*v);
         const pts=[[0,0],[23,0],[24,-102*v],[1,-114*v]];
         c.beginPath();for(const p of pts)c.lineTo(...p);c.closePath();c.fillStyle='#102422';c.fill();
         c.strokeStyle=gold;c.lineWidth=1.2;c.stroke();
         for(let j=1;j<6;j++)line(c,[[7,-j*15*v],[18,-j*15*v]],'#b8a47c',1);
       }else{
         const rib=p=>[88+41*sin(p*pi*.91)-8*p,-59+26*i+p*52];
         curve(c,rib,0,v,ink,6);curve(c,rib,0,v,ivory,2.3);
         gem(c,...rib(v),4,mint);
       }
       c.restore();
     }
   }else if(['gate','shade','march','vigil'].includes(kind)){
     const count=kind==='gate'?2:kind==='shade'?1:kind==='vigil'?s.candles:6;
     for(let i=0;i<count;i++){
       const d=i%2?1:-1,row=Math.floor(i/2);
       const a=part(t,kind==='gate'?205:55+i*37,s.ms-45);
       let x=d*(98+row*28+12*sin(a*pi)),y=68-80*a+15*sin(i+u*4);
       if(kind==='shade'){x=0;y=12+56*smooth(a)}
       if(kind==='vigil'){x=(i-(count-1)/2)*55;y=48+sin(i*2)*7}
       if(kind==='gate'){x=d*(12+112*a);y=56-112*a}
       alpha(c,fade(a,0,.27,.65,1),()=>{
         if(kind==='vigil'){
           c.fillStyle=ink;c.fillRect(x-4,y+4,8,20);
           line(c,[[x-4,y+4],[x-4,y+24],[x+4,y+24],[x+4,y+4]],gold,1);
         }
         drop(c,x,y-6,11,sin(i+u*5)*.4,color);light(c,x,y,23,color);
       });
     }
   }else if(kind==='return'){
     for(let i=0;i<3;i++){
       const x=101+i*35+u*12,y=51-i*15;
       alpha(c,open*(1-i*.17),()=>{
         const wave=p=>[x+11-p*32,y-89+sin(u*8+4*p+i)*4+7*p];
         line(c,[[x,y],[x+12,y-96]],gold,1.35);gem(c,x+12,y-96,4);
         c.beginPath();
         for(let j=0;j<=10;j++)c.lineTo(...wave(j/10));
         const [a,b]=wave(1);
         c.lineTo(a+6,b+8);c.lineTo(a-2,b+18);
         for(let j=9;j>=0;j--){const [v,w]=wave(j/10);c.lineTo(v-2,w+18)}
         c.closePath();c.fillStyle='#0d5246cc';c.fill();
         c.strokeStyle=mint;c.lineWidth=1;c.stroke();gem(c,x-3,y-78,5,ivory);
       });
     }
   }else if(kind==='waltz'||kind==='parting'){
     const last=kind==='parting';
     for(let i=0;i<(last?3:7);i++){
       const a=(i*.381+u*.58)*tau;
       const x=last?(i===1?-1:1)*(138+22*sin(a)):138*cos(a);
       const y=last?(-99+u*(156+i*35)+i*8):57*sin(a)+42*cos(a);
       petal(c,x,y,9+2*sin(i*4),a);
     }
   }
 }
 function caption(c,s,k){
   const size=Math.max(22,Math.min(29,20/k));
   const chars=Array.from(s.title),spacing=size*1.14;
   const w=(chars.length+1)*spacing*.5,y=110;
   if(s.echo){
     c.save();
     c.textAlign='center';c.textBaseline='middle';
     c.font='bold 17px "Yu Mincho","Hiragino Mincho ProN",serif';
     c.strokeStyle='#160f24';c.lineWidth=5;c.fillStyle='#eddcff';
     c.strokeText('フラッシュバック',0,68);c.fillText('フラッシュバック',0,68);
     for(const d of [-1,1])gem(c,d*78,68,4,'#ddb7ff');
     c.restore();
   }
   const bg=c.createLinearGradient(-w-55,0,w+55,0);
   bg.addColorStop(0,'#04101100');bg.addColorStop(.25,'#041011eb');
   bg.addColorStop(.75,'#041011eb');bg.addColorStop(1,'#04101100');
   c.fillStyle=bg;c.fillRect(-w-55,y-size*.8,w*2+110,size*1.6);
   for(const d of [-1,1]){
     gem(c,d*w,y,4.6);
     line(c,[[d*(w+6),y],[d*(w+40),y]],'#eed298aa',1);
   }
   c.textAlign='center';c.textBaseline='middle';
   c.font='600 '+size+'px "Yu Mincho","Hiragino Mincho ProN","Noto Serif JP",serif';
   c.fillStyle='#fff2d8';c.strokeStyle='#071112';c.lineWidth=3;
   chars.forEach((ch,i)=>{
     const x=spacing*(i-(chars.length-1)/2);
     c.strokeText(ch,x,y);c.fillText(ch,x,y);
   });
 }
 function threads(c,scene,t){
   const {s,paths,x,y,k,hero,center,targets}=scene;
   const [a,b]=paths[0]?.(0)||[hero,center];
   if(s.kind==='shade')return;
   const start=s.kind==='parting'?s.at:0;
   for(const [i,fn] of paths.entries()){
     if(start&&t>=start){
       const u=smooth(part(t,start,start+255+i*23));
       const fall=v=>{const [x,y]=fn(v);return [x,y+(1-v)*u*66*k]};
       alpha(c,1-u,()=>{
         curve(c,fn,0,.5*(1-u),ivory,1.55*k);
         curve(c,fall,.5+u*.5,1,mint,1.3*k);
         light(c,...fn(.5*(1-u)),16*k,rose);
       });
     }else{
       const u=(t-55-i*28)/290;
       silk(c,fn,u,s.color,1.65*k,.39);
       if(s.kind==='heart')silk(c,fn,(t-305-i*24)/260,mint,1.9*k,.38);
     }
   }
   const arc=u=>[mix(a,x,u),mix(b,y,u)-71*k*sin(pi*u)];
   alpha(c,fade(t,0,130,s.at,s.at+160),()=>{
     curve(c,arc,0,smooth(part(t,0,245)),s.color+'ae',1.2*k);
     silk(c,arc,t/250,s.color,1.6*k);
   });
   if(s.kind==='parting'&&t>start){
     const v=part(t,start,start+612);
     alpha(c,1-v,()=>{
       petal(c,a+sin(v*5)*23*k+11*k,b+v*v*125*k,10*k,5*v);
       light(c,a,b,28*k,ivory);
     });
   }
   if(s.kind==='return')for(const target of targets){
     for(const i of [-1,0,1]){
       const u=(t-(s.at-220))/220;
       const wave=v=>[mix(x,target.x,v),mix(y,target.y,v)+i*45*k*sin(pi*v)];
       silk(c,wave,u,mint,(i===0?2.6:1.1)*k,.51);
     }
   }
 }
 function waltz(c,scene,t){
   const {flight,units,k}=scene;
   for(const hit of flight.hits){
     const u=part(t,hit.delay-205,hit.delay+354);
     if(!u||u===1||hit.lightning)continue;
     const target=units.find(e=>e.i===hit.i);
     if(!target)continue;
     const r=Math.min(121*k,target.size*.55);
     const arc=v=>[target.x+r*cos(tau*v),target.y+r*(.32*sin(tau*v)-.65*cos(tau*v)*hit.sign)];
     alpha(c,sin(pi*u),()=>{
       curve(c,arc,Math.max(0,u-.67),u,rose,1.6*k);
       for(let i=0;i<3;i++)petal(c,...arc(u-i*.11),8*k,u*7+i);
     });
   }
 }
 function draw(c,scene,t){
   const {s,x,y,k,top,h,coop}=scene,u=t/s.ms;
   const alphaIn=fade(u,0,.18,.68,1);
   c.save();c.lineCap='round';c.lineJoin='round';
   c.beginPath();c.rect(0,top,1280,h);c.clip();
   const dim=c.createLinearGradient(0,top,0,top+h);
   dim.addColorStop(0,'#02121500');dim.addColorStop(.28,'#031719');
   dim.addColorStop(.6,'#031619');dim.addColorStop(.93,'#03161900');
   alpha(c,alphaIn*(coop?.12:s.kind==='parting'?.48:.31),()=>{
     c.fillStyle=dim;c.fillRect(0,top,1280,h);
   });
   threads(c,scene,t);
   c.translate(x,y);c.scale(k,k);
   const wide=s.kind==='parting';
   alpha(c,alphaIn,()=>{
     const {glow}=yatoStyle.ink;
     glow(c,0,0,wide?215:173,ink,.81);
     glow(c,0,0,wide?184:149,ink);
     glow(c,0,0,wide?194:154,s.color,.16);
     const open=smooth(part(u,0,.245))*(1-smooth(part(u,.74,1)));
     c.save();
     // A narrow slit opens like the leaves of a locket. The painting stays still.
     const radius=(wide?174:116)*open;
     c.beginPath();c.rect(-radius,-118,2*radius,218);c.clip();
     portrait(c,scene,t,u);
     c.restore();
     alpha(c,fade(u,.11,.28,.68,.94),()=>tracery(c,scene,t,u));
     alpha(c,fade(u,.07,.19,.74,.98),()=>caption(c,s,k));
   });
   c.restore();
 }
 return {select,live,token};
})();
if(typeof module!=='undefined')module.exports=eliasStyle;

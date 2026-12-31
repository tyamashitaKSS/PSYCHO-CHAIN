'use strict';
// Koga's human and wolf forms share a clock. All contact times come from
// resolved hits, so a short kill or a replay never invents a damage packet.
const bloodStyle=(()=>{
 const files=['blood/portraits.webp','blood/strike.webp','blood/omens.webp'];
 const eclipse=1060,changeAt=370;
 const arts=[
   ['bloodarm','lance',795,308,74],
   ['ram','ram',560,307],
   ['venom','venom',585,314],
   ['blood_紅蓮再誕','phoenix',870,444],
   ['blood_大地穿ち','quake',790,414],
   ['blood_獣王乱舞','frenzy',900,266,84],
   ['blood_鮮血葬送','funeral',890,477],
   ['blood_月蝕の獣','moon',590,308],
   ['blood_不滅の心臓','heart',525,278],
   ['blood_茨の王城','armor',560,270],
   ['blood_血界開放','gate',715,326],
   ['blood_血獣の心臓','heart',565,287],
   ['BERSERK','berserk',725,396]
 ].map(([id,bloodArt,ms,first,gap=0],index)=>({
   id,bloodArt,ms,first,gap,attack:index<7,pose:index<7?'strike':'guard'
 }));
 const reduced=()=>typeof matchMedia==='function'&&matchMedia('(prefers-reduced-motion: reduce)').matches;
 const howls=events=>events.some(e=>e[2]==='sfx'&&e[1]==='howl');
 function select(spec,actor,events,card){
   if(!spec?.bloodArt||actor.key!=='blood')return spec;
   const shift=howls(events),quiet=reduced();
   if(shift&&!spec.attack)return null; // The transformation owns this one cut.
   const active=events.some(e=>e[0]>=0&&e[2]==='hit');
   // An empty blood reserve cannot launch a spear.
   if(spec.attack&&!active&&!shift)return null;
   const first=shift?Math.max(spec.first,spec.gap?436:520):spec.first;
   return {...spec,shift,quiet,first,beast:!!actor.beast||shift,
     title:card.name.replace(/[+＋]$/,''),
     ms:quiet?Math.min(spec.ms,400):shift?eclipse:spec.ms};
 }
 function impact(spec,j,n){
   const a=spec.quiet?Math.min(150,spec.first):spec.first;
   const b=spec.ms-(spec.quiet?100:173);
   if(n<2)return a;
   // Keep the final blow of a complete flurry on the downbeat.
   const span=Math.min(b-a,(spec.gap||86)*(n-1));
   return Math.round(a+span*j/(n-1));
 }
 const tau=Math.PI*2,{sin,cos}=Math;
 const clamp=t=>Math.max(0,Math.min(t,1)),part=(t,a,b)=>clamp((t-a)/(b-a));
 const ease=t=>1-(1-clamp(t))**3,lerp=(a,b,t)=>a+(b-a)*t;
 const phase=(t,a,b)=>ease(part(t,a,b));
 const ruby='#ff1549',pink='#ff6170',gold='#ffbd52',white='#fff3cb',wine='#45031c';
 const owners=new WeakMap();
 function line(c,x1,y1,x2,y2,col,w){
   c.strokeStyle=col;c.lineWidth=w;c.beginPath();c.moveTo(x1,y1);c.lineTo(x2,y2);c.stroke();
 }
 function oval(c,x,y,w,h,col,l=2,turn=0,start=0,end=tau){
   c.beginPath();c.ellipse(x,y,Math.max(.01,w),Math.max(.01,h),turn,start,end);
   c.strokeStyle=col;c.lineWidth=l;c.stroke();
 }
 function glow(c,x,y,w,h,col,strength=1){
   if(w<=0||h<=0||strength<=0)return;
   c.save();c.translate(x,y);c.scale(w,h);c.globalAlpha*=strength;
   const g=c.createRadialGradient(0,0,0,0,0,1);
   g.addColorStop(0,col);g.addColorStop(1,col+'00');
   c.fillStyle=g;c.fillRect(-1,-1,2,2);c.restore();
 }
 function shard(c,x,y,turn,w,h,col,glint){
   c.save();c.translate(x,y);c.rotate(turn);c.beginPath();
   c.moveTo(-w,0);c.lineTo(-.27*w,-h);c.lineTo(w,0);c.lineTo(-.42*w,h);
   c.closePath();c.fillStyle=col;c.fill();
   if(glint)line(c,-.28*w,-h,w,0,glint,1.5);
   c.restore();
 }
 // Coordinates are fractional for the full size and compact atlases.
 function crop(c,img,sx,sy,sw,sh,x,y,w,h){
   if(!img?.naturalWidth||!w||!h)return;
   const iw=img.naturalWidth,ih=img.naturalHeight;
   c.drawImage(img,sx*iw,sy*ih,sw*iw,sh*ih,x,y,w,h);
 }
 function omen(c,s,index,x,y,size,angle=0,alpha=1){
   if(alpha<=0||size<1)return;
   c.save();c.translate(x,y);c.rotate(angle);c.globalAlpha*=clamp(alpha);
   crop(c,s.omens,(index%2)*.5+.002,Math.floor(index/2)*.5+.002,.496,.496,-size/2,-size/2,size,size);
   c.restore();
 }
 function flare(c,x,y,u,scale=1,col=ruby){
   if(u<0||u>=1)return;
   const k=ease(u);
   c.save();c.translate(x,y);c.globalAlpha*=1-u;c.globalCompositeOperation='lighter';
   glow(c,0,0,147*scale,130*scale,col,.86);
   for(let j=0;j<2;j++)oval(c,0,0,(35+k*132)*scale,(35+k*50)*scale,j?white:col,j?2:5,j?-.4:.4);
   for(let j=0;j<16;j++){
     const a=j*2.4,d=(28+110*k)*(1+(j*7%11)/19)*scale;
     shard(c,cos(a)*d,sin(a)*d+35*u*u,a,(9+16*(1-u))*scale,1+j%4,j%3?col:gold,white);
   }
   c.globalAlpha*=1-clamp(u*2);
   shard(c,0,0,-.14,190*scale,13*scale,white);
   shard(c,0,0,1.43,140*scale,8*scale,white);
   c.restore();
 }
 function glyph(c,x,y,r,t,alpha,tone){
   if(alpha<=0||r<=1)return;
   c.save();c.globalAlpha*=clamp(alpha);c.translate(x,y);c.rotate(t*.0012);
   oval(c,0,0,r,r,tone,2);oval(c,0,0,r*.92,r*.92,gold,1);
   for(let i=0;i<12;i++){
     c.rotate(tau/12);
     oval(c,0,0,r*1.04,r*1.04,white,2,0,.07,.42);
     if(i%3===0)shard(c,r,0,0,22,7,tone,white);
     else line(c,r*.86,0,r,0,gold,2);
   }
   c.restore();
 }
 // Brush taper is drawn along a quadratic arc, with its own leading and
 // trailing edges. Reversing the angle creates the clearing backstroke.
 function slash(c,x,y,angle,r,t,col,width=15,bend=-.2){
   if(t<0||t>1)return;
   const head=phase(t,0,.48),tail=part(t,.39,1)**2;
   c.save();c.translate(x,y);c.rotate(angle);c.globalAlpha*=1-part(t,.55,1);
   for(const [size,ink,dy] of [[1.8,wine,0],[1.28,col,0],[.35,white,-2]]){
     c.beginPath();
     for(const side of [1,-1])for(let i=0;i<=18;i++){
       const v=side>0?i/18:1-i/18,u=lerp(tail,head,v);
       c.lineTo(r*(2*u-1),r*bend*4*u*(1-u)+dy+side*width*size*sin(v*Math.PI));
     }
     c.fillStyle=ink;c.fill();
   }
   c.restore();
 }
 function ribbon(c,s,t){
   const {spec,portrait,top,tall}=s;
   const shift=spec.shift,combined=shift&&spec.attack;
   const end=shift?combined?695:816:Math.min(spec.ms-42,Math.max(484,spec.first+127));
   if(t>=end)return;
   const fade=part(t,0,46)*(1-part(t,end-107,end));
   // On a wide field the strike passes directly below the title. Lift
   // the band out of the contact plane before the first hit.
   const lift=tall?0:phase(t,shift?188:76,shift?changeAt:spec.first-32);
   const h=tall?278:shift?198-48*lift:147-22*lift;
   const cy=tall?top+57+h/2:Math.max(23,top-40)+h/2+(1-lift)*(shift?28:21);
   const tone=s.tone;
   const opening=phase(t,0,105),pan=1-phase(t,0,235);
   const iris=shift?phase(t,164,382):0;
   const y=cy-58*(1-opening)-34*part(t,end-96,end);
   c.save();c.translate(640,y);c.rotate(-.036);
   c.globalAlpha*=fade;
   const thin=h*(.08+.92*opening)*.5;
   c.beginPath();c.rect(-720,-thin,1440,2*thin);c.clip();
   c.fillStyle='#1d0211';c.fillRect(-725,-thin,1450,h);
   const draw=row=>{
     const iw=1450,ih=iw*338/1536;
     const eyeline=[.25,.18,.23][row];
     const px=-735+110*pan-(t/end)*30;
     const py=-(ih-h)*eyeline-h/2;
     crop(c,portrait,0,(row*341+3)/1024,1,336/1024,px,py,iw,ih);
     // Moving specular highlight follows the painted eye.
     const a=part(t,row===1&&shift?260:60,row===1&&shift?590:355);
     if(row<2&&a>0&&a<1){
       const x=px+iw*(row ? .452:.406),y=py+ih*eyeline;
       c.save();c.globalCompositeOperation='lighter';c.globalAlpha*=sin(Math.PI*a);
       glow(c,x,y,148,19,ruby);
       shard(c,x,y,-.09,121,2,white);shard(c,x,y,1.48,19,1.6,gold);c.restore();
     }
   };
   draw(!shift&&spec.bloodArt==='moon'?2:!shift&&spec.beast?1:0);
   if(shift){
     const edge=lerp(-880,875,iris);
     c.save();c.beginPath();c.moveTo(-920,-h);c.lineTo(edge+96,-h);c.lineTo(edge-96,h);c.lineTo(-920,h);c.clip();
     draw(1);c.restore();line(c,edge+96,-h,edge-96,h,white,11);
     if(!combined&&t>427){
       c.save();c.globalAlpha*=phase(t,427,552);draw(2);c.restore();
     }
   }
   for(let i=0;i<17;i++){
     const x=((i*173+2.2*t)%1580)-825,y=(i*73%97/96-.5)*h;
     if(x<-380||x>115)shard(c,x,y,-.12,i%3?29:70,1+i%3,i%3?ruby:gold);
   }
   const bg=c.createLinearGradient(40,0,660,0);
   bg.addColorStop(0,'#12001100');bg.addColorStop(.36,'#120011bb');bg.addColorStop(1,'#140316ed');
   c.fillStyle=bg;c.fillRect(40,-h,710,h*2);
   const title=spec.title,wide=title.length>5;
   const font=tall?(wide?84:112):(wide?64:76);
   const cx=356+pan*124;
   c.textAlign='center';c.textBaseline='middle';
   c.font='italic 900 '+font+'px "Yu Mincho","Hiragino Mincho ProN","Noto Serif JP",serif';
   c.lineJoin='round';c.lineWidth=8;c.strokeStyle='#24000d';
   c.shadowColor='#f71837';c.shadowBlur=17;
   const tint=c.createLinearGradient(0,-font*.5,0,font*.5);
   tint.addColorStop(0,white);tint.addColorStop(.46,'#fff');tint.addColorStop(.5,'#ffedc5');tint.addColorStop(1,'#ffab55');
   c.fillStyle=tint;
   const textY=combined?13:4;
   c.strokeText(title,cx,textY,501);c.fillText(title,cx,textY,501);c.shadowBlur=0;
   if(combined){
     c.font='900 '+(tall?36:23)+'px "Yu Mincho",serif';c.fillStyle='#ffbd68';c.fillText('獣　化',cx,-font*.63,240);
   }
   const etched=Math.min(260,title.length*font/2+20);
   line(c,cx-etched,font*.72,cx+etched,font*.72,gold,1.6);
   shard(c,cx,font*.72,0,23,4,white);
   for(const side of [-1,1]){
     line(c,-760,side*(thin-2),760,side*(thin-2),white,4);
     line(c,-760,side*(thin-6),760,side*(thin-6),tone,2);
   }
   c.restore();
 }
 function origin(box,rect){
   const k=1280/rect.width;
   return {x:(box.left+box.width/2-rect.left)*k,y:(box.top+box.height/2-rect.top)*k,
     foot:(box.bottom-rect.top)*k,h:box.height*k};
 }
 function scene(spec,body,foe,units,contacts,top=0,tall=false,image=battleArt.texture||battleArt.image){
   const art=spec.bloodArt,grouped=new Map();
   for(const hit of contacts){
     const target=units.find(x=>x.i===hit.i);
     if(!target)continue;
     if(!grouped.has(hit.i))grouped.set(hit.i,[]);
     grouped.get(hit.i).push({...hit,target});
   }
   const hits=[...grouped.values()].flat().sort((a,b)=>a.time-b.time);
   return {spec,body,foe,units,hits,groups:[...grouped.values()],top,tall,
     tone:({quake:'#ff7227',phoenix:'#ff9c29',venom:'#d53fff',heart:'#ff5c88',ram:'#ff9832'})[art]||ruby,
     portrait:image(files[0]),sheet:image(files[1]),omens:image(files[2]),howl:image('blood-howl.png'),
     human:image('blood-motion.png'),wolf:image('blood-beast-motion.png')};
 }
 function atmosphere(c,s,t){
   const {spec,body:b,foe:f,top,tall,tone}=s;
   const height=c.canvas.height/(s.scale||1),art=spec.bloodArt;
   const open=phase(t,0,115),close=1-part(t,spec.ms-193,spec.ms);
   const sky=art==='funeral'||art==='moon'||spec.shift;
   const apex=Math.min(height,b.foot+(tall?168:71));
   c.save();c.globalAlpha*=open*close;
   const shade=c.createLinearGradient(0,top,0,apex);
   shade.addColorStop(0,'#19011600');shade.addColorStop(.22,'#21021fa6');
   shade.addColorStop(.69,'#1b021a40');shade.addColorStop(1,'#18001000');
   c.fillStyle=shade;c.fillRect(0,top,1280,apex-top);
   c.globalCompositeOperation='lighter';
   glow(c,b.x,b.y,b.h*.88,b.h*.9,tone,.34);
   const ground=spec.attack?(b.foot+f.y+f.size*.41)/2:b.foot;
   const total=tall?22:37;
   for(let i=0;i<total;i++){
     const d=(i*.387+t*.00091)%1;
     const x=(i*239+t*(art==='ram'?1.7:.067))%1320-20;
     const y=ground-(64+i*157%413)*d;
     c.save();c.globalAlpha*=sin(d*Math.PI)*.86;
     shard(c,x,y,art==='ram'?-.1:-1.1+.54*sin(i*5),art==='ram'?i%7*11:5+i%7,1+i%3,i%4?tone:gold);
     c.restore();
   }
   c.restore();
   if(art==='berserk'){
     // A spectral wolf breaks past the caster, without changing his form.
     const rise=phase(t,31,spec.first),fade=1-part(t,spec.first,spec.ms-35);
     const crest=b.h*(.86+rise*.92);
     const x=b.x+b.h*(.16+rise*.55+.39*(1-fade)),y=b.foot-b.h*(.38+rise*.27);
     glow(c,x,y,crest*.69,crest*.5,ruby,.62*fade*rise);
     omen(c,s,2,x,y,crest,-.22+.17*rise,rise*fade);
   }
   if(sky){
     const cast=spec.attack?f:b;
     const r=(spec.attack?f.size:b.h)*1.25;
     const k=phase(t,40,spec.first);
     const y=cast.y-r*(spec.attack ? .08:.15);
     omen(c,s,3,cast.x,y,r*(.52+.5*k+.07*open),-.3+.28*k,open*close*.88);
     glyph(c,cast.x,y,r*.54,t,.76*open*close,gold);
   }
 }
 // Pivot points are the glove and boot locations in the action cells.
 function actorAt(s,t){
   const {body:b,foe:f,spec}=s;
   const {first,ms,bloodArt:art}=spec;
   const wolf=spec.shift?t>=changeAt:spec.beast;
   const h=b.h*(wolf?1.10:1);
   const recover=phase(t,ms-180,ms);
   let x=b.x,y=b.foot,pose=0,angle=0;
   const wind=phase(t,0,Math.min(160,first*.45));
   const cast=phase(t,first-175,first);
   const hit=phase(t,first-65,first+42);
   const run=1-recover;
   const dest=Math.max(b.x+40,f.x-Math.min(189,h*.58));
   if(spec.shift&&t<changeAt){
     pose=0;x-=18*wind;y+=6*wind;
   }else if(art==='shift'||!spec.attack){
     pose=art==='shift'&&t<ms-86?5:t<first?0:t<ms-117?1:3;
     if(wolf&&['moon','heart','berserk'].includes(art))pose=5;
     if(pose===5)y-=8*sin(Math.PI*part(t,changeAt,ms));
   }else if(art==='quake'){
     const start=spec.shift?changeAt-40:113;
     const u=part(t,start,first),land=part(t,first,first+187);
     const leap=4*u*(1-u);
     pose=t<start?0:u<.89?1:t<ms-95?2:0;
     x=lerp(b.x,dest,run*(u*u*(3-2*u)));
     y=lerp(b.foot,f.y+f.size*.38,u*run)-leap*h*.42+12*sin(land*Math.PI*2)*(1-land);
     angle=-.24*leap;
   }else if(art==='ram'||art==='frenzy'||art==='venom'){
     const combo=art==='frenzy',rush=phase(t,first-131,first+14);
     const k=s.hits.filter(d=>d.time<=t).length;
     pose=t<first-112?0:combo&&t>first&&k%2===0?1:4;
     if(t>ms-103)pose=3;
     const weave=combo&&k?sin((t-first)*.037)*run:0;
     x=lerp(b.x-18*wind,dest+(art==='ram'?54:0),rush)*run+b.x*recover+weave*32;
     y+=weave*21-21*run*sin(rush*Math.PI);
     angle=art==='ram'? .23*rush*run:.09*weave;
   }else{
     x+=(-13*wind+61*hit)*run;
     pose=cast<.45?0:wolf&&art==='funeral'?5:4;
     if(t>ms-117)pose=3;
     if(art==='phoenix'&&t>first-224&&t<first+79){
       pose=1;y-=h*.25*sin(Math.PI*part(t,first-224,first+79));
     }
   }
   return {x,y,h,pose,wolf,angle};
 }
 function sprite(c,s,p,alpha=1){
   const {x,y,h,pose,wolf,angle}=p;
   c.save();c.globalAlpha*=alpha;c.translate(x,y);c.rotate(angle);
   if(pose<3){
     const w=h*1.07;
     crop(c,s.sheet,pose/3+.001,wolf ? .501:.001,1/3-.002,.497,-w*.5,-w*.973,w,w);
   }else if(pose===5)crop(c,s.howl,0,0,1,1,-h*.56,-h*1.108,h*1.12,h*1.12);
   else{
     const cuts=wolf?[0,656,1508]:[0,663,1482];
     const a=cuts[pose-3],w=cuts[pose-2]-a;
     const width=h*w/724;
     crop(c,wolf?s.wolf:s.human,a/2172,0,w/2172,1,-width*.5,-h,width,h);
   }
   c.restore();
 }
 function actor(c,s,t){
   const a=actorAt(s,t),b=s.body;
   const art=s.spec.bloodArt,first=s.spec.first;
   glow(c,a.x,b.foot-3,b.h*.54,29,'#18010b',.95);
   if(s.spec.attack&&['ram','frenzy','venom','quake'].includes(art)&&t>first-180&&t<s.spec.ms-75){
     for(const delay of [91,42]){
       const ghost=actorAt(s,t-delay);
       if(Math.abs(a.x-ghost.x)+Math.abs(a.y-ghost.y)<18)continue;
       sprite(c,s,ghost,delay===91 ? .20:.38);
       line(c,ghost.x-76,ghost.y-a.h*.53,a.x-50,a.y-a.h*.53,s.tone,2);
     }
   }
   if(s.spec.shift){
     const u=part(t,changeAt-90,changeAt+240);
     glow(c,a.x,b.y,222,334,white,.95*sin(u*Math.PI));
     for(let i=0;i<3;i++){
       const v=(t-changeAt-i*102)/404;
       if(v<0||v>=1)continue;
       c.save();c.globalAlpha*=1-v;
       const radius=a.h*(.12+.74*ease(v));
       oval(c,b.x,b.y-.35*b.h,radius,radius*.78,i===1?white:ruby,4);
       c.restore();
     }
   }
   sprite(c,s,a);
   if(s.spec.shift)flare(c,b.x,b.y,(t-changeAt)/357,.96);
 }
 function charge(c,s,t){
   const b=s.body,art=s.spec.bloodArt,d=s.spec.first;
   const u=part(t,0,d),v=part(t,d,s.spec.ms),level=sin(Math.PI*part(t,0,s.spec.ms));
   const col=art==='heart'?'#ff4c83':s.tone;
   glyph(c,b.x,b.y,b.h*(.21+.35*ease(u)),t,level,col);
   if(art==='gate'){
     const a=phase(t,0,d),r=b.h*(.28+.57*a);
     for(let i=0;i<6;i++){
       const angle=(i+.5)*tau/6+t*.0014;
       const x=b.x+cos(angle)*r,y=b.y+sin(angle)*r*.64;
       omen(c,s,0,x,y,b.h*.64,angle,level);
     }
   }
   if(art==='armor'){
     for(let i=-3;i<=3;i++){
       const a=i*.38;
       const x=b.x+sin(a)*b.h*.55,y=b.foot-(.2+.08*Math.abs(i))*b.h*ease(u);
       shard(c,x,y,-Math.PI/2+.38*a,b.h*.31*level,18*level,wine,gold);
     }
   }
   if(art==='berserk'){
     for(let j=-1;j<=1;j++)slash(c,b.x+b.h*.83,b.y+41*j,-.97+.066*j,b.h*.74,
       part(t,d-105,d+277),j?ruby:gold,13,-.22);
   }
   c.save();c.globalCompositeOperation='lighter';
   for(let i=0;i<16;i++){
     const a=i*tau/16+t*.0022;
     const r=b.h*(.72-.55*u+.35*v);
     const x=b.x+r*cos(a),y=b.y+r*sin(a)*.58-114*v;
     shard(c,x,y,a,level*(9+i%5*4),level*4,i%3?col:gold,white);
   }
   for(let i=0;i<3;i++)oval(c,b.x,b.foot-6-i*79*v,b.h*.65*level,21*level,col,2+i);
   if(art==='heart'){
     const k=1+.15*sin(t*.029);
     glow(c,b.x,b.y,89*k,89*k,ruby,level);
     for(const j of [-1,1])shard(c,b.x+j*12*k,b.y,-j*.99,36*k,16*k,'#ff284d',white);
   }
   c.restore();flare(c,b.x,b.y,(t-d)/248,.68,col);
 }
 function volley(c,s,hit,dt){
   const b=s.body,f=hit.target;
   const lane=hit.hit%5;
   const x=b.x+52,y=b.y+[-32,-109,56,-70,13][lane];
   const u=part(dt,-252,0),v=part(dt,0,123);
   const aim=Math.atan2(f.y-y,f.x-x);
   const fly=part(dt,-179,0)**1.6;
   const a=lerp(x,f.x,fly),z=lerp(y,f.y,fly);
   const size=Math.max(157,b.h*.83);
   const power=phase(u,0,.39)*(1-v);
   if(dt>123)return;
   glyph(c,x,y,40*u,dt+hit.hit*120,power,gold);
   if(fly>.01){
     line(c,x,y,a,z,ruby,6*(1-v));line(c,x,y,a,z,white,1.4);
   }
   omen(c,s,0,a-size*.39*cos(aim),z-size*.39*sin(aim),size*power,aim,power);
 }
 function groundBreak(c,f,u,col){
   if(u<0||u>=1)return;
   const y=f.y+f.size*.37,open=ease(u);
   c.save();c.translate(f.x,y);c.globalAlpha*=1-part(u,.55,1);
   glow(c,0,0,245,71,ruby);
   for(let j=0;j<8;j++){
     const a=j*2.4;
     let x=0,y=0;
     for(let k=1;k<=4;k++){
       const nx=cos(a+.15*sin(k*7+j))*k*63*open,ny=sin(a+.3*cos(k*2+j))*k*17*open;
       line(c,x,y,nx,ny,'#210817',10-k);line(c,x,y,nx,ny,k<3?white:col,5-k);
       x=nx;y=ny;
     }
     const xx=(j%2?-1:1)*(52+j*21)*open;
     const yy=-(55+(j*51)%161)*4*u*(1-u);
     shard(c,xx,yy,j+u*6,22-j,8,'#431523',gold);
   }
   for(const sign of [-1,1]){
     for(let i=1;i<=3;i++){
       const q=part(u,i*.043,.44+i*.054);
       const x=sign*(18+i*50);
       shard(c,x,-80*q,-1.57+sign*.17*i,140*q,22*q,'#9e123d',gold);
       shard(c,x,-80*q,-1.57+sign*.17*i,119*q,8*q,col,white);
     }
   }
   oval(c,0,0,278*open,72*open,white,5*(1-u));
   c.restore();
 }
 function finish(c,s,t){
   const {body:b,spec,tone}=s,art=spec.bloodArt;
   const first=spec.first;
   const d=t-first,u=part(t,0,first),decay=1-part(d,0,spec.ms-first);
   if(art==='phoenix'){
     const a=phase(t,60,first);
     const x=lerp(b.x,640,a*.76),y=b.foot-b.h*.18-a*b.h*(s.tall ? .77:.44);
     const size=(s.tall?635:526)*a;
     glow(c,x,y,size*.82,size*.66,gold,decay*.41);
     omen(c,s,1,x,y,size*(1+.22*(1-decay)),0,decay);
   }
   if(art==='funeral'){
     const q=part(t,0,first),h=b.h*(1.18-.48*q);
     const x=s.foe.x,y=s.foe.y;
     c.save();c.globalCompositeOperation='lighter';c.globalAlpha*=decay;
     for(let j=0;j<13;j++){
       const a=j*tau/13+q*3.2;
       oval(c,x,y,h*(1.04+j%3*.28),h*(.48+j%4*.112),j%2?ruby:gold,1+j%3,j*.74,a,a+1.11);
     }
     c.restore();
   }
   if(art==='ram'){
     const p=actorAt(s,t),v=part(t,first-243,first);
     glyph(c,p.x+p.h*.27,p.y-p.h*.48,p.h*.53*v,t,v*decay,gold);
     for(let j=-1;j<=1;j++)slash(c,p.x+68,p.y-p.h*.42+j*26,.1,p.h*.57,
       part(d,-158,237),gold,7,-j*.42);
   }
   for(const hit of s.hits){
     const dt=t-hit.time,f=hit.target,x=f.x,y=f.y;
     if(dt< -425||dt>460)continue;
     if(art==='lance')volley(c,s,hit,dt);
     if(art==='quake')groundBreak(c,f,dt/376,tone);
     if(art==='venom'){
       const q=part(dt,-248,0),off=1-part(dt,0,244);
       for(let i=0;i<5;i++){
         const a=i*tau/5+q*1.27;
         const r=45+155*(1-q);
         c.save();c.translate(x+cos(a)*r,y+sin(a)*r);
         c.globalAlpha*=off;shard(c,0,0,a,96*q,15*q,'#9c19a6',pink);
         shard(c,0,0,a,73*q,6*q,white);c.restore();
       }
       for(let k=-1;k<=1;k++)slash(c,x,y+29*k,-.83,f.size*.7,part(dt,-88,253),tone,13,-.18);
     }
     if(art==='frenzy'){
       const last=hit===s.hits.at(-1);
       const age=part(dt,-66,last?196:132),tilt=hit.hit%2?-.95:.9;
       if(last||hit.hit===0){
         const v=part(dt,-196,70);
         const w=Math.min(424,f.size*1.46);
         omen(c,s,2,x-w*.44-270*(1-ease(v)),y-27,w,-.08,sin(v*Math.PI)*.9);
       }
       for(let k=-1;k<=1;k++)slash(c,x,y+k*21,tilt+k*.05,Math.min(250,f.size*.72),age,last?gold:ruby,last?15:9,.13);
     }
     if(art==='phoenix'){
       const p=phase(dt,-196,0);
       const angle=Math.atan2(y-b.y+b.h*.48,x-b.x-32);
       for(let i=-1;i<=1;i++){
         const px=lerp(b.x+32,x,p),py=lerp(b.y-b.h*.48,y,p)+i*101*sin(p*Math.PI);
         shard(c,px,py,angle,89,9,gold,white);
       }
       if(dt>0){
         const q=part(dt,34,353);
         for(let i=0;i<9;i++){
           const v=clamp(q*1.33-i*.039);
           glow(c,lerp(x,b.x,v),lerp(y,b.y,v)-(31+i*13)*sin(v*Math.PI),13,13,i%2?white:'#70ffe0',sin(v*Math.PI));
         }
       }
     }
     if(art==='funeral'){
       const v=part(dt,-174,213);
       for(let j=0;j<6;j++)slash(c,x,y,j*1.047+t*.0007,261,v,j%2?ruby:'#ae153b',11,-.45);
       if(dt>=0){
         c.save();c.globalAlpha*=1-part(dt,76,355);c.globalCompositeOperation='lighter';
         const size=phase(dt,0,91);
         glow(c,x,y,68,394,ruby);
         shard(c,x,y,-1.39,355*size,26*size,white);c.restore();
       }
     }
     const final=hit===s.hits.at(-1);
     flare(c,x,y,dt/(art==='frenzy'&&!final?123:238),final?1:.66,tone);
   }
 }
 function render(c,s,t){
   const {spec}=s;
   if(t<0||t>=spec.ms||spec.quiet)return;
   const left=spec.ms-t;
   const shake=Math.max(0,...s.hits.map(h=>Math.max(0,1-Math.abs(t-h.time-23)/71)));
   c.save();c.lineJoin='round';c.lineCap='round';
   c.globalAlpha*=part(left,0,83);
   c.translate(shake*sin(t*.15)*4,shake*cos(t*.09)*3);
   if(!s.ally)atmosphere(c,s,t);
   if(s.showBody!==false)actor(c,s,t);
   if(spec.attack)finish(c,s,t);
   else charge(c,s,t);
   c.restore();
   if(!s.ally){c.save();ribbon(c,s,t);c.restore()}
 }
 // A new draw can replace the actor node before the first animation frame.
 // Keep ownership on the bound sprite, not on the game or the roster slot.
 function canvasScale(rect){
   return rect.height>rect.width*.9?Math.min(1,Math.max(.62,rect.width*(globalThis.devicePixelRatio||1)/1280)):1;
 }
 function live(spec,root,rect,foe,units,contacts,selector){
   const original=root.querySelector('.sprite');
   const b=origin(original.getBoundingClientRect(),rect);
   const field=root.closest('.field')?.getBoundingClientRect();
   const tall=rect.height>rect.width*.9;
   const top=field?Math.max(0,(field.top-rect.top)*1280/rect.width):0;
   const s=scene(spec,b,foe||b,units,contacts,top,tall);
   s.ally=root.classList?.contains('ally');
   s.scale=canvasScale(rect);
   let node;
   function release(){
     if(node&&owners.get(node)===s){
       delete node.dataset.bloodCast;owners.delete(node);
       if(spec.shift)node.classList.add('beast');
     }
   }
   function bind(sprite){
     if(node!==sprite){release();node=sprite}
   }
   function paint(c,t){
     if(t>=spec.ms){release();return}
     if(!node?.isConnected)bind(main.querySelector(selector+' .sprite'));
     if(!node||spec.quiet)return;
     if(spec.shift&&t>=changeAt)node.classList.add('beast');
     s.showBody=!!(s.sheet.naturalWidth&&s.wolf.naturalWidth&&s.human.naturalWidth&&s.howl.naturalWidth);
     if(s.showBody){
       if(owners.get(node)!==s){owners.set(node,s);node.dataset.bloodCast=spec.bloodArt}
     }
     render(c,s,t);
   }
   paint.bindSprite=bind;paint.cleanup=release;
   return paint;
 }
 function awaken(unit,events){
   if(!unit||!howls(events))return 0;
   const node=unit.querySelector('.sprite');
   if(!node)return 0;
   if(!motion||reduced()){node.classList.add('beast');return 0}
   const rect=main.getBoundingClientRect();
   if(!rect.width)return 0;
   const selector=unit.id?'#'+unit.id:'[data-seat="'+unit.dataset.seat+'"]';
   const spec={bloodArt:'shift',beast:true,shift:true,ms:eclipse,first:520,title:'獣 化'};
   const layer=document.createElement('canvas');
   const scale=canvasScale(rect);
   layer.width=Math.round(1280*scale);layer.height=Math.round(1280*scale*rect.height/rect.width);
   layer.dataset.blood='shift';layer.setAttribute('aria-hidden','true');
   layer.style.cssText='position:fixed;pointer-events:none;z-index:8;left:'+rect.left+'px;top:'+rect.top+'px;width:'+rect.width+'px;height:'+rect.height+'px';
   const c=layer.getContext('2d');
   if(!c){node.classList.add('beast');return 0}
   const paint=live(spec,unit,rect,null,[],[],selector);
   paint.bindSprite(node);
   node.classList.remove('beast');
   document.querySelector('#effects').prepend(layer);
   const start=performance.now(),speed=effectSpeed();
   function frame(now){
     const t=Math.max(0,now-start)*speed;
     if(t>=eclipse||!motion||!layer.isConnected||!main.querySelector('.battle')){
       paint.cleanup();node.classList.add('beast');layer.remove();return;
     }
     c.clearRect(0,0,layer.width,layer.height);c.save();c.scale(scale,scale);paint(c,t);c.restore();
     requestAnimationFrame(frame);
   }
   requestAnimationFrame(frame);
   return eclipse;
 }
 return {files,arts,select,impact,origin,canvasScale,scene,render,live,awaken,howls,eclipse,changeAt,actorAt};
})();
if(typeof module!=='undefined')module.exports=bloodStyle;

'use strict';
// Sector 1 and 2 share the combat clock. Only the recorded move selects the
// scene. The Run may already be on a new tide, form or even the reward screen.
const sectorBossFX=(()=>{
 const profiles={
   4:['#c591ff','#ff5bbd','#190834'],
   15:['#ffba32','#ff5119','#3d1109'],
   16:['#a2caff','#aa72ff','#0c0e3e'],
   17:['#ff5556','#ffb12e','#320714'],
   32:['#52f8bd','#14aedb','#002129'],
   33:['#93faff','#7484ff','#071841'],
   34:['#39cbff','#7e67ff','#041734'],
   35:['#35f4ff','#ffd875','#042145']
 };
 // Extra time before the regular 210 ms strike. The stronger versions have
 // a longer hold at full charge, never an extra unrecorded hit.
 const signature=new Map(Object.entries({
   重力崩壊:840,太陽神罰:660,超新星:880,満月:775,皆既月蝕:490,断罪の大剣:835,
   深海捕食:690,溺没の祈り:435,深海への誘い:545,終末の洗礼:810,
   水葬魚雷:545,冥界水葬魚雷:690,大津波:655,'天災・大津波':785,'海王の憤怒・天地海嘯':915
 }));
 const support=new Set(['重力解放','日輪の加護','残照','下弦の月','皆既月蝕','鉄壁・返し刃','戦鬼の咆哮','母体防衛']);
 const handles=stage=>Object.hasOwn(profiles,stage);
 const art=(stage,impact=false)=>'boss-fx/'+stage+(impact?'-hit':'')+'.webp';
 const reduced=()=>matchMedia('(prefers-reduced-motion: reduce)').matches;
 const tau=Math.PI*2,pi=Math.PI,{cos,sin,sqrt}=Math;
 const clamp=v=>Math.max(0,Math.min(1,v)),mixTo=(a,b,t)=>a+(b-a)*t;
 const part=(p,a,b=1)=>clamp((p-a)/(b-a));
 const ease=t=>1-(1-clamp(t))**3;
 const white='#fffdf3';
 function cue(stage,action,h,count){
   if(!handles(stage))return;
   if(action.i)return count&&(stage===15||stage===32)?'hit'+stage:null;
   const name=action.cast?.name;
   if(!name||!count&&!support.has(name))return;
   if(signature.has(name)&&h>=count-1)return 'heavy'+stage;
   return count?'hit'+stage:stage===17&&name==='戦鬼の咆哮'?'roar':'ward';
 }
 function prepare(stage,actions){
   const ids=new Set();
   for(const a of actions){
     const n=a.hits.length;
     if(signature.has(a.cast?.name)&&!reduced()){
       battleArt.load(art(stage),'high');
       if(n)battleArt.load(art(stage,true),'high');
       ids.add('rise'+stage);
     }
     if(n>1)ids.add(cue(stage,a,0,n));
     ids.add(cue(stage,a,Math.max(0,n-1),n));
   }
   gameAudio.prepareBoss([...ids].filter(Boolean),'sector/');
 }
 function sound(stage,action,h,count,time=0){
   const id=cue(stage,action,h,count);
   if(!id)return false;
   const last=id.startsWith('heavy'),fast=effectSpeed()>1;
   const pitch=(action.cast?.form===2?.91:1)*(last?1:1+.062*(h%5))*(fast?(last?1.16:1.31):1);
   gameAudio.schedule('sector/'+id,time,pitch);
   return true;
 }
 // Non-musical one-shots rendered by the game's mixer. The rising layer
 // ends at contact. Separate short transients avoid piling up long tails.
 function mix(id,{layer,impact,metal,sword,glass,blast}){
   function foam(t,d,v){
     layer(t,d,4350,290,v,.015,3,1);
     layer(t,d,320,78,v*.8,.027,3,.85);
   }
   function bubbles(t,n,level){
     for(let i=0;i<n;i++){
       const f=275+(i*211)%786;
       layer(t+.036*i,.072,f,f*2.87,level/(1+i*.19),.006,4,.08);
     }
   }
   if(id.startsWith('rise')){
     layer(0,.896,155,3450,.24,.79,.17,1);
     switch(id){
       case 'rise4':
         layer(0,.88,55,146,.24,.64,.26,.08,1.8);
         for(let j=0;j<6;j++)layer(j*.127,.19,1640-j*166,67,.16,.006,4,.63,2);
         layer(.51,.37,1220,84,.16,.28,.4,.05,.45);break;
       case 'rise15':
         metal(534,.74,.12);layer(.05,.82,102,341,.17,.68,.3,.13);
         layer(.27,.61,370,1570,.09,.46,.3,.08,.6);break;
       case 'rise16':
         glass(799,.89,.13);
         layer(.1,.76,1930,525,.105,.67,.28,.02);
         layer(.15,.71,160,81,.15,.54,.25);break;
       case 'rise17':
         metal(929,.63,.17);metal(1268,.54,.09,.047);
         layer(.025,.38,6800,2140,.21,.019,3,1);
         layer(.51,.38,237,62,.24,.33,.18,.42);
         layer(.58,.3,610,8500,.55,.26,.12,1);break;
       case 'rise32':
         layer(0,.88,79,196,.22,.56,.31,.29,3.7);
         layer(.08,.73,166,74,.21,.25,.71,.49,2.1);
         bubbles(.48,9,.1);break;
       case 'rise33':
         glass(611,.88,.14);bubbles(.2,12,.085);
         layer(.15,.74,325,750,.12,.6,.2,.15,.57);break;
       case 'rise34':
         for(const t of [0,.38]){
           layer(t,.46,1140,1092,.16,.004,5);
           layer(t+.025,.43,2300,490,.16,.005,4,1);
         }
         layer(.4,.487,61,252,.19,.37,.15,.12,1.15);break;
       case 'rise35':
         layer(0,.89,86,58,.22,.53,.29,.23,1.17);
         layer(.05,.825,340,2480,.4,.7,.15,1);
         metal(290,.51,.13,.25);break;
     }
     return;
   }
   switch(id){
     case 'ward':glass(508,.58,.16);layer(0,.45,180,642,.17,.015,4,.28);break;
     case 'roar':impact(112);layer(0,.6,90,162,.21,.043,3,.25,2);break;
     case 'hit4':impact(98,.84,.38);layer(0,.32,572,48,.18,.012,4,.1,2);break;
     case 'heavy4':
       blast(82);layer(.012,.75,392,29,.25,.005,5,.12,1.3);
       for(let i=0;i<8;i++)layer(.05+i*.034,.146,730+i*342,102,.34-i*.024,.001,5,.8,1);
       impact(71,.7,.72,.15);break;
     case 'hit15':metal(836,.33,.115);impact(149,.73,.31);layer(0,.14,2646,241,.21,.002,4,.38);break;
     case 'heavy15':blast(108);metal(511,.87,.15);layer(.024,.64,3110,96,.21,.006,4,.51);break;
     case 'hit16':glass(1075,.31,.14);sword(810,.32,.64);break;
     case 'heavy16':glass(522,1,.21);impact(104,1,.84);layer(.033,.83,3080,168,.17,.003,5,.12,.46);bubbles(.15,6,.052);break;
     case 'hit17':sword(743,.29,.9);break;
     case 'heavy17':
       sword(426,.9,1.16);metal(994,.78,.13,.012);impact(88,1.23,.9,.048);
       layer(.044,.48,6500,276,.6,.004,5,1);layer(.078,.52,225,53,.18,.004,4,.53,1.1);break;
     case 'hit32':impact(114,.94,.29);layer(.006,.24,710,85,.29,.002,4,.33,2.33);break;
     case 'heavy32':impact(78,1.2,.8);layer(.01,.65,217,45,.37,.018,4,.22,2.1);foam(.019,.7,.34);break;
     case 'hit33':glass(726,.27,.108);impact(173,.74,.24);bubbles(.01,3,.13);break;
     case 'heavy33':impact(91,1,.87);glass(425,.98,.22);foam(.017,.88,.42);bubbles(.16,9,.09);break;
     case 'hit34':impact(107,.95,.32);metal(277,.285,.16);layer(.004,.19,3670,150,.45,.003,4,1);break;
     case 'heavy34':blast(74);metal(197,.59,.15);bubbles(.1,13,.1);impact(109,.67,.53,.108);break;
     case 'hit35':sword(488,.43,.78);foam(.01,.35,.39);break;
     case 'heavy35':impact(82,1.2,.9);foam(0,.96,.68);foam(.116,.84,.39);impact(91,.64,.7,.165);break;
   }
 }

 function cast(stage,info,sprite,streams,group,hits,slot=0){
   const name=info?.name,arrival=info?.arrival;
   const extra=slot&&(stage===15||stage===32);
   if(!motion||!handles(stage)||!sprite||(!arrival&&(!extra&&!name||!hits&&!support.has(name))))return;
   const arena=sprite.closest('.battle'),field=arena?.querySelector('.field');
   if(!field)return;
   const rect=arena.getBoundingClientRect();
   if(!rect.width||!rect.height)return;
   const unit=1280/rect.width,height=Math.ceil(rect.height*unit),tall=height>1050;
   const point=el=>{
     const r=el.getBoundingClientRect();
     return {x:(r.left+r.width*.5-rect.left)*unit,y:(r.top+r.height*.48-rect.top)*unit,r:r.height*unit*.5};
   };
   const source=point(sprite),{x:sx,y:sy}=source;
   const targets=[];
   if(hits)streams.forEach(({root},j)=>{
     const el=root?.querySelector('.sprite');
     if(el&&group[j]?.hits.length)targets.push({...point(el),j});
   });
   if(hits&&!targets.length)return;
   const average=key=>targets.reduce((n,t)=>n+t[key],0)/targets.length;
   const x=hits?average('x'):sx,y=hits?average('y'):sy;
   const scale=tall?1.46:1,small=targets.length>1,reach=scale*(small?.69:1);
   const floor=y+(hits?average('r'):source.r)*.85;
   const ceiling=(arena.querySelector('header').getBoundingClientRect().bottom-rect.top)*unit;
   const center=(sx+x)*.5;
   const sky=Math.max(ceiling+99*scale,y-(tall?355:43));
   const [ink,accent,dark]=profiles[stage];
   const evolved=info?.form===2,heavy=signature.has(name);
   const calm=reduced();
   const windup=arrival||extra?0:calm?65:heavy?signature.get(name):!hits?105:stage===17?148:124;
   const lead=windup+210,tail=heavy?474:extra?238:342;
   const duration=700+150*Math.max(0,hits-1);
   const canvas=document.createElement('canvas');
   // The layered glows in sector 1 can reset the shared GPU context on Edge.
   // Prefer software for these casts, with at most one 1280 × 720 frame's
   // worth of pixels even on tall phones. Keep the full logical field.
   const software=stage<32&&heavy&&!calm;
   const limit=software?Math.min(1,Math.sqrt(720/height)):1;
   const density=battleArt.sizeEffect(canvas,rect,height,limit);
   const c=canvas.getContext('2d',software?{willReadFrequently:true}:undefined);
   if(!c)return;
   // Discard only the overlay on loss. The combat clock still owns each hit.
   canvas.oncontextlost=()=>canvas.remove();
   c.scale(density,density);
   c.beginPath();c.rect(0,ceiling,1280,height-ceiling);c.clip();
   canvas.className='sectorBossFX';
   canvas.dataset.move=name||'';
   canvas.dataset.boss=stage;
   canvas.setAttribute('aria-hidden','true');
   arena.append(canvas);
   const get=battleArt.texture||battleArt.image;
   const texture=heavy&&!calm?get(art(stage)):null;
   const burst=heavy&&hits&&!calm?get(art(stage,true)):null;
   const speed=effectSpeed(),start=performance.now(),clock=()=>(performance.now()-start)*speed;
   const contacts=[];
   let beat=0,launchAt=0,impactAt=null;
   if(heavy&&!calm)gameAudio.play('sector/rise'+stage,900*speed/lead);
   // All distances are expressed in the same 1280-wide space as the sprites.
   function at(X,Y,a,draw){
     c.save();c.translate(X,Y);c.rotate(a);draw();c.restore();
   }
   function fade(v,draw){
     if(v<=0)return;
     c.save();c.globalAlpha*=clamp(v);draw();c.restore();
   }
   function path(pts){
     c.beginPath();c.moveTo(pts[0],pts[1]);
     for(let i=2;i<pts.length;i+=2)c.lineTo(pts[i],pts[i+1]);
   }
   function fill(pts,color){
     path(pts);c.closePath();c.fillStyle=color;c.fill();
   }
   function line(pts,color=ink,w=1){
     path(pts);c.strokeStyle=color;c.lineWidth=w;c.stroke();
   }
   function light(pts,w=3,color=ink){
     line(pts,color+'38',w*3.6);line(pts,color,w*1.4);line(pts,white,w*.43);
   }
   function ring(X,Y,r,b=1,color=ink,w=2,a=0,start=0,end=tau){
     if(r<=0||b<=0)return;
     c.beginPath();c.ellipse(X,Y,r,r*b,a,start,end);
     c.lineWidth=w;c.strokeStyle=color;c.stroke();
   }
   function gradient(g,colors){
     colors.forEach((color,i)=>g.addColorStop(i/(colors.length-1),color));
     return g;
   }
   function glow(X,Y,r,color=ink,hot=true){
     if(r<=.1)return;
     const g=c.createRadialGradient(X,Y,0,X,Y,r);
     g.addColorStop(0,hot?white:color);g.addColorStop(.19,color+'d2');g.addColorStop(.54,color+'43');g.addColorStop(1,color+'00');
     c.fillStyle=g;c.fillRect(X-r,Y-r,r*2,r*2);
   }
   function star(X,Y,r,a=0,col=ink){
     if(r<=0)return;
     at(X,Y,a,()=>{
       glow(0,0,.46*r,col);
       const d=.043*r;
       fill([-r,0,-d,-d,0,-.62*r,d,-d,r,0,d,d,0,.62*r,-d,d],white);
     });
   }
   // Use a procedural core during a cold load or an unavailable image.
   function stamp(X,Y,w,a=0,base=ink){
     if(w<=0)return;
     at(X,Y,a,()=>{
       if(texture?.naturalWidth){
         const h=w*texture.naturalHeight/texture.naturalWidth;
         c.drawImage(texture,-w/2,-h/2,w,h);
       }else{
         glow(0,0,w*.5,base);
         ring(0,0,w*.32,1,white,2);
         for(let i=0;i<3;i++)ring(0,0,w*.45,.32,base,3,i*pi/3);
       }
     });
   }
   function burstAt(X,Y,w,a=0,mirror=1){
     if(!burst?.naturalWidth||w<=0)return;
     at(X,Y,a,()=>{
       c.scale(mirror,1);
       const h=w*burst.naturalHeight/burst.naturalWidth;
       if(stage===16){
         // The tips of the crescent wrap around a neighbour in the atlas.
         path([-w,-h,w,-h,w,-h*.26,w*.22,-h*.24,w*.22,h*.27,w,h*.32,w,h,-w,h]);
         c.clip();
       }
       c.drawImage(burst,-w/2,-h/2,w,h);
     });
   }
   function ray(A,B,X,Y,w,t=1,color=ink){
     const L=Math.hypot(X-A,Y-B)*clamp(t);
     if(w<.15||!L)return;
     at(A,B,Math.atan2(Y-B,X-A),()=>{
       const g=gradient(c.createLinearGradient(0,-2*w,0,2*w),
         [color+'00',color+'36',color,white,color,color+'36',color+'00']);
       fill([0,0,L*.14,-2*w,L*.82,-2*w,L,0,L*.82,2*w,L*.14,2*w],g);
       fill([0,0,L*.08,-w*.25,L*.82,-w*.12,L,0,L*.82,w*.12,L*.08,w*.25],white);
       glow(0,0,1.8*w+3,color);
       glow(L,0,2.3*w+6,color);
     });
   }
   function arc(X,Y,a,r,color=ink,wide=1){
     at(X,Y,a,()=>{
       const g=gradient(c.createLinearGradient(-r,0,r,0),[color+'00',color,white,color,color+'00']);
       c.beginPath();c.moveTo(-r,r*.31);
       c.quadraticCurveTo(0,-r*.64,r,r*.31);c.quadraticCurveTo(0,r*(-.64+.24*wide),-r,r*.31);
       c.fillStyle=g;c.fill();
       for(let i=0;i<3;i++){
         c.beginPath();c.moveTo(-r,r*(.31+.04*i));c.quadraticCurveTo(0,-r*(.64+i*.077),r,r*.31);
         c.strokeStyle=i?color:white;c.lineWidth=i?1.3:3;c.stroke();
       }
     });
   }
   function splinter(X,Y,d,a,col){
     const dx=cos(a)*d,dy=sin(a)*d;
     fill([X-dx,Y-dy,X+dy*.17,Y-dx*.17,X+dx*.46,Y+dy*.46,X-dy*.17,Y+dx*.17],col);
   }
   function rock(X,Y,d,a){
     at(X,Y,a,()=>{
       c.scale(d,d);
       const shape=[-1,-.32,-.23,-1,.72,-.76,1,.36,.35,.82,-.81,.52,-1,-.32];
       fill(shape,'#0d0821');fill([-1,-.32,-.23,-1,.72,-.76,-.14,-.07],'#593079');
       fill([1,.36,.35,.82,-.14,-.07,.72,-.76],ink+'75');
       line(shape,ink,1.5/d);line([-.81,.52,-.14,-.07,-1,-.32],accent,.85/d);
     });
   }
   // An engraved arc is drawn in perspective on the ground or face-on in air.
   function seal(X,Y,r,a,b=1,n=32,color=ink){
     if(r<1)return;
     at(X,Y,0,()=>{
       c.scale(1,b);c.rotate(a);
       ring(0,0,r,1,color,3);ring(0,0,.946*r,1,white,1.25);
       for(let i=0;i<n;i++){
         const u=i*tau/n,h=i%4===0;
         const vx=cos(u),vy=sin(u),s=h?.76:.89;
         line([vx*r*s,vy*r*s,vx*r*.948,vy*r*.948],h?white:color,h?2.4:1.3);
         if(h){
           ring(0,0,r*1.08,1,color,1.8,0,u+.05,u+tau*4/n-.05);
           splinter(vx*r,vy*r,.18*r,u+pi,white);
         }
       }
     });
   }
   function bubbles(X,Y,r,t,n=15){
     for(let i=0;i<n;i++){
       const k=(i*.678+t*.45)%1;
       const px=X+r*(.85*sin(i*18.3)+.13*cos(9*k+i)),py=Y+r*(.74-1.65*k);
       const d=(2+(i*5)%9)*scale;
       ring(px,py,d,1,ink+'a1',1.2);
       ring(px,py,d*.76,1,white,1.7,0,3.8,4.82);
     }
   }
   function foam(X,Y,w,t,n=28){
     for(let i=0;i<n;i++){
       const k=(t+i*.618)%1,side=i%2?1:-1;
       const u=(.28+.66*(i*37%53)/53);
       const px=X+side*w*(.21+u*k),py=Y-w*4*k*(1-k)*(.2+.51*(i%7)/7);
       const a=Math.atan2((2*k-1)*1.24,side*u);
       splinter(px,py,w*(.025+.047*(i%4)/4),a,i%3?white:ink);
     }
   }
   function flareField(X,Y,r,t){
     for(let i=0;i<42;i++){
       const a=i*2.4,tick=(i*.734+t)%1,d=r*(.34+tick*.85);
       const px=X+cos(a)*d,py=Y+sin(a)*d*.66;
       const length=(8+i%9)*sin(tick*pi)*scale;
       if(i%6===0)star(px,py,length*1.65,.3*t);else splinter(px,py,length,a,i%3?ink:accent);
     }
   }

   // The singularity pulls debris out of its actual occupied slots. A clean
   // board still collapses, with a smaller core and no large satellites.
   function gravity(p,end,time){
     const count=info.rubble||0,drop=part(p,.72)**2;
     const X=mixTo(sx,x,ease(p*1.5)),Y=mixTo(sy,sky,ease(p*1.5))+(y-sky)*drop;
     const r=(111+13*count+(evolved?14:0))*scale;
     const size=r*ease(p*1.93)*(1-drop*.81+end*.48);
     fade(1-end,()=>{
       for(let i=0;i<26;i++){
         const angle=i*tau/32-time*.51;
         const curve=[];
         for(let j=0;j<=12;j++){
           const u=j/12,d=(size*.23+r*3*u*u)*(1+.16*sin(i));
           const a=angle+u*u*1.64;
           curve.push(X+cos(a)*d,Y+sin(a)*d*.58);
         }
         line(curve,i%4?ink+'38':white+'76',i%4?1.1:1.7);
       }
       seal(x,floor,scale*(54+132*ease(p*1.7)+100*end),-time,.18);
       glow(X,Y,size*1.63,ink,false);
       for(const side of [-1,1]){
         const a=-.28+side*.21*sin(time*1.8);
         ring(X,Y,size*1.38,.25,accent+'bf',2,a);
         ring(X,Y,size*1.53,.29,ink,1.5,a);
       }
       stamp(X,Y,2*size,-.3+time*.41);
       for(let i=0;i<24+count*6;i++){
         const a=i*2.4+time*(1.5+i%4)+drop*1.62,d=size*(.68+(i%9)*.17)+r*(1-p)*.86;
         const px=X+cos(a)*d,py=Y+sin(a)*d*.63;
         if(i<count||i%7===6)rock(px,py,(i<count?16:7)*scale,.3*i-4*time);
         else splinter(px,py,scale*(6+i%8),a-1.22,i%3?ink:white);
       }
       if(drop){
         for(let i=0;i<7;i++){
           const k=(drop+i/7)%1;
           ring(X,sky+(floor-sky)*k,r*(1-k*.6),.19,i%3?ink:white,1+3*k);
         }
         star(X,Y,199*drop*(1-end)**3,-.08);
       }
     });
     if(end)fade((1-end)**2,()=>{
       const d=r*(.24+2.6*sqrt(end));
       for(let i=0;i<15;i++){
         const a=i*2.4,dx=cos(a)*d,dy=sin(a)*d*.63;
         light([x,y,x+dx*.32,y+dy*.37,x+dx*.49-13,y+dy*.41,x+dx*.66,y+dy*.79,x+dx,y+dy],i%4?1:3);
       }
       ring(x,y,d,.5,white,7*(1-end),-.19);
     });
   }
   function solar(p,end,time){
     const nova=name==='超新星',q=part(p,.67),open=ease(p*1.59);
     const X=mixTo(sx,center,open),Y=mixTo(sy,sky,open);
     const r=(nova?124:98)*scale*open*(1-(nova?.69:.25)*q*q);
     fade(1-end,()=>{
       glow(X,Y,r*2.15,accent);
       for(let i=0;i<36;i++){
         const a=i*tau/36+time*.5,d=r*(1.5+.42*sin(i*17+time*4));
         const u=cos(a),v=sin(a),w=i%3?1.25:3.5;
         fill([X+u*r*.58+v*w,Y+v*r*.58-u*w,X+d*u,Y+d*v,X+u*r*.58-v*w,Y+v*r*.58+u*w],i%3?ink+'9e':white);
       }
       for(const s of [-1,1]){
         for(let i=0;i<7;i++)at(X+s*r*.58,Y+r*(.36-i*.095),s*(-.04-.1*i-.21*p),()=>{
           const d=r*(1.1+i*.139),w=r*(.14+i*.01);
           c.scale(s,1);
           const g=gradient(c.createLinearGradient(0,0,d,0),[accent+'5e',i%2?ink:accent,white]);
           c.beginPath();c.moveTo(0,0);c.quadraticCurveTo(d*.57,w*.74,d,-w*.91);
           c.quadraticCurveTo(d*.66,w*1.72,0,w);c.fillStyle=g;c.fill();
           c.beginPath();c.moveTo(0,0);c.quadraticCurveTo(d*.57,w*.74,d,-w*.91);
           c.strokeStyle=white;c.lineWidth=1.3;c.stroke();
         });
       }
       stamp(X,Y,r*2.05,time*.29);
       star(X+r*.54*cos(time*3),Y+r*.54*sin(time*3),r*.96,-.16);
       for(const target of targets){
         const {x:A,y:B}=target;
         seal(A,B+target.r*.82,reach*(115*open+86*end),time*1.2,.22);
         if(nova){
           if(q>0)ray(X,Y,A,B,reach*(3+34*q*q),q*q,ink);
         }else{
           for(let i=-2;i<=2;i++){
             const px=A+i*76*reach,py=ceiling+10+Math.abs(i)*17;
             star(px,py,54*open,.2);
             ray(px,py,A,B+7*i,reach*(i?8:23)*q,part(q,Math.abs(i)*.08),i?accent:ink);
           }
         }
       }
       if(nova&&end){
         const size=sqrt(end)*scale;
         glow(X,Y,326*size,ink);
         for(let i=0;i<27;i++){
           const a=i*tau/27+time*.28,d=(414+i%4*118)*size;
           const dx=cos(a)*d,dy=sin(a)*d*.76,w=(4+i%3*9)*scale;
           const g=gradient(c.createLinearGradient(X,Y,X+dx,Y+dy),[white,ink+'dd',accent+'00']);
           fill([X+w*sin(a),Y-w*cos(a),X+dx,Y+dy,X-w*sin(a),Y+w*cos(a)],g);
         }
         stamp(X,Y,72*scale+185*size,time*.29);
       }
     });
   }
   function lunar(p,end,time){
     const eclipse=!hits,grow=ease(p*1.46),fall=part(p,.71);
     const X=eclipse?mixTo(sx,640,grow):center,Y=sky+10*scale;
     const r=(eclipse?104:111)*scale*grow;
     fade(1-end,()=>{
       glow(X,Y,2.1*r,ink,false);
       for(let j=0;j<3;j++)ring(X,Y,r*(1.22+j*.19),.41,j===1?white:ink,1.5,time*.27+j*pi/3);
       for(let i=0;i<7;i++){
         const a=tau*i/7-time*.8,d=r*1.48;
         const px=X+cos(a)*d,py=Y+sin(a)*d*.7;
         star(px,py,scale*(13+13*sin(3*a+time)**2),time*.31);
         line([px,py,px,py+r*(.38+.58*sin(i)**2)],ink+'88');
       }
       stamp(X,Y+r*.073,2*r);
       if(eclipse){
         c.beginPath();c.arc(X-r*1.92*(1-p)**2,Y,r*.801,0,tau);
         c.fillStyle='#0b0526';c.fill();
         ring(X,Y,.826*r,1,'#ee70b6',2.5);
         star(X+r*.78,Y,105*p,-.23,'#ff557d');
       }
       for(let i=0;i<36;i++){
         const u=(time*.86+i*.469)%1,A=X+sin(i*4.271)*scale*430,B=ceiling+u*(floor-ceiling);
         line([A,B,A-9*scale,B+43*scale],ink+'70',1.3);
         if(i%3===0)star(A,B,18*u*scale,.15);
       }
       for(const t of targets){
         const A=t.x,B=t.y;
         seal(A,B+t.r*.8,reach*(54+89*p+60*end),time,.16);
         for(const s of [-1,1]){
           const a=s*(.35+fall*1.1),d=scale*(1-fall);
           const px=mixTo(X,A,fall)+s*d*97,py=mixTo(Y,B,fall)-d*37;
           if(burst?.naturalWidth){
             fade(grow*(1-end),()=>burstAt(px,py,reach*(74+113*fall+95*end),a*.68,-s));
           }else arc(px,py,a,reach*(84+108*p+81*end),s<0?accent:ink);
         }
         if(fall>0){
           ray(X,Y,A,B,reach*(4+16*fall),fall**2);
           ray(A+42*reach,ceiling,A-19*reach,B+t.r*.65,31*reach*fall,fall**2);
         }
       }
     });
   }
   // Swing around a grip at the swordsman's hand. The edge travels on the
   // same arc as its trail, then leaves a split through the contact point.
   function greatsword(p,end,time){
     const draw=ease(p*1.92),q=part(p,.72)**2;
     const A=sx-47*scale,B=sy+27*scale;
     const aim=Math.atan2(B-y,A-x)-pi;
     const angle=mixTo(tall?-1.96:-2.66,aim-.12,q)-.32*end;
     const L=Math.max(252,Math.hypot(A-x,B-y)+116*scale)*draw*(tall?.86+.14*q:.64+.36*q);
     fade(1-part(end,.02,.71),()=>{
       at(A,B,0,()=>{
         for(let i=0;i<19;i++){
           const radius=L*(.45+i*.032);
           const from=angle+(i%5)*.013;
           const gradient=c.createLinearGradient(-L,0,0,0);
           gradient.addColorStop(0,i%6?ink+'55':white);gradient.addColorStop(1,accent+'00');
           ring(0,0,radius,1,gradient,i%4?2:7,0,from,from+.05+q*(1.15-.017*i));
         }
         if(q){
           const g=c.createRadialGradient(0,0,0,0,0,L);
           g.addColorStop(0,ink+'00');g.addColorStop(.8,ink+'95');g.addColorStop(1,accent+'00');
           c.beginPath();c.moveTo(0,0);c.arc(0,0,L,angle,angle+.94*q);c.closePath();c.fillStyle=g;c.fill();
         }
       });
       const dx=L*cos(angle),dy=L*sin(angle);
       ray(A,B,A+dx,B+dy,(7+17*q)*draw,1,accent);
       stamp(A+dx*.427,B+dy*.427,L*.858,angle+pi/4);
       star(A+dx*.12,B+dy*.12,(55+86*draw)*scale,-.17);
     });
     fade(1-end,()=>{
       const e=part(p,.34,.73);
       // Thin sight line holds for a fraction before the actual swing.
       const V=y+(x-640)*.2;
       at(640,V,-.2,()=>{
         const w=(1.4+7*q)*scale;
         if(e)light([-691*e,0,691*e,0],w,accent);
         if(q>.32)fade((q-.32)*1.38*(1-part(end,.16,.56)),()=>burstAt(246-351*q,16,980*q,.057));
         if(end){
           const cut=scale*(6+48*sin(end*pi)*(1-end));
           fill([-702,0,-239,-cut*.7,56,-cut,700,0,86,cut,-285,cut*.61],'#120412');
           light([-702,0,-239,-cut*.7,56,-cut,700,0],5);
           light([-702,0,-285,cut*.61,86,cut,700,0],3,accent);
         }
       });
       if(evolved&&q)arc(x,y,-1.09,312*q*scale,accent,1.63);
       for(const t of targets){
         if(q)arc(t.x,t.y,.6-q*1.27,245*reach*q+end*85,ink,2);
         if(end)for(let i=0;i<8;i++){
           const a=i*2.4;
           const d=reach*(70+(i%5)*23)*ease(end*4);
           light([t.x,t.y,t.x+cos(a)*d*.6,t.y+sin(a-.17)*d*.42,t.x+cos(a)*d,t.y+sin(a)*d],1.6,accent);
         }
       }
     });
   }

   // Let the previous bite reopen while the next one winds up. A soft
   // aperture reveals the party without slicing through the painted teeth.
   function devour(p,end,time,u,t){
     const open=ease(p*1.51),bite=part(u,beat?.52:.76)**2;
     const since=time*1000-(contacts.at(-1)?.at??-1000);
     const close=Math.max(bite*(1-part(t,.035,.34)),1-part(since,15,100));
     const d=scale*(144+22*evolved)*open;
     if(!d)return;
     const X=mixTo(sx,x,open),Y=mixTo(sy,y,open);
     fade(1-end,()=>{
       for(const s of [-1,1])for(let i=0;i<3;i++){
         const startAngle=s*(1.25+i*.66+time*.32);
         const outer=[],inner=[];
         for(let j=0;j<=28;j++){
           const z=j/28,a=startAngle+z*s*(1.57+close*.68)+.15*sin(4*time+6*z);
           const r=d*(.73+z*1.3),w=14*scale*(1-z);
           outer.push(X+cos(a)*(r+w),Y+sin(a)*(r+w)*.6);
           inner.unshift(X+cos(a)*(r-w),Y+sin(a)*(r-w)*.6);
         }
         fill(outer.concat(inner),dark+'c9');
         line(outer,ink+'bd',1.9);line(inner,accent+'a9',1.2);
       }
       bubbles(X,Y,d*1.35,time,30);
       ring(X,Y,d*1.14,.95,ink,3,-.1);
       at(X,Y,sin(time*2)*.105,()=>{
         for(const s of [-1,1]){
           const size=d*(1.06+.035*sin(time*9)),gap=-d*(.002+.21*close);
           c.save();c.translate(0,gap*s);
           if(texture?.naturalWidth){
             const w=texture.naturalWidth,h=texture.naturalHeight,H=size*h/w;
             c.drawImage(texture,0,s<0?0:h/2,w,h/2,-size,s<0?-H:0,2*size,H);
             c.restore();continue;
           }
           ring(0,0,size,.96,ink,7,0,s>0?0:pi,s>0?pi:tau);
           for(let i=-5;i<=5;i++){
             const z=i/6,A=z*size*.7,B=s*size*(.56-.21*z*z);
             const len=(.22+.086*(i%2===0)+.08*close)*size;
             const base=size*.053,tip=A*.84;
             fill([A-base,B,A+base,B,tip,B-s*len],ink+'dc');
             line([A-base,B,tip,B-s*len,A+base,B],white,1.8);
           }
           c.restore();
         }
         if(texture?.naturalWidth){
           c.globalCompositeOperation='destination-out';
           c.scale(1,.69-.39*close);
           c.fillStyle=gradient(c.createRadialGradient(0,0,0,0,0,d*.82),['#000','#000e','#000a','#0000']);
           c.fillRect(-d,-d,2*d,2*d);
         }
       });
       if(close)for(const target of targets){
         for(let i=0;i<3;i++)arc(target.x+(i-1)*28,target.y,-1.13,reach*117*close,i===1?white:ink);
       }
     });
   }
   // The rose window remains in place through the volley. Every pane fires
   // into the corresponding real impact, including a shortened combo.
   function prayer(p,end,time,u,t){
     const last=name==='終末の洗礼',r=scale*(last?123:96)*ease(p*1.56);
     const X=center,Y=sky+(tall?0:12);
     const q=part(u,beat?0:.67),k=1-t;
     fade(1-end,()=>{
       const spread=scale*(last?342:245);
       for(let j=-3;j<=3;j++){
         const A=X+spread*j/3,top=Y+Math.abs(j)*18;
         const g=gradient(c.createLinearGradient(A,top-r,A,floor+36),[ink+'00',ink+'54',ink+'00']);
         fill([A-r*.2,top-r,A+r*.2,top-r,A+r*.76,floor+36,A-r*.16,floor+36],g);
         if(j){
           light([A,top-r*.44,A,floor],1.5);
           for(const s of [-1,1]){
             c.beginPath();c.moveTo(A,top-r*.51);
             c.quadraticCurveTo(A+s*36,top-r*.25,A+s*36,top+r*.37);
             c.lineTo(A+s*36,floor);c.strokeStyle=ink+'ad';c.lineWidth=1.7;c.stroke();
           }
         }
       }
       glow(X,Y,r*1.85,accent);
       seal(X,Y,r*1.12,-time*.37,1,48);
       stamp(X,Y,r*2,time*.227);
       star(X,Y,r*.78+32*q*k,time*.5);
       bubbles(x,y,208*scale,time,25);
       for(const target of targets){
         const {x:A,y:B,r:R}=target;
         for(let i=0;i<3;i++)ring(A,B+.85*R-i*9,reach*(94+i*18+18*sin(i+time*4)),.19,i===1?white:ink,2,0,i+time*4,i+time*4+5.2);
         const power=beat===hits-1&&last;
         const theta=(beat%2?1:-1)*(.52+(beat%3)*.64);
         const ox=X+r*cos(theta),oy=Y+r*sin(theta);
         if(k)fade(k,()=>{
           if(power)for(let i=-2;i<=2;i++)ray(A+i*53*reach,ceiling,A+i*19*reach,B+51*reach,(i?9:33)*reach,q,Math.abs(i)===1?accent:ink);
           ray(ox,oy,A,B,reach*(power?21:12)*(q+.12),q);
           const px=mixTo(ox,A,q),py=mixTo(oy,B,q);
           star(px,py,(power?98:61)*reach,q+time);
           splinter(px,py,reach*(power?72:41),Math.atan2(B-oy,A-ox),white);
         });
       }
       foam(x,floor,156*scale,time*.86,18);
     });
   }
   function reticle(A,B,r,a){
     for(let j=0;j<4;j++){
       const angle=a+j*pi/2;
       ring(A,B,r,1,ink,3,0,angle+.14,angle+1.16);
       at(A,B,angle,()=>{
         line([r*.58,0,r*1.31,0],white,1.5);
         fill([r*.7,0,r*.91,-4,r*.91,4],'#ff6858');
       });
     }
     ring(A,B,r*.5,1,ink+'b4',1.4);
   }
   function salvo(p,end,time,u,t){
     const open=ease(p*1.69),q=part(u,beat?0:.59),head=sx-29*scale;
     const size=scale*(evolved?134:118);
     fade(1-end,()=>{
       for(let i=0;i<3;i++){
         const k=(time*.87+i/3)%1;
         fade(1-k,()=>ring(head,sy,size*(.75+k),.97,ink,2+k*3));
       }
       // An arc of loaded warheads. Destroyed torpedoes never appear.
       for(let i=beat;i<hits;i++){
         const a=(i-(hits-1)*.5)*.44;
         const ox=head-cos(a)*size*open,oy=sy+sin(a)*size*.74*open;
         if(i!==beat){
           fade(.86*open,()=>{
             glow(ox,oy,32*scale,ink);stamp(ox,oy,84*scale,-a*.43);
             star(ox-31*scale,oy+13*sin(a),17*scale,0,'#ff4437');
           });
           continue;
         }
         for(const target of targets){
           const {x:A,y:B}=target;
           const arch=((i%2?1:-1)*(46+i%3*27))*reach;
           const travel=v=>[mixTo(ox,A,v),mixTo(oy,B,v)+sin(pi*v)*arch];
           reticle(A,B,(113-50*q+22*t)*reach,time*1.79);
           const path=[],k=q*q*.37+q*.63;
           for(let j=0;j<=15;j++)path.push(...travel(k*j/15));
           fade((1-t)**1.5,()=>{
             if(k>0){
               light(path,(evolved?9:6)*reach);
               for(let j=2;j<15;j+=3){
                 const [px,py]=travel(k*j/15);
                 ring(px,py,reach*(25-j*.68),.34,white+'b3',1.5,pi*.5);
                 bubbles(px,py,24*reach,time,3);
               }
             }
             const [px,py]=travel(k),turn=Math.atan2(oy-B-pi*arch*cos(k*pi),ox-A);
             const w=(i===hits-1?166:119)*reach*open;
             if(texture?.naturalWidth)stamp(px+w*.25*cos(turn),py+w*.25*sin(turn),w,turn);
             else ray(px+w*cos(turn),py+w*sin(turn),px,py,reach*14,1,accent);
             star(px-w*.105*cos(turn),py-w*.105*sin(turn),42*reach,0,'#ff4437');
           });
         }
       }
     });
   }
   function trident(X,Y,L,a){
     at(X,Y,a,()=>{
       const d=L/300;
       if(d<=0)return;
       c.scale(d,d);
       const gold=gradient(c.createLinearGradient(-16,0,16,0),['#9d5a26',accent,white,'#b8832d','#ffe787']);
       fill([-5,0,5,0,8,-212,-8,-212],gold);
       for(const s of [-1,0,1]){
         const A=40*s,B=s?-263:-300;
         if(s){
           line([0,-165,A*.91,-189,A,B+20],gold,9);
           line([0,-165,A*.91,-189,A,B+20],white,2);
         }
         fill([A,B,A+13,B+59,A+1,B+49,A-13,B+59],gold);
         light([A,B,A,B+70],2,accent);
       }
       fill([-22,-195,0,-235,22,-195,0,-167],gold);glow(0,-198,18,ink);
     });
   }
   function deluge(p,end,time,u,t){
     const rage=name==='海王の憤怒・天地海嘯',open=ease(p*1.62);
     const q=part(u,beat?0:.52),go=ease(q*q);
     const X=mixTo(sx-54*scale,x+75*scale,go),Y=floor;
     const r=scale*(rage?320:evolved?291:264)*open;
     const direction=evolved&&beat===1?-1:1;
     fade(1-end,()=>{
       for(let i=0;i<5;i++){
         const crest=[],base=Y+scale*(18+i*14)-35*q;
         for(let j=0;j<=128;j++){
           const xx=1280*j/128;
           const yy=base+scale*(11*sin(j*.255+i+time*5)+4*sin(j*.65+time*7))-
             (36+9*i)*scale*Math.exp(-(((xx-X)/(170*scale))**2));
           crest.push(xx,yy);
         }
         const g=gradient(c.createLinearGradient(0,base-110*scale,0,base+66*scale),[ink+'ba','#007cb2bc','#031c5400']);
         fill(crest.concat([1280,base+76*scale,0,base+76*scale]),g);line(crest,i%2?ink+'95':white+'89',1.6);
       }
       const size=r*(1-t*.44);
       at(X,Y-size*.42,-.067+.09*q,()=>{
         c.scale(1,direction);
         glow(0,-size*.25,size*.74,ink,false);
         if(texture?.naturalWidth)stamp(0,0,size,-.13*q);
         else arc(0,0,1.49,size*.64,ink,3);
       });
       foam(X,Y,size*.76,time*1.18,48);
       if(evolved||rage)for(let i=-1;i<=1;i++){
         const px=X+i*size*.58,py=Y-size*.76;
         const zig=[];
         for(let j=0;j<9;j++)zig.push(px+cos(j*64+i+beat)*17,ceiling+(py-ceiling)*j/8);
         light(zig,2+2*(i===0),i?ink:accent);
       }
       const crowns=info.majesty||0;
       for(let i=0;i<crowns;i++){
         const a=(i-(crowns-1)/2)*.43;
         const d=scale*135;
         star(sx+d*sin(a),sy-d*.81*cos(a),32*open*scale,0,accent);
       }
       for(const target of targets){
         const px=mixTo(sx,target.x,go),py=mixTo(sy,target.y,go);
         const angle=-pi/2+.43*(1-go)-.14*beat;
         const L=reach*(rage?274:223)*open;
         trident(px-L*.79*sin(angle),py+L*.79*cos(angle),L,angle);
         if(rage&&q>.4)ray(px+L*.76,py,px,py,9*reach,1,accent);
         if(t)foam(target.x,target.y+target.r*.6,reach*(140+70*t),t*.45,16);
       }
     });
   }

   function ward(p,end,time){
     const size=(source.r+20)*ease(p*1.4)*(1+.36*end);
     fade(1-end,()=>{
       seal(sx,sy+source.r*.82,size*1.24,time,.22);
       if(stage===4){
         for(let i=0;i<3;i++){
           const a=i*tau/3+time*4;
           rock(sx+cos(a)*size,sy+sin(a)*size*.69,19*scale,a);
         }
       }else if(stage===16){
         for(let i=0;i<3;i++)arc(sx,sy,pi+.55*i,time*33+size*(.7+i*.22));
       }else if(stage===17&&name==='戦鬼の咆哮'){
         for(let i=0;i<3;i++)ring(sx,sy,size*(.46+(time*1.3+i*.33)%1),.81,i===1?white:ink,3);
         flareField(sx,sy,size*1.5,time);
       }else{
         for(let i=0;i<6;i++){
           const a=i*pi/3+time*.65;
           const A=sx+cos(a)*size,B=sy+sin(a)*size*.76;
           if(stage===32){ring(A,B,21*scale,1.23);glow(A,B,19*scale)}
           else splinter(A,B,scale*(stage===17?48:25),a+pi*.5,i%2?ink:white);
         }
         ring(sx,sy,size,.88,ink,3);
         if(stage===15)seal(sx,sy-source.r*.78,size*.8,-time,.19);
       }
       star(sx,sy,49*p*scale);
     });
   }
   function strike(target,h,p,t,time){
     const {x:A,y:B}=target;
     const sign=h%2?-1:1;
     const q=part(p,h||extra?0:.38),v=q*q,dx=A-sx,dy=B-sy;
     const X=sx+v*dx,Y=sy+v*dy-sin(pi*v)*sign*43*reach;
     const r=reach*(extra?38:67),a=Math.atan2(dy,dx);
     fade(1-t,()=>{
       switch(stage){
         case 4:
           if(name==='重圧'){
             for(let i=0;i<4;i++){
               const y=mixTo(B-r*2.21,B+r*.65,v)-i*r*.37;
               ring(A,y,r*(1.7-i*.17),.24,i%2?ink:white,3);
               if(i===0)glow(A,y,r);
             }
             for(let i=-3;i<=3;i++)ray(A+i*24,B-r*2,A+i*24,B+r*.6,3,v);
           }else{
             glow(X,Y,r);ring(X,Y,.55*r,.32,white,3,sign*time*5);
             ring(X,Y,.75*r,.31,ink,2,-sign*time*5);
             c.fillStyle=dark;c.beginPath();c.arc(X,Y,r*.29,0,tau);c.fill();
           }
           break;
         case 15:{
           const rain=name==='光の雨',blade=name==='灼熱の剣',halo=name==='燃え盛る光輪';
           if(blade)arc(X,Y,-.68,2.8*r,ink,1.52);
           else if(halo){
             seal(X,Y,r*.82,time*4,.66,16);glow(X,Y,r*.67);
           }else{
             const ox=rain?A+sign*(h+1)*29:sx,oy=rain?ceiling+25:sy;
             const x=mixTo(ox,A,v),y=mixTo(oy,B,v);
             ray(ox,oy,x,y,r*.14);
             star(x,y,.95*r,time);
             splinter(x,y,r*.85,Math.atan2(B-oy,A-ox),white);
             if(name==='日輪昇華')seal(sx,sy,r*1.57*p,time);
           }
           break;
         }
         case 16:
           if(name==='新月'){
             glow(X,Y,r*.93);
             c.fillStyle=dark;c.beginPath();c.arc(X,Y,r*.55,0,tau);c.fill();
           }
           for(let i=0;i<2;i++)arc(X+i*12,Y-i*9,sign*(.71+q*.64),r*(1.48-i*.18),i?accent:ink);
           break;
         case 17:{
           const asura=name==='修羅連斬';
           const b=sign*(name==='双刃断ち'?1:.53);
           ray(sx,sy,X,Y,6*reach,1,asura?ink:accent);
           arc(X,Y,b,2.42*r,ink,1.52);
           if(asura)arc(X+20,Y-17,b,2.21*r,accent);
           break;
         }
         case 32:
           for(let i=0;i<4;i++)ring(X+(1-v)*i*22,Y,(.54+v+i*.2)*r,.37,i===1?white:ink,3,pi/2);
           if(!extra)bubbles(X,Y,r*1.31,time,12);
           break;
         case 33:
           if(name==='祈りの障壁')seal(sx,sy,source.r*1.19*ease(p),time);
           for(const s of [-1,1]){
             const path=[];
             for(let i=0;i<=28;i++){
               const l=v*i/28;
               path.push(sx+l*dx,sy+l*dy+s*r*sin(l*9+time*4)*sin(pi*l));
             }
             light(path,8);
           }
           bubbles(X,Y,r,time);star(X,Y,r*.85,time);
           break;
         case 34:
           reticle(A,B,r*(1.33-.61*p),-time);
           ray(X-cos(a)*r*1.82,Y-sin(a)*r*1.82,X,Y,r*.29);
           for(let j=0;j<3;j++)ring(X+j*19,Y,r*(.34+j*.14),.23,j===1?white:ink,2,a+1.57);
           if(name==='冥海装填'||name==='水葬準備')seal(sx,sy,source.r*1.08*p,-time);
           break;
         case 35:
           if(name.endsWith('防壁')){
             arc(X,Y,sign*.74,r*2.24);seal(sx,sy,source.r*1.21*ease(p),time);
           }else trident(X+1.78*r,Y,2.25*r,a+pi/2);
           foam(X,Y+r*.68,r,time,14);
           break;
       }
     });
   }
   // Preserve a brief afterimage of each actual contact while the next
   // projectile is in flight. A full block gets a cool, curved deflection.
   function contact(target,h,t){
     const hit=group[target.j]?.hits[h]?.event;
     if(!hit||t>=1)return;
     const guarded=!hit[5]&&hit[3]>0;
     const last=heavy&&h===hits-1,spread=sqrt(t);
     const r=(last?211:extra?76:122)*reach,n=last?48:extra?9:19;
     const {x:A,y:B}=target;
     if(burst?.naturalWidth){
       const k=ease(t*2.7),d=reach*(last?1:.63),base=B+target.r*.82;
       fade((1-part(t,.21,.9))*(guarded?.52:1),()=>{
         switch(stage){
           case 4:burstAt(A,B,(145+246*k)*d,t*.36);break;
           case 15:burstAt(A,B,(193+218*k)*d,-t*.31);break;
           case 32:burstAt(A,B,(151+119*k)*d,-.16+t*.29,h%2?-1:1);break;
           case 33:burstAt(A,base-(54+71*k)*d,(136+144*k)*d,0,h%2?-1:1);break;
           case 34:burstAt(A,B-27*d,(158+167*k)*d,(h%3-1)*.1);break;
           case 35:burstAt(A,base-(34+68*k)*d,(171+227*k)*d,0,h%2?-1:1);break;
         }
       });
     }
     fade((1-t)**1.47,()=>{
       if(guarded){
         const d=target.r*(.45+.27*spread);
         for(let i=0;i<3;i++)ring(A+.41*d,B,d+i*8,1.34,i===1?white:'#6ffbff',i===1?3:5,0,-1.29,1.29);
         star(A+1.3*d,B,d*.85,.42,'#a3fbff');
       }
       const flash=1-part(t,.03,.59);
       if(flash){
         glow(A,B,r*.49*flash,guarded?'#acffff':ink);
         const flare=burst?.naturalWidth&&stage!==17&&stage!==16?.51:1;
         star(A,B,r*(last?1.06:.68)*flash*flare,stage===17?-.26:(h%3-1)*.56,accent);
       }
       for(let i=0;i<n;i++){
         const a=i*2.4+h*.78;
         const d=r*(.35+((i*37)%29)/31)*spread;
         const px=A+cos(a)*d,py=B+sin(a)*d*.64+(stage===33?-1:1)*52*t*t;
         const len=reach*((i%7)*3+9)*(1-t);
         const col=i%4?i%3?ink:accent:white;
         if(last&&stage===4&&i%5===0)rock(px,py,reach*(3+i%9),a+t*6);
         else if(stage===33&&i%4===0)ring(px,py,len*.5,1,white,1.6);
         else if((stage===16||stage===15)&&i%6===0)star(px,py,len*1.3,a);
         else splinter(px,py,len,a,col);
       }
       if(last||!calm)ring(A,B,r*spread,.74,white,3*(1-t),h*.57);
       if(last)ring(A,B+target.r*.85,r*spread*1.76,.17,ink,6*(1-t));
     });
   }
   function atmosphere(p,end,time){
     fade((1-end)*ease(p*2.5),()=>{
       const bottom=Math.min(height,floor+190*scale);
       const shade=gradient(c.createLinearGradient(0,ceiling,0,bottom),
         [dark+'54','#0503179d','#04051f86',dark+'00']);
       c.fillStyle=shade;c.fillRect(0,ceiling,1280,bottom-ceiling);
       // Speed lines point towards the combatants without obscuring the HUD.
       for(let i=0;i<54;i++){
         const a=i*2.4,d=1-((i*.739+time*.61)%1)*.45;
         const dx=cos(a)*902,dy=sin(a)*329*scale,l=.025+(i%5)*.016;
         line([center+dx*d,y+dy*d,center+dx*(d-l),y+dy*(d-l)],i%3?ink+'5b':white+'71',i%3?1:2);
       }
     });
   }
   function entrance(p){
     const r=(source.r+14*scale)*ease(p*2.5);
     fade(1-part(p,.55),()=>{
       seal(sx,sy+source.r*.88,r*1.19,-p,.24);
       if(stage>=32)bubbles(sx,sy,r*1.31,p*1.4,19);
       if(stage===4)for(let i=0;i<6;i++)rock(sx+r*cos(i*pi/3+p),sy+r*.68*sin(i*pi/3+p),7*scale,i+p*3);
       if(stage===15||stage===16||stage===33)seal(sx,sy,r*1.08,p*.56);
       if(stage===17||stage===35)for(const s of [-1,1])arc(sx,sy,s*(1+p*.6),r*1.55,ink,.81);
       if(stage===32||stage===34)for(let i=0;i<3;i++)ring(sx,sy,r*(.85+i*.19),.8,ink,1.5,i*p);
       flareField(sx,sy,r*1.18,p);
     });
   }

   const grand={4:gravity,15:solar,16:lunar,17:greatsword,32:devour,33:prayer,34:salvo,35:deluge};
   function frame(now){
     const age=Math.max(0,(now-start)*speed),time=age/1000;
     const elapsed=impactAt==null?0:Math.max(0,age-impactAt);
     const last=beat>=hits-1,end=last?clamp(elapsed/tail):0;
     if(!motion||!sprite.isConnected||!canvas.isConnected||end>=1||age>lead+6500||
       arrival&&(age>=810||arena.classList.contains('resolving'))){
       canvas.remove();return;
     }
     c.clearRect(0,0,1280,height);
     const u=impactAt==null?clamp((age-launchAt)/(beat?150:lead)):1;
     const p=beat||impactAt!=null?1:u,t=clamp(elapsed/(last?tail:202));
     c.globalAlpha=clamp(age/85)*(1-part(end,.51));
     if(arrival)entrance(age/810);
     else if(calm){
       const r=source.r*.9;
       fade(.68*(1-end),()=>{
         ring(sx,sy,r,.96,ink,3);
         star(sx-r*.72,sy,.46*r,-.17);
         for(const target of targets)ring(target.x,target.y,target.r*.56,.79,ink,2.5);
       });
     }else if(heavy){
       atmosphere(p,end,time);
       grand[stage](p,end,time,u,t);
     }else if(!hits)ward(p,end,time);
     else for(const target of targets){
       if(group[target.j].hits[beat])strike(target,beat,u,t,time);
     }
     for(const hit of contacts){
       const phase=clamp((age-hit.at)/hit.duration);
       if(phase>=1)continue;
       for(const target of targets){
         if(calm)fade((1-phase)*.59,()=>glow(target.x,target.y,56*reach));
         else contact(target,hit.h,phase);
       }
     }
     requestAnimationFrame(frame);
   }
   requestAnimationFrame(frame);
   if(arrival)return;
   // Animate the cast itself independently of the party's hit reactions.
   const melee=stage===17||stage===32||stage===35;
   const shine='brightness(1.36) drop-shadow(0 0 10px '+ink+')';
   const neutral={translate:'0 0',rotate:'0deg'};
   const frames=[neutral];
   if(!calm){
     for(let h=0;h<Math.max(1,hits);h++){
       const when=210+150*h,sign=h%2?-1:1;
       const swing=!hits?'0 -4%':melee?(heavy?'-21% 2%':'-14% 0'):'5% -2%';
       frames.push({translate:melee?'4% -3%':'-2% -3%',rotate:(melee?5*sign:0)+'deg',
         filter:shine,offset:(when-88)/duration,easing:'ease-in'},
         {translate:swing,rotate:(melee?-6*sign:0)+'deg',filter:'brightness(1.09)',
           offset:when/duration,easing:'ease-out'});
     }
   }
   frames.push({...neutral});
   if(heavy&&!calm){
     sprite.animate([neutral,{translate:'3% -3%',filter:shine,offset:.72},{...neutral}],{duration:windup/speed,easing:'ease-out'});
     if(stage===4)for(const rock of field.querySelectorAll('.foe.device .sprite')){
       const pos=point(rock);
       const dx=(x-pos.x)/unit,dy=(sky-pos.y)/unit;
       rock.animate([{translate:'0 0',scale:1},{translate:dx*.29+'px '+(dy-20)+'px',offset:.44},
         {translate:dx+'px '+dy+'px',scale:.11,opacity:0}],
         {duration:lead*.84/speed,easing:'ease-in',fill:'forwards'});
     }
   }
   return {windup,frames,duration,ink,heavy:heavy&&!calm,
     launch(h){beat=h;launchAt=clock();impactAt=null},
     impact(h){
       beat=h;impactAt=clock();
       if(!hits)return;
       const last=h===hits-1;
       contacts.push({h,at:impactAt,duration:last?tail:232});
       if(heavy&&last&&!calm&&canvas.isConnected){
         const force=stage===17?7:stage===33?3:5;
         const d=force*rect.width/1280;
         canvas.animate([0,-1,.72,-.45,.19,0].map((k,i)=>({
           translate:(k*d)+'px '+(i%2?-1:1)*Math.abs(k)*d*.68+'px'
         })),{duration:217/speed,easing:'ease-out'});
       }
     }
   };
 }
 // A short, nonblocking aura for the first appearance and a change of
 // form. The marker belongs to the live DOM, never the save or game state.
 function reveal(g,previous,resuming=false){
   if(!handles(g.stage))return;
   const arena=main.querySelector('.battle'),e=g.enemies[0];
   const second=e.fellOn!=null||e.asura||e.moonAwake||e.cradle||e.eternal||e.deep||e.inverted||g.stage===4&&e.hp*2<=e.max;
   const form=second?2:1,token=g.stage+'/'+form;
   arena.dataset.sectorForm=token;
   if(resuming||!motion||reduced()||!e.hp||previous?.dataset.sectorForm===token||(!previous&&g.turn!==1))return;
   const sprite=arena.querySelector('#unit0 .sprite');
   if(sprite)cast(g.stage,{form,arrival:true},sprite,[],[],0);
 }
 return {handles,art,prepare,sound,mix,cast,reveal};
})();

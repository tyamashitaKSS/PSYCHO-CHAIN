'use strict';
// Aアルコル. All times are taken from the committed swing log. Paint in the
// same 1280-wide coordinates as the cel renderer, even on portrait screens.
const rimeFields=(()=>{
 const {glow,star,ring,stroke,ribbon,enemyCell}=yatoStyle.ink;
 const {PI:pi,sin,cos}=Math,tau=pi*2;
 const clamp=t=>Math.max(0,Math.min(1,t)),part=(t,a,b)=>clamp((t-a)/(b-a));
 const out=t=>1-(1-t)**3,lerp=(a,b,t)=>a+(b-a)*t;
 const pulse=(t,a,b,d,e)=>part(t,a,b)*(1-part(t,d,e));
 const blue='#56cdff',white='#efffff',gold='#ffda85',mint='#6fffdc',violet='#aa95ff';
 // Atlas name, visor reflection, colour of the edge.
 const shots={
   riVisor:['burial',.647,.339,blue],
   riArsenal:['arsenal',.387,.234,blue],
   riStand:['stand',.441,.281,'#a1efff'],
   riCanopy:['canopy',.424,.369,violet],
   riSky:['sky',.412,.263,mint],
   riFinish:['reversal',.746,.245,gold]
 };
 const file=name=>'alcor/rime-'+name+'.webp';
 function assets(ids){
   const files=new Set();
   for(const id of ids){
     const key=cards[id]?.base||id;
     if(shots[key])files.add(file(shots[key][0]));
     if(key==='riCanopy')files.add(file('vault'));
     if(key==='riVisor'){files.add(file('winter'));files.add(file('spires'))}
   }
   return [...files];
 }
 function face(c,color,...xy){
   c.beginPath();c.moveTo(xy[0],xy[1]);
   for(let i=2;i<xy.length;i+=2)c.lineTo(xy[i],xy[i+1]);
   c.closePath();c.fillStyle=color;c.fill();
 }
 function glint(c,x,y,r,color,angle=0){
   if(r<=0)return;
   c.save();c.translate(x,y);c.rotate(angle);c.scale(1,.13);
   star(c,0,0,r,color);c.restore();star(c,x,y,r*.26,color,angle);
 }
 function chip(c,x,y,r,angle,color){
   c.save();c.translate(x,y);c.rotate(angle);
   face(c,color,0,-r,r*.28,-r*.12,0,r*.62,-r*.23,r*.25);
   face(c,'#edffffd9',0,-r,r*.28,-r*.12,0,r*.62);
   c.restore();
 }
 // Only the local, full-motion presentation takes over the screen. The
 // compact field swing remains available for another player's replay.
 function score(spec){
   if(spec.id!=='riVisor'||spec.kind||spec.reduced||spec.cutMs)return;
   const {cutMs,beats,tail}=alcorStyle.burial(spec.beats.filter(b=>!b.drop).length);
   let i=0,offset=0;
   for(const b of spec.beats){
     if(!b.drop)offset=beats[i++]-b.at;
     b.at+=offset;
   }
   spec.cutMs=cutMs;
   spec.ms=spec.beats.at(-1).at+tail;
 }
 // One burst per sacrifice, including the last small fragments on release.
 // Three successive drawings use the same anchor at the foot of the
 // target. Clip the growing spire at its tip, then release the hollow shell.
 function plume(c,u,j,d,art){
   if(d<-75||d>=381)return;
   const r=u.size,foot=u.foot??u.y+r*.44,sign=(j+u.i)%2?-1:1;
   const rise=out(part(d,-69,56)),breakup=part(d,69,247);
   c.save();c.translate(u.x,foot);c.scale(sign,1);
   c.save();c.globalAlpha*=rise*(1-breakup);
   c.save();c.scale(1,.16);glow(c,0,0,r*.71,blue,.84);c.restore();
   ring(c,0,0,(.25+rise*.39)*r,'#bcf9ffb3',2.4,.137);
   c.restore();
   if(art.naturalWidth){
     const w=art.naturalWidth/3,h=art.naturalHeight;
     function layer(cell,alpha,size,x,lean){
       if(alpha<=0)return;
       const height=r*size;
       c.save();c.globalAlpha*=alpha;c.translate(x*r,0);c.rotate(lean);
       c.beginPath();c.rect(-height*.34,-height*rise,height*.68,height*rise+height*.064);c.clip();
       const center=[.493,.427,.402][cell];
       c.drawImage(art,cell*w,0,w,h,-height*.5*center,-height*.945,height*.5,height);
       c.restore();
     }
     const t=part(d,32,299);
     layer(0,pulse(d,-74,-13,45,157)*.98,1.62,.12,.153);
     layer(1,pulse(d,-31,30,67,134)*.84,1.49,-.12,-.117);
     layer(2,pulse(d,6,94,159,308),1.16+.48*out(t),.015,.03+t*.16);
   }else{
     // A missing atlas must not blank the final hit on a cold connection.
     c.save();c.globalAlpha*=rise*(1-breakup);
     for(let i=-2;i<=2;i++){
       const h=r*rise*(1.39-.31*Math.abs(i));
       face(c,'#76daffaa',i*r*.079,0,i*r*.231,-h,r*(.18+i*.079),0);
       stroke(c,i*r*.079,0,i*r*.231,-h,white,2);
     }
     c.restore();
   }
   if(d>38){
     const t=part(d,38,381);
     c.globalAlpha*=(1-t*t);
     for(let i=0;i<26;i++){
       const a=i*2.4+j*.8,x=cos(a)*(.19+1.03*t),y=(i%7)*.159+.2+sin(a)*t-.83*t*t;
       if(y>-.12)chip(c,x*r,-y*r,(.026+i%5*.012)*r*(1-t*.53),a+6*t,blue);
     }
   }
   c.restore();
 }
 function burial(spec,units,flight,rect,paint,images){
   const scale=rect.width/1280,H=Math.round(rect.height/scale),labels=[];
   const get=battleArt.texture||battleArt.image;
   const hits=Array.from(flight.riHits,([ev,b])=>({i:ev[0],time:b.at,j:b.number-1,amount:ev[3]}));
   const beats=spec.beats.map(b=>b.at),first=beats[0],last=beats.at(-1);
   const cast={kind:'burial',attack:true,rare:true,cutMs:spec.cutMs,first,last,end:spec.ms,ms:spec.ms,name:cards.riVisor.name};
   const s={spec:cast,H,hits,units,foe:units[0],plume,plant,
     portrait:get(file('burial')),backdrop:get(file('winter')),eruption:get(file('spires'))};
   const foes=units.map(u=>({...u,cell:enemyCell(u),dead:game.enemies?.[u.i]?.hp===0}));
   flight.alcorPosition=(i,kind,node)=>{
     if(kind!=='hit'||i<0)return;
     const u=(s.stage?.units||units).find(u=>u.i===i);
     if(!u)return;
     labels.push({i,node});
     return {x:rect.left+u.x*scale,y:rect.top+u.y*scale,beats};
   };
   function plant(c,b,ms){
     const d=ms-first,back=part(ms,last+154,cast.end-28),k=b.h/210;
     const p=part(d,-268,-172),x=b.x+b.h*(.12*out(p)-.033*sin(p*pi))*(1-back);
     const y=b.y-b.h*.121*sin(p*pi);
     const n=back>.73?0:back>.36?35:d<-334?0:d<-264?1:d<-216?16:d<-172?4:d<-135?35:17;
     const tip=x+k*(n===35?61:35);
     c.save();c.translate(x,b.y);c.scale(1,.15);glow(c,0,0,b.h*.62,'#020514',.95);c.restore();
     if(d>-172){
       c.save();c.globalAlpha*=1-back;
       const t=out(part(d,-170,4)),end=lerp(tip,1280,t);
       for(let i=0;i<3;i++){
         const path=u=>[lerp(tip,end,u),b.y+k*(sin(u*29+i*7)*4+sin(u*19)*6+i*6-6)*u];
         ribbon(c,path,0,1,(i===0?12:5)*k,blue,.69,true);
         for(let j=0;j<9;j++){
           const u=(j+.35+i*.21)/9,[x,y]=path(u);
           const side=(i+j)%2?1:-1;
           stroke(c,x,y,x+k*(17+9*(j%5)),y+side*k*9,blue+'ba',1.5*k);
         }
       }
       glint(c,tip,b.y,k*(31+103*(1-part(d,-132,132))),blue);
       c.restore();
     }
     paint(c,images,n,x,y+(n===17?7.7*k:0),k);
   }
   return (c,ms,{start,foot,s:size})=>{
     s.body={x:start,y:foot,h:size*210};
     // Commit to the live field if any skin cannot be captured by the end
     // of the portrait. Never teleport already visible damage numbers.
     if(!s.stage&&ms<spec.cutMs*.92&&s.backdrop.naturalWidth&&images[0].naturalWidth&&
       foes.length&&foes.every(u=>u.cell?.img?.naturalWidth)){
       s.stage=alcorFields.layout(H,foes);
       for(const {i,node} of labels){
         const u=s.stage.units.find(u=>u.i===i);
         node.style.left=rect.left+u.x*scale+'px';node.style.top=rect.top+u.y*scale+'px';
       }
     }
     alcorFields.render(c,s,ms);
   };
 }
 // Side cut-ins use the space left by the dash. On tall phones the shot
 // moves into the sky so the entire action stays visible underneath.
 function portrait(c,shot,img,name,v,age,duration){
   const t=part(age,0,duration);
   if(t<=0||t>=1||!img?.naturalWidth)return;
   const [,ex,ey,col]=shot,{top,foot,band}=v;
   const room=foot-top,tall=band>0;
   const h=band||Math.min(283,room*.93);
   const w=tall?1280:Math.min(504,Math.max(335,v.start+43),h*2.19);
   const y=tall?top+6:top+(room-h)*.26;
   const reveal=out(part(age,0,89))*(1-part(t,.794,1)**2);
   const x=(reveal-1)*w,k=1+.078*out(t);
   const width=Math.max(w,h*img.naturalWidth/img.naturalHeight)*k;
   const height=width*img.naturalHeight/img.naturalWidth;
   const edge=tall?0:w*.208,dy=tall?15:12;
   const ix=Math.min(0,Math.max(w-width,w*(tall?ex:ex>.6?.52:.386)-ex*width));
   const iy=Math.min(-dy,Math.max(h-height,h*.354-ey*height));
   c.save();c.translate(x,y);c.globalAlpha*=pulse(t,0,.106,.76,1);
   c.save();c.beginPath();c.moveTo(0,dy);c.lineTo(w,0);c.lineTo(w-edge,h-dy);c.lineTo(0,h);c.clip();
   c.fillStyle='#030817';c.fillRect(0,0,w,h);
   c.drawImage(img,ix,iy,width,height);
   const g=c.createLinearGradient(0,h*.44,0,h);
   g.addColorStop(0,'#01051a00');g.addColorStop(.7,'#03071bb8');g.addColorStop(1,'#030619f5');
   c.fillStyle=g;c.fillRect(0,0,w,h);
   glint(c,ix+width*ex,iy+height*ey,w*.25*sin(pi*part(t,.07,.66)),col,-.097);
   for(let j=0;j<18;j++){
     const u=(.618*j+t*.51)%1;
     const a=h*((j*.369+t*.17)%1);
     stroke(c,u*w,a,u*w-16-13*(j%4),a+6,col+'88',1.17);
   }
   const fs=Math.min(h*.211,(w-edge-46)/name.length);
   c.fillStyle=white;c.textBaseline='middle';c.lineWidth=fs*.083;c.strokeStyle='#0a1026';
   c.font='900 '+fs+'px "Yu Mincho","Hiragino Mincho ProN","Noto Serif CJK JP",serif';
   const left=(tall?57:v.inset??22)-21*(1-out(part(age,0,113)));
   const baseline=h-fs*.82-dy*.36;
   c.strokeText(name,left,baseline);c.fillText(name,left,baseline);
   const end=left+c.measureText(name).width;
   stroke(c,left,h-12,end,h-12-dy*end/w,col,2.2);
   c.restore();
   stroke(c,0,dy,w,0,col,2.4);
   stroke(c,0,h,w-edge,h-dy,col,2.4);
   if(edge){
     stroke(c,w,0,w-edge,h-dy,white,4);
     stroke(c,w+8,0,w-edge+8,h-dy,col,2);
     glint(c,w-edge*t,(h-dy)*t,78,col,-1.22);
   }
   c.restore();
 }
 // Reflections run along the two bevels. Each hilt is lit in turn.
 function sword(c,x,y,length,angle,k){
   c.save();c.translate(x,y);c.rotate(angle);c.scale(length/100,length/100);
   face(c,'#2163ac',0,66,-8,32,-7,-23,0,-29,7,-23,8,32);
   face(c,'#adf6ff',0,66,-7,32,-6,-24,0,-28);
   face(c,'#ffffff',0,66,-2,20,0,-28,1,31);
   stroke(c,-6,-23,-7,32,white,1.8);
   stroke(c,0,-48,0,-25,blue,5);
   face(c,gold,-17,-31,-3,-28,0,-31,3,-28,17,-31,10,-23,0,-21,-10,-23);
   glint(c,0,-25,38*k,blue);
   c.restore();
 }
 // Arsenal and Sky trails are straight. Reuse the same tapered silhouette
 // at the current length and angle, leaving curved trails to the ink brush.
 let trail;
 function straight(c,x,y,tx,ty,start,end,width,col,alpha){
   if(end<=start)return;
   const dx=tx-x,dy=ty-y,length=Math.hypot(dx,dy);
   if(!length)return;
   if(!trail){
     trail=new Path2D();
     trail.moveTo(0,0);trail.lineTo(1,0);
     for(let i=24;i>0;i--){
       const u=i/24;
       trail.lineTo(u,sin(pi*u)*(.2+.8*u));
     }
     trail.closePath();
   }
   c.save();c.globalAlpha*=alpha;
   c.translate(x+dx*start,y+dy*start);c.rotate(Math.atan2(dy,dx));
   const span=length*(end-start);
   c.save();c.scale(span,width);c.fillStyle=col;c.fill(trail);c.restore();
   stroke(c,0,0,span,0,'#fffbea',Math.min(3,width*.15));
   c.restore();
 }
 // Each silhouette in the fan becomes one actual volley. An area volley
 // splits into its individual targets only once the sword leaves the arc.
 function arsenal(c,v,volleys,time,last){
   const room=v.foot-v.top,width=Math.min(390,room*1.01),h=Math.min(255,room*.68);
   const aim=volleys[0].units;
   const mid=Math.min(1210-width,Math.max(width+52,aim.reduce((n,u)=>n+u.x,0)/aim.length));
   const count=Math.min(15,volleys.length);
   c.save();c.globalAlpha*=pulse(time,0,76,last+3,last+158);
   const arc=a=>[mid+width*a,v.top+h*(.29+.225*a*a)];
   ribbon(c,t=>arc(t*2-1),0,1,15,blue,.44);
   for(let i=0;i<volleys.length;i++){
     const {b,units}=volleys[i],d=time-b.at;
     if(d>125||i>=count&&time<volleys[i-count].b.at)continue;
     const j=i%count,lane=j%2?count-1-(j>>1):j>>1;
     const a=count===1?0:2*lane/(count-1)-1;
     const [x,y]=arc(a),appear=i>=count?volleys[i-count].b.at:Math.abs(a)*47;
     const p=out(part(time,appear,Math.min(appear+105,b.at-1)));
     const travel=part(d,-Math.min(159,b.at-appear),0)**2;
     const len=Math.min(161,room*.424)*(1-.14*Math.abs(a));
     for(let k=0;k<units.length;k++){
       if(k&&!travel)continue;
       const u=units[k],angle=Math.atan2(x-u.x,Math.max(100,u.y-y));
       const tilt=lerp(a*.59,angle,Math.min(1,travel*3));
       const endX=u.x+sin(angle)*len*.66,endY=u.y-cos(angle)*len*.66;
       const lift=56*(1-p);
       c.save();c.globalAlpha*=p*(1-part(d,0,119))*(k?Math.min(1,travel*3):1);
       if(travel)straight(c,x,y-lift,endX,endY-lift,Math.max(0,travel-.69),travel,len*.14,blue,.82);
       sword(c,lerp(x,endX,travel),lerp(y,endY,travel)-lift,len,tilt,.61+.35*sin(lane+time*.017));
       c.restore();
     }
   }
   c.restore();
 }
 function bastion(c,v,targets,time,first){
   const d=time-first,p=out(part(d,-226,-18)),fade=p*(1-part(d,64,217));
   if(!fade)return;
   const r=Math.min((v.foot-v.top)*.49,108*v.s);
   const x=v.start+v.s*(v.band?27:67),y=v.foot-r-4;
   c.save();c.globalAlpha*=fade;c.translate(x,y);c.scale((.42+.58*p)*r,r);
   glow(c,0,0,1.4,blue,.48);
   const poly=(scale,a)=>[scale*sin(a),-scale*cos(a)];
   for(let i=0;i<6;i++){
     const a=i*pi/3,b=a+pi/3;
     const m=poly(.84,a),n=poly(.84,b),l=poly(1.01,a),q=poly(1.01,b);
     face(c,i%2?'#96f9ff6d':'#2546b69c',...l,...m,...n,...q);
     face(c,i%2?'#339eff39':'#8ee7ff3d',0,0,...m,...n);
     stroke(c,...l,...q,white,.021);stroke(c,...m,...n,blue,.019);
     stroke(c,0,0,...m,'#bff7ff8a',.012);star(c,...m,.1,white);
     const a1=poly(.55,a),a2=poly(.37,a+.31),a3=poly(.37,a-.31);
     stroke(c,...a1,...a2,white,.02);stroke(c,...a1,...a3,white,.02);
   }
   star(c,0,0,.39,blue);
   c.restore();
   for(const {unit:u} of targets){
     const cut=out(part(d,-65,26));
     if(!cut)continue;
     const end=lerp(v.top,v.foot,cut);
     c.save();c.globalAlpha*=1-part(d,24,180);
     for(const k of [-1,1]){
       const a=(1-cut)*77*k;
       face(c,'#90deff80',u.x+a-11,v.top,u.x+a+11,v.top,u.x,end);
       stroke(c,u.x+a,v.top,u.x,end,white,3);
     }
     glint(c,u.x,end,146,violet,-.12);
     c.restore();
   }
 }
 // The two sides of each fracture use the same zig-zag edge. The plates
 // remain locked together until the physical slash, then tumble separately.
 function canopy(c,v,time,first,art){
   const d=time-first,t=part(d,0,315),p=out(part(d,-252,-73));
   if(!p||t>=1)return;
   const x=v.band?-15:Math.max(143,v.start-125),w=1300-x,n=11;
   const h=w/3,y=v.top-h*(.064+1-p),size=w/n;
   c.save();c.translate(x,y);c.globalAlpha*=p*(1-t**1.42)*.94;
   if(art.naturalWidth&&d<0)c.drawImage(art,0,0,w,h);
   else for(let j=0;j<n;j++){
     const dx=(j+.5)*size,drop=h*t*t*(.88+(j*3%7)*.179);
     c.save();c.translate(dx+(j-5)*t*24,h*.2+drop);
     c.rotate(t*(j%2?-1:1)*(.55+j*.087));c.translate(-dx,-h*.2);
     if(art.naturalWidth){
       const edge=(i,k)=>[i*size+size*.312*sin(i*4.2+k*2),k*h*.25];
       c.beginPath();
       for(let k=0;k<=4;k++)c.lineTo(...edge(j,k));
       for(let k=4;k>=0;k--)c.lineTo(...edge(j+1,k));
       c.closePath();c.clip();
       c.drawImage(art,0,0,w,h);
     }else{
       const length=h*(.49+.27*sin(j*5));
       face(c,'#6244c1af',dx-size,0,dx+size,0,dx,length);
       face(c,'#cabaffbf',dx-size,0,dx-size*.22,length*.36,dx,length);
     }
     if(t>0)star(c,dx,h*.24,22,violet);
     c.restore();
   }
   for(const u of [.194,.777])glint(c,w*u,h*.177,148*pulse(d,-170,-43,15,149),violet,-.29);
   c.restore();
 }
 // Gradients shared by all the folds in one aurora. The lower edge and the
 // reflected light travel at different speeds to give the curtain depth.
 function aurora(c,v,time,power,bright){
   if(power<=0)return;
   const h=Math.min(465,(v.foot-v.top)*.82),t=time*.003;
   c.save();c.globalAlpha*=power;c.globalCompositeOperation='lighter';
   for(let j=0;j<2;j++){
     const col=j?mint:bright?gold:violet;
     const base=u=>v.top+h*(.24+j*.194+sin(5.6*u+t+j)*.14+sin(u*13-t*.63)*.085+.22*(1-u));
     const g=c.createLinearGradient(0,-h*.66,0,0);
     g.addColorStop(0,col+'00');g.addColorStop(.74,col+'37');g.addColorStop(.985,col+'b8');g.addColorStop(1,white);
     c.fillStyle=g;
     // Compose each 8-unit strip with the current stage transform, including
     // the duel camera. Adjacent strips share their boundary height.
     c.save();
     const m=c.getTransform(),opacity=c.globalAlpha;
     let y=base(0);
     for(let i=0;i<160;i++){
       const u=i/160,x=i*8,next=base((i+1)/160),slope=(next-y)/8;
       c.setTransform(m.a+m.c*slope,m.b+m.d*slope,m.c-.16*m.a,m.d-.16*m.b,
         m.e+m.a*x+m.c*y,m.f+m.b*x+m.d*y);
       c.globalAlpha=opacity*(.63+.18*sin(u*95+t)+.15*sin(u*251+t*1.7))*(.31+.56*u);
       c.fillRect(0,-h*.66,8.4,h*.66);
       y=next;
     }
     c.restore();
     ribbon(c,u=>[1280*u,base(u)],0,1,8,col,.3,true);
   }
   for(let i=0;i<44;i++){
     const x=(i*317+792)%1280,y=v.top+((i*59)%127)/127*h;
     const r=(3+i%4*2)*(1+.75*sin(i+t*2));
     star(c,x,y,r,i%2?white:mint);
   }
   c.restore();
 }
 function firmament(c,v,targets,time,first,last){
   const p=pulse(time,0,first*.67,last+46,last+202);
   aurora(c,v,time,p,false);
   c.save();c.globalAlpha*=p;
   const point=i=>[401+i*117,v.top+Math.min(223,(v.foot-v.top)*.43)*(.46+.34*sin(i*1.56+.4)+.09*sin(time*.003))];
   for(let i=0;i<8;i++){
     if(i)stroke(c,...point(i-1),...point(i),'#d5fff59e',1.41);
     glint(c,...point(i),31+13*sin(i+time*.01),mint);
   }
   for(const {unit:u,b} of targets){
     const d=time-b.at;
     if(d<-174||d>117)continue;
     const [x,y]=point((b.number*5+1)%8),t=part(d,-174,0)**2;
     straight(c,x,y,u.x,u.y,part(d,-35,116),t,29,mint,.94);
     glint(c,lerp(x,u.x,t),lerp(y,u.y,t),87*(1-part(d,0,116)),mint,.18);
     if(d>=0)ring(c,u.x,u.y,18+out(d/117)*112,mint,3*(1-d/117),.31,-.2);
   }
   c.restore();
 }
 // The final strike reverses the arc of the northern lights. Keep a single
 // source of light at the blade tip, even with a multi-target finisher.
 function reversal(c,v,targets,time,slam,shell){
   const age=time-slam.at;
   const load=out(part(age,-slam.wind,-50)),flash=1-part(age,0,276);
   const charge=pulse(age,-slam.wind,-185,-54,147);
   aurora(c,v,time,(.28+load*.47)*flash,true);
   for(const {b,unit:u} of targets){
     const d=time-b.at;
     if(b.finish||d<0||d>245)continue;
     const t=part(d,0,245),dir=b.number%2?1:-1;
     c.save();c.globalAlpha*=(1-t)**1.6;
     const path=p=>[u.x+u.size*.95*(p-.5),u.y+u.size*.38*dir*sin(pi*(p-.5))];
     ribbon(c,path,t,1,23,b.number%2?mint:gold,.72,true);
     glint(c,u.x,u.y,u.size*.47,gold,dir*.6);c.restore();
   }
   if(!shell||age < -slam.wind||age>=330)return;
   const k=shell.size,x=shell.x+shell.dx*k,y=shell.y+shell.dy*k;
   if(age<0){
     const X=slam.end,Y=v.foot-98*k;
     c.save();c.globalAlpha*=charge;
     for(let i=0;i<3;i++){
       const dir=i%2?-1:1,a=.41+i*.58;
       const path=u=>[X+k*(161+26*i)*cos(u*pi*1.5+time*.006*dir+a),
         Y+k*(79+18*i)*sin(u*pi*1.5+time*.006*dir+a)-k*u*45];
       ribbon(c,path,0,1,9+i*4,i===1?gold:mint,.82,true);
       star(c,...path(.97),19*k,i===1?gold:mint);
     }
     c.restore();
     return;
   }
   const p=out(part(age,0,330)),r=k*(133+133*p);
   c.save();c.translate(x,y);c.globalAlpha*=1-part(age,31,319);
   for(let i=0;i<19;i++){
     const a=(i+.09*sin(i*7))*tau/19,l=r*(.62+i*13%7*.109);
     const path=t=>[l*t*cos(a)+sin(t*13+i)*t*17,l*t*sin(a)+cos(18*t+i)*t*14];
     const color=i%3?mint:gold;
     let prev=path(.12);
     for(let j=2;j<=8;j++){
       const pt=path(j/8);
       stroke(c,...prev,...pt,color+'9e',(9-j)*.84*k);
       if(j===5){
         stroke(c,...pt,pt[0]+cos(a+.61)*l*.19,pt[1]+sin(a+.61)*l*.19,white,1.32*k);
       }
       prev=pt;
     }
     if(i%3===0)star(c,...prev,12*k,color);
   }
   glint(c,0,0,k*317*flash,gold,-.08);
   c.restore();
 }
 // The duel has its own stage and camera, but the aurora, cut-in and
 // fracture all use the same contact coordinates as the battle effect.
 function ending(c,v,targets,time,slam,shell,img){
   if(time>=slam.at+330)return;
   c.save();c.lineJoin='round';
   c.globalAlpha*=part(time,0,177);
   reversal(c,v,targets,time,slam,shell);
   // Leave room for the duel camera's zoom and the hit counter above the cut-in.
   if(img)portrait(c,shots.riFinish,img,'極光反転',{...v,start:v.start+32,top:132,band:0,inset:59},time-slam.at+slam.wind,slam.wind-19);
   c.restore();
 }
 function create(spec,impacts,ally){
   const shot=shots[spec.id];
   if(!shot||spec.kind||spec.reduced||spec.cutMs)return;
   const targets=Array.from(impacts.values()).filter(hit=>hit.b.id===spec.id);
   if(!targets.length)return;
   const get=battleArt.texture||battleArt.image;
   const img=ally?null:get(file(shot[0]));
   const vault=spec.id==='riCanopy'?get(file('vault')):null;
   const spires=spec.id==='riVisor'?get(file('spires')):null;
   const name=cards[spec.id].name,first=targets[0].b.at;
   // Keep the ceiling and its sky through the release of the suspended
   // blades, not just through the initial sweep that created them.
   const last=spec.id==='riCanopy'?spec.beats.at(-1).at:targets.at(-1).b.at;
   const slam=spec.slam,start=slam?slam.at-slam.wind:0;
   const duration=slam?slam.wind-19:Math.min(spec.ms,1120,Math.max(479,last+149));
   const volleys=[];
   if(spec.id==='riArsenal')for(const {b,unit} of targets){
     if(volleys.at(-1)?.b!==b)volleys.push({b,units:[]});
     volleys.at(-1).units.push(unit);
   }
   return (c,time,v,shell)=>{
     const t=time-(slam?Math.min(slam.stop,Math.max(0,time-slam.at)):0);
     const power=slam?pulse(t,0,92,slam.at+31,slam.at+292):pulse(t,0,109,last+73,last+206);
     if(power<=0||v.foot<=v.top)return v.top;
     const room=v.foot-v.top;
     const band=img?.naturalWidth&&room>640&&room>310*v.s?Math.min(402,room-244*v.s):0;
     const open=band?pulse(t-start,-85,63,duration*.86,duration+112):0;
     const field={...v,band,top:v.top+(band+9)*open};
     c.save();c.lineJoin='round';
     c.beginPath();c.rect(0,v.top,1280,v.foot-v.top+3);c.clip();
     const g=c.createLinearGradient(0,v.top,0,v.foot);
     g.addColorStop(0,'#03061ee1');g.addColorStop(.78,'#03092460');g.addColorStop(1,'#06132a12');
     c.save();c.globalAlpha*=power*(ally?.4:1);c.fillStyle=g;c.fillRect(0,v.top,1280,v.foot-v.top);c.restore();
     if(slam)reversal(c,field,targets,t,slam,shell);
     else if(spires){
       // A partner's screen keeps its own battle positions and clock.
       for(const {b,unit} of targets)plume(c,unit,b.number-1,t-b.at,spires);
     }
     else if(spec.id==='riArsenal')arsenal(c,field,volleys,t,last);
     else if(spec.id==='riStand')bastion(c,field,targets,t,first);
     else if(spec.id==='riCanopy')canopy(c,field,t,first,vault);
     else if(spec.id==='riSky')firmament(c,field,targets,t,first,last);
     portrait(c,shot,img,name,{...v,band},t-start,duration);
     c.restore();
     return field.top;
   };
 }
 return {assets,score,burial,create,ending};
})();

'use strict';
// The four sword arts use the battle clock and the same tachi poses as
// normal combat. There are no timers or random values in the stage painters.
function createYatoFields({
  part,out,lerp,pi,tau,sin,cos,ice,gold,pink,ivory,colors,glow,stroke,star,ring,
  ribbon,crystal,petal,dust,stance,drawPose,actor,opponent,water,element,impactLine
}){
 // The four shorter techniques share actor and target coordinates, but
 // the scenery, wind, sword path and response of the ground belong to each art.
 function artGround(c,s,ms,h,k){
   const {form,beats}=s.spec,img=s.backdrop,d=ms-beats[0];
   const advance=out(part(d,-460,240)),land=1-out(part(d,0,186));
   const zoom=1.01+advance*[.065,.032,.044,.071][form];
   const w=Math.max(1280,h*img.naturalWidth/img.naturalHeight)*zoom;
   const height=w*img.naturalHeight/img.naturalWidth;
   const bump=d>=0&&!s.reduced?sin(d*.097)*land*k*[7,1,3,4][form]:0;
   const x=(1280-w)/2,y=(h-height)*.44+bump;
   c.drawImage(img,x,y,w,height);
   const veil=c.createLinearGradient(0,0,0,h);
   veil.addColorStop(0,'#10062633');
   veil.addColorStop(.33,['#08265028','#17072108','#3b03252a','#0b063323'][form]);
   veil.addColorStop(.73,'#1009225a');veil.addColorStop(1,'#080622bb');
   c.fillStyle=veil;c.fillRect(0,0,1280,h);
   if(form===1){
     // Candle-like flecks along the moon path. The reflected crescent
     // expands into fine elliptical wavefronts as the blade skims it.
     c.save();c.globalCompositeOperation='lighter';
     glow(c,634,y+height*.34,140*k,gold,.12+advance*.19);
     for(let j=0;j<26;j++){
       const u=(ms*.00057+j*.618)%1,X=640+sin(j*37)*(23+u*116),Y=(.66+.33*u)*h;
       const len=(7+j%6*5)*(.5+u);
       stroke(c,X-len,Y,X+len,Y,'#ffe29693',1+u);
     }
     c.restore();
   }else if(form===3){
     // Fix the inner ring to the opening of the torii, even in portrait.
     const cx=x+w*.5,cy=y+height*.386,r=w*.044;
     const u=part(d,-330,0),v=out(part(d,0,346));
     c.save();c.translate(cx,cy);c.globalCompositeOperation='lighter';
     glow(c,0,0,r*(1.2+u+v*1.7),gold,.2+.44*u*(1-v));
     for(let i=0;i<3;i++){
       const a=i*tau/3-pi/2+(1-u)*1.9+v;
       const radius=r*(1.12+v*1.06);
       ring(c,0,0,radius,colors[i],2.7,1,a-.94,1.89);
       star(c,radius*cos(a),radius*sin(a),13+19*u*(1-v),colors[i],a);
     }
     c.restore();
   }
 }
 function weather(c,form,ms,h,k,hit,near){
   const burst=out(part(ms,hit,hit+418));
   const n=near?([19,12,26,17][form]):([68,35,46,30][form]);
   c.save();
   for(let j=0;j<n;j++){
     const i=j+(near?71:0),z=.46+(i%9)*.085,seed=i*139.56;
     const t=ms*z,f=near?1:.47;
     const w=1370;
     const x=(seed*5.63+t*(form===1?.044:.143)*f+burst*z*f*(form===2?526:241))%w-45;
     const y=(seed*2.14+t*(form===0?.21:.102)+18*sin(seed+t/169)+h)%(h+92)-46;
     const b=form===1?h-y:y,r=z*(near?9.1:5.4);
     const type=form<3?form:j%3;
     c.globalAlpha=(near?.88:.56)*(.8+.2*sin(i+ms*.014));
     if(type===0){
       if(i%4===0)crystal(c,x,b,r,t*.002,ivory);
       else if(near)stroke(c,x,b,x-r*1.5,b-r,ivory,1.2);
       else{c.beginPath();c.arc(x,b,z*2,0,tau);c.fillStyle='#d7f6ff';c.fill()}
     }else if(type===1){
       if(i%4===0)star(c,x,b,1.3*r,gold,i);
       else glow(c,x,b,r,gold,.88);
     }else{
       c.save();c.translate(x,b);c.rotate(i+t*.003+burst*2);
       c.scale(.37+.63*Math.abs(cos(t*.005+i)),1);
       petal(c,0,0,r*1.37,0,i%3?i%2?'#ff6d9e':'#ffbcdb':'#fff3fa');c.restore();
     }
   }
   c.restore();
 }
 function actorReflection(c,s,body,ms,alpha){
   const [pose,dx]=stance(s.spec,ms,body);
   c.save();c.translate(body.x,body.y);c.scale(body.size,-body.size*.39);
   c.globalAlpha*=alpha;drawPose(c,s,pose,dx);c.restore();
 }
 function artFoes(c,s,ms,targets,k){
   const {form}=s.spec,color=colors[form]||gold;
   for(const {x,y,size,foot,hits,cell} of targets){
     const last=hits.findLast(t=>t<=ms),age=last==null?Infinity:ms-last;
     const flinch=1-out(part(age,0,157)),sway=flinch*(form===2?16:26);
     c.save();c.translate(x,foot);
     c.save();c.scale(1,.17);glow(c,0,0,size*.63,'#060417',.89);c.restore();
     if(form===1)water(c,0,0,size*.53,ms,gold);
     if(form===3){
       ring(c,0,0,size*.43,'#ffce7794',1.9,.18);
       ring(c,0,0,size*.48,'#ffd99b62',1.2,.18);
     }
     c.translate(sway*k,y-foot-flinch*11*k);c.rotate(.055*flinch);
     c.save();c.translate(0,size*.67);c.scale(1,-.35);
     c.globalAlpha*=form===1?.29:.15;opponent(c,cell,size);c.restore();
     glow(c,0,0,size*.74,'#090419',.54);
     opponent(c,cell,size);
     if(flinch>0){
       c.globalCompositeOperation='lighter';
       glow(c,0,0,size*.53,color,.6*flinch);
     }
     c.restore();
   }
 }

 // Paint the crystal and cherry blossom at their native proportions.
 function emblem(c,img,x,y,r,a){
   const w=r*2,h=w*img.naturalHeight/img.naturalWidth;
   c.save();c.translate(x,y);c.rotate(a);
   c.globalCompositeOperation='source-over';
   c.drawImage(img,-w/2,-h/2,w,h);c.restore();
 }
 // Snow: a descending edge drives a fracture through the ice. Each
 // fragment leaves the point of contact with its own velocity and spin.
 function frost(c,s,x,y,foot,k,d,behind){
   if(d< -364||d>530)return;
   c.save();c.translate(x,y);c.scale(k,k);
   const ground=(foot-y)/k,fall=part(d,-318,0),breakup=part(d,0,446);
   if(behind){
     // Read the whole crest as the cut-in lifts. Pull its six points
     // inwards, then let the broken ice replace them on contact.
     c.save();c.globalAlpha*=out(part(d,-350,-181))*(1-out(breakup));
     const r=204+52*(1-fall)+76*breakup,a=.33+fall*.53+breakup*.74;
     glow(c,0,0,r*1.37,'#071837',.67);
     if(s.ornament?.naturalWidth)emblem(c,s.ornament,0,0,r*1.06,a);
     else crystal(c,0,0,r,a,'#65ceff40');
     c.globalCompositeOperation='lighter';
     ring(c,0,0,r+10,ice,1.5);
     for(let i=0;i<6;i++){
       const b=i*pi/3+a-pi/2;
       stroke(c,29*cos(b),29*sin(b),r*cos(b),r*sin(b),ivory,1.9);
       star(c,cos(b)*r,sin(b)*r,18,ice,b);
     }
     c.restore();
     c.save();c.translate(0,ground-176);c.scale(1.41,1.41);
     element(c,s,d,0);c.restore();
   }else{
     const p=d<0?.52*part(d,-148,0)**1.66:.52+.48*out(part(d,0,79));
     const tail=part(d,-11,215);
     const edge=u=>[-100+192*u,-491+944*u];
     c.globalCompositeOperation='lighter';
     ribbon(c,edge,tail,p,95,ice,.34,false);
     ribbon(c,edge,tail,p,31,ice,.86);
     for(const side of [-1,1]){
       const thread=t=>{const [a,b]=edge(t);return [a+side*(20+43*sin(t*pi)),b]};
       ribbon(c,thread,tail,Math.max(0,p-.047),5,ivory,.84);
     }
     if(p>0&&p<1)star(c,...edge(p),66,ice,.16);
     if(d>=0){
       const rad=out(breakup);
       c.globalAlpha*=1-part(d,255,507);
       glow(c,0,0,298,ice,.74*(1-rad));
       star(c,0,0,133*(1-rad),ivory,.17);
       // Propagate fine branching cracks along the frozen ground.
       for(let j=0;j<14;j++){
         const a=tau*j/14;
         let px=24,py=ground;
         for(let i=1;i<=5;i++){
           const reach=rad*i*(63+j%5*13);
           const dx=24+cos(a)*reach+19*sin(i*j)*rad;
           const dy=ground+sin(a)*reach*.24+9*cos(i+j)*rad;
           stroke(c,px,py,dx,dy,i%2?ice:ivory,(6-i)*.52);
           if(i===3)stroke(c,dx,dy,dx+cos(a+.6)*84*rad,dy+sin(a+.6)*31*rad,ice,1.35);
           px=dx;py=dy;
         }
       }
       for(let j=0;j<3;j++)ring(c,23,ground,(194+j*98)*rad,ice,2.5,.13+j*.021);
       c.globalCompositeOperation='source-over';
       for(let j=0;j<36;j++){
         const t=part(d,j*1.76,440+j*2.17),side=j%2===0?-1:1;
         if(!t||t>=1)continue;
         const dx=side*(52+(j*79)%347)*(1-(1-t)**1.58);
         const dy=ground-(347+(j*47)%490)*t+521*t*t;
         c.save();c.translate(dx,dy);c.rotate(side*(j*.31+t*3.89));
         c.globalAlpha*=1-t*t;
         if(j%5===0)crystal(c,0,0,11+j%7,t*4,ivory);
         else{
           const w=3+j%6,len=11+j%7*4;
           c.beginPath();c.moveTo(-w,2);c.lineTo(1,-len);c.lineTo(w,-2);
           c.lineTo(0,len*.63);c.closePath();
           c.fillStyle=j%3?'#4eaff4':'#89edff';c.fill();
           stroke(c,-w,2,1,-len,ivory,1.7);stroke(c,0,len*.63,1,-len,'#d8fbff',1.4);
         }
         c.restore();
       }
     }
   }
   c.restore();
 }

 // Moon: gild the extended pose once, preserving the original line work.
 // blade above the water without adding a second hit or obscuring the wielder.
 function moonEcho(c,s,body,d){
   if(d< -166||d>=381)return;
   if(!s.echo){
     const layer=document.createElement('canvas');
     layer.width=768;layer.height=384;
     const p=layer.getContext('2d');p.scale(.6,.6);p.translate(350,604);
     drawPose(p,s,5);
     p.globalCompositeOperation='source-atop';p.globalAlpha=.58;
     const tint=p.createLinearGradient(0,-562,0,24);
     tint.addColorStop(0,'#fffce5');tint.addColorStop(.33,'#ffcc75');
     tint.addColorStop(.76,'#b75c2a');tint.addColorStop(1,'#4a201b72');
     p.fillStyle=tint;p.fillRect(-350,-604,1280,640);s.echo=layer;
   }
   const t=part(d,-166,381),rush=out(part(d,-129,226));
   const x=300+420*rush,y=body.y-80*sin(pi*t);
   c.save();c.translate(x,y);c.scale(body.size,body.size);
   c.globalAlpha*=.65*sin(pi*t);
   c.save();c.shadowBlur=10;c.shadowColor=gold;
   c.drawImage(s.echo,-350,-604,1280,640);c.restore();
   c.globalCompositeOperation='lighter';
   for(let i=0;i<7;i++){
     const line=v=>[-310-572*v,-451+56*i+sin(i+v*4)*23+v*84];
     ribbon(c,line,0,1,6,gold,.78);
   }
   c.restore();
 }
 function moonShadow(c,s,x,y,foot,k,d,behind){
   if(d< -360||d>554)return;
   c.save();c.translate(x,y);c.scale(k,k);
   const ground=(foot-y)/k;
   const sweep=out(part(d,-164,147)),v=part(d,0,524);
   if(behind){
     c.save();c.translate(-17,0);c.scale(1.35,1.35);
     element(c,s,d,1);c.restore();
     const r=189+v*69;
     c.globalCompositeOperation='lighter';
     c.globalAlpha*=part(d,-348,-118)*(1-v);
     for(let i=0;i<2;i++){
       const a=pi*(.64+sweep*.64)+i*pi;
       ring(c,0,0,r+i*9,gold,1.77,.99,a,pi*.84);
       star(c,cos(a)*(r+i*9),sin(a)*(r+i*9),21,gold,a);
     }
   }else{
     c.globalCompositeOperation='lighter';
     const cut=(u,offset=0)=>{
       const dx=(u-.624)*1217;
       return [dx,-.38*dx-.00035*dx*dx+offset*sin(u*pi)];
     };
     const tip=d<0?.624*part(d,-130,0)**1.32:.624+.376*out(part(d,0,86));
     const tail=part(d,-20,286);
     ribbon(c,cut,tail,tip,93,gold,.2,false);
     ribbon(c,cut,tail,tip,28,gold,.96);
     ribbon(c,u=>cut(u,28),tail,tip,5,ivory,.78);
     ribbon(c,u=>cut(u,-34),tail,tip,3,gold,.89);
     if(tip>0&&tip<1)star(c,...cut(tip),63,gold,.2);
     if(d>=0){
       const release=out(v);
       glow(c,0,0,219,gold,.83*(1-release));
       star(c,0,0,105*(1-release),gold,.37);
       c.globalAlpha*=1-v*v;
       for(let j=0;j<4;j++){
         const q=out(part(d,j*32,519)),r=436*q;
         if(!r)continue;
         ring(c,0,ground,r,gold,1.9,.155);
         ribbon(c,u=>[cos(u*pi)*r,ground+sin(u*pi)*r*.155],.05,.92,6,ivory,.82);
       }
       for(let j=0;j<39;j++){
         const u=part(d,j*1.85,426+j*2),z=.33+((j*83)%69)/100;
         const a=j*2.399+u*1.15,r=(172+180*z)*out(u);
         const dx=r*cos(a),dy=Math.sin(a)*r*.63-89*u;
         c.save();c.translate(dx,dy);c.globalAlpha*=1-u;
         if(j%4===0)star(c,0,0,16*z,ivory,u);
         else{
           c.rotate(a-u*5);c.fillStyle=j%2?gold:'#fff1af';
           c.fillRect(-4*z,-9*z,(3+6*Math.abs(sin(j+u*7)))*z,17*z);
         }
         c.restore();
       }
     }
   }
   c.restore();
 }

 // Five notched petals and fine stamens for the flowers left in the wake
 // of each stroke. The small blossoms open before the full rosette unfolds.
 function blossom(c,x,y,r,a,light){
   if(r<1)return;
   c.save();c.translate(x,y);c.rotate(a);c.scale(r,r);
   const paint=c.createLinearGradient(0,0,0,-1);
   paint.addColorStop(0,'#e0007d91');paint.addColorStop(.62,'#ff429556');
   paint.addColorStop(.89,'#ffb3da9e');paint.addColorStop(1,'#ffebf5da');
   for(let i=0;i<5;i++){
     c.beginPath();c.moveTo(0,0);
     c.bezierCurveTo(-.19,-.13,-.64,-.68,-.12,-1);
     c.lineTo(0,-.88);c.lineTo(.12,-1);
     c.bezierCurveTo(.64,-.68,.19,-.13,0,0);
     c.fillStyle=paint;c.fill();c.strokeStyle=light?ivory:'#ff94cb';c.lineWidth=1.6/r;c.stroke();
     for(let j=-1;j<=1;j++){
       const end=j?-.31:-.42;
       stroke(c,0,0,j*.105,end,'#ffd299',.013);
       c.fillStyle=ivory;c.beginPath();c.arc(j*.105,end,.022,0,tau);c.fill();
     }
     c.rotate(tau/5);
   }
   c.restore();
 }
 function petalDance(c,s,target,ms,behind){
   const {x,y,k,hits}=target,age=ms-hits[0];
   c.save();c.translate(x,y);c.scale(k,k);
   if(behind){
     c.save();c.scale(1.38,1.38);element(c,s,age,2);c.restore();
     const t=part(ms,hits.at(-1)-178,hits.at(-1)+369);
     if(t>0&&t<1){
       c.save();c.globalCompositeOperation='lighter';c.globalAlpha*=sin(t*pi)**.72;
       if(s.ornament?.naturalWidth)emblem(c,s.ornament,0,-25,226*out(t),t*.59);
       else blossom(c,0,-27,226*out(t),t*.59,true);
       c.restore();
     }
   }else{
     for(let j=0;j<hits.length;j++){
       const d=ms-hits[j];
       if(d< -49||d>=362)continue;
       const u=part(d,0,362),p=out(u);
       const a=[-.64,.61,1.32][j%3];
       c.save();c.globalCompositeOperation='lighter';
       impactLine(c,0,0,d,a,pink,192,j===hits.length-1);
       c.restore();
       if(d<0)continue;
       for(let n=0;n<22;n++){
         const b=a+n*2.4+p*.69,r=105+n%7*26;
         const xx=cos(b)*r*p,yy=sin(b)*r*p*.84+58*u*u;
         c.save();c.globalAlpha*=1-u*u;
         // Keep the tiny airborne blossoms crisp at every zoom level.
         if(n%12===1)blossom(c,xx,yy,23*sin(pi*u)**.5,b,true);
         else petal(c,xx,yy,8+n%7,b+u*5,n%3?pink:ivory);
         c.restore();
       }
     }
   }
   c.restore();
 }
 // One sweeping trail per stroke irrespective of the number of targets.
 function flowerCuts(c,hits,ms,x,y,k){
   c.save();c.translate(x,y);c.scale(1,k);
   for(let j=0;j<hits.length;j++){
     const d=ms-hits[j];
     if(d< -156||d>348)continue;
     const i=j%3,final=i===2;
     const line=(u,offset=0)=>{
       const t=u-.608;
       return [t*1120,[-541,638,137][i]*t-[498,504,-1012][i]*t*t+offset*cos(t*pi)];
     };
     const head=d<0?.608*part(d,-151,0)**1.67:.608+.392*out(part(d,0,119));
     const tail=part(d,-6,291);
     const fade=1-part(d,28,328);
     c.save();c.globalCompositeOperation='lighter';c.globalAlpha*=fade;
     ribbon(c,line,tail,head,final?78:56,pink,.3,false);
     ribbon(c,line,tail,head,final?27:21,'#ff4e97',.88);
     for(const edge of [-1,1]){
       const strand=u=>line(u,edge*(25+11*sin(11*u+j)));
       ribbon(c,strand,tail,head,5,'#ffadd9',.92);
     }
     c.restore();
     for(let n=0;n<21;n++){
       const u=head-n*.031;
       if(u<=tail)continue;
       const [px,py]=line(u,(20+73*(head-u))*sin(n*5.33+d*.009));
       c.save();c.globalAlpha*=fade;
       petal(c,px,py,7+n%8,n+d*.016,n%3?'#ff76b3':ivory);
       c.restore();
     }
   }
   c.restore();
 }

 function crest(c,i,x,y,r){
   c.save();c.translate(x,y);
   const col=colors[i];
   glow(c,0,0,r*2.1,col,.61);
   ring(c,0,0,r,gold,2.1);
   c.fillStyle='#140831e6';c.fill();ring(c,0,0,r*.87,col,1);
   if(i===0)crystal(c,0,0,r*.69,.28,ice);
   if(i===1){
     c.save();c.scale(r*.64,r*.64);
     c.beginPath();c.arc(0,0,1,-1.28,.16,true);
     c.bezierCurveTo(.15,.87,-.71,-.23,cos(-1.28),sin(-1.28));
     c.fillStyle=gold;c.fill();c.restore();star(c,r*.31,-r*.22,r*.23,ivory);
   }
   if(i===2)blossom(c,0,0,r*.67,.15,true);
   c.restore();
 }
 // The shrine answers the three seals with one vertical flash. The gold
 // ring remains intact here; only the ninth cut can split the whole field.
 function shrine(c,s,x,y,foot,k,d,behind){
   if(d< -422||d>558)return;
   c.save();c.translate(x,y);c.scale(k,k);
   const draw=out(part(d,-413,-146)),lock=part(d,-126,12)**2;
   const reveal=out(part(d,0,462)),fade=1-part(d,143,515);
   if(behind){
     const radius=175+67*reveal;
     c.globalCompositeOperation='lighter';c.globalAlpha*=draw*fade;
     c.save();c.scale(1.31,1.31);element(c,s,d,3);c.restore();
     ring(c,0,0,radius,ivory,1.4);
     for(let i=0;i<3;i++){
       const a=-pi/2+(i-1)*tau/3+(1-draw)*.93-reveal*.74;
       const col=colors[i];
       ring(c,0,0,radius+6,col,4.2,1,a-.95,1.9);
       for(let j=-3;j<=3;j++){
         const b=a+j*.25;
         const end=radius+(j===0?33:14);
         stroke(c,radius*cos(b),radius*sin(b),end*cos(b),end*sin(b),col,1.6);
       }
       const wave=u=>[cos(a+u*2.31)*(radius+57*u),sin(a+u*2.31)*(radius+57*u)];
       ribbon(c,wave,0,.98,15,col,.88);
     }
   }else{
     for(let i=0;i<3;i++){
       const a=-pi/2+(i-1)*tau/3+(1-draw)*.93;
       const r=(202+67*(1-draw))*(1-lock);
       const px=cos(a)*r,py=sin(a)*r;
       if(r>7){
         c.save();c.globalAlpha*=draw*(1-lock);
         crest(c,i,px,py,43*(1-.47*lock));c.restore();
       }
       c.save();c.globalCompositeOperation='lighter';
       const phase=(i-1)*2*pi/3;
       const spiral=u=>[-707+u*730,cos(phase+tau*u*.85)*173*sin(pi*u)+37*(1-u)];
       const p=part(d,-225,-5);
       ribbon(c,spiral,part(d,-59,187),p,19,colors[i],.85);
       const beam=u=>[(i-1)*(6+53*reveal)+sin(u*7+phase)*29*(1-reveal),lerp(-518,458,u)];
       const head=part(d,-64,54),tail=part(d,18,347);
       ribbon(c,beam,tail,head,73,colors[i],.32,false);
       ribbon(c,beam,tail,head,19,colors[i],.91);
       if(d>=0){
         const flare=u=>[cos(a+u*1.89+reveal*.81)*reveal*(219+u*93),sin(a+u*1.89+reveal*.81)*reveal*(219+u*93)];
         ribbon(c,flare,0,1,24,colors[i],fade);
         star(c,...flare(1),25*fade,colors[i],a);
       }
       c.restore();
     }
     if(d>=0){
       c.globalAlpha*=fade;c.globalCompositeOperation='lighter';
       glow(c,0,0,242,ivory,.85*(1-reveal));
       star(c,0,0,157*(1-reveal),gold);
       for(let n=0;n<38;n++){
         const a=n*2.4+reveal*.86,r=reveal*(138+(n*29)%216);
         dust(c,n%3,r*cos(a),r*sin(a),7+n%8,a+reveal*3,colors[n%3]);
       }
       for(let i=0;i<3;i++)ring(c,0,(foot-y)/k,(219+93*i)*reveal,colors[i],2.8,.17);
     }
   }
   c.restore();
 }

 // Keep the size of one opponent consistent from wind-up to recovery.
 // Extra targets share the right half of the scene, in their on-screen order.
 function compose(s,h,k){
   const form=s.spec.form,ground=h*(form===2?.803:.775);
   const body={x:form===3?237:246,y:ground,size:(form===3?.604:.577)*Math.min(1.073,k)};
   const count=s.groups.length,span=Math.min(462,272*(count-1));
   const targets=s.groups.slice().sort((a,b)=>a.unit.x-b.unit.x).map(({hits,cell},j)=>{
     const size=348*k*(count===1?1:Math.min(.819,1.84/count));
     const x=count===1?958:939+span*(j/(count-1)-.5);
     const foot=ground-((count-j-1)%2)*26*k;
     return {x,y:foot-size*.49,size,foot,k:size/343,hits,cell};
   });
   const beats=targets.reduce((all,t)=>t.hits.length>all.length?t.hits:all,[]);
   // Only copy the references needed by the sprite painter. The original
   // body still describes the outside battle, where the actor must return.
   const fighter={body,spec:s.spec,sheet:s.sheet,guard:s.guard,trail:form===3?s.trail:null};
   return {h,body,targets,beats,fighter};
 }
 function elementPass(c,s,ms,targets,behind){
   const form=s.spec.form;
   for(const target of targets){
     if(form===2){petalDance(c,s,target,ms,behind);continue}
     const {x,y,foot,k,hits}=target;
     // A repeated art gets a new edge for every real contact. The landscape
     // and the charging symbol are not restarted on each extra hit.
     const age=ms-(hits.findLast(t=>t<=ms)??hits[0]);
     if(form===0)frost(c,s,x,y,foot,k,age,behind);
     if(form===1)moonShadow(c,s,x,y,foot,k,age,behind);
     if(form===3)shrine(c,s,x,y,foot,k,age,behind);
   }
 }
 function paint(c,s,ms,h,k){
   if(s.layout?.h!==h)s.layout=compose(s,h,k);
   const {body,targets,beats,fighter}=s.layout;
   const {form}=s.spec,hit=beats[0],age=ms-hit;
   const [,dx]=stance(s.spec,ms,body);
   const foot=body.x+dx*body.size;
   artGround(c,s,ms,h,k);
   weather(c,form,ms,h,k,hit,false);
   elementPass(c,s,ms,targets,true);
   if(form===1){
     moonEcho(c,s,body,age);
     water(c,foot,body.y,244*k,ms,gold);
   }else{
     c.save();c.translate(foot,body.y);c.scale(1,.132);
     glow(c,0,0,232*k,'#070522',.93);c.restore();
   }
   actorReflection(c,s,body,ms,form===1?.43:.18);
   actor(c,fighter,ms);
   artFoes(c,s,ms,targets,k);
   if(form===2)flowerCuts(c,beats,ms,targets.length===1?958:939,body.y-146*k,k);
   elementPass(c,s,ms,targets,false);
   weather(c,form,ms,h,k,hit,true);
 }
 return paint;
}

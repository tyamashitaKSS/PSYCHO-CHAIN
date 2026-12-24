'use strict';
// The stage uses a 1280 × 720 camera. Frame numbers refer to the two rows of each atlas.
const gravityStage=(()=>{
 const tau=Math.PI*2,gold='#ffcf80',ivory='#fff6d0',floor=567;
 const clamp=v=>Math.max(0,Math.min(1,v));
 const ease=v=>1-(1-clamp(v))**3;
 const noise=i=>Math.sin(i*78.233+12.9898)*43758.5453%1;
 function line(c,x,y,u,v,color,width=1){
   c.strokeStyle=color;c.lineWidth=width;c.beginPath();c.moveTo(x,y);c.lineTo(u,v);c.stroke();
 }
 function glow(c,x,y,r,color){
   const g=c.createRadialGradient(x,y,0,x,y,r);
   g.addColorStop(0,color);g.addColorStop(1,color+'00');c.fillStyle=g;c.fillRect(x-r,y-r,2*r,2*r);
 }
 function ring(c,x,y,w,h,color,size=2,angle=0){
   if(!(w>0&&h>0))return;
   c.beginPath();c.ellipse(x,y,w,h,angle,0,tau);c.strokeStyle=color;c.lineWidth=size;c.stroke();
 }
 function spark(c,x,y,r,color){
   c.fillStyle=color;
   c.beginPath();c.moveTo(x-r,y);c.lineTo(x-r*.08,y-r*.08);c.lineTo(x,y-r*.56);
   c.lineTo(x+r*.08,y-r*.08);c.lineTo(x+r,y);c.lineTo(x+r*.08,y+r*.08);
   c.lineTo(x,y+r*.56);c.lineTo(x-r*.08,y+r*.08);c.fill();
 }
 function ground(c,x,w){
   c.save();c.translate(x,floor);c.scale(1,.15);glow(c,0,0,w,'#030310');c.restore();
 }
 function sprite(c,img,n,x,y,h,flash=0,columns=3){
   const w=img.naturalWidth/columns,fh=img.naturalHeight/2,dw=h*w/fh;
   const col=n===6?3:n%3,row=n===6?0:Math.floor(n/3);
   c.drawImage(img,col*w+1,row*fh+1,w-2,fh-2,x-dw/2,y-h,dw,h);
   if(flash>.02){
     // Light only the struck sprite without filtering the entire atlas.
     c.save();c.globalCompositeOperation='lighter';c.globalAlpha=flash;
     c.drawImage(img,col*w+1,row*fh+1,w-2,fh-2,x-dw/2,y-h,dw,h);
     c.restore();
   }
 }
 function burst(c,x,y,a,color,scale=1){
   if(a<0||a>=1)return;
   c.save();c.translate(x,y);c.scale(scale,scale);
   c.globalCompositeOperation='lighter';c.globalAlpha=(1-a)**1.5;
   glow(c,0,0,102,color);ring(c,0,0,12+170*ease(a),8+95*ease(a),color,4*(1-a),-.35);
   spark(c,0,0,184*(1-a),'#fff6e3');
   const spread=ease(a),w=4+44*(1-a),g=a*a*95;
   for(let style=0;style<6;style++){
     c.beginPath();
     for(let k=style;k<29;k+=6){
       const angle=k*2.4,dx=Math.cos(angle),dy=Math.sin(angle),r=5+(85+Math.abs(noise(k))*190)*spread;
       c.moveTo(dx*r,dy*r+g);c.lineTo(dx*(r+w),dy*(r+w)+g);
     }
     c.strokeStyle=style%2?color:ivory;c.lineWidth=1+style%3;c.stroke();
   }
   c.restore();
 }
 function strike(c,key,i,time,color,x,y,home,target){
   if(time<-.32||time>.31)return;
   const p=clamp((time+.28)/.28),a=1-clamp(time/.31),u=home+94,v=390;
   c.save();c.globalAlpha=a*clamp((time+.32)/.12);c.globalCompositeOperation='lighter';
   const dx=x-u,dy=y-v,sign=i%2?1:-1;
   if(key==='chain'){
     const n=Math.floor(p*20);
     for(let j=0;j<=n;j++){
       const q=j/20,h=sign*95*Math.sin(q*Math.PI)*(1-p);
       ring(c,u+dx*q,v+dy*q+h,18,j%2?4:10,color,4,Math.atan2(dy+sign*Math.PI*95*(1-p)*Math.cos(q*Math.PI),dx));
     }
     glow(c,u+dx*p,v+dy*p,48,color);
   }else if(key==='ice'){
     for(let j=-1;j<=1;j++){
       const q=clamp(p-.05*Math.abs(j)),cx=u+dx*q,cy=v+dy*q+j*(35+140*(1-p));
       c.save();c.translate(cx,cy);c.rotate(Math.atan2(dy-j*140,dx));
       glow(c,0,0,70,color);
       c.fillStyle='#6fcaff';c.beginPath();c.moveTo(32,0);c.lineTo(-54,15);c.lineTo(-126,0);c.lineTo(-54,-15);c.fill();
       line(c,-112,0,29,0,'#edffff',3);c.restore();
     }
   }else if(key==='jeff'){
     // All three bolts share the same outline and core. Stroke each layer once.
     c.beginPath();c.lineJoin='round';
     for(let j=0;j<3;j++){
       const sx=j===0?u:target+sign*j*130,sy=j===0?v:-10;
       c.moveTo(sx,sy);
       for(let k=1;k<=22;k++){
         const q=k/22*p,n=noise(i*132+k*7+j*91+Math.floor(time*22))*53*Math.sin(q*Math.PI);
         c.lineTo(sx+(x-sx)*q+n,sy+(y-sy)*q+n);
       }
     }
     c.strokeStyle='#265cfa';c.lineWidth=8;c.stroke();
     c.strokeStyle='#dafaff';c.lineWidth=2;c.stroke();
   }else if(key==='kanade'){
     const tone=i%2?'#4fbaff':'#ff52eb';
     for(let j=0;j<7;j++){
       const q=clamp(p-j*.066);
       ring(c,u+dx*q,v+dy*q,10+29*q,22+97*q,tone,5-j*.55,-.2);
     }
     line(c,u,v,u+dx*p,v+dy*p,tone,4);
   }else if(key==='violette'){
     const q=p*p;
     c.translate(u+q*dx,v+dy*q-110*Math.sin(q*Math.PI));
     c.rotate(p*8+sign*.6);glow(c,0,0,60,color);
     c.globalCompositeOperation='source-over';c.fillStyle='#2b114f';c.fillRect(-21,-32,42,64);
     c.strokeStyle='#f1d7ff';c.lineWidth=3;c.strokeRect(-21,-32,42,64);
     c.fillStyle='#fff3ff';c.font='33px serif';c.textAlign='center';c.fillText('♠♦♣♥♠'[i],0,11);
   }else if(key==='elias'){
     for(let j=-2;j<=2;j++){
       c.beginPath();c.moveTo(u-22,v+32);
       c.bezierCurveTo(500,v+j*182,650,y-j*110,u+dx*p,v+dy*p+j*8);
       c.strokeStyle=j===0?'#ffffff':color;c.lineWidth=j===0?3:2;c.stroke();
     }
     glow(c,u+dx*p,v+dy*p,58,color);
     spark(c,u+dx*p,v+dy*p,45,ivory);
   }else{
     const tone=key==='alcor'&&i%2?'#41ebff':color;
     c.translate(x-275*(1-p),y);
     c.rotate(sign*(.54+i*.08));
     for(let j=0;j<(key==='blood'?3:1);j++){
       const h=(j-1)*40;
       c.beginPath();c.moveTo(-295,h+52);c.quadraticCurveTo(-30,h-55,221,h+11);
       c.quadraticCurveTo(-30,h-19,-295,h+52);
       c.fillStyle=tone;c.fill();
       line(c,-166,h+10,127,h-3,'#fff6db',2);
     }
     if(key==='eye'||key==='alcor')line(c,-510,35,261,-25,tone,4);
   }
   c.restore();
 }
 function hitNumber(c,n,i,age,color,target){
   if(age<0||age>.79)return;
   c.save();c.translate(target+(i%2?-108:99),215-80*ease(age/.79));
   c.globalAlpha=1-clamp((age-.43)/.36);
   const s=(i===4?1.32:1)*(1+.34*(1-clamp(age/.12)));
   c.scale(s,s);c.rotate(-.08);
   c.font='italic 900 53px Georgia,serif';c.textAlign='center';
   c.lineJoin='round';c.lineWidth=10;c.strokeStyle=color+'70';c.strokeText(n,0,0);
   c.lineWidth=7;c.strokeStyle='#09061b';c.strokeText(n,0,0);
   c.fillStyle=i===4?ivory:'white';c.fillText(n,0,0);c.restore();
 }
 function rubble(c,x,y,r,theta){
   c.save();c.translate(x,y);c.rotate(theta);
   c.beginPath();c.moveTo(-r,-.45*r);c.lineTo(.33*r,-.83*r);c.lineTo(r,.08*r);
   c.lineTo(.58*r,.71*r);c.lineTo(-.84*r,.57*r);c.closePath();
   c.fillStyle='#11132c';c.fill();c.strokeStyle='#796e74';c.lineWidth=.9;c.stroke();
   line(c,-r,-.45*r,.33*r,-.83*r,'#ffdd9b',1.4);
   line(c,-.9*r,-.4*r,.58*r,.71*r,'#383855',1.2);c.restore();
 }
 // Streaks of the same width and color can share one path throughout the slam.
 const streaks=[[],[],[],[]];
 for(let j=0;j<70;j++)streaks[(j%4?0:1)+(j%5?0:2)].push([noise(j*33)*210,j*124.7]);
 function pressure(c,t,front,home,target){
   if(t<17.55)return;
   const charge=clamp((t-17.55)/1.95),slam=t-19.55,drop=clamp(slam/.33)**2;
   const decay=1-clamp((slam-.52)/1.16),light=charge*decay;
   c.save();
   if(!front){
     c.globalAlpha=charge*.55;c.fillStyle='#050212';c.fillRect(-60,-60,1400,900);c.globalAlpha=1;
     c.globalCompositeOperation='lighter';
     c.globalAlpha=light;
     glow(c,home,330,420,'#8b663f');
     const g=c.createLinearGradient(home-225,0,home+225,0);
     g.addColorStop(0,'#00000000');g.addColorStop(.2,'#ec995632');g.addColorStop(.5,'#fff4be58');
     g.addColorStop(.8,'#ec995632');g.addColorStop(1,'#00000000');
     c.fillStyle=g;c.fillRect(home-225,-60,450,floor+60);
     for(let j=1;j<=5;j++){
       // Fade in the oscillation with the field so the first frames cannot have a negative radius.
       const r=charge*(110+j*29+Math.sin(j+t*5)*5);
       ring(c,home,floor,r,r*.19,j%2?gold:ivory,1.8);
     }
     c.restore();return;
   }
   const fieldY=113+drop*(floor-113);
   c.globalCompositeOperation='lighter';c.globalAlpha=light;
   for(let j=0;j<5;j++){
     const radius=charge*(115+23*j);
     ring(c,home,fieldY-(j*17)*(1-drop),radius,radius*.18,j%2?ivory:gold,j===3?5:1.8);
   }
   const scroll=t*(slam<0?-122:1180),length=slam<0?-35:148;
   for(let j=0;j<streaks.length;j++){
     c.beginPath();
     for(const [dx,offset] of streaks[j]){
       const x=home+dx,cy=((scroll+offset)%610+610)%610;
       c.moveTo(x,cy);c.lineTo(x,cy+length);
     }
     c.strokeStyle=j%2?'#fffde7':'#eebc7b74';c.lineWidth=j>=2?2.3:.8;c.stroke();
   }
   const handX=t<18.36?target-41:t<18.98?target-53:t<19.55?target-130:target-140;
   const handY=t<18.36?305:t<18.98?270:t<19.55?284:312;
   if(t<20.58){glow(c,handX,handY,68,gold);spark(c,handX,handY,45,ivory)}
   if(slam>=0){
     c.globalAlpha=decay*.84;glow(c,home,fieldY,238,'#fabc54');
     line(c,home-265,fieldY,home+265,fieldY,ivory,7);
   }
   c.globalCompositeOperation='source-over';
   c.globalAlpha=1-clamp((slam-.78)/1.2);
   for(let j=0;j<36;j++){
     const r=3+j%8,size=Math.abs(noise(j*63));
     const lift=ease((charge-.18*size)*1.23);
     const x=home+noise(j+61)*249+Math.sin(t*3+j)*12*lift;
     const height=(41+size*439)*lift;
     const bounce=Math.max(0,slam-.33);
     const hop=Math.max(0,(74+size*310)*bounce-850*bounce*bounce);
     rubble(c,x,floor-(1-drop)*height-hop+noise(j)*18,r*lift,t*3+j);
   }
   if(slam>=.28){
     const age=slam-.28;
     c.globalAlpha=1;
     for(let j=0;j<14;j++){
       const theta=tau*j/14,rad=(185+noise(j)*100)*ease(age/.24);
       let x=home,y=floor;
       for(let k=1;k<=7;k++){
         const r=rad*k/7,bx=home+r*Math.cos(theta)+noise(k*2+j)*20,by=floor+r*Math.sin(theta)*.29+noise(k+2*j)*7;
         line(c,x,y,bx,by,'#080316',6-k*.58);
         line(c,x,y-2,bx,by-2,'#f2c170',1);
         x=bx;y=by;
       }
     }
     burst(c,home,floor,age/.74,gold,1.6);
     c.globalAlpha=1-clamp(age/.82);
     ring(c,home,floor,600*ease(age/.8),117*ease(age/.8),ivory,5);
   }
   c.restore();
 }
 function draw(c,art,key,color,t,attacks,amounts,narrow){
   const home=narrow?396:322,target=narrow?882:945;
   const a=attacks.findIndex(at=>t<=at+.24);
   const wind=a===-1?10:t-attacks[a];
   let last=attacks.length-1;
   while(last>=0&&attacks[last]>t)last--;
   const age=last===-1?10:t-attacks[last],slam=t-19.55;
   const impact=(1-clamp(age/.21))*(last===4?13:6)+(slam>.27?19*(1-clamp((slam-.27)/.49)):0);
   const shakeX=Math.sin(t*109)*impact,shakeY=Math.cos(t*143)*impact;
   c.save();c.setTransform(c.canvas.width/1280,0,0,c.canvas.height/720,0,0);
   c.fillStyle='#050410';c.fillRect(0,0,1280,720);
   c.translate(640+shakeX,360+shakeY);
   const zoom=1.035+.055*(1-ease(t/1.55))+.039*(1-clamp(Math.abs(t-11.24)/.6));
   c.scale(zoom,zoom);c.translate(-640,-360);
   c.drawImage(art.sky,0,0,1280,720);
   c.fillStyle='#06051b38';c.fillRect(0,0,1280,720);
   for(let j=0;j<64;j++){
     const x=(j*279.33+t*(4+j%8))%1280,y=610-(j*117.5+t*(8+j%9))%610;
     c.globalAlpha=.26+.26*Math.sin(j+2*t);
     spark(c,x,y,2+j%6,ivory);
   }
   c.globalAlpha=1;
   pressure(c,t,false,home,target);
   const repel=ease((t-17.65)/1.8);
   const rise=repel*(1-clamp(slam/.24)**2);
   const close=['blood','eye','alcor','violette'].includes(key);
   const dash=clamp(1-Math.abs(wind+.012)/.245);
   const x=home+ease(dash)*(close?target-home-218:44)-34*repel;
   let pose=0;
   if(wind>=-.33&&wind<.22){
     pose=wind<-.12?1:wind<.105?2:3;
     if(key==='elias')pose=wind<-.12?0:3;
     if((key==='alcor'||key==='kanade')&&wind<.105)pose=a%2?1:2;
   }
   if(wind>=-.12&&wind<.20){
     if(key==='ice'||key==='eye')pose=a%2?3:6;
     if(key==='elias'&&a%2)pose=6;
   }
   if(a===4&&wind>=-.14&&wind<=.24)pose=6;
   if(t>17.7)pose=3;
   if(slam>=.15)pose=4;
   if(slam>=.33)pose=5;
   const heroY=floor+7-94*rise-(close?41:8)*dash;
   ground(c,x,181-55*rise);
   const h=pose===6?392:pose===5?377:pose>=3?353:337;
   sprite(c,art.hero,pose,x,heroY,h,slam>.11&&slam<.39 ? .48 : 0,4);
   ground(c,target,175);
   const frame=t<17.77?0:t<18.36?1:t<18.98?2:t<19.55?3:t<20.58?4:t<21.16?5:0;
   sprite(c,art.boss,frame,target,floor+15,370,.55*(1-clamp(age/.14)));
   for(let i=0;i<attacks.length;i++){
     const dt=t-attacks[i],cy=351+(i%3-1)*42,cx=target+(i%2?-13:0);
     strike(c,key,i,dt,color,cx,cy,home,target);
     burst(c,cx,cy,dt/.40,color,i===4?1.38:.84);
     hitNumber(c,amounts[i],i,dt,color,target);
   }
   pressure(c,t,true,home,target);
   const dim=1-clamp(t/.8)+clamp((t-21.22)/.58);
   if(dim){c.fillStyle='rgba(3,2,14,'+dim+')';c.fillRect(-75,-75,1450,870)}
   c.restore();
 }
 return {draw};
})();
if(typeof module!=='undefined')module.exports=gravityStage;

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
   }else if(key==='kanade'||key==='concert'){
     const tone=i%2?'#4fbaff':'#ff52eb';
     for(let j=0;j<7;j++){
       const q=clamp(p-j*.066);
       ring(c,u+dx*q,v+dy*q,10+29*q,22+97*q,tone,5-j*.55,-.2);
     }
     line(c,u,v,u+dx*p,v+dy*p,tone,4);
   }else if(key==='sumire'){
     for(let n=0;n<6;n++){
       const f=clamp(p-n*.042),h=Math.sin(f*Math.PI);
       const px=u+dx*f,py=v+dy*f-(110+12*n)*h;
       glow(c,px,py,43-4*n,n%2?'#b568fa':'#ffb837');
       ring(c,px,py,9+n,4+n,ivory,2,f*9+n);
     }
     c.translate(u+dx*p,v+dy*p-110*Math.sin(p*Math.PI));c.rotate(p*6.28+sign*.33);
     c.globalCompositeOperation='source-over';c.fillStyle='#fff9e5';c.fillRect(-23,-34,46,68);
     c.strokeStyle='#fdb547';c.lineWidth=3;c.strokeRect(-23,-34,46,68);
     c.fillStyle=i%2?'#b01e55':'#39145b';c.font='bold 33px Georgia,serif';c.textAlign='center';
     c.fillText('7',0,-1);c.fillText('♠♦♣♥♠'[i],0,24);
   }else if(key==='violette'){
     const q=p*p;
     c.translate(u+q*dx,v+dy*q-110*Math.sin(q*Math.PI));
     c.rotate(p*8+sign*.6);glow(c,0,0,60,color);
     c.globalCompositeOperation='source-over';c.fillStyle='#2b114f';c.fillRect(-21,-32,42,64);
     c.strokeStyle='#f1d7ff';c.lineWidth=3;c.strokeRect(-21,-32,42,64);
     c.fillStyle='#fff3ff';c.font='33px serif';c.textAlign='center';c.fillText('♠♦♣♥♠'[i],0,11);
   }else if(key==='steam'){
     for(let j=0;j<5;j++){
       const q=clamp(p-.04*j),x1=u+dx*q,y1=v+dy*q;
       ring(c,x1,y1,7+q*10,24+q*34,j%2?'#ffb867':'#89ffd0',4-j*.5,-.18);
     }
     line(c,u,v,u+dx*p,v+dy*p,'#e99846',5);
     glow(c,u+dx*p,v+dy*p,58,'#ff6c3d');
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
     for(let j=0;j<(key==='blood'||key==='koga'?3:1);j++){
       const h=(j-1)*40;
       c.beginPath();c.moveTo(-295,h+52);c.quadraticCurveTo(-30,h-55,221,h+11);
       c.quadraticCurveTo(-30,h-19,-295,h+52);
       c.fillStyle=tone;c.fill();
       line(c,-166,h+10,127,h-3,'#fff6db',2);
     }
     if(key==='eye'||key==='yato'||key==='alcor')line(c,-510,35,261,-25,tone,4);
   }
   c.restore();
 }
 function hitNumber(c,n,i,age,color,target,final,base=215){
   if(age<0||age>.79)return;
   c.save();c.translate(target+(i%2?-108:99),base-(base-135)*ease(age/.79));
   c.globalAlpha=1-clamp((age-.43)/.36);
   const s=(final?1.32:1)*(1+.34*(1-clamp(age/.12)));
   c.scale(s,s);c.rotate(-.08);
   c.font='italic 900 53px Georgia,serif';c.textAlign='center';
   c.lineJoin='round';c.lineWidth=10;c.strokeStyle=color+'70';c.strokeText(n,0,0);
   c.lineWidth=7;c.strokeStyle='#09061b';c.strokeText(n,0,0);
   c.fillStyle=final?ivory:'white';c.fillText(n,0,0);c.restore();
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
 function fractures(c,home,age){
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
 }
 function pressure(c,t,front,home,target,duo=false){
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
   c.globalCompositeOperation='lighter';c.globalAlpha=light*(duo?.72:1);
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
     c.globalAlpha=decay*(duo?.55:.84);glow(c,home,fieldY,238,'#fabc54');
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
     if(!duo)fractures(c,home,age);
     burst(c,home,floor,age/(duo?.53:.74),gold,duo?1.15:1.6);
     c.globalAlpha=1-clamp(age/.82);
     ring(c,home,floor,600*ease(age/.8),117*ease(age/.8),ivory,5);
   }
   c.restore();
 }
 // Source cels keep their actual soles, knee, palm and instrument contact points.
 // Times are local to the counterattack. The floor cracks 280 ms after the drop.
 const anchors=[504,474,507,464,462,440];
 function concertFall(t){
   const slam=t-19.55,land=slam-.28;
   const pose=t<18.12?0:slam<.02?1:land<0?2:land<.22?3:land<.56?4:5;
   const q=clamp((t-17.83)/1.17),rise=q*q*(3-2*q);
   const fall=clamp(slam/.28)**2;
   const lift=(119+4*Math.cos(6*t))*rise*(1-fall);
   const recoil=land<0?0:Math.sin(31*land)*Math.exp(-8*land);
   const settle=ease((land-.16)/.83);
   const x=-24*rise+26*settle+5*recoil;
   const y=floor+7-lift+6*recoil;
   const roll=(-.068*rise+.12*clamp((slam+.07)/.35))*(1-fall)+.045*recoil;
   return {pose,x,y,roll,lift,land};
 }
 function fallingPair(c,img,home,t){
   const {pose,x,y,roll,lift,land}=concertFall(t);
   const w=img.naturalWidth/3,h=img.naturalHeight/2;
   const size=405,foot=anchors[pose]*size/512;
   const flash=.47*(1-clamp(Math.abs(land-.015)/.123));
   ground(c,home+x,199-.53*lift);
   if(land>0)fractures(c,home,land);
   c.save();c.translate(home+x,y);c.rotate(roll);
   // The floor anchor changes between poses. Never squash the performers.
   const frame=()=>c.drawImage(img,pose%3*w+1,Math.floor(pose/3)*h+1,w-2,h-2,-size/2,-foot,size,size);
   frame();
   if(flash>0){c.globalCompositeOperation='lighter';c.globalAlpha=flash;frame()}
   c.restore();
   if(land<.22)return;
   // Shion frees both hands. The two lights hit at different times, bounce
   // and roll a short distance before their glow dies away.
   for(let i=0;i<2;i++){
     const age=land-.22,total=.265+i*.042,u=clamp(age/total),after=Math.max(0,age-total);
     const roll=ease(after/.56);
     const bounce=Math.max(0,177*after-483*after*after);
     const x=home-(i?53:117)-(i?17:72)*u+(i?24:-21)*roll;
     const y=floor+22+11*i-(155+17*i)*(1-u*u)-bounce;
     const lum=1-clamp((age-.38)/.94);
     c.save();c.translate(x,y);c.rotate((i?-1.39:1.27)*(1-u)+(i?.41:-.17)+.3*(1-roll));
     c.globalAlpha=.54*lum;glow(c,0,0,32,'#09d6f5');c.globalAlpha=1;
     c.lineCap='round';line(c,-22,0,20,0,'#1a1835',10);line(c,-7,0,19,0,'#16a5cd',7);
     c.globalAlpha=lum;line(c,-7,0,19,0,'#c6ffff',4);
     c.restore();
   }
   const age=land-.23;
   if(age>=0&&age<.42){
     c.save();c.globalCompositeOperation='lighter';c.globalAlpha=1-age/.42;
     ring(c,home+70,floor+4,153*ease(age/.39),24*ease(age/.39),'#87faff',2);
     c.restore();
   }
 }
 // Six handoff points for Koga and Max. The last group extends into the
 // previous cell's gutter, so source rectangles follow transparent columns.
 const packCels=[
   [0,0,510,506],[512,0,492,486],[1004,0,532,506],
   [0,512,509,497],[509,512,476,487],[985,512,551,498]
 ];
 function kogaFall(t){
   const slam=t-19.55,land=slam-.28;
   const pose=t<18.12?0:slam<.018?1:land<0?2:land<.25?3:land<.63?4:5;
   const q=clamp((t-17.74)/1.25),rise=q*q*(3-2*q);
   const drop=clamp(slam/.28)**2;
   const lift=(137+4*Math.sin(t*6))*rise*(1-drop);
   const knee=land<0?0:Math.sin(31*land)*Math.exp(-8*land);
   const settle=ease((land-.28)/.76);
   const x=-23*rise+24*settle+4*knee;
   const y=floor+7-lift+7*knee+2*settle;
   const roll=(-.077*rise+.151*clamp((slam+.1)/.33))*(1-drop)+.042*knee;
   return {pose,x,y,roll,lift,land};
 }
 function fallingPack(c,img,home,t){
   const {pose,x,y,roll,lift,land}=kogaFall(t);
   const [sx,sy,sw,anchor]=packCels[pose];
   const pixels=img.naturalWidth/1536,scale=365/512;
   const cx=home+x;
   ground(c,cx,200-.48*lift);
   c.save();c.translate(cx,y);c.rotate(roll);
   const frame=()=>c.drawImage(img,sx*pixels,sy*pixels,sw*pixels,512*pixels,-sw*scale/2,-anchor*scale,sw*scale,365);
   frame();
   if(Math.abs(land)<.105){
     c.globalCompositeOperation='lighter';c.globalAlpha=.44*(1-Math.abs(land)/.105);frame();
   }
   c.restore();
   // The three trails rise with the hound, then break against the floor.
   c.save();c.globalCompositeOperation='lighter';
   for(let j=-1;j<=1;j++){
     const u=land-.07*(j+1),x=cx+j*135;
     if(u<0){
       const a=clamp((t-17.78)*2.7)*clamp(-land*6);
       c.globalAlpha=.82*a;
       const cy=floor-12-lift*(1.12+j*.12);
       glow(c,x,cy,29,'#ec1749');spark(c,x,cy,14,ivory);
       ring(c,x,floor+1,37,7,'#ff394f',1.5);
     }else if(u<.86){
       c.globalAlpha=(1-u/.86)**2;
       ring(c,x,floor+12,6+140*ease(u/.86),2+19*ease(u/.86),'#ff4f51',3);
     }
   }
   c.restore();
 }
 // The nine techniques are in book order. The first three strike once,
 // the next three twice and the last three three times. Only the clear
 // timeline supplies damage or hit times; these functions are seekable.
 const packIds=[6,7,8,3,4,5,0,1,2];
 const packStarts=[0,1,2,3,5,7,9,12,15];
 const packTints=['#ff475a','#54deff','#ffb940'];
 const koga={
   endingFiles:['koga/gravity.webp','koga/cut-1.webp','koga/cut-2.webp',...packIds.map(i=>'koga/combo-'+i+'.webp')],
   ending(art,clock,hits){
     return {
       ready:()=>!!art['koga/cut-1.webp']?.naturalWidth&&!!art['koga/cut-2.webp']?.naturalWidth,
       draw(c,ms,narrow){
         const t=clock.start+ms/1000;
         draw(c,art,'koga','#f63e53',t,clock.attacks,hits,narrow,true);
         packTitle(c,art,ms,clock);
       }
     };
   }
 };
 function packTitle(c,art,ms,clock){
   const progress=ease((ms-1120)/490),fade=1-clamp((ms-5710)/390);
   const time=ms/1000+clock.start;
   const current=packStarts.findLastIndex(i=>time>=clock.attacks[i]-.08);
   c.save();c.setTransform(c.canvas.width/1280,0,0,c.canvas.height/720,0,0);
   const opacity=clamp(ms/160)*(1-clamp((ms-1190)/385));
   if(opacity>0){
     c.save();c.globalAlpha=opacity;
     c.fillStyle='#100311ce';c.fillRect(0,0,1280,720);
     c.translate(640,311);c.rotate(-.047);
     const h=378*ease(ms/245);
     c.beginPath();c.rect(-735,-h*.5,1470,h);c.clip();
     c.fillStyle='#370615';c.fillRect(-735,-227,1470,456);
     // Two opposing camera tracks meet at the gold seam.
     const shift=185*(1-ease(ms/460));
     c.drawImage(art['koga/cut-1.webp'],-935+shift,-191,1920,185);
     c.drawImage(art['koga/cut-2.webp'],-1070-shift,-6,1980,199);
     for(const y of [-h*.5+2,-6,h*.5-2])line(c,-720,y,720,y,ivory,4);
     const enter=ease((ms-165)/310);
     c.translate(170+480*(1-enter),90);c.globalAlpha=opacity*enter;
     c.fillStyle='#240616e8';
     c.beginPath();c.moveTo(-297,-63);c.lineTo(556,-63);c.lineTo(556,63);c.lineTo(-363,63);c.fill();
     line(c,-297,-63,556,-63,gold,3);line(c,-363,63,556,63,gold,3);
     c.font='italic 900 82px "Arial Black",Arial,sans-serif';c.textAlign='center';c.textBaseline='middle';
     c.shadowBlur=16;c.shadowColor='#fa481f';
     const foil=c.createLinearGradient(0,-40,0,42);
     foil.addColorStop(0,'#ffedab');foil.addColorStop(.45,'#fffdf6');foil.addColorStop(.5,'#ffbf47');foil.addColorStop(1,'#ffe8a6');
     c.fillStyle=foil;c.fillText('FULL COMBO!!',55,5,647);c.restore();
   }
   const y=585-510*progress;
   // Keep the illuminated row clear of the numerical tally and the skip button.
   for(let j=0;j<9;j++){
     const tile=art['koga/combo-'+packIds[j]+'.webp'];
     if(!tile?.naturalWidth)continue;
     const appear=ease((ms-230-57*j)/245);
     if(!appear)continue;
     const hot=j===current,side=(90-32*progress)*(hot?1.22:1);
     const x=640+(j-4)*(102-34*progress);
     c.save();c.translate(x,y+82*(1-appear)-(hot?4:0));c.transform(1,0,-.12,1,0,0);
     c.globalAlpha=fade*appear*(j>current&&progress>.9 ? .45 : 1);
     const edge=hot?ivory:j<=current?gold:packTints[j%3];
     if(hot){c.shadowColor=edge;c.shadowBlur=17}
     const crop=Math.min(tile.naturalWidth,tile.naturalHeight);
     c.drawImage(tile,(tile.naturalWidth-crop)/2,(tile.naturalHeight-crop)/2,crop,crop,-side/2,-side/2,side,side);
     c.strokeStyle=edge;c.lineWidth=hot?4:2;
     c.strokeRect(-side/2,-side/2,side,side);
     c.restore();
   }
   c.restore();
 }
 function packAttack(c,art,home,target,t,attacks){
   const i=packStarts.findLastIndex(n=>attacks[n]-.26<=t);
   const dt=i<0?-1:t-attacks[packStarts[i]],end=attacks.at(-1);
   const rank=1+Math.floor(i/3),tone=packTints[Math.max(0,i)%3];
   const drive=ease((t-attacks[0]+.26)/.28)*(1-ease((t-end-.15)/.45));
   const distance=30+115*ease((t-attacks[3]+.25)/.3)+(target-home-364)*ease((t-attacks[9]+.28)/.33);
   const leap=rank===3?Math.sin(Math.PI*clamp((dt+.26)/.59)):0;
   const x=home+drive*distance,y=floor+7-61*leap;
   const pose=t>end+.52?0:dt<-.14?1:rank===1?2:rank===2?3:6;
   c.save();c.globalCompositeOperation='lighter';c.globalAlpha=.36*drive;
   glow(c,x,382,292,tone);ring(c,x,floor,211,34,tone,5);
   if(rank===3){
     for(let j=0;j<26;j++){
       const pos=1-((j*.19+t*1.7)%1);
       const cy=165+j*16;
       line(c,pos*1280,cy,pos*1280+85+120*Math.abs(noise(j)),cy-12,j%2?gold:tone,1+j%3);
     }
   }
   c.restore();
   ground(c,x,198-48*leap);
   sprite(c,art.hero,pose,x,y,pose===6?382:350,0,4);
 }
 function packContact(c,i,dt,x,y,target,amount,final){
   if(dt<-.19||dt>.68)return;
   const n=packStarts.findLastIndex(k=>k<=i),rank=1+Math.floor(n/3);
   const tone=packTints[n%3],index=i-packStarts[n];
   const offset=(index-(rank-1)/2)*91;
   const p=clamp((dt+.19)/.19);
   if(p<1){
     c.save();c.globalCompositeOperation='lighter';
     const length=rank===3?255:419;
     for(let j=-1;j<=1;j++){
       const from=x-length,fy=y+offset*.43+(j*36);
       c.beginPath();
       for(let v=0;v<=14;v++){
         const q=Math.max(0,p-.45+v*.45/14);
         c.lineTo(from+q*length,fy+(y-fy)*q+Math.sin(q*Math.PI)*(88*j+offset));
       }
       c.strokeStyle=j===0?ivory:tone;c.lineWidth=j===0?4:7;c.stroke();
     }
     c.restore();
   }
   if(dt>=0){
     burst(c,x,y,dt/(final ? .61 : .32),tone,final?1.65:.66+rank*.08);
     const s=dt/(final?1:.72);
     if(s<.75){
       // Damage rises below the nine tiles, even at the peak of a three-hit burst.
       c.save();c.translate(0,51);
       hitNumber(c,amount,i,s,tone,target+offset,final);
       c.restore();
     }
   }
 }
 // Positions depend only on the finale clock so seeking, pausing and double speed agree.
 function sevens(c,art,dt,home,target){
   if(dt<-.47||dt>=1.06)return;
   c.save();
   for(const [i,face] of (art.sevens||[]).entries()){
     if(!face.naturalWidth)continue;
     const f=clamp((dt+.47-.082*i)/.31),arc=Math.sin(Math.PI*f);
     c.save();c.globalAlpha=clamp(f*5)*(1-clamp((dt-.25)*3));
     c.translate(home+100+(target-home-100+(i-1)*111)*f,369-140*f-124*arc);
     c.rotate(6.28*f+(i-1)*.17);c.drawImage(face,-55,-77,110,154);c.restore();
   }
   if(dt>=0){
     const tail=1-clamp((dt-.72)/.34);
     if(art.win?.naturalWidth){
       const k=Math.min(23,Math.floor(dt*24)),w=art.win.naturalWidth/4,h=art.win.naturalHeight/6;
       c.globalAlpha=tail;c.drawImage(art.win,k%4*w,Math.floor(k/4)*h,w,h,219,6,840,472);
     }
     if(art.chip?.naturalWidth)for(let j=0;j<28;j++){
       const a=dt-.018*(j%8);
       if(a<=0)continue;
       const vx=noise(j+82)*600,vy=-220-410*Math.abs(noise(j+85)),size=13+(j%5)*4;
       c.save();c.globalAlpha=tail*clamp(a*12);
       c.translate(target-65+a*vx,289+vy*a+884*a*a);c.rotate(j+a*5);
       c.scale(.15+.85*Math.abs(Math.cos(j+a*11)),1);
       c.drawImage(art.chip,-size,-size,size*2,size*2);c.restore();
     }
   }
   c.restore();
 }
 // The other hand protects Mira during the fall. Keep the silhouettes
 // pinned to the same point on the floor when the knee and palm land.
 function fallingSteam(c,sheet,home,t){
   const slam=t-19.55,impact=slam-.27;
   const frame=slam<.13?0:impact<.48?1:2;
   const lift=ease((t-17.74)/1.16)*(1-clamp(slam/.27)**2);
   const slide=ease((t-17.74)/.83),settle=ease(impact/.38);
   const x=home-54*slide+7*settle,y=floor-lift*135+Math.sin((t-17.74)*7)*5*lift;
   const size=388,cell=sheet.naturalHeight;
   ground(c,x,198-62*lift);
   c.save();
   c.translate(x,y);
   c.rotate(lift*(-.18-.065*Math.sin(t*6))+.038*Math.sin(impact*35)*(1-settle)*Number(impact>0));
   c.drawImage(sheet,frame*cell+3,1,cell-6,cell-2,-size*(frame?.57:.51),-size*(frame?.965:.91),size,size);
   c.restore();
   if(impact>=0){
     const u=clamp(impact/.87);
     c.save();c.globalCompositeOperation='lighter';
     c.globalAlpha=(1-u)**2;
     ring(c,x,floor,64+395*ease(u),6+46*ease(u),gold,3);
     for(let i=0;i<22;i++){
       const q=i*.73,dx=Math.sin(q)*(64+248*u),dy=(150+i%6*24)*4*u*(1-u);
       spark(c,x+dx,floor-dy*(.27+.63*Math.abs(Math.cos(q))),3+i%9,i%2?ivory:'#ff7950');
     }
     const pulse=clamp(1-Math.abs(impact-.76)/.34);
     c.globalAlpha=pulse*.84;
     glow(c,x+size*.027,floor-size*.362,42,'#ff3939');
     c.restore();
   }
 }
 function draw(c,art,key,color,t,attacks,amounts,narrow,pack=false,projectile,melee){
   const home=narrow?396:322,target=narrow?882:945;
   const throne=key==='queen'&&typeof queenFX!=='undefined';
   const duo=key==='concert'&&t>=17.64&&art['concert/gravity.png']?.naturalWidth;
   const dogs=key==='koga'&&t>=17.74&&art['koga/gravity.webp']?.naturalWidth;
   const gambler=key==='sumire'&&t>=17.74&&typeof sumireScenes!=='undefined'&&art['sumire/battle/hurt.webp']?.naturalWidth;
   const steam=key==='steam'&&t>=17.74&&art['steam/gravity.webp']?.naturalWidth;
   const a=attacks.findIndex(at=>t<=at+.24);
   const wind=a===-1?10:t-attacks[a];
   let last=attacks.length-1;
   while(last>=0&&attacks[last]>t)last--;
   const age=last===-1?10:t-attacks[last],slam=t-19.55;
   const end=attacks.length-1;
   const impact=(1-clamp(age/.21))*(last===end?13:pack?3:6)+(slam>.27?19*(1-clamp((slam-.27)/.49)):0);
   const shakeX=Math.sin(t*109)*impact,shakeY=Math.cos(t*143)*impact;
   c.save();c.setTransform(c.canvas.width/1280,0,0,c.canvas.height/720,0,0);
   c.fillStyle='#050410';c.fillRect(0,0,1280,720);
   c.translate(640+shakeX,360+shakeY);
   const zoom=1.035+.055*(1-ease(t/1.55))+.039*(1-clamp(Math.abs(t-(attacks[end]??11.24))/.6));
   c.scale(zoom,zoom);c.translate(-640,-360);
   if(throne&&t>19.93){
     const z=1+(narrow?.16:.22)*ease((t-19.93)/1.38);
     c.translate(home,429);c.scale(z,z);c.translate(-home,-429);
   }else if(dogs||steam||gambler){
     const pan=ease((t-20.09)/1.13),z=1+(narrow ? .12 : .23)*pan;
     c.translate(home,525);c.scale(z,z);c.translate(-home,-525);
   }else if(duo){
     // During the last second the camera eases toward Kanade's fallen keyboard.
     const pan=ease((t-20.02)/1.36),z=1+(narrow?.12:.195)*pan;
     c.translate(382,526);c.scale(z,z);c.translate(-382,-526);
   }
   c.drawImage(art.sky,0,0,1280,720);
   c.fillStyle='#06051b38';c.fillRect(0,0,1280,720);
   for(let j=0;j<64;j++){
     const x=(j*279.33+t*(4+j%8))%1280,y=610-(j*117.5+t*(8+j%9))%610;
     c.globalAlpha=.26+.26*Math.sin(j+2*t);
     spark(c,x,y,2+j%6,ivory);
   }
   c.globalAlpha=1;
   pressure(c,t,false,home,target);
   // A close-range move paints its field behind Kosuke, then its weapon in front.
   const foreground=melee?.(c,home,target,floor+7);
   const repel=ease((t-17.65)/1.8);
   const rise=repel*(1-clamp(slam/.24)**2);
   const close=['blood','koga','eye','yato','alcor','rime','violette','steam'].includes(key);
   const dash=clamp(1-Math.abs(wind+.012)/.245);
   const x=home+ease(dash)*(close?target-home-218:44)-34*repel;
   let pose=0;
   if(wind>=-.33&&wind<.22){
     pose=wind<-.12?1:wind<.105?2:3;
     if(key==='elias')pose=wind<-.12?0:3;
     if((key==='alcor'||key==='kanade')&&wind<.105)pose=a%2?1:2;
   }
   if(wind>=-.12&&wind<.20){
     if(key==='ice'||key==='eye'||key==='yato'||key==='koga')pose=a%2?3:6;
     if(key==='elias'&&a%2)pose=6;
   }
   if(a===end&&wind>=-.14&&wind<=.24)pose=6;
   if(t>17.7)pose=3;
   if(slam>=.15)pose=4;
   if(slam>=.33)pose=5;
   const heroY=floor+7-94*rise-(close?41:8)*dash;
   if(!foreground&&!duo&&!dogs&&!steam&&!pack)ground(c,x,181-55*rise);
   const h=pose===6?392:pose===5?377:pose>=3?353:337;
   if(throne)queenFX.throne(c,art,home,target,t,attacks,floor);
   else if(key==='queen')c.drawImage(art.hero,home-138,172,276,414);
   else if(key==='rime'){
     if(!foreground)rimeStyle.duel(c,art,x,heroY,t>17.7?slam:null);
   }
   else if(gambler)sumireScenes.landing(c,art,x,heroY,slam);
   else if(steam)fallingSteam(c,art['steam/gravity.webp'],home,t);
   else if(key==='steam'){
     // Follow the seam between the resting coat and the extended piston.
     const punch=(pose===2||pose===3||pose===6)&&t<17.7;
     c.save();c.translate(x,heroY);c.scale(h/1024,h/1024);
     if(slam>.11&&slam<.39)c.rotate(.48);
     c.translate(punch?-1052:-355,-1024);c.beginPath();
     c.moveTo(622,0);c.lineTo(622,471);c.lineTo(553,563);c.lineTo(553,1024);
     c.lineTo(punch?1536:0,1024);c.lineTo(punch?1536:0,0);c.closePath();c.clip();
     c.drawImage(art.hero,0,0,1536,1024);c.restore();
   }
   else if(dogs)fallingPack(c,art['koga/gravity.webp'],home,t);
   else if(pack)packAttack(c,art,home,target,t,attacks);
   else if(duo)fallingPair(c,art['concert/gravity.png'],home,t);
   else if(key==='concert'){
     const height=340,width=art.hero.naturalWidth*height/art.hero.naturalHeight;
     c.drawImage(art.hero,x-width/2,heroY-height,width,height);
   }else sprite(c,art.hero,pose,key==='yato'?x+[96,54,-34,104,30,138,0][pose]:x,heroY,h,slam>.11&&slam<.39 ? .48 : 0,4);
   ground(c,target,175);
   const frame=t<17.77?0:t<18.36?1:t<18.98?2:t<19.55?3:t<20.58?4:t<21.16?5:0;
   sprite(c,art.boss,frame,target,floor+15,370,.55*(1-clamp(age/.14)));
   foreground?.();
   if(throne)queenFX.flourish(c,art,home,target,t,attacks,floor);
   if(key==='sumire'&&!projectile&&end>=0)sevens(c,art,t-attacks[end],home,target);
   for(let i=0;i<attacks.length;i++){
     const dt=t-attacks[i],cy=351+(i%3-1)*42,cx=target+(i%2?-13:0);
     if(pack){packContact(c,i,dt,cx,cy,target,amounts[i],i===end);continue}
     if(!foreground){
       if(typeof projectile==='function')projectile(c,i,dt,cx,cy,home);
       else if(!throne)strike(c,key,i,dt,color,cx,cy,home,target);
       burst(c,cx,cy,dt/.40,color,i===end?1.38:.84);
     }
     hitNumber(c,amounts[i],i,dt,color,target,i===end,foreground?179:215);
   }
   pressure(c,t,true,home,target,duo);
   const dim=1-clamp(t/.8)+clamp((t-21.22)/.58);
   if(dim){c.fillStyle='rgba(3,2,14,'+dim+')';c.fillRect(-75,-75,1450,870)}
   c.restore();
 }
 return {draw,concertFall,kogaFall,koga};
})();
if(typeof module!=='undefined')module.exports=gravityStage;

'use strict';
// One beat per original hit. The second blade crosses the first after a short delay.
const yatoFX=(()=>{
 const clamp=x=>Math.max(0,Math.min(1,x)),tau=2*Math.PI;
 const gold='#ffb240',ice='#67e7ff',rose='#ff4975',white='#fffbe5';
 function create(from,to,kind,info,after){
   const windup=kind==='居合'?255:kind==='刀'?105:80;
   const gap=info.dual?130:0;
   const hit=Math.max(windup,after+115);
   return {...info,kind,from,to,hit,gap,end:hit+gap};
 }
 function stroke(c,color,width){
   c.strokeStyle=color;c.lineWidth=width;c.stroke();
 }
 function ray(c,x,y,len,width,color){
   c.beginPath();c.moveTo(x,y);c.lineTo(x+len*.4,y-width);c.lineTo(x+len,y);
   c.lineTo(x+len*.4,y+width);c.closePath();c.fillStyle=color;c.fill();
 }
 function flash(c,x,y,r,color){
   const g=c.createRadialGradient(x,y,0,x,y,r);
   g.addColorStop(0,white);g.addColorStop(.21,color+'c0');g.addColorStop(1,color+'00');
   c.fillStyle=g;c.fillRect(x-r,y-r,r*2,r*2);
 }
 function sparks(c,t,color,count){
   if(t<0||t>1)return;
   c.save();c.globalAlpha*=1-t;
   for(let i=0;i<count;i++){
     const a=i*2.4,d=(18+125*Math.sqrt(t))*(.5+.52*Math.sin(i*39)**2);
     c.save();c.rotate(a);
     ray(c,d,0,12+26*(1-t),i%3?1.6:3,i%3?color:white);
     c.restore();
   }
   c.restore();
 }
 function crescent(c,ms,color,angle){
   // Sweep the leading edge along a parabola, leaving a tapered afterimage.
   const end=clamp((ms+76)/145),start=clamp((ms-100)/175);
   if(start>=end)return;
   c.save();c.rotate(angle);
   c.globalAlpha*=clamp((275-ms)/177);
   const point=(p,depth)=>[332*p-166,52*(2*p-1)**2+Math.sin(Math.PI*p)*depth-4];
   c.shadowColor=color;c.shadowBlur=13;
   for(const [offset,width,fill] of [[-4,35,color+'5c'],[-3,15,color],[-5,6,white],[22,2,color],[34,1,white]]){
     c.beginPath();
     for(let j=0;j<=30;j++){
       const p=start+(end-start)*j/30;
       c.lineTo(...point(p,offset+width*Math.sin(Math.PI*j/30)));
     }
     for(let j=30;j>=0;j--)c.lineTo(...point(start+(end-start)*j/30,offset));
     c.fillStyle=fill;c.fill();
   }
   c.shadowBlur=0;
   const [x,y]=point(end,0);
   flash(c,x,y,33*(1-end)+8,color);
   c.restore();
 }
 function blow(c,ms,index){
   const t=clamp(ms/260);
   c.save();c.rotate([-.21,.27,-.56,.48][index%4]);
   c.globalAlpha*=1-t;
   if(ms<60){
     const lead=clamp((ms+78)/78);
     c.save();c.translate((lead-1)*165,0);
     for(let i=-3;i<=3;i++)ray(c,-165+Math.abs(i)*22,i*9,148,3,i%2?rose:white);
     c.restore();
   }
   if(ms>=0){
     const r=22+90*Math.sqrt(t);
     c.shadowColor=rose;c.shadowBlur=8;
     for(let i=0;i<3;i++){
       c.beginPath();c.ellipse(i*23-12,0,r*(.42+i*.08),r,0,0,tau);
       stroke(c,i===1?white:rose,(i===1?5:9)*(1-t));
     }
     c.shadowBlur=0;
     c.beginPath();
     for(let i=0;i<32;i++){
       const a=i*tau/32,d=i%2?16:45+32*Math.sin(11*i)**2;
       c.lineTo(Math.cos(a)*d,Math.sin(a)*d);
     }
     c.closePath();c.fillStyle='#ff983c';c.fill();stroke(c,white,2);
     flash(c,0,0,51,rose);
   }
   c.restore();
 }
 function drawEye(c,from,ms){
   if(ms< -255||ms>70)return;
   const opening=Math.sin(Math.PI*clamp((ms+255)/325));
   c.save();c.translate(from.x-48,from.y-72);c.scale(1,opening);
   c.globalAlpha*=opening;
   c.shadowColor=gold;c.shadowBlur=14;
   c.beginPath();c.moveTo(-65,0);c.quadraticCurveTo(0,-52,65,0);c.quadraticCurveTo(0,52,-65,0);
   c.fillStyle='#280923';c.fill();stroke(c,gold,3);
   c.beginPath();c.arc(0,0,19,0,tau);stroke(c,white,2);
   ray(c,-128,0,256,1.5,gold);
   c.rotate(Math.PI/2);ray(c,-20,0,43,7,white);
   c.restore();
 }
 function iai(c,ms,color,angle,stance){
   if(ms< -78||ms>255)return;
   const reach=clamp((ms+78)/115),fade=clamp((255-ms)/225);
   c.save();c.rotate(angle);c.globalAlpha*=fade;
   const length=660*reach;
   c.shadowColor=color;c.shadowBlur=16;
   ray(c,-378,0,length,14+stance*2,color);
   ray(c,-378,0,length,5+stance,white);
   c.shadowBlur=0;
   for(let i=1;i<=6;i++){
     const y=(i%2?1:-1)*(11+5*i);
     ray(c,-338+i*24,y,length*.76,1.6,i%3?color:white);
   }
   if(ms>0){
     c.rotate(Math.PI/2);ray(c,-95,0,190,4,white);
     flash(c,0,0,56+8*stance,color);
   }
   c.restore();
 }
 function draw(c,job,elapsed){
   const {kind,from,to,hit,gap,crit,index,stance}=job;
   const age=elapsed-hit;
   if(age< -255||age>gap+300)return;
   if(kind==='居合')drawEye(c,from,age);
   for(let blade=0;blade<=(gap?1:0);blade++){
     const ms=age-blade*gap;
     if(ms< -80||ms>300)continue;
     const sign=blade?-1:1,color=kind==='体術'?rose:blade?ice:gold;
     c.save();c.translate(to.x,to.y+(index%3-1)*7);
     if(crit)c.scale(1.1,1.1);
     if(kind==='刀')crescent(c,ms,color,(index%2?-1:1)*sign*.72);
     else if(kind==='体術')blow(c,ms,index);
     else iai(c,ms,color,-sign*.17,stance);
     sparks(c,ms/295,color,crit?23:13);
     c.restore();
   }
 }
 return {create,draw};
})();

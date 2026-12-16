'use strict';
// Draw in the battle canvas so contact marks share the projectile's clock.
const hitFX=(()=>{
 const accents={chain:'#c0a0fc',blood:'#d58b93',ice:'#72e1fc',eye:'#ffce75'};
 const tau=Math.PI*2;
 function add(unit,hero,amount,delay,index,flight){
   const sprite=unit.querySelector('.sprite'),r=sprite.getBoundingClientRect();
   const cut=hero==='eye',sign=index%2?-1:1;
   const power=Math.min(1,amount/24);
   // Recoil only the illustration. Nameplate, intent and targeting stay fixed.
   const d=r.width*(.045+.064*power);
   const rest='translate(0,0) rotate(0deg) skewX(0deg)';
   const recoil=cut?
     'translate('+d*.6+'px,'+sign*d*.42+'px) rotate('+sign*3+'deg) skewX('+sign*6+'deg)':
     'translate('+d+'px,'+(-d*.35)+'px) rotate(4deg) skewX(-3deg)';
   sprite.animate([
     {transform:rest,offset:0},
     {transform:recoil,offset:.2,filter:'brightness(1.35) drop-shadow(0 0 5px '+accents[hero]+')'},
     {transform:'translate('+(-d*.18)+'px,0) rotate(-1deg) skewX(0deg)',offset:.62},
     {transform:rest}
   ],{duration:240,delay,easing:'ease-out'});
   flight.hits.push({i:Number(unit.id.slice(4)),delay,cut,sign,power,color:accents[hero]});
   flight.impact=Math.max(flight.impact,delay);
 }
 function point(c,x,y,w,h,color){
   c.fillStyle=color;c.beginPath();
   c.moveTo(x,y);c.lineTo(x+w*.36,y-h);c.lineTo(x+w,y);c.lineTo(x+w*.36,y+h);
   c.fill();
 }
 function slash(c,t,sign,color){
   c.rotate(.72*sign);
   c.shadowBlur=8;c.shadowColor=color;
   const length=345*Math.min(1,.35+t*4);
   const left=-length*.5+50*t;
   point(c,left,0,length,6*(1-t),color);
   point(c,left,-1,length,2.7,'#fff9e7');
   c.shadowBlur=0;
   for(const s of [-1,1]){
     point(c,-135+s*12,s*(6+t*30),186,1.2,color);
     for(let i=0;i<7;i++){
       const x=(i-3)*31+38*t;
       const y=s*(7+(28+44*Math.sin(i*4)**2)*Math.sqrt(t));
       point(c,x,y,6+i*2,1.7,i%2?color:'#fff4d3');
     }
   }
 }
 function punch(c,t,sign,color){
   const swell=Math.sqrt(t);
   c.rotate(.16*sign);
   // A short compression ring, then fragments accelerating away from the contact.
   c.beginPath();c.ellipse(8*swell,0,15+44*swell,20+83*swell,0,0,tau);
   c.lineWidth=(1-t)*4;c.strokeStyle=color;c.stroke();
   for(let k=0;k<11;k++){
     c.save();c.rotate(k*tau/11+.17);
     const radius=25+65*swell+Math.cos(k*7)*15;
     point(c,radius*.65,0,18+k%4*9,2+k%3,k%2?color:'#fff2d2');
     c.restore();
   }
   c.save();c.translate(-12,0);
   for(const side of [-1,1])point(c,-124,side*12,110,2.2,color);
   c.shadowBlur=6;c.shadowColor=color;
   for(const [scale,fill] of [[1,color],[.66,'#fff3d9']]){
     c.fillStyle=fill;c.beginPath();
     for(let i=0;i<20;i++){
       const a=i*tau/20;
       const r=(i%2?16:54+15*Math.sin(i*4))*scale*(1-t*.7);
       c.lineTo(Math.cos(a)*r,Math.sin(a)*r);
     }
     c.fill();
   }
   c.restore();
 }
 function draw(c,job,units,elapsed){
   const t=(elapsed-job.delay)/265;
   if(t<0||t>=1)return;
   const target=units.find(u=>u.i===job.i);
   if(!target)return;
   c.save();c.translate(target.x,target.y);
   const size=.76+job.power*.34;
   c.scale(size,size);c.globalAlpha=(1-t)**1.35;
   if(job.cut)slash(c,t,job.sign,job.color);
   else punch(c,t,job.sign,job.color);
   c.restore();
 }
 return {add,draw};
})();

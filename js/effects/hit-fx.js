'use strict';
// Draw in the battle canvas so contact marks share the projectile's clock.
const hitFX=(()=>{
 const accents={alcor:'#ff932e',chain:'#c0a0fc',blood:'#d58b93',ice:'#72e1fc',eye:'#ffce75'};
 const tau=Math.PI*2;
 function add(unit,hero,amount,delay,index,flight){
   const sprite=unit.querySelector('.sprite'),r=sprite.getBoundingClientRect();
   const cut=hero==='eye',sign=index%2?-1:1;
   const power=Math.min(1,amount/24);
   // Recoil only the illustration. Nameplate, intent and targeting stay fixed.
   const d=r.width*(.045+.064*power);
   const rest='translate(0,0) rotate(0deg) skewX(0deg)';
   const recoil=flight.piercing?'translateX('+d+'px)':cut?
     'translate('+d*.6+'px,'+sign*d*.42+'px) rotate('+sign*3+'deg) skewX('+sign*6+'deg)':
     'translate('+d+'px,'+(-d*.35)+'px) rotate(4deg) skewX(-3deg)';
   sprite.animate([
     {transform:rest,offset:0},
     {transform:recoil,offset:.2,filter:'brightness(1.35) drop-shadow(0 0 5px '+(flight.piercing?'#ff174b':accents[hero])+')'},
     {transform:'translate('+(-d*.18)+'px,0) rotate(-1deg) skewX(0deg)',offset:.62},
     {transform:rest}
   ],{duration:240,delay,easing:'ease-out'});
   flight.hits.push({i:Number(unit.id.slice(4)),delay,cut,sign,power,piercing:flight.piercing,color:flight.piercing?'#ff1343':accents[hero]});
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
   if(job.piercing){
     c.strokeStyle=job.color;c.lineWidth=3*(1-t);c.shadowColor=job.color;c.shadowBlur=10;
     c.beginPath();c.ellipse(18*t,0,8+22*t,12+62*Math.sqrt(t),0,0,tau);c.stroke();
     point(c,-150,0,155+85*t,4,job.color);
     point(c,-90,0,92+55*t,2,'#fff7ee');
     for(let k=-4;k<=4;k++)point(c,12+65*t,k*(3+17*t),24+17*Math.cos(k*7),1.7,k%2?job.color:'#ffdddd');
   }else if(job.cut)slash(c,t,job.sign,job.color);
   else punch(c,t,job.sign,job.color);
   c.restore();
 }
 return {add,draw};
})();

// Coordinates come from the current viewport so co-op seats can be reordered locally.
function fractureFX(unit){
 if(!unit)return;
 const r=unit.querySelector('.sprite').getBoundingClientRect();
 for(let j=0;j<6;j++){
   const shard=document.createElement('div');
   shard.innerHTML=icon('shield');
   const a=j*Math.PI/3;
   const point=t=>(50+80*Math.cos(t))+'% '+(50+80*Math.sin(t))+'%';
   shard.style.cssText='position:fixed;z-index:12;pointer-events:none;left:'+(r.left+r.width*.5-24)+'px;top:'+(r.top+r.height*.46-24)+'px;color:#ffe6bf;font-size:38px;clip-path:polygon(50% 50%,'+point(a)+','+point(a+Math.PI/3)+');width:50px;height:50px';
   document.querySelector('#effects').append(shard);
   shard.animate([{opacity:1,transform:'none'},{offset:.25,opacity:1,transform:'scale(1.12)'},{opacity:0,transform:'translate('+Math.cos(a+.52)*60+'px,'+(40+60*Math.sin(a+.52))+'px) rotate(60deg)'}],{delay:190,duration:460,fill:'both'}).onfinish=()=>shard.remove();
 }
}
function gaiusFX(step,str){
 const boss=main.querySelector('.gaius .sprite');
 if(!boss||!motion)return;
 const rect=main.getBoundingClientRect(),scale=1280/rect.width;
 const center=node=>{
   const b=node.getBoundingClientRect();
   return [(b.left+b.width/2-rect.left)*scale,(b.top+b.height*.53-rect.top)*scale];
 };
 const [x,y]=center(boss);
 const targets=[...main.querySelectorAll('.hero .sprite')].map(center);
 const canvas=document.createElement('canvas');
 canvas.width=1280;canvas.height=720;canvas.className='gaiusCanvas';
 Object.assign(canvas.style,{left:rect.left+'px',top:rect.top+'px',width:rect.width+'px',height:rect.height+'px'});
 document.querySelector('#effects').append(canvas);
 const c=canvas.getContext('2d'),start=performance.now(),speed=effectSpeed();
 const poses=['translateX(-22%) scale(1.08)','translateX(-12%) rotate(-9deg)','rotate(24deg) translateY(-6%)','scale(1.12)'];
 boss.animate([{transform:'none'},{offset:.35,transform:poses[step],filter:'brightness(1.55)'},{offset:.58,transform:step===2?'translateX(-15%) rotate(-19deg)':poses[step]},{transform:'none'}],{duration:560/speed});
 if(step===2)main.animate([{translate:'0 0'},{translate:'-5px 7px'},{translate:'4px -5px'},{translate:'0 3px'},{translate:'0 0'}],{delay:245/speed,duration:230/speed});
 const tint=['#55ccff','#ffb87c','#ff5020','#ff233b'][step];
 const line=(width,color,draw)=>{
   c.beginPath();draw();c.lineWidth=width;c.strokeStyle=color;c.stroke();
 };
 function frame(now){
   const t=(now-start)*speed;
   if(t>820||!motion||!main.querySelector('.gaius')){canvas.remove();return}
   c.clearRect(0,0,1280,720);
   c.shadowColor=tint;c.shadowBlur=14;c.lineCap='round';
   const p=Math.min(1,t/310),u=Math.max(0,(t-210)/610);
   c.globalAlpha=1-u;
   if(step===0||step===3){
     for(let i=0;i<3;i++){
       const q=(t-i*85)/640;
       if(q<0||q>1)continue;
       c.globalAlpha=1-q;
       const r=20+q*(step===0?300:245);
       line(6-i*1.6,i===1?'white':tint,()=>c.ellipse(x-(step===0?q*560:0),y,step===0?r*.3:r,r,0,0,Math.PI*2));
     }
     if(step===3)for(let j=0;j<30+Math.min(str,15);j++){
       const a=j*2.4,d=30+(j%7+2)*t*.037;
       line(2,tint,()=>{c.moveTo(x+d*Math.cos(a),y+d*Math.sin(a));c.lineTo(x+(d+18)*Math.cos(a),y+(d+18)*Math.sin(a))});
     }
   }
   for(const [a,b] of targets){
     if(step===3)continue;
     c.globalAlpha=1-u;
     if(step===0){
       if(t<190)continue;
       line(5,'#c6faff',()=>c.arc(a,b,10+78*u,0,Math.PI*2));
     }else{
       const sweep=step===1;
       const cut=()=>{
         if(sweep){c.moveTo(x-45,y+30);c.quadraticCurveTo((x+a)/2,b-80,x+(a-125-x)*p,b+20)}
         else{c.moveTo(a+54,b-156);c.quadraticCurveTo(a-36,b-48,a-12,b-156+265*Math.pow(p,3))}
       };
       line(sweep?9:22,tint,cut);line(sweep?2:5,'#fff6ce',cut);
       if(!sweep&&p===1)for(const d of [-1,1]){
         line(3,tint,()=>{c.moveTo(a-12,b+109);for(let k=1;k<9;k++)c.lineTo(a-12+d*k*18,b+108+Math.sin(k*4)*8-k*2)});
       }
     }
   }
   requestAnimationFrame(frame);
 }
 requestAnimationFrame(frame);
}

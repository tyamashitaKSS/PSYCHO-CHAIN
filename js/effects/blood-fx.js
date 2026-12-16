'use strict';
// Each job belongs to a resolved hit. The palette matches Koga's muted card art.
const bloodFX=(()=>{
 const ink='#23162f',ruby='#86304e',wine='#51203e',pink='#d77a92',silver='#f6ddce';
 const tau=Math.PI*2,clamp=t=>Math.min(1,Math.max(0,t));
 function path(c,points,fill,stroke,width=1){
   c.beginPath();
   for(const [x,y] of points)c.lineTo(x,y);
   if(fill){c.closePath();c.fillStyle=fill;c.fill()}
   if(stroke){c.lineWidth=width;c.strokeStyle=stroke;c.stroke()}
 }
 function gem(c,x,y,a,w,h){
   c.save();c.translate(x,y);c.rotate(a);c.scale(w,h);
   path(c,[[-1,0],[-.35,-1],[1,0],[-.35,1]],wine);
   path(c,[[-1,0],[-.35,-1],[.92,0]],pink);
   path(c,[[-.35,-.86],[1,0],[-.3,.18]],silver);
   path(c,[[-.3,.18],[1,0],[-.35,.88]],ruby);
   c.restore();
 }
 function fragments(c,t,n){
   if(t<0||t>=1)return;
   c.save();c.globalAlpha*=1-t;
   for(let i=0;i<n;i++){
     const a=i*2.4,r=16+Math.sqrt(t)*(65+8*(i%8));
     gem(c,Math.cos(a)*r,Math.sin(a)*r*.73+25*t*t,a+t*2,6+i%9,2+i%4);
   }
   c.restore();
 }
 function pulse(c,t,amount){
   const p=clamp((t+135)/360),r=30+54*Math.sin(p*Math.PI);
   c.save();c.globalAlpha*=Math.sin(p*Math.PI);
   c.rotate(p*1.8);
   for(const scale of [1,.8]){
     c.beginPath();c.arc(0,0,r*scale,0,tau);c.lineWidth=scale===1?3:1;
     c.strokeStyle=scale===1?pink:silver;c.stroke();
   }
   for(let i=0;i<8;i++){
     c.rotate(tau/8);
     gem(c,r,0,0,10+amount,5);
   }
   c.restore();
   for(let i=0;i<12;i++){
     const a=i*2.4+p*1.7,d=115*(1-p)**1.4;
     c.save();c.globalAlpha*=Math.sin(p*Math.PI);
     gem(c,d*Math.cos(a),d*Math.sin(a),a,10+amount,5);c.restore();
   }
   c.save();c.globalAlpha*=Math.sin(p*Math.PI);
   const core=20+14*Math.sin(p*Math.PI);
   gem(c,0,0,-Math.PI/2,core,core*.53);c.restore();
 }
 function rake(c,t,index){
   c.save();c.rotate(index%2?-0.87:0.87);
   for(let i=-1;i<=1;i++){
     const age=t-i*14;
     const head=clamp((age+90)/155),tail=clamp((age-36)/210);
     if(head<=tail)continue;
     c.save();c.translate(0,i*27);c.rotate(i*.07);
     c.globalAlpha*=clamp((255-age)/160);
     const curve=(u,offset)=>[(u-.5)*(304-22*Math.abs(i)),44*(u-.49)**2+offset*Math.sin(Math.PI*u)];
     for(const [width,offset,color] of [[17,3,ink],[12,2,ruby],[5,-4,pink],[2,-7,silver]]){
       const outline=[];
       for(let j=0;j<=20;j++){
         const u=tail+(head-tail)*j/20;
         const edge=width*Math.sin(j*Math.PI/20)**.65;
         outline.push(curve(u,offset-edge));
         outline.unshift(curve(u,offset+edge*(1+.2*Math.sin(j*4))));
       }
       path(c,outline,color);
     }
     const tip=curve(head,0);
     gem(c,...tip,0,18,4);
     c.restore();
   }
   c.restore();
   fragments(c,t/260,12);
 }
 function thorns(c,t,index){
   const grow=clamp((t+190)/235),fade=clamp(1-(t-55)/225);
   c.save();c.globalAlpha*=fade;
   if(index%2)c.scale(-1,1);
   for(const side of [-1,1]){
     const vine=p=>[side*(110-166*p+25*Math.sin(p*8)),112-210*p+18*Math.sin(p*5)];
     const points=Array.from({length:38},(_,j)=>vine(grow*j/37));
     for(const [color,w] of [[ink,14],[ruby,9],[pink,2]])path(c,points,null,color,w);
     for(let j=1;j<10;j++){
       const p=j/10;
       if(p>=grow)continue;
       const [x,y]=vine(p),[u,v]=vine(p+.025);
       c.save();c.translate(x,y);c.rotate(Math.atan2(v-y,u-x));c.scale(1,j%2?1:-1);
       const h=(23+j%3*6)*clamp((grow-p)*12);
       path(c,[[-10,0],[0,-h*.4],[17,-h],[10,0]],wine,ink,2);
       path(c,[[-7,0],[17,-h],[3,-h*.36]],pink);
       path(c,[[4,-h*.42],[17,-h]],null,silver,2);
       c.restore();
     }
     const [x,y]=vine(grow),[u,v]=vine(grow+.01);
     gem(c,x,y,Math.atan2(v-y,u-x),26,9);
   }
   fragments(c,t/270,9);
   c.restore();
 }
 function arm(c,t,job){
   const {index,amount,from,to}=job;
   const lane=[0,-1,1,-2,2][index];
   const form=clamp((t+460)/175),flight=clamp((t+275)/275)**1.7;
   const startX=from.x-to.x+75,startY=from.y-to.y+lane*32;
   const x=startX*(1-flight),y=startY*(1-flight)+Math.sin(flight*Math.PI)*18;
   const angle=Math.atan2(-startY,-startX);
   if(t<100){
     c.save();c.translate(x,y);c.rotate(angle);
     c.globalAlpha*=clamp(1-t/100);
     for(let k=0;k<6;k++){
       const a=k*tau/6+form,d=68*(1-form);
       gem(c,d*Math.cos(a),d*Math.sin(a),a,18*(1-form),6*(1-form));
     }
     if(flight>0){
       for(const side of [-1,1])path(c,[[-200*flight,side*9],[-12,side*15],[22,0]],side===1?'#df889957':'#e7b3bf85');
     }
     c.scale(form*.94,form*.84);
     const length=82+amount*1.45;
     path(c,[[-length*.85,0],[-32,-23],[length,0],[-32,23]],ink,pink,1.5);
     gem(c,0,0,0,length,20);
     for(const side of [-1,1]){
       gem(c,-54,side*18,-side*.36,56,9);
       path(c,[[-29,side*12],[32,0],[-56,0]],null,silver,1.2);
     }
     gem(c,-32,0,0,21,11);c.restore();
   }
   fragments(c,t/295,20);
 }
 function create(jobs,hero,target,kind,amount){
   const index=jobs.filter(j=>j.kind===kind).length;
   const from={x:hero.x-60,y:hero.y};
   const to=kind==='pulse'?from:target;
   const first={pulse:135,rake:96,thorns:190,arm:460}[kind];
   const gap=kind==='arm'?142:125;
   const hit=Math.max(first,(jobs.at(-1)?.hit??-gap)+gap);
   return {from,to,kind,index,amount,hit};
 }
 function draw(c,job,elapsed){
   const t=elapsed-job.hit;
   if(t< -460||t>300)return;
   c.save();c.translate(job.to.x,job.to.y);c.lineJoin='round';c.lineCap='round';
   switch(job.kind){
     case 'pulse':pulse(c,t,job.amount);break;
     case 'rake':if(t>=-110)rake(c,t,job.index);break;
     case 'thorns':if(t>=-190)thorns(c,t,job.index);break;
     case 'arm':arm(c,t,job);break;
   }
   c.restore();
 }
 return {create,draw};
})();

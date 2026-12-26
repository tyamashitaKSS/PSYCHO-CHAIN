'use strict';
// The royal court is a second stage for the same verdict. Every pose, seal and
// fragment can be sampled from a single time, including during a backwards seek.
const queenCourt=(()=>{
 const tau=2*Math.PI,clamp=x=>Math.min(1,Math.max(0,x));
 const ramp=(t,a,b)=>{const u=clamp((t-a)/(b-a));return u*u*(3-2*u)};
 const ease=u=>1-(1-clamp(u))**3;
 const format=n=>n<1e7?n.toLocaleString('ja-JP'):n.toExponential(2);
 const halls=new Map();
 let parchment;
 function prepare(tall){
   if(typeof battleArt!=='undefined'&&battleArt.texture){
     parchment=battleArt.texture('queen/pardon.webp');
     return battleArt.texture('queen/court'+(tall?'-tall':'')+'.webp');
   }
   if(!parchment){parchment=new Image();parchment.src='assets/images/queen/pardon.webp'}
   if(!halls.has(tall)){
     const img=new Image();
     img.decoding='async';
     img.src='assets/images/queen/court'+(tall?'-tall':'')+'.webp';
     halls.set(tall,img);
   }
   return halls.get(tall);
 }
 // Only the sprite's painted cell comes into the hall. A status plate, target
 // button or duplicate id must never be copied into the cinematic.
 function witness(el){
   const unit=el.closest('.foe'),id=Number(unit.id.slice(4));
   for(const layer of [el,...el.children]){
     for(const pseudo of [null,'::before','::after']){
       const css=getComputedStyle(layer,pseudo),url=css.backgroundImage.match(/url\("([^"]+)"\)/)?.[1];
       if(!url)continue;
       const box=layer.getBoundingClientRect(),ratio=box.width/box.height||1;
       const img=typeof battleArt!=='undefined'&&battleArt.snapshot?battleArt.snapshot(url):new Image();
       if(!img.src)img.src=url;
       const size=css.backgroundSize,px=parseFloat(css.backgroundPositionX)*.01||0,py=parseFloat(css.backgroundPositionY)*.01||0;
       const flip=css.scale.startsWith('-');
       return {id,ratio,paint(c,d){
         if(!img.naturalWidth)return false;
         const w=ratio*d,ar=img.naturalWidth/img.naturalHeight;
         let [sx,sy]=size.split(' '),dw=parseFloat(sx)*w/100,dh=parseFloat(sy)*d/100;
         if(size==='contain'||size==='cover'){
           dw=(size==='contain'?Math.min:Math.max)(w,d*ar);dh=dw/ar;
         }else if(!dh)dh=(dw||w)/ar;
         if(!dw)dw=dh*ar;
         c.save();if(flip)c.scale(-1,1);
         c.translate(-w*.5,-d*.5);c.beginPath();c.rect(0,0,w,d);c.clip();
         c.drawImage(img,(w-dw)*px,(d-dh)*py,dw,dh);c.restore();
         return true;
       }};
     }
   }
   return {id,ratio:1};
 }
 // The last three individual grants are preserved. Earlier grants may already
 // be a compact sum in the run, so never expand a doubled archive here.
 function register(node,ledger,n){
   const book=ledger||{count:n?1:0,recent:n?[n]:[],total:n,multiplier:1,older:0};
   const items=book.recent.map(value=>({value}));
   const rest=book.count-items.length;
   if(rest>0)items.unshift({value:book.older,rest});
   const row=document.createElement('div');
   row.className='rqArchive';
   const desc=book.count?'恩赦 '+format(book.count)+'件':'恩赦の記録なし';
   const factor=book.multiplier>1?' × '+format(book.multiplier):'';
   row.innerHTML='<div class="rqWaxes">'+items.map(({value,rest})=>
     '<span><i></i><b>'+(rest?format(rest)+'件分　':'')+format(value)+'</b></span>').join('')+'</div>'+
     '<div class="rqSum"><span>'+desc+'</span><strong>'+format(book.total)+factor+'</strong><b>全体　'+format(n)+'</b></div>';
   node.append(row);
   const coins=Array.from(row.querySelectorAll('.rqWaxes i'));
   return function(at,hit){
     const t=clamp((at-610)/(hit-610));
     row.style.opacity=ramp(at,545,740)*(1-ramp(at-hit,255,439));
     row.style.transform='translate(-50%,'+(1-ramp(at,535,796))*35+'%)';
     coins.forEach((coin,i)=>{
       const v=ramp(t,.13+.09*i,.48+.09*i);
       coin.style.transform='perspective(220px) rotateY('+(v*180)+'deg)';
     });
     row.classList.toggle('rqSealed',t>=.72);
     row.classList.toggle('rqSigned',at>=hit);
   };
 }
 // Four sections meet at the actual intersection of the two blade tips.
 // Their edges and the luminous cuts share angles, even on a portrait stage.
 function fissure(c,x,y,angle,r,dt,color){
   const draw=ease((dt+8)/84),fade=1-ramp(dt,145,433);
   if(!draw||!fade)return;
   c.save();c.translate(x,y);c.rotate(angle);
   c.globalCompositeOperation='lighter';
   for(const [width,ink,alpha] of [[.072,color,.11],[.029,color,.37],[.011,color,.93],[.004,'#fff9e4',1]]){
     c.fillStyle=ink;c.globalAlpha=alpha*fade;
     const d=width*r*(.56+.44*fade);
     c.beginPath();c.moveTo(-r*draw,0);c.lineTo(-r*.09*draw,-d*.84);
     c.lineTo(r*draw,0);c.lineTo(r*.16*draw,d);c.closePath();c.fill();
   }
   c.lineWidth=Math.max(.8,.0014*r);c.strokeStyle='#ffe4b6';c.globalAlpha=fade;
   for(let i=0;i<28;i++){
     const f=(i%2?-1:1)*r*(.025+(i*37%93)/133),s=i%3?1:-1;
     if(Math.abs(f)>draw*r)continue;
     const l=r*.012*(1+(i*71%7))*(.15+.85*ramp(dt,14,210));
     c.beginPath();c.moveTo(f,0);c.lineTo(f+l*.36,-l*s*.37);c.lineTo(f+l*.32,-l*s*.51);
     c.lineTo(f+l*.79,-s*l);c.stroke();
   }
   c.restore();
 }
 function split(c,w,h,x,y,dt,paint){
   if(dt<0){paint();return}
   const a=[-.69,.72,Math.PI-.69,Math.PI+.72,2*Math.PI-.69];
   const distance=Math.hypot(w,h)*2.1;
   const travel=ramp(dt,6,464)*Math.min(w,h)*.116;
   c.fillStyle='#18061d';c.fillRect(0,0,w,h);
   for(let j=0;j<4;j++){
     const u=a[j],v=a[j+1],m=(u+v)/2;
     c.save();
     c.translate(x+Math.cos(m)*travel,y+Math.sin(m)*travel);
     c.rotate((j%2?-1:1)*travel/distance*.71);c.translate(-x,-y);
     c.beginPath();c.moveTo(x,y);c.lineTo(x+Math.cos(u)*distance,y+Math.sin(u)*distance);
     c.lineTo(x+Math.cos(v)*distance,y+Math.sin(v)*distance);c.closePath();c.clip();
     paint();c.restore();
   }
 }
 // Royal writs tumble around the throne. The ruby wax faces the viewer only
 // on the reverse. The near and far halves pass either side of the actors.
 function writs(c,w,h,t,dt,front,stamp){
   const n=w<600?10:16,s=Math.min(w,h),cx=w*.5,cy=h*.49;
   const part=ramp(t,475,990),rush=ramp(dt,-300,-28),shatter=ease(dt/450);
   c.save();
   for(let i=0;i<n;i++){
     const a=t*.00116+i*tau/n,depth=Math.sin(a);
     if((depth>0)!==front)continue;
     const v=(i*23%29)/29,side=i%2?-1:1;
     const swing=.096+depth*.061+v*.052;
     const u=Math.cos(a)*(.56-.088*part+.10*rush+.29*shatter);
     const x=cx+u*w,y=cy+(.247*depth+.14*(v-.5)+.098*Math.sin(2*a)+side*shatter*.27)*h;
     if(x<-.18*w||x>w*1.18)continue;
     const l=s*swing*(.7+.26*part)*(1+.26*shatter);
     const turn=Math.cos(1.62*a+t*.0027+i);
     c.save();c.translate(x,y);c.rotate(.51*Math.cos(a)+i*1.33+side*(t*.00135+shatter*2.4));
     c.scale(l*(.10+Math.abs(turn)*.9),l);
     c.globalAlpha=part*(front?.9:.57)*(1-.72*rush)*(1-shatter);
     if(parchment.naturalWidth){
       c.drawImage(parchment,-.34,-.5,.68,1);
       c.restore();continue;
     }
     c.fillStyle=turn>0?'#fae4bf':'#a54a62';c.strokeStyle='#e7a674';c.lineWidth=.014;
     c.beginPath();c.moveTo(-.33,-.48);c.quadraticCurveTo(0,-.58,.34,-.49);
     c.lineTo(.3,.51);c.quadraticCurveTo(-.15,.38,-.35,.49);c.closePath();c.fill();c.stroke();
     c.fillStyle='#622237';for(let j=0;j<6;j++)c.fillRect(-.225,-.34+j*.066,.39-.13*(j%3===2),.014);
     if(stamp.naturalWidth)c.drawImage(stamp,132,132,132,132,-.18,.06,.36,.36);
     c.restore();
   }
   c.restore();
 }
 function glass(c,w,h,x,y,dt){
   if(dt<0||dt>461)return;
   const k=Math.min(w,h),u=clamp(dt/444);
   c.save();c.translate(x,y);
   for(let i=0;i<68;i++){
     const a=2.39996*i,v=.13+(i*71%79)*.0091,r=k*v*(1-Math.exp(-4.35*u));
     const z=(1+(i%7)*.53)*k*.0037;
     c.save();c.translate(r*Math.cos(a),r*Math.sin(a)+k*u*u*.21);c.rotate(a+u*(i%2?4:-5));
     c.scale(z*(.5+.5*Math.cos(i+u*8)),z);c.globalAlpha=(1-u)*.92;
     c.fillStyle=['#dc1454','#fff4ce','#9c77d7','#5d112d','#f49293'][i%5];
     c.strokeStyle='#fff0d2';c.lineWidth=.09;
     c.beginPath();c.moveTo(-2.4,-.42);c.lineTo(.5,-.95);c.lineTo(2,.3);c.lineTo(-.15,.53);c.closePath();c.fill();c.stroke();
     c.restore();
   }
   c.restore();
 }
 function scene({host,node,c,w,h,plan,n,ledger,flight,hero,stamp,commandPose,circle,glint,flash}){
   const tall=w<h,s=Math.min(w,h),long=Math.hypot(w,h),art=prepare(tall);
   const {hit}=plan,registerAt=register(node,ledger,n);
   const people=Array.from(host.querySelectorAll('.foe .sprite'),witness);
   const count=people.length||1,one=count===1,rows=tall?Math.ceil(count/2):Math.ceil(count/4);
   const cols=Math.ceil(count/rows),spacing=Math.min(tall?.219:.136,(tall?.43:.493)/cols);
   const focus=Math.floor((count-1)/2);
   const targets=Array.from({length:count},(_,i)=>{
     const row=Math.floor(i/cols),len=Math.min(count-row*cols,cols);
     return [w*((tall?.715:.694)+(i%cols-(len-1)*.5)*spacing),
       h*((tall?.496:.521)+(row-(rows-1)*.5)*(tall?.14:.18))];
   });
   const box=node.getBoundingClientRect();
   if(flight){
     const anchors=new Map(people.map(({id},i)=>[id,{x:box.left+targets[i][0]*box.width/w,y:box.top+targets[i][1]*box.height/h}]));
     flight.royalPosition=i=>anchors.get(i);
   }
   const [x,y]=targets[focus],qx=w*(tall?.231:.201),floor=h*(tall?.661:.757);
   const size=Math.min(h*.634,w*(tall?.651:.427));
   const edge=c.createLinearGradient(0,0,0,h);
   for(const [t,color] of [[0,'#0e071d85'],[.24,'#13081c12'],[.59,'#0d051c52'],[.74,'#1d05152e'],[1,'#090416ed']])edge.addColorStop(t,color);
   // Keep the eclipse at the top of frame, including landscape phones.
   function background(at,dt){
     const scale=1.055-.05*ramp(at,520,hit-118)+.023*ramp(dt,-135,20);
     const ratio=art.naturalWidth/art.naturalHeight;
     const dw=Math.max(w,h*ratio)*scale,dh=dw/ratio;
     const top=(h-dh)*(tall?.23:.21);
     if(art.naturalWidth)c.drawImage(art,(w-dw)/2,top,dw,dh);
     else {c.fillStyle='#220d28';c.fillRect(0,0,w,h)}
     c.fillStyle=edge;c.fillRect(0,0,w,h);
   }
   function eclipse(at,dt){
     const eclipsed=ramp(dt,-160,-38)*(1-ramp(dt,-3,82));
     const pulse=.4+.12*Math.cos(at*.009);
     const vy=h*(tall?.193:.218),r=s*(tall?.245:.189);
     c.save();
     c.translate(w*.5,vy);
     c.globalCompositeOperation='lighter';c.fillStyle='#ffdf9d';
     for(let i=0;i<14;i++){
       c.rotate(tau/14);
       c.globalAlpha=(.033+.055*Math.sin(i*5+at*.002)**2)*(1-eclipsed);
       c.beginPath();c.moveTo(0,0);c.lineTo(-.04*r,r*3);c.lineTo(.13*r,r*3);c.fill();
     }
     c.restore();
     circle(c,w*.5,vy,r*(1+.13*eclipsed),at*.00029,'#ffd194',pulse);
     if(eclipsed){
       c.save();c.fillStyle='#0c0319';c.globalAlpha=.49*eclipsed;c.fillRect(0,0,w,h);c.restore();
     }
     const crown=r*(.52+.52*eclipsed+.24*ramp(dt,0,130));
     if(stamp.naturalWidth){
       c.save();c.translate(w*.5,vy);c.shadowColor='#ff2855';c.shadowBlur=crown*.35;
       c.drawImage(stamp,0,132,132,132,-crown*.5,-crown*.5,crown,crown);c.restore();
     }
   }
   function preside(at,dt){
     const r=size*.395;
     circle(c,qx,floor-3,r*1.24,at*.00047,'#ffcc91',.73,.165);
     circle(c,qx,floor-size*.557,r,-at*.00022,'#e1a47f',.5);
     if(!hero.naturalWidth)return;
     c.save();c.translate(qx,floor);
     c.save();c.scale(1,-.6);c.globalAlpha=.22;
     c.drawImage(hero,-size/3,-size,size*2/3,size);c.restore();
     c.translate(-size/3,-size);c.scale(size/1536,size/1536);
     c.shadowColor='#ffd49d';c.shadowBlur=s*.016;
     commandPose(c,hero,(at-535)/515,'#ffe4a0');c.restore();
     if(dt>-260&&dt<40)glint(c,qx+.287*size,floor-size*.732,s*.095,-.36,'#ffd382',ramp(dt,-260,-102)*(1-ramp(dt,-52,38)));
   }
   function accused(at,dt){
     // Ground reflections remain below each figure as the light passes over.
     for(let i=0;i<count;i++){
       const guy=people[i],center=targets[i],u=center[0],v=center[1];
       const d=Math.min((one?.448:.39/rows)*h,w*(one?(tall?.437:.28):spacing*1.13)/(guy?.ratio||1));
       const foot=v+d*.49;
       const radius=Math.min((one?.254:.131)*s,d*.553);
       const release=ease(dt/220);
       const near=plan.cuts.find(k=>at>=k.at&&at-k.at<170&&(k.last||k.i%count===i));
       const jolt=near?Math.sin((at-near.at)/170*Math.PI)*s*.014:0;
       circle(c,u,foot,radius*1.18,-at*.0011,'#ff789b',.76,.156);
       circle(c,u,v,radius*(1.14-.27*ramp(dt,-277,-10)+release*.41),at*.00081,'#ffd994',.54*(1-.82*release));
       c.save();c.translate(u+jolt,v);
       if(guy?.paint){
         c.save();c.translate(0,d*.745);c.scale(1,-.51);c.globalAlpha=.2;guy.paint(c,d);c.restore();
         c.shadowColor='#ff3c68';c.shadowBlur=d*.05;
       }
       if(!guy?.paint?.(c,d)&&stamp.naturalWidth){
         // The gallery has no foe. Put a royal seal exactly at the practice point.
         const a=radius*(1.34-.61*release);
         c.globalAlpha=1-release;c.drawImage(stamp,132,132,132,132,-a*.5,-a*.5,a,a);
       }
       c.restore();
       if(jolt)glint(c,u,v,d*.2,.5,'#ffbb8d',jolt/(s*.014));
     }
   }
   function back(at){
     const dt=at-hit;
     registerAt(at,hit);
     split(c,w,h,x,y,dt,()=>background(at,dt));
     if(dt<120)eclipse(at,dt);
     writs(c,w,h,at,dt,false,stamp);
     preside(at,dt);accused(at,dt);
     if(dt>=0){
       fissure(c,x,y,-.69,long,dt,'#a9d8ff');
       fissure(c,x,y,.72,long,dt,'#fb1447');
     }
   }
   function front(at){
     const dt=at-hit;
     writs(c,w,h,at,dt,true,stamp);
     if(dt>0){
       glass(c,w,h,x,y,dt);
       flash(c,w,h,x/w,y/h,.66*(1-ramp(dt,0,134)),'#ffe6a1');
     }
   }
   return {back,front,targets};
 }
 return {scene,prepare};
})();

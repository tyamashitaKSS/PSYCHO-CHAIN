'use strict';
// Draw in the battle canvas so contact marks share the projectile's clock.
const hitFX=(()=>{
 const accents={concert:'#68efff',alcor:'#ff932e',rime:'#75edff',chain:'#c0a0fc',blood:'#d58b93',koga:'#ff755b',ice:'#72e1fc',eye:'#ffce75',yato:'#ffaace'};
 const tau=Math.PI*2;
 // One entry per combatant. Auxiliary wings and devices retain normal recoil.
 const eliteColors={
   9:['#ff395e'],10:['#ff544a','#54bbff','#fff5d9','#b28cff'],
   11:['#ffbb56'],12:['#66faff'],13:['#ff407c'],14:['#cb94ff'],
   26:['#6ddcff'],27:['#50eaba','#60acff'],28:['#acff62'],
   29:['#fa9bff'],30:['#ffc760'],31:['#49caff'],
   44:['#ff315c'],45:['#52caff'],46:['#ff315c'],
   47:['#ff315c'],48:['#ffcd62'],49:['#ff801e']
 };
 function add(unit,hero,amount,delay,index,flight,lightning=false,rect){
   const blade=flight.card?.alcor&&flight.card.attack&&!flight.card.fire;
   const cut=hero==='eye'||hero==='yato'||hero==='queen'||!!blade,sign=index%2?-1:1;
   const power=Math.min(1,amount/24);
   const i=Number(unit.id.slice(4)),seal=i===0&&bossSeals[game.stage];
   const eliteColor=eliteColors[game.stage]?.[i];
   const color=flight.piercing?'#ff1343':blade?'#63eaff':accents[hero]||'#fff2ce';
   if(flight.rose?.compact||flight.reijiRecoil?.has(i)||(flight.card?.alcor||flight.card?.rime||flight.card?.jeff)&&flight.card.reduced||flight.card?.violette&&flight.card.compact){
     flight.hits.push({i,delay});
     return;
   }
   const sprite=unit.querySelector('.sprite');
   const slam=flight.card?.rime&&flight.card.slam;
   if(slam&&delay===slam.at)slamRecoil(sprite,power,delay,slam.stop,seal?.[2]||eliteColor||color);
   else if(seal)bossRecoil(sprite,power,sign,delay,seal[2]);
   else if(eliteColor)eliteRecoil(sprite,power,sign,delay,eliteColor);
   else recoilSprite(sprite,(rect?rect(sprite):sprite.getBoundingClientRect()).width,power,cut,sign,delay,flight.piercing,color);
   flight.hits.push({i,delay,cut,sign,power,lightning,piercing:flight.piercing,color,eliteColor,sealColor:seal?.[2]});
   flight.impact=Math.max(flight.impact,delay);
 }
 // Pin the victim at the feet until the ice blade and contact marks
 // resume. Keep the hold linear in time, easing only the rebound.
 function slamRecoil(sprite,power,delay,stop,color){
   const duration=stop+188,force=.08+.06*power;
   const brace={transform:'translate(1%,1%) rotate(2deg) scale('+(1+force*.5)+','+(1-force)+')',
     filter:'brightness(1.55) drop-shadow(0 0 6px '+color+')'};
   sprite.animate([
     {...brace,offset:0},
     {...brace,offset:stop/duration,easing:'ease-out'},
     {transform:'translate(3%,-1%) rotate(-1deg) scale(.99,1.03)',filter:'brightness(1.08)',offset:(stop+67)/duration,easing:'ease-out'},
     {transform:'none',filter:'none',offset:1}
   ].map(f=>({...f,transformOrigin:'50% 94%'})),{delay,duration}).playbackRate=effectSpeed();
 }
 function recoilSprite(sprite,width,power,cut,sign,delay,piercing,color){
   // Recoil only the illustration. Nameplate, intent and targeting stay fixed.
   const d=width*(.045+.064*power);
   const rest='translate(0,0) rotate(0deg) skewX(0deg)';
   const recoil=piercing?'translateX('+d+'px)':cut?
     'translate('+d*.6+'px,'+sign*d*.42+'px) rotate('+sign*3+'deg) skewX('+sign*6+'deg)':
     'translate('+d+'px,'+(-d*.35)+'px) rotate(4deg) skewX(-3deg)';
   sprite.animate([
     {transform:rest,offset:0},
     {transform:recoil,offset:.2,filter:'brightness(1.35) drop-shadow(0 0 5px '+(piercing?'#ff174b':color)+')'},
     {transform:'translate('+(-d*.18)+'px,0) rotate(-1deg) skewX(0deg)',offset:.62},
     {transform:rest}
   ],{duration:240,delay,easing:'ease-out'});
 }
 function eliteRecoil(sprite,power,sign,delay,ink){
   const kick=5+power*7;
   const pose=(x,y,angle)=>'translate('+x+'%,'+y+'%) rotate('+angle+'deg)';
   sprite.animate([
     {offset:0,transform:pose(0,0,0)},
     {offset:.09,transform:pose(2,0,-sign*2),filter:'brightness(1.85) drop-shadow(0 0 6px '+ink+')'},
     {offset:.28,transform:pose(kick,-kick*.3,sign*kick*.65),filter:'brightness(1.1)'},
     {offset:.64,transform:pose(-kick*.22,1,-sign*1.5)},
     {offset:1,transform:pose(0,0,0)}
   ],{delay,duration:205+55*power,easing:'ease-out'}).playbackRate=effectSpeed();
 }
 function eliteSparks(c,t,job){
   // Fan the sparks out behind the enemy, leaving the incoming attack visible.
   const travel=1-(1-t)**2;
   c.save();
   c.rotate(job.sign*.13);
   for(let k=-3;k<=3;k++){
     c.save();
     c.rotate(k*.35);
     const reach=40+travel*(68+22*Math.cos(k*5));
     const length=(26+job.power*30)*(1-t);
     point(c,reach-length,0,length,3.5,job.eliteColor);
     point(c,reach-length*.8,0,length*.72,1.2,'#fff');
     point(c,reach+9,0,9,2.5,job.eliteColor);
     c.restore();
   }
   c.restore();
 }
 function bossRecoil(sprite,power,sign,delay,ink){
   // Brace on contact, then pivot back around the feet. Leave idle scale intact.
   const lean=2+power*5;
   const pose=(x,y,angle,squeeze=0)=>'translate('+x+'%,'+y+'%) rotate('+angle+'deg) scale('+(1-squeeze)+','+(1+squeeze*.5)+')';
   const brace=pose(1,1,sign*.8,.035+.035*power);
   sprite.animate([
     {offset:0,transform:pose(0,0,0)},
     {offset:.06,transform:brace,filter:'brightness(2.1) drop-shadow(0 0 8px '+ink+')'},
     {offset:.16,transform:brace,filter:'brightness(1.35) drop-shadow(0 0 5px '+ink+')'},
     {offset:.36,transform:pose(lean,-lean*.35,lean+sign),filter:'brightness(1)'},
     {offset:.72,transform:pose(-1,0,-lean*.22)},
     {offset:1,transform:pose(0,0,0)}
   ].map(frame=>({...frame,transformOrigin:'50% 88%',easing:'ease-out'})),
   {delay,duration:275+80*power}).playbackRate=effectSpeed();
 }
 function sealBurst(c,t,job){
   const travel=1-(1-t)**3;
   c.save();
   c.rotate(job.sign*(.24+t*.38));
   c.strokeStyle=job.sealColor;
   c.lineWidth=3*(1-t);
   for(let k=0;k<8;k++){
     c.rotate(tau/8);
     const r=38+travel*(58+k%3*10);
     c.beginPath();c.arc(0,0,r,0,.58-.35*t);c.stroke();
     c.save();
     c.translate(r+travel*(12+k%4*9),0);
     c.rotate(job.sign*t*(k%3+1));
     point(c,-8,0,16+8*(k%2),4,job.sealColor);
     point(c,-7,-1,11,1.4,'#fff');
     c.restore();
   }
   c.restore();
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
   if(job.sealColor)sealBurst(c,t,job);
   else if(job.eliteColor)eliteSparks(c,t,job);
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
// The enemy and player streams share a hit clock, even if a party member falls mid-combo.
// Rows of boss-sigils.svg follow the encounter order within each sector.
const bossSeals={
 4:[0,'shock','#cc95ff'], // 重力干渉者
 15:[1,'beam','#ffbb34'], // アウル
 16:[2,'slash','#a8bcff'], // ルナ
 17:[3,'slash','#fc6472'], // ガイウス
 32:[4,'shock','#52e6be'], // リヴァイア
 33:[5,'beam','#86faff'], // ネレイス
 34:[6,'shock','#47aeff'], // ノーチラス
 35:[7,'slash','#19d6ed'], // ダゴン
 50:[8,'beam','#ff6e3c'], // EDEN
 51:[9,'slash','#ffcb5e'], // JUSTICE
 52:[10,'shock','#cf83ff'], // INFINITY
 53:[11,'beam','#ffe279'], // GENESIS
};
function spellLayer(kind,x,y,w,h,frames,duration,delay=0){
 const el=document.createElement('i');
 el.className=kind;
 el.setAttribute('aria-hidden','true');
 Object.assign(el.style,{left:x-w/2+'px',top:y-h/2+'px',width:w+'px',height:h+'px'});
 document.querySelector('#effects').append(el);
 const animation=el.animate(frames,{duration,delay,fill:'both',easing:'ease-out'});
 animation.playbackRate=effectSpeed();
 animation.onfinish=animation.oncancel=()=>el.remove();
 return el;
}
function bossCastFX(seal,sprite,streams,chains){
 const [cell,style,color]=seal;
 const b=sprite.getBoundingClientRect(),unit=main.getBoundingClientRect().width/1280;
 const x=b.left+b.width*.1,y=b.top+b.height*.49,size=118*unit;
 const angle=style==='slash'?-70:style==='beam'?35:100;
 const mark=spellLayer('bossSigil',x,y,size,size,[
   {opacity:0,transform:'scale(.25) rotate('+angle+'deg)'},
   {opacity:1,transform:'scale(1) rotate(0deg)',offset:.32},
   {opacity:.95,transform:'scale(.92)',offset:.56},
   {opacity:0,transform:'scale(1.42)'}
 ],chains?930:590);
 mark.style.backgroundPosition=(cell%4*100/3)+'% '+Math.floor(cell/4)*50+'%';
 mark.style.filter='drop-shadow(0 0 '+6*unit+'px '+color+')';
 if(!chains)return;
 for(const stream of streams){
   const target=stream.root?.querySelector('.sprite');
   if(!target)continue;
   const r=target.getBoundingClientRect(),tx=r.left+r.width/2,ty=r.top+r.height*.52;
   const dx=x-tx,dy=y-ty,dist=Math.hypot(dx,dy);
   for(const sign of [-1,1]){
     const start='translate('+dx/2+'px,'+dy/2+'px) rotate('+Math.atan2(dy,dx)+'rad)';
     const end='rotate('+sign*24+'deg)';
     spellLayer('bindingRay',tx,ty,dist,18*unit,[
       {opacity:0,transform:start,clipPath:'inset(0 0 0 100%)'},
       {opacity:1,transform:start,clipPath:'inset(0 0 0 0)',offset:.34},
       {opacity:1,transform:end,clipPath:'inset(0 29%)',offset:.62},
       {opacity:1,transform:end,clipPath:'inset(0 35%)',offset:.84},
       {opacity:0,transform:end,clipPath:'inset(0 50%)'}
     ],930,110+(sign+1)*45);
   }
 }
}
function enemyAttackFX(stage,slot,hits,sprite,streams,group,cast){
 const boss=!slot&&bossSeals[stage];
 if(!motion||(!boss&&stage!=='kuon'&&!(stage>=44&&stage<=49)))return null;
 const style=stage==='kuon'?'slash':cast?cast.style:boss?boss[1]:stage===44||stage===46&&slot?'slash':
   stage===49||stage===45&&hits>1||stage===46?'shock':'beam';
 const color=cast?cast.ink:boss?boss[2]:stage===45?(style==='shock'?'#52caff':'#ff395e'):
   stage===49?'#ff801e':stage===48&&!slot?'#ffcd62':'#ff315c';
 const box=main.getBoundingClientRect();
 if(!box.width||!box.height)return null;
 const scale=1280/box.width;
 function center(node){
   const b=node.getBoundingClientRect();
   return [(b.left+b.width*.5-box.left)*scale,(b.top+b.height*.48-box.top)*scale];
 }
 const [sx,sy]=center(sprite);
 const targets=streams.map(s=>s.root?.querySelector('.sprite')).map(node=>node&&center(node));
 const frames={
   slash:[{translate:'0',rotate:'0deg'},{translate:'6% -6%',rotate:'9deg',offset:.16},
     {translate:'-29% 2%',rotate:'-8deg',offset:.32},{translate:'0',rotate:'0deg'}],
   beam:[{translate:'0'},{filter:'brightness(1.45)',translate:'-4%',offset:.22},
     {translate:'8%',offset:.34},{translate:'0'}],
   shock:[{translate:'0'},{translate:'6% 5%',offset:.18},{translate:'-34% -2%',offset:.31},
     {translate:'-25% 3%',offset:.45},{translate:'0'}]
 }[style];
 let canvas,c;
 const pulses=[],speed=effectSpeed(),tau=Math.PI*2;
 function line(w,ink,path){
   c.beginPath();path();c.lineWidth=w;c.strokeStyle=ink;c.stroke();
 }
 function ring(x,y,r,w,ink,aspect=1){
   line(w,ink,()=>c.ellipse(x,y,r*aspect,r,0,0,tau));
 }
 function stroke(path,w){
   c.shadowBlur=12;c.shadowColor=color;
   line(w,color,path);c.shadowBlur=0;line(w*.32,'#fffbe4',path);
 }
 function draw(x,y,h,age,lead){
   const p=Math.min(1,age/lead),t=Math.max(0,(age-lead)/290);
   const sign=h%2?-1:1,fade=(1-t)**2;
   c.save();
   c.translate(x,y);
   c.globalAlpha=fade;
   const dx=sx-x,dy=sy-y;
   if(style==='slash'){
     // A traveling crescent opens into alternating cuts across the target.
     c.save();
     c.translate(dx*(1-p*p)*.8,dy*(1-p*p));
     c.rotate(sign*(.9-p*1.58-t*.42));
     const r=48+94*p;
     c.scale(1,sign);
     c.beginPath();c.moveTo(-r,-28);
     c.quadraticCurveTo(0,85,r,-28);c.quadraticCurveTo(0,32,-r,-28);
     c.shadowColor=color;c.shadowBlur=16;c.fillStyle=color;c.fill();
     c.shadowBlur=0;
     line(4,'#fff9ed',()=>{c.moveTo(-r,-28);c.quadraticCurveTo(0,82,r,-28)});
     line(2,color,()=>{c.moveTo(-r*.72,10);c.quadraticCurveTo(0,72,r*.76,4)});
     c.restore();
   }else if(style==='beam'){
     const muzzle=dx*.94;
     ring(muzzle,dy,10+p*24,3,color,.48);
     c.save();c.rotate(h*.7+p*1.4);
     for(let k=0;k<4;k++){
       c.rotate(tau/4);
       line(3,color,()=>c.arc(0,0,72-38*p+44*t,.1,1.05));
     }
     c.restore();
     const q=Math.min(1,Math.max(0,(p-.5)*2));
     if(q>0){
       const tail=Math.min(1,t*1.8);
       stroke(()=>{c.moveTo(muzzle*(1-tail),dy*(1-tail));c.lineTo(muzzle*(1-q),dy*(1-q))},hits>1?10:18);
     }
   }else{
     const u=1-p*p;
     for(let k=0;k<3;k++){
       const a=Math.min(1,u+k*.11);
       ring(dx*a*.76,dy*a,22+p*36+80*t-k*6,5-k,color,.38);
     }
     for(let k=-2;k<=2;k++){
       const a=u*.76,b=Math.min(.84,a+.16);
       stroke(()=>{c.moveTo(dx*b,dy*b+k*19);c.lineTo(dx*a,dy*a+k*12)},k?3:11);
     }
     if(age>=lead){
       ring(0,18,30+112*Math.sqrt(t),7*(1-t),color,.95);
       ring(0,65,35+50*t,3,'#ffe6aa',2);
     }
   }
   if(age>=lead){
     // Short radial shards leave the health bars and damage numbers legible.
     c.rotate(h*1.8);
     for(let k=0;k<14;k++){
       c.rotate(tau/14);
       const d=(24+k%5*17)*Math.sqrt(t);
       c.fillStyle=k%3?color:'#fffce4';
       c.beginPath();c.moveTo(d,-4);c.lineTo(d+14+(k%4)*10,0);c.lineTo(d,4);c.fill();
     }
   }
   c.restore();
 }
 function frame(now){
   c.clearRect(0,0,1280,canvas.fxHeight);
   if(!motion||!sprite.isConnected)pulses.length=0;
   for(let i=pulses.length-1;i>=0;i--){
     const {start,h,lead}=pulses[i],age=Math.max(0,(now-start)*speed);
     if(age>=lead+290){pulses.splice(i,1);continue}
     targets.forEach((point,j)=>{
       if(point&&group[j]?.hits[h])draw(...point,h,age,lead);
     });
   }
   if(pulses.length)requestAnimationFrame(frame);
   else{canvas.remove();canvas=null}
 }
 function launch(h,lead){
   if(!motion||!sprite.isConnected)return;
   if(!canvas){
     canvas=document.createElement('canvas');
     const ratio=battleArt.sizeEffect(canvas,box,Math.ceil(box.height*scale));
     canvas.className='gaiusCanvas eliteAttack';
     canvas.setAttribute('aria-hidden','true');
     Object.assign(canvas.style,{left:box.left+'px',top:box.top+'px',width:box.width+'px',height:box.height+'px'});
     c=canvas.getContext('2d');
     c.scale(ratio,ratio);
     document.querySelector('#effects').append(canvas);
     requestAnimationFrame(frame);
   }
   pulses.push({h,lead,start:performance.now()});
 }
 return {frames,launch};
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
 const ratio=battleArt.sizeEffect(canvas,rect,720);
 canvas.className='gaiusCanvas';
 Object.assign(canvas.style,{left:rect.left+'px',top:rect.top+'px',width:rect.width+'px',height:rect.height+'px'});
 document.querySelector('#effects').append(canvas);
 const c=canvas.getContext('2d'),start=performance.now(),speed=effectSpeed();
 c.scale(ratio,ratio);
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

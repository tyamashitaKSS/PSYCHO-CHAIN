'use strict';
// Coordinates use the same 1280 × 720 stage as the other battle projectiles.
const iceFX=(()=>{
 const tau=2*Math.PI, clamp=t=>Math.max(0,Math.min(1,t));
 const snow='#f1ffff',aqua='#62eeff',blue='#4687ff';
 function line(c,points,color,width=1,fill=false){
   c.beginPath();
   for(let i=0;i<points.length;i+=2)c.lineTo(points[i],points[i+1]);
   if(fill){c.closePath();c.fillStyle=color;c.fill()}
   else{c.strokeStyle=color;c.lineWidth=width;c.stroke()}
 }
 function poly(c,p,color){line(c,p,color,1,true)}
 function glow(c,r,color){
   const light=c.createRadialGradient(0,0,0,0,0,r);
   light.addColorStop(0,color);light.addColorStop(1,color.slice(0,7)+'00');
   c.fillStyle=light;c.fillRect(-r,-r,r*2,r*2);
 }
 function crystal(c,x,y,angle,r,w,tint=blue){
   c.save();c.translate(x,y);c.rotate(angle);c.scale(r,w);
   poly(c,[-1,0,-.27,-1,1,0,-.27,1],snow);
   poly(c,[-.96,0,-.26,-.9,.88,0,-.26,.9],tint);
   poly(c,[-.96,0,-.26,-.9,-.04,-.12,-.26,.9],'#2850b4');
   poly(c,[-.26,-.9,.88,0,-.04,-.12],'#a6ffff');
   poly(c,[-.26,.9,-.04,-.12,.88,0],'#36caff');
   poly(c,[-.96,0,-.04,-.12,.94,0,-.24,.22],snow);
   c.restore();
 }
 function dial(c,r,turn){
   c.save();c.rotate(turn);
   for(const radius of [r,r*.9]){
     c.beginPath();c.arc(0,0,radius,0,tau);
     c.strokeStyle=radius===r?aqua:'#eaffff99';c.lineWidth=1.4;c.stroke();
   }
   for(let i=0;i<36;i++){
     c.rotate(tau/36);
     line(c,[r*.96,0,r*(i%3 ? .91 : .78),0],snow,i%3?1:2);
   }
   line(c,[0,-r*.66,0,0,r*.43,r*.18],snow,2);
   c.restore();
 }
 // Project a turning, faceted double pyramid. Sort its faces back to front.
 function block(c,r,turn){
   c.save();c.rotate(turn*.54);
   const ring=Array.from({length:7},(_,i)=>{
     const a=i*tau/7+turn;
     return [Math.cos(a)*r,Math.sin(a)*r*.46,Math.sin(a)];
   });
   const faces=[];
   ring.forEach(([x,y,z],i)=>{
     const [u,v,w]=ring[(i+1)%7];
     for(const side of [-1,1])faces.push({points:[x,y,u,v,r*.12,side*r],z:z+w,
       shade:side<0?['#bbffff','#459ef7','#78eafa','#dfebff'][i%4]:['#235abe','#4690ea','#7564d8','#298ecd'][i%4]});
   });
   for(const {points,shade} of faces.sort((a,b)=>a.z-b.z)){
     poly(c,points,shade);
     line(c,[...points,points[0],points[1]],'#bff9ffb0',1.4);
   }
   c.restore();
 }
 function path(job,t){
   const {from,to,level,merged}=job;
   const arc=Math.sin(Math.PI*t);
   let progress=t,dy=0;
   if(merged)dy=-50*arc;
   else if(level===1)dy=-24*arc;
   else if(level===2)progress=t*t;
   else if(level===3)dy=-64*arc;
   else if(level===4){progress=t*t;dy=-48*arc}
   else{
     progress=1-(1-clamp(t/.82))**2;
     const drop=clamp((t-.62)/.38);
     const peak=157;
     dy=(peak-from.y)*Math.sin(clamp(t/.62)*Math.PI/2)+(to.y-peak)*drop*drop;
   }
   return {x:from.x+(to.x-from.x)*progress,y:Math.max(79+level*15,level===5&&!merged?from.y+dy:from.y+(to.y-from.y)*progress+dy)};
 }
 function launch(c,job,t){
   const {level,merged,from}=job;
   const p=path(job,t),prev=path(job,Math.max(0,t-.025));
   const angle=Math.atan2(p.y-prev.y,p.x-prev.x);
   const r=[0,18,25,42,59,77][level];
   c.save();c.globalAlpha=clamp(t*10);
   c.save();c.translate(from.x,from.y);c.globalAlpha*=clamp(1-t*1.6);
   dial(c,20+t*45,-t*2);c.restore();
   // Sample the curved flight path for the fading wake.
   for(let i=0;i<15;i++){
     const a=path(job,clamp(t-i*.024)),b=path(job,clamp(t-(i+1)*.024));
     const fade=1-i/15;
     c.save();c.globalAlpha*=fade;
     line(c,[a.x,a.y,b.x,b.y],'#3ba8ff62',r*.72*fade);
     line(c,[a.x,a.y,b.x,b.y],aqua,5*fade);
     if(i%2)crystal(c,b.x,b.y+Math.sin(i*4+t*7)*r*.7,t+i,7*fade,3*fade);
     c.restore();
   }
   c.translate(p.x,p.y);
   const size=.32+.68*clamp(t*3);
   c.scale(size,size);
   glow(c,r*2.1,'#6df4ffcc');
   if(merged){
     dial(c,r*1.23,t*2);
     for(const side of [-1,1]){
       const offset=side*Math.cos(t*tau)*r*.63*(1-t);
       c.save();c.translate(offset,-offset);block(c,r*.68,t*side*3+side);c.restore();
       crystal(c,offset,offset,side*.9,r*1.35,r*.22);
     }
   }else if(level===1){
     crystal(c,0,0,angle,28,12);
   }else if(level===2){
     c.rotate(angle);
     for(const s of [-1,1]){
       const pts=[];
       for(let x=-96;x<18;x+=3)pts.push(x,s*Math.sin(x*.074-t*10)*18);
       line(c,pts,'#aaffffbb',2);
       crystal(c,-42,s*10,-s*.23,37,6);
     }
     crystal(c,0,0,0,88,13);
   }else if(level===3){
     block(c,r,t*5);
   }else if(level===4){
     dial(c,r*1.38,-t*4);
     block(c,r,t*3);
     for(let i=0;i<7;i++){
       const a=t*5+i*tau/7;
       crystal(c,Math.cos(a)*r*1.3,Math.sin(a)*r*1.3,a+1.5,21,7);
     }
   }else{
     dial(c,r*1.14,t*1.5);
     for(let i=-2;i<=2;i++){
       const h=74-13*Math.abs(i);
       crystal(c,i*29,12+Math.abs(i)*9,-Math.PI/2+i*.19,h,25);
     }
     for(let i=-2;i<=2;i++)crystal(c,i*27,42-Math.abs(i)*4,Math.PI/2-i*.23,46-Math.abs(i)*8,19);
     crystal(c,0,-6,-Math.PI/2,85,24);
   }
   c.restore();
 }
 function shatter(c,job,t){
   const {level,merged,to}=job,r=30+level*17;
   c.save();c.translate(to.x,to.y);
   c.globalAlpha=(1-t)**1.45;
   glow(c,r*1.4,'#ceffffec');
   if(level>=4||merged)dial(c,r*(.62+.7*t),t*.5);
   if(level===2)line(c,[-130,0,100,0],snow,4*(1-t));
   if(level===5&&!merged){
     for(let k=-3;k<=3;k++){
       crystal(c,k*33,54-Math.abs(k)*4,-Math.PI/2+k*.23,(102-12*Math.abs(k))*Math.sin(Math.PI*t),19);
     }
   }
   for(let i=0;i<6;i++){
     c.rotate(tau/6);
     const d=r*(.32+Math.sqrt(t));
     line(c,[0,0,d,0],snow,2);
     line(c,[d*.8,-d*.22,d*.57,0,d*.8,d*.22],aqua,2);
   }
   for(let i=0;i<6+level*4;i++){
     const a=i*2.4,dist=r*(.35+1.4*Math.sqrt(t))*(.6+i%5*.14);
     crystal(c,Math.cos(a)*dist,Math.sin(a)*dist+t*t*50,a+t*4,5+level*2,3+level*.6);
   }
   c.restore();
 }
 function draw(c,job,elapsed){
   const time=elapsed-job.start;
   if(time<0||time>job.duration+300)return;
   c.lineCap='round';
   if(time<job.duration)launch(c,job,time/job.duration);
   else shatter(c,job,(time-job.duration)/300);
 }
 const levelOf=iceLevel;
 // Faceted shards share silhouettes between the held card and the battlefield.
 function blade(level){
   const spike=(x,y,w,h,a)=>'<g transform="translate('+x+' '+y+') rotate('+a+') scale('+w/20+' '+h/60+')">'+
     '<path fill="#2584da" stroke="#c5ffff" d="M0 0L-10 -12 -8 -42 0 -60 9 -43 10 -10Z"/>'+
     '<path fill="#94faff" d="M0 0L-8 -42 0 -60 2 -39Z"/><path fill="#fff" d="M-8 -42L0 -60 9 -43 1 -35Z"/>'+
     '<path fill="#1357b3" d="M0 0L2 -39 10 -10Z"/><path fill="#d5ffff" d="M0 -60L3 -39 0 0 -1 -35Z"/></g>';
   const ring=level===5?'<g fill="none" stroke="#fff8bd" stroke-width="1.5"><circle cx="80" cy="45" r="43"/><path d="M80 2L117 24V66L80 88 43 66V24Z M80 2L117 66H43Z M80 88L43 24H117Z"/></g>':'';
   let shape;
   if(level===1)shape='<path fill="#47c9ff" stroke="#eaffff" stroke-width="2" d="M80 15L103 45 80 75 57 45Z"/><path fill="#fff" d="M80 15L85 40 57 45Z"/><path fill="#2268dd" d="M80 75L85 40 103 45Z"/>';
   else if(level===2)shape=spike(5,45,26,150,90);
   else{
     shape=spike(80,78,30,53,-42)+spike(80,78,29,58,39)+spike(80,78,35,level===3?66:76,0);
     if(level>=4)shape+=spike(66,81,20,42,-23)+spike(95,81,24,48,18)+spike(26,39,9,20,-35)+spike(133,39,8,24,44);
     if(level===5)shape+=spike(49,77,22,52,-40)+spike(112,77,22,52,40)+spike(80,85,30,44,0);
   }
   return '<svg class="iceBlade lv'+level+'" viewBox="0 0 160 90" aria-hidden="true">'+ring+shape+'</svg>';
 }
 function card(id,i){
   const c=cards[id],level=levelOf(id),stage=iceIds.indexOf(id)+1;
   const next=stage&&cards[iceIds[stage]];
   const breaking=selected>=0&&cards[game.hand[selected]].returnFrom==='reserve';
   const count=Math.min(level,game.handLimit-game.hand.length+1);
   const detail=breaking?'破壊で'+count+'枚引く':next?'次ターン → '+next.ice:level===5?'発射準備完了':'合成済み';
   return btn('held:'+i,`<div class="art">${blade(level)}</div><b class="cost" data-term="コスト">0</b>
     <small>${terms('保留')}　${stage?'':'合成 '}${level===5?'MAX Lv.5':'Lv.'+level}</small><strong>${terms(c.name)}</strong>
     <div class="desc"><b>威力 ${game.displayedAttack(c.ice)}</b><br>${detail}</div>`,
     'card iceCard'+(level===5?' maxIce':'')+(breaking?' breakable':''),game.canPlay(i,true)?'':'disabled');
 }
 // The spear and its retained card share a slot even when two have the same level.
 const positions=[[20,7,-18],[-1,8,-33],[21,16,-7],[0,16,-18],[10,2,-6]];
 const width=level=>4+1.48*level;
 function spear(id,i){
   const level=levelOf(id);
   return `<span aria-hidden="true" class="iceSpear" data-slot="${i}" data-level="${level}"
     style="width:${width(level)}cqw">${blade(level)}</span>`;
 }
 function sync(old,root=main,player=game){
   // Keep surviving spears in place when the hand closes up after a shot or merge.
   const previous=Array.from(old).filter(el=>el.style.visibility!=='hidden');
   if(previous.length>player.reserve.length){
     const broken=player.events?.find(ev=>ev[2]==='breakIce');
     if(broken)previous.splice(broken[1],1);else previous.splice(0,2);
   }
   const free=positions.map((_,i)=>i).filter(i=>!previous.some(el=>+el.dataset.place===i));
   for(const el of root.querySelectorAll('.iceSpear')){
     const i=+el.dataset.slot,level=+el.dataset.level;
     const place=previous[i]?+previous[i].dataset.place:free.shift();
     const [x,y,angle]=positions[place];
     el.dataset.place=place;
     Object.assign(el.style,{left:x+'cqw',top:y+'cqw',rotate:angle+'deg',
       animationDelay:-(performance.now()+place*560)%3000+'ms'});
     const button=player===game&&main.querySelector('[data-do="held:'+i+'"]');
     for(const type of ['pointerenter','pointerleave','focus','blur'])
       if(button)button.addEventListener(type,()=>el.classList.toggle('lit',button.matches(':hover,:focus-visible')));
     const before=Number(previous[i]?.dataset.level);
     if(!motion||before>=level)continue;
     if(before&&button)button.querySelector(".iceBlade")?.animate([{scale:.48,filter:"brightness(3)"},{scale:1.13,offset:.7},{scale:1}],{duration:440/effectSpeed()});
     el.animate([{scale:before?width(before)/width(level):0},{scale:1.09,offset:.75},{scale:1}],
       {duration:380,easing:'ease-out'});
   }
 }
 function create(id,slot,to,rect,scale,previous,selector='.hero'){
   const source=main.querySelector(selector+' .iceSpear[data-slot="'+slot+'"]')||main.querySelector(selector+' .sprite');
   const b=source.getBoundingClientRect();
   const from={x:(b.left+b.width/2-rect.left)/scale,y:(b.top+b.height/2-rect.top)/scale};
   if(source.classList.contains('iceSpear'))source.style.visibility='hidden';
   const stage=iceIds.indexOf(id)+1;
   const level=levelOf(id);
   const duration=[0,285,350,430,510,640][level];
   return {id,level,merged:!stage,from,to,duration,start:Math.max(0,previous+150-duration)};
 }
 return {draw,create,card,spear,sync};
})();

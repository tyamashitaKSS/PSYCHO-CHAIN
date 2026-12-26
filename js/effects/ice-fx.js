'use strict';
// Battle coordinates are 1280 units wide. The stage grows vertically on phones.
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
 // Reuse the six faces across all particles. Construct only on first use
 // so non-canvas previews and other heroes pay no setup cost.
 let faces;
 function crystal(c,x,y,angle,r,w,tint=blue){
   faces??=[
     'M-1 0L-.27 -1L1 0L-.27 1Z',
     'M-.96 0L-.26 -.9L.88 0L-.26 .9Z',
     'M-.96 0L-.26 -.9L-.04 -.12L-.26 .9Z',
     'M-.26 -.9L.88 0L-.04 -.12Z',
     'M-.26 .9L-.04 -.12L.88 0Z',
     'M-.96 0L-.04 -.12L.94 0L-.24 .22Z'
   ].map(d=>new Path2D(d));
   c.save();c.translate(x,y);c.rotate(angle);c.scale(r,w);
   c.fillStyle=snow;c.fill(faces[0]);
   c.fillStyle=tint;c.fill(faces[1]);
   c.fillStyle='#2850b4';c.fill(faces[2]);
   c.fillStyle='#a6ffff';c.fill(faces[3]);
   c.fillStyle='#36caff';c.fill(faces[4]);
   c.fillStyle=snow;c.fill(faces[5]);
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
 // The same six crops drive the cards, floating ammunition and projectiles.
 // Coordinates are in the 1536 x 1024 master, including the off-centre row seam.
 const atlas='ice/crystals.webp';
 const crops=[
   [45,155,430,195],[521,153,494,199],[1116,14,346,458],
   [25,484,470,504],[545,473,445,532],[1053,487,427,484]
 ];
 const cropIndex=(level,merged)=>merged?5:level-1;
 function gem(c,image,level,merged,x,y,angle,length){
   if(length<.1)return;
   const [sx,sy,w,h]=crops[cropIndex(level,merged)];
   if(!image?.naturalWidth){
     if(level<=2)crystal(c,x,y,angle,length*.5,length*.13);
     else{c.save();c.translate(x,y);block(c,length*.46,angle);c.restore()}
     return;
   }
   const k=image.naturalWidth/1536,r=length/Math.max(w,h);
   c.save();c.translate(x,y);c.rotate(angle);
   c.drawImage(image,sx*k,sy*k,w*k,h*k,-w*r/2,-h*r/2,w*r,h*r);
   c.restore();
 }
 // A charge, followed by a separate flight. The mountain rises over the
 // target and drops vertically. Both ends stay exact even on a tall stage.
 const charge=[0,43,79,104,137,197],travel=[0,211,229,302,342,459];
 function path(job,t){
   const {from,to,level,merged}=job;
   const arc=Math.sin(Math.PI*t),s=1-t;
   if(level===5&&!merged){
     const up=clamp(t/.57),drop=clamp((t-.62)/.38);
     const peak=Math.max(123,Math.min(from.y,to.y)-Math.min(390,to.size*1.25));
     return {x:to.x+(from.x-to.x)*(1-up)**2,y:peak+(from.y-peak)*(1-up)**3+(to.y-peak)*drop**2};
   }
   const p=merged?t*t*(3-2*t):level===1?t:level===2?t*t:level===3?.35*t+.65*t*t:t*t*t;
   const height=(merged?57:level===3?90:level===4?66:level===2?0:28)+(job.rear?61:0);
   return {x:from.x+(to.x-from.x)*p,y:from.y+(to.y-from.y)*p-Math.min(height,from.y*.36)*arc*(.65+.7*s)};
 }
 function launch(c,job,time){
   const {level,merged,from,image}=job,{glow:light,star,ring,ribbon}=yatoStyle.ink;
   const prepare=clamp(time/job.charge),t=clamp((time-job.charge)/(job.duration-job.charge));
   const p=path(job,t),next=path(job,Math.min(1,t+.012));
   const angle=Math.atan2(next.y-p.y,next.x-p.x);
   const r=merged?49+level*7:[0,34,86,61,80,114][level];
   const col=merged?'#b984ff':level===5?'#ffe389':aqua;
   c.save();c.globalAlpha*=clamp(prepare*3);
   // The footprint marks the chosen target before the vertical drop.
   if(level===5&&!merged&&t>.18){
     const u=clamp((t-.18)*2.9),radius=Math.min(134,job.to.size*.57)*u;
     c.save();c.translate(job.to.x,job.to.y+job.to.size*.34);
     c.scale(1,.29);c.rotate(t*2.06);
     c.globalAlpha*=u*.87;
     ring(c,0,0,radius,col,4);ring(c,0,0,radius*.82,aqua,3);
     for(let j=0;j<6;j++){
       c.rotate(tau/6);line(c,[radius,0,-radius*.5,radius*.866],snow,1.6);
       star(c,radius,0,12+7*t,col);
     }
     c.restore();
   }
   if(t<.57){
     c.save();c.translate(from.x,from.y);c.globalAlpha*=clamp(1-t/.57);
     light(c,0,0,92,col,.65);
     c.scale(1-.38*t,1);
     dial(c,14+prepare*(20+level*3)+t*66,-time*.004);
     for(let j=0;j<6;j++){
       c.rotate(tau/6);
       const d=24+(1-prepare)*65+t*150;
       crystal(c,d,0,0,4+6*prepare,2);
     }
     c.restore();
   }
   if(t>0){
     const start=Math.max(0,t-(level===5?.26:.46));
     const trail=(u,side=0)=>{
       const v=path(job,u),w=(t-u)*r*1.23;
       return [v.x+side*Math.sin(17*u)*w*.37,v.y+side*Math.cos(16*u)*w];
     };
     c.save();c.globalCompositeOperation='lighter';
     ribbon(c,u=>trail(u),start,t,r*.83,blue,.42,false);
     ribbon(c,u=>trail(u),start,t,Math.max(9,r*.21),aqua,.81);
     if(merged||level!==1)for(const side of [-1,1]){
       ribbon(c,u=>trail(u,side),start,t,r*.075,side>0?col:aqua,.84);
     }
     c.restore();
     for(let j=1;j<13;j++){
       const u=t-.032*j;
       if(u<0)break;
       const [x,y]=trail(u,j%2?1.2:-1.2),f=1-j/13;
       c.save();c.globalAlpha*=f;
       crystal(c,x+8*Math.cos(j*6),y+Math.sin(j*4.7)*22,angle+j+t*3,4+9*f,1+3*f);
       c.restore();
     }
   }
   c.translate(p.x,p.y);
   const size=(.54+.46*prepare)*(.82+.18*clamp(t*6));
   c.scale(size,size);
   light(c,0,0,r*1.72,merged?'#9755ff':blue,.76);
   light(c,0,0,r*1.26,aqua,.7);
   if(merged||level>=4){
     c.save();c.rotate(-.35);
     ring(c,0,0,r*1.15,col,2,.46);
     if(level===5&&!merged)dial(c,r*.95,t*.8);
     for(let i=0;i<6;i++){
       const a=i*tau/6+time*.008;
       const x=Math.cos(a)*r*1.18,y=Math.sin(a)*r*.46;
       if(merged)star(c,x,y,12,i%2?col:aqua,a);
       else crystal(c,x,y,a+.9,13,4);
     }
     c.restore();
   }
   const turn=merged?t*tau+.54:level<=2?angle:level===3?t*3.6:level===4?t*4.9:0;
   gem(c,image,level,merged,0,0,turn,r*2);
   if(level===2&&!merged){
     for(const side of [-1,1])gem(c,image,2,false,-r*.63,side*26,angle+side*.1,84);
   }
   c.globalCompositeOperation='lighter';
   star(c,(level<=2?r*.84:0),level<=2?0:-r*.74,10+level*2+Math.sin(time*.022)*6,col,t*.6);
   if(level===5&&!merged&&t>.36){
     c.globalAlpha*=clamp((t-.36)*6);
     star(c,0,r*.88,42,col);
   }
   c.restore();
 }
 function shatter(c,job,t){
   const {level,merged,to}=job,{glow:light,star,ring,ribbon,stroke}=yatoStyle.ink;
   const r=33+level*21,main=merged?'#cd92ff':aqua,gold='#ffe3a4';
   c.save();c.translate(to.x,to.y);
   const open=1-(1-t)**3;
   c.globalAlpha*=(1-t)**1.12;
   c.save();c.globalCompositeOperation='lighter';
   light(c,0,0,r*1.62,main,.87);
   ring(c,0,0,r*(.2+open),main,1+4*(1-t),.73,-.33);
   ring(c,0,0,r*1.49*open,snow,1.6,.31,.18);
   star(c,0,0,r*1.31*(1-t),main,.24);
   if(level<=2||merged){
     const a=Math.atan2(to.y-job.from.y,to.x-job.from.x);
     c.rotate(a);
     for(const side of merged?[-1,1]:[0]){
       const trace=u=>[(u-.5)*r*5,side*(u-.5)*r*2+(u-.5)**2*34];
       ribbon(c,trace,0,1,21*(1-t),side<0?main:aqua,.93);
     }
   }
   c.restore();
   if(level>=3&&!merged){
     const n=level===5?4:level===4?3:2;
     for(let k=-n;k<=n;k++){
       const a=k*.32,reach=(1-Math.abs(k)*.12)*r*1.24;
       const d=reach*Math.min(1,open*2.8);
       gem(c,job.image,2,false,Math.sin(a)*d*.64,56-Math.cos(a)*d*.65,a-Math.PI/2,d*1.55);
     }
   }
   for(let j=0;j<6;j++){
     c.rotate(tau/6);
     const d=r*(.46+open*.82);
     stroke(c,0,0,d,0,snow,2);
     line(c,[d*.86,-d*.17,d*.67,0,d*.86,d*.17],main,2);
     if(level>=4)star(c,d,0,18,j%2?gold:main,t);
   }
   for(let i=0;i<7+level*4;i++){
     const a=i*2.4,dist=r*(.23+1.45*Math.sqrt(t))*(.62+i%5*.14);
     crystal(c,Math.cos(a)*dist,Math.sin(a)*dist+t*t*73,a+t*4,4+level*2,2+level*.6,main);
   }
   c.restore();
 }
 function draw(c,job,elapsed){
   const time=elapsed-job.start;
   if(time<0||time>job.duration+job.tail)return;
   c.save();c.lineCap='round';
   if(time<job.duration)launch(c,job,time);
   else shatter(c,job,(time-job.duration)/job.tail);
   c.restore();
 }
 const levelOf=iceLevel;
 // Faceted shards share silhouettes between the held card and the battlefield.
 function fallbackBlade(level){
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
 // Keep the picture clear when the atlas is still decoding on a cold start.
 function blade(level,merged=false){
   const image=battleArt.image(atlas);
   if(image.complete&&!image.naturalWidth)return fallbackBlade(level);
   const [x,y,w,h]=crops[cropIndex(level,merged)];
   const margin=level<3?12:28;
   return '<svg class="iceBlade lv'+level+'" viewBox="'+[-margin,-margin,w+2*margin,h+2*margin].join(' ')+'" aria-hidden="true">'+
     '<svg width="'+w+'" height="'+h+'" overflow="hidden"><image x="'+(-x)+'" y="'+(-y)+'" href="'+battleArt.source(atlas)+'" width="1536" height="1024"/></svg></svg>';
 }
 function card(id,i){
   const c=cards[id],level=levelOf(id),stage=iceIds.indexOf(id)+1;
   const next=stage&&cards[iceIds[stage]];
   const breaking=selected>=0&&cards[game.hand[selected]]?.returnFrom==='reserve';
   const count=Math.min(level+Number(!!cards[game.hand[selected]]?.base),game.handLimit-game.hand.length+1);
   const detail=breaking?'破壊で'+count+'枚引く':!stage?'合成済み':next?'次ターン → '+next.ice:'発射準備完了';
   const rim=stage&&level===5?'<span class="iceRim" aria-hidden="true"></span>':'';
   return btn('held:'+i,`<div class="art">${blade(level,!stage)}</div><b class="cost" data-term="コスト">0</b>
     <small>${terms('保留')}　${stage?'':'合成 '}${level===5?'MAX Lv.5':'Lv.'+level}</small><strong>${terms(c.name)}</strong>
     <div class="desc"><b>威力 ${game.displayedAttack(c.ice)}</b><br>${detail}</div>${rim}`,
     'card iceCard'+(!stage?' fusedIce':level===5?' maxIce':'')+(breaking?' breakable':''),game.canPlay(i,true)?'':'disabled');
 }
 // Normalized around the fighter, independent of plate height and party zoom.
 const positions=[[.58,-.31,-14],[-.58,-.24,-23],[.59,.19,5],[-.58,.24,-13],[-.31,-.5,-8]];
 const width=level=>[0,.29,.43,.32,.36,.39][level];
 function spear(id,i){
   const level=levelOf(id),merged=!iceIds.includes(id);
   return `<span aria-hidden="true" class="iceSpear${merged?' fusedIce':''}" data-slot="${i}" data-level="${level}" data-ice="${id}">${blade(level,merged)}</span>`;
 }
 function position(unit,current){
   const b=unit.getBoundingClientRect();
   const sprite=unit.querySelector('.sprite').getBoundingClientRect(),r=Math.min(sprite.width,sprite.height);
   if(!b.height||!b.width||!r)return;
   const stage=main.getBoundingClientRect(),narrow=stage.height>stage.width;
   for(const el of current){
     const place=+el.dataset.place,level=+el.dataset.level;
     const [x,y,angle]=positions[place];
     const w=r*width(level)*(narrow?.81:1);
     const cx=Math.max(stage.left+w*.56,sprite.left+sprite.width/2+r*(narrow?x*.93:x));
     const cy=sprite.top+sprite.height/2+r*(narrow&&place===4?-.68:y);
     Object.assign(el.style,{left:(cx-b.left)/b.width*100+'%',top:(cy-b.top)/b.height*100+'%',
       width:w/b.width*100+'%',rotate:(level<3?angle:angle*.34)+'deg'});
   }
 }
 if(typeof window!=='undefined')window.addEventListener('resize',()=>{
   if(typeof main==='undefined'||!main)return;
   for(const unit of main.querySelectorAll('.hero,.ally')){
     const current=unit.querySelectorAll('.iceSpear');
     if(current.length)position(unit,current);
   }
 });
 function sync(old,root=main,player=game){
   const current=root.querySelectorAll('.iceSpear');
   if(!current.length)return;
   const previous=Array.from(old).filter(el=>el.style.visibility!=='hidden');
   // Fusion consumes from the right, even when a full rack has no room to
   // make the extra shard. A replay never consumes the real held object.
   if(previous.length>player.reserve.length){
     const broken=player.events?.find(ev=>ev[2]==='breakIce');
     if(broken)previous.splice(broken[1],1);
     else{
       const shot=player.events?.find(ev=>ev[2]==='iceShot'&&ev[3]!=null);
       if(shot)previous.splice(shot[3],1);
       else previous.splice(Math.max(0,player.reserve.length-1));
     }
   }
   const free=positions.map((_,i)=>i).filter(i=>!previous.some(el=>+el.dataset.place===i));
   const unit=current[0].parentElement;
   const reduce=matchMedia('(prefers-reduced-motion: reduce)').matches;
   for(const el of current){
     const i=+el.dataset.slot,level=+el.dataset.level;
     const place=previous[i]?+previous[i].dataset.place:free.shift();
     el.dataset.place=place;
     el.style.animationDelay=-(performance.now()+place*560)%3000+'ms';
     const button=player===game&&main.querySelector('[data-do="held:'+i+'"]');
     for(const type of ['pointerenter','pointerleave','focus','blur'])
       if(button)button.addEventListener(type,()=>el.classList.toggle('lit',button.matches(':hover,:focus-visible')));
     const before=Number(previous[i]?.dataset.level);
     if(!motion||reduce||before>=level&&previous[i]?.dataset.ice===el.dataset.ice)continue;
     const blade=before&&button&&button.querySelector(".iceBlade");
     if(blade)blade.animate([{scale:.48,filter:"brightness(2)"},{scale:1.13,offset:.7},{scale:1}],{duration:410}).playbackRate=effectSpeed();
     el.animate([{scale:before?.6:.05,opacity:.14,rotate:'-31deg',filter:'brightness(2.4)'},
       {scale:1.16,opacity:1,filter:'brightness(1.45)',offset:.65},{scale:1}],{duration:410,easing:'ease-out'}).playbackRate=effectSpeed();
     el.classList.add('crystallize');
   }
   position(unit,current);
 }
 function snapshot(selector,rect){
   const k=1280/rect.width;
   return Array.from(main.querySelectorAll(selector+' .iceSpear'),el=>{
     const b=el.getBoundingClientRect();
     return {el,x:(b.left+b.width*.5-rect.left)*k,y:(b.top+b.height*.5-rect.top)*k,
       level:+el.dataset.level,merged:el.classList.contains('fusedIce')};
   });
 }
 function duration(level){return charge[level]+travel[level]}
 function windup(level,ms=duration(level)){return ms*charge[level]/duration(level)}
 function recovery(level){return 235+level*31}
 function shot(id,from,to,at,available,image){
   const level=levelOf(id),ms=Math.min(duration(level),available);
   return {id,image,level,merged:!iceIds.includes(id),from,to,start:at-ms,duration:ms,
     charge:windup(level,ms),tail:recovery(level)};
 }
 return {draw,shot,card,spear,sync,snapshot,path,gem,crystal,duration,windup,recovery,atlas};
})();

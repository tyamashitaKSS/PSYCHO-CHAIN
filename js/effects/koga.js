'use strict';
// Densely stacked replays share a short sequence of impacts. Damage, wound and
// on-hit processing stay in Run. Never rewrite the recorded events.
const kogaFX=(()=>{
 const palette={攻:'#ff4957',追:'#64dfef',強:'#ffc557'};
 const image=name=>'koga/'+name+'.webp';
 // The first snarl and the steady, silent right head have separate frames.
 const poseName=(pose,rage)=>!rage?pose:pose==='stance'?'rage-ready':pose==='roar'?'rage-stance':'rage-'+pose;
 const poses=['stance','attack','power','guard','whistle','lunge','finish','hurt'];
 for(const form of ['','rage-'])for(const pose of poses){
   if(pose!=='stance')battleArt.register([form?'koga-rage':'koga'],null,image(form+pose));
 }
 for(let i=0;i<3;i++)battleArt.register(i===1?['koga-rage']:['koga','koga-rage'],null,image('cut-'+i));
 const current=new WeakMap();
 const reduced=()=>matchMedia('(prefers-reduced-motion: reduce)').matches;
 const eventsOf=(events,type)=>events.filter(e=>e[2]==='koga'&&e[1]===type);
 const hit=e=>e[0]>=0&&e[2]==='hit'&&Number.isFinite(e[3]);
 function collect(events){
   const groups=new Map(),result=[],notes=new Set();
   for(const e of events){
     if(e[2]==='koga'){
       if(!notes.has(e[1])){notes.add(e[1]);result.push(e)}
       continue;
     }
     if(!hit(e)){
       if(e[2]==='pulse'||e[2]==='sfx'){
         const key=e[2]+e[1];
         if(notes.has(key))continue;
         notes.add(key);
       }
       result.push(e);continue;
     }
     const key=e[0]+(e[4]||'');
     let row=groups.get(key);
     if(!row){
       row=[e[0],'','hit',0,e[4],0];groups.set(key,row);result.push(row);
     }
     row[3]+=e[3];row[5]++;
     row[1]=row[5]>1?'合計 '+row[3]+'（'+row[5]+' HIT）':'−'+row[3];
   }
   return result;
 }
 function cue(events,cardId){
   const combos=eventsOf(events,'combo'),orders=eventsOf(events,'order'),heads=eventsOf(events,'head');
   const c=cards[cardId],rage=eventsOf(events,'rage')[0],echo=eventsOf(events,'echo')[0];
   const victory=eventsOf(events,'victory').length>0;
   const full=eventsOf(events,'fullCombo')[0];
   const crown=eventsOf(events,'cerberus').length||c?.bossPower;
   const active=events.some(e=>e[2]==='activate');
   // One cut per action, even for CERBERUS or a long echo. The highest
   // actual combo takes precedence. A card's extra hits do not raise it.
   const featured=combos.reduce((pick,e)=>!pick||kogaKit.comboCount(e[3])>kogaKit.comboCount(pick[3])?e:pick,null);
   const rank=featured&&!victory?kogaKit.comboCount(featured[3]):0;
   const finisher=!!(full||rank===3||c?.special||victory||crown||combos.length>2);
   const guard=heads.some(e=>e[3]==='中');
   const bite=heads.some(e=>e[3]==='右');
   const moves=orders.length||heads.length||eventsOf(events,'rewrite').length;
   const attack=events.some(hit);
   const s=full||featured?kogaKit.commands[(full||featured)[3]%3]:orders.at(-1)?.[3]||heads.at(-1)?.[4]||'攻';
   const color=full?'#ffcc56':palette[s];
   const cut=!!(finisher||rage||combos.length);
   const voice=finisher||rage||active||moves||attack||cardId;
   const pose=rage?'roar':finisher?'finish':active?'power':combos.length?'lunge':attack?'attack':guard?'guard':bite?'lunge':'whistle';
   const caption=victory?'最後の遠吠え':full?'FULL COMBO!!':rank?kogaKit.comboCaption(featured[3]):
     rage?'暴走　×'+rage[3]:crown?'CERBERUS':echo?'二つの心臓　×'+echo[3]:c?.special?c.name:'';
   return {combos,rank,full:!!full,orders,heads,color,attack,guard,bite,rage,moves,cut,caption,finisher,voice,pose,s,
     intro:cut?(finisher||rage?405:rank===2?285:230):0,band:rage?1:finisher?2:0};
 }
 function change(sprite,pose,rage=sprite?.dataset.kgRage==='true'){
   if(!sprite)return;
   sprite.dataset.kgPose=pose;
   sprite.dataset.kgRage=String(rage);
   sprite.style.backgroundImage=battleArt.scene(image(poseName(pose,rage)));
 }
 function react(sprite,guard){
   current.get(sprite)?.cancel();
   change(sprite,guard?'guard':'hurt');
 }
 function flash(node,a,ms,delay=0){
   if(!node)return;
   const anim=node.animate(a,{duration:ms,delay,easing:'ease-out'});
   anim.playbackRate=effectSpeed();
   return anim;
 }
 // Read the recorded heads, even when the command queue has already been cleared.
 // Show the effects in order of activation, even if the same effect repeats.
 function signalHeads(sprite,job){
   if(!job.heads.length)return;
   const box=sprite.getBoundingClientRect();
   if(box.height<60)return;
   const hits=new Map();
   for(const e of job.heads)hits.set(e[3],(hits.get(e[3])||0)+e[6]);
   const strip=document.createElement('div');
   strip.className='kgSignals';
   strip.setAttribute('aria-hidden','true');
   strip.style.left=(box.left+box.width*.5)+'px';
   strip.style.top=(box.top+box.height*.81)+'px';
   const icons={
     左:'M3 22Q7 7 18 2Q12 9 3 22M11 21Q14 8 23 6Q19 10 11 21',
     中:'M12 1L22 5V11Q21 18 12 23Q3 18 2 11V5ZM12 5V19Q18 15 18 8Z',
     右:'M12 1C10 6 4 11 4 15A8 8 0 0 0 20 15C20 11 14 6 12 1M8 13Q9 18 14 19Q7 20 8 13'
   };
   let i=0;
   for(const [h,n] of hits){
     const label=document.createElement('b');
     label.style.color=palette[kogaKit.commands[kogaKit.heads.indexOf(h)]];
     label.innerHTML='<svg aria-hidden="true" viewBox="0 0 24 24"><path fill="currentColor" fill-rule="evenodd" d="'+icons[h]+'"/></svg>'+({左:'追加攻撃',中:'自動防御',右:'傷'})[h]+(n>1?' ×'+n:'');
     strip.append(label);
     const a=label.animate([
       {opacity:0,translate:'-18% 12%',scale:.8},
       {opacity:1,translate:'0 0',scale:1.08,offset:.17},
       {opacity:1,translate:'0 0',scale:1,offset:.72},
       {opacity:0,translate:'0 -24%',scale:1}
     ],{delay:Math.min(200,job.intro*.45)+i++*42,duration:job.cut?590:465,fill:'both',easing:'ease-out'});
     a.playbackRate=effectSpeed();
     if(i===hits.size)a.onfinish=a.oncancel=()=>strip.remove();
   }
   document.getElementById('effects').append(strip);
 }
 function cast(unit,actor,events,flight,cardId){
   if(!motion||!unit||reduced())return 0;
   const job=flight?.kg||cue(events,cardId);
   const sprite=unit.querySelector('.kgSprite');
   if(!sprite||!job.voice)return 0;
   const ms=Math.max((flight?.impact||0)+190,job.cut?job.intro+360:385);
   const rage=!!(job.rage||actor.koga?.rage||sprite.dataset.kgRage==='true');
   const step=job.pose==='lunge'||job.pose==='attack'||job.pose==='finish';
   const wind=(job.intro+70)/ms;
   current.get(sprite)?.cancel();
   change(sprite,job.pose,rage);
   signalHeads(sprite,job);
   const anim=flash(sprite,[
     {translate:'0 0'},{translate:step?'-3% 1%':'0 1%',offset:wind*.62},
     {translate:step?(job.cut?'15% -1%':'7% -1%'):'0 -1%',offset:wind,filter:'drop-shadow(0 0 12px '+job.color+') brightness(1.22)'},
     {translate:step?'4% 0':'0 0',offset:Math.max(.79,wind+.06)},{translate:'0 0'}
   ],ms);
   current.set(sprite,anim);
   anim.onfinish=()=>{
     if(current.get(sprite)===anim){current.delete(sprite);change(sprite,'stance',rage)}
   };
   const gauge=main.querySelector('.kgGauge');
   if(gauge&&unit.id==='unit-1'){
     const node=job.rage?gauge.querySelector('.kgState'):job.combos.length?gauge.querySelector('.kgCount'):
       job.moves?gauge.querySelector('.kgQueue'):main.querySelector('.bloodSeal>div');
     flash(node,[{scale:1},{scale:1.13,filter:'brightness(2)',offset:.36},{scale:1}],330,job.intro);
   }
   return ms;
 }
 // Each cut has a single lifetime. Its children only animate within that
 // lifetime, so a subsequent card can replace all the moving pieces at once.
 function comboPanels(el,job,speed){
   const rank=job.full?3:job.rank;
   const layer=(host,cls,art)=>{
     const node=document.createElement('span');
     node.className=cls;
     if(art!=null)node.style.backgroundImage=battleArt.background(image('cut-'+art));
     host.append(node);return node;
   };
   const play=(node,frames,duration,delay=0)=>{
     const a=node.animate(frames,{duration,delay,fill:'both',easing:'cubic-bezier(.19,.8,.24,1)'});
     a.playbackRate=speed;
   };
   if(rank===2){
     // Two halves close like a pair of jaws, then cross at the seam.
     const left=layer(el,'kgLead',0),right=layer(el,'kgChase',2);
     play(left,[{translate:'-32% 0'},{translate:'0 0'}],270);
     play(right,[{translate:'36% 0'},{translate:'0 0'}],260,65);
     for(let i=0;i<2;i++){
       const edge=layer(el,'kgSplit');
       edge.style.left=(45+i*1.6)+'%';
       play(edge,[{translate:i?'-11% 130%':'11% -130%',opacity:0},
         {translate:'0 0',opacity:1,offset:.48},{translate:'0 0',opacity:i ? .42 : .93}],425,95+i*90);
     }
   }
   if(rank===3){
     const leader=layer(el,'kgKing',2);
     play(leader,[{translate:'-14% 0',scale:1.18},{translate:'0 0',scale:1}],460);
     const trio=layer(el,'kgTrio');
     // Keep all three sets of eyes in view even when the band is very tall.
     for(const [part,delay,from] of [['Left',55,'-21% 0'],['Right',155,'21% 0'],['Center',265,'0 -40%']]){
       const panel=layer(trio,'kgMuzzle kgMuzzle'+part);
       const face=layer(panel,'kgFace',1);
       play(panel,[{translate:from,opacity:0},{translate:'0 0',opacity:1}],260,delay);
       play(face,[{scale:1.32,filter:'brightness(1.9)'},{scale:1,filter:'brightness(1)'}],530,delay);
       const eye=layer(panel,'kgGlint');
       play(eye,[{scale:'.1 .55',opacity:0},{scale:'1 1',opacity:.94,offset:.37},
         {scale:'1.5 .3',opacity:0}],515,delay+165);
     }
     for(const side of ['Left','Right']){
       const tear=layer(trio,'kgRift kgRift'+side);
       play(tear,[{scale:'1 0'},{scale:'1 1'}],160,280);
     }
     play(trio,[{translate:'0 0'},{translate:'-.35% 2%'},{translate:'.27% -2%'},{translate:'0 0'}],175,job.intro+155);
   }
   if(job.full){
     const medals=layer(el,'kgComplete');
     for(let i=0;i<9;i++){
       const mark=layer(medals,'kgMedal');
       mark.style.backgroundImage=battleArt.background(image('combo-'+[6,7,8,3,4,5,0,1,2][i]));
       play(mark,[{translate:'0 125%',opacity:0},{translate:'0 0',opacity:1}],245,220+i*52);
     }
   }
   const sweep=layer(el,'kgSweep');
   play(sweep,[{translate:'-120% 0',opacity:0},{opacity:rank===3 ? .78 : .56,offset:.35},{translate:'150% 0',opacity:0}],rank===3?760:530,rank===3?345:80);
 }
 // A horizontal strip in the upper part of the arena leaves cards and health visible.
 // The banner may outlast the strike. Keep its reading time independent of
 // the impact/SE clock and let a new cut replace an earlier one immediately.
 let currentRibbon;
 function ribbon(job,field){
   if(!field)return;
   if(currentRibbon){
     // cancel events arrive on a later animation frame.
     currentRibbon.effect.target.remove();
     currentRibbon.cancel();
   }
   const r=field.getBoundingClientRect(),thin=r.width<630;
   const el=document.createElement('div');
   el.className='kgRibbon';
   el.setAttribute('aria-hidden','true');
   const rank=job.full?3:job.rank;
   const size=rank===3?Math.max(106,r.width*.152):rank===2?Math.max(78,r.width*.127):Math.max(thin?65:80,r.width*.115);
   const h=Math.min(r.height*(rank===3 ? .49:rank===2 ? .41:thin ? .25:.36),size);
   const speed=effectSpeed();
   el.style.cssText='left:'+r.left+'px;top:'+(r.top+r.height*.07)+'px;width:'+r.width+'px;height:'+h+'px;--light:'+job.color;
   if(rank<2)el.style.backgroundImage=battleArt.background(image('cut-'+job.band));
   const name=document.createElement('b');
   if(rank){
     el.dataset.rank=rank;
     comboPanels(el,job,speed);
     el.classList.add('kgComboCut');
     if(job.full){
       el.classList.add('kgFullCut');
       name.innerHTML='<em>FULL</em> COMBO!!';
     }else{
       const [move,count,word]=job.caption.split(' ');
       const number=document.createElement('em');
       number.textContent=count;
       name.append(move+' ',number,' '+word);
     }
   }else name.textContent=job.caption;
   el.append(name);
   document.querySelector('#effects').append(el);
   const enter=rank===3?180:rank===2?145:115,leave=rank===3?220:155;
   const hold=Math.max(job.full?1670:0,job.finisher||job.rage?1200:1040,[0,1040,1150,1400][rank])*Math.max(1,speed*.8);
   const duration=enter+hold+leave;
   const open='polygon(0 0,100% 0,100% 100%,0 100%)';
   const closed=rank===3?'polygon(0 51%,100% 43%,100% 45%,0 53%)':
     rank===2?'polygon(48% 0,49% 0,43% 100%,42% 100%)':'polygon(0 0,2% 0,0 100%,0 100%)';
   const a=el.animate([
     {clipPath:closed,opacity:0,easing:'ease-out'},
     {clipPath:open,opacity:1,offset:enter/duration},
     {clipPath:open,opacity:1,offset:1-leave/duration,easing:'ease-in'},
     {clipPath:rank===3?closed:'polygon(100% 0,100% 0,100% 100%,98% 100%)',opacity:0}
   ],{duration,fill:'both'});
   currentRibbon=a;
   a.playbackRate=speed;
   a.onfinish=a.oncancel=()=>{
     if(currentRibbon===a)currentRibbon=null;
     el.remove();
   };
 }
 // Curved claw marks, closing jaws and a protective ring use the same clock as hitFX.
 function arc(c,x,y,r,start,length,width,color){
   c.beginPath();c.arc(x,y,Math.max(0,r),start,start+length);
   c.lineWidth=width;c.strokeStyle=color;c.stroke();
 }
 function mark(c,point,age,s,heavy,side){
   const t=age/335;
   if(t<0||t>=1)return;
   const color=palette[s],size=Math.max(.55,Math.min(1.45,point.size/240))*(heavy?1.18:.84);
   c.save();c.translate(point.x,point.y);c.scale(size,size);
   c.shadowBlur=10;c.shadowColor=color;c.globalAlpha=Math.min(1,5*(1-t));
   c.rotate((s==='追' ? .2:s==='強'?-.32:.67)*side);
   if(s==='強'){
     const gap=6+Math.max(0,1-4*t)*105+12*t;
     for(const flip of [-1,1]){
       c.save();c.scale(flip,flip);
       for(let i=-2;i<=2;i++){
         c.save();c.translate(i*32,-gap+Math.abs(i)*4);c.rotate(.13*i);
         c.fillStyle=i%2?'#ffe3ac':'#fff6d7';
         c.beginPath();c.moveTo(-12,-52);c.quadraticCurveTo(-2,-47,11,-46);
         c.quadraticCurveTo(12,-24,-8,i%2?-5:12);c.quadraticCurveTo(-2,-10,-12,-52);c.fill();
         c.restore();
       }
       arc(c,0,32-gap,106,-2.54,1.94,4,color);c.restore();
     }
   }else{
     for(let j=-1;j<=1;j++){
       c.save();c.translate(j*(21+10*t),-j*10);c.rotate(-.06*j);
       const reach=90+34*(1-j*j)+34*t;
       const end=reach*Math.min(1,t*8);
       for(const [thick,fill] of [[10,color],[3,'#fff9e7']]){
         c.beginPath();c.moveTo(8,-reach);
         c.bezierCurveTo(-10-thick,-54,-10-thick,45,4,end);
         c.bezierCurveTo(-10+thick,40,-10+thick,-45,8,-reach);
         c.fillStyle=fill;c.fill();
       }
       c.restore();
     }
   }
   c.shadowBlur=0;c.globalAlpha=1-t;
   for(let j=0;j<(heavy?20:10);j++){
     const v=j*2.397,d=18+(56+72*(j%5)/5)*Math.sqrt(t);
     const dx=Math.cos(v),dy=Math.sin(v);
     c.fillStyle=j%3?color:'#fff0c3';
     c.beginPath();c.ellipse(d*dx,d*dy+t*t*40,2+8*(1-t),1.9,v,0,Math.PI*2);c.fill();
   }
   c.restore();
 }
 // A single radial blow on the last contact. The debris stays on the
 // effects canvas, with no screen translation or full-screen white flash.
 function breakRing(c,p,age,color){
   const t=age/415;
   if(t<0||t>=1)return;
   const size=Math.min(1.55,Math.max(.58,p.size/215));
   const spread=1-(1-t)**3;
   c.save();c.translate(p.x,p.y);c.scale(size,size);c.globalCompositeOperation='lighter';
   c.globalAlpha=(1-t)**2;
   const glow=c.createRadialGradient(0,0,0,0,0,156);
   glow.addColorStop(0,'#fff5cf');glow.addColorStop(.3,color+'ab');glow.addColorStop(1,color+'00');
   c.fillStyle=glow;c.fillRect(-156,-156,312,312);
   for(let j=0;j<3;j++){
     const angle=2*Math.PI*j/3-.25+t*.54;
     arc(c,0,0,15+spread*106,angle,1.7,8*(1-t),'#ffc679');
     arc(c,0,0,25+spread*110,angle+.12,1.05,2.2,color);
   }
   for(let j=0;j<32;j++){
     const angle=j*2.39996,dist=28+spread*(68+((j*43)%125));
     const length=5+(1-t)*(j%4?23:98);
     c.save();c.rotate(angle);c.translate(dist,0);
     c.fillStyle=j%3===0?color:j%2?'#ffbd49':'#fff3c9';
     c.beginPath();c.moveTo(-length,0);c.lineTo(0,-1.7);c.lineTo(length*.26,0);c.lineTo(-4,1.9);c.fill();
     c.restore();
   }
   c.restore();
 }
 function halo(c,p,age,job){
   const t=age/490;
   if(t<0||t>=1)return;
   const color=job.guard?'#84edff':job.rage?'#ffb338':job.color;
   const size=Math.max(45,p.size*.5);
   c.save();c.translate(p.x,p.y);
   c.shadowBlur=12;c.shadowColor=color;c.globalAlpha=Math.sin(Math.PI*t);
   if(job.guard||job.cut){
     c.save();
     c.scale(job.guard ? .73:1,job.guard?1:.35);
     if(!job.guard)c.translate(0,size*2);
     for(let j=0;j<3;j++){
       const a=j*2.094+t*.95;
       arc(c,0,0,size*(.84+.18*t),a,1.9,4,color);
       arc(c,0,0,size*(.81+.18*t),a,.94,2,'#fff4d2');
     }
     c.restore();
   }
   for(let j=0;j<14;j++){
     const a=j*2.39,dx=Math.sin(a)*size*(1.05-.43*t),dy=(1-t*1.85-.4*Math.cos(a))*size;
     c.fillStyle=j%3?color:'#fff4d5';
     c.beginPath();c.ellipse(dx,dy,2.4,3+7*t,dx/size*.3,0,Math.PI*2);c.fill();
   }
   c.restore();
 }
 function draw(flight,units,from,impacts,job){
   const rect=main.getBoundingClientRect(),width=rect.width,height=rect.height;
   if(!width||!height)return;
   const layer=document.createElement('canvas');
   const ratio=battleArt.overlayScale(width,height);
   layer.width=Math.round(width*ratio);layer.height=Math.round(height*ratio);
   layer.style.cssText='pointer-events:none;position:fixed;z-index:8;left:'+rect.left+'px;top:'+rect.top+'px;width:'+width+'px;height:'+height+'px';
   layer.setAttribute('aria-hidden','true');
   document.querySelector('#effects').prepend(layer);
   const c=layer.getContext('2d'),start=performance.now(),scale=Math.min(width/980,height/680);
   if(!c){layer.remove();return}
   const unit=p=>({...p,x:(p.x-rect.left)/scale,y:(p.y-rect.top)/scale,size:p.size/scale});
   const enemies=units.map(unit),source=unit(from),speed=effectSpeed();
   c.scale(scale*ratio,scale*ratio);
   if(job.cut)ribbon(job,main.querySelector('.field'));
   function frame(now){
     const elapsed=Math.max(0,now-(flight.fxStart??start))*speed;
     if(elapsed>Math.max(job.intro+530,flight.impact+(job.full||job.rank===3?420:345))||!motion||!layer.isConnected||!main.querySelector('.battle')){layer.remove();return}
     c.clearRect(0,0,width/scale,height/scale);
     if(job.voice)halo(c,source,elapsed-job.intro*.38,job);
     for(const [i,delay,s,side] of impacts){
       const to=enemies.find(e=>e.i===i);
       if(!to)continue;
       const t=(elapsed-delay+145)/145;
       if(t>0&&t<1){
         const x=source.x+source.size*.22,y=source.y-source.size*.13;
         const dx=to.x-x,dy=to.y-y,delta=Math.min(55,Math.abs(dx)*.16)*side;
         const at=u=>[x+u*dx,y+u*dy-Math.sin(u*Math.PI)*delta];
         c.save();c.lineCap='round';c.shadowBlur=12;c.shadowColor=palette[s];
         for(const [w,tint] of [[5,palette[s]],[1.9,'#fff2cb']]){
           c.strokeStyle=tint;c.lineWidth=w;
           c.beginPath();
           for(let n=0;n<=10;n++)c.lineTo(...at(Math.max(0,t-.4+n*.04)));
           c.stroke();
         }
         c.restore();
       }
       if((job.full||job.rank===3)&&delay===flight.impact)breakRing(c,to,elapsed-delay,job.color);
       mark(c,to,elapsed-delay,s,job.cut,side);
     }
     for(const hit of flight.hits)hitFX.draw(c,hit,enemies,elapsed);
     requestAnimationFrame(frame);
   }
   requestAnimationFrame(frame);
 }
 function flight(events,selector,cardId){
   const job=cue(events,cardId);
   const count=events.reduce((n,e)=>n+Number(hit(e)),0);
   if(!job.voice&&!job.attack)return null;
   const compact=count>7||job.combos.length>3;
   const shown=compact?collect(events):events;
   const reducedMotion=reduced();
   const beat=job.intro+155;
   const result={kg:job,shown,delays:new Map(),lances:new Set(),hits:[],impact:reducedMotion?0:beat};
   if(reducedMotion)return result;
   const timings=new Map(),impacts=[];
   let s=job.s;
   function strike(i,order){
     const n=timings.get(i)||0;
     timings.set(i,n+1);
     const delay=beat+n*(job.rank>=2?110:78);
     result.impact=Math.max(result.impact,delay);
     impacts.push([i,delay,order,n%2?-1:1]);
     return delay;
   }
   for(const e of shown){
     if(e[2]==='koga'&&!compact){
       if(e[1]==='order')s=e[3];
       if(e[1]==='combo')s=kogaKit.commands[e[3]%3];
     }
     if(!hit(e))continue;
     if(compact){
       const marks=Math.min(3,e[5]);
       for(let j=1;j<marks;j++)strike(e[0],job.combos.length>2?kogaKit.commands[j-1]:s);
     }
     result.delays.set(e,strike(e[0],s));
   }
   if(job.bite&&!impacts.length)for(const e of job.heads)if(e[0]>=0&&!timings.has(e[0]))strike(e[0],e[4]);
   if(eventsOf(events,'victory').length)for(const el of main.querySelectorAll('.foe'))strike(+el.id.slice(4),'強');
   const point=el=>{
     const r=(el.querySelector('.sprite')||el).getBoundingClientRect();
     return {i:Number(el.id.slice(4)),x:r.left+r.width*.5,y:r.top+r.height*.51,size:r.height};
   };
   const source=main.querySelector(selector);
   if(source)draw(result,[...main.querySelectorAll('.foe')].map(point),point(source),impacts,job);
   return result;
 }
 return {flight,change,react,cast,collect,poseName};
})();

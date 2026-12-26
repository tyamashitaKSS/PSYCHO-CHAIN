'use strict';
// 氷室 刹那 — one clock for the actor, cut-in, projectiles, damage and sound.
// Resolve only committed events. Never roll a new target or replay the rules.
const iceStyle=(()=>{
 const {glow,stroke,star,ring,ribbon,enemyCell,opponent}=yatoStyle.ink;
 const {sin,cos,PI:pi}=Math,tau=pi*2;
 const clamp=x=>Math.max(0,Math.min(1,x)),part=(t,a,b)=>clamp((t-a)/(b-a));
 const out=t=>1-(1-t)**3,mix=(a,b,t)=>a+(b-a)*t;
 const windowAt=(t,a,b,c,d)=>part(t,a,b)*(1-part(t,c,d));
 const ice='#62edff',snow='#e6fbff',blue='#5595ff',gold='#ffcd72',lilac='#c69aff',night='#060b23';
 const file=name=>'ice/'+name+'.webp';
 const baseFiles=[file('poses'),iceFX.atlas,file('frost')];
 const extras=['time','echo','still','realms','relics','dragon'].map(file);
 // Eye positions within the individual strips. Three rows per sheet, with
 // no lettering baked into the image. Both WebP sizes share these UVs.
 const eyes={
   frost:[[.695,.332],[.614,.356],[.65,.314]],
   time:[[.612,.24],[.675,.37],null],
   echo:[[.672,.43],[.525,.369],[.576,.25]],
   still:[[.778,.35],[.646,.29],[.658,.31]]
 };
 // name, motif, face, accent, contact, recovery, cut-in, landscape (0 ice / 1 time).
 const rares=[
   ['ice_氷竜咆哮','dragon','frost',0,ice,997,537,588,0],
   ['blizzard','storm','frost',1,'#86bdff',727,450,468,0],
   ['ice_氷蝶乱舞','wings','frost',2,'#c7abff',708,484,430,0],
   ['ice_終末時計','doom','time',0,gold,1080,602,605,1],
   ['ice_時間跳躍','jump','time',1,'#63ffdf',355,317,336],
   ['ice_零時の鐘','bell','time',2,'#ffe197',568,378,411],
   ['leap','leap','echo',0,'#64ffea',560,337,374],
   ['ice_永劫回帰','return','echo',1,lilac,465,363,381],
   ['haste','liberate','echo',2,'#ffa998',303,260,297],
   ['ice_永久凍土','tundra','still',0,'#91e6ff',536,388,392],
   ['ice_絶対零時','midnight','still',1,'#86baff',456,346,374],
   ['ice_無限の刹那','infinite','still',2,'#e4b4ff',721,440,456,1]
 ].map(([id,motif,sheet,row,color,first,tail,cutMs,land])=>({
   id,motif,sheet,row,color,first,tail,cutMs,land,rare:motif
 }));
 const rareById=new Map(rares.map(a=>[a.id,a]));
 const groups={
   edge:'ice_氷刃 ice_逆行斬 ice_刻み直し',
   stakes:'shatter pierce ice_氷杭 ice_氷雨の矢',
   rain:'sleet ice_針の雨 ice_雪崩',
   wave:'chill ice_寒波 ice_氷結連鎖 zero',
   clock:'ice_時の楔 ice_秒針 ice_時差 ice_過去への一撃',
   weight:'ice_時の重み ice_星落とし ice_氷河落とし',
   freeze:'ice_霜柱 ice_底冷え ice_凍土形成 ice_冷却',
   strike:'frost ice_吹雪の欠片',
   split:'ice_時間断裂',
   ward:'icewall ice_氷牢 ice_透氷 ice_雪隠れ snow winter ice_氷鏡の盾 ice_氷刻の盾 ice_記憶の凍結 def_時の防壁 def_静止する時間 def_氷河装甲 def_逆行障壁',
   forge:'lance amane_lance spawn ice_氷晶採取 ice_白夜 ice_蒼月の槍 ice_冬至',
   growth:'ice_早送り ice_極低温 ice_加速結晶 grow compress',
   fuse:'merge',release:'ice_shatterDraw',
   rewind:'repeat future ice_反転時計 ice_氷晶再構築 ice_時間転移 ice_未来観測 ice_時間逆行 ice_timeFlow'
 };
 const patterns=new Map(Object.entries(groups).flatMap(([motif,ids])=>ids.split(' ').map(id=>[id,motif])));
 const ornament=a=>['wings','bell','return','tundra','storm','dragon'].includes(a.motif);
 function rareAssets(ids){
   const needed=new Set();
   for(const id of ids){
     const spec=rareById.get(cards[id]?.origin||cards[id]?.base||id?.replace(/\+$/,''));
     if(!spec)continue;
     needed.add(file(spec.sheet));
     if(spec.land!=null)needed.add(file('realms'));
     if(spec.motif==='dragon')needed.add(file('dragon'));
     if(ornament(spec))needed.add(file('relics'));
   }
   return [...needed];
 }
 // Group simultaneous area hits. A fresh shot always begins its own beat,
 // including replays which may have moved to a different living enemy.
 function score(events){
   const rows=[],cracks=new Map();
   let shot,previous;
   for(const event of events){
     const [i,,kind]=event;
     if(i<0)continue;
     if(kind==='iceShot'){shot=event;continue}
     if(kind==='ice'){cracks.set(i,event);continue}
     if(kind!=='hit')continue;
     if(!previous||shot||previous.shot||previous.hits.some(h=>h.i===i)){
       previous={shot,level:shot?iceLevel(shot[1]):0,hits:[]};rows.push(previous);
     }
     previous.hits.push({i,event,crack:cracks.get(i)});
     cracks.delete(i);shot=null;
   }
   return rows;
 }
 function select(cardId,card,events,base,reduced=false){
   const id=card?.origin||card?.base||cardId;
   const rare=rareById.get(id);
   const projectile=events.find(e=>e[2]==='iceShot');
   const motif=rare?.motif||(projectile?'shot':patterns.get(id));
   if(!motif)return base;
   const rows=score(events),level=projectile?iceLevel(projectile[1]):0;
   const flash=events.some(e=>e[2]==='eyeFlash'&&e[1]==='ice');
   const crack=events.some(e=>e[2]==='ice');
   const shot=motif==='shot',heavy=['weight','split','rain','fuse','release','wave'].includes(motif);
   const first=reduced?120:rare?.first??(shot?iceFX.duration(level):heavy?292:209);
   const tail=reduced?192:rare?.tail??(shot?iceFX.recovery(level):heavy?269:223);
   const interval=reduced?64:motif==='leap'?208:shot?162:rare?151:101;
   const count=Math.max(1,rows.length),gap=Math.min(interval,1040/Math.max(1,count-1));
   const beats=Array.from({length:count},(_,i)=>Math.round(first+i*gap));
   const ordinary={id,motif,color:motif==='clock'||motif==='rewind'||motif==='split'?gold:ice};
   const spec={...ordinary,...rare,ice:true,rows,beats,first,tail,reduced,ms:beats.at(-1)+tail,level,
     name:card?.name?.replace(/＋$/,'')||'',cutMs:reduced?0:rare?.cutMs||0};
   if(!rare&&flash&&!reduced){
     Object.assign(spec,{name:crack?'砕氷':'永久氷山',cutMs:Math.min(386,first+54),
       sheet:'frost',row:1,color:crack?'#acfcff':gold});
   }
   return spec;
 }
 function schedule(spec,events,flight){
   const {rows,beats,first}=spec,last=new Map(),delays=flight.delays;
   const contacts=[],shots=[];
   for(const [j,row] of rows.entries()){
     const at=beats[j];
     if(row.shot){
       const ev=row.shot,level=row.level;
       const fly=spec.reduced?0:Math.min(iceFX.duration(level),at,j>0||spec.motif==='leap'?344:Infinity);
       delays.set(ev,at-fly);
       row.launchAt=Math.round(at-fly+iceFX.windup(level,fly));
       shots.push({id:ev[1],i:ev[0],slot:ev[3],at,fly,level});
     }
     for(const h of row.hits){
       delays.set(h.event,at);
       if(h.crack)delays.set(h.crack,at);
       contacts.push({...h,time:at,shot:!!row.shot});
     }
   }
   for(const ev of events){
     const [i,label,kind]=ev;
     if(kind==='hit'&&i>=0)last.set(i,delays.get(ev));
     if(kind==='shield'||kind==='sfx'&&['block','create','freeze','shatter'].includes(label)){
       delays.set(ev,last.get(i)??first);
     }
   }
   flight.impact=beats.at(-1);
   return {contacts,shots};
 }
 function sheet(c,img,sx,sy,sw,sh,x,y,w,h){
   if(!img?.naturalWidth||w<=0||h<=0)return false;
   const iw=img.naturalWidth,ih=img.naturalHeight;
   c.drawImage(img,sx*iw,sy*ih,sw*iw,sh*ih,x,y,w,h);
   return true;
 }
 function gradient(c,x,y,w,h,vertical,colors){
   const g=c.createLinearGradient(x,y,vertical?x:x+w,vertical?y+h:y);
   for(const [at,col] of colors)g.addColorStop(at,col);
   c.fillStyle=g;c.fillRect(x,y,w,h);
 }
 function clip(c,x,y,w,h){
   c.beginPath();c.rect(x,y,w,h);c.clip();
 }
 function flake(c,x,y,r,a,color){
   if(r<.5)return;
   c.save();c.translate(x,y);c.rotate(a);
   c.beginPath();
   for(let j=0;j<6;j++){
     c.rotate(pi/3);c.moveTo(0,0);c.lineTo(0,r);
     for(const s of [-1,1]){
       c.moveTo(0,r*.43);c.lineTo(s*r*.22,r*.66);
       c.moveTo(0,r*.68);c.lineTo(s*r*.15,r*.83);
       c.moveTo(0,r*.78);c.lineTo(s*r*.073,r*.89);c.lineTo(0,r);
     }
   }
   c.strokeStyle=color;c.lineWidth=Math.max(1,r*.043);c.stroke();c.restore();
 }
 // The minutes advance independently from the outer ring. The long hand can
 // lock at midnight while the luminous particles keep moving.
 function clock(c,x,y,r,hand,turn,color,alpha=1,face=true){
   if(alpha<=0||r<=1)return;
   c.save();c.globalAlpha*=clamp(alpha);c.translate(x,y);
   c.save();c.rotate(turn);
   for(const d of [1,.969,.82,.801,.63])ring(c,0,0,r*d,d===1?color:snow+'99',d===1?2.6:1);
   c.lineCap='butt';
   for(let j=0;j<60;j++){
     const major=j%5===0;
     stroke(c,0,-r*.948,0,-r*(major?.835:.906),major?snow:color,major?3.8:1.25);
     if(major){
       c.beginPath();c.moveTo(-r*.028,-r);c.lineTo(0,-r*1.066);c.lineTo(r*.028,-r);c.lineTo(0,-r*.956);c.closePath();
       c.fillStyle=color;c.fill();
     }
     c.rotate(tau/60);
   }
   c.restore();
   if(face&&r>76){
     c.save();c.fillStyle=snow;c.font='bold '+r*.117+'px Georgia,serif';
     c.textAlign='center';c.textBaseline='middle';
     for(const n of ['XII','I','II','III','IV','V','VI','VII','VIII','IX','X','XI']){
       c.fillText(n,0,-.714*r);c.rotate(pi/6);
     }
     c.restore();
   }
   for(const [a,h,w] of [[hand*.2,.53,.061],[hand,.92,.036]]){
     c.save();c.rotate(a);c.beginPath();c.moveTo(0,-h*r);
     c.lineTo(w*r,-h*r*.66);c.lineTo(w*r*.4,-h*r*.54);c.lineTo(0,r*.17);
     c.lineTo(-w*r*.4,-h*r*.54);c.lineTo(-w*r,-h*r*.66);c.closePath();
     c.fillStyle=color;c.fill();c.strokeStyle=snow;c.lineWidth=1.3;c.stroke();c.restore();
   }
   star(c,0,0,r*.124,snow,turn);
   c.restore();
 }
 function halo(c,x,y,r,angle,col,a){
   if(a<=0||r<1)return;
   c.save();c.globalAlpha*=a;c.translate(x,y);c.scale(1,.23);c.rotate(angle);
   for(const k of [1,.942,.79])ring(c,0,0,r*k,col,k===1?4:2);
   for(let j=0;j<12;j++){
     c.rotate(pi/6);
     stroke(c,r*.81,0,r*.97,0,snow,1.6);
     stroke(c,r,0,0,r,col+'75',1.8);
   }
   c.restore();
 }
 function title(c,label,x,y,size,limit,color){
   c.save();c.translate(x,y);c.textAlign='center';c.textBaseline='middle';
   c.font='900 '+size+'px "Yu Mincho","Hiragino Mincho ProN","MS PMincho",serif';
   const g=c.createLinearGradient(0,-size*.52,0,size*.52);
   for(const [at,col] of [[0,color],[.24,'#ffffff'],[.55,'#ffffff'],[1,color]])g.addColorStop(at,col);
   c.strokeStyle='#070f2a';c.lineJoin='round';c.lineWidth=7;
   c.strokeText(label,0,0,limit);c.fillStyle=g;c.fillText(label,0,0,limit);
   c.restore();
 }
 function strip(c,s,ms){
   const {spec,face,H}=s,{cutMs,color,name,row,sheet:nameSheet,land}=spec;
   if(!cutMs||ms<=0||ms>=cutMs||spec.reduced||s.portrait)return;
   const t=ms/cutMs,enter=out(part(t,0,.21)),exit=part(t,.72,1)**2;
   const open=enter-exit,large=land!=null,phone=H>1160;
   const height=(large?256:spec.rare?204:152)*(phone?1.09:1);
   const mid=large?(phone?H*.318:H*.39):(phone?Math.max(153,s.body.y-s.body.h-198):Math.min(139,H*.17));
   const half=height*.5*(1-exit);
   c.save();c.globalAlpha*=open;
   if(large&&!s.stage){c.fillStyle='#040a2794';c.fillRect(0,0,1280,H)}
   c.translate(640,mid-48*exit);c.rotate(nameSheet==='time'||nameSheet==='echo'?.027:-.031);c.translate(-640,0);
   c.save();
   // Two diagonal knife edges part, then close in opposite directions.
   c.beginPath();const left=-290+1660*exit,right=-95+1680*enter;
   c.moveTo(left+93,-half);c.lineTo(right,-half);c.lineTo(right-126,half);c.lineTo(left,half);c.closePath();c.clip();
   c.fillStyle=night;c.fillRect(-50,-half,1380,2*half);
   const pupil=eyes[nameSheet][row],w=1346+82*(1-enter)+57*t,h=w*2/9;
   const x=(1280-w)/2+14*sin(t*pi);
   const y=Math.min(-half-1,Math.max(half+1-h,-h*(pupil?.[1]??.4)-height*.125));
   if(face?.naturalWidth){
     sheet(c,face,0,(row+.008)/3,1,.984/3,x,y,w,h);
     if(pupil){
       const px=x+w*pupil[0],py=y+h*pupil[1];
       const flash=sin(pi*part(t,.12,.77));
       c.save();c.globalCompositeOperation='lighter';c.globalAlpha*=flash;
       glow(c,px,py,39,color,.56);star(c,px,py,16,color,.21);
       ribbon(c,u=>[px+(u-.5)*341,py+(u-.5)*14],0,1,2.5,color,.87);c.restore();
     }
   }else{
     glow(c,935,0,370,color,.39);
     flake(c,935,0,132,t*.63,snow);
   }
   gradient(c,-42,-half,778,half*2,false,[[0,'#050b29fc'],[.36,'#071332e8'],[.65,'#09123fa1'],[1,'#07092500']]);
   c.save();c.translate(-67*(1-enter)-32*t,0);
   clock(c,89,11,167,1.3-1.75*t,-t*.54,color,.32);
   c.restore();
   const cx=284-58*(1-enter)+24*t;
   const lineY=large?-58:-43,wide=name.length>5;
   if(spec.rare){
     c.font='600 '+(large?23:20)+'px "Yu Mincho","Meiryo",serif';
     c.textAlign='center';c.textBaseline='middle';c.fillStyle=color;
     c.fillText('氷 室　刹 那',cx,lineY);
     for(const side of [-1,1]){
       stroke(c,cx+side*84,lineY,cx+side*171,lineY,color,1.4);
       star(c,cx+side*186,lineY,10,color);
     }
   }
   title(c,name,cx,spec.rare?25:6,large?(wide?69:91):wide?59:76,465,color);
   for(let j=0;j<18;j++){
     const u=(.618*j+t*.164)%1,dy=height*(.5-(j*.39+.13*t)%1);
     star(c,u*1380-44,dy,(2+j%6)*Math.abs(sin(j+t*6)),snow,t);
   }
   c.restore();
   c.save();c.globalCompositeOperation='lighter';
   for(const sign of [-1,1]){
     const v=sign*half;
     stroke(c,-32,v,1312,v,color,3.6);
     stroke(c,-32,v+7*sign,1312,v+7*sign,snow,1);
     const q=sign>0?1-t:t;
     star(c,q*1280,v,39,color,.08);
     ribbon(c,u=>[q*1280+(u-.5)*520,v],0,1,6,color,.94);
     for(let i=0;i<6;i++)iceFX.crystal(c,(i*262+q*183)%1320,v+sign*6,.04,20-i*1.8,4);
   }
   c.restore();
   if(exit>0)for(let j=0;j<22;j++){
     const d=(j%2?1:-1)*(half+exit*(43+27*(j%4)));
     iceFX.crystal(c,j*64-exit*90,d,exit*2+j,29*(1-exit),6);
   }
   c.restore();
 }
 // Crop, floor anchor, reference height and casting hand in the master.
 const poses=[
   [0,0,768,501,421,482,503,424,251],        // gather
   [768,0,768,499,1144,482,471,1304,23],    // raise
   [0,505,768,519,419,994,526,693,672],     // release
   [768,501,768,523,1141,997,482,1361,561]  // suspend
 ];
 const raised=new Set(['storm','wings','tundra','weight','bell','ward','forge','growth','rain','wave']);
 const suspended=new Set(['doom','infinite','jump','return','rewind','midnight','leap','liberate']);
 function movement(spec,b,ms){
   const {motif,first,beats}=spec,t=ms/first,hit=beats.findLast(at=>ms>=at-65)??first;
   const recoil=windowAt(ms,hit-92,hit,hit+36,hit+185),h=b.h;
   const end=1-part(ms,beats.at(-1)+spec.tail*.27,spec.ms);
   const up=raised.has(motif),hover=suspended.has(motif);
   const cast=part(t,.16,.53),lift=out(cast)*end;
   const release=t>(motif==='dragon'?.735:.69)&&!hover&&(!up||['storm','wave','rain'].includes(motif));
   const pose=t<.34?0:release?2:up?1:hover?3:t<.65?0:2;
   const dx=h*((release?.087:0)+.067*recoil-.036*(1-cast))*end;
   const dy=h*((hover?-.176:up?-.028:0)*lift-.024*recoil);
   const frame={...b,x:b.x+dx,y:b.y+dy,pose,alpha:windowAt(ms,0,26,spec.ms-88,spec.ms)};
   const [,,,,ax,ay,ref,hx,hy]=poses[pose];
   frame.hand={x:frame.x+h*(hx-ax)/ref,y:frame.y+h*(hy-ay)/ref};
   return frame;
 }
 function drawActor(c,s,b,opacity=1){
   const [u,v,w,h,x,y,ref]=poses[b.pose],k=b.h/ref;
   c.save();c.globalAlpha*=opacity;
   sheet(c,s.poses,u/1536,v/1024,w/1536,h/1024,b.x+(u-x)*k,b.y+(v-y)*k,w*k,h*k);
   c.restore();
 }
 function actor(c,s,b,ms){
   const {spec}=s,{first,color}=spec,t=ms/first;
   const a=windowAt(ms,0,first*.3,first,spec.ms);
   halo(c,b.x,s.body.y-2,b.h*.56*(.68+out(clamp(t))*.4),ms*.0025,color,a*.95);
   if(b.pose!==2||t<1)clock(c,b.x,b.y-b.h*.61,b.h*.45,t*3.83,-t*.4,color,a*.54,false);
   if(!s.poses?.naturalWidth||ms>=spec.ms)return;
   c.save();c.globalAlpha*=s.stage?1:b.alpha;
   if(b.pose===2||b.pose===3){
     const strength=windowAt(ms,first*.54,first*.83,first+32,first+142);
     for(let j=2;j>0&&strength>0;j--)drawActor(c,s,{...b,x:b.x-(b.pose===3?-1:1)*b.h*.14*j},strength*.24/j);
   }
   glow(c,b.x,b.y-b.h*.45,b.h*.68,blue,a*.48);
   drawActor(c,s,b);
   c.globalCompositeOperation='lighter';
   const charge=windowAt(ms,0,first*.39,first*.83,first+78);
   glow(c,b.hand.x,b.hand.y,b.h*.28,color,.7*charge);
   star(c,b.hand.x,b.hand.y,b.h*.14*charge,color,ms*.004);
   c.restore();
 }
 function relic(c,s,index,x,y,w,angle=0){
   // These four illustrations share a 1254 square source; the horizontal
   // divider is just above the midpoint on the left.
   const [u,v,sw,sh]=[[0,0,625,619],[632,0,622,612],[0,620,630,634],[631,621,623,633]][index];
   const h=w*sh/sw;
   c.save();c.translate(x,y);c.rotate(angle);
   if(!sheet(c,s.relics,u/1254,v/1254,sw/1254,sh/1254,-w/2,-h/2,w,h)){
     if(index===3)iceFX.gem(c,s.gems,4,false,0,0,0,w);
     else flake(c,0,0,w*.42,angle,s.spec.color);
   }
   c.restore();
 }
 function motes(c,ms,bounds,color,amount,drift=1){
   const {top,h}=bounds,alpha=c.globalAlpha;
   c.save();c.globalCompositeOperation='lighter';
   for(let i=0;i<amount;i++){
     const z=(i%7)/7,u=(i*.4863+ms*(.00016+.00027*z)*drift+3)%1;
     const x=1330*((i*.718+ms*.000048*(1+2*z))%1)-25;
     c.globalAlpha=alpha*(.33+.6*sin(pi*u));
     if(i%6===0)flake(c,x,top+h*u,6+z*11,i+ms*.001,color);
     else if(i%7===1)star(c,x,top+h*u,8+4*sin(ms*.012+i),color,i);
     else{c.fillStyle=i%2?color:snow;c.beginPath();c.arc(x,top+h*u,1.2+2.7*z,0,tau);c.fill()}
   }
   c.restore();
 }
 // A stage uses the same enemy snapshot as normal Yato. Leave multi-layer
 // opponents on the real field if a required sheet isn't available.
 function layout(H,units,doom=false){
   const h=Math.min(964,H),top=(H-h)*.46,k=Math.min(1.19,h/720);
   const y=top+h*.824,n=units.length,span=Math.min(476,261*(n-1));
   const body={x:301,y,h:314*k};
   const foes=units.slice().sort((a,b)=>a.x-b.x||a.y-b.y).map((u,j)=>{
     if(doom&&n===1){
       const size=257*k,foot=top+h*.55+.49*size;
       return {...u,foot,x:876,y:foot-.49*size,size};
     }
     const size=320*k*(n===1?1:Math.min(.786,1.82/n)),foot=y-(j%2)*29;
     return {...u,foot,x:n===1?940:911+span*(j/(n-1)-.5),y:foot-.49*size,size};
   });
   return {h,top,k,body,foes};
 }
 // On tall screens the portrait and title bookend the battlefield.
 // A diagonal wipe holds the eyes in frame all the way through contact.
 function portrait(c,s,ms){
   const {face,top,spec}=s,{row,color,cutMs}=spec;
   const [u,v]=eyes[spec.sheet][row];
   const t=part(ms,0,cutMs),p=out(part(t,0,.37)),pan=out(part(ms,0,spec.ms));
   const sh=top*(1.04+.14*(1-p)+.07*pan),w=sh*4.5;
   const x=Math.min(0,Math.max(1280-w,701-w*u-138*pan)),y=(top-sh)*.46;
   const px=x+w*u,py=y+sh*v;
   c.save();
   clip(c,0,0,1280,top);
   c.beginPath();c.moveTo(-230,0);c.lineTo(p*1590,0);c.lineTo(p*1590-226,top);c.lineTo(-230,top);c.clip();
   sheet(c,face,0,(row+.008)/3,1,.984/3,x,y,w,sh);
   gradient(c,0,0,1280,top,true,[[0,'#070f30a8'],[.29,'#070f3000'],[.62,'#040d2700'],[1,'#040b22f8']]);
   clock(c,98,top*.86,top*.49,ms*.004,-ms*.0008,color,.42);
   c.globalCompositeOperation='lighter';
   const flash=sin(pi*part(t,.08,.92))*.87+.12;
   glow(c,px,py,89,color,flash*.57);
   star(c,px,py,34*flash,color,.09);
   ribbon(c,u=>[px+(u-.5)*1328,py+(u-.5)*138],0,1,5*flash,color,flash);
   if(p<1)stroke(c,p*1590,0,p*1590-226,top,snow,10);
   c.restore();
 }
 function landscape(c,s,ms){
   const {H,top,h,realm,spec}=s,{color,land,first}=spec;
   const t=ms/spec.ms;
   c.fillStyle=night;c.fillRect(0,0,1280,H);
   if(top>0){
     const extent=Math.min(380,top*.7);
     glow(c,650,top+43,1020,land?'#503171':'#144c87',.83);
     glow(c,690,top+h,960,land?'#5b291e':'#102d62',.86);
     if(s.portrait)portrait(c,s,ms);
     else clock(c,640,top*.52,extent,ms*.0015,t*.51,color,.5);
     const bottom=H-top-h,foot=top+h+bottom*.45;
     if(bottom>160){
       c.save();clip(c,0,top+h,1280,bottom);
       clock(c,640,top+h+bottom*.98,Math.min(628,bottom*.91),-ms*.0026,t*1.2,color,.22);
       c.restore();
     }
     if(s.portrait||ms>spec.cutMs*.8){
       c.save();c.globalAlpha*=s.portrait?out(part(ms,36,192)):part(ms,spec.cutMs*.8,spec.cutMs+48);
       const size=Math.min(126,bottom*.28);
       if(s.portrait)title(c,'氷 室　刹 那',640,foot-size*.97,size*.34,384,color);
       title(c,spec.name,640,foot,size,858,color);
       for(const side of [-1,1]){
         star(c,640+side*493,foot,19,color);
         stroke(c,640+side*510,foot,640+side*640,foot,color,2);
         stroke(c,640+side*313,foot+size*.84,640,foot+size*.84,color,1.8);
       }
       flake(c,640,foot+size*.84,19,ms*.0014,snow);
       c.restore();
     }
     motes(c,ms,{top:0,h:H},color,48);
   }
   c.save();clip(c,0,top,1280,h);
   const zoom=1.018+.075*out(part(ms,0,first))+.012*t;
   const w=Math.max(h*1.86,1280)*zoom,sh=w*.5;
   const pan=(land?-1:1)*Math.min((w-1280)*.45,55)*(t-.5);
   sheet(c,realm,0,land*.5+.002,1,.495,640-w/2+pan,top+(h-sh)*.49,w,sh);
   gradient(c,0,top,1280,h,true,[[0,'#020a22bc'],[.21,'#02071913'],[.71,'#03041500'],[1,'#030415cb']]);
   if(land){
     clock(c,632,top+h*.25,h*.68,-ms*.0017,t*.93,gold,.21);
     glow(c,621,top+h*.63,509,'#ffa346',.23);
   }else{
     const aurora=u=>[1280*u,top+88+39*sin(u*5.2+ms*.001)];
     c.save();c.globalCompositeOperation='lighter';
     ribbon(c,aurora,0,1,46,ice,.13,false);c.restore();
   }
   motes(c,ms,s,color,74,land?-.58:1);
   c.restore();
   for(const y of [top+7,top+h-7]){
     stroke(c,0,y,1280,y,color,1.5);
     stroke(c,0,y+(y>H/2?-5:5),1280,y+(y>H/2?-5:5),color+'87',1);
   }
 }
 function enemies(c,s,ms){
   for(const unit of s.units){
     const {x,y,size,cell,foot,i}=unit;
     const at=s.contacts.findLast(hit=>hit.i===i&&hit.time<=ms)?.time;
     const d=at==null?Infinity:ms-at;
     const recoil=(1-out(part(d,0,242)))*Math.min(1,d/28);
     c.save();
     if(unit.dead&&at!=null)c.globalAlpha*=1-part(d,100,520);
     c.translate(x,foot);
     c.save();c.scale(1,.164);glow(c,0,0,size*.74,'#020510',.97);c.restore();
     c.translate(recoil*31,y-foot-recoil*13);
     c.rotate(.082*recoil);
     c.save();c.globalAlpha*=.19;c.translate(0,size*.632);c.scale(1,-.29);
     opponent(c,cell,size);c.restore();
     glow(c,0,0,size*.65,night,.63);
     opponent(c,cell,size);
     if(recoil){c.globalCompositeOperation='lighter';glow(c,0,0,size*.61,s.spec.color,recoil*.9)}
     c.restore();
   }
 }
 // The silhouette is rigid. The neck clears the summons, the muzzle opens
 // the breath, and the ice front reaches all the enemies on the same beat.
 function dragon(c,s,ms,b){
   const {spec,top,h,units}=s,first=spec.first,d=ms-first;
   const p=out(part(ms,first*.29,first-152)),fade=1-part(d,154,454);
   if(!p||!fade)return;
   const k=Math.min(1.09,h/720);
   const w=(544+92*p)*k;
   const x=b.x+(-56+310*p-34*part(d,0,184))*k;
   const y=top+h*.346+(1-p)*195+18*part(d,0,303);
   const alpha=clamp(p*2.2)*fade;
   c.save();c.globalAlpha*=alpha;
   c.save();c.translate(x,y);c.rotate(-.45+.57*p-.085*part(d,0,80));
   glow(c,-w*.31,-w*.08,w*.65,blue,.75);
   if(!sheet(c,s.dragon,0,0,1,1,-w*.884,-w*.321,w,w*2/3)){
     flake(c,-w*.25,-w*.01,w*.32,-ms*.001,ice);
   }
   c.globalCompositeOperation='lighter';
   star(c,-w*.069,-w*.103,23+6*cos(ms*.031),ice,-.06);
   c.restore();
   const load=windowAt(d,-412,-78,-23,179);
   c.save();c.globalCompositeOperation='lighter';
   glow(c,x,y,129,ice,load*.73);star(c,x,y,58*load,snow,ms*.005);
   for(let j=0;j<18;j++){
     const u=(j*.48+ms*.0027)%1,a=j*2.49+ms*.002;
     const r=136*(1-u);
     stroke(c,x+r*cos(a),y+r*sin(a),x+r*.8*cos(a),y+r*.8*sin(a),ice,2*load+.01);
   }
   for(const at of spec.beats){
     const age=ms-at,grow=part(age,-193,0),fall=part(age,112,336);
     if(!grow||fall===1)continue;
     for(const [j,u] of units.entries()){
       const q=Math.max(.62,1-.12*j);
       c.save();c.globalAlpha*=q*(1-fall);
       const beam=(v,lane=0)=>[mix(x,u.x,v),mix(y,u.y,v)-sin(v*pi)*44+lane*(9+v*26)*sin(13*v-ms*.014+j)];
       const end=grow+.15*part(age,0,126);
       for(const [width,col,a] of [[89,blue,.43],[48,ice,.75],[17,snow,.95]]){
         ribbon(c,v=>beam(v),fall,end,width*(1-fall),col,a);
       }
       for(let n=0;n<18;n++){
         const v=mix(fall,end,(n*.378+ms*.0031)%1);
         const [cx,cy]=beam(v,sin(n*4.8)*1.6);
         if(n%3)glow(c,cx,cy,(21+v*52)*(1-fall),n%2?blue:ice,.26);
         else iceFX.crystal(c,cx,cy,.28+n*.041,8+9*v,3,snow);
       }
       for(let n=-2;n<=2;n++)ribbon(c,v=>beam(v,n),fall*end,end,3+n%2,ice,.89);
       star(c,...beam(end),61,ice,ms*.015);
       c.restore();
     }
   }
   c.restore();c.restore();
 }
 // Individually seeded branches avoid noisy, flickering cracks between frames.
 function fracture(c,x,y,r,progress,col,seed=0){
   if(progress<=0)return;
   c.save();c.translate(x,y);c.rotate(seed);
   c.beginPath();
   for(let j=0;j<10;j++){
     c.rotate(.627);
     const len=r*(.69+.38*sin(j*7.77)),q=Math.min(6,progress*7-(j%2)*.84);
     c.moveTo(0,0);
     for(let i=1;i<=6&&i-1<q;i++){
       const k=Math.min(q,i),v=Math.sin(i*19+j*3)*len*.07;
       const a=len*k/6;
       c.lineTo(a,v);
       if(i===3||i===5){c.lineTo(a+r*.093,v+r*.125);c.moveTo(a,v)}
     }
   }
   c.lineWidth=5;c.strokeStyle=night+'a9';c.stroke();
   c.lineWidth=1.65;c.strokeStyle=col;c.stroke();c.restore();
 }
 function doom(c,s,ms){
   const {spec,foe:f}=s,d=ms-spec.first;
   const open=out(part(d,-752,-317)),release=part(d,0,398);
   const x=f.x,y=f.y-13,r=Math.min(232,Math.max(127,f.size*.81))*open;
   if(open<=0||release===1)return;
   c.save();c.globalAlpha*=open*(1-release);
   glow(c,x,y,r*1.21,'#2a1235',.85);
   const lock=part(d,-625,-127),a=-tau*(1-lock)**2;
   clock(c,x,y,r*(1+release*.43),a,lock*.51,gold,.96);
   c.save();c.globalCompositeOperation='lighter';
   for(let j=0;j<12;j++){
     const v=j*tau/12+pi*.5;
     const u=out(part(d,-625+j*23,-411+j*23));
     const arm=r*(1.69-u*.54)*(1-out(part(d,-98,0)));
     if(d<=0)iceFX.gem(c,s.gems,2,false,x+cos(v)*arm,y+sin(v)*arm,v+pi,r*.52*u);
     star(c,x+r*cos(v),y+r*sin(v),11+9*u,gold,v);
   }
   if(d<0)star(c,x+r*sin(a),y-r*cos(a),42*lock,gold);
   if(d>-140){
     const bright=windowAt(d,-140,-8,22,278);
     ribbon(c,t=>[x, y+(t-.5)*s.h*1.44],0,1,9+62*bright,gold,bright);
     ribbon(c,t=>[x+(t-.5)*884,y],0,1,22*bright,ice,.87);
     star(c,x,y,r*bright,snow,.01);
   }
   c.restore();
   if(d>=-109){
     fracture(c,x,y,r*1.18,out(part(d,-109,49)),snow,1.4);
     for(let j=0;j<24;j++){
       const theta=j*2.4,dist=r*(.93+out(release)*(.62+j%3*.34));
       const cx=x+dist*cos(theta),cy=y+dist*sin(theta)+96*release**2;
       iceFX.crystal(c,cx,cy,theta+release*5,9+(j%4)*5,3+j%4,j%3?blue:gold);
     }
   }
   c.restore();
 }
 function spikes(c,s,u,d,n=3){
   const k=out(part(d,-112,77)),a=1-part(d,104,381);
   if(!k||!a)return;
   const w=Math.min(215,Math.max(96,u.size*.7));
   c.save();c.globalAlpha*=a;
   for(let j=0;j<n;j++){
     const sign=j%2?1:-1,m=Math.ceil(j/2);
     const v=clamp(k-.12*m);
     if(!v)continue;
     const height=w*(1-.14*m);
     const x=u.x+sign*m*w*.39,y=u.y+u.size*.34;
     c.save();clip(c,x-height,y-height*1.3,height*2,height*1.33);
     relic(c,s,3,x,y+(1-v)*height-height*.43,height,sign*m*.27);
     c.restore();
   }
   halo(c,u.x,u.y+u.size*.36,w*k,d*.003,ice,a);
   c.restore();
 }
 function storm(c,s,ms){
   const d=ms-s.spec.first,a=windowAt(d,-522,-189,118,419);
   if(!a)return;
   c.save();c.globalAlpha*=a;
   for(let j=0;j<8;j++){
     const sweep=(j%2?-1:1);
     const curve=v=>[v*1540-160,s.top+s.h*.36+(j-3)*43+v*106+49*sin(v*4.6-ms*.006+j)];
     const p=(ms*.0016+j*.12)%1;
     ribbon(c,curve,.52*p,.57+.43*p,5+j%3*5,j%2?ice:snow,.52);
     const pos=curve(p);
     flake(c,...pos,10+4*(j%4),sweep*ms*.004,snow);
   }
   for(const f of s.units)for(let j=-3;j<=3;j++){
     const v=part(d,-300+Math.abs(j)*21,3+Math.abs(j)*29);
     const x=f.x+37*j+130*(1-v),y=f.y-(1-v)*s.h*.7;
     if(v>0&&v<1)iceFX.gem(c,s.gems,2,false,x,y,1.87,151-16*Math.abs(j));
   }
   c.restore();
 }
 function wings(c,s,b,ms){
   const d=ms-s.spec.first;
   const a=windowAt(d,-503,-279,189,450);
   if(!a)return;
   c.save();c.globalAlpha*=a;
   // The skill upgrades the real reserve. Show the same number of crystals
   // unfurling over the caster as the butterflies land on the foes.
   const rack=s.after||s.reserve;
   for(const [j,o] of rack.entries()){
     const u=out(part(d,-173+j*27,112+j*31)),angle=(j-(rack.length-1)*.5)*.49;
     if(!u)continue;
     const x=b.x+b.h*.76*sin(angle),y=b.y-b.h*(.74+.53*cos(angle)*u);
     glow(c,x,y,72*u,lilac,.59);
     iceFX.gem(c,s.gems,o.level,o.merged,x,y,angle*.35,83*u);
     star(c,x,y-28,38*(1-u),snow,ms*.003);
   }
   if(d>=-78)for(const unit of s.units){
     const u=out(part(d,-78,172));
     c.save();c.globalAlpha*=u*.8;
     flake(c,unit.x,unit.y,unit.size*.42*u,u*.5,ice);
     halo(c,unit.x,unit.y+unit.size*.41,unit.size*.72*u,u,lilac,.86);
     c.restore();
   }
   for(let j=0;j<15;j++){
     const phase=j*2.4,u=part(d,-478+j%5*33,152+j%4*61);
     const to=s.units[j%s.units.length]||s.foe;
     const curve=t=>[mix(b.x+54,to.x+112*cos(phase),t)+85*sin(t*7+phase),
       mix(b.y-b.h*.76,to.y-117*sin(phase),t)-Math.sin(t*pi)*(154+101*cos(phase))+37*sin(phase+t*9)];
     const [x,y]=curve(u);
     ribbon(c,curve,Math.max(0,u-.26),u,7,j%2?lilac:ice,.64);
     glow(c,x,y,66,lilac,.49);c.save();c.translate(x,y);c.rotate(.43+.52*sin(phase+ms*.006));
     // The two wings close about the body, with their own reflected highlights.
     const spread=.26+.74*Math.abs(cos(ms*.016+phase));
     const w=(j%5===0?123:53+25*(j%3))*(.48+.52*sin(pi*u));
     if(s.relics?.naturalWidth){
       for(const side of [-1,1]){
         c.save();c.scale(spread,1);
         sheet(c,s.relics,side<0?0:.25,0,.25,.493,side<0?-w*.5:0,-w*.5,w*.5,w);
         c.restore();
       }
     }else flake(c,0,0,w*.51,phase,lilac);
     c.restore();star(c,x+9,y+17,10*spread,snow,ms*.004);
   }
   c.restore();
 }
 function ringTime(c,s,b,ms){
   const {spec}=s,{motif,first,color}=spec,d=ms-first;
   const a=windowAt(ms,0,first*.49,first+53,spec.ms),p=out(part(ms,0,first));
   if(!a)return;
   const x=b.x,y=b.y-b.h*.55,r=b.h*.63;
   c.save();c.globalAlpha*=a;
   if(motif==='infinite'){
     const curve=u=>[630+465*sin(tau*u),y-18+154*sin(tau*2*u)];
     for(let j=0;j<2;j++){
       const t=ms*.00068+j*.5;
       ribbon(c,curve,t-.83,t,23,j?ice:lilac,.62);
       ribbon(c,curve,t-.5,t,7,gold,.92);
       star(c,...curve(t),51,j?gold:snow);
       clock(c,630+(j?1:-1)*341,y,175*p,(j?1:-1)*ms*.008,ms*.001,j?lilac:ice,.72);
     }
     for(let j=0;j<28;j++){
       const [u,v]=curve(ms*.00063+j/28);
       iceFX.crystal(c,u,v,j+ms*.004,6+j%5,4,lilac);
     }
   }else if(motif==='bell'||motif==='return'){
     const bell=motif==='bell',cx=Math.min(623,x+r*1.49),cy=y-(bell?18:0);
     clock(c,cx,cy,r*1.05*p,tau*p*(bell?1:-1),ms*.002,color,.9);
     glow(c,cx,cy,r*.9,color,.54);
     relic(c,s,bell?1:2,cx,cy,r*1.18*p,bell?.177*sin(ms*.018)*(d>0?a:1):pi*p);
     for(let j=0;j<4;j++){
       const v=part(d,-143+j*65,256+j*60);
       if(v>0&&v<1){
         c.save();c.globalAlpha*=1-v;
         ring(c,cx,cy+r*.41,38+v*544,gold,5-v*4,.26+v*.35);
         ring(c,cx,cy+r*.41,25+v*544,snow,1.3,.26+v*.35);
         c.restore();
       }
     }
     if(!bell)for(let j=0;j<7;j++){
       const t=ms*.008+j*tau/7;
       slip(c,cx+r*1.46*cos(t),cy+r*.74*sin(t),t*.58,37,color);
     }
   }else if(motif==='midnight'){
     clock(c,x,y,r*1.13*p,tau*(1-p),-p*1.1,color,.88);
     for(let j=-2;j<=2;j++){
       const cx=x+r*1.34+j*44,cy=y+r*.35+cos(j*1.3)*43;
       const a=sin(ms*.007+j*.36)*(1-p)*.67;
       c.save();c.translate(cx,cy-264);c.rotate(a);
       stroke(c,0,0,0,264,gold,1.3);
       iceFX.crystal(c,0,264,pi/2,51,14);
       star(c,0,264,18,color,d*.005);c.restore();
     }
     if(d>=0)fracture(c,x,y,r*1.55,out(part(d,0,153)),snow);
   }else if(motif==='liberate'){
     const q=out(part(d,-76,224));
     clock(c,x,y,r*p,tau*p,p,gold,.71);
     for(const side of [-1,1]){
       for(let j=0;j<11;j++){
         const dx=(j+.46)*29+q*(96+12*j);
         c.save();c.translate(x+dx*side,y-dx*.24*side-q*54*sin(j*1.6));
         c.rotate(-.24+side*q*(j%3-1));
         ring(c,0,0,23,gold,5,j%2?.18:.53);ring(c,0,0,25,snow,1,j%2?.18:.53);
         c.restore();
       }
     }
     star(c,x,y,98*(1-q),gold);
   }else{
     const leap=motif==='leap',count=leap?Math.max(1,Math.min(4,spec.beats.length)):3;
     clock(c,x,y,r*p,-tau*p,-ms*.003,color,.77);
     for(let j=0;j<count;j++){
       const t=part(ms,45+j*50,first+j*61);
       const cx=x+(j+1)*86*p,cy=y-j*12;
       c.save();c.globalAlpha*=(1-t*.76)*p*.63;
       ring(c,cx,cy,r*(.72+.1*j),color,4,.35,-.17);
       if(leap||motif==='jump')drawActor(c,s,{...b,x:cx,y:b.y-j*12,pose:3},.77);
       else slip(c,cx,cy,ms*.004+j*.34,58,color);
       c.restore();
     }
   }
   c.restore();
 }
 function slip(c,x,y,a,w,color){
   c.save();c.translate(x,y);c.rotate(a);
   c.fillStyle='#101b42';c.strokeStyle=color;c.lineWidth=1.7;
   c.fillRect(-w/2,-w*.71,w,w*1.42);c.strokeRect(-w/2,-w*.71,w,w*1.42);
   flake(c,0,0,.37*w,a,color);c.restore();
 }
 function handWave(c,s,ms){
   if(!s.hand||!['return','bell','jump','midnight','rewind','liberate','infinite','release'].includes(s.spec.motif))return;
   const {hand,spec}=s,a=windowAt(ms,spec.first-193,spec.first+7,spec.first+66,spec.ms);
   if(!a)return;
   c.save();c.globalAlpha*=a;c.globalCompositeOperation='lighter';
   for(let j=0;j<5;j++){
     const u=part(ms,spec.first-219+j*21,spec.first+49+j*17);
     const trace=v=>[mix(s.body.x,hand.x+(j-2)*87,v),mix(s.body.y-s.body.h*.51,hand.y-36,v)-92*sin(pi*v)];
     ribbon(c,trace,Math.max(0,u-.39),u,6,spec.color,.67);
     star(c,...trace(u),23,spec.color,ms*.003);
   }
   c.restore();
 }
 function forge(c,s,b,ms){
   const {spec}=s,{motif,first}=spec,p=out(part(ms,0,first));
   const col=motif==='fuse'?lilac:ice;
   const a=windowAt(ms,0,first*.42,first+53,spec.ms);
   const x=b.x+b.h*.4,y=b.y-b.h*.57;
   c.save();c.globalAlpha*=a;
   if(motif==='ward'||motif==='tundra'){
     c.save();c.translate(x,y);c.scale(.44,1);
     c.fillStyle='#3255be73';c.beginPath();
     for(let j=0;j<6;j++)c.lineTo(cos((j+.5)*pi/3)*b.h*.52*p,sin((j+.5)*pi/3)*b.h*.52*p);
     c.closePath();c.fill();c.lineWidth=4;c.strokeStyle=ice;c.stroke();
     flake(c,0,0,b.h*.42*p,ms*.001,snow);c.restore();
     for(let j=0;j<12;j++){
       const theta=j*pi/6+ms*.004;
       iceFX.crystal(c,x+b.h*.25*cos(theta),y+b.h*.5*sin(theta),theta,15*p,6*p);
     }
   }else if(motif==='release'){
     const o=s.reserve[s.broken]||b.hand;
     const q=part(ms,first*.42,first+117);
     iceFX.gem(c,s.gems,o.level||1,o.merged,o.x,o.y,ms*.005,107*(1-q));
     fracture(c,o.x,o.y,128,p,snow);
     for(let j=0;j<18;j++)iceFX.crystal(c,o.x+q*cos(j*2.4)*117,o.y+q*sin(j*2.4)*117,j+q,11,5);
   }else if(motif==='fuse'){
     // If there was a free slot the second input is the newly made shard.
     // Otherwise both inputs come from the right side of the old rack.
     const dest=s.after?.at(-1),v=part(ms,0,first);
     const fresh={x:b.x-b.h*.47,y:b.y-b.h*.8,level:1};
     const inputs=s.fused?s.reserve.slice(-2):[];
     if(!dest||s.reserve.length<=s.after.length)inputs.splice(0,inputs.length,...s.reserve.slice(-1),fresh);
     for(const [j,src] of inputs.entries()){
       const curve=u=>[mix(src.x,x,u)+sin(u*pi)*(j?-80:80),mix(src.y,y,u)-sin(u*pi*2)*(j?-55:55)];
       ribbon(c,curve,Math.max(0,v-.49),v,13,j?lilac:ice,.86);
       iceFX.gem(c,s.gems,src.level,src.merged,...curve(v),v*2,94*(1-v**3));
     }
     const join=out(part(ms,first-52,first+54)),fly=out(part(ms,first+39,spec.ms-36));
     const cx=dest?mix(x,dest.x,fly):x,cy=dest?mix(y,dest.y,fly)-49*sin(pi*fly):y;
     glow(c,cx,cy,128*join,col,.68);
     iceFX.gem(c,s.gems,dest?.level||1,s.fused,cx,cy,fly-.44,join*(121-42*fly));
     star(c,x,y,85*windowAt(ms,first-87,first,first+12,first+133),col,p);
   }else{
     clock(c,b.x,y,b.h*.57*p,ms*.017,ms*.003,col,.81,false);
     const targets=s.after||s.reserve;
     for(const [j,o] of targets.entries()){
       if(motif==='forge'&&j<s.reserve.length)continue;
       const v=out(part(ms,j*17,first+40));
       const cx=mix(b.hand.x,o.x,v),cy=mix(b.hand.y,o.y,v)-sin(v*pi)*51;
       glow(c,cx,cy,72,col,.76);
       flake(c,cx,cy,52*v,ms*.004,snow);
       star(c,cx,cy,29*v,snow);
     }
   }
   c.restore();
 }
 function assault(c,s,b,ms){
   const {spec,contacts}=s,{motif,first}=spec,targets=s.units;
   const t=ms/first;
   if(['wave','split','freeze','tundra'].includes(motif)){
     const a=windowAt(t,0,.55,1,spec.ms/first);
     c.save();c.globalAlpha*=a;
     for(const u of targets){
       if(motif==='freeze'&&s.foe!==u)continue;
       const r=Math.min(u.size*.61,118);
       flake(c,u.x,u.y,r*clamp(t),ms*.0015,ice);
       if(motif==='tundra')spikes(c,s,u,ms-first,3);
       if(motif==='split'){
         clock(c,u.x,u.y,r,5*t,t,gold,.8);
         fracture(c,u.x,u.y,r*1.39,part(t,.56,1),snow);
       }
     }
     const reach=Math.max(s.foe.x,...targets.map(u=>u.x))-b.x;
     for(let j=0;j<3;j++){
       const v=part(t,.15+j*.06,1.08);
       const path=u=>[b.x+u*reach*1.14,b.y-b.h*.47-54*sin(pi*u*2+j*.3)+25*j];
       ribbon(c,path,Math.max(v-.48,0),v,16+j*7,j?ice:blue,.74);
     }
     c.restore();
   }
   if(motif==='weight'&&s.reserve.length)for(const q of s.reserve){
     const v=part(t,0,.83);
     c.save();c.globalAlpha*=sin(pi*v);
     ribbon(c,u=>[mix(q.x,s.foe.x,u),mix(q.y,s.foe.y-127,u)-65*sin(pi*u)],0,v,7,ice,.65);
     c.restore();
   }
   for(const hit of contacts){
     if(hit.shot)continue;
     const f=hit.target,age=ms-hit.time;
     const progress=part(age,-Math.min(247,first),0),tail=1-part(age,0,213);
     if(progress<=0||!tail)continue;
     c.save();c.globalAlpha*=tail;
     const sign=hit.time===first?1:-1;
     if(motif==='edge'){
       const arc=u=>[f.x+mix(-142,154,u),f.y+sign*(107-205*u-62*sin(u*pi))];
       ribbon(c,arc,1-tail,progress,40,blue,.75);
       ribbon(c,arc,1-tail,progress,22,ice,.97);
       iceFX.gem(c,s.gems,2,false,...arc(progress),-.45*sign,145*tail);
     }else if(motif==='rain'){
       for(let j=-3;j<=3;j++){
         const v=part(age,-208+Math.abs(j*19),Math.abs(j*15));
         const x=f.x+33*j+72*(1-v),y=f.y-202*(1-v);
         stroke(c,x+53,y-167,x,y,ice,1.5);
         iceFX.gem(c,s.gems,2,false,x,y,1.87,107);
       }
     }else if(motif==='weight'){
       const y=f.y-183*(1-progress**2);
       halo(c,f.x,f.y+61,119*progress,ms*.003,ice,.9);
       iceFX.gem(c,s.gems,4,false,f.x,y,progress*.81,158*progress);
     }else if(motif==='freeze'){
       for(let j=-1;j<=1;j++)iceFX.gem(c,s.gems,2,false,f.x+j*33,f.y+108*(1-progress),-pi/2+j*.18,186*progress);
     }else if(!['wave','split'].includes(motif)){
       const dial=motif==='clock'||motif==='leap';
       if(dial)clock(c,f.x,f.y,86*progress,progress*5.4,-progress,gold,.79);
       const start=s.body.x+s.body.h*.29;
       const line=u=>[mix(start,f.x,u),mix(s.body.y-s.body.h*.53,f.y,u)-49*sin(pi*u)*sign];
       ribbon(c,line,Math.max(0,progress-.54),progress,21,dial?gold:blue,.83);
       const [cx,cy]=line(progress);
       if(age<=30)iceFX.gem(c,s.gems,motif==='strike'?1:2,false,cx,cy,sign*.19,motif==='stakes'?186:92);
     }
     c.restore();
   }
 }
 function impact(c,s,ms){
   const {spec}=s;
   for(const hit of s.contacts){
     const {time,crack,target:f}=hit;
     const age=ms-time;
     if(age<-161||age>400)continue;
     const r=Math.min(159,Math.max(93,f.size*.48));
     if(crack){
       const q=out(part(age,0,337));
       c.save();c.globalAlpha*=windowAt(age,-161,-44,35,373);
       flake(c,f.x,f.y,r*(1-q*.84),q*.49,snow);
       fracture(c,f.x,f.y,r*(1.24+q),out(part(age,-144,31)),ice,f.i);
       for(let j=0;j<14;j++){
         const a=tau*j/14,rad=r*(.96+q*(.6+j%4*.24));
         iceFX.crystal(c,f.x+rad*cos(a),f.y+rad*sin(a)+q*q*58,a+q*3,19-6*q,7,ice);
       }
       c.restore();
     }
     if(age<0||hit.shot)continue;
     const col=spec.color,p=part(age,0,spec.rare?371:228),q=out(p);
     if(p===1)continue;
     c.save();c.globalAlpha*=1-p;
     c.save();c.globalCompositeOperation='lighter';
     glow(c,f.x,f.y,r*1.28,col,.84);
     ring(c,f.x,f.y,r*1.17*q,col,3.4,.81,-.2);
     star(c,f.x,f.y,(1-q)*r*1.15,snow,-.15);
     c.restore();
     const n=spec.rare?19:11;
     for(let j=0;j<n;j++){
       const a=j*2.39,d=(q+.22)*r*(.47+(j%5)*.21);
       iceFX.crystal(c,f.x+cos(a)*d,f.y+sin(a)*d+42*p*p,a+p*3,14*(1-p*.47),3+(j%3),col);
     }
     c.restore();
   }
 }
 function render(c,s,ms){
   const {spec,stage,body}=s,{first,motif,color}=spec;
   if(ms<0||ms>=spec.ms)return;
   c.save();c.lineJoin=c.lineCap='round';
   if(spec.reduced){
     const a=windowAt(ms,0,first,first+35,spec.ms);
     c.globalAlpha*=a;
     for(const o of s.contacts.length?s.contacts.map(h=>h.target):[body]){
       const y=o.h?o.y-o.h*.54:o.y;
       glow(c,o.x,y,118,color,.47);flake(c,o.x,y,61,0,snow);
     }
     c.restore();return;
   }
   const b=movement(spec,body,ms);
   const opacity=windowAt(ms,43,Math.min(245,first*.36),spec.ms-199,spec.ms);
   c.save();
   if(stage){
     c.globalAlpha*=opacity;
     const d=ms-first;
     if((motif==='dragon'||motif==='doom'||motif==='storm')&&d>=0&&d<209){
       const force=(1-d/209)**2;
       c.translate(640+5.8*force*sin(d*.115),s.top+s.h*.54-4*force*cos(d*.108));
       c.scale(1+.031*force,1+.031*force);
       c.translate(-640,-s.top-s.h*.54);
     }
     // The clock, energy and snow come to a halt just before the last tick.
     const sceneTime=motif==='doom'?ms-Math.max(0,Math.min(116,ms-first+116)):ms;
     landscape(c,s,sceneTime);
     enemies(c,s,ms);
   }else if(spec.rare||spec.level>=4){
     const y=Math.max(0,body.y-body.h*1.6),height=body.h*2;
     c.save();c.globalAlpha*=opacity;
     gradient(c,0,y,1280,height,true,[[0,'#030d2900'],[.43,'#06123966'],[.9,'#060e2522'],[1,'#030d2900']]);
     motes(c,ms,{top:y,h:height},color,35);c.restore();
   }
   if(motif==='dragon')dragon(c,s,ms,b);
   if(motif==='doom')doom(c,s,ms);
   if(suspended.has(motif)&&motif!=='doom'||motif==='bell')ringTime(c,s,b,ms);
   for(const job of s.jobs)if(job.rear)iceFX.draw(c,job,ms);
   actor(c,s,b,ms);
   if(motif==='storm')storm(c,s,ms);
   else if(motif==='wings')wings(c,s,b,ms);
   if(motif==='dragon'||motif==='storm'){
     for(const u of s.units){
       const at=s.contacts.find(h=>h.i===u.i)?.time;
       if(at!=null)spikes(c,s,u,ms-at,motif==='dragon'?3:1);
     }
   }
   if(['forge','ward','growth','fuse','release','tundra'].includes(motif))forge(c,s,b,ms);
   if(!stage)assault(c,s,b,ms);
   for(const job of s.jobs)if(!job.rear)iceFX.draw(c,job,ms);
   impact(c,s,ms);
   handWave(c,s,ms);
   c.restore();
   strip(c,s,ms);
   c.restore();
 }
 function scene(spec,units,body,foe,H,score,reserve,asset){
   const {contacts,shots}=score;
   const s={spec,H,top:0,h:H,k:1,units,body,foe,reserve,jobs:[],contacts};
   if(!spec.reduced){
     s.gems=asset(iceFX.atlas);s.poses=asset(file('poses'));
     if(spec.sheet)s.face=asset(file(spec.sheet));
     if(ornament(spec))s.relics=asset(file('relics'));
     if(spec.motif==='dragon')s.dragon=asset(file('dragon'));
     if(spec.land!=null){
       s.realm=asset(file('realms'));
       s.stage=!!(s.realm?.naturalWidth&&s.poses?.naturalWidth&&units.length&&units.every(u=>u.cell?.img?.naturalWidth));
       if(s.stage){
         const doom=spec.motif==='doom';
         const focus=doom?units.filter(u=>u.i===foe.i||contacts.some(h=>h.i===u.i)):units;
         const stage=layout(H,focus,doom);
         Object.assign(s,stage,{units:stage.foes});
         s.portrait=!!(s.top>277&&s.face?.naturalWidth&&eyes[spec.sheet][spec.row]);
         s.foe=s.units.find(u=>u.i===foe.i)||s.units[0];
       }
     }
   }
   const target=i=>s.units.find(u=>u.i===i)||s.foe;
   for(const hit of contacts)hit.target=target(hit.i);
   if(!spec.reduced)for(const [j,q] of shots.entries()){
     // Time Leap has no physical slot. Ghost ammunition appears beside
     // the caster, never removing a real crystal with the same name.
     const real=q.slot!=null&&!shots.slice(0,j).some(other=>other.slot===q.slot);
     const from=real&&reserve[q.slot]||{x:body.x+body.h*.37,y:body.y-body.h*(.76+j%3*.1)};
     const job=iceFX.shot(q.id,from,target(q.i),q.at,q.fly,s.gems);
     job.rear=from.x<body.x;
     s.jobs.push(job);
   }
   return s;
 }
 function origin(box,rect){
   const k=1280/rect.width;
   return {x:(box.left+box.width/2-rect.left)*k,y:(box.bottom-rect.top)*k,h:Math.min(box.width,box.height)*k};
 }
 const owners=new WeakMap();
 function live(spec,events,target,units,flight,selector,actor,rect){
   const data=schedule(spec,events,flight),k=rect.width/1280,H=Math.round(rect.height/k);
   const root=main.querySelector(selector);
   const b=origin(root.querySelector('.sprite').getBoundingClientRect(),rect);
   const reserve=iceFX.snapshot(selector,rect);
   const foe=units.find(u=>u.i===data.contacts[0]?.i)||units.find(u=>u.i===target)||units[0]||{x:b.x+b.h,y:b.y-b.h*.5,size:b.h};
   if(spec.land!=null&&!spec.reduced)for(const u of units){
     u.cell=enemyCell(u);u.dead=actor.enemies?.[u.i]?.hp===0;
   }
   const s=scene(spec,units,b,foe,H,data,reserve,battleArt.texture||battleArt.image);
   s.broken=events.find(e=>e[2]==='breakIce')?.[1];
   s.fused=actor.reserve?.at(-1)?.startsWith('merged');
   for(const {slot} of data.shots)if(slot!=null&&reserve[slot]?.el)reserve[slot].el.style.visibility='hidden';
   const hand=selector==='.hero'&&main.querySelector('.hand')?.getBoundingClientRect();
   if(hand)s.hand={x:(hand.left+hand.width*.5-rect.left)/k,y:(hand.top-rect.top)/k+38};
   flight.icePosition=(i,kind)=>{
     if(kind!=='hit'&&kind!=='ice'&&kind!=='shield')return;
     const o=i<0?s.stage&&s.body:s.units.find(u=>u.i===i);
     if(!o)return;
     const y=i<0?o.y-o.h*.54:o.y-(kind==='ice'?Math.max(40/k,o.size*.35):0);
     return {x:rect.left+Math.max(93,Math.min(1187,o.x))*k,y:rect.top+y*k};
   };
   let node;
   function cleanup(){
     if(node&&owners.get(node)===s){owners.delete(node);delete node.dataset.icePose}
   }
   function bindSprite(el){
     if(node!==el){cleanup();node=el}
   }
   function paint(c,ms){
     if(ms>=spec.ms){cleanup();return}
     if(!node?.isConnected)bindSprite(main.querySelector(selector+' .sprite'));
     if(!node)return;
     if(!s.after&&['growth','forge','fuse','wings'].includes(spec.motif))s.after=iceFX.snapshot(selector,rect);
     if(!spec.reduced&&s.poses?.naturalWidth&&!s.stage&&ms>=12&&ms<spec.ms-66){
       if(!node.dataset.icePose)node.dataset.icePose='cast';
       owners.set(node,s);
     }else cleanup();
     render(c,s,ms);
   }
   paint.cleanup=cleanup;
   flight.card={...spec,bindSprite};
   return paint;
 }
 return {baseFiles,extras,rareAssets,rares,select,schedule,scene,live,render,layout,movement,drawActor};
})();

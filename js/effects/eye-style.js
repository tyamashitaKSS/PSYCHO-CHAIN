'use strict';
// 月城 夜刀 (eye). The standard style has its own stance, timing, dragon art
// and audio. Combat supplies actual contacts, including blocked or extra hits.
const eyeStyle=(()=>{
 const {glow,stroke,star,ring,ribbon,impactLine,inscription,enemyCell,opponent}=yatoStyle.ink;
 const pi=Math.PI,tau=2*pi,{sin,cos}=Math;
 const clamp=t=>Math.max(0,Math.min(1,t)),part=(x,a,b)=>clamp((x-a)/(b-a));
 const out=t=>1-(1-t)**3,lerp=(a,b,t)=>a+(b-a)*t;
 const violet='#be85ff',amber='#ffb639',white='#fff5d2',flame='#ff5225',ink='#10071c';
 const ruby='#ff284b',colors=[violet,amber,white,ruby];
 const path=id=>'eye/'+id+'.webp';
 const arts=[
   ['moonGuard','玄月','黒龍護身','yin','black-tide',1710,[1060]],
   ['sunStrike','烈日','白龍一閃','yang','white-sun',1910,[987,1360]],
   ['eclipse','陰陽合一','天地開闢','union','world-rift',2510,[1230,1840]],
   ['deathPoint','死点露出','死点穿ち','point','red-threads',1650,[1030]]
 ].map(([id,lead,name,tone,bg,ms,beats],art)=>({
   id,art,eye:true,lead,name,tone,ms,beats,cutMs:art===2?914:688,
   title:art>=2?name:lead+'・'+name,notice:art===2?1140:868,
   image:path(id==='deathPoint'?'sight-point-single':'sight-'+tone),land:path(bg)
 }));
 const moves=[
   {id:'slash',eye:true,art:-1,ms:482,beats:[204],tone:'sword'},
   {id:'drawblade',eye:true,art:-1,ms:572,beats:[281],tone:'iai'}
 ];
 const sources=['guard','cuts','forms','twins'].map(path);
 const files=[...sources,...arts.flatMap(a=>[a.image,a.land])];
 const [day,night,tiger]=['rare-day','rare-night','tiger'].map(path);
 const rareFiles=[day,night,tiger],thrust='yato-thrust.png';
 // Contact and recovery use the original sword / iai / card clocks. The strip
 // runs over the wind-up, never as a separate stage or a held technique.
 // The last three entries are older cards outside the current reward pool.
 const rares=[
   ['白虎連牙','tiger',amber,day,0,4,800,240],
   ['天眼開放','sight',ruby,night,0,3,750],
   ['朧月夜','mist','#d9baff',night,1,3],
   ['百花繚乱','petals','#ff76ae',day,1,4,950],
   ['天照','sun','#ff8029',day,2,4],
   ['黒龍穿','dragon','#b56aff',night,2,3,850],
   ['月読','moon','#80cdff',day,3,4,572,281],
   ['点穴・破','point',ruby,arts[3].image,0,1,400,80,'point'],
   ['二天一流・双連撃','twin',white,arts[2].image,0,1,482,204,'twin'],
   ['金龍双牙','gold',amber,arts[1].image,0,1]
 ].map(([name,rare,color,image,row,rows,ms=482,first=204,id='eye_'+name])=>({
   id,name,rare,color,image,row,rows,ms,eye:true,art:-1,beats:[first],
   tone:rare==='moon'?'iai':rare==='point'||rare==='tiger'?'fist':'sword',
   cutMs:Math.min(334,first+92)
 }));
 const byId=new Map(rares.map(a=>[a.id,a]));
 const rareCard=id=>byId.get(id?.replace(/\+$/,''));
 function rareAssets(ids){
   const needed=new Set();
   for(const id of ids){
     const spec=rareCard(id);
     if(!spec)continue;
     needed.add(spec.image);
     if(spec.tone==='fist')needed.add(tiger);
   }
   return [...needed];
 }
 function rareMove(id,count=1){
   const spec=rareCard(id);
   if(!spec)return;
   const move={...spec};
   if(count>1){
     if(spec.tone!=='fist'){
       const base=spec.tone==='iai'?moves[1]:moves[0];
       move.ms=Math.max(spec.ms,base.ms+Math.min(490,118*(count-1)));
     }
     // One clock per swing. If a foe falls on the second hit of an area
     // attack, it exits on that beat, even if another foe takes all four.
     move.beats=Array.from({length:count},(_,j)=>impact(move,j,count));
   }
   return move;
 }
 const special=s=>!!s?.eye&&s.art>=0;
 function select(id,actor,events,base){
   if(actor?.key!=='eye')return base;
   const event=events.find(e=>e[2]==='eclipse');
   if(event)return arts.find(a=>a.id===event[1])||base;
   if(events.some(e=>e[2]==='deathPoint'))return arts[3];
   // Counterattacks have no played card.
   if(!id)return base;
   const strike=events.find(e=>e[2]==='strike');
   if(!strike)return base;
   const counts=new Map();
   for(const [i,,kind] of events)if(i>=0&&kind==='hit')counts.set(i,(counts.get(i)||0)+1);
   const count=Math.max(1,...counts.values());
   const technique=rareMove(id,count);
   if(technique&&counts.size){
     if(technique.rare==='sight')technique.cuts=events.filter(e=>e[2]==='cut').length;
     return technique;
   }
   const blade=events.find(e=>e[2]==='strike'&&(e[1]==='居合'||e[1]==='刀'));
   if(!blade)return base;
   const move=moves[Number(blade[1]==='居合')];
   return {...move,id:base?.id||id,overlay:!!base,
     ms:Math.max(move.ms+Math.min(490,118*(count-1)),base?.ms||0)};
 }
 function impact(spec,j,total){
   const {beats,ms}=spec;
   if(total<=beats.length)return beats[j];
   return lerp(beats[0],ms-(special(spec)?298:193),j/(total-1));
 }
 function score(spec,groups){
   // A lethal first slash may finish a two-stroke kata. It never creates
   // another damage event. A repeat extends the kata inside the same window.
   return groups.reduce((best,g)=>g.hits.length>best.length?g.hits:best,spec.beats);
 }
 function origin(box,root){
   const factor=1280/root.width,w=Math.min(box.width,box.height*1.5);
   return {x:(box.left+.5*box.width-.08*w-root.left)*factor,
     y:(box.top+box.height-root.top)*factor,h:w*2/3*factor};
 }
 function scene(spec,body,foe,units,contacts,asset){
   const byTarget=new Map();
   for(const {i,time} of contacts){
     if(!byTarget.has(i))byTarget.set(i,[]);
     byTarget.get(i).push(time);
   }
   const groups=Array.from(byTarget,([i,hits])=>({unit:units.find(u=>u.i===i)||foe,hits}));
   const sheets=sources.slice(0,special(spec)||['dragon','gold'].includes(spec.rare)?4:3).map(asset);
   if(spec.tone==='fist')sheets[4]=asset(tiger);
   if(spec.rare==='dragon')sheets[5]=asset(thrust);
   return {spec,body,foe,groups,contacts,sheets,beats:score(spec,groups),
     ...(spec.rare?{face:asset(spec.image)}:{}),
     ...(special(spec)?{landscape:asset(spec.land),...readyState(spec,asset)}:{})};
 }
 // Coordinates in the full-resolution source. Each pose has a boot anchor,
 // a reference height, and two blade points. Both WebP sizes use the same UVs.
 const grids=[[1536,1024],[1536,1024],[1774,887],null,[1536,1024],[1024,1536]];
 const cells=[
   // page, crop x/y/w/h, boots x/y, standing height, guard x/y, blade tip x/y
   [0,0,0,1536,1024,645,1013,1024,755,474,1517,166],       // 0 chudan
   [1,0,0,768,498,398,473,524,325,296,26,443],             // 1 low wind-up
   [1,768,0,768,498,1150,472,508,1316,141,1507,4],         // 2 rising
   [1,0,502,768,522,404,1003,524,364,532,72,564],          // 3 jodan
   [1,768,502,768,522,1070,1004,525,1244,853,1509,984],    // 4 kesa
   [2,0,0,887,454,450,450,455,524,143,718,9],              // 5 parry
   [2,887,0,887,454,1321,449,448,1378,137,1375,7],         // 6 vow
   [2,0,454,887,433,450,879,483,403,660,44,641],           // 7 draw left
   [2,887,454,887,433,1270,879,482,1434,610,1753,592],     // 8 sweep
   // Bare hands: the last point anchors the leading knuckles or palm.
   [4,0,0,768,512,412,495,495,490,196,538,162],            // 9 guard
   [4,768,0,768,512,1174,495,495,1378,125,1451,125],       // 10 straight
   [4,0,512,768,512,381,1010,512,606,696,581,616],         // 11 rising
   [4,768,512,768,512,1150,1010,518,1403,661,1432,650],    // 12 palm
   [5,0,0,1024,512,404,497,525,378,198,840,190],             // 13 chamber
   [5,0,512,1024,512,420,1012,525,622,697,1008,690],         // 14 advance
   [5,0,1024,1024,512,349,1525,545,676,1211,1013,1205]      // 15 thrust
 ];
 function drawPose(c,s,pose,body,dx=0,reflect=false){
   const index=s.sheets[cells[pose][0]]?.naturalWidth?pose:0;
   const [pg,x,y,w,h,bx,by,height]=cells[index],image=s.sheets[pg];
   if(!image?.naturalWidth)return;
   const [W,H]=grids[pg],sx=image.naturalWidth/W,sy=image.naturalHeight/H;
   const scale=body.h/height;
   c.save();c.translate(body.x+dx,body.y);c.scale(scale,reflect?-scale*.36:scale);
   c.drawImage(image,x*sx,y*sy,w*sx,h*sy,x-bx,y-by,w,h);
   c.restore();
 }
 function sword(pose,body,dx){
   const [,,,,,bx,by,h,gx,gy,x,y]=cells[pose],z=body.h/h;
   const point=(a,b)=>[body.x+dx+(a-bx)*z,body.y+(b-by)*z];
   return [point(gx,gy),point(x,y)];
 }
 // Each swing is planned against its real hit frame. Feet leave the home
 // position on push-off and settle back into chudan at the end.
 function movement(s,ms,b){
   const {spec,beats}=s,first=beats[0],last=beats.at(-1);
   const {art,ms:duration}=spec;
   const i=Math.max(0,beats.findLastIndex((t,j)=>ms>=(j?t-(t-beats[j-1])*.57:0)));
   const sweep=spec.rare==='mist'||spec.rare==='petals'&&i===beats.length-1&&i>0;
   const horizontal=art===0||art===3||art===-1&&spec.tone==='iai'||art===2&&i===0||sweep;
   const down=!horizontal&&(spec.rare==='sun'?i%2===0:i%2===1||art===2&&i===beats.length-1);
   const d=ms-beats[i],f=ms-first,age=ms-last;
   if(spec.tone==='fist'){
     const dash=out(part(f,-106,1)),back=out(part(age,54,duration-last-18));
     const reach=Math.min(b.h*.94,Math.max(0,s.foe.x-b.x-b.h*.53));
     const drive=sin(pi*part(d,-53,86));
     const dx=(s.reduced?.22:1)*(reach*dash+b.h*(drive*.09-.05))*(1-back);
     const pose=ms<24||back>.85?0:d< -37||d>84?9:i===beats.length-1?12:i%2?11:10;
     return {pose,dx,i,d};
   }
   if(spec.rare==='dragon'&&s.sheets[5]?.naturalWidth){
     const drive=out(part(d,-95,8)),retreat=out(part(age,114,duration-last-61));
     const reach=Math.min(b.h*.88,Math.max(0,s.foe.x-b.x-b.h*1.22));
     const dx=((i?.68:0)+drive*(i?.32:1))*reach*(1-retreat)*(s.reduced?.25:1);
     const pose=ms<32||retreat>.94?0:retreat>.54||d< -88?13:d< -37?14:15;
     return {pose,dx,i,d};
   }
   const start=art<0?0:spec.cutMs-62,end=duration-(art<0?58:125);
   const back=part(ms,Math.max(last+48,end-(art<0?133:242)),end);
   const wind=part(ms,start,first-99);
   let pose=0;
   if(ms>=start&&ms<end){
     pose=horizontal?7:down?3:1;
     if(d>=-49)pose=horizontal?8:down?4:2;
     if(spec.rare==='sight'&&f< -87)pose=6;
     if(art===0&&f< -199)pose=5;
     if(art===2&&f< -209)pose=6;
     if(art<0&&ms<45)pose=0;
     if(back>.66)pose=art===0?5:0;
   }
   const range=art<0?.28:art===0?.247:art===1?.402:art===3?.69:.36;
   const dash=out(part(f,-105,18));
   const step=-(1-dash)*wind*.07+dash*(range+.031*i+.045*sin(pi*part(d,-64,194)));
   const dx=(s.reduced?.28:1)*b.h*step*(1-out(back));
   return {pose,dx,i,d,horizontal,down};
 }
 function actor(c,s,body,ms,reflection=false){
   const {pose,dx,d,horizontal,down}=movement(s,ms,body);
   const {spec}=s,art=spec.art;
   const col=spec.color||(art===3?ruby:art===0?violet:art===1?amber:down?amber:horizontal?violet:white);
   const k=body.h/380;
   if(reflection){
     c.save();c.globalAlpha*=art===0?.39:.15;
     drawPose(c,s,pose,body,dx,true);c.restore();
     c.save();c.translate(body.x+dx,body.y);c.scale(1,.108);glow(c,0,0,293*k,ink,.8);c.restore();
   }
   // Narrow, timed afterimages belong to the same blade, not extra attacks.
   if(d> -60&&d<168&&!s.reduced){
     c.save();c.globalCompositeOperation='lighter';
     const fade=(1-part(d,2,168))*.23;
     for(const lag of [67,36]){
       const old=movement(s,ms-lag,body);
       c.save();c.globalAlpha*=fade*(lag===67?.59:1);
       drawPose(c,s,old.pose,body,old.dx-15*k);c.restore();
     }
     c.restore();
   }
   drawPose(c,s,pose,body,dx);
   if(!pose||d>217)return;
   const [hilt,tip]=sword(pose,body,dx);
   if(spec.tone==='fist'){
     const pulse=sin(pi*part(d,-59,88));
     glow(c,...tip,k*(pose===12?85:51),col,.72*pulse);
     if(pose!==9&&!s.reduced){
       star(c,...tip,29*k*pulse,col,.3);
       const line=u=>[lerp(tip[0],s.foe.x,u),lerp(tip[1],s.foe.y,u)-sin(pi*u)*13*k];
       trace(c,line,out(part(d,-36,6)),part(d,0,98),col,11*k);
     }
     return;
   }
   const p=part(d,-184,-14),light=p*(1-part(d,0,217));
   const v=part(d,-221,-57);
   const [x,y]=hilt.map((a,i)=>lerp(a,tip[i],v));
   c.save();c.globalCompositeOperation='lighter';c.globalAlpha*=light;
   stroke(c,...hilt,...tip,col,5*k);stroke(c,...hilt,...tip,white,1.8*k);
   star(c,x,y,37*k,col,ms*.004);
   // The cutting trail is swept from the actual guard and tip, along the
   // same direction as each attack. The guard stays attached to the hands.
   if(pose>=13){
     if(pose===15){
       const beam=u=>[lerp(hilt[0],tip[0]+108*k,u),lerp(hilt[1],tip[1],u)];
       trace(c,beam,out(part(d,-39,18)),part(d,7,166),col,19*k);
     }
   }else if(d>=-49&&p>0){
     const edge=u=>{
       const a=(1-u)*(horizontal?1.04:down?-2.32:2.04);
       const X=tip[0]-hilt[0],Y=tip[1]-hilt[1],r=.96+.04*u;
       return [hilt[0]+(X*cos(a)-Y*sin(a))*r-153*k*(1-u),hilt[1]+(Y*cos(a)+X*sin(a))*r*(horizontal?.48:1)];
     };
     ribbon(c,edge,part(d,-7,193),1,43*k,col,.41,false);
     ribbon(c,edge,part(d,4,154),1,11*k,white,.89);
   }
   c.restore();
 }
 // Animated cut-ins use a shared, measured eye line. The card crop, the
 // narrow ready strip and the tall-screen portrait all keep the source ratio.
 const eyes=[[[.678,.38]],[[.451,.324]],[[.443,.47],[.575,.47]],[[.753,.385]]];
 function portrait(c,s,x,y,w,h,zoom,t,shine){
   const {face,spec}=s,focus=eyes[spec.art];
   if(!face?.naturalWidth)return;
   const ratio=face.naturalWidth/face.naturalHeight;
   const iw=Math.max(w,h*ratio)*zoom,ih=iw/ratio;
   const center=spec.art===2?.506:focus[0][0],target=spec.art===2?.5:spec.art===1?.38:.684;
   const left=x+Math.min(0,Math.max(w-iw,w*target-iw*center));
   const top=y+Math.min(0,Math.max(h-ih,h*.436-ih*focus[0][1]));
   c.save();c.beginPath();c.rect(x,y,w,h);c.clip();
   c.drawImage(face,left,top,iw,ih);
   c.globalCompositeOperation='lighter';
   for(const [j,[a,b]] of focus.entries()){
     const cx=left+iw*a,cy=top+ih*b,col=spec.art===2?[violet,amber][j]:colors[spec.art];
     const v=shine*Math.max(0,sin(pi*part(t,j*.09,.89+j*.1)));
     if(!v)continue;
     const radius=Math.min(81,.047*iw);
     glow(c,cx,cy,radius*1.37,col,.58*v);
     c.save();c.globalAlpha*=v;
     ring(c,cx,cy,radius*.38,col,2);
     star(c,cx,cy,.39*radius,col,t*1.1);
     const slope=spec.art===2?0:spec.art===1?.273:spec.art===3?-.06:.155;
     ribbon(c,u=>[cx+(u-.5)*662*v,cy+(u-.5)*662*v*slope],0,1,6,col,.68);
     c.restore();
   }
   c.restore();
 }
 function shade(c,x,y,w,h,axis,stops){
   const g=c.createLinearGradient(x,y,x+(axis?0:w),y+(axis?h:0));
   for(const [u,col] of stops)g.addColorStop(u,col);
   c.fillStyle=g;c.fillRect(x,y,w,h);
 }
 function banner(c,s,ms,mid,available){
   const {spec}=s,a=spec.art,union=a===2;
   if(!s.face?.naturalWidth||ms>=spec.cutMs)return;
   const t=part(ms,0,spec.cutMs),open=out(part(t,0,.19)),shut=part(t,.74,1)**2;
   const color=colors[a],height=Math.min(available*.49,union?361:331);
   const tilt=union?0:a===1?30:-29;
   const h=height*(open-shut);
   if(h<1)return;
   const skew=x=>mid+(2*x/1280-1)*tilt;
   c.save();
   c.beginPath();c.moveTo(0,skew(0)-h);c.lineTo(1280,skew(1280)-h);
   c.lineTo(1280,skew(1280)+h);c.lineTo(0,skew(0)+h);c.closePath();c.clip();
   const stage=height+Math.abs(tilt);
   portrait(c,s,0,mid-stage,1280,stage*2,1+.086*t,t,.85);
   shade(c,0,mid,1280,stage,true,[[0,'#06031300'],[.58,'#06031359'],[1,'#060313ec']]);
   // Keep the right hand and sword guard readable in the one-handed cut-in.
   const x=a===1?972:union?640:a===3?518:275;
   const y=mid+(a===3?.722:.604)*height;
   inscription(c,x,y,Math.min(height*.289,union?98:85),spec.name,
     union?'陰　陽　合　一':a===3?'魔　眼　・　死　点':a===0?'陰　ノ　型　・　玄　月':'陽　ノ　型　・　烈　日',color);
   c.restore();
   c.save();c.globalCompositeOperation='lighter';
   for(const sign of [-1,1]){
     const cy=x=>skew(x)+sign*h;
     const col=union?(sign===1?amber:violet):color;
     stroke(c,0,cy(0),1280,cy(1280),col,4.4);
     stroke(c,0,cy(0)-sign*9,1280,cy(1280)-sign*9,white,1);
     const x=1280*(sign===1?t:1-t);
     star(c,x,cy(x),39,col,.07);
   }
   c.restore();
 }

 function awaken(events){
   // An action can cross both thresholds at once. Only the final held art
   // should be announced. The death point can light alongside either stance.
   const event=events.findLast(e=>e[2]==='awaken'&&arts.some(a=>a.art<3&&(a.title===e[1]||a.lead===e[1])));
   return event?arts.find(a=>a.title===event[1]||a.lead===event[1]):
     events.some(e=>e[2]==='awaken'&&e[1]===arts[3].name)?arts[3]:undefined;
 }
 function readyState(spec,asset){
   return {spec,face:asset(spec.image),crest:asset('yato-dragons.png')};
 }
 function seal(c,s,x,y,r,t){
   const a=s.spec.art;
   c.save();c.translate(x,y);
   glow(c,0,0,1.57*r,colors[a],.56);
   c.fillStyle='#100822';c.beginPath();c.arc(0,0,r,0,tau);c.fill();
   const {crest}=s;
   if(a===3){
     glow(c,0,0,r*1.1,ruby,.84);
     for(let i=0;i<3;i++){
       const angle=i*pi/3+.23+t;
       c.save();c.rotate(angle);stroke(c,-r,0,r,0,ruby,3.6);c.restore();
     }
     ring(c,0,0,r*.72,ruby,3.5);
     ring(c,0,0,r*.47,white,1.5);
     star(c,0,0,r*.59,white,t);
   }else if(crest?.naturalWidth){
     // The same gold and violet dragons as the live gauge meet at the hub.
     for(const side of [-1,1]){
       const active=a===2||a===0&&side===-1||a===1&&side===1;
       c.save();c.globalAlpha*=active?1:.31;
       c.rotate(side*(1-out(part(t,0,.42)))*1.42);
       c.beginPath();c.rect(0,-r,side*r,2*r);c.clip();
       c.drawImage(crest,-r,-r,2*r,2*r);c.restore();
     }
   }
   ring(c,0,0,r,amber,2);ring(c,0,0,r+8,white,1);
   for(let j=0;j<20;j++){
     const u=(j+.5)*pi/10+pi/2;
     const col=a===3?ruby:j<10?violet:amber;
     const m=r+(j%5?17:26);
     c.save();c.globalAlpha*=a>=2||a===+(j>=10)?1:.33;
     stroke(c,(r+11)*cos(u),(r+11)*sin(u),m*cos(u),m*sin(u),col,3.6);
     c.restore();
   }
   c.globalCompositeOperation='lighter';
   for(const sign of [-1,1]){
     const v=tau*t*sign+pi/7;
     star(c,cos(v)*(r+9),sin(v)*(r+9),r*.23,sign===1?violet:amber,v);
   }
   c.restore();
 }
 // Independent non-blocking notification. It lives in #effects, so reflow
 // of the hand cannot replay it and an immediate cast can dismiss it.
 function readyFrame(c,s,ms,mid=(c.canvas.fxHeight??c.canvas.height)*.43,stack=0){
   const {spec}=s,a=spec.art,col=colors[a],union=a===2;
   const t=clamp(ms/spec.notice),open=out(part(t,0,.21)),fade=1-part(t,.74,1)**2;
   if(t<=0||t>=1)return;
   const H=(c.canvas.fxHeight??c.canvas.height);
   const half=Math.min(H*(stack?.177:.22),union?193:154)*(open*fade);
   const fly=union?.14:.29;
   const skew=u=>mid+(u-640)*(a===0?-.046:a===1?.046:0);
   c.save();c.globalAlpha=fade*open;
   if(stack!==2){c.fillStyle='#0a051d64';c.fillRect(0,0,1280,H);}
   c.save();c.beginPath();c.moveTo(0,skew(0)-half);c.lineTo(1280,skew(1280)-half);
   c.lineTo(1280,skew(1280)+half);c.lineTo(0,skew(0)+half);c.closePath();c.clip();
   c.fillStyle='#120a1c';c.fillRect(0,0,1280,H);
   const center=union?925:a===1?556:716;
   const frame=union?1000:1120;
   const shift=union?.5:a===1?.38:.684;
   const fH=union?436:366;
   portrait(c,s,center-shift*frame,mid-fH*.45,frame,fH,1.46+fly*(1-open)+t*.08,t,1.13);
   const fadeEdge=a===1?[[0,'#13081900'],[.45,'#12071900'],[.73,'#250f08ed'],[1,'#100619']]:
     [[0,'#0f0824'],[.25,'#170a23fa'],[.47,'#1709258f'],[.63,'#10092700'],[1,'#10092700']];
   shade(c,0,mid-230,1280,460,false,fadeEdge);
   const labelX=a===1?967:union?304:299;
   const labelY=skew(labelX);
   const stamp=union?'陰　陽　合　一':a===3?'魔　眼　・　死　点':a===0?'陰　・　玄　月':'陽　・　烈　日';
   inscription(c,labelX,labelY-6,union?86:78,spec.name,stamp,col);
   c.textAlign='center';c.fillStyle=white;
   c.font='bold 29px "Yu Mincho","Hiragino Mincho ProN",serif';
   c.fillText('発 動 可 能',labelX,labelY+91);
   c.restore();
   c.save();c.globalCompositeOperation='lighter';
   for(const sign of [1,-1]){
     const line=u=>[1280*u,skew(1280*u)+sign*half];
     const shade=union&&sign===-1?violet:union?amber:col;
     stroke(c,...line(0),...line(1),shade,3.2);
     stroke(c,0,line(0)[1]+sign*8,1280,line(1)[1]+sign*8,white,1.1);
     const v=sign===1?open:1-open;
     star(c,...line(v),60,shade);
     for(let i=0;i<22;i++){
       const u=(i*.161+t*(i%2?.3:.52))%1;
       const [x,y]=line(u);
       star(c,x,y+sign*((i*13)%49+10),4+i%7,shade,i+t*4);
     }
   }
   c.restore();
   const side=union?619:a===1?119:1161;
   seal(c,s,side,skew(side),Math.min(95,half*.575),t);
   c.restore();
 }
 let pending;
 function dismiss(){
   if(!pending)return;
   cancelAnimationFrame(pending.frame);pending.canvas.remove();pending=null;
 }
 function notify(spec,delay,point=false){
   dismiss();
   const rect=main.getBoundingClientRect(),canvas=document.createElement('canvas');
   const ratio=battleArt.sizeEffect(canvas,rect,Math.round(1280*rect.height/rect.width));
   canvas.dataset.eyeReady=spec.id;
   canvas.style.cssText='position:fixed;pointer-events:none;z-index:91;left:'+rect.left+'px;top:'+rect.top+'px;width:'+rect.width+'px;height:'+rect.height+'px';
   canvas.setAttribute('aria-hidden','true');
   document.querySelector('#effects').append(canvas);
   const get=battleArt.texture||battleArt.image;
   const ctx=canvas.getContext('2d'),state=readyState(spec,get);
   ctx.scale(ratio,ratio);
   const extra=point?readyState(arts[3],get):null;
   if(extra)canvas.dataset.eyePoint='deathPoint';
   const limit=extra?Math.max(spec.notice,146+extra.spec.notice):spec.notice;
   const start=performance.now(),task=pending={canvas},battle=game?.coop?game.floor:game;
   function paint(now){
     if(task!==pending)return;
     const ms=(now-start)*effectSpeed()-delay;
     if(!motion||ms>=limit||battle!==(game?.coop?game.floor:game)||!main.querySelector('.battle')){dismiss();return}
     if(ms>0){
       ctx.clearRect(0,0,1280,canvas.fxHeight);
       if(extra){
         readyFrame(ctx,state,ms,canvas.fxHeight*.258,1);
         readyFrame(ctx,extra,ms-146,canvas.fxHeight*.68,2);
       }else readyFrame(ctx,state,ms);
     }
     task.frame=requestAnimationFrame(paint);
   }
   task.frame=requestAnimationFrame(paint);
 }

 function wheel(c,x,y,r,t,alpha){
   c.save();c.translate(x,y);c.rotate(t);c.globalAlpha*=alpha;
   c.fillStyle='#160a21';c.beginPath();c.arc(0,0,r,0,tau);c.fill();
   for(let i=0;i<2;i++){
     c.fillStyle=i?amber:'#402071';c.beginPath();c.arc(0,0,r,-pi/2,pi/2);
     c.arc(0,r/2,r/2,pi/2,-pi/2,true);
     c.arc(0,-r/2,r/2,pi/2,-pi/2);c.fill();
     c.fillStyle=i?'#35154f':'#ffdc80';c.beginPath();c.arc(0,-r/2,r*.14,0,tau);c.fill();
     c.rotate(pi);
   }
   ring(c,0,0,r+2,white,2.6);ring(c,0,0,r+9,amber,1.2);
   c.restore();
 }
 function ground(c,s,ms,h,k){
   const {landscape:img,spec,beats}=s,a=spec.art;
   const progress=part(ms,spec.cutMs-300,beats.at(-1)+228);
   const age=ms-(beats.findLast(t=>t<=ms)??beats[0]);
   const kick=age<0||s.reduced?0:(1-out(part(age,0,157)))*[3,6,9,5][a];
   const zoom=s.reduced?1.02:1.029+.067*out(progress);
   const ratio=img.naturalWidth/img.naturalHeight,w=Math.max(1280,h*ratio)*zoom,height=w/ratio;
   const x=(1280-w)*[.46,.51,.5,.58][a]+sin(age*.098)*kick;
   const y=(h-height)*.33+cos(age*.087)*kick;
   c.drawImage(img,x,y,w,height);
   const focus=[[.531,.237],[.45,.328],[.5,.218],[.606,.207]][a];
   const cx=x+focus[0]*w,cy=y+focus[1]*height;
   shade(c,0,0,1280,h,true,[[0,'#07031840'],[.27,'#0a051405'],[.71,['#11082c65','#23061276','#0b07135c','#21031959'][a]],[1,'#080411b3']]);
   c.save();c.globalCompositeOperation='lighter';
   if(a===0){
     const r=w*.0525;
     glow(c,cx,cy,3*r,violet,.21+.2*progress);
     ring(c,cx,cy,r+7,white,1.8);
     for(let n=0;n<26;n++){
       const u=(ms*.00046+n*.618)%1,X=cx+sin(n*7)*u*115,Y=(.66+.338*u)*h;
       stroke(c,X-n%7-11,Y,X+17+u*16,Y,'#ead9ff80',1.25);
     }
   }else if(a===1){
     glow(c,cx,cy-47*k,w*.149,amber,.45+.16*cos(ms*.013));
     for(let i=0;i<6;i++){
       const angle=-2.9+i*.527+progress*.03;
       const ray=u=>[cx+u*w*.34*cos(angle),cy+u*w*.34*sin(angle)];
       ribbon(c,ray,.13,1,16,amber,.1,false);
     }
   }else{
     if(a===3){
       glow(c,cx,cy,w*.14,ruby,.55);
       ring(c,cx,cy,w*.091,ruby,2);
       c.restore();
       return {cx,cy,w};
     }
     const lock=out(part(ms,beats[0],beats.at(-1)));
     const r=w*.068;
     for(let i=0;i<2;i++){
       const start=(.02*ms/6+i*pi)+lock*1.59;
       const col=i?amber:violet;
       const arm=u=>{
         const theta=start+u*3.6,len=r+5+u*u*r*(1.2-lock*.63);
         return [cx+cos(theta)*len,cy+sin(theta)*len];
       };
       ribbon(c,arm,0,1,17,col,.62);
       star(c,...arm(.19),32*k,col,start);
     }
   }
   c.restore();
   return {cx,cy,w};
 }
 // Distributed specks have deterministic paths when the gallery seeks.
 function atmosphere(c,a,ms,h,k,hit,front){
   c.save();
   const u=out(part(ms,hit,hit+540));
   const count=front?22:55;
   for(let j=0;j<count;j++){
     const i=j+(front?73:0),z=.35+(i%8)*.085,seed=i*37.657;
     const t=ms*z,speed=front?1.4:.69;
     const x=(seed*7.392+speed*(t*.172+u*332*z))%1430-75;
     const y=(seed*13.27+speed*t*(a===0?.824:.106)+h+28*sin(seed+t*.003))%(h+108)-54;
     c.globalAlpha=(front?.81:.51)*(.76+.21*cos(t*.009+i));
     if(a===0){
       const r=14*k*speed*z;
       stroke(c,x,y,x-r*.43,y+r*1.45,i%4?violet:white,1.68*z);
     }else if(a===1&&i%4===0){
       // Whirling maple leaves over the veranda.
       c.save();c.translate(x,h-y);c.rotate(i+t*.004);
       const r=(front?14:9)*k*z;c.scale(r*(.3+.7*Math.abs(sin(t*.005+i))),r);
       c.fillStyle=i%3?'#ff682e':'#fcb83c';c.beginPath();
       c.moveTo(0,.55);
       for(let n=0;n<11;n++){
         const b=-3.41+n*.365,l=n%2?.39:n===6?1.16:.9;
         c.lineTo(l*cos(b),l*sin(b));
       }
       c.closePath();c.fill();stroke(c,0,.88,0,-.42,white,.082);c.restore();
     }else{
       const col=a===3?ruby:a===1?i%2?flame:amber:x>640?amber:violet;
       const r=z*(front?13:7)*k;
       if(j%3===0)star(c,x,h-y,r,col,i);
       else glow(c,x,h-y,r,col,.97);
     }
   }
   c.restore();
 }
 function layout(s,h,k){
   const {art}=s.spec;
   // Leave room for the full sword on the left through the backswing.
   const y=h*(art===0?.794:.828),height=Math.min(366,341*k);
   const reach=art===1?.78:.915;
   const body={x:Math.max(254,reach*height+16),y,h:height};
   const groups=s.groups.slice().sort((a,b)=>a.unit.x-b.unit.x),n=groups.length;
   const width=Math.min(485,292*(n-1));
   const targets=groups.map(({cell,hits,unit},j)=>{
     const size=342*k*(n===1?1:Math.min(.794,1.81/n));
     const x=n===1?948:932+width*(j/(n-1)-.5);
     const foot=y-(n-1-j)%2*23*k;
     return {x,y:foot-size*.48,foot,size,cell,hits,i:unit.i};
   });
   return {body,targets,h};
 }
 function foes(c,s,ms,targets){
   const a=s.spec.art;
   for(const {x,y,foot,size,cell,hits} of targets){
     const hit=hits.findLast(t=>t<=ms);
     const d=hit==null?Infinity:ms-hit;
     const flinch=1-out(part(d,0,174));
     c.save();c.translate(x,foot);
     c.save();c.scale(1,.132);glow(c,0,0,size*.69,ink,.92);c.restore();
     c.translate((s.reduced?0:23)*flinch,y-foot-9*flinch);
     c.rotate(.069*flinch);
     c.save();c.translate(0,size*.645);c.scale(1,-.33);
     c.globalAlpha*=a===0?.27:.12;opponent(c,cell,size);c.restore();
     glow(c,0,0,size*.667,'#0a0816',.66);
     opponent(c,cell,size);
     if(flinch){
       c.globalCompositeOperation='lighter';glow(c,0,0,size*.67,colors[a],flinch*.69);
     }
     c.restore();
   }
 }

 // Draw the two separate hand-painted dragons from the tips of their jaws.
 // A whole dragon follows the tangent of its flight path without deforming.
 function dragon(c,s,i,head,angle,w,alpha,dir=1){
   const img=s.sheets[3];
   if(!img?.naturalWidth||alpha<=0)return;
   const sw=img.naturalWidth,sh=img.naturalHeight/2,h=w*sh/sw;
   c.save();c.globalAlpha*=Math.min(1,alpha);
   c.translate(...head);c.scale(dir,1);c.rotate(angle);
   glow(c,-w*.118,0,h*.63,i?amber:violet,.45);
   c.drawImage(img,0,i*sh,sw,sh,-w*.984,-h*.422,w,h);
   c.restore();
 }
 function guardian(c,s,b,ms,k){
   const {spec,beats}=s,a=spec.art,d=ms-beats[0],last=ms-beats.at(-1);
   const {x,y,h}=b;
   if(a===0){
     const u=out(part(d,-428,74)),v=part(last,0,568);
     const alpha=u*(1-part(last,220,552));
     const center=y-h*.52;
     // Dragon shrine behind Yato. The rings become the shield when it lands.
     c.save();c.translate(x,center);c.globalAlpha*=alpha;
     const r=h*(.444+.108*u+.059*sin(v*pi));
     glow(c,0,0,r*1.5,'#541da8',.9);
     c.globalCompositeOperation='lighter';
     ring(c,0,0,r,violet,4.2);ring(c,0,0,r+8,white,1.2);
     for(let j=0;j<12;j++){
       const angle=j*pi/6+u+v,col=j%2?white:violet;
       const line=p=>[(r-20+24*p)*cos(angle+.75*p),(r-20+24*p)*sin(angle+.75*p)];
       ribbon(c,line,0,1,4.5,col,.92);star(c,...line(1),j%3===1?17:8,col,angle);
       stroke(c,(r+9)*cos(angle),(r+9)*sin(angle),(r+24)*cos(angle),(r+24)*sin(angle),col,2.2);
     }
     c.restore();
     if(d> -420&&d<421){
       const t=part(d,-420,421),p=part(d,-371,327);
       const head=[89+1320*p,center-217*k+177*k*sin(pi*(p-.19))];
       dragon(c,s,0,head,.39*cos(pi*(p-.19)),712*k,.93*Math.min(1,t*4,(1-t)*2.3));
     }
   }
   if(a===1){
     const t=part(d,-416,304);
     const p=part(last,-412,367);
     if(t>0&&t<1){
       const pos=[-83+1490*t,y-74*k-t*t*551*k];
       dragon(c,s,1,pos,-.09-.55*t,766*k,.95*sin(pi*t)**.63);
     }
     if(p>0&&p<1){
       const pos=[360+1088*p,y-701*k+852*k*p*p];
       dragon(c,s,1,pos,.15+.85*p,838*k,.95*sin(pi*p)**.47);
     }
   }
   if(a===2){
     const u=part(d,-452,78);
     const lock=out(part(d,34,428));
     const t=part(last,-684,30),meet=out(part(last,-648,0));
     const alpha=out(u)*(1-part(last,-88,92));
     if(alpha<=0)return;
     const r=k*(209*(1-u)+143-80*t);
     const cy=y-h*.654-57*k*lock;
     c.save();c.globalAlpha*=alpha;
     wheel(c,640,cy,r,ms*.004+meet*2,alpha*.82);
     c.globalCompositeOperation='lighter';
     for(let j=0;j<2;j++){
       const col=j?amber:violet;
       const arc=p=>{const theta=j*pi+ms*.004+p*3.36,dist=r+20+34*p;return [640+cos(theta)*dist,cy+sin(theta)*dist]};
       ribbon(c,arc,0,1,21,col,.88);star(c,...arc(.87),44,col);
     }
     c.restore();
     // Opposite helices. They cross over the axis of the eclipse.
     for(const i of [0,1]){
       const side=i?1:-1;
       const phase=u*.66+meet*2.98;
       const X=640+side*(385*(1-u)+370*cos(phase)*(1-t**5));
       const Y=cy-105*k+side*k*(47+77*sin(phase))*cos(t*2.08)+87*k*t;
       dragon(c,s,i,[X,Y],.39*side*cos(phase),694*k,alpha,-side);
     }
   }
 }

 // Three threads meet in the same red point that appears on a cut enemy.
 // During the lunge they tighten. On contact the loose ends whip outward.
 function pointStrike(c,s,b,ms,targets,k){
   const beats=s.beats,now=beats.findLast(t=>t<=ms)??beats[0];
   const start=beats[0],d=ms-now;
   const lock=out(part(ms,start-503,start-53));
   const open=out(part(d,0,431)),fade=1-part(d,147,493);
   if(!lock||!fade)return;
   const {pose,dx}=movement(s,ms,b);
   const [guard,tip]=sword(pose,b,dx);
   c.save();c.globalCompositeOperation='lighter';
   for(const {x,y,size} of targets){
     const cy=y-size*.072;
     c.save();c.translate(x,cy);c.globalAlpha*=lock*fade;
     const r=(111*(1-lock)+29+174*open)*k;
     glow(c,0,0,r*1.57,ruby,.51*(1-open));
     for(let j=0;j<3;j++){
       const a=.31+pi*j/3+(1-lock)*.8;
       const reach=1510,offset=(1-lock)*(j-1)*165;
       c.save();c.rotate(a);
       for(const side of [-1,1]){
         const line=t=>[side*(open*790+reach*t),side*offset+sin(t*6)*open*(j%2?-85:96)];
         const width=7*(1-open)+2;
         ribbon(c,line,0,1,width*2.23,'#d40325',.31,false);
         ribbon(c,line,0,1,width*.38,ruby,.96);
         stroke(c,...line(0),...line(.209),'#ffd2ad',1.32);
         if(open>0)star(c,...line(.008),23*(1-open),ruby,j);
       }
       c.restore();
     }
     if(d<0){
       ring(c,0,0,r,ruby,3.2);ring(c,0,0,r+12,white,1.3);
       star(c,0,0,29+.34*r,ruby,-.18);
       for(let i=0;i<6;i++){
         const a=i*pi/3+.31+.8*(1-lock);
         stroke(c,(r+16)*cos(a),(r+16)*sin(a),(r+32)*cos(a),(r+32)*sin(a),white,3);
       }
     }else{
       for(let i=0;i<3;i++)ring(c,0,0,r*(1+i*.24),i?ruby:white,3.9*(1-open)+.4);
       star(c,0,0,101*(1-open),white,-.12);
       for(let n=0;n<62;n++){
         const a=n*2.4,reach=(84+n*37%420)*open;
         const px=cos(a)*reach,py=sin(a)*reach*.94+108*open**3;
         c.save();c.translate(px,py);c.rotate(a+n*.31+d*.006);
         c.beginPath();c.moveTo(-7,3);c.lineTo(7+n%17,0);c.lineTo(-1,-2.5-n%6);
         c.closePath();c.fillStyle=n%5?ruby:white;c.fill();c.restore();
       }
     }
     c.restore();
     const length=part(d,-66,60);
     if(length&&d<318){
       // Carry the stroke from the tsuba through the vulnerable point.
       const path=t=>[lerp(guard[0],1455,t),guard[1]+(cy-guard[1])*(1455-guard[0])*t/(x-guard[0])];
       trace(c,path,length,part(d,17,307),ruby,34*k);
       trace(c,t=>[...path(t).map((q,i)=>q+(i?27:0)*sin(pi*t))],length,part(d,25,235),'#ffb599',7*k);
       star(c,...tip,48*(1-part(d,0,289)),ruby,.2);
     }
   }
   c.restore();
 }
 function trace(c,line,p,tail,col,w){
   if(p<=tail)return;
   c.save();c.globalCompositeOperation='lighter';
   ribbon(c,line,tail,p,w*2.55,col,.20,false);
   ribbon(c,line,tail,p,w,col,.89);
   ribbon(c,line,tail,p,w*.28,white,.96);
   if(p<1)star(c,...line(p),w*1.59,col,.23);
   c.restore();
 }
 function moon(c,s,b,d,k){
   if(d< -273||d>546)return;
   const p=part(d,-201,64),tail=part(d,0,359),r=out(part(d,0,482));
   const point=u=>[b.x-224+1385*u,b.y+k*(-86-114*u+113*sin(u*pi))];
   c.save();c.globalAlpha*=1-part(d,161,486);
   for(const j of [-1,1]){
     const curve=u=>{const [x,y]=point(u);return [x,y+(19+42*sin(u*pi))*j*k]};
     trace(c,curve,p,tail,violet,4.8*k);
   }
   trace(c,point,p,tail,violet,43*k);
   if(d>=0){
     c.globalCompositeOperation='lighter';
     for(let n=0;n<4;n++)ring(c,429,b.y,(146+121*n)*r,violet,3.3-.47*n,.155);
     for(let j=0;j<38;j++){
       const u=part(d,2*j,432+2*j);
       if(!u||u>=1)continue;
       const x=98+(j*391)%1132,to=x+344*u;
       const y=b.y+sin(8*j)*32*k;
       const z=y-(135+(j*48)%598)*k*u*(1-u);
       stroke(c,to-14,z+11*(1-2*u),to,z,j%4?violet:white,1.8);
       if(j%4===1)star(c,to,z,9,white,j);
     }
     const v=part(d,0,317);
     // A plane of light catches the falling rain in front of the guard.
     c.save();c.translate(b.x+191*k,b.y-166*k);c.rotate(-.19);c.scale(.34,1);
     glow(c,0,0,(174+87*out(v))*k,violet,(1-v)*.52);
     for(let j=0;j<3;j++)ring(c,0,0,k*(125+v*86+j*24),j===1?white:violet,3.3);
     c.restore();
   }
   c.restore();
 }
 function sun(c,s,b,d,k,j){
   if(d< -260||d>=470)return;
   const right=j%2!==0;
   const sign=right?1:-1;
   const head=.665*part(d,-187,0)**1.45+.335*out(part(d,0,73));
   const tail=part(d,-11,259);
   const line=(u,offset=0)=>{
     const x=(u-.665);
     return [948+1068*x,b.y+k*(-169+sign*(827*x+89*sin(4*x))+offset)];
   };
   c.save();c.globalAlpha*=1-part(d,85,405);
   trace(c,line,head,tail,right?flame:amber,(right?68:50)*k);
   for(const side of [-1,1]){
     const edge=u=>line(u,side*(13+49*sin(pi*u)**2));
     trace(c,edge,head-.007,tail,side>0?amber:flame,7*k);
   }
   c.globalCompositeOperation='lighter';
   for(let n=0;n<32;n++){
     const t=head-n*.024;
     if(t<=tail||t<0)continue;
     const start=line(t,(11+n*3)*sin(n*8+d*.013));
     const end=line(t+.024,(16+n*3)*sin(n*8+d*.013));
     stroke(c,...start,...end,n%2?amber:flame,1+n%4);
     if(n%7===3)star(c,...start,17,amber,t);
   }
   if(d>=0&&right){
     const v=out(part(d,0,394));
     for(let n=0;n<3;n++)ring(c,947,b.y,(168+n*103)*v*k,n?amber:flame,4,.18);
     for(let n=0;n<18;n++){
       const heat=sin(pi*part(d,2*n,363+n*3));
       const x=932+((n*113)%427-198)*v*k;
       const y=b.y+17*sin(n);
       const plume=u=>[x+11*sin(u*7+n)+u*(n-9)*8,y-u*heat*(115+n%5*33)*k];
       ribbon(c,plume,0,1,16*heat,flame,.74,false);
     }
   }
   c.restore();
 }

 function creation(c,b,d,k,last){
   if(d< -363||d>597)return;
   if(!last){
     const head=part(d,-164,49),tail=part(d,24,324);
     for(const sign of [-1,1]){
       const arc=u=>[140+1276*u,b.y+k*(-179+sign*101*sin(pi*(u*1.82-.17)))];
       trace(c,arc,head,tail,sign>0?amber:violet,31*k);
     }
     return;
   }
   const u=out(part(d,-321,-47)),v=out(part(d,0,486));
   const x=944,y=b.y-169*k;
   c.save();c.globalAlpha*=u*(1-part(d,133,531));
   const radius=k*(238-162*u+248*v);
   c.globalCompositeOperation='lighter';
   for(const i of [0,1]){
     const col=i?amber:violet;
     const line=q=>{
       const a=pi*i+u*3.4+q*3.71+v;
       const r=radius*(.7+.55*q)+67*(1-u);
       return [x+r*cos(a),y+r*sin(a)];
     };
     ribbon(c,line,0,1,21*k,col,.94);
     star(c,...line(.78),42*k,col,pi/5);
     for(let j=0;j<32;j++){
       const a=j*2.399+i;
       const beam=radius+(1-u+v)*(j*87%424);
       const len=beam+(1-v)*47;
       stroke(c,x+beam*cos(a),y+beam*sin(a),x+len*cos(a),y+len*sin(a),col,1.1+j%3);
     }
   }
   const point=q=>[x+(q-.5)*1086*.34,y+(q-.5)*1086];
   trace(c,point,part(d,-93,74),part(d,31,376),white,58*k);
   c.restore();
 }
 function hit(c,s,ms,targets){
   const {art}=s.spec;
   c.save();c.globalCompositeOperation='lighter';
   for(const {x,y,foot,size,hits} of targets){
     const k=size/342;
     for(const [j,time] of hits.entries()){
       const d=ms-time;
       if(d< -78||d>473)continue;
       const last=j===hits.length-1;
       const col=art===3?ruby:art===0?violet:art===1?amber:last?white:violet;
       c.save();c.translate(x,y);c.scale(k,k);
       const angle=art===3?-.039:art===0?-.15:art===1?(j%2?.82:-.82):last?1.245:-.22;
       impactLine(c,0,0,d,angle,col,221,last);
       if(d>=0){
         const p=part(d,0,436),v=out(p);
         c.globalAlpha*=1-p*p;
         glow(c,0,0,173,col,.77*(1-v));
         if(art===0){
           for(let i=0;i<2;i++)ring(c,0,(foot-y)/k,(138+55*i)*v+18,i?violet:white,2.2,.17);
         }
         for(let i=0;i<26;i++){
           const a=2.4*i+v*.66;
           const r=(81+(i*37)%212)*v;
           const x=r*cos(a),y=r*sin(a)+117*p*p;
           const z=art===2?i%2?violet:amber:art===1&&i%2?flame:col;
           if(i%3===0)star(c,x,y,5+i%9,z,a+p);
           else stroke(c,x,y,x+13*cos(a),y+13*sin(a),z,2+i%3);
         }
       }
       c.restore();
     }
   }
   c.restore();
 }
 // The final blade cleaves the eclipse from top to bottom. Two halves
 // leave the axis in opposite directions, a new sky shines through.
 function rift(c,src,h,d,focus,k,still){
   const {cx,cy,w}=focus;
   const x=y=>cx+(y-cy)*.271;
   const progress=out(part(d,0,498)),flash=1-out(part(d,7,189));
   const gap=(still?6:63*k)*progress;
   c.save();c.fillStyle='#130921';c.fillRect(0,0,1280,h);
   const g=c.createLinearGradient(429,0,842,0);
   g.addColorStop(0,'#5822c8');g.addColorStop(.49,'#fffaff');g.addColorStop(1,'#ff8b29');
   c.fillStyle=g;c.fillRect(415,0,561,h);
   for(const side of [-1,1]){
     const col=side<0?violet:amber;
     const edge=y=>x(y)+side*gap;
     c.save();
     c.beginPath();c.moveTo(edge(0),0);c.lineTo(edge(h),h);
     c.lineTo(640+side*640,h);c.lineTo(640+side*640,0);c.closePath();c.clip();
     // A slight push-in keeps both displaced halves full bleed. The point
     // on the cutting axis stays on that axis throughout the camera move.
     const dy=side*gap*.39,zoom=1+2*Math.abs(dy)/h;
     c.translate(edge(h/2+dy),h/2+dy);c.scale(zoom,zoom);
     c.drawImage(src,-x(h/2),-h/2);
     c.restore();
     c.save();c.globalCompositeOperation='lighter';
     const line=u=>[edge(h*u),h*u];
     ribbon(c,line,0,1,38*k*(.58+flash),col,.76);
     stroke(c,...line(0),...line(1),white,2.45*k);
     for(let n=0;n<36;n++){
       const t=part(d,1+n*1.27,426+n*3.6);
       const b=(n*1.618)%1*h;
       const a=sin(n*7)*pi;
       const len=out(t)*(31+n%8*38);
       const px=edge(b)+side*len,py=b+len*.55*sin(a)+43*t*t;
       if(!t||t>=1)continue;
       c.save();c.translate(px,py);c.rotate(a+t*4);
       c.globalAlpha*=1-t;
       c.beginPath();c.moveTo(0,-4);c.lineTo(10+n%8*2,2);c.lineTo(-4,6);
       c.closePath();c.fillStyle=col;c.fill();c.restore();
     }
     c.restore();
   }
   c.globalCompositeOperation='lighter';
   glow(c,cx,cy,w*(.12+.12*progress),white,flash*.89);
   star(c,cx,cy,flash*w*.125,white,-.278);
   for(let j=0;j<3;j++)ring(c,cx,cy,w*(.07+progress*(.26+.122*j)),j?amber:violet,3.2*(1-progress));
   if(flash>0){
     c.fillStyle='rgba(255,239,202,'+flash*.19+')';c.fillRect(0,0,1280,h);
   }
   c.restore();
 }
 // Full-screen backgrounds move the enemies away from their HUD anchors.
 // Use the very same contact and camera clock as the attack for the numbers.
 function showDamage(c,s,ms,targets,k){
   for(const {i,time,label,hit} of s.contacts){
     const age=ms-time;
     if(label==null||age<0||age>=514)continue;
     const target=targets.find(t=>t.i===i);
     if(!target)continue;
     const u=out(part(age,0,391)),v=part(age,0,135);
     const size=Math.min(66,48*k)*(s.reduced?1:1+.22*(1-v));
     const x=target.x+(hit%2?17:-9)*k;
     const y=Math.max(size,target.y-target.size*.29-k*(s.reduced?43:13+u*63));
     c.save();c.translate(x,y);c.globalAlpha*=1-part(age,311,514);
     c.font='900 '+size+'px Georgia,"Yu Mincho",serif';
     c.lineJoin='round';c.textAlign='center';c.textBaseline='middle';
     c.lineWidth=size*.168;c.strokeStyle='#14091c';c.strokeText(label,0,0);
     const shade=c.createLinearGradient(0,-size*.36,0,size*.4);
     shade.addColorStop(0,'#fff6d4');shade.addColorStop(.38,'#fff');
     shade.addColorStop(1,colors[s.spec.art]);
     c.fillStyle=shade;c.fillText(label,0,0);
     c.restore();
   }
 }
 function mat(c,s,h,top,bottom,ms){
   const {spec}=s,a=spec.art;
   if(top>130){
     portrait(c,s,0,0,1280,top,a===2?1.15:1.2,part(ms,450,spec.ms),.43);
     shade(c,0,0,1280,top,true,[[0,'#080413aa'],[.42,'#0c041b00'],[1,'#0e0821d6']]);
   }
   if(bottom>147){
     c.save();c.translate(0,h+top);c.beginPath();c.rect(0,0,1280,bottom);c.clip();
     glow(c,610,20,1290,a===3?'#701027':a===0?'#431c68':a===1?'#812406':'#442061',.85);
     atmosphere(c,a,ms,bottom,1.1,spec.beats[0],false);
     const y=Math.min(bottom*.374,431);
     inscription(c,640,y,Math.min(132,bottom*.295),spec.name,spec.lead,colors[a]);
     if(bottom>683)seal(c,s,640,y+292,109,part(ms,0,spec.ms));
     c.restore();
   }
 }
 function artScene(c,s,ms){
   const H=(c.canvas.fxHeight??c.canvas.height),h=Math.min(H,1040),k=Math.min(1.125,h/720);
   const top=(H-h)*.434,mid=top+h/2;
   const {spec,beats}=s,a=spec.art,first=beats[0],d=ms-beats.at(-1);
   const enter=out(part(ms,spec.cutMs-342,spec.cutMs-26));
   const fade=1-part(ms,spec.ms-179,spec.ms);
   c.save();c.globalAlpha*=fade;
   if(enter>0){
     if(s.layout?.h!==h){
       s.layout=layout(s,h,k);
       const layer=document.createElement('canvas');
       layer.width=1280;layer.height=h;
       s.layer=layer.getContext('2d');
     }
     const f=s.layer,{body,targets}=s.layout;
     f.lineJoin=f.lineCap='round';
     const focus=ground(f,s,ms,h,k);
     atmosphere(f,a,ms,h,k,first,false);
     guardian(f,s,body,ms,k);
     actor(f,s,body,ms,true);
     foes(f,s,ms,targets);
     if(a===2&&d<0){
       const p=part(d,-260,-83);
       f.fillStyle='rgba(8,3,20,'+p*.52+')';f.fillRect(0,0,1280,h);
       f.save();f.globalCompositeOperation='lighter';
       const split=u=>[focus.cx+(h*u-focus.cy)*.271,h*u];
       const head=part(d,-119,0);
       ribbon(f,split,0,head,8,white);
       if(head>0)star(f,...split(head),72,white,-.26);
       f.restore();
     }
      if(a===3)pointStrike(f,s,body,ms,targets,k);
      else if(a===0)moon(f,s,body,ms-(beats.findLast(t=>t<=ms)??first),k);
     else for(const [j,beat] of beats.entries()){
       if(a===1)sun(f,s,body,ms-beat,k,j);
       if(a===2)creation(f,body,ms-beat,k,j===beats.length-1);
     }
     hit(f,s,ms,targets);
     atmosphere(f,a,ms,h,k,first,true);
     c.save();c.globalAlpha*=enter;
     c.fillStyle='#0a0616';c.fillRect(0,0,1280,H);
     if(H>h)mat(c,s,h,top,H-h-top,ms);
     c.translate(0,top);
     c.beginPath();c.rect(0,0,1280,h);c.clip();
     if(a===2&&d>=0)rift(c,f.canvas,h,d,focus,k,s.reduced);
     else c.drawImage(f.canvas,0,0);
      showDamage(c,s,ms,targets,k);
     for(const edge of [0,h]){
       const sign=edge? -1:1;
       shade(c,0,edge,1280,sign*71,true,[[0,'#0c031dd9'],[1,'#0b031b00']]);
       stroke(c,0,edge+6*sign,1280,edge+6*sign,colors[a],2);
       stroke(c,0,edge+11*sign,1280,edge+11*sign,'#ffe2aa91',1);
     }
     c.restore();
   }
   banner(c,s,ms,mid,h);
   c.restore();
 }

 // Each cut-in is a single row. Positions are relative to that row so the
 // small sheet can use exactly the same tracking and framing on phones.
 const pupils={tiger:[.699,.33],petals:[.641,.412],sun:[.641,.15],moon:[.577,.42],
   sight:[.575,.39],mist:[.611,.26],dragon:[.669,.477],point:[.753,.385],twin:[.443,.47],gold:[.451,.324]};
 function rareStrip(c,s,ms){
   const {face,spec:{cutMs,color,rare,name,rows,row}}=s;
   if(ms>=cutMs||ms<=0||s.reduced)return;
   const H=c.canvas.fxHeight??c.canvas.height,t=ms/cutMs;
   const enter=out(part(t,0,.19)),exit=part(t,.67,1)**2,open=enter-exit;
   const lift=out(part(ms,Math.max(74,s.beats[0]-86),s.beats[0]+72));
   const tall=H>1200,half=Math.min(tall?99:78,H*.109)*open*(tall?1:1-.36*lift);
   const mid=tall?Math.min(H*.27,s.body.y-s.body.h-135):Math.min(147,H*.157);
   const angle=rare==='sun'||rare==='tiger'||rare==='gold'?.028:-.029;
   c.save();c.translate(640,Math.max(half+16,mid-(tall?0:61*lift)));c.rotate(angle);c.translate(-640,0);
   c.globalAlpha*=open;
   c.save();c.beginPath();c.rect(-20,-half,1320,2*half);c.clip();
   c.fillStyle=ink;c.fillRect(-20,-half,1320,2*half);
   if(face?.naturalWidth){
     const [px,py]=pupils[rare];
     const w=1330+68*(1-enter)+49*t,h=w*face.naturalHeight/face.naturalWidth/rows;
     const x=(1280-w)*.5,y=Math.min(-half-2,Math.max(half+2-h,-h*py));
     const sh=face.naturalHeight/rows;
     c.drawImage(face,0,row*sh+1,face.naturalWidth,sh-2,x,y,w,h);
     const iris=x+w*px,cy=y+h*py,flash=sin(pi*part(t,.14,.85));
     c.save();c.globalCompositeOperation='lighter';c.globalAlpha*=flash;
     glow(c,iris,cy,48,color,.66);star(c,iris,cy,15,color,.16);
     ribbon(c,u=>[iris+(u-.5)*313,cy+(u-.5)*8],0,1,3,color,.86);
     c.restore();
   }
   shade(c,-20,-half,810,2*half,false,[[0,'#080414f7'],[.37,'#090419cc'],[.8,'#16061d26'],[1,'#16061d00']]);
   // A single large name, with no additional reading required before impact.
   c.translate(-58*(1-enter)+26*exit,0);
   const size=(name.length>5?54:85)*(tall?1:1-.18*lift);
   c.font='900 '+size+'px "Yu Mincho","Hiragino Mincho ProN",serif';
   c.textAlign='center';c.textBaseline='middle';
   const g=c.createLinearGradient(0,-size*.55,0,size*.55);
   for(const [stop,col] of [[0,white],[.43,'#ffffff'],[.93,color]])g.addColorStop(stop,col);
   c.strokeStyle='#170a19';c.lineWidth=6;c.strokeText(name,272,6,450);
   c.fillStyle=g;c.fillText(name,272,6,450);
   for(const dir of [-1,1]){
     const x=272+dir*(Math.min(450,c.measureText(name).width)*.5+32);
     stroke(c,x,0,x+dir*93,0,color,1.5);star(c,x,0,14,color);
   }
   c.restore();
   c.globalCompositeOperation='lighter';
   for(const sign of [-1,1]){
     const y=half*sign;
     stroke(c,-16,y,1296,y,color,4);
     stroke(c,-16,y+sign*6,1296,y+sign*6,white,1);
     star(c,1280*(sign===1?t:1-t),y,38,color,.04);
   }
   c.restore();
 }
 function palmHit(c,d,j,last,col){
   const p=out(part(d,-34,164)),r=last?126:82;
   c.rotate(j%2?-.37:.16);
   // A compressed pressure wave followed by the three claws of the tiger.
   glow(c,0,0,r*(.45+p),col,.95*(1-p));
   ring(c,0,0,r*p,col,6*(1-p)+1,.54,1.45);
   if(last)ring(c,0,0,r*p*.74,white,2,.58,1.45);
   for(const k of [-1,0,1]){
     const path=u=>[r*(u*2.4-1.5),k*r*(.27-.12*u)-sin(pi*u)*r*.18];
     trace(c,path,out(part(d,-54,29)),part(d,0,139),col,last?14:8);
   }
   if(d>=0)for(let n=0;n<14;n++){
     const a=2.4*n;
     const len=r*(.42+(n%5)*.23),end=len*(p+.34*(1-p));
     stroke(c,len*p*cos(a),len*p*sin(a),end*cos(a),end*sin(a),n%2?col:white,3);
   }
   star(c,0,0,(last?95:57)*sin(pi*part(d,-34,132)),col,.6);
 }
 function petals(c,d,j,col){
   const p=part(d,-45,289),scatter=out(p);
   for(let n=0;n<13;n++){
     const a=n*2.4+j*1.75,dist=(74+n%6*22)*scatter;
     c.save();c.translate(cos(a)*dist,sin(a)*dist*.86+p*p*64);
     c.rotate(a+p*4);c.scale(.7+.8*sin(pi*p),.35+.68*Math.abs(cos(a+6*p)));
     c.beginPath();c.moveTo(-9,0);c.bezierCurveTo(-2,-9,10,-8,10,-3);
     c.lineTo(7,0);c.lineTo(10,3);c.bezierCurveTo(10,8,-2,9,-9,0);
     c.fillStyle=n%3?col:'#fff4f8';c.fill();c.restore();
   }
   impactLine(c,0,0,d,j*2.12-.9,col,161,false);
 }
 function threads(c,d,col,count){
   const open=out(part(d,-179,-18)),breakage=out(part(d,0,236));
   const r=86+78*breakage;
   c.save();c.globalAlpha*=open*(1-breakage);
   ring(c,0,0,r,col,3,.47*open);
   ring(c,0,0,36+23*breakage,white,1.5);
   glow(c,0,0,56,col,.7);
   for(let i=0;i<4;i++){
     c.rotate(pi/2);stroke(c,25,0,55,0,col,3);
   }
   c.restore();
   for(let i=0;i<count;i++){
     c.save();c.rotate(.18+.43*(i-(count-1)/2));
     for(const side of [-1,1]){
       const x=side*breakage*153,y=side*(i%2?1:-1)*breakage*62;
       stroke(c,x,y,side*235,0,col,4);
       stroke(c,x,y,side*235,0,white,1);
       star(c,x,y,17,col,breakage);
     }
     c.restore();
   }
   impactLine(c,0,0,d,-1.17,col,178,true);
 }
 function crescent(c,d,col){
   const t=out(part(d,-122,53)),p=part(d,0,268);
   const r=94+53*out(p);
   const arc=u=>[r*cos(4.96-4.52*u),r*sin(4.96-4.52*u)];
   trace(c,arc,t,p,col,32);
   for(let i=0;i<3;i++){
     const v=part(d,i*40,270);
     if(v>0)ring(c,0,73+i*8,172*out(v),i%2?white:col,2,.17);
   }
   impactLine(c,0,0,d,-.5,col,127,false);
 }
 function solarHit(c,d,col){
   const gather=out(part(d,-163,0)),p=part(d,0,262),radius=65*gather+86*out(p);
   c.save();c.globalAlpha*=gather*(1-p);
   glow(c,0,0,radius*1.9,col,.82);
   ring(c,0,0,radius,amber,5);
   ring(c,0,0,radius*.86,white,2);
   c.rotate(d*.002);
   for(let i=0;i<20;i++){
     c.rotate(pi/10);
     const len=radius*(i%2?1.36:1.78);
     ribbon(c,u=>[radius+(len-radius)*u,15*sin(u*pi)],0,1,8,amber,.91,false);
   }
   c.restore();
   const blaze=u=>[11-22*u,183-468*u];
   trace(c,blaze,out(part(d,-65,60)),part(d,9,196),col,59);
   impactLine(c,0,0,d,-1.33,amber,191,true);
 }
 function dragonRush(c,s,ms){
   const {spec,body:b,foe,beats}=s;
   const d=ms-beats[0],p=out(part(d,-197,24)),pass=part(d,0,260);
   if(d< -197||pass>=1)return;
   const x=b.x+.24*b.h,y=b.y-b.h*.53;
   const length=Math.max(240,foe.x-x),rise=Math.min(90,b.h*.31);
   const track=u=>[lerp(x,foe.x,u),lerp(y,foe.y,u)-sin(u*pi)*rise];
   const head=track(p+pass*.44);
   const angle=Math.atan2(foe.y-y-pi*rise*cos(p*pi),length);
   const alpha=part(d,-197,-107)*(1-pass);
   c.save();c.globalAlpha*=alpha;
   trace(c,track,p,pass,spec.color,32);
   dragon(c,s,Number(spec.rare==='gold'),head,angle,Math.min(675,length*1.25),1);
   c.restore();
 }
 function moonDraw(c,s,ms){
   const {body:b,beats,groups,spec}=s;
   const d=ms-beats[0],p=part(d,-245,0),fade=1-part(d,0,270),col=spec.color;
   const r=Math.min(113,b.h*.42),x=b.x+.4*b.h,y=b.y-.83*b.h;
   c.save();c.globalCompositeOperation='lighter';c.globalAlpha*=p*fade;
   glow(c,x,y,r*1.72,col,.75);ring(c,x,y,r,col,3);
   const disc=c.createRadialGradient(x+r*.28,y-r*.41,r*.1,x,y,r);
   disc.addColorStop(0,'#365b9b44');disc.addColorStop(.83,'#74bdff85');disc.addColorStop(1,'#e0fcfff0');
   c.beginPath();c.arc(x,y,r*.95,0,tau);c.fillStyle=disc;c.fill();
   c.save();c.clip();
   for(let j=0;j<9;j++){
     const offset=sin(j*7)*r*.77;
     const cloud=u=>[x+r*(2.1*u-1.1)+d*.095,y+offset+sin(u*4+j)*r*.11];
     ribbon(c,cloud,0,1,r*(.04+.03*(j%4)),white,.33,false);
   }
   c.restore();
   star(c,x+r*.71,y-r*.695,r*.27,white,.13);
   for(let i=0;i<3;i++)ring(c,x,b.y-17+i*10,r*(1.2+i*.43),col,2,.094);
   c.restore();
   for(const {unit} of groups){
     const path=u=>[lerp(b.x+49,unit.x+148,u),lerp(b.y-b.h*.5,unit.y,u)-18*sin(pi*u)];
     trace(c,path,out(part(d,-132,53)),part(d,0,195),col,17);
   }
 }
 function rareScene(c,s,ms){
   const {spec,beats,body,groups}=s,{rare,color}=spec;
   if(s.reduced){standard(c,s,ms);return}
   const strength=part(ms,0,beats[0])*(1-part(ms,beats.at(-1),spec.ms));
   const H=c.canvas.fxHeight??c.canvas.height;
   c.save();c.globalAlpha*=.32*strength;c.fillStyle=ink;c.fillRect(0,0,1280,H);c.restore();
   if(rare==='dragon'||rare==='gold')dragonRush(c,s,ms);
   if(rare==='moon')moonDraw(c,s,ms);
   actor(c,s,body,ms);
   c.save();c.globalCompositeOperation='lighter';
   for(const {unit,hits} of groups)for(const [j,t] of hits.entries()){
     const d=ms-t,last=j===hits.length-1;
     if(d< -185||d>311)continue;
     const k=.54+.46*clamp(unit.size/242);
     c.save();c.translate(unit.x,unit.y);c.scale(k,k);
     c.globalAlpha*=part(d,-185,-76)*(1-part(d,91,310))*(1-part(ms,spec.ms-92,spec.ms));
     switch(rare){
       case 'tiger':case 'point':palmHit(c,d,j,last,color);break;
       case 'petals':petals(c,d,j,color);break;
       case 'sight':threads(c,d,color,j?0:spec.cuts);break;
       case 'mist':crescent(c,d,color);break;
       case 'sun':solarHit(c,d,color);break;
       case 'moon':
         impactLine(c,0,0,d,-.05,color,202,true);
         ring(c,0,0,129*out(part(d,-59,215)),color,3,.27,-.09);
         break;
       case 'twin':impactLine(c,0,0,d,j%2?.72:-.72,j%2?violet:amber,195,false);break;
       case 'gold':case 'dragon':
         for(const side of [-1,1])impactLine(c,0,0,d,side*.4,color,179,false);
         break;
     }
     c.restore();
   }
   c.restore();
   rareStrip(c,s,ms);
 }
 function standard(c,s,ms){
   const {spec,body,groups}=s;
   const ia=spec.tone==='iai';
   const time=s.beats[0],wind=part(ms,0,time),release=1-part(ms,time,spec.ms);
   if(ia){
     c.fillStyle='rgba(21,5,45,'+.29*wind*release+')';c.fillRect(0,0,1280,(c.canvas.fxHeight??c.canvas.height));
   }
   actor(c,s,body,ms);
   c.save();c.globalCompositeOperation='lighter';
   for(const {unit,hits} of groups)for(const [j,t] of hits.entries()){
     const age=ms-t;
     if(age< -165||age>355)continue;
     const col=spec.color||(ia||j%2?violet:amber);
     const v=clamp(unit.size/238),k=.57+.47*v;
     if(ia){
       const path=u=>[lerp(body.x,unit.x+155,u),lerp(body.y-body.h*.49,unit.y-24,u)-sin(u*pi)*28*k];
       trace(c,path,part(age,-125,34),part(age,7,198),col,19*k);
     }
     impactLine(c,unit.x,unit.y,age,ia?-.094:j%2?.88:-.89,col,154*k,true);
   }
   c.restore();
 }
 function render(c,s,ms){
   if(ms<0||ms>=s.spec.ms)return;
   c.save();c.lineCap=c.lineJoin='round';
   const {spec}=s;
   if(special(spec)){
     const ready=s.landscape?.naturalWidth&&s.sheets[0]?.naturalWidth&&
       s.groups.length&&s.groups.every(g=>g.cell?.img?.naturalWidth);
     if(ready){
       // Keep the home stance while the curtain is opening or dissolving.
       if(ms<spec.cutMs-24||ms>spec.ms-181)drawPose(c,s,0,s.body);
       artScene(c,s,ms);
     }else{
       // A cold first encounter can still show the swing and hit marks.
       standard(c,s,ms);
       banner(c,s,ms,(c.canvas.fxHeight??c.canvas.height)*.46,Math.min(941,(c.canvas.fxHeight??c.canvas.height)));
       showDamage(c,s,ms,s.groups.map(g=>g.unit),1);
     }
   }else if(spec.rare)rareScene(c,s,ms);
   else standard(c,s,ms);
   c.restore();
 }
 const owners=new WeakMap();
 function live(spec,body,foe,units,contacts,selector,overlay){
   if(special(spec)||spec.rare)dismiss();
   const s=scene(spec,body,foe,units,contacts,battleArt.texture||battleArt.image);
   s.reduced=window.matchMedia('(prefers-reduced-motion: reduce)').matches;
   if(special(spec))for(const g of s.groups)g.cell=enemyCell(g.unit);
   let node;
   function release(){
     if(node&&owners.get(node)===s){
       owners.delete(node);delete node.dataset.eyePose;
     }
   }
   function bind(el){
     if(el!==node){release();node=el}
   }
   function paint(c,ms){
     if(ms>=spec.ms){release();return}
     if(!node?.isConnected)bind(main.querySelector(selector+' .sprite'));
     if(!node)return;
     if(s.sheets[0]?.naturalWidth){
       const pose=String(movement(s,ms,s.body).pose);
       if(node.dataset.eyePose!==pose)node.dataset.eyePose=pose;
       owners.set(node,s);
     }
     if(spec.overlay)overlay(c,ms/spec.ms);
     render(c,s,ms);
   }
   paint.cleanup=release;paint.bindSprite=bind;
   return paint;
 }
 // Kosuke's duel is a single measured strike. All motion is a function of
 // the playhead, including the shard paths, so scrubbing never replays a hit.
 const death=arts[3],endingFiles=[sources[0],sources[2],death.land,death.image];
 function ending(art,clock,hits){
   const sheet=art.boss,cell={img:sheet,size:'300% 200%',x:0,y:0,reverse:false};
   const s={spec:death,beats:death.beats,face:art[death.image],landscape:art[death.land],
     sheets:[art[sources[0]],null,art[sources[2]]],groups:[{unit:{i:0},cell,hits:death.beats}]};
   const {body,targets}=layout(s,720,1);
   const {x,y,size}=targets[0],cy=y-size*.072;
   const contact=Math.round(1000*(clock.attacks[0]-clock.start));
   const length=Math.round(1000*(clock.reply-clock.start));
   const locks=[contact-1820,contact-1330,contact-860];
   const main=death.beats[0],number=hits[0].toLocaleString('ja-JP');
   let c,frozen=false;
   function ready(){return sheet.naturalWidth&&endingFiles.every(f=>art[f]?.naturalWidth)}
   // Each fracture is shared by the two adjoining panes. The long irregular
   // rays cover every corner of the original 16:9 surface without seams.
   const rays=Array.from({length:15},(_,j)=>{
     const a=j*tau/15+sin(j*33)*.09-.064;
     return [0,92,157,268,354,537,765,1098,1500].map((r,i)=>{
       const b=a+.088*sin(1.756*j+2.69*i),dist=r*(1+.102*cos(i*9-j*.775));
       return [x+dist*cos(b),cy+dist*sin(b)];
     });
   });
   const panes=rays.map((ray,j)=>{
     const next=rays[(j+1)%rays.length],path=new Path2D();
     path.moveTo(x,cy);
     for(const p of [...ray,...next.slice().reverse()])path.lineTo(...p);
     path.closePath();
     return {path,angle:(j+.5)*tau/rays.length-.064,lag:(j*73)%177,spin:.31*sin(j*6.92)};
   });
   function thread(c,j,ms,alpha){
     const age=ms-locks[j],t=out(part(age,-331,12));
     if(!t||!alpha)return;
     const settle=out(part(age,0,288));
     const a=.31+pi*j/3+(1-settle)*.27;
     c.save();c.translate(x,cy);c.rotate(a);c.globalAlpha*=alpha*t;
     for(const dir of [-1,1]){
       const path=u=>[dir*1490*u,dir*((1-t)*196+(1-settle)*81*sin(u*4.6+age*.012))*u];
       ribbon(c,path,0,1,12,ruby,.29,false);
       ribbon(c,path,0,1,3.5,ruby,.86);
       const pos=(1-t)*.86;
       star(c,...path(pos),31*(1-settle)+6,white,.17);
       for(let i=0;i<5;i++){
         const v=((ms*.00088+i*.19+j*.147)%1);
         star(c,...path((1-v)*.74),3+8*sin(pi*v),ruby,-a);
       }
     }
     c.restore();
     c.save();c.translate(x,cy);c.globalAlpha*=alpha*t;
     const r=32+21*j+156*(1-t);
     for(let i=0;i<6;i++){
       c.rotate(pi/3);
       ring(c,0,0,r,j===1?amber:ruby,2.4,1,a,.67);
       stroke(c,r-4,0,r+8,0,white,1.8);
     }
     if(age>=0&&age<385){
       const f=part(age,0,385);
       c.globalAlpha*=1-f;
       ring(c,0,0,32+193*out(f),white,3.5*(1-f)+.5);
       star(c,0,0,74*(1-f),ruby,-.08);
     }
     c.restore();
   }
   // The moon goes dark with the blade held at the hip. The three moving
   // threads and the sword point are the only things left in full colour.
   function sight(c,ms,motion,focus){
     const d=ms-contact,lock=part(ms,1560,2230),hold=part(d,-675,-267);
     const fade=1-part(d,-107,0),eclipse=hold*(1-part(d,-35,192));
     if(eclipse>0){
       c.save();c.globalAlpha*=eclipse;
       const r=focus.w*.118;
       glow(c,focus.cx,focus.cy,r*1.38,ruby,.65);
       c.beginPath();c.arc(focus.cx-r*(1-hold)*2.5,focus.cy,r*.91,0,tau);c.fillStyle='#0f0312';c.fill();
       ring(c,focus.cx,focus.cy,r*.91,'#ff7957',2.4);
       c.fillStyle='rgba(7,1,12,.71)';c.fillRect(0,0,1280,720);c.restore();
     }
     if(!lock||d>=0)return;
     c.save();c.globalCompositeOperation='lighter';
     for(let j=0;j<3;j++)thread(c,j,ms,fade*(1-.58*hold));
     const r=22+118*(1-lock)-12*hold;
     glow(c,x,cy,68+61*hold,ruby,.53+.39*hold);
     ring(c,x,cy,r,ruby,3);ring(c,x,cy,r+8,white,1.2);
     star(c,x,cy,19+13*lock+22*hold,white,.22);
     if(hold){
       const {pose,dx}=movement(s,motion,body);
       const [guard,tip]=sword(pose,body,dx);
       c.globalAlpha*=hold;
       stroke(c,...guard,...tip,ruby,4.7);stroke(c,...guard,...tip,white,1.1);
       const p=out(part(d,-381,-53));
       const ray=u=>[x+(u-1)*1090,cy+(1-u)*34];
       ribbon(c,ray,0,p,4.5,ruby,.88);
       star(c,...ray(p),36*sin(pi*p),white,-.025);
     }
     c.restore();
   }
   function puncture(c,d){
     if(d<0)return;
     const u=out(part(d,0,687)),pulse=1-out(part(d,45,391));
     c.save();c.translate(x,cy);c.globalCompositeOperation='lighter';
     c.rotate(-.031);
     const axis=p=>[-1250+1770*p,0];
     ribbon(c,axis,0,1,89*pulse,ruby,.69,false);
     ribbon(c,axis,0,1,19*pulse+4*(1-u),white,.97);
     for(let j=0;j<3;j++){
       const t=part(d,51*j,590+143*j);
       if(!t||t>=1)continue;
       const r=40+(j?370:600)*out(t);
       c.save();c.globalAlpha*=(1-t)**1.3;
       ring(c,0,0,r,j===1?white:ruby,5.1*(1-t)+1,j?.88:1,-.17);
       ring(c,0,0,r+10,j?amber:white,1.1,j?.88:1,-.17);c.restore();
     }
     for(let j=0;j<54;j++){
       const theta=j*2.399+.05,rad=u*(130+j*109%874);
       const xx=cos(theta)*rad,yy=sin(theta)*rad*.75;
       const q=(1-u)*(41+j%15*14);
       c.globalAlpha=.84*(1-u);
       stroke(c,xx,yy,xx+cos(theta)*q,yy+sin(theta)*q*.75,j%4?ruby:white,1+j%4);
     }
     c.globalAlpha=1;
     glow(c,0,0,396,ruby,pulse*.74);
     star(c,0,0,357*pulse,white,.18);star(c,0,0,203*pulse,amber,.78);
     c.restore();
   }
   function crack(c,d){
     if(d<62)return;
     c.save();c.globalCompositeOperation='lighter';c.lineJoin='bevel';
     for(const [j,ray] of rays.entries()){
       const u=out(part(d,62+(j*57)%161,656+(j*37)%210));
       const reach=u*(ray.length-1),v=Math.floor(reach);
       c.beginPath();c.moveTo(x,cy);
       for(let i=1;i<=v;i++)c.lineTo(...ray[i]);
       const next=ray[v+1]||ray[v];
       const point=ray[v].map((p,i)=>lerp(p,next[i],reach-v));
       c.lineTo(...point);
       c.strokeStyle='#f9124263';c.lineWidth=6;c.stroke();
       c.strokeStyle=j%3?'#ff767bd0':'#ffecbc';c.lineWidth=1.45;c.stroke();
       star(c,...point,(1-u)*23,ruby,.09);
       if(v>=3){
         const [a,b]=ray[3],angle=j*tau/15+(j%2?1:-1)*.71;
         stroke(c,a,b,a+72*u*cos(angle),b+72*u*sin(angle),ruby,1.7);
       }
     }
     c.restore();
   }
   function scatter(ctx,image,d){
     for(const {path,angle,lag,spin} of panes){
       const t=part(d,626+lag,1370+lag),f=t*t;
       if(t>=1)continue;
       ctx.save();ctx.globalAlpha*=1-part(t,.43,1);
       ctx.translate(x+1118*f*cos(angle),cy+f*(993*sin(angle)+226*t));
       ctx.rotate(spin*f);ctx.translate(-x,-cy);ctx.clip(path);
       ctx.drawImage(image,0,0,1280,720);
       ctx.strokeStyle='#ffdb95';ctx.lineWidth=3.3;ctx.stroke(path);
       ctx.restore();
     }
   }
   function fragments(c,d,narrow){
     const t=part(d,537,length-contact),cx=narrow?890:956;
     if(!t||t>=1)return;
     c.save();c.globalCompositeOperation='lighter';
     for(let j=0;j<98;j++){
       const u=part(t,(j%11)*.018,.76+(j%9)*.03);
       if(!u||u>=1)continue;
       const a=j*2.399,r=(165+j*117%1046)*out(u);
       const px=cx+cos(a)*r,py=389+sin(a)*r*.76+371*u*u;
       c.save();c.translate(px,py);c.rotate(a+sin(j)*u*6);
       c.globalAlpha*=Math.min(1,u*6,(1-u)*3);
       const w=(5+j%7*3)*(1-.45*u);
       if(j%6===0)star(c,0,0,w*1.2,amber,a);
       else{
         c.beginPath();c.moveTo(-w,0);c.lineTo(w*.5,-w*.42);c.lineTo(w*1.6,w*.14);
         c.closePath();c.fillStyle=j%4?'#ff315569':'#ffb85987';c.fill();
         stroke(c,-w,0,w*.5,-w*.42,j%4?ruby:white,1.4);
       }
       c.restore();
     }
     // One loose strand winds back around his hand as gravity takes over.
     const f=part(d,1000,length-contact);
     if(f>0){
       const line=p=>[cx+1110*(p-1),436+sin(p*8+f*7)*(1-p)*(161-116*f)];
       ribbon(c,line,f*f,out(part(f,0,.44)),7,ruby,.8);
       star(c,...line(f*f),28*sin(pi*f),white);
       glow(c,cx,436,114,ruby,.39*sin(pi*f));
     }
     c.restore();
   }
   function reflection(entrance,d){
     const ms=contact+d;
     // Hold the draw, cut at full speed and keep the blade extended in
     // the broken reflection. The one attack lands at exactly d = 0.
     const motion=d< -170?lerp(630,main-105,part(ms,1680,contact-170)):
       d<0?lerp(main-105,main,part(d,-170,0)):main+Math.min(307,d*.26);
     const focus=ground(c,s,motion,720,1);
     atmosphere(c,3,ms,720,1,contact,false);
     actor(c,s,body,motion,true);
     foes(c,s,motion,targets);
     sight(c,ms,motion,focus);
     if(d>=0)pointStrike(c,s,body,motion,targets,1);
     puncture(c,d);crack(c,d);
     atmosphere(c,3,ms,720,1,contact,true);
     for(const edge of [0,720]){
       const sign=edge?-1:1;
       shade(c,0,edge,1280,sign*76,true,[[0,'#0b0218f7'],[1,'#12020a00']]);
       stroke(c,0,edge+6*sign,1280,edge+6*sign,ruby,2);
       stroke(c,0,edge+11*sign,1280,edge+11*sign,'#ffcd88ba',1);
     }
     if(entrance<1){
       c.save();c.globalCompositeOperation='destination-in';
       c.fillStyle='rgba(0,0,0,'+entrance+')';c.fillRect(0,0,1280,720);c.restore();
     }
   }
   function draw(ctx,ms,narrow,stage){
     // Follow the game's adaptive resolution. On small surfaces, hold the
     // reflection at the instant it splits while the shards keep moving.
     const width=Math.min(ctx.canvas.width,ctx.canvas.width<=960?800:1280);
     if(!c||c.canvas.width!==width){
       cell.ratio=sheet.naturalWidth*2/(sheet.naturalHeight*3);
       const layer=c?.canvas??document.createElement('canvas');
       layer.width=width;layer.height=width*9/16;
       c=layer.getContext('2d',{willReadFrequently:true});
       c.setTransform(width/1280,0,0,width/1280,0,0);
       c.lineJoin=c.lineCap='round';frozen=false;
     }
     const d=ms-contact,entrance=out(part(ms,1210,1760));
     if(entrance<1||d>=626)stage();
     const freeze=width<=960&&d>=626&&d<1550;
     if(d<1550&&(!freeze||!frozen)){
       c.clearRect(0,0,1280,720);
       frozen=freeze;
       if(entrance)reflection(entrance,freeze?626:d);
     }
     // A thin red thread opens into the corrected, single-handed key art.
     if(ms<675){
       const p=out(part(ms,0,403)),f=1-part(ms,302,675);
       c.save();c.globalCompositeOperation='lighter';c.globalAlpha*=f;
       const ray=u=>[u*1280,389-58*u];
       ribbon(c,ray,0,p,9,ruby);star(c,...ray(p),76*f,ruby,-.06);c.restore();
     }
     if(ms>295&&ms<1950)banner(c,s,death.cutMs*part(ms,295,1950),360,720);
     ctx.save();ctx.setTransform(ctx.canvas.width/1280,0,0,ctx.canvas.height/720,0,0);
     ctx.lineCap=ctx.lineJoin='round';
     if(d<626)ctx.drawImage(c.canvas,0,0,1280,720);
     else if(d<1550)scatter(ctx,c.canvas,d);
     fragments(ctx,d,narrow);
     if(d>=0&&d<1290){
       const f=out(part(d,0,690)),flash=1-out(part(d,0,176));
       ctx.save();ctx.translate(985,183-63*f);ctx.rotate(-.066);
       ctx.globalAlpha=1-part(d,834,1290);ctx.textAlign='center';
       ctx.font='italic 900 '+(86+27*flash)+'px Georgia,serif';
       ctx.shadowBlur=19;ctx.shadowColor=ruby;ctx.strokeStyle='#1e0515';ctx.lineWidth=11;
       ctx.strokeText(number,0,0);ctx.fillStyle=white;ctx.fillText(number,0,0);
       star(ctx,-ctx.measureText(number).width/2-12,-36,39*(1-f),ruby,-.03);
       ctx.restore();
     }
     ctx.restore();
   }
   return {ready,draw};
 }
 return {endingFiles,ending,arts,moves,files,rareFiles,rareAssets,thrust,rares,rareMove,special,select,impact,score,origin,scene,render,movement,drawPose,live,
   awaken,readyState,readyFrame,notify,dismiss};
})();

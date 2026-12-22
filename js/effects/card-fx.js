'use strict';
// One timeline per committed card. Offsets are percentages of the actor sprite.
// Each key pose is [horizontal, vertical, lean in degrees], from windup to recovery.
const cardFX=(()=>{
 const cues=new Map();
 function cue(id,ms,pose,...steps){
   cues.set(id,{id,ms,pose,steps});
 }
 cue('chain_散弾念波',400,'strike',[-8,4,-6],[13,-6,6],[2,0,-2]); // 散弾念波
 cue('chain_封鎖線',450,'strike',[-4,2,-5],[0,0,4],[3,1,-2],[0,0,3]); // 封鎖線
 cue('chain_鎖の繭',450,'guard',[-10,2,-5],[6,-1,4],[0,1,1]); // 鎖の繭
 cue('chain_共振破砕',500,'strike',[-5,9,-4],[8,-10,5],[3,-2,1]); // 共振破砕
 cue('chain_念動解体',450,'strike',[9,-2,3],[-9,2,-7],[14,0,7]); // 廃鉄錬成
 cue('chain_電磁網',500,'guard',[-10,1,-4],[-6,-5,-6],[0,0,2]); // 電磁網
 cue('chain_巨神の掌',750,'strike',[-3,10,5],[1,1,0],[4,-12,-5]); // 巨神の掌
 cue('chain_鎖獄崩壊',950,'strike',[-11,-3,-10],[14,5,9],[-6,0,-5]); // 鎖獄崩壊
 cue('chain_無限鎖界',800,'guard',[0,-6,0],[0,-12,0],[0,-12,0],[0,2,0]); // 無限鎖界
 cue('chain_路面剥離',450,'strike',[-5,2,-4],[14,5,6],[20,-7,-6]); // 路面剥離
 cue('chain_過剰出力',350,'strike',[-3,6,4],[0,-6,-8],[5,-1,-2]); // 過剰出力
 cue('chain_念動王冠',750,'guard',[0,2,3],[0,-5,0],[2,-10,-2]); // 念動王冠
 cue('blood_赤拳',420,'strike',[-4,0,-3],[14,0,7],[6,2,-4],[21,0,6],[12,1,-3],[29,-3,8]); // 連拳
 cue('blood_双爪',400,'strike',[-7,3,-5],[24,-4,9],[16,1,-7]); // 双爪
 cue('blood_引き裂き',450,'strike',[9,3,9],[19,5,11],[-12,-2,-10]); // 引き裂き
 cue('blood_骨鎧',450,'guard',[1,5,3],[-5,9,-2],[-5,8,-3],[0,0,0]); // 骨鎧
 cue('blood_裂傷爆発',450,'strike',[-13,2,-6],[-10,2,-5],[10,1,9]); // 裂傷爆発
 cue('blood_血の沸騰',400,'guard',[0,-4,-3],[0,1,0],[0,-7,-5]); // 血の沸騰
 cue('blood_狩人の刻印',400,'strike',[12,7,6],[12,7,6],[-4,2,-4]); // 狩人の刻印
 cue('blood_紅蓮再誕',900,'strike',[-2,11,8],[0,-12,-6],[4,-6,-3]); // 紅蓮再誕
 cue('blood_大地穿ち',800,'strike',[-4,2,-5],[10,-16,-7],[27,8,11],[22,6,8]); // 大地穿ち
 cue('blood_獣王乱舞',900,'strike',[-9,6,-8],[38,2,9],[4,5,-5],[48,-6,12],[17,1,-4],[46,4,10]); // 獣王乱舞
 cue('blood_追い打ち',350,'strike',[18,1,5],[27,0,8],[4,2,-3]); // 追い打ち
 cue('blood_血界開放',850,'guard',[0,6,8],[-6,-6,-11],[-4,-4,-8]); // 血界開放
 cue('ice_針の雨',450,'strike',[-4,-7,-6],[6,6,8],[5,3,5]); // 針の雨
 cue('ice_秒針',300,'strike',[0,0,0],[9,0,8],[9,0,8]); // 秒針
 cue('ice_氷鏡の盾',450,'guard',[-10,0,-6],[-7,2,1],[-8,0,-4]); // 氷鏡の盾
 cue('ice_氷牢',500,'guard',[1,-3,-3],[0,6,4],[0,5,2]); // 氷牢
 cue('ice_蒼月の槍',500,'strike',[5,-6,-5],[10,-12,-7],[-6,1,3]); // 蒼月の槍
 cue('ice_時間断裂',500,'strike',[13,0,4],[2,0,-2],[21,0,5]); // 時間断裂
 cue('ice_氷河落とし',500,'strike',[0,-14,0],[0,-13,-2],[0,7,4]); // 氷河落とし
 cue('ice_氷竜咆哮',950,'strike',[-13,-4,-10],[-10,-5,-9],[17,3,12],[11,2,6]); // 氷竜咆哮
 cue('ice_零時の鐘',850,'guard',[0,-8,0],[0,-10,0],[0,3,0]); // 零時の鐘
 cue('ice_氷蝶乱舞',800,'strike',[-10,-4,-4],[-7,-11,0],[7,-5,4]); // 氷蝶乱舞
 cue('ice_氷晶採取',350,'strike',[2,7,6],[8,0,-2],[3,-4,-5]); // 氷晶採取
 cue('ice_氷晶再構築',450,'guard',[-9,3,-8],[-6,2,-4],[4,0,4]); // 氷晶再構築
 cue('eye_斬り上げ',400,'strike',[-2,9,6],[20,-9,-6],[25,-12,-3]); // 斬り上げ
 cue('eye_日輪斬',450,'strike',[-6,-5,-6],[17,4,9],[12,5,6]); // 日輪斬
 cue('eye_月影の守り',400,'guard',[-13,2,-5],[-9,1,2],[-8,1,2]); // 月影の守り
 cue('eye_神速抜刀',350,'strike',[-6,3,6],[-6,3,6],[52,0,9],[42,0,3]); // 神速抜刀
 cue('eye_燕返し',450,'guard',[-8,1,-5],[-14,3,-6],[-10,2,2]); // 燕返し
 cue('eye_双月',450,'guard',[-8,0,-4],[8,-2,4],[0,-3,0]); // 双月
 cue('eye_烈陽一閃',450,'strike',[-10,5,-8],[36,-5,8],[28,-3,6]); // 烈陽一閃
 cue('eye_白虎連牙',800,'strike',[-5,7,-4],[29,-9,6],[12,1,-5],[35,-4,8],[25,4,-4]); // 白虎連牙
 cue('eye_百花繚乱',950,'strike',[8,-8,0],[32,-3,8],[23,4,-6],[4,1,2]); // 百花繚乱
 cue('eye_黒龍穿',850,'strike',[-9,5,-5],[-9,5,-5],[56,0,10]); // 黒龍穿
 cue('eye_陰陽転換',400,'guard',[-11,0,-4],[6,1,5],[2,0,0]); // 陰陽転換
 cue('eye_天眼開放',750,'strike',[0,4,8],[0,-3,-5],[0,-3,-5]); // 天眼開放
 cue('alS2',350,'strike',[-5,0,-3],[32,0,5],[15,0,1]); // 光穿
 cue('alF2',400,'strike',[-8,5,-6],[26,3,9],[8,0,-4]); // 焼穿
 cue('alS3',400,'strike',[17,-1,6],[4,1,-6],[21,-3,4]); // 双閃
 cue('alF3',450,'strike',[10,2,4],[7,1,-2],[25,3,8]); // 双炎
 cue('alS6',450,'strike',[-4,7,-6],[14,4,7],[6,2,0]); // 円月光
 cue('alF6',450,'strike',[-6,5,-7],[12,-6,6],[15,-8,0]); // 火炎波
 cue('alS20',480,'strike',[12,1,3],[4,0,-4],[16,-2,5],[7,1,-3],[24,-7,-6]); // 三日月
 cue('alF20',350,'strike',[6,3,4],[13,-5,-5],[2,0,1]); // 火の粉
 cue('alS22',350,'guard',[7,1,5],[-4,2,-2],[-4,2,-2]); // 緊急遮断
 cue('alF22',450,'guard',[-9,1,-7],[-7,4,-4],[-3,2,1]); // 排熱壁
 cue('alS24',400,'guard',[-7,0,-5],[-4,-3,-2],[1,-1,1]); // 反射膜
 cue('alF24',450,'strike',[4,5,6],[22,7,10],[15,4,5]); // 火走り
 cue('alS31',650,'strike',[-7,1,-4],[55,0,6],[38,-4,-4],[12,0,1]); // 絶影
 cue('alF31',800,'strike',[-10,-5,-10],[-9,-7,-10],[20,6,12]); // 白焔
 cue('alS32',750,'strike',[0,-9,-5],[12,-1,5],[5,1,1]); // 光輪
 cue('alF32',850,'strike',[-6,7,-5],[16,4,9],[21,2,6]); // 火砕流
 cue('alS34',650,'guard',[6,1,4],[-5,1,-4],[-5,1,-4]); // 封光
 cue('alF34',750,'strike',[-5,6,4],[39,0,7],[30,-4,-2]); // 紅蓮抜刀
 cue('alS44',500,'strike',[15,0,6],[5,-2,-5],[19,0,7],[7,0,-6]); // 臨界連刃
 cue('alF44',480,'strike',[23,0,9],[11,-4,-6],[-5,1,4]); // 焔返し
 cue('alS33',700,'guard',[-18,1,-3],[3,0,4],[0,0,0]); // 光の残像
 cue('alF33',750,'guard',[-4,-3,-6],[5,2,4],[-3,5,-2]); // 不知火
 cue('alS42',450,'strike',[19,-3,7],[10,1,-5],[-3,0,0]); // 光刃循環
 cue('alF42',450,'strike',[16,2,7],[7,-2,-3],[-5,2,-4]); // 火輪返し
 cue('kn5',400,'guard',[3,-3,-4],[7,2,4],[-2,1,-3]); // 音叉
 cue('kn7',400,'strike',[12,1,7],[-6,-2,-4],[0,0,1]); // 反響音
 cue('kn9',400,'strike',[4,6,3],[10,3,5],[-12,-2,-6]); // 低音砲
 cue('kn11',450,'strike',[3,9,6],[11,-9,-4],[6,0,3]); // 影爆
 cue('kn12',350,'strike',[-4,5,-4],[20,6,8],[13,4,4]); // 影縫い
 cue('kn13',350,'strike',[0,10,6],[30,4,7],[15,-2,-2]); // 影渡り
 cue('kn18',500,'strike',[-9,-2,-5],[10,0,6],[0,-4,0]); // 二重奏
 cue('kn36',700,'guard',[-3,1,-2],[3,0,2],[0,0,0]); // 無響室
 cue('kn38',850,'strike',[7,7,7],[-8,2,-6],[-3,0,-2]); // 千切れた五線譜
 cue('kn40',950,'strike',[8,6,6],[39,4,8],[27,-2,-6]); // 残響狩り
 cue('kn22',500,'strike',[0,8,6],[0,8,6],[0,-4,-3]); // 重低音
 cue('kn41',750,'strike',[-8,4,5],[1,6,0],[42,0,9]); // 暗転

 function get(id){
   return id&&cues.get(cards[id]?.origin||cards[id]?.base||id);
 }
 function perform(sprite,actor,spec,move,pose,current){
   const {id,ms,steps}=spec;
   const key=actor.key;
   if(key==='alcor')sprite.dataset.swing=cards[id].fire?'fire':'sword';
   const frames=[[0,0,0],...steps,[0,0,0]].map(([x,y,r],i)=>({
     translate:x+'% '+y+'%',rotate:r+'deg',
     opacity:(id==='alS31'||id==='kn41'||id==='kn13')&&i===1 ? .23 : 1
   }));
   const animation=move(sprite,frames,ms);
   if(id==='kn18'){
     sprite.classList.add('duetTogether');
     const reset=()=>sprite.classList.remove('duetTogether');
     animation.addEventListener('finish',reset,{once:true});
     animation.addEventListener('cancel',reset,{once:true});
   }
   const show=()=>{
     if(!current(animation))return;
     if(key==='kanade')sprite.dataset.duetPose=cards[id].actor===1?'shionHit':'kanadeHit';
     else pose(sprite,key,1,spec.pose==='guard');
   };
   pose(sprite,key,0);
   setTimeout(show,ms*.21/effectSpeed());
   return ms;
 }

 // Use the same canvas and clock as damage numbers, including online replays.
 function prepare(spec,events,target,origin,units,flight,selector,actor){
   const groups=new Map();
   for(const ev of events){
     const [i,,kind]=ev;
     if(kind==='hit'&&i>=0){
       if(!groups.has(i))groups.set(i,[]);
       groups.get(i).push(ev);
     }
   }
   const {id,ms}=spec;
   const contacts=[];
   for(const [i,list] of groups){
     list.forEach((ev,j)=>{
       const time=ms*(list.length===1 ? .46 : .30+.47*j/(list.length-1));
       flight.delays.set(ev,time);
       contacts.push({i,time});
     });
   }
   flight.card=spec;
   flight.impact=Math.max(flight.impact,...contacts.map(h=>h.time),0);
   const find=i=>units.find(u=>u.i===i);
   const hero={x:origin.x-60,y:origin.y};
   const foe=find(target)||find(contacts[0]?.i)||units[0]||hero;
   const anchors={};
   const root=main.querySelector(selector),rect=main.getBoundingClientRect();
   for(const [name,query] of Object.entries({hand:'.hand',draw:'[data-do="draw"]',discard:'[data-do="discard"]',reserve:'.hand [data-do^="held:"]',blood:'.bloodSeal',aurora:'.hand .aurora'})){
     const box=(selector==='.hero'?main:root)?.querySelector(query)?.getBoundingClientRect();
     if(box?.width)anchors[name]={x:(box.left+box.width/2-rect.left)*1280/rect.width,y:(box.top+box.height/2-rect.top)*720/rect.height};
   }
   const state={id,hero,foe,units,events,contacts,anchors,ms,
     reserveCount:actor.reserve?.length||0,ash:actor.hand?.filter(k=>k==='alAsh').length||0,
     survivors:new Set(actor.enemies.filter(e=>e.hp>0).map(e=>e.i))};
   return (c,elapsed)=>{if(elapsed<=ms)draw(c,state,elapsed/ms)};
 }

 const tau=Math.PI*2,clamp=v=>Math.min(1,Math.max(0,v));
 const at=(o,x,y)=>({x:o.x+x,y:o.y+y});
 const polar=(o,r,a)=>at(o,r*Math.cos(a),r*Math.sin(a));
 const mix=(a,b,t)=>at(a,(b.x-a.x)*t,(b.y-a.y)*t);
 const palettes={chain:'#ba8aff',blood:'#ff2356',ice:'#43deff',eye:'#ffb433',alcor:'#9aeaff',kanade:'#4cffe7'};
 function draw(c,s,t){
   const {id,hero:h,foe:f,units,contacts,events,anchors,ms}=s;
   const card=cards[id],fire=card.fire,shadow=card.actor===1;
   const color=fire?'#ff641c':shadow?'#b767ff':palettes[card.owner];
   const white='#fff8df',dark='#231537',blue='#83bfff',gold='#ffd859';
   const p=clamp((t-.08)/.42),q=clamp((t-.42)/.42),rise=Math.sin(t*Math.PI);
   const tip=at(h,55,-6),feet=at(h,0,78),hand=anchors.hand||at(h,90,200);
   const deck=anchors.draw||at(hand,-330,0),reserve=anchors.reserve||at(hand,160,-25);
   const start=at(h,0,-90),ground=o=>at(o,0,66);
   c.save();
   c.globalAlpha=Math.min(1,t*9,(1-t)*5);
   c.lineJoin=c.lineCap='round';
   function path(points,col=color,width=3,fill=false){
     c.beginPath();
     for(const {x,y} of points)c.lineTo(x,y);
     if(fill){c.closePath();c.fillStyle=col;c.fill()}
     else {c.lineWidth=width;c.strokeStyle=col;c.stroke()}
   }
   function line(a,b,col=color,w=4){path([a,b],col,w);path([a,b],white,w*.24)}
   function ring(o,r,col=color,k=1,angle=0,w=3,end=tau){
     c.beginPath();c.ellipse(o.x,o.y,Math.abs(r),Math.abs(r*k),angle,0,end);
     c.lineWidth=w;c.strokeStyle=col;c.stroke();
   }
   function glow(o,r,col=color){
     if(r<=0)return;
     const g=c.createRadialGradient(o.x,o.y,0,o.x,o.y,r);
     g.addColorStop(0,white);g.addColorStop(.23,col);g.addColorStop(1,col+'00');
     c.fillStyle=g;c.fillRect(o.x-r,o.y-r,r*2,r*2);
   }
   function blade(o,a,r=88,col=color,w=12){
     const l=polar(o,r,a),b=polar(o,-r,a);
     const edge=polar(o,w,a+1.57),back=polar(o,w*.4,a-1.57);
     const g=c.createLinearGradient(back.x,back.y,edge.x,edge.y);
     g.addColorStop(0,col+'12');g.addColorStop(.26,col);g.addColorStop(.32,white);
     g.addColorStop(.5,col);g.addColorStop(1,col+'22');
     path([b,edge,l,back],g,0,true);
     line(b,l,white,2);
   }
   function burst(o,n=12,col=color,u=q,r=85){
     for(let i=0;i<n;i++){
       const a=tau*i/n+i*.31,d=(.35+.65*(i%5)/4)*r;
       line(polar(o,u*d,a),polar(o,(u+.28)*d,a),i%3?col:white,2+i%4);
     }
     glow(o,Math.max(1,36*(1-u)),col);
   }
   function slash(o,a,u=p,col=color,w=14){
     const center=polar(o,85*(u-1),a);
     c.save();c.shadowColor=col;c.shadowBlur=12;
     blade(center,a,110*u,col,w*(1-.55*q));
     c.restore();
     for(let j=0;j<6;j++){
       const v=at(polar(center,12+j*4,a+1.57),0,-j*2);
       blade(polar(v,Math.sin(j*13)*52,a),a+.03,42*u-j*3*u,col,1);
     }
     if(u>.8)burst(o,6,col,q,52);
   }
   function arc(o,r,a,col=color,span=2.4){
     for(let j=0;j<3;j++)ring(o,r+j*4,j===1?white:col,1,a+j*.09,5-j,span*p);
   }
   function shield(col=color){
     const o=at(h,48*p,0);
     ring(o,90*p,col,.37,1.57,7);
     ring(o,81*p,white,.37,1.57,2);
     glow(at(o,30,0),26,col);
   }
   function stream(a,b,col=color,u=p,n=8){
     for(let j=0;j<n;j++){
       const z=clamp(u*1.4-j*.05);
       glow(at(mix(a,b,z),0,Math.sin(z*Math.PI)*(j%2?1:-1)*j*5),5+j,col);
     }
   }
   function chain(a,b,u=p){
     const angle=Math.atan2(b.y-a.y,b.x-a.x);
     const count=Math.ceil(Math.hypot(a.x-b.x,a.y-b.y)/17);
     for(let j=0;j<count*u;j++){
       const o=mix(a,b,j/count);
       ring(o,12,dark,j%2?.26:.56,angle,6);
       ring(o,12,j%2?color:white,j%2?.26:.56,angle,3);
     }
   }
   function wave(o,col=color,k=.45,u=p){
     for(let j=0;j<3;j++)ring(o,Math.max(0,105*u-j*17),j===1?white:col,k,0,5-j);
   }
   function pillar(o,col=color,height=170,width=32){
     const base=ground(o);
     for(let j=-2;j<=2;j++){
       const b=at(base,j*width*.48,0);
       const peak=at(b,j*width*.55,-height*p*(1-Math.abs(j)*.22));
       const left=at(b,-width*.55,0),right=at(b,width*.55,0);
       const tint=c.createLinearGradient(b.x,b.y,peak.x,peak.y);
       tint.addColorStop(0,col+'00');tint.addColorStop(.38,col+'a0');tint.addColorStop(1,white);
       path([left,peak,right],tint,0,true);
       path([b,peak,right],col+'80',0,true);
       line(mix(b,peak,.18),peak,j===0?white:col,2);
       path([mix(left,peak,.65),peak,mix(right,peak,.3)],white,1);
     }
   }
   function flower(o,n,col=color,u=p){
     for(let i=0;i<n;i++){
       const a=tau*i/n+t;
       blade(polar(o,65*u,a),a+.45,31*u,col,13);
     }
     glow(o,28,col);
   }
   function clock(o,r){
     ring(o,r,color,1,0,4);
     for(let j=0;j<12;j++)line(polar(o,r*.82,tau*j/12),polar(o,r,tau*j/12),white,2);
     line(o,polar(o,r*.82,-1.57-tau*(1-p)));
   }
   function dragon(o,col){
     // Facets radiate from the brow. The jaw opens as the breath reaches the foes.
     const head=at(o,30*p,-31+7*p),ice=id==='ice_氷竜咆哮';
     const tones=ice?['#1747a6','#1384d8','#6ddcff','#dafbff']:['#0d0920','#24153c','#57489a','#baacff'];
     const v=(x,y)=>at(head,x,y);
     const facet=(points,n)=>{
       const a=points[0],b=points[1],g=c.createLinearGradient(a.x,a.y,b.x,b.y);
       g.addColorStop(0,tones[n]+'b8');g.addColorStop(1,tones[n+1]);
       path(points,g,0,true);path(points,col+'99',.9);
     };
     for(let j=0;j<9;j++){
       const a=2.8+j*.147,r=80+Math.sin(23*j)*18;
       const root=v(-17,-11);
       facet([polar(root,17,a-.6),polar(root,r*p,a),polar(root,42,a+.27)],j%3);
     }
     const brow=v(1,-17),nose=v(65,4);
     const contour=[v(-53,-3),v(-88,-49),v(-27,-33),v(-49,-57),v(2,-28),v(24,-37),v(15,-19),v(44,-5),v(60,-8),v(73,-2),nose,v(25,3),v(-9,10),v(-31,24)];
     contour.forEach((a,j)=>facet([brow,a,contour[(j+1)%contour.length]],(j*2)%3));
     const jaw=v(57,10+23*p);
     facet([v(-28,7),jaw,v(17,23+10*p)],1);
     facet([v(-9,6),jaw,v(16,14+8*p)],0);
     for(let j=0;j<7;j++){
       const a=v(23+j*6,3);
       path([a,at(a,3,j%3?6:11),at(a,5,0)],white,0,true);
       const b=mix(v(3,8),jaw,.3+j*.1);
       path([b,at(b,2,-5),at(b,4,1)],white,0,true);
     }
     path([v(-15,-25),v(19,-10),v(1,-10)],dark,0,true);
     glow(brow,10,ice?white:'#ff3055');blade(brow,.39,12,white,2);
     for(let j=0;j<2;j++){
       c.beginPath();c.moveTo(head.x+51,head.y);
       c.bezierCurveTo(head.x+8,head.y+9,head.x-17,head.y+65+j*13,head.x-93,head.y+32+j*10);
       c.strokeStyle=col;c.lineWidth=1.5;c.stroke();
     }
     return v(52,7+8*p);
   }
   function perHit(fn){
     const list=contacts.length?contacts:[{i:f.i,time:ms*.46}];
     list.forEach(({i,time},j)=>{
       const u=clamp((t-time/ms+.17)/.2);
       if(u>0&&t-time/ms<.33)fn(units.find(o=>o.i===i)||f,j,u);
     });
   }
   const all=fn=>units.forEach((o,i)=>fn(o,i));
   const marks=events.filter(e=>e[2]==='chain').map(e=>units.find(o=>o.i===e[0])).filter(Boolean);
   const count=contacts.filter(v=>v.i===f.i).length;
   glow(tip,12+18*rise);
   switch(id){

     // Koga
     case 'blood_双爪':
       slash(f,.72,clamp(t*3.5));if(t>.36)slash(f,-.72,clamp((t-.36)*2.8),white);break;
     case 'blood_引き裂き':
       for(const side of [-1,1]){
         const o=at(f,side*(8+44*q),0);
         slash(o,1.46+side*.14,p,color,20);
         path([o,at(o,side*9,-19),at(o,side*3,-35),at(o,side*20,-52)],'#a40031',5);
       }break;
     case 'blood_骨鎧':
       for(let j=0;j<6;j++){
         const r=65-Math.abs(j-2)*6;
         for(const side of [-1,1]){
           const o=at(h,side*(1-p)*52,j*19-46);
           path([at(o,side*r,-14),at(o,side*r*.77,2),at(o,side*5,11)],dark,13);
           path([at(o,side*r,-14),at(o,side*r*.77,2),at(o,side*5,11)],white,8);
         }
       }ring(h,83*p,color,.84);break;
     case 'blood_獣王乱舞':
       for(let j=0;j<12;j++){
         const u=clamp((t-.13-j*.05)*7);
         if(u)blade(at(f,(j%4-1.5)*23,Math.sin(j*5)*47),j%2?.78:-.78,110*u,j%3?color:'#ff958d',8);
       }
       for(const side of [-1,1]){
         const o=at(f,side*(1-q)*132,-30+side*38);
         path([at(o,-57,-37),at(o,-14,-20),at(o,18,-55),at(o,29,-12),at(o,69,6),at(o,6,33),at(o,-46,18)],dark+'bc',0,true);
         blade(o,.24,18,color,6);
       }if(q>.65)burst(f,24,white,(q-.65)*3,144);break;
     case 'blood_赤拳':perHit((o,j,u)=>{const a=at(o,j%2?22:-18,22-j*20);ring(a,44*u,color,1,0,9);burst(a,8,white,u)});break;
     case 'blood_裂傷爆発':
       if(!events.some(e=>e[2]==='hit'&&e[3]>0)){glow(f,18*rise);break}
       for(let j=0;j<10;j++){
         const a=j*tau/10;path([f,polar(f,35*p,a),polar(f,59*p,a+.26),polar(f,103*p,a+.07)],color,5);
       }burst(f,20);break;
     case 'blood_血の沸騰':
       for(let j=0;j<20;j++){const u=(t+j*.17)%1;ring(at(feet,Math.sin(j*32+u)*55,-u*168),4+j%9,color)}
       stream(h,anchors.blood||start,color,q);break;
     case 'blood_狩人の刻印':
       ring(f,65-26*p);for(let j=0;j<4;j++)blade(polar(f,37,tau*j/4),tau*j/4,21,color,9);
       stream(f,h,color,q);break;
     case 'blood_紅蓮再誕':all(o=>{flower(o,12);stream(o,h,'#7fffb2',q)});glow(h,52*q,'#7fffb2');break;
     case 'blood_大地穿ち':line(feet,mix(feet,ground(f),p));pillar(f,'#cd4a35',145,46);burst(ground(f));break;
     case 'blood_追い打ち':for(let j=0;j<3;j++)blade(polar(f,88*(1-p),j*2.1),j*2.1,31,color,10);glow(f,32*q);break;
     case 'blood_血界開放':wave(h,color,1);flower(feet,15);stream(h,hand,gold,q);break;
     // Reiji
     case 'chain_散弾念波':
       all(o=>{for(let j=-2;j<=2;j++)blade(mix(tip,at(o,0,j*32),p),j*.12,27,color,8);burst(o,9)});break;
     case 'chain_封鎖線':
       marks.forEach((o,j)=>{const b=at(ground(o),0,-j*13),u=clamp(t*3-j*.62);chain(at(b,-85,25),at(b,85,-25),u);ring(b,58*u,color,.26,-.2,5)});break;
     case 'chain_鎖の繭':
       for(let i=-2;i<=2;i++)ring(at(h,0,i*28),p*(76-6*i*i),i%2?color:white,.29,t*.6,5);
       chain(tip,f);break;
     case 'chain_共振破砕':
       all((o,i)=>{const prev=units[i-1]||tip;const pts=Array.from({length:28},(_,j)=>at(mix(prev,o,p*j/27),0,24*Math.sin(j*1.3+t*15)));path(pts);burst(o,16,white)});break;
     case 'chain_念動解体':
       stream(hand,tip,'#bbccd9');for(const j of [-1,1]){const o=mix(at(tip,0,j*27),hand,q);blade(o,-.4,54,white);chain(at(o,-60,25),o)}break;
     case 'chain_電磁網':
       all(o=>{for(let j=-2;j<=2;j++)for(const k of [-1,1])line(at(o,-71*p,j*24-38*k),at(o,71*p,j*24+38*k),j%2?blue:color,3)});
       line(at(tip,5,-65),at(tip,5,65));line(at(tip,-17,-49),at(tip,27,-49));break;
     case 'chain_巨神の掌':{
       const o=at(tip,70,35-67*p);
       const outline=[[-86,-42],[-52,-7],[-7,7],[39,0],[91,-26],[71,11],[23,42],[-55,33],[-86,-42]].map(([x,y])=>at(o,x,y));
       path(outline,color+'88',0,true);path(outline,white,3);
       for(let j=0;j<2;j++){const a=mix(at(o,j*75-39,-25),hand,q);
         path([[-34,0],[-32,-14],[-20,-15],[-10,-29],[14,-29],[22,-16],[34,-12],[34,0],[-34,0]].map(([x,y])=>at(a,x,y)),gold);
         for(const side of [-1,1])ring(at(a,side*20,0),6,white);
       }break;
     }
     case 'chain_鎖獄崩壊':
       all(o=>{for(let j=-2;j<=2;j++){const x=(1-q)*j*44;chain(at(o,x,-98),at(o,x,98))}
         chain(at(o,-88,-60),at(o,88,60));chain(at(o,88,-60),at(o,-88,60));if(q>.42)burst(o,18,white,(q-.42)*1.7,130)});break;
     case 'chain_無限鎖界':
       for(let j=0;j<48*p;j++){const a=j*tau/48;ring(at(h,134*Math.sin(a),57*Math.sin(2*a)),12,j%2?white:color,.46,Math.atan2(114*Math.cos(2*a),134*Math.cos(a)))}
       for(let j=-1;j<=1;j++)blade(h,j*.38,62*q);break;
     case 'chain_路面剥離':
       for(let j=0;j<11;j++){const b=mix(feet,ground(f),p*j/10);blade(at(b,0,-Math.sin(j)*12),j,20,'#a19cb2',14)}
       burst(ground(f));stream(ground(f),hand,color,q);break;
     case 'chain_過剰出力':wave(at(h,-q*90,0),color,.48,1-p*.8);burst(tip,14,white,p);break;
     case 'chain_念動王冠':{
       const o=at(start,0,40*(1-p));
       const crown=Array.from({length:9},(_,i)=>at(o,(i-4)*14,i%2?0:-24-Math.abs(i-4)*3));
       path([...crown,at(o,42,16),at(o,-42,16)],color+'aa',0,true);path(crown,gold,4);
       ring(at(o,0,14),45,gold,.19);stream(o,tip,gold,q);break;
     }
     // Setsuna
     case 'ice_針の雨':all(o=>{for(let j=-3;j<4;j++){const u=clamp(2.2*t-j*.07);blade(at(o,j*20+48*(1-u),-180+215*u),1.82,39,color,5)}});break;
     case 'ice_秒針':clock(f,52);blade(f,-1.57+p*.52,76,white,5);break;
     case 'ice_氷鏡の盾':shield();line(at(tip,-12,-74),at(tip,12,74),white,6);stream(hand,tip);stream(tip,deck,color,q);break;
     case 'ice_氷牢':shield();all(o=>{for(const j of [-1,1])pillar(at(o,j*56,0),color,134,13)});break;
     case 'ice_蒼月の槍':
       arc(start,66,.5);for(let j=0;j<2;j++)blade(mix(at(start,55+j*24,-6),reserve,q),-1.2,56,white,8);break;
     case 'ice_時間断裂':
       all(o=>{clock(at(o,22*q,0),73);slash(o,-1.1,p,white);stream(o,hand,color,q,4)});break;
     case 'ice_氷河落とし':{
       const o=at(f,0,-184+208*p),r=52+Math.min(34,s.reserveCount*5);
       for(let j=0;j<6;j++)blade(polar(o,r*.48,j*tau/6),j*tau/6,r*.6,j%2?color:'#bafaff',r*.47);
       if(p===1)burst(ground(f),15);break;
     }
     case 'ice_氷竜咆哮':{
       const mouth=dragon(at(h,115,-43),color);
       all(o=>{
         const end=mix(mouth,o,p),a=Math.atan2(o.y-mouth.y,o.x-mouth.x);
         for(let j=0;j<26;j++){
           const z=(j*.1618+t*2)%1;
           const pos=polar(mix(mouth,end,z),z*43*Math.sin(j*19+t*6),a+1.57);
           blade(pos,a,10+z*31,j%4?color:white,2+j%6);
         }
         glow(mouth,39);stream(mouth,o,color,p,14);pillar(o,color,117,28);
       });break;
     }
     case 'ice_零時の鐘':clock(h,109);wave(mix(h,hand,q),gold,.43);for(let j=-3;j<=3;j++)glow(at(hand,j*75,-49),21*q,gold);break;
     case 'ice_氷蝶乱舞':
       all(o=>{for(let j=0;j<5;j++){
         const a=polar(mix(reserve,o,p),60,j*1.26+t*2);
         for(const side of [-1,1])ring(at(a,side*9,0),19,j%2?white:color,.3+.18*Math.sin(t*27),side*1.1,5);
       }burst(o,14,white)});break;
     case 'ice_氷晶採取':flower(mix(tip,hand,q),6,color,1-p*.8);glow(mix(tip,hand,q),33);break;
     case 'ice_氷晶再構築':{
       const a=mix(anchors.discard||at(hand,340,0),deck,p);
       for(let i=0;i<4;i++)blade(polar(a,27+40*(1-p),i*1.57),i*1.57+1.57,29,white,5);
       glow(a,38);break;
     }
     // Yato
     case 'eye_斬り上げ':slash(f,-1.05);stream(at(f,30,-80),start,gold,q);break;
     case 'eye_日輪斬':for(const side of [-1,1])arc(at(f,side*q*29,0),74,side===1?-1.57:1.57,gold,3.14);slash(f,1.57);break;
     case 'eye_月影の守り':arc(h,84,-1.4,blue,2.8);arc(at(h,-29,0),101,-1.1,white,2.2);break;
     case 'eye_神速抜刀':line(tip,mix(tip,at(f,122,-10),p),white,3);if(p>.75)blade(f,-.04,142,gold,18*rise);break;
     case 'eye_燕返し':for(const side of [-1,1])path([at(h,-55,25),at(h,93*p,4),at(h,12,side*52*q)],blue,5);glow(tip,18,white);break;
     case 'eye_双月':for(const j of [-1,1]){const o=at(h,j*p*65,j*33);arc(o,35,-1.2,blue,4);ring(o,43,white)}break;
     case 'eye_烈陽一閃':slash(f,-.51,p,gold,32);glow(f,85*rise,gold);break;
     case 'eye_白虎連牙':perHit((o,j,u)=>{const side=j%2?1:-1;blade(at(o,22*j-34,side*(90-67*u)),1.35,51,white,13);arc(o,76,side>0?.28:3.45,gold,2.4)});break;
     case 'eye_百花繚乱':all(o=>{flower(o,13,'#ff88b2');stream(o,h,'#ffa2ce',q,5)});perHit((o,j,u)=>slash(o,j*2.1,u,white,7));if(q>.3)shield('#ffbadf');break;
     case 'eye_黒龍穿':shield(blue);dragon(mix(tip,at(f,-49,35),p),'#b79aff');blade(mix(tip,f,p),0,127,dark,18);break;
     case 'eye_陰陽転換':for(const j of [0,1]){const a=Math.PI*(p+j);arc(h,67,a-2, j?gold:blue,2);glow(polar(h,67,a),27,j?gold:blue)}break;
     case 'eye_天眼開放':ring(start,65,gold,.42);glow(start,29);line(start,mix(start,f,p),gold,2);events.filter(e=>e[2]==='cut').forEach((_,j)=>slash(at(f,0,24*j-15),.22,p,'#ff335f'));break;
     // Alcor: one blade, alternating stances
     case 'alS2':line(tip,mix(tip,at(f,64,0),p),color,6);blade(f,0,p*106,white,4);break;
     case 'alF2':blade(mix(tip,f,p),.07,78,color,17);burst(f,18,color,q,95);break;
     case 'alS3':perHit((o,j,u)=>slash(at(o,0,j?16:-16),-.54,u,white,9));break;
     case 'alF3':perHit((o,j,u)=>{slash(o,j?.78:-.65,u,color,22);if(j)pillar(o,color,98,19)});break;
     case 'alS6':all(o=>{ring(o,115*p,color,.31,-.24,6);blade(o,-.24,117*p,white,4)});break;
     case 'alF6':all(o=>{for(let j=-1;j<=1;j++)arc(mix(tip,o,p),60+15*j,-1.25,color,2.5)});break;
     case 'alS20':perHit((o,j,u)=>arc(at(o,10*j,0),65+10*u,j*2.1,white,2.2));break;
     case 'alF20':perHit((o,j,u)=>burst(polar(o,38,j*2.4),7,color,u,45));stream(f,hand,color,q,5);break;
     case 'alS22':for(const j of [-1,1]){const o=at(tip,0,j*(106-66*p));line(at(o,-33,0),at(o,33,0),white,12);blade(o,1.57,38,color,18)}break;
     case 'alF22':shield();for(let j=-2;j<=2;j++)blade(at(tip,j*15,-98*p),1.6,34,j%2?gold:color,7*rise);break;
     case 'alS24':arc(h,89,-1.36,white,2.72);stream(at(h,89,0),hand,color,q);break;
     case 'alF24':all(o=>{const a=mix(feet,ground(o),p);arc(a,50,3.2,color,3);burst(a,11,gold,q,60)});break;
     case 'alS31':perHit((o,j,u)=>{blade(o,j?.4:-.4,137*u,dark,25);blade(o,j?.4:-.4,142*u,white,4)});break;
     case 'alF31':if(t<.4)glow(start,p*55,gold);pillar(f,color,207,39);pillar(f,white,192,19);break;
     case 'alS32':ring(start,69*(1-p),gold,.3);all(o=>{wave(o,color,.5);if(count>1)ring(o,92*(1-q),white,.5)});break;
     case 'alF32':all(o=>{const a=mix(feet,ground(o),p);pillar(a,color,118,44);for(let j=0;j<12+s.ash*2;j++)glow(at(a,Math.sin(j*21)*67,-(j*32+t*168)%153),9,j%2?dark:gold)});break;
     case 'alS34':flower(h,8,color,1-p*.6);for(let j=0;j<6;j++)line(polar(h,86*p,j*tau/6),polar(h,86*p,(j+1)*tau/6),white);break;
     case 'alF34':slash(f,-.34,p,'#ff2634',16);flower(f,9,color,q);if(anchors.aurora)stream(f,anchors.aurora,gold,q);break;
     case 'alS44':perHit((o,j,u)=>slash(at(o,0,11*j-17),j%2?.8:-.8,u,j<2?color:white,8));break;
     case 'alF44':perHit((o,j,u)=>{slash(o,j*1.1,u,color);arc(o,66,j*2-2,gold,1.3)});break;
     case 'alS33':for(let j=1;j<=3;j++){const o=at(h,j*24*p,0);ring(at(o,0,-47),14,color);arc(o,46,-1.13,white,2.26)}shield();break;
     case 'alF33':shield();for(let j=0;j<9;j++){const o=polar(h,87,t*4+j*tau/9);glow(o,20,color);blade(o,-1.4,16,gold,6)}break;
     case 'alS42':arc(mix(tip,f,p-q),65,t*tau,color,5.2);if(events.some(e=>e[2]==='shield'))shield();break;
     case 'alF42':ring(mix(tip,f,p-q),60,color,1,0,10);if(q)shield(gold);break;
     // Kanade & Shion
     case 'kn5':for(const j of [-1,1])line(at(tip,j*15,-60*p),at(tip,j*15,15));line(at(tip,-15,15),at(tip,15,15));shield();wave(f,color,.85,q);break;
     case 'kn7':all(o=>{wave(mix(tip,o,p),color,.37);ring(o,62*q,white)});stream(units.at(-1)||f,tip,color,q,4);break;
     case 'kn9':for(let i=0;i<4;i++)ring(mix(tip,f,clamp(p-i*.068)),68-i*9,color,.28,1.57,7);wave(ground(f),white,.2,q);break;
     case 'kn11':burst(f,16,dark);for(const {i} of contacts){const o=units.find(u=>u.i===i);if(o)flower(o,7,color,q)}break;
     case 'kn12':for(const j of [-1,1]){const a=at(ground(f),j*29,0);blade(at(a,0,-72*(1-p)),1.2,52,dark,10);line(a,ground(f),color,4)}break;
     case 'kn13':line(feet,mix(feet,ground(f),p),dark,22);slash(f,-1.2,p,color,7);stream(ground(f),feet,color,q,5);break;
     case 'kn18':shield();line(at(h,0,-52),mix(at(h,0,-52),ground(f),p));line(feet,mix(feet,at(f,0,-52),p),'#c855ff');burst(f,9,'#c855ff');break;
     case 'kn36':
       for(const j of [-1,1])line(at(h,j*76,-95*p),at(h,j*76,95*p));
       path(Array.from({length:61},(_,j)=>at(h,j*4-120,Math.sin(j*.7)*35*(1-p))),white,3);ring(h,96,color,1,0,2);break;
     case 'kn38':
       for(let j=0;j<5;j++)line(at(tip,0,j*10),at(tip,80*(1-q),j*10),'#bd95ff',2);
       perHit((o,j,u)=>blade(mix(tip,at(o,0,j*13-35),u),j*.6,59,color,9));break;
     case 'kn40':all(o=>{ring(o,70*(1-p),white);burst(o,16,color,q);if(q>.65&&s.survivors.has(o.i))glow(at(o,0,-55),22,color)});break;
     case 'kn22':all(o=>{wave(mix(feet,ground(o),p),color,.18);for(let j=-3;j<=3;j++)blade(at(ground(o),18*j,0),1.57,53*rise/(1+Math.abs(j)),color,6)});break;
     case 'kn41':{
       const g=c.createRadialGradient(f.x,f.y,10,f.x,f.y,142);g.addColorStop(0,'#09051bde');g.addColorStop(1,'#09051b00');
       c.fillStyle=g;c.fillRect(f.x-145,f.y-145,290,290);
       ring(f,67,color,.84,t,3);slash(f,-.8,p,'#dfabff');break;
     }
   }
   c.restore();
 }
 return {get,perform,prepare};
})();

'use strict';
// Sumire's casino. Decor and typography are drawn at native canvas resolution.
// No timers per tile: the live field and the local reel can seek to any beat.
const violetteTable=(()=>{
 const {glow,ring,stroke,star,ribbon,impactLine}=yatoStyle.ink;
 const {PI:pi,sin,cos}=Math,tau=2*pi;
 const ivory='#fff8df',gold='#ffcb59',mauve='#d98bff',aqua='#64e7ff',ruby='#ff4f81',ink='#18082d';
 const suits='♠♥♦♣',colors=[mauve,ruby,aqua,'#51f5b5'],inks=['#58219c','#c41248','#1164c6','#027550'];
 const serif='"Yu Mincho","Hiragino Mincho ProN","MS PMincho",serif';
 const sans='"Yu Gothic","Meiryo",sans-serif',roman='Georgia,"Times New Roman",serif';
 const clamp=t=>Math.max(0,Math.min(1,t)),phase=(t,a,b)=>clamp((t-a)/(b-a));
 const mix=(a,b,u)=>a+(b-a)*u,out=t=>1-(1-t)**3;
 const fade=(t,a,b,r)=>Math.min(phase(t,a,a+r),1-phase(t,b-r,b));
 const rand=n=>{const x=sin(n*78.233+12.9898)*43758.5453;return x-Math.floor(x)};
 const ok=image=>!!image?.naturalWidth&&image.complete;
 function grad(c,y,h,...colors){
   const g=c.createLinearGradient(0,y,0,y+h);
   colors.forEach((col,j)=>g.addColorStop(j/(colors.length-1),col));
   return g;
 }
 function polygon(c,points,fill,edge,width=1){
   c.beginPath();
   for(const [x,y] of points)c.lineTo(x,y);
   c.closePath();
   if(fill){c.fillStyle=fill;c.fill()}
   if(edge){c.strokeStyle=edge;c.lineWidth=width;c.stroke()}
 }
 function label(c,str,x,y,px,col,width,font=serif,border=0,edge=ink){
   c.font='900 '+px+'px '+font;c.textAlign='center';c.textBaseline='middle';
   if(border){c.lineWidth=border;c.strokeStyle=edge;c.strokeText(str,x,y,width)}
   c.fillStyle=col;c.fillText(str,x,y,width);
 }
 // Use vector pips so red/black suits never turn into platform emoji.
 function pip(c,index,x,y,r,col){
   c.save();c.translate(x,y);c.scale(r,r);c.fillStyle=col;c.beginPath();
   if(index===2){
     c.moveTo(0,-1);c.lineTo(.76,0);c.lineTo(0,1);c.lineTo(-.76,0);
   }else{
     if(index===3){
       for(let k=0;k<3;k++){
         const a=k*tau/3-pi/2;
         c.moveTo(cos(a)*.51+.47,sin(a)*.51);
         c.arc(cos(a)*.51,sin(a)*.51,.47,0,tau);
       }
     }else{
       if(index===1)c.scale(1,-1.1);
       c.moveTo(0,-.98);
       c.bezierCurveTo(.16,-.66,.9,-.18,.9,.19);
       c.bezierCurveTo(.9,.81,.28,.81,0,.43);
       c.bezierCurveTo(-.28,.81,-.9,.81,-.9,.19);
       c.bezierCurveTo(-.9,-.18,-.16,-.66,0,-.98);
     }
     if(index!==1){
       c.moveTo(0,.04);c.quadraticCurveTo(.06,.78,.4,.98);
       c.lineTo(-.4,.98);c.quadraticCurveTo(-.06,.78,0,.04);
     }
   }
   c.fill();c.restore();
 }
 function flower(c,x,y,r,gem=mauve){
   c.save();c.translate(x,y);c.scale(r,r);c.rotate(pi/4);
   for(let k=0;k<4;k++){
     polygon(c,[[0,-1],[.34,-.5],[0,-.04],[-.34,-.5]],gem,ivory,.055);
     polygon(c,[[0,-.96],[0,-.11],[-.31,-.5]],'#45127099');
     c.rotate(pi/2);
   }
   c.fillStyle=gold;c.beginPath();c.arc(0,0,.14,0,tau);c.fill();c.restore();
 }
 const faces=new Map();
 function tile(text){
   if(faces.has(text))return faces.get(text);
   const canvas=document.createElement('canvas');canvas.width=192;canvas.height=270;
   const c=canvas.getContext('2d');
   const tag=text.split(' '),front=tag.at(-1),index=suits.indexOf(front[0]),color=inks[index];
   const rank=front.slice(1),back=!front;
   c.scale(2,2);c.translate(48,67.5);c.lineJoin='round';
   function box(w,h,r,col,edge,width){
     c.beginPath();c.roundRect(-w,-h,2*w,2*h,r);
     if(col){c.fillStyle=col;c.fill()}
     c.lineWidth=width;c.strokeStyle=edge;c.stroke();
   }
   box(46,65,8,grad(c,-66,132,'#fffad9','#dca242','#ffffcb','#a05916'),ivory,1.8);
   box(42.7,61.8,6,back?grad(c,-60,120,'#240d41','#71267c','#230935'):
     grad(c,-60,120,'#ffefd4','#fffdf5','#fffefc','#ffefd8'),back?gold:'#a65e25',1.5);
   box(38,57,4,null,back?'#ffce80':'#dca94c',.85);
   if(back){
     for(const s of [-1,1]){
       polygon(c,[[0,-52*s],[30,0],[0,52*s],[-30,0]],null,'#ffe2a3',1);
       for(let j=0;j<4;j++)ring(c,0,s*(30+j*3),12-j,'#d797f6',.8,.53);
       pip(c,s===1?0:1,0,47*s,6,ivory);
     }
     flower(c,0,0,23);
   }else{
     for(let j=0;j<2;j++){
       c.fillStyle='#fff5e6';c.fillRect(-41,-58,31,34);
       label(c,rank,-25,-41,30,color,30,roman);
       c.rotate(pi);
     }
     pip(c,index,0,0,25,color);
     if(tag.length>1){
       c.save();c.translate(22,39);c.rotate(-.13);
       c.fillStyle=text.startsWith('赤')?'#c90e42':'#25162c';
       c.fillRect(-18,-13,36,26);label(c,'JK',0,1,19,ivory,30,roman);c.restore();
     }else{
       pip(c,index,25,-46,7,color);pip(c,index,-25,46,7,color);
     }
   }
   faces.set(text,canvas);return canvas;
 }
 function card(c,text,x,y,w,angle=0,turn=1,glint=0){
   if(w<.1)return;
   c.save();c.translate(x,y);c.rotate(angle);
   c.scale(w/96*Math.max(.045,Math.abs(turn)),w/96);
   c.fillStyle='#0a052573';c.beginPath();c.roundRect(-44,-60,94,132,9);c.fill();
   c.drawImage(tile(turn<0?'':text),-48,-67.5,96,135);
   if(glint>0&&glint<1){
     c.beginPath();c.roundRect(-45,-64,90,128,8);c.clip();
     const d=mix(-100,180,glint);
     const g=c.createLinearGradient(d-35,-55,d+4,-41);
     g.addColorStop(0,'#ffffff00');g.addColorStop(.6,'#ffffffea');g.addColorStop(1,'#ffffff00');
     c.fillStyle=g;c.fillRect(-50,-73,100,146);
   }
   c.restore();
 }
 let medal;
 function coin(c,x,y,r,a,flip){
   if(!medal){
     medal=document.createElement('canvas');medal.width=medal.height=108;
     const m=medal.getContext('2d');m.translate(54,54);
     m.fillStyle=grad(m,-50,100,'#f8a92c','#fffeb0','#efa124','#9a4c10');
     m.beginPath();m.arc(0,0,50,0,tau);m.fill();
     ring(m,0,0,49,ivory,3);ring(m,0,0,36,'#9a3e0a',3);ring(m,0,0,33,'#ffef98',1.6);
     for(let j=0;j<28;j++){m.rotate(tau/28);stroke(m,0,38,0,45,'#af6218',2.6)}
     flower(m,0,-1,31,'#ffcf20');
   }
   c.save();c.translate(x,y);c.rotate(a);
   const width=2*r*Math.max(.07,Math.abs(cos(flip)));
   c.fillStyle='#a8580d';c.beginPath();c.roundRect(-width/2-r*.17,-r*.9,width+r*.15,r*1.8,width*.4);c.fill();
   c.drawImage(medal,-width/2,-r,width,r*2);
   if(sin(flip)>.75)star(c,0,-r*.53,r*.76,gold,flip);
   c.restore();
 }
 // Staggered coin ejection. Depth, tumble, velocity and launch time are
 // deterministic so pausing the reel or dropping a frame cannot move a coin.
 function shower(c,age,h,level,tall){
   if(age<0)return;
   for(let j=0;j<(level===5?54:level===4?32:22);j++){
     const u=(age-242*rand(j+19))/(566+rand(j+32)*395);
     if(u<=0||u>=1)continue;
     const x=(j%2?1:1279)+(j%2?1:-1)*(80+rand(j+1)*580)*u;
     const y=h*(.93+u*(1.95*u-1.5-rand(35+j)*1.76));
     const r=(11+25*rand(j+54))*(tall?1.6:1)*(.57+.84*u);
     if(y< -r||y>h+r)continue;
     c.save();c.globalAlpha*=fade(u,0,1,.11);
     if(j%3){
       if(tall?y<h*.4||x<96||x>1184:y<h*.13||y>h*.86||x<221||x>1160||x>454&&x<640)
         coin(c,x,y,r,j+u*8,j+u*17);
     }else{
       c.translate(x,y);c.rotate(j+u*10);c.fillStyle=[gold,mauve,aqua,ruby][j%4];
       c.fillRect(-5,-r*.61,10*cos(u*16),r*1.22);
     }
     c.restore();
   }
 }
 function firework(c,x,y,age,r,col){
   const u=phase(age,0,607);
   if(!u||u>=1)return;
   c.save();c.globalAlpha*=1-u*u;
   for(let j=0;j<26;j++){
     const a=j*tau/26+.046*sin(j*3),rad=r*(.58+rand(j)*.47);
     const pos=v=>[x+rad*cos(a)*out(v),y+rad*sin(a)*out(v)+v*v*r*.52];
     const end=pos(u);
     stroke(c,...pos(Math.max(0,u-.135)),...end,j%4?col:ivory,2.7-u*1.5);
     if(!(j%4))star(c,...end,9*(1-u),col,a);
   }
   c.restore();
 }
 // Lettering and lights are kept independent from the painting. In a
 // portrait viewport, the five cards move below Sumire instead of shrinking.
 function metal(c,str,x,y,size,w,col=gold,font=serif){
   const g=grad(c,y-size*.52,size,ivory,'#fffdd4',col,'#fff2ba',col);
   label(c,str,x,y+3,size,'#9a4517',w,font,size*.19,'#1d061f');
   label(c,str,x,y,size,g,w,font,size*.067,'#732810');
 }
 function rail(c,y,t,col,lit){
   stroke(c,0,y,1280,y,'#170822',15);
   stroke(c,0,y-7,1280,y-7,col,2);stroke(c,0,y+7,1280,y+7,col,1.7);
   for(let j=0;j<=64;j++){
     const x=j*20,l=lit?.78+.22*cos(j*.76-t/59):.5;
     c.fillStyle=l>.81?ivory:l>.64?col:'#896141';
     c.beginPath();c.arc(x,y,3.9*l,0,tau);c.fill();
     if(l>.95&&j%3===1)star(c,x,y,14,col);
   }
 }
 function fan(c,faces,x,y,w,u,t,lit,amount=1){
   for(const [j,face] of faces.entries()){
     const k=j-(faces.length-1)/2;
     const ready=out(phase(u,j*.061,.72+j*.061));
     if(!ready)continue;
     const dx=w*k*.99,dy=w*k*k*.065;
     const cx=x+dx*ready,cy=y+dy+w*(1-ready)*.58;
     const turn=cos((1-ready)*pi);
     const gleam=phase(t-j*40,0,270);
     card(c,face,cx,cy,w*(1+amount*.057*sin(ready*pi)),k*.112*ready+(ready-1)*.58,turn,gleam);
     if(lit&&gleam>0&&gleam<1)star(c,cx+w*.34,cy-w*.58,w*.32*sin(pi*gleam),gold,gleam);
   }
 }
 const chants={4:'FLUSH',7:'STRAIGHT FLUSH',8:'ROYAL JACKPOT',9:'FIVE OF A KIND',10:'FLUSH HOUSE',11:'FIVE JACKPOT'};
 function theatre(c,s,t){
   const {p,picture,tall,panel}=s;
   const {best,grade,scene}=p;
   const age=t-p.curtain,pay=t-p.last;
   const h=panel.h;
   const tone=scene==='five'?ruby:scene==='jackpot'?mauve:aqua;
   const reveal=out(phase(age,0,130)),leave=phase(t,p.end-224,p.end);
   if(reveal<=0||leave>=1)return;
   c.save();c.translate(0,panel.y);
   const edge=h*.5*(1-reveal+leave**3);
   c.globalAlpha*=Math.min(1,reveal*2,1-leave**2);
   c.beginPath();c.rect(0,edge,1280,h-edge*2);c.clip();
   c.fillStyle=grad(c,0,h,ink,'#130520',scene==='five'?'#410917':'#301556');
   c.fillRect(0,0,1280,h);
   const zoom=1+.097*(1-reveal)+.038*out(phase(age,115,920));
   if(ok(picture)){
     const w=Math.max(tall?1830:1280,(tall?h*.51:h)*picture.naturalWidth/picture.naturalHeight)*zoom;
     const ah=w*picture.naturalHeight/picture.naturalWidth;
     // Keep the upturned glove just below the first card even at maximum zoom.
     const palm=scene==='flush'&&!tall;
     const x=tall?136-w*.058:palm?693-w*.594:(1280-w)*.26;
     const y=tall?0:-(ah-h)*(scene==='five'?.095:.29);
     c.drawImage(picture,x,y,w,ah);
     if(palm){
       const dusk=c.createLinearGradient(1050,0,1180,0);
       dusk.addColorStop(0,'#0b163400');dusk.addColorStop(1,'#0b1634');
       c.fillStyle=dusk;c.fillRect(1050,0,230,h);
     }
     if(tall){
       c.fillStyle=grad(c,ah*.58,ah*.42,'#170a2e00','#190820');
       c.fillRect(0,ah*.58,1280,ah*.44);
     }
   }else if(ok(s.images.finale)){
     const w=tall?1140:710;
     c.drawImage(s.images.finale,tall?60:-48,0,w,w/1.5);
   }
   const veil=c.createLinearGradient(tall?0:470,tall?h*.34:0,tall?0:1260,tall?h:0);
   veil.addColorStop(0,'#0c072000');veil.addColorStop(.48,'#0c032765');veil.addColorStop(1,'#0c032742');
   c.fillStyle=veil;c.fillRect(0,0,1280,h);
   const x=tall?640:scene==='flush'?942:921,y=tall?h*.71:h*.5;
   const ratio=tall?Math.min(1.85,h/730):Math.min(1.13,h/407);
   // The rising rays originate behind the winning hand and die at the frame.
   const surge=sin(pi*phase(pay,-40,351));
   c.save();c.translate(x,y);c.scale(ratio,ratio);
   glow(c,0,-35,325,tone,.43+.35*surge);
   for(let j=0;j<34;j++){
     const a=t/2400+j*tau/34,b=a+.015+rand(j)*.045;
     const r=190+(70+170*surge)*rand(j+62);
     polygon(c,[[0,-40],[r*cos(a),r*sin(a)-40],[r*cos(b),r*sin(b)-40]],j%2?'#fff8b426':'#ffcc6218');
   }
   for(let k=0;k<3;k++){
     c.save();c.globalAlpha*=.34;
     ring(c,0,-34,180+k*7,k===1?ivory:gold,k===1?2:1,.85);
     c.restore();
   }
   c.restore();
   firework(c,70,h*.22,pay,145,gold);firework(c,1220,h*.18,pay-68,164,tone);
   if(grade>=4){
     firework(c,tall?915:607,h*.16,pay-145,128,gold);
     firework(c,1196,h*.81,pay-274,141,ivory);
   }
   for(let j=0;j<(tall?48:37);j++){
     const dx=1280*rand(38+j),dy=h*((rand(j)-t/2500+20)%1);
     if(tall?dx>260&&dx<706&&dy<h*.39:dx>172&&dx<495&&dy<h*.66)continue;
     const a=sin(j*3+t/106);
     if(a>.4)star(c,dx,dy,(a-.4)*(j%5?18:38),j%2?tone:gold,a);
   }
   if(pay>0)shower(c,pay,h,grade,tall);
   c.save();c.translate(x,y);c.scale(ratio,ratio);
   const u=phase(age,0,222);
   const pop=sin(pi*phase(pay,-10,165));
   const row=p.rows.findLast(item=>item.time<=t);
   const name=violetteKit.names[best.i];
   const title=chants[best.i];
   const fine=scene==='flush'?'#9af9ff':gold;
   // Ornate centre line above the cards, with separate light sheens.
   for(const sign of [-1,1]){
     const a=sign*193,b=sign*302;
     stroke(c,a,-151,b,-151,gold,1.9);
     stroke(c,a,-145,b-sign*25,-145,ivory,1);
     flower(c,b,-151,11,fine);
   }
   metal(c,title,0,-146,grade===5?40:36,366,fine,roman);
   fan(c,best.faces,0,-58,87*(1+pop*.09),u,pay+14,true);
   // Reveal the winning title and running total on contact, never a stale
   // title or an empty counter while the five winning cards turn over.
   c.globalAlpha*=phase(t,best.time-12,best.time+36);
   c.save();c.translate(0,60);c.scale(1+pop*.073,1+pop*.073);
   const fs=name.length>11?43:name.length>7?56:64;
   const glowSize=surge*18;
   if(glowSize){c.shadowBlur=glowSize;c.shadowColor=gold}
   metal(c,name,0,0,fs,594);
   c.restore();
   const dx=272;
   polygon(c,[[-dx,130],[-dx+39,97],[dx-39,97],[dx,130],[dx-39,164],[-dx+39,164]],
     grad(c,96,69,'#471455ee','#1d062deb','#3a0c3cf5'),gold,2);
   for(const side of [-1,1])flower(c,side*238,130,13,fine);
   label(c,(row?.j+1||1)+' CHAIN',-124,132,34,ivory,181,roman);
   flower(c,-14,130,11,gold);
   label(c,'全体',46,130,24,ivory,58,sans);
   const total=row?.total||0;
   metal(c,String(total),147,133,53+pop*9,128,gold,roman);
   star(c,213,115,23+11*sin(t/88),gold,t/450);
   c.restore();
   // Glints on the card corner, crown and the roof's card trail.
   const flash=sin(pi*phase(pay,15,323));
   if(flash)star(c,(scene==='jackpot'?.52:scene==='five'?.352:.56)*1280,
     (scene==='jackpot'?.42:scene==='five'?.143:.29)*h,59*flash,ivory,pay/270);
   for(const v of [edge+9,h-edge-9])rail(c,v,age,gold,true);
   c.restore();
 }
 // Compact results leave the actor, targets and hand visible. Display the
 // current power and the accumulated total separately during a chain.
 function result(c,s,t){
   const {p,tall,panel}=s;
   const row=p.rows.findLast(h=>h.time<=t);
   if(!row)return;
   const until=Math.min(p.end,p.curtain+62);
   if(t>=until)return;
   const age=t-row.time,begin=t-p.rows[0].time;
   const settled=row===p.rows.at(-1);
   const accent=row.grade>=3?gold:row.grade===2?aqua:mauve;
   const k=tall?1.85:Math.max(.76,Math.min(1,panel.h/400));
   c.save();
   c.globalAlpha*=phase(begin,0,39)*(1-phase(t,until-(settled?130:54),until));
   const y=tall?s.top+Math.min(362,(s.hero.y-s.top)*.55):panel.h*.32;
   c.translate(tall?640:642,y);
   const bump=1+.077*sin(pi*phase(age,0,126));
   c.scale(k*bump,k*bump);
   glow(c,0,0,194,accent,.38);
   const f=phase(begin,0,115);
   fan(c,row.faces,0,-39,57,f,age,true);
   const name=violetteKit.names[row.i];
   const w=name.length>=8?229:181;
   polygon(c,[[-w,33],[-w+36,-5],[w-36,-5],[w,33],[w-36,71],[-w+36,71]],
     grad(c,-5,81,'#482074fa','#190a36fa','#2b103eee'),gold,2.4);
   for(const sign of [-1,1]){
     const x=sign*w;
     stroke(c,sign*(w-8),28,sign*(w+49),16,accent,2.1);
     stroke(c,x,34,x+sign*38,38,ivory,1.1);
     star(c,x,33,19+sin(age/77)*7,gold,.3);
   }
   metal(c,name,0,35,38,w*2-58,settled?gold:ivory);
   const drawCount=p.rows.length>1;
   const text=drawCount?(row.j+1)+' CHAIN  ＋'+row.n+'   全体 '+row.total:'全体 '+row.n;
   label(c,text,0,93,drawCount?25:29,ivory,400,sans,6);
   c.restore();
 }
 // The atlas uses four distinct drawings, each registered at the soles.
 // Offsets in a cell are fractions of its width and height.
 const cells={ready:[0,0,.43,.965,.90],recover:[1,0,.54,.965,1.02],
   palm:[0,1,.56,.982,1.035],deal:[1,1,.56,.98,1.022]};
 function figure(c,s,pose,x,y,h,alpha=1){
   const cell=cells[pose],image=s.images[cell?'pose':pose];
   if(!ok(image)||alpha<=0)return;
   c.save();c.globalAlpha*=alpha;
   if(cell){
     const [i,j,u,v,q]=cell,w=h/q,sw=image.naturalWidth*.5,sh=image.naturalHeight*.5;
     c.drawImage(image,i*sw,j*sh,sw,sh,x-u*w,y-v*w,w,w);
   }else{
     const w=h*image.naturalWidth/image.naturalHeight;
     c.drawImage(image,x-w*(pose==='strike'?.43:.5),y-h*(pose==='idle'?.96:.986),w,h);
   }
   c.restore();
 }
 function stance(s,t){
   const {hero:o,foe,p}=s,h=o.size,y=o.foot;
   const d=t-p.first,u=out(phase(t,0,p.first*.57)),back=phase(t,p.strikeEnd+42,p.bodyEnd);
   if(!p.attack){
     const cast=phase(d,-65,22);
     const pose=p.guard?'guard':d< -36?'palm':back>.51?'bow':'deal';
     return {pose,x:o.x+h*(-.04*u+.11*cast)*(1-back),y,h:h*(p.guard?.91:pose==='bow'?.84:1)};
   }
   // Don't depend on a particular enemy formation or device size.
   const reach=Math.max(0,Math.min(foe.x-o.x-h*.8,h*1.58));
   const lunge=out(phase(d,-73,3)),withdraw=1-out(back);
   const x=o.x+mix(-.073*h*u,reach,lunge)*withdraw;
   const sky=p.num===16||p.num===19;
   const leap=sky?sin(pi*phase(d,-98,46))*.31:.035*sin(pi*lunge);
   const pose=d< -48?'ready':back<.29?(sky?'finale':'strike'):'recover';
   return {pose,x,y:y-h*leap,h:h*(pose==='strike'?.789:pose==='finale'?.88:pose==='ready'?.88:1)};
 }
 function player(c,s,t){
   const {p,hero}=s;
   if(!s.ready||t>=p.bodyEnd||t<0)return;
   const f=stance(s,t);
   if(p.attack&&t>p.first-61&&t<p.strikeEnd+89){
     for(let j=3;j>=1;j--){
       const trail=stance(s,t-17*j);
       figure(c,s,trail.pose,trail.x-j*6,trail.y,trail.h,.28-j*.059);
     }
   }
   figure(c,s,f.pose,f.x,f.y,f.h);
   if(f.pose==='ready'){
     star(c,f.x+f.h*.49,f.y-f.h*.68,32*sin(pi*phase(t,0,p.first-36)),mauve,t*.02);
   }
 }
 function chips(c,x,y,t,r,tone,suit){
   const u=phase(t,0,286);
   if(!u||u>=1)return;
   c.save();c.globalAlpha*=1-u*u;
   for(let i=0;i<14;i++){
     const a=i*2.4,d=(.47+rand(i)*.75)*r*out(u);
     const px=x+d*cos(a),py=y+d*sin(a)+r*.32*u*u;
     if(i%4===0){
       c.save();c.translate(px,py);c.rotate(a+u*5);pip(c,suit,0,0,r*.077*(1-.46*u),i%3?ivory:tone);c.restore();
     }else star(c,px,py,(i%3?9:21)*(1-u),tone,a+u);
   }
   c.restore();
 }
 function trail(c,from,to,age,r,tone,curve=0){
   const head=out(phase(age,-106,8)),tail=phase(age,-10,170);
   if(head<=tail)return;
   const path=u=>[mix(from.x,to.x,u),mix(from.y,to.y,u)+sin(pi*u)*curve];
   ribbon(c,path,tail,head,r*.22,tone,.29,false);
   ribbon(c,path,tail,head,r*.09,tone);
   ribbon(c,u=>{const [x,y]=path(u);return [x,y-12*sin(u*pi)]},tail,head,3,ivory,.8);
   star(c,...path(head),32*(1-tail),tone,.04);
 }
 function contact(c,s,hit,t){
   const {p,hero}=s,d=t-hit.time,target=s.targets.get(hit.i);
   if(!target||d< -139||d>324)return;
   const {x,y}=target;
   const suit=Math.max(0,suits.indexOf((hit.row?.faces.at(-1)||p.token).split(' ').at(-1)[0]));
   const color=hit.row?hit.row.grade>1?gold:colors[suit]:p.heavy?gold:colors[suit];
   const r=Math.max(112,Math.min(240,target.size*.73));
   const sign=(hit.row?.j??hit.n)%2?-1:1;
   if(hit.row){
     const a=sign*.63,origin={x:x-r*sign*.84,y:y-r*1.39};
     trail(c,origin,{x,y},d,r,color,25);
     if(d<0){
       const u=out(phase(d,-139,0));
       card(c,hit.row.faces.at(-1)||'',mix(origin.x,x,u),mix(origin.y,y,u),.34*r*u,a+u*5);
     }
     impactLine(c,x,y,d,1.56-sign*.43,color,r*.79,false);
   }else{
     const angle=p.num===7?(hit.n?-.93:.035):p.num===22?.69:
       p.num===39?-.38:p.num===54||p.num===19?-.44:hit.n?sign*.47:-.12;
     const f=stance(s,t);
     const from={x:f.x+f.h*.28,y:f.y-f.h*.48};
     const tip={x:x+r*.43,y:y+sin(angle)*r*.43};
     trail(c,from,tip,d,r,color,sign*(p.heavy?35:14));
     if(d<0&&(p.num>=60||p.num===54||p.num===39||p.num===22)){
       const u=out(phase(d,-125,1));
       card(c,p.token,mix(from.x,x,u),mix(from.y,y,u)-94*sin(pi*u),r*.38,u*6-.42);
     }
     impactLine(c,x,y,d,angle,color,r*(p.heavy?1.46:1.04),p.heavy);
     if([22,39,44,68].includes(p.num))impactLine(c,x,y,d-34,-angle,ivory,r*.84,false);
   }
   if(d>=0){
     const u=phase(d,0,238);
     c.save();c.globalAlpha*=1-u;
     const rad=r*(.09+.57*out(u));
     ring(c,x,y,rad,color,6*(1-u),1.2,sign*.41);
     ring(c,x,y,rad*1.22,ivory,1.6*(1-u),1.2,sign*.41);
     glow(c,x,y,r*.7,color,.33);
     c.restore();
     chips(c,x,y,d,r*.83,color,suit);
   }
 }
 function conjure(c,s,t){
   const {p,hero:o}=s;
   const d=t-p.first,q=phase(d,-102,132),a=fade(t,0,p.bodyEnd+38,90);
   if(!a||p.attack)return;
   const r=o.size*.55,shield=p.guard;
   const index=Math.max(0,suits.indexOf(p.token[0]));
   const col=shield?aqua:p.power?gold:colors[index];
   c.save();c.globalAlpha*=a;
   glow(c,o.x,o.y,r*1.42,col,.24);
   if(shield){
     const x=o.x+.89*r;
     for(let j=0;j<3;j++)ring(c,x,o.y,(.35+.066*j)*r*(.57+out(q)*.55),j===1?ivory:col,j===1?2:4,2.14,.26);
     for(let j=0;j<5;j++){
       const a=j*tau/5+t/187;
       card(c,j===0?p.token:'',x+r*cos(a)*.44,o.y+r*sin(a)*.88,r*.31,a*.22-.38);
     }
     star(c,x,o.y,78*sin(pi*q),ivory,q);
   }else{
     const n=p.power||p.art?9:5;
     for(let j=0;j<n;j++){
       const a=j*tau/n-.83+t*.004;
       const radius=r*(.68+.48*out(q));
       const x=o.x+cos(a)*radius,y=o.y+sin(a)*radius*.42-r*.46*q;
       if(sin(a)<0&&Math.abs(x-o.x)<r*.67)continue;
       card(c,j%2?'':p.token,x,y,r*.33,.27*cos(a)+.43,cos(a+.24));
       if(j%2)star(c,x+17,y-12,16*sin(pi*q),gold,a);
     }
     if([3,33,56,69,74,75,76].includes(p.num)){
       for(const target of s.units){
         if(p.num!==3&&s.foe!==target)continue;
         const x=target.x,y=target.y-r*.21;
         const u=out(phase(d,-76,44));
         card(c,p.token,mix(o.x+r*.66,x,u),mix(o.y,y,u)-r*.5*sin(u*pi),r*.59,u*6.36-.24);
         if(d>=0)chips(c,x,y,d,r,ruby,1);
       }
     }
   }
   c.restore();
 }
 function recordFlight(c,s,t){
   const {p,slot,hero}=s;
   if(!slot||!p.token||p.scene||p.art)return;
   const u=phase(t,p.first+24,p.first+211);
   if(!u||u>=1)return;
   const start=p.attack?s.foe:hero;
   const path=v=>[mix(start.x,slot.x,v)+77*sin(pi*v),mix(start.y,slot.y,v)-95*sin(pi*v)];
   const pos=path(u);
   c.save();c.globalAlpha*=fade(u,0,1,.15);
   ribbon(c,path,Math.max(0,u-.5),u,8,mauve,.7);
   card(c,p.token,...pos,mix(57,slot.w,u),-.35*(1-u),cos((1-u)*pi*2));
   star(c,pos[0]+15,pos[1]-20,18,gold,u);
   c.restore();
 }
 // Each rare has its own portrait, emblem and gesture, including the two
 // Jokers. The same reveal runs for the upgraded card with the live title.
 function seal(c,art,t,tone){
   const u=out(phase(t,0,242)),r=55;
   c.save();c.scale(u,u);glow(c,0,0,95,tone,.56);
   if(art==='lucky'){
     for(const j of [-1,0,1])label(c,'7',j*38,Math.round((1-u)*(j+1)*26),63,gold,39,roman,3);
   }else if(['kings','queen','crown'].includes(art)){
     polygon(c,[[-53,-29],[-26,-7],[0,-46],[26,-7],[53,-29],[38,28],[-38,28]],
       grad(c,-40,72,'#ffffef','#ffc455','#b74918','#fff4aa'),ivory,2);
     for(const i of [-1,0,1])star(c,i*53,i?-29:-46,12,tone,t/200);
     stroke(c,-38,34,38,34,gold,5);
     pip(c,art==='queen'?1:0,0,0,17,art==='queen'?'#c32047':ink);
   }else if(art==='sign'||art==='echo'){
     for(let j=0;j<3;j++){
       c.save();c.rotate((j-1)*.22);c.translate(0,-14*j);
       card(c,art==='sign'?['','♠J','♥J'][j]:'',(j-1)*27,10,59,0,j===2?cos(pi*(1-u)):1);
       c.restore();
     }
     if(art==='sign')ribbon(c,z=>[-84+170*z,24+22*sin(z*11)-z*27],0,u,8,aqua);
   }else if(art==='jewel'||art==='loot'){
     for(let j=0;j<6;j++){
       const a=t/140+j*tau/6;
       if(art==='jewel')pip(c,2,cos(a)*47,sin(a)*36,12,j%2?ivory:aqua);
       else coin(c,cos(a)*47,sin(a)*36,17,j+a,a+j);
     }
     flower(c,0,0,31,art==='jewel'?aqua:gold);
   }else if(art==='black'||art==='red'){
     for(let j=0;j<3;j++){
       const a=(j-1)*.94+t*.0003;
       const x=sin(a)*57,y=-cos(a)*46;
       polygon(c,[[-17,-9],[x,y],[17,-9]],tone,ivory,1.6);
       star(c,x,y,16,gold,a);
     }
     label(c,'JK',0,17,56,ivory,89,roman,6);
   }else if(art==='heart'||art==='waltz'){
     if(art==='heart')card(c,'♥A',0,0,86,-.13,cos(pi*(1-u)));
     else for(let k=0;k<7;k++)pip(c,1,r*cos(t*.005+k*tau/7),r*sin(t*.005+k*tau/7)*.7,15,ruby);
     if(art==='waltz')flower(c,0,0,24,ruby);
   }else if(art==='ace')card(c,'♠A',0,0,81,-.14,cos(pi*(1-u)),phase(t,104,293));
   else for(let k=0;k<4;k++)pip(c,k,r*.69*cos(t*.004+k*pi/2),r*.69*sin(t*.004+k*pi/2),23,colors[k]);
   c.restore();
 }
 function rare(c,s,t){
   const {p,print,tall,panel}=s;
   const finish=Math.min(p.end,p.rows[0]?.time+42||p.bodyEnd+46);
   const reveal=out(phase(t,0,108)),hide=phase(t,finish-117,finish);
   if(!reveal||hide>=1)return;
   const col=['queen','red','heart','waltz'].includes(p.art)?ruby:['jewel','suits'].includes(p.art)?aqua:
      ['lucky','kings','crown','loot','ace'].includes(p.art)?gold:mauve;
   const y=tall?panel.y+panel.h*.33:panel.h*.47;
   const ratio=tall?1.49:Math.min(1,panel.h/387);
   c.save();c.translate(640,y);c.scale(ratio,ratio);c.rotate(-.047);
   const a=-740+(hide**2)*1480,b=-740+reveal*1480;
   c.beginPath();c.rect(a,-139,b-a,278);c.clip();
   c.fillStyle=grad(c,-139,278,'#210638f9','#0f041df5','#2a093df2');
   c.fillRect(-750,-140,1500,280);
   const x=tall?-228:-306;
   glow(c,x,0,286,col,.57);
   for(let j=0;j<5;j++){
     const u=(j*.2+t/952)%1;
     const points=v=>[-835+1670*v,80*cos(pi*v*1.75+u*2)+47*(j-2)];
     ribbon(c,points,0,1,1.8,col,.33,false);
   }
   if(ok(print)){
     const w=401+(1-reveal)*105;
     c.save();
     polygon(c,[[x-149,-130],[x+225,-130],[x+150,130],[x-224,130]],null,gold,6);
     c.clip();
     const h=w*print.naturalHeight/print.naturalWidth;
     c.drawImage(print,x-w*.5,-h*.5,w,h);
     c.restore();
   }
   const titleX=tall?127:133;
   c.save();c.translate(titleX,-43);seal(c,p.art,t,col);c.restore();
   const w=tall?444:538;
   metal(c,p.title,titleX,68,55,w,col);
   for(const sign of [-1,1]){
     const dx=titleX+sign*(tall?117:132);
     flower(c,dx,-43,15,col);
     stroke(c,dx+sign*19,-43,dx+sign*120,-43,gold,1.9);
     if(!tall){
       const a=sign<0?-593:528;
       card(c,'',a,4,122,.18*sign+sin(t*.008)*.16,cos(t/92),phase(t,55,246));
     }
   }
   for(const v of [-133,133]){
     stroke(c,-740,v,740,v,col,7);
     stroke(c,-740,v,740,v,ivory,2);
     star(c,mix(-710,710,phase(t,0,381)),v,59,gold);
   }
   c.restore();
 }
 function reduced(c,s){
   const {p,tall}=s;
   if(!p.best&&!p.art)return;
   c.save();c.translate(640,tall?s.hero.y-378:108);
   if(tall)c.scale(1.62,1.62);
   const text=p.best?violetteKit.names[p.best.i]:p.title;
   polygon(c,[[-354,0],[-308,-62],[308,-62],[354,0],[308,62],[-308,62]],'#180929f7',gold,3);
   metal(c,text,0,p.best?-17:0,40,575);
   if(p.best)label(c,p.rows.length+' CHAIN　全体 '+p.rows.at(-1).total,0,30,27,ivory,510,sans);
   c.restore();
 }
 function scene(p,hero,units,target,layout,get){
   const targets=new Map(units.map(u=>[u.i,u]));
   const foe=targets.get(target)||targets.get(p.contacts[0]?.i)||units[0]||hero;
   const images={};
   if(!p.compact)for(const [key,file] of Object.entries(violetteStyle.poses))images[key]=get(file);
   const picture=!p.compact&&p.scene&&get(violetteStyle.tables[p.scene]);
   const print=!p.compact&&p.art&&get('violette/cards/vt'+p.num+'.png');
   const tall=layout.bottom>864;
   const h=Math.min(tall?1500:595,layout.bottom);
   const panel={y:Math.max(0,(layout.bottom-h)*.73),h};
   return {...layout,hero,units,foe,targets,p,tall,images,panel,print,picture,ready:true};
 }
 function render(c,s,t){
   if(t<0||t>=s.p.end)return;
   const {p}=s;
   c.save();c.lineCap=c.lineJoin='round';
   if(p.compact){reduced(c,s);c.restore();return}
   if(t<p.curtain+130||t>p.end-225){
     c.save();
     const intensity=p.art?.23:p.attack?.12:.06;
     c.globalAlpha*=fade(t,0,p.bodyEnd,83)*intensity;
     c.fillStyle='#0e0529';c.fillRect(0,0,1280,s.bottom);c.restore();
     player(c,s,t);
     conjure(c,s,t);
     for(const hit of p.contacts)contact(c,s,hit,t);
     recordFlight(c,s,t);
     if(p.art)rare(c,s,t);
     if(p.rows.length)result(c,s,t);
   }
   if(p.scene)theatre(c,s,t);
   c.restore();
 }
 const active=new Map();
 function play(events,selector,id,target,actor,poker,ally=false){
   // A shared card can also interrupt the unblocked tail of a previous payout.
   active.get(selector)?.();
   const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
   const flight=violetteStyle.score(cards[id],events,poker||actor.violette,reduced);
   if(!flight||ally&&(flight.card.scene||flight.card.art))return null;
   const p=flight.card,host=document.querySelector('#effects'),root=main.querySelector(selector);
   const sprite=root?.querySelector('.sprite'),rect=main.getBoundingClientRect();
   const unit=rect.width/1280;
   if(!sprite||!unit||!host)return flight;
   const tall=rect.height/unit>975;
   const bounds=el=>{
     const b=el.getBoundingClientRect();
     return {x:(b.left+b.width/2-rect.left)/unit,y:(b.top+b.height*.52-rect.top)/unit,
       size:b.height/unit,foot:(b.bottom-rect.top-b.height*.04)/unit,w:b.width/unit};
   };
   const where=(query,base)=>
     main.querySelector(query)?(main.querySelector(query).getBoundingClientRect().top-rect.top)/unit:base;
   const top=where('.field',64),bottom=where('.controls',tall?1560:411);
   const enemies=[...main.querySelectorAll('.foe')].map(el=>({i:Number(el.id.slice(4)),...bounds(el.querySelector('.sprite')||el)}));
   const count=poker?.record?.length??actor.violette?.record?.length;
   const tile=root.id==='unit-1'&&main.querySelector('.vtSlots .vtTile:nth-child('+(count||5)+')');
   const s=scene(p,bounds(sprite),enemies,target,{top,bottom,slot:tile?bounds(tile):null},battleArt.texture||battleArt.image);
   const h=Math.min(Math.round(rect.height/unit),Math.ceil(bottom+(tile?180:40)));
   const canvas=document.createElement('canvas');
   const ratio=battleArt.sizeEffect(canvas,rect,h,1.34);
   canvas.dataset.card=id;canvas.dataset.violette=p.scene||p.art||(p.rows.length?'chain':p.attack?'strike':'deal');
   canvas.setAttribute('aria-hidden','true');
   canvas.style.cssText='position:fixed;pointer-events:none;z-index:8;left:'+rect.left+'px;top:'+rect.top+
     'px;width:'+rect.width+'px;height:'+h*unit+'px';
   const c=canvas.getContext('2d');
   if(!c)return flight;
   const owner=game.coop?game.floor:game,turn=game.turn;
   const speed=effectSpeed();
   let start,frameId,bound,done=false;
   function release(){
     if(bound)delete bound.dataset.vtCast;
     bound=null;
   }
   function finish(){
     if(done)return;
     done=true;release();cancelAnimationFrame(frameId);canvas.remove();
     if(active.get(selector)===finish)active.delete(selector);
   }
   function bindSprite(el){
     release();
     if(!el||done||p.compact||!ok(s.images.pose)||!ok(s.images.strike))return;
     bound=el;bound.dataset.vtCast='';
   }
   // Numbers from the winning hand stay at the bottom of the stage. Avoid
   // painting the ordinary hit text across the cards and the running total.
   flight.vtPosition=(event)=>{
     const contact=p.contacts.find(h=>h.event===event);
     if(!contact)return null;
     const foe=s.targets.get(contact.i);
     if(!foe)return null;
     const covered=!p.compact&&p.scene&&contact.time>=p.curtain;
     const i=enemies.indexOf(foe);
     return {x:rect.left+unit*(covered?640+135*(i-(enemies.length-1)/2):foe.x),
       y:rect.top+unit*(covered?bottom+6:foe.y-foe.size*.12),covered,
       n:contact.row?.j??contact.n};
   };
   function frame(now){
     const t=Math.max(0,now-start)*speed;
     if(t>=p.end||!motion||!canvas.isConnected||!main.querySelector('.battle')||turn!==game?.turn||
        owner!==(game?.coop?game.floor:game))return finish();
     if(t>=p.bodyEnd||p.compact)release();
     else if(!bound?.isConnected)bindSprite(main.querySelector(selector+' .sprite'));
     s.ready=!!bound;
     c.setTransform(ratio,0,0,ratio,0,0);c.clearRect(0,0,1280,h);
     if(p.scene&&!p.compact&&t>=p.curtain&&canvas.style.zIndex!=='89')canvas.style.zIndex='89';
     try{render(c,s,t)}catch(error){finish();throw error}
     frameId=requestAnimationFrame(frame);
   }
   active.set(selector,finish);
   flight.vtStart=()=>{
     if(done||start!=null)return;
     bindSprite(main.querySelector(selector+' .sprite'));
     start=performance.now();host.prepend(canvas);
     frameId=requestAnimationFrame(frame);
     const last=p.rows.at(-1);
     const output=main.querySelector('.vtPanel output');
     if(output&&last&&root.id==='unit-1'){
       output.setAttribute('aria-label',violetteKit.names[p.best.i]+'　'+p.rows.length+'連鎖　全体 '+last.total);
     }
   };
   return flight;
 }
 return {scene,render,play,stance};
})();

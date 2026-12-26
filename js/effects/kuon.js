'use strict';
// The arena, spear art, hit labels, life drain and audio use one timeline.
// Each impact is released by combat.round, so a slow redraw or a defender
// transforming mid-volley cannot put the next slash ahead of the HP change.
const kuonFX=(()=>{
 const {TAU,clamp,part,out,mix,envelope,ready,weapons,load,blue,sky,gold,ivory,red,rose,
  rect,cover,prop,line,ring,glow,glint,star,arc,sweep,sparks,shock,burst,rush,title,panel,point,layer}=jeffArt;
 const {sin,cos,PI,abs,min,max,floor}=Math;
 const blood='#c30939',night='#170212',ember='#ff4b24',dark='#05020d';
 // One record per action in encounters.kuon.moves. The beat count below is
 // an upper bound, not a source of damage. A lethal fifth swing ends the art.
 const scores=[
  [[348,609],[1,3],['spin','stab']],
  [[437],[2],['butt']],
  [[346,784],[3,0],['stab','shade']],
  [[719],[4],['star']],
  [[356,582,880],[1,3,1],['twin','spin','shade']],
  [[481],[2],['shield']],
  [[325,510,699,879,1150],[1,3,1,3,4],['fang','spin','fang','spin','dive']],
  [[824],[4],['dive']],
  [[360,558,746,1061],[3,1,3,4],['stab','rise','spin','dive']],
  [[589],[2],['pact']],
  [[834],[3],['void']],
  [[1441,1638,1812,1992,2151,2321,2480,2653,2866,3910],
   [3,2,1,4,3,1,2,3,4,5],['spin','butt','kick','dive','spin','kick','butt','spin','dive','end']]
 ];
 // The contact cues use the movement actually shown in each cell. A
 // shoulder, a spear tip and a boot have different attacks and tails.
 const thumps={spin:'kuCut',stab:'kuTip',butt:'kuButt',shade:'kuCross',star:'kuLand',twin:'kuTip',
  shield:'kuWard',pact:'kuLock',fang:'kuTip',dive:'kuDrop',rise:'kuParry',void:'kuEnd',end:'kuEnd',kick:'kuHeel'};
 const pitch=[1,1.07,.94,1.09,1.03,.94,1.11,.97,.92,1];
 function strikes(index,i){
  const kind=scores[index]?.[2][i]||'stab';
  const hardLanding=kind==='dive'&&index===7;
  const id=hardLanding?'kuLand':thumps[kind];
  const rate=hardLanding?.85:index===10?1.18:index===1?.91:pitch[i%10];
  const cues=[[0,id,rate]];
  if(kind==='pact'||kind==='shield')cues.push([81,'kuRuby',.94]);
  if(kind==='twin')cues.push([57,'kuCut',1.1]);
  if(kind==='end')cues.push([106,'kuLand',.86]);
  return cues;
 }
 function sound(index,i,time=0){
  for(const [after,id,rate] of strikes(index,i))gameAudio.schedule(id,time+after,rate);
 }
 function plan(index,hits,reduced=false){
  const [timing,cells,kinds]=scores[index];
  const count=max(1,hits),ultimate=index===11,defensive=index===5||index===9;
  const beats=Array.from({length:count},(_,i)=>reduced?139+87*i:
   timing[i]??timing.at(-1)+(i-timing.length+1)*152);
  const last=beats.at(-1),form=1+floor(index/4),finisher=ultimate&&hits>=10;
  const recovery=reduced?298:finisher?824:index===10||index===7?648:defensive?558:497;
  const name=encounters.kuon.moves[index][2].name;
  const sounds=[];
  const cue=(at,id,rate=1)=>sounds.push({at,id,rate});
  if(!reduced){
   if(ultimate){
    cue(24,'kuRuby',.93);cue(206,'kuRuby',1.01);cue(378,'kuVoid',.97);
    cue(857,'kuRush',.93);cue(1283,'kuEdge',.91);
    if(finisher){
     // Leave space between the ninth stroke and the red line.
     cue(2990,'kuShade',1.04);cue(3250,'kuRuby',.88);cue(3684,'kuRush',1.03);
    }
   }else if(defensive){
    cue(9,index===5?'kuShade':'kuBlood',.92);
    cue(197,'kuRuby',.94);
   }else if(index===3){
    // Falling star: leap, pressure of the descent, stone at contact.
    cue(9,'kuRush',.96);cue(307,'kuShade',.94);cue(582,'kuEdge',.89);
   }else if(index===7){
    cue(21,'kuBlood',.97);cue(428,'kuRush',.82);cue(682,'kuEdge',.92);
   }else if(index===10){
    cue(24,'kuRuby',.94);cue(144,'kuVoid',.9);cue(702,'kuEdge',1.08);
   }else{
    cue(10,'kuRush',1.12);
    for(let i=0;i<hits;i++){
     const kind=kinds[i];
     if(kind==='shade'){
      cue(beats[i]-311,'kuRuby',1.03);cue(beats[i]-235,'kuShade',1.11);
     }else if(kind==='dive')cue(beats[i]-207,'kuRush',1.06);
     else if(i&&kind!=='kick')cue(beats[i]-112,'kuEdge',1+i*.023);
    }
   }
  }
  sounds.sort((a,b)=>a.at-b.at);
  return {index,name,form,beats,cells,kinds,hits,defensive,ultimate,finisher,reduced,last,recovery,ms:last+recovery,sounds};
 }
 function artNames(s){
  const names=['kuon'+s.form];
  if(s.index>=8)names.push('abyss');
  if(s.index===2||s.index===4||s.index===10)names.push(weapons[12]);
  if(s.ultimate)names.push('ten','kuon-ten','kuon3ten','tenth');
  return names;
 }
 // Use the same alpha transfer as #kuon-edge, once per sheet. Destination-in
 // fallback works for local files too, without reading origin-tainted pixels.
 const sheets=new WeakMap();
 function clean(img){
  if(!ready(img))return null;
  let sheet=sheets.get(img);
  if(sheet&&sheet.width===img.naturalWidth)return sheet;
  sheet=document.createElement('canvas');
  sheet.width=img.naturalWidth;sheet.height=img.naturalHeight;
  const d=sheet.getContext('2d');if(!d)return img;
  if('filter' in d&&document.getElementById('kuon-edge')){
   d.filter='url(#kuon-edge)';d.drawImage(img,0,0);
  }else{
   d.drawImage(img,0,0);
   d.globalCompositeOperation='destination-in';
   for(let i=0;i<4;i++)d.drawImage(sheet,0,0);
  }
  sheets.set(img,sheet);
  return sheet;
 }
 // Positions of the spear point, butt or boot, in local 300-unit cells.
 const tips={
  1:[[104,8],[8,114],[7,96],[6,133],[34,212],[39,70]],
  2:[[8,23],[10,110],[33,59],[8,235],[126,289],[12,26]],
  3:[[7,181],[16,6],[96,5],[7,138],[18,272],[82,3]],
  '3ten':[[278,77],[11,124],[6,169],[9,160],[28,287],[3,151]]
 };
 function fighter(c,art,f,a=1){
  if(a<=0)return;
  const atlas=clean(art['kuon'+f.sheet]);
  if(!atlas)return;
  const w=atlas.width/3,h=atlas.height/2;
  c.save();c.translate(f.x,f.y);c.rotate(f.rot);c.scale(f.size/300*f.dir,f.size/300);
  c.globalAlpha*=clamp(a);
  c.drawImage(atlas,f.cell%3*w+1,floor(f.cell/3)*h+1,w-2,h-2,-149,-149,298,298);
  c.restore();
 }
 function tip(f){
  const [x,y]=tips[f.sheet][f.cell];
  const dx=(x-150)*f.size/300*f.dir,dy=(y-150)*f.size/300;
  return {x:f.x+dx*cos(f.rot)-dy*sin(f.rot),y:f.y+dy*cos(f.rot)+dx*sin(f.rot)};
 }
 function place(sheet,cell,dir,size,rot,x,y){
  const f={sheet,cell,dir,size,rot,x:0,y:0};
  const p=tip(f);f.x=x-p.x;f.y=y-p.y;
  return f;
 }
 const ground=target=>target.y+target.h*.38;
 // Key poses are registered by their point of contact, independently of HUD
 // density and of the number of party members standing opposite Kuon.
 function block(s,foe,target){
  const {form,index,ultimate,beats}=s;
  const frames=[];
  const add=(time,f,easing='smooth')=>frames.push({...f,time,easing});
  const base=min(max(foe.h,181),354);
  const size=min(364,max(220,base*1.11));
  const home={sheet:form,cell:0,x:foe.x,y:foe.y,dir:1,size:foe.h,rot:0};
  add(0,home);
  if(s.defensive){
   add(s.last*.35,{...home,cell:2,x:foe.x+19,y:foe.y-5,rot:.04});
   add(s.last,{...home,cell:2,x:foe.x-26,size:base*1.04});
   add(s.last+267,{...home,cell:2,x:foe.x-10});
  }else{
   const prep=ultimate?1050:beats[0]*.35;
   const wind={...home,cell:index===10?2:form===1?1:0,x:home.x+39,y:home.y+9};
   add(prep,wind);
   if(ultimate)add(1204,{...wind,sheet:'3ten',cell:0,x:foe.x-50,y:foe.y+21,size});
   for(let i=0;i<beats.length;i++){
    const at=beats[i],kind=s.kinds[i]||'stab',cell=s.cells[i]??3;
    const lift=kind==='dive'||kind==='star',high=lift||kind==='kick'||kind==='rise';
    const reverse=(index===4&&i===1||index===6&&i%2===1||index===8&&i===2||ultimate&&[1,2,5,7].includes(i));
    const dir=reverse?-1:1;
    const y=lift?ground(target)-8:target.y+target.h*(kind==='kick'?-.19:kind==='rise'?-.22:.015);
    const sheet=ultimate?'3ten':form;
    const rot=kind==='spin'?(i%2?.2:-.18):kind==='end'?-.08:kind==='star'?-.1:kind==='rise'?-.09:0;
    const scale=size*(kind==='end'?1.53:kind==='void'?1.24:lift?1.13:1);
    const x=reverse?max(target.x,164):target.x;
    // On the left return stroke the tip travels back toward the right.
    const strike=place(sheet,cell,dir,scale,rot,x+dir*6,y);
    if(kind==='shade'){
     add(at-222,{...home,x:foe.x-121,cell:form===2?2:0,y:foe.y-18});
     add(at,{...home,x:foe.x-184,cell:form===2?2:0});
     continue;
    }
    if(kind==='end'){
     add(at-827,{...strike,cell:4,x:target.x+293,y:foe.y-76,size});
     add(at-593,{...wind,sheet,cell:0,x:foe.x-31,size});
     add(at-172,{...strike,x:foe.x+56,y:foe.y-91});
    }else if(i===0&&lift){
     add(at-305,{...strike,x:mix(foe.x,target.x,.39),y:38,rot:.12});
     add(at-167,{...strike,x:strike.x+115,y:23,rot:rot+.04});
    }else if(kind==='void'){
     add(at-287,{...wind,cell:0,x:foe.x+9,y:foe.y});
     add(at-152,{...strike,x:foe.x-102});
    }else{
     const delta=at-(i?beats[i-1]:ultimate?1204:prep);
     const span=min(196,delta*.68);
     add(at-span,{...strike,x:strike.x+dir*min(342,delta*.93),y:strike.y-(high?128:33),rot:rot+(high?.23:0)});
    }
    add(at,strike,'in');
    const hold=i===beats.length-1?kind==='end'?171:85:min(41,(beats[i+1]-at)*.19);
    add(at+hold,{...strike,x:strike.x-13*dir,y:strike.y+(lift?6:0)});
   }
   add(s.last+s.recovery*.68,{...home,x:foe.x-116,y:foe.y-53,cell:form===1?1:0,rot:-.09});
  }
  add(s.ms-25,home);
  return frames;
 }
 function sample(frames,t){
  const i=frames.findIndex(f=>f.time>=t);
  if(i<=0)return i<0?frames.at(-1):frames[0];
  const a=frames[i-1],b=frames[i],p=part(t,a.time,b.time);
  const k=b.easing==='in'?p*p:p*p*(3-2*p);
  const f=p<.58?a:b;
  return {...f,x:mix(a.x,b.x,k),y:mix(a.y,b.y,k),size:mix(a.size,b.size,k),rot:mix(a.rot,b.rot,k)};
 }
 function fade(c,a,paint){
  if(a<=0)return;
  c.save();c.globalAlpha*=clamp(a);paint();c.restore();
 }
 const center=h=>min(h*.5,max(346,h*.39));
 function sparksUp(c,t,x,y,n=48){
  c.save();c.globalCompositeOperation='lighter';
  for(let j=0;j<n;j++){
   const q=(t*.00112+j*.38197)%1;
   const px=x+(j*239%1410)-691+88*q,py=y+341-q*683;
   glint(c,px,py,6+7*(j%3),1.4+j%3*.4,-1.32,j%4?red:gold,.86*sin(PI*q));
  }
  c.restore();
 }
 // A black sun above a reflecting pool. Kept below the fighters in battle
 // and in the preview, so a player can always read their own guard pose.
 function abyss(s,t){
  if(s.reduced||s.index<8)return 0;
  return envelope(t,0,s.ultimate?485:315,s.last+71,s.ms-14)*(s.ultimate?1:s.index===10?.95:.76);
 }
 function plate(c,state,t){
  const {s,h,art}=state;
  fade(c,abyss(s,t),()=>cover(c,art.abyss,0,0,1280,h,.5,.41));
 }
 // Eye insert, a wipe along the spear, and the invocation before the flurry.
 function overture(c,state,t){
  const {h,art}=state,y=center(h);
  if(t>1270)return;
  const p=envelope(t,0,132,1019,1270);
  rect(c,0,0,1280,h,dark,p*.94);
  const eyes=out(part(t,0,151))*out(part(t,558,361));
  if(eyes>0){
   c.save();c.translate(640,y);
   const hh=186*eyes;
   c.beginPath();c.moveTo(-640,84-hh);c.lineTo(640,-84-hh);c.lineTo(640,-84+hh);c.lineTo(-640,84+hh);c.closePath();c.clip();
   cover(c,art.ten,-824,-262,1648,547);
   for(const x of [-262,290]){
    star(c,x,98,76+sin(t*.028)*28,red);
    glint(c,x,98,491,6,-.14,rose,part(t,67,231));
   }
   c.restore();
   for(const dir of [-1,1])line(c,0,y+84+hh*dir,1280,y-84+hh*dir,red,4);
  }
  if(t>362){
   const v=part(t,362,590),k=out(v)*out(part(t,1260,1042));
   const half=255*k;
   const slide=1-out(part(t,369,688));
   c.save();c.translate(0,y);
   c.beginPath();c.rect(0,-half,1280,half*2);c.clip();
   rect(c,0,-254,1280,508,dark);
   cover(c,art['kuon-ten'],0,-266,1280,532);
   const vx=520,vy=63;
   star(c,vx,vy,73,red,.95,t*.00049);
   glint(c,472,64,603,6,-.11,red,.81);
   glint(c,744,-107,97,2,-.34,rose);
   for(let i=0;i<9;i++){
    const q=part(t,430+64*i,631+64*i);
    const rx=1209-1132*q;
    glint(c,rx,(((i*127)%494)-241),337,4,-.56+i*.096,i%3?red:ivory,.89*sin(PI*q));
   }
   glow(c,910,131,348,dark,.95,.44);
   fade(c,1-slide,()=>title(c,910+141*slide,115,'冥王十閃','八神 久遠',520,99,rose));
   c.restore();
   for(const dir of [-1,1]){
    line(c,0,y+half*dir,1280,y+half*dir,red,4);
    glint(c,640,y+(half+7)*dir,654,2,0,ivory,k);
   }
   sparksUp(c,t,640,y,52);
   burst(c,532,y+46,t-461,154,red);
   rush(c,538,y+43,part(t,973,1258),rose);
  }
 }
 function tenth(c,state,t){
  const {s,h,art}=state;
  if(!s.finisher)return;
  const y=center(h),age=t-s.last;
  if(age< -855||age>166)return;
  const build=out(part(age,-855,-565)),close=part(age,-256,-67);
  rect(c,0,0,1280,h,dark,.93*build*part(age,76,-134));
  panel(c,art.tenth,y,build*(1-close**3),red,()=>{
   const q=part(age,-775,-135),snap=part(age,-585,-210);
   // Paint over the eye and the ruby, leaving both hands unobscured.
   glint(c,833,-185,149,2.9,-.28,rose,.8*q);
   star(c,860,-201,12+q*18,red,.94);
   star(c,564,83,24+q*97,red,1,.43);
   glint(c,262,208,425,9,-.38,red,.95);
   for(let i=0;i<5;i++){
    const a=-q*1.56+2.4*i;
    arc(c,564+cos(a)*211,83+sin(a)*203,564,83,1.67,i*12+floor(t/43),red,snap);
   }
   glow(c,242,-123,324,dark,.86);
   fade(c,part(age,-714,-587),()=>{
    title(c,247,-105,'第十閃','',344,93,rose);
   });
   sparksUp(c,t,640,0,79);
   rush(c,563,87,part(age,-359,-88),rose);
  },1);
  const x=state.target.x,v=state.target.y;
  if(age> -243){
   const p=out(part(age,-243,0));
   const dx=mix(1360,x,p),dy=mix(v-129,v,p);
   glint(c,dx,dy,481,26,-.122,red,1);
   star(c,dx,dy,137,rose,1);
  }
 }
 function trails(c,state,t,f){
  const {s,frames,art}=state;
  const p=tip(f);
  const old=sample(frames,t-49);
  if(Math.hypot(old.x-f.x,old.y-f.y)<21)return;
  const counts=s.form===1?2:4;
  for(let j=counts;j>0;j--){
   const next=sample(frames,t-j*21);
   const prev=tip(next);
   if(next.dir!==f.dir)continue;
   fighter(c,art,next,.25*(1-j/(counts+1)));
   const dx=prev.x-p.x,dy=prev.y-p.y;
   if(j===counts||j===2){
    const len=Math.hypot(dx,dy),angle=Math.atan2(dy,dx);
    glint(c,p.x+dx*.5,p.y+dy*.5,len*.85,12,angle,red,.94);
    glint(c,p.x+dx*.5,p.y+dy*.5,len*.61,4,angle,ivory,.76);
   }
  }
 }
 function groundBreak(c,x,y,age,ink,limit=1){
  if(age<0||age>517)return;
  const q=age/517,p=out(part(q,0,.49));
  fade(c,1-q*q,()=>{
   for(let i=0;i<13;i++){
    const a=i*2.411,v=limit*(139+i%5*43);
    let u=x,w=y;
    for(let k=0;k<5;k++){
     const d=p*(.22*k+.21)*v;
     const fx=x+cos(a)*d+sin(k*4+i)*d*.09;
     const fy=y+sin(a)*d*.31+sin(k*3+i*.66)*d*.042;
     line(c,u,w,fx,fy,night,11-k*1.69);
     line(c,u,w-2,fx,fy-2,ink,4-k*.76);
     if(k===2)line(c,u,w,fx+cos(a-.6)*54,fy+sin(a-.6)*28,ink,1.5);
     u=fx;w=fy;
    }
   }
   for(let j=0;j<24;j++){
    const vel=.51+(j*17%29)/30,side=j%2?-1:1;
    c.save();c.translate(x+side*vel*(164+11*(j%7))*q*limit,y-(264+37*(j%5))*vel*q+323*q*q);
    c.rotate(side*q*9+j);c.scale(vel*limit,vel*limit);
    c.fillStyle=dark;c.beginPath();c.moveTo(-5,-11);c.lineTo(6,-3);c.lineTo(4,9);c.lineTo(-7,2);c.fill();
    line(c,-5,-11,6,-3,rose,1.6);c.restore();
   }
  });
 }
 function pact(c,state,t,f){
  const {s}=state;
  const a=envelope(t,0,171,s.last+110,s.ms-41);
  const q=out(part(t,0,s.last));
  const x=f.x,y=f.y,d=f.size*.59;
  const power=s.index===9;
  fade(c,a,()=>{
   if(power){
    const heartX=x+d*.09,heartY=y-d*.2;
    glow(c,heartX,heartY,d*2,red,.93);
    for(let j=0;j<12;j++){
     const k=(t*.00118+j*.276)%1;
     const a=j*TAU/12-k*.67;
     const u=heartX+cos(a)*383*(1-k),v=heartY+sin(a)*243*(1-k);
     glint(c,u,v,38*(1-k)+4,5,a,blood);
     star(c,u,v,19*(1-k),rose);
    }
    for(let j=0;j<3;j++)sweep(c,x,y,d*(1.1+j*.17),.48,.53*(j-1),t*.005+j,4,22,red,.83);
    star(c,heartX,heartY,85*q,rose,.83);
   }else{
    c.save();c.translate(x-d*.72,y-d*.16);c.scale(.49,1);
    // Three staggered rows of facets unfold into a convex shield.
    for(let i=-2;i<=2;i++)for(let j=-2;j<=2;j++){
     if(abs(i)+abs(j)>3)continue;
     const k=clamp(q*1.84-.19*(abs(i)+abs(j)));
     const px=i*d*.43,py=(j+(i%2)*.5)*d*.4;
     c.beginPath();
     for(let n=0;n<6;n++){
      const u=n*PI/3;
      c.lineTo(px+cos(u)*d*.237*k,py+sin(u)*d*.226*k);
     }
     c.closePath();c.fillStyle='#bb0d353d';c.fill();c.strokeStyle=(i+j)%2?rose:red;c.lineWidth=3;c.stroke();
    }
    c.restore();
    ring(c,x-d*.68,y-d*.16,d*1.16*q,.47,rose,3,.5*PI);
   }
   shock(c,x,y+f.size*.41,part(t,s.last-84,s.ms-60),308,red);
  });
 }
 function bloodReturn(c,state,target,t,i){
  const {s,foe}=state;
  const p=(t-s.beats[i]-29)/403;if(p<=0||p>=1)return;
  const u=foe.x-target.x,v=foe.y-target.y;
  for(let j=0;j<3;j++){
   const q=clamp(1.16*p-j*.073),lift=sin(PI*q)*(91+j*48);
   const x=target.x+u*q,y=target.y+v*q-lift;
   const a=Math.atan2(v-PI*cos(PI*q)*(91+j*48),u);
   glow(c,x,y,41,red,sin(PI*q));
   glint(c,x,y,38,6,a,red,sin(PI*q));
   glint(c,x,y,18,2,a,rose,sin(PI*q));
  }
 }
 function spear(c,art,x,y,angle,len,opacity){
  fade(c,opacity,()=>{
   c.save();c.translate(x,y);c.rotate(angle);
   glint(c,0,len*.42,len*.63,13,PI/2,red,.85);
   prop(c,art[weapons[12]],0,len*.5,len);
   star(c,0,33,66,red);
   c.restore();
  });
 }
 function shadow(c,state,target,age){
  const {art}=state;
  const p=part(age,-315,0),a=envelope(age,-362,-218,44,279);
  const x=target.x,y=target.y;
  if(!a)return;
  const r=137*p;
  const u=x+(1-p*p)*551,v=y-(1-p*p)*282;
  fade(c,a,()=>{
   glow(c,x+231,y-118,224,night,.98);
   for(let j=0;j<3;j++){
    sweep(c,x+231,y-118,r+j*14,.42,1.07,p*7+2*j,4.3,21,j===1?red:blood);
   }
   spear(c,art,u,v,-2.062,442,1);
  });
 }
 function gate(c,state,t){
  const {s,target,art}=state;
  const x=target.x,y=target.y;
  const age=t-s.last,q=out(part(t,83,619)),k=part(age,-261,0);
  fade(c,envelope(t,0,309,s.last+88,s.ms-58),()=>{
   const r=191*q*(1-.52*k);
   glow(c,x,y,311,dark,.96);
   for(let j=0;j<4;j++){
    ring(c,x,y,r+j*11,.91,j%2?rose:blood,2.3);
    sweep(c,x,y,r+j*4,.91,0,j*PI*.5-t*.007,3,13,red);
   }
   for(let i=0;i<8;i++){
    const angle=i*TAU/8+t*.0011;
    const d=r+2-95*k;
    const u=x+cos(angle)*d,v=y+sin(angle)*.91*d;
    spear(c,art,u,v,angle-PI/2,171+57*k,part(age,124,-13));
    if(age<0)line(c,u,v,x,y,'#ff416a60',2);
   }
   star(c,x,y,84*k,rose);
  });
 }
 function air(c,target,age,deep){
  const x=target.x,y=ground(target),p=part(age,-514,0);
  fade(c,envelope(age,-519,-367,-12,165),()=>{
   const r=mix(305,87,p);
   for(let i=0;i<3;i++){
    ring(c,x,y,r+19*i,.31,i===1?rose:red,2.5);
    sweep(c,x,y,r+18*i,.31,0,i*2+p*4,2.88,18,red);
   }
   const len=y+44;
   if(deep)glow(c,x,y,381,blood,.78,.29);
   for(let i=0;i<14;i++){
    const k=(i*.163+p*2.2)%1;
    glint(c,x+(i%2?-1:1)*(i*19%126),len*k,44+35*p,2.1,1.56,i%3?red:ivory,k);
   }
  });
 }
 function cut(c,state,target,t,i){
  const {s}=state;
  const age=t-s.beats[i],kind=s.kinds[i]||'stab';
  const dive=kind==='dive'||kind==='star',end=kind==='end',voidHit=kind==='void';
  const big=end||voidHit||dive&&!s.ultimate;
  const x=target.x,y=dive?ground(target):target.y;
  if(age< -528||age>817)return;
  if(kind==='shade')shadow(c,state,target,age);
  if(dive&&!s.ultimate)air(c,target,age,s.index===7);
  if(age< -148)return;
  const p=part(age,-144,127),a=envelope(age,-138,-12,37,big?302:207);
  const theta=s.ultimate?[-.22,.24,-.91,1.22,-.41,.69,-.84,.3,1.38,-.127][i]||0:
   dive?-1.04:kind==='butt'?.25:kind==='rise'?.79:kind==='shade'?-.47:kind==='spin'?.26:-.09;
  const r=big?391:s.form===1?222:284;
  if(kind==='spin'||kind==='kick'||kind==='rise'||kind==='fang'||kind==='twin'){
   const z=i%2?-1:1;
   sweep(c,x+54,y,r,.43,theta,-1.3+z*p*3.7,z*3.99,37,red,a);
   sweep(c,x+26,y+16,r*.84,.47,-theta,-.35-z*p*4.22,-z*3.61,16,rose,a*.96);
   if(kind==='twin'||kind==='fang')sweep(c,x-29,y-23,r,.62,.54,2.98-p*3.5,2.21,29,blood,a);
  }else if(dive){
   if(age>=0){
    groundBreak(c,x,y,age,red,s.ultimate?.83:1.19);
    for(let j=-2;j<=2;j++)glint(c,x+52*j,y-103,202,14,PI*.5+.26*j,red,a);
   }
   glint(c,x+26,y-186,329,18,-1.42,ivory,a);
  }else{
   glint(c,x+124,y+sin(theta)*119,r*1.39,34,theta,red,a);
   glint(c,x+124,y+sin(theta)*119,r*1.24,11,theta,ivory,a);
  }
  if(age<0)return;
  if(target.taken?.[i])bloodReturn(c,state,target,t,i);
  // A block throws cold sparks off the spear, a hit returns red motes to Kuon.
  const ink=target.taken?.[i]===false?sky:i%3===1?ember:rose;
  burst(c,x,y,age,big?211:s.ultimate?145:114,ink,i);
  if(kind==='butt'||kind==='kick')shock(c,x,y,age/274,161,gold,.9);
  if(big||dive)shock(c,x,ground(target),age/(end?606:386),end?661:361,red);
  if(!big)return;
  const k=part(age,end?503:352,0);
  rush(c,x,y,age/415,rose,i);
  sparks(c,x,y,age/511,391,gold,53,5,.73);
  if(end||voidHit){
   if(end)groundBreak(c,x,ground(target),age,red,1.26);
   const n=end?9:4;
   // Return the first nine cuts along their original directions on impact.
   for(let j=0;j<n;j++){
    const angle=end?[-.22,.24,-.91,1.22,-.41,.69,-.84,.3,1.38][j]:j*.81;
    const hot=envelope(age,19*j,19*j+23,19*j+89,19*j+285);
    glint(c,x,y,1398,15,angle,red,hot*.84);
    glint(c,x,y,1121,4,angle,ivory,hot*.93);
   }
   shock(c,x,y,(age-91)/572,686,rose,.78);
   glint(c,x,y,1166,55,theta,red,k);
   glint(c,x,y,1059,18,theta,ivory,k);
   glow(c,x,y,482,red,k*.76);
  }
 }
 function draw(c,state,t){
  const {s,art,foe,targets,target,h,frames}=state;
  if(t<0||t>=s.ms)return;
  if(s.reduced){
   for(let i=0;i<s.beats.length;i++){
    const age=t-s.beats[i];
    for(const u of s.defensive?[foe]:targets){
     glow(c,u.x,u.y,127,red,.38*envelope(age,-93,0,17,152));
    }
   }
   return;
  }
  const darken=envelope(t,0,201,s.last+34,s.ms-59);
  rect(c,0,0,1280,h,night,darken*(s.ultimate?.32:s.form*.076));
  if(s.index===10)for(const u of targets)gate(c,{...state,target:u},t);
  const f=sample(frames,t);
  const intro=s.ultimate&&t<1228;
  if(!intro){
   const tipPoint=tip(f);
   const aiming=part(t,0,s.beats[0]);
   const alpha=part(t,s.ms,s.ms-128);
   fade(c,alpha,()=>{
    if(s.index>=8)sparksUp(c,t,640,center(h),s.ultimate?42:22);
    glow(c,f.x,foe.y+foe.h*.46,f.size*.72,blood,.73,.23);
    if(s.index===4&&t<s.beats[2]-240){
     const shade=sample(frames,t-117);
     fighter(c,art,{...shade,x:shade.x-64,y:shade.y-64},.57);
     star(c,shade.x-91,shade.y-101,39,red);
    }
    if(!s.defensive)trails(c,state,t,f);
    if(s.ultimate&&t<s.beats[9]){
     for(let i=0;i<min(9,s.beats.length);i++){
      const age=t-s.beats[i];if(age<0)continue;
      const angle=PI+TAU*i/10;
      const u=target.x+146*cos(angle),v=target.y+127*sin(angle);
      glint(c,u,v,24,5,angle,rose,.77);
     }
    }
    if(s.ultimate||s.index===7||s.index===10){
     const wind=t<s.beats[0]?sin(PI*aiming):0;
     for(let i=0;i<4;i++)sweep(c,f.x,f.y,181+16*i,.59,-.21,i*1.57+t*.005,2.66,16,red,wind);
    }
   });
   fighter(c,art,f);
   if(s.defensive)pact(c,state,t,f);
   else{
    star(c,tipPoint.x,tipPoint.y,(s.form*9+22)*(1+.18*sin(t*.026)),red,alpha);
    for(let i=0;i<s.hits;i++)for(const u of targets){
     if(!u.active||u.active[i])cut(c,state,u,t,i);
    }
   }
  }
  if(s.ultimate){
   if(t<1270)overture(c,state,t);
   if(s.finisher)tenth(c,state,t);
  }
 }
 function make(s,foe,targets,h,art=load(artNames(s))){
  const target=targets[0]||{x:235,y:foe.y,h:foe.h},frames=block(s,foe,target);
  return {s,foe,target,targets,frames,h,art};
 }
 function start(stage,sprite,streams,group,hits){
  const form=+sprite.style.getPropertyValue('--kuon-form')||1;
  const step=+sprite.style.getPropertyValue('--kuon-step')||0;
  const index=group[0]?.cast?.kuon??((form-1)*4+step);
  const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
  const s=plan(index,hits,reduced);
  const scene=layer(stage,'kuonFight');
  if(!scene)return;
  const {box,canvas,c,h}=scene;
  const foe=point(sprite,box);
  const targets=streams.flatMap((stream,j)=>{
   const unit=stream.root?.querySelector('.sprite');
   if(!unit)return [];
   const events=group[j]?.hits||[];
   return [{...point(unit,box),active:events.map(hit=>hit.event[3]>0||hit.event[5]>0),
    taken:events.map(hit=>hit.event[5]>0)}];
  });
  const state=make(s,foe,targets,h,reduced?{}:load(artNames(s)));
  const art=state.art;
  let next=0,limit=0,dead=false,underlay;
  if(art.abyss){
   underlay=document.createElement('div');underlay.className='kuonFirmament';
   underlay.style.backgroundImage=battleArt.scene(jeffArt.path('abyss'));
   underlay.setAttribute('aria-hidden','true');
   underlay.style.opacity=0;stage.prepend(underlay);
  }
  const rate=effectSpeed();
  let origin=performance.now();
  function finish(){
   dead=true;
   sprite.classList.remove('kuonTravelling');
   underlay?.remove();canvas.remove();
  }
  function impact(i){
   limit=i+1;
   origin=performance.now()-s.beats[i]/rate;
  }
  const remaining=i=>max(0,s.beats[i]-(performance.now()-origin)*rate);
  function tick(now){
   if(dead)return;
   if(!canvas.isConnected||!sprite.isConnected||!motion)return finish();
   const t=max(0,min((now-origin)*rate,limit<s.beats.length?s.beats[limit]-.01:s.ms));
   if(t>=s.ms)return finish();
   try{
    while(next<s.sounds.length&&s.sounds[next].at<=t){
     const cue=s.sounds[next++];gameAudio.play(cue.id,cue.rate);
    }
    const visible=!reduced&&ready(art['kuon'+s.form])&&(!s.ultimate||ready(art.kuon3ten));
    sprite.classList.toggle('kuonTravelling',visible);
    if(underlay)underlay.style.opacity=abyss(s,t);
    c.clearRect(0,0,1280,h);
    draw(c,state,t);
   }catch(error){finish();throw error}
   requestAnimationFrame(tick);
  }
  requestAnimationFrame(tick);
  return {...s,impact,remaining,finish};
 }
 // Hades leaves the opposing hand, then either hits the guard or splits
 // into three cuts. Each stroke is an accent of a single damage event.
 function counter(c,art,hero,source,age,guard,reduced=false){
  if(age< -314||age>=332)return;
  const {x,y}=hero;
  if(reduced){
   glow(c,x,y,127,guard?sky:red,.55*envelope(age,-98,0,14,123));
   return;
  }
  const dir=Math.sign(source.x-x)||1;
  const contact=x+(guard?dir*min(92,hero.h*.29):0);
  const tx=source.x-dir*min(78,source.h*.22),ty=source.y-min(96,source.h*.32);
  const size=min(176,max(104,hero.h*.53));
  const power=envelope(age,-314,-155,0,217);
  const q=part(age,-243,0)**2;
  const angle=Math.atan2(y-ty,contact-tx);
  const u=mix(tx,contact,q),v=mix(ty,y,q)-54*sin(PI*q);
  if(age<71){
   glow(c,tx,ty,160,blood,power*.82);
   for(let j=0;j<3;j++){
    const a=angle+TAU*j/3+(age+242)*.0076;
    sweep(c,tx,ty,(87-54*q)*(1-j*.08),.8,angle,a,1.69,11,red,power);
   }
   star(c,tx,ty,69,rose,power);
   spear(c,art,u,v,angle+PI*.5,259+q*162,power*part(age,71,0));
   glint(c,u,v,133+144*q,9,angle,red,power);
   star(c,u,v,52+47*q,ivory,power);
  }
  if(guard){
   const a=envelope(age,-119,-11,85,294),p=part(age,0,277);
   fade(c,a,()=>{
    glow(c,contact,y,size*1.26,blue,.85);
    for(let j=0;j<3;j++){
     const r=size*(.76+j*.12-.14*sin(PI*p));
     ring(c,contact,y,r,.37,j===1?ivory:sky,3.6-j*.7,PI*.5);
     sweep(c,contact,y,r,.37,PI*.5,j*2.09+p*3,1.82,16,sky);
    }
    if(age>=0){
     const px=contact+dir*276*p,py=y-197*p;
     glint(c,px,py,138,9,-dir*.63,rose,1-p);
     star(c,px,py,68,red,1-p);
     shock(c,contact,y,p,size*1.67,sky,.83);
     burst(c,contact,y,age,119,sky);
    }
   });
   return;
  }
  for(const [i,[offset]] of kuonCuts.entries()){
   const live=age-offset;
   if(live< -42||live>178)continue;
   const a=envelope(live,-42,0,27,176),p=part(live,-42,159);
   const slope=dir*[-.91,.83,-.09][i];
   const r=size*(i===2?1.49:1.13);
   const dx=cos(slope)*r,dy=sin(slope)*r;
   glint(c,x,y,r*2.52,(i===2?32:22)*(1-p),slope,red,a);
   glint(c,x,y,r*2.12,6.7,slope,ivory,a);
   const z=out(p)*2-1;
   star(c,x+dx*z,y+dy*z,65,rose,a,slope);
   sweep(c,x,y,r,.46,slope,1.2+p*3.4,3.92,19,red,a);
   if(live>=0)sparks(c,x,y,part(live,0,182),r*1.23,i===2?gold:rose,16,19*i);
  }
  if(age>=0){
   burst(c,x,y,age,117,rose);
   shock(c,x,y,(age-kuonCuts[2][0])/173,size*1.5,rose,.77);
  }
 }
 // Hades punishes a power once, even when Apollo repeats it. This is a
 // reaction on the player's clock and never consumes an enemy turn.
 function judgment(root,events,flight){
  const idx=events.findIndex(e=>e[2]==='strength'&&e[1]==='冥王の裁き');
  if(idx<0||!motion)return;
  const foe=main.querySelector('#unit0 .sprite'),hero=(root===main?main.querySelector('#unit-1'):root)?.querySelector('.sprite');
  const stage=main.querySelector('.battle');
  if(!foe||!hero||!stage)return;
  const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
  const hit=events.slice(idx+1).find(e=>e[0]===-1&&(e[2]==='hit'||e[1]==='ブロック'));
  const sound=events.slice(idx+1).find(e=>e[2]==='sfx'&&['kuonCuts','block'].includes(e[1]));
  // Let the summoning title recede. Otherwise the first cut and the
  // twelve-relic seal both occupy the hero's silhouette on small screens.
  const release=!reduced&&flight?.card?.jeff?flight.card.ms-78:0;
  const at=max(reduced?101:381,flight?.card?.cutMs+103||0,(flight?.impact||0)+38,release);
  const delays=flight?.delays||new Map();
  delays.set(events[idx],max(0,at-314));
  if(hit)delays.set(hit,at);
  if(sound)delays.set(sound,at);
  const ms=at+(reduced?135:332);
  const scene=layer(stage,'kuonAnswer');
  if(!scene)return {ms,delays};
  const {box,c,canvas,h}=scene;
  const target=point(hero,box),source=point(foe,box);
  const art=reduced?{}:load([weapons[12]]);
  const start=performance.now(),rate=effectSpeed();
  const guard=sound?.[1]==='block'||hit?.[2]==='shield';
  function frame(now){
   const age=(now-start)*rate-at;
   if(age>=ms-at||!motion||!canvas.isConnected)return canvas.remove();
   c.clearRect(0,0,1280,h);
   counter(c,art,target,source,age,guard,reduced);
   requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);
  return {ms,delays};
 }
 return {plan,strikes,sound,make,artNames,draw,plate,fighter,start,counter,judgment};
})();

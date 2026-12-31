'use strict';
// The boiler, weapon and return spring use a single clock. A move can have
// several contacts (area damage), but it never creates a new game event.
const steamFX=(()=>{
 const base=id=>(id||'').replace(/\+$/,'');
 const weapons={
  stFuneral:'rocket',stRose:'drill',stLast:'cannon',
  stNeedle:'minigun',stHail:'minigun',stChamber:'minigun',stTurret:'minigun',stMagazine:'minigun',
  stFist:'hook',stThruster:'hook',stBit:'auger',stBore:'auger',
  stMortar:'shell',stBattery:'shell',stWaltz:'shell',
  stPiston:'pile',stPiercer:'pile',stAnchor:'pile',stMaul:'hammer',stMeteor:'hammer',stEnd:'hammer'
 };
 const weaponNames={rocket:'ロケットパンチ',hook:'ロケットパンチ',drill:'ドリル',auger:'ドリル',
  cannon:'キャノン砲',shell:'キャノン砲',minigun:'ミニガン',pile:'パイルバンカー',hammer:'巨大ハンマー'};
 const weaponName=id=>weaponNames[weapons[base(id)]];
 const names={rocket:'葬送機関',drill:'錆びた薔薇',cannon:'最後のひと息'};
 const stages={
  rocket:[1500,710],drill:[1510,950],cannon:[1840,1020],
  pile:[880,486],hammer:[1140,667],shell:[668,370],
  hook:[515,235],auger:[510,260],dive:[500,219],bolt:[395,188],piston:[436,195]
 };
 const reduced=()=>typeof matchMedia==='function'&&matchMedia('(prefers-reduced-motion: reduce)').matches;
 const isEvent=ev=>typeof ev[2]==='string'&&ev[2].startsWith('steam')||ev[2]==='strength'&&ev[3]?.steam===true;
 function opening(events,target,quiet=reduced()){
  if(!events.some(e=>e[2]==='steamBury'||e[2]==='steamCard'&&e[3]?.why!=='channel'))return null;
  return plan(events,null,target,quiet,{opening:true});
 }
 // A batch keeps its physical copies in draw order until a different action
 // interrupts it. Only a batch with a burial needs a card flight.
 function plan(events,id,target,quiet=reduced(),{opening=false,ally=false}={}){
  const groups=[{events:[],id}],moves=[],marks=[],burials=[],reuses=[],reuseBlocks=[],delays=new Map();
  let source=id,summoned=false,batch=null;
  for(const e of events){
   const [,,kind,info]=e;
   if(!isEvent(e)){groups.at(-1).events.push(e);continue}
   if(kind==='steamMill'){(batch??={ids:[]}).ids.push(e[1]);continue}
   if(kind==='steamBury'){
    source=null;
    groups.push({event:e,events:[],mill:batch&&!batch.started?batch.ids:null,repeat:batch?.started});
    if(batch)batch.started=true;
    continue;
   }
   batch=null;
   if(kind==='steamCard'||kind==='steamFlash'||kind==='steamPower'){source=info.id;summoned=info.why==='channel'}
   groups.push({event:e,events:[],id:source,summoned});
  }
  const bullets=new Map();
  const n=events.filter(e=>e[2]==='steamCard').length;
  const beat=n>7?190:n>4?255:340;
  let at=0,impact=0;
  for(const g of groups){
   const type=g.event?.[2],info=g.event?.[3],key=base(g.id);
   const hits=g.events.filter(e=>e[0]>=0&&e[2]==='hit'&&e[4]!=='lightning');
   const hand=!g.event,channel=type==='steamCard'&&info.why==='channel',flash=type==='steamFlash';
   const mira=type==='steamHit',grave=type==='steamCard';
   const reuse=grave&&!channel,start=at;
   let mode,span=hand?0:type==='strength'?76:beat,lead=hand?0:Math.min(span,50);
   if(type==='steamBury'){
    const ui=typeof module!=='undefined'?require('../ui/elias'):eliasUI;
    if(g.repeat)at=burials.at(-1).next;
    if(g.mill){
     const move=ui.triggerFrame([-1,'','elMill',g.mill,0,0],at);
     burials.push(move);at=move.next;
    }
    const gain=info.block||0;
    const result=info.block!=null?'＋'+gain+'ブロック':info.down?'脱力'+info.down:'脱力 無効';
    const frame=ui.triggerFrame([-1,info.id,'burial',result,0,gain],at);
    burials.push(frame);span=frame.life;lead=frame.impact-at;
   }else if(mira){
    if(info.auto)mode='dive';
    else if(key==='stFuneral')mode=g.summoned?'rocket':'hook';
    else if(key==='stPulse'||key==='stEngine')mode='hook';
    else mode='piston';
   }else if(hits.length&&(hand||grave||flash||type==='steamPower')&&key.startsWith('st')){
    mode=weapons[key]||({stBell:'piston',stCinder:'piston'})[key]||'bolt';
    if(grave&&!channel)mode=mode==='drill'?'auger':mode==='rocket'?'hook':mode;
   }
   const readTime=reuse?Math.max(700,900-(info.count-1)*54):0;
   if(reuse){
    // The card comes up before its weapon makes contact. It owns its entire
    // reading interval, even when another effect interrupts the chain.
    span=readTime;lead=Math.round(span*.245);
    reuses.push({ev:g.event,delay:at,life:span,impact:at+lead,mode});
   }
   const prelude=!ally&&names[mode]?360:0;
   if(mode){
    // The illustration clears before the joints extend. Rapid automatic
    // repeats go straight to the weapon, without another pause.
    at+=prelude;
    let shots,interval;
    if(mode==='minigun'){
     shots=hits.filter(e=>e[4]==='steamBullet');
     if(!shots.length)shots=hits; // recordings preceding the individual hit tags
     interval=reuse?55:62;
     lead=reuse?192:254;
     span=lead+(shots.length-1)*interval+(reuse?145:202);
    }else if(reuse&&mode==='pile')[span,lead]=[602,329];
    else if(reuse&&mode==='hammer')[span,lead]=[672,393];
    else [span,lead]=stages[mode];
    if(reuse)at+=Math.max(0,readTime-span);
    const targets=[...new Set((shots||hits).map(e=>e[0]))];
    if(!targets.length)targets.push(info?.target??target??0);
    const move={mode,at,prelude,span,lead,targets,id:g.id,count:info?.count||0};
    if(shots){
     const sum=quiet?shots.reduce((sum,h)=>sum+h[3],0):null;
     move.contacts=shots.map((ev,index)=>{
      const time=at+lead+index*interval;
      bullets.set(ev,{time,index,total:shots.length,sum});
      return time;
     });
    }
    moves.push(move);
    impact=Math.max(impact,move.contacts?.at(-1)??at+lead);
   }
   if(g.event)marks.push({event:g.event,at:reuse?start:at+(prelude?170:0),span:reuse?readTime:prelude?520:span,info,mode});
   // Publish contact times before sound, enemy recoil and defeat are scheduled.
   const contact=quiet?0:at+lead;
   // A shield label can summarize the entire hand play, including a burial.
   // Stage only the block granted directly by a separate reuse here.
   if(grave&&g.events.some(e=>e[2]==='sfx'&&e[1]==='block')){
    const shield=g.events.find(e=>e[0]===-1&&e[2]==='shield'&&/^\+\d+$/.test(e[1]));
    if(shield)reuseBlocks.push({at:contact,n:Number(shield[1])});
   }
   if(g.event)delays.set(g.event,contact);
   for(const e of g.events)if((g.event||mode)&&['hit','shield','weak','down','strength','sfx'].includes(e[2])){
    delays.set(e,quiet?0:bullets.get(e)?.time??contact);
   }
   at+=span;
  }
  if(!marks.length&&!moves.length)return null;
  // A conclusion belongs to the last actual chain. Flashback spends the
  // record but must never replay the counter or grant another follow-up.
  const last=reuses.at(-1)?.ev[3];
  const finish=last?.count>=2&&!quiet?{count:last.count,at:at-86,span:450}:null;
  const ms=quiet?0:finish?finish.at+finish.span:at+(marks.length&&marks.at(-1).event[2]!=='steamBury'?80:0);
  return {arsenal:{moves,marks,burials,reuses,reuseBlocks,bullets,finish,ms,quiet,opening},impact:quiet?0:impact,delays,hits:[],lances:new Set()};
 }
 // Coordinates below are the source pixels of the WebP sheets.
 const art=['steam/action.webp','steam/arsenal.webp'];
 const arms='steam/chain-gear.webp',ram='steam/pile-bunker.webp';
 const cuts={
  rocket:{file:'steam/overdrive.webp',eye:[.422,.27],crop:.40},
  drill:{file:'steam/cut-drill.webp',eye:[.247,.307],crop:.409},
  cannon:{file:'steam/cut-cannon.webp',eye:[.325,.337],crop:.444}
 };
 function sheets(ids){
  const modes=new Set(ids.map(id=>weapons[base(id)]).filter(Boolean));
  const files=[...art];
  if(modes.has('minigun')||modes.has('hammer'))files.push(arms);
  if(modes.has('pile'))files.push(ram);
  return files.concat([...modes].filter(mode=>cuts[mode]).map(mode=>cuts[mode].file));
 }
 const bodies={
  cock:[4,45,567,533,311,313,435,100],
  dash:[580,53,654,515,973,242,1163,212],
  brace:[0,680,634,542,295,856,474,815],
  dive:[554,615,696,570,970,814,1208,910]
 };
 const parts={fist:[82,38,1056,390],bit:[66,440,1116,368],gun:[35,810,1185,393]};
 const pi=Math.PI,tau=2*pi,cos=Math.cos,sin=Math.sin;
 const red='#ff3958',rose='#ff3776',teal='#21ffd6',gold='#ffae43',ivory='#fff5c8';
 const lerp=(a,b,t)=>a+(b-a)*t;
 const clamp=(x,a=0,b=1)=>Math.max(a,Math.min(b,x));
 const ramp=(x,a,b)=>clamp((x-a)/(b-a));
 const ease=t=>1-(1-t)**3;
 const smooth=t=>t*t*(3-2*t);
 const pulse=(t,a,b,d,e)=>ramp(t,a,b)*ramp(t,e,d);
 // Only the fixed particle index enters this function. Cache its value
 // across frames without consuming the battle's random sequence.
 const particleSeeds=[];
 const hash=i=>particleSeeds[i]??=((sin(i*311.7+17)*43758.54)%1+1)%1;
 const mix=(a,b,t)=>({x:lerp(a.x,b.x,t),y:lerp(a.y,b.y,t)});
 const dir=(a,b)=>Math.atan2(b.y-a.y,b.x-a.x);
 const dist=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y);
 const along=(p,r,a=0)=>({x:p.x+cos(a)*r,y:p.y+sin(a)*r});
 const arc=(p,q,t,lift)=>({x:lerp(p.x,q.x,t),y:lerp(p.y,q.y,t)-lift*4*t*(1-t)});
 // Lay out the fixed teeth and the inner dial once in their 100-unit
 // coordinate system. Only the two races rotate relative to each other.
 let dialPaths;
 function makeDial(){
  const teeth=new Path2D(),brass=new Path2D(),marks=new Path2D();
  const tooth=new Path2D('M88 -7L100 -5 100 5 88 7Z');
  const mark=new Path2D('M63 0H84');
  for(let i=0;i<24;i++){
   const angle=new DOMMatrix().rotate((i+1)*15);
   (i%3?teeth:brass).addPath(tooth,angle);
   if(i%3===0)marks.addPath(mark,angle);
  }
  const outer=new Path2D(),inner=new Path2D(),arrows=new Path2D();
  const arrow=new Path2D('M46 0L61 -5 60 5Z');
  for(let i=1;i<=4;i++){
   const a=i*pi/2;
   outer.moveTo(77*cos(a+.12),77*sin(a+.12));outer.arc(0,0,77,a+.12,a+1.17);
   inner.moveTo(69*cos(a+.34),69*sin(a+.34));inner.arc(0,0,69,a+.34,a+1.28);
   arrows.addPath(arrow,new DOMMatrix().rotate(i*90));
  }
  return {teeth,brass,marks,outer,inner,arrows};
 }
 function renderer(c,images,home,w,h,cinema=false){
  const [poses,gear]=art.map(file=>images.get(file));
  // Keep weapon space even against the front row of a three-enemy formation.
  const H=Math.min(home.height*.93,w*.305),ground=home.y+home.height*.48;
  const center=ground-H*.5,origin={x:home.x,y:center};
  const tall=h>w;
  function at(p,angle=0,alpha=1){
   c.save();c.translate(p.x,p.y);c.rotate(angle);c.globalAlpha*=clamp(alpha);
  }
  function polygon(points,fill,stroke,width){
   c.beginPath();c.moveTo(points[0],points[1]);
   for(let k=2;k<points.length;k+=2)c.lineTo(points[k],points[k+1]);
   c.closePath();
   if(fill){c.fillStyle=fill;c.fill()}
   if(stroke){c.lineWidth=width;c.strokeStyle=stroke;c.stroke()}
  }
  function line(x,y,X,Y,color,width){
   c.strokeStyle=color;c.lineWidth=width;c.beginPath();c.moveTo(x,y);c.lineTo(X,Y);c.stroke();
  }
  function ring(r,color,width,start=0,end=tau){
   if(r<=0)return;
   c.strokeStyle=color;c.lineWidth=width;
   c.beginPath();c.arc(0,0,r,start,end);c.stroke();
  }
  // A unit gradient can be placed at any radius in the current transform.
  const lights=new Map(),plumes=new Map();
  function glow(p,r,color,alpha=1,fat=1){
   if(alpha<=0||r<=0)return;
   at(p,0,alpha);c.scale(r,r*fat);c.globalCompositeOperation='lighter';
   let g=lights.get(color);
   if(!g){
    g=c.createRadialGradient(0,0,0,0,0,1);
    g.addColorStop(0,'#fff2cc');g.addColorStop(.17,color+'db');
    g.addColorStop(.52,color+'48');g.addColorStop(1,color+'00');
    lights.set(color,g);
   }
   c.fillStyle=g;c.fillRect(-1,-1,2,2);c.restore();
  }
  function glint(p,r,color,alpha,angle=-.24){
   if(alpha<=0)return;
   at(p,angle,alpha);c.globalCompositeOperation='lighter';
   for(let i=0;i<2;i++){
    polygon([-r,0,-.09*r,-.043*r,0,-.11*r,.09*r,-.043*r,r,0,.09*r,.043*r,0,.11*r,-.09*r,.043*r],color);
    c.rotate(pi/2);r*=.68;
   }
   c.restore();
  }
  // Teeth, brass register marks and independently turning inner race.
  function dial(p,r,t,color,alpha=1,tilt=1){
   if(alpha<=.005||r<=0)return;
   const paths=dialPaths??=makeDial();
   at(p,0,alpha);c.scale(tilt,1);c.rotate(t);
   const s=r/100;c.scale(s,s);
   ring(94,'#411d19',7);ring(96,gold,2.6);ring(89,ivory,1);
   c.fillStyle='#d98637';c.fill(paths.teeth);
   c.fillStyle='#ffe5a5';c.fill(paths.brass);
   c.lineWidth=3.5;c.strokeStyle=color;c.stroke(paths.marks);
   c.rotate(-2.4*t);c.globalCompositeOperation='lighter';
   c.lineWidth=3.7;c.stroke(paths.outer);
   c.lineWidth=1.3;c.strokeStyle=ivory;c.stroke(paths.inner);
   c.fillStyle=ivory;c.fill(paths.arrows);
   c.restore();
  }
  function shock(p,r,t,color,tilt=.42){
   if(t<=0||t>=1)return;
   at(p,-.16,1-t*t);c.globalCompositeOperation='lighter';c.scale(tilt,1);
   ring(r*ease(t),color,r*(.09*(1-t)+.008));
   ring(r*ease(t)*.87,ivory,r*.014);c.restore();
  }
  function steam(p,t,angle,size=1,color='#bbefe4',count=14){
   if(t<=0||t>=1.4)return;
   at(p,angle);c.globalCompositeOperation='screen';
   let g=plumes.get(color);
   if(!g){
    g=c.createRadialGradient(0,0,0,0,0,1);
    g.addColorStop(0,'#ffffff');g.addColorStop(.4,color+'b0');g.addColorStop(1,color+'00');
    plumes.set(color,g);
   }
   c.fillStyle=g;
   for(let i=0;i<count;i++){
    const f=(t-hash(i)*.38)*1.06;
    if(f<=0||f>=1)continue;
    const r=(.015+.085*f)*H*size*(.76+.74*hash(i+7));
    const x=f*size*H*(.21+.67*hash(i+51)),y=(hash(i+32)-.5)*f*H*size*.4;
    c.save();c.globalAlpha*=.68*(1-f);
    c.translate(x,y);c.scale(r,r);
    c.fillRect(-1,-1,2,2);c.restore();
   }
   c.restore();
  }
  function burst(p,t,color,scale=1,petals=false){
   if(t<0||t>=1)return;
   const r=H*scale;
   glow(p,r*(.22+.35*ease(t)),color,(1-t)**2);
   glint(p,r*.64,ivory,clamp(1-t*2.4),-.37);
   const split=petals?rose:color;
   // A short, asymmetric fracture radiates out before the brass fragments.
   if(t<.53){
    at(p,-.24,(1-t/.53)*.92);c.globalCompositeOperation='lighter';
    for(let k=0;k<9;k++){
     c.rotate(tau/9);
     const len=r*(.12+.42*hash(k+60))*ease(t*1.86);
     polygon([0,0,len*.32,-r*.044,len*.61,0,len*.69,-r*.043,len,-r*.028,
      len*.68,-r*.019,len*.58,r*.016,len*.34,-r*.022],k%2?split:ivory);
    }
    c.restore();
   }
   shock(p,r*.43,t*1.38,color,petals?.92:.69);
   if(scale>.8){
    at(p,.26+t*2,(1-t)**1.35);
    c.scale(.84,1);
    for(let j=0;j<4;j++){
     c.rotate(pi*.5);
     ring(r*.56*ease(t),petals?rose:gold,r*.021*(1-t),.12,1.18);
     ring(r*.59*ease(t),ivory,r*.007*(1-t),.56,1.47);
    }
    c.restore();
   }
   at(p,.04);c.globalCompositeOperation='lighter';
   for(let i=0;i<32;i++){
    const f=(t-hash(i+38)*.17)*1.24;
    if(f<0||f>=1)continue;
    const a=hash(i+174)*tau,len=(.2+.65*hash(i+2))*r;
    c.save();c.globalAlpha*=1-f*f;c.translate(0,r*f*f*.39);c.rotate(a);
    const x=len*ease(f),s=r*(.0026+.012*hash(i+3))*(1-f);
    polygon([x-len*(.09+.41*(1-f)),0,x,-s,x+s*2,0,x,s],i%3===0?color:i%2?gold:ivory);
    c.restore();
   }
   c.restore();
   if(petals)for(let j=0;j<15;j++){
    const a=hash(37+j)*tau,d=r*(.17+.59*hash(j+4))*ease(t);
    const pt=along(p,d,a);pt.y+=r*t*t*.55;
    at(pt,j+t*5,(1-t)**.5);const size=r*(.019+.044*hash(j+3));c.scale(size,size*cos(j+9*t));
    c.beginPath();c.moveTo(-1,0);c.bezierCurveTo(-.43,-1.1,.2,-.5,1,0);c.bezierCurveTo(.38,.87,-.74,.78,-1,0);
    c.fillStyle=j%3?'#be1138':'#fc6781';c.fill();line(-.9,0,.7,-.16,'#ffa69b',.1);c.restore();
   }
  }
  function body(kind,p,size,angle=0,alpha=1,heat=0){
   const [sx,sy,sw,sh,hx,hy,mx,my]=bodies[kind],s=size/sh;
   const point=(x,y)=>{
    const u=(x-sx-sw*.5)*s,v=(y-sy-sh*.5)*s;
    return {x:p.x+u*cos(angle)-v*sin(angle),y:p.y+u*sin(angle)+v*cos(angle)};
   };
   const socket=point(mx,my),heart=point(hx,hy);
   if(alpha>.001&&poses.naturalWidth){
    at(p,angle,alpha);c.scale(s,s);c.translate(-sw*.5,-sh*.5);
    // The two lower silhouettes interlock in the atlas at the heel.
    if(kind==='dive'||kind==='brace'){
     if(kind==='dive')polygon([0,0,sw,0,sw,sh,99,sh,99,463,0,419]);
     else polygon([0,0,536,0,536,360,sw,414,sw,sh,0,sh]);
     c.clip();
    }
    c.drawImage(poses,sx,sy,sw,sh,0,0,sw,sh);c.restore();
    if(heat){
     glow(heart,H*(.12+heat*.11),red,.65*heat*alpha);
     glint(heart,H*.21,ivory,heat*.82*alpha);
    }
   }
   return {socket,heart};
  }
  function part(kind,x,y,width,start=0,end=1){
   if(!gear.naturalWidth)return;
   const [sx,sy,sw,sh]=parts[kind],height=width*sh/sw;
   c.drawImage(gear,sx+sw*start,sy,sw*(end-start),sh,x+width*start,y-height*(kind==='gun'?.574:.502),width*(end-start),height);
  }
  // A line of engraved speed streaks, with no random jitter between frames.
  function streaks(t,p,angle,alpha,color){
   if(alpha<=0)return;
   at(p,angle,alpha);c.globalCompositeOperation='lighter';
   for(let i=0;i<35;i++){
    const x=((hash(i)+t*(1+hash(i+79)))%1-.7)*w,y=(hash(i+81)-.5)*H*1.29;
    const length=w*(.03+hash(i+80)*.27);
    polygon([x-length,y,x,y-H*.004,x+length*.12,y],i%4?color+'8a':ivory);
   }
   c.restore();
  }

  let faceShade,goldLeaf,backdrop;
  const labelWidths=new Map();
  function intro(m,t,color){
   const {file,eye,crop}=cuts[m.mode],cut=images.get(file);
   const end=m.mode==='cannon'?615:515;
   if(t<0||t>=end||!cut?.naturalWidth)return;
   const p=t/end,open=ease(ramp(p,0,.18)),close=smooth(ramp(p,.68,1));
   const height=Math.min(w*(tall?.41:.238),H*1.48);
   const cy=tall?center-H*.65:center-H*.17;
   const slope=(m.mode==='drill'?.083:-.052)*w;
   const x=w*(open-1-close*.16),y=cy-height*.5;
   c.save();c.globalAlpha*=1-close*.84;
   c.translate(x,lerp(-H*.11,0,open));c.transform(1,slope/w,0,1,0,-slope*.5);
   const lip=height*(1-close)*.5;
   polygon([0,cy-lip,w,cy-lip,w,cy+lip,0,cy+lip],'#201315');
   c.save();c.clip();
   const scale=w/cut.naturalWidth*(1.105-.07*p);
   const face=cy-(tall?.485:crop)*cut.naturalHeight*scale;
   const sx=w*(p*.05-.07);
   c.drawImage(cut,sx,face,cut.naturalWidth*scale,cut.naturalHeight*scale);
   if(!faceShade){
    faceShade=c.createLinearGradient(0,0,w*.53,0);
    faceShade.addColorStop(0,'#11080dfa');faceShade.addColorStop(.49,'#1f101285');faceShade.addColorStop(1,'#280b0b00');
   }
   c.fillStyle=faceShade;c.fillRect(0,y,w,height);
   streaks(p*.95,{x:w*.65,y:cy},0,.38,color);
   glint({x:sx+cut.naturalWidth*scale*eye[0],y:face+cut.naturalHeight*scale*eye[1]},
    H*.36,color,pulse(p,.1,.29,.39,.69),.06);
   c.restore();
   for(const s of [-1,1]){
    const v=cy+s*lip;
    line(0,v,w,v,'#200f0c',H*.035);line(0,v,w,v,gold,H*.016);
    line(0,v-s*H*.027,w,v-s*H*.027,ivory,H*.004);
    line(0,v+s*H*.015,w,v+s*H*.015,color,H*.005);
    glint({x:w*(s>0?open*.27+p*.68:1-p),y:v},H*.45,ivory,1-close);
   }
   c.translate(w*(.041-.13*(1-open)+.03*p),cy+height*.177);
   c.globalAlpha*=pulse(p,.06,.23,.71,.94);
   const font=Math.min(w*(tall?.066:.045),height*.243);
   const title=names[m.mode]+(m.id?.endsWith('+')?'＋':'');
   const tag={rocket:'01   ROCKET PUNCH',drill:'02   ROSE DRILL',cannon:'03   STEAM CANNON'}[m.mode];
   c.font='900 '+font+'px "Yu Mincho","Hiragino Mincho ProN",serif';
   c.lineJoin='round';c.lineWidth=font*.135;c.strokeStyle='#180e11';
   c.strokeText(title,0,0);
   if(!goldLeaf){
    goldLeaf=c.createLinearGradient(0,-font,0,.08*font);
    goldLeaf.addColorStop(0,'#fff7d5');goldLeaf.addColorStop(.45,'#fffef6');goldLeaf.addColorStop(1,'#f5bc70');
   }
   c.fillStyle=goldLeaf;c.fillText(title,0,0);
   c.font='bold '+font*(tall?.384:.325)+'px Georgia,serif';
   if(!labelWidths.has(tag))labelWidths.set(tag,c.measureText(tag).width);
   const bar=labelWidths.get(tag);
   polygon([0,.22*font,bar+.84*font,.22*font,bar+.61*font,.77*font,0,.77*font],'#140e16ee');
   line(0,.22*font,bar+.84*font,.22*font,color,font*.04);
   c.fillStyle='#fff0c6';c.fillText(tag,.19*font,.626*font);
   c.restore();
  }
  function shade(t,duration,color){
   const f=pulse(t,0,175,duration-440,duration-30);
   const a=tall?H*1.52:H*.74,b=H*.6;
   if(!backdrop){
    backdrop=c.createLinearGradient(0,center-a,0,center+b);
    backdrop.addColorStop(0,'#06041200');backdrop.addColorStop(.19,'#0a05168a');
    backdrop.addColorStop(.72,'#08041361');backdrop.addColorStop(1,'#0a031000');
   }
   c.save();c.globalAlpha=f;c.fillStyle=backdrop;c.fillRect(0,center-a,w,a+b);c.restore();
   glow(origin,H*.7,color,.18*f,.77);
  }
  function trails(kind,start,end,p,jump,size,angle,alpha){
   for(let k=3;k>0;k--){
    const q=p-k*.075;
    if(q>0&&q<1)body(kind,arc(start,end,q,jump),size,angle,alpha*(4-k)*.078);
   }
  }
  function afterburn(p,angle,width,t,strength){
   if(strength<=0)return;
   at(p,angle,strength);
   const r=width/100;c.scale(r,r);c.globalCompositeOperation='lighter';
   for(const s of [-8,0,8]){
    const x=4,y=s+1.7,d=(s?54:84)*(1+.19*sin(.093*t+2*s));
    polygon([x,y-3.9,-d*.32,y-4.3,-d,y,-d*.31,y+4.3,x,y+3.8],red);
    polygon([x,y-3,-d*.83,y,x,y+3],gold);
    polygon([x,y-2.5,-d*.5,y,x,y+2],ivory);
   }
   c.restore();
   glow(p,width*.28,gold,.75*strength,.61);
  }
  function cable(a,b,dip,alpha){
   at(a,0,alpha);
   const x=b.x-a.x,y=b.y-a.y;
   for(const [tone,width] of [['#211320',.032],[gold,.021],['#782636',.013],[ivory,.004]]){
    c.beginPath();c.lineWidth=H*width;c.strokeStyle=tone;
    c.moveTo(0,0);c.quadraticCurveTo(x*.5,y*.5+dip,x,y);c.stroke();
   }
   c.restore();
  }

  function rocket(m,targets,t){
   const full=m.mode==='rocket',time=full?t:t*(1500/515);
   const aim=targets[0],gap=aim.x-home.x;
   const recoil=pulse(time,353,408,454,768);
   const slide=ease(ramp(time,183,369)),rest=smooth(ramp(time,1150,1492));
   const size=H*(.93+.04*slide);
   const pos={x:home.x+H*(-.26+.14*slide-.115*recoil+.14*rest),
    y:ground-size*.5+H*(.03*recoil-.052*sin(pi*slide))};
   const q=time<236||time>1325;
   if(q){
    const raised={x:lerp(pos.x,home.x,rest),y:pos.y+H*.042*sin(pi*time/246)};
    const {socket}=body('cock',raised,H*.96,-.09+.18*slide,1,.9);
    glow(socket,H*.245,gold,pulse(time,0,101,155,235));
    steam(socket,ramp(time,0,253),-2,.64);
   }else{
    const mount=body('dash',pos,size,.053*recoil,0).socket;
    const width=clamp(gap*.57,H*.65,H*1.08);
    const lift=H*.23;
    const back=smooth(ramp(time,904,1272));
    const travel=ramp(time,347,710)**1.65;
    const kick=pulse(time,710,740,790,889);
    const toward=along(mount,-.092*width),split=targets.length>1;
    const tip=along(toward,width);
    // Mirrored jets blossom from the same socket on an area strike.
    const path=(foe,index,f)=>{
     const end={x:foe.x+H*(.023+.034*kick),y:foe.y};
     const up=lift*(index===0?1:index%2?-.83:1.54);
     const b=arc(tip,end,f,up);
     const p=arc(b,tip,back,-up*.68);
     const angle=(m.angle??(Math.atan2(end.y-tip.y,Math.max(H*.42,end.x-tip.x))+Math.atan2((2*f-1)*up*2,Math.max(H*.6,end.x-tip.x))))*f*(1-back);
     return {rear:along(p,-width,clamp(angle,-.48,.38)),p,angle:clamp(angle,-.48,.38)};
    };
    streaks(time*.0017,aim,-.08,pulse(time,344,435,730,905)*.78,gold);
    steam(mount,(time-337)/462,pi-.32,1.19);
    steam(pos,(time-352)/452,pi*.96,.86);
    body('dash',pos,size,.053*recoil,1,.87);
    targets.forEach((foe,j)=>{
     const {rear,p,angle}=path(foe,j,travel);
     const alpha=j?pulse(time,373,549,784,972)*.82:1;
     if(!alpha)return;
     if(!j)cable(mount,rear,H*(.06+.32*back),pulse(time,358,492,1120,1258));
     if(travel>.04&&!back&&time<768){
      for(let k=3;k>0;k--){
       const echo=path(foe,j,clamp(travel-.094*k));
       at(echo.rear,echo.angle,alpha*.079*(4-k));
       part('fist',0,0,width);c.restore();
      }
     }
     at(rear,angle,alpha);part('fist',0,0,width);c.restore();
     if(j&&split)glow(p,width*.48,red,.24*alpha);
     afterburn(rear,angle,width,m.exhaustAt??time,alpha*(m.exhaust??pulse(time,298,354,678,826)));
     glint(along(rear,width*.79,angle),H*.12,ivory,alpha*pulse(time,314,420,681,763));
     shock(mount,H*.42,ramp(time,346,625),red,.32);
    });
    steam(mount,(time-1229)/320,-1.34,.74);
   }
   const hit=full?m.lead:235;
   targets.forEach(p=>{
    if(full)dial(p,H*lerp(.51,.28,smooth(ramp(time,320,683))),time*.004,gold,pulse(time,298,446,633,711)*.82);
    if(!m.counterstroke)burst(p,(t-hit)/(full?548:268),red,full?1.19:.7);
   });
  }
  function petals(p,r,angle,open,t){
   at(p,angle);c.scale(r,r);
   for(let j=0;j<7;j++){
    const a=t*.016+j*tau/7;
    c.save();c.translate(0,.23*cos(a));c.rotate(open*.99*cos(a));
    c.scale(.6+.31*open,.35+.42*Math.abs(sin(a)));
    c.beginPath();c.moveTo(0,0);c.bezierCurveTo(.17,-.44,.67,-.3,1,-.12);
    c.bezierCurveTo(.64,.045,.75,.38,0,0);
    c.fillStyle=sin(a)>0?'#c72a47':'#821331';c.fill();
    c.strokeStyle='#ffcd83';c.lineWidth=.021;c.stroke();c.restore();
   }
   c.restore();
  }
  function drillBit(socket,angle,width,t,open){
   const r=width*.256;
   petals(along(socket,width*.18,angle),r*1.45,angle,open,t);
   at(socket,angle);
   part('bit',-width*.053,0,width);
   // A traveling highlight on a tapered shaft. Each turn narrows at the tip.
   c.save();c.translate(width*.213,0);c.scale(width*.73,width*.113);
   polygon([0,-.71,.14,-.94,.26,-.91,.99,.013,.26,.98,.14,1,0,.78]);c.clip();
   const phase=(t*.0057)%1;c.globalCompositeOperation='lighter';
   for(let k=-1;k<6;k++){
    const x=(k+phase)/5;
    const v=.36+.64*(1-clamp(x));
    c.beginPath();c.moveTo(x-.086*v,1);c.bezierCurveTo(x-.029*v,.78,x+.008*v,-.75,x+.103*v,-1);
    c.strokeStyle='#ff9c43b0';c.lineWidth=.059;c.stroke();
    c.lineWidth=.012;c.strokeStyle=ivory;c.stroke();
   }
   c.restore();c.restore();
   glint(along(socket,width*(.36+.51*phase),angle),H*.12,ivory,.78*open);
  }

  function drill(m,targets,t){
   const full=m.mode==='drill',time=full?t:t*1510/m.span;
   const aim=targets[0],size=H*.91;
   const advance=smooth(ramp(time,488,742)),reset=smooth(ramp(time,1105,1442));
   const open=ease(ramp(time,239,504))*(1-smooth(ramp(time,1124,1383)));
   const kick=pulse(time,904,965,1020,1109);
   const grinding=pulse(time,705,743,930,965);
   const tilt=.147-.102*reset-.12*(1-advance);
   const origin={x:home.x-H*clamp(.28+.13*sin(pi*advance),0,home.x/H*.46),y:ground-size*.5};
   const width=clamp((aim.x-origin.x)*.506,H*.52,H*1.03);
   if(time<239||time>1388){
    const f=time<239?ramp(time,0,240):ramp(time,1510,1388);
    body('cock',mix({x:home.x,y:ground-H*.5},origin,f),H*.98,-.11*f,1,f*.95);
   }else{
    const mount=body('dash',{x:0,y:0},size,.066,0).socket;
    const tip=along(aim,width*(-.926+.123*kick),tilt);
    const dest={x:tip.x-mount.x+grinding*H*.013*sin(time*.17),y:tip.y-mount.y};
    const move=advance*(1-reset);
    const p=arc(origin,dest,move,H*(reset?.21:.32));
    streaks(time*.0018,p,.067,pulse(time,472,544,960,1144)*.59,rose);
    trails('dash',origin,dest,move,H*.32,size,.066,1-grinding);
    steam(origin,(time-467)/414,pi-.27,.92);
    if(full)dial(aim,H*(.49-.215*advance),-time*.005,rose,pulse(time,281,443,619,730)*.68);
    const {socket}=body('dash',p,size,.066,1,.77+kick*.23);
    const axis=tilt-.185*(1-advance)+.056*sin(advance*pi)-.15*reset;
    const w=width*(.39+.61*open);
    // Feed the spindle forward out of the locking collar.
    drillBit(socket,axis,w,time,open);
    for(let j=0;j<4;j++){
     const f=(time*.0035+j*.25)%1;
     const q=along(socket,(.27+f*.69)*w,axis);
     at(q,axis-.23,(1-f)*open*.85);c.scale(.34,1);
     ring(w*(.27-.165*f),j%2?ivory:rose,w*.015,time*.019+j,time*.019+4.24+j);c.restore();
    }
    const point=along(socket,w*.946,axis);
    glow(point,H*.17,rose,.39+.41*grinding);
    if(grinding>0){
     glow(aim,H*(.12+.07*absWave(time)),gold,grinding);
     for(let j=0;j<3;j++){
      const f=(time*.006+j*.333)%1;
      const spark=along(aim,H*.28*f,j%2?-2.39:2.04);
      glint(spark,H*.18,ivory,grinding*(1-f),-.74);
     }
    }
    steam(socket,(time-1118)/295,-1.61,.8);
   }
   for(const p of targets)burst(p,(t-m.lead)/(full?538:238),rose,full?1.12:.69,true);
  }
  const absWave=time=>Math.abs(sin(time*.065));
  // Draw in weapon lengths. The port of the drum, the hammer's grip and
  // the two moving pieces of the ram use the same joint as the rocket arm.
  function minigun(m,to,t){
   const sheet=images.get(arms),first=m.lead,last=m.contacts.at(-1)-m.at;
   const wind=pulse(t,0,first-42,last+26,m.span),hot=pulse(t,first-80,first,last+15,m.span);
   const kick=m.contacts.reduce((sum,hit)=>sum+pulse(t+m.at-hit,-38,-13,-8,46),0);
   const size=H*.94,pose={x:home.x-H*(.024+.055*wind+.034*kick),y:ground-size*.485};
   const {socket}=body('brace',pose,size,-.062*wind-.039*kick,1,wind*.8);
   const a=dir(socket,to)-kick*.025,reach=Math.min(H*1.03,dist(socket,to)*.85);
   const len=reach*(.83+.17*ease(wind)),rear=along(socket,-len*(.107+.041*kick),a);
   const muzzle=along(rear,len*.963,a);
   const spin=(t*.011+Math.max(0,t-first*.48)*.021)*.87;
   at(rear,a,pulse(t,10,first*.46,last+59,m.span));c.scale(len,len);
   c.drawImage(sheet,53,96,1146,445,0,-.167,1,.388);
   // Moving reflections across the exposed barrels and six rotating ports.
   for(let i=0;i<6;i++){
    const theta=spin+tau*i/6,y=sin(theta)*.063;
    if(cos(theta)>0){
     c.globalCompositeOperation='lighter';
     line(.46,y,.57,y,'#ffb94b6b',.009);line(.64,y,.81,y,'#ffd68a66',.009);
     c.globalCompositeOperation='source-over';
    }
    const port={x:.968+cos(theta)*.019,y};
    at(port);c.scale(.39,1);
    c.fillStyle='#160f19';c.beginPath();c.arc(0,0,.026,0,tau);c.fill();
    ring(.026,i%3?gold:ivory,.0036);c.restore();
   }
   glow({x:.214,y:0},.106,red,.65*wind+.33*kick);
   glow({x:.942,y:0},.162,gold,hot*.45);
   c.restore();
   steam(muzzle,(t-first+46)/380,-1.12,.65,'#ffe4b5',9);
   for(const [i,hit] of m.contacts.entries()){
    const age=t+m.at-hit;
    if(age< -42||age>390)continue;
    const end={x:to.x+(hash(i+11)-.5)*.17*H,y:to.y+(hash(i+18)-.5)*.35*H};
    const port=along(muzzle,(hash(i+23)-.5)*len*.104,a+pi/2);
    if(age<48){
     const heat=pulse(age,-42,-26,-9,47);
     const f=ramp(age,-36,0),tail=ramp(age,-8,40);
     const head=mix(port,end,f),back=mix(port,end,tail);
     at(port,dir(port,end),heat);c.scale(len,len);c.globalCompositeOperation='lighter';
     polygon([-.05,0,.075,-.062,.045,-.019,.247,0,.059,.022,.091,.061],gold);
     polygon([-.022,0,.052,-.024,.162,0,.048,.024],ivory);c.restore();
     glow(port,len*.23,gold,heat,.79);
     at(back,0,heat);c.globalCompositeOperation='lighter';
     line(0,0,head.x-back.x,head.y-back.y,'#ff742cc7',H*.025);
     line(0,0,head.x-back.x,head.y-back.y,ivory,H*.009);c.restore();
    }
    // Shells leave one by one and fall back behind the weapon.
    const u=ramp(age,-27,380),brass=along(rear,len*.29,a);
    brass.x-=H*u*(.21+.36*hash(i+17));
    brass.y+=H*(.16-(.61+hash(i+51)*.47)*u+1.73*u*u);
    at(brass,i+u*(8+hash(i)*8),1-u**3);c.scale(H,H);
    polygon([-.035,-.014,.026,-.014,.026,.014,-.035,.014],gold,'#401914',.006);
    line(-.03,-.005,.023,-.005,ivory,.007);line(.019,-.018,.019,.018,'#ffe699',.007);c.restore();
    const f=ramp(age,0,154);
    if(f>0&&f<1){
     glint(end,H*.18,ivory,(1-f)**2,-i*.72);
     glow(end,H*.21,gold,(1-f)**2);
     for(let k=0;k<6;k++){
      const angle=(hash(7*i+k)-.5)*3.3,far=H*(.12+hash(3*i+k)*.33);
      const b=along(end,far*f,angle),tip=along(end,far*ease(f),angle);
      line(b.x,b.y,tip.x,tip.y,k%2?'#ff9a37d9':'#fff3acbf',H*.009*(1-f));
     }
    }
   }
   burst(to,(t-last)/(m.span-last),gold,.44);
  }
  function pileBunker(m,to,t){
   const sheet=images.get(ram),f=ramp(t,0,m.lead),age=t-m.lead;
   const rush=smooth(ramp(f,.17,.69)),pin=pulse(f,.62,.89,1,1.01)*(1-ramp(age,-25,8));
   const strike=ease(ramp(age,-29,29))*(1-smooth(ramp(age,113,238)));
   const recoil=pulse(age,5,61,95,246),release=smooth(ramp(age,127,m.span-m.lead));
   const size=.91*H,len=Math.min(.81*H,(to.x-home.x)*.47);
   const start={x:home.x-.07*H,y:ground-size*.49};
   const end={x:to.x-.41*H-len*1.33,y:to.y+.088*H};
   const k=rush*(1-release),p=arc(start,end,k,H*.104);
   p.x+=H*(.054*pin-.105*recoil);
   const angle=.13*k-.1*recoil;
   const trail=pulse(f,.12,.36,.58,.73);
   streaks(t*.002,p,-.04,trail*.74,gold);
   if(trail)trails('dash',start,end,k,H*.104,size,angle,trail);
   steam(start,ramp(f,.12,1),pi*.9,.83,'#ffcca4');
   const {socket}=body('dash',p,size,angle,1,.56+.43*pin);
   const a=dir(socket,to),rear=along(socket,-len*.108,a),spring=.115*pin;
   const port=along(rear,len*(.978-spring),a),hot=pulse(age,-130,-31,25,186);
   const extension=(len*(.155+.625*strike));
   const tip=along(port,extension,a);
   if(pin>.01)dial(port,H*(.268-.104*pin),t*.014,gold,pin*.83,.32);
   afterburn(rear,a,len,t,trail*.83);
   at(rear,a,pulse(t,0,84,m.span-96,m.span));c.scale(len,len);
   // The spring compresses independently. Reveal the steel point through
   // the muzzle without ever stretching the jewel or the sharpened end.
   const part=(start,end,x,width)=>c.drawImage(sheet,start,10,end-start,555,x,-.181,width,.335);
   const barrel=.978-spring;
   part(54,929,0,.528);
   part(929,1257,.527,.2-spring);
   part(1257,1714,.726-spring,.276);
   const exposed=extension/len;
   c.drawImage(sheet,1730-1680*exposed,607,1680*exposed,268,barrel,-.081,exposed,.161);
   glow({x:.254,y:.003},.16,red,.47+hot*.52);glow({x:barrel,y:0},.16,gold,hot);
   c.restore();
   if(age> -30){
    const flash=pulse(age,-30,0,12,103);
    shock(port,H*.43,ramp(age,-16,182),gold,.27);
    shock(along(port,.18*H,a),H*.51,ramp(age,16,216),red,.28);
    glow(tip,H*.33,gold,flash,.58);glint(tip,H*.74,ivory,flash,a);
    for(const sign of [-1,1])steam(port,(age+16)/250,a+sign*2.21,.83,'#ffebbb',10);
    burst(to,age/(m.span-m.lead),gold,.8);
    // A steel line carries the force through the far side of the target.
    at(to,a,flash);c.scale(H,H);c.globalCompositeOperation='lighter';
    polygon([-.16,0,.17,-.041,.91,0,.17,.041],gold);
    polygon([-.06,0,.19,-.02,.76,0,.19,.02],ivory);c.restore();
   }
  }
  function hammer(m,to,t){
   const sheet=images.get(arms),age=t-m.lead;
   const lift=smooth(ramp(t,24,395)),drop=ramp(age,-209,18)**2.4;
   const charge=pulse(t,65,401,m.lead-96,m.lead);
   const release=smooth(ramp(age,195,468)),rush=smooth(ramp(t,168,655))*(1-release);
   const rebound=pulse(age,93,158,175,310),dust=ramp(age,10,m.span-m.lead);
   const size=.91*H,width=Math.min(H*1.28,Math.max(H*.59,(to.x-home.x)*.78));
   const handle=.717*width,baseY=ground-size*.475;
   const start={x:home.x-H*.06,y:baseY};
   // Enemy rows are vertical on small screens. Solve the final grip from
   // this particular enemy's feet, not the hero's ground line.
   const contact={x:to.x,y:to.y+Math.min(to.height*.404,H*.45)};
   const landed=.036,grip=body('dive',{x:0,y:0},size,.21,0).socket;
   const joint=along(along(contact,-width*.211,landed+pi/2),-handle,landed);
   const end={x:joint.x-grip.x,y:joint.y-grip.y-H*.04};
   const p=arc(start,end,rush,H*.051);
   p.y+=H*(.04*lift+.042*charge-.065*rebound);
   const lean=.05+.23*charge+.16*drop*(1-release);
   const {socket}=body('dive',p,size,lean,0);
   // Keep the top face in the arena, even with the near enemy on a phone.
   const overhead=Math.max(.59*H,socket.y-h*.091);
   const raised=Math.asin(clamp((overhead-width*.153)/(.885*width),.44,.99));
   const top=lerp(-.27,-raised,lift),angle=lerp(top,landed,drop)-.126*rebound-.51*release;
   const head=along(socket,handle,angle),sole=along(head,width*.211,angle+pi/2);
   const scale=pulse(t,0,157,m.span-164,m.span);
   const force=pulse(age,-26,3,33,139);
   if(charge){
    dial(head,width*.296,t*.0045,gold,.71*charge);
    glow(head,width*.42,red,charge*.25);
   }
   if(t<627)steam(start,t/448,pi*.87,.8,'#ffd285');
   if(age>0){
    // A horizontal pressure wave runs along the floor beneath the head.
    at(contact,0,1-dust);c.scale(H,H*.21);
    const r=ease(dust)*1.12;
    ring(r,'#ffa137',.014+.041*(1-dust));ring(r*.86,ivory,.016);
    for(let i=0;i<14;i++){
     c.rotate(tau/14);
     const depth=(.25+hash(i)*.74)*ease(dust);
     polygon([0,0,depth*.43,-.041,depth*.65,.012,depth,-.014,depth*.64,.046,depth*.42,.009],
      i%2?gold:'#ffeb9b');
    }
    c.restore();
    for(const sign of [-1,1])steam(contact,(age-24)/344,sign<0?-2.93:-.21,1.18,'#ffdb9f',12);
   }
   if(age> -208&&age<170){
    // Trace the striking face around the grip. The sweep goes dark during
    // the brief hold at contact so the hammer itself stays legible.
    const alpha=pulse(age,-208,-101,8,155);
    at(socket,0,alpha);c.scale(width,width);
    c.globalCompositeOperation='lighter';
    for(let k=0;k<18;k++){
     const r=.566+k*.018;
     c.globalAlpha=alpha*(.09+.54*(k/18)**2);
     ring(r,k%4?gold:ivory,k%4?.023:.009,lerp(top,angle,(k%5)*.113),angle+.22);
    }
    c.restore();
   }
   if(age<0)trails('dive',start,end,rush,H*.051,size,lean,drop*.86);
   body('dive',p,size,lean,1,.58+charge*.42);
   at(socket,angle,scale);c.scale(width,width);
   c.drawImage(sheet,20,635,1213,546,-.139,-.225,1,.45);
   glow({x:.718,y:0},.184,red,.48+charge*.52);c.restore();
   glint(head,width*.24,ivory,pulse(t,310,382,394,503),t*.001);
   glow(sole,width*.25,gold,force);
   if(age>=0){
    glow(contact,H*.78,gold,force,.34);
    glint(contact,H*1.05,ivory,force,0);
    burst(contact,ramp(age,0,457),gold,1.02);
    for(let i=0;i<21;i++){
     const f=ramp(age,0,346+hash(i)*112);
     const d=(i%2?1:-1)*(.41+hash(i+24)*.76);
     const lift=.52+hash(i+62)*2.36;
     const stone={x:contact.x+H*d*f,y:contact.y+H*f*(lift*(f-1)+.26*f)};
     at(stone,i+f*11,1-f*f);const r=H*(.007+hash(i+4)*.029);c.scale(r,r);
     polygon([-1,0,-.49,-.91,1,-.42,.66,.72,-.36,1],'#301924',gold,.18);
     line(-.83,-.03,-.33,-.86,ivory,.26);c.restore();
    }
   }
  }
  function piston(m,targets,t){
   const dive=m.mode==='dive',slam=m.mode==='piston';
   const f=ramp(t,0,m.lead),release=smooth(ramp(t,m.lead+50,m.span));
   const reach=ease(ramp(f,.19,1))*(1-release);
   const size=H*(dive?.98:.88);
   const dest=targets[0],jump=dive?.42:.117;
   const start={x:home.x-H*.06,y:ground-size*.5};
   const end={x:dive?dest.x-H*.48:lerp(start.x,dest.x,slam?.25:.085),y:dive?dest.y-H*.056:start.y};
   const p=arc(start,end,reach,H*jump);
   const angle=dive?.104*reach:.022;
   if(f<.22&&m.span>302){
    body('cock',start,H*.94,-.15,1,.77);
   }else if(dive){
    streaks(t*.0022,dest,.24,pulse(f,.18,.49,.92,1)*.67,teal);
    const age=t-m.lead;
    const hot=pulse(age,-132,-84,-7,78);
    dial(dest,H*(.46-.19*f),t*.009,teal,hot*.86,.74);
    steam(start,ramp(t,28,331),pi*.79,.96);
    trails('dive',start,end,reach,H*jump,size,angle,release?.29:1);
    const {socket}=body('dive',p,size,angle,1,.86);
    glow(socket,H*.163,red,pulse(t,37,104,232,315));
    afterburn(along(socket,-H*.088,.65),.65,H*.56,t,hot);
    shock(dest,H*.56,ramp(age,0,207),teal,.82);
   }else{
    const {socket}=body('dash',p,size,angle,1,.57);
    for(const [i,to] of targets.entries()){
     const a=dir(socket,to),width=H*(slam?.66:.47);
     const b=along(to,-width*.93,a),u=smooth(ramp(f,.28,.99))*(1-ease(release));
     const rear=arc(along(socket,-.092*width,a),b,u,H*.064*i);
     cable(socket,rear,H*.04,u);afterburn(rear,a,width,t,pulse(t,41,m.lead*.61,m.lead,m.lead+69));
     at(rear,a,pulse(t,10,m.lead*.44,m.lead+72,m.span));part('fist',0,0,width);c.restore();
    }
   }
   for(const to of targets)burst(to,(t-m.lead)/(m.span-m.lead),dive?teal:gold,dive?.86:slam?.61:.46);
  }

  function rail(socket,width,angle,extension,heat,time){
   const x=-width*.142,d=width*(1-extension)*.387;
   at(socket,angle);
   // The muzzle slides over the twin guide rails, then recoils independently.
   part('gun',x,0,width,0,.76);
   part('gun',x-d,0,width,.734,1);
   c.restore();
   const muzzle=along(socket,x+width*.946-d,angle);
   const cell=along(socket,width*.235,angle);
   glow(along(socket,width*.138,angle),width*.15,red,heat);
   for(const s of [-1,1]){
    const p=along(along(cell,width*s*.033,angle),width*.088,angle-pi/2);
    glow(p,width*.091,teal,heat);
    glint(p,width*.094,teal,heat*(.54+.45*sin(time*.023+s)));
   }
   return muzzle;
  }
  function charge(heart,muzzle,t,power){
   if(!power)return;
   const r=H*(.149+.246*power);
   dial(muzzle,r,t*.006,teal,power,.48);
   at(muzzle,.04,power);c.globalCompositeOperation='lighter';c.scale(.41,1);
   ring(r*1.15,teal,H*.012);ring(r*1.2,ivory,H*.004);c.restore();
   for(let k=0;k<22;k++){
    const f=(t*.0027+hash(k+33))%1;
    const a=hash(k)*tau+t*.003;
    const p=along(muzzle,(1-f)*r*1.81,a),b=along(p,r*(.23-f*.19),a-.7);
    line(p.x,p.y,b.x,b.y,k%3?'#6bffe3ab':'#fff8d9dc',H*.006*power);
   }
   for(let j=0;j<3;j++){
    const f=(t*.0024+j*.333)%1;
    glow(arc(heart,muzzle,f,H*.19),H*.077,teal,power*sin(f*pi));
   }
   glow(muzzle,H*(.173+.16*power),teal,power);
   glint(muzzle,H*.47,ivory,power**3,-.12);
  }
  let beamLight;
  function beam(muzzle,target,t,power){
   if(power<=0)return;
   const a=dir(muzzle,target),d=dist(muzzle,target),len=d+(tall?H*.97:w*.73);
   const r=H*.159*power;
   at(muzzle,a);
   const front=clamp((t-944)/76)*d+ease(ramp(t,1020,1090))*(len-d);
   const nose=Math.min(front*.65,r*2.65);
   c.save();
   polygon([0,-r*2.15,front-nose,-r*1.9,front,-r*.05,front-nose,r*1.9,0,r*2.15]);c.clip();
   if(!beamLight){
    beamLight=c.createLinearGradient(0,-1,0,1);
    for(const [p,tone] of [[0,'#007c7500'],[.21,'#00fdbbbe'],[.31,'#4bfff2'],[.44,'#f7fff7'],[.5,'#fffdee'],[.6,'#f2ffdf'],[.72,'#83ffd8'],[.8,'#25f9be92'],[1,'#0bffd900']])beamLight.addColorStop(p,tone);
   }
   c.save();c.scale(1,r*1.91);c.fillStyle=beamLight;c.fillRect(0,-1,len,2);c.restore();
   c.globalCompositeOperation='lighter';
   for(const s of [-1,1]){
    for(let j=0;j<4;j++){
     c.beginPath();c.moveTo(0,0);
     for(let k=0;k<=32;k++){
      const x=len*k/32,v=(.56+.22*j+.29*sin(k*.71+t*.033+j*.74)+hash(k+j)*.24);
      c.lineTo(x,s*r*v);
     }
     c.strokeStyle=j===3?'#f3cf7c':'#39ffd4';c.lineWidth=H*(.014-.002*j)*power;c.stroke();
    }
   }
   for(let j=0;j<22;j++){
    const x=(hash(j)+t*.004)%1*len,y=r*(hash(j+36)-.5)*2.83;
    polygon([x-r*2.2,y,x,y+r*.04,x+r*1.27,y],ivory);
   }
   c.restore();c.restore();
   for(let k=0;k<3;k++){
    const f=(t-962-78*k)/263;
    if(f>0&&f<1)shock(along(muzzle,d*f,a),H*.301,f,teal,.31);
   }
   glow(muzzle,H*.49,teal,power);
  }
  function cannon(m,targets,t){
   const low=Math.min(...targets.map(p=>p.y)),high=Math.max(...targets.map(p=>p.y));
   const row=high-low<H*.25;
   const aim={x:targets.reduce((sum,p)=>sum+p.x,0)/targets.length,y:(low+high)*.5};
   const size=.89*H;
   const open=ease(ramp(t,146,667)),returning=smooth(ramp(t,1452,1830));
   const lock=pulse(t,939,1009,1081,1354);
   const kick=ease(ramp(t,951,1097))*(1-smooth(ramp(t,1164,1618)));
   const buildup=ease(ramp(t,404,952))*(1-ramp(t,1013,1116));
   const thrust=ease(ramp(t,944,1035))*(1-smooth(ramp(t,1146,1438)));
   const gap=Math.min(...targets.map(p=>p.x))-home.x;
   const x0=Math.min(home.x*.64,Math.max(H*.19,H*1.49-gap));
   const p={x:home.x-x0*(1-returning)-Math.min(home.x*.22,H*.184)*kick,
    y:ground-.5*size+H*(.045*buildup-.023*kick+.008*sin(.19*t)*thrust)};
   const width=clamp((gap+x0)*.57,H*.81,H*1.255);
   if(t>1683){
    body('cock',{x:p.x,y:ground-size*.52},size*1.06,-.05,1,.71);
    steam(along(p,H*.224,-.35),(t-1669)/282,-1.16,.89);return;
   }
   const {heart,socket}=body('brace',p,size,-.056*kick,1,buildup+.35);
   const angle=dir(socket,aim)-.31*(1-open)+.16*returning-.019*lock;
   const ext=(.17+.83*open)*(1-.41*lock)*(1-.91*returning);
   const muzzle=rail(socket,width,angle,ext,.42+.58*buildup,t);
   steam(socket,(t-329)/448,-1.82,.89);
   charge(heart,muzzle,t,buildup);
   // A horizontal formation takes one piercing beam. Split it into rays
   // for the vertically stacked enemy rows on portrait screens.
   streaks(t*.0016,muzzle,angle,thrust*.82,teal);
   steam(along(p,H*.195,-2.41),(t-955)/682,pi*1.16,1.57);
   steam({x:p.x,y:ground},(t-993)/605,pi,1.23);
   if(row)beam(muzzle,aim,t,thrust);
   for(const [j,to] of targets.entries()){
    if(!row)beam(muzzle,to,t,thrust*(j?.72:.86));
    burst(to,(t-m.lead)/613,teal,1.06);
    glow(to,H*.51,teal,thrust*ramp(t,m.lead,1080)*.8);
   }
   shock(muzzle,H*.63,ramp(t,938,1307),ivory,.47);
   shock(muzzle,H*.485,ramp(t,1060,1427),teal,.51);
   glint(muzzle,H*.515,ivory,thrust,.17);
   steam(muzzle,(t-1246)/537,-.93,1.2);
   if(t>1060){
    const f=ramp(t,1060,1657);
    const shell={x:socket.x-H*f*.72,y:socket.y-H*(1.87*f-2.64*f*f)};
    at(shell,f*11,1-ramp(f,.79,1));c.scale(H,H);
    c.fillStyle='#8d421c';c.fillRect(-.084,-.036,.168,.072);
    c.fillStyle='#ffbe62';c.fillRect(-.078,-.029,.152,.036);
    line(-.084,0,.083,0,ivory,.011);line(.077,-.044,.077,.044,gold,.013);
    c.restore();
   }
  }

  if(cinema)return {rocket,drill,cannon,minigun,pileBunker,hammer,glow,glint,shock,dial,burst,line,steam,polygon};
  return (m,targets,t)=>{
   const special=m.prelude>0;
   const color=m.mode==='rocket'?red:m.mode==='drill'?rose:teal;
   if(special)shade(t+m.prelude,m.span+m.prelude,color);
   if(t>=0){
    c.save();
    c.globalAlpha=pulse(t,0,Math.min(56,m.span*.12),m.span*.88,m.span);
    if(m.mode==='rocket'||m.mode==='hook')rocket(m,targets,t);
    else if(m.mode==='drill'||m.mode==='auger')drill(m,targets,t);
    else if(m.mode==='cannon')cannon(m,targets,t);
    else if(m.mode==='shell')cannon({lead:1020},targets,t*1840/m.span);
    else if(m.mode==='minigun'&&images.get(arms)?.naturalWidth)minigun(m,targets[0],t);
    else if(m.mode==='pile'&&images.get(ram)?.naturalWidth)pileBunker(m,targets[0],t);
    else if(m.mode==='hammer'&&images.get(arms)?.naturalWidth)hammer({lead:667,span:1140},targets[0],t*1140/m.span);
    else piston(m,targets,t);
    c.restore();
   }
   if(special)intro(m,t+m.prelude,color);
  };
 }

 // 二人の鼓動. Every pose, including the cartridge ejections, is seekable.
 const foundry='steam/foundry.webp',fall='steam/gravity.webp';
 const endingFiles=[...sheets(Object.keys(weapons)),foundry,fall];
 function endingSequence(clock){
  const contacts=clock.attacks.map(t=>Math.round((t-clock.start)*1000));
  const beats=mode=>contacts.filter((_,i)=>clock.weapons[i]===mode);
  const rounds=beats('minigun'),[jab,launch]=beats('rocket'),drilling=beats('drill');
  const bore=drilling[0],breakout=drilling.at(-1);
  const [pin]=beats('pile'),[smash]=beats('hammer'),[shot]=beats('cannon');
  const gun={at:rounds[0]-275,lead:275,contacts:rounds,span:rounds.at(-1)-rounds[0]+442};
  const swaps=[['minigun',gun.at,gold],['rocket',gun.at+gun.span,red],['drill',launch+165,rose],
   ['pile',pin-486,gold],['hammer',smash-667,'#ff683a'],['cannon',smash+433,teal]];
  return {contacts,jab,launch,drilling,bore,breakout,pin,smash,shot,rounds,gun,swaps};
 }
 function endingChapters(clock){
  return endingSequence(clock).swaps.map(([mode,at])=>[Math.round(clock.start*1000)+at,weaponNames[mode]]);
 }
 function ending(assets,clock,hits){
  const images=new Map(endingFiles.map(file=>[file,assets[file]]));
  const {contacts,jab,launch,drilling,bore,breakout,pin,smash,shot,rounds,gun,swaps}=endingSequence(clock);
  const length=Math.round((clock.reply-clock.start)*1000);
  const ready=()=>assets.boss.naturalWidth&&endingFiles.every(file=>file===fall||assets[file]?.naturalWidth);
  let canvas,rig;
  const home={x:331,y:410,height:414};
  function draw(c,ms,narrow,stage){
   if(canvas!==c){
    canvas=c;
    rig=renderer(c,images,home,1280,720,true);
   }
   const {glow,glint,shock,dial,burst,line,steam,polygon}=rig;
   const last=contacts.filter(t=>t<=ms).length-1,dt=ms-contacts[last];
   const section=Math.max(0,swaps.findLastIndex(([,start])=>start<=ms));
   const [mode,change,color]=swaps[section],hit=clock.weapons[last];
   const final=hit==='cannon',heavy=hit==='hammer'||hit==='pile',rapid=hit==='minigun';
   const shockTime=last<0?0:1-ramp(dt,0,final?310:heavy?227:rapid?53:140);
   const shake=shockTime*(final?16:heavy?13:rapid?2.3:hit==='rocket'?10:5);
   const entrance=ramp(ms,0,176),exit=smooth(ramp(ms,shot+540,length-40));
   if(entrance<1||exit>0)stage();
   c.save();c.setTransform(c.canvas.width/1280,0,0,c.canvas.height/720,0,0);

   // An iris of rotating teeth opens on the workshop and closes around
   // Kosuke's hand as the counterattack begins.
   const iris={x:exit?960:525,y:exit?359:377},radius=1220*(exit?1-exit:ease(entrance));
   c.save();
   if(radius<1140){
    c.beginPath();c.arc(iris.x,iris.y,radius,0,tau);c.clip();
   }
   const pan=pulse(ms,jab-330,jab+75,breakout,pin-250);
   const zoom=pulse(ms,pin-255,pin-20,pin+40,smash-535)*.105+
    pulse(ms,smash-196,smash,smash+53,smash+343)*.087;
   const magnify=1.026+.066*pan+zoom+shockTime*(rapid?.006:.037)+.117*pulse(ms,shot-910,shot-90,shot,shot+175);
   c.translate(640+shake*sin(ms*.126),360+shake*cos(ms*.153));
   c.scale(magnify,magnify);c.translate(-640-14*pan,-360+12*pan);
   c.drawImage(assets[foundry],0,0,1280,720);
   const clockFace={x:640,y:179};
   dial(clockFace,143,ms*.00046,color,.32);
   glow(clockFace,184,color,.15+.22*shockTime);
   for(let j=0;j<43;j++){
    const u=(ms*(.00017+.00014*hash(j))+hash(j+4))%1;
    glint({x:hash(j+5)*1280+52*u,y:640-650*u},j%3+2,j%3?gold:teal,.75*sin(pi*u),ms*.002+j);
   }
   const shadow=(x,width,alpha)=>{
    c.save();c.translate(x,612);c.scale(width,.14*width);c.globalAlpha=alpha;
    const shade=c.createRadialGradient(0,0,0,0,0,1);
    shade.addColorStop(0,'#01020a');shade.addColorStop(1,'#01020a00');
    c.fillStyle=shade;c.fillRect(-1,-1,2,2);c.restore();
   };
   // A rising second piston stroke suspends the target until the spindle
   // clears. Both the moving weapon socket and the boss follow the same aim.
   const upper=ease(ramp(ms,launch-12,launch+184));
   const lift=upper*(1-ramp(ms,breakout,breakout+412)**2)+
    .7*pulse(ms,pin+38,pin+346,smash-218,smash+40);
   const kick=last<0?0:sin(pi*ramp(dt,0,final?444:170));
   const ringOut=pulse(ms,smash-34,smash+53,smash+123,smash+525);
   const x=951+kick*(final?66:rapid?8:18)+lift*25+38*pulse(ms,jab,jab+159,launch-120,launch+100)
    +58*pulse(ms,pin,pin+129,pin+208,smash-182);
   const y=391-140*lift+6*sin(ms*.004)+ringOut*32;
   const target={x,y,height:440};
   shadow(x,213-56*lift,.96-.4*lift);
   shadow(home.x,234,.9);
   glow(target,305,color,.22+.3*shockTime);
   c.save();c.translate(x,y);c.rotate(.125*lift+(rapid?.022:.097)*kick-.157*ringOut+.13*pulse(ms,launch,launch+90,launch+154,launch+334));
   const boss=assets.boss,bw=boss.naturalWidth/3,bh=boss.naturalHeight/2;
   const height=440,width=height*bw/bh;
   c.drawImage(boss,1,1,bw-2,bh-2,-width/2,-205,width,height);
   c.restore();
   if(mode==='minigun'){
    rig.minigun(gun,target,Math.max(0,ms-gun.at));
    // Thin targeting arcs stay visible between the individual tracers.
    dial(target,138+18*cos(ms*.021),ms*.004,gold,pulse(ms,gun.at,rounds[0],rounds.at(-1),jab-511)*.64,.8);
   }else if(mode==='rocket'){
    const time=ms<jab?Math.max(0,ms-jab+710):
      ms<launch?lerp(710,799,ramp(ms,jab,launch)):lerp(799,1290,ramp(ms,launch,launch+180));
    // Release the first impact, fold the arm below the guard, then fire
    // the second jet upward. Draw both flashes on real contact time.
    const pull=smooth(ramp(ms,jab+53,launch-155))*(1-ramp(ms,launch-155,launch)**1.72);
    const returnTime=ramp(ms,launch+36,launch+164);
    const point={x:x-179*pull,y:y+94*pull};
    const swing=smooth(ramp(ms,jab+120,launch-55))*(1-returnTime);
    rig.rocket({mode:'rocket',lead:710,counterstroke:true,
     angle:.33-.77*swing,exhaustAt:ms,
     exhaust:pulse(time,298,354,710,737)+pulse(ms,launch-171,launch-106,launch+40,launch+165)
    },[point],time);
    burst({x:957,y:391},(ms-jab)/375,red,.96);
    shock(target,213,ramp(ms,launch-32,launch+208),gold,.75);
    burst(target,(ms-launch)/318,gold,.93);
   }else if(mode==='drill'){
    const time=ms<bore?lerp(241,743,ramp(ms,launch+165,bore)):
      ms<breakout?lerp(743,950,ramp(ms,bore,breakout)):950+ms-breakout;
    rig.drill({mode:'drill',lead:950},[target],time);
    for(const [j,at] of drilling.entries())burst(target,(ms-at)/223,j%2?rose:gold,.54,true);
   }else if(mode==='pile'){
    rig.pileBunker({lead:486,span:880},target,ms-change);
    const f=ramp(ms,pin,pin+348);
    if(f>0&&f<1){
     shock(target,382,f,ivory,.31);
     for(let j=0;j<3;j++)steam(target,f*1.28,j*.63-.71,1.31,'#ffe1ac',8);
    }
   }else if(mode==='hammer'){
    rig.hammer({lead:667,span:1140},target,ms-change);
    const floor={x,y:596},f=ramp(ms,smash,smash+428);
    if(f>0&&f<1){
     glow(floor,605,'#ff5b25',(1-f)**2,.47);
     for(const side of [-1,1])for(let j=0;j<3;j++){
      const wave={x:x+side*ease(f)*207*(j+1),y:floor.y};
      steam(wave,f*1.4,-pi/2+side*.32,1.25,'#ffc978',7);
     }
    }
   }else{
    const time=Math.max(0,ms-shot+1020);
    dial(target,142+36*sin(ms*.018),ms*.003,teal,pulse(time,140,440,820,970)*.78,.82);
    rig.cannon({mode:'cannon',lead:1020},[target],time);
    if(ms>=shot){
     const u=ramp(ms,shot,shot+839);
     shock(target,514,u,teal,.84);
     steam(target,u,-2.28,1.29);
    }
   }
   c.restore();
   if(entrance<1||exit>0)dial(iris,radius,ms*.002,exit?teal:gold,.92);

   // Three illustrated cuts punctuate actual weapon changes. A slanted
   // shutter keeps the two faces and the heart visible during the first beat.
   function cut(mode,u,accent){
    if(u<0||u>=1)return;
    const intro=mode==='rocket',open=pulse(u,0,.14,.76,1);
    const mid=intro?317:313,half=(intro?256:137)*ease(open);
    const slope=intro?-.068:mode==='drill'?.104:-.141;
    const img=images.get(cuts[mode].file);
    const scale=intro?1.14-.1*ease(u):1.41-.36*ease(u);
    const width=1280*scale,height=img.naturalHeight*width/img.naturalWidth;
    const left=640-width*(intro?.5:.465);
    const top=mid-height*(intro?.494:.402);
    const lower=mid+half,upper=mid-half;
    c.save();
    if(intro){
     c.globalAlpha=open;c.fillStyle='#080814';c.fillRect(0,0,1280,720);
     dial({x:35,y:604},202,u,gold,.42);
     dial({x:1251,y:88},274,-u,gold,.42);
    }
    c.save();c.beginPath();c.moveTo(0,upper-640*slope);c.lineTo(1280,upper+640*slope);
    c.lineTo(1280,lower+640*slope);c.lineTo(0,lower-640*slope);c.closePath();c.clip();
    c.drawImage(img,left,top,width,height);
    if(intro){
     const core={x:left+width*.388,y:top+height*.73};
     for(const at of [.035,.527]){
      const s=ramp(u,at,at+.33);
      shock(core,206,s,red,1);
      glow(core,218,gold,sin(pi*s)*.84);
      glint(core,203,ivory,sin(pi*s),-.27);
     }
    }
    c.restore();
    for(const edge of [upper,lower]){
     line(0,edge-640*slope,1280,edge+640*slope,ivory,4);
     line(0,edge-640*slope+4,1280,edge+640*slope+4,accent,3);
     glint({x:1280*u,y:edge+(u-.5)*1280*slope},99,ivory,open,slope);
    }
    if(intro){
     const a=pulse(u,.08,.29,.81,.94);
     const shade=c.createLinearGradient(0,487,0,613);
     shade.addColorStop(0,'#08081400');shade.addColorStop(1,'#080814cc');
     c.fillStyle=shade;c.fillRect(0,487,1280,147);
     c.globalAlpha=a;c.translate(640,623+24*(1-a));c.textAlign='center';
     c.fillStyle='#100715e6';c.strokeStyle='#16091a';c.lineWidth=9;
     c.font='bold 29px "Yu Mincho",serif';
     c.strokeText('蒸　気　心　臓',0,-68);
     c.fillStyle=gold;c.fillText('蒸　気　心　臓',0,-68);
     c.font='900 92px "Yu Mincho","Hiragino Mincho ProN",serif';
     const ink=c.createLinearGradient(0,-60,0,40);
     ink.addColorStop(0,'#fff8dc');ink.addColorStop(.71,'#ffdc93');ink.addColorStop(1,'#ec7240');
     c.strokeText('二人の鼓動',0,30);c.fillStyle=ink;c.fillText('二人の鼓動',0,30);
     for(const side of [-1,1]){
      line(side*272,0,side*497,0,gold,2);
      glint({x:side*264,y:0},17,ivory,1,0);
     }
    }
    c.restore();
   }
   cut('rocket',ms/1150,red);
   cut('drill',(ms-launch-77)/384,rose);
   cut('cannon',(ms-smash-346)/643,teal);
   // A six-notch brass selector marks a change of weapon, independently
   // of the cumulative damage and hit count in the other corner.
   if(ms>=gun.at&&ms<shot+760){
    const u=ramp(ms,change,160+change),opacity=pulse(ms,gun.at,rounds[0],shot+406,shot+760);
    c.save();c.translate(-67*(1-ease(u)),628);c.globalAlpha=opacity;
    const shade=c.createLinearGradient(0,0,487,0);
    shade.addColorStop(0,'#0a050efb');shade.addColorStop(.65,'#160c19d6');shade.addColorStop(1,'#1e0e1300');
    c.fillStyle=shade;c.fillRect(0,-49,490,93);
    dial({x:69,y:-6},47,(section+ease(u)-1)*pi/3,color,.92);
    c.fillStyle=ivory;c.font='italic bold 35px Georgia,serif';c.textAlign='center';
    c.fillText('0'+(section+1),69,5);
    c.textAlign='left';c.font='900 32px "Yu Mincho",serif';
    c.lineWidth=6;c.strokeStyle='#190914';c.strokeText(weaponNames[mode],132,4);
    c.fillStyle=ivory;c.fillText(weaponNames[mode],132,4);
    for(let j=0;j<swaps.length;j++){
     const a=132+j*46;
     polygon([a,26,a+6,17,a+45,17,a+39,26],j<section?gold:j===section?color:'#453139',gold,1);
    }
    glint({x:153+46*section,y:21},58,ivory,1-u,0);
    c.restore();
   }
   // The final blow and its score stay onscreen through the recoil.
   for(const [i,at] of contacts.entries()){
    const age=ms-at,weapon=clock.weapons[i],end=weapon==='cannon';
    const firing=weapon==='minigun',bit=weapon==='drill',slam=weapon==='hammer'||weapon==='pile';
    const life=end?772:firing?233:bit?286:455;
    if(age<0||age>=life)continue;
    const f=age/life,col=end?'#bcfff1':bit?'#ffafc6':slam?'#fff5c4':'#ffdc87';
    const size=(end?112:firing?37:bit?54:slam?91:74)*(1+.31*(1-ramp(age,0,firing?47:90)));
    c.save();
    c.translate(end?878:firing?789+i%4*109:slam?1063:i%2?1148:805,(end?206:firing?218:184)-ease(f)*(end?90:61));
    c.rotate(-.098);c.globalAlpha=1-ramp(f,.58,1);
    c.font='bold italic '+size+'px Georgia,serif';c.textAlign='center';
    c.lineWidth=end?12:7;c.strokeStyle='#140b1d';c.fillStyle=col;c.lineJoin='round';
    c.strokeText(hits[i],0,0);c.fillText(hits[i],0,0);
    c.restore();
   }
   c.restore();
  }
  return {ready,draw};
 }

 // A nonlethal play redraws the hand and plates before the first frame.
 // Replay only verified HP differences. A revive, heal or shared update keeps
 // its own presentation. The Run and its event list are never modified.
 function capture(flight,actor){
  const score=flight.arsenal;
  if(score.quiet||actor.coop&&actor!==game||!score.moves.length)return flight;
  const tracks=new Map();
  for(const [event,at] of flight.delays){
   const [i,,kind,amount]=event;
   if(kind!=='hit'||i<0||!(amount>0))continue;
   if(!tracks.has(i))tracks.set(i,[]);
   tracks.get(i).push({amount,at});
  }
  score.plates=[];
  for(const [i,steps] of tracks){
   const hp=document.querySelector('#unit'+i+' .plate strong')?.textContent;
   const [shown,max]=(hp||'').split('/').map(Number);
   const after=actor.enemies?.find(e=>e.i===i)?.hp;
   // On entry the first rendered plate already shows the result of the chain.
   const before=score.opening&&shown===after?max:shown;
   if(max>0&&before-after===steps.reduce((n,s)=>n+s.amount,0)){
    score.plates.push({i,before,max,steps});
   }
  }
  return flight;
 }
 function plateClock(score){
  const plates=[];
  for(const {i,before,max,steps} of score.plates||[]){
   const unit=document.getElementById('unit'+i);
   const label=unit?.querySelector('.plate strong'),bar=unit?.querySelector('.health>div');
   if(!label||!bar)continue;
   plates.push({label,bar,max,hp:before,steps,next:0});
  }
  return time=>{
   for(const p of plates){
    const start=p.next;
    while(p.next<p.steps.length&&time>=p.steps[p.next].at)p.hp-=p.steps[p.next++].amount;
    if(time===0||start!==p.next){
     p.label.textContent=p.hp+' / '+p.max;
     p.bar.style.width=p.hp/p.max*100+'%';
    }
   }
  };
 }

 const active=new WeakMap();
 // Capture sprite bounds only once after the new hand has been rendered.
 // Detached sprites (navigation, multiplayer refresh) retire their own layer.
 function play(sprite,flight,rect=el=>el.getBoundingClientRect()){
  const score=flight?.arsenal;
  if(!score?.moves.length||score.quiet||!sprite.isConnected)return;
  const layer=document.querySelector('#effects'),r=rect(main);
  if(!layer||!r.width||!r.height)return;
  const bounds=el=>{
   const b=rect(el);
   return {x:b.left+b.width*.5-r.left,y:b.top+b.height*.5-r.top,height:b.height};
  };
  const home=bounds(sprite);
  if(!home.height)return;
  const foes=new Map();
  for(const el of main.querySelectorAll('.foe')){
   rect(el);
   const pos=bounds(el.querySelector('.sprite')||el);
   foes.set(Number(el.id.slice(4)),pos);
  }
  const moves=score.moves.map(m=>({m,targets:m.targets.map(i=>foes.get(i)).filter(Boolean)}))
   .filter(job=>job.targets.length);
  if(!moves.length)return;
  const canvas=document.createElement('canvas');
  const density=battleArt.overlayScale(r.width,r.height);
  canvas.width=Math.round(r.width*density);canvas.height=Math.round(r.height*density);
  canvas.setAttribute('aria-hidden','true');canvas.className='stActionLayer';
  Object.assign(canvas.style,{left:r.left+'px',top:r.top+'px',width:r.width+'px',height:r.height+'px'});
  const c=canvas.getContext('2d');
  if(!c)return;
  c.setTransform(density,0,0,density,0,0);
  const images=new Map(sheets(score.moves.map(m=>m.id))
   .map(file=>[file,battleArt.texture(file)]));
  const draw=renderer(c,images,home,r.width,r.height);
  const start=flight.fxStart??performance.now(),speed=effectSpeed();
  active.get(sprite)?.();
  const updateHP=plateClock(score);
  updateHP(0);
  let frameId,idx=0,last=-1;
  function stop(){
   cancelAnimationFrame(frameId);canvas.remove();sprite.classList.remove('stMoving');
   sprite.style.removeProperty('--st-rest');updateHP(Infinity);
   if(active.get(sprite)===stop)active.delete(sprite);
  }
  function frame(now){
   const time=Math.max(0,(now-start)*speed);
   if(!motion||!sprite.isConnected||!canvas.isConnected||time>=score.ms||document.hidden)return stop();
   updateHP(time);
   while(idx<moves.length&&time>=moves[idx].m.at+moves[idx].m.span)idx++;
   if(idx>=moves.length)return stop();
   const {m,targets}=moves[idx],t=time-m.at;
   const ready=art.every(file=>images.get(file).naturalWidth);
   if(last!==idx||t>=-m.prelude)c.clearRect(0,0,r.width,r.height);
   if(last!==idx){last=idx;canvas.dataset.move=m.mode}
   const showing=t>=-m.prelude&&ready;
   const animated=showing&&t>0&&t<m.span;
   sprite.classList.toggle('stMoving',!!animated);
   if(animated){
    const opacity=pulse(t,0,Math.min(56,m.span*.12),m.span*.88,m.span);
    if(opacity<1)sprite.style.setProperty('--st-rest',1-opacity);
    else sprite.style.removeProperty('--st-rest');
   }
   if(showing)draw(m,targets,t);
   frameId=requestAnimationFrame(frame);
  }
  active.set(sprite,stop);layer.prepend(canvas);
  frameId=requestAnimationFrame(frame);
 }
 return {opening,plan,isEvent,play,sheets,capture,endingFiles,ending,endingChapters,weaponName};
})();
if(typeof module!=='undefined')module.exports=steamFX;

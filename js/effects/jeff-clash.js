'use strict';
// Twelve contacts. The duel, gallery and sound cues all use this shot clock.
const jeffClash=(()=>{
 const {part,mix,out,ready,blue,sky,gold,ivory,red,rect,cover,glow,glint,line,ring,star,arc,
  sweep,sparks,shock,burst,rush}=jeffArt;
 const {sin,cos,PI}=Math;
 const beats=[1040,2110,2650,3160,3540,3880,4210,4690,5020,5340,5740,7020];
 const release=8180,duration=8860;
 const names=['faceoff','battlement','duelist','kuon1','first-spark','blade-lock'];
 const assets=()=>jeffArt.load(names);
 function preload(){
  return Promise.all(names.map(id=>battleArt.load(jeffArt.path(id))));
 }
 // Rectangles and points of contact on the two native atlases. Each drawing
 // is registered on the weapon, including the shield rim and the butt strike.
 const blond=[
  [0,0,490,449,476,269,1.04],[495,98,546,354,534,102,.88],
  [1082,0,454,509,384,44,.88],[0,616,441,357,418,157,1.09],
  [510,522,470,462,441,438,.72],[1021,623,515,332,496,98,.91]
 ];
 const kuon=[
  [0,0,300,299,104,9,1.1],[300,0,299,299,8,114,1.21],
  [600,0,300,299,9,96,1.16],[0,303,300,292,6,133,1.32],
  [300,303,299,296,34,212,1.13],[600,303,300,296,39,70,1.08]
 ];
 // Jeff cel, Kuon cel, contact, recoil distance, camera roll and elevation.
 const duel=[
  [1,3,640,358,203,-.035],[0,1,560,361,162,.045],[1,2,718,340,192,-.06],
  [2,4,674,276,196,.047],[4,1,582,361,155,-.06],[1,3,727,363,153,.03],
  [0,1,626,370,186,-.07],[3,3,447,380,108,.04],[3,1,421,359,126,-.045],
  [3,2,386,347,84,.03],[3,4,399,322,277,-.075],[4,1,555,322,330,.03]
 ];
 function fighter(c,img,isJeff,cell,x,y,dir,alpha=1,mirror=false){
  if(!ready(img)||alpha<=0)return;
  const [sx,sy,w,h,px,py,s]=(isJeff?blond:kuon)[cell];
  const u=img.naturalWidth/(isJeff?1536:900);
  c.save();c.translate(x,y);c.scale(dir*s,mirror?-.29*s:s);c.globalAlpha*=alpha;
  c.drawImage(img,sx*u,sy*u,w*u,h*u,-px,-py,w,h);c.restore();
 }
 function debris(c,x,y,p,n){
  if(p<=0||p>=1)return;
  c.save();c.globalAlpha*=(1-p*p);
  for(let j=0;j<22;j++){
   const v=(j*13%21)/21,a=j*2.4+n;
   const travel=(.42+v)*p;
   c.save();c.translate(x+cos(a)*384*travel,y-340*travel+314*p*p);
   c.rotate(a+p*(j%4-2)*5);c.scale(.5+v*1.2,.5+v);
   c.fillStyle='#0b1127';c.beginPath();c.moveTo(-6,-5);c.lineTo(8,-1);c.lineTo(6,6);c.lineTo(-5,3);c.fill();
   line(c,-6,-5,8,-1,j%2?sky:gold,1.4);c.restore();
  }
  c.restore();
 }
 function charge(c,x,y,dir,ink,p,t){
  c.save();c.globalCompositeOperation='lighter';
  glow(c,x-dir*170,y+25,233,ink,.56);glow(c,x-dir*205,557,208,ink,.55,.17);
  const k=Math.floor(t/71);
  for(let j=0;j<3;j++){
   const sx=x-dir*(138+71*j),sy=y+sin(5.8*j+3*p)*108;
   arc(c,sx,sy,sx-dir*225,sy+sin(j*4+t*.003)*121,2.5,j*19+k,ink,.32+.55*p);
   if(p>0)glint(c,sx,sy,275*p,4,dir*(j-1)*.1,ink,.83);
  }
  c.restore();
 }
 function arena(c,art,t){
  const last=beats.findLastIndex(b=>b<=t);
  const age=last<0?999:t-beats[last],end=t>=release;
  const next=Math.min(11,last+1),until=beats[next]-t;
  const flight=last===10&&!end;
  const change=last<0?1:part(age,74,Math.min(316,(beats[next]-beats[last])*.86));
  const useNext=!end&&change>.46;
  const i=useNext?next:Math.max(0,last);
  const [j,k,x,y,gap,tilt]=duel[i];
  const old=duel[Math.max(0,last)],up=duel[next];
  const dash=end?0:part(until,202,0)**2;
  const jump=flight?sin(part(t,6120,7050)*PI):0;
  const recoil=end?out(part(t,release,release+330)):out(part(age,55,250));
  const reach=end?1-recoil:Math.max(1-recoil,dash);
  const mid=end?mix(555,640,recoil):mix(old[2],up[2],change);
  const guard=i>=7&&i<=10&&!end;
  const jy=end?mix(318,357,recoil):mix(old[3],up[3],change);
  const launch=flight&&t>6240;
  const jp=end?5:launch?4:t<915||(!guard&&reach<.22)?0:j;
  const kp=end?5:k;
  const ax=mid+(guard?-3:30)-(end?198:guard?32:Math.min(193,gap))*(1-reach);
  const bx=mid-23+(end?205:flight?400:gap)*(1-reach);
  const ay=jp===4?Math.max(356,jy)-50*jump:jp===0?mix(367,jy,reach):jy;
  const by=flight?mix(352,jy,reach):jy;
  const kick=end?1-recoil:1-part(age,20,138);
  c.save();
  c.translate(640+kick*8*sin(t*.169),360+kick*7*cos(t*.12));
  const air=jp===4||kp===4;
  const zoom=end?1.12-.09*recoil:1.045+reach*.105+(guard?.06:0)-(air?.068:0)-jump*.025;
  c.scale(zoom,zoom);c.rotate(tilt*(end?.28:reach));c.translate(-640-(mid-640)*.54,-360+(air?33:0)+40*jump);
  cover(c,art.battlement,-104,-121,1488,907);
  rect(c,-140,-100,1560,920,'#030622',.23+kick*.16);
  const approach=part(t,690,990),wind=1-approach;
  const jx=ax-wind*108,kx=bx+wind*108;
  charge(c,jx,ay,1,blue,reach,t);charge(c,kx,by,-1,red,reach,t+161);
  for(const [px,py,body,pose,man,ink] of [[jx,ay,art.duelist,jp,true,sky],[kx,by,art.kuon1,kp,false,red]]){
   const side=man?1:-1;
   const low=man?jp!==4&&jp!==2:kp!==4;
   if(low){
    const height=man?184:182;
    c.save();c.translate(0,558);fighter(c,body,man,pose,px,height*.29,1,.21,true);c.restore();
    glow(c,px-side*176,556,175,'#010515',.96,.095);
    sparks(c,px-side*195,548,(t%333)/333,112,ink,14,i,.14);
   }
   if(reach>.18&&!end){
    for(let j=3;j>0;j--)fighter(c,body,man,pose,px-side*j*43,py+j*3,1,(4-j)*.065*reach);
   }
   fighter(c,body,man,pose,px,py,1);
  }
  if(jump>0){
   arc(c,jx,ay,jx-185,56,3,Math.floor(t/60),blue,jump);
   sweep(c,jx-101,ay-80,255,.74,-.65,1.8+4*jump,2.9,20,sky,jump);
  }
  if(!end&&until>0&&until<160){
   const p=part(until,160,0);
   for(const s of [-1,1]){
    const ink=s<0?blue:red;
    const angle=s*(i%2===0?.54:-.52);
    sweep(c,x+s*110,y+65,265,.48,angle,s*(2.5*p+.6),s*2.7,26,ink,p);
    glint(c,x+s*240*(1-p),y,280*p,6,angle,ink,p);
   }
  }
  if(!end&&last>=0&&age<385){
   const [, ,u,v]=duel[last];
   const shield=last>=7&&last<=10;
   const p=part(age,0,330);
   if(shield){
    shock(c,u,v,p,204,gold,.98);
    ring(c,u-28,v,151+13*p,.42,'#ffe28c',4*(1-p),1.55);
   }else{
    glint(c,u,v,386*(1-p),10*(1-p),last%2?.57:-.61,sky);
    glint(c,u,v,356*(1-p),9*(1-p),last%2?-.69:.74,red);
   }
   burst(c,u,v,age,143,gold,last);shock(c,u,546,p,278,sky,.12);
   debris(c,u,565,p,last);
  }
  c.restore();
  if(end){
   const p=part(t,release,release+510);
   const w=out(p);
   shock(c,561,315,p,910,ivory,.86);
   debris(c,511,560,p,11);debris(c,739,560,p,7);
   burst(c,560,320,t-release,390,gold);
   rect(c,0,0,1280,720,'#c8ecff',.67*(1-w));
  }
 }
 function lock(c,img,age,final){
  // Painter's contact point differs in the close-up and in the aerial wide.
  const x=final?636:633,y=final?311:353;
  const p=part(age,0,final?1160:820),k=part(age,122,0);
  const zoom=1.025+.17*k+(final?.27:.1)*p*p;
  const shake=k*6+(final?p*p*5:0);
  c.save();c.translate(x+sin(age*.14)*shake,y+cos(age*.117)*shake);
  c.scale(zoom,zoom);c.translate(-x,-y);
  cover(c,img,0,0,1280,720);
  c.save();c.globalCompositeOperation='lighter';
  for(let j=0;j<3;j++)sparks(c,x,y,((age+j*171)%520)/520,final?450:269,gold,27,j+1);
  const wave=part(age,0,425);
  if(!final){
   for(const s of [-1,1]){
    const u=x+s*224*wave,v=y-207*wave;
    arc(c,x,y,u,v,2.56,Math.floor(age/66)+s,s>0?blue:red,.94);
    star(c,u,v,53,s>0?sky:red,.84);
   }
   star(c,406,264,20,sky,part(p,.48,.76),.05);
   star(c,898,281,18,red,part(p,.48,.76),-.22);
  }else{
   // Electricity races back up each shaft as the two forces balance.
   for(let i=0;i<3;i++){
    const seed=Math.floor(age/69)+43*i;
    arc(c,x,y,328+i*30,40+i*35,3,seed,blue,p);
    arc(c,x,y,981-i*30,195+i*28,2,seed+15,red,p);
   }
   glow(c,x,y,p**4*438,gold,.8);
   star(c,x,y,42+p**5*270,ivory,1,.2);
  }
  star(c,x,y,60+76*k,gold,1,age*.0008);
  c.restore();c.restore();
  if(age<325)shock(c,x,y,age/325,646,gold,.85);
  if(!final)rush(c,x,y,part(age,625,879),gold,3);
 }
 function draw(c,art,t){
  rect(c,0,0,1280,720,'#030517');
  if(t<674&&ready(art.faceoff)){
   const p=part(t,0,674);
   c.save();c.translate(640,217);c.scale(1+.046*p,1+.046*p);c.translate(-640,-217);
   cover(c,art.faceoff,0,0,1280,720);
   const glimmer=t<300?part(t,65,285):part(t,302,535);
   star(c,1236,195,103,red,sin(glimmer*PI));
   star(c,386,181,41,sky,part(t,324,595),.24);
   glint(c,385,181,135,2,.22,sky,part(t,396,620));
   c.restore();
   const edge=out(part(t,0,201))*part(t,684,528);
   rect(c,0,0,1280,195*(1-edge),'#050419');
   rect(c,0,720,1280,-(310-185*edge),'#050419');
   rush(c,640,306,part(t,437,688),sky);
  }else if(t>=beats[0]&&t<1900&&ready(art['first-spark']))lock(c,art['first-spark'],t-beats[0],false);
  else if(t>=beats[11]&&t<release&&ready(art['blade-lock']))lock(c,art['blade-lock'],t-beats[11],true);
  else{
   arena(c,art,t);
   rush(c,640,350,part(t,750,1050),sky);
   rush(c,541,320,part(t,6670,7038),gold);
  }
  for(const at of [674,1040,1900,7020]){
   const a=1-part(Math.abs(t-at),0,102);
   if(!a)continue;
   const angle=at===1900?.74:-.54;
   c.save();c.globalCompositeOperation='lighter';
   glow(c,640,355,372,sky,.73*a);
   for(let i=-3;i<=3;i++)glint(c,640,355+47*i,1150,(i?3:24)*a,angle,sky,a*.8);
   glint(c,640,355,1150,10*a,angle,ivory,a);
   star(c,640,355,182*a,gold,a,angle+1.54);c.restore();
  }
  const h=27*part(t,0,210)*part(t,duration,release);
  rect(c,0,0,1280,h,'#040410');rect(c,0,720,1280,-h,'#040410');
 }
 const contacts=['kuLock','kuParry','kuCross','kuTip','kuCut','kuCross',
  'kuParry','kuWard','kuWard','kuButt','kuLock','kuCross'];
 const rates=[.94,1.04,1.06,.98,1.08,.97,1.09,.92,1.1,.95,.89,.9];
 const cues=[[86,'kuRuby',.94],[312,'kuRuby',1.04],[648,'kuRush',.96],
  ...beats.map((at,i)=>[at,contacts[i],rates[i]]),
  [1070,'jfBolt',.91],[1918,'kuEdge'],[2462,'kuEdge',1.09],[2870,'kuRush',.96],
  [3525,'jfFork',1.14],[4062,'kuEdge',1.04],[4499,'jfRelic'],[5581,'kuEdge',.91],
  [6090,'jfRise'],[6750,'kuRush',.86],[7110,'jfStatic'],[7601,'kuVoid',.93],
  [release,'kuEnd',.94],[release+54,'zeus',.94]].sort((a,b)=>a[0]-b[0]);
 // Tall phones keep the whole duel between two opposing close-ups. The
 // eye lights respond to the same contacts as the spears in the middle.
 function portrait(c,art,t,h){
  const margin=(h-720)*.5;
  const last=beats.findLastIndex(b=>b<=t);
  const age=last<0?999:t-beats[last],pulse=part(age,255,0);
  const exit=part(t,duration,release);
  const strength=part(t,355,986)*exit;
  rect(c,0,0,1280,h,'#020518');
  for(const side of [-1,1]){
   const jeff=side===-1,ink=jeff?blue:red,edge=jeff?sky:'#ff8d8b';
   const y=jeff?0:h-margin;
   c.save();c.translate(0,y);c.beginPath();c.rect(0,0,1280,margin);c.clip();
   cover(c,art.battlement,0,0,1280,margin,.5,jeff?.1:.85);
   const face=art.faceoff,z=Math.max(2.28,margin/491)*(1+.058*pulse+.082*t/duration);
   const x=jeff?382:901,v=jeff?186:204;
   const dx=(jeff?774:506)-x*z+side*(134-161*strength);
   const dy=Math.max(margin-720*z,Math.min(0,margin*(jeff?.47:.54)-v*z));
   if(ready(face)){
    c.save();c.globalAlpha=.88*strength;
    c.drawImage(face,dx,dy,1280*z,720*z);c.restore();
   }
   rect(c,0,0,1280,margin,jeff?'#010b2d':'#210112',.55-.26*strength-.12*pulse);
   const u=dx+x*z,w=dy+v*z;
   const a=strength*(.46+pulse*.52);
   star(c,u,w,58+117*pulse,ink,a,.25*side);
   glint(c,u,w,513,6,side*.082,edge,a);
   const border=jeff?margin:0;
   const fade=c.createLinearGradient(0,border,0,border+side*Math.min(327,margin*.83));
   fade.addColorStop(0,'#03051b');fade.addColorStop(1,'#03051b00');
   rect(c,0,0,1280,margin,fade);
   for(let j=0;j<3;j++){
    const start=jeff?0:1280;
    const d=49+j*76;
    const y=border+side*d*(1+.24*sin(t*.003+j));
    arc(c,start,y,start-side*(390+j*120+204*pulse),border+side*27,2.9,j+Math.floor(t/92),ink,.61);
   }
   glow(c,u,border,442,ink,.63,.42);
   glint(c,u,border+side*4,984,8,0,ivory,.84);
   if(margin>370){
    const px=jeff?295:987;
    const py=border+side*121;
    glow(c,px,py,341,'#020414',.93,.37);
    jeffArt.title(c,px,py,jeff?'ジェフ':'八神 久遠','',439,69,edge);
   }
   c.restore();
  }
  c.save();c.translate(0,margin);c.beginPath();c.rect(0,0,1280,720);c.clip();
  if(margin>250){
   // The black cinema matte on desktop becomes the boundary of each panel.
   c.translate(640,360);c.scale(1.073,1.073);c.translate(-640,-360);
  }
  draw(c,art,t);
  c.restore();
 }
 function start(root){
  const battle=root.querySelector('.battle');
  if(!battle||root.querySelector('.jfClash')||!motion||matchMedia('(prefers-reduced-motion: reduce)').matches)return;
  const art=assets();
  const layer=document.createElement('div');
  layer.className='jfClash';
  layer.innerHTML='<canvas width="1280" height="720" aria-hidden="true"></canvas><button type="button">スキップ　»</button>';
  const canvas=layer.querySelector('canvas');
  const c=canvas.getContext('2d');
  if(!c)return;
  let height=720;
  function resize(){
   const box=battle.getBoundingClientRect();
   if(!box.width||!box.height)return;
   height=Math.max(720,Math.round(box.height*1280/box.width));
   const zoom=battleArt.sizeEffect(canvas,box,height);
   c.setTransform(zoom,0,0,zoom,0,0);
  }
  resize();
  const view=new ResizeObserver(resize);view.observe(battle);
  const choice=battle.querySelector('.jfChoice'),skip=layer.querySelector('button');
  const speed=effectSpeed(),wasInert=battle.inert,oldVisibility=choice?.style.visibility;
  let frame,next=0,lastTime,closed=false,t=0;
  battle.inert=true;
  if(choice)choice.style.visibility='hidden';
  root.append(layer);
  const playing=[];
  function finish(){
   if(closed)return;
   closed=true;
   cancelAnimationFrame(frame);view.disconnect();layer.remove();
   if(choice)choice.style.visibility=oldVisibility;
   battle.inert=wasInert;
   if(t<duration)for(const stop of playing)stop?.();
  }
  skip.onclick=e=>{e.stopPropagation();finish()};
  function tick(now){
   if(!layer.isConnected||!motion)return finish();
   // Stalled frames never play multiple sword strikes at once. A slow
   // download gets a short grace period with the faceoff still in view.
   const dt=Math.min(104,(now-(lastTime??now))*speed);
   lastTime=now;
   if(t<600||ready(art.duelist)&&ready(art['first-spark'])||now-started>1300)t+=dt;
   if(t>=duration)return finish();
   try{
    while(next<cues.length&&cues[next][0]<=t){
     const [,id,rate]=cues[next++];playing.push(gameAudio.play(id,rate));
    }
    if(height>771)portrait(c,art,t,height);
    else draw(c,art,t);
    canvas.style.opacity=String(part(t,duration,duration-275));
   }catch(error){finish();throw error}
   frame=requestAnimationFrame(tick);
  }
  const started=performance.now();
  frame=requestAnimationFrame(tick);
 }
 // A brief response to each of Kuon's lines. The gem, eyes and lightning
 // follow the cover crop, so advancing the text never waits for the effect.
 function omen(host,line){
  host.querySelector('.jfOmen')?.remove();
  if(!motion||matchMedia('(prefers-reduced-motion: reduce)').matches)return;
  const box=host.getBoundingClientRect();
  if(!box.width||!box.height)return;
  const canvas=document.createElement('canvas'),c=canvas.getContext('2d');
  if(!c)return;
  const h=1280*box.height/box.width;
  const zoom=battleArt.sizeEffect(canvas,box,h);
  canvas.className='jfOmen';canvas.setAttribute('aria-hidden','true');
  host.append(canvas);
  const style=getComputedStyle(host);
  const s=style.backgroundSize==='cover'?Math.max(1,h/720):h*.76/720;
  const x=(1280-1280*s)*parseFloat(style.backgroundPositionX)/100;
  const y=(h-720*s)*parseFloat(style.backgroundPositionY)/100;
  const art=battleArt.image('jeff/kuon-encounter.png');
  const speed=effectSpeed(),ms=[0,1090,1200,1140][line];
  const cues=line===2?[[64,'kuRuby',1.16],[277,'kuRuby',.9],[413,'jfArc',.86]]:
   line===3?[[105,'kuShade',.84]]:[];
  let origin,next=0;
  function frame(now){
   if(!canvas.isConnected||!motion||!host.querySelector('.conversation'))return canvas.remove();
   if(!ready(art)){
    if(!art?.complete)return requestAnimationFrame(frame);
    return canvas.remove();
   }
   origin??=now;
   const t=(now-origin)*speed;
   if(t>=ms)return canvas.remove();
   while(next<cues.length&&cues[next][0]<=t){
    const [,id,rate]=cues[next++];gameAudio.play(id,rate);
   }
   c.clearRect(0,0,canvas.width,canvas.height);
   c.save();c.scale(zoom,zoom);
   const p=t/ms,a=Math.sin(p*PI);
   rect(c,0,0,1280,h,line===3?'#280011':'#040925',a*(line===1?.21:.42));
   c.translate(x,y);c.scale(s,s);
   if(line===1){
    star(c,355,151,53+18*a,red,a,-.21);
    glint(c,663,173,174,2,-.035,'#ff3e54',.69*a);
   }else if(line===2){
    const f=part(Math.abs(t-108),119,0)+part(Math.abs(t-325),168,0);
    star(c,355,151,35+111*f,red,a*.36+f,.21);
    const flash=out(part(t,337,493))*part(t,1067,546);
    if(flash>0){
     const seed=Math.floor(t/82);
     for(let j=0;j<4;j++){
      const endpoint=j%2?906+j*69:114+j*133;
      arc(c,endpoint-150,0,endpoint,332+j*33,3.1,seed+j,blue,flash);
     }
     glow(c,350,151,338,blue,.69*flash);
     glint(c,355,151,427,4,.06,sky,flash);
     sparks(c,355,151,part(t,403,1103),340,sky,43,7);
    }
   }else{
    const f=out(part(t,38,234))*part(t,1101,412);
    for(const u of [634,695])star(c,u,174,23+13*f,red,f,.03);
    glint(c,666,174,312,2.6,-.018,'#ff334b',f);
    star(c,355,151,146,red,f,.12);
    sweep(c,663,385,435,.3,-.2,t*.004,3.5,8,red,.63*a);
    sparks(c,355,201,p,483,'#ff844c',49,2,-.39);
   }
   c.restore();requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);
 }
 return {start,preload,draw,beats,cues,duration,assets,omen};
})();

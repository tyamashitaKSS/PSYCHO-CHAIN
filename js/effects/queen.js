'use strict';
// Queen cinematics run on the same clock as strike feedback, casualty fades and SE.
const queenFX=(()=>{
 const scenes={
  white:{title:'赦し',sub:'白の巨剣',point:[.79,.83],colors:['#fff9ce','#ffffff','#ffcd81','#d7d7ff']},
  black:{title:'断罪',sub:'黒の巨剣',point:[.81,.73],colors:['#ed4166','#ffe0a3','#a34de7','#ff8eac']},
  revoke:{title:'恩赦撤回',sub:'赤の女王',point:[.52,.48],colors:['#ff3c61','#ffeda8','#d77a4c','#fc91bb']},
  law:{title:'制定',sub:'赤の女王',ms:1210,hit:465,point:[.71,.6],colors:['#f3b457','#c64069','#fff7d4']},
  accuse:{title:'冤罪',ms:380,hit:180},sentence:{title:'刑罰',ms:380,hit:180},
  evolve:{title:'進化',ms:570,hit:160},silence:{title:'沈黙命令'},
  reign:{title:'絶対王政',ms:800,hit:220}
 };
 const src=key=>'assets/images/queen/'+key+'.webp';
 // Enlarge the blade about its tip, leaving the ward, sweep and contact point fixed.
 const bladeScale=1.1;
 const sword=(color,level=3,history=0)=>'<i class="rqSword '+color+'" data-form="'+level+'" data-rank="'+Math.min(history,4)+'" aria-hidden="true"></i>';
 const insignia=()=>loadStrip('regalia');
 const reduced=()=>matchMedia('(prefers-reduced-motion: reduce)').matches;
 const clamp=x=>Math.max(0,Math.min(1,x));
 const curve=x=>{const n=clamp(x);return n*n*(3-2*n)};
 const seq=(at,a,b)=>curve((at-a)/(b-a));
 const speed=()=>typeof effectSpeed==='function'?effectSpeed():1;
 const origin=(node,host,x,y)=>{
  if(!node)return [x,y];
  const r=node.getBoundingClientRect(),b=host.getBoundingClientRect();
  return [(r.left+r.width/2-b.left)/b.width,(r.top+r.height*.5-b.top)/b.height];
 };
 Object.assign(scenes,{
  forgeWhite:{...scenes.white,title:'白の巨剣',sub:'全体斬撃',art:'white'},
  forgeBlack:{...scenes.black,title:'黒の巨剣',sub:'単体斬撃',art:'black'},
  forgeRed:{...scenes.black,title:'紅の巨剣',sub:'白黒の戴冠',art:'red',colors:['#ff2347','#fff2b2','#f93922','#ffc755']},
  forgeCross:{...scenes.revoke,title:'交差斬り',sub:'白と黒の巨剣',art:'revoke'}
 });
 const actions=['black','white','revoke','silence'];
 actions.push('forgeWhite','forgeBlack','forgeCross','forgeRed');
 function duration(kind,n,compact=reduced()){
   if(actions.includes(kind))return compact?450:queenSwing.plan(kind,n).ms;
   if(compact)return kind==='law'?460:['accuse','sentence'].includes(kind)?0:280;
   return scenes[kind]?.ms||0;
 }
 function timing(events){
   if(typeof queenRose!=='undefined'&&events.some(e=>e[2]==='queen'&&e[1]==='forgeRose'))return queenRose.timing(events,reduced());
   const practice=events.find(e=>e[2]==='queen'&&['forgeSalvo','forgeOrder'].includes(e[1]));
   if(practice){
    const impact=reduced()?80:practice[1]==='forgeOrder'?260:281,delays=new Map();
    for(const e of events)if(['hit','shield','down'].includes(e[2]))delays.set(e,impact);
    return {impact,delays,royal:practice[1],lances:new Set(),hits:[],piercing:false};
   }
   const cue=events.find(e=>e[2]==='queen'&&actions.includes(e[1]));
   if(!cue)return null;
   const key=cue[1],plan=queenSwing.plan(key,cue[3]),compact=reduced(),impact=compact?120:plan.hit;
   const delays=new Map();
   for(const e of events)if(e[2]==='hit'||e[2]==='shield')delays.set(e,impact);
   let blades;
   if(scenes[key].art){
    // Simultaneous white and black damage belongs to one sound and impact.
    // Keep separate number lanes even when the same attack is repeated.
    blades=new Map();
    const seen=new Map();
    for(const event of events)if(event[2]==='hit'&&event[0]>=0){
     const i=event[0],index=seen.get(i)||0,echo=cue[5]?.echo;
     const paired=key==='forgeCross'&&i===cue[5]?.target||!!echo&&i===(echo.color==='black'?echo.target:cue[5].target);
     const follow=echo&&(paired?index===1:key==='forgeBlack'&&index===0);
     if(follow)delays.set(event,impact+(compact?70:145));
     const dark=echo?(follow?echo.color==='black':key==='forgeBlack'):key==='forgeBlack'||(paired&&index%2===1);
     seen.set(i,index+1);
     blades.set(event,{dark,paired,pass:paired?Math.floor(index/2):index});
    }
   }
   return {royal:key,impact,delays,blades,royalCuts:compact?[]:plan.accents,lances:new Set(),hits:[],piercing:false};
 }
 // The six sprites occupy fixed boxes around optical centers, with no scale jump on evolution.
 const atlas=()=>loadStrip('swords');
 // Warm the current form when it takes its place over the throne. A slow
 // connection can finish during the cut-in, before the first moving cel.
 const strips=new Map();
 function loadStrip(name){
   if(typeof battleArt!=='undefined'&&battleArt.texture)return battleArt.texture('queen/'+name+'.webp');
   if(!strips.has(name)){
     const img=new Image();
     img.decoding='async';img.src=src(name);strips.set(name,img);
     img.decode?.().catch(()=>{});
   }
   return strips.get(name);
 }
 const stripNames=form=>form===4?['red','red-sword','cleave-petals']:['black','white'].flatMap(t=>[queenSwing.celName(t,form),queenSwing.burstName(t)]);
 const stripsFor=form=>stripNames(form).map(name=>'queen/'+name+'.webp');
 const prepare=form=>stripNames(form).map(loadStrip);
 function sheetFor(name,art){
   return art?.['queen/'+name+'.webp']||loadStrip(name);
 }
 function blade(ctx,color,form,x,y,length,angle,alpha=1,tex=atlas()){
  if(color==='red'){
   const img=loadStrip('red-sword');
   if(!img.naturalWidth)return;
   ctx.save();ctx.globalAlpha*=alpha;ctx.translate(x,y);ctx.rotate(angle);
   ctx.drawImage(img,-length/3,-length*.22,length*2/3,length);ctx.restore();
   return;
  }
  if(!tex.naturalWidth)return;
  const col=[256,627,997][form-1],black=color==='black';
  ctx.save();ctx.globalAlpha*=alpha;ctx.translate(x,y);ctx.rotate(angle);
  const w=length*290/620;
  const scale=tex.naturalWidth/1254;
  ctx.drawImage(tex,(col-145)*scale,(black?629:0)*scale,290*scale,620*scale,-w/2,-length*.22,w,length);ctx.restore();
 }
 // A seeded shower of glints and petals: the initial impulse, gravity, spin and
 // projected size differ per fragment. No combat randomness enters the renderer.
 function spray(c,w,h,t,x,y,colors,n=84,down=0){
  if(t<0||t>1)return;
  c.save();c.globalCompositeOperation='lighter';
  for(let i=0;i<n;i++){
   const a=i*2.39996+x*17+y*7,depth=.42+(i*73%131)/116,s=depth*w*.0036,
     u=clamp((t-(i%13)*.011)*1.17),d=(1-Math.exp(-3.5*u))*(.08+(i*29%47)/120)*depth;
   if(!u||u===1)continue;
   const dx=Math.cos(a)*d*w,dy=Math.sin(a)*d*h*1.3+(down+.11)*u*u*h;
   c.save();c.translate(w*x+dx,h*y+dy);c.rotate(a+(i%2?u*8:0));
   c.globalAlpha=clamp((1-u)*1.4);c.fillStyle=colors[i%colors.length];
   if(i%4===0){
    c.beginPath();c.moveTo(-s*1.65,0);c.quadraticCurveTo(s,-2*s,s*1.9,0);
    c.quadraticCurveTo(-s,1.5*s,-s*1.65,0);c.fill();
   }else c.fillRect(-s,0,s*(1+6*(1-u)),Math.max(.7,s*.28));
   c.restore();
  }
  c.restore();
 }
 // The 72 ticks and their diamonds are rigid. Store their vector outlines
 // at a common radius and apply the live rotation, aspect and stroke width.
 let clockFace;
 function clockPaths(){
  const ticks=new Path2D(),diamonds=new Path2D();
  const long=new Path2D(),short=new Path2D();
  long.rect(-.5,-99,1,19);short.rect(-.2,-99,.4,4.4);
  const diamond=new Path2D('M0 -104.4L-3.2 -93.4 0 -80 3.2 -93.4Z');
  for(let i=0;i<72;i++){
   const rotation=new DOMMatrix().rotate((i+1)*5),major=i%6===0;
   ticks.addPath(major?long:short,rotation);
   if(major)diamonds.addPath(diamond,rotation);
  }
  return {ticks,diamonds};
 }
 function circle(c,x,y,r,spin,color,alpha,stretch=1){
  if(alpha<=0||r<=0)return;
  c.save();c.translate(x,y);c.scale(1,stretch);c.rotate(spin);
  c.globalAlpha=alpha;c.strokeStyle=c.fillStyle=color;c.lineWidth=Math.max(1,r*.004);
  for(const k of [.87,.91,1]){
   c.beginPath();c.arc(0,0,r*k,0,Math.PI*2);c.stroke();
  }
  const {ticks,diamonds}=clockFace??=clockPaths();
  c.scale(r/100,r/100);c.lineWidth*=100/r;
  c.fill(ticks);c.stroke(diamonds);
  c.restore();
 }
 function flash(c,w,h,x,y,strength,color){
  if(strength<=0)return;
  c.save();c.translate(w*x,h*y);c.globalAlpha=strength;c.globalCompositeOperation='lighter';
  const r=w*.34,g=c.createRadialGradient(0,0,0,0,0,r);
  g.addColorStop(0,'#fff');g.addColorStop(.1,color);g.addColorStop(1,color+(color.length===4?'0':'00'));
  c.fillStyle=g;c.fillRect(-r,-r,2*r,2*r);
  c.scale(1,.036);c.scale(2.6,2.6);c.fillRect(-r,-r,2*r,2*r);c.restore();
 }
 function makeSurface(host,kind,html){
  const node=document.createElement('div');
  node.className='rqFX rqFX-'+kind;
  node.setAttribute('aria-hidden','true');node.innerHTML=html+'<canvas></canvas>';
  // The overlay fills its positioned host (inset:0). Size its backing
  // store before insertion so that the new title only needs one layout.
  const w=host.clientWidth||1280,h=host.clientHeight||720;
  const canvas=node.querySelector('canvas'),ctx=canvas.getContext('2d');
  const ratio=typeof battleArt!=='undefined'&&battleArt.overlayScale?battleArt.overlayScale(w,h):Math.min(devicePixelRatio||1,1920/w,2);
  canvas.width=Math.ceil(w*ratio);canvas.height=Math.ceil(h*ratio);ctx.scale(ratio,ratio);
  host.append(node);
  return {node,ctx,w,h};
 }
 function clock(node,ms,paint,done,review){
  if(review){
   review.paint=at=>{if(node.isConnected)paint(at,at/ms)};
   review.close=()=>{node.remove();done?.()};
   return;
  }
  const start=performance.now(),rate=speed();
  function draw(now){
   if(!node.isConnected){done?.();return}
   const at=Math.min(ms,Math.max(0,now-start)*rate);
   if(at>=ms){node.remove();done?.();return}
   paint(at,at/ms);
   requestAnimationFrame(draw);
  }
  draw(start);
 }
 // Three rigid parts of the same transparent character sheet meet at the
 // wrist and first knuckle. The fingertip writes the arc, the throne stays still.
 const pose=()=>loadStrip('stance');
 function commandPose(c,img,u,color){
  if(!(u>0&&u<1)){c.drawImage(img,0,0,1024,1536);return}
  const stroke=seq(u,.04,.34),recovery=seq(u,.38,.82);
  const wrist=-.22*stroke+.36*seq(u,.34,.47)-.14*recovery;
  const index=-.15*seq(u,.03,.24)+.22*seq(u,.29,.49)-.07*seq(u,.48,.92);
  function outline(ctx){
   ctx.moveTo(793,454);ctx.lineTo(798,483);ctx.lineTo(839,501);
   ctx.lineTo(958,514);ctx.lineTo(993,329);ctx.lineTo(805,346);ctx.closePath();
  }
  function finger(ctx){
   ctx.moveTo(866,420);ctx.lineTo(873,441);ctx.lineTo(900,432);
   ctx.lineTo(975,419);ctx.lineTo(972,377);ctx.lineTo(873,392);ctx.closePath();
  }
  c.save();
  c.beginPath();c.rect(0,0,1024,1536);outline(c);
  c.clip('evenodd');c.drawImage(img,0,0,1024,1536);c.restore();
  c.save();c.translate(818,488);c.rotate(wrist);c.translate(-818,-488);
  c.save();c.beginPath();outline(c);finger(c);c.clip('evenodd');
  c.drawImage(img,0,0,1024,1536);c.restore();
  c.translate(870,431);c.rotate(index);c.translate(-870,-431);
  c.save();c.beginPath();finger(c);c.clip();c.drawImage(img,0,0,1024,1536);c.restore();
  const a=seq(u,0,.25)*(1-seq(u,.47,.92));
  if(a>0){
   c.globalAlpha=a;c.lineCap='round';c.shadowColor=color;c.shadowBlur=14;
   c.lineWidth=4;c.strokeStyle='#fff0c6';c.fillStyle='#fff8ee';
   c.translate(951,408);
   c.beginPath();c.arc(-82,23,87,-.27-.69*seq(u,.32,.55),-.27);c.stroke();
   c.rotate(u*2);
   c.beginPath();
   for(let i=0;i<8;i++){
    const r=i%2?5:i%4?19:36;
    c.lineTo(r*Math.cos(i*Math.PI/4),r*Math.sin(i*Math.PI/4));
   }
   c.closePath();c.fill();
  }
  c.restore();
 }
 function gesture(root,host,kind){
  const chair=root?.querySelector?.('.rqChair')||host.querySelector('.hero .rqChair');
  if(!chair||reduced())return;
  const img=pose();
  if(!img.naturalWidth)return;
  chair.querySelector('canvas')?.remove();
  const node=document.createElement('canvas'),c=node.getContext('2d');
  node.height=Math.max(192,Math.min(1536,Math.ceil(chair.clientHeight*devicePixelRatio/3)*3));
  node.width=node.height*2/3;
  c.scale(node.width/1024,node.height/1536);
  chair.append(node);
  clock(node,kind==='law'?405:330,(_,u)=>{
   c.clearRect(0,0,1024,1536);
   commandPose(c,img,u,kind==='black'||kind==='sentence'?'#ff2b71':'#ffce65');
  });
 }
 function seal(host,kind,actor,compact){
  if(compact)return 0;
  const {node,ctx:c,w,h}=makeSurface(host,kind,'');
  const [x,y]=origin(actor?.querySelector?.('.rqChair')||host.querySelector('.hero .rqChair'),host,.22,.33);
  const ink=kind==='sentence'?'#dd6597':'#f1bf77',ms=scenes[kind].ms;
  const points=Array.from(host.querySelectorAll('.foe .sprite'),e=>origin(e,host,.77,.33));
  clock(node,ms,(_,p)=>{
   c.clearRect(0,0,w,h);
   const open=seq(p,.11,.55),fade=1-seq(p,.62,1);
   if(!open)return;
   const start=[x+.041,y-.085],r=Math.min(h*.066,w*(points.length<3?.05:.04));
   for(const [u,v] of points){
    const a=u*w,b=v*h;
    c.save();
    c.globalAlpha=.75*open*fade;c.strokeStyle=ink;
    c.lineWidth=Math.max(1,r*.028);
    const px=p=>w*(start[0]+(u-start[0])*p),py=p=>h*(start[1]+(v-start[1])*p-p*(1-p)*.23);
    c.beginPath();
    const tail=seq(p,.23,.73);
    for(let i=0;i<=18;i++){const t=tail+(open-tail)*i/18;c.lineTo(px(t),py(t))}
    c.stroke();
    if(p<.7){c.fillStyle='#fffccc';c.beginPath();c.arc(px(open),py(open),2,0,7);c.fill()}
    c.restore();
    if(p<.39)continue;
    const strength=seq(p,.39,.6)*fade;
    circle(c,a,b,r*(.65+.6*open),p,ink,.9*strength);
    c.save();c.translate(a,b);c.rotate(-.22);
    c.globalAlpha=strength;c.fillStyle='#370e25ce';c.beginPath();c.arc(0,0,r*.84,0,7);c.fill();
    c.font='bold '+Math.max(10,r*1.09)+'px "Yu Mincho",serif';c.fillStyle='#fff1cb';
    c.textAlign='center';c.textBaseline='middle';c.fillText(kind==='sentence'?'刑':'罪',0,0);
    c.restore();
   }
  });
  return ms;
 }
 function decree(host,n,compact,actor){
  gesture(actor,host,'law');
  const special=n===0,law=special?'赤の玉座':n===13?'XIII':cards[queenKit.lawID(n)].name;
  const title='第'+n+'条　制定';
  const {node,ctx:c,w,h}=makeSurface(host,'law','<div class="rqBand"><i></i><b></b></div>'+
    '<div class="rqLawTitle"><strong>'+title+'</strong><small>'+law+'</small></div>');
  const band=node.querySelector('.rqBand'),text=node.querySelector('.rqLawTitle');
  const ms=compact?460:scenes.law.ms;
  clock(node,ms,(at,p)=>{
   const reveal=compact?1:seq(p,.12,.285),end=1-seq(p,.81,1);
   node.style.opacity=seq(p,compact?0:.09,compact?.065:.17)*end;
   band.style.clipPath='inset(0 '+(1-reveal)*100+'% 0 0)';
   text.style.opacity=compact?1:seq(p,.2,.36);
   if(compact)return;
   text.style.transform='translateY('+(1-seq(p,.2,.4))*18+'%)';
   c.clearRect(0,0,w,h);
   const seal=seq(p,.21,.39);
   circle(c,.76*w,.655*h,.21*h,.27*p,'#fadd8d',.48*seal);
   flash(c,w,h,.76,.62,Math.max(0,1-Math.abs(at-465)/150)*.63,'#fac867');
   spray(c,w,h,(p-.34)*1.55,.76,.62,scenes.law.colors,46);
  });
  return ms;
 }
 // Screen-space poses use the same cropped blades as the resting sprite.
 function atRest(element,node,w,h,from,tone){
   const side=tone==='white'?-1:1;
   if(!element)return [(from[0]+side*.08)*w,(from[1]-.14)*h,Math.min(w*.32,h*.45),side*.15];
   const rect=element.getBoundingClientRect(),bounds=node.getBoundingClientRect();
   const m=new DOMMatrixReadOnly(getComputedStyle(element).transform);
   const a=Math.atan2(m.b,m.a),x=w/bounds.width,y=h/bounds.height;
   const length=rect.height*y/(Math.abs(Math.cos(a))+Math.abs(Math.sin(a))*(tone==='red'?2/3:290/620));
   return [(rect.left+rect.width/2-bounds.left)*x+.28*length*Math.sin(a),
     (rect.top+rect.height/2-bounds.top)*y-.28*length*Math.cos(a),length,a];
 }
 function glint(c,x,y,r,angle,ink,opacity){
   if(opacity<=0)return;
   c.save();c.translate(x,y);c.rotate(angle);c.globalCompositeOperation='lighter';
   const light=c.createRadialGradient(0,0,0,0,0,r);
   light.addColorStop(0,'#fff');light.addColorStop(.23,ink);light.addColorStop(1,ink+'00');
   c.fillStyle=light;c.globalAlpha=opacity*.64;c.fillRect(-r,-r,2*r,2*r);
   c.globalAlpha=opacity;
   const ray=c.createLinearGradient(-r,0,r,0);
   ray.addColorStop(0,ink+'00');ray.addColorStop(.32,ink+'bf');ray.addColorStop(.46,'#fff6da');
   ray.addColorStop(.5,'#fff');ray.addColorStop(.54,'#fff6da');ray.addColorStop(.68,ink+'bf');ray.addColorStop(1,ink+'00');
   c.fillStyle=ray;
   for(let i=0;i<4;i++){
     c.rotate(Math.PI/4);c.save();
     c.scale([.63,.93,.62,2.42][i],i===3?1:.74);
     c.beginPath();c.moveTo(-r,0);c.lineTo(0,-r*.043);
     c.lineTo(r,0);c.lineTo(0,r*.043);c.closePath();c.fill();c.restore();
   }
   c.restore();
 }
 // A curved, tapering edge and an afterimage of the actual moving blade.
 // Subdivide the angular interval rather than connecting the previous two frames.
 function ribbon(c,cut,time,echo=false){
   const dt=time-cut.at;
   if(dt< -cut.pre||dt>cut.post+173)return;
   const phase=t=>queenSwing.phase(cut,t);
   const head=phase(dt),tail=phase(dt-(cut.last?233:207));
   const alpha=seq(dt,-cut.pre,-cut.pre*.23)*(1-seq(dt,cut.stop+36,cut.post+173))*(echo?.56:1);
   if(!alpha)return;
   const white=cut.tone==='white',ink=white?'#ffc76c':'#f82059',edge=white?'#fffada':'#ffc1a2';
   const size=cut.length*(echo?.68:1),count=26;
   const points=[];
   for(let j=0;j<=count;j++){
     const s=j/count,[x,y,a]=queenSwing.arc(cut,tail+(head-tail)*s);
     const width=Math.pow(Math.sin(s*Math.PI),.7)*(.66+.34*s)*size;
     points.push([x,y,Math.sin(a)*width,-Math.cos(a)*width]);
   }
   c.save();c.lineJoin='round';c.lineCap='round';
   function strip(near,far,color,opacity){
     c.globalAlpha=alpha*opacity;c.fillStyle=color;c.beginPath();
     for(const [x,y,dx,dy] of points)c.lineTo(x+dx*near,y+dy*near);
     for(let j=count;j>=0;j--){
       const [x,y,dx,dy]=points[j];c.lineTo(x+dx*far,y+dy*far);
     }
     c.closePath();c.fill();
   }
   strip(-.019,.225,white?'#6aadff':'#380825',.42);
   c.globalCompositeOperation='lighter';
   strip(-.055,.26,white?'#80d3ff':'#eb0c55',.085);
   strip(-.033,.17,ink,.15);strip(-.018,.103,ink,.2);strip(-.009,.056,ink,.46);
   strip(-.004,.02,ink,.68);strip(-.002,.009,'#fffdf4',.95);
   strip(.089,.092,edge,.72);strip(.15,.152,edge,.49);strip(-.026,-.024,edge,.44);
   for(let i=1;i<19;i++){
     const j=i*7%count,[x,y,dx,dy]=points[j],slip=(i*13%21)/115-.055;
     const [nextX,nextY]=points[j+1];
     c.globalAlpha=alpha*(.44+i%5*.12);c.strokeStyle=i%2?edge:'#fffdf3';
     c.lineWidth=Math.max(.63,size*(i%4?.0015:.0034));
     c.beginPath();c.moveTo(x+dx*slip,y+dy*slip);
     c.lineTo(x+dx*slip+(nextX-x)*1.85,y+dy*slip+(nextY-y)*1.85);c.stroke();
   }
   c.restore();
   const [x,y,angle]=queenSwing.arc(cut,head);
   if(dt<cut.post)glint(c,x,y,size*.063,angle,ink,alpha);
   if(dt>=0)glint(c,cut.x,cut.y,size*(cut.last?.18:.128),queenSwing.styles[cut.style][0],ink,
     (1-seq(dt,cut.stop*.52,cut.stop+113))*(echo?.7:.93));
 }
 // Draw a complete animation cel at its measured point. The same registration
 // drives the live attack, delayed silhouettes, replays and the gravity scene.
 function paintSword(c,tone,form,pos,strength,tex,frame,art,opacity=1){
   const [x,y,length,angle]=pos,ink=tone==='white'?'#ffd680':'#ff295f';
   const [dx,dy]=queenSwing.point(tone,form,length,angle);
   const sheet=tone!=='red'&&frame&&sheetFor(queenSwing.celName(tone,form),art);
   const amount=sheet?.naturalWidth?frame.mix:0;
   c.save();c.globalAlpha*=opacity;
   if(opacity===1){c.shadowColor=ink;c.shadowBlur=length*.022}
   if(amount<1)blade(c,tone,form,...pos,1-amount,tex);
   if(amount>0){
     const p=queenSwing.framePose(tone,form,frame.index,pos),f=p.f;
     c.save();
     c.globalAlpha*=amount;c.translate(p.x,p.y);c.rotate(p.turn);c.scale(p.scale,p.scale);
     const scale=sheet.naturalWidth/1254;
     c.drawImage(sheet,f.sx*scale,f.sy*scale,f.w*scale,f.h*scale,f.sx-f.tx,f.sy-f.ty,f.w,f.h);
     c.shadowBlur=0;
     if(strength>0)glint(c,f.gx-f.tx,f.gy-f.ty,23,p.turn*.3,ink,strength*amount*.67);
     c.restore();
   }
   c.restore();
   if(strength>0){
     if(amount<1)glint(c,x,y,length*.051,angle,ink,strength*(1-amount)*.61);
     glint(c,x+dx,y+dy,length*.056,angle,ink,strength);
   }
 }
 // Petals and feathers have their own exposures. A delayed release makes
 // the fragments leave the tip exactly as the sword clears the cut.
 function burst(c,cut,time,art,echo=false){
   const age=time-cut.at,life=cut.last?322:217;
   if(age<0||age>=life)return;
   const sheet=sheetFor(queenSwing.burstName(cut.tone),art);
   if(!sheet?.naturalWidth)return;
   const t=age/life;
   const i=t<.04?0:t<.085?1:t<.14?2:t<.22?3:t<.34?4:t<.44?5:t<.62?6:t<.8?7:8;
   const white=cut.tone==='white';
   const col=i%3,row=Math.floor(i/3),size=cut.length*(echo?.45:cut.last?.88:.69);
   const cx=(white?[218,625,1034]:[211,628,1045])[col];
   const cy=(white?[224,625,1043]:[216,627,1054])[row];
   const left=col*418,top=row*418;
   c.save();c.translate(cut.x,cut.y);c.rotate(queenSwing.styles[cut.style][0]);
   c.globalAlpha=(1-seq(t,.55,1))*(echo?.65:.95);
   c.scale(size/418,size/418);
   const scale=sheet.naturalWidth/1254;
   c.drawImage(sheet,left*scale,top*scale,418*scale,418*scale,left-cx,top-cy,418,418);
   c.restore();
 }
 function judgment(host,kind,n,form,compact,actor,review,ledger,flight){
  if(!compact)prepare(form);
  const red=kind==='revoke',white=kind==='white',quick=kind==='silence';
  const scene=scenes[kind],plan=queenSwing.plan(kind,n),{first,hit}=plan;
  const cols=quick?scenes.white.colors:scene.colors;
  const art=scene.art||kind,forged=!!scene.art;
  const {node,ctx:c,w,h}=makeSurface(host,kind,quick?
   '<div class="rqCutTitle">'+scene.title+'　'+Number(n).toLocaleString('ja-JP')+'</div>':
   (compact?'<div class="rqVista"></div>':'<div class="rqWipe"><div class="rqVista"></div></div>')+
   '<div class="rqLegend"><small>'+
   scene.sub+'　'+['','Ⅰ','Ⅱ','Ⅲ','Ⅳ'][form]+'</small><strong>'+scene.title+'</strong><b>'+
   (forged?'累計鍛造　':white?'防御　':'全体　')+Number(n).toLocaleString('ja-JP')+'</b></div>'+
   '<div class="rqCutTitle">'+plan.title+(ledger?.echo?'・散華追撃':'')+'</div>');
  const plate=node.querySelector('.rqVista'),caption=node.querySelector('.rqLegend'),title=node.querySelector('.rqCutTitle');
  if(plate)plate.style.backgroundImage=typeof battleArt!=='undefined'&&battleArt.scene?
    battleArt.scene('queen/'+art+'.webp'):'url('+src(art)+')';
  const ms=compact?450:plan.ms;
  if(compact){
    if(plate)plate.style.opacity='.65';
    clock(node,ms,(_,p)=>{node.style.opacity=seq(p,0,.09)*(1-seq(p,.79,1))});
    return ms;
  }
  const chair=actor?.querySelector?.('.rqChair')||host.querySelector('.hero .rqChair');
  const from=origin(chair,node,.2,.36),cx=from[0]*w,cy=from[1]*h;
  const size=Math.min(w*.54,h*.57),radius=Math.min(size*.66,cy*.91);
  const shade=c.createLinearGradient(0,0,0,h);
  const horizon=h>w?.67:.54;
  shade.addColorStop(0,'#090517a3');shade.addColorStop(.27,'#0c04173d');
  shade.addColorStop(horizon,'#18041951');shade.addColorStop(horizon+.15,'#080412d1');
  shade.addColorStop(1,'#080414ec');
  const court=red?queenCourt.scene({host,node,c,w,h,n,plan,ledger,flight,hero:pose(),stamp:insignia(),commandPose,circle,glint,flash}):null;
  const aimed=forged&&(ledger?.black||ledger?.echo?.color==='black')&&host.querySelector('#unit'+(ledger.echo?.target??ledger.target)+' .sprite');
  const enemies=Array.from(host.querySelectorAll('.foe .sprite'));
  const victims=aimed&&kind==='forgeBlack'&&!ledger?.echo?[aimed]:enemies;
  const targets=court?.targets||victims.map(e=>origin(e,node,.73,.43))
   .map(([x,y])=>[x*w,y*h]);
  const preview=!targets.length;
  if(preview)targets.push([w*.744,h*.445]);
  const mark=targets[victims.indexOf(aimed)]||targets[Math.floor((targets.length-1)/2)];
  // Portrait formations can put an enemy less than one blade-length away.
  // Shorten the approach, never the contact: the tip still lands on the sprite.
  const reach=forged&&h>w&&!preview?Math.min(size,Math.max(size*.55,(mark[0]-cx)*1.19)):size;
  const narrow=Math.min(1,(size-reach)/Math.max(1,size*.30));
  const roseHit=forged&&typeof queenRose!=='undefined'&&queenRose.impact(c,loadStrip,kind,form,targets,mark,(size+reach)*.5);
  const home={},tracks={},blades=[],tex=atlas();
  const launch=quick?10:first-570;
  // Place the ward outside the queen, leaving her face clear.
  const wardX=Math.min(cx+radius,w*.83);
  const passes=plan.cuts.slice();
  if(ledger?.echo&&(ledger.echo.color==='white'||ledger.echo.target!=null)){
    passes.push({...passes[0],tone:ledger.echo.color,style:ledger.echo.color==='white'?'rise':'cleave',at:hit+145,ghost:true});
  }
  for(const pass of passes){
    const tone=pass.tone;
    if(!tracks[tone]){
      const el=chair?.parentNode.querySelector('.rqSword.'+tone);
      if(el)blades.push(el);
      home[tone]=atRest(el,node,w,h,from,tone);tracks[tone]=[];
    }
    const wardRadius=(wardX-cx)*(1-.125*(plan.cuts.length-1-pass.i));
    const target=white?[cx+wardRadius,cy]:forged?mark:targets[pass.last?Math.floor((targets.length-1)/2):pass.i%targets.length];
    const [x,y]=target;
    const length=reach*(tone==='red'?1.18:pass.last?1:.85);
    const r=white?wardRadius:Math.min(length*(.7-.21*narrow),y*1.03);
    tracks[tone].push({...pass,x,y,form,length:length*bladeScale,radius:r,target,narrow:tone==='white'?narrow:0});
  }
  if(!review)gesture(actor,host,kind);
  for(const el of blades){el.rqFlight=node;el.classList.add('rqInFlight')}
  const reset=()=>{for(const el of blades)if(el.rqFlight===node){el.classList.remove('rqInFlight');delete el.rqFlight}};
  let previousWipe;
  clock(node,ms,(at,p)=>{
   c.clearRect(0,0,w,h);
   // The opening wipe starts on the enemy's side, leaving the command visible.
   const unveil=seq(at,72,286),exit=red?seq(at,446,716):seq(at,first-585,first-322),shine=at-hit;
   const dim=seq(at,0,quick?120:260)*(1-seq(shine,110,455));
   c.save();c.globalAlpha=dim*(quick?.48:exit);c.fillStyle=shade;c.fillRect(0,0,w,h);c.restore();
   if(plate){
     // Move a fixed diagonal mask, keeping the illustration stationary.
     // The mask extends past the edges so the same motion works in portrait.
     if(previousWipe!==unveil){
       previousWipe=unveil;
       const x=100-unveil*148;
       plate.parentElement.style.transform='translateX('+x/1.5+'%)';
       plate.style.transform='translateX('+(-x)+'%)';
     }
     plate.style.opacity=(red?1-seq(at,655,716):1-exit)*.99;
     caption.style.opacity=seq(at,95,250)*(1-seq(at,first-485,first-274));
     caption.style.transform='translateY('+(1-seq(at,65,255))*20+'%)';
   }
   title.style.opacity=seq(at,quick?0:first-350,first-189)*(1-seq(shine,90,303));
   if(court&&exit>0){
     node.style.opacity=1-seq(shine,272,465);
     c.canvas.style.opacity=exit;
     court.back(at);
   }
   if(!white&&!preview&&!quick&&!red){
     // A small seal marks the actual enemy centers during the wind-up.
     const radius=size*(targets.length===1?.23:.14);
     const focus=seq(at,first-338,first-166)*(1-seq(at,first-44,first+96));
     if(focus>0)for(const [x,y] of targets){
       circle(c,x,y,radius*(1.3-.46*seq(at,first-337,first-40)),at/420,red?'#ffd386':'#ffbd88',.49*focus);
     }
   }
   if(white||preview&&!red){
     const alpha=seq(at,first-456,first-166)*(1-seq(shine,152,420));
     if(alpha>0){
       const r=white?wardX-cx:size*.28;
       const x=white?cx:targets[0][0],y=white?cy:targets[0][1];
       circle(c,x,y,r*(.91+.09*seq(at,first-357,first)),p*(white?.8:-.7),cols[0],.81*alpha);
       // Each successive pass closes a concentric ward at its own radius.
       if(white){
         c.save();c.translate(x,y);c.globalCompositeOperation='lighter';
         for(const pass of tracks.white){
           const age=at-pass.at;
           if(age<0||pass.last)continue;
           const arc=Math.PI*seq(age,0,318);
           c.strokeStyle=pass.i?'#ffe1a1':'#d8edff';
           c.lineWidth=Math.max(.85,r*.006);c.globalAlpha=.72*alpha;
           c.beginPath();c.arc(0,0,pass.radius,-arc,arc);c.stroke();
           if(age<318)for(const s of [-1,1]){
             glint(c,Math.cos(arc)*pass.radius,Math.sin(arc)*pass.radius*s,r*.058,arc*s,'#ffd98a',alpha);
           }
         }
         c.restore();
         if(shine>=0)circle(c,x,y,r*(1+seq(shine,0,360)*.41),-p*.65,'#ecffff',.69*alpha);
       }
     }
   }
   for(const [tone,track] of Object.entries(tracks)){
     if(track[0].ghost){
       const age=at-track[0].at;
       if(age< -250||age>320)continue;
       c.save();c.globalAlpha*=.72*seq(age,-250,-100)*(1-seq(age,100,320));
     }
     const locate=t=>queenSwing.sample(track,home[tone],t,launch,ms-38);
     const pos=locate(at);
     // Restrict the afterimages to the whip and the fast change of direction.
     if(at>track[0].at-track[0].pre&&at<track.at(-1).at+125){
       for(const lag of [37,19]){
         const past=locate(at-lag);
         if(Math.abs(Math.sin(pos[3]-past[3]))>.105||Math.hypot(pos[0]-past[0],pos[1]-past[1])>size*.125)
           paintSword(c,tone,form,past,0,tex,queenSwing.exposure(track,at-lag),null,lag===19?.19:.08);
       }
     }
     for(const cut of track){
       const dt=at-cut.at;
       if(dt< -cut.pre||dt>Math.max(322,cut.post+180))continue;
       ribbon(c,cut,at);
       if(!white&&cut.last&&!(forged&&tone==='black'))for(const target of targets)if(target!==cut.target){
         const echo={...cut,x:target[0],y:target[1],radius:cut.radius*.62};
         ribbon(c,echo,at,true);
         burst(c,echo,at,null,true);
       }
       burst(c,cut,at);
       if(dt>=0&&!cut.last)spray(c,w,h,dt/260,cut.x/w,cut.y/h,scenes[tone].colors,22,.1);
     }
     if(quick||at<115||exit){
       c.save();c.globalAlpha=quick?1:Math.max(1-seq(at,0,115),exit);
       paintSword(c,tone,form,pos,seq(at,launch,first-150)*(1-seq(shine,110,380)),tex,queenSwing.exposure(track,at));
       c.restore();
     }
     if(track[0].ghost)c.restore();
   }
   if(shine>=0)for(const [x,y] of white?[[wardX,cy]]:targets){
     spray(c,w,h,shine/460,x/w,y/h,cols,white?65:Math.round(62/targets.length)+16,.19);
   }
   if(roseHit)roseHit(shine);
   if(court&&exit>0)court.front(at);
   if(!quick&&exit<1){
     // The illustration passes over the travelling blades during the draw.
     circle(c,scene.point[0]*w,scene.point[1]*h,h*(.12+.55*seq(at,100,620)),p*(red?-.55:.82),cols[1],
      .66*seq(at,80,248)*(1-exit),white?.35:1);
     spray(c,w,h,(at-110)/(first-420),...scene.point,cols,40,-.5);
     flash(c,w,h,...scene.point,seq(at,130,320)*.39*(1-exit),cols[0]);
   }
  },reset,review);
  return ms;
 }
 // The gallery scrubs the very same render path. No audio, combat events or
 // requestAnimationFrame clock should advance when a single cel is selected.
 function reviewCut(stage,kind,power,form,ledger){
   const review={};
   judgment(stage,kind,power,form,false,stage.querySelector('.hero'),review,ledger);
   return review;
 }
 // During a round the Run already contains the *next* turn. Only present
 // committed snapshots from this enemy action, never read ahead from the Run.
 function updateGauge(host,data){
   const gauge=host.querySelector('.rqGauge');
   if(!gauge||!data)return;
   const {sin,history,form}=data;
   const tiers=queenKit.formsFor(data.sector);
   const start=tiers[form].min,limit=tiers[form+1]?.min;
   const val=gauge.querySelector('em'),sub=gauge.querySelector('sub');
   val.textContent=sin<1e7?sin.toLocaleString('ja-JP'):sin.toExponential(2);
   if(sub)sub.textContent=limit?' / '+limit:'';
   gauge.querySelector('small b').textContent=['','Ⅰ','Ⅱ','Ⅲ'][form];
   gauge.querySelector('[data-term="再犯歴"] b').textContent=history;
   gauge.querySelector('i').style.setProperty('--rq-progress',limit?clamp((sin-start)/(limit-start)):1);
   gauge.dataset.form=form;
   const label=gauge.getAttribute('aria-label');
   if(label)gauge.setAttribute('aria-label',label.replace(/^罪 .*?回/,'罪 '+val.textContent+'　再犯 '+history+'回'));
 }
 function wake(el,ink,ms=425){
   if(!el||reduced())return;
   el.animate([{filter:'brightness(1)'},{filter:'brightness(1.72) drop-shadow(0 0 .46em '+ink+')',offset:.32},{filter:'brightness(1)'}],
     {duration:ms/speed()});
 }
 function chargeTrail(c,p,from,to,arc,r,ink){
   const [x,y]=from,dx=to[0]-x,dy=to[1]-y;
   const point=t=>[x+dx*t,y+dy*t-arc*4*t*(1-t)];
   c.save();c.globalCompositeOperation='lighter';c.lineCap='round';
   for(let j=0;j<15;j++){
     const t=Math.max(0,p-(14-j)*.022);
     c.beginPath();c.moveTo(...point(Math.max(0,t-.025)));c.lineTo(...point(t));
     c.lineWidth=Math.max(.7,r*.018*(1+j*.48));c.strokeStyle=j>10?'#fff0c2':ink;c.globalAlpha=(j+1)*.06;c.stroke();
   }
   c.restore();
   glint(c,...point(p),r*.53,Math.atan2(dy+arc*(8*p-4),dx),ink,1);
 }
 function reoffend(host,sprite,offences){
   const el=sprite.querySelector('.rqSword.black'),tex=insignia();
   if(!el)return;
   const {node,ctx:c,w,h}=makeSurface(host,'relapse','');
   const to=atRest(el,node,w,h,[.25,.33],'black');
   const r=Math.max(13,Math.min(to[2]*.125,w*.045));
   const start=offences.slice(0,8).map(([i],j)=>{
     const foe=host.querySelector('#unit'+i);
     const [x,y]=origin(foe?.querySelector('.rqStay')||foe?.querySelector('.sprite'),node,.72,.48);
     return [x*w,y*h,j];
   });
   let arrived=false;
   clock(node,492,(ms,p)=>{
     c.clearRect(0,0,w,h);
     for(const [x,y,j] of start){
       const t=ms-j*8,open=seq(t,0,178),fade=1-seq(t,68,225);
       if(t<0)continue;
       if(fade>0)for(const sign of [-1,1]){
         c.save();c.translate(x+sign*r*.93*open,y+r*(open*open-.36*open));c.rotate(sign*open*.8);
         c.globalAlpha=fade;c.beginPath();c.rect(sign<0?-r:0,-r,r,r*2);c.clip();
         if(tex.naturalWidth)c.drawImage(tex,132,132,132,132,-r,-r,r*2,r*2);
         c.globalCompositeOperation='source-atop';c.fillStyle='rgba(255,241,210,'+(.84-.7*open)+')';c.fillRect(-r,-r,2*r,2*r);
         c.restore();
       }
       if(t<229)spray(c,w,h,t/229,x/w,y/h,['#fff3d1','#dc214e','#fbd690'],10,.2);
       if(t>43&&t<348)chargeTrail(c,seq(t,43,348),[x,y],to,Math.min(h*.113,y*.42)+r*(j%2),r,'#ff3772');
     }
     if(ms>=287&&!arrived){arrived=true;wake(el,'#ff316c',210)}
     if(arrived){
       const a=Math.sin(Math.PI*seq(ms,287,490));
       circle(c,to[0],to[1],r*(.72+p*1.32),-p*1.2,'#ff889c',a*.88);
       glint(c,to[0],to[1],r*2.3,.21,'#ff234c',a);
     }
   });
 }
 function proceedings(host,root,list,compact,cues){
   const entries=list.filter(ev=>ev[2]==='down'&&ev[3]?.royal);
   if(!entries.length)return;
   const own=root===host||root.id==='unit-1'||root===main;
   const sprite=root.querySelector?.('.rqSprite')||host.querySelector('.hero .rqSprite');
   const round=host.classList.contains('resolving'),snapshot=entries.at(-1)[3];
   const offences=entries.filter(ev=>ev[3].royal==='relapse');
   if(round&&own){
     updateGauge(host,snapshot);
     for(const [i,,,info] of entries){
       const tag=host.querySelector('#unit'+i+' .rqStay');
       if(info.royal==='relapse')tag?.classList.add('rqSpent');
       if(info.royal==='grant')tag?.classList.remove('rqSpent');
     }
     wake(host.querySelector('.rqGauge em'),'#ffae51');
     if(offences.length)wake(host.querySelector('.rqGauge [data-term="再犯歴"] b'),'#ff316c');
   }
   if(!sprite||!offences.length)return;
   const black=sprite.querySelector('.rqSword.black');
   if(black)black.dataset.rank=Math.min(4,snapshot.history);
   // Revocation shows these seals inside the court instead of occluding the portrait.
   if(!compact&&!cues.some(e=>e[1]==='revoke'||e[1]==='black'))reoffend(host,sprite,offences);
 }
 function evolve(host,root,form,compact,detail){
   const sprite=root.querySelector?.('.rqSprite')||host.querySelector('.hero .rqSprite');
   if(!sprite)return 0;
   const own=root===host||root.id==='unit-1'||root===main;
   if(own&&detail&&detail.forge==null&&host.classList.contains('resolving'))updateGauge(host,{...detail,form});
   if(form===4&&!sprite.querySelector('.rqSword.red')){
     sprite.querySelectorAll('.rqSword').forEach(el=>el.remove());
     sprite.insertAdjacentHTML('beforeend',sword('red',4));
   }
   const blades=Array.from(sprite.querySelectorAll('.rqSword'));
   const previous=+(sprite.dataset.form||form-1);
   sprite.dataset.form=form;for(const el of blades)el.dataset.form=form;
   if(compact)return notice(host,'evolve',form,form,true);
   const high=form>=3,ink=high?'#ff4776':'#ffcf74',img=insignia(),tex=atlas();
   if(high&&detail?.forge==null)queenCourt.prepare(innerWidth<innerHeight);
   prepare(form);
   const label=form===4?'双剣融合　紅の巨剣 Ⅳ':'双剣進化　'+(high?'Ⅲ':'Ⅱ'),unlock=detail?.forge!=null?'累計鍛造　'+detail.forge:high?'《恩赦撤回》解禁':'《赦し》に執行猶予';
   const {node,ctx:c,w,h}=makeSurface(host,'evolve','<div class="rqEvolution"><b>'+label+'</b><small>'+unlock+'</small></div>');
   const text=node.querySelector('.rqEvolution'),from=origin(sprite,node,.21,.36);
   const x=from[0]*w,y=from[1]*h;
   const radius=Math.min(sprite.getBoundingClientRect().height*.59,w*.205);
   const poses=blades.map(el=>{
     const tone=form===4?'red':el.classList.contains('black')?'black':'white';
     return {el,tone,rest:atRest(el,node,w,h,from,tone)};
   });
   const icon=own&&host.querySelector(high?'.rqJudge.rq-revoke .rqCrest':'.rqJudge.rq-white .rqCrest');
   const place=origin(icon?.offsetWidth?icon:host.querySelector('.rqGauge')||text,node,.50,.25);
   const dest=[place[0]*w,place[1]*h];
   let glow=false;
   const ms=scenes.evolve.ms;
   clock(node,ms,(_,p)=>{
     const rise=seq(p,0,.35),fade=1-seq(p,.72,1),a=seq(p,0,.16)*fade;
     c.clearRect(0,0,w,h);
     text.style.opacity=a;
     text.style.transform='translate(-50%,'+((1-rise)*19-p*4)+'%)';
     circle(c,x,y,radius*(.46+.52*rise+.11*p),.61*p,'#ffd692',.67*a);
     circle(c,x,y+radius*.64,radius*(.73+.67*rise),-p,ink,.94*a,.234);
     for(const {rest,tone,el} of poses){
       const [u,v,d,axis]=rest;
       if(el.classList.contains('rqInFlight'))continue;
       const swap=seq(p,.04,.45),wave=Math.sin(swap*Math.PI),col=tone==='white'?'#ffe0a1':'#ff447d';
       if(form===4&&p<.45){
         for(const side of [-1,1])blade(c,side<0?'white':'black',3,u+side*d*.35*(1-swap),v,d,axis+side*(1-swap)*.52,1-swap,tex);
       }else if(previous<form&&p<.29)blade(c,tone,previous,...rest,1-seq(p,0,.29),tex);
       const y0=v+d*(.81*swap-.13),x0=u-Math.sin(axis)*d*(.81*swap-.13);
       glint(c,x0,y0,d*.36,axis,col,wave);
       circle(c,u,v,d*(.04+.22*rise),p*1.75,col,a*.9,.61);
       if(p>.14&&p<.83)spray(c,w,h,(p-.14)/.69,u/w,v/h,[col,'#ffe8ac','#ffffff'],21,.084);
     }
     const r=radius*(high?.65:.47)*(.7+.3*rise),cy=Math.max(r*.58,y-radius*(.95+.15*rise));
     if(img.naturalWidth){
       c.save();c.globalAlpha=a;c.translate(x,cy);c.shadowColor=ink;c.shadowBlur=r*.31;
       c.drawImage(img,0,high?132:0,132,132,-r*.5,-r*.5,r,r);c.restore();
     }
     if(p>.30&&p<.84)chargeTrail(c,seq(p,.30,.84),[x,cy],dest,Math.min(cy*.49,r),r*.6,ink);
     if(p>.7){
       if(!glow){wake(icon,ink,340);glow=true}
       glint(c,...dest,r*.84,0,ink,Math.sin(seq(p,.7,1)*Math.PI));
     }
   });
   return ms;
 }
 // The first blocked blow draws the white blade, subsequent contacts keep
 // the same raised guard. A real wound immediately cancels the parry.
 const defending=new WeakMap();
 function lower(sprite){
   const state=defending.get(sprite);
   if(!state)return;
   cancelAnimationFrame(state.frame);state.node.remove();defending.delete(sprite);
   if(state.el.rqFlight===state.node){state.el.classList.remove('rqInFlight');delete state.el.rqFlight}
 }
 function guard(sprite,prepare=false){
   if(!motion||reduced()||!sprite)return false;
   const el=sprite.querySelector('.rqSword.white'),host=sprite.closest('.battle');
   if(!host||!el||!atlas().naturalWidth)return false;
   let state=defending.get(sprite);
   if(state&&!state.node.isConnected){lower(sprite);state=null}
   if(state){
     if(!prepare)state.contact=performance.now();
     return true;
   }
   if(el.classList.contains('rqInFlight'))return false;
   const {node,ctx:c,w,h}=makeSurface(host,'parry','');
   const from=origin(sprite,node,.21,.33),home=atRest(el,node,w,h,from,'white');
   const size=home[2],form=+el.dataset.form||1;
   const x=from[0]*w+size*.59,y=from[1]*h-size*.02;
   const now=performance.now(),start=now-(prepare?0:210),rate=speed(),tex=atlas();
   state={node,el,contact:prepare?null:now};
   defending.set(sprite,state);el.rqFlight=node;el.classList.add('rqInFlight');
   function paint(at){
     const t=Math.max(0,(at-start)*rate),dt=state.contact==null?-1:(at-state.contact)*rate;
     if(!node.isConnected||!sprite.isConnected||!motion||dt>=364||state.contact==null&&t>650){
       lower(sprite);return;
     }
     const pre=seq(t,0,201),lift=pre*(1-seq(dt,164,364));
     const rebound=dt<0?0:Math.sin(Math.PI*seq(dt,0,153));
     const angle=home[3]+lift*(-Math.PI+.39-home[3]-.145*rebound);
     const u=home[0]+(x-size*(.169+.081*rebound)-home[0])*lift;
     const v=home[1]+(y+size*.345-home[1])*lift-size*.105*Math.sin(lift*Math.PI);
     c.clearRect(0,0,w,h);
     const ring=lift*(1-.55*seq(dt,71,215));
     circle(c,x,y,size*(.25+.28*lift),t*.0027,'#ffdb97',.75*ring,.93);
     c.save();c.translate(x,y);c.scale(.46,1);c.lineWidth=size*.028;c.strokeStyle='#fff7d8';
     c.shadowColor='#ffd078';c.shadowBlur=size*.065;c.globalAlpha=ring;
     c.beginPath();c.arc(-size*.45,0,size*.47,-1.48*lift,1.48*lift);c.stroke();c.restore();
     paintSword(c,'white',form,[u,v,size,angle],lift*.82,tex);
     if(dt>=0&&dt<257){
       const p=dt/257;
       glint(c,x,y,size*(.24+.24*(1-p)),.08,'#ffd27f',1-p);
       circle(c,x,y,size*(.10+.36*p),p,'#fff8d6',1-p,.9);
       spray(c,w,h,p,x/w,y/h,['#fff9dc','#ffdf80','#fff','#c4f3ff'],12,.10);
     }
     state.frame=requestAnimationFrame(paint);
   }
   paint(now);return true;
 }
 function notice(host,key,value,form,compact){
  const s=scenes[key],ms=compact?280:s.ms;
  const el=document.createElement('div');
  const label=key==='evolve'?(form===4?'双剣融合　紅の巨剣 Ⅳ':'双剣進化　'+['','Ⅰ','Ⅱ','Ⅲ'][form]):key==='reign'?'XIII　絶対王政':s.title+'　'+Number(value).toLocaleString('ja-JP');
  el.className='rqNotice';el.textContent=label;host.append(el);
  clock(el,ms,(_,p)=>{
   el.style.opacity=seq(p,0,.13)*(1-seq(p,.65,1));
   if(!compact)el.style.transform='translate(-50%,'+(8-p*25)+'%)';
  });
  return ms;
 }
 // Keep the queen seated. Only her hand, the indicated blade and the
 // individual targets move. No combat RNG is consumed by the fragments.
 function practiceFX(host,root,ev){
  const [,kind,,color,,detail]=ev;
  const breakOnly=kind==='forgeShatter',crown=kind==='forgeOrder';
  const ms=breakOnly?390:crown?570:530;
  const {node,ctx:c,w,h}=makeSurface(host,kind,'');
  const sprite=host.querySelector('.hero .rqSprite');
  const blade=sprite?.querySelector('.rqSword.'+color);
  const [ox,oy]=origin(blade||sprite,node,.22,.28);
  const size=Math.min(h,w*.74),radius=size*.084;
  const palette=crown?scenes.law.colors:scenes[color].colors;
  const ink=crown?'#ffc76c':color==='white'?'#dcf6ff':'#ff4567';
  const targets=detail.counts.flatMap((n,i)=>{
   if(!n)return [];
   const foe=host.querySelector('#unit'+i+' .sprite');
   const [x,y]=origin(foe,node,.74,.31);
   const r=foe?.getBoundingClientRect(),d=host.getBoundingClientRect();
   const scale=r?Math.max(.62,Math.min(1,r.width*w/d.width/(3*radius))):1;
   return [{x:x*w,y:y*h,n,scale}];
  });
  if(crown)gesture(root,host,'law');
  function sigil(x,y,r,p){
   const reach=seq(p,0,.41),alpha=reach*(1-seq(p,.76,.99));
   const contact=seq(p,.32,.46);
   c.save();c.globalAlpha=.57*alpha;c.fillStyle='#30091a';
   c.beginPath();c.arc(x,y,r*.86*reach,0,Math.PI*2);c.fill();c.restore();
   circle(c,x,y,r*(.7+.3*reach),p*.9,ink,.93*alpha);
   circle(c,x,y+r*.92,r*(1.44-.39*contact),-p,ink,.94*alpha,.26);
   c.save();c.translate(x,y-r*.23*(1-contact));c.scale(r,r);
   c.globalAlpha=alpha;c.fillStyle=ink;c.shadowColor='#ffa155';c.shadowBlur=14;
   c.beginPath();c.moveTo(-.57,-.31);c.lineTo(-.24,-.06);c.lineTo(0,-.5);
   c.lineTo(.24,-.06);c.lineTo(.57,-.31);c.lineTo(.41,.27);c.lineTo(-.41,.27);c.fill();
   c.fillRect(-.41,.36,.82,.068);c.fillStyle='#bd1446';c.rotate(Math.PI*.25);
   c.fillRect(-.105,-.105,.21,.21);c.restore();
  }
  function ribbon(x,y,s,p,j,n){
   const a=ox*w,b=oy*h+(j-(n-1)/2)*radius*.44;
   const bend=radius*(.64+.64*j)*(j%2?1:-1);
   const t=seq(p,.012*j,.5+.018*j),tail=Math.max(0,t-.31);
   const cx=u=>a+(x-a)*u,cy=u=>b+(y-b)*u+4*u*(1-u)*bend;
   c.save();c.globalAlpha=(1-seq(p,.51,.72))*seq(p,0,.12);c.lineCap='round';
   c.shadowBlur=12;c.shadowColor=ink;
   c.beginPath();c.moveTo(cx(tail),cy(tail));
   for(let k=1;k<=8;k++){
    const u=tail+(t-tail)*k/8;c.lineTo(cx(u),cy(u));
   }
   c.strokeStyle=ink;c.lineWidth=s*.08;c.stroke();
   c.lineWidth=Math.max(1,s*.025);c.strokeStyle='#fffad7';c.stroke();
   c.translate(cx(t),cy(t));c.rotate(Math.atan2(y-b+4*(1-2*t)*bend,x-a));
   c.beginPath();c.moveTo(-s*.55,0);c.quadraticCurveTo(0,s*.3,s*.28,0);
   c.quadraticCurveTo(0,-s*.3,-s*.55,0);c.fillStyle=ink;c.fill();c.restore();
  }
  clock(node,ms,(_,p)=>{
   c.clearRect(0,0,w,h);
   if(breakOnly){
    flash(c,w,h,ox,oy,.45*(1-seq(p,0,.48)),ink);
    spray(c,w,h,p,ox,oy,palette,42,.26);
    return;
   }
   for(const {x,y,n,scale} of targets){
    const r=radius*scale;
    if(crown)sigil(x,y,r,p);
    else for(let j=0;j<n;j++)ribbon(x,y,r,p,j,n);
    const hit=crown?.46:.53;
    flash(c,w,h,x/w,y/h,.32*Math.max(0,1-Math.abs(p-hit)*8),ink);
    spray(c,w,h,(p-hit)/(1-hit),x/w,y/h,palette,22,.14);
   }
  });
  return ms;
 }
 function events(list,root,flight){
  if(!motion)return 0;
  const cues=list.filter(e=>e[2]==='queen'&&scenes[e[1]]);
  const host=root.closest?.('.battle')||main.querySelector('.battle')||main;
  const compact=reduced();
  if(root.classList.contains('ally')){
   if(flight?.rose)return queenRose.play(host,root,flight.rose,{makeSurface,loadStrip,origin,gesture,clock,spray});
   if(cues.length)gesture(root,host,cues[0][1]);
   return 0;
  }
  proceedings(host,root,list,compact,cues);
  const promotion=cues.filter(e=>e[1]==='evolve').at(-1);
   const trial=!compact&&list.find(e=>e[2]==='queen'&&['forgeShatter','forgeSalvo','forgeOrder'].includes(e[1]));
  let total=trial?practiceFX(host,root,trial):0;
  if(flight?.rose)total=queenRose.play(host,root,flight.rose,{makeSurface,loadStrip,origin,gesture,clock,spray});
  for(const [,kind,,n,f,detail] of cues){
   if(kind==='evolve')continue;
   if(kind==='accuse'||kind==='sentence'){
    gesture(root,host,kind);total=Math.max(total,seal(host,kind,root,compact));continue;
   }
   if(kind==='law'){
    const show=()=>decree(host,n,compact,root);
    if(total)setTimeout(()=>{if(host.isConnected)show()},total/speed());else show();
    total+=compact?460:scenes.law.ms;
   }else if(actions.includes(kind))total=Math.max(total,judgment(host,kind,n,f,compact,root,null,detail,flight));
   else total=Math.max(total,notice(host,kind,n,f,compact));
  }
  if(promotion){
    const show=()=>evolve(host,root,promotion[4],compact,promotion[5]);
    const delay=compact?0:Math.max(0,total-scenes.evolve.ms);
    if(delay)setTimeout(()=>{if(host.isConnected)show()},delay/speed());
    else total=Math.max(total,show());
  }
  return total;
 }
 // Finale uses the shared 1280 x 720 stage; all positions are sampled from the
 // scene clock so skips and replay seeks produce exactly the same poses.
 const endingFiles=['queen/swords.webp','queen/regalia.webp','queen/gaze.webp','queen/pressure.webp','queen/fallen.webp','queen/revoke.webp',
   'queen/cleave-black-3.webp','queen/cleave-white-3.webp','queen/cleave-petals.webp','queen/cleave-feathers.webp'];
 function ending(art){
  return {ready:()=>!!art.hero?.naturalWidth&&endingFiles.every(f=>art[f]?.naturalWidth),
   draw(c,ms,narrow,stage){
    stage();
    const strength=seq(ms,0,190)*(1-seq(ms,930,1320));
    if(strength<=0)return;
    c.save();c.setTransform(c.canvas.width/1280,0,0,c.canvas.height/720,0,0);
    const rise=seq(ms,40,340),top=122+(1-rise)*171,h=342*rise;
    c.globalAlpha=.9*strength;
    c.fillStyle='#10061d';c.fillRect(0,0,1280,720);
    c.beginPath();c.moveTo(0,top+66);c.lineTo(1280,top);c.lineTo(1280,top+h);
    c.lineTo(0,top+h+66);c.closePath();c.clip();
    c.drawImage(art['queen/gaze.webp'],0,-22,1280,720);
    c.strokeStyle='#ffdc94';c.lineWidth=7;c.stroke();
    c.restore();
    c.save();c.setTransform(c.canvas.width/1280,0,0,c.canvas.height/720,0,0);
    c.textAlign='center';c.fillStyle='#fff0ce';c.shadowColor='#3e052e';c.shadowBlur=15;
    c.globalAlpha=strength*seq(ms,125,355);
    c.font='700 28px "Yu Mincho",serif';c.fillText('第 十 三 条',640,485);
    c.font='700 72px "Yu Mincho",serif';c.fillText('私が法よ',640,567);
    c.restore();
   }};
 }
 function throne(c,art,home,target,t,attacks,floor){
  const lift=seq(t,17.55,19.52),slam=clamp((t-19.55)/.27),settle=seq(t,19.82,20.32);
  const x=home-19*lift,foot=floor+10-96*lift*(1-slam*slam)+10*settle;
  const frame=t>=19.93?'queen/fallen.webp':t>19.57?'queen/pressure.webp':null;
  const image=art[frame]?.naturalWidth?art[frame]:art.hero;
  const height=404,width=height*image.naturalWidth/image.naturalHeight;
  c.save();
  const fade=1-seq(t,19.67,19.96);
  circle(c,x,foot-210,177+4*Math.sin(t*3),t*.12,'#ffd897',.46*fade);
  if(t>19.61&&t<20.62){
   const u=seq(t,19.76,20.62);
   flash(c,1280,720,x/1280,(floor+4)/720,clamp(1-Math.abs(t-19.82)/.17)*.8,'#c49dff');
   spray(c,1280,720,u,x/1280,floor/720,['#a9acdc','#ffde9d','#a1538a'],78,.66);
  }
  if(t>=19.8){
   c.globalAlpha=seq(t,19.8,19.96);
   for(let i=0;i<16;i++){
    const a=i*2.4;
    c.beginPath();c.moveTo(x,floor+7);
    for(let j=1;j<=6;j++)c.lineTo(x+Math.cos(a)*j*(21+i%4*4)+Math.sin(i+j*2)*10,floor+8+j*Math.sin(a)*6+Math.cos(i+j*5)*8);
    c.strokeStyle='#1d1539';c.lineWidth=2.2;c.stroke();
    c.strokeStyle='#eca2db';c.lineWidth=.4;c.stroke();
   }
  }
  c.globalAlpha=1;
  const flick=t>=17.71?t-17.71:t-attacks[0]+.79;
  if(!frame&&flick>0&&flick<.61){
   c.save();c.translate(x-width/2,foot-height);c.scale(width/1024,height/1536);
   commandPose(c,image,flick/.61,'#ffda6e');c.restore();
  }else c.drawImage(image,x-width/2,foot-height,width,height);
  c.restore();
 }
 // Kosuke's counter shares the local gravity clock. The queen issues the
 // same order as before, but this time the crown cannot finish its circle.
 function failedOrder(c,art,home,t,floor){
   const dt=t-17.71;
   if(dt<0||dt>1.36)return;
   const rise=seq(t,17.55,19.52),birth=seq(dt,.08,.42),breakage=seq(dt,.69,1.28);
   const center=home-19*rise,cy=floor+10-96*rise-296;
   const x=center+231,y=cy-12,seal=art['queen/regalia.webp'];
   const light=birth*(1-breakage);
   c.save();
   c.strokeStyle='#ffd695';c.lineWidth=2.8;c.shadowColor='#e7314d';c.shadowBlur=10;
   c.globalAlpha=light;
   c.beginPath();c.moveTo(center+114,cy);c.lineTo(x-62,y);c.stroke();
   for(let i=0;i<3;i++){
     c.beginPath();c.arc(x,y,(67+6*i)*(.67+.33*birth),Math.PI*.49,Math.PI*(.49+birth*(i===0?1.31:1.02)));c.stroke();
   }
   c.restore();
   glint(c,center+114,cy,35,.22,'#ffe3a5',light);
   if(!seal?.naturalWidth)return;
   // The unlit half and the lit half part and fall independently.
   for(let i=0;i<8;i++){
     const v=(i%2?-1:1);
     c.save();c.translate(x+v*(5+i*3)*breakage,y+(34+i*9)*breakage*breakage);
     c.rotate(breakage*v*(.26+.117*i));
     c.beginPath();c.moveTo(0,0);c.arc(0,0,104,(i-2)*Math.PI/4,(i-1)*Math.PI/4+.008);c.closePath();c.clip();
     c.globalAlpha=light*(i<4?.24:1);
     if(i>=4){c.shadowColor='#fb5350';c.shadowBlur=18}
     const d=105*(.72+.28*birth);
     c.drawImage(seal,0,132,132,132,-d/2,-d/2,d,d);c.restore();
   }
   if(dt>.54){
     const p=seq(dt,.54,.87);
     c.save();c.globalAlpha=1-breakage;c.translate(x,y);
     c.lineWidth=3;c.strokeStyle='#f5dbff';c.shadowColor='#ba70ff';c.shadowBlur=9;
     c.beginPath();c.moveTo(10,-68);c.lineTo(-8,-19);c.lineTo(4,-7);c.lineTo(-11,67*p);c.stroke();c.restore();
     if(dt<1.28)spray(c,1280,720,(dt-.54)/.74,x/1280,y/720,['#fac59b','#fbddae','#b17ec1','#d74351'],36,.27);
   }
 }
 // Match the stage's hit-number anchors; each blade returns between its own
 // passes. The seventh beat is a simultaneous crossing of both points.
 function flourish(c,art,home,target,t,attacks,floor){
   const tex=art['queen/swords.webp'];
   if(!tex?.naturalWidth)return;
   const arrest=t<17.95?t:t<18.67?17.95:t-.72*(1-seq(t,18.67,19.54));
   const rising=seq(arrest,17.68,19.44),drop=clamp((t-19.52)/.29)**2;
   const moves=['sweep','fall','cleave','rise','back','fall'];
   for(const sign of [-1,1]){
     const x=home+sign*(143+31*rising)-10*rising;
     const y=234+Math.sin(arrest*3+sign)*9-97*rising*(1-drop)+54*drop;
     const tone=sign>0?'black':'white',time=t*1000;
     const rest=[x,y,392*bladeScale,sign*(.14+Math.sin(arrest*2)*.036+.22*rising)];
     let pos=rest,glow=.1,frame;
     for(let i=0;i<attacks.length;i++){
       const last=i===attacks.length-1,at=attacks[i]*1000,dt=time-at;
       if(!last&&(i%2?1:-1)!==sign||dt< -495||dt>430)continue;
       const cut={tone,form:3,at,last,x:target+(i%2?-13:0),y:351+(i%3-1)*42,
         style:last?(sign>0?'cleave':'rise'):moves[i%moves.length],
         radius:last?323:273,length:(last?458:383)*bladeScale,pre:last?185:148,stop:last?62:30,post:last?201:146};
       pos=queenSwing.sample([cut],rest,time,at-495,at+430);
       glow=seq(dt,-495,-185)*(1-seq(dt,120,380));
       frame=queenSwing.exposure([cut],time);
       ribbon(c,cut,time);burst(c,cut,time,art);
       if(dt>0)spray(c,1280,720,dt/430,cut.x/1280,cut.y/720,scenes[tone].colors,last?58:32,.27);
     }
     paintSword(c,tone,3,pos,glow,tex,frame,art);
   }
   failedOrder(c,art,home,t,floor);
 }
 return {endingFiles,ending,throne,flourish,events,guard,lower,timing,duration,scenes,sword,pose,atlas,insignia,prepare,stripsFor,loadStrip,reviewCut,blade,makeSurface,clock,seq,origin,circle,spray,flash};
})();

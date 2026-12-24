'use strict';
const jeffUI=(()=>{
 const files='01-zeus 02-hera 03-athena 04-apollo 05-aphrodite 06-ares 07-artemis 08-dionysus 09-hephaestus 10-hermes 11-poseidon 12-hestia 13-hades'.split(' ');
 const asset=i=>battleArt.source('jeff/'+files[i]+'.png');
 const image=(i,cl='')=>'<img alt="" class="'+cl+'" src="'+asset(i)+'">';
 const symbols=['ϟ','♛','◈','☀','❀','⚔','☾','♧','⚒','➳','♆','♨'];
 const medallion=i=>'<i>'+symbols[i]+'</i>';
 function flash(host,cls,content,ms=950){
  if(!motion||!host)return;
  const layer=document.createElement('div');
  layer.className='jfFX '+cls;layer.innerHTML=content;layer.setAttribute('aria-hidden','true');
  host.append(layer);setTimeout(()=>layer.remove(),ms);
  return layer;
 }
 // Kuon's 3x2 sheets use cell zero for his stance and cell five for recoil.
 const kuonSheet=form=>battleArt.scene('jeff/kuon'+form+'.png');
 const cell=i=>i%3*50+'% '+(i>=3?100:0)+'%';
 function kuonArt(enemy){
  const form=enemy?.form||1;
  return '--kuon-form:'+form+';--kuon-step:'+(enemy?.step||0)+';background:'+kuonSheet(form)+' 0 0/300% 200% no-repeat;filter:url(#kuon-edge) drop-shadow(0 0 '+form*.32+'cqw #ff123e)!important';
 }
 function frames(sprite,sheet,poses,ms,delay=0){
  const a=sprite.animate(poses.map(([offset,i])=>({offset,backgroundPosition:cell(i),backgroundImage:kuonSheet(sheet),easing:'steps(1,end)'})),{duration:ms,delay});
  a.playbackRate=effectSpeed();
  return a;
 }
 const combos=[
  [[1,3],[2],[3,1],[4]],
  [[1,3,1],[2],[1,3,4,3,1],[4]],
  [[1,3,1,4],[2],[3],[3,2,1,4,3,1,2,4,3,5]]
 ];
 function kuonMove(sprite,hits){
  const form=+sprite.style.getPropertyValue('--kuon-form')||1;
  const step=+sprite.style.getPropertyValue('--kuon-step');
  const combo=combos[form-1][step],ultimate=form===3&&step===3;
  const ms=700+150*Math.max(0,hits-1),poses=[[0,0]];
  const path=[{translate:'0 0',offset:0}];
  const count=Math.max(1,hits);
  for(let k=0;k<count;k++){
   const i=combo[k%combo.length],t=210+150*k;
   const leap=ultimate?[1,4].includes(i):i===4||form===2&&i===3;
   poses.push([(t-65)/(ms-145),i]);
   path.push({translate:hits?((k%2?-83:-105)+'% '+(leap?'-24%':'0')):'0 0',offset:t/ms});
  }
  poses.push([1,combo.at(-1)]);
  frames(sprite,ultimate?'3ten':form,poses,ms-145);
  path.push({translate:'0 0',offset:1});
  const a=sprite.animate(path,{duration:ms,easing:'linear'});
  a.playbackRate=effectSpeed();
 }
 function kuonHit(sprite,delay,partner){
  const form=+sprite.style.getPropertyValue('--kuon-form');
  if(!form)return;
  frames(sprite,form,partner?[[0,5],[.52,2],[1,2]]:[[0,5],[1,5]],partner?560:190,delay);
 }
 function clash(unit){if(motion&&unit)jeffClash.start(main)}
 // Both poses share the same eye line and foot baseline in the transparent atlas.
 const atlas=new Image();
 battleArt.register(['jeff'],atlas,'jeff/thunder.png');
 const reactions=new Image();
 battleArt.register(['jeff'],reactions,'jeff/reactions.png');
 const poses=new Image();
 battleArt.register(['jeff'],poses,'jeff/mega-poses.png');
 // Move the actual held weapons, and interrupt their return on the next hit.
 const guards=new WeakMap();
 function charge(sprite,art,light,ms){
  const weapons=[...sprite.querySelectorAll('.jfWeapon')];
  const left=Math.ceil(weapons.length/2),size=sprite.offsetHeight;
  const arms=weapons.map((w,i)=>{
   const side=i<left?-1:1,count=side<0?left:weapons.length-left;
   const outer=side<0?i:weapons.length-1-i;
   const angle=side*(count===1?65:110-70*outer/(count-1));
   const rad=angle*Math.PI/180;
   const start=getComputedStyle(w).transform;
   const x=size*.64*Math.sin(rad),y=size*(-.30-.40*Math.cos(rad));
   const spread='translate('+x+'px,'+y+'px) rotate('+angle+'deg) scale(.75)';
   const a=w.animate([{transform:start},{transform:spread,offset:.44},{transform:spread,offset:.72},{transform:start}],{duration:ms,easing:'ease-in-out'});
   a.playbackRate=light.playbackRate;
   return a;
  });
  // Local coordinates follow the mirrored artwork, including its two palms.
  const canvas=document.createElement('canvas');
  canvas.width=canvas.height=600;
  art.append(canvas);
  const c=canvas.getContext('2d');
  let frame;
  function draw(){
   const t=light.currentTime||0,p=Math.min(1,t/ms),glow=Math.sin(Math.PI*p);
   c.clearRect(0,0,600,600);
   for(const side of [-1,1]){
    const x=300+side*126,y=side<0?129:123;
    bloom(c,x,y,50*glow,glow);
    for(let i=0;i<3;i++){
     const dx=side*(i===0?-70:42+i*18);
     arc(c,x+dx,y+(i===1?-65:100)*(1-.5*p),x,y,2,Math.floor(t/55)+side*21+7*i,glow);
    }
   }
   frame=requestAnimationFrame(draw);
  }
  draw();
  return ()=>{cancelAnimationFrame(frame);arms.forEach(a=>a.cancel())};
 }
 function guardWeapons(sprite,guard,rate){
  for(const a of guards.get(sprite)||[])a.cancel();
  guards.delete(sprite);
  if(!guard)return;
  const weapons=[...sprite.querySelectorAll('.jfWeapon')];
  const moves=weapons.map((w,i)=>{
   const offset=(i-(weapons.length-1)/2)/Math.max(1,weapons.length-1);
   const rest=getComputedStyle(w).transform;
   const front='translate('+sprite.clientWidth*.36+'px,'+sprite.clientHeight*(offset*.43-.24)+'px) rotate('+(offset*85)+'deg) scale(.85)';
   const a=w.animate([{transform:rest},{transform:front,offset:.23},{transform:front,offset:.68},{transform:rest}],275);
   a.playbackRate=rate;
   return a;
  });
  guards.set(sprite,moves);
 }
 function reaction(sprite,damage,move){
  const mega=sprite.classList.contains('mega')&&poses.naturalWidth;
  if(!mega&&!reactions.naturalWidth)return false;
  // A second hit can arrive before the first animation finishes.
  sprite.querySelector('.jfReaction')?.remove();
  const layer=document.createElement('span');
  layer.className='jfReaction '+(damage?'jfHurt':'jfGuard');
  if(mega)layer.classList.add('jfDivine');
  layer.setAttribute('aria-hidden','true');
  if(!damage){
   layer.innerHTML='<svg viewBox="0 0 120 200" class="jfBarrier" fill="none" stroke-linejoin="round">'+
     '<ellipse cx="56" cy="100" rx="26" ry="82" fill="#156dff55" stroke="#61dfff" stroke-width="2"/>'+
     '<ellipse cx="56" cy="100" rx="21" ry="74" stroke="#bafaff" stroke-dasharray="30 4 5 4"/>'+
     '<path stroke="#4285ff" stroke-width="5" d="M57 16L74 43 66 47 87 75 75 80 89 108 76 116 80 141 55 184"/>'+
     '<path stroke="#e0ffff" stroke-width="2" d="M57 16L74 43 66 47 87 75 75 80 89 108 76 116 80 141 55 184 M59 78L76 81 95 63 94 71 115 49 M56 80L74 101 68 105 109 146 M54 79L36 61 41 54 15 33 M54 79L31 115 36 120 17 151"/>'+
     '<path fill="white" d="M54 49L58 75 89 79 58 83 54 110 50 83 29 79 50 75Z"/></svg>';
  }
  sprite.append(layer);
  const anim=move(sprite,[{translate:'0'},
   {translate:damage?'-6%':'-1%',filter:damage?'brightness(1.18) drop-shadow(0 0 .5cqw crimson)':'brightness(1.14)',offset:.19},
   {translate:damage?'-3%':'0',filter:'brightness(1)',offset:.5},{translate:'0'}],275);
  const barrier=layer.querySelector('.jfBarrier');
  if(mega)guardWeapons(sprite,!damage,anim.playbackRate);
  if(barrier){
   const pulse=barrier.animate([{scale:'.55',opacity:.65},{scale:'1.06',opacity:1,offset:.23},
    {scale:'1',opacity:1,offset:.65},{scale:'1.1',opacity:0}],275);
   pulse.playbackRate=anim.playbackRate;
  }
  const clear=()=>layer.remove();
  anim.addEventListener('finish',clear,{once:true});
  anim.addEventListener('cancel',clear,{once:true});
  return true;
 }
 // One small discharge per Lightning activation. An area bolt shares a timestamp.
 function lightning(events,units,flight,rect){
  const order=new Map();
  for(const ev of events)if(!order.has(ev[5]))order.set(ev[5],order.size);
  const start=flight.impact?flight.impact+145:135;
  const spacing=Math.min(115,550/Math.max(1,order.size-1));
  const targets=new Map(units.map(u=>{
   const height=main.querySelector('#unit'+u.i+' .sprite')?.getBoundingClientRect().height;
   return [u.i,{...u,h:Math.min(165,(height||rect.width*.18)*.68*1280/rect.width)}];
  }));
  const jobs=[];
  for(const ev of events){
   const p=targets.get(ev[0]);
   if(!p)continue;
   const k=order.get(ev[5]),time=start+k*spacing;
   flight.delays.set(ev,time);
   flight.impact=Math.max(flight.impact,time);
   jobs.push({...p,time,k});
  }
  if(flight.card?.thunder)flight.card.ms=flight.impact+250;
  return (c,t)=>{
   c.save();c.globalCompositeOperation='lighter';
   for(const {x,y,h,time,k} of jobs){
    const age=t-time;
    if(age< -65||age>=215)continue;
    const end=y-h*.12,top=end-h,sx=x+Math.sin(k*4.1+1)*h*.16;
    const a=age<0?1+age/65:1-age/215;
    bloom(c,sx,top,28,a*.75);
    if(age<0)continue;
    arc(c,sx,top,x,end,2.1,k*17+Math.floor(age/65),a);
    bloom(c,x,end,55,a);
    for(let i=0;i<7;i++){
     const angle=i*2.4+k,r=age*.24;
     c.beginPath();c.moveTo(x+Math.cos(angle)*r,end+Math.sin(angle)*r);
     c.lineTo(x+Math.cos(angle)*(r+9),end+Math.sin(angle)*(r+9));
     c.lineWidth=1.6;c.strokeStyle='rgba(125,224,255,'+a+')';c.stroke();
    }
   }
   c.restore();
  };
 }
 function crown(c,x,t,impact){
  const alpha=Math.max(0,Math.min(1,(t-40)/180,(impact+220-t)/190));
  if(!alpha)return;
  c.save();
  c.globalAlpha=alpha;
  c.translate(Math.max(140,Math.min(x,1140)),109);
  c.strokeStyle='#ffe190';c.shadowColor='#497dff';c.shadowBlur=7;
  for(const r of [89,113,121]){
   c.beginPath();c.ellipse(0,0,r,r*.38,0,0,Math.PI*2);c.lineWidth=1.6;c.stroke();
  }
  c.font='bold 16px serif';c.textAlign='center';c.textBaseline='middle';
  symbols.forEach((s,i)=>{
   const a=i*Math.PI/6+t*.00085;
   const x=110*Math.cos(a),y=43*Math.sin(a);
   c.beginPath();c.arc(x,y,11,0,Math.PI*2);
   c.fillStyle='#102054';c.fill();c.stroke();
   c.fillStyle='#ffeba2';c.fillText(s,x,y+1);
  });
  c.restore();
 }
 function thunder(spec,events,target,units,flight,selector,actor,rect){
  const impact=380,groups=new Map();
  if(spec.mega)spec.snapAt=impact;
  for(const ev of events){
   if(ev[0]<0||ev[2]!=='hit'||ev[4]==='lightning')continue;
   if(!groups.has(ev[0]))groups.set(ev[0],[]);
   groups.get(ev[0]).push(ev);
  }
  if(!groups.size)groups.set(target,[]);
  const strikes=[];
  flight.card=spec;
  flight.impact=impact;
  for(const [id,hits] of groups){
   const enemy=units.find(u=>u.i===id);
   if(!enemy)continue;
   const span=Math.min(360,Math.max(0,hits.length-1)*105);
   hits.forEach((ev,k)=>flight.delays.set(ev,impact+span*k/Math.max(1,hits.length-1)));
   flight.impact=Math.max(flight.impact,impact+span);
   const height=main.querySelector('#unit'+id+' .sprite')?.getBoundingClientRect().height||0;
   strikes.push({...enemy,ground:enemy.y+height*.4*1280/rect.width,span,count:Math.min(5,hits.length||1)});
  }
  spec.ms=flight.impact+310;
  // resolveAction redraws the field between preparing the flight and its first frame.
  let sprite;
  const pose=document.createElement('span');
  pose.className=spec.mega?'jfMegaPose jfSnap':'jfThunderPose';
  const level=spec.id==='jZeus'?1+Math.floor(actor.pillars.length/3):Number(actor.jeff.mega);
  const power=1+level*.18;
  let palm,arms=[];
  function draw(c,t){
   if(!sprite?.isConnected)sprite=main.querySelector(selector+' .jfSprite');
   if(sprite?.isConnected&&(spec.mega?poses:atlas).naturalWidth&&t<665){
    if(!pose.isConnected){
     sprite.append(pose);
     const box=sprite.getBoundingClientRect(),s=1280/rect.width;
     palm={x:(box.left+box.width*(spec.mega ? .61 : .69)-rect.left)*s,y:(box.bottom-box.height*(spec.mega ? .96 : 1.21)-rect.top)*s,h:box.height*s};
     if(spec.mega)arms=[...sprite.querySelectorAll('.jfWeapon')].map(w=>{
      const b=w.getBoundingClientRect();
      return {x:(b.left+b.width/2-rect.left)*s,y:(b.top+b.height/2-rect.top)*s};
     });
    }
    pose.classList.toggle('release',t>=impact);
   }else pose.remove();
   c.save();
   const rise=Math.min(1,t/300),fade=Math.max(0,1-(t-impact)/270);
   const shade=c.createLinearGradient(0,0,0,480);
   shade.addColorStop(0,'rgba(4,10,54,'+(.36*rise*fade)+')');
   shade.addColorStop(1,'rgba(5,16,80,0)');
   c.fillStyle=shade;c.fillRect(0,0,1280,480);
   c.globalCompositeOperation='lighter';
   if(spec.mega&&palm&&t<impact+175){
    const {x,y}=palm,dt=t-impact;
    const spark=Math.max(0,1-Math.abs(dt)/112);
    bloom(c,x,y,12+spark*20,.45*rise+spark*.55);
    if(spark){
     for(let i=0;i<8;i++){
      const a=i*Math.PI/4,r=(i%2?12:30)*spark;
      c.beginPath();c.moveTo(x,y);c.lineTo(x+Math.cos(a)*r,y+Math.sin(a)*r);stroke(c,1.3,spark);
     }
    }
    for(const p of arms){
     const glow=Math.min(1,Math.max(0,(t-100)/200),fade);
     bloom(c,p.x,p.y,42,glow*.7);
     if(glow)arc(c,p.x,p.y-40,p.x+8,p.y+40,1.3,Math.floor(t/60),glow);
    }
   }else if(!spec.mega&&palm&&t<impact+125){
    const {x,y,h}=palm;
    const sweep=Math.max(0,Math.min(1,(t-impact+65)/75));
    const handX=x+sweep*h*.10,handY=y+sweep*h*.50;
    const glow=rise*Math.min(1,(impact+125-t)/120);
    bloom(c,handX,handY,54*power*glow,glow);
    if(t<impact)arc(c,x,y,x+Math.sin(t*.045)*28,-5,1.4,Math.floor(t/48),rise);
    if(sweep>0){
     c.beginPath();c.moveTo(x,y);c.quadraticCurveTo(x+h*.34*sweep,y+h*.18*sweep,handX,handY);
     c.quadraticCurveTo(x+h*.27*sweep,y+h*.20*sweep,x,y);
     const trail=c.createLinearGradient(x,y,handX,handY);
     trail.addColorStop(0,'transparent');trail.addColorStop(.6,'#319bff');trail.addColorStop(1,'white');
     c.globalAlpha=glow;c.fillStyle=trail;c.fill();c.globalAlpha=1;
    }
   }
   if(spec.mega&&spec.id==='jZeus'&&strikes.length){
    c.globalCompositeOperation='source-over';
    crown(c,strikes[0].x,t,impact);
    c.globalCompositeOperation='lighter';
   }
   for(const p of strikes){
    const {x,y}=p;
    if(t<impact){
     bloom(c,x,0,165*rise,.55*rise);
     continue;
    }
    const dt=t-impact;
    const gap=p.span/Math.max(1,p.count-1);
    const idx=gap?Math.min(p.count-1,Math.floor(dt/gap)):0;
    const age=dt-idx*gap,alpha=Math.max(0,1-age/285);
    if(!alpha)continue;
    const seed=p.i*41+idx*19+Math.floor(age/58);
    const end=p.ground;
    bloom(c,x,y,152*power,alpha*.86);
    for(let side=-1;side<=1;side++){
     const dx=side*(80+level*14)+Math.sin(seed)*29;
     const zeus=spec.mega&&spec.id==='jZeus';
     arc(c,x+dx,zeus?109:-8,x,end,(side?1.4:5)*power*(zeus?1.55:1),seed+side*4,alpha*(side ? .65 : 1));
    }
    c.beginPath();c.ellipse(x,end,12+age*.47*power,4+age*.1,0,0,Math.PI*2);
    stroke(c,3*alpha,alpha);
    for(let k=0;k<24;k++){
     const a=k*2.4,v=.23+(k%7)*.08;
     const sx=Math.cos(a)*v,sy=-Math.abs(Math.sin(a))*v;
     c.beginPath();c.moveTo(x+sx*age,end+sy*age+age*age*.001);
     c.lineTo(x+sx*(age+18),end+sy*(age+18)+age*age*.001);
     c.lineWidth=1+k%3;c.strokeStyle='rgba(125,222,255,'+alpha+')';c.stroke();
    }
   }
   c.restore();
  }
  draw.cleanup=()=>pose.remove();
  return draw;
 }
 function bloom(c,x,y,r,a){
  if(r<=0)return;
  const g=c.createRadialGradient(x,y,0,x,y,r);
  g.addColorStop(0,'rgba(209,252,255,'+a+')');
  g.addColorStop(.28,'rgba(35,138,255,'+a*.74+')');
  g.addColorStop(1,'rgba(12,50,255,0)');
  c.fillStyle=g;c.fillRect(x-r,y-r,r*2,r*2);
 }
 function stroke(c,width,a){
  c.lineJoin='round';
  for(const [size,color] of [[10,'21,66,246,.09'],[5,'21,105,255,.23'],[2.3,'40,180,255,.6'],[1,'225,252,255,1']]){
   c.globalAlpha=a;c.strokeStyle='rgba('+color+')';c.lineWidth=width*size;c.stroke();
  }
  c.globalAlpha=1;
 }
 function arc(c,x,y,tx,ty,width,seed,a){
  // Subdivide the discharge into finer forks without consuming the run's random sequence.
  let state=(seed+101)*9187;
  const noise=()=>((state=Math.imul(state,1664525)+1013904223|0)/2147483648);
  const forks=[];
  function segment(ax,ay,bx,by,r,depth,branch){
   if(!depth){c.lineTo(bx,by);return}
   const mx=(ax+bx)/2+noise()*r,my=(ay+by)/2+noise()*r*.42;
   if(branch&&depth===3)forks.push([mx,my]);
   segment(ax,ay,mx,my,r*.58,depth-1,branch);
   segment(mx,my,bx,by,r*.58,depth-1,branch);
  }
  const length=Math.abs(ty-y);
  c.beginPath();c.moveTo(x,y);
  segment(x,y,tx,ty,length*.115,length>100?6:4,true);
  stroke(c,width,a);
  c.beginPath();
  for(const [px,py] of forks){
   c.moveTo(px,py);
   segment(px,py,px+noise()*length*.36,py+Math.sign(ty-y)*Math.min(length*.2,Math.abs(ty-py)),length*.055,4,false);
  }
  stroke(c,Math.min(1.4,width*.42),a*.8);
 }
 function command(unit,mega){
  const sprite=unit.querySelector('.jfSprite');
  if(!sprite||!(mega?poses:reactions).naturalWidth)return;
  const layer=document.createElement('span');
  layer.setAttribute('aria-hidden','true');
  layer.className=mega?'jfMegaPose jfPoint':'jfReaction jfGuard';
  sprite.append(layer);
  const ms=540;
  const frames=[{opacity:.8},{opacity:1,offset:.2},{filter:'drop-shadow(0 0 .7cqw #65dfff)',offset:.45},{opacity:1}];
  const a=layer.animate(frames,ms);
  a.playbackRate=effectSpeed();
  a.onfinish=a.oncancel=()=>layer.remove();
  return ms;
 }
 // Replay the two committed resolutions separately, without playing another hand card.
 function apolloParts(events){
  const at=events.findIndex(e=>e[3]==='apollo');
  if(at<0)return;
  const first=events.slice(0,at),second=events.slice(at);
  const power=second.find(e=>e[2]==='activate');
  if(power)first.push(power);
  return [first,second];
 }
 async function playApollo(parts,actor,selector,id,target,castPower,valid,fade){
  for(const [index,events] of parts.entries()){
   const root=main.querySelector(selector);
   if(!root||!valid())return;
   if(index){
    const sun=flash(root,'jfStrike w3',image(3));
    sun?.style.setProperty('--ink','#ffd85e');
   }
   const flight=throwFX.play(events,selector,id,target,actor);
   const attack=combat.attack(root,actor,events,flight,id);
   const triggerTime=animate(flight,index?null:castPower,actor,root,events,id);
   const fadeEnd=index&&fade&&flight?fade(flight):0;
   const ms=Math.max(attack,triggerTime,fadeEnd,(flight?.impact||0)+300,550);
   await new Promise(done=>setTimeout(done,(ms+(index?0:150))/effectSpeed()));
  }
 }
 function cast(unit,id,actor,flight){
  if(!motion||!unit)return;
  const c=cards[id],stage=main.querySelector('.field'),target=main.querySelector('#unit'+(flight?.jeffTarget??actor.target)+' .sprite');
  if(!stage||!c)return;
  const duration=flight?.jeffCommand&&command(unit,flight.jeffCommand==='mega');
  if(c.hades||c.weapon!=null){
   const i=c.hades?12:c.weapon+1;
   const self=[2,8,9,11].includes(i);
   const layer=flash(self?unit:target,'jfStrike w'+i+(c.hades?' jfBlueLance':''),image(i));
   if(layer)layer.style.setProperty('--ink',['','#ffce51','#4ebfff','#ffe775','#ff94ca','#ff453f','#e0faff','#ca2752','#ff9417','#f2bd36','#40c7ff','#ffd350','#54bcff'][i]);
  }
  if(c.n===19)unit.querySelectorAll('.jfWeapon').forEach((w,k)=>{
   const a=w.animate([{translate:'0'},{translate:'36cqw 0',offset:.56},{translate:'0'}],{duration:460,delay:k*40});
   a.playbackRate=effectSpeed();
  });
  return duration;
 }
 function transform(){
  if(motion)battleArt.load('jeff/jeff-solo.png','high');
  flash(main.querySelector('.field'),'jfCut','<b><ruby>μεγάλος！<rt>メガーロス！</rt></ruby></b>');
 }
 function announce(){
  flash(main.querySelector('.field'),'jfComplete','<div class="jfRing">'+ring()+'</div><strong>十二柱集結</strong>',1550);
 }
 const revivalTime=1800;
 function isRevival(event){return event[2]==='shield'&&event[3]==='kuonRevive'}
 // Play on the battle clock. Only committed hits, never a preview, can open a cut-in.
 function kuonCut(stage,{revive=0,delay=0}={}){
  if(!motion||!stage)return 0;
  battleArt.load(revive?'jeff/kuon-revival.png':'jeff/kuon-ten.png','high');
  if(!revive)battleArt.load('jeff/ten.png','high');
  const duration=revive?revivalTime:1440;
  const layer=document.createElement('div');
  layer.className='kuonCut '+(revive?'kuonReturn':'kuonTen');
  layer.setAttribute('aria-hidden','true');
  layer.innerHTML='<div class="kuonPanel"><div class="kuonScene"></div>'+
    (revive?'<div class="kuonRuby"></div>':'<div class="kuonEyes"></div>')+
    '<div class="kuonTitle">'+(revive?'<small>ハーディス</small><b>'+encounters.kuon.trait+'</b><em>復活　HP ＋'+revive+'</em>':
     '<small>八神 久遠</small><b>冥王十閃</b>')+'</div></div>';
  stage.append(layer);
  const panel=layer.firstChild,scene=panel.firstChild;
  const play=(node,frames,start,ms,easing='linear')=>{
   const a=node.animate(frames,{duration:ms,delay:delay+start,fill:'both',easing});
   a.playbackRate=effectSpeed();
   return a;
  };
  const life=play(layer,[{opacity:0},{opacity:1,offset:.065},{opacity:1,offset:.91},{opacity:0}],0,duration);
  life.onfinish=life.oncancel=()=>layer.remove();
  const open='polygon(0 0,100% 0,100% 100%,0 100%)';
  const seam=revive?'polygon(48% 0,49% 0,49% 100%,48% 100%)':'polygon(0 64%,100% 32%,100% 33%,0 65%)';
  play(panel,[{clipPath:seam},{clipPath:open,offset:.17},{clipPath:open,offset:.87},{clipPath:seam}],0,duration);
  play(panel.lastChild,[{opacity:0,translate:revive?'0 24%':'30% 0',filter:'blur(.5cqw)'},
   {opacity:1,translate:'0 0',filter:'blur(0)'}],revive?260:440,245,'cubic-bezier(.12,.78,.2,1)');
  if(revive){
   // The ruby flashes twice, just as it does when Hades answers Kuon at the meeting.
   play(scene,[{filter:'brightness(.35) saturate(.35)'},{filter:'brightness(1.12)',offset:.25},{filter:'brightness(1)'}],0,duration);
   const gem=panel.querySelector('.kuonRuby');
   play(gem,[{opacity:0,scale:.2},{opacity:1,scale:1,offset:.25},{opacity:0,scale:1.4}],120,530).effect.updateTiming({iterations:2});
   for(let i=0;i<22;i++){
    const ember=document.createElement('i');
    ember.style.left=(i*37%100)+'%';
    ember.style.top=(70+i*19%36)+'%';
    panel.append(ember);
    play(ember,[{opacity:0,transform:'translateY(0) rotate(25deg)'},{opacity:1,offset:.26},
     {opacity:0,transform:'translate('+((i%5)-2)*2+'cqw,-'+(10+i%7*4)+'cqw) rotate(205deg)'}],i*41,700+i%4*120);
   }
  }else{
   play(panel.querySelector('.kuonEyes'),[{clipPath:open},{clipPath:'polygon(0 35%,100% 5%,100% 65%,0 95%)',offset:.45},{clipPath:seam,opacity:0}],275,215);
   play(scene,[{translate:'5% 0',scale:1.15},{translate:'0 0',scale:1,offset:.28},{translate:'-1% 0',scale:1.06}],300,1140,'ease-out');
   for(let i=0;i<10;i++){
    const slash=document.createElement('i');
    slash.style.top=(8+i*31%85)+'%';
    slash.style.rotate=((i%2?-1:1)*(8+i*11%27))+'deg';
    panel.append(slash);
    play(slash,[{opacity:0,transform:'scaleX(0)'},{opacity:1,transform:'scaleX(1)',offset:.32},{opacity:0,transform:'scaleX(1) scaleY(.1)'}],330+i*87,285);
   }
  }
  return delay+duration;
 }

 function sprite(g){
  const j=g.jeff,list=j.order.slice();
  for(const id of g.hand)if(id==='jZeus'||cards[id].hades)list.push(id==='jZeus'?-1:11);
  // Leave the centre open so the character never covers the middle weapon.
  const left=Math.ceil(list.length/2);
  const weapons=list.map((i,k)=>{
   const side=k<left?-1:1;
   const count=side<0?left:list.length-left;
   const outer=side<0?k:list.length-1-k;
   const a=side*(count===1?48:70-outer*38/(count-1));
   return '<span class="jfWeapon w'+i+(i===11?' jfBlue':'')+'" style="--a:'+a+'deg;--r:'+(k%2?10:9)+'cqw">'+image(i+1)+'</span>';
  }).join('');
  const man=battleArt.source(j.mega?'jeff/jeff-solo.png':'jeff/normal.png');
  return '<div class="sprite jfSprite '+(j.mega?'mega':'')+'">'+weapons+'<img class="jfMan" src="'+man+'" alt=""></div>';
 }
 const ring=()=>symbols.map((_,k)=>'<b style="--a:'+k*30+'deg">'+symbols[k]+'</b>').join('');
 function bar(g){
  const j=g.jeff;if(!j)return '';
  const slots=j.order.map(i=>btn('jfInfo:'+i,medallion(i+1),'jfSigil','aria-label="'+jeffKit.weapons[i][0]+'"')).join('');
  return '<div class="jfBar '+(j.mega?'mega':'')+'">'+(j.permanent?'<div class="jfRing">'+ring()+'</div>':'')+
   '<div class="jfCount">'+(j.mega?'<em>μεγάλος！</em>':'')+'<span data-term="錬成">錬成 '+j.order.length+' / '+j.slots+'</span></div><div class="jfSlots">'+slots+
   '<span class="jfEmpty">'+('◇ '.repeat(Math.max(0,Math.min(11,j.slots)-j.order.length)))+'</span></div>'+
   '<small><span data-term="帯電">帯電 ＋'+j.charge+'</span>'+(g.awake==='jeff0'?'　心臓 '+(j.heartProgress??0)+'/2':'')+'　<span data-term="ライトニング">ライトニング</span>　'+(j.t.bolts||0)+'回</small>'+
   (g.awake==='jeff1'&&!j.t.invoke&&j.order.length?btn('jeffChoice:-1','共演'):'')+'</div>';
 }
 function show(i){
  hide();
  if(!game?.jeff||!jeffKit.has(game,i))return;
  const id=jeffKit.wid(i),card=game.handCard(game.hand.indexOf(id));
  const mark=main.querySelector('[data-do="jfInfo:'+i+'"]');if(!mark)return;
  main.querySelectorAll('.jfWeapon.w'+i+',[data-do="play:'+game.hand.indexOf(id)+'"]').forEach(el=>el.classList.add('jfFocus'));
  main.querySelector('.field').insertAdjacentHTML('beforeend','<aside class="jfTip"><b>'+card.name+'　◆ '+game.cost(game.hand.indexOf(id))+'</b><p>'+terms(card.desc)+'</p></aside>');
 }
 function hide(){main.querySelector('.jfTip')?.remove();main.querySelectorAll('.jfFocus').forEach(el=>el.classList.remove('jfFocus'))}
 function history(g,i=2){
  const count=g.pillars.length,battle=g.phase==='battle';
  const lit=k=>g.pillars.includes(k?k-1:11);
  const held=k=>battle&&k>0&&jeffKit.has(g,k-1);
  const status=k=>held(k)?'◆ 手札にあり':lit(k)?'✓ 錬成済み':'未錬成';
  const god=k=>k?jeffKit.weapons[k-1][0]:'ゼウス';
  const items=symbols.map((glyph,k)=>{
   const angle=k*Math.PI/6;
   return btn('jHistory:'+k,'<i aria-hidden="true">'+glyph+'</i><span>'+god(k)+'</span>',
    (lit(k)?'lit ':'')+(held(k)?'held':''),
    'aria-label="'+god(k)+' '+status(k)+'" aria-pressed="'+(i===k)+'" style="left:'+(50+39*Math.sin(angle))+'%;top:'+(50-39*Math.cos(angle))+'%"');
  }).join('');
  const wires=symbols.map((_,k)=>'<g class="wire '+(lit(k)?'on':'')+'" transform="rotate('+30*k+' 100 100)"><path d="M100 59V54L105 49V37M105 49H96L92 45" fill="none" stroke="currentColor" stroke-width="3"/><circle cx="105" cy="37" r="3" fill="currentColor"/><circle cx="92" cy="45" r="2.5" fill="currentColor"/></g>').join('');
  const shield=`<svg viewBox="0 0 200 200" role="img" aria-label="アテナの鏡盾　錬成済み${count} / 12 柱">
   <use href="#ath-shield"/>${wires}
   <circle class="athCore" style="filter:drop-shadow(0 0 ${count}px #4285ff)" cx="100" cy="100" r="39" fill="#081935" stroke="#358ed4" stroke-width="2"/>
<g text-anchor="middle" fill="#fff3cd" font-family="sans-serif"><text x="100" y="101" font-size="33" font-weight="bold">${count}</text><text x="100" y="122" font-size="16" fill="#bde7ff">/ 12 柱</text></g>
</svg>
<svg class="arc" aria-hidden="true" viewBox="0 0 200 200" fill="none" stroke="#aefaff" stroke-width="1.3">
<g><path id="athena-bolt" d="M76 43 86 38 89 41 99 36 97 39 112 38 116 34 121 41 131 43 128 46 143 51 150 61 M121 41 122 47 127 49"/><use href="#athena-bolt" transform="rotate(120 100 100)"/><use href="#athena-bolt" transform="rotate(240 100 100)"/></g>
</svg>`;
  const [use,aura]=i?jeffKit.weaponDescription(i-1).split('\n威光：'):[cards.jZeus.desc,'「メガーロス！」移行時に《ゼウスの雷霆》を手札に加える。錬成枠は使わない。'];
  const full=i?jeffKit.weaponDescription(i-1,true):'雷を使うたびにライトニング5が発動する。';
  const slots=battle?g.jeff.order.length+' / '+g.jeff.slots+' 枠':'戦闘外';
  const opened=dialog.open&&dialog.querySelector('.jfHistory');
  dialog.innerHTML=`<section class="jfHistory" aria-label="アテナ・サポートシステム">
   <header><div><small>このランの錬成履歴</small><h2>アテナ・サポートシステム</h2></div>${btn('close','閉じる ×')}</header>
   <div class="athSummary"><span>ゼウスの雷霆　<strong>${5*count}</strong> ダメージ</span><span>十三番目の神　${count===12?'<strong>0コスト条件達成</strong>':'あと <strong>'+(12-count)+'</strong> 柱で0コスト'}</span></div>
   <div class="athLayout"><div><div class="gods ${count===12?'complete':''}">${shield}${items}</div>
   <div class="key">◆ 手札にあり　 ✓ 錬成済み　 無印 未錬成</div></div>
   <article aria-live="polite"><small>${status(i)}　／　コスト ${i?jeffKit.weapons[i-1][1]:cards.jZeus.cost}</small>
   <h3>${god(i)}</h3><small>現在の錬成　${slots}</small><hr>
   <strong>${i?'威光（手札にある間）':'入手条件'}</strong><p>${terms(aura||'なし')}</p>
   <strong>使用時</strong><p>${terms(use)}</p>
   <strong>メガーロス！</strong><p>${terms(i&&full===jeffKit.weaponDescription(i-1)?'通常時と同じ':full)}</p></article></div></section>`;
  if(!dialog.open)dialog.showModal();
  if(opened)dialog.querySelector('[aria-pressed=true]').focus({preventScroll:true});
  else dialog.scrollTop=0;
 }
 function choices(g){
  const q=g.jeff?.choices[0];if(!q)return '';
  const pile={opening:g.draw,discard:g.hand,retrieve:g.discard,zero:g.hand}[q.kind];
  const title={opening:'初手のパワーを選ぶ',discard:'捨てるカードを選ぶ',retrieve:'回収するパワーを選ぶ',zero:'コストを0にするカードを選ぶ',invoke:'神々の共演'}[q.kind]||'錬成する神器を選ぶ';
  return '<section class="jfChoice"><h2>'+title+'</h2><div>'+q.options.map(k=>{
   const c=pile?cards[pile[k]]:jeffKit.view(g,cards[jeffKit.wid(k)]);
   return btn('jeffChoice:'+k,(pile?'':medallion(k+1))+'<b>'+c.name+'</b><small>'+terms(c.desc)+'</small>');
  }).join('')+(q.kind==='opening'?btn('jeffChoice:-2','このまま開始'):'')+'</div></section>';
 }
 function duel(g){
  const win=g.phase==='duelWon';
  const ready=battleArt.load(win?'awakening/kuon-portrait.webp':'jeff/faceoff.png','high');
  if(!win)battleArt.follow(g,ready,()=>{
    if(motion)jeffClash.preload();
    else battleArt.load('jeff/kuon1.png');
  });
  main.innerHTML='<section class="jfDuel '+(win?'':'jfMeeting')+'"><article><small>第3層　／　八神久遠 ＆ ハーディス</small><h1>'+(win?'果たされた決着':'もう一度、君と')+'</h1>'+
    (win?'<p>久遠「俺たちの負けだ、ジェフ」</p><p>ジェフ「メガーロス！　次はもっと強くなった君と戦いたい！　もちろん、君もだよ、ハーディス」</p><h3>'+(g.key==='jeff'?'神々の寵児　／　果たされた欲望':'冥府からの帰還')+'</h3>'+btn('duelContinue','先へ進む','primary'):
    '<p>ジェフ「ヘーレテ、八神久遠！　今度こそ、心ゆくまで力比べをしようじゃないか！」</p><p>槍の赤い宝石が短く二度光る。久遠はジェフから目を逸らさず、穂先を向けた。</p><p>久遠「……聞いたか、ハーディス。今度こそ、だとさ。行くぞ、相棒」</p><strong>敗北するとラン終了。'+(g.coop?'全員の同意で挑戦。':'')+'</strong><nav>'+(g.duelVote!=null?'仲間の選択を待っています':btn('rematch:0','今回は見送る')+btn('rematch:1','再戦する','primary'))+'</nav>')+'</article></section>';
 }
 document.addEventListener('pointerover',e=>{
  const b=e.target.closest('.jfSigil');
  if(e.pointerType==='mouse'&&b)show(+b.dataset.do.split(':')[1]);
 });
 document.addEventListener('pointerout',e=>{
  const b=e.target.closest('.jfSigil');
  if(e.pointerType==='mouse'&&b&&!b.contains(e.relatedTarget))hide();
 });
 document.addEventListener('pointerdown',e=>{if(!e.target.closest('.jfTip,.jfSigil'))hide()},true);
 document.addEventListener('click',e=>{
  if(game?.key==='jeff'&&e.target.closest('[data-relic="starter_jeff"]')&&!busy){
   e.stopImmediatePropagation();history(game);
  }
 },true);
 function action(op,arg){
  if(op==='jfInfo')return show(+arg);
  if(op==='jHistory')return history(game,+arg);
  if(game.coop)return online.send(op,Number(arg||0));
  const before=game.events?.length||0;
  if(game[op](Number(arg||0))){
   render();
   // Invoking a held weapon can deal a lethal hit without playing a card.
   if(op==='jeffChoice'&&game.foe?.rematch&&motion){
    const revival=game.events.slice(before).find(isRevival);
    if(revival){
     const actor=game,delay=kuonCut(main.querySelector('.battle'),{revive:revival[4]});
     busy=true;
     setTimeout(()=>{if(game===actor){busy=false;flushEnd()}},delay/effectSpeed());
    }
   }
  }
 }
 return {kuonArt,kuonMove,kuonHit,kuonCut,isRevival,revivalTime,charge,sprite,bar,history,choices,duel,action,clash,cast,thunder,lightning,reaction,transform,announce,apolloParts,playApollo};
})();

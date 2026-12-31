'use strict';
// Battle RNG is consumed by the attack itself. Paint only its recorded contacts.
// One presentation clock drives projectiles, numbers, recoil, SE and cleanup.
const queenRose=(()=>{
 const pi=Math.PI,tau=2*pi;
 const clamp=x=>Math.max(0,Math.min(1,x));
 const ease=x=>{const u=clamp(x);return u*u*(3-2*u)};
 const out=x=>1-(1-clamp(x))**3;
 const mix=(a,b,t)=>a+(b-a)*t;
 const profiles={
  B01:[208,75,315],B02:[155,93,275],C03:[220,70,320],C18:[197,92,360],
  U17:[162,71,335],U18:[175,86,295],U19:[235,101,360],
  D08:[305,79,420],D12:[310,115,430]
 };
 function timing(events,compact=false){
  const first=events.find(ev=>ev[2]==='queen'&&ev[1]==='forgeRose');
  if(!first)return null;
  const code=first[3],[lead,step,tail]=profiles[code];
  const records=[],hits=[],delays=new Map(),numbers=new Map(),merged=new Set(),lanes=new Map();
  let pass=0;
  for(const ev of events){
   if(ev[2]==='hit'&&ev[0]>=0)hits.push(ev);
   if(ev[2]!=='queen'||ev[1]!=='forgeRose')continue;
   const whole=code==='B01'||code==='D08',actual=ev[5].targets;
   // The attack marker follows each resolution, including potion repeats.
   let prev=Infinity;
   for(const i of actual){
    if(!whole||i<=prev)pass++;
    prev=i;
    const k=hits.findIndex(hit=>hit[0]===i);
    records.push({i,round:pass-1,event:k===-1?null:hits.splice(k,1)[0]});
   }
   hits.length=0;
  }
  // Very large banks stay playable. Coalesce adjacent visual contacts per
  // target, retaining all damage and all actual rolls in the battle ledger.
  const beats=Math.min(pass,compact?1:18),span=Math.min((beats-1)*step,code==='D08'?890:800);
  const times=Array.from({length:beats},(_,j)=>compact?64:lead+Math.round(j*span/Math.max(1,beats-1)));
  const groups=new Map(),orders=new Map();
  for(const contact of records){
   const {i,round,event}=contact,beat=pass<=1?0:Math.round(round*(beats-1)/(pass-1));
   const key=i+'-'+beat,at=times[beat];
   if(event)delays.set(event,at);
   let group=groups.get(key);
   if(!group){
    const pos=orders.get(i)||0;
    group={i,at,beat,amount:0,count:0,event,pos};
    groups.set(key,group);orders.set(i,pos+1);
   }
   group.count++;group.amount+=event?.[3]||0;
   if(event&&group.event!==event)merged.add(event);
  }
  const contacts=Array.from(groups.values()),impact=times.at(-1)||0;
  for(const c of contacts){
   const total=orders.get(c.i);
   if(c.count>1&&c.event)numbers.set(c.event,'−'+c.amount);
   if(c.event)lanes.set(c.event,{index:c.pos,total});
  }
  const ms=compact?240:impact+tail;
  return {royal:'forgeRose',impact,delays,numbers,lances:new Set(),hits:[],piercing:false,
   rose:{code,times,contacts,merged,lanes,compact,ms}};
 }
 // Source rectangles have a little padding around the actual silhouettes.
 // The two sheets are independent and may decode in either order.
 const rects=[
  [34,28,359,367],[420,105,414,203],[840,0,414,404],
  [0,419,418,386],[422,392,411,434],[839,415,415,408],
  [0,830,418,424],[464,819,319,435],[834,880,420,326],
  [16,9,390,396],[425,0,402,407],[837,42,417,317],
  [14,427,390,383],[424,422,408,369],[837,469,417,293],
  [1,797,416,423],[421,818,412,390],[834,792,420,427]
 ];
 const assets=['rose-effects','rose-impact'];
 function brushes(c,load){
  const sheets=assets.map(name=>load(name));
  function sprite(k,x,y,w,h=w,angle=0,alpha=1,light=false){
   const image=sheets[k<9?0:1];
   if(!image?.naturalWidth||alpha<=0||w<=0||h<=0)return;
   const [a,b,r,s]=rects[k],scale=image.naturalWidth/1254;
   c.save();c.translate(x,y);c.rotate(angle);c.globalAlpha*=clamp(alpha);
   if(light)c.globalCompositeOperation='lighter';
   c.drawImage(image,a*scale,b*scale,r*scale,s*scale,-w/2,-h/2,w,h);
   c.restore();
  }
  // Colours repeat across every contact. Stretch the same gradient along
  // each ray; the width, spin and additive blend still follow its own beat.
  const rays=new Map();
  function ray(x,y,angle,length,thick,ink,a){
   if(a<=0||!length||!thick)return;
   let g=rays.get(ink);
   if(!g){
    g=c.createLinearGradient(-1,0,1,0);
    g.addColorStop(0,ink+'00');g.addColorStop(.32,ink);g.addColorStop(.5,'#fffbe2');g.addColorStop(.68,ink);g.addColorStop(1,ink+'00');
    rays.set(ink,g);
   }
   c.save();c.translate(x,y);c.rotate(angle);c.scale(length,thick);
   c.globalAlpha*=clamp(a);c.globalCompositeOperation='lighter';
   c.fillStyle=g;c.beginPath();c.moveTo(-1,0);c.lineTo(0,-1);c.lineTo(1,0);c.lineTo(0,1);c.fill();
   c.restore();
  }
  // Thorns and petals are projected individually. Angular drag, spin and
  // gravity separate the initial directional spray from the falling debris.
  function fragments(k,x,y,size,u,count,seed=0,bias=0){
   if(u<0||u>=1)return;
   for(let j=0;j<count;j++){
    const t=clamp((u-(j%4)*.024)*1.12);
    if(!t||t>=1)continue;
    const f=(j*73+seed*43)%97/97,a=j*2.39996+seed*.77;
    const d=size*(.34+.77*f)*(1-Math.exp(-4.8*t));
    const side=.105*size*Math.sin(t*5+a)*t;
    const px=x+Math.cos(a)*d+side+size*bias*t;
    const py=y+Math.sin(a)*d*.72+size*(.57*t*t-.14*t);
    const span=size*(k===9?.20:.123)*(.56+f)*(.6+.4*out(t*7));
    const angle=a+(j%2?1:-1)*t*(2+f*5),spin=.2+.8*Math.abs(Math.cos(angle*1.7));
    sprite(k,px,py,span,span*spin,angle,(1-ease((t-.35)/.65))*.95);
   }
  }
  return {sprite,ray,fragments};
 }
 function play(host,actor,plan,tools,review){
  const {code,contacts,times,ms,compact}=plan;
  const {node,ctx:c,w,h}=tools.makeSurface(host,'petals','');
  const {sprite,ray,fragments}=brushes(c,tools.loadStrip);
  const unit=Math.min(w*.49,h*.80),targets=new Map();
  const chair=actor?.querySelector('.rqChair');
  const [sx,sy]=tools.origin(chair,node,.2,.35);
  const chairBox=chair?.getBoundingClientRect();
  // The 2:3 throne artwork uses bottom-centred contain inside the chair.
  // Emit beyond her raised fingertip, leaving her face visible on tall screens.
  const figure=chairBox?Math.min(chairBox.height,chairBox.width*1.5):unit*.45;
  // Capture once, before death recoil or a formation change can move a target.
  for(const {i} of contacts)if(!targets.has(i)){
   const el=host.querySelector('#unit'+i+' .sprite');
   if(!el)continue;
   const [x,y]=tools.origin(el,node,.72,.4),r=el.getBoundingClientRect();
   const span=Math.max(unit*.29,Math.min(unit*.58,Math.max(r.width,r.height)*1.05));
   targets.set(i,{x:x*w,y:y*h,size:span});
  }
  const from=[sx*w+figure*.29,sy*h+(chairBox?.height??figure)*.5-figure*.701];
  const start=times[0],end=times.at(-1);
  const crimson='#f52a67',ice='#a3eaff',gold='#ffc763';
  const palace=code==='D08',rain=code==='U17',many=times.length>2;
  const ally=actor?.classList?.contains('ally');
  const palaceArt=palace&&!ally&&!compact&&tools.loadStrip('rose-palace');
  const court=Array.from(targets.values());
  const forge=code==='B01'||code==='B02'||code==='C03';
  const major=palace||code==='D12';
  // Contact windows, positions and the palace horizon stay fixed while
  // the animation runs, even when several foes recoil at different times.
  const wind=compact?0:Math.min(start,major?280:190);
  const strikes=[];
  for(const {beat,at:hit,i} of contacts){
   const target=targets.get(i);
   if(!target)continue;
   const {x,y,size:r}=target,last=hit===end;
   const life=compact?175:many&&!last?238:ms-end;
   const seed=beat*7+i*13,sign=(beat+i)%2?1:-1;
   const offset=many&&!compact&&!last?.15*r:0;
   const cx=x+Math.cos(seed*2.32)*offset,cy=y+Math.sin(seed*2.32)*offset;
   strikes.push({hit,life,last,beat,x,y,r,seed,sign,cx,cy});
  }
  let dimmer,skyline;
  if(!compact&&!ally&&major){
   dimmer=c.createLinearGradient(0,0,0,h);
   dimmer.addColorStop(0,'#12031e00');dimmer.addColorStop(.19,'#210421ae');
   dimmer.addColorStop(.55,'#26021c88');dimmer.addColorStop(.78,'#23032000');
  }
  if(!compact&&!ally&&palace&&court.length){
   const center=court.reduce((a,b)=>a+b.x,0)/court.length;
   const floor=Math.min(...court.map(p=>p.y-p.size*.06));
   const width=Math.min(w*(h>w?.64:.57),Math.max(0,floor)*2.76);
   const left=h>w?sx*w+figure*.19:width*.01;
   const mid=Math.min(w-width*.49,Math.max(left+width*.5,center));
   skyline={floor,width,mid};
  }
  if(!compact&&!review)tools.gesture(actor,host,code==='B02'?'white':'black');
  const path=(x,y,u,bend,ink,width)=>{
   const [x0,y0]=from,dx=x-x0,dy=y-y0;
   const px=x0+dx*u,py=y0+dy*u-Math.sin(u*pi)*bend;
   const t0=Math.max(0,u-.32),ax=x0+dx*t0,ay=y0+dy*t0-Math.sin(t0*pi)*bend;
   const g=c.createLinearGradient(ax,ay,px,py);
   g.addColorStop(0,ink+'00');g.addColorStop(.75,ink);g.addColorStop(1,'#fff9e7');
   c.save();c.strokeStyle=g;c.lineWidth=width;c.globalCompositeOperation='lighter';c.lineCap='round';
   c.beginPath();c.moveTo(ax,ay);
   for(let k=15;k>=0;k--){
    const t=Math.max(0,u-k*.02);
    c.lineTo(x0+dx*t,y0+dy*t-Math.sin(t*pi)*bend);
   }
   c.stroke();c.restore();
   return [px,py,Math.atan2(dy-pi*bend*Math.cos(u*pi),dx)];
  };
  tools.clock(node,ms,at=>{
   c.clearRect(0,0,w,h);
   if(!compact){
    if(major){
     const dim=ease(at/155)*(1-ease((at-end)/325));
     c.save();c.globalAlpha=dim;c.fillStyle=dimmer;c.fillRect(0,0,w,h);c.restore();
    }
    const cast=ease(at/68)*(1-ease((at-end+40)/170)),scale=Math.min(unit*(major?.16:.102),figure*(major?.32:.24));
    sprite(4,...from,scale,scale,-at*.0033,.78*cast,true);
    sprite(forge?2:5,...from,scale*.52,scale*.52,at*.0014,.87*cast,forge);
    if(skyline){
     // One skyline for the whole formation. Keep the towers above the
     // enemies so the flashes and damage values remain easy to follow.
     const fade=ease(at/235)*(1-ease((at-end)/295));
     const {floor,width,mid}=skyline;
     if(palaceArt?.naturalWidth&&width>0){
      const height=width*palaceArt.naturalHeight/palaceArt.naturalWidth;
      const rise=height*(.10+.19*(1-ease(at/320)));
      c.save();c.globalAlpha=fade*.84;
      c.drawImage(palaceArt,mid-width/2,floor-height+rise,width,height);
      c.restore();
      ray(mid,floor+rise-height*.12,0,width*.46,unit*.004,gold,fade*.51);
     }else for(const {x,y,size:r} of court){
      sprite(3,x,y-r*.47,r*.43,r*.34,0,fade);
     }
    }
    if(rain||palace){
     const curtain=ease(at/100)*(1-ease((at-end)/290));
     for(let j=0;j<(palace?26:13);j++){
      const u=(at/(540+j%5*95)+j*.2747)%1,a=j*2.3999+at*.003;
      const x=w*(.37+((j*23)%47)/77)+Math.sin(a)*unit*.095,y=h*(.065+.58*u);
      const sz=unit*(.023+.013*(j%3));
      sprite(0,x,y,sz,sz*(.25+.75*Math.abs(Math.sin(a))),a,curtain*Math.sin(pi*u)*.78);
     }
    }
   }
   for(const strike of strikes){
    const age=at-strike.hit;
    if(age< -wind||age>=strike.life)continue;
    const {life,last,beat,x,y,r,seed,sign,cx,cy}=strike;
    if(age<0){
     const u=1+age/wind,p=u*u,a=ease(u*3),s=r*(.16+.23*ease(u));
     if(code==='C18'||code==='U19'){
      // A descending crown for 跪け. Closing thorns for 沈黙の重み.
      if(code==='C18'){
       sprite(3,x,y-r*(.93-.82*p),r*.58,r*.45,0,a);
       sprite(4,x,y+.22*r,r*.84,r*.27,0,a*.86,true);
      }else{
       for(const d of [-1,1]){
        sprite(8,x+d*r*(.65-.58*p),y,r*.94,r*.35,d*1.17,a);
        sprite(12,x+d*r*(.57-.55*p),y,r*.32,r*.32,d*pi*.5,a);
       }
      }
     }else if(code==='C03'||palace||code==='D12'){
      const fall=code==='D12'?1.26:palace?.84:.69;
      const axis=code==='D12'?0:sign*(.22+(beat%3)*.18);
      const shaft=fall*r*(1-p);
      const dx=cx+Math.sin(axis)*shaft,dy=cy-Math.cos(axis)*shaft;
      sprite(7,dx,dy,s*(major?.93:.49),r*(code==='D12'?.95:.64),axis,a,true);
      if(code==='D12'){
       sprite(4,x,y,r*(1.26-.53*p),r*(1.26-.53*p),u*1.34,a*.97,true);
       for(const d of [-1,1])sprite(8,x+d*r*(.78-.71*p),y,r,r*.46,d*.78,a);
      }
     }else{
      const bend=r*(rain?(sign*.32+(beat%5)*.09):code==='B02'?.045:code==='U18'?.49:.23);
      const ink=code==='B02'?ice:forge?gold:crimson;
      const [px,py,angle]=path(cx,cy,p,bend,ink,Math.max(1.5,r*(rain?.009:.016)));
      if(code==='B01')sprite(6,px,py,s*1.16,s*1.16,angle+u*pi,a);
      else if(code==='B02')sprite(11,px,py,s*1.43,s*.64,angle,a,true);
      else if(code==='U18'){
       sprite(1,px,py,s*1.52,s*.62,angle,a);
       sprite(17,cx,cy,r*.32,r*.32,-u*.65,a*.75);
      }else sprite(0,px,py,s*.6,s*.43,angle+pi*.72,a);
     }
     continue;
    }
    const u=age/life,fade=1-ease(u),reach=out(u*1.48);
    const size=r*(compact?.48:major&&last?1.16:many&&!last?.57:.9);
    const ink=code==='B02'?ice:forge||code==='C18'?gold:crimson;
    if(compact){
     sprite(forge?2:5,x,y,size,size,0,.67*fade);continue;
    }
    if((last||!many)&&!rain&&code!=='B02'&&code!=='U18'){
     const ring=size*(.52+.79*reach);
     sprite(4,cx,cy,ring,ring,u*(forge?-.76:.74),fade*.71,true);
    }
    if(code==='C18')sprite(3,cx,cy-size*.18,size*.69,size*.54,0,fade);
    if(code==='U19'||code==='D12')sprite(13,cx,cy,size*reach,size*reach,u*.46,fade);
    if(rain){
     const angle=sign*(.31+seed%4*.17);
     const cut=size*(last?1.53:1.05);
     sprite(1,cx,cy,cut,cut*.46,angle-sign*u*.61,fade);
     if(last)sprite(5,cx,cy,size*.86*reach,size*.86*reach,u*sign,fade);
     ray(cx,cy,angle,size*.73,size*.009,'#ff3c80',fade*.75);
    }else if(palace||code==='U18')sprite(5,cx,cy,size*.69*reach,size*.69*reach,-u*sign*.95,fade);
    if(code==='B01'||code==='C03')sprite(6,cx,cy,size*.92,size*.92,-u*3.6,fade*.88);
    if(code==='B02'||code==='U18'){
     const tilt=code==='B02'?-.23:.49;
     sprite(code==='B02'?11:14,cx,cy,size*1.58,size*.62,tilt-u*.43,fade);
     ray(cx,cy,tilt,size*.98,size*.024,ink,fade);
    }
    const core=size*(.21+.72*reach)*(rain?.55:1);
    sprite(code==='B02'?10:2,cx,cy,core,core,.17*seed+u*.38,fade*(major?1:.85),true);
    if(!rain)ray(cx,cy,code==='D12'?pi*.5:sign*.25,size*(.54+.38*reach),size*.024,ink,1-ease(u*3.9));
    if(!rain&&(!many||last))ray(cx,cy,-sign*1.18,size*.63,size*.014,gold,1-ease(u*2));
    fragments(code==='B02'?9:code==='U19'?12:0,cx,cy,size*(rain?1:.76),u,many&&!last?4:rain?19:major?18:10,seed,forge?.21:0);
    if(!many||last)tools.spray(c,w,h,u,cx/w,cy/h,[ink,'#fff2b4','#ff8fb3'],major?34:17,.065);
   }
  },null,review);
  return ms;
 }
 // Additional detail is confined to the hit window of the existing
 // greatsword swing. The white wave reaches all foes; black stays on the mark.
 function impact(c,load,kind,form,targets,focus,size){
  const {sprite,ray,fragments}=brushes(c,load);
  const cross=kind==='forgeCross',black=kind==='forgeBlack';
  const points=black?[focus]:targets;
  const scale=size*Math.min(.55+.08*form,targets.length>2?.50:targets.length>1?.59:.79);
  return age=>{
   if(age< -340||age>=475)return;
   for(let i=0;i<points.length;i++){
    const [x,y]=points[i],marked=points[i]===focus,pair=cross&&marked;
    const r=scale*(pair?1.07:1),a=.26+(i%2)*.042;
    if(age<0){
     const t=clamp(1+age/340),alpha=ease(t*2.5)*.74,drift=out(t);
     if(!black){
      sprite(15,x,y,r*(1.12-.34*drift),r*(1.12-.34*drift),0,alpha);
      sprite(10,x,y,r*.28,r*.28,t*1.26,alpha,true);
     }
     if(black||pair){
      for(let j=0;j<6;j++){
       const angle=t*1.2+tau*j/6,rad=r*(.72-.51*t*t);
       sprite(12,x+rad*Math.cos(angle),y+rad*Math.sin(angle),r*.16,r*.21,angle+pi*1.24,alpha);
      }
      sprite(4,x,y,r*.63,r*.63,-t*1.5,alpha*.82,true);
     }
     continue;
    }
    const u=age/475,fade=1-ease((u-.08)/.87),open=out(age/220),flash=1-ease(age/132);
    const slash=out(age/170),angle=black?.76:pair?pi*.25:-a;
    if(!black){
     sprite(11,x,y,r*(1+1.18*slash),r*.58,pair?-angle:-a-u*.32,(pair?.41:.55)*fade);
     if(!pair)sprite(15,x,y,r*1.17*open,r*1.17*open,0,.49*fade);
     fragments(9,x,y,r*.9,u,7+form*3,i+4,.17);
     if(!pair)ray(x,y,-a,r*1.24,r*.013,'#b8eaff',.64*fade);
    }
    if(pair||black){
     sprite(14,x,y,r*(.86+1.18*slash),r*.65,angle+.62,.86*fade);
     if(black)sprite(13,x,y,r*.85*open,r*.85*open,u*.5,fade);
     fragments(12,x,y,r*.99,u,7+form*3,i+6,-.09);
     fragments(0,x,y,r*.8,u,6+form*2,i+2,.12);
     ray(x,y,angle,r*1.18,r*.012,'#fc2578',fade*.68);
    }
    if(pair){
     sprite(16,x,y,r*1.25,r*1.25,0,fade*.72);
     sprite(4,x,y,r*1.37*open,r*1.37*open,-u*1.15,fade*.56);
     ray(x,y,-angle,r*1.1,r*.012,'#ffdb81',fade*.57);
    }
    const burst=r*(.18+.69*open);
    sprite(pair?17:black?2:10,x,y,burst,burst,angle*.19+u*.21,flash*.57,true);
    ray(x,y,.015,r*1.14,r*.013,'#ffe298',flash*.6);
    ray(x,y,pi*.5,r*.74,r*.009,'#ffe298',flash*.6);
   }
  };
 }
 return {timing,play,impact,assets};
})();
if(typeof module!=='undefined')module.exports=queenRose;

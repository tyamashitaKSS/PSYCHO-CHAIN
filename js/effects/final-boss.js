'use strict';
// The action carries its original form even when a counter transforms the boss.
const finalBossFX=(()=>{
 const forms={
   50:[['beam','#ff8038'],['beam','#ff326f']],
   51:[['slash','#ffcf55'],['slash','#ff405c']],
   52:[['shock','#6edbff'],['beam','#20ffd6'],['slash','#bc78ff'],['shock','#ff3569']],
   53:[['beam','#ffda65'],['beam','#4deaff'],['beam','#ff6836']]
 };
 // The same score drives the full animation and the sound-only quick round.
 const skills=new Map(Object.entries({
   権限剥奪:'lockdown',監視光線:'scan',多重掃討:'sweep',都市防衛:'city',終末光線:'dusk',
   執行剣:'edge',断罪連撃:'flurry',正義の布告:'edict',絶対断罪:'cleave',無慈悲なる執行:'cross',
   小攻撃:'bolt',共鳴光線:'echo',増殖命令:'clone',多重照射:'salvo',
   次元切断:'slice',位相転換:'shift',位相干渉:'warp',多重次元切断:'shred',空間侵食:'erode',
   終焉光線:'core',無限連撃:'barrage',永久機関:'engine',心臓の鼓動:'pulse',
   '光鎖・束縛':'chains',創世光線:'dawn',多重演算:'compute',世界構築:'build',
   再編光線:'prism',多重創造:'stars',世界再構築:'rebuild',神の宣告:'decree',天地断絶:'divide',
   日没宣言:'sunset',永久夜:'night',黄昏の審判:'eclipse',
   判決執行:'sentence',最終判決:'swords',
   大攻撃:'reactor',同期演算:'sync',次元崩壊:'rift',存在消滅:'void',
   無限終焉:'heart',再起動の衝撃:'restart',
   神罰:'pillar',天地創造:'creation',終末演算:'matrix',終焉の光:'nova',世界消滅:'collapse'
 }));
 const grand=new Set('sunset night eclipse sentence swords reactor sync rift void heart restart pillar creation matrix nova collapse'.split(' '));
 const wards=new Set(['city','edict','clone','engine','build','rebuild']);
 function skill(stage,action){
   if(!forms[stage])return;
   if(action.i)return ['sun','gun','copy','turret'][stage-50];
   return skills.get(action.cast?.name);
 }
 function prepare(stage,actions){
   if(!forms[stage])return;
   const ids=actions.map(action=>skill(stage,action)).filter(Boolean);
   if(ids.some(id=>grand.has(id)||id==='chains'))ids.unshift('rise'+stage);
   gameAudio.prepareZenith(ids);
 }
 function sound(stage,action,h,count,time=0){
   const id=skill(stage,action);
   if(!id||(!count&&action.i))return false;
   const fin=count>1&&h===count-1;
   const rate=(fin?.84:1+(h%4)*.066)*(effectSpeed()>1?1.14:1);
   gameAudio.schedule('zenith/'+id,time,rate);
   return true;
 }
 const tau=Math.PI*2,clamp=v=>Math.min(1,Math.max(0,v));
 const reviveTime=1480;
 // Replay the committed body before start-of-turn damage plays. The old
 // actor may already have faded out after a lethal bind or a counter.
 function revive(stage,band,result,[,form,,hp,max,block,reboots]){
   const field=stage.querySelector('.enemies');
   if(!field||!stage.isConnected)return 0;
   const ink=forms[52][form-1][1],speed=effectSpeed();
   const name=result.foe.infinity.names[form-1];
   field.innerHTML=infinityBody({infinityForm:form,name,hp,max,block,reboots});
   field.dataset.count='1';
   stage.dataset.bossForm='52/'+form+'/false';
   const body=field.querySelector('#unit0'),sprite=body.querySelector('.sprite');
   body.style.setProperty('--core-ink',ink);
   band.style.setProperty('--core-ink',ink);
   band.classList.add('infinityBand');
   band.textContent=(reboots?'再起動 '+reboots+'回目':'第'+form+'形態')+'　'+name;
   gameAudio.play('zenith/rise52',(.9+.04*form)*speed);
   if(window.matchMedia('(prefers-reduced-motion: reduce)').matches)return 680;
   const duration=reviveTime/speed;
   cast(52,{form,reveal:true,revive:true},sprite,[],[],0);
   sprite.animate([
     {clipPath:'inset(100% 0 0)',opacity:0,translate:'0 8%'},
     {clipPath:'inset(100% 0 0)',opacity:0,translate:'0 8%',offset:.32},
     {clipPath:'inset(0% 0 0)',opacity:1,translate:'0 -3%',filter:'brightness(2) drop-shadow(0 0 12px '+ink+')',offset:.72},
     {clipPath:'inset(0% 0 0)',opacity:1,translate:'0'}
   ],{duration});
   body.querySelector('.health div').animate([{transform:'scaleX(0)'},{transform:'scaleX(1)'}],
     {delay:duration*.32,duration:duration*.42,easing:'ease-out',fill:'backwards'});
   band.animate([{opacity:0,letterSpacing:'.32em'},{opacity:1,letterSpacing:'.1em'}],{duration:duration*.35,easing:'ease-out'});
   return reviveTime;
 }
 // Persist the displayed form on the battle element, not on the run. An
 // ordinary hand redraw must not replay a transformation or alter a save.
 function reveal(g,previous,resuming=false){
   if(!forms[g.stage])return;
   const stage=main.querySelector('.battle'),core=g.enemies[0];
   const form=core.epoch||core.infinityForm||(core.absolute||core.night?2:1);
   const token=[g.stage,form,!!core.heartOpen].join('/');
   stage.dataset.bossForm=token;
   if(resuming||!motion||!core.hp||previous?.dataset.bossForm===token||(!previous&&g.turn!==1))return;
   const sprite=stage.querySelector('#unit0 .sprite');
   if(!sprite)return;
   const ink=forms[g.stage][form-1][1];
   const duration=(previous?960:780)/effectSpeed();
   sprite.animate([
     {filter:'brightness(1.1)',translate:'0 4%'},
     {filter:'brightness(1.8) drop-shadow(0 0 14px '+ink+')',translate:'0 -5%',offset:.37},
     {filter:'brightness(1)',translate:'0'}
   ],{duration,easing:'ease-out'});
   cast(g.stage,{form,reveal:true,heart:core.heartOpen},sprite,[],[],0);
   if(previous)gameAudio.play('zenith/rise'+g.stage,(1.16+form*.06)*effectSpeed());
 }
 function cast(stage,info,sprite,streams,group,hits,slot=0){
   if(!motion||!forms[stage]||(!info&&!slot)||(!hits&&slot))return;
   const form=slot?(stage===52?2:1):info.form;
   const profile=forms[stage][form-1],id=info?.reveal?'reveal':skill(stage,{i:slot,cast:info});
   const scene=grand.has(id)?id:null;
   const targeted=id==='chains'||id==='lockdown';
   if(!profile||!id||(!hits&&!targeted&&!wards.has(id)&&!['sunset','night','reveal'].includes(id)))return;
   const [base,color]=profile,white='#fffde9',dark='#080520';
   const ink=slot?['#ff8842','#ff4744','#1cfacf','#ffdb79'][stage-50]:color;
   const style=slot||['core','echo','pulse','decree'].includes(id)?'beam':id==='divide'?'slash':base;
   const box=main.getBoundingClientRect();
   if(!box.width||!box.height)return;
   const scale=1280/box.width;
   function center(el){
     const r=el.getBoundingClientRect();
     return [(r.left+r.width*.5-box.left)*scale,(r.top+r.height*.47-box.top)*scale];
   }
   const [sx,sy]=center(sprite);
   const height=sprite.getBoundingClientRect().height*scale;
   const targets=streams.flatMap((s,j)=>{
     const el=s.root?.querySelector('.sprite');
     return el&&(!hits||group[j]?.hits.length)?[[...center(el),j]]:[];
   });
   if(id==='reveal')targets.push([sx,sy]);
   if(!targets.length)return;
   // Portrait battles leave a tall sky above the units and wrap the HUD.
   const ground=(sy+targets[0][1])*.5;
   const sky=Math.max(195,ground-Math.min(405,ground*.39));
   const ceiling=sky-195;
   const canvas=document.createElement('canvas');
   const ratio=battleArt.sizeEffect(canvas,box,Math.ceil(box.height*scale));
   canvas.className='gaiusCanvas finalBossFX';
   canvas.setAttribute('aria-hidden','true');
   Object.assign(canvas.style,{left:box.left+'px',top:box.top+'px',width:box.width+'px',height:box.height+'px'});
   const c=canvas.getContext('2d');
   if(!c)return;
   c.scale(ratio,ratio);
   document.querySelector('#effects').append(canvas);
   const windup=slot||id==='chains'?0:!scene?(id==='bolt'?75:wards.has(id)?175:235):
     scene==='collapse'||scene==='void'?1100:780;
   const lead=windup+210+(id==='chains'?580:0),speed=effectSpeed(),start=performance.now();
   let impactAt=null,beat=0;
   const tail=scene?475:340;
   if(scene||id==='chains')gameAudio.play('zenith/rise'+stage,900/lead*speed);
   function line(points,w=2,color=ink){
     c.beginPath();c.moveTo(points[0],points[1]);
     for(let i=2;i<points.length;i+=2)c.lineTo(points[i],points[i+1]);
     c.strokeStyle=color;c.lineWidth=w;c.stroke();
   }
   function ray(points,w){
     line(points,w*2.7,ink+'30');line(points,w,ink);line(points,w*.36,white);
   }
   function glow(x,y,r,color=ink){
     const g=c.createRadialGradient(x,y,0,x,y,r);
     g.addColorStop(0,white);g.addColorStop(.14,color);g.addColorStop(1,color+'00');
     c.fillStyle=g;c.fillRect(x-r,y-r,2*r,2*r);
   }
   function ring(x,y,r,ratio=1,a=0,w=2,color=ink){
     c.beginPath();c.ellipse(x,y,r,r*ratio,a,0,tau);
     c.lineWidth=w;c.strokeStyle=color;c.stroke();
   }
   function polygon(x,y,r,n,a,w=2,color=ink){
     const path=[];
     for(let i=0;i<=n;i++)path.push(x+r*Math.cos(a+i*tau/n),y+r*Math.sin(a+i*tau/n));
     line(path,w,color);
   }
   const accent=stage===50?(form===1?'#ffe45e':'#c353ff'):stage===51?(form===1?'#ff632f':'#ffe38a'):
     stage===52?['#4997ff','#1e92ff','#fc46d8','#9e5cff'][form-1]:['#ff945a','#9378ff','#ffd86f'][form-1];
   const pi=Math.PI,cos=Math.cos,sin=Math.sin;
   function fill(path,color){
     c.beginPath();c.moveTo(path[0],path[1]);
     for(let i=2;i<path.length;i+=2)c.lineTo(path[i],path[i+1]);
     c.closePath();c.fillStyle=color;c.fill();
   }
   function local(x,y,a,draw){
     c.save();c.translate(x,y);c.rotate(a);draw();c.restore();
   }
   function flare(x,y,r,a=0){
     local(x,y,a,()=>{
       glow(0,0,r*.43,accent);
       fill([-r,0,-4,-3,0,-r*.36,4,-3,r,0,4,3,0,r*.36,-4,3],white);
     });
   }
   // A graduated core, two plasma filaments and a moving head.
   function lance(x,y,X,Y,w,p,phase){
     if(w<.2||p<=0)return;
     const d=Math.hypot(X-x,Y-y)*p;
     local(x,y,Math.atan2(Y-y,X-x),()=>{
       const g=c.createLinearGradient(0,-w*2,0,w*2);
       for(const [k,color] of [[0,ink+'00'],[.32,ink+'86'],[.46,accent],[.5,white],[.54,accent],[.68,ink+'86'],[1,ink+'00']])g.addColorStop(k,color);
       c.fillStyle=g;c.fillRect(0,-w*2,d,4*w);
       fill([0,-w*.48,d,0,0,w*.48],white);
       for(const side of [-1,1]){
         const path=[];
         for(let j=0;j<=32;j++){
           const u=j/32;
           path.push(d*u,side*w*(.58+.54*sin(u*17+phase))*sin(pi*u));
         }
         line(path,1.5,white);
       }
       glow(d,0,w*2+5);
     });
   }
   function dial(x,y,r,a,ratio=1,n=24){
     local(x,y,0,()=>{
       c.scale(1,ratio);c.rotate(a);
       ring(0,0,r,1,0,1.3,white);ring(0,0,r*.94);ring(0,0,r*1.09,1,0,1,accent);
       for(let i=0;i<n;i++){
         const l=i*tau/n,u=cos(l),v=sin(l),major=i%4===0;
         const d=r*(major?.74:.9);
         line([d*u,d*v,r*u,r*v],major?3:1,major?white:ink);
         if(major)polygon(r*u,r*v,r*.075,4,l,2,accent);
       }
     });
   }
   function blade(x,y,length,angle){
     local(x,y,angle,()=>{
       c.scale(length/300,length/300);
       const g=c.createLinearGradient(-19,0,19,0);
       [ink,white,accent,dark,ink,white].forEach((color,i)=>g.addColorStop(i/5,color));
       fill([0,0,-17,-58,-11,-187,-22,-209,-12,-230,12,-230,22,-209,11,-187,17,-58],g);
       line([0,0,-17,-58,-11,-187,-22,-209,-12,-230],2,white);
       ray([0,0,0,-294],4);
       for(const s of [-1,1]){
         fill([0,-245,s*48,-227,s*68,-251,s*52,-214,s*23,-217,0,-187],g);
         line([0,-245,s*48,-227,s*68,-251,s*52,-214,s*23,-217,0,-187],2,white);
       }
       polygon(0,-226,19,4,0,4,ink);glow(0,-226,27,accent);
       polygon(0,-294,8,4,0,3,white);
     });
   }
   function crescent(x,y,a,r,q){
     local(x,y,a,()=>{
       const g=c.createLinearGradient(-r,0,r,0);
       g.addColorStop(0,ink+'00');g.addColorStop(.45,ink);g.addColorStop(.86,white);g.addColorStop(1,accent+'00');
       c.beginPath();c.moveTo(-r,50);
       c.quadraticCurveTo(0,-105,r,28);
       c.quadraticCurveTo(0,-45-45*q,-r,50);
       c.fillStyle=g;c.fill();
       for(let i=0;i<3;i++){
         c.beginPath();c.moveTo(-r,50+12*i);c.quadraticCurveTo(0,-105-19*i,r,28+i*9);
         c.strokeStyle=i?accent:white;c.lineWidth=i?1.5:4;c.stroke();
       }
     });
   }
   function shield(p,t){
     const r=108*p+42*t;
     dial(sx,sy+78,r*1.4,p+t,.23);
     if(stage===51){
       for(let i=-2;i<=2;i++)blade(sx+i*r*.53,sy+65,(i===0?230:166)*p,i*.18);
     }else if(stage===53){
       for(let i=0;i<(id==='build'?2:4);i++)polygon(sx,sy,r+i*11,4,p+i*pi/8+t,2,i%2?white:ink);
     }else{
       for(let i=0;i<6;i++){
         const a=tau*i/6+p*.8+t;
         const x=sx+r*cos(a),y=sy+r*.78*sin(a);
         polygon(x,y,38*p,6,a,3);polygon(x,y,33*p,6,a,1,white);
         glow(x,y,24*p);
       }
     }
     flare(sx,sy-72*p,60*p);
   }
   function resurrection(age){
     const t=clamp(age/reviveTime),charge=clamp(t/.4),scan=clamp((t-.32)/.4);
     const release=clamp((t-.38)/.62),fade=clamp((1-t)*4),r=height*.5;
     const lift=sy+r*(1-scan*2);
     // Two travelling lights trace the figure eight and meet at ignition.
     const loop=r*(1.42-.26*charge+.62*release);
     const point=a=>[sx+loop*sin(a),sy+loop*.43*sin(2*a)];
     c.globalAlpha=clamp(t*9)*clamp(1-release*2);
     for(const sign of [0,pi]){
       const path=[];
       for(let j=0;j<=48;j++)path.push(...point(sign+pi*charge*j/48));
       ray(path,3.5);
       glow(...point(sign+pi*charge),r*.25);
     }
     c.globalAlpha=clamp(t*8)*fade;
     dial(sx,sy+r*.86,r*(.55+.69*charge),t*2.8,.17,32);
     for(let j=0;j<42;j++){
       const angle=j*2.4+charge*1.6+release*(j%2?1:-1);
       const d=r*(.12+((1-charge)**2+release)*(1.2+j%7*.18));
       const x=sx+d*cos(angle),y=sy+d*sin(angle)*.67-release*r*.42;
       const len=(.04+.14*(1-charge+release))*r;
       line([x,y,x+len*cos(angle),y+len*sin(angle)],1+j%3,j%4?ink:white);
     }
     c.globalAlpha=sin(pi*scan);
     ray([sx-r,lift,sx+r,lift],4);
     glow(sx,lift,r*.38);
     c.globalAlpha=clamp(1-Math.abs(t-.4)*7);
     flare(sx,sy,r*1.18);glow(sx,sy,r*.73);
     c.globalAlpha=sin(pi*release)*fade;
     ring(sx,sy,r*(.25+1.55*release),.72,0,2);
     for(let j=0;j<6;j++){
       const a=j*tau/6+release,d=r*(.28+release*1.28);
       polygon(sx+d*cos(a),sy+d*sin(a)*.72,r*.07,4,a,2,white);
     }
   }
   function arrival(age){
     const p=clamp(age/910),u=1-(1-p)**3,r=42+122*u;
     c.globalAlpha=clamp(p*6)*clamp((1-p)*2.1);
     dial(sx,sy+height*.36,r,p*1.4,.16,32);
     if(stage===50){
       for(let i=0;i<36;i++){
         const a=i*tau/36+u*.6;
         const d=r+(i%3?14:47)*sin(pi*p);
         line([sx+r*cos(a),sy+r*sin(a),sx+d*cos(a),sy+d*sin(a)],i%3?2:4,i%3?ink:white);
       }
       ring(sx,sy,r,1,0,3,accent);
       flare(sx+r*cos(p*4),sy+r*sin(p*4),72);
     }else if(stage===51){
       for(const s of [-1,1])for(let j=0;j<3;j++){
         const a=s*(.36+j*.28)*u;
         blade(sx+s*(74+j*34)*u,sy+83-15*j,(210-28*j)*u,a);
       }
     }else if(stage===52){
       if(info.heart){
         const d=24*sin(p*tau*2)**8;
         ring(sx,sy,r*.62+d,1,0,4,white);
         glow(sx,sy,r*.36+d,ink);
       }else for(let i=0;i<form+1;i++){
         const a=i*tau/(form+1)+u*2;
         const x=sx+r*cos(a),y=sy+height*.32*u*sin(a);
         polygon(x,y,31*u,6,a,3,white);glow(x,y,29);
         polygon(sx,sy,r*.68,6,a*.37,1,ink);
       }
     }else{
       for(const s of [-1,1])for(let j=0;j<5+form;j++){
         const x=sx+s*(70+j*11)*u,y=sy+48-15*j;
         const X=x+s*(56+10*j)*u,Y=y-(26+12*j)*u;
         fill([x,y,X,Y,x+s*22,y+9],ink+'bc');
         line([x,y,X,Y],2,white);
       }
       dial(sx,sy-height*.38,r*.65,p,.16);
     }
     for(let i=0;i<32;i++){
       const a=i*2.4,d=(62+i%7*28)*u;
       const x=sx+d*cos(a),y=sy+d*sin(a)*.65-44*p;
       line([x,y,x+8*cos(a),y+10*sin(a)],2,i%3?ink:white);
     }
     // Preserve the intent and health labels while the hand is interactive.
     c.save();
     const mask=c.createLinearGradient(0,sy-height*.52,0,sy+height*.56);
     mask.addColorStop(0,'#0000');mask.addColorStop(.13,'#000');
     mask.addColorStop(.87,'#000');mask.addColorStop(1,'#0000');
     c.globalCompositeOperation='destination-in';c.globalAlpha=1;
     c.fillStyle=mask;c.fillRect(0,0,1280,canvas.fxHeight);
     c.restore();
   }
   // Stage-specific short attacks. The follow-up stroke starts at the actual
   // launch event, so a transformation or counter can pause a volley.
   function strike(x,y,p,t,h){
     const sign=h%2?-1:1,angle=Math.atan2(y-sy,x-sx);
     const q=clamp((p-(h?0:.47))/(h?1:.53)),u=q*q;
     const a=p*2+t+2.4*h,r=80*p+90*t;
     const X=sx+(x-sx)*u,Y=sy+(y-sy)*u;
     if(slot){
       const k=p*p,dy=sign*(id==='gun'?19:10);
       const px=sx+(x-sx)*k,py=sy+(y-sy)*k+dy*(1-k);
       glow(sx,sy+dy,44*(1-k)+6);
       if(id==='sun'){
         flare(px,py,64*p,a);
         ring(px,py,21*p,1,0,3);
       }else if(id==='copy'){
         polygon(px,py,24*p,6,a,2,white);
         line([sx,sy,px,py],2,ink);
       }else{
         lance(px-102*cos(angle),py-102*sin(angle),px,py,id==='gun'?10:14,p,a);
       }
     }else if(id==='lockdown'){
       const radius=68+62*(1-p)**2;
       dial(x,y,radius,-p,.94);
       for(const offset of [-1,1])local(x,y+offset*14,0,()=>{
         const spread=24+36*(1-p);
         line([-spread,-12,0,10,spread,-12],9,ink);
         line([-spread,-12,0,10,spread,-12],2,white);
       });
     }else if(id==='chains'){
       for(const s of [-1,1])local(x,y,s*.56,()=>{
         const span=170*p;
         for(let i=-7;i<=7;i++){
           const d=i*22;
           if(Math.abs(d)>span)continue;
           ring(d,0,16,i%2?.25:.56,0,6,ink);ring(d,0,16,i%2?.25:.56,0,2,white);
         }
       });
       dial(x,y,125*p,-p,.93);flare(x,y,120*q);
     }else if(stage===50){
       const dy=id==='sweep'?(h-1)*74:0;
       const ox=sx-76,oy=sy+dy;
       dial(ox,oy,56*p,a,.96);glow(ox,oy,r*.9);
       if(id==='dusk'){
         for(let i=0;i<3;i++)ring(ox,oy,r*(.8+i*.23),.38,a+i*pi/3,2,accent);
       }else{
         dial(x,y,(124-78*p)+t*140,-a);
         for(let i=0;i<4;i++){
           const b=i*pi/2;
           line([x+cos(b)*32,y+sin(b)*32,x+cos(b)*87,y+sin(b)*87],2,white);
         }
       }
       line([ox,oy,x,y],1,ink);
       lance(ox,oy,x,y,(id==='dusk'?46:id==='scan'?24:14)*q,q,a*4);
     }else if(stage===51){
       const big=id==='cleave',tilt=sign*(big?1.32:.69);
       const arc=sin(pi*u)*68*sign;
       if(h===0)blade(X+30,Y+67-arc,(big?270:206)*p,1.2-u*2.5);
       crescent(X,Y-arc,tilt*(1.6-u*.6),r*(big?3:2.3),t);
       if(big)crescent(X,Y+arc,-tilt,r*2.4,t);
     }else if(stage===52){
       if(['slice','shift','shred','warp','erode'].includes(id)){
         const n=id==='erode'?5:id==='shift'?3:1;
         for(let i=0;i<n;i++)local(x,y,sign*(i*pi/n+.94+h*.45),()=>{
           const w=r*(id==='warp'?1.5:2.8);
           const b=4+q*22;
           fill([-w,0,-23,-b,18,4-b,w,0,24,b,-21,b-4],dark);
           ray([-w,0,-23,-b,18,4-b,w,0],4);line([-w,0,-21,b-4,24,b,w,0],3,accent);
           for(let k=-3;k<=3;k++)line([k*42*p,0,k*42*p-20,-42*q],1,white);
         });
         if(id==='warp'||id==='shift')for(let i=1;i<4;i++)ring(x,y,r*i*.56,.46,a+i,3,white);
       }else if(id==='pulse'||id==='engine'){
         for(let i=0;i<3;i++)ring(X,Y,r*(.65+i*.24),.68,a+i,3,i===1?white:ink);
         glow(X,Y,82*p);
         ray([X-92,Y,X-38,Y,X-19,Y-58*p,X,Y+43*p,X+24,Y,X+92,Y],5);
       }else{
         const n=id==='echo'?3:1;
         for(let i=0;i<n;i++){
           const dy=n>1?(i-1)*78:id==='salvo'?(h-1)*88:0;
           polygon(sx,sy+dy,52*p,6,a,3);glow(sx,sy+dy,53*p);
           if(id==='bolt'||id==='barrage'){
             const b=sin(pi*u)*sign*(h?92:48);
             lance(X-78*cos(angle),Y-b-78*sin(angle),X,Y-b,17*q,q,a);
             polygon(X,Y-b,23*p,6,a,3,white);
           }else lance(sx,sy+dy,x,y,(id==='core'?39:13)*q,q,a*5);
         }
       }
     }else{
       const b=pi*.75+h*pi*.48;
       const ox=id==='dawn'?sx:id==='decree'?x:x+cos(b)*172,oy=id==='dawn'?sy:ceiling+80+sin(b)*46;
       dial(ox,oy,65*p,a,.67,16);
       polygon(ox,oy,53*p,3,-a,2,white);flare(ox,oy,97*p,a);
       if(id==='divide'){
         local(x,y,h*pi/4+.12,()=>{
           for(const s of [-1,1])lance(s*430,0,0,0,21*q,q,a);
         });
       }else if(id==='prism'){
         for(let i=-1;i<=1;i++){
           lance(sx,sy,ox,oy+i*45,8,p,a);
           lance(ox,oy+i*45,x,y,12*q,q,a);
         }
       }else{
         if(id==='stars')for(let i=0;i<4;i++)flare(ox+cos(a+i*pi/2)*80,oy+sin(a+i*pi/2)*54,37*p,a);
         lance(ox,oy,x,y,(id==='decree'?46:id==='dawn'?28:15)*q,u,a);
       }
     }
   }
   function aftermath(x,y,t,h){
     if(t>=1)return;
     c.save();c.globalAlpha*=(1-t)**1.6;
     const e=Math.sqrt(t),r=slot?88:scene?255:158;
     const n=slot?11:scene?46:22;
     for(let i=0;i<n;i++){
       const a=i*2.4+h*.85,d=r*(.36+.83*(i*37%59)/59)*e;
       const X=x+cos(a)*d,Y=y+sin(a)*d*.68+57*t*t;
       const length=(.08+.15*(i%5))*d*(1-t);
       const color=i%3?accent:white;
       if(i%4===0)local(X,Y,a+t*7,()=>fill([-14,0,1,-5,8,0,0,4],color));
       else line([X,Y,X-cos(a)*length,Y-sin(a)*length*.68],1+i%3,color);
     }
     ring(x,y,r*e,.55,0,5*(1-t),white);
     ring(x,y,r*e*1.16,.55,0,2,accent);
     if(!slot){
       if(stage===50){
         for(let i=0;i<6;i++){
           const a=i*pi/3+h+t*.7;
           local(x,y,a,()=>fill([0,0,68*e,8,r*e*1.4,0,68*e,-8],ink+'ab'));
         }
       }else if(stage===51){
         // Leave a thin incandescent seam behind the moving blade.
         const angle=(h%2?-1:1)*(id==='cleave'?1.32:.69);
         local(x,y,angle,()=>{
           const d=r*(.6+e);
           fill([-d,0,-4,-11,d,0,4,11],ink);
           line([-d,0,d,0],3,white);
         });
       }else if(stage===52){
         for(let i=0;i<10;i++){
           const u=i*2.4+h,d=r*e*(i%2?.58:1);
           const X=x+d*cos(u),Y=y+.8*d*sin(u);
           c.fillStyle=i%3?ink:white;c.fillRect(X,Y,(i%4+1)*8,4);
           c.fillRect(X+7,Y+8,6,4);
         }
       }else{
         for(let i=0;i<6;i++){
           const a=i*pi/3+t+h;
           flare(x+cos(a)*r*e,y+sin(a)*r*e*.75,42*(1-t),a);
         }
       }
     }
     flare(x,y,(slot?90:scene?290:164)*(1-t),h*.64-.16);
     c.restore();
   }
   function halo(p,t){
     const a=p*.94+t*.52;
     if(stage===50){
       const x=640,y=scene==='sunset'?sky-130+160*p:sky;
       const r=((scene==='night'?162:116)*p+95*t);
       dial(x,y,r*1.39,-a*.3,1,48);
       for(let i=0;i<14;i++){
         const b=a+i*tau/14;
         local(x,y,b,()=>{
           fill([r,0,r*1.15,-9,r*(1.5+.42*sin(4*a+i)),0,r*1.15,9],accent+'80');
           line([r,0,r*1.7,0],1.4,white);
         });
       }
     }else if(stage===51){
       for(const [x,y] of targets){
         dial(x,y,158*p+110*t,-a,1,48);
         dial(x,y+64,192*p+160*t,a,.22);
         for(const s of [-1,1]){
           polygon(x,y,144*p,3,s*a*.5,1.7,accent);
           for(let i=0;i<6;i++){
             const X=x+s*(135+i*25),Y=y-i*13;
             fill([X,Y,X+s*(95-i*8)*p,Y-90*p,X+s*20,Y+9,X,Y+24],ink+'90');
             line([X,Y,X+s*(95-i*8)*p,Y-90*p],2,white);
           }
         }
       }
     }else if(stage===52){
       const [x,y]=scene==='void'||scene==='rift'?targets[0]:[sx,sy];
       const r=138*p+152*t;
       for(let j=0;j<3;j++){
         const b=(j%2?1:-1)*a*(j+1);
         for(let i=0;i<8;i++){
           c.beginPath();c.arc(x,y,r+13*j,b+i*pi/4,b+i*pi/4+.58);
           c.strokeStyle=j===1?white:ink;c.lineWidth=j===1?1.5:6;c.stroke();
         }
       }
       for(let i=0;i<12;i++){
         const b=i*pi/6+a,d=r+44+16*sin(i+6*p);
         const X=x+d*cos(b),Y=y+d*sin(b);
         polygon(X,Y,13*p,6,b,2,accent);
         line([X,Y,x+r*cos(b),y+r*sin(b)],1,white);
       }
     }else{
       const [x,y]=scene==='collapse'||scene==='creation'?[640,sky]:targets[0];
       const r=166*p+200*t;
       dial(x,y,r,-a*.5,1,48);
       for(let i=0;i<8;i++){
         const b=i*pi/4+a*.32;
         local(x,y,b,()=>{
           const w=i%2?1.35:1.8;
           fill([r*.82,0,r,-12,r*w,0,r,12],ink+'a0');
           line([r*.82,0,r*w,0],2,white);
           flare(r,0,28*p);
         });
       }
       for(const s of [-1,1])for(let j=0;j<8;j++){
         const X=x+s*r*.85,Y=y+54-j*12;
         const d=(155+j*21)*p;
         fill([X,Y,X+s*d*.74,Y-12-j*9,X+s*d,Y-38-j*14,X+s*d*.57,Y+6-j*8],ink+'90');
         line([X,Y,X+s*d*.74,Y-12-j*9,X+s*d,Y-38-j*14],1.6,white);
       }
     }
   }
   function solar(p,t){
     const x=640,y=scene==='sunset'?sky-130+160*p:sky,r=(scene==='night'?162:116)*p+95*t;
     glow(x,y,r*2.15);
     for(let i=0;i<108;i++){
       const a=i*tau/108+p*.32,u=Math.cos(a),v=Math.sin(a);
       const end=r*(1.08+.19*Math.sin(i*71+p*6)**2);
       line([x+r*u,y+r*v,x+end*u,y+end*v],i%5?1:3,i%5?ink+'af':white);
     }
     const corona=c.createRadialGradient(x,y,0,x,y,r+1);
     const setting=scene==='sunset';
     corona.addColorStop(0,setting?white:'#08051d');
     corona.addColorStop(.79,setting?accent:'#150327');
     corona.addColorStop(.97,setting?ink:'#6f133f');
     corona.addColorStop(1,white);
     c.fillStyle=corona;c.beginPath();c.arc(x,y,r,0,tau);c.fill();
     ring(x,y,r,1,0,4,white);
     flare(x+r*cos(p*3.5),y+r*sin(p*3.5),134*p,-.17);
     for(let i=0;i<9;i++){
       const w=105+465*p-i*42;
       if(w>0){
         const g=c.createLinearGradient(x-w,0,x+w,0);
         g.addColorStop(0,ink+'00');g.addColorStop(.5,i?ink:white);g.addColorStop(1,ink+'00');
         line([x-w,y+26+i*13,x+w,y+26+i*13],i?2:5,g);
       }
     }
     if(scene==='eclipse')for(const [X,Y] of targets){
       const q=clamp((p-.72)*3.58);
       for(let i=-1;i<=1;i++)lance(x+i*76,y-70,X,Y,i?12:29,q,p*19);
     }
   }
   function verdict(x,y,p,t){
     const count=scene==='swords'?3:1,q=clamp((p-.62)/.38)**3;
     ring(x,y+58,148*p,.23,0,4,white);ring(x,y+58,184*p,.23);
     for(let i=-count;i<=count;i++){
       const a=i*.39;
       const X=x+(1-q)*170*sin(a),Y=y+55-(1-q)*165*cos(a)+t*65;
       if(q>.04){
         const d=180*q;
         local(X,Y,a,()=>{
           fill([-32,-60,0,-300-d,32,-60,0,0],ink+'58');
           line([-24,-48,-13,-224-d],2,accent);
           line([24,-48,13,-224-d],2,white);
         });
       }
       blade(X,Y,(i?232:340)*p,a);
     }
     if(q>.2)lance(x,Math.max(0,y-440),x,y+50,12+18*t,1,p*11);
   }
   function machine(x,y,p,t){
     const q=clamp((p-.65)/.35);
     if(scene==='sync'||scene==='reactor'){
       const n=scene==='sync'?4:1;
       for(let i=0;i<n;i++){
         const a=i*tau/n+p*1.8,X=sx+(n>1?148*Math.cos(a):0),Y=sy+(n>1?120*Math.sin(a):0);
         glow(X,Y,92*p);polygon(X,Y,70*p,6,a,3,white);
         if(q)lance(X,Y,x,y,q*(n===1?42:14),q,p*18);
       }
     }else if(scene==='void'||scene==='rift'){
       const r=(140+54*Math.sin(p*Math.PI))*(1-.89*q)+t*230;
       if(scene==='void'){
         glow(x,y,r*1.55);
         // Growing accretion disk, then a rapid inward spiral at contact.
         local(x,y,-.34,()=>{
           c.scale(1,.42);
           for(let i=0;i<4;i++){
             const path=[];
             for(let j=0;j<=40;j++){
               const u=j/40,a=i*pi/2+u*4+p*6;
               const d=r*(.45+u*1.32);
               path.push(d*cos(a),d*sin(a));
             }
             line(path,11,ink+'63');line(path,2.5,i%2?white:accent);
           }
           for(let i=0;i<38;i++){
             const a=i*2.4+p*(3+i%5),d=r*(1+(i%9)*.14);
             line([d*cos(a),d*sin(a),d*cos(a+.09),d*sin(a+.09)],3,i%4?accent:white);
           }
         });
         c.fillStyle='#050316';c.beginPath();c.arc(x,y,r*.7,0,tau);c.fill();
         ring(x,y,r*.71,1,0,4,white);
         for(let i=0;i<5;i++)ring(x,y,r*(.83+.15*i),.23,p*1.3+i*.15,3,i===2?white:ink);
       }else{
         for(let i=0;i<8;i++){
           const a=i*tau/8+p*.3;
           const X=x+Math.cos(a)*r,Y=y+Math.sin(a)*r;
           ray([x+Math.cos(a)*380,y+Math.sin(a)*380,X,Y,X-21,Y+9,x+Math.cos(a)*r*.22,y+Math.sin(a)*r*.22],3+6*q);
         }
       }
     }else{
       const R=(95+24*Math.sin(5*tau*p))*p+t*380;
       glow(sx,sy,R);ring(sx,sy,R,1,0,4,white);
       for(let i=0;i<2;i++)ring(sx,sy,R+20+i*20,.47,i*1.4+p*3);
       const end=sx+(x-sx)*q;
       if(scene==='heart'){
         const path=[];
         for(let i=0;i<=100;i++){
           const a=i*tau/100;
           path.push(sx+(end-sx)*i/100,sy+(y-sy)*i/100+Math.sin(a*3)*Math.cos(a*4)**8*85);
         }
         ray(path,8);
       }else ring(sx,sy,Math.hypot(x-sx,y-sy)*q+120*t,1,0,13,white);
     }
   }
   function genesis(x,y,p,t){
     const q=clamp((p-.7)/.3),r=112*p;
     if(scene==='creation'||scene==='collapse'){
       const X=640,Y=sky,R=(scene==='creation'?r:172*(1-q*.92))+t*370;
       glow(X,Y,R*1.6);
       for(let i=0;i<6;i++){
         const a=p*3+i*tau/6;
         ring(X,Y,R*1.46,.32,a,2,i%2?white:ink);
         polygon(X+R*1.5*Math.cos(a),Y+R*1.5*Math.sin(a),22,3,a,3);
       }
       if(scene==='collapse'){
         for(let i=0;i<16;i++){
           const a=i*tau/16;
           line([X+R*Math.cos(a),Y+R*Math.sin(a),X+730*Math.cos(a+.27),Y+730*Math.sin(a+.27)],2,ink);
         }
         if(q>.5){
           for(const side of [-1,1])lance(X,Y,X+640*side,Y,q**4*45,1,p*14);
           lance(X,Y,x,y,q**3*58,(q-.5)*2,p*19);
         }
       }else if(q)lance(X,Y,x,y,q*39,q,p*18);
     }else if(scene==='matrix'){
       for(let i=-2;i<=2;i++){
         polygon(x,y,r+i*14,4,p*2+i*.19,3,i?ink:white);
         if(q)lance(x+i*120,ceiling,x,y+34,12,q,p*19);
       }
     }else{
       const nova=scene==='nova';
       for(let i=0;i<3;i++)ring(x,ceiling+62+i*35,r-i*19*p,.2,0,4,i===1?white:ink);
       if(nova)for(let i=0;i<12;i++){
         const a=i*tau/12+p;
         ray([x+Math.cos(a)*r*3,y+Math.sin(a)*r*3,x+Math.cos(a)*r*(1-q),y+Math.sin(a)*r*(1-q)],4);
       }
       if(q)lance(x,ceiling,x,y+114,q*(nova?91:48),q,p*20);
     }
   }
   function fracture(x,y,t){
     // Split the sky from a single origin, irrespective of party size.
     c.save();c.globalAlpha*=(1-t)**1.4;
     for(let i=0;i<15;i++){
       const a=i*tau/15+.13;
       local(x,y,a,()=>{
         const d=835*Math.min(1,t*5)*(1-.06*(i%4));
         const path=[0,0];
         for(let j=1;j<=8;j++){
           const k=d*j/8,v=sin(i*35+j*77)*k*.09;
           path.push(k,v);
           if(j===4||j===6)line([k,v,k+28,v-34,k+47,v-30,k+83,v-86],2,accent);
         }
         line(path,11,dark+'ae');line(path,4,ink);line(path,1.3,white);
         const l=d*(.3+.04*(i%7));
         local(l,36*t,t*4,()=>{
           fill([-37,0,28,-19,8,33],dark+'cc');
           line([-37,0,28,-19,8,33],2,accent);
         });
       });
     }
     c.restore();
   }
   // The next shot can launch in the same frame as the preceding contact.
   // Keep its outgoing sparks independent of the incoming projectile.
   const contacts=[];
   let launchAt=0,firstImpact=null;
   function frame(now){
     const age=Math.max(0,(now-start)*speed);
     const elapsed=impactAt==null?0:Math.max(0,age-impactAt);
     if((elapsed>=tail&&beat>=hits-1)||age>lead+6500||!sprite.isConnected||!motion){
       canvas.remove();return;
     }
     const p=impactAt==null?clamp((age-launchAt)/(beat?150:lead)):1;
     const t=clamp(elapsed/tail),intro=clamp(age/lead);
     const fade=clamp((tail-elapsed)/240);
     c.clearRect(0,0,1280,canvas.fxHeight);
     if(id==='reveal'){
       if(age>=(info.revive?reviveTime:910)){canvas.remove();return}
       if(info.revive)resurrection(age);else arrival(age);
       requestAnimationFrame(frame);return;
     }
     c.globalAlpha=Math.min(clamp(age/100),fade);
     if(scene){
       const bottom=ground+244;
       const shade=c.createLinearGradient(0,ceiling,0,bottom);
       shade.addColorStop(0,'#04021935');shade.addColorStop(.52,'#05031bc9');shade.addColorStop(1,'#05031b00');
       c.fillStyle=shade;c.fillRect(0,0,1280,bottom);
       const [cx,cy]=stage===50||scene==='collapse'||scene==='creation'?[640,sky]:
         scene==='heart'||scene==='restart'||scene==='sync'||scene==='reactor'?[sx,sy]:targets[0];
       const out=firstImpact==null?0:clamp((age-firstImpact)/tail);
       for(let i=0;i<94;i++){
         const a=i*2.4,d=(i*79%733)*(1-intro)+570*Math.sqrt(out)*(1+i%11*.065);
         const x=cx+cos(a)*d,y=cy+sin(a)*d*.58;
         const len=(6+i%18)*Math.min(1,d/80);
         line([x,y,x+cos(a)*len,y+sin(a)*len*.58],1+i%3,i%5?ink+'95':white);
       }
       c.save();c.globalAlpha*=1-out;
       halo(intro,out);
       if(stage===50)solar(intro,out);
       else for(const [x,y] of targets){
         if(stage===51)verdict(x,y,intro,out);
         if(stage===52)machine(x,y,intro,out);
         if(stage===53)genesis(x,y,intro,out);
       }
       c.restore();
       if(scene==='collapse'&&out>0)fracture(cx,cy,out);
     }else if(!hits&&wards.has(id))shield(p,t);
     for(const [x,y,j] of targets){
       for(const hit of contacts){
         if(group[j]?.hits[hit.h])aftermath(x,y,clamp((age-hit.at)/hit.duration),hit.h);
       }
       if(hits&&!group[j]?.hits[beat])continue;
       if(!scene&&(hits||targeted)){
         c.save();c.globalAlpha*=(1-t)**1.5;
         strike(x,y,p,t,beat);c.restore();
       }else if(scene&&beat){
         if(stage===51)crescent(x,y,beat%2?.75:-.75,225*p,t);
         else lance(x+cos(beat*2)*240,y+sin(beat*2)*240,x,y,18*p,p,beat);
       }
     }
     requestAnimationFrame(frame);
   }
   const duration=700+150*Math.max(0,hits-1);
   const rest={translate:'0',rotate:'0deg',filter:'brightness(1)'};
   const shine='brightness(1.45) drop-shadow(0 0 10px '+ink+')';
   const frames=[{...rest,easing:'ease-out'}];
   for(let h=0;h<Math.max(1,hits);h++){
     const when=210+150*h,sign=h%2?-1:1;
     const slash=style==='slash'&&hits;
     const draw=slash?(h?'-10% -3%':'5% -6%'):hits?'-3% -2%':'0 -5%';
     const kick=!hits?'0 -2%':slash?'-25% 3%':style==='shock'?'-14% 1%':'7% -1%';
     frames.push(
       {translate:draw,rotate:(slash?6*sign:0)+'deg',filter:shine,offset:(when-88)/duration,easing:'ease-in'},
       {translate:kick,rotate:(slash?-8*sign:0)+'deg',filter:'brightness(1.18)',offset:when/duration,easing:'ease-out'}
     );
   }
   frames.push(rest);
   requestAnimationFrame(frame);
   return {windup,frames,duration,ink,
     launch(h){beat=h;launchAt=(performance.now()-start)*speed;impactAt=null},
     impact(h){
       beat=h;impactAt=(performance.now()-start)*speed;firstImpact??=impactAt;
       if(hits)contacts.push({h,at:impactAt,duration:h===hits-1?tail:245});
     }
   };
 }
 return {cast,sound,prepare,reveal,revive};
})();

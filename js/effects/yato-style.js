'use strict';
// Shared by live combat, co-op replays and the seekable exhibition.
// Six 1280 × 640 cells, arranged three across. Anchor each drawing by the
// feet so the long blade can extend to either side without moving the fighter.
const yatoStyle=(()=>{
 const clamp=t=>Math.min(1,Math.max(0,t)),part=(t,a,b)=>clamp((t-a)/(b-a));
 const out=t=>1-(1-t)**3,lerp=(a,b,t)=>a+(b-a)*t,pi=Math.PI,tau=2*pi;
 const {sin,cos}=Math;
 const ice='#74ddff',gold='#ffcb5b',pink='#ff689e',ivory='#fffbea';
 const colors=[ice,gold,pink],tones={雪:ice,月:gold,花:pink};
 const atlas='yato/edge.webp',panel=i=>'yato/cut-'+i+'.webp';
 const anchors=[850,350,350,350,850,350];
 // The hold, the first point of contact and every follow-up are in game time.
 // Even a lethal first blow of a nine-hit attack keeps the same wind-up.
 const forms=[
   [630,  [301]],
   [1520, [985]],
   [1530, [954]],
   [1840, [977,1195,1420]],
   [1610, [1040]],
   [2590, [1190,1290,1390,1505,1605,1705,1820,1920,2130]]
 ].map(([ms,beats],i)=>({id:i?'yaArt'+(i-1):'yaSlash',form:i-1,ms,beats,cutMs:i?beats[0]-(i===5?158:295):0}));
 const arts=forms.slice(1);
 const arc='yato/arc.webp',storm='yato/storm.webp';
 const chargeFile='yato/charge.webp';
 const charges=[
   {id:'yaCoat',form:-2,ms:560,beats:[315],charge:'skill'},
   {id:'yaR02',form:-3,ms:840,beats:[533],charge:'power'}
 ];
 const parryFile='yato/parry.webp';
 const parry={id:'yaParry',form:-4,ms:550,beats:[210],parry:true};
 const stages=['frostfall','crescent','sakurabridge','trineshrine','moonlake'].map(id=>'yato/'+id+'.webp');
 const ornaments=['yato/frostcrest.webp',null,'yato/blossom.webp'];
 const files=[atlas,...arts.map(a=>panel(a.form)),arc,storm,chargeFile,parryFile,...stages,...ornaments.filter(Boolean)];
 function groups(file){
   if([atlas,arc,chargeFile,parryFile].includes(file))return ['yato'];
   return arts.filter(({form})=>[panel(form),stages[form],ornaments[form],storm].includes(file)).map(a=>'yato-'+a.form);
 }
 const eyes=[[.643,.358],[.352,.247],[.519,.28],[.504,.278],[.42,.177]];
 function select(id,card,actor,hit,base,side){
   if(actor.key!=='yato'||!card)return base;
   if(card.ultimate){
     const art={...base,title:card.name};
     // Only the full cinematic completes its choreography after a knockout.
     if(art.form===4)art.swings=art.beats;
     return art;
   }
   const face=card.flip&&side!=null?yatoKit.faces[card.raw||card.id][side]:card;
   const signs=face.marks&&(actor.yato?.next||face.marks)||'雪月花';
   const key=base?.id||card.base||id;
   const power=face.type==='パワー';
   const self=face.type==='スキル'&&(face.targetMode==='self'||face.targetMode==='material');
   // Use the committed face, even when a relic adds incidental damage to a skill.
   if(power||self&&!(side==null&&card.flip&&hit)){
     return {...charges[Number(power)],id:key,signs,rare:!!base};
   }
   if(!hit||face.type!=='攻撃'&&!(card.flip&&side==null))return base;
   return {...forms[0],id:key,ms:Math.max(forms[0].ms,base?.ms||0),signs,rare:!!base};
 }
 function impact(spec,j,n){
   const {beats,form,ms}=spec;
   if(spec.charge)return beats[0];
   if(form<0)return ms*(.478+(n===1?0:.23*j/(n-1)));
   if(n<=beats.length)return beats[j];
   // Extra activations use the recovery window too. Keep all numbers on screen.
   return lerp(beats[0],ms-265,j/(n-1));
 }
 function origin(box,root){
   const scale=1280/root.width,w=Math.min(box.width,box.height*1.5);
   return {x:(box.left+box.width/2-w*.19-root.left)*scale,
     y:(box.top+box.height/2+w/3-root.top)*scale,size:w*scale/864};
 }
 // Keep the four shared canvas primitives independent of combat state.
 // The concert backdrop uses their own copies in a rendering worker.
 function makeBrushes(){
   const tau=2*Math.PI,ivory='#fffbea';
   function stroke(c,x,y,u,v,col,w){
     c.beginPath();c.moveTo(x,y);c.lineTo(u,v);c.strokeStyle=col;c.lineWidth=w;c.stroke();
   }
   // The same small palette is used by hundreds of changing particles. A
   // gradient in unit coordinates can be reused at every position and size.
   const halos=new WeakMap();
   function glow(c,x,y,r,col,a=1){
     if(r<=0||a<=0)return;
     let palette=halos.get(c);
     if(!palette)halos.set(c,palette=new Map());
     let g=palette.get(col);
     if(!g){
       g=c.createRadialGradient(0,0,0,0,0,1);
       g.addColorStop(0,col);g.addColorStop(.27,col+'91');g.addColorStop(1,col+'00');
       if(palette.size>=48)palette.clear();
       palette.set(col,g);
     }
     c.save();c.translate(x,y);c.scale(r,r);c.globalAlpha*=a;c.fillStyle=g;c.fillRect(-1,-1,2,2);c.restore();
   }
   let starPath;
   function star(c,x,y,r,col,angle=0){
     if(r<=0)return;
     if(!starPath){
       starPath=new Path2D();
       starPath.moveTo(0,-1);
       starPath.bezierCurveTo(.065,-.08,.08,-.065,1,0);
       starPath.bezierCurveTo(.08,.065,.065,.08,0,1);
       starPath.bezierCurveTo(-.065,.08,-.08,.065,-1,0);
       starPath.bezierCurveTo(-.08,-.065,-.065,-.08,0,-1);
     }
     c.save();c.translate(x,y);c.rotate(angle);c.scale(r,r);
     glow(c,0,0,.84,col,.85);
     c.fillStyle=ivory;c.fill(starPath);c.restore();
   }
   function ring(c,x,y,r,col,width,aspect=1,angle=0,end=tau){
     c.beginPath();c.ellipse(x,y,r,r*aspect,angle,0,end);
     c.strokeStyle=col;c.lineWidth=width;c.stroke();
   }
   return {glow,stroke,star,ring};
 }
 const {glow,stroke,star,ring}=makeBrushes();
 let crystalPath,petalPath;
 // Sample the curve once for both the taper and the bright leading edge.
 // The reverse edge is consumed within this synchronous drawing call.
 const steps=24,reverse=new Float64Array(steps*2);
 const taper=Array.from({length:steps},(_,j)=>{
   const u=(j+1)/steps;
   return sin(pi*u)*(.2+.8*u);
 });
 function ribbon(c,point,start,end,width,col,alpha=1,core=true){
   if(alpha<=0||end<=start||width<=0)return;
   const edge=core?new Path2D():null;
   let p=point(start);
   c.save();c.globalAlpha*=alpha;c.beginPath();c.moveTo(p[0],p[1]);
   if(core)edge.moveTo(p[0],p[1]);
   for(let i=0;i<steps;i++){
     const q=point(lerp(start,end,(i+1)/steps)),dx=q[0]-p[0],dy=q[1]-p[1];
     const k=width*taper[i]/(Math.sqrt(dx*dx+dy*dy)||1);
     c.lineTo(q[0],q[1]);
     if(core)edge.lineTo(q[0],q[1]);
     reverse[i*2]=q[0]-dy*k;reverse[i*2+1]=q[1]+dx*k;p=q;
   }
   for(let j=reverse.length-2;j>=0;j-=2)c.lineTo(reverse[j],reverse[j+1]);
   c.closePath();c.fillStyle=col;c.fill();
   if(core){c.strokeStyle=ivory;c.lineWidth=Math.min(3,width*.15);c.stroke(edge)}
   c.restore();
 }
 function crystal(c,x,y,r,a,col){
   if(r<=0)return;
   if(!crystalPath){
     crystalPath=new Path2D();
     for(let i=0;i<6;i++){
       const u=cos(i*pi/3),v=sin(i*pi/3);
       crystalPath.moveTo(0,0);crystalPath.lineTo(v,-u);
       crystalPath.moveTo(-.25*u+.78*v,-.25*v-.78*u);
       crystalPath.lineTo(.52*v,-.52*u);crystalPath.lineTo(.25*u+.78*v,.25*v-.78*u);
     }
   }
   c.save();c.translate(x,y);c.rotate(a);c.scale(r,r);c.strokeStyle=col;c.lineWidth=Math.max(1/r,.13);
   c.stroke(crystalPath);c.restore();
 }
 function petal(c,x,y,r,a,col){
   if(!petalPath){
     petalPath=new Path2D();
     petalPath.moveTo(0,.9);
     petalPath.bezierCurveTo(-.5,.4,-.83,-.6,-.2,-.94);petalPath.lineTo(0,-.65);petalPath.lineTo(.2,-.94);
     petalPath.bezierCurveTo(.83,-.6,.5,.4,0,.9);
   }
   c.save();c.translate(x,y);c.rotate(a);c.scale(r,r);
   c.fillStyle=col;c.fill(petalPath);c.restore();
 }
 function dust(c,kind,x,y,r,a,col){
   if(kind===0)crystal(c,x,y,r,a,col);
   else if(kind===2)petal(c,x,y,r,a,col);
   else star(c,x,y,r,col,a);
 }
 // Cinematic panels use the original composition at its natural aspect
 // ratio. The only camera motion over the illustration is an optical push.
 function cutIn(c,{spec,portrait,stage},ms){
   const {form,title}=spec;
   if(form<0||!portrait?.naturalWidth)return;
   const duration=form===4?885:spec.cutMs;
   if(ms>=duration)return;
   const t=ms/duration,open=out(part(t,0,.18)),close=part(t,.785,1)**2;
   // Short landscape screens get a shallower window. Keep the artwork at
   // its natural ratio and preserve the eye line and the calligraphy.
   const fit=Math.min(1,(c.canvas.fxHeight??c.canvas.height)/712);
   const height=(open-close)*318*fit;
   if(height<1)return;
   const shade=colors[form]||gold,rev=form===1||form===4;
   const tilt=[-26,28,-33,0,0][form]*fit,x=rev?1205:75,dir=rev?-1:1;
   c.save();c.translate(0,stage);
   function frame(h){
     c.beginPath();c.moveTo(0,-h-tilt);c.lineTo(1280,-h+tilt);
     c.lineTo(1280,h+tilt);c.lineTo(0,h-tilt);c.closePath();
   }
   c.save();frame(height);c.clip();
   const zoom=1+(.05+.025*Number(form===4))*out(t);
   const w=1280*zoom,h=w*portrait.naturalHeight/portrait.naturalWidth;
   const px=(1280-w)*[.65,.36,.51,.5,.52][form];
   const py=-h*[.464,.462,.473,.48,.466][form]+(1-fit)*116;
   c.drawImage(portrait,px,py,w,h);
   const eye=eyes[form];
   const pulse=Math.sin(pi*part(t,.13,.83));
   if(form===4){
     star(c,px+.724*w,py+.15*h,32*pulse,gold,.2);
     star(c,px+.55*w,py+.54*h,71*pulse,ivory,t*2);
   }
   star(c,px+w*eye[0],py+h*eye[1],(form>=3?34:18)*pulse,gold,-.13);
   // The foreground travels faster than the camera. Deterministic positions
   // also make frame stepping reversible, with no random particle popping.
   for(let i=0;i<29;i++){
     const k=form<3?form:i%3,u=(i*.618+t*(i%3+1)*.095)%1;
     const dx=dir===1?u:1-u;
     const y=(((i*137+781*t*(k===0?.45:.19))%776)-388)+34*sin(i+t*6);
     if(dx>.3&&dx<.7&&y>-230&&y<80)continue;
     dust(c,k,dx*1280,y,4+(i*17%14),i+t*(i%4+1),i%3?colors[k]:ivory);
   }
   const ink=c.createRadialGradient(x,220,40,x,220,form===4?655:586);
   ink.addColorStop(0,'#080416e3');ink.addColorStop(.48,'#0b071d9d');ink.addColorStop(1,'#08051900');
   c.fillStyle=ink;c.fillRect(0,-360,1280,720);
   const [prefix,name]=title.split('・');
   c.globalAlpha*=part(t,.07,.22)*(1-close);
   c.translate(x-dir*95*(1-out(part(t,.04,.42))),(form===4?116:104)*fit);
   c.scale(fit,fit);
   c.textAlign=rev?'right':'left';c.textBaseline='middle';
   c.shadowColor='#090417';c.shadowBlur=12;c.shadowOffsetY=3;
   c.font='bold 32px "Yu Mincho","Hiragino Mincho ProN",serif';
   c.fillStyle=shade;c.fillText([...prefix].join(' '),0,0);
   const lineX=dir*(c.measureText([...prefix].join(' ')).width+24);
   stroke(c,lineX,0,lineX+dir*130,0,shade,1.5);star(c,lineX+dir*140,0,10,shade);
   c.font='900 '+(form===4?91:100)+'px "Yu Mincho","Hiragino Mincho ProN",serif';
   const g=c.createLinearGradient(0,24,0,148);
   g.addColorStop(0,ivory);g.addColorStop(.55,'#ffffff');g.addColorStop(1,shade);
   c.fillStyle=g;c.strokeStyle='#100821bf';c.lineWidth=4;
   c.strokeText(name,0,91);c.fillText(name,0,91);
   c.restore();
   // Twin gold shoji edges close into a brightly lit cutting line.
   for(const side of [-1,1]){
     const y=side*height;
     stroke(c,0,y-tilt,1280,y+tilt,shade,4);
     stroke(c,0,y-tilt+6*side,1280,y+tilt+6*side,ivory,1.2);
     const u=side<0?t:1-t;
     star(c,1280*u,y+tilt*(u*2-1),42,shade,t*.47);
   }
   c.restore();
 }
 // Soften the trailing edge of the painted slash without blurring a
 // character or an enemy. Reuse a small mask across frames in this scene.
 function trailLight(c,s,dx,tail,tip,opacity){
   const size=480,reach=1200;
   if(!s.mask||s.mask.isContextLost?.()){
     const layer=document.createElement('canvas');
     layer.width=layer.height=size;
     s.mask=layer.getContext('2d',s.spec.form===4?{willReadFrequently:true}:undefined);
   }
   const m=s.mask;
   m.globalCompositeOperation='source-over';
   m.clearRect(0,0,size,size);m.drawImage(s.trail,0,0,size,size);
   const ramp=m.createConicGradient(-3.03,470*size/978,462*size/978);
   const a=tail*.516,b=tip*.516,k=Math.min(.074,(b-a)*.46);
   ramp.addColorStop(a,'transparent');ramp.addColorStop(a+k,'black');
   ramp.addColorStop(b-k,'black');ramp.addColorStop(b,'transparent');
   m.globalCompositeOperation='destination-in';m.fillStyle=ramp;m.fillRect(0,0,size,size);
   c.save();c.globalAlpha*=.9*opacity;
   c.drawImage(m.canvas,dx*.81-468,-822,reach,reach);c.restore();
 }
 // All stances use the same ground pivot and an undistorted source rectangle.
 // The opening guard is shared with the charging sequence.
 function drawPose(c,s,i,offset=0){
   const charge=s.spec.charge,guard=charge?s.sheet:s.guard;
   if(charge||i===6&&guard?.naturalWidth){
     const w=guard.naturalWidth/4;
     c.drawImage(guard,(charge?i:1)*w,0,w,guard.naturalHeight,offset-300,-566,1024,576);
     return;
   }
   if(i===6)i=0;
   const w=s.sheet.naturalWidth/3,h=s.sheet.naturalHeight/2;
   c.drawImage(s.sheet,i%3*w,Math.floor(i/3)*h,w,h,offset-anchors[i],-604,1280,640);
 }
 // Follow the blade from the guard to the tip as Yato gathers energy.
 const channelKeys=[
   [60,-240,677,-523,30,-419],
   [72,-264,676,-526,22,-403],
   [94,-288,677,-529,27,-396],
   [122,-314,676,-529,17,-440]
 ];
 function channel(c,s,ms){
   const {body,spec}=s,power=spec.charge==='power';
   const t=ms/spec.ms,k=stance(spec,ms)[0],u=part(ms,0,spec.beats[0]),v=part(ms,spec.beats[0],spec.ms);
   const [gx,gy,tx,ty,ex,ey]=channelKeys[k],col=tones[spec.signs[0]]||gold;
   const gain=out(u)*(1-v),burst=sin(pi*v),release=out(v);
   const radius=power?293:237;
   c.save();c.translate(body.x,body.y);c.scale(body.size,body.size);
   // A circle seen in perspective stays at ground level.
   c.save();c.globalCompositeOperation='lighter';c.globalAlpha*=gain;
   glow(c,10,-216,radius*1.36,col,power?.63:.42);
   for(let j=0;j<3;j++){
     const r=radius*(.78+.08*j+.32*release);
     ring(c,0,-22,r,j===1?ivory:col,2+j,.14);
     ring(c,0,-22+j*2,r+10,ivory,4,.14,t*.05,tau*.5);
   }
   if(power){
     ring(c,8,-261,244,gold,2);
     ring(c,8,-261,257,col,3);
     for(let j=0;j<9;j++){
       const a=j*tau/9+u*1.07+release*.67;
       dust(c,j%3,8+cos(a)*250,-261+sin(a)*250,17,a,colors[j%3]);
     }
   }
   for(let j=0;j<(power?32:18);j++){
     const f=(j*.618+u*.87)%1;
     const a=j*2.4+u*1.6;
     const r=(power?328:251)*(1-f*.86)+release*212;
     const x=cos(a)*r+gx*f,y=-35-f*266+sin(a)*r*.38-release*(j%4)*49;
     const sign=power?j%3:colors.indexOf(tones[spec.signs[j%spec.signs.length]]);
     dust(c,sign,x,y,5+(j%12),a+f,colors[sign]||ivory);
   }
   c.restore();
   drawPose(c,s,k);
   c.save();c.globalCompositeOperation='lighter';
   const along=q=>[lerp(gx,tx,q)+sin(q*pi)*18,lerp(gy,ty,q)+sin(q*pi)*41];
   const start=part(u,.15,1),finish=part(v,0,.65);
   if(start>0&&finish<1){
     const f=lerp(1-start,1,finish),p=along(f);
     ribbon(c,along,f,Math.min(1,f+.35),18,col,gain);
     star(c,p[0],p[1],37+44*gain,col,t);
   }
   star(c,gx,gy,12+42*gain+61*burst,col,.1);
   if(k===3){
     glow(c,ex,ey,36,gold,.85);
     star(c,ex,ey,17+14*burst,gold,0);
     stroke(c,ex-67*burst,ey+2,ex+103*burst,ey-3,ivory,2);
   }
   if(v>0){
     c.globalAlpha*=1-v;
     for(let j=0;j<(power?3:1);j++){
       const r=77+release*(277+j*39);
       ring(c,gx,gy,r,power?colors[j]:col,4+j,1,t*.6+j*2,tau*.87);
     }
   }
   c.restore();c.restore();
 }
 // The stance and the parry have the same foot anchor. The blade rises in
 // front of Yato, leaving both hands below the chest even at contact.
 function drawParry(c,sheet,ms,plain=false){
   const [i,dx]=keyframe(parry,ms),d=ms-parry.beats[0];
   const w=sheet.naturalWidth/2,h=sheet.naturalHeight/2;
   c.save();c.translate(dx,0);
   c.drawImage(sheet,i%2*w,Math.floor(i/2)*h,w,h,-284,-659,666,666);
   if(!plain&&d>=0&&d<225){
     // Brief glint at the point of contact, then metal sparks flying away.
     const t=d/225,u=out(t),x=188,y=-366;
     c.globalCompositeOperation='lighter';
     c.globalAlpha*=1-t;
     glow(c,x,y,113-40*t,ice,.85);
     star(c,x,y,114*(1-u),ivory,.27);
     ring(c,x,y,22+112*u,ice,5*(1-t),.47,.22);
     for(let j=0;j<13;j++){
       const a=(j*2.4+.25),r=(90+j%5*31)*u+12;
       const sx=x+r*cos(a),sy=y+r*sin(a)+50*t*t;
       const l=1+(1-t)*(18+j%3*13);
       stroke(c,sx,sy,sx-l*cos(a),sy-l*sin(a),j%3?gold:ivory,2+j%3);
     }
   }
   c.restore();
 }
 // Prepare during the enemy wind-up. Only a committed impact can start the
 // contact frame. Successive hits reuse the same canvas and restart the recoil.
 const guards=new WeakMap();
 function stopGuard(sprite){
   const state=guards.get(sprite);
   if(!state)return;
   cancelAnimationFrame(state.raf);
   state.canvas.remove();guards.delete(sprite);
   if(sprite.dataset.yaPose==='guard')delete sprite.dataset.yaPose;
 }
 function guard(sprite,prepare=false){
   const sheet=(battleArt.texture||battleArt.image)(parryFile);
   if(!sheet.naturalWidth)return false;
   let state=guards.get(sprite);
   if(!state){
     const canvas=document.createElement('canvas');
     canvas.width=864;canvas.height=720;canvas.className='yaParry';
     canvas.setAttribute('aria-hidden','true');
     const box=sprite.getBoundingClientRect();
     if(!box.width||!box.height)return false;
     canvas.style.width=100*Math.min(1,box.height*1.5/box.width)+'%';
     const ctx=canvas.getContext('2d');
     if(!ctx)return false;
     ctx.translate(268,720);ctx.lineCap='round';
     sprite.append(canvas);sprite.dataset.yaPose='guard';
     state={canvas,ctx};guards.set(sprite,state);
   }
   cancelAnimationFrame(state.raf);
   const start=performance.now(),beat=parry.beats[0],speed=effectSpeed();
   function paint(){
     const elapsed=(performance.now()-start)*speed;
     const ms=prepare?Math.min(elapsed,beat-1):beat+elapsed;
     if(!sprite.isConnected||sprite.dataset.yaPose!=='guard'||!motion||ms>=parry.ms||elapsed>parry.ms){
       stopGuard(sprite);return;
     }
     state.ctx.clearRect(-268,-720,864,720);
     drawParry(state.ctx,sheet,ms);
     state.raf=requestAnimationFrame(paint);
   }
   paint();return true;
 }
 // Values are in atlas pixels, with the feet on y=0. The stances themselves
 // are drawings, not a rotated idle figure. Move the body only as the foot lands.
 function keyframe(spec,ms){
   const {form,beats}=spec,d=ms-beats[0];
   if(spec.parry){
     const recoil=out(part(d,0,46))*(1-out(part(d,62,227)));
     return [d<-120?0:d<0?1:d<163?2:3,recoil?-18*recoil:0];
   }
   if(spec.charge){
     const u=ms/beats[0];
     return [u<.22?0:u<.51?1:u<1?2:3,0];
   }
   const recovery=part(ms,beats.at(-1)+116,spec.ms);
   if(form<0){
     const u=ms/spec.ms;
     const x=-28*out(part(u,0,.23))+267*out(part(u,.315,.55))-239*out(part(u,.69,1));
     return [u<.072?6:u<.315?0:u<.398?1:u<.466?2:u<.74?3:u<.89?2:1,x];
   }
   if(form===1){
     return [d<-85?4:d<-23?2:d<228?5:1,(-51+415*out(part(d,-93,27)))*(1-recovery)];
   }
   if(form===2||form===4){
     let n=0;
     while(n<beats.length-1&&ms>(beats[n]+beats[n+1])/2)n++;
     const last=n===beats.length-1,t=ms-beats[n];
     const pose=last?(t<-55?0:t<-12?1:3):[5,3,1,2,5,3,1,3][n];
     const start=form===4?6:4;
     const x=(-45+265*out(part(d,-110,48))+(n%2?82:0)+55*part(t,-70,20))*(1-recovery);
     return [d<-80?start:pose,x];
   }
   return [d<-82?(form===3?6:0):d<-41?1:d<-10?2:3,
     (-28+(form===3?412:244)*out(part(d,-101,21)))*(1-recovery)];
 }
 // In a portrait battle the entire left side of the raised tachi would
 // otherwise run off the screen. Step forward in guard, then raise it.
 // No change to scale, frame timing, or reach in the standard composition.
 function stance(spec,ms,body){
   let [pose,dx]=keyframe(spec,ms);
   if(!body||spec.charge||spec.parry)return [pose,dx];
   const {x,size}=body;
   const left=779+(12-x)/size,right=(1268-x)/size-850;
   if(left>-52&&spec.form!==3){
     const landed=spec.form<0?91:146;
     const start=spec.form===4?spec.beats.at(-1)-310:0;
     const back=part(ms,spec.beats.at(-1)+109,spec.ms);
     const advance=part(ms,start,start+landed);
     const step=advance*advance*(3-2*advance)*(1-back*back*(3-2*back));
     dx+=(left+52)*step*(1-.75*part(dx,0,355));
     if((pose===0||pose===4)&&ms<start+landed&&dx<left)pose=6;
   }
   return [pose,Math.min(dx,Math.max(0,right))];
 }
 function actor(c,s,ms){
   const {spec,body}=s,{form,beats}=spec;
   const {x,y,size}=body,t=ms/spec.ms,d=ms-(form<0?spec.ms*.478:beats[0]);
   const [pose,dx]=stance(spec,ms,body);
   const col=colors[form]||tones[spec.signs?.at(-1)]||gold;
   c.save();c.translate(x,y);c.scale(size,size);
   glow(c,dx,-259,345,col,form<0?.22:.38);
   function paint(i,offset,alpha){
     c.save();c.globalAlpha*=alpha;
     drawPose(c,s,i,offset);
     c.restore();
   }
   if(d>-90&&d<315){
     c.save();c.globalCompositeOperation='lighter';
     for(let j=3;j>=1;j--){
       const past=ms-j*(form<0?23:40),[n,offset]=stance(spec,past,body);
       if(n!==pose||Math.abs(dx-offset)>16)paint(n,offset-j*7,(1-part(d,53,305))*.3/j);
     }
     c.restore();
   }
   paint(pose,dx,1);
   if(pose===0)star(c,dx-75,-476,46+25*sin(t*22),col,t);
   if(pose===6)star(c,dx+72,-264,48+14*sin(t*19),gold,t);
   if(form<0||form===0||form===3){
     const u=out(part(d,-119,7)),a=1-part(d,48,175),base=dx;
     if(u>0&&a>0){
       const signs=spec.signs||['雪','','','雪月花'][form];
       // The tip passes from behind the raised hands to the front foot.
       const sweep=(v,offset=0)=>{
         // Trace the measured tips in the raised and lowered drawings.
         const ang=-pi+v*pi,r=783+offset;
         return [9+base+cos(ang)*r,-422+sin(ang)*r*.47+v*294];
       };
       const tail=part(d,-39,180);
       if(s.trail?.naturalWidth&&c.createConicGradient)trailLight(c,s,base,tail,u,a);
       for(let j=0;j<signs.length;j++){
         const shade=tones[signs[j]];
         ribbon(c,v=>sweep(v,j*23-38),tail,u,96,shade,a*.17,false);
         ribbon(c,v=>sweep(v,j*25),tail,u,24,shade,.79*a);
       }
       ribbon(c,v=>sweep(v,75),tail,Math.max(0,u-.062),6,ivory,.71*a);
       const p=sweep(u);
       star(c,...p,67*a,col,.36);
     }
   }
   c.restore();
 }
 function bridge(c,s,ms){
   const {body,foe,spec}=s;
   const d=ms-impact(spec,0,1),end=part(d,-109,10),tail=part(d,-46,146);
   if(end<=tail)return;
   const step=stance(spec,ms,body)[1];
   const sx=body.x+body.size*(step+188),sy=body.y-body.size*247,dx=foe.x-sx,dy=foe.y-sy;
   const col=colors[spec.form]||tones[spec.signs?.[0]]||ivory;
   const n=spec.form===3||spec.form===4?3:1;
   for(let i=0;i<n;i++){
     const arc=u=>[sx+dx*u,sy+dy*u-sin(u*pi)*(spec.form===1?-67:67-i*65)];
     ribbon(c,arc,tail,end,32,n===1?col:colors[i],.83);
   }
 }
 // A single time-local impact. The slanted white core arrives exactly when
 // the damage popup and hit sound start. Shards then separate under gravity.
 function impactLine(c,x,y,d,angle,col,r,long){
   const p=part(d,-62,46),fade=1-part(d,26,long?346:208);
   if(p===0||fade===0)return;
   c.save();c.translate(x,y);c.rotate(angle);c.globalAlpha*=fade;
   const v=part(d,0,265);
   const path=u=>[lerp(-r,r,u),-sin(pi*u)*r*.045];
   const start=part(d,5,233),end=out(p);
   ribbon(c,path,start,end,r*.28,col,.43,false);
   ribbon(c,path,start,end,r*.11,col);
   ribbon(c,u=>[lerp(-r*.76,r*.91,u),-r*.06-7*sin(u*pi)],start,end,4,ivory,.8);
   star(c,0,0,(long?91:47)*sin(pi*part(d,-32,157))**.5,col,0);
   if(d>=0){
     for(let j=0;j<12;j++){
       const a=j*2.399+angle,len=(.3+(j%5)*.16)*r;
       const k=len*out(v),m=k+lerp(10,33,j%4/3)*(1-v);
       stroke(c,cos(a)*k,sin(a)*k+v*v*12,cos(a)*m,sin(a)*m+v*v*12,j%2?ivory:col,j%3+1);
     }
   }
   c.restore();
 }
 function avalanche(c,d){
   const f=part(d,-78,138),melt=part(d,164,490);
   if(f<=0||melt>=1)return;
   c.save();c.globalAlpha*=(1-melt)*.44;
   const n=out(f);
   glow(c,0,68,242*n,ice,.74);
   for(let j=0;j<11;j++){
     const x=(j-5)*30,h=(j===5?305:103+(j*59)%123)*n;
     const tip=x*(1.35+(j%3)*.09)+sin(j*7)*22,base=121+melt*86;
     const g=c.createLinearGradient(x,base,tip,base-h);
     g.addColorStop(0,'#193da447');g.addColorStop(.6,'#3cbdffb5');g.addColorStop(1,'#e9ffff');
     c.beginPath();c.moveTo(x-22,base);c.lineTo(tip,base-h);c.lineTo(x+24,base);
     c.fillStyle=g;c.fill();
     stroke(c,x-22,base,tip,base-h,'#d9faff',2.2);
     stroke(c,x+4,base,tip,base-h,'#68ebff',1.5);
   }
   for(let j=1;j<=3;j++)ring(c,0,106,(145+j*26)*n,ivory,2,.16+j*.05);
   for(let j=0;j<14;j++){
     const u=part(d,j*4,425),x=(j%2?1:-1)*(28+j*14)*out(u);
     crystal(c,x,101-(196+(j*29)%176)*out(u)+164*u*u,5+j*.94,u*4,ivory);
   }
   c.restore();
 }
 function moon(c,d){
   const u=part(d,-174,393);
   if(!u||u===1)return;
   c.save();c.globalAlpha*=sin(pi*u)**.55;
   const r=133+38*u;
   glow(c,0,0,r*1.4,gold,.3);
   for(let i=0;i<3;i++){
     const orbit=v=>[cos(v*4.85+u*1.7-1)*(r+9*i),sin(v*4.85+u*1.7-1)*(r+9*i)];
     ribbon(c,orbit,0,1,i?5:22,i?ivory:gold,.85-i*.25);
   }
   for(let i=0;i<4;i++)ring(c,4,101,Math.max(6,224*u-i*28),i%2?gold:ivory,2,.135);
   for(let j=0;j<12;j++)star(c,cos(j*2+u)*r,sin(j*2+u)*r,j%3===0?15:6,gold,u);
   c.restore();
 }
 function blossoms(c,d){
   const p=part(d,-140,800);
   if(!p||p===1)return;
   c.save();c.globalAlpha*=Math.min(1,p*6,(1-p)*4);
   for(let j=0;j<3;j++){
     const path=v=>{
       const a=4.2*v+p*5+j*2;
       return [cos(a)*(154+j*13),sin(a)*58+80-j*62-v*88];
     };
     ribbon(c,path,0,1,13,pink,.73);
   }
   for(let j=0;j<44;j++){
     const a=j*2.4+p*(j%3+3),r=119+sin(j*13)*67+86*p;
     petal(c,cos(a)*r,sin(a)*r*.63+(j*37%153)-p*263,4+(j*7)%12,j-p*8,j%4?'#ff80b8':ivory);
   }
   c.restore();
 }
 function seal(c,d,final){
   const u=part(d,-205,final?1300:531),release=part(d,final?908:-27,final?1300:406);
   if(!u||u===1)return;
   const n=final?9:3,r=(final?165:146)*(1+release*.46);
   c.save();c.globalAlpha*=Math.min(1,u*8,1-release);
   ring(c,0,0,r,ivory,1);ring(c,0,0,r*.94,gold,1.6);
   for(let j=0;j<n;j++){
     const a=j*tau/n+u*1.9-pi/2,b=tau/n;
     const p=v=>[cos(a+v*b)*(r+8+26*v),sin(a+v*b)*(r+8+26*v)];
     const k=j%3;
     ribbon(c,p,0,.97,19,colors[k],.92);
     dust(c,k,cos(a)*r,sin(a)*r,16,j+u*3,colors[k]);
     if(!final){
       const path=v=>[cos(a+v*1.82)*r*(1-v),sin(a+v*1.82)*r*(1-v)];
       ribbon(c,path,0,1,29,colors[k],.88);
     }
   }
   if(release){
     for(let j=0;j<24;j++){
       const a=tau*j/24+u*.33,far=(152+11*(j%8))*out(release);
       dust(c,j%3,cos(a)*far,sin(a)*far,10+j%9,u*7,colors[j%3]);
     }
   }
   c.restore();
 }
 // The four transparent elemental paintings sit behind the streaks. An
 // upward reveal breaks the ice through the ground; the airborne petals
 // and gold leaf keep moving after the hit.
 function element(c,s,d,form){
   const image=s.storm;
   if(!image?.naturalWidth||d<-225||form<0)return;
   const u=part(d,-148,[581,485,818,552,1360][form]);
   const release=part(d,form===4?908:-8,form===4?1340:395);
   if(u<=0||u>=1)return;
   c.save();c.globalCompositeOperation='source-over';
   const sw=image.naturalWidth/2,sh=image.naturalHeight/2;
   function layer(i,r,alpha,angle=0,y=0){
     c.save();c.translate(0,y);c.rotate(angle);c.globalAlpha*=alpha;
     c.drawImage(image,(i%2)*sw,Math.floor(i/2)*sh,sw,sh,-r,-r,r*2,r*2);
     c.restore();
   }
   const opacity=Math.min(1,5*u,4*(1-u));
   switch(form){
     case 0:{
       const p=out(part(d,-39,187));
       layer(0,206,opacity*.92*p,0,-30+70*(1-p));break;
     }
     case 1:layer(1,176,opacity*.89,-1.33+u*1.55);break;
     case 2:layer(2,170+u*22,opacity*.84,u*3.2);break;
     case 3:
       if(s.trail?.naturalWidth){
         c.globalCompositeOperation='lighter';c.globalAlpha*=opacity*.77;
         for(let j=0;j<3;j++){
           c.rotate(tau/3+(j===0?u*1.65:0));
           c.drawImage(s.trail,-140,-196,304,304);
         }
       }
       break;
     case 4:layer(3,224+71*release,opacity*.92,u*.67);break;
   }
   c.restore();
 }
 function targets(c,s,ms){
   const {spec,groups}=s,{form,signs}=spec;
   for(const {unit,hits} of groups){
     c.save();c.translate(unit.x,unit.y);
     const scale=Math.min(groups.length>1?1.08:1.42,Math.max(.6,(unit.size||220)/218));
     c.scale(scale,scale);
     const d=ms-hits[0];
     element(c,s,d,form);
     if(form===0)avalanche(c,d);
     if(form===1)moon(c,d);
     if(form===2)blossoms(c,d);
     if(form===3||form===4)seal(c,d,form===4);
     for(let j=0;j<hits.length;j++){
       const age=ms-hits[j],last=j===hits.length-1;
       if(age<-66||age>396)continue;
       const col=form<0?tones[signs[j%signs.length]]:colors[form]||colors[j%3];
       const angle=form===4?(j%9)*pi/9-.84:form===3?pi/2:form===2?[-.67,.56,1.42][j%3]:
         form===1?-.41:form===0?1.37:j%2?-1.1:1.04;
       impactLine(c,0,0,age,angle,col,last&&form>=0?255:181,last&&form>=0);
       if(form<0&&age>0){
         for(let k=0;k<9;k++){
           const v=clamp(age/266),a=k*2.4;
           c.save();c.globalAlpha*=1-v;
           dust(c,colors.indexOf(col),cos(a)*145*out(v),sin(a)*133*out(v)+52*v*v,8+k%4,v*6,col);c.restore();
         }
       }
       if(form===4&&last){
         for(let k=0;k<3;k++)impactLine(c,0,0,age-18,k*pi/3+.24,colors[k],269,false);
       }
     }
     c.restore();
   }
 }
 // Snapshot the real opponent before a hand redraw. The preview uses
 // cells of the same shape; both paths share every pose and effect.
 function enemyCell(unit){
   const el=main.querySelector('#unit'+unit.i+' .sprite');
   if(!el)return null;
   const layer=[el,...el.children].find(node=>getComputedStyle(node).backgroundImage.includes('url('))||el;
   let style=getComputedStyle(layer);
   if(!style.backgroundImage.includes('url(')){
     style=['::before','::after'].map(p=>getComputedStyle(layer,p)).find(st=>st.backgroundImage.includes('url('));
   }
   const url=style?.backgroundImage.match(/url\("([^"]+)"\)/)?.[1];
   if(!url)return null;
   const img=typeof battleArt!=='undefined'&&battleArt.snapshot?battleArt.snapshot(url):new Image();
   if(!img.src)img.src=url;
   const box=layer.getBoundingClientRect();
   return {img,ratio:box.height&&box.width?box.width/box.height:1,reverse:style.scale?.startsWith('-'),
     size:style.backgroundSize,x:parseFloat(style.backgroundPositionX)/100||0,y:parseFloat(style.backgroundPositionY)/100||0};
 }
 function opponent(c,cell,height){
   const {img,ratio,size,x,y,reverse}=cell;
   const a=img.naturalWidth/img.naturalHeight,w=height*ratio;
   const [sx,sy]=size.split(' ');
   let dw=parseFloat(sx)*w/100,dh=parseFloat(sy)*height/100;
   if(size==='contain'||size==='cover'){
     dw=(size==='cover'?Math.max:Math.min)(w,height*a);dh=dw/a;
   }else if(!dh)dh=(dw||w)/a;
   if(!dw)dw=dh*a;
   c.save();
   if(reverse)c.scale(-1,1);
   c.translate(-w/2,-height*.5);
   c.beginPath();c.rect(0,0,w,height);c.clip();
   c.drawImage(img,(w-dw)*x,(height-dh)*y,dw,dh);
   c.restore();
 }
 // Timings are derived from actual contacts for extra activations. A lethal
 // early hit still lets the sword complete the nine strokes of the technique.
 function nineScore(spec,groups){
   const longest=groups.reduce((a,g)=>g.hits.length>a.length?g.hits:a,spec.beats);
   return longest.map((time,j)=>{
     const step=Math.floor(j*9/longest.length);
     return {time,step,sign:Math.floor(step/3),final:j===longest.length-1};
   });
 }
 function lakeScene(c,s,ms,h,hit){
   const img=s.backdrop,ratio=img.naturalWidth/img.naturalHeight;
   const w=Math.max(1280,h*ratio)*(1.012+.048*part(ms,820,2160));
   const hh=w/ratio,py=(h-hh)*.36;
   const moon={x:640,y:py+hh*.283,r:w*.109};
   c.drawImage(img,640-w/2,py,w,hh);
   const shade=c.createLinearGradient(0,0,0,h);
   shade.addColorStop(0,'#11092836');shade.addColorStop(.46,'#16093544');
   shade.addColorStop(.77,'#0b092954');shade.addColorStop(1,'#06051edb');
   c.fillStyle=shade;c.fillRect(0,0,1280,h);
   const light=part(ms,690,1010),collapse=part(ms,hit-174,hit);
   c.save();c.translate(moon.x,moon.y);c.globalCompositeOperation='lighter';
   const r=moon.r*(1.05+.19*(1-light)-.44*collapse);
   c.globalAlpha*=light*(1-collapse*.85);
   for(let j=0;j<9;j++){
     const k=Math.floor(j/3),a=tau*j/9+ms*.00046+collapse*.8;
     ring(c,0,0,r+7,colors[k],1.6,1,a+.035,tau/9-.07);
     star(c,cos(a)*(r+7),sin(a)*(r+7),8+4*cos(j+ms/100),colors[k],a);
   }
   ring(c,0,0,r,ivory,.85);
   glow(c,0,0,r*1.36,gold,collapse*.79);
   c.restore();
   // The ripples are broad, low glints travelling along the moon path.
   c.save();c.globalCompositeOperation='lighter';
   for(let i=0;i<28;i++){
     const t=(ms*.00049+i*.337)%1,y=(.67+t*.31)*h,x=640+cos(i*17)*t*306;
     const len=(.15+t)*(14+i%5*17);
     c.globalAlpha=.47*sin(pi*t)**2;
     stroke(c,x-len,y,x+len,y,ivory,1.3+t);
   }
   c.restore();
 }
 function water(c,x,y,w,t,col){
   c.save();c.translate(x,y);c.scale(1,.135);
   glow(c,0,0,w*1.23,'#06021d',.98);
   for(let j=0;j<3;j++){
     const u=(j/3+t*.002)%1;
     c.globalAlpha=.8*(1-u);
     ring(c,0,0,(.23+.86*u)*w,j===2?ivory:col,3);
   }
   c.restore();
 }
 function drift(c,h,ms,hit,form=4){
   const kick=out(part(ms,hit,hit+426));
   for(let j=0;j<56;j++){
     const k=form<3?form:j%3,z=.4+(j%8)*.135;
     const x=((j*353+ms*z*.092+kick*z*398)%1390)-55;
     const y=((j*173+ms*z*.067)%(h+90))-45+13*sin(j+ms/224);
     dust(c,k,x,y,(j%7===0?11:5.6)*z,j+ms*.0017+kick,colors[k]);
   }
 }
 // Vary both the plane and curvature of the cut in each triplet. The
 // luminous core reaches the target at t=0. The coloured edge trails off.
 function crossing(c,x,y,beat,t,k){
   if(t< -94||t>255||beat.final)return;
   const i=beat.step,shade=colors[beat.sign];
   const slope=[.42,-.62,.11,-.52,.56,-.23,.39,-.77][i]??.27;
   const bend=[-.13,.18,-.06,.44,-.48,.26,-.35,.49][i]??.14;
   const head=t<0?.5*(1+t/94):.5+out(part(t,0,91))*.5;
   const tail=part(t,-13,248),fade=1-part(t,16,237);
   c.save();c.translate(x,y);c.scale(k,k);c.globalAlpha*=fade;
   const path=(u,o=0)=>{
     const v=2*u-1;
     return [v*780,v*780*slope-610*bend*v*v+o*cos(v*2.6)];
   };
   ribbon(c,path,tail,head,67,shade,.34,false);
   ribbon(c,path,tail,head,19,shade,.99);
   ribbon(c,u=>path(u,-23),tail,head,4,ivory,.88);
   ribbon(c,u=>path(u,42),tail,Math.max(0,head-.045),6,shade,.77);
   const v=out(part(t,0,202));
   star(c,...path(head),36,shade,slope);
   if(t>=0){
     glow(c,0,0,141,shade,.9*(1-v));
     for(let j=0;j<16;j++){
       const u=.5+(j%2===0?-1:1)*(j%9+1)*.039*v;
       const [px,py]=path(u,48*sin(j*25)*v);
       dust(c,beat.sign,px,py+v*(j%2===0?-1:1)*(8+j%5*12),4+(j%5)*2.7,j+v*3,j%3?shade:ivory);
     }
   }
   c.restore();
 }
 function nineEmblems(c,s,ms,h,k){
   const end=s.score.at(-1).time;
   const u=out(part(ms,731,1040))*(1-part(ms,end+52,end+265));
   if(!u)return;
   c.save();c.globalAlpha*=u;
   c.translate(640,h-(53+35*(1-u))*k);c.scale(k,k);
   const wash=c.createLinearGradient(-430,0,430,0);
   wash.addColorStop(0,'#08041900');wash.addColorStop(.24,'#09061bda');
   wash.addColorStop(.76,'#09061bda');wash.addColorStop(1,'#08041900');
   c.fillStyle=wash;c.fillRect(-430,-32,860,64);
   for(const side of [-1,1]){
     stroke(c,side*293,0,side*399,0,gold,1.3);star(c,side*306,0,9,gold);
     stroke(c,side*312,-5,side*371,-5,ivory,.8);
   }
   for(let i=0;i<9;i++){
     const n=Math.floor(i/3),a=ms-s.score.find(b=>b.step===i).time;
     const x=60*(i-4)+(n-1)*25,t=part(a,0,260);
     c.save();c.translate(x,0);
     const shade=colors[n],light=a>=0,bump=light?1-out(t):0;
     if(light)glow(c,0,0,48,shade,.71);
     const r=22+7*bump;
     ring(c,0,0,r,light?ivory:'#cba771',1.55);
     c.fillStyle=light?'#26122fe5':'#0c0926df';c.fill();
     ring(c,0,0,r-4,light?shade:'#916542',1);
     c.globalAlpha*=light?1:.44;
     if(n===2)for(let j=0;j<5;j++){
       c.rotate(tau/5);petal(c,0,-r*.37,r*.36,0,pink);
     }
     else if(n===1){
       c.beginPath();c.arc(0,0,r*.59,-.74,4.05);
       c.arc(r*.1,-r*.21,r*.51,3.93,-.29,true);c.closePath();
       c.fillStyle=gold;c.fill();star(c,6,-5,5,ivory);
     }else crystal(c,0,0,r*.62,.26,ice);
     if(bump){
       ring(c,0,0,24+32*t,shade,3*bump);
       star(c,0,-5,55*bump,shade);
     }
     c.restore();
   }
   c.restore();
 }
 function lakeFighters(c,s,ms,h,k){
   const {score,groups}=s,hit=score.at(-1).time;
   const beat=score.findLast(b=>ms>=b.time);
   const col=colors[beat?.sign??0];
   const ground=h*.77;
   const body={x:254,y:ground,size:.635*k};
   const [pose,dx]=stance(s.spec,ms,body);
   const fx=body.x+dx*body.size;
   water(c,fx,ground,206*k,ms,col);
   if(s.sheet?.naturalWidth){
     c.save();c.translate(body.x,ground);c.scale(body.size,body.size);
     c.save();c.globalCompositeOperation='lighter';
     for(let j=3;j>0;j--){
       const [past,offset]=stance(s.spec,ms-34*j,body);
       if(past===pose&&Math.abs(dx-offset)<20)continue;
       c.globalAlpha=.225/j;drawPose(c,s,past,offset-47*j);
     }
     c.restore();
     glow(c,dx,-274,382,col,.37);
     c.save();c.scale(1,-.32);c.globalAlpha=.23;drawPose(c,s,pose,dx);c.restore();
     drawPose(c,s,pose,dx);
     if(ms<s.spec.beats[0]){
       const f=part(ms,758,1155);
       ribbon(c,u=>[dx+77+u*595,-271-u*257],0,f,12,ice);
       star(c,dx+77+f*595,-271-f*257,94*sin(pi*f),gold);
     }
     c.restore();
   }
   const x=groups.length===1?967:935,cy=ground-166*k;
   // Three elemental waves, each with its own painted layer.
   for(let i=0;i<3;i++){
     const start=score.find(b=>b.step===i*3).time;
     const stop=i===2?hit+96:score.find(b=>b.step===(i+1)*3).time;
     if(ms<start-80||ms>stop+110)continue;
     const q=part(ms,start-80,stop+110);
     c.save();c.translate(x,cy);c.scale(k*1.4,k*1.4);
     c.globalAlpha=.88*Math.min(1,q*6,(1-q)*4);
     element(c,s,ms-start,i);
     c.restore();
   }
   const n=groups.length,span=Math.min(445,254*(n-1));
   for(let j=0;j<n;j++){
     const {hits,cell}=groups[j],small=n>1?Math.min(.84,1.8/n):1;
     const size=354*k*small,tx=x+span*(j/Math.max(1,n-1)-.5);
     const foot=ground-((n-j-1)%2)*32*k;
     const ty=foot-size*.49;
     const elapsed=ms-(hits.findLast(t=>t<=ms)??-1000);
     const flinch=1-out(part(elapsed,0,139));
     water(c,tx,foot,size*.59,ms+j*57,colors[j%3]);
     c.save();c.translate(tx+flinch*19,ty-8*flinch);c.rotate(.052*flinch);
     glow(c,0,0,size*.75,'#0b041b',.82);
     c.save();c.translate(0,size*.62);c.scale(1,-.25);c.globalAlpha=.2;
     opponent(c,cell,size);c.restore();
     opponent(c,cell,size);
     c.globalCompositeOperation='lighter';
     if(elapsed<230){
       glow(c,0,0,size*.46,col,.67*flinch);
       impactLine(c,0,0,elapsed,(beat?.step||0)*1.18-.79,col,size*.46,false);
     }
     c.restore();
   }
   c.save();c.globalCompositeOperation='lighter';
   for(const b of score)crossing(c,x,cy,b,ms-b.time,k);
   // The final raised tachi draws in all three currents before the break.
   if(ms>hit-195&&ms<hit+57){
     const u=part(ms,hit-195,hit+57);
     for(let i=0;i<3;i++){
       const curve=v=>[lerp(fx-120*k,x,v),lerp(ground-336*k,cy,v)+k*sin(v*pi)*(i-1)*209*(1-u*.6)];
       ribbon(c,curve,part(u,.65,1),out(u),18,colors[i],.9);
       star(c,...curve(out(u)),26,colors[i]);
     }
   }
   c.restore();
 }
 // Split the rendered scene along the actual last cut. The halves move
 // apart perpendicular to the blade, exposing the luminous gap between them.
 function divide(c,field,h,ms,k,eclipse=false){
   const t=part(ms,0,455),q=out(part(ms,0,297));
   const a=Math.atan(.335*h/720),y=h*.357;
   const shift=(8+q*61)*k;
   c.save();c.translate(640,y);c.rotate(a);
   c.fillStyle='#09051a';c.fillRect(-1440,-1400,2880,2800);
   // A strip of the night sky and narrow bands of reflected colour stay
   // visible through the cut while the two faces of the moon separate.
   const core=c.createLinearGradient(0,-shift*1.54,0,shift*1.54);
   for(const [at,col] of [[0,'#2e1a53'],[.18,'#2a77aa'],[.33,'#1e1648'],[.5,'#0b0320'],[.72,'#53104c'],[.88,'#ca4272'],[1,'#2e123a']])core.addColorStop(at,col);
   c.fillStyle=core;c.fillRect(-920,-shift*1.54,1840,shift*3.08);
   for(let j=0;j<85;j++){
     const x=(j*391%1610-805)*(1+.26*q),dy=shift*sin(j*15.23);
     if(j%7===0)star(c,x,dy,5+j%12,colors[j%3],.25+j);
     else stroke(c,x,dy,x+q*(j%23+3),dy,colors[j%3],.7+j%2);
   }
   for(const side of [-1,1]){
     c.save();
     c.translate(side*q*46,side*shift);c.rotate(-.024*q*side);
     c.beginPath();c.rect(-1440,side<0?-1300:0,2880,1300);c.clip();
     c.rotate(-a);
     // Overscan the edges of the separated planes for the longer ending shot.
     const bleed=eclipse?36*q:0;
     c.drawImage(field,-640-bleed,-y-bleed*9/16,1280+bleed*2,h+bleed*9/8);
     c.rotate(a);
     if(!eclipse)c.translate(640,y);
     const col=side<0?ice:pink;
     stroke(c,-900,0,900,0,col,6*k);
     stroke(c,-900,0,900,0,ivory,1.7*k);
     // Short irregular veins, like cracks in the mirrored lake.
     for(let j=0;j<21;j++){
       const x=sin(j*51.8)*668,d=side*(21+j*37%140)*k*q;
       const points=[[x,0],[x+15,d*.24],[x+6,d*.39],[x+31,d*.69],[x+29,d]];
       c.save();c.globalAlpha*=.72*(1-t);
       for(let i=1;i<points.length;i++)stroke(c,...points[i-1],...points[i],i===1?ivory:col,(5-i)*.62);
       stroke(c,x+6,d*.39,x-29,d*.61,col,.91);
       c.restore();
     }
     c.restore();
   }
   c.globalCompositeOperation='lighter';
   const fan=out(part(ms,0,108)),flash=1-part(ms,30,420);
   const angle=u=>[lerp(-926,926,u),0];
   for(let i=0;i<3;i++){
     const axis=u=>[lerp(-980,980,u),shift*(i-1)*1.12*sin(pi*u+q*.4)];
     ribbon(c,axis,0,1,(38+46*fan)*k,colors[i],.67*flash,false);
     ribbon(c,axis,0,1,(10+19*flash)*k,colors[i],.9*flash);
   }
   ribbon(c,angle,0,1,(23+47*fan)*flash*k,ivory);
   // Long thin arcs and a spray of gilded facets carry the impact out
   // beyond the target. Keep the centre readable as the flash dies away.
   const force=out(part(ms,0,340));
   c.save();c.translate(305,0);c.globalAlpha*=1-t;
   for(let j=0;j<9;j++){
     const start=tau*j/9+force*.69,d=force*(282+j%3*63)*k;
     const arc=u=>[d*cos(start+.54*u),d*sin(start+.54*u)];
     ribbon(c,arc,0,1,8*k,colors[j%3],.94);
     star(c,...arc(1),16*k,colors[j%3],start);
   }
   for(let j=0;j<35;j++){
     const theta=2.399*j+force*.19,r=(186+(j*97)%519)*force;
     c.save();c.rotate(theta);c.translate(r*k,0);
     c.rotate(sin(j)*t*3);c.scale((.2+force)*k,(1-t)*k);
     c.beginPath();c.moveTo(-17-j%13,0);c.lineTo(6,-4);c.lineTo(23+j%11,1);c.lineTo(12,7);c.closePath();
     c.fillStyle=colors[j%3];c.fill();stroke(c,-17-j%13,0,12,1,ivory,1.8);
     c.restore();
   }
   c.restore();
   const rush=out(part(ms,0,245));
   for(let n=0;n<66;n++){
     const theta=n*2.4,side=n%2===1?1:-1;
     const x=(n%3===0?305:0)+cos(theta)*rush*(196+n%10*66);
     const py=side*rush*k*(60+n%9*44);
     c.globalAlpha=(1-t)*.93;
     if(n%3===0)stroke(c,x,py,x+cos(theta)*67*flash,py+side*43*flash,ivory,2.2);
     else dust(c,n%3===1?0:2,x,py+64*t*t,(5+n%10)*k,theta+t*6,colors[n%3===1?0:2]);
   }
   c.globalAlpha=flash;
   glow(c,0,0,440*k,gold,.79*(1-rush));star(c,0,0,207*k*(1-rush),gold,.21);
   star(c,309,0,286*k*flash,ivory,-.37);
   for(let j=0;j<3;j++){
     c.save();c.translate(309,0);c.rotate(j*pi/3+.25);
     const d=(199+381*rush)*k;
     ribbon(c,u=>[(2*u-1)*d,0],0,1,25*flash*k,colors[j],.81);
     c.restore();
   }
   c.restore();
 }
 // One composited field for all five arts. The portrait, name and
 // enemy positions are presentation-only; hit times come from cardFX.
 const fields=typeof createYatoFields==='function'?createYatoFields({
   part,out,lerp,pi,tau,sin,cos,ice,gold,pink,ivory,colors,glow,stroke,star,ring,
   ribbon,crystal,petal,dust,stance,drawPose,actor,opponent,water,element,impactLine
 }):null;
 function portraitFrame(c,s,ms,h,top,bottom,hit){
   const {form}=s.spec;
   if(top>=260&&s.portrait?.naturalWidth){
     const sw=s.portrait.naturalWidth,sh=s.portrait.naturalHeight;
     const [cx,cy]=form===4?[.552,.17]:eyes[form];
     const w=Math.max(1280,top*sw/sh*(form===4?2.94:1.88)),ph=w*sh/sw;
     // Place the eye line in the strip. Clamp both axes to the painting
     // instead of changing its aspect ratio to fill a tall display.
     const left=Math.min(0,Math.max(1280-w,640-w*cx));
     const y=Math.min(0,Math.max(top-ph,top*.47-ph*cy));
     c.save();c.beginPath();c.rect(0,0,1280,top);c.clip();
     c.drawImage(s.portrait,left,y,w,ph);
     const g=c.createLinearGradient(0,0,0,top);
     g.addColorStop(0,'#08031ec7');g.addColorStop(.46,'#0b052000');g.addColorStop(1,'#060219dc');
     c.fillStyle=g;c.fillRect(0,0,1280,top);c.restore();
   }
   if(bottom>225){
     c.save();c.translate(0,top+h);
     c.beginPath();c.rect(0,0,1280,bottom);c.clip();
     glow(c,584,0,970,['#103a65','#4b2913','#5e143c','#332062','#461350'][form],.76);
     drift(c,bottom,ms,hit,form);
     // Only the flakes move behind the lettering on tall displays.
     const size=Math.min(115,bottom*.31);
     if(s.caption?.size!==size){
       const [lead,name]=s.spec.title.split('・');
       const canvas=document.createElement('canvas');
       canvas.width=1280;canvas.height=Math.ceil(size*2.8);
       const ink=canvas.getContext('2d',{willReadFrequently:true});
       inscription(ink,640,canvas.height/2,size,name,[...lead].join(' '),colors[form]||gold);
       s.caption={size,canvas};
     }
     c.drawImage(s.caption.canvas,0,Math.min(bottom*.43,430)-s.caption.canvas.height/2);
     c.restore();
   }
 }
 function artBattle(c,s,ms){
   const H=(c.canvas.fxHeight??c.canvas.height),h=Math.min(H,1100);
   const k=Math.min(1.21,h/720),top=Math.max(0,Math.min(H-h,s.stage-h/2));
   const {form}=s.spec,nine=form===4;
   const hit=nine?s.score.at(-1).time:s.spec.beats[0],d=ms-hit;
   // Match the visible surface's resolution. The logical height can be
   // fractional, so compare integer backing sizes to avoid reallocating it.
   const width=Math.min(1280,c.canvas.width),height=Math.round(h*width/1280);
   if(!s.field||s.field.isContextLost?.()||s.field.canvas.width!==width||s.field.canvas.height!==height){
     const frame=document.createElement('canvas');
     frame.width=width;frame.height=height;
     s.field=frame.getContext('2d',{willReadFrequently:nine||!!s.eclipse});
     s.field.scale(width/1280,height/h);
   }
   // While the lake covers a landscape viewport, paint it directly. A
   // second surface is needed again for the two independent halves of the
   // last cut, the entrance fade and the margins in portrait orientation.
   const direct=nine&&!s.eclipse&&H===h&&ms>=878&&d<0&&c.globalAlpha===1;
   const f=direct?c:s.field;
   if(direct)f.save();
   f.lineJoin=f.lineCap='round';
   if(nine){
     lakeScene(f,s,ms,h,hit);
     lakeFighters(f,s,ms,h,k);
     drift(f,h,ms,hit);
     const pause=part(ms,hit-148,hit-24);
     if(d<0&&pause){
       f.fillStyle='rgba(11,3,29,'+pause*.56+')';
       f.fillRect(0,0,1280,h);
       f.save();f.globalCompositeOperation='lighter';
       const path=u=>[1280*u,h*(.357+.335*(u-.5)*1280/720)];
       const point=part(ms,hit-90,hit+26);
       ribbon(f,path,0,point,10*k,ivory);
       star(f,...path(point),96*pause*k,gold);
       f.restore();
     }
   }else fields(f,s,ms,h,k);
   if(direct)f.restore();
   c.save();
   const entry=nine?out(part(ms,542,878)):out(part(ms,300,613));
   c.globalAlpha*=entry*(s.eclipse?1:1-part(ms,s.spec.ms-(nine?188:154),s.spec.ms));
   if(!direct){c.fillStyle='#090519';c.fillRect(0,0,1280,H)}
   if(H>h)portraitFrame(c,s,ms,h,top,H-top-h,hit);
   c.translate(0,top);
   c.beginPath();c.rect(0,0,1280,h);c.clip();
   if(nine&&d>=0)divide(c,f.canvas,h,d,k,s.eclipse);
   else if(!direct)c.drawImage(f.canvas,0,0,1280,h);
   for(const edge of [0,h]){
     const sign=edge===0?1:-1;
     const shade=c.createLinearGradient(0,edge,0,edge+sign*99*k);
     shade.addColorStop(0,'#07041de6');shade.addColorStop(1,'#09061f00');
     c.fillStyle=shade;c.fillRect(0,edge,1280,sign*99*k);
     stroke(c,0,edge+sign*6,1280,edge+sign*6,colors[form]||gold,1.5);
     stroke(c,0,edge+sign*10,1280,edge+sign*10,'#ffe7ab9a',.85);
   }
   if(nine)nineEmblems(c,s,ms,h,k);
   c.restore();
 }
 // A single immutable list of hits per enemy. Extra activations belong to
 // that enemy only and never shift another target's first impact.
 function scene(spec,body,foe,units,contacts,assets){
   const byUnit=new Map();
   for(const {i,time} of contacts){
     if(!byUnit.has(i))byUnit.set(i,[]);
     byUnit.get(i).push(time);
   }
   const groups=Array.from(byUnit,([i,hits])=>({unit:units.find(u=>u.i===i)||foe,hits}));
   return {spec,body,foe,groups,backdrop:spec.form>=0?assets(stages[spec.form]):null,
     ornament:ornaments[spec.form]?assets(ornaments[spec.form]):null,
     score:spec.form===4?nineScore(spec,groups):null,
     sheet:assets(spec.parry?parryFile:spec.charge?chargeFile:atlas),trail:spec.charge?null:assets(arc),idle:assets('yato/stance.webp'),
     guard:spec.charge?null:assets(chargeFile),
     portrait:spec.form>=0?assets(panel(spec.form)):null,storm:spec.form>=0?assets(storm):null};
 }
 function render(c,s,ms){
   if(ms<0||ms>=s.spec.ms)return;
   const {spec,body,foe}=s,{form}=spec,H=(c.canvas.fxHeight??c.canvas.height);
   s.stage=H<712?H/2:Math.min(H-356,Math.max(356,(body.y+foe.y)/2));
   c.save();c.lineJoin=c.lineCap='round';
   const fade=clamp((spec.ms-ms)/92);
   if(fade<1&&s.idle?.naturalWidth&&s.sheet?.naturalWidth){
     const w=body.size*864;
     c.save();c.globalAlpha*=1-fade;
     c.drawImage(s.idle,body.x-w*.31,body.y-w/1.5,w,w/1.5);
     c.restore();
   }
   c.globalAlpha*=fade;
   if(spec.parry){
     c.translate(body.x,body.y);c.scale(body.size,body.size);
     if(s.sheet?.naturalWidth)drawParry(c,s.sheet,ms);
     c.restore();return;
   }
   const shade=form<0?.12:.46;
   c.fillStyle='rgba(6,4,23,'+(shade*Math.min(1,ms/72,(spec.ms-ms)/235))+')';
   c.fillRect(0,0,1280,H);
   if(spec.charge){
     if(s.sheet?.naturalWidth)channel(c,s,ms);
     c.restore();return;
   }
   // If artwork is still decoding, keep the original live-field fallback.
   if(form>=0&&(form===4||fields)&&ms>(form===4?542:300)&&s.backdrop?.naturalWidth&&
      s.sheet?.naturalWidth&&s.groups.length&&s.groups.every(g=>g.cell?.img?.naturalWidth)){
     artBattle(c,s,ms);
     cutIn(c,s,ms);
     c.restore();return;
   }
   if(s.sheet?.naturalWidth)actor(c,s,ms);
   c.save();c.globalCompositeOperation='lighter';
   bridge(c,s,ms);
   targets(c,s,ms);
   c.restore();
   cutIn(c,s,ms);
   c.restore();
 }
 // Ownership matters if an ally is redrawn or a second action starts before
 // the previous canvas has received its final animation frame.
 const owners=new WeakMap();
 function live(spec,body,foe,units,contacts,selector,rareLayer){
   const state=scene(spec,body,foe,units,contacts,battleArt.texture||battleArt.image);
   if(spec.form>=0){
     state.reduced=window.matchMedia('(prefers-reduced-motion: reduce)').matches;
     for(const group of state.groups)group.cell=enemyCell(group.unit);
   }
   let holder;
   function release(){
     if(holder&&owners.get(holder)===state){
       delete holder.dataset.yaCut;owners.delete(holder);
     }
   }
   function bind(sprite){
     if(holder!==sprite){release();holder=sprite}
   }
   function paint(c,ms){
     if(ms>=spec.ms){release();return}
     if(!holder?.isConnected)bind(main.querySelector(selector+' .sprite'));
     if(!holder)return;
     if(state.sheet.naturalWidth){
       const pose=String(stance(spec,ms,body)[0]);
       if(holder.dataset.yaCut!==pose)holder.dataset.yaCut=pose;
       owners.set(holder,state);
     }
     if(spec.rare)rareLayer(c,ms/spec.ms);
     render(c,state,ms);
   }
   paint.cleanup=release;
   paint.bindSprite=bind;
   return paint;
 }
 // Stone positions are measured from the same 160-unit dial as yatoUI.dial.
 const gemAngle=(i,slot)=>(170+i*120+slot*40)*pi/180;
 function inlay(c,{x,y,r},{i,slot,at},ms){
   const t=ms-at;
   if(t< -106||t>=430)return;
   const a=gemAngle(i,slot),b=gemAngle(i,1),col=colors[i];
   const p=part(t,-106,0),v=part(t,0,430),s=out(v);
   const path=u=>[x+r*lerp(.51*cos(b),.85*cos(a),u),y+r*lerp(.51*sin(b),.85*sin(a),u)];
   const [gx,gy]=path(1);
   c.save();c.globalAlpha*=1-v*v;
   ribbon(c,path,part(t,0,112),p,.13*r,col);
   glow(c,...path(p),r*(.26+.38*(1-s)),col,.85);
   star(c,...path(p),r*(.11+.46*p*(1-s)),col,.25+s*.9);
   if(t>0){
     // Both branches hit the gilt ends of this one stone.
     for(const d of [-1,1]){
       const arc=u=>[x+.85*r*cos(a+d*.29*u),y+.85*r*sin(a+d*.29*u)];
       ribbon(c,arc,v,out(part(t,0,135)),r*.105,col,.96);
       star(c,...arc(out(part(t,0,135))),r*.18*(1-v),col);
     }
     ring(c,gx,gy,r*(.055+s*.44),col,r*.035*(1-v));
     for(let j=0;j<10;j++){
       const k=a+j*2.4+s*.63,d=r*s*(.33+(j*7%11)*.048);
       dust(c,i,gx+cos(k)*d,gy+sin(k)*d+v*v*r*.14,r*(j%3===0?.093:.052)*(1-v*.62),k+v*2,j%4?col:ivory);
     }
   }
   c.restore();
 }
 function gather(c,{x,y,r},ms){
   if(ms< -365||ms>695)return;
   c.save();
   if(ms<0){
     const u=part(ms,-365,0);
     for(let n=0;n<9;n++){
       const i=Math.floor(n/3),a=gemAngle(i,n%3),col=colors[i];
       const p=part(u,n%3*.061,1);
       const spiral=t=>{
         const d=r*(.85+.35*sin(pi*t))*(1-t**3),k=a+2.4*t*t;
         return [x+d*cos(k),y+d*sin(k)];
       };
       ribbon(c,spiral,Math.max(0,p-.49),p,.095*r,col,.91);
       glow(c,...spiral(p),.29*r,col,.75);
       star(c,...spiral(p),(.11+.11*p)*r,col,p);
     }
     glow(c,x,y,r*u,ivory,.84);
     ring(c,x,y,r*(1.47-u*.97),gold,r*.028*u);
     star(c,x,y,r*u*.76,gold,pi*u*.5);
   }else{
     const t=ms/695,p=out(t);
     c.globalAlpha*=1-t*t;
     for(let i=0;i<3;i++){
       const u=part(ms,i*42,675),d=r*(.21+out(u)*(2.19-i*.33));
       ring(c,x,y,d,colors[i],r*.058*(1-u));
       for(let j=0;j<3;j++){
         const a=gemAngle(i,j)+p*.84;
         const path=s=>[x+d*cos(a+s*.51),y+d*sin(a+s*.51)];
         ribbon(c,path,0,1,r*.12*(1-u),colors[i],.81);
         star(c,...path(1),r*.18*(1-u),colors[i],a);
       }
     }
     glow(c,x,y,r*2.4,gold,.82*(1-p));
     star(c,x,y,r*1.75*(1-p),ivory);
     for(let n=0;n<33;n++){
       const a=n*2.4,d=p*r*(.82+n%8*.31);
       dust(c,n%3,x+cos(a)*d,y+sin(a)*d,r*(.045+n%5*.026)*(1-t*.65),a+t*3,colors[n%3]);
     }
   }
   c.restore();
 }
 // Bind the trail to the current card, including split hands and co-op layouts.
 function receive(c,box,{x,y,r},i,ms){
   const max=i===4;
   if(ms<0||ms>830)return;
   const slot=main.querySelector('.hand .yaArt'+i);
   if(!slot)return;
   const b=slot.getBoundingClientRect(),w=b.width,h=b.height;
   const tx=b.left-box.left+w/2,ty=b.top-box.top;
   const p=out(part(ms,0,335)),v=part(ms,335,830),col=colors[i]||gold;
   c.save();
   for(let j=0;j<(i>=3?3:1);j++){
     const tint=colors[i]||colors[j],bend=(max?.17:.095)*box.height+(j-1)*r*.27;
     const curve=t=>[lerp(x,tx,t),lerp(y,ty,t)-bend*sin(t*pi)];
     ribbon(c,curve,part(ms,95,433),p,r*(max?.14:.093),tint,.87);
     if(ms<=376)star(c,...curve(p),r*(max?.35:.24),tint,j);
   }
   if(v>0){
     c.globalAlpha*=1-v*v;
     const q=out(part(v,0,.74));
     c.shadowColor=col;c.shadowBlur=.12*w;
     for(const k of [-1,1]){
       const left=tx+k*w*.5,u=ty+h*q;
       stroke(c,tx,ty,left,ty,ivory,2.2);
       stroke(c,left,ty,left,u,col,3.2);
       star(c,left,u,.18*w*(1-v),ivory);
       if(q===1)stroke(c,left,u,tx,u,gold,2);
     }
     c.shadowBlur=0;
     glow(c,tx,ty,w*.62,col,.9*(1-v));
     star(c,tx,ty,w*(max?.5:.34)*(1-v),col,.12);
   }
   c.restore();
 }
 // A short announcement above the play area. The full attack cut-in is
 // reserved for playing the card. The reveal only borrows its eye line.
 function inscription(c,x,y,size,title,detail,col){
   c.save();c.translate(x,y);c.textAlign='center';c.textBaseline='middle';
   c.lineJoin='round';c.shadowColor='#110316';c.shadowBlur=size*.16;c.shadowOffsetY=2;
   const family='px "Yu Mincho","Hiragino Mincho ProN",serif';
   c.font='bold '+Math.max(10,size*.37)+family;
   c.fillStyle=ivory;c.fillText(detail,0,-size*.67);
   const side=c.measureText(detail).width*.5+size*.29;
   for(const dir of [-1,1]){
     const a=dir*side,b=dir*(side+.93*size);
     stroke(c,a,-size*.67,b,-size*.67,col,1.2);
     star(c,a,-size*.67,size*.122,col);
   }
   c.font='900 '+size+family;
   const light=c.createLinearGradient(0,-size*.23,0,size*.84);
   light.addColorStop(0,'#fff9ce');light.addColorStop(.34,'#fffefe');
   light.addColorStop(.72,col);light.addColorStop(1,'#ffdc98');
   c.strokeStyle='#240e24';c.lineWidth=size*.083;c.strokeText(title,0,.27*size);
   c.fillStyle=light;c.fillText(title,0,.27*size);c.restore();
 }
 function notice(c,box,plan,names,ms){
   const max=!!plan.peak,t=ms-(plan.peak||plan.start),life=max?985:752;
   if(t<0||t>=life)return;
   const w=box.width,h=box.height,u=t/life;
   const enter=out(part(u,0,.145)),exit=part(u,.74,1)**2,open=enter-exit;
   const forms=plan.arts,col=colors[forms[0]]||gold;
   const portrait=max&&(battleArt.texture||battleArt.image)(panel(4));
   const hero=!!portrait?.naturalWidth;
   const tall=h>w,cy=h*(tall?.324:max?.313:.254);
   const title=max?names[4]:forms.map(i=>names[i]).join('　');
   const size=Math.min(w*(max?.057:tall?.056:.032),h*(max?.11:.065),w*.84/title.length);
   const bh=size*(max?1.36:1.23);
   const span=max?w*.5:Math.min(.45*w,Math.max(size*4.45,(title.length+3)*size*.5));
   const center=w*.5;
   c.save();c.translate(center,cy);
   c.globalAlpha*=Math.min(1,open*2.2);
   if(max){
     const grad=c.createLinearGradient(0,-bh*1.95,0,bh*1.95);
     grad.addColorStop(0,'#11052000');grad.addColorStop(.45,'#10031ab8');grad.addColorStop(1,'#11052000');
     c.fillStyle=grad;c.fillRect(-span,-bh*1.95,w,bh*3.9);
     const k=out(part(t,0,242));
     for(let i=0;i<3;i++){
       const path=p=>[w*(p-.5),w*(.5-p)*(.07+i*.056)+sin(p*pi)*bh*(i-1)*.78];
       ribbon(c,path,part(t,100,425),k,size*.34,colors[i],.96);
       if(k<1)star(c,...path(k),size*.58,colors[i]);
     }
   }
   const aperture=bh*open,slope=max?-.027:0;
   c.save();
   c.transform(1,slope,0,1,0,0);
   c.beginPath();c.rect(-span,-aperture,span*2,2*aperture);c.clip();
   c.transform(1,-slope,0,1,0,0);
   if(hero){
     const width=w*(.68+.052*out(u)),height=width*portrait.naturalHeight/portrait.naturalWidth;
     const left=-w*.235-width*.555,top=-.174*height;
     c.drawImage(portrait,left,top,width,height);
     for(const [a,b] of [[.42,.177],[.724,.153]]){
       const x=left+a*width,y=top+b*height;
       glow(c,x,y,size*.52,gold,.32);
       star(c,x,y,size*(.18+.34*sin(pi*part(u,.066,.64))),ivory,-.14);
     }
   }
   const ink=c.createLinearGradient(-span,0,span,0);
   if(max){
     ink.addColorStop(0,hero?'#1b083851':'#32133d');ink.addColorStop(.337,hero?'#1b083800':'#150b21');
     ink.addColorStop(.55,'#1b082aef');ink.addColorStop(.79,'#320c2e');ink.addColorStop(1,'#170a22f6');
   }else{
     ink.addColorStop(0,'#19071c00');ink.addColorStop(.24,'#13071cf5');
     ink.addColorStop(.76,'#13071cf5');ink.addColorStop(1,'#19071c00');
   }
   c.fillStyle=ink;c.fillRect(-span,-bh*1.45,span*2,bh*2.9);
   const tx=max&&hero?w*.242:0;
   for(let i=0;i<(max?46:18);i++){
     const k=max?i%3:forms[0]%3,dx=span*(2*((i*.618+u*.35)%1)-1);
     const dy=bh*(2*((i*.417+u*.53)%1)-1);
     if(Math.abs(dx-tx)<size*title.length*.49&&Math.abs(dy)<size*.85)continue;
     dust(c,k,dx,dy,size*(.055+(i%5)*.025),i+4*u,colors[k]);
   }
   const shift=size*(1-out(part(u,.02,.32)))*.91;
   inscription(c,tx+shift,0,size,title,max?'終ノ太刀　発動可能':'奥 義 生 成',max?gold:col);
   c.restore();
   for(const d of [-1,1]){
     const y=d*aperture,extent=span*out(part(u,0,.12)),edge=max?gold:col;
     const line=c.createLinearGradient(-span,0,span,0);
     for(const [stop,color] of [[0,edge+'00'],[.22,edge],[.5,ivory],[.78,edge],[1,edge+'00']])line.addColorStop(stop,color);
     stroke(c,-extent,y-slope*extent,extent,y+slope*extent,line,max?3:2);
     stroke(c,-extent,y-slope*extent+d*5,extent,y+slope*extent+d*5,line,1);
     const x=d*span*(2*u-1);
     star(c,x,y+x*slope,size*.45,edge,u*.5);
   }
   if(max){
     for(let n=0;n<49;n++){
       const x=w*((n*.613+u*.19)%1-.5);
       const y=(n%2?1:-1)*(bh+.7*bh*((n*.831+u*.71)%1))+slope*x;
       dust(c,n%3,x,y,size*(.04+n%4*.035),n+3.5*u,n%4?colors[n%3]:ivory);
     }
   }
   c.restore();
 }
 function resonate(plan,names){
   const layer=document.getElementById('effects');
   const gauge=main.querySelector('.yaGauge>:is(svg,.yaDial)');
   if(!layer||!gauge)return;
   const full=plan.arts.length>0,box=main.getBoundingClientRect();
   const anchor=gauge.getBoundingClientRect(),r=anchor.width/2;
   if(!r||!box.width||!box.height)return;
   const x=anchor.left+r-box.left,y=anchor.top+r-box.top;
   // A fill by itself only needs the small area around the rim.
   const left=full?0:x-2*r,top=full?0:y-2*r;
   const width=full?box.width:r*4,height=full?box.height:r*4;
   const scale=Math.min(battleArt.overlayScale(width,height),1600/height);
   const canvas=document.createElement('canvas');
   canvas.width=Math.ceil(width*scale);canvas.height=Math.ceil(height*scale);
   canvas.dataset.yaGain=plan.peak?'nine':full?'art':'mark';
   canvas.style.cssText='position:fixed;pointer-events:none;z-index:15;left:'+(box.left+left)+'px;top:'+(box.top+top)+'px;width:'+width+'px;height:'+height+'px';
   canvas.setAttribute('aria-hidden','true');
   const c=canvas.getContext('2d');
   if(!c)return;
   c.scale(scale,scale);c.translate(-left,-top);
   const start=performance.now(),speed=effectSpeed(),origin={x,y,r};
   const end=plan.peak?plan.peak+985:full?plan.start+965:plan.marks.at(-1).at+430;
   layer.append(canvas);
   function paint(){
     const ms=(performance.now()-start)*speed;
     if(!motion||ms>=end||!canvas.isConnected||!game?.yato||game.phase!=='battle'||
        game.floor!==plan.after.floor||game.turn!==plan.after.turn||!main.querySelector('.yaGauge')){
       canvas.remove();return;
     }
     c.clearRect(left,top,width,height);
     c.save();c.globalCompositeOperation='lighter';
     for(const m of plan.marks)inlay(c,origin,m,ms);
     if(plan.peak)gather(c,origin,ms-plan.peak);
     if(full)plan.arts.forEach((i,j)=>receive(c,box,origin,i,ms-(i===4?plan.peak:plan.start+j*43)));
     c.restore();
     if(full)notice(c,box,plan,names,ms);
     requestAnimationFrame(paint);
   }
   paint();
 }
 // Both styles share line painting and snapshots of real combatants.
 // For the confrontation with Kosuke, retime the battle choreography at
 // each contact. There is no live battle state, target DOM or damage event.
 const endingFiles=[atlas,chargeFile,storm,stages[4],panel(4)];
 function ending(art,clock,hits){
   const spec={...arts[4],title:'終ノ太刀・九重雪月花'};
   const cell={img:art.boss,size:'300% 200%',x:0,y:0,reverse:false};
   const groups=[{hits:spec.beats,cell}];
   const s={spec,stage:360,eclipse:true,groups,score:nineScore(spec,groups),sheet:art[atlas],
     guard:art[chargeFile],storm:art[storm],backdrop:art[stages[4]],portrait:art[panel(4)]};
   const contacts=clock.attacks.map(t=>Math.round((t-clock.start)*1000));
   const actual=[0,1030,1500,...contacts,4810,5160,5580];
   const battle=[0,600,885,...spec.beats,2320,2402,spec.ms];
   const length=Math.round((clock.reply-clock.start)*1000);
   let c;
   function ready(){return art.boss.naturalWidth&&endingFiles.every(file=>art[file]?.naturalWidth)}
   function draw(ctx,ms,narrow,stage){
     if(!c){
       cell.ratio=art.boss.naturalWidth*2/(art.boss.naturalHeight*3);
       const plane=document.createElement('canvas');
       plane.width=1280;plane.height=720;
       c=plane.getContext('2d',{willReadFrequently:true});
       c.lineJoin=c.lineCap='round';
     }
     const i=actual.findIndex(t=>t>ms);
     const at=i<0?spec.ms:lerp(battle[i-1],battle[i],part(ms,actual[i-1],actual[i]));
     if(at<878||ms>=4900)stage();
     c.clearRect(0,0,1280,720);
     if(at>=542&&at<spec.ms)artBattle(c,s,at);
     if(at<885)cutIn(c,s,at);
     // The last incision becomes the transition itself. Reveal the original
     // stage between the two edges, without cross-fading duplicate figures.
     if(ms>=4900&&ms<5580){
       const u=part(ms,4900,5580),gap=676*u*u*(3-2*u);
       c.save();c.translate(640,720*.357);c.rotate(Math.atan(.335));
       c.clearRect(-910,-gap,1820,2*gap);
       c.globalCompositeOperation='lighter';
       for(const side of [-1,1]){
         const col=side<0?ice:pink,y=side*gap;
         const light=c.createLinearGradient(0,y-49,0,y+49);
         light.addColorStop(0,col+'00');light.addColorStop(.5,col+'bc');light.addColorStop(1,col+'00');
         c.fillStyle=light;c.fillRect(-910,y-49,1820,98);
         stroke(c,-910,y,910,y,ivory,3);
         for(let j=0;j<19;j++){
           const x=(j*199+side*410*u+1800)%1620-810;
           star(c,x,y,(4+j%7*3)*sin(pi*u),col,.3);
           dust(c,j%3,x+13,y-side*gap*(.05+.045*(j%7)),(5+j%6)*sin(pi*u),u*6+j,colors[j%3]);
         }
       }
       c.restore();
     }
     // Each individual number rides above the impact. The total stays in
     // the separate HUD, including the short silence before the last cut.
     for(let j=0;j<contacts.length;j++){
       const age=ms-contacts[j],last=j===contacts.length-1;
       if(age<0||age>(last?960:322))continue;
       const f=part(age,0,last?960:322),shade=colors[Math.floor(j/3)];
       const size=(last?95:60)*(1+.35*(1-out(part(age,0,135))));
       c.save();c.translate(last?963:965+(j%2?62:-41),192-out(f)*(last?72:77));
       c.globalAlpha=1-part(f,.61,1);c.rotate(-.08);
       c.font='italic 900 '+size+'px Georgia,serif';c.textAlign='center';
       c.lineWidth=last?10:7;c.strokeStyle='#150926';
       c.shadowColor=shade;c.shadowBlur=last?22:9;
       c.strokeText(hits[j],0,0);c.fillStyle=last?ivory:shade;c.fillText(hits[j],0,0);
       if(last)star(c,-c.measureText(hits[j]).width/2-9,-48,43*(1-f),gold,f);
       c.restore();
     }
     // The severed lake gives way to the eclipse. Nine fragments of the
     // three seals scatter from Kosuke as his gravity field closes again.
     if(ms>5050){
       const u=part(ms,5050,length),x=narrow?890:956,y=381;
       c.save();c.globalCompositeOperation='lighter';
       c.globalAlpha=Math.min(1,u*5,(1-u)*3);
       for(let j=0;j<9;j++){
         const col=colors[Math.floor(j/3)],a=j*tau/9+.65*u;
         const r=122+88*(1-u)**2;
         const curve=v=>[x+cos(a+v*.59)*r*.78,y+sin(a+v*.59)*r*1.4];
         ribbon(c,curve,0,1,8*(1-u),col,.9);
         star(c,...curve(0),28*(1-u),col,a);
       }
       for(let j=0;j<63;j++){
         const k=j%3,a=j*2.4+u*.34,r=(126+j%11*46)*out(u);
         dust(c,k,x+r*1.32*cos(a),y+r*sin(a)+84*u*u,(5+j%8)*(1-u*.65),a+u*4,colors[k]);
       }
       glow(c,x,y,278,gold,.46*(1-u));c.restore();
     }
     ctx.save();ctx.setTransform(ctx.canvas.width/1280,0,0,ctx.canvas.height/720,0,0);
     ctx.drawImage(c.canvas,0,0);ctx.restore();
   }
   return {ready,draw};
 }
 const ink={makeBrushes,glow,stroke,star,ring,ribbon,impactLine,inscription,enemyCell,opponent};
 return {endingFiles,ending,ink,nineScore,resonate,forms,arts,charges,parry,drawParry,guard,stopGuard,files,groups,select,impact,origin,scene,drawPose,render,stance,live};
})();

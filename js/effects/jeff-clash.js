'use strict';
const jeffClash=(()=>{
 const beats=[1040,1610,2180,2670,3010,3320,3670,4170,4540,4890,5260,6500];
 const art={};
 function preload(){
  for(const id of ['city','kuon1','mega-poses','13-hades','03-athena','blade-lock']){
   if(art[id])continue;
   art[id]=battleArt.image((id==='city'?'':'jeff/')+id+'.png');
  }
 }
 const clamp=x=>Math.min(1,Math.max(0,x));
 const ready=img=>img.complete&&img.naturalWidth;
 const blue='#359aff',red='#ff174e';
 function start(root){
  const battle=root.querySelector('.battle');
  if(!battle||root.querySelector('.jfClash'))return;
  preload();
  const layer=document.createElement('div');
  layer.className='jfClash';
  layer.innerHTML='<canvas width="1280" height="720" aria-hidden="true"></canvas><button type="button">スキップ　»</button>';
  const canvas=layer.querySelector('canvas');
  // Keep choreography in 1280×720 coordinates. Phones can composite the
  // same 16:9 shot using half the pixels, matching the compact cut-in.
  if(root.clientWidth<=700){canvas.width=896;canvas.height=504}
  const c=canvas.getContext('2d');
  if(!c)return;
  c.scale(canvas.width/1280,canvas.height/720);
  const choice=battle.querySelector('.jfChoice'),skip=layer.querySelector('button');
  const speed=effectSpeed();
  let frame,startTime,next=0,lastTime=0,closed=false;
  battle.inert=true;
  if(choice)choice.style.visibility='hidden';
  root.append(layer);
  function finish(){
   if(closed)return;
   closed=true;
   cancelAnimationFrame(frame);
   layer.remove();
   if(choice)choice.style.visibility='';
   battle.inert=false;
  }
  skip.onclick=e=>{e.stopPropagation();finish();gameAudio.stopEffects()};
  function glow(x,y,r,color){
   const g=c.createRadialGradient(x,y,0,x,y,r);
   g.addColorStop(0,color);g.addColorStop(1,color+'00');
   c.fillStyle=g;c.fillRect(x-r,y-r,r*2,r*2);
  }
  function line(x,y,u,v,color,width){
   c.beginPath();c.moveTo(x,y);c.lineTo(u,v);c.strokeStyle=color;c.lineWidth=width;c.stroke();
  }
  function arc(x,y,u,v,color,t){
   c.beginPath();c.moveTo(x,y);
   for(let i=1;i<14;i++){
    const a=i/14,k=Math.sin(i*i*35+Math.floor(t/72)*17)*Math.sin(a*Math.PI);
    c.lineTo(x+(u-x)*a+19*k,y+(v-y)*a+32*k);
   }
   c.lineTo(u,v);c.lineWidth=7;c.strokeStyle=color;c.stroke();
   c.lineWidth=2;c.strokeStyle='#eeffff';c.stroke();
  }
  function impact(x,y,age,index,locked){
   const power=locked?1-clamp(age/1100)*.4:1-clamp(age/290);
   if(power<=0)return;
   c.save();c.globalCompositeOperation='lighter';
   glow(x,y,165*power,'#ff8727');glow(x,y,75*power,'#fff9ce');
   c.globalAlpha=power;
   for(let i=0;i<(locked?116:46);i++){
    const angle=i*2.4+index*1.8;
    const p=locked?((age+i*73)%420)/420:clamp(age/340);
    const dist=12+p*(90+i*47%290);
    const dx=Math.cos(angle),dy=Math.sin(angle)*.84;
    const u=x+dx*dist,v=y+dy*dist+80*p*p;
    line(u,v,u-dx*32*(1-p),v-dy*32*(1-p),i%3?'#ffb039':'#fff9e2',1+i%3);
   }
   if(!locked){
    c.translate(x,y);c.rotate((index%2?1:-1)*.62);
    for(const a of [-1,1]){
     line(-320*power,0,320*power,0,a<0?blue:red,13*power);
     line(-320*power,0,320*power,0,'white',4*power);c.rotate(1.8);
    }
   }
   c.restore();
  }
  function fighter(jeff,x,y,dir,pose,angle){
   const img=jeff?art['mega-poses']:art.kuon1;
   if(!ready(img))return;
   c.save();c.translate(x,y);c.scale(jeff?-dir:dir,1);c.rotate(angle);
   const w=jeff?244:382,cols=jeff?2:3;
   const sw=img.naturalWidth/cols,sh=img.naturalHeight/2;
   c.drawImage(img,pose%cols*sw,Math.floor(pose/cols)*sh,sw,sh,-w/2,-182,w,jeff?366:382);
   c.restore();
  }
  function arena(t,i,age){
   const nextHit=beats[i+1]??9000,until=nextHit-t;
   const recoil=clamp((age-46)/175),dash=clamp(1-until/185);
   const blast=clamp((t-7500)/400);
   const reach=t>=7500?(1-blast)**3:Math.max(1-recoil,dash*dash);
   const attack=dash>0?i+1:i;
   const crossing=i>=3&&i<=6;
   const pass=crossing?clamp((age-45)/134):0;
   const dir=(i>=4&&i<=6&&i%2===0?-1:1)*(pass>.5?-1:1);
   const mid=640+(t>=7500?0:Math.sin(attack*2.7)*90*reach);
   const gap=390-207*reach;
   const offset=crossing?Math.abs(183*(1-pass)-gap*pass):gap;
   const leap=t>5480&&t<6500?Math.sin(clamp((t-5550)/1100)*Math.PI)*122:Math.sin(pass*Math.PI)*96;
   const j=mid-offset*dir,k=mid+offset*dir;
   const guard=attack>=7&&attack<=10&&t<5500;
   if(ready(art.city))c.drawImage(art.city,-512,0,2304,768);
   c.fillStyle='rgba(3,5,25,.64)';c.fillRect(-400,-200,2080,1120);
   for(const [x,color,side] of [[j,blue,dir],[k,red,-dir]]){
    const a=x===j?leap:0;
    c.save();c.globalCompositeOperation='lighter';c.globalAlpha=.67;
    glow(x,370-a,250,color);
    for(let n=0;n<3;n++)arc(x,505-a,x-side*(140+n*64),130+n*113-a,color,t+n*70);
    c.restore();
    c.fillStyle='#0009';c.beginPath();c.ellipse(x,548,135,15,0,0,7);c.fill();
   }
   const jp=guard?2:reach>.28||leap?1:0,kp=reach>.28?(attack%2?3:1):leap?4:0;
   if(reach>.1){
    for(let n=3;n>0;n--){
     c.globalAlpha=.12*(4-n);
     fighter(true,j-dir*n*48,365-leap,dir,jp,-.13);
     fighter(false,k+dir*n*48,365,dir,kp,0);
    }
    c.globalAlpha=1;
   }
   fighter(true,j,365-leap,dir,jp,-.12*reach-leap*.002);
   fighter(false,k,365,dir,kp,0);
   const weapon=art[guard?'03-athena':'13-hades'];
   if(ready(weapon)){
    c.save();c.translate(j+dir*101,330-leap);
    if(guard)c.drawImage(weapon,-80,-86,160,162);
    else{
     c.rotate(dir*(.35+reach*(attack%2?1.45:1.06)+leap*.006));
     c.filter='hue-rotate(205deg)';c.drawImage(weapon,-98,-145,196,294);
    }
    c.restore();
   }
   if(i>=0&&i<11)impact(640+Math.sin(i*2.7)*90,318,age,i,false);
  }
  function draw(t){
   while(next<beats.length&&t>=beats[next]){
    gameAudio.play('blade');
    next++;
   }
   const i=next-1,age=i<0?10000:t-beats[i];
   const lock=t>=6500&&t<7500&&ready(art['blade-lock']);
   const shake=lock?2+age*.006:8*(1-clamp(age/160));
   const zoom=lock?1.03+.19*clamp(age/960):1.03+.13*clamp(t/980)-.12*clamp((t-7500)/500);
   c.fillStyle='#05071b';c.fillRect(0,0,1280,720);
   c.save();c.translate(640+shake*Math.sin(t*.14),360+shake*Math.cos(t*.19));
   c.scale(zoom,zoom);c.translate(-640,-360);
   if(lock){
    c.drawImage(art['blade-lock'],0,0,1280,720);
    impact(640,310,age,i,true);
   }else arena(t,i,age);
   c.restore();
   if(t>=7500){
    const p=(t-7500)/500;
    c.strokeStyle='#dbfaff';c.lineWidth=28*(1-p);c.beginPath();c.arc(640,310,920*Math.sqrt(p),0,7);c.stroke();
    c.fillStyle='rgba(227,247,255,'+(1-clamp(p*2.6))+')';c.fillRect(0,0,1280,720);
   }
   canvas.style.opacity=String(clamp((8000-t)/260));
  }
  function tick(now){
   if(!layer.isConnected||!motion)return finish();
   startTime??=now;
   // Pause the choreography across stalled frames so separate hits never play together.
   if(lastTime)startTime+=Math.max(0,now-lastTime-120/speed);
   lastTime=now;
   const t=(now-startTime)*speed;
   if(t>=8000)return finish();
   try{draw(t)}catch(error){finish();throw error}
   frame=requestAnimationFrame(tick);
  }
  frame=requestAnimationFrame(tick);
 }
 return {start,preload};
})();

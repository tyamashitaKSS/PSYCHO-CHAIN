'use strict';
// Shared optics for the two spears. All coordinates are in a 1280-wide stage.
// Time and particle seeds are local to a shot. Never sample the run's RNG.
const jeffArt=(()=>{
 const {sin,cos,PI,abs}=Math,TAU=PI*2;
 const clamp=v=>Math.max(0,Math.min(1,v)),part=(t,a,b)=>clamp((t-a)/(b-a));
 const out=p=>1-(1-p)**3,mix=(a,b,p)=>a+(b-a)*p;
 const envelope=(t,start,peak,hold,end)=>part(t,start,peak)*part(t,end,hold);
 const ready=img=>img?.complete&&img.naturalWidth>0;
 const path=id=>'jeff/'+id+'.png';
 const load=names=>Object.fromEntries(names.map(id=>[id,(battleArt.texture||battleArt.image)(path(id))]));
 const weapons='01-zeus 02-hera 03-athena 04-apollo 05-aphrodite 06-ares 07-artemis 08-dionysus 09-hephaestus 10-hermes 11-poseidon 12-hestia 13-hades'.split(' ');
 const blue='#297aff',sky='#81ecff',gold='#ffcf61',ivory='#fffbe8',red='#ff1646',rose='#ff8695';
 function rect(c,x,y,w,h,ink,a=1){
  if(a<=0)return;
  const alpha=c.globalAlpha;c.globalAlpha*=clamp(a);c.fillStyle=ink;c.fillRect(x,y,w,h);c.globalAlpha=alpha;
 }
 function cover(c,img,x,y,w,h,ax=.5,ay=.5){
  if(!ready(img)||w<=0||h<=0)return;
  const u=Math.max(w/img.naturalWidth,h/img.naturalHeight),sw=w/u,sh=h/u;
  c.drawImage(img,(img.naturalWidth-sw)*ax,(img.naturalHeight-sh)*ay,sw,sh,x,y,w,h);
 }
 function prop(c,img,x,y,size,angle=0,a=1){
  if(!ready(img)||a<=0||size<=0)return;
  const s=size/Math.max(img.naturalWidth,img.naturalHeight);
  c.save();c.globalAlpha*=clamp(a);c.translate(x,y);c.rotate(angle);c.scale(s,s);
  c.drawImage(img,-img.naturalWidth/2,-img.naturalHeight/2);c.restore();
 }
 function line(c,x,y,u,v,ink,w=1){
  if(w<=0)return;
  c.beginPath();c.moveTo(x,y);c.lineTo(u,v);c.lineWidth=w;c.strokeStyle=ink;c.stroke();
 }
 function ring(c,x,y,r,aspect,ink,width=2,angle=0,start=0,end=TAU){
  if(r<=0||width<=0)return;
  c.beginPath();c.ellipse(x,y,r,r*aspect,angle,start,end);c.lineWidth=width;c.strokeStyle=ink;c.stroke();
 }
 // Soft lights are reused, including on the compact canvas. The white cores
 // and hard edges are drawn separately so the bolt stays legible on white.
 const lights=new Map();
 function glow(c,x,y,r,ink,a=1,aspect=1){
  if(r<.25||a<=0)return;
  let stamp=lights.get(ink);
  if(!stamp){
   stamp=document.createElement('canvas');stamp.width=stamp.height=192;
   const d=stamp.getContext('2d');if(!d)return;
   const g=d.createRadialGradient(96,96,0,96,96,96);
   g.addColorStop(0,ink);g.addColorStop(.26,ink+'8c');g.addColorStop(.56,ink+'36');g.addColorStop(1,ink+'00');
   d.fillStyle=g;d.fillRect(0,0,192,192);
   if(lights.size<40)lights.set(ink,stamp);
  }
  const alpha=c.globalAlpha;c.globalAlpha*=clamp(a);
  c.drawImage(stamp,x-r,y-r*aspect,2*r,2*r*aspect);c.globalAlpha=alpha;
 }
 // A tapered sliver is also the bright inner edge of a cutting trail.
 function glint(c,x,y,len,width,angle,ink,a=1){
  if(len<=0||width<=0||a<=0)return;
  c.save();c.globalAlpha*=clamp(a);c.translate(x,y);c.rotate(angle);
  c.fillStyle=ink;c.beginPath();c.moveTo(-len,0);c.lineTo(-.13*len,-width*.35);
  c.lineTo(0,-width);c.lineTo(.13*len,-width*.35);c.lineTo(len,0);
  c.lineTo(.1*len,width*.35);c.lineTo(0,width);c.lineTo(-.1*len,width*.35);c.fill();c.restore();
 }
 function star(c,x,y,r,ink,a=1,angle=0){
  if(r<=0||a<=0)return;
  c.save();c.globalAlpha*=clamp(a);c.globalCompositeOperation='lighter';
  glow(c,x,y,r*.86,ink,.9);
  glint(c,x,y,r*1.56,.063*r,angle,ink);
  glint(c,x,y,r*.76,.066*r,angle+PI/2,ink);
  glint(c,x,y,r,.044*r,angle,ivory);
  glint(c,x,y,r*.65,.05*r,angle+PI/2,'#ffffff');
  glow(c,x,y,.31*r,ivory);c.restore();
 }
 function arc(c,x,y,u,v,w,seed,ink=blue,a=1,rough=.118){
  if(a<=0||w<=0)return;
  const dx=u-x,dy=v-y,len=Math.hypot(dx,dy);
  if(len<1)return;
  let n=seed*6301+971;
  const rand=()=>((n=Math.imul(n,1664525)+1013904223|0)/2147483648);
  const forks=[];
  function split(x0,y0,x1,y1,span,depth,branch){
   if(!depth){c.lineTo(x1,y1);return}
   const k=.5+rand()*.115,m=mix(x0,x1,k)+rand()*span*.36,l=mix(y0,y1,k)+rand()*span;
   split(x0,y0,m,l,span*.56,depth-1,branch);
   if(branch&&depth===3)forks.push([m,l]);
   split(m,l,x1,y1,span*.56,depth-1,branch);
  }
  c.save();c.translate(x,y);c.rotate(Math.atan2(dy,dx));c.lineJoin='round';
  const alpha=c.globalAlpha*clamp(a);
  c.beginPath();c.moveTo(0,0);split(0,0,len,0,len*rough,len>330?6:len>110?5:4,w>1.55);
  function stroke(width,col,amt){
   c.lineWidth=width;c.strokeStyle=col;c.globalAlpha=alpha*amt;c.stroke();
  }
  if(w>2)stroke(w*7,ink,.13);
  stroke(w*3,ink,.55);stroke(w*1.63,ink,.98);stroke(w,'#f1fcff',.97);
  if(forks.length){
   c.beginPath();
   for(const [x,y] of forks){
    const branch=Math.min(len*(.21+rand()*.14),len-x);
    c.moveTo(x,y);split(x,y,x+branch,y+rand()*len*.32,len*.042,3,false);
   }
   stroke(Math.min(6,w*1.2),ink,.55);stroke(Math.min(2,w*.5),ivory,.86);
  }
  c.restore();
 }
 // Draw a curved trail from the oldest to the newest point of the swing.
 function sweep(c,x,y,r,aspect,angle,start,span,width,ink,a=1){
  if(width<=0||r<=0||a<=0||!span)return;
  c.save();c.translate(x,y);c.rotate(angle);c.scale(1,aspect);
  const alpha=c.globalAlpha*clamp(a),steps=26;
  function edge(offset,w,color,opacity){
   c.globalAlpha=alpha*opacity;c.beginPath();
   for(let i=0;i<=steps;i++){
    const p=i/steps,t=start+span*p,d=r+offset+w*sin(PI*p)*p;
    c.lineTo(cos(t)*d,sin(t)*d);
   }
   for(let i=steps;i>=0;i--){
    const p=i/steps,t=start+span*p,d=r+offset-w*sin(PI*p)*p*.54;
    c.lineTo(cos(t)*d,sin(t)*d);
   }
   c.closePath();c.fillStyle=color;c.fill();
  }
  edge(0,width*2.8,ink,.27);edge(-width*.98,width*.21,ink,.86);
  edge(width*1.28,width*.14,ink,.7);edge(0,width,ink,1);edge(width*.19,width*.32,ivory,1);
  c.restore();
 }
 function sparks(c,x,y,p,r,ink,count=24,seed=0,gravity=.34){
  if(p<0||p>=1)return;
  c.save();c.globalAlpha*=1-p*p;c.translate(x,y);
  // Ballistic fragments start fast and fall back through the plane of contact.
  for(let j=0;j<count;j++){
   const a=2.39996*j+seed,v=.28+(j*37%67)/83,k=(1-(1-p)**1.7)*v;
   const dx=cos(a)*r,dy=sin(a)*r*.8,drop=p*p*r*gravity,len=(1-p)*(.022+(j*23%19)/175);
   const px=dx*k,py=dy*k+drop;
   line(c,px,py,px-dx*len,py-(dy+drop*2)*len,j%4?ink:ivory,1+j%3);
  }
  c.restore();
 }
 function shock(c,x,y,p,r,ink,aspect=.32){
  if(p<0||p>=1)return;
  c.save();c.globalAlpha*=1-p;c.globalCompositeOperation='lighter';
  const radius=r*(.04+.96*out(p));
  ring(c,x,y,radius,aspect,ink,8*(1-p));ring(c,x,y,radius,aspect,ivory,2.2*(1-p));
  ring(c,x,y,radius*1.085,aspect,ink,1.2*(1-p));
  sweep(c,x,y,radius*.9,aspect,0,p*6,-4,13,ink,.9);
  c.restore();
 }
 function burst(c,x,y,age,size,ink,seed=0){
  if(age<0||age>380)return;
  const p=age/380,h=1-clamp(age/212);
  c.save();c.globalCompositeOperation='lighter';
  glow(c,x,y,size*1.32,ink,1-p);
  star(c,x,y,size*(.46+.36*h),ink,h,seed*.47);
  sparks(c,x,y,p,size*1.72,ink,Math.min(56,Math.ceil(size*.34)),seed);
  c.restore();
 }
 function rush(c,x,y,p,ink,seed=0){
  if(p<0||p>1)return;
  c.save();c.globalAlpha*=sin(PI*p)*.52;
  c.translate(x,y);c.strokeStyle=ink;
  for(let j=0;j<50;j++){
   const a=2.4*j+seed,dx=cos(a),dy=sin(a)*.76,d=140+(j*131%310)+p*p*420;
   line(c,dx*d,dy*d,dx*(d+120+j%8*69),dy*(d+120+j%8*69),j%4?ink:ivory,1+j%4);
  }
  c.restore();
 }
 // Signatures use actual Japanese glyphs, drawn independently of the paintings.
 function title(c,x,y,name,caption,width,size,ink=gold){
  c.save();c.translate(x,y);c.textAlign='center';c.lineJoin='round';c.textBaseline='middle';
  const shade=c.createLinearGradient(0,-size*.47,0,size*.5);
  shade.addColorStop(0,'#fff4c2');shade.addColorStop(.34,'#ffffff');shade.addColorStop(.68,ivory);shade.addColorStop(1,ink);
  c.shadowColor='#040623';c.shadowBlur=12;c.shadowOffsetY=4;
  c.font='900 '+size+'px "Yu Mincho","Hiragino Mincho ProN","Noto Serif JP",serif';
  c.fillStyle=shade;c.lineWidth=size*.105;c.strokeStyle='#080819';
  c.strokeText(name,0,0,width);c.fillText(name,0,0,width);
  const span=Math.min(width,c.measureText(name).width)*.54;
  c.shadowOffsetY=0;c.shadowBlur=0;
  glint(c,0,-size*.67,span,2.7,0,ink);
  glint(c,0,size*.67,span,2.7,0,ink);
  for(const s of [-1,1])star(c,s*span*.91,-size*.67,13,ink);
  if(caption){
   c.font='800 '+Math.max(23,size*.41)+'px "Yu Gothic","Hiragino Sans",sans-serif';
   c.fillStyle=ivory;c.lineWidth=5;c.strokeText(caption,0,-size*1.04,width);c.fillText(caption,0,-size*1.04,width);
  }
  c.restore();
 }
 // HUD-independent frame for both kinds of cut-in. Even on tall screens
 // preserve the illustration's aspect and keep it over the combatants.
 function panel(c,img,y,p,ink,paint,tilt=-1){
  if(p<=0)return;
  const height=360*p,skew=tilt*65*(1-p);
  c.save();c.translate(0,y);
  c.beginPath();c.moveTo(0,-height-skew);c.lineTo(1280,-height+skew);
  c.lineTo(1280,height+skew);c.lineTo(0,height-skew);c.closePath();c.clip();
  rect(c,0,-430,1280,860,'#040820');
  cover(c,img,0,-360,1280,720);
  paint?.(c);
  c.restore();
  for(const s of [-1,1]){
   line(c,0,y+s*height-skew,1280,y+s*height+skew,ink,3);
   line(c,0,y+s*(height-7)-skew,1280,y+s*(height-7)+skew,ivory,1);
  }
 }
 function point(el,box){
  const r=el.getBoundingClientRect(),scale=1280/box.width;
  return {x:(r.left+r.width/2-box.left)*scale,y:(r.top+r.height*.5-box.top)*scale,h:r.height*scale};
 }
 // A live layer is parented to the same battle as its input sprites.
 function layer(host,cls){
  const box=host.getBoundingClientRect();
  if(!box.width||!box.height)return;
  const canvas=document.createElement('canvas'),c=canvas.getContext('2d');
  if(!c)return;
  const h=Math.round(box.height*1280/box.width);
  const scale=battleArt.sizeEffect(canvas,box,h);
  canvas.className='jfLayer '+cls;canvas.setAttribute('aria-hidden','true');
  c.scale(scale,scale);host.append(canvas);
  return {box,canvas,c,h};
 }
 return {TAU,clamp,part,out,mix,envelope,ready,load,path,weapons,blue,sky,gold,ivory,red,rose,
  rect,cover,prop,line,ring,glow,glint,star,arc,sweep,sparks,shock,burst,rush,title,panel,point,layer};
})();

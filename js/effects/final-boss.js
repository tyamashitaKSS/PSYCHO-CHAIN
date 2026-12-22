'use strict';
// The action carries its original form even when a counter transforms the boss.
const finalBossFX=(()=>{
 const forms={
   50:[['beam','#ff8038'],['beam','#ff326f']],
   51:[['slash','#ffcf55'],['slash','#ff405c']],
   52:[['shock','#6edbff'],['beam','#20ffd6'],['slash','#bc78ff'],['shock','#ff3569']],
   53:[['beam','#ffda65'],['beam','#4deaff'],['beam','#ff6836']]
 };
 // Scene names are separate from the localized labels used by the phase band.
 const scenes=new Map(Object.entries({
   日没宣言:'sunset',永久夜:'night',黄昏の審判:'eclipse',
   判決執行:'sentence',最終判決:'swords',
   大攻撃:'reactor',同期演算:'sync',次元崩壊:'rift',存在消滅:'void',
   無限終焉:'heart',再起動の衝撃:'restart',
   神罰:'pillar',天地創造:'creation',終末演算:'matrix',終焉の光:'nova',世界消滅:'collapse'
 }));
 const tau=Math.PI*2,clamp=v=>Math.min(1,Math.max(0,v));
 function cast(stage,info,sprite,streams,group,hits){
   if(!motion||!info)return;
   const {form,name}=info,profile=forms[stage]?.[form-1],scene=scenes.get(name);
   if(!profile||(!hits&&scene!=='sunset'&&scene!=='night'))return;
   const [style,ink]=profile,white='#fffde9',dark='#080520';
   const box=main.getBoundingClientRect();
   if(!box.width||!box.height)return;
   const scale=1280/box.width;
   function center(el){
     const r=el.getBoundingClientRect();
     return [(r.left+r.width*.5-box.left)*scale,(r.top+r.height*.47-box.top)*scale];
   }
   const [sx,sy]=center(sprite);
   const targets=streams.flatMap((s,j)=>{
     const el=s.root?.querySelector('.sprite');
     return el&&(!hits||group[j]?.hits.length)?[center(el)]:[];
   });
   if(!targets.length)return;
   const canvas=document.createElement('canvas');
   canvas.width=1280;canvas.height=Math.ceil(box.height*scale);
   canvas.className='gaiusCanvas finalBossFX';
   canvas.setAttribute('aria-hidden','true');
   Object.assign(canvas.style,{left:box.left+'px',top:box.top+'px',width:box.width+'px',height:box.height+'px'});
   const c=canvas.getContext('2d');
   if(!c)return;
   document.querySelector('#effects').append(canvas);
   const windup=!scene?0:scene==='collapse'||scene==='void'?1100:780;
   const lead=windup+210,speed=effectSpeed(),start=performance.now();
   let impactAt=null;
   const tail=scene?430:290;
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
   function blade(x,y,length,angle){
     c.save();c.translate(x,y);c.rotate(angle);c.scale(length/300,length/300);
     c.beginPath();c.moveTo(0,0);c.lineTo(-16,-55);c.lineTo(-11,-239);c.lineTo(11,-239);c.lineTo(16,-55);c.closePath();
     c.fillStyle=ink;c.fill();
     ray([0,0,0,-300],6);ray([-57,-252,0,-229,57,-252],9);
     polygon(0,-236,19,4,0,4,white);c.restore();
   }
   // Small casts stay close to the caster, leaving the hit numbers clear.
   function aura(x,y,p,t){
     const a=p*2+t,r=32+46*p+45*t;
     switch(stage){
       case 50:
         if(form===1){
           for(let i=0;i<4;i++){
             c.beginPath();c.arc(x,y,r,a+i*tau/4,a+i*tau/4+1.1);
             c.strokeStyle=ink;c.lineWidth=4;c.stroke();
           }
           line([x-r*1.6,y,x+r*1.6,y],2,white);
         }else{
           glow(x,y,r*1.55);ring(x,y,r*.72,1,0,4,white);
           for(let i=-2;i<=2;i++)line([x-r,y+i*11,x+r,y+i*11],2,ink);
         }
         break;
       case 51:
         if(form===1)blade(x-18,y+65,163,.48-p);
         else for(let i=-1;i<=1;i++)blade(x+i*27,y+54,160,i*.65);
         break;
       case 52:
         if(form===1)for(let i=0;i<3;i++)ring(x,y,r,.38,a+i*tau/3);
         if(form===2)for(let i=0;i<3;i++){
           const u=a+i*tau/3,X=x+r*Math.cos(u),Y=y+r*Math.sin(u);
           polygon(X,Y,20,6,a);glow(X,Y,27);
         }
         if(form===3)for(let i=-1;i<=1;i++)ray([x+i*27-38,y+90,x+i*27+38,y-90],4);
         if(form===4){
           glow(x,y,r);line([x-120,y,x-35,y,x-12,y-56,x+9,y+39,x+31,y,x+120,y],4,white);
         }
         break;
       case 53:
         for(let i=0;i<=form;i++)polygon(x,y,r+8*i,form+2,(i%2?-a:a)+i*.5,2,i?ink:white);
         break;
     }
   }
   function solar(p,t){
     const x=640,y=scene==='sunset'?65+160*p:193,r=(scene==='night'?162:116)*p+95*t;
     glow(x,y,r*2.15);
     for(let i=0;i<108;i++){
       const a=i*tau/108+p*.32,u=Math.cos(a),v=Math.sin(a);
       const end=r*(1.08+.19*Math.sin(i*71+p*6)**2);
       line([x+r*u,y+r*v,x+end*u,y+end*v],i%5?1:3,i%5?ink+'af':white);
     }
     c.fillStyle=scene==='sunset'?ink:dark;c.beginPath();c.arc(x,y,r,0,tau);c.fill();
     ring(x,y,r,1,0,4,white);
     for(let i=0;i<9;i++){
       const w=105+465*p-i*42;
       if(w>0)line([x-w,y+26+i*13,x+w,y+26+i*13],i?2:5,i?ink:white);
     }
     if(scene==='eclipse')for(const [X,Y] of targets){
       const q=clamp((p-.72)*3.58);
       for(let i=-1;i<=1;i++)ray([x+i*76,y-70,X+(x-X)*(1-q)+i*76*(1-q),Y*q+(y-70)*(1-q)],5+14*q);
     }
   }
   function verdict(x,y,p,t){
     const count=scene==='swords'?3:1,q=clamp((p-.62)/.38)**3;
     ring(x,y+58,148*p,.23,0,4,white);ring(x,y+58,184*p,.23);
     for(let i=-count;i<=count;i++){
       const a=i*.39;
       blade(x+(1-q)*170*Math.sin(a),y+55-(1-q)*165*Math.cos(a)+t*65,
         (i?232:340)*p,a);
     }
     if(q>.2)ray([x,0,x,y+50],8+18*t);
   }
   function machine(x,y,p,t){
     const q=clamp((p-.65)/.35);
     if(scene==='sync'||scene==='reactor'){
       const n=scene==='sync'?4:1;
       for(let i=0;i<n;i++){
         const a=i*tau/n+p*1.8,X=sx+(n>1?148*Math.cos(a):0),Y=sy+(n>1?120*Math.sin(a):0);
         glow(X,Y,92*p);polygon(X,Y,70*p,6,a,3,white);
         if(q)ray([X,Y,X+(x-X)*q,Y+(y-Y)*q],q*(n===1?41:11));
       }
     }else if(scene==='void'||scene==='rift'){
       const r=(140+54*Math.sin(p*Math.PI))*(1-.89*q)+t*230;
       if(scene==='void'){
         glow(x,y,r*1.55);
         c.fillStyle='#050316';c.beginPath();c.arc(x,y,r*.7,0,tau);c.fill();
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
       const X=640,Y=195,R=(scene==='creation'?r:172*(1-q*.92))+t*370;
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
         if(q>.5)ray([0,Y,1280,Y],q**4*45);
       }else if(q)ray([X,Y,X+(x-X)*q,Y+(y-Y)*q],q*32);
     }else if(scene==='matrix'){
       for(let i=-2;i<=2;i++){
         polygon(x,y,r+i*14,4,p*2+i*.19,3,i?ink:white);
         if(q)ray([x+i*120,0,x+(1-q)*i*120,(y+34)*q],9);
       }
     }else{
       const nova=scene==='nova';
       for(let i=0;i<3;i++)ring(x,62+i*35,r-i*19*p,.2,0,4,i===1?white:ink);
       if(nova)for(let i=0;i<12;i++){
         const a=i*tau/12+p;
         ray([x+Math.cos(a)*r*3,y+Math.sin(a)*r*3,x+Math.cos(a)*r*(1-q),y+Math.sin(a)*r*(1-q)],4);
       }
       if(q)ray([x,0,x,(y+150)*q],q*(nova?110:48));
     }
   }
   function frame(now){
     const age=Math.max(0,(now-start)*speed);
     const elapsed=impactAt==null?0:Math.max(0,age-impactAt);
     if(elapsed>=tail||age>lead+2500||!sprite.isConnected||!motion){canvas.remove();return}
     const p=impactAt==null?clamp(age/lead):1,t=clamp(elapsed/tail);
     c.clearRect(0,0,1280,canvas.height);
     c.globalAlpha=Math.min(clamp(age/100),clamp((tail-elapsed)/230));
     if(scene){
       const shade=c.createLinearGradient(0,0,0,440);
       shade.addColorStop(0,'#04021935');shade.addColorStop(.52,'#05031bc9');shade.addColorStop(1,'#05031b00');
       c.fillStyle=shade;c.fillRect(0,0,1280,440);
       const [cx,cy]=stage===50||scene==='collapse'||scene==='creation'?[640,195]:
         scene==='heart'||scene==='restart'||scene==='sync'||scene==='reactor'?[sx,sy]:targets[0];
       for(let i=0;i<116;i++){
         const a=i*2.4,d=(i*79%733)*(1-p)+570*Math.sqrt(t)*(1+i%11*.065);
         const x=cx+Math.cos(a)*d,y=cy+Math.sin(a)*d*.58;
         const len=(6+i%18)*Math.min(1,d/80);
         line([x,y,x+Math.cos(a)*len,y+Math.sin(a)*len*.58],1+i%3,i%5?ink+'95':white);
       }
       if(stage===50)solar(p,t);
       else for(const [x,y] of targets){
         if(stage===51)verdict(x,y,p,t);
         if(stage===52)machine(x,y,p,t);
         if(stage===53)genesis(x,y,p,t);
       }
       if(t>0&&hits)for(const [x,y] of targets){
         ring(x,y,235*Math.sqrt(t),.58,0,5*(1-t),white);
         glow(x,y,166*(1-t)+1);
       }
     }else aura(sx,sy,p,t);
     requestAnimationFrame(frame);
   }
   requestAnimationFrame(frame);
   return {windup,style,ink,impact(){impactAt=(performance.now()-start)*speed}};
 }
 return {cast};
})();

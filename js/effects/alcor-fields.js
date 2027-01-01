'use strict';
// Art direction for the two faces of a single blade. All dimensions are in
// 1280-wide battle coordinates. Rendering is stateless so a preview can seek.
const alcorFields=(()=>{
 const {glow,stroke,star,ring,ribbon,opponent}=yatoStyle.ink;
 const {PI:pi,sin,cos}=Math,tau=pi*2;
 const clamp=n=>Math.max(0,Math.min(1,n)),mix=(a,b,t)=>a+(b-a)*t;
 const part=(t,a,b)=>clamp((t-a)/(b-a)),out=t=>1-(1-t)**3;
 const pulse=(t,a,b,d,e)=>part(t,a,b)*(1-part(t,d,e));
 const cyan='#47eeff',aqua='#59ffeb',blue='#177cff',snow='#edffff',amber='#ffbd43',red='#ff441b',gold='#ffec91';
 // Reflected highlights in the original illustrations, then the title side.
 const portraits={
   shadow:[.692,.399,1,cyan],halo:[.334,.244,-1,cyan],bind:[.704,.352,1,'#caabff'],
   white:[.452,.295,-1,gold],flow:[.663,.279,1,'#ff962a'],draw:[.309,.292,-1,'#ff7142'],
   ash:[.344,.347,-1,amber],burial:[.647,.339,1,'#78e8ff'],
   inferno:[.805,.251,1,aqua],visor:[.5,.399,1,gold]
 };
 const tone=s=>portraits[s.kind]?.[3]||(s.fire||['alS29','alS30','alS38','alS39','alS40'].includes(s.id)?amber:s.critical?gold:cyan);
 function gradient(c,x,y,w,h,colors,vertical=false){
   const g=c.createLinearGradient(x,y,x+(vertical?0:w),y+(vertical?h:0));
   for(const [t,color] of colors)g.addColorStop(t,color);
   c.fillStyle=g;c.fillRect(x,y,w,h);
 }
 function polygon(c,points){
   c.beginPath();for(const p of points)c.lineTo(...p);c.closePath();
 }
 function flare(c,x,y,r,color,angle=0){
   if(r<=0)return;
   c.save();c.translate(x,y);c.rotate(angle);c.scale(1,.104);
   glow(c,0,0,r,color,.96);
   c.scale(1,1.78);
   star(c,0,0,r*.81,color);
   c.restore();star(c,x,y,r*.2,color,angle);
 }
 function ember(c,x,y,a,r,col){
   const X=cos(a)*r,Y=sin(a)*r;
   c.fillStyle=col;
   polygon(c,[[x+X,y+Y],[x-Y*.21,y+X*.21],[x-X*.6,y-Y*.6],[x+Y*.21,y-X*.21]]);c.fill();
 }
 function streaks(c,color,dir,t,h,fire){
   for(let j=0;j<44;j++){
     const u=(.618*j+t*(j%5+1)*.093)%1;
     const x=dir<0?(1-u)*1280:u*1280;
     const y=((j*163+1170-t*(fire?170:47))%720-360)*h/330;
     const size=(2+j*11%9)*(j%4===0?1.65:1);
     if(fire)ember(c,x,y,-.78+.32*sin(t*4+j),size,j%5?color:snow);
     else stroke(c,x,y,x-size*dir*3,y+size*.62,j%6?color+'99':snow,1+j%3*.43);
   }
 }
 function rail(c,y,tilt,col,side,t){
   c.save();c.translate(0,y-tilt);c.transform(1,tilt/640,0,1,0,0);
   c.fillStyle='#020713';c.fillRect(0,-1,1280,side*13);
   stroke(c,0,0,1280,0,col,3);
   stroke(c,0,side*6,1280,side*6,col+'9f',1);
   const x=side<0?82:1134;
   for(let j=0;j<8;j++){
     const a=x+12*j;
     stroke(c,a,side*1.6,a-5,side*10,j===7?snow:col,5);
   }
   flare(c,(side===1?1-t:t)*1280,0,93,col);
   c.restore();
 }
 function lettering(c,name,kicker,dir,col,size){
   c.textAlign=dir===1?'left':'right';c.textBaseline='middle';
   c.shadowColor='#000616';c.shadowBlur=7;c.shadowOffsetY=3;
   c.fillStyle=col;c.font='bold 27px "Yu Gothic","Hiragino Sans",sans-serif';
   const caption=[...kicker].join(' ');
   c.fillText(caption,dir*4,-size*.72);
   const mark=(c.measureText(caption).width+23)*dir;
   stroke(c,mark,-size*.74,mark+92*dir,-size*.74,col,2);
   for(let i=0;i<3;i++)stroke(c,mark+(105+9*i)*dir,-size*.74+7,mark+(110+9*i)*dir,-size*.74-7,col,3);
   const g=c.createLinearGradient(0,-size*.4,0,size*.62);
   g.addColorStop(0,'#ffffff');g.addColorStop(.52,'#fffef5');g.addColorStop(1,col);
   c.fillStyle=g;c.strokeStyle='#040917e8';c.lineWidth=5;
   c.font='900 '+size+'px "Yu Mincho","Hiragino Mincho ProN","Noto Serif CJK JP",serif';
   c.strokeText(name,0,size*.088,556);c.fillText(name,0,size*.088,556);
 }
 function cut(c,s,ms){
   const {spec,H}=s;
   const portrait=s.portrait?.naturalWidth?s.portrait:s.visor;
   // In portrait, the illustration rises into the space above the stage.
   // This is one continuous shot, with no second title or duplicate image.
   const tall=s.stage?.top>=486;
   if(!spec.cutMs||ms>=(tall?spec.end:spec.cutMs))return;
   // A first RAF timestamp of zero still needs a readable opening frame.
   const {kind,fire,cutMs,name}=spec,t=Math.min(1,Math.max(.092,ms/cutMs));
   const [ex,ey,dir,col]=portraits[kind],final=kind==='inferno';
   const open=out(part(t,0,.172)),close=tall?part(ms,spec.end-160,spec.end)**2:part(t,.783,1)**2;
   const lift=tall?.5-.5*cos(pi*part(t,.5,.975)):0;
   const k=Math.min(1,H/638,tall?s.stage.top/559:1);
   const h=(kind==='draw'||portrait===s.visor||kind==='visor'?207:259)*k*(open-close);
   if(h<.3)return;
   const tilt=(kind==='flow'||kind==='halo'||kind==='burial'?1:-1)*k*(final?0:13);
   const veil=clamp((open-close)*1.6)*(1-lift);
   c.save();
   if(tall&&veil>0&&portrait?.naturalWidth){
     const w=H*portrait.naturalWidth/portrait.naturalHeight;
     c.save();c.globalAlpha*=veil*.72;
     c.drawImage(portrait,(1280-w)*ex,0,w,H);c.restore();
   }
   c.fillStyle='rgba(3,5,14,'+veil*.69+')';c.fillRect(0,0,1280,H);
   c.translate(0,mix(H/2,tall?s.stage.top*.54:0,lift));
   if(tall)c.globalAlpha*=1-close;
   c.save();
   polygon(c,[[0,-h-tilt],[1280,-h+tilt],[1280,h+tilt],[0,h-tilt]]);c.clip();
   c.fillStyle='#060a18';c.fillRect(0,-320,1280,640);
   if(portrait?.naturalWidth){
     // Push toward the visor without distorting the blade or cropping the hands.
     const w=1280*(1+.035*out(t)),height=w*portrait.naturalHeight/portrait.naturalWidth;
     const x=(1280-w)*ex,y=-(.493-(1-k)*.17)*height;
     c.drawImage(portrait,x,y,w,height);
     const sweep=part(t,.11,.69),power=sin(sweep*pi);
     flare(c,x+w*ex+dir*24*(sweep-.5),y+height*ey,128*power,col,kind==='shadow'?.113:-.085);
   }else{
     glow(c,dir===1?878:405,0,496,col,.38);
     for(let j=0;j<9;j++)stroke(c,0,180+j*7,1280,-140-j*3,col+'99',3);
   }
   const pos=dir===1?0:1280;
   gradient(c,pos,-310,dir*555,620,[[0,'#030714da'],[.49,'#0306147e'],[1,'#04061600']]);
   streaks(c,fire?amber:col,dir,t,h,fire||kind==='ash');
   c.globalAlpha*=tall?part(t,.056,.205):pulse(t,.056,.205,.799,.96);
   // The title sits in the open sky, clear of fingers and the sword guard.
   const high=kind==='halo'||kind==='flow'||kind==='draw';
   c.translate(pos+dir*(65-94*(1-out(part(t,.038,.381)))),(high?-62:114)*k);
   c.scale(k,k);
   const lead=final?'灰燼覚醒':kind==='ash'?'灰燼':kind==='burial'?'霧氷':kind==='visor'?'共通技':fire?'炎技':spec.critical?'臨界剣技':'剣技';
   lettering(c,name,lead,dir,col,final?115:name.length>=4?91:104);
   if(final){
     c.fillStyle=gold;c.font='bold 27px "Yu Gothic",sans-serif';
     c.fillText('灰燼 '+spec.ashes+' 枚　／　威力 '+spec.damage,4,113);
   }
   c.restore();
   for(const side of [-1,1])rail(c,side*h,tilt,final&&side===1?amber:col,side,t);
   c.restore();
 }
 // Critical, restart and overheat are post-hit signals. During fusion the
 // visor moves to the top of the screen to leave the actual cards visible.
 function notice(c,s,ms){
   const {spec,H,visor}=s;
   if(!spec.notice||ms<spec.noticeAt||ms>=spec.noticeAt+spec.noticeMs)return;
   const t=(ms-spec.noticeAt)/spec.noticeMs,restart=spec.notice==='再起動';
   const fire=spec.notice==='オーバーヒート',col=restart?cyan:fire?'#ff8737':gold;
   const k=Math.min(1,H/641),dir=restart?-1:1;
   const open=out(part(t,0,.184))-part(t,.786,1)**2;
   const tall=H>1320;
   const h=(spec.forge&&!tall?77:tall?156:118)*k*open,y=spec.forge?H*(tall?.204:.155):H*(tall?.285:.418);
   if(h<1)return;
   c.save();
   c.translate(0,y);
   c.save();c.beginPath();c.rect(0,-h,1280,h*2);c.clip();
   c.fillStyle='#070918';c.fillRect(0,-175,1280,350);
   const zoom=1.08+out(t)*.17;
   if(visor?.naturalWidth)c.drawImage(visor,640-640*zoom,-155*zoom,1280*zoom,1280*zoom/3);
   gradient(c,0,-h,1280,h*2,[[0,'#030616fa'],[.35,'#090914b0'],[.51,'#05071100'],[.79,'#1007176a'],[1,'#06050ef8']]);
   const x=640+dir*(out(part(t,0,.76))-.5)*620;
   flare(c,x,2,174*sin(t*pi),col,-.08);
   streaks(c,col,dir,t,h,!restart);
   c.globalAlpha*=pulse(t,.05,.21,.79,.95);
   c.save();c.translate(48,12*k);c.scale(k*(tall?1.31:1),k*(tall?1.31:1));
   lettering(c,spec.notice,spec.forge?'灰燼覚醒':spec.heat&&spec.notice==='白熱'?'極光剣':'侵蝕率',1,col,fire?58:74);c.restore();
   c.textAlign='right';c.textBaseline='middle';c.fillStyle=col;
   c.font='italic 900 '+(75*k)+'px Arial,sans-serif';
   c.fillText((spec.notice==='白熱'?spec.damage:spec.invasion+'%'),1225,0);
   c.restore();
   for(const side of [-1,1])rail(c,side*h,0,col,side,t);
   c.restore();
 }
 // Full illustrations keep their original ratios. Feet and contact points use
 // the same stage coordinates even on a portrait phone or a short landscape.
 function layout(H,units){
   const h=Math.min(H,1040),top=(H-h)/2,k=Math.min(1.2,h/720);
   const floor=top+h*.775,body={x:290,y:floor,h:365*k};
   const n=units.length,span=n===2?330:n>3?546:517;
   const enemies=units.map((u,j)=>{
     const size=Math.min((n===1?373:n===2?285:n>3?191:229)*k, (n===1?470:n===2?348:n>3?185:235)/Math.max(1,u.cell?.ratio||1));
     const x=n===1?946:908+(j/(n-1)-.5)*span;
     const foot=floor+(n===1?0:(n>3?34:14)*(j%2?1:-1))*k;
     return {...u,x,y:foot-size*.47,foot,size};
   });
   return {body,h,top,k,floor,units:enemies};
 }
 function shadow(c,x,y,w,color){
   c.save();c.translate(x,y);c.scale(1,.15);
   glow(c,0,0,w,'#03040d',.96);
   ring(c,0,0,w*.83,color+'69',2);
   c.restore();
 }
 // An echo of the invasion gauge below the fight on tall phones. Only
 // committed enemy hits that have already landed contribute to the readout.
 function summary(c,s,ms,col){
   const {spec,stage:{top,h}}=s;
   const d=ms-spec.first,p=out(part(d,-179,57));
   if(!p)return;
   const contacts=s.hits.filter(hit=>hit.time<=ms);
   const total=contacts.reduce((sum,hit)=>sum+(hit.amount||0),0);
   const prev=contacts.at(-1)?.time;
   const pulse=prev==null?0:1-part(ms-prev,0,187);
   const k=Math.min(1,top/586);
   c.save();c.globalAlpha*=p;
   c.translate(640,top+h+top*.43);c.scale(k,k);
   glow(c,0,0,367,col,.093+.18*pulse);
   for(const side of [-1,1]){
     const angle=side>0?0:pi;
     c.save();c.rotate(angle);
     for(let i=-12;i<=12;i++){
       const a=i*.077,x=cos(a),y=sin(a);
       const r=230+(i%3?8:22);
       stroke(c,224*x,224*y,r*x,r*y,i%3?col+'78':col,i%3?2:4);
     }
     c.beginPath();c.arc(0,0,212,-.955,.955);c.strokeStyle=col+'79';c.lineWidth=2;c.stroke();
     const u=270+235*p;
     stroke(c,271,0,u,0,col,2);star(c,u,0,15,col);
     c.restore();
   }
   if(contacts.length){
     c.textAlign='center';c.textBaseline='middle';
     c.fillStyle=col;c.font='bold 43px "Yu Gothic","Hiragino Sans",sans-serif';
     c.fillText('総ダメージ',0,-89);
     c.font='italic 900 '+Math.round(135+22*pulse)+'px Georgia,serif';
     c.fillStyle=snow;c.fillText(String(total),-8,29,362);
     flare(c,0,108,102*pulse,col);
   }
   c.restore();
 }
 function environment(c,s,ms){
   const {backdrop,H,spec,stage}=s,{top,h,k,floor}=stage;
   const fire=spec.kind==='ash'||spec.fire&&spec.kind!=='inferno',frozen=spec.kind==='burial';
   const color=tone(spec),t=ms*.001;
   const w=Math.max(1300,h*backdrop.naturalWidth/backdrop.naturalHeight),height=w*backdrop.naturalHeight/backdrop.naturalWidth;
   const x=(1280-w)*.5;
   c.fillStyle='#040714';c.fillRect(0,0,1280,H);
   if(H>h){
     // Keep the arena wide. A dark extension of the skyline fills the rest
     // of a portrait device instead of stretching the fighters vertically.
     const wide=H*backdrop.naturalWidth/backdrop.naturalHeight;
     c.save();c.globalAlpha*=.36;
     c.drawImage(backdrop,640-wide*.5,0,wide,H);c.restore();
     gradient(c,0,0,1280,H,[[0,'#06071ae6'],[.47,'#05091742'],[1,'#060713e8']],true);
     if(top>=486)summary(c,s,ms,color);
     else if(top>235){
       c.save();c.translate(640,top*.62);c.textAlign='center';c.textBaseline='middle';
       c.shadowColor='#020615';c.shadowBlur=12;
       c.font='900 86px "Yu Mincho","Hiragino Mincho ProN",serif';
       c.fillStyle=snow;c.fillText(spec.name,0,0);
       for(const sign of [-1,1]){
         stroke(c,sign*257,0,sign*427,0,color,3);star(c,sign*433,0,17,color);
       }
       c.restore();
     }
   }
   c.save();c.beginPath();c.rect(0,top,1280,h);c.clip();
   c.drawImage(backdrop,x,top-(height-h)*.54,w,height);
   const last=ms-spec.last,impact=pulse(last,-46,13,42,365);
   if(impact>0){
     c.fillStyle='rgba(4,3,13,'+impact*.48+')';c.fillRect(0,top,1280,h);
     glow(c,887,floor,571*k,color,.24*impact);
   }
   // Fixed seeds prevent rain, cinders and their reflections from jumping
   // whenever a device skips a frame.
   for(let i=0;i<86;i++){
     const u=(i*.61803+t*(fire?.061:-.054)*(1+i%3))%1;
     const X=((u+1)%1)*1280;
     const Y=top+h*((i*.371+t*(fire?-.15:frozen?.15:.51)*(1+i%4*.27)+3)%1);
     if(fire)ember(c,X,Y,-1.12+sin(t+i)*.4,2+(i%6),i%5?amber:'#fff6bd');
     else if(frozen)ember(c,X,Y,1.12+sin(t+i)*.4,2+(i%6),i%5?'#a6eaffbf':snow);
     else if(Y<floor)stroke(c,X,Y,X-5*k,Y+32*k,'#7eccff4a',1.3);
     else {
       const p=(i*.29+t*1.93)%1;
       ring(c,X,Y,(3+p*16)*k,'rgba(125,225,255,'+(1-p)*.49+')',1,.17);
     }
   }
   if(!fire&&!frozen){
     for(let j=0;j<3;j++){
       const path=u=>[1280*u,top+h*(.114+.077*sin(u*5.3+ms*.002+.22*j)-.05*u)];
       ribbon(c,path,0,1,(16+j*24)*k,j===2?cyan:aqua,.19,false);
     }
   }
   gradient(c,0,top,1280,h,[[0,'#030611c4'],[.2,'#06081708'],[.65,'#03061511'],[1,'#020513d4']],true);
   for(const side of [0,1])rail(c,top+(side?h-8:8),0,color,side?1:-1,(t*.33)%1);
   c.restore();
 }
 function enemies(c,s,ms){
   for(const u of s.stage.units){
     const hits=s.hits.filter(e=>e.i===u.i),at=hits.findLast(e=>e.time<=ms)?.time;
     const d=at==null?-1:ms-at,shock=d<0?0:sin(pi*part(d,0,242)**.59);
     const fade=u.dead&&hits.length?1-part(ms-hits.at(-1).time,183,501):1;
     c.save();c.globalAlpha*=fade;
     shadow(c,u.x,u.foot,u.size*.63,tone(s.spec));
     c.translate(u.x+shock*36,u.y-12*shock);
     c.rotate(shock*.078);
     opponent(c,u.cell,u.size);
     if(d>=0&&d<125){
       c.globalCompositeOperation='lighter';c.globalAlpha*=.81*(1-d/125);
       opponent(c,u.cell,u.size);
     }
     c.restore();
   }
 }
 // [source x,y,w,h, ground x,y, standing height]. Anchors refer to the
 // original atlases, not their mobile derivatives. No frame interpolation
 // on the body: each acceleration, contact and recovery is a different cel.
 const cells={
   low:[0,0,700,470,338,450,520],
   point:[743,0,793,470,1037,455,530],
   high:[50,479,661,545,414,1001,528],
   plant:[805,492,707,532,1100,977,529]
 };
 const blades={
   sword:[0,0,483,574,303,565,570],
   flame:[0,0,481,506,185,499,503],
   sweep:[490,0,662,573,863,565,610],
   arc:[487,0,537,503,702,484,491],
   finish:[0,0,1024,683,329,651,696]
 };
 function cel(c,s,pose,x,y,h){
   let img=s.sheet,b=cells[pose],w=1536,height=1024;
   if((pose==='leap'||pose==='guard')&&s.counter?.naturalWidth){
     const row=s.spec.fire?512:0;
     img=s.counter;
     b=pose==='guard'?[24,row,711,503,348,row+486,512]:[795,row,730,490,1095,row+418,510];
   }
   if(!b){
     img=s.stance;
     if(pose==='finish'&&s.finish?.naturalWidth){
       img=s.finish;w=1024;height=683;
     }else if(s.spec.fire){
       pose=pose==='idle'?'flame':'arc';w=height=1024;
     }else{
       pose=pose==='idle'?'sword':'sweep';w=height=1152;
     }
     b=blades[pose];
   }
   if(!img?.naturalWidth)return;
   const [sx,sy,sw,sh,ax,ay,base]=b,k=h/base,rx=img.naturalWidth/w,ry=img.naturalHeight/height;
   c.drawImage(img,sx*rx,sy*ry,sw*rx,sh*ry,x+(sx-ax)*k,y+(sy-ay)*k,sw*k,sh*k);
 }
 function movement(spec,b,foe,ms){
   const {kind,first,beats,last,end}=spec;
   const thrust=kind==='thrust'||kind==='shadow'||kind==='spark',smash=kind==='flow'||kind==='bind'||kind==='ash';
   const charge=kind==='heavy'||kind==='white'||smash;
   const travel=kind==='shadow'||kind==='draw';
   const cast=kind==='spark'||kind==='flash'||smash;
   const wind=first-(spec.rare?354:Math.min(222,first*.92));
   const hold=part(ms,wind,first-(smash?240:105)),rush=out(part(ms,first-(smash?255:travel?112:146),smash?first-145:first+9));
   const back=out(part(ms,last+(spec.rare?144:74),end-15));
   const dx=Math.max(0,foe.x-b.x);
   const reach=travel?Math.max(0,Math.min(1123-b.x,dx-(kind==='shadow'?0:.4*b.h))):
     Math.min(dx*.42,b.h*(cast?.19:thrust?.51:.66));
   const step=Math.max(0,beats.findLastIndex(at=>ms>=at-36));
   const beat=beats[step],d=ms-beat;
   const reset=beats[step+1]!=null?pulse(ms,beat+16,beat+65,beats[step+1]-34,beats[step+1]-6):0;
   const load=hold*(1-rush);
   const x=b.x+(-load*.076*b.h+reach*rush-reset*.1*b.h)*(1-back);
   let y=b.y-b.h*(smash?.125:kind==='wheel'||kind==='halo'?.095:.021)*sin(rush*pi);
   let pose=charge?'high':'low';
   if(ms<wind||back>.92)pose='idle';
   else if(back>.58)pose='low';
   else if(ms>=first-(smash?172:36)){
     pose=smash?'plant':thrust?'point':kind==='draw'?'finish':
       step%2?'point':spec.fire?'finish':'sweep';
     if(reset>.58)pose=step%2?'high':'low';
     else if(d>96&&spec.rare&&travel)pose=kind==='shadow'?'sweep':'finish';
   }else if(ms>=first-91&&charge&&!smash)pose='point';
   if(['heavy','white','halo','bind','flash'].includes(kind)){
     const land=kind==='bind'?first-158:first+14;
     const leap=part(ms,land-(smash?158:199),land);
     if(leap>0&&leap<1){
       y=b.y-b.h*.255*4*leap*(1-leap);
       if(leap>.17&&leap<.93)pose='leap';
     }
   }
   return {x,y,h:b.h,pose,rush,back,step,travel};
 }
 function actor(c,s,b,foe,ms){
   if(!s.spec.attack||!s.sheet?.naturalWidth||!s.stance?.naturalWidth)return;
   const p=movement(s.spec,b,foe,ms);
   if(s.stage)shadow(c,p.x,b.y,b.h*.55,tone(s.spec));
   if(p.pose!=='idle'&&p.rush&&p.back<.68){
     for(let j=p.travel?3:1;j;j--){
       const past=movement(s.spec,b,foe,ms-j*(p.travel?31:49));
       if(Math.abs(p.x-past.x)<18)continue;
       c.save();c.globalAlpha*=.27/j;
       cel(c,s,past.pose,past.x,past.y,past.h);c.restore();
     }
   }
   cel(c,s,p.pose,p.x,p.y,p.h);
   if(p.pose==='high'||p.pose==='low'){
     const high=p.pose==='high',col=tone(s.spec);
     const x=p.x+(high?.059:.45)*p.h,y=p.y-(high?.772:.547)*p.h;
     flare(c,x,y,p.h*(.085+.095*sin(part(ms,s.spec.first-271,s.spec.first)*pi)),col,-.07);
   }
 }
 // A tapered core, its hot edge and the fainter afterimage travel along
 // the same path. The moving tip reaches the target on its contact beat.
 function edge(c,path,start,end,width,col,heat=false){
   if(start>=end)return;
   ribbon(c,path,start,end,width*2.05,col,.26,false);
   ribbon(c,path,start,end,width,col,.86);
   ribbon(c,path,start,end,width*.29,heat?gold:snow,.96);
   if(heat){
     for(let j=0;j<11;j++){
       const u=mix(start,end,(j+.33)/12),[x,y]=path(u);
       const r=width*(.42+((j*13)%7)/7)*sin(u*pi);
       ribbon(c,v=>[x-v*r*.84+sin(v*6)*r*.19,y-v*r*1.54],0,1,r*.37,j%2?red:amber,.73,false);
     }
   }
 }
 function fragments(c,o,d,r,col,n,heavy=false){
   const t=part(d,0,heavy?439:285);
   if(t<=0||t>=1)return;
   c.save();c.globalAlpha*=1-t*t;
   for(let j=0;j<n;j++){
     const a=j*2.399+.34,distance=(.31+(17*j%21)/23)*r;
     const v=distance*(2*t-t*t),x=o.x+cos(a)*v,y=o.y+.83*sin(a)*v+r*t*t*.26;
     const k=(j*5%7+3)*(1-t);
     if(heavy&&j%4===2){
       c.save();c.translate(x,y);c.rotate(a+t*6);
       c.fillStyle='#170f1e';c.strokeStyle=col;c.lineWidth=1.6;
       polygon(c,[[-k,k*.46],[k*.71,k],[k,-k*.22],[-k*.65,-k]]);c.fill();c.stroke();c.restore();
     }else ember(c,x,y,a+t*.8,k*(heavy?2.7:1.84),j%4?col:snow);
   }
   c.restore();
 }
 function bridge(c,s,b,o,ms){
   const {kind,fire,first,last,rare}=s.spec;
   const d=ms-first;
   if(d<-360||ms>last+248)return;
   const col=tone(s.spec),height=b.h;
   const from=b.x+.28*height,cy=b.y-.49*height;
   const dx=o.x-from,dy=o.y-cy;
   const start=part(d,0,187),end=part(d,-126,9);
   if(kind==='inferno'||kind==='bind'||kind==='flow'||kind==='ash'||kind==='ground')return;
   const blast=kind==='draw'||kind==='shadow';
   const wheel=kind==='wheel'||kind==='halo';
   const thrust=kind==='thrust'||kind==='spark';
   if(kind==='spark')return;
   if(blast){
     const u=pulse(d,-310,-116,59,194);
     c.save();c.globalAlpha*=u;
     for(let j=0;j<24;j++){
       const k=j-11.5;
       const x=(j*137+ms*2.15)%1570-270,y=cy+dy*(x-from)/(dx||1)+k*17;
       stroke(c,x,y,x-60-j%5*21,y-(dy/(dx||1))*(60+j%5*21),j%3?col+'88':snow,1+j%4*.52);
     }
     c.restore();
     if(d<=182){
       const path=u=>[from+dx*u,cy+dy*u-25*sin(pi*u)];
       edge(c,path,start,end,fire?58:38,col,fire);
     }
   }else if(wheel){
     const t=part(d,-196,88),r=height*(.18+.19*t);
     const x=mix(from,o.x,t),y=mix(cy,o.y,t);
     const a=ms*.012,span=Math.min(1,part(d,-160,-27));
     edge(c,v=>[x+r*cos(a+v*tau),y+r*sin(a+v*tau)*.39],part(d,0,159),span,18,col,fire);
   }else if(kind==='white'){
     const p=pulse(d,-378,-90,0,182);
     for(let i=0;i<8;i++){
       const a=i*pi/4+ms*.005,r=(1-p)*202;
       const f=u=>[o.x+cos(a+u)*(r+118*u),o.y+sin(a+u)*(r+118*u)];
       ribbon(c,f,0,1,11,col,p);
     }
     glow(c,o.x,o.y,116*p,gold,p);
   }else{
     const curvature=thrust?0:kind==='return'?70:-53;
     const path=t=>[from+dx*t,cy+dy*t+sin(t*pi)*curvature];
     edge(c,path,start,end,thrust?15:kind==='heavy'?47:28,col,fire);
     if(!rare)flare(c,...path(end),48*pulse(d,-140,-74,8,100),col);
   }
 }
 function spark(c,b,o,j,d,col){
   const p=part(d,-158,0);
   if(!p||p===1)return;
   const path=v=>[mix(b.x+b.h*.38,o.x,v),mix(b.y-b.h*.54,o.y,v)+sin(pi*v)*(j%2?51:-70)];
   edge(c,path,Math.max(0,p-.66),p,26,red,true);
   const [x,y]=path(p);
   glow(c,x,y,37,amber,.9);star(c,x,y,25,col,.5);
 }
 // Reveal the illustrated column from its source, then let the detached
 // cinders climb independently. The tips, flares and stones are particles.
 function plume(c,img,x,y,height,d,cell,dir,alpha){
   if(alpha<=0||d<-44)return;
   const w=img.naturalWidth/3,h=img.naturalHeight;
   const climb=out(part(d,-43,107)),travel=part(d,20,451);
   c.save();c.translate(x,y);c.scale(dir,1);c.globalAlpha*=alpha;
   c.beginPath();c.rect(-height*.34,-height*climb,height*.68,height*climb+.04*height);c.clip();
   const up=(cell===2?.21:.085)*height*travel;
   c.drawImage(img,cell*w,0,w,h,-height*.25,-height*.973-up,height*.5,height);
   c.restore();
 }
 function pillar(c,o,d,white,img){
   if(d<-45||d>480)return;
   const k=Math.min(1.32,Math.max(.75,o.size/285));
   const growth=out(part(d,-27,151)),shrink=part(d,103,480),p=growth*(1-shrink);
   const r=(white?92:76)*k*p;
   if(r<=0)return;
   const floor=o.foot??o.y+o.size*.41;
   const high=(white?691:458)*k*growth;
   c.save();c.globalAlpha*=1-shrink;
   glow(c,o.x,floor,3.2*r,red,.65);
   const art=img?.naturalWidth;
   if(art){
     const dir=o.i%2?-1:1;
     plume(c,img,o.x,floor,(white?682:494)*k,d,white?0:1,dir,1-part(d,123,315));
     if(!white)plume(c,img,o.x,floor,449*k,d-30,2,-dir,pulse(d,42,149,292,439));
   }
   for(let j=0;j<(art?6:15);j++){
     const a=j*2.399,length=(.64+(j*23%12)*.03)*high;
     const wobble=sin(j*4+d*.028);
     const path=u=>[o.x+r*(cos(a)*(.65+u*.45)+.39*sin(6*u+a+d*.016)*u+wobble*u*u*.42),
       floor-length*u];
     const col=j<6?red:j<11?amber:white?snow:gold;
     ribbon(c,path,shrink*.66,1,r*(art?.19:j<7?.84:.54),art?(white?snow:amber):col,art?.53:.72,j>=11&&white);
   }
   glow(c,o.x,o.y,r*1.6,white?snow:gold,.83);
   for(let j=0;j<37;j++){
     const t=(d*.0022+j*.317+2)%1;
     const x=o.x+cos(j*2.399)*r*(1.09+.63*t),y=floor-high*t;
     ember(c,x,y,-1.44+sin(j)*.3,3+j%12,j%3?amber:snow);
   }
   ring(c,o.x,floor,(.6+growth)*121*k,white?snow:amber,5,.14);
   c.restore();
 }
 function ground(c,b,o,d,kind){
   if(d<-269||d>483)return;
   const y=o.foot??o.y+o.size*.43,x=b.x+b.h*.38;
   const p=part(d,-169,1),q=part(d,55,411),flow=kind==='flow';
   c.save();c.globalAlpha*=1-q;
   for(let j=0;j<(flow?5:2);j++){
     const f=v=>[mix(x,o.x,v),mix(b.y,y,v)+(j-2)*14*v+13*sin(v*21+j*5-d*.016)*v];
     edge(c,f,q,p,flow?22:12,j%2?red:amber,true);
   }
   if(flow)for(let j=0;j<36;j++){
     const a=j*2.398,u=part(d+j%6*9,-27,392),r=(126+j*33%104)*u;
     const x=o.x+cos(a)*r,y0=y+sin(a)*r*.34-(103+j%6*33)*4*u*(1-u);
     const k=(7+j%7)*sin(pi*u);
     c.save();c.translate(x,y0);c.rotate(a+u*3);
     c.fillStyle='#291123';c.strokeStyle=amber;c.lineWidth=1.6;
     polygon(c,[[-k,-k*.68],[k*.44,-k],[k,k*.63],[-k*.58,k]]);c.fill();c.stroke();c.restore();
   }
   c.restore();
 }
 function halo(c,o,d,col,j){
   if(d<-253||d>465)return;
   const t=part(d,-234,163),v=part(d,43,441),size=Math.max(160,o.size*.71);
   const r=size*(.08+.81*(1-part(d,-224,0))+.93*out(v));
   c.save();c.globalAlpha*=pulse(d,-253,-115,129,425);
   c.translate(o.x,o.y);c.rotate(j?.35:-.28);
   for(let i=0;i<3;i++){
     const a=i*2.094+t*4;
     const f=u=>[r*cos(a+u*3.1),r*.49*sin(a+u*3.1)];
     edge(c,f,v,1,22*(1-v),col);star(c,...f(1),22*(1-v),snow,a);
   }
   ring(c,0,0,r*1.14,snow,2.8,.49);
   for(let n=0;n<36;n++){
     const a=n*tau/36+t*2;
     stroke(c,cos(a)*r*.96,sin(a)*r*.472,cos(a)*r*1.04,sin(a)*r*.51,col,2);
   }
   c.restore();
 }
 function bind(c,o,d){
   if(d<-192||d>443)return;
   const t=part(d,-175,10),fade=1-part(d,144,423);
   const x=o.x,y=o.foot??o.y+o.size*.41;
   const r=Math.max(115,o.size*.48);
   c.save();c.globalAlpha*=fade*t;
   c.fillStyle='#0b031cd6';c.beginPath();c.ellipse(x,y,r,.22*r,-.08,0,tau);c.fill();
   ring(c,x,y,r,'#cdadff',2,.22,-.08);
   for(let j=0;j<10;j++){
     const a=j*2.399,tip=x+cos(a)*r,base=y+sin(a)*r*.22;
     const p=part(d,j*9-78,j*9+35);
     const h=clamp(p)*o.size;
     const curve=v=>[mix(tip,x-r*.84*cos(a),v)+r*.34*sin(v*tau+a)*sin(v*pi),
       base-h*v*(.73+j%4*.08)];
     ribbon(c,curve,0,1,8,'#0d0624',1,false);
     ribbon(c,curve,0,1,2,'#dbb9ff',1);
     star(c,tip,base,22*t,'#b47cff');
   }
   flare(c,x,y,164*sin(t*pi*.7),cyan);
   c.restore();
 }
 // 極光剣: settle, hold, then cross the opponent in a single cut. Position
 // switches at contact, so even at double speed the blade never floats by.
 function quickDraw(c,s,b,o,ms){
   const d=ms-s.spec.first,h=b.h,k=h/365;
   const hold=out(part(d,-623,-423));
   const still=pulse(d,-620,-360,0,243);
   c.save();
   c.fillStyle='rgba(1,4,13,'+still*.43+')';c.fillRect(0,0,1280,s.H);
   if(!s.sheet?.naturalWidth){c.restore();return}
   const x=d<0?b.x-22*k*hold:Math.min(1060,o.x+.85*h)+out(part(d,14,132))*34*k;
   if(s.stage)shadow(c,x,b.y,h*.55,cyan);
   if(d<0){
     const pose=d<-535?'guard':'low';
     cel(c,s,pose,x,b.y,h);
     if(pose==='low'){
       const glint=pulse(d,-331,-178,-134,-48);
       flare(c,x+.421*h,b.y-.535*h,79*k*glint,cyan,-.092);
       const v=out(part(d,-227,-38));
       flare(c,x-h*(.13+.437*v),b.y-h*(.511+.089*v),47*k*sin(pi*v),snow,-.04);
     }
   }else{
     cel(c,s,'low',x,b.y,h);
     const drift=part(d,26,245);
     c.globalAlpha*=1-drift;
     for(let j=0;j<11;j++){
       const y=b.y-3-j%4*3;
       const ex=x-(74+j*5)-drift*(30+j*14);
       stroke(c,ex,y,ex-22-26*drift,y-1,cyan+'8a',1.5);
     }
   }
   c.restore();
 }
 function divide(c,s,o,d){
   if(d<0||d>451)return;
   const k=1-part(d,87,445),flash=1-part(d,32,141);
   const y=x=>o.y-(x-o.x)*.128;
   c.save();
   c.fillStyle='rgba(1,4,12,'+flash*.975+')';c.fillRect(0,0,1280,s.H);
   c.globalAlpha*=k;
   const a=part(d,89,400)*365,b=1280-a*.37;
   for(const [w,col] of [[22,'#57ffff15'],[8,'#85fcff5e'],[2+flash*2,snow]]){
     stroke(c,a,y(a),b,y(b),col,w);
   }
   flare(c,o.x,o.y,146*flash,snow,-.128);
   const p=out(part(d,52,384));
   for(let j=0;j<15;j++){
     const x=o.x+(j*97%227-111)+p*(j*43%157-78);
     const v=(j%2?1:-1)*p*(19+j*67%131);
     stroke(c,x,y(x)+v,x+11*k,y(x+11*k)+v,j%3?cyan:snow,1.45);
   }
   c.restore();
 }
 function contact(c,s,b,o,hit,ms){
   const {spec}=s,{time,j}=hit,d=ms-time;
   if(d<-292||d>555)return;
   let kind=hit.ember?'spark':spec.kind,fire=hit.ember||spec.fire,col=tone(spec);
   if(hit.paired){
     fire=!fire;col=fire?amber:cyan;
     kind=({shadow:'white',white:'shadow',halo:'flow',flow:'halo'})[kind]||'slash';
   }
   if(kind==='spark')spark(c,b,o,j,d,amber);
   if(kind==='flow'||kind==='ground')ground(c,b,o,d,kind);
   if(kind==='halo')halo(c,o,d,col,j);
   if(kind==='bind')bind(c,o,d);
   if(kind==='white'||kind==='flow')pillar(c,o,d,kind==='white',s.eruption);
   if(kind==='inferno'){divide(c,s,o,d);return}
   const slash=!['spark','flash','white','flow','ash','burial','ground'].includes(kind);
   const heavy=spec.rare||kind==='heavy';
   const r=Math.min(263,Math.max(95,o.size*(heavy?.89:.58)));
   const tilt=kind==='thrust'?-.082:kind==='halo'?-.28:kind==='bind'?-1.24:
     kind==='draw'?-.27:kind==='shadow'?-.336:kind==='return'?.74:-.68;
   if(slash){
     c.save();c.globalCompositeOperation='lighter';
     if(kind==='wheel'||kind==='heavy'){
       const a=(j%2?1:-1),f=u=>[o.x+r*sin(pi*(u-.5)),o.y+r*a*(.31-.9*sin(pi*u))];
       edge(c,f,part(d,3,170),part(d,-90,39),31,col,fire);
     }
     yatoStyle.ink.impactLine(c,o.x,o.y,d,j%2?-tilt:tilt,col,r,!!heavy);
     if(fire&&d<228){
       const a=j%2?-tilt:tilt;
       const path=u=>[o.x+r*(2*u-1)*cos(a),o.y+r*(2*u-1)*sin(a)];
       edge(c,path,part(d,8,201),part(d,-105,43),38,red,true);
     }
     c.restore();
   }else if(kind==='ash'||kind==='burial'){
     const t=part(d,-194,0);
     const frozen=kind==='burial';
     if(frozen)s.plume(c,o,j,d,s.eruption);
     else if(s.eruption?.naturalWidth){
       plume(c,s.eruption,o.x,o.foot??o.y+o.size*.44,o.size*1.49,d,2,j%2?1:-1,pulse(d,-48,24,94,264));
     }
     c.save();c.globalAlpha*=1-part(d,0,91);
     for(let i=0;i<15;i++){
       const a=i*2.398+(frozen?-1:1)*t*1.85,v=(1-t)*r;
       ember(c,o.x+v*cos(a),o.y+v*sin(a),a+t,16,frozen?(i%3?'#83cfff':snow):(i%3?'#291c28':amber));
     }
     c.restore();
   }
   if(d<0)return;
   const t=part(d,0,heavy?380:220),fade=(1-t)**2;
   if(fade){
     c.save();c.globalAlpha*=fade;
     const light=kind==='ash'||fire?amber:col;
     const scale=kind==='spark'?.57:1;
     glow(c,o.x,o.y,scale*r*.89,light,.67);
     star(c,o.x,o.y,(heavy?112:69)*scale,light,.19+t*.79);
     ring(c,o.x,o.y,r*scale*(.18+.86*out(t)),light,6*(1-t),kind==='flash'?1:.68,-.31);
     if(kind==='flash')flare(c,o.x,o.y,368*fade,snow);
     c.restore();
   }
   fragments(c,o,d,r*.92,fire?amber:col,heavy?24:13,kind==='ash'||kind==='flow');
 }
 // A short, offset visor shot leaves the defensive pose and hand visible.
 function focus(c,s,ms){
   const {spec,H,visor}=s;
   const t=ms/(spec.end*.88);
   if(!spec.focus||t>=1||!visor?.naturalWidth)return;
   const col=tone(spec),p=out(part(t,0,.23))-part(t,.71,1)**2;
   const r=(H>1200?120:71)*p;
   if(r<2)return;
   c.save();
   if(H>1200)c.translate(0,H*.255);
   else{c.translate(448,Math.max(62,H*.137));c.scale(.65,.65)}
   c.save();polygon(c,[[0,-r+21],[1280,-r-21],[1280,r-21],[H>1200?0:91,r+18]]);c.clip();
   c.drawImage(visor,-150+71*out(t),-152,1430,477);
   gradient(c,0,-170,1280,340,[[0,'#030513ff'],[.36,'#050813a1'],[.6,'#03061500'],[1,'#090812a6']]);
   flare(c,447+420*out(t),23,155*sin(t*pi),col,-.12);
   c.translate(108+45*(1-p),16);c.globalAlpha*=p;
   if(H>1200)c.scale(1.5,1.5);
   lettering(c,spec.name,spec.kind==='power'?'パワー':spec.fire?'炎技':'剣技',1,col,69);
   c.restore();
   for(const side of [-1,1])rail(c,side*r,-21,col,side,t);
   c.restore();
 }
 function ward(c,s,b,ms){
   const {spec}=s,{first,end,kind}=spec;
   const t=part(ms,0,end),col=tone(spec),power=kind==='power';
   const k=b.h/274,p=out(part(ms,0,first)),a=pulse(ms,0,first*.7,first+48,end);
   if(kind==='guard'&&s.counter?.naturalWidth){
     const x=b.x+k*(27*p-18*out(part(ms,first,end)));
     if(spec.id==='alS33'||spec.id==='alF33'){
       for(let i=3;i;i--){
         c.save();c.globalAlpha*=a*.45/i;
         cel(c,s,'guard',x+i*k*36*p,b.y-i*6*k,b.h);c.restore();
       }
     }
     cel(c,s,'guard',x,b.y,b.h);
   }
   if(!a)return;
   c.save();c.globalAlpha*=a;
   c.translate(b.x,b.y-b.h*.46);c.scale(k,k);
   glow(c,0,-10,174,col,.28);
   if(spec.shield||kind==='guard'){
     c.save();c.translate(86*p,-19);c.scale(.61,1);c.rotate(.07);
     const r=123*p;
     ring(c,0,0,r,col,4);
     if(spec.id==='alS34'||spec.id==='alS10'||spec.id==='alF10'){
       for(let i=0;i<6;i++){
         const a=i*pi/3-t;
         stroke(c,r*cos(a),r*sin(a),r*cos(a+pi*2/3),r*sin(a+pi*2/3),col,2.5);
       }
       glow(c,0,0,r,col,.28);
     }
     for(let j=0;j<6;j++){
       const angle=pi/3*j+t;
       const f=u=>[r*.91*cos(angle+u),r*.91*sin(angle+u)];
       ribbon(c,f,0,1,12,col,.96,true);
       star(c,...f(.97),13,col,t);
     }
     c.restore();
   }
   for(let i=0;i<(power?42:20);i++){
     const u=(t+i*.618)%1,r=113-48*u,x=r*cos(i*3+t*3),y=99-212*u;
     ember(c,x,y,-1.36,(power?15:9)*sin(u*pi),i%4?col:snow);
   }
   for(const j of [0,1]){
     const angle=ms*.009+j*pi;
     const path=u=>[127*p*cos(angle+u*3),96-181*t+42*sin(angle+u*3)+j*39];
     ribbon(c,path,0,1,power?22:11,col,.78);star(c,...path(1),18,col);
   }
   if(power)flare(c,0,-85,pulse(t,.12,.45,.55,.95)*169,col);
   c.restore();
 }
 function render(c,s,ms){
   const {spec,H}=s;
   if(ms<0||ms>=spec.ms)return;
   c.save();c.lineCap=c.lineJoin='round';
   if(spec.reduced){
     c.globalAlpha*=pulse(ms,0,spec.first,spec.last+30,spec.end);
     const units=s.hits.length?s.units.filter(u=>s.hits.some(h=>h.i===u.i)):[{x:s.body.x,y:s.body.y-s.body.h*.44}];
     for(const u of units){
       glow(c,u.x,u.y,82,tone(spec),.45);
       ring(c,u.x,u.y,49,tone(spec),3,.63,-.32);
     }
     c.restore();return;
   }
   if(ms<spec.end&&(!spec.rare||ms>spec.cutMs*.35)){
     const field=s.stage||s,b=field.body,o=field.units.find(u=>u.i===s.foe.i)||s.foe;
     c.save();
     if(s.stage){
       c.globalAlpha*=pulse(ms,spec.cutMs*.37,spec.cutMs*.78,spec.end-186,spec.end);
       const stop=spec.kind==='inferno'?spec.first-418:Infinity;
       environment(c,s,ms>stop&&ms<spec.first?stop:ms);
       enemies(c,s,ms);
     }else if(spec.attack){
       const alpha=(spec.rare?.64:.21)*pulse(ms,0,98,spec.last+44,spec.end);
       c.fillStyle='rgba(3,6,22,'+alpha+')';c.fillRect(0,0,1280,H);
     }
     if(!spec.attack||spec.shield)ward(c,s,b,ms);
     if(spec.kind==='burial')s.plant(c,b,ms);
     else if(spec.kind==='inferno')quickDraw(c,s,b,o,ms);
     else if(spec.attack){
       bridge(c,s,b,o,ms);
       actor(c,s,b,o,ms);
     }
     for(const hit of s.hits){
       const u=field.units.find(unit=>unit.i===hit.i);
       if(u)contact(c,s,b,u,hit,ms);
     }
     c.restore();
   }
   cut(c,s,ms);
   if(spec.focus)focus(c,s,ms);
   notice(c,s,ms);
   c.restore();
 }
 return {render,movement,layout};
})();

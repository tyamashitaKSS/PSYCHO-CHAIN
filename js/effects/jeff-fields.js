'use strict';
// Orbits run on the same logical clock as the card and the damage numbers.
// Nothing in these painters mutates game state, even when seeking backwards.
const jeffFields=(()=>{
 const {TAU,clamp,part,out,mix,envelope,ready,weapons,blue,sky,gold,ivory,red,rose,
  rect,cover,prop,line,ring,glow,glint,star,arc,sweep,sparks,shock,burst,rush,title,panel}=jeffArt;
 const {sin,cos,PI,max,min,abs,floor}=Math;
 const hue=[blue,gold,sky,'#ff9a2c','#ff7eb4','#ff452f','#81bbff','#bc68ff','#ff8b24',sky,'#14ccd6','#ff9221','#635bff'];
 const dark='#020720',indigo='#102679';
 const weapon=(art,i)=>art[weapons[i]];
 const cy=h=>min(h*.5,max(360,h*.39));
 function fade(c,a,paint){
  if(a<=0)return;
  c.save();c.globalAlpha*=clamp(a);paint();c.restore();
 }
 function astrolabe(c,x,y,r,pitch,spin,ink,divs=12){
  if(r<4)return;
  c.save();c.translate(x,y);c.scale(1,pitch);c.rotate(spin);
  const w=max(.65,r/200);
  ring(c,0,0,r,1,ink,1.6*w);ring(c,0,0,.94*r,1,ink,w);
  ring(c,0,0,.726*r,1,ink,w);
  ring(c,0,0,.67*r,1,ivory,w*.6);
  for(let j=0;j<divs;j++){
   const a=TAU/divs;
   c.rotate(a);
   line(c,.71*r,0,1.055*r,0,ink,1.3*w);
   glint(c,r,0,.095*r,.023*r,0,ivory);
   line(c,.666*r,0,cos(a*2)*.666*r,sin(a*2)*.666*r,ink,w*.58);
   ring(c,0,0,.895*r,1,ink,2.4*w,0,.07*a,.62*a);
   for(let k=1;k<5;k++){
    const angle=a*k/5,l=k===3?.045:.02;
    line(c,cos(angle)*r,sin(angle)*r,cos(angle)*r*(1-l),sin(angle)*r*(1-l),ink,w);
   }
  }
  c.restore();
 }
 // A rotating constellation uses actual relic art in hand order, with the
 // rarer twelve-pillar version opening all twelve seats at once.
 function corona(c,art,order,x,y,r,aspect,t,build,collapse){
  const s=out(build),q=collapse*collapse,spin=t*.00054+(s-1)*1.85+q*.63;
  const radius=r*(.5+.5*s)*(1-.89*q);
  if(build<=0||collapse>=1)return;
  fade(c,clamp(build*3)*(1-q),()=>{
   glow(c,x,y,radius*1.5,indigo,.83,aspect);
   astrolabe(c,x,y,radius*.85,aspect,-spin*.7,gold);
   ring(c,x,y,radius,aspect,sky,1.4);
   ring(c,x,y,radius*1.04,aspect,ivory,.77);
   for(let i=0;i<order.length;i++){
    const a=TAU*i/order.length-PI*.5+spin;
    const p=out(clamp(build*1.6-i*.6/order.length));
    const d=(1.68-.68*p)*radius;
    const u=x+cos(a)*d,v=y+sin(a)*aspect*d;
    const ink=hue[order[i]];
    const size=min(180,r*.54+22)*(1+.115*sin(a))*(1-.4*q);
    glow(c,u,v,size*.55,ink,p*.94);
    prop(c,weapon(art,order[i]),u,v,size,a+PI*.5,p);
    star(c,u+cos(a)*size*.46,v+sin(a)*size*.46,11+sin(a*2+t*.011)*6,gold,p);
    if(p<.92||q>.025)arc(c,u,v,x,y,1.1,i+floor(t/62),i%2?gold:blue,p);
   }
  });
 }
 function motes(c,t,y,ink,n=42,reverse=false){
  c.save();c.globalCompositeOperation='lighter';
  for(let i=0;i<n;i++){
   const f=(i*.38197+t*.00056*(1+(i%7)*.13))%1;
   const px=(i*331.17+f*166)%1310,py=y+(reverse?f-.5:.5-f)*808;
   glint(c,px,py,5+i%6*2,1+i%3*.7,reverse?1.44:-1.44,i%4?ink:ivory,.8*sin(PI*f));
  }
  c.restore();
 }
 function ceremony(c,state,t){
  const {h,ms,complete,transform,order,art}=state;
  if(t<0||t>=ms)return;
  const y=cy(h),release=ms-482;
  const seam=out(part(t,0,232))*(1-part(t,release+127,ms-88)**2);
  const build=part(t,100,638),collapse=part(t,release-102,release+91);
  const seed=floor(t/52);
  rect(c,0,0,1280,h,dark,.81*envelope(t,0,155,release+109,ms));
  if(!ready(art.consentes))glow(c,420,y,660,blue,.64);
  panel(c,art.consentes||art.olympus,y,seam,gold,()=>{
   const reach=out(part(t,20,480));
   // Forks catch the current in Jeff's open hand before he calls the relics.
   for(let j=0;j<5;j++){
    const a=1.27*j-t*.0018;
    arc(c,165+cos(a)*245,162+sin(a)*209,165,164,1.14+reach,seed+j,blue,reach*.83);
   }
   star(c,165,164,46+reach*69+16*sin(t*.028),sky,.94);
   star(c,551,-239,24,gold,.92,t*.001);
   star(c,340,-230,17,sky,reach);
   fade(c,.54*reach,()=>astrolabe(c,300,-225,274,1.02,t*.00034,gold));
   const center=906;
   glow(c,center,-24,405,dark,.96);
   corona(c,art,order,center,-20,250,.97,t,build,collapse);
   const second=complete&&(!transform||t>=941);
   const swap=transform&&complete?min(1,abs(t-941)/93):1;
   fade(c,part(t,276,421)*swap*part(t,release+163,release+31),()=>{
    glow(c,center,-16,372,dark,.99,.36);
    title(c,center,-11+(1-swap)*23,second?'十二柱集結':'コンセンテス・ディ',
     second?'オリュンポス':'メガーロス！',650,second?86:63,gold);
    if(!second){
     c.fillStyle=ivory;c.font='italic bold 31px Georgia,serif';c.textAlign='center';
     c.shadowBlur=8;c.shadowColor=dark;c.fillText('μεγάλος！',center,75);
    }
   });
   motes(c,t,0,gold,47);
   if(complete&&transform)shock(c,center,-23,(t-921)/345,361,sky,.87);
   if(collapse)arc(c,167,161,center,-25,6,seed,sky,sin(PI*collapse));
   if(t>release)rush(c,center,-25,(t-release)/370,gold);
  });
  const age=t-release;
  if(age>=0){
   const p=age/481,k=1-p;
   glow(c,906,y-21,710,blue,k);
   burst(c,906,y-21,age,240,gold);
   shock(c,906,y-21,p,1040,sky,.79);
   glint(c,795,y-20,920,44*k,-.06,ivory,k*k);
  }
 }
 function opening(c,{s,h,art},t){
  const {kind,cutMs,name,max:full}=s;
  if(t<0||t>=cutMs)return;
  const y=cy(h),p=t/cutMs;
  const rain=kind==='poseidon',hunt=kind==='artemis',war=kind==='ares',spear=kind==='hades';
  const ink=hue[s.icon]||sky;
  const stamp=floor(t/58),seam=out(clamp(p*4.4))*out(clamp((1-p)*4.6));
  const caption=({ares:'アレス',artemis:'アルテミス',poseidon:'ポセイドン',
   overload:'ライトニング　× '+s.bolts,hades:'十三番目の神',zeus:full?'十二柱集結':'ゼウス'})[kind];
  const [x,v,width]=rain?[341,21,534]:hunt||war?[925,42,588]:spear?[860,210,587]:
   kind==='zeus'?[325,176,563]:[346,91,565];
  rect(c,0,0,1280,h,dark,.77*seam);
  panel(c,art[s.portrait],y,seam,ink,()=>{
   if(kind==='zeus'){
    const j=part(t,0,cutMs*.76);
    for(let i=0;i<4;i++){
     const a=1.55*i-2*j;
     arc(c,558+cos(a)*441,205-360+sin(a)*292,558,-155,1+2*j,stamp+i,full&&i%2?gold:blue,j);
    }
    star(c,558,-155,48+86*j*j,gold,.9,-j*.72);
    star(c,913,-232,44,sky,j,.1);
    glint(c,908,-232,142,4,-.35,sky,j);
    if(j>=1)ring(c,558,-155,98*(1-p)/.24,.72,sky,3.8);
   }else if(spear){
    fade(c,.86,()=>astrolabe(c,931,-273,156,1,p*.73,sky));
    star(c,887,60,45+54*p,sky,.91,.29);
    glint(c,889,55,480,8,.277,ivory,.81*p);
    glint(c,441,-215,73,2.3,.4,sky,.91*p);
   }else if(hunt){
    fade(c,.72,()=>astrolabe(c,365,-112,203,1,p*.65,ivory));
    const q=out(clamp(p*1.32));
    glint(c,578,-18,584,4.5*q,0,sky,.88*q);
    star(c,658,-18,24+94*q,ivory,q,-.6*p);
   }else if(war){
    star(c,325,-54,63,rose,.8,p);
    sweep(c,114,96,350,.56,-1.1,-p*1.8,2.2,17,red,.93);
    sparks(c,266,218,p,371,gold,66,3,-.2);
   }else if(rain){
    for(let i=0;i<3;i++)sweep(c,808,310,314+i*41,.65,-.66,p*1.7+.02*i,2.8,9,sky,.79);
    star(c,1044,-211,93,gold,.9,.12+p);
   }else{
    const r=245*(1-p*.53);
    fade(c,.77,()=>astrolabe(c,870,-169,r,.52,-p*1.8,gold));
    for(let i=0;i<7;i++){
     const a=i*TAU/7+p*2.2;
     arc(c,870+r*1.91*cos(a),-169+r*1.16*sin(a),870,-169,2+p*2.6,stamp+i,i%3?blue:gold,.86);
    }
    star(c,870,-169,126+60*p,sky,.88,-p*.35);
   }
   motes(c,t,0,war?gold:ink,47,rain);
   const a=out(part(p,.12,.37));
   fade(c,a,()=>{
    glow(c,x,v,377,dark,.92,.49);
    title(c,x+52*(1-a),v,name,caption,width,spear||full?84:72,war?rose:rain?gold:ink);
   });
  },war||rain?1:-1);
 }
 // A two-stage storm. The relics become conductors above the actual target,
 // then the front collapses into one sustained channel at the registered hit.
 function storm(c,state,t,target){
  const {s,h,art}=state;
  const age=t-s.first,seed=floor(t/57),full=s.max;
  const a=envelope(t,s.cutMs-110,s.cutMs+96,s.final+55,s.ms);
  const x=target.x,y=target.y,ox=min(966,max(x-75,629)),oy=max(130,y-211);
  const q=part(age,full?-550:-241,0);
  fade(c,a,()=>{
   if(full){
    fade(c,.52*part(age,260,-75),()=>cover(c,art.olympus,0,0,1280,h));
    const close=part(age,-144,13);
    corona(c,art,all,ox,oy,233,.52,t,part(t,s.cutMs-126,s.cutMs+159),close);
    if(age<40){
     for(let i=0;i<12;i++){
      const angle=i*TAU/12+t*.00054-PI*.5;
      const r=233*(1-.87*close);
      const u=ox+cos(angle)*r,v=oy+sin(angle)*r*.52;
      const lift=clamp((q-i*.044)*3);
      arc(c,u+146*cos(angle),-27,u,v,1.7,seed+i,i%3?blue:gold,lift*(1-close));
     }
    }
    motes(c,t,y,gold,53,true);
   }else{
    fade(c,.91,()=>astrolabe(c,x,min(y-80,118),164,.34,t*.0025,gold));
   }
   const r=full?345:201;
   const apex=full?ox:x,level=full?oy:min(y-80,118);
   for(let i=0;i<3;i++){
    sweep(c,apex,level,r*(.9-i*.17),.28,0,t*.006+i*2,3.3,10+i*2,i%2?gold:blue,part(age,229,0));
   }
   star(c,apex,level,32+q*r*.39,sky,.96);
   const drop=part(age,-159,0)**2;
   const endX=mix(apex,x,drop),endY=mix(level,y,drop);
   prop(c,weapon(art,0),endX,endY-(full?121:72)*drop,full?397:226,PI,part(age,185,25)*q);
   if(age<0&&drop>.015){
    arc(c,apex,level,endX,endY,6,seed,gold);
    star(c,endX,endY,71+drop*63,sky,.9);
   }
  });
 }
 const all=Array.from({length:12},(_,i)=>i);
 function column(c,target,age,seed,force,wide,full=false){
  const {x,y,h}=target,ground=y+min(80,h*.3);
  const stay=full?386:wide?246:163;
  if(age<0||age>=stay)return;
  const p=age/stay,k=1-p*p,s=seed+floor(age/49);
  const width=(4.5+force*7)*(full?2.05:1)*(.85+.15*cos(age*.081));
  const angle=sin(seed*9)*.12;
  const reach=full?358:123+82*force;
  const hot=force>=.8;
  const n=full?9:wide?5:force>.5?3:1;
  fade(c,k,()=>{
   if(wide){
    glow(c,x,y*.37,reach*.88,blue,.99,1.7);
    glint(c,x,y*.31,y*.92,reach*.25*(1-p),PI*.5,sky,.56);
   }
   for(let i=0;i<n;i++){
    const a=angle+i*2.4+.28*p;
    const u=x+sin(a)*reach*(i?1.23:.4);
    const v=x+(i?sin(a)*reach*.24:0);
    const w=width*(i?.19+(i%3)*.069:1)*(1-p*.59);
    arc(c,u,-20,v,ground,w,s+i*93,i&&hot&&i%3===1?gold:blue,.99,i?.128:.086);
    if(i>0&&wide){
     glint(c,v,ground,reach*.22,w,-.06,ivory,k);
     arc(c,v,ground,v+cos(a)*reach*.63,ground+sin(a)*44,w*.38,s-54-i,sky,.89);
    }
   }
   c.save();c.globalCompositeOperation='lighter';
   if(hot)glow(c,x,ground,reach,gold,.82,.38);
   if(wide)glint(c,x,y*.32,y*.78,width*1.16,PI*.5,ivory,k);
   for(let j=0;j<(wide?3:1);j++){
    const py=mix(ground,y*.11,(p*.74+.32*j)%1);
    sweep(c,x,py,(.42+.13*j)*reach,.22,.04,tauPhase(p,j),-4.56,14,j===1?gold:sky,.88);
   }
   c.restore();
  });
 }
 function tauPhase(p,j){return p*7-j*2.1}
 // Fingertip locations measured in the two mirrored pose sheets. The
 // raised hand and the extended arm have different centres of discharge.
 function hand(hero,s,t){
  const release=t>=s.snapAt;
  const [u,v]=s.mega?(release?[.343,-.394]:[.145,-.47]):
   release?[.318,-.202]:[.197,-.722];
  return {x:hero.x+hero.h*u,y:hero.y+hero.h*v};
 }
 function electricity(c,state,hit,target,age){
  const {s,hero}=state;
  const {x,y,h}=target;
  const heavy=s.max&&!hit.extra;
  const last=hit.at===s.final;
  const over=s.kind==='overload';
  const zeus=s.kind==='zeus'&&!hit.extra;
  const main=!hit.extra||over&&last;
  const force=clamp(.22+.49*Number(s.mega)+min(1,s.charge/23)*.46+Number(zeus||over&&last));
  const cast=s.kind==='bolt'&&!hit.extra;
  const origin=cast&&hand(hero,s,hit.at+age);
  const seed=hit.index*13+hit.i*37+(hit.extra?125:4);
  if(age<0){
   if(age< -137)return;
   const q=part(age,-137,0);
   const u=cast?origin.x:x-65+sin(seed)*96,v=cast?origin.y:0;
   if(!zeus){
    const px=mix(u,x,q*q),py=mix(v,y,q*q);
    arc(c,u,v,px,py,1.4+q*force*2,seed,blue,.9,.06);
    star(c,px,py,20+28*q,sky,q);
    ring(c,x,y+min(80,h*.3),88-19*q,.26,sky,1.8*q);
   }
   return;
  }
  const wide=zeus||main&&(force>.59||over);
  if(cast&&age<130)arc(c,origin.x,origin.y,x,y,3+5*force,seed+floor(age/39),blue,1-age/130,.09);
  column(c,target,age,seed,force,wide,heavy);
  const r=heavy?292:zeus||over&&last?201:main?90+force*68:79;
  if(heavy||zeus||main){
   shock(c,x,y+min(80,h*.3),age/(heavy?470:292),r*2.12,sky,.27);
   if(wide)shock(c,x,y,(age-54)/(heavy?442:248),r*1.36,gold,.87);
   if(heavy){
    rush(c,x,y,age/421,sky);
    glint(c,x,y,1023,22,-.07,gold,part(age,225,0));
    sparks(c,x,y+32,age/538,533,gold,82,44,.25);
   }
  }
  burst(c,x,y,age,r,main&&s.mega?gold:sky,seed);
 }
 function focus(c,state,t){
  const {s,hero,art}=state;
  const {h}=hero;
  const {x:u,y:v}=hand(hero,s,t);
  const p=part(t,0,s.first),a=envelope(t,0,s.first*.46,s.first,s.first+143);
  if(a<=0)return;
  const intense=s.mega||s.charge>=10;
  const r=(clamp(s.charge/25)*36+(intense?101:56))*(s.mega&&t<s.snapAt?.63:1);
  if(intense)fade(c,a*.69,()=>astrolabe(c,hero.x,hero.y+h*.32,h*.64,.31,t*.003,sky));
  glow(c,u,v,r*1.43,blue,a);
  for(let i=0;i<(intense?6:3);i++){
   const angle=t*.003+2.4*i;
   const d=r*(1.3-.68*p)*(1+i*.088);
   arc(c,u+cos(angle)*d,v+sin(angle)*d,u,v,1+i%2,i*8+floor(t/55),intense&&i===2?gold:blue,a);
  }
  if(s.n===18)prop(c,weapon(art,0),u,v,193,-.42+2*p*p,a);
  star(c,u,v,17+p*r*.76,intense?gold:sky,a,p);
 }
 function discharge(c,{s,hero},t,target){
  const age=t-s.snapAt;
  if(!target||age<0||age>=232)return;
  const {x,y}=hand(hero,s,t);
  const q=age/232,k=1-q;
  star(c,x,y,129*k*k,ivory,k,.34+q);
  shock(c,x,y,q,163,sky,.6);
  sparks(c,x,y,q,93,gold,13,1,.12);
  // Connect the hand to the first strike once, including the bow and spear.
  if(s.kind!=='bolt'&&age<114){
   arc(c,x,y,target.x,target.y,4.1*k,floor(age/37),sky,1-age/114,.062);
  }
 }
 function reactor(c,state,t){
  const {s,h}=state,age=t-s.first;
  const x=708,y=max(108,min(204,h*.18));
  const spin=t*.005,unleash=part(t,s.final-109,s.final+119);
  const a=envelope(t,s.cutMs-87,s.first-69,s.final+42,s.ms);
  const r=144+min(1,s.bolts/23)*77;
  fade(c,a,()=>{
   const rad=r*(1-.76*unleash);
   glow(c,x,y,rad*1.83,blue,.94);
   astrolabe(c,x,y,rad,.53,-spin*.4,gold);
   for(let i=0;i<6;i++){
    const angle=i*TAU/6+spin*.86;
    const u=x+cos(angle)*rad,v=y+sin(angle)*rad*.53;
    star(c,u,v,26,sky);
    arc(c,u,v,x,y,1.9,floor(t/54)+i,gold);
    sweep(c,x,y,rad*(.73+i*.09),.42,-.13,angle,2.4,15,blue,.9);
   }
   star(c,x,y,114+sin(t*.021)*23,ivory,.93,spin);
   const n=floor((t-s.first)/106);
   if(age>=0&&t<s.final+14){
    for(const hit of s.contacts){
     const target=state.targets.get(hit.i);
     if(!target||abs(t-hit.at)>51)continue;
     arc(c,x,y,target.x,target.y,4.2,n*6+hit.i,sky,.98);
    }
   }
  });
  if(s.bolts)shock(c,x,y,(t-s.final)/434,826,sky,.67);
 }
 function cross(c,state,hit,target,age){
  const {s,art}=state,divine=s.kind==='ares';
  const flash=s.kind==='flash';
  const {x,y}=target,seed=hit.index;
  const last=hit.at===s.mainEnd;
  const size=(divine?317:flash?283:211)*(last?1.21:1);
  const angle=flash?[.59,-.47,.06][seed%3]:[.94,-1.1,.38,-.42,1.76][seed%5];
  const ink=flash?blue:divine||s.icon===5?red:gold;
  const p=part(age,-169,131),a=envelope(age,-191,-133,28,238);
  if(age<=237){
   c.save();c.translate(x,y);c.rotate(angle);
   const k=part(age,-95,95),u=size*2*(k-.5);
   glow(c,u,0,size*.42,ink,a);
   prop(c,weapon(art,flash?0:5),u-size*.19,-18,size*.89,PI*.5+(p-.5)*.77,a);
   if(age>=-99){
    glint(c,u,0,size*.83,22,0,ink,a);
    glint(c,u,0,size*.73,6,0,ivory,a);
    sweep(c,0,size*.9,size,.88,0,-2.7+k*1.33,1.36,size*.07,ink,a);
    if(flash)arc(c,u-size,0,u,0,3.4,seed+5,blue,a,.061);
   }
   c.restore();
  }
  burst(c,x,y,age,last?167:104,ink,seed);
  if(last){
   shock(c,x,y,age/344,size*.93,divine?gold:sky,.7);
   if(flash)column(c,target,age,seed,s.mega?.88:.46,true);
   if(divine){
    sparks(c,x,y,age/358,353,gold,47,6,.24);
    rush(c,x,y,age/306,red,seed);
   }
  }
 }
 function arrow(c,state,hit,target,age){
  const {hero,s,art}=state;
  const {x,y}=target,u=hero.x+hero.h*.47,v=hero.y-hero.h*.18;
  const big=s.kind==='artemis';
  const p=part(age,big?-240:-194,0)**2,a=envelope(age,big?-277:-306,-141,22,181);
  const d=Math.hypot(x-u,y-v),angle=Math.atan2(y-v,x-u);
  c.save();c.translate(u,v);c.rotate(angle);
  if(big){
   for(let i=1;i<=3;i++){
    const r=119-.18*i*abs(age);
    ring(c,d*i/4,0,max(0,r),.34,sky,3*a,PI*.5);
   }
  }
  prop(c,weapon(art,6),0,0,big?314:204,0,a);
  glint(c,d*.5,0,d*.52,1.55,0,ivory,a*.53);
  if(a){
   const len=d*p,tail=min(d*.79,len+77);
   glow(c,len,0,114,sky,a);
   glint(c,len-tail*.5,0,tail*.61,big?19:12,0,blue,a);
   glint(c,len-tail*.5,0,tail*.59,big?8:5,0,ivory,a);
   for(const side of [-1,1])glint(c,len-11,side*7,19,4,-.41*side,ivory,a);
   star(c,len,0,big?61:37,sky,a);
  }
  c.restore();
  if(age<86)fade(c,a,()=>astrolabe(c,x,y,(big?156:101)*(1.48-.65*p),1,p*PI*.31,ivory,8));
  if(age>=0){
   const k=part(age,273,0);
   glint(c,x,y,549,19*k,angle,sky,k);
   glint(c,x,y,448,8*k,angle,ivory,k);
   if(big)for(let i=0;i<3;i++)shock(c,x+41*i,y,(age-i*51)/288,240,sky,1);
   burst(c,x,y,age,big?189:122,blue,hit.i);
   sparks(c,x,y,age/365,311,ivory,41,6,.14);
  }
 }
 function wave(c,state,t){
  const {s,hero}=state;
  const level=hero.y+hero.h*.37;
  const age=t-s.first;
  const reach=out(part(age,-276,214)),a=envelope(t,s.cutMs-86,s.first-118,s.final+13,s.ms);
  fade(c,a,()=>{
   const front=hero.x-25+reach*1260;
   // Travelling crests curl over the lineup in three depths.
   for(let i=0;i<3;i++){
    const top=level+31*i;
    const f=front-i*101;
    c.beginPath();c.moveTo(0,top+127);
    for(let x=0;x<f;x+=14){
     const v=top-34*sin(x*.014-t*.012+i)-cos(x*.0089+t*.007)*18-89*part(x,f-193,f);
     c.lineTo(x,v);
    }
    c.lineTo(f,top+140);c.closePath();
    const g=c.createLinearGradient(0,top-110,0,top+140);
    g.addColorStop(0,'#affffeae');g.addColorStop(.24,'#1bdbef96');g.addColorStop(.64,'#0749c770');g.addColorStop(1,'#05112f00');
    c.fillStyle=g;c.fill();
    sweep(c,f-15,top-41,186,.53,-.49,2.61,3.77,32,i%2?sky:'#09c8ee',.9);
    for(let k=0;k<7;k++)glint(c,(k*202+t*.88+i*55)%max(1,f),top+sin(t*.009+k*5)*30,59,3,-.14,ivory,.83);
   }
   for(let i=0;i<47;i++){
    const phase=(t*.002+i*.213)%1;
    const x=(i*241+phase*213)%max(1,front);
    const y=level-38-103*sin(PI*phase)*(1+.64*(i%4));
    glint(c,x,y,7+i%4,2.1,-.71,ivory,.71*sin(PI*phase));
   }
  });
 }
 function trident(c,state,hit,target,age){
  const {art,s}=state;
  const {x,y}=target,random=s.kind==='relic';
  const angle=random?[.65,.13,-.44][hit.index%3]:(hit.index%2?-.27:.39);
  const p=part(age,-141,4),k=envelope(age,-160,-75,0,152);
  const len=308;
  if(k){
   c.save();c.translate(x,y);c.rotate(angle);
   const tail=mix(-411,38,p*p);
   glint(c,0,tail-131,245,25,PI/2,sky,k);
   prop(c,weapon(art,10),0,tail-133,len,PI,k);
   for(let i=-1;i<=1;i++)glint(c,32*i,tail-164,186,4,PI/2,ivory,k*.77);
   c.restore();
  }
  if(!random)arc(c,x+118,-10,x,y,4.3,hit.index*28,blue,envelope(age,-28,-4,81,149));
  shock(c,x,y+36,age/287,201,sky,.37);
  burst(c,x,y,age,113,sky,hit.index);
  sparks(c,x,y+42,age/307,186,ivory,20,hit.i,.76);
 }
 // A blue lance is borrowed for one thrust. Align the point on the foe,
 // then leave the opposite edges of the portal turning as the spear recedes.
 function hades(c,state,hit,target,age){
  const {hero,art}=state,{x,y}=target;
  const phase=part(age,-282,0),a=envelope(age,-286,-190,71,305);
  const k=phase**3,px=mix(hero.x+61,x+44,k),py=mix(hero.y-96,y,k);
  const trail=Math.atan2(y-hero.y+96,x-hero.x);
  fade(c,envelope(age,-276,-106,141,485),()=>{
   glow(c,x,y,361,indigo);
   const r=154-65*k+104*part(age,82,454);
   c.save();c.translate(x,y);c.rotate(trail);
   c.fillStyle='#01071edb';c.beginPath();c.ellipse(0,0,r*.41,r,0,0,TAU);c.fill();
   ring(c,0,0,r, .41,sky,5,PI*.5);
   for(let i=0;i<4;i++){
    const t=age*.008+i*1.56;
    sweep(c,0,0,r+i*14,.42,PI*.5,t,3.74,24,i%2?blue:sky,.86);
   }
   c.restore();
  });
  if(ready(art.duelist)&&a>0){
   const u=art.duelist.naturalWidth/1536;
   const scale=min(1.08,max(.61,hero.h/305));
   const crouch=phase<.43,lean=age>96;
   const [sx,sy,w,h,cx,cy]=crouch?[0,0,490,449,476,269]:lean?[1021,623,515,332,496,98]:[495,98,546,354,534,102];
   for(let i=2;i>=0;i--){
    c.save();c.globalAlpha*=a*(i?.17:1);c.translate(px-i*55,py-i*13);
    c.rotate(trail*.64);c.scale(scale,scale);
    c.drawImage(art.duelist,sx*u,sy*u,w*u,h*u,-cx,-cy,w,h);c.restore();
   }
  }
  glint(c,px-196,py-196*sin(trail),387,22,trail,blue,a);
  star(c,px,py,113,sky,a);
  if(age<0)return;
  for(let i=-1;i<=1;i++){
   glint(c,x,y,1164,22,trail+i*.067,blue,part(age,290,0));
   glint(c,x,y,1164,7,trail+i*.067,ivory,part(age,250,0));
  }
  rush(c,x,y,age/431,sky);
  burst(c,x,y,age,243,sky,1);
  shock(c,x,y,age/533,461,blue,.92);
  sparks(c,x,y,age/531,512,ivory,69,6,.67);
 }
 // Toss the actual forged object. For a returning blade the outgoing stroke
 // and its backstroke share a single trajectory, even when both beats land.
 function pitch(c,{hero,s,art},hit,target,age){
  const {x,y}=target,reverse=s.kind==='return',knife=s.kind==='knife';
  const trial=s.kind==='trial',back=reverse&&s.directCount>1;
  const ink=knife?sky:reverse?'#ff9639':trial?blue:gold;
  const ux=hero.x+hero.h*.23,uy=hero.y-hero.h*(knife?.11:.32);
  const size=knife?144:reverse?215:268;
  const icon=knife||reverse?9:s.order?.length?s.order.at(-1)+1:5;
  const dir=Math.atan2(y-uy,x-ux);
  const gap=s.mainEnd-s.first;
  if(hit.index===0){
   // At age=0 and again at age=gap the point lies on the target.
   const duration=knife?184:reverse?239:309;
   const pos=t=>{
    if(t<0){
     const p=part(t,-duration,0)**1.58;
     return [mix(ux,x,p),mix(uy,y,p)-sin(p*PI)*(knife?18:91),dir+(p-1)*(knife?.04:reverse?5.7:2.53)];
    }
    if(back){
     const f=part(t,0,gap);
     if(t<=gap)return [x+166*sin(PI*f),y-66*sin(TAU*f),dir+PI*f];
     const p=out(part(t,gap,gap+208));
     return [mix(x,ux,p),mix(y,uy,p)+sin(p*PI)*57,dir+PI+p*2.26];
    }
    const p=out(part(t,0,187));
    return [x+p*171,y+p*68,dir+p*(knife?.06:1.46)];
   };
   const end=back?gap+215:201;
   const a=envelope(age,-duration-72,-duration+49,end-136,end);
   if(a>0){
    const [u,v,tilt]=pos(age);
    if(!knife&&!reverse){
     const charge=part(age,-duration-58,-85);
     fade(c,part(age,0,-122)*a,()=>astrolabe(c,ux,uy,91+charge*46,1,charge*1.66,ink,6));
    }
    glow(c,u,v,size*.67,ink,a*.67);
    let px=u,py=v;
    for(let i=1;i<=8;i++){
     const [xx,yy,b]=pos(age-12*i),k=1-i*.1;
     fade(c,a*k,()=>{
      line(c,xx,yy,px,py,ink,17*k);
      line(c,xx,yy,px,py,ivory,4.8*k);
     });
     if(i%3===0)prop(c,weapon(art,icon),xx,yy,size,b+PI/2,.29*k*a);
     px=xx;py=yy;
    }
    prop(c,weapon(art,icon),u,v,size,tilt+PI/2,a);
    star(c,u+cos(tilt)*size*.4,v+sin(tilt)*size*.4,38,ink,a,tilt+.4);
    if(reverse){
     sweep(c,u,v,112,.67,.5,tilt-2.32,3.12,17,ink,a);
    }else if(trial){
     for(const side of [-1,1])arc(c,u-99,v+81*side,u+54,v,2,floor(age/38)+side,sky,a);
    }
   }
  }
  if(age<0)return;
  shock(c,x,y,age/286,knife?127:214,ink,.58);
  glint(c,x,y,knife?333:258,12,dir+(hit.index?-.58:.12),ivory,part(age,148,0));
  burst(c,x,y,age,knife?105:155,ink,hit.index);
  if(trial)sparks(c,x,y,age/291,281,gold,46,2);
 }
 // Make charge readable before the damage number. The spokes converge on
 // the fingertips, then conduct to each impact along the same release line.
 function conduct(c,state,t){
  const {hero,s,targets}=state;
  const level=clamp(s.charge/25);
  const chain=s.n===3||s.n===17,discharge=s.kind==='discharge';
  if(!chain&&!discharge&&s.kind!=='bolt')return;
  const {x:oriX,y:oriY}=hand(hero,s,t);
  const age=t-s.first;
  const q=part(t,0,s.first),a=envelope(age,-s.first,-116,7,183);
  if(level>.01&&!discharge&&a>0){
   const r=(1.33-.62*q)*hero.h*.58;
   fade(c,a*level,()=>{
    for(let i=0;i<8;i++){
     const u=i*PI/4+t*.0036;
     const px=oriX+r*cos(u),py=oriY+r*sin(u);
     glint(c,px,py,38+q*44,7,u,ivory);
     sweep(c,oriX,oriY,r+(i%2)*29,1,0,u-.56,.5,7,gold);
     if(i%2)arc(c,px,py,oriX,oriY,1.67+level*1.55,i+floor(t/54),gold);
    }
    shock(c,oriX,oriY,age/187,327,gold,.96);
   });
  }
  if(discharge){
   const radius=hero.h*.64,a=envelope(t,0,140,s.final+18,s.ms);
   fade(c,a,()=>{
    astrolabe(c,oriX,oriY,radius,.67,t*.0021,sky,6);
    for(let j=0;j<6;j++){
     const b=j*PI/3+t*.0021;
     star(c,oriX+radius*cos(b),oriY+radius*.67*sin(b),27,sky,1,b);
    }
   });
  }
  for(const hit of s.contacts){
   if(hit.extra&&!discharge)continue;
   const target=targets.get(hit.i),age=t-hit.at;
   if(!target||age< -155||age>218)continue;
   const {x,y}=target;
   const seed=floor(t/46)+hit.i*73;
   const power=envelope(age,-154,-6,18,196);
   if(chain||discharge){
    const direction=hit.index%2?-1:1;
    const midX=mix(oriX,x,.52);
    const midY=mix(oriY,y,.52)-direction*(s.n===17?165:87);
    const p=part(age,-154,0);
    const angle=p*PI*2;
    const j=midY+sin(angle)*52;
    const u=mix(oriX,midX,min(1,p*2)),v=mix(oriY,j,min(1,p*2));
    arc(c,oriX,oriY,u,v,3.4,seed,direction>0?blue:sky,power);
    if(p>.5)arc(c,u,v,mix(u,x,p*2-1),mix(v,y,p*2-1),3,seed+11,blue,power);
    star(c,u,v,49,sky,power,angle);
    if(age>=0)shock(c,u,v,age/194,127,sky,.83);
   }else if(s.n===2){
    for(const d of [-1,1]){
     const u=x+d*(113-84*power);
     glint(c,u,y,275,9,d*.85,sky,power);
     arc(c,u+d*137,y-163,x,y,1.96,seed+d,gold,power);
    }
   }else if(s.n===1&&age>=0){
    // After the initial jolt the gained charge returns to Jeff.
    const p=part(age,0,217),u=mix(x,oriX,p),v=mix(y,oriY,p)-79*sin(PI*p);
    star(c,u,v,49,ivory,sin(PI*p),.19);
    glint(c,u,v,115,6,Math.atan2(y-oriY,x-oriX)+.34*cos(p*PI),gold,sin(PI*p));
   }
   if(level>.2&&!discharge){
    const f=level*power;
    for(const side of [-1,1]){
     const px=x+side*(54+134*level),py=y-249;
     arc(c,px,py,x,y,4.3,seed+side*51,gold,f);
     star(c,px,py,58,sky,f);
    }
    if(age>=0){
     glint(c,x,y,568,12,0,gold,f);
     shock(c,x,y,age/219,330*level,ivory,1);
    }
   }
  }
 }
 function volley(c,state,hit,target,age){
  const {s,art,hero}=state;
  const k=hit.index,i=s.order[k]??4,ink=hue[i+1];
  const angle=TAU*k/max(3,s.order.length);
  const x=hero.x+cos(angle)*hero.h*.57,y=hero.y-hero.h*.46+sin(angle)*hero.h*.34;
  const a=part(age,155,27),v=out(part(age,-411,-199)),p=part(age,-231,0)**1.8;
  const px=mix(x,target.x,p),py=mix(y,target.y,p);
  const tilt=Math.atan2(target.y-y,target.x-x);
  glow(c,px,py,85,ink,v*a);
  prop(c,weapon(art,i+1),px,py,173,tilt+1.57*v,v*a);
  if(p>0)glint(c,px-96*cos(tilt),py-96*sin(tilt),183,10,tilt,ink,a);
  burst(c,target.x,target.y,age,116,ink,i);
 }
 function verdict(c,state,hit,target,age){
  const {s,art}=state,{x,y}=target,id=s.icon,ink=hue[id];
  const p=part(age,-286,0),a=envelope(age,-287,-134,63,286);
  fade(c,a,()=>{
   if(id===3){
    const u=x-219,v=max(87,y-235);
    star(c,u,v,119,gold);
    for(let j=-1;j<=1;j++)glint(c,mix(u,x,p*.5),mix(v,y,p*.5),Math.hypot(x-u,y-v)*p*.63,9,Math.atan2(y-v,x-u)+.052*j,ivory);
    prop(c,weapon(art,id),u,v,153);
   }else{
    astrolabe(c,x,y+60,151,.34,p*.7,ink);
    for(let j=0;j<4;j++)sweep(c,x,y+60-138*p*j*.31,136,.29,0,p*7+1.17*j,3.8,19,ink);
    prop(c,weapon(art,id),x,y-140+67*p,159,-.18+.21*p);
   }
  });
  burst(c,x,y,age,148,ink,hit.i);
  shock(c,x,y+39,age/282,233,ink,.37);
 }
 // The eclipse and altar both lie on x=363 in the underworld plate.
 // Forge the point in the aperture first and let the haft strike the altar.
 function underworld(c,art,t,p,q,age){
  const x=363,py=-238,land=161;
  const down=out(part(p,.1,.49));
  const size=451*down,bottom=mix(py,land,down);
  const y=bottom-size*.446;
  const pulse=sin(q*PI);
  glow(c,x,py,247,blue,.78+.2*pulse);
  astrolabe(c,x,py,106+32*q,1,t*.0016,sky,13);
  fade(c,.84,()=>astrolabe(c,x,land,209*q,.215,-t*.002,sky,13));
  glow(c,x,land,247,sky,.74*q,.22);
  for(let j=0;j<6;j++){
   const a=TAU*j/6+t*.008;
   const r=167-71*down;
   arc(c,x+r*cos(a),py+98*sin(a),x,bottom,1.3+down,floor(t/55)+j,blue,.74*(1-p*.69),.162);
  }
  glint(c,x,y,321*down,27*(1-p),PI/2,blue,.9);
  glow(c,x,y,94,indigo,.98,2.79);
  c.save();c.filter='hue-rotate(225deg) saturate(1.65) brightness(1.45)';
  prop(c,weapon(art,12),x,y,size);
  c.restore();
  star(c,x,y-size*.36,49+28*q,sky,down,.18);
  star(c,x,bottom-6,52*down,ivory,q,-.11);
  glint(c,x,bottom-size*.89*part(p,.49,.88),131,3,0,sky,down);
  burst(c,x,land,age,212,blue,7);
  shock(c,x,land,age/328,486,sky,.22);
  for(let i=0;i<13;i++){
   const a=TAU*i/13+p*2.17;
   const d=223-67*down;
   const u=x+d*cos(a),v=land+39*sin(a)-max(0,age)*.71*(.61+i%4*.27);
   glint(c,u,v,19,6,a*.4,ivory,q);
   star(c,u,v,14,gold,q,a);
  }
 }
 // Petals have a face and a rim. Alternate the side that catches moonlight
 // as each petal turns over, rather than scrolling a texture across the shot.
 function petals(c,x,y,p,ink){
  for(let i=0;i<52;i++){
   const j=(p*.72+i*.618033)%1,a=2.4*i+5.8*j;
   const r=(118+i%9*22)*(.57+j);
   const u=x+r*cos(a)+j*j*451,v=y+.37*r*sin(a)+283-625*j;
   c.save();c.translate(u,v);c.rotate(a+sin(i+p*4));
   const turn=cos(2*a);
   c.scale(.43+i%4*.34,turn);
   c.globalAlpha*=sin(PI*j);
   c.beginPath();c.moveTo(-13,0);
   c.bezierCurveTo(-2,-5,5,-15,14,-4);
   c.bezierCurveTo(12,8,-2,9,-13,0);
   c.fillStyle=turn<0?ivory:ink;c.fill();
   c.lineWidth=1.25;c.strokeStyle=rose;c.stroke();c.restore();
  }
 }
 function revel(c,art,n,t,p,q,age,ink){
  const x=338,y=-26+(1-q)*134;
  const mirror=n===9,wine=n===7;
  glow(c,x,184,256,ink,.82,.19);
  glow(c,x,y,322,'#240748',.96);
  fade(c,.81,()=>astrolabe(c,x,181,217*q,.172,t*.002,ivory,8));
  if(mirror){
   // Hermes leaves two decoys; all three blades meet on the same beat.
   for(const sign of [-1,1]){
    for(let j=0;j<7;j++){
     const a=(.63-.08*j)*sign;
     sweep(c,x+111*sign,y-85-j*16,130-j*7,.56,a,sign>0?.91:2.23,-sign*2.28*q,18,j%2?gold:ivory);
    }
    const d=247*(1-part(p,.21,.49))+194*out(part(p,.51,.86));
    prop(c,weapon(art,n),x+sign*d,y-8,275*q,sign*.003*d,.52*q);
    star(c,x+sign*d,y-116,44,gold,.87,sign*p);
   }
  }else{
   // A shallow spiral appears to wrap behind the relic and circle the dais.
   for(let j=0;j<4;j++){
    const v=y-124+j*79;
    const a=j*1.93-t*.006;
    sweep(c,x,v,(176+j*17)*q,.31,wine?.1:-.23,a,4.47,wine?22:13,ink);
    if(wine)for(let k=0;k<9;k++){
     const b=a+4.4-k*.091,d=184+17*j-9*(k%3);
     const xx=x+d*cos(b)*q,yy=v+d*sin(b)*.31+7*(k%3);
     glow(c,xx,yy,17,ink,.97);
     ring(c,xx,yy,5+k%4,1,k%3?ink:ivory,1.88);
    }
   }
   if(!wine)petals(c,x,y,p,ink);
  }
  prop(c,weapon(art,n),x,y,361*q,(1-q)*.72+(mirror?.21:wine?-.16:.08));
  star(c,x,y-163*q,39+42*sin(PI*p),mirror?gold:ink,q,.2+p);
  shock(c,x,y,age/314,322,ink,.86);
  if(wine)sparks(c,x,y+57,age/340,351,ink,55,3,-.52);
  else if(!mirror)petals(c,x-99,y,p+.37,ivory);
 }
 function regalia(c,art,n,t,p,q,age,ink){
  const x=354,y=-9;
  const queen=n===1;
  glow(c,x,y,351,dark,.86);
  astrolabe(c,x,y,218*q,1,t*.00086,ink,queen?12:6);
  if(queen){
   for(const dir of [-1,1]){
    // Laurel leaves unfold in pairs, ending in the uppermost jewels.
    for(let j=0;j<14;j++){
     const a=PI*.5-dir*(.11+.185*j),l=out(part(p,j*.022,j*.022+.24));
     const u=x+248*cos(a),v=y+236*sin(a);
     for(const side of [-1,1]){
      const b=a-dir*(PI/2+.45*side);
      glint(c,u+cos(b)*23*l,v+sin(b)*23*l,37*l,9*l,b,gold,l);
      glint(c,u+cos(b)*23*l,v+sin(b)*23*l,29*l,1.96,b,ivory,l);
     }
    }
   }
   for(let i=-2;i<=2;i++){
    const v=y-177+abs(i)*26;
    star(c,x+i*53,v,44-abs(i)*7,gold,q,p*.58);
   }
   prop(c,weapon(art,n),x,y,415*q,0,q);
  }else{
   for(let j=0;j<6;j++){
    const a=j*PI/3+t*.00086,r=223+419*(1-q);
    const u=x+r*cos(a),v=y+r*sin(a);
    line(c,u,v,x+cos(a+PI/3)*r,y+sin(a+PI/3)*r,sky,3);
    glint(c,u,v,42,15,a,ivory);
    star(c,u,v,42,sky,q,a);
   }
   prop(c,weapon(art,n),x,y,367*q,(q-1)*1.64,q);
   glint(c,x,y,234,14,-.86,ivory,sin(PI*q));
   star(c,x+(p-.5)*305,y+(p-.5)*205,68,ivory,q,-.96);
  }
  shock(c,x,y,age/356,407,ink,1);
  sparks(c,x,y,age/368,301,ink,39,1,-.22);
 }
 function smithy(c,art,n,t,p,q,age,ink){
  const flame=n===11,hammer=n===8;
  const x=213,y=61;
  const sunX=168,sunY=-135;
  // Follow the rotating solar sphere. The forge receives the blow on the
  // same frame as the metallic transient, then the hammer recoils.
  star(c,sunX,sunY,77,gold,.53,p);
  if(hammer){
   const wind=part(p,.18,.49),swing=wind*wind;
   const lift=out(part(p,.49,.73));
   const angle=.13-2.14*swing+.39*lift;
   const u=x+179,v=y-95-62*lift;
   const len=187;
   const headX=u+sin(angle)*len,headY=v-cos(angle)*len;
   glow(c,u,v,286,'#37091f',.81);
   sweep(c,u,v,len,.98,0,-1.44,-2.14*swing,38,gold,1-lift);
   prop(c,weapon(art,n),u,v,436,angle,q);
   star(c,headX,headY,68,gold,q,angle);
   glint(c,x,y,356,6,0,ivory,q);
   burst(c,x,y,age,218,gold,2);
   shock(c,x,y,age/348,493,ink,.24);
   sparks(c,x,y,age/385,551,gold,77,4,.47);
  }else if(flame){
   glow(c,x,y,203,red,.87,.24);
   for(let j=0;j<37;j++){
    const f=(p*1.27+j*.618)%1;
    const a=2.4*j+f*3.1;
    const u=x+cos(a)*138*(1-f)+201*f*f,v=y-332*f+sin(a)*49*(1-f);
    const hue=j%2?'#ff4a18':gold;
    const alpha=sin(PI*f)*q;
    glow(c,u,v,72*(1-f),hue,alpha,1.6);
    glint(c,u,v,83*(1-f),16*(1-f),-1.38+.72*f+.3*sin(a),hue,alpha);
    glint(c,u,v,46*(1-f),5*(1-f),-1.38+.72*f+.3*sin(a),ivory,alpha);
   }
   prop(c,weapon(art,n),x+100,-68,387*q,.51,q);
   sweep(c,x+72,y-34,187*q,.29,-.32,2.4+7*p,5.5,21,ink);
   sparks(c,x+33,y,p,391,gold,51,8,-.61);
   star(c,x+153,-188,69,ivory,q);
  }else{
   const u=sunX+139*q,v=sunY+91*q;
   glow(c,u,v,345,'#4f0a1d',.86);
   for(let j=0;j<48;j++){
    const a=j*TAU/48+t*.00082,d=j%3?27:77;
    glint(c,u+210*cos(a),v+210*sin(a),d*q,j%3?3:9,a,gold,q);
   }
   astrolabe(c,u,v,187*q,1,t*.00082,gold);
   prop(c,weapon(art,n),u,v,314*q,(q-1)*.61);
   for(let j=-3;j<=3;j++)star(c,u+13*j,v+sin(5.3*p+.54*j)*62,18,ivory,q);
   shock(c,u,v,age/380,392,gold,1);
  }
 }
 function invocation(c,{s,h,art},t){
  const n=s.icon,p=t/s.cutMs,q=out(part(p,.05,.49));
  const age=t-Math.round(s.cutMs*.49),ink=n===12?sky:n===9?gold:hue[n];
  const seam=out(part(p,0,.21))*out(part(p,1,.8));
  const name=n===12?'ハーディス':jeffKit.weapons[n-1][0];
  rect(c,0,0,1280,h,dark,.68*seam);
  panel(c,art[s.shrine],cy(h),seam,ink,()=>{
   if(s.shrine==='vault')underworld(c,art,t,p,q,age);
   if(s.shrine==='banquet')revel(c,art,n,t,p,q,age,ink);
   if(s.shrine==='olympus')regalia(c,art,n,t,p,q,age,ink);
   if(s.shrine==='hearth')smithy(c,art,n,t,p,q,age,ink);
   motes(c,t,0,ink,34);
   const a=out(part(p,.09,.34));
   fade(c,a,()=>{
    const x=911+64*(1-a);
    glow(c,x,0,430,dark,.94,.51);
    title(c,x,15,s.name,name,601,74,ink);
    star(c,x+251*(2*p-1),65,30,gold,sin(p*PI));
   });
  },n%2?1:-1);
 }
 function support(c,state,t){
  const {s,art,h,hero,targets}=state,age=t-s.first;
  const large=s.kind==='network'||s.kind==='decree';
  const forge=s.kind==='forge',n=s.icon,ink=forge?sky:hue[n]||sky;
  const a=envelope(t,s.shrine?s.cutMs-138:0,s.shrine?s.first-46:s.first*.57,s.first+28,s.ms-6);
  const q=out(part(t,0,s.first)),g=part(t,s.first,s.ms);
  const x=large?640:hero.x,y=large?cy(h):hero.y;
  const r=min(209,max(104,hero.h*.74));
  fade(c,a,()=>{
   if(large){
    fade(c,.68,()=>cover(c,art.olympus,0,0,1280,h));
    if(s.kind==='network'){
     corona(c,art,all,x,y,347,.69,t,q,g);
     for(let i=0;i<12;i++){
      const angle=TAU*i/12-PI*.5+t*.00054;
      const u=x+cos(angle)*347,v=y+sin(angle)*239;
      line(c,u,v,x+cos(angle+2.61)*347,y+sin(angle+2.61)*239,sky,1.6);
     }
    }else for(let i=0;i<6;i++)arc(c,135+207*i,-20,hero.x,hero.y,1.91,27*i+floor(t/47),blue);
    glow(c,x,y,482,dark,.84,.41);
    title(c,x,y,s.name,'',895,62);
    motes(c,t,y,gold);
   }else if(forge){
    const pos=min(538,x+hero.h*.71);
    glow(c,pos,y,r*1.43,dark,.87);
    astrolabe(c,pos,y,r*(.31+.74*q),1,t*.002,sky,13);
    for(let i=0;i<5;i++){
     const u=i*TAU/5+t*.006;
     arc(c,pos+cos(u)*r,y+sin(u)*r,pos,y-r*.78*q,1.82,floor(t/51)+i,blue);
    }
    c.save();c.filter='hue-rotate(225deg) saturate(1.65) brightness(1.45)';
    prop(c,weapon(art,12),pos,y,r*2.14*q,-.22);
    c.restore();
    glint(c,pos,y,r*q,6,-1.79,sky,.87);
    star(c,pos-r*.19,y-r*.87*q,54+g*45,sky);
    burst(c,pos,y+r*.92,age,r*.75,blue);
   }else{
    const py=y+min(93,hero.h*.32);
    astrolabe(c,x,py,r*(.54+.54*q),.29,t*.002,ink,8);
    const sign=n===2?1:-1;
    sweep(c,x,py-hero.h*.44*q,r*.92,.32,.08,sign*t*.009,4.6,23,ink,.91);
    if(n!=null){
     const u=x+r*1.04,v=y-r*.21;
     glow(c,u,v,r*1.11,ink,.74);
     fade(c,.81,()=>astrolabe(c,u,v,r*.67*q,1,t*.0016,ink,8));
     prop(c,weapon(art,n),u,v,r*1.16*q,sign*(q-1)*1.03);
     star(c,u,v-r*.51,39,ivory,q);
     if(n===4||n===7){
      for(const target of targets.values()){
       for(let i=0;i<18;i++){
        const z=i*2.4+t*.008;
        const d=52+61*(i%4)/3;
        const xx=target.x+cos(z)*d,yy=target.y+sin(z)*49+97-191*((i*.195+t*.00164)%1);
        c.beginPath();c.ellipse(xx,yy,11,4,z,0,TAU);c.fillStyle=i%3?ink:ivory;c.fill();
       }
       sweep(c,target.x,target.y,106,.39,.24,t*.006,4.5,16,ink,.86);
      }
     }else if(n===11||n===8||n===3){
      sparks(c,x,py,t/s.ms,247,gold,47,7,-.34);
      for(let j=0;j<12;j++){
       const p=(t*.002+j*.72)%1;
       const a=2.4*j+t*.001;
       glint(c,x+cos(a)*r,py+sin(a)*43-201*p,32,6,1.64,ink,sin(PI*p));
      }
     }else if(n===9){
      for(let side of [-1,1])for(let i=0;i<4;i++)sweep(c,u+82*side,v-69-i*13,101+i*11,.63,-.32*side,side<0?.47:2.67,side*1.84,9,ivory,.9);
     }
    }else{
     for(let j=0;j<6;j++){
      const u=j*TAU/6+t*.002,px=x+cos(u)*r;
      glint(c,px,py-97*q+sin(u)*51,64,3,-1.57,sky,.81);
      star(c,px,py-174*q+sin(u)*51,17,ivory);
     }
    }
   }
   shock(c,x,y+66,age/320,large?565:248,ink,.47);
  });
 }
 function draw(c,state,t){
  const {s,h,hero,targets}=state;
  if(t<0||t>=s.ms)return;
  if(s.reduced){
   if(!s.contacts.length)glow(c,hero.x,hero.y,184,sky,.49*sin(PI*t/s.ms));
   for(const hit of s.contacts){
    const target=targets.get(hit.i);if(!target)continue;
    const a=envelope(t,hit.at-96,hit.at,hit.at+27,hit.at+159);
    glow(c,target.x,target.y,126,hue[s.icon]||sky,a*.54);
   }
   return;
  }
  const dim=s.max||s.kind==='hades'?.63:s.portrait?.44:s.mega&&s.attack?.26:s.attack?.15:0;
  rect(c,0,0,1280,h,dark,dim*envelope(t,0,145,s.final+16,s.ms));
  if(!s.attack&&!s.passive&&s.kind!=='discharge')support(c,state,t);
  if(!s.portrait&&s.thunder){
   focus(c,state,t);
   conduct(c,state,t);
  }
  const first=targets.get(s.contacts[0]?.i);
  if(s.kind==='zeus'&&first)storm(c,state,t,first);
  if(s.kind==='overload')reactor(c,state,t);
  if(s.kind==='poseidon')wave(c,state,t);
  if(t<s.cutMs){
   if(s.shrine)invocation(c,state,t);
   else opening(c,state,t);
  }
  if(t<s.cutMs-61)return;
  if(s.thunder&&s.mega)discharge(c,state,t,first);
  fade(c,part(t,s.ms,s.ms-96),()=>{
   for(const hit of s.contacts){
    const age=t-hit.at,target=targets.get(hit.i);
    if(!target||age< -411||age>546)continue;
    if(s.kind==='poseidon')trident(c,state,hit,target,age);
    else if(hit.extra||s.kind==='zeus'||s.kind==='bolt')electricity(c,state,hit,target,age);
    else if(s.kind==='hades')hades(c,state,hit,target,age);
    else if(s.kind==='volley')volley(c,state,hit,target,age);
    else if(s.kind==='pitch'||s.kind==='return'||s.kind==='trial'||s.kind==='knife')pitch(c,state,hit,target,age);
    else if(s.icon===6)arrow(c,state,hit,target,age);
    else if(s.icon===10)trident(c,state,hit,target,age);
    else if(s.kind==='relic'&&s.icon!==5)verdict(c,state,hit,target,age);
    else cross(c,state,hit,target,age);
   }
  });
 }
 return {draw,ceremony};
})();

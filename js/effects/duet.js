'use strict';
// Standard Kanade & Shion. Build the score from the resolved play, before
// rendering the new hand. Nothing here consumes RNG or advances a battle.
const duetFX=(()=>{
 const {sin,cos,PI:pi}=Math,tau=2*pi;
 const clamp=x=>Math.max(0,Math.min(1,x)),phase=(t,a,b)=>clamp((t-a)/(b-a));
 const ease=x=>1-(1-clamp(x))**3,mix=(a,b,t)=>a+(b-a)*t;
 const fade=(t,a,b,d)=>Math.min(phase(t,a,a+d),phase(t,b,b-d));
 const cyan='#4ef5ff',pink='#ff3fba',gold='#ffda8f',white='#fff9fc',ink='#0b061c';
 const tone=a=>a===0?cyan:a===1?pink:gold;
 const {glow,star,stroke,ring,ribbon,opponent,enemyCell}=typeof yatoStyle==='undefined'?{}:yatoStyle.ink;
 const files=['poses','scenes','solos','rare','resonance'].map(id=>'duet/'+id+'.webp');
 const scenes={
   chamber:  {stage:2,cut:620,first:898},
   broadcast:{stage:0,cut:672,first:956},
   staff:    {stage:1,cut:730,first:1000},
   hunt:     {stage:1,cut:758,first:1070},
   blackout: {stage:1,cut:800,first:1090},
   concerto: {stage:0,cut:870,first:1170},
   requiem:  {stage:2,cut:1480,first:2050},
   rhapsody: {stage:3,cut:1480,first:1780}
 };
 const styles={3:'flurry',6:'treble',7:'echo',9:'bass',11:'detonate',12:'pin',13:'step',
   15:'sweep',18:'unison',22:'bass',28:'embers',36:'chamber',37:'broadcast',38:'staff',
   40:'hunt',41:'blackout',42:'concerto'};
 // A direct-hit cue follows each group of strikes, a follow-up is announced
 // immediately BEFORE the combined damage, and each detonation starts a group.
 function contactsOf(events,lead){
   const hits=[],notes=new Map();
   let bursting=false;
   for(const e of events){
     const [i,label,kind,count]=e;
     if(kind==='duetFollow'){
       notes.set(i,notes.has(i)?3:label);
     }else if(kind==='sfx'){
       if(label==='burst')bursting=true;
       if(label==='kanadeHit'||label==='shionHit'){
         for(let j=hits.length-1,n=0;j>=0&&n<count;j--){
           const h=hits[j];
           if(h.marked||h.type==='follow')break;
           h.voice=label==='kanadeHit'?0:1;
           h.type='strike';h.marked=true;n++;
         }
         bursting=false;
       }
     }else if(i>=0&&kind==='hit'){
       const follow=notes.has(i);
       hits.push({i,event:e,voice:follow?notes.get(i):bursting?3:lead,
         type:follow?'follow':bursting?'burst':'strike'});
       notes.delete(i);
     }
   }
   return hits;
 }
 function score(card,events,actor){
   if(card?.owner!=='kanade'||actor.key!=='kanade')return null;
   const final=events.find(e=>e[2]==='duetFinal'),concert=events.find(e=>e[2]==='concerto');
   const a=final?.[1]??concert?.[1]??(card.actor===2?actor.duet?.last:card.actor);
   const lead=a===0||a===1?a:3;
   const contacts=contactsOf(events,lead);
   const guard=events.some(e=>e[2]==='shield'&&e[0]===-1);
   const attack=contacts.some(h=>h.type==='strike'&&(h.marked||final||card.type==='攻撃'));
   const both=!!final&&attack&&(!lead||actor.awake==='kanade2'&&guard);
   const type=final?lead?'rhapsody':'requiem':styles[card.n]||(attack?lead===1?'claw':'wave':'guard');
   const scene=scenes[type];
   if(!scene&&!attack&&!(guard&&card.type!=='パワー'&&events.some(e=>e[2]==='sfx'&&/^guard[KS]$/.test(e[1]))))return null;
   const heavy=['bass','unison','embers','detonate'].includes(type);
   const first=both?1780:scene?.first??(heavy?326:attack?252:207);
   const delays=new Map(),counts=new Map();
   const beat=j=>{
     if(final)return [1780,2070,2460][j]??2460+(j-2)*148;
     if(concert)return [1170,1370,1640][j]??1640+(j-2)*145;
     if(type==='blackout')return first+315*j;
     if(type==='staff')return first+115*j+Math.floor(j/4)*57;
     return first+(scene?186:121)*j;
   };
   let impact=first;
   // One time per swing across all targets. A mark on a bystander must
   // detonate AFTER the last hit on the main target, even if it had no hits.
   for(const h of contacts){
     if(h.type==='burst')continue;
     const prev=counts.get(h.i)||{n:0,at:0};
     h.n=prev.n;
     h.at=h.type==='follow'?prev.at+(scene?175:132):Math.max(beat(h.n),prev.at+94);
     counts.set(h.i,{n:prev.n+1,at:h.at});
     impact=Math.max(impact,h.at);
   }
   // Resolve the cadence on the last real strike, even on an early KO.
   // All foes hit on the same beat share one instrument and one sound.
   const cadence=final?Math.max(0,...contacts.filter(h=>h.type==='strike').map(h=>h.at)):0;
   const burstAt=impact+(scene?205:146);
   for(const h of contacts){
     if(h.type==='burst'){
       const prev=counts.get(h.i);
       h.n=prev?.n||0;
       h.at=Math.max(burstAt,(prev?.at||0)+112);
       counts.set(h.i,{n:h.n+1,at:h.at});
       impact=Math.max(impact,h.at);
     }
     if(final&&h.type==='strike')h.voice=h.at===cadence?3:h.n%2;
     delays.set(h.event,h.at);
   }
   for(const h of contacts)if(counts.get(h.i).n>1)h.lane=[0,-1,1][h.n%3];
   const blockAt=both?2050:first;
   for(const e of events){
     if(e[2]==='shield'&&e[0]<0)delays.set(e,blockAt);
     if(['weak','down','debuff'].includes(e[2]))delays.set(e,blockAt+55);
   }
   const ms=Math.max(impact+(final?566:scene?518:heavy?352:295),final?lead||both?3140:2860:0);
   const title=final?lead?'漆黒の狂詩曲':'静寂の鎮魂歌':card.name;
   const stage=concert&&lead?1:scene?.stage??(lead===1?1:0);
   return {duet:true,id:card.id,type,title,lead,attack,guard,both,stage,first,impact,ms,delays,
     cutMs:scene?.cut||0,final:!!final,cadence,blockAt,contacts,heavy,
     defeated:new Set((actor.enemies||[]).filter(e=>e.hp===0).map(e=>e.i)),
     relay:events.some(e=>e[2]==='duetRelay'),solo:events.some(e=>e[2]==='sfx'&&/^solo[KS]$/.test(e[1]))};
 }
 // The art is cropped in canvas at its original aspect ratio. The two
 // rows in each portrait atlas have a few pixels of bleed at the seam.
 function cover(c,img,cols,rows,cell,x,y,w,h,z=1,fx=.5,fy=.5){
   if(!img?.naturalWidth||!img.naturalHeight||w<1||h<1)return;
   const sw=img.naturalWidth/cols,sh=img.naturalHeight/rows;
   const scale=z*Math.max(w/(sw-8),h/(sh-8)),u=w/scale,v=h/scale;
   const sx=sw*(cell%cols)+4+(sw-8-u)*fx,sy=sh*Math.floor(cell/cols)+4+(sh-8-v)*fy;
   c.drawImage(img,sx,sy,u,v,x,y,w,h);
 }
 function spectrum(c,x,y,w,h,t,col,angle=0){
   c.save();c.translate(x,y);c.rotate(angle);
   const n=80;
   for(let j=0;j<n;j++){
     const f=j/n,u=w*(f-.5);
     const a=h*Math.pow(sin(pi*f),.7)*(.075+.925*Math.abs(sin(j*1.47-t*.011)*cos(j*.34+t*.009))**1.6);
     stroke(c,u,-a,u,a,col,1.6);
   }
   stroke(c,-w*.5,0,w*.5,0,white,1.4);
   c.restore();
 }
 function headline(c,p,alpha,y,reverse,scale){
   if(alpha<=0)return;
   const dir=reverse?-1:1,col=tone(p.lead);
   c.save();c.globalAlpha*=alpha;
   c.translate((reverse?1210:70)-dir*85*(1-alpha),y);c.scale(scale,scale);
   c.textAlign=reverse?'right':'left';c.textBaseline='alphabetic';
   c.shadowColor='#080317';c.shadowBlur=10;c.shadowOffsetY=3;
   const label=p.final?(p.both?'終楽章　双影共鳴　／　覚醒':'終楽章　双影共鳴'):
     p.type==='concerto'?'空を切り裂いて　／　'+(p.lead?'シオン':'奏'):
     p.lead?'シオン　／　影の実体化':'鳴瀬 奏　／　音響操作';
   c.fillStyle=col;c.font='700 28px "Yu Gothic","Meiryo",sans-serif';c.fillText(label,0,-99);
   const edge=dir*(c.measureText(label).width+20);
   stroke(c,edge,-110,edge+119*dir,-110,col,1.8);
   star(c,edge+127*dir,-110,11,col,.28);
   const size=p.title.length>=7?79:p.title.length<=3?112:91;
   c.font='900 '+size+'px "Yu Mincho","Hiragino Mincho ProN","Noto Serif JP",serif';
   const wash=c.createLinearGradient(0,-size,0,14);
   wash.addColorStop(0,white);wash.addColorStop(.57,'#ffffff');wash.addColorStop(1,col);
   c.strokeStyle='#05031dcc';c.lineWidth=6;c.lineJoin='round';c.strokeText(p.title,0,0);
   c.fillStyle=wash;c.fillText(p.title,0,0);
   if(p.final){
     c.font='600 23px Georgia,serif';c.fillStyle=gold;
     c.fillText([...(p.lead?'BLACK RHAPSODY':'SILENT REQUIEM')].join(' '),0,43);
   }
   c.restore();
 }
 // Kanade's and Shion's lines belong to the two beats of the opening.
 function line(c,p,second,x,y,a,tall){
   if(a<=0)return;
   const speaker=second?p.lead:1-p.lead;
   const words=p.lead?['奏「シオン、音量上げるよ」','シオン「ハハッ！　全部ぶっ壊せ！」']:
     ['シオン「任せたよ、奏！」','奏「……ここから先は、通さない」'];
   c.save();c.globalAlpha*=a;c.textAlign='center';
   c.font='bold '+(tall?44:34)+'px "Yu Mincho","Hiragino Mincho ProN",serif';
   c.shadowColor=ink;c.shadowBlur=9;
   c.fillStyle=tone(speaker);c.strokeStyle=ink;c.lineWidth=5;c.lineJoin='round';
   const text=words[+second];
   c.strokeText(text,x,y,tall?1170:582);c.fillText(text,x,y,tall?1170:582);c.restore();
 }
 // Keep the first line visible as the other musician answers.
 function dialogue(c,s,t){
   const p=s.plan,tall=s.h>1030;
   if(!p.final||t>=p.cutMs)return;
   const y=s.cy-(tall?404:Math.min(275,s.h*.38));
   const x=tall?640:mix(640,330,ease(phase(t,426,664)));
   line(c,p,false,x,y-(tall?62:0),fade(t,23,p.cutMs,87),tall);
   line(c,p,true,tall?640:934,y,fade(t,526,p.cutMs,103),tall);
 }
 function crossfade(c,s,t){
   const p=s.plan;
   if(!p.final||t>=662)return;
   const a=fade(t,0,662,110),v=phase(t,0,662),h=Math.min(716,s.h);
   c.save();c.translate(0,s.cy);c.globalAlpha*=a;
   const art=s.resonance?.naturalWidth?s.resonance:s.portrait;
   cover(c,art,1,1,0,0,-h/2,1280,h,1.115-.108*ease(v),.5,.37);
   c.globalCompositeOperation='lighter';
   // Track the waveform already painted between the two headsets.
   const pulse=sin(pi*v),ey=-h*.096;
   for(const d of [-1,1]){
     const col=d<0?cyan:pink,k=phase(v,.04,.68),x=640+d*459*(1-k);
     const path=q=>[640+459*d*(1-q),ey-h*.049*(1-q)+sin(q*7+v*11)*5*sin(q*pi)];
     ribbon(c,path,phase(v,.33,.85),k,7,col,.68);
     star(c,x,path(k)[1],35*pulse,col,t*.002);
   }
   glow(c,640,ey,166,white,phase(v,.56,.83));
   star(c,640,ey,158*phase(v,.58,.95),white,.23);
   c.globalCompositeOperation='source-over';
   c.restore();
 }
 function cutIn(c,s,t){
   const p=s.plan,end=p.cutMs;
   if(!end||t>=end)return;
   crossfade(c,s,t);
   const start=p.final?502:0;
   if(t<=start)return;
   const v=phase(t,start,end),open=ease(v*4.7),shut=phase(v,.793,1)**2;
   const dim=(open-shut),col=tone(p.lead);
   const right=p.type==='hunt'||p.lead===0||p.final&&p.lead===1;
   const tilt=(right?-1:1)*(p.final?14:p.type==='blackout'?0:29);
   const half=(p.final?204:201)*dim;
   const tall=s.h>1030,bar=tall?Math.min(355,s.h*.22):Math.min(332,s.h*.462);
   const cy=s.cy-(tall?82:30),dir=right?-1:1;
   if(half<1)return;
   c.save();c.translate(0,cy);
   const src=p.final?s.cut:p.type==='hunt'||p.type==='blackout'?s.rare:s.solos;
   const cell=p.final?1-p.lead:p.type==='hunt'?0:p.type==='blackout'?1:1-p.lead;
   const art=src?.naturalWidth?src:s.cut;
   c.save();
   c.beginPath();c.moveTo(0,-half-tilt);c.lineTo(1280,-half+tilt);
   c.lineTo(1280,half+tilt);c.lineTo(0,half-tilt);c.closePath();c.clip();
   c.fillStyle=ink;c.fillRect(0,-250,1280,500);
   const z=1+.045*v+(p.type==='blackout'?.16*v:0);
   if(art?.naturalWidth)cover(c,art,1,2,art===src?cell:1-p.lead,0,-233,1280,466,z,
     p.final?.46:right?.28:.85,p.type==='blackout'?.46:.39);
   else cover(c,s.portrait,1,1,0,0,-233,1280,466,z,.5,.31);
   const veil=c.createLinearGradient(0,20,0,235);
   veil.addColorStop(0,'#08031900');veil.addColorStop(1,'#040016e3');
   c.fillStyle=veil;c.fillRect(0,0,1280,236);
   c.globalCompositeOperation='lighter';
   for(let j=0;j<35;j++){
     const u=(.618*j+v*(.66+j%6*.047))%1,x=1280*(dir>0?u:1-u);
     const y=(j%2?-1:1)*(114+j*57%99)+tilt*(x/640-1);
     stroke(c,x,y,x+dir*(15+j%8*12),y+dir*tilt*.1,j%4?col:white,1+j%3);
   }
   if(p.type==='blackout'){
     const u=phase(v,.21,.84);
     star(c,939+28*u,-43,46*sin(pi*u),pink,.17);
   }
   c.restore();
   for(const d of [-1,1]){
     const y=d*half;
     stroke(c,0,y-tilt,1280,y+tilt,col,5);
     stroke(c,0,y-tilt+6*d,1280,y+tilt+6*d,white,1.5);
     const x=1280*(d===1?v:1-v);
     star(c,x,y+tilt*(x/640-1),34,col,.13);
   }
   c.globalAlpha*=Math.min(1,dim*2);
   const textY=tall?bar:Math.min(267,bar-17);
   const band=c.createRadialGradient(right?1110:170,textY-76,70,right?1110:170,textY-76,603);
   band.addColorStop(0,'#060419dc');band.addColorStop(.56,'#08052083');band.addColorStop(1,'#09031f00');
   c.fillStyle=band;c.fillRect(0,textY-702,1280,1330);
   headline(c,p,ease(phase(v,.053,.36))*(1-shut),textY,right,tall?1.22:1);
   if(p.type==='staff'||p.type==='concerto'||p.final){
     c.globalAlpha*=.7*dim;
     spectrum(c,right?258:1022,Math.min(309,textY+16),426,35,t,p.final?tone(1-p.lead):col);
   }
   c.restore();
 }
 // [source x, y, width, height, floor pivot x/y, hand x/y] in the
 // 1536 x 1024 atlas. The airborne frame has its own centre of gravity.
 const poses=[
   [118,2,218,506,231,500,231,78],
   [520,6,371,501,692,497,754,162],
   [991,20,490,488,1190,497,1443,138],
   [50,567,379,450,244,1002,369,815],
   [505,511,454,395,739,884,937,559],
   [941,578,594,442,1210,1001,1492,719]
 ];
 function figure(c,img,f,echo=0){
   if(!img?.naturalWidth)return;
   const [x,y,w,h,ax,ay]=poses[f.pose],u=img.naturalWidth/1536,v=img.naturalHeight/1024;
   c.drawImage(img,x*u,y*v,w*u,h*v,f.x+(x-ax)*f.r-echo,f.y+(y-ay)*f.r,w*f.r,h*f.r);
 }
 function footlight(c,x,y,size,t,col,power){
   c.save();c.translate(x,y);c.scale(1,.153);
   glow(c,0,0,size*.68,ink,.92);
   c.globalCompositeOperation='lighter';
   glow(c,0,0,size*.57,col,.24+.23*power);
   for(let j=0;j<2;j++){
     const v=(t/715+j*.51)%1;
     c.globalAlpha*=.82;
     ring(c,0,0,size*(.26+.41*v),col,2+power*2.2,1,v*6,4.9);
   }
   c.restore();
 }
 function performer(s,t,a){
   const p=s.plan,large=!!p.cutMs,lead=p.lead===a||p.lead===3||p.final;
   const h=s.height*(a===1?1:.97)*(lead?1:.87);
   const r=h/490,ground=s.ground-(lead?0:s.height*.042);
   const base=s.x+(a===1?.225:-.269)*s.height;
   const times=s.times[a],first=times[0]??p.first;
   const nearest=times.reduce((best,x)=>Math.abs(t-x)<Math.abs(t-best)?x:best,first);
   const d=t-nearest;
   const active=!!times.length;
   const strength=active?fade(t,first-(large?377:239),times.at(-1)+(large?401:265),large?210:115):0;
   let x=base,y=ground,pose=a?3:0;
   if(active&&a===0){
     const push=ease(phase(d,-182,-63))*(1-phase(d,44,248));
     pose=strength>.03?d>=-155&&d<=168?2:1:0;
     x+=h*(.062*push-.048*strength);
   }else if(active){
     const leap=phase(t,first-(large?346:214),first-40),air=4*leap*(1-leap);
     const land=ease(phase(t,first-114,first+10)),last=times.at(-1);
     const recover=ease(phase(t,last+(large?112:79),p.ms-38));
     const range=Math.min(s.front-base-h*(large?.79:.58),h*(large?p.type==='blackout'?1.18:.74:.51));
     const dash=(ease(leap)*.66+land*.34)*(1-recover);
     x+=Math.max(0,range)*dash;
     y-=air*h*(large?.31:.13);
     pose=leap<.15||recover>.88?3:leap<.995?4:5;
     if(t>first&&d< -36&&times.length>1){
       pose=4;y-=h*.107;x-=h*.085;
     }
     if(t>=first&&t<last+115)x+=h*.04*sin(pi*phase(d,-40,150));
   }
   const box=poses[pose];
   x=Math.max((box[4]-box[0])*r+4,x);
   const tip={x:x+(box[6]-box[4])*r,y:y+(box[7]-box[5])*r};
   return {x,y,ground,h,r,pose,d,a,lead,strength,tip};
 }
 function drawDuo(c,s,t){
   const p=s.plan,actors=[performer(s,t,0),performer(s,t,1)];
   const ordered=p.lead===0&&!p.both?[1,0]:[0,1];
   if(!s.poses?.naturalWidth){
     const img=s.backup;
     if(img?.naturalWidth){
       const w=img.naturalWidth/2,h=img.naturalHeight/2;
       c.drawImage(img,p.lead===1?0:w,h,w,h,s.x-s.height*.55,s.ground-s.height,s.height,s.height);
     }
     return actors;
   }
   for(const f of actors){
     const col=tone(f.a),v=f.strength;
     footlight(c,f.x,f.ground,f.h,t,col,v);
     if(p.cutMs){
       c.save();c.beginPath();c.rect(0,f.ground,1280,f.h*.42);c.clip();
       c.translate(0,1.73*f.ground);c.scale(1,-.73);
       c.globalAlpha*=p.stage===2?.28:.14;
       figure(c,s.poses,f);c.restore();
     }
     c.save();c.globalCompositeOperation='lighter';
     glow(c,f.x,f.y-f.h*.53,f.h*.6,col,.14+v*.36);c.restore();
   }
   for(const i of ordered){
     const f=actors[i],v=f.strength,col=tone(i);
     c.save();
     if(i===1&&v>.2&&f.d>-185&&f.d<150){
       for(let j=3;j>0;j--){
         c.save();c.globalAlpha*=v*(.35-j*.078);
         const old=performer(s,t-24*j,i);
         figure(c,s.poses,old,j*f.h*.049);c.restore();
       }
     }
     figure(c,s.poses,f);
     if(v>0){
       c.globalCompositeOperation='lighter';
       glow(c,f.tip.x,f.tip.y,f.h*.208,col,.58*v);
       star(c,f.tip.x,f.tip.y,f.h*(.045+.076*v)*v,col,t*.004);
     }
     c.restore();
   }
   return actors;
 }
 function layout(s){
   const {plan:p,h,from,units}=s,large=!!p.cutMs;
   const height=Math.min(1370,h),k=clamp(height/720)*Math.min(1.16,Math.max(1,height/823));
   s.cy=h*(h>1350?.468:.5);
   s.span=height;
   const targets=units.filter(u=>p.contacts.some(hit=>hit.i===u.i));
   const cast=(targets.length?targets:units).slice().sort((a,b)=>a.x-b.x);
   s.ground=large?s.cy+height*.298:from.y+from.size*.48;
   s.height=large?371*k:Math.min(from.size,from.width||from.size);
   s.x=large?254:from.x;
   const span=Math.min(455,(cast.length-1)*281);
   s.targets=cast.map((u,j)=>{
     const size=Math.min(364*k,cast.length===1?389:cast.length===2?297:635/cast.length);
     const x=cast.length===1?963:937+span*(j/(cast.length-1)-.5);
     const foot=s.ground-((cast.length-j-1)%2)*33;
     return {...u,stage:{x,y:foot-size*.5,size},hits:p.contacts.filter(hit=>hit.i===u.i)};
   });
   s.front=Math.min(1120,...s.targets.map(u=>large?u.stage.x:u.x));
   s.times=[0,1].map(a=>{
     const times=p.contacts.filter(h=>h.type!=='burst'&&(h.voice===3||h.voice===a)).map(h=>h.at);
     if((!p.attack||p.both||p.type==='unison')&&(a===p.lead||p.both||p.lead===3))times.push(p.blockAt);
     return [...new Set(times)].sort((x,y)=>x-y);
   });
   return s;
 }
 function opponents(c,s,t){
   for(const u of s.targets){
     if(!u.cell?.img?.naturalWidth)continue;
     const {x,y,size}=u.stage,hit=u.hits.findLast(h=>t>=h.at),age=t-(hit?.at??-1000);
     const kick=sin(pi*phase(age,0,203))*(1-phase(age,15,215));
     const force=hit?.type==='burst'||s.plan.final?1.45:1;
     const fall=hit&&hit===u.hits.at(-1)&&s.plan.defeated.has(u.i)?phase(age,70,410):0;
     if(fall===1)continue;
     if(fall>0){
       c.save();c.globalCompositeOperation='lighter';
       for(let i=0;i<18;i++){
         const drift=(i*.619%1-.5)*size*(.48+fall*.74);
         const height=(i*.384%1-.52)*size-size*.49*fall;
         star(c,x+drift,y+height,(4+i%7)*sin(pi*fall),i%3===0?white:tone(i%2),i+3*fall);
       }
       c.restore();
     }
     const dx=kick*size*.14*force,dy=-kick*size*.045+fall*fall*size*.12;
     c.save();c.globalAlpha*=1-fall;c.translate(x+dx,y+dy);c.rotate(kick*.098*force);
     c.save();c.translate(0,size*.52);c.scale(1,.14);glow(c,0,0,size*.66,ink,.94);c.restore();
     c.save();c.translate(0,size*.872);c.scale(1,-.74);
     c.globalAlpha*=.15;opponent(c,u.cell,size);c.restore();
     opponent(c,u.cell,size);
     if(age<100){
       c.globalCompositeOperation='lighter';c.globalAlpha*=.86*(1-age/100);
       opponent(c,u.cell,size);
     }
     c.restore();
   }
 }
 // The eclipse, flooded nave, rain and viaduct each have their own moving
 // foreground. Only the back plate gets the camera push, not the HUD.
 function field(c,s,t){
   const {plan:p,span:h,cy,scenes:art}=s,top=cy-h/2;
   const d=t-p.first,col=tone(p.lead);
   const strength=phase(t,p.cutMs-90,p.first);
   c.save();c.fillStyle='#060417';c.fillRect(0,0,1280,s.h);
   if(s.h>h){
     // Continue the atmosphere above and below a portrait field without
     // repeating its horizon or cropping out the eclipse.
     const mist=c.createLinearGradient(0,0,0,s.h);
     mist.addColorStop(0,p.stage%2?'#220b29':'#091a34');mist.addColorStop(.19,'#060417');
     mist.addColorStop(.79,'#060417');mist.addColorStop(1,'#0d0924');
     c.fillStyle=mist;c.fillRect(0,0,1280,s.h);
     glow(c,640,top*.4,633,col,.087);
     glow(c,640,top+h+(s.h-h-top)*.53,655,col,.075);
   }
   cover(c,art,2,2,p.stage,0,top,1280,h,1.024+.062*ease(phase(t,0,p.ms)),.5,.55);
   const mask=c.createLinearGradient(0,top,0,top+h);
   mask.addColorStop(0,s.h>h?'#060417':'#0a031956');mask.addColorStop(.145,'#06051707');
   mask.addColorStop(.66,'#06051938');mask.addColorStop(1,s.h>h?'#060417':'#0803195a');
   c.fillStyle=mask;c.fillRect(0,top,1280,h);
   if(p.type==='blackout'){
     const dark=phase(d,-460,-188)*(1-phase(d,63,424));
     c.save();c.globalAlpha*=dark*.95;c.fillStyle='#04000b';c.fillRect(0,0,1280,s.h);c.restore();
   }
   c.globalCompositeOperation='lighter';
   if(p.stage===3){
     const x=658,y=top+h*.174,r=94+27*strength;
     glow(c,x,y,r*2.29,pink,.26*strength);
     for(let j=0;j<3;j++){
       const a=j*tau/3+t*.0025;
       ring(c,x,y,r+12,j===1?cyan:pink,2.5,1,a,1.69);
       const track=q=>[x+cos(a+q*1.42)*(r+34*q),y+sin(a+q*1.42)*(r+34*q)];
       ribbon(c,track,0,1,11,j===1?cyan:pink,.71);
       star(c,...track(1),14,white,a);
     }
   }else if(p.stage===2){
     for(let j=0;j<8;j++){
       const v=(t/1360+j*.147)%1,x=640+(j-4)*168;
       c.save();c.globalAlpha*=(1-v)*.8;
       ring(c,x,s.ground-43+j%3*38,14+v*131,cyan,2,.14);c.restore();
     }
   }
   for(let j=0;j<70;j++){
     const up=p.stage>=1;
     const span=s.h>h?h*1.32:h;
     const u=(j*.618+t*(up?.00008:.000024)*(1+j%3))%1;
     const v=(j*.737+t*(up?.00016:.0013)*(1+j%5*.23))%1;
     const x=1280*u,y=cy+span*(up?.5-v:v-.5);
     if(!up)stroke(c,x,y,x-6,y+38,'#68bbff77',1.6);
     else if(p.stage===2||j%4===1)star(c,x,y,3+4*Math.abs(sin(j+t*.006)),j%3?col:white,t*.002);
     else stroke(c,x,y,x+10+j%7,y-6-j%9,j%3?'#ff43ad99':'#926ada77',2);
   }
   c.restore();
 }
 function chord(c,f,t,d,big){
   const amp=fade(d,big?-410:-230,191,124);
   if(!amp)return;
   const w=f.h*(big?1.13:.92);
   c.save();c.translate(f.x+f.h*.14,f.ground-f.h*.08);
   c.globalAlpha*=amp;
   c.rotate(-.127);c.scale(w/15,w/15);
   const key=(i,y)=>[i*(1+.1*y),y+.024*i*i];
   const shape=(x,y,w,h)=>{
     c.beginPath();c.moveTo(...key(x,y));c.lineTo(...key(x+w,y));
     c.lineTo(...key(x+w,y+h));c.lineTo(...key(x,y+h));c.closePath();c.fill();c.stroke();
   };
   c.lineWidth=.046;
   for(let i=-7;i<=7;i++){
     const u=(i+7-Math.floor(t/46))%7;
     const lit=u===0||u===-3||u===4;
     c.fillStyle=lit?'#edffff':'#0b8fd8be';c.strokeStyle=lit?white:cyan;
     shape(i-.43,lit?-1.58:-1.45,.86,1.85);
     if(lit){
       c.save();c.globalCompositeOperation='lighter';
       glow(c,i,-.92,1.58,cyan,.6);
       stroke(c,i,-.55,i,-(1.57+3.32*amp),'#6ffcff9c',.052);
       c.restore();
     }
   }
   for(let i=-7;i<7;i++){
     if([2,6].includes((i+7)%7))continue;
     c.fillStyle='#0a1730';c.strokeStyle='#d7faff';
     shape(i+.23,-1.61,.54,1.02);
   }
   c.restore();
 }
 // A scrolling oscillator bound to the path between a hand and a hit.
 function pulse(c,from,to,d,n,p,soft){
   const bass=p.type==='bass',big=!!p.cutMs&&!soft;
   const flight=big?315:bass?232:166,tail=big?310:202;
   if(d<=-flight||d>=tail)return;
   const u=phase(d,-flight,0),v=phase(d,0,tail);
   const x=to.x-from.x,y=to.y-from.y,r=Math.hypot(x,y);
   if(r<1)return;
   const energy=(soft?.64:big?1.44:bass?1.25:1)*Math.min(1.1,to.size/242+.24);
   const a=phase(d,-flight,-flight*.45)*(1-v)**.6;
   c.save();c.translate(from.x,from.y);c.rotate(Math.atan2(y,x));c.scale(1,energy);
   c.globalAlpha*=a;c.globalCompositeOperation='lighter';
   const thickness=(bass?63:p.type==='treble'?18:36)*(1+.11*sin(d*.044));
   const path=(q,j=0)=>[q*r,sin(q*pi)*(sin(q*(bass?12:27)+tPhase+j)*thickness*.67+j*3)];
   const tPhase=-d*.037+n*pi*.25;
   const start=phase(d,5,tail)*.97;
   const line=q=>[q*r,0];
   ribbon(c,line,start,u,thickness*1.9,'#0348f1',.56,false);
   for(let j=-1;j<=1;j++){
     ribbon(c,q=>path(q,j*1.67),start,u,(j===0?11:6),j===0?white:cyan,.84);
   }
   stroke(c,r*start,0,r*u,0,'#edffff',4.4);
   // Wave crests stay perpendicular to the path, with perspective foreshortening.
   for(let j=0;j<(bass?6:4);j++){
     const q=clamp((d+flight-j*31)/flight);
     if(q===0||q<start)continue;
     const radius=(thickness+24)*(.37+.88*q);
     const ox=q*r;
     c.save();c.translate(ox,0);c.scale(.29,1);
     ring(c,0,0,radius,cyan,6);ring(c,0,0,radius*.91,white,2);
     c.restore();
   }
   glow(c,u*r,0,72,cyan,.88);
   if(d>=0){
     const end=ease(v);
     for(let j=0;j<3;j++){
       const k=clamp(end-j*.17);
       if(k)ring(c,r,0,(bass?167:117)*k,j%2?white:cyan,5*(1-v)+1,.87);
     }
     if(bass||p.type==='echo'||big){
       const g=c.createLinearGradient(0,0,0,-140);
       g.addColorStop(0,'#51ccff00');g.addColorStop(1,cyan);
       for(let j=-9;j<=9;j++){
         const h=(18+120*Math.abs(cos(d*.019+j*2.36)))*(1-Math.abs(j)/12)*end;
         c.fillStyle=g;c.fillRect(r+12*j,68-h,8,h);
       }
     }
   }
   c.restore();
 }
 // Each pair of strings springs away from the pick at a different rate.
 function strings(c,from,to,d,staff){
   const amp=fade(d,-224,184,80);
   if(!amp)return;
   const n=staff?5:6,stretch=phase(d,-216,0),release=phase(d,0,168);
   c.save();c.globalAlpha*=amp;
   for(let j=0;j<n;j++){
     const v=(j-(n-1)*.5)*(staff?22:11);
     const path=q=>{
       const wave=sin(q*pi)*(sin(q*16+d*.114+j)*22*release*(1-release)*3+v*.17);
       return [mix(from.x,to.x+54,q),mix(from.y,to.y,q)+v*(.12+q)+wave];
     };
     c.beginPath();c.moveTo(...path(0));
     for(let k=1;k<=36;k++)c.lineTo(...path(stretch*k/36));
     c.lineWidth=staff?3.5:1.8;c.strokeStyle=j%2?'#ff98f7':pink;c.stroke();
     if(staff){
       const [x,y]=path(stretch*(.38+.13*j));
       c.beginPath();c.ellipse(x,y,11,7,-.42,0,tau);c.fillStyle=white;c.fill();
       stroke(c,x+9,y,x+9,y-32,white,3);
     }
   }
   c.restore();
 }
 function shadow(c,from,to,d,n,p,soft){
   const staff=p.type==='staff',pin=p.type==='pin',sweep=['sweep','hunt','embers'].includes(p.type);
   const blackout=p.type==='blackout',big=!!p.cutMs&&!soft;
   const fast=staff||p.type==='flurry',duration=fast?177:big?340:232;
   if(d< -238||d>=duration)return;
   const side=n%2?-1:1;
   if(!soft&&n===0&&!blackout)strings(c,from,to,d,staff);
   const enter=phase(d,big?-185:-144,0),tail=phase(d,-25,duration*.73);
   const a=phase(d,-152,-82)*(1-phase(d,21,duration));
   if(!a)return;
   const v=phase(d,0,duration),r=(big?220:154)*(soft?.61:1);
   c.save();c.globalAlpha*=a;
   const path=q=>[mix(from.x,to.x,q),mix(from.y,to.y,q)+sin(q*pi)*side*(sweep?110:32)];
   if(!blackout){
     ribbon(c,path,tail,enter,r*.36,'#0d0323',.93,false);
     ribbon(c,path,tail,enter,r*.115,pink,.96);
     if(p.type==='step')ribbon(c,q=>[path(q)[0],path(q)[1]+45*sin(pi*q)],tail,enter,9,'#ac60ff',.86);
   }
   c.translate(to.x,to.y);c.rotate(pin?-1.52:blackout?-.1:staff?[-.69,.52,-.23,1.15][n%4]:side*(sweep?-.33:-.72));
   const travel=ease(phase(d,-76,43)),gone=phase(d,37,duration);
   const count=fast||soft?1:blackout?2:3;
   for(let j=0;j<count;j++){
     const lane=(j-(count-1)/2);
     const arc=q=>[(q-.5)*r*2.47,(q-.5)**2*r*(pin?.07:.78)*side+lane*r*.151*(1+.19*q)];
     const start=gone*.97,end=clamp(travel-j*.048);
     ribbon(c,arc,start,end,r*(blackout?.46:.322),'#070014',1,false);
     ribbon(c,arc,start,end,r*.132,'#ad0081',.89,false);
     ribbon(c,arc,start,end,r*.073,pink,.95);
     ribbon(c,q=>[arc(q)[0],arc(q)[1]-13],start,end,2.5,'#fc86fc',.9);
     if(d>0&&j===0){
       c.save();c.globalCompositeOperation='lighter';
       glow(c,0,0,r*.62,pink,.61*(1-v));star(c,0,0,r*.51*(1-v),pink,.17);
       c.restore();
     }
   }
   if(d>=0){
     for(let j=0;j<(big?25:13);j++){
       const b=j*2.4,u=r*ease(v)*(.35+j%9*.111);
       const x=cos(b)*u,y=sin(b)*u*.87+v*v*40;
       c.save();c.translate(x,y);c.rotate(b+v*3);
       c.fillStyle=j%3===1?pink:ink;
       c.beginPath();c.moveTo(-24*(1-v),0);c.lineTo(13,5);c.lineTo(8,-3);c.closePath();c.fill();
       c.restore();
     }
   }
   c.restore();
 }
 function detonation(c,to,d,heavy){
   if(d< -176||d>366)return;
   const k=phase(d,-176,0),v=phase(d,0,365),r=heavy?146:99;
   c.save();c.translate(to.x,to.y);
   c.globalCompositeOperation='lighter';c.globalAlpha*=fade(d,-175,365,89);
   const radius=r*((1-k)*.8+.44+ease(v)*1.44);
   for(let i=0;i<2;i++){
     const col=i?pink:cyan;
     ring(c,0,0,radius+8*i,col,3.8,1,i*pi+d*.01,2.85);
     for(let j=0;j<3;j++){
       const a=(j/3+.5*i)*pi+d*.014;
       star(c,radius*cos(a),radius*sin(a),15,col,a);
     }
   }
   if(d>=0){
     c.globalAlpha*=1-v;
     for(let j=0;j<(heavy?38:19);j++){
       const a=j*2.4,b=ease(v)*r*(.5+(j%12)*.167);
       const x=b*cos(a),y=b*sin(a)+v*v*55;
       stroke(c,x,y,x+(1-v)*51*cos(a),y+(1-v)*51*sin(a),j%2?pink:cyan,1+j%4);
     }
     glow(c,0,0,r*1.3,white,.62*(1-v));
     star(c,0,0,r*(1-v)**2,gold,d*.002);
   }else glow(c,0,0,81*k,cyan,k*.9);
   c.restore();
 }
 // The dome expands from Kanade's hand. The backing part catches incoming
 // sparks on its surface, then a wide pulse ripples out over the water.
 function barrier(c,s,f,t){
   const p=s.plan,d=t-p.blockAt;
   const large=!!p.cutMs,col=p.lead===1&&!p.final?pink:cyan;
   const wind=large?525:175,life=p.final?774:large?428:246;
   if(d< -wind||d>=life)return;
   const a=fade(d,-wind,life,large?186:96),u=ease(phase(d,-wind,22)),v=phase(d,0,life);
   const r=f.h*(p.final?.817:.704)*(.36+.64*u),x=s.x+f.h*.067,y=s.ground-f.h*.43;
   c.save();c.translate(x,y);c.globalAlpha*=a;
   c.globalCompositeOperation='lighter';
   if(p.final||p.type==='chamber'){
     for(let i=-6;i<=6;i++){
       const h=r*(1.47-.7*Math.abs(i/6))*(.5+.5*u);
       const g=c.createLinearGradient(0,r*.31,0,-h);
       g.addColorStop(0,'#008def00');g.addColorStop(.93,'#4cd6ff4e');g.addColorStop(1,'#def9ffad');
       c.fillStyle=g;c.fillRect(i*r*.23-10,-h,20,h+r*.31);
     }
   }
   const wash=c.createRadialGradient(0,0,r*.52,0,0,r);
   wash.addColorStop(0,'#11124600');wash.addColorStop(.91,col+'27');wash.addColorStop(1,col+'87');
   c.fillStyle=wash;
   c.beginPath();c.arc(0,0,r,-pi*.96,.47);c.fill();
   for(let i=0;i<3;i++){
     const radius=r+i*11;
     ring(c,0,0,radius,i===1?white:col,i===0?5:2,1,-3.57,4.13);
     ring(c,0,f.h*.43,radius*1.17,col,3,.173);
   }
   for(let j=0;j<18;j++){
     const angle=-3.48+j*.235,dx=cos(angle),dy=sin(angle);
     stroke(c,dx*r,dy*r,dx*(r+16),dy*(r+16),col,2);
     if(j%3===2)star(c,dx*(r+11),dy*(r+11),f.h*.034,col,angle);
   }
   if(p.final){
     for(let j=0;j<9;j++){
       const q=phase(d,-342+j*65,64+j*65);
       const angle=(j%3)*.39-.89;
       const bx=cos(angle)*r,by=sin(angle)*r;
       const sweep=v=>[bx+(1-v)*(740+80*(j%3)),by-(200+(j%4)*27)*(1-v)];
       ribbon(c,sweep,Math.max(0,q-.4),q,12,pink,.87*(1-phase(d,46+j*65,190+j*65)));
       if(q===1)star(c,bx,by,73*(1-phase(d,60+j*65,270+j*65)),white,.1);
     }
   }
   c.translate(0,f.h*.451);
   if(v>0)for(let j=0;j<(large?4:1);j++){
     const w=ease(phase(v,j*.075,1));
     ring(c,0,0,r*(1+w*2.87),j%2?white:col,3,.14);
   }
   c.restore();
 }
 function broadcast(c,s,t){
   const p=s.plan,d=t-p.first;
   if(d< -400||d>490)return;
   const a=phase(d,-400,0),v=phase(d,0,490);
   c.save();c.globalAlpha*=fade(d,-400,490,138);c.globalCompositeOperation='lighter';
   const x=640,y=s.ground-s.height*.82;
   const line=q=>[mix(s.x,x,q),mix(s.ground-s.height*.66,y,q)-sin(q*pi)*137];
   ribbon(c,line,v,a,17,cyan);
   for(let i=0;i<3;i++){
     const r=phase(a+v,i*.22,1.75)*(838+i*15);
     ring(c,x,y,r,cyan,4,.471);ring(c,x,y,r+11,white,1.5,.471);
   }
   star(c,x,y,96*sin(pi*phase(d,-390,250)),cyan,.08);
   c.restore();
 }
 function seal(c,u,d){
   if(d< -160||d>404)return;
   c.save();c.translate(u.x,u.y);
   c.globalAlpha*=fade(d,-160,404,138);
   const col=cyan,r=88*ease(phase(d,-160,0));
   ring(c,0,0,r,col,3);ring(c,0,0,r+7,white,1.2);
   spectrum(c,0,0,1.94*r,41,d,col);star(c,r,0,29,col,.15);c.restore();
 }
 function eclipse(c,s,t){
   const p=s.plan;
   const d=t-p.cadence;
   if(d<=-580||d>=524)return;
   const wind=phase(d,-580,0),release=phase(d,0,524);
   const r=92*(1-wind**4)+14+ease(release)*430;
   const x=658,y=s.cy-s.span*.325;
   c.save();c.globalCompositeOperation='lighter';
   c.globalAlpha*=fade(d,-580,524,153);
   if(d<0){
     for(let j=0;j<3;j++){
       const angle=j*tau/3+t*.006,rad=390*(1-wind)+r;
       const path=q=>[x+cos(angle-q*2.91)*(rad+q*r),y+sin(angle-q*2.91)*(rad+q*r)*.62];
       ribbon(c,path,0,1,17,j%2?cyan:pink);
     }
     glow(c,x,y,140,white,wind*wind);
   }else{
     for(let j=0;j<4;j++)ring(c,x,y,r+j*14,j%2?pink:cyan,5,1,j*pi*.5+release,1.34);
     star(c,x,y,136*(1-release),white,.29);
   }
   for(const u of s.targets){
     if(!u.hits.some(h=>h.type==='strike'&&h.at===p.cadence))continue;
     const dest=s.onStage?u.stage:u;
     for(const j of [-1,1]){
       const path=q=>[mix(x,dest.x,q)+j*124*sin(q*pi),mix(y,dest.y,q)];
       const start=phase(d,-16,224),end=phase(d,-240,0);
       ribbon(c,path,start,end,54,j===1?pink:cyan,.52,false);
       ribbon(c,path,start,end,19,j===1?pink:cyan);
     }
     if(d>=0){
       const w=ease(phase(d,0,334));
       ring(c,dest.x,dest.y,w*322,white,4,.23,-.17);
       for(const j of [-1,1]){
         const path=q=>[dest.x+j*(q-.5)*w*540,dest.y+(q-.5)*w*849];
         ribbon(c,path,0,1,67*(1-release),j===1?pink:cyan,.57,false);
         ribbon(c,path,0,1,19*(1-release),white);
       }
     }
   }
   c.restore();
 }
 function render(c,s,t){
   const {plan:p}=s;
   if(t<0||t>=p.ms)return;
   const scene=!!p.cutMs;
   const a=fade(t,0,p.ms,scene?148:55);
   c.save();c.lineCap='round';c.lineJoin='round';
   if(scene){
     c.save();c.globalAlpha*=a*(s.onStage?1:.41);
     field(c,s,t);
     if(s.onStage)opponents(c,s,t);
     c.restore();
   }
   const visible=scene?fade(t,p.cutMs-208,p.ms,167):a;
   if(visible>0){
     c.save();c.globalAlpha*=visible;
     const actors=drawDuo(c,s,t);
     const keys=actors[0];
     if(s.times[0].length)chord(c,keys,t,keys.d,scene);
     if(p.guard&&(!p.attack||p.both||p.type==='unison'))barrier(c,s,keys,t);
     if(p.type==='broadcast'||p.type==='concerto'&&!p.lead){
       broadcast(c,s,t);
       for(const u of s.targets)seal(c,s.onStage?u.stage:u,t-p.first);
     }
     for(const u of s.targets){
       const dest=s.onStage?u.stage:u;
       for(const hit of u.hits){
         const age=t-hit.at;
         if(age< -370||age>374)continue;
         const soft=hit.type==='follow';
         if(hit.type==='burst'){detonation(c,dest,age,scene);continue}
         const voice=hit.voice;
         if(voice!==1)pulse(c,actors[0].tip,dest,age,hit.n,p,soft);
         if(voice!==0)shadow(c,actors[1].tip,dest,age,hit.n,p,soft);
       }
     }
     if(p.final&&p.attack)eclipse(c,s,t);
     c.restore();
   }
   if(scene){
     const veil=fade(t,0,p.cutMs+37,120);
     if(veil){
       c.save();c.globalAlpha*=.74*veil;c.fillStyle=ink;c.fillRect(0,0,1280,s.h);c.restore();
     }
     cutIn(c,s,t);
     dialogue(c,s,t);
   }
   c.restore();
 }
 // Place the real combatants back on the illustrated stage. A missing
 // opponent image keeps combat in-place, with a translucent backdrop.
 function live(plan,selector,units,flight,rect){
   const sprite=()=>main.querySelector(selector+' .duetPair');
   const root=sprite(),box=root.getBoundingClientRect(),scale=1280/rect.width;
   const from={x:(box.left+box.width*.5-rect.left)*scale,y:(box.top+box.height*.5-rect.top)*scale,
     width:box.width*scale,size:box.height*scale};
   for(const [ev,delay] of plan.delays)flight.delays.set(ev,delay);
   flight.impact=plan.impact;flight.card=plan;
   const s={plan,from,h:rect.height*scale,units};
   const get=battleArt.texture||battleArt.image;
   for(const file of files){
     const key=file.split('/')[1].split('.')[0];
     if(key==='poses'||key==='scenes'||plan.cutMs)s[key]=get(file);
   }
   s.backup=get('kanade-battle.png');
   if(plan.cutMs){
     s.cut=get('kanade-cut.png');
     s.portrait=get('kanade.png');
     for(const u of units)u.cell=enemyCell(u);
   }
   layout(s);
   s.onStage=!!plan.cutMs&&s.targets.every(u=>u.cell);
   if(s.onStage)flight.duetPosition=i=>{
     const dest=s.targets.find(u=>u.i===i)?.stage;
     if(i>=0&&!dest)return null;
     return {x:rect.left+(dest?.x??s.x)/scale,y:rect.top+(dest?dest.y-dest.size*.2:s.ground-s.height*.54)/scale};
   };
   let hidden,backdrop,closed=false;
   const begin=performance.now();
   let timer=setTimeout(finish,plan.ms/effectSpeed()+8);
   function finish(){
     const remaining=(flight.fxStart??begin)+plan.ms/effectSpeed()-performance.now();
     if(remaining>1)timer=setTimeout(finish,remaining);
     else cleanup();
   }
   function restore(){
     hidden?.classList.remove('duetPerforming');hidden=null;
     backdrop?.remove();backdrop=null;
   }
   function cleanup(){
     clearTimeout(timer);closed=true;restore();
   }
   function paint(c,t){
     if(closed||t>=plan.ms){cleanup();return}
     const holder=hidden?.isConnected?hidden:sprite();
     if(!holder){cleanup();return}
     if(holder!==hidden){
       restore();hidden=holder;
       if(!plan.cutMs&&s.scenes.naturalWidth){
         backdrop=document.createElement('div');backdrop.className='duetBackdrop';
         backdrop.style.backgroundImage='url("'+s.scenes.src+'")';
         backdrop.style.backgroundPosition=(plan.stage%2?'100%':'0%')+' '+(plan.stage>1?'100%':'0%');
         holder.closest('.field')?.prepend(backdrop);
       }
     }
     if((s.poses.naturalWidth||s.backup.naturalWidth)&&!holder.classList.contains('duetPerforming'))holder.classList.add('duetPerforming');
     if(backdrop)backdrop.style.opacity=fade(t,0,plan.ms,127)*(plan.attack?.73:.41);
     render(c,s,t);
   }
   paint.cleanup=cleanup;
   return paint;
 }
 return {files,score,layout,render,live};
})();
if(typeof module!=='undefined')module.exports=duetFX;

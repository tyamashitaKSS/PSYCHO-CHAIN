'use strict';
// A stroke has one clock for pose, weapon trail, sound and damage numbers.
// A single sweep may have many targets. A follow-up has its own stroke.
const rimeStyle=(()=>{
 const sheet='alcor/rime-swing.webp',forms='alcor/rime-forms.webp';
 const clamp=t=>Math.min(1,Math.max(0,t));
 const smooth=t=>{t=clamp(t);return t*t*(3-2*t)};
 // Wind-up drawings, planted drawing, reach, strike path, audio and pitch.
 // The last frame is held under load before the fighter recovers.
 function move(wind,frames,reach,path,sound,rate=1,accent){
   return {wind,frames,reach,path,sound,rate,accent};
 }
 // Keep the outgoing contact pose per seat while the next action is selectable.
 const active=new Map();
 // Only the last physical blow gets these extra milliseconds. Charge time
 // is spent overhead, and the stop starts on contact, never before the sound.
 const overhead=144,hitStop=112;
 // Bare-blade cuts stay low and never linger over the shoulder. The four
 // return cuts alternate high and low exits so the next one can start there.
 const arts={
   riSlash:move(226,[0,8,2,5,6,7],155,'down','riEdge'),
   riStart:move(211,[0,18,19,6,20],128,'rise','riReturn',1.03),
   riSweep:move(234,[0,1,9,10,22,11],145,'wide','riRake'),
   riPommel:move(174,[0,8,9,12],90,'bash','riGuard',1.33,'riFlick'),
   riHeave:move(256,[0,1,2,5,6,26],155,'down','riEdge',.91),
   riChill:move(222,[0,27,21,22,6,23],151,'diagonal','riEdge',1.08),
   riGround:move(244,[0,1,16,4,35,17],49,'floor','riFlick',.86),
   riVisor:move(259,[0,2,21,9,10,22,11],157,'horizon','riRake',.91),
   riTwin:move(201,[0,18,19,6,20],129,'rise','riReturn',1.12),
   riSpiral:move(254,[0,14,9,10,11,24,21,22,11],153,'spin','riRake',1.12,'riFlick'),
   riWave:move(231,[0,2,5,6,7],290,'wave','riEdge',1.14),
   riArsenal:move(245,[0,1,25,5,6,26],147,'drop','riRake',1.04),
   riFall:move(82,[35],12,'rain','riPierce',1.03),
   riSteel:move(204,[0,27,28,2,5,6],155,'frost','riFlick',.98),
   riCleave:move(229,[0,27,21,22,6,23],143,'diagonal','riEdge',.96),
   riCanopy:move(258,[0,1,25,16,5,6,26],154,'down','riRake',.94),
   riSky:move(248,[0,18,19,6,1,25,26],160,'drop','riReturn',1.12,'riFlick'),
   riDisarm:move(200,[0,1,18,19,6,20],112,'rise','riReturn',1.14,'riGuard'),
   riLinger:move(219,[0,14,18,19,6,20],140,'rise','riReturn',.97),
   riStand:move(239,[0,35,27,2,5,6,26],136,'down','riEdge',.94,'riFlick'),
   riFinish:move(510,[0,1,2,21,3,3,4,5,6,26],155,'down','riReversal'),
   riChase:move(126,[11,21,22,6,23],155,'diagonal','riFlick',1.11)
 };
 const returnCut=move(122,[20,21,22,6,23],148,'diagonal','riEdge',1.12);
 const horizonReturn=move(163,[11,24,21,22,6,23],148,'horizon','riReturn',1.08);
 const slashes=[
   arts.riSlash,
   move(208,[0,18,19,6,20],138,'rise','riReturn',1.08),
   move(217,[0,27,21,22,6,23],143,'diagonal','riEdge',1.15),
   move(231,[0,14,9,10,11],148,'wide','riRake',.97)
 ];
 // A braced opening, a pair of accelerating swings and a full overhead finish.
 const flurry=[
   move(232,[0,1,14,9,10,11],144,'wide','riSweep',.95),
   move(201,[11,24,21,22,23],147,'diagonal','riSlam',.98),
   move(168,[23,18,19,6,20],129,'rise','riSweep',1.13),
   move(190,[20,28,21,22,13],167,'thrust','riSlam',1.14)
 ];
 // The chase copies damage, but the ice is already off the held sword.
 const pursuit=[
   move(134,[26,18,19,6,20],140,'rise','riReturn',1.1),
   returnCut,
   move(112,[23,14,9,10,11],145,'wide','riRake',1.12),
   arts.riChase
 ];
 const lastEcho=move(179,[8,2,5,6,26],155,'down','riEdge',.96);
 function support(events,reduced,card){
   const mirror=events.some(e=>e[2]==='pulse'&&e[1]==='riMirror');
   const hit=mirror&&events.find(e=>e[2]==='hit'&&e[0]>=0);
   if(!hit&&(!card?.rime||card.type==='攻撃'&&!['Visor','Sky'].includes(card.rime)))return null;
   const guard=events.some(e=>e[2]==='sfx'&&e[1]==='block');
   const forge=['Coat','Dance','Grip','Extend','Spare','Torrent','Orbit','Raise','Cloud'].includes(card?.rime);
   const kind=hit?'mirror':card.type==='パワー'?'power':forge?'forge':guard?'guard':'ready';
   const [at,ms]={mirror:[159,412],power:[224,500],forge:[154,353],guard:[148,365],ready:[112,282]}[kind];
   return {id:hit?'riMirror':card.base||card.id,rime:true,kind,guard,reduced,ms:reduced?125:ms,
     beats:[{at:reduced?45:at,target:hit?hit[0]:-1}]};
 }
 function select(events,reduced=false,card){
   const swings=events.filter(e=>e[2]==='rimeSwing'&&arts[e[1]]);
   if(!swings.length)return support(events,reduced,card);
   // A suspended blade travels during the next wind-up. It neither ends a
   // reversal early nor adds pauses between the real sword strokes.
   const cues=swings[0][1]==='riFall'?swings:swings.filter(e=>e[1]!=='riFall');
   let beats=[];
   for(const [index,[target,id,,number,count=1,echo,targets]] of cues.entries()){
     const reversal=id==='riFinish',chase=id==='riChase';
     // A lethal hit can end the sequence early. Land the heavy strike on
     // the last real hit, without adding swings after the target falls.
     const finish=reversal&&(number===count||reduced||cues[index+1]?.[1]!==id);
     const first=beats.length===0;
     if(reduced&&!first)break;
     let art=arts[id];
     if(id==='riSlash')art=slashes[(number-1)%slashes.length];
     if(id==='riTwin'&&number===2)art=returnCut;
     if(id==='riVisor'&&number%2===0)art=horizonReturn;
     // The opening downswing chains into a rising, diagonal and sweeping cut.
     if(id==='riHeave'&&number>1)art=pursuit[(number-2)%pursuit.length];
     const rain=id==='riFall'||['riArsenal','riSky','riSpiral'].includes(id)&&number>1;
     if(rain)art=arts.riFall;
     if(reversal&&!finish)art=flurry[(number-1)%4];
     if(chase)art=echo?lastEcho:pursuit[(number-1)%4];
     // Long setup, quick pairs, brief stop, then a fully committed last blow.
     const wind=finish?(first?art.wind:424)+overhead:first&&reversal?392:art.wind;
     const stop=finish&&!reduced?hitStop:0;
     const hold=first?0:rain?(beats.at(-1).rain?6:48):beats.at(-1).finish?166:finish?108:echo?52:chase?25:
       id==='riTwin'||id==='riHeave'?32:[70,63,43,51][(number-1)%4];
     beats.push({id,art,target,targets,number,finish,chase,reversal,echo:!!echo,rain,wind,hold,stop});
   }
   // Compress only the intermediate strokes. Preserve the opening and the
   // final hit stop even if a held chain accrued dozens of swings.
   let fixed=0,flex=0;
   for(const b of beats){
     if(b===beats[0]||b.finish)fixed+=b.wind+b.hold+b.stop;
     else flex+=b.wind+b.hold;
   }
   const pace=flex?Math.max(.01,Math.min(1,(2940-fixed)/flex)):1;
   let time=0;
   for(const b of beats){
     if(b!==beats[0]&&!b.finish){b.wind*=pace;b.hold*=pace}
     time+=reduced?85:b.wind+b.hold;
     b.at=Math.round(time);
     time+=b.stop;
   }
   if(!reduced&&swings.length!==cues.length){
     const strikes=beats;
     beats=[];
     let i=0;
     for(const [target,id,,number,count] of swings){
       if(id!=='riFall'){beats.push(strikes[i++]);continue}
       const parent=strikes[i-1],start=parent.at+parent.stop;
       // Canopy releases the next wave on all targets together, even for very
       // tall stacks. Keep the barrage bounded before a repeat starts.
       const gap=i<strikes.length?strikes[i].at-start:Infinity;
       const wind=Math.min(138,Math.max(1,Math.floor(gap*.58)));
       const delay=parent.id==='riCanopy'?Math.min(64*(number-1),Math.floor(Math.min(840,gap*.36)*(number-1)/(number+4))):0;
       beats.push({id,target,number,art:arts.riFall,rain:true,drop:true,left:count-number,wind,hold:0,stop:0,at:start+wind+delay});
     }
   }
   const slam=beats.find(b=>b.stop);
   const last=beats.at(-1),end=last.at+last.stop;
   const rest=last.finish?420:last.chase?191:222;
   const spec={id:cues[0][1],rime:true,beats,slam,reduced,ms:end+(reduced?110:rest)};
   if(!reduced&&(spec.id==='riSlash'||spec.id==='riFinish')){
     // A short release unlocks the next input. Stay within reach a little
     // longer so a hand redraw or a second touch need not start another dash.
     const heavy=beats.findLast(b=>!b.rain)?.reversal;
     spec.ready=end+(heavy?188:58);
     spec.returnAt=end+(heavy?296:spec.id==='riSlash'?634:147);
     spec.ms=spec.returnAt+(heavy?358:224);
   }
   return spec;
 }
 // Change the wind-up only. Impacts, audio and labels still share one clock.
 function connect(spec,prior){
   if(!spec.ready||!prior||spec.continued)return;
   const first=spec.beats[0],switching=first.target!==prior.target;
   const wind=Math.min(first.wind,first.finish?overhead+(switching?453:407):
     first.reversal?(switching?366:318):switching?204:136);
   const saved=first.wind-wind;
   for(const b of spec.beats)b.at-=saved;
   first.wind=wind;
   spec.ready-=saved;spec.returnAt-=saved;spec.ms-=saved;
   spec.continued=true;
 }
 // Time of the cutting transient in each rendered sample, excluding the wind-up.
 const leads={riEdge:55,riReturn:49,riRake:61,riFlick:36,riSlam:97,riReversal:179,riSweep:140,riGuard:45,riPierce:80,
   riBrace:116,riHilt:92,riForge:125,riAura:190,riEcho:102};
 function sounds(spec,speed=1){
   const cues=[];
   let prev=-Infinity,prevDrop=-Infinity;
   for(const b of spec.beats){
     const add=(id,gain,rate)=>cues.push({id,rate,gain,
       time:spec.reduced?0:Math.max(0,b.at-Math.round(leads[id]*speed/rate))});
     if(spec.kind){
       const id={guard:'riBrace',forge:'riForge',power:'riAura',ready:'riHilt',mirror:'riEcho'}[spec.kind];
       add(id,1,speed>1?1.24:1);
       if(spec.guard&&spec.kind==='forge')add('riBrace',.48,1.16);
       continue;
     }
     if(b.reversal&&b.number===1&&!spec.reduced){
       cues.push({id:'riCoating',time:Math.max(0,b.at-b.wind),gain:.93,rate:speed>1?1.3:1});
     }
     if(!spec.reduced&&b===spec.beats[0]){
       if(spec.cutMs){
         cues.push({id:'riForge',time:0,gain:.78,rate:.91},
           {id:'riBrace',time:Math.max(0,b.at-172-Math.round(leads.riBrace*speed)),gain:.67,rate:1});
       }else if(speed===1){
         const accent={riArsenal:'riForge',riStand:'riBrace',riCanopy:'riEcho',riSky:'riAura'}[b.id];
         if(accent)add(accent,.54,.88);
       }
     }
     // Keep each light return audible at double speed. Thin dense rainfall
     // and very long combos without dropping the final blow or the echo.
     const spacing=b.reversal||b.rain?70:54;
     if(!b.finish&&!b.echo&&(b.at-(b.drop?prevDrop:prev))/speed<spacing)continue;
     const {sound,rate,accent}=b.art;
     const pitch=b.rain?1.08+(b.number%4)*.05:rate;
     if(spec.cutMs)add('riPierce',.84,.93+.055*(b.number%3));
     else add(sound,b.echo?1:b.rain?.59:b.chase?.68:accent?.85:1,pitch);
     if(accent)add(accent,.43,Math.sqrt(pitch));
     if(b.drop)prevDrop=b.at;
     else prev=b.at;
   }
   return cues;
 }
 function assign(spec,events,flight){
   let k=-1;
   flight.card=spec;
   flight.impact=spec.beats.at(-1).at;
   flight.riHits=new Map();
   if(spec.kind){
     const beat=spec.beats[0];
     for(const ev of events){
       if(ev[2]==='shield'&&ev[1]==='ブロック')continue;
       flight.delays.set(ev,beat.at);
       if(ev[2]==='hit'&&ev[0]>=0)flight.riHits.set(ev,beat);
     }
     return;
   }
   const totals=new Map();
   for(const ev of events){
     if(ev[2]==='rimeSwing'&&arts[ev[1]])k++;
     if(k<0)continue;
     const b=spec.beats[spec.reduced?0:k];
     flight.delays.set(ev,b.at);
     if(ev[2]!=='hit'||ev[0]<0)continue;
     flight.riHits.set(ev,b);
     if(spec.reduced){
       const first=totals.get(ev[0]);
       if(first){
         first.damage+=ev[3];
         (flight.numbers??=new Map()).set(first.event,'−'+first.damage);
         flight.numbers.set(ev,'');
       }else totals.set(ev[0],{event:ev,damage:ev[3]});
     }
   }
 }
 function label(el,flight,event,box){
   if(event[2]==='riPlace'){
     if(flight.card.id==='riCanopy'&&!flight.card.reduced){
       el.style.marginTop='-2em';
       el.style.animationDuration='380ms';
       el.style.whiteSpace='nowrap';
     }
     return;
   }
   const b=flight.riHits.get(event);
   if(!b||flight.card.reduced)return;
   el.style.color=b.finish||b.echo?'#ffe2a0':b.reversal?'#bfffe7':'#acfbff';
   el.style.fontSize=b.finish||b.echo?'clamp(24px,3.45vw,50px)':'clamp(16px,2.18vw,34px)';
   el.style.marginTop=b.finish?'-.92em':'-.64em';
   if(b.stop)el.style.animationName='riSlamRise';
   el.style.webkitTextStroke='.05em #102036';
   el.style.paintOrder='stroke fill';
   if(!b.finish&&!b.echo&&flight.card.beats.length>1){
     const lane=box?.width<88?1.06:1.45;
     el.style.marginLeft=((b.number%3)-1)*lane+'em';
     el.style.animationDuration='440ms';
   }
 }
 // Artist's cel bounds, pelvis X, blade tip XY in a 760-unit sheet.
 // A fixed boot line anchors the nine drawings, even in the kneeling pose.
 const poses=[
   [2,19,240,221,94,236,212], [242,57,469,220,390,246,198],
   [516,2,730,221,642,519,7], [4,279,234,498,157,9,306],
   [268,243,469,498,378,366,247], [505,270,757,498,598,751,274],
   [3,579,256,736,87,253,643], [258,596,507,738,342,503,735],
   [517,548,754,737,615,747,552],
   // The second sheet uses native pixel coordinates.
   [0,81,391,375,245,7,223],[423,38,771,376,592,707,292],
   [812,58,1254,376,988,1247,149],[13,456,372,777,208,361,563],
   [352,493,854,744,529,848,577],[824,512,1245,735,1076,836,715],
   [0,795,384,1235,205,374,803],[392,784,737,1117,642,413,907],
   [838,880,1218,1219,1027,1089,1209],
   // Return cuts, a turning step and a low landing.
   [0,172,415,390,141,409,365],[416,128,839,390,586,829,244],[845,3,1251,390,1015,1242,9],
   [0,466,389,800,244,8,517],[420,481,804,800,608,464,626],[839,444,1240,800,1009,1227,763],
   [36,832,366,1248,194,176,840],[416,848,748,1239,586,429,862],[764,974,1254,1246,964,1246,1237],
   // Brace, absorb, stagger and recover.
   [16,65,390,405,173,381,71],[478,3,822,405,650,711,10],[856,8,1221,409,1037,976,18],
   [10,450,382,811,198,346,783],[388,442,825,819,598,579,810],[822,542,1250,809,975,1241,799],
   [8,949,404,1233,171,398,978],[384,874,831,1230,545,820,883],[870,900,1175,1233,994,1140,1226]
 ];
 const factor=n=>n<9?1:n===15||n===25?.51:n===16?.525:n>=18?.565:.57;
 // Constrain the full silhouette (including the blade) between the
 // top bar and floor. On portrait screens the backswing can reach x=0.
 function frame(n,x,foot,s,top,lift=0){
   const [l,t,r,b,p]=poses[n],f=factor(n);
   const height=(b-t)*f,room=foot-top;
   const size=Math.min(s,room/(height+Math.min(20,lift)));
   const y=foot-Math.min(lift*size,room-height*size);
   return {x:Math.min(1275-(r-p)*f*size,Math.max(5+(p-l)*f*size,x)),y,size};
 }
 const sheets=[sheet,forms,'alcor/rime-turn.webp','alcor/rime-react.webp'];
 function atlases(reaction=false){
   const get=battleArt.texture||battleArt.image;
   return sheets.map((file,i)=>reaction&&i!==0&&i!==3?null:get(file));
 }
 // Each drawing keeps the same hand and tip for both weapons. Each path
 // separates the ice shell from the figure, in 1254px atlas coordinates.
 const bladeSockets=[
   // Swing
   [166,239,'M180 215L230 237 269 234 420 265V372H316L243 315 156 259Z'],
   [545,269,'M538 246L553 290 500 314 461 355H392V254L498 231Z'],
   [994,108,'M1006 90L979 126 918 111 835 29V0H988L1008 67Z'],
   [217,491,'M214 462L218 516 93 534 0 553V430L176 433Z'],
   [622,514,'M595 527L644 516 675 488 650 393H556L568 484Z'],
   [1110,566,'M1090 552L1126 587 1254 502V418H1209L1117 483Z'],
   [262,1064,'M260 1038L261 1087 384 1111H428V1015L307 1014Z'],
   [668,1155,'M677 1132L660 1177 754 1248H852V1176L733 1118Z'],
   [1066,1020,'M1046 1004L1079 1038 1194 985 1254 930V881H1169L1102 951Z'],
   // Side cuts, thrust and plunge
   [169,226,'M170 202L165 251 39 274H0V166L106 184Z'],
   [544,216,'M549 197L577 189 671 215 722 252 709 299 652 319 583 267 532 233Z'],
   [1094,164,'M1089 140L1098 186 1208 202 1254 176V91L1131 110Z'],
   [203,581,'M181 558L181 609 89 630 0 623V546L140 551Z'],
   [687,578,'M687 555V600L826 620 858 590 847 534H723Z'],
   [1019,651,'M1014 625L1027 674 912 729 821 743V691L930 642Z'],
   [258,900,'M239 883L274 918 368 845 397 788H328L278 824Z'],
   [580,840,'M574 817L587 859 471 905 421 926 392 911V861L503 814Z'],
   [1089,990,'M1063 991H1116L1121 1156 1111 1222 1069 1225 1057 1151Z'],
   // Turning step and return cuts
   [229,354,'M231 329L226 378 372 406 417 374 405 317 274 305Z'],
   [681,270,'M674 247L684 294 829 275 842 219 804 199 702 227Z'],
   [1115,118,'M1095 101L1129 137 1254 49V0H1163L1111 64Z'],
   [186,521,'M185 495L181 546 42 569 0 536V469L120 483Z'],
   [682,572,'M687 563L654 543 537 548 495 582 458 631 565 655 685 600Z'],
   [1094,606,'M1072 616L1111 589 1223 682 1252 777 1164 741Z'],
   [225,993,'M175 993L199 960 223 950 239 952 215 847 172 828 147 858 168 956Z'],
   [579,902,'M590 886L566 926 485 913 410 880 420 837 540 854Z'],
   [1103,1169,'M1111 1148L1086 1182 1174 1254H1254V1211L1177 1142Z'],
   // Guard and damage reactions
   [215,206,'M198 189L227 223 350 150 402 71 389 44 313 66 255 137 236 155Z'],
   [713,219,'M688 219H742L755 63 727 0H684L673 104 687 125Z'],
   [1099,203,'M1079 216L1119 193 1029 34 970 0 956 30 975 91Z'],
   [183,681,'M195 658L167 701 261 779 361 798 329 744Z'],
   [481,660,'M460 675L499 640 580 724 604 818 555 814 506 770Z'],
   [1071,755,'M1072 734L1068 763 1106 788 1180 824 1254 806 1222 755Z'],
   [162,981,'M160 955V1005L254 1004 263 981 283 981 291 1007 373 1008 410 975 367 937H201Z'],
   [687,974,'M667 955L698 993 813 921 839 860 795 851 724 894Z'],
   [1141,1005,'M1113 1006H1172L1181 1169 1150 1243 1103 1176Z']
 ];
 // The original aurora sword has a white core, a cyan fringe and a metal ferrule.
 function aurora(c,length,wide){
   const w=wide?10:7.3;
   c.save();
   c.translate(length*.48,0);c.scale(length*.64,35);
   const halo=c.createRadialGradient(0,0,0,0,0,1);
   halo.addColorStop(0,'#5cefffdb');halo.addColorStop(.6,'#00cfff59');halo.addColorStop(1,'#00cfff00');
   c.fillStyle=halo;c.fillRect(-1,-1,2,2);c.restore();
   c.save();
   const strip=(r,end,tip,color)=>{
     c.beginPath();c.moveTo(-1,-r);c.lineTo(end,-r*.88);c.lineTo(tip,0);
     c.lineTo(end,r*.88);c.lineTo(-1,r);c.closePath();c.fillStyle=color;c.fill();
   };
   haze(c,length*.85,0,length*.26,19,'#07eaff',.5);
   strip(w,length*.83,length,'#04c9fb');
   strip(w*.76,length*.83,length-4,'#aafcff');
   strip(w*.59,length*.81,length-9,'white');
   const steel=c.createLinearGradient(0,-12,0,12);
   for(const [at,col] of [[0,'#252437'],[.22,'#9ba1b3'],[.34,'#ecfcff'],[.51,'#4c5165'],[.86,'#171b30'],[1,'#9fc6d8']])steel.addColorStop(at,col);
   c.fillStyle=steel;c.strokeStyle='#141928';c.lineWidth=1.8;
   c.beginPath();c.moveTo(-7,-9);c.lineTo(1,-12);c.lineTo(5,-10);c.lineTo(5,10);
   c.lineTo(1,12);c.lineTo(-7,9);c.closePath();c.fill();c.stroke();
   c.fillStyle='#86faff';c.fillRect(5,-8,1,16);
   c.restore();
 }
 // The shell belongs to the swing itself. A prepared finisher, a falling
 // sword and even the final echo of a chase never frost the held blade.
 function coating(b,age){
   // The first frame of the stop already shows the exposed white edge.
   if(!b.reversal||b.finish&&age>=0)return 0;
   return b.number===1?smooth((age+b.wind)/Math.min(164,b.wind*.53)):1;
 }
 // Reuse the matching sleeve, boot or scarf from another drawing on
 // the same sheet wherever the wide blade passed in front of the body.
 const outlines=new Map(),blades=[];
 function outlinePath(d){
   if(!outlines.has(d))outlines.set(d,new Path2D(d));
   return outlines.get(d);
 }
 // The two masks have different winding rules. Build them once per cel and
 // never append a rectangle to the path used to clip the ice coating.
 function bladeShape(n){
   if(blades[n])return blades[n];
   const [x,y,cut]=bladeSockets[n],a=n<9?760/1254:1;
   const dx=(n===12?29:poses[n][5]/a)-x,dy=(n===12?596:poses[n][6]/a)-y;
   const outside=new Path2D(cut);
   outside.rect(0,0,1254,1254);
   return blades[n]={x,y,a,mask:new Path2D(cut),outside,len:Math.hypot(dx,dy),ang:Math.atan2(dy,dx)};
 }
 function underBlade(c,img,n,mask){
   function layer(x,y,flip=false,outline){
     c.save();
     if(outline)c.clip(outlinePath(outline));
     c.translate(x,y);
     if(flip)c.scale(-1,1);
     c.drawImage(img,0,0,1254,1254);c.restore();
   }
   c.save();c.clip(mask);
   switch(n){
     case 0: layer(312,0,true,'M157 208H209Q233 230 242 260L232 294 186 298 157 267Z');break;
     case 2: layer(47,-36,false,'M924 79H1019V129H924Z');break;
     case 10: layer(345,2,false,'M530 181H730V306L684 314 600 282H530Z');break;
     case 17: layer(831,429,false,'M1056 1057L1121 1060 1129 1132Q1091 1111 1056 1129Z');break;
     case 19: layer(356,-396,false,'M669 254Q702 255 721 300L678 308Z');break;
     case 22:
       layer(358,-45,false,'M460 544H561V590H460Z');
       layer(869,17,true,'M538 535H687V662H538Z');break;
     case 27: layer(354,0,true,'M195 162H283V235H195Z');break;
     case 29: layer(793,14,false,'M995 133Q1030 106 1049 144L1040 165 1033 197H995Z');break;
     case 30:
       layer(0,10,false,'M176 647H238V682H176Z');
       layer(-1,396,false,'M286 709H361V805H286Z');break;
   }
   c.restore();
 }
 function weapon(c,img,n,draw,cover){
   if(cover>=1){draw();return}
   const {x,y,a,mask,outside,len,ang}=bladeShape(n);
   c.save();c.scale(a,a);
   underBlade(c,img,n,mask);
   c.save();
   c.clip(outside,'evenodd');
   c.scale(1/a,1/a);draw();c.restore();
   c.save();
   if(n===12||n===24||n===32)c.clip(mask); // behind the torso, hood or foot
   c.translate(x,y);c.rotate(ang);
   aurora(c,len,n===10||n===22);
   c.restore();
   if(cover>0){
     // Follow the hand, even across a change of pose. Reveal the original
     // painted facets from the guard outwards instead of fading the figure.
     const front=len*cover;
     c.save();
     c.clip(mask);
     c.translate(x,y);c.rotate(ang);
     c.beginPath();c.rect(-40,-100,front+40,200);c.clip();
     c.rotate(-ang);c.translate(-x,-y);c.scale(1/a,1/a);draw();c.restore();
     c.translate(x,y);c.rotate(ang);
     c.globalCompositeOperation='lighter';
     const k=Math.sin(Math.PI*cover);
     haze(c,front,0,43,52,'#4eeaff',k);
     haze(c,front,0,7,76,'#e4ffff',k);
     for(let j=-2;j<=2;j++){
       c.globalAlpha=k*.87;
       ice(c,front-8*Math.abs(j),j*16,3,13+Math.abs(j)*5,j*.52,j===0);
     }
   }
   c.restore();
 }
 function paint(c,images,n,x,y,s,cover=0){
   if(!images[0].naturalWidth)return;
   if(!images[Math.floor(n/9)].naturalWidth)n=n>=27?8:6;
   cel(c,images[Math.floor(n/9)],n,x,y,s*factor(n),cover);
 }
 // Kosuke's duel has a fixed number of hits. Keep the same drawing, reach,
 // coating, audio leads and impact stop as a real five-stroke reversal.
 const endingFiles=[forms,'alcor/rime-turn.webp','alcor/rime-reversal.webp'];
 function endingScore(clock){
   const n=clock.attacks.length;
   const {beats,slam}=select(clock.attacks.map((_,i)=>[0,'riFinish','rimeSwing',i+1,n]));
   let last=0;
   for(const [i,b] of beats.entries()){
     b.at=Math.round((clock.attacks[i]-clock.start)*1000);
     b.hold=b.finish?154:i?82:0;
     b.wind=b.at-last-b.hold;
     last=b.at;
   }
   const returnAt=slam.at+slam.stop+335;
   return {beats,slam,returnAt,ms:returnAt+413};
 }
 function ending(art,clock){
   const spec=endingScore(clock),{beats,slam}=spec;
   const images=[art.hero,art[forms],art['alcor/rime-turn.webp'],art.reaction];
   const portrait=art['alcor/rime-reversal.webp'];
   const tall=typeof matchMedia==='function'&&matchMedia('(aspect-ratio < 4/5)');
   const height={wide:120,diagonal:95,rise:123,thrust:95,down:108};
   // Rebuild the pose from local time on every paint. Seeking straight to the
   // last cut or repainting a lost canvas must not replay the approach.
   return {
     liveStage:true,
     ready:()=>!!art.hero?.naturalWidth,
     draw(c,ms,narrow,stage){
       stage(null,(ctx,home,target,foot)=>{
         const s=1.6,top=16;
         const i=beats.findLastIndex(b=>ms>=b.at-b.wind);
         const b=beats[i],age=strokeAge(b,ms,slam);
         const time=slam.at+strokeAge(slam,ms,slam);
         for(const hit of beats)hit.end=target-hit.art.reach*s;
         const shell=breakOrigin(slam,foot,s,top);
         const impacts=beats.map(b=>({b,unit:{x:target,y:foot-s*height[b.art.path],size:210*s}}));
         if(typeof rimeFields!=='undefined')
           rimeFields.ending(ctx,{start:home,foot,s,top},impacts,time,slam,shell,narrow&&tall.matches?null:portrait);
         // Kosuke stands between the sky and the blade, so his sprite never
         // hides the edge or the freshly fractured shell.
         return ()=>{
           const back=smooth((ms-spec.returnAt)/(spec.ms-spec.returnAt));
           for(const {b:hit,unit} of impacts)contact(ctx,hit,unit,s,foot,time-hit.at);
           breakIce(ctx,shell,time-slam.at);
           swing(ctx,images,b,beats[i-1],home,foot,s,back,age,target,false,top);
         };
       });
     }
   };
 }
 // Outside the assault, use the uncovered sword and the gravity reactions.
 function duel(c,art,x,y,slam){
   let n=0;
   if(slam!=null){
     n=slam<-.94?30:slam<.23?31:32;
     if(!art.reaction?.naturalWidth)n=1;
   }
   const image=n<9?art.hero:art.reaction;
   cel(c,image,n,x,y,1.6*factor(n),0);
   if(slam>.11&&slam<.39){
     c.save();c.globalCompositeOperation='lighter';c.globalAlpha=.48;
     cel(c,image,n,x,y,1.6*factor(n),0);
     c.restore();
   }
 }
 // Use the animation renderer for standing, blocking and fallback reactions.
 // This also handles a UI redraw while the weapon is still at the enemy.
 const resting=new WeakMap();
 function rest(sprite){
   const canvas=sprite?.querySelector('canvas.riRest');
   if(!canvas)return;
   const n=({strike:6,hurt:30,guard:28})[sprite.dataset.alPose]??(sprite.classList.contains('riBraced')?27:0);
   const img=(battleArt.texture||battleArt.image)(n<9?sheet:sheets[3]);
   const cover=sprite.dataset.riIce?1:0,previous=resting.get(canvas);
   if(!previous)canvas.addEventListener('contextrestored',()=>{resting.delete(canvas);rest(sprite)},{once:true});
   if(previous?.img===img&&previous.n===n&&previous.cover===cover)return;
   if(!img.naturalWidth){
     if(!img.complete&&previous?.waiting!==img){
       resting.set(canvas,{waiting:img});
       img.addEventListener('load',()=>{if(canvas.isConnected)rest(sprite)},{once:true});
     }
     return;
   }
   const c=canvas.getContext('2d');
   if(!c)return;
   resting.set(canvas,{img,n,cover});
   c.setTransform(2,0,0,2,378,504);c.clearRect(-189,-252,378,252);
   cel(c,img,n,0,0,factor(n),cover);
 }
 function cel(c,img,n,x,y,s,cover){
   const [l,t,r,b,p]=poses[n],a=img.width/(n<9?760:1254);
   c.save();c.translate(x,y);c.scale(s,s);c.translate(-p,-b);
   // Two outstretched limbs share the gap between cells on the thrust row.
   if(n===33||n===34){
     // The edge of the scarf sits just below the adjacent sword tip.
     c.beginPath();
     if(n===33){c.rect(l,t,r-l,59);c.rect(l,t+59,372,b-t-59)}
     else{c.rect(l+27,t,r-l-27,132);c.rect(l,t+132,r-l,b-t-132)}
     c.clip();
   }else if(n===12||n===13||n===14){
     c.beginPath();
     if(n===12){c.rect(l,t,r-l,187);c.rect(l,t+187,333,b-t-187)}
     if(n===13){c.rect(l+29,t,r-l-29,156);c.rect(l,t+156,435,b-t-156)}
     if(n===14){c.rect(l+67,t,r-l-67,99);c.rect(l,t+99,r-l,b-t-99)}
     c.clip();
   }
   weapon(c,img,n,()=>c.drawImage(img,l*a,t*a,(r-l)*a,(b-t)*a,l,t,r-l,b-t),cover);
   c.restore();
 }
 // Only a fixed palette of unit gradients is needed for the moving lights.
 const lights=new WeakMap();
 function haze(c,x,y,w,h,color,strength){
   if(strength<=0)return;
   let palette=lights.get(c);
   if(!palette)lights.set(c,palette=new Map());
   let g=palette.get(color);
   if(!g){
     g=c.createRadialGradient(0,0,0,0,0,1);
     g.addColorStop(0,color);g.addColorStop(1,'transparent');
     palette.set(color,g);
   }
   c.save();c.translate(x,y);c.scale(w,h);c.globalAlpha*=strength;
   c.fillStyle=g;c.fillRect(-1,-1,2,2);c.restore();
 }
 function ice(c,x,y,w,h,angle,gold){
   c.save();c.translate(x,y);c.rotate(angle);
   c.beginPath();c.moveTo(0,-h);c.lineTo(w,-h*.27);c.lineTo(0,h*.12);c.lineTo(-w,-h*.17);c.closePath();
   c.fillStyle=gold?'#ffd387':'#52c3ff';c.fill();
   c.beginPath();c.moveTo(0,-h);c.lineTo(-w,-h*.17);c.lineTo(0,h*.12);c.closePath();
   c.fillStyle='#eeffff';c.fill();c.restore();
 }
 // A thin, straight afterimage for light shed by the exposed blade.
 function spark(c,x,y,w,h,angle,gold){
   c.save();c.translate(x,y);c.rotate(angle);
   c.fillStyle=gold?'#ffe7aa':'#a2f9ff';
   c.beginPath();c.moveTo(0,-h*1.48);c.lineTo(.49*w,0);c.lineTo(0,h*.36);c.lineTo(-.49*w,0);c.fill();
   c.restore();
 }
 // The shell leaves the blade at the planted pose. Keep this origin fixed
 // through recoil, a change of target and any bare-blade follow-ups.
 function breakOrigin(slam,foot,s,top){
   const n=slam.art.frames.at(-1),[,,,base,pivot,tx,ty]=poses[n];
   const [hiltX,hiltY]=bladeSockets[n],p=frame(n,slam.end,foot,s,top);
   const f=factor(n),x=p.x+(hiltX-pivot)*f*p.size,y=p.y+(hiltY-base)*f*p.size;
   return {x,y,size:p.size,dx:(tx-hiltX)*f,dy:(ty-hiltY)*f,
     ground:(foot-y)/p.size,sky:(top-y)/p.size};
 }
 // Stable chip positions are important: the fracture itself is visible
 // during hit stop and has to stay identical until motion resumes.
 const fragments=Array.from({length:74},(_,i)=>{
   const noise=k=>{
     const f=1e4*Math.sin(71.27*i+k*21.63);
     return f-Math.floor(f);
   };
   const large=i<16,fine=i>=40,lower=large&&i%2===1;
   const u=large?(Math.floor(i/2)+.5)/8:.05+noise(4)*.9;
   // Long flakes come off opposing edges. Small chips form an irregular
   // fan and outrun them, leaving bright radial slivers in the first frame.
   const angle=.09+noise(6)*2.92,speed=(fine?990:620)+noise(8)*820;
   const vx=large?(u-.35)*795+(noise(9)-.5)*470:speed*(Math.cos(angle)+.13);
   const vy=lower?156+noise(6)*188:large?-315-noise(2)*840:-Math.sin(angle)*speed;
   return {u,vx,vy,fine,lower,phase:noise(7)*5.4,spin:(i%2?1:-1)*(6+noise(1)*14),
     length:large?12+noise(3)*11:fine?2+noise(3)*6:4+noise(3)*9,
     life:lower?.21:large?.32+noise(5)*.09:.16+noise(5)*.16};
 });
 function facet(c,x,y,angle,r,width,shine){
   c.save();c.translate(x,y);c.rotate(angle);c.scale(r,width);
   // Two translucent planes, a deep blue bevel and a white fracture line.
   c.fillStyle='#1565a8';
   c.beginPath();c.moveTo(-1,-.44);c.lineTo(.18,-1);c.lineTo(1,.15);
   c.lineTo(-.24,1);c.lineTo(-.79,.62);c.closePath();c.fill();
   c.fillStyle=shine?'#e5ffff':'#78dcff';
   c.beginPath();c.moveTo(-1,-.44);c.lineTo(.18,-1);c.lineTo(-.03,.04);c.lineTo(-.79,.62);c.fill();
   c.fillStyle=shine?'#79fff6':'#289eef';
   c.beginPath();c.moveTo(.18,-1);c.lineTo(1,.15);c.lineTo(-.03,.04);c.fill();
   c.fillStyle='#ecfeff';
   c.beginPath();c.moveTo(-.94,-.43);c.lineTo(-.03,-.13);c.lineTo(1,.15);
   c.lineTo(-.05,.2);c.lineTo(-.24,1);c.lineTo(-.31,.14);c.fill();
   c.restore();
 }
 function breakIce(c,origin,age){
   if(age<0||age>410)return;
   const {x,y,size,dx,dy,ground,sky}=origin;
   const t=age/1000;
   c.save();c.translate(x,y);c.scale(size,size);
   c.beginPath();c.rect(-600,sky,1200,ground+5-sky);c.clip();
   // Leave a clear channel down the newly exposed blade. The two halves
   // of each strip peel apart, with the lower half skipping off the floor.
   for(const p of fragments){
     if(t>=p.life)continue;
     const flight=t+(p.fine?.076:.054),reach=flight*(1-.67*t);
     const px=dx*p.u+p.vx*reach;
     let py=dy*p.u+p.vy*flight+1870*flight*flight;
     if(py>ground){
       if(!p.lower)continue;
       const hit=(Math.sqrt(p.vy*p.vy+7480*(ground-dy*p.u))-p.vy)/3740;
       const dt=flight-hit;
       if(dt>.12)continue;
       py=ground-210*dt+1750*dt*dt;
     }
     const angle=p.phase+p.spin*t,shine=Math.cos(angle*1.7);
     const fade=1-smooth((t/p.life-.33)/.67);
     c.globalAlpha=fade;
     const r=p.length*(.76+.24*fade);
     if(p.fine){
       const turn=Math.atan2(p.vx,3740*flight-p.vy);
       if(t<.119){
         const trail=(1-t/.119)**2;
         c.globalAlpha=trail*.78;
         c.fillStyle=p.spin<0?'#9cfcff':'#41c9ff';
         c.beginPath();c.moveTo(px,py);c.lineTo(px-p.vx*.032*trail,py-p.vy*.032*trail);
         c.lineTo(px+1,py+1.8);c.fill();
         c.globalAlpha=fade;
       }
       spark(c,px,py,3.1,r*1.56,turn,false);
       continue;
     }
     const w=r*(.17+.34*Math.abs(Math.sin(angle)));
     facet(c,px,py,angle,r,w,shine>0);
     if(shine>.66){
       const flash=(shine-.66)/.34;
       c.globalAlpha=flash*fade;
       const gx=px+r*Math.cos(angle),gy=py+r*Math.sin(angle);
       haze(c,gx,gy,r,r,'#a2ffff',.74);
       for(let k=0;k<4;k++)spark(c,gx,gy,3,r*(k%2?.55:.91),.19+k*Math.PI/2,false);
     }
   }
   c.restore();
 }
 function burst(c,x,y,s,age,b){
   const span=b.finish?490:b.reversal?337:188,t=age/span;
   if(t<0||t>=1)return;
   const gold=b.finish,wide=gold?1.22:b.chase?.77:1;
   c.save();c.translate(x,y);c.scale(s*wide,s*wide);
   c.globalCompositeOperation='lighter';
   const fade=1-smooth(t),glow=gold?'#ffe3ac':'#76dfff';
   // Keep the compressed silhouette visible behind the held contact.
   haze(c,0,-38,108,gold?98:138,glow,(1-t)**4*(gold?.73:1));
   haze(c,0,0,185+90*t,9+12*t,glow,fade*.9);
   // Keep the closing ground burst below the blade and the flying facets.
   const h=clamp(t*7+.28)*fade*(gold?.48:1);
   if(b.reversal)for(let j=-4;j<=4;j++){
     const r=Math.sin(j*78.1+b.number)*.5+.5;
     c.globalAlpha=.78*fade;
     ice(c,j*12,1,5+r*6,h*(37+56*r),j*.255,gold&&j%2===0);
   }
   c.strokeStyle=glow;c.lineWidth=1.4*fade;
   c.beginPath();c.ellipse(0,0,42+169*t,4+19*t,0,0,Math.PI*2);c.stroke();
   for(let i=0;i<(gold?9:15);i++){
     const r=(Math.sin(732*i+26*b.number)+1)*.5;
     const u=(i*1.614%1)*2-1,py=t*(220*t-125-r*315);
     if(py>8)continue;
     c.globalAlpha=fade*(.6+.4*r);
     const particle=b.reversal?ice:spark;
     particle(c,u*(14+205*t),py,1+r*2,4+11*r,u*(.75+4*t),gold&&i%3===0);
   }
   c.restore();
 }
 // Draw the leading and trailing edge of a cut separately. Both move
 // through the same curve; only the wispy fringe survives the hit stop.
 function edge(c,b,x,y,s,age,far,top){
   // The overhead arc starts with the actual downswing, after the new
   // wind-up. Its tip accelerates with the sword instead of arriving first.
   const {path}=b.art,tailMs=b.reversal?145:82;
   const wind=b.finish?(b.wind-overhead)*.26:Math.min(b.reversal?146:96,b.wind*.53);
   if(age< -wind||age>=tailMs||path==='bash'||path==='lock')return;
   const u=clamp(1+age/wind),head=b.finish?u**1.28:1-(1-u)**1.45,tail=smooth((age+18)/(tailMs+17));
   const alpha=smooth(3*u)*(1-smooth(age/tailMs));
   const down=path==='down'||path==='drop',up=path==='rise',gold=b.reversal||path==='horizon';
   const farX=(far-x)/s;
   // A cubic follows the tip out of the backswing. The endpoints are in
   // the same boot-relative coordinates as the cel pivots.
   const span=path==='horizon'||path==='level'||path==='wide'||path==='spin'?Math.max(179,farX+37):182;
   // Follow the blade at the near enemy, then carry the ice across the row.
   const reach=farX+36;
   const points=b.art===horizonReturn?[-92,-169,37,-238,span*.66,-141,span,-45]:
     b.sweep&&b.id==='riChill'?[-77,-164,82,-228,reach*.69,-83,reach,-46]:
     b.sweep&&b.id==='riDisarm'?[90,-8,158,-98,reach*.73,-59,reach,-173]:
     b.sweep&&b.id==='riLinger'?[80,-8,143,-158,reach*.72,-30,reach,-125]:
     b.finish?[-154,-252,55,-343,247,-199,165,-6]:
     down?[-78,-197,81,-345,233,-178,158,-5]:
     up?[90,-8,209,-44,202,-122,138,-209]:
     path==='diagonal'?[-77,-164,77,-219,145,-122,139,-17]:
     path==='floor'?[43,-231,34,-175,24,-31,30,0]:
     path==='thrust'?[12,-98,66,-95,129,-91,202,-90]:
     path==='wave'?[62,-250,farX+89,-204,farX+50,-67,farX,-7]:
     path==='glide'?[-127,-48,15,0,97,-16,187,-78]:
     path==='frost'?[-85,-170,39,-213,167,-198,178,-89]:
     [-119,-99,-42,-40,116,path==='level'?-97:-41,span,-128];
   const thickness=path==='thrust'||path==='floor'?10:b.finish?34:b.reversal?18:down||path==='horizon'?16:12;
   const [x0,y0,x1,y1,x2,y2,x3,y3]=points;
   const high=down?300:up?244:path==='diagonal'||path==='wave'?260:235;
   c.save();c.translate(x,y);c.scale(s,Math.min(s,(y-top)/high));
   const track=[];
   for(let j=0;j<=22;j++){
     const p=j/22,t=tail+(head-tail)*p,r=1-t;
     const px=r*r*r*x0+3*r*r*t*x1+3*r*t*t*x2+t*t*t*x3;
     const py=r*r*r*y0+3*r*r*t*y1+3*r*t*t*y2+t*t*t*y3;
     const dx=r*r*(x1-x0)+2*r*t*(x2-x1)+t*t*(x3-x2);
     const dy=r*r*(y1-y0)+2*r*t*(y2-y1)+t*t*(y3-y2);
     const w=thickness*Math.sin(Math.PI*p)**.64/Math.max(1,Math.hypot(dx,dy));
     track.push([px,py,-dy*w,dx*w]);
   }
   const [tx,ty]=track.at(-1);
   function ribbon(lo,hi,color,opacity){
     c.beginPath();
     for(const [a,d,nx,ny] of track)c.lineTo(a+lo*nx,d+lo*ny);
     for(let j=track.length-1;j>=0;j--){
       const [a,d,nx,ny]=track[j];c.lineTo(a+hi*nx,d+hi*ny);
     }
     c.globalAlpha=opacity*alpha;c.fillStyle=color;c.fill();
   }
   const g=c.createLinearGradient(x0,y0,tx,ty);
   g.addColorStop(0,'#244ded00');g.addColorStop(.39,gold?'#008482':'#1956da');
   g.addColorStop(.82,gold?'#61ffbe':'#33dbff');g.addColorStop(1,gold?'#ffe3aa':'#daffff');
   ribbon(-1.12,.86,'#082550',.51);
   c.globalCompositeOperation='lighter';
   ribbon(-1,.86,g,.5);ribbon(-.21,.6,g,.76);
   ribbon(-.08,.11,'#d1fcff',.95);
   ribbon(-1.02,-.91,gold?'#ffd37c':'#6df5ff',.82);
   ribbon(1.18,1.22,'#d2ffff',.71);
   if(b.finish||path==='spin'||path==='horizon')ribbon(-1.58,-1.49,'#62ffc1',.65);
   for(let j=1;j<21;j+=2){
     const [a,d,nx,ny]=track[j],k=(j%5-2)*.85;
     c.globalAlpha=alpha*.58;
     const particle=b.reversal?ice:spark;
     particle(c,a+nx*k,d+ny*k,1+j%2,3+j%4,Math.atan2(ny,nx),gold&&j%3===0);
   }
   c.globalAlpha=alpha;haze(c,tx,ty,33,33,gold?'#ffd585':'#7aefff',.84);
   c.restore();
 }
 function mark(c,x,y,s,age,angle,gold){
   const t=age/(gold?259:193);
   if(t<0||t>=1)return;
   c.save();c.translate(x,y);c.scale(s,s);c.rotate(angle);
   c.globalCompositeOperation='lighter';
   const shade=gold?'#ffe8a4':'#81eafa',fade=(1-t)**2;
   haze(c,0,0,84,46,shade,fade);
   haze(c,0,0,122,9,'#f4ffff',fade);
   for(let j=0;j<2;j++){
     c.rotate(j?-1.21:0);c.globalAlpha=fade;
     const r=j?47:104,w=j?1.75:3.4;
     c.fillStyle=j?shade:'#fff';
     c.beginPath();c.moveTo(-r,0);c.lineTo(1,w);c.lineTo(r,0);c.lineTo(0,-w);c.fill();
   }
   c.restore();
 }
 function contact(c,b,unit,s,foot,age){
   if(age<0||age>490)return;
   const {path}=b.art,ground=path==='down'||path==='drop'||path==='floor'||path==='diagonal';
   const angle=path==='rise'?-.98:path==='glide'?-.29:path==='frost'?.68:ground?1.04:-.1;
   mark(c,unit.x,unit.y,s*(b.finish?.72:1),age,angle,b.reversal);
   if(ground){
     burst(c,unit.x,foot,s*(path==='diagonal'?.73:1),age,b);
     return;
   }
   const t=age/(b.reversal?265:178);
   if(t>=1)return;
   const lock=path==='lock'||path==='bash'||b.id==='riDisarm';
   const gold=lock||b.reversal||path==='horizon',fade=(1-t)**2;
   c.save();c.translate(unit.x,unit.y);c.scale(s,s);c.globalCompositeOperation='lighter';
   c.rotate(angle);
   c.lineWidth=2.4*fade;c.strokeStyle=gold?'#ffc96f':'#b7fbff';c.globalAlpha=fade;
   c.beginPath();c.ellipse(0,0,(lock||path==='thrust'?26:73)*t+7,80*t+6,0,0,Math.PI*2);c.stroke();
   for(let i=0;i<15;i++){
     const a=i*2.4+b.number*.54+(path==='spin'?t*4:0);
     const d=(36+((i*37)%83))*Math.sqrt(t);
     c.globalAlpha=(1-t)*.94;
     const particle=b.reversal||b.rain?ice:spark;
     particle(c,Math.cos(a)*d,Math.sin(a)*d+(lock?0:42*t*t),lock?1.2:2.3,8+i%4*3,a+1.57,gold&&i%3);
   }
   c.restore();
 }
 // Facets form against the flat of the blade. The left side is open
 // so the fighter remains readable even on a narrow battlefield.
 function ward(c,x,y,s,t,hit=false){
   if(t<=0||t>=1)return;
   c.save();c.translate(x,y);c.scale(s,s);
   const grow=hit?1:smooth(t*3.3),fade=1-smooth((t-.52)/.48);
   c.globalAlpha=grow*fade;
   c.globalCompositeOperation='lighter';
   const curve=v=>78-35*v*v;
   haze(c,74,-98,hit?76:44,120,'#48bdff',.52);
   for(let i=-3;i<3;i++){
     const v=i/3,w=(i+1)/3;
     const ax=curve(v),ay=-100+104*v*grow,bx=curve(w),by=-100+104*w*grow;
     const g=c.createLinearGradient(ax-57,ay,bx,by);
     g.addColorStop(0,'#155fbe00');g.addColorStop(.81,i%2?'#1cace250':'#77edf94a');g.addColorStop(1,'#ccffffd0');
     c.fillStyle=g;c.beginPath();c.moveTo(ax,ay);c.lineTo(bx,by);c.lineTo(5,-99+56*w);c.closePath();c.fill();
     c.strokeStyle='#a7ffff';c.lineWidth=1.7;c.beginPath();c.moveTo(ax,ay);c.lineTo(bx,by);c.stroke();
     c.globalAlpha=fade*grow*.46;c.lineWidth=.95;
     c.beginPath();c.moveTo(ax+7,ay);c.lineTo(bx+7,by);c.stroke();c.globalAlpha=grow*fade;
   }
   if(hit){
     const flash=(1-t)**4;
     haze(c,63,-103,112,16,'#daffff',flash);
     haze(c,63,-103,21,110,'#fff5de',flash);
     for(let j=0;j<17;j++){
       const a=(j*2.39)%3.2-1.6,d=(40+(j*47)%84)*Math.sqrt(t);
       c.globalAlpha=fade*(1-t)*.96;
       ice(c,58+Math.cos(a)*d,-101+Math.sin(a)*d+47*t*t,1.2+1.3*(j%2),9+10*(j%3),a+1.57,j%4===0);
     }
   }
   c.restore();
 }
 function hardHit(c,x,y,s,t){
   c.save();c.translate(x,y);c.scale(s,s);
   c.globalCompositeOperation='lighter';
   const alpha=(1-t)**5;
   haze(c,7,-113,104,93,'#f74324',alpha);
   c.translate(0,-109);c.rotate(-.36);
   haze(c,24,0,146,11,'#fff5c9',alpha);
   for(let i=0;i<15;i++){
     const a=i*2.4,d=(39+i%7*18)*Math.sqrt(t);
     c.globalAlpha=(1-t)**3;
     ice(c,Math.cos(a)*d,Math.sin(a)*d+97*t*t,1+i%3,8+6*(i%4),a+1.57,i%3!==0);
   }
   c.restore();
 }
 // Each enemy hit interrupts the recovery from the preceding hit. Use a
 // local canvas so co-op partners can react independently on the same beat.
 const reactions=new WeakMap();
 function brace(sprite){return reaction(sprite,0,false,true)}
 function reaction(sprite,damage,counter=false,prepare=false){
   if(!sprite||!motion)return false;
   const prior=reactions.get(sprite);
   prior?.();
   rest(sprite);
   const images=atlases(true);
   if(!images[3].naturalWidth||matchMedia('(prefers-reduced-motion: reduce)').matches){
     sprite.dataset.alPose=damage?'hurt':'guard';
     rest(sprite);
     const clear=()=>{clearTimeout(timer);delete sprite.dataset.alPose;rest(sprite);reactions.delete(sprite)};
     const timer=setTimeout(clear,220/effectSpeed());
     reactions.set(sprite,clear);
     return true;
   }
   const canvas=prior?.canvas||document.createElement('canvas'),c=canvas.getContext('2d');
   if(!c)return false;
   canvas.className='riReaction';
   canvas.setAttribute('aria-hidden','true');
   // The same 420 × 315 local space serves party slots and the full-size
   // actor. Round the backing scale up, retaining the original 2x ceiling.
   const density=sprite.getBoundingClientRect().height*(globalThis.devicePixelRatio||1)/210;
   const ratio=Math.min(2,Math.max(1,Math.ceil(density*4)/4));
   if(canvas.width!==420*ratio){
     canvas.width=420*ratio;canvas.height=Math.ceil(315*ratio);
   }
   stop.canvas=canvas;
   sprite.append(canvas);
   sprite.dataset.riReact=prepare?'brace':damage?'hurt':counter?'counter':'absorb';
   const duration=prepare?236:damage?439:counter?390:324;
   const heavy=damage>=10;
   const start=performance.now();
   let frame;
   function stop(){
     cancelAnimationFrame(frame);
     canvas.remove();delete sprite.dataset.riReact;reactions.delete(sprite);
   }
   function tick(now){
     const ms=Math.max(0,now-start)*effectSpeed(),t=ms/duration;
     if(t>=1||!motion||!sprite.isConnected){stop();return}
     const sy=canvas.height/315;
     c.setTransform(ratio,0,0,sy,210*ratio,294*sy);c.clearRect(-210,-294,420,315);
     let n=28,x=0,y=0;
     if(prepare){
       n=t<.42?27:28;
       x=5*smooth(t*2);
     }else if(damage){
       n=ms<61?30:heavy&&ms<174?31:ms<266?32:ms<365?35:27;
       x=-(heavy?43:24)*smooth(ms/86)*(1-smooth((ms-212)/204));
       if(n===31)y=12-37*Math.sin(Math.PI*(ms-61)/113);
     }else{
       n=ms<38?28:ms<120?29:counter&&ms<249?34:ms<212?28:27;
       x=-13*smooth(ms/48)*(1-smooth((ms-60)/90))+(counter?12*Math.sin(Math.PI*t):0);
     }
     haze(c,x,0,91,10,'#080b1b',.97);
     paint(c,images,n,x,y,1);
     if(damage)hardHit(c,0,0,1,t);
     else ward(c,x,0,1,prepare?t*.62:Math.min(1,t*(counter?1.65:1)+.01),!prepare);
     frame=requestAnimationFrame(tick);
   }
   reactions.set(sprite,stop);
   tick(start);
   return true;
 }
 function stance(c,spec,images,x,y,s,time,top){
   const {kind,id,ms}=spec,p=time/ms,age=time-spec.beats[0].at;
   const guard=kind==='guard',power=kind==='power',forge=kind==='forge';
   const rise=smooth(p*3.2),fall=1-smooth((p-.63)/.37),light=rise*fall;
   const shift=(guard?7:power?-5:3)*s*light;
   const crouch=['riPlate','riShelf','riTension','riParry'].includes(id);
   const pose=guard?(crouch?33:28):power?35:forge?27:21;
   const n=p<.1?0:p<.25?27:p<.7?pose:p<.9||spec.guard?27:0;
   c.save();
   haze(c,x,y,95*s,11*s,'#02071c',.94);
   if(!guard){
     c.globalCompositeOperation='lighter';
     haze(c,x,y-65*s,129*s,160*s,power?'#4aa3ed':'#0050bf',light*(power?.6:.35));
     const ring=clamp((age+90)/250);
     c.strokeStyle=power?'#95ffd2':'#70ddff';c.lineWidth=1.6*s;
     c.globalAlpha=(1-ring)*light;
     c.beginPath();c.ellipse(x,y-6*s,(43+111*ring)*s,(8+14*ring)*s,0,0,2*Math.PI);c.stroke();
     for(let j=0;j<(power?23:12);j++){
       const a=j*2.4,k=(p+j*.423)%1;
       c.globalAlpha=light*Math.sin(Math.PI*k);
       ice(c,x+Math.sin(a)*(102-30*k)*s,y-(17+212*k)*s,2.25*s,(6+11*(j%3))*s,.19*Math.cos(a),power&&j%4===0);
     }
   }
   c.restore();
   const body=frame(n,x+shift,y,s,top);
   paint(c,images,n,body.x,body.y,body.size);
   if(spec.guard)ward(c,x+shift,y,s,p);
   if(!guard){
     const [,,,bottom,pivot,tx,ty]=poses[pose],scale=s*factor(pose);
     const bx=x+shift+(tx-pivot)*scale,by=y+(ty-bottom)*scale;
     c.save();c.globalCompositeOperation='lighter';
     const flash=light*(1-smooth(Math.abs(age)/150));
     haze(c,bx,by,86*s,14*s,'#abfaff',flash);
     haze(c,bx,by,11*s,69*s,'#e3ffff',flash);
     if(forge){
       c.translate(x+shift,y);c.scale(s,s);
       c.rotate(-.73);
       haze(c,93,-21,85,12,'#a7faff',flash);
     }
     c.restore();
   }
 }
 // Solo play has already resolved the whole card when the hand redraws.
 // Only replay HP when the hit log exactly explains the change. A boss
 // swapping forms or a second player's attack keeps the normal display.
 function hpSequence(flight){
   if(!flight.riHits.size||flight.card.kind)return null;
   const bars=new Map(),hits=[];
   for(const [event,beat] of flight.riHits){
     const [i,,,amount]=event;
     if(!(amount>0))continue;
     const enemy=game.enemies[i];
     if(!enemy)continue;
     if(!bars.has(i))bars.set(i,{hp:enemy.hp,end:enemy.hp,max:enemy.max});
     const bar=bars.get(i);
     bar.hp+=amount;
     hits.push({bar,amount,at:beat.at});
   }
   for(const [i,bar] of bars){
     const unit=document.getElementById('unit'+i);
     if(unit?.querySelector('.plate>div>strong')?.textContent!==bar.hp+' / '+bar.max)bars.delete(i);
   }
   function show(bar,hp,initial=false){
     if(bar.unit?.isConnected)healthFX.set(bar.unit,hp,bar.max,initial);
   }
   const drops=flight.card.beats.filter(b=>b.drop&&b.left>=0),stock=new Map();
   for(const b of drops)if(!stock.has(b.target))stock.set(b.target,b.left+1);
   // A later Trace, Stars or Linger can add new blades after the final hit.
   function settle(){
     if(game?.rime)for(const i of stock.keys())showRimeBlades(i,rimeKit.overhead(game,game.enemies[i]));
     stock.clear();
   }
   let next=0,fall=0;
   return {
     bind(){
       for(const [i,n] of stock)showRimeBlades(i,n);
       for(const [i,bar] of bars){
         bar.unit=document.getElementById('unit'+i);
         show(bar,bar.hp,true);
       }
     },
     tick(time){
       const firstDrop=fall;
       while(fall<drops.length&&drops[fall].at-drops[fall].wind<=time){
         const b=drops[fall++];
         stock.set(b.target,b.left);
       }
       if(stock.size&&time>=flight.impact)settle();
       else if(firstDrop!==fall)for(const [i,n] of stock)showRimeBlades(i,n);
       // A fast volley can land several hits within one frame. Keep each
       // event on its clock but only start one HP animation per target.
       if(next===hits.length||hits[next].at>time)return;
       do{
         const {bar,amount}=hits[next++];
         bar.hp-=amount;bar.dirty=true;
       }while(next<hits.length&&hits[next].at<=time);
       for(const bar of bars.values())if(bar.dirty){
         bar.dirty=false;
         show(bar,bar.hp);
       }
     },
     finish(){settle();for(const bar of bars.values())show(bar,bar.end)}
   };
 }
 // The combat log, audio, and input use real time. Draw the same contact
 // frame throughout the stop, even for sparks and blades already in flight.
 function strokeAge(b,time,slam){
   const age=time-b.at;
   if(!slam)return age;
   const paused=Math.min(slam.stop,Math.max(0,time-slam.at));
   return age-paused+(b.at>slam.at?slam.stop:0);
 }
 // Stretch only the loaded part of the wind-up. Preserve both the initial
 // lift and the fast descent, including when starting a single hit up close.
 function windProgress(b,age){
   if(!b.finish)return clamp(1+age/b.wind);
   const drive=b.wind-overhead,t=b.wind+age;
   const lift=.52*drive,release=.69*drive+overhead;
   if(t<=lift)return clamp(t/drive);
   if(t>=release)return clamp(1+age/drive);
   return .52+.17*(t-lift)/(release-lift);
 }
 // Bare blade: a short plant, a low dash, a quick cut, then a ready stance.
 // Only an ice-clad stroke braces against the blade before the release.
 function swing(c,images,b,previous,start,foot,s,back,age,far,braced,top){
   const {frames,path}=b.art,p=windProgress(b,age),heavy=b.reversal;
   const leap=b.id==='riCanopy'||path==='drop';
   const origin=previous?.end??start;
   const launch=heavy?(b.finish?.62:.34):previous?.06:.16;
   const step=smooth((p-launch)/(.94-launch));
   const load=Math.sin(Math.PI*clamp(p/(launch+.17)));
   const push=heavy?(b.finish?24:13):previous?3:8;
   const brake=Math.sin(Math.PI*clamp(age/(heavy?95:43)))*(b.finish?10:heavy?6:3);
   const reset=!heavy?smooth((age-54)/112):0;
   const front=origin+(b.end-origin)*step+(brake-push*load-reset*14)*s;
   const jump=Math.sin(Math.PI*step)*(leap?38:path==='rise'?12:heavy?0:5);
   const release=b.finish?.69:b.wind>240?.6:.43;
   const apex=b.finish?.53:b.wind>240?.46:.35;
   const progress=!heavy?.65*p+.35*smooth((p-.28)/.69):
     p<release?apex*smooth(p/release):apex+(1-apex)*((p-release)/(1-release))**1.51;
   const idx=Math.min(frames.length-1,Math.floor(progress*(frames.length-1)+(heavy?.23:.36)));
   let n=frames[idx];
   if(previous&&idx===0)n=previous.pose??previous.art.frames.at(-1);
   const low=path==='down'||path==='floor'||path==='diagonal'||path==='drop';
   if(!heavy&&age>69)n=age<130?(low?18:path==='rise'?8:6):age<187?19:27;
   if(back>.05){
     if(heavy)n=back<.3?(low?18:6):back<.63?19:back<.89?27:braced?27:0;
     else if(back>.32)n=back<.8||braced?27:0;
   }
   const {x,y,size:bodyScale}=frame(n,front+(start-front)*back,foot,s,top,jump+Math.sin(Math.PI*back)*(heavy?17:9));
   // A single afterimage follows the approach. Stationary return cuts use
   // just the luminous edge so the next hand and the enemy stay readable.
   if(!heavy&&age<0&&step>0&&step<1){
     const past=smooth((p-39/b.wind-launch)/(.94-launch));
     const distance=(step-past)*(b.end-origin);
     if(Math.abs(distance)>16*s){
       const trail=frame(frames[Math.max(0,idx-1)],x-distance,foot,s,top,jump*.7);
       c.save();c.globalAlpha*=.24*Math.sin(Math.PI*step);
       paint(c,images,frames[Math.max(0,idx-1)],trail.x,trail.y,trail.size);
       c.restore();
     }
   }
   c.save();
   haze(c,x,foot,94*s,12*s,'#02071c',.9);
   if(age<0){
     const [,,,bottom,pivot,tx,ty]=poses[n],size=bodyScale*factor(n);
     c.globalCompositeOperation='lighter';
     haze(c,x+(tx-pivot)*size,y+(ty-bottom)*size,41*s,41*s,b.reversal?'#ffe09d':'#89fcff',smooth(p)*.75);
     if(b.finish||leap||path==='spin'){
       for(let j=0;j<9;j++){
         const k=(p*1.6+j/9)%1;
         c.globalAlpha=Math.sin(k*Math.PI)*.68;
         const particle=b.reversal?ice:spark;
         particle(c,x+(j-4)*26*s,y-k*145*s,2*s,14*s,.32,b.finish&&j%2);
       }
     }
   }
   // Kick a few sparks back under the boots, including on a sliding retreat.
   if(!previous||back){
     const moving=back||step,dir=back?1:-1;
     c.globalCompositeOperation='lighter';
     for(let j=0;j<13;j++){
       const q=clamp(moving*1.8-j/15);
       if(!q||q===1)continue;
       c.globalAlpha=(1-q)*.71;
       const dx=dir*(48+(37+19*(j%5))*q),dy=Math.sin(Math.PI*q)*(9+(j%7)*5);
       spark(c,x+dx*s,foot-dy*s,1.5*s,(7+(j%5)*3)*s,dir*1.31,false);
     }
   }
   c.restore();
   edge(c,b,x,y,bodyScale,age,far,top);
   paint(c,images,n,x,y,bodyScale,coating(b,age));
   return {end:x,pose:n,foot:y,size:bodyScale,target:b.target};
 }
 // The suspended blades come down point first. Their damage is already in the
 // attack log, so this layer never creates another attack or touch target.
 function rainSword(c,b,unit,s,age,top){
   const travel=b.drop?b.wind:190;
   if(age < -travel||age>182)return;
   const k=clamp(1+age/travel),fade=clamp(1-age/182),lane=(b.number*3)%7-3;
   const x=unit.x+(lane*10+lane*16*(1-k))*s;
   const y=top+(unit.y-top)*k*k+Math.min(1,Math.max(0,age/95))*22*s;
   c.save();c.globalAlpha=fade*smooth(k*4);
   c.translate(x,y);c.rotate(lane*.088);c.scale(s,s);
   c.globalCompositeOperation='lighter';
   haze(c,0,-89,39,151,'#47d4ff',.65);
   for(const side of [-1,1]){
     c.fillStyle=side<0?'#81e7ff':'#167bc5';
     c.beginPath();c.moveTo(0,17);c.lineTo(side*10,-10);
     c.lineTo(side*7,-92);c.lineTo(0,-104);c.closePath();c.fill();
   }
   c.strokeStyle='#efffff';c.lineWidth=2;
   c.beginPath();c.moveTo(0,15);c.lineTo(0,-120);c.stroke();
   c.strokeStyle='#ffe59d';c.lineWidth=4;
   c.beginPath();c.moveTo(-16,-95);c.lineTo(0,-89);c.lineTo(16,-95);c.stroke();
   c.restore();
 }
 // A downward kick, a short rebound, then two smaller oscillations. Move
 // the scenery, combatants and paint together, keeping the hand and HUD still.
 // One stroke drives the camera even when every enemy is struck at once.
 function slamCamera(stage,canvas,scale,age){
   const duration=216;
   if(!stage||age>=duration)return [];
   const size=Math.max(.46,Math.min(1.35,scale));
   const track=[[0,2,10],[.13,-3,-6],[.27,2,4],[.45,-1,-3],[.62,.6,1.6],[.81,-.3,-.8],[1,0,0]];
   const move=(el,sign=1)=>{
     const frames=track.map(([offset,x,y])=>({offset,easing:'ease-out',
       translate:x*sign*size+'px '+y*sign*size+'px'}));
     // Show the full kick on the first painted frame, even at 2x.
     const a=el.animate(frames,{delay:-Math.max(0,age-34),duration,composite:'add'});
     a.playbackRate=effectSpeed();
     return a;
   };
   const hud=stage.querySelectorAll(':scope > header,:scope > .controls,:scope > .rack');
   return [move(stage),move(canvas),...Array.from(hud,el=>move(el,-1))];
 }
 function live(spec,events,units,flight,selector,rect,ally=false){
   const root=main.querySelector(selector),seat=root?.dataset.seat??selector;
   const previous=active.get(seat);
   const carry=previous?.spec.ready&&previous.turn===game.turn&&previous.floor===game.floor&&
     (game.coop||previous.actor===game)&&previous.elapsed<previous.spec.ms-64?previous.pose:null;
   previous?.stop();
   if(carry)connect(spec,carry);
   const fields=!spec.reduced&&typeof rimeFields!=='undefined'?rimeFields:null;
   if(!ally)fields?.score(spec);
   assign(spec,events,flight);
   let sprite=root?.querySelector('.riFighter');
   if(spec.reduced){
     // A stationary change of equipment, with no approach or flash.
     if(!spec.beats[0].reversal||!sprite)return ()=>{};
     const equip=()=>{sprite.dataset.riIce='1';rest(sprite)};
     equip();
     flight.syncRime=()=>{
       if(still.finished)return;
       sprite=main.querySelector(selector+' .riFighter')||sprite;equip();
     };
     function still(c,time){if(time>=spec.beats[0].at)still.cleanup()}
     still.cleanup=()=>{
       if(still.finished)return;
       still.finished=true;delete sprite.dataset.riIce;rest(sprite);
     };
     return still;
   }
   const images=atlases(),scale=rect.width/1280;
   if(!sprite||!scale)return ()=>{};
   const state={actor:game,turn:game.turn,floor:game.floor,elapsed:0,spec,stop:cleanup};
   const hp=game.coop&&selector!=='.hero'?null:hpSequence(flight);
   const impacts=new Map();
   for(const [ev,b] of flight.riHits){
     const unit=units.find(u=>u.i===ev[0]);
     if(unit)impacts.set(b.at+'-'+unit.i,{b,unit});
   }
   const strikes=spec.kind?[]:spec.beats.filter(b=>!b.rain);
   const scene=spec.cutMs?fields.burial(spec,units,flight,rect,paint,images):fields?.create(spec,impacts,ally);
   // The rare volley and constellation already carry their own projectiles.
   const rain=[];
   if(!spec.kind)for(const b of spec.beats){
     const volley=b.id==='riArsenal'||b.id==='riSky';
     if(volley?scene:!b.rain)continue;
     for(const target of b.targets||[b.target]){
       const unit=units.find(u=>u.i===target);
       if(unit)rain.push({b,unit});
     }
   }
   let start,foot,s,top,far,current=0,braced=false,hidden,shake,shell,view;
   // Use the same stage coordinates as the drawings. Include the previous
   // contact point when the player chains a guard into the return movement.
   function bounds(){
     if(spec.cutMs||spec.kind==='mirror'||!s)return;
     if(spec.kind){
       const prior=carry?.end??start;
       return [Math.min(start,prior)-245*s,foot-300*s,Math.max(start,prior)+245*s,foot+105*s];
     }
     // Both the cut-in and the foreground are clipped to the field.
     if(scene)return [0,top-2,1280,foot+Math.max(3,24*s)+2];
     if(spec.slam)return;
     // Keep the full horizontal sweep. Allow for the backswing, contact
     // sparks and the long glow above a falling sword at the top of the field.
     let upper=foot-410*s,lower=foot+130*s;
     if(carry){
       upper=Math.min(upper,carry.foot-410*carry.size);
       lower=Math.max(lower,carry.foot+130*carry.size);
     }
     if(rain.length)upper=Math.min(upper,top-255*s);
     for(const u of units){
       upper=Math.min(upper,u.y-(rain.length?255:220)*s);
       lower=Math.max(lower,u.y+220*s);
     }
     return [0,upper,1280,lower];
   }
   function measure(){
     const box=sprite.getBoundingClientRect();
     start=(box.left+box.width*.5-rect.left)/scale;
     foot=(box.bottom-rect.top)/scale;s=box.height/scale/210;
     const header=main.querySelector('.battle header')?.getBoundingClientRect();
     top=Math.min(foot-168*s,Math.max(0,((header?.bottom??rect.top)-rect.top)/scale)+3);
     for(const u of units){
       const box=main.querySelector('#unit'+u.i+' .sprite')?.getBoundingClientRect();
       if(!box?.width)continue;
       u.x=(box.left+box.width*.5-rect.left)/scale;
       u.y=(box.top+box.height*.54-rect.top)/scale;
       u.size=box.height/scale;
     }
     far=Math.max(...units.map(u=>u.x),start+250);
     const near=Math.min(...units.map(u=>u.x));
     for(const b of strikes){
       const aim=units.find(u=>u.i===b.target)||units[0];
       b.sweep=units.length>1&&(b.targets?.length>1||['riChill','riDisarm','riLinger','riVisor'].includes(b.id));
       const contactX=b.sweep?near:aim?.x??start+335;
       b.end=Math.max(start+8,contactX-b.art.reach*s);
     }
     if(spec.slam)shell=breakOrigin(spec.slam,foot,s,top);
     view={start,foot,s,top};
     braced=sprite.classList.contains('riBraced');
     draw.bounds=bounds();
     draw.holdUntil=0;
   }
   function conceal(){
     if(hidden===sprite||!images[0].naturalWidth)return;
     if(hidden)delete hidden.dataset.riSwing;
     sprite.dataset.riSwing=spec.continued?'chain':'attack';hidden=sprite;
   }
   function cleanup(){
     draw.finished=true;
     for(const a of shake||[])a.cancel();
     if(active.get(seat)!==state)return;
     active.delete(seat);
     if(hidden)delete hidden.dataset.riSwing;
     if(game?.turn===state.turn&&main.querySelector('.battle'))hp?.finish();
   }
   active.set(seat,state);
   measure();
   // The hand can shrink from two rows to one while the blade stays out.
   flight.syncRime=()=>{
     if(active.get(seat)!==state)return;
     sprite=main.querySelector(selector+' .riFighter')||sprite;
     measure();hp?.bind();
     if(spec.kind!=='mirror'&&!spec.cutMs)conceal();
   };
   function draw(c,time){
     if(active.get(seat)!==state)return;
     if(time>=spec.ms||!game||game.turn!==state.turn||game.floor!==state.floor||
        (!game.coop&&state.actor!==game)){cleanup();return}
     if(!sprite.isConnected){
       sprite=main.querySelector(selector+' .riFighter');
       if(!sprite){cleanup();return}
       measure();hp?.bind();
     }
     state.elapsed=time;hp?.tick(time);
     if(spec.slam&&!shake&&time>=spec.slam.at)
       shake=slamCamera(main.querySelector('.battle'),c.canvas,scale,time-spec.slam.at);
     if(spec.kind==='mirror'){
       const b=spec.beats[0],target=units.find(u=>u.i===b.target);
       if(!target)return;
       const age=time-b.at,x=start+60*s,y=foot-102*s,d=target.x-x;
       const k=smooth((time-53)/(b.at-53));
       c.save();c.globalCompositeOperation='lighter';
       const u=x+d*k,v=y+(target.y-y)*k;
       haze(c,u,v,42*s,31*s,'#75ffe6',1-smooth(age/133));
       c.globalAlpha=smooth(k*4)*(1-smooth(age/158));
       c.strokeStyle='#a1ffff';c.lineWidth=2*s;
       c.beginPath();c.moveTo(x,y);c.quadraticCurveTo((x+u)/2,v+56*s,u,v);c.stroke();
       c.restore();mark(c,target.x,target.y,s,age,-.9,true);
       return;
     }
     if(spec.cutMs){
       if(time>spec.cutMs*.47&&time<spec.ms-93)conceal();
       else if(hidden){delete hidden.dataset.riSwing;hidden=null}
       scene(c,time,view);return;
     }
     if(!images[0].naturalWidth)return;
     conceal();
     // During the freeze the camera moves the existing canvas via CSS.
     // Slash also holds its final stance while the next input is available.
     if(spec.slam&&time>=spec.slam.at&&time<spec.slam.at+spec.slam.stop)
       draw.holdUntil=spec.slam.at+spec.slam.stop;
     if(spec.id==='riSlash'&&time>=spec.beats.at(-1).at+200&&time<spec.returnAt)
       draw.holdUntil=spec.returnAt;
     if(spec.kind){
       const x=carry?start+(carry.end-start)*(1-smooth(time/158)):start;
       stance(c,spec,images,x,foot,s,time,top);return;
     }
     while(current+1<strikes.length&&time>=strikes[current+1].at-strikes[current+1].wind)current++;
     const b=strikes[current];
     const sky=scene?.(c,time,view,shell)??top;
     if(scene){
       c.save();c.beginPath();c.rect(0,top,1280,foot-top+24*s);c.clip();
     }
     // The impact belongs to each target, the broken shell to one weapon.
     // Paint the flash under the luminous blade so its white core reads
     // through the hit stop, and leave the shards at the contact point.
     if(shell){
       const age=strokeAge(spec.slam,time,spec.slam);
       for(const {b:hit,unit} of impacts.values())if(hit===spec.slam)contact(c,hit,unit,s,foot,age);
       breakIce(c,shell,age);
     }
     if(b){
       const age=strokeAge(b,time,spec.slam),hold=b.finish?176:b.reversal?85:44;
       const release=spec.returnAt??Math.max(b.at+hold,spec.beats.at(-1).at+65);
       const back=current===strikes.length-1?smooth((time-release)/(spec.ms-release)):0;
       const inherited=current===0&&carry;
       const blend=inherited?1-smooth(time/Math.min(b.wind,190)):0;
       const base=blend?foot+(carry.foot-foot)*blend:foot;
       const size=blend?s+(carry.size-s)*blend:s;
       state.pose=swing(c,images,b,strikes[current-1]||inherited,start,base,size,back,age,far,braced,top);
     }else paint(c,images,27,start,foot,s);
     if(scene&&rain.length){
       c.save();c.beginPath();c.rect(0,sky,1280,foot-sky+24*s);c.clip();
     }
     for(const {b:drop,unit} of rain)rainSword(c,drop,unit,s,strokeAge(drop,time,spec.slam),sky);
     if(scene&&rain.length)c.restore();
     for(const {b:hit,unit} of impacts.values())if(hit!==spec.slam)
       contact(c,hit,unit,s,foot,strokeAge(hit,time,spec.slam));
     if(scene)c.restore();
   }
   draw.reuse=time=>time<draw.holdUntil&&sprite.isConnected&&game?.turn===state.turn&&
     game.floor===state.floor&&(game.coop||state.actor===game);
   draw.cleanup=cleanup;
   return draw;
 }
 return {select,assign,sounds,connect,live,label,brace,reaction,coating,rest,duel,endingFiles,endingScore,ending,strokeAge,windProgress};
})();
if(typeof module!=='undefined'&&module.exports)module.exports=rimeStyle;

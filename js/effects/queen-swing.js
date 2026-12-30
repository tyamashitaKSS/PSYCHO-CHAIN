'use strict';
// A rigid sword pose is [guardX, guardY, cropHeight, angle]. Each crop in
// swords.webp has its own measured point. Drive the point, then solve the guard.
const queenSwing=(()=>{
 const tips={white:[[0,613],[-1,611],[-1,610]],black:[[2,610],[0,609],[2,608]]};
 const clamp=n=>Math.max(0,Math.min(1,n));
 const ease=x=>{const p=clamp(x);return p*p*(3-2*p)};
 const lerp=(a,b,p)=>a+(b-a)*p;
 const mix=(a,b,p,lift=0)=>{
   const turn=b[3]-a[3];
   return [lerp(a[0],b[0],p),lerp(a[1],b[1],p)-lift*Math.sin(p*Math.PI),lerp(a[2],b[2],p),
     a[3]+Math.atan2(Math.sin(turn),Math.cos(turn))*p];
 };
 function point(tone,form,length,angle){
   if(tone==='red')return [-Math.sin(angle)*length*.775,Math.cos(angle)*length*.775];
   const [i,j]=tips[tone][form-1],x=i*length/620,y=(j/620-.22)*length;
   return [x*Math.cos(angle)-y*Math.sin(angle),x*Math.sin(angle)+y*Math.cos(angle)];
 }
 // Nine full, separately painted poses per blade. Pixel positions in each
 // 1254px sheet are [point, guard ruby, pommel]. The grip and the gem are
 // offset by perspective; register the point first and use only rigid turns.
 const painted={
   'cleave-black-1':[
     [84,38,266,254,342,367],[627,17,629,257,630,381],[1168,39,1002,254,931,367],
     [381,464,176,621,79,713],[815,605,549,606,431,605],[1219,710,966,581,857,533],
     [357,1186,159,930,69,842],[622,1228,625,922,625,812],[903,1194,1094,932,1169,835]
   ],
   'cleave-black-2':[
     [79,33,276,261,348,369],[627,20,629,271,630,388],[1175,33,1000,260,933,369],
     [374,448,173,629,69,725],[825,605,546,600,418,598],[1210,706,971,578,854,521],
     [353,1178,163,932,71,833],[626,1219,628,927,628,804],[900,1182,1095,932,1180,829]
   ],
   'cleave-black-3':[
     [82,31,283,260,348,389],[625,11,639,270,642,398],[1171,24,1024,252,956,388],
     [397,454,180,633,70,738],[821,602,559,605,435,608],[1222,714,971,580,854,530],
     [358,1190,162,933,67,847],[628,1236,633,933,632,812],[907,1203,1095,928,1180,832]
   ],
   'cleave-white-1':[
     [82,34,264,253,344,367],[628,17,629,258,629,383],[1171,36,1001,255,929,368],
     [380,461,173,621,76,713],[820,605,552,604,427,603],[1217,711,967,579,853,524],
     [358,1189,158,931,67,836],[621,1233,625,922,625,806],[899,1192,1094,930,1171,832]
   ],
   'cleave-white-2':[
     [78,31,276,261,347,370],[628,19,629,272,628,389],[1177,31,1000,260,931,369],
     [375,447,173,629,69,724],[822,605,547,601,416,599],[1211,709,970,578,855,519],
     [353,1179,163,932,72,832],[627,1218,628,928,626,804],[898,1184,1095,933,1181,830]
   ],
   'cleave-white-3':[
     [78,27,282,262,350,388],[626,6,640,270,644,400],[1174,20,1023,253,956,388],
     [399,452,178,633,68,736],[823,602,560,604,431,608],[1227,717,972,580,854,528],
     [361,1191,161,934,69,843],[629,1238,633,934,633,809],[906,1205,1094,930,1181,833]
   ]
 };
 const cells=[0,407,841,1254],rows=[0,414,790,1254];
 const strips=Object.fromEntries(Object.entries(painted).map(([name,frames])=>[name,frames.map((f,i)=>{
   const [tx,ty,gx,gy,px,py]=f,j=i%3,k=Math.floor(i/3);
   const sx=cells[j],sy=rows[k];
   return {tx,ty,gx,gy,sx,sy,w:cells[j+1]-sx,h:rows[k+1]-sy,
     axis:Math.atan2(ty-py,tx-px),span:Math.hypot(tx-px,ty-py)};
 })]));
 const celName=(tone,form)=>'cleave-'+tone+'-'+form;
 const burstName=tone=>tone==='white'?'cleave-feathers':'cleave-petals';
 // Key drawings 0, 4 and 8 surround six in-betweens. Hold the impact drawing
 // throughout hitstop. Expose the same timing to the frame-by-frame viewer.
 const beats=[0,.33,.61,.84,1];
 function celTime(cut,i){
   if(i===4)return cut.at+cut.stop*.5;
   return i<4?cut.at-cut.pre*(1-beats[i]):
     cut.at+cut.stop+(cut.post-cut.stop)*(1-beats[8-i]);
 }
 function celIndex(cut,time){
   const dt=time-cut.at;
   if(dt>=0&&dt<=cut.stop)return 4;
   const p=dt<0?1+dt/cut.pre:1-(dt-cut.stop)/(cut.post-cut.stop);
   let i=0;
   while(i<4&&p>=(beats[i]+beats[i+1])/2)i++;
   return dt<0?i:8-i;
 }
 function framePose(tone,form,i,pos){
   const f=strips[celName(tone,form)][i];
   const [x,y,length,angle]=pos,[dx,dy]=point(tone,form,length,angle);
   return {f,x:x+dx,y:y+dy,turn:Math.atan2(dy,dx)-f.axis,scale:length*.975/f.span};
 }
 function exposure(track,time){
   const first=track[0],last=track.at(-1);
   const mix=ease((time-first.at+first.pre+95)/95)*ease((last.at+last.post+105-time)/105);
   if(!mix)return null;
   let active=first;
   for(let j=1;j<track.length;j++){
     const next=track[j];
     if(time<(active.at+active.post+next.at-next.pre)/2)break;
     active=next;
   }
   return {index:celIndex(active,time),mix};
 }
 // Tangent, curvature, sweep, tilt, travel direction. The edge of a ward
 // curves around the throne. A return stroke traces a different diagonal.
 const styles={
   sweep:[0,1,1.06,.74,1], fall:[Math.PI/2,1,1.04,.06,1],
   cleave:[.72,1,1.05,.12,1], rise:[-.69,-1,1.03,-.34,1],
   back:[0,1,1.08,.68,-1], ward:[Math.PI/2,1,1.32,-.51,-1],
   mantle:[Math.PI/2,1,1.32,-.51,1]
 };
 function plan(kind,n){
   const power=Number(n)||0;
   let score,title,first=960;
   if(kind==='forgeWhite'){title='白の巨剣';score=['rise']}
   else if(kind==='forgeBlack'){title='黒の巨剣';score=['cleave']}
   else if(kind==='forgeCross'){title='交差斬り';score=['cross'];first=1110}
   else if(kind==='forgeRed'){title='紅の巨剣';score=['sweep'];first=1110}
   else if(kind==='white'){
     if(power>=260){title='三重結界';score=['ward','mantle','ward']}
     else if(power>=55){title='双月の護り';score=['mantle','ward']}
     else{title='白銀の弧';score=['ward']}
   }else if(kind==='revoke'){
     first=1110;
     title=power>=1000?'双剣・終審':'双剣・交差斬り';
     score=power>=1000?['cleave','rise','back','cross']:power>=260?['sweep','cross']:['cross'];
   }else if(kind==='silence'){
     first=460;title='沈黙命令';score=['fall'];
   }else if(power>=1000){title='四連・王の裁断';score=['sweep','rise','back','fall']}
   else if(power>=260){title='三連斬り';score=['cleave','rise','fall']}
   else if(power>=120){title='返し斬り';score=['cleave','rise']}
   else if(power>=55){title='縦斬り';score=['fall']}
   else{title='横薙ぎ';score=['sweep']}
   const quick=kind==='silence',guard=kind==='white';
   const cuts=[];
   let hit=first;
   score.forEach((style,i)=>{
     const last=i===score.length-1;
     if(i)hit+=last?345:284;
     const tone=kind==='forgeRed'?'red':kind==='forgeWhite'||guard||quick||kind==='revoke'&&i%2===1?'white':'black';
     const add=(tone,style)=>cuts.push({at:hit,style,tone,i,last,
       pre:i?104:quick?126:184,stop:last&&!quick?54:27,post:last&&!quick?202:94});
     if(style==='cross'){add('white','rise');add('black','cleave')}
     else add(tone,style);
   });
   return {title,first,hit,ms:hit+(quick?320:485),cuts,
     accents:cuts.filter(c=>!c.last).map(c=>c.at)};
 }
 // The tip reaches the tangent at dt=0, holds for the impact, then decelerates.
 // Sampling by elapsed time keeps trails stable during fast play and replay seeks.
 function phase(cut,dt){
   if(dt<0)return Math.pow(clamp(1+dt/cut.pre),2.85)-1;
   if(dt<=cut.stop)return 0;
   return 1-Math.pow(1-clamp((dt-cut.stop)/(cut.post-cut.stop)),2.55);
 }
 function arc(cut,u){
   const [t,bend,sweep,tilt,dir]=styles[cut.style];
   const a=u*sweep*dir,dx=cut.radius*Math.sin(a),dy=bend*cut.radius*(1-Math.cos(a));
   const x=cut.x+dx*Math.cos(t)-dy*Math.sin(t),y=cut.y+dx*Math.sin(t)+dy*Math.cos(t);
   // Roll the hilt up as the white edge passes a close target, clear of the throne.
   const roll=(cut.narrow||0)*(.54+.3*u);
   const angle=t-(bend>0?Math.PI:0)+tilt+roll+bend*a*(cut.style==='ward'||cut.style==='mantle'?.89:1.16);
   return [x,y,angle];
 }
 function pose(cut,u){
   // Project a slightly foreshortened blade at the edges of the swing.
   const length=cut.length*(1-.21*u*u);
   const [x,y,a]=arc(cut,u),[dx,dy]=point(cut.tone,cut.form,length,a);
   return [x-dx,y-dy,length,a];
 }
 // Separate attacks can share a blade. Join the last follow-through to the
 // next wind-up with a continuous, shortest-turn recovery rather than a teleport.
 function sample(track,home,time,start,end){
   let previous=home,release=start;
   for(const cut of track){
     const now=time-cut.at;
     if(now< -cut.pre){
       const settle=cut.at-cut.pre-(previous===home?60:0);
       const u=ease((time-release)/(settle-release));
       return mix(previous,pose(cut,-1),u,cut.length*(previous===home?.27+.46*(cut.narrow||0):.07));
     }
     if(now<=cut.post)return pose(cut,phase(cut,now));
     previous=pose(cut,1);release=cut.at+cut.post;
   }
   return mix(previous,home,ease((time-release)/(end-release)),home[2]*(.18+.42*(track.at(-1)?.narrow||0)));
 }
 return {plan,point,styles,arc,pose,phase,sample,celName,burstName,celTime,celIndex,framePose,exposure};
})();
if(typeof module!=='undefined')module.exports=queenSwing;

'use strict';
// Deterministic, serializable mini-games. The UI sends actions, never reward amounts.
const seaGames=(()=>{
 const range=n=>Array.from({length:n},(_,i)=>i);
 function pairs(nums,goal){
   return nums.filter(a=>a<goal-a&&nums.includes(goal-a)).map(a=>[a,goal-a]);
 }
 const tickets=[1,2,3,4,5,6,7],sums=range(11).map(i=>i+3),questions=[];
 // Each of the three stops must be a possible outcome. Count pairs without order.
 for(const a of sums)for(const b of sums)for(const c of sums){
   if(a===b||a===c||b===c)continue;
   const goals=[a,b,c],ends=[0,0,0,0];
   function count(left,k){
     const p=k===3?[]:pairs(left,goals[k]);
     if(!p.length)ends[k]++;
     for(const pair of p)count(left.filter(v=>!pair.includes(v)),k+1);
   }
   count(tickets,0);
   if(ends[1]&&ends[2]&&ends[3]===1)questions.push(goals);
 }
 function train(rng){
   return {goals:questions[Math.floor(rng()*questions.length)].slice(),left:tickets.slice(),stops:[]};
 }
 function depart(t,pair){
   if(!Array.isArray(pair)||pair.length!==2||pair[0]===pair[1]||!pair.every(n=>t.left.includes(n))||
      t.done||pair[0]+pair[1]!==t.goals[t.stops.length])return false;
   t.stops.push(pair.slice());
   t.left=t.left.filter(n=>!pair.includes(n));
   t.done=t.stops.length===3||!pairs(t.left,t.goals[t.stops.length]).length;
   return true;
 }
 // Keep a log of transitions, not frame counts. Integrate exactly at both boundaries.
 function valve(){
   return {level:21,elapsed:0,score:0,held:false,started:false};
 }
 function tick(v,time){
   if(!v.started)return;
   const dt=Math.min(13,time)-v.elapsed;
   if(dt<=0)return;
   const rate=v.held?-5.6:3.3;
   const a=(12-v.level)/rate,b=(14-v.level)/rate;
   v.score+=Math.max(0,Math.min(dt,Math.max(a,b))-Math.max(0,Math.min(a,b)));
   v.level=Math.max(0,Math.min(26,v.level+rate*dt));
   v.elapsed+=dt;
 }
 // Long input traces must fit the co-op API's 2 KiB request limit. Encode millisecond
 // gaps in 5-bit groups, with bit 5 indicating another digit. Only the server scores them.
 const alphabet='ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789-_';
 function packValve(log){
   let data='',prev=0;
   for(const t of log){
     const ms=Math.round(t*1000);
     let gap=ms-prev;prev=ms;
     while(gap>=32){data+=alphabet[32+(gap&31)];gap>>>=5}
     data+=alphabet[gap];
   }
   return data;
 }
 function unpackValve(data){
   if(data.length>1706)return null;
   let ms=0,shift=0;const times=[];
   for(const ch of data){
     const n=alphabet.indexOf(ch);
     if(n<0||shift>10)return null;
     ms+=(n&31)<<shift;
     if(n<32){times.push(ms/1000);shift=0}
     else shift+=5;
   }
   return shift?null:times;
 }
 function valveScore(log){
   if(typeof log==='string')log=unpackValve(log);
   if(!Array.isArray(log)||!log.length||log[0]!==0||log.length>1300)return null;
   const v=valve();v.started=true;
   for(const t of log){
     if(!Number.isFinite(t)||t<0||t<v.elapsed||t>13)return null;
     tick(v,t);v.held=!v.held;
   }
   tick(v,13);
   return Math.round(v.score*1e9)/1e9;
 }
 const starts=[30,50,70],limits=[[90,120],[50,80],[70,100],[120,160],[90,130],[120,170]];
 const bidders=['あなた','沈没船の船長','真珠の貴婦人'];
 function auction(g,lots){
   return {lots,caps:limits.map(([lo,hi])=>lo+10*Math.floor(g.randomOrder.random()*((hi-lo)/10+1))),
     cash:[g.gold,150,200],results:[],loss:0,log:[],...freshBid()};
 }
 function freshBid(){return {leader:-1,price:0,out:[],actor:0}}
 function due(g,a){
   const price=a.price?a.price+10:starts[a.results.length],short=Math.max(0,price-g.gold);
   const loss=Math.ceil(short/10);
   return {price,loss,ok:!short||(!a.loss&&short<=100&&g.max>loss)};
 }
 function bid(g,a,raise){
   if(a.results.length===3||a.actor!==0||a.out.includes(0)||a.leader===0)return false;
   if(raise&&!due(g,a).ok)return false;
   while(a.results.length<3){
     const n=a.results.length,i=a.actor,{price}=due(g,a);
     const take=i?price<=a.cash[i]&&price<=a.caps[2*n+i-1]:raise;
     if(take){a.price=price;a.leader=i}else a.out.push(i);
     a.log.push(bidders[i]+(take?'　'+price+'G':'　見送り'));
     a.log=a.log.slice(-4);
     const active=[0,1,2].filter(j=>j!==a.leader&&!a.out.includes(j));
     if(!active.length){
       const who=a.leader,cost=a.price;
       if(who===0){
         const loss=Math.ceil(Math.max(0,cost-g.gold)/10);
         g.gold=Math.max(0,g.gold-cost);a.cash[0]=g.gold;
         if(loss){a.loss=loss;g.max-=loss;g.hp=Math.min(g.hp,g.max)}
       }else if(who>0)a.cash[who]-=cost;
       a.results.push({who,cost});
       Object.assign(a,freshBid());
       break;
     }
     do{a.actor=(a.actor+1)%3}while(!active.includes(a.actor));
     if(a.actor===0)break;
   }
   return true;
 }
const W=720,H=390,R=56;
const tracks=[
 [227,109,145,51,.51,2.45,1],
 [380,92,197,34,.46,4.90,-1],
 [502,142,145,69,.58,.96,-1],
 [294,212,211,96,.43,4.09,1],
 [435,216,188,71,.59,2.21,-1],
 [370,171,268,80,.35,3.13,1],
 [241,262,178,61,.47,.79,1],
 [483,279,156,52,.69,3.63,-1],
 [372,291,190,39,.54,5.90,1],
 [523,170,123,100,.52,5.96,1]
];
function school(t){
 const fish=tracks.map(([x,y,a,b,v,q,d],i)=>{
   let p=q+t*v+.12*Math.sin(1.6*t+i);
   return {i,x:x+a*Math.cos(p),y:y+d*b*Math.sin(p)+6*Math.sin(p*3.5+i),angle:Math.atan2(d*b*Math.cos(p)+21*Math.cos(p*3.5+i),-a*Math.sin(p))};
 });
 for(let k=0;k<4;k++)for(let i=1;i<fish.length;i++)for(let j=0;j<i;j++){
   const a=fish[i],b=fish[j],dx=b.x-a.x,dy=b.y-a.y,dist=Math.hypot(dx,dy)||.001;
   if(dist<52){
     const s=(52-dist)*.5/dist;
     a.x-=dx*s;a.y-=dy*s;b.x+=dx*s;b.y+=dy*s;
   }
 }
 for(const a of fish){a.x=Math.max(47,Math.min(W-47,a.x));a.y=Math.max(42,Math.min(H-42,a.y))}
 return fish;
}
 function scoop(s,x,y,t){
   if(![x,y,t].every(Number.isFinite)||x<0||x>W||y<0||y>H||t<(s.time||0)||s.rounds.length>=3)return false;
   const hit=school(t).filter(f=>!s.caught.includes(f.i)&&(f.x-x)**2+(f.y-y)**2<=R*R).map(f=>f.i);
   s.caught.push(...hit);s.time=t;s.rounds.push(hit);
   return true;
 }
 return {train,depart,questions,pairs,valve,tick,packValve,valveScore,auction,bid,due,bidders,starts,school,scoop,W,H,R};
})();
if(typeof module!=='undefined')module.exports=seaGames;

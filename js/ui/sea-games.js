'use strict';
// The browser records player inputs. Run.seaAction resolves every prize, including in co-op and replays.
const seaPlay=(()=>{
 const games=seaKit.games;
 function send(root,action){
   if(!game.coop){if(game.seaAction(action))render();return}
   // Keep the same submission available after a lost connection. Never restart a timed game.
   if(action.kind==='valve'&&action.log.length>70)action.log=games.packValve(action.log);
   const retry=document.createElement('button');
   retry.className='seaRetry';retry.textContent='通信待ち　同じ結果を再送する';
   function submit(){
     if(!root.isConnected)return;
     retry.remove();
     window.online?.send('seaAction',action);
     setTimeout(()=>{if(root.isConnected)root.querySelector('article').prepend(retry)},4500);
   }
   retry.onclick=submit;submit();
 }
 function train(t){
   const n=t.stops.length;
   const stations=['珊瑚駅','海溝駅','鯨の故郷'],loot=['60G','レアカードを1枚',prizeName(relics.s2_pass)];
   return '<div class="seaTrain"><div class="seaRail">'+stations.map((name,i)=>
     '<div class="'+(i<n?'reached':i===n?'next':'')+'"><small>'+name+'</small><b>'+t.goals[i]+
     '</b><span>'+(t.stops[i]?.join(' ＋ ')||(i===n?'次の合図':'合図'))+'</span><em>'+loot[i]+'</em></div>').join('')+
     '</div><p>合計が <b>'+t.goals[n]+'</b> になる切符を2枚選ぶ。発車後は切符を使い切り、前の駅には戻れない。</p>'+
     '<div class="seaTickets">'+[1,2,3,4,5,6,7].map(v=>'<button aria-pressed="false" data-number="'+v+'"'+(t.left.includes(v)?'':' disabled class="used"')+'>'+v+'</button>').join('')+
     '</div><div class="seaTotal"><strong role="status">切符を2枚選択</strong><button class="primary" disabled>発車する　›</button></div>'+
     '<p>到着した駅の報酬はすべて獲得。次の合図を作れなくなった駅で下車する。</p><small>《鯨の乗車券》'+relics.s2_pass.desc+'</small></div>';
 }
 function drive(root,t){
   const picks=[],tickets=root.querySelectorAll('[data-number]'),go=root.querySelector('.seaTotal button');
   const goal=t.goals[t.stops.length];
   for(const el of tickets)el.onclick=()=>{
     const x=+el.dataset.number,j=picks.indexOf(x);
     if(j>=0)picks.splice(j,1);
     else {if(picks.length===2)picks.shift();picks.push(x)}
     for(const b of tickets)b.setAttribute('aria-pressed',String(picks.includes(+b.dataset.number)));
     const total=picks.reduce((a,b)=>a+b,0);
     root.querySelector('.seaTotal strong').textContent=picks.length===0?'切符を2枚選択':picks.length===1?picks[0]+' ＋ ？ ＝ '+goal:picks.join(' ＋ ')+' ＝ '+total+(total===goal?'　✓':'　合図は '+goal);
     go.disabled=picks.length!==2||total!==goal;
   };
   go.onclick=()=>{
     go.disabled=true;for(const b of tickets)b.disabled=true;
     send(root,{kind:'train',pair:picks.slice()});
   };
 }
 function valve(){
   return `<div class="seaValve">
    <p>水位を <b>12〜14</b> に保とう。最初に押してから13秒間の一発勝負。</p>
 <div class="seaConsole">
  <div class="seaTank" role="meter" aria-label="現在の水位" aria-valuemin="0" aria-valuemax="26" aria-valuenow="21">
   <div class="water"></div><div class="ticks"></div><div class="range"></div>
   <span class="scale" style="top:7.69%">24</span><span class="scale" style="top:26.92%">19</span><span class="scale" style="top:50%">13</span><span class="scale" style="top:73.08%">7</span><span class="scale" style="top:92.31%">2</span>
   <span class="level">21.0</span>
  </div>
  <div class="seaControls">
   <div class="readings"><span class="metric">残り時間<b class="time">13.0秒</b></span><span class="metric">範囲内の累計<b class="score">0.0秒</b></span></div>
   <button type="button" class="valveWheel" aria-pressed="false" aria-label="排水弁。長押しまたはスペースキーで排水、離すと給水">
    <svg viewBox="0 0 140 140" aria-hidden="true">
     <defs><linearGradient id="v13red" x2="0" y2="1"><stop stop-color="#ff996d"/><stop offset=".35" stop-color="#d94f38"/><stop offset="1" stop-color="#8b2220"/></linearGradient></defs>
     <g fill="none" stroke="#5f2624" stroke-width="14" transform="translate(0 3)"><circle cx="70" cy="70" r="50"/><path d="M70 20V120M27 45L113 95M27 95L113 45"/></g>
     <g fill="none" stroke="url(#v13red)" stroke-width="11"><path d="M69.9 20L70.1 120M27 45L113 95M27 95L113 45"/><circle cx="70" cy="70" r="50"/></g>
     <path d="M24 51A50 50 0 0 1 116 51" stroke="#ffd1a5" fill="none" stroke-width="2"/>
     <path d="M51 60L70 48L89 60V80L70 92L51 80Z" fill="#daa55f" stroke="#895631" stroke-width="3"/>
     <circle cx="70" cy="70" r="11" fill="#41392f"/><path d="M64 70H76" stroke="#ffe6b9" stroke-width="3"/>
    </svg>
   </button>
   <div class="hint">長押しで下降 ↓<br>離すと上昇 ↑</div>
   <div class="state" role="status" aria-live="polite">弁を押すと開始</div>
  </div>
 </div>
    <div class="seaGoals"><span>3秒未満　30G</span><span>3秒　55G ＋ 異常物品</span><span tabindex="0" ${prizeAttrs(relics.s2_gauge)}>5秒　100G ＋ ${relics.s2_gauge.name}</span></div>
    <small>《十三番の圧力計》${relics.s2_gauge.desc}</small>
   </div>`;
 }
 function drain(root){
   const el=k=>root.querySelector('.'+k);
   const wheel=el('valveWheel'),tank=el('seaTank'),v=games.valve(),log=[];
   let start,pointer,finished=false;
   function update(now){
     if(finished||!root.isConnected)return;
     games.tick(v,(now-start)/1000);
     const ok=v.level>=12&&v.level<=14;
     tank.setAttribute('aria-valuenow',v.level.toFixed(1));
     tank.classList.toggle('good',ok);
     el('water').style.height=v.level/26*100+'%';
     el('level').style.top=(1-v.level/26)*100+'%';
     el('level').textContent=v.level.toFixed(1);
     el('time').textContent=(13-v.elapsed).toFixed(1)+'秒';
     el('score').textContent=v.score.toFixed(1)+'秒';
     [...el('seaGoals').children].forEach((e,i)=>e.classList.toggle('hit',i===(v.score>=5?2:v.score>=3?1:0)));
     const hint=!v.started?'弁を押すと開始':ok?'範囲内 ・ 加算中':v.level>14?'押して下げる ↓':'離して上げる ↑';
     if(el('state').textContent!==hint)el('state').textContent=hint;
     if(v.elapsed>=13){finished=true;wheel.disabled=true;send(root,{kind:'valve',log})}
   }
   function frame(){update(performance.now());if(!finished&&root.isConnected)requestAnimationFrame(frame)}
   function change(held,id){
     if(finished||held===v.held||!held&&pointer!==id||log.length>=1300)return;
     const now=performance.now();
     if(!v.started){v.started=true;start=now;requestAnimationFrame(frame)}
     update(now);if(finished)return;
     pointer=held?id:null;v.held=held;log.push(v.elapsed);
     wheel.setAttribute('aria-pressed',String(held));
   }
   wheel.onpointerdown=e=>{if(!e.button&&e.isPrimary){wheel.setPointerCapture(e.pointerId);change(true,e.pointerId)}};
   wheel.onpointerup=wheel.onpointercancel=wheel.onlostpointercapture=e=>change(false,e.pointerId);
   wheel.oncontextmenu=e=>e.preventDefault();
   wheel.onkeydown=wheel.onkeyup=e=>{
     if(e.code==='Space'||e.key==='Enter'){e.preventDefault();if(!e.repeat)change(e.type==='keydown','key')}
   };
   wheel.onblur=()=>change(false,'key');
   wheel.padHold=held=>change(held,'pad');
   update(0);
 }
 function bowl(s){
   return '<div class="seaBowl"><div class="seaTotal"><b>残り '+(3-s.rounds.length)+' 回</b><strong class="seaAim" role="status"></strong><b>合計 '+s.caught.length+' 匹　'+s.caught.length*10+'G</b></div>'+
     '<canvas tabindex="0" width="1440" height="780" aria-label="金魚すくい。矢印キーで移動、スペースかEnterですくう"></canvas>'+
     '<small>ポイを押したまま狙って離す。矢印キーとスペースでも操作できる。空振りも1回に数える。</small>'+
     '<div class="seaGoals"><span>1匹ごと　10G</span><span tabindex="0" '+prizeAttrs(cards.s2shoal)+' class="'+(s.caught.length>=3?'hit':'')+'">3匹　'+cards.s2shoal.name+'</span>'+
     '<span tabindex="0" '+prizeAttrs(relics.s2_bowl)+' class="'+(s.caught.length>=5?'hit':'')+'">5匹　'+relics.s2_bowl.name+'</span></div></div>';
 }
 function fishGame(root,s){
   const cv=root.querySelector('canvas'),board=cv,ctx=cv.getContext('2d'),aim=root.querySelector('.seaAim'),live=aim;
   const {school,W,H,R}=games,caught=new Set(s.caught),rounds=s.rounds.slice();
   let t=s.time,mx=s.x??360,my=s.y??190,ptr=null,over=true,fish=[],inNet=[],flash=null,prev=0,clock=0,txt='',locked=false;
   const TAU=Math.PI*2, sin=Math.sin,cos=Math.cos,bound=(v,min,max)=>Math.min(max,Math.max(min,v));
   const mist=matchMedia("(prefers-reduced-motion: reduce)"),dark=matchMedia("(prefers-color-scheme: dark)");
   const pool=document.createElement("canvas");
   pool.width=cv.width;pool.height=cv.height;
   function disc(c,x,y,rx,ry,color,angle=0){
    c.beginPath();c.ellipse(x,y,rx,ry,angle,0,TAU);c.fillStyle=color;c.fill();
   }
   function curve(c,d,fill,line,w){
    const p=new Path2D(d);if(fill){c.fillStyle=fill;c.fill(p)}
    if(line){c.strokeStyle=line;c.lineWidth=w;c.stroke(p)}
   }
   function water(){
    const c=pool.getContext("2d"),night=dark.matches;
    c.setTransform(2,0,0,2,0,0);
    const depth=c.createLinearGradient(0,0,100,H);
    depth.addColorStop(0,night?"#187285":"#258996");depth.addColorStop(.48,night?"#0a4059":"#0b586d");depth.addColorStop(1,night?"#031d2e":"#062e42");
    c.fillStyle=depth;c.fillRect(0,0,W,H);
    const light=c.createRadialGradient(268,-20,2,280,4,348);
    light.addColorStop(0,"#a9f8e583");light.addColorStop(.46,"#76eade20");light.addColorStop(1,"#64edff00");c.fillStyle=light;c.fillRect(0,0,W,H);
    for(let i=0;i<12;i++){
     let x=42+i*52,k=10+13*(1+sin(i*22));
     const ray=c.createLinearGradient(x,0,x-130,H);
     ray.addColorStop(0,"#bcffff19");ray.addColorStop(1,"#8eeeff00");
     c.beginPath();c.moveTo(x,0);c.lineTo(x+k,0);c.lineTo(x+k-104,H);c.lineTo(x-177,H);c.closePath();c.fillStyle=ray;c.fill();
    }
    c.save();
    for(const side of [0,1]){
     c.save();if(side){c.translate(W,46);c.scale(-1,1)}
     curve(c,"M0 390V93 Q94 67 157 160 L157 390H130V187 Q94 97 8 134V390Z","#052c4090","#42738163",2);
     curve(c,"M132 191H170V205H132ZM129 214H165V226H129ZM-4 189H25V199H-4Z","#123c50");
     for(let j=0;j<6;j++){
      c.beginPath();c.arc(26,216,124,3.98+.21*j,4.16+.21*j);c.strokeStyle="#90cfc839";c.lineWidth=2;c.stroke();
     }
     c.restore();
    }
    c.restore();
    for(let j=0;j<13;j++){
     let y=17+j*29;
     c.beginPath();c.moveTo(0,y);
     for(let x=0;x<=W;x+=5)c.lineTo(x,y+sin(x*.04+j)*7+sin(x*.014-j*2)*11+sin(x*.135+j*14)*2);
     c.strokeStyle=j<2?"#bbffff28":"#67def015";c.lineWidth=j<2?2.2:1.3;c.stroke();
    }
    for(let j=0;j<225;j++)disc(c,(j*137)%W,((j*107)%H),.5+j%4*.23,.6+j%3*.3,"#cdfff538");
    for(let i=0;i<63;i++){
     const x=(i*103)%W,y=375+(i*97)%25+9*sin(x*.02);
     disc(c,x,y,10+i%12,4+i%6,i%3?"#092637":"#0c3643",sin(i)*.23);
    }
    for(const side of [0,1]){
     c.save();if(side){c.translate(W,0);c.scale(-1,1)}
     for(let i=0;i<9;i++){
      c.save();c.translate(11+12*i,390);c.rotate((i-4)*.093);c.scale(.6+sin(i*5)*.26,.26+.54*(1-i/10)+sin(4*i)*.18);
      curve(c,"M0 4 Q28 -52 6 -96 T14 -204 Q-18 -168 -8 -106 T-18 5Z",i%2?"#147377a9":"#0d515ede","#319b9766",1.6);c.restore();
     }c.restore();
    }
    for(let i=0;i<18;i++){
     const x=106+(i*141)%535,y=362+sin(x*.029)*9+(i*61)%17,k=sin(9*i)*.28;
     disc(c,x,y+3,10,3.5,"#704721",k);disc(c,x,y,10,3.5,"#d99b44",k);disc(c,x,y,7,2.1,"#906020",k);
    }
    const shade=c.createRadialGradient(W/2,H/2,152,W/2,H/2,389);
    shade.addColorStop(0,"#02202f00");shade.addColorStop(1,"#00192494");c.fillStyle=shade;c.fillRect(0,0,W,H);
    c.beginPath();c.roundRect(6,6,W-12,H-12,24);c.lineWidth=15;c.strokeStyle=night?"#473522":"#573e2c";c.stroke();
    const metal=c.createLinearGradient(0,0,W,H);
    ["#84603b","#fae3a0","#a97536","#e9bd6f","#86613d","#e1c58d"].forEach((v,i)=>metal.addColorStop(i/5,v));
    c.lineWidth=8;c.strokeStyle=metal;c.stroke();c.beginPath();c.roundRect(14,14,W-28,H-28,18);c.strokeStyle="#bcf4e952";c.lineWidth=1.3;c.stroke();
    for(let j=0;j<9;j++)for(const s of [0,1]){
     const x=40+j*80,y=s?H-6:6;disc(c,x,y,3.1,3.1,"#5a4527");disc(c,x-.6,y-.9,1.65,1.65,"#fff1c0");
    }
   }
   const tailTop=new Path2D("M-9 -2 C-19 -4 -25 -16 -38 -13 Q-33 -9 -32 -2 Q-24 4 -11 2Z");
   const tailBottom=new Path2D("M-9 1 Q-25 -1 -39 14 Q-28 11 -25 15 Q-18 14 -9 2Z");
   const body=new Path2D("M21 0 C19 -9 8 -13 -2 -10 Q-12 -6 -17 -3 L-17 3 Q-4 13 7 10 Q17 9 21 0Z");
   const fins=new Path2D("M6 3 Q-1 5 -8 16 Q-9 10 -5 5 L-1 2Z");
   function swim(a,inside){
    const {x,y,i,angle}=a,wave=sin(t*8.5+i*1.4),size=.93+.1*sin(i*24),cream=i%4===2;
    const c=ctx;
    c.save();c.translate(x+4,y+9);c.rotate(angle);disc(c,-3,1,25*size,10*size,"#001c3065");c.restore();
    c.save();c.translate(x,y);c.rotate(angle);c.scale(size,size);
    if(inside){
     c.save();c.rotate(-angle);c.strokeStyle="#dafff2";c.lineWidth=1.65;
     c.beginPath();c.arc(0,0,24,.16,Math.PI-.16);c.stroke();c.beginPath();c.arc(0,0,24,Math.PI+.16,TAU-.16);c.stroke();c.restore();
    }
    c.save();c.translate(-11,0);c.rotate(wave*.36);c.translate(11,0);
    const gold=c.createLinearGradient(-37,0,-10,0);gold.addColorStop(0,"#ffefa9c9");gold.addColorStop(.52,cream?"#ffca68ed":"#ff9b25ed");gold.addColorStop(1,"#d8540e");
    c.fillStyle=gold;c.fill(tailTop);c.fill(tailBottom);
    c.strokeStyle="#ffec957c";c.lineWidth=.9;c.stroke(tailTop);c.stroke(tailBottom);
    c.beginPath();c.moveTo(-12,0);c.quadraticCurveTo(-26,1,-34,-11);c.moveTo(-12,1);c.lineTo(-32,10);c.stroke();c.restore();
    c.save();c.translate(1,-1);c.scale(1,-1);c.rotate(.19-.11*wave);c.fillStyle="#ffb338";c.fill(fins);c.restore();
    const flank=c.createLinearGradient(0,-11,1,11);
    const colors=cream?["#ff8e17","#ffdb61","#fffde2","#f5c470","#cc630d"]:["#ac380a","#f88009","#ffbf23","#ffdb58","#d25c09"];
    colors.forEach((z,j)=>flank.addColorStop(j/4,z));c.fillStyle=flank;c.fill(body);
    c.strokeStyle="#ffe294";c.lineWidth=.85;c.stroke(body);
    c.save();c.clip(body);disc(c,-4,-2.4,12,2.7,"#fffbaf91",-.1);
    for(let n=-2;n<2;n++)for(let j=-2;j<2;j++){
     const sx=4*n+(j%2)*1.9,sy=j*3.8;
     c.beginPath();c.arc(sx,sy,2.2,.54,2.57);c.strokeStyle="#fff6b587";c.lineWidth=.65;c.stroke();
    }
    c.restore();
    c.save();c.rotate(.08+.14*wave);c.fillStyle="#ffab2bd9";c.fill(fins);c.lineWidth=1;c.strokeStyle="#ffe89c";c.stroke(fins);c.restore();
    disc(c,12,-1,6.1,5.6,cream?"#ff970c":"#ff7806");
    for(const s of [-1,1]){
     disc(c,14,s*5.4,2.65,2.55,"#fff4be");disc(c,14.5,s*5.4,1.7,1.77,"#39291c");disc(c,15,s*5-.62,.66,.66,"#fffdf1");
    }
    disc(c,7,-2,4.5,1.5,"#fff9c7b3",.05);c.restore();
   }
   function drawNet(){
    const c=ctx,col=inNet.length?"#87ffe5":"#fff5cb";
    c.save();c.translate(mx,my);
    c.save();c.rotate(.81);
    c.fillStyle="#041e3099";c.fillRect(R-2,-5,120,16);
    c.fillStyle="#a24020";c.fillRect(R-2,-7,120,14);
    c.fillStyle="#e58138";c.fillRect(R,-6,118,4);
    c.fillStyle="#ffe4a7";c.fillRect(R-4,-8,15,16);
    for(let i=0;i<6;i++)c.fillRect(R+16+9*i,-7,2,14);c.restore();
    c.beginPath();c.arc(0,0,R,0,TAU);c.fillStyle=inNet.length?"#5afae42b":"#fff8d91b";c.fill();
    c.save();c.clip();c.rotate(.6);c.strokeStyle="#ecfffe36";c.lineWidth=1;
    c.beginPath();for(let i=-R;i<=R;i+=8){c.moveTo(i,-R);c.lineTo(i,R);c.moveTo(-R,i);c.lineTo(R,i)}c.stroke();c.restore();
    c.beginPath();c.arc(0,0,R,0,TAU);c.lineWidth=7;c.strokeStyle="#073242b5";c.stroke();
    c.lineWidth=4;c.strokeStyle=col;c.stroke();c.restore();
   }
   function active(){return rounds.length<3&&caught.size<10}
   function inspect(){
    fish=school(t).filter(a=>!caught.has(a.i));
    inNet=active()&&over?fish.filter(a=>(a.x-mx)**2+(a.y-my)**2<=R*R):[];
   }
   function draw(){
    const c=ctx;c.setTransform(2,0,0,2,0,0);c.drawImage(pool,0,0,W,H);
    for(let i=0;i<34;i++){
     const x=35+(i*69.35)%638+9*sin(i*55+t),y=H-15-((i*91+t*(9+i%6*3))%(H-32)),r=1.4+i%4;
     c.beginPath();c.arc(x,y,r,0,TAU);c.lineWidth=.85;c.strokeStyle="#a7edf869";c.stroke();disc(c,x-r*.41,y-r*.38,.32*r,.17*r,"#edffffc9",-.6);
    }
    for(const a of fish)swim(a,inNet.includes(a));
    if(active()&&over)drawNet();
    const age=flash?(clock-flash.at):2;
    if(flash&&age<.75){
     c.save();c.globalAlpha=1-age/.75;
     c.strokeStyle="#cdfff8";c.lineWidth=2.6;
     for(let i=0;i<2;i++){c.beginPath();c.arc(flash.x,flash.y,R+age*61+i*9,0,TAU);c.stroke()}
     for(const f of flash.items){
      const y=f.y-65*age,x=f.x+12*sin(age*6);
      disc(c,x,y,10,10,"#ffac19");disc(c,x,y,7.3,7.3,"#ffe889");disc(c,x-2,y-2,2,4,"#fffdc1",.28);
     }
     c.restore();
    }
    const msg=locked?(flash.items.length?flash.items.length+'匹すくった！':'空振り'):!over?'範囲外':'ポイの中　'+inNet.length+'匹';
    if(msg!==txt){aim.textContent=txt=msg;aim.dataset.good=inNet.length>=2?'yes':'no'}
   }
   function scoop(){
    if(!active()||!over||locked)return;
    inspect();
    const action={kind:'fish',round:rounds.length,x:mx,y:my,time:t};
    flash={x:mx,y:my,at:clock,items:inNet.slice()};
    for(const f of inNet)caught.add(f.i);
    locked=true;inspect();draw();
    setTimeout(()=>{if(root.isConnected)send(root,action)},290);
   }
   function point(e){
    const r=board.getBoundingClientRect();
    mx=bound((e.clientX-r.left)*W/r.width,0,W);my=bound((e.clientY-r.top)*H/r.height,0,H);
    over=e.clientX>=r.left&&e.clientX<=r.right&&e.clientY>=r.top&&e.clientY<=r.bottom;
    inspect();draw();
   }
   board.addEventListener("pointerdown",e=>{
    if(ptr!==null||!active()||e.button!==0||!e.isPrimary||locked)return;
    ptr=e.pointerId;board.setPointerCapture(ptr);point(e);
   });
   board.addEventListener("pointermove",e=>{
    if(active()&&(ptr===e.pointerId||(ptr===null&&e.isPrimary&&e.pointerType==="mouse")))point(e);
   });
   board.addEventListener("pointerup",e=>{if(ptr!==e.pointerId)return;ptr=null;point(e);if(over)scoop()});
   function cancel(){ptr=null;over=true;prev=0}
   for(const key of ["lostpointercapture","pointercancel"])board.addEventListener(key,e=>{if(e.pointerId===ptr)cancel()});
   board.addEventListener("contextmenu",e=>e.preventDefault());
   function moveNet(dx,dy,pace){
    if(ptr!==null||!active()||locked)return;
    mx=bound(mx+dx*pace,0,W);my=bound(my+dy*pace,0,H);over=true;inspect();draw();
    live.textContent="ポイの中に"+inNet.length+"匹。";
   }
   board.padMove=moveNet;
   board.addEventListener("keydown",e=>{
    if(ptr!==null||!active())return;
    if(e.key===" "||e.key==="Enter"){e.preventDefault();if(!e.repeat)scoop();return}
    const d={ArrowLeft:[-1,0],ArrowRight:[1,0],ArrowUp:[0,-1],ArrowDown:[0,1]}[e.key];
    if(!d)return;e.preventDefault();moveNet(d[0],d[1],e.shiftKey?6:20);
   });
   board.addEventListener("click",e=>{if(e.detail===0&&ptr===null)scoop()});
   function frame(now){
     if(!root.isConnected)return;
     const dt=prev?bound((now-prev)/1000,0,.08):0;prev=now;clock+=dt;
     if(!locked)t+=dt*(mist.matches?.52:1);
     inspect();draw();requestAnimationFrame(frame);
   }
   water();frame(performance.now());
   if(rounds.length)cv.focus({preventScroll:true});
 }
 function content(s){
   if(s.step==='fish')return bowl(s.fish);
   if(s.step!=='main')return '';
   if(s.n===2)return train(s.train);
   if(s.n===4)return valve();
   return '';
 }
 function mount(root,s){
   if(s.step==='fish')fishGame(root,s.fish);
   if(s.n===2&&s.step==='main')drive(root,s.train);
   if(s.n===4&&s.step==='main')drain(root);
 }
 return {content,mount};
})();

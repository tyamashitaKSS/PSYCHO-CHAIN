'use strict';
// Visual feedback belongs to the painted room. Never consume the run RNG, save a
// timer on the run or gate a choice on the end of an animation.
const incidentFX=(()=>{
 const themes=[
  null,
  [ // 封鎖市街地
   ['rain',53,63,'ffda77','shine'],['signal',63,12,'ff5286','rain'],['soda',49,62,'6fe6ff','shine'],
   ['forge',63,71,'ffad4e'],['sakura',46,41,'ffd0ec'],['rain',36,47,'ffbcdf','shine'],
   ['neon',52,57,'74f8ff','shine'],['siren',46,11,'ff4762','rain'],['festival',50,20,'ffb589'],
   ['stream',76,26,'77ddff','shine'],['ring',52,12,'ffca71','motes'],['wish',51,59,'ffe381','reverse'],
   ['forge',55,61,'9affd8'],['siren',54,9,'ff4d44','rain'],['clock',48,30,'ffbe65','motes']
  ],
  [ // 水没地下都市
   ['under',65,36,'ffe5aa','shine'],['current',61,29,'61f5ff'],['steam',56,61,'ffdb90'],
   ['valve',50,13,'ff6566','spray'],['jelly',51,38,'b998ff','under'],['rain',46,59,'ffcf78','shine'],
   ['keys',60,63,'7aeeff','under'],['halo',50,48,'ffdf6e','under'],['lantern',89,44,'ffaf5a','motes'],
   ['under',55,39,'ffde71','shine'],['wish',51,56,'ffe48e','sink'],['auction',50,62,'ffe0a2','shine'],
   ['jelly',46,47,'ff9582','under'],['choir',50,12,'9af5ff','motes'],['siren',55,35,'ff4533','under']
  ],
  [ // 天頂管理区画
   ['pages',27,61,'acefff','motes'],['forge',53,62,'ffdf84'],['sun',50,40,'ffac4b','motes'],
   ['mirror',50,47,'cbbcff','shine'],['sakura',79,50,'ffc1e3'],['eclipse',85,17,'cb9bff','stars'],
   ['feathers',68,54,'ffed94','shine'],['siren',53,34,'ff4049','motes'],['dance',51,81,'a7ceff','stars'],
   ['balance',80,55,'79dfff','shine'],['wish',51,29,'ffdd89','stars'],['forge',45,68,'ffbf66'],
   ['lift',9,43,'ff715e','motes'],['beacon',83,17,'b2fff0','stars'],['phone',50,33,'ffc671','motes']
  ]
 ];
 const exceptional={
  's1-champion':['forge',55,40,'ff8b43'],
  's2-homecoming':['current',67,28,'ffeda3','shine'],
  's3-homeport':['twins',39,14,'fff3b5','stars'],
  's3-weightless':['fall',50,49,'ffdb73','reverse']
 };
 const reduce=()=>!motion||matchMedia('(prefers-reduced-motion: reduce)').matches;
 const frac=x=>x-Math.floor(x),tau=Math.PI*2;
 // Anchors are normalized to a square illustration, before object-fit:cover.
 function draw(ctx,theme,t){
   const [kind,x,y,hex,extra]=theme,light='#'+hex;
   const has=k=>kind===k||extra===k;
   const wave=(time)=>.5+.5*Math.sin(time*tau);
   const pulse=wave(t*.42);
   function glow(x,y,r,color,power){
     const grad=ctx.createRadialGradient(x,y,0,x,y,r);
     grad.addColorStop(0,color);grad.addColorStop(.22,color+'97');grad.addColorStop(1,color+'00');
     ctx.globalAlpha=power;ctx.fillStyle=grad;ctx.fillRect(x-r,y-r,r*2,r*2);
   }
   function star(u,v,r,color,power){
     if(power<.02)return;
     glow(u,v,r*1.45,color,power*.49);
     ctx.fillStyle='#fffcec';ctx.globalAlpha=power;
     ctx.beginPath();
     for(let i=0;i<8;i++){
       const a=i*tau/8,len=r*(i%2?.105:i%4?1:.72);
       ctx.lineTo(u+Math.cos(a)*len,v+Math.sin(a)*len);
     }
     ctx.closePath();ctx.fill();
   }
   function ray(x1,y1,x2,y2,width,color,power){
     ctx.strokeStyle=color;ctx.lineWidth=width;ctx.globalAlpha=power;
     ctx.beginPath();ctx.moveTo(x1,y1);ctx.lineTo(x2,y2);ctx.stroke();
   }
   function ring(u,v,r,h,color,power,width=.18){
     ctx.strokeStyle=color;ctx.globalAlpha=power;ctx.lineWidth=width;
     ctx.beginPath();ctx.ellipse(u,v,r,h,0,0,tau);ctx.stroke();
   }
   function burst(u,v,age,color,size,count=22){
     if(age<0||age>=1)return;
     for(let i=0;i<count;i++){
       const a=tau*i/count+.025*Math.sin(i*22),r=size*(.55+.45*frac(i*.387))*(1-(1-age)**3);
       const dx=Math.cos(a)*r,dy=Math.sin(a)*r;
       ray(u+dx*.83,v+dy*.83+age*age*3,u+dx,v+dy+age*age*4,.09,color,(1-age)**.7);
       glow(u+dx,v+dy+age*age*4,.46,color,1-age);
     }
     glow(u,v,size*.55,color,.78*(1-age)**5);
   }
   ctx.globalCompositeOperation='lighter';
   if(has('rain')){
     for(let i=1;i<=58;i++){
       const v=frac(i*.7549+t*(1.23+frac(i*.318)*.5))*110-5,u=frac(i*.618)*108-v*.055;
       ray(u,v,u-.18,v+1.3+i%4*.43,.085,'#bedbff',.15+(i%3)*.075);
     }
     for(let i=1;i<6;i++){
       const a=frac(t*.82+i*.347);
       ring(i*18,82+i*11%16,a*4,a*.6,'#c3e7ff',(1-a)*.29,.1);
     }
   }
   if(has('sakura')||has('feathers')||kind==='pages'){
     const petals=has('sakura'),paper=kind==='pages';
     ctx.globalCompositeOperation='source-over';
     for(let i=0;i<(petals?25:9);i++){
       const a=frac(t*(.084+.064*frac(i*.31))+i*.819),p=a*tau*2.3+i;
       const u=frac(i*.382+.32*a)*116-10+3*Math.sin(p);
       ctx.save();ctx.translate(u,paper?99-a*108:a*114-7);
       ctx.rotate(p+Math.sin(i)*2);
       ctx.scale(.48+frac(i*.27),.22+.85*Math.abs(Math.sin(p*1.6)));
       ctx.globalAlpha=.35+.52*Math.sin(a*Math.PI);
       if(paper){ctx.fillStyle='#fdf3cf';ctx.fillRect(-1.1,-.76,2.2,1.52)}
       else{
         ctx.fillStyle=petals?(i%2?'#ffb7d6':'#fff2f6'):'#1a1640';
         ctx.beginPath();ctx.moveTo(-1,0);ctx.bezierCurveTo(-.7,-.81,.65,-.75,petals?1:2.2,-.32);
         ctx.lineTo(.68,-.04);ctx.lineTo(1,.08);ctx.quadraticCurveTo(0,1.1,-1,0);ctx.fill();
       }
       ctx.restore();
     }
     ctx.globalCompositeOperation='lighter';
   }
   if(has('under')||has('sink')||has('current')||kind==='soda'||has('spray')){
     for(let i=0;i<22;i++){
       const a=frac(i*.374+t*(.083+frac(i*.57)*.11));
       let u=frac(i*.618)*100+1.3*Math.sin(a*13+i),v=(has('sink')?a:1-a)*103;
       if(kind==='soda'){u=x+Math.sin(i*6.8)*6-a*4;v=y+10-a*26}
       if(has('spray')){u=53+(i%2?-1:1)*a*56;v=51+Math.sin(i*4)*28*a-42*a+65*a*a}
       const r=.2+frac(i*.873)**2*(kind==='soda'?.53:1.05),alpha=.43*Math.sin(a*Math.PI);
       ring(u,v,r,r,'#acf5ff',alpha,.115);
       glow(u-r*.44,v-r*.55,r*.61,'#ddffff',alpha*1.8);
     }
   }
   if(has('motes')||has('stars')||has('reverse')||kind==='forge'||kind==='stream'){
     for(let i=1;i<=27;i++){
       const a=frac(t*(.065+frac(i*.35)*.125)+i*.849);
       let u=frac(i*.618)*100+Math.sin(a*5+i)*2,v=103-108*a;
       if(has('stars')){v=frac(i*.849)*88;if(i%4===0){star(u,v,.6+i%3,light,wave(t*.43+i*.37)**6);continue}}
       if(kind==='forge'){u=x+(Math.sin(i*42)*37-5)*a;v=y-(10+37*frac(i*.68))*a+26*a*a}
       if(kind==='stream'){u=17+70*a;v=58-a*33+Math.sin(i*36)*3}
       const size=.18+frac(i*.317)*.61;
       glow(u,v,size,light,.84*Math.sin(a*Math.PI));
       if(kind==='forge')ray(u,v,u-(u-x)*.064,v-(v-y)*.05,.12,light,.78*(1-a));
     }
   }
   if(kind==='steam'||kind==='choir'||kind==='current'||kind==='ring'){
     if(kind==='steam')for(let i=0;i<8;i++){
       const a=frac(t*.27+i*.338);
       glow(x+Math.sin(4*i+a*9)*3,y-a*21,2+6*a,'#fff3d8',.19*Math.sin(a*Math.PI));
     }
     else for(let i=0;i<4;i++){
       ctx.save();ctx.translate(28+i*17+4*Math.sin(t*.46+i),0);ctx.rotate(.28);
       const fade=ctx.createLinearGradient(0,0,0,88);
       fade.addColorStop(0,light);fade.addColorStop(1,light+'00');ctx.fillStyle=fade;
       ctx.globalAlpha=.05+.082*wave(i+t*.19);
       ctx.beginPath();ctx.moveTo(-1,-12);ctx.lineTo(4,-12);ctx.lineTo(14,88);ctx.lineTo(-6,88);ctx.fill();ctx.restore();
     }
   }
   if(kind==='festival'||kind==='phone'){
     const a=frac(t/5)*5;
     if(kind==='festival'){
       // Between volleys the next shell rises from behind the stalls.
       const lift=frac((t+1.16)/5)*5;
       if(lift<1.16){
         const left=1-lift/1.16,v=15+left**1.6*36;
         ray(49+left*3,v,49+left*3.5,v+left*5+.7,.18,'#ffe495',.85);
         star(49+left*3,v,1.5,'#ffb864',.9);
       }
       burst(49,15,a/1.4,'#ff9c83',18,44);
       burst(76,19,(a-1.15)/1.3,'#efb7ff',13,33);
       burst(60,27,(a-2.4)/1.6,'#90ccff',11,26);
     }else burst(86,22,a/1.5,'#ffa068',12);
   }
   if(kind==='wish'||kind==='fall'||kind==='sun'||kind==='halo'||kind==='eclipse'||kind==='signal'||kind==='clock'){
     const size=({sun:17,halo:24,eclipse:8,signal:2,clock:6})[kind]||5;
     for(let i=0;i<2;i++){
       const a=frac(i*.5+t*.31),r=size+a*17;
       ring(x,y,r,r,light,(1-a)**2*.52,.21);
     }
     if(kind==='wish'||kind==='fall'||kind==='clock'){
       for(let i=0;i<3;i++){
         const a=i*tau/3+t;
         ctx.save();ctx.translate(x,y);ctx.rotate(a*.26+i*2);
         ring(0,0,13,4.7,light,.25,.13);
         star(13*Math.cos(a),4.7*Math.sin(a),1.25,light,.9);ctx.restore();
       }
     }
   }
   if(kind==='mirror'||kind==='lift'){
     const a=frac(t*.19);
     if(kind==='mirror')ray(x,0,x,100,.68,light,pulse*.35);
     for(const u of (kind==='lift'?[5,15,87,94]:[34,50,66]))glow(u,a*105,3.3,light,.53);
   }
   if(kind==='beacon'||kind==='neon'){
     ctx.save();ctx.translate(x,y);ctx.rotate((kind==='beacon'?.22:.58)*Math.sin(t*.92));
     const grad=ctx.createLinearGradient(0,0,-85,0);
     grad.addColorStop(0,'#f6fff5');grad.addColorStop(1,light+'00');ctx.fillStyle=grad;
     ctx.globalAlpha=.31;ctx.beginPath();ctx.moveTo(0,0);ctx.lineTo(-85,-7);ctx.lineTo(-85,8);ctx.fill();ctx.restore();
   }
   if(kind==='keys'){
     for(let i=0;i<3;i++){const a=frac(t*.5+i*.36);glow(19+52*a,85-25*a,3,'#89d9ff',.56*Math.sin(a*Math.PI))}
   }
   if(kind==='dance')ring(50,84,11+10*pulse,1.9+1.4*pulse,light,1-pulse,.36);
   if(kind==='balance')star(21,53,2.7,'#ffe29a',1-pulse);
   if(kind==='twins')star(63,16,4.5,light,1-pulse);
   if(kind==='siren'||kind==='valve'){
     const a=wave(t*.67)**3;
     glow(x,y,14,light,.62*a);ray(x-11,y,x+11,y,.42,light,.68*a);
   }else if(kind!=='festival'&&kind!=='rain'){
     glow(x,y,kind==='jelly'||kind==='sun'?22:10,light,.11+.33*pulse);
   }
   if(has('shine')||['auction','forge','beacon','twins','wish','fall','halo','jelly','balance','lift'].includes(kind))
     star(x,y,1.1+3.6*pulse,light,.24+.76*pulse);
 }
 // The overlay has the same intrinsic aspect ratio, object fit and object
 // position as the art, even when a phone shows only a strip of the scene.
 function illuminate(host,theme,still){
   if(still||reduce())return;
   const canvas=document.createElement('canvas');
   canvas.width=canvas.height=matchMedia('(pointer:coarse)').matches?384:600;
   canvas.className='incidentLight';
   canvas.setAttribute('aria-hidden','true');
   const ctx=canvas.getContext('2d');if(!ctx)return;
   ctx.scale(canvas.width/100,canvas.height/100);
   host.append(canvas);
   const img=host.querySelector('img');
   let width,height,last=-Infinity,started;
   function tick(now){
     if(!canvas.isConnected)return;
     if(!document.hidden&&!dialog.open&&now-last>=40){
       last=now;
       if(width!==host.clientWidth||height!==host.clientHeight){
         width=host.clientWidth;height=host.clientHeight;
         canvas.style.objectPosition=getComputedStyle(img).objectPosition;
       }
       ctx.clearRect(0,0,100,100);
       if(started==null)started=now;
       if(!reduce())draw(ctx,theme,theme[0]==='festival'?(now-started)*.001+.14:now*.001);
     }
     requestAnimationFrame(tick);
   }
   requestAnimationFrame(tick);
 }
 // Scores are derived from the resolved state. Partner repaints and save
 // restoration show the same outcome without replaying the reward.
 function caption(g,s,sector){
   if(sector===1){
     if(s.n===11)return ['地下闘技場',s.wins===2?'王者決定戦':'第'+((s.wins||0)+1)+'試合',s.wins===2?'s1_belt':null];
     if(s.n===12)return ['最初の出会い','白フードの男'];
     if(s.n===14&&s.opened?.length)return ['金庫　'+s.opened.length+' / 3',s.opened.length===2?'防衛機構、起動':'最初の金庫を解錠'];
     if(s.n===7&&s.attempt&&!s.playing)return ['残り一回','再挑戦のチャンス'];
   }
   if(sector===2){
     if(s.n===11)return ['二度目の出会い','白フードの男'];
     if(s.n===2&&s.train?.stops.length){
       const n=s.train.stops.length;
       return [n===3?'終点':'停車駅　'+n+' / 3',['','珊瑚駅','海溝駅','鯨の故郷'][n],n===3?'s2_pass':null];
     }
     if(s.n===4&&s.step==='result')return ['水位安定　'+s.score.toFixed(2)+' 秒',s.score>=5?'大成功':s.score>=3?'成功':'時間切れ',s.score>=5?'s2_gauge':null];
     if(s.n===10&&s.step==='result'){
       const n=s.fish.caught.length;
       return ['金魚すくい',n+'匹　'+n*10+' G',n>=5?'s2_bowl':null];
     }
     if(s.n===3&&s.tops?.length===5)return ['水没醤油ラーメン','全部乗せ','s2_noodle'];
     if(s.n===12&&s.step!=='main'){
       const a=s.auction,n=a.results.length;
       if(n===3)return ['競売終了','落札　'+a.results.filter(r=>r.who===0).length+' / 3'];
       const id=a.lots[n];
       return ['出品　'+(n+1)+' / 3',(!n?cards[id]:relics[n===2?'s2_'+id:id])?.name||'100 G',n===2?'s2_'+id:n?id:null,!n?id:null];
     }
   }
   if(sector===3){
     if(s.n===11)return s.step==='fall'?['三つの願い','自由落下','s3_fall']:['三度目の出会い','白フードの男'];
     if(s.n===13&&s.step==='climb')return [(99+s.level)+'階　突破','次は '+(100+s.level)+' 階'];
     if(s.step==='result'){
       if(s.n===6){
         const n=zenKit.games.remember(s.stars,s.answer);
         return [n===5?'すべての星を発見':'観測終了',n+' / 5 正解',n===5?'s3_hand':null];
       }
       if(s.n===9){
         const n=zenKit.games.score(s.taps);
         return [n===8?'完全演舞':'終演',n+' / 8 成功',n>=6?'s3_shoes':null];
       }
       if(s.n===14){
         const {tier}=zenKit.games.trace(s.board,s.seq);
         return [tier===2?'二つの星が導く先':'雲海の灯台',['消灯','点灯','二隻の船が帰港'][tier],tier===2?'s3_prism':null];
       }
     }
   }
 }
 function element(type,cls,txt){
   const el=document.createElement(type);el.className=cls;
   if(txt!=null)el.textContent=txt;
   return el;
 }
 function picture(relic,card){
   const el=element('span','incToken');
   el.setAttribute('aria-hidden','true');
   if(relic&&relics[relic])el.innerHTML=relicIcon(relic);
   else if(card&&cards[card])el.innerHTML=cityCardThumb(card);
   else return null;
   return el;
 }
 function plaque(host,data){
   const [label,title,relic,card]=data;
   const box=element('div','incPlaque'),art=picture(relic,card),words=element('div','incWords');
   if(art)box.append(art);
   words.append(element('span','incLabel',label),element('strong','incName',title));
   box.append(words);host.append(box);
 }
 function snapshot(g,s,sector){
   const head=g.enemies?.[0];
   return {sector,n:s.n,area:s.area,sectorHood:s.sectorHood,rail:!!g.railEvent,railWindow:s.railWindow,step:s.step,phase:g.phase,seed:g.seed,floor:g.floor,key:g.key,title:s.title,
     gold:g.gold,hp:g.hp,max:g.max,relics:g.relics.slice(),deck:g.deck.slice(),
     vote:s.vote,wins:s.wins,opened:s.opened?.length,attempt:s.attempt,playing:s.playing,
     lots:s.auction?.results.length,stops:s.train?.stops.length,fish:s.fish?.rounds.length,
     tops:s.tops?.length,level:s.level,stage:g.stage,crew:head?.crew?.slice(),
     saved:head?.safe?.length,sealed:head?.sealed?.length,stunned:head?.stunned,
     lock:g.stage==='hermit'&&g.enemies?.[1]?.hp>0};
 }
 function added(before,after){
   const counts=new Map();
   for(const id of before)counts.set(id,(counts.get(id)||0)+1);
   return after.filter(id=>{
     const n=counts.get(id);
     if(!n)return true;
     counts.set(id,n-1);return false;
   });
 }
 function gains(prev,g){
   const money=g.gold-prev.gold,hp=g.hp-prev.hp,max=g.max-prev.max;
   const relics=added(prev.relics,g.relics),cards=added(prev.deck,g.deck);
   const deltas=[];
   if(max)deltas.push(['最大HP',max]);
   if(hp)deltas.push(['HP',hp]);
   if(money)deltas.push(['G',money]);
   return {deltas,relics,cards};
 }
 function cue(id,rate=1){
   if(!reduce()&&sound&&!document.hidden)gameAudio.play(id,rate);
 }
 function temporary(parent,cls,ms){
   const el=element('div',cls);el.setAttribute('aria-hidden','true');
   el.style.setProperty('--incTime',ms+'ms');parent.append(el);
   setTimeout(()=>el.remove(),ms+60);return el;
 }
 function tag(board,label,kind=''){
   if(!board||reduce())return;
   const el=temporary(board,'incCall '+kind,1280/effectSpeed());
   el.textContent=label;
 }
 // The old one-card modal stays the only blocking surface. All other loot
 // feedback is non-interactive and disappears with its map.
 function settlement(g,prev,root){
   if(prev.step==='result'||prev.step==='sold'||prev.step==='fall'||prev.step==='arrived')return;
   const loot=gains(prev,g);
   const items=loot.relics.filter(k=>relics[k]);
   const hand=loot.cards.filter(k=>cards[k]);
   const simple=prev.phase!=='battle'&&!items.length&&!hand.length&&!loot.deltas.length;
   if(!g.note&&simple||simple&&/(立ち去|撤退|見送|参加しな|を出た|競売を終えた|終了$)/.test(g.note))return;
   const box=temporary(root,'incReceipt',Math.round(2820/Math.sqrt(effectSpeed())));
   // Map notes remain available to screen readers. This is their visual counterpart.
   const icon=picture(items.at(-1),hand.at(-1));
   if(icon)box.append(icon);
   else{
     const image=element('img','incPortrait');
     image.alt='';
     image.src='assets/images/'+(prev.rail?(prev.n<=8?railwayEventUI.illustration(prev.n):
       prev.n>=12?'web/'+railwayUI.file(railKit.eventFoes[prev.n].railUnits[0][0]):'web/railway/rooftop.webp'):
       battleArt.eventPicture(prev.sector,prev));
     box.append(image);
   }
   const words=element('div','incWords');
   const names=items.map(id=>'《'+relics[id].name+'》');
   if(hand.length){
     const changed=g.deck.length<=prev.deck.length;
     for(const id of new Set(hand))names.push(cards[id].name+(hand.filter(k=>k===id).length>1?' ×'+hand.filter(k=>k===id).length:''));
     if(changed&&!items.length)names.unshift('デッキ変更');
   }
   const label=(prev.phase==='battle'?(prev.rail&&g.enemies?.[0]?.escaped?'逃走　':'戦闘勝利　'):'')+prev.title;
   words.append(element('span','incLabel',label));
   if(names.length||simple||!loot.deltas.length||prev.sector===1&&prev.n===3)
     words.append(element('strong','incName',names.join('　')||g.note||label));
   if(loot.deltas.length){
     const line=element('div','incDelta');
     for(const [key,value] of loot.deltas){
       const amount=(value>0?'＋':'−')+Math.abs(value);
       line.append(element('b',value<0?'loss':key==='G'?'cash':'gain',key==='G'?amount+' G':key+' '+amount));
     }
     words.append(line);
   }
   box.append(words);
   if(items.length)cue('create',1.22);
   else if(loot.deltas.length||hand.length)cue(loot.deltas.some(d=>d[1]>0)||hand.length?'kgSign':'fingerSnap',1.16);
 }
 function victoryStamp(prev,state,g){
   if(prev.stage!==state.stage)return;
   const e=g.enemies[0];
   if(g.stage==='boxer'&&state.stunned&&!prev.stunned)return ['ダウン！　大技阻止','crash'];
   if(g.stage==='safe'&&state.gold<prev.gold)return ['資産凍結　−'+(prev.gold-state.gold)+' G','kgGuard','loss'];
   if(g.stage==='hermit'&&prev.lock&&!state.lock)return ['錠前破壊','kgGuard'];
   if(g.stage==='wreck'&&prev.crew){
     const i=e.crew.findIndex((v,i)=>v!==prev.crew[i]);
     if(i>=0)return e.crew[i]==='saved'?[seaKit.crew[i]+'　救助成功','kgSign']:[seaKit.crew[i]+'の区画が浸水','kgGuard','loss'];
   }
   if(g.stage==='zenWarden'){
     const chest=['銅','銀','金'];
     if(state.saved>prev.saved)return [chest[e.safe.at(-1)]+'の宝箱を確保','kgSign'];
     if(state.sealed>prev.sealed)return [chest[e.sealed.at(-1)]+'の宝箱が封印された','kgGuard','loss'];
   }
 }
 function battle(g,s,root,prev,now){
   if(!root.matches('.battle[data-incident-stage]')||reduce())return;
   root.style.setProperty('--incSpeed',effectSpeed());
   if(prev?.phase==='event'){
     root.classList.add('incDuel');
     let title=g.foe.name,sound='kgGuard';
     if(g.city?.n===11){
       title=g.stage==='boxer'?'王者決定戦':'第'+((s.wins||0)+1)+'試合';
       sound='punch';
     }else if(g.stage==='zenMirror'){
       title='鏡像　／　'+heroes[g.enemies[0].mirror.key].name;sound='bloodGlass';
       root.classList.add('incReflection');
     }else if(g.zen?.n===13){title=(99+s.level)+' 階';root.classList.add('incDoors');sound='kgSign'}
     else if(g.stage==='zenSun'){title='遮光板　'+s.panels+' 枚解除';sound='awakenStrike'}
     else if(g.stage==='wreck'){title='潜水艇アカリ　救助開始';sound='kgSign'}
     else if(g.stage==='radio')sound='fingerSnap';
     tag(root,title,'opening');cue(sound,.96);
   }else if(prev?.phase==='battle'){
     const changed=victoryStamp(prev,now,g);
     if(changed){tag(root,changed[0],changed[2]);cue(changed[1])}
   }
 }
 // finishRoom resolves the sixth stop straight into the encounter. Paint the
 // route over the loading room without changing the run or visiting a node.
 function wishIntro(g,from,root,show){
   const screen=element('div','incCRT');
   screen.setAttribute('aria-hidden','true');
   screen.style.setProperty('--incSpeed',effectSpeed());
   root.after(screen);
   if(from?.matches('.city'))screen.append(from);
   else cityMap(g,screen);
   screen.firstElementChild.inert=true;
   const parts=screen.getAnimations?.({subtree:true}).filter(a=>a.animationName?.startsWith('inc'))||[];
   const fade=parts.find(a=>a.animationName==='incFadeIn');
   if(!fade){screen.remove();return show()}
   root.inert=true;
   // Hold partner repaints while the map is on screen, just like route travel.
   if(g.coop)busy=true;
   fade.onfinish=fade.oncancel=()=>{
     fade.onfinish=fade.oncancel=null;
     screen.remove();
     root.inert=false;
     if(g.coop)busy=false;
   };
   // A cold first paint can take longer than the entire scanline. Advance all
   // parts together, limiting each step so the line and dot both get painted.
   const off=fade.effect.getTiming().delay;
   for(const part of parts)part.pause();
   let last,elapsed=0;
   requestAnimationFrame(function tick(now){
     if(!screen.isConnected||fade.playState==='idle')return;
     elapsed=Math.min(off,elapsed+Math.min(off/18,now-(last??now)));
     last=now;
     for(const part of parts)part.currentTime=elapsed;
     if(elapsed<off)return requestAnimationFrame(tick);
     fade.play();
     show();
   });
 }
 function hasIntro(g,from){
   const s=g.zen||g.sea||g.city;
   return s&&s.vote==null&&s.step!=='fall'&&themes[g.zen?3:g.sea?2:1][s.n-1]?.[0]==='wish'&&
     (g.lab||from?.matches('.city,.summary,.venue,.market,.treasureRoom,.battle'));
 }
 function scene(g,s,root,prev,now,from){
   const art=root.querySelector('.seaArt,.scene-art');
   if(!art)return;
   const file=battleArt.eventPicture(now.sector,s);
   const name=file.slice(7,-5);
   const special=exceptional[name];
   const theme=special||themes[now.sector]?.[s.n-1];
   if(!theme)return;
   const intro=!prev||prev.phase==='battle'||prev.playing&&!s.playing;
   const reveal=intro||prev.step!==s.step&&(s.step==='result'||special||s.step==='arrived');
   const timed=s.playing||s.step==='dance'||s.step==='memory'||s.step==='fish'||s.valve&&s.step==='main';
   root.dataset.incident=now.sector+'-'+s.n;
   root.style.setProperty('--incSpeed',effectSpeed());
   art.classList.add('incArt');
   art.dataset.mood=theme[0];
   art.style.setProperty('--incLight','#'+theme[3]);
   const label=caption(g,s,now.sector);
   if(label)plaque(art,label);
   if(special)art.classList.add('incSpecial');
   if(s.step==='result')art.classList.add('incScore');
   if(reduce())return;
   const show=()=>{
     if(reveal&&!timed)root.classList.add('incReveal');
     // Leave the frame budget to the CRT or an active mini-game.
     illuminate(art,theme,timed);
     if(!timed&&intro&&theme[0]==='wish')cue('create',.96);
   };
   // Restoring a save or updating a vote should show the current room directly.
   if(!prev&&!document.hidden&&hasIntro(g,from))return wishIntro(g,from,root,show);
   show();
   if(!prev)return;
   if(special&&reveal)cue(s.wins===2?'punch':'create',1.1);
   else if(s.step==='result'&&prev.step!=='result'&&s.n!==9)cue(label?.[2]?'create':'kgSign',1.08);
   else if(now.lots>prev.lots){
     const r=s.auction.results.at(-1);
     cue('punch',1.26);
     tag(art,r.who<0?'不成立':seaKit.games.bidders[r.who]+'　落札 '+r.cost+' G',r.who===0?'':'neutral');
   }else if(now.opened>prev.opened){
     const prize=s.loot[s.opened.at(-1)];
     tag(art,prize.gold?'＋'+prize.gold+' G':prize.card?cards[prize.card].name:relics[prize.relic].name);
     cue('kgGuard');
   }else if(now.stops>prev.stops||now.tops===5&&prev.tops!==5)cue('kgSign',1.2);
   else if(now.fish>prev.fish)cue('fingerSnap');
   else if(!s.playing&&prev.playing)cue('kgGuard',.85);
   if(s.vote!=null&&prev.vote==null)root.querySelector('.chosen,.decision:disabled')?.classList.add('incVoted');
 }
 let previous;
 function render(g,from,root){
   if(!g||!root||from===root)return;
   const s=g.storyEvent||g.railEvent||g.zen||g.sea||g.city;
   const prev=previous;
   previous=null;
   const same=prev&&prev.key===g.key&&prev.floor===g.floor&&prev.seed===g.seed&&
     prev.sector===(g.sector||1)&&from?.matches('.venue.event,.battle');
   if(!s||!['event','battle'].includes(g.phase)){
     if(same&&g.phase==='map'&&!reduce())settlement(g,prev,root);
     return;
   }
   const sector=g.storyEvent?g.sector:g.zen?3:g.sea?2:1;
   const now=snapshot(g,s,sector);
   previous=now;
   // The railway uses a live route diagram or its own illustration and HUD.
   if(g.railEvent||g.storyEvent)return;
   const before=same&&s.n===prev.n?prev:null;
   if(g.phase==='event')scene(g,s,root,before,now,from);
   else if(!g.coop)battle(g,s,root,before,now);
 }
 // Three portholes on the rescue sub and three locks on the vault door line
 // up with the wide backdrops. All game information remains in the normal HUD.
 function stage(g){
   const e=g.enemies[0];
   let items='';
   if(g.stage==='wreck'&&e.crew){
     items=e.order.map((k,i)=>'<i class="incPort '+e.crew[k]+'" style="left:'+[44.7,51.4,58.1][i]+'%;top:'+[59.2,62.2,65][i]+'%"></i>').join('');
   }else if(g.stage==='zenWarden'){
     items=[0,1,2].map(i=>'<i class="incLock '+(e.safe.includes(i)?'saved':e.sealed.includes(i)?'lost':'waiting')+'" style="left:'+(46.68+i*3.36)+'%"></i>').join('');
   }else if(g.stage==='zenSun')items='<i class="incHeat" style="--heat:'+e.panels+'"></i>';
   else if(g.stage==='zenMirror')items='<i class="incGlass"></i>';
   else if(g.zen?.n===13)items='<i class="incFloor" style="--floor:'+g.zen.level+'"></i>';
   return items?'<div class="incStage" aria-hidden="true">'+items+'</div>':'';
 }
 return {render,stage,themes,caption,gains,hasIntro};
})();
if(typeof module!=='undefined')module.exports=incidentFX;

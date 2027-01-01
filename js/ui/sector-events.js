'use strict';

// All puzzles use normal numbered choices. No input depends on animation
// timing, audio, a hidden timer, or the size of the screen.
const sectorEventUI=(()=>{
 const kit=sectorEvents;
 const path='assets/images/';
 function source(key){
   const {area,n,how}=kit.sources[key];
   return '第'+(area==='air'?2:3)+'面・'+kit.areas[area]+'「'+kit.scenes[area][n-1][0]+'」で入手。'+how;
 }
 const card=c=>'background:url('+path+'events/'+c.sectorArt+'.webp) center/cover no-repeat';
 function relic(id){
   const obj=relics[id];
   return '<span class="relicIcon emblem sectorRelic rare" style="'+card(obj)+'" data-relic="'+id+'" data-hint="" role="img" aria-label="'+obj.name+'　'+obj.desc+'"></span>';
 }
 function illustration(area,n){
   if(n<9||n===15)return 'events/'+area+'-'+String(n).padStart(2,'0')+'.webp';
   const air=area==='air';
   if(n<=11)return 'events/'+area+'-'+(air?['airReplay','lamp','timer']:['labIncision','reflex','battery'])[n-9]+'.webp';
   const spec=(air?broadcastKit:mutationKit).eventFoes[n];
   return 'web/'+(air?'broadcast':'mutation')+'/'+(spec.airUnits||spec.labUnits)[0][0]+'.webp';
 }
 const caption=(a,b)=>'<div class="railCaption"><b>'+a+'</b><span>'+b+'</span></div>';
 const svg=(w,h,content)=>'<svg viewBox="0 0 '+w+' '+h+'" aria-hidden="true">'+content+'</svg>';
 const lines=(d,cls='')=>'<path d="'+d+'" class="'+cls+'"/>';
 const text=(x,y,val)=>'<text x="'+x+'" y="'+y+'">'+val+'</text>';
 const group=(x,y,body)=>'<g transform="translate('+x+' '+y+')">'+body+'</g>';
 const pictures={
   月:'M36 36A18 18 0 1 1 14 9A17 17 0 0 0 36 36Z',
   星:'M24 4L30 17L44 19L34 29L36 43L24 36L12 43L14 29L4 19L18 17Z',
   鍵:'M28 28A12 12 0 1 0 20 20L4 36V44H12V38H18V32H24Z M31 13a3 3 0 1 1 4 4a3 3 0 1 1-4-4',
   目:'M3 24Q24-5 45 24Q24 53 3 24ZM16 24a8 8 0 1 0 16 0a8 8 0 1 0-16 0',
   稲妻:'M30 3L8 26H22L17 45L40 19H26Z',
   炎:'M22 4Q40 16 31 28Q39 25 38 18C55 52-8 54 14 18Q14 29 20 25Q28 18 22 4Z',
   王冠:'M5 12L14 22L24 8L34 22L43 12L39 33H9ZM10 40H38',
   傘:'M4 24A20 18 0 0 1 44 24Q38 18 31 24Q24 18 17 24Q10 18 4 24ZM24 21V36A6 6 0 1 0 36 36'
 };
 function motif(label){
   return '<span class="epMotif">'+svg(48,48,lines(pictures[label]))+'<b>'+label+'</b></span>';
 }
 function score(s){
   return caption('第 '+(s.round+1)+' 問 ／ 3','正解 '+s.score+'　・　'+kit.knocks[s.score]+' G');
 }
 function replay(s){
   const on=s.step==='swap';
   return score(s)+'<div class="epFilm"><strong>'+(on?'再放送':'本放送')+'</strong><div>'+
     (on?s.shown:s.original).map((v,i)=>'<div class="'+(on&&i===s.first?'on':'')+'">'+motif(v)+'</div>').join('')+
     '</div></div><p>'+(on?(s.first==null?'入れ替わった2枚を選ぶ':'もう1枚を選ぶ。同じ札を押すと解除。'):'左から5枚の絵札を覚えよう。')+'</p>';
 }
 function tuning(s){
   function wave(vals,cls){
     let d='';
     for(let i=0;i<=336;i+=2){
       const j=Math.min(2,Math.floor(i/112));
       d+=(i?'L':'M')+(i+12)+' '+(79-vals[j]*9*Math.sin(i*Math.PI/28)).toFixed(1);
     }
     return lines(d,cls);
   }
   const knobs=s.dials.map((v,j)=>group(68+j*112,188,
     '<circle r="30" class="epDial"/><path d="M0-18V-29" transform="rotate('+((v-3)*40)+')" class="epNeedle"/>'+
     text(0,6,v)+text(0,57,'ABC'[j]+'　目標 '+s.goal[j]))).join('');
   return caption('周波数モニター','残り '+s.left+' 手')+svg(360,260,
      lines('M12 79H348M124 15V145M236 15V145','epGrid')+wave(s.goal,'epTarget')+wave(s.dials,'epLive')+knobs)+
      '<p><em>目標の点線</em> と実線を重ねる。<br>各ダイヤルは 0 から 6 まで。</p>';
 }
 function timeline(s){
   const a=kit.ads(s),over=a.time>30;
   let x=10;
   const segments=s.chosen.map(i=>{
     const c=kit.clips[i],w=c.time*11;
     const rect='<rect x="'+x+'" y="49" width="'+(w-2)+'" height="64" rx="5" class="epClip c'+i+'"/>'+text(x+w/2,87,c.time+'秒');
     x+=w;return rect;
   }).join('');
   const ticks=Array.from({length:7},(_,i)=>text(10+i*55,31,i*5)).join('');
   return caption('CM 進行表',a.time+' 秒 ／ 30 秒')+
     '<div class="epSchedule'+(over?' over':'')+'">'+svg(Math.max(355,x+10),130,ticks+segments+lines('M340 38V123','epEnd'))+
     '<b>'+(over?(a.time-30)+' 秒超過':a.time===30?'ぴったり 30 秒':('あと '+(30-a.time)+' 秒'))+'</b><p>'+kit.parcel(a)+'</p></div>'+
     '<p>同じ CM を押すと取り消せる。<br>30 秒で追加賞金か《三十秒の砂時計》。</p>';
 }
 function boundary(s){
   const pos=n=>22+316*n/s.hp;
   const marks=Array.from({length:21},(_,i)=>lines('M'+pos(s.hp*i/20)+' 89v'+(i%5?7:14),'epGrid')).join('');
   return score(s)+svg(360,180,text(180,37,'実験体　HP '+s.hp)+
     '<rect x="22" y="56" width="316" height="26" rx="7" class="epHP"/>'+
     '<rect x="'+pos(s.low-.5)+'" y="51" width="'+(pos(s.high+.5)-pos(s.low-.5))+'" height="36" rx="2" class="epRange"/>'+
     marks+text(22,125,0)+text(338,125,s.hp)+lines('M'+pos(s.low+1)+' 89V133','epGuide')+
     text(180,160,'目標 HP '+s.low+' 〜 '+s.high))+'<p>数値札を1枚選ぶ。<br>連撃は最後まで受けた後に判定。</p>';
 }
 function beast([horn,tail,foot]){
   // Only the visible features vary. The captured specimen is never put
   // into the DOM until the corresponding observation panel has been opened.
   const horns=horn?'M19 26L9 5L29 20M37 20L51 6L49 30':'M25 24L21 3L39 20';
   const tip=tail?'<circle cx="85" cy="21" r="9"/>':lines('M74 19L97 7L93 34L85 25Z');
   const paws=foot?'<ellipse cx="43" cy="91" rx="9" ry="6"/>'+[34,43,52].map((x,j)=>'<circle cx="'+x+'" cy="'+(j===1?78:81)+'" r="3.5"/>').join(''):
     lines('M30 96L34 78L37 92ZM41 95L44 74L48 93ZM52 96L55 78L59 94Z');
   return svg(100,100,'<g class="epBeast">'+lines(horns)+lines('M19 22Q31 12 46 25L51 40Q66 33 72 48Q76 66 67 68H57V58H41L38 68H27V47L12 46L5 37Z')+
     lines('M68 52Q93 57 85 21','epTail')+tip+paws+'<circle class="epEye" cx="24" cy="32" r="3"/></g>');
 }
 function shadows(s){
   const clues=kit.features.map((v,j)=>'<span>'+['角','尾','足跡'][j]+'<b>'+(s.open.includes(j)?v[s.shadows[s.answer][j]]:'？')+'</b></span>').join('');
   return caption('観察記録',s.open.length+' 枚開放')+'<div class="epClues">'+clues+'</div>'+
     '<div class="epShadows">'+s.shadows.map((p,j)=>'<div>'+beast(p)+'<b>'+'ABCD'[j]+'</b></div>').join('')+
     '</div><p>正解で '+[160,135,100,70][s.open.length]+' G　／　不正解で 20 G<br>2枚以内の特定で《反射神経の標本》も選べる。</p>';
 }
 function lights(s){
   const signs=['M-9-25H9V-9H25V9H9V25H-9V9H-25V-9H-9Z',
     'M-24-21H24V21H-24ZM0-12A12 12 0 1 0 0 12A12 12 0 1 0 0-12ZM0-12V-21M12 0H21M0 12V21M-12 0H-21',
     'M-21 21L7-7M-4-20L5-29L29-5L20 4ZM-24-25V-9M-32-17H-16M15 11V25M8 18H22'];
   return caption('非常電源','あと '+s.left+' 回')+
     svg(360,195,lines('M59 45V24H301V45M180 24V45','epGuide')+kit.rooms.map((name,j)=>{
       const on=s.lights[j];
       return group(59+j*121,84,'<g class="epRoom'+(on?' lit':'')+'"><rect x="-52" y="-41" width="104" height="136" rx="11"/>'+
         lines(signs[j])+text(0,55,name)+text(0,80,['HP＋22','95 G','1枚強化'][j])+'<circle cy="-60" r="7"/></g>');
     }).join(''))+'<p>'+kit.parcel(kit.power(s))+'<br>全室点灯で《最後の蓄電池》と交換できる。</p>';
 }
 const games={air:[replay,tuning,timeline],lab:[boundary,shadows,lights]};
 const playing=s=>s.n>=9&&s.n<=11&&['main','swap'].includes(s.step);
 function visual(s){
   if(playing(s))return '<div class="railGame epBoard">'+games[s.area][s.n-9](s)+'</div>';
   if(s.n>=12){
     const air=s.area==='air',spec=(air?broadcastKit:mutationKit).eventFoes[s.n],arr=spec.airUnits||spec.labUnits;
     return '<div class="railFoe epFoes n'+arr.length+'">'+arr.map(([key])=>'<img alt="" src="'+path+'web/'+(air?'broadcast':'mutation')+'/'+key+'.webp">').join('')+
       caption(spec.name,s.step==='main'?'任意戦闘':'勝利')+'</div>';
   }
   return '<img fetchpriority="high" alt="" src="'+path+illustration(s.area,s.n)+'">';
 }
 function notice(g,s){
   if(s.rewards&&s.step==='main'){
     const items=kit.cardIds[s.area].map(k=>cards[g.offerCard(k)]);
     return '<div class="railRisk"><strong>'+s.enemy+'</strong><p>'+s.danger+'</p></div>'+
       '<div class="railSpoils"><b>勝利報酬</b>'+s.rewards.map(t=>'<p>'+prizeText(t,false,items)+'</p>').join('')+'</div>'+
       (g.coop?'<p class="railVote">'+(s.vote==null?'多数決で挑戦を決めます。同票なら抽選。':'投票済み。仲間の選択を待っています。')+'</p>':'');
   }
   let msg='';
   if(s.n===9)msg=(s.feedback?s.feedback+'<br>':'')+(s.step==='result'?'3問中 '+s.score+' 問正解':'2問以上正解で、賞金の代わりに《'+(s.area==='air'?'二度目の本番':'精密切開')+'》を選べる。');
   if(s.step==='tuned')msg='波形が一致した。残り '+s.left+' 手。謝礼を一つ選べる。';
   if(s.step==='identified')msg='影 '+'ABCD'[s.answer]+' を発見。開いた遮蔽板は '+s.open.length+' 枚。';
   if(s.step==='deck')msg=({merge:'消す札を選ぶ。残る同名札が強化される。',cut:'消す札を選ぶ。残る同名札は変わらない。',book:'次戦の初手に加える1枚を選ぶ。',talk:'60 Gで取り除く1枚を選ぶ。',remove:'取り除く1枚を選ぶ。',copy:'複製元の札を選ぶ。'})[s.mode]||'強化するカードを選ぶ。';
   return msg?'<p role="status" class="railExplain">'+msg+'</p>':'';
 }
 function option(g,s,c,i){
   const cmd='respond:'+i,off=!g.allowed(c)||s.vote!=null;
   const thumb=c.card?cityCardThumb(c.card):c.relic?'<i class="cityThumb">'+relicIcon(c.relic)+'</i>':'';
   const title=(s.vote===i?'✓ ':'')+(c.op==='apply'?cardFace.eventPip(cards[g.deck[c.data]]):'')+c.label;
   const prize=c.relic?relics[c.relic]:cards[c.card];
   const names=c.op==='open'?[cards[g.offerCard('airLetter')]]:undefined;
   return roomChoice(cmd,title,c.desc,off,thumb,prize,names);
 }
 function controls(g,s){
   const group=(commands,cls)=>{
     const buttons=g.choices.map((c,i)=>{
       if(!commands.includes(c.op))return '';
       const active=c.op==='clip'?s.chosen.includes(i):c.op==='swap'?s.first===i:c.op==='panel'?s.open.includes(i):c.op==='switch'?!!s.lights[i]:false;
       const content=c.op==='swap'?motif(c.label):'<b>'+c.label+'</b>'+(c.op==='chip'?'':'<span>'+c.desc+'</span>');
       const attrs=(g.allowed(c)?'':'disabled ')+(['clip','swap','switch'].includes(c.op)?'aria-pressed="'+active+'"':'');
       return btn('respond:'+i,content,c.op+(active?' on':''),attrs);
     }).join('');
     return buttons?'<div class="railControls '+cls+'">'+buttons+'</div>':'';
   };
   const ops=['swap','chip','dial','clip','panel','guess','switch'];
   return group(['swap'],'epFive')+group(['panel','switch'],'epThree')+group(['chip','guess'],'epFour')+
     group(['dial','clip'],'epPair')+g.choices.map((c,i)=>ops.includes(c.op)?'':option(g,s,c,i)).join('');
 }
 function room(g){
   const s=g.storyEvent,board=playing(s),air=s.area==='air';
   const tag=s.step==='deck'?'カード選択':s.step==='arrival'?'届いた手紙':!['main','swap'].includes(s.step)?'報酬選択':s.n>=12?'任意戦闘':s.n>=9?'ミニゲーム':air?'局内探索':'棟内探索';
   const key=[s.area,s.n,s.step,s.round].join('-'),same=main.firstElementChild?.dataset.episode===key;
   const scroll=same&&main.querySelector('.story')?.scrollTop,top=same&&main.firstElementChild.scrollTop;
   const focus=same&&main.contains(document.activeElement)&&document.activeElement.dataset.do;
   main.innerHTML='<section class="venue event firstCity railEvent sectorEvent '+s.area+(board?' withGame':'')+'" data-episode="'+key+'">'+
     cityHeader(g)+'<div class="scene"><div class="scene-art">'+visual(s)+'</div>'+
     '<div class="story"><small><span class="railLabel"><i></i>'+kit.areas[s.area]+'　／　'+tag+'</span>　 HP '+g.hp+' / '+g.max+'　 '+g.gold+' G</small><h2>'+s.title+
     '</h2><p>'+prizeText(s.story)+'</p>'+notice(g,s)+controls(g,s)+'</div></div></section>';
   if(scroll)main.querySelector('.story').scrollTop=scroll;
   if(top)main.firstElementChild.scrollTop=top;
   if(focus)main.querySelector('.story [data-do="'+CSS.escape(focus)+'"]')?.focus({preventScroll:true});
 }
 // A choice that suspends the draw is part of the Run, so it survives a
 // save or a teammate's action. A prediction commits only on confirmation.
 function pick(g){
   const {kind,slots,faces}=g.eventPick;
   const [id,lead,skip]={
     seal:['air_envelope','初手から封入する1枚を選ぶ。3ターン目に戻り、強化できる札はこの戦闘中だけ強化される。','封入しない'],
     screen:['air_screen','次の通常ドローの先頭は《'+cards[faces[0]].name+'》。'+(slots.length?'この札を選ぶと山札の底に送る。':'山札が残り1枚のため順序は変わらない。'),'そのまま引く'],
     cut:['air_cut','混ぜ直す前に、捨て札を1枚だけこの戦闘から除外できる。','除外しない'],
     exit:['lab_exit','敵の攻撃予告が計40点以上。今のターンだけ0コストにするスキルを1枚選ぶ。','使わない']
   }[kind];
   const choices=faces.map((key,j)=>tile(key,'eventChoice:'+(slots[j]??-1),'',cards[key],slots[j]==null)).join('');
   return '<aside class="sectorPick" role="dialog" aria-modal="true" aria-label="'+relics[id].name+'">'+
     '<section><header><h2>'+relic(id)+' '+relics[id].name+'</h2>'+btn('eventChoice:-1',skip)+'</header>'+
     '<p>'+lead+'</p><div class="list catalog">'+choices+'</div></section></aside>';
 }
 function predict(i,c,q){
   const {turn,floor}=game,key=game.handKeys[i];
   modal(c.name+'　／　次のターンの1枚目を宣言','<p>'+c.desc+'</p><nav>'+
     q.types.map((type,j)=>'<button type="button" class="primary" data-predict="'+j+'">'+type+'</button>').join('')+btn('close','取消')+'</nav>');
   for(const b of dialog.querySelectorAll('[data-predict]'))b.onclick=()=>{
     if(!dialog.open||busy)return;
     dialog.close();
     if(game.phase==='battle'&&game.turn===turn&&game.floor===floor&&game.handKeys[i]===key&&game.hand[i]===c.id&&game.canPlay(i))
       commitCard(i,c.id,false,[+b.dataset.predict]);
   };
 }
 return {room,source,illustration,relic,card,pick,predict};
})();

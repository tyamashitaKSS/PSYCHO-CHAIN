'use strict';

// All controls use the normal numbered response command. It is the same
// operation on a touchscreen, in a journal replay, and in an online room.
const railwayEventUI=(()=>{
 const kit=railEventKit;
 const root='assets/images/events/rail-';
 // The same hint is shown for both faces of a card. Refer to scene numbers
 // so an event rename also updates the acquisition guide.
 const sources={
   stamp:[1,'赤信号まで残り、カードの代わりに印を押す。'],
   railParcel:[1,'赤信号まで残り、荷物からこのカードを選ぶ。'],
   bento:[2,'下の段を包む。'],
   stub:[3,'改札で切符片を拾う。'],
   railGate:[3,'45 Gで片道券を買う。'],
   railSeat:[4,'攻撃カードを1枚渡す。'],
   pass:[5,'定期券を持ち歩く。'],
   lamp:[6,'灯りを持ち出す。'],
   railLights:[6,'消灯放送を引き受ける。'],
   rack:[7,'薬瓶1本を瓶立てと交換する。'],
   receipt:[8,'保管箱を先の駅へ転送する。'],
   railBell:[9,'貨車を整備庫に送り、ベルを持ち帰る。'],
   match:[10,'全3問に正解し、賞金の代わりに半券を選ぶ。'],
   pin:[11,'左右を釣り合わせて目標重量に届いたら、運賃と交換する。'],
   blanket:[12,'箱を2つ以上守って勝ち、無事な1箱の中身と交換する。'],
   railGlass:[12,'箱を1つ以上守って勝ち、無事な1箱の中身と交換する。'],
   scissors:[13,'耳の大きな巡回員を倒す。'],
   purse:[14,'逃走前に倒し、異常物品の選択で小銭入れを選ぶ。']
 };
 function source(key){
   const [n,how]=sources[key];
   return '第1面・暴走鉄道「'+kit.scenes[n-1][0]+'」で入手。'+how;
 }
 const boxes={vial:'薬瓶',gold:'60 G',upgrade:'強化'};
 function illustration(n){
   return 'events/rail-'+String(n).padStart(2,'0')+'.webp';
 }
 function relic(id){
   const {name,desc,railArt}=relics[id];
   return '<span class="relicIcon emblem railRelic rare" style="background:url('+root+railArt+'.webp) center/cover" data-relic="'+id+'" data-hint="" role="img" aria-label="'+name+'　'+desc+'"></span>';
 }
 const card=c=>'background:url('+root+c.railCard+'.webp) center / cover no-repeat';
 const badge=(txt,sub='')=>'<div class="railCaption"><b>'+txt+'</b><span>'+sub+'</span></div>';
 const label=(i,n)=>'<span class="railLabel"><i></i>'+i+'　／　'+n+'</span>';
 const svg=(w,h,inner,alt)=>'<svg viewBox="0 0 '+w+' '+h+'" role="img" aria-label="'+alt+'">'+inner+'</svg>';
 const tag=(x,y,t,cls='')=>'<text x="'+x+'" y="'+y+'" class="'+cls+'">'+t+'</text>';
 const path=(d,on)=>'<path d="'+d+'" class="railBed"/><path d="'+d+'" class="'+(on?'railLit':'railDim')+'"/>';
 function tracks(s){
   const [a,b,c]=s.levers;
   let lines=path('M16 152H69',true),stops='';
   for(let j=0;j<2;j++){
     const y=84+j*136,active=a===j;
     lines+=path('M69 152C105 152 117 '+y+' 163 '+y,active);
     for(let k=0;k<2;k++){
       const yy=y-34+k*68,key=s.ends[j*2+k],to=active&&(j?c:b)===k;
       lines+=path('M163 '+y+'C203 '+y+' 213 '+yy+' 268 '+yy,to);
       stops+='<g class="'+(to?'railStation chosen':'railStation')+'"><rect x="266" y="'+(yy-20)+'" width="112" height="40" rx="8"/>'+
         tag(322,yy+6,kit.destinations[key])+'</g>';
     }
   }
   const points=[[69,152,'入口'],[163,84,'上段'],[163,220,'下段']].map(([x,y,name],i)=>
     '<g class="railPoint"><circle cx="'+x+'" cy="'+y+'" r="17"/>'+tag(x,y+6,s.levers[i]?'↘':'↗')+tag(x,y-26,name,'railPointLabel')+'</g>').join('');
   return badge('転轍盤','残り '+(2-s.changes)+' 回')+svg(394,304,lines+stops+points,'現在の行き先は'+kit.destinations[kit.route(s)])+
     '<p>整備庫　強化か《発車ベル》<br>医務室　HP＋18　／　側線　25 G</p>';
 }
 // Both edges use the very same geometry; fit them without rotating.
 function ticket(cut,left=false){
   const teeth=cut.map((v,i)=>[v?14:0,Math.round((i+1)*104/(cut.length+1))+5]);
   const x=left?115:11,join=teeth.map(([d,y])=>'L'+(x+d)+' '+y).join('');
   const shape=left?'M6 6H115'+join+'L115 110H6V70Q28 59 6 48Z':
     'M11 6'+join+'L11 110H134V70Q112 59 134 48V6Z';
   const bars=Array.from({length:11},(_,i)=>'<path stroke-width="'+(i%3===0?3:1)+'" d="M'+((left?31:59)+i*5)+' 81v13"/>').join('');
   const aria=(left?'お手元の半券':'候補')+'。上から '+cut.map(v=>v?'右':'左').join('、');
   return svg(140,116,'<g class="railTicket"><path class="railPaper" d="'+shape+'"/><g transform="translate('+(left?57:82)+' 44)">'+
     '<circle r="22"/><path d="M-14 6h28l-5-13h-18zm7-13v13M7-7v13M-11 11l3-5m19 5L8 6"/></g>'+bars+'</g>',aria);
 }
 function stub(s){
   const win=kit.winnings;
   return badge('第 '+(s.round+1)+' 問 ／ 3','現在 '+win[s.round]+' G')+'<div class="railHeld">'+ticket(s.edge,true)+'</div>'+
     '<p>半券の右端にぴたりと合うものを選ぶ。<br>正解で '+win[s.round+1]+' G　／　間違えると '+win[Math.max(0,s.round-1)]+' G</p>';
 }
 function balance(s){
   const {left,right,spare,fare}=kit.load(s);
   const slope=Math.max(-26,Math.min(26,(right-left)*4));
   const car=(x,y,k)=>'<g transform="translate('+x+' '+y+')" class="railScaleCar">'+
     '<path d="M-55 1H55L48 32H-48Z"/><circle cx="-34" cy="40" r="7"/><circle cx="34" cy="40" r="7"/>'+
     tag(0,22,(k===1?'左 ':'右 ')+(k===1?left:right)+' t')+
     s.cargo.filter((_,i)=>s.sides[i]===k).map((n,i)=>'<g transform="translate('+(-35+i%3*35)+' '+(-19-Math.floor(i/3)*32)+')"><rect x="-16" y="-15" width="32" height="33" rx="3"/>'+tag(0,6,n)+'</g>').join('')+'</g>';
   const line='<path d="M35 '+(169-slope)+'L345 '+(169+slope)+'M155 215L190 169L225 215Z" class="railBeam"/>';
   return badge('目標　合計 '+s.target+' t','積み残し '+spare+' t')+
     svg(380,232,line+car(86,120-slope*2/3,1)+car(294,120+slope*2/3,2),'左'+left+'トン、右'+right+'トン')+
     '<p>左右の差 '+Math.abs(left-right)+' t　／　運賃 '+fare+' G<br>同じ重さにすると、合計1 tにつき4 G</p>';
 }

 const mini=s=>s.step==='main'&&(s.n===9||s.n===10&&s.round<3||s.n===11);
 function visual(s){
   if(mini(s))return '<div class="railGame">'+(s.n===9?tracks(s):s.n===10?stub(s):balance(s))+'</div>';
   if(s.n<=8)return '<img fetchpriority="high" alt="" src="assets/images/'+illustration(s.n)+'">';
   if(s.n===9||s.n===10)return '<img alt="" src="'+root+(s.n===9?'railBell':'match')+'.webp">';
   const spec=railKit.eventFoes[s.n],boxesLeft=s.n===12&&s.boxes?.map(k=>boxes[k]).join(' ／ ');
   return '<div class="railFoe"><img alt="" src="assets/images/web/railway/'+spec.railUnits[0][0]+'.webp">'+
     badge(spec.name,s.step==='main'?'赤信号に注意':boxesLeft||'勝利')+'</div>';
 }
 function preview(g,s){
   const items=kit.cardIds.map(k=>cards[g.offerCard(k)]);
   if(s.rewards&&s.step==='main'){
     return '<div class="railRisk"><strong>'+s.enemy+'</strong><p>'+s.danger+'</p></div>'+
       '<div class="railSpoils"><b>勝利報酬</b>'+s.rewards.map(t=>'<p>'+prizeText(t,false,items)+'</p>').join('')+'</div>'+
       (g.coop?'<p class="railVote">'+(s.vote==null?'全員で投票。多数決で決定し、同票なら抽選。':'投票済み。仲間の選択を待っています。')+'</p>':'');
   }
   if(s.step==='main'&&s.n===10&&s.round<3)return '<p class="railExplain">3問連続で正解すると、賞金の代わりに'+prizeText('《ぴたりと合う半券》')+'を選べる。</p>';
   if(s.n===11)return '<p class="railExplain">荷物を押すたびに「左 → 右 → 積み残し」と移動。</p>';
   return '';
 }
 function option(g,s,c,i){
   const cmd='respond:'+i,off=!g.allowed(c)||s.vote!=null;
   if(c.op==='join')return btn(cmd,ticket(s.corners[c.data])+'<b>'+(i+1)+'</b>','joinStub','aria-label="半券 '+(i+1)+'。上から '+s.corners[c.data].map(v=>v?'右':'左').join('、')+'"');
   if(c.op==='load'){
     const side=s.sides[i];
     return btn(cmd,'<b>'+c.label+'</b>　'+['未積載','左','右'][side]+'<span>'+c.desc+'</span>','railCrate side'+side);
   }
   if(c.op==='lever')return btn(cmd,'<b>'+['入口','上段','下段'][i]+'</b><span>'+c.desc+'</span>','railToggle',off?'disabled':'');
   const prize=c.relic?relics[c.relic]:cards[c.card];
   const thumb=c.card?cityCardThumb(c.card):c.relic?'<i class="cityThumb">'+relicIcon(c.relic)+'</i>':
     c.op==='gold'&&c.data?cityThumb(cityAtlas('relics',15)):'';
   const names=c.op==='dispatch'?[cards[g.offerCard('railBell')]]:undefined;
   const title=(s.vote===i?'✓ ':'')+(c.op==='apply'?cardFace.eventPip(cards[g.deck[c.data]]):'')+c.label;
   return roomChoice(cmd,title,c.desc,off,thumb,prize,names);
 }
 function room(g){
   const s=g.railEvent,board=mini(s),m=board?({9:3,10:4,11:6})[s.n]:0;
   const choices=g.choices.map((c,i)=>option(g,s,c,i));
   const tag=s.step==='deck'?'カード選択':s.step==='unpack'||s.step==='loot'?'戦利品':s.n>=12?'任意戦闘':s.n>=9?'ミニゲーム':'車内探索';
   const actions=m?'<div class="railControls game'+s.n+'">'+choices.splice(0,m).join('')+'</div>':'';
   main.innerHTML='<section class="venue event firstCity railEvent'+(board?' withGame':'')+'" data-rail-event="'+s.n+'">'+
     cityHeader(g)+'<div class="scene"><div class="scene-art">'+visual(s)+'</div>'+
     '<div class="story"><small>'+label('暴走鉄道',tag)+'　 HP '+g.hp+' / '+g.max+'　 '+g.gold+' G</small><h2>'+s.title+
     '</h2><p>'+prizeText(s.story)+'</p>'+preview(g,s)+actions+choices.join('')+'</div></div></section>';
 }
 return {room,illustration,relic,card,source};
})();

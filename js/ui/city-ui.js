'use strict';
const sectorArt=(()=>{
 const devices={
   増幅:'amplifier',修復:'repair',防壁:'barrier',照準:'target',分身:'double',
   結界:'barrier',解析:'jammer',妨害:'jammer',副砲:'cannon',燃料:'fuel',処刑:'execution',動力:'power'
 };
 const file=name=>devices[name]&&'device-'+devices[name]+'.png';
 return {file,device:name=>battleArt.scene(file(name))};
})();

const cityIcons={
 chest:'M2 11V8a4 4 0 0 1 4-4h12a4 4 0 0 1 4 4v11a1 1 0 0 1-1 1H3a1 1 0 0 1-1-1V11h8m4 0h8M6 4v16M18 4v16M10 9h4v5h-4z',
 relic:'M3 8l5-5h8l5 5-9 13L3 8zm0 0h18M8 8l4 13 4-13-4-5-4 5',
 elite:'M3 4l5 2 4-3 4 3 5-2-1 10-4 4v3H8v-3l-4-4zM7 10l3 2m7-2-3 2M10 18v2m4-2v2',
 rest:'M3 20h18M6 17h10V7H4v6q0 4 2 4M16 8h2a3 3 0 0 1 0 6h-2M8 2v2m5-2v2',
 shop:'M4 8h16l1 13H3zM8 10V6a4 4 0 0 1 8 0v4',
 event:'M7 8a5 5 0 1 1 8 4q-3 1-3 4M12 20v1',
 boss:'M2 5l6 6 4-8 4 8 6-6-3 12H5zM6 21h12',
 map:'M2 5l7-3 6 3 7-3v17l-7 3-6-3-7 3zM9 2v17m6-14v17',
 check:'M4 12l5 5L20 6',
 vial:'M8 3h8v3H8zM10 6v4a7 7 0 1 0 4 0V6M5 15q4-2 7 0t7 0M9 17l1 1',
 improve:'M13 21H4V3h12v7M8 7h4M8 11h3M18 21V11m-5 5 5-5 5 5',
 snip:'M5 8a3 3 0 1 0 0-6 3 3 0 0 0 0 6zm0 14a3 3 0 1 0 0-6 3 3 0 0 0 0 6zM7 7l14 14M7 17 21 3',
 coin:'M22 12a10 10 0 1 1-20 0 10 10 0 0 1 20 0M12 7l4 5-4 5-4-5z'
};
function cityHeader(g,onMap=g.phase==='map'){
 return `<header>${ascentBadge(g)}<strong style="color:${g.hero.color}">${g.hero.name}</strong>
 <b class="life">♥　${g.hp} / ${g.max}</b><b class="gold">${icon('coin')}${g.gold} G</b>
 <span class="line"></span><b class="routeProgress">${g.sector?'第'+g.sector+'面':''}<span>${g.sector?'　':''}地点　</span>${g.floor} / ${g.floorCount}</b>
 ${onMap?'<button class="mapToolsToggle" aria-expanded="false" aria-label="ツール（ボス情報・凡例・ペン）">'+icon('map')+'ツール</button>':btn('peek',icon('map')+'マップ')}
 ${journey.badges(g)}${btn('deck',icon('deck')+'デッキ '+g.deck.length)}${toolbar()}</header>`;
}
function nodeName(node){
 if(game?.formationVersion&&node.type==='fight'){
   if(game.onRailway||game.onBroadcast||game.onMutation){
     if(game.path.includes(node.id))return encounters[node.stage].name;
     return !game.encounterBag?.count&&game.options.includes(node.id)?'初戦 ・ '+encounters[(game.onRailway?railKit:game.onBroadcast?broadcastKit:mutationKit).normal[0]].name:'';
   }
   if(node.lineup)return node.lineup+' '+formationRules.sets[node.lineup].title;
   if(!game.encounterBag?.count&&game.options.includes(node.id))return '初戦 ・ '+formationRules.sets[game.sector+'-01'].title;
   return '';
 }
 if(node.type==='shop')return '冷泉の個室';
 if(node.type==='rest'&&game?.sector>1)return game.sector===2?'減圧室':'修復カプセル';
 if(node.stage!==null)return encounters[game.routeStage(node)].name;
 return {rest:'屋上の隠れ家',treasure:'封印された宝箱',event:'未知の遭遇'}[node.type];
}
function routeLabel(node){
 const label=routeTypes[node.type][0],name=nodeName(node);
 return name?label+'　'+name:label;
}
function routeChart(g,preview=false){
 // Both chart views use the same endpoints so map ink stays aligned.
 const first=g.map[0].floor,last=g.map.at(-1).floor;
 const doubleBoss=g.bossStages(g.map.at(-1).stage).length===2;
 // Leave a longer final segment for two side-by-side portraits.
 const x=n=>doubleBoss
   ?(n.floor===last?92:2.45+(81-2.45)*(n.floor-first)/(last-first-1))
   :2.45+(96.05-2.45)*(n.floor-first)/(last-first);
 const can=new Set(g.options),visited=new Set(g.path);
 const future=new Set(g.options);
 const lines=[],nodes=[];
 for(const n of g.map){
   const active=can.has(n.id),here=n.id===g.node?.id,done=visited.has(n.id);
   for(const id of n.next){
     const next=g.map[id];
     if(future.has(n.id))future.add(id);
     const cls=here?'now':done&&visited.has(id)?'traveled':future.has(n.id)?'ahead':'closed';
     const target=here?' data-to="'+id+'" pathLength="1"':'';
     if(g.sector===3){
       const a=x(n),b=x(next),mid=(a+b)/2;
       const bend=g.newRoutes?' H'+(a+1)+' L'+(b-1)+' '+next.y:' H'+mid+' V'+next.y;
       lines.push('<path class="'+cls+'"'+target+' vector-effect="non-scaling-stroke" d="M'+a+' '+n.y+bend+' H'+b+'"/>');
     }else lines.push('<line class="'+cls+'"'+target+' x1="'+x(n)+'%" y1="'+n.y+'%" x2="'+x(next)+'%" y2="'+next.y+'%"/>');
   }
   const [label,symbol,color]=routeTypes[n.type];
   const bosses=n.type==='boss'?g.bossStages(n.stage):[];
   const cls='stop '+n.type+(bosses.length===2?' doubleBoss':'')+(here?' here':done?' done':active?' available':future.has(n.id)?'':' unreachable');
   const desc=n.floor+'　'+routeLabel(n)+(g.formationVersion&&n.type==='fight'?(n.lineup?'　／　'+(g.onRailway||g.onBroadcast||g.onMutation?encounters[n.stage].tip:formationUI.summary(n.lineup)):''):n.stage!==null?'　／　'+enemyGuide.brief(g.routeStage(n)):'')+
     (bosses.length===2?'　→　第2戦　'+encounters[bosses[1]].name+'　／　'+enemyGuide.brief(bosses[1]):'');
   const mark=n.type==='boss'
     ?bosses.map(id=>'<span class="bossPortrait" aria-hidden="true"><span class="foeArt" style="'+foeArt(id,null,false,null,true)+'"></span></span>').join('')+icon('boss')
     :icon(done&&!here?'check':symbol);
   nodes.push(btn(!preview&&active?'visit:'+n.id:'',mark+
     (here?'<small>現在地</small>':active?'<small>'+(g.floor?label:'ルート '+(n.lane+1))+'</small>':''),cls,
     'style="--tone:'+color+';left:'+x(n)+'%;top:'+n.y+'%" title="'+desc+'" aria-label="'+desc+'" '+(preview||!active?'disabled':'')));
 }
 return '<div class="chart"><svg class="edges" aria-hidden="true" '+(g.sector===3?'viewBox="0 0 100 100" preserveAspectRatio="none"':'')+'>'+lines.join('')+'</svg>'+nodes.join('')+'</div>';
}
async function selectDestination(city,arg){
 // Travel starts with the group's decision. A ballot can still be changed.
 if(window.online?.duo)return online.command('visit',arg);
 const duration=motion?480/effectSpeed():0;
 const chosen=city.querySelectorAll('[data-do="visit:'+arg+'"]');
 const road=city.querySelector('.now[data-to="'+arg+'"]');
 city.style.setProperty('--travel-time',duration+'ms');
 city.classList.add('traveling');
 for(const button of chosen)button.classList.add('chosen');
 road?.classList.add('chosen');
 busy=true;
 // Overlap decoding with the normal travel animation.
 const opening=!game.floor&&!(game.sector>1);
 const ready=opening&&battleArt.firstBattle(game,'high');
 if(!opening)battleArt.destination(game,game.map[arg],'high');
 const delay=ms=>new Promise(resolve=>setTimeout(resolve,ms));
 if(duration)await delay(duration);
 if(ready&&city.isConnected){
   const notice=setTimeout(()=>{
     const label=city.querySelector('.directions b');
     if(label)label.textContent='戦闘準備中…';
   },100);
   await Promise.race([ready,delay(1200)]);
   clearTimeout(notice);
 }
 busy=false;
 // Keep the chosen road lit until the map has faded out.
 if(city.isConnected)cityCommand(game,'visit',arg);
}
function legend(){
 return '<div class="legend">'+Object.values(routeTypes).map(([name,symbol,color])=>'<span style="color:'+color+'">'+icon(symbol)+name+'</span>').join('')+'</div>';
}
function sectorName(g){return g.onMutation?'変異実験棟':g.onBroadcast?'残響放送局':g.onRailway?'暴走鉄道':['','封鎖市街地','水没地下都市','天頂管理区画'][g.sector]||'封鎖都市'}
function cityMap(g,host=main){
 const choices=g.options.map(id=>{
   const n=g.map[id],[,symbol,color,desc]=routeTypes[n.type];
   if(!g.floor&&g.options.length>1)return btn('visit:'+id,icon(symbol)+'ルート '+(n.lane+1),'destination startRoute','style="--tone:'+color+'"');
   const bonus=n.type==='event'&&g.compact?'　戦闘 '+g.eventRisk+'％'+(g.eventShops?'　ショップ '+g.eventShopChance(n)+'％':''):g.owns('cat')&&['fight','elite'].includes(n.type)?' ＋15 G':'';
   return btn('visit:'+id,icon(symbol)+'<span><b>'+routeLabel(n)+'</b><small>'+desc+bonus+'</small></span>'+icon('arrow'),'destination','style="--tone:'+color+'"');
 }).join('');
 host.innerHTML=`<section class="city${g.onMutation?' mutationMap':g.onBroadcast?' broadcastMap':g.onRailway?' railMap':''}">${cityHeader(g,true)}
 <div class="map-title"><h2>${sectorName(g)}</h2>${g.bossStages(g.map.at(-1).stage).map((id,i,ids)=>btn('foe:'+id,icon('boss')+(ids.length===2?'第'+(i+1)+'戦　':g.sector<3?'エリアボス　':'最終ボス　')+encounters[id].name,'bossIntel')).join('')}${legend()}</div>
 ${routeChart(g)}
 ${seaUI.mapNote(g)}
 <div class="directions"><div><b>${g.floor?'次の行き先を選択':'出発地点を選択'}</b>
 ${g.compact?'<span class="riskLabel">イベント訪問 '+(g.eventVisits||0)+'回</span>':''}<span>${g.note||(g.onMutation?'HPバーの印が変異ライン。連撃も追撃も、全て終わった直後に変異する':g.onBroadcast?'最後に使ったカードを次のターンに再放送。受信する敵の反応を確認しよう':g.onRailway?'青 → 黄 → 赤　黄信号で次の大技を予告':'光っている地点から都市中枢を目指そう')}${g.boost?'　◆ 次戦の初手強化':''}</span></div>
 <nav>${choices}</nav></div></section>`;
 routeInk.mount(host,g);
 const toggle=host.querySelector('.mapToolsToggle');
 // A map reopened after drawing in the preview can already be in pen mode.
 toggle.setAttribute('aria-expanded',!!host.querySelector('.chart.inking'));
 toggle.onclick=()=>{
   const open=toggle.getAttribute('aria-expanded')==='true';
   if(open)host.querySelector('[data-ink="select"]').click();
   toggle.setAttribute('aria-expanded',!open);
 };
 if(host!==main){
   if(g.vials)vialUI.rack(g,host.querySelector('header'));
   return;
 }
 if(g.sector>1&&!g.floor&&main.dataset.arrived!==String(g.sector)){
   main.dataset.arrived=g.sector;
   const banner=document.createElement('div');
   banner.className='sectorEntry';
   banner.innerHTML='<small>STAGE 0'+g.sector+'</small>'+sectorName(g);
   main.querySelector('.city').append(banner);
   setTimeout(()=>banner.remove(),2100);
 }
}
function scene(g,frame,title,story,options){
 main.innerHTML=`<section class="venue ${g.phase}">${cityHeader(g)}<div class="scene">
 <div class="scene-art" style="background-position:${frame%2*100}% ${frame<2?0:100}%"></div>
 <div class="story"><small>${icon(routeTypes[g.phase][1])}${routeTypes[g.phase][0]}　／　地点 ${g.floor}</small>
 <h2>${title}</h2><p>${story}</p>${options}</div></div></section>`;
}
const incidentTiles={
 '記憶を読み取る':0,'深く同調する':1,'その場を離れる':2,'車両へ踏み込む':3,
 '忘れ物を探す':4,'応急手当をする':5,'青い薬剤を使う':6,'カードを引き取る':7,
 '情報を売る':8,'見張りを引き受ける':9,'仮眠する':10,'未来を覗く':11,
 '記憶を持ち帰る':12,'記録を復元する':13,'機密記録を復元する':14,'部品を回収する':15,
 '見送る':2,'換金する':8
};
function roomChoice(cmd,label,desc,locked,thumb,prize,names){
 const i=incidentTiles[label];
 const art=label==='封印を解く'?journey.choiceArt('gifts',2):i==null?'':`<i class="incidentArt" style="background-position:${1+i%4*98/3}% ${1+Math.floor(i/4)*98/3}%"></i>`;
 return btn(cmd,(thumb??art)+'<strong>'+label+'</strong><span>'+prizeText(desc,true,names??(prize?[prize]:[]))+'</span>'+icon('arrow'),'decision',(locked?'disabled ':'')+(prize?prizeAttrs(prize):''));
}
function citySwapRoom(g){
 const respond=i=>window.online?.duo?online.command('respond',i):cityCommand(g,'respond',i);
 return {kind:'swap',name:'次元の抜け穴',slots:g.hand.map((_,i)=>i),min:0,max:2,
   onToggle:i=>{if(g.citySwap.includes(i)||g.citySwap.length<2)respond(i)},
   onPick:()=>respond(g.hand.length)};
}
// Four columns in each sheet. The last two relic cells are the play ticket and gold.
function cityAtlas(sheet,index){
 return 'background-image:url(assets/images/events/s1-'+sheet+'.webp);background-size:400% 400%;background-position:'+
   index%4*100/3+'% '+Math.floor(index/4)*100/3+'%;background-repeat:no-repeat';
}
function cityThumb(style){
 return '<i class="cityThumb" aria-hidden="true" style="'+style+'"></i>';
}
function cityCardThumb(id){
 return cardThumbnail(cards[id],'cityThumb');
}
function cityChoicePrize(g,{op,data,preview}){
 if(op==='get')return relics['s1_'+data];
 if(op==='lottery')return relics.s1_tab;
 if(op==='card')return cards[g.offerCard(data)];
 if(op==='apply'){
   const [kind,slot]=data,id=g.deck[slot];
   if(kind==='fold')return cards[g.offerCard(preview||firstCity.folds[cards[id].type])];
   return cards[preview||id];
 }
 if(op==='open'){
   const loot=g.city.loot[data];
   return loot.card?cards[loot.card]:relics[loot.relic];
 }
 if(op==='fight'&&data==='radio')return relics.s1_encore;
 if(op==='fight'&&data==='boxer')return relics.s1_belt;
}
function cityChoiceArt(g,c,prize){
 const {op,data}=c;
 const action=i=>cityThumb(cityAtlas('choices',i));
 if(prize?.type)return cityCardThumb(prize.id);
 if(prize&&op==='open')return '<i class="cityThumb" aria-hidden="true">'+relicIcon(prize.id)+'</i>';
 if(prize)return cityThumb(cityAtlas('relics',prize.art));
 if(op==='crane')return cityThumb(cityAtlas('relics',14));
 if(op==='cash'&&!g.city.wins)return action(15);
 if(op==='gold'||op==='cash'||op==='open')return cityThumb(cityAtlas('relics',15));
 const tile={coupon:0,soda:1,forge:2,grow:3,offer:4,fold:5,heal:6,blood:7,
   erase:8,store:9,fight:10,route:11,light:12,double:13,mass:14,leave:15,back:15};
 const index=tile[op==='pick'?data:op];
 return index==null?'':action(index);
}
function cityPanel(g,n,title,story,options){
 const art='<img alt="" fetchpriority="high" src="assets/images/'+battleArt.eventPicture(1,g.phase==='event'?g.city:{n})+'">';
 main.innerHTML='<section class="venue event firstCity">'+cityHeader(g)+'<div class="scene"><div class="scene-art">'+art+'</div><div class="story">'+
   '<small>'+sectorName(g)+'　／　'+String(n).padStart(2,'0')+'　　HP '+g.hp+' / '+g.max+'　　'+g.gold+' G</small><h2>'+title+'</h2><p>'+story+'</p>'+options+'</div></div></section>';
}
function cranePrizes(s){
 return [...s.prizes.map(id=>cards[id]),relics.s1_bear];
}
function cityIncident(g){
 const s=g.city;
 if(s.playing)return playCrane(g);
 const vote=s.vote!=null;
 const choices=g.choices.map((c,i)=>{
   const prize=cityChoicePrize(g,c);
   const names=c.op==='pick'&&c.data==='fold'?Object.values(firstCity.folds).map(id=>cards[g.offerCard(id)]):undefined;
   const pip=c.op==='apply'?cardFace.eventPip(cards[g.deck[c.data[1]]]):'';
   return roomChoice('respond:'+i,(s.vote===i?'✓ ':'')+pip+c.label,c.desc,vote||!g.allowed(c),cityChoiceArt(g,c,prize),prize,names);
 }).join('');
 let story=s.story;
 if(s.n===7){
   const items=cranePrizes(s);
   if(s.attempt)story+='　'+items.map(item=>item.name).join(' ／ ');
   story=prizeText(story,false,items);
 }else if(s.n===14&&s.opened.length){
   const loot=s.loot[s.opened.at(-1)];
   if(loot.card)story=prizeText(story,false,[cards[loot.card]]);
 }
 cityPanel(g,s.railWindow?15:s.n,s.title,story+(vote?'　投票済み。ほかの参加者を待っています。':''),choices);
}
function playCrane(g){
 const s=g.city;
 const prizes=[[22,76,34,32],[54,49,24,25],[83,22,18,19]];
 const items=cranePrizes(s);
 const field='<div class="prizeGrid">'+prizes.map(([x,y,w,h],i)=>
   '<div class="prize" tabindex="0" '+prizeAttrs(items[i])+' style="left:'+x+'%;top:'+y+'%;width:'+w+'%;height:'+h+'%">'+
   (i===2?cityThumb(cityAtlas('relics',items[i].art)):cityCardThumb(items[i].id))+'<span>'+items[i].name+'</span></div>').join('')+
   '<div class="grip"><i>⊕</i></div></div><button class="craneStop primary">横を止める</button>';
 cityPanel(g,7,'残り一回','照準の中心を景品の枠内で止めよう。挑戦 '+s.attempt+' / 2',field);
 const line=main.querySelector('.grip'),dot=line.firstChild,button=main.querySelector('.craneStop');
 let x=4,y=50,depth=false,start=performance.now(),frame;
 function move(t){
   if(!line.isConnected)return;
   const u=1-Math.abs(1-Math.max(0,t-start)/2000%2);
   if(depth)y=94-u*88;else x=4+92*u;
   line.style.left=x+'%';dot.style.top=y+'%';frame=requestAnimationFrame(move);
 }
 move(start);
 button.onclick=()=>{
   if(!depth){depth=true;start=performance.now();button.textContent='奥行きを止める';return}
   cancelAnimationFrame(frame);
   const hit=prizes.findIndex(([a,b,w,h])=>Math.abs(x-a)<=w/2&&Math.abs(y-b)<=h/2);
   button.disabled=true;button.textContent=hit<0?'空振り！':items[hit].name+' を獲得！';
   dot.classList.add('grab');
   if(hit>=0)main.querySelectorAll('.prize')[hit].classList.add('caught');
   setTimeout(()=>{
     if(!button.isConnected)return;
     const arg=hit<0?3:hit;
     if(window.online?.duo)online.command('respond',arg);else cityCommand(g,'respond',arg);
   },650);
 };
}
function cityRoom(g){
 if(g.phase==='event'&&g.storyEvent)return sectorEventUI.room(g);
 if(g.phase==='event'&&g.railEvent)return railwayEventUI.room(g);
 if(g.phase==='event'&&g.zen)return zenUI.room(g);
 if(g.phase==='event'&&g.sea)return seaUI.room(g);
 if(g.phase==='event'&&g.city)return cityIncident(g);
 if(g.phase==='map')return cityMap(g);
 if(g.phase==='shop')return market(g);
 if(g.phase==='rest'){
  const n=Math.min(g.max-g.hp,Math.ceil(g.max*.35)+(g.owns('rx')?5:0));
  const count=g.deck.filter((_,i)=>g.canUpgrade(i)).length;
  return scene(g,0,nodeName(g.node),(['','','隔壁が閉じ、水圧がゆっくりと下がっていく。','白い光が傷ついた身体を包む。'][g.sector]||'街の喧騒が遠のく。')+(g.restUsed?g.note+'。もう1つ選ぼう。':g.supply==='repair'?'異なる行動を2つ選べる。':'次の戦いに備え、行動を1つ選ぼう。'),
   roomChoice('rest:sleep','身体を休める',n?'HP ＋'+n+'（最大HPの35%'+(g.owns('rx')?'＋5':'')+'）':'HP は満タン',!n||g.restUsed==='sleep')+
   roomChoice('rest:train','肉体を鍛える','最大HP・現在HP ＋5',g.restUsed==='train')+
   roomChoice('upgradeList','カードを強化する',count?'デッキから1枚を選択　／　強化可能 '+count+' 枚':'すべて強化済み',!count));
 }
 if(g.node.type==='treasure'){
   const id=g.node.treasure;
   main.innerHTML=`<section class="treasureRoom ${relics[id].rarity}">${cityHeader(g)}
     <div class="chestReward"><small>第${g.sector}面　／　地点 7</small>
     <div class="chestSeal">${icon('chest')}</div><h2>異常物品を獲得</h2>
     <div class="relicRow">${relicInfo(id,'入手済み')}</div>
     ${btn('respond:0','先へ進む　›','primary')}</div></section>`;
   return;
 }
 const [title,story,frame]=g.node.incident;
 scene(g,frame,title,story,g.choices.map((c,i)=>{
   const item=cards[c.card];
   const info=c.relic?rarityName(c.relic)+'　'+c.desc+'<br>'+relics[c.relic].desc:item?c.desc+'「'+item.name+'」<br>コスト '+item.cost+'　'+item.desc+(item.exile?'（廃棄）':''):c.desc;
   return roomChoice('respond:'+i,c.label,info,!g.allowed(c),undefined,item||relics[c.relic]);
 }).join(''));
}
const reizeiLines={
 enter:[
   '明日の朝刊には載りまへん。<br>　ここはオフレコにしときましょか',
   'ようお越しやす。<br>　今夜はどんなネタをお探しで？',
   'さっきまで財界のお偉いさんが<br>　そこに座ってはったんですわ',
   '正義も悪も、ここではお客さん。<br>　どうぞ、楽にしとくれやす',
   'ああ、ちょうどええとこに。<br>　面白いもんが入りましてな'
 ],
 purchase:[
   'おおきに。仕入れ先のことは<br>　聞かんといてくださいな',
   'やっぱり、それにしはりましたか。<br>　ええ勘してはりますなあ',
   '毎度おおきに。使い心地は<br>　今度、取材させてもらいましょか',
   'それ、向こうさんもえらい<br>　欲しがってはったんですわ',
   '領収書はいりまへんやろ？<br>　足がつきますしなあ'
 ],
 remove:[
   'ほな、この一枚はボツで。<br>　紙面もすっきりしましたな',
   '初めから、そないなもんは<br>　ありまへんでした。ええですね？',
   'おおきに。こっちの帳面からも<br>　消しときましたえ',
   '何を残すかより、何を削るか。<br>　記事もおんなじですわ',
   'これで身軽になりはりましたな。<br>　後始末はお任せやす'
 ]
};
let lastReizei={};
function reizeiLine(g){
 // Each transaction costs gold. Keep the line through redraws and co-op snapshots.
 const action=g.shopAction||'enter';
 const key=[g.seed,g.floor,g.gold,action].join(':');
 if(lastReizei.key!==key){
   const choices=reizeiLines[action].filter(line=>line!==lastReizei.line);
   lastReizei={key,line:choices[Math.floor(Math.random()*choices.length)]};
 }
 return lastReizei.line;
}
function market(g){
 const scrollTop=main.querySelector(':scope > .market .marketStock')?.scrollTop;
 const hint=g.stock.some(s=>!s.sold&&cards[s.id].owner==='queen'&&!cards[s.id].qf)?
   '「強化後」から白札・黒札も確認できます':'商品を選んで詳細を確認';
 main.innerHTML=`<section class="market">${cityHeader(g)}
 <div class="shopTable"><div class="marketStock">
 <div class="salon">
 <aside class="vendor">
 ${btn('reizei','<small>情報屋</small><strong>冷泉 規義</strong><span>人物紹介 '+icon('arrow')+'</span>')}
 <p>「${reizeiLine(g)}」</p>
 </aside>
 <div class="store">
 <h2>${nodeName(g.node)}</h2>
 <div class="displayCase">
 <div class="goods relicShelf"><h3>${icon('relic')}異常物品</h3>${g.relicStock.map(id=>{
   const r=relics[id],sold=g.owns(id),price=g.relicPrice(id);
   return btn('offerRelic:'+id,relicIcon(id)+'<span class="product"><small>'+rarityName(id)+'</small><strong>'+r.name+'</strong></span><b>'+(sold?'購入済み':price+' G')+'</b>',
     'goodsItem '+r.rarity+(!sold&&price>g.gold?' shortGold':''),'data-relic="'+id+'" data-hint="" '+(sold?'disabled':''));
 }).join('')||'<span class="emptyShelf">異常物品は完売しました</span>'}</div>
 ${g.vials?vialUI.shelf(g):''}
 </div></div></div>
 <div class="shelves" role="group" aria-label="販売カード">${g.stock.map((s,i)=>`<div class="${s.sold?'sold':s.price>g.gold?'poor':''}">
 ${tile(s.id,s.sold?'':'buy:'+i)}
 ${btn('buy:'+i,s.sold?'購入済み':icon('coin')+s.price+' G','cardPrice',s.sold||s.price>g.gold?'disabled':'')}</div>`).join('')}</div>
 </div>
 <nav aria-label="ショップ操作">
 <button type="button" class="shelfJump">販売カード ↓</button>
 ${g.stock.some(s=>!s.sold)?btn('offerUpgrades',icon('improve')+'強化後'):''}
 ${btn('purge',icon('snip')+(g.removed?'削除済み':'カード削除 <b>'+g.removalCost+' G</b>'),'',(g.removed||g.gold<g.removalCost||g.deck.length<=5?'disabled ':'')+'title="カード削除は1回まで"')}
 <span role="status" class="${g.note?'receipt':''}">${g.note||hint}</span>
 ${btn('leave','マップへ戻る '+icon('arrow'),'primary')}</nav>
 </div></section>`;
 // Keep the same part of the counter in view after a purchase or co-op redraw.
 const shop=main.firstElementChild,stock=shop.querySelector('.marketStock'),jump=shop.querySelector('.shelfJump');
 const atCards=()=>stock.scrollTop>(stock.scrollHeight-stock.clientHeight)/2;
 function updateJump(){
   const label=atCards()?'商品棚 ↑':'販売カード ↓';
   if(jump.textContent!==label)jump.textContent=label;
 }
 jump.onclick=()=>{stock.scrollTop=atCards()?0:stock.scrollHeight};
 stock.addEventListener('scroll',updateJump,{passive:true});
 if(scrollTop)stock.scrollTop=scrollTop;
 updateJump();
}
// These views use the printed rank beside the name, including both sides of
// comparisons and the upgraded copies drawn by the preview toggle.
function deckActionTile(id,cmd='',prize){
 return tile(id,cmd,'deckAction',cards[id],false,prize);
}
function upgradeToggle(){
 return '<label class="upgradeToggle"><input type="checkbox">強化済み確認</label>';
}
function bindUpgradeToggle(g,renderCard,{preview,scroll,afterRender}={}){
 const toggle=dialog.querySelector('.upgradeToggle input'),list=dialog.querySelector('.list');
 const draw=top=>{
   // Only the face changes. Commands and selections keep their original deck slots.
   list.innerHTML=g.deck.map((id,i)=>renderCard(toggle.checked?(cards[id].upgrade||id):id,i)).join('');
   afterRender?.();
   list.scrollTop=top;
 };
 toggle.checked=preview==='true';
 toggle.onchange=()=>draw(list.scrollTop);
 draw(Number(scroll)||0);
}
function upgradeList(g){
 const previous=dialog.open?dialog.querySelector('.upgrade-actions [data-do=upgradeList]')?.dataset:undefined;
 const option=(id,i)=>g.canUpgrade(i)?deckActionTile(id,'upgradePreview:'+i):'';
 modal('強化するカードを1枚選択',
   '<p>強化できるカードだけを表示しています。選択すると強化前後を比較できます。</p>'+
   '<div class="list catalog"></div>'+
   '<nav class="upgradeBar">'+upgradeToggle()+'</nav>');
 bindUpgradeToggle(g,option,previous);
}
function cardComparison(before,after,left,right,asOffer=false){
 if(cards[before].pair)return alcorCompare(right==='現在（強化済み）'?after:before);
 const face=id=>asOffer?tile(id,'','lsOffer'):deckActionTile(id);
 return '<div class="compare"><div>'+left+face(before)+'</div>'+icon('arrow')+
   '<div>'+right+face(after)+'</div></div>';
}
function showDeck(g,selectedIndex){
 const list=g.deck.map((id,i)=>tile(id,'deckCard:'+i)).join('');
 const hint=g.deck.some(id=>cards[id].owner==='queen'&&!cards[id].qf)?
   'カードを選ぶと強化前後の性能を比較できます。専用札は白札・黒札の効果も確認できます。':
   'カードを選ぶと、強化前後の性能を比較できます。';
 modal('デッキ　'+g.deck.length+' 枚',list?
   (g.concertRules==='live'?'<details class="lsDeck"><summary>シオンの応援とセット効果</summary>'+concertUI.sets(g)+'</details>':'')+'<p>'+hint+'</p><div class="list catalog deckList">'+list+'</div>':'<p>カードはありません</p>');
 if(g.concertRules==='live')concertUI.bindSets(dialog);
 if(Number.isInteger(selectedIndex))dialog.querySelector('[data-do="deckCard:'+selectedIndex+'"]')?.focus();
}
function upgradeComparison(c,asOffer=false){
 return c.upgrade?cardComparison(c.id,c.upgrade,'現在','強化後',asOffer):
   c.base?cardComparison(cardBaseId(c),c.id,'通常版','現在（強化済み）',asOffer):
   '<div class="purchase">'+tile(c.id)+'<p>このカードは強化できません。</p></div>';
}
function showOfferUpgrades(g,index){
 const ids=g.phase==='shop'?g.stock.filter(s=>!s.sold).map(s=>s.id):g.offers;
 const c=cards[ids[index]];
 if(c){
   const back=btn('offerUpgrades','‹ 一覧に戻る');
   if(c.owner==='queen')return queenUI.review('性能比較',c.id,g.phase==='shop'?'購入時':'獲得時',back,c.upgrade||c.id);
   const preview=c.pair?alcorCompare(c.upgrade||c.id):upgradeComparison(c,c.liveSong);
   return modal('性能比較　／　'+c.name,preview+back);
 }
 const list=ids.map((id,i)=>{
   const card=cards[id];
   const label=card.upgrade?'強化後':card.base?'強化済み':'強化不可';
   return '<div><small>'+label+'</small>'+deckActionTile(card.upgrade||id,'offerUpgrades:'+i)+'</div>';
 }).join('');
 modal('強化後の性能','<p>カードを選ぶと性能を比較できます。強化後の表示はプレビューです。</p>'+
   '<div class="list catalog">'+list+'</div>'+btn('close',g.phase==='shop'?'ショップに戻る':'カード選択に戻る'));
}
function showDeckCard(g,i){
 const c=cards[g.deck[i]];
 if(!c)return;
 const back=btn('deck:'+i,'‹ デッキに戻る');
 if(c.owner==='queen')return queenUI.review('デッキ',c.id,'所持中',back);
 modal('デッキ　／　'+c.name,upgradeComparison(c)+'<nav class="upgrade-actions">'+back+'</nav>');
}
function upgradePreview(g,i){
 if(!g.canUpgrade(i))return;
 const c=cards[g.deck[i]],next=cards[c.upgrade];
 const preview=dialog.querySelector('.upgradeToggle input')?.checked;
 const scroll=dialog.querySelector('.list')?.scrollTop||0;
 const back=btn('upgradeList','選び直す','','data-preview="'+preview+'" data-scroll="'+scroll+'"');
 const change=c.cost!==next.cost?'消費エネルギー　'+c.cost+' → '+next.cost:'効果強化　／　'+next.desc;
 modal('カード強化　／　'+c.name,
   cardComparison(c.id,next.id,'強化前','強化後')+
   '<p class="change">'+terms(change)+'</p><p class="upgrade-note">この1枚だけを強化します。再強化はできません。</p>'+
   '<nav class="upgrade-actions">'+back+btn('upgrade:'+i,'強化を確定','primary')+'</nav>');
}
function showEventCard(g,previousSize){
 if(g.phase!=='map'||g.deck.length!==previousSize+1)return;
 const prize=main.querySelector('.incReceipt');
 modal('カードを獲得しました','<div class="purchase">'+prizeTile(g.deck.at(-1))+
   btn('close','マップへ戻る','primary')+'</div>');
 if(prize){
   // Keep costs and any simultaneous relic visible beside the existing card.
   const detail=prize.cloneNode(true);
   prize.remove();
   if(detail.querySelector('.incDelta,.relicIcon')){
     detail.className='incCardResult';
     dialog.querySelector('.purchase').before(detail);
   }
   dialog.querySelector('.purchase').classList.add('incPrize');
 }
}
function marketPayment(g,cost,confirm){
 return '<div class="marketPayment"><div>所持金 <b>'+g.gold+' G</b><span></span>価格 <b>'+cost+' G</b></div>'+
   confirm+btn('close','キャンセル')+'</div>';
}
function cityCommand(g,cmd,arg){
 switch(cmd){
 case 'reizei':
   if(g.phase==='shop')modal('冷泉 規義（れいぜい・のりよし）',
    '<p>有名経済紙のエリート記者。財界人の懐に入り込み、情報を集めている。</p>'+
    '<p>その裏の顔は、正義にも悪にも与さない野良能力者。どちらの組織にも属さない立場を活かし、互いの動向を探る両陣営をつなぐ情報屋として活動している。</p>');
   return;
 case 'upgradeList':if(g.phase==='rest')upgradeList(g);return;
 case 'upgradePreview':upgradePreview(g,+arg);return;
 case 'upgrade':if(g.upgrade(+arg))dialog.close();break;
 case 'offerRelic':{
   if(g.phase!=='shop'||!g.relicStock.includes(arg)||g.owns(arg))return;
   const cost=g.relicPrice(arg);
   const pay=btn('payRelic:'+arg,g.gold<cost?'所持金不足（あと '+(cost-g.gold)+' G）':cost+' G で購入','primary',g.gold<cost?'disabled':'');
   modal('異常物品の購入','<div class="relicRow detailRelic">'+relicInfo(arg)+'</div>'+marketPayment(g,cost,pay));return;
 }
 case 'payRelic':dialog.close();g.buyRelic(arg);break;
 case 'visit':g.visit(+arg);break;
 case 'rest':g.rest(arg);break;
 case 'respond':{
   const previousSize=g.deck.length;
   g.respond(+arg);
   return render(false,0,()=>showEventCard(g,previousSize));
 }
 case 'leave':g.leave();break;
 case 'peek':modal('攻略マップ　／　地点 '+g.floor,legend()+routeChart(g,true));routeInk.mount(dialog,g);return;
 case 'buy':{
   if(g.phase!=='shop')return;
   const item=g.stock[+arg];
   if(!item||item.sold)return;
   const missing=item.price-g.gold;
   const price=missing>0?item.price+' G（あと '+missing+' G 必要）':item.price+' G で購入';
   const pay=btn('pay:'+arg,price,'primary',missing>0?'disabled':'');
   const card=cards[item.id].pair?alcorCompare(item.id):tile(item.id,'',cards[item.id].liveSong?'lsOffer':'');
   modal('カード購入','<div class="purchase">'+card+marketPayment(g,item.price,pay)+'</div>');return;
 }
 case 'pay':dialog.close();g.buy(+arg);break;
 case 'purge':modal('削除するカードを選択　／　'+g.removalCost+' G'+(g.priority!=null?'（指定カードを削除すると初手指定も解除）':''),'<div class="list catalog">'+g.deck.map((id,i)=>id==='ascentCurse'?'':deckActionTile(id,'confirmRemove:'+i)).join('')+'</div>');return;
 case 'confirmRemove':modal(g.priority===+arg?'初手指定を解除して削除しますか？':'このランのデッキから削除しますか？',concertUI.removal(g,+arg)+'<div class="purchase">'+deckActionTile(g.deck[+arg])+marketPayment(g,g.removalCost,btn('remove:'+arg,g.removalCost+' G で削除','primary'))+'</div>');return;
 case 'remove':dialog.close();g.remove(+arg);break;
 default:return;
 }
 render(false,0,()=>{
   if(!g.steam&&cmd==='visit'&&g.phase==='battle')combat.opening([{root:main.querySelector('#unit-1'),actor:g}]);
 });
}

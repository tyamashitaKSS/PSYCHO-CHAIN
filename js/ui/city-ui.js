'use strict';
const sectorArt=(()=>{
 const devices={
   増幅:'amplifier',修復:'repair',防壁:'barrier',照準:'target',分身:'double',
   妨害:'jammer',副砲:'cannon',燃料:'fuel',処刑:'execution',動力:'power'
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
 coin:'M22 12a10 10 0 1 1-20 0 10 10 0 0 1 20 0M12 7l4 5-4 5-4-5z'
};
function cityHeader(g){
 return `<header><strong style="color:${g.hero.color}">${g.hero.name}</strong>
 <b class="life">♥　${g.hp} / ${g.max}</b><b class="gold">${icon('coin')}${g.gold} G</b>
 <span class="line"></span><b>${g.sector?'第'+g.sector+'面　':''}地点　${g.floor} / ${g.floorCount}</b>
 ${g.phase==='map'?'':btn('peek',icon('map')+'マップ')}
 ${journey.badges(g)}${btn('deck',icon('deck')+'デッキ '+g.deck.length)}${toolbar()}</header>`;
}
function nodeName(node){
 if(node.type==='rest'&&game?.sector>1)return game.sector===2?'減圧室':'修復カプセル';
 if(node.stage!==null)return encounters[node.stage].name;
 return {rest:'屋上の隠れ家',shop:'冷泉の個室',treasure:'封印された宝箱',event:'未知の遭遇'}[node.type];
}
function routeChart(g,preview=false){
 // Both chart views use the same endpoints so map ink stays aligned.
 const first=g.map[0].floor,last=g.map.at(-1).floor;
 const x=n=>2.45+(96.05-2.45)*(n.floor-first)/(last-first);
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
   const cls='stop '+n.type+(here?' here':done?' done':active?' available':future.has(n.id)?'':' unreachable');
   const desc=n.floor+'　'+label+'　'+nodeName(n)+(n.stage!==null?'　／　'+encounters[n.stage].rule:'');
   const mark=n.type==='boss'
     ?'<span class="bossPortrait" aria-hidden="true"><span class="foeArt" style="'+foeArt(n.stage,null,false,null,true)+'"></span></span>'+icon('boss')
     :icon(done&&!here?'check':symbol);
   nodes.push(btn(!preview&&active?'visit:'+n.id:'',mark+
     (here?'<small>現在地</small>':active?'<small>'+(g.floor?label:'ルート '+(n.lane+1))+'</small>':''),cls,
     'style="--tone:'+color+';left:'+x(n)+'%;top:'+n.y+'%" title="'+desc+'" aria-label="'+desc+'" '+(preview||!active?'disabled':'')));
 }
 return '<div class="chart"><svg class="edges" aria-hidden="true" '+(g.sector===3?'viewBox="0 0 100 100" preserveAspectRatio="none"':'')+'>'+lines.join('')+'</svg>'+nodes.join('')+'</div>';
}
async function selectDestination(city,arg){
 const duration=motion?480/effectSpeed():0;
 const chosen=city.querySelectorAll('[data-do="visit:'+arg+'"]');
 const road=city.querySelector('.now[data-to="'+arg+'"]');
 city.style.setProperty('--travel-time',duration+'ms');
 city.classList.add('traveling');
 for(const button of chosen)button.classList.add('chosen');
 road?.classList.add('chosen');
 busy=true;
 // Send the vote immediately. Online paint waits until busy clears.
 const onlineVote=window.online?.duo;
 if(onlineVote)online.command('visit',arg);
 // Overlap decoding with the normal travel animation. Never delay a party vote.
 const opening=!game.floor&&!(game.sector>1);
 const ready=opening&&battleArt.firstBattle(game,'high');
 if(!opening&&!onlineVote)battleArt.destination(game,game.map[arg],'high');
 const delay=ms=>new Promise(resolve=>setTimeout(resolve,ms));
 if(duration)await delay(duration);
 if(ready&&!onlineVote&&city.isConnected){
   const notice=setTimeout(()=>{
     const label=city.querySelector('.directions b');
     if(label)label.textContent='戦闘準備中…';
   },100);
   await Promise.race([ready,delay(1200)]);
   clearTimeout(notice);
 }
 busy=false;
 city.classList.remove('traveling');
 for(const button of chosen)button.classList.remove('chosen');
 road?.classList.remove('chosen');
 if(!onlineVote&&city.isConnected)cityCommand(game,'visit',arg);
}
function legend(){
 return '<div class="legend">'+Object.values(routeTypes).map(([name,symbol,color])=>'<span style="color:'+color+'">'+icon(symbol)+name+'</span>').join('')+'</div>';
}
function sectorName(g){return ['','封鎖市街地','水没地下都市','天頂管理区画'][g.sector]||'封鎖都市'}
function cityMap(g){
 const waiting=g.coop&&!g.floor&&window.online?.allies?.some(p=>p.phase!=='map');
 const choices=g.options.map(id=>{
   const n=g.map[id],[label,symbol,color,desc]=routeTypes[n.type];
   if(!g.floor&&g.options.length>1)return btn('visit:'+id,icon(symbol)+'ルート '+(n.lane+1),'destination startRoute','style="--tone:'+color+'"');
   const bonus=n.type==='event'&&g.compact?'　戦闘 '+g.eventRisk+'％'+(g.eventShops?'　ショップ '+g.eventShopChance(n)+'％':''):g.owns('cat')&&['fight','elite'].includes(n.type)?' ＋15 G':'';
   return btn('visit:'+id,icon(symbol)+'<span><b>'+label+'　'+nodeName(n)+'</b><small>'+desc+bonus+'</small></span>'+icon('arrow'),'destination','style="--tone:'+color+'"');
 }).join('');
 main.innerHTML=`<section class="city">${cityHeader(g)}
 <div class="map-title"><h2>${sectorName(g)}</h2>${btn('foe:'+g.map.at(-1).stage,icon('boss')+(g.sector<3?'エリアボス　':'最終ボス　')+encounters[g.map.at(-1).stage].name,'bossIntel')}${legend()}</div>
 ${routeChart(g)}
 <div class="directions"><div><b>${waiting?(g.sector>1?'仲間の準備を待っています':'仲間が贈り物を選択中'):g.floor?'次の行き先を選択':'出発地点を選択'}</b>
 ${g.compact?'<span class="riskLabel">イベント訪問 '+(g.eventVisits||0)+'回　次のイベント戦闘率 '+g.eventRisk+'％</span>':''}<span>${g.note||'光っている地点から都市中枢を目指そう'}${g.boost?'　◆ 次戦の初手強化':''}</span></div>
 <nav>${choices}</nav></div></section>`;
 routeInk.mount(main,g);
 if(g.sector>1&&!g.floor&&main.dataset.arrived!==String(g.sector)){
   main.dataset.arrived=g.sector;
   const banner=document.createElement('div');
   banner.className='sectorEntry';
   banner.innerHTML='<small>STAGE 0'+g.sector+'</small>'+sectorName(g);
   main.querySelector('.city').append(banner);
   setTimeout(()=>banner.remove(),2100);
 }
 if(waiting)for(const b of main.querySelectorAll('[data-do^="visit:"]'))b.disabled=true;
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
function roomChoice(cmd,label,desc,locked){
 const i=incidentTiles[label];
 const art=label==='封印を解く'?journey.choiceArt('gifts',2):i==null?'':`<i class="incidentArt" style="background-position:${1+i%4*98/3}% ${1+Math.floor(i/4)*98/3}%"></i>`;
 return btn(cmd,art+'<strong>'+label+'</strong><span>'+terms(desc)+'</span>'+icon('arrow'),'decision',locked?'disabled':'');
}
function cityRoom(g){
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
   return roomChoice('respond:'+i,c.label,info,!g.allowed(c));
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
 main.innerHTML=`<section class="market">${cityHeader(g)}
 <aside class="vendor">
 ${btn('reizei','<small>情報屋</small><strong>冷泉 規義</strong><span>人物紹介 '+icon('arrow')+'</span>')}
 <p>「${reizeiLine(g)}」</p>
 </aside>
 <div class="store">
 <div class="store-head"><h2>${nodeName(g.node)}</h2>
 <span role="status">${g.note||'商品を選んで購入　／　削除は1回'}</span></div>
 <div class="relicShelf">${g.relicStock.map(id=>{
   const r=relics[id],sold=g.owns(id);
   return btn('offerRelic:'+id,relicInfo(id)+'<b class="gold">'+(sold?'購入済み':g.marketPrice(r.price)+' G')+'</b>',
     'relicRow',sold?'disabled':'');
 }).join('')||'異常物品は完売しました'}</div>
 ${g.vials?vialUI.shelf(g):''}<div class="shelves">${g.stock.map((s,i)=>`<div class="${s.sold?'sold':s.price>g.gold?'poor':''}">
 ${tile(s.id,s.sold||s.price>g.gold?'':'buy:'+i)}
 ${btn('buy:'+i,s.sold?'売り切れ':icon('coin')+s.price+' G','',s.sold||s.price>g.gold?'disabled':'')}</div>`).join('')}</div>
 <nav>
 ${g.stock.some(s=>!s.sold)?btn('offerUpgrades','強化後'):''}
 ${btn('purge',g.removed?'削除済み':'カード削除　'+g.removalCost+' G','',g.removed||g.gold<g.removalCost||g.deck.length<=5?'disabled':'')}
 ${btn('leave','マップへ戻る '+icon('arrow'),'primary')}</nav></div></section>`;
}
function upgradeList(g){
 const options=g.deck.map((id,i)=>g.canUpgrade(i)?tile(id,'upgradePreview:'+i):'').join('');
 modal('強化するカードを1枚選択',
   '<p>未強化のカードのみ表示しています。選択すると強化前後を比較できます。</p>'+
   '<div class="list catalog">'+options+'</div>');
}
function cardComparison(before,after,left,right){
 if(cards[before].pair)return alcorCompare(right==='現在（強化済み）'?after:before);
 return '<div class="compare"><div>'+left+tile(before)+'</div>'+icon('arrow')+
   '<div>'+right+tile(after)+'</div></div>';
}
function showDeck(g,selectedIndex){
 const list=g.deck.map((id,i)=>tile(id,'deckCard:'+i)).join('');
 modal('デッキ　'+g.deck.length+' 枚',list?
   '<p>カードを選ぶと、強化前後の性能を比較できます。</p><div class="list catalog">'+list+'</div>':
   '<p>カードはありません</p>');
 if(Number.isInteger(selectedIndex))dialog.querySelector('[data-do="deckCard:'+selectedIndex+'"]')?.focus();
}
function upgradeComparison(c){
 return c.upgrade?cardComparison(c.id,c.upgrade,'現在','強化後'):
   c.base?cardComparison(c.base,c.id,'通常版','現在（強化済み）'):
   '<div class="purchase">'+tile(c.id)+'<p>このカードは強化できません。</p></div>';
}
function showOfferUpgrades(g,index){
 const ids=g.phase==='shop'?g.stock.filter(s=>!s.sold).map(s=>s.id):g.offers;
 const c=cards[ids[index]];
 if(c){
   const preview=c.pair?alcorCompare(c.upgrade||c.id):upgradeComparison(c);
   return modal('性能比較　／　'+c.name,preview+btn('offerUpgrades','‹ 一覧に戻る'));
 }
 const list=ids.map((id,i)=>{
   const card=cards[id];
   const label=card.upgrade?'強化後':card.base?'強化済み':'強化不可';
   return '<div><small>'+label+'</small>'+tile(card.upgrade||id,'offerUpgrades:'+i)+'</div>';
 }).join('');
 modal('強化後の性能','<p>カードを選ぶと性能を比較できます。強化後の表示はプレビューです。</p>'+
   '<div class="list catalog">'+list+'</div>'+btn('close',g.phase==='shop'?'ショップに戻る':'カード選択に戻る'));
}
function showDeckCard(g,i){
 const c=cards[g.deck[i]];
 if(!c)return;
 modal('デッキ　／　'+c.name,upgradeComparison(c)+
   '<nav class="upgrade-actions">'+btn('deck:'+i,'‹ デッキに戻る')+'</nav>');
}
function upgradePreview(g,i){
 if(!g.canUpgrade(i))return;
 const c=cards[g.deck[i]],next=cards[c.upgrade];
 const change=c.cost!==next.cost?'消費エネルギー　'+c.cost+' → '+next.cost:'効果強化　／　'+next.desc;
 modal('カード強化　／　'+c.name,
   cardComparison(c.id,next.id,'強化前','強化後')+
   '<p class="change">'+terms(change)+'</p><p class="upgrade-note">この1枚だけを強化します。再強化はできません。</p>'+
   '<nav class="upgrade-actions">'+btn('upgradeList','選び直す')+btn('upgrade:'+i,'強化を確定','primary')+'</nav>');
}
function showEventCard(g,previousSize){
 if(g.phase!=='map'||g.deck.length!==previousSize+1)return;
 modal('カードを獲得しました','<div class="purchase">'+tile(g.deck.at(-1))+
   btn('close','マップへ戻る','primary')+'</div>');
}
function cityCommand(g,cmd,arg){
 switch(cmd){
 case 'reizei':
   if(g.phase==='shop')modal('冷泉 規義（れいぜい・のりよし）',
    '<p>有名経済紙のエリート記者。財界人の懐に入り込み、情報を集めている。</p>'+
    '<p>その裏の顔は、正義にも悪にも与さない野良能力者。アドヴェントス事件以降、どちらの組織にも属さない立場を活かし、互いの動向を探る両陣営をつなぐ情報屋として活動している。</p>');
   return;
 case 'upgradeList':if(g.phase==='rest')upgradeList(g);return;
 case 'upgradePreview':upgradePreview(g,+arg);return;
 case 'upgrade':if(g.upgrade(+arg))dialog.close();break;
 case 'offerRelic':{
   const r=relics[arg];
   if(g.phase!=='shop'||!g.relicStock.includes(arg)||g.owns(arg))return;
   modal('異常物品の購入','<div class="relicRow detailRelic">'+relicInfo(arg)+'</div><nav>'+
    btn('payRelic:'+arg,g.gold<g.marketPrice(r.price)?'所持金不足（あと '+(g.marketPrice(r.price)-g.gold)+' G）':g.marketPrice(r.price)+' G で購入','primary',g.gold<g.marketPrice(r.price)?'disabled':'')+
    btn('close','キャンセル')+'</nav>');return;
 }
 case 'payRelic':dialog.close();g.buyRelic(arg);break;
 case 'visit':g.visit(+arg);break;
 case 'rest':g.rest(arg);break;
 case 'respond':{
   const previousSize=g.deck.length;
   g.respond(+arg);
   render();
   return showEventCard(g,previousSize);
 }
 case 'leave':g.leave();break;
 case 'peek':modal('攻略マップ　／　地点 '+g.floor,legend()+routeChart(g,true));routeInk.mount(dialog,g);return;
 case 'buy':{
   const item=g.stock[+arg];
   if(!item||item.sold||item.price>g.gold)return;
   modal('カード購入', '<div class="purchase">'+(cards[item.id].pair?alcorCompare(item.id):tile(item.id))+btn('pay:'+arg,item.price+' G で購入','primary')+btn('close','キャンセル')+'</div>');return;
 }
 case 'pay':dialog.close();g.buy(+arg);break;
 case 'purge':modal('削除するカードを選択　／　'+g.removalCost+' G'+(g.priority!=null?'（指定カードを削除すると初手指定も解除）':''),'<div class="list catalog">'+g.deck.map((id,i)=>id==='ascentCurse'?'':tile(id,'confirmRemove:'+i)).join('')+'</div>');return;
 case 'confirmRemove':modal(g.priority===+arg?'初手指定を解除して削除しますか？':'このランのデッキから削除しますか？','<div class="purchase">'+tile(g.deck[+arg])+btn('remove:'+arg,g.removalCost+' G で削除','primary')+btn('close','キャンセル')+'</div>');return;
 case 'remove':dialog.close();g.remove(+arg);break;
 default:return;
 }
 render();
 if(cmd==='visit'&&g.phase==='battle')combat.opening([{root:main.querySelector('#unit-1'),actor:g}]);
}

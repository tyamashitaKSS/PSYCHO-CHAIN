'use strict';
const cityIcons={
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
 <span class="line"></span><b>地点　${g.floor} / ${cityPlans.length}</b>
 ${g.phase==='map'?'':btn('peek',icon('map')+'マップ')}
 ${btn('deck',icon('deck')+'デッキ '+g.deck.length)}${toolbar()}</header>`;
}
function nodeName(node){
 if(node.stage!==null)return encounters[node.stage].name;
 return {rest:'屋上の隠れ家',shop:'路地裏の闇市',event:'未知の遭遇'}[node.type];
}
function routeChart(g,preview=false){
 const x=n=>3.5+93*(n.floor-1)/(cityPlans.length-1);
 const can=new Set(g.options),visited=new Set(g.path);
 const future=new Set(g.options);
 const lines=[],nodes=[];
 for(const n of g.map){
   const active=can.has(n.id),here=n.id===g.node?.id,done=visited.has(n.id);
   for(const id of n.next){
     const next=g.map[id];
     if(future.has(n.id))future.add(id);
     const cls=here?'now':done&&visited.has(id)?'traveled':future.has(n.id)?'ahead':'closed';
     lines.push('<line class="'+cls+'" x1="'+x(n)+'%" y1="'+n.y+'%" x2="'+x(next)+'%" y2="'+next.y+'%"/>');
   }
   const [label,symbol,color]=routeTypes[n.type];
   const cls='stop '+n.type+(here?' here':done?' done':active?' available':future.has(n.id)?'':' unreachable');
   const desc=n.floor+'　'+label+'　'+nodeName(n)+(n.stage!==null?'　／　'+encounters[n.stage].rule:'');
   nodes.push(btn(!preview&&active?'visit:'+n.id:'',icon(done&&!here?'check':symbol)+
     (here?'<small>現在地</small>':active?'<small>'+label+'</small>':''),cls,
     'style="--tone:'+color+';left:'+x(n)+'%;top:'+n.y+'%" title="'+desc+'" aria-label="'+desc+'" '+(preview||!active?'disabled':'')));
 }
 return '<div class="chart"><svg class="edges" aria-hidden="true">'+lines.join('')+'</svg>'+nodes.join('')+'</div>';
}
function legend(){
 return '<div class="legend">'+Object.values(routeTypes).map(([name,symbol,color])=>'<span style="color:'+color+'">'+icon(symbol)+name+'</span>').join('')+'</div>';
}
function cityMap(g){
 const choices=g.options.map(id=>{
   const n=g.map[id],[label,symbol,color,desc]=routeTypes[n.type];
   const bonus=g.owns('cat')&&['fight','elite'].includes(n.type)?' ＋15 G':'';
   return btn('visit:'+id,icon(symbol)+'<span><b>'+label+'　'+nodeName(n)+'</b><small>'+desc+bonus+'</small></span>'+icon('arrow'),'destination','style="--tone:'+color+'"');
 }).join('');
 main.innerHTML=`<section class="city">${cityHeader(g)}
 <div class="map-title"><h2>封鎖都市</h2>${btn('foe:'+g.map.at(-1).stage,icon('boss')+'最終ボス　'+encounters[g.map.at(-1).stage].name,'bossIntel')}${legend()}</div>
 ${routeChart(g)}
 <div class="directions"><div><b>${g.floor?'次の行き先を選択':'封鎖交差点から出発'}</b>
 <span>${g.note||'光っている地点から都市中枢を目指そう'}${g.boost?'　◆ 次戦の初手強化':''}</span></div>
 <nav>${choices}</nav></div></section>`;
}
function scene(g,frame,title,story,options){
 main.innerHTML=`<section class="venue ${g.phase}">${cityHeader(g)}<div class="scene">
 <div class="scene-art" style="background-position:${frame%2*100}% ${frame<2?0:100}%"></div>
 <div class="story"><small>${icon(routeTypes[g.phase][1])}${routeTypes[g.phase][0]}　／　地点 ${g.floor}</small>
 <h2>${title}</h2><p>${story}</p>${options}</div></div></section>`;
}
function roomChoice(cmd,label,desc,locked){
 return btn(cmd,'<strong>'+label+'</strong><span>'+terms(desc)+'</span>'+icon('arrow'),'decision',locked?'disabled':'');
}
function cityRoom(g){
 if(g.phase==='map')return cityMap(g);
 if(g.phase==='shop')return market(g);
 if(g.phase==='rest'){
  const n=Math.min(g.max-g.hp,Math.ceil(g.max*.35));
  const count=g.deck.filter((_,i)=>g.canUpgrade(i)).length;
  return scene(g,0,'屋上の隠れ家','街の喧騒が遠のく。次の戦いに備え、行動を1つ選ぼう。',
   roomChoice('rest:sleep','身体を休める',n?'HP ＋'+n+'（最大HPの35%）':'HP は満タン',!n)+
   roomChoice('rest:train','肉体を鍛える','最大HP・現在HP ＋5')+
   roomChoice('upgradeList','カードを強化する',count?'デッキから1枚を選択　／　強化可能 '+count+' 枚':'すべて強化済み',!count));
 }
 const [title,story,frame]=g.node.incident;
 scene(g,frame,title,story,g.choices.map((c,i)=>{
   const item=cards[c.card];
   const info=item?c.desc+'「'+item.name+'」<br>コスト '+item.cost+'　'+item.desc+(item.exile?'（廃棄）':''):c.desc;
   return roomChoice('respond:'+i,c.label,info,!g.allowed(c));
 }).join(''));
}
function market(g){
 main.innerHTML=`<section class="market">${cityHeader(g)}
 <div class="store-head"><div class="vendor"></div><h2>路地裏の闇市</h2>
 <span>${g.note||'商品を選んで購入　／　治療・削除は各1回'}</span></div>
 <div class="relicShelf">${g.relicStock.map(id=>{
   const r=relics[id],sold=g.owns(id);
   return btn('offerRelic:'+id,relicInfo(id)+'<b class="gold">'+(sold?'購入済み':r.price+' G')+'</b>',
     'relicRow',sold?'disabled':'');
 }).join('')||'異常物品は完売しました'}</div>
 <div class="shelves">${g.stock.map((s,i)=>`<div class="${s.sold?'sold':s.price>g.gold?'poor':''}">
 ${tile(s.id,s.sold||s.price>g.gold?'':'buy:'+i)}
 ${btn('buy:'+i,s.sold?'売り切れ':icon('coin')+s.price+' G','',s.sold||s.price>g.gold?'disabled':'')}</div>`).join('')}</div>
 <nav>${btn('treat',g.treated?'治療済み':'HP 15 回復　35 G','',g.hp===g.max||g.treated||g.gold<35?'disabled':'')}
 ${btn('purge',g.removed?'削除済み':'カード削除　60 G','',g.removed||g.gold<60||g.deck.length<=5?'disabled':'')}
 ${btn('leave','マップへ戻る '+icon('arrow'),'primary')}</nav></section>`;
}
function upgradeList(g){
 const options=g.deck.map((id,i)=>g.canUpgrade(i)?tile(id,'upgradePreview:'+i):'').join('');
 modal('強化するカードを1枚選択',
   '<p>未強化のカードのみ表示しています。選択すると強化前後を比較できます。</p>'+
   '<div class="list catalog">'+options+'</div>');
}
function upgradePreview(g,i){
 if(!g.canUpgrade(i))return;
 const c=cards[g.deck[i]],next=cards[c.upgrade];
 const change=c.cost!==next.cost?'消費エネルギー　'+c.cost+' → '+next.cost:'効果強化　／　'+next.desc;
 modal('カード強化　／　'+c.name,
   '<div class="compare"><div>強化前'+tile(c.id)+'</div>'+icon('arrow')+
   '<div>強化後'+tile(next.id)+'</div></div>'+
   '<p class="change">'+terms(change)+'</p><p class="upgrade-note">この1枚だけを強化し、休憩所を出ます。再強化はできません。</p>'+
   '<nav class="upgrade-actions">'+btn('upgradeList','選び直す')+btn('upgrade:'+i,'強化を確定','primary')+'</nav>');
}
function cityCommand(g,cmd,arg){
 switch(cmd){
 case 'upgradeList':if(g.phase==='rest')upgradeList(g);return;
 case 'upgradePreview':upgradePreview(g,+arg);return;
 case 'upgrade':if(g.upgrade(+arg))dialog.close();break;
 case 'offerRelic':{
   const r=relics[arg];
   if(g.phase!=='shop'||!g.relicStock.includes(arg)||g.owns(arg))return;
   modal('異常物品の購入','<div class="relicRow detailRelic">'+relicInfo(arg)+'</div><nav>'+
    btn('payRelic:'+arg,g.gold<r.price?'所持金不足（あと '+(r.price-g.gold)+' G）':r.price+' G で購入','primary',g.gold<r.price?'disabled':'')+
    btn('close','キャンセル')+'</nav>');return;
 }
 case 'payRelic':dialog.close();g.buyRelic(arg);break;
 case 'visit':g.visit(+arg);break;
 case 'rest':g.rest(arg);break;
 case 'respond':g.respond(+arg);break;
 case 'treat':g.treat();break;
 case 'leave':g.leave();break;
 case 'peek':modal('攻略マップ　／　地点 '+g.floor,legend()+routeChart(g,true));return;
 case 'buy':{
   const item=g.stock[+arg];
   if(!item||item.sold||item.price>g.gold)return;
   modal('カード購入', '<div class="purchase">'+tile(item.id)+btn('pay:'+arg,item.price+' G で購入','primary')+btn('close','キャンセル')+'</div>');return;
 }
 case 'pay':dialog.close();g.buy(+arg);break;
 case 'purge':modal('削除するカードを選択　／　60 G','<div class="list catalog">'+g.deck.map((id,i)=>tile(id,'confirmRemove:'+i)).join('')+'</div>');return;
 case 'confirmRemove':modal('このランのデッキから削除しますか？','<div class="purchase">'+tile(g.deck[+arg])+btn('remove:'+arg,'60 G で削除','primary')+btn('close','キャンセル')+'</div>');return;
 case 'remove':dialog.close();g.remove(+arg);break;
 default:return;
 }
 render();
}

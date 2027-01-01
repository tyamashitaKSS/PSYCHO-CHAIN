'use strict';
const seaUI=(()=>{
 const {tides,crew,oaths,games}=seaKit;
 const file=n=>'events/s2-'+String(n).padStart(2,'0')+'.webp';
 const art=n=>'assets/images/'+file(n);
 // The eight cards use the corresponding event vignette in all sizes, including deck previews.
 function card(c){
   const i=['s2split','s2score','s2bubble','s2vault','s2regret','s2rope','s2shoal','s2double'].indexOf(c.sea);
   return 'background-image:url('+art('cards')+');background-size:400% 200%;background-position:'+i%4*100/3+'% '+(i<4?0:100)+'%';
 }
 function treasure(i){
   return 'background-image:url('+art('treasures')+');background-size:500% 400%;background-position:'+i%5*25+'% '+Math.floor(i/5)*100/3+'%;background-repeat:no-repeat';
 }
 function hint(id,g=game){
   if(!g?.relics?.includes(id))return '';
   if(id==='s2_gauge')return '　累計'+(g.seaGauge||0)+' / 13コスト';
   if(id==='s2_tiara')return '　敏捷＋'+(g.seaTiara||1);
   if(id==='s2_bowl')return '　金魚'+(1+Math.floor((g.seaSpend||0)/50))+'匹'+(g.seaSpend>=200?'（上限）':' ／ 次まで'+(50-(g.seaSpend||0)%50)+'G');
   return '';
 }
 function emblem(id){
   const {name,desc,art}=relics[id],tip=hint(id),count=tip.match(/[0-9]+/)?.[0];
   return '<span class="relicIcon emblem seaRelic rare" style="'+treasure(art)+'" data-relic="'+id+'" data-hint="'+tip+'" role="img" aria-label="第2面限定　'+name+'　'+desc+tip+'">'+(count?'<i>'+count+'</i>':'')+'</span>';
 }
 function choicePrize(c,g){
   const d=c.data;
   const id=c.preview||(c.op==='card'?d:['slot','stake'].includes(c.op)?g.deck[d]:null);
   if(id)return cards[id];
   const obj=c.op==='get'?'s2_'+d:c.op==='oath'?'s2_'+seaKit.oathItems[d]:['trade','item','loot'].includes(c.op)?d:null;
   if(obj)return relics[obj];
   if(c.op==='hood'&&d!=='route'){
     const repeat=g.sea.previous===d;
     if(d==='get')return relics[repeat?'s2_reverse':'s1_coin'];
     return cards[repeat?'s2double':'s1shift'];
   }
   if(c.op==='confirm')return relics[g.sea.target?.id];
 }
 function thumb(c,prize){
   const d=c.data;
   if(prize)return prize.type?cardThumbnail(prize,'seaThumb'):relicIcon(prize.id);
   if(c.op==='auction')return relicIcon('s2_hammer');
   if(c.op==='carry')return '<i class="seaThumb" style="'+illustration(cards.s2shoal,true)+'"></i>';
   if(c.op==='sacrifice'&&d==='coral')return relicIcon('s2_coral');
   if(c.op==='order')return relicIcon('s2_noodle');
   const glyph={send:17,fish:18}[c.op];
   if(glyph!=null)return '<i class="seaThumb" style="'+treasure(glyph)+'"></i>';
   const symbol=({cash:'coin',send:'coin',top:'rest',order:'rest',duet:'deck',fight:'elite',sacrifice:'relic',pick:'deck',release:'coin',grow:'rest',heal:'rest',safeBuy:'chest',ready:'check',confirm:'check',back:'arrow',hood:d==='route'?'map':d==='card'?'deck':'coin'})[c.op]||'arrow';
   return '<i class="seaSign">'+icon(symbol)+'</i>';
 }
 function options(g){
   const s=g.sea;
   return g.choices.map((c,i)=>{
     const picked=s.vote===i||c.op==='top'&&s.tops.includes(c.data)||c.op==='stake'&&s.slots.includes(c.data);
     const off=s.vote!=null||!g.allowed(c),prize=choicePrize(c,g);
     const attrs=off?'disabled':['top','stake'].includes(c.op)?'aria-pressed="'+!!picked+'"':'';
     const pip=c.op==='slot'||c.op==='stake'?cardFace.eventPip(prize):'';
     return btn('respond:'+i,thumb(c,prize)+'<span><strong>'+(s.vote===i?'投票済み　':'')+pip+c.label+'</strong><small>'+prizeText(c.desc,true,prize?[prize]:[])+'</small></span>'+icon(picked?'check':'arrow'),
       'seaChoice '+(c.op==='card'?'seaCardOption':c.op)+(picked?' chosen':''),attrs+(prize?' '+prizeAttrs(prize):''));
   }).join('');
 }
 function stakes(s,g){
   return '<div class="seaStakes">'+tides.map((name,i)=>{
     const c=cards[s.stake?.[i]||g.deck[s.slots[i]]];
     return '<div class="'+(g.phase==='battle'&&g.tide===i?'active':'')+'"><b>'+name+'　'+['12','6×2','22'][i]+'</b><strong>'+(c?(g.phase==='event'?cardFace.eventPip(c):'')+prizeName(c):'未選択')+'</strong><small>'+(c?seaKit.effect(c.type)+' ・ '+(c.upgrade?'強化':'30G'):'預け札 '+(i+1))+'</small></div>';
   }).join('')+'</div>';
 }
 function auction(s){
   const a=s.auction,n=a.results.length;
   const lots=a.lots.map((key,i)=>{
     const obj=!i?cards[key]:i===1?relics[key]:relics['s2_'+key],r=a.results[i];
     const badge=r?(r.who<0?'不成立':games.bidders[r.who]+'　'+r.cost+'G'):i===n&&a.price?'最高額　'+a.price+'G':'開始　'+games.starts[i]+'G';
     const detail=i===2&&key==='tiara'?'現在の効果　敏捷＋'+(1+a.results.slice(0,2).filter(x=>x.who>0).length)+'。ほかの客が落札するたび＋1。':!i?obj.cost+'コスト　'+obj.desc+(obj.exile?' 廃棄':''):obj?.desc||'代わりに100Gを受け取る。';
     return '<div class="'+(r?'finished':i===n&&s.step==='bid'?'active':'')+'"'+(obj?' tabindex="0" '+prizeAttrs(obj):'')+'><b>'+badge+'</b><strong>'+(obj?.name||'レア異常物品なし')+'</strong><small>'+detail+'</small></div>';
   }).join('');
   const info=s.step==='main'?'入札は10Gずつ。品ごとに降りられる。血判は不足10Gごとに最大HP−1。':'血判 '+(a.loss?'使用済み　最大HP−'+a.loss:'未使用　不足10Gごとに最大HP−1');
   return '<div class="seaStakes seaLots">'+lots+'</div><div class="seaBidders">'+a.cash.map((v,i)=>'<b>'+games.bidders[i]+'　'+v+'G</b>').join('')+'</div><small>'+info+'</small>'+
     (a.log.length?'<div class="seaBids" aria-live="polite">'+a.log.slice(-3).join('　 → 　')+'</div>':'');
 }
 function room(g){
   const s=g.sea,mini=seaPlay.content(s);
   // Partner actions repaint the room. Keep the local pointer, clock and ticket selection alive.
   const key=[g.seed,g.floor,s.n,s.step,s.train?.stops.length,s.fish?.rounds.length].join('.');
   if(mini&&main.firstElementChild?.dataset.sea===key)return;
   const same=main.firstElementChild?.dataset.sea===key;
   const offset=same?main.querySelector('.seaOptions')?.scrollTop||0:0;
   let extra='';
   if(s.sectorHood&&s.step==='main')extra='<div class="seaPrice">'+sectorEvents.history(g)+'</div>';
   if(s.auction)extra=auction(s);
   if(s.n===3)extra='<div class="seaPrice">水没醤油ラーメン　30G ＋ トッピング '+s.tops.length+' / 5　<b>全部乗せ 150G</b></div>';
   if(s.step==='stakes'||s.step==='ready')extra=stakes(s,g);
   if(s.vote!=null)extra='<div class="seaPrice" role="status">投票済み。仲間の投票を待っています。</div>';
   else if(g.coop&&s.step==='main'&&seaKit.battles[s.n])extra='<div class="seaPrice">'+(s.peace?'戦闘を見送りました。別の行動を選択。':'戦闘するかを多数決で決定。同票なら抽選。')+'</div>';
   const wide=mini||s.auction||s.step==='stakes'||s.step==='pick'||s.n===3;
   const optionsList=options(g);
   main.innerHTML='<section class="venue event seaRoom" data-sea="'+key+'">'+cityHeader(g)+
     '<div class="seaScene'+(wide?' wide':'')+'"><div class="seaArt"><img src="assets/images/'+battleArt.eventPicture(2,s)+'" fetchpriority="high" alt=""></div>'+
     '<article><div class="seaCaption">'+sectorName(g)+'　／　'+String(s.sectorHood?15:s.n).padStart(2,'0')+(s.n===11?'　・　白フードの男':'')+'</div>'+
     '<h2>'+s.title+'</h2><p>'+prizeText(s.story,false,s.step==='loot'?[cards[g.deck.at(-1)]]:[])+'</p>'+extra+mini+
     (optionsList?'<div class="seaOptions'+(g.choices.length>6?' compact':'')+'">'+optionsList+'</div>':'')+'</article></div></section>';
   if(offset)main.querySelector('.seaOptions').scrollTop=offset;
   if(mini)seaPlay.mount(main.firstElementChild,s);
 }
 const aid=['次のターンにエネルギー＋2','今すぐHPを8回復','今すぐ16ブロック'];
 const prize=['80G','HP20回復','カード1枚強化'];
 function forecast(h){
   return h.order.map((k,i)=>'<span class="'+(h.crew[k]==='saved'?'saved':h.crew[k]==='lost'?'lost':i===h.flood?'danger':'')+'">'+crew[k]+' '+(h.crew[k]==='saved'?'救助済':h.crew[k]==='lost'?'浸水':i===h.flood?'次に浸水':'待機')+'</span>').join(' → ');
 }
 function rope(i,c){
   const h=game.enemies[0],seats=window.online?.seats||[game],turn=game.turn,key=game.handKeys[i];
   const rows=h.order.filter(k=>h.crew[k]==='waiting').map(k=>
     '<div><h4>'+crew[k]+'　'+aid[k]+'</h4><p>勝利時　全員に'+prize[k]+'</p>'+
     seats.map((p,j)=>p.hp?'<button data-rescue="'+(j*3+k)+'">'+(seats.length===1?'救助する':(j+1)+'P '+heroes[p.key].name+'　HP '+p.hp+'/'+p.max)+'</button>':'').join('')+'</div>').join('');
   modal('救助ロープ　／　乗員と援護先を選ぶ','<p>1ターンに全員で1回。満潮の終わりに左から順に浸水。全員救助で《救難灯》を獲得。</p><p class="seaFlood">'+forecast(h)+'</p><div class="seaRescue">'+rows+'</div>');
   for(const el of dialog.querySelectorAll('[data-rescue]'))el.onclick=()=>{
     dialog.close();
     const slot=+el.dataset.rescue;
     if(game.phase==='battle'&&game.stage==='wreck'&&turn===game.turn&&game.handKeys[i]===key&&game.hand[i]===c.id&&game.cardChoice(i).slots.includes(slot))commitCard(i,c.id,false,[slot]);
   };
 }
 function threat(g){
   const h=g.enemies[0];
   if(g.stage==='wreck')return forecast(h);
   if(g.stage==='hermit')return g.enemies[1].hp?(g.tide===1?'増水 ・ 錠前へのダメージ2倍':'錠前も破壊すると黄金の抜け殻 ・ 本体に筋力＋5'):'錠前破壊 ・ 黄金の抜け殻を確保';
   if(g.stage==='ferryman'){
     const mine=g.sea.types[g.tide],block=h.stakes.filter(a=>a[g.tide]==='スキル').length*12;
     return '預け札　'+cards[g.sea.stake[g.tide]].name+(mine!=='スキル'?' ／ '+seaKit.effect(mine):'')+(block?' ／ 敵に'+block+'ブロック':'');
   }
   return '';
 }
 function hud(g){
   const b=g.seaFight;if(!b)return '';
   const bits=[];
   if(b.oath!=null){
     const state=b.broken?'失敗':b.oath===2?'直前　'+(b.types.at(-1)||'なし'):g.turn>2?'達成':(b.oath?'スキル':'攻撃')+'禁止　'+g.turn+' / 2';
     bits.push('<span class="'+(b.broken?'lost':'')+'">'+oaths[b.oath]+'の誓い　'+state+'</span>');
   }
   if(b.bubble)bits.push('<span>気泡 ×'+b.bubble+'</span>');
   if(b.beaconTurn===g.turn)bits.push('<span class="saved">救難灯　緊急救援</span>');
   if(g.foe.sea)bits.push('<span class="seaFlood">'+threat(g)+'</span>');
   return bits.length?'<div class="seaHud" aria-live="polite">'+bits.join('')+'</div>':'';
 }
 function detail(id,g,i){
   const [attack,hits]=encounters[id].moves[i];
   const info=attack<0?'防御 '+(-attack):'攻撃 '+attack+(hits?' × '+hits:'');
   let extra='';
   if(id==='wreck'&&i===2)extra=' ＋ 浸水';
   if(id==='hermit'&&i===1)extra=' ／ 錠前へのダメージ2倍';
   if(id==='ferryman'&&g){
     const type=g.sea.types[i],count=g.enemies[0].stakes.filter(x=>x[i]==='スキル').length;
     extra=(type!=='スキル'?' ／ '+seaKit.effect(type):'')+(count?' ／ 敵に'+count*12+'ブロック':'');
   }
   return '<b class="'+(g&&g.tide===i?'current':'')+'">'+tides[i]+'　'+info+extra+'</b>';
 }
 function question(i,id,held,material){
   const g=game,b=g.seaFight;
   if(!b||b.oath==null||b.oath===2||b.broken)return false;
   const raw=cards[id],c=raw.flip&&g.yato?yatoKit.face(g,raw,material?.side??g.yato.turn.faces[g.handKeys[i]]):
     raw.actor===2&&material?.actor!=null?duetKit.perform(raw,material.actor):
     held&&id===duetKit.finale&&material?.actor!=null?g.finaleCard(material.actor):held?g.heldCard(i):g.handCard(i);
   if(!c||!seaCombat.breaks(g,c))return false;
   const turn=g.turn,key=g.handKeys[i],target=g.target;
   modal('誓いを破りますか？','<p>《'+c.name+'》を使うと'+oaths[b.oath]+'の誓いが破れ、勝利時に《'+relics['s2_'+seaKit.oathItems[b.oath]].name+'》を受け取れません。</p><nav>'+btn('close','やめる')+'<button class="primary seaBreak">このカードを使う</button></nav>');
   dialog.querySelector('.seaBreak').onclick=()=>{
     dialog.close();
     if(game.phase!=='battle'||turn!==game.turn||game.floor!==g.floor||game.target!==target||!held&&game.handKeys[i]!==key||(held?game.reserve:game.hand)[i]!==id)return;
     commitCard(i,id,held,material,true);
   };
   return true;
 }
 function stamp(g,callback){
   if(!g.owns('s2_stamp')||g.turn!==1||!g.seaFight||g.seaFight.stamp||g.justiceForced())return false;
   const slots=g.hand.flatMap((id,i)=>id==='s2rope'||g.vortexLocked?.some(v=>v.i===i)?[]:[i]);
   if(!slots.length)return false;
   chooseInHand('明日の切手',{kind:'stamp',slots,min:0,prompt:'封入する札を選択（次ターンにコスト0で戻る）',confirmLabel:'封入して終了'},
     ([i])=>callback(i==null?null:g.handKeys[i]));
   return true;
 }
 function mapNote(g){
   const notes=zenUI.mapNotes(g);
   if(g.seaArrival&&g.sector===3&&!g.floor)notes.push(g.seaArrival);
   if(g.seaAward)notes.push(g.seaAward);
   if(g.seaCanMove)notes.push(g.seaFlexible?'自由移動　残り'+g.seaFree+'回':'次の地点は全ルートへ移動可能');
   if(g.seaOath!=null)notes.push('次戦　'+oaths[g.seaOath]+'の誓い');
   return notes.length?'<div class="seaMapNote">'+notes.join('　／　')+'</div>':'';
 }
 return {room,card,emblem,hint,rope,hud,detail,question,stamp,mapNote};
})();

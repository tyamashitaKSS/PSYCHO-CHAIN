'use strict';
const railwayEventScenes=[
  ['最後尾の速達便','最後尾で車掌の鞄を受け取った。黄信号の間なら手を伸ばすだけで配達料が届く。奥に積まれた荷物を引き出すには、急ブレーキを覚悟しなくては。'],
  ['二段重の駅弁','竹の皮をほどくと、湯気の向こうにもう一つの蓋が見えた。下の段には「次の停車駅でお召し上がりください」とある。'],
  ['片道切符の改札','車両の継ぎ目に改札が立っている。「切符を一枚」差し出した切符を押し戻し、改札はあなたのデッキに鋏を向けた。'],
  ['向かいの空席','誰もいない向かいの席。窓に映ったあなたが、逆向きの切符を差し出す。こちらが刃を出すと盾を、盾を出すと刃を見せてくる。'],
  ['検印だらけの定期券','落ちていた定期券には、びっしりと検印が並んでいた。同じ印が三つ続くたび、紙の端に小さな窓が開く。'],
  ['真夜中の寝台券','時計が十二時を打ち、車内の灯りが一つずつ消えていく。枕元のマイクだけが、最後の消灯放送を待っている。'],
  ['窓越しの物々交換','隣の線路を同じ速さで走る列車。白衣の薬師が窓枠に薬瓶を二本並べ、こちらに向かって指を一本立てた。'],
  ['無人駅の保管箱','ホームに置き去りの保管箱が、窓のすぐそばまで滑ってきた。「お受け取りですか。それとも危険区域まで転送なさいますか」'],
  ['深夜の転轍係','転轍係が眠り込んでいる。貨車の車輪がレールを刻む音が、もうそこまで迫ってきた。'],
  ['切符の欠けた角','「半券をお持ちの方、切り口を合わせてください」真鍮のトレーに、よく似た四枚の切符が滑り出てきた。'],
  ['天秤貨車','左右二両の貨車が宙に浮いている。「重さが釣り合えば出発できます。積み残しは次の便へどうぞ」'],
  ['硝子の引越便','「割れ物注意」の赤い札。荷主は三つの箱を前に、バールを持った影を指さしている。'],
  ['静粛車両','乗客はみな息を潜めている。耳の大きな巡回員が、カードの擦れる音を一つずつ手帳に記していた。'],
  ['金庫を背負う逃亡者','手配書の男が通路を駆け抜けた。背中の金庫には120 G。追いつけなければ、次の駅で飛び降りるつもりだ。'],
  ['走る車窓','白フードの男が、列車と同じ速さで窓の外を歩いている。窓を開けると、風の音がぴたりとやんだ。「君はこのまま、どこまで行くつもりだい？」']
 ];
// The event deck uses a separate seed. A potion roll or a different hero in
// another seat must never change which carriage the party visits next.
function createRailwayEvents({cards,relics,railKit,seededOrder,pharmacy,steamKit}){
 const scenes=railwayEventScenes;
 const prizes={
  stamp:['速達印','各戦闘で初めて山札から選んで手札に加えたカードは、そのターンだけコスト−1。通常のドローは対象外。'],
  bento:['二段重','今すぐHPを8回復。次の戦闘に勝利すると、さらに8回復して消える。'],
  stub:['抜き取った切符片','次に店でカードを削除すると基本コスト1につき20 Gが戻る。最大60 G。精算後に消える。'],
  pass:['検印だらけの定期券','各戦闘で初めて同じ種類のカードを3枚連続で使うと1枚引く。ターンをまたいで数える。'],
  lamp:['寝台の読書灯','各戦闘で初めてカードを使わずにターンを終えると、次のターンに追加で3枚引き、エネルギー＋1。'],
  rack:['窓枠の薬瓶立て','各戦闘で初めて薬瓶を使うと、その戦闘で次に使うスキルのコスト−1。Xは対象外。'],
  receipt:['無人駅の預かり証','次の強敵かボスに勝利すると110 Gを受け取って消える。イベント専用戦闘は対象外。'],
  match:['ぴたりと合う半券','各戦闘で初めて敵の1ヒットのダメージとブロックがぴったり一致して相殺すると、次のターンにエネルギー＋1、追加で2枚引く。'],
  pin:['連結ピン','3ターンごとに、直前の2ターンで使ったカードが同数かつ1枚以上なら12ブロック。'],
  blanket:['梱包用の毛布','各戦闘で初めて1ヒットで10以上のHPを失うとき、失う量を6減らす。'],
  scissors:['消音鋏','各戦闘の1ターン目に使ったカードが3枚以下なら、2ターン目に追加で1枚引く。'],
  purse:['逃亡者の小銭入れ','各戦闘で初めて自分が敵を倒したときにゴールドを得る。1ターン目は30 G、以降1ターンごとに−5 G。最低5 G。']
 };
 const rid=k=>'rail_'+k;
 for(const [k,[name,desc]] of Object.entries(prizes)){
   const id=rid(k);
   relics[id]={id,name,desc,source:'暴走鉄道',rarity:'rare',railArt:k};
 }
 // Like the first-city rewards, these are addressable by ID but never
 // enumerated by the normal offer, random generation or shop pools.
 const cardIds=[];
 function pair(key,name,type,cost,description,opts={}){
   cardIds.push(key);
   for(const up of [0,1]){
     const id=key+(up?'+':''),target=type==='攻撃'||!!opts.target;
     const c={id,name:name+(up?'＋':''),type,rarity:'rare',cost:cost[up],desc:description(up),
       owner:'shared',art:0,artIndex:0,target,targetMode:target?'single':'self',tune:{cost:cost[up]},railCard:key,
       ...(up?{base:key}:{upgrade:key+'+'}),...opts};
     Object.defineProperty(cards,id,{value:c,configurable:true,writable:true,enumerable:false});
   }
 }
 pair('railParcel','宛先指定','攻撃',[1,1],up=>'敵1体に6ダメージ。その敵の次の行動直前に荷物で'+(up?17:12)+'ダメージ。先に倒れたら左端の敵に転送。');
 pair('railGate','片道改札','スキル',[1,0],()=>'手札1枚を廃棄。残りの同名カードは戦闘中コスト−1。Xは対象外。廃棄。',{pick:'railGate',exile:true});
 pair('railSeat','向かい合わせ','スキル',[1,1],up=>'自分と敵1体のブロックをそれぞれ最大'+(up?18:12)+'ずつ交換。その後5ブロック。',{target:true});
 pair('railLights','消灯放送','パワー',[1,1],up=>'毎ターン終了時、手札に残した攻撃1枚につき'+(up?4:3)+'ブロック。最大3枚まで。');
 pair('railBell','発車ベル','スキル',[1,0],()=>'山札と捨て札の一番上を見て、片方を手札に加え、もう片方を山札の底へ。1枚だけならその札を得る。廃棄。',{pick:'railBell',exile:true});
 pair('railGlass','天地無用','スキル',[1,1],up=>(up?16:12)+'ブロック。次の自分のターン開始時に手札に戻る。それまでにHPを失うと割れて廃棄。');

 const encounters=Object.fromEntries(Object.entries(railKit.eventFoes).map(([n,foe])=>[n,foe.key]));
 const contents={vial:'薬瓶1本',gold:'60 G',upgrade:'カード1枚強化'};
 const winnings=[0,25,60,105];
 const destinations={depot:'整備庫',clinic:'医務室',yard:'側線'};
 const receipt=(g,k)=>{if(!g.owns(rid(k)))g.relics.push(rid(k));return '《'+prizes[k][0]+'》を獲得'};
 const heal=(g,n)=>{const plus=Math.min(g.max-g.hp,n);g.hp+=plus;return 'HP ＋'+plus};
 const cardText=id=>{const c=cards[id];return '《'+c.name+'》 '+c.type+'・'+c.cost+'　'+c.desc};
 const itemText=k=>'《'+prizes[k][0]+'》 '+prizes[k][1];
 const eligible=(g,mode,i)=>{
   const id=g.deck[i],c=cards[id];
   if(!c||id==='ascentCurse')return false;
   if(mode==='remove')return g.deck.length>5;
   if(mode==='skill'||mode==='attack')return c.type===(mode==='skill'?'攻撃':'スキル');
   return !!c.upgrade&&(mode!=='punch'||g.gold>=45);
 };
 function route(s){
   const [first,left,right]=s.levers;
   return s.ends[first?2+right:left];
 }
 function load(s){
   const totals=[0,0,0];
   s.cargo.forEach((weight,i)=>totals[s.sides[i]]+=weight);
   const [spare,left,right]=totals,total=left===right?left+right:0;
   return {spare,left,right,total,fare:total*4};
 }
 function tickets(g,s){
   // A cut is stored once, as a row of notches. Keep the other choices
   // one or two notches away so all four are distinct and equally sized.
   const n=5+s.round,order=g.randomOrder;
   s.edge=Array.from({length:n},()=>order.random()<.5?0:1);
   const swaps=order(Array.from({length:n},(_,i)=>i)).slice(0,3);
   s.corners=order([-1,...swaps]).map(j=>s.edge.map((v,i)=>i===j?1-v:v));
 }
 function start(g,n){
   if(n==null){
     const seen=g.railSeen??=[];
     const all=Array.from({length:14},(_,i)=>i+1);
     const order=seededOrder({state:(g.seed^0x7a11e57)>>>0});
     n=order(all).find(i=>!seen.includes(i));
     if(!n){g.finishRoom('すべての車両を見て回った');return true}
     seen.push(n);
   }
   if(!Number.isInteger(n)||!scenes[n-1])return false;
   const [title,story]=scenes[n-1];
   if(n===15){
     g.railWindow=true;
     g.cityStart(12);
     Object.assign(g.city,{title,story,railWindow:true});
     return true;
   }
   g.phase='event';
   const s=g.railEvent={n,title,step:'main'};
   if(n===1)s.offers=[g.offerCard('railParcel'),...g.pickCards(['uncommon','rare'])];
   if(n===4){
     const pool=['uncommon','rare','common'].flatMap(k=>g.hero.tiers[k]||[]);
     s.skill=g.offerCard('railSeat');
     s.attack=g.offerCard(g.randomOrder(pool.filter(id=>cards[id].type==='攻撃'))[0]||'s1cut');
   }
   if(n===7){
     const held=g.vials?.slots.filter(Boolean)||[];
     const options=g.randomOrder(pharmacy.poolFor(g).filter(v=>!v.owner&&!held.includes(v.id)));
     s.bottles=options.slice(0,3).map(v=>v.id);
   }
   if(n===9){
     s.levers=[0,0,0];s.changes=0;
     s.ends=['yard',...g.randomOrder(['clinic','depot','yard'])];
   }
   if(n===10){s.round=0;tickets(g,s)}
   if(n===11){
     // Each manifest admits a full balance or a balance with one spare.
     const [target,...weights]=g.randomOrder([[20,1,2,3,4,5,6],[22,1,2,3,4,5,7],[24,2,3,4,5,6,7],[26,1,3,4,5,6,7]])[0];
     s.cargo=g.randomOrder(weights);s.sides=weights.map(()=>0);s.target=target;
   }
   menu(g);return true;
 }
 function menu(g){
   const s=g.railEvent,{n,step}=s;
   g.choices=[];s.story=scenes[n-1][1];
   const add=(op,label,desc='',data=null,opts={})=>g.choices.push({op,label,desc,data,...opts});
   const gold=(label,amount)=>add('gold',label,amount?amount+' G獲得':'そのまま先へ進む',amount);
   const item=(label,k,prefix='',opts={})=>add('item',label,prefix+itemText(k),k,{relic:rid(k),...opts});
   const card=(label,id,prefix='',opts={})=>add('card',label,prefix+cardText(id),id,{card:id,...opts});
   const pick=(mode,label,desc,opts={})=>add('pick',label,desc,mode,{locked:!g.deck.some((_,i)=>eligible(g,mode,i)),...opts});
   if(step==='deck'){
     const mode=s.mode;
     if(mode==='skill')s.story='《'+cards[s.skill].name+'》と交換する攻撃を1枚選ぶ。';
     else if(mode==='attack')s.story='《'+cards[s.attack].name+'》と交換するスキルを1枚選ぶ。';
     else if(mode==='remove')s.story='永久に削除する1枚を選ぶ。';
     else s.story=mode==='punch'?'45 Gで強化するカードを1枚選ぶ。':'強化するカードを1枚選ぶ。';
     g.deck.forEach((id,i)=>{
       if(!eligible(g,mode,i))return;
       const result=mode==='remove'?null:s[mode]||cards[id].upgrade;
       add('apply',cards[id].name,result?'→ '+cardText(result):'削除　'+cards[id].desc,i,{card:result||id});
     });
     add('back','戻る','決定前の選択肢に戻る');return;
   }
   switch(n){
   case 1:{
     gold('黄信号で降りる',40);
     const cost={hp:-6},prefix='HP−6 ／ 40 G獲得　';
     for(const id of s.offers)card('赤まで残る・'+cards[id].name,id,prefix,cost);
     item('赤まで残る・印を押す','stamp',prefix,cost);break;
   }
   case 2:
     add('heal','今、食べ切る','HPを14回復',14);
     item('下の段を包む','bento');break;
   case 3:
     pick('remove','カードを切符にする','無料で1枚を永久に削除。デッキには5枚以上必要');
     pick('punch','鋏を入れてもらう','45 Gでカード1枚を強化');
     item('切符片を拾う','stub','無料　');
     card('片道券を買う',g.offerCard('railGate'),'45 G　',{locked:g.gold<45});break;
   case 4:
     pick('skill','攻撃を1枚渡す',cardText(s.skill),{card:s.skill});
     pick('attack','スキルを1枚渡す',cardText(s.attack),{card:s.attack});
     gold('席を立つ',20);break;
   case 5:gold('払い戻す',60);item('定期券を持ち歩く','pass');break;
   case 6:
     add('sleep','眠る','最大HPと現在HP＋5。次の戦闘の初手−1枚');
     add('watch','起きて見張る','次の戦闘を12ブロックで開始');
     item('灯りを持ち出す','lamp');card('放送を引き受ける',g.offerCard('railLights'));break;

   case 7:{
     const slots=g.vials?.slots||[],full=slots.length>0&&!slots.includes(null);
     const [a,b,c]=s.bottles,info=id=>'《'+pharmacy.book[id].name+'》'+pharmacy.book[id].desc;
     if(full)s.story+='　2本交換と購入には空きが1枠必要。薬瓶欄で枠を空けられる。';
     if(!slots.some(Boolean))s.story+='　薬瓶を1本渡すと、提示された2本か《窓枠の薬瓶立て》と交換できる。';
     for(const [i,id] of slots.entries())if(id){
       const name=pharmacy.book[id].name;
       add('barter',name+'を2本と交換',info(a)+' ／ '+info(b),i,{locked:full});
       add('rack',name+'を瓶立てと交換',itemText('rack'),i,{relic:rid('rack')});
     }
     add('buy','薬瓶を1本買う','25 G　'+info(c),c,{locked:g.gold<25||full});
     gold('見送る',0);break;
   }
   case 8:gold('今すぐ開ける',55);item('先の駅へ転送する','receipt');break;
   case 9:
     if(step==='depot'){
       s.story='貨車が整備庫に滑り込んだ。工具箱の隣に、まだ鳴ったことのないベルが置いてある。';
       pick('forge','整備を頼む','無料で1枚を強化');card('ベルを持ち帰る',g.offerCard('railBell'));break;
     }
     ['入口','上段','下段'].forEach((v,i)=>add('lever',v+'を切り替える',s.levers[i]?'下 → 上':'上 → 下',i,{locked:s.changes>=2}));
     add('dispatch',destinations[route(s)]+'へ発車',({depot:'1枚強化 または '+cardText(g.offerCard('railBell')),clinic:'HPを18回復',yard:'25 G獲得'})[route(s)]);break;
   case 10:
     if(s.round===3){
       s.story='三組の切り口がぴたりと合った。「お見事。賞金か、最後の半券か、お好きな方をどうぞ」';
       gold('賞金を受け取る',winnings[3]);item('半券を持ち帰る','match');break;
     }
     s.corners.forEach((v,i)=>add('join','半券 '+(i+1),'切り口を合わせる',i));
     gold('ここで降りる',winnings[s.round]);break;
   case 11:{
     const {total,fare}=load(s);
     s.cargo.forEach((w,i)=>add('load',w+' t',['左に積む','右へ移す','降ろす'][s.sides[i]],i));
     gold(fare?'運賃を受け取る':'運賃なしで降りる',fare);
     item('ピンと交換する','pin','合計'+s.target+' t 以上　',{locked:total<s.target});break;
   }
   case 12:
     if(step==='unpack'){
       s.story=s.boxes.length?'無事な箱は「'+s.boxes.map(k=>contents[k]).join('」「')+'」。交換は1箱だけ。ほかの箱の中身はそのまま受け取れる。':'箱はすべて砕けてしまった。';
       add('keep',s.boxes.length?'すべて受け取る':'車両を離れる',s.boxes.map(k=>contents[k]).join(' ／ '));
       for(const k of s.boxes){
         const id=g.offerCard('railGlass');
         add('swapBox',contents[k]+'をカードと交換',cardText(id),k,{card:id});
         if(s.boxes.length>=2)add('swapBox',contents[k]+'を毛布と交換',itemText('blanket'),k,{relic:rid('blanket')});
       }
       break;
     }
     add('fight','荷物を守る','無事な箱をすべて獲得。うち1箱だけ限定報酬と交換可能。');
     gold('荷下ろしを手伝う',30);break;
   case 13:
     add('fight','音を立てて進む','巡回員を倒して《消音鋏》を得る');
     gold('静かに車両を移る',0);break;
   case 14:
     if(step==='loot'){
       s.story='逃亡者を捕まえた。残金'+s.money+' Gに加えて、異常物品を一つ選ぶ。';
       item('小銭入れをもらう','purse');
       add('random','金庫を探る','ランダムな異常物品1個',null,{locked:!s.random});break;
     }
     add('fight','逃亡者を追う','残金と異常物品1個。逃げられたら10 Gのみ。');
     gold('手配書を返す',40);break;
   }
   if(step==='main'&&encounters[n]){
     const foe=railKit.eventFoes[n];
     s.enemy=foe.name+'　HP '+railKit.health(g,foe.hp);
     s.danger=railKit.eventRule(foe,g)+' '+foe.tip;
     s.rewards=n===12?['1箱以上で '+cardText(g.offerCard('railGlass')),'2箱以上で '+itemText('blanket')]:
       n===13?[itemText('scissors')]:[itemText('purse')+' またはランダムな異常物品1個'];
   }
 }

 function done(g,note){
   const payout=g.railEvent.payout;
   delete g.railEvent;g.choices=[];g.finishRoom(payout?payout+' ／ '+note:note);return true;
 }
 function respond(g,i){
   const s=g.railEvent,c=g.choices?.[i];
   if(g.phase!=='event'||!s||s.vote!=null||!Number.isInteger(i)||!g.allowed(c))return false;
   const {n}=s,d=c.data;
   const next=step=>{s.step=step;menu(g);return true};
   const cash=(amount,note='')=>{g.gold+=amount;return done(g,note+(amount?'＋'+amount+' G':note?'':'車両を移った'))};
   if(n===1&&c.op!=='gold'){
     if(g.hp<=6)return false;
     g.hp-=6;g.gold+=40;
   }
   const prefix=n===1?'HP−6 ／ ＋40 G ／ ':'';
   switch(c.op){
   case 'gold':return cash(d);
   case 'heal':return done(g,heal(g,d));
   case 'item':return done(g,(n===14?'＋'+s.money+' G ／ ':prefix)+receipt(g,d)+(d==='bento'?' ／ '+heal(g,8):''));
   case 'card':
     if(n===3){if(g.gold<45)return false;g.gold-=45}
     g.deck.push(d);return done(g,prefix+'《'+cards[d].name+'》を獲得');
   case 'pick':
     s.mode=d;s.back=s.step;return next('deck');
   case 'back':return next(s.back);
   case 'apply':{
     if(!eligible(g,s.mode,d))return false;
     const id=g.deck[d];
     if(s.mode==='remove'){
       if(g.priority===d)delete g.priority;else if(g.priority>d)g.priority--;
       g.deck.splice(d,1);return done(g,'《'+cards[id].name+'》を削除');
     }
     if(s.mode==='punch')g.gold-=45;
     g.deck[d]=s[s.mode]||cards[id].upgrade;
     if(s.mode==='box'){s.upgraded=g.deck[d];return unpack(g,s.exchange)}
     return done(g,'《'+cards[id].name+'》 → 《'+cards[g.deck[d]].name+'》');
   }
   case 'sleep':
     g.max+=5;g.hp+=5;g.railSleep=true;return done(g,'最大HP・現在HP＋5 ／ 次の初手−1枚');
   case 'watch':
     g.railWatch=true;return done(g,'次の戦闘開始時に12ブロック');
   case 'rack':case 'barter':case 'buy':{
     if(!g.vials)g.enableVials();
     const slots=g.vials.slots,free=slots.indexOf(null);
     if(c.op==='buy'){
       if(free<0||g.gold<25)return false;
       g.gold-=25;slots[free]=d;
     }else{
       if(!slots[d]||c.op==='barter'&&free<0)return false;
       slots[d]=c.op==='rack'?null:s.bottles[0];
       if(c.op==='barter')slots[free]=s.bottles[1];
     }
     g.vials.serial++;
     return done(g,c.op==='rack'?receipt(g,'rack'):c.op==='buy'?pharmacy.book[d].name+'を購入':'薬瓶を2本受け取った');
   }
   case 'lever':
     s.levers[d]^=1;s.changes++;return next('main');
   case 'dispatch':
     if(route(s)==='depot')return next('depot');
     return route(s)==='clinic'?done(g,'医務室 ／ '+heal(g,18)):cash(25,'側線 ／ ');
   case 'join':
     if(!s.corners[d].every((v,j)=>v===s.edge[j]))return cash(winnings[Math.max(0,s.round-1)],s.round>=2?'不正解。直前の1問分を失った。':'不正解。賞金 0 G');
     if(++s.round<3)tickets(g,s);
     return next('main');
   case 'load':
     s.sides[d]=(s.sides[d]+1)%3;return next('main');
   case 'fight':
     s.fighting=true;s.step='fight';g.choices=[];g.start(encounters[n]);return true;
   case 'random':
     if(!s.random||!g.acquire(s.random))return false;
     return done(g,'＋'+s.money+' G ／ 《'+relics[s.random].name+'》を獲得');
   case 'keep':case 'swapBox':{
     const keep=s.boxes.filter(k=>k!==d);
     if(keep.includes('upgrade')&&g.deck.some((_,j)=>eligible(g,'box',j))){
       // Decide which card before granting *anything*. Back/cancel and save
       // restoration must not duplicate the rest of the shipment.
       s.exchange=c;s.back='unpack';s.mode='box';return next('deck');
     }
     return unpack(g,c);
   }
   default:return false;
   }
 }
 function unpack(g,c){
   const parts=[],s=g.railEvent;
   for(const k of s.boxes){
     if(c.data===k){
       if(c.relic)parts.push(receipt(g,'blanket'));
       else{g.deck.push(c.card);parts.push('《'+cards[c.card].name+'》を獲得')}
     }else if(k==='gold'){g.gold+=60;parts.push('＋60 G')}
     else if(k==='vial'){
       if(!g.vials)g.enableVials();
       g.vialLoot(1);parts.push('薬瓶1本');
     }else parts.push(s.upgraded?'《'+cards[s.upgraded].name+'》に強化':'強化できる札なし');
   }
   return done(g,parts.join(' ／ ')||'無事な箱はなかった');
 }
 function won(g){
   const s=g.railEvent,e=g.enemies[0];
   g.clearPowers();g.phase='event';delete s.fighting;
   if(e.escaped){g.gold+=10;return done(g,'逃走された。落とした10 Gを拾った')}
   g.victories++;
   if(g.railPayout)s.payout=g.railPayout;
   if(s.n===13)return done(g,receipt(g,'scissors'));
   if(s.n===12){s.boxes=e.boxes.slice();s.step='unpack'}
   if(s.n===14){
     s.money=e.money;g.gold+=s.money;
     s.random=g.availableRelics()[0];s.step='loot';
   }
   menu(g);return true;
 }

 // Combat rewards are instance data. Never rewrite shared card definitions,
 // especially for the next copy of a card selected from the draw pile.
 function begin(g,opening){
   const b=g.railBattle;
   if(!b)return 0;
   let draw=0;
   if(opening){
     if(g.railWatch){g.gainBlock(12,false);delete g.railWatch}
     if(g.railSleep){draw--;delete g.railSleep}
   }
   if(g.turn===2&&g.owns('rail_scissors')&&b.last<=3)draw++;
   if(g.turn%3===0&&g.owns('rail_pin')&&b.last>0&&b.last===b.prior){
     g.gainBlock(12,false);g.events.push([-1,'連結ピン ＋12','shield']);
   }
   if(b.matchDue){draw+=2;g.energy++;delete b.matchDue}
   if(b.lampDue){draw+=3;g.energy++;delete b.lampDue}
   return draw;
 }
 function returnGlass(g){
   const b=g.railBattle;
   if(!b?.glass)return;
   const hand=b.glass;delete b.glass;
   for(const id of hand)g.give(id);
 }
 function used(g,c){
   if(g.foe.railEvent===13&&railKit.signal(g)!==2)g.railNoise=(g.railNoise||0)+1;
   const b=g.railBattle;
   if(!b)return;
   if(b.rack&&c.type==='スキル'&&!c.xCost)b.rack=false;
   if(!b.pass&&g.owns('rail_pass')){
     b.streak=b.type===c.type?b.streak+1:1;b.type=c.type;
     if(b.streak>=3){b.pass=true;g.events.push([-1,prizes.pass[0],'strength']);g.take(1)}
   }
 }
 function end(g){
   const b=g.railBattle;
   if(!b)return;
   b.prior=b.last;b.last=g.played;
   if(!b.lamp&&!b.last&&g.owns('rail_lamp')){
     b.lamp=b.lampDue=true;g.events.push([-1,'読書灯・次に3枚とエネルギー＋1','strength']);
   }
   const lights=g.activePowers.reduce((sum,id)=>{
     const c=cards[id];
     return c?.railCard==='railLights'?sum+(c.base?4:3):sum;
   },0);
   if(lights){
     const attacks=g.hand.filter((_,i)=>g.handCard(i)?.type==='攻撃').length;
     if(attacks){g.gainBlock(Math.min(3,attacks)*lights,false);g.pulse('railLights')}
   }
 }
 function selected(g,slot){
   const b=g.railBattle;
   if(b&&b.stamp==null&&g.handKeys[slot]!=null&&g.owns('rail_stamp')){
     b.stamp=g.handKeys[slot];b.stampTurn=g.turn;
     g.events.push([-1,'速達印・'+cards[g.hand[slot]].name+' −1','strength']);
   }
 }
 function vial(g){
   const b=g.railBattle;
   if(b&&b.rack==null&&g.owns('rail_rack')){
     b.rack=true;g.events.push([-1,'薬瓶立て・次のスキル −1','strength']);
   }
 }
 function title(c){
   return (cards[c.raw]||c).name.replace(/＋$/,'');
 }
 function discount(g,c,key){
   const b=g.railBattle;
   if(!b||!c||c.xCost)return 0;
   return (b.gates?.[title(c)]||0)+Number(!!b.rack&&c.type==='スキル')+
     Number(b.stampTurn===g.turn&&key!=null&&b.stamp===key);
 }
 function exact(g,attack){
   const b=g.railBattle;
   if(b&&!b.match&&attack>0&&attack===g.block&&g.owns('rail_match')){
     b.match=b.matchDue=true;g.events.push([-1,'半券が合った・次に2枚とエネルギー＋1','shield']);
   }
 }
 function incoming(g,n){
   const b=g.railBattle;
   if(b&&!b.blanket&&Math.min(g.hp,n)>=10&&g.owns('rail_blanket')){
     b.blanket=true;g.events.push([-1,'梱包用の毛布 −6','shield']);return n-6;
   }
   return n;
 }
 function breakGlass(g){
   const b=g.railBattle;
   if(!b?.glass)return;
   const hand=b.glass;delete b.glass;
   for(const id of hand)g.exhaust(id);
   g.events.push([-1,'天地無用・破損','down']);
 }
 function kill(g){
   if(!g.railPurse&&g.owns('rail_purse')){
     g.railPurse=true;
     const payout=Math.max(5,30-5*Math.max(0,g.turn-1));
     g.gold+=payout;g.events.push([-1,'小銭入れ ＋'+payout+' G','strength']);
   }
 }
 function consume(g,k){
   const slot=g.relics.indexOf(rid(k));
   if(slot<0)return false;
   g.relics.splice(slot,1);return true;
 }
 function victory(g){
   const notes=[];
   if(consume(g,'bento'))notes.push('二段重 '+heal(g,8));
   if(!g.railEvent?.fighting&&!g.city?.fighting&&!g.sea?.fighting&&!g.zen?.fighting&&!g.zenShadow&&
     !g.foe.rematch&&(g.elite||g.foe.kind==='boss')&&consume(g,'receipt')){
     g.gold+=110;notes.push('預かり証 ＋110 G');
   }
   if(notes.length)g.railPayout=notes.join(' ／ ');
 }
 function refund(g,id){
   if(!consume(g,'stub'))return;
   const c=cards[cards[id].raw]||cards[id],n=c.xCost?0:Math.max(0,Math.min(60,(Number(c.cost)||0)*20));
   g.gold+=n;g.note+=' ／ 抜き取った切符片 ＋'+n+' G';
 }

 function choice(g,i,kind){
   if(kind==='railGate')return {kind,source:'hand',slots:g.exhaustSlots().filter(j=>j!==i),min:1,max:1};
   const refs=[];
   if(g.draw.length)refs.push('draw');
   // Generated steam tokens cannot leave the discard pile as playable cards.
   if(g.discard.length&&!steamKit.generated(g.discard.at(-1)))refs.push('discard');
   const faces=refs.map(k=>g[k].at(-1));
   return {kind,source:'draw',refs,faces,slots:refs.map((_,i)=>i),min:Math.min(1,refs.length),max:1};
 }
 function apply(g,q,indices,played){
   if(q.kind==='railGate'){
     const j=indices[0]-(indices[0]>played?1:0);
     const c=cards[g.hand[j]],name=title(c);
     if(!c.xCost){
       const gates=g.railBattle.gates??={};
       gates[name]=(gates[name]||0)+1;
     }
     g.applyChoice({kind:'scrap',source:'hand'},indices,played);
     return;
   }
   const source=q.refs[indices[0]];
   if(!source)return;
   const other=source==='draw'?'discard':'draw';
   if(q.refs.length===2){
     const index=g[other].length-1;
     if(g.steam)steamKit.bottom(g,other,index);
     if(other==='draw')g.prepared.pop();
     const copy=other==='draw'&&g.radio?.drawSlot===index;
     if(g.radio?.drawSlot!=null)g.radio.drawSlot=copy?0:g.radio.drawSlot+1;
     g.draw.unshift(g[other].pop());
   }
   g.applyChoice({kind:'railFetch',source},[g[source].length-1],Infinity);
 }
 function action(g,c,e){
   switch(c.railCard){
   case 'railParcel':
     g.hurt(e,6);
     e.railAddress=true;
     (g.railBattle.parcels??=[]).push({slot:e.hp?e.i:-1,damage:c.base?17:12});break;
   case 'railSeat':{
     const cap=c.base?18:12,delta=Math.min(e.block,cap)-Math.min(g.block,cap);
     e.block-=delta;g.block+=delta;
     g.events.push([e.i,'ブロック交換','shield']);g.gainBlock(5);break;
   }
   case 'railGlass':g.gainBlock(c.base?16:12);break;
   }
 }
 function destination(g,parcel){
   const e=g.enemies[parcel.slot];
   return e?.hp&&e.railAddress?e:g.enemies.find(x=>x.hp);
 }
 function deliver(g,e){
   const b=g.railBattle;
   if(!b?.parcels?.length)return;
   b.parcels=b.parcels.filter(parcel=>{
     if(!e.hp||destination(g,parcel)!==e)return true;
     g.events.push([e.i,'荷物が到着','strength']);
     g.hurt(e,parcel.damage,false,'scheduled');
     return false;
   });
 }
 return {scenes,prizes,cardIds,encounters,contents,winnings,destinations,route,load,
   start,menu,respond,won,begin,used,end,selected,vial,discount,exact,incoming,breakGlass,returnGlass,
   kill,victory,refund,choice,apply,action,destination,deliver};
}
if(typeof module!=='undefined')module.exports=createRailwayEvents;

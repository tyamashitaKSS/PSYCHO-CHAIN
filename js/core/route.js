'use strict';
const relicCatalog=typeof module!=='undefined'?require('./relics.js'):relics;
const enemyCatalog=typeof module!=='undefined'?require('./enemies.js').encounters:encounters;
// Layout uses alternating forks and merges. Each lane has a way in and a way out.
const routeTypes={
 fight:['通常戦闘','sword','#bfc7ff','カード3択と 35 G'],
 elite:['強敵','elite','#ff8385','異常物品・レアを含む3択・75 G'],
 rest:['休憩所','rest','#6cf6cf','HP回復・最大HP強化・カード強化'],
 shop:['ショップ','shop','#ffd077','異常物品・カード購入・削除'],
 event:['イベント','event','#dc9bff','街で起こる異変に対処'],
 boss:['ボス','boss','#ff4c86','都市中枢を支配する異能を撃破']
};
const incidents=[
 ['残留思念','崩壊した研究施設の奥に、淡く輝く結晶が浮かんでいる。触れると、知らない誰かの戦闘の記憶が流れ込んできた。さらに深く同調すれば、その力を自分のものにできそうだ。',3,
  ['記憶を読み取る','無料 ／ 共通アンコモン',{tier:'sharedUncommon'}],
  ['深く同調する','HP −10 ／ 共通レア',{hp:-10,tier:'sharedRare'}],
  ['その場を離れる','何も受け取らない',{}]],
 ['終電の向こう側','無人のホームに電車が滑り込む。開いた扉の先で、もう一人の自分が手を振っている。',2,
  ['車両へ踏み込む','HP −7 ／ レアを獲得',{hp:-7,tier:'rare'}],['忘れ物を探す','45 G 獲得',{gold:45}]],
 ['無人の救護所','停電した診療所で保冷庫だけが動いている。青い薬剤には「臨床試験中」のラベルが貼られていた。',3,
  ['応急手当をする','HP 18 回復',{hp:18}],['青い薬剤を使う','最大HPと現在HPが 6 増加',{max:6}]],
 ['路地裏の取引','閉まったシャッターの隙間から、古いカードを握った手が伸びてきた。',1,
  ['カードを引き取る','25 G 消費 ／ アンコモンを獲得',{gold:-25,tier:'uncommon'}],['情報を売る','55 G 獲得',{gold:55}]],
 ['宵闇の避難所','避難民たちが夜の見張りを探している。代わりに休める場所を貸してもらえそうだ。',0,
  ['見張りを引き受ける','HP −5 ／ 90 G 獲得',{hp:-5,gold:90}],['仮眠する','HP 12 回復',{hp:12}]],
 ['時を刻まない時計','駅の時計が逆回転を始めた。次の一歩を踏み出す前に、未来の自分と目が合った。',2,
  ['未来を覗く','次の戦闘の初手に2枚追加・エネルギー＋1',{boost:1}],['記憶を持ち帰る','アンコモンを獲得',{tier:'uncommon'}]]
];
const cityPlans=[
 ['fight'],['fight','event','fight'],['fight','fight'],['shop','fight','event'],
 ['elite','fight'],['rest','shop','fight'],['fight','fight'],['elite','event','fight'],
 ['rest','shop'],['fight','elite','fight'],['event','fight'],['shop','elite','rest'],
 ['fight','fight'],['elite','fight','elite'],['rest'],['boss']
];
function generateCity(shuffle,legacyReplay,sector=1){
 const map=[];
 const bags={};
 function drawEncounter(kind,used){
   if(!bags[kind]?.length){
     const ids=enemyCatalog.flatMap((enemy,id)=>enemy.kind===kind&&(enemy.sector||1)===sector?[id]:[]);
     // Two fair draws preserve the RNG position of the original three-boss shuffle.
     if(kind==='boss'&&ids.length===4){
       const pair=shuffle([ids.slice(0,2),ids.slice(2)])[0];
       bags[kind]=shuffle(pair);
     }else bags[kind]=shuffle(ids);
   }
   const bag=bags[kind];
   let i=bag.findIndex(id=>!used.has(id)&&!previous.some(n=>n.stage===id));
   if(i<0)i=bag.findIndex(id=>!used.has(id));
   const [id]=bag.splice(Math.max(0,i),1);
   used.add(id);
   return id;
 }
 let previous=[],events=shuffle(legacyReplay?incidents.slice(1):incidents);
 cityPlans.forEach((types,index)=>{
   const floor=index+1;
   const used=new Set();
   const current=shuffle(types).map((type,lane)=>{
     const stage=floor===1?enemyCatalog.findIndex(e=>(e.sector||1)===sector&&e.kind==='fight'):['fight','elite','boss'].includes(type)?drawEncounter(type,used):null;
     const node={id:map.length,floor,lane,type,stage,next:[],
       y:types.length===1?50:types.length===2?30+lane*40:11+lane*39};
     if(type==='event')node.incident=events.pop();
     map.push(node);
     return node;
   });
   for(const p of previous){
     p.next=current.filter(q=>Math.abs(q.y-p.y)<=40).map(q=>q.id);
   }
   previous=current;
 });
 return map;
}
class CityRoute{
 constructor(shuffle,legacyReplay=false){
   // Replaying pre-expansion runs requires the original number of random draws.
   if(legacyReplay)this.legacyReplay=true;
   this.map=generateCity(shuffle,legacyReplay);this.path=[];this.phase='map';
   this.relics=[];this.relicStock=[];this.drop=null;
   this.randomOrder=shuffle;
   this.gold=55;this.boost=0;this.victories=0;this.elites=0;this.note='';
 }
 enterSector(sector,shuffle){
   this.sector=sector;
   this.map=generateCity(shuffle,false,sector);
   this.path=[];
 }
 get node(){return this.map[this.path.at(-1)]}
 get floor(){return this.node?.floor||0}
 get options(){return this.node?this.node.next:[0]}
 get elite(){return this.node?.type==='elite'}
 get first(){return this.floor===1&&!(this.sector>1)}
 owns(id){return this.relics.includes(id)}
 get dropName(){return relicCatalog[this.drop]?.name}
 get giftRelicName(){return relicCatalog[this.giftRelic]?.name}
 bossRelic(){
   return this.randomOrder(Object.keys(relicCatalog).filter(id=>relicCatalog[id].boss&&!this.owns(id)))[0];
 }
 availableRelics(){
   return this.randomOrder(Object.values(relicCatalog)
     .filter(r=>!r.boss&&(!r.owner||r.owner===this.key)&&!this.owns(r.id)).map(r=>r.id));
 }
 acquire(id){
   const r=relicCatalog[id];
   if(!r||this.owns(id)||(r.owner&&r.owner!==this.key))return false;
   this.relics.push(id);
   if(id==='secondHeart'){this.max+=25;this.hp+=25}
   if(id==='kit'){this.max+=10;this.hp+=10}
   return true;
 }
 buyRelic(id){
   if(this.phase!=='shop'||!this.relicStock.includes(id))return false;
   const r=relicCatalog[id];
   if(this.gold<r.price||!this.acquire(id))return false;
   this.gold-=r.price;
   this.shopAction='purchase';
   this.note='「'+r.name+'」を入手';
   return true;
 }
 visit(id){
   if(this.phase!=='map'||!this.options.includes(id))return false;
   this.path.push(id);this.note='';
   const {stage,type,incident}=this.node;
   if(type==='rest')this.phase='rest';
   else if(type==='shop'){
     this.phase='shop';this.removed=false;
     this.shopAction='enter';
     this.relicStock=this.availableRelics().slice(0,2);
     const tiers=['common','common','uncommon','uncommon','rare'];
     if(!this.legacyReplay)tiers.push('sharedUncommon','sharedRare');
     this.stock=this.pickCards(tiers).map((id,i)=>({id,price:[35,35,65,65,115,80,140][i],sold:false}));
   }else if(type==='event'){
     this.phase='event';
     this.choices=incident.slice(3).map(([label,desc,change])=>({
       label,desc,...change,card:change.tier?this.pickCards([change.tier])[0]:null
     }));
   }else this.start(stage);
   return true;
 }
 finishRoom(note){
   this.note=note;this.phase='map';
 }
 rest(action){
   if(this.phase!=='rest')return;
   if(action==='sleep'){
     const n=Math.min(this.max-this.hp,Math.ceil(this.max*.35)+(this.owns('rx')?5:0));
     if(!n)return;
     this.hp+=n;this.finishRoom('休息で HP ＋'+n);
   }else if(action==='train'){
     this.hp+=5;this.max+=5;this.finishRoom('最大HP・現在HP ＋5');
   }
 }
 allowed(change){
   return !!change&&this.gold+(change.gold||0)>=0&&this.hp+(change.hp||0)>0;
 }
 respond(i){
   if(this.phase!=='event')return;
   const choice=this.choices[i];
   if(!this.allowed(choice))return;
   const before=this.hp;
   this.max+=choice.max||0;
   this.hp=Math.min(this.max,this.hp+(choice.max||0)+(choice.hp||0));
   this.gold+=choice.gold||0;
   this.boost+=choice.boost||0;
   if(choice.card)this.deck.push(choice.card);
   this.finishRoom(choice.label+'　'+(choice.hp>0?'HP ＋'+(this.hp-before):choice.desc));
 }
 buy(i){
   if(this.phase!=='shop')return;
   const item=this.stock[i];
   if(!item||item.sold||this.gold<item.price)return;
   this.gold-=item.price;item.sold=true;this.deck.push(item.id);
   this.shopAction='purchase';
   this.note='カードをデッキに追加しました';
 }
 remove(i){
   if(this.phase!=='shop'||this.removed||this.gold<60||!this.deck[i]||this.deck.length<=5)return;
   this.gold-=60;this.removed=true;this.deck.splice(i,1);this.note='デッキから1枚削除しました';
   this.shopAction='remove';
 }
 leave(){
   if(this.phase==='shop')this.finishRoom('ショップを出た');
 }
}
if(typeof module!=='undefined')module.exports={CityRoute,cityPlans,routeTypes};

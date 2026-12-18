'use strict';
// Positive values attack, negatives grant block, zero is a setup turn.
// IDs 0–4 retain the original encounter order.
const encounters=[
 {kind:'fight',place:'封鎖交差点',name:'暴走した異能力者',hp:38,trait:'窮地の暴走',
  moves:[[8],[12]],rule:'HPが残り4分の1以下になると、攻撃力が4上がる。',tip:'追い詰めたら一気に倒そう。'},
 {kind:'fight',place:'崩落した商店街',name:'群体型異形',hp:26,pair:true,trait:'群れの怒り',
  moves:[[6],[4,2]],rule:'2体で出現。残り1体になると、各ヒットの威力が2上がる。',tip:'全体攻撃で同時に削ろう。'},
 {kind:'fight',place:'地下駐車場',name:'鉄皮の変異体',hp:65,extra:9,trait:'装甲突進',
  moves:[[-12],[11],[10]],rule:'攻撃時に残ったブロックを最大8まで威力に加算する。',tip:'突進の前にブロックを削ろう。'},
 {kind:'fight',place:'高速道路跡地',name:'加速能力者',hp:78,extra:4,trait:'加速',
  moves:[[4,3],[6,3],[0]],rule:'3ターンごとに攻撃を休み、以降の全ヒットの威力を1上げる。',tip:'脱力や反撃が多段攻撃に有効。'},
 {kind:'boss',place:'都市中枢',name:'重力干渉者',hp:150,finalHP:220,trait:'重力崩壊',
  moves:[[14],[8,2],[-15],[26]],rule:'HPが半分以下になると覚醒。以降の攻撃は各ヒットの威力が3上がる。',tip:'ブロックの次は大技。HPを半分にするタイミングに注意。'},
 {kind:'fight',place:'浸食植物園',name:'再生する角獣',hp:51,trait:'急速再生',
  moves:[[9],[13],[-5]],rule:'そのターンに失ったHPが12未満なら、行動後にHPを6回復する。',tip:'1ターンにHPを12以上削ると再生を阻止。'},
 {kind:'fight',place:'水没した駅',name:'溺れる残響',hp:44,trait:'記憶喪失',
  moves:[[9],[5,2],[13]],rule:'1手目の攻撃でHPを失うと次のドローが2枚減る。3手ごとに繰り返す。',tip:'忘却の一撃はブロックで防げる。'},
 {kind:'fight',place:'監視街区',name:'監視網の亡霊',hp:48,trait:'行動解析',
  moves:[[7],[8],[-8]],rule:'そのターンに使ったカードが3枚を超えると、超過1枚ごとに攻撃力＋3。最大＋12。',tip:'4枚目からは予告を見ながら使おう。'},
 {kind:'fight',place:'時計塔広場',name:'逆行時計',hp:55,trait:'時限崩壊',
  moves:[[7],[-6],[22]],rule:'3手目は大技。大技のターンにHPを12以上削ると威力が16下がる。',tip:'3手目に火力を集中しよう。'},
 {kind:'elite',place:'変電所',name:'赤雷の執行者',hp:105,trait:'通電',
  moves:[[13],[7,2],[0],[21]],rule:'攻撃でHPを失うと次の攻撃が各ヒット＋3。全て防ぐと解除。3手目は攻撃力を1上げる。',tip:'最初の一撃を防げば次の連撃を抑えられる。'},
 {kind:'elite',place:'地下鉄の廃線',name:'追跡する双獣',hp:56,pair:true,trait:'挟撃',
  moves:[[12],[-9]],rule:'2体が交互に攻撃とブロックを行う。残り1体になると毎ターン8ダメージの2連撃に切り替わる。',tip:'ブロック中の個体を先に削っておこう。'},
 {kind:'elite',place:'製鉄所跡',name:'鋼殻の番人',hp:120,extra:8,trait:'溶鉱炉',
  moves:[[-18],[19],[12]],rule:'ブロック直後の攻撃は、ブロックを全て破壊すると威力が12下がる。残っていると威力＋5。',tip:'ブロックを貫通するだけでは装甲は壊れない。'},
 {kind:'elite',place:'環状高架橋',name:'音速の残影',hp:100,trait:'残像連打',
  moves:[[5,3],[4,4],[8,2]],rule:'攻撃ターンにHPを15以上削ると、そのターンの攻撃回数が1回減る。',tip:'先に攻撃してからブロック量を決めよう。'},
 {kind:'elite',place:'真紅の劇場',name:'夜宴の伯爵',hp:108,trait:'吸血',
  moves:[[14],[7,2],[-10],[19]],rule:'攻撃で奪ったHPと同じ量を回復する。1回の行動につき最大12。',tip:'被ダメージを抑えると敵の回復も減る。'},
 {kind:'elite',place:'鏡面回廊',name:'鏡界の魔女',hp:110,trait:'鏡写し',
  moves:[[10],[7],[-13],[8,2]],rule:'2手目は、そのターンに受けた最大の単発HPダメージを威力に加算する。最大＋14。',tip:'鏡写しには小さな連撃を使おう。'},
 {kind:'boss',place:'天頂送信塔',name:'日輪天使アウル',hp:180,finalHP:208,trait:'太陽炉',
  moves:[[-18],[28],[6,3],[14]],rule:'ブロック直後の大技は装甲を破壊すると威力が18下がる。HP半分以下ではブロックが24になり、3手目の連撃が1回増える。',tip:'装甲を壊せる攻撃を大技の直前に使おう。'},
 {kind:'boss',place:'月影の聖域',name:'月蝕女王ルナ',hp:180,finalHP:212,trait:'月の満ち欠け',
  moves:[[11,1,{name:'新月'}],[6,2,{name:'上弦の月'}],[28,1,{name:'満月',startStrength:3}],[-15,1,{name:'下弦の月'}]],
  rule:'新月でHPを失うと次ターンのエネルギー−1。満月の開始時に毎回筋力＋3。そのターンにHPを20以上削ると基礎威力が28から14に下がる。',tip:'新月を防ぎ、満月に攻めよう。筋力は上弦の月の連撃すべてに加算される。'},
 {kind:'boss',place:'崩壊した中央大橋',name:'黒鉄の剣聖・ガイウス',hp:220,finalHP:220,trait:'戦鬼の咆哮',
  moves:[[8,1,{name:'盾撃・鉄壁',guard:16}],[14,1,{name:'牽制斬り',frail:1}],[30,1,{name:'断罪の大剣',heavy:true}],[0,1,{name:'戦鬼の咆哮',strength:3}]],
  rule:'盾撃は攻撃前にブロックを獲得。牽制斬りでHPを失うと次のターンは弱体。咆哮のたびに筋力が3ずつ上昇する。',tip:'牽制斬りを完全に防ぎ、大振りに備えよう。咆哮中は攻めるチャンス。'}
];
function reduced(value){return Math.floor(value*0.75)}
function forecast(g,e){
 const id=g.stage, spec=encounters[id];
 const wounded=e.hp<=e.max/2;
 const solo=spec.pair&&g.enemies.every(other=>other===e||!other.hp);
 const index=(g.turn-1+(id===10?e.i:0))%spec.moves.length;
 let [value,hits=1,move={}]=spec.moves[index];
 let mod=0,notice='',drain=0,delay=0,tax=0,heal=0;
 const threshold=(n)=>Math.max(0,n-e.taken);
 const disrupt=(n,amount)=>{
   const left=threshold(n);
   notice=left?'あと'+left+'で弱化':'弱化成功';
   if(!left)mod-=amount;
 };
 switch(id){
   case 0:if(e.hp*4<=e.max){mod=4;notice='暴走 ＋4'}break;
   case 1:if(solo){mod=2;notice='怒り ＋2'}break;
   case 2:if(value>0&&e.block){mod=Math.min(8,e.block);notice='装甲 ＋'+mod}break;
   case 4:if(wounded){mod=3;notice='覚醒 ＋3'}break;
   case 5:heal=threshold(12)?6:0;notice=heal?'再生阻止まで '+threshold(12):'再生阻止';break;
   case 6:if(!index){delay=2;notice='忘却'}break;
   case 7:if(value>0){mod=Math.min(12,Math.max(0,g.played-3)*3);notice='解析 ＋'+mod}break;
   case 8:if(index===2)disrupt(12,16);break;
   case 9:if(e.charged&&value>0){mod=3;notice='通電 ＋3'}break;
   case 10:if(solo){value=8;hits=2;notice='単独追跡'}break;
   case 11:if(index===1){mod=e.block?5:-12;notice=e.block?'装甲稼働':'装甲破壊'}break;
   case 12:if(!threshold(15))hits--;notice=threshold(15)?'あと'+threshold(15)+'で減速':'減速成功';break;
   case 13:if(value>0){drain=12;notice='吸血'}break;
   case 14:if(index===1){mod=Math.min(14,e.largest);notice='鏡写し ＋'+mod}break;
   case 15:
     if(!index&&wounded)value=-24;
     if(index===1){if(!e.block)mod=-18;notice=e.block?'太陽炉':'炉心破壊'}
     if(index===2&&wounded){hits++;notice='灼熱'}break;
   case 16:
     if(!index){tax=1;notice='被弾で次のエネルギー−1'}
     if(index===2)disrupt(20,14);
     break;
 }
 const base=value+e.str+g.attackBonus+mod;
 const defense=value<0?-value:move.guard||0;
 const guard=e.weak?reduced(defense):defense;
 if(value<0)value=-guard;
 return {value,hits,base,defense,guard,move,strength:!value?(move.strength??1):0,attack:value>0?Math.max(0,e.down?reduced(base):base):0,notice,drain,delay,tax,heal,index};
}
if(typeof module!=='undefined')module.exports={encounters,forecast,reduced};

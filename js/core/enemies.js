'use strict';
// Positive values attack, negatives grant block, zero is a setup turn.
// IDs 0–4 retain the original encounter order.
const encounters=[
 {kind:'fight',place:'封鎖交差点',name:'暴走した異能力者',hp:38,trait:'窮地の暴走',
  moves:[[8],[12]],rule:'HPが残り4分の1以下になると、攻撃力が4上がる。',tip:'追い詰めたら一気に倒そう。'},
 {kind:'fight',place:'崩落した商店街',name:'群体型異形',hp:26,pair:true,trait:'群れの怒り',
  moves:[[6],[4,2]],rule:'残り1体になると、各ヒットの威力が2上がる。',tip:'全体攻撃で同時に削ろう。'},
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
  moves:[[-18],[19],[12]],rule:'ブロック直後の攻撃は、ブロックを全て破壊すると威力が12下がる。残っていると被弾時に火傷2枚。',tip:'ブロックを貫通するだけでは装甲は壊れない。'},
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
// Local index 0–7: regular, 8–13: elite, 14–17: boss.
const tideNames=['干潮','増水','満潮'];
const ocean=[
 ['深淵の捕食者','満潮に連撃。',11,13,7],
 ['漂流する実験体','干潮に受けるダメージが1.5倍。',8,16,18],
 ['電撃クラゲ','満潮中に直接攻撃を受けると2ダメージを返す。',12,-12,13],
 ['腐食ヒルの群れ','増水時に与えたHPダメージを吸収。',9,18,12],
 ['潜水作業兵','干潮時に装甲を修復。',-22,17,15],
 ['水晶甲殻種','満潮時に強固な殻を閉じる。',16,14,-32],
 ['歌う人魚','増水時の被弾で次のドローが2枚減る。',11,10,18],
 ['浮遊機雷','開幕に時限爆弾。満潮時に自爆。',6,9,19],
 ['水門の守護者','満潮を毎周期1ラウンド延長。',-18,16,11],
 ['双頭海蛇','干潮は単発、満潮は多段攻撃。',24,12,8],
 ['失敗作No.09','水位が変わるたび攻撃力＋1。',10,12,14],
 ['深海の歌姫','増水の被弾でドロー減、満潮の被弾でエネルギー減。',20,14,17],
 ['装甲潜航艇','増水時に潜航し、被ダメージ半減。',19,-14,26],
 ['渦潮の魔人','隔周期で増水を飛ばし満潮へ。',13,18,23],
 ['深海母体リヴァイア','干潮に25ダメージで次の満潮の連撃が半減。満潮終了ごとに筋力＋1（最大＋3）。',15,-18,9],
 ['溺没の聖女ネレイス','満潮を延長。延長時の連撃は周期ごとに4→5→6回と増える。',13,17,9],
 ['水葬機関ノーチラス','増水中にHPを22削ると魚雷が半減。失敗すると次の干潮に1ターン霊体化。',16,-15,10],
 ['海淵の王ダゴン','HP半分以下で潮の順序が逆転し、干潮終了ごとに筋力＋1（最大＋3）。',20,12,28]
];
const circuits=[
 ['監視執行機','増幅','本体の攻撃力＋6。'],
 ['白銀の衛兵','防壁','本体へのダメージを35%軽減。'],
 ['医療管理機','修復','本体を毎ターン12回復。'],
 ['狙撃型ドローン','照準','3ターンごとの狙撃に威力＋18。'],
 ['量産型天使','分身','分身が隔ターンに追撃。'],
 ['電磁拘束兵','妨害','2手目に封印。装置破壊で解除。'],
 ['自律砲台','副砲','副砲が毎ターン攻撃。'],
 ['廃棄処理機','燃料','3ターン目に装置を消費して威力＋20。'],
 ['六翼の裁定者','増幅','攻撃力＋6。壊れた装置を一度だけ再建。'],
 ['双極の守護者','増幅 防壁','奇数ターンに攻撃力＋6、偶数に被ダメージ35%軽減。'],
 ['処刑機構・GUILTY','処刑','3ターンごとに処刑装置が15ダメージ。装置破壊で時限爆弾も解除。'],
 ['統制官・ORDER','増幅 修復','2ターンごとに装置の機能を交換。'],
 ['機械聖母・MARIA','修復 副砲','本体を毎ターン12回復し、副砲で追撃。'],
 ['暴走機兵・RAGE','動力 動力','稼働装置1基につき攻撃力＋5。'],
 ['都市統括AI・EDEN','増幅 修復','開幕45ブロック。攻撃力＋6と毎ターン12回復。増幅稼働中は3ターンごとに筋力＋1（最大＋3）。'],
 ['最終執行者・JUSTICE','防壁 副砲','装置が壊れるたびそのターン本体の攻撃力＋9。7ターン目から副砲が6→8。'],
 ['永久機関・INFINITY','修復','開幕1ターンは本体が霊体化。3ターンごとに修復装置を再建。毎ターン攻撃力＋1。'],
 ['創造主・GENESIS','防壁 増幅','HP半分以下でターンを終えると修復と副砲に換装し、次の1ターンは本体が霊体化。']
];
for(const sector of [2,3]){
 const sea=sector===2;
 (sea?ocean:circuits).forEach((row,local)=>{
   const kind=local<8?'fight':local<14?'elite':'boss';
   const hp=kind==='boss'?(sea?[475,345,510,385]:[555,420,550,340])[local-14]:
     (sea?[68,132]:[97,170])[local<8?0:1];
   const power=local<8?12:local<14?16:20;
   const hits=sea?({0:3,8:2,9:3,14:4,15:3,16:4}[local]||1):1;
   const moves=sea?[[row[2]],[row[3],local===17?2:1],[row[4],hits]]:
     [[power],[Math.ceil(power*.55),2],[power+6]];
   const devices=sea?[]:row[1].split(' ');
   encounters.push({sector,local,kind,name:row[0],hp,finalHP:hp,moves,devices,
     place:sea?['水没駅','海底研究棟','深淵水槽'][local<8?0:local<14?1:2]:['浮遊回廊','監視塔','中枢演算室'][local<8?0:local<14?1:2],
     trait:sea?'潮汐・'+['捕食','露出','放電','吸血','修復','硬化','忘却','自爆','閉門','双牙','変異','歌声','潜航','渦潮','発光器','幻影','魚雷','逆流'][local]:'制御・'+row[1],
     rule:sea?row[1]:row[2],tip:sea?row[1]:(kind==='fight'?'本体をすべて倒すと勝利。':'本体撃破で勝利。')+row[2]});
 });
}
function groupSize(fights,roll){
 if(fights<4)return roll<40?1:2;
 return roll<20?1:roll<65?2:roll<90?3:4;
}
function nextTide(g){
 const e=g.enemies[0],i=g.foe.local,t=g.tide;
 if((i===8||i===15)&&t===2&&!g.extended)return 2;
 if(i===13&&t===0&&g.turn%5===1)return 2;
 return (t+(i===17&&e.hp*2<=e.max?2:1))%3;
}
function sectorPlan(g,e,spec){
 const i=spec.local,h=e.device?g.enemies[e.owner??0]:e,sea=spec.sector===2;
 const index=sea?g.tide:(g.turn-1)%3;
 let [value,hits=1]=spec.moves[index],notice='',heal=0,delay=0,tax=0,drain=0;
 if(sea){
   notice=tideNames[index]+' → '+tideNames[nextTide(g)];
   if(i===3&&index===1)drain=99;
   if((i===6||i===11)&&index===1)delay=2;
   if(i===11&&index===2)tax=1;
   if(i===15&&g.extended)hits+=1+(h.extensions||0);
   if(i===16&&index===2&&!g.disrupted)notice+=' ／ 次に霊体化';
   if(i===14||i===16){
     if(index===(i===14?0:1))notice+=' ／ 弱化まで '+Math.max(0,(i===14?25:22)-h.taken);
     if(index===2&&g.disrupted)hits=2;
   }
 }else if(e.device){
   value=({副砲:6,分身:g.turn%2?0:10,処刑:index===2?15:0})[e.device]||0;
   if(i===15&&e.device==='副砲'&&g.turn>=7)value=8;
   hits=1;notice=e.device+(value?' 発射':' 稼働中');
 }else{
   const count=d=>g.enemies.filter(x=>x.hp&&x.device===d&&(x.owner??0)===e.i).length;
   if(count('増幅')&&(i!==9||g.turn%2))value+=6;
   if(count('修復'))heal=12;
   if(count('照準')&&index===2)value+=18;
   if(count('燃料')&&index===2)value+=20;

   value+=5*count('動力');
   if(i===15)value+=9*g.enemies.filter(x=>x.device&&!x.hp&&x.aliveAtStart).length;
   notice=heal?'修復＋12':'本体';
   if(i===10)notice='処刑まで '+(3-index)+'T';
   if(i===9)notice=g.turn%2?'増幅モード':'防壁モード';
   if(i===17&&h.hp*2<=h.max&&!h.changed)notice='次に換装・霊体化';
 }
 const guard=Math.max(0,-value);
 const base=value>0?scaledAttack(e,value+e.str+g.attackBonus):0;
 return {index,value:value<0?-guard:value,base,attack:e.down?reduced(base):base,hits,notice,heal,drain,delay,tax,guard,defense:Math.max(0,-value),strength:0,move:{strength:0}};
}
function finishSectorRound(g,team){
 const {sector,local:i}=g.foe;
 const [head,...devices]=g.enemies;
 // After all end-of-turn damage, update the shared enemy once for the whole party.
 if(head.spectral)head.spectral=false;
 if(sector===2){
   const next=nextTide(g);
   if((i===14&&g.tide===2)||(i===17&&g.tide===0&&head.hp*2<=head.max)){
     if(head.str<3)head.str++;
   }
   if(i===15&&g.extended)head.extensions=Math.min(2,(head.extensions||0)+1);
   if(i===16&&g.tide===2&&!g.disrupted)head.spectral=true;
   for(const p of team){
     if(i===14&&g.tide===0)p.disrupted=head.taken>=25;
     if(i===16&&g.tide===1)p.disrupted=head.taken>=22;
     p.extended=g.tide===2&&next===2;
     p.tide=next;
   }
   if(next===0)for(const e of g.enemies)if(encounters[e.stage??g.stage].local===7)e.hp=0;
   if(i===10)head.str++;
 }
 if(sector!==3)return;
 if(head.stage!=null){
   for(const d of devices)if(d.device&&encounters[d.stage].local===7&&g.turn===3)d.hp=0;
   return;
 }
 if(!head.hp)return;
 if(i===14&&g.turn%3===0&&head.str<3&&devices.some(d=>d.hp&&d.device==='増幅'))head.str++;
 if(i===16)head.str++;
 const change=i===17&&!head.changed&&head.hp*2<=head.max;
 if(change){head.changed=true;head.spectral=true}
 const swap=i===11&&g.turn%2===0;
 const previous=devices.map(x=>x.device);
 devices.forEach((d,j)=>{
   if(i===7&&g.turn===3)d.hp=0;
   if(swap||change){
     d.device=change?['修復','副砲'][j]:previous[1-j];
     d.name=d.device+'装置';
   }
   if(change||(!d.hp&&((i===8&&!d.rebuilt)||(i===16&&g.turn%3===0)))){
     Object.assign(d,{hp:d.max,rebuilt:true,wound:0,frost:0,bind:0,weak:0,down:0,block:0});
   }
   d.aliveAtStart=!!d.hp;
 });
}
function reduced(value){return Math.floor(value*0.75)}
function scaledAttack(e,n){
 return e.attackRate==null?n:Math.max(0,Math.round(n*e.attackRate));
}
function forecast(g,e){
 const id=e.stage??g.stage, spec=encounters[id];
 if(spec.sector)return sectorPlan(g,e,spec);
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
   case 11:if(index===1){mod=e.block?0:-12;notice=e.block?'装甲稼働':'装甲破壊'}break;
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
 const base=scaledAttack(e,value+e.str+g.attackBonus+mod);
 const defense=value<0?-value:move.guard||0;
 const guard=defense;
 if(value<0)value=-guard;
 return {value,hits,base,defense,guard,move,strength:!value?(move.strength??1):0,attack:value>0?Math.max(0,e.down?reduced(base):base):0,notice,drain,delay,tax,heal,index};
}
if(typeof module!=='undefined')module.exports={groupSize,encounters,forecast,reduced,finishSectorRound};

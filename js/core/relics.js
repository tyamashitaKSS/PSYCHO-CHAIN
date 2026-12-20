'use strict';
// The fourth column is the shop price. The row order matches the icon atlas.
const relics=Object.fromEntries([
 ['watch','止まった腕時計','戦闘で最初に使うカードのコストが0になる。',135],
 ['umbrella','赤い傘','戦闘開始時に8ブロックを得る。',95],
 ['signal','壊れた信号機','各戦闘の3・6・9…ターン目にエネルギー＋1。',110],
 ['rx','誰かの処方箋','休息で身体を休めたとき、HPを追加で5回復する。',90],
 ['soda','雷鳴サイダー','各戦闘の最初のターンにエネルギー＋1。',120],
 ['cat','裏路地の招き猫','通常戦闘・強敵の勝利時に追加で15 Gを得る。',70],
 ['bag','底なしの鞄','手札の上限が10枚から12枚になる。',60],
 ['punch','終電の改札鋏','毎ターン、4枚目のカード使用後に1枚引く。',90],
 ['phones','無音のヘッドホン','毎ターン、3枚目のカード使用後に4ブロックを得る。',125],
 ['phone','明日からの着信','戦闘開始時に追加で2枚引く。',85],
 ['kit','封印救急箱','入手時に最大HPと現在HPが10増える。',100],
 ['key','非常口の鍵','ターン開始時にHPが半分以下なら3ブロックを得る。',95],
 ['magnet','逆極の磁石','戦闘開始時に道路標識を1枚生成する。',90,'chain'],
 ['badge','血染めの学生証','自傷するたびに2ブロックを得る。',100,'blood'],
 ['globe','真夏の雪景色','戦闘開始時、氷弾を1枚保留。',95,'ice'],
 ['mirror','宵闇の手鏡','戦闘開始時に陰と陽を1ずつ得る。',100,'eye'],
 ['tape','二人分のデモテープ','戦闘開始時にユニゾン＋を1枚生成する。',100,'kanade']
].map(([id,name,desc,price,owner],art)=>[id,{id,name,desc,price,owner,art}]));
// The original atlas is full. New items use a separate emblem and rarity frame.
for(const r of Object.values(relics)){
 r.rarity=r.id==='watch'?'rare':['signal','phones','punch','kit','magnet','badge','globe','mirror','tape'].includes(r.id)?'uncommon':'common';
}
relics.umbrella.desc='1ターン目に10ブロックを得る。';
[
 ['capacitor','蓄電街灯','2ターン目にエネルギー＋2。','uncommon'],
 ['generator','落雷観測塔','3ターン目にエネルギー＋3。','rare'],
 ['screen','防弾スクリーン','2ターン目に15ブロックを得る。','uncommon'],
 ['fortress','移動要塞','3ターン目に20ブロックを得る。','rare'],
 ['battery','無限蓄電池','使わなかったエネルギーをすべて次のターンに持ち越す。戦闘終了時にリセット。','rare'],
 ['gauntlet','鉄芯の手袋','戦闘開始時に筋力＋1。攻撃の各ヒットの威力が1増える。','uncommon'],
 ['shoes','軽量戦闘靴','戦闘開始時に敏捷＋1。カードで得るブロックが1増える。','uncommon'],
 ['siren','逆位相サイレン','戦闘開始時、敵全体に脱力を1ターン付与する。','common'],
 ['solvent','腐蝕スプレー','戦闘開始時、敵全体に弱体を2ターン付与する。','common'],
 ['decade','十刻の懐中時計','10回目の攻撃ごとに威力が2倍。連撃は全ヒットが対象。攻撃回数は次の戦闘に引き継ぐ。','rare'],
 ['bandage','自動縫合糸','戦闘勝利時にHPを3回復する。','common'],
 ['ticket','始発の回数券','2ターン目に追加で2枚引く。','common'],
 ['hourglass','逆流する砂時計','4ターンごとにエネルギー＋2。','uncommon'],
 ['vault','時空金庫','毎ターン開始時、前ターンに残ったブロックを最大10維持する。','rare'],
 ['purse','消えない財布','入手時に100 Gを得る。','common'],
 ['apple','黄金葉の林檎','入手時に最大HPと現在HPが6増える。','common'],
 ['capsule','再生カプセル','戦闘開始時にHPを3回復する。','uncommon'],
 ['scope','星読みの望遠鏡','3ターン目に追加で3枚引く。','uncommon'],
 ['bell','夜明けの鈴','毎戦闘、最初にパワーを使った直後にエネルギー＋2。','uncommon'],
 ['compass','逆針の羅針盤','強敵戦の1ターン目にエネルギー＋1、12ブロック。','uncommon'],
 ['feather','白銀の羽根','休憩所に入るたびに35 Gを得る。','common'],
 ['vine','逆棘の蔓','敵の攻撃を受けるたび、攻撃した敵に3ダメージを返す。ブロック時も有効。','uncommon'],
 ['pen','速記万年筆','毎ターン最初にスキルを使った直後に1枚引く。','uncommon'],
 ['fang','連撃の牙','毎ターン3枚目の攻撃カードを使った直後にエネルギー＋1。','uncommon'],
 ['die','確率の賽','イベントが戦闘になる確率を半分にする。協力時は全員に適用。','common'],
 ['rose','深紅の薔薇','強敵を倒すたびに最大HPと現在HPが5増える。','uncommon'],
 ['crown','天頂の王冠','ボス戦の毎ターン、エネルギー＋1。','rare'],
 ['jet','永久噴射機','4ターン目以降、毎ターンエネルギー＋1。','rare'],
 ['meteor','落星の欠片','戦闘ごとに最初の攻撃の威力が2倍。連撃は全ヒットが対象。','rare'],
 ['scale','翡翠の逆鱗','ターン終了時にブロックが0なら8ブロックを得る。','rare']
].forEach(([id,name,desc,rarity],art)=>{
 relics[id]={id,name,desc,rarity,atlas:art,price:{common:85,uncommon:130,rare:180}[rarity]};
});
// A shared 3 × 2 sheet for the card seals and the winged hearts.
[
 ['bladeSeal','刻印・紅刃','攻撃'],
 ['shieldSeal','刻印・蒼盾','スキル'],
 ['boltSeal','刻印・紫電','パワー']
].forEach(([id,name,category],seriesArt)=>{
 relics[id]={id,name,category,seriesArt,rarity:'rare',price:180,
   desc:'報酬・イベント・ショップの'+category+'カードが強化済みになる。所持済みのカードは対象外。'};
});
[
 ['silverHeart','銀翼の心核','common',8,85],
 ['azureHeart','蒼翼の心核','uncommon',11,130],
 ['royalHeart','王翼の心核','rare',15,180]
].forEach(([id,name,rarity,hpGain,price],i)=>{
 relics[id]={id,name,rarity,hpGain,price,seriesArt:i+3,desc:'入手時に最大HPと現在HPが'+hpGain+'増える。'};
});
// Kuze's equipment is granted only by the post-sector-one encounter.
[
 ['erase','記憶消去装置','カードを2枚削除する。さらに毎ターン追加で1枚引く。'],
 ['copy','複製端末','選んだ1枚を可能なら強化して複製。毎戦闘の初手に追加で2枚引く。'],
 ['priority','戦術記録装置','指定カードを毎戦闘の初手に含め、1ターン目のエネルギー＋2。'],
 ['revive','緊急蘇生装置','HPが0になると全回復し、30ブロックを得る。ラン中1回。'],
 ['redraw','予備兵装','手札をすべて捨て、元の枚数＋2枚を引き、エネルギー＋2。各戦闘1回。'],
 ['repair','携帯型修復装置','休憩所に入るとHPを20回復し、異なる行動を2つ選べる。']
].forEach(([kind,name,desc],i)=>{
 const id='kuze_'+kind;
 relics[id]={id,name,desc,kuze:true,rarity:'rare',atlas:30+i};
});
// Boss-only items never enter shop, gift or elite pools.
[
 ['reactor','永久動力核','毎ターン、エネルギー＋1。'],
 ['oracle','未来演算装置','毎ターン、追加で1枚引く。'],
 ['regen','超再生細胞','戦闘勝利時にHPを8回復。'],
 ['secondHeart','人工第二心臓','最大HPと現在HPが25増加。'],
 ['aegis','自動防衛機構','毎ターン開始時に5ブロックを得る。'],
 ['launchCore','発進補助炉','初手のエネルギー＋2。'],
 ['lensCore','多重観測眼','初手に追加で3枚引く。'],
 ['bunker','緊急隔壁','戦闘開始時に24ブロックを得る。'],
 ['cascade','連鎖増幅器','毎ターン5枚使うたびにエネルギー＋1。'],
 ['wallCore','絶対防衛機構','前ターンのブロックを半分維持する。'],
 ['criticalCore','極限適応体','HPが半分以下でターン開始時に追加で2枚引く。'],
 ['heavyCore','破滅の刻印','基本コスト3以上の攻撃を使うと全敵に追加で12ダメージ。'],
 ['zeroCore','零式機関','基本コスト0の攻撃を使うと全敵に追加で4ダメージ。'],
 ['rushCore','多重演算核','毎ターン3回目の攻撃で全敵に15ダメージ。'],
 ['powerCore','残響記憶装置','パワー使用時に1枚引く。'],
 ['bastion','結晶防壁','スキル使用時に3ブロックを得る。'],
 ['relay','臨界出力装置','毎ターン6枚目のカード使用時に2枚引く。'],
 ['pulseCore','共振回路','毎ターン2回目の攻撃で6ブロックを得る。']
].forEach(([id,name,desc],i)=>{relics[id]={id,name,desc,rarity:'rare',boss:true,art:i}});
if(typeof module!=='undefined')module.exports=relics;

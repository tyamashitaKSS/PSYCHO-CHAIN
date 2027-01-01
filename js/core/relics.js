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
 ['die','確率の賽','イベントが戦闘になる確率を0％にする。協力時は全員に適用。','common'],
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
 ['repair','携帯型修復装置','休憩所に入るとHPを20回復し、異なる行動を2つ選べる。'],
 ['plate','三層防護板','毎戦闘、1ターン目に18、2ターン目に12、3ターン目に6ブロックを得る。'],
 ['discharge','余剰放電器','ターン終了時、残ったエネルギー1につき敵全体に12ダメージ。最大36ダメージ。'],
 ['beacon','補給ビーコン','偶数ターン開始時、エネルギー＋1。追加で2枚引く。']
].forEach(([kind,name,desc],i)=>{
 const id='kuze_'+kind;
 const art=i<6?{atlas:30+i}:{supportArt:i-6};
 relics[id]={id,name,desc,source:'久世',kuze:true,rarity:'rare',...art};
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
// Separate pool so replaying older seeds never samples these items.
[
 ["rx_pouch","携帯薬品ポーチ","所持枠＋2","common"],
 ["rx_cache","廃棄された薬箱","入手時にランダムな薬瓶2本を獲得","common"],
 ["rx_recycle","空き瓶回収袋","薬瓶使用時に10G獲得","common"],
 ["rx_syringe","簡易注射器","戦闘中の薬瓶使用時に3ブロック獲得","common"],
 ["rx_coupon","冷泉の割引券","冷泉の個室の全商品を20％割引","common"],
 ["rx_stimulus","残留刺激物","戦闘中の薬瓶使用時に1枚引く","common"],
 ["rx_sealed","密封容器","戦闘開始時に薬瓶がなければ5ブロック獲得","common"],
 ["rx_ticket","試供品引換券","強敵撃破時、通常報酬とは別にコモン薬瓶1本を獲得","common"],
 ["rx_ampoule","非常用アンプル","各戦闘で最初の薬瓶使用時にエネルギー＋1","common"],
 ["rx_diary","薬剤師の手帳","休憩所でHP回復を選ぶとランダムな薬瓶2本を獲得。カード強化だけでは発動しない","common"],
 ["rx_muscle","戦闘用興奮剤","各戦闘で最初の薬瓶使用時、戦闘終了まで筋力＋2","uncommon"],
 ["rx_nerve","神経伝達補助器","各戦闘で最初の薬瓶使用時、戦闘終了まで敏捷＋2","uncommon"],
 ["rx_needle","使用済み注射針","戦闘中の薬瓶使用時、敵全体に5ダメージ","uncommon"],
 ["rx_collector","薬品収集家の証","戦闘開始時、補充後の所持薬瓶1本につき2ブロック獲得","uncommon"],
 ["rx_vault","次元薬品保管庫","所持枠＋4の後、ランダムな薬瓶2本を獲得","rare"],
 ["rx_supply","緊急供給装置","毎戦闘開始時に所持品は残し、空き枠すべてに薬瓶をランダム補充","rare"],
 ["rx_metabolism","薬物代謝促進器","薬瓶使用時にHPを3回復","rare"],
 ["rx_catalyst","濃縮触媒","薬瓶の効果量のみ2倍","rare"]
].forEach(([id,name,desc,rarity],glyph)=>{
 relics[id]={id,name,desc,rarity,glyph,pharmacy:true,price:{common:85,uncommon:130,rare:180}[rarity]};
});
relics.yatoMirror={id:'yatoMirror',name:'双面の手鏡',owner:'yato',price:100,rarity:'uncommon',glyph:'鏡',
 desc:'各戦闘で初めて返し刃を持つ剣技を使ったとき、1枚引く。'};
// Starter relics are granted directly, outside the reward and shop pools.
for(const [owner,name,desc,glyph] of [
 ['chain','周辺探索','毎ターン開始時、瓦礫を1枚生成する。','鎖'],
 ['blood','超再生','戦闘に勝利するとHPを11回復する。','血'],
 ['ice','時間固定','戦闘開始時に氷弾を1枚生成する。','氷'],
 ['queen','女王の勅令','毎ターン開始時、次に冤罪札で付与する罪が2倍になる（第2層以降は3倍）。敵1体の行動ごとに罪＋1。毎ターン白で赦すか黒で断罪する。ソロの白は形態順に2・2・20ブロック。前のターンも白なら1・1・20。協力プレイでは常に8・12・20。罪3で執行猶予。第三形態と恩赦撤回は第1層で罪15、第2層以降で罪35。','法'],
 ['yato','残心','最後の剣技の印をすべて次の自ターンに得る。奥義は生成できるが、魔眼は開かない。','心'],
 ['eye','魔眼','戦闘開始時に陰と陽を1ずつ得て、敵全体の死線を1本ずつ切断済みにする。','眼'],
 ['kanade','呼応','毎ターン最初の交代で8ブロックを得て、1枚引く。','響'],
 ['concert','二本のサイリウム','熱狂3で開幕、手札1枚ごとに＋1（上限6）。熱狂3を払って曲を本奏に。シオンは攻撃に追撃2、それ以外に2ブロック。応援札をデッキに加えると応援が強くなる。本奏2回でラストコードが使え、5回で最大。','♫'],
 ['elias','死者の手記','毎ターン開始時に山札から3枚捨てる。毎ターン1回、捨て札から蘇生できる。蘇生したカードは使用後に廃棄する。捨て札からカードを使用するたび、または埋葬が発動するたび、ミラの筋力を5上げる。','糸'],
 ['rime','極光の芯','最後の氷閃剣が極光反転に変わる。保留すると連撃数と再結晶・蓄光の強化を引き継ぐ。','剣'],
 ['steam','蒸気心臓','毎ターン1回、0コストで蘇生。2連鎖でミラが追撃。3連鎖目以降、1枚の発動後ごとにこの戦闘中ミラの筋力＋1。','♥'],
 ['sumire','勝負師の招待状','各戦闘の最初のターンに手札＋2枚、エネルギー＋2。','♣'],
 ['violette','怪盗の予告状','戦闘開始時、敏捷−3。初手＋2枚、エネルギー＋2。','♠'],
 ['alcor','火種','毎ターン最初の炎技で1枚引く。','炎']
]){
 const id='starter_'+owner;
 relics[id]={id,owner,name,desc,glyph,starter:true,rarity:'starter'};
}
Object.assign(relics,{
 starter_jeff:{id:'starter_jeff',owner:'jeff',name:'アテナ・サポートシステム',desc:'戦闘開始時にアテナを錬成。押して十二柱の生成履歴を確認。',starter:true,glyph:'盾',rarity:'starter'}
});
for(const [id,name,desc,art] of [
 ['jPiece','雷霆に残る一片','各戦闘で最初に手動で使った神器を再錬成する。',4],
 ['jBrand','神王の烙印','毎ターン最初の単体攻撃の対象にライトニングを集中。',8],
 ['jMyth','神話の再現','毎ターン最初のパワー使用時、山札のパワーを1枚手札に加える。',12],
 ['jDesire','果たされた欲望','自分のターン終了時、錬成カード全てを完全再現のまま無料で自動使用する。カードは消費しない。単体攻撃の対象はランダム。',9],
 ['jReturn','冥府からの帰還','ほかの蘇生を使い切った後、ラン中1回だけHPを全回復して復活。',10]
]){
 const prize=['jDesire','jReturn'].includes(id);
 relics[id]={id,name,desc,art,price:100,rarity:prize?'rare':'uncommon',...(prize?{source:'八神'}:{}),...(id==='jReturn'?{}:{owner:'jeff'})};
}
const kuonSkills={
 queen:[
  ['沈黙命令','執行猶予中の敵の行動を却下','その行動で増えた罪の3倍のダメージを敵全員に与える'],
  ['連座極刑','通常戦・強敵戦は罪6、ボス戦は罪12から《断罪》を強化','敵1体で1.5倍、1体増すごとに＋0.5倍（最大3倍）'],
  ['女王の翻意','第三形態で《恩赦撤回》を毎ターン1回使える','威力は恩赦の合計の1.5倍（端数切り捨て）']
 ],
 concert:[
  ['客席の星空','シオンの守りで得るブロック＋4'],
  ['届いた声','シオンの追撃1回ごとの威力＋3'],
  ['待ちきれない開演','毎ターン最初の本奏でエネルギー＋1、1枚引く']
 ],
 koga:[
  ['王の采配','毎ターン合計2回、命令を無料で追加・変更','各コンボの戦闘中初成立でエネルギー＋2、2枚引く'],
  ['二つの心臓','カード本体の血液補充が2倍','終了時の血液が維持費何回分かを数え、その回数だけ今ターンの全コンボを再現','支払いは1回分'],
  ['紅月の咆哮','開幕から威力2倍で暴走、HPが半分以下になると3倍','毎ターン、首の追加攻撃と傷付与はそれぞれ初回に3回発動']
 ],
 yato:[
  ['三景開眼','第一開眼は第二の効果','第二開眼は第三の効果','第三開眼でさらに5ブロック'],
  ['一意専心','毎ターン剣技で最初に2個に達した印を1個追加','同属性の奥義を初めて使うと1枚引く','各ターン1回'],
  ['鏡花水月','毎ターン最初の返し刃で選ばなかった技を','次のターンだけコストを1下げて手札に加える','追加した技に返し刃は付かない']
 ],
 elias:[['六本目の指','ミラの初期筋力＋5'],['交霊会','毎ターン蘇生回数＋1'],['補強縫合','ミラの筋力が上がるたびに5ブロック']],
 rime:[
   ['高速回転','毎ターン、3枚目の氷閃剣を使うとエネルギー1を得て1枚引く'],
   ['極光増幅','反転解除するたび、その連撃の極光反転の最終段＋4'],
   ['重層外殻','極光反転の基本ブロック＋2']
 ],
 steam:[
   ['赤い弁','ミラの初期筋力＋6'],
   ['銀の胸当て','蘇生するたび8ブロックを得る'],
   ['高圧循環','毎ターン初めて4連鎖に達したとき、エネルギー＋1、1枚引く']
 ],
 sumire:[
   ['オールイン','毎ターン1回、消費0で特別なヒットができる','その1枚で自力21なら威力＋126、直後のすり替えで21なら威力＋63'],
   ['神業','毎ターン開始時にすり替え＋1','すり替えで21を出すと威力＋21。毎ターン初回はすり替えを1回分取り戻す'],
   ['勝者の余裕','21のたびに8ブロック。無料配札ごとに1回、もう1組をめくって選べる',
    '《次の獲物》か《先回り》を使った勝負で21を出すと、その戦闘中は補充を解禁',
    'そのターンに21を出した後、「もう1組」で残り0ならすり替え＋1（毎ターン1回）']
 ],
 violette:[
   ['秘密の切り札','戦闘開始時、レッドジョーカーを1枚手札に加える',
    '0コスト・エセリアル。記録のたびに最適な札に変化',
    '新たな役1種類ごとに、記録中のレッドジョーカー1枚につき1枚引き、エネルギー＋1'],
   ['常勝の手口','すべての役のダメージ＋2'],
   ['二重底','毎ターン開始時、追加で1枚引く']
 ],
 jeff:[
 ['雷神の心臓','帯電を合計2得るたび、消費せずにライトニング10を2回。《残響雷》による帯電は対象外。毎ターン初回は2回とも敵全体に命中。'],
 ['神々の共演','錬成枠＋2。初手に1種選んで追加。毎ターン1回、錬成した神器の使用時効果を無料で発動。'],
 ['アテナの先読み','初手のパワーを最大2枚指定。毎ターン最初の2枚は無料。パワー使用時に1枚引く。']
 ],
 "chain": [
  [
   "万物支配",
   "投擲威力＋5",
   "投擲時に物体を生成（毎ターン2回）",
   "生成した物体はそのターン無料"
  ],
  [
   "絶対拘束",
   "拘束の付与量＋2",
   "ターン終了時に拘束の半分を追加ダメージ",
   "拘束付与時に3ブロック"
  ],
  [
   "無限鎖槍",
   "連射数を次ターンに維持",
   "連射上限 5 → 8",
   "毎ターン最初の鎖槍はコスト−1"
  ]
 ],
 "blood": [
  [
   "不滅の血脈",
   "戦闘開始時に筋力＋2。自傷で得る血液が2倍",
   "ターン終了時に自傷分の50％回復",
   "回復は毎ターン最大10"
  ],
  [
   "極限獣化",
   "戦闘開始時から獣化",
   "獣化中は筋力＋3",
   "HP半分以下で攻撃威力1.5倍"
  ],
  [
   "鮮血の処刑人",
   "傷の付与量が2倍",
   "毎ターン最初の傷付与時、傷の合計分を追撃",
   "傷が残りHPの75％以上で撃破"
  ]
 ],
 "ice": [
  [
   "氷晶の女王",
   "氷弾が1段階成長して出現",
   "毎ターン最初の氷弾を追加生成",
   "最大成長の氷弾はコスト0"
  ],
  [
   "絶対零度領域",
   "凍結倍率の上限が4倍に",
   "砕氷後も凍結が上限の半分残る",
   "砕氷でエネルギー＋1（毎ターン2回）"
  ],
  [
   "時間超越",
   "毎ターン最初の時間加速攻撃を再演",
   "毎ターン初回の再演で2枚引く",
   "エネルギーを最大2持ち越す"
  ]
 ],
 "eye": [
  [
   "万象直視",
   "毎ターン初撃は属性不問で死線切断",
   "切断で1枚引く（毎ターン2回）",
   "死点穿ちの威力1.5倍"
  ],
  [
   "陰陽極致",
   "陰と陽の獲得量＋1",
   "戦闘開始時に陰と陽を各3獲得",
   "天地開闢の発動後に各5獲得"
  ],
  [
   "無想剣域",
   "毎ターン最初の被攻撃時に居合反撃",
   "居合・大居合の威力＋50％",
   "反撃時に5ブロック"
  ]
 ],
 "kanade": [
  [
   "無限追奏",
   "独奏で得る追奏が2倍",
   "解放した追奏の半分を残す",
   "追奏5以上解放で1枚引く（毎ターン2回）"
  ],
  [
   "共振崩壊",
   "音紋の付与量＋2",
   "起爆ダメージ1.5倍",
   "他の敵にも起爆の50％分のダメージ"
  ],
  [
   "永遠の二重奏",
   "戦闘開始時に共鳴＋3",
   "合体技の必要共鳴が4に",
   "初回の合体技は攻防同時発動"
  ]
 ],
 "alcor": [
  [
   "極光の支配者",
   "侵蝕率60％で戦闘開始",
   "臨界中の剣技の威力＋50％",
   "毎ターン最初の剣技は侵蝕上昇なし"
  ],
  [
   "紅蓮解放",
   "炎技移行でエネルギー＋2、2枚引く（毎ターン1回）",
   "炎技の威力が3倍に",
   "毎ターン最初の炎技は侵蝕減少半減"
  ],
  [
   "灰燼転生",
   "戦闘開始時に灰燼を2枚生成",
   "統合した灰燼1枚につき威力＋8",
   "極光剣はコスト0、使用後に灰燼2枚"
  ]
 ]
};
// Keep the old IDs resolvable for existing saves, out of the current gallery.
Object.defineProperty(relics,'starter_queen',{enumerable:false});
Object.defineProperty(relics,'starter_queenForge',{enumerable:true,value:{...relics.starter_queen,
 id:'starter_queenForge',name:'玉座の双剣',glyph:'剣',
 desc:'戦闘開始時に花弁3枚。最初の鍛造で白と黒の巨剣を作る。毎ターン最初の鍛造に＋8、4ブロック。鍛造50以上で巨剣の基礎威力が3倍。'}});
// Each row matches relics-starter.webp. The last tile is for older Queen saves.
[
 'chain','blood','ice','eye',
 'kanade','concert','elias','violette',
 'alcor','rime','jeff','yato',
 ,,'queenForge','queen'
].forEach((key,tile)=>{relics['starter_'+key].starterArt=tile});
Object.defineProperty(kuonSkills,'queenForge',{value:[
 ['白黒の戴冠','毎ターン最初の鍛造にさらに＋5。交差斬りのコスト−1。形態進化時、山札・捨て札の巨剣を手札へ',
  '鍛造100で《紅の巨剣》に融合。全体に鍛造値の9倍。進化を3回分温存すると初撃はさらに4倍',
  '《白よ、散れ》で白を砕くと黒、融合後なら紅を山札・捨て札から回収（毎ターン1回、使用済みは除く）'],
 ['散華の女王','戦闘開始時に《別れの一片＋》を手札へ',
  '粉砕後の単独斬りに、砕いた剣が基礎ダメージの100％で追撃',
  '砕いた巨剣は手札に復活'],
 ['永遠の薔薇園','花弁5枚で戦闘開始。毎ターン最初の花弁消費で鍛造20。消費1枚につき4ブロック（毎ターン3枚まで）',
  '毎ターン合計3枚消費でエナジー＋1、1枚引く（1回）',
  'ターン終了時、消費した花弁の半分を回収（切り捨て）']
]});
kuonSkills.queenForge.forEach(([name,...lines],i)=>{
 const id='kuon_queenForge'+i;
 Object.defineProperty(relics,id,{enumerable:true,value:{id,name,desc:lines.join('。')+'。',owner:'queen',source:'八神',rarity:'rare',
  illustration:'awakening/queen-forge'+i+'.webp'}});
});
const itomeRepairs={
   muscle:['筋繊維再構築','攻撃ダメージ＋4'],
   nerve:['神経伝達加速','毎ターン最初にダメージを与える攻撃カードの威力が2倍。必殺技・投擲・氷弾・攻撃型の合体技も対象。'],
   vision:['動体視力拡張','与ダメージ＋25%'],
   bone:['骨格構造補強','毎ターン開始時にブロックを10獲得する。'],
   circulation:['循環器系修繕','最大HP＋30。戦闘終了時にHPを10回復する。'],
   repair:['生体自動修復','毎ターン終了時にHPを3回復する。'],
   parallel:['脳機能並列化','毎ターンのドロー＋2枚'],
   gravity:['重力負荷軽減','毎ターン、最初に使うカードのコストが0になる。'],
   optimize:['神経系最適化','毎ターンのエネルギー＋1'],
   instinct:['闘争本能解放','毎ターン開始時、戦闘終了まで筋力＋2。'],
   skin:['反応装甲形成','同じターンにカードを2枚使うたびに5ブロックを得る。'],
   surge:['代謝超活性','毎戦闘、最初の2ターンはエネルギー＋2。追加で1枚引く。']
 };
const amaneLessons={
   forge:['光刃の錬成','固有カードを上位版に変える。',0],
   light:['光の導き','共通アンコモンと共通レアを、それぞれ3枚から1枚ずつ選ぶ。',1],
   training:['戦技の伝授','毎戦闘開始時に筋力＋2、敏捷＋2。',2],
   polish:['剣技の研鑽','デッキから好きなカードを最大3枚まで強化する。',3],
   ward:['光の護り','最大HPと現在HPが15増加。毎戦闘開始時に10ブロックを得る。',4],
   flash:['閃光の追撃','毎ターン最初の攻撃カード使用後、敵全体に8ダメージ。',5],
   aura:['光盾の型','毎ターン最初のスキル使用後、8ブロックを得る。',6],
   steps:['星巡りの歩法','毎ターン、4枚目のカード使用後にエネルギー＋1。1枚引く。',7],
   prayer:['癒しの祈り','戦闘勝利時にHPを6回復する。HPが半分以下なら代わりに12回復する。',8]
 };

// The three rows of the support sheet belong to Kuze, Amane and Itome.
for(const [key,[name,desc,tile]] of Object.entries(amaneLessons)){
 const id='amane_'+key;
 const art=tile<6?{encounterArt:tile,sheet:'lessons'}:{supportArt:tile-3};
 relics[id]={id,name,desc,tile,source:'天音',rarity:'rare',...art};
}
Object.entries(itomeRepairs).forEach(([key,[name,desc]],tile)=>{
 const id='itome_'+key;
 const art=tile<9?{encounterArt:6+tile,sheet:'itome-repairs'}:{supportArt:tile-3};
 relics[id]={id,name,desc,tile,source:'鋳留',rarity:'rare',...art};
});
// The same text is used by the offer, inventory and battle badge.
const supportTreatments=[[
 ['youth','肉体の若返り','毎ターン、エネルギー＋3。','施術時に最大HPが30％減る。'],
 ['nerve','神経伝達の最適化','毎ターン、追加で4枚引く。','毎ターン、エネルギー－1。'],
 ['cycle','周期投薬','奇数ターンの最初の2枚はコスト0。Xは通常通り支払う。','偶数ターンのエネルギー－1。'],
 ],[
 ['copy','魂の転写実験','選んだ1枚の複製2枚を毎戦闘の初手に加える。初ターンはどちらもコスト0。','毎ターン、通常のドローが1枚減る。'],
 ['stitch','交差縫合','同じターンに攻撃とスキルを交互に使うと、後のカードのコスト－2（下限0）。','攻撃同士かスキル同士を続けると後のカードのコスト＋1。'],
 ['burn','記憶焼灼','毎ターン最初の攻撃かスキル1枚が、1回分のコストで2回発動。再発動・廃棄できない札は対象外。','そのカードを戦闘中だけ廃棄する。'],
 ],[
 ['regen','過剰再生','自分のターン終了時にHPを15回復する。','カードで得るブロックが半減する。'],
 ['rebirth','不死の肉体','毎戦闘1回、戦闘不能時に最大HP減少後のHPを全回復して蘇生する。','この施術で蘇生するたびに現在の最大HPが20％減る。'],
 ['arms','異形の腕','攻撃カードのダメージが2倍になる。','自動使用を含めて毎ターン合計4枚までしか使えない。']
]];
const supportOracles=[
 ['light','裁きの光','同じターンにスキルの後で攻撃カードを使う。','攻撃後、残りHPが最も少ない敵1体に《光の銃》で24ダメージ。'],
 ['grace','庇護の祈り','同じターンに攻撃カードの後でスキルを使う。','次の自分のターンまで、初めてブロックを貫く敵の攻撃を最大24軽減する。'],
 ['guide','導きの声','同じターンに、支払ったコストが同じカードを2枚連続で使う。','山札の上から最大5枚を見て1枚を手札に加える。そのカードはこのターン中コスト0。'],
 ['sin','罪の宣告','同じターンに攻撃カードを2枚連続で使う。','敵全体に10ダメージを与え、弱体2を付与する。'],
 ['return','応報の光','敵の攻撃1発をブロックで完全に防ぐ。','攻撃してきた敵に《光の銃》で32ダメージ。'],
 ['silence','沈黙の誓い','攻撃カードを使わずにターンを終える。','敵全体に脱力1。次の自分のターン開始時にエネルギー＋2、追加で1枚引く。'],
 ['echo','祈りの残響','同じターンにスキルを2枚連続で使う。','次の自分のターン開始時に、2枚目の使用直後のブロック＋8を得る（最大24）。'],
 ['seal','封じた御言葉','保留可能なカード1枚だけを手札に残してターンを終える。','その1枚を保留し、次のターン中はコスト0。次のターン開始時に追加で2枚引く。'],
 ['rain','恵みの雨','カード1枚にエネルギーを2以上支払う。','1枚引き、手札のコスト1以上のカードをランダムに最大2枚、このターン中コスト－1。']
];
for(const [key,name,condition,benefit] of supportOracles){
 const id='subaru_'+key,desc='【条件】'+condition+' 【恩恵】'+benefit+' 【発動制限】毎ターン1回まで。';
 relics[id]={id,name:'神託・'+name,desc,condition,benefit,source:'雨宮 昴',rarity:'rare'};
}
for(const [group,rows] of supportTreatments.entries())for(const [key,name,benefit,risk] of rows){
 const id='berkano_'+key,desc='【恩恵】'+benefit+' 【副作用】'+risk;
 relics[id]={id,name,desc,benefit,risk,group,source:'ベルカーノ',rarity:'rare'};
}
const awakeningArt={elias:39,violette:36,jeff:33,chain:15,blood:18,ice:21,eye:24,kanade:27,alcor:30};
for(const [owner,options] of Object.entries(kuonSkills)){
 options.forEach(([name,...effects],i)=>{
   const sheet=owner+i,id='kuon_'+sheet;
   const art=owner==='queen'?{illustration:'queen/'+['white','black','revoke'][i]+'.webp'}:
     owner==='concert'?{illustration:'kanade-another-live.png'}:
     owner==='rime'?{illustration:'web/alcor/rime.webp'}:
     owner==='steam'?{illustration:'web/steam/'+sheet+'.webp'}:
     owner==='yato'||owner==='koga'||owner==='sumire'?{illustration:'web/awakening/'+sheet+'.webp'}:{encounterArt:awakeningArt[owner]+i,sheet};
   relics[id]={id,name,desc:effects.join('。')+'。',owner,...art,source:'八神',rarity:'rare'};
   if(owner==='queen')Object.defineProperty(relics,id,{enumerable:false});
 });
}
for(const [id,name,desc] of [
 ['alicePage','白紙の最終頁','各戦闘で初めて捨て札を山札に戻したとき、追加で2枚引き、エネルギー＋1。'],
 ['aliceFlower','帰り道の押し花','各戦闘で初めて敵の攻撃でHPが減った直後、HPを2回復し、5ブロックを得る。'],
 ['aliceBook','飛び出す絵本','2ターン目に8ブロックを得て、追加で1枚引く。'],
 ['aliceTea','終わらないお茶会','エネルギーを1以上残してターンを終えると、次のターンにエネルギー＋1、追加で1枚引く。'],
 ['aliceComma','迷子の句読点','毎ターン、4枚目のカード使用後に敵全体に5ダメージ。'],
 ['aliceCrown','描きかけの王冠','3ターン目の開始時に、戦闘終了まで筋力＋1、敏捷＋1。']
])relics[id]={id,name,desc,source:'アリス',rarity:'uncommon'};
if(typeof module!=='undefined')module.exports=relics;

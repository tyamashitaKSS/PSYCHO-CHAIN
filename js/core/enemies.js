'use strict';
// Positive values attack, negatives grant block, zero is a setup turn.
// IDs 0–4 retain the original encounter order.
const enemyScale=1.5; // HP, including summons
const enemyAttackScale=1.3;
function enemyPower(n,g){return g?.legacyEnemyReplay?n:Math.round(n*enemyAttackScale)}
const rubbleArmor=7;
// The run records this index. Version 0 is also used by co-op and practice.
// Reboot HP follows the remaining heart from the highest third to the lowest.
const infinityHealth=[
 {body:[200,250,300,350],heart:180,reboot:[200,150,100]},
 {body:[260,325,390,455],heart:180,reboot:[200,150,100]},
 {body:[480,600,720,840],heart:310,reboot:[360,270,180]}
];
const encounters=[
 {kind:'fight',place:'封鎖交差点',name:'暴走した異能力者',hp:38,trait:'窮地の暴走',
  moves:[[8],[12]],rule:'HPが残り4分の1以下になると、攻撃力が4上がる。',tip:'追い詰めたら一気に倒そう。'},
 {kind:'fight',place:'崩落した商店街',name:'群体型異形',hp:26,pair:true,trait:'群れの怒り',
  moves:[[6],[4,2]],rule:'残り1体になると、各ヒットの威力が2上がる。',tip:'全体攻撃で同時に削ろう。'},
 {kind:'fight',place:'地下駐車場',name:'鉄皮の変異体',hp:65,extra:9,trait:'装甲突進',
  moves:[[-12],[11],[10]],rule:'攻撃時に残ったブロックを最大8まで威力に加算する。',tip:'突進の前にブロックを削ろう。'},
 {kind:'fight',place:'高速道路跡地',name:'加速能力者',hp:78,extra:4,trait:'加速',
  moves:[[4,3],[6,3],[0]],rule:'3ターンごとに攻撃を休み、以降の全ヒットの威力を1上げる。',tip:'脱力や反撃が多段攻撃に有効。'},
 {kind:'boss',place:'都市中枢',name:'重力干渉者',hp:150,finalHP:330,soloHP:510,trait:'重力崩壊',
  summons:['瓦礫','瓦礫','瓦礫'],summonHP:Math.ceil(6*enemyScale),
  moves:[[-3*rubbleArmor,1,{name:'重力解放'}],[8,2,{name:'引力弾'}],[14,1,{name:'重圧'}],[12,1,{name:'重力崩壊'}]],
  rule:'瓦礫1個につき、毎ターン本体のブロック＋'+rubbleArmor+'。《重力崩壊》の威力も1個につき5上がる。',
  tip:'瓦礫を壊すと本体に3ダメージ。大技の直前でも間に合う。'},
 {kind:'fight',place:'浸食植物園',name:'再生する角獣',hp:51,trait:'急速再生',
  moves:[[9],[13],[-5]],rule:'そのターンに失ったHPが12未満なら、行動後にHPを6回復する。',tip:'1ターンにHPを12以上削ると再生を阻止。'},
 {kind:'fight',place:'水没した駅',name:'溺れる残響',hp:44,trait:'記憶喪失',
  moves:[[9],[5,2],[13]],rule:'1手目の攻撃でHPを失うと次のドローが2枚減る。3手ごとに繰り返す。',tip:'忘却の一撃はブロックで防げる。'},
 {kind:'fight',place:'監視街区',name:'監視網の亡霊',hp:48,trait:'行動解析',
  moves:[[7],[8],[-8]],rule:'そのターンに使ったカードが3枚を超えると、超過1枚ごとに攻撃力＋3。最大＋12。',tip:'4枚目からは予告を見ながら使おう。'},
 {kind:'fight',place:'時計塔広場',name:'逆行時計',hp:55,trait:'時限崩壊',
  moves:[[7],[-6],[22]],rule:'3手目は大技。大技のターンにHPを12以上削ると威力が16下がる。',tip:'3手目に火力を集中しよう。'},
 {kind:'elite',place:'変電所',name:'赤雷の執行者',hp:105,trait:'通電',
  moves:[[13,1,{name:'雷撃'}],[7,2,{name:'双雷'}],[0,1,{name:'蓄電',strength:2}],[21,1,{name:'赤雷一閃'}]],
  discharge:[4,5,{name:'雷獄放電'}],
  rule:'攻撃でHPを失うと通電Lvが1上昇（連撃でも1回）。1Lvにつき各ヒット＋2。完全防御で解除。蓄電は筋力＋2、通電Lvは維持。',
  tip:'Lv3で次の行動が雷獄放電（4×5）に変化。筋力は有効、通電補正はなし。放電後はLv0に戻る。'},
 {kind:'elite',place:'地下鉄の廃線',name:'追跡する双獣',hp:30,members:['赤牙','蒼牙','白牙','黒牙'],trait:'番の絆',
  moves:[[12],[-9],[6,1,{name:'連携'}]],
  support:[[0,1,{strength:0,packGuard:4}],[4,1,{rend:true}]],
  frenzy:[6,2,{name:'狂暴化'}],
  rule:'赤牙と蒼牙は攻撃と防御、白牙と黒牙は全体防御と裂傷攻撃を交代。3手目は全員で連携攻撃。相方を失った個体は全行動が6×2の連撃に変わる。',
  tip:'赤牙と蒼牙、白牙と黒牙をそれぞれ同じターンに倒すと狂暴化の連撃を回避できる。'},
 {kind:'elite',place:'製鉄所跡',name:'鋼殻の番人',hp:120,extra:8,trait:'溶鉱炉',
  moves:[[-18,1,{name:'鋼殻展開'}],[19,1,{name:'溶鉄突進'}],[7,2,{name:'灼熱拳'}]],
  overload:[30,1,{name:'炉心爆発',explode:true}],cooldown:[0,1,{name:'強制冷却',strength:0,cooling:true}],
  rule:'溶鉄突進後、残った装甲1につき炉心温度＋5%。完全破壊で突進の威力−12、温度−25%、以降の基礎装甲−3（下限9）。温度25%ごとに装甲＋3、通常攻撃は各ヒット＋2。',
  tip:'100%で次の行動は炉心爆発。30ダメージと火傷2枚の後、温度が0%になり1ターン停止。装甲劣化は残る。'},
 {kind:'elite',place:'環状高架橋',name:'音速の残影',hp:100,trait:'残像加速',
  moves:[[5,3,{name:'疾風連撃'}],[4,4,{name:'残影乱舞'}],[7,2,{name:'閃光脚'}]],
  rule:'加速Lvごとに攻撃回数＋1（最大Lv3）。このターンに削ったHPが15未満なら次ターンから1段階加速。15以上で即座に1段階、30以上で2段階減速。',
  tip:'Lv0を下回る分は今回だけ攻撃回数を減らす。Lv0でHPを30削れば閃光脚を中断できる。'},
 {kind:'elite',place:'真紅の劇場',name:'夜宴の伯爵',hp:108,trait:'鮮血の饗宴',
  moves:[[14,1,{name:'吸血の牙'}],[7,2,{name:'紅蓮の爪'}],[-12,1,{name:'夜の帳'}],[19,1,{name:'血染めの一撃'}]],
  awakening:[0,1,{name:'鮮血の覚醒',strength:3,maxGain:10}],
  rule:'奪ったHPと同量を回復し、満タンでも血液を蓄積（1行動で最大12）。血液20で次の行動が鮮血の覚醒に変化。全消費して筋力＋3、最大HP＋10、HPを10回復。',
  tip:'1ターンに伯爵のHPを10／20／30削ると血液が合計3／6／9流出。覚醒の予告中でも血液を20未満にすれば通常行動に戻る。'},
 {kind:'elite',place:'鏡面回廊',name:'鏡界の魔女',hp:110,trait:'鏡界展開',
  summons:['紅鏡','蒼鏡'],summonHP:Math.ceil(30*enemyScale),
  moves:[[-8,1,{name:'鏡界展開'}],[7,1,{name:'鏡写し'}],[10,1,{name:'幻惑の光'}],[0,1,{name:'魔鏡吸収',strength:0,perMirror:12}]],
  rule:'HP'+Math.ceil(30*enemyScale)+'の紅鏡と蒼鏡を召喚。2・3手目に魔女がそのターンに失ったHPを記録し、敵の行動時に反射。紅鏡は最大の単発ダメージの半分（切り捨て）、蒼鏡はHPを削った攻撃1ヒットにつき2。各上限12の記録値を'+enemyAttackScale+'倍して反射。',
  tip:'鏡を壊せば記録も消える。4手目は反射せず、残った鏡を消費して1枚につきHPを12回復。'},
 {kind:'boss',place:'天頂送信塔',name:'日輪天使アウル',hp:208,finalHP:312,soloHP:490,trait:'双翼の太陽',
  wings:['裁きの翼','慈愛の翼'],wingHP:50,
  moves:[[12,1,{name:'陽光の槍'}],[-25,1,{name:'日輪の加護'}],[6,3,{name:'光の雨'}],[24,1,{name:'太陽神罰'}],[12,1,{name:'日輪昇華',strength:2}]],
  fallen:[[18,1,{name:'灼熱の剣'}],[7,3,{name:'燃え盛る光輪'}],[30,1,{name:'超新星'}],[0,1,{name:'残照',strength:2}]],
  rule:'裁きの翼は攻撃、慈愛の翼は本体の防御と回復を担う。片翼になると残った翼が強くなる。',
  tip:'本体を倒せば勝利。両翼を同じターンに壊すと、翼の力を継承させずに済む。'},
 {kind:'boss',place:'月影の聖域',name:'月蝕女王ルナ',hp:180,finalHP:318,soloHP:560,trait:'月の満ち欠け',
  moves:[[18,1,{name:'新月',effect:'双方の与ダメージ半減'}],[6,2,{name:'上弦の月',effect:'エネルギー＋1・ドロー＋1 ／ ルナの攻撃回数＋1'}],[20,1,{name:'満月',strength:2,effect:'双方の与ダメージ＋50% ／ 攻撃後に筋力＋2'}],[-16,1,{name:'下弦の月',effect:'双方のブロック＋50% ／ 残った防御を持ち越す'}],[0,1,{name:'皆既月蝕',strength:0,effect:'エネルギー＋2 ／ カード使用ごとにHPを2失う'}]],
  rule:'月相は毎ターン変わる。新月では敵味方のダメージが半分、満月では1.5倍になる。',
  tip:'《月詠み》で次の月相を1回だけ飛ばせる。満月を飛ばすとルナの筋力も上がらない。'},
 {kind:'boss',place:'崩壊した中央大橋',name:'黒鉄の剣聖・ガイウス',hp:220,finalHP:300,soloHP:533,trait:'剣聖の構え',postureStep:12,
  moves:[[6,3,{name:'連斬・黒鉄',stance:'攻'}],[0,1,{name:'鉄壁・返し刃',stance:'守',parry:25,strength:0}],[32,1,{name:'断罪の大剣',stance:'居合',heavy:true}],[0,1,{name:'戦鬼の咆哮',stance:'戦鬼',strength:3,restore:10}]],
  asura:[[8,3,{name:'修羅連斬',stance:'修羅'}],[35,1,{name:'断罪の大剣',stance:'居合',heavy:true}],[12,2,{name:'双刃断ち',stance:'修羅'}],[0,1,{name:'戦鬼の咆哮',stance:'戦鬼',strength:3,restore:10}]],
  rule:'体勢0で行動中止。次の自ターン終了まで与ダメージ1.3倍。崩壊ごとに体勢上限＋5（最大＋15）。',
  tip:'完全防御で体勢−10。居合を防ぎ切ると−20。余るブロックが5以下ならさらに−5。'}
];
// Local index 0–7: regular, 8–13: elite, 14–17: boss.
const tideNames=['干潮','増水','満潮'];
const songDurability=50;
const serpentHeads=[
 {name:'剛牙',hp:150,protect:15,moves:[[26],[16],[-20]]},
 {name:'乱牙',hp:130,protect:10,moves:[[-15],[3,5],[3,10]]}
];
const ocean=[
 ['深淵の捕食者','満潮に連撃。',11,13,7],
 ['漂流する実験体','干潮に受けるダメージが1.5倍。',8,16,18],
 ['電撃クラゲ','満潮中に直接攻撃を受けると2ダメージを返す。',12,-12,13],
 ['腐食ヒルの群れ','増水時に与えたHPダメージを吸収。',9,18,12],
 ['潜水作業兵','干潮時に装甲を修復。',-22,17,15],
 ['水晶甲殻種','満潮時に強固な殻を閉じる。',16,14,-32],
 ['歌う人魚','増水時の被弾で次のドローが2枚減る。',11,10,18],
 ['浮遊機雷','開幕に時限爆弾。満潮時に自爆。',6,9,19],
 ['水門の守護者','満潮を1ターン延長し、大洪水を放つ。大洪水の後、水圧蓄積で筋力＋2。排水で阻止できる。',-25,22,10],
 ['双頭海蛇','片方を倒すと生存頭に防御（剛牙15・乱牙10）。次のターン終了時に倒れた頭がHP50%で何度でも再生する。両頭が生きて満潮を終えると双頭共鳴で剛牙の筋力＋2、乱牙の連撃＋2回（最大＋6回）。'],
 ['失敗作No.09','水位変化で筋力＋2。筋力4から増殖体（水位変化時にHP20回復、満潮終了時に感染1枚）、8から変異体（感染2枚）、12から完全体（毎ターン感染2枚、全攻撃が2連撃）。',16,19,22],
 ['深海の歌姫','音符は1個'+songDurability+'。HPダメージで破壊し、干潮・増水の完全防御でも反響で15削る。満潮までに全破壊すると声枯れで鎮魂歌を中断し、歌姫に弱体2ターン。高音域で次の詠唱は音符＋1個（最大5個）。',18,15,15],
 ['装甲潜航艇','増水で40ブロックを得て魚雷を4発装填。潜航ごとに1発増加（最大6発）。魚雷を壊すたび浸水＋1。浸水3で潜航時の防御が35、6で20、9以上で毎ターン終了時にHPを10失う。',24,0,10],
 ['渦潮の魔人','干潮の終了時に手札の左端、増水の終了時に両端を吸収。「渦潮の中心」で吸収時の基本コスト合計×5ブロックを獲得。満潮に吸収したカードを返し、そのターンは0コスト。',20,24,25],
 ['深海母体リヴァイア','干潮に眷属を2体呼び、満潮の行動後に生き残った眷属を食べて強くなる。',22,-30,8],
 ['溺没の聖女ネレイス','呼吸は増水の終わりに1、満潮の終わりに2減る。0になると溺水し、HP−10、次のドロー−1枚。',18,12,8],
 ['水葬機関ノーチラス','干潮はターン終了まで霊体化し、1ヒットのダメージは最大1。軽減した分だけ霊魂がたまる。',22,14,8],
 ['海淵の王ダゴン','攻撃でこちらがHPを失うと威厳＋1、完全防御で−1。威厳が高いほど満潮の攻撃が強くなる。',20,10,25]
];
const circuits=[
 ['監視執行機','増幅','本体の攻撃力＋6、毎ターンさらに＋2。','本体の筋力−3'],
 ['白銀の衛兵','防壁','本体への通常攻撃を50%軽減。毎ターン15ブロック。','本体のブロック全解除・弱体2'],
 ['医療管理機','修復','毎ターン本体のHPを25回復し、弱体・脱力・拘束・凍結・傷を解除。','本体に30ダメージ'],
 ['狙撃型ドローン','照準','3ターンかけてロックオンし、狙撃の威力＋30。','ロックオン解除・本体の次の攻撃を中止'],
 ['量産型天使','分身','毎ターン6×2の追撃。','本体に20ダメージ・脱力1'],
 ['電磁拘束兵','妨害','毎ターン手札1枚を封印。','封印解除・2枚ドロー'],
 ['自律砲台','副砲','毎ターン4×3、3ターンごとに4×6の一斉射撃。','誘爆で本体に25ダメージ'],
 ['廃棄処理機','燃料','3ターン目に燃料を消費して自爆し、本体の攻撃威力＋35。','早期誘爆で本体に40ダメージ'],
 ['六翼の裁定者','攻撃翼 防御翼 裁定翼','各対のHP半分と0で1枚ずつ破壊。破翼の衝撃で初回のみ1枚につき本体に10ダメージ。'],
 ['双極の守護者','増幅 防壁','増幅と防壁を交互に切り替える。稼働中の装置は被ダメージ半減、休止中は1.5倍。'],
 ['処刑機構・GUILTY','処刑','3ターンごとに処刑執行。装置の残りHPが101以上で60、51～100で40、50以下で20ダメージ。'],
 ['統制官・ORDER','増幅 修復','2ターンごとに左右の命令が変化。各装置に1ターンで50ダメージを与えると、そのターンの命令を遮断。'],
 ['機械聖母・MARIA','修復 副砲','修復装置が本体を最大40回復。余った修復量10につき副砲の追撃が1発増加（基本2発、最大6発）。'],
 ['暴走機兵・RAGE','動力 動力','動力装置は各攻撃＋4・毎ターン出力＋15。出力100で殲滅駆動。装置に累計25ダメージを与えるごとに出力−10。'],
 ['都市統括AI・EDEN','データ侵食','カードを6枚使うたび、捨て札に《斜陽》を1枚追加。手札に残すとターン終了時にダメージを受ける。'],
 ['最終執行者・JUSTICE','防壁 副砲','1ターンにカードを12枚使うと、12枚目の効果が終わった後にターンが強制終了する。協力時は全員で数え、仲間1人につき上限＋6枚。'],
 ['永久機関・INFINITY','修復','全4形態。第1〜第3形態はHPが0になると停止し、ターン終了後に次の形態で復活する。最後は心臓を壊すと勝利。'],
 ['創造主・GENESIS','防壁 増幅','装置が残ったまま換装されると本体が回復・強化される。創造エネルギー100で大技《天地創造》。']
];
for(const sector of [2,3]){
 const sea=sector===2;
 (sea?ocean:circuits).forEach((row,local)=>{
   const kind=local<8?'fight':local<14?'elite':'boss';
   const genesis=!sea&&local===17?{
     moves:[[28,1,{name:'創世光線'}],[9,3,{name:'多重演算'}],[-50,1,{name:'世界構築',strength:2}],[40,1,{name:'神罰',condition:'down'}]],
     reshape:[[32,1,{name:'再編光線'}],[7,4,{name:'多重創造'}],[-60,1,{name:'世界再構築',strength:3}],[45,1,{name:'終末演算',condition:'frail'}]],
     ending:[[35,1,{name:'神の宣告',strength:3}],[10,4,{name:'天地断絶'}],[55,1,{name:'終焉の光',condition:'frail'}]],
     slots:[['防壁','修復','妨害','増幅','副砲','動力'],['増幅','副砲','動力','防壁','修復','妨害']],
     expanded:[['防壁','増幅','動力','妨害','防壁','副砲','修復'],['修復','動力','妨害','増幅','副砲','修復','防壁'],['副砲','妨害','増幅','動力','修復','防壁','増幅']],
     power:{防壁:[40,50,60],増幅:[6,8,10],修復:[40,50,60],副砲:[6,8,10],妨害:[1,1,2],動力:[2,3,4]},
     cores:['創世核','生命核','終末核']
   }:null;
   const infinity=!sea&&local===16?{
     moves:[[12,1,{name:'小攻撃'}],[12,1,{name:'小攻撃'}],[32,1,{name:'大攻撃'}]],
     replication:[[24,1,{name:'共鳴光線'}],[-35,1,{name:'増殖命令',strength:2}],[8,3,{name:'多重照射'}],[30,1,{name:'同期演算'}]],
     cloneHP:60,cloneLimit:3,
     solid:[[32,1,{name:'次元切断'}],[25,1,{name:'位相転換',strength:2,shift:true}]],
     spectral:[[24,1,{name:'位相干渉'}],[12,3,{name:'多重次元切断'}],[50,1,{name:'空間侵食',phaseFrail:true}],[16,4,{name:'次元崩壊'}],[80,1,{name:'存在消滅'}]],
     final:[[32,1,{name:'終焉光線'}],[6,5,{name:'無限連撃'}],[-50,1,{name:'永久機関',strength:3}],[48,1,{name:'無限終焉',phaseFrail:true}]],
     health:infinityHealth,hp:infinityHealth[0].body,soloHP:infinityHealth.at(-1).body,
     names:[row[0],'増殖機関・INFINITY','超越機関・INFINITY','無限機関・INFINITY']
   }:null;
   const justice=!sea&&local===15?{
     solo:{hp:4224,attackRate:.55},
     deviceHP:[160,140],
     moves:[[26,1,{name:'執行剣'}],[10,3,{name:'断罪連撃'}],[-45,1,{name:'正義の布告',strength:2}],[40,1,{name:'判決執行',verdict:true}]],
     absolute:[[32,1,{name:'絶対断罪'}],[8,4,{name:'無慈悲なる執行'}],[45,1,{name:'最終判決',converge:true}]]
   }:null;
   const eden=!sea&&local===14?{
     opening:[0,0,{name:'権限剥奪',lockdown:99,inflicts:true}],
     moves:[[28,1,{name:'監視光線'}],[10,3,{name:'多重掃討'}],[-50,1,{name:'都市防衛'}],[0,1,{name:'日没宣言',strength:3,sunset:true}]],
     night:[[32,1,{name:'終末光線'}],[20,1,{name:'黄昏の審判',judgment:true}],[0,1,{name:'永久夜',strength:3,sunset:true}]]
   }:null;
   const maria=!sea&&local===12?{
     deviceHP:[160,150],cost:60,
     moves:[[16,1,{name:'慈愛の光'}],[-35,1,{name:'聖域展開'}],[8,2,{name:'裁きの光輪'}],[24,1,{name:'浄化命令',purify:true}]],
     fallen:[[32,1,{name:'聖裁の光'}],[-40,1,{name:'拒絶の翼',strength:3}],[10,4,{name:'断罪の雨'}],[45,1,{name:'最期の祈り'}]]
   }:null;
   const drive=!sea&&local===13?{
     deviceHP:150,leakStep:25,leak:10,blast:[20,30,40,50,70],
     levels:['通常駆動','高速駆動','過剰駆動','臨界駆動','OVERDRIVE'],
     moves:[[18,1,{name:'鋼鉄拳'}],[7,2,{name:'連続破砕'}],[22,1,{name:'重機砲'}],[6,2,{name:'臨界連撃'}]],
     overdrive:[10,5,{name:'殲滅駆動',overdrive:true,strength:3}],
     berserk:[[30,1,{name:'暴走突進'}],[8,4,{name:'狂乱連撃'}],[45,1,{name:'限界突破'}]]
   }:null;
   const command=!sea&&local===11?{
     deviceHP:150,cutoff:50,programs:['増幅','修復','防壁','妨害'],
     moves:[[20,1,{name:'制圧命令'}],[8,2,{name:'連続命令'}],[22,1,{name:'監視命令'}],[30,1,{name:'排除命令'}]],
     error:[[12,3,{name:'異常出力'}],[-35,1,{name:'自己修正',strength:3}],[42,1,{name:'暴走演算'}],[0,0,{name:'処理落ち',crashDamage:30}]]
   }:null;
   const guilty=!sea&&local===10?{
     deviceHP:150,bomb:20,returnDamage:50,
     moves:[[22,1,{name:'罪状認定'}],[10,2,{name:'拘束執行',guard:30}],[18,1,{name:'死刑宣告'}]]
   }:null;
   const poles=!sea&&local===9?{
     deviceHP:120,shield:60,boost:8,
     moves:[[24,1,{name:'極光砲'}],[12,2,{name:'防壁展開'}],[24,1,{name:'極光砲'}],
            [12,2,{name:'防壁展開'}],[30,1,{name:'双極砲'}],[12,2,{name:'防壁展開'}]],
     broken:[[24,1,{name:'機械拳'}],[9,3,{name:'連続打撃'}],[36,1,{name:'強制駆動',strength:2}]]
   }:null;
   const judge=!sea&&local===8?{
     wingHP:100,
     moves:[[18,1,{name:'裁定の光槍'}],[9,2,{name:'聖剣連斬'}],[26,1,{name:'断罪の一撃'}]],
     fallen:[[28,1,{name:'堕天の剣'}],[10,3,{name:'断罪連斬'}],[42,1,{name:'最終裁定'}]]
   }:null;
   const sluice=sea&&local===8;
   const heads=sea&&local===9?serpentHeads:null;
   const evolution=sea&&local===10;
   const song=sea&&local===11?{durability:songDurability,opening:3,limit:5,echo:15}:null;
   const submarine=sea&&local===12;
   const vortex=sea&&local===13;
   const brood=sea&&local===14?{
     hp:[15,25,40],rage:[3,5,8],reverse:[5,15,30],awakeMoves:[[28],[-40],[9,4]],
     names:['紅・捕食種','蒼・守護種','翠・寄生種'],ages:['卵','幼体','成体'],
     meals:['筋力＋2','HP回復30','最大HP・HP＋20']
   }:null;
   const hp=maria?500:drive?550:command?520:guilty?500:poles?550:judge?500:submarine||vortex?280:evolution||song?250:heads?heads[0].hp+heads[1].hp:sluice?220:kind==='boss'?(sea?[550,480,540,560]:[900,850,infinity?.hp[0],1000])[local-14]:
     (sea?[102,132]:[375,170])[local<8?0:1];
   // New solo campaigns scale the core only. Keep hp for co-op and earlier saves.
   const soloHP=kind==='boss'?(sea?[960,960,1120,1180]:[3000,3200,infinity?.soloHP[0],2650])[local-14]:undefined;
   const hpPerFloor=maria||drive||command||guilty||poles||judge||kind==='boss'?0:kind==='fight'?(sea?4.5:10):3;
   const power=local<14?16:20;
   const hits=sea?({0:3,8:3,11:3,14:4,15:3,16:4}[local]||1):1;
   const moves=genesis?genesis.moves:infinity?infinity.moves:justice?justice.moves:eden?eden.moves:maria?maria.moves:drive?drive.moves:command?command.moves:guilty?guilty.moves:poles?poles.moves:judge?judge.moves:heads?heads[0].moves:sea?[[row[2]],[row[3],local===17?2:1],[row[4],hits]]:
     [[power],[Math.ceil(power*.55),2],[power+6]];
   if(sluice)moves.push([42]);
   const devices=sea||eden?[]:row[1].split(' ');
   encounters.push({sector,local,kind,name:row[0],hp,hpPerFloor,finalHP:hp,soloHP,moves,devices,genesis,infinity,justice,eden,maria,drive,command,guilty,poles,judge,sluice,heads,evolution,song,submarine,vortex,brood,nereis:sea&&local===15,nautilus:sea&&local===16,dagon:sea&&local===17,
     place:sea?['水没駅','海底研究棟','深淵水槽'][local<8?0:local<14?1:2]:['浮遊回廊','監視塔','中枢演算室'][local<8?0:local<14?1:2],
     trait:sea?'潮汐・'+['捕食','露出','放電','吸血','修復','硬化','忘却','自爆','閉門','双牙','変異','歌声','潜航','渦潮','眷属','呼吸','霊魂','王の威厳'][local]:genesis?'天地創造':infinity?'無限再起動':justice?'強制執行':eden?row[1]:judge?'天罰執行':drive?'殲滅駆動':'制御・'+devices.join('・'),
     feedback:sea?undefined:row[3],
     rule:sea?row[1]:row[2]+(row[3]?' 装置破壊時に'+row[3]+'。':''),
     tip:genesis?'換装が近い装置から壊そう。1基につき創造エネルギー−20。':
       infinity?'スキルを使うたびに本体の筋力＋2。第2形態になると、この増加分は消える。':
       justice?'使用枚数は毎ターン0枚に戻る。上限が近づいたら先に防御しよう。':
       eden?'《斜陽》は最初は1枚3ダメージ。日没のたびに倍になる。':
       maria?[
         '本体を倒せば勝利。',
         '修復装置のHPが120／80／40以下で回復量30／20／10。破壊で本体の防御消失・弱体2。初回は自分のHPも20回復。',
         '副砲のHPが100／50以下で威力5／4。破壊で本体に20＋追加弾数×10の固定ダメージ。',
         '浄化命令で弱体と脱力を各2解除。',
         '片方を壊すと2ターン後に本体のHPを60消費し、HP半分で再建。各装置1回まで。再建中は攻撃と修復が停止。',
         '両方壊すと本体に40固定ダメージ・防御消失・行動中止。最後に壊した装置を継承し、修復なら毎ターン15回復、副砲なら攻撃後に6×2の追撃。'
       ].join('\n'):
       drive?[
         '出力25／50／75で攻撃＋3／6／9。75以上で連撃＋1回。',
         '殲滅駆動は10×5＋動力補正。被弾で弱体2。発射後に筋力＋3、出力0。翌ターンは行動・供給停止、本体へのダメージ1.5倍。',
         '装置破壊で出力に応じて本体に20／30／40／50／70固定ダメージ・防御消失・脱力2・出力−30。出力100で壊すと出力0・弱体2・行動中止。',
         '残り1基で攻撃＋6、出力＋20、毎ターン自傷10。',
         '全壊で行動中止。以後は30→8×4→45を繰り返し、毎回HP−25・筋力＋3。'
       ].join('\n'):
       command?[
         '増幅で攻撃＋10、修復でHP＋35、防壁で40ブロック、妨害で毎ターン山札に混乱1枚。',
         '命令交換時に両機稼働で統制＋1。3で筋力＋4・各装置50回復・本体50ブロック。統制は0に戻る。',
         '装置破壊で統制−1。増幅なら筋力−4・脱力2、修復なら50ダメージ、防壁なら防御消失・弱体3、妨害なら混乱全除去・2枚ドロー・エネルギー＋1。',
         '次の交換から残る装置が両命令を実行（攻撃＋6／20回復／防御25／混乱は交換時のみ）。',
         '両方壊すと本体に40ダメージ・防御消失・行動中止。以後は12×3→防御35・筋力＋3→42→自身に30ダメージ。'
       ].join('\n'):
       guilty?[
         '本体を倒せば勝利。',
         '周期の初めに時限爆弾を配布。3ターン後に20ダメージ。2エネルギーで解除し、装置に50固定ダメージ。',
         '処刑後は装置が全回復。被弾で有罪判決＋1。1・2回目は筋力＋2、3回目は次の処刑＋20。',
         '装置破壊で爆弾解除。本体に30固定ダメージ・防御消失・弱体2。残り1ターンで壊すと50ダメージになり、行動も中止。',
         '翌ターンは本体に40ブロック。装置は最大HPを30減らして再建。4回破壊で永久停止。'
       ].join('\n'):
       poles?[
         '本体を倒せば勝利。',
         '増幅中は攻撃＋8。本体へのダメージは1.5倍。',
         '防壁中は60ブロック。残り10ごとに次の砲撃＋2。壊すと本体に20固定ダメージ・脱力1。',
         '片方を破壊すると残る装置が暴走。増幅なら攻撃後に筋力＋2、防壁なら毎回残量の半分を回復。',
         '両方壊すと本体に50固定ダメージ・防御消失・弱体2・脱力2・行動中止。以後は24→9×3→36と筋力＋2。'
       ].join('\n'):
       judge?[
         '攻撃翼1枚で攻撃＋3。全壊で筋力−2・脱力2。',
         '防御翼1枚で通常攻撃を20%軽減、毎ターン10ブロック。全壊でブロック消失・弱体2。',
         '裁定翼1枚で裁定＋1。6で天罰執行（12×3）。全壊で天罰中断・裁定リセット・本体に30ダメージ。',
         '4ターンごとに全壊した1対をHP半分で再建し、本体に30ブロック。裁定→防御→攻撃の順で各対1回まで。天罰と重なると翌ターンに延期。',
         '全翼を失うと本体に40ダメージ・ブロック消失・弱体2・脱力2・行動中止。',
         '堕天後は28→10×3→42を繰り返し、行動後に筋力＋2。'
       ].join('\n'):
       sea&&local===17?'1ターンにダゴンのHPを40削ると威厳−1、80削るとさらに−1。0で次の行動を中止。':
       sea&&local===16?'霊魂60で暴走し、本体に60ダメージと弱体2を与えて行動を止める。暴走後も霊体化は続く。':
       sea&&local===15?'1ターンに敵のHPを30削るか、攻撃を完全に防ぐと呼吸＋1。両方達成すれば＋2。':
       brood?'眷属を倒すと本体にもダメージ。ただし本体の次の攻撃が強くなる。':
       vortex?'満潮は25＋吸収枚数×10。3枚で大渦潮になり、返却時にエネルギー＋1、攻撃後に魔人の筋力＋3。':
       submarine?'ソナーで装甲解除・魚雷1発破壊。捕捉後は潜航中にHPを15削るごとにもう1発破壊。全破壊で誘爆20ダメージ、浮上時に弱体1T・発射中止。':
       song?'鎮魂歌は3連撃。音符2個以上で被弾するとドローとエネルギーが各−1。詠唱成功で筋力＋3。':
       evolution?'開幕の手札に感染1枚。感染を使うと敵の筋力−3（最低0）。進化の境界を下回ると即座に退化する。':
       heads?'牙の失速：乱牙に脱力を与えると攻撃回数も30%減少（端数切り捨て）。両頭を均等に削ろう。':
       sluice?'《水門操作》で水位を下げると予告も変化。大洪水を止めて筋力上昇を防ごう。':
       sea?row[1]:kind==='fight'?row[2]+' 逆流で'+row[3]+'。':'本体撃破で勝利。'+row[2]});
 });
}
function groupSize(fights,roll){
 if(fights<4)return roll<40?1:2;
 return roll<20?1:roll<65?2:roll<90?3:4;
}
function nextTide(g,e=g.enemies[0]){
 const i=g.foe.local,t=g.tide;
 if(g.foe.nereis&&t===2)return !e.surfaced&&e.highRound<(e.eternal?3:1)?2:0;
 if(i===8&&t===2&&!g.extended)return 2;
 return (t+(g.foe.dagon&&e.inverted?2:1))%3;
}
function mutationForm(str){
 return str>=12?'完全体':str>=8?'変異体':str>=4?'増殖体':'未完成体';
}
function mariaPlan(g,e,maria,move){
 const [core,repair,gun]=g.enemies;
 const {restore,heal,excess,rounds,power,rebuild,waiting}=g.mariaState();
 const index=core.mariaStep%4;
 let value=0,hits=0,notice='';
 if(e.device){
   if(!e.hp||rebuild)move.support='機能停止';
   else if(e===repair){
     move.support='修復＋'+restore;
     move.threshold=e.hp-(restore/10-1)*40;
     notice='回復予定 '+heal+' ・ 余剰 '+excess;
   }else{
     value=power;hits=2+rounds;move.name='追撃';
     move.threshold=e.hp-(power-4)*50;
     move.rounds=rounds;
     notice='追加'+rounds+'発 ・ 誘爆'+(20+10*rounds);
   }
   return {index,value,hits,notice};
 }
 if(core.fallenOn===g.turn){
   move.interrupted=true;move.name='最期の慈愛';
 }else if(rebuild){
   move.reviveDevice=rebuild.i;move.name='聖母の再生';
   notice=rebuild.name+'再建 ・ 本体HP−'+maria.cost;
 }else{
   const fallen=core.fallenOn!=null;
   const action=(fallen?maria.fallen:maria.moves)[index];
   [value,hits]=action;
   Object.assign(move,action[2]);
   if(fallen){
     if(core.inherited===gun.device&&value>0){move.follow=2;move.followPower=enemyPower(6,g)}
     notice=core.inherited===repair.device?'慈愛の継承 ・ 回復＋15':'殲滅の継承';
   }else if(waiting){
     const left=waiting.reviveTurn-g.turn;
     notice=left>0?waiting.name+'再建まで '+left+'T':'再建に必要なHP不足';
   }else if(move.purify)notice='弱体・脱力を各2解除';
 }
 return {index:move.interrupted||rebuild?-1:index,value,hits,notice,heal};
}
function drivePlan(g,e,drive,move){
 const core=g.enemies[0],{count,tier,boost,feed,blast,cooling,selfDestruct}=g.driveState();
 if(e.device){
   const leak=drive.leakStep-e.leakProgress;
   move.support=count===1?(selfDestruct?'片肺運転 ・ 自壊予定':'片肺運転 ・ 自傷10'):'攻撃＋4 ・ 出力＋'+(feed/2);
   return {index:0,value:0,hits:0,notice:'漏出まで'+leak+' ・ 誘爆'+blast};
 }
 if(core.stalledOn===g.turn){
   move.interrupted=true;
   move.name=core.berserkOn!=null?'限界突破・BERSERK':'臨界爆発';
   return {index:-1,value:0,hits:0,notice:'行動中止'};
 }
 if(core.berserkOn!=null){
   const index=(g.turn-core.berserkOn-1)%drive.berserk.length;
   const [value,hits,action]=drive.berserk[index];
   Object.assign(move,action,{burnLife:true,strength:3});
   return {index,value,hits,notice:'生命燃焼 ・ 自傷25'};
 }
 if(cooling){
   move.cooling=true;
   return {index:-1,value:0,hits:0,notice:'本体の被ダメージ1.5倍'};
 }
 if(core.output===100){
   const [base,hits,action]=drive.overdrive;
   Object.assign(move,action);
   return {index:-1,value:base+boost,hits,notice:'発射後に強制冷却'};
 }
 const index=core.driveStep%drive.moves.length;
 const [base,hits,action]=drive.moves[index];
 Object.assign(move,action);
 const imminent=core.output+feed>=100;
 return {index,value:base+boost+3*tier,hits:hits+Number(tier===3&&hits>1),
   notice:imminent?'次ターン 殲滅駆動':'出力＋'+feed};
}
function commandPlan(g,e,spec,move){
 const [core,...devices]=g.enemies;
 if(e.device){
   const programs=g.commandPrograms(e);
   const next=g.commandPrograms(e,g.nextCommandTurn());
   const remaining=Math.max(0,spec.command.cutoff-e.taken);
   const dual=programs.length===2;
   const labels={増幅:dual?'攻撃＋6':'攻撃＋10',修復:dual?'回復20':'回復35',
     防壁:dual?'防御25':'防御40',妨害:dual&&g.turn%2?'混乱待機':'混乱1枚'};
   move.support=remaining?programs.map(name=>labels[name]).join('・'):'命令遮断';
   move.next=next.join('＋');
   return {index:0,value:0,hits:1,notice:remaining?'遮断まで '+remaining:'今ターン停止'};
 }
 if(core.errorTurn===g.turn){
   move.interrupted=true;move.name='統制崩壊';
   return {index:-1,value:0,hits:0,notice:'全命令停止'};
 }
 const error=core.errorTurn!=null;
 const index=(error?g.turn-core.errorTurn-1:g.turn-1)%4;
 const [base,hits,action]=(error?spec.command.error:spec.moves)[index];
 Object.assign(move,action);
 if(error)return {index,value:base,hits,notice:move.crashDamage?'自身に30ダメージ':''};
 const active=devices.filter(d=>d.hp&&d.taken<spec.command.cutoff);
 const programs=active.flatMap(d=>g.commandPrograms(d));
 const dual=core.dualFrom<=g.turn;
 const swap=g.turn%2===0;
 const value=base+(programs.includes('増幅')?(dual?6:10):0);
 const heal=programs.includes('修復')?(dual?20:35):0;
 move.guard=programs.includes('防壁')?(dual?25:40):0;
 move.jam=programs.includes('妨害')&&(!dual||swap);
 move.control=swap&&active.length===2;
 move.enforce=move.control&&core.control===2;
 if(move.enforce){move.guard+=50;move.strength=4}
 const notice=[heal?'回復＋'+heal:'',move.enforce?'強制統制':move.control?'統制＋1':''].filter(Boolean).join(' ・ ');
 return {index,value,hits,heal,notice};
}
function guiltyPlan(g,e,spec,move){
 const [core,d]=g.enemies;
 const index=(g.turn-core.trialStart)%3;
 if(e.device){
   const power=g.executionPower();
   move.power=power;
   move.execute=!!power&&index===2;
   if(move.execute)move.name=core.verdicts===3?'最終判決':'処刑執行';
   else move.support=power?'処刑まで '+(3-index)+'T ・ 威力'+power:'処刑停止';
   const next=d.hp-100>0?d.hp-100:d.hp>50?d.hp-50:d.hp;
   return {index,value:move.execute?power:0,hits:1,notice:d.hp?'あと'+next+(d.hp>50?'で威力低下':'で停止'):''};
 }
 if(core.stoppedOn===g.turn){
   move.interrupted=true;move.name='緊急停止';
   return {index,value:0,hits:0,notice:'処刑中止'};
 }
 if(!d.hp&&d.brokenOn<g.turn&&d.breaks<4){
   move.reconstruct=true;move.guard=40;move.name='処刑装置再建';
   return {index:-1,value:0,hits:0,notice:'再建後のHP '+g.executionMax()};
 }
 const [value,hits,action]=spec.moves[index];
 Object.assign(move,action);
 return {index,value,hits,notice:d.hp?'':d.breaks===4?'処刑装置永久停止':'次ターンに再建'};
}
function polarityPlan(g,e,poles,move){
 const [core]=g.enemies;
 const {mode,solo}=g.polarity();
 const step=(g.turn-1)%poles.moves.length;
 if(e.device){
   move.support=e.device===mode?'稼働 ・ 被ダメ半減':'休止 ・ 被ダメ1.5倍';
   return {index:step,value:0,hits:1,notice:''};
 }
 if(!mode){
   if(core.collapseTurn===g.turn){
     move.name='双極崩壊';move.interrupted=true;
     return {index:-1,value:0,hits:0,notice:'弱体・脱力'};
   }
   const index=(g.turn-core.collapseTurn-1)%poles.broken.length;
   const [value,hits,action]=poles.broken[index];
   Object.assign(move,action);
   return {index,value,hits,notice:'双極崩壊後'};
 }
 move.mode=mode;move.solo=solo;
 if(mode==='増幅'){
   const index=solo?0:step;
   const [power,hits,action]=poles.moves[index];
   move.name=action.name;
   if(solo)move.strength=2;
   const bonus=core.converted||0;
   return {index,value:power+poles.boost+bonus,hits,notice:'被ダメ1.5倍'+(bonus?' ・ 変換＋'+bonus:'')};
 }
 const index=solo?1:step;
 const [value,hits,action]=poles.moves[index];
 move.name=action.name;
 if(solo){
   const heal=Math.floor(core.block/2);
   return {index,value,hits,heal,notice:'防壁残量でHP＋'+heal};
 }
 move.convert=2*Math.floor(core.block/10);
 const [power,,next]=poles.moves[(step+1)%poles.moves.length];
 const base=scaledAttack(g,core,power+poles.boost+move.convert+g.futureStrength(core)+g.attackBonus);
 move.nextPower=core.down>1?reduced(base):base;
 if(g.frail>1)move.nextPower=g.incomingDamage(move.nextPower);
 return {index,value,hits,notice:'次の'+next.name+' '+move.nextPower+'（変換＋'+move.convert+'）'};
}
function sectorPlan(g,e,spec,team){
 if(spec.guilty&&g.enemies[1].boundOn!==g.turn){
   g=g.previewDeviceBinds(team);
   e=g.enemies[e.i];
 }
 if(spec.genesis||spec.infinity||spec.justice||spec.eden||spec.maria||spec.drive||spec.command||((spec.judge||spec.poles)&&!e.device)){
   g=g.previewDeviceBinds(team);
   e=g.enemies[e.i];
 }
 const i=spec.local,h=e.device?g.enemies[e.owner??0]:e,sea=spec.sector===2;
 let index=spec.sluice&&g.extended&&g.tide===2?3:sea?g.tide:(g.turn-1)%3;
 const neck=spec.heads?.[e.i];
 const move={strength:0};
 let [value,hits=1]=(neck||spec).moves[index],notice='',heal=0,delay=0,tax=0,drain=0;
 if(sea){
   notice=tideNames[g.tide]+' → '+tideNames[nextTide(g)];
   if(spec.sea){
     if(g.stage==='hermit'){
       if(e.device){
         value=0;hits=0;move.name='金庫の錠前';
         notice=index===1?'増水 ・ 被ダメージ2倍':'破壊時に本体の筋力＋5';
       }else move.name=['殻突き','殻にこもる','鋏連撃'][index];
     }
     if(g.stage==='ferryman'){
       move.name=['櫂打ち','返し波','舟底返し'][index];
       move.guard=12*(h.stakes||[]).filter(t=>t[index]==='スキル').length;
       const type=g.sea?.types?.[index];
       notice+=' ／ '+(type==='攻撃'?'追撃6':type==='パワー'?'次のドロー−1':'敵の防御＋'+move.guard);
     }
     if(g.stage==='wreck'){
       move.name=['触腕の一撃','締めつけ','船殻破砕'][index];
       const k=h.order?.[h.flood];
       if(k!=null)notice+=' ／ '+['船長','船医','機関士'][k]+(h.crew[k]==='saved'?'救助済み':index===2?' 浸水寸前':' 浸水予告');
     }
   }
   if(spec.brood){
     const b=spec.brood;
     if(e.device){
       value=0;hits=1;
       if(e.species===0&&e.age){value=6;hits=e.age===2?3:1;}
       if(e.species===1)move.coreGuard=15*e.age;
       notice='逆流 '+b.reverse[e.age]+' ／ 本能＋'+b.rage[e.age]+(index===2?' ／ 捕食で'+b.meals[e.species]:'');
     }else{
       if(h.awakeCradle)[value,hits=1]=b.awakeMoves[index];
       move.name=['深海の咆哮','母体防衛','深海捕食'][index];
       if(h.cradle)notice+=' ／ 深淵の揺籃';
       if(h.rage){
         notice+=' ／ 母性本能＋'+h.rage;
         if(value>0)move.rage=h.rage;
       }
     }
   }
   if(spec.vortex){
     const {guard,count}=g.vortexForecast(team);
     move.name=['引き潮','渦流圧縮',count===3?'大渦潮':'大渦開放'][index];
     if(index===2){
       value+=10*count;
       move.strength=count===3?3:0;
       notice='満潮 → 干潮・吸収'+count+'枚';
     }else{
       move.guard=guard;
       notice+='・満潮の基礎威力 '+(25+10*count);
     }
   }
   if(spec.submarine){
     move.name=['徹甲弾','緊急潜航','魚雷一斉発射'][index];
     if(index===0)notice='干潮 → 増水・次は魚雷'+Math.min(6,e.loadSize+1)+'発';
     if(index===1){
       move.loading=true;
       const power=scaledAttack(g,e,spec.moves[2][0]+g.futureStrength(e)+g.attackBonus);
       const shot=e.down>1?reduced(power):power;
       move.salvo=g.frail>1?g.incomingDamage(shot):shot;
       const pending=e.located&&e.bind?g.bindDamage(e,team):0;
       move.rounds=Math.max(0,e.torpedoes-Math.floor((e.sonarDamage+pending)/15));
       notice=!e.torpedoes?'誘爆・次の発射中止':e.located?'捕捉中・あと'+(15-e.sonarDamage)+'ダメージで1発破壊':'増水・ソナーで装甲解除';
     }
     if(index===2){
       hits=e.torpedoes;
       if(!hits){value=0;move.interrupted=true}
     }
   }
   if(spec.evolution){
     move.form=mutationForm(e.str);
     move.nextForm=mutationForm(e.str+2);
     move.infections=e.str>=12?2:index===2&&e.str>=4?(e.str>=8?2:1):0;
     if(e.str>=12)hits=2;
   }
   if(neck){
     if(!e.hp){value=0;hits=0;notice=''}
     else if(e.i===1&&value>0){
       hits+=e.extraHits||0;
       if(e.down){hits=Math.floor(hits*7/10);notice+='・牙の失速'}
     }
     if(index===2&&g.enemies.every(x=>x.hp))notice+='・共鳴';
   }
   if(spec.sluice){
     if(index===2)notice='満潮 → 大洪水';
     if(index===3)notice='大洪水 → 干潮・筋力＋2';
   }
   if(i===3&&index===1)drain=99;
   if((i===6||i===11)&&index===1)delay=2;
   if(spec.song){
     const pending=e.bind?g.bindDamage(e,team):0;
     const remaining=Math.ceil(Math.max(0,e.songHP-pending)/spec.song.durability);
     move.name=['前奏','間奏','深淵の鎮魂歌'][index];
     if(index===2){
       value=remaining?Math.ceil((15+10*remaining)/hits):0;
       if(!remaining)hits=0;
       if(remaining>=2)tax=delay=1;
       move.silenced=!remaining;
       move.strength=remaining?3:0;
       notice=!remaining?'歌姫に弱体2T':tax?'被弾でドロー・エネルギー−1':'追加妨害なし';
     }else if(index===1)notice='増水 → 満潮・被弾でドロー−2';
   }
   if(spec.nereis){
     const round=h.highRound;
     move.name=['海の抱擁','祈りの障壁',round===3?'終末の洗礼':round?'深海への誘い':'溺没の祈り'][index];
     if(index===1)move.guard=25;
     if(index===2){
       hits+=round;
       notice='満潮 '+(round+1)+'/'+(h.eternal?4:2)+' → '+tideNames[nextTide(g)];
       if(round===3)notice+=' ／ 溺水確定';
       else if(h.surfaced)notice+=' ／ 浮上成功';
     }
     if(h.eternal)notice='永遠の海 ／ '+notice;
   }
   if(spec.dagon){
     const king=g.previewBindTarget(e,team),rev=king.inverted;
     const next=nextTide(g,king);
     move.next=next;
     const path=['【'+tideNames[index]+'】',tideNames[next],tideNames[3-index-next]];
     notice=rev?'天地逆転 ／ '+path.reverse().join(' ← '):path.join(' → ');
     if(index===0)move.pendingDamage=e.hp-king.hp;
     if(!king.majesty){
       move.name='王権崩壊';
       move.interrupted=true;
       value=hits=0;
     }else if(index===0){
       move.name=rev?'深淵の鉾':'海王の鉾';
       if(rev)value+=4;
       move.strength=Math.min(rev?3:2,Math.max(0,10-e.str));
     }else if(index===1){
       move.name=rev?'逆流の防壁':'王の防壁';
       if(rev)value+=2;
       move.guard=rev?40:30;
     }else if(king.majesty===5){
       move.name='海王の憤怒・天地海嘯';
       move.wrath=true;
       value=rev?20:18;
       hits=3;
     }else{
       move.name=rev?'天災・大津波':'大津波';
       value+=king.majesty*5+(rev?5:0);
     }
     if(king.reverseGuard)move.reverseHeal=Math.min(king.max-king.hp,Math.floor(king.block/2));
   }
   if(spec.nautilus){
     const deep=e.deepTurn;
     const pending=g.previewBindTarget(e,team);
     move.name=(deep?['冥界砲撃','冥海装填','冥界水葬魚雷']:['幽霊砲撃','水葬準備','水葬魚雷'])[index];
     if(e.deep)notice='冥海航行 ／ '+notice;
     if(index===2)hits=e.torpedoes;
     else if(deep)value+=4;
     if(index===1){
       const power=scaledAttack(g,e,spec.moves[2][0]+g.futureStrength(e)+g.attackBonus);
       const shot=e.down>1?reduced(power):power;
       move.salvo=g.frail>1?g.incomingDamage(shot):shot;
       move.rounds=pending.torpedoes;
       notice+=e.torpedoes===2?' ／ 破壊上限':' ／ あと'+(15-e.hullDamage)+'で1発破壊';
     }
     if(pending.burstTurn===g.turn){
       move.interrupted=true;
       value=hits=0;
     }
   }
 }else if(spec.genesis){
   index=h.genesisStep;
   const state=g.genesisState();
   hits=1;
   if(e.device){
     value=e.hp&&e.device==='副砲'?e.output:0;
     if(value)hits=3;
     else move.support=e.hp?g.genesisLabel(e):'機能停止';
     notice=e.nucleus?g.genesisFeedback(e):'Lv.'+e.level+' ・ '+e.clock+'T → '+e.next;
   }else{
     move.epoch=h.epoch;
     if(h.failure){
       value=0;move.name=h.failure;move.interrupted=true;
     }else if(state.doom){
       value=999;move.name='世界消滅';move.doom=true;
     }else if(h.epoch<3&&h.creation>=100){
       value=60+state.amp;move.name='天地創造';move.creation=true;move.strength=3;heal=80;
     }else{
       const action=g.turn===1?[0,1,{name:'光鎖・束縛',lightChain:true}]:state.actions[index];
       [value,hits]=action;
       Object.assign(move,action[2]);
       if(value>0)value+=state.amp;
     }
     if(state.amp&&value>0)notice='増幅 ＋'+state.amp;
   }
 }else if(spec.infinity&&h.infinityRevive){
   value=0;hits=1;
   Object.assign(move,{name:'機能停止',interrupted:true});
 }else if(spec.infinity&&!e.device&&h.phaseBreakTurn===g.turn){
   value=0;hits=1;
   Object.assign(move,{name:'位相崩壊',interrupted:true});
 }else if(spec.infinity&&h.infinityForm===4&&!e.device){
   const action=g.infinityActions(h);
   index=h.heartOpen?(h.exposedOn===g.turn?0:action.length-h.heartTurns):h.finalStep;
   [value,hits]=action[index];
   Object.assign(move,action[index][2]);
   if(!h.heartOpen){
     move.finalBody=true;
     move.guard=(move.guard||Math.max(0,-value))+g.infinityBarrier(h);
   }
 }else if(spec.infinity&&h.infinityForm===3&&!e.device){
   index=h.spectral?h.erosionLevel:h.solidStep;
   const action=(h.spectral?spec.infinity.spectral:spec.infinity.solid)[index];
   [value,hits]=action;
   Object.assign(move,action[2],{transcendent:true,ghostAction:h.spectral});
 }else if(spec.infinity&&h.infinityForm===2){
   const state=g.replicationState();
   index=h.replicaStep;
   hits=1;
   if(e.device){
     value=e.hp&&!state.growing?10:0;
     if(state.growing)move.support=state.sync?'完全同期':'自己複製';
   }else if(!state.count){
     value=0;
     move.support='再複製 ・ 攻撃なし';
   }else{
     const action=spec.infinity.replication[index];
     [value,hits]=action;
     Object.assign(move,action[2]);
     if(value>0)value+=state.bonus;
     notice=state.sync?'完全同期 ・ 回復90 筋力＋6 防御60':'分身の共鳴 ＋'+state.bonus;
   }
   move.replication=true;
 }else if(spec.justice){
   const [,wall,gun]=g.enemies;
   index=h.justiceStep;
   hits=1;
   if(e.device){
     value=e===gun?5+h.amplification:0;
     if(e===gun)hits=3;
     else move.support='防壁 ＋'+g.justiceShield();
   }else{
     const action=(h.absolute?spec.justice.absolute:spec.moves)[index];
     [value,hits]=action;
     Object.assign(move,action[2],{absolute:h.absolute,gunOffline:!gun.hp});
     if(move.verdict){
       if(wall.hp){value=gun.hp?40:30;move.guard=gun.hp?40:60}
       else {value=14;hits=3}
     }
     if(value<0&&h.inheritWall)move.strength+=2;
     if(value>0){
       move.rage=h.retaliation;
       if(h.inheritGun){
         move.follow=2;
         const raw=Math.max(0,scaledAttack(g,h,4+h.str+g.attackBonus));
         move.followPower=g.incomingDamage(h.down?reduced(raw):raw);
       }
     }
     if(move.converge){
       move.absorb=g.justiceTarget()?.i;
       notice=move.absorb?'吸収 '+g.enemies[move.absorb].name+'・回復60':'筋力＋3';
     }
   }
 }else if(spec.eden){
   index=h.edenStep;
   if(e.sun){
     value=e.hp?8:0;
     notice='撃破で本体−15・斜陽2枚廃棄';
   }else{
     const action=index===-1?spec.eden.opening:(h.night?spec.eden.night:spec.moves)[index];
     [value,hits]=action;
     Object.assign(move,action[2],{night:h.night});
     if(move.judgment)value+=5*g.sunsetCount();
   }
 }else if(spec.maria){
   ({index,value,hits,notice,heal=0}=mariaPlan(g,e,spec.maria,move));
 }else if(spec.drive){
   ({index,value,hits,notice}=drivePlan(g,e,spec.drive,move));
 }else if(spec.command){
   ({index,value,hits,notice,heal=0}=commandPlan(g,e,spec,move));
 }else if(spec.guilty){
   ({index,value,hits,notice}=guiltyPlan(g,e,spec,move));
 }else if(spec.poles){
   ({index,value,hits,notice,heal=0}=polarityPlan(g,e,spec.poles,move));
 }else if(spec.judge){
   const [core,a,d,j]=g.enemies;
   index=core.judgmentStep%3;
   if(e.device){
     value=0;hits=1;
     const n=g.wingCount(e);
     move.support=['','攻撃＋'+3*n,'軽減'+20*n+'% ・ 防御＋'+10*n,'裁定＋'+n][e.i];
     notice=['','全壊で筋力−2・脱力2','全壊で防御消失・弱体2','全壊で裁定解除・30ダメージ'][e.i];
   }else if(core.interruptedOn===g.turn){
     move.name=core.fallen?'六翼崩壊':'天罰執行';
     move.interrupted=true;value=hits=0;
   }else if(core.fallen){
     [value,hits,{name:move.name}]=spec.judge.fallen[index];
     move.strength=2;
   }else{
     const repair=(core.deferred||g.turn%4===0)&&[j,d,a].find(x=>!x.hp&&!x.rebuilt);
     move.guard=10*g.wingCount(d);
     if(core.verdict>=6){
       move.punish=true;move.defer=!!repair;
       move.name='天罰執行';value=12;hits=3;
       if(repair)notice='次ターンに翼の再建';
     }else if(repair){
       move.rebuild=repair.i;move.name='翼の再建';
       move.guard+=30;value=hits=0;
       notice=repair.name+'をHP半分で再建';
     }else{
       [value,hits,{name:move.name}]=spec.moves[index];
     }
     if(value)value+=3*g.wingCount(a);
   }
 }else if(spec.kind==='fight'){
   const linked=g.enemies.find(d=>d.hp&&d.device&&(d.owner??0)===h.i);
   if(e.device){
     value=0;hits=1;
     if(e.device==='分身'){value=6;hits=2;move.name='追撃';}
     if(e.device==='副砲'){value=4;hits=index===2?6:3;move.name=index===2?'一斉射撃':'副砲';}
     notice='逆流・'+spec.feedback;
   }else if(e.cancelNext){
     move.interrupted=true;move.name='照準解除';value=hits=0;
   }else if(linked){
     switch(linked.device){
       case '増幅':{
         const boost=6+2*(g.turn-1);
         value+=boost;notice='増幅 ＋'+boost;break;
       }
       case '防壁':move.name='防壁';move.guard=15;notice='通常攻撃を50%軽減';break;
       case '修復':heal=25;move.cleanse=true;notice='修復＋25・異常解除';break;
       case '照準':
         notice='ロックオン '+(index+1)+'/3';
         if(index===2){value+=30;move.name='狙撃';}
         break;
       case '燃料':
         notice='自爆まで '+(3-g.turn)+'T';
         if(g.turn===3){value+=35;move.name='燃料自爆';notice='燃料消費';}
         break;
     }
   }
 }else if(e.device){
   value=({副砲:6,分身:g.turn%2?0:10})[e.device]||0;

   hits=1;notice=e.device+(value?' 発射':' 稼働中');
 }else{
   const count=d=>g.enemies.filter(x=>x.hp&&x.device===d&&(x.owner??0)===e.i).length;
   if(count('増幅'))value+=6;
   if(count('修復'))heal=12;
   if(spec.infinity){
     const action=spec.moves[index];
     [value,hits]=action;
     if(action[2])move.name=action[2].name;
   }



   notice=heal?'修復＋12':'本体';


 }
 const guard=move.guard||Math.max(0,-value);
 const base=move.doom?999:value>0?scaledAttack(g,e,value+e.str+g.attackBonus):0;
 return {index,value:value<0?-guard:value,base,attack:e.down?reduced(base):base,hits,notice,heal,drain,delay,tax,guard,defense:Math.max(0,-value),strength:move.strength,move};
}
function finishSectorRound(g,team){
 const {sector,local:i}=g.foe;
 const [head,...devices]=g.enemies;
 // After all end-of-turn damage, update the shared enemy once for the whole party.
 if(head.spectral&&head.infinityForm!==3)head.spectral=false;
 if(sector===2){
   const next=nextTide(g),extended=g.tide===2&&next===2;
   if(g.foe.song&&head.hp&&g.tide===2){
     head.songSize=Math.min(g.foe.song.limit,head.songSize+1);
     head.songHP=head.songSize*g.foe.song.durability;
   }
   if(g.foe.evolution&&head.hp&&next!==g.tide){
     const before=mutationForm(head.str);
     const power=g.enemyStrength(2,team);
     head.str+=power;
     const form=mutationForm(head.str);
     const gain=head.str>=4?Math.min(20,head.max-head.hp):0;
     head.hp+=gain;
     for(const p of team){
       if(power)p.events.push([0,before===form?'筋力＋2':'異常進化・'+form,'strength']);
       if(gain)p.events.push([0,'再生 ＋'+gain,'shield']);
     }
   }
   if(g.foe.heads&&g.enemies.length===2&&!g.defeated()){
     const [fang,flurry]=g.enemies;
     // Only heads that survived the entire high tide can resonate.
     if(g.tide===2&&fang.hp&&flurry.hp&&g.enemyStrength(2,team)){
       fang.str+=2;
       flurry.extraHits=Math.min(6,(flurry.extraHits||0)+2);
       for(const p of team)p.events.push([0,'双頭共鳴・筋力＋2','strength'],[1,'連撃＋'+flurry.extraHits+'回','strength']);
     }
     for(const e of g.enemies)if(!e.hp&&e.regrowAt<=g.turn){
       e.hp=Math.ceil(e.max/2);
       e.revivedOn=g.turn+1;
       delete e.regrowAt;
       for(const p of team){
         p.sight[e.i]=null;
         if(p.duet)p.duet.marks[e.i]=0;
         p.events.push([e.i,'再生 ＋'+e.hp,'shield']);
       }
     }
   }
   if(g.foe.sluice&&next===0&&head.hp){
     const power=g.enemyStrength(2,team);
     head.str+=power;
     head.drained=false;
     if(power)for(const p of team)p.events.push([0,'水圧蓄積 ＋2','strength']);
   }
   if(g.foe.nereis&&head.hp){
     for(const p of team)if(p.hp)p.finishBreath(next,head.highRound===3);
     if(next===0){
       const heal=Math.min(head.max-head.hp,head.eternal?35:25),power=g.enemyStrength(head.eternal?2:1,team);
       head.hp+=heal;head.str+=power;
       for(const p of team)p.events.push([0,'聖女の慈悲 ・ HP＋'+heal+' 筋力＋'+power,'strength']);
     }
     head.highRound=extended?head.highRound+1:0;
     head.surfaced=false;
   }
   for(const p of team){
     p.extended=extended;
     p.tide=next;
   }
   if(next===0)for(const e of g.enemies)if(encounters[e.stage??g.stage].local===7)e.hp=0;
 }
 if(sector!==3||g.foe.genesis||g.foe.justice||g.foe.eden||g.foe.maria||g.foe.drive||g.foe.command||g.foe.judge||g.foe.poles||g.foe.guilty)return;
 if(head.stage!=null){
   for(const d of devices)if(d.device&&encounters[d.stage].local===7&&g.turn===3)d.hp=0;
   return;
 }
 if(!head.hp)return;

 if(i===16){
   if(head.infinityForm===4)return;
   head.str+=g.enemyStrength(1,team);
   if(head.infinityForm!==1)return;
 }
 devices.forEach(d=>{
   if(i===7&&g.turn===3)d.hp=0;
   if(!d.hp&&i===16&&g.turn%3===0){
     delete d.broken;
     Object.assign(d,{hp:d.max,rebuilt:true,wound:0,frost:0,bind:0,weak:0,down:0,block:0});
   }
   d.aliveAtStart=!!d.hp;
 });
}
function reduced(value){return Math.floor(value*0.75)}
function ascentAttack(g,n){
 const base=enemyPower(n,g);
 return g.ascent>=9?Math.round(base*11/10):base;
}
function scaledAttack(g,e,n){
 return ascentAttack(g,e.attackRate==null?n:Math.max(0,Math.round(n*e.attackRate)));
}
function furnacePlan(e,index){
 const heat=e.heat??0,wear=e.armorWear??0;
 const armor=(temp,loss)=>18-loss+3*Math.floor(temp/25);
 if(e.cooling)return {next:{cooling:false},notice:'炉心 0% ・ 次の装甲 '+armor(0,wear)};
 if(heat>=100)return {next:{heat:0,cooling:true},notice:'炉心 100% ・ 爆発後に冷却'};
 const bonus=2*Math.floor(heat/25);
 if(index===1){
   const next={heat:Math.min(100,Math.max(0,heat+(e.block?5*e.block:-25))),
     armorWear:e.block?wear:Math.min(9,wear+3)};
   const result=next.heat===100?'次は炉心爆発':'次の装甲 '+armor(next.heat,next.armorWear);
   return {next,mod:bonus-(e.block?0:12),notice:'炉心 '+heat+'% → '+next.heat+'% ・ '+result};
 }
 return {armor:armor(heat,wear),mod:bonus,notice:'炉心 '+heat+'% ・ 基礎装甲 '+(18-wear)};
}
// Separate lookup keeps the rematch out of route and bestiary rolls.
const kuonMoves=[
 [14,2,{name:'旋風槍'}],[22,1,{name:'返し石突',guard:20}],[12,1,{name:'相棒、頼んだ！',follow:1,last:24}],[42,1,{name:'落星'}],
 [10,2,{name:'双影乱舞',follow:1,last:22}],[-35,1,{name:'血脈の盾',strength:2}],[8,5,{name:'牙の輪舞'}],[52,1,{name:'冥府落とし'}],
 [10,4,{name:'冥槍乱舞'}],[-40,1,{name:'血の盟約',strength:4}],[40,1,{name:'深淵の構え'}],[12,10,{name:'冥王十閃',ultimate:true}]
];
const kuonHP=2500,kuonJudgment=enemyPower(12),kuonBloodStrength=2;
Object.defineProperty(encounters,'kuon',{value:{
 rematch:true,kuonJudgment,kuonBloodStrength,kind:'boss',name:'八神久遠＆ハーディス',hp:kuonHP,finalHP:kuonHP,place:'再会の決闘',moves:kuonMoves,trait:'タイタス昇華',
 rule:'久遠の攻撃で失ったHPが吸血量になる。HPを削られた回数だけ、行動後に久遠の筋力が'+kuonBloodStrength+'ずつ上がる。',
 tip:'パワーを使うたびに《冥王の裁き》で'+kuonJudgment+'ダメージ。先にブロックを確保しよう。'
}});
function forecast(g,e,team){
 if(g.foe?.rematch){
  const index=(e.form-1)*4+e.step,[value,hits,src]=kuonMoves[index],move={...src};
  const base=value>0?ascentAttack(g,value+e.str):0,guard=move.guard||Math.max(0,-value);
  return {index,value,hits,move,base,guard,strength:move.strength||0,attack:Math.max(0,e.down?reduced(base):base),notice:'第'+e.form+'形態',defense:guard,heal:0,tax:0,delay:0,drain:0};
 }
 const id=e.stage??g.stage, spec=encounters[id];
 if(spec.sector)return sectorPlan(g,e,spec,team);
 const wounded=e.hp<=e.max/2;
 const solo=spec.pair&&g.enemies.every(other=>other===e||!other.hp);
 // Forced actions replace the scheduled move and its status effects.
 const discharge=spec.discharge&&e.charged>=3;
 const special=discharge?spec.discharge:e.cooling?spec.cooldown:e.heat>=100?spec.overload:
   e.storedBlood>=20?spec.awakening:null;
 const rotation=e.asura&&spec.asura?spec.asura:e.fellOn!=null&&spec.fallen?spec.fallen:spec.moves;
 const index=special?-1:id===16?(e.moon??(g.turn-1)%4):Math.max(0,g.turn-(e.cycleStart??1))%rotation.length;
 let [value,hits=1,move={}]=special||rotation[index];
 let mod=0,notice='',drain=0,delay=0,tax=0,heal=0;
 const threshold=(n)=>Math.max(0,n-e.taken);
 const disrupt=(n,amount)=>{
   const left=threshold(n);
   notice=left?'あと'+left+'で弱化':'弱化成功';
   if(!left)mod-=amount;
 };
 if(id==='radio'){
   if(e.device)return {index,value:0,hits:0,move:{},base:0,attack:0,guard:0,defense:0,strength:0,notice:'全力放送＋10',heal:0};
   if(index===3)mod=10*g.enemies.slice(1).filter(x=>x.hp).length;
 }
 if(id==='boxer'){
   if(index===1)notice='ダウンまで '+Math.max(0,(e.limit||15)-e.taken);
   if(index===2&&e.stunned){value=0;move={name:'ダウン',strength:0,stunned:true};notice='ダウン'}
 }
 switch(id){
   case 0:if(e.hp*4<=e.max){mod=4;notice='暴走 ＋4'}break;
   case 1:if(solo){mod=2;notice='怒り ＋2'}break;
   case 2:if(value>0&&e.block){mod=Math.min(8,e.block);notice='装甲 ＋'+mod}break;
   case 4:{
     if(e.device==='瓦礫')return {index,value:0,hits:0,move:{},base:0,attack:0,guard:0,defense:0,strength:0,notice:'破壊で本体に3'};
     const count=g.enemies.filter(x=>x.device==='瓦礫'&&x.hp).length;
     if(index)move={...move,guard:count*rubbleArmor};
     notice=index?'瓦礫装甲 ×'+count:'瓦礫を3個生成';
     if(index===3){
       mod=count*5+(wounded?3:0);
       notice=(wounded?'覚醒 ':'')+'瓦礫 ＋'+count*5;
     }
     break;
   }
   case 5:heal=threshold(12)?6:0;notice=heal?'再生阻止まで '+threshold(12):'再生阻止';break;
   case 6:if(!index){delay=2;notice='忘却'}break;
   case 7:if(value>0){mod=Math.min(12,Math.max(0,g.played-3)*3);notice='解析 ＋'+mod}break;
   case 8:if(index===2)disrupt(12,16);break;
   case 9:{
     const level=Number(e.charged||0);
     if(value>0&&!discharge)mod=2*level;
     notice=discharge?'通電 Lv3 → 放電後解除':'通電 Lv'+level+(mod?' ＋'+mod:'');
     break;
   }
   case 10:{
     const mate=g.enemies[e.i^1];
     if(!mate?.hp){
       [value,hits,move]=spec.frenzy;
       notice='相方を喪失';
     }else{
       notice='相方・'+mate.name;
       if(index!==2){
         const actions=e.i<2?spec.moves:spec.support;
         [value,hits=1,move={}]=actions[index^(e.i%2)];
       }
     }
     break;
   }
   case 11:{
     const furnace=furnacePlan(e,index);
     if(index===0)value=-furnace.armor;
     if(furnace.next)move={...move,furnace:furnace.next};
     mod=furnace.mod??0;
     notice=furnace.notice;
     break;
   }
   case 12:{
     const level=e.speedLevel??0;
     const slow=e.taken>=30?2:e.taken>=15?1:0;
     // Excess slowdown cancels hits this turn only. Acceleration starts next turn.
     hits=Math.max(0,hits+level-slow);
     const nextSpeed=slow?Math.max(0,level-slow):Math.min(3,level+1);
     move={...move,nextSpeed};
     if(!hits){value=0;move.strength=0;move.interrupted=true}
     notice='加速Lv'+level+(level!==nextSpeed?(slow?' → Lv':' → 次回Lv')+nextSpeed:'')+' ・ '+
       (slow===2?'2段階減速':slow?'1段階減速、あと'+threshold(30)+'で2段階':'あと'+threshold(15)+'で減速');
     break;
   }
   case 13:{
     if(value>0)drain=12;
     if(move.maxGain)heal=move.maxGain;
     const tier=Math.min(3,Math.floor(e.taken/10));
     notice=!e.storedBlood?'吸血':tier===3?'流出上限':'あと'+threshold(10*(tier+1))+'ダメージで血液−3';
     break;
   }
   case 14:{
     if(e.device){
       const witch=g.enemies[0],red=e.device==='紅鏡';
       const record=red?Math.floor((witch.largest||0)/2):2*(witch.mirrorHits||0);
       value=e.hp&&(index===1||index===2)?Math.min(12,record):0;
       move={strength:0,mirror:true};
       notice=index===3?'吸収対象':red?'最大単発の半分':'1ヒットにつき2';
     }else if(index===0)notice='紅鏡・蒼鏡を召喚';
     else if(move.perMirror){
       const count=g.enemies.filter(x=>x.device&&x.hp).length;
       heal=count*move.perMirror;
       notice='残り'+count+'枚';
     }
     break;
   }
   case 15:{
     // A lethal bind on a wing resolves before the core's attack.
     if(e.a10Strength&&g.enemies.some(w=>w.wing&&w.hp&&w.bind&&g.bindDamage(w,team)>=w.hp))mod-=e.a10Strength;
     if(e.wing){
       const awake=!g.enemies[3-e.i].hp;
       notice=awake?'片翼覚醒':'双翼';
       hits=1;move={strength:0};
       if(e.i===1){
         if(index===2){value=0;move.burn=awake?3:2}
         else if(index===1){value=awake?8:5;hits=2}
         else value=awake?10:6;
       }else{
         value=0;
         if(index%2)move.coreHeal=awake?15:10;
         else move.coreGuard=awake?16:10;
       }
     }else if(e.fellOn===g.turn){
       value=0;hits=0;move={strength:0,crash:true};
       notice=e.legacy?'継承：'+e.legacy:'継承なし';
     }else if(e.fellOn!=null){
       if(e.legacy===spec.wings[1])heal=5;
       notice='堕ちた日輪'+(heal?' ・ 毎ターン回復5':e.legacy?' ・ 裁き継承':'');
     }
     break;
   }
   case 16:
     if(index===1)hits++;
     if(index===3)value=Math.floor(value*1.5);
     if(e.moonAwake)notice='月蝕覚醒';
     break;
   case 17:
     if(e.brokenOn===g.turn){
       value=0;hits=0;move={name:'体勢崩壊',stunned:true,strength:0};
     }
     notice=e.brokenOn!=null?'致命の隙 ・ 被ダメージ＋30%':move.parry?(e.block?'攻撃ごとに反撃3':'反撃解除'):
       move.restore?'体勢回復＋10':move.stance+'の構え';
     break;
 }
 const power=value+e.str+g.attackBonus+mod;
 const base=move.mirror?enemyPower(value,g):scaledAttack(g,e,id===16?g.moonDamage(power):power);
 const defense=value<0?-value:move.guard||0;
 const guard=defense;
 if(value<0)value=-guard;
 return {value,hits,base,defense,guard,move,strength:move.strength??(value?0:1),attack:value>0?Math.max(0,e.down?reduced(base):base):0,notice,drain,delay,tax,heal,index};
}
if(typeof module!=='undefined')module.exports={enemyScale,enemyPower,ascentAttack,groupSize,encounters,forecast,reduced,finishSectorRound,mutationForm};

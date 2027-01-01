'use strict';
// One point per line. The full rules and action tables stay in the enemy panel.
const enemyGuide=(()=>{
 const tips={
   0:'HPが残り25%以下で攻撃＋4',
   1:'残り1体で各ヒット＋2\n全体攻撃で同時に倒そう',
   2:'残りブロックで突進強化（最大＋8）\n突進前にブロックを削ろう',
   3:'3ターンごとに休んで攻撃＋1',
   4:'瓦礫の数だけ防御と大技が強化\n大技の前に瓦礫を壊そう',
   5:'1ターンにHPを12削ると再生阻止',
   6:'初撃でHPを失うと次のドロー−2枚',
   7:'カード4枚目から敵の攻撃＋3ずつ\n毎ターン最大＋12',
   8:'3手目に大技\nそのターンにHPを12削ると威力低下',
   9:'被弾で通電＋1、Lv3で雷獄放電\n完全防御で通電を解除',
   10:'相方を失うと毎回連撃\n赤と蒼、白と黒をペアで倒そう',
   11:'炉心温度100%で爆発\n突進前に装甲を壊すと温度−25%',
   12:'加速するほど連撃が増える\n1ターンにHPを15削れば減速',
   13:'血液20で覚醒\nHPを10削るごとに血液−3（最大−9）',
   14:'2・3手目に鏡がダメージを反射\n鏡を壊すと反射を阻止',
   15:'本体を倒せば勝利\n両翼を同じターンに壊すと継承を阻止',
   16:'新月は双方のダメージ半減\n満月は双方1.5倍\n《月詠み》で次の月相を飛ばせる',
   17:'完全防御で体勢を削る\n体勢0で行動中止、与ダメージ1.3倍\n崩壊ごとに体勢上限＋5（最大＋15）',
   18:'満潮に連撃',
   19:'干潮は敵へのダメージが1.5倍',
   20:'満潮は直接攻撃に2ダメージで反撃',
   21:'増水中は奪ったHPを吸収',
   22:'干潮に装甲を修復',
   23:'満潮に殻を閉じて防御',
   24:'増水中の被弾で次のドロー−2枚',
   25:'開幕に時限爆弾、満潮に自爆',
   26:'満潮を延長して大洪水\n《水門操作》で排水すれば阻止',
   27:'倒した頭は次のターン終了時に再生\n両方のHPを均等に削ろう',
   28:'水位変化で筋力＋2、4ごとに進化\n《感染》を使うと敵の筋力−3',
   29:'満潮までに音符を全て壊すと歌を阻止\n攻撃と完全防御で音符を削ろう',
   30:'満潮に残った魚雷を一斉発射\nソナーで装甲解除、攻撃で魚雷を破壊',
   31:'干潮に手札の左端、増水に両端を吸収\n吸収枚数が多いほど大技が強化\n満潮に0コストで返却',
   32:'満潮に残った眷属を食べて強化\n眷属を倒すと本体にもダメージ',
   33:'呼吸0で溺水、HP−10・ドロー−1\n完全防御か敵のHPを30削ると呼吸＋1',
   34:'干潮はターン終了まで霊体化\n1ヒット最大1、軽減分は霊魂に変換\n霊魂60で暴走し、行動中止',
   35:'威厳が高いほど満潮の攻撃が強化\n完全防御で威厳−1、0で行動中止',
   36:'攻撃＋6、毎ターンさらに＋2\n装置破壊で増幅解除、筋力−3',
   37:'本体への通常攻撃を半減\n装置破壊でブロック解除、弱体2',
   38:'毎ターン本体のHPと状態異常を回復\n装置破壊で本体に30ダメージ',
   39:'3手目の狙撃が強化\n装置破壊で次の攻撃を阻止',
   40:'分身が毎ターン追撃\n破壊で本体に20ダメージ、脱力1',
   41:'毎ターン手札1枚を封印\n装置破壊で封印解除、2枚引く',
   42:'副砲が3ターンごとに一斉射撃\n破壊で本体に25ダメージ',
   43:'3ターン目に燃料が自爆して攻撃強化\n先に壊すと本体に40ダメージ',
   44:'本体を倒せば勝利\n翼はHP半分と0で1枚ずつ破壊\n裁定6で天罰。裁定翼の全壊で阻止',
   45:'休止中の装置にはダメージ1.5倍\n両方壊すと本体が行動中止',
   46:'3ターンごとに処刑\n装置のHPを削ると処刑の威力低下\n爆弾を解除すると装置に50ダメージ',
   47:'2ターンごとに命令が変化\n1ターンに装置のHPを50削ると遮断',
   48:'余った回復量で副砲の連撃が増える\n修復装置を削って回復量を抑えよう',
   49:'出力100で殲滅駆動\n動力装置に25ダメージごとに出力−10',
   50:'初手に弱体99・脱力99\nカード6枚ごとに《斜陽》追加\n手札に残すと終了時にダメージ',
   51:'カード12枚でターン強制終了\n協力時は仲間1人につき上限＋6枚',
   52:'全4形態。スキル使用で敵の筋力＋2\n初手は修復装置を狙おう',
   53:'創造エネルギー100で天地創造\n換装前に装置を壊すと−20',
   kuon:'HPを奪われると久遠の筋力上昇\nパワー使用前にブロックを確保',
   radio:'スピーカーが多いほど全力放送が強化\n先にスピーカーを壊そう',
   boxer:'構え中に15ダメージで大技を阻止\n成功ごとに必要量＋5（最大30）',
   safe:'攻撃でHPを失うと10 Gを失う\n勝利しても戻らない',
   hermit:'錠前を壊すと敵の筋力＋5、報酬追加\n増水中は錠前へのダメージ2倍',
   ferryman:'水位に応じた預け札で行動が変化',
   wreck:'満潮の終わりに予告の区画が浸水\nロープか敵の撃破で乗員を救助',
   zenSun:'遮光板を外すと熱ダメージ\n敵のブロックを0にして超新星を阻止',
   zenMirror:'味方1人のデッキと能力をコピー\n予告でカードの使用順を確認',
   zenWarden:'最初の3ターンは毎回1箱を封印\n撃破時に未封印の箱を獲得',
   zenBell:'警報のたびに次の攻撃＋5\n戦闘状態は次の階へ持ち越し',
   zenScale:'残った手札の枚数で攻撃が強化\n保留と呪いも対象（最大5枚）',
   zenGuide:'エネルギーを3残すと急降下を回避'
 };

 // Map nodes use the opening description. Only use live counters for the
 // matching encounter and form, including when browsing the bestiary.
 function brief(id,game,guide){
   if(/^(rail|bc|mt)/.test(id))return (typeof module!=='undefined'?require('../core/enemies.js').encounters:encounters)[id]?.tip;
   const fight=game?.phase==='battle'&&!game.lineup&&String(game.stage)===String(id)?game:null;
   const g=guide&&!guide.live?null:fight,e=g?.enemies[0],phase=guide?.phase||1;
   switch(String(id)){
     case '4':
       if(g&&g.turn%4!==1&&!g.enemies.some(x=>x.hp&&x.device==='瓦礫'))return '瓦礫なし。今は本体を狙おう';
       break;
     case '15':
       if(phase===2){
         if(!e)return '最後に壊した翼の力を継承\n《残照》のターンに攻めよう';
         return (e.legacy===g.foe.wings[0]?'裁きの翼を継承。筋力上昇':e.legacy?'慈愛の翼を継承。毎回HP回復':'両翼を同時に破壊。継承なし')+
           (e.fellOn===g.turn?'\n墜落で今ターンの行動中止':'');
       }
       if(g&&g.enemies.slice(1).filter(x=>x.hp).length===1)return g.enemies.some(x=>x.brokenOn===g.turn)?
         '今ターン中に残る翼を壊すと継承を阻止':'残る翼を壊すと墜落し、力を継承';
       break;
     case '16':
       if(phase===2)return '満月の次は皆既月蝕\n月蝕中はカード1枚使うたびHP−2';
       if(e?.moonUsed)return '新月は双方のダメージ半減、満月は1.5倍\n《月詠み》は使用済み';
       break;
     case '17':
       if(e?.brokenOn!=null)return '体勢崩壊で与ダメージ1.3倍\n'+(e.brokenOn===g.turn?'次の自ターン':'今ターン')+'終了まで';
       if(e?.parrying)return 'ブロックが残ると反撃\n壊すと反撃停止、体勢−10';
       if(phase===2)return '連斬の次は居合。完全防御で体勢−20\n体勢0で行動中止、与ダメージ1.3倍\n崩壊ごとに体勢上限＋5（最大＋15）';
       break;
     case '32':
       if(g&&!g.enemies.slice(1).some(x=>x.hp))return '眷属は全滅。次の干潮まで本体を狙おう';
       if(phase===2)return '幼体は増水で成長、満潮に捕食\n2体倒すと本体の防御解除、弱体2';
       break;
     case '33':
       if(e?.surfaced)return '浮上成功。次は干潮';
       if(phase===2)return '満潮は最長4ターン。4手目は必ず溺水\n完全防御か敵のHPを30削ると呼吸＋1';
       break;
     case '34':
       if(e&&e.burstTurn===g.turn)return '暴走で行動中止。霊魂の再蓄積なし\nターン終了まで1ヒット最大1';
       if(g?.tide===1)return '本体のHPを15削るごとに魚雷−1発\n残り2発まで減らせる';
       if(g?.tide===2&&!e.spectral)return '残った魚雷の数だけ連撃\n次の干潮で再び霊体化';
       if(phase===2)return '干潮と満潮はターン終了まで霊体化\n1ヒット最大1、軽減分は霊魂に変換\n霊魂60で暴走し、行動中止';
       break;
     case '35':
       if(e&&!e.majesty)return '威厳0で行動中止。次は威厳3に戻る';
       if(e?.reverseGuard)return '防壁が残ると残量の半分を回復\n壊すと威厳−1';
       if(phase===2)return '水位は干潮→満潮→増水\n完全防御で威厳−1、0で行動中止';
       break;
     case '44':
       if(e?.fallen)return '全翼崩壊。行動ごとに筋力＋2';
       if(e?.verdict>=6)return '天罰執行の予告\n今ターン中に裁定翼を全壊させて阻止';
       if(g&&!g.enemies[3].hp)return '裁定翼が全壊。天罰は発動しない\n本体を倒せば勝利';
       break;
     case '45':{
       const state=g?.polarity();
       if(state&&!state.mode)return '両装置が停止。以後は本体が攻撃';
       if(state?.solo)return '残る装置が暴走中\n破壊すると本体が行動中止';
       break;
     }
     case '46':
       if(g&&g.enemies[1].breaks>=4)return '処刑装置は永久停止。本体を狙おう';
       break;
     case '47':
       if(e?.errorTurn!=null)return '統制不能。4手目に自分へ30ダメージ';
       break;
     case '48':
       if(e?.fallenOn!=null)return e.inherited===g.enemies[1].device?'修復を継承。毎ターンHPを15回復':'副砲を継承。攻撃後に2連撃';
       break;
     case '49':
       if(e?.berserkOn!=null)return '暴走中。行動ごとにHP−25、筋力＋3';
       if(e&&e.coolOn===g.turn)return '冷却中は行動停止\n本体へのダメージ1.5倍';
       if(e?.output===100)return '殲滅駆動の予告\n動力装置を壊すと行動中止';
       break;
     case '50':
       if(e?.edenStep===-1)return tips[50];
       if(phase===2)return '《斜陽》の枚数で審判が強化\n黒陽を倒すと《斜陽》を最大2枚廃棄';
       if(e)return 'カード6枚ごとに《斜陽》追加\n手札に残すと終了時にダメージ';
       break;
     case '51':{
       const limit=fight?.enemies[0].justiceLimit;
       if(phase===2||limit)return (fight?.coop?'全員で':'')+(limit||12)+'枚使うとターン強制終了\n'+
         (phase===1?'上限前に防御しよう':g&&!g.justiceTarget()?'最終判決で筋力上昇':'最終判決後に装置を吸収して回復');
       break;
     }
     case '52':
       if(e?.infinityRevive)return '行動停止。ターン終了後に第'+e.infinityRevive.form+'形態で復活\n残りの攻撃は次の形態に届かない';
       if(phase===1&&e&&!e.spectral)return 'スキル使用で敵の筋力＋2\n'+(g.enemies[1].hp?'修復装置が毎ターン本体を回復':'修復装置の再建前に本体を攻撃');
       if(phase===2)return '分身3体で増殖すると完全同期\n分身を倒すと本体にもダメージ';
       if(phase===3)return e&&e.phaseBreakTurn===g.turn?'位相崩壊で行動中止。今が攻め時':'霊体には連撃と貫通が有効\n安定度0で実体に戻り、行動中止';
       if(phase===4)return e?.heartOpen?'心臓を壊せば勝利\n'+(e.exposedOn===g.turn||e.heartTurns>2?'あと'+e.heartTurns+'ターン攻撃可能':e.heartTurns===1?'今ターン終了時に再起動':'次のターン終了時に再起動'):'本体のHPを0にすると心臓が露出\n心臓を壊せば勝利';
       break;
     case '53':
       if(phase===3){
         if(e&&e.doomClock==null)return '全ての核が停止。本体を倒せば勝利';
         return '終末カウント0で世界消滅\n'+(g&&!g.enemies[3].hp?'核を壊すと＋1。全壊で停止':'終末核の破壊で＋3、全核破壊で停止');
       }
       if(e?.failure)return '装置全滅で行動中止。換装も1ターン延期';
       if(e?.creation>=100)return '天地創造の予告。装置1基を破壊するか\n今ターンに本体のHPを100削って阻止';
       if(phase===2)return '換装時に装置が残ると本体が回復\n装置破壊で創造エネルギー−20';
       break;
     case 'kuon':
       if(e?.partner)return '復活済み。もう一度倒せば勝利\nパワー使用前にブロックを確保';
       break;
   }
   return tips[id];
 }

 function details(spec){
   const rows=spec.details?[spec.rule,spec.tip,spec.next,...spec.details]:
     spec.feedback?[spec.rule]:[spec.rule,spec.tip];
   return [...new Set(rows.filter(Boolean).flatMap(row=>row.split('\n')))];
 }
 return {brief,details};
})();
if(typeof module!=='undefined')module.exports=enemyGuide;

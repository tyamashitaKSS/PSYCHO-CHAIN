'use strict';
// All current numbers come from Run.intent. The reference cycle below only
// describes the unmodified moves, so a changed forecast is never overwritten.
const formationUI=(()=>{
 const ward='デバフが付くたびに結界を1消費し、その付与を全て防ぐ。開幕のレリック、凍結、拘束、傷も対象。';
 const feedback={
   増幅:'増幅を全て解除し、本体の筋力−3',
   照準:'狙撃の加算を解除し、本体の次の攻撃を1回中止',
   分身:'本体に固定20ダメージと脱力1',
   防壁:'本体のブロックを解除し、弱体2',
   副砲:'本体に固定25ダメージ',
   燃料:'本体に固定40ダメージ。3ターン目の加算を阻止',
   解析:'全員の解析による能力低下を解除',
   結界:'結界の補充を停止。付与済みの結界は残る'
 };
 function heading(g){
   const team=[g,...(g.coop?window.online?.allies||[]:[])];
   const power=g.enemies.reduce((sum,e)=>{
     if(!e.hp||e.bind&&e.hp-g.bindDamage(e,team)<=e.wound)return sum;
     const p=g.intent(e,team);
     return sum+p.attack*p.hits;
   },0);
   const tide=g.foe.sector===2?['干潮','増水','満潮'][g.tide]+'　':'';
   return tide+g.formationInfo.title+'　<b class="formationDamage">攻撃計 '+power+'</b>';
 }
 // Formations reuse sprites but have their own rules and thresholds.
 const hints={
   '1-01':'残りHP9以下で攻撃＋4',
   '1-02':'残ったブロックで突進強化\n突進前に削ろう',
   '1-03':'初撃でHPを失うと次のドロー−2枚',
   '1-04':'残り1体で各ヒット＋2',
   '1-05':'1ターンにHPを12削ると再生阻止',
   '1-06':'カード4枚目から敵の攻撃＋3ずつ\n毎ターン最大＋12',
   '1-07':'大物は4ターン目から行動',
   '1-08':'加速で連撃強化\n下っ端は2手目に脱力を付与',
   '1-09':'大技のターンに時計のHPを8削ると弱体化',
   '1-10':'信号弾を防ぐと増援を阻止',
   '1-11':'鉄皮が交互に異形を守る',
   '1-12':'前列と後列が交互に攻撃\n片方の列を先に倒そう',
   '2-01':'満潮に殻を閉じて防御。干潮に開く',
   '2-02':'結界1。干潮は敵へのダメージ1.5倍',
   '2-03':'作業兵が人魚を守る\n増水の歌で被弾するとドロー−2枚',
   '2-04':'増水ごとに幼体が1体増える\n親を倒せば増殖停止',
   '2-05':'増水中にブロックを壊すと\n満潮の攻撃が1回に減る',
   '2-06':'満潮は直接攻撃1ヒットで負傷1枚\n1ターンに各自3枚まで',
   '2-07':'機雷を先に壊すと実験体に30ダメージ\n干潮は実験体へのダメージ1.5倍',
   '2-08':'増水の歌を防いでドロー減少を阻止\n潜伏中の防御を壊すと連撃が1回に',
   '2-09':'満潮に卵が孵化。親を倒しても卵は残る',
   '2-10':'捕食で被弾すると冒険終了まで最大HP−3\n増水時は完全防御を狙おう',
   '2-11':'機雷を先に壊すと初回の殻を無効化\n満潮はクラゲがダメージを反射',
   '2-12':'5ターン目の逃走前に盗賊を倒そう',
   '3-01':'毎ターン攻撃が強化\n装置破壊で増幅解除、筋力−3',
   '3-02':'結界2。ブロックを壊すと突進が弱まる',
   '3-03':'3手目に狙撃。照準破壊で次の攻撃中止',
   '3-04':'分身が毎ターン追撃\n破壊で本体に20ダメージ、脱力1',
   '3-05':'拘束弾で被弾すると次の手札1枚を封印',
   '3-06':'衛兵がドローンを守る\n照準を壊すと次の攻撃中止',
   '3-07':'初手で捨て札に瓦礫10枚\n1エナジーで1枚廃棄',
   '3-08':'管理機を倒すと回復と結界補充が停止',
   '3-09':'カード使用ごとに筋力・敏捷−1\nターン終了か装置破壊で解除',
   '3-10':'3手目に副砲が一斉射撃\n副砲破壊で砲台に25ダメージ',
   '3-11':'防壁破壊で衛兵の防御解除、弱体2\n分身破壊で天使に20ダメージ、脱力1',
   '3-12':'3手目は燃料で攻撃強化、4手目は副砲\n装置を壊すと各本体にダメージ'
 };
 function summary(id){return hints[id]||formationRules.sets[id].tip}
 function tip(g){
   if(g.lineup==='2-12'){
     const thief=g.enemies[0];
     if(!thief.hp)return thief.escaped?(g.theft?.lost?cards[g.theft.id].name+'を盗まれた。':'盗賊は逃走した。'):'盗賊を撃破。カードを守った。';
     return (g.theft?'狙いは「'+cards[g.theft.id].name+'」':'対象なし')+'\n'+(g.turn>5?'次の敵行動':'5ターン目')+'に逃走'+(g.coop?'（各自1枚まで）':'');
   }
   if(g.lineup==='3-09'&&!g.enemies[1].hp)return '解析停止。筋力・敏捷が元に戻った';
   return summary(g.lineup);
 }
 function forecast(g,e){
   const p=g.intent(e,g.coop?[g,...(window.online?.allies||[])]:undefined);
   const damage=p.hits>1?p.attack+' × '+p.hits:p.attack;
   return p.value>0?(p.move.name||'攻撃')+' '+damage:p.value<0?'ブロック '+p.guard:p.move.name;
 }
 function cycle(g,e){
   if((e.device&&!['副砲','分身'].includes(e.device))||['fry','larva','reinforcement'].includes(e.role))return '';
   const s=g.formationInfo.members[e.i];
   if(!s)return '';
   // Include non-damaging moves and the opening sequences that do not loop.
   const text={
     plate:'構え → 突進9〜15 → 7',song:g.lineup==='1-03'?'忘却9 → 4×2 → 12':g.lineup==='2-03'?'12 → 歌14 → 16':'8 → 歌14 → 6',
     regen:'8 → 12 → 休息',sleeper:'最初の3ターンは休眠。その後は20 → 休息 → 14',
     speed:'3×3 → 4×3 → 加速',hex:'5 → 脱力1 → 5',clock:'7 → ブロック4 → 大技22',
     scout:'信号弾6 → 8 → 休息',escort:'護衛9 → 護衛9と攻撃5。護衛終了後は毎回12',
     diver:'毎回人魚に防御12。満潮のみ攻撃5。人魚撃破後は毎回12',
     brood:'9 → 増殖 → 10。最大4体',hunter:g.lineup==='2-05'?'14 → 潜伏18 → 8×3':'8 → 潜伏12 → 7×3',
     shell:g.lineup==='2-01'?'16 → 14 → 潜伏32':'9 → 11 → 潜伏32',
     mine:(g.lineup==='2-07'?'4 → 点火 → 自爆22':'待機 → 点火 → 自爆20')+'。自爆は防御可能',
     egg:'露出 → 防御6 → 孵化して毎ターン8',
     guardLeech:'6 → 腐食ヒルに防御12 → 9',drain:'8 → 待機 → 吸血12。与えたHPダメージ分を回復',
     erode:'準備 → 捕食24 → 休息。HPダメージで最大HP−3（冒険終了まで）',
     thief:'品定め → 8 → 12 → ブロック15 → 逃走。強化済みアンコモン、未強化アンコモン、強化済みコモン、未強化コモンの順で1枚を狙う',
     accomplice:'12 → 盗賊に防御12 → 8 → 14 → 12。盗賊がいなくなると毎回12',
     charge:'防御20 → 突進32 → 9×2',seal:g.lineup==='3-10'?'拘束弾10 → 7 → 12':'拘束弾16 → 11×2 → 26',
     bodyguard:'ドローンに防御15。撃破後は毎回16',
     debris:'初回のみ捨て札に瓦礫10枚。その後は18 → 8×3 → 30',
     medic:'8 → 天使を24回復 → 10。天使撃破後は毎回16'
   }[e.role];
   return text||s.actions.map(a=>Array.isArray(a)?a.join('×'):a<0?'ブロック'+(-a):a||'待機').join(' → ');
 }
 function detail(g,e){
   const base=cycle(g,e);
   const note=e.device?g.enemies[e.owner].name+'に接続。破壊で'+feedback[e.device]+(base?'。基本行動　'+base:''):base;
   const badges=[e.ward&&'結界 '+e.ward,e.block&&'防御 '+e.block,e.plate&&'プレート '+e.plate].filter(Boolean);
   const name=e.name+'　'+e.hp+' / '+e.max;
   return '<section class="formationMember" data-role="'+e.role+'" data-active="'+(e.i===g.target)+'">'+
     '<div class="foeArt" style="'+foeArt(e.stage,e.device,false,e)+'"></div><div>'+
     '<strong>'+name+'</strong> '+badges.join(' ・ ')+'<p>'+forecast(g,e)+'</p>'+
     (note?'<small>'+(e.device?'':'基本行動　')+note+'</small>':'')+'</div></section>';
 }
 function show(g){
   const set=g.formationInfo;
   const enemies=g.enemies.filter(e=>e.hp);
   const tide=g.foe.sector===2?'　'+['干潮','増水','満潮'][g.tide]+'（干潮 → 増水 → 満潮）':'';
   const rules=[set.tip];
   if(enemies.some(e=>e.ward))rules.push(ward);
   if(enemies.some(e=>e.device))rules.push('本体を倒すと対応する装置は停止し、破壊時の効果は発生しない。全ての本体を倒すと勝利。');
   modal(set.id+'　'+set.title+'　／　T'+g.turn+tide,
     '<article class="formationGuide"><p class="enemyBrief">'+tip(g)+'</p>'+
     enemies.map(e=>detail(g,e)).join('')+
     '<details><summary>詳しい効果</summary>'+rules.join('<br>')+'</details></article>');
 }
 return {show,tip,summary,heading,ward};
})();

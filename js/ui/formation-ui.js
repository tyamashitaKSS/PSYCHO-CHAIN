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
 function tip(g){
   const set=g.formationInfo;
   if(g.lineup==='2-12'){
     const thief=g.enemies[0];
     if(!thief.hp)return thief.escaped?(g.theft?.lost?cards[g.theft.id].name+'を盗まれた。':'盗賊は逃走した。'):'盗賊を撃破。カードを守った。';
     return (g.theft?'狙いは「'+cards[g.theft.id].name+'」。':'対象なし。')+(g.turn>5?'次の敵行動で逃走。':'5ターン目の敵行動で逃走。')+(g.coop?'各自から最大1枚。':'');
   }
   if(g.lineup==='3-09'&&!g.enemies[1].hp)return '解析装置が停止。筋力と敏捷への影響は解除された。';
   return set.tip;
 }
 function forecast(g,e){
   const p=g.intent(e,g.coop?[g,...(window.online?.allies||[])]:undefined);
   const damage=p.hits>1?p.attack+' × '+p.hits:p.attack;
   const action=p.value>0?(p.move.name||'攻撃')+' '+damage:p.value<0?'ブロック '+p.guard:p.move.name;
   return action+(p.notice?'　'+p.notice:'');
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
   const rules=[tip(g)];
   if(enemies.some(e=>e.ward))rules.push(ward);
   if(enemies.some(e=>e.device))rules.push('本体を倒すと対応する装置は停止し、破壊時の効果は発生しない。全ての本体を倒すと勝利。');
   modal(set.id+'　'+set.title+'　／　T'+g.turn+tide,
     '<article class="formationGuide"><p>'+rules.join('<br>')+'</p>'+
     enemies.map(e=>detail(g,e)).join('')+
     '<small>上段は現在の予告。基本行動は強化や弱体、装置、難度の補正を受ける前の値。</small></article>');
 }
 return {show,tip,heading,ward};
})();

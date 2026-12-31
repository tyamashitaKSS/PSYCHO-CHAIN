'use strict';
// A preview never borrows the current turn, equipment or counters of another form.
const bossGuide=(()=>{
 function phaseOf(s,e){
   if(!e)return 1;
   if(s.rematch)return e.form;
   if(s.infinity)return e.infinityForm;
   if(s.genesis)return e.epoch;
   if(s.wings)return e.fellOn!=null?2:1;
   return e.moonAwake||e.asura||e.cradle||e.eternal||e.deep||e.inverted||e.night||e.absolute?2:1;
 }

 function describe(s,game,view){
   if(s?.kind!=='boss')return null;
   const battle=game?.phase==='battle'&&game.foe===s?game:null;
   const current=battle?phaseOf(s,battle.enemies[0]):null;
   const count=s.infinity?4:s.genesis||s.rematch?3:s.summons?1:2;
   const phase=Number.isInteger(view)&&view>=1&&view<=count?view:current||1;
   const g=phase===current?battle:null,e=g?.enemies[0];
   const guide={current,count,phase,live:!!g,name:s.name,trait:s.trait,rule:s.rule,tip:s.tip,
     next:'',details:[],moves:s.moves,art:e||{},order:'行動順',status:''};
   if(s.rematch)duel(guide,s,g,battle?.partySize||1);
   else if(s.infinity)infinity(guide,s,g,game?game.bossHPVersion||0:s.infinity.health.length-1);
   else if(s.genesis)genesis(guide,s,g);
   else if(s.justice)justice(guide,s,g,battle);
   else if(s.eden)eden(guide,s,g);
   else if(s.sector===2)ocean(guide,s,g);
   else if(s.wings)wings(guide,s,g);
   else if(s.asura)swordsman(guide,s,g);
   else if(s.summons)gravity(guide,s,g);
   else moon(guide,s,g);
   return guide;
 }

 function gravity(d,s,g){
   const e=g?.enemies[0],count=g?.enemies.filter(x=>x.hp&&x.device==='瓦礫').length;
   const awake=e&&e.hp*2<=e.max;
   if(awake)d.trait='重力崩壊・覚醒';
   if(count)d.tip='残る瓦礫は'+count+'個。1個壊すたびに本体に3ダメージ、大技の威力−5。';
   else if(g&&g.turn%4!==1)d.tip='瓦礫は残っていない。今のうちに本体を攻撃しよう。';
   d.next=awake?'覚醒中は《重力崩壊》の基本威力が15に上がる。':'本体のHPが半分以下になると《重力崩壊》の威力＋3。';
   d.details=['《重力解放》で瓦礫を3個生成。各HPは'+s.summonHP+'。全体攻撃でまとめて壊せる。',
     '瓦礫を壊したときのダメージはブロックを無視する。残った瓦礫は《重力崩壊》の後に消える。',
     '《引力弾》でHPを失うと弱体1。'];
   d.effects=['瓦礫3個を生成・ブロック21','8×2','14',(awake?15:12)+'＋瓦礫1個につき5'];
 }

 function wings(d,s,g){
   const e=g?.enemies[0];
   if(d.phase===2){
     d.trait='堕ちた日輪';
     d.moves=s.fallen;
     d.rule=!e?'両翼を失うと攻撃が強くなり、最後に壊した翼の力を継承する。':
       e.legacy===s.wings[0]?'裁きの翼を継承。墜落したターンの終了時に筋力＋2。':
       e.legacy?'慈愛の翼を継承。行動するたびに本体のHPを5回復する。':
       '両翼を同じターンに壊したため、翼の力は継承されない。';
     d.tip=e&&e.fellOn===g.turn?'墜落で今ターンの行動は中止。本体を攻撃しよう。':'《超新星》は強力な一撃。《残照》のターンは攻撃のチャンス。';
     d.details=['墜落するとブロックが消え、本体に20ダメージ。次のターンから行動が変わる。',
       '最後の翼が裁きなら筋力＋2、慈愛なら毎ターンHPを5回復。同時に壊すと継承しない。'];
     return;
   }
   const left=g?.enemies.slice(1).filter(x=>x.hp);
   if(left?.length===1){
     const wing=left[0];
     d.trait='片翼覚醒';
     d.rule=wing.name+'が覚醒。'+(wing.i===1?'攻撃と火傷が強くなる。':'本体のブロックと回復量が増える。');
     d.tip=g.enemies[3-wing.i].brokenOn===g.turn?'今ターン中に残った翼を壊せば、継承を防げる。':
       '残った翼を壊すと本体は墜落し、'+(wing.i===1?'筋力が2上がる。':'毎ターンHPを5回復する。');
   }
   d.next='両翼を壊すと本体のブロックが消え、20ダメージ。今の行動を中止し、次のターンから第2形態へ。';
   const awake=left?.length===1;
   const red=awake?['10','8×2','火傷3枚','10','10']:['6','5×2','火傷2枚','6','6'];
   if(!left||left.some(w=>w.i===1))d.details.push('裁きの翼は本体と同じ順で行動。'+red.join(' → ')+'。火傷は捨て札に加わる。');
   if(!left||left.some(w=>w.i===2))d.details.push('慈愛の翼は1・3・5手目に本体に'+(awake?16:10)+'ブロック、2・4手目にHPを'+(awake?15:10)+'回復。');
   d.details.push('最後に裁きの翼を壊すと本体の筋力＋2。慈愛の翼なら毎ターン本体のHPを5回復。');
 }

 function moon(d,s,g){
   const e=g?.enemies[0],awake=d.phase===2;
   if(awake){
     d.trait='月蝕覚醒';
     d.rule='満月の次は皆既月蝕。ルナは休むが、こちらはカードを使うたびにHPを2失う。';
   }else d.next='ルナのHPが半分以下になると、満月と下弦の月の間に皆既月蝕が加わる。';
   if(g){
     d.status='今は'+s.moves[g.moonPhase][2].name+'　→　次は'+s.moves[g.nextMoon()][2].name;
     if(e.skipMoon)d.tip='《月詠み》で次の'+s.moves[g.nextMoon(false)][2].name+'を飛ばす。';
     else if(e.moonUsed)d.tip='《月詠み》は使用済み。満月は攻撃と防御の両方を意識しよう。';
     else if(g.moonPhase===4)d.tip='エネルギー＋2。HPが少ないときはカードの使いすぎに注意。';
   }
   d.order='月相の順番';
   d.indices=awake?[0,1,2,4,3]:[0,1,2,3];
   d.moves=d.indices.map(i=>s.moves[i]);
   const effects=['9・双方のダメージ半減','6×3・こちらのエネルギー＋1、ドロー＋1枚',
     '30・双方のダメージ1.5倍、ルナの筋力＋2','ブロック24・双方のブロック1.5倍','休止・こちらのエネルギー＋2'];
   d.effects=d.indices.map(i=>effects[i]);
   d.details=['行動の数値には月相の補正を反映済み。新月でHPを失うと、次のターンは敏捷−2。',
     '下弦の月では、こちらの残ったブロックを次のターンに持ち越す。次のターンは敏捷−2。'];
 }

 function swordsman(d,s,g){
   const e=g?.enemies[0];
   if(d.phase===2){
     d.trait='修羅の境地';
     d.moves=s.asura;
     d.rule='体勢の上限は45。《修羅連斬》の次は居合《断罪の大剣》。体勢を0にすると行動を止められる。';
   }else d.next='HPが半分以下で修羅の境地へ。体勢の上限が35から45に上がる。';
   d.details=['1ターンにガイウスのHPを15削ると体勢−5。30削るとさらに−5。',
     '体勢を0にすると行動中止。《致命の一撃》が使え、次の自ターン終了まで与えるダメージが1.5倍になる。'];
   if(d.phase===1)d.details.unshift('守の構えでは最初に25ブロック。残っている間は攻撃カード1枚につき3ダメージの反撃。壊すと体勢−10。');
   if(e){
     d.status='体勢 '+e.posture+' / '+e.postureMax;
     if(e.brokenOn!=null)d.tip='体勢崩壊中。'+(e.brokenOn===g.turn?'次の自ターン':'今ターン')+'終了まで、与えるダメージは1.5倍。';
     else if(e.parrying)d.tip='攻撃後も敵のブロックが残ると反撃で3ダメージ。壊せば反撃が止まり、体勢−10。';
   }
 }

 function duel(d,s,g,party){
   const e=g?.enemies[0],n=d.phase;
   d.moves=s.moves.slice(4*(n-1),4*n);
   d.art=e||{form:n};
   d.trait='吸血と冥王の裁き';
   d.next=n<3?'行動後、吸血が'+(n===1?15:35)*party+'以上、またはHPが'+(n===1?70:35)+'％以下で第'+(n+1)+'形態へ。':'4手目の《冥王十閃》は10連撃。脱力や筋力低下が有効。';
   if(e)d.status='吸血 '+e.drank+'　筋力 '+e.str+(e.pendingStr?'（行動後＋'+e.pendingStr+'）':'')+'　復活'+(e.partner?'済み':'可能');
   d.details=['《タイタス昇華》で一度だけ最大HPの30％まで復活。筋力を引き継ぎ、第3形態になる。',
     '吸血量が足りずHPで形態が変わると、久遠は《献血》で最大HPの5％を消費し、筋力＋5。'];
   if(n===3)d.details.pop();
   if(e?.partner)d.details=['復活は使用済み。もう一度HPを0にすれば勝利。'];
   else d.details.unshift('《冥王の裁き》も吸血の対象。完全にブロックすれば吸血も筋力上昇も防げる。');
 }

 function ocean(d,s,g){
   const e=g?.enemies[0],second=d.phase===2;
   d.order='水位ごとの行動';
   d.indices=[0,1,2];
   if(s.brood){
     const b=s.brood,waiting=e&&e.cradle&&!e.awakeCradle;
     d.moves=second&&!waiting?b.awakeMoves:s.moves;
     d.names=['深海の咆哮','母体防衛','深海捕食'];
     if(second){
       d.trait='深淵の揺籃';
       d.rule=waiting?'次のターンから本体の行動が強化され、眷属は幼体から育つ。':'干潮に幼体が2体現れ、増水で成体になる。満潮の行動後に本体が生き残りを捕食する。';
       d.tip='眷属を2体とも倒すと本体のブロックと母性本能が消え、本体に弱体2を与える。';
     }else d.next='本体のHPが半分以下になると、次のターンから眷属は幼体で出現。';
     if(g){
       const living=g.enemies.slice(1).filter(w=>w.hp);
       if(living.length){
         const age=living[0].age;
         d.status=b.ages[age]+' '+living.length+'体　1体倒すと本体に'+b.reverse[age]+'ダメージ、次の攻撃＋'+b.rage[age];
       }else d.tip='眷属は全滅。次の干潮まで本体を狙おう。';
     }
     d.details=b.ages.map((age,i)=>age+'（HP'+b.hp[i]+'）を倒すと本体に'+b.reverse[i]+'ダメージ。母性本能で次の攻撃＋'+b.rage[i]+'。').slice(second&&!waiting?1:0);
     d.details.push('紅は幼体で6、成体で6×3の攻撃。蒼は本体に15、成体で30ブロック。',
       '翠は幼体なら捨て札に《感染》1枚、成体なら山札に2枚を追加する（合計最大5枚）。',
       '捕食すると、紅なら本体の筋力＋2、蒼ならHPを30回復、翠なら最大HPと現在HPが20ずつ増える。');
   }else if(s.nereis){
     const limit=second?4:2;
     d.names=['海の抱擁','祈りの障壁','溺没の祈り'];
     d.effects=['18','12・ブロック25',second?'8×3 → 8×4 → 8×5 → 8×6':'8×3 → 8×4'];
     if(second){
       d.trait='永遠の海';
       d.rule='満潮は最長4ターン。呼吸が0になるか、4ターン目の《終末の洗礼》を受けると必ず溺水する。';
     }else d.next='HPが半分以下になると、満潮が最長2ターンから4ターンに延びる。';
     if(g?.tide===2){
       d.names[2]=['溺没の祈り','深海への誘い','深海への誘い','終末の洗礼'][e.highRound];
       d.effects[2]='8×'+(3+e.highRound)+(e.highRound===3?'・溺水':e.highRound===0?'・脱力1':'');
       d.status='満潮 '+(e.highRound+1)+' / '+limit+'　呼吸 '+g.breath+' / 5';
       if(e.highRound===3)d.tip='《終末の洗礼》は完全防御でも溺水。HPを10失い、次のドローが1枚減る。';
       else if(e.surfaced)d.tip='浮上成功。今ターンの攻撃をしのぐと干潮に戻る。';
       else if(!g.surfaceUsed)d.tip='《水面への浮上》で呼吸＋3。使用後に呼吸が5なら、次は干潮に戻る。';
     }
     d.details=['呼吸は増水の終了時に−1、満潮の終了時に−2。敵のHPを30削ると＋1、完全防御で＋1（各ターン1回ずつ）。',
       '溺水でHP−10、次のドロー−1枚。呼吸は2に戻る。干潮に戻ると呼吸は5になり、ネレイスはHPを'+(second?35:25)+'回復、筋力＋'+(second?2:1)+'。',
       '満潮の初日に脱力1。《水面への浮上》で呼吸＋3と8ブロック。呼吸が5に達すれば次は干潮。満潮1周期に1回使える。'];
   }else if(s.nautilus){
     const waiting=second&&e&&!e.deepTurn,deep=second&&!waiting;
     d.names=deep?['冥界砲撃','冥海装填','冥界水葬魚雷']:['幽霊砲撃','水葬準備','水葬魚雷'];
     d.effects=[deep?'26・霊体化':'22・霊体化',deep?'18・魚雷7発':'14・魚雷6発','8×残った魚雷の数'+(deep?'・霊体化':'')];
     if(second){
       d.trait='冥海航行';
       d.rule=waiting?'次の水位から行動が強化され、干潮に加えて満潮でも霊体化する。':'干潮と満潮はターン終了まで霊体化。1ヒットのダメージは最大1。軽減した分だけ霊魂がたまる。';
     }else d.next='HPが半分以下になると、次の水位から満潮でも霊体化する。';
     if(g?.tide===1){
       d.tip=e.torpedoes===2?'魚雷は残り2発。これ以上は壊せないので、満潮の攻撃に備えよう。':
         '本体のHPを15削るたびに魚雷を1発破壊。'+(e.detonated?'誘爆済み。さらに1発壊せる。':'4発壊すと誘爆し、本体に20ダメージ。');
     }else if(g&&e.burstTurn===g.turn)d.tip='暴走で行動中止。ターン終了まで1ヒット最大1。今ターンはもう霊魂がたまらない。';
     else if(g?.tide===2&&!e.spectral)d.tip='残った魚雷の数だけ連撃が来る。次の干潮で再び霊体化する。';
     d.details=['霊魂は敵の行動後に本体への貫通ダメージに変わる。20未満は半分、40以上なら弱体1も付与。60で即座に暴走し、60ダメージと弱体2を与えて行動を止める。暴走は1ターンに1回。霊体化はターン終了まで続く。',
       '干潮終了時に霊魂が20未満なら本体に40ブロックと筋力＋2。20～39なら20ブロック。',
       '増水中、本体のHPを15削るごとに魚雷が1発減る（残り2発まで）。4発壊すと誘爆で本体に20ダメージ。満潮の魚雷でHPを失っても弱体1を受けずに済む。'];
   }else if(s.dagon){
     d.names=second?['深淵の鉾','逆流の防壁','天災・大津波']:['海王の鉾','王の防壁','大津波'];
     d.effects=[second?'24・筋力＋3':'20・筋力＋2',second?'12×2・ブロック40':'10×2・ブロック30',(second?30:25)+'＋威厳×5'];
     if(second){
       d.trait='天地逆転';
       d.indices=[0,2,1];
       d.rule='水位は干潮 → 満潮 → 増水の順。攻撃でこちらがHPを失うと威厳＋1、完全防御で−1。';
     }else d.next='HPが半分以下で水位が逆回りに変わる。王権崩壊中を除き、威厳は最低3まで戻る。';
     if(e?.majesty===5){
       d.names[2]='天地海嘯';
       d.effects[2]=(second?20:18)+'×3・被弾で弱体1';
     }
     if(g){
       d.status='王の威厳 '+e.majesty+' / 5';
       if(!e.majesty)d.tip='王権崩壊。ダゴンは次の行動を休み、威厳が3に戻る。';
       else if(e.reverseGuard)d.tip='防壁を壊すと威厳−1。残すと次の行動前にダゴンが残りブロックの半分だけHPを回復。';
       else if(g.tide===2&&e.majesty===5)d.tip='威厳5で《天地海嘯》。威厳を1つでも下げると大津波に戻せる。';
     }
     d.details=['威厳は最初は3。連撃でも威厳の増減は1回。1ターンにHPを40、80削った時点でも各−1。',
       '威厳0で王権崩壊。ダゴンのブロックが消え、筋力−3、弱体2。次の行動を休むと威厳は3に戻る。',
       '満潮で威厳5なら《天地海嘯》（'+(second?20:18)+'×3）。HPを失うと弱体1。攻撃後は威厳3に戻る。筋力の上限は10。',
       '増水の防壁を壊すと威厳−1。残すと次の行動前にダゴンが残りブロックの半分だけHPを回復。',
       'こちらは干潮に削った敵HPの半分を次のターンにブロックとして得る。増水では攻撃後のブロックを持ち越せる（各最大30）。'];
   }
   const tides=['干潮','増水','満潮'];
   d.names=d.indices.map(i=>tides[i]+'・'+d.names[i]);
   d.moves=d.indices.map(i=>d.moves[i]);
   if(d.effects)d.effects=d.indices.map(i=>d.effects[i]);
 }

 function eden(d,s,g){
   const e=g?.enemies[0],night=d.phase===2;
   d.art={night};
   if(e?e.edenStep===-1:!night){
     d.opening=s.eden.opening;
     d.order='初手の後は繰り返し';
   }
   if(night){
     d.name='終焉管理AI・EDEN';
     d.trait='永久夜';
     d.moves=s.eden.night;
     d.rule='3ターンごとに日没。《黄昏の審判》は手札・山札・捨て札の《斜陽》1枚につき威力＋5。';
     d.tip='黒陽を倒すと本体に15ダメージ。《斜陽》を手札から優先して最大2枚廃棄できる。';
   }else d.next='HPが半分以下で第2形態へ。使用枚数と《斜陽》の威力は引き継ぐ。';
   if(g){
     const held=g.sunsetCount(g.hand);
     d.status='斜陽 '+g.sunsetCount()+'枚　手札 '+held+'枚　終了時 '+g.incomingDamage(held*g.sunsetPower())+'ダメージ';
     if(!night)d.tip='今は《斜陽》1枚で'+g.sunsetPower()+'ダメージ。日没のたびに倍になる。';
   }
   d.details=['日没でEDENの筋力＋3、捨て札に《斜陽》を1枚追加。手札の《斜陽》は日没で倍になる前にダメージを与える。'];
   if(night)d.details.push('カードを6枚使うたびに、さらに捨て札に《斜陽》を1枚追加。',
     '形態が変わったときと《永久夜》で、《斜陽》3枚につき黒陽1体になるまで補充（最大3体）。黒陽は基本HP50、毎ターン8ダメージ。',
     '黒陽を倒すと《斜陽》を手札、捨て札、山札の順で探して廃棄する。');
   else d.details.push('開幕時に50ブロック。カードの使用枚数はターンをまたいで数える。');
 }

 function justice(d,s,g,battle){
   const e=g?.enemies[0],absolute=d.phase===2,limit=battle?.enemies[0].justiceLimit;
   d.art={absolute};
   if(limit)d.rule='1ターンに'+(battle.coop?'全員で':'')+'カードを'+limit+'枚使うと、最後のカードの効果が終わった後にターンが強制終了する。';
   if(e){
     const left=e.justiceLimit-e.justiceCards;
     d.status='使用 '+e.justiceCards+' / '+limit+'枚　'+(left?'あと'+left+'枚で強制終了':'ターン強制終了');
     if(!absolute)d.tip='装置を壊すと本体の筋力＋4、次の攻撃の初撃＋15。上限が近ければ先に防御しよう。';
   }
   if(absolute){
     d.name='絶対正義・JUSTICE';
     d.trait='正義の収束';
     d.moves=s.justice.absolute;
     d.tip=g&&!g.justiceTarget()?'装置はもうない。《最終判決》のたびに本体の筋力＋3。':
       '《最終判決》後に残りHPの割合が高い装置を吸収。本体がHPを60回復し、筋力＋4。';
   }else{
     d.next='本体のHPが半分以下、または装置を両方壊すと第2形態へ。筋力＋3、ブロック＋50。';
     const wall=!g||g.enemies[1].hp,gun=!g||g.enemies[2].hp;
     d.verdict=wall?(gun?'40・ブロック40':'30・ブロック60'):'14×3';
     if(g&&!wall)d.decree=true;
   }
   d.details=[];
   if(!absolute)d.details.push('開幕時に40ブロック。《判決執行》は両方稼働で40＋ブロック40、防壁だけなら30＋ブロック60、副砲だけなら14×3。');
   if(!g||g.justiceTarget()){
     d.details.push('装置を壊すと本体の筋力＋4、次の攻撃の初撃＋15。防壁を壊すと本体のブロックは消える。残った装置はHPを40回復し、40ブロックと増幅1段階を得る。',
       '行動が一巡するたびに装置を増幅。防壁は30ブロックから10ずつ増加（最大70）。副砲は5×3から1発につき1ずつ増加（最大9×3）。',
       '副砲が動いている間は、本体の2手目でこちらに弱体1。');
   }
   d.details.push('破壊または吸収した装置の力は本体が継承。防壁なら毎ターン25ブロック'+(absolute?'。':'、《正義の布告》でさらに筋力＋2。')+'副砲なら攻撃後に（4＋筋力）×2の追撃。');
 }

 function infinity(d,s,g,bossHPVersion){
   const e=g?.enemies[0],n=d.phase,spec=s.infinity;
   d.name=e?.name||spec.names[n-1];
   d.art=e||{infinityForm:n};
   const {body:hp,heart,reboot}=spec.health[bossHPVersion];
   if(n<4)d.next=(e?'本体の':'本体の基本HPは'+hp[n-1]+'。')+
     'HPが0になると停止し、ターン終了後に第'+(n+1)+'形態で復活（基本HP'+hp[n]+'）。';
   if(e?.infinityRevive){
     const {form,copies}=e.infinityRevive;
     d.trait='機能停止';
     d.status='第'+n+'形態 撃破　次の形態のHP '+g.infinityMax(form);
     d.rule='今ターンは本体も装置も行動しない。ターン終了後に第'+form+'形態で復活する。';
     d.tip='残りの連撃や追加ダメージは次の形態に届かない。'+(copies?'撃破時の分身'+copies+'体分のブロックを引き継ぐ。':'');
     d.next='次は'+spec.names[form-1]+'。';
     d.moves=spec[['moves','replication','solid','final'][form-1]];
     d.order='復活後の行動順';
     return;
   }
   if(n===1){
     d.trait='修復装置';
     d.rule=s.tip;
     d.tip=e?.spectral||!e?'最初のターンは本体へのダメージが1回につき最大1。修復装置を狙おう。':
       g.enemies[1].hp?'修復装置が毎ターン本体のHPを12回復する。スキルの使いすぎに注意。':
       '修復装置は停止中。3ターンごとの再建前に本体を攻めよう。';
     d.details=['修復装置は毎ターン本体のHPを12回復。壊しても3ターンごとに再建され、そのとき脱力1を受ける。',
       '第1～第3形態では毎ターン本体の筋力＋1。第2形態に移るときは、スキルで増えた分だけが消える。'];
   }else if(n===2){
     d.trait='連鎖増殖';
     d.moves=spec.replication;
     d.rule='分身1体につき本体の攻撃＋3。分身が3体いるときに増殖すると、完全同期で本体が大幅に強くなる。';
     d.tip='分身を倒すと本体に15ダメージ。全滅させるとさらに30ダメージと弱体2を与えられる。';
     if(g){
       const {count,sync,growing}=g.replicationState();
       d.status='分身 '+count+' / 3体　'+(!count?'再複製':sync?'完全同期の予告':growing?'次は増殖':'次は攻撃');
       if(sync)d.tip='今ターン中に分身を1体倒せば、完全同期を防げる。';
       if(!count)d.tip='分身は全滅。次の行動は再複製で、本体は攻撃しない。';
     }
     d.next+='残った分身1体につき本体に30ブロック。';
     d.details=['本体は30ブロックと分身1体で開始。分身は10ダメージの攻撃と増殖を交互に行う。',
       '完全同期で本体は分身をすべて吸収し、HPを90回復。筋力＋6、ブロック＋60。次は分身1体から再開。',
       '分身が全滅すると本体は次の攻撃を休み、1体を再複製する。毎ターン本体の筋力＋1。'];
   }else if(n===3){
     d.trait=e?.spectral?'位相転換・霊体':'位相転換・実体';
     d.moves=e?.spectral?spec.spectral:spec.solid;
     d.rule='実体で2回行動すると霊体化。霊体へのダメージは1回につき最大1。';
     d.tip='霊体になったら連撃で安定度を削ろう。0にすると実体に戻り、行動を中止する。';
     if(e?.spectral){
       d.rule='霊体へのダメージは1回につき最大1。攻撃1ヒットで安定度−1、貫通攻撃なら−2。';
       d.tip='安定度をあと'+e.stability+'削ると実体に戻り、行動中止。本体に'+g.phaseRecoil(e)+'ダメージと弱体2。';
     }else if(e&&e.phaseBreakTurn===g.turn){
       d.trait='位相崩壊';
       d.tip='敵は今ターン行動しない。実体に戻った今が攻めどき。';
     }
     d.next+='霊体で行動するたびに「超越の記憶」＋1。第4形態の初期筋力になる（最大5）。';
     d.details=['攻撃・反撃・拘束・追加ダメージ1回で安定度−1。ブロックを無視する攻撃なら−2。安定度の上限は崩壊するたびに8 → 10 → 12 → 14と増える。',
       '位相崩壊でブロックが消え、本体に弱体2。反動ダメージは霊体の1ターン目なら50、2ターン目なら40、以降は30。',
       '霊体で行動するほど攻撃が激しくなり、最後は《存在消滅》を繰り返す。毎ターン本体の筋力＋1。'];
   }else{
     d.moves=g?g.infinityActions(e):spec.final;
     d.trait='無限再起動';
     d.rule='本体のHPを0にすると心臓が現れる。心臓を破壊すれば勝利。';
     d.tip='本体を倒したターンの残りと、その後の2ターンが攻撃のチャンス。心臓のダメージは残る。';
     d.status=e?'心臓 HP '+(e.heartOpen?e.hp:e.heartHP)+' / '+e.heartMax+'　再起動 '+e.reboots+'回':'';
     if(e?.heartOpen){
       d.trait='心臓露出';
       d.order='再起動までの行動';
       d.rule='心臓を破壊すれば勝利。'+(e.exposedOn===g.turn?'今ターンの残りと、次の2ターンで攻撃できる。':
         e.heartTurns===1?'今ターン終了時に再起動する。':'次のターン終了時に再起動する。');
       d.tip='再起動しても心臓のダメージは残る。心臓の残りHPが少ないほど復活する本体も弱くなる。';
     }else d.next=(e?'':'基本HPは本体が'+hp[3]+'、心臓が'+heart+'。')+
       '本体は行動するたびに筋力＋'+(g?g.infinityGrowth(e):3)+'、ブロック＋'+(g?g.infinityBarrier(e):30)+'。';
     d.details=['心臓の基本HPは'+heart+'。心臓の残りHPが減ると、再起動時の本体の基本HPも'+reboot.join(' → ')+'と下がる。',
       '本体の残りHPを超えたダメージの半分が心臓に移る。連撃の残りは心臓に当たる。',
       '再起動で本体の筋力＋5。行動ごとのブロックは30から10ずつ増える（最大60）。',
       '再起動1回で《無限連撃》が6連撃に、2回で《永久機関》に20の攻撃が加わる。3回目からは行動ごとの筋力が＋3から＋5になる。'];
   }
 }

 function genesis(d,s,g){
   const e=g?.enemies[0],n=d.phase;
   d.art={epoch:n};
   d.moves=[s.moves,s.genesis.reshape,s.genesis.ending][n-1];
   d.name=[s.name,'世界再編・GENESIS','創世神・GENESIS'][n-1];
   const chain='束縛中は、ターン開始時に手札の左端にあった3枚のうち、使えるのは1枚だけ。';
   if(n===3){
     d.trait='終末創造';
     d.rule='終末カウントは8から始まり、毎ターン−1。終末核がある間はさらに−1。0で《世界消滅》が発動し、999ダメージ。';
     d.tip='終末核を壊すとカウント＋3、他の核は＋1。すべて壊すとカウントが止まる。本体を倒せば勝利。';
     if(e){
       if(e.doomClock==null){
         d.trait='創世崩壊';
         d.rule='核はすべて破壊済み。《世界消滅》は発動しない。';
         d.tip='残るのは本体だけ。HPを0にすれば勝利。';
       }else{
         const {decay,doom}=g.genesisState();
         d.status='終末カウント '+e.doomClock+' → '+Math.max(0,e.doomClock-decay)+(doom?'　世界消滅の予告':'');
         if(!g.enemies[3].hp){
           d.rule='終末核は破壊済み。カウントは毎ターン1減り、0になると《世界消滅》で999ダメージ。';
           d.tip='核を1基壊すたびにカウント＋1。すべて壊すとカウントが止まる。';
         }
       }
     }
     d.details=['創世核は毎ターン本体に60ブロック。破壊でブロックが消え、本体に弱体2。',
       '生命核は本体のHPを毎ターン50回復。破壊で本体に60ダメージ。',
       '核をすべて壊すと創世崩壊。本体に100ダメージを与え、筋力−5。敵の行動も止める。'];
   }else{
     if(n===2){
       d.trait='世界再編';
       d.rule='装置は3基。換装時に残っていた装置1基につき、本体がHPを回復し、創造エネルギー＋20。';
     }
     if(e){
       d.status='創造エネルギー '+e.creation+' / 100　装置破壊 '+e.recorded+'基';
       if(e.failure)d.tip='装置が全滅し、行動中止。換装も1ターン遅れる。';
       else if(e.creation>=100)d.tip='《天地創造》の予告。装置を1基壊すか、今ターンに本体のHPを計100削って阻止しよう。';
       else if(g.turn===1)d.tip='《光鎖・束縛》の後は、ターン開始時に手札の左端にある3枚のうち、使えるのは1枚だけ。';
     }
     d.next=n===1?'本体のHPが半分以下で第2形態へ。装置が3基になり、本体に80ブロックと筋力＋3。':
       '本体のHPが25％以下で第3形態へ。装置を累計3基壊すごとに、次の形態の核が弱くなる。';
     d.details=['装置はそれぞれ3ターンごとに換装。同じ種類が出るたびに最大Lv.3まで強化される。',
       '換装時に残った装置1基につき、残りHPに応じて本体のHPが10～40回復し、筋力が最大2上がる。',
       '創造エネルギーは毎ターン＋10。装置が残ったまま換装すると1基につき＋20。装置を壊すと−20、1ターンに本体のHPを100削ると−10。',
       '100で《天地創造》。威力60の攻撃後、本体のHPを80回復し、筋力＋3。全装置を換装する。',
       '装置をすべて壊すと創造失敗。本体に80ダメージと弱体2。ブロックと創造エネルギーが消え、行動中止。換装は1ターン遅れる。',
       '装置を累計3基壊すごとに、各核の基本HPが180から30ずつ減る（最低90）。'];
   }
   if(!g||g.lightChain||g.turn===1)d.details.unshift(chain);
 }

 function effect([v,h=1,m={}],d){
   if(m.interrupted)return '行動なし';
   if(m.lockdown)return '弱体'+m.lockdown+'・脱力'+m.lockdown;
   if(m.sunset)return '日没・筋力＋3・斜陽1枚追加';
   if(m.judgment)return '20＋斜陽の枚数×5';
   if(m.verdict)return d.verdict;
   if(m.converge)return '45・正義の収束';
   if(m.restore)return '筋力＋'+m.strength+'・体勢＋'+m.restore;
   if(m.parry)return 'ブロック'+m.parry+'・反撃3';
   const values=[];
   if(v>0)values.push(v+(h>1?'×'+h:''));
   if(m.last)values.push('追撃'+m.last);
   if(v<0||m.guard)values.push('ブロック'+(m.guard||-v));
   if(m.strength)values.push('筋力＋'+(m.strength+(d.decree&&v<0?2:0)));
   if(m.shift)values.push('霊体化');
   if(m.phaseFrail||m.condition==='frail')values.push('弱体1');
   if(m.condition==='down')values.push('脱力1');
   if(m.name==='存在消滅')values.push('以降繰り返し');
   return values.join('・');
 }

 function sequence(d,g,team){
   const plan=d.live&&!g.enemies[0].infinityRevive?g.intent(g.enemies[0],team):null;
   const lines=d.moves.map((move,i)=>({
     step:i+1,name:d.names?.[i]||move[2].name,effect:d.effects?.[i]||effect(move,d)
   }));
   if(d.opening){
     lines.unshift({step:'初手',name:d.opening[2].name,effect:effect(d.opening,d),current:plan?.index===-1});
     return lines;
   }
   if(!plan)return lines;
   const m=plan.move;
   // These actions replace the normal rotation for just this turn.
   const special=m.lightChain?'次のターンから束縛':m.creation?'60・HP80回復・筋力＋3':m.doom?'999':
     m.crash||m.stunned||m.interrupted?'行動中止':m.replication&&m.support?'攻撃なし':'';
   const index=d.indices?d.indices.indexOf(plan.index):g.foe.rematch?plan.index%4:plan.index;
   if(special&&lines[index]?.name!==m.name){
     const name=m.crash?'墜落':m.replication?'再複製':g.foe.nautilus?'霊魂の暴走':m.name;
     lines.unshift({name,effect:special,current:true});
   }else if(lines[index]&&(!m.name||d.names||lines[index].name===m.name))lines[index].current=true;
   return lines;
 }
 return {describe,sequence};
})();
if(typeof module!=='undefined')module.exports=bossGuide;

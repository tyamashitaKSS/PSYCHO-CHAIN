'use strict';
const main=document.querySelector('main'), dialog=document.querySelector('dialog');
let game, selected=-1, sound=true, motion=true, busy=false;
let pendingEnd=null,fastMotion=false;
function alcorSprite(g){
 return '<div class="sprite alFighter" data-invasion="'+g.alcor.invasion+'" data-stance="'+(g.alcor.fire?'fire':'sword')+'"><span></span></div>';
}
const rimeReversalExample='例えば、1ターン目に《極光反転》を2回使うと、2ターン目の最初の《極光反転》は最終段とブロックが各＋8。ほかの強化がなければ、最終段は13ダメージ、獲得ブロックは12です。';
function rimeBladeTag(n){
 return n?'<b class="riCount" data-blades="'+n+'" data-status="氷閃剣" data-title="頭上の氷閃剣 '+n+'本" data-hint="自分の攻撃がこの敵に1ヒットするたびに1本落下。残りは次の攻撃に持ち越す。落下で別の剣は落ちない。">剣 ×'+n+'</b>':'';
}
// The committed hand already shows the final board. Replay the suspended
// blades with the strike, without touching the battle state.
function showRimeBlades(i,n){
 const unit=document.getElementById('unit'+i);
 if(!unit)return;
 const tag=unit.querySelector('.riCount'),stack=unit.querySelector('.riSuspended');
 if(Number(tag?.dataset.blades||0)===n&&!!stack===!!n)return;
 if(!n){tag?.remove();stack?.remove();return}
 if(tag){
   tag.dataset.blades=n;
   tag.dataset.title='頭上の氷閃剣 '+n+'本';
   tag.textContent='剣 ×'+n;
 }else unit.querySelector('.tags')?.insertAdjacentHTML('beforeend',rimeBladeTag(n));
 // Falling blades keep the remaining hover animations and the open status
 // target alive. Only seven are visible, regardless of the actual count.
 const visible=Math.min(7,n);
 if(stack&&stack.childElementCount>=visible){
   if(stack.childElementCount===visible)return;
   while(stack.childElementCount>visible)stack.lastElementChild.remove();
   for(let j=0;j<visible;j++)stack.children[j].style.setProperty('--lane',j-(visible-1)/2);
 }else if(stack)stack.outerHTML=rimeBlades(n);
 else unit.querySelector('.sprite')?.insertAdjacentHTML('beforeend',rimeBlades(n));
}
function rimeBlades(count){
 if(!count)return '';
 const n=Math.min(7,count);
 return '<span class="riSuspended" aria-hidden="true">'+Array.from({length:n},(_,i)=>{
   const wing=i%2?1:-1,rank=Math.floor(i/2);
   const lane=i-(n-1)/2;
   return '<i style="--side:'+wing+';--rank:'+rank+';--lane:'+lane+';--phase:'+i+'"></i>';
 }).join('')+'</span>';
}
function rimeSprite(g){
 const glow=g.hand.includes(rimeKit.finish);
 return `<div class="sprite alFighter riFighter${g.block>0?' riBraced':''}${glow?' riExposed':''}" data-stance="sword"><canvas class="riRest" width="756" height="504" aria-hidden="true"></canvas></div>`;
}
function portrait(key){
 const bg=battleArt.background;
 if(key==='queen')return 'background:'+bg('queen/stance.webp')+' center bottom / contain no-repeat';
 if(key==='elias')return 'background:'+bg('elias.png')+' center bottom / contain no-repeat';
 if(key==='rime')return 'background:'+bg('alcor/rime.webp')+' 14% center / cover no-repeat';
 if(key==='steam')return selectionPortrait(key,true);
 if(key==='sumire')return 'background:'+bg('sumire/battle/stance.webp')+' center bottom / contain no-repeat';
 if(key==='violette')return 'background:'+bg('violette-right.png')+' center bottom / contain no-repeat';
 if(key==='jeff')return 'background:'+bg('jeff/normal.png')+' center/contain no-repeat';
 if(key==='alcor')return 'background:'+bg('alcor.png')+' center top / contain no-repeat';
 if(key==='concert')return 'background:'+bg('kanade-another-live.png')+' 42% 35% / cover no-repeat';
 if(key==='kanade')return 'background:'+bg('kanade.png')+' center 35% / cover no-repeat';
 if(key==='koga')return 'background:'+bg('koga/stance.webp')+' center bottom / contain no-repeat';
 if(key==='yato')return 'background:'+bg('yato/stance.webp')+' center bottom / contain no-repeat';
 if(key==='eye')return 'background:'+bg('eye/guard.webp')+' center bottom / contain no-repeat';
 return key==='chain'?'background-image:'+bg('fighters.png')+';background-size:300% 213.33%;background-position:0 0':
 'background-image:'+bg('heroes.png')+';background-size:300% 100%;background-position:'+(['blood','ice','eye'].indexOf(key)*50)+'% 0';
}
const ascentRules=[
 ['通常','追加の制約なし'],
 ['強敵の群れ','強敵の配置割合はA0で約15%、A1〜2で約20%、A3〜4で約25%、A5以上で約33%（ショップ・宝箱・ボスを除く）'],
 ['疲弊','初期HPは最大値の80%。第1・第2層クリア時の回復は不足分の80%'],
 ['貧困','戦闘報酬のゴールドが25%減少'],
 ['狭いベルト','薬瓶の初期枠が3枠から2枠に減少'],
 ['深淵の刻印','初期デッキに使用・削除不可の呪いが1枚追加。ターン終了時に手札にあれば廃棄'],
 ['インフレ','商店のカード削除費用が60Gから80Gに上昇'],
 ['枯渇','レア抽選率が通常戦で3%、強敵戦で7%に低下'],
 ['頑強なる敵','全敵のHPが1.1倍'],
 ['凶悪なる敵','全敵の攻撃力が1.1倍'],
 ['連戦','第1層・水没地下都市・天頂管理区画のボスに解除できる特殊効果を追加。水没地下都市のボスは初回満潮までHP減少に上限。第3層の最終ボスが2連戦。間に追加回復・報酬なし']
];
function levelPicker(){
 const max=journal.unlockedLevel();
 const selected=window.lab?0:journal.lastAscent();
 return '<select id="level" aria-label="アセンション">'+ascentRules.map(([name],i)=>
   '<option value="'+i+'"'+(i===selected?' selected':'')+(i>max?' disabled':'')+'>A'+i+' '+name+(i>max?'　未解放':'')+'</option>').join('')+'</select>'+
   btn('ascentInfo','制約','', 'aria-label="アセンションの制約を確認"');
}
function ascentBadge(g){
 const level=g.ascent,label='アセンション A'+level;
 return btn('ascentInfo','A'+level,'ascentBadge','aria-label="'+label+' の制約を確認" title="'+label+'　'+ascentRules[level][0]+'"');
}
function ascentInfo(){
 const picker=document.querySelector('#level');
 const level=picker?Number(picker.value):game.ascent;
 const intro=picker?'<p><strong>※現在仮実装のため調整する予定です</strong></p><p>最初はA0のみ選べます。解放済みの最高難度をクリアすると、次の1段階が解放されます（最大A10）。解放状況は全キャラクター共通です。</p><p>下位の制約もすべて適用されます。</p>':'';
 const rules=picker?ascentRules:ascentRules.slice(0,level+1);
 const note=intro;
 modal('アセンション A'+level,'<article>'+note+
   rules.map(([name,description],i)=>i===0&&level?'':'<p style="opacity:'+(i>level?'.6':'1')+'"><b>'+
     (i===level?'▶ ':i<level?'✓ ':'')+'A'+i+'　'+name+'</b><br>'+description+
     (i===5&&(picker||game.stageBalance>=2)?'。変異実験棟のボスは序盤の基本攻撃が弱く、3ターンごとに強まる':'')+'</p>').join('')+'</article>');
}
function roster(initial='chain'){
 gameAudio.scene(null);
 window.online?.reset();
 delete main.dataset.seed;
 game=null;
 main.innerHTML=`<section class="roster">
 <header>${btn('home','‹ タイトル')}${levelPicker()}<span class="line"></span>${toolbar()}</header>
 <div class="heroDetails"></div><div class="heroIcons" aria-label="異能力者を選択">${Object.entries(heroes).map(([key,h])=>btn('focusHero:'+key,
 '<span><small>'+heroBetaLabel(key)+'</small></span>'+(h.selectionName??h.name)+'<i class="heroStars" aria-hidden="true"></i>')).join('')}</div></section>`;
 main.querySelector('#level').onchange=()=>{
   const current=main.querySelector('.heroIcons [aria-pressed="true"]');
   selectHero(main.querySelector('.roster').dataset.style||current.dataset.do.split(':')[1]);
 };
 selectHero(initial);
}
function info(g){return g.queenForge?.petals!=null?queenForgeUI.gauge(g):g.bj?sumireUI.table(g):g.queen?queenUI.gauge(g):g.koga?kogaUI.blood(g):g.yato?yatoUI.gauge(g):terms(statusPanel(g))}
function statusPanel(g){
 if(g.key==='eye')return seals.eye(g);
 if(g.key==='blood')return seals.blood(g);
 if(g.key==='ice'){
   const effects=[g.free?'次 0コスト':'',g.repeat?'残響':'',g.debt?'次 エネルギー'+delta(-g.debt):'',g.drawDebt?'次 ドロー'+delta(-g.drawDebt):''].filter(Boolean).join(' / ');
   return effects?'<aside class="iceStatus">'+effects+'</aside>':'';
 }
 return '';
}
function delta(n){return (n>0?'＋':'−')+Math.abs(n)}
const guides={
 queenForge:'初回の鍛造で白の巨剣と黒の巨剣を作ります。毎ターン最初の鍛造に＋8、4ブロック。白は全体に鍛造値の1倍、黒は単体に2倍。鍛造50以上で白は3倍、黒は6倍になります。巨剣は各2コストで、威力は戦闘中ずっと残ります。花弁は3枚から始まり、次のターンに持ち越せます。巨剣を砕くと形態に応じて花弁を3／5／10枚得た後、鍛造20。',
 queen:'敵1体が行動を始めるたびに罪が1増えます。毎ターン、最初に冤罪札で着せる罪は第1層で2倍、第2層以降で3倍です。罪が増えなかった札は初回に数えません。自分のターンに一度、白の《赦し》で守るか、黒の《断罪》で敵全員を斬るかを選んでください。手札の未染色の専用札は戦闘中ずっとその色になります。'+queenLexicon.mercyRule()+'罪3で第二形態になり、白で執行猶予を与え、再犯歴で黒が強化されます。第1層は罪15、第2層以降は罪35で第三形態になり、判決に加えて《恩赦撤回》が使えます。戦闘中に罪の表示を押すと裁判記録を確認できます。',
 koga:'命令は攻撃・追撃・強撃の3種類。上の印が命令、マックスの追加攻撃・番犬・傷付与は札の本文に表示します。命令が3つ揃うと、攻追強なら1コンボ、攻攻追なら2コンボ、攻攻攻なら3コンボ。最後の命令で技が決まります。毎ターン最初のコンボ成立で6ブロックを得ます。攻は末尾2枠を保持し、同じターンの攻締めごとに攻攻攻が強化。強は1ずつ蓄積し、強強強で0コストの「強撃解放」を1枚手札に加えます。保留でき、使用時に蓄積を全て消費して攻撃し、廃棄します。追は次の連撃札の各打にマックスが追撃します。命令欄・蓄積・追撃待機はターンをまたいで残ります。「番犬の連携」とレアパワー全種も「番犬の勘」を発動。戦闘終了まで続き、重複せず強化版を優先します。番犬の札1枚につき命令前にブロック＋2（強化後＋3）。「強撃解放」が手札にあればさらに＋2。「番犬の連携」があれば、毎ターン最初に番犬でブロックを得た時に1枚引きます。敏捷は有効で、暴走の倍率はかかりません。維持費は毎ターン終了時に血液7。HP半分以下で戦闘終了までマックスが暴走し、威力1.5倍・維持費10。戦闘開始時には維持費1回分の血液を得ます。失ったHP分の血液を得ますが、維持費不足で失ったHPは血液に戻りません。',
 yato:'雪は2／4／7ブロック、月は1枚／1枚保留／2枚保留のドロー、花は各敵の初撃に＋3／5／8。各魔眼は毎ターン1回、開く順で強さが決まります。印を同じ種類で3つ、または雪月花の3種類で奥義を生成。残心を含め各3個以上、同じターンに剣技4種類以上で九重雪月花を追加。表裏は別の技、強化版は同じ技として数えます。最後の剣技の印は次のターンに残ります。返し刃はタップか上へのドラッグで両面を確認し、使う面を選ぶと発動します。円形ゲージを押すと詳細を表示します。',
 elias:'捨て札で緑に光るカードを押すとフラッシュバック。青枠は蘇生。ミラはターン終了時にランダムな敵1体を攻撃。捨て札からの使用または埋葬のたびにミラの筋力＋5。',
 rime:'最後の氷閃剣は極光反転に変化し、保留できます。剣を鍛えて連打する氷閃剣、敵の頭上に剣を降らせる凍結、エネルギーを使って最終段を育てる一閃。',
 steam:'「捨て札」で手札と切り替えます。青枠は毎ターン1回、0コストで蘇生し、手札と同じ効果を発動します。金色に光るカードを使うと再利用が続きます。緑に光るカードは連鎖後に使えるフラッシュバックです。捨て札の印の条件を満たすと、再利用で矢印の効果が自動発動します。同じカードは1連鎖で1回まで。同時なら新しい順に発動し、新しい反応が割り込みます。2連鎖でミラが追撃し、3連鎖目から1枚ごとに筋力＋1。埋葬は山札から捨て札に移ったときに発動します。山札を作り直すときは最後に蘇生した1枚を残し、配布後に捨て札を3枚まで補充します。',
 sumire:'毎ターン最初の数字札で自動BET 2。初回無料。21・スタンド・連打のダメージは敵全体に入ります。「技」で次の1枚を技に。「技を固定」で連続使用。開始時の2枚目とヒット直後の札は、手札を選んですり替え可能。山札の数字札が尽きたら捨て札をシャッフル。21と《途中精算》の連打で無料続行。スタンドやバーストの後は「再勝負」から数字札を出すたびに2エネルギー消費。',
 violette:'怪盗ヴィオレット。戦闘開始時に敏捷−3、初手＋2枚、エネルギー＋2。札を使うと数字とスートを記録。ポーカーの役を揃えて全体攻撃。手札上の役一覧で詳細を確認。',
 jeff:'神器を作成し、手札に加えることを「錬成」と呼ぶ。1種類につき錬成枠を1つ使い、手札にあるだけで威光を発揮する。手札を離れると枠が空く。3種類揃えると「メガーロス！」が自動発動。発動中は雷を使うたびにライトニング5が発動。錬成カードはターンをまたいで残り、使うと廃棄される。錬成数が1以下になると解除。初期レリック《アテナ・サポートシステム》は戦闘開始時に《アテナ》を錬成する。レリックを押すと十二柱の生成履歴を確認できる。',
 alcor:'剣技は使用前の侵蝕率に応じて威力が上昇。'+alcorKit.criticalStart+'～99%で臨界。100%で炎技へ、0%で剣技に復帰。炎技の威力は常に2倍。火種で毎ターン最初の炎技使用時に1枚引く。上昇中は15%ごとに灰燼を1枚保留（1往復に最大6枚）。100%で灰燼を廃棄し極光剣に統合。極光剣が山札・捨て札・廃棄札にあれば手札に戻す。手札が満杯なら捨て札へ。灰燼1枚につき威力＋3。炎技と臨界中の剣技で累計灰燼数×2成長。初回生成前の臨界剣技も蓄積。',
 concert:'熱狂3以上で自動的に本奏。光った曲をそのまま出すと、同じコストで強い効果が出ます。「温存」で次の1枚だけ通常に。シオンはデッキの応援札に応じて自動で追撃・防御します。本奏2回で全体技《ラストコード》が解禁され、5回まで強くなります。',
 kanade:'交代で共鳴＋1。毎ターン最初の交代で8ブロックを得て1枚引く。交代時は待機中の掛け合いを優先し、なければ交代先の掛け合いを即発動。即発動した効果は持ち越しません。毎ターン最初の掛け合いで2ブロック。独奏で追奏を1得る。相方の直接攻撃で全消費し、1につき2ダメージを追加。共演と合体技は直前の演者と掛け合いを維持。音紋は自分の印だけを1個3ダメージで起爆。共通カードは演者を、合体技は攻撃型か防御型を選ぶと発動します。',
 blood:'闘争本能は発動後の自傷回数に応じて筋力を得ます。HP下の炎は次の成長が最も近い1枚の進捗です。HPを失った分だけ血液を獲得（最大20）。自傷はブロックを無視します。HP半分以下またはカード効果で戦闘終了まで獣化。次の戦闘では開始時のHPで再判定します。筋力は攻撃の各ヒットに加算。傷を参照しても傷は減りません。傷は蓄積し、敵のHPが傷の値以下になると即座に撃破します。HPゲージ左の金色が傷の範囲です。裂傷などで弱体を複数ターン付与し、敵が受けるダメージを25％増やせます。勝利時にHPを11回復。',
 ice:'時間加速カードは時の楔や雪隠れなどのカードで引くと、そのターンだけ0コストになります。氷鏡の盾で手札を上にドラッグするか、記憶の凍結で捨て札を山札へドラッグして次の1枚を仕込めます。初手・通常配布・異常物品のドローは対象外です。加速中は固有の追加効果も発動します。氷晶解放を使った後、破壊する氷弾を上にドラッグするとレベル分引けます。氷弾は手札の右側に最大5枚まで保留。通常の手札上限には含みません。セツナの周囲の氷槍は手札の氷弾に対応し、敵へのドラッグで1枚ずつ無料で発射できます。ターン開始時に氷弾→氷槍→氷塊→巨大氷塊→永久氷山と成長し、威力は'+iceIds.map(k=>cards[k].ice).join('→')+'。空き枠を超えた分は生成されません。凍結は1段階ごとに攻撃の威力が'+combatRules.frostPercent+'％上昇。攻撃ごとに凍結が'+combatRules.frostLoss+'減り、'+combatRules.frostLimit+'で攻撃すると砕氷して0に戻ります。連撃は1回、再演は別の攻撃として数えます。左から2個を合成した氷塊は成長しません。タイムリープは攻撃を最大'+cards.leap.tune.replays+'枚再演します。',
 eye:'深紅の死線を切断。基本威力14以下は刀、15以上は居合、防御は体術、強化は任意。連撃を1発でも完全防御すると自由死線を1本獲得。予告を優先し、通常は敵ごとに1攻撃で1本まで。天眼開放は複数本を切断。3本以上で死点穿ちを保留。基本威力は5＋5×切断数×（切断数−1）÷2。使用した相手の切断数だけリセット。陰と陽は各'+combatRules.stanceLimit+'まで持ち越し。上限の間は対応する奥義をターンをまたいで保留し、使用時にそのゲージを0にします。両方が上限なら天地開闢に合体し、使用時に両方を0にします。構えの必要値だけが書かれた技は構えを消費しません。陽光返しは陰と陽を各1消費し、月下流水・日月交代は変換で消費します。抜刀は陽'+combatRules.iaiNeed+'、反撃は陰'+combatRules.iaiNeed+'で'+combatRules.iaiBase+'から'+combatRules.iaiBoost+'に強化。大居合は陰'+combatRules.voidNeed+'で強化。反撃は攻撃を受けた後に発動。未発動の反撃は持ち越せますが、ブロックは次ターンに消えます。'
};
const paths={
 ...cityIcons,
 chain:'M10 13a5 5 0 0 0 7 0l4-4a5 5 0 0 0-7-7l-2 2 M14 11a5 5 0 0 0-7 0l-4 4a5 5 0 0 0 7 7l2-2',
 deck:'M4 3h12v15H4z M19 6v15H7 M7 7h6M7 11h4',
 arrow:'M3 12h17m-7-7 7 7-7 7',
 close:'M5 5l14 14M5 19 19 5',
 settings:'M3 6h5m4 0h9M3 18h10m4 0h4M8 3h4v6H8zM13 15h4v6h-4z',
 help:'M9 9a3 3 0 1 1 4 3q-1 .5-1 2 M12 17v.3 M22 12a10 10 0 1 1-20 0 10 10 0 0 1 20 0',
 bolt:'M14 2 4 14h7l-1 8 10-12h-7z',
 shield:'M12 2 3 6v6q1 6 9 10 8-4 9-10V6z',
 sword:'M4 20 18 6M4 13l7 7M8 12 17 3h4v4l-9 9'
};
function icon(k){return '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="'+paths[k]+'"/></svg>'}
function btn(cmd,label,cls='',more=''){
  return '<button class="'+cls+'" data-do="'+cmd+'" '+more+'>'+label+'</button>';
}
function relicButton(){
 return btn('relics',icon('relic')+(game?'異常物品 '+game.relics.length:'異常物品図鑑'),'relicButton','data-term="異常物品"');
}
function rarityName(id){return {starter:'初期レリック',common:'コモン',uncommon:'アンコモン',rare:'レア'}[relics[id]?.rarity]||''}
const aliceSymbols={
 alicePage:'M10 5H23L30 12V35H10Z M23 5V12H30 M14 29H23',
 aliceFlower:'M20 23C7 26 6 14 14 15C9 6 20 4 20 12C24 3 33 10 26 16C36 15 31 27 23 22L16 35 M19 30Q28 24 30 27Q27 33 19 30 M18 18a2 2 0 1 0 4 0a2 2 0 1 0 -4 0',
 aliceBook:'M4 13Q12 11 20 17Q28 11 36 13V31Q29 29 20 34Q11 29 4 31Z M20 17V34 M20 4V10 M9 5L13 9 M31 5L27 9',
 aliceTea:'M6 16H28V21Q28 31 17 31T6 21Z M28 17Q39 15 34 23L28 25 M5 34H31 M14 12C8 9 17 7 13 4 M22 12C16 9 25 7 21 4',
 aliceComma:'M11 32Q22 27 21 21C8 24 9 6 20 7C35 8 31 31 11 32Z M19 12L16 15',
 aliceCrown:'M7 27L4 11L14 19L20 6L26 19L36 11L33 27Z M9 32H31 M20 19V22'
};
function relicIcon(id){
 if(id.startsWith('subaru_')||id.startsWith('berkano_'))return journey.emblem(id);
 if(relics[id].sectorArt)return sectorEventUI.relic(id);
 if(relics[id].railArt)return railwayEventUI.relic(id);
 const {starterArt}=relics[id];
 if(starterArt!=null){
   const {owner,name,desc}=relics[id];
   const position=`${starterArt%4*100/3}% ${Math.floor(starterArt/4)*100/3}%`;
   return `<span class="relicIcon starter starterTile" style="color:${heroes[owner].color};background-position:${position}" data-relic="${id}" data-hint="" role="img" aria-label="初期レリック　${name}　${desc}"></span>`;
 }
 if(id.startsWith('s2_'))return seaUI.emblem(id);
 if(id.startsWith('s3_'))return zenUI.emblem(id);
 if(id==='starter_sumire'||id.startsWith('kuon_sumire'))return sumireUI.relic(id);
 if(id==='starter_steam'||id.startsWith('kuon_steam'))return steamUI.relic(id);
 if(id.startsWith('kuon_queen'))return queenUI.relic(id);
 if(id.startsWith('kuon_concert'))return concertUI.relic(id);
 if(id==='yatoMirror'||id.startsWith('kuon_yato')||id.startsWith('kuon_koga'))return yatoUI.relic(id);
 if(relics[id].pharmacy)return vialUI.emblem(relics[id]);
 const {art,name,desc,atlas,rarity,seriesArt,encounterArt,supportArt}=relics[id];
 if(id.startsWith('kuon_rime')){
   const emblem=battleIcons[['riEngine','riCrystal','プレート'][Number(id.at(-1))]];
   return `<span class="relicIcon rare" style="background:url('${emblem}') center / contain no-repeat" data-relic="${id}" data-hint="" role="img" aria-label="${name}　${desc}"></span>`;
 }
 if(supportArt!=null)return `<span class="relicIcon emblem supportArt ${rarity}" style="${journey.supportPosition(supportArt)}" data-relic="${id}" data-hint="" role="img" aria-label="${rarityName(id)}　${name}　${desc}"></span>`;
 if(id.startsWith('s1_'))return `<span class="relicIcon emblem cityRelic ${rarity}" style="${cityAtlas('relics',art)}" data-relic="${id}" data-hint="" role="img" aria-label="封鎖市街地限定　${name}　${desc}"></span>`;
 if(aliceSymbols[id])return `<span class="relicIcon ${rarity}" style="background:radial-gradient(circle,#60345f,#201532);box-shadow:inset 0 0 0 1px #dcaf80" data-relic="${id}" data-hint="" role="img" aria-label="アリス限定　${name}　${desc}"><svg viewBox="0 0 40 40" aria-hidden="true"><path d="${aliceSymbols[id]}" stroke="#ffe2a5" stroke-linejoin="round" stroke-linecap="round" stroke-width="2.3" fill="none"/></svg></span>`;
 if(seriesArt!=null)return `<span class="relicIcon emblem relicSeries ${rarity}" style="background-position:${seriesArt%3*50}% ${Math.floor(seriesArt/3)*100}%" data-relic="${id}" data-hint="" role="img" aria-label="${rarityName(id)}　${name}　${desc}"></span>`;
 if(encounterArt!=null||atlas!=null){
   if(encounterArt==null)battleArt.load('relics-extended.webp','auto');
   const tile=encounterArt??atlas;
   const left=id==='decade'?10-(game?.attackClock||0):0;
   const hint=left?'　あと'+left+'回で威力2倍':'';
   return `<span class="relicIcon emblem ${rarity}${encounterArt!=null?" encounterIcon":""}" style="background-position:${tile%6*20}% ${Math.floor(tile/6)*(encounterArt!=null?100/6:20)}%" data-relic="${id}" data-hint="${hint}" role="img" aria-label="${rarityName(id)}　${name}　${desc}${hint}">${left?'<i>'+left+'</i>':''}</span>`;
 }
 if(relics[id].boss){
   battleArt.load('relics-boss.webp','auto');
   return `<span class="relicIcon emblem coreIcon ${rarity}" style="background-position:${art%6*20}% ${Math.floor(art/6)*50}%" data-relic="${id}" data-hint="" role="img" aria-label="${name}　${desc}"></span>`;
 }
 battleArt.load('relics.png','auto');
 const steps={signal:3-(game?.turn%3),phones:3-game?.played,punch:4-game?.played};
 const n=steps[id];
 const count=game?.phase==='battle'&&n>0?'<i>'+n+'</i>':'';
 const hint=count?'　あと'+n+(id==='signal'?'ターン':'枚'):'';
 return `<span class="relicIcon" data-relic="${id}" data-hint="${hint}" role="img" aria-label="${name}　${desc}${hint}" style="background-position:${art%4*100/3}% ${Math.floor(art/4)*100/3}%">${count}</span>`;
}
function relicInfo(id,tag=''){
 const r=relics[id];
 const desc=id==='starter_concert'&&game?.key==='concert'&&!game.concertRules?concertKit.classicHero.hint:r.desc;
 return relicIcon(id)+'<span class="relicCopy"><strong>'+r.name+'</strong><small class="grade '+r.rarity+'">'+rarityName(id)+'　'+
   (r.source?r.source+'限定'+(r.owner?'・'+heroes[r.owner].name+' 専用':'')+(tag?'・'+tag:''):tag||(r.boss?'ボス限定':r.owner?heroes[r.owner].name+' 専用':'共通'))+'</small><span>'+terms(desc+seaUI.hint(id)+(id.startsWith('s3_')?zenUI.hint(id):'')+(id==='s1_encore'&&game?.key==='yato'?' 最初の攻撃が奥義なら、その場でもう1回発動する。':''))+'</span></span>';
}
function inspectRelic(node){
 const id=node.dataset.relic,list=node.closest('.relicList');
 if(!relics[id]||dialog.open&&!list)return;
 const offset=dialog.scrollTop;
 const owned=game?.owns(id);
 const count=owned&&['signal','phones','punch','decade'].includes(id)?node.dataset.hint:'';
 const history=id==='starter_jeff'&&game?.key==='jeff'?btn('jHistory:2','錬成履歴'):'';
 const back=list?'<button data-relic-back>一覧に戻る</button>':btn('close','戻る');
 modal('異常物品','<div class="relicRow detailRelic relicDetailPanel">'+relicInfo(id,owned?'所持中':'')+'</div>'+
   (relics[id].sectorArt?'<p>'+sectorEventUI.source(id)+'</p>':'')+
   (relics[id].railArt?'<p>'+railwayEventUI.source(relics[id].railArt)+'</p>':'')+
   (count?'<p>'+count+'</p>':'')+'<nav>'+back+history+'</nav>');
 if(list)dialog.querySelector('[data-relic-back]').onclick=()=>{
   showRelics(list.dataset.scope==='all');
   dialog.scrollTop=offset;
 };
}
function showRelics(all=false){
 const rank=id=>relics[id].source?4:relics[id].boss?3:['common','uncommon','rare'].indexOf(relics[id].rarity);
 const ids=all||!game?Object.keys(relics).sort((a,b)=>rank(a)-rank(b)):game.relics;
 const tabs=game?'<nav>'+btn('relics','所持品　'+game.relics.length,all?'':'primary')+
   btn('relics:all','全物品　'+Object.keys(relics).length,all?'primary':'')+'</nav>':'';
 modal('異常物品'+(all||!game?'図鑑':''),tabs+
  '<p>通常品は宝箱・イベント・強敵・ショップなどから入手。第2面では久世か天音、第3面では鋳留か八神から限定品を1個ずつ選べます。ボス限定品は第1・2面クリア時に1個ずつ入手。効果はこのラン中、自動で発動します。</p>'+
  (ids.length?'<div class="relicList" data-scope="'+(all?'all':'owned')+'">'+ids.map(id=>'<button class="relicRow" data-view-relic aria-haspopup="dialog">'+relicInfo(id,all&&game?.owns(id)?'所持中':'')+'</button>').join('')+'</div>':'<p>まだ異常物品を持っていません。</p>'));
}
function toolbar(){
 return relicButton()+btn('help',icon('help'),'tool','aria-label="遊び方"')+btn('settings',icon('settings'),'tool','aria-label="設定"');
}
const aliceStories=[
 [
   '貴方が、この世界を救ってくださる方ですか？',
   'この絵本の最後のページには、街のみんなが笑っている絵があったんです。',
   'でも、ある朝、本を開いたら……そこだけ、真っ白になっていて。',
   '私の名前はアリス。どうか、この物語にハッピーエンドを取り戻してください',
   '貴方の旅に役立ちそうなものを、本の中から見つけてきました。'
 ],
 [
   'おかえりなさい。……また貴方に会えて、うれしいです。',
   '長い旅、お疲れさまでした。少しだけ、ここで休んでいきませんか？',
   'ほら、前に貴方が通った道に、小さな花が咲いたんですよ。',
   '今度は何が待っているのでしょう。出発の支度なら、私にもお手伝いさせてください。'
 ],
 [
   'あっ、その足音。やっぱり貴方でしたね。',
   '何度もこの街のために歩いてくださって、ありがとうございます。',
   '本を開くたびに、道は変わってしまうけれど……貴方が歩いた道は、私が覚えています。',
   '今日は、どれを持っていきましょうか？'
 ],
 [
   'おかえりなさい。今日は、貴方に見せたいものがあるんです。',
   'この本の余白にね、貴方の冒険を少しずつ書き留めていたんです。ほら、もうこんなに。',
   'ここまで、本当にお疲れさまでした。次のページは、貴方のペースでめくってくださいね。',
   '……そうだ。栞を挟んだところに、贈り物を用意しておいたんでした。'
 ]
];
const aliceReunions={
 won:[
   [
     'おかえりなさい！　見てください、最後のページに絵が戻ったんです！',
     '街のみんなが笑っていて……あの橋の上に、貴方もちゃんと描かれていますよ。',
     '私たちのハッピーエンドを取り戻してくださって、本当にありがとうございます。'
   ],
   [
     'あっ、街を救った英雄のお帰りですね。……ふふ、少し照れますか？',
     'あれから毎晩、子どもたちにせがまれるんです。貴方が街を救ったお話を、もう一度って。',
     '私も、最後の一行を読むのが楽しみで。今では本を開かなくても読めるんですよ。'
   ],
   [
     'おかえりなさい。貴方が救ってくださった街から、お手紙が届いていますよ。',
     '『明日から、またパン屋を開きます。最初のひとつは、あなたのために焼いておきます』',
     '……あの日の続きを、みんなが生きているんですね。'
   ]
 ],
 lost:[
   [
     'おかえりなさい。……よかった。また貴方の声が聞けて。',
     'あの戦いのあと、本の続きをどんなに探しても、貴方の姿が見つからなかったんです。',
     '今日は少し、ここで休んでいきませんか？　貴方の好きなお話を読みますよ。'
   ],
   [
     'おかえりなさい。前の旅は、悔しいところで終わってしまいましたね。',
     '貴方が倒れたページに、栞を挟んでおきました。',
     'いつかそこを通り過ぎたら、一緒にこの栞を、次のページへ移しましょうね。'
   ],
   [
     'ああ、貴方だ。あの戦いに敗れても、またここへ来てくださったんですね。',
     '何度も立ち上がるのが、どんなに大変なことか……私、少しずつわかってきました。',
     '本当にお疲れさまでした。次のページをめくるのは、貴方の心が決まってからでいいんですよ。'
   ]
 ]
};
let aliceLines;
function aliceKey(g){
 return 'pc.alice.'+(g.queenJourney?'forge':g.lab?'lab':g.coop?'coop':'solo');
}
function aliceStory(g){
 const key=aliceKey(g);
 const id=g.record?.id??g.seed;
 let visit=journal.read(key,null);
 // Reopening the same save or reconnecting to a party isn't a new visit.
 if(visit?.id!==id){
   const last=g.lab||g.coop||g.queenJourney?null:journal.read(journal.archive,[])[0];
   const outcome=last?(last.id!==visit?.lastResult?last.phase:undefined):visit?.finished;
   const story=visit||last?1+(visit?.story||0)%(aliceStories.length-1):0;
   visit={id,story,outcome,lastResult:last?.id};
   journal.write(key,visit);
 }
 const lines=aliceStories[visit.story]||aliceStories[0];
 const reunion=aliceReunions[visit.outcome]?.[visit.story-1];
 return reunion?[...reunion,lines.at(-1)]:lines;
}
function opening(page=0){
 if(page===0){
   aliceLines=aliceStory(game);
 }
 const last=page===aliceLines.length-1;
 main.innerHTML=`<section class="opening">
 ${btn(last?'showGifts':'opening:'+(page+1),`
   <span class="aliceDialogue">
     <strong>アリス</strong>
     <span>「${aliceLines[page]}」</span>
     <small>${last?'贈り物を選ぶ':'次へ'} ${icon('arrow')}</small>
   </span>`,'readOpening')}
 ${last?'':btn('showGifts','スキップ','skipOpening')}
 </section>`;
 main.querySelector('.readOpening').focus({preventScroll:true});
}
async function resumeRun(button){
 const run=journal.resume();
 if(!run)return;
 if(run.phase==='battle'&&run.foe.kind==='boss'){
   // Keep the title painted during a cold restore. A stalled image must
   // never block access to the save.
   busy=true;
   button.disabled=true;
   const notice=setTimeout(()=>{button.textContent='戦闘準備中…'},120);
   let timeout;
   try{
     await Promise.race([battleArt.resumeBoss(run),new Promise(resolve=>{timeout=setTimeout(resolve,1200)})]);
   }finally{
     clearTimeout(timeout);
     clearTimeout(notice);
     busy=false;
     button.disabled=false;
     button.textContent='続きから';
   }
   if(!button.isConnected||game)return;
 }
 game=run;
 render(true);
}
function title(){
 return changeRoom('title',paintTitle);
}
function paintTitle(){
 if(game?.bj)sumireUI.reset();
 battleArt.title();
 fastMotion=journal.read('fastMotion',false);sound=journal.read('sound',true);
 gameAudio.load(sound);gameAudio.scene(null);
 motion=journal.read('motion',true);document.body.classList.toggle('still',!motion);
 window.online?.reset();
 delete main.dataset.seed;
 game=null;
 main.innerHTML=`<section class="title">
 <header><strong>${icon('chain')} PC / 01</strong><span class="line"></span>${window.online?.titleButton?.()||''}${!window.lab&&journal.current()?.save?btn('resume','続きから','primary'):''}${btn('records','戦績')}${btn('seed','シード')}${btn('foes',icon('elite')+'敵図鑑')}${toolbar()}</header>
 <div class="brand"><small>異能力デッキ構築ローグライク</small>
 <h1>PSYCHO<br><em>CHAIN</em></h1>
 <div class="sub">封 鎖 都 市</div>
 ${btn('start','ゲーム開始 '+icon('arrow'),'primary start')}
 ${!window.lab&&journal.read('pc19.queenForge.journey.1',null)?.save?btn('qfJourney','鍛造の冒険へ','qfEntry'):''}
 ${btn('help',icon('help')+' 遊び方','plain')}
 ${btn('catalog',icon('deck')+' カード図鑑','plain')}
 </div><footer>
 <a class="prologueLink" href="opening.html"><svg viewBox="0 0 16 16" aria-hidden="true"><path fill="currentColor" stroke="none" d="M3 1 15 8 3 15Z"/></svg>オープニング</a>
 <a href="patch-notes.html?v=railRime0101">パッチノート</a>
 <span></span> 選択可能 ${String(Object.keys(heroes).length).padStart(2,'0')}組　／　全 3 面・45 地点</footer></section>`;
}
function art(i){
 const sheet=i>=16?'skills':'cards';
 return 'background-image:url(assets/images/'+sheet+'.png);background-position:'+i%4*100/3+'% '+Math.floor(i%16/4)*100/3+'%';
}
const tierLabels={basic:'ベーシック',common:'コモン',uncommon:'アンコモン',rare:'レア',generated:'生成',legacy:'旧版'};
function swordBadge(level,damage){
 const flame='<path d="M6 0Q14 8 10 12Q5 17 1 12Q-1 9 2 5L4 8Q7 5 6 0Z"/>';
 return '<span class="swordMeter">'+Array.from({length:3},(_,i)=>'<svg viewBox="0 0 12 15" fill="'+(damage>=30*(i+1)?'currentColor':'#554552')+'">'+flame+'</svg>').join('')+' ×'+level+'</span>';
}
function illustration(c,thumbnail=false){
 const style=cardIllustration(c,thumbnail);
 return typeof battleArt==='undefined'?style:battleArt.card(style);
}
function cardThumbnail(c,cls){
 return '<i class="'+cls+'" aria-hidden="true" style="'+illustration(c,true)+'">'+cardFace.enchantment(c)+'</i>';
}
// The printed base ID omits the enchantment. Keep it on both sides of a comparison.
function cardBaseId(c){
 return c.base&&c.raw?firstCity.variant(c.base,c):c.base;
}
function cardIllustration(c,thumbnail){

 const id=c.raw||c.id;
 if(c.sectorArt)return sectorEventUI.card(c);
 if(c.railCard)return railwayEventUI.card(c);
 if(c.sea)return seaUI.card(c);
 if(c.zen)return zenUI.card(c);
 if(c.city||id==='s1burn')return 'background:url(assets/images/events/s1-'+(c.city||id).slice(2)+'.webp) center / cover no-repeat';
 if(id==='ascentCurse')return 'background:radial-gradient(ellipse at center,#090311 12%,#ff6699 14%,#651530 18%,#160720 38%,#512467 40%,#12091b 65%)';
 if(id==='surface')return 'background:url(assets/images/surface.svg) center / cover no-repeat';
 if(id==='sonar')return 'background:url(assets/images/sonar.png) center / cover no-repeat';
 if(id==='sluice')return 'background:url(assets/images/sluice.png) center / cover no-repeat';
 if(id==='fatalStrike')return 'background:url(assets/images/fatal-strike.png) center / cover no-repeat';
 if(id==='moonRead')return 'background:url(assets/images/moon-read.svg) center / cover no-repeat';
 if(id==='edenAccess')return 'background:#23143d url(assets/images/eden-eclipse.png) left center / 200% 100% no-repeat';
 const custom=seals.art(c,thumbnail,game?.alcor?.sword?.damage||0);
 if(custom)return custom;
 if(c.rarity!=='rare')return art(c.art);
 return 'background-image:url(assets/images/rare-'+c.owner+'.png);background-size:500% 200%;background-position:'+
   (c.artIndex%5*25)+'% '+(c.artIndex<5?0:100)+'%';
}
const sharedLibrary={...sharedTiers,rare:[...sharedTiers.rare,...storyCards],rail:railEventKit.cardIds,...sectorEvents.cardIds};
const catalogColumns=[...Object.keys(heroes),'shared'];
const libraries={...heroes,...(heroes.rime?{rime:heroes.rime}:{}),...(heroes.steam?{steam:heroes.steam}:{}),...(heroes.sumire?{sumire:heroes.sumire}:{}),...(heroes.queen?{queen:heroes.queen}:{}),...(heroes.concert?{concert:heroes.concert}:{}),...(heroes.yato?{yato:heroes.yato}:{}),...(heroes.koga?{koga:heroes.koga}:{}),shared:{name:"共通カード",tiers:sharedLibrary,pool:Object.values(sharedLibrary).flat()}};
function catalogCard(id,mode){
 const c=cards[id];
 if(c?.owner==='sumire'&&game?.bj)return sumireKit.printed(game,c);
 return mode==='mega'&&c.owner==='jeff'?jeffKit.view({jeff:{mega:true}},c):c;
}
function jeffCatalogTabs(cmd,mode){
 const mega=mode==='mega';
 return '<div class="filters">'+btn(cmd,'通常時',mega?'':'primary','aria-pressed="'+!mega+'"')+
  btn(cmd+',mega','メガーロス！',mega?'primary':'','aria-pressed="'+mega+'"')+'</div>';
}
function library(key='chain',tier='rare',mode){
 const h=libraries[key];
 const tiers=key==='rime'?{...h.tiers,live:['amane_riStart']}:key==='steam'?{...h.tiers,live:['amane_stBolt']}:key==='sumire'?{...h.tiers,live:['amane_bj0']}:key==='queen'?{...h.tiers,live:['qfWhite','qfBlack','qfRed','amane_qfB01']}:key==='concert'?{...h.tiers,live:['amane_lsB01']}:key==='koga'?{...h.tiers,orders:['kgG1','kgG2','kgG3','kgG4','kgS1','kgS2','kgS3','amane_kgB01']}:key==='yato'?{...h.tiers,arts:[...yatoKit.ids,'amane_yaSplit']}:key==='jeff'?{...h.tiers,weapon:jeffKit.ids.map(jeffKit.wid)}:h.tiers;
 const builds=catalogBuilds[key],build=builds?.[tier];
 if(!tiers[tier]&&!build)tier='uncommon';
 const suffix=key==='jeff'&&mode==='mega'?',mega':'';
 const scrollLeft=dialog.querySelector('.catalogCharacters')?.scrollLeft;
 const tab=(k,column,row)=>{
   const name=libraries[k].name;
   const label=row===2?name.replace('（アナザー）','<small>アナザー</small>'):name;
   return btn('catalog:'+k+','+(build&&k!==key?'uncommon':tier)+(k===key?suffix:''),label,k===key?'primary':'',
     `style="grid-column:${column+1};grid-row:${row}" aria-label="${name}" aria-pressed="${k===key}"`);
 };
 const normal=catalogColumns.map((k,i)=>tab(k,i,1)).join('');
 const another=catalogColumns.map((k,i)=>{
   const alt=yatoUI.anotherKey(k);
   return libraries[alt]?tab(alt,i,2):'';
 }).join('');
 const labels={...tierLabels,rail:'暴走鉄道',...sectorEvents.areas,live:'特別',arts:'奥義・特別',weapon:'神器',orders:'命令・特別'};
 const filters=Object.keys(labels).filter(t=>tiers[t]).map(t=>btn('catalog:'+key+','+t+suffix,labels[t]+'　'+tiers[t].length,t===tier?'primary':'')).join('');
 const paths=builds?'<div class="filters catalogBuilds'+(key==='rime'?' riPaths':'')+'" role="group" aria-label="ビルド別に見る">'+
   Object.entries(builds).map(([name,ids])=>btn('catalog:'+key+','+name+suffix,name+'　'+ids.length,tier===name?'primary':'','aria-pressed="'+(tier===name)+'"')).join('')+'</div>':'';
 const visible=build||tiers[tier];
 const forms=key==='jeff'?jeffCatalogTabs('catalog:jeff,'+tier,mode):
   key==='steam'&&visible.some(id=>cards[id]?.steam?.when)?'<div class="stLookup">'+terms('再利用の条件'+steamUI.legend(),'steam')+'</div>':'';
 const view=mode;
 const inspectSuffix=(build?','+tier:'')+suffix;
 const list=ids=>'<div class="list catalog">'+ids.map(id=>tile(id,'inspect:'+id+inspectSuffix,'',catalogCard(id,view))).join('')+'</div>';
 const related=tier==='weapon'?'<h4>関連カード（錬成枠を使わない）</h4>'+list(['jZeus','jHades','jHades+']):'';
 modal('カード図鑑　／　'+h.name+(key==='shared'?'　全 '+h.pool.length+' 種':'　報酬 '+h.pool.length+' 種・初期 '+h.tiers.basic.length+' 種'),
  `<div class="filters catalogCharacters" style="--columns:${catalogColumns.length}">${normal}${another}</div><div class="filters">${filters}</div>`+paths+forms+list(visible)+related);
 const active=dialog.querySelector('.catalogCharacters .primary');
 if(active){
   if(scrollLeft)active.parentElement.scrollLeft=scrollLeft;
   active.scrollIntoView({block:'nearest',inline:'nearest'});
 }
}
function alcorCompare(id){
 const c=cards[id],s=c.fire?cards[c.pair]:c,f=cards[s.pair];
 const base=game?.alcor&&game.phase==='battle'?[s,f].filter(x=>x.value>0).map(x=>
   '<p>'+(x.fire?'炎技':'剣技')+'　基本 '+x.value+' ／ 補正後 '+alcorKit.value(game,x)+'</p>').join(''):'';
 return '<section class="alCompare"><div class="compare"><div>剣技'+tile(s.id)+'</div><div>炎技'+tile(f.id)+'</div></div>'+base+
   '<button type="button" data-variant="'+(cardBaseId(s)||s.upgrade)+'">'+(s.base?'強化前':'強化後')+'を見る</button></section>';
}
dialog.addEventListener('click',ev=>{
 const id=ev.target.dataset.variant;
 if(id)ev.target.closest('.alCompare').outerHTML=alcorCompare(id);
});
// A build can be followed by a display mode (e.g. 雷特化,mega).
// Opening the same card from a rarity tab should still return to that tab.
function inspectCard(id,section,form){
 const card=cards[id],groups=catalogBuilds[card.owner];
 const path=groups&&Object.keys(groups).find(name=>groups[name].includes(card.base||id));
 const build=path===section?path:null,mode=build?form:section;
 const buildSuffix=build?','+build:'',label=tierLabels[card.rarity]+(path?'・'+path:'');
 if(card.owner==='koga')return kogaUI.inspect(id,build,label);
 if(card.qf)return queenForgeUI.review(path?'カード図鑑　／　'+path:'カード図鑑',id,btn('catalog:queen,'+(build||(card.sword||id.startsWith('amane_')?'live':card.rarity)),'‹ 一覧へ'));
 if(card.owner==='queen')return queenUI.inspect(id);
 if(card.owner==='yato')return yatoUI.inspect(id,build,label);
 if(id==='fatalStrike')return modal('致命の一撃',tile(id)+'<p>ガイウスの体勢を崩すと獲得。防御を無視し、体勢崩壊の補正で基本15→19ダメージ。追撃ターン終了時に廃棄。</p>');
 const c=catalogCard(id,mode),key=c.shared?'shared':c.owner,h=libraries[key];
 if(key==='rime'&&c.temporary){
   const other=id===rimeKit.slash?rimeKit.finish:rimeKit.slash;
   return modal(h.name+'　／　生成カード','<div class="detail">'+tile(id)+'<article><h3>'+c.name+'</h3><p>'+terms(c.desc,key,c)+'</p>'+
    '<p>'+terms('《極光反転》《空を埋める剣群》《満天の極光》も氷閃剣属性です。何段当たっても使用数は1枚分です。',key)+'</p>'+
    '<p>'+terms('氷閃剣は手札に生成し、入りきらない分は捨て札に生成します。手札に1枚だけなら、すぐに極光反転になります。2枚のうち1枚を使うと、残りの1枚が極光反転に変わり、2回攻撃できます。',key)+'</p>'+
    (id===rimeKit.finish?'<p>'+terms(rimeReversalExample,key)+'</p>':'')+
    '<p>'+terms('極光反転が手札にあるときに氷閃剣を加えると、極光反転は氷閃剣に戻ります。このとき連撃数が1以上なら反転解除が発動します。',key)+'</p>'+
    btn('inspect:'+other,cards[other].name+'を見る','primary')+' '+btn('catalog:rime,generated','‹ 一覧に戻る')+'</article></div>');
 }
 if(key==='rime'&&c.rime&&!c.origin&&(c.base||c.upgrade)){
   const normal=cards[c.base||id],plus=cards[normal.upgrade];
   const rank=(entry,label)=>'<section class="riRank'+(id===entry.id?' current':'')+'">'+
     '<b>'+label+'　コスト '+(entry.xCost?'X':entry.cost)+'</b><p>'+terms(entry.desc,key,entry)+'</p></section>';
   return modal(h.name+'　／　'+tierLabels[c.rarity]+'・'+c.path,
     '<div class="detail riCompare">'+tile(id)+'<article><h3>'+c.name+'　'+terms(cardFace.label(c),key)+'</h3>'+
     rank(normal,'通常版')+rank(plus,'強化版')+
     btn('inspect:'+(c.base||c.upgrade)+buildSuffix,c.base?'通常版を見る':'強化後を見る','primary')+' '+
     btn('catalog:rime,'+(build||c.rarity),'‹ 一覧に戻る')+'</article></div>');
 }
 if(c.sluice)return modal('水門操作',tile(id)+'<p>水門の守護者戦限定。干潮では使用不可。通常排水は自然に干潮に戻ると再使用可能。緊急排水は戦闘中1回で、以後は水門を操作できない。協力戦では全員で使用回数を共有。</p>');
 if(id==='surface')return modal('水面への浮上',tile(id)+'<p>満潮の初日に手札に加わり、干潮で消滅。使用直後に呼吸が5なら全員が次のターンに浮上する。今の攻撃と呼吸消費、終末の洗礼は残る。</p>');
 if(id==='sonar')return modal('アクティブソナー',tile(id)+'<p>増水時に手札に加わり、浮上時に消滅。潜航ごとに全員で1回。捕捉してから与えたHPダメージを合算し、魚雷を全破壊すると誘爆する。</p>');
 if(id==='moonRead')return modal('月詠み',tile(id)+'<p>月蝕女王ルナ戦限定。次の月相を飛ばし、その次の月相へ進む。飛ばした行動と戦場効果は発生しない。協力戦では全員で1回。</p>');
 if(id==='edenAccess')return modal('権限奪取',tile(id)+'<p>毎ターン1回。手札・捨て札・山札の順に《斜陽》を1枚廃棄できれば0コスト。使用後に消滅。</p>');
 if(id==='ascentCurse')return modal('呪い',tile(id)+'<p>'+terms(c.desc)+'</p>');
 if(c.type==='状態異常')return modal('状態異常',tile(id)+'<p>'+terms(id==='elSoul'?eliasKit.soulCard(game).desc:c.desc)+'</p><p>戦闘終了時に消滅します。</p>');
 if(c.fused)return modal('極光剣',tile(id)+'<p>'+c.desc+' 灰燼1枚につき威力＋3。炎技・臨界中の剣技ごとに累計灰燼数×2成長。</p>');
 if(c.pair)return modal(h.name+'　／　'+label,alcorCompare(id)+btn('catalog:'+key+','+(build||c.rarity),'‹ 一覧に戻る'));
 const suffix=key==='jeff'&&mode==='mega'?',mega':'';
 const forms=key==='jeff'?jeffCatalogTabs('inspect:'+id+buildSuffix,mode):'';
 const weapon=c.steam&&steamFX.weaponName(c.id);
 if(c.weapon!=null||c.hades||id==='jZeus'){
  const [use,aura]=c.desc.split('\n威光：');
  const note=c.weapon!=null?'保留・廃棄'+(suffix&&c.desc===cards[id].desc?'。使用時効果と威光は通常時と同じです。':''):
   id==='jZeus'?'メガーロス！移行時に手札に加わる。'+(suffix?'雷の使用によりライトニング5も発動。':''):
   '《十三番目の神'+(c.up?'＋':'')+'》で生成。';
  return modal('ジェフ　／　'+(c.weapon!=null?'神器':'神器の関連カード'),
   '<div class="detail">'+tile(id,'','',c)+'<article>'+forms+'<h3>'+c.name+'</h3>'+
   '<h4>コスト '+c.cost+'　'+terms(cardFace.label(c),c.owner)+'</h4>'+
   '<strong>使用時効果</strong><p>'+terms(use)+'</p><strong>威光（手札にある間）</strong><p>'+terms(aura||'なし')+'</p>'+
   '<p>'+terms(note)+'</p>'+btn('catalog:jeff,weapon'+suffix,'‹ 神器一覧に戻る')+'</article></div>');
 }
 modal(h.name+'　／　'+label,
  '<div class="detail">'+tile(id,'','',c)+'<article>'+forms+'<h3>'+c.name+'</h3>'+
  '<h4>コスト '+c.cost+'　'+terms(cardFace.label(c),c.owner)+
   (weapon?'<span class="stWeapon">'+terms(weapon,'steam')+'</span>':'')+'</h4>'+
  '<p>'+terms((c.steam?steamUI.printed(c,null,true):c.desc)+(c.exile&&!c.desc.includes('廃棄')?'　廃棄':''),c.owner,c)+'</p><p>'+(c.sectorCard?sectorEventUI.source(c.sectorCard):c.railCard?railwayEventUI.source(c.railCard):c.zen?'第3面・イベント限定':c.sea?'第2面・イベント限定':c.bossPower&&c.shared?'神門甲介の共通ボスパワー':c.bossPower?'ボス撃破時のレア報酬限定':storyCards.includes(c.base||id)?'冒険開始時のアリスの贈り物限定':c.cityCard?'ショップ・残留思念限定':c.origin?'天音礼生・光刃の錬成限定':c.rarity==='basic'?'初期デッキ専用':h.pool.includes(c.base||id)?'戦闘報酬・ショップ・イベント':'現在は通常入手不可')+'</p>'+
   btn('inspect:'+((c.upgrade||c.base))+buildSuffix+suffix,c.base?(forms?'強化前を見る':'通常版を見る'):'強化後を見る','primary')+' '+
   btn('catalog:'+key+','+(build||(c.sectorCard?sectorEvents.sources[c.sectorCard].area:c.railCard?'rail':c.rarity))+suffix,'‹ 一覧に戻る')+'</article></div>');
}
function lanceArt(c){
 if(c.atlas!=null||seals.hasPanel(c))return '';
 if(!c.tune?.lancePower&&!c.tune?.lanceAll)return '';
 const extra=(c.base||c.id)==='beam'?[-26,-13,13,26]:c.tune.lanceAll?[-19,19]:[];
 const rays=[...extra,0].map(angle=>'<g transform="rotate('+angle+' 80 55)"><path d="M-10 55H65" stroke="#ce96ff" stroke-width="6" stroke-dasharray="8 2"/><path d="M-10 55H70" stroke="#220e39" stroke-width="2"/><path d="M46 55 78 50 61 42 155 55 61 68 78 60Z" fill="#170924" stroke="#f4d8ff" stroke-width="1.6"/><path d="M72 47 145 55H85L65 62 81 55Z" fill="#b772ff"/></g>');
 return '<svg class="lanceArt" aria-hidden="true" viewBox="0 0 160 110"><g transform="rotate(-28 80 55)">'+rays.join('')+'</g></svg>';
}
function blockText(c,text){
 const v=c.tune,base=c.base||c.id;
 const amount=n=>'<em class="reducedBlock">'+game.blockGain(n,!c.sword)+'</em>';
 // The Alcor variant calculates Dexterity on the combined block, once.
 if(c.rime)return text.replace(/(\d+)(?=ブロック)/g,'<em class="reducedBlock">$1</em>');
 if(v.exhaustShield||c.steam?.when)return text;
 if(base==='skin'||v.beastGuard!=null)return amount(v.block)+'ブロック。獣化時は'+amount(v.beastBlock??v.block+v.beastGuard);
 if(base==='winter')return amount(v.block+game.reserve.length*v.scale)+'ブロック（保留込み）';
 if(v.heldWall!=null)return amount(v.heldWall+6*game.reserve.length)+'ブロック（保留込み）';
 if(v.boundWall!=null)return amount(v.boundWall+2*game.enemies[game.target].bind)+'ブロック（拘束込み）';
 return text.replace(/(\d+)(?=\s*ブロック)/g,n=>amount(Number(n)));
}
function alcorText(c){
 const delta=alcorKit.invasionDelta(game,c);
 const change='侵蝕率'+(delta>=0?'＋':'−')+Math.abs(delta)+'%';
 const amount=alcorKit.value(game,c)+(c.value>0?game.strength:0);
 if(c.crit&&alcorKit.critical(game))return amount+(c.value>0?'ダメージ':'ブロック')+'（臨界）。'+(c.n===9?'捨て札の1枚を山札の上へ。':'')+change;
 let text=c.desc.replace(/侵蝕率.*$/,change);
 if(c.n===44&&!c.fire&&alcorKit.critical(game))text=text.replace('×2。臨界で計4回','×4（臨界）');
 if(c.value>0){
   text=text.replace(/\d+ダメージ/,amount+'ダメージ').replace(/。＋手札の灰燼×\d/,'');
   if(c.crit)text=text.replace(/臨界で\d+/,'臨界で基本'+c.crit);
   if(c.n===32&&!c.fire&&alcorKit.critical(game))text=text.replace(/追加全体(\d+)/,(_,n)=>'追加全体'+alcorKit.boosted(game,+n));
 }
 return text;
}
function prizeTile(id,cmd='',preview=id){
 return tile(id,cmd,'',cards[id],false,cards[preview]);
}
function tile(id,cmd='',css='',c=cards[id],forceDisabled=false,prize){
 const byName=css==='deckAction';
 if(c?.sword&&game?.queenForge)c=queenForgeKit.face(game,c);
 if(c?.owner==='sumire'&&game?.bj)c=sumireKit.printed(game,c);
 if(id==='elSoul')c=eliasKit.soulCard(game);
 // Keep full names in text-only menus and logs. The printed card uses its badge.
 if(c.enchantment)c={...c,name:c.name.replace('【'+c.enchantment.name+'】','')};
 const sword=c.fused&&game?.alcor?.sword;
 if(sword)css+=' aurora tier'+Math.min(3,Math.floor(sword.damage/30));
 const obj=c.atk, inHand=cmd.startsWith('play');
 const base=c.origin||c.base||id;
 const deployed=inHand&&c.weapon!=null&&game.jeff?.order.includes(c.weapon);
 if(deployed)css+=' jfDeployed'+(game.jeff.mega?' jfFull':'');
 if(c.owner==='queen')css+=' rqCard rqTone'+(c.tone||'R')+(c.law?' rqLaw':'');
  if(c.qf)css+=' qfCard'+(c.sword?' qfSword '+(c.sword==='red'?'rqToneR':c.target?'rqToneK':'rqToneW'):'');
 const lsOffer=c.liveSong&&(css==='lsOffer'||/^(choose|buy|offerUpgrades):/.test(cmd));
 if(c.liveSong)css+=' lsSong'+(inHand?(concertUI.armed(game)?' lsArmed':''):' lsSheet')+(c.family?' ls'+c.family:'');
 if(c.owner==='concert')css+=' lcCard'+(c.playingPrelude?' lcIntro':'');
 if(c.owner==='koga')css+=' kgCard'+(seals.hasPanel(c)?'':' kgLuxury')+(c.body?.length>43?' kgLong':'');
 if(c.owner==='sumire')css+=' bjCard'+(c.num?' bjNumber':'')+(c.preHit?' bjPre':'')+(c.desc.length>43?' bjLong':'');
 if(c.owner==='rime')css+=' riCard ri'+(c.rime||'Polaris');
 if(c.owner==='steam')css+=' stCard';
 if(c.owner==='yato')css+=' yaCard'+(c.flip?' yaFlip':'')+(c.ultimate?' yaFinisher':'')+(c.desc.length>55?' yaLong':'');
 if(c.owner==='jeff')css+=' jfCard'+(c.hades?' jfHades':'');
 if(c.base)css+=' enhanced';
 const picking=inHand&&selected>=0&&!isInlineChoice(game.handCard(selected)?.pick);
 const apollo=inHand&&!picking&&game.jeff&&jeffKit.copyFirst(game,c);
 if(apollo)css+=' jfApollo';
 const index=Number(cmd.split(':')[1]);
 const chosen=picking&&index===selected&&base!=='barricade';
 const pulled=inHand&&game.foe.vortex&&game.vortexTargets().some(slot=>slot.i===index);
 const returned=inHand&&game.vortexFree?.includes(game.handKeys[index]);
 if(pulled)css+=' vortexPull';
 if(returned)css+=' vortexReturn';
 if(chosen)css+=' chosen';
 const source=picking&&cards[game.hand[selected]].returnFrom;
 if(id==='knFinal'&&cmd.startsWith('held:')&&!game.canPlay(index,true))css+=' needsEnergy';
 const wager=inHand&&!picking&&game.bj&&c.owner==='sumire'&&c.num&&!c.temporary&&sumireUI.wager(game);
 const betting=wager&&sumireKit.canBet(game,index,wager.bet);
 const swap=inHand&&!picking&&game.bj&&sumireKit.canSwap(game,index);
 if(betting)css+=' bjWagerCard';
 if(swap)css+=' bjCanSwap'+(game.bj.round.selected===game.handKeys[index]?' bjPicked':'');
 const disabled=forceDisabled||inHand&&(wager?!betting:picking?(source?source!=='hand'||index===selected:!obj&&!chosen):!swap&&!game.canPlay(index));
 const inspectForge=inHand&&!picking&&!forceDisabled&&disabled&&(c.sword?queenForgeUI.bladeChoices(game,index):c.qf&&c.code==='L09');
 if(disabled&&(c.sword||inspectForge))css+=' qfUnavailable';
 const type=cardFace.label(c);
 const sealed=inHand&&ailments.sealed(game,index);
 const chained=inHand&&game.genesisBound(index);
 if(chained)css+=game.chainSpent?' lightBound chainLocked':' lightBound';
 if(sealed)css+=' isSealed';
 if(c.bossPower)css+=c.shared?' bossPower sharedBoss':' bossPower';
 if(c.reijiArt)css+=' reijiRare';
 if(inHand&&game.foe.kuonJudgment&&c.type==='パワー')css+=' kuonJudged';
 if(c.ailment)css+=' ailCard';
 if(c.owner||c.shared||c.ailment)css+=' '+cardFace.kind(c);
 const stopped=inHand&&game.isAccelerated(index);
 const fixed=inHand&&game.fixedKeys?.includes(game.handKeys[index]);
 if(c.timeStop||stopped)css+=stopped?' stopActive':' stopCard';
 const retained=inHand&&!pulled&&(fixed||c.keep||game.retained?.includes(game.handKeys[index]));
 if(retained)css+=' retainedCard';
 const glow=(inHand||cmd.startsWith('held:'))&&game.duet&&!c.bossPower&&c.owner==='kanade'&&duetUI.glow(c,index,disabled,!inHand);
 if(glow)css+=' '+glow.cls;
 if(c.owner==='alcor')css+=' alCard'+(c.fire&&!disabled?' burning':'')+(inHand&&!disabled&&c.critical&&alcorKit.critical(game)?' alCritical':'');
 const shift=inHand&&c.fire&&game.alcor?.doubles?'炎天 ×'+(1+(game.alcor.reps?.[0]||1)):inHand&&!disabled&&c.owner==='alcor'?alcorKit.shiftLabel(game,c):'';
 const category=inHand?tierLabels[c.rarity]:c.weapon!=null?'神器':c.hades||id==='jZeus'?'関連カード':tierLabels[c.rarity];
 const writGain=inHand&&game.queen&&c.owner==='queen'&&!c.tone&&c.group==='冤罪'?queenKit.writGain(game,c):null;
 let label=betting?'賭け札 ・ BET '+wager.bet:c.owner==='sumire'&&c.preHit?'ヒット前可・スキル':c.owner==='sumire'&&c.unusable?'交換専用':c.owner==='queen'?queenUI.label(c,retained,writGain):c.playingPrelude?'前奏・本奏 '+cards[id].cost:inHand&&game.concert&&concertKit.available(game,c)?'攻撃・前奏も可':c.owner==='yato'&&c.ultimate?(c.artNo===4?'最大奥義':'奥義')+'・'+c.attribute:c.echo&&c.owner==='yato'?'鏡花水月・'+type:c.bossPower?'レア・パワー':c.pair?(c.fire?'♨ 炎技':'◢ 剣技')+'・'+type:c.form!=null?(c.form?'攻撃型':'防御型')+'・合体技':c.owner==='kanade'?(retained?'保留・':'')+duetKit.roles[c.actor]+'・'+type:fixed?'時間固定・'+type:retained?'保留・'+type:c.shared?'共通・'+type:!c.owner?type:category+'・'+type;
 if(c.liveSong)label=(c.grand?'大曲・':'')+(inHand&&concertUI.armed(game)?'本奏':category)+'・'+type;
 if(c.bossPower&&c.shared)label='神門甲介・パワー';
 if(inHand&&c.qf)label=queenForgeUI.handLabel(game,c,label);
 const volley=inHand&&(c.tune.lancePower||c.tune.lanceAll)?game.lancePreview(c):null;
 const forge=picking&&cards[game.hand[selected]].tune.forge;
 const iai=inHand&&(base==='drawblade'||c.actions?.some(([op])=>op==='iai'));
 const charged=(inHand&&(c.tune.needYin||c.tune.needYang)&&game.canPlay(index))||iai&&Math.min(combatRules.stanceLimit,game.yang+(c.tune.yang||0))>=combatRules.iaiNeed;
 if(charged)css+=' charged';
 const held=cmd.startsWith('held:'),point=id==='deathPoint'&&held;
 const combatFace=inHand||held||css.includes('performCard')||css.includes('kgInspect');
 const cost=betting?sumireKit.wagerCost(game,wager.bet):c.unusable||id==='alAsh'?'―':c.xCost?'X':picking&&obj?0:inHand||held?game.cost(index,held):c.cost;
 let effect=id==='sunset'&&game?.foe?.eden?'使用不可。終了時に'+game.sunsetPower()+'ダメージ。日没で倍増。':id==='timeBomb'&&inHand?'保留。あと'+game.fuse+'ターンで'+(game.foe.guilty?'20ダメージ。解除時に処刑装置へ50固定ダメージ。':'15ダメージ。')+'使用後に廃棄。':sword?sword.damage+'ダメージ<br>灰燼'+sword.ashes+'枚　成長＋'+2*sword.ashes:inHand&&c.pair?alcorText(c):glow?.text?glow.text:point?'切断3本以上。ブロック無視。対象の切断数を0にする。保留・消滅':c.timeStop?c.desc.replace("。時間加速","<br>時間加速 "):inHand&&base==='recycle'?game.displayedAttack(game.recycleDamage(c))+' ダメージ（廃棄物体から算出）':
   volley?c.desc.replace(/威力\d+の鎖槍(を連射数?の\d+倍発射)?/, '鎖槍 '+game.displayedAttack(volley.power)+' × '+volley.count).replace(/拘束中は威力＋\d+/,note=>game.enemies[game.target]?.bind?'拘束補正込み':note):c.desc;
 if(game?.foe?.mutation&&id==='attrition')effect='使用不可。終了時に'+mutationKit.attritionPower(game)+'ダメージ。3ターンごとに＋3点。';
 if(game?.foe?.mutation&&id==='neuralgia')effect='使用不可。終了時にこのターンのカード使用枚数ぶんダメージ。現在'+game.played+'点。';
 if(inHand&&game.rime&&c.rime){
   const hand=rimeKit.handPreview(game,c,index,selected<0&&!game.wheelPending&&!disabled);
   effect=hand.text;
   if(hand.lit)css+=' riConditionMet';
 }
 if(c.tune.awakenBind){
   effect='全覚醒を得る。使用時と毎ターン開始時、無料コンテナ1枚、全体に拘束'+(c.tune.awakenBind+2)+'（覚醒込み）、連射＋'+c.tune.awakenVolley+'。';
 }
 if(inHand&&c.qf){
   if(c.tune.hit)effect=effect.replace(/。(?!$)/g,'。<br>');
   if(c.sword&&game.queenForge){
     const restore=game.queenForge.broken?(queenForgeKit.awakened(game,1)?'砕いた剣が手札に復活。':'砕いた剣が捨て札に復活。'):'';
     effect=(effect.length+restore.length>60?c.bladeSummary:effect)+restore;
   }
 }
 if(inHand&&c.tune.cityFall){
   // The committed preview includes free throws, DOMINION and road signs before the first wave.
   const preview=game.previewPlay(index,game.target);
   const results=preview?.events.find(ev=>ev[2]==='cityFall')?.[5];
   const power=results?.find(([i])=>i===game.target)?.[1]??results?.[0]?.[1];
   effect='全物体を無料で投擲。<br>全体に墜落威力×'+c.tune.cityFall+'。<br>'+
     (power!=null?'予測 '+game.displayedAttack(power)+' × '+c.tune.cityFall:'最大投擲威力 '+(game.maxThrow||0))+'　廃棄';
 }
 if(writGain!=null)effect=queenUI.writText(game,c,writGain);
 if(c.owner==='yato'&&c.code)effect=yatoUI.printed(c);
 if(c.owner==='koga'&&!c.bossPower)effect=kogaUI.printed(c,combatFace?game:null);
 if(c.steam){
   const pile=c.steamSlot!=null;
   effect=steamUI.printed(c,inHand||pile?game:null);
   if(c.steam.weapon)label=category+'・'+(type==='攻撃'?'武器攻撃':'武器スキル');
   if(c.steam.generated)label='生成・残留';
   if(pile&&game.steam.kept!=null&&game.steam.pile[c.steamSlot]?.key===game.steam.kept){
     label='再構築時に残る';css+=' stKept';
   }
 }
 if(c.score&&inHand)effect=concertUI.printed(game,c,index);
 else if(c.liveSong)effect=concertUI.liveText(game,c,false,lsOffer);
 if(inHand&&base==='blood_鮮血葬送'){
   effect='血液'+c.tune.pay+'消費。敵全体に'+game.funeralDamage(c,c.tune.pay)+'ダメージ。'+
     (game.beast?'累計消費'+(game.bloodSpent||0)+'＋今回分を反映':'獣化中は累計消費で威力増加');
 }
 if(inHand&&base==='ice_終末時計'){
   const count=game.acceleratedCount;
   if(stopped)effect=effect.replace(String(c.tune.hit),String(c.tune.hit+count*(c.base?6:5)));
   effect=effect.replace('戦闘中の加速使用数','加速'+count+'回');
 }
 if(combatFace&&c.ultimate&&!point){
   const power=c.tune.moonGuard||c.tune.sunStrike||c.tune.eclipse||(id===duetKit.finale&&c.form!==0?20:0);
   if(power)effect=effect.replace(String(power),String(game.displayedAttack(power)));
 }
 if(inHand&&id==='moonRead')effect=game.enemies[0].moonUsed?'使用済み':'保留。次の「'+game.foe.moves[game.nextMoon(false)][2].name+'」を飛ばす。戦闘中1回。';
 if(inHand&&id==='infection'&&game.foe.evolution){
   const str=game.enemies[0].str,after=str>0?Math.max(0,str-3):str;
   effect='敵の筋力−3（'+str+'→'+after+'）。'+
     (mutationForm(str)!==mutationForm(after)?mutationForm(after)+'に退化。':'')+
     '放置で感染＋1枚。使用で廃棄。';
 }
 if(inHand&&id==='surface'){
   const air=Math.min(5,game.breath+3);
   effect='保留。呼吸 '+game.breath+'→'+air+'、8ブロック。'+(game.enemies[0].highRound===3?'洗礼は阻止不可。':air===5?'次は干潮。':'延長阻止には呼吸があと1必要。');
 }
 if(c.sea==='s2vault')effect='残りの錠前 '+(game?.seaLocks??3)+' / 3　'+c.desc;
 if(inHand&&c.zen==='s3dawn')effect=effect.replace(/光[12]。/,'光'+zenCombat.light(game,c,game.handKeys[index])+'。');
 if((c.sea||c.zen)&&c.keep)effect='保留。'+effect;
 if(inHand&&c.zenOnce&&game.zenBattle?.sun)effect='この戦闘では使用済み。';
 if(inHand&&id==='sonar'&&game.enemies[0].located)effect='味方が捕捉済み。浮上時に消滅。';
 if(inHand&&c.sluice){
   const gate=game.enemies[0];
   effect=gate.gateSpent?'緊急排水済み':gate.drainTurn===game.turn?'このターンは操作済み':
     !game.tide?'保留。増水・満潮時に水位を下げる。':gate.drained?'緊急排水のみ。干潮にして敵ブロックを全解除。廃棄。':'保留。水位−1、または緊急排水で干潮にする。';
 }
 const powerLines=c.bossPower?[...c.lines]:null;
 if(c.bossPower&&c.owner==='concert'&&game?.key==='concert'&&!game.concertRules)powerLines[0]='クレッシェンドのたびに';
 if(powerLines&&c.ethereal){
   if(c.qf)powerLines.push('<i>エセリアル</i>');
   else powerLines.unshift('<i>エセリアル</i>');
 }
 const desc=betting?(c.num===1?'1か11':c.num)+'で開始':powerLines?powerLines.join('<br>'):obj?(forge?'廃棄して速射鎖槍を'+forge+'枚生成':picking?'防壁 ＋'+game.blockGain(game.barricadeBlock(id,cards[game.hand[selected]]))+' ブロック<br>'+(id==='auto'?c.desc:'物体を廃棄'):
   '投擲 '+(inHand?game.displayedAttack(game.objectAttack(id)):game.objectAttack(id))+(c.desc?'<br>'+c.desc:'')):(combatFace&&!c.liveSong&&c.owner!=='koga'&&(game.dexterity||game.moonPhase===3)&&!glow?.text?blockText(c,effect):effect)+(c.exile&&!effect.includes('廃棄')?' <i>廃棄</i>':'');
 const broadcast=inHand&&game.foe?.broadcast&&broadcastKit.isCopy(game,index);
 if(broadcast)css+=' airCopy';
 const rank=c.owner==='sumire'&&c.num?sumireUI.badge(c):c.vId!=null?violetteUI.badge(c,inHand?index:null):'';
 return btn(cmd,`<div class="art${seals.hasPanel(c)?" individual":""}" data-owner="${c.id==='elSoul'?'elias':c.owner||''}" style="${illustration(c)}">${lanceArt(c)}</div>${cardFace.frame(c)}${broadcast?'<span class="airTag">再放送</span>':''}${c.steam?.when?steamUI.pocket(c):''}${c.qf?queenForgeUI.badge(c,inHand?game:null):c.owner==='queen'?queenUI.badge(c):''}${inHand&&game.concert?concertUI.ribbon(game,c,index):c.liveSong?concertUI.liveRibbon(game,c,false,lsOffer):''}${c.owner==='koga'?kogaUI.badge(c):''}${c.owner==='yato'?yatoUI.badge(c):''}${byName?'':rank}${sealed?'<span class="ailLock">封印中</span>':''}${sword?swordBadge(sword.level,sword.damage):""}${shift?'<span class="alShift">'+shift+'</span>':''}${seals.badge(c,inHand?game:null)}${glow?.badge||''}<b class="cost" data-term="${c.xCost?'Xコスト':'コスト'}">${cost}</b>${inHand&&game.bossPower==='BERSERK'&&!disabled&&cost>game.energy?'<span class="bloodPrice">自傷'+(cost-game.energy)*3+'</span>':''}
 ${c.timeStop||stopped?'<span class="clockMark" data-term="時間加速"><svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="9"/><path d="M12 5v7l5 3"/></svg>'+(stopped?'加速中':'時間加速')+'</span>':''}
 ${chained?'<span class="goldChains" aria-label="'+(game.chainSpent?'束縛中、使用不可':'束縛、3枚のうち1枚のみ使用可能')+'"><i></i><i></i><b>'+(game.chainSpent?'使用不可':'束縛')+'</b></span>':''}
 ${pulled||returned?'<span class="vortexBadge">'+(pulled?'🌀 吸引':'返却')+'</span>':''}
 ${apollo?'<span class="jfLabel" aria-label="アポロンで2回発動">☀ アポロン ×2</span>':''}
 ${deployed?'<span class="jfLabel">錬成</span>':''}<small${c.owner==='yato'&&c.attribute?' data-ya-attribute="'+c.attribute+'"':''}>${terms(label,c.owner,c.qf||c.liveSong?c:undefined)}</small>${c.owner==='yato'?yatoUI.title(c):'<strong>'+(byName?rank:'')+(obj?terms(c.name):c.name)+'</strong>'}<div class="desc${c.bossPower||desc.replace(/<[^>]*>/g,'').length>36?' dense':''}">${point?seals.pointPower(game):""}${terms(desc,c.owner,c)}${inHand&&c.owner==='koga'?kogaUI.promise(game,c,index):''}</div>`,
 'card '+(obj?'object ':'')+css,(disabled&&!inspectForge?'disabled':'')+(prize?' '+prizeAttrs(prize):''));
}
function mechanicalWings(e){
 const damaged=e.hp*2<=e.max?' damaged':'';
 return '<span class="mechanicalWings'+damaged+'" aria-hidden="true" style="background-position:center '+(e.i-1)*50+'%"></span>';
}
function foeArt(id,device,fallen=false,enemy,thumbnail=false,step){
 const bg=battleArt.scene;
 if(encounters[id]?.mutation)return mutationUI.art(id,enemy,game);
 if(encounters[id]?.broadcast)return broadcastUI.art(id,enemy,game);
 if(encounters[id]?.rail)return railwayUI.art(id,enemy);
 if(encounters[id]?.zen)return zenUI.enemy(id);
 if(encounters[id]?.sea)return 'background:'+bg('events/s2-'+(device?'lock':id)+'.webp')+' center / '+(device?'70% auto':'contain')+' no-repeat';
 if(encounters[id]?.city){
   if(device)return 'background:'+bg('events/s1-speaker.webp')+' center 82% / 68% auto no-repeat';
   const size=id==='boxer'&&enemy?.stunned?'78% auto':'contain';
   return 'background:'+bg(battleArt.foe(id,step,enemy?.stunned))+' center bottom / '+size+' no-repeat';
 }
 if(id==='kuon')return jeffUI.kuonArt(enemy);
 if(id===53&&enemy?.nucleus)return 'background:'+sectorArt.device({創世核:'防壁',生命核:'修復',終末核:'動力'}[device])+' center / contain no-repeat';
 if(id===52&&enemy?.heartOpen)return 'background:url(assets/images/infinity-heart.svg) center / contain no-repeat';
 if(id===52&&enemy?.replica)return 'background:'+bg('sector-3-boss-forms.png')+' left center / 200% 100% no-repeat';
 if(id===50&&device)return 'background:'+bg('eden-eclipse.png')+' right center / 200% 100% no-repeat';
 const portrait=()=>bg(thumbnail?battleArt.boss(id):battleArt.foe(id));
 if(!device&&id>=50&&id<=53){
   // Each row holds a matching pair of idle and attacking poses.
   const [rows,form]=[
     [2,enemy?.night?2:1],
     [2,enemy?.absolute?2:1],
     [4,enemy?.infinityForm||1],
     [3,enemy?.epoch||1]
   ][id-50];
   return 'background:'+portrait()+' var(--boss-pose,0%) '+(form-1)*100/(rows-1)+'% / 200% '+rows*100+'% no-repeat';
 }
 if(id===44&&device){
   battleArt.load('arbiter-wings.png','auto');
   return 'background:none';
 }
 if(enemy&&!device){
   const cell=id===44&&enemy.fallen?0:id===47&&enemy.errorTurn!=null?1:
     id===48&&enemy.fallenOn!=null?2:id===49&&enemy.berserkOn!=null?3:-1;
   if(cell>=0){
     // The transparent gutter in this 1254px atlas lies above the midpoint.
     const height=cell<2?610:644;
     return 'background:'+bg('sector-3-forms.png')+' '+(cell%2?'right':'left')+' '+
       (cell<2?'top':'bottom')+' / 200% '+125400/height+'% no-repeat';
   }
 }
 if(!device&&id>=44&&id<=49){
   return 'background:'+portrait()+' center / contain no-repeat';
 }
 // Keep the full encounter portrait in the bestiary and map.
 if(enemy?.role==='egg'||enemy?.role==='fry'||enemy?.role==='larva'){
   const cell=enemy.role==='egg'?'0% 0% / 300% 300%':(enemy.role==='fry'?'0%':'100%')+' 44% / 300% 395%';
   return 'background:'+bg('levia-brood.png')+' '+cell+' no-repeat';
 }
 if(enemy?.species!=null){
   const y=['0% / 300% 300%','44% / 300% 395%','92% / 300% 268%'][enemy.age];
   return 'background:'+bg('levia-brood.png')+' '+enemy.species*50+'% '+y+' no-repeat';
 }
 if(enemy&&id===10){
   return 'background:'+bg('hounds.png')+' '+(enemy.i%2?'right':'left')+' '+(enemy.i<2?'top':'bottom')+' / 200% 200% no-repeat';
 }
 if(enemy&&id===27){
   return 'background:'+bg('serpent-heads.png')+' '+(enemy.i?'right':'left')+' center / 200% 100% no-repeat';
 }
 if(enemy&&id===28){
   // The two rows of this 1536 × 1024 sheet meet at y=448.
   const cell={
     '未完成体':'14% top / 310% 228%',
     '増殖体':'85% top / 310% 228%',
     '変異体':'5% bottom / 220% 178%',
     '完全体':'95% bottom / 220% 178%'
   }[mutationForm(enemy.str)];
   return 'background:'+bg('no09.png')+' '+cell+' no-repeat';
 }
 if(id===15&&(device||fallen)){
   const cell=fallen?'center / 278% auto':device==='裁きの翼'?'left center / 320% auto':'right center / 320% auto';
   return 'background:'+bg('solar-wings.png')+' '+cell+' no-repeat';
 }
 if(device==='紅鏡'||device==='蒼鏡')return 'background:'+bg('witch-mirrors.png')+' '+(device==='紅鏡'?'left':'right')+' center / 200% auto no-repeat';
 if(device==='瓦礫')return 'background:url(assets/images/gravity-rock.svg) center / 80% auto no-repeat';
 if(device)return 'background:'+sectorArt.device(device)+' center / contain no-repeat';
 if(encounters[id]?.sector){
   const n=id-18;
   // Atlas gutters vary slightly; sample inside the empty space between silhouettes.
   const sheet=2+Math.floor(n/6),top=n%6<3;
   const edges=sheet===3?[0,510,1010,1536]:sheet===6?[0,502,1020,1536]:[0,504,1024,1536];
   const left=edges[n%3],width=edges[n%3+1]-left;
   const split=sheet===6?465:sheet===3?503:512;
   const position=left*100/(1536-width)+'% '+(top?0:100)+'% / '+153600/width+'% '+102400/(top?split:1024-split)+'% no-repeat';
   if(sheet===3||sheet===7){
     battleArt.load(battleArt.foe(id),'auto');
     return 'background:none;--cutout:'+position+';--atlas:var(--atlas-'+sheet+')';
   }
   return 'background:'+portrait()+' '+position;
 }
 if(Number(id)===17)return 'background:'+portrait()+' center / contain no-repeat';
 const cell=id<5?id+1:(id-5)%6;
 const image=portrait();
 // Row boundaries differ slightly between the generated sprite sheets.
 const height=id>=5&&id<11?200:cell<3?213.33:188.235;
 if(id>=14&&id<=16){
   const edges=[0,476,1039,1536],left=edges[id-14],width=edges[id-13]-left;
   return 'background-image:'+image+';background-size:'+153600/width+'% '+height+'%;background-position:'+100*left/(1536-width)+'% 100%';
 }
 return (Number(id)===2?'scale:-1 1;':'')+'background-image:'+image+';background-size:300% '+height+'%;background-position:'+cell%3*50+'% '+(cell<3?0:100)+'%';
}
function bestiary(kind='fight'){
 const ids=[...encounters.keys(),...railwayUI.ids,...broadcastKit.ids,...mutationKit.ids,
   ...Object.values(sectorEvents.fights.air),...Object.values(sectorEvents.fights.lab)];
 const tabs=['fight','elite','boss','event'].map(k=>btn('foes:'+k,routeTypes[k][0]+'　'+ids.filter(id=>encounters[id].kind===k).length,k===kind?'primary':'')).join('');
 const list=ids.map(id=>{const s=encounters[id];return s.kind===kind?btn('foe:'+id,
   '<div class="foeArt" style="'+foeArt(id)+'"></div><strong>'+s.name+'</strong><small data-foe="'+id+'">'+s.trait+'</small>','specimen'):''}).join('');
 modal('敵図鑑　／　全 '+ids.length+' 種','<div class="filters">'+tabs+'</div><div class="specimens">'+list+'</div>');
}
function enemyBrief(id,guide){
 return '<p class="enemyBrief">'+terms(enemyGuide.brief(id,game,guide))+'</p>';
}
function enemyDetails(spec,extra=''){
 const rows=enemyGuide.details(spec).map(line=>'<li>'+terms(line)+'</li>').join('');
 return '<details><summary>詳しい効果</summary><ul>'+rows+'</ul>'+extra+'</details>';
}
function bossInfo(id,s,view){
 const d=bossGuide.describe(s,game,view);
 const a10=bossGuide.firstBossA10(id,game)||bossGuide.seaBossA10(id,game)||bossGuide.finalBossA10(id,game);
 const team=d.live&&game.coop?[game,...(window.online?.allies||[])]:undefined;
 const moves=bossGuide.sequence(d,game,team).map(row=>
   '<li'+(row.current?' class="current" aria-current="step"':'')+'><b>'+(row.current?'今回':row.step)+'</b><span>'+row.name+'</span><strong'+(row.effect.length>10?' class="longEffect"':'')+'>'+row.effect+'</strong></li>').join('');
 const forms=d.count>1?'<div class="bossForms" role="group" aria-label="表示する形態">'+Array.from({length:d.count},(_,i)=>{
   const n=i+1,now=n===d.current;
   return btn('foe:'+id,'第'+n+'形態'+(now?'<small>現在</small>':''),'',
     'data-form="'+n+'" aria-pressed="'+(n===d.phase)+'"');
 }).join('')+'</div>':'';
 const art=foeArt(id,null,!!s.wings&&d.phase===2,d.art);
 const devices=s.genesis&&d.live?'<details><summary>'+(d.phase===3?'核':'装置')+'の稼働状況と破壊効果</summary>'+genesisDetails(game)+'</details>':'';
 modal(routeTypes[s.kind][0]+'　／　'+s.place,
   '<div class="bossGuide"><div aria-hidden="true" class="foeArt" style="'+art+'"></div>'+
   '<div class="bossHeading"><h3>'+d.name+'</h3>'+forms+'</div>'+
   '<article><h4>◆ '+d.trait+'</h4>'+
   (d.status?'<div class="bossStatus">'+d.status+'</div>':'')+
   enemyBrief(id,d)+
   (a10?.protection?'<div class="bossStatus">深海の守護　'+a10.guard+'</div><p class="enemyBrief">'+a10.protection+'</p>':'')+
   (a10?'<div class="bossStatus">A10　'+a10.name+'　'+a10.progress+'</div>'+
     (a10.released?'':'<p class="enemyBrief">'+a10.effect+'<br>'+a10.goal+'</p>'):'')+
   '<h4>'+d.order+'<small>基本値</small></h4>'+
   '<ol class="bossMoves">'+moves+'</ol>'+devices+
   enemyDetails(d)+
   '<div class="bossLinks">'+(s.rematch?'':btn('foes:boss','敵図鑑'))+btn('close','戻る','plain')+'</div></article></div>');
 if(view)dialog.querySelector('.bossForms [aria-pressed="true"]')?.focus({preventScroll:true});
}
function enemyInfo(id,view){
 if(encounters[id]?.mutation)return mutationUI.info(id,game);
 if(encounters[id]?.broadcast)return broadcastUI.info(id,game);
 if(encounters[id]?.rail)return railwayUI.info(id,game);
 if(game?.phase==='battle'&&game.lineup&&game.enemies.some(e=>e.stage===id))return formationUI.show(game);
 if(encounters[id]?.zen&&id===game?.stage)return zenUI.enemyInfo(id);
 if(encounters[id]?.kind==='boss')return bossInfo(id,encounters[id],view);
 const spec=encounters[id],active=game?.phase==='battle'&&game.enemies.some(e=>e.hp&&(e.stage??game.stage)===id);
 const forced=spec.discharge||spec.awakening;
 const r=ailments.rule(id,active?game:null);
 const polarity=active&&spec.poles?game.polarity():null;
 const error=active&&spec.command&&game.enemies[0].errorTurn!=null;
 const berserk=active&&spec.drive&&game.enemies[0].berserkOn!=null;
 const fallenMaria=active&&spec.maria&&game.enemies[0].fallenOn!=null;
 const actions=fallenMaria?spec.maria.fallen:berserk?spec.drive.berserk:error?spec.command.error:
   polarity&&!polarity.mode?spec.poles.broken:
   polarity?.solo?[spec.moves[polarity.mode==='増幅'?0:1]]:
   active&&spec.judge&&game.enemies[0].fallen?spec.judge.fallen:
   forced?[...spec.moves,forced]:spec.moves;
 const moves=actions.map(([v,h=1,m],i)=>{
   if(spec.sea)return seaUI.detail(id,active?game:null,i);
   if(spec.maria||spec.drive||spec.command){
     const current=active&&game.intent(game.enemies[0]).index===i;
     const attack=m.crashDamage?'自身に30ダメージ':v<0?'防御'+(-v)+(m.strength?'・筋力＋'+m.strength:''):v+(h>1?'×'+h:'');
     return '<b class="'+(current?'current':'')+'">'+m.name+'　'+attack+'</b>';
   }
   if(spec.guilty){
     const current=active&&game.intent(game.enemies[0]).index===i;
     const detail=['罪状認定　22 ／ 時限爆弾','拘束執行　10×2 ／ 防御30','死刑宣告　18 ／ 処刑執行'][i];
     return '<b class="'+(current?'current':'')+'">'+detail+'</b>';
   }
   if(spec.poles){
     const plan=active&&game.intent(game.enemies[0]);
     const current=active&&(polarity.solo||plan.index===i);
     const line=polarity&&!polarity.mode?v+(h>1?'×'+h:'')+(m.strength?' → 筋力＋2':''):
       h===2?'60ブロック・12×2'+(polarity?.solo?' → 残量の半分回復':''):
       (v+spec.poles.boost)+(polarity?.solo?' → 筋力＋2':i===0?'':'＋変換分');
     return '<b class="'+(current?'current':'')+'">'+m.name+'　'+line+'</b>';
   }
   if(spec.judge){
     const core=active&&game.enemies[0],plan=core&&game.intent(core);
     const current=plan&&plan.value>0&&!plan.move.punish&&plan.index===i;
     return '<b class="'+(current?'current':'')+'">'+m.name+'　'+v+(h>1?'×'+h:'')+'</b>';
   }
   if(spec.vortex){
     const line=['干潮・引き潮　攻撃20 ／ 左端1枚','増水・渦流圧縮　攻撃24 ／ 両端各1枚','満潮・大渦開放　攻撃25～55 ／ 全枚返却'][i];
     return '<b class="'+(active&&game.tide===i?'current':'')+'">'+line+'</b>';
   }
   if(spec.submarine){
     const line=['干潮・徹甲弾　攻撃24 ／ 被弾で弱体1T','増水・緊急潜航　防御40 ／ 魚雷4～6発装填','満潮・魚雷一斉発射　攻撃10×残弾数'][i];
     return '<b class="'+(active&&game.tide===i?'current':'')+'">'+line+'</b>';
   }
   if(spec.song){
     const line=['干潮・前奏　攻撃18 ／ 被弾で脱力1T','増水・間奏　攻撃15 ／ 被弾でドロー−2','満潮・深淵の鎮魂歌　3連撃<br>残り音符1～5個で各9・12・15・19・22'][i];
     return '<b class="'+(active&&game.tide===i?'current':'')+'">'+line+'</b>';
   }
   if(spec.heads){
     const lines=spec.heads.map(head=>{
       const [value,hits]=head.moves[i];
       return head.name+' '+(value<0?'防御'+(-value):'攻撃'+value+(hits?'×'+hits:''));
     });
     return '<b class="'+(active&&game.tide===i?'current':'')+'">'+tideNames[i]+'　'+lines.join(' ／ ')+'</b>';
   }
   if(spec.members){
     const [a,b,c,d]=spec.members;
     const line=i===2?'連携攻撃　生存個体ごとに'+v:
       (i?b:a)+' 攻撃12 ／ '+(i?a:b)+' 防御9<br>'+(i?d:c)+' 全体防御4 ／ '+(i?c:d)+' 裂傷攻撃4';
     const current=active&&(game.turn-1)%3===i;
     return '<b class="'+(current?'current':'')+'">'+(i+1)+'　'+line+'</b>';
   }
   const action=m?.parry?'防御25・反撃3':m?.restore?'筋力＋3・体勢＋10':m?.perMirror?'鏡1枚につきHP＋'+m.perMirror:v<0?'ブロック '+(-v):v===0?'筋力 ＋'+(m?.strength??1):'攻撃 '+v+(h>1?' × '+h:'');
   const label=spec.city&&!v&&m?.name?m.name:m?m.name+'　'+(m.startStrength?'筋力 ＋'+m.startStrength+' → ':'')+action+(m.guard?' ＋ ブロック '+m.guard:'')+(m.frail?' ＋ 弱体1T':''):action;
   const special=i===spec.moves.length;
   const current=active&&game.intent(game.enemies[game.target]).index===(special?-1:i);
   const step=special?(spec.awakening?'血液20':'通電Lv3'):spec.sluice&&i===3?'延長満潮・大洪水':spec.sector===2?tideNames[i]:i+1;
   const boost=v>0&&m?.strength?' → 筋力＋'+m.strength:'';
   return '<b class="'+(current?'current':'')+'">'+step+'　'+label+boost+(m?.maxGain?'、最大HP＋10・10回復':'')+'</b>';
 }).join('');
 modal(routeTypes[spec.kind][0]+'　／　'+spec.place,`<div class="foeDetail">
 <div class="foeArt" style="${foeArt(id,null,false,active&&(id>=44||spec.city)?game.enemies[0]:null,false,active&&spec.city?game.intent(game.enemies[0]).index:undefined)}"></div><article><h3>${fallenMaria||berserk||error||active&&spec.judge?game.enemies[0].name:spec.name}</h3>
 <h4>◆ ${spec.trait}</h4>${enemyBrief(id)}
 <h4>基本行動　／　繰り返し</h4><div class="sequence">${moves}</div>
 ${enemyDetails(spec,r?'<p><b>◆ '+r.text+'</b>'+(!spec.guilty&&cards[r.id]?'<br>'+cards[r.id].desc:'')+'</p>':'')}
 ${btn('foes:'+spec.kind,'敵図鑑')}${btn('close','戻る','plain')}</article></div>`);
}
// Capture the played card before the hand is repainted. Animations never own turn state.
function capturePower(events){
 const ev=motion&&events.find(x=>x[2]==='activate');
 if(!ev)return;
 const card=main.querySelector('[data-do="play:'+ev[3]+'"]');
 if(!card)return;
 const rect=card.getBoundingClientRect(),ghost=card.cloneNode(true);
 ghost.classList.add('powerGhost');
 Object.assign(ghost.style,{left:rect.left+'px',top:rect.top+'px',width:rect.width+'px',height:rect.height+'px'});
 ghost.removeAttribute('data-do');ghost.inert=true;
 ghost.insertAdjacentHTML('beforeend','<svg class="castSeal" viewBox="-50 -50 100 100"><circle r="46"/><circle r="41" stroke-dasharray="3 3"/><path d="M0-40 35 20H-35Z M0 40 35-20H-35Z"/></svg>');
 document.querySelector('#effects').append(ghost);
 return {ghost,rect};
}
function powerFlash(id,cast,root=main){
 const token=root.querySelector('[data-power="'+id+'"]');
 if(cast){
   const {ghost,rect}=cast;
   const vanish=ghost.animate([{opacity:1},{filter:'brightness(1.8)',offset:.45},{opacity:0,transform:'scale(.36)'}],{duration:360,fill:'both'});
   vanish.onfinish=()=>ghost.remove();
   const to=token?.getBoundingClientRect();
   if(to)for(let i=0;i<22;i++){
     const spark=document.createElement('i'),a=i*2.4;
     spark.className='powerSpark';
     document.querySelector('#effects').append(spark);
     const pos=(x,y)=>'translate('+x+'px,'+y+'px)';
     const x=rect.x+rect.width/2,y=rect.y+rect.height*.37;
     spark.animate([{transform:pos(x,y),opacity:0},{transform:pos(x+Math.cos(a)*65,y+Math.sin(a)*52),opacity:1,offset:.26},
       {transform:pos(to.x+to.width/2,to.y+to.height/2),opacity:0}],{duration:465,delay:155+i*4,fill:'both',easing:'ease-in'}).onfinish=()=>spark.remove();
   }
 }
 if(token)token.animate([{transform:'scale(1)',opacity:cast?0:1},{transform:'scale(1.3)',opacity:1,filter:'brightness(2)',offset:.35},{transform:'scale(1)',opacity:1}],{duration:380,delay:cast?580:0,fill:cast&&id==='rage'&&game.rageCounters.length>1?'none':'backwards'});
}
function blockShield(block){
 if(!(block>0))return '';
 const size=String(block).length;
 return '<b class="blockShield" data-term="ブロック" aria-label="ブロック '+block+'">'+
   '<svg viewBox="0 0 40 40" aria-hidden="true"><path d="M20 2 Q28 6 38 6 L37 19 Q36 31 20 38 Q4 31 3 19 L2 6 Q12 6 20 2Z" fill="#104899" stroke="#aff4ff" stroke-width="2"/>'+
   '<path d="M5 9 Q12 9 20 5 Q28 9 35 9 L34 16 H6Z" fill="#398def"/>'+
   '<text x="20" y="26" text-anchor="middle" font-size="'+(size<=2?21:16)+'" '+(size>3?'textLength="31" lengthAdjust="spacingAndGlyphs"':'')+'>'+block+'</text></svg></b>';
}
function healthBar(hp,max,block,marks=''){
 return '<div class="healthRow">'+blockShield(block)+'<div class="health"><div style="width:'+hp/max*100+'%"></div>'+marks+'</div></div>';
}
function gaiusArt(e,plan){
 const pose=e.brokenOn!=null?4:e.asura?5:plan.index;
 return 'background:'+battleArt.scene('gaius-stances.png')+' '+(pose%3)*50+'% '+(pose<3?'0%':'100%')+' / 300% 200% no-repeat';
}
function dagonMeter(g,e){
 const left=e.taken<40?40-e.taken:80-e.taken;
 const crowns=Array.from({length:5},(_,i)=>'<span class="'+(i<e.majesty?'lit':'')+'">♛</span>').join('');
 const text=!e.majesty?'王権崩壊 ・ 行動中止後に威厳3':left>0?'あと'+left+'ダメージで威厳−1':'威厳を2段階削減済み';
 return '<div class="dagonMeter" data-foe="35">王の威厳 <b>'+crowns+'</b> '+e.majesty+'/5</div><small class="breathHint">'+text+'</small>';
}
function tidalMeter(g){
 const e=g.enemies[0],team=g.coop?[g,...(window.online?.allies||[])]:undefined;
 const plan=g.intent(e,team);
 const pending=plan.move.pendingDamage||0;
 const carry=g.tidalBlock(g.block-plan.attack*plan.hits,pending);
 const text=g.tide===0?(pending?'拘束込み ':'与ダメージ ')+(g.currentDamage+pending)+' ／ 次のブロック＋'+carry:g.tide===1?'次に持ち越すブロック '+carry:'満潮 ・ 継承なし';
 return '<div class="tidalMeter" data-foe="35">海流の継承　'+text+'</div>';
}
function nautilusMeter(g,e){
 if(e.spectral){
   if(e.burstTurn===g.turn)return '<div class="soulMeter" data-foe="34" style="--souls:100%">暴走済み　ターン終了まで霊体化</div>';
   const {damage,weak,block,str}=g.soulPayout(e);
   const effect=weak?'弱体＋1':block?'装甲＋'+block+(str?'・筋力＋2':''):'';
   return '<div class="soulMeter" data-foe="34" style="--souls:'+100*e.souls/60+'%">霊魂 '+e.souls+' / 60　暴走まで '+(60-e.souls)+'</div>'+
     '<small class="breathHint">精算 '+damage+'ダメージ'+(effect?' ／ '+effect:'')+'</small>';
 }
 if(g.tide===1){
   const {salvo,rounds}=g.intent(e,g.coop?[g,...(window.online?.allies||[])]:undefined).move;
   return '<div class="soulMeter salvoMeter" data-foe="34">魚雷 '+ '◆'.repeat(e.torpedoes)+'◇'.repeat(e.loadSize-e.torpedoes)+' '+e.torpedoes+'/'+e.loadSize+'</div>'+
    '<small class="breathHint">満潮予告 '+salvo+'×'+rounds+'＝'+salvo*rounds+(e.detonated?' ／ 誘爆済み':rounds<e.torpedoes?' ／ 拘束込み':'')+'</small>';
 }
 return '';
}
function breathMeter(g){
 const {full,drowning:danger}=g.breathForecast();
 const bubbles=Array.from({length:5},(_,i)=>'<i class="'+(i<g.breath?'filled':'')+'"></i>').join('');
 const left=Math.max(0,30-g.breathDamage);
 return '<div class="breathMeter" data-foe="33"><strong>呼吸 '+g.breath+'/5</strong>'+bubbles+
   '<span>'+(danger?'溺水 −10':g.tide?'終了時 −'+g.tide:'干潮')+'</span></div>'+
   '<small class="breathHint">'+(left?'あと'+left+'ダメージで呼吸＋1':'30ダメージ達成')+' ／ '+(full?'完全防御＋1':'完全防御で＋1')+'</small>';
}
function songMeter(e,song){
 const notes=Array.from({length:e.songSize},(_,i)=>{
   const hp=Math.min(song.durability,Math.max(0,e.songHP-(e.songSize-i-1)*song.durability));
   return '<b class="'+(hp?'':'broken')+'" style="--left:'+100*hp/song.durability+'%">'+(hp?'♪ '+hp:'×')+'</b>';
 });
 return '<div class="songMeter" data-foe="29" aria-label="詠唱の残り耐久 '+e.songHP+'">'+notes.join('')+'</div>';
}
function driveMeter(g,e){
 if(e.berserkOn!=null)return '<div class="driveMeter critical" data-foe="49">生命燃焼 ・ HP−25／筋力＋3</div>';
 const {tier,cooling}=g.driveState();
 const state=cooling?'強制冷却':g.foe.drive.levels[tier];
 return '<div class="driveMeter'+(tier>=3?' critical':'')+'" data-foe="49" style="--power:'+e.output+'%">'+
   '出力 '+e.output+' / 100 ・ '+state+'</div>';
}
// This frame can be displayed before the next turn's automatic effects.
function infinityBody(e){
 const next=e.infinityRevive?.form;
 const state=next?'infinityStopped':'infinityRising'+(e.infinityForm===4?' infinityFinal':'');
 const intent=next?'機能停止 <span>次はHP '+game.infinityMax(next)+'</span>':'第'+e.infinityForm+'形態 ・ '+(e.reboots?'再起動':'復活');
 return '<button disabled id="unit0" class="unit foe '+state+'">'+
   '<span class="intent">'+intent+'</span><div class="sprite" style="'+foeArt(52,null,false,e)+'"></div>'+
   '<div class="plate"><div>'+e.name+'<strong>'+e.hp+' / '+e.max+'</strong></div>'+
   healthBar(e.hp,e.max,e.block)+'<div class="tags">'+
   (next?'<b class="notice">ターン終了後に第'+next+'形態で復活</b>':'')+'</div></div></button>';
}
function unitName(e){
 if(e?.labRole)return mutationUI.short(e);
 if(e)return zenUI.name(e);
 return game.hero.selectionName&&(game.bj||game.concert||game.queen||game.queenForge)?game.hero.selectionName:game.hero.name;
}
function showUnitEffects(unit,source=null){
 if(game?.phase!=='battle'||!unit.isConnected||dialog.open||document.body.classList.contains('aiming'))return;
 const i=Number(unit.id.slice(4)),e=i<0?null:game.enemies[i];
 if(i>=0&&!e?.hp)return;
 const {buffs,debuffs,powers,other}=unitEffects(game,e,unit);
 const groups=[['buff','バフ',buffs],['debuff','デバフ',debuffs],['power','パワー',powers],['other','その他の状態',other]];
 const heading=unitName(e)+'　状態';
 let offset=0;
 // Use the same snapshot for the individual effect and the full list.
 function display(selected){
   const actions=selected?'<nav><button data-effects-list>状態一覧</button>'+btn('close','閉じる')+'</nav>':
     e?'':btn('passive','キャラクターの使い方','plain');
   modal(heading,'<div class="unitEffects'+(selected?' effectDetail':'')+'"></div>'+actions);
   const body=dialog.querySelector('.unitEffects');
   if(selected)dialog.querySelector('[data-effects-list]').onclick=()=>display(null);
   else if(!buffs.length&&!debuffs.length&&!powers.length)body.append('現在、バフ・デバフはありません。');
   for(const [group,label,items] of groups){
     if(!items.length||selected&&!items.includes(selected))continue;
     const section=document.createElement('section'),title=document.createElement('h4');
     section.className=group;
     title.textContent=label;
     section.append(title);
     for(const item of selected?[selected]:items){
       const link=!selected&&item.source;
       const row=document.createElement(link?'button':'div'),name=document.createElement('strong'),text=document.createElement('p');
       if(link)row.onclick=()=>{offset=body.scrollTop;display(item)};
       if(item.img){
         const icon=document.createElement('img');
         icon.alt='';icon.src=item.img;
         row.append(icon);
       }else if(item.source?.matches('.blockShield')){
         const shield=item.source.cloneNode(true);
         shield.removeAttribute('data-term');
         shield.setAttribute('aria-hidden','true');
         row.append(shield);
       }
       name.textContent=item.title;
       text.textContent=item.hint;
       row.append(name,text);
       section.append(row);
     }
     body.append(section);
   }
   if(!selected)body.scrollTop=offset;
 }
 display(source&&[...buffs,...debuffs,...powers,...other].find(item=>item.source===source));
}
function enemyTrait(e,stage){
 if(e.railRole||e.airRole||e.labRole)return '';
 if(e.device)return '';
 const group=game.formationInfo;
 // Formations and multi-part encounters share one description.
 if(group||e.stage==null){
   const target=game.enemies[game.target];
   const body=target?.device?game.enemies[target.owner]:target;
   const owner=body?.hp?body:game.enemies.find(x=>x.hp&&!x.device);
   if(e!==owner)return '';
 }
 const spec=encounters[stage];
 const moon=stage===16?spec.moves[game.moonPhase][2]:null;
 const trait=group?.title||bossGuide.describe(spec,game)?.trait||spec?.trait;
 const label=moon?['🌑','🌓','🌕','🌗','🔴'][game.moonPhase]+' '+moon.name:trait?'◆ '+trait:'';
 return label?'<span class="trait" data-do="foe:'+stage+'">'+label+'</span>':'';
}
function fighter(e){
 const hero=!e,stage=e?.stage??game.stage;
 const {hp,block,max}=e||game;
 if(e?.infinityRevive)return infinityBody(e);
 if(e&&!hp&&e.regrowAt!=null&&game.enemies.some(x=>x.hp)){
   const amount=Math.ceil(max/2),urgent=e.regrowAt<=game.turn;
   return '<button disabled id="unit'+e.i+'" class="unit foe serpent regrowing'+(urgent?' urgent':'')+'">'+
     '<span class="intent">'+(urgent?'⚠ ターン終了時にHP'+amount+'で復活':'再生準備')+'</span>'+
     '<div class="sprite" style="'+foeArt(stage,null,false,e)+'"></div><div class="plate"><div>'+e.name+
     '<strong>0 / '+max+'</strong></div>'+healthBar(0,max,0,'<i class="regrowRange" style="width:'+amount/max*100+'%"></i>')+
     '<div class="tags"><b class="notice">'+(urgent?'今ターン中にもう一方を撃破':'次ターン終了時にHP'+amount+'で復活')+'</b></div></div></button>';
 }
 if(!hp&&(!hero||!game.coop))return '';
 let intent='', tags='', marks='',step;
 if(e){
   const team=game.foe.mutation||game.foe.broadcast||game.foe.rail||game.lineup||game.foe.rematch||game.foe.genesis||game.foe.infinity||game.foe.justice||game.foe.eden||game.foe.maria||game.foe.drive||game.foe.command||game.foe.guilty||game.foe.poles||game.foe.judge||game.foe.dagon||game.foe.nautilus||game.foe.song||game.foe.submarine||game.foe.vortex||game.foe.zen?[game,...(window.online?.allies||[])]:undefined;
   const plan=game.intent(e,team);
   const {value,attack,hits,base,firstBonus,guard,move,strength,ailment,heal,index}=plan;
   step=index;
   intent=value<0?icon('shield')+'ブロック '+(guard??-value):!value?(e.device?'支援':'強化 ＋'+strength):icon('sword')+(attack!==base?'<s>'+base+'</s> ':'')+attack+(hits>1?' × '+hits:'');
   if(game.queenForge&&value>0&&hits>1&&firstBonus){
     intent=icon('sword')+[attack+firstBonus,...Array(hits-1).fill(attack)].join('＋');
   }else if(firstBonus)intent+=' ＋'+firstBonus;
   if(e.age===0&&game.foe.brood)intent='孵化待ち';
   if(e.species===2&&e.age)intent=ailment?'寄生':'感染上限';
   if(e.device==='瓦礫')intent='落下 ＋5';
   if(move.packGuard!=null)intent=icon('shield')+'全体 ＋'+move.packGuard;
   if(move.name){
     const name=game.foe.rematch?'<span class="kuonMoveName">'+move.name+'</span>':move.name+'　';
     intent=name+intent+(move.guard?'　'+icon('shield')+guard:'');
   }
   if((game.lineup||game.foe.city||game.foe.zen)&&move.name&&!value&&!strength)intent=move.name;
   if(game.foe.zen&&value<0&&strength)intent+='・筋力＋'+strength;
   if(e.mirror)intent=zenUI.intent(game,e);
   if(value>0&&strength)intent+=' → 筋力＋'+strength;
   if(move.lockdown)intent='<span>'+move.name+' <span style="white-space:nowrap">弱体'+move.lockdown+'・脱力'+move.lockdown+'</span></span>';
   if(move.sunset)intent=move.name+'　筋力＋3・斜陽＋1';
   if(move.cooling)intent='強制冷却 ・ 行動不能';
   if(move.mirror)intent=index===3?'反射なし':'反射 '+(value?intent:'0');
   if(move.perMirror)intent=move.name+'　HP＋'+Math.min(max-hp,heal);
   if(move.support)intent=move.support;
   if(game.foe.genesis){
     if(value<0)intent=move.name+'　'+icon('shield')+guard+'・筋力＋'+strength;
     if(move.lightChain)intent='光鎖・束縛　左3枚から1枚';
     if(move.creation)intent='天地創造　'+icon('sword')+attack+'・全換装';
     if(move.doom)intent='世界消滅　'+icon('sword')+attack;
   }
   if(move.finalBody&&value>0&&strength)intent=move.name+'　'+icon('sword')+attack+'　'+icon('shield')+guard+' ・ 筋力＋'+strength;
   if(move.finalBody&&value<0)intent=move.name+'　'+icon('shield')+guard+'・筋力＋'+strength;
   if(move.replication&&value<0)intent=move.name+'　'+icon('shield')+guard+'・筋力＋'+strength;
   if(game.foe.justice&&!e.device){
     if(value<0)intent+='・筋力＋'+strength;
     if(move.follow)intent+=' ＋ '+move.followPower+'×2';
     const remaining=e.justiceLimit-e.justiceCards;
     const count=e.justiceCards+'/'+e.justiceLimit;
     const detail='1ターンに'+(game.coop?'味方全員で':'')+'カードを'+e.justiceLimit+'枚使うと、そのカードの効果が終わった後にターンが強制終了します。'+
       '次のターンは0枚から数えます。';
     const hint=(remaining>0?'あと'+remaining+'枚で強制終了。':'このカードの処理後に強制終了。')+detail;
     tags+='<b class="notice" data-status="強制終了" data-title="強制終了　'+count+'" data-hint="'+hint+'" aria-label="強制終了 '+count+' '+hint+'">強制終了 '+count+'</b>';
     if(e.inheritWall)tags+='<b class="notice">不壊 ＋25</b>';
     if(e.inheritGun)tags+='<b class="notice">殲滅</b>';
   }
   if(game.foe.maria){
     if(move.reviveDevice)intent=move.name;
     if(value<0&&strength)intent+=' ・ 筋力＋'+strength;
     if(move.follow)intent+=' ＋ '+move.followPower+'×'+move.follow;
     if(move.threshold){
       const label=move.threshold===hp?'破壊':'性能低下';
       tags+='<b class="notice" data-foe="48">'+label+'まで '+move.threshold+'</b>';
     }
     if(move.rounds!=null)tags+='<b class="mariaAmmo" data-foe="48">装填 '+'◆'.repeat(move.rounds)+'◇'.repeat(4-move.rounds)+'</b>';
   }
   if(game.foe.drive&&e.device&&game.driveState().count===1){
     tags+='<b class="notice" data-foe="49">攻撃＋6 ・ 出力＋'+game.driveState().feed+'</b>';
   }
   if(game.foe.command){
     if(e.device){
       const time=game.nextCommandTurn()-game.turn;
       tags+='<b class="nextCommand" data-foe="47">'+time+'T後 → '+move.next+'</b>';
     }else if(e.errorTurn==null&&!move.interrupted){
       tags+='<b class="commandMeter" data-foe="47" data-ready="'+move.enforce+'">統制 '+'◆'.repeat(e.control)+'◇'.repeat(3-e.control)+'</b>';
     }
     if(move.crashDamage)intent='処理落ち ・ 行動不能';
     if(value<0&&strength)intent+=' ・ 筋力＋'+strength;
   }
   if(move.reconstruct)intent=move.name+'　'+icon('shield')+guard;
   if(game.foe.guilty&&!e.device){
     const rig=game.enemies[1],left=3-index;
     if(rig.hp&&!move.interrupted){
       tags+='<b class="trialClock" data-foe="46" data-urgent="'+(left===1)+'">処刑まで '+left+'T'+(game.fuse?' ・ 爆弾 '+game.fuse+'T':'')+'</b>';
     }
     if(rig.breaks<4)tags+='<b class="notice" data-foe="46">'+(e.verdicts===3?'最終判決 ＋20':'有罪判決 '+'◆'.repeat(e.verdicts)+'◇'.repeat(3-e.verdicts))+'</b>';
   }
   if(move.mode){
     const label=move.solo?'単極暴走 ・ '+move.mode:move.mode+'モード';
     tags+='<b class="poleMode" data-foe="45" data-mode="'+move.mode+'">'+label+'</b>';
     if(move.nextPower!=null&&game.frail<=1){
       tags+='<b class="notice" data-foe="45">今回被弾で次弾 '+Math.floor(move.nextPower*1.25)+'</b>';
     }
   }
   if(move.rebuild)intent='翼の再建　'+icon('shield')+guard;
   if(move.interrupted)intent=move.name+' ・ 攻撃中断';
   if(game.foe.dagon){
     if(move.interrupted)intent=e.majesty?'拘束で王権崩壊 ・ 行動中止':'王権崩壊 ・ 行動中止';
     if(move.reverseHeal!=null)tags+='<b class="notice" data-foe="35">逆流防御 ・ 回復予定 '+move.reverseHeal+' ／ 破壊で威厳−1</b>';
   }
   if(game.foe.nautilus){
     if(move.interrupted)intent=e.burstTurn===game.turn?'霊魂の暴走 ・ 行動中止':'拘束で暴走 ・ 行動中止';
     if(index===2&&e.detonated)tags+='<b class="notice">誘爆済み・弱体なし</b>';
   }
   if(game.foe.submarine){
     if(move.loading)intent=move.rounds?'潜航中 ・ 浮上後 '+move.salvo+' × '+move.rounds:'誘爆 ・ 発射中止';
     const rounds='◆'.repeat(e.torpedoes)+'◇'.repeat(6-e.torpedoes);
     tags+='<b class="torpedoes" data-foe="30">魚雷 '+rounds+' '+e.torpedoes+'/6</b>'+
       '<b class="notice" data-foe="30">浸水 '+e.flood+(e.flood>=9?'・毎ターンHP−10':'')+'</b>';
   }
   if(move.silenced)intent='声枯れ ・ 鎮魂歌中断';
   if(game.foe.vortex){
     const held=game.vortex.map(id=>cards[id].name);
     const next=game.vortexTargets().map(({id})=>cards[id].name);
     const zone=game.tide===2?'返却 '+game.vortexFree.length+'枚・このターン0コスト':
       '渦の中 '+held.length+'/3　'+(held.join('・')||'なし')+'<br>吸引予告　'+(next.join('・')||'なし');
     tags+='<b class="vortexZone" data-foe="31">'+zone+'</b>';
   }
   if(game.foe.song&&!e.songHP&&index!==2)tags+='<b class="notice">詠唱中断済み</b>';
   if(move.crash)intent='墜落 ・ 行動不能';
   if(move.stunned)intent='体勢崩壊 ・ 行動中止';
   if(move.parry)intent='守の構え ・ '+(e.parrying?'反撃3':'反撃なし');
   if(stage===16&&index===4)intent='皆既月蝕 ・ 休止';
   if(move.coreGuard!=null)intent=icon('shield')+'本体 ＋'+move.coreGuard;
   if(move.coreHeal)intent='本体回復 ＋'+move.coreHeal;
   if(move.burn)intent='灼熱 ';
   if(move.form){
     const next=move.form===move.nextForm?'': ' → '+move.nextForm;
     const recovery=e.str+2>=4?'・HP＋20':'';
     tags+='<b class="mutation" data-foe="'+stage+'" style="--fill:'+Math.max(0,Math.min(100,e.str/12*100))+'%">'+move.form+next+'</b>'+
       '<b class="notice" data-foe="'+stage+'">水位変化で筋力＋2'+recovery+'</b>';
   }
   if(stage===13){
     const blood=e.storedBlood??0;
     tags+='<b class="countBlood" data-foe="13" style="--fill:'+blood*5+'%">血液 '+blood+' / 20</b>';
     if(move.maxGain){
       intent=move.name+'　筋力＋'+strength;
       tags+='<b class="notice" data-foe="13">最大HP＋'+move.maxGain+'・HP＋'+move.maxGain+'</b>';
     }
   }
   if(e.railRole)intent=railwayUI.intent(game,e,plan,team);
   if(e.airRole)intent=broadcastUI.intent(game,e,plan);
   if(e.labRole){
     intent=mutationUI.intent(game,e,plan);
     marks+=mutationUI.markers(game,e);
   }
   if(e.ward)tags+=statusIcon('結界',e.ward,'残り'+e.ward+'回',formationUI.ward);
   if(e.plate>0)tags+=statusIcon('プレート',e.plate,'',(e.railRole?'攻撃でHPを削ったヒットごとに1減る。':'')+'敵ターン終了時に現在値分のブロックを得て、プレートが1減る。');
   const strLoss=(e.queenStrLoss||0)+(e.blackThread||0);
   if(e.str||strLoss)tags+=statusIcon('筋力',(e.str>0?'+':'')+e.str,
     strLoss?'ターン終了時まで筋力−'+strLoss+'。敵の行動後に低下分が戻る':'');
   if(e.extraHits)tags+='<b class="notice">連撃＋'+e.extraHits+'回</b>';
   if(e.spectral&&e.infinityForm!==3)tags+='<b class="notice" data-hint="'+glossary.霊体化+'">霊体化 1T・各1まで</b>';
   if(ailment){
     const card=cards[ailment.id];
     intent+='<b class="ailIntent">'+
       (card?'<i style="'+illustration(card,true)+'"></i>':icon(ailment.id==='down'?'sword':'shield')+'↓')+ailment.label+'</b>';
   }
   tags+=debuffIcons(e.weak,e.down);
   const reduction=game.jeffReduction(e,[game,...(game.coop?window.online?.allies||[]:[])]);
   if(reduction)tags+='<b>筋力 −'+reduction+'</b>';
   if(game.foe.rematch){
     if(move.follow)intent+=' ＋ 追撃 '+move.followPower;
     if(value<0&&strength)intent+=' ・ 筋力＋'+strength;
     tags+=statusIcon('冥王の裁き',game.foe.kuonJudgment,'','パワーを使用するたび、使用者に'+game.foe.kuonJudgment+'ダメージ。ブロック可能。');
     tags+='<b data-foe="kuon">吸血 '+e.drank+(e.pendingStr?'　行動後に筋力＋'+e.pendingStr:'')+'</b>';
     tags+='<b data-foe="kuon">'+game.foe.trait+(e.partner?' 済':'')+'</b>';
   }
   if(e.frost)tags+=statusIcon('凍結',e.frost+'/'+combatRules.frostLimit,'現在の倍率 ×'+game.frostFactor(e.frost),
     e.polaris?'《POLARIS》の凍結。攻撃を受けても減らず、砕氷しない。':undefined);
   if(game.rime)tags+=rimeBladeTag(rimeKit.overhead(game,e));
   if(e.wound){
     tags+=statusIcon('傷',e.wound);
     marks+='<i class="woundRange" style="width:'+Math.min(100,e.wound/max*100)+'%"></i>';
   }
   if(e.bind&&e.device&&game.foe.summons&&index===3){
     tags+=statusIcon('拘束',e.bind,'拘束ダメージより先に消滅する');
   }else if(e.bind){
     const damage=game.bindDamage(e,[game,...(game.coop?window.online?.allies||[]:[])]);
     tags+=statusIcon('拘束',e.bind,'次のダメージ '+damage);
     marks+='<i class="bindRange" style="left:'+(hp-damage)/max*100+'%;width:'+damage/max*100+'%"></i>';
     if(e.deepGuard==null&&!e.airRole&&!e.labRole&&hp-damage<=(e.spectral?0:e.wound)&&!e.epoch)intent=e.infinityForm===4&&!e.heartOpen?'拘束で心臓露出':e.infinityForm<4?'拘束で機能停止':'行動前に撃破';
   }
   if(game.railBattle?.parcels||game.coop){
     const deliveries=[game,...(game.coop?window.online?.allies||[]:[])].flatMap(p=>
       (p.railBattle?.parcels||[]).filter(box=>railEventKit.destination(p,box)?.i===e.i));
     if(deliveries.length)tags+=statusIcon('宛先指定',deliveries.reduce((sum,p)=>sum+p.damage,0),
       '荷物 '+deliveries.length+' 個','行動直前に届く荷物の基本ダメージ。先に倒れたら左端の敵に転送。');
   }
   if(game.key==='eye')tags=seals.eyeStatus(game,e)+tags;
 }else{
   if(game.railBattle?.glass?.length)tags+=statusIcon('天地無用',game.railBattle.glass.length,'運搬中','次のターン開始までにHPを失うと破損して廃棄。無事なら手札に戻る。');
   if(game.rime&&rimeKit.atEnd(game)){
     const now=game.rime.frost,next=rimeKit.atEnd(game);
     if(game.bossPower==='POLARIS')tags+=statusIcon('凍結',now,'《POLARIS》で被ダメージ増加なし',
       '攻撃を受けても減らない。氷閃剣と極光反転の全段の威力＋'+now+'。');
     else tags+=statusIcon('凍結',now+(now===next?'':'→'+next),'自ターン終了時の予測 '+next+'。被攻撃時の倍率 ×'+frostMultiplier(next),
       '敵の攻撃ごとに1減少。多段攻撃はまとめて1回。凍結10で全段3倍になり、砕氷して0に戻る。');
   }
   if(game.jeff?.mega)tags+=statusIcon('メガーロス！','','','一部の雷やパワーを強化。雷を使うたびにライトニング5が発動。'+
     (game.foe.rematch?'久遠戦では戦闘終了まで持続。':game.jeff.permanent?'戦闘終了まで持続。ターン終了時、全ての錬成カードを消費せず自動使用。':'錬成数が1以下になると解除。'));
   tags+=debuffIcons(game.frail,game.down);
   if(game.queenForge?.plate)tags+=statusIcon('プレート',game.queenForge.plate,'','自分のターン終了時に現在値分のブロックを得て、プレートが1減る。');
   if(game.queenForge?.stopAfter!=null)tags+='<b>残り'+Math.max(0,game.queenForge.stopAfter-game.played)+'枚</b>';
   if(game.lightChain&&game.foe.genesis)tags+='<b class="notice" data-foe="53">束縛</b>';
   const mult=game.nextAttackMultiplier();
   if(game.strength)tags+=statusIcon('筋力',delta(game.strength));
   if(mult>1){
     const sources=[game.owns('berkano_arms')&&'異形の腕',game.nerveReady&&'神経伝達加速',game.firstAttack&&game.owns('meteor')&&'落星の欠片',game.attackClock===9&&game.owns('decade')&&'十刻の懐中時計'];
     tags+=statusIcon('次の攻撃','×'+mult,sources.filter(Boolean).join('・'),'次の攻撃の威力が'+mult+'倍になります。');
   }
   if(game.dexterity||game.dexPenalty)tags+=statusIcon('敏捷',(game.dexterity>0?'+':'')+game.dexterity,game.dexPenalty?'このターン敏捷−'+game.dexPenalty:'');
   const danger=game.endDamage();
   if(danger)tags+=statusIcon('終了時ダメージ',danger,'','今の状態でターンを終了した場合に、敵の攻撃以外で受けるダメージです。');
   if(game.key==='chain')tags+=statusIcon('連射',game.volley+'/'+game.volleyLimit,'初期値 '+game.volleyBase+'　最大投擲威力 '+(game.maxThrow||0));
   const throwBonus=(game.power||0)+(game.fullAwakening||game.awake==='chain0'?5:0);
   if(throwBonus)tags+=statusIcon('投擲威力','+'+throwBonus,'','物体を投げたときの威力が上がります。');
   if(game.personalWound)tags+=statusIcon('傷',game.personalWound,'','傷が残りHP以上になると戦闘不能になります。');
   if(game.echo)tags+=statusIcon('拘束追加','+'+game.echo,'','拘束の継続ダメージが追加で発動します。');
 }
 const duet=hero&&game.duet;
 const count=e&&game.duet?.marks[e.i];
 if(count){
   const burst=game.effectPower(e,game.attackPower(duetKit.burstDamage(game,count)));
   tags=statusIcon('音紋',count,'起爆ダメージ '+burst)+tags;
 }
 if(hero&&game.jeff?.t?.athenaReflect)tags+='<b class="notice jfEcho" data-status="反響" data-title="反響中" data-hint="'+glossary.反響+'">反響中</b>';
 if(e)tags=enemyTrait(e,stage)+tags;
 const sets=hero&&game.concert?.live?concertUI.statusMarks(game.concert):'';
 const powers=hero&&(game.activePowers.length||game.queen)&&powerIcons(game);
 const status=(sets?'<span class="lsCounts">'+sets+'</span>':'')+'<div class="tags">'+tags+'</div>'+(powers?'<div class="powerRow">'+powers+'</div>':'');
 const a10=e?.a10Active!=null?bossGuide.firstBossA10(stage,game):
   e?.seaA10!=null?bossGuide.seaBossA10(stage,game):
   e?.a10Seals!=null?bossGuide.finalBossA10(stage,game):
   e?.railRole&&!e.device?railwayUI.rush(stage,game):null;
 const duel=e&&stage===17?game.intent(e):null;
 const boss=e&&game.foe.zen?'zenEnemy '+stage:e?.nucleus?'genesisCore core'+e.i:e?.epoch?'genesisBody epoch'+e.epoch:e?.heartOpen?'infinityHeart':e?.infinityForm===4?'infinityFinal reboot'+Math.min(3,e.reboots):e?.replica?'infinityReplica':e?.absolute&&game.foe.justice?'absoluteJustice':e&&game.foe.judge?(e.fallen?'fallenJudge':'judge'):e&&game.foe.nautilus&&e.spectral?'ghostShip':e&&game.foe.heads?'serpent'+(e.revivedOn===game.turn?' revived':''):e&&stage===10?'hound':duel?'gaius aura'+Math.min(3,Math.floor(e.str/3))+(duel.move.heavy?' heavy':''):'';
 const posture=duel?`<div class="posture" data-foe="17" style="--remaining:${100*(e.posture??35)/(e.postureMax??35)}%">${e.asura?'修羅の境地 ・ ':''}体勢 ${e.posture??35} / ${e.postureMax??35}</div>`:'';
 return `<button id="unit${hero?-1:e.i}" ${e?.labRole?mutationUI.attributes(game,e):e?.airRole?broadcastUI.attributes(game,e):e?.railRole?'data-rail-role="'+e.railRole+'"':e&&game.lineup?'data-role="'+e.role+'" data-device="'+(e.device||'')+'"':''} class="unit ${hero?'hero':'foe'} ${boss}${e?.spectral?' spectral':''}${e?.device?' device':''}" data-do="unitEffects" aria-haspopup="dialog" aria-description="バフ・デバフを確認">
 <span class="intent">${intent}</span>${hero&&game.key==='chain'?throwFX.gates(game.volley,game.fullAwakening):''}
 ${hero&&(game.queen||game.queenForge)?queenUI.sprite(game):hero&&game.concert?concertUI.sprite(game):hero&&game.koga?kogaUI.sprite(game):hero&&game.steam?steamUI.sprite():hero&&game.elias?eliasUI.sprite(game):hero&&game.jeff?jeffUI.sprite(game):hero&&game.rime?rimeSprite(game):hero&&game.alcor?alcorSprite(game):hero&&game.duet?duetUI.sprite(game.duet):`<div class="sprite${hero&&game.beast?' beast':''}" style="${hero?portrait(game.key):duel?gaiusArt(e,duel):foeArt(stage,e.device,e.fellOn!=null,e,false,step)}">${e?.labRole?mutationUI.overlay(game,e):e?.airRole?broadcastUI.overlay(game,e):e?.railRole?railwayUI.bossLamp(e):''}${e?.mirror?'<i class="zenReflection" style="'+portrait(e.mirror.key)+'"></i>':''}${e?.device&&game.foe.judge?mechanicalWings(e):''}${e&&game.key==="eye"?seals.lines(game,e):""}${e&&game.rime?rimeBlades(rimeKit.overhead(game,e)):''}</div>`}
 ${hero&&game.key==='ice'?game.reserve.map(iceFX.spear).join(''):''}<div class="plate"><div>${unitName(e)}<strong>${hp} / ${max}</strong></div>
 ${healthBar(hp,max,block,marks)}${e?.labRole?mutationUI.meter(game,e):''}${!hero&&game.queen?queenUI.mark(game,e):''}${posture}${e?.epoch&&e.epoch<3?'<div class="creationMeter" style="--level:'+e.creation+'%">創造 '+e.creation+' / 100</div>':''}${e?.infinityForm===4?heartMeter(e):''}${e?.infinityForm===3&&e.spectral?stabilityMeter(e):''}${e&&game.foe.song?songMeter(e,game.foe.song):''}
 ${e?.hp&&e.designatedTurn===game.turn?`<div class="a10Meter" data-status="創造指定" data-title="創造指定" data-hint="今ターン中に破壊すると、世界の設計図が1枚減る。"><b>創造指定</b></div>`:''}
 ${a10?.guard?`<div class="a10Meter deepGuard" data-status="深海の守護" data-title="深海の守護　${a10.guard}" data-hint="${a10.protection}"><b>深海の守護</b><span>${a10.guard}</span></div>`:''}
 ${a10?`<div class="a10Meter${a10.released?' released':''}" data-status="${a10.name}" data-title="A10　${a10.name}" data-hint="${a10.released?'解除済み':a10.effect+'\n'+a10.goal}"><b>${a10.name}</b><span>${a10.progress}</span></div>`:''}
 ${game.foe.dagon?(hero?tidalMeter(game):dagonMeter(game,e)):''}
 ${e&&game.foe.nautilus?nautilusMeter(game,e):''}
 ${e&&game.foe.drive&&!e.device?driveMeter(game,e):''}
 ${e&&game.foe.judge&&!e.device&&!e.fallen?`<div class="verdict" data-foe="44" style="--charge:${100*e.verdict/6}%">裁定 ${e.verdict} / 6${e.verdict===6?' ・ 天罰執行':''}</div>`:''}
 ${hero&&game.foe.nereis?breathMeter(game):''}
 ${hero&&game.alcor?alcorGauge(game):''}
 ${duet?'':status}</div>${duet?duetUI.gauge(game)+status:''}</button>
 ${duet?btn('passive',duetUI.meter(game),'duetStatus'):''}`;
}
function stabilityMeter(e){
 const bars=Array.from({length:e.stabilityMax},(_,i)=>i<e.stability?'<i></i>':'<i class="spent"></i>').join('');
 return '<div class="stability" data-foe="52">位相安定度　'+e.stability+' / '+e.stabilityMax+'<span>'+bars+'</span></div>';
}
function genesisDetails(g){
 return g.enemies.slice(1).map(d=>{
   const recovery=Math.ceil(4*d.hp/d.max);
   return '<p>'+d.name+'　'+(d.hp?g.genesisLabel(d)+' ／ 撃破で'+g.genesisFeedback(d):'停止中')+
     (d.nucleus?'':'<br>'+d.clock+'ターン後に'+d.next+'へ換装'+(d.hp?' ・ 本体の回復量 '+10*recovery+'、筋力＋'+Math.max(0,recovery-2):''))+'</p>';
 }).join('');
}
function heartMeter(e){
 const hp=e.heartOpen?e.hp:e.heartHP;
 const label=e.heartOpen?'再起動まで'+e.heartTurns+'T　HP '+game.rebootStats(e).hp:'心臓　'+hp+' / '+e.heartMax;
 return '<div class="heartMeter" data-foe="52" style="--pulse:'+100*hp/e.heartMax+'%">'+label+'</div>';
}
function bossCounters(g){
 const core=g.enemies[0];
 if(g.foe.genesis&&core.epoch===3)return core.doomClock==null?'創世崩壊':'終末カウント '+core.doomClock;
 if(g.foe.infinity)return '第'+core.infinityForm+'形態 / 4'+(core.infinityForm===3?'　超越の記憶 '+core.phaseMemory+'/5':'');
 if(g.foe.eden)return '侵食 '+g.erosion+'/6　斜陽 '+g.sunsetCount()+'枚（手札 '+g.sunsetCount(g.hand)+'枚）';
 return '';
}
function battleSupply(g,showChord){
 const energy='<div class="energy" data-term="エネルギー">'+icon('bolt')+g.energy+'<small> / 3</small></div>';
 return showChord?'<div class="lcSupply">'+energy+concertUI.chordButton(g)+'</div>':energy;
}
function battle(skipDeal=false,inlineChoice=null){
 sectorSkin(game);
 const g=game, c=cards[g.hand[selected]],old=handFX.capture();
 const resuming=skipDeal&&!old.stage&&!!main.querySelector('.title');
 const formation=(g.stage==='railE4'||g.stage==='railE6'||g.foe.genesis||g.foe.infinity||g.foe.justice||g.foe.maria||g.foe.drive||g.foe.command||g.foe.poles||g.foe.wings||g.foe.brood)&&g.enemies.length===3?[g.enemies[1],g.enemies[0],g.enemies[2]]:g.enemies;
 const focus=g.enemies[g.target]?.stage??g.stage, spec=encounters[focus];
 const instructions=g.first?'<span class="pointerOnly">単体は敵へ・全体は敵エリアへ・自分用は上へ</span><span class="padOnly">カードを選択し、対象を確認して決定</span>':'';
 const relicOffset=main.querySelector('.relicRail')?.scrollLeft||0;
 const breath=main.querySelector('#unit-1 .sprite')?.getAnimations().find(a=>a.animationName==='breathe')?.currentTime;
 const previousLines=g.key==="eye"&&seals.captureLines();
 const choice=inlineChoice||handChoice(g,c);
 const preview=choice?.faces;
 const elPick=g.elias&&eliasUI.picking(g);
 const canSwitchPile=g.elias||g.steam;
 const pileHand=canSwitchPile&&!choice&&selected<0&&eliasUI.showing(g)?eliasUI.discardHand(g):null;
 const handSize=pileHand?.length??preview?.length??g.hand.length;
 const count=handSize+g.reserve.length;
 const compact=g.key==='ice'&&count>10&&g.reserve.length>0;
 const splitRack=g.yato&&g.reserve.length>0&&count>=7;
 const artZoom=Math.max(.71,Math.min(.92,1.33-count*.066));
 const stacked=compact||splitRack?handSize:count;
 const available=splitRack?76-(artZoom*11.7+.24)*g.reserve.length:compact?77-6.7*g.reserve.length:77;
 const oldSpears=main.querySelectorAll('#unit-1 .iceSpear');

 let prompt='';
 if(choice){
   const subject=c?.needsObject?'物体':'手札';
   prompt='<b>'+(choice.name||c?.name||'運命の輪')+'</b> '+(choice.prompt||handLabels(choice.kind)[0]+subject+'を選択')+' <span class="choiceCount" aria-live="polite"></span>'+
     (c||inlineChoice?btn('cancel','取消<span class="pointerOnly"> Esc</span>','plain'):'');
 }else if(c){
   const pointer=c.returnFrom==='reserve'?'破壊する氷弾を上へドラッグ':c.returnFrom==='discard'?'捨て札から山札へドラッグ':c.returnFrom?'戻す手札を上にドラッグ':'';
   const pad=c.returnFrom==='reserve'?'破壊する氷弾を選択':c.returnFrom==='discard'?'山札に戻す捨て札を選択':c.returnFrom?'戻す手札を選択':'';
   prompt='<b>'+c.name+'</b> <span class="pointerOnly">'+pointer+'</span><span class="padOnly">'+pad+'</span>'+btn('cancel','取消<span class="pointerOnly"> Esc</span>','plain');
 }
 const incident=g.zen||g.sea||g.city;
 const arena=incident?.fighting&&battleArt.cityStage(g);
 main.innerHTML=`<section class="battle"${g.foe.mutation?' data-mutation="'+g.stage+'"':''}${g.foe.broadcast?' data-broadcast="'+g.stage+'"':''}${g.foe.rail?' data-rail="'+g.stage+'" data-signal="'+railKit.signal(g)+'"':''}${g.bj?' data-bet="'+(g.bj.round?'active':g.bj.turn.spent?'done':'ready')+'"':''}${g.queenForge?' data-forge="true" data-build="'+queenForgeUI.build(g)+'" data-broken="'+(queenForgeKit.broken(g.queenForge)||'')+'"':''}${g.lineup?' data-lineup="'+g.lineup+'"':''}${arena?' data-incident-stage="'+incident.n+'"'+(g.city?' data-city-stage="'+g.city.n+'"':''):''} data-pillars="${g.pillars?.length||0}" data-hero="${g.key}"${g.koga?.rage?' data-rage="true"':''} data-ready="${g.reserve.includes('eclipse')}" data-special="${g.key==='eye'?g.reserve[0]||'':''}" style="--accent:${g.hero.color}${arena?(g.city?';--art-city:':';--world:')+battleArt.scene(arena,'../'):''}">
 ${arena?incidentFX.stage(g):''}
 ${spec.eden?'<div aria-hidden="true" class="edenSky" data-cycle="'+Math.min(5,g.enemies[0].sunCycle)+'"></div>':''}
 <header>${ascentBadge(g)}${btn('foe:'+focus,icon('elite')+'敵情報'+(g.lineup?' '+g.lineup:''))}<span class="location">${g.sector?sectorName(g)+"　":""}地点 ${g.floor} / ${g.floorCount}　 ${g.node?.ambush?'イベント遭遇戦':routeTypes[g.foe.kind][0]}　${g.foe.rail||g.foe.broadcast||g.foe.mutation?g.foe.name:g.lineup?formationUI.heading(g):(g.city?.fighting&&g.city.n===11?'地下闘技場':g.foe.place)}</span>
 <span class="line"></span>${journey.badges(g)}<strong class="turnNumber">TURN　${g.turn}</strong>
 ${btn('peek',icon('map')+'マップ')}${btn('deck',icon('deck')+'デッキ '+g.deck.length)}${toolbar()}</header>
 ${g.relics.length?'<div class="relicRail" role="group" aria-label="所持している異常物品">'+g.relics.map(id=>'<button data-view-relic aria-haspopup="dialog">'+relicIcon(id)+'</button>').join('')+'</div>':''}
 ${seaUI.hud(g)}${zenUI.hud(g)}${g.foe.mutation?mutationUI.banner(g):g.foe.broadcast?broadcastUI.banner(g):g.foe.rail?railwayUI.banner(g):''}
 <div class="field">${fighter()}${info(g)}${g.koga?kogaUI.forecast():""}<div class="enemies" data-group="${!!g.foe.rail||g.enemies[0].stage!=null||!!g.foe.genesis||!!g.foe.infinity||!!g.foe.justice||!!g.foe.eden||!!g.foe.maria||!!g.foe.drive||!!g.foe.command||!!g.foe.poles||!!g.foe.judge||!!g.foe.summons||!!g.foe.wings||!!g.foe.brood||g.stage===10}" data-count="${g.enemies.filter(x=>x.hp||x.infinityRevive).length}">${formation.map(fighter).join('')}</div></div>
 <div class="controls">${battleSupply(g,g.concert&&!prompt)}
 <div class="prompt">${(elPick?eliasUI.panel(g):prompt)||(g.bj?sumireUI.controls(g):'')||(g.queen?queenUI.controls(g):'')||(g.concert?concertUI.gauge(g):'')||(g.koga?kogaUI.gauge(g):"")||(g.steam?steamUI.panel(g):"")||(g.elias?eliasUI.panel(g):"")||(g.violette?violetteUI.panel(g.violette):"")||jeffUI.bar(g)||'<span>'+(bossCounters(g)||instructions)+'</span>'}</div>
 ${elPick?btn('elConfirm','強化確定','primary',eliasUI.canConfirm()?'':'disabled'):g.bj&&(g.bj.round||g.bj.pending)?'':btn('end',choice?'決定':'ターン終了 '+icon('arrow'),'primary','data-turn="'+g.turn+'"')}</div>
 <div class="rack">${btn('draw',icon('deck')+'<br>'+terms('山札')+' '+g.draw.length,'pile')}
 <div class="hand${splitRack?' yaSplitRack':''}${pileHand?' elDiscardHand':''}${selected>=0?' picking':''}${compact?' compactIce':''}" style="--art-zoom:${artZoom};--gap:${Math.min(.75,(available-stacked*11.7)/Math.max(1,stacked-1))}cqw">
 ${pileHand?(pileHand.join('')||'<span class="elEmpty">今使える捨て札はありません</span>'):renderChoiceHand(g,choice)}${g.key==='eye'||g.duet||g.yato?g.reserve.map((id,i)=>tile(id,'held:'+i,'ultimate '+id,g.heldCard(i))).reverse().join(''):g.reserve.map(iceFX.card).join('')}</div>
 <div>${canSwitchPile?'<p class="elRevive">'+terms('蘇生',g.key)+'は残り'+(g.steam?g.steam.channel:g.elias.rev)+'回</p>':''}${btn('discard',icon('deck')+(elPick?'戻る':pileHand?'手札 '+g.hand.length:terms('捨て札',canSwitchPile?g.key:undefined)+' '+g.discard.length),'pile'+(pileHand?' elBack':''))}${btn('gone',terms('廃棄')+' '+g.gone.length,'pile')}</div></div>${jeffUI.choices(g)}${violetteUI.pending(g)}${g.queen?queenUI.pending(g):''}</section>${g.eventPick?sectorEventUI.pick(g):g.labPending?mutationUI.trial(g):g.guidePending?journey.guidePanel(g):''}`;
 if(g.eventPick||g.labPending||g.guidePending){
   main.querySelector('.battle').inert=true;
   main.querySelector('.sectorPick button,.labOption,.guidePanel button')?.focus({preventScroll:true});
 }
 const hand=main.querySelector('.hand');
 if(g.rime)rimeStyle.rest(main.querySelector('.hero .riFighter'));
 if(g.yatoTrial){
   const suggested=main.querySelector('.ytHint')?.dataset.suggest;
   if(suggested)hand.querySelector('[data-do="'+suggested+'"]')?.classList.add('ytSuggested');
 }
 if(g.steam&&!choice&&selected<0)steamUI.bindPreview(hand,g);
 if(g.koga&&!choice)kogaUI.bind(hand,g);
 if(g.duet&&!choice)duetUI.bind(hand);
 const deck=main.querySelector('[data-do=draw]'),top=g.prepared.at(-1);
 if(top)deck.insertAdjacentHTML('afterbegin','<span class="forecast">'+cardThumbnail(cards[top],'forecastThumb')+cards[top].name+'</span>');
 if(c?.returnFrom==='discard'){
   const panel=document.createElement('aside');
   panel.className='rewind';
   panel.innerHTML='<button class="rewindLeft">‹</button><div>'+g.recoverableSlots().map(i=>tile(g.discard[i],'return:'+i)).reverse().join('')+'</div><button class="rewindRight">›</button>';
   hand.after(panel);
   const row=panel.querySelector('div');
   for(const sign of [-1,1])panel.querySelector(sign<0?'.rewindLeft':'.rewindRight').onclick=()=>row.scrollBy({left:sign*row.clientWidth*.85,behavior:'smooth'});
   hand.style.visibility='hidden';
   deck.classList.add('returnZone');
 }
 for(const [selector,limit] of [['.card:not(.iceCard,.ultimate,.jfWeaponCard)',10],['.iceCard',5],['.jfWeaponCard',0]]){
   const group=hand.querySelectorAll(selector);
   group.forEach((el,i)=>{
     const x=group.length>1?2*i/(group.length-1)-1:0;
     el.style.setProperty('--tilt',x*Math.min(limit,(group.length-1)*2.4)+'deg');
     el.style.setProperty('--lift',(limit ? .95*x*x-.85 : 0)+'cqw');
     if(c&&c.returnFrom!=='reserve'&&el.matches('.iceCard'))el.disabled=true;
   });
 }
 if(c?.returnFrom)main.querySelector('[data-do=end]').disabled=true;
 if(!(g.steam&&g.discard.some((_,i)=>steamKit.option(g,i)))&&!pileHand&&!g.wheelPending&&!c&&!hand.querySelector('.card:enabled:not(.needsEnergy,.qfUnavailable)'))main.querySelector('[data-do=end]')?.classList.add('readyEnd');
 // Portrait sprite sizes depend on the number of rows in the hand.
 if(g.vials)vialUI.attach(g);
 if((g.queenForge||g.queen||g.yato||g.concert)&&typeof battlePaint!=='undefined')battlePaint.setup(hand.closest('.battle'),g.key);
 phoneBattle.layout();
 const rail=main.querySelector('.relicRail');
 if(rail){
   if(relicOffset)rail.scrollLeft=relicOffset;
   rail.onwheel=e=>{
     if(e.ctrlKey||e.shiftKey||e.deltaX||!e.deltaY||rail.scrollWidth<=rail.clientWidth)return;
     e.preventDefault();
     const unit=e.deltaMode===1?rail.clientHeight:e.deltaMode===2?rail.clientWidth:1;
     rail.scrollLeft+=e.deltaY*unit;
   };
 }
 if(breath!=null)for(const a of main.querySelector('#unit-1 .sprite').getAnimations())if(a.animationName==='breathe')a.currentTime=breath;
 if(g.key==='ice')iceFX.sync(oldSpears);
 if(g.coop)window.online?.formation?.();
 healthFX.mount(old.stage,g);
 finalBossFX.reveal(g,old.stage,resuming);
 sectorBossFX.reveal(g,old.stage,resuming);
 if(previousLines){
   seals.guide(g,previousLines);
   seals.revealLines(previousLines);
   seals.highlightCuts(g,hand);
 }
 handFX.deal(old,g,skipDeal||!!preview||!!pileHand);
 if(g.concert?.live&&!choice)concertUI.lightUp(old.stage);
 if(choice)bindHandChoice(hand,g,choice);
 else if(g.concert&&selected<0&&concertUI.arranging(g))handSelection=concertUI.bindScore(hand,g,handSelection);
 else handSelection=null;
 vialUI.syncRack();
 if(g.violette)violetteUI.bindRanks(g);
 if(g.bj)sumireUI.mount(g);
 if(g.coop&&window.online?.duo)partyBattleControls(g);
 if(motion&&g.alcor&&!skipDeal){
   const from=old.stage?.querySelector('.alNeedle')?.style.transform;
   const needle=main.querySelector('.alNeedle');
   if(from&&needle&&from!==needle.style.transform&&!(old.stage.querySelector('.alGauge.fire')&&!g.alcor.fire))
     needle.animate([{transform:from},{transform:needle.style.transform}],{duration:370/effectSpeed(),easing:'cubic-bezier(.2,.85,.3,1.08)'});
 }
}
function rewardCard(id){
 const c=cards[id];
 const action=c.flip?'yaOffer':c.pair?'alOffer':'choose';
 return (game.phase==='aliceCards'?prizeTile:tile)(id,action+':'+id);
}
function aliceGifts(g){
 if(g.phase==='alice')battleArt.load('awakening/gifts.webp','high');
 const deck=btn('deck',icon('deck')+'初期デッキ');
 if(g.phase==='aliceCards'){
   main.innerHTML=`<section class="summary aliceCards"><small>アリスの贈り物</small>
    <h2>${cards[g.offers[0]].shared?'共通レアカード':g.hero.name+'のカード'}を1枚選択</h2>
    <div class="offers">${g.offers.map(rewardCard).join('')}</div>
    <nav>${deck}${g.concertRules==='live'?btn('lcHelp','応援一覧'):''}${g.key==='queen'?queenUI.offerButton(g):''}${btn('offerUpgrades','強化後')}${btn('skip','受け取らずに進む')}</nav></section>`;
   return;
 }
 const gifts={
   cards:[0,'カード報酬',g.hero.name+'のカード3枚から1枚を選ぶ'],
   shared:[1,'共通カード（レア）','全員が使えるカード3枚から1枚を選ぶ'],
   relic:[2,rarityName(g.giftRelic)+'「'+g.giftRelicName+'」',relics[g.giftRelic]?.desc],
   upgrade:[3,'初期デッキ強化','ランダムに選ばれた2枚を強化する'],
   gold:[4,'旅の路銀','所持金 ＋100 G'],
   health:[5,'命の祝福','最大HP・現在HP ＋10']
 };
 main.innerHTML=`<section class="opening aliceGifts">
   <div class="aliceDialogue"><strong>アリス</strong>「旅のお供に、ひとつだけお選びください」
   <div class="giftRow giftChoices">${g.gifts.map(kind=>{
     const [tileIndex,title,text]=gifts[kind];
     return btn('gift:'+kind,journey.choiceArt('gifts',tileIndex)+'<b>'+title+'</b><span>'+text+'</span><strong>受け取る</strong>','giftItem');
   }).join('')}</div></div>${deck}</section>`;
}
function showAliceUpgrades(g){
 let ids=g.giftUpgrades;
 // A co-op host running the previous rules sends only the updated deck.
 if(!ids&&g.coop)ids=g.deck.filter((id,i)=>cards[g.hero.initial[i]]?.upgrade===id);
 if(!ids?.length)return;
 modal('アリスがカードを'+ids.length+'枚強化しました',
   '<div class="purchase aliceUpgrades">'+ids.map(id=>deckActionTile(id,'',cards[id])).join('')+
   '<nav>'+btn('close','マップへ進む','primary')+'</nav></div>');
}
function sectorSkin(g){
 const s=g.sector||1;
 if(main.dataset.sector!==String(s))main.dataset.sector=s;
 main.classList.toggle('invertedTide',!!(g.phase==='battle'&&g.foe?.dagon&&g.enemies[0].inverted));
 if(s===1)delete main.dataset.arrived;
 if(s>1&&main.dataset.tide!==String(g.tide??0)){
   main.dataset.tide=g.tide??0;
 }
}
let victoryUnlockAt=0;
function render(skipDeal=false,jeffDelay=0,afterPaint){
 return changeRoom(game.phase,()=>paintRoom(skipDeal,jeffDelay,afterPaint));
}
let leavingRoom=null,enteringRoom=null;
function changeRoom(next,paint){
 const root=main.firstElementChild;
 // A direct hand/target refresh can replace the battle outside render().
 const from=root?.matches('.battle')?'battle':root?.dataset.roomPhase;
 // A queued end-turn belongs to the departing battle, even during the fade.
 if(from==='battle'&&next!=='battle')pendingEnd=null;
 if(leavingRoom){
   if(leavingRoom.next!==next){
     leavingRoom.next=next;
     leavingRoom.paint=paint;
   }
   return 0;
 }
 if(!from||from===next||!motion||busy||document.hidden||!main.animate||
    matchMedia('(prefers-reduced-motion: reduce)').matches)return paint();
 // These scenes carry the previous room into their own full-screen transition.
 if((from==='kuon'&&game.awake)||(next==='event'&&incidentFX.hasIntro(game,root)))return paint();

 const speed=effectSpeed(),duration=140/speed;
 const opacity=enteringRoom?Number(getComputedStyle(main).opacity):1;
 enteringRoom?.cancel();
 enteringRoom=null;
 const out=main.animate([{opacity},{opacity:0}],{duration,easing:'ease-in',fill:'forwards'});
 const transition=leavingRoom={next,paint};
 busy=main.inert=true;
 function swap(){
   if(leavingRoom!==transition)return;
   clearTimeout(timer);
   out.onfinish=out.oncancel=null;
   out.cancel();
   leavingRoom=null;
   busy=main.inert=false;
   transition.paint();
   if(document.hidden||!motion)return;
   const fade=enteringRoom=main.animate([{opacity:0},{opacity:1}],{duration:200/speed,easing:'ease-out'});
   fade.onfinish=fade.oncancel=()=>{if(enteringRoom===fade)enteringRoom=null};
 }
 // Backgrounding the tab can suspend animation callbacks.
 const timer=setTimeout(swap,duration+250);
 out.onfinish=out.oncancel=swap;
 return 0;
}
function paintRoom(skipDeal,jeffDelay,afterPaint){
 let rite=0;
 const previousRoom=main.firstElementChild;
 const opening=!!main.querySelector('.jfDuel');
 // Jeff's party goes straight to the rematch prompt after Kuon's choice.
 const awakening=main.querySelector(':scope > .encounter.kuon');
 const count=main.querySelector('.battle')?.dataset.pillars;
 const wasMega=!!main.querySelector('.jfBar.mega');
 renderRoom(skipDeal);
 if(main.firstElementChild)main.firstElementChild.dataset.roomPhase=game.phase;
 if(game?.phase==='battle'&&game.concert)concertUI.sync(game);
 if(game.phase==='map'&&previousRoom?.matches('.aliceGifts'))showAliceUpgrades(game);
 if(typeof incidentFX!=='undefined')incidentFX.render(game,previousRoom,main.firstElementChild);
 if(awakening&&game.awake)journey.cut(game,awakening);
 if(game?.phase==='battle'){
   // Steam burials also occur in event fights and the second boss battle.
   if(game.steam&&!skipDeal&&game.turn===1&&!previousRoom?.matches('.battle')){
     combat.opening([{root:main.querySelector('#unit-1'),actor:game}]);
   }
   if(game.foe.rematch){
     const battle=main.querySelector('.battle');
     battle.dataset.kuon=game.enemies[0].form;
     battle.style.setProperty('--kuon-sky',battleArt.scene('jeff/battlement.png','../'));
   }
   if(opening&&game.foe.rematch&&(!game.coop||game.jeff)){
     const seat=game.key==='jeff'?'#unit-1':'[data-seat="'+window.online?.seats?.findIndex(p=>p.key==='jeff')+'"]';
     jeffUI.clash(main.querySelector(seat));
   }
   if(game.jeff&&count!=null){
     const full=+count<12&&game.pillars.length===12,transform=game.jeff.mega&&!wasMega;
     if(full||transform)rite=jeffStyle.ceremony(game,full,transform,jeffDelay);
   }
 }
 if(game?.vials&&game.phase!=='battle')vialUI.attach(game);
 afterPaint?.();
 return rite;
}
function renderRoom(skipDeal=false){
 if(game.coop&&game.phase!=='battle')document.body.classList.remove('partyBattle');
 if(game.bj&&game.phase!=='battle')sumireUI.reset();
 battleArt.upcoming(game);
 sectorSkin(game);
 gameAudio.scene(game);
 selected=-1;
 const g=game;
 if(g.queenJourney)queenForgeUI.saveJourney(g);
 if(g.queenTrial){
   queenForgeUI.checkpoint(g);
   if(g.phase!=='battle')return queenForgeUI.summary(g);
 }
 if(g.phase==='betweenBosses'){
   main.innerHTML='<section class="bossPass"><article><small>A10　／　第3層　・　最終決戦 2 / 2</small><h1>'+
     encounters[g.secondBoss].name+'</h1><p>第1戦を突破。追加回復・報酬なしで次の戦闘へ進みます。</p><p>HP '+g.hp+' / '+g.max+
     '　薬瓶 '+g.vials.slots.filter(Boolean).length+' / '+g.vials.slots.length+'</p>'+btn('nextBoss','第2戦へ','primary')+'</article></section>';
   return;
 }
 if(['rematch','duelWon'].includes(g.phase))return jeffUI.duel(g);
 if(g.phase==='battle'){
   battle(skipDeal===true);
   return;
 }
 document.querySelector('.eyeGuide')?.remove();
 if(g.phase==='alice'){
   // A teammate's update must not rewind the local dialogue or gift selection.
   if(!main.querySelector('.opening'))opening();
   return;
 }
 if(g.phase==='subaru'||g.phase==='berkano'||g.phase==='itome'||g.phase==='amane'||g.phase==='kuze'||g.phase==='kuon')return journey.encounter(g);
 if(g.phase==='aliceCards')return aliceGifts(g);
 if(['map','rest','event','shop'].includes(g.phase))return cityRoom(g);
 const fromBattle=!!main.querySelector('.battle');
 const playResult=fromBattle&&motion;
 const reward=g.phase==='reward', win=g.phase==='won';
 if((reward||win)&&fromBattle)victoryUnlockAt=performance.now()+300;
 // Lab and party runs do not enter the solo archive.
 if((g.lab||g.coop||g.queenJourney)&&(win||g.phase==='lost')){
   const key=aliceKey(g);
   journal.write(key,{...journal.read(key,{}),finished:g.phase});
 }
 if(reward&&g.vials)return vialUI.rewards(g,victoryUnlockAt);
 const metrics={rime:['bestChain','reversals'],steam:['bestChain','miraAttacks'],sumire:['blackjacks','bestStreak'],queen:['maxSin','verdicts'],concert:['highNote','beats'],koga:['commands','combos'],yato:['opened','arts'],elias:['miraAttacks','revives'],violette:['suits','poker'],jeff:['forged','bolts'],alcor:['switches','infernos'],kanade:['switches','finales'],chain:['objects','chains'],blood:['blood','healing'],ice:['shots','shatters'],eye:['lineCuts','counters']};
 if(g.queenRules==='forge')metrics.queen=['maxForge','swords'];
 const results=[((g.sector||1)-1)*g.floorCount+g.floor,g.stats.turns,g.stats.damage,...metrics[g.key].map(k=>g.stats[k])];
 main.innerHTML=`<section class="summary ${reward&&g.drop?'withDrop':''}"><small>${sectorName(g)}　地点 ${g.floor} / ${g.floorCount}　／　${g.formationInfo?.title||g.foe.name}</small>
 <h2>${reward?(g.foe.kind==='boss'?sectorName(g)+' 突破':g.elite?'強敵撃破':'戦闘勝利'):win?'封鎖都市 突破':'戦闘敗北'}</h2>
 ${reward?`<p>${g.railPayout?g.railPayout+'　':''}${g.heal?'HP +'+g.heal+'　':''}（${g.hp} / ${g.max}）　<span class="gold">＋${g.earn} G</span>　｜　${g.foe.kind==='boss'?'レアカードを選択 ／ スキップ可':'デッキに加えるカードを 1 枚選択'}</p>
 ${g.drop?'<div class="relicRow drop">'+relicInfo(g.drop,'異常物品を獲得済み')+'</div>':''}
 <div class="offers">${g.offers.map(rewardCard).join('')}</div>`:
 `<p>${g.hero.name}　／　${g.victories} 勝（強敵 ${g.elites}）　／　${g.gold} G${g.unlockedAscent?'　<b class="gold">A'+g.unlockedAscent+' 解放</b>':''}</p><div class="stats">${['到達地点','戦闘ターン数','累計ダメージ',...g.hero.labels].map((s,i)=>'<div>'+s+'<b>'+results[i]+'</b></div>').join('')}</div>`}
 <nav>${btn('peek',icon('map')+'マップ')}${btn('deck',icon('deck')+(reward?'デッキ確認':'最終デッキ'))}${relicButton()}
 ${reward&&g.concertRules==='live'?btn('lcHelp','シオンの応援'):''}${reward?(g.key==='queen'?queenUI.offerButton(g):'')+btn('offerUpgrades','強化後')+btn('skip','スキップ '+icon('arrow')):g.queenJourney?btn('home','タイトル')+btn('qfJourney','鍛造の冒険へ '+icon('arrow'),'primary'):btn('home','タイトル')+btn('records','戦績')+btn('start','キャラクター選択')+btn('hero:'+g.key,'再挑戦 '+icon('arrow'),'primary')}</nav></section>`;
 if(!g.queenJourney&&finale.cleared(g))finale.result(main.querySelector('.summary'),g,playResult,effectSpeed());
 if(g.phase==='lost'){
   defeatFX.result(main.querySelector('.summary'),g);
   if(playResult)defeatFX.play(g,effectSpeed());
 }
 // Keep the original deadline across party updates, independent of animation speed.
 const remaining=victoryUnlockAt-performance.now();
 if((reward||win)&&remaining>0){
   const summary=main.querySelector('.summary');
   summary.inert=true;
   setTimeout(()=>{summary.inert=false},remaining);
 }
}
function modal(name,html,pickSource){
 dialog.innerHTML='<nav><h3>'+name+'</h3>'+btn('close',icon('close'),'tool','aria-label="閉じる"')+'</nav>'+html;
 if(!dialog.open)dialog.showModal();
 if(pickSource==='hand'||dialog.hasAttribute('data-hand-pick')){
   dialog.toggleAttribute('data-hand-pick',pickSource==='hand');
   vialUI.syncRack();
 }
 dialog.scrollTop=0;
}
dialog.addEventListener('close',()=>{
 if(!dialog.open&&dialog.hasAttribute('data-hand-pick')){
   dialog.removeAttribute('data-hand-pick');
   vialUI.syncRack();
 }
});
function settings(){
 const slider=(id,name,value)=>'<label class="volumeRow">'+name+'<input type="range" min="0" max="100" data-volume="'+id+'" value="'+value+'"><output>'+value+'%</output></label>';
 modal('設定','<nav>'+btn('records','記録')+btn('sound','サウンド　'+(sound?'ON':'OFF'),'','aria-pressed="'+sound+'"')+btn('motion','演出　'+(motion?(fastMotion?'高速':'通常'):'OFF'))+'</nav>'+
   slider('bgm','BGM音量',gameAudio.bgm)+slider('se','SE音量',gameAudio.se)+
   '<nav>'+btn('padHelp','コントローラー操作','plain')+btn('padConfig','キーコンフィグ')+
   (game?.queenJourney?btn('qfJourney','中断して鍛造の冒険へ','plain'):game?btn('quit','ランを中断してタイトルへ','plain'):'')+'</nav><div data-pad-status role="status"></div>');
}
dialog.addEventListener('input',({target})=>{
 if(!target.dataset.volume)return;
 gameAudio.volume(target.dataset.volume,target.valueAsNumber);
 target.nextElementSibling.value=target.value+'%';
});
dialog.addEventListener('change',({target})=>{
 if(!target.dataset.volume)return;
 if(target.dataset.volume==='se')gameAudio.play('confirm');
 if(!game?.coop)window.online?.sync();
});
function help(){
 modal('遊び方',terms(`<article>
 ${game?.key==='rime'?'<h4>氷閃剣と極光反転</h4><p>《氷閃剣》《極光反転》《空を埋める剣群》《満天の極光》は氷閃剣属性です。何段当たっても使用数は1枚分。条件を満たし、今使える札は水色に光ります。</p><p>生成した氷閃剣の最後の1枚が極光反転に変わります。戦闘開始後に《大剣氷装》で2枚作り、氷閃剣を1回使うと、残った極光反転は2回攻撃して基本4ブロック。《始動斬》で1枚だけ作ればすぐに反転します。ターン終了時、通常の氷閃剣は廃棄され、極光反転は保留されます。</p><h4>毎ターン最初の極光反転</h4><p>'+rimeTerms.反転回数+'</p><p>'+rimeReversalExample+'</p><h4>反転解除</h4><p>連撃数が1以上のときに手札に氷閃剣を追加して極光反転を氷閃剣に戻すと、反転解除が発動します。自動生成でも発動します。《始動斬》で1枚だけ作った直後は連撃数が0なので、剣を追加しても効果は発動しません。</p><p>《刃先延長》はエネルギーを消費せず、残量に応じて剣を生成。《再結晶》は反転解除のたびに極光反転の最終段とブロックを強化します。敵を変えても極光反転を保留しても、連撃数と強化は続きます。</p><p>《受け太刀》と《先駆け》の効果はこのターンの次の極光反転に加算されます。使用した札はターン終了時に捨て札に入ります。</p><h4>氷閃剣の強化と落下</h4><p>《多層研磨》は重ねるほど強くなります。極光反転は最終段だけ、ほかの氷閃剣属性と落下は全段が強化されます。《地平を断つ》で氷閃剣属性の4種が全体攻撃になります。</p><p>頭上の氷閃剣は、攻撃が1ヒットするたびにその敵に1本落下します。落下で別の剣は落ちません。《崩れる天蓋》は残りもすべて落とします。《天に掲げる》で移動させても生成数と連撃数は増えません。</p><p>《霜痕》は多段攻撃や落下が重なっても敵1体につき1回。凍結が増えるたび《逆さの星座》で次の剣を設置できます。</p><h4>一閃と自己凍結</h4><p>《極光薙ぎ》は自分の凍結分の筋力を得ます。《満天の極光》は残りのエネルギーXをすべて支払い、上限を超えて自己凍結＋10。その値にXを加えた威力で、この戦闘の極光反転の回数だけ攻撃します。自己凍結は攻撃後に元の値に戻ります。たとえば自己凍結7なら攻撃中は17、攻撃後は7です。反転0回では攻撃せず、通常の上限まで自己凍結が残ります。</p><p>自己凍結は敵から受けるダメージを増やします。《軌道修正》《緩衝姿勢》《受け太刀》《二層の胸甲》《重心移動》《引き絞る光》は、使用時の自己凍結1につきブロック＋4。《受け太刀》は次の極光反転に、《二層の胸甲》は今回と次のターンに加算します。</p>':''}
 ${game?.key==='steam'?'<h4>蘇生と再利用</h4><p>金色に光るカードを手札から使うか蘇生すると、捨て札の再利用が続きます。「捨て札」が金色に光ったら、蘇生で連鎖できる合図です。緑はフラッシュバックの合図です。</p><p>蘇生は捨て札の青枠から1枚を選び、手札と同じ効果を使います。毎ターン1回、0コストです。</p>'+steamUI.legend()+'<p>再利用は、印の条件を満たした捨て札の矢印の効果が自動で発動する仕組みです。たとえば《継ぎ布》は手札と蘇生で6ブロック。捨て札にあるときに弱体を付与すると、再利用で4ブロックを得ます。どちらでも青い盾の《返し針》につながります。</p>':''}
 <p>点線の付いた用語にマウスを合わせるか、スマホやタブレットで用語をタップすると、効果や発動条件を確認できます。手札の文字が小さいときは、カードの絵をタップして拡大してから用語をタップしてください。説明欄か同じ用語をタップすると閉じます。</p>
 <h4>ポーション</h4>画面上部のポーションをタップ（PCではクリック）すると、効果を確認できます。使用するときは説明画面のボタンを押すか、瓶を対象までドラッグしてください。報酬や入手時の一覧では、瓶や名前を押すと説明が開き、「受け取る」で所持枠に入ります。
 <h4>コントローラー</h4>ボタンを一度押すと水色の枠と操作案内が表示されます。十字キーか左スティックで選び、通常の札は対象を確認してもう一度決定します。モードを選ぶ札は選択時に発動します。ターン終了は長押しです。「設定」の「コントローラー操作」で現在の配置を確認し、「キーコンフィグ」でボタンを変更できます。
 <h4>異常物品</h4>戦闘中のアイコンや「異常物品」の一覧にある項目をタップ（PCではクリック）すると、効果を確認できます。戦闘報酬では、アイコンや名前を押して効果を確認し、「受け取る」で入手します。各キャラクターは専用の初期レリックを1個持って冒険を開始します。ショップでは未所持の物品を購入できます。所持品は次のランには引き継がれません。
 <h4>全3面・各${game?.floorCount||15}地点を突破</h4>${game&&!game.compact?'':(game&&!game.longRoutes?'各面は12地点とボス戦。':'各面の15地点目がボスです。どのルートでも通常戦闘は3回以上、強敵戦は1回以上。休憩所はボス直前を含めて最大3回です。')+'7マス目の宝箱では異常物品を必ず1つ獲得します。イベントは初回安全。訪問ごとに次の戦闘確率が10ポイントずつ上がります（上限50％、面をまたいで継続）。<br>'}第2面では干潮→増水→満潮の順で水位が変化。第3面では支援装置を無視して本体を倒しても勝利。第1・2面のボス撃破で全回復し、限定異常物品と150 / 250 Gを獲得。レアカードはスキップ可能です。<br>光っている地点を選んで左から右へ進みます。通過した分岐には戻れません。強敵を倒すと75 Gと異常物品を獲得。通常戦闘は18 G。ショップではカード購入・削除ができます。共通カードのうち30種はショップ（アンコモン80G、レア140G）とイベント「残留思念」で入手できます。銀の栞・紙の城・金の鍵は冒険開始時のアリスの贈り物限定です。
 ${game?.onMutation||!game?'<h4>第3面　変異実験棟</h4>HPバーの印まで削ると、連撃や追撃を全て終えた後に敵が変異します。1回の行動で複数の印を越えると、途中の形態とその効果を飛ばします。トゲはブロックされた直接攻撃にも1発ずつ反応します。':''}
 ${game?.onBroadcast||!game?'<h4>第2面　残響放送局</h4>最後に使った対象カードを次のターンに1枚再放送します。コピーは通常のコストで使え、使わなければターン終了時に消えます。使用時は「受信中」の敵だけが効果の前に反応します。再放送のコピー、1戦闘1回、コピー禁止のカードは録音の対象外です。':''}
 ${game?.onRailway||!game?'<h4>第1面　暴走鉄道</h4>新しい冒険では封鎖市街地と暴走鉄道が半分ずつの確率で選ばれます。鉄道では毎戦闘、青 → 黄 → 赤を1ターンずつ繰り返します。黄信号では、今の攻撃と次の赤の合計を別々に表示します。信号を押すと、敵ごとの行動と条件を確認できます。':''}
 <h4>休憩所とカード強化</h4>休息・最大HP強化・カード強化のうち、1つを選択。強化はデッキ内の1枚につき1回まで。緑の「＋」が付いたカードはこのラン中ずっと強化されます。カード図鑑でも強化前後を確認できます。
 <h4>エンチャント</h4>${firstCity.enchantRule}同名のカードでも、別の1枚には個別に付与できます。左端中央のアイコンが目印です。カードを強化しても効果は残ります。
 <h4>戦闘の進め方</h4>毎ターン、エネルギー 3 と手札 5 枚で行動。単体は敵へ、全体は敵エリアへ、自分用は手札より上へドラッグして離すと発動します。範囲外で離すかEscで取消。
 ${game&&game.key!=='chain'?'<h4>'+game.hero.name+'　◆ 初期レリック　'+relics[game.starterRelic].name+'</h4>'+(guides[game.queenRules==='forge'?'queenForge':game.key]||game.hero.hint||'')+(game.queenRules==='forge'?'<nav>'+btn('qfHelp','鍛造・花弁・粉砕の詳しい使い方')+'</nav>':''):`
 <h4>初期レリック ❖ 周辺探索</h4>毎ターン、瓦礫を 1 枚追加。物体を敵へドラッグすると左上のコストで投擲します。自動車は投擲でも防壁でも使用後に瓦礫が 2 枚残ります。
 <h4>物体で身を守る</h4>「即席防壁」や「廃鉄錬成」を上にドラッグし、光った物体をもう一度上にドラッグ。即席防壁では物体を廃棄し、カードに記載された基本ブロックに、投擲の強化を含む攻撃力を加えた分のブロックを得ます。念動装甲があればさらに加算します。物体のコストは不要です。物体を選ぶ前なら右クリックか Esc で取り消せます。
 <h4>レアカードの使い方</h4>「瓦礫再利用」は廃棄した物体を最大 3 枚参照し、念動加速の補正を含めて単体にダメージを与えます。物体は廃棄札に残ります。「天鎖崩落（てんさほうらく）」は連射数の5倍の鎖槍を発射します。通常は最大25本、「鎖槍連射」の覚醒後は最大40本です。「鎖槍豪雨」は敵全体に連射数の2倍ずつ発射します。
 <h4>完全覚醒と都市墜落</h4>完全覚醒は戦闘中だけ万物支配・絶対拘束・無限鎖槍のすべてを有効にします。取得済みの覚醒は重複しません。使用時と毎ターン開始時、無料のコンテナ1枚、全体に拘束8（覚醒込み）、連射＋2。都市墜落は手札の物体を無料で投げてから、最大投擲威力・各敵の拘束・連射数の6倍を合計し、最大の値をもう一度加えます。この威力で全体を4回、強化後は5回攻撃します。
 <h4>鎖で敵を拘束</h4>念動障壁などで脱力を2ターン付与できます。HPゲージ右の紫の斜線は次の拘束ダメージです。敵の行動直前に拘束分のダメージをブロック無視で与え、拘束が 1 減ります。<h4>鎖槍連射</h4>鎖槍を発射するカードを使うたびに連射数が1増えます。通常は上限5で、次のターンに初期値に戻ります。「鎖槍連射」の覚醒後は上限8になり、次のターンに連射数を引き継ぎます。廃鉄錬成では手札の物体を選んで速射鎖槍を生成します。`}
 <h4>弱体と脱力</h4>弱体は受けるダメージを25％増やし、脱力は攻撃の威力を25％減らします。各ヒットで端数を切り捨ててからブロックを引きます。数字は残りターン数で、毎ターン1減ります。敵もプレイヤーも、同じ効果を重ねると残りターン数に付与したターン数が加算されます。
 <h4>戦闘中の状態</h4>自分や敵のバフ・デバフ、パワー、ブロックのアイコンをタップ（PCではクリック）すると、その効果や現在の数値、残りターンなどを確認できます。「状態一覧」を押すか、キャラクター本体を押すと、すべての状態が表示されます。ブロックは次の自ターンまで有効。「敵情報」で固有能力と行動順を確認できます。マップ上の「最終ボス」をクリックすると、今回のボスの能力も確認できます。
 ${game&&!game.formationVersion?'':'<h4>通常戦闘</h4>敵は同じ姿でも編成ごとに行動が変わります。結界は1回につき、開幕のレリックを含むデバフの付与を1つ防ぎます。'}
 <h4>カードの種類</h4>赤銅は攻撃、青はスキル、紫はパワー。パワーは戦闘終了まで持続し、同じカードを重ねると効果が加算されます。双鎖陣による初期連射は最大5本です。HP下のアイコンにマウスを合わせると詳細が表示されます。<h4>カード図鑑とレアリティ</h4>ベーシックは初期デッキ専用。戦闘報酬の3枚にレアが1枚入る確率は、通常戦で5%、強敵戦で10%です。生成物は図鑑の対象外です。
 <h4>デッキと報酬</h4>残った手札はターン終了時に捨て札へ。山札が尽きると捨て札を混ぜて補充。手札は最大 10 枚で、あふれた生成物は捨て札へ移動します。${game?.key==='rime'?'ただし氷閃剣とコスト0で生成された大剣氷装は、手札から離れると消滅します。':''}廃棄カードは通常の補充対象外です。生成物は戦闘後に消滅。紅牙だけは勝利でHPが11回復します。通常プレイはこのブラウザに自動保存されます。</article>`,game?.key==='steam'?'steam':undefined));
}
function animate(flight,cast,actor=game,root=main,events=actor.events,cardId,bossHit){
 if(actor.key==='koga')kogaFX.tally(actor,events,flight);
 if((actor.key==='koga'||flight?.card?.reiji||flight?.card?.jeff)&&motion&&flight?.shown)events=flight.shown;
 // Sound selection also needs the played card when animations are disabled.
 const judgment=motion&&game.foe?.rematch&&kuonFX.judgment(root,events,flight);
 const baseFlight=flight||(judgment?{delays:judgment.delays}:null);
 const audioFlight=actor.jeff&&cardId?{...baseFlight,jeffCard:cards[cardId],pillars:actor.pillars.length}:baseFlight;
 const unlocked=actor.key==='eye'&&eyeStyle.awaken(events);
 const eyePoint=unlocked&&unlocked.tone!=='point'&&events.some(e=>e[2]==='awaken'&&e[1]===cards.deathPoint.name);
 const showSeal=unlocked&&motion&&!window.matchMedia('(prefers-reduced-motion: reduce)').matches;
 const noticeAt=motion?((eyeStyle.special(flight?.card)||flight?.card?.rare)?flight.card.ms-38:Math.min(508,Math.max(112,(flight?.impact||0)+38))):0;
 if(showSeal)eyeStyle.notify(unlocked,noticeAt,eyePoint);
 const soundTiming=timing=>{
   if(actor.key==='rime'&&!timing?.card?.rime){
     const plan=rimeStyle.select(events,true,cards[cardId]);
     if(plan)return {...timing,card:plan};
   }
   if(!motion&&actor.key==='steam'&&typeof steamFX!=='undefined')return steamFX.plan(events,cardId,actor.target,true)||timing;
   if(!motion&&actor.key==='jeff'&&cardId){
     const card=jeffStyle.instant(cards[cardId],events,actor);
     if(card)return {...timing,card};
   }
   if(!motion&&actor.key==='violette'&&cardId&&typeof violetteStyle!=='undefined'){
     return violetteStyle.score(cards[cardId],events,actor.violette,true)||timing;
   }
   if(!motion&&actor.key==='chain'&&typeof reijiStyle!=='undefined'&&(cardId||events.some(e=>e[2]==='chain'))){
     const quick=reijiStyle.score(cards[cardId],events,true)?.card;
     if(quick)return {card:{sounds:reijiStyle.sounds(quick)}};
   }
   if(!motion&&actor.key==='ice'&&cardId){
     const plan=iceStyle.select(cardId,cards[cardId],events,null,true);
     if(plan)return {...timing,card:{...plan,quick:true}};
   }
   if(actor.key==='queen')return {...timing,royalPlayed:!!cardId,royalFast:!motion,royalDuration:queenTime,
     royalCompact:!motion||matchMedia('(prefers-reduced-motion: reduce)').matches};
   if(actor.key==='kanade'&&!timing?.card?.duet&&typeof duetFX!=='undefined'){
     const plan=duetFX.score(cards[cardId],events,actor);
     if(plan)return {...timing,card:{...plan,quick:true}};
   }
   if(actor.key==='eye'){
     const quick=!motion&&(eyeStyle.arts.find(a=>a.id===cardId)||eyeStyle.rareMove(cardId));
     return {...timing,...(quick?{card:{...quick,quick:true}}:{}),
       ...(unlocked?{eyeReady:unlocked.tone,noticeAt,eyePoint}:{})};
   }
   if(actor.key==='sumire'&&cards[cardId]?.type==='攻撃')return {...timing,sumireAttack:true};
   if(actor.key==='elias'&&cardId)return {...timing,eliasType:cards[cardId]?.type};
   if(!motion&&actor.key==='yato'&&cards[cardId]?.ultimate)return {card:{form:cards[cardId].artNo,quick:true}};
   return timing;
 };
 const blackjackTime=actor.key==='sumire'&&typeof sumireFX!=='undefined'?sumireFX.events(actor,events,root,cardId):0;
 const queenTime=actor.key==='queen'?queenFX.events(events,root,flight):0;
 if(!motion){gameAudio.action(actor.key,events,soundTiming(audioFlight));return 0}
 // Geometry was captured before rendering the hand. Start the cut-in with
 // its sound and labels so a slow first render cannot eat the wind-up.
 if(flight)flight.fxStart=performance.now();
 flight?.syncRime?.();
 if(flight?.card?.alcor)flight.alcorStart=performance.now();
 if(flight?.card?.jeff)flight.jeffStart=audioFlight.jeffStart=performance.now();
 flight?.vtStart?.();
 if(flight?.card?.elias)flight.eliasStart=performance.now();
 const hasTriggers=events.some(eliasUI.isTrigger);
 const steamEvents=actor.key==='steam'&&(flight?.arsenal||events.some(steamUI.isEvent));
 const timing=hasTriggers||steamEvents?(baseFlight||{delays:new Map()}):judgment||null;
 // Weapon movement and contact labels use the same post-deal positions.
 // Share these reads before the chain inserts its cards and changes HP.
 const bounds=new Map();
 const rect=node=>{
   if(!bounds.has(node))bounds.set(node,node.getBoundingClientRect());
   return bounds.get(node);
 };
 let triggerTime=Math.max(blackjackTime,queenTime,judgment?.ms||0,hasTriggers?eliasUI.triggers(events,root,timing):0);
 if(steamEvents)triggerTime=Math.max(triggerTime,steamUI.effects(events,root,timing,rect));
 // Stop the monochrome background at the first cutting hit, even during a combo.
 const cut=events.find(ev=>ev[2]==='cut');
 const field=main.querySelector('.field');
 if(cut&&field&&(actor===game||root.id==='unit-1')){
   const backdrop=document.createElement('span');
   backdrop.className='cutBackdrop';
   field.prepend(backdrop);
   const windup=backdrop.animate([{opacity:1},{opacity:1}],flight?.delays?.get(cut)??105);
   windup.playbackRate=effectSpeed();
   windup.onfinish=windup.oncancel=()=>backdrop.remove();
 }
 // All contacts from one action use the same positions. Read each anchor
 // once, before inserting the floating labels or sampling their animations.
 const count={},hits={},labels=[];
 const gains=actor.key==='elias'?eliasUI.rareGains(events):null;
 for(const event of events){
   const [i,label,kind]=event;
   if(eliasUI.isTrigger(event)||steamEvents&&steamUI.isEvent(event)||flight?.rose?.merged.has(event))continue;
   const gain=gains?.get(event);
   if(gain===null)continue;
   if(flight?.card?.alcor&&kind==='alcor'&&!flight.card.reduced)continue;
   if(kind==='blackjack')continue;
   if(kind==='queen'||kind==='koga'||kind==='concertBeat'||kind==='concertFinal')continue;
   if(kind==='yatoArt'&&flight?.card?.form>=0)continue;
   if(showSeal&&kind==='awaken'&&eyeStyle.awaken([event]))continue;
   if(kind==='awaken'&&actor.yato&&root===main&&yatoKit.ids.some(id=>cards[id].name===label)&&
     !window.matchMedia('(prefers-reduced-motion: reduce)').matches)continue;
   if(kind==='eyeFlash'){
     if(!flight?.card?.ice&&!flight?.card?.reiji)combat.eyeFlash(label,event[3]);
     continue;
   }
   if(kind==='swordGrowth'){
     const card=root.querySelector('.hand .aurora');
     const target=card?.querySelector('.art')||root.querySelector('.alGauge');
     const n=events.filter(e=>e[2]==='swordGrowth'&&e[1]<label).length;
     const delay=flight?.card?.alcor?(flight.delays.get(event)??0)+n*95:n*300;
     const shine=target?.animate([{filter:'brightness(1)'},{filter:'brightness(2.4)'},{filter:'brightness(1)'}],{delay,duration:300});
     if(shine)shine.playbackRate=effectSpeed();
     const host=card||target;
     if(host){
       const badge=document.createElement('span');
       badge.className='swordRise';
       badge.textContent='×'+label+'　'+event[3];
       host.append(badge);
       const anim=badge.animate([{opacity:0,translate:'0 0'},{opacity:1,offset:.15},{opacity:1,offset:.72},{opacity:0,translate:'0 -150%'}],{delay,duration:500,fill:'both'});
       anim.playbackRate=effectSpeed();
       anim.onfinish=anim.oncancel=()=>badge.remove();
     }
     continue;
   }
   if(kind==='hit'&&flight?.numbers?.get(event)==='')continue;
   // Ignore speech events recorded by previous versions of online battles.
   if(['swordHeat','ashBirth','enemyAction','bindDone','impact','aftermath','enemyDone','roundEnd'].includes(kind))continue;
   // The animated stage owns its dialogue, portrait, follow-ups and poses.
   if((kind==='concerto'||kind==='duetFinal')&&typeof duetFX!=='undefined')continue;
   if(flight?.card?.duet&&(kind==='duetFollow'||flight.card.cutMs&&kind==='duetRelay'))continue;
   if(kind==='duetFollow'||kind==='duetRelay'||kind==='sfx'&&(label==='soloK'||label==='soloS')){
     duetUI.effect(root,event);
     if(kind==='duetFollow')continue;
   }
   if(kind==='concerto'){duetUI.concert(label);continue}
   if(kind==='duetFinal'||kind==='duetRelay'){
     const sprite=root.querySelector('.hero .sprite')||root.querySelector('.sprite');
     if(sprite){
       sprite.classList.add('duetTogether');
       setTimeout(()=>sprite.classList.remove('duetTogether'),(kind==='duetFinal'?duetUI.cutDuration:650)/effectSpeed());
     }
     if(kind==='duetFinal')duetUI.cut(label);
     continue;
   }
   if(kind==='lineGuard'){
     if(root.id==='unit-1')seals.guardLine(i,label);
     continue;
   }
   if(kind==='cut'||kind==='deathPoint'){
     if(kind==='deathPoint'||actor===game||root.id==='unit-1')seals.fracture(i,kind,flight?.delays?.get(event));
     continue;
   }
   if(kind==='sfx'||kind==='eclipse'||kind==='breakIce')continue;
   if(kind==='gaius'){gaiusFX(label,event[3]);continue}
   if(kind==='frail')fractureFX(root===main?main.querySelector('#unit-1'):root);
   if(kind==='ragePulse'){
     const token=root.querySelector('[data-power="rage"]');
     const color=event[3]?'#ffcf45':'#ff339a';
     token?.animate([{boxShadow:'0 0 0 transparent'},{
       boxShadow:'0 0 20px 5px '+color,background:color,color:'#240b32',offset:.3
     },{boxShadow:'0 0 0 transparent'}],{duration:480});
     continue;
   }
   if(kind==='activate'||kind==='pulse'){
     if(kind==='activate'&&flight?.card?.elias){
       cast?.ghost?.remove();
       eliasStyle.token(root,label,flight.card);
     }else powerFlash(label,kind==='activate'?cast:null,root);
     continue;
   }
   if(kind==='rimeSwing'||kind==='cityFall'||kind==='lanceFX'||kind==='throw'||kind==='iceShot'||kind==='strike'||kind==='bloodFX')continue;
   const unit=i<0&&root!==main?root:document.getElementById('unit'+i);
   if(!unit)continue;
   const rareHit=kind==='hit'&&i>=0&&flight?.card?.rare;
   const incoming=bossHit&&kind==='hit'&&i<0&&/^−\d+$/.test(label);
   const eliasHit=kind==='hit'&&i>=0&&(flight?.card?.elias||flight?.arsenal);
   const bullet=eliasHit&&flight.arsenal?.bullets?.get(event);
   const roseHit=flight?.rose?.lanes.get(event);
   const bladeHit=flight?.blades?.get(event);
   const standHit=flight?.bjStand?.hits.includes(event);
   const rimeTarget=flight?.card?.rime&&i>=0&&(kind==='hit'||kind==='riPlace');
   // Both burials use the same left-to-right hit lanes and number animation.
   const alcorStage=!!(flight?.card?.alcor||flight?.alcorPosition);
   const anchor=rareHit||incoming||eliasHit||roseHit||bladeHit||standHit||rimeTarget?unit.querySelector('.sprite')||unit:unit;
   if(kind==='revival'){
     triggerTime=Math.max(triggerTime,combat.revival(unit,event,actor));
     continue;
   }
   if(kind==='alcor'&&label==='灰燼覚醒'&&event[3]?.id&&actor===game&&game.phase==='battle')continue;
   const r=rect(anchor),el=document.createElement('div');
   if(kind==='alcor'&&motion&&!flight?.card?.alcor){
     const cut=label==='極光剣',speed=effectSpeed();
     const flash=document.createElement('div');
     flash.className='alFlash'+(cut?' alCut':label==='灰燼覚醒'?' alAwake':'');
     flash.style.setProperty('--speed',speed);
     document.querySelector('#effects').append(flash);
     setTimeout(()=>flash.remove(),(cut?1100:550)/speed);
   }
   el.className='fx '+kind;
   if(eliasHit)el.classList.add('elContact');
   if(kind==='hit'&&(flight?.card?.form>=0||flight?.card?.crown))el.style.zIndex='90';
   // Standard Yato's cinematic paints this number above the relocated enemy.
   if(kind==='hit'&&i>=0&&eyeStyle.special(flight?.card))el.style.display='none';
   if(game.key==='blood'||i>=0)el.style.textShadow='0 1px 3px #120720,0 0 5px #120720,0 0 8px #120720';
   el.style.left=r.left+r.width/2+'px';
   const stageY=kind==='hit'&&i>=0?flight?.stageHitY?.(i):null;
   el.style.top=(stageY??(r.top+r.height*.52))+'px';
   if(rimeTarget&&!alcorStage)rimeStyle.label(el,flight,event,r);
   if(standHit)sumireFX.damageLabel(el,r,flight.bjStand,event);
   if(incoming){
     const lanes=Math.min(3,bossHit.total);
     const lane=bossHit.index%lanes-(lanes-1)*.5;
     el.classList.add('sectorDamage');
     el.style.left='clamp(1.2em, '+(r.left+r.width*.5)+'px + '+lane*1.42+'em, 100vw - 1.2em)';
     el.style.top=r.top+r.height*.4+'px';
     el.style.animationDuration=(lanes>1?438:645)/effectSpeed()+'ms';
   }
   const onStage=flight?.reijiPosition?.(i,kind,el,event)??flight?.alcorPosition?.(i,kind,el)??flight?.icePosition?.(i,kind)??flight?.duetPosition?.(i)??(kind==='hit'&&(flight?.jeffPosition?.(i)??flight?.royalPosition?.(i)));
   if(onStage){
     el.style.zIndex='90';
     el.style.left=onStage.x+'px';
     el.style.top=onStage.y+'px';
     if(flight?.card?.ice)el.classList.add(kind==='ice'?'iceBreak':'iceContact');
     if(alcorStage)el.classList.add('alContact',flight.card.fire?'alHot':'alCold');
   }
   if(rareHit||kind==='hit'&&i>=0&&(alcorStage||flight?.card?.jeff||flight?.reijiPosition)){
     // On phones the enemy's plate is beside its sprite. Fan the numbers
     // around the actual contact and clear each lane before it fills again.
     const beats=onStage?.beats||flight.card.beats,lanes=Math.min(3,beats.length);
     if(lanes>1){
       const lane=beats.indexOf(flight.delays.get(event))%lanes;
       el.style.marginLeft=(lane-(lanes-1)/2)*1.26+'em';
       el.style.animationDuration=beats.length>=4?'.38s':'.55s';
     }
     el.style.fontSize=alcorStage?'clamp(16px,2.8vw,40px)':'clamp(16px,2.2vw,32px)';
     el.style.paintOrder='stroke fill';
     el.style.webkitTextStroke='.12em #210d25';
   }
   if(roseHit||bladeHit){
     el.style.zIndex='108';
     el.style.paintOrder='stroke fill';
     el.style.webkitTextStroke='.12em #220819';
     el.style.whiteSpace='nowrap';
   }
   if(bladeHit){
     const {dark,paired,pass}=bladeHit;
     el.style.fontSize='clamp(17px,2.3vw,38px)';
     el.style.color=dark?'#ff9cbe':'#fff6cb';
     el.style.marginTop=paired?(dark?'.62em':'-.68em'):'-.35em';
     if(paired)el.style.marginLeft=(dark?1:-1)*Math.min(.83,r.width*.14/26)+'em';
     if(pass)el.style.marginLeft=(pass%2?1:-1)*(dark?-1:1)*1.22+'em';
   }
   if(roseHit){
     const lanes=Math.min(3,roseHit.total);
     el.style.marginLeft=(roseHit.index%lanes-(lanes-1)/2)*1.27+'em';
     el.style.color=flight.rose.code==='B02'?'#defaff':roseHit.index%2?'#ffd5e2':'#fff0bc';
     el.style.fontSize='clamp(17px,2.22vw,34px)';
     if(lanes>1)el.style.animationDuration=(roseHit.total>7?310:415)+'ms';
   }
   if(kind==='hit'&&i>=0&&flight?.vtPosition){
     const pos=flight.vtPosition(event);
     if(pos){
       el.classList.add('vtDamage');
       if(pos.covered)el.classList.add('vtPaid');
       el.style.left=pos.x+'px';
       el.style.top=pos.y+'px';
       if(flight.card.beats.length>1)el.style.marginLeft=((pos.n%3)-1)*1.38+'em';
     }
   }
   if(kind==='hit'&&i>=0&&flight?.card?.duet){
     const hit=flight.card.contacts.find(h=>h.event===event);
     if(hit?.lane!=null){
       el.classList.add('duetDamage');
       el.style.marginLeft=hit.lane*1.16+'em';
       if(hit.type==='burst')el.style.color='#ffeaa2';
     }
   }
   el.textContent=flight?.numbers?.get(event)??(kind==='shield'&&!steamEvents&&timing?.delays.has(event)?'合計 '+label:label);
   if(bullet){
     if(flight.arsenal.quiet){
       if(bullet.index)el.style.display='none';
       else el.textContent='−'+bullet.sum;
     }else{
       // Each lane has cleared before the next cartridge reaches it.
       const lanes=Math.min(bullet.total,4);
       el.classList.add('stPellet');
       el.style.marginLeft=(bullet.index%lanes-(lanes-1)*.5)*1.24+'em';
       el.style.top=r.top+r.height*.34+'px';
     }
   }
   if(actor.key==='koga'&&kind==='hit'&&event[5]>1){
     el.classList.add('kgTotal');
     el.style.left='clamp(5em,'+(r.left+r.width/2)+'px,100vw - 5em)';
   }
   if(gain){
     el.dataset.elGain=cards['el'+gain.el].name;
     el.textContent=gain.who+' 筋力＋'+gain.gain;
     el.style.left=Math.max(74,r.left+r.width*.3)+'px';
   }
   const lance=flight?.lances.has(event);
   const kgHit=flight?.kg&&i>=0&&kind==='hit';
   if(kgHit&&flight.contacts?.some(x=>x.event===event&&x.s==='追')){
     el.style.color='#93f6ff';
     el.style.marginLeft=((hits[i]||0)%2?1:-1)*.86+'em';
   }
   const lock=kind==='chain'&&flight?.card?.reiji;
   const delay=Math.max(standHit||lance||lock||kgHit||roseHit||bladeHit||((flight?.card||flight?.arsenal||event[4]==='lightning')&&kind==='hit')?0:count[i]||0,(flight||timing)?.delays.get(event)||0,game.stage===17&&!combat.playing&&i<0&&actor.played===0?220:0);
   if(flight&&kind==='hit')flight.delays.set(event,delay);
   if(jeffUI.isRevival(event)&&!combat.playing){
     const duration=jeffUI.kuonCut(main.querySelector('.battle'),{revive:event[4],delay:Math.max(delay,flight?.impact||0)});
     triggerTime=Math.max(triggerTime,duration);
   }
   if(lance){
     el.style.color='#e3bcff';
     el.style.left=(r.left+r.width*(.25+.22*((hits[i]||0)%3)))+'px';
   }
   if(kind==='strength'&&!onStage)el.style.top=r.top+r.height*.21+'px';
   else count[i]=delay+100;
   const numberDelay=delay+(gain?.row||0)*380+Math.min(3,bladeHit?.pass||0)*126;
   el.style.animationDelay=numberDelay+'ms';
   if(kind==='shield'&&typeof battlePaint!=='undefined')battlePaint.shield(el);
   labels.push(el);
   if(kind==='hit'&&i>=0&&event[3]>0&&!flight?.card?.quick&&!(kgHit&&flight.reduced)){
     const index=hits[i]||0;
     if(game.foe.rematch&&!unit.classList.contains('acting'))jeffUI.kuonHit(unit.querySelector('.sprite'),delay,events.some(jeffUI.isRevival));
     // Last Chord draws the enemy on stage. Keep its defeat timing, but
     // skip the hidden sprite's recoil and filter on every follow-up.
     if(flight?.arsenal?.quiet||bullet&&bullet.index<bullet.total-1||flight?.card?.lastChord&&stageY!=null)flight.hits.push({i,delay});
     else hitFX.add(unit,actor.key,event[3],delay,index,flight,event[4]==='lightning',rect);
     if(standHit&&effectSpeed()>1)for(const a of anchor.getAnimations())if(!a.animationName)a.playbackRate=effectSpeed();
     hits[i]=index+1;
   }
   const lifetime=numberDelay+760;
   setTimeout(()=>el.remove(),standHit||flight?.card?.rime||flight?.card?.violette||flight?.card?.reiji||flight?.rose||flight?.royal||flight?.arsenal?lifetime/effectSpeed():lifetime);
 }
 if(labels.length){
   document.querySelector('#effects').append(...labels);
   if((flight?.bjStand||flight?.card?.rime||flight?.card?.alcor||flight?.card?.jeff||flight?.card?.violette||flight?.card?.reiji||flight?.royal||flight?.arsenal)&&effectSpeed()>1){
     for(const el of labels)for(const a of el.getAnimations())a.playbackRate=effectSpeed();
   }
 }
 healthFX.contacts(flight,actor);
 gameAudio.action(actor.key,events,soundTiming(audioFlight||timing));
 return triggerTime;
}
function alcorGauge(g){
 const {invasion:v,fire,lock}=g.alcor;
 const mode=fire?'炎技':alcorKit.critical(g)?'臨界':'剣技';
 const state=fire?'fire':alcorKit.critical(g)?'critical':'blade';
 const hint=fire?'再起動まで '+v+'%':lock?'出力固定':'炎技まで '+(100-v)+'%';
 // The needle stays at the redline throughout flame mode. Digits track the remaining charge.
 const reading=fire?100:v;
 const angle=n=>150+n*2.4;
 const xy=(radius,n)=>{
   const a=angle(n)*Math.PI/180;
   return [100+radius*Math.cos(a),100+radius*Math.sin(a)].map(x=>x.toFixed(2)).join(' ');
 };
 const arc=(from,to,r)=>'M'+xy(r,from)+' A'+r+' '+r+' 0 '+(to-from>75?1:0)+' 1 '+xy(r,to);
 let marks='';
 for(let i=0;i<=100;i+=2){
   const major=i%10===0;
   const color=i>=alcorKit.criticalStart?'#ff4538':i<=reading?'#fff4d4':'#94a3b8';
   marks+='<path d="M'+xy(major?69:76,i)+' L'+xy(83,i)+'" stroke="'+color+'" stroke-width="'+(major?3:1.4)+'"/>';
   if(i%20===0){
     const [x,y]=xy(56,i).split(' ');
     marks+='<text x="'+x+'" y="'+y+'" fill="'+color+'">'+i+'</text>';
   }
 }
 return `<div class="alGauge ${state}${fire?' maxed':''}" role="meter" aria-label="侵蝕率" aria-valuenow="${v}" aria-valuemin="0" aria-valuemax="100" aria-valuetext="${v}% ${mode} ${hint}" title="侵蝕率 ${v}%　剣技＋${v}% ／ 炎技×2">
   <svg viewBox="0 0 200 200" aria-hidden="true">
     <circle cx="100" cy="100" r="97" fill="none" stroke="#60677e" stroke-width="2"/>
     <path d="${arc(0,100,89)}" fill="none" stroke="#303849" stroke-width="6"/>
     <path d="${arc(alcorKit.criticalStart,100,89)}" fill="none" stroke="#b52627" stroke-width="6"/>
     ${reading?'<path class="alRev" d="'+arc(0,reading,89)+'" fill="none" stroke-width="6"/>':''}
     ${marks}
     <g class="alNeedle" style="transform:rotate(${angle(reading)}deg)">
       <path d="M86 96 L183 99 L183 101 L86 104Z" fill="#ff4927"/>
       <path d="M101 98 L183 100 L101 100Z" fill="#fff0b5"/>
     </g>
     <circle cx="100" cy="100" r="9" fill="#111321" stroke="#b5bfcd" stroke-width="3"/>
   </svg>
   <div class="alDigits"><span>侵蝕率</span><b>${v}<small>%</small></b><em>${mode}</em></div>
   <div class="alNext">${hint}</div>
   <div class="alStatus">${[fire?'威力×2':null,'火種'+(g.alcor.kindled?'済':'可'),g.alcor.doubles?'炎天 '+g.alcor.doubles:null,g.alcor.bladeOff?'剣技−'+g.alcor.bladeOff:null,!g.alcor.sword&&g.alcor.bank?'蓄積 '+g.alcor.bank:null].filter(Boolean).map(t=>'<span>'+t+'</span>').join('')}</div>
 </div>`;
}
function isDiscard(kind){
 return ['redraw','discard','dash','reverse','exchange','cycle'].includes(kind);
}
function isInlineChoice(kind){
 return isDiscard(kind)||['rimeRaise','scrap','fuel','purgeHand','bury','drawExhaust','retain','transfer','railGate','labRelease','shift','seaDouble','seaSplit'].includes(kind);
}
function handLabels(kind){
 const zero=['コストを0にする','コスト0'];
 return ({
   retain:['保留する','保留','保留せず使用'],reflect:['印を写す','写し元'],reduce:['コストを1下げる','コスト−1'],
   rimeRaise:['頭上に移す','設置','移さずに防御'],
   labRelease:['隔離する状態異常を選択','隔離解除'],railGate:['廃棄する（同名札のコスト−1）','片道改札'],shift:zero,seaDouble:zero,zero,license:zero,seaSplit:['コピーする','コピー'],transfer:['時間固定する','時間固定'],
   prepare:['山札の上に戻す','山札へ'],stamp:['封入する','封入','封入せず終了'],graft:['切り替える','切替'],
   signature:['数字をコピーする','コピー'],swap:['引き直す','交換','交換しない']
 })[kind]||(isDiscard(kind)?['捨てる','捨て札','捨てずに使用']:['廃棄する','廃棄','廃棄せず使用']);
}
function chooseInHand(name,choice,onPick){
 if(dialog.open)dialog.close();
 handSelection=null;
 battle(true,{min:1,max:1,name,...choice,onPick});
}
function renderHandGroups(g,slots,draw){
 const start=g.jeff?slots.findIndex(({id})=>cards[id]?.weapon!=null):-1;
 if(start<0)return slots.map(draw).join('');
 const ordinaryGaps=Math.max(0,start-1),weaponGaps=slots.length-start-1;
 const gaps=Math.max(1,ordinaryGaps+weaponGaps);
 const gap=Math.min(.65,(72-slots.length*11.7)/gaps);
 // Leave slightly more room for the weapon status labels in a crowded hand.
 const extra=gap<0?1.5:0;
 const group=(cls,list,spacing)=>'<div class="'+cls+(spacing<-3?' jfTight':'')+'" style="--gap:'+spacing+'cqw">'+list.map(draw).join('')+'</div>';
 return (start?group('jfOrdinary',slots.slice(0,start),gap-extra*weaponGaps/gaps):'')+
   group('jfArsenal'+(g.jeff.mega?' jfFull':''),slots.slice(start),gap+extra*ordinaryGaps/gaps);
}
function renderChoiceHand(g,choice){
 if(!choice?.faces)return renderHandGroups(g,handFX.ordered(g),({id,i})=>tile(id,'play:'+i,'',g.handCard(i)));
 // Draw-first effects use indices from the hand after the played card leaves it.
 const handKeys=choice.keys?.slice()||g.handKeys.filter((_,i)=>i!==(choice.sourceIndex??selected));
 while(handKeys.length<choice.faces.length)handKeys.push(g.cardSerial+handKeys.length+1);
 return renderHandGroups(g,handFX.ordered({hand:choice.faces,handKeys,jeff:g.jeff}),({id,i})=>
   tile(id,'pickSlot:'+i,'',choice.variants?.[i]));
}
function handChoice(g,card){
 if(g.citySwap)return citySwapRoom(g);
 if(g.wheelPending)return {kind:'wheel',slots:g.exhaustSlots(),min:g.wheelPending,max:g.wheelPending};
 if(g.queen?.choices.length)return queenUI.handChoice(g);
 if(g.jeff?.choices.length)return jeffUI.handChoice(g);
 if(g.violette?.pending.length)return violetteUI.handChoice(g);
 if(card?.owner==='kanade'&&card.n===19){
   const q=duetKit.choices(g,selected);
   if(q)return {kind:'discard',slots:q.slots,faces:q.ids,variants:q.faces,min:1,max:1};
 }
 if(card?.needsObject)return {kind:'object',slots:g.hand.map((_,i)=>i).filter(i=>cards[g.hand[i]].atk),min:1,max:1};
 if(card&&isInlineChoice(g.handCard(selected).pick))return g.cardChoice(selected);
}
let handSelection=null;
function bindHandChoice(hand,g,{kind,slots,min,max,faces,onPick,skipLabel,confirmLabel,onToggle}){
 const turn=g.turn,floor=g.floor,source=selected;
 const keys=g.handKeys.slice(),ids=g.hand.slice();
 const signature=JSON.stringify([g.seed,floor,turn,source,kind,min,max,keys,ids,faces,slots]);
 if(handSelection?.signature!==signature)handSelection={signature,picked:new Set()};
 const picked=onToggle?new Set(g.citySwap):handSelection.picked;
 const confirm=main.querySelector('[data-do=end]');
 const counter=main.querySelector('.choiceCount');
 const ready=()=>!busy&&(!pendingEnd||game.queen?.choices.length)&&!dialog.open&&!main.querySelector('.dealing')&&
   game.phase==='battle'&&game.hp&&game.turn===turn&&game.floor===floor&&selected===source&&
   game.hand.length===ids.length&&keys.every((key,i)=>game.handKeys[i]===key&&game.hand[i]===ids[i]);
 const [,label,skipText]=handLabels(kind);
 hand.classList.toggle('discarding',isDiscard(kind));
 hand.classList.toggle('marking',!isDiscard(kind)&&label!=='廃棄');
 const options=new Map();
 for(const b of hand.querySelectorAll('button')){
   b.disabled=true;
   if(!b.dataset.do?.startsWith(faces?'pickSlot:':'play:'))continue;
   const i=Number(b.dataset.do.split(':')[1]);
   if(!slots.includes(i))continue;
   b.disabled=false;
   b.dataset.pickLabel='✓ '+label;
   options.set(b,i);
   b.onclick=()=>{
     if(!ready())return;
     if(onToggle)return onToggle(i);
     if(picked.has(i))picked.delete(i);
     else{
       if(max===1)picked.clear();
       if(picked.size>=max)return;
       picked.add(i);
     }
     update();
   };
 }
 function update(){
   for(const [b,i] of options)b.setAttribute('aria-pressed',String(picked.has(i)));
   counter.textContent=picked.size+' / '+max+' 枚';
   if(g.rime&&source>=0){
     const card=g.handCard(source);
     if(card?.rime==='Visor')counter.textContent+='　全体 '+g.displayedAttack(card.value)+'×'+picked.size+'回';
     if(card?.rime==='Cleave')counter.textContent+='　エネルギー＋'+picked.size;
   }
   confirm.disabled=picked.size<min;
   const skip=!min&&!picked.size;
   confirm.textContent=skip?(skipLabel||skipText||'選ばずに使用'):(confirmLabel||(['廃棄','捨て札','保留','交換'].includes(label)?label+'決定':'選択決定'));
 }
 confirm.onclick=ev=>{
   ev.stopPropagation();
   if(!ready()||picked.size<min)return;
   const indices=[...picked];
   if(onPick){
     const selection=handSelection;
     handSelection=null;
     onPick(indices);
     if(hand.isConnected&&!handSelection)handSelection=selection;
     return;
   }
   if(kind==='wheel'){
     if(game.wheelPending!==max)return;
     if(window.online?.duo)online.send('wheelDiscard',indices,{keys:indices.map(i=>keys[i])});
     else if(game.wheelDiscard(indices))resolveAction();
   }else if(game.canPlay(source)){
     if(faces){
       const current=handChoice(game,cards[ids[source]])?.faces;
       if(current?.length!==faces.length||current.some((id,i)=>faces[i]!==id))return battle(true);
     }
     if(kind==='discard')return commitCard(source,ids[source],false,{slot:indices[0]});
     commitCard(source,ids[source],false,kind==='object'?indices[0]:indices);
   }
 };
 update();
}
function selectShared(index,card){
 const choice=game.cardChoice(index);
 if(choice.kind==='airNext')return sectorEventUI.predict(index,card,choice);
 if(choice.kind==='seaRope')return seaUI.rope(index,card);
 if(choice.kind==='zenEdit')return zenUI.edit(index,card,choice);
 const {slots,source,min,faces}=choice;
 if(!slots.length&&!min)return commitCard(index,card.id,false,[]);
 if(choice.kind==='railBell'&&slots.length===1)return commitCard(index,card.id,false,[slots[0]]);
 if(choice.kind==='qfBreak')return queenForgeUI.pieces(index,card,choice);
 if(isInlineChoice(choice.kind)){selected=index;return battle(true)}
 const ids=faces||game[source].slice(),turn=game.turn,floor=game.floor,key=game.handKeys[index];
 pickCards(card,{...choice,ids},indices=>{
   dialog.close();
   if(game.phase!=='battle'||game.turn!==turn||game.floor!==floor||
      game.hand[index]!==card.id||game.handKeys[index]!==key||!game.canPlay(index)||
      !faces&&indices.some(j=>game[source][j]!==ids[j]))return;
   commitCard(index,card.id,false,indices);
 });
}
function pickCards(card,{slots,kind,source,max,min,ids,variants},onPick){
 const label={railBell:'手札に加える',qfKeep:'保留する',qfTop:'山札の一番上に置く',qfReady:'ドロー後に山札の上へ戻す',qfBanish:'廃棄する',qfLibrary:'手札に加える別名の',qfSort:'捨てる',qfSurvey:'手札に加える',
  vial:'手札に加える',zenStar:'1枚目は手札へ。残りは山札の上から順に',seaScore:'山札から手札に加える',fold:'捨て札から戻す',forecast:'先に引く順に',rewind:'山札の上に戻す',topdeck:'山札の上に置く',ignite:'手札に加える',summon:'巨剣を手札に加える',search:'山札から加える',recoverAttack:'捨て札から戻す'}[kind];
 const selectedSlots=new Set();
 modal(card.name+'　／　'+label+'カードを'+(min&&min===max?min+'枚':'最大'+max+'枚')+'選択',
   '<p>'+card.desc+'</p><nav class="pickConfirm">'+btn('confirmPick','決定','primary')+btn('close','取消')+'</nav>'+
   '<div class="list catalog pickList'+(kind==='vial'?' rxCardPick':'')+'">'+slots.map(j=>{
     const item=tile(ids[j],'pickSlot:'+j,'',variants?.[j]);
     return kind==='railBell'?'<div class="railPick"><b>'+(j===0?'山札の上':'捨て札の上')+'</b>'+item+'</div>':item;
   }).join('')+'</div>',source);
 const confirm=dialog.querySelector('[data-do=confirmPick]');
 const buttons=dialog.querySelectorAll('.pickList button');
 function sync(){
   confirm.disabled=selectedSlots.size<min;
   const count=selectedSlots.size;
   confirm.textContent=!count&&kind==='summon'?'回収せず鍛造':!count&&kind==='topdeck'?'戻さずに進む':count+'枚で決定';
   for(const el of buttons){
     const picked=selectedSlots.has(Number(el.dataset.do.split(':')[1]));
     if(kind==='forecast'||kind==='zenStar'||kind==='rewind'){
       const n=[...selectedSlots].indexOf(Number(el.dataset.do.split(':')[1]));
       el.dataset.order=kind==='zenStar'?(n===0?'手札':'山札 '+n):String(kind==='forecast'?n+1:count-n);
     }
     el.setAttribute('aria-pressed',String(picked));
     el.disabled=max>1&&!picked&&selectedSlots.size===max;
     if(kind==='qfLibrary'&&!picked&&max>1){
       const title=queenForgeKit.titleOf(ids[Number(el.dataset.do.split(':')[1])]);
       el.disabled||=[...selectedSlots].some(j=>queenForgeKit.titleOf(ids[j])===title);
     }
     if(kind==='seaScore'&&!picked&&max>1){
       const idx=Number(el.dataset.do.split(':')[1]);
       el.disabled=[...selectedSlots].some(j=>cards[ids[j]].type===cards[ids[idx]].type);
     }
   }
 }
 sync();
 for(const button of buttons)button.onclick=()=>{
   if(button.disabled||busy)return;
   const j=Number(button.dataset.do.split(':')[1]);
   if(selectedSlots.has(j))selectedSlots.delete(j);
   else {if(max===1)selectedSlots.clear();selectedSlots.add(j)}
   sync();
 };
 confirm.onclick=()=>{
   if(!confirm.disabled&&!busy&&dialog.open)onPick([...selectedSlots]);
 };
}
// Keep the aim local until the player commits a single-target mode.
function cardModeDialog(title,html,faces,target,forecast,play){
 const foes=game.enemies.filter(e=>e.hp);
 const targets=foes.length>1&&faces.some(c=>c.target)?'<nav class="modeTargets"><span>単体技の対象</span>'+
   foes.map(e=>'<button data-mode-target="'+e.i+'">'+unitName(e)+'　HP '+e.hp+'</button>').join('')+'</nav>':'';
 modal(title,targets+html+'<nav>選ぶとそのまま発動します。'+btn('close','取消')+'</nav>');
 const buttons=dialog.querySelectorAll('[data-mode-target]');
 const options=dialog.querySelectorAll('[data-card-mode]');
 const aim=i=>faces[i].target?target:game.target;
 function update(){
   for(const b of buttons)b.setAttribute('aria-pressed',String(+b.dataset.modeTarget===target));
   options.forEach((el,i)=>el.querySelector('[data-mode-preview]').innerHTML=forecast(i,aim(i)));
 }
 for(const b of buttons)b.onclick=()=>{target=+b.dataset.modeTarget;update()};
 options.forEach((el,i)=>{
   for(const b of el.querySelectorAll('button'))b.onclick=()=>{
     if(!dialog.open||!dialog.contains(b)||busy||pendingEnd||window.online?.finished)return;
     dialog.close();
     const t=aim(i);
     if(game?.phase==='battle'&&game.enemies[t]?.hp)play(i,t);
   };
 });
 update();
}
function chooseDrain(index){
 const turn=game.turn,key=game.handKeys[index],id=game.hand[index],gate=game.enemies[0];
 const option=(mode,label,detail)=>{
   const sim=game.previewPlay(index,0,false,mode);
   let result=mode==='normal'&&gate.drained?'自然に干潮へ戻るまで使用不可':'エネルギー不足';
   if(sim){
     const m=sim.intent(sim.enemies[0]);
     result=tideNames[sim.tide]+' ・ '+(m.guard?'防御 '+m.guard:'攻撃 '+m.attack);
   }
   return '<p><button data-drain="'+mode+'" '+(sim?'':'disabled')+'>'+label+'　'+game.cost(index,false,mode)+'コスト</button>　'+result+'<br>'+detail+'</p>';
 };
 modal('水門操作 ・ '+(game.extended?'大洪水':tideNames[game.tide]),
   option('normal','通常排水','水位を1段階下げる。自然に干潮へ戻ると再使用可能。')+
   option('emergency','緊急排水','干潮にして敵のブロックを全解除。この戦闘中、水門操作を廃棄。')+
   '<small>1ターンに1回。協力戦では全員で共有。</small>');
 for(const b of dialog.querySelectorAll('[data-drain]'))b.onclick=()=>{
   dialog.close();
   const mode=b.dataset.drain;
   if(game.phase==='battle'&&game.turn===turn&&game.handKeys[index]===key&&game.hand[index]===id&&game.canPlay(index,false,mode))
     commitCard(index,id,false,mode);
 };
}
function useCard(index,held=false,modeTarget=game.target,liveFull){
 const choosing=selected>=0,arg=choosing?selected:index;
 const id=(held?game.reserve:game.hand)[arg],card=cards[id];
 if(!card)return;
 if(!choosing&&!held&&card.liveSong)return commitCard(index,id,false,concertUI.mode(game,card,liveFull));
 if(!choosing&&!held&&game.concert&&!game.concert.live&&concertKit.build.endable(game,card))return concertUI.closeChoice(index);
 if(!choosing&&!held&&concertKit.available(game,card))return concertUI.use(index);
 if(!choosing&&card.owner==='koga'&&kogaKit.choice(card))return kogaUI.select(index);
 if(!choosing&&card.owner==='yato'&&!card.bossPower)return yatoUI.use(index,held,modeTarget);
 if(!choosing&&card.el!=null)return eliasUI.choose(index,card);
 if(!choosing&&card.vId!=null)return violetteUI.choose(index,card);
 if(!choosing&&!held&&card.sluice)return chooseDrain(index);
 if(!choosing&&id===duetKit.finale&&game.duet.form!=null)
   return commitCard(arg,id,held,{actor:game.duet.form});
 if(!choosing&&!held&&game.handCard(index).pick)return selectShared(index,card);
 if(!choosing&&card.actor===2){
   const part=game.handCard(index);
   if(part.actor===2)return duetUI.choose(index,card,false,undefined,modeTarget);
   if(part.n===32||part.n===51)return duetUI.choose(index,card,false,part.actor);
   return commitCard(index,id,false,{actor:part.actor});
 }
 if(!choosing&&card.owner==='kanade'&&(card.ultimate||[10,19,21,26].includes(card.n)))return duetUI.choose(arg,card,held);
 const source=card.returnFrom;
 if(!choosing&&(card.needsObject||source)){selected=index;battle();return}
 if(choosing&&index===arg&&source!=='discard'&&source!=='reserve')return cancel();
 commitCard(arg,id,held,choosing?index:undefined);
}
function commitCard(arg,id,held,material,confirmed=false){
 if(!confirmed&&seaUI.question(arg,id,held,material))return;
 const target=game.target;
 // A winning play replaces the battle state before the UI renders the hit.
 const poker=game.violette;
 const source=cards[id].returnFrom;
 if(window.online?.duo){
   online.send('play',arg,{held,target:game.target,id,material:material??null,
     ...(game.concert?.live&&material==='full'?{heat:game.concert.heat}:{}),
     ...((game.foe.mutation||game.foe.broadcast||game.rime||game.bj||game.steam||game.queenForge||game.queen||game.yato||game.koga||game.concert)&&!held?{key:game.handKeys[arg]}:{}),
     ...(source?{source,returnId:game[source][material]}:{})});
 }else if(game.play(arg,material,held,true)){
   if(game.phase==='battle'&&(game.justiceForced()||game.concert?.closing||game.queenForge?.closing))pendingEnd={run:game,turn:game.turn};
   resolveAction(id,target,material?.actor,poker,material?.side);
   flushEnd();
 }
}
function requestEnd(button){
 if(game?.eventPick||game?.guidePending||game?.labPending)return;
 if(button.classList.contains('cancelEnd')){
   if(!busy&&!button.disabled&&game?.phase==='battle'&&Number(button.dataset.turn)===game.turn&&
      window.online?.finished&&game.canCancelEnd()){
     gameAudio.play('confirm');
     online.send('cancelEnd');
   }
   return;
 }
 if(game?.coop&&window.online?.finished)return;
 if(game?.bj?.pending||game?.bj?.round)return;
 if(game?.queen?.choices.length||game?.elias&&eliasUI.picking(game)||game?.wheelPending||handSelection||main.querySelector('.dealing')||button.disabled||combat.playing||document.body.classList.contains('aiming')||pendingEnd||game?.phase!=='battle'||Number(button.dataset.turn)!==game.turn)return;
 gameAudio.play('confirm');
 pendingEnd={run:game,turn:game.turn};
 if(busy||game.koga&&kogaFX.cutFinished){
   if(game.koga)pendingEnd.button={node:button,label:button.innerHTML};
   button.disabled=true;
   button.textContent='終了受付済み';
 }
 flushEnd();
}
function flushEnd(){
 if(busy||!pendingEnd)return;
 const {run,turn,button}=pendingEnd;
 if(game===run&&game.phase==='battle'&&game.turn===turn&&game.queen?.choices.length)return;
 // 攻撃中に予約された終了も、着弾後に押された終了も同じカットインの退場を待つ。
 if(game?.koga&&game.phase==='battle'&&game.turn===turn&&kogaFX.cutFinished){
   const actor=game;
   busy=true;
   kogaFX.cutFinished.then(()=>{
     if(game!==actor)return;
     busy=false;flushEnd();
   });
   return;
 }
 pendingEnd=null;
 if(game?.phase!=='battle'||game.turn!==turn)return;
 if(run!==game&&!(game.coop&&run.coop&&run.floor===game.floor))return;
 if(button?.node.isConnected){
   button.node.disabled=false;
   button.node.innerHTML=button.label;
 }
 if(game.koga&&kogaUI.warnEnd())return;
 if(!game.queenForge?.settled&&seaUI.stamp(game,finishTurn))return;

 finishTurn();
}
function finishTurn(key){
 if(game?.eventPick||game?.guidePending||game?.labPending)return;
 if(game.bj)sumireUI.reset(true);
 if(window.online?.duo){
   if(game.queenForge&&queenForgeUI.beforeEnd(key))return;
   return online.send('end',key==null?undefined:{stamp:key});
 }
 if(key!=null&&!game.seaAction({kind:'stamp',key}))return;
 if(game.queenForge&&queenForgeUI.beforeEnd())return;
 game.end();
 combat.round([{events:game.events,actor:game,root:main.querySelector('#unit-1')}],game,render);
}
function fadeDefeated(flight){
 // Each enemy fades on its own final hit, including staggered area attacks.
 const lastHit=new Map(flight.hits.map(hit=>[hit.i,hit.delay]));
 const duration=combat.fadeDuration;
 let finish=0;
 for(const enemy of game.enemies){
   if(enemy.hp)continue;
   const unit=document.getElementById('unit'+enemy.i);
   if(!unit||unit.classList.contains('infinityStopped'))continue;
   const delay=lastHit.get(enemy.i)??flight.impact;
   unit.style.pointerEvents='none';
   setTimeout(()=>{
     if(unit.isConnected)combat.vitals(unit,0,enemy.max,0);
   },delay/effectSpeed());
   for(const label of unit.querySelectorAll('.intent,.plate')){
     const hold=label.classList.contains('plate')?420:0;
     label.animate([{opacity:1},{opacity:0}],{delay:delay+hold,duration:180,fill:'forwards'});
   }
   // Move the wrapper so the sprite's hit recoil can finish independently.
   unit.animate([
     {opacity:1,translate:'0 0',offset:.18},
     {opacity:enemy.infinityRevive ? .28 : 0,translate:'0 5%'}
   ],{delay,duration,fill:'forwards',easing:'ease-in'});
   finish=Math.max(finish,delay+duration);
 }
 return finish;
}
function effectSpeed(){return (game?.lab&&!game.queenTrial&&!game.yatoTrial?window.lab?.speed==="2":fastMotion)?2:1}
// The first submitted mobile frame can still carry the timestamp from
// before the hand was laid out. Start the opening petals, hit cues and
// audio together on a fresh frame. The hand and turn timer stay live even
// if the compositor stops entirely. A new board supersedes the old cast.
function openingRose(flight,cast,actor,events,cardId){
 const stage=main.querySelector('.battle'),start=performance.now();
 let frame=requestAnimationFrame(present),frames=0;
 document.addEventListener('visibilitychange',stop);
 function stop(){
   cancelAnimationFrame(frame);
   document.removeEventListener('visibilitychange',stop);
 }
 function present(now){
   if(!stage?.isConnected||game!==actor||actor.phase!=='battle'||actor.turn!==1||actor.played!==1||document.hidden||!motion)return stop();
   // A callback runs before paint. Give the new hand one actual paint
   // before arming its effects, plus one retry for an old frame timestamp.
   frames++;
   if(frames===1||frames===2&&(now<start||performance.now()-now>100)){
     frame=requestAnimationFrame(present);
     return;
   }
   stop();
   animate(flight,cast,actor,main,events,cardId);
 }
 return flight.rose.ms;
}
function resolveAction(cardId,target,performer,poker,side,events=game.events,afterCast){
 // A new battlefield can still be waiting for its first frame. If the
 // compositor has fallen behind, the attack can otherwise expire unseen.
 // The card is already spent. Give visuals and audio a chance to start
 // together, but never leave hand updates and turn end waiting on a paint.
 const frameLimit=100;
 const actor=game,stamp=document.timeline?.currentTime;
 if(cardId&&motion&&!document.hidden&&actor.phase==='battle'&&
    (actor.queenForge||actor.steam)&&actor.turn===1&&stamp!=null&&
    performance.now()-stamp>frameLimit&&!matchMedia('(prefers-reduced-motion: reduce)').matches){
   busy=true;
   let presented=false;
   const frame=requestAnimationFrame(present);
   const deadline=setTimeout(present,frameLimit);
   document.addEventListener('visibilitychange',present);
   function present(){
     if(presented)return;
     presented=true;
     document.removeEventListener('visibilitychange',present);
     cancelAnimationFrame(frame);
     clearTimeout(deadline);
     if(game!==actor)return;
     busy=false;
     playAction(cardId,target,performer,poker,side,events,afterCast);
     flushEnd();
   }
   return;
 }
 playAction(cardId,target,performer,poker,side,events,afterCast);
}
function playAction(cardId,target,performer,poker,side,events,afterCast){
 // A forced turn end may arrive in the same receipt as the card that
 // triggered it. Keep the current field until the next sequence starts.
 busy=!!afterCast||game.phase!=='battle';
 const cast=capturePower(events);
 const parts=motion&&game.jeff&&jeffUI.apolloParts(events);
 if(parts){
   const actor=game;
   busy=true;
   jeffUI.playApollo(parts,actor,'#unit-1',cardId,target,cast,()=>game===actor,fadeDefeated)
     .finally(()=>{if(game===actor){busy=false;(afterCast||render)();flushEnd()}});
   return;
 }
 const flight=motion&&throwFX.play(events,'.hero',cardId,target,game,side,poker);
 const removed=flight&&main.querySelectorAll('.foe:not(.infinityStopped)').length>game.enemies.filter(e=>e.hp).length;
 // Last Chord leaves the hand intact. Refresh only the supply now and
 // redraw the battle after the performance, just as for a defeated foe.
 const chord=flight?.card?.lastChord;
 const rite=!busy&&!removed&&!chord?render(false,flight?.card?.jeff?Math.max(0,flight.card.ms-95):0):0;
 const attack=combat.attack(main.querySelector("#unit-1"),game,events,flight,cardId,performer);
 const opening=!busy&&!removed&&flight?.rose&&!flight.rose.compact&&game.first&&game.turn===1&&game.played===1&&
   !document.hidden&&phoneBattle.mobile.matches&&!game.foe?.rematch&&
   !events.some(e=>e[2]==='queen'&&e[1]!=='forgeRose');
 const triggerTime=opening?openingRose(flight,cast,game,events,cardId):animate(flight,cast,game,main,events,cardId);
 const fadeEnd=removed?fadeDefeated(flight):0;
 if(chord){
   const supply=main.querySelector('.lcSupply');
   if(supply)supply.outerHTML=battleSupply(game,true);
 }
 if(effectSpeed()>1)for(const a of document.getAnimations())a.playbackRate=2;
 if(busy||removed||attack||triggerTime||rite){
   const tail=busy?610:flight?.card?0:215;
   const reveal=busy&&flight?.card?.violette?flight.card.end:0;
   const delay=Math.max(attack,triggerTime,fadeEnd,reveal,rite||0,motion?(flight?.impact||0)+tail:0);
   const kgBattle=flight?.kg&&main.querySelector('.battle');
   const finalCut=flight?.kg&&game.phase!=='battle'&&kogaFX.cutFinished;
   if(kgBattle)kgBattle.dataset.kgResolving='';
   busy=true;
   const actor=game;
   // A surviving group is normally redrawn after the last hit. Expose the
   // hand for the forge once the defeated units are clear of the field.
   const forging=removed&&flight?.card?.forge&&game.phase==='battle';
   if(forging)setTimeout(()=>{
     if(game===actor&&game.phase==='battle')render();
   },Math.min(fadeEnd,flight.card.forgeAt)/effectSpeed());
   setTimeout(async()=>{
     if(finalCut)await finalCut;
     if(game!==actor)return;
     if(kgBattle)delete kgBattle.dataset.kgResolving;
     busy=false;
     if(afterCast)afterCast();
     else if(chord||removed&&!forging||game.phase!=='battle')render();
     flushEnd();
   },delay/effectSpeed());
 }
}
function cancel(){
 if(dialog.open)dialog.close();
 else if(handSelection?.concertOrder&&game?.concert?.offer)handSelection.cancel();
 else if(selected>=0||handSelection&&!game.wheelPending){render()}
 else if(!busy&&(game?.elias||game?.steam)&&game.phase==='battle'&&eliasUI.showing(game))eliasUI.discard();
 else if(!busy&&game?.bj)sumireUI.disarm();
}
document.addEventListener('contextmenu',ev=>{ev.preventDefault();cancel()});
document.addEventListener('keydown',ev=>{if(ev.key==='Escape'){ev.preventDefault();cancel()}});
// The animation may replace the button between pointerdown and click.
document.addEventListener('pointerdown',ev=>{
 if(!busy||!ev.isPrimary||ev.button!==0)return;
 const button=ev.target.closest('[data-do="end"]');
 if(button)requestEnd(button);
});
document.addEventListener('click',ev=>{
 // The trait is a shortcut to enemy info inside the unit's status button.
 const b=ev.target.closest('button,.trait[data-do]');
 if(!b||!b.dataset.do)return;
 const [cmd,arg]=b.dataset.do.split(':');
 if(cmd==='eventChoice'){
   if(!game?.eventPick||busy||b.disabled||dialog.open)return;
   if(game.coop)return online.send('eventChoice',+arg);
   if(game.eventChoice(+arg)){gameAudio.play('confirm');resolveAction()}
   return;
 }
 if(cmd==='guideChoice'){
   if(!game?.guidePending||busy||b.disabled||dialog.open)return;
   if(game.coop)return online.send('guideChoice',+arg);
   if(game.guideChoice(+arg)){gameAudio.play('confirm');resolveAction()}
   return;
 }
 if(cmd==='labChoice'){
   if(!game?.labPending||busy||b.disabled||dialog.open)return;
   if(game.coop)return online.send('labChoice',arg);
   if(game.labChoice(arg)){gameAudio.play('confirm');resolveAction()}
   return;
 }
 if(cmd==='unitEffects'&&game?.concert?.live&&!dialog.open&&!busy&&!document.body.classList.contains('aiming')){
   const badge=ev.target.closest('[data-ls-family]');
   if(badge)return concertUI.help(game,badge.dataset.lsFamily);
 }
 if(game?.elias&&eliasUI.picking(game)&&['elPick','elCancel','elConfirm','discard','end','redraw'].includes(cmd))return eliasUI.pickAction(cmd,+arg);
 if((game?.wheelPending||handSelection)&&['play','held','end'].includes(cmd))return;
 if(cmd.startsWith('qf')&&!b.disabled)return queenForgeUI.act(cmd,arg);
 if(cmd==='bjTarget'&&!busy&&(ev.target.closest('.plate')||b.getAttribute('aria-pressed')==='true'))return showUnitEffects(b);
 if(cmd.startsWith('bj'))return sumireUI.command(cmd,arg,b);
 if(cmd==='play'&&game?.bj&&selected<0&&!busy&&!pendingEnd&&!dialog.open&&!b.disabled&&
    !main.querySelector('.dealing')&&cards[game.hand[+arg]]?.owner==='sumire')return sumireUI.open(+arg,b);
 if(cmd==='play'&&game?.queenForge&&selected<0&&!busy&&!pendingEnd&&!dialog.open&&!b.disabled&&
   !main.querySelector('.dealing')&&cards[game.hand[+arg]]?.qf)return queenForgeUI.select(+arg);
 if(cmd==='play'&&game?.koga&&cards[game.hand[+arg]]?.owner==='koga'&&selected<0&&!busy&&!pendingEnd&&
    !dialog.open&&!b.disabled&&!main.querySelector('.dealing')&&game.canPlay(+arg))return kogaUI.select(+arg);
 if(cmd==='play'&&game?.yato&&selected<0&&!busy&&!pendingEnd&&!dialog.open&&!b.disabled&&
    !main.querySelector('.dealing')&&cards[game.hand[+arg]]?.flip&&game.canPlay(+arg))return yatoUI.choose(+arg);
 // Touch taps inspect the card. Drag release still opens the duet choice.
 if(phoneBattle.mobile.matches&&ev.detail&&['play','held','elUse'].includes(cmd)&&b.closest('.hand'))return;
 if(cmd==='play'&&game?.rime&&selected<0&&!busy&&!pendingEnd&&!dialog.open&&!b.disabled&&
   !main.querySelector('.dealing')&&[rimeKit.slash,rimeKit.finish].includes(game.hand[+arg])&&game.canPlay(+arg))
   return cardCast.select(b,true);
 if(cmd==='held'&&game?.phase==='battle'&&game.duet&&selected<0&&!busy&&!pendingEnd&&!dialog.open&&
    !main.querySelector('.dealing')&&game.reserve[+arg]===duetKit.finale)
   return duetUI.choose(+arg,cards[duetKit.finale],true);
 if(cmd==='play'&&game?.phase==='battle'&&game.duet&&selected<0&&!busy&&!pendingEnd&&!dialog.open&&
    !main.querySelector('.dealing')&&cards[game.hand[+arg]]?.actor===2&&game.canPlay(+arg))return duetUI.choose(+arg,cards[game.hand[+arg]],false);
 if(['play','held','return','enemy','pickSlot','confirmPick'].includes(cmd))return;
 if(cmd==='end')return requestEnd(b);
 if(busy||b.disabled||b.getAttribute('aria-disabled')==='true')return;
 if(['jfInfo','jHistory','jeffChoice','rematch','duelContinue'].includes(cmd))return jeffUI.action(cmd,arg);
 if(cmd==='seedStart'&&!document.querySelector('#seedInput').reportValidity())return;
 if(cmd==='visit'&&(main.querySelector('.inking')||!game.options.includes(+arg)))return;
 if(cmd==='home')gameAudio.stopEffects();
 if(cmd!=='sound'&&cmd!=='rqVerdict')gameAudio.play((cmd==='start'||cmd==='resume')&&b.closest('.title')?'start':'confirm');
 if(cmd==='visit'&&(motion||(!game.floor&&!(game.sector>1)&&!game.coop)))return selectDestination(b.closest('.city'),arg);
 if(cmd==='choose'&&dialog.open)dialog.close();
 if(cmd==='offerUpgrades')return showOfferUpgrades(game,+arg);
 if(cmd==='rqTerms')return queenUI.rewards(game);
 if(cmd==='rqVersion')return queenUI.version(b,arg);
 if(window.online?.duo&&online.command(cmd,arg))return;
 if(cmd==='supplyInfo'||cmd==='awakeInfo')return journey.info(game,cmd==='awakeInfo');
 if(cmd==='redraw'){dialog.close();return journey.commit('redraw')}
 if(cmd==='deck'&&game?.queenTrial)return queenForgeUI.deck();
 if(cmd==='deck')return showDeck(game,+arg);
 if(cmd==='deckCard')return showDeckCard(game,+arg);
 const piles={draw:'山札（順不同）',discard:'捨て札',gone:'廃棄'};
 if((game?.elias||game?.steam)&&game.phase==='battle'&&(cmd==='discard'||cmd==='elUse')){
   if(pendingEnd||dialog.open||handSelection||selected>=0||game.wheelPending||main.querySelector('.dealing'))return;
   if(cmd==='discard')return eliasUI.discard();
   if(eliasUI.showing(game))return eliasUI.use(+arg);
   return;
 }
 if(piles[cmd]){
   const list=game[cmd].slice();
   if(cmd==='draw')list.sort();
   const pending=cmd==='discard'&&game.rime?.turn.deferred;
   const content=list.length?'<div class="list">'+list.map(id=>tile(id)).join('')+'</div>':'<p>カードはありません</p>';
   const later=pending?.length?'<h4>ターン終了時に捨て札へ　'+pending.length+' 枚</h4><div class="list">'+pending.map(id=>tile(id)).join('')+'</div>':'';
   return modal(piles[cmd]+'　'+list.length+' 枚',content+later);
 }
 switch(cmd){
 case 'ascentInfo':ascentInfo();break;
 case 'nextBoss':if(game.nextBoss())render();break;
 case 'foes':bestiary(arg);break;
 case 'zenUse':zenUI.use(arg);break;
 case 'foe':enemyInfo(encounters[arg]?.mutation||encounters[arg]?.broadcast||encounters[arg]?.rail||encounters[arg]?.city||encounters[arg]?.sea||encounters[arg]?.zen||encounters[arg]?.rematch?arg:+arg,Number(b.dataset.form));break;
 case 'relics':showRelics(arg==='all');break;
 case 'catalog':library(...(arg?arg.split(','):[game?.key||'chain']));break;
 case 'inspect':inspectCard(...arg.split(','));break;
 case 'help':help();break;
 case 'unitEffects':showUnitEffects(b);break;
 case 'padHelp':padPanel.guide(document.body.dataset.padLayout);break;
 case 'padConfig':padPanel.config();break;
 case 'rqHelp':queenUI.help(game);break;
 case 'rqVerdict':queenUI.commit({kind:arg});break;
 case 'rqPick':queenUI.commit({kind:'pick',slot:Number(arg)});break;
 case 'passive':if(game.queenForge)queenForgeUI.detail(game);else if(game.queen)queenUI.help(game);else if(game.concert)concertUI.help(game);else if(game.koga)kogaUI.help();else help();break;
 case 'lcQueue':concertUI.reserve(game);break;
 case 'lcFull':concertUI.toggle(game);break;
 case 'lcHelp':concertUI.help(game);break;
 case 'lcLastChord':concertUI.playLastChord();break;
 case 'kgHelp':kogaUI.help();break;
 case 'kgAction':kogaUI.open(arg);break;
 case 'sound':
   sound=!sound;
   journal.write('sound',sound);
   gameAudio.load(sound);
   if(sound){gameAudio.unlock();gameAudio.play('confirm')}
   if(!game?.coop)window.online?.sync();
   settings();break;
 case 'motion':if(!motion){motion=true;fastMotion=false}else if(fastMotion)motion=false;else fastMotion=true;
   if(!game?.lab){journal.write('motion',motion);journal.write('fastMotion',fastMotion)}
   if(game?.phase==='battle'&&!game.lab){
     gameAudio.scene(game);
     if(motion)battleArt.upcoming(game);
   }
   if(!game?.coop)window.online?.sync();
   document.body.classList.toggle('still',!motion);settings();break;
 case 'settings':settings();break;
 case 'quit':modal('タイトルに戻りますか？',btn('home','タイトルに戻る')+btn('close','続ける'));break;
 case 'home':dialog.close();if(window.online?.duo)online.leave();else title();break;
 case 'yaHelp':yatoUI.help(game);break;
 case 'yaOffer':modal('返し刃　／　表技と裏技',yatoUI.compare(arg)+btn('choose:'+arg,'獲得','primary')+btn('close','戻る'));break;
 case 'focusHero':selectHero(arg);break;
 case 'startingDeck':rosterStartingDeck(arg,b.dataset.returnCard);break;
 case 'start':roster();break;
 case 'opening':opening(+arg);break;
 case 'gift':game.takeGift(arg);render();break;
 case 'showGifts':aliceGifts(game);break;
 case 'records':journal.show();break;
 case 'personal':journal.personal();break;
 case 'collection':journal.collection();break;
 case 'replay':journal.replay(+arg);break;
 case 'share':journal.share(+arg);break;
 case 'daily':{
   const today=new Date();
   const seed=today.getFullYear()*10000+(today.getMonth()+1)*100+today.getDate();
   dialog.close();roster();main.dataset.seed=seed;break;
 }
 case 'export':journal.download(arg);break;
 case 'seed':modal('シード指定','<p>0 ～ 4294967295 の整数を入力してください。</p><input id="seedInput" type="number" min="0" max="4294967295" required value="'+(game?.seed??0)+'"> '+btn('seedStart','キャラクター選択')+btn('daily','今日のシード'));break;
 case 'seedStart':{
   const input=document.querySelector('#seedInput');
   if(input.reportValidity()){dialog.close();roster();main.dataset.seed=input.valueAsNumber}
   break;
 }
 case 'resume':return resumeRun(b);
 case 'hero':case 'newRun':{
   const level=Number(document.querySelector('#level')?.value??game?.difficulty??0);
   const seed=main.dataset.seed===undefined?undefined:Number(main.dataset.seed);
   if(cmd==='hero'&&journal.current()?.save){
     const what='保存中のラン';
     modal(what+'を上書きしますか？',btn('newRun:'+arg,'新しく開始','primary')+btn('close','戻る'));break;
   }
   dialog.close();
   game=journal.begin(arg,seed,level);
   delete main.dataset.seed;render();break;
 }
 case 'cancel':case 'close':cancel();break;
 case 'alOffer':modal('剣技と炎技',alcorCompare(arg)+btn('choose:'+arg,'獲得','primary')+btn('close','戻る'));break;
 case 'skip':case 'choose':game.choose(arg);render();break;
 default:cityCommand(game,cmd,arg);
 }
});
title();

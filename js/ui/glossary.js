'use strict';
const glossary={
 'メガーロス！':'神器を3種類錬成すると自動発動。錬成数が1以下になると解除。発動中は雷を使うたびにライトニング5が発動。',
 '威光':'神器が手札にあるだけで効果を発揮します。カードを使う必要はなく、手札を離れると威光は失われます。',
 '錬成':'神器を作成し手札に加える。初期状態では3種類まで保留できる。3種類錬成すると「メガーロス！」になる。',
 '神器':'手札にある間は「錬成」と表示され、使用すると廃棄されます。重複錬成時は原則として使用時の効果だけが発動します。',
 '帯電':'次に使う雷攻撃カードの全ヒットに帯電の数値を加算する。帯電はカード1枚につき1回だけ全て消費する。雷を使うと帯電1を得る。獲得量の記載がある場合はその数値だけ得る。ターンをまたいで持ち越せる。',
 'ライトニング':'ランダムな敵1体に数字分の固定ダメージ。ライトニング7なら1回につき7ダメージ。カードの使用回数には含まれない。',
 霊体化:'通常攻撃・貫通・必殺技・効果を含む全ダメージが1回につき最大1になります。傷は蓄積しますが、霊体化中は傷による撃破が無効です。装置は対象外です。',
 エセリアル:'ターン終了時に手札に残っていると、保留していても廃棄されます。先に捨て札に送れば廃棄されません。',
 共鳴:'演者を交代すると1増加。5で合体技を保留し、2エネルギーと共鳴5で発動します。',
 呼応:'毎ターン最初の交代で1枚引きます。前ターンの最後の演者も判定に含めます。',
 掛け合い:'交代時に待機中の効果を発動。待機がなければ交代先のカードの掛け合いを即発動し、次に持ち越しません。毎ターン最初の掛け合いで2ブロックを得ます。共演と合体技を挟んでも維持します。',
 独奏:'直前と同じ演者で独奏付きカードを使うと追加効果が発動し、その演者が追奏を1得ます。',
 追奏:'戦闘中は持ち越し。相方の直接攻撃で全消費し、1につき基本2ダメージ。全体攻撃は各敵に、多段でも1回だけ追撃。二重奏と攻撃型の合体技は二人分を消費します。',
 音紋:'起爆するまで残ります。自分の音紋1個につき3ダメージ。',
 スキル:'ブロック、強化、ドロー、物体や氷弾の生成などを行うカードです。攻撃カードを指定する効果の対象にはなりません。',
 保留枚数:'手札に保留した氷弾の数です。合成氷塊も1枚として数えます。',
 持越:'通常は消えるブロックの一部を、次のターン開始時にも残します。半分の場合は端数を切り捨てます。',
 反撃:'敵の攻撃に応じてダメージを返します。夜刀は抜刀反撃で反撃できます。',
 無明一閃:'12ブロックを得て、次の攻撃を受けた後に大居合で反撃します。',
 天眼開放:'属性を問わず死線を2本、強化後は3本まで切断します。',
 大居合:'次の1ヒットを受けた後、'+combatRules.iaiBase*combatRules.voidScale+'ダメージ。陰'+combatRules.voidNeed+'以上で'+combatRules.iaiBoost*combatRules.voidScale+'ダメージ。',
 継続ダメージ:'敵の行動直前に発生するダメージ。拘束によるダメージは敵のブロックを無視します。',
 生成:'戦闘中だけ使えるカードを追加します。物体も氷弾も手札に加わります。',
 即席防壁:'物体を1枚廃棄し、基本ブロックに物体の攻撃力を加えた分のブロックを得ます。投擲の強化も加算されます。物体のコストは不要です。',
 ブロック:'受けるダメージを数値分だけ肩代わりします。残りは原則、次の自分のターン開始時に消えます。',
 ブロック無視:'ブロックを減らさず、直接HPを削ります。装甲破壊の条件は満たせません。',
 エネルギー:'カードを使うための資源。毎ターン基本3に戻り、余りは持ち越せません。',
 コスト:'カードの使用に必要なエネルギー。左上の数字が現在の消費量です。',
 時間加速:'カードの効果で山札から引いたその1枚だけ、このターン中は矢印の右のコストになります。初手・ターン開始時・異常物品によるドローは対象外です。',
 ドロー:'山札から手札にカードを引きます。山札が尽きると捨て札を混ぜて補充します。',
 手札:'通常は上限10枚。氷弾は別に5枚まで保留できます。ターン終了時に保留以外のカードは捨て札に移ります。',
 山札:'ここからカードを引きます。空になると捨て札を混ぜて山札に戻します。',
 捨て札:'使用済みのカード（廃棄・パワーを除く）とターン終了時に保留しなかった手札が移ります。山札を補充するときに再び使えます。',
 廃棄:'この戦闘中、山札の補充に含まれません。デッキに入っていたカードは次の戦闘で戻ります。',
 パワー:'使うとカードが消滅し、戦闘終了まで効果が続きます。発動中の効果はHP下のアイコンで確認できます。次の戦闘ではデッキに戻ります。',
 異常物品:'持っているだけで効果を発揮します。宝箱やイベント、強敵の撃破、ショップなどで入手し、今回のラン中は有効です。',
 物体:'投擲に使うカード。即席防壁で選ぶと、物体の攻撃力が基本ブロックに加算されます。',
 攻撃力:'攻撃の基準となる威力です。物体の場合、投擲の強化を含む攻撃力が即席防壁のブロックにも反映されます。',
 投擲:'物体のコストを支払い、敵にダメージを与えます。使った物体は廃棄されます。',
 拘束:'敵の行動直前にブロックを無視して拘束値分のダメージを与え、拘束が1減ります。紫の斜線は鎖の共鳴を含む次のダメージです。',
 連射:'鎖槍の発射本数。初期は1本で、発射カード1枚ごとに＋1、最大5本。ほかのカードを挟んでも維持し、ターン終了でリセットします。',
 鎖槍:'威力 × 連射数の連続攻撃。単体攻撃で撃破すると残りは別の敵へ向かいます。縛鎖穿ちは命中先が拘束中なら威力が上がります。',
 血液:'紅牙がHPを失うと、失った分だけ獲得します。上限は20。自傷でも増え、血液を消費する技に使えます。',
 自傷:'自分のHPを直接消費します。ブロックは減らず、失ったHPは血液になります。',
 獣化:'HPが半分以下になるか、獣化するカードを使うと一部のカードが強化されます。回復しても戦闘終了まで続き、次の戦闘では開始時のHPで再判定します。',
 闘争本能:'このカード自体の自傷は、そのカードの成長に含みません。発動後に自傷でHPを失うたびに1回数えます。進捗はターンをまたぎ、複数枚は個別に成長します。',
 敏捷:'カードで得るブロックが数値分増減します。獲得量の下限は0です。',
 筋力:'戦闘中、攻撃の各ヒットに数値分のダメージを加えます。',
 傷:'敵のHPが傷の値以下になると即座に撃破します。傷はターン経過や傷を参照する攻撃では減りません。HPゲージ左の金色が傷の範囲です。',
 咆哮:'戦闘中、自傷するたびに表示値だけ筋力が上がります。',
 保留:'ターン終了時に捨てず手札に残します。氷弾は通常の手札上限とは別に最大5枚。ターン開始時に1段階成長し、敵へのドラッグで無料発射できます。合成氷塊は成長しません。',
 凍結:'1段階ごとに攻撃の威力が'+combatRules.frostPercent+'％上昇。攻撃ごとに'+combatRules.frostLoss+'減少。上限の'+combatRules.frostLimit+'では砕氷して0に戻ります。連撃はまとめて1回、再演は別の攻撃として数えます。',
 砕氷:'凍結'+combatRules.frostLimit+'で攻撃すると、その攻撃の全ヒットが'+frostMultiplier(combatRules.frostLimit)+'倍になり、凍結が0に戻ります。',
 合成氷塊:'左から2個を合成した氷塊。威力は合計の1.5倍で、これ以上成長しません。',
 残響:'次の攻撃を追加コストなしでもう一度実行します。ターン終了時に消えます。',
 再演:'攻撃の効果をコストを払わずに再実行します。再演した分は攻撃履歴に追加されません。',
 吹雪:cards.blizzard.desc,
 構え:'陰と陽は各'+combatRules.stanceLimit+'まで。上限の間は対応する奥義をターンをまたいで保留し、使用時にそのゲージを0にします。両方が上限なら天地開闢に合体し、使用時に両方を0にします。',
 陰の構え:'防御で獲得。抜刀反撃は陰'+combatRules.iaiNeed+'で'+combatRules.iaiBoost+'、大居合は陰'+combatRules.voidNeed+'で'+combatRules.iaiBoost*combatRules.voidScale+'。足りないときは'+combatRules.iaiBase+'、'+combatRules.iaiBase*combatRules.voidScale+'。',
 陽の構え:'攻撃で獲得。抜刀時に陽'+combatRules.iaiNeed+'以上で'+combatRules.iaiBoost+'ダメージ。不足時は'+combatRules.iaiBase+'ダメージ。',
 '玄月・黒龍護身':'陰'+combatRules.stanceLimit+'で生成。上限の間は次のターンにも保留。'+cards.moonGuard.desc,
 '烈日・白龍一閃':'陽'+combatRules.stanceLimit+'で生成。上限の間は次のターンにも保留。'+cards.sunStrike.desc,
 天地開闢:cards.eclipse.desc+'陰陽がともに上限の間は保留。二刀流・剣舞の対象外。',
 居合:'構えに応じて威力が増す抜刀攻撃。基本威力15以上の単発攻撃の死線を切断。',
 体術:'防御の死線を切断。ダメージは敵のブロックで軽減されます。',
 刀:'基本威力14以下の単発攻撃の死線を切断。二刀流や剣舞の効果が乗ります。',
 二刀流:'この戦闘中、1枚ごとに刀と居合の各攻撃が1ヒット増えます。体術は対象外です。',
 剣舞:'このターン、刀と居合が命中するたびに表示値分のブロックを得ます。',
 抜刀反撃:'次の1ヒットを受けた後、'+combatRules.iaiBase+'ダメージ。陰'+combatRules.iaiNeed+'以上で'+combatRules.iaiBoost+'ダメージ。ブロックを超えた分はHPが減ります。',
 弱体:'受けるダメージが25％増えます。各ヒットで端数を切り捨ててからブロックを引きます。HPの支払いは対象外。数字は残りターン数です。',
 状態異常:'戦闘中だけ存在する妨害カード。捨て札や廃棄の対象にできます。',
 脱力:'攻撃力を各ヒットごとに25％減らします。数字は残りターン数。ブロックや強化でも1ターン経過します。',
 看破:'対象の予告の死線を復元し、山札から引きます。',
 魔眼:'予告に合う攻撃で深紅の死線を1本切断。連撃を1発でも完全防御すると自由死線＋1。敵ごとに3本切断で死点穿ちを保留。',
 死線:'刀・居合・体術の指定に合わせて切断。強化の予告は任意の攻撃で切断可能。予告の死線は毎ターン更新。',
 自由死線:'属性を問わず切断可能。対応する予告の死線があればそちらを優先。切断するまで残り、重複可能。',
 死点穿ち:'基本威力は切断数3で20、5で55、8で145。上限なし。使用時に対象の切断数だけ0に戻します。',
 連撃ブロック:'連撃を1発以上完全に防ぐと、その敵の自由死線を1本露出。'
};
Object.assign(glossary,{抜刀:glossary.居合,

 時間固定:'時間転移で選んだ手札を次ターンまで残し、そのターンは0コストにします。時間加速を持つカードは加速状態になります。氷弾の保留枠は使いません。',周辺探索:'毎ターン開始時に瓦礫を1枚生成します。',
 超再生:'失ったHPを血液に変え、戦闘に勝利するとHPを11回復します。'});
for(const id of ['rock','road','wire','auto','cargo']){
 const c=cards[id];
 glossary[c.name]='物体カード　コスト '+c.cost+' ／ 基本攻撃力 '+c.atk+'。'+c.desc;
}
iceIds.forEach((id,i)=>{
 const c=cards[id],next=cards[iceIds[i+1]];
 glossary[c.name]='Lv.'+(i+1)+'　威力 '+c.ice+'。'+(next?'次のターンに'+next.name+'（威力 '+next.ice+'）へ成長します。':'最大まで成長しています。')+'敵へドラッグで無料発射。';
});

// Elias shares some words with other characters, but their effects differ.
const eliasTerms={
 捨て札:'使い終えた通常の札や、手札・山札から捨てた札が集まる場所。エリアスは毎ターン開始時に山札から3枚捨てます。死者の手記で捨て札からカードを使用するたび、ミラの筋力＋3。',
 蘇生:'通常は毎ターン1回、捨て札のカードを押すと表示コストで使えます。使用後は廃棄されます。',
 フラッシュバック:'捨て札で緑に光るカードを押すと、蘇生より優先して発動します。蘇生回数は消費しません。使用後は廃棄されます。',
 消滅:'この戦闘の間、廃棄の山に移ります。山札を作り直しても戻りません。戦闘が終わるとデッキに戻ります。',
 埋葬:'山札から捨て札に移ったときに発動します。死者の手記があれば、発動するたびにミラの筋力＋3。手札から捨てた場合は発動しません。',
 魂:'3コストの状態異常。手札から使うと5ブロックを得て、ミラの筋力＋1。使用後に廃棄します。「魂の供給」などで廃棄するとミラの筋力＋3。',
 ミラ:'初期筋力5。ターン終了時にランダムな敵1体へ筋力分のダメージ。筋力が10、20、30、50に達すると姿が変わります。強化は戦闘中持続します。',
 ミラの筋力:'ミラの攻撃の基本ダメージ。強化に使うカードは強化後の通常コストを参照し、一時的な割引を除きます。'
};

// Match longer terms first so 自傷 and 二刀流 stay intact. Skip markup in UI fragments.
const keywords=new RegExp('<[^>]+>|(?:ライトニング|帯電)[0-9０-９]+|'+Object.keys(glossary).sort((a,b)=>b.length-a.length).join('|'),'g');
const eliasKeywords=new RegExp('<[^>]+>|'+Object.keys(eliasTerms).sort((a,b)=>b.length-a.length).join('|')+'|'+keywords.source,'g');
function activeEliasTerm(term){
 if(game?.phase==='battle'&&game.elias){
  if(term==='魂'&&eliasKit.soulCard(game)!==cards.elSoul)return '3コストの状態異常。'+eliasKit.soulCard(game).desc;
  if(game.elias.severed){
   if(term==='ミラ'||term==='ミラの筋力')return '愛の終焉により自動攻撃は停止中。ミラが得る筋力はエリアスが受け取る。';
   if(term==='捨て札')return eliasTerms[term].replace('ミラの筋力','エリアスの筋力');
  }
 }
 return eliasTerms[term];
}
function activeTerm(term){
 const amount=term?.match(/^ライトニング([0-9０-９]+)$/);
 if(amount)return 'ランダムな敵1体に固定'+amount[1].normalize('NFKC')+'ダメージ。カードの使用回数には含まれない。';
 const charge=term?.match(/^帯電([0-9０-９]+)$/);
 if(charge)return 'このカードで帯電'+charge[1].normalize('NFKC')+'を得る。次の雷攻撃の全ヒットに帯電分を加算し、全て消費する。';
 const key=game?.awake;
 if(key==='jeff0'&&term==='帯電')return glossary.帯電+'《残響雷》による帯電を除き、《雷神の心臓》で帯電を合計2得るたびにライトニング10を2回発動。毎ターン初回は2回とも敵全体に命中する。';
 if(key==='chain2'&&term==='連射')return '鎖槍を発射するたびに＋1、最大8本。次ターンも本数を維持し、毎ターン最初の鎖槍のコストが1減ります。';
 if(key==='chain1'&&term==='拘束')return '付与量＋2、付与時に3ブロック。敵の行動前に拘束値とその半分（切り捨て）の合計を与え、拘束が1減ります。';
 if(key==='kanade2'&&term==='共鳴')return '演者を交代すると1増加。共鳴4と2エネルギーで合体技を発動。各戦闘の初回は攻撃型と防御型を同時に使います。';
 if(key==='kanade1'&&term==='音紋')return '付与量＋2。起爆で音紋数×4.5（切り捨て）のダメージを与え、他の敵にもその半分を与えます。';
 if(key==='ice1'&&['凍結','砕氷'].includes(term))return '凍結1段階ごとに威力＋'+combatRules.frostPercent*1.5+'％。上限で攻撃すると砕氷し、凍結が'+Math.floor(combatRules.frostLimit/2)+'残ります。毎ターン2回までエネルギー＋1。';
 return glossary[term];
}
function terms(text,owner){
 const elias=owner==='elias';
 return text.replace(elias?eliasKeywords:keywords,word=>{
  if(word.startsWith('<'))return word;
  const scoped=elias&&Object.hasOwn(eliasTerms,word);
  return '<u data-term="'+word+'"'+(scoped?' data-elias-term':'')+'>'+word+'</u>';
 });
}

function setupTooltips(){
 const tip=document.createElement('div');
 tip.id='termTip';
 tip.setAttribute('role','tooltip');
 const heading=document.createElement('strong'),body=document.createElement('div');
 tip.append(heading,body);
 let current;
 function hide(){
   current?.removeAttribute('aria-describedby');
   current=null;
   tip.remove();
 }
 function show(node){
   hide();
   if(!node)return;
   const foe=encounters[node.dataset.foe];
   const item=relics[node.dataset.relic];
   if(node.classList.contains('ailIntent')){
     heading.textContent=node.textContent;
     body.textContent=node.dataset.hint;
   }else if(node.dataset.status||node.dataset.power||node.hasAttribute("data-eye-cuts")){
     heading.textContent=node.dataset.title;
     body.textContent=node.dataset.hint;
   }else if(item){
     heading.textContent=rarityName(item.id)+'　'+item.name;
     body.textContent=item.desc+node.dataset.hint;
   }else{
     heading.textContent=foe?foe.trait:node.dataset.term;
     const blood=node.closest('.bloodSeal');
     if(blood)heading.textContent+='　'+blood.dataset.value+' / 20　累計消費 '+blood.dataset.spent;
     body.textContent=foe?foe.rule+' '+foe.tip:node.hasAttribute('data-elias-term')?activeEliasTerm(node.dataset.term):activeTerm(node.dataset.term);
   }
   current=node;
   node.setAttribute('aria-describedby',tip.id);
   (node.closest('dialog')||document.body).append(tip);
   const box=node.getBoundingClientRect(),card=node.closest('.card')?.getBoundingClientRect();
   const w=tip.offsetWidth,h=tip.offsetHeight,gap=12;
   const clamp=(x,max)=>Math.max(gap,Math.min(max-gap,x));
   let x=box.left+(box.width-w)/2,y=box.top-h-gap;
   if(card&&card.right+w+2*gap<innerWidth)x=card.right+gap;
   else if(card&&card.left>w+2*gap)x=card.left-w-gap;
   else if(y<gap)y=box.bottom+gap;
   if(card&&(x>box.right||x+w<box.left))y=box.top+(box.height-h)/2;
   tip.style.left=clamp(x,innerWidth-w)+'px';
   tip.style.top=clamp(y,innerHeight-h)+'px';
 }
 const selector='[data-status],[data-eye-cuts],[data-term],[data-foe],[data-relic],[data-power]';

 // A hand card rises under a stationary pointer. Only actual pointer movement
 // should change the selected word during that transition.
 document.addEventListener('pointermove',e=>{
   const node=e.target.closest(selector);
   if(node!==current)show(node);
 },true);
 document.addEventListener('pointerout',e=>{
   if(!e.relatedTarget&&e.pointerType!=='touch')hide();
 },true);
 for(const event of ['pointerdown','keydown','scroll','close'])document.addEventListener(event,hide,true);
 document.addEventListener('focusin',e=>{
   if(e.target.matches('[data-eye-cuts]'))show(e.target);
 },true);
 document.addEventListener('click',e=>{
   if(document.body.classList.contains('aiming'))return;
   const eye=e.target.closest('[data-eye-cuts]');
   if(eye)show(eye);
 },true);
 window.addEventListener('blur',hide);
 window.addEventListener('resize',hide);
}
setupTooltips();

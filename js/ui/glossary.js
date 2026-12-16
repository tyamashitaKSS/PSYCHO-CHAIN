'use strict';
const glossary={
 スキル:'ブロック、強化、ドロー、物体や氷弾の生成などを行うカードです。攻撃カードを指定する効果の対象にはなりません。',
 保留枚数:'手札に保留した氷弾の数です。合成氷塊も1枚として数えます。',
 持越:'通常は消えるブロックの一部を、次のターン開始時にも残します。半分の場合は端数を切り捨てます。',
 反撃:'敵の攻撃に応じてダメージを返します。紅牙は茨、夜刀は抜刀反撃で反撃できます。',
 無明一閃:'12ブロックを得て、次の攻撃を受けた後に構えを消費し、大居合で反撃します。',
 天眼開放:'このターン、全ての攻撃が会心になります。',
 大居合:'次の1ヒットを受けた後、構えの補正を加えた居合の2倍の威力で反撃し、構えを解除します。',
 継続ダメージ:'敵の行動後に発生するダメージ。拘束によるダメージは敵のブロックを無視します。',
 生成:'戦闘中だけ使えるカードを追加します。物体も氷弾も手札に加わります。',
 確定会心:'弱点の条件や、このターンに会心を出したかどうかに関係なく、威力が1.5倍になります。',
 即席防壁:'物体を1枚廃棄し、基本ブロックに物体の攻撃力を加えた分のブロックを得ます。投擲の強化も加算されます。物体のコストは不要です。',
 ブロック:'受けるダメージを数値分だけ肩代わりします。残りは原則、次の自分のターン開始時に消えます。',
 ブロック無視:'ブロックを減らさず、直接HPを削ります。装甲破壊の条件は満たせません。',
 エネルギー:'カードを使うための資源。毎ターン基本3に戻り、余りは持ち越せません。',
 コスト:'カードの使用に必要なエネルギー。左上の数字が現在の消費量です。',
 時間停止:'カードの効果で山札から引いたその1枚だけ、このターン中は矢印の右のコストになります。初手・ターン開始時・異常物品によるドローは対象外です。',
 ドロー:'山札から手札にカードを引きます。山札が尽きると捨て札を混ぜて補充します。',
 手札:'通常は上限10枚。氷弾は別に5枚まで保留できます。ターン終了時に保留以外のカードは捨て札に移ります。',
 山札:'ここからカードを引きます。空になると捨て札を混ぜて山札に戻します。',
 捨て札:'使用済みのカード（廃棄・パワーを除く）とターン終了時に保留しなかった手札が移ります。山札を補充するときに再び使えます。',
 廃棄:'この戦闘中、山札の補充に含まれません。デッキに入っていたカードは次の戦闘で戻ります。',
 パワー:'使うとカードが消滅し、戦闘終了まで効果が続きます。発動中の効果はHP下のアイコンで確認できます。次の戦闘ではデッキに戻ります。',
 異常物品:'持っているだけで効果を発揮します。強敵の撃破かショップで入手し、今回のラン中は有効です。',
 物体:'投擲に使うカード。即席防壁で選ぶと、物体の攻撃力が基本ブロックに加算されます。',
 攻撃力:'攻撃の基準となる威力です。物体の場合、投擲の強化を含む攻撃力が即席防壁のブロックにも反映されます。',
 投擲:'物体のコストを支払い、敵にダメージを与えます。使った物体は廃棄されます。',
 拘束:'敵の行動後に拘束値分のHPを奪い、拘束が1減ります。',
 連射:'鎖槍の発射本数。初期は1本で、発射カード1枚ごとに＋1、最大5本。ほかのカードを挟んでも維持し、ターン終了でリセットします。',
 鎖槍:'威力 × 連射数の連続攻撃。単体攻撃で撃破すると残りは別の敵へ向かいます。縛鎖穿ちは命中先が拘束中なら威力が上がります。',
 血液:'紅牙がHPを失うと、失った分だけ獲得します。上限は20。自傷でも増え、血液を消費する技に使えます。',
 自傷:'自分のHPを直接消費します。ブロックは減らず、失ったHPは血液になります。',
 獣化:'HPが最大値の半分以下の間、一部のカードに追加効果が付きます。',
 闘争本能:'このカード自体の自傷は、そのカードの成長に含みません。発動後に自傷でHPを失うたびに1回数えます。進捗はターンをまたぎ、複数枚は個別に成長します。',
 筋力:'戦闘中、紅牙の攻撃の各ヒットに数値分のダメージを加えます。',
 茨:'攻撃を受けるたび、各ヒットに対して数値分のダメージを返します。完全に防いでも発動します。',
 傷:'敵が攻撃した後に傷の値だけHPを奪い、傷が1減ります。ブロックや強化だけのターンには発動しません。',
 猛毒:'傷が敵の攻撃時に加え、ブロックや強化をした後にも発動します。',
 咆哮:'戦闘中、自傷するたびに表示値だけ筋力が上がります。',
 保留:'ターン終了時に捨てず手札に残します。氷弾は通常の手札上限とは別に最大5枚。ターン開始時に1段階成長し、クリックかドラッグで無料発射できます。合成氷塊は成長しません。',
 凍結:'1段階ごとに攻撃の威力が20％上昇。5で2倍、10で3倍。1〜9では攻撃ごとに1減少。10では砕氷して0に戻ります。連撃はまとめて1回、再演は別の攻撃として数えます。',
 砕氷:'凍結10で攻撃すると、その攻撃の全ヒットが3倍になり、凍結が0に戻ります。',
 合成氷塊:'左から2個を合成した氷塊。威力は合計の1.5倍で、これ以上成長しません。',
 残響:'次の攻撃を追加コストなしでもう一度実行します。ターン終了時に消えます。',
 再演:'攻撃の効果をコストを払わずに再実行します。再演した分は攻撃履歴に追加されません。',
 吹雪:'毎ターン開始時、敵全体に6ダメージを与え、保留が5枚未満なら氷弾を1枚保留します。',
 構え:'最大4段階。居合の威力が順に＋5、＋12、＋22、＋35となり、抜刀すると解除されます。',
 居合:'構えに応じて威力が増す抜刀攻撃。単発攻撃を予告した敵の弱点です。',
 体術:'ブロックを無視して敵のHPを直接削ります。ブロックを予告した敵の弱点です。',
 刀:'強化を予告した敵の弱点です。二刀流や剣舞の効果が乗ります。',
 二刀流:'この戦闘中、刀と居合のヒット数が2倍になります。体術は対象外です。',
 剣舞:'このターン、刀と居合が命中するたびに表示値分のブロックを得ます。',
 会心:'攻撃の威力が1.5倍。敵の予告にある◇の条件を満たすと、敵ごとに毎ターン1回発生します。',
 抜刀反撃:'次の1ヒットを受けた後、構えを消費して居合で反撃します。ブロックを超えた分はHPが減ります。',
 弱体:'敵には現在と新規のブロックを25％減少。味方には新しく得るブロックだけを25％減少。端数切り捨てで、数字は残りターン数です。',
 脱力:'敵の攻撃力を各ヒットごとに25％減らします。数字は残りターン数。ブロックや強化でも1ターン経過します。',
 看破:'次の攻撃が敵の行動にかかわらず会心になります。',
 看破済:'このターン、この敵への会心は発動済みです。確定会心の効果は引き続き使えます。',
 連撃ブロック:'この敵の連撃を1ヒット以上完全にブロックすると、この敵への次の攻撃で会心を狙えます。'
};
Object.assign(glossary,{抜刀:glossary.居合,
 隙あり:'連撃をブロックしました。この敵への弱点攻撃で会心を狙えます。',弱点看破:glossary.会心,
 時間固定:glossary.保留,周辺探索:'毎ターン開始時に瓦礫を1枚生成します。',
 超再生:'失ったHPを血液に変え、戦闘に勝利すると通常の回復に加えてHPを6回復します。'});
for(const id of ['rock','road','wire','auto','cargo']){
 const c=cards[id];
 glossary[c.name]='物体カード　コスト '+c.cost+' ／ 基本攻撃力 '+c.atk+'。'+c.desc;
}
iceIds.forEach((id,i)=>{
 const c=cards[id],next=cards[iceIds[i+1]];
 glossary[c.name]='Lv.'+(i+1)+'　威力 '+c.ice+'。'+(next?'次のターンに'+next.name+'（威力 '+next.ice+'）へ成長します。':'最大まで成長しています。')+'クリックで無料発射。';
});

// Match longer terms first so 自傷 and 二刀流 stay intact. Skip markup in UI fragments.
const keywords=new RegExp('<[^>]+>|'+Object.keys(glossary).sort((a,b)=>b.length-a.length).join('|'),'g');
function terms(text){
 return text.replace(keywords,word=>word.startsWith('<')?word:'<u data-term="'+word+'">'+word+'</u>');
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
   if(node.closest('.frailBadge')){
     heading.textContent='弱体 ／ 残り '+node.closest('.frailBadge').textContent.match(/\d+/)[0]+'ターン';
     body.textContent='新たに獲得するブロックが25％減少します（端数切り捨て）。既存のブロックと持ち越し分は維持します。';
   }else if(node.dataset.power){
     heading.textContent=node.dataset.title;
     body.textContent=node.dataset.hint;
   }else if(item){
     heading.textContent=item.name;
     body.textContent=item.desc+node.dataset.hint;
   }else{
     heading.textContent=foe?foe.trait:node.dataset.term;
     body.textContent=foe?foe.rule+' '+foe.tip:glossary[node.dataset.term];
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
 const selector='[data-term],[data-foe],[data-relic],[data-power]';

 // A hand card rises under a stationary pointer. Only actual pointer movement
 // should change the selected word during that transition.
 document.addEventListener('pointermove',e=>{
   const node=e.target.closest(selector);
   if(node!==current)show(node);
 },true);
 document.addEventListener('pointerout',e=>{
   if(!e.relatedTarget)hide();
 },true);
 for(const event of ['pointerdown','keydown','scroll','close'])document.addEventListener(event,hide,true);
 window.addEventListener('blur',hide);
 window.addEventListener('resize',hide);
}
setupTooltips();

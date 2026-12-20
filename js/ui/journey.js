'use strict';
const journey=(()=>{
 const skills={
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
   "自傷で得る血液が2倍",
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
 const supplies={
   erase:['記憶消去装置','選んだカード2枚をデッキから削除する。','close'],
   copy:['複製端末','カード1枚を強化状態ごと複製する。','deck'],
   priority:['戦術記録装置','指定した1枚を毎戦闘の初手に含める。そのカードを削除すると効果を失う。','bolt'],
   revive:['緊急蘇生装置','HPが0になると最大HPの40％で復活。ラン中1回。','rest'],
   redraw:['予備兵装','手札をすべて捨て、同じ枚数を引き直す。各戦闘1回。','map'],
   repair:['携帯型修復装置','休憩所で異なる行動を2つ選べる。','relic']
 };
 function supplyData(g,k){
   if(!g.compact)return supplies[k];
   const r=relics['kuze_'+k];
   return [r.name,r.desc,supplies[k][2]];
 }
 const advice={
   chain:'鎖だけじゃなく、街ごと武器にできそうだな。お前ならどう戦う？',
   blood:'血を操るのか！　その力、まだ先がありそうだな。',
   ice:'氷だけじゃなく、時間まで操れるのか。どこまでやれるか見てみたいな！',
   eye:'その眼には、俺の槍の軌道も見えてるのか？　一本手合わせしたいな！',
   kanade:'息ぴったりだな！　二人なら、どんな音だって響かせられそうだ。',
   alcor:'その剣、炎をまとったらどうなるんだ？　灰まで力にできたりしてな！'
 };
 const art=id=>id==='amane'?'assets/images/awakening/amane.png':'assets/images/awakening/'+id+'.webp';
 const accent=g=>({chain:'#c27aff',blood:'#ff3759',eye:'#ffc449',ice:'#50daff',kanade:'#ff59df',alcor:'#ff8b34'})[g.key];
 const ability=g=>skills[g.key][Number(g.awake.at(-1))];
 const names=['久世 蒼真','八神 久遠'];
 const brotherLines=[
   'あの人、怪我してる時ほどよく喋るのよ。……会ったら、ちゃんと顔色も見てやって。',
   '「すぐ戻る」って言ったの、兄貴の方よ。……こっちはまだ、待ってるってのに。',
   '兄貴のことだから、また誰かを庇って無茶してるんでしょ。……あの馬鹿、今度は誰が助けてくれるのよ。',
   '見かけたら、ひと言でいいから連絡しろって伝えて。……声が聞ければ、それでいいから。'
 ];
 const helpLines=[
   '……ちょっと、手を見せて。…駄目ね。そんな巻き方じゃ、すぐに包帯がほどけるわよ。',
   'その先、足元に気をつけなさいよ。……もう、いいわ。私が照らすから、よく見て。',
   'アンタたち、最後に休んだのはいつ？　……そこ、座って。見張りくらいしてあげる。',
   '礼なら、兄貴を見つけてからにして。……それまでにアンタたちに倒れられちゃ、私が困るのよ。'
 ];
 const itomeLines=[
   'この先は危険です。貴方も傷ついているはず。少し体を見せてください',
   '足を痛めましたか？　どうぞ、私の肩につかまってください。そこの椅子で少し診てみましょう',
   'その手、少し開いてみていただけますか？　……指先が震えていますね。私の力で、少し楽にできると思います',
   'お急ぎなのは分かります。ですが、せめて息が整うまでは、私に貴方の体を支えさせてください',
   '痛むところはありませんか？　ご自分では平気なつもりでも、後からひどく痛むことがあるんです。今のうちに診ておきましょう',
   '……私もつい、無理をしてしまうほうでして。よろしければ、少し休んでいきませんか？　その間に体を診ますから',
   'さっきから、右と左で足音が違いますね。どこか、かばっていませんか？　少し私に見せてください',
   'この先も戦うおつもりなんですね。でしたら、私にも少し手を貸させてください。今の貴方に、無理はさせたくありません',
 ];
 const repairs={
   muscle:['筋繊維再構築','攻撃ダメージ＋4'],
   nerve:['神経伝達加速','毎ターン、最初の攻撃カードの威力が2倍になる。'],
   vision:['動体視力拡張','与ダメージ＋25%'],
   bone:['骨格構造補強','毎ターン開始時にブロックを10獲得する。'],
   circulation:['循環器系修繕','最大HP＋30。戦闘終了時にHPを10回復する。'],
   repair:['生体自動修復','毎ターン終了時にHPを3回復する。'],
   parallel:['脳機能並列化','毎ターンのドロー＋2枚'],
   gravity:['重力負荷軽減','毎ターン、最初に使うカードのコストが0になる。'],
   optimize:['神経系最適化','毎ターンのエネルギー＋1']
 };
 function itomeMenu(g,host){
   const paths=['M6 26L22 4L20 15H30L11 32L14 21H6Z','M18 3L31 8V16Q31 26 18 33Q5 26 5 16V8Z M11 17L16 22L25 12','M2 18H10L15 6L21 30L26 18H34'];
   host.innerHTML=`<div class="giftPanel"><header><strong>鋳留 有吾</strong><span class="line"></span>${btn('deck','デッキ確認')}${toolbar()}</header>
     <h2>身体機能の修繕・拡張</h2><p>ひとつ選択　／　今回の探索終了まで有効</p>
     <div class="giftRow">${g.itomeOffers.map((key,i)=>{
       const [name,detail]=repairs[key];
       return `<button class="giftItem" data-repair="${key}">
         <small>${['攻撃','防御','補助'][i]}</small>
         <svg viewBox="0 0 36 36" aria-hidden="true"><path d="${paths[i]}"/></svg>
         <b>${name}</b><span>${detail}</span><strong>選択する</strong></button>`;
     }).join('')}</div></div>`;
   for(const el of host.querySelectorAll('[data-repair]'))el.onclick=()=>{
     if(!busy)commit('itomeChoice',el.dataset.repair);
   };
 }
 function itomeEncounter(g){
   main.innerHTML=`<section class="encounter itome">
     <div class="itomePortrait"></div><div class="gravityEye" aria-hidden="true"></div>
     <header><b>第3面　${sectorName(g)}</b><span class="line"></span>${btn('deck','デッキ確認')}${toolbar()}</header>
     <button class="conversation"><small>鋳留 有吾　<em>イトメ ユウゴ</em></small><b>「${itomeLines[g.itomeLine]}」</b><span>体を見せる　›</span></button></section>`;
   const host=main.querySelector('.itome'),talk=host.querySelector('.conversation');
   talk.onclick=()=>{
     talk.disabled=true;
     gameAudio.play('confirm');
     if(!motion||matchMedia('(prefers-reduced-motion: reduce)').matches)return itomeMenu(g,host);
     host.classList.add('reacting');
     setTimeout(()=>{if(host.isConnected)itomeMenu(g,host)},750/effectSpeed());
   };
 }
 function encounter(g){
   const kuon=g.phase==='kuon',id=g.phase;
   if(main.querySelector('.encounter.'+id))return;
   if(id==='itome')return itomeEncounter(g);
   const amane=id==='amane';
   const lines=amane?[
     'そこ、動かないで。……髪を少し、かすめるわ。',
     'アンタたちは敵じゃないみたいね。いいわ、情報交換といこうじゃない',
     '私は天音礼生。人を探してるの。',
     '兄貴をどこかで見なかった？そう、一体どこをふらついてるんだか…',
     // Keep both lines stable on resume without consuming combat or reward rolls.
     brotherLines[g.seed & 3],
     helpLines[(g.seed >>> 2) & 3],
     'さっきの一閃、見えた？　懐に入れば、長い剣はかえって邪魔になる。',
     'この光は、アンタたちの技にも宿せるわ。教えられるのはひとつだけ。何がいい？'
   ]:kuon?['おっ、アンタたち、ここまで進んできたのか！','俺は八神久遠。こいつは相棒のハーディスだ。','お互い何かの縁ってことで、ちょっと話さないか？',advice[g.key]]:
     ['……来たか。','この先は、今までとは勝手が違う。','……これ、持っていけ。','礼はいらない。死なれると面倒だからな。'];
   main.innerHTML=`<section class="encounter ${id}" style="background-image:url(${art(id)});--glow:${amane?'#ecabff':kuon?accent(g):'#5cfff6'}">
     <header><b>第${g.sector}面　${sectorName(g)}</b><span class="line"></span>${btn('deck','デッキ確認')}${toolbar()}</header>
     <button class="conversation"><small>${amane?'天音 礼生':names[+kuon]}</small><b></b><span></span></button></section>`;
   const talk=main.querySelector('.conversation');
   let i=0;
   function next(){
     if(i===lines.length)return amane?amaneMenu(g):choices(g);
     talk.querySelector('b').textContent='「'+lines[i++]+'」';
     talk.querySelector('span').textContent=i===lines.length?(amane?'手ほどきを受ける':kuon?'覚醒を選ぶ':'支給品を選ぶ')+'  ›':'次へ  ›';
   }
   next();talk.onclick=()=>{gameAudio.play('confirm');next()};
   if(kuon)skills[g.key].forEach((_,i)=>{new Image().src=art(g.key+i)});
 }
 const lessons={
   forge:['光刃の錬成','固有カードを上位版に変える。',7],
   light:['光の導き','共通アンコモンと共通レアを、それぞれ3枚から1枚ずつ選ぶ。',6],
   training:['戦技の伝授','毎戦闘開始時に筋力＋2、敏捷＋2。',3],
   polish:['剣技の研鑽','デッキから好きなカードを最大3枚まで強化する。',4],
   ward:['光の護り','最大HPと現在HPが15増加。毎戦闘開始時に10ブロックを得る。',0],
   flash:['閃光の追撃','毎ターン最初の攻撃カード使用後、敵全体に8ダメージ。',5]
 };
 function amaneMenu(g){
   const host=main.querySelector('.encounter');
   const {slot,id}=g.forgeTarget();
   const forge=slot<0?'「'+cards[id].name+'」を1枚獲得。':'「'+cards[g.deck[slot]].name+'」を「'+cards[id].name+'」に交換。';
   host.innerHTML='<div class="giftPanel"><header><strong>天音 礼生</strong><span class="line"></span>'+btn('deck','デッキ確認')+toolbar()+'</header>'+
     '<img class="amanePortrait" alt="" src="assets/images/amane.png"><h2>光の手ほどき</h2><p>ひとつ選択</p><div class="giftRow">'+
     g.lessons.map(k=>{
       const [name,desc,i]=lessons[k];
       return '<button class="giftItem" data-lesson="'+k+'"><div class="lessonArt" style="background-position:'+i%4*100/3+'% '+(i<4?0:100)+'%"></div><b>'+name+'</b><span>'+(k==='forge'?forge:desc)+'</span><strong>詳細を見る</strong></button>';
     }).join('')+'</div></div>';
   for(const button of host.querySelectorAll('[data-lesson]'))button.onclick=()=>{
     const k=button.dataset.lesson;
     if(k==='light')return lightPick(g);
     if(k==='polish')return pickSupply(g,k);
     const [name,desc]=lessons[k],c=cards[id];
     modal(name,'<p>'+(k==='forge'?forge:desc)+'</p>'+
       (k==='forge'?'<div class="list">'+tile(id)+(c.pair?tile(c.pair):'')+'</div>':'')+
       '<nav>'+btn('close','選び直す')+'<button class="primary acceptLesson">受け取る</button></nav>');
     dialog.querySelector('.acceptLesson').onclick=()=>{dialog.close();commit('amaneChoice',k,[])};
   };
 }
 function lightPick(g,first){
   const row=g.lightOffers[first?1:0];
   modal('光の導き　'+(first?'2 / 2　共通レア':'1 / 2　共通アンコモン'),
     '<p>'+(first?'「'+cards[first].name+'」と一緒に獲得するカードを選択':'1枚選んでレアの選択へ')+'</p>'+
     '<div class="list">'+row.map(id=>tile(id)).join('')+'</div>'+
     (first?'<button class="backLesson">アンコモンを選び直す</button>':btn('close','戻る')));
   if(first)dialog.querySelector('.backLesson').onclick=()=>lightPick(g);
   dialog.querySelectorAll('.card').forEach((el,i)=>el.onclick=()=>{
     if(!first)return lightPick(g,row[i]);
     dialog.close();commit('amaneChoice','light',[first,row[i]]);
   });
 }
 function choices(g){
   const kuon=g.phase==='kuon',host=main.querySelector('.encounter');
   const options=kuon?skills[g.key]:g.supplies.map(k=>supplyData(g,k));
   host.innerHTML=`<div class="giftPanel"><header><strong>${kuon?g.hero.name:names[0]}</strong><span class="line"></span>${btn('deck','デッキ確認')}${toolbar()}</header>
    <h2>${kuon?'異能覚醒':'久世限定・異常物品'}</h2><p>${kuon?'覚醒する能力':'受け取る支給品'}をひとつ選択</p>
    <div class="giftRow">${options.map(([title,...detail],i)=>`<button class="giftItem" data-index="${i}">
     ${kuon?'<div class="giftArt" style="background-image:url('+art(g.key+i)+')"></div>':'<div class="supplyArt">'+relicIcon('kuze_'+g.supplies[i])+'</div>'}
     <b>${title}</b>${(kuon?detail:detail.slice(0,1)).map(d=>'<span>'+d+'</span>').join('')}
     <strong>${kuon?'覚醒する':'受け取る'}</strong></button>`).join('')}</div></div>`;
   for(const button of host.querySelectorAll('[data-index]'))button.onclick=()=>{
     if(busy)return;
     const index=+button.dataset.index;
     if(kuon){
       if(motion)button.classList.add('chosen');
       commit('awaken',index);
     }
     else pickSupply(g,g.supplies[index]);
   };
 }
 function pickSupply(g,kind){
   const polish=kind==='polish';
   const n=polish?Math.min(3,g.deck.filter(id=>cards[id].upgrade).length):kind==='erase'?2:['copy','priority'].includes(kind)?1:0;
   const selectedSlots=new Set();
   const [name,desc]=polish?lessons.polish:supplyData(g,kind);
   modal(name,'<p>'+desc+'</p>'+(n?'<div class="list supplyList">'+g.deck.map(k=>tile(k)).join('')+'</div>':'')+
     '<nav>'+btn('close','選び直す')+'<button class="primary supplyConfirm">確定</button></nav>');
   const confirm=dialog.querySelector('.supplyConfirm');
   const update=()=>{
     confirm.disabled=polish?!selectedSlots.size:selectedSlots.size!==n;
     confirm.textContent=n?'確定　'+selectedSlots.size+' / '+n:'受け取る';
   };
   dialog.querySelectorAll('.supplyList .card').forEach((el,i)=>{
     if(polish&&!cards[g.deck[i]].upgrade){el.disabled=true;return}
     el.disabled=false;
     el.onclick=()=>{
       if(selectedSlots.has(i))selectedSlots.delete(i);
       else if(selectedSlots.size<n)selectedSlots.add(i);
       else if(n===1){selectedSlots.clear();selectedSlots.add(i)}
       dialog.querySelectorAll('.supplyList .card').forEach((item,j)=>item.classList.toggle('marked',selectedSlots.has(j)));
       update();
     };
   });
   update();
   confirm.onclick=()=>{dialog.close();commit(polish?'amaneChoice':'supplyChoice',kind,[...selectedSlots])};
 }
 function commit(op,arg,slots){
   if(game.coop)return online.send(op,arg,{slots});
   if(game[op](arg,slots)!==false){selected=-1;render()}
 }
 function badges(g){
   const s=g.supply?supplyData(g,g.supply):null;
   const a=g.itome?repairs[g.itome]:g.awake?ability(g):null;
   const lesson=['training','ward','flash'].includes(g.amane)?lessons[g.amane]:null;
   return (lesson?btn('supplyInfo','✦ '+lesson[0],'supplyBadge','title="'+lesson[1]+'"'):'')+(s?btn('supplyInfo',relicIcon('kuze_'+g.supply)+(g.revived?'蘇生済み':s[0]),'supplyBadge','title="'+s[1]+'"'):'')+
    (a?btn('awakeInfo','✦ '+a[0],'awakeBadge','style="--glow:'+accent(g)+'" title="'+a.slice(1).join('。')+'"'):'');
 }
 function info(g,awake){
   if(awake&&g.itome)return modal(repairs[g.itome][0],'<p>'+repairs[g.itome][1]+'</p>');
   if(!awake&&g.amane)return modal(lessons[g.amane][0],'<p>'+lessons[g.amane][1]+'</p>');
   const [name,...details]=awake?ability(g):supplyData(g,g.supply);
   if(!awake)details.pop();
   if(!awake&&g.supply==='priority')details.push(g.priority==null?'指定解除済み':'指定中　'+cards[g.deck[g.priority]].name);
   if(!awake&&g.revived)details.push('使用済み');
   modal(name,details.map(x=>'<p>'+x+'</p>').join('')+
    (!awake&&g.supply==='redraw'&&g.phase==='battle'?btn('redraw',g.redrawn?'使用済み':'手札を引き直す','primary',g.redrawn||!g.hand.length?'disabled':''):''));
 }
 function cut(g,previous){
   if(!motion)return;
   const el=document.createElement('div');
   el.className='awakeningCut';
   el.style.cssText='--glow:'+accent(g)+';--duration:'+3200/effectSpeed()+'ms;--image:url("'+new URL(art(g.awake),document.baseURI).href+'")';
   el.innerHTML='<i></i><i></i><i></i>';
   el.setAttribute('aria-label','異能覚醒　'+ability(g)[0]);
   if(previous){
     previous.inert=true;previous.classList.remove('kuon');
     previous.classList.add('awakeningSource');
     el.prepend(previous);
   }
   main.append(el);busy=true;
   gameAudio.schedule('awakenRise',300);gameAudio.schedule('awakenStrike',1300);
   setTimeout(()=>{el.remove();busy=false},3200/effectSpeed());
 }
 return {encounter,commit,badges,info,cut};
})();

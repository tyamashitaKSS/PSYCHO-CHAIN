'use strict';
// The guide only reads committed moves. All choices, targeting and attacks use the battle UI.
const yatoTrialUI=(()=>{
 const builds=yatoKit.trials;
 const guides={
   sights:{
     tag:'開眼順と秘剣',art:'awakening/another-yato0',thumb:64,
     text:'最初の二つの魔眼は効果が一段上がり、三つ目でさらに5ブロック。花を最後に開き、秘剣の後に花時雨を使うと次のターンも攻撃できる。',
     steps:['yaC02','yaGuard','yaSlash','yaArt3','yaR12']
   },
   focus:{
     tag:'剣技1枚で奥義',art:'awakening/another-yato1',thumb:56,
     text:'最初に2個そろえた印が3個に。深雪で雪崩、二夜月で月影、落英で乱れ桜を出せる。最初の同属性奥義で1枚引く。',
     steps:['yaU15','yaArt0']
   },
   mirror:{
     tag:'返し刃と複製',art:'awakening/another-yato2',thumb:45,
     text:'最初の返し刃で選ばなかった面が、次のターンだけ1コスト安くなる。六花斬の表と裏で、次に使える札を比べてみよう。',
     steps:['yaU04','yaU07','yaArt3'],after:'次のターンに反対の面を使う'
   },
   snow:{
     tag:'防御を火力に',art:'yato/cut-0',thumb:72,
     text:'雪解けで敵の守りを崩し、深雪で雪の印を4個に。ブロックを残したまま雪崩の威力を上げる。',
     steps:['yaU01','yaU15','yaArt0']
   },
   moon:{
     tag:'ドローと追撃',art:'yato/cut-1',thumb:73,
     text:'月の栞で引いた札は1枚まで保留できる。二夜月と月影の追撃は、ターンを終えると同じ敵に命中する。',
     steps:['yaU02','yaU16','yaArt1'],after:'ターン終了で追撃'
   },
   flower:{
     tag:'弱体と連撃',art:'yato/cut-2',thumb:75,
     text:'花穿ちで敵を弱体化。八重桜の表を選ぶと花の印が4個になり、連撃が1回増える。乱れ桜で敵全体を斬る。',
     steps:['yaU03','yaU18','yaArt2']
   },
   nine:{
     tag:'九重雪月花',art:'yato/cut-4',thumb:77,
     text:'残心の雪月花から開始。薄月で増える4個目の月を雪に移す。落英で各印3個以上、剣技4種類がそろい、五奥義をすべて使える。',
     steps:['yaU20','yaR12','yaC07','yaU19','yaArt4']
   }
 };
 function stepName(id){
   const c=cards[id];
   return (id==='yaArt3'?c.name:c.name.split('・').at(-1))+(c.flip?'（表）':id==='yaC07'?'（雪へ）':'');
 }
 function line(key){
   const {steps,after}=guides[key];
   return steps.map(stepName).concat(after||[]).map(s=>'<span>'+s+'</span>').join(' → ');
 }
 function reset(){
   dialog.close();phoneBattle.close();gameAudio.stopEffects();
   pendingEnd=null;selected=-1;handSelection=null;
 }
 function lobby(key){
   if(!Object.hasOwn(builds,key))key=game?.yatoTrial?.build||'sights';
   reset();game=null;gameAudio.scene(null);
   const group=awake=>Object.entries(builds).filter(([,b])=>!!b.awake===awake).map(([k,b])=>{
     const guide=guides[k];
     return btn('ytBuild:'+k,'<i style="background-image:'+battleArt.background('yato/card-'+guide.thumb+'.webp')+'"></i>'+
       '<b>'+b.name+'</b><small>'+guide.tag+'</small>'+icon('arrow'),'','aria-pressed="'+(key===k)+'"');
   }).join('');
   main.innerHTML=`<section class="ytLobby">
     <header>${btn('ytBack','‹ キャラクター選択')}<strong>月城 夜刀　／　アナザー</strong><span class="line"></span>
       <small>通常のセーブ・戦績には反映されません</small></header>
     <div class="ytLayout">
       <div class="ytList"><h1>ビルドプレビュー</h1>
         <h2>覚醒</h2><nav aria-label="覚醒ビルド">${group(true)}</nav>
         <h2>印の組み合わせ　／　覚醒なし</h2><nav aria-label="印のビルド">${group(false)}</nav>
       </div>
       <article aria-live="polite"></article>
     </div>
   </section>`;
   select(key);
 }
 function select(key){
   const b=builds[key],guide=guides[key];
   for(const el of main.querySelectorAll('.ytList button'))el.setAttribute('aria-pressed',el.dataset.do==='ytBuild:'+key);
   main.querySelector('.ytLayout article').innerHTML=`
     <div class="ytArt" style="background-image:${battleArt.background(guide.art+'.webp')}"></div>
     <div class="ytInfo"><h2>${b.name}<small>${guide.tag}</small></h2>${btn('ytDeck:'+key,icon('deck')+'デッキ 16')}</div>
     <p>${guide.text}</p>
     <div class="ytLine"><b>初手の例${b.carry?'　残心 '+yatoUI.marks(b.carry):''}</b>${line(key)}</div>
     <nav class="ytActions">${btn('ytStart:'+key,'固定手札で試す<small>練習相手　HP 500</small>','primary')}
       ${btn('ytRandom:'+key,'ランダム手札で実戦<small>重力干渉者　A0</small>')}</nav>`;
 }
 function start(key,seed){
   reset();
   game=yatoKit.trial(Run,key,seed);
   render();
 }
 function actions(g){
   const {build,guided}=g.yatoTrial;
   return '<nav class="ytActions">'+btn('ytRetry','同じ手札で再戦','primary')+
     (guided?'':btn('ytStart:'+build,'固定手札で試す'))+
     btn('ytRandom:'+build,guided?'ランダム手札で実戦':'手札を変えて再戦')+btn('ytLobby','ビルドを変更')+'</nav>';
 }
 function menu(g){
   const {build,guided}=g.yatoTrial;
   modal(builds[build].name+'　／　'+(guided?'固定手札':'実戦　A0'),
     '<article class="ytMenu"><p>'+guides[build].text+'</p><div class="ytLine"><b>固定手札の例</b>'+line(build)+'</div>'+
     '<p class="pointerOnly">単体技は敵へ、全体技は敵のエリアへ、自分用の札は上へドラッグ。返し刃は先にタップして面を選びます。</p>'+
     '<p class="padOnly">札を選んで対象を決定。返し刃は面を決めてから、同じ札を選んで使います。</p>'+
     '<p>奥義は手札の横から0コストで使えます。余った奥義はターン終了時に消えます。</p></article>'+
     actions(g)+'<nav>'+btn('yaHelp','印と奥義の詳細')+btn('close','戦闘に戻る')+'</nav>');
 }
 function hint(g){
   const {build,guided}=g.yatoTrial;
   if(!guided||g.turn>1)return '';
   const {turn:t,bonus}=g.yato;
   const steps=guides[build].steps;
   const next=steps.find(id=>{
     const c=cards[id];
     return c.ultimate?!t.used.includes(id):!t.techniques.includes(c.code)&&!(c.flip&&t.techniques.includes(c.code+'b'));
   });
   const held=!!cards[next]?.ultimate,i=(held?g.reserve:g.hand).indexOf(next);
   let text;
   if(i>=0&&g.canPlay(i,held)){
     const c=held?g.heldCard(i):g.handCard(i);
     const move=c.flip&&(!c.chosen||c.side)?'タップして表を選択':
       next==='yaC07'&&t.count.月===3?'敵へドラッグ後、雪に移す':
       c.targetMode==='self'?'上へドラッグ':c.targetMode==='area'?'敵エリアへドラッグ':'敵へドラッグ';
     text='次は '+stepName(next)+'<span class="pointerOnly">　'+move+'</span>';
     return btn('ytMenu',text,'ytHint','data-suggest="'+(held?'held:':'play:')+i+'"');
   }else if(bonus.echo)text='ターン終了で「'+cards[bonus.echo].name+'」を手札へ';
   else if(g.reserve.length)text='奥義を0コストで使えます';
   else if(g.yato.shots.length)text='ターン終了で追撃 '+yatoKit.queuedDamage(g)+' ダメージ';
   else if(bonus.all)text='ターン終了で全体に '+bonus.all+' ダメージ';
   else text='次の残心　'+(g.yato.next||'なし')+'　／　自由に続けられます';
   return btn('ytMenu',text,'ytHint');
 }
 function summary(g){
   const {build,guided}=g.yatoTrial;
   main.innerHTML=`<section class="summary ytResult">
     <small>月城 夜刀　／　${builds[build].name}　・　${guided?'固定手札':'実戦'}　・　${g.foe.name}</small>
     <h2>${g.phase==='won'?'戦闘勝利':'戦闘敗北'}</h2>
     <p>${g.turn} ターン　／　残りHP ${g.hp} / ${g.max}　／　与ダメージ ${g.stats.damage}</p>
     <div class="stats">${yatoKit.ids.map((id,i)=>'<div>'+stepName(id)+'<b>'+g.stats.usedArts[i]+' 回</b></div>').join('')}</div>
     ${actions(g)}${btn('home','タイトルへ','plain')}
   </section>`;
 }
 function act(cmd,key){
   if(pendingEnd)return;
   if(cmd==='ytLobby')return lobby();
   if(cmd==='ytBack'){roster();return selectHero('yato')}
   if(cmd==='ytBuild')return select(key);
   if(cmd==='ytDeck')return modal(builds[key].name+'　／　初期10枚 ＋ 追加6枚',
     '<div class="list catalog">'+[...builds[key].ids,...heroes.yato.initial].map(id=>tile(id,'inspect:'+id)).join('')+'</div>');
   if(cmd==='ytStart')return start(key);
   if(cmd==='ytRandom')return start(key,Math.floor(Math.random()*4294967296));
   if(cmd==='ytMenu')return menu(game);
   if(cmd==='ytRetry')return start(game.yatoTrial.build,game.yatoTrial.guided?null:game.seed);
 }
 return {act,lobby,hint,summary};
})();

'use strict';
// Trials use session storage. The adventure gets a separate, versioned save.
const queenForgeUI=(()=>{
 const F=queenForgeKit;
 const enemies={pack:'群れの怒り',single:'暴走した異能力者',gaius:'黒鉄の剣聖・ガイウス',aul:'日輪天使アウル'};
 const [[flurry,hits],,[heavy]]=encounters[17].moves;
 const flurryPower=loss=>enemyPower(Math.max(0,flurry-loss));
 const volley=loss=>flurryPower(loss)+' × '+hits;
 const openings=[
  ['pack','群れの怒り','2ターン目','今すぐ白で削るか、もう一度鍛造して進化後に一掃するか。'],
  ['flurry','ガイウスの連斬',volley(0),'筋力を下げると連撃の全てに効く。'],
  ['heavy','ガイウスの居合',enemyPower(heavy)+' × 1','筋力を下げ、大剣を受け止める。'],
  ['cross','日輪天使アウル','鍛造 77','《明日の約束＋》で交差斬りの好機。']
 ];
 const form=['','Ⅰ','Ⅱ','Ⅲ','Ⅳ'];
 const names={white:'白の巨剣',black:'黒の巨剣',red:'紅の巨剣'};
 const piles={hand:'手札',draw:'山札',discard:'捨て札'};
 const defaultTrial={stage:'pack',seed:7,level:0,extra:[],build:'forge'};
 const storeKey='pc19.queenForge.practice.1';
 let options={...defaultTrial};
 const intros={
  forge:['白で薙ぎ、黒で穿つ。','双剣の鍛造','毎ターン最初の鍛造に＋8、4ブロック。鍛造30と50で進化し、50以上で基礎威力3倍。','両剣は各2コスト。交差斬りは合計4コスト。'],
  shard:['その剣、散ることを許す。','巨剣の粉砕','剣を砕いて花弁を得た後、鍛造20。白の巨剣で威圧、黒の巨剣で弱体。','もう一方を振れば復活し、花弁も残る。'],
  audience:['満ちるまで、待ちましょう。','花弁の嵐','花弁を貯めて《花時雨》の連撃や《花降る宮殿》の全体攻撃を放つ。','巨剣を作らずに戦う10枚。']
 };
 function build(g=game){return g?.queenTrial?.build||(g?.queenRules==='forge'?'journey':'forge')}
 const journeyKey='pc19.queenForge.journey.1';
 const savedJourney=()=>journal.read(journeyKey,null);
 let saving,revision;
 function saveJourney(g){
  if(!g?.queenJourney||g!==saving)return;
  if((savedJourney()?.revision??null)!==revision){
   saving=null;
   journal.warn('別のタブで鍛造の冒険が進みました。このタブの保存を停止しました。');
   return;
  }
  const next=crypto.randomUUID(),done=['won','lost'].includes(g.phase);
  if(journal.write(journeyKey,{revision:next,seed:g.seed,level:g.ascent,floor:g.floor,save:done?null:g.snapshot()})){
   revision=next;
   if(done)saving=null;
  }
 }
 window.addEventListener('pagehide',()=>saveJourney(game));
 function enterJourney(g,entry){
  revision=entry?.revision??null;
  saving=g;
  start(g);
 }
 function loadJourney(){
  const entry=savedJourney(),state=entry?.save?.state;
  if(state?.queenJourney?.version===1&&state.queenRules==='forge'&&!state.queenTrial){
   let g;
   try{g=Run.restore(entry.save)}catch{}
   if(g)return enterJourney(g,entry);
  }
  modal('続きから遊べません','<p>保存内容を読み直すため、いったん冒険の入口に戻ります。</p>'+btn('qfJourney','戻る'));
 }
 const shardTip='粉砕は手札から1ターンに1本まで。形態Ⅰ／Ⅱ／Ⅲに応じて花弁を3／5／10枚得た後、鍛造20。白の巨剣なら敵全体に威圧5、黒の巨剣なら敵全体に弱体1。融合しなければ、残った巨剣を振ると砕いた巨剣が捨て札に復活し、花弁は残る。';
 const recallTip='《白黒の戴冠》があると、《白よ、散れ》で白を砕いた時は黒の巨剣を、融合後に使った時は紅の巨剣を山札か捨て札から手札に戻す。毎ターン最初に条件を満たした時だけ判定し、使用済みか手札が満杯なら回収しない。';
 const petalTip='花弁は戦闘開始時に3枚。上限はなく、次のターンに持ち越す。消費札にはエナジーと花弁が両方必要。';
 function gauge(g){
  const n=g.queenForge.petals,step=n>=10?4:n>=7?3:n>=5?2:n>=3?1:0;
  const label='花弁 '+n+'枚・'+F.bloom(n);
  return '<aside class="bloodSeal qfRose" data-value="'+n+'" data-bloom="'+step+'" aria-live="polite" aria-atomic="true">'+
   '<div data-term="花弁" data-forge-term aria-label="'+label+'" title="'+label+'">'+
   '<i class="qfBud" aria-hidden="true" style="background-position:'+step%3*50+'% '+(step>=3?100:0)+'%"></i>'+
   '<strong'+(n>=100?' class="qfMany"':'')+'>'+n+'</strong></div></aside>';
 }
 function badge(c,g){
  if(c.sword&&g?.queenForge?.evolutions){
   const multiplier=1+g.queenForge.evolutions;
   return '<span class="qfPayment qfEvolution" aria-label="次の巨剣 '+multiplier+'倍">×'+multiplier+'</span>';
  }
  if(!c.petalCost)return '';
  const n=F.petalCost(g,c),all=c.petalCost==='all',short=g&&n>g.queenForge?.petals;
  const label=all?'全':n;
  const note='花弁'+(all?'を全て消費'+(g?'（'+n+'枚）':''):n?n+'枚を消費':'の支払いなし')+(short?'・あと'+(n-g.queenForge.petals)+'枚必要':'');
  return '<span class="qfPayment'+(short?' qfShort':'')+'" data-term="花弁" data-forge-term aria-label="'+note+'" title="'+note+'"><i></i>'+label+'</span>';
 }
 const catalogNames={initial:'初期デッキ',common:'コモン',uncommon:'アンコモン',rare:'レア'};
 function catalog(tier){
  const ids=tier==='initial'?F.hero.initial:F.hero.tiers[tier];
  if(!ids)return;
  modal(catalogNames[tier]+'　／　'+ids.length+(tier==='initial'?'枚':'種類'),
   '<nav class="qfFilters">'+Object.entries(catalogNames).map(([k,v])=>btn('qfCatalog:'+k,v,'','aria-pressed="'+(tier===k)+'"')).join('')+
   '</nav><div class="list catalog">'+ids.map(id=>tile(id,'qfReview:'+id)).join('')+'</div>');
 }
 function review(title,id,actions){
  const c=cards[id];
  const note=c.bossPower?'ボス撃破時のレア報酬限定。次の自ターンから戦闘終了まで、交差斬りと融合後の紅の巨剣も0コスト。':
   c.sword==='red'?'覚醒《白黒の戴冠》で鍛造100に達すると双剣が融合。全体に鍛造値の9倍。進化を3回分温存すると初撃はさらに4倍。':
   c.sword?'最初の鍛造で手札に加わる。各2コスト。使用後は捨て札へ。交差斬りは通常4コスト、《白黒の戴冠》で3コスト。':
   c.code==='C16'?shardTip+recallTip:
   c.group==='粉砕'||c.code==='U15'?shardTip:
   c.code==='U17'?'手札に作った複製も花弁を全て使う。過負荷薬などの追加発動では再び支払わず、最初の枚数で攻撃する。':
   c.code==='U19'?'初期の花弁札2枚と報酬の花弁関連札26種が対象。同名札も1枚ずつ数える。戦闘中に作った複製や巨剣は含まない。':
   c.code==='D11'?'プレートの値だけターン終了時にブロックを得て、その後プレートが1減る。':
   c.petal?petalTip:
   c.code==='C10'?'通常版は使用後に廃棄。強化すると捨て札に入り、引き直して再使用できる。':
   ['C05','C12','C13','U07','U20'].includes(c.code)?'筋力はマイナスになり、連撃の各攻撃に反映される。敵の行動後、下げた分だけ戻る。':
   c.group==='鍛造'?'毎ターン最初の鍛造に＋8、4ブロック。基礎威力は白が鍛造値の1倍、黒が2倍。鍛造50以上は白が3倍、黒が6倍。鍛造30と50で進化。次の巨剣は強化込みで2倍、2回分を重ねると3倍。':'';
  modal(title+'　／　'+c.name,upgradeComparison(c)+(note?'<p>'+note+'</p>':'')+'<nav class="rqTake">'+actions+'</nav>');
 }
 const openingsBySeed={
  3:'《枯れぬ薔薇》を選ぶ。以後、カードを使うたびに花弁を1枚得る。',
  6:'《花降る宮殿》を選ぶ。手札に保留し、花弁10枚で敵全体に10連撃。',
  9:'《花時雨》を選ぶ。花弁を全て使ってランダムに連撃する。',
  39:'《白よ、散れ》を選ぶ。白の巨剣を砕くと花弁を獲得し、敵全体に威圧5。',
  62:'《黒よ、散れ》か《枯れぬ薔薇》を選んで花弁を貯める。',
  7:'花弁を得る《跪け》か、花弁'+cards.qfD12.petalCost+'枚で大ダメージを狙う《一言で十分だ》を選ぶ。'
 };
 function seedNote(){
  const seed=main.querySelector('#qfSeed').value,level=main.querySelector('#qfDifficulty').value;
  const text=level==='0'&&openingsBySeed[seed];
  main.querySelector('.qfSeedNote').textContent=text?'アリスのカード報酬で'+text:'おすすめシードはA0。アリスの贈り物でカード報酬を選ぶ。';
 }
 function adventure(){
  saveJourney(game);saving=null;
  dialog.close();game=null;pendingEnd=null;selected=-1;allocation=null;pick=null;
  phoneBattle.close();gameAudio.scene(null);battleArt.select('queen');
  const entry=savedJourney(),s=entry?.save?.state;
  main.innerHTML=`<section class="qfLobby qfAdventure">
   <header>${btn('home','‹ タイトル')}<span class="line"></span>${btn('qfLobby','1戦だけ試す')}${btn('qfHelp','遊び方')}</header>
   <div class="qfFront">
    <div class="qfPortrait"><div><small>氷室 刹那　／　アナザー</small><h1>赤の女王</h1><p>白で薙ぎ、黒で穿つ。</p></div></div>
    <div class="qfBench">
     <small>ソロ冒険　／　全3層</small><h2>双剣の鍛造</h2>
     <p>白の巨剣と黒の巨剣は各2コスト。鍛造で両剣の威力が上がる。<br>花弁を貯めて連撃を放つ。巨剣を砕けば花弁を一気に得られる。</p>
     ${s?btn('qfResumeJourney','続きから　A'+entry.level+'　第'+s.sector+'層　地点 '+(entry.floor??s.path.length)+'　HP '+s.hp+' / '+s.max,'qfResume'):''}
     <div class="qfSettings"><label>難度<select id="qfDifficulty">${ascentRules.map(([name],i)=>`<option value="${i}" ${i===entry?.level?'selected':''}>A${i}　${name}</option>`).join('')}</select></label>
      <label>シード<input id="qfSeed" type="number" min="0" max="4294967295" step="1" placeholder="ランダム"></label></div>
     <nav class="qfSeeds">${btn('qfSeed:3','枯れぬ薔薇 3')}${btn('qfSeed:6','宮殿 6')}${btn('qfSeed:9','花時雨 9')}${btn('qfSeed:39','粉砕 39')}${btn('qfSeed:','ランダム')}</nav>
     <div class="qfSeedNote" aria-live="polite"></div>
     ${btn('qfNew','新しく冒険を始める　'+icon('arrow'),'primary qfStart')}
     <h3>カード一覧 <small>道中で出会う専用札 ${F.hero.pool.length}種類</small></h3>
     <nav>${Object.entries(catalogNames).map(([k,v])=>btn('qfCatalog:'+k,k==='initial'?'初期10枚':v+' '+F.hero.tiers[k].length)).join('')}</nav>
     <footer>通常の冒険・戦績とは別に、このブラウザに1件だけ自動保存します。${entry?'前回のシード '+entry.seed:''}</footer>
    </div>
   </div>
  </section>`;
  main.querySelector('#qfSeed').oninput=main.querySelector('#qfDifficulty').onchange=seedNote;
  seedNote();
 }
 function newJourney(replace){
  const entry=savedJourney(),seed=main.querySelector('#qfSeed');
  if(!seed||!seed.reportValidity())return;
  if(entry?.save&&entry.revision!==replace)return modal('鍛造の冒険を最初から始めますか？',
   '<p>保存中の鍛造の冒険が上書きされます。通常の冒険は残ります。</p><nav>'+btn('close','戻る')+btn('qfReplace:'+entry.revision,'上書きして始める','primary')+'</nav>');
  enterJourney(F.journey(Run,seed.value===''?undefined:seed.valueAsNumber,Number(main.querySelector('#qfDifficulty').value)),entry);
 }
 function tabs(current,cmd){
  return '<nav class="qfBuilds" aria-label="ビルドを選ぶ">'+Object.entries(F.builds).map(([k,v])=>
   btn(cmd+':'+k,v,'','aria-pressed="'+(k===current)+'"'+(k===current?' disabled':''))).join('')+'</nav>';
 }
 function cases(key){
  if(key==='forge')return openings;
  const hints=key==='shard'?['白の巨剣の威圧か、黒の巨剣の弱体を選ぶ。','白の巨剣を砕き、連斬を抑えて《花時雨》。','居合を抑えるか、弱体で攻めるか。','交差斬りか、巨剣を砕いて花弁10枚を得るか。']:
   ['《花時雨》で撃つか、宮殿まで貯めるか。','《こちらを見よ》を《ひとひら》で引き直す。','防御に花弁を使うか、満開を待つか。','《枯れぬ薔薇》で花弁を貯め、全体攻撃に備える。'];
  return openings.map(([k,title,badge],i)=>[k,title,key==='audience'&&k==='cross'?'1ターン目':badge,hints[i]]);
 }
 function recap(g){
  const t=g.queenTrial;
  let stats=[['累計鍛造',g.stats.maxForge],['初撃',t.firstSwing?'T'+t.firstSwing:'―'],['振った巨剣',g.stats.swords+' 本']];
  let lines=[t.firstReady?'最初に振れたのは'+t.firstReady+'ターン目。':'巨剣を振れる前に戦闘終了。',
   '白の巨剣 '+(t.white||0)+' 回　黒の巨剣 '+(t.black||0)+' 回　交差斬り '+(t.cross||0)+' 回'];
  if(t.build==='shard'){
   stats=[['砕いた剣',(t.whiteBroken||0)+(t.blackBroken||0)+' 本'],['使った花弁',(t.spent||0)+' 枚'],['復活',(t.restored||0)+' 回']];
   lines[0]='白の巨剣を砕いた回数 '+(t.whiteBroken||0)+'　黒の巨剣を砕いた回数 '+(t.blackBroken||0);
  }
  if(t.build==='audience'){
   stats=[['最大花弁',(t.peak||3)+' 枚'],['使った花弁',(t.spent||0)+' 枚'],['与えたダメージ',g.stats.damage||0]];
   lines=['《花時雨》は花弁の数だけ連撃。《花降る宮殿》は10枚で敵全体に10連撃。'];
  }
  return '<dl>'+stats.map(([a,b])=>`<div><dt>${a}</dt><dd>${b}</dd></div>`).join('')+'</dl><p class="qfRecap">'+lines.join('<br>')+'</p>';
 }
 function switcher(g){
  const t=g.queenTrial;
  const note=t.extra?.length?'追加札を外し、同じ相手でやり直す':t.setup==='cross'||t.setup==='pack'?'別の型でこの相手を試す':'同じ相手と引き順で試す';
  return `<div class="qfSwitch"><small>${note}</small>${tabs(build(g),'qfSwitch')}</div>`;
 }
 function resume(){
  try{
   const data=JSON.parse(sessionStorage.getItem(storeKey));
   if(data?.state?.queenRules==='forge'&&data.state.phase==='battle'&&data.state.queenTrial&&data.state.lab)
    return Run.restore(data);
  }catch{}
 }
 function checkpoint(g){
  // A tab-scoped trial must never write to the solo game or its journal.
  try{
   if(g.phase==='battle')sessionStorage.setItem(storeKey,JSON.stringify(g.snapshot()));
   else sessionStorage.removeItem(storeKey);
  }catch{}
 }
 function compareBuilds(){
  const silence=cards['qfC12+'].tune,block=F.firstForgeBlock+silence.intentBlock;
  const examples=[
   ['forge','二振りを残す','《耳障りだ＋》と《深紅の研磨》を使う。',block+'ブロックで被害'+Math.max(0,flurryPower(silence.amount)*hits-block)+'。鍛造24で、白の巨剣と黒の巨剣を手札に残す。'],
   ['shard','白の巨剣を砕く','《深紅の研磨》《別れの一片》で白の巨剣を砕く。','威圧5で連斬を'+volley(5)+'に抑え、4ブロック。花弁は6枚、鍛造は44。0コストの《花時雨》で追撃できる。'],
   ['audience','花弁を連撃に変える','《こちらを見よ》《ひとひら》で引き直し、《こちらを見よ》をもう一度使う。','18ダメージを与えて花弁8枚。0コストの《花時雨》を重ねるか、防御に使うか。']
  ];
  modal('同じ連斬で比べる',`<article class="qfChoice qfCompare"><p>ガイウスの連斬 ${volley(0)}　／　エナジー 3　／　A0</p>
   ${examples.map(([key,title,steps,outcome])=>`<div class="qfExample">
    <div><h4>${title}</h4><p>${steps}</p><small>${outcome}</small></div>
    ${btn('qfTry:'+key,F.builds[key]+'で試す',key===options.build?'primary':'')}</div>`).join('')}
   <footer>各型を1ターン目から開始。上部の「試遊」で型を変更できます。試遊の保存は1戦分です。</footer></article>`);
 }
 function lobby(preset){
  if(preset==='journey')return adventure();
  if(preset&&Object.hasOwn(F.builds,preset))options.build=preset;
  if(game?.queenTrial){
   const {stage,seed,level,extra,setup}=game.queenTrial;
   options={...options,build:build(),...(!setup?{stage,seed,level,...(build()==='forge'?{extra}:{})}:{})};
  }
  const key=options.build,[line,title,top,bottom]=intros[key];
  dialog.close();game=null;pendingEnd=null;selected=-1;
  phoneBattle.close();gameAudio.scene(null);battleArt.select('queen');
  const saved=resume();
  main.innerHTML=`<section class="qfLobby">
    <header>${btn('home','‹ タイトル')}${btn('qfJourney','鍛造で冒険','primary')}<span class="line"></span>${btn('qfCompare','同じ連斬で比べる','qfGuide')}${key==='forge'?btn('qfHelp','遊び方'):''}</header>
    <div class="qfFront">
     <div class="qfPortrait">
      <div><small>氷室 刹那　／　アナザー</small><h1>赤の女王</h1>
       <p>${line}</p></div>
     </div>
     <div class="qfBench">
      ${tabs(key,'qfBuild')}
      <h2>${title}</h2>
      <p>${top}<br>${bottom}</p>
      ${saved?btn('qfResume',F.builds[build(saved)]+'を再開　'+enemies[saved.queenTrial.stage]+'　T'+saved.turn,'qfResume'):''}
      <div class="qfSettings"><label>対戦相手<select id="qfEnemy">${Object.entries(enemies).map(([key,name])=>`<option value="${key}" ${options.stage===key?'selected':''}>${name}</option>`).join('')}</select></label>
       <label>難度<select id="qfDifficulty">${ascentRules.map(([name],i)=>`<option value="${i}" ${i===options.level?'selected':''}>A${i}　${name}</option>`).join('')}</select></label></div>
      <nav class="qfDeckLine">${btn('qfDeck','初期10枚を見る')}${key==='forge'?btn('qfExtras',extrasLabel(),'qfExtras'):btn('qfHelp',F.builds[key]+'の使い方')}</nav>
      ${btn('qfStart','最初から戦う　'+icon('arrow'),'primary qfStart')}
      <h3>局面から試す <small>固定デッキ　／　A0</small></h3>
      <div class="qfCases">${cases(key).map(([key,title,badge,note])=>btn('qfCase:'+key,`<strong>${title}</strong><small>${badge}</small><span>${note}</span>`)).join('')}</div>
      <footer>通常の冒険と戦績には影響しません。試遊の続きはこのタブに1戦だけ残ります。</footer>
     </div>
    </div>
   </section>`;
  main.querySelector('#qfEnemy').onchange=ev=>options.stage=ev.target.value;
  main.querySelector('#qfDifficulty').onchange=ev=>options.level=+ev.target.value;
  if(preset==='compare')compareBuilds();
 }
 function extrasLabel(){return options.extra.length?'追加札 '+options.extra.length+'枚を変更':'追加札を選ぶ'}
 function extras(){
  const choices=F.trialPool;
  modal('追加札を選ぶ',`<div class="qfExtraList"><p>各1枚まで初期デッキに加えます。局面からの試遊は専用の手札で始まります。</p>`+
   choices.map(id=>{
    const c=cards[id];
    return `<label><input type="checkbox" value="${id}" ${options.extra.includes(id)?'checked':''}><b>${c.name}</b><em>${c.cost}</em><span>${c.desc}</span></label>`;
   }).join('')+'</div><nav>'+btn('qfResetExtras','全て外す')+btn('qfApplyExtras','決定','primary')+'</nav>');
 }
 function deck(){
  const ids=game?.queenTrial?game.deck:F.trialDeck(options.build);
  modal('デッキ　'+ids.length+'枚','<div class="list qfList">'+ids.map(id=>tile(id)).join('')+'</div>');
 }
 function start(g){
  dialog.close();phoneBattle.close();pendingEnd=null;selected=-1;busy=false;
  game=g;if(g.queenTrial)options.build=build(g);pick=null;allocation=null;
  if(g.queenForge?.settled)g.end();
  render();
 }
 function summary(g){
  const win=g.phase==='won',t=g.queenTrial;
  main.innerHTML=`<section class="qfLobby qfResult">
   <div class="qfFront"><div class="qfPortrait"></div><div class="qfBench">
   <small>${F.builds[build(g)]}　・　${enemies[t.stage]}　・　A${g.ascent}</small><h1>${win?'勝利':'敗北'}</h1>
   <p>${g.turn}ターン　／　残りHP ${g.hp} / ${g.max}</p>
   ${recap(g)}${switcher(g)}
   ${btn('qfRetry','同じ手札で再戦','primary qfStart')}
   <nav>${t.setup?'':btn('qfShuffle','手札を変えて再戦')}${btn('qfLobby','試遊に戻る')}${btn('home','タイトル')}</nav>
   </div></div></section>`;
 }
 // Single attacks stay on the normal targeting path.
 // A second blade in hand is not enough. Use the same costs and restrictions as play.
 function bladeChoices(g,i){
  const pair=F.cross(g,i);
  const cross=pair&&g.canPlay(i,false,pair)?pair:null;
  return cross?{cross}:null;
 }
 function rules(){
  modal('赤の女王　／　鍛造と花弁',`<article class="qfRules">
   <h3>花弁を貯める</h3>
   <p>${petalTip} 初期札《女王の眼差し》は2枚を得る。《薔薇の帳》は1枚を使い、0エナジーで10ブロック。</p>
   <p>3枚で蕾、5枚で五分咲き、7枚で七分咲き、10枚以上で満開。開花による追加効果はない。</p>
   <h3>花弁を使う</h3>
   <p>《花時雨》は花弁を全て使い、1枚につき4ダメージ。1発ごとに敵を選び直す。《花降る宮殿》は10枚で敵全体に10ダメージを10回。使用後は捨て札に戻る。</p>
   <p>複製は花弁を支払う。複製時にコストを0にする効果がある場合は《花時雨》以外は花弁も無料。コスト軽減では必要な花弁は減らない。追加発動は最初の支払枚数を使う。</p>
   <h3>巨剣を砕く</h3><p>${shardTip}</p>
   <h3>異能覚醒</h3>
   <p>《白黒の戴冠》毎ターン最初の鍛造にさらに＋5（合計＋13）。交差斬りは1コスト軽減。進化時に巨剣を回収し、鍛造100で《紅の巨剣》に融合。白の巨剣と黒の巨剣の強化が両方乗り、全体に鍛造値の9倍。粉砕と交差斬りはできない。</p>
   <p>${recallTip}</p>
   <p>《散華の女王》戦闘開始時に《別れの一片＋》を得る。粉砕した巨剣は単独斬りの後に基礎威力の100％で追撃し、手札に戻る。白の巨剣は全体、黒の巨剣は残りHPが最も多い敵を狙う。</p>
   <p>《永遠の薔薇園》花弁5枚で開始。毎ターン最初の花弁消費で鍛造20。消費1枚につき4ブロック（毎ターン3枚まで）。毎ターン合計3枚を支払うと1回だけエナジー＋1、1枚引く。ターン終了時に支払った花弁の半分を回収する（端数切り捨て）。</p>
   <h3>威圧と筋力</h3>
   <p>《口を慎め》は敵全体の筋力を8下げる。強化すると使用後に捨て札に入る。筋力はマイナスになり、連撃の1発ごとに効く。敵の行動後に低下分だけ戻る。《緋の幕》なら防御予告も下げられる。</p>
   <p>初期札《女王の眼差し》は弱体と脱力を与える。《退屈だ》は敵1体の攻撃を全て0にする。</p>
   <h3>鍛造で威力を上げる</h3>
   <p>最初の鍛造で白の巨剣と黒の巨剣を作る。どちらも保留。毎ターン最初の鍛造は自動鍛造も含めて＋8、4ブロック。白は敵全体に鍛造値の1倍、黒は敵1体に2倍。鍛造50以上なら白は3倍、黒は6倍。振っても鍛造値は残る。</p>
   <h3>進化後の一振り</h3>
   <p>鍛造30と50で進化するたび、次の巨剣の威力が強化札込みで＋100％。1回で2倍、温存すれば3倍、《白黒の戴冠》で鍛造100の融合まで重ねると4倍。ターンを終えたり、剣を砕いたりしても残る。</p>
   <p>白と黒で共有し、振るとすべて消費する。交差斬りでは両方に乗る。再発動と粉砕した剣の追撃には乗らない。</p>
    <p>両剣は最初から各2コスト。使うと捨て札へ。山札・捨て札にある間も鍛造で強くなる。</p>
   <h3>振る瞬間を決める</h3>
   <p>セツナを押すと累計鍛造と両剣の所在を確認できる。交差斬りができるときだけ、巨剣を押して単独と交差斬りを選べる。単独なら白の巨剣は敵全体へ、黒の巨剣は狙った敵へ。ドラッグなら常に1本だけ振る。交差斬りは基本4コストで、敵全体を白の巨剣で斬り、選んだ敵に黒の巨剣を重ねる。攻撃カード1枚分。各剣は通常1ターンに1回まで。</p>
   <p>共通の一振り限定効果は交差斬りなら両方に乗る。薬で再発動した分には、鍛造と戦闘中の効果だけが残る。</p></article>`);
 }
 function place(g,k){
  if(F.broken(g.queenForge)===k)return '粉砕中';
  return piles[F.location(g,k)?.pile]||'未生成';
 }
 function detail(g){
  const q=g.queenForge,level=F.stage(q),goal=level===1?30:level===2?50:level===3&&F.awakened(g,0)?F.fusionAt:null;
  const echo=F.phantom(g),paid=q.petalsPaid||0;
  modal('累計鍛造 '+q.total+'　／　形態 '+form[level],'<div class="qfRules">'+
   (goal?'<p>次の形態まであと鍛造'+(goal-q.total)+'</p>':'')+
   (q.fused?'<p>白の巨剣と黒の巨剣の強化は《紅の巨剣》に適用。粉砕・交差斬りは不可。</p>':'')+
   '<h3>花弁 '+q.petals+'枚　／　'+F.bloom(q.petals)+'</h3><p>'+
   (F.awakened(g,2)?'永遠の薔薇園　毎ターン最初の消費で鍛造20。1枚につき4ブロック（3枚まで）。今ターンの消費 '+paid+'枚。'+(paid>=3?'追加効果発動済み。':'あと'+(3-paid)+'枚でエナジー＋1、1枚引く。')+'終了時に'+Math.floor(paid/2)+'枚回収。':petalTip)+'</p>'+
   (q.pendingPetals||q.grow?'<p>次のターンに花弁＋'+((q.pendingPetals||0)+(q.grow||0))+'枚</p>':'')+
   (q.plate?'<p>プレート '+q.plate+'　ターン終了時に'+q.plate+'ブロックを得て、プレートが1減る。</p>':'')+
   (q.created?F.activeColors(q).map(k=>{
    const b=F.blade(q,k),loc=F.location(g,k);
    if(F.broken(q)===k)return '<h3>'+names[k]+'　粉砕中</h3><p>残った巨剣を振ると'+(echo?(k==='white'?'敵全体':'残りHP最大の敵')+'に'+echo.power+'ダメージで追撃し、手札':'捨て札')+'に復活する。花弁は全て残る。</p>';
    const cost=loc?.pile==='hand'?g.cost(loc.slot):b.cost;
    return `<h3>${cards[F.swords[k]].name}　${place(g,k)}${b.spent?'　使用済み':''}</h3>
     <p>${k==='black'?'単体':'全体'} ${b.power}　／　${cost}コスト</p>`;
   }).join(''):'<p>鍛造札を使うと白の巨剣と黒の巨剣が手札に加わる。</p>')+
   (boons(g)||'')+'<nav>'+btn('qfHelp','使い方')+btn('close','戻る','primary')+'</nav></div>');
 }
 function boons(g){
  const {next,lasting,fused}=g.queenForge,lines=[];
  const white=fused?names.red:names.white,black=fused?names.red:names.black;
  if(g.queenForge.evolutions)lines.push('<strong>次の巨剣 ×'+(1+g.queenForge.evolutions)+'</strong>　強化込み'+(g.queenForge.fused?'':'・交差は両方'));
  if(next.both.damage)lines.push('次の巨剣　＋'+next.both.damage+(fused?'':'（交差は両方）'));
  if(next.white.cut)lines.push('次の'+white+'　命中した敵の筋力−'+next.white.cut+'（ターン終了時まで）');
  if(next.black.draw)lines.push('次の'+black+'　'+next.black.draw+'枚引き、エネルギー＋'+next.black.energy);
  if(g.queenForge.single)lines.push('次の単独斬り　＋'+g.queenForge.single);
  if(g.queenForge.dance)lines.push('単独斬りの翌ターン　'+(g.queenForge.fused?'紅の巨剣':'反対の剣')+'が0コスト');
  if(g.queenForge.danceNext)lines.push('次のターン　'+names[g.queenForge.danceNext]+'を0コストで手札へ');
  if(next.white.weak)lines.push('次の'+white+'　弱体'+next.white.weak+'・攻撃予告中は増加分2倍');
  for(const k of F.activeColors(g.queenForge)){
   const n=fused?(next.white.damage||0)+(next.black.damage||0):next[k].damage;
   if(n)lines.push('次の'+names[k]+'　＋'+n+'ダメージ');
  }
  if(lasting.white.block)lines.push('戦闘中　'+white+'の発動時に'+lasting.white.block+'ブロック');
  return lines.length?'<div class="qfBoons">'+lines.map(line=>'<span>'+line+'</span>').join('')+'</div>':'';
 }
 function why(g,i){
  const c=cards[g.hand[i]],q=g.queenForge;
  const needed=F.petalCost(g,c)-q.petals;
  if(needed>0)return '花弁があと'+needed+'枚必要';
  if(c.pick==='qfBreak'&&!F.colors.some(k=>F.canBreak(g,k)))return '砕ける巨剣が手札に必要';
  if(q.closing||q.stopAfter!=null&&g.played>=q.stopAfter)return 'このターンは使用終了';
  if(c.code==='L09'&&F.recallError(g))return F.recallError(g);
  if(g.canPlay(i))return '';
  const short=g.cost(i)-g.energy;
  return short>0?'あと'+short+'エナジー必要':'今は使用できません';
 }
 function compare(g,sim,t){
  return g.enemies.filter(e=>e.hp).map(e=>{
   const after=sim.enemies[e.i],loss=e.hp-after.hp;
   const guard=e.block-after.block;
   return `<li class="${e.i===t?'qfPrimary':''}"><span>${e.name}</span><b>${guard>0?'防御−'+guard+'　':''}${loss?'−'+loss:'0'}</b><em>${after.hp?'残り '+after.hp:'撃破'}</em></li>`;
  }).join('');
 }
 function attacks(g,i,enemy,mode){
  const cross=!!mode,c=cards[g.hand[i]],cost=g.cost(i,false,mode);
  const sim=g.previewPlay(i,enemy,false,mode);
  const target=cross||c.target;
  const blade=names[c.sword];
  const power=k=>F.blade(g.queenForge,k,cross).power;
  const description=cross?'全体 '+power('white')+' ＋ 単体 '+power('black'):(c.target?'単体 ':'全体 ')+power(c.sword);
  const name=cross?'交差斬り':blade;
  return `<div class="qfOption ${cross?'both':c.sword}"><h4>${name}<strong>${cost} コスト</strong></h4>
   <small>${description}</small>
   ${sim?'<ul>'+compare(g,sim,target?enemy:-1)+'</ul>':'<p>標的がいません</p>'}
   ${btn('qfStrike:'+(cross?'both':'one'),(cross?'交差斬りを放つ':blade+'だけ振る'),cross?'qfBoth':'primary',sim?'':'disabled')}</div>`;
 }
 let pick;
 function present(i,enemy=game.target){
  const g=game,c=g.handCard(i);
  if(!c||g.phase!=='battle'||selected>=0||handSelection||busy||pendingEnd||main.querySelector('.dealing'))return;
  phoneBattle.close();
  const foes=g.enemies.filter(e=>e.hp);
  if(!foes.length)return;
  if(!g.enemies[enemy]?.hp)enemy=foes[0].i;
  const choices=c.sword&&bladeChoices(g,i);
  if(c.type==='攻撃'&&!choices){
   // Never turn an outdated choice dialog into an automatic attack.
   if(dialog.open)return dialog.close();
   if(!g.canPlay(i))return;
   if(c.target&&foes.length>1)return cardCast.select(main.querySelector('[data-do="play:'+i+'"]'),true);
   if(c.target)g.aim(enemy);
   return useCard(i);
  }
  const canAim=choices?.cross||c.target&&(!c.sword||g.canPlay(i));
  const targets=canAim&&foes.length>1?'<nav class="qfTargets">'+
   (c.sword?'黒の巨剣の標的':'対象')+foes.map(e=>btn('qfTarget:'+e.i,e.name,'',`aria-pressed="${e.i===enemy}"`)).join('')+'</nav>':'';
  pick={g,i,turn:g.turn,key:g.handKeys[i],id:g.hand[i],mode:choices?.cross,enemy,foe:g.enemies[enemy]};
  if(c.sword){
   const {cross}=choices;
   const single=g.canPlay(i)?attacks(g,i,enemy):'';
   const options=cross?'<div class="qfOptions">'+single+attacks(g,i,enemy,cross)+'</div>':single;
   const note=cross?'<footer>交差斬りは手札2枚を使う。攻撃は1回分。</footer>':'';
   modal('巨剣を振る'+'　／　残り '+g.energy+' エナジー',
    `<div class="qfChoice">${targets}${options}${boons(g)}${note}</div>`);
   return;
  }
  const reason=why(g,i);
  let note='';
  if(!reason&&c.code==='C03'){
   const sim=g.previewPlay(i,enemy);
   if(sim)note='<p>'+g.enemies[enemy].name+'　HP '+g.enemies[enemy].hp+' → '+sim.enemies[enemy].hp+'　鍛造 '+g.queenForge.total+' → '+sim.queenForge.total+'</p>';
  }
  if(!reason&&(c.group==='威圧'||c.tune.strLoss)){
   const sim=g.previewPlay(i,enemy);
   if(sim)note='<ul>'+foes.filter(e=>!c.target||e.i===enemy).map(e=>{
    const t=sim.enemies[e.i],before=g.intent(e),after=sim.intent(t);
    const guard=p=>p.guard||p.move.coreGuard||p.move.packGuard||0;
    const showGuard=c.code==='C13'&&(guard(before)||e.queenGuardCut?.turn===g.turn);
    const show=p=>[F.hits(p).join('＋'),showGuard?'防御'+guard(p):''].filter(Boolean).join('・')||'攻撃なし';
    const from=show(before),to=show(after);
    let change=from===to?from:from+' → '+to;
    if(e.str!==t.str)change='筋力'+e.str+'→'+t.str+'<br>'+change;
    if(c.tune.intentBlock&&sim.block>g.block)change+='<br>自分のブロック＋'+(sim.block-g.block);
    if(c.code==='B07'){
     const status='弱体'+e.weak+'→'+t.weak+'　脱力'+e.down+'→'+t.down;
     change=status+(from===to?'':'<br>攻撃 '+change);
    }
    return '<li><span>'+e.name+'</span><b>'+change+'</b></li>';
   }).join('')+'</ul>';
  }
  modal(c.name+'　／　'+g.cost(i)+' コスト',`<div class="qfChoice">${targets}<p>${c.desc}</p>${note}<nav>`+
   btn('close','戻る')+btn('qfStrike:one',reason||'使う','primary',reason?'disabled':'')+'</nav></div>');
 }
 function handLabel(g,c,label){
  if(!phoneBattle.mobile.matches)return label;
  const n=c.tune.amount;
  const b=c.sword?F.blade(g.queenForge,c.sword):null;
  if(c.code==='U06'||c.code==='SCARRED')return '鍛造'+(c.bossPower?F.scarredForge:n)+'<br>次から毎ターン';
  if(F.isForge(c)){
   const hit=c.tune.hit?(c.target?'単':'全')+c.tune.hit+(c.tune.hits?'×'+c.tune.hits:''):'';
   const bonus=F.forgeBonus(g),amount=F.forgeValue(g,c)+bonus;
   const extra=hit||(c.openingEnergy&&!g.played?'⚡＋'+c.openingEnergy:c.code==='G06'?'防御'+n:c.code==='C02'?'次＋1':'');
   return '鍛造'+amount+(bonus?' 防'+F.firstForgeBlock:'')+(extra?'<br>'+extra:'');
  }
  // Give the full blade name and its effect their own lines on narrow cards.
  if(c.breakColor){
   const k=c.breakColor;
   if(c.recallSword==='red')return '弱体 '+n+'<br>紅を回収';
   if(!F.canBreak(g,k))return (k==='black'?'防御 ':'弱体 ')+n;
   return (c.recallSword?'黒を回収':names[k])+'<br>花＋'+F.breakYield(g.queenForge)+' 鍛造'+(F.shatterForge+F.forgeBonus(g));
  }
  if(c.pick==='qfBreak')return (c.code==='U14'?'砕く・残り0':'巨剣を砕く')+'<br>鍛造'+(F.shatterForge+F.forgeBonus(g));
  if(b){
   const power=b.spent?'使用済み':(c.target?'単体 ':'全体 ')+b.power;
   const notes=c.bladeLabels;
   return [power,...(notes.length>3?[...notes.slice(0,2),'ほか'+(notes.length-2)+'件']:notes)].join('<br>');
  }
  return ({B07:'弱・脱'+n+' 花＋2',B08:'防御 '+n,B03:'防御 '+n,B04:'初撃−'+n,B05:'各−'+n,B06:'全員−'+n,
      A04:'次＋'+n,G01:'防御 '+n,H08:names.white+'<br>防御'+n,G08:names.black+'<br>威力＋'+n,
      F06:names.white+'<br>＋'+c.tune.bonus+' 弱体'+n,L09:'再使用',C05:names.white+'<br>筋力−'+n,C06:names.black+'<br>引'+n+' ⚡＋2',
      C10:'全筋力−'+n,C11:'防'+n+' 次'+c.tune.nextShield,C12:'筋力−'+n+' 引1'+(c.tune.intentBlock?'<br>攻撃予告で防'+c.tune.intentBlock:''),C13:'筋・防−'+n,
      C14:'防'+n+' 次引'+c.tune.nextDraw,C17:'花＋1 引'+n,C18:'単'+n+' 花＋2',C19:'花＋1 次＋3',
      U10:n+'枚から'+c.tune.limit+'枚',
      U16:'防'+n+' 引1',U17:'乱 '+n+'×'+g.queenForge.petals,U18:'単'+n+' 花＋2',
      U19:'単体 '+(c.tune.hit+n*F.petalCount(g)),U20:'防御'+n+'<br>筋力−'+c.tune.strLoss,U21:'使用毎 花＋1',
      D08:'全体 '+n+'×10',D09:'単独＋'+n,D10:'毎ターン 花＋2',D11:'プレート'+n,D12:'単体 '+n,
      U07:'全筋力−'+n,D06:'攻撃0'})[c.code]||label;
 }
 function pieces(i,c,choice){
  const g=game,key=g.handKeys[i],turn=g.turn;
  const buttons=choice.refs.map(({color},j)=>{
   const blade=names[color];
   const extra=c.code==='U14'?'残った巨剣はこのターン0コスト。':'';
   return '<h4>'+blade+'</h4><p>'+F.breakText(g.queenForge,color,g)+extra+'</p><nav>'+btn('qfPiece:'+j,blade+'を砕く')+'</nav>';
  }).join('');
  modal(c.name,'<div class="qfChoice qfPieces">'+buttons+'<nav>'+btn('close','戻る')+'</nav></div>',choice.source);
  for(const b of dialog.querySelectorAll('.qfPieces [data-do^="qfPiece:"]'))b.onclick=()=>{
   const j=Number(b.dataset.do.split(':')[1]),next=g.cardChoice(i);
   if(busy||game!==g||g.turn!==turn||g.handKeys[i]!==key||g.hand[i]!==c.id||
    next?.refs?.[j]?.color!==choice.refs[j].color||!g.canPlay(i))return;
   dialog.close();commitCard(i,c.id,false,[j]);
  };
 }
 // The throne is the only remaining end-of-turn choice.
 let allocation;
 function allocationPanel(){
  const {g,keys,keep}=allocation;
  return '<div class="qfChoice qfSalvo"><h4>赤い玉座　／　保留 '+keys.length+' / '+g.queenForge.throne+'</h4><nav class="qfKeep">'+
   keep.map((key,i)=>btn('qfCarry:'+i,cards[g.hand[g.handKeys.indexOf(key)]].name,'',
    'aria-pressed="'+keys.includes(key)+'"'+(!keys.includes(key)&&keys.length>=g.queenForge.throne?' disabled':''))).join('')+
   '</nav><nav>'+btn('close','戻る')+btn('qfSend','ターン終了','primary')+'</nav></div>';
 }
 function beforeEnd(stamp){
  const g=window.online?.duo&&stamp!=null?game.previewBattle(game.target):game;
  if(g!==game&&!g.seaAction({kind:'stamp',key:stamp}))return false;
  if(!g.queenForge?.throne||g.queenForge.settled||g.defeated())return false;
  const keep=F.keepable(g);
  if(!keep.length)return false;
  phoneBattle.close();pick=null;
  allocation={g,run:game,stamp,keep,keys:[],turn:g.turn};
  modal('保留する手札を選ぶ',allocationPanel(),'hand');
  return true;
 }
 function allocate(cmd,index){
  if(!allocation||!dialog.open||!dialog.querySelector('.qfSalvo'))return;
  const {g,run,stamp,turn,keys,keep}=allocation;
  if(run!==game||g.phase!=='battle'||g.turn!==turn)return dialog.close();
  if(cmd==='qfSend'){
   if(window.online?.duo){
    allocation=null;dialog.close();
    return online.send('end',{stamp,forge:{counts:[],keys}});
   }
   if(!g.forgeEnd([],keys))return;
   allocation=null;dialog.close();finishTurn();
   return;
  }
  const key=keep[Number(index)];
  if(key==null)return;
  if(keys.includes(key))keys.splice(keys.indexOf(key),1);
  else if(keys.length<g.queenForge.throne)keys.push(key);
  dialog.querySelector('.qfSalvo').outerHTML=allocationPanel();
  dialog.querySelector('[data-do="qfCarry:'+index+'"]:enabled')?.focus({preventScroll:true});
 }
 function act(cmd,arg){
  if(busy||pendingEnd)return;
  if(cmd==='qfJourney')return adventure();
  if(cmd==='qfSeed'){
   main.querySelector('#qfSeed').value=arg||'';
   if(arg)main.querySelector('#qfDifficulty').value='0';
   seedNote();return;
  }
  if(cmd==='qfNew'||cmd==='qfReplace')return newJourney(arg);
  if(cmd==='qfResumeJourney')return loadJourney();
  if(cmd==='qfCatalog')return catalog(arg);
  if(cmd==='qfReview')return review('性能比較',arg,btn('qfCatalog:'+(cards[arg].rarity==='basic'?'initial':cards[arg].rarity),'‹ 一覧へ'));
  if(cmd==='qfPiece')return;
  if(cmd==='qfCompare')return compareBuilds();
  if(cmd==='qfTry'&&Object.hasOwn(F.builds,arg))return start(F.trial(Run,{setup:'flurry',build:arg}));
  if(cmd==='qfBuild'&&Object.hasOwn(F.builds,arg)){
   options.build=arg;lobby();return;
  }
  if(cmd==='qfSwitch'&&game?.queenTrial&&Object.hasOwn(F.builds,arg)){
   return start(F.trial(Run,{...game.queenTrial,build:arg,extra:[]}));
  }
  if(['qfCarry','qfSend'].includes(cmd))return allocate(cmd,arg);
  if(cmd==='qfLobby')return lobby();
  if(cmd==='qfResume'){const g=resume();return g?start(g):lobby()}
  if(cmd==='qfHelp')return rules();
  if(cmd==='qfDeck')return deck();
  if(cmd==='qfExtras')return extras();
  if(cmd==='qfResetExtras'){for(const el of dialog.querySelectorAll('.qfExtraList input'))el.checked=false;return}
  if(cmd==='qfApplyExtras'){
   options.extra=[...dialog.querySelectorAll('.qfExtraList input:checked')].map(el=>el.value);
   main.querySelector('.qfExtras').textContent=extrasLabel();
   dialog.close();return;
  }
  if(cmd==='qfStart'||cmd==='qfCase')return start(F.trial(Run,arg?{setup:arg,build:options.build}:options));
  if(cmd==='qfMenu')return modal(F.builds[build()]+'　／　'+enemies[game.queenTrial.stage],switcher(game)+
   (game.queenTrial.stage==='gaius'?'<p>同じ手札で予告を比べる　／　威圧札入り・A0</p><nav>'+
    btn('qfCase:flurry','連斬 '+volley(0))+btn('qfCase:guard','守り 25')+btn('qfCase:heavy','居合 '+enemyPower(heavy))+'</nav>':'')+'<nav>'+
   btn('qfRetry','同じ手札で再戦')+(game.queenTrial.setup?'':btn('qfShuffle','手札を変えて再戦'))+
   btn('qfHelp','使い方')+btn('qfLobby','試遊に戻る')+btn('close','続ける','primary')+'</nav>');
  if(cmd==='qfRetry'||cmd==='qfShuffle'){
   const t=game.queenTrial;
   return start(F.trial(Run,cmd==='qfRetry'?t:{...t,seed:(t.seed+1)>>>0,setup:''}));
  }
  if(!pick||!dialog.open)return;
  const {g,i,turn,key,id,mode,enemy,foe}=pick;
  if(g!==game||g.phase!=='battle'||g.turn!==turn||g.handKeys[i]!==key||g.hand[i]!==id||
     !foe.hp||g.enemies[enemy]!==foe)return dialog.close();
  if(cmd==='qfTarget')return present(i,Number(arg));
  if(cmd==='qfStrike'){
   const pair=arg==='both';
   if(pair&&!mode||!g.canPlay(i,false,pair?mode:undefined))return dialog.close();
   pick=null;dialog.close();
   if(pair||cards[id].target)g.aim(enemy);
   if(pair)return commitCard(i,id,false,mode);
   useCard(i);
  }
 }
 function select(i){
  const c=game.handCard(i);
  if(c?.type==='攻撃'||c?.target||phoneBattle.mobile.matches||!game.canPlay(i))return present(i);
  useCard(i);
 }
 return {build,gauge,badge,beforeEnd,lobby,handLabel,checkpoint,saveJourney,review,pieces,summary,detail,act,select,bladeChoices,rules,deck};
})();

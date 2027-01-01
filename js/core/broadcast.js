'use strict';

// Receiver, program and ratings belong to the shared encounter. A listener's
// hand, recording and answers belong to that player, including in online play.
function createBroadcast({encounters,seededOrder,enemyScale,cards,ailments,queenKit,queenForgeKit,zenKit,reduced}){
 const normal=[],elite=[],boss=[];
 const names={
   speaker:'ハウリングスピーカー',engineer:'録音技師',tv:'壊れたテレビ',
   laugh:'笑い役',clap:'拍手役',tears:'泣き役',anchor:'首なしアナウンサー',cue:'カンペ係',
   dj:'深夜のラジオDJ',weather:'砂嵐の気象予報士',left:'左スピーカー',right:'右スピーカー',mixer:'音響ミキサー',
   bear:'おやすみベア',alarm:'目覚まし時計',merchant:'深夜の通販王',drone:'配送ドローン',
   quiz:'クイズ司会者',circle:'○ボタン',cross:'×ボタン',guide:'放送終了の案内人',bars:'カラーバー',
   pirate:'電波ジャック犯',editor:'映像編集者《カットマン》',teller:'深夜の怪談師',chair:'誰もいない椅子',
   boxer:'無敗の王者《ゴング》',scope:'1号機・望遠',burst:'2号機・連写',night:'3号機・暗視',collector:'受信料の徴収人',
   director:'狂気の放送局長',audio:'音声中継機A',video:'映像中継機B',jammer:'妨害中継機C',
   eyes:'視聴率の怪物《ミリオンアイ》',rewind:'永久再生装置《リワインド》',caster:'昨日と明日'
 };
 Object.assign(names,{absorber:'吸音獣',mainVoice:'主音声',subVoice:'副音声',filmKeeper:'映写番'});
 const news=['臨時速報','隕石落下','大規模停電','余震'];
 const types=['攻撃','スキル','パワー'];
 const role=e=>e.airRole;
 const state=g=>g.enemies[0].studio;
 const live=(g,key)=>g.enemies.find(e=>e.hp&&role(e)===key);
 const host=g=>g.enemies[0];
 const cycle=(g,n,offset=1)=>(g.turn-offset)%n;
 function add(pool,name,trait,rule,tip,units,order=units.map((_,i)=>i)){
   const kind=pool===normal?'fight':pool===elite?'elite':'boss';
   const id='bc'+(kind==='fight'?String(pool.length+1).padStart(2,'0'):(kind==='elite'?'E':'B')+(pool.length+1));
   pool.push(id);
   encounters[id]={broadcast:true,sector:2,kind,name:name||names[units[0][0]],place:'残響放送局',
     hp:units[0][1],hpPerFloor:0,trait,rule,tip,airUnits:units,order};
 }
 add(normal,null,'ハウリング','受信すると、そのターンの大音響が3発から1発に減る。',
   '1ターン目は防御札を最後に使おう。次に届いたコピーを使えば、攻撃を2発減らしながら防御できる。',[['speaker',150]]);
 add(normal,'録音技師とスピーカー','録音再生','技師は受信すると自身に12ブロック。スピーカーの大音響を録音し、次のターンに1発6点で同じ回数だけ撃つ。',
   'スピーカーが受信すると大音響が1発になり、次の再生も1発になる。',[['engineer',90],['speaker',102]]);
 add(normal,null,'砂嵐','受信すると、カード効果より先に山札の一番上に《負傷》を1枚置く。',
   'カードを引く効果を再放送すると、最初の1枚が《負傷》になる。',[['tv',168]]);
 add(normal,'顔のない観客','拍手喝采','笑い役は攻撃を1発追加。拍手役は自分以外の観客に12ブロックずつ付与。泣き役は攻撃を休む。',
   '拍手役を先に倒せば、その場で泣き役が受信を引き継ぐ。',[['laugh',60],['clap',60],['tears',60]]);
 add(normal,'首なしアナウンサーとカンペ係','原稿差し替え','アナウンサーが受信すると攻撃＋6。カンペ係が受信すると臨時ニュースがCMに変わり、攻撃をやめて18ブロック。',
   'CMのブロックは敵の行動時に付く。アナウンサーを倒すとカンペ係も撤収する。',[['anchor',120],['cue',60]]);
 add(normal,null,'リクエストアワー','前のターンの最初のカードと同じ種類を再放送すれば攻撃が半減。異なる種類ならDJが先に9ブロックを得る。',
   '最初と最後に同じ種類のカードを使ってみよう。',[['dj',186]]);
 add(normal,'気象予報士と壊れたテレビ','局地雷雨','テレビ受信で山札の一番上に《負傷》。3ターン目の落雷は手札に《負傷》があれば2発追加。予報士の受信で追加分だけテレビに向かう。',
   'テレビがなければ追加の落雷は空振り。手札の《負傷》を取り除いても防げる。',[['weather',120],['tv',84]]);
 add(normal,'左右のスピーカーと音響ミキサー','ディレイ','ミキサーが受信すると大音響2発を次のターンの反対側に移す。大音響を放つスピーカーが受信すれば、持ち越し分を含め1発になる。',
   '反対側を倒すと持ち越し分は消滅。ミキサー単独なら毎ターン12点。',[['left',72],['mixer',60],['right',72]]);
 add(normal,'おやすみベアと目覚まし時計','スヌーズ','3ターン目のアラームかベアの受信で起床し、初撃36点。時計が受信するとアラームを1ターン延期。起床後はベア受信で攻撃＋6、時計受信で時計が休む。',
   '眠っている間に時計を破壊すると、破壊音で起きて初撃は12点。受信のほうが先に起きる。',[['bear',132],['alarm',66]],[1,0]);
 add(normal,'深夜の通販王と配送ドローン','返品受付','《時限爆弾》は保留され、3ターン経つと15点。通販王の受信で残り時間が1減る（最短1）。ドローンの受信で着払い返品し、通販王に15点。',
   '爆弾は2エナジーでも解除できる。返品してもドローンは攻撃する。',[['merchant',135],['drone',78]],[1,0]);
 add(normal,'生放送！ 命がけの○×クイズ','○×クイズ','問題は攻撃カードの使用とブロック10以上の2つを交互に出題。受信中のボタンで答え、正解なら司会者の攻撃を中止、不正解なら＋9。司会者の受信で追撃6点。',
   '解答は再放送するカードの効果より前。今から使う攻撃やブロックは含まない。',[['quiz',96],['circle',54],['cross',54]]);
 add(normal,'放送終了の案内人とカラーバー','放送終了','色帯は最初4本、上限5本。受信で案内人は1本点灯、カラーバーは1本消灯。5ターン目に9点×点灯数を放つ。',
   '5ターン目を生き延びれば勝利。カラーバーだけを先に壊して大技を防いでもよい。',[['guide',126],['bars',84]]);
 add(elite,null,'無断録音','2ターン目から3枠を録音。空欄は18点、攻撃は12点、スキルは防御18、パワーは放送後に筋力＋2。3枠目のターンにまとめて放送する。',
   '空欄を挟まず同じ種類を3回録音させれば放送事故で全効果が中止。',[['pirate',480]]);
 add(elite,null,'カット！','そのターンの使用順で左、中央、右、左…と切る位置が動く。再放送で該当するコマをカット。5ターン目に切ったコマ1枚につき9点の連撃。',
   '焼却のターンに再放送すると、使用順に関係なく1発を取り消せる。',[['editor',438]]);
 add(elite,'深夜の怪談師と誰もいない椅子','映り込み','怪談師は受信で9点の追撃。空席は通常1ヒット最大1点。空席が受信すると女が実体化し、そのターンは上限が外れる。怪談師を倒した後は4の倍数のターンにも実体化。',
   '実体化してからHPを合計30削ると女の攻撃が止まる。実体化させた再放送の攻撃も含む。',[['teller',270],['chair',120]]);
 add(elite,null,'ビデオ判定','前のターンのパンチを完全防御してから再放送するとダウン。今の攻撃を中止する。HPに被害があれば追撃9点。攻撃がなければ判定なし。',
   '累計3ダウンで即KO勝利。ジャブを防いでストレートを止めるか、ストレートを防いでアッパーを止めるか選ぼう。',[['boxer',450]]);
 add(elite,'無人中継カメラ《トライアイ》','ズームイン','放送中の機体だけが攻撃。連続放送で9点の追撃が毎ターン1発ずつ増加（上限3発）。再放送で受信中の機体に切り替え、ズームを解除。',
   '放送中の機体を破壊すると放送事故で攻撃中止。残る機体の筋力＋2。次のターンに次の番号から再開。',[['scope',156],['burst',156],['night',156]]);
 add(elite,null,'自動引き落とし','再放送で実際に支払ったエナジーを請求から引く。4ターン目から3ターンごとに未払い1につき12点の強制徴収。所持金は減らない。',
   '請求は毎回4。超過分は次回の前払いになる。0コストでは支払えない。',[['collector',450]]);
 // Main hits only. Relay effects and the extra rewind hit stay fixed.
 const bossAttacks=[
   {director:[18,12,0,36],eyes:[27,10,10],rewind:[24,10,18,42],caster:[24,54,18,9]},
   {director:[27,14,0,36],eyes:[27,10,10],rewind:[27,11,21,45],caster:[30,54,24,10]},
   {director:[25,13,0,33],eyes:[25,9,9],rewind:[25,10,20,42],caster:[28,50,22,9]}
 ];
 const bossProfile=version=>bossAttacks[version>=5?2:version?1:0];
 const emergency=n=>'3ターン目に脱力・弱体各1。4ターン目は'+n+'＋稼働数×4点。停止を解除し最初に壊れた1体を復旧。';
 const nationwide=n=>'視聴率は50％で開始。通常のカードで＋5、再放送で−25。3ターンごとに'+n+'点×2〜6発。25％ごとに1発増え、放送後は50％に戻る。';
 const bossHPBeforeV5={bcB1:[1620,50,50,50],bcB2:[1620],bcB3:[1530],bcB4:[1620]};
 const bossTextBeforeV5={bcB1:{tip:emergency(bossAttacks[1].director[3])},bcB2:{rule:nationwide(bossAttacks[1].eyes[2])}};
 add(boss,null,'緊急放送','中継機は受信で次の緊急放送終了まで停止。Aは6点、Bは局長に防御18、Cは2・3ターン目に捨て札へ《負傷》。局長の受信で自身に防御24。',
   emergency(bossAttacks[2].director[3]),[['director',1540],['audio',50],['video',50],['jammer',50]],[1,2,3,0]);
 add(boss,null,'全国一斉放送',nationwide(bossAttacks[2].eyes[2]),
   '100％で放送を耐え切れば燃え尽きて次の開演を休む。全弾防御でも成立。',[['eyes',1540]]);
 add(boss,null,'上書き録画','4ターン周期の初めにHPを記録。再放送すると効果の前に現在HPで上書き。4ターン目の攻撃後に記録HPまで最大120回復。',
   '先に通常攻撃で削ると回復を防げる。同じ周期の2回目以降は上書きしたターンに9点の追撃。',[['rewind',1450]]);
 add(boss,'存在しないニュースキャスター《昨日と明日》','先行放送と訂正放送','明日は本日と翌日のニュースを交換。昨日は本日を直前の放送で置き換える。放送されるのは毎ターン1本だけ。',
   '2人でHPを共有し、全体攻撃は1回分だけ命中。先行放送の次に訂正すると隕石を消せる。',[['caster',1540]]);

 // Event fights have named keys and never extend the ordinary encounter array.
 const eventFoes={};
 function special(n,key,name,place,trait,airUnits,tip){
   const spec=eventFoes[n]=encounters[key]={key,name,place,trait,tip,airUnits,sector:2,broadcast:true,kind:'event',
     storyFight:n,order:airUnits.map((_,i)=>i),hp:airUnits[0][1],hpPerFloor:0};
   spec.rule=eventRule(spec);
 }
 function eventRule(f,g){
   const points=n=>g?power({ascent:g.ascent,attackBonus:g.ascension?0:g.difficulty},{str:0},n):n;
   if(f.storyFight===12)return '毎ターン開始時に18ブロック、攻撃'+points(18)+'点。受信すると防御が消え、そのターンの基本攻撃＋6（1回で'+points(24)+'点）。';
   if(f.storyFight===13)return '主音声は'+points(12)+'点、副音声は'+points(6)+'点×2回。主が受信すると攻撃をやめ、副に16ブロック。副が受信すると主に20点、自分の攻撃＋1発。';
   return 'フィルム3巻。2・4・6ターン目は1巻焼却。受信すれば焼却の代わりに'+points(12)+'点攻撃。ほかのターンは'+points(18)+'点。';
 }
 special(12,'bcSound',names.absorber,'防音室の大食漢','吸音壁',[['absorber',146]],'再放送で防御を剥がすか、攻撃を抑えるか選ぼう。');
 special(13,'bcDuel','主音声と副音声','二重音声の決闘','左右交互',[['mainVoice',94],['subVoice',90]],'片方を倒すと残った敵が受信し、相手に向けた効果だけが空振りする。');
 special(14,'bcFinale',names.filmKeeper,'消えゆく最終回','焼却予告',[['filmKeeper',172]],'残り0巻でも70 Gは受け取れる。');

 // An independent stream leaves the current route, deck and reward streams intact.
 const area=seed=>seededOrder({state:(seed^0x52414432)>>>0}).random()<.5?'sea':'broadcast';
 function route(g){
   const slots=new Map();
   for(const [kind,pool] of [['elite',elite],['boss',boss]]){
     let i=0;
     encounters.forEach((s,id)=>{if(s.sector===2&&s.kind===kind)slots.set(id,pool[i++])});
   }
   for(const n of g.map)if(slots.has(n.stage))n.broadcastStage=slots.get(n.stage);
 }
 // Opening HP for saves and action logs recorded before stage balance v1.
 const previousText={
   bcE3:{rule:"怪談師は受信で9点の追撃。空席は通常1ヒット最大1点。空席が受信すると女が実体化し、そのターンは上限が外れる。"}
 };
 const previousHP={
   bc02:[72,84], bc03:[153], bc04:[54,54,54], bc05:[102,60], bc06:[168], bc07:[108,78],
   bc08:[66,54,66], bc09:[120,66], bc10:[114,72], bc11:[90,51,51], bc12:[114,81],
   bcE1:[408], bcE2:[390], bcE3:[240,165], bcE4:[420], bcE5:[141,141,141], bcE6:[405],
   bcB1:[1440,50,50,50], bcB2:[1560], bcB3:[1440]
 };
 function scaledHP(g,base,opening=false){
   const solo=g.stageBalance&&g.ascension?Math.ceil(base*(g.ascent>=8?11:10)/10):Math.ceil(base*(g.enemyHPFactor/enemyScale));
   return opening?solo:Math.ceil(solo*(10+8*((g.partySize||1)-1))/10);
 }
 function unit(g,i,opening=true){
   const [airRole,base]=g.foe.airUnits[i],max=scaledHP(g,base,opening);
   const e={airRole,name:names[airRole],i,stage:g.stage,hp:max,max,block:0,bind:0,str:0,frost:0,
     wound:0,weak:0,down:0,taken:0,largest:0};
   if(airRole==='cue'||g.stage==='bcB1'&&i)e.device=e.name;
   return e;
 }
 function build(g){
   if(g.foe.kind==='fight')g.lineup='2-'+g.stage.slice(-2);
   g.enemies=g.foe.airUnits.map((_,i)=>unit(g,i));
   g.radio={};
   const s=host(g).studio={receiver:g.foe.order[0]};
   switch(g.stage){
     case 'bcFinale':s.reels=3;break;
     case 'bc09':s.ring=3;break;
     case 'bc11':s.questions=0;break;
     case 'bc12':s.bands=4;break;
     case 'bcE1':s.tape=[null,null,null];break;
     case 'bcE2':s.film=[];break;
     case 'bcE4':s.downs=0;break;
     case 'bcE5':s.camera=0;s.zoom=0;break;
     case 'bcE6':s.due=4;break;
     case 'bcB1':s.broken=[];break;
     case 'bcB2':s.rating=50;break;
     case 'bcB3':s.saved=host(g).hp;s.writes=0;break;
     case 'bcB4':s.today=0;s.tomorrow=1;break;
   }
 }
 const eligible=c=>!!c&&!c.noCopy&&!zenKit.once(c);
 const isCopy=(g,i)=>g.radio?.key!=null&&g.radio.key===g.handKeys[i];
 const receiver=g=>g.enemies[state(g).receiver];
 function nextIndex(g,from=state(g).receiver,returning=false){
   const ring=g.foe.order,s=state(g);
   const start=ring.indexOf(from);
   for(let n=1;n<=ring.length;n++){
     const i=ring[(start+n)%ring.length];
     if(g.enemies[i].hp||returning&&s.broken?.[0]===i)return i;
   }
   return from;
 }
 const upcoming=g=>g.enemies[nextIndex(g,state(g).receiver,g.stage==='bcB1'&&g.turn%4===0)];
 const casterName=(g,next=false)=>(g.turn+Number(next))%2?'昨日':'明日';
 const label=(g,e,next=false)=>role(e)==='caster'?casterName(g,next):e.name;
 function event(g,e,text,type='strength'){
   // The previous seat may already have started the opening turn before
   // shareBattle links the party, including after a vote was restored.
   for(const p of queenKit.party(g))if(p.enemies===g.enemies)p.events.push([e.i,text,type]);
 }
 function guard(g,e,n){
   if(!e?.hp)return;
   const amount=queenKit.allowGuard(queenKit.party(g),e,n);
   if(amount){e.block+=amount;event(g,e,'防御＋'+amount,'shield')}
 }
 function wake(g,noise=false){
   const s=state(g);
   if(!s.awake&&host(g).hp){
     s.awake=g.turn;s.first=noise?12:36;
     event(g,host(g),noise?'破壊音で起床':'ベアが起きた');
   }
 }
 function sync(g){
   const s=state(g);
   if(!s)return;
   if(!g.hasActiveEnemies()){
     for(const e of g.enemies)if(e.device)e.hp=0;
     return;
   }
   if(!receiver(g).hp)s.receiver=nextIndex(g);
   // A post-round check sees the next receiver while the turn counter
   // still points at the old turn. Don't consume a question in that gap.
   if(g.stage==='bc11'&&s.rotated!==g.turn&&role(receiver(g))!=='quiz'&&s.asked!==g.turn){
     s.asked=g.turn;s.question=s.questions++%2;
   }
 }
 function damaged(g,e,n){
   const s=state(g);
   if(role(e)==='chair'&&s.solid===g.turn){
     const was=s.damage;
     s.damage+=n;
     if(was<30&&s.damage>=30)event(g,e,'ひるみ・攻撃中止','down');
   }
   if(e.hp)return;
   if(g.stage==='bcB1'&&e.i&&!s.broken.includes(e.i))s.broken.push(e.i);
   if(role(e)==='alarm')wake(g,true);
   if(g.stage==='bcE5'&&s.camera===e.i&&s.accident!==g.turn){
     s.accident=g.turn;s.zoom=0;
     event(g,e,'放送事故・全機停止','down');
     for(const other of g.enemies)if(other.hp){
       const amount=queenKit.allowBuff(queenKit.party(g),2);
       other.str+=amount;
       if(amount)event(g,other,'筋力＋'+amount);
     }
   }
   sync(g);
 }
 function materialize(g,e){
   const s=state(g);
   if(s.solid!==g.turn){s.solid=g.turn;s.damage=0}
   e.name='椅子の女';
 }
 function begin(g){
   const r=g.radio,s=state(g);
   r.request=r.first||null;r.first=null;r.attacked=false;r.count=0;
   r.injury=null;
   r.pending=r.last;r.last=null;delete r.key;
   if(s.began!==g.turn){
     s.began=g.turn;sync(g);
     if(g.stage==='bcSound'){host(g).block=0;guard(g,host(g),18)}
     // A deck without a playable rebroadcast still gets a damage window
     // before the fourth-turn attack once the storyteller is gone.
     if(g.stageBalance&&g.stage==='bcE3'&&!host(g).hp&&g.enemies[1].hp&&g.turn%4===0){
       materialize(g,g.enemies[1]);
       event(g,g.enemies[1],'振り向いて・実体化');
     }
     if(g.stage==='bcB3'&&cycle(g,4)===0){s.saved=host(g).hp;s.writes=0}
   }
 }
 function deliver(g){
   const r=g.radio,id=r.pending;
   delete r.pending;
   if(!id||!g.hp)return;
   // Bypass the normal draw pile and its cost modifiers. In particular an
   // ice card must arrive in hand, even though give() sends it to reserve.
   const i=g.hand.length;
   if(g.yato&&cards[id].artNo!=null)g.stats.generated[cards[id].artNo]++;
   g.hand.push(id);r.key=g.handKeys[i]=-(++g.cardSerial);g.discounts[i]=0;
   g.events.push([-1,'再放送・'+cards[id].name,'shield']);
 }
 // Ice skills can put the copy on top or reshuffle the entire hand. Keep
 // its identity by slot even when a regular card has the same id.
 function shuffleHand(g){
   const r=g.radio,all=g.draw.concat(g.hand),i=g.handKeys.indexOf(r.key);
   const slot=i<0?r.drawSlot:g.draw.length+i;
   if(slot==null)return g.returnDiscardToDeck(all);
   const marker={id:all[slot]};
   all[slot]=marker;
   const pageDraw=g.returnDiscardToDeck(all);
   r.drawSlot=g.draw.indexOf(marker);
   g.draw[r.drawSlot]=marker.id;
   return pageDraw;
 }
 function redrawCopy(g,id){
   const i=g.hand.length;
   g.hand.push(id);g.handKeys[i]=g.radio.key=++g.cardSerial;g.discounts[i]=0;
   delete g.radio.drawSlot;
 }
 function expire(g){
   const r=g.radio;
   if(!r)return;
   r.injury=g.hand.includes('injury');
   if(r.drawSlot!=null){
     const j=r.drawSlot-(g.draw.length-g.prepared.length);
     if(j>=0)g.prepared.splice(j,1);
     g.draw.splice(r.drawSlot,1);
     delete r.drawSlot;
   }
   const i=r.key!=null?g.handKeys.indexOf(r.key):-1;
   if(i>=0){
     g.hand.splice(i,1);g.handKeys.splice(i,1);g.discounts.splice(i,1);
     if(g.duet)delete g.duet.parts[r.key];
     if(g.yato)delete g.yato.turn.faces[r.key];
     if(g.sealedKey===r.key)g.sealedKey=null;
   }
   delete r.key;
 }
 function top(g,id){
   if(!g.hp||g.queen&&g.queenBlockStatus())return;
   g.draw.push(id);
   // prepared tracks only the guaranteed top segment, in draw order.
   if(g.prepared.length)g.prepared.push(id);
   g.events.push([-1,cards[id].name,'ailment']);
 }
 const afflict=(g,id,count=1,pile='discard')=>ailments.inflict(g,{id,count,pile,label:(id==='down'?'脱力':'弱体')+count});
 const activeRelays=g=>g.enemies.slice(1).filter(e=>e.hp&&!e.off).length;
 const ratingHits=g=>2+Math.floor(state(g).rating/25);
 const restoreHP=g=>Math.min(120,Math.max(0,state(g).saved-host(g).hp));
 const grade=(g,e)=>state(g).question===0?g.radio.attacked===(role(e)==='circle'):(g.block>=10)===(role(e)==='circle');
 const tapeJam=s=>!!s.tape[0]&&s.tape.every(x=>x===s.tape[0]);
 const cardType=c=>types.includes(c.type)?c.type:(c.atk||c.ice||c.ultimate?'攻撃':'スキル');
 function record(g,c,id){
   const r=g.radio,t=cardType(c);
   r.first??=t;r.count++;
   if(t==='攻撃')r.attacked=true;
   if(eligible(c))r.last=id;
   const s=state(g);
   if(g.stage==='bcB2')s.rating=Math.min(100,s.rating+5);
 }
 // Called after validation and payment, exactly once per physical card and
 // before any of its effects. Repeats never enter this hook a second time.
 function use(g,c,id,copy,paid){
   if(!copy){record(g,c,id);return}
   const s=state(g),r=g.radio,e=receiver(g),t=cardType(c),turn=g.turn;
   const talk=text=>event(g,e,text);
   r.first??=t;
   const slot=r.count++%3;
   if(g.eventBattle?.ear==='right'){
     delete g.eventBattle.ear;
     talk('右耳・受信を遮断');
   }else switch(role(e)){
     case 'absorber':e.block=0;e.extra=(e.extra||0)+6;talk('防御消失・攻撃＋6');break;
     case 'mainVoice':e.rest=turn;guard(g,live(g,'subVoice'),16);talk('攻撃中止');break;
     case 'subVoice':{
       const target=live(g,'mainVoice');
       if(target){g.applyDamage(target,20,false);sync(g)}
       e.more=(e.more||0)+1;talk('攻撃＋1発');break;
     }
     case 'filmKeeper':
       if(turn%2===0&&turn<=6&&s.reels){s.preserved=turn;talk('焼却中止')}
       else talk('上映中');
       break;
     case 'speaker':case 'left':case 'right':e.quiet=turn;talk('ハウリング');break;
     case 'engineer':guard(g,e,12);break;
     case 'tv':top(g,'injury');talk('砂嵐');break;
     case 'laugh':e.more=(e.more||0)+1;talk('大ウケ');break;
     case 'clap':for(const x of g.enemies)if(x!==e)guard(g,x,12);break;
     case 'tears':e.rest=turn;talk('もらい泣き');break;
     case 'anchor':e.extra=(e.extra||0)+6;talk('速報＋6');break;
     case 'cue':if(turn%2===0){s.cm=turn;talk('突然のCM')}break;
     case 'dj':if(r.request===t){s.half=turn;talk('リクエスト成功')}else guard(g,e,9);break;
     case 'weather':s.redirect=turn;talk('局地雷雨');break;
     case 'mixer':{
       const x=live(g,turn%2?'right':'left'),other=live(g,turn%2?'left':'right');
       if(x&&turn>1&&!x.delay){
         x.delay=turn;
         if(other){other.echoTurn=turn+1;other.delayed=2}
         talk(other?'反対側へ2発持ち越し':'2発消滅');
       }
       break;
     }
     case 'alarm':if(!s.awake)s.ring++;e.rest=turn;talk('スヌーズ');break;
     case 'bear':if(s.awake){e.extra=(e.extra||0)+6;talk('攻撃＋6')}else wake(g);break;
     case 'merchant':if(g.fuse>0&&g.hand.includes('timeBomb')){g.fuse=Math.max(1,g.fuse-1);talk('お急ぎ便・残り'+g.fuse)}break;
     case 'drone':{
       const i=g.hand.findIndex((id,j)=>id==='timeBomb'&&!isCopy(g,j));
       if(i<0||!g.fuse)break;
       // Leave slot numbers untouched until any selection made at play time
       // has been consumed. The returned bomb is removed before drawing.
       r.returnKey=g.handKeys[i];g.fuse=0;
       if(host(g).hp){talk('着払い・15点');g.applyDamage(host(g),15,true)}
       break;
     }
     case 'quiz':e.more=(e.more||0)+1;talk('もう一問！');break;
     case 'circle':case 'cross':
       if(grade(g,e)){s.correct=turn;talk('正解・司会者停止')}else{host(g).extra=(host(g).extra||0)+9;talk('不正解・攻撃＋9')}
       break;
     case 'guide':s.bands=Math.min(5,s.bands+1);talk('点灯確認・'+s.bands+'本');break;
     case 'bars':s.bands=Math.max(0,s.bands-1);talk('消灯・'+s.bands+'本');break;
     case 'pirate':
       if(turn>1){s.tape[cycle(g,3,2)]=t;talk(tapeJam(s)?'放送事故':'無断録音・'+t)}
       break;
     case 'editor':{
       const k=cycle(g,4,2);
       if(k===3)s.film.pop();
       else if(k>=0){(s.cut??=[])[slot]=true;if(!s.film.includes(k))s.film.push(k)}
       talk(k===3?'焼却−1発':['左','中央','右'][slot]+'をカット');break;
     }
     case 'teller':e.more=(e.more||0)+1;talk('もう一人の声');break;
     case 'chair':
       materialize(g,e);talk('映り込み・実体化');break;
     case 'boxer':
       if(s.verdict==='block'&&s.ko!==turn){
         s.ko=turn;talk('ダウン '+(++s.downs)+'/3');
         if(s.downs>=3){e.hp=0;talk('KO勝利')}
       }else if(s.verdict==='hit'){e.more=(e.more||0)+1;talk('有効打・追撃')}
       break;
     case 'scope':case 'burst':case 'night':
       if(s.accident!==turn){s.camera=e.i;s.zoom=0;talk('映像切り替え')}
       break;
     case 'collector':s.due-=paid;talk('支払い '+paid);break;
     case 'director':guard(g,e,24);break;
     case 'audio':case 'video':case 'jammer':e.off=true;talk('混線・停止');break;
     case 'eyes':s.rating=Math.max(0,s.rating-25);talk('視聴率−25');break;
     case 'rewind':s.saved=e.hp;if(++s.writes>1)s.chase=turn;talk('上書き録画');break;
     case 'caster':
       if(turn%2===0){[s.today,s.tomorrow]=[s.tomorrow,s.today];talk('先行放送')}
       else if(s.yesterday!=null){s.today=s.yesterday;talk('訂正放送')}
       break;
   }
   if(t==='攻撃')r.attacked=true;
   // A prelude remains on the same hand key until its full performance.
   if(!c.playingPrelude)delete r.key;
 }
 function returned(g){
   const r=g.radio;
   if(r.returnKey==null)return;
   const i=g.handKeys.indexOf(r.returnKey);
   if(i>=0){g.hand.splice(i,1);g.handKeys.splice(i,1);g.discounts.splice(i,1)}
   delete r.returnKey;
 }

 const series=(n,count=1)=>Array(count).fill(n);
 const move=(name,shots=[],extra={})=>({name,shots,...extra});
 const hit=(name,n,count=1,extra)=>move(name,series(n,count),extra);
 const shield=(name,guard)=>move(name,[],{guard});
 const frames=[[12,'負傷×2',18],['防御30','9×3','脱力1'],[12,30,12]];
 function report(i,g){
   const power=bossProfile(g?.stageBalance).caster[i];
   return hit(news[i],power,i===3?4:1,i===2?{wounds:2}:undefined);
 }
 function program(g,e){
   const s=state(g),turn=g.turn,a=cycle(g,3),b=cycle(g,4),odd=turn%2;
   const solo=g.foe.airUnits.length===1;
   const attacks=bossProfile(g.stageBalance);
   const extra=e.extra||0,more=e.more||0;
   switch(role(e)){
     case 'absorber':return hit('音圧の波',18+extra);
     case 'mainVoice':return e.rest===turn?move('攻撃中止'):hit('主旋律',12);
     case 'subVoice':return hit('追いかける声',6,2+more);
     case 'filmKeeper':return turn%2===0&&turn<=6&&s.reels?
       s.preserved===turn?hit('代替放送',12):move('フィルムを1巻焼却',[],{burnReel:true}):hit('映写光',18);
     case 'speaker':return a===0?hit('音圧波',solo?18:12):a===1?hit('大音響',9,e.quiet===turn?1:3):shield('再起動',solo?24:18);
     case 'engineer':return a===0?hit('マイク打ち',g.stageBalance?12:6):a===1?move('録音'):s.recorded?hit('録音再生',6,s.recorded):move('録音なし');
     case 'tv':return (solo?a:b)===0?hit('試験放送',solo?18:9):(solo?a:b)===1?hit('二重映像',solo?12:6,2):
       (solo?a:b)===2?shield('放送待機',solo?24:18):hit('試験放送',18);
     case 'laugh':case 'clap':case 'tears':return e.rest===turn?move('もらい泣き'):hit(['歓声','大歓声','総立ち'][a],6+3*a,1+more);
     case 'anchor':return s.cm===turn?shield('突然のCM',18):hit(odd?'定時ニュース':'臨時ニュース',(odd?12:30)+extra);
     case 'cue':return odd?hit('ボード打ち',g.stageBalance?9:6):move(s.cm===turn?'差し替え済み':'カンペを掲げる');
     case 'dj':return hit(s.half===turn?'曲紹介':'深夜放送',(turn===1?(g.stageBalance?22:18):odd?30:24)/(s.half===turn?2:1));
     case 'weather':{
       if(b===2){
         const injured=g.radio.injury??g.hand.includes('injury');
         const redirect=injured&&s.redirect===turn;
         return hit('落雷',9,injured&&!redirect?4:2,{redirect});
       }
       return b===0?hit('指示棒',12):b===1?hit('雷雨予報',9):shield('天気図',18);
     }
     case 'left':case 'right':{
       if(turn===1)return hit('音圧波',9);
       if((role(e)==='left')===!!odd)return shield('出力調整',12);
       const n=3+(e.echoTurn===turn?e.delayed:0)-(e.delay===turn?2:0);
       return hit('大音響',9,e.quiet===turn?1:n);
     }
     case 'mixer':return turn===1?hit('低音',g.stageBalance?9:6):live(g,'left')||live(g,'right')?move('音量調整'):hit('過増幅',12);
     case 'bear':{
       if(s.awake)return hit(s.awake===turn?'寝起きの一撃':'ベアパンチ',(s.awake===turn?s.first:24)+extra);
       return live(g,'alarm')&&turn>=s.ring?hit('寝起きの一撃',36):move('熟睡中');
     }
     case 'alarm':
       if(e.rest===turn)return move('スヌーズ');
       if(s.awake&&s.awake<turn||!host(g).hp)return hit('ベル打ち',9);
       return turn<=2?hit('秒針',turn===1?18:12):move(turn>=s.ring?'アラーム':'延期中');
     case 'merchant':return [hit('商品紹介',g.stageBalance?22:18),hit('実演販売',12,2),hit('注文殺到',18),hit('残りわずか',12)][b];
     case 'drone':return b===0?move(g.fuse?'配達待ち':'爆弾配達',[],{bomb:true}):b===1?shield('梱包',12):hit('配達突進',b===2?12:9);
     case 'quiz':return s.correct===turn?move('正解・中止'):move('出題',[(turn===1?12:18)+extra,...series(6,more)]);
     case 'circle':case 'cross':return hit('早押し',6);
     case 'guide':return turn>=5?move('終了の挨拶'):hit('番組案内',(g.stageBalance?[18,18,15,18]:[15,18,12,18])[turn-1]);
     case 'bars':return turn>=5?hit('放送終了',9,s.bands):hit('色帯',[6,6,12,9][turn-1]);
     case 'pirate':{
       if(turn===1)return hit('周波数合わせ',g.stageBalance?33:24);
       if(a===1)return hit('盗聴',g.stageBalance?11:9,3);
       if(a===2)return hit('編集',18,1,{guard:24});
       if(tapeJam(s))return move('放送事故');
       const shots=[],effects={guard:0,strength:0};
       for(const t of s.tape){
         if(t==='スキル')effects.guard+=18;
         else if(t==='パワー')effects.strength+=2;
         else shots.push(t?12:18);
       }
       return move('海賊放送',shots,effects);
     }
     case 'editor':{
       if(turn===1)return hit('撮影開始',g.stageBalance?33:24);
       const k=cycle(g,4,2),cut=s.cut||[];
       if(k===3)return hit('フィルム焼却',9,s.film.length);
       const row=frames[k].map((v,i)=>cut[i]?null:v);
       if(k===1)return hit('編集',9,cut[1]?0:3,{guard:cut[0]?0:30,down:cut[2]?0:1});
       return move('編集',row.filter(Number.isInteger),k===0&&!cut[1]?{wounds:2,insert:cut[0]?0:1}:{});
     }
     case 'teller':return move(['第一話','第二話','最終話','幕間'][b],
       [...(b===3?[]:[(g.stageBalance?[30,18,33]:[24,18,27])[b]]),...series(9,more)],{guard:b===3?24:0});
     case 'chair':
       if(s.solid===turn&&s.damage>=30)return move('ひるみ');
       return [move('揺れる'),hit('耳打ち',15),move('振り向いて…'),hit('振り向いて',12,4)][b];
     case 'boxer':return s.ko===turn?move('ダウン'):move(['ジャブ','ストレート','必殺アッパー'][a],
       [...[g.stageBalance?[10,10]:[9,9],[30],[48]][a],...series(9,more)]);
     case 'scope':case 'burst':case 'night':{
       if(s.accident===turn)return move('放送事故');
       if(e.i!==s.camera)return move('待機');
       return move(['狙い撃ち','連続撮影','暗転'][e.i],[...(g.stageBalance?[[36],[11,11,11],[24]]:[[30],[9,9,9],[18]])[e.i],...series(9,s.zoom)],{confuse:e.i===2});
     }
     case 'collector':return turn===1?hit('契約通知',g.stageBalance?27:24):a===1?hit('集金',9,3):a===2?hit('督促状',18,1,{guard:24}):
       hit(s.due>0?'強制徴収':'完済',12,Math.max(0,s.due));
     case 'director':return [hit('放送開始',attacks.director[0]),hit('全局ネット',attacks.director[1],2),move('警報発令',[],{down:1,frail:1}),hit('緊急放送',attacks.director[3]+4*activeRelays(g))][b];
     case 'audio':case 'video':case 'jammer':
       if(e.off||b===3)return move(e.off?'混線・停止':'出力増幅');
       if(role(e)==='audio')return hit('音声追撃',6);
       if(role(e)==='video')return move('映像保護',[],{cover:18});
       return b?move('妨害',[],{wounds:1}):move('準備中');
     case 'eyes':return a===0?s.rest===turn?move('燃え尽き'):hit('開演',attacks.eyes[0]):a===1?hit('視線集中',attacks.eyes[1],3):
       hit('全国一斉放送',attacks.eyes[2],ratingHits(g),{onAir:true});
     case 'rewind':return move(['録画開始','早送り','一時停止','巻き戻し'][b],
       [...series(attacks.rewind[b],b===1?3:1),...(s.chase===turn?[9]:[])],{guard:b===2?30:0,rewind:b===3});
     case 'caster':return report(s.today,g);
     default:throw Error('Unknown broadcast unit '+role(e));
   }
 }
 function power(g,e,n){
   return Math.round(Math.max(0,n+e.str+(g.attackBonus||0))*(g.ascent>=9?1.1:1));
 }
 // Keep the actual order and power of mixed attacks, e.g. 12 / 30 / 12.
 // Defense, weakness, suppression and vulnerability are resolved per hit.
 function preview(g,e,team=queenKit.party(g),committed=false){
   if(!committed&&!g.previewingBinds){
     g=g.previewDeviceBinds(team);e=g.enemies[e.i];
   }
   const m=e.hp?program(g,e):move('停止');
   const cut=g.jeffReduction(e,team)+(e.suppressed||0);
   const bases=m.shots.map(n=>Math.max(0,power(g,e,n)-cut));
   const shots=bases.map(n=>g.incomingDamage(e.down?reduced(n):n));
   const plan={index:g.turn-1,move:m,value:m.shots[0]||0,base:bases[0]||0,attack:shots[0]||0,hits:shots.length,
     guard:m.guard||0,defense:m.guard||0,strength:m.strength||0,heal:0,delay:0,drain:0,tax:0,notice:'',shots};
   if(g.queenForge){
     queenForgeKit.suppress(g.queenForge,e,plan,g.legacyQueenOrdersReplay);
     if(plan.pressure)plan.shots=queenForgeKit.packets(g.queenForge,e,shots,g.legacyQueenOrdersReplay);
   }
   plan.packets=plan.shots;
   if(e.queenGuardCut?.turn===g.turn)queenForgeKit.suppressGuard(plan,e.queenGuardCut.amount);
   return plan;
 }
 function total(g,team=queenKit.party(g)){
   const sim=g.previewDeviceBinds(team);
   return sim.enemies.reduce((n,e)=>n+(e.hp&&!e.cancelNext?preview(sim,e,team,true).shots.reduce((sum,v)=>sum+v,0):0),0);
 }

 function beforeRound(g){
   const s=state(g);
   sync(g);
   if(g.stage==='bc09'&&!s.awake&&g.turn>=s.ring&&live(g,'alarm'))wake(g);
   if(g.stage==='bcE4'){s.wounded=false;s.verdict=null}
   if(g.stage==='bc02'&&cycle(g,3)===1)s.recorded=0;
 }
 function hitPlayer(g,e){
   if(role(e)==='boxer')state(g).wounded=true;
 }
 function insert(team,m,n){
   if(m.insert===n)for(const p of team)afflict(p,'injury',m.wounds);
 }
 function resolve(g,team,e,plan,forecasts){
   const s=state(g),m=plan.move;
   if(!e.hp)return;
   if(m.burnReel&&s.reels){s.reels--;event(g,e,'フィルム 残り'+s.reels+'巻','down')}
   if(m.cover)guard(g,host(g),m.cover);
   if(role(e)==='speaker'&&g.stage==='bc02'&&cycle(g,3)===1)s.recorded=plan.hits;
   if(role(e)==='boxer'&&plan.hits)s.verdict=s.wounded?'hit':'block';
   if(m.onAir&&s.rating===100&&team.some(p=>p.hp))s.rest=g.turn+1;
   if(m.rewind){
     const gain=restoreHP(g);
     if(gain){e.hp+=gain;event(g,e,'巻き戻し・HP＋'+gain,'shield')}
   }
   for(const [j,p] of team.entries())if(p.hp){
     if(m.down)afflict(p,'down',m.down);
     if(m.frail)afflict(p,'frail',m.frail);
     if(m.wounds&&m.insert==null)afflict(p,'injury',m.wounds);
     if(m.bomb&&!p.fuse)afflict(p,'timeBomb',1,'hand');
     if(m.confuse)top(p,'confusion');
     if(forecasts[j][e.i].move.redirect){
       const tv=live(g,'tv');
       if(tv){
         const n=power(g,e,9);
         for(let k=0;k<2&&tv.hp;k++)p.applyDamage(tv,e.down?reduced(n):n,false);
       }
     }
   }
 }
 function endRound(g,team){
   const s=state(g),t=g.turn;
   if(!team.some(p=>p.hp)||!g.hasActiveEnemies())return;
   for(const e of g.enemies){delete e.more;delete e.extra;delete e.delay}
   switch(g.stage){
     case 'bc12':
       if(t>=5){
         event(g,host(g),'放送終了・勝利');
         for(const e of g.enemies)e.hp=0;
         return;
       }break;
     case 'bcE1':if(t>1&&cycle(g,3)===0)s.tape.fill(null);break;
     case 'bcE2':delete s.cut;if(t>1&&cycle(g,4,2)===3)s.film=[];break;
     case 'bcE3':g.enemies[1].name=names.chair;break;
     case 'bcE5':
       if(s.accident===t){s.camera=nextIndex(g,s.camera);s.zoom=0}
       else s.zoom=Math.min(3,s.zoom+1);
       break;
     case 'bcE6':if(t>1&&cycle(g,3)===0)s.due=4+Math.min(0,s.due);break;
     case 'bcB1':
       if(t%4===0){
         for(const e of g.enemies)delete e.off;
         if(s.broken.length){
           const i=s.broken.shift(),e=g.enemies[i]=unit(g,i,false);
           for(const p of team){
             p.sight[i]=null;if(p.duet)p.duet.marks[i]=0;
             queenKit.forget(p,i);
             p.events.push([i,e.name+' 復旧','strength']);
           }
         }
       }break;
     case 'bcB2':if(t%3===0)s.rating=50;break;
     case 'bcB4':s.yesterday=s.today;s.today=s.tomorrow;s.tomorrow=(t+1)%4;break;
   }
   s.receiver=nextIndex(g);s.rotated=t;
 }
 return {normal,elite,boss,previousHP,bossHPBeforeV5,bossTextBeforeV5,previousText,eventFoes,eventRule,scaledHP,ids:[...normal,...elite,...boss],names,news,frames,report,area,route,build,state,receiver,upcoming,
   label,eligible,isCopy,cardType,begin,deliver,shuffleHand,redrawCopy,expire,record,use,returned,damaged,sync,live,grade,activeRelays,ratingHits,restoreHP,
   preview,total,beforeRound,hitPlayer,insert,resolve,endRound};
}
if(typeof module!=='undefined')module.exports=createBroadcast;

'use strict';

// Each lab encounter owns one state object on slot 0, including after that
// slot dies. Online players share enemies, but keep their own infection piles.
function createMutation({encounters,seededOrder,enemyScale,ailments,queenKit,queenForgeKit,kogaKit,reduced}){
 const normal=[],elite=[],boss=[];
 const names={
   armor:'装甲実験体',split:'分裂実験体',fang:'牙',shell:'殻',nerve:'神経',incomplete:'未完成の異形',
   twin:'失敗作',beast:'培養獣',shield:'生きた盾',red:'赤・牙',blue:'青・甲殻',yellow:'黄・毒袋',fusion:'合成獣',
   larva:'早熟の実験蛾',suture:'縫合蟲',surgeon:'移植技師',camo:'適応実験体《カメレオン》',
   giant:'凍結巨人',cooler:'冷却装置',iris:'眼',palm:'手',voice:'喉',
   snake:'脱皮大蛇《ウツセミ》',skin:'抜け殻',pulseHeart:'心臓',chimera:'継ぎ接ぎの合成獣《キメラ》',
   mimic:'擬態獣《ヨソモノ》',cell:'白血球',queen:'寄生女王《ムシバミ》',nymph:'短命実験体《カゲロウ》',
   zero:'実験棟長《ドクター・ゼロ》',brain:'寄生脳《ワタリ》',fistHost:'剛腕',centipede:'百足',thousand:'千眼',
   porcupine:'完成型装甲実験体《ヤマアラシ》',nameless:'第七被験者《ナナシ》'
 };
 Object.assign(names,{swallower:'鍵を呑んだ実験体',shelf:'逃走する標本棚',houndA:'番犬・宵',houndB:'番犬・暁'});
 const parts=['fang','shell','nerve'],tanks=['red','blue','yellow'],keys=['iris','palm','voice'];
 const drugs=[
   {name:'赤・腕',form:'多腕化',effect:'攻撃後に6点×2',art:'arms'},
   {name:'青・殻',form:'装甲化',effect:'毎ターン最初の3発にトゲ5',art:'armorDrug'},
   {name:'緑・心臓',form:'再生',effect:'行動後にHP30回復',art:'regen'}
 ];
 const memories=[
   {name:'声',quote:'誰かが、私を呼んでる……'},
   {name:'約束',quote:'妹と、駅で待ち合わせてたんだ'},
   {name:'名前',quote:'ナナ。……そうだ、私の名前はナナ'}
 ];
 function add(pool,name,trait,rule,tip,units,order){
   const kind=pool===normal?'fight':pool===elite?'elite':'boss';
   const id='mt'+(kind==='fight'?String(pool.length+1).padStart(2,'0'):(kind==='elite'?'E':'B')+(pool.length+1));
   pool.push(id);
   encounters[id]={mutation:true,sector:3,kind,name:name||names[units[0][0]],place:'変異実験棟',
     hp:units[0][1],hpPerFloor:0,trait,rule,tip,labUnits:units,order};
 }
 add(normal,null,'防御モード','攻撃モードでHPを60削るとトゲ5。ブロックで防いだ直接攻撃も1発ずつ反射。3ターンごとの圧殺で解除し、そこから再び60点で変異する。',
   '変異を起こした連撃には反撃しない。圧殺直前に変異させ、トゲが消えてから次の連撃を使おう。',[['armor',180]]);
 add(normal,null,'三分裂','HP半分で牙・殻・神経に分裂。HPを0にしても必ず3体になり、超過ダメージは引き継がない。',
   '大技の前に分裂させ、次のカードで牙を倒すと、神経の9点だけが残る。殻は全ての分裂体を守る。',[['split',330]]);
 add(normal,null,'過剰発達','HP半分で攻撃の威力が倍になり、2手目のHP60回復が《肉体硬化》の30ブロックに変わる。',
   '回復の直前に変異させると再生を阻止できる。次の叩きつけは48点になる。',[['incomplete',360]]);
 add(normal,'失敗作の双子','臨界','HP半分で攻撃を休み、18ブロック、30ブロックの順に防御。変異の3ターン後に48点で自爆し、相方もHP90を失う。',
   '両方を臨界にしておけば、片方の自爆で相方を巻き込める。先に倒した個体は爆発しない。',[['twin',180],['twin',180]]);
 add(normal,'培養獣と生きた盾','捕食衝動','培養獣はHP半分になると一度だけ盾を食べてHP60回復。盾はHP半分で守りをやめてトゲ3の棘殻に変わる。',
   '棘殻を食べさせると喉に刺さり、培養獣はHP45を失う。盾を先に倒せば捕食は空振りする。',[['beast',240],['shield',120]]);
 add(normal,'三連培養槽','融合','HP半分で牙は乱咬、甲殻は全体防御、毒袋は熱毒。同じ効果で変異した生存個体は残りHPを合算し、全ての能力を持つ合成獣になる。',
   '牙だけを先に変異させれば、あとから他の個体が変異しても牙は融合しない。',[['red',120],['blue',120],['yellow',120]]);
 add(normal,null,'羽化','蛹に変異すると36ブロック。蛹は攻撃を休み、行動ごとに翅が1対育つ。成虫の鱗粉の嵐は4発に翅の数だけ加算し、最大6発。',
   '1枚の連撃で2本のラインを越えると、繭の防御も翅の成長も飛ばせる。',[['larva',390]]);
 add(normal,'装甲実験体と縫合蟲','吸血蟲','蟲は先にHP12を消費して傷ついた装甲を24回復。HP半分で吸血蟲になり、装甲からHP24を奪う。半分を超えると元に戻る。',
   '吸血で装甲が防御モードに入ることもある。装甲を倒すと蟲は12点×2で攻撃する。',[['armor',270],['suture',144]],[1,0]);
 add(normal,'分裂実験体と移植技師','自己移植','技師は牙、殻、神経の順に部位を指定。HP半分になると、分裂後に指定部位を1つ取り込み、次のターンからその技を使う。',
   '狙われた部位を先に倒すと今の移植は空振り。次は生きている部位を狙う。全滅後は麻酔銃を使う。',[['split',270],['surgeon',150]],[1,0,2,3]);
 add(normal,null,'環境適応','HP半分を越えた一連の効果でHPが減った回数を数える。1回なら軟体型で直接攻撃の上限30、2回以上なら甲殻型で1発ごとに5軽減。',
   '連撃を通したいなら単発で変異させよう。ブロックで防がれたヒットは数えない。',[['camo',420]]);
 add(normal,'凍結巨人と冷却装置','急速解凍','巨人はHP25％で解凍。装置が壊れるとラインが50％に移る。そのときHPが25％を超え50％以下なら、解凍硬直で今の攻撃が止まる。',
   '先に巨人を半分まで削ってから装置を破壊しよう。巨人を倒すと装置も止まる。',[['giant',320],['cooler',90]]);
 add(normal,'封鎖実験室の三つの鍵','生体認証','表示順に各部位のHPを半分まで削ると即勝利。一撃で倒しても認証できる。順番を間違えたら全滅で勝利。',
   '次に必要な部位から順にそろっていれば同時認証が可能。3体同時なら必ず扉が開く。',[['iris',144],['palm',144],['voice',144]]);
 add(elite,null,'脱皮','変異すると今の技を抜け殻に預ける。抜け殻は翌ターンにその技を放ち消滅。同じターンに脱皮しても1体だけ。',
   '殻を壊すと身代わりになり、壊したターンの本体の攻撃も止まる。本体を倒せば勝利。',[['snake',810]]);
 add(elite,'双生心臓《ドク・ドク》','強拍動','各心臓はHP半分から42点の強拍動と休止を交互に繰り返す。強拍動が重なると過負荷で攻撃後にそれぞれHP60を失う。',
   '同じターンに変異させるとリズムがそろう。84点を完全に防いでも過負荷は起きる。',[['pulseHeart',390],['pulseHeart',390]]);
 add(elite,null,'部位の定着','猛禽型で翼、甲亀型で甲羅が生える。完成体は毎ターン36点。経由した形態に応じて翼の追撃12点、甲羅の防御30が加わる。',
   '1回の行動で複数のラインを越えると、飛ばした形態の部位は生えない。',[['chimera',780]]);
 add(elite,'擬態獣《ヨソモノ》と白血球','異物認識','本体のHPが半分になると白血球は本体を攻撃。本体はそのたびに30点で返り討ちにし、さらにプレイヤーに42点。',
   '白血球はHP半分で攻撃が9点から24点になる。先に本体の正体を暴こう。本体が倒れれば勝利。',[['mimic',750],['cell',120],['cell',120]],[1,2,0]);
 add(elite,null,'連鎖孵化','最初の3ターンは手札に《感染》を1枚追加。HP半分で手札・山札・捨て札の感染を全て卵に変え、27点の後に卵1個につき6点の追撃。毎回卵が1個減る。',
   '感染は1エナジーで廃棄。手札に残すと捨て札に増える。変異する前に減らせば追撃を抑えられる。',[['queen',780]]);
 add(elite,null,'世代交代','幼体、成体、老体はそれぞれ寿命3ターン。命の灯火の後に次のラインまで自分のHPを削り、老体は力尽きる。',
   '大技の前に変異させると、そのターンから新しい世代の突進に変わる。攻撃しなくても9ターン守り切れば勝利。',[['nymph',765]]);
 add(boss,null,'自己実験','ラインを越えるとそのターンの薬を投与。赤は攻撃後に6点×2、青は毎ターン3発までトゲ5、緑は行動後にHP30回復。前の薬は消える。',
   '薬は3ターン周期、攻撃は4ターン周期。同じ色を選び続けても効果は重ならず、通過済みのラインは復活しない。',[['zero',3700]]);
 add(boss,names.brain,'自我の覚醒','宿主がHP半分で覚醒すると、脳は未覚醒で最もHPの多い体へ移る。同値なら左を優先。3体を覚醒または撃破して露出した脳を倒すと勝利。',
   '眠る体を生きたまま覚醒させると救出できる。救出した味方は毎ターン宿主か脳本体を12点で攻撃する。',[['fistHost',1520],['centipede',1520],['thousand',1520]]);
 const needleBonus=version=>version>=5?9:10;
 const needleRule=version=>'HPを300削ると針が6本生える。直接攻撃1発ごとに1本折れ、5点反射。3ターンごとの六連針砲は基本36点に残った針1本につき'+needleBonus(version)+'点の追撃。';
 add(boss,null,'武装展開',needleRule(5),
   '全て折ると基礎の36点も不発になる。発射するターンが終わると攻撃モードに戻る。',[['porcupine',4000]]);
 add(boss,null,'記憶の断片','光る区間で手を止めると回想で攻撃を休み、記憶を取り戻す。通過して失った記憶1つにつき、3ターンごとの絶叫に15点の追撃。',
   '声、約束、名前の全てを取り戻すとナナを救出できる。分離後も残った異形を倒すまで戦闘は続く。',[['nameless',4000]]);

 // Area, boss, and key permutations never consume the deck or reward stream.
 const eventFoes={};
 function special(n,key,name,place,trait,labUnits,tip){
   const spec=eventFoes[n]=encounters[key]={key,name,place,trait,tip,labUnits,sector:3,kind:'event',mutation:true,
     storyFight:n,hp:labUnits[0][1],hpPerFloor:0};
   spec.rule=eventRule(spec);
 }
 function eventRule(spec,g){
   const p=n=>g?power({ascent:g.ascent,attackBonus:g.ascension?0:g.difficulty},{str:0},n):n;
   if(spec.storyFight===12)return p(12)+'点攻撃。連撃や追加効果の終了時にHP半分以下で生きていれば鍵を吐き、'+p(12)+'点×3回に変異。';
   if(spec.storyFight===13)return '薬瓶3本。毎ターン'+p(16)+'点攻撃と薬瓶破損1本。HP半分で根付き、破損が止まり、毎ターン20ブロック。';
   return '1体につき'+p(14)+'点攻撃。HP半分で変異し、毎ターン最初の相方への単体攻撃をかばう。';
 }
 special(12,'mtKey',names.swallower,'鍵を呑んだ実験体','鍵の回収',[['swallower',200]],'変異前に倒すと鍵は壊れる。鍵を回収後はすぐに倒してもよい。');
 special(13,'mtShelf',names.shelf,'逃走する標本棚','薬瓶破損',[['shelf',224]],'早めに変異させれば、残った薬瓶を守れる。');
 special(14,'mtVisit','面会室の番犬','最後の面会時間','相互護衛',[['houndA',132],['houndB',132]],'両方が変異すると護衛をやめ、次の行動を一度だけ休む。');
 const area=seed=>seededOrder({state:(seed^0x4d555433)>>>0}).random()<.5?'zen':'mutation';
 function route(g){
   const slots=new Map();
   for(const [kind,pool] of [['elite',elite],['boss',boss]]){
     let i=0;
     encounters.forEach((e,id)=>{if(e.sector===3&&e.kind===kind)slots.set(id,pool[i++])});
   }
   for(const n of g.map)if(slots.has(n.stage))n.mutationStage=slots.get(n.stage);
 }
 const state=g=>g.enemies[0].lab;
 const alive=(g,k)=>g.enemies.find(e=>e.hp&&e.labRole===k);
 // Jeff can choose his opening power before begin() advances the clock.
 // Show the first intent during that choice without advancing combat.
 const actionTurn=g=>Math.max(1,g.turn);
 const turn=(g,n)=>(actionTurn(g)-1)%n;
 const fraction=(e,a,b)=>Math.floor(e.max*a/b);
 const half=e=>fraction(e,1,2);
 const mass=e=>e.labRole==='porcupine'?300:60;
 const drug=g=>turn(g,3);
 // A slower opening gives attack decks time to get started. Only the main
 // hits grow. Drug, needle and missed-memory follow-ups keep their values.
 // start() resets the turn even between the two A10 bosses.
 const bossRates=Object.freeze([85,105,125,145,165]);
 const usesBossRates=(id,ascent,version)=>version>=2&&ascent>=5&&boss.includes(id);
 // Exposure changes only the strength ramp. The attack order still uses the battle turn.
 const bossStart=g=>g.stage==='mtB2'?state(g).exposedOn??1:1;
 const bossBand=g=>Math.floor(Math.max(0,g.turn-bossStart(g))/3);
 function bossRate(g){
   if(!usesBossRates(g.stage,g.ascent,g.stageBalance))return 100;
   return bossRates[Math.min(bossRates.length-1,bossBand(g))];
 }
 function nextBossRate(g){
   if(!usesBossRates(g.stage,g.ascent,g.stageBalance))return null;
   const next=bossBand(g)+1;
   return next<bossRates.length?{turn:bossStart(g)+3*next,rate:bossRates[next]}:null;
 }
 const primary=(g,n)=>Math.round(n*bossRate(g)/100);
 // Version 3 budgets for the damage from cards and the turn-four choices.
 // Keep older profiles for loaded campaigns and deterministic action logs.
 const attacks=[
   {zero:[42,12,0,72],brain:[48,12,90],fistHost:[42,54,78],centipede:[9,12,9],thousand:[30,36,60],nameless:[42,12,60]},
   {zero:[63,18,0,102],brain:[63,15,105],fistHost:[48,63,90],centipede:[11,14,11],thousand:[36,45,72],nameless:[69,19,90]},
   {zero:[40,10,0,60],brain:[30,7,52],fistHost:[23,30,43],centipede:[5,7,5],thousand:[19,21,34],nameless:[37,10,48],porcupine:[15,9,10]},
   {zero:[37,9,0,56],brain:[28,7,48],fistHost:[21,28,40],centipede:[5,6,5],thousand:[18,20,32],nameless:[34,9,45],porcupine:[14,8,9]}
 ];
 // A0–4 have no escalating attack multiplier. Keep the opening values for
 // Watari and Nanashi so their accumulating status cards are the main threat.
 function openingAttacks(base){
   const entry={...base};
   for(const role of ['brain','fistHost','centipede','thousand','nameless']){
     entry[role]=base[role].map(n=>Math.round(n*85/100));
   }
   return entry;
 }
 const entryV3=openingAttacks(attacks[2]),entryV5=openingAttacks(attacks[3]);
 function profile(version,ascent=5){
   if(version>=5)return ascent<5?entryV5:attacks[3];
   if(version>=3)return ascent<5?entryV3:attacks[2];
   return attacks[version?1:0];
 }
 const strike=(g,k,t)=>primary(g,profile(g.stageBalance,g.ascent)[k][t]);
 const bossRule=id=>'A5以上は基本攻撃が3ターンごとに'+bossRates.join(' → ')+'％と上がり、以降は一定。'+
   (id==='mtB2'?'脳の露出時に倍率だけが初期値に戻り、攻撃の順番は続く。':'追撃とトゲは変化しない。');
 const lifeSupport='3ターン目までは本体のHPが最大値の10％で止まり、超過分は4ターン目の開始時にまとめて与える。ワタリの宿主は対象外。';
 const openingNotes=version=>({
   mtB1:[
     '初手で捨て札に《火傷》6枚。手札に残すと終了時に1枚3点。2ターン目は脱力1、3ターン目は防御と回復。',
     '4・8・12・16ターン目のドロー前に治験を選ぶ。制限は順に通常ドロー−1、毎ターン3枚まで、エネルギー−1、毎ターン1枚まで。',
     '制限を断ると毎ターン終了時に順に5・6・7・15点。ブロック可能。選んだ効果は戦闘終了まで重なり、枚数は厳しい上限が優先。'
   ],
   mtB2:[
     '開始時と以後4ターンごとに山札と捨て札へ《神経痛》を3枚ずつ追加。終了時、手札の《神経痛》1枚につき、このターンに使ったカード枚数ぶんのダメージ。ブロック可能。',
     '初手に《感染》1枚。2ターン目はカードを使うたびにそのターンだけ筋力・敏捷−1。最初の3ターンに脳を露出させると、そのターン中は霊体化し、1発につき最大1点。'
   ],
   mtB3:[
     '初手のドロー後、山札に《時限爆弾》6枚。手札に保留され、3ターンで1枚15点。2エネルギーで使用するか針を折ると1枚解除。',
     '2ターン目から3ターンごとに威嚇の鳴き声。次の1ターンは筋力−2。3ターンごとの大技は未武装なら圧殺連打、武装中は六連針砲。針砲は基礎36点を6発に分け、残った針1本につき1発を＋'+needleBonus(version)+'点。',
     'こちらのトゲや《逆棘の蔓》は完全防御でも1発ごとに反撃。6連撃中は反撃のたび、残る攻撃が1点ずつ弱まる。初撃は変わらず、2〜6発目で最大15点軽減。'
   ],
   mtB4:[
     '累計6枚使うたびに捨て札に《衰耗》1枚。手札に残すと終了時に1枚3点。3ターンごとに全ての《衰耗》が＋3点され、4ターン目は6点、7ターン目は9点。ブロック可能。',
     '2ターン目の乱打は、すでに記憶を失っていると弱体1も付与。回想で回避できる。'
   ]
 });
 function bossGuide(id,version){
   const spec=encounters[id];
   if(!boss.includes(id))return spec;
   if(!(version>=3))return {...spec,...bossTextBeforeV5[id],...(!version&&previousText[id])};
   const notes=openingNotes(version)[id];
   if(id!=='mtB3')return {...spec,notes};
   return {...spec,notes,rule:'HPを300削ると毒針6本を展開。直撃1発につきトゲ5点と山札に《負傷》1枚。完全防御でも《負傷》は入る。6本すべて折ると六連針砲は不発。',
     tip:'針砲の発射・不発の次のターンは攻撃も再武装もせず、筋力＋2。ここが反撃のチャンス。次のターンから再び300点で武装する。'};
 }
 // Version 3 protects the final body, never Watari's replaceable hosts.
 // Debt is kept on the shared enemy, while card effects belong to each
 // player. Apply the debt once, after block, without scaling it a second time.
 const hasOpening=g=>g.stageBalance>=3&&boss.includes(g.stage);
 const protectedBody=(g,e)=>hasOpening(g)&&g.turn<4&&e.i===0&&(g.stage!=='mtB2'||e.labRole==='brain');
 const floorHP=e=>Math.ceil(e.max/10);
 function account(g,e,n){
   if(!protectedBody(g,e))return n;
   if(e.spectral)n=Math.min(n,1);
   const now=Math.min(n,Math.max(0,e.hp-floorHP(e)));
   if(now<n){
     if(!e.labStored)event(g,e,'生命維持 ・ 4Tに精算','shield');
     e.labStored=Math.min(e.max,(e.labStored||0)+n-now);
   }
   return now;
 }
 // Dr. Zero offers one permanent trade at a time. A pending decision is
 // serializable and personal even when the target is shared in co-op.
 const trials=Object.freeze([
   {turn:4,id:'draw',label:'通常ドロー −1枚',pain:5},
   {turn:8,id:'limit3',label:'カードは毎ターン3枚まで',pain:6,limit:3},
   {turn:12,id:'energy',label:'開始エネルギー −1',pain:7},
   {turn:16,id:'limit1',label:'カードは毎ターン1枚まで',pain:15,limit:1}
 ]);
 const trialAt=t=>trials.find(x=>x.turn===t);
 function treatment(g,id){
   const q=trialAt(g.labPending);
   if(!q||g.turn!==q.turn||g.stage!=='mtB1'||!hasOpening(g)||!g.hp||g.phase!=='battle'||
      (id!==q.id&&id!=='pain'+q.pain))return false;
   const s=g.labTrial??={pain:0};
   if(id!==q.id)s.pain+=q.pain;
   else if(q.limit)s.limit=q.limit;
   else s[id]=1;
   delete g.labPending;
   g.events=[];g.breakdown=[];
   g.events.push([-1,id===q.id?q.label:'終了時のダメージ ＋'+q.pain,'down']);
   return true;
 }
 function unlock(g){
   if(!hasOpening(g))return;
   const e=g.enemies[0],s=state(g);
   if(e.labRole==='brain'&&e.spectral&&g.turn>s.exposedOn)delete e.spectral;
   if(g.turn!==4||s.unlocked)return;
   s.unlocked=true;
   if(s.victoryT4!=null){
     const caster=queenKit.party(g)[s.victoryT4]||g;
     delete s.victoryT4;delete e.labStored;
     s.wonByHowl=true;
     kogaKit.winHowl(caster);
     return;
   }
   if(!e.hp||g.stage==='mtB2'&&!s.exposed)return;
   const due=e.labStored||0;
   delete e.labStored;
   event(g,e,due?'生命維持解除 ・ 保留 '+due:'生命維持解除','down');
   if(due)g.applyDamage(e,due,true);
   else g.checkWound(e);
 }
 function beforeDraw(g){
   if(g.stage!=='mtB2'||!hasOpening(g)||turn(g,4)!==0)return;
   for(const pile of ['draw','discard'])ailments.inflict(g,{id:'neuralgia',count:3,pile});
 }
 function used(g){
   if(!hasOpening(g))return;
   if(g.stage==='mtB2'&&g.turn===2){
     g.analysisLoss++;
     g.strength--;g.dexterity--;
     g.events.push([-1,'神経干渉 ・ 筋力／敏捷 −'+g.analysisLoss,'down']);
   }
   if(g.stage==='mtB4'){
     g.labUses=((g.labUses||0)+1)%6;
     if(!g.labUses)ailments.inflict(g,{id:'attrition',pile:'discard',count:1});
   }
 }
 const attritionPower=g=>ailments.attritionPower(g);
 const labBombs=g=>ailments.labBombs(g);
 const infections=g=>['hand','draw','discard'].reduce((n,key)=>n+g[key].filter(id=>id==='infection').length,0);
 const bands=e=>memories.map((m,i)=>({...m,high:fraction(e,3-i,4),low:fraction(e,29-10*i,40)+1}));
 function scaledHP(g,base,opening=false){
   const solo=g.stageBalance&&g.ascension?Math.ceil(base*(g.ascent>=8?11:10)/10):Math.ceil(base*(g.enemyHPFactor/enemyScale));
   return opening?solo:Math.ceil(solo*(10+8*((g.partySize||1)-1))/10);
 }
 function unit(g,i,k,base,opening=false){
   const max=scaledHP(g,base,opening);
   const pair=['twin','pulseHeart','cell'].includes(k);
   const name=names[k]+(pair?((k==='cell'?i-1:i)?'・右':'・左'):'');
   return {labRole:k,name,i,stage:g.stage,hp:max,max,block:0,bind:0,str:0,frost:0,wound:0,weak:0,down:0,taken:0,largest:0,step:0};
 }
 // Opening HP for saves and action logs recorded before stage balance v1.
 const previousText={
   mtE4:{rule:"本体のHPが半分になると白血球は本体を攻撃。本体はそのたびに30点で返り討ちにし、さらにプレイヤーに54点。"},
   mtE5:{rule:"最初の3ターンは手札に《感染》を1枚追加。HP半分で手札・山札・捨て札の感染を全て卵に変え、36点の後に卵1個につき9点の追撃。毎回卵が1個減る。"},
   mtB4:{rule:"光る区間で手を止めると回想で攻撃を休み、記憶を取り戻す。通過して失った記憶1つにつき、3ターンごとの絶叫に12点の追撃。"}
 };
 const previousHP={
   mt01:[360], mtB3:[4500]
 };
 const bossHPBeforeV4={mtB1:[4200],mtB2:[1800,1800,1800],mtB3:[4800],mtB4:[4800]};
 const bossHPBeforeV5={mtB1:[3900],mtB2:[1600,1600,1600],mtB3:[4200],mtB4:[4200]};
 const bossTextBeforeV5={mtB3:{rule:needleRule(4)}};
 function build(g){
   if(g.foe.kind==='fight')g.lineup='3-'+g.stage.slice(-2);
   g.enemies=g.foe.labUnits.map(([k,hp],i)=>unit(g,i,k,hp,true));
   const s=g.enemies[0].lab={};
   switch(g.stage){
     case 'mtShelf':g.enemies[0].bottles=3;break;
     case 'mt09':s.part=0;break;
     case 'mt12':s.order=seededOrder({state:(g.seed^Math.imul(1+(g.floor||0),0x4b455953))>>>0})(keys);s.accepted=0;break;
     case 'mtE5':g.labEggs=0;break;
     case 'mtE6':g.enemies[0].born=1;break;
     case 'mtB2':s.host=0;s.rescued=[];break;
     case 'mtB4':s.saved=[];s.missed=0;break;
   }
 }
 // Values on the HP bar and rules use the same integer boundaries. Scaling
 // by the actual max also covers party scaling, applied after build().
 function lines(g,e){
   const k=e.labRole;
   switch(k){
     case 'armor':case 'porcupine':return e.step||e.labRest===g.turn?[]:[(e.origin??e.max)-mass(e)].filter(n=>n>0);
     case 'larva':case 'nymph':case 'snake':return [fraction(e,2,3),fraction(e,1,3)].slice(e.step);
     case 'chimera':return [9,7,5].map(n=>fraction(e,n,13)).slice(e.step);
     case 'zero':return [3,2,1].map(n=>fraction(e,n,4)).slice(e.step);
     case 'nameless':return bands(e).slice(e.step).flatMap(b=>[b.high,b.low-1]).slice(e.human?1:0);
     case 'giant':return e.step?[]:alive(g,'cooler')?[fraction(e,1,4),half(e)]:[half(e)];
     case 'nerve':case 'shell':case 'fang':case 'cooler':case 'fusion':case 'skin':case 'brain':return [];
     case 'suture':return [half(e)];
     default:return e.step?[]:[half(e)];
   }
 }
 function event(g,e,label,type='strength'){
   for(const p of queenKit.party(g))p.events.push([e.i,label,type]);
 }
 function loseHP(g,e,amount,text){
   if(!e?.hp)return 0;
   const loss=Math.min(e.hp,account(g,e,amount));
   e.hp-=loss;
   event(g,e,text+' −'+loss,'hit');
   g.checkWound(e);
   return loss;
 }
 function healHP(g,e,n){
   const gain=Math.min(n,e.max-e.hp);
   if(e.hp&&gain){e.hp+=gain;event(g,e,'回復 ＋'+gain,'shield')}
 }
 function guard(g,e,n,targets){
   const amount=queenKit.allowGuard(queenKit.party(g),e,n,targets);
   if(amount)for(const target of targets){
     target.block+=amount;
     event(g,target,'防御 ＋'+amount,'shield');
   }
 }
 function replace(g,e){
   const s=state(g);
   if(!e.i)e.lab=s;
   g.enemies[e.i]=e;
   for(const p of queenKit.party(g)){
     if(p.duet)p.duet.marks[e.i]=0;
     p.sight[e.i]=null;
     queenKit.forget(p,e.i);
   }
   return e;
 }
 function split(g){
   const single=g.stage==='mt02';
   const slots=single?[0,1,2]:[0,2,3];
   state(g).split=true;
   parts.forEach((k,i)=>replace(g,unit(g,slots[i],k,single?55:45)));
   event(g,g.enemies[0],'分裂 ・ 牙／殻／神経');
 }
 function fuse(g,group){
   const e=unit(g,group[0].i,'fusion',1);
   e.max=e.hp=group.reduce((sum,x)=>sum+x.hp,0);
   e.parts=group.map(x=>x.labRole);
   for(const x of group)x.hp=0;
   replace(g,e);
   event(g,e,e.parts.length+'体融合 ・ HP'+e.hp);
 }
 function authenticate(g,group){
   const s=state(g);
   if(s.locked||s.accepted===3||!group.length)return;
   const next=s.order.slice(s.accepted,s.accepted+group.length);
   if(next.some(k=>!group.some(e=>e.labRole===k))){
     s.locked=true;
     event(g,group[0],'認証失敗 ・ ロック','down');
   }else{
     s.accepted+=group.length;
     event(g,group[0],s.accepted===3?'全認証完了 ・ 脱出':next.map(k=>names[k]).join('・')+' 認証');
     if(s.accepted===3)for(const e of g.enemies)e.hp=0;
   }
 }
 function nextHost(g){
   let best;
   for(const e of g.enemies)if(e.i!==state(g).host&&e.hp>half(e)&&(!best||e.hp>best.hp))best=e;
   return best;
 }
 function awaken(g){
   const s=state(g);
   if(s.exposed||s.wonByHowl)return;
   // Classify the entire wave before choosing a destination for the brain.
   for(const e of g.enemies)if(e.hp&&e.hp<=half(e)&&e.i!==s.host){
     s.rescued.push(e.labRole);
     event(g,e,'自我の覚醒 ・ 救出','shield');
     e.hp=0;
   }
   const host=g.enemies[s.host];
   if(host.hp>half(host))return;
   host.hp=0;
   const to=nextHost(g);
   if(to){
     s.host=to.i;
     event(g,to,'寄生 → '+to.name);
   }else{
     s.host=0;s.exposed=true;
     if(hasOpening(g)||usesBossRates(g.stage,g.ascent,g.stageBalance))s.exposedOn=g.turn;
     const brain=replace(g,unit(g,0,'brain',g.stageBalance?g.foe.hp:1500));
     if(hasOpening(g)&&g.turn<4)brain.spectral=true;
     event(g,g.enemies[0],'ワタリ露出','down');
   }
 }
 function remember(g,e){
   const s=state(g),all=bands(e);
   while(e.step<all.length&&e.hp<all[e.step].low){
     event(g,e,all[e.step].name+'を失った','down');
     s.missed++;e.step++;e.human=false;
   }
   if(e.step<3&&e.hp<=all[e.step].high&&!e.human){
     e.human=true;
     event(g,e,'人型 ・ '+all[e.step].name,'shield');
   }
 }
 function shed(g,e){
   const s=state(g);
   if(s.shed===g.turn)return;
   s.shed=g.turn;
   const i=g.enemies.findIndex(x=>x.labRole==='skin'&&!x.hp&&x.spent);
   const skin=unit(g,i<0?g.enemies.length:i,'skin',60);
   skin.ready=g.turn+1;skin.skill=turn(g,3);
   replace(g,skin);
 }
 function collect(g,e){
   for(const p of queenKit.party(g)){
     p.labEggs=infections(p);
     ailments.clearInfection(p);
     p.events.push([e.i,'回収 ・ 卵'+p.labEggs+'個','strength']);
   }
 }
 function begin(g){
   if(hasOpening(g)&&g.turn===1){
     if(g.stage==='mtB2')ailments.inflict(g,{id:'infection',count:1,pile:'hand'});
     if(g.stage==='mtB3')ailments.inflict(g,{id:'labBomb3',count:6,pile:'draw'});
   }
   if(g.stage==='mtE5'&&g.turn<=3&&!g.enemies[0].step&&g.enemies[0].hp)
     ailments.inflict(g,{id:'infection',count:1,pile:'hand'});
 }
 // Only direct blows reflect. Counting HP loss for adaptation is separate:
 // a fully blocked blow still spends a needle, but never counts for adaptation.
 function thorns(g,e){
   switch(e.labRole){
     case 'armor':return e.step?5:0;
     case 'shield':return e.step?3:0;
     case 'porcupine':return e.needles?5:0;
     case 'zero':return e.drug===1&&(e.reflectedOn!==g.turn||e.reflections<3)?5:0;
     default:return 0;
   }
 }
 function hit(g,e,n){
   if(!e.hp)return n;
   const spike=thorns(g,e);
   if(spike){
     if(e.labRole==='porcupine'){
       e.needles--;
       if(hasOpening(g)){
         // Poison is attached to the spike itself, even through full block.
         ailments.inflict(g,{id:'injury',count:1,pile:'draw'});
         g.labCuts=(g.labCuts||0)+1;
       }
     }
     if(e.labRole==='zero'){
       if(e.reflectedOn!==g.turn){e.reflectedOn=g.turn;e.reflections=0}
       e.reflections++;
     }
     if(g.preventThorn?.(spike))return n;
     const blocked=Math.min(spike,g.block);
     g.block-=blocked;
     const loss=g.lose(spike-blocked);
     g.events.push([-1,loss?'トゲ −'+loss:'トゲ防御',loss?'hit':'shield']);
   }
   if(e.labRole==='camo'&&e.step)return e.hard?Math.max(0,n-5):Math.min(n,30);
   return n;
 }

 const forms={
   swallower:['鍵を所持','鍵を回収'],shelf:['逃走中','根付き'],houndA:['警戒','護衛'],houndB:['警戒','護衛'],
   armor:['攻撃モード','防御モード'],porcupine:['攻撃モード','武装展開'],incomplete:['再生','過剰発達'],
   twin:['通常','臨界'],beast:['通常','捕食衝動'],shield:['護衛','棘殻'],red:['牙','乱咬'],blue:['甲殻','防護膜'],
   yellow:['毒袋','熱毒'],larva:['幼虫','蛹','成虫'],suture:['縫合蟲','吸血蟲'],surgeon:['麻酔銃','自己移植'],
   giant:['凍結','解凍'],iris:['眼','虹彩'],palm:['手','指紋'],voice:['喉','声紋'],snake:['大蛇','脱皮','脱皮'],
   pulseHeart:['拍動','強拍動'],chimera:['素体','猛禽型','甲亀型','完成体'],mimic:['擬態','正体露見'],cell:['警戒','活性化'],
   queen:['寄生','連鎖孵化'],nymph:['幼体','成体','老体']
 };
 function form(g,e){
   switch(e.labRole){
     case 'houndA':case 'houndB':if(state(g).stoodDown)return state(g).rest===g.turn?'面会中':'護衛解除';break;
     case 'camo':return e.step?e.hard?'甲殻型':'軟体型':'適応前';
     case 'porcupine':if(e.labRest===g.turn)return '針の再生中';break;
     case 'zero':return drugs[e.drug]?.form||'人間';
     case 'nameless':return e.human?'人型':state(g).separated?'分離後':'異形';
     case 'suture':return forms.suture[e.step];
     case 'surgeon':if(e.graft)return names[e.graft]+'移植';break;
     case 'beast':if(e.ate)return '捕食後';break;
     case 'fistHost':case 'centipede':case 'thousand':return e.i===state(g).host?'寄生中':'休眠';
   }
   return forms[e.labRole]?.[e.step]||'';
 }
 // Commit exactly once at each effect boundary. New units never receive the
 // tail of the attack that made them. Dead units can split or signal a key,
 // but cannot take part in a fusion or be rescued.
 function flush(g){
   if(!g.foe?.mutation||!g.enemies[0]?.lab)return;
   const s=state(g),core=g.enemies[0];
   // A multi-hit card must finish selecting all of its materials before
   // disarming a bomb can change indices in any player's hand.
   if(g.stage==='mtB3'&&hasOpening(g))for(const p of queenKit.party(g)){
     if(!p.labCuts)continue;
     for(let j=0;j<p.labCuts;j++)if(!ailments.disarm(p))break;
     delete p.labCuts;
   }
   if(g.stage==='mtB2')awaken(g);
   else if(!core.hp&&['mt11','mtE1','mtE4'].includes(g.stage)){
     for(const e of g.enemies)e.hp=0;
   }else{
     const together=[];
     for(const e of [...g.enemies]){
       const k=e.labRole,hits=e.hpHits||0;
       if(hits)delete e.hpHits;
       if(k==='skin'&&!e.hp&&!e.spent){
         e.spent=true;s.cover=g.turn;event(g,core,'身代わり','down');
       }
       if(k==='split'&&e.hp<=half(e)){split(g);continue}
       if(!e.hp&&!keys.includes(k))continue;
       if(k==='nameless'){remember(g,e);continue}
       if(k==='suture'&&e.step&&e.hp>half(e)){
         e.step=0;e.name=names.suture;event(g,e,e.name);
       }
       if(k==='suture'&&e.step)continue;
       const pending=lines(g,e);
       if(!pending.length||e.hp>pending[0])continue;
       // A powered cooler shows a second, inactive line. Only the first
       // line can actually be crossed while the cooler is still alive.
       e.step+=k==='giant'?1:pending.filter(n=>e.hp<=n).length;
       switch(k){
         case 'swallower':e.keySafe=true;break;
         case 'porcupine':e.needles=6;break;
         case 'twin':e.blast=g.turn+3;break;
         case 'larva':
           if(e.step===1)guard(g,e,36,[e]);
           break;
         case 'suture':e.name='吸血蟲';break;
         case 'camo':e.hard=hits>=2;break;
         case 'giant':if(!s.uncooled&&e.hp>fraction(e,1,4))e.stun=g.turn;break;
         case 'snake':shed(g,e);break;
         case 'pulseHeart':e.pulseStart=g.turn;break;
         case 'chimera':
           if(e.step===1)e.wingPart=true;
           if(e.step===2)e.shellPart=true;
           break;
         case 'queen':collect(g,e);break;
         case 'nymph':e.born=g.turn;break;
         case 'zero':e.drug=drug(g);break;
       }
       if(keys.includes(k)||tanks.includes(k))together.push(e);
       if(e.hp)event(g,e,'変異 ・ '+form(g,e));
     }
     if(g.stage==='mtVisit'&&!s.stoodDown&&g.enemies.every(e=>e.step)){
       s.stoodDown=true;s.rest=g.turn+Number(!!g.resolvingEnemies&&s.acted===g.turn);
       event(g,core,'護衛解除・一度休み','down');
     }
     if(g.stage==='mt06'&&together.length>1)fuse(g,together);
     if(g.stage==='mt12')authenticate(g,together);
     if(g.stage==='mt11'&&!g.enemies[1].hp)s.uncooled=true;
   }
   for(const p of queenKit.party(g))if(!g.enemies[p.target]?.hp){
     const i=g.enemies.findIndex(e=>e.hp);
     if(i>=0)p.target=i;
   }
 }
 const repeated=(n,count)=>Array(count).fill(n);
 const move=(name,shots=[],opts={})=>({name,shots:typeof shots==='number'?[shots]:shots,...opts});
 const status=(id,count=1)=>({id,count,pile:'discard',label:({burn:'火傷',confusion:'混乱',injury:'負傷',frail:'弱体',down:'脱力'})[id]+count});
 const snakeSkill=i=>[move('噛みつき',36),move('乱れ牙',repeated(12,3)),move('丸呑み',72)][i];
 function beats(g,e,delta=0){return !e.step?18:(g.turn+delta-e.pulseStart)%2?0:42}
 function hatch(parts){
   const shots=[],skills=[],extra={};
   if(parts.includes('red')){shots.push(9,9,9);skills.push('乱咬')}
   if(parts.includes('blue')){extra.packGuard=18;skills.push('防護膜')}
   if(parts.includes('yellow')){shots.push(9);extra.status=status('burn',2);skills.push('熱毒')}
   return move(skills.join('＋'),shots,extra);
 }
 // Spread the base over six impacts so player thorns counter every shot.
 function needleVolley(g,e){
   if(!e.step)return move('圧殺連打',repeated(strike(g,'porcupine',2),6));
   if(!e.needles)return move('六連針砲・不発',[],{volley:true});
   const base=primary(g,36);
   return move('六連針砲',Array.from({length:6},(_,i)=>
     Math.floor(base/6)+Number(i<base%6)+(i<e.needles?needleBonus(g.stageBalance):0)),{volley:true});
 }
 function cover(g,e,c,commit=false){
   if(g.stage!=='mtVisit'||!e?.hp||state(g).stoodDown||c.type!=='攻撃'||!c.target||c.targetMode==='all')return e;
   const other=g.enemies[1-e.i];
   if(!other?.hp||!other.step||other.covered===g.turn)return e;
   if(commit){other.covered=g.turn;event(g,other,'かばう','shield')}
   return other;
 }
 function program(g,e){
   const s=state(g),c=g.enemies[0],a=turn(g,3),k=e.labRole,t=e.step;
   switch(k){
     case 'swallower':return move(t?'三連噛み':'噛みつき',repeated(12,t?3:1));
     case 'shelf':return move(t?'根を張る':e.bottles?'逃走・薬瓶破損':'逃走',16,t?{guard:20}:{dropBottle:true});
     case 'houndA':case 'houndB':return s.rest===g.turn?move('面会中・休み'):move('飛びかかり',14);
     case 'armor':case 'porcupine':{
       const boss=k==='porcupine';
       if(boss&&hasOpening(g)){
         if(e.labRest===g.turn)return move('針の再生',[],{strength:2});
         if(!a)return move('三連打',repeated(strike(g,k,0),3));
         if(a===1)return move('威嚇の鳴き声',repeated(strike(g,k,1),2),
           {status:{id:'labHowl',count:2,label:'次のターン 筋力−2'}});
         return needleVolley(g,e);
       }
       if(!a)return move('重装打撃',boss&&g.stageBalance?primary(g,66):30);
       if(a===1)return move('連続殴打',repeated(boss&&g.stageBalance?primary(g,20):12,boss?4:3));
       if(boss&&t)return e.needles?move('六連針砲',[primary(g,36),...repeated(10,e.needles)]):move('六連針砲・不発');
       return move('圧殺',boss?(g.stageBalance?primary(g,84):72):45);
     }
     case 'split':{
       const solo=g.stage==='mt02';
       return [move('体当たり',solo?30:24),move('三連咬',repeated(solo?12:9,3)),move('破裂撃',solo?48:36)][a];
     }
     case 'fang':return move('乱咬',[9,9,9]);
     case 'shell':return move('殻の守り',[],{partsGuard:12});
     case 'nerve':return move('神経波',9,{status:status('confusion')});
     case 'incomplete':return [move('縫合針',repeated(t?18:9,2)),t?move('肉体硬化',[],{guard:30}):move('組織再生',[],{heal:60}),move('叩きつけ',t?48:24)][a];
     case 'twin':
       if(!t)return move('交互打撃',(actionTurn(g)+e.i)%2?12:18);
       if(e.blast<=g.turn)return move('自爆',48,{explode:true});
       return move('臨界・残り'+(e.blast-g.turn),[],{guard:[0,30,18,0][e.blast-g.turn]});
     case 'beast':
       if(t&&!e.ate){
         const shield=alive(g,'shield');
         return move(!shield?'捕食・空振り':shield.step?'捕食・喉に刺さる':'捕食・回復',[],{eat:true});
       }
       return move('噛みつき',actionTurn(g)%2?24:30);
     case 'shield':return t?move('棘殻'):move('培養獣を守る',[],{protect:24});
     case 'red':case 'blue':case 'yellow':return t?hatch([k]):move('培養槽突進',k==='red'?12:9);
     case 'fusion':return hatch(e.parts);
     case 'larva':return [move('食い破り',30),move('翅の成長'),move('鱗粉の嵐',repeated(9,4+(e.pairs||0)))][t];
     case 'suture':
       if(!c.hp)return move('双牙',[12,12]);
       if(t)return move('吸血',[],{transfer:Math.min(24,c.hp)});
       return c.hp<c.max?move('縫合',[],{mend:true}):move('待機');
     case 'surgeon':
       if(e.graft==='fang')return move('乱れ噛み',repeated(9,4));
       if(e.graft==='shell')return move('装甲移植',9,{guard:30});
       if(e.graft==='nerve')return move('神経接続',15,{status:status('confusion',2)});
       if(t&&s.split&&s.part>=0){
         const part=parts[s.part];
         return move(alive(g,part)?'自己移植・'+names[part]:'移植・空振り',[],{part});
       }
       return move('麻酔銃',9);
     case 'camo':return t&&!e.hard?move('連続舌撃',repeated(9,4)):move('舌撃',30);
     case 'giant':return e.stun===g.turn?move('解凍硬直'):t?move('暴走拳',repeated(16,3)):move('凍結拳',30);
     case 'cooler':return move('冷却',[],{protect:30});
     case 'iris':return t?move('凝視',15,{status:status('frail')}):move('視線',9);
     case 'palm':return t?move('乱打',[6,6,6]):move('掌打',12);
     case 'voice':return t?move('絶叫',9,{status:status('confusion')}):move('音波',9);
     case 'snake':return s.cover===g.turn?move('身代わり'):s.shed===g.turn?move('脱皮'):snakeSkill(a);
     case 'skin':return e.ready>g.turn?move('構え'):snakeSkill(e.skill);
     case 'pulseHeart':return t?beats(g,e)?move('強拍動',42,{pulse:true}):move('休止'):move('拍動',18);
     case 'chimera':return [move('噛みつき',g.stageBalance?30:36),move('切り裂き',repeated(g.stageBalance?10:12,4)),move('体当たり',24,{guard:30}),
       move('捕食',e.wingPart?[36,12]:[36],{guard:e.shellPart?30:0})][t];
     case 'mimic':return t?move('正体露見',g.stageBalance?42:54):move('擬態',g.stageBalance?18:24);
     case 'cell':return c.step?move('異物認識',[],{strike:t?24:9}):move(t?'活性化':'異物認識',t?24:9);
     case 'queen':return move(g.labEggs?'毒針＋連鎖孵化':'毒針',[g.stageBalance?27:36,...repeated(g.stageBalance?6:9,g.labEggs||0)]);
     case 'nymph':return [move('突進',30),move('乱舞',[12,12,12]),move('命の灯火',90,{expire:true})][Math.min(2,Math.max(0,g.turn-e.born))];
     case 'zero':{
       const m=[move('切開',strike(g,k,0)),move('縫合針',repeated(strike(g,k,1),4)),move('経過観察',[],{guard:g.stageBalance?90:60}),move('最終処置',strike(g,k,3))][turn(g,4)];
       if(hasOpening(g)){
         if(g.turn===1)m.status={...status('burn',6),label:'捨て札に火傷6'};
         if(g.turn===2)m.status=status('down');
         if(g.turn===3)m.heal=30;
       }
       if(e.drug===0&&m.shots.length)m.shots.push(6,6);
       if(e.drug===2)m.heal=30;
       return m;
     }
     case 'brain':return [move('念動波',strike(g,k,0)),move('脳波連射',repeated(strike(g,k,1),5)),move('脳波砲',strike(g,k,2))][a];
     case 'fistHost':case 'centipede':case 'thousand':
       if(e.i!==s.host)return move('休眠');
       if(k==='fistHost')return move('剛腕',strike(g,k,a));
       if(k==='centipede')return move('百足',repeated(strike(g,k,a),[5,4,8][a]));
       return move('千眼',strike(g,k,a),{status:status(['injury','confusion','burn'][a],a===2?2:1)});
     case 'nameless':
       if(e.human)return move('回想・'+memories[e.step].name,[],{recall:true});
       return [move('拘束腕',strike(g,k,0)),move('乱打',repeated(strike(g,k,1),4),
         hasOpening(g)&&g.turn===2&&s.missed?{status:status('frail')}:{}),move('絶叫',[strike(g,k,2),...repeated(g.stageBalance?15:12,s.missed)])][a];
     default:throw Error('Unknown lab unit '+k);
   }
 }

 // The two personal effects that can change the enemy board before action
 // selection (bind damage and rebels) run on disposable data for previews.
 function beforeRound(g,team){
   for(const e of g.enemies)if(e.hp&&e.bind&&e.boundOn!==g.turn){
     e.boundOn=g.turn;
     g.resolveBind(e,team);
   }
   flush(g);
   if(g.stage==='mtB2'){
     const s=state(g);
     for(const k of s.rescued){
       const target=g.enemies[s.host];
       if(!target.hp)break;
       loseHP(g,target,12,names[k]+'の反逆');
       flush(g);
     }
   }
 }
 function project(g,team=queenKit.party(g)){
   if(g.previewingBinds||(!state(g).rescued?.length&&!g.enemies.some(e=>e.hp&&e.bind&&e.boundOn!==g.turn)))return g;
   const sim=g.previewBattle(g.target);
   sim.previewingBinds=true;
   // Hand infections spread at cleanup, before a lethal or mutating bind.
   // Card previews themselves must keep the current count until turn end.
   if(g.stage==='mtE5'&&!g.enemies[0].step)ailments.spreadInfection(sim);
   // Do not emit bind effects on the live party.
   const members=team.map(p=>p===g?sim:{hp:p.hp,echo:p.echo,awake:p.awake,fullAwakening:p.fullAwakening,events:[],pulse(){}});
   beforeRound(sim,members);
   return sim;
 }
 function order(g){
   if(!g.foe.order)return g.enemies.slice();
   return g.foe.order.map(i=>g.enemies[i]).filter(Boolean);
 }
 function stopped(g,e){
   const s=state(g),c=g.enemies[0];
   switch(g.stage){
     case 'mt04':{
       const left=g.enemies[0];
       return e.i===1&&left.hp&&!left.cancelNext&&left.blast<=g.turn&&
         (e.hp<=90||(!e.step&&e.hp-90<=half(e)));
     }
     case 'mt08':{
       const worm=alive(g,'suture');
       return !e.i&&worm?.step&&!worm.cancelNext&&e.hp<=24;
     }
     case 'mt09':{
       const tech=alive(g,'surgeon');
       return tech?.step&&!tech.graft&&!tech.cancelNext&&e.labRole===parts[s.part];
     }
     case 'mtE4':{
       if(!c.step)return false;
       let hp=c.hp;
       for(const x of g.enemies.slice(1)){
         if(e===x)return hp<=0;
         if(x.hp&&!x.cancelNext)hp-=x.step?24:9;
       }
       return !e.i&&hp<=0;
     }
     default:return false;
   }
 }
 function power(g,e,n){
   return Math.round(Math.max(0,n+e.str+(g.attackBonus||0))*(g.ascent>=9?1.1:1));
 }
 function preview(g,e,team=queenKit.party(g),committed=false){
   const old=e;
   if(!committed){g=project(g,team);e=g.enemies[e.i]}
   let m=!e?.hp?move('停止'):stopped(g,e)?
     move(g.stage==='mt09'?'移植対象':g.stage==='mt04'?'巻き込み':'行動前に撃破',[],{intercepted:true}):program(g,e);
   // A bind can split a single visible target into three before the volley.
   if(!committed&&old.labRole==='split'&&e.labRole==='fang'){
     const shots=g.enemies.filter(x=>x.hp&&parts.includes(x.labRole)&&!stopped(g,x)).flatMap(x=>program(g,x).shots);
     m=move('分裂後の合計',shots);
   }
   return action(g,e,team,m);
 }
 function reflectVolley(g,plan){
   // Each reflected hit throws off the aim of the remaining shots. Both
   // thorns sources together still count as one response per impact.
   if(hasOpening(g)&&g.stage==='mtB3'&&plan.hits===6&&(g.thorn>0||g.owns('vine'))){
     plan.needleCut=0;
     plan.shots=plan.shots.map((hit,i)=>{
       const cut=Math.min(i,hit);
       plan.needleCut+=cut;
       return hit-cut;
     });
   }
   return plan;
 }
 // A hypothetical attack uses the same per-hit modifiers as a live volley.
 function action(g,e,team,m=program(g,e)){
   const cut=g.jeffReduction(e,team)+(e.suppressed||0);
   const bases=m.shots.map(n=>Math.max(0,power(g,e,n)-cut));
   const shots=bases.map(n=>g.incomingDamage(e.down?reduced(n):n));
   const plan={index:actionTurn(g)-1,move:m,value:m.shots[0]||0,base:bases[0]||0,attack:shots[0]||0,hits:shots.length,
     guard:m.guard||0,defense:m.guard||0,strength:m.strength||0,heal:m.heal||0,delay:0,drain:0,tax:0,notice:'',shots};
   if(g.queenForge){
     queenForgeKit.suppress(g.queenForge,e,plan,g.legacyQueenOrdersReplay);
     if(plan.pressure)plan.shots=queenForgeKit.packets(g.queenForge,e,shots,g.legacyQueenOrdersReplay);
   }
   reflectVolley(g,plan);
   plan.packets=plan.shots;
   if(e.queenGuardCut?.turn===g.turn){
     const n=e.queenGuardCut.amount;
     queenForgeKit.suppressGuard(plan,n);
     for(const key of ['partsGuard','protect'])if(m[key])plan.move[key]=Math.max(0,m[key]-n);
   }
   return plan;
 }
 function total(g,team=queenKit.party(g)){
   const sim=project(g,team);
   return sim.enemies.reduce((n,e)=>n+(e.hp&&!e.cancelNext?preview(sim,e,team,true).shots.reduce((sum,v)=>sum+v,0):0),0);
 }
 function release(g,e){
   e.step=0;e.origin=e.hp;delete e.needles;
   event(g,e,'解除 ・ 攻撃モード','down');
 }
 function recall(g,e,s){
   const b=bands(e)[e.step];
   s.saved.push(b.name);
   s.recalledOn=g.turn;
   e.human=false;e.step++;e.hp=b.low-1;
   event(g,e,'「'+b.quote+'」','shield');
   if(s.saved.length===3){
     s.separated=true;e.name='分離した異形';
     event(g,e,'分離 ・ ナナを救出','shield');
   }
 }
 function resolve(g,team,e,plan){
   const s=state(g),c=g.enemies[0],m=plan.move;
   if(g.stage==='mtVisit')s.acted=g.turn;
   if(m.dropBottle&&e.hp&&e.bottles&&!e.step){e.bottles--;event(g,e,'薬瓶 残り'+e.bottles+'本','down')}
   if(m.status)for(const p of team)ailments.inflict(p,m.status);
   if(e.hp){
     if(m.volley)e.labRest=g.turn+1;
     if(m.protect&&c.hp)guard(g,e,m.protect,[c]);
     if(m.partsGuard)s.partsGuard=m.partsGuard;
     if(m.eat){
       e.ate=true;
       const shield=alive(g,'shield');
       if(shield){
         shield.hp=0;
         if(shield.step)loseHP(g,e,45,'喉に刺さる');
         else healHP(g,e,60);
       }
     }
     if(m.explode){
       e.hp=0;
       loseHP(g,g.enemies[1-e.i],90,'巻き込み');
     }
     if(e.labRole==='larva'&&e.step===1)e.pairs=Math.min(2,(e.pairs||0)+1);
     if(m.mend){loseHP(g,e,12,'縫合');healHP(g,c,24)}
     if(m.transfer)healHP(g,e,loseHP(g,c,m.transfer,'吸血'));
     if(m.part){
       const part=alive(g,m.part);
       if(part){part.hp=0;e.graft=m.part;event(g,e,'移植 ・ '+part.name)}
     }
     if(e.labRole==='skin'&&e.ready<=g.turn){e.spent=true;e.hp=0}
     if(m.pulse){
       if(s.pulse===g.turn)for(const heart of g.enemies)loseHP(g,heart,60,'過負荷');
       s.pulse=g.turn;
     }
     if(m.strike&&c.hp){
       loseHP(g,c,m.strike,'異物認識');
       if(c.hp)loseHP(g,e,30,'返り討ち');
     }
     if(e.labRole==='queen')for(const p of team)if(p.labEggs)p.labEggs--;
     if(m.expire){
       loseHP(g,e,e.hp-(lines(g,e)[0]||0),'寿命');
       if(e.hp){e.step++;e.born=g.turn+1;event(g,e,'世代交代 ・ '+form(g,e))}
     }
     if(m.recall&&e.human)recall(g,e,s);
     if(e.labRole==='armor'&&e.step&&g.turn%3===0)release(g,e);
   }
   flush(g);
 }
 function endRound(g){
   const s=state(g);
   if(g.stage==='mtB4'&&hasOpening(g)&&g.turn%3===0&&g.enemies[0].hp)
     event(g,g.enemies[0],'衰耗強化 ・ 1枚 '+(attritionPower(g)+3)+'点');
   // A prevented shot still uses the skin's only scheduled turn, and
   // the porcupine retracts its needles at the end of the firing turn.
   if(g.stage==='mtE1')for(const e of g.enemies)if(e.labRole==='skin'&&e.ready<=g.turn){
     e.spent=true;e.hp=0;
   }
   if(g.stage==='mtB3'){
     const e=g.enemies[0];
     if(g.turn%3===0&&e.hp&&e.step)release(g,e);
     if(e.labRest===g.turn){
       delete e.labRest;
       e.origin=e.hp;
     }
   }
   if(s.partsGuard){
     const shell=alive(g,'shell');
     if(shell)guard(g,shell,s.partsGuard,g.enemies.filter(x=>x.hp&&parts.includes(x.labRole)));
     delete s.partsGuard;
   }
   if(g.stage==='mt09'){
     const next=(s.part+1)%3;
     s.part=s.split?([next,(next+1)%3,(next+2)%3].find(i=>alive(g,parts[i]))??-1):next;
   }
   flush(g);
 }
 return {normal,elite,boss,eventFoes,eventRule,cover,actionTurn,trials,trialAt,treatment,lifeSupport,bossGuide,needleVolley,reflectVolley,hasOpening,protectedBody,floorHP,account,unlock,beforeDraw,used,attritionPower,labBombs,usesBossRates,bossRate,nextBossRate,primary,profile,bossRule,previousHP,bossHPBeforeV4,bossHPBeforeV5,bossTextBeforeV5,previousText,ids:[...normal,...elite,...boss],names,parts,drugs,memories,state,form,program,lines,bands,drug,
   infections,scaledHP,thorns,beats,snakeSkill,nextHost,area,route,build,hit,begin,flush,project,preview,action,power,total,beforeRound,order,resolve,endRound};
}
if(typeof module!=='undefined')module.exports=createMutation;

'use strict';

// All base numbers here are the displayed values for a solo, difficulty-zero run.
// Keep the signal on the battle clock. The only shared mutable state is on enemies.
function createRailway({encounters,seededOrder,enemyScale,reduced,queenKit,ailments}){
 const normal=[],elite=[],boss=[];
 const names={
   thief:'貨物泥棒',warden:'耳の大きな巡回員',fugitive:'金庫を背負う逃亡者',
   rider:'異形化した乗客',car:'装甲保線車',gate:'遮断機の怪異',bag:'網棚の忘れ物',
   hand:'迷い手',wagon:'暴走販売ワゴン',shears:'小型の検札鋏',freight:'脱線した貨車',punch:'暴走検札機',
   cutter:'切符切りの車掌',engine:'無人重機関車',crowd:'満員電車の群体',split:'分離した乗客',
   dispatcher:'狂った運行管理者',driver:'杭打ち機',blade:'回転刃車',beast:'架線の雷獣',
   clerk:'遺失物係',tool:'赤い工具鞄',armor:'白い防具鞄',
   terminal:'暴走機関車《終着》',eternal:'永遠の車掌',shadow:'影の乗客',
   up:'上り',down:'下り',station:'廃駅の主',lamp:'非常灯'
 };
 const trains=['','特急','各駅停車','貨物列車'];
 const signals=['青','黄','赤'];
 const signal=g=>(Math.max(1,g.turn)-1)%3;
 const schedule=g=>{const n=Math.floor((g.turn-1)/3)%3;return [n+1,(n+1)%3+1]};
 const alive=(g,role)=>g.enemies.find(e=>e.hp&&e.railRole===role);
 const partner=(g,e)=>e.pairGate&&g.enemies.find(x=>x!==e&&x.hp&&x.pairGate===e.pairGate);
 const group=(g,role)=>g.enemies.filter(e=>e.hp&&e.railRole===role);
 const auxiliary=new Set(['split','driver','blade','tool','armor','shadow','lamp']);
 const plateRule='攻撃でHPを削ったヒットごとにプレート−1。敵ターン終了時にプレート分のブロックを得てからプレート−1。';
 const jump='黄でも蹴りで4点。赤で吊り革を離し、飛びかかりで2回攻撃する。';
 const parcel='鞄の残りHPに応じて、赤で4点ずつ攻撃し、迷い手1〜3体に入れ替わる。';
 const service='黄に乗客を指定。赤の配達時に乗客のHPが半分以下なら8回復、半分超なら飛びかかりが1回増える。';
 const repair='黄に補修先を指定。装甲突進の後、保線車のプレートを3補修する（上限10）。';
 const scissors='固定の相方とそろえば各5点。片方を失った鋏は2点に下がる。';
 function add(pool,title,trait,rule,tip,...units){
   const kind=pool===normal?'fight':pool===elite?'elite':'boss';
   const tag=pool===normal?String(pool.length+1).padStart(2,'0'):(pool===elite?'E':'B')+(pool.length+1);
   const key='rail'+tag;
   pool.push(key);
   encounters[key]={rail:true,sector:1,kind,name:title||names[units[0][0]],place:'暴走鉄道',trait,rule,tip,
     hp:units[0][1],hpPerFloor:0,railUnits:units};
 }
 add(normal,null,'吊り革の反動',jump,'黄では今の一撃と次の赤の予告を見比べよう。',['rider',60]);
 add(normal,null,'装甲突進',plateRule+'赤は6＋残りプレート×2点。','赤の直前まで、連撃で突進の威力を削れる。',['car',72]);
 add(normal,null,'踏切封鎖','赤で14点の攻撃後、自分に10ブロック。','遮断機が下りる前に攻めよう。',['gate',81]);
 add(normal,null,'飛び出し',parcel,'残りHPの2/3と1/3が境目。倒し切れば中身も消える。',['bag',81]);
 add(normal,'乗客と販売ワゴン','車内販売',service,'配達先を倒せば、その周期の配達は空振りする。',['rider',48],['wagon',33]);
 add(normal,'東口の検札鋏','往復切符',scissors,'まず片方だけでも倒そう。',['shears',39,'東口'],['shears',39,'東口']);
 add(normal,null,'積み荷落下','青の攻撃後に12ブロックの鎖。黄の間に壊すと赤の攻撃が24点から8点に下がる。','黄終了時に威力が確定。鎖は1でも残れば落下を防げない。',['freight',96]);
 add(normal,'保線車と検札機','応急補修',plateRule+repair,'突進前に車両を破壊すると補修は空振り。',['car',60],['punch',30]);
 add(normal,'遮断機と忘れ物','通路封鎖',parcel+'その後、遮断機が攻撃して敵全体に5ブロック。','迷い手にもブロックが付く。鞄を削って数を減らそう。',['gate',48],['bag',60]);
 add(normal,'特急の車内販売','臨時停車',service+'鋏は片道切符で2点。','乗客を先に倒して配達を空振りさせよう。',['rider',45],['shears',27],['wagon',33]);
 add(normal,'保線班と検札鋏','夜間保線',plateRule+repair+'鋏は片道切符で2点。','今の突進を弱めるか、次の補修を止めるかを選ぼう。',['car',48],['punch',24],['shears',21]);
 add(normal,'東西の検札鋏','東口・西口',scissors+'東口と西口で組み直すことはない。','東西から1体ずつ倒すと、赤の攻撃は合計4点。',['shears',24,'東口'],['shears',24,'東口'],['shears',24,'西口'],['shears',24,'西口']);

 add(elite,null,'切り傷','HPを削られたヒットごとに《負傷》1枚を捨て札に加える。3ターン目は連続検札、6ターン目は最終検札。','連撃は1発単位で防ごう。最終検札は負傷の枚数にかかわらず固定威力。',['cutter',168]);
 add(elite,null,'加速','赤の突進後に加速＋1（上限2）。突進は20＋加速×8点。青の体当たりを完全に防ぐと加速−1。','青でHPを守り切ると次の赤が軽くなる。',['engine',180]);
 add(elite,null,'降車ベル','本体のHPが75％、50％、25％に達するたび、攻撃の処理後に乗客が分離。黄の終了時に一斉降車の参加者が決まる。','赤に分離した乗客は次の赤まで待機。本体を倒せば勝利。',['crowd',198]);
 add(elite,null,'出発指令','黄の開始時に作業機を1機指名。2機とも残っていれば初回は抽選、以降は交互。赤に指名先だけが突撃する。','指名先を壊せば指令は空振り。黄の開始時に作業機がなければ管理者が攻撃。',['dispatcher',162],['driver',24],['blade',24]);
 add(elite,null,'集電器','青の攻撃後に20ブロック。黄の終了時に残ったブロックを赤の大放電10点に加算する。','本体への攻撃で集電器を削れる。余ったダメージは本体に通る。',['beast',168]);
 add(elite,null,'遺失物回収','黄で2つの鞄を並べる。赤の回収で赤い工具鞄は攻撃＋16、白い防具鞄は攻撃後に20ブロック。','両方を壊すと回収直前に激怒し、筋力が永続で3増える。',['clerk',150]);

 // Per-hit power by signal, before plates, passengers and the A10 bonus.
 const bossAttacks=[
   {terminal:[14,4,20],eternal:[12,5,16],up:[14,8,32],down:[7,4,7],station:[7,8,14]},
   {terminal:[24,10,34],eternal:[24,10,28],up:[22,16,46],down:[11,8,11],station:[12,18,30]},
   {terminal:[22,9,32],eternal:[22,9,26],up:[20,15,43],down:[10,7,10],station:[11,17,28]}
 ];
 const bossProfile=version=>bossAttacks[version>=5?2:version?1:0];
 const collision=n=>plateRule+'赤の衝突は'+n+'＋プレート×2点。赤の終了後に次の車両を連結し、プレートを8に戻す。';
 const inspection=n=>'青の開始時に影の乗客が1体乗車。最大3体で、倒されるまで残る。赤は車掌の'+n+'点に加え、乗客1体につき6点の追撃。';
 add(boss,null,'装甲列車',collision(bossAttacks[2].terminal[2]),'プレートを削れば次の衝突と次の防御を同時に弱められる。',['terminal',770]);
 add(boss,null,'一斉検札',inspection(bossAttacks[2].eternal[2]),'赤でも乗客を倒せば追撃が減る。車掌を倒せば勝利。',['eternal',800]);
 add(boss,'双頭列車《上りと下り》','折り返し運転','上りと下りが周期ごとに先頭を交代。後方は青に先頭へ12ブロック。片方を倒すと次の青から生き残った車両が両方の攻撃を交互に使う。','先頭を倒すとその周期の突進は中止。両方倒せば勝利。',['up',420],['down',420]);
 add(boss,null,'終電通過','時刻表は1・2番線、2・3番線、3・1番線の順。黄と赤で点灯中の非常灯を壊すと運休。本体HPが初めて半分以下になると全灯が全快し、その場で運転を再開する。','復旧は一度だけ。時刻表は進まず、復旧後も攻撃前なら再び壊せる。',['station',770]);

 // Named IDs keep optional fights out of all route and ambush pools.
 const eventFoes={};
 function special(n,key,role,hp,place,trait,railAttacks,tip){
   const spec=eventFoes[n]=encounters[key]={key,rail:true,railEvent:n,sector:1,kind:'event',name:names[role],
     hp,hpPerFloor:0,place,trait,railAttacks,tip,railUnits:[[role,hp]]};
   spec.rule=eventRule(spec);
 }
 // Before the fight g.attackBonus can still refer to a different enemy.
 // Preview the approaching train with its own stats, then apply the same
 // per-hit rounding as the battle. The guide's A0 examples use the base values.
 function eventRule(spec,g){
   const [blue,yellow,red]=spec.railAttacks;
   const fresh=g&&{ascent:g.ascent,attackBonus:g.ascension?0:g.difficulty};
   const points=n=>fresh?power(fresh,{str:0},n):n;
   const opening='青で'+points(blue)+'点、黄で'+points(yellow)+'点。';
   if(spec.railEvent===12)return opening+'赤で予告した箱を1つ壊し、'+points(red)+'点攻撃。';
   if(spec.railEvent===13){
     const extra=fresh?.ascent>=9?'難度補正後は5枚で'+points(red+3)+'点、6枚で'+points(red+6)+'点。':'';
     return opening+'青・黄で使ったカードが4枚までなら赤は'+points(red)+'点。超過1枚につき基本威力＋3。'+extra;
   }
   return opening+'最初の赤で60 Gを投げて'+points(red)+'点×3回。2回目の赤で逃走。';
 }
 special(12,'railGlassRun','thief',88,'硝子の引越便','箱割り',[8,6,12],
   '倒せば勝利。薬瓶1本、60 G、カード1枚強化の順に失う。');
 special(13,'railQuiet','warden',86,'静粛車両','騒音計',[7,5,6],
   '巡回員を倒せば勝利。赤では枚数が増えず、次の青でリセット。');
 special(14,'railEscape','fugitive',102,'金庫を背負う逃亡者','硬貨投げ',[6,8,6],
   '逃走前に倒せば残金と異常物品1個。逃走されると10 Gだけ。');

 // Reuse the existing route generator and encounter bag without consuming a
 // deck, map or reward draw. Each of the six elite and four boss slots maps 1:1.
 function area(seed){return seededOrder({state:(seed^0x5241494c)>>>0}).random()<.5?'rail':'city'}
 function route(g){
   const ids=new Map();
   let i=0,j=0;
   encounters.forEach((spec,id)=>{
     if((spec.sector||1)===1)ids.set(id,spec.kind==='elite'?elite[i++]:spec.kind==='boss'?boss[j++]:normal[0]);
   });
   // Leave the map's numeric slots intact until a visit. Normal encounters
   // are drawn on entry (including event ambushes), never on unvisited paths.
   for(const n of g.map)if(n.type==='elite'||n.type==='boss')n.railStage=ids.get(n.stage);
 }
 function health(g,hp,opening=false){
   const solo=g.stageBalance&&g.ascension?Math.ceil(hp*(g.ascent>=8?11:10)/10):Math.ceil(hp*(g.enemyHPFactor/enemyScale));
   return opening?solo:Math.ceil(solo*(10+8*((g.partySize||1)-1))/10);
 }
 function make(g,i,role,hp,opening=false){
   const max=health(g,hp,opening);
   const e={i,stage:g.stage,railRole:role,name:names[role],hp:max,max,block:0,bind:0,str:0,frost:0,wound:0,weak:0,down:0,taken:0,largest:0};
   if(auxiliary.has(role))e.device=names[role];
   if(role==='car'||role==='terminal')e.plate=role==='car'?10:8;
   if(role==='thief')e.boxes=['vial','gold','upgrade'];
   if(role==='fugitive')e.money=120;
   if(role==='crowd')e.separated=0;
   if(role==='engine')e.speed=0;
   if(role==='driver'||role==='blade'||role==='lamp')e.name=i+'番線・'+e.name;
   if(role==='shadow'||role==='split')e.name+=' '+'ABC'[i-1];
   return e;
 }
 function spawn(g,team,i,role,hp,opening=false){
   const e=g.enemies[i]=make(g,i,role,hp,opening);
   if(!opening)for(const p of team){
     if(p.duet)p.duet.marks[i]=0;
     p.sight[i]=null;
     queenKit.forget(p,i);
   }
   return e;
 }
 function board(g,team,opening=false){
   for(let i=1;i<=3;i++)if(!g.enemies[i]?.hp){
     spawn(g,team,i,'shadow',18,opening);
     if(!opening)for(const p of team)p.events.push([0,'影の乗客が乗車','strength']);
     break;
   }
 }
 // Opening HP for saves and action logs recorded before stage balance v1.
 const previousText={
   rail04:{tip:"HP30と15が境目。倒し切れば中身も消える。"},
   railB1:{rule:collision(bossAttacks[0].terminal[2])},
   railB2:{rule:inspection(bossAttacks[0].eternal[2])}
 };
 const previousHP={
   rail01:[38], rail02:[44], rail03:[42], rail04:[45], rail05:[24,18], rail06:[22,22],
   rail07:[52], rail08:[36,18], rail09:[28,45], rail10:[24,14,18], rail11:[36,18,14],
   rail12:[14,14,14,14], railE1:[110], railE2:[120], railE3:[120], railE4:[90,20,20],
   railE5:[105], railE6:[100], railB1:[560], railB2:[500], railB3:[270,270], railB4:[480]
 };
 const bossHPBeforeV4={railB1:[900],railB2:[930],railB3:[480,480],railB4:[900]};
 const bossHPBeforeV5={railB1:[810],railB2:[840],railB3:[440,440],railB4:[810]};
 const bossTextBeforeV5={
   railB1:{rule:collision(bossAttacks[1].terminal[2])},
   railB2:{rule:inspection(bossAttacks[1].eternal[2])}
 };
 // The A10 bonus belongs to the main attack only. One counter on the
 // leader is shared by the party and survives a lamp restart or a new car.
 const rushGoals={
   railB1:['プレートを0にする',1],
   railB2:['影の乗客を2体倒す',2],
   railB3:['どちらかの車両を倒す',1],
   railB4:['非常灯を2つ壊す',2]
 };
 const rushBonus=12;
 function release(g,team){
   const core=g.enemies[0];
   if(!core.rushLeft)return;
   core.rushLeft--;
   if(core.rushLeft===0)for(const p of team)p.events.push([0,'A10 暴走運転を解除','down']);
 }
 function build(g){
   if(g.foe.kind==='fight')g.lineup='1-'+g.stage.slice(-2);
   g.enemies=g.foe.railUnits.map(([role,hp,gate],i)=>{
     const e=make(g,i,role,hp,true);
     if(gate){e.pairGate=gate;e.name=gate+'・検札鋏 '+'AB'[i%2]}
     return e;
   });
   if(g.stage==='railB2')board(g,[g],true);
   if(g.stage==='railB3')g.enemies[0].lead=0;
   if(g.stageBalance&&g.ascent===10&&rushGoals[g.stage])g.enemies[0].rushLeft=rushGoals[g.stage][1];
 }

 const power=(g,e,n)=>Math.round(Math.max(0,n+e.str+(g.attackBonus||0))*(g.ascent>=9?1.1:1));
 const idle=(name='待機',notice='')=>({name,notice});
 const hit=(name,value,hits=1,notice='')=>({name,value,hits,notice});
 const inspect=[
   hit('二度切り',6,2),hit('鋏の柄',10),hit('連続検札',6,3),
   hit('二度切り',7,2),idle('最終検札の放送'),hit('最終検札',34)
 ];
 function cargo(g,e){
   const target=g.enemies[e.recipient];
   if(e.recipient<0)return hit('ワゴン突進',10);
   if(!target?.hp)return idle('配達は空振り','指定した乗客がいない');
   const meal=target.hp*2<=target.max;
   return {name:meal?'異界の駅弁':'特急コーヒー',delivery:meal?'meal':'coffee',recipient:target.i,
     notice:'乗客HP'+Math.floor(target.max/2)+'以下で8回復、超過で今回＋1撃'};
 }
 function train(g,e,phase){
   const core=g.enemies[0],lead=g.enemies[core.lead];
   const down=Math.floor((g.turn-1)/3)%2===1;
   if(!lead?.hp)return idle('先頭車両を喪失','今回の突進は中止。次は'+(down?'上り':'下り')+'の攻撃');
   if(e!==lead)return phase===0?{name:'後方支援',protect:lead.i,guardLead:12,notice:'先頭に12ブロック'}:
     idle('後方車両','次は'+(down?'上り':'下り')+'が先頭');
   const profile=bossProfile(g.stageBalance);
   const m=down?hit(['車輪','火花','連続轢過'][phase],profile.down[phase],phase===2?4:2):
     hit(['排障器','警笛','正面衝突'][phase],profile.up[phase]);
   m.notice=(down?'下り':'上り')+(g.enemies.every(x=>x.hp)?'が先頭':'の攻撃を使用')+'・次は'+(down?'上り':'下り');
   return m;
 }
 // Only project guaranteed hits. With multiple targets, Mira can choose
 // someone else, and inspecting the forecast must never roll that choice.
 function automatic(g,e,team){
   let block=e.block,hits=0,random=false;
   for(const p of team){
     if(!p.hp)continue;
     const mira=p.elias&&!p.elias.severed,discharge=p.energy>0&&p.relics?.includes('kuze_discharge');
     if(!mira&&!discharge)continue;
     // The online client also receives plain ally snapshots. Borrow the
     // combat methods without changing either the ally or the live player.
     const actor=Object.assign(Object.create(Object.getPrototypeOf(g)),p,{foe:g.foe});
     if(discharge)block-=actor.effectPower(e,12*Math.min(3,p.energy));
     if(mira){
       if(g.enemies.some(x=>x.hp&&x.i!==e.i)){random=true;continue}
       actor.down=Math.max(0,(p.down||0)-1)+Number(p.shockTurn===p.turn);
       const damage=actor.effectPower(e,p.elias.strength*(p.elias.multiplier||1),'attack');
       if(damage>Math.max(0,block))hits++;
       block-=damage;
     }
     block=Math.max(0,block);
   }
   return {block:Math.max(0,block),hits,random};
 }
 function action(g,e,phase,next,team,committed){
   const all=g.enemies,core=all[0],solo=g.foe.railUnits.length===1;
   const blue=phase===0,yellow=phase===1,red=phase===2;
   const eventAttack=g.foe.railAttacks?.[phase];
   const attack=bossProfile(g.stageBalance)[e.railRole]?.[phase];
   const auto=red&&!committed&&e.plate?automatic(g,e,team):null;
   const plate=Math.max(0,(e.plate||0)-Number(next)-(auto?.hits||0));
   const note=auto?.hits?'（ミラの攻撃を含む）':auto?.random&&plate?'（ミラの攻撃先で変動）':'';
   switch(e.railRole){
     case 'thief':{
       const box={vial:'薬瓶',gold:'60 G',upgrade:'カード強化'}[e.boxes[0]];
       const notice=box?'次に壊す箱：'+box+' ／ 残り'+e.boxes.length+'箱':'箱はもうない';
       return red?{...hit(box?'箱割り':'バールを振るう',eventAttack,1,box?box+'の箱を破壊':notice),smash:box}:
         hit(blue?'こじ開け':'品定め',eventAttack,1,notice);
     }
     case 'warden':{
       const count=g.railNoise||0,bonus=Math.max(0,count-4)*3;
       const notice='青＋黄で'+count+'枚 ／ 超過分の基本威力 ＋'+bonus;
       return red?hit('静粛に！',eventAttack+bonus,1,notice):hit(blue?'巡回':'聞き耳',eventAttack,1,notice);
     }
     case 'fugitive':
       if(!red)return hit(blue?'体当たり':'金庫で殴る',eventAttack,1,'残金'+e.money+' G ／ 次の赤で'+(e.money===120?'60 Gを投げる':'逃走'));
       return e.money===120?{...hit('硬貨投げ',eventAttack,3,'60 Gを消費・残金60 G'),spend:60}:
         {...idle('逃走','戦闘終了。落とした10 Gだけ獲得'),escape:true};
     case 'rider':{
       if(blue)return hit('鞄で殴る',g.stageBalance?(solo?14:11):(solo?8:6));
       if(yellow)return hit('吊り革蹴り',4);
       const w=alive(g,'wagon');
       const coffee=w&&(next||!w.cancelNext)&&cargo(g,w).delivery==='coffee';
       return hit('飛びかかり',solo?8:6,coffee?3:2,coffee?'コーヒーで＋1撃':'');
     }
     case 'car':return blue?hit('車体当たり',g.stageBalance?(solo?16:12):6):yellow?idle('車輪の空転'):
       hit('装甲突進',6+2*plate,1,'6＋プレート'+plate+'×2'+note);
     case 'punch':{
       if(blue)return hit('切符を刻む',g.stageBalance?4:3,2);
       if(yellow)return idle(e.recipient<0?'暴走警報':'補修予告');
       if(e.recipient<0)return hit('暴走検札',6,2);
       if(!all[e.recipient]?.hp)return idle('補修は空振り','保線車は破壊済み');
       return {name:'応急補修',repair:e.recipient,notice:'突進後、保線車のプレート＋3（上限10）'};
     }
     case 'gate':return blue?hit('横棒を振る',g.stageBalance?(solo?18:10):(solo?8:5)):yellow?idle('踏切警報'):
       {...hit('踏切封鎖',solo?14:8),packGuard:solo?10:5};
     case 'bag':{
       if(blue)return hit('鞄落とし',g.stageBalance?(solo?16:10):6);
       if(yellow)return idle('ファスナーが開く');
       const count=Math.ceil(e.hp*3/e.max);
       return {...hit('飛び出し',4,count,'迷い手'+count+'体に交代（各HP'+health(g,10)+'）'),open:count};
     }
     case 'hand':return blue?hit('引っかく',4):yellow?idle('手招き'):hit('連続引っかき',3,2);
     case 'wagon':return blue?hit('車輪でひく',g.stageBalance?9:4):yellow?idle(e.recipient<0?'暴走予告':'注文票・乗客'):cargo(g,e);
     case 'shears':return blue?hit('入鋏',g.stageBalance?(g.stage==='rail06'?9:5):(g.stage==='rail06'?4:3)):yellow?hit('切符を切る',2):
       partner(g,e)?hit('往復切符',5,1,e.pairGate+'の相方がいれば5、単独で2'):hit('片道切符',2);
     case 'freight':{
       if(blue)return {...hit('荷台をぶつける',g.stageBalance?19:8,1,'積み荷の鎖'),afterGuard:12};
       if(yellow)return idle('警笛','鎖 '+e.block+'/12');
       return (next?automatic(g,e,team).block:e.charge)>0?hit('積み荷落下',24,1,next?'黄で鎖を壊すと8点':'鎖が残った'):
         hit('破片飛散',8,1,next&&e.block?'ターン終了時の自動攻撃で鎖を破壊':'鎖を破壊');
     }
     case 'cutter':{
       const m=inspect[(g.turn-1+Number(next))%6];
       return {...m,notice:m.value?'HP被弾ごとに捨て札へ《負傷》1枚（最大'+m.hits+'枚）':''};
     }
     case 'engine':return blue?hit('体当たり',g.stageBalance?16:12,1,'完全防御で加速−1'):yellow?hit('蒸気噴射',g.stageBalance?5:4,2):
       hit('暴走突進',20+8*e.speed,1,'加速'+e.speed+'・突進後＋1（上限2）');
     case 'crowd':return blue?hit('押し合い',g.stageBalance?18:12):yellow?hit('駆け込み',g.stageBalance?14:8):hit('一斉降車',14,1,
       '参加'+group(g,'split').filter(x=>next||x.ringing).length+'体・各6点');
     case 'split':return red&&(next||e.ringing)?hit('追撃',6):idle(red?'次の赤まで待機':yellow?'降車ベル':'扉に集合');
     case 'dispatcher':{
       if(!red)return hit('警棒',g.stageBalance?16:8);
       if(!e.dispatch)return hit('警棒強打',g.stageBalance?20:14);
       return all[e.dispatch].hp?idle(e.dispatch+'番線に指令','指名先を破壊すると突撃中止'):idle('指令は空振り',e.dispatch+'番線は応答なし');
     }
     case 'driver':case 'blade':{
       if(blue)return hit('作業突進',g.stageBalance?6:4);
       if(e.i!==core.dispatch)return idle();
       if(yellow)return idle('指名中');
       return e.i===1?hit('杭打ち突撃',24):hit('回転突撃',6,4);
     }
     case 'beast':{
       if(blue)return {...hit('飛びかかり',g.stageBalance?18:12,1,'集電器を展開'),afterGuard:20};
       if(yellow)return hit('雷爪',g.stageBalance?13:8,1,'集電器 '+e.block+'/20');
       const charge=(next?automatic(g,e,team).block:e.charge)||0;
       return hit('大放電',10+charge,1,'10＋黄終了時の残りブロック'+charge+(next&&charge<e.block?'（自動攻撃を含む）':''));
     }
     case 'clerk':{
       if(blue)return hit('台帳で殴る',g.stageBalance?18:14);
       if(yellow)return hit('鍵束',g.stageBalance?12:8);
       const tool=!!alive(g,'tool'),armor=!!alive(g,'armor'),angry=!tool&&!armor;
       const rage=angry&&!queenKit.buffProhibited(team)&&!team.some(p=>p.hp&&p.queen?.next.tribute)?3:0;
       return {...hit(angry?'激怒':'遺失物回収',12+(tool?16:rage),1,angry?'回収前に筋力＋'+rage+'（永続）':'赤で＋16点、白で防御20、両方破壊で筋力＋3'),
         collect:true,rageGain:angry?3:0,afterGuard:armor?20:0};
     }
     case 'tool':case 'armor':return idle('回収対象',e.railRole==='tool'?'係の攻撃＋16':'係に20ブロック');
     case 'terminal':return blue?hit('連結器',attack):yellow?hit('車両切り離し',attack,2):
       {...hit('車両衝突',attack+2*plate,1,attack+'＋プレート'+plate+'×2'+note+'・終了後8に戻る'),plate};
     case 'eternal':{
       if(blue)return hit('合図灯',attack);
       if(yellow)return hit('改札鋏',attack,2);
       const follow=group(g,'shadow').length;
       return {...hit('一斉検札',attack,1,'切符'+follow+'枚・乗客1体につき1回追撃'),follow,followBase:6};
     }
     case 'shadow':return idle('乗車中','車掌の追撃＋1回');
     case 'up':case 'down':return train(g,e,phase);
     case 'station':return blue?hit('改札扉',attack,2):yellow?hit('構内放送',attack):hit('終電通過',attack,1,
       schedule(g).map(i=>i+'番線'+(all[i]?.hp?'':'運休')).join(' → '));
     case 'lamp':return !red?idle('点灯',trains[e.i]):e.i===1?hit(trains[1],12):e.i===2?hit(trains[2],3,3):
       {...hit(trains[3],6,1,'通過後に主へ18ブロック'),protect:0,guardLead:18};
     default:throw new Error('Unknown railway role: '+e.railRole);
   }
 }
 function preview(g,e,next=false,team=queenKit.party(g),committed=false){
   const index=next?2:signal(g);
   const move=e.hp?action(g,e,index,next,team,committed):idle('停止');
   if(index===2&&move.value&&!e.device&&g.enemies[0].rushLeft&&move.plate!==0){
     // A four-hit train divides the same total bonus across the four hits.
     move.value+=rushBonus/move.hits;
     move.notice+=(move.notice?'・':'')+'暴走運転＋'+rushBonus;
   }
   const {value=0,hits=1,notice='',afterGuard=0}=move;
   const base=value>0?power(g,e,value):0,down=e.down>Number(next);
   if(move.follow)move.followPower=power(g,e,move.followBase);
   return {index,value,hits,base,guard:afterGuard,defense:afterGuard,attack:down?reduced(base):base,move,
     notice,heal:0,delay:0,drain:0,tax:0,strength:0};
 }

 // Units joining a fight get a fresh slot. A concealed lamp keeps its HP,
 // but is absent from targeting, area damage and the enemy action order.
 function lamps(g,team,restore=false){
   const visible=signal(g)!==0||!restore;
   for(let i=1;i<=3;i++){
     const old=g.enemies[i],lit=visible&&schedule(g).includes(i);
     const hp=restore||!old?health(g,24):(old.stored??old.hp);
     if(lit&&old?.hp){old.hp=hp;continue}
     const e=spawn(g,team,i,'lamp',24);
     if(lit)e.hp=hp;
     else{e.stored=hp;e.hp=0}
   }
 }
 function damaged(g,e,isHit){
   if(isHit&&e.plate>0)--e.plate;
   if(g.enemies[0].rushLeft&&(
      e.railRole==='terminal'&&!e.plate||
      !e.hp&&['shadow','up','down','lamp'].includes(e.railRole)
   ))release(g,queenKit.party(g));
   if(e.railRole==='station'&&e.hp&&!e.restored&&e.hp*2<=e.max){
     e.restored=true;
     const team=queenKit.party(g);
     lamps(g,team,true);
     for(const p of team)p.events.push([0,'全番線復旧・運転再開','strength']);
   }
 }
 // Check after a whole play, including repeats and area effects. All crossed
 // thresholds count, but newly separated passengers never take the same hit.
 function separate(g,team=queenKit.party(g)){
   const e=g.enemies[0];
   if(e.railRole!=='crowd'||!e.hp||g.resolvingCard||g.cardResolving)return;
   while(e.separated<3&&e.hp*4<=e.max*(3-e.separated)){
     const rider=spawn(g,team,++e.separated,'split',12);
     rider.ringing=false;
     for(const p of team)p.events.push([0,'乗客が分離','strength']);
   }
 }
 function hitPlayer(g,e){
   if(e.railRole==='cutter')ailments.inflict(g,{id:'injury',count:1,pile:'discard',label:'切り傷・負傷'});
   if(e.railRole==='engine'&&signal(g)===0)e.breakthrough=true;
 }
 function order(g){
   const list=g.enemies.slice();
   // The lead's stale block expires before the rear engine adds new block.
   if(g.stage==='railB3'&&list[0].lead===1)return list.reverse();
   if(signal(g)!==2)return list;
   if(g.stage==='railB4')return [list[0],...schedule(g).map(i=>list[i])];
   // Delivery precedes the jump. The bag opens before the gate protects
   // everyone. The inspector follows the armored car in its original slot.
   const priority=e=>['wagon','bag'].includes(e.railRole)?0:1;
   return list.sort((a,b)=>priority(a)-priority(b));
 }
 function beforeAction(g,team,e,plan){
   const {move}=plan;
   if(move.smash){e.boxes.shift();for(const p of team)p.events.push([e.i,move.smash+'の箱が壊れた','down'])}
   if(move.spend)e.money-=move.spend;
   if(move.collect){
     for(const x of g.enemies)if(x.railRole==='armor'||x.railRole==='tool')x.hp=0;
     if(move.rageGain){
       const gain=queenKit.allowBuff(team,move.rageGain);
       e.str+=gain;
       if(gain)for(const p of team)p.events.push([e.i,'激怒・筋力＋'+gain,'strength']);
     }
   }
 }
 function resolve(g,team,e,plan){
   const {move,index,guard}=plan;
   if(!e.hp)return;
   const tell=(x,label,type='shield')=>{for(const p of team)p.events.push([x.i,label,type])};
   const grant=(x,value)=>{
     if(x?.hp&&value){
       const n=queenKit.allowGuard(team,x,value);
       x.block+=n;if(n)tell(x,'ブロック＋'+n);
     }
   };
   if(move.escape){e.escaped=true;e.hp=0;tell(e,'逃走','down');return}
   if(guard)grant(e,guard);
   if(move.guardLead)grant(g.enemies[move.protect],move.guardLead);
   if(move.delivery){
     const target=g.enemies[move.recipient];
     if(target?.hp){
       if(move.delivery==='meal'){
         const n=Math.min(8,target.max-target.hp);
         target.hp+=n;tell(target,'駅弁・回復＋'+n);
       }else tell(target,'コーヒー・＋1撃','strength');
     }
   }
   if(move.open){
     e.hp=0;
     for(let j=0;j<move.open;j++){
       const x=spawn(g,team,j?g.enemies.length:e.i,'hand',10);
       x.name+=' '+'ABC'[j];
     }
     tell(e,'迷い手×'+move.open,'strength');
   }
   if(move.repair!=null){
     const car=g.enemies[move.repair];
     if(car?.hp){
       const n=Math.min(3,10-car.plate);
       car.plate+=n;tell(car,'補修・プレート＋'+n);
     }
   }
   if(e.railRole==='engine'){
     if(index===0&&!e.breakthrough&&e.speed>0){--e.speed;tell(e,'減速・加速−1','down')}
     if(index===2&&e.speed<2){++e.speed;tell(e,'加速＋1','strength')}
     delete e.breakthrough;
   }
 }
 function prepareYellow(g,team){
   for(const e of g.enemies){
     if(!e.hp)continue;
     if(e.railRole==='wagon'||e.railRole==='punch')
       e.recipient=alive(g,e.railRole==='wagon'?'rider':'car')?.i??-1;
     if(e.railRole==='dispatcher'){
       const [a,b]=g.enemies.slice(1);
       if(!a.hp||!b.hp)e.dispatch=a.hp?1:b.hp?2:0;
       else if(e.dispatch)e.dispatch=3-e.dispatch;
       else e.dispatch=seededOrder({state:g.seed^Math.imul(1+(g.node?.id||0),0x612c3821)}).random()<.5?1:2;
     }
     if(e.railRole==='clerk'){
       spawn(g,team,1,'tool',12);
       spawn(g,team,2,'armor',12);
     }
     if(e.railRole==='station')lamps(g,team);
   }
 }
 function endRound(g,team){
   const phase=signal(g),core=g.enemies[0];
   separate(g,team);
   for(const e of g.enemies)if(e.hp){
     if(e.plate>0)e.block+=queenKit.allowGuard(team,e,e.plate--);
     if(e.railRole==='terminal'){
       if(!e.plate&&core.rushLeft)release(g,team);
       if(phase===2)e.plate=8;
     }
     if(phase===1&&e.railRole==='split')e.ringing=true;
     if(phase===2&&e.railRole==='lamp'&&e.stored==null){e.stored=e.hp;e.hp=0}
     if(phase===2&&['armor','tool'].includes(e.railRole))e.hp=0;
   }
   if(phase===2&&core.railRole==='warden')for(const p of team)p.railNoise=0;
   if(phase===0)prepareYellow(g,team);
   if(phase===2&&core.hp&&core.railRole==='eternal')board(g,team);
   if(phase===2&&g.stage==='railB3'){
     const next=Math.floor(g.turn/3)%2;
     core.lead=g.enemies[next].hp?next:1-next;
   }
 }
 function beforeRound(g,team){
   separate(g,team);
   if(signal(g)===1)for(const e of g.enemies)
     if(e.railRole==='freight'||e.railRole==='beast')e.charge=e.block;
 }
 // A counter to the station's own attack can bring a destroyed light back
 // before its train passes. Snapshot that train's damage before debuffs expire.
 function forecastUnits(g){
   if(g.stage!=='railB4'||signal(g)!==2||g.enemies[0].restored)return g.enemies;
   const lines=schedule(g);
   return g.enemies.map(e=>!e.hp&&lines.includes(e.i)?make(g,e.i,'lamp',24):e);
 }
 function total(g,next,team){
   return g.enemies.reduce((n,e)=>{
     if(!e.hp||(!next&&e.cancelNext))return n;
     const p=g.intent(e,team,next);
     return n+p.attack*p.hits+(p.firstBonus||0)+(p.move.follow||0)*(p.move.followPower||0);
   },0);
 }
 // Only unused thresholds can still add riders before the bell. Defeated
 // passengers do not return. Preview a fresh rider without reserving a slot.
 function crowdLimit(g,team){
   const remaining=3-g.enemies[0].separated,now=total(g,true,team);
   if(!remaining)return now;
   const p=g.intent(make(g,g.enemies.length,'split',12),team,true);
   return now+remaining*p.attack*p.hits;
 }
 return {normal,elite,boss,eventFoes,eventRule,rushGoals,rushBonus,previousHP,bossHPBeforeV4,bossHPBeforeV5,bossTextBeforeV5,previousText,ids:[...normal,...elite,...boss],names,signals,trains,signal,schedule,area,route,build,health,preview,total,crowdLimit,
   damaged,separate,hitPlayer,order,forecastUnits,beforeRound,beforeAction,resolve,endRound};
}
if(typeof module!=='undefined')module.exports=createRailway;

'use strict';
function parseActions(ops){
  return ops.split(' ').map(s=>{const [op,n]=s.split(':');return [op,Number(n)]});
}

// A deck slot holds either the original ID or its upgraded ID. Neither rewards
// nor the catalog list the variants as separate collectible cards.
function defineUpgrades(cards){
  const variants={
    hit:['11ダメージ','hit:11'],
    guard:['10ブロック。対象に脱力2','block:10 down:2'],
    bind:['5ダメージ、拘束4','hit:5 bind:4'],
    car:['自動車1枚を生成。5ブロック','auto:1 block:5'],
    sign:['道路標識を2枚生成','road:2'],
    iron:['拘束8','bind:8'],
    wall:['9ブロック、拘束3','block:9 bind:3'],
    power:['戦闘中、投擲威力＋5','power:5'],
    focus:['3枚ドロー','draw:3'],
    unlock:['エネルギー＋2、HPを1失う','energy:2 self:1'],
    quake:['全体に7ダメージ。瓦礫を3枚生成','all:7 rock:3'],
    chain_念動弾:['13ダメージ。脱力2','hit:13 down:2'],
    chain_散弾念波:['全体に9ダメージ、脱力2','all:9 lowerAll:2'],
    chain_瓦礫拾い:['瓦礫3枚を生成','rock:3'],
    chain_鉄鎖打ち:['9ダメージ。拘束3','hit:9 bind:3'],
    chain_締結:['拘束4','bind:4'],
    chain_鎖の一閃:['6ダメージ。拘束2','hit:6 bind:2'],
    chain_過剰出力:['投擲威力＋3。1枚引く','power:3 draw:1'],
    repel:['威力7の鎖槍。1枚引く','lancePower:7 draw:1'],
    reverse:['威力5の鎖槍','lancePower:5'],
    chain_波動返し:['8ブロック。威力4の鎖槍','block:8 lancePower:4'],
    release:['威力10の鎖槍','lancePower:10'],
    perfect:['連射＋3。1枚引く','charge:3 draw:1'],
    chain_磁力反転:['威力5の鎖槍。拘束中は威力＋4','lancePower:5 bindBonus:4'],
    chain_念動解体:['物体1枚を廃棄し、速射鎖槍を3枚生成','forge:3'],
    armor:['威力13の鎖槍','lancePower:13'],
    chain_事象の地平線:['全体に威力7の鎖槍','lanceAll:7'],
    beam:['威力8の鎖槍を連射の2倍発射','lancePower:8 volleyScale:2'],
    claw:['自傷2。17ダメージ','self:2 hit:17'],
    cut:['10ダメージ、傷6、弱体2','hit:10 wound:6 weak:2'],
    skin:['12ブロック。獣化時は16','block:12 beastGuard:4'],
    thorn:['8ブロック。今ターン茨5','block:8 thorn:5'],
    clot:['血液3消費。20ブロック','pay:3 block:20'],
    rage:['自傷2。筋力＋2。以後、自傷2回ごとに筋力＋1','self:2 str:2'],
    burst:['自傷2。エネルギー＋2','self:2 energy:2'],
    blood_赤拳:['13ダメージ','hit:13'],
    blood_双爪:['7ダメージを2回','multi:7'],
    blood_採血:['自傷3。3枚引く','self:3 draw:3'],
    blood_反撃態勢:['6ブロック。茨3','block:6 thorn:3'],
    blood_追い打ち:['対象の傷の2倍ダメージ','scar:2'],
    blood_赤い盾:['血液2消費。11ブロック','pay:2 block:11'],
    blood_紅の代償:['自傷4。筋力＋3','self:4 str:3'],
    blood_生命転換:['血液6消費。HP8回復','pay:6 heal:8'],
    frost:['11ダメージ、凍結3','hit:11 freeze:3'],
    icewall:['11ブロック、凍結2','block:11 freeze:2'],
    spawn:['氷弾を2枚保留','shard:2'],
    chill:['全体に8ダメージ、凍結4','all:8 freezeAll:4'],
    grow:['保留中の氷弾が2段階成長。8ブロック','grow:2 block:8'],
    borrow:['エネルギー＋2','energy:2'],
    future:['3枚ドロー','draw:3'],
    pierce:['6ダメージ、凍結3','hit:6 freeze:3'],
    ice_冬至:['氷塊を2枚保留','berg:2'],
    ice_氷刃:['27ダメージ','hit:27'],
    ice_針の雨:['全体に18ダメージ','all:18'],
    ice_時の重み:['19＋保留枚数×3ダメージ','heldHit:19'],
    ice_時差:['23ダメージ。凍結4','hit:23 freeze:4'],
    ice_時間断裂:['14ダメージを2回。1枚引く','multi:14 draw:1'],
    ice_反転時計:['8ブロック。2枚引く','block:8 draw:2'],
    compress:['12ブロック。2枚引く','block:12 draw:2'],
    ice_氷晶採取:['氷弾を2枚保留','shard:2'],
    ice_冷却:['凍結4。1枚引く','freeze:4 draw:1'],
    ice_秒針:['7ダメージ。1枚引く','hit:7 draw:1'],
    ice_透氷:['7ブロック。凍結2','block:7 freeze:2'],
    ice_零時の鐘:['1枚引く。次のカードを無料にする','draw:1 free:1'],
    ice_早送り:['保留中の氷弾が2段階成長。2枚引く','grow:2 draw:2'],
    ice_永劫回帰:['3枚引く。次ターンエネルギー＋3','draw:3 nextEnergy:3'],
    slash:['12ダメージ','blade:12'],
    palm:['ブロック無視11ダメージ。脱力1、弱体1','fist:11 down:1 weak:1'],
    sheath:['8ブロック。構え＋2','block:8 stance:2'],
    breakdown:['8ダメージ。弱体1','fist:8 weak:1'],
    sweep:['9ダメージ。脱力1','fist:9 down:1'],
    flash:['7ダメージ','blade:7'],
    see:['次の攻撃は確定会心。2枚ドロー','see:1 draw:2'],
    eye_縦一文字:['14ダメージ','blade:14'],
    eye_裏拳:['8ダメージ','fist:8'],
    eye_踏み込み:['構え＋2','stance:2'],
    eye_残心:['6ブロック。1枚引く','block:6 draw:1'],
    eye_神速抜刀:['構え＋1後、構えを消費して抜刀','stance:1 iai:1'],
    eye_気合溜め:['構え＋3。エネルギー＋1','stance:3 energy:1']
  };
  for(const c of Object.values(cards)){
    if(!c.owner)continue;
    const id=c.id+'+';
    const enhanced={...c,id,base:c.id,name:c.name+'＋'};
    if(variants[c.id]){
      const [desc,ops]=variants[c.id];
      enhanced.desc=desc;
      enhanced.actions=parseActions(ops);
    }else if(c.cost===1&&!c.exile&&c.actions?.some(([op])=>op==='draw')){
      // Do not turn repeatable draw cards into free deck cycles.
      enhanced.actions=c.actions.map(([op,n])=>[op,op==='draw'?n+1:n]);
      enhanced.desc=c.desc.replace(/(\d+)枚引く/,(_,n)=>(Number(n)+1)+'枚引く');
    }else if(c.cost>0){
      enhanced.cost--;
    }else{
      enhanced.bonusBlock=4;
      enhanced.desc=c.desc+'。4ブロック';
    }
    cards[id]=enhanced;
    c.upgrade=id;
  }
}
// The active deck contains only basic cards. Generated objects and ice are separate.
function expandPools(heroes,cards){
  const lists={
    chain:{
      move:['quake','hit'],
      uncommon:'big lift power jail double echo armor perfect',
      common:[
        ['念動弾',1,0,'9ダメージ。脱力2','hit:9 down:2'],
        ['散弾念波',1,3,'全体に6ダメージ、脱力2','all:6 lowerAll:2'],
        ['瓦礫拾い',0,5,'瓦礫2枚を生成','rock:2',1],
        ['鉄鎖打ち',1,2,'6ダメージ。拘束2','hit:6 bind:2'],
        ['封鎖線',1,11,'全体に拘束2','bindAll:2'],
        ['鎖の繭',1,13,'5ブロック。拘束1。1枚引く','block:5 bind:1 draw:1'],
        ['破片の盾',1,5,'6ブロック。瓦礫1枚を生成','block:6 rock:1'],
        ['迎撃鎖槍',1,12,'6ブロック。威力3の鎖槍','block:6 lancePower:3',0,'chain_波動返し'],
        ['路面剥離',2,3,'14ダメージ。瓦礫3枚','hit:14 rock:3'],
        ['標識乱舞',1,6,'道路標識2枚を生成','road:2'],
        ['牽引',1,4,'自動車1枚を生成。4ブロック','auto:1 block:4'],
        ['締結',0,2,'拘束2','bind:2',1],
        ['車列遮断',2,4,'全体に9ダメージ。自動車1枚','all:9 auto:1'],
        ['解放衝撃',1,0,'5＋廃棄物体数ダメージ','spent:5'],
        ['鎖の一閃',0,13,'3ダメージ。拘束1','hit:3 bind:1',1]
      ],
      uncommonAdd:[
        ['廃材圧縮',1,8,'瓦礫2枚とコンテナ1枚を生成','rock:2 cargo:1',1],
        ['共振破砕',2,15,'全体に8＋各敵の拘束×2ダメージ','boundAll:8'],
        ['断層隆起',2,3,'16ブロック。電柱1枚を生成','block:16 wire:1'],
        ['鎖の共振壁',1,11,'6＋対象の拘束×2ブロック','boundWall:6'],
        ['過剰出力',0,14,'投擲威力＋2。1枚引く','power:2 draw:1',1],
        ['暴走車列',1,4,'自動車2枚を生成','auto:2',1],
        ['瓦礫の雨',2,5,'全体に8＋廃棄瓦礫数×3ダメージ','rain:8'],
        ['廃鉄錬成',0,3,'物体1枚を廃棄し、速射鎖槍を2枚生成','forge:2',1,'chain_念動解体'],
        ['縛鎖穿ち',1,13,'威力4の鎖槍。拘束中は威力＋3','lancePower:4 bindBonus:3',0,'chain_磁力反転'],
        ['電磁網',1,7,'全体に拘束2。電柱1枚を生成','bindAll:2 wire:1']
      ],
      rare:[
        ['鎖槍乱舞',2,10,'全体に威力5の鎖槍','lanceAll:5',0,'chain_事象の地平線'],
        ['巨神の掌',2,4,'20ブロック。自動車2枚を生成','block:20 auto:2'],
        ['無限鎖界',2,12,'戦闘中、次ターンから連射が2本で開始','volleyBase:2',1,'chain_万象反転'],
        ['鎖獄崩壊',2,11,'全体に12＋各敵の拘束×3ダメージ','prison:12'],
        ['一斉投擲',2,6,'手札の物体をすべて無料で投擲','launch:1',1],
        ['雷轟列車',3,7,'全体に30ダメージ。瓦礫4枚','all:30 rock:4'],
        ['念動王冠',2,0,'戦闘中、投擲威力＋5。2枚引く','power:5 draw:2',1]
      ]
    },
    blood:{
      basic:['claw','skin','cut','thorn','clot'],
      uncommon:'rage burst roar instinct fury',
      common:[
        ['赤拳',1,16,'9ダメージ','hit:9'],
        ['双爪',1,19,'5ダメージを2回','multi:5'],
        ['獣の突撃',2,18,'16ダメージ。獣化時は24','beast:16'],
        ['採血',0,28,'自傷3。2枚引く','self:3 draw:2',1],
        ['血の棘',1,17,'茨4。傷4','thorn:4 wound:4'],
        ['引き裂き',1,19,'5ダメージ。傷6','hit:5 wound:6'],
        ['血の鞭',1,19,'全体に6ダメージ','all:6'],
        ['骨鎧',2,17,'17ブロック。茨2','block:17 thorn:2'],
        ['血管強化',1,28,'6ブロック。血液3獲得','block:6 blood:3'],
        ['反動蹴り',1,16,'自傷3。14ダメージ','self:3 hit:14'],
        ['反撃態勢',0,17,'3ブロック。茨2','block:3 thorn:2',1],
        ['血塗れの拳',1,16,'血液3消費。15ダメージ','pay:3 hit:15'],
        ['追い打ち',0,18,'対象の傷の分だけダメージ','scar:1',1],
        ['獣の息吹',1,18,'5ブロック。2枚引く','block:5 draw:2'],
        ['傷の共鳴',1,28,'全体に傷5','wounds:5'],
        ['血爪の構え',1,19,'自傷2。9ブロック。茨3','self:2 block:9 thorn:3'],
        ['怒れる獣',1,18,'自傷1。8ダメージ。1枚引く','self:1 hit:8 draw:1'],
        ['赤い盾',0,17,'血液2消費。7ブロック','pay:2 block:7'],
        ['鮮血の牙',1,18,'6ダメージ。血液4獲得','hit:6 blood:4'],
        ['穿孔',2,19,'14ダメージ。傷9、弱体3','hit:14 wound:9 weak:3']
      ],
      uncommonAdd:[
        ['紅の代償',0,28,'自傷4。筋力＋2','self:4 str:2',1],
        ['結晶装甲',1,17,'血液5消費。18ブロック。茨3','pay:5 block:18 thorn:3'],
        ['裂傷爆発',1,19,'対象の傷の3倍ダメージ','scar:3'],
        ['生命転換',0,28,'血液6消費。HP5回復','pay:6 heal:5',1],
        ['血の沸騰',1,28,'血液を10獲得。1枚引く','blood:10 draw:1',1],
        ['野性解放',2,18,'10ダメージを2回。筋力＋1','multi:10 str:1',1],
        ['報復の檻',2,17,'12ブロック。茨8','block:12 thorn:8'],
        ['血染めの月',2,28,'全体に10ダメージ。傷8','all:10 wounds:8'],
        ['反射神経',1,18,'6ブロック。次ターンに半分持越','block:6 carry:1'],
        ['狩人の刻印',1,19,'傷9。血液6獲得','wound:9 blood:6',1],
        ['赤い奔流',2,16,'血液4消費。全体に18ダメージ','pay:4 all:18'],
        ['血の槍',1,19,'6＋現在の血液ダメージ','bloodHit:6'],
        ['剛腕',1,16,'自傷2。ブロック＋6ダメージ','self:2 slam:6']
      ],
      rare:[
        ['月蝕の獣',2,18,'自傷6。筋力＋5。2枚引く','self:6 str:5 draw:2',1],
        ['不滅の心臓',1,28,'HP10回復。血液10獲得','heal:10 blood:10',1],
        ['紅蓮再誕',2,28,'全体に18ダメージ。HP8回復','all:18 heal:8',1],
        ['大地穿ち',2,16,'自傷4。14ダメージを2回','self:4 multi:14'],
        ['茨の王城',2,17,'20ブロック。茨10。半分持越','block:20 thorn:10 carry:1',1],
        ['血界開放',2,19,'全体に傷10。各敵の傷×2ダメージ','wounds:10 scarAll:2',1],
        ['獣王乱舞',3,18,'自傷5。8ダメージを5回','self:5 five:8',1]
      ]
    },
    ice:{
      basic:['frost','icewall','spawn','chill','lance'],
      promote:['haste'],
      uncommon:'merge borrow compress repeat shatter',
      common:[
        ['冬至',1,23,'氷塊を1枚保留','berg:1'],
        ['氷刃',3,20,'21ダメージ','hit:21'],
        ['霜の鎧',1,22,'6ブロック。全体に凍結1','block:6 freezeAll:1'],
        ['氷雨の矢',1,20,'5ダメージを2回','multi:5'],
        ['氷晶採取',0,22,'氷弾を1枚保留','shard:1',1],
        ['冷却',0,23,'凍結2。1枚引く','freeze:2 draw:1',1],
        ['結晶化',1,22,'氷槍を1枚保留。3ブロック','spear:1 block:3'],
        ['雪崩',2,23,'全体に12ダメージ。凍結1','all:12 freezeAll:1'],
        ['針の雨',3,20,'全体に14ダメージ','all:14'],
        ['氷河の壁',2,22,'17ブロック。凍結2','block:17 freeze:2'],
        ['秒針',0,21,'4ダメージ。1枚引く','hit:4 draw:1',1],
        ['底冷え',1,23,'4ダメージ。凍結4','hit:4 freeze:4'],
        ['雪隠れ',1,23,'7ブロック。1枚引く','block:7 draw:1'],
        ['寒波',1,22,'全体に凍結3。3ブロック','freezeAll:3 block:3'],
        ['時の楔',1,29,'6ダメージ。1枚引く','hit:6 draw:1'],
        ['霜柱',1,22,'6＋対象の凍結ダメージ','frostHit:6'],
        ['反転時計',1,21,'5ブロック。2枚引く','block:5 draw:2'],
        ['透氷',0,22,'4ブロック。凍結1','block:4 freeze:1',1],
        ['吹雪の欠片',1,23,'4ダメージ。氷弾を1枚保留','hit:4 shard:1'],
        ['氷杭',2,20,'16ダメージ。凍結3','hit:16 freeze:3'],
        ['時の重み',3,29,'14＋保留枚数×3ダメージ','heldHit:14']
      ],
      uncommonAdd:[
        ['凍土形成',1,22,'凍結5。4ブロック','freeze:5 block:4'],
        ['白夜',1,23,'氷弾を3枚保留。1枚引く','shard:3 draw:1',1],
        ['氷結連鎖',2,20,'全体に10ダメージ。凍結4','all:10 freezeAll:4'],
        ['氷牢',2,22,'14ブロック。全体に凍結4','block:14 freezeAll:4'],
        ['加速結晶',1,21,'保留中の氷弾が2段階成長。氷槍を1枚保留','grow:2 spear:1'],
        ['星落とし',3,22,'34＋保留枚数×5ダメージ','heldSmash:34'],
        ['蒼月の槍',2,20,'巨大氷塊と氷槍を1枚ずつ保留','glacier:1 spear:1'],
        ['霜の残像',1,29,'5ブロック。次の攻撃を再演','block:5 repeat:1'],
        ['時差',3,29,'18ダメージ。凍結3','hit:18 freeze:3'],
        ['早送り',0,21,'保留中の氷弾が1段階成長。2枚引く','grow:1 draw:2',1],
        ['氷の棺',2,22,'10＋保留枚数×6ブロック','heldWall:10'],
        ['時間断裂',3,29,'11ダメージを2回。1枚引く','multi:11 draw:1'],
        ['氷河落とし',2,22,'14＋保留枚数×5ダメージ','heldSmash:14']
      ],
      rare:[
        ['零時の鐘',0,21,'次のカードを無料にする','free:1',1],
        ['永久凍土',2,22,'全体に凍結5。18ブロック','freezeAll:5 block:18',1],
        ['氷竜咆哮',3,23,'全体に26ダメージ。凍結5','all:26 freezeAll:5'],
        ['永劫回帰',0,29,'2枚引く。次ターンエネルギー＋3','draw:2 nextEnergy:3',1],
        ['時間跳躍',1,21,'2枚引く。次の攻撃を再演。次の1枚無料','draw:2 repeat:1 free:1',1],
        ['氷蝶乱舞',2,23,'保留中の氷弾が最大成長。全体に凍結5','grow:4 freezeAll:5',1]
      ]
    },
    eye:{
      move:['dodge','slash'],
      uncommon:'vital dual dance see tempest',
      common:[
        ['縦一文字',1,25,'10ダメージ','blade:10'],
        ['裏拳',0,26,'4ダメージ','fist:4',1],
        ['踏み込み',0,30,'構え＋1','stance:1',1],
        ['息吹',1,24,'6ブロック。1枚引く','block:6 draw:1'],
        ['下段払い',1,25,'6ダメージ。4ブロック','blade:6 block:4'],
        ['虎爪',1,26,'6ダメージ。弱体1','fist:6 weak:1'],
        ['気配断ち',1,24,'8ブロック。脱力1','block:8 down:1'],
        ['霞斬り',1,27,'5ダメージを2回','pair:5'],
        ['斬り上げ',2,25,'17ダメージ。構え＋1','blade:17 stance:1'],
        ['肩打ち',1,26,'5ダメージ。構え＋1','fist:5 stance:1'],
        ['心眼',1,24,'次は確定会心。5ブロック','see:1 block:5'],
        ['受け流し',2,30,'17ブロック','block:17'],
        ['月影',1,25,'6ダメージ。1枚引く','blade:6 draw:1'],
        ['残心',0,30,'3ブロック。1枚引く','block:3 draw:1',1],
        ['金剛掌',2,26,'15ダメージ。弱体1','fist:15 weak:1'],
        ['鞘打ち',1,30,'6ダメージ。脱力1','fist:6 down:1'],
        ['横薙ぎ',1,27,'全体に6ダメージ','sweepBlade:6'],
        ['堅守',2,30,'15ブロック。構え＋1','block:15 stance:1'],
        ['流転',1,24,'構え＋1。2枚引く','stance:1 draw:2']
      ],
      uncommonAdd:[
        ['鳳凰脚',2,26,'全体に11ダメージ。脱力1','sweepFist:11 lowerAll:1'],
        ['神速抜刀',0,30,'構えを消費して抜刀','iai:1',1],
        ['燕返し',1,25,'6ブロック。次の被攻撃時に抜刀反撃','block:6 counter:1',1],
        ['明鏡止水',2,24,'構え＋3。8ブロック','stance:3 block:8'],
        ['先の先',1,24,'次は確定会心。構え＋1。1枚引く','see:1 stance:1 draw:1'],
        ['影分身',1,25,'12ブロック','block:12',1],
        ['剣の雨',2,27,'全体に10ダメージ。弱体1','sweepBlade:10 weakAll:1'],
        ['二段突き',2,25,'9ダメージを2回','pair:9'],
        ['秘孔',1,26,'弱体1。脱力1','weak:1 down:1'],
        ['双月',1,27,'今ターン刀と居合の各ヒットで3ブロック','dance:3'],
        ['気合溜め',0,30,'構え＋2。エネルギー＋1','stance:2 energy:1',1],
        ['死角突き',1,26,'弱体中なら威力が倍。基本8ダメージ','ambush:8'],
        ['霧隠れ',1,24,'6ブロック。次は確定会心','block:6 see:1']
      ],
      rare:[
        ['白虎連牙',2,26,'ブロック無視で6ダメージを4回','tiger:6'],
        ['剣聖の境地',2,30,'構えを最大にし、次は確定会心。12ブロック','stance:4 see:1 block:12',1],
        ['天眼開放',1,24,'今ターン全攻撃が会心。2枚引く','allCrit:1 draw:2',1],
        ['朧月夜',2,25,'全体に16ダメージ。12ブロック','sweepBlade:16 block:12'],
        ['金龍双牙',3,27,'16ダメージを2回。弱体1','pair:16 weak:1'],
        ['百花繚乱',2,27,'4ダメージを5回。各ヒットで2ブロック','petals:4',1],
        ['落葉帰根',2,30,'構え＋2。10ブロック。次の被攻撃時に大居合','stance:2 block:10 void:1',1]
      ]
    }
  };
  for(const [key,spec] of Object.entries(lists)){
    const h=heroes[key];
    if(spec.move)h.initial=h.initial.map(id=>id===spec.move[0]?spec.move[1]:id);
    const basic=spec.basic||[...new Set(h.initial)], uncommon=spec.uncommon.split(' ');
    const common=[...h.pool,...(spec.move?[spec.move[0]]:[])].filter(id=>!uncommon.includes(id)&&!spec.promote?.includes(id));
    const rare=h.rares.concat(spec.promote||[]);
    for(const [rows,ids] of [[spec.common,common],[spec.uncommonAdd,uncommon],[spec.rare,rare]]){
      for(const [name,cost,art,desc,ops,exile,legacyId] of rows){
        const id=legacyId||key+'_'+name;
        const actions=parseActions(ops);
        const names=actions.map(a=>a[0]);
        const has=words=>words.split(' ').some(w=>names.includes(w));
        const type=has('blade pair sweepBlade petals')?'刀':has('fist sweepFist tiger ambush')?'体術':
          has('iai counter void')?'居合':has('lancePower lanceAll hit all multi beast spent rain bloodHit slam boundAll prison scar scarAll five heldHit heldSmash frostHit launch')?'攻撃':'スキル';
        cards[id]={id,name,cost,art,desc,actions,type,exile:!!exile};
        ids.push(id);
      }
    }
    if(key==='ice'){
      // Keep existing rare illustrations on their original cards.
      rare.splice(3,6,'ice_永久凍土','ice_氷竜咆哮','haste','ice_永劫回帰','ice_時間跳躍','ice_零時の鐘');
    }
    h.tiers={basic,common,uncommon,rare};
    h.rares=rare;
    h.pool=[...common,...uncommon,...rare];
    for(const [rarity,ids] of Object.entries(h.tiers)){
      ids.forEach((id,i)=>Object.assign(cards[id],{rarity,owner:key,artIndex:i}));
    }
  }
  for(const id of ['ice_氷刃','ice_針の雨','ice_時の重み','ice_時差','ice_時間断裂'])cards[id].timeStop=true;
  cards.compress.actions=parseActions('block:9 draw:2');
  // Keep saved decks and card editor keys stable across the Reiji rework.
  for(const [id,ops] of Object.entries({
    repel:'lancePower:5 draw:1', reverse:'lancePower:3', release:'lancePower:7',
    armor:'lancePower:10', perfect:'charge:2 draw:1', beam:'lancePower:6 volleyScale:2'
  }))cards[id].actions=parseActions(ops);
  cards.barricade.needsObject=cards.chain_念動解体.needsObject=true;
  defineUpgrades(cards);
  // Use the same category and attribute on both variants without changing upgrade costs.
  const powers=new Set(['power','echo','chain_過剰出力','chain_万象反転','chain_念動王冠',
    'rage','roar','instinct','blood_紅の代償','blood_月蝕の獣','blizzard','dual']);
  for(const c of Object.values(cards)){
    const id=c.base||c.id;
    if(id==='point')c.attribute='体術';
    if(id==='void')c.attribute='居合';
    if(id==='twin')c.attribute='刀';
    if(powers.has(id)){
      c.type='パワー';c.exile=false;
    }else if(['刀','体術','居合'].includes(c.type)){
      c.attribute=c.type;
      c.type=['riposte','eye_燕返し','eye_落葉帰根'].includes(id)?'スキル':'攻撃';
    }
  }
}
if(typeof module!=='undefined')module.exports=expandPools;

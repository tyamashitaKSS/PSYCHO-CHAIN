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
    pole:['電柱を2枚生成。13ブロックを得る。','wire:2 block:13'],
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
    chain_波動返し:['11ブロック。威力4の鎖槍','block:11 lancePower:4'],
    blood_赤い奔流:['血液4消費。敵全体に16＋消費前の血液量ダメージ','pay:4 bloodAll:16'],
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
    thorn:['8ブロック。獣化中は1枚引く','block:8 beastDraw:1'],
    clot:['血液3消費。20ブロック','pay:3 block:20'],
    rage:['自傷2。筋力＋3。以後、自傷2回ごとに筋力＋1','self:2 str:3'],
    burst:['自傷2。エネルギー＋2','self:2 energy:2'],
    blood_赤拳:['4ダメージを3回','triple:4'],
    blood_双爪:['7ダメージを2回。獣化中は3回','beastMulti:7'],
    blood_採血:['自傷3。3枚引く','self:3 draw:3'],
    blood_反撃態勢:['8ブロック。筋力＋1','block:8 str:1'],
    blood_追い打ち:['対象に傷がなければ傷4。その後、傷の2倍ダメージ','firstWound:4 scar:2'],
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
    ice_氷竜咆哮:['全体に30ダメージ。凍結7','all:30 freezeAll:7'],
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
    slash:['12ダメージ。陽＋1','blade:12 yang:1'],
    palm:['ブロック無視11ダメージ。脱力1、弱体1','fist:11 down:1 weak:1'],
    sheath:['8ブロック。陰＋1','block:8 yin:1'],
    breakdown:['8ダメージ。弱体1','fist:8 weak:1'],
    sweep:['9ダメージ。脱力1','fist:9 down:1'],
    flash:['7ダメージ','blade:7'],
    see:['予告の死線を復元。2枚ドロー','restoreLine:1 draw:2'],
    eye_縦一文字:['14ダメージ','blade:14'],
    eye_裏拳:['8ダメージ','fist:8'],
    eye_踏み込み:['陽＋3','yang:3'],
    eye_残心:['6ブロック。1枚引く','block:6 draw:1'],
    eye_神速抜刀:['陽＋3後、抜刀（陽3で強化）','yang:3 iai:1'],
    eye_気合溜め:['陽＋4。エネルギー＋1','yang:4 energy:1'],
    eye_明鏡止水:['陰＋3。14ブロック','yin:3 block:14']
  };
  for(const c of Object.values(cards)){
    if(!c.owner)continue;
    const id=c.id+'+';
    const enhanced={...c,id,base:c.id,name:c.name+'＋'};
    if(c.evolved){
      enhanced.desc=c.evolved[0];enhanced.actions=parseActions(c.evolved[1]);
    }else if(c.id==='blizzard'){
      enhanced.desc='敵全体に15ダメージ。毎ターン開始時、氷塊を2個作成。';
    }else if(variants[c.id]){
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
// Shop and incident cards have their own pool, independent of hero and opening gifts.
function sharedCatalog(cards){
 // Only old battle saves and replays may contain this former generated skill.
 cards.selection={id:'selection',name:'選別',type:'スキル',cost:0,art:29,actions:[],pick:'drawExhaust',
   exile:true,ethereal:true,desc:'1枚引き、手札1枚を選んで廃棄。自身も廃棄。エセリアル。'};
 for(const plus of [false,true]){
  const add=(name,type,cost,art,desc,ops='',exile=false,pick=null)=>{
    const base='shared_'+name,id=base+(plus?'+':'');
    cards[id]={id,name:name+(plus?'＋':''),type,cost,art,desc,exile,pick,
      shared:true,cityCard:true,rarity,actions:ops?parseActions(ops):[],
      ...(plus?{base}:{upgrade:base+'+'})};
  };
  const attack='攻撃',skill='スキル',power='パワー',discount=plus?1:0;
  const n=(normal,enhanced)=>plus?enhanced:normal;
  let rarity='uncommon';
  add('衝撃波',attack,1-discount,3,'全体に8ダメージ','all:8');
  add('破城撃',attack,2-discount,0,'23ダメージ','hit:23');
  add('弱点分析',attack,1,10,'10ダメージ。弱体'+n(1,2),'hit:10 weak:'+n(1,2));
  add('詰めの一手',attack,1,9,n(10,14)+'ダメージ。残りエネルギーが0なら追加で7ダメージ','finishHit:'+n(10,14)+' finishBonus:7');
  add('残響弾',attack,2,22,n(16,22)+'ダメージ。次ターン開始時に同じ敵に12ダメージ','hit:'+n(16,22)+' delayedHit:12');
  add('緊急障壁',skill,1-discount,1,'14ブロック','block:14',true);
  add('非常用電源',skill,0,15,'エネルギー＋1。'+n(1,2)+'枚引く','energy:1 draw:'+n(1,2),true);
  add('妨害工作',skill,1-discount,11,'全体に弱体1、脱力1','weakAll:1 lowerAll:1',true);
  add('予備弾倉',skill,0,4,'捨て札の攻撃1枚を手札に戻す'+n('','。4ブロック'),n('','block:4'),true,'recoverAttack');
  add('記憶の栞',skill,1,16,n(9,13)+'ブロック。手札1枚を次のターンまで保留','block:'+n(9,13),false,'retain');
  add('損切り',skill,1,5,'手札を最大2枚捨て、捨てた枚数＋'+n(2,3)+'枚引く','draw:'+n(2,3),false,'cycle');
  add('運命の引き直し',skill,0,16,'手札1枚を廃棄し、'+n(2,3)+'枚引く','draw:'+n(2,3),false,'scrap');
  add('時限装甲',skill,1,12,n(6,10)+'ブロック。次ターン開始時に10ブロック','block:'+n(6,10)+' nextShield:10');
  add('危機察知',power,1,18,'毎ターン開始時、'+n(4,6)+'ブロック','autoShield:'+n(4,6));
  add('再生装甲',power,1,17,'カードを1枚廃棄するたび、'+n(3,5)+'ブロック','exhaustShield:'+n(3,5));
  add('戦闘学習',power,1-discount,19,'毎ターン最初の攻撃カード使用時に1枚引く','study:1');
  add('二の矢',power,1,21,'毎ターン2枚目の攻撃カード使用時、全体に'+n(5,7)+'ダメージ','secondShot:'+n(5,7));
  rarity='rare';
  add('零距離射撃',attack,2-discount,6,'7ダメージを4回','quadHit:7');
  add('攻防一体',attack,2-discount,14,'全体に18ダメージ。14ブロック','all:18 block:14');
  add('連鎖起爆',attack,2,7,n(26,34)+'ダメージ。撃破時、他の敵全体に20ダメージ','hit:'+n(26,34)+' detonate:20',true);
  add('限界超越',skill,0,23,'エネルギー＋2。'+n(1,2)+'枚引く','energy:2 draw:'+n(1,2),true);
  add('絶対防衛',skill,2-discount,24,'30ブロック。残りをすべて次ターンに持ち越す','block:30',true);
  add('最適解',skill,1,27,'山札の1枚を手札に加え、このターンだけコスト0'+n('','。6ブロック'),n('','block:6'),true,'search');
  add('白紙撤回',skill,0,28,'手札を最大3枚廃棄し、同じ枚数引く'+n('','。4ブロック')+'。自身も廃棄。',n('','block:4'),true,'purgeHand');
  add('熔炉の盾',skill,1,24,'手札を好きな枚数廃棄。1枚につき'+n(7,10)+'ブロックとエネルギー＋1。自身も廃棄。','',true,'bury');
  add('星の導き',skill,1,26,'手札が'+n(5,7)+'枚になるまで引く','drawTo:'+n(5,7),true);
  add('運命の輪',power,1-discount,29,'毎ターン開始時、1枚引いてから手札1枚を選んで廃棄。このドローは時間加速の対象','autoSelect:1');
  add('覚醒',power,2-discount,29,'毎ターン開始時、エネルギー＋1','autoEnergy:1');
  add('臨界点',power,2,30,'各ターン、カードを3枚使うたび全体に'+n(6,8)+'ダメージ','criticalWave:'+n(6,8));
  add('保険契約',power,1-discount,31,'致死ダメージ時に1度だけHP1で耐え、20ブロック','insurance:20');
 }
}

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
        ['鎖の繭',1,13,'5ブロック。拘束2。1枚引く','block:5 bind:2 draw:1'],
        ['破片の盾',1,5,'6ブロック。瓦礫1枚を生成','block:6 rock:1'],
        ['迎撃鎖槍',1,12,'8ブロック。威力3の鎖槍','block:8 lancePower:3',0,'chain_波動返し'],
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
        ['双鎖陣',2,12,'戦闘中、次ターンから初期連射＋1（上限5）','volleyBase:1',1,'chain_万象反転'],
        ['鎖獄崩壊',2,11,'全体に12＋各敵の拘束×3ダメージ','prison:12'],
        ['一斉投擲',2,6,'コンテナと道路標識を各1枚生成し、手札の物体とまとめて無料で投擲','launch:1',1],
        ['雷轟列車',3,7,'全体に30ダメージ。瓦礫4枚','all:30 rock:4'],
        ['念動王冠',2,0,'戦闘中、投擲威力＋5。2枚引く','power:5 draw:2',1]
      ]
    },
    blood:{
      basic:['claw','skin','cut','thorn','clot'],
      uncommon:'rage burst roar instinct fury',
      common:[
        ['連拳',1,16,'3ダメージを3回','triple:3',0,'blood_赤拳'],
        ['双爪',1,19,'5ダメージを2回。獣化中は3回','beastMulti:5'],
        ['獣の突撃',2,18,'16ダメージ。獣化時は24','beast:16'],
        ['採血',0,28,'自傷3。2枚引く','self:3 draw:2',1],
        ['血の刻印',1,17,'7ブロック。傷4','block:7 wound:4',0,'blood_血の棘'],
        ['引き裂き',1,19,'2ダメージを2回。傷6','multi:2 wound:6'],
        ['血の鞭',1,19,'全体に6ダメージ','all:6'],
        ['骨鎧',2,17,'17ブロック。獣化時は25','block:17 beastGuard:8'],
        ['血管強化',1,28,'6ブロック。血液3獲得','block:6 blood:3'],
        ['反動蹴り',1,16,'自傷3。14ダメージ','self:3 hit:14'],
        ['攻勢の構え',0,17,'5ブロック。筋力＋1','block:5 str:1',1,'blood_反撃態勢'],
        ['血塗れの拳',1,16,'血液3消費。15ダメージ','pay:3 hit:15'],
        ['追い打ち',0,18,'対象に傷がなければ傷4。その後、傷の1倍ダメージ','firstWound:4 scar:1',1],
        ['獣の息吹',1,18,'5ブロック。2枚引く','block:5 draw:2'],
        ['傷の共鳴',1,28,'全体に傷5','wounds:5'],
        ['獣性解放',1,19,'自傷6。8ブロック。獣化','self:6 block:8 transform:1',1,'blood_血爪の構え'],
        ['怒れる獣',1,18,'自傷1。8ダメージ。1枚引く','self:1 hit:8 draw:1'],
        ['赤い盾',0,17,'血液2消費。7ブロック','pay:2 block:7'],
        ['鮮血の牙',1,18,'6ダメージ。血液4獲得','hit:6 blood:4'],
        ['穿孔',2,19,'14ダメージ。傷9、弱体3','hit:14 wound:9 weak:3']
      ],
      uncommonAdd:[
        ['紅の代償',0,28,'自傷4。筋力＋2','self:4 str:2',1],
        ['血の覚醒',1,17,'血液5消費。12ブロック。獣化','pay:5 block:12 transform:1',1,'blood_結晶装甲'],
        ['裂傷爆発',1,19,'対象の傷の3倍ダメージ','scar:3'],
        ['生命転換',0,28,'血液6消費。HP5回復','pay:6 heal:5',1],
        ['血の沸騰',1,28,'血液を10獲得。1枚引く','blood:10 draw:1',1],
        ['野性解放',2,18,'筋力＋1。10ダメージを2回','str:1 multi:10',1],
        ['傷の檻',2,17,'12ブロック。敵全体に各自の傷×1ダメージ','block:12 scarAll:1',0,'blood_報復の檻'],
        ['血染めの月',2,28,'全体に10ダメージ。傷8','all:10 wounds:8'],
        ['反射神経',1,18,'6ブロック。次ターンに半分持越','block:6 carry:1'],
        ['狩人の刻印',1,19,'傷9。血液6獲得。獣化中は付与後の傷×1ダメージ','wound:9 blood:6 beastScar:1',1],
        ['赤い奔流',2,16,'血液4消費。敵全体に12＋消費前の血液量ダメージ','pay:4 bloodAll:12'],
        ['血の槍',1,19,'6＋現在の血液ダメージ','bloodHit:6'],
        ['剛腕',1,16,'自傷2。ブロック＋6ダメージ','self:2 slam:6']
      ],
      rare:[
        ['月蝕の獣',2,18,'自傷6。筋力＋5。2枚引く','self:6 str:5 draw:2',1],
        ['不滅の心臓',1,28,'HP10回復。血液10獲得','heal:10 blood:10',1],
        ['紅蓮再誕',2,28,'全体に18ダメージ。HP8回復','all:18 heal:8',1],
        ['大地穿ち',2,16,'自傷4。14ダメージを2回','self:4 multi:14'],
        ['完全獣化',2,17,'18ブロック。獣化。筋力＋2','block:18 transform:1 str:2',1,'blood_茨の王城'],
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
        ['氷竜咆哮',2,23,'全体に26ダメージ。凍結5','all:26 freezeAll:5'],
        ['永劫回帰',0,29,'2枚引く。次ターンエネルギー＋3','draw:2 nextEnergy:3',1],
        ['時間跳躍',1,21,'2枚引く。次の攻撃を再演。次の1枚無料','draw:2 repeat:1 free:1',1],
        ['氷蝶乱舞',2,23,'保留中の氷弾が最大成長。全体に凍結5','grow:4 freezeAll:5',1]
      ]
    },
    eye:{
      basic:['slash','sheath','palm','drawblade','riposte'],
      uncommon:'vital dual dance see tempest',
      common:[
        ['精神統一',1,30,'陰＋2、陽＋2','yin:2 yang:2',0,'meditate'],
        ['縦一文字',1,25,'10ダメージ','blade:10'],
        ['裏拳',0,26,'4ダメージ','fist:4',1],
        ['踏み込み',0,30,'陽＋2','yang:2',1],
        ['息吹',1,24,'6ブロック。1枚引く','block:6 draw:1'],
        ['下段払い',1,25,'6ダメージ。4ブロック','blade:6 block:4'],
        ['虎爪',1,26,'6ダメージ。弱体1','fist:6 weak:1'],
        ['気配断ち',1,24,'8ブロック。脱力1','block:8 down:1'],
        ['霞斬り',1,27,'5ダメージを2回','pair:5'],
        ['斬り上げ',2,25,'22ダメージ。陽＋3','blade:22 yang:3'],
        ['肩打ち',1,26,'5ダメージ。陽＋2','fist:5 yang:2'],
        ['心眼',1,24,'5ブロック。1枚引く','block:5 draw:1'],
        ['受け流し',2,30,'14ブロック。陰＋2','block:14 yin:2'],
        ['月影',1,25,'6ダメージ。1枚引く','blade:6 draw:1'],
        ['残心',0,30,'4ブロック。1枚引く','block:4 draw:1',1],
        ['金剛掌',2,26,'15ダメージ。弱体1','fist:15 weak:1'],
        ['鞘打ち',1,30,'6ダメージ。脱力1','fist:6 down:1'],
        ['横薙ぎ',1,27,'全体に6ダメージ','sweepBlade:6'],
        ['堅守',2,30,'15ブロック。陰＋2','block:15 yin:2'],
        ['流転',1,24,'少ない構え＋2（同値は陰）。2枚引く','balance:2 draw:2']
      ],
      uncommonAdd:[
        ['鳳凰脚',2,26,'全体に11ダメージ。脱力1','sweepFist:11 lowerAll:1'],
        ['神速抜刀',0,30,'抜刀（陽3で強化）','iai:1',1],
        ['燕返し',1,25,'6ブロック。陰＋3。次の被攻撃時に抜刀反撃','block:6 yin:3 counter:1',1],
        ['明鏡止水',1,24,'陰＋3。10ブロック','yin:3 block:10'],
        ['先の先',1,24,'陽＋3。1枚引く','yang:3 draw:1'],
        ['影分身',1,25,'12ブロック','block:12',1],
        ['剣の雨',2,27,'全体に10ダメージ。弱体1','sweepBlade:10 weakAll:1'],
        ['二段突き',2,25,'9ダメージを2回','pair:9'],
        ['秘孔',1,26,'弱体1。脱力1','weak:1 down:1'],
        ['双月',1,27,'今ターン刀と居合の各ヒットで3ブロック','dance:3'],
        ['気合溜め',0,30,'陽＋3。エネルギー＋1','yang:3 energy:1',1],
        ['死角突き',1,26,'弱体中なら威力が倍。基本8ダメージ','ambush:8'],
        ['霧隠れ',1,24,'6ブロック','block:6']
      ],
      rare:[
        ['白虎連牙',2,26,'ブロック無視で6ダメージを4回','tiger:6'],
        ['剣聖の境地',2,30,'死線を切断するたび、4ブロック。陰と陽の少ない方＋1（同値は陰）','cutBlock:4 cutBalance:1'],
        ['天眼開放',1,24,'今ターン、属性を問わず死線を切断。2枚引く','openEye:1 draw:2',1],
        ['朧月夜',2,25,'全体に16ダメージ。12ブロック','sweepBlade:16 block:12'],
        ['金龍双牙',3,27,'16ダメージを2回。弱体1','pair:16 weak:1'],
        ['百花繚乱',2,27,'4ダメージを5回。各ヒットで2ブロック','petals:4',1],
        ['落葉帰根',2,30,'陰＋4。10ブロック。次の被攻撃時に大居合','yin:4 block:10 void:1',1]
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
          has('iai counter void')?'居合':has('lancePower lanceAll hit all multi triple beastMulti beast spent rain bloodHit bloodAll slam boundAll prison scar scarAll five heldHit heldSmash frostHit launch')?'攻撃':'スキル';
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
    pole:'wire:1 block:10',
    repel:'lancePower:5 draw:1', reverse:'lancePower:3', release:'lancePower:7',
    armor:'lancePower:10', perfect:'charge:2 draw:1', beam:'lancePower:6 volleyScale:2'
  }))cards[id].actions=parseActions(ops);
  cards.barricade.needsObject=cards.chain_念動解体.needsObject=true;
  // Each row links the normal and upgraded text to the same illustration.
  const disciplines=[
    ['月影の守り',0,'陰2以上。9ブロック','needYin:2 block:9'],
    ['静寂の構え',1,'陰3以上。16ブロック。1枚引く','needYin:3 block:16 draw:1'],
    ['玄武陣',1,'陰5以上。25ブロック。半分を持ち越す','needYin:5 block:25 carry:1'],
    ['日輪斬',0,'陽2以上。12ダメージ','needYang:2 blade:12'],
    ['烈陽一閃',1,'陽3以上。22ダメージ','needYang:3 blade:22'],
    ['天照',2,'陽5以上。全体に40ダメージ','needYang:5 sweepBlade:40'],
    ['影縫い・月蝕',1,'陰2以上。10ダメージ。脱力1、弱体1','needYin:2 blade:10 down:1 weak:1'],
    ['宵闇の刃',1,'陰3以上。22ダメージ','needYin:3 blade:22'],
    ['黒龍穿',2,'陰5以上。20＋ブロック分のダメージ','needYin:5 guardBlade:20'],
    ['陽炎',0,'陽1以上。8ブロック','needYang:1 block:8'],
    ['日輪の盾',1,'陽2以上。14ブロック。陰＋3','needYang:2 block:14 yin:3'],
    ['白龍纏',1,'陽5以上。20ブロック','needYang:5 block:20'],
    ['陰陽転換',0,'陰と陽を入れ替える','swap:1'],
    ['月下流水',1,'陰1消費。陽＋3。1枚引く','spendYin:1 yang:3 draw:1'],
    ['日月交代',1,'陽1消費。陰＋3。9ブロック','spendYang:1 yin:3 block:9'],
    ['天地調和',2,'陰＋4、陽＋4。8ブロック','yin:4 yang:4 block:8']
  ];
  const eye=heroes.eye;
  disciplines.forEach(([name,cost,desc,ops],seal)=>{
    const id='eye_'+name,actions=parseActions(ops);
    const rarity=seal<12?['common','uncommon','rare'][seal%3]:['uncommon','common','common','rare'][seal-12];
    const type=desc.includes('ダメージ')?'刀':'スキル';
    const tier=eye.tiers[rarity];
    const evolved=seal===12?[desc+'。1枚引く',ops+' draw:1']:
      seal===13||seal===14?[desc.replace('＋3','＋4'),ops.replace(':3',':4')]:
      [desc.replace(/(\d+)(?=ブロック|ダメージ|＋ブロック)/,v=>Math.round(v*1.3)),ops.replace(/(block|\w*[Bb]lade):(\d+)/,(_,key,n)=>key+':'+Math.round(n*1.3))];
    cards[id]={id,name,cost,desc,actions,seal,art:0,owner:'eye',type,rarity,artIndex:tier.length,exile:seal===12||seal===15,evolved};
    tier.push(id);eye.pool.push(id);
  });
  // Keep the original atlas indices stable, including the ten rare illustrations.
  const additions=[
    ['瞬撃鎖槍',0,'common','威力2の鎖槍。1枚引く','lancePower:2 draw:1',[4,1],true],
    ['守勢鎖槍',1,'common','8ブロック。威力2の鎖槍','block:8 lancePower:2',[11,3]],
    ['追撃鎖槍',0,'common','威力2の鎖槍。拘束1','lancePower:2 bind:1',[4,1],true],
    ['鎖槍展開',1,'uncommon','速射鎖槍を2枚生成','forge:2',[3],true],
    ['鉄壁鎖槍',2,'uncommon','14ブロック。威力5の鎖槍','block:14 lancePower:5',[18,7]],
    ['連鎖起動',1,'uncommon','連射＋1。威力3の鎖槍。1枚引く','charge:1 lancePower:3 draw:1',[1,5,1]],
    ['無限鎖界',2,'rare','毎ターン開始時、速射鎖槍を1枚生成','autoLance:1',[2]],
    ['鎖槍豪雨',2,'rare','全体に威力3の鎖槍を連射の2倍発射','lanceAll:3 volleyScale:2',[5,2],true],
    ['時間逆行',0,'common','手札1枚を山札の上に戻す','',[4],false,'hand'],
    ['氷鏡の盾',1,'common','13ブロック。手札1枚を山札の上に戻す','block:13',[17],false,'hand'],
    ['逆行斬',1,'common','13ダメージ。手札1枚を山札の上に戻す','hit:13',[17],false,'hand'],
    ['記憶の凍結',1,'uncommon','8ブロック。捨て札1枚を山札の上に戻す','block:8',[11],false,'discard'],
    ['過去への一撃',1,'uncommon','10ダメージ。捨て札1枚を山札の上に戻す','hit:10',[14],false,'discard'],
    ['氷晶再構築',0,'uncommon','捨て札1枚を山札の上に戻す','',[5],true,'discard'],
    ['時空障壁',2,'uncommon','24ブロック。手札1枚を山札の上に戻す','block:24',[30],false,'hand'],
    ['絶対零時',1,'rare','全体に12ダメージ、凍結2。捨て札1枚を山札の上に戻す','all:12 freezeAll:2',[16,2],false,'discard']
  ];
  additions.forEach(([name,cost,rarity,desc,ops,values,exile=false,returnFrom],atlas)=>{
    const owner=returnFrom?'ice':'chain',h=heroes[owner],id=owner+'_'+name;
    const actions=ops?parseActions(ops):[];
    const type=actions.some(([op])=>['hit','all','lanceAll','lancePower'].includes(op))?'攻撃':'スキル';
    let i=0;
    const evolved=ops?[desc.replace(/\d+/g,n=>values[i++]??n),
      actions.map(([op],j)=>op+':'+values[j]).join(' ')]:[values[0]+'ブロック。'+desc,'block:'+values[0]];
    cards[id]={id,name,cost,owner,type,rarity,art:0,atlas,desc,actions,exile,returnFrom,evolved,artIndex:h.tiers[rarity].length};
    h.tiers[rarity].push(id);h.pool.push(id);
  });
  // Starter slots are independent of reward rarity and illustration indices.
  function addCard(owner,id,name,cost,rarity,type,desc,ops,panel,extra={}){
    const h=heroes[owner],tier=h.tiers[rarity];
    cards[id]={id,name,cost,owner,rarity,type,desc,actions:parseActions(ops),art:0,panel,artIndex:tier.length,...extra};
    tier.push(id);
    if(rarity!=='basic')h.pool.push(id);
  }
  addCard('blood','blood_strike','打撃',1,'basic','攻撃','6ダメージ。獣化時は10','hit:6',3,{evolved:['9ダメージ。獣化時は13','hit:9']});
  addCard('ice','ice_shatterDraw','氷晶解放',1,'uncommon','スキル','保留中の氷弾を1枚破壊し、Lv分引く','breakIce:1',4,{returnFrom:'reserve'});
  addCard('ice','ice_timeFlow','時流奔放',2,'uncommon','スキル','3枚引く','draw:3',5,{timeStop:true,evolved:['4枚引く','draw:4']});
  for(const [key,attack,guard,first,second] of [
    ['chain','hit','guard','car','barricade'],['blood','blood_strike','skin','claw','clot'],
    ['ice','frost','icewall','lance','grow'],['eye','slash','sheath','palm','drawblade']
  ]){
    const h=heroes[key],n=key==='ice'?3:4;
    h.initial=[...Array(n).fill(attack),...Array(8-n).fill(guard),first,second];
    h.opening=[attack,attack,guard,first,second];
    for(const id of [...h.tiers.basic]){
      if(h.initial.includes(id))continue;
      h.tiers.basic.splice(h.tiers.basic.indexOf(id),1);
      const rarity=id==='riposte'?'uncommon':'common';
      Object.assign(cards[id],{rarity,artIndex:h.tiers[rarity].length});
      h.tiers[rarity].push(id);h.pool.push(id);
    }
  }
  addCard('ice','ice_極低温','極低温',1,'common','スキル','保留が空なら氷弾を1枚作成。保留中の氷弾が2段階成長。6ブロック。','emptyShard:1 grow:2 block:6',null,
    {evolved:['保留が空なら氷弾を1枚作成。保留中の氷弾が3段階成長。8ブロック。','emptyShard:1 grow:3 block:8']});
  // Keep legacy IDs and art indices intact for saved games and generated cards.
  const rewards={
    chain:{
      common:'sign pole box iron tight repel reverse wall release unlock chain_散弾念波 chain_封鎖線 chain_鎖の繭 chain_波動返し chain_路面剥離'.split(' '),
      uncommon:'big lift power jail double echo armor perfect chain_共振破砕 chain_過剰出力 chain_瓦礫の雨 chain_念動解体 chain_磁力反転 chain_電磁網 chain_連鎖起動'.split(' '),
      rare:'recycle spread beam chain_巨神の掌 chain_万象反転 chain_鎖獄崩壊 chain_一斉投擲 chain_念動王冠 chain_無限鎖界 chain_鎖槍豪雨'.split(' ')
    },
    blood:{
      common:'bite rash blood_赤拳 blood_双爪 blood_血の棘 blood_引き裂き blood_骨鎧 blood_反撃態勢 blood_追い打ち blood_獣の息吹 blood_傷の共鳴 blood_血爪の構え blood_赤い盾 blood_穿孔 thorn'.split(' '),
      uncommon:'rage burst roar instinct fury blood_紅の代償 blood_結晶装甲 blood_裂傷爆発 blood_生命転換 blood_血の沸騰 blood_野性解放 blood_報復の檻 blood_反射神経 blood_狩人の刻印 blood_赤い奔流'.split(' '),
      rare:'bloodarm ram venom blood_月蝕の獣 blood_不滅の心臓 blood_紅蓮再誕 blood_大地穿ち blood_茨の王城 blood_血界開放 blood_獣王乱舞'.split(' ')
    },
    ice:{
      common:'ice_極低温 future sleet winter pierce snow ice_氷晶採取 ice_針の雨 ice_秒針 ice_底冷え ice_寒波 ice_霜柱 ice_反転時計 ice_時の重み ice_氷鏡の盾'.split(' '),
      uncommon:'merge compress repeat shatter ice_凍土形成 ice_白夜 ice_氷牢 ice_加速結晶 ice_蒼月の槍 ice_時差 ice_早送り ice_時間断裂 ice_氷河落とし ice_氷晶再構築 ice_shatterDraw'.split(' '),
      rare:'blizzard leap ice_永久凍土 ice_氷竜咆哮 haste ice_永劫回帰 ice_時間跳躍 ice_零時の鐘 ice_氷蝶乱舞 ice_絶対零時'.split(' ')
    },
    eye:{
      common:'dodge flash meditate eye_踏み込み eye_斬り上げ eye_肩打ち eye_残心 eye_堅守 eye_流転 eye_月影の守り eye_日輪斬 eye_影縫い・月蝕 eye_陽炎 eye_月下流水 eye_日月交代'.split(' '),
      uncommon:'vital dual see eye_鳳凰脚 eye_神速抜刀 eye_燕返し eye_明鏡止水 eye_秘孔 eye_双月 eye_気合溜め eye_霧隠れ eye_烈陽一閃 eye_宵闇の刃 eye_日輪の盾 eye_陰陽転換'.split(' '),
      rare:'eye_白虎連牙 eye_剣聖の境地 eye_天眼開放 eye_朧月夜 eye_百花繚乱 eye_落葉帰根 eye_玄武陣 eye_天照 eye_黒龍穿 eye_天地調和'.split(' ')
    }
  };
  cards.grow.rarity='basic';
  for(const [key,tiers] of Object.entries(rewards)){
    const h=heroes[key];
    h.tiers={basic:[...new Set(h.initial)],...tiers};
    h.pool=[...tiers.common,...tiers.uncommon,...tiers.rare];
    h.rares=tiers.rare;
  }
  addCard('chain','chain_完全覚醒','完全覚醒',2,'rare','パワー',
    '戦闘中、全覚醒を得る。使用時と毎ターン開始時、無料のコンテナ1枚、敵全体に拘束6、連射＋2。',
    'awakenBind:6 awakenVolley:2',null,{reijiArt:'awaken'});
  const collapseText=n=>'保留。手札の物体を全て無料投擲。全体に（最大投擲威力＋拘束＋連射×6）×'+n+'。最大の項目は2倍。廃棄。';
  addCard('chain','chain_都市墜落','都市墜落',2,'rare','攻撃',collapseText(4),
    'fallScale:6 cityFall:4',null,{reijiArt:'collapse',keep:true,exile:true,evolved:[collapseText(5),'fallScale:6 cityFall:5']});
  const bloodCards=[
    ['血牙',1,'common','攻撃','10ダメージ。獣化中は20ダメージ。血液4獲得','fang:10 blood:4',
      ['13ダメージ。獣化中は26ダメージ。血液5獲得','fang:13 blood:5']],
    ['獣血解放',0,'common','スキル','自傷5。獣化。1枚引く','self:5 transform:1 draw:1',
      ['自傷5。獣化。2枚引く','self:5 transform:1 draw:2'],true],
    ['紅蓮乱爪',1,'uncommon','攻撃','血液4消費。6ダメージを3回。獣化中は5回','pay:4 beastFlurry:6',
      ['血液4消費。8ダメージを3回。獣化中は5回','pay:4 beastFlurry:8']],
    ['血の循環',1,'uncommon','パワー','毎ターン開始時、血液5獲得','circulate:5',
      ['毎ターン開始時、血液8獲得','circulate:8']],
    ['血獣の心臓',1,'rare','パワー','獣化。以降、血液を累計5消費するたび筋力＋1、HPを2回復','transform:1 heartStep:5',
      ['獣化。以降、血液を累計4消費するたび筋力＋1、HPを2回復','transform:1 heartStep:4']],
    ['鮮血葬送',2,'rare','攻撃','血液8消費。敵全体に30ダメージ。獣化中は今回を含む戦闘中の累計血液消費量を加算','pay:8 funeral:30',
      ['血液8消費。敵全体に40ダメージ。獣化中は今回を含む戦闘中の累計血液消費量の1.5倍を加算','pay:8 funeral:40'],true]
  ];
  bloodCards.forEach(([name,cost,rarity,type,desc,ops,evolved,exile=false],bloodArt)=>{
    addCard('blood','blood_'+name,name,cost,rarity,type,desc,ops,null,{bloodArt,evolved,exile});
  });
  const yatoCards=[
    ['陽光返し',1,'common','刀','陰1・陽1消費。10ダメージ。8ブロック','spendYin:1 spendYang:1 blade:10 block:8',
      ['陰1・陽1消費。14ダメージ。11ブロック','spendYin:1 spendYang:1 blade:14 block:11']],
    ['月影斬',1,'common','刀','9ダメージ。陰＋2','blade:9 yin:2',
      ['13ダメージ。陰＋2','blade:13 yin:2']],
    ['暁天',0,'uncommon','スキル','陽＋3。2枚引く','yang:3 draw:2',
      ['陽＋4。3枚引く','yang:4 draw:3'],true],
    ['紅鏡',1,'uncommon','パワー','毎ターン最初に陽を獲得した時、6ブロック','sunGuard:6',
      ['毎ターン最初に陽を獲得した時、9ブロック','sunGuard:9']],
    ['残照',1,'rare','パワー','烈日・白龍一閃を使用した時、陽＋3。1枚引く','afterSun:3',
      ['烈日・白龍一閃を使用した時、陽＋5。1枚引く','afterSun:5']],
    ['月読',2,'rare','居合','敵全体に15＋陰×3ダメージ','moonSweep:15 yinScale:3',
      ['敵全体に20＋陰×4ダメージ','moonSweep:20 yinScale:4']]
  ];
  yatoCards.forEach(([name,cost,rarity,type,desc,ops,evolved,exile=false],yatoArt)=>{
    addCard('eye','eye_'+name,name,cost,rarity,type,desc,ops,null,{yatoArt,evolved,exile});
  });
  const timeCards=[
    ['氷刻の盾','common','スキル','13ブロック。加速時、残りブロックを持ち越す','block:13',['18ブロック。加速時、残りブロックを持ち越す','block:18']],
    ['刻み直し','common','攻撃','14ダメージ。加速時、捨て札1枚を山札の上に戻す','hit:14',['19ダメージ。加速時、捨て札を最大2枚山札の上に戻す','hit:19'],'rewind'],
    ['未来観測','uncommon','スキル','2枚引く。加速時、引く前に山札上5枚を並べ替える','draw:2',['3枚引く。加速時、引く前に山札上5枚を並べ替える','draw:3'],'forecast'],
    ['時間転移','uncommon','スキル','10ブロック。1枚引く。加速時、手札1枚を時間固定','block:10 draw:1',['15ブロック。1枚引く。加速時、手札を最大2枚時間固定','block:15 draw:1'],'transfer'],
    ['終末時計','rare','攻撃','24ダメージ。加速時、戦闘中の加速使用数×5を加算','hit:24',['30ダメージ。加速時、戦闘中の加速使用数×6を加算','hit:30']],
    ['無限の刹那','rare','パワー','加速中のカード使用時に1枚引く。加速時、毎ターン配布前に1枚引き時間加速X→0を付与','accelerateDraw:1']
  ];
  timeCards.forEach(([name,rarity,type,desc,ops,evolved,acceleratedPick],timeArt)=>{
    addCard('ice','ice_'+name,name,rarity==='rare'?3:2,rarity,type,desc,ops,null,
      {timeArt,timeStop:true,evolved,acceleratedPick});
  });
  defineUpgrades(cards);
  cards['eye_残心+'].exile=false;
  for(const plus of [false,true]){
    const value=(a,b)=>plus?b:a;
    function revise(id,cost,desc,ops){
      Object.assign(cards[id+(plus?'+':'')],{cost,desc,actions:parseActions(ops)});
    }
    const cheap=value(1,0);
    revise('dodge',cheap,'8ブロック。自由死線＋1','block:8 expose:1');
    revise('shadow',cheap,'5ブロック。弱体1。予告の死線を自由死線に変換','block:5 weak:1 convertLine:1');
    revise('flash',0,value(4,7)+'ダメージ。属性を問わず死線を切断','blade:'+value(4,7));
    revise('eye_月影',1,value(6,9)+'ダメージ。攻撃後、予告の死線を復元','blade:'+value(6,9)+' restoreLine:1');
    revise('see',0,'予告の死線を復元。'+value(1,2)+'枚引く','restoreLine:1 draw:'+value(1,2));
    revise('eye_秘孔',1,'弱体1。脱力1。切断数＋'+value(1,2),'weak:1 down:1 cuts:'+value(1,2));
    revise('eye_死角突き',1,'8＋切断数×'+value(3,5)+'ダメージ','ambush:8 cutScale:'+value(3,5));
    revise('eye_霧隠れ',cheap,'6ブロック。敵全体に自由死線＋1','block:6 exposeAll:1');
    revise('eye_天眼開放',cheap,'今ターン、属性を問わず死線を切断。2枚引く','openEye:1 draw:2');
    revise('eye_朧月夜',value(2,1),'全体に16ダメージ。12ブロック。全員の予告の死線を復元','sweepBlade:16 block:12 restoreAll:1');
  }
  // Apply once per card played, independently of reserve capacity and attack replays.
  for(const [id,n] of Object.entries({spawn:6,lance:5,sleet:3,ice_冬至:4,ice_蒼月の槍:8})){
    for(const c of [cards[id],cards[id+'+']]){
      c.bonusBlock=n;
      c.desc+='。'+n+'ブロック';
    }
  }
  for(const id of ['ice_氷晶採取','ice_吹雪の欠片','ice_加速結晶']){
    for(const c of [cards[id],cards[id+'+']])c.bonusDraw=1;
  }
  cards.deathPoint={id:'deathPoint',name:'死点穿ち',ultimate:true,owner:'eye',rarity:'rare',
    cost:0,type:'攻撃',art:8,desc:'切断3本以上の敵に切断数に応じたブロック無視ダメージ。対象の切断数を0にする。保留・消滅',actions:parseActions('deathPoint:1')};
  for(const [name,normal,plus] of [['冷却',2,2],['秒針',2,2],['雪隠れ',2,3],['時の楔',2,3],
    ['反転時計',3,3],['時間圧縮',3,3],['白夜',2,2],['時間断裂',2,2],['早送り',3,3]]){
    const id=name==='時間圧縮'?'compress':'ice_'+name;
    for(const [c,count] of [[cards[id],normal],[cards[id+'+'],plus]]){
      c.actions=c.actions.map(([op,n])=>[op,op==='draw'?count:n]);
      c.desc=c.desc.replace(/\d+枚引く/,count+'枚引く');
    }
  }
  for(const [id,name,panel,desc,ops] of [
    ['moonGuard','玄月・黒龍護身',0,'全体に25ダメージ。30ブロック。陰を0にする','moonGuard:25 block:30'],
    ['sunStrike','烈日・白龍一閃',1,'ブロック無視40×2。陽を0にする','sunStrike:40'],
    ['eclipse','天地開闢',2,'全体にブロック無視50×3。40ブロック','eclipse:50 block:40']
  ])cards[id]={id,name,panel,ultimate:true,owner:'eye',rarity:'rare',cost:0,type:'攻撃',art:0,
    desc:desc+'。保留・消滅',actions:parseActions(ops)};
  // Use the same category and attribute on both variants without changing upgrade costs.
  const powers=new Set(['chain_無限鎖界','power','echo','chain_過剰出力','chain_万象反転','chain_念動王冠',
    'rage','roar','instinct','blood_紅の代償','blood_月蝕の獣','blizzard','dual','eye_剣聖の境地']);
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
  sharedCatalog(cards);
}
if(typeof module!=='undefined')module.exports=expandPools;

// December balance pass, applied after the original upgrade and tuning tables.
expandPools.applyBalance=function(heroes,cards){
 const updates={
  "car":{"desc":"自動車を1枚生成。","cost":0,"tune":{"auto":1,"cost":0},"actions":[["auto",1]]},
  "car+":{"desc":"自動車を2枚生成。","cost":0,"tune":{"auto":2,"cost":0},"actions":[["auto",2]]},
  "sign":{"desc":"道路標識を1枚生成。","cost":0,"tune":{"road":1,"cost":0},"exile":false,"actions":[["road",1]]},
  "sign+":{"desc":"道路標識を2枚生成。","cost":0,"tune":{"road":2,"cost":0},"exile":false,"actions":[["road",2]]},
  "box":{"desc":"コンテナを1枚生成。","cost":0,"tune":{"energy":0,"cargo":1,"cost":0},"actions":[["energy",0],["cargo",1]]},
  "box+":{"desc":"エネルギー＋1。コンテナを1枚生成。","cost":0,"tune":{"energy":1,"cargo":1,"cost":0},"actions":[["energy",1],["cargo",1]]},
  "big":{"desc":"敵全体に16ダメージ。瓦礫を3枚生成。","cost":2,"tune":{"all":16,"rock":3,"cost":2},"actions":[["all",16],["rock",3]]},
  "big+":{"desc":"敵全体に18ダメージ。瓦礫を5枚生成。","cost":2,"tune":{"all":18,"rock":5,"cost":2},"actions":[["all",18],["rock",5]]},
  "lift":{"desc":"直近の廃棄物体を最大2枚回収。","cost":0,"tune":{"cost":0,"recover":2}},
  "lift+":{"desc":"直近の廃棄物体を最大4枚回収。","cost":0,"tune":{"cost":0,"recover":4}},
  "tight":{"desc":"拘束3。拘束×2 ダメージ。","cost":1,"tune":{"cost":1,"hit":0,"scale":2,"bind":3}},
  "tight+":{"desc":"拘束3。拘束×3 ダメージ。","cost":1,"tune":{"cost":1,"hit":0,"scale":3,"bind":3}},
  "jail":{"desc":"敵全体に拘束7。","cost":1,"tune":{"bindAll":7,"cost":1},"actions":[["bindAll",7]]},
  "jail+":{"desc":"敵全体に拘束9。","cost":1,"tune":{"bindAll":9,"cost":1},"actions":[["bindAll",9]]},
  "double":{"desc":"拘束を2倍にする。廃棄。","cost":1,"tune":{"cost":1,"bindScale":2}},
  "double+":{"desc":"拘束を2倍にする。","cost":1,"tune":{"cost":1,"bindScale":2},"exile":false},
  "echo":{"desc":"拘束ダメージが追加で2回発動する。","cost":1,"tune":{"cost":1,"echo":2}},
  "echo+":{"desc":"拘束ダメージが追加で3回発動する。","cost":1,"tune":{"cost":1,"echo":3}},
  "wall":{"desc":"14ブロック、拘束5。","cost":1,"tune":{"block":14,"bind":5,"cost":1},"actions":[["block",14],["bind",5]]},
  "wall+":{"desc":"17ブロック、拘束7。","cost":1,"tune":{"block":17,"bind":7,"cost":1},"actions":[["block",17],["bind",7]]},
  "armor":{"desc":"連射＋2。威力20の鎖槍。","cost":2,"tune":{"charge":2,"lancePower":20,"cost":2},"actions":[["charge",2],["lancePower",20]]},
  "armor+":{"desc":"連射＋3。威力24の鎖槍。","cost":2,"tune":{"charge":3,"lancePower":24,"cost":2},"actions":[["charge",3],["lancePower",24]]},
  "release":{"desc":"威力9の鎖槍。","cost":1,"tune":{"lancePower":9,"cost":1},"actions":[["lancePower",9]]},
  "release+":{"desc":"威力12の鎖槍。","cost":1,"tune":{"lancePower":12,"cost":1},"actions":[["lancePower",12]]},
  "unlock":{"desc":"エネルギー+2、HPを3失う。廃棄。","cost":0,"tune":{"energy":2,"self":3,"cost":0},"actions":[["energy",2],["self",3]]},
  "unlock+":{"desc":"エネルギー+2、HPを3失う。","cost":0,"tune":{"energy":2,"self":3,"cost":0},"exile":false,"actions":[["energy",2],["self",3]]},
  "recycle":{"desc":"12＋直近の廃棄物体3枚の投擲威力合計ダメージ。","cost":2,"tune":{"cost":2,"hit":12},"exile":false},
  "recycle+":{"desc":"12＋直近の廃棄物体5枚の投擲威力合計ダメージ。","cost":2,"tune":{"cost":2,"hit":12},"exile":false},
  "spread":{"desc":"拘束10を付与後、その敵の拘束を他の敵全体に加算。廃棄。","cost":1,"tune":{"cost":1,"bind":10}},
  "spread+":{"desc":"拘束10を付与後、その敵の拘束を他の敵全体に加算。","cost":1,"tune":{"cost":1,"bind":10},"exile":false},
  "beam":{"desc":"威力5の鎖槍を連射数の5倍発射。","cost":1,"tune":{"lancePower":5,"volleyScale":5,"cost":1},"exile":false,"actions":[["lancePower",5],["volleyScale",5]]},
  "beam+":{"desc":"威力7の鎖槍を連射数の5倍発射。","cost":1,"tune":{"lancePower":7,"volleyScale":5,"cost":1},"exile":false,"actions":[["lancePower",7],["volleyScale",5]]},
  "thorn":{"desc":"7ブロック。獣化中は1枚引く。","cost":1,"tune":{"block":7,"beastDraw":1,"cost":1},"actions":[["block",7],["beastDraw",1]]},
  "thorn+":{"desc":"10ブロック。獣化中は1枚引く。","cost":1,"tune":{"block":10,"beastDraw":1,"cost":1},"actions":[["block",10],["beastDraw",1]]},
  "burst":{"desc":"自傷5。エネルギー＋2。廃棄。","cost":0,"tune":{"self":5,"energy":2,"cost":0},"actions":[["self",5],["energy",2]]},
  "burst+":{"desc":"自傷5。エネルギー＋3。廃棄。","cost":0,"tune":{"self":5,"energy":3,"cost":0},"actions":[["self",5],["energy",3]]},
  "roar":{"desc":"敵にダメージを与えたとき、ダメージ分の傷を付与。","cost":2,"tune":{"cost":2},"actions":[]},
  "roar+":{"desc":"敵にダメージを与えたとき、ダメージ分の傷を付与。","cost":1,"tune":{"cost":1},"actions":[]},
  "instinct":{"desc":"獣化。自ターン開始時に1枚追加でカードを引き、1エネルギーを得て、9ブロック得る。","cost":0,"tune":{"cost":0,"beastDraw":1,"beastBlock":9}},
  "instinct+":{"desc":"獣化。自ターン開始時に1枚追加でカードを引き、1エネルギーを得て、11ブロック得る。","cost":0,"tune":{"cost":0,"beastDraw":1,"beastBlock":11}},
  "bite":{"desc":"8ダメージ。与えたダメージ分の半分を回復。廃棄。","cost":1,"tune":{"cost":1,"hit":8}},
  "bite+":{"desc":"12ダメージ。与えたダメージ分の半分を回復。廃棄。","cost":1,"tune":{"cost":1,"hit":12}},
  "rash":{"desc":"自傷3。敵全体に8ダメージ、傷5、弱体2。","cost":1,"tune":{"cost":1,"self":3,"all":8,"wounds":5,"weakAll":2}},
  "rash+":{"desc":"自傷3。敵全体に10ダメージ、傷10、弱体2。","cost":1,"tune":{"cost":1,"self":3,"all":10,"wounds":10,"weakAll":2}},
  "fury":{"desc":"自傷3。7ダメージを5回。","cost":3,"tune":{"cost":3,"self":3,"hit":7,"hits":5}},
  "fury+":{"desc":"自傷3。7ダメージを6回。","cost":3,"tune":{"cost":3,"self":3,"hit":7,"hits":6}},
  "bloodarm":{"desc":"全血液消費。4ごとに10ダメージ。","cost":2,"tune":{"cost":2,"bloodStep":4,"hit":10,"minHits":0},"exile":false},
  "bloodarm+":{"desc":"全血液消費。2ごとに10ダメージ。","cost":2,"tune":{"cost":2,"bloodStep":2,"hit":10,"minHits":0},"exile":false},
  "ram":{"desc":"ブロック10、ブロックの2倍のダメージ。","cost":2,"tune":{"block":10,"ramHit":2,"cost":2},"exile":false,"actions":[["block",10],["ramHit",2]]},
  "ram+":{"desc":"ブロック15、ブロックの2倍のダメージ。","cost":2,"tune":{"block":15,"ramHit":2,"cost":2},"exile":false,"actions":[["block",15],["ramHit",2]]},
  "venom":{"desc":"傷10。付与後の傷×2ダメージ。","cost":2,"tune":{"wound":10,"scar":2,"cost":2},"target":true,"exile":false,"type":"攻撃","actions":[["wound",10],["scar",2]]},
  "venom+":{"desc":"傷15。付与後の傷×2ダメージ。","cost":2,"tune":{"wound":15,"scar":2,"cost":2},"target":true,"exile":false,"type":"攻撃","actions":[["wound",15],["scar",2]]},
  "merge":{"desc":"氷弾を1枚作成。保留した右端の氷弾2枚を合成。5ブロック。","cost":1,"tune":{"iceMake":1,"fuse":2,"block":5,"cost":1},"actions":[["iceMake",1],["fuse",2],["block",5]]},
  "merge+":{"desc":"氷槍を作成。保留した右端の氷弾2枚を合成。5ブロック。","cost":1,"tune":{"iceMake":2,"fuse":2,"block":5,"cost":1},"actions":[["iceMake",2],["fuse",2],["block",5]]},
  "future":{"desc":"3枚ドロー。次ターンのドロー－1。廃棄。","cost":0,"tune":{"cost":0,"draw":3,"drawDebt":1,"addFreezeAll":0}},
  "future+":{"desc":"4枚ドロー。次ターンのドロー－1。廃棄。","cost":0,"tune":{"cost":0,"draw":4,"addFreezeAll":0,"drawDebt":1},"actions":null},
  "compress":{"desc":"13ブロック。保留中の氷弾が2段階成長。3枚引く。","cost":1,"tune":{"cost":1,"block":13,"grow":2,"draw":3},"actions":[["block",13],["grow",2],["draw",3]],"timeStop":false},
  "compress+":{"desc":"16ブロック。保留中の氷弾が2段階成長。3枚引く。","cost":1,"tune":{"cost":1,"block":16,"grow":2,"draw":3},"actions":[["block",16],["grow",2],["draw",3]],"timeStop":false},
  "repeat":{"desc":"次の攻撃をもう一度実行。再演後に保留中の氷弾が1段階成長。","cost":1,"tune":{"repeat":1,"cost":1},"actions":[["repeat",1]]},
  "repeat+":{"desc":"次の攻撃をもう一度実行。再演後に保留中の氷弾が2段階成長。","cost":1,"tune":{"repeat":2,"cost":1},"actions":[["repeat",2]]},
  "shatter":{"desc":"21ダメージ。2枚引く。","cost":2,"tune":{"cost":2,"hit":21,"draw":2},"actions":[["hit",21],["draw",2]],"timeStop":false},
  "shatter+":{"desc":"25ダメージ。3枚引く。","cost":1,"tune":{"cost":1,"hit":25,"draw":3},"actions":[["hit",25],["draw",3]],"timeStop":false},
  "sleet":{"desc":"敵全体に7ダメージと凍結2。氷弾を1枚保留。","cost":1,"tune":{"all":7,"freezeAll":2,"iceMake":1,"cost":1},"bonusBlock":null,"actions":[["all",7],["freezeAll",2],["iceMake",1]]},
  "sleet+":{"desc":"敵全体に10ダメージと凍結3。氷槍を1枚保留。","cost":1,"tune":{"all":10,"freezeAll":3,"iceMake":2,"cost":1},"bonusBlock":null,"actions":[["all",10],["freezeAll",3],["iceMake",2]]},
  "winter":{"desc":"10＋保留枚数×6ブロック。","cost":1,"tune":{"cost":1,"block":10,"scale":6,"addFreezeAll":0}},
  "winter+":{"desc":"11＋保留枚数×7ブロック。","cost":1,"tune":{"cost":1,"block":11,"scale":7,"addFreezeAll":0}},
  "pierce":{"desc":"3ダメージ、凍結3。廃棄。","cost":0,"tune":{"hit":3,"freeze":3,"cost":0},"actions":[["hit",3],["freeze",3]]},
  "pierce+":{"desc":"3ダメージ、凍結3。","cost":0,"tune":{"hit":3,"freeze":3,"cost":0},"exile":false,"actions":[["hit",3],["freeze",3]]},
  "snow":{"desc":"15ブロック。氷弾を1枚作成。","cost":1,"tune":{"block":15,"iceMake":1,"cost":1},"actions":[["block",15],["iceMake",1]]},
  "snow+":{"desc":"18ブロック。氷槍を1枚作成。","cost":1,"tune":{"block":18,"iceMake":2,"cost":1},"actions":[["block",18],["iceMake",2]]},
  "leap":{"desc":"このターン直近の攻撃3枚を順に再演。廃棄。","cost":2,"tune":{"cost":2,"replays":3,"addFreezeAll":0}},
  "leap+":{"desc":"このターン直近の攻撃3枚を順に再演。","cost":2,"tune":{"cost":2,"replays":3,"addFreezeAll":0},"exile":false},
  "palm":{"desc":"5ダメージ。脱力1、弱体1。","cost":1,"tune":{"cost":1,"fist":5,"down":1,"weak":1,"addYin":0,"addYang":0}},
  "palm+":{"desc":"7ダメージ。脱力2、弱体2。","cost":1,"tune":{"cost":1,"fist":7,"down":2,"weak":2,"addYin":0,"addYang":0},"actions":[["fist",7],["down",2],["weak",2]]},
  "vital":{"desc":"6ダメージ。死線切断時に弱体1、脱力1。","cost":0,"tune":{"cost":0,"fist":6,"weak":1,"down":1,"addYin":0,"addYang":0}},
  "vital+":{"desc":"9ダメージ。死線切断時に弱体2、脱力2。","cost":0,"tune":{"cost":0,"fist":9,"weak":2,"down":2,"addYin":0,"addYang":0}},
  "flash":{"desc":"13ダメージ。属性を問わず死線を切断。6ブロック。","cost":0,"tune":{"blade":13,"cost":0,"block":6},"actions":[["blade",13],["block",6]]},
  "flash+":{"desc":"16ダメージ。属性を問わず死線を切断。6ブロック。","cost":0,"tune":{"blade":16,"cost":0,"block":6},"actions":[["blade",16],["block",6]]},
  "see":{"desc":"予告の死線を復元。1枚引く。","cost":1,"tune":{"restoreLine":1,"draw":1,"cost":1},"exile":false,"actions":[["restoreLine",1],["draw",1]]},
  "see+":{"desc":"予告の死線を復元。2枚引く。","cost":1,"tune":{"restoreLine":1,"draw":2,"cost":1},"exile":false,"actions":[["restoreLine",1],["draw",2]]},
  "chain_封鎖線":{"desc":"ランダムな敵に拘束2×3。","cost":1,"tune":{"randomBind":2,"cost":1},"actions":[["randomBind",2]],"target":false},
  "chain_封鎖線+":{"desc":"ランダムな敵に拘束3×3。","cost":1,"tune":{"randomBind":3,"cost":1},"actions":[["randomBind",3]],"target":false},
  "chain_路面剥離":{"desc":"14ダメージ。瓦礫2枚。","cost":2,"tune":{"hit":14,"rock":2,"cost":2},"actions":[["hit",14],["rock",2]]},
  "chain_路面剥離+":{"desc":"14ダメージ。瓦礫4枚。","cost":2,"tune":{"hit":14,"rock":4,"cost":2},"actions":[["hit",14],["rock",4]]},
  "chain_共振破砕":{"desc":"敵全体に8＋敵全体の拘束×2ダメージ。","cost":2,"tune":{"boundAll":8,"cost":2},"actions":[["boundAll",8]]},
  "chain_共振破砕+":{"desc":"敵全体に10＋敵全体の拘束×3ダメージ。","cost":2,"tune":{"boundAll":10,"cost":2},"actions":[["boundAll",10]]},
  "chain_瓦礫の雨":{"desc":"敵全体に15＋廃棄瓦礫数×3ダメージ。","cost":3,"tune":{"rain":15,"cost":3},"actions":[["rain",15]]},
  "chain_瓦礫の雨+":{"desc":"敵全体に20＋廃棄瓦礫数×4ダメージ。","cost":3,"tune":{"rain":20,"cost":3},"actions":[["rain",20]]},
  "chain_磁力反転":{"desc":"威力5の鎖槍。拘束中は威力＋5。","cost":1,"tune":{"lancePower":5,"bindBonus":5,"cost":1},"actions":[["lancePower",5],["bindBonus",5]]},
  "chain_磁力反転+":{"desc":"威力7の鎖槍。拘束中は威力＋7。","cost":1,"tune":{"lancePower":7,"bindBonus":7,"cost":1},"actions":[["lancePower",7],["bindBonus",7]]},
  "chain_電磁網":{"desc":"敵全体に拘束6。電柱1枚を生成。","cost":1,"tune":{"bindAll":6,"wire":1,"cost":1},"actions":[["bindAll",6],["wire",1]]},
  "chain_電磁網+":{"desc":"敵全体に拘束6。電柱2枚を生成。","cost":1,"tune":{"bindAll":6,"wire":2,"cost":1},"actions":[["bindAll",6],["wire",2]]},
  "chain_巨神の掌":{"desc":"エネルギー+2。自動車2枚を生成。","cost":1,"tune":{"energy":2,"auto":2,"cargo":0,"cost":1},"actions":[["energy",2],["auto",2],["cargo",0]]},
  "chain_巨神の掌+":{"desc":"エネルギー+4。コンテナ2枚を生成。","cost":1,"tune":{"energy":4,"auto":0,"cargo":2,"cost":1},"actions":[["energy",4],["auto",0],["cargo",2]]},
  "chain_万象反転":{"desc":"戦闘中、連射＋1（上限5）。","cost":2,"tune":{"volleyBase":1,"cost":2},"actions":[["volleyBase",1]]},
  "chain_万象反転+":{"desc":"戦闘中、連射＋1（上限5）。","cost":1,"tune":{"volleyBase":1,"cost":1},"actions":[["volleyBase",1]]},
  "chain_鎖獄崩壊":{"desc":"敵全体に拘束13、敵全体の拘束×3ダメージ。","cost":2,"tune":{"bindAll":13,"prison":0,"cost":2},"actions":[["bindAll",13],["prison",0]]},
  "chain_鎖獄崩壊+":{"desc":"敵全体に拘束18、敵全体の拘束×3ダメージ。","cost":2,"tune":{"bindAll":18,"prison":0,"cost":2},"actions":[["bindAll",18],["prison",0]]},
  "chain_一斉投擲":{"desc":"コンテナと道路標識を各1枚生成し、手札の物体とまとめて無料で投擲。","cost":2,"tune":{"launch":1,"cost":2},"actions":[["launch",1]],"exile":false},
  "chain_一斉投擲+":{"desc":"コンテナと道路標識と自動車を各1枚生成し、手札の物体とまとめて無料で投擲。","cost":2,"tune":{"launch":1,"cost":2},"actions":[["launch",1]],"exile":false},
  "chain_念動王冠":{"desc":"戦闘中、投擲威力＋5。2枚引く。","cost":1,"tune":{"power":5,"draw":2,"cost":1},"actions":[["power",5],["draw",2]]},
  "chain_念動王冠+":{"desc":"戦闘中、投擲威力＋7。2枚引く。","cost":1,"tune":{"power":7,"draw":2,"cost":1},"actions":[["power",7],["draw",2]]},
  "blood_赤拳":{"desc":"3ダメージを3回。","cost":1,"tune":{"punch":3,"cost":1},"actions":[["punch",3]]},
  "blood_赤拳+":{"desc":"3ダメージを4回。","cost":1,"tune":{"punch":4,"cost":1},"actions":[["punch",4]]},
  "blood_双爪":{"desc":"8ダメージを2回。獣化中は13ダメージを2回。","cost":1,"tune":{"beastMulti":8,"cost":1},"actions":[["beastMulti",8]]},
  "blood_双爪+":{"desc":"10ダメージを2回。獣化中は15ダメージを2回。","cost":1,"tune":{"beastMulti":10,"cost":1},"actions":[["beastMulti",10]]},
  "blood_血の棘":{"desc":"13ブロック。傷7。","cost":1,"tune":{"block":13,"wound":7,"cost":1},"actions":[["block",13],["wound",7]]},
  "blood_血の棘+":{"desc":"16ブロック。傷10。","cost":1,"tune":{"block":16,"wound":10,"cost":1},"actions":[["block",16],["wound",10]]},
  "blood_引き裂き":{"desc":"7ダメージを2回。傷8。","cost":1,"tune":{"multi":7,"wound":8,"cost":1},"actions":[["multi",7],["wound",8]]},
  "blood_引き裂き+":{"desc":"9ダメージを2回。傷12。","cost":1,"tune":{"multi":9,"wound":12,"cost":1},"actions":[["multi",9],["wound",12]]},
  "blood_骨鎧":{"desc":"13ブロック。次のターンに7ブロック。獣化時は20ブロック。次のターンに10ブロック。","cost":2,"tune":{"bone":13,"cost":2},"actions":[["bone",13]]},
  "blood_骨鎧+":{"desc":"16ブロック。次のターンに10ブロック。獣化時は25ブロック。次のターンに15ブロック。","cost":2,"tune":{"bone":16,"cost":2},"actions":[["bone",16]]},
  "blood_反撃態勢":{"desc":"自傷4。筋力＋2。廃棄。","cost":0,"tune":{"self":4,"str":2,"cost":0},"actions":[["self",4],["str",2]]},
  "blood_反撃態勢+":{"desc":"自傷4。筋力＋4。廃棄。","cost":0,"tune":{"self":4,"str":4,"cost":0},"actions":[["self",4],["str",4]]},
  "blood_追い打ち":{"desc":"対象に傷がなければ傷10。その後、傷と同じダメージ。","cost":1,"tune":{"firstWound":10,"scar":1,"cost":1},"actions":[["firstWound",10],["scar",1]],"exile":false},
  "blood_追い打ち+":{"desc":"対象に傷がなければ傷13。その後、傷と同じダメージ。","cost":1,"tune":{"firstWound":13,"scar":1,"cost":1},"actions":[["firstWound",13],["scar",1]],"exile":false},
  "blood_獣の息吹":{"desc":"自傷2。6ブロック。2枚引く。","cost":1,"tune":{"self":2,"block":6,"draw":2,"cost":1},"actions":[["self",2],["block",6],["draw",2]]},
  "blood_獣の息吹+":{"desc":"自傷2。8ブロック。3枚引く。","cost":1,"tune":{"self":2,"block":8,"draw":3,"cost":1},"actions":[["self",2],["block",8],["draw",3]]},
  "blood_傷の共鳴":{"desc":"敵全体に傷13。","cost":1,"tune":{"wounds":13,"cost":1},"actions":[["wounds",13]]},
  "blood_傷の共鳴+":{"desc":"敵全体に傷18。","cost":1,"tune":{"wounds":18,"cost":1},"actions":[["wounds",18]]},
  "blood_血爪の構え":{"desc":"自傷6。獣化。廃棄。","cost":1,"tune":{"self":6,"transform":1,"cost":1},"actions":[["self",6],["transform",1]]},
  "blood_血爪の構え+":{"desc":"自傷6。獣化。廃棄。","cost":0,"tune":{"self":6,"transform":1,"cost":0},"actions":[["self",6],["transform",1]]},
  "blood_穿孔":{"desc":"20ダメージ。傷15、弱体2。","cost":3,"tune":{"hit":20,"wound":15,"weak":2,"cost":3},"actions":[["hit",20],["wound",15],["weak",2]]},
  "blood_穿孔+":{"desc":"25ダメージ。傷18、弱体3。","cost":3,"tune":{"hit":25,"wound":18,"weak":3,"cost":3},"actions":[["hit",25],["wound",18],["weak",3]]},
  "blood_紅の代償":{"desc":"自傷4。筋力+2、エネルギー+1。","cost":0,"tune":{"self":4,"str":2,"energy":1,"cost":0},"actions":[["self",4],["str",2],["energy",1]]},
  "blood_紅の代償+":{"desc":"自傷4。筋力+3、エネルギー+2。","cost":0,"tune":{"self":4,"str":3,"energy":2,"cost":0},"actions":[["self",4],["str",3],["energy",2]]},
  "blood_裂傷爆発":{"desc":"対象の傷の2倍ダメージ。","cost":1,"tune":{"scar":2,"cost":1},"actions":[["scar",2]]},
  "blood_裂傷爆発+":{"desc":"対象の傷の3倍ダメージ。","cost":1,"tune":{"scar":3,"cost":1},"actions":[["scar",3]]},
  "blood_血の沸騰":{"desc":"血液を10獲得。1枚引く。廃棄。","cost":1,"tune":{"blood":10,"draw":1,"cost":1},"actions":[["blood",10],["draw",1]]},
  "blood_血の沸騰+":{"desc":"血液を10獲得。2枚引く。廃棄。","cost":1,"tune":{"blood":10,"draw":2,"cost":1},"actions":[["blood",10],["draw",2]]},
  "blood_野性解放":{"desc":"筋力+4。10ダメージを2回。","cost":3,"tune":{"str":4,"multi":10,"cost":3},"actions":[["str",4],["multi",10]],"exile":false},
  "blood_野性解放+":{"desc":"筋力+5。12ダメージを2回。","cost":3,"tune":{"str":5,"multi":12,"cost":3},"actions":[["str",5],["multi",12]],"exile":false},
  "blood_報復の檻":{"desc":"22ブロック。敵全体に傷10。","cost":2,"tune":{"block":22,"wounds":10,"cost":2},"actions":[["block",22],["wounds",10]]},
  "blood_報復の檻+":{"desc":"25ブロック。敵全体に傷15。","cost":2,"tune":{"block":25,"wounds":15,"cost":2},"actions":[["block",25],["wounds",15]]},
  "blood_反射神経":{"desc":"6ブロック。次ターンにエネルギー+1。","cost":1,"tune":{"block":6,"nextEnergy":1,"cost":1},"actions":[["block",6],["nextEnergy",1]]},
  "blood_反射神経+":{"desc":"8ブロック。次ターンにエネルギー+2。","cost":1,"tune":{"block":8,"nextEnergy":2,"cost":1},"actions":[["block",8],["nextEnergy",2]]},
  "blood_狩人の刻印":{"desc":"傷9。血液7獲得。廃棄。","cost":0,"tune":{"wound":9,"blood":7,"cost":0},"actions":[["wound",9],["blood",7]]},
  "blood_狩人の刻印+":{"desc":"傷14。血液10獲得。廃棄。","cost":0,"tune":{"wound":14,"blood":10,"cost":0},"actions":[["wound",14],["blood",10]]},
  "blood_不滅の心臓":{"desc":"HP10回復。血液10獲得。廃棄。","cost":1,"tune":{"heal":10,"blood":10,"cost":1},"actions":[["heal",10],["blood",10]]},
  "blood_不滅の心臓+":{"desc":"HP15回復。血液15獲得。廃棄。","cost":1,"tune":{"heal":15,"blood":15,"cost":1},"actions":[["heal",15],["blood",15]]},
  "blood_紅蓮再誕":{"desc":"敵全体に18ダメージ。HP4回復。","cost":2,"tune":{"all":18,"heal":4,"cost":2},"actions":[["all",18],["heal",4]],"exile":false},
  "blood_紅蓮再誕+":{"desc":"敵全体に22ダメージ。HP6回復。","cost":2,"tune":{"all":22,"heal":6,"cost":2},"actions":[["all",22],["heal",6]],"exile":false},
  "blood_大地穿ち":{"desc":"自傷6。筋力+3、20ダメージ。","cost":2,"tune":{"self":6,"str":3,"hit":20,"cost":2},"actions":[["self",6],["str",3],["hit",20]]},
  "blood_大地穿ち+":{"desc":"自傷6。筋力+5、25ダメージ。","cost":2,"tune":{"self":6,"str":5,"hit":25,"cost":2},"actions":[["self",6],["str",5],["hit",25]]},
  "blood_茨の王城":{"desc":"獣化。18ブロック。筋力＋4。7点回復。廃棄。","cost":2,"tune":{"transform":1,"block":18,"str":4,"heal":7,"cost":2},"actions":[["transform",1],["block",18],["str",4],["heal",7]]},
  "blood_茨の王城+":{"desc":"獣化。22ブロック。筋力＋5。10点回復。廃棄。","cost":2,"tune":{"transform":1,"block":22,"str":5,"heal":10,"cost":2},"actions":[["transform",1],["block",22],["str",5],["heal",10]]},
  "blood_血界開放":{"desc":"カードを3枚ドローし、エネルギー+3。毎ターン自身に傷3を付与。","cost":0,"tune":{"draw":3,"energy":3,"cost":0},"actions":[["draw",3],["energy",3]],"type":"パワー","exile":false,"targetMode":"self","target":false},
  "blood_血界開放+":{"desc":"カードを5枚ドローし、エネルギー+3。毎ターン自身に傷3を付与。","cost":0,"tune":{"draw":5,"energy":3,"cost":0},"actions":[["draw",5],["energy",3]],"type":"パワー","exile":false,"targetMode":"self","target":false},
  "blood_獣王乱舞":{"desc":"自傷6。5ダメージを6回。","cost":2,"tune":{"self":6,"frenzy":6,"cost":2},"actions":[["self",6],["frenzy",6]],"exile":false},
  "blood_獣王乱舞+":{"desc":"自傷6。5ダメージを8回。","cost":2,"tune":{"self":6,"frenzy":8,"cost":2},"actions":[["self",6],["frenzy",8]],"exile":false},
  "ice_氷晶採取":{"desc":"氷弾を1枚作成。1枚引く。4ブロック。","cost":0,"tune":{"iceMake":1,"draw":1,"cost":0,"block":4},"actions":[["iceMake",1],["draw",1],["block",4]],"exile":false},
  "ice_氷晶採取+":{"desc":"氷槍を1枚作成。1枚引く。4ブロック。","cost":0,"tune":{"iceMake":2,"draw":1,"cost":0,"block":4},"actions":[["iceMake",2],["draw",1],["block",4]],"exile":false},
  "ice_秒針":{"desc":"5ダメージ。凍結2。2枚引く。廃棄。","cost":0,"tune":{"cost":0,"hit":5,"freeze":2,"draw":2},"actions":[["hit",5],["freeze",2],["draw",2]],"target":true,"timeStop":false},
  "ice_秒針+":{"desc":"8ダメージ。凍結4。2枚引く。廃棄。","cost":0,"tune":{"cost":0,"hit":8,"freeze":4,"draw":2},"actions":[["hit",8],["freeze",4],["draw",2]],"target":true,"timeStop":false},
  "ice_底冷え":{"desc":"凍結5。1枚引く。","cost":1,"tune":{"freeze":5,"draw":1,"cost":1},"actions":[["freeze",5],["draw",1]]},
  "ice_底冷え+":{"desc":"凍結5。2枚引く。","cost":1,"tune":{"freeze":5,"draw":2,"cost":1},"actions":[["freeze",5],["draw",2]]},
  "ice_寒波":{"desc":"敵全体に凍結5、弱体2、脱力2。","cost":1,"tune":{"cost":1,"freezeAll":5,"weakAll":2,"lowerAll":2},"actions":[["freezeAll",5],["weakAll",2],["lowerAll",2]],"timeStop":false},
  "ice_寒波+":{"desc":"敵全体に凍結5、弱体2、脱力2。","cost":0,"tune":{"cost":0,"freezeAll":5,"weakAll":2,"lowerAll":2},"actions":[["freezeAll",5],["weakAll",2],["lowerAll",2]],"timeStop":false},
  "ice_霜柱":{"desc":"6＋対象の凍結分ダメージ。","cost":1,"tune":{"cost":1,"frostHit":6},"actions":[["frostHit",6]],"timeStop":false},
  "ice_霜柱+":{"desc":"8＋対象の凍結分ダメージ。","cost":0,"tune":{"cost":0,"frostHit":8},"actions":[["frostHit",8]],"timeStop":false},
  "ice_凍土形成":{"desc":"凍結5。2枚引く。","cost":1,"tune":{"cost":1,"freeze":5,"draw":2},"actions":[["freeze",5],["draw",2]],"timeStop":false},
  "ice_凍土形成+":{"desc":"凍結5。3枚引く。","cost":0,"tune":{"cost":0,"freeze":5,"draw":3},"actions":[["freeze",5],["draw",3]],"timeStop":false},
  "ice_白夜":{"desc":"氷弾を3枚保留。2枚引く。廃棄。","cost":1,"tune":{"shard":3,"draw":2,"cost":1},"actions":[["shard",3],["draw",2]]},
  "ice_白夜+":{"desc":"氷弾を3枚保留。2枚引く。","cost":1,"tune":{"shard":3,"draw":2,"cost":1},"actions":[["shard",3],["draw",2]],"exile":false},
  "ice_氷牢":{"desc":"14ブロック。敵全体に凍結3。","cost":2,"tune":{"block":14,"freezeAll":3,"cost":2},"actions":[["block",14],["freezeAll",3]]},
  "ice_氷牢+":{"desc":"17ブロック。敵全体に凍結5。","cost":2,"tune":{"block":17,"freezeAll":5,"cost":2},"actions":[["block",17],["freezeAll",5]]},
  "ice_加速結晶":{"desc":"保留中の氷弾が2段階成長。氷槍を1枚保留。1枚引く。7ブロック。","cost":1,"tune":{"cost":1,"grow":2,"iceMake":2,"draw":1,"block":7},"actions":[["grow",2],["iceMake",2],["draw",1],["block",7]],"timeStop":false},
  "ice_加速結晶+":{"desc":"保留中の氷弾が3段階成長。氷塊を1枚保留。1枚引く。7ブロック。","cost":1,"tune":{"cost":1,"grow":3,"iceMake":3,"draw":1,"block":7},"actions":[["grow",3],["iceMake",3],["draw",1],["block",7]],"timeStop":false},
  "ice_蒼月の槍":{"desc":"氷槍を2枚保留。2枚引く。時間加速3→0。","cost":3,"tune":{"spear":2,"draw":2,"cost":3,"stopCost":0},"actions":[["spear",2],["draw",2]],"bonusBlock":null,"timeStop":true},
  "ice_蒼月の槍+":{"desc":"氷槍を3枚保留。3枚引く。時間加速3→0。","cost":3,"tune":{"spear":3,"draw":3,"cost":3,"stopCost":0},"actions":[["spear",3],["draw",3]],"bonusBlock":null,"timeStop":true},
  "ice_時間断裂":{"desc":"敵全体に12ダメージ。2枚引く。以後、元々のコストが3のカードを使うたびに1枚引く。時間加速3→0。","cost":3,"tune":{"cost":3,"all":12,"draw":2,"timeDraw":1,"stopCost":0},"actions":[["all",12],["draw",2],["timeDraw",1]],"type":"パワー","targetMode":"self","target":false},
  "ice_時間断裂+":{"desc":"敵全体に16ダメージ。2枚引く。以後、元々のコストが3のカードを使うたびに2枚引く。時間加速3→0。","cost":3,"tune":{"cost":3,"all":16,"draw":2,"timeDraw":2,"stopCost":0},"actions":[["all",16],["draw",2],["timeDraw",2]],"type":"パワー","targetMode":"self","target":false},
  "ice_氷河落とし":{"desc":"15＋保留枚数×5ダメージ。時間加速3→0。","cost":3,"tune":{"heldSmash":15,"cost":3,"stopCost":0},"actions":[["heldSmash",15]],"timeStop":true},
  "ice_氷河落とし+":{"desc":"15＋保留枚数×7ダメージ。時間加速3→0。","cost":3,"tune":{"heldSmash":15,"cost":3,"stopCost":0},"actions":[["heldSmash",15]],"timeStop":true},
  "ice_零時の鐘":{"desc":"手札のカードを全て0コストにする。廃棄。","cost":3,"tune":{"freeHand":1,"cost":3},"actions":[["freeHand",1]]},
  "ice_零時の鐘+":{"desc":"手札のカードを全て0コストにする。","cost":3,"tune":{"freeHand":1,"cost":3},"actions":[["freeHand",1]],"exile":false},
  "ice_永久凍土":{"desc":"敵全体に凍結10。18ブロック。","cost":2,"tune":{"freezeAll":10,"block":18,"cost":2},"actions":[["freezeAll",10],["block",18]],"exile":false},
  "ice_永久凍土+":{"desc":"敵全体に凍結10。22ブロック。","cost":2,"tune":{"freezeAll":10,"block":22,"cost":2},"actions":[["freezeAll",10],["block",22]],"exile":false},
  "ice_氷竜咆哮":{"desc":"敵全体に30ダメージ。凍結10。","cost":2,"tune":{"all":30,"freezeAll":10,"cost":2},"actions":[["all",30],["freezeAll",10]]},
  "ice_氷竜咆哮+":{"desc":"敵全体に40ダメージ。凍結10。","cost":2,"tune":{"all":40,"freezeAll":10,"cost":2},"actions":[["all",40],["freezeAll",10]]},
  "ice_永劫回帰":{"desc":"手札と捨て札をすべて山札に戻し、シャッフルして5枚引く。時間加速3→0。","cost":3,"tune":{"shuffleDraw":5,"cost":3,"stopCost":0},"actions":[["shuffleDraw",5]],"exile":false,"timeStop":true},
  "ice_永劫回帰+":{"desc":"手札と捨て札をすべて山札に戻し、シャッフルして7枚引く。時間加速3→0。","cost":3,"tune":{"shuffleDraw":7,"cost":3,"stopCost":0},"actions":[["shuffleDraw",7]],"exile":false,"timeStop":true},
  "ice_時間跳躍":{"desc":"2枚引く。引いたカードは時間加速X→0を持つ。廃棄。","cost":1,"tune":{"jump":2,"cost":1},"actions":[["jump",2]]},
  "ice_時間跳躍+":{"desc":"3枚引く。引いたカードは時間加速X→0を持つ。廃棄。","cost":1,"tune":{"jump":3,"cost":1},"actions":[["jump",3]]},
  "ice_氷蝶乱舞":{"desc":"保留中の氷弾が最大成長。敵全体に凍結5。廃棄。","cost":2,"tune":{"grow":4,"freezeAll":5,"cost":2},"actions":[["grow",4],["freezeAll",5]]},
  "ice_氷蝶乱舞+":{"desc":"保留中の氷弾が最大成長。敵全体に凍結10。廃棄。","cost":2,"tune":{"grow":4,"freezeAll":10,"cost":2},"actions":[["grow",4],["freezeAll",10]]},
  "eye_神速抜刀":{"desc":"陽＋1後、抜刀。10ダメージ。陽3以上で25。","cost":1,"tune":{"yang":1,"quick":10,"cost":1},"actions":[["yang",1],["quick",10]],"exile":false},
  "eye_神速抜刀+":{"desc":"陽＋2後、抜刀。13ダメージ。陽3以上で30。","cost":1,"tune":{"yang":2,"quick":13,"cost":1},"actions":[["yang",2],["quick",13]],"exile":false},
  "eye_燕返し":{"desc":"13ブロック。陰＋5。次の被攻撃時に抜刀反撃。","cost":1,"tune":{"block":13,"yin":5,"counter":1,"cost":1},"actions":[["block",13],["yin",5],["counter",1]],"exile":false},
  "eye_燕返し+":{"desc":"16ブロック。陰＋6。次の被攻撃時に抜刀反撃。","cost":1,"tune":{"block":16,"yin":6,"counter":1,"cost":1},"actions":[["block",16],["yin",6],["counter",1]],"exile":false},
  "eye_秘孔":{"desc":"弱体1。脱力1。切断数＋2。","cost":0,"tune":{"weak":1,"down":1,"cuts":2,"cost":0},"actions":[["weak",1],["down",1],["cuts",2]]},
  "eye_秘孔+":{"desc":"弱体2。脱力2。切断数＋3。","cost":0,"tune":{"weak":2,"down":2,"cuts":3,"cost":0},"actions":[["weak",2],["down",2],["cuts",3]]},
  "eye_双月":{"desc":"このターン刀と居合の各ヒットで4ブロック。","cost":1,"tune":{"dance":4,"cost":1},"actions":[["dance",4]]},
  "eye_双月+":{"desc":"このターン刀と居合の各ヒットで6ブロック。","cost":1,"tune":{"dance":6,"cost":1},"actions":[["dance",6]]},
  "eye_霧隠れ":{"desc":"3ブロック。敵全体に自由死線＋1。","cost":0,"tune":{"block":3,"exposeAll":1,"cost":0},"actions":[["block",3],["exposeAll",1]]},
  "eye_霧隠れ+":{"desc":"5ブロック。敵全体に自由死線＋1。","cost":0,"tune":{"block":5,"exposeAll":1,"cost":0},"actions":[["block",5],["exposeAll",1]]},
  "eye_白虎連牙":{"desc":"5ダメージを4回。","cost":2,"tune":{"tiger":5,"cost":2},"actions":[["tiger",5]]},
  "eye_白虎連牙+":{"desc":"5ダメージを5回。","cost":2,"tune":{"tiger":5,"cost":2},"actions":[["tiger",5]]},
  "eye_剣聖の境地":{"desc":"死線を切断するたび、陰と陽＋1。","cost":2,"tune":{"cutBalance":1,"cost":2},"actions":[["cutBalance",1]]},
  "eye_剣聖の境地+":{"desc":"死線を切断するたび、陰と陽＋1。","cost":1,"tune":{"cutBalance":1,"cost":1},"actions":[["cutBalance",1]]},
  "eye_天眼開放":{"desc":"10ダメージ。属性を問わず死線2本を切断。1枚引く。","cost":1,"tune":{"eyes":2,"draw":1,"cost":1},"actions":[["eyes",2],["draw",1]],"type":"攻撃","exile":false,"targetMode":"single","target":true,"attribute":"刀"},
  "eye_天眼開放+":{"desc":"13ダメージ。属性を問わず死線3本を切断。1枚引く。","cost":1,"tune":{"eyes":3,"draw":1,"cost":1},"actions":[["eyes",3],["draw",1]],"type":"攻撃","exile":false,"targetMode":"single","target":true,"attribute":"刀"},
  "eye_朧月夜":{"desc":"10ダメージ。全員の予告の死線を復元。","cost":1,"tune":{"blade":10,"restoreAll":1,"cost":1},"actions":[["blade",10],["restoreAll",1]],"targetMode":"single","target":true},
  "eye_朧月夜+":{"desc":"10ダメージ。全員の予告の死線を復元。","cost":0,"tune":{"blade":10,"restoreAll":1,"cost":0},"actions":[["blade",10],["restoreAll",1]],"targetMode":"single","target":true},
  "eye_百花繚乱":{"desc":"属性を問わず死線を切断。敵全体に4ダメージを3回。12ブロック。","cost":2,"tune":{"petals":4,"block":12,"cost":2},"actions":[["petals",4],["block",12]],"exile":false,"targetMode":"area","target":false},
  "eye_百花繚乱+":{"desc":"属性を問わず死線を切断。敵全体に4ダメージを4回。16ブロック。","cost":2,"tune":{"petals":4,"block":16,"cost":2},"actions":[["petals",4],["block",16]],"exile":false,"targetMode":"area","target":false},
  "eye_落葉帰根":{"desc":"陰＋3。10ブロック。次の被攻撃時に大居合。","cost":2,"tune":{"yin":3,"block":10,"void":1,"cost":2},"actions":[["yin",3],["block",10],["void",1]],"exile":false},
  "eye_落葉帰根+":{"desc":"陰＋4。13ブロック。次の被攻撃時に大居合。","cost":2,"tune":{"yin":4,"block":13,"void":1,"cost":2},"actions":[["yin",4],["block",13],["void",1]],"exile":false},
  "eye_玄武陣":{"desc":"陰5以上。25ブロック。次のターン12ブロック。","cost":1,"tune":{"needYin":5,"block":25,"nextShield":12,"cost":1},"actions":[["needYin",5],["block",25],["nextShield",12]]},
  "eye_玄武陣+":{"desc":"陰5以上。30ブロック。次のターン15ブロック。","cost":1,"tune":{"needYin":5,"block":30,"nextShield":15,"cost":1},"actions":[["needYin",5],["block",30],["nextShield",15]]},
  "eye_陰陽転換":{"desc":"陰と陽を入れ替える。1枚引く。廃棄。","cost":0,"tune":{"swap":1,"draw":1,"cost":0},"actions":[["swap",1],["draw",1]]},
  "eye_陰陽転換+":{"desc":"陰と陽を入れ替える。1枚引く。","cost":0,"tune":{"swap":1,"draw":1,"cost":0},"actions":[["swap",1],["draw",1]],"exile":false},
  "chain_無限鎖界":{"desc":"毎ターン開始時、速射鎖槍を2枚生成。","cost":2,"tune":{"autoLance":2,"cost":2},"actions":[["autoLance",2]]},
  "chain_無限鎖界+":{"desc":"毎ターン開始時、速射鎖槍を4枚生成。","cost":2,"tune":{"autoLance":4,"cost":2},"actions":[["autoLance",4]]},
  "chain_鎖槍豪雨":{"desc":"敵全体に威力8の鎖槍を連射の2倍発射。","cost":1,"tune":{"lanceAll":8,"volleyScale":2,"cost":1},"actions":[["lanceAll",8],["volleyScale",2]],"exile":false},
  "chain_鎖槍豪雨+":{"desc":"敵全体に威力11の鎖槍を連射の2倍発射。","cost":1,"tune":{"lanceAll":11,"volleyScale":2,"cost":1},"actions":[["lanceAll",11],["volleyScale",2]],"exile":false},
  "ice_時間逆行":{"desc":"4ブロック。手札1枚を山札の上に戻す。","cost":0,"tune":{"cost":0,"addFreezeAll":0,"block":4},"actions":[["block",4]]},
  "ice_時間逆行+":{"desc":"7ブロック。手札1枚を山札の上に戻す。","cost":0,"tune":{"cost":0,"block":7,"addFreezeAll":0},"actions":[["block",7]]},
  "ice_記憶の凍結":{"desc":"8ブロック。捨て札1枚を山札の上に戻す。敵全体に凍結2。","cost":1,"tune":{"cost":1,"block":8,"addFreezeAll":0,"freezeAll":2},"actions":[["block",8],["freezeAll",2]]},
  "ice_記憶の凍結+":{"desc":"11ブロック。捨て札1枚を山札の上に戻す。敵全体に凍結3。","cost":1,"tune":{"cost":1,"block":11,"addFreezeAll":0,"freezeAll":3},"actions":[["block",11],["freezeAll",3]]},
  "ice_氷晶再構築":{"desc":"捨て札1枚を山札の一番上に戻す。廃棄。","cost":0,"tune":{"cost":0},"actions":null},
  "ice_氷晶再構築+":{"desc":"捨て札1枚を山札の一番上に戻す。","cost":0,"tune":{"cost":0},"actions":null,"exile":false},
  "ice_絶対零時":{"desc":"捨て札を2枚まで山札の上に戻す。2枚引く。","cost":2,"tune":{"draw":2,"cost":2},"type":"スキル","actions":[["draw",2]],"returnFrom":null,"targetMode":"self","target":false,"pick":"topdeck"},
  "ice_絶対零時+":{"desc":"捨て札を3枚まで山札の上に戻す。3枚引く。","cost":2,"tune":{"draw":3,"cost":2},"type":"スキル","actions":[["draw",3]],"returnFrom":null,"targetMode":"self","target":false,"pick":"topdeck"},
  "ice_shatterDraw":{"desc":"保留中の氷弾を1枚破壊し、Lv分引く。","cost":0,"tune":{"breakIce":1,"cost":0},"actions":[["breakIce",1]],"exile":false},
  "ice_shatterDraw+":{"desc":"保留中の氷弾を1枚破壊し、Lv+1分引く。","cost":0,"tune":{"breakIce":1,"cost":0},"actions":[["breakIce",1]],"exile":false},
  "sunStrike":{"desc":"敵1体に30ダメージを2回。陽を0にする。保留・消滅。","cost":0,"tune":{"sunStrike":30,"cost":0,"hits":2},"actions":[["sunStrike",30]],"exile":false},
  "eclipse":{"desc":"敵全体に40ダメージを2回。30ブロック。陰と陽を0にする。保留・消滅。","cost":0,"tune":{"eclipse":40,"block":30,"cost":0,"hits":2},"actions":[["eclipse",40],["block",30]],"exile":false},
  "alS25":{"desc":"侵蝕率＋30%。このターン侵蝕率の上限99%。2枚引く。廃棄。","cost":0,"tune":{"cost":0}},
  "alS25+":{"desc":"侵蝕率＋30%。このターン侵蝕率の上限99%。3枚引く。廃棄。","cost":0,"tune":{"cost":0}},
  "alS26":{"desc":"ブロック10。手札にない灰燼の数だけ3ブロック追加。","cost":0,"tune":{"cost":0}},
  "alS26+":{"desc":"ブロック12。手札にない灰燼の数だけ4ブロック追加。","cost":0,"tune":{"cost":0}},
  "alS28":{"desc":"山札・捨て札・廃棄札の極光剣を手札へ。このターンそのコスト−1。","cost":1,"tune":{"cost":1},"exile":false},
  "alS28+":{"desc":"山札・捨て札・廃棄札の極光剣を手札へ。このターンそのコスト−2。","cost":1,"tune":{"cost":1},"exile":false},
  "alS36":{"desc":"手札を好きな枚数廃棄。1枚につき敵全体7ダメージ。自身を廃棄。","cost":0,"tune":{"cost":0}},
  "alS36+":{"desc":"手札を好きな枚数廃棄。1枚につき敵全体9ダメージ。自身を廃棄。","cost":0,"tune":{"cost":0}},
  "alS39":{"desc":"毎ターン最初の炎技を追加で1回発動。重ねると対象枚数＋1。即時有効。","cost":2,"tune":{"cost":2}},
  "alS39+":{"desc":"毎ターン最初の炎技を追加で2回発動。重ねると対象枚数＋1。即時有効。","cost":2,"tune":{"cost":2}},
  "kn13":{"desc":"5ダメージ。掛け合いで1枚引く。","cost":0,"tune":{"cost":0},"exile":false},
  "kn13+":{"desc":"7ダメージ。掛け合いで2枚引く。","cost":0,"tune":{"cost":0},"exile":false},
  "kn15":{"desc":"敵全体に音紋1付与し6ダメージ。","cost":1,"tune":{"cost":1}},
  "kn15+":{"desc":"敵全体に音紋2付与し9ダメージ。","cost":1,"tune":{"cost":1}},
  "kn19":{"desc":"2枚引き、手札1枚を捨てる。共鳴を1増やす。","cost":1,"tune":{"cost":1},"exile":false},
  "kn19+":{"desc":"3枚引き、手札1枚を捨てる。共鳴を2増やす。","cost":1,"tune":{"cost":1},"exile":false},
  "kn21":{"desc":"捨て札からシオン専用カードを1枚選んで手札に戻す。","cost":1,"tune":{"cost":1},"exile":false},
  "kn21+":{"desc":"捨て札からシオン専用カードを1枚選んで手札に戻す。","cost":0,"tune":{"cost":0},"exile":false},
  "kn26":{"desc":"捨て札から奏専用カードを1枚選んで手札に戻す。","cost":1,"tune":{"cost":1},"exile":false},
  "kn26+":{"desc":"捨て札から奏専用カードを1枚選んで手札に戻す。","cost":0,"tune":{"cost":0},"exile":false},
  "kn30":{"desc":"奏なら5ブロック、シオンなら6ダメージ。独奏ならエネルギー1を得る。","cost":1,"tune":{"cost":1},"exile":false},
  "kn30+":{"desc":"奏なら8ブロック、シオンなら9ダメージ。独奏ならエネルギー2を得る。","cost":1,"tune":{"cost":1},"exile":false},
  "kn33":{"desc":"1枚引く。掛け合いが待機中ならさらに1枚引く。","cost":0,"tune":{"cost":0},"exile":false},
  "kn33+":{"desc":"2枚引く。掛け合いが待機中ならさらに2枚引く。","cost":0,"tune":{"cost":0},"exile":false},
  "kn38":{"desc":"敵1体に5ダメージを4回与える。独奏なら8回になる。","cost":1,"tune":{"cost":1}},
  "kn38+":{"desc":"敵1体に8ダメージを4回与える。独奏なら8回になる。","cost":1,"tune":{"cost":1}},
  "kn39":{"desc":"毎ターン最初の独奏で1枚引き、エネルギー1を得る。","cost":1,"tune":{"cost":1}},
  "kn39+":{"desc":"毎ターン最初の独奏で2枚引き、エネルギー2を得る。","cost":1,"tune":{"cost":1}},
  "kn40":{"desc":"全敵に16ダメージを与え、音紋を2付与し、全敵の音紋を起爆する。生き残った敵には起爆した印の半分を端数切り上げで付け直す。","cost":2,"tune":{"cost":2}},
  "kn40+":{"desc":"全敵に20ダメージを与え、音紋を4付与し、全敵の音紋を起爆する。生き残った敵には起爆した印の半分を端数切り上げで付け直す。","cost":2,"tune":{"cost":2}},
  "kn43":{"desc":"合体技の発動後、共鳴を消費した直後に共鳴を3得る。毎ターン1回まで。","cost":1,"tune":{"cost":1}},
  "kn43+":{"desc":"合体技の発動後、共鳴を消費した直後に共鳴を5得る。毎ターン1回まで。","cost":1,"tune":{"cost":1}},
  "kn44":{"desc":"待機中の掛け合いがあれば、その追加効果を今すぐ1回だけ適用し、待機状態を維持する。カードを2枚引く。廃棄。","cost":0,"tune":{"cost":0}},
  "kn44+":{"desc":"待機中の掛け合いがあれば、その追加効果を今すぐ1回だけ適用し、待機状態を維持する。カードを3枚引く。廃棄。","cost":0,"tune":{"cost":0}},
  "kn50":{"desc":"8ブロック。独奏で獲得後の追奏を2倍にする。","cost":1,"tune":{"cost":1},"exile":false},
  "kn50+":{"desc":"11ブロック。独奏で獲得後の追奏を2倍にする。","cost":1,"tune":{"cost":1},"exile":false},
  "kn51":{"desc":"追奏2を得る。手札1枚を保留。","cost":0,"tune":{"cost":0},"exile":false},
  "kn51+":{"desc":"追奏4を得る。手札1枚を保留。","cost":0,"tune":{"cost":0},"exile":false},
  "kn52":{"desc":"追奏1ごとの威力＋1。独奏で追加の追奏1を得る。","cost":1,"tune":{"cost":1}},
  "kn52+":{"desc":"追奏1ごとの威力＋2。独奏で追加の追奏1を得る。","cost":1,"tune":{"cost":1}},
  "chain_鎖の繭":{"tune":{"cost":1,"block":13,"bind":4,"draw":2},"actions":[["block",13],["bind",4],["draw",2]],"desc":"13ブロック。拘束4。2枚引く"},
  "chain_鎖の繭+":{"tune":{"cost":1,"block":13,"bind":4,"draw":3},"actions":[["block",13],["bind",4],["draw",3]],"desc":"13ブロック。拘束4。3枚引く"},
  "chain_波動返し":{"cost":1,"tune":{"cost":1,"block":24,"lancePower":12},"actions":[["block",24],["lancePower",12]],"desc":"24ブロック。威力12の鎖槍"},
  "chain_波動返し+":{"cost":1,"tune":{"cost":1,"block":30,"lancePower":15},"actions":[["block",30],["lancePower",15]],"desc":"30ブロック。威力15の鎖槍"},
  "chain_連鎖起動":{"tune":{"cost":1,"charge":2,"lancePower":14,"draw":2},"actions":[["charge",2],["lancePower",14],["draw",2]],"desc":"連射＋2。威力14の鎖槍。2枚引く"},
  "chain_連鎖起動+":{"tune":{"cost":1,"charge":2,"lancePower":18,"draw":2},"actions":[["charge",2],["lancePower",18],["draw",2]],"desc":"連射＋2。威力18の鎖槍。2枚引く"},
  "reverse":{"actions":[["lancePower",5]],"tune":{"cost":0,"lancePower":5},"desc":"威力5の鎖槍"},
  "reverse+":{"actions":[["lancePower",7]],"tune":{"cost":0,"lancePower":7},"desc":"威力7の鎖槍"},
  "power":{"tune":{"cost":1,"power":18,"bound":4},"desc":"戦闘中、投擲威力＋18。拘束中の敵に投擲＋4。"},
  "power+":{"tune":{"cost":1,"power":22,"bound":4},"actions":[["power",22]],"desc":"戦闘中、投擲威力＋22。拘束中の敵に投擲＋4。"},
  "repel":{"tune":{"cost":1,"lancePower":10,"draw":1},"actions":[["lancePower",10],["draw",1]],"desc":"威力10の鎖槍。1枚引く"},
  "repel+":{"tune":{"cost":1,"lancePower":13,"draw":1},"actions":[["lancePower",13],["draw",1]],"desc":"威力13の鎖槍。1枚引く"},
  "chain_過剰出力":{"tune":{"cost":0,"power":4,"draw":1},"actions":[["power",4],["draw",1]],"desc":"投擲威力＋4。1枚引く"},
  "chain_過剰出力+":{"tune":{"cost":0,"power":5,"draw":1},"actions":[["power",5],["draw",1]],"desc":"投擲威力＋5。1枚引く"},
  "chain_散弾念波":{"tune":{"cost":1,"all":13,"lowerAll":2},"actions":[["all",13],["lowerAll",2]],"desc":"全体に13ダメージ、脱力2。"},
  "chain_散弾念波+":{"tune":{"cost":1,"all":16,"lowerAll":2},"actions":[["all",16],["lowerAll",2]],"desc":"全体に16ダメージ、脱力2。"},
  "blood_獣血解放":{"actions":[["self",3],["transform",1],["draw",1],["block",6]],"tune":{"cost":0,"self":3,"draw":1,"block":6},"desc":"自傷3。獣化。1枚引く。6ブロック。"},
  "blood_獣血解放+":{"actions":[["self",3],["transform",1],["draw",2],["block",6]],"tune":{"cost":0,"self":3,"draw":2,"block":6},"desc":"自傷3。獣化。2枚引く。6ブロック。"},
  "ice_極低温":{"actions":[["emptyShard",1],["grow",3],["block",12]],"tune":{"cost":1,"emptyShard":1,"grow":3,"block":12,"addFreezeAll":0},"desc":"保留が空なら氷弾を1枚作成。保留中の氷弾が3段階成長。12ブロック。"},
  "ice_極低温+":{"actions":[["emptyShard",1],["grow",4],["block",14]],"tune":{"cost":1,"emptyShard":1,"grow":4,"block":14,"addFreezeAll":0},"desc":"保留が空なら氷弾を1枚作成。保留中の氷弾が4段階成長。14ブロック。"},
  "ice_早送り":{"actions":[["grow",1],["draw",3],["energy",1]],"tune":{"cost":0,"grow":1,"draw":3,"addFreezeAll":0,"energy":1},"desc":"保留中の氷弾が1段階成長。3枚引く。エネルギー＋1。"},
  "ice_早送り+":{"actions":[["grow",2],["draw",3],["energy",1]],"tune":{"cost":0,"grow":2,"draw":3,"addFreezeAll":0,"energy":1},"desc":"保留中の氷弾が2段階成長。3枚引く。エネルギー＋1。"},
  "eye_残心":{"actions":[["block",9],["draw",1]],"tune":{"cost":0,"block":9,"draw":1,"addYin":0,"addYang":0},"desc":"9ブロック。1枚引く"},
  "eye_残心+":{"actions":[["block",11],["draw",1]],"tune":{"cost":0,"block":11,"draw":1,"addYin":0,"addYang":0},"desc":"11ブロック。1枚引く"},
  "eye_流転":{"actions":[["balance",5],["draw",2],["block",9]],"tune":{"cost":1,"balance":5,"draw":2,"addYin":0,"addYang":0,"block":9},"desc":"少ない構え＋5（同値は陰）。2枚引く。9ブロック。"},
  "eye_流転+":{"actions":[["balance",5],["draw",3],["block",9]],"tune":{"cost":1,"balance":5,"draw":3,"addYin":0,"addYang":0,"block":9},"desc":"少ない構え＋5（同値は陰）。3枚引く。9ブロック。"},
  "eye_日輪の盾":{"actions":[["needYang",2],["block",20],["yin",4]],"tune":{"cost":1,"needYang":2,"block":20,"yin":4,"addYang":0},"desc":"陽2以上。20ブロック。陰＋4"},
  "eye_日輪の盾+":{"actions":[["needYang",2],["block",24],["yin",4]],"tune":{"cost":1,"needYang":2,"block":24,"yin":4,"addYang":0},"desc":"陽2以上。24ブロック。陰＋4"},
  "eye_暁天":{"actions":[["yang",5],["draw",2]],"tune":{"cost":0,"yang":5,"draw":2,"addYin":0},"desc":"陽＋5。2枚引く"},
  "eye_暁天+":{"actions":[["yang",6],["draw",3]],"tune":{"cost":0,"yang":6,"draw":3,"addYin":0},"desc":"陽＋6。3枚引く"},
  "eye_月影の守り":{"actions":[["needYin",2],["block",13]],"tune":{"cost":0,"needYin":2,"block":13,"addYin":0,"addYang":0},"desc":"陰2以上。13ブロック。"},
  "eye_月影の守り+":{"actions":[["needYin",2],["block",16]],"tune":{"cost":0,"needYin":2,"block":16,"addYin":0,"addYang":0},"desc":"陰2以上。16ブロック。"},
  "eye_陽炎":{"actions":[["needYang",1],["block",11]],"tune":{"cost":0,"needYang":1,"block":11,"addYin":0,"addYang":0},"desc":"陽1以上。11ブロック。"},
  "eye_陽炎+":{"actions":[["needYang",1],["block",13]],"tune":{"cost":0,"needYang":1,"block":13,"addYin":0,"addYang":0},"desc":"陽1以上。13ブロック。"},
  "eye_日輪斬":{"actions":[["needYang",2],["blade",18]],"tune":{"cost":0,"needYang":2,"blade":18,"addYin":0,"addYang":0},"desc":"陽2以上。18ダメージ。"},
  "eye_日輪斬+":{"actions":[["needYang",2],["blade",22]],"tune":{"cost":0,"needYang":2,"blade":22,"addYin":0,"addYang":0},"desc":"陽2以上。22ダメージ。"},
  "ETERNITY":{"desc":"エセリアル。次の自分のターンから戦闘終了まで、カード効果で引いたカードはそのターン中、すべて0コストになる。","cost":3,"tune":{}},
  "ETERNITY+":{"desc":"次の自分のターンから戦闘終了まで、カード効果で引いたカードはそのターン中、すべて0コストになる。","cost":3,"tune":{}}
 };
 for(const [id,patch] of Object.entries(updates)){
   for(const [key,value] of Object.entries(patch)){
     if(value===null)delete cards[id][key];
     else cards[id][key]=value;
   }
 }
 const additions=[
  {"id":"def_緊急遮蔽","name":"緊急遮蔽","cost":0,"owner":"chain","rarity":"common","type":"スキル","target":false,"targetMode":"self","exile":false,"tune":{"cost":0},"def":true,"upgrade":"def_緊急遮蔽+","desc":"6ブロック。目眩を1枚捨て札に加える。","defArt":0,"art":0},
  {"id":"def_緊急遮蔽+","name":"緊急遮蔽＋","cost":0,"owner":"chain","rarity":"common","type":"スキル","target":false,"targetMode":"self","exile":false,"tune":{"cost":0},"def":true,"base":"def_緊急遮蔽","desc":"9ブロック。目眩を1枚捨て札に加える。","defArt":0,"art":0},
  {"id":"def_廃材障壁","name":"廃材障壁","cost":0,"owner":"chain","rarity":"common","type":"スキル","target":false,"targetMode":"self","exile":false,"tune":{"cost":0},"def":true,"upgrade":"def_廃材障壁+","pick":"scrap","desc":"手札のカードを1枚廃棄し、9ブロック。","defArt":1,"art":0},
  {"id":"def_廃材障壁+","name":"廃材障壁＋","cost":0,"owner":"chain","rarity":"common","type":"スキル","target":false,"targetMode":"self","exile":false,"tune":{"cost":0},"def":true,"base":"def_廃材障壁","pick":"scrap","desc":"手札のカードを1枚廃棄し、13ブロック。","defArt":1,"art":0},
  {"id":"def_拘束転用","name":"拘束転用","cost":1,"owner":"chain","rarity":"uncommon","type":"スキル","target":false,"targetMode":"self","exile":false,"tune":{"cost":1,"block":10},"def":true,"upgrade":"def_拘束転用+","desc":"10＋敵全体の拘束合計ブロック。","defArt":2,"art":0},
  {"id":"def_拘束転用+","name":"拘束転用＋","cost":1,"owner":"chain","rarity":"uncommon","type":"スキル","target":false,"targetMode":"self","exile":false,"tune":{"cost":1,"block":13},"def":true,"base":"def_拘束転用","desc":"13＋敵全体の拘束合計ブロック。","defArt":2,"art":0},
  {"id":"def_鎖槍結界","name":"鎖槍結界","cost":1,"owner":"chain","rarity":"uncommon","type":"スキル","target":false,"targetMode":"self","exile":false,"tune":{"cost":1,"block":14},"def":true,"upgrade":"def_鎖槍結界+","desc":"14＋連射数ブロック。","defArt":3,"art":0},
  {"id":"def_鎖槍結界+","name":"鎖槍結界＋","cost":1,"owner":"chain","rarity":"uncommon","type":"スキル","target":false,"targetMode":"self","exile":false,"tune":{"cost":1,"block":17},"def":true,"base":"def_鎖槍結界","desc":"17＋連射数ブロック。","defArt":3,"art":0},
  {"id":"def_痛覚遮断","name":"痛覚遮断","cost":0,"owner":"blood","rarity":"common","type":"スキル","target":false,"targetMode":"self","exile":false,"tune":{"cost":0},"def":true,"upgrade":"def_痛覚遮断+","desc":"4ブロック。このターンに自傷していれば追加5ブロック。","defArt":4,"art":0},
  {"id":"def_痛覚遮断+","name":"痛覚遮断＋","cost":0,"owner":"blood","rarity":"common","type":"スキル","target":false,"targetMode":"self","exile":false,"tune":{"cost":0},"def":true,"base":"def_痛覚遮断","desc":"6ブロック。このターンに自傷していれば追加7ブロック。","defArt":4,"art":0},
  {"id":"def_筋肉の鎧","name":"筋肉の鎧","cost":1,"owner":"blood","rarity":"common","type":"スキル","target":false,"targetMode":"self","exile":false,"tune":{"cost":1},"def":true,"upgrade":"def_筋肉の鎧+","desc":"7＋筋力分のブロック。","defArt":5,"art":0},
  {"id":"def_筋肉の鎧+","name":"筋肉の鎧＋","cost":1,"owner":"blood","rarity":"common","type":"スキル","target":false,"targetMode":"self","exile":false,"tune":{"cost":1},"def":true,"base":"def_筋肉の鎧","desc":"9＋筋力分のブロック。","defArt":5,"art":0},
  {"id":"def_獣の威圧","name":"獣の威圧","cost":0,"owner":"blood","rarity":"uncommon","type":"スキル","target":false,"targetMode":"self","exile":false,"tune":{"cost":0},"def":true,"upgrade":"def_獣の威圧+","desc":"9ブロック。獣化中なら敵全体に脱力2。","defArt":6,"art":0},
  {"id":"def_獣の威圧+","name":"獣の威圧＋","cost":0,"owner":"blood","rarity":"uncommon","type":"スキル","target":false,"targetMode":"self","exile":false,"tune":{"cost":0},"def":true,"base":"def_獣の威圧","desc":"12ブロック。獣化中なら敵全体に脱力3。","defArt":6,"art":0},
  {"id":"def_血肉再生","name":"血肉再生","cost":1,"owner":"blood","rarity":"uncommon","type":"パワー","target":false,"targetMode":"self","exile":false,"tune":{"cost":1},"def":true,"upgrade":"def_血肉再生+","desc":"毎ターン最初に自傷したとき、7ブロック。","defArt":7,"art":0},
  {"id":"def_血肉再生+","name":"血肉再生＋","cost":1,"owner":"blood","rarity":"uncommon","type":"パワー","target":false,"targetMode":"self","exile":false,"tune":{"cost":1},"def":true,"base":"def_血肉再生","desc":"毎ターン最初に自傷したとき、10ブロック。","defArt":7,"art":0},
  {"id":"def_静止する時間","name":"静止する時間","cost":1,"owner":"ice","rarity":"common","type":"スキル","target":false,"targetMode":"self","exile":false,"tune":{"cost":1},"def":true,"upgrade":"def_静止する時間+","desc":"8ブロック。自ターン終了時、山札の一番上にあれば自動プレイ。","defArt":8,"art":0},
  {"id":"def_静止する時間+","name":"静止する時間＋","cost":1,"owner":"ice","rarity":"common","type":"スキル","target":false,"targetMode":"self","exile":false,"tune":{"cost":1},"def":true,"base":"def_静止する時間","desc":"11ブロック。自ターン終了時、山札の一番上にあれば自動プレイ。","defArt":8,"art":0},
  {"id":"def_逆行障壁","name":"逆行障壁","cost":1,"owner":"ice","rarity":"common","type":"スキル","target":false,"targetMode":"self","exile":false,"tune":{"cost":1},"def":true,"upgrade":"def_逆行障壁+","returnFrom":"discard","desc":"7ブロック。捨て札1枚を山札の上に戻す。","defArt":9,"art":0},
  {"id":"def_逆行障壁+","name":"逆行障壁＋","cost":1,"owner":"ice","rarity":"common","type":"スキル","target":false,"targetMode":"self","exile":false,"tune":{"cost":1},"def":true,"base":"def_逆行障壁","returnFrom":"discard","desc":"9ブロック。捨て札1枚を山札の上に戻す。","defArt":9,"art":0},
  {"id":"def_氷河装甲","name":"氷河装甲","cost":0,"owner":"ice","rarity":"uncommon","type":"パワー","target":false,"targetMode":"self","exile":false,"tune":{"cost":0},"def":true,"upgrade":"def_氷河装甲+","desc":"凍結を付与した敵1体につき3ブロック。毎ターン4回まで。","defArt":10,"art":0},
  {"id":"def_氷河装甲+","name":"氷河装甲＋","cost":0,"owner":"ice","rarity":"uncommon","type":"パワー","target":false,"targetMode":"self","exile":false,"tune":{"cost":0},"def":true,"base":"def_氷河装甲","desc":"凍結を付与した敵1体につき4ブロック。毎ターン4回まで。","defArt":10,"art":0},
  {"id":"def_時の防壁","name":"時の防壁","cost":3,"owner":"ice","rarity":"uncommon","type":"スキル","target":false,"targetMode":"self","exile":false,"tune":{"cost":3,"stopCost":0},"def":true,"upgrade":"def_時の防壁+","timeStop":true,"desc":"20ブロック。2枚引く。時間加速3→0。","defArt":11,"art":0},
  {"id":"def_時の防壁+","name":"時の防壁＋","cost":3,"owner":"ice","rarity":"uncommon","type":"スキル","target":false,"targetMode":"self","exile":false,"tune":{"cost":3,"stopCost":0},"def":true,"base":"def_時の防壁","timeStop":true,"desc":"26ブロック。2枚引く。時間加速3→0。","defArt":11,"art":0},
  {"id":"def_朝霞","name":"朝霞","cost":1,"owner":"eye","rarity":"common","type":"スキル","target":false,"targetMode":"self","exile":false,"tune":{"cost":1},"def":true,"upgrade":"def_朝霞+","desc":"7ブロック。陽＋2。","defArt":12,"art":0},
  {"id":"def_朝霞+","name":"朝霞＋","cost":1,"owner":"eye","rarity":"common","type":"スキル","target":false,"targetMode":"self","exile":false,"tune":{"cost":1},"def":true,"base":"def_朝霞","desc":"10ブロック。陽＋2。","defArt":12,"art":0},
  {"id":"def_紙一重","name":"紙一重","cost":0,"owner":"eye","rarity":"common","type":"スキル","target":false,"targetMode":"self","exile":false,"tune":{"cost":0},"def":true,"upgrade":"def_紙一重+","desc":"4ブロック。このターンに死線を切断していれば追加6ブロック。","defArt":13,"art":0},
  {"id":"def_紙一重+","name":"紙一重＋","cost":0,"owner":"eye","rarity":"common","type":"スキル","target":false,"targetMode":"self","exile":false,"tune":{"cost":0},"def":true,"base":"def_紙一重","desc":"6ブロック。このターンに死線を切断していれば追加8ブロック。","defArt":13,"art":0},
  {"id":"def_不動の境地","name":"不動の境地","cost":0,"owner":"eye","rarity":"uncommon","type":"パワー","target":false,"targetMode":"self","exile":false,"tune":{"cost":0},"def":true,"upgrade":"def_不動の境地+","desc":"死線を切断するたびに4ブロック。毎ターン3回まで。","defArt":14,"art":0},
  {"id":"def_不動の境地+","name":"不動の境地＋","cost":0,"owner":"eye","rarity":"uncommon","type":"パワー","target":false,"targetMode":"self","exile":false,"tune":{"cost":0},"def":true,"base":"def_不動の境地","desc":"死線を切断するたびに6ブロック。毎ターン3回まで。","defArt":14,"art":0},
  {"id":"def_日月一体","name":"日月一体","cost":1,"owner":"eye","rarity":"uncommon","type":"スキル","target":false,"targetMode":"self","exile":false,"tune":{"cost":1},"def":true,"upgrade":"def_日月一体+","desc":"6＋（陰＋陽）×2ブロック。","defArt":15,"art":0},
  {"id":"def_日月一体+","name":"日月一体＋","cost":1,"owner":"eye","rarity":"uncommon","type":"スキル","target":false,"targetMode":"self","exile":false,"tune":{"cost":1},"def":true,"base":"def_日月一体","desc":"9＋（陰＋陽）×2ブロック。","defArt":15,"art":0},
  {"id":"def_熱殻","name":"熱殻","cost":1,"owner":"alcor","rarity":"common","type":"スキル","target":false,"targetMode":"self","exile":false,"tune":{"cost":1,"block":12},"def":true,"upgrade":"def_熱殻+","n":81,"desc":"12ブロック。侵蝕率10％ごとに追加1ブロック。","defArt":16,"art":0},
  {"id":"def_熱殻+","name":"熱殻＋","cost":1,"owner":"alcor","rarity":"common","type":"スキル","target":false,"targetMode":"self","exile":false,"tune":{"cost":1,"block":15},"def":true,"base":"def_熱殻","n":81,"desc":"15ブロック。侵蝕率10％ごとに追加1ブロック。","defArt":16,"art":0},
  {"id":"def_熱量変換","name":"熱量変換","cost":0,"owner":"alcor","rarity":"common","type":"スキル","target":false,"targetMode":"self","exile":false,"tune":{"cost":0},"def":true,"upgrade":"def_熱量変換+","n":82,"desc":"5ブロック。侵蝕率−10％。","defArt":17,"art":0},
  {"id":"def_熱量変換+","name":"熱量変換＋","cost":0,"owner":"alcor","rarity":"common","type":"スキル","target":false,"targetMode":"self","exile":false,"tune":{"cost":0},"def":true,"base":"def_熱量変換","n":82,"desc":"8ブロック。侵蝕率−10％。","defArt":17,"art":0},
  {"id":"def_臨界維持機構","name":"臨界維持機構","cost":1,"owner":"alcor","rarity":"uncommon","type":"パワー","target":false,"targetMode":"self","exile":false,"tune":{"cost":1},"def":true,"upgrade":"def_臨界維持機構+","n":83,"desc":"自ターン終了時、臨界なら9ブロック。","defArt":18,"art":0},
  {"id":"def_臨界維持機構+","name":"臨界維持機構＋","cost":1,"owner":"alcor","rarity":"uncommon","type":"パワー","target":false,"targetMode":"self","exile":false,"tune":{"cost":1},"def":true,"base":"def_臨界維持機構","n":83,"desc":"自ターン終了時、臨界なら13ブロック。","defArt":18,"art":0},
  {"id":"def_相転移障壁","name":"相転移障壁","cost":1,"owner":"alcor","rarity":"uncommon","type":"パワー","target":false,"targetMode":"self","exile":false,"tune":{"cost":1},"def":true,"upgrade":"def_相転移障壁+","n":84,"desc":"剣技と炎技が切り替わるたびに22ブロック。","defArt":19,"art":0},
  {"id":"def_相転移障壁+","name":"相転移障壁＋","cost":1,"owner":"alcor","rarity":"uncommon","type":"パワー","target":false,"targetMode":"self","exile":false,"tune":{"cost":1},"def":true,"base":"def_相転移障壁","n":84,"desc":"剣技と炎技が切り替わるたびに28ブロック。","defArt":19,"art":0},
  {"id":"dizzy","name":"目眩","type":"状態異常","ailment":true,"unusable":true,"ethereal":true,"cost":0,"tune":{},"targetMode":"self","desc":"使用不可。エセリアル。ターン終了時に手札にあれば廃棄。"}
 ];
 for(const card of additions)cards[card.id]=card;
 for(const id of ["ice_時間逆行","ice_記憶の凍結","def_緊急遮蔽","def_廃材障壁","def_拘束転用","def_鎖槍結界","def_痛覚遮断","def_筋肉の鎧","def_獣の威圧","def_血肉再生","def_静止する時間","def_逆行障壁","def_氷河装甲","def_時の防壁","def_朝霞","def_紙一重","def_不動の境地","def_日月一体","def_熱殻","def_熱量変換","def_臨界維持機構","def_相転移障壁"]){
   const {owner,rarity}=cards[id],hero=heroes[owner];
   for(const group of [hero.tiers[rarity],hero.pool])if(!group.includes(id))group.push(id);
 }
};

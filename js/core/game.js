'use strict';
const cityKit=typeof module!=='undefined'?require('./first-city.js'):firstCity;
const cards = {};
Object.setPrototypeOf(cards,new Proxy(Object.prototype,{get(obj,key){
  if(typeof key==='string'&&key.startsWith('kgUsed:'))return kogaKit.spentCard(key);
  if(typeof key==='string'&&key.includes('~'))return cityKit.resolve(cards,key);
  return obj[key];
}}));
function card(id,name,cost,art,desc,target=false,exile=false){
  const type=target||['big','quake','jail'].includes(id)?'攻撃':'スキル';
  cards[id]={id,name,cost,art,desc,target,exile,type,rarity:'normal'};
}
card('hit','念動衝撃',1,0,'7 ダメージ',true);
card('guard','念動障壁',1,1,'6ブロック。対象に脱力2');
card('bind','鎖縛',1,2,'3 ダメージ、拘束 3',true);
card('quake','地盤破砕',1,3,'全体に 4 ダメージ。瓦礫を 2 枚生成');
card('car','車両徴収',1,4,'自動車を 1 枚生成');
card('barricade','即席防壁',1,12,'6ブロック付与。物体1枚を廃棄し、攻撃力分のブロック。物体のコスト不要');
const initial=['hit','hit','hit','guard','guard','barricade','bind','bind','quake','car'];
card('sign','標識引き抜き',0,6,'道路標識を 1 枚生成',false,true);
card('pole','電柱引き抜き',0,7,'電柱を1枚生成。10ブロックを得る。');
card('box','重量物徴収',1,8,'コンテナを 1 枚生成');
card('big','大地震',2,15,'全体に 10 ダメージ。瓦礫を 3 枚生成');
card('lift','再浮遊',1,5,'直近の廃棄物体を最大 3 枚回収');
card('power','念動加速',1,10,'戦闘中、投擲威力＋5',false,true);
card('iron','鉄鎖',1,13,'拘束 5',true);
card('tight','締め上げ',1,2,'5 ＋ 拘束 × 2 ダメージ',true);
card('jail','鎖の檻',2,11,'敵全体に拘束 4');
card('double','重圧',2,10,'拘束を 2 倍にする',true,true);
card('echo','鎖の共鳴',1,13,'戦闘中、拘束の継続ダメージ +2',false,true);
card('repel','鎖槍',1,13,'威力5の鎖槍。1枚引く',true);
card('reverse','速射鎖槍',0,2,'威力3の鎖槍',true,true);
card('wall','鎖の防壁',1,13,'10ブロック、拘束3。',true);
card('armor','螺旋鎖槍',2,11,'威力10の鎖槍',true);
card('release','穿孔鎖槍',1,10,'威力7の鎖槍',true);
card('perfect','多重展開',1,12,'連射＋2。1枚引く',false,true);
card('focus','精神集中',0,9,'2 枚ドロー',false,true);
card('unlock','超能力解放',0,14,'エネルギー +2、HPを 3 失う',false,true);
const pool=Object.keys(cards).filter(id=>!initial.includes(id));
function rareCard(id,name,cost,art,desc){
  card(id,name,cost,art,desc,true,true);
  cards[id].rarity='rare';
  if(id==='spread')cards[id].type='スキル';
}
rareCard('recycle','瓦礫再利用',2,15,'10 ＋ 直近の廃棄物体 3 枚の投擲威力合計ダメージ');
rareCard('spread','連鎖拘束',1,11,'拘束 6 を付与後、その敵の拘束を他の敵全体に加算');
rareCard('beam','天鎖崩落',2,10,'威力6の鎖槍を連射の2倍発射');
const rares=Object.keys(cards).filter(id=>cards[id].rarity==='rare');
function object(id,name,cost,art,atk,desc=''){
  card(id,name,cost,art,desc,false,true);
  cards[id].atk=atk;
  cards[id].type='物体';
}
object('rock','瓦礫',0,5,4);
object('road','道路標識',1,6,9,'投擲時に拘束 2');
object('wire','電柱',1,7,8,'投擲は全体攻撃');
object('auto','自動車',1,4,15,'投擲・防壁後に瓦礫 2 枚');
object('cargo','コンテナ',2,8,36);

const heroes={
 chain:{name:'黒羽 零司',kana:'くろば れいじ',skill:'サイコキネシス＆鎖',max:75,color:'#be91ff',hint:'毎ターン瓦礫を生成。物体投擲と拘束を操る。鎖槍は同じターンに撃つほど連射数が増える。',initial,rares,pool,opening:['barricade','car','bind'],labels:['物体使用数','最大拘束数']},
 blood:{name:'鬼灯 紅牙',kana:'ほおずき こうが',skill:'肉体強化＆血液操作',max:85,color:'#ff637e',hint:'失ったHPを血液に変える。HP半分以下またはカード効果で戦闘終了まで獣化し、勝利時にHPを11回復。',initial:'claw claw rage skin skin skin cut cut thorn clot'.split(' '),opening:['clot','cut','claw'],labels:['獲得血液','吸血量']},
 ice:{name:'氷室 刹那',kana:'ひむろ せつな',skill:'凍結＆時間操作',max:65,color:'#6de6ff',get hint(){return '戦闘開始時に氷弾を1枚生成。氷弾を育て、凍結で威力を最大'+frostMultiplier(combatRules.frostLimit)+'倍に。カード効果で引いた時間加速カードは0コスト。'},initial:'frost ice_時の楔 ice_氷刃 icewall icewall ice_雪隠れ spawn spawn chill lance'.split(' '),opening:['lance','ice_時の楔','spawn'],labels:['氷弾発射数','砕氷回数']},
 eye:{name:'月城 夜刀',kana:'つきしろ やと',skill:'剣術＆魔眼',max:70,color:'#ffce6a',get hint(){return '戦闘開始時に陰・陽と敵全体の死線が各1。予告に合う攻撃で死線を切断。3本で死点穿ちを保留。防御で陰、攻撃で陽を蓄える。片方'+combatRules.stanceLimit+'で必殺技、両方'+combatRules.stanceLimit+'で「天地開闢」。'},initial:'slash slash slash sheath sheath sheath palm meditate drawblade riposte'.split(' '),opening:['slash','sheath','meditate'],labels:['死線切断数','反撃回数']}
};
function registerHero(key,rows){
 const h=heroes[key];
 h.rares=[];h.pool=[];
 for(const [id,name,cost,art,desc,type='スキル',exile=false,rarity] of rows){
   card(id,name,cost,16+art,desc,type!=='スキル',exile);
   cards[id].type=type;
   if(rarity==='rare'){h.rares.push(id);cards[id].rarity='rare'}
   else if(!h.initial.includes(id))h.pool.push(id);
 }
}
const clawCards=new Set(['claw','cut','rend','fury','blood_双爪','blood_引き裂き','blood_野性解放','blood_獣王乱舞']);
registerHero('blood',[
 ['claw','血爪',1,3,'自傷2。12ダメージ','攻撃'],
 ['skin','肉体硬化',1,1,'8ブロック。獣化時は12'],
 ['cut','裂傷',1,0,'7ダメージ、傷5、弱体2','攻撃'],
 ['thorn','獣皮',1,1,'5ブロック。獣化中は1枚引く'],
 ['clot','血液凝固',1,12,'血液3消費。14ブロック'],
 ['rage','闘争本能',1,2,'自傷2。筋力＋2。以後、自傷2回ごとに筋力＋1','スキル',true],
 ['scent','獣の嗅覚',0,2,'1枚ドロー。獣化時は2枚','スキル',true],
 ['burst','限界突破',0,12,'自傷5。エネルギー＋2','スキル',true],
 ['roar','獣王の咆哮',2,2,'筋力＋2。以後、自傷ごとに筋力＋1','スキル',true],
 ['harden','硬質化',2,1,'16ブロック。半分を次ターンに持越'],
 ['instinct','狩猟本能',1,3,'獣化中、自ターン開始時に1枚引き、4ブロック','スキル',true],
 ['bite','吸血牙',1,0,'8ダメージ。与えた分の半分を回復','攻撃',true],
 ['rash','血の雨',1,3,'自傷3。全体に8ダメージ、傷4、弱体2','攻撃'],
 ['rush','装甲突進',1,1,'ブロック分のダメージ','攻撃'],
 ['rend','傷口抉り',1,3,'6＋傷×2ダメージ、傷4','攻撃'],
 ['fury','紅蓮連爪',2,0,'自傷3。7ダメージを4回','攻撃'],
 ['hunt','血の追跡',0,12,'対象の傷の分だけ血液を得る','スキル',true],
 ['bloodarm','血液武装',2,3,'全血液消費。4ごとに10ダメージ。最低1回','攻撃',true,'rare'],
 ['ram','装甲体当たり',2,0,'ブロックの2倍のダメージ','攻撃',true,'rare'],
 ['venom','猛毒の裂傷',2,12,'傷11。付与後の傷×2ダメージ','スキル',true,'rare']
]);
registerHero('ice',[
 ['frost','霜撃',1,4,'8ダメージ、凍結2','攻撃'],
 ['icewall','氷壁',1,6,'8ブロック、凍結1'],
 ['spawn','氷弾生成',1,4,'氷弾を1枚保留'],
 ['chill','冷気の波',1,7,'全体に5ダメージ、凍結3','攻撃'],
 ['haste','時の解放',1,5,'次のカードのコストを0にする'],
 ['grow','急速冷凍',1,6,'保留中の氷弾が1段階成長。6ブロック'],
 ['merge','氷塊合成',1,6,'保留した左端の氷弾2枚を合成。合計威力の1.5倍'],
 ['lance','氷槍展開',1,4,'氷槍を1枚保留'],
 ['borrow','未来借用',0,13,'エネルギー＋2。次ターン－1','スキル',true],
 ['future','先読み',0,5,'3枚ドロー。次ターンのドロー－1','スキル',true],
 ['compress','時間圧縮',1,13,'9ブロック。2枚引く'],
 ['repeat','残響',1,5,'次の攻撃をもう一度実行'],
 ['shatter','砕氷槍',2,6,'21ダメージ','攻撃'],
 ['sleet','氷雨',1,7,'全体に7ダメージ。氷弾を1枚保留','攻撃'],
 ['winter','冬の帳',1,6,'6＋保留枚数×4ブロック'],
 ['pierce','氷針',0,4,'3ダメージ、凍結2','攻撃',true],
 ['snow','白銀の結界',1,7,'9ブロック。氷弾を1枚保留'],
 ['blizzard','絶対零度の吹雪',2,7,'敵全体に13ダメージ。毎ターン開始時、氷槍を2個作成。','パワー',true,'rare'],
 ['leap','タイムリープ',2,5,'今ターン直近の攻撃3枚を順に再演','スキル',true,'rare'],
 ['zero','零度崩壊',2,6,'全体に凍結5。保留中の氷弾が1段階成長','スキル',true,'rare']
]);
const iceLimit=5;
const iceIds=['shard','spear','berg','glacier','iceberg'];
function iceCard(id,name,n){
 card(id,name,0,20,'威力 '+n+'。保留で成長',true,true);
 Object.assign(cards[id],{ice:n,type:'氷弾',targetMode:'single'});
}
function iceLevel(id){
  return iceIds.indexOf(id)+1||Math.min(5,Math.max(3,Math.ceil(Math.sqrt(cards[id].ice/2))));
}
function mergedIce(value){
 const key='merged'+value;
 iceCard(key,'合成氷塊',value);cards[key].desc='威力 '+value+'。合成済み';
 cards[key].tune={cost:0,ice:value};
 return key;
}
iceIds.forEach((id,i)=>iceCard(id,['氷弾','氷槍','氷塊','巨大氷塊','永久氷山'][i],[4,8,14,22,32][i]));
cards.iceberg.desc='威力 32。最大成長';
registerHero('eye',[
 ['slash','一刀',1,9,'8ダメージ。陽＋1','刀'],
 ['palm','掌底',1,10,'ブロック無視7ダメージ。脱力1、弱体1','体術'],
 ['sheath','納刀',1,14,'6ブロック。陰＋1'],
 ['dodge','見切り',1,8,'8ブロック'],
 ['drawblade','抜刀',1,14,'抜刀。10ダメージ。陽3以上で25','居合'],
 ['riposte','後の先',2,9,'9ブロック。次の被攻撃時に抜刀反撃','居合'],
 ['breakdown','崩し',1,10,'5ダメージ。弱体1','体術'],
 ['sweep','足払い',1,10,'6ダメージ。脱力1','体術'],
 ['vital','急所突き',1,8,'9ダメージ。死線切断時に弱体1、脱力1','体術'],
 ['kick','連環脚',2,10,'5ダメージを3回','体術'],
 ['meditate','精神統一',1,14,'陰＋2、陽＋2'],
 ['flash','瞬閃',0,9,'4ダメージ','刀'],
 ['flurry','乱れ斬り',2,11,'5ダメージを3回','刀'],
 ['dual','二刀流',3,11,'戦闘中、刀と居合の各攻撃に＋1ヒット','スキル',true],
 ['dance','剣舞',1,9,'今ターン刀・居合の各ヒットで2ブロック'],
 ['see','看破',0,8,'予告の死線を復元。1枚ドロー','スキル',true],
 ['shadow','影縫い',1,8,'5ブロック。対象に弱体1'],
 ['tempest','旋風斬',1,11,'敵全体に7ダメージ','刀'],
 ['point','点穴・破',2,10,'弱体1、脱力1。20ダメージ','攻撃',true,'rare'],
 ['void','無明一閃',2,14,'12ブロック。次の被攻撃時に大居合','スキル',true,'rare'],
 ['twin','二天一流・双連撃',2,11,'6ダメージを4回','攻撃',true,'rare']
]);
if(typeof module!=='undefined')require('./catalog.js')(heroes,cards);
else expandPools(heroes,cards);
const sharedTiers={uncommon:[],rare:[]};
const storyCards=['bookmark','paperCastle','goldenKey'];
for(const plus of [false,true]){
  const suffix=plus?'+':'';
  const page=plus?15:12,wall=plus?24:20,drawCount=plus?3:2;
  for(const [id,name,cost,desc,actions,position] of [
    ['bookmark','銀の栞',1,page+'ブロック。'+drawCount+'枚引く',[['block',page],['draw',drawCount]],'50% 79%'],
    ['paperCastle','紙の城',1,wall+'ブロック',[['block',wall]],'0% 0%'],
    ['goldenKey','金の鍵',plus?0:1,'エネルギー＋2。2枚引く',[['energy',2],['draw',2]],'98% 30%']
  ])cards[id+suffix]={id:id+suffix,name:name+(plus?'＋':''),cost,desc,actions,position,
    type:'スキル',rarity:'rare',shared:true,exile:id==='goldenKey',
    ...(plus?{base:id}:{upgrade:id+'+'})};
}
for(const c of Object.values(cards))if(c.cityCard&&!c.base)sharedTiers[c.rarity].push(c.id);
// Targeting depends on effects, including non-damaging debuffs and conditional defence.
const singleOps=new Set('beastFlurry finishHit quadHit deathPoint expose cuts convertLine restoreLine sunStrike hit multi triple beastMulti five down weak bind boundWall spent launch lancePower beast wound scar bloodHit slam freeze frostHit heldHit heldSmash blade fist pair iai ambush tiger petals guardBlade pierceBlade'.split(' '));
const areaOps=new Set('exposeAll moonGuard eclipse all bloodAll lowerAll bindAll rain boundAll prison lanceAll wounds scarAll freezeAll sweepBlade sweepFist weakAll'.split(' '));
singleOps.add('fang');
areaOps.add('funeral');
areaOps.add('moonSweep');
areaOps.add('cityFall');
clawCards.add('blood_紅蓮乱爪');
clawCards.add('blood_血牙');
for(const c of Object.values(cards)){
  const id=c.base||c.raw||c.id;
  if(c.needsObject)c.targetMode='material';
  else if(id==='leap')c.targetMode='history';
  else if(c.actions)c.targetMode=c.actions.some(([op])=>singleOps.has(op))?'single':
    c.actions.some(([op])=>areaOps.has(op))?'area':'self';
  else if('quake big jail wire rash chill sleet zero blizzard tempest'.split(' ').includes(id))c.targetMode='area';
  else if('car sign pole box lift power echo perfect focus unlock skin thorn clot rage scent burst roar harden instinct spawn haste grow merge lance borrow future repeat winter snow sheath dodge riposte meditate dual dance see void'.split(' ').includes(id))c.targetMode='self';
  else c.targetMode='single';
}

for(const [id,text] of Object.entries({
 power:'拘束中の敵にはさらに＋2。',repeat:'再演後に保留中の氷弾が1段階成長'
}))for(const key of [id,id+'+'])cards[key].desc+='。'+text;
const alcorKit=(typeof module!=='undefined'?require('./alcor.js'):createAlcor)(heroes,cards);
const duetKit=(typeof module!=='undefined'?require('./kanade.js'):createDuet)(heroes,cards);
const tuning=(typeof module!=='undefined'?require('./tuning.js'):cardTuning)(cards);
tuning.apply(typeof module!=='undefined'?require('./card-values.js'):cardValues);
const combatRules=tuning.rules;
const ailments=(typeof module!=='undefined'?require('./ailments.js'):createAilments)(cards);
cards.ascentCurse={id:'ascentCurse',name:'深淵の刻印',type:'呪い',rarity:'basic',cost:0,art:0,
  targetMode:'self',unusable:true,ethereal:true,tune:{},desc:'使用不可。削除不可。エセリアル。ターン終了時に手札にあれば廃棄。'};
cards.fatalStrike={id:'fatalStrike',name:'致命の一撃',type:'攻撃',rarity:'basic',cost:0,art:0,
  targetMode:'single',target:true,ethereal:true,exile:true,tune:{cost:0,hit:15},
  desc:'防御を無視して15ダメージ。体勢崩壊中のみ使用可。エセリアル。'};
cards.surface={id:'surface',name:'水面への浮上',type:'スキル',rarity:'basic',cost:1,art:0,
  targetMode:'self',target:false,keep:true,tune:{cost:1},
  desc:'保留。呼吸＋3、8ブロック。呼吸が最大なら次は干潮。満潮1周期に1回。'};
cards.sonar={id:'sonar',name:'アクティブソナー',type:'スキル',rarity:'basic',cost:1,art:0,
  targetMode:'self',target:false,tune:{cost:1},
  desc:'潜航中の装甲を解除し魚雷1発を破壊。以降、浮上までHPを15削るごとにさらに1発破壊。'};
cards.sluice={id:'sluice',sluice:true,name:'水門操作',type:'スキル',rarity:'basic',cost:1,art:0,
  targetMode:'self',target:false,keep:true,tune:{cost:1},
  desc:'保留。通常排水で水位−1。緊急排水は2コストで干潮にし、敵ブロックを全解除して廃棄。'};
cards.moonRead={id:'moonRead',name:'月詠み',type:'スキル',rarity:'basic',cost:1,art:0,
  targetMode:'self',target:false,keep:true,exile:true,tune:{cost:1},
  desc:'保留。次の月相を1つ飛ばす。戦闘中1回。'};
// Registered for saves and display, deliberately absent from the ordinary tiers and dictionary.
Object.defineProperty(cards,'edenAccess',{value:{id:'edenAccess',name:'権限奪取',type:'スキル',rarity:'basic',cost:1,art:0,
  targetMode:'self',target:false,keep:true,tune:{cost:1},
  desc:'保留。管理者権限−1。斜陽があれば1枚廃棄して0コスト。毎ターン1回。'}});
const jeffKit=(typeof module!=='undefined'?require('./jeff.js'):createJeff)(heroes,cards);
const violetteKit=(typeof module!=='undefined'?require('./violette.js'):createViolette)(heroes,cards);
const eliasKit=(typeof module!=='undefined'?require('./elias.js'):createElias)(heroes,cards);
const bossPowers={
  shared:['OMNISCIENCE','毎ターン開始時に','エネルギー＋3、ドロー＋3。','20ブロックを得る。'],
  queen:['XIII','第一条から第十二条までの','勅令をすべて制定する。'],
  concert:['FORTISSIMO','本奏のたびに','3ブロックと筋力3を得る。'],
  koga:['CERBERUS','攻撃・追撃・強撃の必殺技を','毎ターン各1枚生成する。','締めると同列の3技を放つ。'],
  yato:['ETERNAL_BLOOM','次のターンから毎ターン、','残心の先頭の印に対応する','同属性奥義を1枚生成。'],
  elias:['NECROMANCY','毎ターンの','蘇生回数＋2。','蘇生するカードのコストは0'],
  rime:['POLARIS','敵全体と自分に凍結10。','攻撃では解除されない。','自分の被ダメは増えない。','氷閃剣と極光反転の全段に','自己凍結分の威力を加算。'],
  steam:['AFTERGLOW','3連鎖目に達するたび、','6ブロックを得る。'],
  sumire:['JACKPOT','初回の21でエネルギー＋2と','0コスト《仕込み》を獲得。','21ごとに＋7→77→777を繰り返す。'],
  violette:['TRICKSTER','毎ターン開始時、','《早業》を1枚','生成する。'],
  jeff:['OLYMPUS','毎ターン開始時に','未錬成の神器を優先して','3枚錬成する。'],
  chain:['DOMINION','毎ターン全敵に拘束3。','物体使用時、拘束中の全敵に','威力4の鎖槍1本。連射＋1。'],
  blood:['BERSERK','毎ターン1回、エネルギーの','不足1につき自傷3で','カードを使用できる。'],
  ice:['ETERNITY','カード効果で引いたカードは','そのターン中、すべて','0コストになる。'],
  eye:['DOOMSDAY','ターン開始時、全敵の','死線切断数＋3。陰と陽を','それぞれ5にする。'],
  kanade:['REQUIEM','独奏・掛け合いが即発動。','同じ演者を続けても','共鳴＋1。'],
  alcor:['APOCALYPSE','剣技・炎技を使うたび、','対の技も発動。追加分は','侵蝕率が変化しない。']
};
for(const [owner,[name,...lines]] of Object.entries(bossPowers)){
  const effect=name==='POLARIS'
    ?'使用時、敵全体と自分に凍結10。この凍結は攻撃を受けても減らない。戦闘終了まで、自己凍結で受けるダメージは増えず、氷閃剣（落下を含む）と極光反転の全段の威力が自己凍結の値だけ上がる。'
    :'次の自分のターンから戦闘終了まで、'+lines.join('');
  for(const up of [false,true]){
    const id=name+(up?'+':'');
    const card={id,name:name+(up?'＋':''),bossPower:true,ethereal:!up,lines,
      ...(owner==='shared'?{shared:true,cityCard:true}:{owner}),
      type:'パワー',rarity:'rare',cost:3,targetMode:'self',target:false,art:0,tune:{},
      desc:(up?'':'エセリアル。')+effect,
      ...(up?{base:name}:{upgrade:name+'+'})};
    // The secret card is addressable by ID without entering ordinary card lists.
    if(card.shared)Object.defineProperty(cards,id,{value:card,configurable:true});
    else cards[id]=card;
  }
}
(typeof module!=='undefined'?require('./catalog.js'):expandPools).applyBalance(heroes,cards);
// Event-only variants keep targeting and hero mechanics outside ordinary card pools.
const yatoKit=(typeof module!=='undefined'?require('./yato.js'):createYato)(heroes,cards,cityKit);
const kogaKit=(typeof module!=='undefined'?require('./koga.js'):createKoga)(heroes,cards);
const concertKit=(typeof module!=='undefined'?require('./concert.js'):createConcert)(heroes,cards);
const queenKit=(typeof module!=='undefined'?require('./queen.js'):createQueen)(heroes,cards,
  typeof module!=='undefined'?require('./queen-cards.js'):queenCards);
const queenForgeKit=(typeof module!=='undefined'?require('./queen-forge.js'):createQueenForge)(queenKit.hero,cards,ailments,cityKit);
Object.defineProperty(heroes,'queen',{value:queenForgeKit.hero});
const sumireKit=(typeof module!=='undefined'?require('./sumire.js'):createSumire)(heroes,cards,ailments);
const steamKit=(typeof module!=='undefined'?require('./steam.js'):createSteam)(heroes,cards);
const rimeKit=(typeof module!=='undefined'?require('./rime.js'):createRime)(heroes,cards,{
 frostLimit:combatRules.frostLimit,frostMultiplier,remainingFrost
});
const amaneBases={rime:'riStart',steam:'stBolt',sumire:'bj0',queen:'rqB01',concert:'lcB01',koga:'kgB01',yato:'yaSplit',elias:"el0",violette:'vt0',jeff:'jf0',chain:'barricade',blood:'claw',ice:'lance',eye:'palm',alcor:'alS-1',kanade:'kn4'};
function amaneCard(source,name,build){
  for(const plus of [false,true]){
    const original=cards[source+(plus?'+':'')],root='amane_'+source,id=root+(plus?'+':'');
    const {desc,tune,cost=1,...extra}=build(plus);
    const c={...original,id,origin:source,name:name+(plus?'＋':''),desc,cost,
      tune:{...original.tune,...tune,cost},...extra};
    // Do not execute the original upgrade's scripted damage instead of the new values.
    delete c.actions;
    if(plus)c.base=root;
    else c.upgrade=root+'+';
    cards[id]=c;
  }
}
amaneCard('lcB01','銀盤の重低音',u=>{
  const score={hit:u?14:10,draw:1};
  return {cost:3,score,desc:concertKit.describe(score)}; // Archived instrument.
});
for(const id of ['amane_lcB01','amane_lcB01+'])Object.defineProperty(cards,id,{enumerable:false});
amaneCard('el0','銀の骨針',u=>({cost:0,desc:(u?9:6)+'ダメージ。フラッシュバック0',echoCost:0}));
amaneCard('stBolt','銀の鋲',u=>({cost:0,desc:cards[u?'stBolt+':'stBolt'].desc}));
amaneCard('riStart','銀嶺始動斬',u=>({cost:0,desc:cards[u?'riStart+':'riStart'].desc}));

amaneCard('bj0','七の賭け',u=>({cost:0,bj:58,artIndex:58,
  desc:'21ダメージ。すり替え＋'+(u?2:1)+'。このターン最初の21に追加77ダメージ（重複なし）。'}));
amaneCard('vt0','銀の予告',u=>({desc:(u?10:7)+'ダメージ。《早業》を1枚生成。'}));
amaneCard('jf0','雷光錬成',u=>({desc:'単体に'+(u?9:6)+'ダメージ。ランダムな神器を1枚錬成。',cost:u?0:1}));
amaneCard('barricade','絶対防壁',u=>({
  desc:(u?14:10)+'ブロック。物体1枚をコスト不要で廃棄し、攻撃力の2倍のブロックを追加。',
  tune:{block:u?14:10,objectScale:2}
}));
amaneCard('claw','紅蓮血爪',u=>({
  desc:'自傷2。'+(u?26:20)+'ダメージ。HPを3回復。',tune:{hit:u?26:20,recoverHP:3}
}));
amaneCard('lance','氷槍一斉展開',u=>({
  desc:'氷槍を'+(u?3:2)+'枚保留。5ブロック。',tune:{spear:u?3:2}
}));
amaneCard('palm','震天掌',u=>({
  desc:(u?19:14)+'ダメージ。脱力2、弱体2。',tune:{fist:u?19:14,down:2,weak:2}
}));
amaneCard('kn4','パーフェクトユニゾン',u=>({
  desc:'奏なら10ブロック、シオンなら敵1体に12ダメージ。1枚引く。',cost:u?0:1
}));
for(const fire of [false,true]){
  amaneCard(fire?'alF-1':'alS-1',fire?'極限燃焼':'臨界超越',u=>{
    const value=fire?(u?36:28):(u?24:18);
    return {value,pair:'amane_'+(fire?'alS-1':'alF-1')+(u?'+':''),
      desc:value+'ダメージ。侵蝕率'+(fire?'−':'＋')+'25%'};
  });
}
function damageTaken(n,weak){return weak?Math.floor(n*1.25):n}
// Drawn cards enter from the left. Generated cards stay on the right.
function orderedHand(g){
  // Positional effects follow the visible hand, including Jeff's forged weapons on the right.
  const rank=id=>{
    const weapon=cards[id]?.weapon;
    if(!g.jeff||weapon==null)return -1;
    const index=g.jeff.order.indexOf(weapon);
    return index<0?g.jeff.order.length:index; // Preview of a newly drawn weapon.
  };
  return g.hand.map((id,i)=>({id,i,key:g.handKeys[i]??-i-1})).sort((a,b)=>rank(a.id)-rank(b.id)||b.key-a.key);
}
function vortexPull(g){
  if(g.tide===2||!g.hand.length)return [];
  const hand=orderedHand(g);
  return g.tide===1&&hand.length>1?[hand[0],hand.at(-1)]:[hand[0]];
}
function frostMultiplier(level){return (100+Math.min(level,combatRules.frostLimit)*combatRules.frostPercent)/100}
function remainingFrost(n){return n>=combatRules.frostLimit?0:Math.max(0,n-combatRules.frostLoss)}

const enemyRules=typeof module!=='undefined'?require('./enemies.js'):{encounters,forecast,enemyScale,enemyPower,ascentAttack,reduced,finishSectorRound,groupSize,mutationForm};
// Serializable stream shared by map, shops, combat draws and rewards.
function seededOrder(rng){
  const random=()=>{
    let n=rng.state=(rng.state+0x6d2b79f5)>>>0;
    n=Math.imul(n^(n>>>15),n|1);
    n^=n+Math.imul(n^(n>>>7),n|61);
    return ((n^(n>>>14))>>>0)/4294967296;
  };
  return Object.assign(items=>shuffle(items,random),{random});
}
function shuffle(items,random){
  const a=items.slice();
  for(let i=a.length-1;i>0;i--){
    const j=Math.floor(random()*(i+1));
    [a[i],a[j]]=[a[j],a[i]];
  }
  return a;
}
const supportCatalog=typeof module!=='undefined'?require('./relics.js'):relics;
const supportKeys=prefix=>Object.keys(supportCatalog).filter(id=>id.startsWith(prefix)).map(id=>id.slice(prefix.length));
const oracleIds=supportKeys('subaru_');
const treatmentGroups=[0,1,2].map(group=>supportKeys('berkano_').filter(key=>supportCatalog['berkano_'+key].group===group));
const routeRules=typeof module!=='undefined'?require('./route.js'):{CityRoute};
cityKit.install(cards,typeof module!=='undefined'?require('./relics.js'):relics,enemyRules.encounters,enemyRules.enemyScale);
const seaKit=(typeof module!=='undefined'?require('./second-city.js'):createSecondCity)(
  cards,typeof module!=='undefined'?require('./relics.js'):relics,enemyRules.encounters,cityKit,
  typeof module!=='undefined'?require('./sea-games.js'):seaGames);
const seaCombat=(typeof module!=='undefined'?require('./sea-combat.js'):createSeaCombat)(cards,cityKit,seaKit);
const zenKit=(typeof module!=='undefined'?require('./third-city.js'):createThirdCity)(
  cards,typeof module!=='undefined'?require('./relics.js'):relics,enemyRules.encounters,cityKit,
  typeof module!=='undefined'?require('./zenith-games.js'):zenithGames,sharedTiers);
const zenCombat=(typeof module!=='undefined'?require('./zenith-combat.js'):createZenithCombat)(
  cards,enemyRules.encounters,cityKit,zenKit,enemyRules);
const zenMirror=(typeof module!=='undefined'?require('./zenith-mirror.js'):createZenithMirror)(
  cards,enemyRules,{kogaKit,yatoKit,eliasKit,queenKit,queenForgeKit,sumireKit});
const formationRules=(typeof module!=='undefined'?require('./formations.js'):createFormationRules)(
  {...enemyRules,cards,seededOrder,ailments,queenKit});
const railKit=(typeof module!=='undefined'?require('./railway.js'):createRailway)(
  {...enemyRules,seededOrder,ailments,queenKit});
const broadcastKit=(typeof module!=='undefined'?require('./broadcast.js'):createBroadcast)(
  {...enemyRules,seededOrder,cards,ailments,queenKit,queenForgeKit,zenKit});
const mutationKit=(typeof module!=='undefined'?require('./mutation.js'):createMutation)(
  {...enemyRules,seededOrder,ailments,queenKit,queenForgeKit,kogaKit});
const vialRules=typeof module!=='undefined'?require('./pharmacy.js'):typeof pharmacy!=='undefined'?pharmacy:null;
const railEventKit=(typeof module!=='undefined'?require('./railway-events.js'):createRailwayEvents)({
  cards,relics:typeof module!=='undefined'?require('./relics.js'):relics,railKit,seededOrder,pharmacy:vialRules,steamKit
});
const sectorEvents=(typeof module!=='undefined'?require('./sector-events.js'):createSectorEvents)({
  cards,relics:typeof module!=='undefined'?require('./relics.js'):relics,seededOrder,broadcastKit,mutationKit,sharedTiers
});
const sectorCombat=(typeof module!=='undefined'?require('./sector-combat.js'):createSectorCombat)({
  cards,sectorEvents,broadcastKit,mutationKit,steamKit,ailments
});
class Run extends routeRules.CityRoute {
  static STAGE_BALANCE=5;
  get onMutation(){return this.sector===3&&this.thirdArea==='mutation'}
  get onBroadcast(){return this.sector===2&&this.secondArea==='broadcast'}
  get onRailway(){return this.sector===1&&this.firstArea==='rail'}
  get storyRoute(){return !!this.sectorEventsVersion&&(this.onBroadcast&&this.seaRoute||this.onMutation&&this.zenRoute)}
  storyStart(n,area){return sectorEvents.start(this,n,area)}
  storyRespond(i){return sectorEvents.respond(this,i)}
  storyEscort(){return sectorEvents.escort(this)}
  eventChoice(i){return sectorCombat.choose(this,i)}
  quarantineStatus(id){return sectorCombat.quarantine(this,id)}
  softenWeak(n){return sectorCombat.returnWeak(this,n)}
  preventThorn(n){return sectorCombat.thorn(this,n)}
  get railwayRoute(){return !!this.railEventsVersion&&this.onRailway}
  railEventStart(n){return railEventKit.start(this,n)}
  railEventRespond(i){return railEventKit.respond(this,i)}
  railEventRefresh(){if(this.phase==='event'&&[3,7].includes(this.railEvent?.n))railEventKit.menu(this)}
  railRefund(id){railEventKit.refund(this,id)}
  railSelected(slot){railEventKit.selected(this,slot)}
  railDiscount(id,key){return railEventKit.discount(this,cards[id],key)}
  railVial(){railEventKit.vial(this)}
  railForecast(team=queenKit.party(this)){
    const i=railKit.signal(this);
    return {color:railKit.signals[i],now:railKit.total(this,false,team),red:i===1?railKit.total(this,true,team):null};
  }
  zenOrder(){return seededOrder({state:(this.seed^Math.imul(1+(this.zenSeen?.length||0),0x31a95c7))>>>0})}
  zenStart(n){return zenKit.start(this,n)}
  zenRespond(i){return zenKit.respond(this,i)}
  zenAction(a){return this.phase==='battle'?zenCombat.active(this,a):zenKit.mini(this,a)}
  zenClimb(up){return zenCombat.climb([this],up)}
  zenSettle(){return Run.prototype.check.call(this)}
  beforeZenRemove(i){zenKit.beforeRemove(this,i)}
  cityRoll(){return seededOrder({state:(this.seed^Math.imul(1+(this.citySeen?.length||0),0xd1a735))>>>0}).random()}
  cityStart(n){return cityKit.start(this,n)}
  cityRespond(i){
    if(!this.citySwap)return cityKit.respond(this,i);
    const ok=cityKit.swap(this,i);
    if(ok&&!this.citySwap){
      seaCombat.dealRope(this);
      if(this.queen)queenKit.settle(this);
    }
    return ok;
  }
  seaOrder(){return seededOrder({state:(this.seed^Math.imul(1+(this.seaSeen?.length||0),0x25c3f45))>>>0})}
  seaStart(n){return seaKit.start(this,n)}
  seaRespond(i){return seaKit.respond(this,i)}
  seaAction(a){return a?.kind==='stamp'?seaCombat.stamp(this,a.key):seaKit.mini(this,a)}
  seaSpent(n){seaKit.spent(this,n)}
  seaVault(){return seaKit.offerVault(this)}
  constructor(key='chain',seed=Math.floor(Math.random()*4294967296),legacyReplay=false,heroRules){
    const rng={state:seed>>>0};
    super(seededOrder(rng),legacyReplay);
    this.seed=seed>>>0;this.rng=rng;this.difficulty=0;
    // Saves and logs keep their original rules. V2 adds the A5+ boss
    // ramp, V3 adds life support and the four individual lab mechanics.
    this.stageBalance=Run.STAGE_BALANCE;
    this.railEventsVersion=1;
    this.sectorEventsVersion=1;
    this.key=key;this.hero=heroes[key];if(key==='jeff')this.pillars=[];
    if(key==='queen'){
      if(heroRules==='legacy')this.hero=queenKit.hero;
      else{
        this.queenRules=heroRules??'forge';
        this.hero=queenForgeKit.rules(this.queenRules);
      }
    }
    if(key==='concert'){
      if(heroRules==='legacy')this.hero=concertKit.classicHero;
      else this.concertRules='live';
    }
    this.relics.push(this.starterRelic);
    this.deck=this.hero.initial.slice();
    this.hp=this.max=this.hero.max;
    this.stats={turns:0,damage:0,objects:0,chains:0,blood:0,healing:0,shots:0,shatters:0,lineCuts:0,counters:0};
    if(key==='yato')Object.assign(this.stats,{opened:0,arts:0,generated:Array(5).fill(0),usedArts:Array(5).fill(0)});
    if(key==='koga')Object.assign(this.stats,{commands:0,combos:0});
    if(this.queenRules==='forge')Object.assign(this.stats,{maxForge:0,swords:0});
    else if(key==='queen')Object.assign(this.stats,{maxSin:0,verdicts:0});
    if(key==='concert')Object.assign(this.stats,{highNote:0,beats:0});
    if(key==='elias')Object.assign(this.stats,{miraAttacks:0,revives:0});
    if(key==='steam')Object.assign(this.stats,{miraAttacks:0,bestChain:0,channels:0});
    if(key==='rime')Object.assign(this.stats,{bestChain:0,reversals:0});
    if(key==='sumire')Object.assign(this.stats,{blackjacks:0,bestStreak:0});
    if(key==='violette')Object.assign(this.stats,{suits:0,poker:0});
    if(key==='alcor')Object.assign(this.stats,{switches:0,infernos:0});
    if(key==='kanade')Object.assign(this.stats,{switches:0,finales:0,detonated:0});
  }
  // Only new solo campaigns opt in. Existing snapshots keep their original rules.
  setAscension(level){
    this.ascension=true;
    this.difficulty=Number.isInteger(level)?Math.max(0,Math.min(10,level)):0;
    this.hp=this.difficulty>=2?Math.floor(this.max*4/5):this.max;
    this.deck=this.deck.filter(id=>id!=='ascentCurse');
    if(this.difficulty>=5)this.deck.push('ascentCurse');
    return this;
  }
  get ascent(){return this.ascension?this.difficulty:0}
  bossStages(first){
    if(this.onBroadcast&&this.map.at(-1)?.broadcastStage)return [this.map.at(-1).broadcastStage];
    if(this.onRailway&&this.map.at(-1)?.railStage)return [this.map.at(-1).railStage];
    // A map slot resolves to the area boss. A directly started battle
    // (practice or event) already has its own explicit boss.
    const explicit=this.stage===first&&this.foe?.sector===3&&this.foe.kind==='boss';
    if(this.onMutation&&!explicit&&this.map.at(-1)?.mutationStage)first=this.map.at(-1).mutationStage;
    if(this.ascent<10||this.sector!==3)return [first];
    if(this.secondBoss!=null)return [first,this.secondBoss];
    const candidates=mutationKit.boss.includes(first)?mutationKit.boss.filter(id=>id!==first):enemyRules.encounters.flatMap((e,id)=>
      e.kind==='boss'&&e.sector===3&&id!==first?[id]:[]);
    // Map previews and combat share a draw independent of the battle RNG.
    const order=seededOrder({state:(this.seed^0x6b43ac91)>>>0});
    return [first,order(candidates)[0]];
  }
  // Multiply before dividing so ceil does not add 1 HP to exact multiples.
  get ascentHPFactor(){
    const scale=this.legacyEnemyReplay?1:enemyRules.enemyScale;
    return this.ascent>=8?scale*11/10:scale;
  }
  get enemyHPFactor(){return this.ascentHPFactor*(this.ascension?1:1+.15*this.difficulty)}
  // Old runs and the bestiary opened from them use the archived HP and
  // descriptions. Never modify the shared encounter table for a replay.
  encounterSpec(id){
    const spec=enemyRules.encounters[id];
    const version=this.stageBalance||0;
    if(version>=5||!spec)return spec;
    if(version<4){
      if(id===17)return {...spec,soloHP:680};
      if(this.legacyEnemyReplay&&spec.summons)return {...spec,summonHP:spec.summonHP/enemyRules.enemyScale};
    }
    const kit=spec.rail?railKit:spec.broadcast?broadcastKit:spec.mutation?mutationKit:null;
    if(!kit)return spec;
    const key=spec.rail?'railUnits':spec.broadcast?'airUnits':'labUnits';
    // Apply the oldest matching override first. Broadcast kept its v1 HP through v4.
    const prior=(version===0?kit.previousHP[id]:null)??
      (version<4?kit.bossHPBeforeV4?.[id]:null)??kit.bossHPBeforeV5[id];
    if(version&&!prior)return spec;
    const units=prior?spec[key].map(([role,,...args],i)=>[role,prior[i],...args]):spec[key];
    return {...spec,...kit.bossTextBeforeV5[id],...(version===0&&kit.previousText[id]),hp:units[0][1],[key]:units};
  }
  get mirrorHPFactor(){return enemyRules.enemyScale*(4+2*((this.partySize||1)-1))}
  get removalCost(){return this.ascent>=6?80:60}
  battleGold(amount){const base=this.ascent>=3?Math.floor(amount*.75):amount;return this.owns('s1_wealth')?Math.floor(base/2):base}
  // Standalone encounters and old saves keep their original ending.
  campaign(newRoutes=true,compact=newRoutes,seriesRelics=compact,uniqueRoutes=compact,balancedRoutes=compact,eventShops=balancedRoutes,lateRests=eventShops,limitEvents=true,longRoutes=compact&&balancedRoutes&&limitEvents,scaledElites=true){
    this.groupEncounters=true;
    this.formationVersion=1;
    this.expandedSupport=compact;
    this.trioSupport=compact;
    // Only new solo runs opt in. Keep the same boss HP through saves and replays.
    if(this.ascension)this.bossHPVersion=2;
    this.singleOpening=true;
    this.uniqueRoutes=uniqueRoutes;
    this.balancedRoutes=balancedRoutes;
    this.eventShops=eventShops;
    this.lateRests=lateRests;
    this.limitEvents=limitEvents;
    this.longRoutes=longRoutes;
    this.scaledElites=longRoutes&&this.ascension&&scaledElites;
    this.seriesRelics=seriesRelics;
    this.compact=compact;
    this.sector=1;
    if(newRoutes){
      this.newRoutes=true;
      this.broadcastVersion??=1;
      this.mutationVersion??=1;
      this.firstArea??=railKit.area(this.seed);
      this.enterSector(1,seededOrder({state:(this.seed^0x9e3779b9)>>>0}));
      if(this.onRailway)railKit.route(this);
    }
    return this;
  }
  // These choices are committed atomically, including deck targets.
  startSubaru(){
    this.phase='subaru';
    this.oracleOffers=this.randomOrder(oracleIds).slice(0,3);
  }
  oracleChoice(id){
    if(this.phase!=='subaru'||!this.oracleOffers.includes(id))return false;
    this.subaru=id;
    this.finishRoom(supportCatalog['subaru_'+id].name+'を授かった');
    return true;
  }
  startBerkano(){
    this.phase='berkano';
    this.treatmentOffers=treatmentGroups.map(group=>{
      const options=group.filter(id=>id!=='copy'||this.deck.some((_,i)=>this.canTranscribe(i)));
      return options[Math.floor(this.randomOrder.random()*options.length)];
    });
  }
  canTranscribe(slot){
    const c=cards[this.deck[slot]];
    return Number.isInteger(slot)&&!!c&&!c.noCopy&&!c.ice&&!steamKit.generated(this.deck[slot]);
  }
  treatmentChoice(id,slots=[]){
    if(this.phase!=='berkano'||!Array.isArray(slots)||slots.length!==(id==='copy'?1:0))return false;
    if(id==='decline'){
      this.finishRoom('施術を断った');
      return true;
    }
    if(!this.treatmentOffers.includes(id))return false;
    if(id==='copy'){
      if(!this.canTranscribe(slots[0]))return false;
      this.soulCard=this.deck[slots[0]];
    }
    if(id==='youth'){
      this.max=Math.max(1,Math.floor(this.max*7/10));
      this.hp=Math.min(this.max,this.hp);
    }
    this.berkano=id;
    this.finishRoom('「'+supportCatalog['berkano_'+id].name+'」の施術を受けた');
    return true;
  }
  startAmane(){
    this.phase='amane';
    const kinds=['forge','light','training','ward','flash'];
    if(this.deck.some(id=>cards[id].upgrade))kinds.push('polish');
    if(this.expandedSupport)kinds.push('aura','steps','prayer');
    this.lessons=this.randomOrder(kinds).slice(0,3);
    if(this.lessons.includes('light')){
      this.lightOffers=['uncommon','rare'].map(t=>this.randomOrder([...sharedTiers[t]]).slice(0,3));
      this.rollSharedPower(this.lightOffers[1]);
    }
  }
  forgeTarget(){
    const source=this.queenRules==='forge'?'qfB01':this.concertRules==='live'?'lsB01':amaneBases[this.key];
    const slot=this.deck.findIndex(id=>id===source||cards[id].base===source);
    return {slot,id:'amane_'+source+(slot>=0&&cards[this.deck[slot]].base?'+':'')};
  }
  upgradeSlots(slots,limit){
    if(!Array.isArray(slots)||slots.length>limit||new Set(slots).size!==slots.length)return false;
    for(const i of slots)if(!Number.isInteger(i)||!cards[this.deck[i]]?.upgrade)return false;
    for(const i of slots)this.deck[i]=cards[this.deck[i]].upgrade;
    return true;
  }
  amaneChoice(kind,slots=[]){
    if(this.phase!=='amane'||!this.lessons.includes(kind)||!Array.isArray(slots))return false;
    if(!['light','polish'].includes(kind)&&slots.length)return false;
    switch(kind){
      case 'forge':{
        const {slot,id}=this.forgeTarget();
        if(slot<0)this.deck.push(id);
        else this.deck[slot]=id;
        break;
      }
      case 'light':
        if(slots.length!==2||!this.lightOffers.every((row,i)=>row.includes(slots[i])))return false;
        this.deck.push(...slots);
        break;
      case 'polish':
        if(!slots.length||!this.upgradeSlots(slots,3))return false;
        break;
      case 'ward':this.max+=15;this.hp+=15;break;
      case 'training':case 'flash':case 'aura':case 'steps':case 'prayer':break;
      default:return false;
    }
    this.amane=kind;
    this.finishRoom('天音礼生から手ほどきを受けた');
    return true;
  }
  supplyChoice(kind,slots=[]){
    if(this.phase!=='kuze'||!this.supplies.includes(kind)||!Array.isArray(slots))return false;
    const count=kind==='erase'?2:['copy','priority'].includes(kind)?1:0;
    if(slots.length!==count||new Set(slots).size!==count||
       !slots.every(i=>Number.isInteger(i)&&this.deck[i]))return false;
    if(kind==='erase'){
      if(this.deck.length<=2||slots.some(i=>this.deck[i]==='ascentCurse'))return false;
      this.deck=this.deck.filter((_,i)=>!slots.includes(i));
    }
    if(kind==='copy'){
      const slot=slots[0];
      if(cards[this.deck[slot]].noCopy)return false;
      if(this.compact)this.deck[slot]=cards[this.deck[slot]].upgrade||this.deck[slot];
      this.deck.push(cityKit.permanent(this.deck[slot]));
    }
    if(this.compact)this.relics.push('kuze_'+kind);
    if(kind==='priority')this.priority=slots[0];
    this.supply=kind;
    this.finishRoom('久世の支給品を受け取った');
    return true;
  }
  startItome(){
    this.phase='itome';
    this.itomeLine=Math.floor(this.randomOrder.random()*8);
    const groups=[
      ['muscle','nerve','vision'],
      ['bone','circulation','repair'],
      ['parallel','gravity','optimize']
    ];
    if(this.expandedSupport){
      groups[0].push('instinct');
      groups[1].push('skin');
      groups[2].push('surge');
    }
    this.itomeOffers=groups.map(group=>group[Math.floor(this.randomOrder.random()*group.length)]);
  }
  itomeChoice(id){
    if(this.phase!=='itome'||!this.itomeOffers.includes(id))return false;
    this.itome=id;
    if(id==='circulation')this.max+=30;
    this.finishRoom('身体機能を修繕・拡張した');
    return true;
  }
  awaken(index){
    if(this.phase!=='kuon'||!Number.isInteger(index)||index<0||index>2)return false;
    this.awake=(this.queenRules==='forge'?'queenForge':this.key)+index;
    this.finishRoom('異能が覚醒した');
    if(!this.coop&&this.key==='jeff')this.phase='rematch';
    return true;
  }
  duelContinue(slots=[]){
    if(slots===0)slots=[]; // Earlier clients recorded the continue button as 0.
    if(this.phase!=='duelWon'||!this.upgradeSlots(slots,this.duelUpgrades??0))return false;
    delete this.duelUpgrades;
    this.finishRoom('八神久遠との決着を果たした'+(slots.length?'　／　カードを'+slots.length+'枚強化':''));
    return true;
  }
  rematch(vote){
    if(this.phase!=='rematch'||![0,1].includes(vote))return false;
    if(vote)this.start('kuon');else this.finishRoom('再戦を見送った');
    return true;
  }
  jeffChoice(index){
    if(this.labPending||this.phase!=='battle'||!this.jeff||!Number.isInteger(index))return false;
    const j=this.jeff;
    if(index===-1&&this.awake==='jeff1'&&!j.t.invoke&&!j.choices.length&&j.order.length){
      j.choices.push({kind:'invoke',options:j.order.slice()});return true;
    }
    const ok=jeffKit.choose(this,index);
    if(ok&&!this.coop&&!j.choices.length&&this.phase==='battle'&&this.justiceForced())this.end();
    return ok;
  }
  redraw(){
    if(this.bj?.pending||this.bj?.round)return false;
    if(this.eventPick||this.labPending||this.wheelPending||this.citySwap||this.queen?.choices.length||this.phase!=='battle'||this.supply!=='redraw'||this.redrawn||!this.hand.length||!this.hp)return false;
    this.events=[];this.breakdown=[];this.redrawn=true;
    // The rescue tool occupies a separate slot and never enters the regular deck.
    const rope=this.hand.includes('s2rope'),n=this.hand.length-Number(rope);
    for(const [i,id] of this.hand.splice(0).entries())this.discardCard(id,this.handKeys[i]);
    this.handKeys=[];this.retained=[];this.discounts=[];this.sealedKey=null;
    if(this.duet)this.duet.parts={};
    if(this.jeff)jeffKit.sync(this);
    if(this.owns('kuze_redraw')){this.energy+=2;this.take(n+2)}else this.take(n);
    if(rope)seaCombat.dealRope(this);
    ailments.sync(this);this.check();
    return true;
  }
  enterSector(sector,shuffle){
    if(sector===2&&this.newRoutes&&this.broadcastVersion)this.secondArea??=broadcastKit.area(this.seed);
    if(sector===3&&this.newRoutes&&this.mutationVersion)this.thirdArea??=mutationKit.area(this.seed);
    super.enterSector(sector,shuffle);
    if(this.onMutation)mutationKit.route(this);
    if(this.onBroadcast)broadcastKit.route(this);
  }
  advanceSector(){
    const next=this.sector+1;
    // All players share a map regardless of their personal reward rolls.
    this.enterSector(next,seededOrder({state:(this.seed^Math.imul(next,0x9e3779b9))>>>0}));
    if(next===3){seaKit.mail(this);sectorEvents.arrival(this)}
  }
  meetAlice(){
    if(this.phase!=='map'||this.path.length||this.gifts)return false;
    this.gifts=this.randomOrder(['cards','relic','shared','upgrade','gold','health']).slice(0,3);
    if(this.gifts.includes('relic'))this.giftRelic=this.rollAliceRelic();
    this.phase='alice';
  }
  takeGift(kind){
    if(this.phase!=='alice'||!this.gifts.includes(kind))return false;
    switch(kind){
      case 'cards':case 'shared':
        this.offers=kind==='cards'?this.rewards(.20):this.randomOrder(storyCards);
        this.phase='aliceCards';
        return;
      case 'relic':
        if(!this.acquire(this.giftRelic))return false;
        this.finishRoom('異常物品「'+this.giftRelicName+'」を獲得');
        break;
      case 'upgrade':{
        const slots=this.randomOrder(this.deck.map((id,i)=>i).filter(i=>cards[this.deck[i]].upgrade)).slice(0,2);
        this.giftUpgrades=slots.map(i=>{
          this.deck[i]=cards[this.deck[i]].upgrade;
          return this.deck[i];
        });
        const names=this.giftUpgrades.map(id=>cards[id].name);
        this.finishRoom(names.join('、')+' に強化');
        break;
      }
      case 'gold':this.gold+=100;this.finishRoom('所持金 ＋100 G');break;
      case 'health':this.max+=10;this.hp+=10;this.finishRoom('最大HP・現在HP ＋10');break;
    }
  }
  // Keep encounter effects and inventory in sync, including legacy saves.
  encounterChoice(prefix){
    return this.relics.find(id=>id.startsWith(prefix))?.slice(prefix.length);
  }
  setEncounterChoice(prefix,key){
    this.relics=this.relics.filter(id=>!id.startsWith(prefix));
    if(key)this.relics.push(prefix+key);
  }
  get subaru(){return this.encounterChoice('subaru_')}
  set subaru(key){this.setEncounterChoice('subaru_',key)}
  get berkano(){return this.encounterChoice('berkano_')}
  set berkano(key){this.setEncounterChoice('berkano_',key)}
  get amane(){return this.encounterChoice('amane_')}
  set amane(key){this.setEncounterChoice('amane_',key)}
  get itome(){return this.encounterChoice('itome_')}
  set itome(key){this.setEncounterChoice('itome_',key)}
  get awake(){return this.encounterChoice('kuon_')}
  set awake(key){this.setEncounterChoice('kuon_',key)}
  get starterRelic(){return 'starter_'+(this.queenRules==='forge'?'queenForge':this.key==='koga'?'blood':this.key)}
  snapshot(){
    const {hero,foe,randomOrder,...state}=this;
    return JSON.parse(JSON.stringify({version:1,starterRelics:true,state}));
  }
  static restore(save){
    const {version,state}=JSON.parse(JSON.stringify(save));
    if(version!==1||!state||!Object.hasOwn(heroes,state.key)||!Number.isInteger(state.rng?.state)||!Array.isArray(state.map))throw Error('未対応または破損したセーブデータ');
    const g=Object.assign(Object.create(this.prototype),state);
    if(!save.starterRelics&&!g.owns(g.starterRelic))g.relics.unshift(g.starterRelic);
    g.prepared??=[];
    if(!g.incoming)ailments.reset(g);
    if(g.alcor)alcorKit.migrate(g);
    if(g.key==='rime')rimeKit.migrate(g);
    if(g.bj)sumireKit.updateStarter(g);
    if(g.queenForge)queenForgeKit.migrate(g.queenForge,g.legacyQueenOffenseReplay,g.legacyQueenOrdersReplay,g.legacyQueenPetalsReplay,g);
    if(g.violette&&!g.violette.pending){
      const {record,fired,serial,mask}=g.violette;
      g.violette={...violetteKit.fresh(),record,fired,serial};
      for(const [key,r] of Object.entries(mask||{}))g.violette.mask[key]={r};
      delete g.vAuto;
    }
    if(g.key==='kanade'){
      g.stats.detonated??=0;g.stats.switches??=0;g.stats.finales??=0;
      if(g.phase==='battle')g.duet={...duetKit.fresh(),...g.duet};
    }
    g.acceleratedKeys??=[];g.fixedKeys??=[];g.acceleratedCount??=0;g.infiniteStarts??=0;
    if(g.concert?.live)concertKit.live.migrate(g.concert);
    else if(g.concert)g.concert={...concertKit.fresh(),...g.concert};
    g.delayedHits??=[];g.retained??=[];
    if(g.stage!=null){g.volleyBase??=1;g.volley??=g.volleyBase}
    g.yin??=(g.counter||g.void)?g.stance||0:0;
    g.yang??=(g.counter||g.void)?0:g.stance||0;
    g.yin=Math.min(g.yin,combatRules.stanceLimit);
    g.yang=Math.min(g.yang,combatRules.stanceLimit);
    for(const enemy of g.enemies||[])enemy.frost=Math.min(enemy.frost||0,combatRules.frostLimit);
    delete g.stance;
    g.stats.lineCuts??=0;
    if(g.steam){
      g.steam.weapons??=0;g.steam.generated??=0;g.steam.channeled??=false;
      g.steam.flashCount??=0;
    }
    g.cardSerial??=0;
    g.handKeys??=(g.hand||[]).map(()=>-(++g.cardSerial));
    g.frail??=0;g.difficulty??=0;g.hero=g.legacyQueenPetalsReplay?queenForgeKit.priorHero:g.key==='queen'?queenForgeKit.rules(g.queenRules):heroes[g.key];g.randomOrder=seededOrder(g.rng);
    if(g.key==='concert'&&g.concertRules!=='live')g.hero=concertKit.classicHero;
    if(g.stage!=null)g.foe=g.encounterSpec(g.stage);
    // Older saves may have drained an already empty gate with a temporary copy.
    if(g.phase==='battle'&&g.tide<0&&g.foe?.sluice){g.tide=0;g.extended=false}
    if(g.phase==='battle'&&!g.seaFight)g.seaFight={meal:[],uses:{},later:[],amber:{},types:[],hammer:0,bonus:0};
    if(g.foe?.dagon&&g.phase==='battle'&&g.enemies[0].majesty==null){
      g.enemies[0].majesty=3;
      g.enemies[0].inverted=g.enemies[0].hp*2<=g.enemies[0].max;
      g.currentDamage=0;
    }
    if(g.foe?.genesis&&g.phase==='battle'){
      if(!g.enemies[0].epoch)g.initGenesis(true);
      g.lightChain??=g.turn>1;
      if(!g.lightChain||!g.chainedKeys)g.bindGenesisHand();
    }
    if(g.foe?.infinity&&g.phase==='battle'&&!g.enemies[0].infinityForm){
      const core=g.enemies[0],fraction=core.hp/core.max;
      g.initInfinity();
      core.max=g.infinityMax(1);
      core.hp=Math.ceil(core.max*fraction);
    }
    if(g.foe?.infinity&&g.phase==='battle'){
      const core=g.enemies[0];
      if(core.infinityForm===2&&core.replicaStep==null)g.startReplication(core);
      if(core.infinityForm===3&&core.solidStep==null)g.initTranscendence(core);
      if(core.infinityForm===4&&core.reboots==null)g.initFinalInfinity(core);
      if(core.infinityForm>2)for(const d of g.enemies.slice(1))d.hp=0;
    }
    if(g.foe?.justice&&g.phase==='battle'&&g.enemies[0].justiceStep==null){
      g.initJustice();
      for(const d of g.enemies.slice(1))if(!d.hp)g.inheritJustice(d,true);
      g.awakenJustice();
    }
    if(g.foe?.eden&&g.phase==='battle'&&g.enemies[0].edenStep==null){
      g.enemies.length=1;
      g.target=0;
      g.initEden();
      g.checkWound(g.enemies[0]);
    }
    if(g.foe?.maria&&g.phase==='battle'&&g.enemies[0].mariaStep==null){
      const [core,repair,gun]=g.enemies;
      core.mariaStep=(g.turn-1)%4;
      if(!repair.hp&&!gun.hp)Object.assign(core,{fallenOn:g.turn-1,inherited:repair.device,name:'堕ちた聖母・MARIA',mariaStep:0});
      else for(const d of [repair,gun])if(!d.hp)d.reviveTurn=g.turn+2;
    }
    if(g.foe?.drive&&g.phase==='battle'&&g.enemies[0].output==null)g.initDrive();
    if(g.foe?.command&&g.phase==='battle'&&g.enemies[0].control==null){
      const [core,...devices]=g.enemies;
      core.control=0;
      if(devices.every(d=>!d.hp))Object.assign(core,{errorTurn:g.turn-1,name:'統制不能・ERROR'});
      else if(devices.some(d=>!d.hp))core.dualFrom=g.turn;
      g.assignCommands();
    }
    if(g.foe?.guilty&&g.phase==='battle'&&g.enemies[0].trialStart==null){
      const [core,d]=g.enemies;
      Object.assign(core,{trialStart:g.turn-(g.turn-1)%3,verdicts:0});
      d.breaks=d.hp?0:4;
    }
    if(g.foe?.poles&&g.phase==='battle'&&g.enemies[0].converted==null){
      const [core,amp,wall]=g.enemies;
      core.converted=0;
      if(!amp.hp&&!wall.hp)core.collapseTurn=g.turn-1;
      else g.preparePolarity();
    }
    if(g.foe?.judge&&g.phase==='battle'&&g.enemies[0].verdict==null)g.initJudgment();
    if(g.foe?.nautilus&&g.phase==='battle'&&g.enemies[0].hullTurn==null)g.prepareNautilus();
    if(g.foe?.nereis&&g.phase==='battle'&&g.enemies[0].highRound==null){
      const e=g.enemies[0];
      e.highRound=Number(!!g.extended);e.eternal=e.hp*2<=e.max;
      g.breath=5;g.breathDamage=0;g.blockedWave=true;
      if(g.tide===2)g.give('surface');
    }
    if(g.foe?.brood&&g.phase==='battle'&&g.enemies.length===1)g.prepareBrood();
    if(g.foe?.song&&g.phase==='battle'&&g.enemies[0].songHP==null)g.startSong();
    if(g.foe?.vortex&&g.phase==='battle'){g.vortex??=[];g.vortexFree??=[]}
    if(g.foe?.submarine&&g.phase==='battle'&&g.enemies[0].loadSize==null){
      g.initSubmarine();
      if(g.tide===1)g.give('sonar');
    }
    if(g.stage===17&&g.phase==='battle'&&g.enemies[0].posture==null){
      const e=g.enemies[0];
      e.asura=e.hp*2<=e.max;
      e.posture=e.postureMax=e.asura?45:35;
      e.cycleStart=g.turn;
      e.block=0;
    }
    // Old saves already include the effects. Migrate card locations only.
    if(!g.activePowers){
      g.activePowers=(g.gone||[]).filter(id=>cards[id]?.type==='パワー');
      if(g.gone)g.gone=g.gone.filter(id=>cards[id]?.type!=='パワー');
    }
    for(const id of [...g.activePowers,...g.deck,...g.hand||[],...g.reserve||[],...g.history||[],...g.gone||[]]){
      if(/^merged[0-9]+$/.test(id))mergedIce(Number(id.slice(6)));
      if(typeof id==='string'&&id.includes('~'))void cards[id];
      if(!Object.hasOwn(cards,id))throw Error('カードを復元できません');
    }
    if(g.phase!=='battle')g.activePowers=[];
    if(g.koga)kogaKit.migrate(g);
    if(g.key==='chain'){
      g.maxThrow??=0;
      g.fullAwakening=g.activePowers.some(id=>cards[id].tune.awakenBind);
    }
    // Prior saves already paid the HP cost and applied their instant strength.
    if(g.phase==='battle')g.rageCounters??=g.activePowers
      .filter(k=>(cards[k].base||cards[k].raw||k)==='rage').map(k=>g.rageCounter(k));
    if(g.phase==='battle'){
      g.beast??=g.key==='blood'&&g.hp*2<=g.max;
      const copies=id=>g.activePowers.filter(k=>(cards[k].base||cards[k].raw||k)===id);
      g.dual=Math.max(Number(g.dual||0),copies('dual').length);
      g.blizzard=Math.max(Number(g.blizzard||0),copies('blizzard').length);
      g.boundBonus=Math.max(g.boundBonus||0,copies('power').reduce((a,k)=>a+cards[k].tune.bound,0));
      g.volleyBase=Math.min(g.volleyLimit,Math.max(g.volleyBase,1+copies('chain_万象反転').length));
      if(g.jeff)jeffKit.sync(g);
      g.syncSight();g.sealEclipse();
      // The UI may have saved after the last card, before its animation finished.
      if(!g.coop&&g.justiceForced())g.end();
    }
    if(g.vials?.loot)g.finishLoot();
    return g;
  }
  // Derive the formation from the route, independently of deck and map RNG.
  formation(stage){
    const sector=this.sector||1;
    const fights=this.path.filter(id=>this.map[id].type==='fight').length;
    if(this.singleOpening&&sector===1&&fights===1)return {ids:[stage],count:1};
    const order=seededOrder({state:this.seed^Math.imul(sector,0x937ab651)^Math.imul(this.node.id+1,0x85ebca6b)});
    const count=enemyRules.groupSize(fights,Math.floor(order.random()*100));
    const bodies=sector===3?Math.ceil(count/2):count;
    const ids=Array(bodies).fill(stage);
    if(bodies>1&&order.random()<.5){
      const pool=enemyRules.encounters.flatMap((s,i)=>s.kind==='fight'&&(s.sector||1)===sector&&i!==stage?[i]:[]);
      ids.splice(1,bodies-1,...order(pool).slice(0,bodies-1));
    }
    return {ids,count};
  }
  buildGroup({ids,count}){
    // Sector 3 counts devices in the formation size, but only bodies need to fall.
    const hpRate=(this.foe.sector===3?[0,1,.86,.50,.35]:[0,1,.65,.45,.35])[count];
    const attackRate=(this.foe.sector===3?[0,1,.75,.55,.45]:[0,1,.6,.45,.35])[count];
    const template=this.enemies[0];
    const group=ids.map((stage,i)=>{
      const spec=enemyRules.encounters[stage];
      const base=spec.sector?spec.hp+Math.max(0,this.floor-1)*spec.hpPerFloor:
        this.first?spec.hp:Math.ceil(34+this.floor*4.4+(spec.extra||0));
      const max=Math.ceil(base*this.enemyHPFactor*hpRate);
      const label=ids.length>1?' '+'ABCD'[i]:'';
      return {...template,stage,i,name:spec.name+label,hp:max,max,attackRate};
    });
    for(let owner=0;owner<count-ids.length;owner++){
      const head=group[owner], device=enemyRules.encounters[head.stage].devices[0];
      const max=Math.ceil(head.max*.20);
      group.push({...head,device,owner,aliveAtStart:true,hp:max,max,i:group.length,
        name:device+'装置'+(ids.length>1?' '+'AB'[owner]:'')});
    }
    this.enemies=group;
  }
  // The map also contains unchosen branches. Only visited elite rooms
  // consume a place in this area's cycle, including on a restored route.
  routeStage(node){
    const assigned=n=>n.mutationStage??n.broadcastStage??n.railStage??n.stage;
    const stage=assigned(node);
    if(node.type!=='elite'||this.legacyEliteReplay)return stage;
    if(this.path.includes(node.id))return node.stage;
    const sector=this.sector||1;
    const pool=node.railStage?railKit.elite:node.broadcastStage?broadcastKit.elite:node.mutationStage?mutationKit.elite:
      enemyRules.encounters.flatMap((s,i)=>s.kind==='elite'&&(s.sector||1)===sector?[i]:[]);
    if(pool.length<2||!pool.includes(stage))return stage;
    const seen=new Set();
    let last;
    for(const id of this.path){
      const room=this.map[id];
      if(room.type!=='elite'||!pool.includes(room.stage))continue;
      last=room.stage;
      seen.add(last);
      if(seen.size===pool.length)seen.clear();
    }
    // Even at the start of a new cycle avoid an immediate rematch.
    if(!seen.size&&last!=null)seen.add(last);
    if(!seen.has(stage))return stage;

    // Preserve valid choices on parallel lanes. A separate seed keeps
    // previews, teammates and actual visits in sync without consuming RNG.
    const row=this.map.filter(n=>n.floor===node.floor&&n.type==='elite');
    const reserved=row.map(assigned);
    const order=seededOrder({state:this.seed^Math.imul(sector,0x454c4954)^Math.imul(node.floor,0x85ebca6b)});
    const remaining=order(pool.filter(id=>!seen.has(id)));
    const free=remaining.filter(id=>!reserved.includes(id));
    const slot=row.filter(n=>seen.has(assigned(n))).indexOf(node);
    return free[slot]??remaining[slot%remaining.length];
  }
  startEncounter(stage){
    if(!this.formationVersion)return this.start(stage,true);
    const id=formationRules.choose(this);
    this.node.lineup=id;
    if(this.onRailway||this.onBroadcast||this.onMutation){
      const pool=this.onRailway?railKit.normal:this.onBroadcast?broadcastKit.normal:mutationKit.normal;
      this.node.stage=pool[Number(id.slice(-2))-1];
      return this.start(this.node.stage,true);
    }
    this.node.stage=formationRules.sets[id].members[0].stage;
    return this.startFormation(id);
  }
  startFormation(id){
    const s=formationRules.sets[id];
    this.start(s.members[0].stage,true,id);
  }
  // Alternate areas reuse the route slots, but have their own combat rules.
  get formationInfo(){return this.foe?.rail||this.foe?.broadcast||this.foe?.mutation?undefined:formationRules.sets[this.lineup]}
  start(stage,fromRoute=false,lineup=null){
    if(zenKit.beforeBoss(this,stage))return;
    delete this.supportTurn;delete this.reborn;
    delete this.labPending;delete this.labTrial;
    delete this.labEggs;delete this.radio;delete this.lineup;delete this.theft;delete this.formationSeal;delete this.sealNext;
    this.analysisLoss=0;this.jellyHits=0;
    const reflection=stage==='zenMirror'&&!this.zenShadow&&(!this.coop||this.zen?.reflect)?
      zenMirror.spawn(this,Run):null;
    this.drop=null;
    this.redrawn=false;this.firstPower=true;this.firstAttack=true;
    this.alicePageUsed=this.aliceFlowerUsed=this.aliceTeaReady=false;
    ailments.reset(this);
    this.foe=this.encounterSpec(stage);
    this.cityEncore=0;delete this.citySwap;
    this.railBattle={};delete this.railNoise;delete this.railPurse;delete this.railPayout;
    if(this.cityStored&&this.sector===1&&this.node?.type==='boss'){
      this.cityFirst=cards[this.cityStored].upgrade;this.deck.push(this.cityFirst);delete this.cityStored;
    }
    const {name,kind,pair,extra=0,finalHP}=this.foe;
    const count=this.foe.heads?.length??this.foe.members?.length??(pair?2:1);
    const baseHp=this.foe.infinity?this.infinityHealth().body[0]:
      this.bossHPVersion&&this.foe.soloHP?this.foe.soloHP:
      this.foe.city?this.foe.hp:this.foe.sector?this.foe.hp+Math.max(0,this.floor-1)*this.foe.hpPerFloor:!this.floor||this.first?this.foe.hp:kind==='boss'?finalHP:
      Math.ceil(((this.elite?74:34)+this.floor*(this.elite?5.5:4.4)+extra)/count);
    // JUSTICE uses a fixed solo HP total even at A8+. Its devices keep their own HP scaling.
    const soloJustice=this.bossHPVersion&&!this.coop&&(this.partySize||1)===1&&!this.legacyJusticeBalanceReplay&&this.foe.justice?.solo;
    const hp=soloJustice?soloJustice.hp:stage==='zenMirror'?(this.zenShadow?1000000:this.zen?.mirrorHP||zenMirror.hp(this)):Math.ceil(baseHp*this.enemyHPFactor);
    const bonus=this.floor>=10?1:this.floor>1&&this.floor<5?-1:0;
    this.attackBonus=(kind==='boss'||this.foe.sector||this.foe.city?0:bonus)+(this.ascension?0:this.difficulty);
    Object.assign(this,{stage,phase:'battle',turn:0,hand:[],draw:this.randomOrder(this.deck),
      acceleratedKeys:[],fixedSlots:[],fixedKeys:[],acceleratedCount:0,infiniteStarts:0,retained:[],delayedHits:[],nextShield:0,fullCarry:false,prepared:[],discard:[],gone:[],activePowers:[],wheelPending:0,power:0,volleyBase:1,volley:1,echo:0,boundBonus:0,events:[],
      beast:this.key==='blood'&&this.hp*2<=this.max,
      blood:0,bloodSpent:0,heartCounters:[],strength:0,rageCounters:[],roar:0,carry:false,block:0,frail:0,
      reserve:[],sight:[],debt:0,drawDebt:0,blizzard:0,
      yin:0,yang:0,cardSerial:0,handKeys:[],counter:0,dual:0,void:false,
      enemies:Array.from({length:count},(_,i)=>({
        name:this.foe.members?.[i]??name+(pair?' AB'[i+1]:''),hp,max:hp,block:0,bind:0,str:0,i,
        frost:0,wound:0,weak:0,down:0
      }))});
    sectorCombat.setup(this);
    if(this.foe.rematch){
      const base=this.replayKuonHP??this.foe.hp;
      const max=Math.ceil((base+1600*((this.partySize||1)-1))*this.ascentHPFactor);
      Object.assign(this.enemies[0],{hp:max,max,form:1,step:0,block:40,drank:0,pendingStr:0});
    }
    if(this.key==='chain'){this.maxThrow=0;this.fullAwakening=false}
    if(this.awake==='blood0')this.strength=2;
    if(this.awake==='blood1'){this.beast=true;this.strength=3}
    if(this.awake==='eye1')this.yin=this.yang=3;
    if(this.foe.dagon){
      Object.assign(this.enemies[0],{majesty:3,inverted:false});
      this.tidalGrant=this.tidalCarry=0;
    }
    if(this.foe.nereis){
      this.breath=5;
      this.enemies[0].highRound=0;
    }
    if(this.foe.song)this.startSong();
    if(this.foe.heads){
      // Split the encounter's floor bonus rather than applying it twice.
      const bonus=baseHp-this.foe.hp;
      for(const e of this.enemies){
        const head=this.foe.heads[e.i];
        e.name=head.name;
        e.hp=e.max=Math.ceil((head.hp+Math.floor((bonus+1-e.i)/2))*this.enemyHPFactor);
      }
    }
    if(this.foe.broadcast){delete this.tide;delete this.extended}
    else if(this.foe.sector===2){this.tide=0;this.extended=false}
    if(this.foe.submarine)this.initSubmarine();
    if(this.foe.vortex){this.vortex=[];this.vortexFree=[]}
    if(stage===17)Object.assign(this.enemies[0],{posture:35,postureMax:35});
    if(this.foe.wings){
      const max=Math.ceil(this.foe.wingHP*this.ascentHPFactor);
      for(const name of this.foe.wings){
        this.enemies.push({...this.enemies[0],i:this.enemies.length,name,device:name,wing:true,hp:max,max});
      }
    }
    if(this.ascent===10&&!this.legacyFirstBossA10Replay&&[4,15,16,17].includes(stage)){
      const core=this.enemies[0];
      core.a10Active=true;
      core.a10Strength=0;
      if(stage===4)core.a10Rubble=0;
      if(stage===17)core.a10Plate=15;
    }
    if(this.ascent===10&&!this.legacySeaBossA10Replay&&[32,33,34,35].includes(stage)){
      const core=this.enemies[0];
      core.seaA10=true;
      core.deepGuard=Math.floor(core.max*15/100);
    }
    if(this.foe.mutation)mutationKit.build(this);
    else if(this.foe.broadcast)broadcastKit.build(this);
    else if(this.foe.rail)railKit.build(this);
    else if(lineup)formationRules.build(this,lineup);
    else if(fromRoute&&this.groupEncounters&&kind==='fight')this.buildGroup(this.formation(stage));
    else if(this.foe.genesis)this.initGenesis();
    else if(this.foe.judge)this.initJudgment();
    else if(this.foe.guilty){
      const core=this.enemies[0],max=Math.ceil(this.foe.guilty.deviceHP*this.enemyHPFactor);
      this.enemies.push({...core,i:1,name:'処刑装置',device:'処刑',hp:max,max,breaks:0});
      Object.assign(core,{trialStart:1,verdicts:0});
    }
    else for(const device of this.foe.devices||[]){
      // Balance device durability independently of the core's HP.
      const deviceRate=this.foe.sector===3&&kind==='fight' ? .20 : .26;
      const fixedHP=this.foe.justice?.deviceHP[this.enemies.length-1]??this.foe.maria?.deviceHP[this.enemies.length-1]??this.foe.drive?.deviceHP??this.foe.command?.deviceHP??this.foe.poles?.deviceHP;
      const max=fixedHP?Math.ceil(fixedHP*this.enemyHPFactor):
        kind==='boss'?Math.ceil(Math.ceil(340*this.enemyHPFactor)*.16):Math.ceil(hp*deviceRate);
      this.enemies.push({...this.enemies[0],device,aliveAtStart:true,hp:max,max,i:this.enemies.length,name:device+'装置'});
    }
    if(this.foe.maria)this.enemies[0].mariaStep=0;
    if(this.foe.drive)this.initDrive();
    if(this.foe.command)this.enemies[0].control=0;
    // Devices copy the initial stats above. Opening defenses belong to the core only.
    if(this.foe.sector===3){
      if(this.foe.justice){
        this.initJustice();
        this.enemies[0].block=40;
        if(soloJustice)for(const e of this.enemies)e.attackRate=soloJustice.attackRate;
      }
      if(this.foe.eden){this.initEden(!this.legacyEdenReplay);this.enemies[0].block=50}
      if(this.foe.infinity){this.initInfinity();this.enemies[0].spectral=true}
      if(this.ascent===10&&!this.legacyFinalBossA10Replay&&[50,51,52,53].includes(stage))this.enemies[0].a10Seals=3;
    }
    if(this.owns('gauntlet'))this.strength++;
    this.dexterity=Number(this.owns('shoes'))-(this.owns('starter_violette')?3:0);
    if(this.owns('starter_sumire')&&sumireKit.oldStarter(this))this.dexterity-=2;
    if(this.amane==='training'){this.strength+=2;this.dexterity+=2}
    seaCombat.init(this);
    zenCombat.init(this);
    if(reflection){
      if(this.coop)this.zenMirror=reflection;
      else this.enemies[0].mirror=reflection;
    }
    this.applyOpeningDebuffs();
    this.target=0;this.received=0;this.selfLoss=0;this.breakdown=[];
    if(this.owns('s1_force')){
      this.hp=Math.max(0,this.hp-3);
      if(!this.hp&&!this.coop){this.phase='lost';this.note='力の契約書の代償';return}
    }
    this.finishBattleSetup();
  }
  finishBattleSetup(){
    // The party settles defeat after every seat has paid its opening cost.
    if(this.coop&&!this.hp){
      const source=this.revivalSource();
      if(source){
        this.revivePlayer(source);
        this.fullCarry=!!this.block; // Keep the device's block through the first turn reset.
      }else{
        this.energy=this.played=0;this.history=[];this.discounts=[];
      }
    }
    sectorCombat.ready(this);
    const opening=[];
    if(this.priority!=null){
      const index=this.draw.indexOf(this.deck[this.priority]);
      if(index>=0){
        // Preserve a supply reservation even when all five normal draws are booked.
        const queue=this.zenBattle?.orders[1]||opening;
        queue.unshift(this.draw.splice(index,1)[0]);
      }
    }
    if(this.cityFirst){
      const j=this.draw.indexOf(this.cityFirst);
      if(j>=0)opening.unshift(this.draw.splice(j,1)[0]);
      delete this.cityFirst;
    }
    this.draw.push(...opening.reverse());
    this.debt=-this.boost;this.drawDebt=-2*this.boost;this.boost=0;
    if(this.key==='elias')eliasKit.fresh(this);
    if(this.key==='steam')steamKit.fresh(this);
    if(this.key==='rime')this.rime=rimeKit.fresh();
    if(this.key==='sumire')this.bj=sumireKit.fresh(this);
    if(this.key==='violette')this.violette=violetteKit.fresh();
    if(this.key==='alcor')this.alcor=alcorKit.fresh();
    if(this.key==='kanade')this.duet=duetKit.fresh();
    if(this.queenRules==='forge')this.queenForge=queenForgeKit.fresh(this.legacyQueenPetalsReplay,this.legacyQueenEvolutionReplay,this.legacyQueenBalanceReplay);
    else if(this.key==='queen')this.queen=queenKit.fresh();
    if(this.key==='concert')this.concert=this.concertRules==='live'?concertKit.live.fresh(this):concertKit.fresh();
    if(this.key==='yato')this.yato=yatoKit.fresh();
    if(this.key==='koga')kogaKit.start(this);
    if(this.awake==='kanade2')this.duet.res=3;
    if(this.awake==='alcor0'){this.alcor.invasion=60;this.alcor.ashCount=4}
    if(this.key==='jeff'){
      jeffKit.start(this);
      if(this.hp&&this.awake==='jeff2'){
        this.jeff.selected=0;
        const options=this.draw.map((id,i)=>cards[id].type==='パワー'?i:-1).filter(i=>i>=0);
        if(options.length){this.jeff.choices.push({kind:'opening',options});return}
      }
    }
    this.begin();
  }
  applyOpeningDebuffs(){
    for(const e of this.enemies){
      if(this.owns('siren'))this.debuff(e,'down',1);
      if(this.owns('solvent'))this.debuff(e,'weak',2);
    }
  }
  get handLimit(){
    const extra=this.stage===16?'moonRead':this.stage===17?'fatalStrike':this.foe?.sluice?'sluice':this.foe?.submarine?'sonar':this.foe?.nereis?'surface':this.foe?.eden?'edenAccess':null;
    const returns=this.vortexFree?.filter(key=>this.handKeys.includes(key)).length||0;
    const release=this.koga&&this.hand.includes(kogaKit.smashCard)?1:0;
    const airSlot=this.radio?.key!=null&&this.handKeys.includes(this.radio.key);
    return (this.owns('bag')?12:10)+Number(airSlot)+release+Number(extra!==null&&this.hand.includes(extra))+returns+Number(!!this.hand?.includes('s2rope'));
  }
  // Only undo the bonus granted by this encounter. Normal phase gains and
  // other sources of the same ailment survive a partial or full release.
  releaseFirstBossA10(team=queenKit.party(this)){
    const [e,judgment,mercy]=this.enemies;
    if(!e.a10Active)return;
    e.str-=e.a10Strength;
    e.a10Strength=0;
    if(this.stage!==15||!judgment.hp){
      const id=this.stage===4?'a10Debris':this.stage===16?'a10Confusion':null;
      for(const p of team)ailments.clearA10(p,id);
    }
    if(this.stage===15&&(judgment.hp||mercy.hp))return;
    e.a10Active=false;
    if(this.stage===17)e.a10Plate=0;
    delete e.a10MoonGuard;
    for(const p of team)p.events.push([0,'A10 解除','down']);
  }
  losePlate(e){
    if(--e.a10Plate===0)this.releaseFirstBossA10();
  }
  firstBossA10Action(team,index){
    const [e,judgment,mercy]=this.enemies;
    const heal=n=>{
      const gain=Math.min(n,e.max-e.hp);
      e.hp+=gain;
      if(gain)for(const p of team)p.events.push([0,'回復 ＋'+gain,'shield']);
    };
    const grow=cap=>{
      if(e.a10Strength>=cap)return;
      const gain=this.enemyStrength(1,team);
      e.a10Strength+=gain;e.str+=gain;
      if(gain)for(const p of team)p.events.push([0,'筋力＋'+gain,'strength']);
    };
    const weaken=()=>{
      for(const p of team){
        const before=p.down;
        ailments.inflict(p,{id:'down',count:1,label:'脱力1'});
        if(p.down>before)p.a10Down=p.down-before;
      }
    };
    switch(this.stage){
      case 4:
        if(index===0)for(const p of team)ailments.inflict(p,{id:'a10Debris',pile:'discard',count:2});
        if(index===3)heal(Math.min(30,10*this.enemies.filter(d=>d.device==='瓦礫'&&d.hp).length));
        break;
      case 15:
        if(judgment.hp&&this.turn%2===0)weaken();
        if(mercy.hp)heal(10);
        if(judgment.hp&&mercy.hp)grow(4);
        break;
      case 16:
        if(index===0)weaken();
        if(index===1)for(const p of team)ailments.inflict(p,{id:'a10Confusion',pile:'discard',count:1});
        if(index===2)grow(3);
        if(index===3){
          heal(25);
          if(e.block)e.a10MoonGuard=true;
        }
        break;
      case 17:{
        const guard=this.enemyGuard(e,e.a10Plate,team);
        e.block+=guard;
        if(guard)for(const p of team)p.events.push([0,'プレート ＋'+guard,'shield']);
        this.losePlate(e);
        if(e.a10Active&&this.turn%2===0)grow(3);
        break;
      }
    }
  }
  breakPosture(e,n,label){
    if(!e.hp||!n||e.brokenOn!=null)return;
    e.posture=Math.max(0,e.posture-n);
    this.events.push([e.i,label+' −'+n,'down']);
    if(e.posture)return;
    e.brokenOn=this.turn;
    // Only the maximum grows. The shared gauge stays empty until recovery.
    if(!this.legacyGaiusReplay)e.postureMax=Math.min(e.postureMax+5,(e.asura?45:35)+15);
    e.block=0;e.parrying=false;
    if(e.a10Active)this.releaseFirstBossA10();
    this.events.push([e.i,'体勢崩壊','down']);
    if(this.resolvingCard)this.grantFatalStrike(e);
  }
  grantFatalStrike(e){
    if(e.fatalGranted)return;
    e.fatalGranted=true;
    this.handKeys[this.hand.length]=-(++this.cardSerial);
    this.hand.push('fatalStrike');
  }
  get moonPhase(){return this.stage===16?(this.enemies[0].moon??(this.turn-1)%4):-1}
  nextMoon(skip=this.enemies[0].skipMoon){
    const e=this.enemies[0];
    const advance=i=>i===4?3:i===2&&(e.moonAwake||e.hp*2<=e.max)?4:(i+1)%4;
    const next=advance(this.moonPhase);
    return skip?advance(next):next;
  }
  moonDamage(n){
    const phase=this.moonPhase;
    return phase===0?Math.floor(n/2):phase===2?Math.floor(n*1.5):n;
  }
  canUpgrade(index){
    return this.phase==='rest'&&this.restUsed!=='upgrade'&&Number.isInteger(index)&&!!cards[this.deck[index]]?.upgrade;
  }
  upgrade(index){
    if(!this.canUpgrade(index))return false;
    const upgraded=cards[this.deck[index]].upgrade;
    this.deck[index]=upgraded;
    this.completeRest('upgrade','「'+cards[upgraded].name+'」に強化');
    return true;
  }
  generate(id,n){
    for(let i=0;i<n;i++)if(this.give(id)===false)break;
  }
  removePileCard(source,index){
    if(this.steam&&(source==='discard'||source==='draw'))steamKit.leave(this,source,index);
    return this[source].splice(index,1)[0];
  }
  discardCard(id,handKey){
    if(handKey!=null&&this.radio?.key===handKey)return;
    if(handKey!=null)id=sectorCombat.unplayed(id);
    if(this.zenBattle)id=zenCombat.original(this,id);
    if(id==='s2rope')return;
    if(cards[id]?.owner==='rime'&&cards[id].temporary)return;
    if(cards[id]?.temporary&&cards[id].owner==='sumire'){if(this.bj)sumireKit.drop(this,id);return}
    if(this.elias)eliasKit.discard(this,id);
    else if(this.steam)steamKit.discard(this,id,steamKit.fromHand(this,id,handKey));
    else this.discard.push(id);
  }
  give(id){
    if(steamKit.generated(id))return false;
    if(this.alcor)id=alcorKit.form(this,id);
    if(cards[id]?.ice){
      if(this.key!=='ice'||this.reserve.length>=iceLimit)return false;
      if(this.awake==='ice0'&&iceIds.includes(id)){
        id=iceIds[Math.min(iceIds.length-1,iceIds.indexOf(id)+1)];
        if(!this.extraIce&&this.reserve.length+1<iceLimit){this.reserve.push(id);this.extraIce=true}
      }
      this.reserve.push(id);
      this.events.push([-1,'create','sfx']);
      return true;
    }
    const extraSlot=(this.koga&&id===kogaKit.smashCard||id==='bjFree'&&this.bj||id==='s2rope'&&this.stage==='wreck'||id==='surface'&&this.foe.nereis||id==='sluice'&&this.foe.sluice||id==='sonar'&&this.foe.submarine)&&!this.hand.includes(id);
    if(this.hand.length>=this.handLimit&&!extraSlot&&id!=='edenAccess'){this.discardCard(id);return}
    this.handKeys[this.hand.length]=-(++this.cardSerial);
    this.hand.push(id);
    if(cards[id]?.ailment)sectorCombat.received(this,id);
    if(this.steam?.returning)steamKit.trackHand(this,id);
    if(this.rime&&(id===rimeKit.slash||id===rimeKit.finish))rimeKit.sync(this);
  }
  isAccelerated(i){
    return this.acceleratedKeys?.includes(this.handKeys[i])||false;
  }
  returnDiscardToDeck(other=[]){
    if(this.steam)return steamKit.shuffle(this,other);
    const pageDraw=this.discard.length>0&&!this.alicePageUsed&&this.owns('alicePage');
    this.prepared=[];
    if(this.bj){
      this.bj.order=[];
      other=other.filter(id=>{
        if(cards[id]?.owner!=='sumire'||!cards[id].temporary)return true;
        sumireKit.drop(this,id);return false;
      });
    }
    this.draw=this.randomOrder(other.concat(this.discard.splice(0)));
    if(pageDraw){
      this.alicePageUsed=true;
      this.energy++;
    }
    return pageDraw;
  }
  // Discounts belong to a particular hand slot. Opening draws and relics never trigger time stop.
  take(n,source='deal'){
    if(this.eventPick?.kind==='cut'){this.eventPick.draws.push([n,source]);return}
    if(this.bj?.pending?.kind==='recover'){
      (this.bj.pending.draws??=[]).push([n,source]);return;
    }
    if(this.elias&&eliasKit.replaceDraw(this,n))return;
    const outerDraw=this.steam&&!this.steam.drawing;
    if(outerDraw)this.steam.drawing=true;
    const effects=[];
    let pageDraw=false;
    while(n-- && this.hand.length<this.handLimit){
      if(!this.draw.length&&this.steam?.refill)break;
      if(!this.draw.length&&sectorCombat.film(this,n+1,source))break;
      if(!this.draw.length){if(this.returnDiscardToDeck())pageDraw=true;}
      if(!this.draw.length) break;
      const airDraw=this.radio?.drawSlot===this.draw.length-1;
      const id=this.steam?this.removePileCard('draw',this.draw.length-1):this.draw.pop(),slot=this.hand.length;
      this.prepared.pop();
      if(airDraw)broadcastKit.redrawCopy(this,id);
      if(this.bj)sumireKit.drawn(this,id);
      if(this.jeff&&cards[id].weapon!=null){jeffKit.drawWeapon(this,cards[id].weapon);continue}
      if(!airDraw)this.give(id);
      if(this.hand.length>slot){
        this.handKeys[slot]=this.cardSerial;
        if(!airDraw&&cards[id].ailment)effects.push(id);
      }
      const timeStop=source==='card'&&cards[id].timeStop;
      if(this.hand.length>slot&&(source==='infinity'||timeStop)){
        this.acceleratedKeys=this.acceleratedKeys.concat(this.handKeys[slot]);
      }
      if((source==='infinity'||source==='card'&&this.bossPower==='ETERNITY')&&this.hand.length>slot){
        this.discounts[slot]=cards[id].cost;
      }else if(timeStop&&this.hand.length>slot){
        this.discounts[slot]=Math.max(0,cards[id].cost-cards[id].tune.stopCost);
      }
    }
    // Resolve a batch after all its draws so even the first confusion has a target.
    for(const id of effects)ailments.drawEffect(this,id);
    // Relic draws do not inherit discounts or time stop from the triggering card.
    if(pageDraw)this.take(2);
    if(outerDraw){
      delete this.steam.drawing;
      if(!this.steam.dealing)steamKit.refill(this);
    }
  }
  // The opening HP budget and the boss's individual effect expire independently.
  // Keep counters on the body so saves and damage previews include them.
  releaseSeaBossA10(e){
    if(!e.seaA10)return;
    e.seaA10=false;
    if(this.foe.brood)for(const p of queenKit.party(this))ailments.clearA10(p,'a10Infection');
    this.events.push([0,'A10 固有効果解除','down']);
  }
  seaDamagePercent(e){
    if(e.seaBreakTurn===this.turn)return 200;
    if(this.tide===2&&e.seaBonus)return 100+e.seaBonus;
    if(!e.seaA10)return 100;
    if(this.foe.brood){
      const alive=this.enemies.filter(x=>x.device==='眷属'&&x.hp).length;
      if(this.tide===2)return alive?100:150;
      return 100-alive*(this.tide===0?40:20);
    }
    if(this.foe.dagon){
      if(this.tide===0)return 100-15*e.majesty;
      if(this.tide===2)return [200,150,130,120,110,100][e.majesty];
    }
    return 100;
  }
  beginSeaBossA10(e){
    // Repeated high-tide turns share one opportunity to surface.
    if(e.seaTide===this.tide)return;
    e.seaTide=this.tide;
    if(this.tide===0)delete e.seaBonus;
    if(e.deepGuard!=null){
      if(this.tide===1)e.deepGuard=Math.floor(e.max*25/100);
      if(this.tide===2){
        delete e.deepGuard;
        this.events.push([0,'深海の守護 解除','down']);
        if(e.pendingHowl){
          delete e.pendingHowl;
          kogaKit.winHowl(this);
        }else if(e.wound)this.checkWound(e);
        if(!e.hp)return;
      }
    }
    if(!e.seaA10)return;
    const guard=n=>{
      const gain=this.enemyGuard(e,n);
      e.block+=gain;
      if(gain)this.events.push([0,'防御 ＋'+gain,'shield']);
    };
    if(this.foe.brood){
      if(this.tide===0)ailments.inflict(this,{id:'a10Infection',pile:'discard',count:2});
      if(this.tide===2&&this.enemies.slice(1).every(x=>!x.hp)){
        e.seaBonus=50;
        this.releaseSeaBossA10(e);
      }
    }else if(this.foe.nereis){
      if(this.tide===0){
        ailments.inflict(this,{id:'down',count:2,label:'脱力2'});
        ailments.inflict(this,{id:'frail',count:2,label:'弱体2'});
        ailments.inflict(this,{id:'a10Confusion',pile:'discard',count:2});
      }else if(this.tide===1){
        guard(30);
        ailments.inflict(this,{id:'dexPenalty',count:2,label:'敏捷−2'});
      }else{
        // The two-turn penalties and rising-tide dexterity loss have expired.
        ailments.clearA10(this,'a10Confusion');
        e.seaBonus=50;
        e.surfacingDamage=0;
      }
    }else if(this.foe.nautilus){
      if(this.tide===0)e.seaPlate=30;
      if(this.tide===1){
        guard(e.seaPlate*2);
        e.seaPlate=0;
      }
    }else if(this.foe.dagon&&this.tide===1)guard(e.majesty*10);
  }
  recoverBreath(n){
    const gain=Math.min(n,5-this.breath);
    this.breath+=gain;
    if(gain)this.events.push([-1,'呼吸＋'+gain,'shield']);
  }
  finishBreath(next,baptism){
    if(this.blockedWave)this.recoverBreath(1);
    this.breath-=this.tide;
    if(baptism||this.breath<=0){
      const lost=this.lose(10);
      this.drawDebt++;
      this.breath=2;
      this.events.push([-1,'溺水 −'+lost+' ・ ドロー−1','hit']);
    }
    if(next!==0)return;
    this.breath=5;
    // A retained or displaced copy expires before the next low tide.
    this.fixedSlots=this.fixedSlots.filter(i=>this.hand[i]!=='surface')
      .map(i=>i-this.hand.slice(0,i).filter(id=>id==='surface').length);
    for(const pile of ['hand','draw','prepared','discard','gone','reserve']){
      this[pile]=this[pile].filter(id=>id!=='surface');
    }
  }
  prepareBrood(){
    const [core]=this.enemies,b=this.foe.brood;
    if(!this.tide){
      this.target=0;
      for(const i of [1,2]){
        this.sight[i]=null;
        for(const member of queenKit.party(this))queenKit.forget(member,i);
        if(this.duet)this.duet.marks[i]=0;
      }
    }
    // Allies share the formation. Grow it only once per round.
    if(core.broodTurn===this.turn)return;
    core.broodTurn=this.turn;
    core.cradle ||= core.hp*2<=core.max;
    core.awakeCradle=core.cradle;
    const age=Math.min(2,this.tide+Number(core.awakeCradle));
    if(!this.tide||this.enemies.length===1){
      const order=seededOrder({state:this.seed^Math.imul(this.turn,0x85ebca6b)});
      for(const [j,species] of order([0,1,2]).slice(0,2).entries()){
        this.enemies[j+1]={i:j+1,device:'眷属',species,max:0,hp:0,block:0,str:0,
          bind:0,frost:0,wound:0,weak:0,down:0,taken:0,largest:0};
      }
    }
    for(const e of this.enemies.slice(1)){
      if(e.max&&!e.hp)continue;
      e.age=age;
      e.name=b.names[e.species]+'・'+b.ages[age];
      const max=Math.ceil(b.hp[age]*(core.broodScale||1)*this.ascentHPFactor);
      e.hp+=max-e.max;
      e.max=max;
    }
  }
  reverseLife(e){
    const [core]=this.enemies,b=this.foe.brood;
    if(e.reversed||!core.hp)return;
    e.reversed=true;
    core.rage=(core.rage||0)+b.rage[e.age];
    this.events.push([0,'母性本能＋'+b.rage[e.age],'strength'],[0,'生命の逆流','down']);
    this.applyDamage(core,b.reverse[e.age],true);
    if(core.hp&&core.cradle&&this.enemies.slice(1).every(x=>x.reversed)){
      core.block=core.rage=0;
      core.weak+=2;
      this.events.push([0,'母体崩壊 ・ 弱体＋2','down']);
    }
  }
  consumeBrood(team){
    const [core,...brood]=this.enemies;
    if(!core.hp)return;
    for(const e of brood)if(e.hp){
      if(e.species===0)core.str+=this.enemyStrength(2,team);
      if(e.species===1)core.hp=Math.min(core.max,core.hp+30);
      if(e.species===2&&!queenKit.buffProhibited(team)){core.max+=20;core.hp+=20;}
      e.hp=0;
      for(const p of team)p.events.push([0,'捕食 ・ '+this.foe.brood.meals[e.species],'strength']);
    }
  }
  begin(){
    this.wheelPending=0;
    if(this.queenForge)queenForgeKit.turn(this.queenForge,this.legacyQueenOrdersReplay);
    if(this.jeff){jeffKit.sync(this);jeffKit.turn(this)}
    this.turn++;this.cutsNow=this.frostNow=0;
    if(this.railBattle?.glass)railEventKit.returnGlass(this);
    if(!sectorCombat.beforeTurn(this))this.beginAfterEvent();
  }
  beginAfterEvent(){
    if(this.foe.mutation&&mutationKit.hasOpening(this)){
      mutationKit.unlock(this);
      // Resolve lethal deferred damage before presenting a trial or
      // triggering draws. A second party member may see an already dead core.
      if(this.defeated()){this.check();return}
      if(this.stage==='mtB1'&&mutationKit.trialAt(this.turn)){
        this.labPending=this.turn;
        this.played=0;
        return;
      }
    }
    this.beginAfterTrial();
  }
  get labLifeSupport(){return mutationKit.hasOpening(this)&&this.turn<4}
  deferLabVictory(){
    if(!mutationKit.hasOpening(this))return false;
    const s=mutationKit.state(this);
    // A special victory applies to the entire encounter, including the
    // brain inside an unawakened host. Keep the claim if the host changes.
    if(!this.labLifeSupport){s.wonByHowl=true;return false}
    s.victoryT4??=queenKit.party(this).indexOf(this);
    this.events.push([0,'4ターン目に特殊勝利','down']);
    return true;
  }
  labChoice(id){
    if(!mutationKit.treatment(this,id))return false;
    this.beginAfterTrial();
    return true;
  }
  // Trigger once per physical play, after all repeats. The hand keys identify
  // individual free copies even when another card with the same id is played.
  invokeOracle(id){
    const turn=this.supportTurn;
    if(!turn||turn.invoked||!this.hp||!this.owns('subaru_'+id))return false;
    turn.invoked=true;
    this.events.push([-1,supportCatalog['subaru_'+id].name,'strength']);
    return true;
  }
  supportCard(c,paid){
    const turn=this.supportTurn;
    if(!turn)return;
    const attack=c.type==='攻撃',skill=c.type==='スキル';
    const previous=turn.last,same=turn.paid===paid;
    turn.last=attack||skill?c.type:null;
    turn.paid=paid;
    if(attack)turn.attack=true;
    if(skill)turn.skill=true;
    if(turn.invoked||!this.hp||!this.hasActiveEnemies())return;
    if(attack&&turn.skill&&this.invokeOracle('light')){
      const target=this.enemies.filter(e=>e.hp>0).sort((a,b)=>a.hp-b.hp)[0];
      if(target)this.hurt(target,24,false,'effect');
    }else if(skill&&turn.attack&&this.invokeOracle('grace')){
      turn.grace=true;
    }else if(same&&this.invokeOracle('guide')){
      turn.guide=this.draw.length>0&&this.hand.length<this.handLimit;
    }else if(attack&&previous==='攻撃'&&this.invokeOracle('sin')){
      for(const e of this.enemies)if(e.hp)this.hurt(e,10,false,'effect');
      for(const e of this.enemies)if(e.hp)this.debuff(e,'weak',2);
    }else if(skill&&previous==='スキル'&&this.invokeOracle('echo')){
      this.nextShield+=Math.min(24,this.block+8);
    }else if(paid>=2&&this.invokeOracle('rain')){
      this.take(1,'card');
      const slots=this.hand.map((_,i)=>i).filter(i=>!cards[this.hand[i]].xCost&&this.cost(i)>0);
      for(const i of this.randomOrder(slots).slice(0,2))this.discounts[i]=(this.discounts[i]||0)+1;
    }
  }
  get guidePending(){
    return !!(this.supportTurn?.guide&&this.phase==='battle'&&this.hp&&!this.defeated()&&
      !this.justiceForced()&&!this.concert?.closing&&!this.queenForge?.closing&&!this.zen?.transition&&
      this.draw.length&&this.hand.length<this.handLimit);
  }
  guideChoice(index){
    if(!this.guidePending||!Number.isInteger(index)||index<0||index>=Math.min(5,this.draw.length))return false;
    this.events=[];this.breakdown=[];
    delete this.supportTurn.guide;
    const slot=this.hand.length;
    this.applyChoice({source:'draw',kind:'guide'},[this.draw.length-1-index]);
    if(this.hand.length>slot)this.supportTurn.free.push(this.handKeys[slot]);
    ailments.sync(this);
    this.check();
    return true;
  }
  stitchCost(c){
    const prev=this.supportTurn?.last;
    if(!prev||!this.owns('berkano_stitch')||c.xCost||!['攻撃','スキル'].includes(c.type))return 0;
    return c.type===prev?1:-2;
  }
  beginSupportTurn(){
    const previous=this.supportTurn;
    this.supportTurn={free:[]};
    if(previous?.seal&&this.hand.length){
      this.supportTurn.free.push(this.handKeys[0]);
      this.turnDrawBonus+=2;
    }
    if(previous?.silence){this.energy+=2;this.turnDrawBonus++}
    if(this.owns('berkano_youth'))this.energy+=3;
    if(this.owns('berkano_nerve'))this.turnDrawBonus+=4;
    if(this.owns('berkano_copy'))this.turnDrawBonus--;
    if(this.owns('berkano_nerve')||this.owns('berkano_cycle')&&this.turn%2===0)this.energy=Math.max(0,this.energy-1);
  }
  labCardsFull(reserved=0){
    return !!this.labPending||this.owns('berkano_arms')&&this.played+reserved>=4||
      !!this.labTrial?.limit&&this.played+reserved>=this.labTrial.limit;
  }
  beginAfterTrial(){
    if(this.foe.mutation)mutationKit.beforeDraw(this);
    if(this.foe.broadcast)broadcastKit.begin(this);
    zenCombat.reset(this);
    if(this.stage==='zenMirror'&&!this.zenShadow)zenMirror.next(this,Run);
    if(this.foe.genesis){
      const h=this.enemies[0];
      if(h.shieldTurn!==this.turn){
        h.shieldTurn=this.turn;
        h.block+=this.enemyGuard(h,this.genesisState().guard);
        if(h.a10Seals){
          const next=this.enemies.filter(d=>d.device&&d.hp).sort((a,b)=>a.clock-b.clock||a.i-b.i)[0];
          if(next)next.designatedTurn=this.turn;
        }
      }
    }
    if(this.foe.justice){
      const core=this.enemies[0];
      if(core.shieldTurn!==this.turn){
        core.shieldTurn=this.turn;
        if(!this.legacyJusticeReplay||this.justiceForced())core.justiceCards=0;
        core.block+=this.enemyGuard(core,this.justiceShield());
      }
    }
    if(this.foe.eden&&this.enemies[0].a10Seals&&!this.hand.includes('edenAccess')){
      ailments.remove(this,'edenAccess');
      this.give('edenAccess');
    }
    if(this.foe.poles)this.preparePolarity();
    if(this.foe.command)this.assignCommands();
    if(this.foe.nereis){
      this.breathDamage=0;
      this.blockedWave=true;
      if(this.tide===2&&!this.extended){
        this.surfaceUsed=false;
        this.give('surface');
      }
    }
    if(this.foe.dagon)this.currentDamage=0;
    if(this.foe.nautilus)this.prepareNautilus();
    if(this.foe.brood)this.prepareBrood();
    if(this.enemies[0]?.seaA10!=null){
      this.beginSeaBossA10(this.enemies[0]);
      if(!this.enemies[0].hp){this.check();return}
    }
    if(this.foe.vortex){
      delete this.vortexLocked;
      this.vortexFree=[];
    }
    if(this.foe.submarine&&this.tide===1)this.give('sonar');
    if(this.foe.sluice&&!this.enemies[0].gateSpent&&!this.hand.includes('sluice')&&
       !this.draw.includes('sluice')&&!this.discard.includes('sluice')&&!this.gone.includes('sluice')){
      this.give('sluice');
    }
    if(this.stage===17){
      const e=this.enemies[0];
      e.postureMax??=35;e.posture??=e.postureMax;
      if(e.brokenOn!=null)this.grantFatalStrike(e);
      if(e.stanceTurn!==this.turn){
        e.stanceTurn=this.turn;
        const {move}=this.intent(e);
        e.parrying=!!move.parry&&e.brokenOn==null;
        if(e.parrying){
          const guard=this.enemyGuard(e,move.parry);
          e.block=guard+(e.a10Plate!=null?e.block:0);
          if(!guard||queenKit.buffProhibited(queenKit.party(this)))e.parrying=false;
        }
      }
    }
    if(this.stage===16){
      const e=this.enemies[0];
      if(e.moonTurn!==this.turn){
        if(e.hp*2<=e.max)e.moonAwake=true;
        if(e.a10Active&&e.skipMoon&&this.nextMoon(false)===3)this.releaseFirstBossA10();
        e.moon=e.moonTurn===this.turn-1?this.nextMoon():(this.turn-1)%4;
        e.moonTurn=this.turn;
        e.skipMoon=false;
      }
      if(this.turn===1)this.give('moonRead');
    }
    if(this.key==='eye')this.gainedYang=false;
    if(this.turn===1||this.personalWound==null)this.personalWound=0;
    for(const k of this.activePowers)if((cards[k].base||cards[k].raw||k)==='blood_血界開放')this.personalWound+=3;
    if(this.personalWound>=this.hp){
      this.hp=0;
      const source=this.revivalSource();
      if(source&&(source==='vial'||this.owns('berkano_rebirth')))this.revivePlayer(source);
      else{this.check();return}
    }
    // Snapshot only at turn start, including on a restored battle's next turn.
    // A shared power and the hero's power can be active in either play order.
    const power=this.activePowers.find(k=>cards[k].bossPower&&!cards[k].shared);
    if(this.activePowers.some(k=>(cards[k].base||k)==='OMNISCIENCE'))this.omniscience=true;
    else delete this.omniscience;
    this.bossPower=power?(cards[power].base||cards[power].raw||power):this.omniscience?'OMNISCIENCE':null;
    this.berserkUsed=false;
    this.eyeFlashUsed=false;
    this.extraIce=this.replayed=this.accelerated=this.lanced=this.wounded=this.autoCounter=this.firstStrike=false;
    this.created=this.shatterGains=this.cutDraws=0;
    this.lossStart=this.selfLoss;
    if(this.alcor)alcorKit.begin(this);
    if(this.duet)this.duet.used={};
    this.played=0;this.attacksPlayed=0;this.firstSkill=true;
    if(this.steam)steamKit.begin(this);
    if(this.lineup)this.jellyHits=0;
    this.stats.turns++;
    this.energy=Math.max(0,3-this.debt)+Number(this.owns("reactor"));
    if(this.concert&&!this.concert.live)concertKit.begin(this);
    const teaBonus=Number(!!this.aliceTeaReady);
    this.aliceTeaReady=false;
    this.energy+=teaBonus;
    if(this.moonPhase===1)this.energy++;
    if(this.moonPhase===4)this.energy+=2;
    const beacon=this.turn%2===0&&this.owns('kuze_beacon');
    const surge=this.turn<=2&&this.owns('itome_surge');
    if(beacon)this.energy++;
    if(surge)this.energy+=2;
    if(this.owns('itome_instinct'))this.gainStrength(2);
    if(this.itome==='optimize')this.energy++;
    if(this.itome==='nerve')this.nerveReady=true;
    if(this.owns('crown')&&this.foe.kind==='boss')this.energy++;
    if(this.owns('jet')&&this.turn>=4)this.energy++;
    const carryLimit=this.jeff?.flameCarry||((this.jeff&&jeffKit.has(this,10)||this.owns('vault'))?10:0);
    const kept=Math.min(this.block,carryLimit);
    if(this.jeff)this.jeff.flameCarry=0;
    this.block=this.fullCarry?this.block:Math.max(kept,this.carry||this.owns('wallCore')?Math.floor(this.block/2):0);
    if(this.foe.dagon){
      this.block=Math.max(this.block,this.tidalCarry||0)+(this.tidalGrant||0);
      this.tidalGrant=this.tidalCarry=0;
    }
    if(this.concert?.live)concertKit.live.begin(this);
    const popupBook=this.turn===2&&this.owns('aliceBook');
    if(popupBook)this.gainBlock(8);
    if(this.turn===2){
      if(this.owns('capacitor'))this.energy+=2;
      if(this.owns('screen'))this.gainBlock(15);
    }
    if(this.turn===3){
      if(this.owns('aliceCrown')){this.gainStrength(1);this.dexterity++}
      if(this.owns('generator'))this.energy+=3;
      if(this.owns('fortress'))this.gainBlock(20);
    }
    if(this.turn%4===0&&this.owns('hourglass'))this.energy+=2;
    if(this.turn<=3&&this.owns('kuze_plate'))this.gainBlock(24-6*this.turn);
    if(this.itome==='bone')this.gainBlock(10);
    if(this.owns('aegis'))this.gainBlock(5);
    this.fullCarry=this.moonPhase===3;
    if(this.volleyBase>1)this.pulse('chain_万象反転');
    this.thorn=this.eventBattle?.thorn==='out'&&this.turn<=4?5:0;
    this.carry=this.free=this.repeat=this.openEye=false;
    this.volley=this.awake==='chain2'||this.fullAwakening?Math.max(this.volley,this.volleyBase):this.volleyBase;this.dance=0;
    this.discounts=[];this.history=[];this.jumped=[];this.acceleratedKeys=[];
    const keptParts=this.duet&&this.handKeys.filter(k=>this.retained.includes(k)).map(k=>this.duet.parts[k]);
    this.handKeys=this.hand.map(()=>-(++this.cardSerial));
    if(this.concert?.curtainSlot!=null){this.concert.curtainKey=this.handKeys[this.concert.curtainSlot];delete this.concert.curtainSlot}
    seaCombat.resetKeys(this);
    for(const i of this.fixedSlots||[]){
      const c=cards[this.hand[i]];
      if(!c)continue;
      this.discounts[i]=c.cost;
      if(c.timeStop)this.acceleratedKeys.push(this.handKeys[i]);
    }
    this.fixedSlots=[];this.fixedKeys=[];
    this.sealedKey=this.handKeys[this.lockedSlot]??null;
    this.lockedSlot=-1;
    if(this.duet){
      this.duet.parts={};
      keptParts.forEach((actor,i)=>{if(actor!=null)this.duet.parts[this.handKeys[i]]=actor});
    }
    this.retained=[];
    if(this.nextShield){this.gainBlock(this.nextShield);this.nextShield=0}
    for(const e of this.enemies){if(this.key==="eye"&&e.hp){const s=this.lines(e);s.spent=s.guarded=false}e.taken=0;e.largest=0}
    if(this.stage===14)this.enemies[0].mirrorHits=0;
    this.grow();
    const opening=this.turn===1;
    if(this.elias)eliasKit.begin(this);
    // Both emergency relics see the same HP at the start of the turn.
    const lowHealth=this.hp*2<=this.max;
    seaCombat.begin(this,opening);
    zenCombat.radio(this,lowHealth);
    if(opening&&this.vials)this.openVials();
    if(opening&&this.foe.evolution)this.give('infection');
    if(opening){
      if(this.beast&&this.hp)this.events.push([-1,'howl','sfx']);
      if(this.owns('kuze_priority'))this.energy+=2;
      if(this.owns('capsule'))this.hp=Math.min(this.max,this.hp+3);
      if(this.elite&&this.owns('compass')){this.energy++;this.gainBlock(12)}
      if(this.amane==='ward')this.block+=10;
      if(this.owns('bunker'))this.gainBlock(24);
      if(this.owns('launchCore'))this.energy+=2;
      if(this.owns('umbrella'))this.gainBlock(this.compact?10:8);
      if(this.owns('watch'))this.free=true;
      if(this.owns('soda'))this.energy++;
      if(this.owns('starter_ice'))this.give('shard');
      if(this.owns('starter_eye')){
        // Initial values do not consume the first stance gain or count as strikes.
        this.yin++;this.yang++;
        for(const e of this.enemies)if(e.hp)this.lines(e).cuts++;
      }
      if(this.owns('mirror')){this.gainStance('yin',1);this.gainStance('yang',1)}
      if(this.owns('globe'))this.give('shard');
    }
    if(this.owns('key')&&this.hp*2<=this.max)this.gainBlock(3);
    if(this.owns('signal')&&this.turn%3===0)this.energy++;
    const extraDraw=cityKit.turn(this,opening)+railEventKit.begin(this,opening)+sectorCombat.begin(this,opening)+zenCombat.begin(this,opening)+teaBonus+Number(popupBook)+(this.itome==='parallel'?2:0)+Number(this.owns('kuze_erase'))+(opening&&this.owns('kuze_copy')?2:0)+(this.turn===3&&this.owns('scope')?3:0);
    if(this.bj)sumireKit.begin(this);
    const notice=opening&&(this.owns('starter_violette')||this.owns('starter_sumire'));
    if(notice)this.energy+=2;
    const supportDraw=(beacon?2:0)+Number(surge);
    this.turnDrawBonus=extraDraw+supportDraw+(this.concert?.extraDraw||0)+(notice?2:0)+Number(this.awake==='violette2');
    if(this.rime)this.turnDrawBonus+=rimeKit.begin(this);
    if(this.omniscience){
      this.energy+=3;
      this.turnDrawBonus+=3;
      this.gainBlock(20,false);
      this.pulse('OMNISCIENCE');
    }
    if(this.subaru||this.berkano)this.beginSupportTurn();
    if(this.labTrial?.energy)this.energy=Math.max(0,this.energy-this.labTrial.energy);
    if(this.violette&&violetteKit.begin(this))return;
    if(this.steam)steamKit.drain(this);
    this.vContinue();
  }
  vContinue(){
    const opening=this.turn===1,extraDraw=this.turnDrawBonus;
    if(this.concert)this.concert.extraDraw=0;
    if(opening&&this.soulCard&&this.owns('berkano_copy')){
      for(let n=0;n<2;n++){
        const slot=this.hand.length;
        this.give(this.soulCard);
        if(this.hand.length>slot)this.supportTurn.free.push(this.handKeys[slot]);
      }
    }
    if(this.infiniteStarts)this.take(this.infiniteStarts,'infinity');
    const booked=zenCombat.schedule(this);
    if(this.steam)delete this.steam.dealing;
    this.take(Math.max(booked,5-(this.labTrial?.draw||0)+extraDraw+(this.jeff?jeffKit.bonus(this):0)+Number(this.moonPhase===1)-this.drawDebt+(this.turn===2&&this.owns('ticket')?2:0)+Number(this.owns('oracle'))+
      (this.owns('criticalCore')&&this.hp*2<=this.max?2:0)+(opening&&this.owns('lensCore')?3:0)+(opening&&this.owns('phone')?2:0)));
    this.drawDebt=this.debt=0;

    if(this.jeff)jeffKit.begin(this);
    if(this.yato)yatoKit.begin(this);
    if(this.vialBattle)this.tickVials();
    if(this.foe.mutation)mutationKit.begin(this);
    ailments.begin(this);
    if(this.foe.broadcast)broadcastKit.deliver(this);
    sectorCombat.deliver(this);
    if(this.formationInfo)formationRules.begin(this);
    if(this.owns('starter_chain'))this.give('rock');
    if(this.bossPower==='DOMINION'){
      for(const e of this.enemies)this.chain(e,3);
      this.pulse('DOMINION');
    }
    if(this.bossPower==='DOOMSDAY'){
      for(const e of this.enemies)if(e.hp)this.lines(e).cuts+=3;
      this.yin=this.yang=5;
      this.syncSight();
      this.pulse('DOOMSDAY');
    }
    for(const id of this.activePowers){
      const {base,tune}=cards[id];
      if(tune.circulate){
        this.gainBlood(tune.circulate);
        this.pulse(base||id);
      }
      if(this.beast&&(base||id)==='instinct'){
        this.pulse('instinct');
        this.energy++;this.take(tune.beastDraw);
        this.gainBlock(tune.beastBlock);
      }
      if(tune.autoSelect){
        if(this.legacyWheelReplay){this.generate('selection',tune.autoSelect);this.pulse(base||id)}
        else this.wheelPending+=tune.autoSelect;
      }
      if(tune.autoEnergy){this.energy+=tune.autoEnergy;this.pulse(base||id)}
      if(tune.autoShield){this.gainBlock(tune.autoShield);this.pulse(base||id)}
      if(tune.awakenBind){
        this.awakenReiji(tune);
        this.pulse('chain_完全覚醒');
      }
      const count=tune.autoLance;
      if(count){this.pulse('chain_無限鎖界');for(let j=0;j<count;j++)this.give('reverse')}
    }
    if(opening&&this.awake==='alcor2')this.generate(alcorKit.ash,2);
    if(opening&&this.duet&&this.owns('tape'))this.give('kn4+');
    if(opening&&this.owns('magnet'))this.give('road');
    if(this.delayedHits?.length){
      for(const {target,amount} of this.delayedHits)this.hurt(this.enemies[target],amount);
      this.delayedHits=[];
      this.check();
      if(this.phase!=='battle')return;
    }
    if(this.blizzard){
      this.pulse('blizzard');
      const storms=this.activePowers.filter(k=>(cards[k].base||cards[k].raw||k)==='blizzard');
      for(let i=0;i<this.blizzard;i++){
        const effect=cards[storms[i]||'blizzard'].tune;
        if(effect.berg!=null)this.generate('berg',effect.berg);
        else this.generate('spear',effect.spear);
      }
      this.check();
    }
    if(this.foe.vortex&&this.tide===2&&this.hp&&this.phase==='battle')this.releaseVortex();
    if(this.wheelPending&&this.phase==='battle'&&this.hp){
      this.pulse('shared_運命の輪');
      this.take(this.wheelPending,'card');
      this.wheelPending=Math.min(this.wheelPending,this.exhaustSlots().length);
    }
    if(this.key==='eye'&&!this.legacyBossReplay)this.sealEclipse();
    if(this.foe.genesis)this.bindGenesisHand();
    if(opening)cityKit.opening(this);
    seaCombat.dealRope(this);
    if(opening&&this.cityFire==='red'&&!this.coop)this.check();
    if(this.queen&&this.phase==='battle')queenKit.begin(this);
    if(this.koga&&this.phase==='battle')kogaKit.begin(this);
    if(this.steam){steamKit.close(this);if(!this.coop)this.check()}
    // Start-of-turn lightning can kill the last enemy without a card play.
    if((this.koga||this.jeff||this.yato)&&!this.coop)this.check();
    if(this.queenForge&&this.phase==='battle')queenForgeKit.beginTrial(this);
    if(this.foe.mutation&&this.phase==='battle')this.check();
    sectorCombat.prompt(this);
  }
  exhaustSlots(hand=this.hand){
    return hand.map((_,i)=>i).filter(i=>!cards[hand[i]]?.sword);
  }
  wheelDiscard(indices){
    if(this.phase!=='battle'||!this.hp||!this.wheelPending||!Array.isArray(indices)||
       indices.length!==this.wheelPending||new Set(indices).size!==indices.length||
       !indices.every(i=>Number.isInteger(i)&&i>=0&&i<this.hand.length&&!cards[this.hand[i]]?.sword))return false;
    this.events=[];this.breakdown=[];
    if(this.steam)steamKit.open(this,'wheel');
    const exhaustStart=this.alcor?.exhausts;
    this.applyChoice({kind:'scrap',source:'hand'},indices,Infinity);
    this.wheelPending=0;
    seaCombat.dealRope(this);
    if(this.queen)queenKit.settle(this);

    if(this.alcor)alcorKit.exhausted(this,exhaustStart);
    if(this.steam)steamKit.close(this);
    ailments.sync(this);
    this.check();
    return true;
  }
  blockGain(n,card=true){
    if(card&&n>0)n=Math.max(0,n+(this.dexterity||0));
    if(this.moonPhase===3)n=Math.floor(n*1.5);
    return card&&this.owns('berkano_regen')?Math.floor(n/2):n;
  }
  gainStrength(n){
    this.strength+=n;
  }
  gainBlock(n,card=!!this.resolvingCard){
    const gain=this.blockGain(n,card);
    this.block+=gain;
    if(this.stage==='zenWarden'&&gain>0)this.enemies[0].guarded+=gain;
    if(gain>0&&this.jeff)jeffKit.onBlock(this);
    if(gain>0)this.events.push([-1,'block','sfx']);
    if(gain>0&&this.steam)steamKit.signal(this,'block');
  }
  defensePower(name,base,plus){
    return this.activePowers.reduce((sum,k)=>sum+(k==='def_'+name?base:k==='def_'+name+'+'?plus:0),0)
  }
  useDefense(c){
    const u=Number(!!c.base)
    switch(c.base||c.raw||c.id){
      case 'def_緊急遮蔽':this.gainBlock(6+3*u);this.discardCard('dizzy');break
      case 'def_廃材障壁':this.gainBlock(9+4*u);break
      case 'def_拘束転用':this.gainBlock(c.tune.block+this.enemies.reduce((n,x)=>n+(x.hp?x.bind:0),0));break
      case 'def_鎖槍結界':this.gainBlock(c.tune.block+this.volley);break
      case 'def_痛覚遮断':this.gainBlock(4+2*u+(this.selfLoss>this.lossStart?5+2*u:0));break
      case 'def_筋肉の鎧':this.gainBlock(7+2*u+this.strength);break
      case 'def_獣の威圧':this.gainBlock(9+3*u);if(this.beast)for(const x of this.enemies)this.debuff(x,'down',2+u);break
      case 'def_静止する時間':this.gainBlock(8+3*u);break
      case 'def_逆行障壁':this.gainBlock(7+2*u);break
      case 'def_時の防壁':this.gainBlock(20+6*u);this.take(2,'card');break
      case 'def_朝霞':this.gainBlock(7+3*u);this.gainStance('yang',2);break
      case 'def_紙一重':this.gainBlock(4+2*u+(this.cutsNow?6+2*u:0));break
      case 'def_日月一体':this.gainBlock(6+3*u+2*(this.yin+this.yang));break
    }
  }
  endDefense(){
    if(this.alcor&&alcorKit.critical(this)){
      alcorKit.endCritical(this);
      const n=this.defensePower('臨界維持機構',9,13);if(n)this.gainBlock(n)
    }
    if(this.key!=='ice')return
    const autoSkills=[];
    while(this.phase==='battle'&&this.draw.at(-1)?.startsWith('def_静止する時間')){
      const k=this.draw.pop(),i=this.hand.length
      const airDraw=this.radio?.drawSlot===this.draw.length;
      this.prepared.pop();
      if(airDraw)broadcastKit.redrawCopy(this,k);
      else{this.hand.push(k);this.handKeys[i]=++this.cardSerial}
      this.discounts[i]=1
      if(!this.play(i,undefined,false,true)){
        if(airDraw)this.radio.drawSlot=this.draw.length;
        this.draw.push(this.hand.pop());this.handKeys.pop();this.discounts.length=i;break;
      }
      autoSkills.push([-1,k,'autoSkill']);
    }
    // Each play replaces events. Keep all successful casts for the round replay.
    this.events.push(...autoSkills);
  }
  // A ward prevents POLARIS from taking hold. Being at the frost cap does not.
  addFrost(e,n,activatingStars=0){
    if(this.blockDebuff(e,n))return false;
    if(n>0&&e.hp&&this.frostNow<4){const b=this.defensePower('氷河装甲',3,4);if(b){this.frostNow++;this.gainBlock(b)}}
    const before=e.frost;
    // A cleanse or a new phase can reuse the same enemy with no frost left.
    if(!before&&e.polaris)delete e.polaris;
    e.frost=Math.min(combatRules.frostLimit,before+n);
    if(e.frost>before){
      this.events.push([e.i,'freeze','sfx']);
      if(this.rime)rimeKit.frosted(this,e,activatingStars);
    }
    return true;
  }
  incomingDamage(n){
    return damageTaken(n,this.frail);
  }
  vortexTargets(){
    return this.foe.vortex?vortexPull(this):[];
  }
  vortexForecast(team=[this]){
    if(this.tide===2)return {guard:0,count:this.enemies[0].vortexCount||0};
    let guard=0,count=0;
    for(const p of team)if(p.hp){
      // Online allies are snapshot states without a foe reference.
      const pull=p.vortexLocked??vortexPull(p);
      for(const {id} of pull)guard+=5*cards[id].cost;
      const held=(p.vortex?.length||0)+(p.vortexLocked?0:pull.length);
      count=Math.max(count,held);
    }
    return {guard,count};
  }
  releaseVortex(){
    if(this.vortex.length===3){
      this.energy++;
      this.events.push([-1,'大渦潮・エネルギー＋1','shield']);
    }
    // Return each copy in addition to normal draws, even with a full hand.
    for(const id of this.vortex){
      const key=-(++this.cardSerial);
      this.hand.push(this.alcor?alcorKit.form(this,id):id);
      this.handKeys.push(key);
      this.vortexFree.push(key);
    }
    this.vortex=[];
  }
  changeMajesty(e,delta,team=[this]){
    if(!e.hp||!e.majesty)return;
    const old=e.majesty;
    e.majesty=Math.max(0,Math.min(5,old+delta));
    if(e.majesty===old)return;
    if(!e.majesty){
      if(e.seaA10){
        e.seaBreakTurn=this.turn;
        this.releaseSeaBossA10(e);
      }
      e.block=0;e.reverseGuard=false;
      if(e.str>0)e.str=Math.max(0,e.str-3);
      this.debuff(e,'weak',2);
    }
    for(const p of team)p.events.push([0,e.majesty?'王の威厳 '+old+' → '+e.majesty:'王権崩壊 ・ 弱体＋2',delta>0?'strength':'down']);
  }
  damageDagon(e,damage,shield){
    this.currentDamage+=damage;
    const tier=n=>Math.min(2,Math.floor(n/40));
    const loss=tier(e.taken)-tier(e.taken-damage);
    if(loss)this.changeMajesty(e,-loss);
    if(shield&&!e.block&&e.reverseGuard){
      e.reverseGuard=false;
      this.changeMajesty(e,-1);
    }
    if(!e.inverted&&e.hp*2<=e.max){
      e.inverted=true;
      if(e.majesty)e.majesty=Math.max(3,e.majesty);
      this.events.push([0,'天地逆転 ・ 潮流反転','strength']);
    }
  }
  tidalBlock(remaining=this.block,pending=0){
    return Math.min(30,this.tide===0?Math.floor((this.currentDamage+pending)/2):this.tide===1?Math.max(0,remaining):0);
  }
  prepareNautilus(){
    const e=this.enemies[0];
    if(e.hullTurn===this.turn)return;
    e.hullTurn=this.turn;
    e.deep ||= e.hp*2<=e.max;
    e.deepTurn=e.deep;
    e.spectral=this.tide===0||this.tide===2&&e.deepTurn;
    e.souls=0;
    if(this.tide===1||this.tide===2&&e.loadSize==null){
      e.torpedoes=e.loadSize=e.deepTurn?7:6;
      e.hullDamage=0;
      e.detonated=false;
    }
  }
  initJudgment(){
    const core=this.enemies[0],max=Math.ceil(this.foe.judge.wingHP*this.enemyHPFactor);
    this.enemies=[core,...this.foe.devices.map((name,index)=>({
      name,device:name,i:index+1,hp:max,max,block:0,bind:0,str:0,frost:0,wound:0,
      weak:0,down:0,taken:0,largest:0,shattered:0
    }))];
    Object.assign(core,{verdict:0,judgmentStep:0});
  }
  wingCount(d){return d.hp?d.hp*2>d.max?2:1:0}
  bindGenesisHand(){
    this.chainedKeys=this.lightChain?orderedHand(this).slice(0,3).map(c=>c.key):[];
    this.chainSpent=false;
  }
  genesisBound(i){
    return !!this.foe?.genesis&&this.chainedKeys?.includes(this.handKeys[i]);
  }
  initGenesis(restore=false){
    const h=this.enemies[0];
    if(restore){
      const ratio=h.hp/h.max;
      h.max=this.genesisHP(this.bossHPVersion?this.foe.soloHP:this.foe.hp);
      h.hp=Math.ceil(h.max*ratio);
      this.target=0;
    }
    this.lightChain=restore&&this.turn>1;
    Object.assign(h,{epoch:1,creation:0,genesisStep:0,recorded:0,levels:{},purgeStamp:0,spectral:false,block:60});
    this.purgeStamp=0;
    this.genesisSlots=[];
    this.enemies.length=1;
    // The room scales starting enemies after the individual runs are initialized.
    for(let i=1;i<=2;i++)this.installGenesis(i,0,i+1,false,!restore);
    if(restore)this.changeGenesis(h);
  }
  genesisHP(base,opening=false){
    const solo=Math.ceil(base*this.enemyHPFactor);
    return opening?solo:Math.ceil(solo*(10+8*((this.partySize||1)-1))/10);
  }
  installGenesis(i,sequence,clock,nucleus=false,opening=false){
    const h=this.enemies[0],spec=this.foe.genesis;
    const route=(h.epoch===1?spec.slots:spec.expanded)[i-1];
    const device=nucleus?spec.cores[i-1]:route[sequence%route.length];
    const level=nucleus?1:Math.min(3,(h.levels[device]||0)+1);
    if(!nucleus)h.levels={...h.levels,[device]:level};
    const max=this.genesisHP(nucleus?Math.max(90,180-30*Math.floor(h.recorded/3)):120,opening);
    this.enemies[i]={i,device,nucleus,level,clock,sequence,generation:(this.enemies[i]?.generation||0)+1,next:nucleus?null:route[(sequence+1)%route.length],
      output:nucleus?[60,50,1][i-1]:spec.power[device][level-1],name:device+(nucleus?'':'装置'),
      max,hp:max,str:0,block:0,bind:0,weak:0,down:0,frost:0,wound:0,taken:0,largest:0};
    if(sequence>0&&device==='防壁')h.block+=this.enemyGuard(h,30);
    if(!this.previewingBinds)this.syncGenesisSlots();
  }
  syncGenesisSlots(){
    this.genesisSlots??=[];
    for(const d of this.enemies){
      if(!d.device||this.genesisSlots[d.i]===d.generation)continue;
      this.genesisSlots[d.i]=d.generation;
      if(this.sight)this.sight[d.i]=null;
      for(const member of queenKit.party(this))queenKit.forget(member,d.i);
      if(this.duet?.marks)this.duet.marks[d.i]=0;
    }
  }
  // The counter lives on the boss so changing form or replacing a device cannot reset it.
  breakFinalSeal(){
    const h=this.enemies[0];
    if(!h.a10Seals)return;
    const team=this.previewingBinds?[this]:queenKit.party(this);
    h.a10Seals--;
    for(const p of team)p.events.push([0,h.a10Seals?'A10 残り'+h.a10Seals:'A10 解除','down']);
    if(h.a10Seals)return;
    if(this.foe.eden){
      for(const p of team){
        if(p.edenLock){
          for(const kind of ['frail','down'])p[kind]=Math.max(0,p[kind]-p.edenLock[kind]);
          delete p.edenLock;
        }
        ailments.remove(p,'edenAccess');
        p.exhaustSunsets();
      }
    }else if(this.foe.genesis){
      h.block=0;
      if(h.epoch<3)h.creation=0;
      else if(h.doomClock!=null)h.doomClock+=3;
    }else{
      if(this.foe.justice)h.block=0;
      this.debuff(h,'weak',2);
    }
  }
  designatedDevice(){
    return this.enemies.find(d=>d.device&&d.hp&&d.designatedTurn===this.turn);
  }
  genesisState(){
    const h=this.enemies[0],spec=this.foe.genesis;
    const sum=name=>this.enemies.reduce((n,d)=>n+(d.hp&&d.device===name?d.output:0),0);
    const decay=1+sum('終末核');
    return {actions:[spec.moves,spec.reshape,spec.ending][h.epoch-1],decay,
      doom:h.doomClock!=null&&h.doomClock<=decay,amp:sum('増幅'),power:sum('動力'),
      guard:sum('防壁')+sum('創世核'),repair:sum('修復'),life:sum('生命核')};
  }
  genesisLabel(d){
    const n=d.output;
    return ({防壁:'防御＋'+n,増幅:'攻撃＋'+n,修復:'回復＋'+n,副砲:n+'×3',妨害:'封印×'+n,動力:'筋力＋'+n,
      創世核:'防御＋60',生命核:'回復＋50',終末核:'終末加速 −1'})[d.device];
  }
  genesisFeedback(d){
    return ({防壁:'防御消失',増幅:'脱力2',修復:'本体−40',副砲:'本体−30',妨害:'封印全解除',動力:'筋力−3',
      創世核:'防御消失・弱体2',生命核:'本体−60',終末核:'加速停止・残り＋3'})[d.device];
  }
  changeGenesis(h){
    if(!h.hp)return;
    if(h.epoch===1&&h.hp*2<=h.max){
      Object.assign(h,{epoch:2,genesisStep:0,name:'世界再編・GENESIS'});
      h.str+=this.enemyStrength(3);h.block+=this.enemyGuard(h,80);
      for(let i=1;i<=3;i++)this.installGenesis(i,0,i);
      this.events.push([0,'世界再編 ・ 筋力＋3','strength']);
    }
    if(h.epoch===2&&h.hp*4<=h.max){
      Object.assign(h,{epoch:3,genesisStep:0,name:'創世神・GENESIS',creation:0,doomClock:8});
      for(let i=1;i<=3;i++)this.installGenesis(i,0,0,true);
      this.events.push([0,'終末創造 ・ 世界消滅まで8','strength']);
    }
  }
  breakGenesis(d){
    const h=this.enemies[0];
    if(!h.hp||d.broken||this.enemies[d.i]!==d)return;
    d.broken=true;
    const all=!this.enemies.some(x=>x.device&&x.hp);
    if(d.nucleus)h.doomClock+=d.device==='終末核'?3:1;
    else {h.recorded++;h.creation=Math.max(0,h.creation-20)}
    if(d.designatedTurn===this.turn)this.breakFinalSeal();
    this.events.push([0,this.genesisFeedback(d),'down']);
    let fixed=0;
    switch(d.device){
      case '防壁':h.block=0;break;
      case '増幅':this.debuff(h,'down',2);break;
      case '修復':fixed=40;break;
      case '副砲':fixed=30;break;
      case '妨害':
        h.purgeStamp++;
        if(!this.previewingBinds)ailments.sync(this);
        break;
      case '動力':h.str-=3;break;
      case '創世核':h.block=0;this.debuff(h,'weak',2);break;
      case '生命核':fixed=60;break;
    }
    if(all){
      if(d.nucleus){
        h.str-=5;h.doomClock=null;fixed+=100;
        h.failure='創世崩壊';
      }else{
        h.creation=0;h.block=0;this.debuff(h,'weak',2);fixed+=80;
        h.failure='創造失敗';
      }
      this.events.push([0,h.failure,'down']);
    }
    if(fixed)this.applyDamage(h,fixed,true,false,true);
  }
  finishGenesis(move,team){
    const h=this.enemies[0];
    if(!h.hp||move.epoch!==h.epoch)return;
    if(move.interrupted){delete h.failure;return}
    const state=this.genesisState();
    const heal=(n,overflow=false)=>{
      if(!n)return;
      const gain=Math.min(n,h.max-h.hp);
      h.hp+=gain;
      if(overflow)h.block+=this.enemyGuard(h,n-gain,team);
      if(gain)this.events.push([0,'回復＋'+gain,'shield']);
    };
    heal(state.repair,true);heal(state.life);
    h.str+=this.enemyStrength(state.power,team);
    if(!move.lightChain&&!move.creation&&!move.doom)h.genesisStep=(h.genesisStep+1)%state.actions.length;
    if(h.epoch===3){
      if(h.doomClock!=null)h.doomClock=Math.max(0,h.doomClock-state.decay);
      return;
    }
    const due=this.enemies.slice(1).filter(d=>move.creation||--d.clock<=0);
    // Preserve the rotation when 天地創造 advances every route simultaneously.
    if(move.creation)due.sort((a,b)=>a.clock-b.clock);
    let nextClock=h.epoch===1?2:1;
    for(const d of due){
      if(d.hp){
        const tier=Math.ceil(4*d.hp/d.max);
        heal(tier*10);
        h.str+=this.enemyStrength(Math.max(0,tier-2),team);
        h.creation+=20;
      }
      this.installGenesis(d.i,d.sequence+1,move.creation?nextClock++:3);
      for(const p of team){
        p.syncGenesisSlots();
        p.events.push([d.i,'換装 ・ '+d.next,'shield']);
      }
    }
    h.creation=move.creation?0:Math.min(100,h.creation+10);
  }
  infinityHeavy(){
    const core=this.enemies[0],moves=this.foe.moves;
    const remaining=moves.length-1-(this.turn-1)%moves.length;
    const strength=remaining?this.futureStrength(core):core.str;
    const base=Math.max(0,enemyRules.ascentAttack(this,moves.at(-1)[0]+strength+remaining+this.attackBonus));
    const damage=damageTaken(core.down>remaining?enemyRules.reduced(base):base,this.frail>remaining);
    return {remaining,damage};
  }
  infinityHealth(){
    return this.foe.infinity.health[this.bossHPVersion||0];
  }
  infinityMax(form){
    return this.infinityScaledHP(this.infinityHealth().body[form-1]);
  }
  infinityScaledHP(base){
    const solo=Math.ceil(base*this.enemyHPFactor);
    return Math.ceil(solo*(10+8*((this.partySize||1)-1))/10);
  }
  initInfinity(){
    const core=this.enemies[0];
    core.infinityForm=1;
    core.skillStrength=0;

  }
  replicationState(){
    const count=this.enemies.filter(e=>e.replica&&e.hp).length;
    const growing=this.enemies[0].replicaGrowth;
    return {count,growing,bonus:3*count,sync:growing&&count===this.foe.infinity.cloneLimit};
  }
  spawnReplica(team=[this]){
    const i=this.enemies.find(e=>e.device&&!e.hp)?.i??this.enemies.length;
    if(i>this.foe.infinity.cloneLimit)return;
    const max=this.infinityScaledHP(this.foe.infinity.cloneHP);
    this.enemies[i]={i,replica:true,device:'分身',name:'分身 '+'ABC'[i-1],hp:max,max,
      block:0,bind:0,str:0,frost:0,wound:0,weak:0,down:0,taken:0,largest:0};
    if(!this.previewingBinds)for(const p of team){
      p.sight[i]=null;
      queenKit.forget(p,i);
      if(p.duet?.marks)p.duet.marks[i]=0;
    }
  }
  startReplication(core,team){
    for(const d of this.enemies.slice(1))d.hp=0;
    Object.assign(core,{replicaStep:0,replicaGrowth:false,block:30});
    this.spawnReplica(team);
  }
  breakReplica(e){
    const core=this.enemies[0];
    if(!core.hp||core.infinityForm!==2||e.dissolved)return;
    e.dissolved=true;
    const last=!this.replicationState().count;
    if(last)this.breakFinalSeal();
    this.applyDamage(core,15,true);
    if(last&&core.hp&&core.infinityForm===2){
      this.events.push([0,'複製失敗','down']);
      this.applyDamage(core,30,true);
      if(core.hp&&core.infinityForm===2)this.debuff(core,'weak',2);
    }
  }
  finishReplication(move,team){
    const core=this.enemies[0];
    if(!move.replication||core.infinityForm!==2)return;
    const {count,growing,sync}=this.replicationState();
    // A counter can destroy the last copy after this round's attacks were locked.
    if(!count&&!move.support)return;
    if(sync){
      for(const d of this.enemies.slice(1)){d.hp=0;d.dissolved=true}
      core.hp=Math.min(core.max,core.hp+90);
      const buff=this.enemyStrength(6,team),guard=this.enemyGuard(core,60,team);
      core.str+=buff;core.block+=guard;
      for(const p of team)p.events.push([0,'完全同期 ・ 筋力＋'+buff+' 防御＋'+guard,'strength']);
    }
    if(!count||growing)this.spawnReplica(team);
    core.replicaGrowth=!!count&&!growing;
    core.replicaStep=(core.replicaStep+1)%this.foe.infinity.replication.length;
  }
  initTranscendence(core){
    Object.assign(core,{spectral:false,solidStep:0,stability:0,stabilityMax:8,erosionLevel:0,phaseMemory:0});
  }
  phaseRecoil(core){
    return [50,40,30][Math.min(2,core.erosionLevel)];
  }
  disruptPhase(core,amount){
    core.stability=Math.max(0,core.stability-amount);
    if(core.stability)return;
    this.breakFinalSeal();
    const recoil=this.phaseRecoil(core);
    Object.assign(core,{spectral:false,block:0,phaseBreakTurn:this.turn,solidStep:0,erosionLevel:0,
      stabilityMax:Math.min(14,core.stabilityMax+2)});
    this.debuff(core,'weak',2);
    this.events.push([0,'位相崩壊 ・ 反動 '+recoil,'down']);
    this.applyDamage(core,recoil,true);
  }
  finishTranscendence(move,team){
    const core=this.enemies[0];
    if(!move.transcendent||core.infinityForm!==3||core.phaseBreakTurn===this.turn)return;
    if(move.ghostAction){
      core.erosionLevel=Math.min(this.foe.infinity.spectral.length-1,core.erosionLevel+1);
    }else if(move.shift){
      core.spectral=true;
      core.stability=core.stabilityMax;
      for(const p of team)p.events.push([0,'霊体化 ・ 安定度 '+core.stability,'shield']);
    }else core.solidStep=1;
  }
  initFinalInfinity(core){
    const heartMax=this.infinityScaledHP(this.infinityHealth().heart);
    Object.assign(core,{heartMax,heartHP:heartMax,heartOpen:false,reboots:0,finalStep:0,
      str:core.phaseMemory||0,block:50});
  }
  infinityBarrier(core){return Math.min(60,30+10*core.reboots)}
  infinityGrowth(core){return core.reboots>=3?5:3}
  rebootStats(core){
    const hp=core.heartOpen?core.hp:core.heartHP;
    const tier=hp*3<=core.heartMax?2:hp*3<=2*core.heartMax?1:0;
    return {hp:this.infinityScaledHP(this.infinityHealth().reboot[tier]),block:50-15*tier,shock:Math.min(55,15+10*core.reboots)};
  }
  infinityActions(core){
    if(core.heartOpen)return [
      [0,1,{name:'機能停止',interrupted:true}],
      ...(core.a10Seals===0?[[0,1,{name:'機能停止',interrupted:true,pulseHeart:true}]]:[]),
      [15,1,{name:'心臓の鼓動',pulseHeart:true}],
      [this.rebootStats(core).shock,1,{name:'再起動の衝撃',reboot:true}]
    ];
    const actions=this.foe.infinity.final.slice();
    if(core.reboots>=1)actions[1]=[6,6,actions[1][2]];
    if(core.reboots>=2)actions[2]=[20,1,{...actions[2][2],guard:50}];
    return actions;
  }
  exposeHeart(core,overkill){
    // Retain the target object so later hits of this card land on the heart.
    queenForgeKit.restoreStrength(core);
    Object.assign(core,{bodyStrength:core.str,str:0,name:'永久機関の心臓',heartOpen:true,
      exposedOn:this.turn,heartTurns:2,hp:core.heartHP,max:core.heartMax,
      block:0,wound:0,execution:false,bind:0,frost:0,weak:0,down:0});
    this.breakFinalSeal();
    if(core.a10Seals===0)core.heartTurns++;
    this.events.push([0,'機能停止 ・ 心臓露出','down']);
    const transfer=Math.floor(overkill/2);
    if(transfer){
      this.events.push([0,'超過転送 '+transfer,'down']);
      this.applyDamage(core,transfer,true);
    }
  }
  finishFinalInfinity(move,team){
    const core=this.enemies[0];
    if(core.infinityForm!==4||!core.hp)return;
    if(core.heartOpen){
      if(move.pulseHeart)core.heartTurns--;
      if(!move.reboot)return;
      const {hp,block}=this.rebootStats(core);
      core.reboots++;
      queenForgeKit.restoreStrength(core);
      Object.assign(core,{heartOpen:false,name:this.foe.infinity.names[3],finalStep:0,
        max:this.infinityMax(4),hp,block,str:core.bodyStrength+5,
        wound:0,execution:false,bind:0,frost:0,weak:0,down:0});
      for(const p of team)p.events.push([0,'再起動 '+core.reboots+'回目 ・ 筋力＋5','strength']);
    }else if(move.finalBody){
      core.str+=this.enemyStrength(this.infinityGrowth(core),team);
      core.finalStep=(core.finalStep+1)%this.foe.infinity.final.length;
    }
  }
  stopInfinity(core){
    if(core.infinityRevive)return;
    if(this.legacyInfinityReplay)return this.advanceInfinity(core);
    // Keep the dead body in its slot until the round is over. Copies are
    // absorbed at the lethal hit, so later hits cannot change the next shield.
    core.infinityRevive={form:core.infinityForm+1,copies:this.replicationState().count};
    core.block=0;
    for(const d of this.enemies.slice(1)){
      d.hp=0;
      if(d.replica)d.dissolved=true;
    }
    this.target=0;
    this.events.push([0,'機能停止','down']);
  }
  advanceInfinity(core,team=[this]){
    if(core.infinityForm>=this.foe.infinity.hp.length)return;
    const pending=core.infinityRevive;
    delete core.infinityRevive;
    core.str-=core.skillStrength;
    core.skillStrength=0;
    core.infinityForm++;
    core.name=this.foe.infinity.names[core.infinityForm-1];
    core.hp=core.max=this.infinityMax(core.infinityForm);
    Object.assign(core,{block:0,wound:0,execution:false,bind:0,weak:0,down:0,frost:0,spectral:false});
    if(core.infinityForm===2)this.startReplication(core,team);
    if(core.infinityForm===3){
      this.initTranscendence(core);
      core.block=this.enemyGuard(core,(pending?.copies??this.replicationState().count)*30,team);
      for(const d of this.enemies.slice(1)){d.hp=0;d.dissolved=true}
      if(core.block)for(const p of team)p.events.push([0,'残存データの統合 ＋'+core.block,'shield']);
    }
    if(core.infinityForm===4){
      this.initFinalInfinity(core);
      for(const p of team)p.events.push([0,'超越の記憶 ・ 筋力＋'+core.str,'strength']);
    }
    if(!pending)this.events.push([0,'第'+core.infinityForm+'形態 ・ '+core.name,'strength']);
    else for(const p of team)p.target=0;
  }
  infinityRevivalEvent(team){
    // The next turn's automatic attacks may already have hit the new body
    // by the time the effects player reaches this frame.
    const {infinityForm,hp,max,block,reboots}=this.enemies[0];
    for(const p of team)p.events.push([0,infinityForm,'infinityRevive',hp,max,block,reboots||0]);
  }
  initJustice(){
    Object.assign(this.enemies[0],{justiceStep:0,absolute:false,amplification:0,retaliation:0,
      justiceCards:0,justiceLimit:12+6*((this.partySize||1)-1)});
  }
  justiceForced(){
    return !!this.foe?.justice&&this.enemies[0].justiceCards>=this.enemies[0].justiceLimit;
  }
  canCancelEnd(){
    // A card or an enemy can force the turn to close. Older room saves may
    // also have already spent a stamp or resolved a decree before waiting.
    return this.coop&&this.phase==='battle'&&this.hp>0&&!this.justiceForced()&&
      !this.concert?.closing&&!this.queenForge?.closing&&!this.queenForge?.settled&&!this.seaFight?.stamp;
  }
  justiceShield(){
    const core=this.enemies[0];
    return core.inheritWall?25:30+10*core.amplification;
  }
  justiceTarget(){
    const [,wall,gun]=this.enemies;
    if(!wall.hp&&!gun.hp)return null;
    return wall.hp*gun.max>=gun.hp*wall.max?wall:gun;
  }
  awakenJustice(){
    const [core,wall,gun]=this.enemies;
    if(core.absolute||!core.hp||(core.hp*2>core.max&&(wall.hp||gun.hp)))return;
    Object.assign(core,{absolute:true,name:'絶対正義・JUSTICE',justiceStep:0});
    core.str+=this.enemyStrength(3);
    core.block+=this.enemyGuard(core,50);
    this.events.push([0,'絶対正義 ・ 筋力＋3 防御＋50','strength']);
  }
  countJusticeCard(card){
    const h=this.enemies[0];
    h.justiceCards++;
    if(!h.a10Seals)return;
    const attack=card.type==='攻撃';
    if(h.scalesAttack===attack){
      const guard=this.enemyGuard(h,10*(h.a10Seals+1));
      h.block+=guard;
      if(guard)this.events.push([0,'天秤 ＋'+guard,'shield']);
      h.scalesRun=1;
    }else h.scalesRun=(h.scalesRun||0)+1;
    if(h.scalesRun===4){
      h.scalesRun=0;
      this.breakFinalSeal();
    }
    h.scalesAttack=attack;
  }
  inheritJustice(d,absorbed=false){
    const core=this.enemies[0];
    if(d.inherited||!core.hp)return;
    d.inherited=true;
    d.hp=0;
    core.str+=this.enemyStrength(4);
    if(d.device==='防壁'){
      core.inheritWall=true;
      if(!absorbed){
        core.block=0;
        this.events.push([0,'防壁崩壊','down']);
      }
    }else core.inheritGun=true;
    this.events.push([0,d.device+'継承 ・ 筋力＋4','strength']);
    if(absorbed)return;
    core.retaliation+=15;
    const other=this.justiceTarget();
    if(other){
      other.hp=Math.min(other.max,other.hp+40);
      other.block+=this.enemyGuard(other,40);
      core.amplification=Math.min(4,core.amplification+1);
      this.events.push([other.i,'連帯責任','shield']);
    }
    this.awakenJustice();
    this.breakFinalSeal();
  }
  finishJustice(move){
    const core=this.enemies[0];
    if(!core.hp||move.absolute!==core.absolute)return;
    if(move.converge){
      const d=this.enemies[move.absorb];
      if(d?.hp){
        this.inheritJustice(d,true);
        const heal=Math.min(60,core.max-core.hp);
        core.hp+=heal;
        this.events.push([0,'正義の収束 ・ HP＋'+heal,'shield']);
      }else if(!this.justiceTarget()){
        core.str+=this.enemyStrength(3);
        this.events.push([0,'筋力＋3','strength']);
      }
    }
    if(move.verdict||move.converge){
      core.justiceStep=0;
      core.amplification=Math.min(4,core.amplification+1);
    }else core.justiceStep++;
  }
  initEden(opening=false){
    this.erosion=0;
    // The opener precedes both rotations. Old saves and sunsets start at step 0.
    Object.assign(this.enemies[0],{edenStep:opening?-1:0,sunCycle:1,night:false});
  }
  sunsetCount(pile){
    if(pile)return pile.filter(id=>id==='sunset').length;
    return this.sunsetCount(this.hand)+this.sunsetCount(this.discard)+this.sunsetCount(this.draw);
  }
  sunsetPower(){return 3*2**(this.enemies[0].sunCycle-1)}
  addSunset(){
    if(this.queenBlockStatus())return;
    this.discardCard('sunset');
    this.events.push([-1,'斜陽 ＋1','down']);
  }
  manifestSuns(count){
    const limit=Math.min(3,Math.floor(count/3));
    for(let n=this.enemies.filter(e=>e.sun&&e.hp).length;n<limit;n++){
      const i=this.enemies.find(e=>e.sun&&!e.hp)?.i??this.enemies.length;
      const max=Math.ceil(50*this.ascentHPFactor);
      this.enemies[i]={i,sun:true,device:'黒陽',name:'黒陽 '+'ABC'[i-1],hp:max,max,
        block:0,bind:0,str:0,frost:0,wound:0,weak:0,down:0,taken:0,largest:0};
      this.sight[i]=null;
      for(const member of queenKit.party(this))queenKit.forget(member,i);
      if(this.duet?.marks)this.duet.marks[i]=0;
      this.events.push([0,'斜陽の顕現','strength']);
    }
  }
  breakSun(e){
    if(e.collapsed)return;
    e.collapsed=true;
    const core=this.enemies[0];
    this.applyDamage(core,15,true);
    this.exhaustSunsets(2);
    this.breakFinalSeal();
  }
  exhaustSunsets(remaining=Infinity){
    for(const pile of [this.hand,this.discard,this.draw]){
      while(remaining){
        const i=pile.indexOf('sunset');
        if(i<0)break;
        if(pile===this.hand){
          this.handKeys.splice(i,1);
          this.discounts.splice(i,1);
        }else if(pile===this.draw){
          const offset=i-(this.draw.length-this.prepared.length);
          if(offset>=0)this.prepared.splice(offset,1);
        }
        if(this.steam&&pile!==this.hand)this.removePileCard(pile===this.draw?'draw':'discard',i);
        else pile.splice(i,1);
        this.exhaust('sunset');
        remaining--;
      }
    }
  }
  finishEden(move,team){
    const core=this.enemies[0];
    // A counterattack can change phase after the enemy actions are locked.
    if(!core.hp||move.night!==core.night)return;
    if(!move.sunset){core.edenStep++;return}
    core.edenStep=0;
    core.sunCycle++;
    core.lastSunset=this.turn;
    for(const p of team){
      p.addSunset();
      p.events.push([0,'日没の衝撃 ・ 斜陽 '+p.sunsetPower(),'strength']);
    }
    if(core.night)this.manifestSuns(Math.max(...team.map(p=>p.sunsetCount())));
  }
  mariaState(){
    const [core,repair,gun]=this.enemies;
    const waiting=[repair,gun].find(d=>!d.hp&&d.reviveTurn!=null&&core.fallenOn==null);
    const rebuild=waiting&&waiting.reviveTurn<=this.turn&&core.hp>this.foe.maria.cost?waiting:null;
    const restore=rebuild?0:core.inherited===repair.device?15:10*Math.min(4,Math.ceil(repair.hp/40));
    const heal=Math.min(restore,core.max-core.hp);
    const excess=restore-heal;
    const rounds=Math.floor(excess/10);
    const power=gun.hp>100?6:gun.hp>50?5:4;
    return {restore,heal,excess,rounds,power,rebuild,waiting};
  }
  breakMariaDevice(d){
    const [core,repair,gun]=this.enemies;
    if(!core.hp||d.offline)return;
    d.offline=true;
    if(d===repair){
      core.block=0;this.debuff(core,'weak',2);
      this.events.push([0,'修復液の逆流 ・ 弱体2','weak']);
      if(!d.rebuilt&&this.hp){
        const gain=Math.min(20,this.max-this.hp);
        this.hp+=gain;this.stats.healing+=gain;
        this.events.push([-1,'修復液の逆流 ＋'+gain,'shield']);
      }
    }else{
      const rounds=d.firedOn===this.turn?0:this.mariaState().rounds;
      this.events.push([0,'副砲誘爆','down']);
      this.applyDamage(core,20+10*rounds,true);
    }
    if(!core.hp)return;
    if(repair.hp||gun.hp){
      if(!d.rebuilt)d.reviveTurn=this.turn+2;
      return;
    }
    Object.assign(core,{block:0,fallenOn:this.turn,inherited:d.device,mariaStep:0,name:'堕ちた聖母・MARIA'});
    this.events.push([0,'最期の慈愛 ・ '+d.device+'継承','strength']);
    this.applyDamage(core,40,true);
  }
  finishMaria(move,team){
    const [core]=this.enemies;
    if(!core.hp||core.fallenOn===this.turn)return;
    if(move.purify){
      core.weak=Math.max(0,core.weak-2);
      core.down=Math.max(0,core.down-2);
    }
    if(!move.reviveDevice){core.mariaStep++;return}
    const d=this.enemies[move.reviveDevice];
    core.hp-=this.foe.maria.cost;
    this.checkWound(core);
    if(!core.hp)return;
    queenForgeKit.restoreStrength(d);
    Object.assign(d,{hp:Math.floor(d.max/2),rebuilt:true,offline:false,reviveTurn:null,
      block:0,bind:0,frost:0,wound:0,weak:0,down:0,execution:false,str:0});
    for(const p of team){
      if(p.duet)p.duet.marks[d.i]=0;
      p.sight[d.i]=null;
      queenKit.forget(p,d.i);
      p.events.push([0,'聖母の再生 −'+this.foe.maria.cost,'down'],[d.i,d.name+'再建','shield']);
    }
  }
  initDrive(){
    const [core,...reactors]=this.enemies;
    Object.assign(core,{output:0,driveStep:0});
    for(const d of reactors){
      d.name=(d.i===1?'左':'右')+'動力装置';
      d.leakProgress=0;
    }
    if(reactors.every(d=>!d.hp))Object.assign(core,{berserkOn:this.turn-1,name:'限界突破・BERSERK'});
  }
  driveState(){
    const [core,...reactors]=this.enemies;
    const live=reactors.filter(d=>d.hp),count=live.length;
    const tier=Math.floor(core.output/25),cooling=core.coolOn===this.turn;
    const boost=count===1?6:4*count;
    const selfDestruct=count===1&&(live[0].hp-10)*(live[0].execution?.75:1)<=live[0].wound;
    const feed=cooling||core.stalledOn===this.turn||core.output===100||selfDestruct?0:
      count===1?20:15*count;
    return {count,tier,boost,feed,cooling,selfDestruct,blast:this.foe.drive.blast[tier]};
  }
  leakDrive(d,damage){
    const core=this.enemies[0],{leakStep,leak}=this.foe.drive;
    d.leakProgress+=damage;
    const loss=Math.min(core.output,Math.floor(d.leakProgress/leakStep)*leak);
    d.leakProgress%=leakStep;
    if(loss){
      core.output-=loss;
      this.events.push([0,'動力漏出 −'+loss,'down']);
    }
  }
  detonateDrive(d){
    const core=this.enemies[0];
    if(!core.hp||d.detonated)return;
    d.detonated=true;
    const {count,blast}=this.driveState(),critical=core.output===100;
    core.block=0;
    core.output=critical||!count?0:Math.max(0,core.output-30);
    this.debuff(core,'down',2);
    if(critical){
      this.debuff(core,'weak',2);
      core.stalledOn=this.turn;
    }
    this.events.push([0,critical?'臨界爆発':'動力炉の誘爆','down']);
    this.applyDamage(core,blast,true);
    if(!count&&core.hp){
      Object.assign(core,{name:'限界突破・BERSERK',stalledOn:this.turn,berserkOn:this.turn});
      this.events.push([0,core.name,'strength']);
    }
  }
  finishDrive(move,team){
    const [core,...reactors]=this.enemies;
    if(!core.hp)return;
    if(move.burnLife){
      // Self-damage does not count as player damage or trigger attack effects.
      core.hp=Math.max(0,core.hp-25);
      this.checkWound(core);
      for(const p of team)p.events.push([0,'生命燃焼 −25','hit']);
      return;
    }
    if(core.berserkOn!=null)return;
    const {feed}=this.driveState();
    if(move.overdrive){
      core.output=0;core.coolOn=this.turn+1;core.driveStep=0;
    }else if(!move.cooling&&!move.interrupted)core.driveStep++;
    const live=reactors.filter(d=>d.hp);
    if(live.length===1){
      const d=live[0];
      d.hp=Math.max(0,d.hp-10);
      for(const p of team)p.events.push([d.i,'片肺運転 −10','hit']);
      this.checkWound(d);
    }
    if(core.berserkOn==null)core.output=Math.min(100,core.output+feed);
  }
  nextCommandTurn(){return this.turn+1+this.turn%2}
  commandPrograms(d,turn=this.turn){
    const programs=this.foe.command.programs;
    const phase=Math.floor((turn-1)/2);
    const at=i=>programs[(phase+i-1)%programs.length];
    return this.enemies[0].dualFrom<=turn?[at(1),at(2)]:[at(d.i)];
  }
  assignCommands(){
    for(const d of this.enemies.slice(1))if(d.hp){
      const names=this.commandPrograms(d);
      d.device=names[0];
      d.name=(d.i===1?'左':'右')+'装置 ・ '+names.join('＋');
    }
  }
  reverseCommands(d){
    const [core,...devices]=this.enemies;
    if(!core.hp||d.feedbackDone)return;
    d.feedbackDone=true;
    core.control=Math.max(0,core.control-1);
    for(const name of this.commandPrograms(d)){
      this.events.push([0,name+'の逆流','down']);
      switch(name){
        case '増幅':core.str-=4;this.debuff(core,'down',2);break;
        case '修復':this.applyDamage(core,50,true);break;
        case '防壁':core.block=0;this.debuff(core,'weak',3);break;
        case '妨害':
          if(this.previewingBinds)break;
          ailments.clearConfusion(this);
          if(this.resolvingEnemies){this.drawDebt-=2;this.debt--}
          else{this.energy++;this.take(2,'card')}
          break;
      }
    }
    if(devices.some(x=>x.hp)){
      core.dualFrom=this.nextCommandTurn();
    }else if(core.hp){
      Object.assign(core,{control:0,block:0,errorTurn:this.turn,name:'統制不能・ERROR'});
      this.events.push([0,'統制崩壊','down']);
      this.applyDamage(core,40,true);
    }
  }
  finishCommand(move,team){
    const [core,...devices]=this.enemies;
    if(!core.hp)return;
    if(move.crashDamage){
      this.events.push([0,'処理落ち','down']);
      this.applyDamage(core,move.crashDamage,true);
    }
    if(!move.control||core.errorTurn!=null)return;
    core.control++;
    if(move.enforce){
      core.control=0;
      for(const d of devices)if(d.hp)d.hp=Math.min(d.max,d.hp+50);
      for(const p of team)p.events.push([0,'強制統制 ・ 装置回復＋50','shield']);
    }
  }
  executionPower(){
    const [core,d]=this.enemies;
    return d.hp?Math.min(3,Math.ceil(d.hp/50))*20+(core.verdicts===3?20:0):0;
  }
  executionMax(){
    const d=this.enemies[1];
    return Math.ceil((d.originalMax??d.max)*(5-d.breaks)/5);
  }
  bombStoppedByBind(){
    if(!this.foe?.guilty)return false;
    const d=this.enemies[1];
    return d.bind&&d.boundOn!==this.turn&&!this.previewDeviceBinds().enemies[1].hp;
  }
  stopExecution(d){
    const core=this.enemies[0];
    if(!core.hp||d.brokenOn!=null)return;
    d.originalMax??=d.max;
    d.brokenOn=this.turn;
    d.breaks++;
    const emergency=this.turn-core.trialStart===2&&d.firedOn!==this.turn;
    if(emergency)core.stoppedOn=this.turn;
    core.block=0;
    this.debuff(core,'weak',2);
    this.events.push([0,emergency?'緊急停止':'処刑失敗の反動','down']);
    this.applyDamage(core,emergency?50:30,true);
  }
  finishExecution(plans,team){
    const [core,d]=this.enemies;
    if(!core.hp)return;
    if(plans[0].move.reconstruct){
      const max=this.executionMax();
      queenForgeKit.restoreStrength(d);
      Object.assign(d,{hp:max,max,brokenOn:null,block:0,bind:0,wound:0,weak:0,down:0,
        frost:0,execution:false,str:0});
      for(const p of team){
        if(p.duet)p.duet.marks[1]=0;
        p.sight[1]=null;
        queenKit.forget(p,1);
        p.events.push([1,'処刑装置再建 ・ HP'+max,'shield']);
      }
    }else if(d.firedOn===this.turn){
      if(core.verdicts===3)core.verdicts=0;
      else if(d.convictedOn===this.turn){
        core.verdicts++;
        if(core.verdicts<3)core.str+=this.enemyStrength(2,team);
        for(const p of team)p.events.push([0,core.verdicts===3?'最終判決 ・ 次回＋20':'有罪判決 ・ 筋力＋2','strength']);
      }
      if(!d.hp)return;
      d.hp=d.max;
      for(const p of team)p.events.push([1,'再装填 ・ 全回復','shield']);
    }else return;
    core.trialStart=this.turn+1;
  }
  polarity(){
    const [,amp,wall]=this.enemies;
    const solo=!!amp.hp!==!!wall.hp;
    const mode=amp.hp&&(!wall.hp||this.turn%2)?'増幅':wall.hp?'防壁':null;
    return {mode,solo};
  }
  preparePolarity(){
    const core=this.enemies[0];
    core.converted??=0;
    // A shared battle calls begin once per player. Never refill a damaged shield twice.
    if(this.polarity().mode==='防壁'&&core.shieldTurn!==this.turn){
      core.shieldTurn=this.turn;
      core.block=this.enemyGuard(core,this.foe.poles.shield);
      this.events.push([0,'防壁展開 ＋'+core.block,'shield']);
    }
  }
  breakPole(d){
    const core=this.enemies[0];
    if(d.feedbackDone||!core.hp)return;
    d.feedbackDone=true;
    core.converted=0;
    const {mode}=this.polarity();
    if(mode!=='防壁')core.block=0;
    if(mode){
      this.events.push([0,'単極暴走 ・ '+mode,'strength']);
      this.preparePolarity();
      return;
    }
    core.collapseTurn=this.turn;
    this.debuff(core,'weak',2);this.debuff(core,'down',2);
    this.events.push([0,'双極崩壊','down']);
    this.applyDamage(core,50,true);
  }
  previewDeviceBinds(team=[this]){
    const targets=this.foe.broadcast||this.foe.genesis||this.foe.infinity||this.foe.justice||this.foe.eden||this.foe.maria?this.enemies:this.enemies.slice(1);
    if(!targets.some(d=>d.hp&&d.bind&&d.boundOn!==this.turn))return this;
    const sim=Object.assign(Object.create(Run.prototype),this,{
      previewingBinds:true,enemies:this.enemies.map(d=>({...d})),events:[],breakdown:[],stats:{...this.stats},resolvingAttack:false
    });
    if(this.foe.broadcast){
      // The receiver, repair queue and a tribute triggered by a camera
      // explosion belong to the preview. No need to clone the campaign.
      sim.enemies[0].studio=structuredClone(this.enemies[0].studio);
      if(this.queen)sim.queen=structuredClone(this.queen);
    }
    if(this.foe.eden){
      for(const key of ['hand','discard','draw','gone','prepared','handKeys','discounts','sight','incoming'])sim[key]=this[key].slice();
      if(this.alcor)sim.alcor=structuredClone(this.alcor);
      if(this.duet)sim.duet=structuredClone(this.duet);
      if(this.steam)sim.steam=structuredClone(this.steam);
    }
    for(const e of targets)if(e.bind&&e.boundOn!==this.turn){
      const d=sim.enemies[e.i];
      for(let i=0;i<this.bindTicks(team)&&d.hp;i++)sim.hurt(d,this.bindBase(d,team),true,'effect');
    }
    return sim;
  }
  breakJudgmentWing(d){
    const core=this.enemies[0];
    if(!core.hp||d.offline)return;
    // A rebuilt pair can trigger feedback again, but each blade shocks only once.
    const broken=2-this.wingCount(d);
    if(broken>d.shattered){
      const shock=10*(broken-d.shattered);
      d.shattered=broken;
      this.events.push([0,'破翼の衝撃','down']);
      this.applyDamage(core,shock,true);
    }
    if(d.hp||!core.hp)return;
    d.offline=true;
    this.events.push([0,d.name+' ・ 逆流','down']);
    if(d.device==='攻撃翼'){
      core.str-=2;this.debuff(core,'down',2);
    }else if(d.device==='防御翼'){
      core.block=0;this.debuff(core,'weak',2);
    }else{
      if(core.verdict>=6)core.interruptedOn=this.turn;
      core.verdict=0;
      this.applyDamage(core,30,true);
    }
    if(!core.hp||this.enemies.some(x=>x.device&&x.hp))return;
    Object.assign(core,{fallen:true,name:'堕天せし裁定者',block:0,verdict:0,
      interruptedOn:this.turn,judgmentStep:0,deferred:false});
    this.debuff(core,'weak',2);this.debuff(core,'down',2);
    this.events.push([0,'六翼崩壊','down']);
    this.applyDamage(core,40,true);
  }
  finishJudgment(move,team){
    const [core,,,j]=this.enemies;
    if(!core.hp||core.fallen&&move.interrupted)return;
    if(move.punish)core.verdict=0;
    else if(!core.fallen)core.verdict=Math.min(6,core.verdict+this.wingCount(j));
    core.deferred=!!move.defer;
    if(move.rebuild){
      const d=this.enemies[move.rebuild];
      Object.assign(d,{hp:Math.floor(d.max/2),rebuilt:true,offline:false,block:0,
        bind:0,frost:0,wound:0,weak:0,down:0,execution:false});
      for(const p of team){
        if(p.duet)p.duet.marks[d.i]=0;
        p.sight[d.i]=null;
        queenKit.forget(p,d.i);
        p.events.push([d.i,d.name+' ・ 再建','shield']);
      }
    }else if(!move.punish&&!move.interrupted)core.judgmentStep++;
  }
  previewBindTarget(e,team=[this]){
    if(!e.bind)return e;
    // Earlier ticks can change the phase or interrupt the upcoming action.
    const target={...e};
    const sim=Object.assign(Object.create(Run.prototype),this,{
      enemies:[target],events:[],breakdown:[],stats:{...this.stats},resolvingAttack:false
    });
    for(let i=0;i<this.bindTicks(team)&&target.hp;i++)
      sim.hurt(target,this.bindBase(target,team),true,'effect');
    return target;
  }
  soulPayout(e){
    const n=e.souls;
    return {damage:Math.min(e.deepGuard??Infinity,n<20?Math.floor(n/2):n),weak:n>=60?2:n>=40?1:0,
      block:this.tide===0&&n<40?(n<20?40:20):0,str:this.tide===0&&n<20?2:0};
  }
  settleSouls(e,team=[this]){
    const {damage,weak,block,str}=this.soulPayout(e);
    const burst=e.souls===60;
    if(burst){
      e.burstTurn=this.turn;
      if(this.legacyNautilusReplay)e.spectral=false;
    }
    for(const p of team)p.events.push([0,burst?'霊魂の暴走':'実体化 ・ 霊魂精算','down']);
    e.souls=0;
    if(damage)this.applyDamage(e,damage,true);
    else this.checkWound(e);
    if(!e.hp)return;
    if(weak)this.debuff(e,'weak',weak);
    if(block){
      e.block+=this.enemyGuard(e,block,team);e.str+=this.enemyStrength(str,team);
      for(const p of team)p.events.push([0,'怨念装甲 ＋'+block+(str?' ・ 筋力＋2':''),'shield']);
    }
  }
  damageHull(e,damage){
    e.hullDamage+=damage;
    const lost=Math.min(e.torpedoes-2,Math.floor(e.hullDamage/15));
    if(!lost)return;
    e.hullDamage-=15*lost;
    e.torpedoes-=lost;
    if(e.seaA10)e.seaBonus=15*Math.min(4,e.loadSize-e.torpedoes);
    this.events.push([0,'魚雷 −'+lost,'down']);
    if(!e.detonated&&e.loadSize-e.torpedoes>=4){
      e.detonated=true;
      if(e.seaA10)this.releaseSeaBossA10(e);
      this.events.push([0,'誘爆 ・ 弱体阻止','down']);
      this.applyDamage(e,20,true);
    }
  }
  initSubmarine(){
    const e=this.enemies[0],loaded=this.tide!==0;
    Object.assign(e,{loadSize:loaded?4:3,torpedoes:loaded?4:0,flood:0,located:false,sonarDamage:0});
    if(loaded)e.block=this.enemyGuard(e,this.tide===1?40:0);
  }
  destroyTorpedoes(e,n){
    const lost=Math.min(e.torpedoes,n);
    if(!lost||!e.hp)return;
    e.torpedoes-=lost;
    e.flood+=lost;
    this.events.push([e.i,'魚雷 −'+lost+'・浸水 '+e.flood,'down']);
    if(!e.torpedoes){
      this.events.push([e.i,'誘爆','down']);
      this.applyDamage(e,20,true);
    }
  }
  finishSubmarineRound(team){
    const e=this.enemies[0];
    if(!e.hp)return;
    if(this.tide===0){
      e.loadSize=Math.min(6,e.loadSize+1);
      e.torpedoes=e.loadSize;
      e.sonarDamage=0;
      e.located=false;
      e.block=this.enemyGuard(e,e.flood>=6?20:e.flood>=3?35:40,team);
      for(const p of team)p.events.push([0,'潜航・防御 ＋'+e.block,'shield']);
    }else if(this.tide===1){
      e.located=false;
      if(!e.torpedoes)this.debuff(e,'weak',1);
    }else e.torpedoes=0;
    if(e.flood>=9){
      this.events.push([0,'浸水','down']);
      this.applyDamage(e,10,true);
    }
  }
  startSong(){
    const {opening,durability}=this.foe.song;
    Object.assign(this.enemies[0],{songSize:opening,songHP:opening*durability});
  }
  damageSong(e,amount,echo=false){
    if(!e.songHP||!e.hp||amount<=0||e.sangOn===this.turn)return;
    const unit=this.foe.song.durability,old=Math.ceil(e.songHP/unit);
    const lost=Math.min(e.songHP,amount);
    e.songHP-=lost;
    const broken=old-Math.ceil(e.songHP/unit);
    if(echo)this.events.push([e.i,'反響 −'+lost,'down']);
    if(broken)this.events.push([e.i,e.songHP?'音符破壊 ×'+broken:'詠唱中断','down']);
  }
  jeffReduction(e,team=[this]){
    return (e.jDown||0)+team.filter(p=>p.hp&&p.jeff&&p.hand?.includes(jeffKit.wid(3))).length;
  }
  enemyOrder(team=[this]){
    // Both the self-frost forecast and the actual attacks use this order.
    const lethalWing=x=>Number(!!(x.wing&&x.hp&&x.bind&&this.bindDamage(x,team)>=x.hp));
    const devicesFirst=this.foe.drive||this.foe.command||this.foe.judge||this.foe.poles;
    return this.foe.mutation?mutationKit.order(this):this.foe.rail?railKit.order(this):
      this.lineup==='3-10'&&this.turn%3===1?[this.enemies[2],this.enemies[0],this.enemies[1]]:
      this.foe.genesis||this.foe.infinity||this.foe.eden?[...this.enemies]:devicesFirst?[...this.enemies.slice(1),this.enemies[0]]:
      this.foe.wings?[...this.enemies].sort((a,b)=>lethalWing(b)-lethalWing(a)):this.enemies;
  }
  intent(e,team,nextRed=false,committed=false){
    const plan=this.rawIntent(e,team,nextRed,committed);
    if(committed||nextRed)return plan;
    if(!this.rime)return sectorCombat.announce(this,e,plan);
    const preview=rimeKit.forecast(this,e,plan,team);
    if(e.mirror&&preview.selfFrost)preview.notice=zenMirror.notice(preview.packets,preview.guard);
    return sectorCombat.announce(this,e,preview);
  }
  rawIntent(e,team,nextRed=false,committed=false){
    if(this.stage==='zenMirror'&&e.mirror)return zenMirror.plan(this,e,team);
    if(this.foe.mutation)return mutationKit.preview(this,e,team,committed);
    if(this.foe.broadcast)return broadcastKit.preview(this,e,team,committed);
    const plan=this.foe.rail?railKit.preview(this,e,nextRed,team,committed):
      this.lineup?formationRules.preview(this,e):this.foe.zen?zenCombat.plan(this,e):enemyRules.forecast(this,e,team);
    if(this.foe.rail&&nextRed){
      // Debuffs with one turn left expire before the next signal.
      plan.attack=damageTaken(plan.attack,this.frail>1);
      if(plan.move.follow){
        const n=plan.move.followPower;
        plan.move.followPower=damageTaken(e.down>1?enemyRules.reduced(n):n,this.frail>1);
      }
      return plan;
    }
    if(this.stage==='ferryman'){
      const type=this.sea?.types?.[this.tide];
      if(type==='攻撃'){plan.move.follow=1;plan.move.followPower=this.incomingDamage(enemyRules.enemyPower(6,this))}
      if(type==='パワー')plan.move.ferryDraw=true;
    }
    const reduction=this.jeffReduction(e,team);
    if(this.foe.rail&&plan.move.follow){
      const n=Math.max(0,plan.move.followPower-reduction-(e.suppressed||0));
      plan.move.followPower=this.incomingDamage(e.down?enemyRules.reduced(n):n);
    }
    if(reduction&&plan.value>0){plan.base-=reduction;plan.attack=Math.max(0,e.down?enemyRules.reduced(plan.base):plan.base)}
    if(e.suppressed&&plan.value>0){
      plan.base-=e.suppressed;
      plan.attack=Math.max(0,e.down?enemyRules.reduced(plan.base):plan.base);
    }
    // A negative strength modifier can exceed a sector attack's base power.
    if(plan.attack<0)plan.attack=0;
    // Maternal instinct and retaliation boost only the first hit.
    if(plan.move.rage){
      const base=Math.max(0,plan.base+enemyRules.enemyPower(plan.move.rage,this)),first=e.down?enemyRules.reduced(base):base;
      if(plan.hits===1){plan.base=base;plan.attack=first;}
      else plan.firstBonus=this.incomingDamage(first)-this.incomingDamage(plan.attack);
    }
    if(plan.move.last){
      const last=Math.max(0,enemyRules.enemyPower(plan.move.last+e.str,this)-(e.suppressed||0)-reduction);
      plan.move.followPower=this.incomingDamage(e.down?enemyRules.reduced(last):last);
    }
    if(e.queenStrLoss&&plan.value>0)plan.base=Math.max(0,plan.base);
    plan.attack=this.incomingDamage(plan.attack);
    if(this.queenForge)queenForgeKit.suppress(this.queenForge,e,plan,this.legacyQueenOrdersReplay);
    if(e.queenGuardCut&&e.queenGuardCut.turn===this.turn)queenForgeKit.suppressGuard(plan,e.queenGuardCut.amount);
    const effect=!this.lineup&&!this.foe.rail&&ailments.predict(this,e,plan);
    if(effect)plan.ailment=effect;
    return plan;
  }
  nextAttackMultiplier(){
    // Objects and ice reserves use the attack pipeline but are separate card types.
    const arms=this.owns('berkano_arms')&&(!this.resolvingCard||this.supportTurn?.attackCard);
    return (arms?2:1)*(this.nerveReady?2:1)*(this.firstAttack&&this.owns('meteor')?2:1)*
      (this.attackClock===9&&this.owns('decade')?2:1);
  }
  attackBase(n,includesStrength=false){
    if(!(n>0))return n;
    if((this.elias?.severed||this.yato||this.koga||this.rime||this.concert)&&!includesStrength){
      n+=this.strength;
      includesStrength=true;
    }
    if(!includesStrength&&this.analysisLoss)n-=this.analysisLoss;
    if(!includesStrength&&this.labHowl)n-=this.labHowl;
    if(!includesStrength&&this.owns('gauntlet'))n++;
    if(!includesStrength&&this.amane==='training')n+=2;
    if(!includesStrength&&this.owns('itome_instinct'))n+=2*this.turn;
    if(this.itome==='muscle')n+=4;
    return Math.max(0,n);
  }
  attackPower(n,includesStrength=false){
    return this.attackBase(n,includesStrength)*(this.cardMultiplier??this.nextAttackMultiplier());
  }
  // Lock the multiplier once for every target, follow-up and hit of this card.
  beginAttack(){
    this.cardMultiplier=this.nextAttackMultiplier();
    this.firstAttack=false;
    if(this.nerveReady)this.nerveReady=false;
    if(this.owns('decade')){
      this.attackClock=((this.attackClock||0)+1)%10;
      if(this.attackClock===0)this.events.push([-1,'十刻　威力×'+this.cardMultiplier,'strength']);
    }
  }
  damageDealt(n){
    return this.moonDamage(this.itome==='vision'?Math.floor(n*1.25):n);
  }
  displayedAttack(n){
    return this.damageDealt(this.attackPower(n));
  }
  effectPower(e,n,kind='effect',uncapped=false,amplifyWeak=false,overflow=false){
    if(!overflow)n=this.damageDealt(n);
    if(kind!=='effect'){
      if(this.down&&!overflow)n=enemyRules.reduced(n);
      const frost=this.direct?.[e.i]??(kind==='finisher'&&this.coop&&e.frost?frostMultiplier(e.frost):1);
      if(frost!==1)n=Math.floor(n*frost);
    }
    if(this.stage===17&&e.brokenOn!=null)n=Math.floor(n*(this.legacyGaiusReplay?1.5:1.3));
    if(e.a10Seals&&this.foe.eden&&n>0)n=Math.max(1,Math.floor(n*(100-20*e.a10Seals)/100));
    if(e.seaA10!=null&&n>0)n=Math.max(1,Math.floor(n*this.seaDamagePercent(e)/100));
    if(this.foe?.drive&&!e.device&&e.coolOn===this.turn)n=Math.floor(n*1.5);
    if(this.foe?.poles){
      const {mode}=this.polarity();
      if(e.device&&e.device===mode)n=Math.ceil(n/2);
      else if(e.device||mode==='増幅')n=Math.floor(n*1.5);
    }
    const damage=amplifyWeak&&e.weak?Math.floor(n*1.5):damageTaken(n,e.weak);
    if(this.lineup&&e.role==='exposed'&&this.tide===0)return Math.ceil(damage*1.5);
    return e.spectral&&!uncapped?Math.min(1,damage):damage;
  }
  hurt(e,n,pierce=false,kind='attack',includesStrength=false,damageCap=Infinity,amplifyWeak=false,overflow=false){
    // A falling sword uses the normal attack modifiers, but cannot trigger another drop.
    const regular=kind==='attack'||kind==='rimeFall';
    if(regular&&this.jeff&&n>0){
      if(jeffKit.has(this,4))n+=2;
    }
    if(!e.hp) return;
    // A scheduled hit brought forward by 彼岸桜 keeps its start-of-turn damage.
    const scheduled=kind==='scheduled';
    if(scheduled)kind='effect';
    // Block and Strength penalties can reduce a landed hit to zero.
    const rimeHit=this.rimeTargets&&kind==='attack'&&n>0;
    if(!scheduled&&this.resolvingAttack&&n>0){
      if(this.cardMultiplier==null)this.beginAttack();
      if(regular&&this.concertBoost)n+=this.concertBoost;
      // Burial and other triggered effects are not blows dealt by Elias.
      n=this.attackPower(n,includesStrength||(!regular&&!!this.elias?.severed));
    }
    if(kind!=='effect'&&this.direct&&this.key!=='ice'&&e.frost){
      if(!this.direct[e.i]){
        this.direct[e.i]=frostMultiplier(e.frost);
        if(!e.polaris){
          if(e.frost>=combatRules.frostLimit)this.events.push([e.i,'shatter','sfx']);
          e.frost=remainingFrost(e.frost);
        }
      }
    }
    // After a burst the ordinary spectral cap still applies, without refilling souls.
    const storing=this.foe.nautilus&&e.spectral&&e.burstTurn!==this.turn;
    if(!this.jeff?.fixedBolt)n=this.effectPower(e,n,kind,storing,amplifyWeak,overflow);
    else if(e.spectral&&!storing)n=Math.min(1,n);
    n=Math.min(n,damageCap);
    if(storing&&n>1){
      const before=Math.floor(e.souls/10);
      e.souls=Math.min(60,e.souls+n-1);
      if(e.seaPlate)e.seaPlate=Math.max(0,e.seaPlate-5*(Math.floor(e.souls/10)-before));
      n=1;
    }
    const spec=enemyRules.encounters[e.stage??this.stage];
    if(this.stage==='hermit'&&e.device&&this.tide===1)n=Math.min(n*2,damageCap);
    if(this.formationInfo&&(regular||kind==='finisher'))formationRules.attacked(this,e,n);
    else if(regular&&spec.sector===2){
      if(spec.local===1&&this.tide===0)n=Math.ceil(n*1.5);
      if(spec.local===2&&this.tide===2&&this.cardResolving&&n>0){
        const loss=Math.max(0,2-this.block);
        this.block=Math.max(0,this.block-2);
        this.lose(loss);
        if(loss&&!this.shocked&&!this.queenBlockStatus()){
          this.shocked=true;this.shockTurn=this.turn;
          this.events.push([-1,'次ターン脱力','down']);
        }
        this.events.push([-1,loss?'−'+loss:'ブロック',loss?'hit':'shield']);
      }
    }
    if(regular&&!pierce&&!e.device&&spec.judge)n=Math.ceil(n*(5-this.wingCount(this.enemies[2]))/5);
    if(regular&&!pierce&&!e.device&&spec.sector===3&&!spec.genesis&&!spec.justice&&!spec.poles&&!spec.command&&
        this.enemies.some(x=>x.hp&&x.device==='防壁'&&(x.owner??0)===e.i))n=Math.ceil(n*(spec.kind==='fight' ? .5 : .65));
    if(this.stage===14&&!e.device&&kind!=='effect'&&n>(pierce?0:e.block))e.mirrorHits=(e.mirrorHits||0)+1;
    const phaseHit=e.infinityForm===3&&e.spectral&&n>0;
    const damage=this.applyDamage(e,n,pierce,kind!=='effect');
    if(phaseHit&&e.infinityForm===3&&e.hp)this.disruptPhase(e,pierce&&kind!=='effect'?2:1);
    if(this.foe.nautilus&&e.hp){
      if(storing&&e.souls===60)this.settleSouls(e);
      // Only HP removed by hits counts. Settlement and detonation bypass hurt().
      if(this.tide===1&&e.torpedoes>2)this.damageHull(e,damage);
    }
    if(rimeHit)rimeKit.afterHit(this,e);
  }
  applyDamage(e,n,pierce,isHit=false,feedback=false){
    if(isHit&&this.foe.mutation)n=mutationKit.hit(this,e,n);
    if(e.airRole==='chair'&&broadcastKit.state(this).solid!==this.turn)n=Math.min(1,n);
    n=Math.max(0,n);
    if(n&&e.a10Seals&&this.foe.genesis&&!feedback){
      const device=this.designatedDevice();
      if(device){
        const share=Math.floor(n*(10+20*e.a10Seals)/100);
        if(share)this.applyDamage(device,share,pierce);
        n-=share;
        if(!e.hp)return 0;
      }
    }
    const shield=pierce?0:Math.min(n,e.block);
    if(this.eventBattle?.incision)n=sectorCombat.clamp(this,e,n,shield);
    e.block-=shield;
    if(e.a10Plate&&isHit&&n>0)this.losePlate(e);
    if(e.seaPlate&&isHit&&n>0)e.seaPlate--;
    if(e.a10MoonGuard&&!e.block)this.releaseFirstBossA10();
    // Only HP lost consumes the allowance. Absorbed damage is not overkill.
    if(e.deepGuard!=null){
      n=shield+Math.min(n-shield,e.deepGuard);
      e.deepGuard-=n-shield;
    }
    if(this.foe.mutation)n=shield+mutationKit.account(this,e,n-shield);
    const damage=Math.min(e.hp,n-shield);
    if((e.stage??this.stage)===13&&e.storedBlood){
      const tiers=n=>Math.min(3,Math.floor(n/10));
      const lost=Math.min(e.storedBlood,3*(tiers(e.taken+damage)-tiers(e.taken)));
      if(lost){
        e.storedBlood-=lost;
        this.events.push([e.i,'血液 −'+lost,'down']);
      }
    }
    e.taken+=damage;
    if(e.epoch&&e.epoch<3&&e.taken>=100&&e.taken-damage<100)e.creation=Math.max(0,e.creation-10);
    if(this.foe.command&&e.device&&e.taken>=this.foe.command.cutoff&&e.taken-damage<this.foe.command.cutoff&&e.hp>damage)
      this.events.push([e.i,'命令遮断','down']);
    e.largest=Math.max(e.largest,damage);
    this.stats.damage+=damage;
    this.breakdown.push({target:e.name,targetIndex:e.i,attack:n,shield,pierce,damage,overkill:n-shield-damage});
    e.hp-=damage;
    if(damage||shield)sectorCombat.hit(this,e,damage,shield,isHit);
    if(damage&&e.labRole==='camo'&&!e.step)e.hpHits=(e.hpHits||0)+1;
    if(damage&&this.foe.broadcast)broadcastKit.damaged(this,e,damage);
    if(damage&&this.foe.rail)railKit.damaged(this,e,isHit);
    if(this.foe.dagon&&e.hp)this.damageDagon(e,damage,shield);
    if(this.foe.nautilus&&e.hp&&!e.deep&&e.hp*2<=e.max){
      e.deep=true;
      this.events.push([0,'第二形態 ・ 冥海航行','strength']);
    }
    if(this.stage===16&&e.hp*2<=e.max)e.moonAwake=true;
    const hitEvent=[e.i,'−'+damage,'hit',damage];
    if(this.jeff?.fixedBolt)hitEvent.push('lightning',this.jeff.boltCount);
    this.events.push(hitEvent);
    if(this.foe.nereis){
      if(e.seaA10&&this.tide===2){
        e.surfacingDamage+=damage;
        if(e.surfaced&&e.surfacingDamage>=80)this.releaseSeaBossA10(e);
      }
      if(this.breathDamage<30&&this.breathDamage+damage>=30)this.recoverBreath(1);
      this.breathDamage+=damage;
      if(e.hp&&!e.eternal&&e.hp*2<=e.max){
        e.eternal=true;
        this.events.push([0,'第二形態 ・ 永遠の海','strength']);
      }
    }
    if(this.foe.song)this.damageSong(e,damage);
    if(this.foe.submarine&&e.located&&e.torpedoes&&damage){
      e.sonarDamage+=damage;
      const lost=Math.floor(e.sonarDamage/15);
      e.sonarDamage%=15;
      this.destroyTorpedoes(e,lost);
    }
    if(this.stage===17&&e.hp){
      const step=this.legacyGaiusPostureReplay?15:this.foe.postureStep;
      const tier=hp=>Math.min(2,Math.floor(hp/step));
      const shattered=shield>0&&!e.block&&e.parrying;
      if(shattered)e.parrying=false;
      this.breakPosture(e,(shattered?10:0)+5*(tier(e.taken)-tier(e.taken-damage)),shattered?'盾破壊':'体勢');
      if(!e.asura&&e.hp*2<=e.max){
        e.asura=true;e.postureMax+=10;e.cycleStart=this.turn;
        if(e.brokenOn==null)e.posture+=10;
        e.block=0;e.parrying=false;
        this.events.push([e.i,'修羅の境地','strength']);
      }
    }
    if(damage&&this.key==='blood'&&e.hp&&!this.roaring&&this.activePowers.some(k=>(cards[k].base||cards[k].raw||k)==='roar')){
      this.roaring=true;this.addWound(e,damage);this.roaring=false
    }
    this.checkWound(e,n-shield-damage,damage>0);
    // A lethal hit detonates at the pre-hit output, before its final leak.
    if(this.foe.drive&&e.device&&damage)this.leakDrive(e,damage);
    if(this.foe.poles&&!e.device&&e.hp&&shield&&!e.block&&e.shieldTurn===this.turn){
      this.debuff(e,'down',1);
      this.events.push([0,'防壁破砕 ・ 脱力1','down']);
      this.applyDamage(e,20,true);
    }
    return damage;
  }
  deviceFeedback(d){
    const core=this.enemies[d.owner??0];
    if(!core.hp||d.feedbackDone)return;
    d.feedbackDone=true;
    this.events.push([core.i,d.device+'の逆流','down']);
    switch(d.device){
      case '増幅':core.str-=3;break;
      case '防壁':core.block=0;this.debuff(core,'weak',2);break;
      case '修復':this.applyDamage(core,30,true);break;
      case '照準':core.cancelNext=true;break;
      case '分身':this.applyDamage(core,20,true);this.debuff(core,'down',1);break;
      case '妨害':
        ailments.clearSeal(this);
        if(this.resolvingEnemies)this.drawDebt-=2;
        else this.take(2,'card');
        break;
      case '副砲':this.applyDamage(core,25,true);break;
      case '燃料':this.applyDamage(core,40,true);break;
    }
  }
  checkWound(e,overkill=0,damaged=false){
    if(e.deepGuard==null&&!e.spectral&&e.hp&&e.hp*(e.execution?.75:1)<=e.wound&&
        (!this.foe.mutation||!mutationKit.protectedBody(this,e))){
      e.hp=0;
      damaged=true;
      this.events.push([e.i,'傷で撃破','woundKill']);
      if(this.foe.broadcast)broadcastKit.damaged(this,e,0);
      if(this.foe.rail&&this.enemies[0].rushLeft)railKit.damaged(this,e,false);
    }
    seaCombat.breakLock(this,e);
    if(this.foe.rematch&&!e.hp&&!e.partner){
      e.partner=true;e.hp=Math.ceil(e.max*.3);
      if(e.form<3){e.form=3;e.step=0;e.changed=this.turn}
      this.events.push([0,this.foe.trait+'　＋'+e.hp,'shield','kuonRevive',e.hp]);
    }
    if(this.foe.genesis){
      if(!e.device)this.changeGenesis(e);
      else if(!e.hp)this.breakGenesis(e);
    }
    if(e.infinityForm===4){
      if(e.heartOpen){
        e.heartHP=e.hp;
        if(!e.hp)this.events.push([0,'永久機関、完全停止','down']);
      }else if(!e.hp)this.exposeHeart(e,overkill);
    }else if(this.foe.infinity&&!e.device&&!e.hp)this.stopInfinity(e);
    if(this.foe.infinity&&e.replica&&!e.hp)this.breakReplica(e);
    if(this.foe.infinity&&e.device==='修復'&&!e.hp&&!e.broken&&this.enemies[0].a10Seals&&this.enemies[0].infinityForm===1&&this.enemies[0].hp){
      e.broken=true;
      this.breakFinalSeal();
    }
    if(this.foe.judge&&e.device)this.breakJudgmentWing(e);
    if(this.foe.poles&&e.device&&!e.hp)this.breakPole(e);
    if(this.foe.guilty&&e.device&&!e.hp)this.stopExecution(e);
    if(this.foe.command&&e.device&&!e.hp)this.reverseCommands(e);
    if(this.foe.drive&&e.device&&!e.hp)this.detonateDrive(e);
    if(this.foe.justice){
      if(!e.device)this.awakenJustice();
      else if(!e.hp)this.inheritJustice(e);
    }
    if(this.foe.eden&&this.enemies[0].hp){
      if(e.sun&&!e.hp)this.breakSun(e);
      if(!e.sun&&!e.night&&e.hp*2<=e.max){
        Object.assign(e,{night:true,name:'終焉管理AI・EDEN',edenStep:e.edenStep===-1?-1:0});
        this.events.push([0,'第二形態 ・ 終焉管理AI','strength']);
        this.manifestSuns(this.sunsetCount());
      }
    }
    if(this.foe.maria&&e.device&&!e.hp)this.breakMariaDevice(e);
    if(this.foe.brood){
      if(!e.hp&&e.device)this.reverseLife(e);
      if(!e.device&&e.hp&&!e.cradle&&e.hp*2<=e.max){
        e.cradle=true;
        this.events.push([0,'第二形態 ・ 深淵の揺籃','strength']);
      }
    }
    if(!e.hp&&this.foe.heads&&e.regrowAt==null){
      const other=this.enemies[1-e.i];
      e.regrowAt=this.turn+1;
      Object.assign(e,{block:0,bind:0,frost:0,wound:0,weak:0,down:0,execution:false});
      if(other?.hp){
        const guard=this.enemyGuard(other,this.foe.heads[other.i].protect);
        other.block+=guard;
        this.events.push([other.i,'再生を守る ＋'+guard,'shield']);
      }
    }
    if(!e.hp&&e.wing&&e.brokenOn==null){
      e.brokenOn=this.turn;
      const core=this.enemies[0],other=this.enemies[3-e.i];
      if(core.a10Active)this.releaseFirstBossA10();
      if(core.hp&&!other.hp&&core.fellOn==null){
        core.fellOn=this.turn;
        core.legacy=other.brokenOn===this.turn?null:e.name;
        core.block=0;
        this.events.push([0,'墜落','down']);
        this.applyDamage(core,20,true);
      }
    }
    if(!e.hp&&e.device==='瓦礫'&&!e.shattered){
      e.shattered=true;
      const boss=this.enemies[0];
      if(boss.a10Active&&++boss.a10Rubble===3)this.releaseFirstBossA10();
      if(boss.hp)this.applyDamage(boss,3,true);
    }
    if(!e.hp&&this.formationInfo)formationRules.killed(this,e);
    if(damaged&&!e.hp&&!e.infinityRevive&&!e.escaped)railEventKit.kill(this);
    if(!e.hp&&e.device&&this.foe.sector===3&&this.foe.kind==='fight')this.deviceFeedback(e);
    if(!e.hp&&!e.device&&this.foe.sector===3&&(e.stage!=null||this.foe.kind==='fight')){
      for(const d of this.enemies)if(d.device&&(d.owner??0)===e.i)d.hp=0;
    }
  }
  addWound(e,n){
    if(!e.hp||this.blockDebuff(e,n))return;
    if(this.awake==='blood2'&&n>0){
      n*=2;e.execution=true;
      e.wound+=n;
      if(!this.wounded){this.wounded=true;this.hurt(e,e.wound,false,'effect')}
    }else e.wound+=n;
    this.checkWound(e);
  }
  bindTicks(team){return 1+team.reduce((sum,p)=>sum+(p.hp?p.echo:0),0)}
  bindDamage(e,team=[this]){
    if(e.infinityForm===4){
      const after=this.previewBindTarget(e,team);
      return after.heartOpen===e.heartOpen?e.hp-after.hp:e.hp;
    }
    if(e.infinityForm===3){
      const after=this.previewBindTarget(e,team);
      return after.infinityForm===3?e.hp-after.hp:e.hp;
    }
    if(this.foe.broadcast)return e.hp-this.previewDeviceBinds(team).enemies[e.i].hp;
    if(this.foe.genesis&&this.enemies[0].a10Seals){
      const after=this.previewDeviceBinds(team).enemies[e.i];
      // A phase change can replace the device in this slot before its bind ticks.
      return after.generation===e.generation?e.hp-after.hp:0;
    }
    if(this.foe.nautilus||this.foe.dagon)return e.hp-this.previewBindTarget(e,team).hp;
    if(e.deepGuard!=null)return Math.min(e.deepGuard,this.effectPower(e,this.bindBase(e,team))*this.bindTicks(team));
    return Math.min(e.hp,this.effectPower(e,this.bindBase(e,team))*this.bindTicks(team));
  }
  bindBase(e,team){
    if(!e.bind||!team.some(p=>p.hp))return 0;
    const power=e.bind+team.reduce((sum,p)=>sum+(p.hp&&(p.awake==='chain1'||p.fullAwakening)?Math.floor(e.bind/2):0),0);
    return this.foe.poles&&e.device?power:Math.min(e.hp,power);
  }
  blockDebuff(e,n){return !!e.ward&&formationRules.ward(this,e,n)}
  debuff(e,kind,turns){
    if(!e.hp||this.blockDebuff(e,turns))return;
    e[kind]+=turns;
    if(this.steam&&turns>0&&(kind==='down'||kind==='weak'))steamKit.signal(this,kind);
  }
  chain(e,n){
    if(!e.hp||this.blockDebuff(e,n))return;
    if((this.awake==='chain1'||this.fullAwakening)&&n>0){n+=2;this.gainBlock(3)}
    e.bind+=n;
    this.stats.chains=Math.max(e.bind,this.stats.chains);
    this.events.push([e.i,'拘束 '+e.bind,'chain']);
  }
  aim(index){
    if(this.bj?.round||this.bj?.pending)return;
    if(this.phase==='battle' && this.enemies[index]?.hp)this.target=index;
  }
  objectAttack(id){return cards[id].atk+this.power+(this.awake==='chain0'||this.fullAwakening?5:0)}
  barricadeBlock(id,card=cards.barricade){return card.tune.block+this.objectAttack(id)*(card.tune.objectScale||1)}
  recycledObjects(){return this.gone.filter(id=>cards[id].atk).slice(-3)}
  recycleDamage(c=cards.recycle){
    return this.gone.filter(id=>cards[id].atk).slice(c.base?-5:-3)
      .reduce((sum,id)=>sum+this.objectAttack(id),c.tune.hit);
  }
  gainBlood(n){
    const gain=Math.min(20-this.blood,n);
    this.blood+=gain;this.stats.blood+=gain;
  }
  spendBlood(n){
    if(!n)return;
    this.blood-=n;
    this.bloodSpent=(this.bloodSpent||0)+n;
    if(!this.beast)return;
    // Each copy counts from activation. Keep simulated plays isolated.
    if(this.heartCounters?.length){
      let gains=0;
      this.heartCounters=this.heartCounters.map(({step,count})=>{
        gains+=Math.floor((count+n)/step);
        return {step,count:(count+n)%step};
      });
      if(gains){
        this.strength+=gains;
        this.hp=Math.min(this.max,this.hp+2*gains);
        this.pulse('blood_血獣の心臓');
        this.events.push([-1,'筋力＋'+gains,'strength']);
      }
    }
  }
  funeralDamage(c,extra=0){
    return c.tune.funeral+(this.beast?Math.floor(((this.bloodSpent||0)+extra)*(c.base?1.5:1)):0);
  }
  rageCounter(id){
    const {rageEvery:every,rageGain:gain}=cards[id].tune;
    return {id,every,gain,count:0,earned:0};
  }
  advanceRage(){
    if(!this.rageCounters.length)return;
    let bonus=0;
    for(const counter of this.rageCounters){
      if(++counter.count<counter.every)continue;
      counter.count=0;
      counter.earned+=counter.gain;
      bonus+=counter.gain;
    }
    this.strength+=bonus;
    this.events.push([-1,'rage','ragePulse',bonus]);
    if(bonus)this.events.push([-1,'筋力＋'+bonus,'strength']);
  }
  eyeFlash(){
    if(this.eyeFlashUsed)return;
    this.eyeFlashUsed=true;
    this.events.push([-1,this.key,'eyeFlash']);
  }
  transform(){
    if(this.koga)return kogaKit.rage(this);
    if(this.key!=='blood'||this.beast||!this.hp)return;
    this.beast=true;
    this.eyeFlash();
    this.events.push([-1,'howl','sfx']);
  }
  revivalSource(){
    if(this.vials?.slots.includes('revive'))return 'vial';
    if(this.supply==='revive'&&!this.revived)return 'device';
    if(this.owns('berkano_rebirth')&&!this.reborn)return 'rebirth';
    if(this.owns('jReturn')&&!this.jReturned)return 'return';
  }
  revivePlayer(source){
    if(source==='vial')return this.reviveVial();
    if(source==='device'){
      this.revived=true;
      this.hp=this.owns('kuze_revive')?this.max:Math.ceil(this.max*.4);
      if(this.owns('kuze_revive'))this.block+=30;
      this.events.push([-1,'緊急蘇生装置','revival',this.hp,this.block]);
    }else if(source==='rebirth'){
      this.reborn=true;
      this.max=Math.max(1,Math.floor(this.max*4/5));
      this.hp=this.max;
      this.events.push([-1,'不死の肉体','revival',this.hp,this.block]);
    }else if(source==='return'){
      this.jReturned=true;
      this.hp=this.max;
      this.events.push([-1,'冥府からの帰還','revival',this.hp,this.block]);
    }
  }
  lose(n,self=false,upkeep=false,revivals=null,attacker=null){
    let loss=Math.min(this.hp,n);
    if(this.hp&&loss===this.hp){
      const slot=this.activePowers.findIndex(id=>cards[id].tune.insurance);
      if(slot>=0){
        const [id]=this.activePowers.splice(slot,1);
        loss--;
        this.gainBlock(cards[id].tune.insurance);
        this.events.push([-1,'保険契約','shield']);
      }
    }
    this.hp-=loss;if(this.personalWound>=this.hp)this.hp=0;
    if(loss&&this.railBattle?.glass)railEventKit.breakGlass(this);
    if(loss)sectorCombat.loss(this,loss);
    if(this.formationInfo&&attacker)formationRules.hitPlayer(this,attacker,loss);
    if(this.foe?.broadcast&&attacker&&loss)broadcastKit.hitPlayer(this,attacker);
    if(this.foe?.rail&&attacker&&loss)railKit.hitPlayer(this,attacker);
    if(!this.hp&&loss){
      const source=this.revivalSource();
      if(source&&revivals)revivals.set(this,source);
      else if(source)this.revivePlayer(source);
    }
    if(loss&&this.hp*2<=this.max&&!revivals?.has(this))this.transform();
    if(self&&loss&&this.selfLoss===this.lossStart){const b=this.defensePower('血肉再生',7,10);if(b)this.gainBlock(b)}if(self)this.selfLoss+=loss;else this.received+=loss;
    if(this.key==='blood')this.gainBlood(loss*(self&&this.awake==='blood0'?2:1));
    if(this.koga&&!upkeep&&loss)this.gainBlood(loss);
    if(self){
      if(this.key==='blood'&&loss)this.events.push([-1,'pulse','bloodFX',loss]);
      if(loss&&this.roar)this.pulse('roar');
      if(loss){this.strength+=this.roar;this.advanceRage()}
      if(loss&&this.owns('badge'))this.gainBlock(2);
      this.events.push([-1,'−'+loss,'hit']);
    }
    return loss;
  }
  bloodHit(id,e,n){
    if(!e.hp)return;
    if(clawCards.has(id))this.events.push([e.i,'rake','bloodFX']);
    if(id==='bloodarm')this.events.push([e.i,'arm','bloodFX',this.blood]);
    if(this.strength)this.pulse('blood_紅の代償','blood_月蝕の獣');
    this.hurt(e,Math.floor((n+this.strength)*(this.awake==='blood1'&&this.hp*2<=this.max?1.5:1)),false,'attack',true);
  }
  get volleyLimit(){return this.awake==='chain2'||this.fullAwakening?8:5}
  get resonanceLimit(){return this.awake==='kanade2'?4:5}
  lancePreview(c,e=this.enemies[this.target],charged=false){
    const v=c.tune;
    return {power:(v.lancePower||v.lanceAll)+(e?.bind?v.bindBonus||0:0),
      count:Math.min(this.volleyLimit,this.volley+(charged?0:v.charge||0))*(v.volleyScale||1)};
  }
  fireLances(c,target){
    const {count}=this.lancePreview(c,target,true);
    if(this.volley>=this.volleyLimit)this.eyeFlash();
    for(let wave=0;wave<count;wave++){
      if(!target.hp)target=this.enemies.find(x=>x.hp);
      if(!target)break;
      for(const x of c.tune.lanceAll?this.enemies:[target]){
        if(!x.hp)continue;
        const {power}=this.lancePreview(c,x);
        this.events.push([x.i,wave,'lanceFX',(c.base||c.raw||c.id)==='beam']);
        this.hurt(x,power);
      }
    }
    this.lanced=true;this.volley=Math.min(this.volleyLimit,this.volley+1);
  }
  // Resolve a card's ordered effects. Replays pass through the same damage hooks.
  resolveEffects(c,e,iceHit){
    const hit=(n,x=e,hits=1)=>{
      if(iceHit)return iceHit(x,n,hits);
      for(let i=0;i<hits&&x.hp;i++){
        if(this.key==='blood')this.bloodHit(c.base||c.raw||c.id,x,n);
        else this.hurt(x,n+this.strength,false,'attack',true);
      }
    };
    const all=fn=>this.enemies.filter(x=>x.hp).forEach(fn);
    const bloodBeforePayment=this.blood;
    const spent=this.gone.filter(id=>cards[id].atk);
    for(const [op,n] of c.actions){
      switch(op){
        case 'hit':hit(this.beast?(c.tune.beastHit??n):n);break;
        case 'quadHit':hit(n,e,4);break;
        case 'finishHit':hit(n+(this.energy===0?c.tune.finishBonus:0));break;
        case 'detonate':if(!e.hp)all(x=>hit(n,x));break;
        case 'delayedHit':if(e.hp)(this.delayedHits??=[]).push({target:e.i,amount:this.resolvingAttack?this.attackPower(n):this.attackBase(n)});break;
        case 'nextShield':this.nextShield+=this.blockGain(n);break;
        case 'cutBlock':case 'cutBalance':
        case 'autoSelect':case 'exhaustShield':case 'autoShield':case 'study':case 'secondShot':case 'autoEnergy':
        case 'criticalWave':case 'insurance':case 'finishBonus':break;
        case 'multi':hit(n,e,2);break;
        case 'triple':hit(n,e,3);break;
        case 'beastMulti':hit(n+(this.beast?5:0),e,2);break;
        case 'five':hit(n,e,5);break;
        case 'all':all(x=>hit(n,x));break;
        case 'block':this.gainBlock(n+(this.beast?c.tune.beastGuard||0:0));break;
        case 'beastGuard':break; // Apply before block reduction.
        case 'beastDraw':if(this.beast)this.take(n,'card');break;
        case 'draw':this.take(n,'card');break;
        case 'drawTo':this.take(Math.max(0,n-this.hand.length),'card');break;
        case 'energy':this.energy+=n;break;
        case 'bind':this.chain(e,n);break;
        case 'randomBind':for(let i=0;i<3;i++){const x=this.randomOrder(this.enemies.filter(t=>t.hp))[0];if(x)this.chain(x,n)}break;
        case 'punch':hit(3,e,n);break;
        case 'frenzy':hit(5,e,n);break;
        case 'ramHit':hit(this.block*n);break;
        case 'bone':this.gainBlock(this.beast?(c.base?25:20):n);this.nextShield+=this.blockGain(this.beast?(c.base?15:10):(c.base?10:7));break;
        case 'iceMake':this.give(['','shard','spear','berg'][n]);break;
        case 'emptyShard':if(!this.reserve.length)this.generate('shard',n);break;
        case 'fuse':if(this.reserve.length>=2)this.give(mergedIce(Math.floor(1.5*this.reserve.splice(-2).reduce((s,k)=>s+cards[k].ice,0))));break;
        case 'accelerateDraw':case 'timeDraw':break;
        case 'freeHand':this.discounts=this.hand.map(k=>cards[k].cost);break;
        case 'shuffleDraw':{
          // The card being played enters discard only after its effects resolve.
          const pageDraw=this.radio?.key!=null?broadcastKit.shuffleHand(this):this.returnDiscardToDeck([...this.draw,...this.hand]);
          this.hand=[];
          this.handKeys=[];this.discounts=[];this.sealedKey=null;
          this.retained=[];this.fixedKeys=[];this.acceleratedKeys=[];this.jumped=[];
          this.take(n,'card');
          if(pageDraw)this.take(2);
          break;
        }
        case 'jump':{const start=this.hand.length;this.take(n,'card');this.jumped=[...(this.jumped||[]),...this.handKeys.slice(start)];for(let j=start;j<this.hand.length;j++)this.discounts[j]=cards[this.hand[j]].cost;break}
        case 'quick':{const d=this.yang>=3?(c.base?30:25):n;this.strike(e,'居合',this.awake==='eye2'?Math.floor(d*1.5):d);break}
        case 'eyes':this.anyCut=true;for(let j=1;j<n;j++){this.cutLine(e,'刀');this.cutTargets.delete(e.i)}this.strike(e,'刀',c.base?13:10);break;
        case 'bindAll':all(x=>this.chain(x,n));break;
        case 'lancePower':case 'lanceAll':this.fireLances(c,e);break;
        case 'bindBonus':case 'volleyScale':break; // Read by lancePreview.
        case 'charge':this.volley=Math.min(this.volleyLimit,this.volley+n);break;
        case 'autoLance':break;
        case 'volleyBase':this.volleyBase=Math.min(5,this.volleyBase+n);break;
        case 'boundWall':this.gainBlock(n+e.bind*2);break;
        case 'spent':hit(n+spent.length);break;
        case 'rain':all(x=>hit(n+spent.filter(k=>k==='rock').length*(c.base?4:3),x));break;
        case 'boundAll':case 'prison':{const sum=this.enemies.reduce((a,t)=>a+(t.hp?t.bind:0),0);all(x=>hit(n+sum*(op==='prison'||c.base?3:2),x))};break;
        case 'power':this.power+=n;break;
        case 'forge':for(let j=0;j<n;j++)this.give('reverse');break;
        case 'awakenBind':this.awakenReiji(c.tune);break;
        case 'awakenVolley':case 'fallScale':break; // Read together with their paired effects.
        case 'cityFall':this.collapseCity(e,c.tune);break;
        case 'launch':{
          this.eyeFlash();
          // Generate directly into the volley so a full hand cannot discard either object.
          this.launchObjects(e,c.base?['cargo','road','auto']:['cargo','road']);
          break;
        }
        case 'rock':case 'road':case 'wire':case 'cargo':case 'auto':
        case 'shard':case 'spear':case 'berg':case 'glacier':
          for(let j=0;j<n;j++)this.give(op);break;
        case 'self':this.lose(n,true);break;
        case 'blood':this.gainBlood(n);break;
        case 'pay':this.spendBlood(n);break;
        case 'fang':hit(this.beast?2*n:n);break;
        case 'beastFlurry':hit(n,e,this.beast?5:3);break;
        case 'circulate':break;
        case 'heartStep':this.heartCounters=[...(this.heartCounters||[]),{step:Math.max(1,n),count:0}];break;
        case 'funeral':all(x=>hit(this.funeralDamage(c),x));break;
        case 'bloodHit':hit(n+this.blood);break;
        case 'bloodAll':all(x=>hit(n+bloodBeforePayment,x));break;
        case 'str':this.gainStrength(n);break;
        case 'heal':this.hp=Math.min(this.max,this.hp+n);break;
        case 'beast':hit(this.beast?n*1.5:n);break;
        case 'transform':this.transform();break;
        case 'beastScar':if(this.beast)hit(e.wound*n);break;
        case 'wound':this.addWound(e,n);break;
        case 'firstWound':if(!e.wound)this.addWound(e,n);break;
        case 'wounds':all(x=>this.addWound(x,n));break;
        case 'scar':hit(e.wound*n);break;
        case 'scarAll':all(x=>hit(x.wound*n,x));break;
        case 'carry':this.carry=true;break;
        case 'slam':hit(this.block+n);break;
        case 'freeze':this.addFrost(e,n);break;
        case 'freezeAll':all(x=>this.addFrost(x,n));break;
        case 'nextDraw':this.drawDebt-=n;break;
        case 'nextEnergy':this.debt-=n;break;
        case 'free':this.free=true;break;
        case 'repeat':this.repeat=n;break;
        case 'grow':for(let j=0;j<n;j++)this.grow();break;
        case 'heldWall':this.gainBlock(n+6*this.reserve.length);break;
        case 'heldHit':case 'heldSmash':hit(n+(op==='heldHit'?3:c.base?7:5)*this.reserve.length);break;
        case 'frostHit':hit(n+e.frost);break;
        case 'blade':this.strike(e,'刀',n);break;
        case 'pair':this.strike(e,'刀',n,2);break;
        case 'petals':this.anyCut=true;all(x=>this.strike(x,'刀',4,c.base?4:3));break;
        case 'sweepBlade':all(x=>this.strike(x,'刀',n));break;
        case 'moonSweep':{
          // A cut can raise yin mid-attack. Use the same starting value for every target.
          const damage=n+this.yin*c.tune.yinScale;
          all(x=>this.strike(x,'居合',this.awake==='eye2'?Math.floor(damage*1.5):damage));
          break;
        }
        case 'yinScale':case 'sunGuard':case 'afterSun':break;
        case 'sweepFist':all(x=>this.strike(x,'体術',n));break;
        case 'fist':this.strike(e,'体術',n);break;
        case 'tiger':this.strike(e,'体術',n,c.base?5:4);break;
        case 'ambush':this.strike(e,'体術',n+this.lines(e).cuts*c.tune.cutScale);break;
        case 'cutScale':break;
        case 'openEye':this.openEye=true;break;
        case 'cuts':this.lines(e).cuts+=n;break;
        case 'expose':this.lines(e).free+=n;break;
        case 'exposeAll':all(x=>this.lines(x).free+=n);break;
        case 'convertLine':{
          const s=this.lines(e);
          if(!s.spent&&this.forecastLine(e)){s.spent=true;s.free++}
          break;
        }
        case 'restoreLine':case 'restoreAll':
          for(const x of op==='restoreAll'?this.enemies:[e]){
            if(!x.hp||!this.forecastLine(x))continue;
            const s=this.lines(x);
            if(s.spent){s.spent=false;s.restores=(s.restores||0)+1}
          }
          break;
        case 'deathPoint':{
          const damage=this.pointBase(e);
          this.events.push([e.i,this.pointDamage(e),'deathPoint']);
          this.lines(e).cuts=0;
          this.hurt(e,damage,true,'finisher');
          break;
        }
        case 'yin':case 'yang':this.gainStance(op,n);break;
        case 'balance':this.gainLowerStance(n);break;
        case 'spendYin':this.yin-=n;break;
        case 'spendYang':this.yang-=n;break;
        case 'swap':[this.yin,this.yang]=[this.yang,this.yin];break;
        case 'guardBlade':this.strike(e,'刀',n+this.block);break;
        case 'pierceBlade':this.strike(e,'刀',n,1,true);break;
        case 'needYin':case 'needYang':case 'breakIce':break;
        case 'moonGuard':case 'sunStrike':case 'eclipse':{
          this.events.push([-1,op,'eclipse']);
          const hits=c.tune.hits||1;
          if(op==='eclipse')this.yin=this.yang=this.awake==='eye1'?5:0;
          if(op==='moonGuard')this.yin=0;
          if(op==='sunStrike')this.yang=0;
          for(const target of op==='sunStrike'?[e]:this.enemies){
            for(let i=0;i<hits&&target.hp;i++)this.hurt(target,n,false,'finisher');
          }
          if(op==='sunStrike')for(const id of this.activePowers){
            const amount=cards[id].tune.afterSun;
            if(amount){
              this.pulse('eye_残照');
              this.gainStance('yang',amount);
              this.take(1,'card');
            }
          }
          break;
        }
        case 'weak':this.debuff(e,'weak',n);break;
        case 'weakAll':all(x=>this.debuff(x,'weak',n));break;
        case 'down':this.debuff(e,'down',n);break;
        case 'lowerAll':all(x=>this.debuff(x,'down',n));break;
        case 'counter':this.counter+=n;break;
        case 'void':this.void=true;break;
        case 'iai':this.iai(e);break;
        case 'dance':this.dance+=n;break;
        default:throw Error('Unknown effect '+op);
      }
    }
  }
  giveFreeObject(id){
    const slot=this.hand.length;
    this.give(id);
    if(this.hand.length>slot)this.discounts[slot]=cards[id].cost;
  }
  awakenReiji(v){
    // Become fully awake before this card's own bind. Never replace the permanent Kuon choice.
    this.fullAwakening=true;
    this.giveFreeObject('cargo');
    for(const e of this.enemies)this.chain(e,v.awakenBind);
    this.volley=Math.min(this.volleyLimit,this.volley+v.awakenVolley);
  }
  launchObjects(e,extra=[]){
    // Snapshot once. Gifts from 万物支配 and rubble from cars stay in hand.
    const objects=this.hand.filter(id=>cards[id].atk).concat(extra);
    const keep=(_,i)=>!cards[this.hand[i]].atk;
    this.handKeys=this.handKeys.slice(0,this.hand.length).filter(keep);
    this.discounts=this.hand.map((_,i)=>this.discounts[i]||0).filter(keep);
    this.hand=this.hand.filter(keep);
    for(const id of objects){
      const target=e.hp?e:this.enemies.find(x=>x.hp);
      if(target)this.throwObject(id,target);
      this.exhaust(id);
    }
  }
  collapseCity(e,v){
    this.launchObjects(e);
    // Freeze each enemy's three terms after throws, including roads and DOMINION.
    // Adding the maximum once also resolves ties without doubling multiple terms.
    const power=this.maxThrow||0,lances=this.volley*v.fallScale;
    const targets=this.enemies.filter(x=>x.hp).map(x=>({
      enemy:x,damage:power+x.bind+lances+Math.max(power,x.bind,lances)
    }));
    this.events.push([-1,v.cityFall,'cityFall',power,lances,targets.map(x=>[x.enemy.i,x.damage])]);
    for(let wave=0;wave<v.cityFall;wave++){
      for(const {enemy,damage} of targets)if(enemy.hp)this.hurt(enemy,damage);
    }
  }
  dominion(){
    if(this.bossPower!=='DOMINION')return;
    for(const e of this.enemies)if(e.hp&&e.bind){
      this.events.push([e.i,0,'lanceFX',false]);
      this.hurt(e,4);
    }
    this.volley=Math.min(this.volleyLimit,this.volley+1);
    this.pulse('DOMINION');
  }
  throwObject(id,e){
    if(this.power)this.pulse('power','chain_過剰出力','chain_念動王冠');
    const n=this.objectAttack(id);
    this.stats.objects++;
    this.events.push([e.i,id,'throw']);
    const impact=x=>{
      if(!x.hp)return;
      const power=n+(x.bind?this.boundBonus:0);
      // Record throw power, independent of armour, overkill and generic attack multipliers.
      this.maxThrow=Math.max(this.maxThrow||0,power);
      this.hurt(x,power);
    };
    if(id==='wire')this.enemies.forEach(impact);
    else impact(e);
    if(id==='road')this.chain(e,cards.road.tune.bind);
    if((this.awake==='chain0'||this.fullAwakening)&&this.created<2){
      this.created++;
      this.giveFreeObject(this.randomOrder(['rock','wire','cargo','road','auto'])[0]);
    }
    if(id==='auto')this.generate('rock',cards.auto.tune.rock);
    this.dominion();
  }
  bossOffers(){
    const offers=this.pickCards(['rare','rare','rare']);
    if(!this.legacyBossReplay&&this.randomOrder.random()<.10){
      const slot=Math.floor(this.randomOrder.random()*offers.length);
      offers[slot]=this.offerCard(this.hero.bossPower??bossPowers[this.key][0]);
    }
    return offers;
  }
  rewards(rareChance = this.ascent>=7 ? (this.elite ? .07 : .03) : (this.elite ? .10 : .05)){
    const third=this.randomOrder.random()<rareChance?'rare':this.randomOrder.random()<.65?'common':'uncommon';
    return this.randomOrder(this.pickCards(['common','uncommon',third]));
  }
  offerCard(id){
    const c=cards[id];
    const seal={'攻撃':'bladeSeal','スキル':'shieldSeal','パワー':'boltSeal'}[c.type];
    return c.upgrade&&seal&&this.owns(seal)?c.upgrade:id;
  }
  rollSharedPower(offers){
    if(this.legacyOmniscienceReplay)return;
    // One roll per offer, independent of the main shuffle and later shop stock.
    const {random}=seededOrder({state:this.rng.state^0x4f4d4e49});
    if(random()>=.01)return;
    const slots=offers.flatMap((id,i)=>cards[id].shared&&cards[id].rarity==='rare'?[i]:[]);
    if(slots.length)offers[slots[Math.floor(random()*slots.length)]]=bossPowers.shared[0];
  }
  pickCards(tiers){
    const offers=[];
    for(const tier of tiers){
      const pool=tier==='sharedRare'?sharedTiers.rare:
        tier==='sharedUncommon'?sharedTiers.uncommon:this.hero.tiers[tier];
      const ids=pool.filter(id=>!offers.includes(id)&&!(this.legacyConcert&&cards[id].customArt));
      const fresh=ids.filter(id=>!this.deck.includes(id)&&!this.deck.includes(cards[id].upgrade));
      // Occasionally offer a second copy, never duplicate a choice in one offer.
      const owned=ids.filter(id=>!fresh.includes(id));
      const repeat=owned.length&&this.randomOrder.random()<.18;
      offers.push(this.randomOrder(repeat?owned:fresh.length?fresh:ids)[0]);
    }
    if(tiers.includes('sharedRare'))this.rollSharedPower(offers);
    // Upgrade after the draw so duplicate checks still use base IDs.
    return offers.map(id=>this.offerCard(id));
  }
  bloodAction(id,e,v){
    const hit=(n,x=e)=>this.bloodHit(id,x,n);
    switch(id){
      case 'claw':{
        this.lose(v.self,true);hit(v.hit);
        if(v.recoverHP&&this.hp>0){
          const heal=Math.min(this.max-this.hp,v.recoverHP);
          this.hp+=heal;this.stats.healing+=heal;
          if(heal)this.events.push([-1,'＋'+heal,'shield']);
        }
        break;
      }
      case 'skin':this.gainBlock(this.beast?v.beastBlock:v.block);break;
      case 'cut':hit(v.hit);this.addWound(e,v.wound);this.debuff(e,'weak',v.weak);break;
      case 'thorn':this.gainBlock(v.block);if(this.beast)this.take(v.beastDraw,'card');break;
      case 'clot':this.spendBlood(v.pay);this.gainBlock(v.block);break;
      case 'rage':this.lose(v.self,true);this.strength+=v.str;break;
      case 'scent':this.take(this.beast?v.beastDraw:v.draw);break;
      case 'burst':this.lose(v.self,true);this.energy+=v.energy;break;
      case 'roar':this.strength+=v.initialStr;this.roar+=v.selfStr;break;
      case 'harden':this.gainBlock(v.block);this.carry=true;break;
      case 'instinct':this.transform();break; // Resolved from activePowers at turn start.
      case 'bite':{
        const old=e.hp;hit(v.hit);
        const heal=Math.min(this.max-this.hp,Math.floor((old-e.hp)/2));
        this.hp+=heal;this.stats.healing+=heal;break;
      }
      case 'rash':this.lose(v.self,true);this.enemies.forEach(x=>{hit(v.all,x);this.addWound(x,v.wounds);this.debuff(x,'weak',v.weakAll)});break;
      case 'rush':hit(this.block);break;
      case 'rend':hit(v.hit+v.scale*e.wound);this.addWound(e,v.wound);break;
      case 'fury':this.lose(v.self,true);for(let i=0;i<v.hits;i++)hit(v.hit);break;
      case 'hunt':this.gainBlood(e.wound);break;
      case 'bloodarm':
        for(let i=0;i<Math.max(v.minHits,Math.floor(this.blood/v.bloodStep));i++)hit(v.hit);
        this.spendBlood(this.blood);break;
      case 'ram':hit(v.scale*this.block);break;
      case 'venom':this.addWound(e,v.wound);hit(e.wound*v.scar);break;
    }
  }
  grow(){
    this.reserve=this.reserve.map(id=>{
      const i=iceIds.indexOf(id);
      return i>=0&&i<iceIds.length-1?iceIds[i+1]:id;
    });
  }
  applyExtraFrost(v,e){
    if(v.addFreeze&&e.hp)this.addFrost(e,v.addFreeze);
    if(v.addFreezeAll)for(const x of this.enemies)if(x.hp)this.addFrost(x,v.addFreezeAll);
  }
  frostFactor(level){
    const base=frostMultiplier(level);
    return this.awake==='ice1'?1+(base-1)*1.5:base;
  }
  iceAction(cardId,e,slot,accelerated=false){
    const id=cards[cardId].origin||cards[cardId].base||cardId,v=cards[cardId].tune;
    const hit=(x,n,hits=1)=>{
      if(!x.hp)return;
      // Use the same multiplier for every hit in this attack, before replays.
      const damage=Math.floor(n*this.frostFactor(x.frost));
      if(!x.polaris&&x.frost>=combatRules.frostLimit){
        x.frost=this.awake==='ice1'?Math.floor(combatRules.frostLimit/2):0;
        if(this.awake==='ice1'&&this.shatterGains<2){this.shatterGains++;this.energy++}
        this.stats.shatters++;
        this.eyeFlash();
        this.events.push([x.i,'砕氷 ×'+this.frostFactor(combatRules.frostLimit),'ice']);
      }else if(!x.polaris)x.frost=remainingFrost(x.frost);
      // Time Leap replays attacks as a skill, without spending first-attack effects.
      const power=this.resolvingAttack?damage:this.attackBase(damage);
      for(let i=0;i<hits&&x.hp;i++)this.hurt(x,power);
    };
    const attack=(key,bonus=false)=>{
      const target=e.hp?e:this.enemies.find(y=>y.hp);
      if(!target)return;
      if(bonus&&(cards[key].base||cards[key].raw||key)==='ice_終末時計'){
        hit(target,cards[key].tune.hit+this.acceleratedCount*(cards[key].base?6:5));
      }else resolveAttack(key,target);
      this.applyExtraFrost(cards[key].tune,target);
    };
    const replay=key=>{
      attack(key);
      if(this.awake==='ice2'&&!this.replayed){this.replayed=true;this.take(2,'card')}
    };
    const resolveAttack=(key,x)=>{
      if(cards[key].actions)return this.resolveEffects(cards[key],x,hit);
      if(cards[key].ice){
        this.events.push([x.i,key,'iceShot',slot]);
        if(key==='iceberg')this.eyeFlash();
        hit(x,cards[key].ice);this.stats.shots++;return;
      }
        const v=cards[key].tune;
        switch(cards[key].base||cards[key].raw||key){
        case 'frost':hit(x,v.hit);this.addFrost(x,v.freeze);break;
        case 'chill':this.enemies.forEach(y=>{hit(y,v.all);this.addFrost(y,v.freezeAll)});break;
        case 'sleet':this.enemies.forEach(y=>hit(y,v.all));this.generate('shard',v.shard);break;
        case 'shatter':hit(x,v.hit);break;
        case 'pierce':hit(x,v.hit);this.addFrost(x,v.freeze);break;
      }
    };
    if(['氷弾','攻撃'].includes(cards[id].type)){
      attack(cardId,accelerated);this.history.push(cardId);
      if(this.repeat){const n=this.repeat;this.repeat=false;replay(cardId);for(let j=0;j<n;j++)this.grow()}
      if(this.awake==='ice2'&&(cards[cardId].timeStop||this.bossPower==='ETERNITY'||this.jumped?.includes(this.playKey))&&!this.accelerated){
        this.accelerated=true;replay(cardId);
      }
      return;
    }
    switch(id){
      case 'icewall':this.gainBlock(v.block);this.addFrost(e,v.freeze);break;
      case 'spawn':this.generate('shard',v.shard);break;
      case 'lance':this.generate('spear',v.spear);break;
      case 'haste':this.free=true;break;
      case 'grow':for(let j=0;j<v.grow;j++)this.grow();this.gainBlock(v.block);break;
      case 'merge':{
        const total=this.reserve.splice(0,2).reduce((sum,k)=>sum+cards[k].ice,0);
        this.give(mergedIce(Math.floor(total*1.5)));break;
      }
      case 'borrow':this.energy+=v.energy;this.debt+=v.debt;break;
      case 'future':this.take(v.draw,'card');this.drawDebt+=v.drawDebt;break;
      case 'repeat':this.repeat=true;break;
      case 'winter':this.gainBlock(v.block+v.scale*this.reserve.length);break;
      case 'snow':this.gainBlock(v.block);this.generate('shard',v.shard);break;
      case 'blizzard':
        this.enemies.forEach(x=>this.hurt(x,v.all));
        this.blizzard++;
        break;
      case 'leap':this.history.slice(-v.replays).forEach(replay);break;
      case 'zero':this.enemies.forEach(x=>this.addFrost(x,v.freezeAll));for(let j=0;j<v.grow;j++)this.grow();break;
    }
  }
  // Personal progress is keyed by battle id, never by the shared enemy object.
  lines(e){
    this.sight??=[];
    return this.sight[e.i]??={cuts:0,free:0,spent:false,guarded:false};
  }
  forecastLine(e){
    const {value,hits}=this.intent(e);
    return hits>1?null:value<0?'体術':value===0?'任意':value>=15?'居合':'刀';
  }
  static pointPowerAt(n){
    return n>=3?5+5*n*(n-1)/2:0;
  }
  pointDamage(e,cuts){
    if(!e?.hp)return 0;
    return this.effectPower(e,this.attackPower(this.pointBase(e,cuts)),'finisher');
  }
  pointBase(e,cuts=this.sight?.[e.i]?.cuts){
    return Math.floor(Run.pointPowerAt(e?.hp&&cuts)*(this.awake==='eye0'?1.5:1));
  }
  syncSight(){
    if(this.key!=='eye')return;
    this.sight??=[];
    for(const e of this.enemies)if(!e.hp)this.sight[e.i]=null;
    const ready=this.enemies.some(e=>this.pointDamage(e));
    if(ready!==this.reserve.includes('deathPoint')){
      this.reserve=this.reserve.filter(id=>id!=='deathPoint');
      if(ready){
        this.reserve.push('deathPoint');
        this.events.push([-1,'死点穿ち','awaken']);
      }
    }
  }
  cutLine(e,kind){
    if(this.key!=='eye'||this.cutTargets?.has(e.i))return;
    const s=this.lines(e),line=this.forecastLine(e);
    const normal=this.awake==='eye0'&&!this.firstStrike||line&&!s.spent&&(line===kind||line==='任意'||this.openEye||this.anyCut);
    if(normal)s.spent=true;
    else if(s.free)s.free--;
    else return;
    this.cutTargets?.add(e.i);
    if(!this.cutTargets)this.firstStrike=true;
    s.cuts++;this.stats.lineCuts++;this.cutsNow++;if(this.cutsNow<=3){const b=this.defensePower('不動の境地',4,6);if(b)this.gainBlock(b)}
    if(this.awake==='eye0'&&this.cutDraws<2){this.cutDraws++;this.take(1,'card')}
    this.events.push([e.i,normal?'forecast':'free','cut',s.cuts]);
    for(const id of this.activePowers){
      const {base,tune}=cards[id];
      if(!tune.cutBlock&&!tune.cutBalance)continue;
      this.pulse(base||id);
      if(tune.cutBlock)this.gainBlock(tune.cutBlock);
      if(tune.cutBalance){this.gainStance('yin',1);this.gainStance('yang',1)}
      // Counters resolve outside play(), which normally updates the reserve.
      if(!this.cutTargets)this.sealEclipse();
    }
  }
  strike(e,kind,n,hits=1,pierce=false,stance=0){
    if(!e.hp)return false;
    const blade=kind==='刀'||kind==='居合';
    const dual=blade?Number(this.dual):0;
    if(dual)this.pulse('dual');
    for(let index=0;index<hits&&e.hp;index++){
      this.events.push([e.i,kind,'strike',{index,dual,stance}]);
      if(!index)this.cutLine(e,kind);
      for(let hand=0;hand<=dual&&e.hp;hand++){
        this.hurt(e,n,pierce);
        if(blade)this.gainBlock(this.dance);
      }
    }
  }
  iai(e,ultimate=false,counter=false){
    const side=counter?'yin':'yang',need=ultimate?combatRules.voidNeed:combatRules.iaiNeed;
    const boosted=this[side]>=need;
    const damage=(boosted?combatRules.iaiBoost:combatRules.iaiBase)*(ultimate?combatRules.voidScale:1);
    this.strike(e,'居合',this.awake==='eye2'?Math.floor(damage*1.5):damage,1,false,boosted?need:0);
  }
  gainLowerStance(n){
    this.gainStance(this.yin<=this.yang?'yin':'yang',n);
  }
  gainStance(side,n){
    const previous=this[side];
    this[side]=Math.min(combatRules.stanceLimit,this[side]+n+(this.awake==='eye1'&&n>0?1:0));
    if(side==='yang'&&this.yang>previous&&!this.gainedYang){
      this.gainedYang=true;
      for(const id of this.activePowers){
        const block=cards[id].tune.sunGuard;
        if(block){this.pulse('eye_紅鏡');this.gainBlock(block)}
      }
    }
  }
  sealEclipse(){
    if(this.key!=='eye'||this.phase!=='battle')return;
    const next=this.yin>=combatRules.stanceLimit?(this.yang>=combatRules.stanceLimit?'eclipse':'moonGuard'):this.yang>=combatRules.stanceLimit?'sunStrike':null;
    if(next===(this.reserve.find(id=>id!=='deathPoint')||null))return;
    this.reserve=this.reserve.filter(id=>id==='deathPoint');
    if(next)this.reserve.unshift(next);
    if(next)this.events.push([-1,next==='eclipse'?'陰陽合一':cards[next].name,'awaken']);
  }
  eyeAction(id,e,v){
    const hit=(n,k=1)=>this.strike(e,cards[id].attribute,n,k);
    const both=()=>{this.debuff(e,'weak',v.weak);this.debuff(e,'down',v.down)};
    switch(id){
      case 'slash':hit(v.blade);this.gainStance('yang',v.yang);break;
      case 'palm':hit(v.fist);both();break;
      case 'sheath':this.gainBlock(v.block);this.gainStance('yin',v.yin);break;
      case 'drawblade':this.iai(e);break;
      case 'riposte':this.gainBlock(v.block);this.counter++;break;
      case 'breakdown':hit(v.fist);this.debuff(e,'weak',v.weak);break;
      case 'sweep':hit(v.fist);this.debuff(e,'down',v.down);break;
      case 'vital':hit(v.fist);if(this.cutTargets.has(e.i))both();break;
      case 'kick':hit(v.fist,v.hits);break;
      case 'meditate':this.gainStance('yin',v.yin);this.gainStance('yang',v.yang);break;
      case 'flurry':hit(v.blade,v.hits);break;
      case 'dual':this.dual+=v.extraHits;break;
      case 'dance':this.dance+=v.dance;break;
      case 'tempest':this.enemies.forEach(x=>this.strike(x,'刀',v.sweepBlade));break;
      case 'point':both();this.strike(e,'体術',v.fist);break;
      case 'void':this.gainBlock(v.block);this.void=true;break;
      case 'twin':this.strike(e,'刀',v.blade,v.hits);break;
    }
  }
  // Choices refer to slots before paying or removing the played card.
  recoverableSlots(){
    return this.discard.map((_,i)=>i).filter(i=>!steamKit.generated(this.discard[i]));
  }
  cardChoice(i){
    const card=this.handCard(i);
    const kind=card?.pick;
    if(!kind)return null;
    if(kind==='rimeRaise')return rimeKit.raiseChoice(this,card);
    if(card.qf&&kind.startsWith('qf'))return queenForgeKit.choice(this,card,i);
    if(card.railCard)return railEventKit.choice(this,i,kind);
    if(card.sectorCard)return sectorCombat.choice(this,i,card);
    if(card.zen)return zenCombat.choice(this,i,card);
    if(card.sea)return seaCombat.choice(this,i,kind);
    if(kind==='fold'||kind==='shift'){
      const source=kind==='fold'?'discard':'hand';
      return {kind,source,slots:source==='discard'?this.recoverableSlots():this.hand.map((_,j)=>j).filter(j=>j!==i),min:1,max:1};
    }
    if(kind==='forecast'){
      const slots=this.draw.slice(-5).map((_,j)=>this.draw.length-1-j);
      return {kind,source:'draw',slots,min:slots.length,max:slots.length};
    }
    if(kind==='rewind'){
      const slots=this.recoverableSlots();
      return {kind,source:'discard',slots,min:card.base?0:Math.min(1,slots.length),max:card.base?2:1};
    }
    if(kind==='dash'||kind==='drawExhaust'||kind==='transfer'){
      const replay=broadcastKit.isCopy(this,i);
      const sim=this.steam||replay||this.radio?.drawSlot!=null?this.previewBattle(this.target):Object.assign(Object.create(Run.prototype),this,{randomOrder:seededOrder({...this.rng})});
      for(const k of ['hand','handKeys','draw','discard','prepared','discounts','acceleratedKeys','events','reserve'])sim[k]=this[k].slice();
      if(this.bj)sim.bj=structuredClone(this.bj);
      const drawCount=kind==='transfer'?card.tune.draw:kind==='dash'?2:1;
      // Draw-then-pick shows the post-reception hand. Both the TV and
      // the drone can change its contents before the draw occurs.
      if(replay)broadcastKit.use(sim,card,sim.hand[i],true,0);
      sim.hand.splice(i,1);sim.handKeys.splice(i,1);sim.discounts.splice(i,1);
      if(replay)broadcastKit.returned(sim);
      sim.take(drawCount,'card');
      if(kind==='transfer'){
        const slots=sim.hand.map((_,j)=>j).filter(j=>!this.fixedKeys.includes(sim.handKeys[j]));
        return {kind,source:'hand',slots,min:card.base?0:Math.min(slots.length,1),max:card.base?2:1,faces:sim.hand};
      }
      const slots=kind==='drawExhaust'?this.exhaustSlots(sim.hand):sim.hand.map((_,j)=>j);
      return {source:'hand',kind,slots,min:slots.length?1:0,max:1,faces:sim.hand,drawCount};
    }
    if(kind==='summon')return queenForgeKit.summon(this);
    if(kind==='ignite'){
      const refs=[],faces=[];
      for(const pile of card.rime?['draw','discard']:['draw','discard','gone']){
        this[pile].forEach((id,slot)=>{
          if(card.rime?cards[id].rime!=='Coat':!cards[id].fused)return;
          refs.push({pile,slot});faces.push(id);
        });
      }
      const slots=faces.map((_,j)=>j).sort((a,b)=>faces[a].localeCompare(faces[b]));
      return {kind,source:'draw',discount:card.rime?1:card.base?2:1,refs,faces,slots,min:1,max:1};
    }
    const copies=this.alcor?.doubles>0&&(card.fire||card.pair&&this.bossPower==='APOCALYPSE')?1+(this.alcor.reps?.[0]||1):1;
    if(kind==='topdeck')return {kind,source:'discard',slots:this.recoverableSlots(),min:0,max:(card.base||card.raw||card.id)==='ice_絶対零時'?card.tune.draw:copies};
    const source=kind==='search'?'draw':kind==='recoverAttack'?'discard':'hand';
    const slots=this[source].map((_,j)=>j).filter(j=>{
      if(source==='hand')return j!==i&&(!cards[this.hand[j]]?.sword||!['scrap','purgeHand','bury','fuel'].includes(kind));
      if(source==='discard')return !steamKit.generated(this.discard[j])&&cards[this.discard[j]].type==='攻撃';
      return true;
    });
    if(kind==='search'&&card.rime)return {kind,source,slots:slots.sort((a,b)=>this.draw[a].localeCompare(this.draw[b])),min:1,max:1,discount:0};
    if(source==='draw')slots.sort((a,b)=>this.draw[a].localeCompare(this.draw[b]));
    if(kind==='bury'||kind==='exchange'||kind==='reverse')return {kind,source,slots,min:kind==='reverse'?Math.min(copies,slots.length):0,
      max:kind==='bury'?Math.min(slots.length,card.buryLimit??slots.length):kind==='reverse'?copies:copies*(cards[this.hand[i]].base?3:2)};
    const max=kind==='cycle'?2:kind==='purgeHand'?3:1;
    return {kind,source,slots,max,min:max===1?1:0};
  }
  applyChoice(choice,indices,played){
    const {kind}=choice;
    let {source}=choice;
    if(kind==='summon'){
      const ref=choice.refs[indices[0]],slot=this.hand.length;
      queenForgeKit.take(this,ref);
      if(ref?.pile==='draw'&&this.hand.length>slot)this.railSelected(slot);
      return;
    }
    if(kind==='shift'){
      const k=indices[0]-(indices[0]>played?1:0);this.discounts[k]=cards[this.hand[k]].cost;return;
    }
    if(kind==='dash'||kind==='drawExhaust'){
      this.take(choice.drawCount,'card');
      played=Infinity;
    }
    if(source!=='hand'){
      let slot=indices[0];
      if(kind==='forecast'){
        const ordered=indices.map(j=>this.draw[j]).reverse();
        if(this.steam)steamKit.forecast(this,indices);
        this.draw.splice(this.draw.length-ordered.length,ordered.length,...ordered);
        this.prepared=this.draw.slice(-Math.max(ordered.length,this.prepared.length));
        return;
      }
      if(kind==='topdeck'||kind==='rewind'){
        const chosen=indices.map(j=>this.discard[j]);
        if(this.steam)steamKit.toTop(this,indices);
        for(const j of indices.slice().sort((a,b)=>b-a))this.discard.splice(j,1);
        this.draw.push(...chosen);this.prepared.push(...chosen);
        return;
      }
      if(kind==='ignite')({pile:source,slot}=choice.refs[slot]);
      if(source==='draw'){
        const offset=slot-(this.draw.length-this.prepared.length);
        if(offset>=0)this.prepared.splice(offset,1);
      }
      const entry=this.hand.length;
      const id=this.removePileCard(source,slot);
      if(source==='draw'&&this.radio?.drawSlot===slot)broadcastKit.redrawCopy(this,id);
      else{
        if(source==='draw'&&this.radio?.drawSlot>slot)this.radio.drawSlot--;
        this.give(id);
      }
      if(cards[id].keep&&cards[id].ailment)ailments.drawEffect(this,id);
      if(source==='draw'&&this.hand.length>entry)this.railSelected(entry);
      if(kind==='ignite')this.discounts[this.hand.length-1]=choice.discount;
      if(kind==='search')this.discounts[this.hand.length-1]=choice.discount??cards[id].cost;
      return;
    }
    for(const index of indices.filter(j=>j>=0).sort((a,b)=>b-a)){
      const slot=index>played?index-1:index;
      if(kind==='retain'){
        (this.retained??=[]).push(this.handKeys[slot]);
      }else{
        const [id]=this.hand.splice(slot,1);
        const [handKey]=this.handKeys.splice(slot,1);this.discounts.splice(slot,1);
        if(['dash','cycle','reverse','exchange'].includes(kind)){this.discardCard(id,handKey)}
        else this.exhaust(id);
      }
    }
    if(!['retain','bury','dash','drawExhaust','fuel','scrap'].includes(kind))this.take(indices.length,'card');
  }
  cleanVHand(){
    const v=this.violette;
    if(v)for(const key of Object.keys(v.mask))if(!this.handKeys.includes(+key))delete v.mask[key];
  }
  bjAction(arg){return !this.labPending&&sumireKit.action(this,arg)}
  bjView(){return sumireKit.view(this)}
  vAction(arg){return violetteKit.action(this,arg)}
  elAction(x){return !this.labPending&&eliasKit.action(this,x)}
  steamAction(x,deferEnd=false){return steamKit.action(this,x,deferEnd)}
  steamPreview(x){
    if(!this.steam||!x)return null;
    const sim=this.previewBattle(x.target);
    return sim.steamAction(x,true)?sim:null;
  }
  // A revived card uses the same attack, defense and on-use rules as a hand play.
  beginCardResolution(c,team=[this]){
    this.resolvingCard=true;
    if(this.supportTurn)this.supportTurn.attackCard=c.type==='攻撃';
    this.skillResponse(c,team);
    this.resolvingAttack=c.type==='攻撃'||!!c.atk||!!c.ice||!!c.ultimate;
    // False charges and sentences are attacks even though they never call hurt().
    if(!c.qf&&c.owner==='queen'&&c.type==='攻撃'){
      this.beginAttack();
      this.events.push([-1,c.tone?'sentence':'accuse','queen',0,queenKit.stage(this.queen,this.sector)]);
    }
    if(this.foe.sector===2)this.cardResolving=true;
    if(this.coop)this.direct={};
  }
  finishCardResolution(c,cardId,accelerated){
    const attacked=this.cardMultiplier!=null;
    delete this.resolvingAttack;delete this.cardMultiplier;delete this.resolvingCard;
    delete this.direct;
    this.cardUsed(c,cardId,attacked,accelerated);
    delete this.cardResolving;
  }
  skillResponse(c,team){
    const core=this.enemies[0];
    if(core.infinityForm===1&&core.hp&&c.type==='スキル'){
      const buff=this.enemyStrength(2,team);
      core.skillStrength+=buff;core.str+=buff;
      if(buff)this.events.push([0,'スキル反応 ・ 筋力＋2','strength']);
    }
  }
  parryCard(c,e){
    if(this.stage===17&&e?.hp&&e.parrying&&e.block&&c.type==='攻撃'){
      const used=Math.min(3,this.block);
      this.block-=used;
      this.lose(3-used);
      this.events.push([-1,used===3?'反撃を防御':'反撃 −'+(3-used),used===3?'shield':'hit']);
    }
  }
  steamAfterUse(c,paid,target){
    if(this.foe.broadcast)broadcastKit.record(this,c,c.id);
    for(const key of this.activePowers){
      const power=cards[key];
      if(power.el===10||power.steamGuard){
        const small=power.steamGuard&&c.steam?.generated;
        this.gainBlock(small?(power.base?3:2):(power.base?11:9),false);
      }
    }
    this.parryCard(c,this.enemies[target]);
    seaCombat.used(this,c,c.id,paid,false);
    zenCombat.used(this,c);
    if(this.foe.justice&&!this.defeated())this.countJusticeCard(c);
  }
  finishSteamAction(deferEnd){
    if(this.lineup)formationRules.analysis(this);
    ailments.sync(this);this.check();
    if(this.phase==='battle'&&!deferEnd&&!this.coop&&this.justiceForced())this.end();
  }
  kogaWound(e,n){kogaKit.wound(this,e,n)}
  kogaAction(a,team=[this],deferEnd=false){return !this.labPending&&kogaKit.action(this,a,team,deferEnd)}
  previewKoga(a){
    if(!this.koga)return null;
    const sim=this.previewBattle(this.target);
    return sim.kogaAction(a,[sim],true)?sim:null;
  }
  concertAction(cmd,team=[this]){
    if(this.labPending||this.concert?.live)return false;
    return concertKit.queueAction(this,cmd,(i,mode)=>Run.prototype.play.call(this,i,mode,false,true,team));
  }
  canLastChord(target){
    // The network still supplies a living anchor for the animation.
    const live=target===undefined?!this.singleChordReplay&&this.enemies?.some(e=>e.hp>0):Number.isInteger(target)&&this.enemies?.[target]?.hp>0;
    return !!(!this.labPending&&this.key==='concert'&&this.concert&&!this.concert.queue&&!this.concert.closing&&!this.concert.chordUsed&&
      this.phase==='battle'&&this.hp>0&&!this.zen?.transition&&!this.citySwap&&!this.wheelPending&&!this.justiceForced()&&
      (this.concert.live?this.concert.chord>=2:this.energy>=concertKit.lastChord.cost)&&live);
  }
  lastChord(target){
    if(!this.canLastChord(target))return false;
    if(this.concert.live)return concertKit.live.lastChord(this,concertKit.lastChord);
    const paid=this.energy,skill=concertKit.lastChord;
    const all=!this.singleChordReplay;
    const foes=all?this.enemies.filter(e=>e.hp>0):[this.enemies[target]];
    if(!all)this.target=target;
    this.energy=0;
    this.concert.chordUsed=true;
    this.events=[[-1,skill.id,'concertFinal',{attack:true,all,paid,count:0,heat:2},paid,skill.code]];
    this.breakdown=[];
    // Keep the next card's cheer, heat, record and card-only bonuses intact.
    if(this.coop)this.direct={};
    this.concert.offer=null;
    const h=this.concert;
    this.events[0][3].flourish=h.flourish||0;
    this.events[0][3].perfect=!!h.perfect;
    for(const foe of foes){
      this.hurt(foe,paid*skill.rate);
      for(let n=0;n<h.flourish&&foe.hp;n++)this.hurt(foe,2,false,'effect');
      if(h.perfect&&foe.hp)this.hurt(foe,12,false,'effect');
    }
    delete this.direct;
    this.syncAilments();
    this.check();
    return true;
  }
  usesPrelude(i,mode){
    return !this.concert?.live&&concertKit.available(this,cards[this.hand[i]])&&
      (mode==='prelude'||mode===undefined&&this.cost(i,false,'full')>this.energy);
  }
  concertDrawCost(id){
    // A card still in the draw pile has no hand-slot reductions and cannot be a prelude.
    return this.cost(-1,false,'full',id);
  }
  cost(i,held=false,mode,drawId){
    if(!held&&cards[drawId??this.hand[i]]?.xCost)return !drawId&&this.supportTurn?.free.includes(this.handKeys[i])?0:this.energy;
    if(this.concert&&!this.concert.live&&!held&&!drawId&&concertKit.build.canCue(this,cards[this.hand[i]],i))return 0;
    const price=this.rawCost(i,held,mode,drawId);
    return this.owns('s1_coin')&&!this.cityCoin&&price>=3?price-1:price;
  }
  rawCost(i,held=false,mode,drawId,beforeKoga=false){
    if(!held&&!drawId&&sectorCombat.free(this,i))return 0;
    if(!held&&!drawId&&this.supportTurn?.free.includes(this.handKeys[i]))return 0;
    if(this.turn%2===1&&this.played<2&&this.owns('berkano_cycle'))return 0;
    if(!held&&this.elPlay?.i===i)return this.elPlay.cost;

    const id=drawId??(held?this.reserve:this.hand)[i];
    if(id==='edenAccess'&&this.sunsetCount())return 0;
    if(this.queen?.throne&&cards[id]?.law&&cards[id].law<13&&!cards[id].tone)return 0;
    if(this.kogaFeast&&!held)return 0;
    if(this.seaFight?.duet&&this.turn===1&&this.played<2)return 0;
    if(this.turn<=3&&this.played===2&&!cards[id].xCost&&this.owns('s3_hand'))return 0;
    if(this.jeff?.auto||this.jeff&&!held&&jeffKit.freeIndex(this,i)>=0)return 0;
    if(!held&&!cards[id]?.sword&&this.vortexFree?.includes(this.handKeys[i]))return 0;
    const emergency=cards[id]?.sluice&&(mode==='emergency'||mode===undefined&&this.enemies[0].drained);
    if(this.itome==='gravity'&&!this.played)return 0;
    if(this.awake==='alcor2'&&cards[id].fused)return 0;
    if(this.queenForge&&cards[id]?.sword)return this.free?0:queenForgeKit.price(this,i,mode,drawId);
    const lance=(this.awake==='chain2'||this.fullAwakening)&&!this.lanced&&(cards[id].tune?.lancePower||cards[id].tune?.lanceAll);
    const off=this.concert?.live?concertKit.live.discount(this.concert,cards[id]):this.alcor&&cards[id].pair?this.alcor[cards[id].fire?'fireOff':'bladeOff']:0;
    const face=this.legacyQueenPetalsReplay?queenForgeKit.printed(this,cards[id]):cards[id];
    const printed=this.legacyQueenCardsReplay&&face.qf?queenForgeKit.replayCard(face).cost:face.cost;
    const base=this.concert&&!held&&!drawId&&this.usesPrelude(i,mode)?3:emergency?2:printed;
    const confusion=held||drawId?0:this.a10Confused?.[this.handKeys[i]]||0;
    const railOff=this.railDiscount(id,held||drawId?null:this.handKeys[i]);
    const price=this.free?0:Math.max(0,base+this.stitchCost(cards[id])+confusion-railOff-(this.bj&&cards[id].type==='攻撃'?this.bj.turn.discount:0)-(this.yato?yatoKit.discount(this,cards[id]):0)-(this.jeff?jeffKit.discount(this,cards[id]):0)-off-Number(!!lance)-(held||drawId?0:(this.discounts[i]||0)+(this.seaFight?.amber?.[this.handKeys[i]]||0)));
    if(this.koga&&!held&&!beforeKoga)return kogaKit.discount(this,cards[id],price)?.price??price;
    return price;
  }
  queenAction(request,deferEnd=false){
    if(this.labPending||!queenKit.action(this,request))return false;
    if(!this.coop&&!deferEnd&&this.phase==='battle'&&this.justiceForced()&&!this.queen.choices.length)this.end();
    return true;
  }
  enemyGuard(e,value,team=queenKit.party(this)){
    return queenKit.allowGuard(team,e,value);
  }
  enemyStrength(value,team=queenKit.party(this)){
    return queenKit.allowBuff(team,value);
  }
  // Warnings for later turns exclude the temporary losses from 威圧 and 黒糸.
  futureStrength(e){
    return e.str+(e.queenStrLoss||0)+(e.blackThread||0)+(e.eventLoss||0);
  }
  queenBlockStatus(){return queenKit.blockStatus(this)}
  canPlay(i,held=false,mode){
    const card=cards[(held?this.reserve:this.hand)?.[i]];
    if(card?.sluice){
      const e=this.enemies[0];
      if(held||!this.foe?.sluice||!(this.tide>0)||!e||e.gateSpent||e.drainTurn===this.turn||
        mode==='normal'&&e.drained||mode!==undefined&&mode!=='normal'&&mode!=='emergency')return false;
    }
    if(this.guidePending||this.eventPick||this.labCardsFull()||this.citySwap||this.queen?.choices.length)return false;
    if(this.queenForge&&(this.queenForge.closing||this.queenForge.settled||this.queenForge.orderResolved||
       this.played>=this.queenForge.stopAfter))return false;
    if(this.jeff){
      if(this.jeff.auto)return true;
      if(this.jeff.choices.length)return false;
      const id=this.hand[i],c=cards[id];
      if(id==='jCollect'&&(!this.jeff.order.length||this.jeff.mega))return false;
      if(c?.n===10&&!jeffKit.discardable(this).some(k=>k!==i))return false;
    }
    if(this.concert?.closing)return false;
    if(this.violette?.pending.length||this.wheelPending||this.justiceForced()||(!held&&this.chainSpent&&this.genesisBound(i)))return false;
    const c=queenForgeKit.printed(this,card);
    if(!c||c.vId!=null&&!this.violette||c.unusable||(!held&&ailments.sealed(this,i)))return false;
    if(c.owner==='rime'&&(!this.rime||held||!rimeKit.valid(this,c)))return false;
    if(c.owner==='steam'&&(!this.steam||held||c.steam?.generated&&(!broadcastKit.isCopy(this,i)||!this.steam.best)||
        c.steam?.requiresChain&&!this.steam.best))return false;
    if(this.enemies[0]?.infinityRevive&&c.targetMode!=='self'&&!(c.sword&&mode?.kind==='shatter'))return false;
    if((this.bj||c.owner==='sumire')&&!sumireKit.canPlay(this,c,i))return false;
    if(c.qf){
      if(!queenForgeKit.valid(this,c,i,held,mode,ailments.sealed))return false;
    }else if(c.owner==='queen'&&!queenKit.valid(this,c,held))return false;
    if(c.zen==='s3sun'&&this.zenBattle?.sun)return false;
    if(c.sea==='s2vault'&&this.seaFight?.keyUsed)return false;
    if(c.sea==='s2rope'&&(held||this.stage!=='wreck'||this.enemies[0].rope===this.turn))return false;
    if(c.id==='moonRead'&&(this.stage!==16||this.enemies[0].moonUsed))return false;
    if(c.id==='edenAccess'&&(!this.foe.eden||!this.enemies[0].a10Seals||this.enemies[0].claimTurn===this.turn))return false;
    if(c.id==='fatalStrike'&&(this.stage!==17||this.enemies[0].brokenOn==null))return false;
    if(c.id==='surface'&&(held||!this.foe.nereis||this.tide!==2||this.surfaceUsed))return false;
    if(c.id==='sonar'&&(held||!this.foe.submarine||this.tide!==1||this.enemies[0].located))return false;
    const short=this.cost(i,held,mode)-this.energy;
    if(short>0&&(this.bossPower!=='BERSERK'||this.berserkUsed||this.hp<=short*3))return false;
    const copiedUltimate=!held&&c.ultimate&&broadcastKit.isCopy(this,i);
    if(c.owner==='yato'&&(!this.yato||!copiedUltimate&&held!==!!c.ultimate))return false;
    if(c.owner==='koga'&&(!this.koga||held))return false;
    if(c.id===kogaKit.smashCard&&(!this.koga.smashReady||!this.koga.charge))return false;
    if(this.concert?.live&&mode==='full'&&!c.liveSong)return false;
    if(c.owner==='concert'){
      if(!this.concert||held||!c.bossPower&&!!c.liveSong!==!!this.concert.live)return false;
      if(this.concert.live){
        if(mode!==undefined&&(mode!=='full'||!concertKit.live.canFull(this.concert,c)))return false;
      }else if(mode!==undefined&&!concertKit.build.validEnd(this,c,mode)&&
        (!concertKit.available(this,c)||!['prelude','full'].includes(mode)))return false;
    }
    if(c.owner==='alcor'&&(!this.alcor||held||c.id===alcorKit.ash||
      c.n===25&&this.alcor.fire))return false;
    if(c.owner==='kanade'){
      if(!this.duet||!copiedUltimate&&held!==!!c.ultimate||c.ultimate&&this.duet.res!==this.resonanceLimit)return false;
      if([21,26].includes(c.n)&&!this.discard.some(k=>cards[k].actor===1-c.actor))return false;
    }
    const id=c.base||c.raw||c.id;
    for(const [op,n] of c.actions||[]){
      if((['needYin','spendYin'].includes(op)&&this.yin<n)||(['needYang','spendYang'].includes(op)&&this.yang<n))return false;
      if(op==='pay'&&this.blood<n)return false;
    }
    if(c.pick||(!held&&this.handCard(i)?.pick)){
      if(held)return false;
      const choice=this.cardChoice(i);
      return choice.slots.length>=choice.min;
    }
    if(c.ultimate&&!held&&!copiedUltimate)return false;
    if(id==='deathPoint')return this.key==='eye'&&this.enemies.some(x=>this.pointDamage(x));
    if(c.returnFrom==='discard'&&!this.recoverableSlots().length)return false;
    if(c.returnFrom&&this[c.returnFrom].length<(c.returnFrom==='hand'?2:1))return false;
    if(c.needsObject&&!this.hand.some(k=>cards[k].atk))return false;
    if(id==='clot')return this.blood>=c.tune.pay;
    if(id==='merge')return true;
    if(this.key==='ice'&&!c.bonusBlock&&!c.bonusDraw&&this.reserve.length>=iceLimit&&
       (id==='spawn'||id==='lance'||c.actions?.every(([op])=>iceIds.includes(op))))return false;
    if(id==='leap')return this.history.length>0;
    return true;
  }
  // Performer choices follow individual copies through hand reordering and retention.
  handCard(i){
    const card=cards[this.hand[i]];
    if(card?.ultimate&&broadcastKit.isCopy(this,i)){
      if(this.yato)return yatoKit.held(this,card);
      if(this.duet)return this.finaleCard(this.duet.form);
    }
    if(this.rime&&card?.rime)return rimeKit.face(this,card);
    if(this.bj&&card?.owner==='sumire'){
      const face=sumireKit.printed(this,card);
      if(this.bj.faces[this.handKeys[i]])return {...face,...sumireKit.at(this,i)};
      if(face!==card)return face;
    }
    if(card?.qf)return queenForgeKit.face(this,card);
    if(this.concert&&this.usesPrelude(i))return concertKit.face(card);
    if(this.yato&&card?.marks)return yatoKit.face(this,card,this.yato.turn.faces[this.handKeys[i]]);
    if(card?.id===eliasKit.soul)return eliasKit.soulCard(this);
    if(this.jeff&&card?.owner==='jeff')return jeffKit.view(this,card);
    if(card?.acceleratedPick&&this.isAccelerated(i))return {...card,pick:card.acceleratedPick};
    if(this.bossPower==='APOCALYPSE'&&card?.pair&&!card.pick&&cards[card.pair].pick)
      return {...card,pick:cards[card.pair].pick};
    return card?.actor===2&&this.duet?duetKit.perform(card,this.duet.parts[this.handKeys[i]]):card;
  }
  heldCard(i){
    const id=this.reserve[i];
    if(this.yato&&cards[id]?.ultimate)return yatoKit.held(this,cards[id]);
    return id===duetKit.finale?this.finaleCard(this.duet?.form):cards[id];
  }
  finaleCard(form){
    const c=duetKit.finaleCard(form);
    if(this.awake!=='kanade2')return c;
    return {...c,desc:this.duet.finalPlayed?c.desc.replace('共鳴5','共鳴4'):'共鳴4消費。初回は攻撃型と防御型の両方を発動。'};
  }
  selectFinale(i,form){
    if(this.phase!=='battle'||this.key!=='kanade'||this.duet?.res!==this.resonanceLimit||
       !Number.isInteger(i)||this.reserve[i]!==duetKit.finale||![0,1].includes(form))return false;
    this.duet.form=form;
    return true;
  }
  selectYatoFace(i,side){
    if(this.phase!=='battle'||!this.yato||!Number.isInteger(i)||!Number.isInteger(this.handKeys[i])||!cards[this.hand[i]]?.flip||
       ![0,1].includes(side)||!this.canPlay(i))return false;
    this.yato.turn.faces[this.handKeys[i]]=side;
    return true;
  }
  selectPerformer(i,actor){
    if(this.phase!=='battle'||!this.duet||!Number.isInteger(i)||!Number.isInteger(this.handKeys[i])||
       cards[this.hand[i]]?.actor!==2||![0,1].includes(actor)||!this.canPlay(i))return false;
    this.duet.parts[this.handKeys[i]]=actor;
    return true;
  }
  duetOptions(i,held=false){
    const c=cards[(held?this.reserve:this.hand)[i]];
    if(c?.owner!=='kanade'||!this.canPlay(i,held))return [];
    return (c.actor===2||c.ultimate?[0,1]:[undefined]).flatMap(actor=>{
      const q=c.ultimate?null:duetKit.choices(this,i,actor);
      const options=q?.slots.map(slot=>({actor,slot}))||[];
      if(!options.length||q.optional)options.push(actor===undefined?undefined:{actor});
      return options;
    });
  }
  targetMode(id){
    if(this.rime&&cards[id]?.rime)return rimeKit.face(this,cards[id]).targetMode;
    const mode=cards[id].targetMode;
    if(mode==='history')return this.history.slice(-cards[id].tune.replays).some(k=>cards[k].targetMode==='single')?'single':'area';
    return mode;
  }
  // Every co-op play carries the current aim, even when the player didn't
  // pick an enemy. Only those untargeted plays can follow a changed aim.
  partyTarget({arg,held,id,material,target}){
    const enemy=this.enemies[target];
    if(!enemy||enemy.hp||enemy.infinityRevive||!this.enemies[this.target]?.hp||
       !id||(held?this.reserve:this.hand)[arg]!==id)return target;
    const c=cards[id];
    if(c.sword&&material?.kind==='cross')return target;
    const face=c.flip?yatoKit.face(this,c,material?.side):
      c.actor===2?duetKit.perform(c,material?.actor):
      c.prelude?(this.usesPrelude(arg,material)?concertKit.face(c):c):
      held?this.heldCard(arg):this.handCard(arg);
    const mode=face.targetMode==='history'?this.targetMode(id):face.targetMode;
    return ['self','area','material'].includes(mode)?this.target:target;
  }
  // Preview only the card, never journal actions, settle rewards or advance the live RNG.
  previewBattle(target){
    // Avoid object-rest copying the entire Run for every card and target.
    // Keep a single deep clone so shared references (map/node, etc.) survive.
    const battle=Object.create(null);
    for(const key of Object.keys(this)){
      if(key!=='hero'&&key!=='foe'&&key!=='randomOrder'&&key!=='record'&&key!=='check')battle[key]=this[key];
    }
    const sim=Object.assign(Object.create(Run.prototype),structuredClone(battle),{hero:this.hero,foe:this.foe,target});
    sim.randomOrder=seededOrder(sim.rng);
    sim.check=()=>{if(sim.foe.mutation&&!sim.resolvingCard)mutationKit.flush(sim);sim.syncSight()};
    return sim;
  }
  previewPlay(index,target,held=false,material,yatoInspect=false){
    const card=cards[(held?this.reserve:this.hand)?.[index]];
    if(this.phase!=='battle'||(!this.enemies[target]?.hp&&!this.enemies[target]?.infinityRevive)||!card||
       (card.base||card.raw||card.id)==='merge'||!this.canPlay(index,held,card.owner==='concert'||card.sword||card.sluice?material:undefined))return null;
    const sim=this.previewBattle(target);
    if(sim.koga&&card.owner==='koga'&&material===undefined)material=kogaKit.defaults(sim,card,index);
    if(sim.yato&&card.owner==='yato'){
      if(yatoInspect||!material?.slots)sim.yatoInspect=true;
      if(card.flip&&material===undefined)material={side:sim.yato.turn.faces[sim.handKeys[index]]??0};
    }
    if(!held&&material===undefined&&card.acceleratedPick&&sim.isAccelerated(index)){
      const choice=sim.cardChoice(index);
      material=choice.slots.slice(0,choice.min);
    }
    return sim.play(index,material,held,true)?sim:null;
  }
  previewPower(e,damage){
    // Earlier overkill may already have transferred into the next boss form.
    if(e.hp)return damage;
    const last=this.breakdown.findLast(hit=>hit.targetIndex===e.i&&hit.damage>0);
    return damage+(last?.overkill??0);
  }
  previewDamage(index,target,held=false,allies=[],sim=this.previewPlay(index,target,held)){
    if(!sim)return [];
    const team=[sim,...allies];
    const results=[];
    for(const e of sim.enemies){
      const old=this.enemies[e.i];
      if(!old?.hp)continue;
      const hits=sim.events.filter(ev=>ev[0]===e.i&&ev[2]==='hit').length;
      const labHits=this.foe.mutation?sim.breakdown.filter(h=>h.targetIndex===e.i):null;
      const block=labHits?labHits.reduce((n,h)=>n+h.shield,0):old.epoch?Math.max(0,old.block-e.block):old.block-e.block;
      const changed=['bind','wound','frost','weak','down'].some(k=>old[k]!==e[k]);
      if(!hits&&!block&&!changed)continue;
      const after=sim.bindDamage(e,team);
      if(!hits&&!block&&!after&&old.wound===e.wound)continue;
      const exposed=!old.heartOpen&&e.heartOpen;
      const damage=labHits?labHits.reduce((n,h)=>n+h.damage,0):exposed||old.infinityForm!==e.infinityForm?
        sim.events.reduce((sum,ev)=>sum+(ev[0]===e.i&&ev[2]==='hit'?ev[3]:0),0):old.hp-e.hp;
      const result={i:e.i,damage,power:sim.previewPower(e,damage),hp:e.hp,max:e.max,block,hits,after,wound:e.wound};
      if(exposed)result.heartDamage=old.heartHP-e.hp;
      results.push(result);
    }
    return results;
  }
  play(i,material,held=false,deferEnd=false,team=[this]){
    const pile=held?this.reserve:this.hand;
    const cardId=pile[i];
    let e=this.enemies[this.target];
    let c=queenForgeKit.printed(this,cards[cardId]);
    if(this.concert?.queue&&!this.concert.running)return false;
    if(c?.sluice&&material===undefined)material='normal';
    if(this.phase!=='battle'||!this.canPlay(i,held,material))return false;
    if(this.legacyQueenCardsReplay&&c.qf)c=queenForgeKit.replayCard(c);
    if(this.legacyForgeReplay&&c.qf&&c.tune.hit)c={...c,type:'スキル',target:false,targetMode:'self'};
    const cross=!!c.sword&&material?.kind==='cross';
    if(c.sword&&material?.kind==='shatter')c={...c,fractured:c.sword,sword:null,type:'スキル',target:false,targetMode:'self',cost:1};
    if(this.rime&&c.rime)c=rimeKit.face(this,c);
    if((c.liveSong||c.id===kogaKit.smashCard)&&c.target&&!e?.hp)return false;
    if(c.qf&&(cross||(c.breakColor?queenForgeKit.face(this,c).target:c.target))&&!e?.hp)return false;
    const other=cross?queenForgeKit.partner(this,i,material):-1;
    const prelude=!!this.concert&&!held&&this.usesPrelude(i,material);
    if(prelude)c=concertKit.face(c);
    const id=c.origin||c.base||cardId;
    if(c.owner==='queen'&&!c.qf&&c.code==='R05'&&!c.tone&&!queenKit.accused(this.queen,e))return false;
    if(id==='deathPoint'&&!this.pointDamage(e))return false;
    const v=c.tune;
    const accelerated=!held&&this.isAccelerated(i);
    const choice=held?null:this.cardChoice(i);
    if(choice){
      if(choice.kind==='railBell'&&choice.slots.length===1&&material===undefined)material=choice.slots.slice();
      if(material===undefined&&(!choice.slots.length||c.rime&&choice.min===0))material=[];
      const slots=material;
      if(!Array.isArray(slots)||slots.length<choice.min||slots.length>choice.max||
         new Set(slots).size!==slots.length||!slots.every(j=>choice.slots.includes(j)))return false;
      if(choice.kind==='qfLibrary'&&new Set(material.map(j=>queenForgeKit.titleOf(this.draw[j]))).size!==material.length)return false;
      if(!seaCombat.valid(this,choice,slots,team)||!zenCombat.valid(choice,slots))return false;
    }
    if(c.el!=null&&(!this.elias||!eliasKit.validate(this,c,i,material??{})))return false;
    const vtChoices=c.vId!=null?violetteKit.prepare(this,c,i,material):[];
    if(!vtChoices)return false;
    const item=c.needsObject?this.hand[material]:undefined;
    if(c.needsObject&&(!Number.isInteger(material)||!cards[item]?.atk))return false;
    if(c.returnFrom){
      if(held||!Number.isInteger(material)||!this[c.returnFrom][material]||
        (c.returnFrom==='discard'&&steamKit.generated(this.discard[material]))||
        (c.returnFrom==='hand'&&material===i)||
        (c.returnFrom==='reserve'&&!cards[this.reserve[material]]?.ice))return false;
    }else if(c.owner==='koga'){
      if(!kogaKit.valid(this,c,i,material,this.blood-(this.kogaFeast?4:0)))return false;
    }else if(c.owner==='yato'&&!c.bossPower){
      if(c.flip&&material===undefined)material={side:this.yato.turn.faces[this.handKeys[i]]};
      c=yatoKit.face(this,c,material?.side);
      if(!yatoKit.valid(this,c,i,held,material))return false;
    }else if(c.owner==='kanade'&&!c.bossPower){
      if(c.ultimate&&material===undefined&&this.duet.form!=null)
        material={actor:this.duet.form};
      if(c.actor===2&&material===undefined&&this.duet.parts[this.handKeys[i]]!=null)
        material={actor:this.duet.parts[this.handKeys[i]]};
      if(!duetKit.valid(this,c,i,material,held||!!c.ultimate&&broadcastKit.isCopy(this,i)))return false;
      if(c.actor===2)c=duetKit.perform(c,material.actor);
      if(c.ultimate)c=this.finaleCard(material.actor);
    }else if(!cross&&!c.fractured&&c.owner!=='concert'&&c.el==null&&c.vId==null&&!choice&&!c.needsObject&&id!=='sluice'&&material!==undefined)return false;
    const autoWeapon=this.jeff?.auto&&c.weapon!=null;
    const rebroadcast=!autoWeapon&&!held&&broadcastKit.isCopy(this,i);
    if(!autoWeapon){this.events=[];this.breakdown=[]}
    if(this.steam)steamKit.open(this,'hand',cardId);
    const kogaPlay=c.owner==='koga'&&!c.bossPower?kogaKit.prepare(this,c,i,material):null;
    if(this.kogaFeast)this.spendBlood(4);
    const core=this.enemies[0];
    if(this.stage==='mtVisit'&&!cross&&!prelude)e=mutationKit.cover(this,e,c,true);
    this.beginCardResolution(c,team);
    const cost=this.cost(i,held,material)+(material?.buy&&c.returnCost?1:0);
    const paid=Math.min(cost,this.energy),coin=this.owns('s1_coin')&&!this.cityCoin&&this.rawCost(i,held,material)>=3;
    sectorCombat.startPlay(this,c,e,i,held,rebroadcast,paid);
    if(c.sword)c={...c,cost};
    const concertRules=this.concert?.live?concertKit.live:concertKit;
    const concertPlay=this.concert&&concertRules.prepare(this,c,paid,prelude,i,material);
    if(coin)this.cityCoin=true;
    if(this.elias)eliasKit.paid(this,c);
    if(cost>this.energy){
      const payment=(cost-this.energy)*3;
      this.energy=0;
      this.berserkUsed=true;
      this.lose(payment,true);
      this.pulse('BERSERK');
    }else this.energy-=cost;
    const lightDraw=this.rime?rimeKit.pay(this,paid):0;
    const paidPetals=c.petalCost?queenForgeKit.spend(this,c):0;
    zenCombat.paid(this,c,paid);
    this.free=false;
    if(this.foe.broadcast&&!autoWeapon){
      broadcastKit.use(this,c,cardId,rebroadcast,paid);
      // The third knockdown is an immediate KO, before the card fires.
      if(!this.hasActiveEnemies()){
        if(rebroadcast){this.hand.splice(i,1);this.handKeys.splice(i,1);this.discounts.splice(i,1)}
        if(this.steam)steamKit.close(this);
        delete this.cardResolving;delete this.resolvingAttack;delete this.resolvingCard;delete this.direct;delete this.cardMultiplier;
        this.check();
        return true;
      }
    }
    if(!held&&(this.genesisBound(i)||cross&&this.genesisBound(other)))this.chainSpent=true;
    if(this.jeff){
      jeffKit.before(this,c,e);
      const freeIndex=jeffKit.freeIndex(this,i);
      if(freeIndex>=0&&!this.jeff.off[freeIndex].permanent)this.jeff.off.splice(freeIndex,1);
    }
    this.playKey=held?null:this.handKeys[i];
    if(this.bj)sumireKit.spend(this,c);
    const vtToken=this.violette&&violetteKit.spend(this,c,this.playKey);
    if(!autoWeapon&&!prelude){
      pile.splice(i,1);
      if(!held&&this.yato)delete this.yato.turn.faces[this.handKeys[i]];
      if(!held&&this.duet)delete this.duet.parts[this.handKeys[i]];
      if(!held){this.discounts.splice(i,1);this.handKeys.splice(i,1)}
      if(rebroadcast&&cardId===duetKit.finale&&this.reserve.includes(cardId))this.reserve.splice(this.reserve.indexOf(cardId),1);
      if(cross){
        const j=other-(other>i?1:0);
        pile.splice(j,1);this.discounts.splice(j,1);this.handKeys.splice(j,1);
      }
    }
    if(c.returnFrom){
      const hand=c.returnFrom==='hand',slot=hand&&material>i?material-1:material;
      if(this.steam&&c.returnFrom==='discard')steamKit.toTop(this,[slot]);
      if(hand&&broadcastKit.isCopy(this,slot))this.radio.drawSlot=this.draw.length;
      const [top]=this[c.returnFrom].splice(slot,1);
      if(hand){this.handKeys.splice(slot,1);this.discounts.splice(slot,1)}
      if(c.returnFrom==='reserve'){
        this.events.push([-1,material,'breakIce',iceLevel(top)]);
        this.take(iceLevel(top)+Number(!!c.base),'card');
      }else{this.draw.push(top);this.prepared.push(top)}
    }
    if(c.needsObject){
      const slot=material>i?material-1:material;
      this.hand.splice(slot,1);this.handKeys.splice(slot,1);
      this.discounts.splice(slot,1);
      this.exhaust(item);
      this.stats.objects++;
    }
    const wounds=c.type==='攻撃'?this.hand.filter(k=>k==='slashWound').length:0;
    let before=this.block;
    const exhaustStart=this.alcor?.exhausts;
    if(choice?.kind==='rimeRaise')rimeKit.raise(this,e,material,i);
    else if(choice&&c.qf&&choice.kind.startsWith('qf'))queenForgeKit.apply(this,c,choice,material,i);
    else if(choice&&c.railCard)railEventKit.apply(this,choice,material,i);
    else if(choice&&c.sectorCard)sectorCombat.apply(this,choice,material,i,c);
    else if(choice&&c.zen)zenCombat.apply(this,c,choice,material,i);
    else if(choice&&c.sea)seaCombat.apply(this,choice,material,i,team);
    else if(choice&&choice.kind!=='transfer'){
      if(rebroadcast&&choice.drawCount)broadcastKit.returned(this);
      this.applyChoice(choice,material,i);
    }
    if(this.foe.broadcast)broadcastKit.returned(this);
    if(choice&&this.rime)rimeKit.sync(this);
    if(lightDraw)this.take(lightDraw,'card');
    if(accelerated&&id==='ice_氷刻の盾')this.fullCarry=true;
    if(accelerated&&id==='ice_無限の刹那')this.infiniteStarts++;
    if(id==='shared_熔炉の盾'&&material.length){
      for(const slot of material)this.gainBlock(c.base?10:7);
      this.energy+=material.length;
    }
    if(id==='shared_絶対防衛')this.fullCarry=true;
    const all=n=>this.enemies.forEach(x=>this.hurt(x,n));
    const rocks=n=>{while(n--)this.give('rock')};
    if(id==='chain_雷轟列車')this.events.push([e.i,'train','throw']);
    if(id==='chain_瓦礫の雨')this.events.push([e.i,'rain','throw']);
    if(wounds){this.lose(wounds);this.events.push([-1,'−'+wounds,'hit'])}
    if(this.moonPhase===4)this.lose(2,true);
    // Repeat only resolution, not payment, material selection or discard.
    // Encore repeats a reserved art in place, without another physical play.
    const encore=(c.owner==='yato'&&c.ultimate||c.sword)&&this.cityEncore!==this.turn&&this.owns('s1_encore');
    if(encore){this.cityEncore=this.turn;this.events.push([-1,'アンコール','strength'])}
    const attackExtra=c.type==='攻撃'?(this.vialBattle?.repeat||0)+Number(c.mod===2)+Number(!!encore):0;
    const burn=this.owns('berkano_burn')&&!this.supportTurn.burn&&['攻撃','スキル'].includes(c.type)&&
      !rebroadcast&&!autoWeapon&&!cross&&!prelude&&!c.noCopy&&!c.sword&&!c.fractured&&!c.ultimate&&!c.echo&&
      !zenKit.once(c)&&!['sluice','s2rope','sonar','surface','edenAccess'].includes(id);
    if(burn){this.supportTurn.burn=true;this.events.push([-1,'記憶焼灼','strength'])}
    const extra=attackExtra+zenCombat.repeat(this,c)+Number(burn);
    if(attackExtra&&this.vialBattle)this.vialBattle.repeat=0;
    const yatoPlay=c.owner==='yato'&&!c.bossPower?yatoKit.prepare(this,c,material):null;
    const apollo=!c.noCopy&&!zenKit.once(c)&&this.jeff&&jeffKit.copyFirst(this,c);
    const swing=c.sword&&queenForgeKit.prepare(this,c,cross);
    const blade=c.rime&&rimeKit.prepare(this,c,e,paid);
    let copied=false;
    for(let copy=0;copy<=extra+Number(!!apollo);copy++){
    if(copy&&(!this.hp||!this.hasActiveEnemies()||!kogaPlay&&!cross&&!blade?.area&&c.target&&!e.hp))break;
    if(copy>extra){
      copied=true;
      if(this.block>before)this.events.push([-1,'+'+(this.block-before),'shield']);
      before=this.block;
      this.events.push([-1,'アポロン ・ '+c.name+'をコピー','strength','apollo']);
    }
    // Each resolution clears its cut tracking below, including vial repeats.
    if(this.key==='eye'){this.cutTargets=new Set();this.anyCut=id==='flash'}
    if(this.rime&&this.resolvingAttack)rimeKit.startAttack(this);
    if(c.railCard)railEventKit.action(this,c,e);
    else if(c.sectorCard)sectorCombat.action(this,c,e);
    else if(c.zen)zenCombat.action(this,c);
    else if(c.sea)seaCombat.action(this,c,e);
    else if(c.city){
      cityKit.action(this,c,e);
      if(c.city==='s1fold'&&c.base)this.discounts[this.hand.length-1]=1;
    }
    else if(id==='fatalStrike')this.hurt(e,15,true);
    else if(id==='surface'){
      this.surfaceUsed=true;
      this.recoverBreath(3);
      this.gainBlock(8);
      if(this.breath===5){
        e.surfaced=true;
        if(e.seaA10&&e.surfacingDamage>=80)this.releaseSeaBossA10(e);
        this.events.push([0,'浮上成功 ・ 次は干潮','down']);
      }
    }
    else if(id==='sonar'){
      e.located=true;
      e.block=0;
      this.events.push([e.i,'捕捉・装甲解除','down']);
      this.destroyTorpedoes(e,1);
    }
    else if(id==='sluice'){
      const emergency=material==='emergency';
      e.drainTurn=this.turn;
      if(emergency){e.gateSpent=true;e.block=0}
      else e.drained=true;
      this.tide=emergency?0:Math.max(0,this.tide-1);
      this.extended=false;
      this.events.push([0,(emergency?'緊急排水':'通常排水')+' → '+(this.tide?'増水':'干潮'),'down']);
    }
    else if(id==='edenAccess'){
      if(core.a10Seals&&core.claimTurn!==this.turn){
        core.claimTurn=this.turn;
        this.exhaustSunsets(1);
        this.breakFinalSeal();
      }
    }
    else if(id==='moonRead'){
      e.skipMoon=e.moonUsed=true;
      this.events.push([0,this.foe.moves[this.nextMoon(false)][2].name+'を飛ばす','down']);
    }
    else if(swing)queenForgeKit.strike(this,swing,e,copy);
    else if(c.qf)queenForgeKit.skill(this,c,e,copy,paidPetals);
    else if(c.owner==='queen')queenKit.resolve(this,c,e,team);
    else if(c.bossPower){
      if(id==='POLARIS')rimeKit.polaris(this);
    }
    else if(c.ailment){
      this.events.push([-1,c.name+'解除','ailment']);
      if(id===eliasKit.soul)eliasKit.playSoul(this);
      if(id==='timeBomb'&&this.foe.guilty&&this.enemies[1].hp){
        this.applyDamage(this.enemies[1],this.foe.guilty.returnDamage,true);
      }
      if(id==='infection'&&this.foe.evolution){
        const old=e.str;
        if(old>0)e.str=Math.max(0,old-3);
        if(old!==e.str)this.events.push([e.i,'筋力−'+(old-e.str),'down']);
        const form=enemyRules.mutationForm(e.str);
        if(form!==enemyRules.mutationForm(old))this.events.push([e.i,'退化・'+form,'down']);
      }
    }
    else if(c.rime)rimeKit.play(this,c,e,blade,copy,material);
    else if(c.steam)steamKit.hand(this,c);
    else if(yatoPlay)yatoKit.resolve(this,c,e,yatoPlay,material,copy);
    else if(kogaPlay)kogaKit.resolve(this,c,e,kogaPlay,copy);
    else if(c.owner==='concert')concertRules.resolve(this,c,e,concertPlay);
    else if(c.owner==='jeff'){
      jeffKit.resolve(this,c,e);
      if(c.origin==='jf0')jeffKit.generate(this,this.randomOrder(jeffKit.ids)[0]);
    }
    else if(c.el!=null){
      eliasKit.play(this,c,material??{},i,e,copy);
    }
    else if(c.owner==='sumire')sumireKit.play(this,c,e,copy);
    else if(c.vId!=null)violetteKit.play(this,c,e,vtToken,vtChoices);
    else if(c.owner==='alcor')alcorKit.play(this,c,e,material);
    else if(c.def)this.useDefense(c);else if(c.owner==='kanade')duetKit.play(this,c,e,material,copy);
    else if(c.actions&&!(this.key==='ice'&&c.type==='攻撃'))this.resolveEffects(c,e);
    else if(this.key==='blood')this.bloodAction(id,e,v);
    else if(this.key==='ice')this.iceAction(cardId,e,held?i:null,accelerated);
    else if(this.key==='eye')this.eyeAction(id,e,v);
    else if(id==='barricade'){
      if(this.power)this.pulse('power','chain_過剰出力','chain_念動王冠');
      this.gainBlock(this.barricadeBlock(item,c));
      if(item==='auto')rocks(cards.auto.tune.rock);
    } else if(c.atk){
      this.throwObject(id,e);
    } else switch(id){
      case 'recycle':{
        const objects=this.recycledObjects();
        this.events.push([e.i,objects.length?objects:['rock'],'throw']);
        if(objects.length&&this.power)this.pulse('power','chain_過剰出力','chain_念動王冠');
        this.hurt(e,this.recycleDamage(c));break;
      }
      case 'hit':this.hurt(e,v.hit);break;
      case 'guard':this.gainBlock(v.block);this.debuff(e,'down',v.down);break;
      case 'bind':this.hurt(e,v.hit);this.chain(e,v.bind);break;
      case 'quake':all(v.all);rocks(v.rock);break;
      case 'car':this.generate('auto',v.auto);break;
      case 'sign':this.generate('road',v.road);break;
      case 'box':this.generate('cargo',v.cargo);break;
      case 'big':all(v.all);rocks(v.rock);break;
      case 'lift':
        for(let j=this.gone.length-1,n=0;j>=0&&n<v.recover;j--)
          if(cards[this.gone[j]].atk){this.give(this.gone.splice(j,1)[0]);n++}
        break;
      case 'power':this.power+=v.power;break;
      case 'iron':this.chain(e,v.bind);break;
      case 'tight':this.chain(e,3);this.hurt(e,v.hit+e.bind*v.scale);break;
      case 'jail':this.enemies.forEach(x=>this.chain(x,v.bindAll));break;
      case 'spread':
        this.chain(e,v.bind);
        this.enemies.forEach(x=>{if(x!==e)this.chain(x,e.bind)});
        break;
      case 'double':this.chain(e,e.bind*(v.bindScale-1));break;
      case 'echo':this.echo+=v.echo;break;
      case 'focus':this.take(v.draw);break;
      case 'unlock':this.energy+=v.energy;this.lose(v.self,true);break;
    }
    if(this.rimeTargets)rimeKit.finishAttack(this,c);
    if(id==='barricade')this.dominion();
    if(this.cutTargets?.size||c.type==='攻撃')this.firstStrike=true;
    delete this.cutTargets;delete this.anyCut;
    if(v.addYin)this.gainStance('yin',v.addYin);
    if(v.addYang)this.gainStance('yang',v.addYang);
    if(c.type!=='攻撃'&&(v.addFreeze||v.addFreezeAll))this.applyExtraFrost(v,e);
    if(id==='power')this.boundBonus+=v.bound;
    if(choice?.kind==='transfer'){
      this.fixedKeys=this.fixedKeys.concat(material.map(j=>this.handKeys[j]));
    }
    if(accelerated)this.acceleratedCount++;
    if(c.bonusBlock)this.gainBlock(c.bonusBlock);
    if(v.bonusDraw)this.take(v.bonusDraw,'card');
    }
    if(paidPetals)queenForgeKit.garden(this,paidPetals);
    if(yatoPlay&&c.ultimate)yatoKit.finishArt(this,c);
    this.finishCardResolution(c,cardId,accelerated);
    if(blade)rimeKit.after(this);
    if(this.violette)this.cleanVHand();
    if(this.violette)violetteKit.finish(this,c,vtToken);
    this.useMilestones();
    if(this.elPlay)eliasKit.onReuse(this);
    if(concertPlay)concertRules.support(this,c,concertPlay);
    if(this.block>before)this.events.push([-1,'+'+(this.block-before),'shield']);
    if(c.type==='パワー'){
      // The activation cost only advances previously active copies.
      if(id==='rage'){
        this.rageCounters.push(this.rageCounter(cardId));
        this.events.push([-1,'筋力＋'+v.str,'strength']);
      }
      if(id==='kgU17')kogaKit.activateGuard(this,!!c.base);
      else{
        this.activePowers.push(cardId);
        if(copied)this.activePowers.push(cardId);
      }
      this.events.push([-1,id,'activate',i]);
      if(this.elPlay)this.exhaust(cardId);
    }else if(id==='sluice'){
      if(material==='emergency')this.exhaust(cardId);
    }else if(cross){
      this.discardCard(queenForgeKit.swords.white);
      this.discardCard(queenForgeKit.swords.black);
    }else if(rebroadcast){
      if(this.elPlay||c.exile||c.steam?.generated)this.exhaust(cardId);
    }else if(!c.fractured&&id!=='s2rope'&&!autoWeapon&&!prelude&&!c.ultimate&&!c.echo&&id!=='sonar'&&id!=='surface'&&id!=='edenAccess'){
      const used=this.alcor?alcorKit.form(this,cardId):cardId;
      if(burn||this.elPlay||c.exile)this.exhaust(c.city==='s1bloom'?cityKit.variant(used,{growth:(c.growth||0)+1}):used);
      else if(c.railCard==='railGlass')(this.railBattle.glass??=[]).push(used);
      else if(this.rime&&c.discardAtEnd)(this.rime.turn.deferred??=[]).push(used);
      else if(c.returnTop){this.draw.push(used);this.prepared.push(used)}
      else this.discardCard(this.kogaFeast?kogaKit.tag+used:used,this.playKey);
    }
    if(this.alcor)alcorKit.exhausted(this,exhaustStart);
    if(c.sword&&queenForgeKit.broken(this.queenForge))queenForgeKit.rejoin(this);
    if(this.jeff)jeffKit.after(this,c,cost);
    if(this.foe.kuonJudgment&&c.type==='パワー'&&core.hp&&this.hp){
      // One hit per play, independent of copies, later power pulses and the enemy turn.
      core.hitBlood=false;
      this.events.push([core.i,'冥王の裁き','strength']);
      const damage=this.takeHit(core,this.foe.kuonJudgment,1);
      this.events.push([-1,damage>0?'kuonCuts':'block','sfx']);
    }
    if(this.jeff?.auto&&c.type==='スキル'&&c.targetMode==='self')this.events.push([-1,cardId,'autoSkill']);
    this.parryCard(c,e);
    seaCombat.used(this,c,cardId,paid,coin);
    zenCombat.used(this,c);
    this.supportCard(c,paid);
    if(this.steam)steamKit.close(this);
    if(this.lineup)formationRules.analysis(this);
    if(this.queen)queenKit.settle(this);
    ailments.sync(this);
    this.check();
    if(this.enemies.some(x=>x.hp))this.sealEclipse();
    if((this.concert?.closing||this.queenForge?.closing)&&!deferEnd&&!this.coop&&this.phase==='battle'&&!this.foe.justice)this.end();
    if(this.foe.justice&&this.phase==='battle'&&!this.defeated()){
      this.countJusticeCard(c);
      if(this.justiceForced()){
        this.events.push([0,'強制執行 ・ ターン終了','strength']);
        if(!this.coop&&!deferEnd)this.end();
      }else if((this.concert?.closing||this.queenForge?.closing)&&!deferEnd&&!this.coop)this.end();
    }
    return true;
  }
  // Shared play accounting is independent of where the physical card goes.
  cardUsed(c,cardId,attacked,accelerated){
    const all=n=>this.enemies.forEach(x=>this.hurt(x,n));
    this.played++;
    cityKit.used(this,c,cardId);
    railEventKit.used(this,c);
    sectorCombat.used(this,c,cardId);
    if(this.foe.eden&&++this.erosion===6){
      this.erosion=0;
      this.addSunset();
    }
    if(attacked){
      this.attacksPlayed=(this.attacksPlayed||0)+1;
      if(this.amane==='flash'&&this.attacksPlayed===1){
        for(const enemy of this.enemies)this.hurt(enemy,8,false,'effect');
      }
    }
    for(const key of this.activePowers){
      const {base,tune}=cards[key];
      if(tune.petalsOnPlay&&this.queenForge){
        queenForgeKit.gainPetals(this,tune.petalsOnPlay);
        this.pulse('qfU21');
      }
      if(accelerated&&tune.accelerateDraw){
        this.pulse(base||key);
        this.take(tune.accelerateDraw,'card');
      }
      if(c.cost===3&&tune.timeDraw)this.take(tune.timeDraw,'card');
      if(tune.study&&attacked&&this.attacksPlayed===1){
        this.pulse(base||key);this.take(tune.study,'card');
      }
      if(tune.secondShot&&attacked&&this.attacksPlayed===2){
        this.pulse(base||key);all(tune.secondShot);
      }
      if(tune.criticalWave&&this.played%3===0){
        this.pulse(base||key);all(tune.criticalWave);
      }
    }
    if(!attacked&&c.type==='スキル'&&this.firstSkill){
      this.firstSkill=false;
      if(this.owns('amane_aura'))this.gainBlock(8,false);
      if(this.owns('pen'))this.take(1);
    }
    if(c.type==='パワー'&&this.firstPower){
      this.firstPower=false;
      if(this.owns('bell'))this.energy+=2;
    }
    if(this.played%5===0&&this.owns('cascade'))this.energy++;
    if(this.played===6&&this.owns('relay'))this.take(2);
    if(attacked){
      if(c.cost>=3&&this.owns('heavyCore'))all(12);
      if(c.cost===0&&this.owns('zeroCore'))all(4);
      if(this.attacksPlayed===3&&this.owns('fang'))this.energy++;
      if(this.attacksPlayed===3&&this.owns('rushCore'))all(15);
      if(this.attacksPlayed===2&&this.owns('pulseCore'))this.gainBlock(6);
    }
    if(!attacked&&c.type==='スキル'&&this.owns('bastion'))this.gainBlock(3);
    if(c.type==='パワー'&&this.owns('powerCore'))this.take(1);
  }
  useMilestones(){
    if(this.played%2===0&&this.owns('itome_skin'))this.gainBlock(5,false);
    if(this.played===4&&this.owns('amane_steps')){this.energy++;this.take(1)}
    if(this.played===3&&this.owns('phones'))this.gainBlock(4);
    if(this.played===4&&this.owns('punch'))this.take(1);
    if(this.played===4&&this.owns('aliceComma'))for(const enemy of this.enemies)this.hurt(enemy,5,false,'effect');
    if(this.foe.mutation)mutationKit.used(this);
  }
  exhaust(id){
    if(cards[id]?.temporary&&cards[id].owner==='sumire')return this.discardCard(id);
    if(this.queenForge&&cards[id]?.sword)return this.discardCard(id);
    this.gone.push(this.zenBattle?zenCombat.original(this,id):id);
    // Retrieving the sword can shrink the pile during the same play that exhausts ashes.
    if(this.alcor)this.alcor.exhausts++;
    seaCombat.discarded(this);

    const shield=this.activePowers.reduce((sum,key)=>sum+(cards[key].tune.exhaustShield||0),0);
    if(shield){
      this.gainBlock(shield,false);
      this.pulse('shared_再生装甲');
    }
  }
  pulse(...ids){
    for(const id of ids)if(this.activePowers.some(k=>(cards[k].base||cards[k].raw||k)===id)&&!this.events.some(ev=>ev[2]==='pulse'&&ev[1]===id))
      this.events.push([-1,id,'pulse']);
  }
  volleyHit(e,index,hits,attack,stopped,revivals){
    if(revivals.has(this)){
      this.events.push([e.i,index,'impact',0,this.block,0,e.hp,e.block]);
      return;
    }
    const start=this.events.length,health=this.hp;
    const shield=stopped||this.queen&&queenKit.shieldHit(this);
    if(this.eventBattle?.shell)this.eventBattle.shell.struck=true;
    attack=sectorCombat.beforeHit(this,e,index,hits,attack);
    if(this.rime&&!shield)attack=rimeKit.incoming(this,attack);
    this.takeHit(e,shield?0:attack,hits,revivals);
    this.events.splice(start,0,[e.i,index,'impact',this.hp,this.block,health-this.hp,e.hp,e.block,
      this.blood,this.yin,this.yang,this.strength,this.thorn,this.beast]);
  }
  finishVolley(e,revivals){
    if(this.rime)rimeKit.finishVolley(this);
    this.events.push([e.i,0,'aftermath']);
    if(!revivals.has(this))return;
    this.revivePlayer(revivals.get(this));
    if(this.hp*2<=this.max)this.transform();
  }
  // Echo uses the block spent by this hit, including only explicit echo
  // bonuses. An attack in progress and enemy vulnerability cannot amplify it.
  reflectBlock(targets,power){
    if(!power)return;
    this.events.push([-1,'反響','strength']);
    const attacking=this.resolvingAttack;
    if(attacking)this.resolvingAttack=false;
    try{
      for(const target of targets)this.hurt(target,power,false,'effect',false,power);
    }finally{
      if(attacking)this.resolvingAttack=attacking;
    }
  }
  takeHit(e,attack,hits,revivals=null){
        const before=this.hp;
        railEventKit.exact(this,attack);
        let blocked=Math.min(this.block,attack);
        this.block-=blocked;
        if(this.concert&&!this.concert.live)concertKit.build.defend(this,attack,blocked);
        if(this.zenBattle?.enemy)this.zenBattle.shielded+=blocked;
        if(this.elias)blocked+=eliasKit.armor(this,attack-blocked);
        if(this.foe.nereis&&blocked<attack)this.blockedWave=false;
        const bubbled=seaCombat.absorb(this,attack-blocked);
        const limit=this.zenBattle?.night;
        let incoming=bubbled?0:railEventKit.incoming(this,Math.min(attack-blocked,limit??Infinity));
        if(incoming>0&&this.supportTurn?.grace){
          delete this.supportTurn.grace;
          this.events.push([-1,'庇護 －'+Math.min(incoming,24),'shield']);
          incoming=Math.max(0,incoming-24);
        }
        const damage=bubbled?0:this.lose(incoming,false,false,revivals,e);

        if(limit!=null)this.zenBattle.night-=damage;
        if(damage>0&&this.hp>0&&!this.aliceFlowerUsed&&this.owns('aliceFlower')){
          this.aliceFlowerUsed=true;
          const heal=Math.min(2,this.max-this.hp);
          this.hp+=heal;this.stats.healing+=heal;
          this.gainBlock(5,false);
          this.events.push([-1,'帰り道の押し花 ＋'+heal,'shield']);
        }
        this.breakdown.push({target:this.hero.name,attack,shield:blocked,damage,overkill:Math.max(0,incoming-before),...(bubbled?{bubble:attack-blocked}:{})});
        if(!bubbled)this.events.push([-1,blocked===attack?'ブロック':'−'+damage,blocked===attack?'shield':'hit']);
        if(this.foe.rematch&&damage>0){
          e.drank+=damage;
          if(!e.hitBlood){e.hitBlood=true;e.pendingStr+=this.foe.kuonBloodStrength}
        }
        if(this.concert?.live)concertKit.live.defend(this,e,attack,blocked);
        if(attack>0&&blocked===attack&&e.hp&&this.invokeOracle('return'))this.hurt(e,32,false,'effect');
        if(this.koga?.turn.reflect&&blocked&&e.hp)this.hurt(e,blocked*this.koga.turn.reflect,false,'effect');
        if(this.jeff&&blocked>0)jeffKit.reflect(this,e,attack,blocked);
        if(this.owns('vine'))this.hurt(e,3,false,'effect');
        if(this.thorn){
          this.events.push([e.i,'thorns','bloodFX']);
          this.hurt(e,this.thorn,false,this.lineup||this.foe.mutation?'effect':'attack');
        }
        if(this.key==='eye'&&this.hp&&e.hp){
          if(hits>1&&blocked>0&&blocked===attack){
            const s=this.lines(e);
            if(!s.guarded){
              s.guarded=true;s.free++;
              this.events.push([e.i,s.free,'lineGuard']);
            }
          }
          if(this.awake==='eye2'&&!this.autoCounter){
            this.autoCounter=true;this.stats.counters++;
            this.iai(e,false,true);this.gainBlock(5);
          }
          if(e.hp&&(this.void||this.counter)){
            const ultimate=this.void;
            if(ultimate)this.void=false;
            else this.counter--;
            this.stats.counters++;
            this.iai(e,ultimate,true);
            if(this.awake==='eye2')this.gainBlock(5);
          }
        }
        return damage;
  }
  resolveBind(e,team){
    for(const p of team)if(p.hp&&p.echo)p.pulse('echo');
    this.events.push([e.i,'bindTick','sfx']);
    const beforeBind=e.hp;
    for(let j=0;j<this.bindTicks(team)&&e.hp;j++)this.hurt(e,this.bindBase(e,team),true,'effect');
    if(this.foe.dagon&&this.tide===0)for(const p of team)if(p!==this)p.currentDamage+=beforeBind-e.hp;
    if(e.bind)e.bind--;
    for(const p of team)p.events.push([e.i,e.hp,'bindDone',e.block]);
  }
  forgeEnd(counts,keys=[]){
    if(!this.queenForge||this.citySwap||this.wheelPending||!this.hp)return false;
    return queenForgeKit.settle(this,counts,keys);
  }
  end(team=[this]){return this.finishTurn(team,false)}
  // Only end() is a journal operation. Advancing the lift and mirror simulation
  // already belong to an existing action and must never serialize their team.
  finishTurn(team,changingFloor){
    if(team.some(p=>p.hp&&(p.bj?.pending||p.bj?.round)&&!changingFloor&&!p.justiceForced()))return false;
    if(team.some(p=>p.guidePending||p.labPending||p.eventPick||p.citySwap||p.hp&&p.queen?.choices.length))return false;
    if(team.some(p=>p.hp&&(p.violette?.pending.length||p.wheelPending||p.jeff?.choices.length)))return false;
    if(this.phase!=='battle')return;
    for(const p of team){
      p.events=[];p.breakdown=[];
      if(p.concert){p.concert.offer=null;p.concert.queue=null;p.concert.listening=!changingFloor}
      if(p.queenForge?.order&&!p.queenForge.settled){
        queenForgeKit.enforce(p);
        if(p.phase!=='battle')return;
      }
      if(p.queenForge&&(!p.queenTrial||!p.legacyQueenPetalsReplay))queenForgeKit.endTurn(p);
      if(p.vialBattle)p.vialBattle.enemy=true;
      if(p.bj)sumireKit.finish(p,true);
      if(p.foe.vortex)p.vortexLocked=p.vortexTargets();
      if(p.hp&&p.phase==='battle'){
        if(p.steam)steamKit.open(p,'end');
        zenCombat.finalize(p);
        railEventKit.end(p);
        sectorCombat.end(p);
        seaCombat.end(p);
        p.endDefense();
        if(!p.supportTurn?.attack&&p.invokeOracle('silence')){
          p.supportTurn.silence=true;
          for(const enemy of p.enemies)if(enemy.hp)p.debuff(enemy,'down',1);
        }
        if(p.koga){
          kogaKit.end(p);
          if(!p.coop||p.foe.mutation)p.check();
          if(!changingFloor&&(p.defeated()||p.phase!=='battle'))return;
        }
        if(p.phase!=='battle')return;
      }
      // The execution rig must be stoppable by binds before the bomb goes off.
      if(this.foe.guilty&&p===team[0]){
        const d=this.enemies[1];
        if(d.hp&&d.bind){
          d.boundOn=this.turn;
          this.resolveBind(d,team);
        }
      }
      ailments.sync(p);
      if(!p.block&&p.hp&&p.owns('scale')){
        p.gainBlock(8);
        if(p.block>0)p.events.push([-1,'翡翠の逆鱗 ＋'+p.block,'shield',p.hp,p.block,'scale']);
      }
      if(p.steam){
        steamKit.close(p);
        if(!p.coop||p.foe.mutation)p.check();
        if(!changingFloor&&(p.defeated()||p.phase!=='battle'))return;
      }
      if(p.hp&&p.energy>=1&&p.owns('kuze_discharge')){
        const damage=12*Math.min(3,p.energy);
        for(const enemy of p.enemies)p.hurt(enemy,damage,false,'effect');
        if(!p.coop||p.foe.mutation)p.check();
        if(!changingFloor&&(p.defeated()||p.phase!=='battle'))return;
      }
      if(p.energy>=1&&p.owns('s1_wallet')&&!p.cityWallet){p.gold+=10;p.cityWallet=true;p.events.push([-1,'鈴つきの財布 ＋10 G','strength'])}
      p.aliceTeaReady=p.energy>=1&&p.owns('aliceTea');
      if(p.owns('battery'))p.debt-=p.energy;
      else if(p.awake==='ice2')p.debt-=Math.min(2,p.energy);
      if(p.awake==='blood0'&&p.hp){
        const heal=Math.min(10,p.max-p.hp,Math.floor((p.selfLoss-p.lossStart)/2));
        if(heal){p.hp+=heal;p.stats.healing+=heal;p.events.push([-1,'＋'+heal,'shield'])}
      }
      if((p.itome==='repair'||p.owns('berkano_regen'))&&p.hp>0){
        const heal=Math.min(p.owns('berkano_regen')?15:3,p.max-p.hp);
        if(heal){p.hp+=heal;p.stats.healing+=heal;p.events.push([-1,'＋'+heal,'shield'])}
      }
      if(p.lineup)formationRules.release(p);
      if(p.foe.broadcast)broadcastKit.expire(p);
      ailments.end(p);
      if(p.foe.vortex&&p.hp){
        for(const {id} of p.vortexLocked){
          p.vortex.push(id);
          p.events.push([0,'吸収・'+cards[id].name,'down']);
        }
      }
      if(p.dexPenalty){p.dexterity+=p.dexPenalty;p.dexPenalty=0}
      if(p.labHowl){p.strength+=p.labHowl;delete p.labHowl}
      sectorCombat.expiration(p);
      p.down=Math.max(0,(p.down??0)-1)+Number(p.shockTurn===p.turn);
      if(p.edenLock?.down)p.edenLock.down--;
      delete p.a10Down;
      delete p.a10Confused;
      if(p.jeff&&p.hp){
        jeffKit.end(p);
        if(p.foe.mutation){
          p.check();
          if(p.defeated()||p.phase!=='battle')return;
        }
      }
      if(p.yato)yatoKit.end(p);

      const fixed=j=>p.fixedKeys?.includes(p.handKeys[j]);
      if(p.hand.length===1&&p.owns('subaru_seal')){
        const id=p.hand[0],c=cards[id];
        if(!c.ethereal&&!c.echo&&!c.temporary&&id!=='ascentCurse'&&id!=='fatalStrike'&&p.invokeOracle('seal')){
          p.retained.push(p.handKeys[0]);
          p.supportTurn.seal=true;
        }
      }
      const keepCard=(id,j)=>cards[id].owner==='rime'&&cards[id].temporary?!!cards[id].keep:cards[id].echo?false:id==='ascentCurse'?false:id==='fatalStrike'?p.enemies[0].brokenOn===p.turn:
        p.vialBattle?.keep||fixed(j)||!cards[id].ethereal&&(cards[id].keep||p.retained?.includes(p.handKeys[j]));
      p.lockedSlot=-1;
      const keep=[];
      if(p.seaFight)p.seaFight.cleaning=true;
      p.fixedSlots=[];
      p.hand.forEach((id,j)=>{
        if(id==='s2rope'||cards[id].echo||p.vortexLocked?.some(slot=>slot.i===j))return;
        if(id==='sonar')return;
        if(id==='moonRead'&&p.enemies[0].moonUsed)return;
        if(cards[id].sluice&&p.enemies[0].gateSpent)return;
        if(fixed(j)&&id!=='ascentCurse')p.fixedSlots.push(keep.length);
        if(keepCard(id,j)){
          // Jeff's end-of-turn attacks can destroy a device and remove seals from the hand.
          if(ailments.sealed(p,j))p.lockedSlot=keep.length;
          seaCombat.amber(p,keep.length,j);
          zenCombat.retain(p,keep.length,j);
          if(p.concert?.keptKey!=null&&p.concert.keptKey===p.handKeys[j])p.concert.curtainSlot=keep.length;
          if(p.koga?.turn.discount.includes(p.handKeys[j]))p.koga.turn.kept.push(keep.length);
          if(p.violette)p.violette.carry.push(p.violette.mask[p.handKeys[j]]||null);
          keep.push(p.zenBattle?zenCombat.original(p,id):id);
        }
        else if(cards[id].ethereal)p.exhaust(id);
        else p.discardCard(sectorCombat.unplayed(id));
      });
      p.hand=keep;
      if(p.rime){
        // Cards played this turn must remain outside every draw and recovery pile until cleanup.
        for(const id of p.rime.turn.deferred||[])p.discardCard(id);
        delete p.rime.turn.deferred;
        rimeKit.end(p);
      }
      seaCombat.clean(p);
      if(p.elias&&p.hp){eliasKit.end(p);if(!p.coop||p.foe.mutation){p.check();if(p.phase!=='battle')return}}
      if(p.jeff&&p.hp){jeffKit.cleaned(p);if(p.phase!=='battle')return}
      if(p.foe.mutation&&p.analysisLoss)formationRules.release(p);
      if(p.vialBattle){
        const v=p.vialBattle;
        p.strength-=v.str;p.dexterity-=v.dex;
        v.str=v.dex=v.repeat=0;v.keep=false;
      }
      if(p.foe.submarine&&p.tide===1){
        // A sonar moved by a card effect also expires on surfacing.
        for(const pile of ['draw','prepared','discard','gone'])p[pile]=p[pile].filter(id=>id!=='sonar');
      }
    }
    if(changingFloor)return;
    if(!team.some(p=>p.hp)){
      if(!this.coop)this.check();
      return;
    }
    const core=this.enemies[0];
    if(this.stage===17&&core.brokenOn<this.turn){
      delete core.brokenOn;
      core.posture=core.postureMax;
      core.fatalGranted=false;
    }
    // Bind damage changes missing HP, ammunition and eligibility for reconstruction.
    if(this.foe.rail||this.foe.broadcast||this.foe.genesis||this.foe.infinity||this.foe.justice||this.foe.eden||this.foe.maria)for(const e of this.enemies)if((core.hp||(this.foe.rail||this.foe.broadcast)&&!e.device)&&e.hp&&e.bind){
      e.boundOn=this.turn;
      this.resolveBind(e,team);
    }
    if(this.foe.zen)zenCombat.beforeEnemy(this,team);
    if(this.foe.mutation)mutationKit.beforeRound(this,team);
    if(this.foe.broadcast)broadcastKit.beforeRound(this);
    if(this.foe.rail)railKit.beforeRound(this,team);
    for(const p of team)if(p.zenBattle)p.zenBattle.enemy=true;
    // Freeze the displayed intents before block expiry and counterattacks.
    if(this.foe.vortex&&this.tide===1)this.enemies[0].vortexCount=this.vortexForecast(team).count;
    // Weakness is personal. Snapshot each player's forecast before expiring it
    // so that newly inflicted weakness only affects the next round.
    const units=this.foe.rail?railKit.forecastUnits(this):this.enemies;
    // End-of-turn automatic attacks have already resolved at this point.
    const forecasts=team.map(p=>units.map(e=>p.intent(e,team,false,true)));
    if(this.foe.command||(this.foe.sector===3&&this.foe.kind==='fight'))for(const p of team)p.resolvingEnemies=true;
    const plans=forecasts[team.indexOf(this)];
    let packGuard=0,coreDismissed=false;
    for(const p of team){
      p.frail=Math.max(0,(p.frail||0)-1);
      if(p.edenLock?.frail)p.edenLock.frail--;
    }
    const devicesFirst=this.foe.drive||this.foe.command||this.foe.judge||this.foe.poles;
    const order=this.enemyOrder(team);
    for(const scheduled of order){
      // A train may have resumed service since the station attacked.
      const e=scheduled.railRole==='lamp'?this.enemies[scheduled.i]:scheduled;
      if((this.foe.genesis||this.foe.mutation)&&this.enemies[e.i]!==e)continue;
      if(!e.hp)continue;
      if(e.device&&!this.enemies[e.owner??0].hp)continue;
      if(devicesFirst&&e.device&&!e.bind){
        if(e.weak)e.weak--;
        if(e.down)e.down--;
        e.block=0;
        continue;
      }
      for(const p of team)if(p.railBattle?.parcels)railEventKit.deliver(p,e);
      if(!e.hp)continue;
      // A predicted sacrifice can fail if a counter cancelled its source.
      // This unit is still alive. Resolve its own action from the new board.
      if(this.foe.mutation&&plans[e.i].move.intercepted){
        for(const [j,p] of team.entries())forecasts[j][e.i]=mutationKit.action(p,e,team);
      }
      if(e.fellOn===this.turn&&!plans[e.i].move.crash)plans[e.i]=this.rawIntent(e);
      if(e.device&&this.foe.summons&&!plans[e.i].value&&!e.bind)continue;
      const stage=e.stage??this.stage;
      // Unspent last-quarter block expiring at the next action is not a break.
      if(e.a10MoonGuard)delete e.a10MoonGuard;
      const {value,hits,drain,delay,tax,heal,guard,index}=plans[e.i];
      let {strength}=plans[e.i];
      // Pay for the committed awakening before start-of-action bind damage.
      if(stage===13&&plans[e.i].move.maxGain)e.storedBlood=0;
      const action=[e.i,value,'enemyAction',this.turn,guard,e.hp];
      if(this.foe.mutation||(this.lineup||this.foe.rail||this.foe.broadcast)&&value===0)action.push(null,plans[e.i].move.name);
      // The form and the scheduled move can both change before the client
      // plays this action back. Keep the original move on its event.
      if(this.foe.rematch)action.push({kuon:index,ultimate:!!plans[e.i].move.ultimate,name:plans[e.i].move.name});
      if(!e.i&&stage>=50&&stage<=53){
        const form=e.epoch||e.infinityForm||(e.absolute||e.night?2:1);
        action.push({form,name:plans[e.i].move.name});
      }
      // The tide, moon, stance and surviving rubble can all change before
      // playback. Keep the forecast, but only attach it to a committed cast.
      const casting=!e.i&&this.foe.kind==='boss'&&stage<=35&&plans[e.i].move.name;
      const records=casting?[]:null;
      const awakened=casting&&(e.fellOn!=null||e.moonAwake||e.asura||e.awakeCradle||
        e.eternal||e.deepTurn||e.inverted||stage===4&&e.hp*2<=e.max);
      for(const p of team){
        const record=action.slice();
        p.events.push(record);
        records?.push(record);
      }
      if(e.bind&&e.boundOn!==this.turn){
        this.resolveBind(e,team);
        if(!e.hp){
          for(const p of team)p.events.push([e.i,0,'enemyDone',e.block]);
          continue;
        }
      }
      if(e.device&&this.foe.summons&&!value){
        for(const p of team)p.events.push([e.i,e.hp,'enemyDone',e.block]);
        continue;
      }
      if(this.foe.dagon&&e.reverseGuard){
        const gain=Math.min(e.max-e.hp,Math.floor(e.block/2));
        e.hp+=gain;
        e.reverseGuard=false;
        if(gain)for(const p of team)p.events.push([0,'逆流防御 ・ HP＋'+gain,'shield']);
      }
      const collapsed=this.foe.dagon&&!e.majesty;
      if(((devicesFirst||this.foe.genesis||this.foe.infinity||this.foe.guilty||this.foe.maria)&&plans[e.i].move.interrupted)||collapsed||e.cancelNext||(stage===17&&e.brokenOn===this.turn)||(this.foe.nautilus&&e.burstTurn===this.turn)){
        if(e.cancelNext)delete e.cancelNext;
        if(collapsed)e.majesty=3;
        for(const p of team){
          p.events.push([e.i,'行動中止','down'],[e.i,e.hp,'enemyDone',0]);
        }
        if(e.weak)e.weak--;
        if(e.down)e.down--;
        continue;
      }
      // A cancelled or interrupted action never reached the court. A dismissed
      // one has begun: every attempted hit counts, but only one relapse does.
      let dismissed=false;
      if(queenKit.started(this,e,plans[e.i])){
        for(const [j,p] of team.entries())if(p.hp&&p.queen){
          const plan=e.fellOn===this.turn?plans[e.i]:forecasts[j][e.i];
          if(queenKit.trial(p,e,plan))dismissed=true;
        }
      }
      if(dismissed||!e.hp){
        if(dismissed){
          if(!e.i)coreDismissed=true;
          e.block=0;
          if(e.parrying)e.parrying=false;
        }
        if(e.weak)e.weak--;
        if(e.down)e.down--;
        if(this.foe.mutation)mutationKit.flush(this);
        for(const p of team)p.events.push([e.i,e.hp,'enemyDone',e.block]);
        continue;
      }
      if(stage==='zenMirror'&&e.mirror){
        zenMirror.execute(e,team,forecasts,Run);
        continue;
      }
      if(records){
        const cast={name:casting,form:awakened?2:1};
        if(stage===4)cast.rubble=this.enemies.filter(d=>d.device==='瓦礫'&&d.hp).length;
        if(stage===35)cast.majesty=e.majesty;
        for(const record of records)record.push(cast);
      }
      const before=team.map(p=>p.hp);
      // A heal on impact cannot undo an on-hit condition (e.g. the siren).
      const priorLoss=this.lineup&&(delay||drain)?team.map(p=>p.received):null;
      if(this.lineup&&e.role==='mine'&&this.tide===2)e.detonating=true;
      const defenses=stage===17||this.foe.song?team.map(p=>p.block):null;
      // Binds can interrupt the song. Counters after the last note cannot.
      if(this.foe.song&&index===2)e.sangOn=this.turn;
      const lockdown=plans[e.i].move.lockdown;
      if(lockdown&&e.a10Seals!==0)for(const p of team)if(p.hp){
        const eventCount=p.events.length;
        const frail=p.frail||0,down=p.down||0;
        ailments.inflict(p,{id:'frail',count:lockdown,label:'弱体'+lockdown});
        ailments.inflict(p,{id:'down',count:lockdown,label:'脱力'+lockdown});
        if(e.a10Seals)p.edenLock={frail:(p.frail||0)-frail,down:(p.down||0)-down};
        if(p.events.length===eventCount)p.events.push([-1,'状態異常無効','shield']);
      }
      if(plans[e.i].move.lightChain)for(const p of team){
        if(p.queen&&p.queenBlockStatus())continue;
        p.lightChain=true;
        p.events.push([-1,'束縛','down']);
      }
      if(plans[e.i].move.crash)for(const p of team)p.events.push([e.i,'墜落 ・ 行動中止','down']);
      if(this.foe.rail){
        e.block=0;
        railKit.beforeAction(this,team,e,plans[e.i]);
      }else e.block=queenKit.allowGuard(team,e,guard);
      if(plans[e.i].move.rage){
        if(this.foe.justice)e.retaliation=0;
        else e.rage=0;
      }
      if(e.wing||e.species===1){
        const core=this.enemies[0],{coreGuard,coreHeal}=plans[e.i].move;
        const allowedGuard=queenKit.allowGuard(team,e,coreGuard);
        if(allowedGuard)core.block+=allowedGuard;
        const beforeHeal=core.hp;
        if(coreHeal)core.hp=Math.min(core.max,core.hp+coreHeal);
        if(allowedGuard||coreHeal)for(const p of team)p.events.push([0,allowedGuard?'防御 ＋'+allowedGuard:'回復 ＋'+(core.hp-beforeHeal),'shield']);
      }
      if(plans[e.i].move.packGuard)packGuard+=queenKit.allowGuard(team,e,plans[e.i].move.packGuard,this.enemies.filter(x=>x.hp));
      strength=queenKit.allowBuff(team,strength);
      if(value<=0){
        e.str+=strength;
        if(this.foe.mutation&&strength)for(const p of team)p.events.push([e.i,'筋力＋'+strength,'strength']);
      }
      if(this.stage===17){
        const {move}=plans[e.i];
        e.parrying=false;
        this.events.push([e.i,move.heavy?2:move.parry?0:index===3?3:1,'gaius',e.str]);
        if(move.restore)e.posture=Math.min(e.postureMax,e.posture+move.restore);
        if(move.parry)this.events.push([e.i,'守の構え終了','shield']);
        if(strength)this.events.push([e.i,'筋力＋'+strength,'strength']);
      }
      if(plans[e.i].move.execute)e.firedOn=this.turn;
      if(this.foe.maria&&e.device&&value>0)e.firedOn=this.turn;
      // A counter may break the phase mid-volley. The attack has already begun.
      if(plans[e.i].move.ghostAction)e.phaseMemory=Math.min(5,e.phaseMemory+1);
      const packets=this.foe.broadcast||this.foe.mutation;
      const totalHits=packets?Math.max(...forecasts.map(row=>row[e.i].hits)):
        hits+(this.stage==='ferryman'?Math.max(...forecasts.map(row=>row[e.i].move.follow||0)):(plans[e.i].move.follow||0));
      const personal=packets||stage==='zenGuide'&&index===2;
      for(const p of team)if(p.eventBattle)p.eventBattle.source=e.i;
      if(e.commercial&&totalHits>1){e.playCommercial=true;delete e.commercial}
      if(this.foe.broadcast)broadcastKit.insert(team,plans[e.i].move,0);
      const stopped=team.map((p,j)=>p.hp&&p.queen&&forecasts[j][e.i].value>0&&queenKit.blockAttack(p,e));
      // One enemy action includes its follow-up. Keep fallen players at zero
      // through the remaining impacts without spending another recovery.
      const revivals=new Map();
      if(value>0||personal)for(let i=0;i<totalHits&&e.hp&&e.phaseBreakTurn!==this.turn&&e.exposedOn!==this.turn&&e.burstTurn!==this.turn&&!(stage===17&&e.brokenOn===this.turn);i++){
        if(this.foe.rematch)e.hitBlood=false;
        for(const [j,p] of team.entries())if(p.hp||revivals.has(p)){
          const plan=forecasts[j][e.i];
          if(personal&&plan.value===0)continue;
          if(packets?i>=plan.hits:i>=hits&&!plan.move.follow)continue;
          const attack=packets?plan.shots[i]:i>=hits?plan.move.followPower:plan.attack+(i===0?plan.firstBonus||0:0);
          p.volleyHit(e,i,packets?plan.hits:totalHits,attack,stopped[j],revivals);
        }
        if(this.foe.broadcast)broadcastKit.insert(team,plans[e.i].move,i+1);
      }
      if(this.stage==='ferryman'&&e.hp)team.forEach((p,j)=>{if(forecasts[j][e.i].move.ferryDraw&&!p.queenBlockStatus())p.drawDebt++});
      for(const p of team)p.finishVolley(e,revivals);
      if(value>0&&strength&&e.hp&&!e.heartOpen){
        e.str+=strength;
        for(const p of team)p.events.push([e.i,'筋力＋'+strength,'strength']);
      }
      if(!team.some(p=>p.hp))break;
      const lost=team.reduce((sum,p,index)=>{
        const amount=priorLoss?p.received-priorLoss[index]:Math.max(0,before[index]-p.hp);
        if(value>0&&amount>0){
          if(delay&&!p.queenBlockStatus())p.drawDebt+=delay;
          if(tax&&!p.queenBlockStatus())p.debt+=tax;
        }
        return sum+amount;
      },0);
      if(plans[e.i].move.execute&&lost)e.convictedOn=this.turn;
      if(value>0&&stage===9){
        e.charged=index===-1||!lost?0:Number(e.charged||0)+1;
      }
      if(this.foe.song&&index!==2&&team.some((p,j)=>{
        const plan=forecasts[j][e.i],attack=plan.attack+(plan.pressure?plan.firstBonus||0:0);
        return before[j]>0&&attack>0&&defenses[j]>=attack&&p.hp>=before[j];
      }))this.damageSong(e,this.foe.song.echo,true);
      if(stage===17&&value>0&&e.hp&&e.brokenOn==null){
        // One posture loss per action, using the best guard in a shared fight.
        let best=0;
        for(const [j,p] of team.entries()){
          const plan=forecasts[j][e.i];
          const total=plan.pressure?queenForgeKit.hits(plan).reduce((a,b)=>a+b,0):plan.attack*hits;
          if(!before[j]||!total||p.hp<before[j])continue;
          const margin=defenses[j]-total;
          best=Math.max(best,margin>=0&&margin<=5?2:1);
        }
        if(best)this.breakPosture(e,(plans[e.i].move.heavy?20:10)+(best===2?5:0),best===2?'ジャストガード':'完全防御');
      }
      if(stage===11){
        const {move}=plans[e.i];
        if(move.furnace)Object.assign(e,move.furnace);
        if(move.cooling)e.cycleStart=this.turn+1;
      }
      if(stage===12)e.speedLevel=plans[e.i].move.nextSpeed;
      const absorbed=Math.min(drain,lost);
      if(stage===13&&e.hp){
        const {maxGain}=plans[e.i].move;
        if(maxGain){if(!queenKit.buffProhibited(team))e.max+=maxGain}
        else e.storedBlood=Math.min(20,(e.storedBlood??0)+absorbed);
      }
      const recovery=Math.min(e.max-e.hp,heal+absorbed);
      if(e.hp&&recovery){
        e.hp+=recovery;
        this.events.push([e.i,'回復 ＋'+recovery,'shield']);
      }
      if(this.foe.mutation)mutationKit.resolve(this,team,e,plans[e.i]);
      else if(this.foe.broadcast)broadcastKit.resolve(this,team,e,plans[e.i],forecasts);
      else if(this.foe.rail)railKit.resolve(this,team,e,plans[e.i]);
      else if(this.lineup)formationRules.resolve(this,team,e,plans[e.i],recovery);
      team.forEach((p,j)=>{
        if(stage==='safe'&&before[j]>p.hp){const fine=Math.min(10,p.gold);p.gold-=fine;p.events.push([-1,'資産凍結 −'+fine+' G','hit'])}
        const r=forecasts[j][e.i].ailment;
        if(!r||e.heartOpen||plans[e.i].move.ghostAction&&e.phaseBreakTurn===this.turn)return;
        ailments.resolve(p,r,before[j]-p.hp,recovery,stage);
        if(stage===0){
          if(e.stage==null)p.rampaged=true;
          else e.rampaged=true;
        }
        if(enemyRules.encounters[stage].pair)p.pairTriggered=true;
      });
      if(e.weak)e.weak--;
      if(e.down)e.down--;
      delete e.playCommercial;
      for(const p of team)sectorCombat.afterEnemy(p,e);
      if(e.hp&&plans[e.i].move.cleanse&&this.enemies.some(d=>d.hp&&d.device==='修復'&&(d.owner??0)===e.i)){
        Object.assign(e,{weak:0,down:0,bind:0,frost:0,wound:0,execution:false});
      }
      if(this.foe.dagon&&e.hp){
        e.reverseGuard=guard>0&&e.block>0;
        if(plans[e.i].move.wrath&&e.majesty)e.majesty=3;
        else this.changeMajesty(e,lost?1:-1,team);
      }
      if(plans[e.i].move.silenced&&e.hp){
        this.debuff(e,'weak',2);
        for(const p of team)p.events.push([e.i,'声枯れ・弱体2T','weak']);
      }
      if(e.a10Active&&e.hp&&stage!==15)this.firstBossA10Action(team,index);
      for(const p of team)p.events.push([e.i,e.hp,'enemyDone',e.block]);
      if(this.foe.summons&&!e.device&&index===3){
        // Consuming summons is not a kill.
        for(const d of this.enemies)if(d.device)d.hp=0;
        for(const p of team)p.target=0;
      }
    }
    // Apply shared protection once, after every member's old block has expired.
    if(packGuard)for(const e of this.enemies)if(e.hp){
      e.block+=packGuard;
      for(const p of team)p.events.push([e.i,'＋'+packGuard,'shield']);
    }
    if(this.foe.wings&&core.a10Active&&core.hp)this.firstBossA10Action(team);
    if(this.foe.wings&&core.fellOn===this.turn&&core.hp){
      core.cycleStart=this.turn+1;
      if(core.legacy===this.foe.wings[0])core.str+=this.enemyStrength(2,team);
    }
    const {summons,summonHP}=this.foe;
    if(summons&&!coreDismissed&&plans[0].index===0&&this.enemies[0].hp){
      for(let i=1;i<=summons.length;i++){
        const device=summons[i-1],name=device==='瓦礫'?'瓦礫 '+'ABC'[i-1]:device;
        this.enemies[i]={i,device,name,hp:summonHP,max:summonHP,
          block:0,bind:0,str:0,frost:0,wound:0,weak:0,down:0,taken:0,largest:0};
        for(const p of team){
          if(p.duet)p.duet.marks[i]=0;
          p.sight[i]=null;
          queenKit.forget(p,i);
        }
      }
    }
    if(this.foe.dagon)for(const p of team){
      if(p.tide===0)p.tidalGrant=p.tidalBlock();
      if(p.tide===1)p.tidalCarry=p.tidalBlock();
    }
    if(this.foe.nautilus&&core.hp&&core.spectral){
      core.spectral=false;
      // A burst has already paid out. Only deferred wound kills remain.
      if(core.burstTurn===this.turn)this.checkWound(core);
      else this.settleSouls(core,team);
    }
    if(this.foe.submarine)this.finishSubmarineRound(team);
    if(!coreDismissed&&this.foe.brood&&this.tide===2)this.consumeBrood(team);
    if(!coreDismissed&&this.foe.judge)this.finishJudgment(plans[0].move,team);
    if(this.foe.poles)core.converted=coreDismissed?0:plans[0].move.convert||0;
    if(this.foe.guilty&&(!coreDismissed||!plans[0].move.reconstruct))this.finishExecution(plans,team);
    if(!coreDismissed&&this.foe.command)this.finishCommand(plans[0].move,team);
    if(!coreDismissed&&this.foe.genesis)this.finishGenesis(plans[0].move,team);
    const rebooting=this.foe.infinity&&core.hp&&core.heartOpen&&plans[0].move.reboot;
    if(!coreDismissed&&this.foe.infinity&&!core.infinityRevive){
      this.finishReplication(plans[0].move,team);
      this.finishTranscendence(plans[0].move,team);
      this.finishFinalInfinity(plans[0].move,team);
    }
    if(this.foe.rematch&&core.hp){
      const p=this.partySize||1;
      const blood=core.drank>=35*p?3:core.drank>=15*p?2:1;
      const hpForm=core.hp<=core.max*.35?3:core.hp<=core.max*.7?2:1;
      if(hpForm>Math.max(core.form,blood)){
        core.hp=Math.max(1,core.hp-Math.ceil(core.max*.05));core.pendingStr+=5;
        this.events.push([0,'献血　筋力＋5','strength']);
      }
      const form=Math.max(core.form,hpForm,blood);
      core.str+=this.enemyStrength(core.pendingStr,team);core.pendingStr=0;
      core.step=form!==core.form||core.changed===this.turn&&plans[0].index<8?0:(core.step+1)%4;
      core.form=form;
    }
    if(this.foe.city)cityKit.round(this,plans[0]);
    if(this.foe.sea)seaCombat.afterRound(this);
    if(!coreDismissed&&this.foe.justice)this.finishJustice(plans[0].move);
    if(!coreDismissed&&this.foe.eden)this.finishEden(plans[0].move,team);
    if(!coreDismissed&&this.foe.maria)this.finishMaria(plans[0].move,team);
    if(!coreDismissed&&this.foe.drive)this.finishDrive(plans[0].move,team);
    if(this.foe.mutation)mutationKit.endRound(this);
    else if(this.foe.broadcast)broadcastKit.endRound(this,team);
    else if(this.foe.rail)railKit.endRound(this,team);
    else if(this.lineup)formationRules.endRound(this,team);
    else if(this.foe.sector&&!this.foe.zen)enemyRules.finishSectorRound(this,team);
    if(core.a10Seals&&core.hp&&(this.foe.eden||this.foe.infinity&&!core.heartOpen&&!core.infinityRevive&&!rebooting)){
      if(this.foe.infinity)core.block+=this.enemyGuard(core,20*core.a10Seals,team);
      const heal=Math.min(core.max-core.hp,(this.foe.eden?20:10)*core.a10Seals);
      core.hp+=heal;
      if(heal)for(const p of team)p.events.push([0,'回復＋'+heal,'shield']);
    }
    zenCombat.after(team);
    for(const p of team)if(p.zenBattle)delete p.zenBattle.enemy;
    for(const p of team){
      delete p.resolvingEnemies;
      sectorCombat.afterRound(p);
      if(p.vials)for(const x of p.enemies)delete x.suppressed;
      ailments.sync(p);
    }
    for(const e of this.enemies){
      delete e.jDown;
      if(e.blackThread){e.str+=e.blackThread;delete e.blackThread}
      if(e.eventLoss){e.str+=e.eventLoss;delete e.eventLoss}
      queenForgeKit.restoreStrength(e);
    }
    for(const p of team)p.events.push([-1,this.turn,'roundEnd']);
    if(core.infinityRevive&&team.some(p=>p.hp)){
      this.advanceInfinity(core,team);
      this.infinityRevivalEvent(team);
    }else if(rebooting&&!core.heartOpen)this.infinityRevivalEvent(team);
    if(team.length===1&&!this.coop){
      this.check();
      if(this.phase==='battle')this.begin();
    }
  }
  breathForecast(){
    const h=this.enemies[0],plan=this.intent(h);
    const full=this.block>=plan.attack*plan.hits;
    const drowning=h.highRound===3||this.breath+Number(full)<=this.tide;
    return {full,drowning};
  }
  endDamage(){
    return ailments.endDamage(this)+(this.foe?.nereis&&this.breathForecast().drowning?10:0);
  }
  syncAilments(){if(this.foe?.genesis)this.syncGenesisSlots();ailments.sync(this)}
  hasActiveEnemies(){
    return this.enemies.some(e=>e.hp&&!e.device);
  }
  defeated(){
    return !this.enemies[0]?.infinityRevive&&!this.hasActiveEnemies();
  }
  check(){
    if(this.phase!=='battle'||this.zen?.transition)return;
    const boss=this.enemies[0];
    if(boss?.a10MoonGuard&&!boss.block)this.releaseFirstBossA10();
    if(this.foe.mutation){
      if(this.resolvingCard)return;
      mutationKit.flush(this);
    }
    if(this.foe.broadcast)broadcastKit.sync(this);
    if(this.foe.rail)railKit.separate(this);
    if(this.rime)rimeKit.sync(this);
    if(this.bj)sumireKit.sync(this);
    if(this.jeff)jeffKit.sync(this);
    if(this.queen)queenKit.sync(this);
    if(this.queenForge){
      for(const enemy of this.enemies)if(!enemy.hp)delete this.queenForge.pressure[enemy.i];
      if(this.queenTrial)queenForgeKit.trackReady(this);
    }
    this.syncSight();
    if(!this.enemies[this.target]?.hp)this.target=this.enemies.findIndex(e=>e.hp||e.infinityRevive);
    if((this.queenTrial||this.yatoTrial)&&(!this.hp||this.defeated())){
      this.phase=this.hp?'won':'lost';
      this.clearPowers();return;
    }
    if(!this.hp)this.phase='lost';
    else if(this.defeated()){
      if(zenCombat.middle(this))return zenKit.between(this);
      delete this.citySwap;
      // Lab A10 is a continuous pair: do not trigger victory healing or
      // treasure effects until the second fight has been won.
      if(this.foe.mutation&&this.foe.kind==='boss'&&this.node?.type==='boss'&&this.ascent>=10&&this.secondBoss==null){
        this.victories++;this.earn=this.heal=0;
        this.secondBoss=this.bossStages(this.stage)[1];
        this.phase='betweenBosses';this.clearPowers();return;
      }
      // Event battles and the duel return before normal victory rewards.
      if(this.railEvent?.fighting&&boss.escaped)return railEventKit.won(this);
      railEventKit.victory(this);
      const prayer=this.owns('amane_prayer')?Math.min(this.max-this.hp,this.hp*2<=this.max?12:6):0;
      this.hp+=prayer;
      if(this.owns('s1_tab')){this.max++;this.hp++}
      seaKit.award(this);
      seaKit.vaultReward(this);
      if(this.zen?.fighting){this.victories++;return zenKit.won(this)}
      if(this.sea?.fighting){this.victories++;return seaKit.won(this)}
      if(this.railEvent?.fighting)return railEventKit.won(this);
      if(this.storyEvent?.fighting)return sectorEvents.won(this);
      if(this.city?.fighting){this.victories++;return cityKit.won(this)}
      if(this.foe.rematch){
        const reward=this.key==='jeff'?'jDesire':'jReturn';
        if(!this.owns(reward))this.relics.push(reward);
        if(!this.legacyDuelReplay){
          this.hp=this.max;
          this.duelUpgrades=Math.min(3,this.deck.filter(id=>cards[id].upgrade).length);
        }
        this.clearPowers();this.phase='duelWon';this.note='俺たちの負けだ、ジェフ';return;
      }
      this.victories++;
      if(this.elite)this.elites++;
      if(this.elite&&this.owns('rose')){this.max+=5;this.hp+=5}
      this.earn=this.foe.kind==='boss'?0:this.elite?75:18;
      if(this.earn&&this.owns('cat'))this.earn+=15;
      this.earn=this.battleGold(this.earn);
      if(!this.vials)this.gold+=this.earn;
      this.heal=Math.min(this.max-this.hp,(this.owns('starter_blood')?11:0)+(this.owns('regen')?8:0)+(this.owns('bandage')?3:0)+(this.itome==='circulation'?10:0));
      this.hp+=this.heal;
      this.heal+=prayer;
      // Roll after resolving victory bonuses so new items apply from the next fight.
      if(this.elite){
        const id=this.availableRelics()[0];
        if(id&&(this.vials||this.acquire(id)))this.drop=id;
      }
      if(this.foe.kind==='boss'&&this.sector<3&&this.node?.type==='boss'){
        this.earn=this.battleGold(this.sector===1?150:250);
        if(!this.vials)this.gold+=this.earn;
        const missing=this.max-this.hp;
        const recovery=this.ascent>=2?Math.floor(missing*4/5):missing;
        this.heal+=recovery;
        this.hp+=recovery;
        this.drop=this.bossRelic();
        if(!this.vials)this.acquire(this.drop);
        this.phase='reward';
        this.offers=this.bossOffers();
      }else if(this.ascent>=10&&this.sector===3&&this.node?.type==='boss'&&
               this.foe.kind==='boss'&&this.secondBoss==null){
        this.secondBoss=this.bossStages(this.stage)[1];
        this.phase='betweenBosses';
      }else{
        this.phase=this.foe.kind==='boss'?'won':'reward';
        this.offers=this.phase==='reward'?this.rewards():[];
      }
    }
    if(this.phase==='reward'&&this.vials)this.prepareLoot();
    if(this.phase!=='battle')this.clearPowers();
    if(this.phase!=='battle'&&this.seaVaultReward)this.seaVault();
    if(this.childPrize)sectorEvents.escort(this);
  }
  nextBoss(){
    if(this.phase!=='betweenBosses'||this.secondBoss==null)return false;
    this.start(this.secondBoss);
    return true;
  }
  clearPowers(){
    sectorCombat.finish(this);
    if(this.foe?.mutation&&this.analysisLoss)formationRules.release(this);
    delete this.labPending;delete this.labTrial;
    delete this.zenBattle;
    if(this.vialBattle){delete this.vialBattle;this.thorn=this.dexterity=0}
    delete this.vortex;delete this.vortexFree;delete this.vortexLocked;
    this.wheelPending=0;
    this.bossPower=null;
    delete this.omniscience;
    if(this.bj){sumireKit.finish(this,true);delete this.bj}
    if(this.violette)this.violette=violetteKit.fresh();
    if(this.alcor)this.alcor=alcorKit.fresh();
    if(this.rime)this.rime=rimeKit.fresh();
    if(this.duet){delete this.duet;this.reserve=[]}
    if(this.yato){delete this.yato;this.reserve=[]}
    if(this.koga)delete this.koga;
    if(this.queen)delete this.queen;
    if(this.queenForge)queenForgeKit.clear(this);
    if(this.concert)delete this.concert;
    if(this.key==='eye'){this.sight=[];this.reserve=[]}
    this.frail=0;
    this.lightChain=false;this.chainSpent=false;this.chainedKeys=[];
    ailments.reset(this);
    for(const pile of ['hand','draw','discard','gone','prepared'])if(this[pile])this[pile]=this[pile].filter(k=>!cards[k]?.ailment);
    this.activePowers=[];this.personalWound=0;
    if(this.key==='chain'){this.fullAwakening=false;this.maxThrow=0}
    this.rageCounters=[];
    this.strength=0;
  }
  choose(id){
    if(!['reward','aliceCards'].includes(this.phase)||(id&&!this.offers.includes(id)))return false;
    if(this.phase==='reward'&&this.vials){
      if(!this.vials.loot?.card)return false;
      this.vials.loot.card=false;
      if(id)this.deck.push(id);
      this.finishLoot();
      return true;
    }
    if(id)this.deck.push(id);
    return this.finishReward(id);
  }
  supportHost(){
    const second=this.sector===2;
    if(second?this.legacyKuze:this.legacyKuon)return second?'kuze':'kuon';
    if(second&&this.coop){
      // Keep the room's host if a save was made partway through the transition.
      const arrived=queenKit.party(this).find(p=>p!==this&&p.sector===2&&(p.lessons||p.supplies||p.oracleOffers));
      if(arrived)return arrived.oracleOffers?'subaru':arrived.lessons?'amane':'kuze';
    }
    const roll=second&&!this.coop?this.randomOrder.random():
      seededOrder({state:this.seed^(second?0x414d414e:0x49544f4d)}).random();
    // Preserve the old two-way split and RNG consumption for old saves and journals.
    if(!this.trioSupport)return second?(roll<.5?'amane':'kuze'):(roll<.5?'itome':'kuon');
    return (second?['amane','subaru','kuze']:['itome','berkano','kuon'])[Math.floor(roll*3)];
  }
  enterSupport(){
    this.phase=this.supportHost();
    if(this.phase==='itome')this.startItome();
    else if(this.phase==='berkano')this.startBerkano();
    else if(this.phase==='subaru')this.startSubaru();
    else if(this.phase==='amane')this.startAmane();
    else if(this.phase==='kuze'){
      const kinds=['erase','copy','priority','revive','redraw','repair'];
      if(this.expandedSupport)kinds.push('plate','discharge','beacon');
      this.supplies=this.randomOrder(kinds).slice(0,3);
    }
  }
  finishReward(id){
    if(this.phase==='reward'&&this.node?.type==='boss'&&this.sector<3){
      this.advanceSector();
      if(this.newRoutes){
        if(this.storyEvent?.step==='arrival'){this.storyEvent.support=true;return}
        return this.enterSupport();
      }
    }
    this.finishRoom(this.vials&&this.phase==='reward'?'報酬を確定':(this.drop?'異常物品「'+this.dropName+'」入手　／　':'')+(id?cards[id].name+' を獲得':'カードをスキップ'));
  }
}
vialRules?.install(Run,{cards,sharedTiers,seededOrder,steamKit,alcorKit,duetKit,combatRules});
if(typeof module!=='undefined')module.exports={Run,railKit,railEventKit,sectorEvents,sectorCombat,broadcastKit,mutationKit,rimeKit,steamKit,sumireKit,formationRules,queenKit,queenForgeKit,zenKit,zenCombat,zenMirror,seaKit,seaCombat,concertKit,kogaKit,yatoKit,eliasKit,violetteKit,jeffKit,tuning,cards,sharedTiers,pool:heroes.chain.pool,rares:heroes.chain.rares,heroes,encounters:enemyRules.encounters};

'use strict';
const cards = {};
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
card('pole','電柱引き抜き',1,7,'電柱を 2 枚生成');
card('box','重量物徴収',1,8,'コンテナを 1 枚生成');
card('big','大地震',2,15,'全体に 10 ダメージ。瓦礫を 3 枚生成');
card('lift','再浮遊',1,5,'直近の廃棄物体を最大 3 枚回収');
card('power','念動加速',1,10,'戦闘中、投擲威力 +3',false,true);
card('iron','鉄鎖',1,13,'拘束 5',true);
card('tight','締め上げ',1,2,'5 ＋ 拘束 × 2 ダメージ',true);
card('jail','鎖の檻',2,11,'敵全体に拘束 4');
card('double','重圧',2,10,'拘束を 2 倍にする',true,true);
card('echo','鎖の共鳴',1,13,'戦闘中、拘束の継続ダメージ +2',false,true);
card('repel','鎖槍',1,13,'威力5の鎖槍。1枚引く',true);
card('reverse','速射鎖槍',0,2,'威力3の鎖槍',true,true);
card('wall','鎖の防壁',1,13,'7 ブロック、拘束 2',true);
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
object('cargo','コンテナ',2,8,26);

const heroes={
 chain:{name:'黒羽 零司',kana:'くろば れいじ',skill:'サイコキネシス＆鎖',max:75,color:'#be91ff',passive:'周辺探索',hint:'毎ターン瓦礫を生成。物体投擲と拘束を操る。鎖槍は同じターンに撃つほど連射数が増える。',initial,rares,pool,opening:['barricade','car','bind'],labels:['物体使用数','最大拘束数']},
 blood:{name:'鬼灯 紅牙',kana:'ほおずき こうが',skill:'肉体強化＆血液操作',max:85,color:'#ff637e',passive:'超再生',hint:'失ったHPを血液に変える。HP半分以下またはカード効果で戦闘終了まで獣化し、勝利時にHPを11回復。',initial:'claw claw rage skin skin skin cut cut thorn clot'.split(' '),opening:['clot','cut','claw'],labels:['獲得血液','吸血量']},
 ice:{name:'氷室 刹那',kana:'ひむろ せつな',skill:'凍結＆時間操作',max:65,color:'#6de6ff',passive:'時間固定',get hint(){return '氷弾を育て、凍結で威力を最大'+frostMultiplier(combatRules.frostLimit)+'倍に。カード効果で引いた時間加速カードは0コスト。'},initial:'frost ice_時の楔 ice_氷刃 icewall icewall ice_雪隠れ spawn spawn chill lance'.split(' '),opening:['lance','ice_時の楔','spawn'],labels:['氷弾発射数','砕氷回数']},
 eye:{name:'月城 夜刀',kana:'つきしろ やと',skill:'剣術＆魔眼',max:70,color:'#ffce6a',passive:'魔眼',get hint(){return '予告に合う攻撃で死線を切断。3本で死点穿ちを保留。防御で陰、攻撃で陽を蓄える。片方'+combatRules.stanceLimit+'で必殺技、両方'+combatRules.stanceLimit+'で「天地開闢」。'},initial:'slash slash slash sheath sheath sheath palm meditate drawblade riposte'.split(' '),opening:['slash','sheath','meditate'],labels:['死線切断数','反撃回数']}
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
  const page=plus?11:8,wall=plus?16:12,energy=plus?2:1,keyDraw=plus?3:2;
  for(const [id,name,cost,desc,actions,position] of [
    ['bookmark','銀の栞',1,page+'ブロック。2枚引く',[['block',page],['draw',2]],'50% 79%'],
    ['paperCastle','紙の城',1,wall+'ブロック',[['block',wall]],'0% 0%'],
    ['goldenKey','金の鍵',0,'エネルギー＋'+energy+'。'+keyDraw+'枚引く',[['energy',energy],['draw',keyDraw]],'98% 30%']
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
clawCards.add('blood_紅蓮乱爪');
clawCards.add('blood_血牙');
for(const c of Object.values(cards)){
  const id=c.base||c.id;
  if(c.needsObject)c.targetMode='material';
  else if(id==='leap')c.targetMode='history';
  else if(c.actions)c.targetMode=c.actions.some(([op])=>singleOps.has(op))?'single':
    c.actions.some(([op])=>areaOps.has(op))?'area':'self';
  else if('quake big jail wire rash chill sleet zero blizzard tempest'.split(' ').includes(id))c.targetMode='area';
  else if('car sign pole box lift power echo perfect focus unlock skin thorn clot rage scent burst roar harden instinct spawn haste grow merge lance borrow future repeat winter snow sheath dodge riposte meditate dual dance see void'.split(' ').includes(id))c.targetMode='self';
  else c.targetMode='single';
}

for(const [id,text] of Object.entries({
 power:'拘束中の敵に投擲＋2',repeat:'再演後に保留中の氷弾が1段階成長'
}))for(const key of [id,id+'+'])cards[key].desc+='。'+text;
const alcorKit=(typeof module!=='undefined'?require('./alcor.js'):createAlcor)(heroes,cards);
const duetKit=(typeof module!=='undefined'?require('./kanade.js'):createDuet)(heroes,cards);
const tuning=(typeof module!=='undefined'?require('./tuning.js'):cardTuning)(cards);
tuning.apply(typeof module!=='undefined'?require('./card-values.js'):cardValues);
const combatRules=tuning.rules;
const ailments=(typeof module!=='undefined'?require('./ailments.js'):createAilments)(cards);
// Registered for saves and display, deliberately absent from the ordinary tiers and dictionary.
const bossPowers={
  chain:['DOMINION','毎ターン全敵に拘束3。','物体使用時、拘束中の全敵に','威力4の鎖槍1本。連射＋1。'],
  blood:['BERSERK','毎ターン1回、エネルギーの','不足1につき自傷3で','カードを使用できる。'],
  ice:['ETERNITY','カード効果で引いたカードは','そのターン中、すべて','0コストになる。'],
  eye:['DOOMSDAY','ターン開始時、全敵の','死線切断数＋3。陰と陽を','それぞれ5にする。'],
  kanade:['REQUIEM','独奏・掛け合いが即発動。','同じ演者を続けても','共鳴＋1。'],
  alcor:['APOCALYPSE','剣技・炎技を使うたび、','対の技も発動。追加分は','侵蝕率が変化しない。']
};
for(const [owner,[name,...lines]] of Object.entries(bossPowers)){
  for(const up of [false,true]){
    const id=name+(up?'+':'');
    cards[id]={id,owner,name:name+(up?'＋':''),bossPower:true,ethereal:!up,lines,
      type:'パワー',rarity:'rare',cost:3,targetMode:'self',target:false,art:0,tune:{},
      desc:(up?'':'エセリアル。')+'次の自分のターンから戦闘終了まで、'+lines.join(''),
      ...(up?{base:name}:{upgrade:name+'+'})};
  }
}
(typeof module!=='undefined'?require('./catalog.js'):expandPools).applyBalance(heroes,cards);
// Event-only variants keep targeting and hero mechanics outside ordinary card pools.
const amaneBases={chain:'barricade',blood:'claw',ice:'lance',eye:'palm',alcor:'alS-1',kanade:'kn4'};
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
function frostMultiplier(level){return (100+Math.min(level,combatRules.frostLimit)*combatRules.frostPercent)/100}
function remainingFrost(n){return n>=combatRules.frostLimit?0:Math.max(0,n-combatRules.frostLoss)}

const enemyRules=typeof module!=='undefined'?require('./enemies.js'):{encounters,forecast,reduced,finishSectorRound,groupSize};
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
const routeRules=typeof module!=='undefined'?require('./route.js'):{CityRoute};
class Run extends routeRules.CityRoute {
  constructor(key='chain',seed=Math.floor(Math.random()*4294967296),legacyReplay=false){
    const rng={state:seed>>>0};
    super(seededOrder(rng),legacyReplay);
    this.seed=seed>>>0;this.rng=rng;this.difficulty=0;
    this.key=key;this.hero=heroes[key];
    this.deck=this.hero.initial.slice();
    this.hp=this.max=this.hero.max;
    this.stats={turns:0,damage:0,objects:0,chains:0,blood:0,healing:0,shots:0,shatters:0,lineCuts:0,counters:0};
    if(key==='alcor')Object.assign(this.stats,{switches:0,infernos:0});
    if(key==='kanade')Object.assign(this.stats,{switches:0,finales:0,detonated:0});
  }
  // Standalone encounters and old saves keep their original ending.
  campaign(newRoutes=true,compact=newRoutes,seriesRelics=compact,uniqueRoutes=compact){
    this.groupEncounters=true;
    this.uniqueRoutes=uniqueRoutes;
    this.seriesRelics=seriesRelics;
    this.compact=compact;
    this.sector=1;
    if(newRoutes){
      this.newRoutes=true;
      this.enterSector(1,seededOrder({state:(this.seed^0x9e3779b9)>>>0}));
    }
    return this;
  }
  // These choices are committed atomically, including deck targets.
  startAmane(){
    this.phase='amane';
    const kinds=['forge','light','training','ward','flash'];
    if(this.deck.some(id=>cards[id].upgrade))kinds.push('polish');
    this.lessons=this.randomOrder(kinds).slice(0,3);
    if(this.lessons.includes('light')){
      this.lightOffers=['uncommon','rare'].map(t=>this.randomOrder([...sharedTiers[t]]).slice(0,3));
    }
  }
  forgeTarget(){
    const source=amaneBases[this.key];
    const slot=this.deck.findIndex(id=>id===source||cards[id].base===source);
    return {slot,id:'amane_'+source+(slot>=0&&cards[this.deck[slot]].base?'+':'')};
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
        if(!slots.length||slots.length>3||new Set(slots).size!==slots.length||
          !slots.every(i=>Number.isInteger(i)&&cards[this.deck[i]]?.upgrade))return false;
        for(const i of slots)this.deck[i]=cards[this.deck[i]].upgrade;
        break;
      case 'ward':this.max+=15;this.hp+=15;break;
      case 'training':case 'flash':break;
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
      if(this.deck.length<=2)return false;
      this.deck=this.deck.filter((_,i)=>!slots.includes(i));
    }
    if(kind==='copy'){
      const slot=slots[0];
      if(this.compact)this.deck[slot]=cards[this.deck[slot]].upgrade||this.deck[slot];
      this.deck.push(this.deck[slot]);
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
    this.itomeOffers=[
      ['muscle','nerve','vision'],
      ['bone','circulation','repair'],
      ['parallel','gravity','optimize']
    ].map(group=>group[Math.floor(this.randomOrder.random()*group.length)]);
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
    this.awake=this.key+index;
    this.finishRoom('異能が覚醒した');
    return true;
  }
  redraw(){
    if(this.wheelPending||this.phase!=='battle'||this.supply!=='redraw'||this.redrawn||!this.hand.length||!this.hp)return false;
    this.events=[];this.breakdown=[];this.redrawn=true;
    const n=this.hand.length;
    this.discard.push(...this.hand.splice(0));
    this.handKeys=[];this.retained=[];this.discounts=[];this.sealedKey=null;
    if(this.duet)this.duet.parts={};
    if(this.owns('kuze_redraw')){this.energy+=2;this.take(n+2)}else this.take(n);
    ailments.sync(this);this.check();
    return true;
  }
  advanceSector(){
    const next=this.sector+1;
    // All players share a map regardless of their personal reward rolls.
    this.enterSector(next,seededOrder({state:(this.seed^Math.imul(next,0x9e3779b9))>>>0}));
  }
  meetAlice(){
    if(this.phase!=='map'||this.path.length||this.gifts)return false;
    this.gifts=this.randomOrder(['cards','relic','shared','upgrade','gold','health']).slice(0,3);
    if(this.gifts.includes('relic'))this.giftRelic=this.availableRelics()[0];
    this.phase='alice';
  }
  takeGift(kind){
    if(this.phase!=='alice'||!this.gifts.includes(kind))return false;
    switch(kind){
      case 'cards':case 'shared':
        this.offers=kind==='cards'?this.rewards():this.randomOrder(storyCards);
        this.phase='aliceCards';
        return;
      case 'relic':
        if(!this.acquire(this.giftRelic))return false;
        this.finishRoom('異常物品「'+this.giftRelicName+'」を獲得');
        break;
      case 'upgrade':{
        const slots=this.randomOrder(this.deck.map((id,i)=>i).filter(i=>cards[this.deck[i]].upgrade)).slice(0,2);
        const names=slots.map(i=>{
          this.deck[i]=cards[this.deck[i]].upgrade;
          return cards[this.deck[i]].name;
        });
        this.finishRoom(names.join('、')+' に強化');
        break;
      }
      case 'gold':this.gold+=100;this.finishRoom('所持金 ＋100 G');break;
      case 'health':this.max+=10;this.hp+=10;this.finishRoom('最大HP・現在HP ＋10');break;
    }
  }
  snapshot(){
    const {hero,foe,randomOrder,...state}=this;
    return JSON.parse(JSON.stringify({version:1,state}));
  }
  static restore(save){
    const {version,state}=JSON.parse(JSON.stringify(save));
    if(version!==1||!state||!Object.hasOwn(heroes,state.key)||!Number.isInteger(state.rng?.state)||!Array.isArray(state.map))throw Error('未対応または破損したセーブデータ');
    const g=Object.assign(Object.create(this.prototype),state);
    g.prepared??=[];
    if(!g.incoming)ailments.reset(g);
    if(g.alcor)alcorKit.migrate(g);
    if(g.key==='kanade'){
      g.stats.detonated??=0;g.stats.switches??=0;g.stats.finales??=0;
      if(g.phase==='battle')g.duet={...duetKit.fresh(),...g.duet};
    }
    g.acceleratedKeys??=[];g.fixedKeys??=[];g.acceleratedCount??=0;g.infiniteStarts??=0;
    g.delayedHits??=[];g.retained??=[];
    if(g.stage!=null){g.volleyBase??=1;g.volley??=g.volleyBase}
    g.yin??=(g.counter||g.void)?g.stance||0:0;
    g.yang??=(g.counter||g.void)?0:g.stance||0;
    g.yin=Math.min(g.yin,combatRules.stanceLimit);
    g.yang=Math.min(g.yang,combatRules.stanceLimit);
    for(const enemy of g.enemies||[])enemy.frost=Math.min(enemy.frost||0,combatRules.frostLimit);
    delete g.stance;
    g.stats.lineCuts??=0;
    g.cardSerial??=0;
    g.handKeys??=(g.hand||[]).map(()=>-(++g.cardSerial));
    g.frail??=0;g.difficulty??=0;g.hero=heroes[g.key];g.randomOrder=seededOrder(g.rng);
    if(g.stage!=null)g.foe=enemyRules.encounters[g.stage];
    // Old saves already include the effects. Migrate card locations only.
    if(!g.activePowers){
      g.activePowers=(g.gone||[]).filter(id=>cards[id]?.type==='パワー');
      if(g.gone)g.gone=g.gone.filter(id=>cards[id]?.type!=='パワー');
    }
    for(const id of [...g.activePowers,...g.deck,...g.hand||[],...g.reserve||[],...g.history||[],...g.gone||[]]){
      if(/^merged[0-9]+$/.test(id))mergedIce(Number(id.slice(6)));
      if(!Object.hasOwn(cards,id))throw Error('カードを復元できません');
    }
    if(g.phase!=='battle')g.activePowers=[];
    // Prior saves already paid the HP cost and applied their instant strength.
    if(g.phase==='battle')g.rageCounters??=g.activePowers
      .filter(k=>(cards[k].base||k)==='rage').map(k=>g.rageCounter(k));
    if(g.phase==='battle'){
      g.beast??=g.key==='blood'&&g.hp*2<=g.max;
      const copies=id=>g.activePowers.filter(k=>(cards[k].base||k)===id);
      g.dual=Math.max(Number(g.dual||0),copies('dual').length);
      g.blizzard=Math.max(Number(g.blizzard||0),copies('blizzard').length);
      g.boundBonus=Math.max(g.boundBonus||0,copies('power').reduce((a,k)=>a+cards[k].tune.bound,0));
      g.volleyBase=Math.min(g.volleyLimit,Math.max(g.volleyBase,1+copies('chain_万象反転').length));
      g.syncSight();g.sealEclipse();
    }
    return g;
  }
  // Derive the formation from the route, independently of deck and map RNG.
  formation(stage){
    const sector=this.sector||1;
    const fights=this.path.filter(id=>this.map[id].type==='fight').length;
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
    const hpRate=[0,1,.65,.45,.35][count];
    const attackRate=[0,1,.6,.45,.35][count];
    const template=this.enemies[0];
    const group=ids.map((stage,i)=>{
      const spec=enemyRules.encounters[stage];
      const base=spec.sector?spec.hp+Math.max(0,this.floor-1)*3:
        this.first?spec.hp:Math.ceil(34+this.floor*4.4+(spec.extra||0));
      const max=Math.ceil(base*(1+.15*this.difficulty)*hpRate);
      const label=ids.length>1?' '+'ABCD'[i]:'';
      return {...template,stage,i,name:spec.name+label,hp:max,max,attackRate};
    });
    for(let owner=0;owner<count-ids.length;owner++){
      const head=group[owner], device=enemyRules.encounters[head.stage].devices[0];
      const max=Math.ceil(head.max*.26);
      group.push({...head,device,owner,aliveAtStart:true,hp:max,max,i:group.length,
        name:device+'装置'+(ids.length>1?' '+'AB'[owner]:'')});
    }
    this.enemies=group;
  }
  start(stage,fromRoute=false){
    this.drop=null;
    this.redrawn=false;this.firstPower=true;this.firstAttack=true;
    ailments.reset(this);
    this.foe=enemyRules.encounters[stage];
    const {name,kind,pair,extra=0,finalHP}=this.foe;
    const count=pair?2:1;
    const baseHp=this.foe.sector?this.foe.hp+(kind==='boss'?0:Math.max(0,this.floor-1)*3):!this.floor||this.first?this.foe.hp:kind==='boss'?finalHP:
      Math.ceil(((this.elite?74:34)+this.floor*(this.elite?5.5:4.4)+extra)/count);
    const hp=Math.ceil(baseHp*(1+.15*this.difficulty));
    const bonus=this.floor>=10?1:this.floor>1&&this.floor<5?-1:0;
    this.attackBonus=(kind==='boss'||this.foe.sector?0:bonus)+this.difficulty;
    Object.assign(this,{stage,phase:'battle',turn:0,hand:[],draw:this.randomOrder(this.deck),
      acceleratedKeys:[],fixedSlots:[],fixedKeys:[],acceleratedCount:0,infiniteStarts:0,retained:[],delayedHits:[],nextShield:0,fullCarry:false,prepared:[],discard:[],gone:[],activePowers:[],wheelPending:0,power:0,volleyBase:1,volley:1,echo:0,boundBonus:0,events:[],
      beast:this.key==='blood'&&this.hp*2<=this.max,
      blood:0,bloodSpent:0,heartCounters:[],strength:0,rageCounters:[],roar:0,carry:false,block:0,frail:0,
      reserve:[],sight:[],debt:0,drawDebt:0,blizzard:0,
      yin:0,yang:0,cardSerial:0,handKeys:[],counter:0,dual:0,void:false,
      enemies:Array.from({length:count},(_,i)=>({
        name:name+(pair?' AB'[i+1]:''),hp,max:hp,block:0,bind:0,str:0,i,
        frost:0,wound:0,weak:0,down:0
      }))});
    if(this.awake==='blood0')this.strength=2;
    if(this.awake==='blood1'){this.beast=true;this.strength=3}
    if(this.awake==='eye1')this.yin=this.yang=3;
    if(this.foe.sector===2){this.tide=0;this.extended=this.disrupted=false}
    if(fromRoute&&this.groupEncounters&&kind==='fight')this.buildGroup(this.formation(stage));
    else for(const device of this.foe.devices||[]){
      // Balance device durability independently of the core's HP.
      const max=kind==='boss'?Math.ceil(Math.ceil(340*(1+.15*this.difficulty))*.16):Math.ceil(hp*.26);
      this.enemies.push({...this.enemies[0],device,aliveAtStart:true,hp:max,max,i:this.enemies.length,name:device+'装置'});
    }
    // Devices copy the initial stats above. Opening defenses belong to the core only.
    if(this.foe.sector===3){
      if(this.foe.local===14)this.enemies[0].block=45;
      if(this.foe.local===16)this.enemies[0].spectral=true;
    }
    if(this.owns('gauntlet'))this.strength++;
    this.dexterity=Number(this.owns('shoes'));
    if(this.amane==='training'){this.strength+=2;this.dexterity+=2}
    this.applyOpeningDebuffs();
    this.target=0;this.received=0;this.selfLoss=0;this.breakdown=[];
    const opening=[];
    if(this.first)for(const id of this.hero.opening){
      const index=this.draw.findIndex(k=>k===id||cards[k].base===id);
      if(index>=0)opening.push(this.draw.splice(index,1)[0]);
    }
    if(this.priority!=null){
      const index=this.draw.indexOf(this.deck[this.priority]);
      if(index>=0)opening.unshift(this.draw.splice(index,1)[0]);
    }
    this.draw.push(...opening.reverse());
    this.debt=-this.boost;this.drawDebt=-2*this.boost;this.boost=0;
    if(this.key==='alcor')this.alcor=alcorKit.fresh();
    if(this.key==='kanade')this.duet=duetKit.fresh();
    if(this.awake==='kanade2')this.duet.res=3;
    if(this.awake==='alcor0'){this.alcor.invasion=60;this.alcor.ashCount=4}
    this.begin();
  }
  applyOpeningDebuffs(){
    for(const e of this.enemies){
      if(this.owns('siren'))this.debuff(e,'down',1);
      if(this.owns('solvent'))this.debuff(e,'weak',2);
    }
  }
  get handLimit(){return this.owns('bag')?12:10}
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
  give(id){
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
    if(this.hand.length>=this.handLimit){this.discard.push(id);return}
    this.handKeys[this.hand.length]=-(++this.cardSerial);
    this.hand.push(id);
  }
  isAccelerated(i){
    return this.acceleratedKeys?.includes(this.handKeys[i])||false;
  }
  // Discounts belong to a particular hand slot. Opening draws and relics never trigger time stop.
  take(n,source='deal'){
    const effects=[];
    while(n-- && this.hand.length<this.handLimit){
      if(!this.draw.length){this.prepared=[];this.draw=this.randomOrder(this.discard.splice(0))}
      if(!this.draw.length) break;
      const id=this.draw.pop(),slot=this.hand.length;
      this.prepared.pop();
      this.give(id);
      if(this.hand.length>slot){
        this.handKeys[slot]=this.cardSerial;
        if(cards[id].ailment)effects.push(id);
      }
      if(this.hand.length>slot&&(source==='infinity'||source==='card'&&cards[id].timeStop)){
        this.acceleratedKeys=this.acceleratedKeys.concat(this.handKeys[slot]);
      }
      if((source==='infinity'||source==='card'&&this.bossPower==='ETERNITY')&&this.hand.length>slot){
        this.discounts[slot]=cards[id].cost;
      }else if(source==='card'&&cards[id].timeStop&&this.hand.length>slot){
        this.discounts[slot]=Math.max(0,cards[id].cost-cards[id].tune.stopCost);
      }
    }
    // Resolve a batch after all its draws so even the first confusion has a target.
    for(const id of effects)ailments.drawEffect(this,id);
  }
  begin(){
    this.wheelPending=0;
    this.turn++;this.cutsNow=this.frostNow=0;
    if(this.key==='eye')this.gainedYang=false;
    if(this.turn===1||this.personalWound==null)this.personalWound=0;
    for(const k of this.activePowers)if((cards[k].base||k)==='blood_血界開放')this.personalWound+=3;
    if(this.personalWound>=this.hp){this.hp=0;this.check();return}
    // Snapshot only at turn start, including on a restored battle's next turn.
    const power=this.activePowers.find(k=>cards[k].bossPower);
    this.bossPower=power?(cards[power].base||power):null;
    this.berserkUsed=false;
    this.eyeFlashUsed=false;
    this.extraIce=this.replayed=this.accelerated=this.lanced=this.wounded=this.autoCounter=this.firstStrike=false;
    this.created=this.shatterGains=this.cutDraws=0;
    this.lossStart=this.selfLoss;
    if(this.alcor){
      alcorKit.begin(this);
      alcorKit.deliver(this);
    }
    // Co-op players begin separately but share the same enemy objects.
    for(const e of this.enemies){
      const moves=enemyRules.encounters[e.stage??this.stage].moves;
      const gain=moves[(this.turn-1)%moves.length][2]?.startStrength;
      if(gain&&e.hp&&e.strengthTurn!==this.turn){
        e.str+=gain;
        e.strengthTurn=this.turn;
      }
    }
    if(this.duet)this.duet.used={};
    this.played=0;this.attacksPlayed=0;this.firstSkill=true;
    this.stats.turns++;
    this.energy=Math.max(0,3-this.debt)+Number(this.owns("reactor"));
    if(this.itome==='optimize')this.energy++;
    if(this.itome==='nerve')this.nerveReady=true;
    if(this.owns('crown')&&this.foe.kind==='boss')this.energy++;
    if(this.owns('jet')&&this.turn>=4)this.energy++;
    const kept=this.owns('vault')?Math.min(10,this.block):0;
    this.block=this.fullCarry?this.block:Math.max(kept,this.carry||this.owns('wallCore')?Math.floor(this.block/2):0);
    if(this.turn===2){
      if(this.owns('capacitor'))this.energy+=2;
      if(this.owns('screen'))this.gainBlock(15);
    }
    if(this.turn===3){
      if(this.owns('generator'))this.energy+=3;
      if(this.owns('fortress'))this.gainBlock(20);
    }
    if(this.turn%4===0&&this.owns('hourglass'))this.energy+=2;
    if(this.itome==='bone')this.gainBlock(10);
    if(this.owns('aegis'))this.gainBlock(5);
    this.fullCarry=false;
    if(this.volleyBase>1)this.pulse('chain_万象反転');
    this.thorn=0;
    this.carry=this.free=this.repeat=this.openEye=false;
    this.volley=this.awake==='chain2'?Math.max(this.volley,this.volleyBase):this.volleyBase;this.dance=0;
    this.discounts=[];this.history=[];this.jumped=[];this.acceleratedKeys=[];
    const keptParts=this.duet&&this.handKeys.filter(k=>this.retained.includes(k)).map(k=>this.duet.parts[k]);
    this.handKeys=this.hand.map(()=>-(++this.cardSerial));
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
    this.grow();
    const opening=this.turn===1;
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
      if(this.owns('mirror')){this.gainStance('yin',1);this.gainStance('yang',1)}
      if(this.owns('globe'))this.give('shard');
    }
    if(this.owns('key')&&this.hp*2<=this.max)this.gainBlock(3);
    if(this.owns('signal')&&this.turn%3===0)this.energy++;
    const extraDraw=(this.itome==='parallel'?2:0)+Number(this.owns('kuze_erase'))+(opening&&this.owns('kuze_copy')?2:0)+(this.turn===3&&this.owns('scope')?3:0);
    if(this.infiniteStarts)this.take(this.infiniteStarts,'infinity');
    this.take(Math.max(0,5+extraDraw-this.drawDebt+(this.turn===2&&this.owns('ticket')?2:0)+Number(this.owns('oracle'))+
      (this.owns('criticalCore')&&this.hp*2<=this.max?2:0)+(opening&&this.owns('lensCore')?3:0)+(opening&&this.owns('phone')?2:0)));
    this.drawDebt=this.debt=0;
    ailments.begin(this);
    if(this.key==='chain')this.give('rock');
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
      const storms=this.activePowers.filter(k=>(cards[k].base||k)==='blizzard');
      for(let i=0;i<this.blizzard;i++){
        const effect=cards[storms[i]||'blizzard'].tune;
        if(effect.berg!=null)this.generate('berg',effect.berg);
        else this.generate('spear',effect.spear);
      }
      this.check();
    }
    if(this.wheelPending&&this.phase==='battle'&&this.hp){
      this.pulse('shared_運命の輪');
      this.take(this.wheelPending,'card');
      this.wheelPending=Math.min(this.wheelPending,this.hand.length);
    }
  }
  wheelDiscard(indices){
    if(this.phase!=='battle'||!this.hp||!this.wheelPending||!Array.isArray(indices)||
       indices.length!==this.wheelPending||new Set(indices).size!==indices.length||
       !indices.every(i=>Number.isInteger(i)&&i>=0&&i<this.hand.length))return false;
    this.events=[];this.breakdown=[];
    const start=this.gone.length;
    this.applyChoice({kind:'scrap',source:'hand'},indices,Infinity);
    this.wheelPending=0;
    if(this.alcor){
      alcorKit.exhausted(this,start);
      alcorKit.deliver(this);
    }
    ailments.sync(this);
    this.check();
    return true;
  }
  blockGain(n,card=true){
    if(card&&n>0)n+=this.dexterity||0;
    return n;
  }
  gainBlock(n,card=!!this.resolvingCard){
    const gain=this.blockGain(n,card);
    this.block+=gain;
    if(gain>0)this.events.push([-1,'block','sfx']);
  }
  defensePower(name,base,plus){
    return this.activePowers.reduce((sum,k)=>sum+(k==='def_'+name?base:k==='def_'+name+'+'?plus:0),0)
  }
  useDefense(c){
    const u=Number(!!c.base)
    switch(c.base||c.id){
      case 'def_緊急遮蔽':this.gainBlock(6+3*u);this.discard.push('dizzy');break
      case 'def_廃材障壁':this.gainBlock(9+4*u);break
      case 'def_拘束転用':this.gainBlock(4+3*u+this.enemies.reduce((n,x)=>n+(x.hp?x.bind:0),0));break
      case 'def_鎖槍結界':this.gainBlock(6+3*u+this.volley);break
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
    while(this.phase==='battle'&&this.draw.at(-1)?.startsWith('def_静止する時間')){
      const k=this.draw.pop(),i=this.hand.length
      this.prepared.pop();this.hand.push(k);this.handKeys[i]=++this.cardSerial;this.discounts[i]=1
      if(!this.play(i)){
        this.draw.push(this.hand.pop());this.handKeys.pop();this.discounts.length=i;break;
      }
    }
  }
  addFrost(e,n){
    if(n>0&&e.hp&&this.frostNow<4){const b=this.defensePower('氷河装甲',3,4);if(b){this.frostNow++;this.gainBlock(b)}}
    const before=e.frost;
    e.frost=Math.min(combatRules.frostLimit,before+n);
    if(e.frost>before)this.events.push([e.i,'freeze','sfx']);
  }
  incomingDamage(n){
    return damageTaken(n,this.frail);
  }
  intent(e){
    const plan=enemyRules.forecast(this,e);
    plan.attack=this.incomingDamage(plan.attack);
    const effect=ailments.predict(this,e,plan);
    if(effect)plan.ailment=effect;
    return plan;
  }
  nextAttackMultiplier(){
    return (this.nerveReady?2:1)*(this.firstAttack&&this.owns('meteor')?2:1)*
      (this.attackClock===9&&this.owns('decade')?2:1);
  }
  attackBase(n,includesStrength=false){
    if(!(n>0))return n;
    if(!includesStrength&&this.owns('gauntlet'))n++;
    if(!includesStrength&&this.amane==='training')n+=2;
    if(this.itome==='muscle')n+=4;
    return n;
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
    return this.itome==='vision'?Math.floor(n*1.25):n;
  }
  displayedAttack(n){
    return this.damageDealt(this.attackPower(n));
  }
  effectPower(e,n,kind='effect'){
    n=this.damageDealt(n);
    if(kind!=='effect'){
      if(this.down)n=enemyRules.reduced(n);
      const frost=this.direct?.[e.i]??(kind==='finisher'&&this.coop&&e.frost?frostMultiplier(e.frost):1);
      if(frost!==1)n=Math.floor(n*frost);
    }
    const damage=damageTaken(n,e.weak);
    return e.spectral?Math.min(1,damage):damage;
  }
  hurt(e,n,pierce=false,kind='attack',includesStrength=false){
    const regular=kind==='attack';
    if(!e.hp) return;
    if(this.resolvingAttack&&n>0){
      if(this.cardMultiplier==null)this.beginAttack();
      n=this.attackPower(n,includesStrength);
    }
    if(kind!=='effect'&&this.direct&&this.key!=='ice'&&e.frost){
      if(!this.direct[e.i]){
        this.direct[e.i]=frostMultiplier(e.frost);
        if(e.frost>=combatRules.frostLimit)this.events.push([e.i,'shatter','sfx']);
        e.frost=remainingFrost(e.frost);
      }
    }
    n=this.effectPower(e,n,kind);
    const spec=enemyRules.encounters[e.stage??this.stage];
    if(regular&&spec.sector===2){
      if(spec.local===1&&this.tide===0)n=Math.ceil(n*1.5);
      if(spec.local===12&&this.tide===1)n=Math.ceil(n/2);
      if(spec.local===2&&this.tide===2&&this.cardResolving&&n>0){
        const loss=Math.max(0,2-this.block);
        this.block=Math.max(0,this.block-2);
        this.lose(loss);
        if(loss&&!this.shocked){
          this.shocked=true;this.shockTurn=this.turn;
          this.events.push([-1,'次ターン脱力','down']);
        }
        this.events.push([-1,loss?'−'+loss:'ブロック',loss?'hit':'shield']);
      }
    }
    if(regular&&!pierce&&!e.device&&spec.sector===3&&
        (spec.local!==9||this.turn%2===0)&&this.enemies.some(x=>x.hp&&x.device==='防壁'&&(x.owner??0)===e.i))n=Math.ceil(n*.65);
    const shield=pierce?0:Math.min(n,e.block);
    e.block-=shield;
    const damage=Math.min(e.hp,n-shield);
    e.taken+=damage;
    e.largest=Math.max(e.largest,damage);
    this.stats.damage+=damage;
    this.breakdown.push({target:e.name,attack:n,shield,pierce,damage,overkill:n-shield-damage});
    e.hp-=damage;
    this.events.push([e.i,'−'+damage,'hit',damage]);
    if(damage&&this.key==='blood'&&e.hp&&!this.roaring&&this.activePowers.some(k=>(cards[k].base||k)==='roar')){
      this.roaring=true;this.addWound(e,damage);this.roaring=false
    }
    this.checkWound(e);
  }
  checkWound(e){
    if(!e.spectral&&e.hp&&e.hp*(e.execution?.75:1)<=e.wound){
      e.hp=0;
      this.events.push([e.i,'傷で撃破','woundKill']);
    }
    if(!e.hp&&!e.device&&e.stage!=null&&this.foe.sector===3){
      for(const d of this.enemies)if(d.owner===e.i)d.hp=0;
    }
  }
  addWound(e,n){
    if(!e.hp)return;
    if(this.awake==='blood2'&&n>0){
      n*=2;e.execution=true;
      e.wound+=n;
      if(!this.wounded){this.wounded=true;this.hurt(e,e.wound,false,'effect')}
    }else e.wound+=n;
    this.checkWound(e);
  }
  bindTicks(team){return 1+team.reduce((sum,p)=>sum+(p.hp?p.echo:0),0)}
  bindDamage(e,team=[this]){
    return Math.min(e.hp,this.effectPower(e,this.bindBase(e,team))*this.bindTicks(team));
  }
  bindBase(e,team){
    if(!e.bind||!team.some(p=>p.hp))return 0;
    return Math.min(e.hp,e.bind+team.reduce((sum,p)=>sum+(p.hp?(p.awake==='chain1'?Math.floor(e.bind/2):0):0),0));
  }
  debuff(e,kind,turns){
    if(!e.hp)return;
    e[kind]+=turns;
  }
  chain(e,n){
    if(!e.hp)return;
    if(this.awake==='chain1'&&n>0){n+=2;this.gainBlock(3)}
    e.bind+=n;
    this.stats.chains=Math.max(e.bind,this.stats.chains);
    this.events.push([e.i,'拘束 '+e.bind,'chain']);
  }
  aim(index){
    if(this.phase==='battle' && this.enemies[index]?.hp)this.target=index;
  }
  objectAttack(id){return cards[id].atk+this.power+(this.awake==='chain0'?5:0)}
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
    if(this.key!=='blood'||this.beast||!this.hp)return;
    this.beast=true;
    this.eyeFlash();
    this.events.push([-1,'howl','sfx']);
  }
  lose(n,self=false){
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
    if(!this.hp&&loss&&this.supply==='revive'&&!this.revived){
      this.revived=true;
      this.hp=this.owns('kuze_revive')?this.max:Math.ceil(this.max*.4);
      if(this.owns('kuze_revive'))this.block+=30;
      this.events.push([-1,'緊急蘇生 ＋'+this.hp,'shield']);
    }
    if(loss&&this.hp*2<=this.max)this.transform();
    if(self&&loss&&this.selfLoss===this.lossStart){const b=this.defensePower('血肉再生',7,10);if(b)this.gainBlock(b)}if(self)this.selfLoss+=loss;else this.received+=loss;
    if(this.key==='blood')this.gainBlood(loss*(self&&this.awake==='blood0'?2:1));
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
  get volleyLimit(){return this.awake==='chain2'?8:5}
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
        this.events.push([x.i,wave,'lanceFX',(c.base||c.id)==='beam']);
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
        if(this.key==='blood')this.bloodHit(c.base||c.id,x,n);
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
        case 'shuffleDraw':
          // The card being played enters discard only after its effects resolve.
          this.draw=this.randomOrder([...this.draw,...this.hand,...this.discard]);
          this.hand=[];this.discard=[];this.prepared=[];
          this.handKeys=[];this.discounts=[];this.sealedKey=null;
          this.retained=[];this.fixedKeys=[];this.acceleratedKeys=[];this.jumped=[];
          this.take(n,'card');
          break;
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
        case 'launch':{
          this.eyeFlash();
          // Generate directly into the volley so a full hand cannot discard either object.
          const objects=[...this.hand.filter(id=>cards[id].atk),"cargo","road",...(c.base?["auto"]:[])];
          const keep=(_,i)=>!cards[this.hand[i]].atk;
          this.handKeys=this.handKeys.slice(0,this.hand.length).filter(keep);
          this.discounts=this.hand.map((_,i)=>this.discounts[i]||0).filter(keep);
          this.hand=this.hand.filter(keep);
          for(const id of objects){
            const target=e.hp?e:this.enemies.find(x=>x.hp);
            if(target)this.throwObject(id,target);
            this.exhaust(id);
          }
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
        case 'str':this.strength+=n;break;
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
          if(op==='eclipse'&&this.awake==='eye1')this.yin=this.yang=5;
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
    const impact=x=>this.hurt(x,n+(x.bind?this.boundBonus:0));
    if(id==='wire')this.enemies.forEach(impact);
    else impact(e);
    if(id==='road')this.chain(e,cards.road.tune.bind);
    if(this.awake==='chain0'&&this.created<2){
      this.created++;
      const slot=this.hand.length;
      this.give(this.randomOrder(['rock','wire','cargo','road','auto'])[0]);
      if(this.hand.length>slot)this.discounts[slot]=cards[this.hand[slot]].cost;
    }
    if(id==='auto')this.generate('rock',cards.auto.tune.rock);
    this.dominion();
  }
  bossOffers(){
    const offers=this.pickCards(['rare','rare','rare']);
    if(!this.legacyBossReplay&&this.randomOrder.random()<.10){
      const slot=Math.floor(this.randomOrder.random()*offers.length);
      offers[slot]=this.offerCard(bossPowers[this.key][0]);
    }
    return offers;
  }
  rewards(){
    const third=this.elite||this.randomOrder.random()<.2?'rare':this.randomOrder.random()<.65?'common':'uncommon';
    return this.randomOrder(this.pickCards(['common','uncommon',third]));
  }
  offerCard(id){
    const c=cards[id];
    const seal={'攻撃':'bladeSeal','スキル':'shieldSeal','パワー':'boltSeal'}[c.type];
    return c.upgrade&&seal&&this.owns(seal)?c.upgrade:id;
  }
  pickCards(tiers){
    const offers=[];
    for(const tier of tiers){
      const pool=tier==='sharedRare'?sharedTiers.rare:
        tier==='sharedUncommon'?sharedTiers.uncommon:this.hero.tiers[tier];
      const ids=pool.filter(id=>!offers.includes(id));
      const fresh=ids.filter(id=>!this.deck.includes(id)&&!this.deck.includes(cards[id].upgrade));
      // Occasionally offer a second copy, never duplicate a choice in one offer.
      const owned=ids.filter(id=>!fresh.includes(id));
      const repeat=owned.length&&this.randomOrder.random()<.18;
      offers.push(this.randomOrder(repeat?owned:fresh.length?fresh:ids)[0]);
    }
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
      if(x.frost>=combatRules.frostLimit){
        x.frost=this.awake==='ice1'?Math.floor(combatRules.frostLimit/2):0;
        if(this.awake==='ice1'&&this.shatterGains<2){this.shatterGains++;this.energy++}
        this.stats.shatters++;
        this.eyeFlash();
        this.events.push([x.i,'砕氷 ×'+this.frostFactor(combatRules.frostLimit),'ice']);
      }else x.frost=remainingFrost(x.frost);
      // Time Leap replays attacks as a skill, without spending first-attack effects.
      const power=this.resolvingAttack?damage:this.attackBase(damage);
      for(let i=0;i<hits&&x.hp;i++)this.hurt(x,power);
    };
    const attack=(key,bonus=false)=>{
      const target=e.hp?e:this.enemies.find(y=>y.hp);
      if(!target)return;
      if(bonus&&(cards[key].base||key)==='ice_終末時計'){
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
        switch(cards[key].base||key){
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
      if(ready)this.reserve.push('deathPoint');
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
    if(this.reserve.includes('eclipse'))return;
    const next=this.yin>=combatRules.stanceLimit?(this.yang>=combatRules.stanceLimit?'eclipse':'moonGuard'):this.yang>=combatRules.stanceLimit?'sunStrike':null;
    if(next===(this.reserve.find(id=>id!=='deathPoint')||null))return;
    this.reserve=this.reserve.filter(id=>id==='deathPoint');
    if(next)this.reserve.unshift(next);
    if(next==='eclipse')this.yin=this.yang=0;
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
  cardChoice(i){
    const card=this.handCard(i);
    const kind=card?.pick;
    if(!kind)return null;
    if(kind==='forecast'){
      const slots=this.draw.slice(-5).map((_,j)=>this.draw.length-1-j);
      return {kind,source:'draw',slots,min:slots.length,max:slots.length};
    }
    if(kind==='rewind'){
      const slots=this.discard.map((_,j)=>j);
      return {kind,source:'discard',slots,min:card.base?0:Math.min(1,slots.length),max:card.base?2:1};
    }
    if(kind==='dash'||kind==='drawExhaust'||kind==='transfer'){
      const sim=Object.assign(Object.create(Run.prototype),this,{randomOrder:seededOrder({...this.rng})});
      for(const k of ['hand','handKeys','draw','discard','prepared','discounts','acceleratedKeys','events','reserve'])sim[k]=this[k].slice();
      const drawCount=kind==='transfer'?card.tune.draw:kind==='dash'?2:1;
      sim.hand.splice(i,1);sim.handKeys.splice(i,1);sim.discounts.splice(i,1);
      sim.take(drawCount,'card');
      if(kind==='transfer'){
        const slots=sim.hand.map((_,j)=>j).filter(j=>!this.fixedKeys.includes(sim.handKeys[j]));
        return {kind,source:'hand',slots,min:card.base?0:Math.min(slots.length,1),max:card.base?2:1,faces:sim.hand};
      }
      const slots=sim.hand.map((_,j)=>j);
      return {source:'hand',kind,slots,min:slots.length?1:0,max:1,faces:sim.hand,drawCount};
    }
    if(kind==='ignite'){
      const refs=[],faces=[];
      for(const pile of ['draw','discard','gone']){
        this[pile].forEach((id,slot)=>{
          if(!cards[id].fused)return;
          refs.push({pile,slot});faces.push(id);
        });
      }
      const slots=faces.map((_,j)=>j).sort((a,b)=>faces[a].localeCompare(faces[b]));
      return {kind,source:'draw',discount:card.base?2:1,refs,faces,slots,min:1,max:1};
    }
    const copies=this.alcor?.doubles>0&&(card.fire||card.pair&&this.bossPower==='APOCALYPSE')?1+(this.alcor.reps?.[0]||1):1;
    if(kind==='topdeck')return {kind,source:'discard',slots:this.discard.map((_,j)=>j),min:0,max:(card.base||card.id)==='ice_絶対零時'?card.tune.draw:copies};
    const source=kind==='search'?'draw':kind==='recoverAttack'?'discard':'hand';
    const slots=this[source].map((_,j)=>j).filter(j=>{
      if(source==='hand')return j!==i;
      if(source==='discard')return cards[this.discard[j]].type==='攻撃';
      return true;
    });
    if(source==='draw')slots.sort((a,b)=>this.draw[a].localeCompare(this.draw[b]));
    if(kind==='bury'||kind==='exchange'||kind==='reverse')return {kind,source,slots,min:kind==='reverse'?Math.min(copies,slots.length):0,
      max:kind==='bury'?slots.length:kind==='reverse'?copies:copies*(cards[this.hand[i]].base?3:2)};
    const max=kind==='cycle'?2:kind==='purgeHand'?3:1;
    return {kind,source,slots,max,min:max===1?1:0};
  }
  applyChoice(choice,indices,played){
    const {kind}=choice;
    let {source}=choice;
    if(kind==='dash'||kind==='drawExhaust'){
      this.take(choice.drawCount,'card');
      played=Infinity;
    }
    if(source!=='hand'){
      let slot=indices[0];
      if(kind==='forecast'){
        const ordered=indices.map(j=>this.draw[j]).reverse();
        this.draw.splice(this.draw.length-ordered.length,ordered.length,...ordered);
        this.prepared=this.draw.slice(-Math.max(ordered.length,this.prepared.length));
        return;
      }
      if(kind==='topdeck'||kind==='rewind'){
        const chosen=indices.map(j=>this.discard[j]);
        for(const j of indices.slice().sort((a,b)=>b-a))this.discard.splice(j,1);
        this.draw.push(...chosen);this.prepared.push(...chosen);
        return;
      }
      if(kind==='ignite')({pile:source,slot}=choice.refs[slot]);
      if(source==='draw'){
        const offset=slot-(this.draw.length-this.prepared.length);
        if(offset>=0)this.prepared.splice(offset,1);
      }
      const [id]=this[source].splice(slot,1);
      this.give(id);
      if(cards[id].keep&&cards[id].ailment)ailments.drawEffect(this,id);
      if(kind==='ignite')this.discounts[this.hand.length-1]=choice.discount;
      if(kind==='search')this.discounts[this.hand.length-1]=cards[id].cost;
      return;
    }
    for(const index of indices.filter(j=>j>=0).sort((a,b)=>b-a)){
      const slot=index>played?index-1:index;
      if(kind==='retain'){
        (this.retained??=[]).push(this.handKeys[slot]);
      }else{
        const [id]=this.hand.splice(slot,1);
        this.handKeys.splice(slot,1);this.discounts.splice(slot,1);
        if(['dash','cycle','reverse','exchange'].includes(kind))this.discard.push(id);
        else this.exhaust(id);
      }
    }
    if(!['retain','bury','dash','drawExhaust','fuel','scrap'].includes(kind))this.take(indices.length,'card');
  }
  cost(i,held=false){
    const id=(held?this.reserve:this.hand)[i];
    if(this.itome==='gravity'&&!this.played)return 0;
    if(this.awake==='alcor2'&&cards[id].fused)return 0;
    const lance=this.awake==='chain2'&&!this.lanced&&(cards[id].tune?.lancePower||cards[id].tune?.lanceAll);
    const off=this.alcor&&cards[id].pair?this.alcor[cards[id].fire?'fireOff':'bladeOff']:0;
    return this.free?0:Math.max(0,cards[id].cost-off-Number(!!lance)-(held?0:this.discounts[i]||0));
  }
  canPlay(i,held=false){
    if(this.wheelPending)return false;
    const c=cards[(held?this.reserve:this.hand)[i]];
    if(!c||c.unusable||(!held&&ailments.sealed(this,i)))return false;
    const short=this.cost(i,held)-this.energy;
    if(short>0&&(this.bossPower!=='BERSERK'||this.berserkUsed||this.hp<=short*3))return false;
    if(c.owner==='alcor'&&(!this.alcor||held||c.id===alcorKit.ash||
      c.n===25&&this.alcor.fire))return false;
    if(c.owner==='kanade'){
      if(!this.duet||held!==!!c.ultimate||c.ultimate&&this.duet.res!==this.resonanceLimit)return false;
      if([21,26].includes(c.n)&&!this.discard.some(k=>cards[k].actor===1-c.actor))return false;
    }
    const id=c.base||c.id;
    for(const [op,n] of c.actions||[]){
      if((['needYin','spendYin'].includes(op)&&this.yin<n)||(['needYang','spendYang'].includes(op)&&this.yang<n))return false;
      if(op==='pay'&&this.blood<n)return false;
    }
    if(c.pick||(!held&&this.handCard(i)?.pick)){
      if(held)return false;
      const choice=this.cardChoice(i);
      return choice.slots.length>=choice.min;
    }
    if(c.ultimate&&!held)return false;
    if(id==='deathPoint')return this.key==='eye'&&this.enemies.some(x=>this.pointDamage(x));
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
    if(card?.acceleratedPick&&this.isAccelerated(i))return {...card,pick:card.acceleratedPick};
    if(this.bossPower==='APOCALYPSE'&&card?.pair&&!card.pick&&cards[card.pair].pick)
      return {...card,pick:cards[card.pair].pick};
    return card?.actor===2&&this.duet?duetKit.perform(card,this.duet.parts[this.handKeys[i]]):card;
  }
  heldCard(i){
    const id=this.reserve[i];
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
  selectPerformer(i,actor){
    if(this.phase!=='battle'||!this.duet||!Number.isInteger(i)||!Number.isInteger(this.handKeys[i])||
       cards[this.hand[i]]?.actor!==2||![0,1].includes(actor)||!this.canPlay(i))return false;
    this.duet.parts[this.handKeys[i]]=actor;
    return true;
  }
  duetOptions(i,held=false){
    const c=cards[(held?this.reserve:this.hand)[i]];
    if(c?.owner!=='kanade'||!this.canPlay(i,held))return [];
    return (c.actor===2||held?[0,1]:[undefined]).flatMap(actor=>{
      const q=held?null:duetKit.choices(this,i,actor);
      const options=q?.slots.map(slot=>({actor,slot}))||[];
      if(!options.length||q.optional)options.push(actor===undefined?undefined:{actor});
      return options;
    });
  }
  targetMode(id){
    const mode=cards[id].targetMode;
    if(mode==='history')return this.history.slice(-cards[id].tune.replays).some(k=>cards[k].targetMode==='single')?'single':'area';
    return mode;
  }
  // Preview only the card, never journal actions, settle rewards or advance the live RNG.
  previewPlay(index,target,held=false,material){
    const card=cards[(held?this.reserve:this.hand)?.[index]];
    if(this.phase!=='battle'||!this.enemies[target]?.hp||!card||
       (card.base||card.id)==='merge'||!this.canPlay(index,held))return null;
    const {hero,foe,randomOrder,record,check,...battle}=this;
    const sim=Object.assign(Object.create(Run.prototype),structuredClone(battle),{hero,foe,target});
    sim.randomOrder=seededOrder(sim.rng);
    sim.check=()=>sim.syncSight();
    if(!held&&material===undefined&&card.acceleratedPick&&sim.isAccelerated(index)){
      const choice=sim.cardChoice(index);
      material=choice.slots.slice(0,choice.min);
    }
    return sim.play(index,material,held)?sim:null;
  }
  previewDamage(index,target,held=false,allies=[],sim=this.previewPlay(index,target,held)){
    if(!sim)return [];
    const team=[sim,...allies];
    const results=[];
    for(const e of sim.enemies){
      const old=this.enemies[e.i];
      if(!old.hp)continue;
      const hits=sim.events.filter(ev=>ev[0]===e.i&&ev[2]==='hit').length;
      const block=old.block-e.block;
      const changed=['bind','wound','frost','weak','down'].some(k=>old[k]!==e[k]);
      if(!hits&&!block&&!changed)continue;
      const after=sim.bindDamage(e,team);
      if(!hits&&!block&&!after&&old.wound===e.wound)continue;
      results.push({i:e.i,damage:old.hp-e.hp,hp:e.hp,max:e.max,block,hits,after,wound:e.wound});
    }
    return results;
  }
  play(i,material,held=false){
    const pile=held?this.reserve:this.hand;
    const cardId=pile[i],e=this.enemies[this.target];
    let c=cards[cardId];
    if(this.phase!=='battle'||!this.canPlay(i,held))return false;
    const id=c.origin||c.base||cardId;
    if(id==='deathPoint'&&!this.pointDamage(e))return false;
    const v=c.tune;
    const accelerated=!held&&this.isAccelerated(i);
    const choice=held?null:this.cardChoice(i);
    if(choice){
      if(material===undefined&&!choice.slots.length)material=[];
      if(!Array.isArray(material)||material.length<choice.min||material.length>choice.max||
         new Set(material).size!==material.length||!material.every(j=>choice.slots.includes(j)))return false;
    }
    const item=c.needsObject?this.hand[material]:undefined;
    if(c.needsObject&&(!Number.isInteger(material)||!cards[item]?.atk))return false;
    if(c.returnFrom){
      if(held||!Number.isInteger(material)||!this[c.returnFrom][material]||
        (c.returnFrom==='hand'&&material===i)||
        (c.returnFrom==='reserve'&&!cards[this.reserve[material]]?.ice))return false;
    }else if(c.owner==='kanade'&&!c.bossPower){
      if(held&&c.ultimate&&material===undefined&&this.duet.form!=null)
        material={actor:this.duet.form};
      if(c.actor===2&&material===undefined&&this.duet.parts[this.handKeys[i]]!=null)
        material={actor:this.duet.parts[this.handKeys[i]]};
      if(!duetKit.valid(this,c,i,material,held))return false;
      if(c.actor===2)c=duetKit.perform(c,material.actor);
      if(c.ultimate)c=this.finaleCard(material.actor);
    }else if(!choice&&!c.needsObject&&material!==undefined)return false;
    this.events=[];
    this.breakdown=[];
    this.resolvingCard=true;
    this.resolvingAttack=c.type==='攻撃'||!!c.atk||!!c.ice||!!c.ultimate;
    if(this.foe.sector===2)this.cardResolving=true;
    if(this.coop)this.direct={};
    const cost=this.cost(i,held);
    if(cost>this.energy){
      const payment=(cost-this.energy)*3;
      this.energy=0;
      this.berserkUsed=true;
      this.lose(payment,true);
      this.pulse('BERSERK');
    }else this.energy-=cost;
    this.free=false;
    this.playKey=held?null:this.handKeys[i];pile.splice(i,1);
    if(!held&&this.duet)delete this.duet.parts[this.handKeys[i]];
    if(!held){this.discounts.splice(i,1);this.handKeys.splice(i,1)}
    if(c.returnFrom){
      const hand=c.returnFrom==='hand',slot=hand&&material>i?material-1:material;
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
    const before=this.block;
    let goneStart=this.gone.length;
    if(choice&&choice.kind!=='transfer')this.applyChoice(choice,material,i);
    if(accelerated&&id==='ice_氷刻の盾')this.fullCarry=true;
    if(accelerated&&id==='ice_無限の刹那')this.infiniteStarts++;
    if(choice?.kind==='ignite')goneStart=this.gone.length;
    if(id==='shared_熔炉の盾'&&material.length){
      for(const slot of material)this.gainBlock(c.base?10:7);
      this.energy+=material.length;
    }
    if(id==='shared_絶対防衛')this.fullCarry=true;
    const all=n=>this.enemies.forEach(x=>this.hurt(x,n));
    const rocks=n=>{while(n--)this.give('rock')};
    if(id==='chain_雷轟列車')this.events.push([e.i,'train','throw']);
    if(id==='chain_瓦礫の雨')this.events.push([e.i,'rain','throw']);
    if(this.key==='eye'){this.cutTargets=new Set();this.anyCut=id==='flash'}
    if(wounds){this.lose(wounds);this.events.push([-1,'−'+wounds,'hit'])}
    if(c.bossPower){ /* Registered below with the other active powers. */ }
    else if(c.ailment)this.events.push([-1,c.name+'解除','ailment']);
    else if(c.owner==='alcor')alcorKit.play(this,c,e,material);
    else if(c.def)this.useDefense(c);else if(c.owner==='kanade')duetKit.play(this,c,e,material);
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
      case 'pole':this.generate('wire',v.wire);break;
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
      case 'wall':this.gainBlock(v.block);this.chain(e,v.bind);break;
      case 'focus':this.take(v.draw);break;
      case 'unlock':this.energy+=v.energy;this.lose(v.self,true);break;
    }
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
    const attacked=this.cardMultiplier!=null;
    delete this.resolvingAttack;delete this.cardMultiplier;delete this.resolvingCard;
    delete this.direct;
    this.played++;
    if(attacked){
      this.attacksPlayed=(this.attacksPlayed||0)+1;
      if(this.amane==='flash'&&this.attacksPlayed===1){
        for(const enemy of this.enemies)this.hurt(enemy,8,false,'effect');
      }
    }
    for(const key of this.activePowers){
      const {base,tune}=cards[key];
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
    delete this.cardResolving;
    if(this.played===3&&this.owns('phones'))this.gainBlock(4);
    if(this.played===4&&this.owns('punch'))this.take(1);
    if(this.block>before)this.events.push([-1,'+'+(this.block-before),'shield']);
    if(c.type==='パワー'){
      // The activation cost only advances previously active copies.
      if(id==='rage'){
        this.rageCounters.push(this.rageCounter(cardId));
        this.events.push([-1,'筋力＋'+v.str,'strength']);
      }
      this.activePowers.push(cardId);
      this.events.push([-1,id,'activate',i]);
    }else if(!c.ultimate){
      const used=this.alcor?alcorKit.form(this,cardId):cardId;
      if(c.exile)this.exhaust(used);
      else this.discard.push(used);
    }
    if(this.alcor){
      alcorKit.exhausted(this,goneStart);
      alcorKit.deliver(this);
    }
    ailments.sync(this);
    this.check();
    if(this.enemies.some(x=>x.hp))this.sealEclipse();
    return true;
  }
  exhaust(id){
    this.gone.push(id);
    const shield=this.activePowers.reduce((sum,key)=>sum+(cards[key].tune.exhaustShield||0),0);
    if(shield){
      this.gainBlock(shield,false);
      this.pulse('shared_再生装甲');
    }
  }
  pulse(...ids){
    for(const id of ids)if(this.activePowers.some(k=>(cards[k].base||k)===id)&&!this.events.some(ev=>ev[2]==='pulse'&&ev[1]===id))
      this.events.push([-1,id,'pulse']);
  }
  takeHit(e,attack,hits){
        const before=this.hp;
        const blocked=Math.min(this.block,attack);
        this.block-=blocked;
        const damage=this.lose(attack-blocked);
        this.breakdown.push({target:this.hero.name,attack,shield:blocked,damage,overkill:Math.max(0,attack-blocked-before)});
        this.events.push([-1,blocked===attack?'ブロック':'−'+damage,blocked===attack?'shield':'hit']);
        if(this.owns('vine'))this.hurt(e,3,false,'effect');
        if(this.thorn){
          this.events.push([e.i,'thorns','bloodFX']);
          this.hurt(e,this.thorn);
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
  }
  end(team=[this]){
    if(team.some(p=>p.hp&&p.wheelPending))return false;
    if(this.phase!=='battle')return;
    for(const p of team){
      p.events=[];p.breakdown=[];
      if(p.hp&&p.phase==='battle'){
        p.endDefense();
        if(p.phase!=='battle')return;
      }
      ailments.sync(p);
      if(!p.block&&p.hp&&p.owns('scale'))p.gainBlock(8);
      if(p.owns('battery'))p.debt-=p.energy;
      else if(p.awake==='ice2')p.debt-=Math.min(2,p.energy);
      if(p.awake==='blood0'&&p.hp){
        const heal=Math.min(10,p.max-p.hp,Math.floor((p.selfLoss-p.lossStart)/2));
        if(heal){p.hp+=heal;p.stats.healing+=heal;p.events.push([-1,'＋'+heal,'shield'])}
      }
      if(p.itome==='repair'&&p.hp>0){
        const heal=Math.min(3,p.max-p.hp);
        if(heal){p.hp+=heal;p.stats.healing+=heal;p.events.push([-1,'＋'+heal,'shield'])}
      }
      ailments.end(p);
      p.down=Math.max(0,(p.down??0)-1)+Number(p.shockTurn===p.turn);
      const locked=p.hand.findIndex((_,i)=>ailments.sealed(p,i));
      if(p.key==='eye'&&!p.legacyBossReplay){
        if(p.reserve.includes('moonGuard'))p.yin=0;
        if(p.reserve.includes('sunStrike'))p.yang=0;
        p.reserve=p.reserve.filter(id=>id==='deathPoint');
      }
      const fixed=j=>p.fixedKeys?.includes(p.handKeys[j]);
      const keepCard=(id,j)=>fixed(j)||!cards[id].ethereal&&(cards[id].keep||p.retained?.includes(p.handKeys[j]));
      p.lockedSlot=locked>=0&&keepCard(p.hand[locked],locked)?p.hand.slice(0,locked).filter(keepCard).length:-1;
      const keep=[];
      p.fixedSlots=[];
      p.hand.forEach((id,j)=>{
        if(fixed(j))p.fixedSlots.push(keep.length);
        if(keepCard(id,j))keep.push(id);
        else if(cards[id].ethereal)p.exhaust(id);
        else p.discard.push(id);
      });
      p.hand=keep;
    }
    if(!team.some(p=>p.hp)){
      if(!this.coop)this.check();
      return;
    }
    // Freeze the displayed intents before block expiry and counterattacks.
    // Weakness is personal. Snapshot each player's forecast before expiring it
    // so that newly inflicted weakness only affects the next round.
    const forecasts=team.map(p=>this.enemies.map(e=>p.intent(e)));
    const plans=forecasts[team.indexOf(this)];
    for(const p of team)p.frail=Math.max(0,(p.frail||0)-1);
    for(const e of this.enemies){
      if(!e.hp)continue;
      if(e.device&&!this.enemies[e.owner??0].hp)continue;
      const stage=e.stage??this.stage;
      const {value,hits,drain,delay,tax,heal,guard,strength,index}=plans[e.i];
      for(const p of team)p.events.push([e.i,value,'enemyAction',this.turn,guard,e.hp]);
      if(e.bind){
        for(const p of team)if(p.hp&&p.echo)p.pulse('echo');
        this.events.push([e.i,'bindTick','sfx']);
        for(let j=0;j<this.bindTicks(team)&&e.hp;j++)this.hurt(e,this.bindBase(e,team),true,'effect');
        e.bind--;
        for(const p of team)p.events.push([e.i,e.hp,'bindDone',e.block]);
        if(!e.hp){
          for(const p of team)p.events.push([e.i,0,'enemyDone',e.block]);
          continue;
        }
      }
      const before=team.map(p=>p.hp);
      e.block=guard;
      e.str+=strength;
      if(this.stage===17){
        this.events.push([e.i,index,'gaius',e.str]);
        if(guard)this.events.push([e.i,'＋'+guard,'shield']);
        if(strength)this.events.push([e.i,'筋力＋'+strength,'strength']);
      }
      if(value>0)for(let i=0;i<hits&&e.hp;i++){
        for(const [j,p] of team.entries())if(p.hp){
          const start=p.events.length,health=p.hp;
          p.takeHit(e,forecasts[j][e.i].attack,hits);
          p.events.splice(start,0,[e.i,i,'impact',p.hp,p.block,health-p.hp,e.hp,e.block,p.blood,p.yin,p.yang,p.strength,p.thorn,p.beast]);
        }
      }
      for(const p of team)p.events.push([e.i,0,'aftermath']);
      if(!team.some(p=>p.hp))break;
      const lost=team.reduce((sum,p,index)=>{
        const amount=Math.max(0,before[index]-p.hp);
        if(value>0&&amount>0){
          p.drawDebt+=delay;p.debt+=tax;
        }
        return sum+amount;
      },0);
      if(value>0&&stage===9)e.charged=lost>0;
      const recovery=Math.min(e.max-e.hp,heal+Math.min(drain,lost));
      if(e.hp&&recovery){
        e.hp+=recovery;
        this.events.push([e.i,'回復 ＋'+recovery,'shield']);
      }
      team.forEach((p,j)=>{
        const r=forecasts[j][e.i].ailment;
        if(!r)return;
        ailments.resolve(p,r,before[j]-p.hp,recovery,stage);
        if(stage===0){
          if(e.stage==null)p.rampaged=true;
          else e.rampaged=true;
        }
        if(enemyRules.encounters[stage].pair)p.pairTriggered=true;
      });
      if(e.weak)e.weak--;
      if(e.down)e.down--;
      for(const p of team)p.events.push([e.i,e.hp,'enemyDone',e.block]);
    }
    if(this.foe.sector)enemyRules.finishSectorRound(this,team);
    for(const p of team)ailments.sync(p);
    for(const p of team)p.events.push([-1,this.turn,'roundEnd']);
    if(team.length===1&&!this.coop){
      this.check();
      if(this.phase==='battle')this.begin();
    }
  }
  endDamage(){return ailments.endDamage(this)}
  syncAilments(){ailments.sync(this)}
  defeated(){
    return !this.enemies.some(e=>e.hp&&!e.device);
  }
  check(){
    if(this.phase!=='battle')return;
    this.syncSight();
    if(!this.enemies[this.target]?.hp)this.target=this.enemies.findIndex(e=>e.hp);
    if(!this.hp)this.phase='lost';
    else if(this.defeated()){
      this.victories++;
      if(this.elite)this.elites++;
      if(this.elite&&this.owns('rose')){this.max+=5;this.hp+=5}
      this.earn=this.foe.kind==='boss'?0:this.elite?75:35;
      if(this.earn&&this.owns('cat'))this.earn+=15;
      this.gold+=this.earn;
      this.heal=Math.min(this.max-this.hp,(this.key==='blood'?11:0)+(this.owns('regen')?8:0)+(this.owns('bandage')?3:0)+(this.itome==='circulation'?10:0));
      this.hp+=this.heal;
      // Roll after resolving victory bonuses so new items apply from the next fight.
      if(this.elite){
        const id=this.availableRelics()[0];
        if(id&&this.acquire(id))this.drop=id;
      }
      if(this.foe.kind==='boss'&&this.sector<3&&this.node?.type==='boss'){
        this.earn=this.sector===1?150:250;
        this.gold+=this.earn;
        this.heal+=this.max-this.hp;
        this.hp=this.max;
        this.drop=this.bossRelic();
        this.acquire(this.drop);
        this.phase='reward';
        this.offers=this.bossOffers();
      }else{
        this.phase=this.foe.kind==='boss'?'won':'reward';
        this.offers=this.phase==='reward'?this.rewards():[];
      }
    }
    if(this.phase!=='battle')this.clearPowers();
  }
  clearPowers(){
    this.wheelPending=0;
    this.bossPower=null;
    if(this.alcor)this.alcor=alcorKit.fresh();
    if(this.duet){delete this.duet;this.reserve=[]}
    if(this.key==='eye'){this.sight=[];this.reserve=[]}
    this.frail=0;
    ailments.reset(this);
    for(const pile of ['hand','draw','discard','gone','prepared'])if(this[pile])this[pile]=this[pile].filter(k=>!cards[k]?.ailment);
    this.activePowers=[];this.personalWound=0;
    this.rageCounters=[];
    this.strength=0;
  }
  choose(id){
    if(!['reward','aliceCards'].includes(this.phase)||(id&&!this.offers.includes(id)))return false;
    if(id)this.deck.push(id);
    if(this.phase==='reward'&&this.node?.type==='boss'&&this.sector<3){
      this.advanceSector();
      if(this.newRoutes){
        this.phase=this.sector===2?'kuze':'kuon';
        // The campaign seed is shared by the party, but each player's offers use their own RNG.
        if(this.sector===3&&!this.legacyKuon&&seededOrder({state:this.seed^0x49544f4d}).random()<.5)this.startItome();
        else if(this.sector===2&&!this.legacyKuze&&this.randomOrder.random()<.5)this.startAmane();
        else if(this.sector===2)this.supplies=this.randomOrder(['erase','copy','priority','revive','redraw','repair']).slice(0,3);
        return;
      }
    }
    this.finishRoom((this.drop?'異常物品「'+this.dropName+'」入手　／　':'')+(id?cards[id].name+' を獲得':'カードをスキップ'));
  }
}
if(typeof module!=='undefined')module.exports={Run,tuning,cards,sharedTiers,pool:heroes.chain.pool,rares:heroes.chain.rares,heroes,encounters:enemyRules.encounters};

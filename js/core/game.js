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
card('wall','鎖の防壁',1,13,'6 ブロック、拘束 2',true);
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
 chain:{name:'黒羽 零司',kana:'くろば れいじ',skill:'サイコキノ＆鎖',max:75,color:'#be91ff',passive:'周辺探索',hint:'毎ターン瓦礫を生成。物体投擲と拘束を操る。鎖槍は同じターンに撃つほど連射数が増える。',initial,rares,pool,opening:['barricade','car','bind'],labels:['物体使用数','最大拘束数']},
 blood:{name:'鬼灯 紅牙',kana:'ほおずき こうが',skill:'肉体強化＆血液操作',max:85,color:'#ff637e',passive:'超再生',hint:'失ったHPを血液に変える。半分以下で獣化し、戦闘後に追加回復。',initial:'claw claw rage skin skin skin cut cut thorn clot'.split(' '),opening:['clot','cut','claw'],labels:['獲得血液','吸血量']},
 ice:{name:'氷室 刹那',kana:'ひむろ せつな',skill:'凍結＆時間操作',max:65,color:'#6de6ff',passive:'時間固定',hint:'氷弾を育て、凍結で威力を最大3倍に。カードで時間停止攻撃を引くとコストが下がる。',initial:'frost ice_時の楔 ice_氷刃 icewall icewall ice_雪隠れ spawn spawn chill lance'.split(' '),opening:['lance','ice_時の楔','spawn'],labels:['氷弾発射数','砕氷回数']},
 eye:{name:'月城 夜刀',kana:'つきしろ やと',skill:'剣術＆魔眼',max:70,color:'#ffce6a',passive:'弱点看破',hint:'敵の予告から弱点を見抜く。体術、居合、二刀流で会心を狙う。',initial:'slash slash palm palm sheath sheath sheath dodge drawblade riposte'.split(' '),opening:['drawblade','riposte','sheath'],labels:['会心回数','反撃回数']}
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
 ['thorn','茨の皮膚',1,1,'5ブロック。今ターン茨3'],
 ['clot','血液凝固',1,12,'血液3消費。14ブロック'],
 ['rage','闘争本能',1,2,'自傷2。筋力＋1。以後、自傷2回ごとに筋力＋1','スキル',true],
 ['scent','獣の嗅覚',0,2,'1枚ドロー。獣化時は2枚','スキル',true],
 ['burst','限界突破',0,12,'自傷5。エネルギー＋2','スキル',true],
 ['roar','獣王の咆哮',2,2,'戦闘中、自傷ごとに筋力＋1','スキル',true],
 ['harden','硬質化',2,1,'16ブロック。半分を次ターンに持越'],
 ['instinct','反撃本能',1,3,'戦闘中、茨＋2。反撃時に血液2','スキル',true],
 ['bite','吸血牙',1,0,'8ダメージ。与えた分の半分を回復','攻撃',true],
 ['rash','血の雨',1,3,'自傷3。全体に8ダメージ、傷4、弱体2','攻撃'],
 ['rush','装甲突進',1,1,'ブロック分のダメージ','攻撃'],
 ['rend','傷口抉り',1,3,'6＋傷×2ダメージ、傷4','攻撃'],
 ['fury','紅蓮連爪',2,0,'自傷3。7ダメージを3回','攻撃'],
 ['hunt','血の追跡',0,12,'対象の傷の分だけ血液を得る','スキル',true],
 ['bloodarm','血液武装',2,3,'全血液消費。4ごとに10ダメージ。最低1回','攻撃',true,'rare'],
 ['ram','装甲体当たり',2,0,'ブロックの2倍のダメージ','攻撃',true,'rare'],
 ['venom','猛毒の裂傷',2,12,'傷11。攻撃しない敵にも傷が発動','スキル',true,'rare']
]);
registerHero('ice',[
 ['frost','霜撃',1,4,'8ダメージ、凍結2','攻撃'],
 ['icewall','氷壁',1,6,'8ブロック、凍結1'],
 ['spawn','氷弾生成',1,4,'氷弾を1枚保留'],
 ['chill','冷気の波',1,7,'全体に5ダメージ、凍結3','攻撃'],
 ['haste','時間加速',1,5,'次のカードのコストを0にする'],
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
 ['blizzard','絶対零度の吹雪',3,7,'毎ターン開始時、全体に6ダメージ。氷弾を1枚保留','パワー',true,'rare'],
 ['leap','タイムリープ',2,5,'今ターン直近の攻撃3枚を順に再演','スキル',true,'rare'],
 ['zero','零度崩壊',2,6,'全体に凍結5。保留中の氷弾が1段階成長','スキル',true,'rare']
]);
const iceLimit=5;
const iceIds=['shard','spear','berg','glacier','iceberg'];
function iceCard(id,name,n){
 card(id,name,0,20,'威力 '+n+'。保留で成長',true,true);
 Object.assign(cards[id],{ice:n,type:'氷弾'});
}
function mergedIce(value){
 const key='merged'+value;
 iceCard(key,'合成氷塊',value);cards[key].desc='威力 '+value+'。合成済み';
 return key;
}
iceIds.forEach((id,i)=>iceCard(id,['氷弾','氷槍','氷塊','巨大氷塊','永久氷山'][i],[4,8,14,22,32][i]));
cards.iceberg.desc='威力 32。最大成長';
registerHero('eye',[
 ['slash','一刀',1,9,'8ダメージ','刀'],
 ['palm','掌底',1,10,'ブロック無視7ダメージ。脱力1、弱体1','体術'],
 ['sheath','納刀',1,14,'6ブロック。構え＋1'],
 ['dodge','見切り',1,8,'8ブロック'],
 ['drawblade','抜刀',1,14,'10＋構え補正ダメージ。構え解除','居合'],
 ['riposte','後の先',2,9,'9ブロック。次の被攻撃時に抜刀反撃','居合'],
 ['breakdown','崩し',1,10,'5ダメージ。弱体1','体術'],
 ['sweep','足払い',1,10,'6ダメージ。脱力1','体術'],
 ['vital','急所突き',1,8,'9ダメージ。会心で弱体1、脱力1','体術'],
 ['kick','連環脚',2,10,'5ダメージを3回','体術'],
 ['meditate','精神統一',1,14,'構え＋2'],
 ['flash','瞬閃',0,9,'4ダメージ','刀'],
 ['flurry','乱れ斬り',2,11,'5ダメージを3回','刀'],
 ['dual','二刀流',3,11,'戦闘中、刀と居合の攻撃回数が2倍','スキル',true],
 ['dance','剣舞',1,9,'今ターン刀・居合の各ヒットで2ブロック'],
 ['see','看破',0,8,'次の攻撃は確定会心。1枚ドロー','スキル',true],
 ['shadow','影縫い',1,8,'5ブロック。対象に弱体1'],
 ['tempest','旋風斬',1,11,'敵全体に7ダメージ','刀'],
 ['point','点穴・破',2,10,'弱体1、脱力1。ブロック無視20ダメージ','攻撃',true,'rare'],
 ['void','無明一閃',2,14,'12ブロック。次の被攻撃時に大居合','スキル',true,'rare'],
 ['twin','二天一流・双連撃',2,11,'確定会心。6ダメージを4回','攻撃',true,'rare']
]);
if(typeof module!=='undefined')require('./catalog.js')(heroes,cards);
else expandPools(heroes,cards);
const frostLimit=10;
function addFrost(e,n){e.frost=Math.min(frostLimit,e.frost+n)}
for(const [id,text] of Object.entries({
 power:'拘束中の敵に投擲＋2',roar:'自傷時に茨＋1',repeat:'再演後に保留中の氷弾が1段階成長',vital:'次の刀は確定会心'
}))for(const key of [id,id+'+'])cards[key].desc+='。'+text;
const tuning=(typeof module!=='undefined'?require('./tuning.js'):cardTuning)(cards);
tuning.apply(typeof module!=='undefined'?require('./card-values.js'):cardValues);
function frostMultiplier(level){return (5+level)/5}
const stanceBonus=[0,5,12,22,35];
const enemyRules=typeof module!=='undefined'?require('./enemies.js'):{encounters,forecast,reduced};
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
  constructor(key='chain',seed=Math.floor(Math.random()*4294967296)){
    const rng={state:seed>>>0};
    super(seededOrder(rng));
    this.seed=seed>>>0;this.rng=rng;this.difficulty=0;
    this.key=key;this.hero=heroes[key];
    this.deck=this.hero.initial.slice();
    this.hp=this.max=this.hero.max;
    this.stats={turns:0,damage:0,objects:0,chains:0,blood:0,healing:0,shots:0,shatters:0,crits:0,counters:0};
  }
  snapshot(){
    const {hero,foe,randomOrder,...state}=this;
    return JSON.parse(JSON.stringify({version:1,state}));
  }
  static restore(save){
    const {version,state}=JSON.parse(JSON.stringify(save));
    if(version!==1||!state||!Object.hasOwn(heroes,state.key)||!Number.isInteger(state.rng?.state)||!Array.isArray(state.map))throw Error('未対応または破損したセーブデータ');
    const g=Object.assign(Object.create(this.prototype),state);
    if(g.stage!=null){g.volleyBase??=1;g.volley??=g.volleyBase}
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
    return g;
  }
  start(stage){
    this.drop=null;
    this.foe=enemyRules.encounters[stage];
    const {name,kind,pair,extra=0,finalHP}=this.foe;
    const count=pair?2:1;
    const baseHp=!this.floor||this.first?this.foe.hp:kind==='boss'?finalHP:
      Math.ceil(((this.elite?74:34)+this.floor*(this.elite?5.5:4.4)+extra)/count);
    const hp=Math.ceil(baseHp*(1+.15*this.difficulty));
    const bonus=this.floor>=10?1:this.floor>1&&this.floor<5?-1:0;
    this.attackBonus=(kind==='boss'?0:bonus)+this.difficulty;
    Object.assign(this,{stage,phase:'battle',turn:0,hand:[],draw:this.randomOrder(this.deck),
      discard:[],gone:[],activePowers:[],power:0,volleyBase:1,volley:1,echo:0,boundBonus:0,nextBlade:false,events:[],
      blood:0,strength:0,rageCounters:[],roar:0,instinct:0,carry:false,block:0,frail:0,
      reserve:[],debt:0,drawDebt:0,blizzard:false,
      stance:0,counter:0,dual:false,see:false,void:false,
      enemies:Array.from({length:count},(_,i)=>({
        name:name+(pair?' AB'[i+1]:''),hp,max:hp,block:0,bind:0,str:0,i,
        frost:0,wound:0,poison:false,blockReduced:false,weak:0,down:0,open:false
      }))});
    this.target=0;this.received=0;this.selfLoss=0;this.breakdown=[];
    if(this.first)for(const id of this.hero.opening){
      const index=this.draw.findIndex(k=>k===id||cards[k].base===id);
      if(index>=0)this.draw.push(this.draw.splice(index,1)[0]);
    }
    this.debt=-this.boost;this.drawDebt=-2*this.boost;this.boost=0;
    this.begin();
  }
  get handLimit(){return this.owns('bag')?12:10}
  canUpgrade(index){
    return this.phase==='rest'&&Number.isInteger(index)&&!!cards[this.deck[index]]?.upgrade;
  }
  upgrade(index){
    if(!this.canUpgrade(index))return false;
    const upgraded=cards[this.deck[index]].upgrade;
    this.deck[index]=upgraded;
    this.finishRoom('「'+cards[upgraded].name+'」に強化');
    return true;
  }
  give(id){
    if(cards[id]?.ice){
      if(this.key!=='ice'||this.reserve.length>=iceLimit)return false;
      this.reserve.push(id);
      return true;
    }
    (this.hand.length<this.handLimit?this.hand:this.discard).push(id);
  }
  // Discounts belong to a particular hand slot. Opening draws and relics never trigger time stop.
  take(n,source='deal'){
    while(n-- && this.hand.length<this.handLimit){
      if(!this.draw.length) this.draw=this.randomOrder(this.discard.splice(0));
      if(!this.draw.length) break;
      const id=this.draw.pop(),slot=this.hand.length;
      this.give(id);
      if(source==='card'&&cards[id].timeStop&&this.hand.length>slot){
        this.discounts[slot]=Math.max(0,cards[id].cost-cards[id].tune.stopCost);
      }
    }
  }
  begin(){
    this.turn++;
    this.played=0;
    this.stats.turns++;
    this.energy=Math.max(0,3-this.debt);
    this.block=this.carry?Math.floor(this.block/2):0;
    if(this.instinct)this.pulse('instinct');
    if(this.volleyBase>1)this.pulse('chain_万象反転');
    this.thorn=this.instinct*2;
    this.carry=this.free=this.repeat=this.allCrit=false;
    this.volley=this.volleyBase;this.dance=0;
    this.discounts=[];this.history=[];
    for(const e of this.enemies){e.crit=false;e.taken=0;e.largest=0}
    this.grow();
    const opening=this.turn===1;
    if(opening){
      if(this.owns('umbrella'))this.gainBlock(8);
      if(this.owns('watch'))this.free=true;
      if(this.owns('soda'))this.energy++;
      if(this.owns('mirror'))this.stance++;
      if(this.owns('globe'))this.give('shard');
    }
    if(this.owns('key')&&this.hp*2<=this.max)this.gainBlock(3);
    if(this.owns('signal')&&this.turn%3===0)this.energy++;
    this.take(Math.max(0,5-this.drawDebt+(opening&&this.owns('phone')?2:0)));
    this.drawDebt=this.debt=0;
    if(this.key==='chain')this.give('rock');
    if(opening&&this.owns('magnet'))this.give('road');
    if(this.blizzard){
      this.pulse('blizzard');
      this.enemies.forEach(x=>this.hurt(x,6));
      this.give('shard');this.check();
    }
  }
  blockGain(n){return this.frail?enemyRules.reduced(n):n}
  gainBlock(n){this.block+=this.blockGain(n)}
  intent(e){
    return enemyRules.forecast(this,e);
  }
  hurt(e,n,pierce=false){
    if(!e.hp) return;
    if(this.direct&&this.key!=='ice'&&e.frost){
      if(!this.direct[e.i]){
        this.direct[e.i]=frostMultiplier(e.frost);
        e.frost=e.frost===10?0:e.frost-1;
      }
    }
    if(this.direct?.[e.i])n=Math.floor(n*this.direct[e.i]);
    const shield=pierce?0:Math.min(n,e.block);
    e.block-=shield;
    const damage=Math.min(e.hp,n-shield);
    e.taken+=damage;
    e.largest=Math.max(e.largest,damage);
    this.stats.damage+=damage;
    this.breakdown.push({target:e.name,attack:n,shield,pierce,damage,overkill:n-shield-damage});
    e.hp-=damage;
    this.events.push([e.i,'−'+damage,'hit',damage]);
  }
  debuff(e,kind,turns){
    if(!e.hp)return;
    if(kind==='weak'&&e.block&&!e.blockReduced){
      e.block=enemyRules.reduced(e.block);
      e.blockReduced=true;
    }
    e[kind]=Math.max(e[kind],turns);
  }
  chain(e,n){
    if(!e.hp)return;
    e.bind+=n;
    this.stats.chains=Math.max(e.bind,this.stats.chains);
    this.events.push([e.i,'拘束 '+e.bind,'chain']);
  }
  aim(index){
    if(this.phase==='battle' && this.enemies[index]?.hp)this.target=index;
  }
  objectAttack(id){return cards[id].atk+this.power}
  barricadeBlock(id,card=cards.barricade){return card.tune.block+this.objectAttack(id)}
  recycledObjects(){return this.gone.filter(id=>cards[id].atk).slice(-3)}
  recycleDamage(c=cards.recycle){
    return this.recycledObjects()
      .reduce((sum,id)=>sum+this.objectAttack(id),c.tune.hit);
  }
  gainBlood(n){
    const gain=Math.min(20-this.blood,n);
    this.blood+=gain;this.stats.blood+=gain;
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
  lose(n,self=false){
    const loss=Math.min(this.hp,n);
    this.hp-=loss;
    if(self)this.selfLoss+=loss;else this.received+=loss;
    if(this.key==='blood')this.gainBlood(loss);
    if(self){
      if(this.key==='blood'&&loss)this.events.push([-1,'pulse','bloodFX',loss]);
      if(loss&&this.roar)this.pulse('roar');
      if(loss){this.strength+=this.roar;this.advanceRage()}
      if(loss)this.thorn+=this.roar;
      if(loss&&this.owns('badge'))this.gainBlock(2);
      this.events.push([-1,'−'+loss,'hit']);
    }
  }
  bloodHit(id,e,n){
    if(!e.hp)return;
    if(clawCards.has(id))this.events.push([e.i,'rake','bloodFX']);
    if(id==='bloodarm')this.events.push([e.i,'arm','bloodFX',this.blood]);
    if(this.strength)this.pulse('blood_紅の代償','blood_月蝕の獣');
    this.hurt(e,n+this.strength);
  }
  lancePreview(c,e=this.enemies[this.target]){
    const v=c.tune;
    return {power:(v.lancePower||v.lanceAll)+(e?.bind?v.bindBonus||0:0),
      count:this.volley*(v.volleyScale||1)};
  }
  fireLances(c,target){
    const {count}=this.lancePreview(c,target);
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
    this.volley=Math.min(5,this.volley+1);
  }
  // Resolve a card's ordered effects. Replays pass through the same damage hooks.
  resolveEffects(c,e,iceHit){
    const hit=(n,x=e,hits=1)=>{
      if(iceHit)return iceHit(x,n,hits);
      for(let i=0;i<hits&&x.hp;i++){
        if(this.key==='blood')this.bloodHit(c.base||c.id,x,n);
        else this.hurt(x,n+this.strength);
      }
    };
    const all=fn=>this.enemies.filter(x=>x.hp).forEach(fn);
    const spent=this.gone.filter(id=>cards[id].atk);
    for(const [op,n] of c.actions){
      switch(op){
        case 'hit':hit(n);break;
        case 'multi':hit(n,e,2);break;
        case 'five':hit(n,e,5);break;
        case 'all':all(x=>hit(n,x));break;
        case 'block':this.gainBlock(n);break;
        case 'beastGuard':if(this.hp*2<=this.max)this.gainBlock(n);break;
        case 'draw':this.take(n,'card');break;
        case 'energy':this.energy+=n;break;
        case 'bind':this.chain(e,n);break;
        case 'bindAll':all(x=>this.chain(x,n));break;
        case 'lancePower':case 'lanceAll':this.fireLances(c,e);break;
        case 'bindBonus':case 'volleyScale':break; // Read by lancePreview.
        case 'charge':this.volley=Math.min(5,this.volley+n);break;
        case 'volleyBase':this.volleyBase=Math.max(this.volleyBase,n);break;
        case 'boundWall':this.gainBlock(n+e.bind*2);break;
        case 'spent':hit(n+spent.length);break;
        case 'rain':all(x=>hit(n+spent.filter(k=>k==='rock').length*3,x));break;
        case 'boundAll':case 'prison':all(x=>hit(n+x.bind*(op==='prison'?3:2),x));break;
        case 'power':this.power+=n;break;
        case 'forge':for(let j=0;j<n;j++)this.give('reverse');break;
        case 'launch':{
          const objects=this.hand.filter(id=>cards[id].atk);
          this.hand=this.hand.filter(id=>!cards[id].atk);
          for(const id of objects){
            const target=e.hp?e:this.enemies.find(x=>x.hp);
            if(target)this.throwObject(id,target);
            this.gone.push(id);
          }
          break;
        }
        case 'rock':case 'road':case 'wire':case 'cargo':case 'auto':
        case 'shard':case 'spear':case 'berg':case 'glacier':
          for(let j=0;j<n;j++)this.give(op);break;
        case 'self':this.lose(n,true);break;
        case 'blood':this.gainBlood(n);break;
        case 'pay':this.blood-=n;break;
        case 'bloodHit':hit(n+this.blood);break;
        case 'str':this.strength+=n;break;
        case 'heal':this.hp=Math.min(this.max,this.hp+n);break;
        case 'beast':hit(this.hp*2<=this.max?n*1.5:n);break;
        case 'thorn':this.thorn+=n;break;
        case 'wound':e.wound+=n;break;
        case 'wounds':all(x=>x.wound+=n);break;
        case 'scar':hit(e.wound*n);break;
        case 'scarAll':all(x=>hit(x.wound*n,x));break;
        case 'carry':this.carry=true;break;
        case 'slam':hit(this.block+n);break;
        case 'freeze':addFrost(e,n);break;
        case 'freezeAll':all(x=>addFrost(x,n));break;
        case 'nextDraw':this.drawDebt-=n;break;
        case 'nextEnergy':this.debt-=n;break;
        case 'free':this.free=true;break;
        case 'repeat':this.repeat=true;break;
        case 'grow':for(let j=0;j<n;j++)this.grow();break;
        case 'heldWall':this.gainBlock(n+6*this.reserve.length);break;
        case 'heldHit':case 'heldSmash':hit(n+(op==='heldHit'?3:5)*this.reserve.length);break;
        case 'frostHit':hit(n+e.frost);break;
        case 'blade':this.strike(e,'刀',n);break;
        case 'pair':this.strike(e,'刀',n,2);break;
        case 'petals':this.dance+=2;this.strike(e,'刀',n,5);this.dance-=2;break;
        case 'sweepBlade':all(x=>this.strike(x,'刀',n));break;
        case 'sweepFist':all(x=>this.strike(x,'体術',n));break;
        case 'fist':this.strike(e,'体術',n);break;
        case 'tiger':this.strike(e,'体術',n,4);break;
        case 'ambush':this.strike(e,'体術',e.weak?n*2:n);break;
        case 'stance':this.stance=Math.min(4,this.stance+n);break;
        case 'weak':this.debuff(e,'weak',n);break;
        case 'weakAll':all(x=>this.debuff(x,'weak',n));break;
        case 'down':this.debuff(e,'down',n);break;
        case 'lowerAll':all(x=>this.debuff(x,'down',n));break;
        case 'see':this.see=true;break;
        case 'allCrit':this.allCrit=true;break;
        case 'counter':this.counter+=n;break;
        case 'void':this.void=true;break;
        case 'iai':this.iai(e);break;
        case 'dance':this.dance+=n;break;
        default:throw Error('Unknown effect '+op);
      }
    }
  }
  throwObject(id,e){
    if(this.power)this.pulse('power','chain_過剰出力','chain_念動王冠');
    const n=this.objectAttack(id);
    this.stats.objects++;
    this.events.push([e.i,id,'throw']);
    const impact=x=>this.hurt(x,n+(x.bind?this.boundBonus:0));
    if(id==='wire')this.enemies.forEach(impact);
    else impact(e);
    if(id==='road')this.chain(e,2);
    if(id==='auto'){this.give('rock');this.give('rock')}
  }
  rewards(){
    const third=this.elite||this.randomOrder.random()<.2?'rare':this.randomOrder.random()<.65?'common':'uncommon';
    return this.randomOrder(this.pickCards(['common','uncommon',third]));
  }
  pickCards(tiers){
    const offers=[];
    for(const tier of tiers){
      const ids=this.hero.tiers[tier].filter(id=>!offers.includes(id));
      const fresh=ids.filter(id=>!this.deck.includes(id)&&!this.deck.includes(cards[id].upgrade));
      // Occasionally offer a second copy, never duplicate a choice in one offer.
      const owned=ids.filter(id=>!fresh.includes(id));
      const repeat=owned.length&&this.randomOrder.random()<.18;
      offers.push(this.randomOrder(repeat?owned:fresh.length?fresh:ids)[0]);
    }
    return offers;
  }
  bloodAction(id,e,v){
    const hit=(n,x=e)=>this.bloodHit(id,x,n);
    switch(id){
      case 'claw':this.lose(v.self,true);hit(v.hit);break;
      case 'skin':this.gainBlock(this.hp*2<=this.max?v.beastBlock:v.block);break;
      case 'cut':hit(v.hit);e.wound+=v.wound;this.debuff(e,'weak',v.weak);break;
      case 'thorn':this.gainBlock(v.block);this.thorn+=v.thorn;break;
      case 'clot':this.blood-=v.pay;this.gainBlock(v.block);break;
      case 'rage':this.lose(v.self,true);this.strength+=v.str;break;
      case 'scent':this.take(this.hp*2<=this.max?v.beastDraw:v.draw);break;
      case 'burst':this.lose(v.self,true);this.energy+=v.energy;break;
      case 'roar':this.roar++;break;
      case 'harden':this.gainBlock(v.block);this.carry=true;break;
      case 'instinct':this.instinct++;this.thorn+=v.thorn;break;
      case 'bite':{
        const old=e.hp;hit(v.hit);
        const heal=Math.min(this.max-this.hp,Math.floor((old-e.hp)/2));
        this.hp+=heal;this.stats.healing+=heal;break;
      }
      case 'rash':this.lose(v.self,true);this.enemies.forEach(x=>{hit(v.all,x);x.wound+=v.wounds;this.debuff(x,'weak',v.weakAll)});break;
      case 'rush':hit(this.block);break;
      case 'rend':hit(v.hit+v.scale*e.wound);e.wound+=v.wound;break;
      case 'fury':this.lose(v.self,true);for(let i=0;i<v.hits;i++)hit(v.hit);break;
      case 'hunt':this.gainBlood(e.wound);break;
      case 'bloodarm':
        for(let i=0;i<Math.max(1,Math.floor(this.blood/4));i++)hit(10);
        this.blood=0;break;
      case 'ram':hit(v.scale*this.block);break;
      case 'venom':e.wound+=v.wound;e.poison=true;break;
    }
  }
  grow(){
    this.reserve=this.reserve.map(id=>{
      const i=iceIds.indexOf(id);
      return i>=0&&i<iceIds.length-1?iceIds[i+1]:id;
    });
  }
  iceAction(cardId,e,slot){
    const id=cards[cardId].base||cardId,v=cards[cardId].tune;
    const hit=(x,n,hits=1)=>{
      if(!x.hp)return;
      // Use the same multiplier for every hit in this attack, before replays.
      const damage=Math.floor(n*frostMultiplier(x.frost));
      if(x.frost===frostLimit){
        x.frost=0;this.stats.shatters++;
        this.events.push([x.i,'砕氷 ×3','ice']);
      }else if(x.frost>0)x.frost--;
      for(let i=0;i<hits&&x.hp;i++)this.hurt(x,damage);
    };
    const attack=key=>{
      const x=e.hp?e:this.enemies.find(y=>y.hp);
      if(!x)return;
      if(cards[key].actions)return this.resolveEffects(cards[key],x,hit);
      if(cards[key].ice){
        this.events.push([x.i,key,'iceShot',slot]);
        hit(x,cards[key].ice);this.stats.shots++;return;
      }
        const v=cards[key].tune;
        switch(cards[key].base||key){
        case 'frost':hit(x,v.hit);addFrost(x,v.freeze);break;
        case 'chill':this.enemies.forEach(y=>{hit(y,v.all);addFrost(y,v.freezeAll)});break;
        case 'sleet':this.enemies.forEach(y=>hit(y,v.all));this.give('shard');break;
        case 'shatter':hit(x,v.hit);break;
        case 'pierce':hit(x,v.hit);addFrost(x,v.freeze);break;
      }
    };
    if(['氷弾','攻撃'].includes(cards[id].type)){
      attack(cardId);this.history.push(cardId);
      if(this.repeat){this.repeat=false;attack(cardId);this.grow()}
      return;
    }
    switch(id){
      case 'icewall':this.gainBlock(v.block);addFrost(e,v.freeze);break;
      case 'spawn':this.give('shard');break;
      case 'lance':this.give('spear');break;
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
      case 'snow':this.gainBlock(v.block);this.give('shard');break;
      case 'blizzard':this.blizzard=true;break;
      case 'leap':this.history.slice(-3).forEach(attack);break;
      case 'zero':this.enemies.forEach(x=>addFrost(x,v.freezeAll));this.grow();break;
    }
  }
  weakness(e){
    const {value,hits}=this.intent(e);
    if(e.crit)return '看破済';
    if(e.open)return '隙あり';
    return value<0?'体術':value===0?'刀':hits>1?'連撃ブロック':'居合';
  }
  strike(e,kind,n,hits=1,force=false){
    if(!e.hp)return false;
    const blade=kind==='刀'||kind==='居合';
    if(kind==="刀"&&this.nextBlade){force=true;this.nextBlade=false}
    const crit=force||this.allCrit||this.see||(!e.crit&&(e.open||this.weakness(e)===kind));
    if(crit){
      this.stats.crits++;e.crit=true;this.see=false;e.open=false;
    }
    const dmg=Math.floor(n*(crit?1.5:1));
    const dual=blade&&this.dual;
    if(dual)this.pulse('dual');
    for(let index=0;index<hits&&e.hp;index++){
      this.events.push([e.i,kind,'strike',{index,dual,crit,stance:this.stance}]);
      if(!index&&crit)this.events.push([e.i,'会心','crit']);
      for(let hand=0;hand<(dual?2:1)&&e.hp;hand++){
        this.hurt(e,dmg,kind==='体術');
        if(blade)this.gainBlock(this.dance);
      }
    }
    return crit;
  }
  iai(e,ultimate=false){
    this.strike(e,'居合',(10+stanceBonus[this.stance])*(ultimate?2:1));
    this.stance=0;
  }
  eyeAction(id,e,v){
    const hit=(n,k=1)=>this.strike(e,cards[id].attribute,n,k);
    const both=()=>{this.debuff(e,'weak',1);this.debuff(e,'down',1)};
    switch(id){
      case 'slash':hit(v.blade);break;
      case 'palm':hit(v.fist);both();break;
      case 'sheath':this.gainBlock(v.block);this.stance+=v.stance;break;
      case 'dodge':this.gainBlock(v.block);break;
      case 'drawblade':this.iai(e);break;
      case 'riposte':this.gainBlock(v.block);this.counter++;break;
      case 'breakdown':hit(v.fist);this.debuff(e,'weak',v.weak);break;
      case 'sweep':hit(v.fist);this.debuff(e,'down',v.down);break;
      case 'vital':if(hit(v.fist))both();this.nextBlade=true;break;
      case 'kick':hit(v.fist,v.hits);break;
      case 'meditate':this.stance+=v.stance;break;
      case 'flash':hit(v.blade);break;
      case 'flurry':hit(v.blade,v.hits);break;
      case 'dual':this.dual=true;break;
      case 'dance':this.dance+=v.dance;break;
      case 'see':this.see=true;this.take(v.draw);break;
      case 'shadow':this.gainBlock(v.block);this.debuff(e,'weak',v.weak);break;
      case 'tempest':this.enemies.forEach(x=>this.strike(x,'刀',v.sweepBlade));break;
      case 'point':both();this.strike(e,'体術',20);break;
      case 'void':this.gainBlock(v.block);this.void=true;break;
      case 'twin':this.strike(e,'刀',v.blade,v.hits,true);break;
    }
    this.stance=Math.min(4,this.stance);
  }
  cost(i,held=false){
    const id=(held?this.reserve:this.hand)[i];
    return this.free?0:Math.max(0,cards[id].cost-(held?0:this.discounts[i]||0));
  }
  canPlay(i,held=false){
    const c=cards[(held?this.reserve:this.hand)[i]];
    if(!c||this.cost(i,held)>this.energy)return false;
    const id=c.base||c.id;
    for(const [op,n] of c.actions||[]){
      if(op==='pay'&&this.blood<n)return false;
      if(op==='launch'&&!this.hand.some(k=>cards[k].atk))return false;
    }
    if(c.needsObject&&!this.hand.some(k=>cards[k].atk))return false;
    if(id==='clot')return this.blood>=c.tune.pay;
    if(id==='merge')return this.reserve.length>=2;
    if(this.key==='ice'&&this.reserve.length>=iceLimit&&
       (id==='spawn'||id==='lance'||c.actions?.every(([op])=>iceIds.includes(op))))return false;
    if(id==='leap')return this.history.length>0;
    return true;
  }
  // Preview only the card, never journal actions, settle rewards or advance the live RNG.
  previewDamage(index,target,held=false,allies=[]){
    const card=cards[(held?this.reserve:this.hand)?.[index]];
    if(this.phase!=='battle'||!this.enemies[target]?.hp||!card||card.needsObject||
       (card.base||card.id)==='merge'||!this.canPlay(index,held))return [];
    const {hero,foe,randomOrder,record,...battle}=this;
    const sim=Object.assign(Object.create(Run.prototype),structuredClone(battle),{hero,foe,target});
    sim.randomOrder=seededOrder(sim.rng);
    sim.check=()=>{};
    if(!sim.play(index,undefined,held))return [];
    const echo=(sim.hp?sim.echo:0)+allies.reduce((n,p)=>n+(p.hp?p.echo:0),0);
    const results=[];
    for(const e of sim.enemies){
      const old=this.enemies[e.i];
      if(!old.hp)continue;
      const hits=sim.events.filter(ev=>ev[0]===e.i&&ev[2]==='hit').length;
      const block=old.block-e.block;
      const changed=['bind','wound','poison','frost','weak','down'].some(k=>old[k]!==e[k]);
      if(!hits&&!block&&!changed)continue;
      const after=e.hp&&(sim.hp||allies.some(p=>p.hp))?
        Math.min(e.hp,(e.bind?e.bind+echo:0)+(e.poison||sim.intent(e).value>0?e.wound:0)):0;
      if(!hits&&!block&&!after)continue;
      results.push({i:e.i,damage:old.hp-e.hp,hp:e.hp,max:e.max,block,hits,after});
    }
    return results;
  }
  play(i,material,held=false){
    const pile=held?this.reserve:this.hand;
    const cardId=pile[i], c=cards[cardId], e=this.enemies[this.target];
    if(this.phase!=='battle'||!this.canPlay(i,held))return false;
    const id=c.base||cardId;
    const v=c.tune;
    const item=this.hand[material];
    if(c.needsObject&&(!Number.isInteger(material)||!cards[item]?.atk))return false;
    if(!c.needsObject&&material!==undefined)return false;
    this.events=[];
    this.breakdown=[];
    if(this.coop)this.direct={};
    this.energy-=this.cost(i,held);
    this.free=false;
    pile.splice(i,1);
    if(!held)this.discounts.splice(i,1);
    if(c.needsObject){
      const slot=material>i?material-1:material;
      this.hand.splice(slot,1);
      this.discounts.splice(slot,1);
      this.gone.push(item);
      this.stats.objects++;
    }
    const before=this.block;
    const all=n=>this.enemies.forEach(x=>this.hurt(x,n));
    const rocks=n=>{while(n--)this.give('rock')};
    if(id==='chain_雷轟列車')this.events.push([e.i,'train','throw']);
    if(id==='chain_瓦礫の雨')this.events.push([e.i,'rain','throw']);
    if(c.actions&&!(this.key==='ice'&&c.type==='攻撃'))this.resolveEffects(c,e);
    else if(this.key==='blood')this.bloodAction(id,e,v);
    else if(this.key==='ice')this.iceAction(cardId,e,held?i:null);
    else if(this.key==='eye')this.eyeAction(id,e,v);
    else if(id==='barricade'){
      if(this.power)this.pulse('power','chain_過剰出力','chain_念動王冠');
      this.gainBlock(this.barricadeBlock(item,c));
      if(item==='auto')rocks(2);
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
      case 'car':this.give('auto');break;
      case 'sign':this.give('road');break;
      case 'pole':this.give('wire');this.give('wire');break;
      case 'box':this.give('cargo');break;
      case 'big':all(v.all);rocks(v.rock);break;
      case 'lift':
        for(let j=this.gone.length-1,n=0;j>=0&&n<3;j--)
          if(cards[this.gone[j]].atk){this.give(this.gone.splice(j,1)[0]);n++}
        break;
      case 'power':this.power+=v.power;break;
      case 'iron':this.chain(e,v.bind);break;
      case 'tight':this.hurt(e,v.hit+e.bind*v.scale);break;
      case 'jail':this.enemies.forEach(x=>this.chain(x,v.bindAll));break;
      case 'spread':
        this.chain(e,v.bind);
        this.enemies.forEach(x=>{if(x!==e)this.chain(x,e.bind)});
        break;
      case 'double':this.chain(e,e.bind);break;
      case 'echo':this.echo+=v.echo;break;
      case 'wall':this.gainBlock(v.block);this.chain(e,v.bind);break;
      case 'focus':this.take(v.draw);break;
      case 'unlock':this.energy+=v.energy;this.lose(v.self,true);break;
    }
    if(id==='power')this.boundBonus=v.bound;
    if(c.bonusBlock)this.gainBlock(c.bonusBlock);
    delete this.direct;
    this.played++;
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
    }else (c.exile?this.gone:this.discard).push(cardId);
    this.check();
    return true;
  }
  pulse(...ids){
    for(const id of ids)if(this.activePowers.some(k=>(cards[k].base||k)===id)&&!this.events.some(ev=>ev[2]==='pulse'&&ev[1]===id))
      this.events.push([-1,id,'pulse']);
  }
  takeHit(e,attack,hits){
        const before=this.hp;
        const blocked=Math.min(this.block,attack);
        this.block-=blocked;
        this.lose(attack-blocked);
        this.breakdown.push({target:this.hero.name,attack,shield:blocked,damage:Math.min(before,attack-blocked),overkill:Math.max(0,attack-blocked-before)});
        this.events.push([-1,blocked===attack?'ブロック':'−'+(attack-blocked),blocked===attack?'shield':'hit']);
        if(this.thorn){
          this.events.push([e.i,'thorns','bloodFX']);
          if(this.instinct)this.pulse('instinct');
          this.hurt(e,this.thorn);this.gainBlood(2*this.instinct);
        }
        if(this.key==='eye'&&this.hp&&e.hp){
          if(hits>1&&blocked>0&&blocked===attack)e.open=true;
          if(this.void||this.counter){
            const ultimate=this.void;
            if(ultimate)this.void=false;
            else this.counter--;
            this.stats.counters++;
            this.iai(e,ultimate);
          }
        }
  }
  end(team=[this]){
    if(this.phase!=='battle')return;
    for(const p of team){
      p.frail=Math.max(0,(p.frail||0)-1);
      p.events=[];p.breakdown=[];p.discard.push(...p.hand.splice(0));
    }
    // Freeze the displayed intents before block expiry and counterattacks.
    const plans=this.enemies.map(e=>this.intent(e));
    for(const e of this.enemies){
      if(!e.hp)continue;
      const {value,hits,attack,drain,delay,tax,heal,guard,strength,move,index}=plans[e.i];
      const before=team.map(p=>p.hp);
      e.block=guard;
      e.blockReduced=guard>0&&e.weak>0;
      e.str+=strength;
      if(this.stage===17){
        this.events.push([e.i,index,'gaius',e.str]);
        if(guard)this.events.push([e.i,'＋'+guard,'shield']);
        if(strength)this.events.push([e.i,'筋力＋'+strength,'strength']);
      }
      if(value>0)for(let i=0;i<hits&&e.hp;i++){
        for(const p of team)if(p.hp)p.takeHit(e,attack,hits);
      }
      if(!team.some(p=>p.hp))break;
      const lost=team.reduce((sum,p,index)=>{
        const amount=before[index]-p.hp;
        if(value>0&&amount>0){
          p.drawDebt+=delay;p.debt+=tax;
          if(move.frail&&p.hp){
            p.frail=Math.max(p.frail,move.frail);
            p.events.push([-1,'弱体 '+p.frail+'T','frail']);
          }
        }
        return sum+amount;
      },0);
      if(value>0&&this.stage===9)e.charged=lost>0;
      const recovery=Math.min(e.max-e.hp,heal+Math.min(drain,lost));
      if(e.hp&&recovery){
        e.hp+=recovery;
        this.events.push([e.i,'回復 ＋'+recovery,'shield']);
      }
      if(e.weak)e.weak--;
      if(e.down)e.down--;
      if(e.wound&&e.hp&&(value>0||e.poison)){this.hurt(e,e.wound,true);e.wound--}
      if(e.bind&&e.hp){for(const p of team)if(p.echo)p.pulse('echo');this.hurt(e,e.bind+team.reduce((sum,p)=>sum+p.echo,0),true);e.bind--}
    }
    if(team.length===1&&!this.coop){
      this.check();
      if(this.phase==='battle')this.begin();
    }
  }
  check(){
    if(this.phase!=='battle')return;
    if(!this.enemies[this.target]?.hp)this.target=this.enemies.findIndex(e=>e.hp);
    if(!this.hp)this.phase='lost';
    else if(!this.enemies.some(e=>e.hp)){
      this.victories++;
      if(this.elite)this.elites++;
      this.earn=this.foe.kind==='boss'?0:this.elite?75:35;
      if(this.earn&&this.owns('cat'))this.earn+=15;
      this.gold+=this.earn;
      this.heal=Math.min(this.max-this.hp,5+(this.key==='blood'?6:0)+(this.owns('rx')?2:0));
      this.hp+=this.heal;
      // Roll after resolving victory bonuses so new items apply from the next fight.
      if(this.elite){
        const id=this.availableRelics()[0];
        if(id&&this.acquire(id))this.drop=id;
      }
      this.phase=this.foe.kind==='boss'?'won':'reward';
      this.offers=this.phase==='reward'?this.rewards():[];
    }
    if(this.phase!=='battle')this.clearPowers();
  }
  clearPowers(){
    this.frail=0;
    this.activePowers=[];
    this.rageCounters=[];
    this.strength=0;
  }
  choose(id){
    if(this.phase!=='reward'||(id&&!this.offers.includes(id)))return;
    if(id)this.deck.push(id);
    this.finishRoom((this.drop?'異常物品「'+this.dropName+'」入手　／　':'')+(id?cards[id].name+' を獲得':'カードをスキップ'));
  }
}
if(typeof module!=='undefined')module.exports={Run,tuning,cards,pool:heroes.chain.pool,rares:heroes.chain.rares,heroes,encounters:enemyRules.encounters};

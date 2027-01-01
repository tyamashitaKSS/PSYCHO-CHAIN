'use strict';
// Data stays serializable. Runs store ids and counters, never callbacks.
const pharmacy=(()=>{
 const cardRareChance=.05;
 const cardVials=[
  ['attack_card','猛攻薬','攻撃'],['skill_card','技巧薬','スキル'],
  ['power_card','異能薬','パワー'],['colorless','無色薬','共通']
 ].map(([id,name,type])=>[id,name,
   (type==='共通'?'共通':'自分の'+type)+'カードからランダムに3枚提示。1枚選んで手札に加え、このターンのみコストを0にする',0,undefined,type]);
 const list=[
  ["blast","爆薬瓶","敵1体に25ダメージ",0],
  ["scatter","散弾瓶","敵全体に15ダメージ",0],
  ["dex","俊敏薬","戦闘終了まで敏捷＋3。カードで得るブロックが3増える",0],
  ["shield","硬化薬","12ブロックを得る",0],
  ["sustain","持続硬化薬","今と次のターン開始時に6ブロックずつ得る",0],
  ["power","増力剤","戦闘終了まで筋力＋3",0],
  ["weak","腐食液","敵1体に弱体2",0],
  ["down","弛緩剤","敵1体に脱力2",0],
  ["draw","集中薬","3枚引く",0],
  ["energy","活力薬","エネルギーを2得る",0],
  ...cardVials,
  ["thorn","反応装甲液","戦闘終了まで茨4を付与する",1],
  ["repeat","過負荷薬","このターン、次に使用する攻撃カードの発動回数を1本につき1回増やす。2本なら合計3回発動し、次のカードには持ち越さない",1],
  ["charge","蓄力薬","次の2ターンの開始時にエネルギーを2ずつ得る",1],
  ["mist","腐食霧","敵全体に弱体3",1],
  ["calm","鎮静霧","敵全体に脱力3",1],
  ["recover","回収薬","捨て札から1枚選んで手札に戻す。このターン、そのカードのコストを0にする",1],
  ["redraw","再起動薬","手札から最大3枚を選んで捨て、捨てた枚数＋2枚引く",1],
  ["flash","反射神経薬","このターンのみ敏捷＋8",1],
  ["fury","強化神経薬","このターンのみ筋力＋8",1],
  ["keep","温存薬","このターンの終了時に手札をすべて次のターンに持ち越す",1],
  ["revive","蘇生薬","HPが0になると最大HPの30％で復活し、自身の傷を全解除。端数切り上げ",2],
  ["heal","治療薬","HPを最大HPの30％分回復。端数切り上げ",2],
  ["life","生命薬","ラン終了まで最大HPを5増やし、現在HPも5増やす",2],
  ["wall","防壁薬","30ブロックを得る",2],
  ["suppress","抑制霧","このターンのみ敵全体の筋力を8下げる。敵の行動終了後に元に戻す",2],
  ["speed","加速薬","次のターンから3ターン、各ターン開始時にエネルギー＋1",2],
  ["seek","先読み薬","山札から最大2枚選んで手札に加え、このターンのみそのコストを0にする",2],
  ["polish","研磨液","現在の手札にある強化可能なカードをすべて戦闘終了まで1段階強化する",2],
  ["carry","固着薬","次のターン開始時に残ったブロックをすべて持ち越す",2],
  ["vision","予知薬","次の3ターン、各ターン開始時にカードを追加で2枚引く",2],
  ["bind","鎖錨液","敵1体に拘束10",0,"chain"],
  ["volley","連射薬","このターン鎖槍の連射数＋3、速射鎖槍を1枚手札に加える",1,"chain"],
  ["chains","鎖界薬","敵全体に拘束8。戦闘終了まで毎ターン開始時に敵全体に拘束3",2,"chain"],
  ["wound","裂傷液","敵1体に傷15",0,"blood"],
  ["beast","獣化薬","獣化し、血液＋10",1,"blood"],
  ["crimson","紅蓮薬","血液を上限まで補充し、敵全体に傷10",2,"blood"],
  ["shards","氷晶液","氷弾を2枚保留",0,"ice"],
  ["frost","極冷液","敵全体に凍結5",1,"ice"],
  ["zero","零度薬","敵1体の凍結を上限まで上げ、氷弾を2枚保留",2,"ice"],
  ["stance","陰陽薬","陰と陽を各＋3",0,"eye"],
  ["cut","開眼薬","敵1体の死線を3本切断",1,"eye"],
  ["eclipse","天眼薬","陰と陽を同時に上限まで上げ、天地開闢を保留",2,"eye"],
  ["tune","調律液","侵蝕率＋25ポイント、1枚引く",0,"alcor"],
  ["critical","臨界薬","剣技中は侵蝕率を99％に、炎技中は侵蝕率＋40ポイント",1,"alcor"],
  ["aurora","極光薬","侵蝕率＋100ポイント、エネルギー＋2",2,"alcor"],
  ["resonate","共鳴液","共鳴＋2",0,"kanade"],
  ["duet","二重奏薬","奏とシオンの追奏をそれぞれ＋3、2枚引く",1,"kanade"],
  ["finale","終曲薬","共鳴を上限まで上げ、合体技を保留",2,"kanade"],
  ["bribe","賄賂","敵1体に脱力1・弱体1。冷泉の個室で100Gに換金できる。",3]
 ].map(([id,name,desc,tier,owner,cardType],index)=>{
   const mode='blast weak down bind wound zero cut bribe'.split(' ').includes(id)?'enemy':
     'scatter mist calm suppress chains crimson frost'.split(' ').includes(id)?'area':
     'dex shield sustain power thorn flash fury heal life wall'.split(' ').includes(id)?'ally':
     id==='revive'?'auto':'self';
   return {id,name,desc,tier,owner,cardType,index,mode,price:[50,100,150][tier]};
 });
 const book=Object.fromEntries(list.map(x=>[x.id,x]));
 // Older recordings shuffled fewer bottles, consuming fewer campaign RNG draws.
 const oldList=list.filter(v=>!v.cardType);
 function poolFor(g){return g.legacyCardVialReplay||g.legacyReviveVialReplay?oldList:list}
 const places=[
  ['放棄された調剤室','棚に残る薬瓶の奥に、封印された保管庫がある。',3,
   ['薬品棚を調べる','薬瓶を2本獲得',{vials:2}],['保管庫をこじ開ける','HP −8 ／ レア薬瓶1本',{hp:-8,rare:true}],['立ち去る','何もせずに進む',{}]],
  ['怪しい調合師','「ひとつ上の品に仕立ててやろう。どの瓶を預ける？」',3,
   ['調合を依頼する','コモンかアンコモンを1本渡し、1段階上の薬瓶に交換',{trade:true}],['薬瓶を購入する','20G ／ ランダムな薬瓶1本',{gold:-20,vials:1}],['立ち去る','何もせずに進む',{}]],
  ['裏金の受け渡し','「冷泉に届けてほしいものがある。……それとも、こっちの薬が欲しいか？」',3,
   ['薬瓶を受け取る','ランダムなレア薬瓶1本',{rare:true}],['依頼を引き受ける','賄賂3本 ／ 冷泉の個室で1本100G',{bribes:true}]]
 ];
 function drawVials(g,pool,count){
   const order=g.randomOrder(pool),picks=order.slice(0,count);
   const i=picks.findIndex(v=>v.id==='revive');
   // Replace half of revive rolls with an unselected common-pool rare, even in shops.
   if(i>=0&&!g.legacyReviveVialReplay&&g.randomOrder.random()<.5){
     const other=order.slice(count).find(v=>v.tier===2&&!v.owner);
     if(other)picks[i]=other;
   }
   return picks.map(v=>v.id);
 }
 function install(Run,{cards,sharedTiers,seededOrder,steamKit,alcorKit,duetKit,combatRules}){
 Object.assign(Run.prototype,{
  enableVials(){
   this.vials={slots:Array(this.ascent>=4?2:3).fill(null),chance:40,pending:[],shop:[],serial:0};
   return this;
  },
  rollVial(tier,exclude=[]){
   const rng=this.randomOrder.random;
   if(tier==null){const n=rng();tier=n<.55?0:n<.85?1:2}
   const pool=poolFor(this).filter(v=>v.tier===tier&&!exclude.includes(v.id));
   const special=pool.find(v=>v.owner===(this.key==='koga'?'blood':this.key));
   if(rng()<.2&&special)return special.id;
   return drawVials(this,pool.filter(v=>!v.owner),1)[0];
  },
  vialLoot(count,tier){
   for(let i=0;i<count;i++)this.vials.pending.push(this.rollVial(tier));
  },
  vialAcquire(id){
   const v=this.vials;
   if(id==='rx_pouch'||id==='rx_vault')v.slots.push(...Array(id==='rx_pouch'?2:4).fill(null));
   if(id==='rx_cache'||id==='rx_vault')this.vialLoot(2);
   if(id==='rx_coupon'&&this.phase==='shop')for(const item of this.stock)if(!item.sold)item.price=this.marketPrice(item.price);
  },
  vialPrice(id){
   const v=book[id];
   return this.marketPrice(this.oldMarket?[25,40,60][v.tier]:v.price);
  },
  vialShop(){
   if(!this.oldMarket){
     const hero=this.key==='koga'?'blood':this.key;
     const pool=poolFor(this).filter(v=>v.tier<3&&(!v.owner||v.owner===hero));
     this.vials.shop=drawVials(this,pool,3);
     return;
   }
   const shop=this.vials.shop=[];
   for(let i=0;i<3;i++)shop.push(this.rollVial(null,shop));
  },
  prepareLoot(){
   const v=this.vials,boss=this.foe.kind==='boss',rng=this.randomOrder.random;
   const dropped=boss||rng()*100<v.chance+(this.elite?20:0);
   if(!boss)v.chance=Math.min(100,Math.max(10,v.chance+(dropped?-10:10)));
   const loot=v.loot={gold:this.earn,relic:this.drop,card:true,bottles:[]};
   if(dropped){
    const n=rng(),[a,b]=boss?[0,.6]:this.elite?[.45,.8]:[.65,.9];
    loot.bottles.push(this.rollVial(n<a?0:n<b?1:2));
   }
   if(this.elite&&this.owns('rx_ticket'))loot.bottles.push(this.rollVial(0));
  },
  finishLoot(skip=false){
   const v=this.vials,l=v.loot;
   if(this.phase!=='reward'||!l||v.pending.length)return;
   if(!skip&&(l.card||l.gold||l.relic||l.bottles.length))return;
   // Preserve the serial consumed by the old explicit "next" in saved replays.
   if(!skip)v.serial++;
   delete v.loot;
   this.drop=null;
   this.finishReward();
  },
  // Each action is also a replay command. Reject stale drag/selection requests.
  vial(action,team=[this]){
   const v=this.vials;
   if(!v||!action||action.serial!==v.serial||!Array.isArray(team))return false;
   const {op,i,id,target,picks}=action,{slots,loot,pending,shop}=v;
   const index=Number.isInteger(i)&&i>=0;
   const item=index&&slots[i]===id&&id&&book[id];
   const free=slots.indexOf(null),battle=this.phase==='battle';
   if(!this.hp||this.eventPick||this.guidePending||this.labPending||this.wheelPending||this.bj?.pending||this.bj?.round||this.queen?.choices.length||this.queenForge?.closing||this.queenForge?.settled||!['battle','map','event','rest','reward','shop','aliceCards','alice','kuze','itome','amane','kuon','subaru','berkano'].includes(this.phase))return false;
   switch(op){
    case 'drop':
     if(!item)return false;
     slots[i]=null;break;
    case 'cash':
     if(!item||id!=='bribe'||this.phase!=='shop')return false;
     slots[i]=null;this.gold+=100;break;
    case 'buy':
     if(this.phase!=='shop'||!index||!shop[i]||shop[i]!==id||free<0)return false;
     {const cost=this.vialPrice(id);
      if(this.gold<cost)return false;
      this.seaSpent(cost);this.gold-=cost;shop[i]=null;slots[free]=id;
      this.shopAction='purchase';this.note='「'+book[id].name+'」を入手';}
     break;
    case 'trade':
     if(this.phase!=='event'||!this.choices.some(c=>c.trade)||!item||item.tier>=2)return false;
     slots[i]=this.rollVial(item.tier+1);this.finishRoom(book[slots[i]].name+'を入手');break;
    case 'accept':case 'pass':
     if(!index||!pending[i]||pending[i]!==id)return false;
     if(op==='accept'){if(free<0)return false;slots[free]=id}
     pending.splice(i,1);break;
    case 'use':
     if(!item||item.mode==='auto'||(!battle&&!['life','heal'].includes(id)))return false;
     if(!battle&&!['map','event','rest','shop','reward'].includes(this.phase))return false;
     if(!this.applyVial(item,target,picks,team,i))return false;
     break;
    default:
     if(!loot||this.phase!=='reward')return false;
     if(op==='gold'&&loot.gold){this.gold+=loot.gold;loot.gold=0}
     else if(op==='relic'&&loot.relic&&this.acquire(loot.relic))loot.relic=null;
     else if(op==='claim'&&index&&free>=0&&loot.bottles[i]&&loot.bottles[i]===id){
      slots[free]=id;loot.bottles.splice(i,1);
     }else if(op!=='next'||pending.length)return false;
   }
   v.serial++;
   this.railEventRefresh?.();
   if(loot)this.finishLoot(op==='next');
   return true;
  },
  openVials(){
   const {slots}=this.vials;
   this.vialBattle={timers:[],str:0,dex:0,thorn:0,chain:0,repeat:0,draw:0,energy:0};
   if(this.owns('rx_sealed')&&!slots.some(Boolean))this.gainBlock(5,false);
   if(this.owns('rx_supply'))for(let i=0;i<slots.length;i++)slots[i]??=this.rollVial();
   if(this.owns('rx_collector'))this.gainBlock(2*slots.filter(Boolean).length,false);
  },
  tickVials(){
   const v=this.vialBattle;
   if(!v)return;
   v.enemy=false;
   this.thorn+=v.thorn;
   this.energy+=v.energy;
   if(v.draw)this.take(v.draw);
   v.energy=v.draw=0;
   if(v.chain)for(const e of this.enemies)if(e.hp)this.chain(e,v.chain);
   v.timers=v.timers.filter(t=>{
    if(t.kind==='draw')this.take(t.value);
    if(t.kind==='block')this.gainBlock(t.value,false);
    if(t.kind==='energy')this.energy+=t.value;
    return --t.left>0;
   });
  },
  reviveVial(){
   const i=this.vials?.slots.indexOf('revive')??-1;
   if(i<0)return false;
   this.vials.slots[i]=null;
   this.vials.serial++;
   this.personalWound=0;
   this.hp=Math.ceil(this.max*(this.owns('rx_catalyst')?6:3)/10);
   this.vialTriggers();
   this.events.push([-1,'蘇生薬','revival',this.hp,this.block]);
   return true;
  },
  vialTriggers(){
   if(this.phase==='battle')this.railVial?.();
   if(this.owns('rx_recycle'))this.gold+=10;
   if(this.owns('rx_metabolism'))this.hp=Math.min(this.max,this.hp+3);
   const v=this.vialBattle;
   if(!v||this.phase!=='battle')return;
   if(this.owns('rx_syringe'))this.gainBlock(3,false);
   if(this.owns('rx_stimulus')){if(v.enemy)v.draw++;else this.take(1)}
   if(!v.used){
    v.used=true;
    if(this.owns('rx_muscle'))this.strength+=2;
    if(this.owns('rx_nerve'))this.dexterity+=2;
    if(this.owns('rx_ampoule')){if(v.enemy)v.energy++;else this.energy++}
   }
   if(this.owns('rx_needle'))for(const e of this.enemies)if(e.hp)this.hurt(e,5,false,'effect');
  },
  vialCardOffers(i){
   const type=book[this.vials?.slots[i]]?.cardType;
   if(!type||this.phase!=='battle'||this.hand.length>=this.handLimit)return [];
   // Opening or cancelling the picker must not reroll cards or advance the run RNG.
   const order=seededOrder({state:this.seed^Math.imul(this.vials.serial+1,0x9e3779b9)^Math.imul(i+1,0x85ebca6b)});
   const pool=type==='共通'?Object.values(sharedTiers).flat():this.hero.pool
     .map(id=>this.alcor?alcorKit.form(this,id):id).filter(id=>cards[id].type===type);
   const regular=pool.filter(id=>cards[id].rarity!=='rare');
   const rare=pool.filter(id=>cards[id].rarity==='rare');
   const offers=[];
   for(let j=0;j<3;j++){
     let choices=rare.length&&order.random()<cardRareChance?rare:regular;
     // Some heroes have only two non-rare powers. Don't force a rare in slot three.
     if(!choices.length)choices=offers.map(id=>cards[id].upgrade).filter(id=>id&&cards[id].rarity!=='rare'&&!offers.includes(id));
     if(!choices.length)break;
     offers.push(choices.splice(Math.floor(order.random()*choices.length),1)[0]);
   }
   return order(offers);
  },
  applyVial({id,mode,owner,cardType},target,picks,team,i){
   const battle=this.phase==='battle',v=this.vialBattle,k=this.owns('rx_catalyst')?2:1;
   const p=mode==='ally'&&target!=null?team[target]:this;
   const e=mode==='enemy'&&Number.isInteger(target)?this.enemies?.[target]:null;
   if(owner&&owner!==(this.key==='koga'?'blood':this.key)||battle&&!v||mode==='enemy'&&(!e?.hp||e.regrowing))return false;
   if(!p?.hp||p!==this&&(!Number.isInteger(target)||battle!==(p.phase==='battle')))return false;
   if(id==='heal'&&p.hp>=p.max)return false;
   const source={seek:'draw',recover:'discard',redraw:'hand'}[id];
   const options=cardType?this.vialCardOffers(i):source&&this[source];
   if(options){
    const max=(cardType?1:{seek:2,recover:1,redraw:3}[id])*k;
    if(!Array.isArray(picks)||picks.length>max||new Set(picks).size!==picks.length||
      !Array.from(picks).every(j=>Number.isInteger(j)&&options[j]&&!steamKit.generated(options[j]))||
      source!=='hand'&&(!picks.length||this.hand.length+picks.length>this.handLimit))return false;
   }
   this.vials.slots[i]=null;
   if(battle){this.events=[];this.breakdown=[]}
   const flows=battle?[...new Set([this,p])].filter(g=>g.steam&&steamKit.open(g,'vial',id)):[];
   if(p!==this&&flows.includes(p)){p.events=[];p.breakdown=[]}
   const all=fn=>this.enemies.filter(x=>x.hp).forEach(fn);
   const hit=x=>this.hurt(x,(id==='blast'?25:15)*k,false,'effect');
   const timer=(kind,value,left)=>p.vialBattle.timers.push({kind,value:value*k,left});
   switch(cardType?'generate':id){
    case 'blast':hit(e);break;
    case 'scatter':all(hit);break;
    case 'flash':p.vialBattle.dex+=8*k;p.dexterity+=8*k;break;
    case 'dex':p.dexterity+=3*k;break;
    case 'shield':p.gainBlock(12*k,false);break;
    case 'sustain':p.gainBlock(6*k,false);timer('block',6,1);break;
    case 'power':p.strength+=3*k;break;
    case 'weak':case 'down':this.debuff(e,id,2*k);break;
    case 'draw':this.take(3*k);break;
    case 'energy':this.energy+=2*k;break;
    case 'thorn':p.thorn+=4*k;p.vialBattle.thorn+=4*k;break;
    case 'repeat':v.repeat+=k;break;
    case 'charge':timer('energy',2,2);break;
    case 'mist':case 'calm':all(x=>this.debuff(x,id==='mist'?'weak':'down',3*k));break;
    case 'generate':case 'recover':case 'seek':{
     const chosen=picks.map(j=>options[j]);
     if(source)for(const j of [...picks].sort((a,b)=>b-a)){
      const offset=j-this.draw.length+this.prepared.length;
      if(source==='draw'&&offset>=0)this.prepared.splice(offset,1);
      this.removePileCard(source,j);
     }
     for(const card of chosen){
      const slot=this.hand.length;
      this.give(card);
      if(this.hand.length===slot)continue;
      if(source==='draw')this.railSelected(slot);
      this.discounts[slot]=99;
     }
     break;
    }
    case 'redraw':
     for(const j of [...picks].sort((a,b)=>b-a)){
      this.discardCard(this.hand.splice(j,1)[0],this.handKeys[j]);
      this.handKeys.splice(j,1);this.discounts.splice(j,1);
     }
     this.cleanVHand();this.take(picks.length+2*k);break;
    case 'fury':p.strength+=8*k;p.vialBattle.str+=8*k;break;
    case 'keep':v.keep=true;break;
    case 'heal':p.hp=Math.min(p.max,p.hp+Math.ceil(p.max*3*k/10));break;
    case 'life':p.max+=5*k;p.hp+=5*k;break;
    case 'wall':p.gainBlock(30*k,false);break;
    case 'suppress':all(x=>{if(!this.blockDebuff(x,8*k))x.suppressed=(x.suppressed||0)+8*k});break;
    case 'speed':timer('energy',1,3);break;
    case 'polish':this.hand=this.hand.map(x=>cards[x].upgrade||x);break;
    case 'carry':this.fullCarry=true;break;
    case 'vision':timer('draw',2,3);break;
    case 'bind':this.chain(e,10*k);break;
    case 'volley':this.volley=Math.min(this.volleyLimit,this.volley+3*k);this.generate('reverse',k);break;
    case 'chains':all(x=>this.chain(x,8*k));v.chain+=3*k;break;
    case 'wound':if(this.koga)this.kogaWound(e,15*k);else this.addWound(e,15*k);break;
    case 'beast':this.transform();this.gainBlood(10*k);break;
    case 'crimson':this.gainBlood(20);all(x=>this.addWound(x,10*k));break;
    case 'shards':this.generate('shard',2*k);break;
    case 'frost':all(x=>this.addFrost(x,5*k));break;
    case 'zero':this.addFrost(e,combatRules.frostLimit);this.generate('shard',2*k);break;
    case 'stance':case 'eclipse':
     for(const side of ['yin','yang'])this.gainStance(side,id==='stance'?3*k:combatRules.stanceLimit);
     this.sealEclipse();break;
    case 'cut':this.lines(e).cuts+=3*k;this.stats.lineCuts+=3*k;this.syncSight();break;
    case 'tune':alcorKit.change(this,25*k);this.take(k);break;
    case 'critical':alcorKit.change(this,this.alcor.fire?40*k:99-this.alcor.invasion);break;
    case 'aurora':alcorKit.change(this,100*k);this.energy+=2*k;break;
    case 'resonate':case 'finale':
     this.duet.res=Math.min(this.resonanceLimit,this.duet.res+(id==='finale'?this.resonanceLimit:2*k));
     if(this.duet.res===this.resonanceLimit&&!this.reserve.includes(duetKit.finale))this.reserve.push(duetKit.finale);
     break;
    case 'duet':this.duet.follow=this.duet.follow.map(n=>n+3*k);this.take(2*k);break;
    case 'bribe':this.debuff(e,'weak',k);this.debuff(e,'down',k);break;
   }
   this.vialTriggers();
   for(const g of flows)steamKit.close(g);
   if(battle)this.check();
   return true;
  }
 });
 }
 return {book,list,poolFor,places,install};
})();
if(typeof module!=='undefined')module.exports=pharmacy;

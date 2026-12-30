'use strict';
// 蒸気心臓 — one battle state per run. Definition ids are not physical card ids.
function createSteam(heroes,cards){
 const tiers={basic:[],common:[],uncommon:[],rare:[]};
 const hero={name:'エリアス（アナザー）',selectionName:'エリアス・ローゼンベルク',kana:heroes.elias.kana,
  skill:'蘇生と蒸気心臓',color:'#7ae0c3',max:60,labels:['最大連鎖','ミラ攻撃'],
  hint:'毎ターン1回、捨て札から0コストで蘇生して手札と同じ効果を発動。印の条件を満たすと再利用。2連鎖でミラが追撃し、3連鎖目から筋力＋1。',
  initial:'stBolt stBolt stCloth stCloth stNeedle stNeedle stDoll stThread stHand stWall'.split(' '),
  opening:[],tiers,rares:tiers.rare};
 Object.defineProperty(heroes,'steam',{value:hero});

 // These four events are the only automatic discard triggers. Burial and
 // other effects can cause one of them without counting as triggers themselves.
 const triggers=Object.freeze({block:'ブロック獲得',mira:'ミラの攻撃',down:'脱力付与',weak:'弱体付与'});
 const phrases={hit:n=>n+'ダメージ',salvo:(n,g)=>shotDamage(g)+'×'+n+'ダメージ',all:n=>'全敵に'+n+'ダメージ',block:n=>n+'ブロック',
  mill:n=>'山札から'+n+'枚捨てる',draw:n=>n+'枚引く',boost:n=>'ミラ筋力＋'+n,
  down:n=>'脱力'+n,weak:n=>'弱体'+n,mira:()=>'ミラが攻撃',energy:n=>'エネルギー＋'+n,
  finish:n=>'今ターンの最大連鎖×'+n+'ダメージ',burst:n=>'全敵に最大連鎖×'+n+'ダメージ'};
 function describe(ops,g){return Object.entries(ops).map(([k,v])=>phrases[k](v,g)).join('。')}
 // Each pair lists the normal and upgraded values of one effect.
 let nextArt=0;
 function define(code,name,rarity,cost,hand,when,effect={},burial={},flash=null){
  if(when!=null&&!Object.hasOwn(triggers,when))throw new Error('Unknown discard trigger: '+when);
  const base='st'+code,art=nextArt++;
  tiers[rarity].push(base);
  for(const up of [false,true]){
   const val=v=>Array.isArray(v)?v[+up]:v;
   const read=o=>Object.fromEntries(Object.entries(o).map(([k,v])=>[k,val(v)]));
   const h=read(hand),grave=read(effect),bury=read(burial),id=base+(up?'+':'');
   const single=!!(h.hit||h.salvo||h.down||h.weak||h.finish),attack=!!(h.hit||h.salvo||h.all||h.finish||h.burst);
   const steam={hand:h,when,grave,bury,flash:flash==null?null:val(flash)};
   const text=[describe(h)];
   if(when)text.push('再利用（'+triggers[when]+'）'+describe(grave));
   if(Object.keys(bury).length)text.push('埋葬で'+describe(bury));
   if(flash!=null)text.push('フラッシュバック'+steam.flash+'（連鎖後）');
   cards[id]={id,name:name+(up?'＋':''),owner:'steam',type:attack?'攻撃':'スキル',cost:val(cost),
    desc:text.join('。')+'。',target:single,targetMode:single?'single':attack?'area':'self',
    rarity,steam,tune:{cost:val(cost)},art,...(up?{base}:{upgrade:base+'+'})};
  }
 }
 define('Bolt','真鍮の鋲','basic',1,{hit:[5,8],weak:1},'down',{hit:[3,5]});
 define('Cloth','継ぎ布','basic',1,{block:[6,9]},'weak',{block:[4,6]});
 define('Needle','返し針','basic',1,{salvo:[6,9]},'block',{salvo:[4,6]});
 define('Doll','泣き人形','basic',1,{hit:[5,8],down:1},'mira',{down:[1,2]});
 define('Thread','怨嗟の糸','basic',1,{down:[1,2],block:5},'down',{mira:1});
 define('Hand','墓守の手','basic',1,{mill:[2,3],block:4},'block',{mill:1});
 define('Wall','縫合防壁','basic',1,{block:[5,8]},'mira',{block:[3,4]},{block:[3,5]});
 define('Valve','加圧弁','uncommon',1,{block:[6,9]},'block',{boost:[2,3]});
 define('End','葬列の終幕','uncommon',2,{finish:[3,4]},null,{},{},0);
 define('Bell','鎮魂の鐘','common',1,{all:[5,8]},'block',{hit:[3,5]},{down:1});
 define('Ember','残り火','common',0,{hit:[3,5]},'weak',{hit:[3,5]});
 define('Spool','銅の糸巻き','common',1,{block:[4,6],draw:1},'down',{mill:1});
 define('Whistle','汽笛','common',0,{mill:1,draw:1},'down',{weak:[1,2]});
 define('Latch','棺の留め金','common',1,{hit:[7,10],mill:1},'weak',{block:[4,6]});
 define('Piston','打ち込み杭','common',1,{hit:[8,11]},'mira',{hit:[3,5]});
 define('Veil','煤のヴェール','common',1,{block:[7,10]},'down',{block:[4,6]});
 define('Clock','逆巻く時計','uncommon',0,{draw:[1,2]},'block',{draw:1});
 define('Glass','緑の霊管','uncommon',1,{mill:2,draw:[1,2]},'mira',{boost:1},{block:2});
 define('Seal','封蝋','uncommon',1,{hit:[5,8],weak:1},'weak',{down:1});
 define('Chain','連結弁','uncommon',1,{block:[7,10]},'mira',{mill:[1,2]});
 define('Echo','残響する拳','uncommon',1,{mira:1,block:[3,6]},'weak',{mira:1});
 define('Cinder','焼け残る記憶','uncommon',1,{all:[6,9]},'mira',{all:[3,5]});
 define('Gauge','赤い圧力計','rare',1,{draw:[2,3]},'mira',{energy:1});
 define('Engine','永動炉','rare',2,{boost:[3,4],mira:1},'weak',{block:[5,8]});
 define('Funeral','葬送機関','rare',2,{all:[10,14],mill:2},'weak',{mira:1,down:1});
 define('Last','最後のひと息','rare',2,{burst:[4,5]},null,{},{},1);
 define('Rose','錆びた薔薇','rare',1,{hit:[10,14],down:1},'down',{weak:1,hit:[5,8]});
 define('Pulse','二人の鼓動','rare',2,{block:[11,15],mira:1},'block',{draw:1,boost:1});
 function power(code,name,cost,values,description){
  define(code,name,'rare',cost,{},null);
  const base='st'+code;
  for(const id of [base,base+'+']){
   const c=cards[id],value=values[Number(!!c.base)];
   c.type='パワー';c.steam.power={id:base,value};c.desc=description(value);
  }
 }
 power('Guard','死者の守護',[2,1],[9,11],n=>'蘇生・再利用・フラッシュバックのたび、'+n+'ブロックを得る。');
 cards.stGuard.steamGuard=cards['stGuard+'].steamGuard=true;

 // The first 29 art indices are also used in existing saves and galleries.
 // New ink illustrations are in reading order on a separate 5 x 5 sheet.
 define('Hail','針の雨','common',1,{salvo:[5,8],weak:1},'down',{salvo:[3,5]});
 define('Fist','飛翔拳','common',1,{hit:[7,10],down:1},'mira',{hit:[4,6]});
 define('Bit','螺旋錐','common',1,{hit:[7,10],mill:1},'block',{weak:[1,2]});
 define('Mortar','携帯砲','common',1,{all:[4,6]},'block',{all:[2,3]});
 define('Maul','圧砕槌','common',2,{hit:[14,18]},'mira',{hit:[6,9]});
 define('Piercer','貫通杭','common',1,{hit:[6,9],weak:1},'weak',{hit:[4,6]});
 define('Cog','歯車盾','common',1,{block:[8,11]},'weak',{block:[5,7]});
 define('Vent','蒸気抜き','common',0,{block:[3,5],mill:1},'down',{block:[3,4]});
 define('Oil','機関油','common',0,{boost:[1,2],draw:1},'block',{boost:1});
 define('Sentry','番人人形','common',1,{mira:1,block:[3,6]},'block',{down:[1,2]});
 define('Bellows','火吹き鞴','common',0,{down:1,weak:[1,2]},'mira',{weak:1});
 define('Mask','鉄仮面','common',1,{block:[5,8],draw:1},'down',{draw:1});
 define('Chamber','回転薬室','common',1,{mill:[2,3],draw:1},'weak',{salvo:[3,5]},{block:2});

 define('Turret','双銃掃射','uncommon',1,{salvo:[8,11]},'mira',{salvo:[5,7]});
 define('Thruster','追噴拳','uncommon',2,{hit:[12,16],block:7},'weak',{hit:[6,9]});
 define('Bore','地穿ち','uncommon',1,{hit:[9,12],weak:1},'block',{hit:[5,7]});
 define('Battery','榴弾砲','uncommon',2,{all:[10,14]},'down',{all:[5,7]});
 define('Meteor','星落とし','uncommon',2,{hit:[16,21]},'mira',{hit:[8,11]});
 define('Anchor','錨杭','uncommon',1,{hit:9,block:[3,6]},'weak',{hit:[5,8]});
 define('Flywheel','はずみ車','uncommon',1,{block:[6,9],draw:1},'block',{energy:1});
 define('Lantern','弔いの灯','uncommon',1,{mill:3,block:[5,8]},'down',{boost:[2,3]},{down:1});
 define('Strings','操り糸','uncommon',1,{weak:[1,2],mira:1},'down',{mira:1});
 define('Magazine','予備弾倉','uncommon',0,{mill:2,draw:1},'weak',{salvo:[4,6]});
 define('Medal','形見の勲章','uncommon',1,{boost:[2,3],block:4},'mira',{draw:1},{block:2});
 define('Plug','起動栓','uncommon',0,{hit:[4,6],down:1},'block',{weak:[1,2]},{down:1});

 // A power is played once. Its subsequent effects never spend a card use
 // or create a fifth condition for a card in the discard pile.
 power('Twin','双心機関',[2,1],[1,1],()=> '今ターンから、毎ターンの蘇生回数＋1。');
 power('Vigil','幽灯の葬列',1,[1,2],n=>'埋葬が発動するたび、ミラの筋力＋'+n+'。その後、ミラが攻撃。');
 power('Waltz','魂の輪舞曲',2,[2,3],n=>'3連鎖以上で連鎖を終えるたび、敵全体にその連鎖数×'+n+'ダメージ。');
 power('Belt','魔弾鋳造炉',[1,0],[1,1],()=> 'ミニガンの1発ごとのダメージ＋1。蘇生・再利用にも有効。');
 power('Vow','ほどけない約束',[2,1],[1,1],()=> 'ミラが攻撃するたび、その敵に弱体1と脱力1を付与。');
 hero.pool=[...tiers.common,...tiers.uncommon,...tiers.rare];

 function powerTotal(g,id){
  let n=0;
  for(const key of g?.activePowers||[]){
   const p=cards[key]?.steam?.power;
   if(p?.id===id)n+=p.value;
  }
  return n;
 }
 function shotDamage(g){return 1+powerTotal(g,'stBelt')}

 function fresh(g){
  g.steam={strength:g.awake==='steam0'?(g.legacyAwakeningReplay?8:11):5,serial:0,pile:[],stock:[],uses:0,totalUses:0,
   source:null,channel:1,kept:null,refill:true,best:0,last:0,trace:[],fired:[],lastMira:0};
 }
 // Keep ordinary draw/discard piles as card ids for shared effects, and store the physical
 // identities alongside them. Moving a token through a shuffle must not make it fire twice.
 function token(s,id){return {id,key:++s.serial}}
 function align(s,field,ids){
  const a=s[field];
  if(a.length===ids.length&&a.every((t,i)=>t.id===ids[i]))return a;
  const rest=a.slice();
  return s[field]=ids.map(id=>{
   const index=rest.findIndex(t=>t.id===id);
   return index<0?token(s,id):rest.splice(index,1)[0];
  });
 }
 function sync(g){return align(g.steam,'pile',g.discard)}
 function discard(g,id,t){
  const pile=sync(g);
  g.discard.push(id);pile.push(t||token(g.steam,id));
 }
 function leave(g,source,i){
  const s=g.steam;
  if(source==='draw')return align(s,'stock',g.draw).splice(i,1)[0];
  const [t]=sync(g).splice(i,1);
  if(t?.key===s.kept)s.kept=null;
  return t;
 }
 function forecast(g,slots){
  const stock=align(g.steam,'stock',g.draw);
  stock.splice(stock.length-slots.length,slots.length,...slots.map(i=>stock[i]).reverse());
 }
 function toTop(g,slots){
  const s=g.steam,pile=sync(g),moved=slots.map(i=>pile[i]);
  if(moved.some(t=>t.key===s.kept))s.kept=null;
  align(s,'stock',g.draw).push(...moved);
  for(const i of slots.slice().sort((a,b)=>b-a))pile.splice(i,1);
 }
 function fromDraw(g){
  const a=align(g.steam,'stock',g.draw);
  const t=a.pop();g.draw.pop();g.prepared.pop();
  return t;
 }
 function shuffle(g,other){
  const s=g.steam,pile=sync(g);
  const kept=pile.find(t=>t.key===s.kept);
  const back=pile.filter(t=>t!==kept);
  if(!back.length&&!other.length)return false;
  const page=!!back.length&&!g.alicePageUsed&&g.owns('alicePage');
  g.prepared=[];
  const stock=other.length?align(s,'stock',g.draw):[];
  s.stock=g.randomOrder([...other.map((id,i)=>stock[i]?.id===id?stock[i]:token(s,id)),...back]);
  g.draw=s.stock.map(t=>t.id);
  s.pile=kept?[kept]:[];g.discard=s.pile.map(t=>t.id);
  s.kept=null;s.refill=true;
  if(page){g.alicePageUsed=true;g.energy++}
  return page;
 }

 // One flow per player input or timing window. A reaction is reserved as soon as
 // its condition is met; numbers are assigned only when it actually resolves.
 function open(g,source,origin=null){
  const s=g.steam;
  if(s.flow)return false;
  s.flow={source,origin,seen:{},stack:[],count:0,trace:[],fired:[]};
  return true;
 }
 function signal(g,what){
  const s=g.steam,f=s?.flow;
  if(!f||f.finishing||!Object.hasOwn(triggers,what))return;
  const pile=sync(g);
  // Oldest is pushed first. Later events push a new group above every waiting card.
  for(let i=0;i<pile.length;i++){
   const t=pile[i];
   if(f.seen[t.key]||cards[t.id]?.steam?.when!==what)continue;
   f.seen[t.key]=true;
   f.stack.push({key:t.key,id:t.id,why:what});
  }
 }
 function living(g){return g.hp>0&&g.phase==='battle'&&g.hasActiveEnemies()}
 function target(g){return g.enemies[g.target]?.hp?g.enemies[g.target]:g.enemies.find(e=>e.hp&&!e.device)||g.enemies.find(e=>e.hp)}
 function boost(g,n){
  g.steam.strength+=n;
  g.events.push([-1,'ミラ 筋力＋'+n,'strength',{steam:true,gain:n,power:g.steam.strength}]);
 }
 // Reuse captions follow the same resolved attacks as the damage preview.
 // Moon phases, vulnerability and per-target reductions can all change them.
 function strike(g,e,n,hand){
  if(!e)return 0;
  const i=g.breakdown.length;
  g.hurt(e,n,false,hand?'attack':'effect');
  return g.breakdown[i]?.attack??0;
 }
 function punch(g,auto){
  const e=target(g),s=g.steam;
  if(!living(g)||!e)return 0;
  const power=s.strength;
  g.stats.miraAttacks++;s.lastMira=power;
  const info={auto,power,count:s.flow?.count||0,target:e.i};
  g.events.push([e.i,'ミラ','steamHit',info]);
  info.attack=strike(g,e,power,false);
  if(s.flow)s.flow.trace.push({kind:'mira',...info});
  const vow=powerTotal(g,'stVow');
  if(vow&&e.hp&&living(g)){
   g.pulse('stVow');
   effects(g,{weak:vow,down:vow});
  }
  signal(g,'mira');
  return info.attack;
 }
 // Record the resolved reuse separately from the printed card and its chain
 // history. In particular a blocked debuff or an empty draw pile can yield 0.
 function effects(g,ops,hand=false,report=null){
  for(const [kind,n] of Object.entries(ops)){
   if(!g.hp)break;
   const e=target(g);
   let amount=n;
   switch(kind){
    case 'hit':case 'finish':
     amount=strike(g,e,n*(kind==='finish'?g.steam.best:1),hand);
     break;
    case 'salvo':{
     // One card, one target. Resolve each bullet against the remaining shield
     // and stop on a lethal hit, including lethal retaliation.
     const shots=[],damage=shotDamage(g);
     if(damage>1)g.pulse('stBelt');
     for(let i=0;i<n&&e?.hp&&living(g);i++){
      const start=g.events.length;
      shots.push(strike(g,e,damage,hand));
      // Relics may add their own contacts to the same card's event group.
      const hit=g.events.slice(start).find(ev=>ev[0]===e.i&&ev[2]==='hit');
      if(hit)hit.push('steamBullet');
     }
     amount=shots;
     break;
    }
    case 'all':case 'burst':{
     const attacks=[];
     for(const x of g.enemies)if(x.hp)attacks.push(strike(g,x,n*(kind==='burst'?g.steam.best:1),hand));
     amount=attacks.every(a=>a===attacks[0])?attacks[0]??0:attacks;
     break;
    }
    case 'block':{
     const before=g.block;
     g.gainBlock(n,hand);amount=g.block-before;break;
    }
    case 'mill':amount=mill(g,n);break;
    case 'draw':{
     const before=g.hand.length;
     g.take(n,'card');amount=g.hand.length-before;break;
    }
    case 'mira':amount=punch(g,false);break;
    case 'boost':boost(g,n);break;
    case 'down':case 'weak':
     amount=0;
     if(e){
      const before=e[kind];g.debuff(e,kind,n);
      amount=e[kind]-before;
      if(amount>0)g.events.push([e.i,(kind==='down'?'脱力 ':'弱体 ')+n,kind]);
     }
     break;
    case 'energy':g.energy+=n;g.events.push([-1,'エネルギー＋'+n,'strength']);break;
   }
   if(report)report[kind]=amount;
  }
 }
 function mill(g,n,refilling=false){
  const own=open(g,'mill');
  let count=0;
  while(count<n&&g.draw.length&&living(g)&&(!refilling||g.discard.length<3)){
   const t=fromDraw(g),c=cards[t.id];
   discard(g,t.id,t);count++;
   g.events.push([-1,t.id,'steamMill',{key:t.key}]);
   const burial=c?.steam?.bury;
   if(burial&&Object.keys(burial).length){
    const info={id:t.id},before=g.block,foe=target(g),down=foe?.down||0;
    g.events.push([-1,'埋葬 ・ '+c.name,'steamBury',info]);
    effects(g,burial);
    // Show the resolved amount, including block modifiers and resisted debuffs.
    if(burial.block)info.block=g.block-before;
    if(burial.down)info.down=(foe?.down||0)-down;
    // A burial is an effect printed on this particular arrival. Ordinary
    // discards, including other cards in the same batch, do not fire Vigil.
    for(const key of g.activePowers){
     const p=cards[key]?.steam?.power;
     if(p?.id==='stVigil'&&living(g)){
      g.pulse(p.id);boost(g,p.value);punch(g,false);
     }
    }
   }
   // Each arrival becomes eligible for later events, never for a past event.
   if(own||refilling)drain(g);
  }
  if(own)close(g);
  return count;
 }
 function refill(g){
  const s=g.steam;
  if(!s.refill||s.flow?.refilling||!living(g))return;
  s.refill=false;
  const own=open(g,'refill'),f=s.flow;
  f.refilling=true;
  mill(g,Math.max(0,3-g.discard.length),true);
  delete f.refilling;
  if(own)close(g);
 }
 function begin(g){
  const s=g.steam;
  s.channel=1+powerTotal(g,'stTwin');s.best=0;s.uses=0;s.last=0;s.fired=[];s.trace=[];s.lastMira=0;s.dealing=true;
  s.bonusDraw=false;
  open(g,'turn');
 }
 function hand(g,c){
  if(c.steam.power?.id==='stTwin')g.steam.channel++;
  effects(g,c.steam.hand,true);
 }
 function use(g,t){
  const s=g.steam,f=s.flow,c=cards[t.id],spec=c.steam;
  const count=++f.count,bestBefore=s.best;
  s.uses++;s.totalUses++;s.best=Math.max(s.best,count);
  g.stats.bestChain=Math.max(g.stats.bestChain,count);
  const row={kind:'card',count,id:t.id,key:t.key,why:t.why,source:f.source,origin:f.origin,target:target(g)?.i,power:s.strength};
  if(count===1)row.bestBefore=bestBefore;
  f.trace.push(row);f.fired.push(t.key);
  const event=[-1,t.id,'steamCard',row];
  g.events.push(event);
  const before=g.block,revived=t.why==='channel';
  if(revived){
   // The physical card stays in the discard pile and already counts as used.
   g.beginCardResolution(c);
   hand(g,c);
   if(c.type==='攻撃')g.firstStrike=true;
   if(c.bonusBlock)g.gainBlock(c.bonusBlock);
   if(c.tune.bonusDraw)g.take(c.tune.bonusDraw,'card');
   if(g.awake==='steam1')g.gainBlock(g.legacyAwakeningReplay?4:8,false);
  }else{
   g.skillResponse(c);
   const result={};
   effects(g,spec.grave,false,result);
   event.push(result);
  }
  notify(g,c,0,row.target,revived);
  if(g.block>before)g.events.push([-1,'+'+(g.block-before),'shield']);
  if(count===2)punch(g,true);
  if(count>=3&&g.owns('starter_steam'))boost(g,1);
  if(count===3&&g.bossPower==='AFTERGLOW')g.gainBlock(6,false);
  if(count===4&&g.awake==='steam2'&&!s.bonusDraw){
   s.bonusDraw=true;
   if(!g.legacyAwakeningReplay)g.energy++;
   g.take(1,'card');
  }
 }
 function notify(g,c,paid,aim,revived=false){
  const card={...c,cost:paid};
  if(revived)g.finishCardResolution(card,c.id,false);
  else g.cardUsed(card,c.id,c.type==='攻撃',false);
  g.useMilestones();
  g.steamAfterUse(card,paid,aim);
 }
 function drain(g){
  const s=g.steam,f=s.flow;
  if(!f||f.busy)return;
  f.busy=true;
  try{
   while(living(g)){
    // Recheck the physical card, since a draw can reshuffle the grave during a chain.
    if(!f.stack.length)break;
    const t=f.stack.pop();
    if(!sync(g).some(x=>x.key===t.key))continue;
    use(g,t);
   }
  }finally{delete f.busy}
 }
 function close(g){
  const s=g.steam,f=s.flow;
  if(!f)return;
  try{
   drain(g);
   const waltz=powerTotal(g,'stWaltz');
   if(waltz&&f.count>=3&&living(g)){
    // This is a payout for the completed flow, not another use, link or
    // flashback. A bigger record earlier in the turn is irrelevant.
    f.finishing=true;
    const id='stWaltz',damage=f.count*waltz;
    g.events.push([-1,cards[id].name,'steamPower',{id,count:f.count,damage}]);
    g.pulse(id);effects(g,{all:damage});
   }
   s.last=f.count;s.trace=f.trace;s.fired=f.fired;
   s.source=f.source;s.origin=f.origin;
  }finally{delete s.flow}
 }
 function option(g,i){
  const s=g.steam,c=cards[g.discard[i]],a=c?.steam;
  if(!s||s.flow||!a||!living(g)||g.zen?.transition||g.citySwap||g.wheelPending||g.justiceForced())return null;
  if(a.flash!=null)return s.best&&g.energy>=a.flash?{op:'flash',cost:a.flash}:null;
  return a.when&&s.channel?{op:'channel',cost:0}:null;
 }
 function action(g,x,deferEnd=false){
  if(!g.steam||!x||!Number.isInteger(x.slot)||!Number.isInteger(x.target)||!g.enemies[x.target]?.hp||
     x.turn!==g.turn||g.discard[x.slot]!==x.id)return false;
  const a=option(g,x.slot),t=g.steam.pile[x.slot];
  if(!a||a.op!==x.op||!t||x.key!==t.key||t.id!==x.id)return false;
  const s=g.steam,c=cards[t.id];g.target=x.target;g.events=[];g.breakdown=[];
  open(g,a.op,c.id);
  if(a.op==='channel'){
   s.kept=t.key;s.channel--;g.stats.channels++;
   s.flow.seen[t.key]=true;s.flow.stack.push({...t,why:'channel'});
  }else{
   s.flow.finishing=true;
   g.energy-=a.cost;
   g.discard.splice(x.slot,1);s.pile.splice(x.slot,1);
   s.uses++;s.totalUses++;
   g.events.push([-1,c.name,'steamFlash',{count:s.best,id:c.id}]);
   g.skillResponse(c);
   effects(g,c.steam.hand);notify(g,c,a.cost,x.target);g.exhaust(c.id);
  }
  close(g);
  g.finishSteamAction(deferEnd);
  return true;
 }
 function command(g,i,target=g.target){
  const a=option(g,i);if(!a)return null;
  sync(g);
  const t=g.steam.pile[i];if(!t||t.id!==g.discard[i])return null;
  return {op:a.op,slot:i,key:t.key,id:t.id,target,turn:g.turn};
 }
 return {fresh,begin,signal,open,drain,close,option,command,action,sync,leave,forecast,toTop,discard,shuffle,refill,mill,triggers,describe,hand};
}
if(typeof module!=='undefined')module.exports=createSteam;

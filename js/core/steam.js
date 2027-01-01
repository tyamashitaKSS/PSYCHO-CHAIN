'use strict';
// 蒸気心臓 — one battle state per run. Definition ids are not physical card ids.
function createSteam(heroes,cards){
 const tiers={basic:[],common:[],uncommon:[],rare:[]};
 const hero={name:'エリアス（アナザー）',selectionName:'エリアス・ローゼンベルク',kana:heroes.elias.kana,
  skill:'蘇生と蒸気心臓',color:'#7ae0c3',max:60,labels:['最大連鎖','ミラ攻撃'],
  hint:'毎ターン1回、捨て札から0コストで蘇生。印の条件で再利用し、2連鎖でミラが追撃。武器攻撃・弱体・連鎖後のフラッシュバックを組み合わせよう。',
  initial:'stBolt stBolt stCloth stNeedle stDoll stThread stHand stWall stStake stSpark'.split(' '),
  opening:[],tiers,rares:tiers.rare};
 Object.defineProperty(heroes,'steam',{value:hero});

 // These four events are the only automatic discard triggers. Burial and
 // other effects can cause one of them without counting as triggers themselves.
 const triggers=Object.freeze({block:'ブロック獲得',mira:'ミラの攻撃',down:'脱力付与',weak:'弱体付与'});
 // Weapon identity is shared with the combat animation. Only a resolved
 // attack counts, even on a card that can also apply a debuff or draw.
 const weapons=createSteam.weapons;
 // A pair can span turns. Only successful discard casts advance it.
 const flashBonus=Object.freeze({every:2,strength:2,block:5});
 const phrases={hit:n=>n+'ダメージ',salvo:(n,g)=>shotDamage(g)+'×'+n+'ダメージ',all:n=>'全敵に'+n+'ダメージ',block:n=>n+'ブロック',
  mill:n=>'山札から'+n+'枚捨てる',draw:n=>n+'枚引く',boost:n=>'ミラ筋力＋'+n,
  down:n=>'脱力'+n,weak:n=>'弱体'+n,mira:()=>'ミラが攻撃',energy:n=>'エネルギー＋'+n,
  finish:n=>'今ターンの最大連鎖×'+n+'ダメージ',burst:n=>'全敵に最大連鎖×'+n+'ダメージ',
  weakHit:n=>'弱体中なら威力＋'+n,weakBlock:n=>'弱体中ならさらに'+n+'ブロック',
  stackHit:n=>'弱体1につき威力＋'+n+'（最大＋24）',stackBlock:n=>'弱体1につき'+n+'ブロック（最大10）',
  rose:n=>'弱体3以上なら威力＋'+n,extend:n=>'既に弱体中なら弱体'+n+'、他は弱体1',
  analyze:n=>'弱体を付与する前から弱体中なら'+n+'枚、他は1枚引く',
  armedHit:n=>'今ターン武器攻撃済み2回以上で威力＋'+n,armedBlock:n=>'今ターン武器攻撃済み2回以上で'+n+'ブロック',
  chainBoost:n=>'3連鎖目以降ならさらに＋'+n,fetch:()=>'山札の上から最初の武器札を手札へ',
  generate:ids=>ids.split(' ').map(id=>'《'+cards[id].name+'》').join('と')+'を捨て札に生成'};
 function describe(ops,g){return Object.entries(ops).map(([k,v])=>phrases[k](v,g)).join('。')}
 // Preserve the original atlas order even when a card changes role.
 // Resolved effects can be zero when a shield or ward stops them.
 const isSingle=o=>['hit','salvo','down','weak','finish','weakBlock'].some(k=>Object.hasOwn(o,k));
 const isAttack=o=>!!(o.hit||o.salvo||o.all||o.finish||o.burst);
 const aim=o=>isSingle(o)?'single':isAttack(o)?'area':'self';
 function needsAim(sim){
  return sim.events.some(([, ,kind,info,resolved])=>{
   if(kind==='steamHit')return true;
   if(kind==='steamBury')return isSingle(info);
   // Only automatic reuse reports its resolved effects. Revival uses the hand face.
   return kind==='steamCard'&&resolved&&isSingle(resolved);
  });
 }
 let nextArt=0;
 function define(code,name,rarity,cost,hand,when=null,effect={},burial={},flash=null,panel=null){
  if(when!=null&&!Object.hasOwn(triggers,when))throw new Error('Unknown discard trigger: '+when);
  const base='st'+code,generated=rarity==='generated',art=generated?69+panel:nextArt++;
  if(!generated)tiers[rarity].push(base);
  for(const up of generated?[false]:[false,true]){
   const val=v=>Array.isArray(v)?v[+up]:v;
   const read=o=>Object.fromEntries(Object.entries(o).map(([k,v])=>[k,val(v)]).filter(([,v])=>v));
   const h=read(hand),grave=read(effect),bury=read(burial),id=base+(up?'+':'');
   const single=isSingle(h),attack=isAttack(h);
   const steam={hand:h,when,grave,bury,flash,canChannel:flash==null,generated,weapon:weapons[base],
    requiresChain:!!(h.finish||h.burst),once:!!grave.energy};
   if(flash!=null){
    steam.flashEffect=Object.keys(grave).length?grave:h;
    steam.flashTarget=aim(steam.flashEffect);
    steam.grave={};
   }
   const desc=[generated?'生成・残留':describe(h)];
   if(when)desc.push('再利用（'+triggers[when]+'）'+describe(grave)+(steam.once?'（毎ターン1回）':''));
   else if(steam.canChannel)desc.push('蘇生可');
   if(Object.keys(bury).length)desc.push('埋葬で'+describe(bury));
   if(flash!=null)desc.push('連鎖後、フラッシュバック'+flash+'で'+describe(steam.flashEffect)+'。廃棄');
   const paid=val(cost);
   cards[id]={id,name:name+(up?'＋':''),owner:'steam',type:attack?'攻撃':'スキル',cost:paid,
    desc:desc.join('。')+'。',target:single,targetMode:aim(h),
    rarity,steam,tune:{cost:paid},art,...(generated?{temporary:true}:up?{base}:{upgrade:base+'+'})};
  }
 }
 // Tokens have an independent illustration slot and never enter a reward tier.
 define('Powder','火薬玉','generated',0,{hit:4},null,{},{},0,0);
 define('Patch','端切れ','generated',0,{block:4},null,{},{},0,1);
 define('Crack','ひび割れ','generated',0,{weak:1},null,{},{},0,2);
 define('Ammo','残弾','generated',0,{salvo:3},null,{},{},0,3);

 define('Bolt','真鍮の鋲','basic',1,{hit:[5,8],weak:1});
 define('Cloth','継ぎ布','basic',1,{block:[6,9]},'weak',{block:[4,6]});
 define('Needle','返し針','basic',1,{salvo:[6,9]},'block',{salvo:[4,6]});
 define('Doll','泣き人形','basic',1,{hit:[5,8],down:1},'mira',{down:[1,2]});
 define('Thread','怨嗟の糸','basic',1,{down:1,block:[5,8]});
 define('Hand','墓守の手','basic',1,{mill:[2,3],block:5});
 define('Wall','縫合防壁','basic',1,{block:[7,10]},null,{},{block:[3,5]});
 define('Valve','加圧弁','uncommon',1,{block:[6,9]},'block',{boost:1,chainBoost:[1,2]});
 define('End','葬列の終幕','uncommon',2,{finish:[3,4]},null,{},{},0);
 define('Bell','鎮魂の鐘','common',1,{all:[5,8]},'block',{hit:[3,5]},{down:1});
 define('Ember','残り火','common',0,{hit:[3,5]},null,{hit:[4,6]},{},0);
 define('Spool','銅の糸巻き','common',1,{block:[4,6],draw:1},'down',{mill:[1,2]});
 define('Whistle','汽笛','common',0,{mill:2,down:1},'down',{weak:[1,2]});
 define('Latch','棺の留め金','common',1,{hit:[7,10],mill:1},'weak',{block:[4,6]});
 define('Piston','打ち込み杭','common',1,{hit:[8,11]},'mira',{hit:[3,5]});
 define('Veil','煤のヴェール','common',1,{block:[6,9]},null,{block:[5,7]},{},0);
 define('Clock','逆巻く時計','uncommon',1,{draw:[2,3]},'block',{draw:1});
 define('Glass','緑の霊管','uncommon',1,{mill:[2,3],generate:'stCrack'},null,{},{block:[2,4]});
 define('Seal','封蝋','uncommon',1,{hit:[5,8],extend:3});
 define('Chain','連結弁','uncommon',1,{block:[7,10],mill:1},'mira',{mill:[1,2],down:1});
 define('Echo','残響する拳','uncommon',1,{mira:1,block:[3,6]},'weak',{mira:1});
 define('Cinder','焼け残る記憶','uncommon',1,{all:[6,9]},null,{all:[4,6]},{},0);
 define('Gauge','赤い圧力計','rare',1,{draw:[2,3]},'mira',{energy:1});
 define('Engine','永動炉','rare',2,{boost:[3,4],mira:1},'weak',{block:[5,8]});
 define('Funeral','葬送機関','rare',2,{all:[10,14],mill:2},'weak',{mira:1,down:1});
 define('Last','最後のひと息','rare',2,{burst:[4,5]},null,{},{},1);
 define('Rose','錆びた薔薇','rare',1,{hit:[10,14],down:1},'down',{weak:1,hit:[5,8],rose:4});
 define('Pulse','二人の鼓動','rare',2,{block:[11,15],mira:1},'block',{draw:1,boost:1});
 function power(code,name,cost,values,description,rarity='rare'){
  define(code,name,rarity,cost,{});
  const base='st'+code;
  for(const id of [base,base+'+']){
   const c=cards[id],value=values[Number(!!c.base)];
   c.type='パワー';c.steam.canChannel=false;c.steam.power={id:base,value};c.desc=description(value);
  }
 }
 power('Guard','死者の守護',[2,1],[9,11],n=>'蘇生・再利用・フラッシュバックのたび、'+n+'ブロック。生成札は'+(n===9?2:3)+'ブロック。');
 cards.stGuard.steamGuard=cards['stGuard+'].steamGuard=true;

 define('Hail','針の雨','common',1,{salvo:[5,8],weak:1},'down',{salvo:[3,5]});
 define('Fist','飛翔拳','common',1,{hit:[7,10],down:1},'mira',{hit:[4,6]});
 define('Bit','螺旋錐','common',1,{hit:[7,10],mill:1},'block',{weak:[1,2]});
 define('Mortar','携帯砲','common',1,{all:[4,6]},'block',{all:[2,3]});
 define('Maul','圧砕槌','common',2,{hit:[14,18],armedBlock:[4,6]});
 define('Piercer','貫通杭','common',1,{hit:[6,9],weakHit:5,weak:1});
 define('Cog','歯車盾','common',1,{block:[6,9],weakBlock:5});
 define('Vent','蒸気抜き','common',0,{block:[3,5],mill:1},'down',{block:[3,4]});
 define('Oil','機関油','common',0,{boost:[1,2]},null,{draw:1,boost:[0,1]},{},0);
 define('Sentry','番人人形','common',1,{mira:1,block:[3,6]},'block',{down:[1,2]});
 define('Bellows','火吹き鞴','common',0,{down:1,weak:[1,2]});
 define('Mask','鉄仮面','common',1,{block:[5,8],mill:2},null,{down:[1,2]},{},0);
 define('Chamber','回転薬室','common',1,{mill:[2,3],draw:1},'weak',{salvo:[3,5]},{block:2});

 define('Turret','双銃掃射','uncommon',1,{salvo:[8,11]},'mira',{salvo:[5,7]});
 define('Thruster','追噴拳','uncommon',2,{hit:[12,16],block:7},'weak',{hit:[6,9]});
 define('Bore','地穿ち','uncommon',1,{hit:[9,12],weak:1},'block',{hit:[5,7],weakHit:3});
 define('Battery','榴弾砲','uncommon',2,{all:[10,14]},null,{all:[7,10]},{},1);
 define('Meteor','星落とし','uncommon',2,{hit:[16,21],armedHit:6});
 define('Anchor','錨杭','uncommon',1,{hit:[8,11],stackBlock:2});
 define('Flywheel','はずみ車','uncommon',1,{block:[6,9],draw:1},'block',{energy:1});
 define('Lantern','弔いの灯','uncommon',1,{mill:3,block:[5,8]},'down',{boost:[1,2]},{down:1});
 define('Strings','操り糸','uncommon',1,{weak:[1,2],mira:1},'down',{mira:1});
 define('Magazine','予備弾倉','uncommon',[1,0],{mill:2,fetch:1},'weak',{salvo:4});
 define('Medal','形見の勲章','uncommon',1,{boost:[2,3],block:4},null,{block:[5,8],boost:1},{},0);
 define('Plug','起動栓','uncommon',0,{hit:[4,6],down:1},'block',{weak:[1,2]},{down:1});

 power('Twin','双心機関',[2,1],[1,1],()=> '今ターンから、毎ターンの蘇生回数＋1。');
 power('Vigil','幽灯の葬列',1,[1,2],n=>'埋葬が発動するたび、ミラの筋力＋'+n+'。その後、ミラが攻撃。');
 power('Waltz','魂の輪舞曲',2,[2,3],n=>'3連鎖以上で連鎖を終えるたび、敵全体にその連鎖数×'+n+'ダメージ。武器攻撃の対象外。');
 power('Belt','魔弾鋳造炉',[1,0],[1,1],()=> 'ミニガンの弾1発につき威力＋1。再利用・フラッシュバック・追加攻撃にも有効。');
 power('Vow','ほどけない約束',[2,1],[1,1],()=> 'ミラが攻撃するたび、その敵に弱体1と脱力1を付与。');

 define('Stake','試作杭','basic',1,{hit:[6,8],weakHit:[3,4]});
 define('Spark','記憶の火花','basic',1,{hit:[5,7]},null,{hit:[4,6]},{},0);
 define('Gouge','傷口を抉る','common',1,{hit:[6,8],weakHit:[8,10]});
 define('Analyze','破損解析','common',1,{weak:1,analyze:2,block:[0,4]});
 define('Gather','残響採取','common',1,{hit:[5,8],generate:'stPowder'});
 define('Mend','繕いの記憶','common',1,{block:[5,8],generate:'stPatch'});
 power('Drive','過剰駆動',[1,0],[1,1],()=> '各ターン武器攻撃3回ごとに、その攻撃をもう一度行う。重複なし。','uncommon');
 define('Dismantle','解体作業','uncommon',2,{hit:[8,12],stackHit:4});
 define('Box','思い出の小箱','uncommon',1,{generate:'stPowder stPatch',block:[0,4]});
 power('Encore','再演の合図',[1,0],[1,1],()=> '各ターン最初の蘇生後、《残弾》を1枚捨て札に生成。重複なし。','uncommon');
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
   weapons:0,generated:0,flashCount:0,channeled:false,source:null,channel:1,kept:null,refill:true,best:0,last:0,trace:[],fired:[],lastMira:0};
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
 function generated(id){return !!cards[id]?.steam?.generated}
 function normalCount(g){return g.discard.reduce((n,id)=>n+Number(!generated(id)),0)}
 function generate(g,ids){
  for(const id of ids.split(' ')){
   discard(g,id);
   g.steam.generated=(g.steam.generated||0)+1;
   g.events.push([-1,'生成 ・ '+cards[id].name,'strength']);
  }
 }
 function discard(g,id,t){
  const pile=sync(g);
  g.discard.push(id);pile.push(t||token(g.steam,id));
 }
 function leave(g,source,i){
  const s=g.steam;
  const [t]=(source==='draw'?align(s,'stock',g.draw):sync(g)).splice(i,1);
  // Draw and recovery assign new hand keys. Keep a spent energy card's
  // physical identity across a trip through the hand in the same turn.
  if(t?.spent===g.turn)(s.returning??=[]).push(t);
  if(t?.key===s.kept)s.kept=null;
  return t;
 }
 function trackHand(g,id){
  const s=g.steam,i=s.returning.findIndex(t=>t.id===id);
  if(i>=0)(s.spentHand??={})[g.cardSerial]=s.returning.splice(i,1)[0];
  if(!s.returning.length)delete s.returning;
 }
 function fromHand(g,id,key){
  const s=g.steam,t=s.spentHand?.[Math.abs(key)];
  if(t?.id!==id)return;
  delete s.spentHand[Math.abs(key)];
  return t;
 }
 function forecast(g,slots){
  const stock=align(g.steam,'stock',g.draw);
  stock.splice(stock.length-slots.length,slots.length,...slots.map(i=>stock[i]).reverse());
 }
 // Move the same physical token as the card, including any spent marker.
 function bottom(g,source,i){
  const s=g.steam,stock=align(s,'stock',g.draw);
  const [t]=(source==='draw'?stock:sync(g)).splice(i,1);
  if(t.key===s.kept)s.kept=null;
  stock.unshift(t);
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
  const back=pile.filter(t=>t!==kept&&!generated(t.id));
  if(!back.length&&!other.length)return false;
  const page=!!back.length&&!g.alicePageUsed&&g.owns('alicePage');
  g.prepared=[];
  const stock=other.length?align(s,'stock',g.draw):[];
  s.stock=g.randomOrder([...other.map((id,i)=>stock[i]?.id===id?stock[i]:token(s,id)),...back]);
  g.draw=s.stock.map(t=>t.id);
  s.pile=pile.filter(t=>t===kept||generated(t.id));g.discard=s.pile.map(t=>t.id);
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
   if(t.spent===g.turn||f.seen[t.key]||cards[t.id]?.steam?.when!==what)continue;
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
 function punch(g,auto,flash=false){
  const e=target(g),s=g.steam;
  if(!living(g)||!e)return 0;
  const power=s.strength;
  g.stats.miraAttacks++;s.lastMira=power;
  const info={auto,power,count:s.flow?.count||0,target:e.i};
  if(flash)info.flash=true;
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
 function attack(g,c,kind,n,e,hand){
  const area=kind==='all'||kind==='burst',s=g.steam;
  const targets=area?g.enemies.filter(x=>x.hp):[e];
  if(!e||!living(g))return 0;
  const damage=n*((kind==='finish'||kind==='burst')?s.best:1);
  function fire(){
   if(kind!=='salvo'){
    const attacks=[];
    for(const x of targets)if(x.hp&&living(g))attacks.push(strike(g,x,damage,hand));
    return attacks.every(a=>a===attacks[0])?attacks[0]??0:attacks;
   }
   // One card, one target. Resolve each bullet against the remaining shield
   // and stop on a lethal hit, including lethal retaliation.
   const shots=[],bullet=shotDamage(g);
   if(bullet>1)g.pulse('stBelt');
   for(let i=0;i<n&&e?.hp&&living(g);i++){
    const start=g.events.length;
    shots.push(strike(g,e,bullet,hand));
    // Relics may add their own contacts to the same card's event group.
    const hit=g.events.slice(start).find(ev=>ev[0]===e.i&&ev[2]==='hit');
    if(hit)hit.push('steamBullet');
   }
   return shots;
  }
  const weapon=c?.steam?.weapon;
  if(weapon)s.weapons=(s.weapons||0)+1;
  const result=fire();
  // Repeat only the attack, with its original target(s), payload and modifiers.
  if(weapon&&s.weapons%3===0&&powerTotal(g,'stDrive')&&living(g)&&targets.some(x=>x.hp)){
   g.pulse('stDrive');
   g.events.push([-1,'過剰駆動','steamRepeat',{id:c.id,count:s.weapons}]);
   fire();
  }
  return result;
 }
 function fetchWeapon(g){
  const slot=g.draw.findLastIndex(id=>cards[id]?.steam?.weapon);
  if(slot<0||g.hand.length>=g.handLimit)return 0;
  const offset=slot-g.draw.length+g.prepared.length;
  if(offset>=0)g.prepared.splice(offset,1);
  g.give(g.removePileCard('draw',slot));
  return 1;
 }
 function effects(g,ops,hand=false,report=null,c=null){
  const foe=target(g),weak=foe?.weak||0,armed=g.steam.weapons>=2;
  for(let [kind,n] of Object.entries(ops)){
   if(!g.hp)break;
   const e=target(g);
   // Sample weakness before the card's own application, except for Rose,
   // whose attack explicitly follows the new stack.
   switch(kind){
    case 'hit':
     if(weak)n+=ops.weakHit||0;
     if(armed)n+=ops.armedHit||0;
     if(e?.weak>=3)n+=ops.rose||0;
     n+=Math.min(24,weak*(ops.stackHit||0));break;
    case 'block':if(weak)n+=ops.weakBlock||0;break;
    case 'stackBlock':kind='block';n=Math.min(10,weak*n);if(!n)continue;break;
    case 'armedBlock':if(!armed)continue;kind='block';break;
    case 'extend':kind='weak';if(!weak)n=1;break;
    case 'analyze':kind='draw';if(!weak)n=1;break;
    case 'boost':if(g.steam.flow?.count>=3)n+=ops.chainBoost||0;break;
    case 'weakBlock':case 'weakHit':case 'stackHit':case 'armedHit':case 'rose':case 'chainBoost':continue;
   }
   let amount=n;
   switch(kind){
    case 'hit':case 'finish':case 'salvo':case 'all':case 'burst':
     amount=attack(g,c,kind,n,e,hand);break;
    case 'block':{
     const before=g.block;
     g.gainBlock(n,hand);amount=g.block-before;break;
    }
    case 'fetch':amount=fetchWeapon(g);break;
    case 'generate':generate(g,n);break;
    case 'mill':amount=mill(g,n);break;
    case 'draw':{
     const before=g.hand.length;
     g.take(n,'card');amount=g.hand.length-before;break;
    }
    case 'mira':amount=punch(g,false);break;
    case 'boost':boost(g,n);break;
    case 'down':case 'weak':
     amount=0;
     if(e&&e===foe){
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
  while(count<n&&g.draw.length&&living(g)&&(!refilling||normalCount(g)<3)){
   const t=fromDraw(g),c=cards[t.id];
   discard(g,t.id,t);count++;
   // A draw can refill immediately after a card mills the last of the deck.
   g.events.push([-1,t.id,'steamMill',{key:t.key,first:count===1}]);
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
  mill(g,Math.max(0,3-normalCount(g)),true);
  delete f.refilling;
  if(own)close(g);
 }
 function begin(g){
  const s=g.steam;
  s.channel=1+powerTotal(g,'stTwin');s.best=0;s.uses=0;s.last=0;s.fired=[];s.trace=[];s.lastMira=0;s.dealing=true;
  s.bonusDraw=false;s.weapons=0;s.channeled=false;
  delete s.spentHand;delete s.returning;
  open(g,'turn');
 }
 function hand(g,c){
  if(c.steam.power?.id==='stTwin')g.steam.channel++;
  effects(g,c.steam.hand,true,null,c);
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
   if(spec.once)sync(g).find(x=>x.key===t.key).spent=g.turn;
   effects(g,spec.grave,false,result,c);
   event.push(result);
  }
  notify(g,c,0,row.target,revived);
  if(revived&&!s.channeled){
   s.channeled=true;
   if(powerTotal(g,'stEncore')){g.pulse('stEncore');generate(g,'stAmmo')}
  }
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
  g.supportCard(card,paid);
  g.steamAfterUse(card,paid,aim);
 }
 function drain(g){
  const s=g.steam,f=s.flow;
  if(!f||f.busy)return;
  f.busy=true;
  try{
   while(living(g)){
    // Recheck the physical card, since a draw can reshuffle the grave during a chain.
    if(!f.stack.length||g.labCardsFull(g.resolvingCard?1:0))break;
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
  if(!s||s.flow||!a||!living(g)||g.labCardsFull()||g.zen?.transition||g.citySwap||g.wheelPending||g.justiceForced())return null;
  if(a.flash!=null)return s.best&&g.energy>=a.flash?{op:'flash',cost:a.flash}:null;
  return a.canChannel&&s.channel?{op:'channel',cost:0}:null;
 }
 function flashback(g,c,paid,aim){
  const s=g.steam;
  // Keep the bonus in the same finishing flow. Shield, Mira and Vow
  // must not queue reactions, pay a second use or extend the chain.
  s.flow.finishing=true;
  g.energy-=paid;
  s.uses++;s.totalUses++;
  if(!g.legacySteamFlashReplay)s.flashCount=(s.flashCount??0)+1;
  const info={count:s.best,id:c.id,flashCount:s.flashCount};
  g.events.push([-1,c.name,'steamFlash',info]);
  g.skillResponse(c);
  effects(g,c.steam.flashEffect,false,null,c);
  if(s.flashCount&&s.flashCount%flashBonus.every===0&&!g.legacySteamFlashReplay&&living(g)){
   boost(g,flashBonus.strength);
   const before=g.block;
   g.gainBlock(flashBonus.block,false);
   info.bonusBlock=g.block-before;
   punch(g,true,true);
  }
  notify(g,c,paid,aim);
  g.exhaust(c.id);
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
   g.discard.splice(x.slot,1);s.pile.splice(x.slot,1);
   flashback(g,c,a.cost,x.target);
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
 return {weapons,flashBonus,generated,fromHand,trackHand,powerTotal,fresh,begin,signal,open,drain,close,option,command,action,sync,leave,forecast,toTop,bottom,discard,shuffle,refill,mill,triggers,describe,hand,needsAim};
}
createSteam.weapons=Object.freeze({
  stFuneral:'rocket',stRose:'drill',stLast:'cannon',
  stAmmo:'minigun',stNeedle:'minigun',stHail:'minigun',stChamber:'minigun',stTurret:'minigun',stMagazine:'minigun',
  stFist:'hook',stThruster:'hook',stBit:'auger',stBore:'auger',
  stMortar:'shell',stBattery:'shell',
  stStake:'pile',stPiston:'pile',stPiercer:'pile',stAnchor:'pile',stMaul:'hammer',stMeteor:'hammer',stEnd:'hammer'
 });
if(typeof module!=='undefined')module.exports=createSteam;

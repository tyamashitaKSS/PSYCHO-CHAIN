'use strict';
// アルコル（アナザー） — the blade's chain survives retention, turn counters do not.
function createRime(heroes,cards,{frostLimit,frostMultiplier,remainingFrost}){
 const tiers={basic:[],common:[],uncommon:[],rare:[],generated:[]};
 const hero={
  name:'アルコル（アナザー）',selectionName:'アルコル',kana:'ALCOR',color:'#81e5ff',
  skill:'氷閃剣・凍結・一閃',max:heroes.alcor.max,labels:['最大連撃','極光反転'],
  hint:'最後の氷閃剣は極光反転に変化。剣を鍛えて連打し、凍結した敵に剣を降らせ、保留した反転の最終段に光を蓄える。',
  initial:'riStart riStart riCoat riCoat riCoat riGuard riGuard riGuard riLead riCatch'.split(' '),
  opening:[],tiers,rares:tiers.rare
 };
 Object.defineProperty(heroes,'rime',{value:hero});
 const slash='riSlash',finish='riFinish',free='riFree';
 const bladeDamage=5;
 const atk='攻撃',skill='スキル',power='パワー';
 let rarity='basic',path='基本',art=0;
 // Each definition supplies the same values to the printed and combat effects.
 function card(code,name,type,cost,values,describe,flags={}){
  const root='ri'+code;
  tiers[rarity].push(root);
  for(const plus of rarity==='generated'?[false]:[false,true]){
   const id=root+(plus?'+':''),read=x=>Array.isArray(x)?x[+plus]:x;
   const value=read(values),price=read(cost),target=flags.target??(type===atk&&!flags.area);
   cards[id]={id,name:name+(plus?'＋':''),owner:'rime',rarity,type,cost:price,tune:{cost:price},
    target,targetMode:target?'single':type===atk||flags.area?'area':'self',art,rime:code,path,value,
    desc:describe(value,plus)+(flags.exile?'廃棄。':''),...flags,
    ...(flags.ethereal&&plus?{ethereal:false}:{}),
    ...(rarity==='generated'?{temporary:true}:plus?{base:root}:{upgrade:root+'+'})};
  }
  art++;
 }
 const area={area:true},oneUse={exile:true};
 const bladeText=(held,discarded)=>'氷閃剣を'+(discarded?
   (held?'手札に'+held+'枚、':'')+'捨て札に'+discarded+'枚':held+'枚')+'生成';
 const make=n=>bladeText(n,0)+'。';
 const hit=n=>n+'ダメージ。',guard=n=>n+'ブロック。';
 const useGoal={Dance:2,Twin:2,Grip:2,Vent:2,Wave:2};
 const used=code=>'このターンに氷閃剣を'+useGoal[code]+'枚以上使っていれば、';
 const lastBlade='手札に残った最後の氷閃剣は極光反転に変わる。';
 const slashText=n=>hit(n)+lastBlade+'ターン終了時に廃棄。';
 const traceText=n=>'氷閃剣で攻撃するたび凍結'+n+'。多段でも敵1体につき1回。';
 const standBonus=n=>'狙った敵の頭上にある氷閃剣1本につき、ダメージとブロックが各＋'+n+'。';
 const needsFinish='手札に極光反転が必要。';
 const gripBonus=n=>n===2?'生成もドローも2枚ずつ。':'引く枚数が2枚に増える。';
 card('Start','始動斬',atk,1,[3,6],n=>hit(n)+make(1));
 card('Coat','大剣氷装',skill,1,[2,3],make);
 card('Guard','剣身防御',skill,1,[7,10],guard);
 // Keep zero-cost cantrips out of the reshuffle until the turn ends.
 const delayed={discardAtEnd:true};
 card('Lead','先駆け',skill,0,[5,8],n=>'1枚引く。このターン、次の極光反転の最終段の威力＋'+n+'。',delayed);
 card('Catch','鍔受け',skill,1,[6,9],n=>guard(n)+'1枚引く。');
 rarity='generated';
 const bladeAttribute={attribute:'氷閃剣'};
 const reversalStep=4,reversalCap=16;
 const reversalRule='毎ターン初回は最終段とブロックに＋'+reversalStep+'×反転回数（最大＋'+reversalCap+'）。';
 card('Slash','氷閃剣',atk,0,bladeDamage,slashText,{...bladeAttribute,ethereal:true});
 card('Finish','極光反転',atk,0,bladeDamage,n=>'保留。'+n+'ダメージ×（連撃数＋1）。4ブロック。連撃終了。'+reversalRule,{...bladeAttribute,keep:true});
 // An ephemeral copy of the basic, never a separate reward or upgrade.
 cards[free]={...cards.riCoat,id:free,cost:0,tune:{cost:0},temporary:true,rarity:'generated',
  upgrade:undefined,desc:make(2)+'ターン終了時に消滅。'};

 // Keep the original reward order, artwork and save IDs when a card changes path.
 const heaveDamage=4,heaveRefund=2,cloudBlades=3,clashFrost=2,raiseLimit=2;
 const returnEnergy='エネルギー'+heaveRefund+'が戻る。';
 const heaveText=(hit,times,ready)=>'敵1体に'+hit+'ダメージ×'+times+'回。'+(ready?'':'手札に極光反転があれば、')+returnEnergy;
 const aim={target:true};
 const orbitText=n=>'敵1体に凍結'+n+'。その敵の頭上に氷閃剣を'+n+'本生成。';
 const chillFrost=plus=>plus?5:3,canopyBlades=plus=>plus?7:5;
 const spiralDamage=2;
 const visorText=n=>'手札を好きな枚数廃棄。1枚につき敵全体に'+hit(n)+'自身を';
 const cleaveText='手札を3枚まで廃棄し、廃棄した枚数分のエネルギーを得る。';
 const heartText=n=>'敵全体に凍結'+n+'を付与し、'+make(n)+'手札に入らない分は捨て札へ。';
 // Self-frost is read once at play time, including bonuses stored for later.
 const blockPerFrost=4,braceBonus=4;
 const frostGuard=frost=>frost*blockPerFrost;
 const frostGuardNote=frost=>frost?'自己凍結分の＋'+frostGuard(frost)+'込み。':'自己凍結1につきブロック＋'+blockPerFrost+'。';
 const frostGuardText=(block,frost)=>guard(block)+frostGuardNote(frost);
 const courseText=(block,frost)=>frostGuardText(block,frost)+'2枚引いてから、手札を1枚捨てる。';
 const braceText=(block,frost,ready)=>guard(block)+(ready?'手札の氷閃剣による＋'+braceBonus+'込み。':'手札に氷閃剣があればさらに＋'+braceBonus+'。')+frostGuardNote(frost);
 const parryText=(bonus,frost)=>'1枚引く。このターン、次の極光反転の基本ブロック＋'+bonus+'。'+
   (frost?frostGuardNote(frost):'使用時の自己凍結1につきさらに＋'+blockPerFrost+'。');
 const plateText=(block,frost)=>'使用時と次の自分のターン開始時に、それぞれ'+guard(block)+
   (frost?frostGuardNote(frost):'使用時の自己凍結1につき各＋'+blockPerFrost+'。');
 path='共通';rarity='common';
 card('Sweep','大剣一掃',atk,1,[6,9],n=>'敵全体に'+hit(n)+make(1),area);
 card('Spare','予備外装',skill,1,[8,11],n=>guard(n)+make(1),{path:'氷閃剣'});
 card('Course','軌道修正',skill,1,[6,9],n=>courseText(n),{pick:'dash'});
 card('Pommel','柄頭の一突き',atk,1,[7,10],n=>hit(n)+'攻撃した敵に弱体1。');
 card('Heave','振りかぶり',atk,2,[4,5],n=>heaveText(heaveDamage,n,false),{path:'一閃'});
 card('Clash','鍔迫り合い',skill,1,[8,11],n=>guard(n)+orbitText(clashFrost),{...aim,path:'凍結'});
 card('Brace','緩衝姿勢',skill,1,[8,11],n=>braceText(n));
 rarity='uncommon';
 card('Ground','足場を割る',atk,1,[8,11],n=>'敵全体に'+n+'ダメージと脱力1。',area);
 card('Momentum','過冷却',skill,1,[3,4],n=>'手札から他のカードを1枚廃棄し、エネルギー'+n+'を得る。',{pick:'scrap'});
 card('Parry','受け太刀',skill,0,[6,9],n=>parryText(n),delayed);
 card('Plate','二層の胸甲',skill,1,[7,10],n=>plateText(n));
 rarity='rare';
 card('Horizon','地平を断つ',power,[2,1],2,n=>'氷閃剣が敵全体を攻撃する。氷閃剣で攻撃したとき凍結'+n+'付与。');
 card('Visor','氷葬',atk,0,[7,9],visorText,{...area,pick:'bury',exile:true});
 card('Heart','凍てつく心臓',power,1,[2,3],n=>'使用時と自分のターン開始時に、'+heartText(n));

 path='氷閃剣';rarity='common';
 card('Dance','霧氷の舞',skill,1,[3,4],n=>make(2)+used('Dance')+'生成枚数が'+n+'枚に増える。');
 card('Vent','排気噴射',skill,1,[6,10],n=>guard(n)+used('Vent')+'2枚引く。');
 card('Twin','二の振り',atk,1,[5,7],n=>n+'ダメージ×2。'+used('Twin')+make(1));
 card('Grip','柄を握り直す',skill,1,[1,2],n=>make(1)+'1枚引く。'+used('Grip')+gripBonus(n));
 rarity='uncommon';
 card('Engine','加速炉',power,1,[3,2],n=>'毎ターン、氷閃剣の使用数が'+n+'枚になったとき、コスト0の大剣氷装を1枚得る。');
 card('Polish','多層研磨',power,1,[3,5],n=>'氷閃剣の威力＋'+n+'。');
 card('Spiral','砕片の渦',atk,1,[7,10],n=>'敵全体に'+hit(n)+'手札と敵の頭上の氷閃剣1本につき、さらに敵全体に'+hit(spiralDamage),area);
 card('Wave','剣圧放射',atk,1,[9,13],n=>hit(n)+used('Wave')+make(2));
 card('Pressure','炉圧調整',skill,0,[2,1],n=>'このターンに氷閃剣を'+n+'枚以上使うと使用可能。エネルギー1を得て、2枚引く。',oneUse);
 rarity='rare';
 card('Chime','蒼い剣鳴',power,1,[6,8],n=>'氷閃剣を1枚使うたび、ランダムな敵に'+hit(n));
 card('Arsenal','空を埋める剣群',atk,2,bladeDamage,(n,p)=>(p?'保留。':'')+'敵1体に'+n+'ダメージ×氷閃剣の生成数。この戦闘で手札・捨て札・敵の頭上に作った分を数える。',bladeAttribute);
 cards['riArsenal+'].keep=true;
 card('Torrent','止まらぬ剣勢',power,1,[3,5],n=>'氷閃剣を1枚使うたびに'+make(1)+'毎ターン'+n+'回まで。');

 path='凍結';rarity='common';
 card('Orbit','宙に並ぶ剣',skill,1,[3,5],orbitText,aim);
 card('Raise','天に掲げる',skill,0,[5,8],n=>'手札の氷閃剣を'+raiseLimit+'枚まで敵1体の頭上に移す。'+guard(n),{...aim,pick:'rimeRaise'});
 card('Chill','凍圧斬',atk,1,[7,10],(n,p)=>'敵全体に'+hit(n)+'攻撃と落下の後、敵全体に凍結'+chillFrost(p)+'。',area);
 card('Shelf','氷棚の陰',skill,1,[6,9],(n,p)=>guard(n)+'敵1体に凍結'+chillFrost(p)+'。',aim);
 rarity='uncommon';
 card('Trace','霜痕',power,1,[2,3],n=>traceText(n)+'使用時に'+make(2));
 card('Disarm','武器弾き',atk,1,[9,13],n=>'敵全体に'+hit(n)+'攻撃開始時に頭上に氷閃剣があった敵には、さらに脱力2。',area);
 card('Linger','斬り残す刃',atk,1,[8,12],n=>'敵全体に'+hit(n)+'攻撃と落下の後、生き残った敵の頭上に氷閃剣を2本ずつ生成。',area);
 card('Cloud','雲間の剣列',skill,1,[3,5],n=>'敵全体に凍結'+n+'。各敵の頭上に氷閃剣を'+cloudBlades+'本ずつ生成。',area);
 card('Sight','落下点の見極め',skill,1,[7,10],n=>guard(n)+'頭上に氷閃剣がある敵が1体でもいれば、2枚引く。');
 rarity='rare';
 card('Stand','不退の剣',atk,2,[3,4],n=>'16ダメージ。8ブロック。'+standBonus(n));
 card('Canopy','崩れる天蓋',atk,2,[12,16],(n,p)=>'敵全体の頭上に氷閃剣を'+canopyBlades(p)+'本ずつ生成。続けて敵全体に'+hit(n)+'頭上の氷閃剣を全て落下。',area);
 card('Stars','逆さの星座',power,1,[0,2],n=>(n?'使用時に敵全体に凍結2。':'')+'自分のターンに敵の凍結が増えると、その敵の頭上に氷閃剣を1本生成。');

 path='一閃';rarity='common';
 const pivotBonus=4,tensionBlock=8;
 const pivotText=(block,frost,ready)=>frostGuardText(block,frost)+
   (ready?'極光反転の＋'+pivotBonus+'込み。':'手札に極光反転があればさらに＋'+pivotBonus+'。');
 const tensionText=(block,boost,frost)=>frostGuardText(block,frost)+'このターン、次の極光反転の最終段の威力＋'+boost+'。';
 card('Extend','刃先延長',skill,0,[0,1],n=>'残りエネルギーと同じ枚数の氷閃剣を生成。'+(n?'さらに1枚生成。':''));
 card('Steel','白く染まる鋼',atk,1,[7,11],n=>hit(n)+make(1)+'この効果で反転解除したら2エネルギーを得る。');
 card('Cleave','袈裟懸け',atk,1,[8,12],n=>hit(n)+cleaveText,{pick:'bury',buryLimit:3});
 card('Pivot','重心移動',skill,0,[4,7],n=>pivotText(n));
 rarity='uncommon';
 card('Crystal','再結晶',power,1,[4,6],n=>'反転解除するたび、極光反転の最終段の威力＋'+n+'。極光反転で得るブロックも＋'+n+'。');
 const chargeTrigger='極光反転や氷閃剣が手札にある間、エネルギーを1支払うたびに';
 card('Charge','蓄光刀身',power,1,[5,7],n=>chargeTrigger+'その最終段の威力＋'+n+'。保留や反転解除をしても強化は残る。');
 card('Circuit','刀身を巡る光',power,[1,0],2,n=>'極光反転が手札にある間、エネルギーを計2支払うたびにエネルギー1を得て1枚引く。毎ターン2回まで。重ねるごとに上限＋1回。');
 card('Tension','引き絞る光',skill,1,[8,13],n=>tensionText(tensionBlock,n));
 card('Step','踏み直し',skill,0,[0,1],n=>needsFinish+'エネルギー2を得る。'+(n?'1枚引く。':''),oneUse);
 rarity='rare';
 card('Arc','極光薙ぎ',skill,[1,0],10,n=>'自分に凍結'+n+'。その後、自分の凍結の数だけ筋力を得る。');
 card('Ritual','凍刻の儀式',power,0,3,(n,p)=>'使用時にエネルギー'+n+'を得て、'+n+'枚引く。毎ターン終了時、自分に凍結'+n+'。'+(p?'':'エセリアル。'),{ethereal:true});
 card('Sky','満天の極光',atk,0,10,(n,p)=>'自己凍結＋'+n+'（上限無視）。敵1体に（X＋自己凍結）ダメージ×この戦闘の極光反転回数。攻撃後、自己凍結を元に戻す。'+(p?'':'廃棄。'),{...bladeAttribute,xCost:true});
 cards.riSky.exile=true;

 hero.pool=[...tiers.common,...tiers.uncommon,...tiers.rare];

 function chain(){return {hits:0,extensions:0,bonus:0,charge:0,crystalBlock:0}}
 function turn(){return {used:0,ends:0,boost:0,parry:0,refill:0,spent:0,refunds:0}}
 function fresh(){return {chain:chain(),turn:turn(),nextBlock:0,generated:0,reversals:0,frost:0,placed:{}}}
 function migrateBattle(g){
  const s=g.rime;
  if(!s||s.reversals!=null)return;
  // Older saves only recorded this turn and the run total, never the battle total.
  s.reversals=s.turn?.ends||0;
  if(s.turn){
   // Old Parry doubled the base each time. Only copies since the last
   // finisher are still pending, including upgraded copies in the turn queue.
   const count=Math.max(0,Math.round(Math.log2(s.turn.parry||1)));
   const parries=(s.turn.deferred||[]).map(id=>cards[id]).filter(c=>c?.rime==='Parry');
   s.turn.parry=0;
   for(let i=1;i<=count;i++)s.turn.parry+=parries.at(-i)?.value??cards.riParry.value;
   delete s.turn.sky;
   delete s.turn.stars;
  }
  // Arc is now a skill. An already active copy returns to the discard pile.
  if(g.activePowers?.some(id=>cards[id]?.rime==='Arc')){
   g.activePowers=g.activePowers.filter(id=>{
    if(cards[id]?.rime!=='Arc')return true;
    g.discard.push(id);
    return false;
   });
  }
 }
 // Preserve the upgrade and an active power's slot when loading the previous deck.
 const retired={Glide:'Chill',Rack:'Orbit',Breath:'Raise',Binary:'Polish',Drive:'Arsenal',
  Core:'Step',Focus:'Charge',Level:'Canopy',North:'Ritual',Mend:'Shelf',Plant:'Cloud',
  Mirror:'Trace',Thrust:'Linger',Read:'Sight',Aux:'Circuit',Armor:'Stars'};
 function migrate(g){
  if(g.rime?.generated!=null)return migrateBattle(g);
  const update=id=>typeof id==='string'?id.replace(/^ri([A-Za-z]+)(?=\+?(?:~|$))/,(all,code)=>
   Object.hasOwn(retired,code)?'ri'+retired[code]:all):id;
  for(const key of ['deck','hand','draw','prepared','discard','gone','activePowers','offers','history','reserve','vortex']){
   if(Array.isArray(g[key]))g[key]=g[key].map(update);
  }
  // A saved shop or city event can contain an unclaimed card, including its modifiers.
  for(const item of g.stock||[])item.id=update(item.id);
  if(g.city?.prizes)g.city.prizes=g.city.prizes.map(update);
  if(g.zen?.offers)g.zen.offers=g.zen.offers.map(update);
  for(const option of g.choices||[]){
   if(option.card)option.card=update(option.card);
   if(option.preview)option.preview=update(option.preview);
   if(option.op==='card'&&option.data!==update(option.data)){
    option.data=update(option.data);
    const card=cards[option.data];
    if(card&&option.label){option.label=card.name;option.desc=card.desc}
   }
  }
  if(!g.rime)return;
  const s=g.rime;
  // Old saves did not track a battle total. Count only blades we can account for.
  const generated=Math.max(s.chain?.hits||0,s.turn?.used||0)+(g.hand||[]).filter(blade).length;
  migrateBattle(g);
  g.rime={...fresh(),...s,chain:{...chain(),...s.chain},turn:{...turn(),...s.turn},generated};
 }
 // Read active copies directly. The hand, enemy intents and each falling
 // blade share these queries, including in previews with their own powers.
 function sum(g,code,count=false){
  let n=0;
  for(const id of g.activePowers){
   const c=cards[id];
   if(c?.rime===code)n+=count?1:c.value;
  }
  return n;
 }
 // Only generated tokens change face. The two rare attacks share blade effects
 // without turning into a different card or increasing the generation total.
 const blade=id=>id===slash||id===finish;
 const bladeAttack=c=>c?.attribute===bladeAttribute.attribute;
 const hasBlade=id=>bladeAttack(cards[id]);
 const wide=g=>sum(g,'Horizon',true)>0;
 const polished=g=>bladeDamage+sum(g,'Polish');
 const polarisBonus=g=>g.bossPower==='POLARIS'?g.rime.frost:0;
 const edge=g=>polished(g)+polarisBonus(g);
 function bladeCount(g){
  return g.hand.filter(hasBlade).length+g.enemies.reduce((total,e)=>total+overhead(g,e),0);
 }
 function overhead(g,e){return e?.hp?g.rime.placed[e.i]||0:0}
 function place(g,e,n,move=false){
  if(!n||!e?.hp)return;
  const s=g.rime;
  s.placed[e.i]=overhead(g,e)+n;
  if(!move)s.generated+=n;
  g.events.push([e.i,'氷閃剣 ＋'+n,'riPlace',n]);
 }
 function raiseChoice(g){
  const slots=g.hand.flatMap((id,i)=>blade(id)?[i]:[]);
  const max=Math.min(raiseLimit,slots.length);
  return {kind:'rimeRaise',source:'hand',slots,min:0,max,skipLabel:'移さずに防御',
   prompt:'頭上に移す氷閃剣を'+max+'枚まで選択'};
 }
 function raise(g,e,indices,played){
  for(const i of [...indices].sort((a,b)=>b-a)){
   const j=i-Number(i>played);
   g.hand.splice(j,1);g.discounts.splice(j,1);g.handKeys.splice(j,1);
  }
  place(g,e,indices.length,true);
 }
 // The actual payment, the active copies and the hand before resolving the card matter.
 function pay(g,paid){
  if(!paid||!g.hand.some(blade))return 0;
  const s=g.rime,t=s.turn,charge=sum(g,'Charge');
  s.chain.charge+=charge*paid;
  if(charge)g.pulse('riCharge');
  if(!g.hand.includes(finish))return 0;
  const copies=sum(g,'Circuit',true),limit=copies+1;
  if(!copies||t.refunds>=limit)return 0;
  t.spent+=paid;
  const refund=Math.min(limit-t.refunds,Math.floor(t.spent/2));
  t.refunds+=refund;t.spent=t.refunds===limit?0:t.spent%2;
  if(refund){g.pulse('riCircuit');g.energy+=refund}
  return refund;
 }
 function frosted(g,e,extra=0){
  if(!e.hp)return;
  const n=sum(g,'Stars',true)+extra;
  if(!n)return;
  place(g,e,n);
  if(n>extra)g.pulse('riStars');
 }
 function freezeSelf(g,n){
  if(!n)return;
  const s=g.rime;
  s.frost=Math.min(frostLimit,s.frost+n);
  g.events.push([-1,'凍結 '+s.frost,'ice']);
 }
 function polaris(g){
  g.bossPower='POLARIS';
  freezeSelf(g,10);
  // The protected frost belongs to the target, including in a shared battle.
  for(const e of g.enemies)if(e.hp&&g.addFrost(e,10))e.polaris=true;
 }
 function end(g){
  const n=sum(g,'Ritual');
  if(n){freezeSelf(g,n);g.pulse('riRitual')}
  sync(g);
 }
 function atEnd(g){return Math.min(frostLimit,g.rime.frost+sum(g,'Ritual'))}
 function incoming(g,attack){
  if(!attack||!g.rime.frost||g.bossPower==='POLARIS')return attack;
  g.rime.turn.frozenVolley=true;
  return Math.floor(attack*frostMultiplier(g.rime.frost));
 }
 function finishVolley(g){
  if(!g.rime.turn.frozenVolley)return;
  delete g.rime.turn.frozenVolley;
  if(g.rime.frost===frostLimit)g.events.push([-1,'shatter','sfx']);
  g.rime.frost=remainingFrost(g.rime.frost);
 }
 // Forecast only. Enemy resolution uses the actual live order and consumes once per volley.
 function forecast(g,e,plan,team){
  if(g.bossPower==='POLARIS')return plan;
  let frost=atEnd(g);
  if(!frost||!(plan.value>0||plan.packets?.some(n=>n>0)))return plan;
  for(const other of g.enemyOrder(team)){
   if(other.i===e.i||!frost)break;
   if(!other.hp||other.cancelNext||other.device&&!g.enemies[other.owner??0]?.hp)continue;
   // A lethal bind resolves before the enemy can spend a stack of our frost.
   if(other.bind&&other.boundOn!==g.turn&&g.bindDamage(other,team)>=other.hp)continue;
   const prev=g.rawIntent(other,team);
   if(prev.value>0&&(prev.shots?.some(n=>n>0)||prev.attack>0||prev.firstBonus>0||prev.move.followPower>0))
    frost=remainingFrost(frost);
  }
  if(!frost)return plan;
  const scale=n=>Math.floor(n*frostMultiplier(frost));
  const result={...plan,attack:scale(plan.attack),selfFrost:frost};
  if(plan.firstBonus)result.firstBonus=scale(plan.attack+plan.firstBonus)-result.attack;
  if(plan.move.followPower)result.move={...plan.move,followPower:scale(plan.move.followPower)};
  if(plan.packets)result.packets=plan.packets.map(scale);
  if(plan.shots)result.shots=result.packets||plan.shots.map(scale);
  return result;
 }
 // Change the face in place: retained cards, discounts and seals refer to handKeys.
 // Only a real transition back from the last card counts as an extension.
 function sync(g){
  const s=g.rime;
  for(const i of Object.keys(s.placed))if(!g.enemies[i]?.hp)delete s.placed[i];
  let first=-1,multiple=false,reverted=false;
  for(let i=0;i<g.hand.length;i++){
   if(!blade(g.hand[i]))continue;
   if(first<0){first=i;continue}
   multiple=true;
   if(g.hand[i]===finish){g.hand[i]=slash;reverted=true}
  }
  if(first<0){
   s.chain=chain();
   return false;
  }
  const extend=multiple&&s.chain.hits>0&&(reverted||g.hand[first]===finish);
  g.hand[first]=multiple?slash:finish;
  if(extend){
   s.chain.extensions++;
   const crystal=sum(g,'Crystal');
   s.chain.bonus+=crystal+(g.awake==='rime1'?4:0);
   s.chain.crystalBlock+=crystal;
   if(crystal)g.pulse('riCrystal');
  }
  return extend;
 }
 function generate(g,count){
  const before=g.rime.chain.extensions;
  const held=Math.min(count,Math.max(0,g.handLimit-g.hand.length));
  // Only blades entering the hand can change the current reversal.
  for(let i=0;i<held;i++)g.give(slash);
  const overflow=count-held;
  if(overflow){
   // discardCard removes spent temporary blades. Newly created ones stay in the pile.
   for(let i=0;i<overflow;i++)g.discard.push(slash);
   g.events.push([-1,'捨て札に氷閃剣'+overflow+'枚','riDiscard',overflow]);
  }
  g.rime.generated+=count;
  return g.rime.chain.extensions>before;
 }
 function heart(g,n){
  frostAll(g,n);
  generate(g,n);
 }
 function frostAll(g,n){
  for(const e of g.enemies)if(e.hp)g.addFrost(e,n);
 }
 function begin(g){
  const s=g.rime;
  s.turn=turn();
  s.turn.refill=sum(g,'Torrent');
  sync(g);
  if(s.nextBlock)g.gainBlock(s.nextBlock,false);
  const hearts=sum(g,'Heart');
  if(hearts){g.pulse('riHeart');heart(g,hearts)}
  if(s.nextBlades)generate(g,s.nextBlades);
  const draw=s.nextDraw||0;
  s.nextBlock=0;
  delete s.nextDraw;delete s.nextBlades;
  return draw;
 }
 function valid(g,c){
  if(face(g,c).target&&!g.enemies[g.target]?.hp)return false;
  if(c.rime==='Step')return g.hand.includes(finish);
  if(c.rime==='Arsenal')return g.rime.generated>0;
  if(c.rime==='Pressure')return g.rime.turn.used>=c.value;
  return true;
 }
 // A hand highlight signals a bonus or a special play requirement. Powers
 // that only react to later plays already pulse when their effect triggers.
 function conditionMet(g,c,e=g.enemies[g.target],sim){
  if(!g.rime||!c?.rime)return false;
  const {turn:t,chain:q}=g.rime;
  switch(c.rime){
   case 'Dance':case 'Twin':case 'Grip':case 'Vent':case 'Wave':return t.used>=useGoal[c.rime];
   case 'Pressure':case 'Step':case 'Arsenal':return valid(g,c);
   case 'Raise':return g.hand.some(blade);
   case 'Brace':return g.rime.frost>0||g.hand.some(hasBlade);
   case 'Pivot':return g.rime.frost>0||g.hand.includes(finish);
   case 'Course':case 'Plate':case 'Parry':case 'Tension':return g.rime.frost>0;
   case 'Heave':return g.hand.includes(finish);
   case 'Steel':return sim?sim.rime.chain.extensions>q.extensions:g.hand.includes(finish)&&q.hits>0;
   case 'Spiral':return bladeCount(g)>0;
   case 'Disarm':case 'Sight':return g.enemies.some(x=>overhead(g,x));
   case 'Stand':return overhead(g,e)>0;
   case 'Finish':return firstReversalBonus(g)>0;
   case 'Sky':return g.rime.reversals>0;
   default:return false;
  }
 }
 // Count prior plays, not hits. Later plays still advance the next turn's bonus.
 function firstReversalBonus(g){
  return g.rime.turn.ends?0:Math.min(reversalCap,g.rime.reversals*reversalStep);
 }
 function reversal(g){
  const {chain:q,turn:t}=g.rime;
  const number=q.hits+1,per=bladeDamage+polarisBonus(g);
  const firstBonus=firstReversalBonus(g);
  const bonus=q.bonus+q.charge+t.boost+sum(g,'Polish')+firstBonus;
  const block=4+Number(g.awake==='rime2')*2+t.parry+q.crystalBlock+firstBonus;
  return {number,per,bonus,firstBonus,hit:per*number+bonus,block,area:wide(g)};
 }
 function face(g,c){
  return bladeAttack(c)&&wide(g)?{...c,area:true,target:false,targetMode:'area'}:c;
 }
 function skyStrike(g,c,energy){
  const before=g.rime.frost,times=g.rime.reversals;
  // Only an actual attack can exceed the cap. With zero reversals the usual cost remains.
  const frost=times?before+c.value:Math.min(frostLimit,before+c.value);
  return {hit:energy+frost+sum(g,'Polish'),times,frost,before};
 }
 const skyFrostText=v=>'自己凍結'+v.before+'→'+v.frost+'→'+v.before;
 // Snapshot X, repetitions and the finisher before an attack repeat can change them.
 function prepare(g,c,e,paid){
  if(!bladeAttack(c))return;
  if(c.rime==='Finish')return reversal(g);
  const area=wide(g);
  if(c.rime==='Slash')return {hit:edge(g),number:g.rime.chain.hits+1,times:1,area};
  const now=c.rime==='Sky'?skyStrike(g,c,paid):values(g,c,e);
  return {...now,area};
 }
 function resolveBlade(g,c,e,v,copy){
  const s=g.rime,t=s.turn,q=s.chain;
  const closing=c.rime==='Finish',cut=c.rime==='Slash';
  const count=closing?v.number:v.times;
  const sky=c.rime==='Sky'&&count>0;
  if(sky){
   s.frost=v.frost;
   g.events.push([-1,'極低温 '+v.frost,'ice']);
  }else if(c.rime==='Sky')freezeSelf(g,c.value);
  try{
   for(let j=1;j<=count;j++){
    const aim=v.area?g.enemies.find(x=>x.hp):e;
    if(!aim?.hp)break;
    const hit=closing?v.per+(j===count?v.bonus:0):v.hit;
    const event=[aim.i,'ri'+c.rime,'rimeSwing',cut?v.number:j,count];
    if(v.area)event[6]=g.enemies.filter(x=>x.hp).map(x=>x.i);
    g.events.push(event);
    if(v.area)sweep(g,target=>g.hurt(target,hit));
    else g.hurt(e,hit);
   }
  }finally{
   if(sky)s.frost=v.before;
  }
  if(closing)g.gainBlock(v.block);
  if(copy)return;
  t.used++;
  if(closing){
   g.stats.bestChain=Math.max(g.stats.bestChain,v.number);
   t.ends++;s.reversals++;g.stats.reversals++;
   t.boost=0;t.parry=0;
   s.chain=chain();
  }else if(cut||g.hand.some(blade)){
   q.hits++;
   g.stats.bestChain=Math.max(g.stats.bestChain,q.hits);
   // Reveal the finisher BEFORE the next automatic generation.
   sync(g);
  }
  if(g.awake==='rime0'&&t.used===3){g.energy++;g.take(1,'card')}
  for(const id of g.activePowers)if(cards[id]?.rime==='Engine'&&t.used===cards[id].value){
   g.give(free);g.pulse('riEngine');
  }
  if(t.refill){t.refill--;generate(g,1);g.pulse('riTorrent')}
 }
 // A repeat is a new attack. All strikes and drops share one frost snapshot.
 function startAttack(g){
  g.direct={};
  g.rimeTargets={falls:new Map(),sweep:null};
 }
 // Resolve one area stroke against all enemies before any of its blades land.
 // This also keeps all main damage numbers on the same animation frame.
 function sweep(g,strike){
  const pending=g.rimeTargets.sweep=[];
  for(const e of g.enemies)if(e.hp)strike(e);
  g.rimeTargets.sweep=null;
  for(const e of pending)afterHit(g,e);
 }
 function afterHit(g,e){
  const {falls,sweep}=g.rimeTargets;
  if(sweep){sweep.push(e);return}
  // Keep the target even without a drop for post-attack effects.
  const n=overhead(g,e),used=falls.get(e)||0;
  falls.set(e,used+Number(n>0));
  if(!n)return;
  if(n===1)delete g.rime.placed[e.i];
  else g.rime.placed[e.i]=n-1;
  g.events.push([e.i,'riFall','rimeSwing',used+1,used+n]);
  g.hurt(e,edge(g),false,'rimeFall');
 }
 function finishAttack(g,c){
  const {falls}=g.rimeTargets;
  delete g.rimeTargets;
  const trace=sum(g,'Trace'),horizon=sum(g,'Horizon');
  for(const [target,count] of falls){
   if(!target.hp){
    delete g.rime.placed[target.i];
    continue;
   }
   // Apply each power once per attacked enemy, after every direct hit and drop.
   if(bladeAttack(c)||count){
    if(trace){g.addFrost(target,trace);g.pulse('riTrace')}
    if(horizon){g.addFrost(target,horizon);g.pulse('riHorizon')}
   }
   if(c.rime==='Chill')g.addFrost(target,chillFrost(!!c.base));
   if(c.rime==='Linger')place(g,target,2);
  }
 }
 function after(g){
  for(const id of g.activePowers){
   if(cards[id]?.rime!=='Chime')continue;
   const n=cards[id].value;
   const alive=g.enemies.filter(e=>e.hp);
   if(!alive.length)break;
   const target=alive.length===1?alive[0]:alive[Math.floor(g.randomOrder.random()*alive.length)];
   g.pulse('riChime');
   g.hurt(target,n,false,'effect');
  }
 }
 function series(g,v){
  const base=g.displayedAttack(v.per),last=g.displayedAttack(v.per+v.bonus);
  if(v.number===1)return String(last);
  return base===last?base+'×'+v.number:base+'×'+(v.number-1)+'＋'+last;
 }
 // Values shared by the hand and resolution, before Strength, Dexterity and enemy effects.
 function values(g,c,e){
  const n=c.value;
  switch(c.rime){
   case 'Course':case 'Plate':return {block:n+frostGuard(g.rime.frost)};
   case 'Parry':return {parry:n+frostGuard(g.rime.frost)};
   case 'Brace':return {block:n+frostGuard(g.rime.frost)+(g.hand.some(hasBlade)?braceBonus:0)};
   // Use current self-frost, before any end-of-turn Ritual. Pivot's hand bonus is separate.
   case 'Pivot':return {block:n+frostGuard(g.rime.frost)+(g.hand.includes(finish)?pivotBonus:0)};
   case 'Tension':return {block:tensionBlock+frostGuard(g.rime.frost)};
   case 'Spare':return {block:n,make:1};
   case 'Start':case 'Sweep':case 'Steel':return {hit:n,make:1};
   case 'Heave':return {hit:heaveDamage,times:n,refund:conditionMet(g,c)?heaveRefund:0};
   case 'Spiral':return {hit:n,times:bladeCount(g)};
   case 'Stand':{
    const bonus=n*overhead(g,e);
    return {hit:16+bonus,block:8+bonus};
   }
   case 'Coat':case 'Heart':return {make:n};
   case 'Extend':return {make:g.energy+n};
   case 'Dance':return {make:conditionMet(g,c)?n:2};
   case 'Grip':return conditionMet(g,c)?{make:n,draw:2}:{make:1,draw:1};
   case 'Vent':case 'Sight':return {block:n,draw:conditionMet(g,c)?2:0};
   case 'Twin':return {hit:n,make:conditionMet(g,c)?1:0};
   case 'Wave':return {hit:n,make:conditionMet(g,c)?2:0};
   case 'Trace':return {make:2};
   case 'Arsenal':return {hit:polished(g),times:g.rime.generated};
   case 'Sky':return skyStrike(g,c,g.energy);
   default:return {hit:n,block:n};
  }
 }
 // Ordinary skills and powers free their own slot before generating blades.
 // Keep the actual preview for payments with a Circuit draw, repeat effects,
 // temporary hand slots and attacks whose first hit can change the board.
 function simpleGeneration(g,c,index){
  return c.type!==atk&&!c.raw&&!c.mod&&!g.radio&&!g.zenBattle&&!g.vortexFree?.length&&
   !g.owns('berkano_burn')&&!(g.hand.includes(finish)&&sum(g,'Circuit',true))&&
   (c.rime!=='Extend'||g.cost(index)===0);
 }
 function handPreview(g,c,index,enabled){
  const e=g.enemies[g.target];
  const planned=values(g,c,e).make;
  let sim;
  if(enabled&&planned&&g.hand.length+planned>=g.handLimit){
   if(simpleGeneration(g,c,index)){
    const room=Math.max(0,g.handLimit-g.hand.length+1);
    return {text:handText(g,c,e,null,Math.max(0,planned-room)),lit:conditionMet(g,c,e)};
   }
   sim=g.previewPlay(index,g.target);
  }
  return {text:preview(g,c,e,sim),lit:enabled&&conditionMet(g,c,e,sim)};
 }
 // Hand values never include a specific enemy's block or ailments. Those belong
 // to the aimed preview, where the game has already simulated the entire card.
 function preview(g,c,e=g.enemies[g.target],sim){
  const base=c.raw?cards[c.raw]:c;
  const text=handText(g,base,e,sim);
  // Temporary and enchanted copies append instructions to their printed face.
  return c!==base&&c.desc.startsWith(base.desc)?text+c.desc.slice(base.desc.length):text;
 }
 function handText(g,c,e,sim,overflow=0){
  const {turn:t,chain:q}=g.rime,n=c.value,now=values(g,c,e);
  const ready=g.hand.includes(finish),extend=ready&&q.hits>0;
  const scope=bladeAttack(c)&&wide(g)?'敵全体に':'敵1体に';
  const attack=()=>hit(g.displayedAttack(now.hit));
  const defend=()=>guard(g.blockGain(now.block));
  const discarded=sim?bladeTotal(sim.events,'riDiscard'):overflow;
  const creation=count=>discarded?bladeText(sim?handGenerated(g,sim):count-discarded,discarded)+'。':make(count);
  const remaining=count=>'今ターン、氷閃剣をあと'+(count-t.used)+'枚';
  const need=()=>remaining(useGoal[c.rime])+'使えば、';
  switch(c.rime){
   case 'Start':return attack()+creation(now.make);
   case 'Sweep':return '敵全体に'+attack()+creation(now.make);
   case 'Coat':return c.desc.replace(make(n),creation(n));
   case 'Slash':return (wide(g)?'敵全体に':'')+slashText(g.displayedAttack(edge(g)));
   case 'Finish':{
    const v=reversal(g);
    const note=v.firstBonus?'今ターン初回。最終段とブロックは各＋'+v.firstBonus+'込み。':
      t.ends?'今ターンの初回は使用済み。':reversalRule;
    return (v.area?'敵全体に':'')+v.number+'連撃。'+series(g,v)+'ダメージ。'+guard(g.blockGain(v.block))+'保留。'+note;
   }
   case 'Arsenal':return (c.keep?'保留。':'')+(now.times?
     scope+g.displayedAttack(now.hit)+'ダメージ×'+now.times+'回。この戦闘の生成数は'+now.times+'本。':
     '氷閃剣の生成数が1以上で使用可能。'+scope+g.displayedAttack(now.hit)+'ダメージ×生成数。');
   case 'Sky':return (now.times?scope+g.displayedAttack(now.hit)+'ダメージ×'+now.times+'回。'+
     'X＝'+g.energy+'、この戦闘の極光反転'+now.times+'回。'+skyFrostText(now)+'。':
     '極光反転0回のため攻撃なし。エネルギー'+g.energy+'を消費し、自己凍結'+now.frost+'が残る。')+(c.exile?'廃棄。':'');
   case 'Arc':return '自分に凍結'+n+'。筋力を'+Math.min(frostLimit,g.rime.frost+n)+'得る。';
   case 'Spare':return defend()+creation(now.make);
   case 'Heart':{
    if(!discarded)return c.desc;
    return '使用時は敵全体に凍結'+n+'。'+creation(n)+
     '自分のターン開始時は敵全体に凍結'+n+'、'+make(n);
   }
   case 'Heave':return heaveText(g.displayedAttack(now.hit),now.times,now.refund>0);
   case 'Clash':return defend()+orbitText(clashFrost);
   case 'Course':return courseText(g.blockGain(now.block),g.rime.frost);
   case 'Brace':return braceText(g.blockGain(now.block),g.rime.frost,g.hand.some(hasBlade));
   case 'Plate':return plateText(g.blockGain(now.block),g.rime.frost);
   case 'Parry':return parryText(now.parry,g.rime.frost);
   case 'Pivot':return pivotText(g.blockGain(now.block),g.rime.frost,ready);
   case 'Tension':return tensionText(g.blockGain(now.block),n,g.rime.frost);
   case 'Dance':return creation(now.make)+(now.make===2?need()+n+'枚に増える。':'');
   case 'Vent':return defend()+(now.draw?'':need())+'2枚引く。';
   case 'Twin':return g.displayedAttack(n)+'ダメージ×2。'+(now.make?'':need())+creation(1);
   case 'Grip':return creation(now.make)+(discarded?'ドローなし。':now.draw+'枚引く。'+(now.draw===1?need()+gripBonus(n):''));
   case 'Wave':return attack()+(now.make?'':need())+creation(2);
   case 'Pressure':return (t.used<n?remaining(n)+'使うと使用可能。':'')+'エネルギー1を得て、2枚引く。廃棄。';
   case 'Spiral':return '敵全体に'+attack()+(now.times?'さらに全体に'+g.displayedAttack(spiralDamage)+'ダメージ×'+now.times+'回。':'手札と敵の頭上の氷閃剣1本につき、さらに全体に'+hit(g.displayedAttack(spiralDamage)));
   case 'Trace':return traceText(n)+'使用時に'+creation(now.make);
   case 'Sight':return defend()+(now.draw?'':'頭上に氷閃剣がある敵が1体でもいれば、')+'2枚引く。';
   case 'Stand':return attack()+defend()+(overhead(g,e)?'狙った敵の頭上にある氷閃剣'+overhead(g,e)+'本分の強化込み。':standBonus(n));
   case 'Raise':{
    const max=raiseChoice(g).max;
    return (max?'手札の氷閃剣を'+max+'枚まで敵1体の頭上に移す。':'移せる氷閃剣なし。')+defend();
   }
   case 'Extend':{
    const room=Math.max(0,g.handLimit-g.hand.length+1);
    return (!sim&&now.make>room?bladeText(room,now.make-room)+'。':creation(now.make))+'エネルギーは消費しない。';
   }
   case 'Steel':
    if(discarded&&!handGenerated(g,sim))return attack()+creation(now.make)+'反転解除なし。';
    return attack()+make(1)+(extend?'反転解除で2エネルギーを得る。':ready?'連撃数0のためエネルギー回復なし。':'この効果で反転解除したら2エネルギーを得る。');
   case 'Cleave':return attack()+cleaveText;
   case 'Step':return (ready?'':needsFinish)+'エネルギー2を得る。'+(n?'1枚引く。':'')+'廃棄。';
   case 'Guard':case 'Catch':case 'Shelf':
    return c.desc.replace(guard(now.block),defend());
   default:return c.type===atk?c.desc.replace(n+'ダメージ',g.displayedAttack(n)+'ダメージ'):c.desc;
  }
 }
 // Stars can create suspended blades in the same play as a hand generator.
 function bladeTotal(events,kind){return events.reduce((n,ev)=>n+(ev[2]===kind?ev[3]:0),0)}
 function handGenerated(g,sim,placed=bladeTotal(sim.events,'riPlace')){
  return sim.rime.generated-g.rime.generated-placed-bladeTotal(sim.events,'riDiscard');
 }
 // Use the actual split after payment and any triggered draws.
 function generationPreview(g,c,sim){
  if(!c.rime||c.type===atk)return;
  if(c.rime==='Raise'){
   const moved=bladeTotal(sim.events,'riPlace');
   return moved?{hint:'頭上に'+moved+'本移動'}:undefined;
  }
  if(!values(g,c).make)return;
  const made=handGenerated(g,sim),discarded=bladeTotal(sim.events,'riDiscard');
  const change=sim.rime.chain.extensions>g.rime.chain.extensions?'・反転解除':
    sim.hand.includes(finish)&&!g.hand.includes(finish)?' → 極光反転':'';
  if(!discarded)return {hint:'氷閃剣'+made+'枚'+change};
  const hint=made?'氷閃剣'+made+'枚'+change+'・捨て札に'+discarded+'枚':'氷閃剣'+discarded+'枚を捨て札に生成';
  return {hint,text:preview(g,c,undefined,sim)};
 }
 // The HP preview includes every hit, so only show secondary results here.
 function aimed(g,c,e,sim){
  const parts=[],events=sim.events;
  const included=[];
  const drops=events.filter(ev=>ev[2]==='rimeSwing'&&ev[1]==='riFall');
  if(drops.length)included.push('落下'+drops.length+'本');
  if(events.some(ev=>ev[2]==='pulse'&&ev[1]==='riChime'))included.push('剣鳴');
  if(included.length)parts.push(included.join('・')+'込み');
  if(sim.block>g.block)parts.push((sim.block-g.block)+'ブロック');
  if(c.rime==='Heave'&&conditionMet(g,c))parts.push('エネルギー'+heaveRefund+'が戻る');
  if(c.rime==='Steel'&&conditionMet(g,c,e,sim))parts.push('反転解除で2エネルギーを得る');
  if(c.rime==='Sky'&&g.rime.reversals)parts.push(skyFrostText(skyStrike(g,c,g.energy))+'・極光反転'+g.rime.reversals+'回');
  const places=bladeTotal(events,'riPlace'),made=handGenerated(g,sim,places);
  const discarded=bladeTotal(events,'riDiscard');
  if(made>0||discarded)parts.push(bladeText(made,discarded));
  if(places)parts.push('敵の頭上に氷閃剣を計'+places+'本生成');
  if(c.exile)parts.push('廃棄');
  // Read the surviving enemies after wards, frost consumption, rain and Trace.
  const alive=sim.enemies.filter(x=>x.hp&&g.enemies[x.i]?.hp);
  const label=x=>String.fromCharCode(65+x.i);
  if(drops.length){
   const left=alive.filter(x=>overhead(sim,x)&&drops.some(ev=>ev[0]===x.i));
   if(left.length){
    const multi=c.area||face(g,c).area;
    parts.push(multi?'頭上の残り '+left.map(x=>label(x)+':'+overhead(sim,x)+'本').join(' / '):
      '頭上に残り'+overhead(sim,left[0])+'本');
   }
  }
  for(const [key,name] of [['weak','弱体'],['down','脱力']]){
   const changed=alive.filter(x=>x[key]>g.enemies[x.i][key]);
   if(!changed.length)continue;
   const amount=x=>x[key]-g.enemies[x.i][key];
   if(changed.length===alive.length&&changed.every(x=>amount(x)===amount(changed[0])))
    parts.push((alive.length>1?'全体に':'')+name+amount(changed[0]));
   else parts.push(name+' '+changed.map(x=>label(x)+':＋'+amount(x)).join(' / '));
  }
  const frozen=alive.filter(x=>x.frost!==g.enemies[x.i].frost||events.some(ev=>ev[0]===x.i&&ev[1]==='freeze'&&ev[2]==='sfx'));
  if(frozen.length){
   const same=frozen.length===alive.length&&frozen.every(x=>x.frost===frozen[0].frost);
   parts.push('攻撃後の凍結 '+(same?frozen[0].frost:frozen.map(x=>label(x)+':'+x.frost).join(' / ')));
  }
  return parts.length?parts.join('。')+'。':'';
 }
 // Power icons summarize all active copies. Do not promise the immediate
 // activation draw, energy or frost a second time on subsequent turns.
 function powerHint(g,copies){
  const {chain:q,turn:t,frost}=g.rime;
  const levels=copies.map(c=>c.value),total=levels.reduce((a,b)=>a+b,0),n=copies.length;
  switch(copies[0].rime){
   case 'Heart':return '自分のターン開始時に、'+heartText(total);
   case 'Engine':{
    const goals=[...new Set(levels)].sort();
    return '今ターンの氷閃剣の使用数は'+t.used+'枚。毎ターン、'+
      goals.map(k=>k+'枚目にコスト0の大剣氷装を'+levels.filter(x=>x===k).length+'枚').join('、')+'生成';
   }
   case 'Horizon':return '氷閃剣属性の攻撃が全体化。落下は設置した敵だけに当たる。氷閃剣の命中後に凍結'+total;
   case 'Polish':return '氷閃剣の威力＋'+total+'。落下と《空を埋める剣群》《満天の極光》は全段、極光反転は最終段だけ強化';
   case 'Chime':return '氷閃剣を使うたび、ランダムな敵に'+levels.join('、')+'ダメージ。多段でも使用1枚につき1回';
   case 'Trace':return traceText(total)+'落下も対象';
   case 'Torrent':return '氷閃剣を1枚使うたびに1枚生成。毎ターン'+total+'回まで。今ターンは残り'+t.refill+'回';
   case 'Stars':return '自分のターン中に敵の凍結が増えるたび、その敵の頭上に'+n+'本生成';
   case 'Crystal':return '反転解除のたびに極光反転の最終段とブロックがそれぞれ＋'+total+'。今の連撃ではブロック＋'+q.crystalBlock;
   case 'Charge':return chargeTrigger+'最終段＋'+total+'。今の連撃で蓄えた威力は＋'+q.charge;
   case 'Circuit':return '極光反転が手札にある間、エネルギーを計2支払うたびにエネルギー1を得て1枚引く。今ターンは'+t.refunds+'／'+(n+1)+'回'+
     (t.refunds<n+1?'。あと'+(2-t.spent)+'エネルギー支払うと発動':'。このターンは上限に到達');
   case 'Ritual':return '毎ターン終了時に自己凍結＋'+total+'。今ターンは'+frost+'→'+atEnd(g)+'（上限'+frostLimit+'）';
  }
 }
 function play(g,c,e,v,copy,material){
  if(v)return resolveBlade(g,c,e,v,copy);
  const s=g.rime,t=s.turn,n=c.value,now=values(g,c,e);
  const draw=count=>g.take(count,'card'),block=value=>g.gainBlock(value);
  const mark=(enemy,i,count)=>g.events.push([enemy.i,'ri'+c.rime,'rimeSwing',i,count]);
  const blow=(value,times=1)=>{
   for(let j=1;j<=times&&e.hp;j++){
    mark(e,j,times);
    g.hurt(e,value);
   }
  };
  const all=(value,downTurns,times=1,extra=0)=>{
   for(let j=1;j<=times;j++){
    const aim=g.enemies.find(enemy=>enemy.hp);
    if(!aim)break;
    mark(aim,j,times);
    sweep(g,enemy=>{
     const down=downTurns?.(enemy);
     g.hurt(enemy,j>1&&extra?extra:value);
     if(down&&enemy.hp)g.debuff(enemy,'down',down);
    });
   }
  };
  switch(c.rime){
   case 'Start':blow(n);generate(g,1);break;
   case 'Coat':generate(g,now.make);break;
   case 'Guard':block(n);break;
   case 'Lead':draw(1);t.boost+=n;break;
   case 'Catch':block(n);draw(1);break;
   case 'Sweep':all(n);generate(g,1);break;
   case 'Spare':block(now.block);generate(g,now.make);break;
   case 'Pommel':blow(n);if(e.hp)g.debuff(e,'weak',1);break;
   case 'Heave':
    blow(now.hit,now.times);
    // The refund belongs to the card play, not each hit or attack repeat.
    if(!copy)g.energy+=now.refund;
    break;
   case 'Course':case 'Brace':block(now.block);break;
   case 'Ground':all(n,()=>1);break;
   case 'Momentum':g.energy+=n;break;
   case 'Visor':all(n,null,material.length);break;
   case 'Heart':heart(g,n);break;
   case 'Dance':generate(g,now.make);break;
   case 'Vent':block(now.block);if(now.draw)draw(now.draw);break;
   case 'Twin':blow(n,2);generate(g,now.make);break;
   case 'Grip':generate(g,now.make);draw(now.draw);break;
   case 'Spiral':all(now.hit,null,now.times+1,spiralDamage);break;
   case 'Wave':blow(n);generate(g,now.make);break;
   case 'Pressure':g.energy++;draw(2);break;
   case 'Torrent':t.refill+=n;break;
   case 'Extend':generate(g,now.make);break;
   case 'Steel':blow(n);if(generate(g,1)&&!copy)g.energy+=2;break;
   case 'Cleave':blow(n);if(!copy)g.energy+=material.length;break;
   case 'Pivot':block(now.block);break;
   case 'Tension':block(now.block);t.boost+=n;break;
   case 'Clash':block(n);g.addFrost(e,clashFrost);place(g,e,clashFrost);break;
   case 'Orbit':g.addFrost(e,n);place(g,e,n);break;
   case 'Raise':block(n);break;
   case 'Chill':case 'Linger':all(n);break;
   case 'Disarm':all(n,target=>overhead(g,target)?2:0);break;
   case 'Shelf':block(n);g.addFrost(e,chillFrost(!!c.base));break;
   case 'Trace':generate(g,now.make);break;
   case 'Cloud':
    for(const x of g.enemies)if(x.hp){g.addFrost(x,n);place(g,x,cloudBlades)}
    break;
   case 'Sight':block(now.block);if(now.draw)draw(now.draw);break;
   case 'Canopy':
    for(const x of g.enemies)place(g,x,canopyBlades(!!c.base));
    all(n);
    // The first sword already landed on impact. Drain the rest before frost
    // triggers can create a fresh set of swords for the next attack.
    while(g.enemies.some(x=>overhead(g,x))){
     for(const x of g.enemies)if(overhead(g,x))afterHit(g,x);
    }
    break;
   case 'Stars':
    // A power enters activePowers after its on-play effect.
    if(n)for(const x of g.enemies)if(x.hp)g.addFrost(x,n,1);
    break;
   case 'Step':g.energy+=2;if(n)draw(n);break;
   case 'Arc':
    freezeSelf(g,n);g.gainStrength(s.frost);
    g.events.push([-1,'筋力＋'+s.frost,'strength']);
    break;
   case 'Ritual':g.energy+=n;draw(n);break;
   case 'Stand':blow(now.hit);block(now.block);break;
   case 'Parry':draw(1);t.parry+=now.parry;break;
   case 'Plate':block(now.block);s.nextBlock+=g.blockGain(now.block);break;
  }
 }
 return {fresh,migrate,begin,end,valid,conditionMet,sync,prepare,play,after,reversal,face,series,values,preview,handPreview,aimed,generationPreview,powerHint,
  generate,edge,overhead,raiseChoice,raise,pay,polaris,frosted,startAttack,afterHit,finishAttack,
  atEnd,forecast,incoming,finishVolley,slash,finish,free};
}
if(typeof module!=='undefined')module.exports=createRime;

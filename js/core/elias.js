'use strict';
function createElias(heroes,cards){
 // Stable numeric keys are shared by the battle engine, card art and UI.
 const specs=[
 ['骨の針','攻1','6|9ダメージ。フラッシュバック1|0'],
 ['縫合防壁','技1','5|8ブロック。埋葬で3|5ブロック'],
 ['魂の供給','技1','捨て札を最大3|5枚廃棄。合計コスト分だけミラの筋力を上げる'],
 ['禁忌の一撃','攻1','18|23ダメージ。山札に魂を2|3枚加える'],
 ['墓荒らし','技0','山札から2枚捨て、4|6ブロック'],
 ['解剖','攻1','8|12ダメージ。山札から2枚捨てる'],
 ['遺体回収','技1','ほかの手札を1枚捨てて2|3枚引く'],
 ['漏れ出す怨念','全1','敵全体に5|7ダメージ。埋葬でも敵全体に5|7ダメージ'],
 ['怨念の集積','攻1','山札から3枚捨てる。捨て札枚数×3|5ダメージ\nフラッシュバック1'],
 ['怨霊の行進','力1','捨て札からカードを使うたび、ミラが敵全体にダメージ','捨て札からカードを使うたび、ミラが敵全体に2回ダメージ'],
 ['死者の守護','力1','捨て札からカードを使うたび、9|11ブロック'],
 ['終わらない葬列','力21','捨て札からカードを使うたび、山札から2枚捨てる'],
 ['死霊王の契約','力2','捨て札からカードを使うたび、敵全体に3|5ダメージ'],
 ['交霊術','技0','このターンの蘇生回数＋1|2'],
 ['死神の大鎌','攻3','36|40ダメージ。フラッシュバック1'],
 ['禁忌の防壁','技1','20|24ブロック。山札に魂を2枚加える'],
 ['魂の縫合','技1','13|16ブロック。捨て札を1枚まで廃棄し、コスト分だけミラの筋力を上げる'],
 ['操り糸','指1','ミラが指定した敵1体を2|3回攻撃する'],
 ['冥界の扉','技10','このターン蘇生回数＋1。次に捨て札から使う2枚はこのターン0コスト'],
 ['最後の舞踏会','技1','ミラが敵全体を1|2回攻撃する。山札に魂を2枚加える'],
 ['霊脈','力10','毎ターン初めて捨て札からカードを使ったとき1枚引く'],
 ['霊の爪','攻1','7|10ダメージ。捨て札から使うと2回攻撃'],
 ['白磁の棺','技2','24|29ブロック。山札に魂を3枚生成。山札から3枚捨てる。'],
 ['納棺','技10','山札から好きな1枚を捨て、5ブロック'],
 ['残り火','攻0','4|6ダメージ。フラッシュバック0'],
 ['死化粧','技2','24|30ブロック。埋葬で1枚引く。埋葬で12|15ブロック'],
 ['幽霊の盾','技1','7|10ブロック。フラッシュバック1'],
 ['弔鐘','全2','敵全体に10|14ダメージ。このターン捨て札からカードを使っていれば全体に弱体1'],
 ['墓場の囁き','技1','このターン蘇生回数＋1|2。埋葬で2枚引く。'],
 ['死者の凱旋','攻1','この戦闘で捨て札からカードを使った回数×6|8ダメージ。フラッシュバック1'],
 ['返り咲く刃','攻2','8|11ダメージを2回。フラッシュバック1'],
 ['禁忌の斉射','全1','敵全体に10|14ダメージ。山札に魂を2枚加える'],
 ['禁忌の知識','技0','山札から2|3枚捨てる。山札に魂を2枚加える'],
 ['糸切り鋏','攻1','9|13ダメージ。捨て札を1枚まで廃棄し、コスト分だけミラの筋力を上げる'],
 ['人形の護衛','技1','6|8ブロック。ミラの筋力が10以上ならさらに6|8ブロック'],
 ['導きの糸','指1','ミラが指定した敵1体を攻撃する。攻撃前に対象に弱体1|2'],
 ['魂寄せ','技0','山札から魂を最大2|3枚捨て、1枚引く'],
 ['黒糸の拘束','力1','捨て札からカードが1枚廃棄されるたび、敵全体の筋力をターン終了時まで-1|2'],
 ['共鳴する心臓','技0','このターン、ミラの次の攻撃ダメージを2|3倍にする'],
 ['骨の槍','攻1','7|8ダメージ。弱体1|2'],
 ['墓石崩し','攻2','15|21ダメージ。脱力2'],
 ['骨拾い','技1','山札から2|3枚捨て、2|3枚引く'],
 ['緊急縫合','技0','5|8ブロック。'],
 ['鎮魂の鐘','攻1','10|15ダメージ。埋葬で敵全体に脱力1|2'],
 ['禁忌の研究','力2','このターンを含め毎ターンの蘇生回数＋1|2'],
 ['墓標の一撃','攻2','12|18＋捨て札の枚数×2ダメージ'],
 ['夜警','技1','12|15ブロック。フラッシュバック1'],
 ['深夜の葬列','技1','山札から5枚捨てる。この効果で捨てた1枚につき3|4ブロック。'],
 ['永遠の愛','力1','ミラが攻撃するたびに7|10ブロックを得る'],
 ['命の縫い目','力21','ターン開始時、捨て札と山札の魂1枚を自動で廃棄し、ミラの筋力＋6|8'],
 ['黄泉からの魂','力3','捨て札にある間、状態異常カードが捨て札に置かれるたびミラの筋力＋3|5。このカードを使用しても効果は発動しない。'],
 ['霊気集め','技1','エネルギーを2|3得る。フラッシュバック0'],
 ['霊気蒐集','技1','エネルギーを3|4得る。魂を山札に3枚生成する。フラッシュバック0'],
 ['死者の指名','力21','カードを引く代わりに山札から同じ枚数捨てる。埋葬は発動する。このターンから毎ターン蘇生回数＋3'],
 ['万葬の鎧','力32','敵の攻撃でHPを失う時、山札から1枚捨てるごとに3軽減。ダメージが0になるか山札が尽きるまで繰り返す'],
 ['魂の通貨','力32','魂の効果を「4エネルギーを得る。1枚引く。廃棄」に変える。重複しない'],
 ['愛の終焉','力32','ミラの自動攻撃を停止。ミラの筋力をすべて得る。以後ミラが得る筋力も自分が得る。重複しない']
 ];
 const ids=n=>'el'+n;
 const groups={basic:[0,1,2,3,4,35],common:[15,16,5,7,6,13,21,24,26,31,32,33,34,39,40,41,42,51],
  uncommon:[10,11,17,30,23,25,27,28,20,8,36,37,43,22,45,46,48,14,52],rare:[18,19,44,12,29,49,38,47,50,9,53,54,55,56]};
 const tiers={};
 for(const [rarity,group] of Object.entries(groups)){
  tiers[rarity]=group.map(ids);
  for(const n of group)for(const up of [false,true]){
   const [name,k,text,upText]=specs[n],root=ids(n),id=root+(up?'+':''),cost=+(up&&k[2]||k[1]);
   const target='攻指'.includes(k[0]),exile=[13,18,32,38].includes(n);
   const desc=(up&&upText||text).replace(/(\d+)\|(\d+)/g,(_,a,b)=>up?b:a)+(exile?'。廃棄':'');
   const echo=desc.match(/フラッシュバック(\d+)/);
   cards[id]={id,name:name+(up?'＋':''),owner:'elias',el:n,rarity,cost,artIndex:n,art:n%12,tune:{cost},
    type:'攻全'.includes(k[0])?'攻撃':k[0]==='力'?'パワー':'スキル',target,targetMode:target?'single':k[0]==='全'?'area':'self',
    exile,echoCost:echo?+echo[1]:undefined,desc,...(up?{base:root}:{upgrade:root+'+'})};
  }
 }
 const soul='elSoul',journalStrength=5;
 cards[soul]={id:soul,name:'魂',type:'状態異常',cost:3,ailment:true,exile:true,rarity:'basic',art:2,targetMode:'self',tune:{},desc:'5ブロックを得る。ミラの筋力＋1。廃棄'};
 heroes.elias={name:'エリアス',selectionName:'エリアス・ローゼンベルク',kana:'Elias Rosenberg',skill:'死霊術＆ミラ',
  color:'#83d6ad',max:60,hint:'毎ターン開始時に山札から3枚捨てる。毎ターン1回蘇生。捨て札からの使用または埋葬のたびにミラの筋力＋'+journalStrength+'。ミラはターン終了時に筋力分のダメージを与える。',
  tiers,initial:[0,0,0,1,1,1,4,2,3,35].map(ids),opening:[],pool:[...tiers.common,...tiers.uncommon,...tiers.rare],
  rares:tiers.rare,labels:['ミラ攻撃','蘇生回数']};
 const powers=(g,n)=>g.activePowers.filter(id=>cards[id].el===n);
 const has=(g,n)=>g.activePowers.some(id=>cards[id].el===n);
 const currencySoul={...cards[soul],desc:'4エネルギーを得る。1枚引く。廃棄'};
 const soulCard=g=>g?.elias&&has(g,55)?currencySoul:cards[soul];
 const score=id=>cards[id].cost||0;
 const selection=(n,up=false)=>n===2?(up?5:3):n===16||n===33?1:0;
 const living=g=>g.enemies.filter(e=>e.hp>0);
 function randomEnemy(g){
  const es=living(g);
  return es.length>1?es[Math.floor(g.randomOrder.random()*es.length)]:es[0];
 }
 function fresh(g){
  g.elias={strength:g.awake==='elias0'?10:5,rev:1,totalUses:0};
 }
 function boost(g,n,{burial=false,source}={}){
  // Carry the source on the existing gain. Status cards can trigger several
  // copies in one discard batch, even after control has passed to Elias.
  const gain=who=>{
   const event=[-1,who+' 筋力＋'+n,'strength'];
   if(source)event.push({el:source,gain:n,who});
   g.events.push(event);
  };
  if(!n)return;
  if(g.elias.severed){
   g.strength+=n;
   gain('エリアス');
   return;
  }
  g.elias.strength+=n;
  if(g.awake==='elias2')g.gainBlock(5,false);
  gain('ミラ');
  // Each burial has its own timed power cue.
  if(!burial)g.events.push([-1,'power','sfx']);
 }
 function playSoul(g){
  if(g.elias&&has(g,55)){
   g.energy+=4;
   g.take(1,'card');
   return;
  }
  g.gainBlock(5);
  if(g.elias)boost(g,1);
 }
 function discard(g,id){
  g.discard.push(id);
  if(cards[id].type==='状態異常')for(const key of g.discard)if(cards[key].el===50)boost(g,cards[key].base?5:3,{source:50});
 }
 function begin(g){
  const a=g.elias;
  Object.assign(a,{rev:1+3*powers(g,53).length+powers(g,44).reduce((s,id)=>s+(cards[id].base?2:1),0)+Number(g.awake==='elias1')+2*Number(g.bossPower==='NECROMANCY'),
   free:0,multiplier:0,milled:0,uses:0});
  mill(g,3);
  for(const id of powers(g,49)){
   const j=g.discard.indexOf(soul);
   if(j>=0){
    g.exhaust(g.discard.splice(j,1)[0]);
    onDiscardExhaust(g);
   }else{
    const k=g.draw.lastIndexOf(soul);
    if(k<0)break;
    g.exhaust(takeDraw(g,k));
   }
   boost(g,cards[id].base?8:6,{source:49});
  }
 }
 function bury(g,id){
  discard(g,id);g.elias.milled++;
  const c=cards[id],u=!!c.base;
  if(![1,7,25,28,43].includes(c.el))return;
  const start=g.events.length,ev=[-1,id,'burial'],before=g.block,notes=[];
  g.events.push(ev);
  boost(g,reuseGain(g),{burial:true});
  if(c.el===1)g.gainBlock(u?5:3,false);
  if(c.el===25)g.gainBlock(u?15:12,false);
  if(c.el===7){
   notes.push('敵全体に'+(u?7:5)+'ダメージ');
   for(const e of living(g))g.hurt(e,u?7:5,false,'effect');
  }
  if(c.el===25||c.el===28){
   const n=g.hand.length,count=c.el===28?2:1;
   // A burial chain never shuffles its own cards back into the deck.
   if(has(g,53))notes.push(mill(g,count)+'枚捨てる');
   else{
    g.take(g.elias.armoring?Math.min(count,g.draw.length):count,'card');
    notes.push(g.hand.length>n?(g.hand.length-n)+'枚ドロー':'ドローなし');
   }
  }
  if(c.el===43){for(const e of living(g))g.debuff(e,'down',u?2:1);notes.push('敵全体に脱力'+(u?2:1))}
  const gain=g.block-before;
  if(gain)notes.unshift('＋'+gain+'ブロック');
  ev.push(notes.join(' ／ '),g.events.length-start-1,gain);
 }
 function mill(g,n,opening=false){
  const batch=[];
  while(n--&&g.draw.length){batch.push(g.draw.pop());g.prepared.pop()}
  return buryBatch(g,batch,opening);
 }
 function buryBatch(g,batch,opening=false){
  if(!batch.length)return 0;
  const last=g.events.at(-1);
  // Group successive single-card moves without crossing a burial trigger.
  if(!opening&&last?.[2]==='elMill'&&!last[1]&&last[3].length+batch.length<=5)last[3].push(...batch);
  else g.events.push([-1,opening?'死者の手記':'','elMill',batch,0,0]);
  for(const id of batch)bury(g,id);
  return batch.length;
 }
 function takeDraw(g,j){
  const offset=j-(g.draw.length-g.prepared.length);
  if(offset>=0)g.prepared.splice(offset,1);
  return g.draw.splice(j,1)[0];
 }
 function replaceDraw(g,count){
  if(count<=0||!has(g,53))return false;
  const pageDraw=!g.draw.length&&g.returnDiscardToDeck();
  mill(g,count);
  if(pageDraw)mill(g,2);
  return true;
 }
 function armor(g,damage){
  const rate=3*powers(g,54).length;
  if(!rate||!damage||!g.draw.length)return 0;
  let remaining=damage;
  g.pulse('el54');
  // Even a burial that draws cards must not refill a depleted shield.
  g.elias.armoring=true;
  try{
   while(remaining>0&&g.draw.length){
    mill(g,1);
    remaining=Math.max(0,remaining-rate);
    const used=Math.min(remaining,g.block);
    g.block-=used;
    remaining-=used;
   }
  }finally{delete g.elias.armoring}
  return damage-remaining;
 }
 function drawToDiscard(g,j){buryBatch(g,[takeDraw(g,j)])}
 function addSoul(g,count){
  g.events.push([-1,'','elSoulAdd',Array(count).fill(soul),0,0]);
  while(count--){
   const j=Math.floor(g.randomOrder.random()*(Math.max(0,g.draw.length-g.prepared.length)+1));
   g.draw.splice(j,0,soul);
  }
 }

 // Capture the form before damage multipliers or later effects change the result.
 const stageFloors=Object.freeze([5,10,20,30,50]);
 const miraStage=strength=>Math.max(1,1+stageFloors.findLastIndex(n=>strength>=n));
 function strike(g,mode='extra',target){
  const a=g.elias,targets=mode==='all'?living(g):[target||randomEnemy(g)];
  if(!g.hp||!targets[0]?.hp)return;
  const resonance=a.multiplier,amount=a.strength*(resonance||1);
  a.multiplier=0;g.stats.miraAttacks++;
  const start=g.events.length,block=g.block;
  const info={mode,amount,stage:miraStage(a.strength),notes:[],hits:[]},ev=[-1,'ミラ','doll',info,0,0];
  if(resonance)info.resonance=resonance;
  g.events.push(ev);
  for(const e of targets)g.hurt(e,amount);
  for(const id of powers(g,48))g.gainBlock(cards[id].base?10:7,false);
  for(const [i,,kind,damage] of g.events.slice(start+1))
   if(i>=0&&kind==='hit'&&typeof damage==='number')info.hits.push([i,damage]);
  ev[4]=g.events.length-start-1;ev[5]=g.block-block;
 }
 function end(g){if(!g.elias.severed)strike(g,'auto')}
 function validate(g,c,i,x){
  const n=c.el,sel=x.sel??[],max=selection(n,!!c.base);
  if(!Array.isArray(sel)||!sel.every(Number.isInteger)||new Set(sel).size!==sel.length)return false;
  if(max)return sel.length<=max&&(n!==2||sel.length>0)&&sel.every(j=>j>=0&&g.discard[j]);
  if(n===6||n===23)return sel.length===1&&sel[0]>=0&&!!(n===6?sel[0]!==i&&g.hand[sel[0]]:g.draw[sel[0]]);
  return !sel.length&&!(n===38&&g.elias.multiplier);
 }
 function takeMaterials(g,sel){
  const ids=sel.map(j=>g.discard[j]);
  for(const j of [...sel].sort((x,y)=>y-x))g.discard.splice(j,1);
  return ids;
 }
 function onDiscardExhaust(g,count=1){
  const loss=count*powers(g,37).reduce((s,id)=>s+(cards[id].base?2:1),0);
  if(!loss)return;
  for(const e of living(g)){
   if(g.blockDebuff(e,loss))continue;
   e.str-=loss;
   e.blackThread=(e.blackThread||0)+loss;
   g.events.push([g.enemies.indexOf(e),'筋力－'+loss,'strength']);
  }
 }
 function feed(g,ids){
  if(!ids.length)return;
  for(const id of ids)g.exhaust(id);
  onDiscardExhaust(g,ids.length);
  const gain=ids.reduce((s,id)=>s+score(id),0);
  g.events.push([-1,gain,'elFeed',ids,0,0]);
  boost(g,gain);
 }
 function play(g,c,x,i,e,copy){
  const a=g.elias,n=c.el,u=!!c.base,v=(b,p)=>u?p:b,sel=x.sel??[];
  const hit=z=>g.hurt(e,z),all=z=>living(g).forEach(t=>g.hurt(t,z)),block=z=>g.gainBlock(z),draw=z=>g.take(z,'card');
  switch(n){
   case 0:hit(v(6,9));break;
   case 1:block(v(5,8));break;
   case 2:if(!copy)feed(g,takeMaterials(g,sel));break;
   case 3:hit(v(18,23));addSoul(g,v(2,3));break;
   case 4:mill(g,2);block(v(4,6));break;
   case 5:hit(v(8,12));mill(g,2);break;
   case 6:{
    if(!copy){
     const j=sel[0]>i?sel[0]-1:sel[0];
     g.handKeys.splice(j,1);g.discounts.splice(j,1);
     discard(g,g.hand.splice(j,1)[0]);
    }
    draw(v(2,3));break;
   }
   case 7:all(v(5,7));break;
   case 8:mill(g,3);hit(v(3,5)*g.discard.length);break;
   case 13:a.rev+=v(1,2);break;
   case 14:hit(v(36,40));break;
   case 15:block(v(20,24));addSoul(g,2);break;
   case 16:block(v(13,16));if(!copy)feed(g,takeMaterials(g,sel));break;
   case 17:for(let j=0;j<v(2,3);j++)strike(g,'extra',e);break;
   case 18:a.rev++;a.free+=2;break;
   case 19:for(let j=0;j<v(1,2);j++)strike(g,'all');addSoul(g,2);break;
   case 21:hit(v(7,10));if(g.elPlay)hit(v(7,10));break;
   case 22:block(v(24,29));addSoul(g,3);mill(g,3);break;
   case 23:if(!copy)drawToDiscard(g,sel[0]);block(5);break;
   case 24:hit(v(4,6));break;
   case 25:block(v(24,30));break;
   case 26:block(v(7,10));break;
   case 27:all(v(10,14));if(a.uses)for(const t of living(g))g.debuff(t,'weak',1);break;
   case 28:a.rev+=v(1,2);break;
   case 29:hit(a.totalUses*v(6,8));break;
   case 30:hit(v(8,11));hit(v(8,11));break;
   case 31:all(v(10,14));addSoul(g,2);break;
   case 32:mill(g,v(2,3));addSoul(g,2);break;
   case 33:{
    // A broken device can draw cards and shuffle the discard pile during the hit.
    const reserved=copy?[]:takeMaterials(g,sel);
    hit(v(9,13));feed(g,reserved);break;
   }
   case 34:block(v(6,8)*(a.strength>=10?2:1));break;
   case 35:g.debuff(e,'weak',v(1,2));strike(g,'extra',e);break;
   case 36:
    for(let j=0;j<v(2,3)&&g.draw.includes(soul);j++)drawToDiscard(g,g.draw.lastIndexOf(soul));
    draw(1);break;
   case 38:a.multiplier=v(2,3);break;
   case 39:hit(v(7,8));g.debuff(e,'weak',v(1,2));break;
   case 40:hit(v(15,21));g.debuff(e,'down',2);break;
   case 41:mill(g,v(2,3));draw(v(2,3));break;
   case 42:block(v(5,8));break;
   case 43:hit(v(10,15));break;
   case 44:a.rev+=v(1,2);break;
   case 45:hit(v(12,18)+2*g.discard.length);break;
   case 46:block(v(12,15));break;
   case 47:block(mill(g,5)*v(3,4));break;
   case 51:g.energy+=v(2,3);break;
   case 52:g.energy+=v(3,4);addSoul(g,3);break;
   case 53:a.rev+=3;break;
   case 56:
    if(!a.severed){
     a.severed=true;
     boost(g,a.strength);
     a.strength=0;
    }
    break;
  }
 }
 function reusable(id){
  const c=cards[id];
  return !!c&&!c.unusable&&!c.ailment&&!c.bossPower&&(c.el!=null||c.shared||c.cityCard);
 }
 function reuseOption(g,id){
  if(!reusable(id))return null;
  const c=cards[id],echo=c.echoCost!=null;
  if(!echo&&!g.elias.rev)return null;
  return {mode:echo?'echo':'rev',cost:g.elias.free?0:echo?c.echoCost:g.bossPower==='NECROMANCY'?0:c.cost};
 }
 function action(g,x){
  if(!g.elias||g.phase!=='battle'||x?.op!=='use'||g.wheelPending||g.justiceForced())return false;
  const j=x.slot,id=g.discard[j];
  if(!['rev','echo'].includes(x.mode)||!Number.isInteger(j)||x.id!==id||g.elPlay||!Number.isInteger(x.target)||!g.enemies[x.target]?.hp)return false;
  const option=reuseOption(g,id);
  if(!option||option.cost>g.energy||(x.mode==='echo'&&option.mode!=='echo'))return false;
  const i=g.hand.length,old=g.target,discounts=g.discounts.slice();
  g.target=x.target;g.elPlay={i,...option};
  g.discard.splice(j,1);g.hand.push(id);g.handKeys.push(-(++g.cardSerial));g.discounts[i]=0;
  try{
   const ok=g.play(i,x.material??undefined,false,true);
   if(!ok){
    g.hand.pop();g.handKeys.pop();g.discounts=discounts;g.cardSerial--;g.target=old;g.discard.splice(j,0,id);
   }
   return ok;
  }finally{delete g.elPlay}
 }
 function paid(g,c){
  // The audio queue merges this with any block gained by the same skill.
  if(c.type==='スキル'&&c.targetMode==='self')g.events.push([-1,'block','sfx']);
  if(!g.elPlay)return;
  const a=g.elias;
  if(g.elPlay.mode==='echo')g.events.push([-1,c.id,'echo',null,0,0]);
  else{a.rev--;g.stats.revives++}
  if(a.free)a.free--;
  a.uses++;a.totalUses++;
 }
 const reuseGain=g=>g.owns('starter_elias')?journalStrength:0;
 // Trigger only powers already active when the card was played.
 function onReuse(g){
  if(!g.elPlay)return;
  for(const id of g.activePowers){
   const c=cards[id],u=!!c.base;
   switch(c.el){
    case 9:for(let j=0;j<(u?2:1);j++)strike(g,'all');break;
    case 10:g.gainBlock(u?11:9,false);break;
    case 11:mill(g,2);break;
    case 12:for(const e of living(g))g.hurt(e,u?5:3,false,'effect');break;
    case 20:if(g.elias.uses===1)g.take(1,'card');break;
   }
  }
  // Once per card, after its effects (including repeats) have resolved.
  onDiscardExhaust(g);
  boost(g,reuseGain(g));
 }
 return {stageFloors,miraStage,fresh,begin,end,action,validate,play,paid,onReuse,reuseGain,discard,score,selection,reusable,reuseOption,bury,soul,playSoul,soulCard,replaceDraw,armor};
}
if(typeof module!=='undefined')module.exports=createElias;

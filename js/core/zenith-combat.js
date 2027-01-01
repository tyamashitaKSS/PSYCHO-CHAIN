'use strict';
// Layer 3 battle effects. Everything which must survive a save is plain data in
// zenBattle (per player) or on the enemy (shared by the party).
function createZenithCombat(cards,encounters,city,zen,enemyRules){
 const msg=(g,text,icon='strength')=>g.events.push([-1,text,icon]);
 const has=(g,key)=>g.owns('s3_'+key);
 const attack='攻撃',skill='スキル';
 const eligible=c=>c&&(c.type===attack||c.type===skill);
 const modNames={10:'一番星',11:'三連星',12:'宵の明星'};
 function grant(g,id,discount=0){
   const i=g.hand.length;
   g.give(id);
   if(g.hand.length>i&&discount)g.discounts[i]=discount;
 }
 function removeDraw(g,j){
   const k=j-(g.draw.length-g.prepared.length);
   if(k>=0)g.prepared.splice(k,1);
   return g.removePileCard('draw',j);
 }
 function init(g){
   delete g.zenBattle;
   if(!g.zenRoute&&!g.zen&&!g.zenNext&&!g.zenQueue&&!g.zenDeposit&&!g.foe.zen&&!g.relics.some(id=>id.startsWith('s3_'))&&
      !g.deck.some(id=>cards[id]?.zen||cards[id]?.mod>=8))return;
   const b=g.zenBattle={perks:g.zenNext||{},energy:g.zenEnergy||0,suns:[],orders:[],dawn:{},pairs:{},deck:[],links:{}};
   const taken=new Set();
   // A slot is taken out of the shuffled deck once, even with identical IDs.
   const separate=i=>{
     const id=g.deck[i],pos=g.draw.indexOf(id);
     if(pos<0||taken.has(i))return;
     taken.add(i);g.draw.splice(pos,1);return id;
   };
   for(const i of g.zenDeposit||[])separate(i);
   for(const [i,id] of g.deck.entries()){
     if(taken.has(i))continue;
     const c=cards[id];
     b.deck.push(id);
     if(c.mod===8)(b.pairs[c.imprint]??=[]).push(id);
     if(c.zen==='s3sun')b.suns.push(separate(i));
   }
   if(has(g,'bookmark')&&g.zenBook!=null)b.book=separate(g.zenBook);
   for(const {slot,turn} of g.zenQueue||[]){
     const id=separate(slot);
     if(id)(b.orders[turn]??=[]).push(id);
   }
   delete g.zenDeposit;delete g.zenNext;delete g.zenQueue;delete g.zenEnergy;
   const e=g.enemies[0];
   if(g.stage==='zenWarden')Object.assign(e,{sealed:[],safe:[],requirements:requirements(g),guarded:0,used:0});
   if(g.stage==='zenSun')e.panels=g.zen?.panels||1;
 }
 function reset(g){
   const b=g.zenBattle;if(!b)return;
   delete b.night;delete b.snapshot;
   b.shielded=0;b.shoes=false;b.shadow=false;b.last=false;
   if(g.stage==='zenWarden'){
     const e=g.enemies[0];
     if(e.progressTurn!==g.turn){
       e.progressTurn=g.turn;e.guarded=e.used=0;e.startHp=e.hp;
     }
   }
 }
 function begin(g,opening){
   const b=g.zenBattle;if(!b)return 0;
   b.dawn={};
   for(const [i,n] of Object.entries(b.retained||{}))if(cards[g.hand[i]]?.zen==='s3dawn')b.dawn[g.handKeys[i]]=n;
   delete b.retained;
   const p=b.perks;
   if(opening){
     if(p.block)g.gainBlock(p.block,false);
     if(p.sun)g.energy++;
     if(has(g,'scales')){
       const diff=g.strength-g.dexterity;
       if(diff>0)g.dexterity+=Math.min(5,diff);
       else if(diff<0)g.strength+=Math.min(5,-diff);
       else {g.strength++;g.dexterity++}
       msg(g,'魂の天秤　筋力'+g.strength+'・敏捷'+g.dexterity);
     }
     for(const id of b.suns)grant(g,id);
     if(has(g,'mirror')&&b.deck.length){
       const id=b.deck[Math.floor(g.randomOrder.random()*b.deck.length)];
       grant(g,city.variant(id,{temp:4}),99);
     }
   }
   if(g.turn<=3&&p.night)g.gainBlock(15,false);
   if(g.turn===3&&b.book){grant(g,b.book,99);msg(g,'終章の栞 ・ '+cards[b.book].name);delete b.book}
   if(has(g,'sky')){if(g.turn%2)g.gainBlock(8,false);else g.energy++}
   if(has(g,'edge')&&g.owns('s1_coin')&&g.owns('s2_reverse'))g.cityCoin=false;
   g.energy+=b.energy;b.energy=0;
   return (opening&&p.sun?2:0)+(g.turn<=2&&p.steps?2:0);
 }
 function radio(g,lowHealth=g.hp*2<=g.max){
   const b=g.zenBattle;
   if(!b||b.radio||!has(g,'radio')||g.foe.kind!=='boss'||!g.hp||!lowHealth)return;
   b.radio=true;
   const n=Math.min(15,g.max-g.hp);
   g.hp+=n;g.stats.healing+=n;g.gainBlock(15,false);msg(g,'途切れない無線 ・ HP＋'+n+' ／ 15ブロック','shield');
 }
 function schedule(g){
   const ids=g.zenBattle?.orders[g.turn];
   if(!ids?.length)return 0;
   g.draw.push(...ids.slice().reverse());
   g.prepared.push(...ids.slice().reverse());
   delete g.zenBattle.orders[g.turn];
   return ids.length;
 }
 function light(g,c,key){return Math.min(3,(c.base?2:1)+(g.zenBattle?.dawn[key]||0))}
 function retain(g,i,j){
   const b=g.zenBattle;
   if(b&&cards[g.hand[j]]?.zen==='s3dawn')(b.retained??={})[i]=(b.dawn[g.handKeys[j]]||0)+1;
 }
 function choice(g,i,c){
   if(c.pick==='zenEdit'){
     const refs=[],faces=[];
     const hand=g.hand.flatMap((id,j)=>j!==i&&g.draw.some(k=>cards[k].type===cards[id].type)?[j]:[]);
     for(const j of hand){refs.push({pile:'hand',slot:j});faces.push(g.hand[j])}
     for(const [j,k] of g.draw.entries())if(hand.some(h=>cards[g.hand[h]].type===cards[k].type)){
       refs.push({pile:'draw',slot:j});faces.push(k);
     }
     return {kind:c.pick,source:'hand',slots:faces.map((_,k)=>k),min:2,max:2,refs,faces};
   }
   const slots=g.draw.slice(c.base?-5:-3).map((_,k)=>g.draw.length-1-k);
   return {kind:c.pick,source:'draw',slots,min:Math.max(1,slots.length),max:Math.max(1,slots.length)};
 }
 function valid(ch,selected){
   if(ch.kind!=='zenEdit')return true;
   const [i,j]=selected;
   return ch.refs[i]?.pile==='hand'&&ch.refs[j]?.pile==='draw'&&cards[ch.faces[i]].type===cards[ch.faces[j]].type;
 }
 function apply(g,c,ch,indices,played){
   if(ch.kind==='zenEdit'){
     let j=ch.refs[indices[0]].slot;if(j>played)j--;
     const [key]=g.handKeys.splice(j,1);g.discounts.splice(j,1);
     if(g.duet)delete g.duet.parts[key];
     if(g.yato)delete g.yato.turn.faces[key];
     const [id]=g.hand.splice(j,1);
     const picked=removeDraw(g,ch.refs[indices[1]].slot);
     const slot=g.hand.length;
     g.discardCard(id);grant(g,picked,c.base?2:1);if(g.hand.length>slot)g.railSelected(slot);
   }else{
     const [id,...next]=indices.map(i=>g.draw[i]);
     g.draw.splice(-indices.length,indices.length,...next.reverse());
     const n=Math.max(next.length,g.prepared.length-1);
     g.prepared=n?g.draw.slice(-n):[];
     const slot=g.hand.length;grant(g,id,1);if(g.hand.length>slot)g.railSelected(slot);
   }
 }
 function action(g,c){
   const b=g.zenBattle,up=!!c.base;
   switch(c.zen){
    case 's3sun':
     b.sun=true;b.cost=true;g.energy+=up?3:2;g.take(up?3:2,'card');break;
    case 's3dawn':{
     const n=light(g,c,g.playKey);g.energy+=n;g.take(n,'card');break;
    }
    case 's3night':b.night=Math.min(b.night??Infinity,up?5:10);break;
    case 's3solo':b.shadow=true;break;
    case 's3float':
     for(let i=0;i<g.hand.length;i++)if(!cards[g.hand[i]].xCost)g.discounts[i]=99;
     break;
    case 's3flare':
     for(const e of g.enemies)if(e.hp){
       g.hurt(e,up?32:24);
       if(g.foe.kind==='boss'&&!e.i&&e.hp)g.hurt(e,up?32:24);
     }
     break;
   }
 }
 function repeat(g,c){
   const b=g.zenBattle;
   if(!b||zen.once(c))return 0;
   let extra=0;
   if(c.mod===11&&g.played===2){extra++;msg(g,modNames[11])}
   if(c.type===attack&&b.perks.blade){extra++;delete b.perks.blade}
   if(c.type===skill){
     if(b.perks.dance){extra++;delete b.perks.dance}
     if(b.perks.encore&&b.encore!==g.turn){extra++;b.encore=g.turn}
     if(b.shadow){extra++;b.shadow=false}
   }
   return extra;
 }
 function drawBonus(g,n,name){g.energy+=n;g.take(n);msg(g,name+' ＋'+n+' ／ '+n+'枚')}
 function link(g,c){
   const b=g.zenBattle,k=c.imprint;
   if(b.links[k])return;
   const opposite=c.type===attack?skill:attack;
   for(const pile of ['draw','discard']){
     const i=g[pile].findIndex(id=>{const p=cards[id];return p.mod===8&&p.imprint===k&&p.type===opposite&&!p.temp});
     if(i<0)continue;
     if(g.hand.length>=g.handLimit)return;
     const id=pile==='draw'?removeDraw(g,i):g.removePileCard('discard',i);
     grant(g,id);b.links[k]=true;msg(g,'連結 ・ '+cards[id].name);return;
   }
 }
 function paid(g,c,paid){
   const b=g.zenBattle;
   if(b&&paid>0&&!g.energy&&!b.fall&&has(g,'fall')){b.fall=true;b.fallPending=true}
 }
 function used(g,c){
   const b=g.zenBattle;if(!b)return;
   if(g.stage==='zenWarden')g.enemies[0].used++;
   b.last=c.mod===12;
   if(c.mod===8)link(g,c);
   if(c.mod===10&&g.played===1)drawBonus(g,1,modNames[10]);
   if(b.fallPending){delete b.fallPending;drawBonus(g,1,'自由落下')}
   if(has(g,'shoes')&&!b.shoes){
     const [a,d,e]=g.seaFight.types.slice(-3);
     if(a===e&&((a===attack&&d===skill)||(a===skill&&d===attack))){b.shoes=true;drawBonus(g,1,'星屑のトウシューズ')}
   }
 }
 // The right face of a graft is a real card while it is being played. Return the
 // left face to the piles so both choices remain available when it is drawn again.
 function graft(g,id){
   const c=cards[id];
   if(c?.mod!==9||!g.zenGrafts?.[c.imprint])return;
   const target=g.zenGrafts[c.imprint];
   const root=g.deck.find(k=>cards[k].mod===9&&cards[k].imprint===c.imprint);
   if(!root)return;
   const right=c.raw===target||cards[target].pair===c.raw;
   let next=right?root:target;
   if(right&&c.growth)next=city.variant(root,{growth:c.growth});
   if(g.alcor&&cards[next].pair&&!!cards[next].fire!==!!g.alcor.fire)next=cards[next].pair;
   return {right,next:city.variant(next,{mod:9,imprint:c.imprint,temp:c.temp})};
 }
 function original(g,id){
   if(cards[id]?.mod!==9)return id;
   const info=graft(g,id);
   return info?.right?info.next:id;
 }
 function active(g,a){
   const b=g.zenBattle;
   if(!b||!a||!g.hp||g.phase!=='battle'||g.citySwap||g.wheelPending||g.violette?.pending.length||g.jeff?.choices.length||g.queen?.choices.length||g.justiceForced())return false;
   if(a.kind==='lift'){
     if(b.lift||!has(g,'lift'))return false;
     b.lift=true;g.events=[];drawBonus(g,Math.min(g.turn,3),'上昇ボタン');
   }else if(a.kind==='flower'){
     const id=g.gone[a.slot];
     if(!Number.isInteger(a.slot)||!eligible(cards[id])||b.flower||!has(g,'flower')||g.hand.length>=g.handLimit)return false;
     b.flower=true;g.events=[];grant(g,g.gone.splice(a.slot,1)[0],99);msg(g,'返り咲きの花');
   }else if(a.kind==='graft'){
     const i=g.handKeys.indexOf(a.key),info=graft(g,g.hand[i]);
     if(i<0||!info)return false;
     g.events=[];g.hand[i]=info.next;
     if(g.duet)delete g.duet.parts[a.key];
     if(g.yato)delete g.yato.turn.faces[a.key];
   }else return false;
   g.syncAilments();g.check();return true;
 }
 function finalize(g){
   const b=g.zenBattle;
   if(!b)return;
   b.snapshot={count:g.hand.length,energy:g.energy};
   if(b.last){g.gainBlock(12,false);b.energy++;msg(g,'宵の明星 ・ 12ブロック','shield')}
   if(b.cost&&g.hp&&(!g.defeated()||g.zen?.transition)){g.lose(5,true);delete b.cost}
 }
 function after(team){
   for(const p of team){
     const b=p.zenBattle;
     if(!b)continue;
     if(p.hp&&b.shielded&&has(p,'prism')){
       const n=Math.min(15,Math.ceil(b.shielded/2));
       for(const e of p.enemies)if(e.hp)p.hurt(e,n,false,'effect');
       msg(p,'双星の反射鏡 ・ '+n);
     }
     b.shielded=0;
   }
 }
 function requirements(g){
   const k=(g.partySize||1)-1;
   return [3+k*2,20+k*15,40+k*30];
 }
 function progress(e){
   return [e.used||0,e.guarded||0,Math.max(0,(e.startHp??e.max)-e.hp)];
 }
 function beforeEnemy(g,team){
   const e=g.enemies[0];
   if(!e.hp)return;
   if(e.bind&&e.boundOn!==g.turn){e.boundOn=g.turn;g.resolveBind(e,team)}
   if(!e.hp)return;
   if(g.stage==='zenSun'){
     const heat=e.panels*5;
     e.heatTurn=g.turn;
     // A single simultaneous hit: it still reaches the party if it kills the sun.
     g.applyDamage(e,heat,false);
     for(const p of team)if(p.hp){
       const blocked=Math.min(p.block,heat);
       p.block-=blocked;const damage=p.lose(heat-blocked);
       msg(p,'熱 '+heat+' ・ HP−'+damage,damage?'hit':'shield');
     }
   }
   if(g.stage==='zenWarden'&&g.turn<=3){
     const i=g.turn-1,ok=progress(e)[i]>=e.requirements[i];
     (ok?e.safe:e.sealed).push(i);
     for(const p of team)msg(p,['銅','銀','金'][i]+(ok?'の宝箱を守った':'の宝箱が封印された'),ok?'shield':'down');
   }
 }
 function guardText(e,i){
   return ['銅 ・ カード','銀 ・ 新規ブロック','金 ・ HPダメージ'][i]+' '+progress(e)[i]+' / '+e.requirements[i];
 }
 function plan(g,e){
   const step=Math.max(0,g.turn-(e.zenStart||1));
   let value=0,hits=1,guard=0,strength=0,name,notice='',index=step;
   const snap=g.zenBattle?.snapshot;
   if(g.stage==='zenSun'){
     index=step%3;
     const heat=e.panels*5,remaining=Math.max(0,e.block-(e.heatTurn===g.turn?0:heat));
     name=['熱線','集光','超新星'][index];
     value=[16,-60,remaining?40:0][index];guard=index===1?60:0;
     notice='全員に熱'+heat+(index===1?' ／ 次は超新星':index===2?remaining?' ／ あと'+remaining+'ブロックで阻止':' ／ 発射中止':'');
   }else if(g.stage==='zenWarden'){
     index=step<3?step:3+step%3;
     name=['銅の錠','銀の双鍵','金の錠','盗品回収','金庫閉鎖','鍵束乱舞'][index];
     value=[18,12,20,16+8*e.safe.length,-30,7][index];
     hits=index===1?2:index===5?3:1;
     if(index===4){guard=30;strength=2}
     notice=index<3?guardText(e,index):'守った宝箱 '+e.safe.length+'個';
   }else if(g.stage==='zenBell'){
     name='警報';value=12+step*5;notice='次の警報 ＋5';
   }else if(g.stage==='zenScale'){
     index=step%2;
     const n=Math.min(5,snap?.count??g.hand.length);
     name=index?'再検査':'重量検査';hits=index?2:1;
     value=index?5+2*n:10+4*n;notice='残り手札 '+n+' / 5枚';
   }else if(g.stage==='zenGuide'){
     index=step%3;
     const n=snap?.energy??g.energy;
     name=['上へ参ります','扉が閉まります','急降下'][index];
     value=[10,22,Math.max(0,54-18*n)][index];hits=index?1:2;
     if(index===1)notice='次は急降下54 ／ 残りエネルギー1ごとに−18';
     if(index===2)notice=value?'非常ブレーキ −'+18*n:'非常ブレーキ ・ 攻撃中止';
   }
   const base=value>0?enemyRules.ascentAttack(g,value+e.str+g.attackBonus):0;
   return {value,hits,guard,defense:guard,strength,base,attack:Math.max(0,e.down?enemyRules.reduced(base):base),
     index,move:{name,strength},notice,drain:0,delay:0,tax:0,heal:0};
 }
 function middle(g){return g.zen?.n===13&&g.zen.level<2&&!g.zen.leaving}
 // The lift advances within the same battle. If the kill was a counterattack,
 // cleanup already ran and must not be repeated.
 function climb(team,up){
   if(!team.every(p=>p.phase==='event'&&p.zen?.step==='climb')||![0,1].includes(up))return false;
   const lead=team[0];
   for(const p of team){p.phase='battle';p.zen.fighting=true;p.zen.step='fight';p.choices=[]}
   if(!up){
     for(const p of team){p.zen.leaving=true;if(!p.hp)p.hp=1;p.zenSettle()}
     return true;
   }
   // A party member who went down mid-turn still has an unprocessed hand.
   // A member knocked out by the enemy has already discarded and must not do so twice.
   const pending=team.filter(p=>!p.zenBattle.snapshot);
   if(pending.length){
     for(const p of pending)p.zen.transition=true;
     pending[0].finishTurn(pending,true);
     for(const p of pending)delete p.zen.transition;
   }
   if(!team.some(p=>p.hp)){
     for(const p of team){p.phase='lost';p.clearPowers()}
     return true;
   }
   const stage=zen.floors[lead.zen.level+1],foe=encounters[stage];
   const max=Math.ceil(Math.ceil(foe.hp*lead.enemyHPFactor)*((10+8*(team.length-1))/10));
   const turn=Math.max(...team.map(p=>p.turn));
   const enemy={name:foe.name,hp:max,max,block:0,bind:0,str:0,i:0,frost:0,wound:0,weak:0,down:0,zenStart:turn+1};
   const enemies=[enemy];
   for(const p of team){
     p.zen.level++;p.foe=foe;p.stage=stage;p.enemies=enemies;p.target=0;p.sight=[];p.turn=turn;
     if(p.duet)p.duet.marks={};
     if(!p.hp){p.hp=1;p.personalWound=0}
   }
   for(const p of team)p.begin();
   return true;
 }
 return {init,reset,begin,radio,schedule,light,retain,choice,valid,apply,action,repeat,paid,used,graft,original,active,
   finalize,after,requirements,progress,guardText,plan,beforeEnemy,middle,climb};
}
if(typeof module!=='undefined')module.exports=createZenithCombat;

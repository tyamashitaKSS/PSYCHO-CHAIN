'use strict';
// Battle effects for the sunken district. One fight state per player, one rescue state on the shared enemy.
function createSeaCombat(cards,city,sea){
 function msg(g,text,icon='strength'){g.events.push([-1,text,icon])}
 const orderKey=(c,id)=>c.imprint?'m'+c.imprint:(c.origin||c.base||id.split('~')[0])+'~'+c.mod;
 function init(g){
   const head=g.enemies[0];
   g.seaFight={meal:g.seaMeal||[],duet:!!g.seaDuet,oath:g.seaOath,uses:{},later:[],amber:{},bonus:0};
   delete g.seaMeal;delete g.seaDuet;
   if(g.stage==='hermit'){
     const max=Math.ceil(50*g.enemyHPFactor);
     g.enemies.push({...head,i:1,hp:max,max,device:'錠前',name:'金庫の錠前'});
   }
   if(g.stage==='wreck'){
     head.crew=['waiting','waiting','waiting'];head.order=g.seaOrder()([0,1,2]);head.flood=0;
   }
   if(g.stage==='ferryman')head.stakes=[g.sea?.types||[]];
   if(g.owns('s2_coral')){g.strength+=2;g.dexterity+=2}
   if(g.owns('s2_tiara'))g.dexterity+=g.seaTiara||1;
   if(g.seaFight.meal.includes(1))g.strength+=3;
 }
 function grant(g,id,discount=0){
   const n=g.hand.length;
   g.give(id);
   if(g.hand.length>n&&discount)g.discounts[n]=discount;
 }
 function begin(g,opening){
   const b=g.seaFight;
   if(!b)return;
   Object.assign(b,{lastCost:null,hammer:0,types:[],fork:false,oar:false,bubble:0,round:g.turn});
   if(opening){
     if(b.meal.includes(2))g.gainBlock(20,false);
     if(g.owns('s2_shell'))g.gainBlock(Math.min(18,3*Math.floor(g.gold/50)),false);
     if(g.owns('s2_first')&&g.draw.length){
       const high=Math.max(...g.draw.map(id=>cards[id].cost||0));
       const slot=g.randomOrder(g.draw.flatMap((id,i)=>(cards[id].cost||0)===high?[i]:[]))[0];
       const id=drawSlot(g,slot);
       grant(g,id,1);
     }
   }
   if(b.meal.includes(3))g.energy++;
   if(b.bonus){g.energy+=b.bonus;b.bonus=0}
   if(g.owns('s2_beacon')&&!b.beacon&&g.hp>0&&g.hp*2<=g.max){
     b.beacon=true;g.energy+=2;g.hp=Math.min(g.max,g.hp+8);g.gainBlock(16,false);
     msg(g,'救難灯 ・ 緊急救援！');b.beaconTurn=g.turn;
   }
   if(b.stamp){grant(g,b.stamp,99);delete b.stamp}
   for(const {id,mod} of b.later.splice(0)){
     if(mod===4){
       const j=g.discard.lastIndexOf(id);
       if(j>=0)grant(g,g.removePileCard('discard',j));
     }else grant(g,city.variant(id,{temp:2}),99);
   }
   if(b.jelly)grant(g,city.variant(b.jelly,{temp:3}));
   delete b.jelly;
 }
 function drawSlot(g,j){
   const offset=j-(g.draw.length-g.prepared.length);
   if(offset>=0)g.prepared.splice(offset,1);
   return g.removePileCard('draw',j);
 }
 function dealRope(g){
   const h=g.enemies[0];
   if(!g.citySwap&&!g.wheelPending&&g.stage==='wreck'&&h.crew.includes('waiting')&&h.rope!==g.turn&&!g.hand.includes('s2rope'))g.give('s2rope');
 }
 function choice(g,i,kind){
   if(kind==='seaRope'){
     const h=g.enemies[0],slots=[];
     if(g.stage==='wreck'&&h.rope!==g.turn)for(let j=0;j<(g.partySize||1);j++)
       for(let k=0;k<3;k++)if(h.crew[k]==='waiting')slots.push(j*3+k);
     return {kind,source:'crew',slots,min:1,max:1};
   }
   if(kind==='seaScore'){
     const slots=g.draw.flatMap((id,j)=>['スキル','攻撃'].includes(cards[id].type)?[j]:[]);
     const types=new Set(slots.map(k=>cards[g.draw[k]].type));
     const n=Math.min(types.size,g.handLimit-g.hand.length+1);
     return {kind,source:'draw',slots,min:Math.max(1,n),max:Math.max(1,n)};
   }
   const split=kind==='seaSplit';
   const slots=g.hand.flatMap((id,j)=>j===i||cards[id].noCopy&&split||split&&(cards[id].type!=='スキル'||cards[id].sea==='s2split')?[]:[j]);
   return {kind,source:'hand',slots,min:split?1:0,max:split?1:2};
 }
 function valid(g,choice,picks,team){
   if(choice.kind==='seaScore')return new Set(picks.map(j=>cards[g.draw[j]].type)).size===picks.length;
   if(choice.kind==='seaRope')return !!team[Math.floor(picks[0]/3)]?.hp;
   return true;
 }
 function removeHand(g,i){
   const [id]=g.hand.splice(i,1);
   const [key]=g.handKeys.splice(i,1);g.discounts.splice(i,1);
   if(g.duet)delete g.duet.parts[key];
   if(g.yato)delete g.yato.turn.faces[key];
   return id;
 }
 function rescue(g,slot,team){
   const h=g.enemies[0],k=slot%3,to=team[Math.floor(slot/3)];
   h.crew[k]='saved';h.rope=g.turn;
   if(k===0)to.seaFight.bonus+=2;
   if(k===1)to.hp=Math.min(to.max,to.hp+8);
   if(k===2)to.gainBlock(16,false);
   for(const x of team){
     const i=x.hand.indexOf('s2rope');if(i>=0)removeHand(x,i);
     x.syncAilments();
   }
   msg(g,sea.crew[k]+'救助 ／ '+to.hero.name+'に援護');
 }
 function apply(g,choice,indices,played,team){
   if(choice.kind==='seaScore'){
     const slot=g.hand.length;
     for(const j of indices.slice().sort((a,b)=>b-a))grant(g,drawSlot(g,j));
     if(g.hand.length>slot)g.railSelected(slot);
   }else if(choice.kind==='seaRope')rescue(g,indices[0],team);
   else for(const j of indices){
     const i=j>played?j-1:j;
     if(choice.kind==='seaSplit'){
       const id=g.hand[i];grant(g,id,1);grant(g,id,1);
     }else g.discounts[i]=99;
   }
 }
 function action(g,c,e){
   const b=g.seaFight;
   if(c.sea==='s2bubble')b.bubble++;
   if(c.sea==='s2vault'&&!b.keyUsed){
     b.keyUsed=true;g.seaLocks=(g.seaLocks??3)-1;
     if(!g.seaLocks)sea.unlock(g);
     msg(g,g.seaUnlock?'海底金庫 ・ 開錠':'残りの錠前 '+g.seaLocks);
   }
   if(c.sea==='s2shoal'&&e.hp){
     for(let i=0;i<(c.base?4:3)&&e.hp;i++)g.hurt(e,4);
     if(!e.hp&&!b.shoal){b.shoal=true;g.gold+=20;msg(g,'黄金の群れ ＋20G')}
   }
 }
 function all(g,n){
   for(const e of g.enemies)if(e.hp)g.hurt(e,n,false,'effect');
 }
 function breaks(g,c){
   const b=g.seaFight;
   if(!b||b.oath==null||b.broken)return false;
   if(b.oath===2)return b.types.at(-1)===c.type;
   return g.turn<=2&&c.type===(b.oath===0?'攻撃':'スキル');
 }
 function used(g,c,id,paid,coin){
   const b=g.seaFight;
   if(!b)return;
   if(breaks(g,c)){b.broken=true;msg(g,'誓いを破った','down')}
   if(c.type==='スキル'&&g.owns('s2_jelly')&&c.temp!==3&&!c.noCopy&&!c.ailment)b.jelly=id;
   if(c.mod===4||c.mod===5){
     const key=orderKey(c,id);
     if(!b.uses[key]){
       b.uses[key]=true;
       if(c.mod===5||!c.exile&&!g.elPlay)b.later.push({id,mod:c.mod});
     }
   }
   if(coin&&g.owns('s2_reverse')){g.take(2);msg(g,'硬貨の裏面 ＋2枚')}
   if(g.owns('s2_gauge')){
     g.seaGauge=(g.seaGauge||0)+paid;
     while(g.seaGauge>=13){g.seaGauge-=13;all(g,13);msg(g,'十三番の圧力計')}
   }
   if(b.lastCost!=null){
     if(!b.pass&&g.owns('s2_pass')&&paid+b.lastCost===3){
       b.pass=true;g.energy++;g.take(2);msg(g,'鯨の乗車券 ＋1 ／ 2枚');
     }
     if(g.owns('s2_hammer')&&paid>b.lastCost&&b.hammer<3){b.hammer++;all(g,8);msg(g,'競売人の木槌')}
   }
   b.lastCost=paid;b.types.push(c.type);
   const t=b.types;
   if(!b.fork&&g.owns('s2_fork')&&t.length>=3&&t.at(-1)!==t.at(-2)&&t.at(-2)!==t.at(-3)){
     b.fork=true;g.energy++;msg(g,'輪唱の音叉 ＋1');
   }
   if(g.owns('s2_noodle')&&!g.hand.length&&!b.noodle){b.noodle=true;g.take(2);msg(g,'替え玉無料券 ＋2枚')}
 }
 function discarded(g){
   const b=g.seaFight;
   if(!b||b.oar||!g.owns('s2_oar')||g.phase!=='battle')return;
   b.oar=true;g.energy++;
   if(b.cleaning)b.lateDraw=true;else g.take(1);
   msg(g,'渡し守の櫂 ＋1 ／ 1枚');
 }
 function stamp(g,key){
   const b=g.seaFight;
   if(!b||g.phase!=='battle'||!g.hp||g.turn!==1||!g.owns('s2_stamp')||b.stamp||!Number.isInteger(key))return false;
   const i=g.handKeys.indexOf(key);
   if(i<0||g.hand[i]==='s2rope'||g.vortexLocked?.some(v=>v.i===i))return false;
   b.stamp=removeHand(g,i);g.syncAilments();return true;
 }
 function end(g){
   const b=g.seaFight;
   if(!b)return;
   if(g.owns('s2_bell')&&!b.types.includes('攻撃'))all(g,12);
   if(g.owns('s2_robe')&&!b.types.includes('スキル'))g.gainBlock(10,false);
   if(g.owns('s2_bowl')){
     const fish=1+Math.min(4,Math.floor((g.seaSpend||0)/50));
     for(let i=0;i<fish&&!g.defeated();i++){
       const targets=g.enemies.filter(e=>e.hp);
       g.hurt(targets[Math.floor(g.randomOrder.random()*targets.length)],2,false,'effect');
     }
   }
 }
 function clean(g){
   const b=g.seaFight;
   if(!b)return;
   b.cleaning=false;
   if(b.lateDraw){b.lateDraw=false;g.take(1)}
 }
 function amber(g,kept,j){
   if(cards[g.hand[j]].mod!==7)return;
   const b=g.seaFight;
   (b.nextAmber??={})[kept]=(b.amber[g.handKeys[j]]||0)+1;
 }
 function resetKeys(g){
   const b=g.seaFight;if(!b)return;
   b.amber={};
   for(const [pos,n] of Object.entries(b.nextAmber||{}))if(cards[g.hand[pos]]?.mod===7)b.amber[g.handKeys[pos]]=n;
   delete b.nextAmber;
 }
 function afterRound(g){
   const h=g.enemies[0];
   if(g.stage!=='wreck'||!h.hp||g.tide!==2||h.flood>=3)return;
   const k=h.order[h.flood++];
   if(h.crew[k]==='waiting'){h.crew[k]='lost';msg(g,sea.crew[k]+'の区画が浸水','down')}
 }
 function breakLock(g,e){
   if(g.stage!=='hermit'||e.i!==1||e.hp||e.opened)return;
   e.opened=true;g.enemies[0].str+=5;g.events.push([0,'錠前破壊 ・ 筋力＋5','strength']);
 }
 function absorb(g,n){
   if(n<=0||!g.seaFight?.bubble)return false;
   g.seaFight.bubble--;msg(g,'最後の気泡 ・ '+n+'無効','shield');return true;
 }
 return {init,begin,dealRope,choice,valid,apply,action,used,discarded,stamp,breaks,end,clean,amber,resetKeys,afterRound,breakLock,absorb};
}
if(typeof module!=='undefined')module.exports=createSeaCombat;

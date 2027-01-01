'use strict';
function createAilments(cards){
 const specs=[
  ['injury','負傷',null,'使用不可。'],
  ['burn','火傷',null,'使用不可。ターン終了時に3ダメージ。'],
  ['debris','瓦礫',1,'使用すると廃棄。'],
  ['slashWound','裂傷',null,'使用不可。手札にある間、攻撃カード使用時にHPを1失う。'],
  ['confusion','混乱',null,'使用不可。引くと手札のランダムな1枚がこのターンコスト＋1。'],
  ['infection','感染',1,'ターン終了時、捨て札に感染を1枚追加（最大5枚）。使用で廃棄。'],
  ['timeBomb','時限爆弾',2,'保留。手札で3ターン経過すると15ダメージ。使用で解除・廃棄。'],
  ['sealLock','封印',1,'保留。手札の1枚を使用不可にする。手札から離れると解除。使用で廃棄。'],
  ['sunset','斜陽',null,'使用不可。ターン終了時に3ダメージ。日没ごとに倍増。']
 ];
 specs.forEach(([id,name,cost,desc],art)=>{
   cards[id]={id,name,art,ailment:true,type:'状態異常',rarity:'basic',cost:cost??0,
     unusable:cost==null,exile:cost!=null,keep:id==='timeBomb'||id==='sealLock',targetMode:'self',desc,tune:{}};
 });
 // Keep the source through shuffles and saves without adding entries to the card pool.
 for(const [id,kind] of [['a10Debris','debris'],['a10Confusion','confusion'],['a10Infection','infection']]){
   Object.defineProperty(cards,id,{value:{...cards[kind],id},configurable:true});
 }
 // The six lab bombs can enter the hand on different turns. The remaining
 // fuse travels with a card through discard, redraw, save and restore. The
 // ordinary timeBomb (including the broadcaster's delivery) keeps its rules.
 const timers=['labBomb1','labBomb2','labBomb3'];
 for(const [i,id] of timers.entries())Object.defineProperty(cards,id,{configurable:true,value:{
   ...cards.timeBomb,id,labFuse:i+1,desc:'保留。手札であと'+(i+1)+'ターン経過すると15ダメージ。使用または針を折ると解除。'
 }});
 Object.defineProperty(cards,'attrition',{configurable:true,value:{
   ...cards.sunset,id:'attrition',name:'衰耗',desc:'使用不可。ターン終了時に3ダメージ。ナナシが3ターンごとに＋3点。'
 }});
 Object.defineProperty(cards,'neuralgia',{configurable:true,value:{
   ...cards.slashWound,id:'neuralgia',name:'神経痛',desc:'使用不可。ターン終了時、このターンに使用したカードの枚数ぶんダメージ。'
 }});
 const neuralgiaDamage=g=>g.hand.filter(id=>id==='neuralgia').length*(g.played||0);
 const attritionPower=g=>3*Math.max(1,Math.ceil(g.turn/3));
 const attritionDamage=g=>g.hand.filter(id=>id==='attrition').length*attritionPower(g);
 const labBombs=g=>['hand','draw','discard'].reduce((n,k)=>n+g[k].filter(id=>timers.includes(id)).length,0);
 // Prioritize bombs that will explode first. Do not disturb the order of
 // the other cards or the hand keys when a needle breaks.
 function disarm(g){
   for(const pile of ['hand','draw','discard']){
     for(const id of timers){
       const i=pile==='draw'?g.draw.lastIndexOf(id):g[pile].indexOf(id);
       if(i<0)continue;
       if(pile==='draw'&&i>=g.draw.length-g.prepared.length)g.prepared.splice(i-(g.draw.length-g.prepared.length),1);
       takeOut(g,pile,i);
       g.events.push([-1,'時限爆弾を解除','shield']);
       return true;
     }
   }
   return false;
 }
 function tickBombs(g){
   for(let i=g.hand.length-1;i>=0;i--){
     const tick=timers.indexOf(g.hand[i]);
     if(tick<0)continue;
     if(tick)g.hand[i]=timers[tick-1];
     else{
       takeOut(g,'hand',i);
       g.events.push([-1,'時限爆弾が爆発','ailment']);
       damage(g,15);
     }
   }
 }
 // Each row belongs to an encounter, not an individual hit. The same rule drives intent and resolution.
 const rules=[
  ['down','瀕死時の初撃',p=>p.e.hp*4<=p.e.max&&!p.g.rampaged&&!p.e.rampaged,true],
  ['injury','残り1体',solo,false,'discard',1,'frail'],
  ['debris','装甲突進',p=>p.value>0&&p.e.block,true,'draw',1,'frail'],
  ['down','加速',at(2)],
  ['frail','2手目',at(1),true],
  ['frail','再生成功',p=>p.heal&&p.e.hp<p.e.max],
  ['down','3手目',at(2),true],
  ['frail','5枚以上使用',p=>p.g.played>=5],
  ['confusion','大技',at(2),true,'draw',1,'down'],
  ['down','蓄電',at(2)],
  ['slashWound','白牙・黒牙の裂傷攻撃',p=>p.move?.rend,true],
  ['burn','装甲破壊失敗',p=>p.index===1&&p.e.block,true,'discard',2],
  ['frail','2手目',at(1),true],
  null, // 夜宴の伯爵
  ['confusion','幻惑の光',at(2),false,'draw'],
  ['burn','裁きの翼の3手目',p=>p.move?.burn,false,'discard',2],
  ['dexPenalty','新月で被弾、または下弦の月',p=>p.index===0||p.index===3,false,'hand',2],
  null, // 黒鉄の剣聖・ガイウス
  ['frail','満潮',at(2),true],
  ['infection','増水',at(1),true,'discard'],
  ['down','満潮で初めて反撃を受けた次のターン',p=>p.index===2&&!p.g.shocked],
  ['injury','増水の吸血',at(1),true,'discard',2],
  ['frail','増水',at(1),true],
  ['down','満潮の装甲展開',at(2)],
  ['down','満潮',at(2),true],
  ['timeBomb','戦闘開始',()=>false],
  ['frail','満潮延長',extension],
  ['slashWound','乱牙の満潮攻撃',p=>p.index===2&&p.e.i===1,true],
  ['infection','汚染拡大',p=>p.move.infections>0,false,'draw'],
  ['down','干潮',at(0),true],
  ['frail','干潮',at(0),true],
  null, // 渦潮の魔人は手札を吸収する
  ['infection','翠の幼体は捨て札に1枚、成体は山札に2枚',()=>false,false,'draw'],
  ['down','満潮初日',extension],
  ['frail','誘爆前の満潮の魚雷',p=>p.index===2&&!p.e.detonated&&!p.move.interrupted,true],
  ['frail','天地海嘯',p=>p.move.wrath,true],
  ['down','増幅中の2手目',device('増幅',1)],
  ['frail','防壁中の2手目',device('防壁',1)],
  ['down','修復中の3手目',device('修復',2)],
  ['injury','強化狙撃',device('照準',2),true,'discard',2],
  ['frail','分身の追撃',p=>p.e.device==='分身'&&p.value,true],
  ['sealLock','妨害装置の稼働中は毎ターン',p=>p.has('妨害')],
  ['frail','3手目の副砲',p=>p.e.device==='副砲'&&p.index===2,true],
  ['burn','燃料消費',device('燃料',2),true,'discard',2],
  ['frail','天罰執行',p=>p.move.punish,true,'hand',2],
  ['frail','防壁モード',p=>p.move.mode==='防壁',true],
  ['timeBomb','カウント開始',()=>false],
  ['confusion','妨害命令',p=>p.move.jam,false,'draw'],
  null,
  ['frail','殲滅駆動',p=>p.move.overdrive,true,'hand',2],
  ['sunset','6枚使用ごと・日没時',()=>false,false,'discard'],
  ['frail','副砲稼働中の2手目',device('副砲',1)],
  ['down','第1形態・修復装置再建',p=>p.g.enemies[0].infinityForm===1&&p.index===2&&!p.g.enemies[1].hp],
  ['down','神罰で脱力、終末演算・終焉の光で弱体',p=>!!p.move.condition]
 ];
 function at(index){return p=>p.index===index}
 function extension(p){return p.index===2&&!p.g.extended}
 function solo({g}){return !g.pairTriggered&&g.enemies.filter(x=>x.hp).length===1}
 function device(name,index){return p=>p.index===index&&p.has(name)}
 function rule(stage,g){
   if(!rules[stage])return null;
   const [key,condition,test,hit=false,pile='hand',count=1,early]=rules[stage];
   if(stage===46)return {id:key,condition,test,hit,pile,count,text:'カウント開始時に時限爆弾。3ターンで20ダメージ。使用で装置に50固定ダメージ。'};
   if(stage===32)return {id:key,condition,test,hit,pile,count,text:condition+'の感染を追加（合計最大5枚）'};
   if(stage===28)return {id:key,condition,test,hit,pile,count,text:'汚染拡大 → 進化段階に応じて山札に感染を追加（合計最大5枚）'};
   if(key==='dexPenalty'){
     const label='敏捷−'+count+'（1T）';
     return {id:key,condition,test,hit,count,label,text:condition+' → 次ターン'+label};
   }
   let id=key;
   if(g){
     if(stage===0&&(g.first||g.rampaged))return null;
     if(early&&g.floor<9)id=early;
     if(stage===53&&g.enemies[0].epoch>=2)id='frail';
   }
   const name=cards[id]?.name||(id==='down'?'脱力':'弱体');
   const label=name+(cards[id]?'×'+count:count+'T');
   const where=cards[id]?['手札','山札','捨て札'][['hand','draw','discard'].indexOf(pile)]+'に':'';
   const text=condition+(hit?'で被弾':'')+' → '+where+label+(!g&&early?'（8階まで'+(early==='down'?'脱力':'弱体')+'）':'');
   return {id,condition,test,hit,pile,count,label,text};
 }
 function predict(g,e,plan){
   const stage=e.stage??g.stage,r=rule(stage,g);
   if(!r||!e.hp)return;
   if(stage===32){
     if(e.species!==2||!e.age)return;
     const count=Math.min(e.age,5-copies(g,'infection'));
     if(count>0)return {id:r.id,pile:e.age===1?'discard':'draw',count,label:'感染×'+count,
       text:(e.age===1?'捨て札':'山札')+'に感染×'+count};
     return;
   }
   if(stage===28){
     // Hand infections multiply before the enemy acts. During resolution
     // the hand has already been discarded, so only actual copies remain.
     const pending=g.hand.filter(id=>id==='infection').length;
     const count=Math.min(plan.move.infections,5-copies(g,'infection')-pending);
     if(count<=0)return;
     return {id:r.id,pile:r.pile,count,label:'感染×'+count,text:'汚染拡大 → 山札に感染×'+count};
   }
   if(stage===15&&plan.move?.burn){
     const {test,...burn}=r,count=plan.move.burn;
     return {...burn,count,label:'火傷×'+count,text:'裁きの翼 → 捨て札に火傷×'+count};
   }
   if(!!e.device!==[40,42].includes(stage))return;
   if(stage===51&&plan.move.gunOffline)return;
   if(stage===53&&plan.move.condition){
     const id=plan.move.condition;
     return {id,label:(id==='frail'?'弱体':'脱力')+'1T',count:1,text:r.text};
   }
   if(stage===52&&plan.move.phaseFrail)return {id:'frail',count:1,label:'弱体1T',text:plan.move.name+' → 弱体1T'};
   if(stage===11&&plan.move?.explode){
     const {test,...burn}=r;
     return {...burn,hit:false,text:'炉心爆発 → 捨て札に火傷×2'};
   }
   if(stage===20&&g.shockTurn===g.turn)return {id:'down',label:'脱力1T',text:r.text};
   const has=name=>g.enemies.some(d=>d.device===name&&d.hp&&(d.owner??0)===e.i);
   if(r.test({...plan,e,g,has})){
     const {test,...effect}=r;
     if(effect.id==='dexPenalty')effect.hit=plan.index===0;
     return effect;
   }
 }
 const piles=['hand','draw','discard'];
 const infection=id=>id==='infection'||id==='a10Infection';
 const copies=(g,id)=>piles.reduce((n,k)=>n+g[k].filter(x=>infection(id)?infection(x):x===id).length,0);
 function inflict(g,r){
   if(!g.hp||!r||g.queen&&g.queenBlockStatus())return;
   const {id,pile,count}=r;
   if(id==='labHowl'){
     g.labHowl=count;
     g.strength-=count;
     g.events.push([-1,r.label,'down']);
     return;
   }
   if(id==='dexPenalty'){
     g.dexPenalty=count;
     g.dexterity-=count;
     g.events.push([-1,r.label,'down']);
     return;
   }
   if(!cards[id]){
     const amount=id==='down'&&g.softenWeak?g.softenWeak(count??1):count??1;
     if(!amount)return;
     g[id]=(g[id]??0)+amount;
     g.events.push([-1,r.label,id]);
     return;
   }
   for(let i=0;i<count;i++){
     if(infection(id)&&copies(g,id)>=5)break;
     if(cards[id].keep&&!cards[id].labFuse&&(copies(g,id)||g.incoming.includes(id)))break;
     if(pile==='hand')g.incoming.push(id);
     else if(pile==='draw'){
       if(g.quarantineStatus?.(id))continue;
       const slots=Math.max(0,g.draw.length-g.prepared.length)+1;
       g.draw.splice(Math.floor(g.randomOrder.random()*slots),0,id);
     }else{
       if(g.quarantineStatus?.(id))continue;
       g.discardCard(id);
     }
     g.events.push([-1,cards[id].name,'ailment']);
   }
 }
 function resolve(g,r,lost,recovery,stage=g.stage){
   if(!r||(r.hit&&lost<=0)||(stage===5&&!recovery))return;
   if(stage===20||stage===46)return;
   inflict(g,r);
 }
 function reset(g){
   delete g.edenLock;
   delete g.a10Down;
   delete g.a10Confused;
   delete g.labUses;delete g.labCuts;delete g.labHowl;
   g.dexPenalty=0;
   Object.assign(g,{down:0,incoming:[],sealedKey:null,fuse:0,lockedSlot:-1,shockTurn:0,shocked:false,rampaged:false,pairTriggered:false});
 }
 function sealed(g,i){return (g.formationSeal!=null&&g.handKeys[i]===g.formationSeal)||(g.sealedKey!=null&&g.handKeys[i]===g.sealedKey&&g.hand.includes('sealLock'))}
 function drawEffect(g,id){
   if(id==='timeBomb'&&!g.fuse)g.fuse=3;
   if(id!=='confusion'&&id!=='a10Confusion'&&id!=='sealLock')return;
   const targets=g.hand.map((k,i)=>i).filter(i=>!cards[g.hand[i]].unusable&&g.hand[i]!=='alAsh'&&g.hand[i]!=='sealLock');
   if(!targets.length)return;
   const i=targets[Math.floor(g.randomOrder.random()*targets.length)];
   if(id==='a10Confusion'){
     const key=g.handKeys[i];
     g.a10Confused??={};
     g.a10Confused[key]=(g.a10Confused[key]||0)+1;
   }
   else if(id==='confusion')g.discounts[i]=(g.discounts[i]||0)-1;
   else g.sealedKey=g.handKeys[i];
 }
 function begin(g){
   if(!g.lineup&&g.turn===1&&g.enemies.some(e=>(e.stage??g.stage)===25))inflict(g,rule(25,g));
   if(g.foe?.genesis)for(const d of g.enemies)if(d.hp&&d.device==='妨害')for(let n=0;n<d.output;n++)g.incoming.push('sealLock');
   if(g.stage===46&&g.turn===g.enemies[0].trialStart&&g.enemies[1]?.hp)inflict(g,rule(g.stage,g));
   for(const id of g.incoming.splice(0)){
     const space=g.hand.length<g.handLimit;
     g.give(id);
     if(space)drawEffect(g,id);
   }
   if(g.hand.includes('sealLock')&&g.sealedKey==null)drawEffect(g,'sealLock');
 }
 function damage(g,n){
   n=g.incomingDamage(n);
   const blocked=Math.min(n,g.block);
   g.block-=blocked;
   const hp=g.hp;
   g.lose(n-blocked);
   g.events.push([-1,hp===g.hp?'ブロック':'−'+(hp-g.hp),hp===g.hp?'shield':'hit']);
 }
 function bombDamage(g){
   return g.foe?.guilty?.bomb??15;
 }
 function endDamage(g){
   const lab=g.foe?.mutation?g.incomingDamage(attritionDamage(g))+g.incomingDamage(neuralgiaDamage(g))+g.hand.filter(id=>id==='labBomb1').length*g.incomingDamage(15):0;
   const trial=g.labTrial?.pain?g.incomingDamage(g.labTrial.pain):0;
   return lab+trial+(g.foe?.eden?g.incomingDamage(g.sunsetCount(g.hand)*g.sunsetPower()):0)+
     g.incomingDamage(g.hand.filter(id=>id==='burn'||id==='s1burn').length*3)+
     g.incomingDamage(g.hand.includes('timeBomb')&&g.fuse===1&&!g.bombStoppedByBind?.()?bombDamage(g):0);
 }
 function spreadInfection(g){
   for(const id of g.hand)if(infection(id)&&copies(g,id)<5&&!g.quarantineStatus?.(id))g.discardCard(id);
 }
 function end(g){
   const burns=g.hand.filter(id=>id==='burn'||id==='s1burn').length;
   if(burns)damage(g,3*burns);
   if(g.foe.mutation){
     if(g.labTrial?.pain){
       g.events.push([-1,'治験の副作用 '+g.labTrial.pain,'down']);
       damage(g,g.labTrial.pain);
     }
     const lost=attritionDamage(g);
     if(lost)damage(g,lost);
     const nerve=neuralgiaDamage(g);
     if(nerve)damage(g,nerve);
     tickBombs(g);
   }
   if(g.foe.eden&&g.hand.includes('sunset'))damage(g,g.sunsetCount(g.hand)*g.sunsetPower());
   spreadInfection(g);
   if(g.hand.includes('timeBomb')&&--g.fuse<=0){
     remove(g,'timeBomb');
     damage(g,bombDamage(g));
   }
 }
 function takeOut(g,k,i){
   if(g.steam&&(k==='discard'||k==='draw'))g.removePileCard(k,i);
   else g[k].splice(i,1);
   if(k==='hand'){g.discounts.splice(i,1);g.handKeys.splice(i,1)}
 }
 function remove(g,id){
   if(id==='sealLock')g.sealedKey=null;
   else if(id==='timeBomb')g.fuse=0;
   for(const k of [...piles,'prepared','incoming']){
     for(let i=g[k].length-1;i>=0;i--)if(g[k][i]===id){
       takeOut(g,k,i);
     }
   }
 }
 function clearA10(g,id){
   if(g.a10Down){
     g.down=Math.max(0,g.down-g.a10Down);
     delete g.a10Down;
   }
   if(id){
     remove(g,id);
     g.gone=g.gone.filter(card=>card!==id);
     if(id==='a10Confusion')delete g.a10Confused;
   }
 }
 function sync(g){
   if(g.foe?.genesis&&g.purgeStamp!==g.enemies[0].purgeStamp){
     remove(g,'sealLock');
     g.purgeStamp=g.enemies[0].purgeStamp;
   }
   if(g.stage===46&&!g.enemies[1]?.hp)remove(g,'timeBomb');
   if(g.enemies.some(e=>(e.stage??g.stage)===41)&&!g.enemies.some(e=>e.device==='妨害'&&e.hp))remove(g,'sealLock');
   if(!g.hand.includes('sealLock'))g.sealedKey=null;
   if(!copies(g,'timeBomb'))g.fuse=0;
 }
 return {attritionPower,labBombs,disarm,rule,predict,resolve,inflict,reset,begin,drawEffect,endDamage,end,sync,sealed,spreadInfection,remove,clearA10,clearSeal:g=>remove(g,'sealLock'),clearConfusion:g=>remove(g,'confusion'),clearInfection:g=>remove(g,'infection')};
}
if(typeof module!=='undefined')module.exports=createAilments;

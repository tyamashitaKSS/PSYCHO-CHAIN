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
  ['sealLock','封印',1,'保留。手札の1枚を使用不可にする。手札から離れると解除。使用で廃棄。']
 ];
 specs.forEach(([id,name,cost,desc],art)=>{
   cards[id]={id,name,art,ailment:true,type:'状態異常',rarity:'basic',cost:cost??0,
     unusable:cost==null,exile:cost!=null,keep:art>=6,targetMode:'self',desc,tune:{}};
 });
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
  ['slashWound','残り1体',solo],
  ['burn','装甲破壊失敗',p=>p.index===1&&p.e.block,true,'discard',2],
  ['frail','2手目',at(1),true],
  ['frail','吸血で8以上回復',p=>p.value>0&&p.e.max-p.e.hp>=8,true],
  ['confusion','ブロック',at(2),false,'draw'],
  ['burn','3手目の連撃',at(2),true,'discard',2],
  ['down','下弦の月',at(3)],
  ['frail','牽制斬り',at(1),true],
  ['frail','満潮',at(2),true],
  ['infection','増水',at(1),true,'discard'],
  ['down','満潮で初めて反撃を受けた次のターン',p=>p.index===2&&!p.g.shocked],
  ['injury','増水の吸血',at(1),true,'discard',2],
  ['frail','増水',at(1),true],
  ['down','満潮の装甲展開',at(2)],
  ['down','満潮',at(2),true],
  ['timeBomb','戦闘開始',()=>false],
  ['frail','満潮延長',extension],
  ['slashWound','満潮',at(2),true],
  ['infection','満潮から干潮',at(2),false,'draw'],
  ['down','干潮',at(0),true],
  ['frail','干潮',at(0),true],
  ['down','増水スキップ',p=>!p.index&&p.g.turn%5===1],
  ['infection','干潮で25未満',p=>!p.index&&p.e.taken<25,false,'draw'],
  ['down','満潮延長',extension],
  ['frail','満潮の魚雷',at(2),true],
  ['frail','HP半分以下の干潮',p=>!p.index&&p.e.hp*2<=p.e.max,true],
  ['down','増幅中の2手目',device('増幅',1)],
  ['frail','防壁中の2手目',device('防壁',1)],
  ['down','修復中の3手目',device('修復',2)],
  ['injury','強化狙撃',device('照準',2),true,'discard',2],
  ['frail','分身の追撃',p=>p.e.device==='分身'&&p.value,true],
  ['sealLock','妨害中の2手目',device('妨害',1)],
  ['frail','3手目の副砲',p=>p.e.device==='副砲'&&p.index===2,true],
  ['burn','燃料消費',device('燃料',2),true,'discard',2],
  ['down','装置再建',p=>p.g.enemies.some(d=>d.device&&!d.hp&&!d.rebuilt)],
  ['frail','防壁モード',p=>!(p.g.turn%2)&&p.has('防壁'),true],
  ['timeBomb','処刑装置起動',device('処刑',2)],
  ['confusion','装置交換',p=>!(p.g.turn%2)&&p.g.enemies.some(d=>d.device&&d.hp),false,'draw'],
  ['down','修復中の3手目',device('修復',2)],
  ['frail','動力2基の3手目',p=>p.index===2&&p.g.enemies.filter(d=>d.device==='動力'&&d.hp).length===2,true],
  ['sealLock','増幅中の3手目',device('増幅',2)],
  ['frail','副砲稼働中の2手目',device('副砲',1)],
  ['down','修復装置再建',p=>p.index===2&&!p.g.enemies[1].hp],
  ['down','3手目（換装後は弱体）',at(2)]
 ];
 function at(index){return p=>p.index===index}
 function extension(p){return p.index===2&&!p.g.extended}
 function solo({g}){return !g.pairTriggered&&g.enemies.filter(x=>x.hp).length===1}
 function device(name,index){return p=>p.index===index&&p.has(name)}
 function rule(stage,g){
   const [key,condition,test,hit=false,pile='hand',count=1,early]=rules[stage];
   let id=key;
   if(g){
     if(stage===0&&(g.first||g.rampaged))return null;
     if(early&&g.floor<9)id=early;
     if(stage===53&&g.enemies[0].changed)id='frail';
   }
   const name=cards[id]?.name||(id==='down'?'脱力':'弱体');
   const label=name+(cards[id]?'×'+count:'1T');
   const where=cards[id]?['手札','山札','捨て札'][['hand','draw','discard'].indexOf(pile)]+'に':'';
   const text=condition+(hit?'で被弾':'')+' → '+where+label+(!g&&early?'（8階まで'+(early==='down'?'脱力':'弱体')+'）':'');
   return {id,condition,test,hit,pile,count,label,text};
 }
 function predict(g,e,plan){
   const stage=e.stage??g.stage,r=rule(stage,g);
   if(!r||!e.hp||!!e.device!==[40,42].includes(stage))return;
   if(stage===20&&g.shockTurn===g.turn)return {id:'down',label:'脱力1T',text:r.text};
   const has=name=>g.enemies.some(d=>d.device===name&&d.hp&&(d.owner??0)===e.i);
   if(r.test({...plan,e,g,has})){
     const {test,...effect}=r;
     return effect;
   }
 }
 const piles=['hand','draw','discard'];
 const copies=(g,id)=>piles.reduce((n,k)=>n+g[k].filter(x=>x===id).length,0);
 function inflict(g,r){
   if(!g.hp||!r)return;
   const {id,pile,count}=r;
   if(!cards[id]){
     if(g[id])return;
     g[id]=1;
     g.events.push([-1,r.label,id]);
     return;
   }
   for(let i=0;i<count;i++){
     if(id==='infection'&&copies(g,id)>=5)break;
     if(cards[id].keep&&(copies(g,id)||g.incoming.includes(id)))break;
     if(pile==='hand')g.incoming.push(id);
     else if(pile==='draw'){
       const slots=Math.max(0,g.draw.length-g.prepared.length)+1;
       g.draw.splice(Math.floor(g.randomOrder.random()*slots),0,id);
     }else g.discard.push(id);
     g.events.push([-1,cards[id].name,'ailment']);
   }
 }
 function resolve(g,r,lost,recovery,stage=g.stage){
   if(!r||(r.hit&&lost<=0)||(stage===13&&recovery<8)||(stage===5&&!recovery))return;
   if(stage===20||stage===46)return;
   inflict(g,r);
 }
 function reset(g){
   Object.assign(g,{down:0,incoming:[],sealedKey:null,fuse:0,lockedSlot:-1,shockTurn:0,shocked:false,rampaged:false,pairTriggered:false});
 }
 function sealed(g,i){return g.sealedKey!=null&&g.handKeys[i]===g.sealedKey&&g.hand.includes('sealLock')}
 function drawEffect(g,id){
   if(id==='timeBomb'&&!g.fuse)g.fuse=3;
   if(id!=='confusion'&&id!=='sealLock')return;
   const targets=g.hand.map((k,i)=>i).filter(i=>!cards[g.hand[i]].unusable&&g.hand[i]!=='alAsh'&&g.hand[i]!=='sealLock');
   if(!targets.length)return;
   const i=targets[Math.floor(g.randomOrder.random()*targets.length)];
   if(id==='confusion')g.discounts[i]=(g.discounts[i]||0)-1;
   else g.sealedKey=g.handKeys[i];
 }
 function begin(g){
   if(g.turn===1&&g.enemies.some(e=>(e.stage??g.stage)===25))inflict(g,rule(25,g));
   if(g.stage===46&&g.turn%3===1&&g.enemies[1]?.hp)inflict(g,rule(g.stage,g));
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
 function endDamage(g){
   return g.incomingDamage(g.hand.filter(id=>id==='burn').length*3)+g.incomingDamage(g.hand.includes('timeBomb')&&g.fuse===1?15:0);
 }
 function end(g){
   const burns=g.hand.filter(id=>id==='burn').length;
   if(burns)damage(g,3*burns);
   for(const id of g.hand)if(id==='infection'&&copies(g,id)<5)g.discard.push(id);
   if(g.hand.includes('timeBomb')&&--g.fuse<=0){
     remove(g,'timeBomb');
     damage(g,15);
   }
 }
 function remove(g,id){
   if(id==='sealLock')g.sealedKey=null;
   else g.fuse=0;
   for(const k of [...piles,'prepared','incoming']){
     const i=g[k].indexOf(id);
     if(i<0)continue;
     g[k].splice(i,1);
     if(k==='hand'){g.discounts.splice(i,1);g.handKeys.splice(i,1)}
   }
 }
 function sync(g){
   if(g.stage===46&&!g.enemies[1]?.hp)remove(g,'timeBomb');
   if(g.enemies.some(e=>(e.stage??g.stage)===41)&&!g.enemies.some(e=>e.device==='妨害'&&e.hp))remove(g,'sealLock');
   if(!g.hand.includes('sealLock'))g.sealedKey=null;
   if(!copies(g,'timeBomb'))g.fuse=0;
 }
 return {rule,predict,resolve,inflict,reset,begin,drawEffect,endDamage,end,sync,sealed};
}
if(typeof module!=='undefined')module.exports=createAilments;

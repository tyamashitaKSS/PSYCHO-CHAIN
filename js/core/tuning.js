'use strict';
// Special effects list their parameters in the same order as the description.
function cardTuning(cards){
 const ruleDefaults={frostLimit:10,frostPercent:20,frostLoss:1,stanceLimit:10,iaiNeed:3,voidNeed:5,iaiBase:10,iaiBoost:25,voidScale:2};
 const rules={...ruleDefaults};
 const special={
  car:{auto:1},sign:{road:1},pole:{wire:2},box:{cargo:1},lift:{recover:3},double:{bindScale:2},
  road:{bind:2},auto:{rock:2},bloodarm:{bloodStep:4,hit:10,minHits:1},
  spawn:{shard:1},lance:{spear:1},blizzard:{all:6,shard:1},leap:{replays:3},
  dual:{extraHits:1},point:{weak:1,down:1,fist:20},
  barricade:{block:6},
  hit:{hit:7},guard:{block:6,down:2},bind:{hit:3,bind:3},quake:{all:4,rock:2},
  big:{all:10,rock:3},power:{power:3,bound:2},iron:{bind:5},tight:{hit:5,scale:2},
  jail:{bindAll:4},echo:{echo:2},
  wall:{block:7,bind:2},focus:{draw:2},
  unlock:{energy:2,self:3},spread:{bind:6},recycle:{hit:10},
  claw:{self:2,hit:12},skin:{block:8,beastBlock:12},cut:{hit:7,wound:5,weak:2},
  thorn:{block:5,beastDraw:1},clot:{pay:3,block:14},rage:{self:2,str:1},scent:{draw:1,beastDraw:2},
  burst:{self:5,energy:2},harden:{block:16},roar:{initialStr:1,selfStr:1},instinct:{beastDraw:1,beastBlock:4},bite:{hit:8},
  rash:{self:3,all:8,wounds:4,weakAll:2},rend:{hit:6,scale:2,wound:4},
  fury:{self:3,hit:7,hits:3},ram:{scale:2},venom:{wound:11,scar:2},
  frost:{hit:8,freeze:2},icewall:{block:8,freeze:1},chill:{all:5,freezeAll:3},
  grow:{grow:1,block:6},borrow:{energy:2,debt:1},future:{draw:3,drawDebt:1},
  shatter:{hit:21},sleet:{all:7,shard:1},winter:{block:6,scale:4},pierce:{hit:3,freeze:2},
  snow:{block:9,shard:1},zero:{freezeAll:5,grow:1},slash:{blade:8,yang:1},palm:{fist:7,down:1,weak:1},sheath:{block:6,yin:1},
  dodge:{block:8},riposte:{block:9},breakdown:{fist:5,weak:1},sweep:{fist:6,down:1},
  vital:{fist:9,weak:1,down:1},kick:{fist:5,hits:3},meditate:{yin:2,yang:2},flash:{blade:4},flurry:{blade:5,hits:3},
  dance:{dance:2},see:{draw:1},shadow:{block:5,weak:1},tempest:{sweepBlade:7},
  void:{block:12},twin:{blade:6,hits:4}
 };
 const fixed=new Set('transform breakIce free swap carry repeat iai void launch convertLine restoreLine restoreAll openEye deathPoint'.split(' '));
 const defaults={},original=structuredClone(cards);
 for(const c of Object.values(original)){
  const d=defaults[c.id]={cost:c.cost};
  if(c.timeStop)d.stopCost=0;
  if(c.atk)d.atk=c.atk;
  if(c.ice)d.ice=c.ice;
  if(c.bonusBlock)d.bonusBlock=c.bonusBlock;
  if(c.bonusDraw)d.bonusDraw=c.bonusDraw;
  if(!c.actions)Object.assign(d,special[c.base||c.id]);
  for(const [op,n] of c.actions||[]){
   if(fixed.has(op))continue;
   if(Object.hasOwn(d,op))throw Error(c.id+' duplicate '+op);
   d[op]=n;
  }
  if(c.id==='sunStrike'||c.id==='eclipse')d.hits=c.id==='sunStrike'?2:3;
  if(c.owner==='ice'&&!('freeze' in d||'freezeAll' in d))d[c.targetMode==='single'?'addFreeze':'addFreezeAll']=0;
  if(c.owner==='eye'&&!c.ultimate){
   if(!('yin' in d))d.addYin=0;
   if(!('yang' in d))d.addYang=0;
  }
  if(c.id==='power+')d.bound=2;
  if((c.base||c.id)==='blood_strike')d.beastHit=c.base?13:10;
  if((c.base||c.id)==='rage')Object.assign(d,{rageEvery:2,rageGain:1});
 }
 function render(id,patch={},r=rules){
  const c=original[id],v={...defaults[id],...patch};
  const result={...c,cost:v.cost,tune:v};
  for(const k of ['atk','ice','bonusBlock'])if(k in v)result[k]=v[k];
  let desc=c.desc;
  const nums=desc.match(/\d+/g)?.map(Number)||[];
  if(c.actions){
   let pos=0;
   result.actions=c.actions.map(([op,n])=>{
    if(fixed.has(op))return [op,n];
    const next=v[op];
    if(op==='beastGuard')nums[1]=v.block+next;
    else if(c.id.startsWith('blood_追い打ち')&&!c.base){
     if(next!==n)desc='対象の傷の'+next+'倍ダメージ';
    }else if(c.id.startsWith('ice_蒼月の槍')){
     if(next!==n||v.glacier!==v.spear)desc='巨大氷塊を'+v.glacier+'枚、氷槍を'+v.spear+'枚保留。'+v.bonusBlock+'ブロック';
    }else if(op==='counter'&&!nums.slice(pos).includes(n)){
     if(next!==n)desc=desc.replace('次の被攻撃時','次の@回の被攻撃時');
    }else if((op==='stance'||op==='grow')&&desc.includes('最大')){
     if(next!==n)desc=desc.replace('最大',op==='stance'?'＋@':'@段階');
    }else{
     const index=nums.indexOf(n,pos);
     if(index<0)throw Error(id+' '+op);
     nums[index]=next;pos=index+1;
     if(op==='beast')nums[index+1]=next*1.5;
    }
    return [op,next];
   });
   if(c.ultimate&&v.hits)nums[1]=v.hits;
   if(id==='power+')nums[1]=v.bound;
   if(v.beastHit!=null)nums[1]=v.beastHit;
  }else{
   Object.keys(special[c.base||id]||{}).forEach((k,i)=>nums[i]=v[k]);
   if(c.ice)nums[0]=v.ice;
  }
  if((c.base||id)==='rage'){nums[2]=v.rageEvery;nums[3]=v.rageGain}
  if(c.bonusBlock)nums[nums.length-1]=v.bonusBlock;
  let i=0;
  result.desc=desc===c.desc||desc.includes('@')?
   desc.replace(/\d+/g,()=>nums[i++]).replace('@',v.counter??v.stance??v.grow):desc;
  if((c.base||id)==='drawblade'||c.actions?.some(([op])=>op==='iai')){
   result.desc=(v.yang?'陽＋'+v.yang+'後、':'')+'抜刀。'+r.iaiBase+'ダメージ。陽'+r.iaiNeed+'以上で'+r.iaiBoost+(c.bonusBlock?'。'+v.bonusBlock+'ブロック':'');
  }
  if(v.bonusDraw)result.desc+='。'+v.bonusDraw+'枚引く';
  if(v.addFreeze)result.desc+='。対象に凍結'+v.addFreeze;
  if(v.addFreezeAll)result.desc+='。全体に凍結'+v.addFreezeAll;
  if(v.addYin)result.desc+='。陰＋'+v.addYin;
  if(v.addYang)result.desc+='。陽＋'+v.addYang;
  if(c.timeStop)result.desc+='。時間加速 '+v.cost+'→'+Math.min(v.cost,v.stopCost);
  return result;
 }
 function limits(id,key){
  if(id==='$rules')return {min:['frostPercent','frostLoss'].includes(key)?0:1,
   max:{frostLimit:99,frostPercent:200,frostLoss:99,stanceLimit:20,iaiNeed:20,voidNeed:20,voidScale:10}[key]||999};
  if(['freeze','freezeAll','addFreeze','addFreezeAll'].includes(key))return {min:0,max:99};
  if(['yin','yang','addYin','addYang','balance','needYin','needYang','spendYin','spendYang'].includes(key))return {min:0,max:20};
  if(['hits','extraHits','minHits','replays','recover','bindScale'].includes(key))return {min:1,max:30};
  const repeatDraw=defaults[id].lancePower&&defaults[id].draw&&!original[id].exile;
  const zero=['stopCost','self','debt','drawDebt','pay'].includes(key)||key==='cost'&&!repeatDraw;
  return {min:zero?0:1,max:{rageEvery:99,cost:9,stopCost:9,volleyBase:5,charge:5,volleyScale:2,forge:12}[key]||999};
 }
 function apply(changes){
  for(const [id,patch] of Object.entries(changes)){
   const table=id==='$rules'?ruleDefaults:defaults[id];
   if((id!=='$rules'&&!Object.hasOwn(defaults,id))||!patch||typeof patch!=='object'||Array.isArray(patch))throw Error('カードIDが不正です');
   for(const [key,n] of Object.entries(patch)){
    const {min,max}=limits(id,key);
    if(!Object.hasOwn(table,key)||!Number.isInteger(n)||n<min||n>max)
     throw Error(id+' / '+key+' の値が不正です');
   }
  }
  Object.assign(rules,ruleDefaults,changes.$rules);
  for(const id of Object.keys(defaults))cards[id]=render(id,changes[id]);
 }
 return {defaults,render,apply,limits,ruleDefaults,rules};
}
if(typeof module!=='undefined')module.exports=cardTuning;

'use strict';
// Red Queen: the deck only contains the original IDs. Verdict faces are real
// combat IDs, so moving, copying, polishing or saving a card preserves its face.
function createQueen(heroes,cards,rows){
 const tiers={basic:[],common:[],uncommon:[],rare:[]};
 const idFor=(code,tone='',up=false)=>(code==='XIII'?'XIII':code==='Forge'?'amane_rqB01':'rq'+code)+tone+(up?'+':'');
 const acts={W:'スキル',K:'攻撃'};
 const single=new Set(['R02','R05','B03K','F03W','A03W','G01W','R06W']);
 const lawCode=n=>'L'+String(n).padStart(2,'0');
 const lawID=n=>idFor(lawCode(n));
 const pool=[];
 function register(row,art,forge=false){
  const [code,group,price,...faces]=row;
  const law=code[0]==='L'?Number(code.slice(1)):code==='XIII'?13:0;
  const rarity=forge||code[0]==='B'?'basic':law||code==='Throne'?'rare':Number(code.slice(1))<=4?'common':'uncommon';
  if(!forge&&law!==13){
   tiers[rarity].push(idFor(code));
   if(rarity!=='basic')pool.push(idFor(code));
  }
  for(const [i,tone] of ['','W','K'].entries())for(const up of [false,true]){
   const id=idFor(code,tone,up),base=idFor(code,tone);
   const isBoss=law===13&&!tone;
   let [name,desc]=faces.slice(i*2,i*2+2);
   let cost=price;
   // Keep an upgrade on the physical card, including when a judgment changes its type.
   if(up&&law!==13){
    if(code==='B02')desc=['罪＋2','2枚引く','刑罰＋4'][i];
    else if(code==='B01'||forge)desc=[forge?'罪＋6':'罪＋4','次に敵が得るブロックを2回奪う','敵全員のブロックを奪い、刑罰＋5'][i];
    else if(code==='B03')desc=['8ブロックを得る','敵1体につき5ブロックを得る','敵1体から筋力を2奪う'][i];
    else if(code==='B04')desc=['次の敵行動に罪＋4','次の再犯で罪＋5','再犯1回につき刑罰＋4'][i];
    else if(code==='B05'||code==='H02')desc=code==='B05'?['2枚引く','3枚引く','刑罰＋6'][i]:['3枚引く','4枚引く','刑罰＋20'][i];
    else cost=Math.max(0,price-1);
   }
   const type=acts[tone]||(group==='冤罪'?'攻撃':rarity==='rare'?'パワー':'スキル');
   const target=single.has(code+tone);
   const targetMode=target?'single':tone==='K'?'area':'self';
   const ethereal=law===13&&!up;
   const bossLines=['次の自分のターンから','第一条〜第十二条を','すべて重ねて制定する。'];
   if(isBoss)desc=bossLines.join('');
   else if(tone==='K'&&!desc.includes('刑罰')&&!desc.includes('《断罪》'))desc='《断罪》時、'+desc;
   else if(group==='冤罪'&&!tone)desc='冤罪。'+desc;
   if(ethereal)desc='エセリアル。'+desc;
   if(!desc.endsWith('。'))desc+='。';
   cards[id]={id,owner:'queen',code,group,art,law,tone,name:name+(up?'＋':''),cost,desc,
     rarity,type,target,targetMode,ethereal,tune:{cost},
     ...(isBoss?{bossPower:true,lines:bossLines}:{}),...(up?{base}:{upgrade:base+'+'})};
  }
 }
 rows.forEach((row,i)=>register(row,i));
 register(['Forge','冤罪',1,'銀印の勅令','罪＋4','銀印の献上命令','次に敵が得るブロックを奪う','銀印の没収令','敵全員のブロックを奪う'],0,true);
 // Indexed by the displayed sword form. The battle gauge and the preview use the same thresholds.
 const forms=[null,
  {min:0,white:2,repeatWhite:1,classicWhite:8,black:5,perSin:1},
  {min:3,white:2,repeatWhite:1,classicWhite:12,black:10,perSin:1},
  {min:15,white:20,repeatWhite:20,classicWhite:20,black:200,perSin:5}
 ];
 // The current sector is already in the run and its save. Do not cache a gate on individual swords.
 const laterForms=[null,forms[1],forms[2],{...forms[3],min:35}];
 const formsFor=sector=>sector>=2?laterForms:forms;
 const historyPower=10;
 // Replaying an old action must also reproduce the pardon recorded by that verdict.
 // The solo shield change and the awakening change shipped at different times.
 const awakening={silence:3,black:count=>Math.min(3,1+count/2),revoke:1.5};
 const oldAwakening={silence:100,black:count=>25*count,revoke:100};
 const awakeningFor=g=>g.legacyQueenAwakeningReplay?oldAwakening:awakening;
 const revokeFactor=g=>g.awake==='queen2'?awakeningFor(g).revoke:1;
 const hero={name:'氷室 刹那（アナザー）',selectionName:'氷室 刹那',kana:heroes.ice.kana,skill:'赤の女王',color:'#efbf82',max:heroes.ice.max,
  labels:['最大の罪','判決回数'],hint:'敵1体の行動ごとに罪＋1。毎ターン最初に冤罪札で着せる罪は第1層で2倍、第2層以降で3倍。白で赦すか黒で裁き、手札をその色に染める。ソロの第一・第二形態では、白を続けると防御が下がる。罪3で執行猶予。第三形態と恩赦撤回は第1層で罪15、第2層以降で罪35。',
  initial:'B01 B01 B01 B02 B02 B03 B03 B04 B04 B05'.split(' ').map(k=>idFor(k)),
  tiers,pool,rares:tiers.rare,opening:[]};
 // Retained for saved runs and their action logs. game.js registers the
 // current Queen only after her two sets of IDs have been constructed.
 // Team membership is a runtime link. Keeping it off the Run makes snapshots
 // acyclic, and lets either co-op player enforce a prohibition on a shared foe.
 const parties=new WeakMap();
 function bindParty(team){for(const g of team)parties.set(g,team)}
 const party=g=>parties.get(g)||[g];
 const buffProhibited=team=>team.some(g=>g.hp&&g.queen?.laws[1]);
 function forget(g,i){
  if(g.queenForge)delete g.queenForge.pressure[i];
  if(g.queenForge?.bowed)delete g.queenForge.bowed[i];
  if(g.queenForge?.promised)delete g.queenForge.promised[i];
  if(g.queenForge?.defiance)delete g.queenForge.defiance[i];
  if(g.queenForge?.pressNext)delete g.queenForge.pressNext[i];
  if(g.queenForge?.order?.focus===i)g.queenForge.order.focus=-1;
  const q=g.queen;
  if(!q)return;
  if(q.probation[i])q.probation[i]=false;
  for(const order of [q.order.prison,q.order.kneel])if(order?.[i])order[i]=0;
  for(const a of q.aggravation)if(a.targets?.includes(i))a.targets=a.targets.filter(j=>j!==i);
  q.aggravation=q.aggravation.filter(a=>!a.targets||a.targets.length);
 }
 function sync(g){
  for(const e of g.enemies)if(!e.hp)forget(g,e.i);
 }
 const live=g=>g.enemies.filter(e=>e.hp>0);
 const sum=(list,f)=>list.reduce((a,x)=>a+f(x),0);
 const count=(list,f)=>list.filter(f).length;
 const formAt=(sin,sector)=>sin>=formsFor(sector)[3].min?3:sin>=forms[2].min?2:1;
 const stage=(q,sector)=>formAt(q.sin,sector);
 const bump=(obj,k,n=1)=>obj[k]=(obj[k]||0)+n;
 const byColor=(id,t)=>cards[id]?.owner==='queen'&&cards[id].tone===t;
 function dye(id,tone){
  const c=cards[id];
  if(!byColor(id,'')||!tone)return id;
  return idFor(c.code,tone,!!c.base)+id.slice(id.split('~')[0].length);
 }
 const blankPenalty=()=>({amount:0,effects:[],mult:1});
 function fresh(){
  return {sin:0,history:0,writTurn:-1,judged:false,verdict:null,previousVerdict:null,revoked:false,revokedTurn:-1,records:[],penalty:blankPenalty(),
   laws:Array(14).fill(0),xiii:0,throne:false,probation:[],aggravation:[],choices:[],order:{},stay:{},next:{},last:null};
 }
 const event=(g,msg,kind='strength',i=-1)=>g.events.push([i,msg,kind]);
 // Capture the state at this beat. By playback the next turn may already
 // have started, or a lethal judgment may have cleared g.queen entirely.
 const cue=(g,key,value=0,...detail)=>g.events.push([-1,key,'queen',value,stage(g.queen,g.sector),...detail]);
 function entry(g,i,label,royal){
  const {sin,history}=g.queen;
  g.events.push([i,label,'down',{royal,sin,history,sector:g.sector,form:stage(g.queen,g.sector)}]);
 }
 const note=(g,i,s)=>event(g,s,'down',i);
 const sinGain=(q,value)=>value*2**q.laws[8];
 function sin(g,value,source=-1){
  const q=g.queen,before=stage(q,g.sector);
  if(value<=0)return 0;
  const gain=sinGain(q,value);
  q.sin+=gain;
  g.stats.maxSin=Math.max(g.stats.maxSin||0,q.sin);
  entry(g,source,'罪 ＋'+gain,'sin');
  if(stage(q,g.sector)!==before)cue(g,'evolve',stage(q,g.sector));
  return gain;
 }
 // Store the total of older, duplicated records compactly. XIII can repeatedly
 // double every entry, but a later L08 needs only the most recent individual one.
 const recordTotal=q=>(q.earlierSum||0)+sum(q.records,x=>x);
 const recordCount=q=>(q.earlierCount||0)+q.records.length;
 // Bound the visual ledger even after XIII has doubled the archive many times.
 function ledger(q,multiplier=1){
  const recent=q.records.slice(-3),total=recordTotal(q),count=recordCount(q);
  return {recent,total,count,older:total-sum(recent,x=>x),multiplier};
 }
 function doubleRecords(q){
  if(!q.earlierCount&&q.records.length<=32){q.records=q.records.concat(q.records);return}
  q.earlierSum=(q.earlierSum||0)+recordTotal(q);
  q.earlierCount=(q.earlierCount||0)+recordCount(q);
 }
 function basePower(sin,sector){
  const form=forms[formAt(sin,sector)];
  return form.black+form.perSin*sin;
 }
 const relapseBonus=(q,n)=>((q.next.sin||0)+(q.next.perFoe||0)*n);
 // Use the form at judgment time. Resolving the current white verdict must
 // never count as its own predecessor, including when resuming a save.
 function mercy(g,form=stage(g.queen,g.sector)){
  const row=forms[form],classic=g.coop||g.legacyQueenReplay;
  const normal=classic?row.classicWhite:row.white,repeat=classic?normal:row.repeatWhite;
  const reduced=repeat<normal&&g.queen.previousVerdict==='white';
  return {normal,repeat,reduced,base:reduced?repeat:normal};
 }
 // L07 resolves immediately before the blow. A white judgment must record
 // exactly the same possible blow, without actually consuming any probation.
 function power(g,executing=false){
  const q=g.queen,form=stage(q,g.sector),base=basePower(q.sin,g.sector);
  const white=mercy(g,form).base*(q.next.mercy||1);
  let history=q.history,verdictSin=q.sin;
  if(!executing&&q.penalty.effects.some(x=>x.code==='L07')){
   const all=live(g);
   let probation=count(all,e=>accused(q,e)),again=q.next.again||0;
   for(const item of q.penalty.effects)if(item.code==='L07'&&probation){
    if(history===q.history)verdictSin+=sinGain(q,relapseBonus(q,all.length));
    history+=probation;
    probation=Math.min(probation,again);again-=probation;
   }
  }
  const black=(basePower(verdictSin,g.sector)+(form>=2?history*historyPower:0)+q.penalty.amount)*q.penalty.mult;
  const revoke=Math.floor(recordTotal(q)*revokeFactor(g));
  const result={form,base,white,black,revoke};
  // Only the multiplier is gated. L07 can cross the threshold on this very strike.
  if(g.awake==='queen1'){
   result.blackGate=g.foe?.kind==='boss'?12:6;
   result.blackFactor=verdictSin>=result.blackGate?awakeningFor(g).black(live(g).length):1;
   result.black=Math.floor(black*result.blackFactor);
  }
  return result;
 }
 function sentence(g,n){
  if(n<=0)return;
  g.queen.penalty.amount+=n;
  event(g,'刑罰 ＋'+n);
 }
 const accused=(q,e)=>!!e?.hp&&q.probation[e.i]===true;
 function grant(g,enemies){
  const q=g.queen;
  if(stage(q,g.sector)<2)return;
  for(const e of enemies)if(e?.hp&&!accused(q,e)&&!g.blockDebuff(e,1)){
   q.probation[e.i]=true;entry(g,e.i,'執行猶予','grant');
  }
 }
 function relapse(g,enemies){
  const q=g.queen,t=q.next;
  const targets=enemies.filter(e=>accused(q,e));
  if(!targets.length)return;
  if(t.shared){t.shared=0;for(const e of live(g))if(accused(q,e)&&!targets.includes(e))targets.push(e)}
  // Snapshot first: a newly granted second chance cannot be spent on the same action.
  for(const e of targets)q.probation[e.i]=false;
  for(const e of targets){
   q.history++;entry(g,e.i,'再犯 '+q.history,'relapse');
   if(t.sin||t.perFoe){sin(g,relapseBonus(q,live(g).length));t.sin=t.perFoe=0}
   if(t.draw){g.take(t.draw,'card');t.draw=0}
   if(t.block){g.gainBlock(t.block,false);t.block=0}
   if(t.again){t.again--;grant(g,[e])}
  }
 }
 function strike(g,n,pierce=false){
  if(n<=0)return;
  for(const e of live(g))g.hurt(e,n,pierce,'effect');
 }
 const empty=g=>g.hand.length>=g.handLimit;
 function fill(g){g.take(Math.max(0,g.handLimit-g.hand.length),'card')}
 function collect(g,tone){
  for(let i=g.draw.length-1;i>=0&&!empty(g);i--)if(byColor(g.draw[i],tone))fetchCard(g,'draw',i);
 }
 function fetchCard(g,pile,i){
  if(empty(g))return;
  if(pile==='draw'){
   const start=g.draw.length-g.prepared.length;
   if(i>=start)g.prepared.splice(i-start,1);
   const [id]=g.draw.splice(i,1);
   g.draw.push(id);g.prepared.push(id);g.take(1,'card');
  }else g.give(g.discard.splice(i,1)[0]);
 }
 function removeHand(g,i){
  const [key]=g.handKeys.splice(i,1);
  if(g.sealedKey===key)g.sealedKey=null;
  g.discounts.splice(i,1);
  return g.hand.splice(i,1)[0];
 }
 // Choices live in the save, never in DOM callbacks. Positions are revalidated after each pick.
 const prompts={
  law:'未制定の勅令を選ぶ',search:'山札から手札に加える',recover:'捨て札から手札に戻す',
  prepare:'山札の一番上に戻す',redraw:'引き直す札を選ぶ',retain:'次のターンに保留する',license:'今ターンのコストを0にする'
 };
 function queue(g,kind,pile,n=1,filter='',optional=false){
  if(n>0)g.queen.choices.push({kind,pile,n,filter,optional});
 }
 function choices(g){
  const q=g.queen,job=q?.choices[0];
  if(!job)return null;
  const {kind,pile,n,filter,optional}=job;
  const list=pile==='laws'?tiers.rare.slice(0,12):g[pile];
  const slots=[];
  if(kind!=='fill'&&(!(kind==='search'||kind==='recover')||!empty(g))){
   list.forEach((id,i)=>{
    const c=cards[id];
    if(!c||pile==='laws'&&q.laws[i+1])return;
    if(filter&&!(filter==='red'?byColor(id,''):filter==='K'||filter==='W'?byColor(id,filter):c.group===filter&&!c.tone))return;
    if(pile==='hand'){
     if(kind==='license'&&(!g.cost(i)||c.unusable))return;
     if(kind==='retain'&&(g.retained.includes(g.handKeys[i])||c.ethereal||c.keep))return;
     if(id==='s2rope'&&kind!=='license')return;
    }
    slots.push({id,i});
   });
  }
  return {kind,pile,n,optional,slots,title:prompts[kind]};
 }
 function settle(g){
  const jobs=g.queen.choices;
  while(jobs.length){
   if(jobs[0].kind==='fill'){jobs.shift();fill(g);continue}
   if(choices(g).slots.length)return;
   jobs.shift();
  }
 }
 function pick(g,i,choice){
  const {kind,pile}=choice,jobs=g.queen.choices,job=jobs[0];
  if(i===-1||--jobs[0].n===0)jobs.shift();
  if(i!==-1)switch(kind){
   case 'law': enact(g,i+1);cue(g,'law',i+1);break;
   case 'search':case 'recover':{
    const slot=g.hand.length;
    fetchCard(g,pile,i);
    if(pile==='draw'&&g.hand.length>slot)g.railSelected(slot);
    break;
   }
   case 'prepare':{
    const id=pile==='hand'?removeHand(g,i):g.discard.splice(i,1)[0];
    g.draw.push(id);g.prepared.push(id);break;
   }
   case 'redraw':g.discardCard(removeHand(g,i));bump(job,'draw');break;
   case 'license':g.discounts[i]=cards[g.hand[i]].cost;break;
   case 'retain':g.retained.push(g.handKeys[i]);break;
  }
  if(job.draw&&(jobs[0]!==job||!choices(g).slots.length)){
   if(jobs[0]===job)jobs.shift();
   g.take(job.draw,'card');
  }
  settle(g);
 }
 function valid(g,c,held){
  const q=g.queen;
  if(!q||held)return false;
  const code=c.code+c.tone;
  if(['R02','R06W','L07W'].includes(code)&&stage(q,g.sector)<2)return false;
  if(code==='R05'&&!live(g).some(e=>accused(q,e)))return false;
  if(code==='ThroneW'&&q.laws.slice(1,13).every(Boolean))return false;
  return true;
 }
 function blockStatus(g){
  const q=g.queen;
  if(!q)return false;
  if(q.laws[4]||q.stay.immunity)return true;
  if(q.next.ward){q.next.ward--;return true}
  return false;
 }
 function purge(g){
  g.frail=g.down=g.shockTurn=0;g.shocked=false;
  delete g.edenLock;
  delete g.a10Down;
  delete g.a10Confused;
  g.drawDebt=Math.min(0,g.drawDebt||0);g.debt=Math.min(0,g.debt||0);
  if(g.lightChain){g.lightChain=false;g.chainedKeys=[]}
  if(g.dexPenalty){g.dexterity+=g.dexPenalty;g.dexPenalty=0}
  g.sealedKey=null;g.lockedSlot=-1;g.fuse=0;
  for(let i=g.hand.length-1;i>=0;i--){
   if(cards[g.hand[i]].ailment)removeHand(g,i);
   else if(g.discounts[i]<0)g.discounts[i]=0;
  }
  for(const pile of ['draw','discard','prepared','incoming'])g[pile]=g[pile].filter(id=>!cards[id].ailment);
 }
 function schedule(g,num,n){
  if(!n)return;
  if(num===7)g.queen.history+=3*n;
  if(num===9)queue(g,'search','draw',2*n,'',true);
  if(num===11)queue(g,'fill','draw');
  if(num===10)queue(g,'license','hand',n,'',true);
 }
 function enact(g,num,fromBoss=false){
  const q=g.queen;
  q.laws[num]++;
  if(num===3)q.stay.dismiss=(q.stay.dismiss||0)+1;
  if(num===4)purge(g);
  if(num===8){
   const before=stage(q,g.sector),gain=q.sin;
   q.sin*=2;
   if(gain>0)entry(g,-1,'罪 ＋'+gain,'sin');
   if(stage(q,g.sector)!==before)cue(g,'evolve',stage(q,g.sector),{sin:q.sin,history:q.history,sector:g.sector});
   g.stats.maxSin=Math.max(g.stats.maxSin||0,q.sin);
  }
  if(!fromBoss)schedule(g,num,1);
 }
 function begin(g){
  sync(g);
  const q=g.queen;
  // Pre-update saves did not carry the prior turn into the next one.
  q.previousVerdict=g.legacyQueenReplay?null:q.verdict;
  q.judged=false;q.verdict=null;q.stay={dismiss:0};
  if(q.next.guard){g.gainBlock(q.next.guard,false);q.next.guard=0}
  // Only the newly active XIII copies enact the twelve laws. Existing laws tick once.
  if(q.xiii){
   const n=q.xiii;q.xiii=0;q.laws[13]+=n;
   for(let k=0;k<n;k++)for(let i=1;i<=12;i++)enact(g,i,true);
   cue(g,'reign',13);
  }
  q.stay.dismiss=q.laws[3];
  for(const i of [7,9,11,10])schedule(g,i,q.laws[i]);
  if(q.laws[4])purge(g);
  settle(g);
 }
 // Counts are made from the move the enemy actually begins, not from the last preview.
 function started(g,e,plan){
  const m=plan.move||{},f=g.foe;
  if(!e.hp||e.cancelNext||m.crash||m.stunned||m.interrupted||m.silenced||m.cooling)return false;
  if(f?.dagon&&!e.majesty||f?.nautilus&&e.burstTurn===g.turn)return false;
  if(e.device&&plan.value===0&&!plan.ailment&&!plan.guard&&!plan.strength&&!plan.heal&&!m.coreHeal&&!m.coreGuard&&!m.packGuard&&!m.reviveDevice&&!m.rebuild){
   if(f?.summons||f?.drive||f?.command||f?.judge||f?.poles||m.support||g.stage==='radio')return false;
  }
  return true;
 }
 function crimes(g,e,plan){
  const m=plan.move||{};
  const attack=plan.value>0?(plan.hits??1)+(m.follow||0):0;
  const guard=Number(!!(plan.guard||m.protect||m.packGuard||m.coreGuard||m.parry));
  const buff=Number(plan.strength>0||!!(m.maxGain||m.cleanse||m.buff||m.ward));
  const heal=Number(!!(plan.heal||plan.drain||m.repair||m.coreHeal||m.restore));
  const debuff=(plan.ailment?1:0)+Number(!!plan.delay)+Number(!!plan.tax)+Number(!!m.inflicts)+Number(!!m.lightChain)+Number(!!m.ferryDraw);
  const summon=Number(!!(m.summon||m.summons||m.spawn||m.create||m.creation||m.rebuild||m.reviveDevice||m.reconstruct||m.replica||
   (m.replication&&(m.support||!e.device&&g.replicationState().growing))||(!e.device&&g.foe?.summons&&plan.index===0)));
  return {attack,guard,buff,heal,debuff,summon};
 }
 function charge(g,e,plan,consume=false){
  const q=g.queen,l=q.laws,t=crimes(g,e,plan);
  const guard=t.guard*Math.max(1,l[2]),buff=t.buff*Math.max(1,l[1]),status=t.debuff*Math.max(1,l[4]);
  const total=t.attack+guard+buff+t.heal+status+t.summon;
  // Count every hit and offence for aggravations, but charge one base sin per enemy action.
  // Each copy of Article VI multiplies that one sin by the living enemy count.
  const weight=live(g).length**l[6];
  const bonus={B04:1,A01:t.attack,A02:t.guard,A03:t.buff,A04:t.debuff>0?1:0,A05:1,A06:total>1?1:0,A07:t.attack?0:1,A08:weight};
  let points=weight+l[5];
  const keep=[];
  for(const a of q.aggravation){
   if(!bonus[a.code]||a.targets&&!a.targets.includes(e.i)){keep.push(a);continue}
   points+=bonus[a.code]*a.n;
   if(a.targets?.length>1)keep.push({...a,targets:a.targets.filter(k=>k!==e.i)});
  }
  if(consume)q.aggravation=keep;
  return {...t,points,cases:total||1,gain:sinGain(q,points)};
 }
 function trial(g,e,plan){
  const q=g.queen,o=q.order;
  const t=charge(g,e,plan,true),suspended=accused(q,e);
  const added=sin(g,t.points,e.i);
  q.last={enemy:e.name,sin:added,cases:t.cases};
  if(o.tax)g.gainBlock(5*o.tax,false);
  if(suspended)relapse(g,[e]);
  const silence=suspended&&g.awake==='queen0';
  const prison=!!o.prison?.[e.i];
  if(prison)o.prison[e.i]--;
  const dismiss=q.stay.dismiss>0;
  if(dismiss)q.stay.dismiss--;
  if(silence){
   const damage=added*awakeningFor(g).silence;
   cue(g,'silence',damage);strike(g,damage);
  }
  if(silence||prison||dismiss){
   note(g,e.i,'却下');return true;
  }
  return false;
 }
 function allowGuard(team,e,n,targets=[e]){
  if(!n)return n;
  for(const g of team){
   const q=g.queen;
   if(!q||!g.hp)continue;
   if(q.stay.seize||q.next.seize){
    if(!q.stay.seize)q.next.seize--;
    g.gainBlock(n*targets.length,false);event(g,'献上 ＋'+n*targets.length,'shield');return 0;
   }
  }
  return team.some(g=>g.hp&&g.queen&&(g.queen.laws[2]||g.queen.order.noGuard))?0:n;
 }
 function allowBuff(team,n){
  if(!(n>0))return n;
  for(const g of team)if(g.hp&&g.queen?.next.tribute){
   g.queen.next.tribute--;g.strength+=n;event(g,'献納 ＋'+n);return 0;
  }
  return buffProhibited(team)?0:n;
 }
 function blockAttack(g,e){
  const q=g.queen;
  if(!q)return false;
  if(q.next.stop){q.next.stop--;return true}
  if(q.order.kneel?.[e.i]){q.order.kneel[e.i]--;return true}
  return false;
 }
 function shieldHit(g){
  if(!g.queen?.next.shield)return false;
  g.queen.next.shield--;return true;
 }
 function steal(g,targets){
  let total=0;
  for(const e of targets){total+=e.block;e.block=0}
  if(total)g.gainBlock(total,false);
 }
 function free(g,tone){
  g.hand.forEach((id,i)=>{if(byColor(id,tone)&&!cards[id].unusable)g.discounts[i]=cards[id].cost});
 }
 function reduceStrength(g,e,n,transfer=false){
  const diff=transfer?Math.min(n,Math.max(0,e.str)):n;
  if(g.blockDebuff(e,diff))return;
  e.str-=diff;
  if(transfer)g.strength+=diff;
  if(diff)note(g,e.i,'筋力 −'+diff);
 }
 function previews(g,team){return live(g).map(e=>crimes(g,e,g.intent(e,team)).attack)}
 const colored=(g,tone)=>count(g.hand,id=>byColor(id,tone));
 // Only a successful false charge spends this turn's bonus. The preview still
 // includes the played card in hand, while resolution has already removed it.
 function writFactor(g){
  return g.queen.writTurn===g.turn?1:g.sector>=2?3:2;
 }
 function scaleWrit(g,value){
  return value*writFactor(g)*3**g.queen.laws[12];
 }
 // The printed per-enemy or per-card value also receives both edict bonuses.
 function writUnit(g,base){
  return sinGain(g.queen,scaleWrit(g,base));
 }
 function writPoints(g,c,others=Math.max(0,g.hand.length-1)){
  if(c.tone||c.group!=='冤罪')return 0;
  const all=live(g),n=all.length,u=!!c.base;
  const value={
   Forge:u?6:4,B01:u?4:2,B02:u?2:1,F01:3,F02:n,F03:n===1?5:0,
   F04:others?0:5,F05:others,F06:all.some(x=>x.block>0)?5:0,
   F07:2*colored(g,'W'),F08:2*colored(g,'K')
  }[c.code];
  return scaleWrit(g,value);
 }
 function writGain(g,c){
  return sinGain(g.queen,writPoints(g,c));
 }
 function resolve(g,c,e,team=[g]){
  const q=g.queen,all=live(g),n=all.length,u=!!c.base,t=q.next,code=c.code;
  if(c.tone==='K')return condemn(g,c,e,team);
  if(c.tone==='W')return absolve(g,c,e);
  if(c.type==='パワー'){
   if(code==='Throne')q.throne=true;
   else if(code==='XIII')q.xiii++;
   else enact(g,c.law);
   cue(g,'law',c.law);
   return;
  }
  if(c.group==='冤罪'){
   const points=writPoints(g,c,g.hand.length);
   if(sin(g,points))q.writTurn=g.turn;
   return;
  }
  if(c.group==='加重'){
   const amount={B04:u?4:2,A01:1,A02:3,A03:4,A04:4,A05:2,A06:5,A07:3,A08:1};
   q.aggravation.push({code,n:amount[code],...(code==='A05'?{targets:all.map(x=>x.i)}:{})});
   return;
  }
  switch(code){
   case 'B03':g.gainBlock(u?8:5);break;
   case 'B05':g.take(u?2:1,'card');break;
   case 'H01':queue(g,'retain','hand');break;
   case 'H02':g.take(u?3:2,'card');break;
   case 'H03':queue(g,'prepare','hand');break;
   case 'H04':queue(g,'redraw','hand');break;
   case 'H05':queue(g,'search','draw',1,'red');break;
   case 'H06':queue(g,'prepare','discard');break;
   case 'H07':{
    let replaced=0;
    for(let i=g.hand.length-1;i>=0;i--)if(g.hand[i]!=='s2rope'){
     g.discardCard(removeHand(g,i));replaced++;
    }
    g.take(replaced,'card');break;
   }
   case 'H08':bump(t,'verdictDraw',2);break;
   case 'G01':g.gainBlock(q.sin);break;
   case 'G02':g.gainBlock(10);break;
   case 'G03':g.gainBlock(4*sum(previews(g,team),x=>x));break;
   case 'G04':bump(t,'guard',12);break;
   case 'G05':g.fullCarry=true;break;
   case 'G06':bump(t,'shield');break;
   case 'G07':g.down=g.frail=0;delete g.a10Down;delete g.edenLock;break;
   case 'G08':g.gainBlock(g.max-g.hp);break;
   case 'R01':sin(g,q.history);break;
   case 'R02':grant(g,[e]);break;
   case 'R03':g.gainBlock(q.history*4);break;
   case 'R04':bump(t,'sin',4);break;
   case 'R05':relapse(g,[e]);break;
   case 'R06':bump(t,'again');break;
   case 'R07':bump(t,'perFoe',2);break;
   case 'R08':if(q.history>=3)sin(g,6);break;
  }
 }
 function absolve(g,c,e){
  const q=g.queen,all=live(g),n=all.length,u=!!c.base,t=q.next;
  const weaken=(targets,amount)=>targets.forEach(x=>g.debuff(x,'down',amount));
  switch(c.code){
   case 'B01':case 'Forge':bump(t,'seize',u?2:1);break;
   case 'B02':g.take(u?2:1,'card');break;
   case 'B03':g.gainBlock(n*(u?5:3));break;
   case 'B04':bump(t,'sin',u?5:3);break;
   case 'B05':g.take(u?3:2,'card');break;
   case 'F01':case 'A07':g.take(2,'card');break;
   case 'F02':case 'R07':g.take(n,'card');break;
   case 'F03':weaken([e],2);break;
   case 'F04':g.take(3,'card');break;
   case 'F05':queue(g,'retain','hand');break;
   case 'F06':steal(g,all);break;
   case 'F07':queue(g,'recover','discard',1,'W');break;
   case 'F08':queue(g,'recover','discard',1,'K');break;
   case 'A01':case 'G03':weaken(all,1);break;
   case 'A02':g.gainBlock(12);break;
   case 'A03':reduceStrength(g,e,2);break;
   case 'A04':bump(t,'ward');break;
   case 'A05':g.gainBlock(5*n);break;
   case 'A06':queue(g,'search','draw',1,'冤罪');break;
   case 'A08':queue(g,'recover','discard',1,'加重');break;
   case 'H01':queue(g,'recover','discard');break;
   case 'H02':g.take(u?4:3,'card');break;
   case 'H03':queue(g,'retain','hand',2,'',true);break;
   case 'H04':queue(g,'redraw','hand',2,'',true);break;
   case 'H05':queue(g,'search','draw',1,'W');break;
   case 'H06':queue(g,'recover','discard',1,'red');break;
   case 'H07':
    for(const {i} of g.hand.map((id,i)=>({id,i})))if(!g.retained.includes(g.handKeys[i])&&!cards[g.hand[i]].ethereal)g.retained.push(g.handKeys[i]);
    break;
   case 'H08':bump(t,'whiteDraw',3);break;
   case 'G01':steal(g,[e]);break;
   case 'G02':g.gainBlock(16);break;
   case 'G04':bump(t,'guard',20);break;
   case 'G05':g.gainBlock(g.block,false);break;
   case 'G06':bump(t,'stop');break;
   case 'G07':bump(t,'ward',2);break;
   case 'G08':queue(g,'search','draw',2,'護衛');break;
   case 'R01':bump(t,'draw',2);break;
   case 'R02':g.take(count(all,x=>accused(q,x)),'card');break;
   case 'R03':bump(t,'block',15);break;
   case 'R04':weaken(all.filter(x=>accused(q,x)),2);break;
   case 'R05':queue(g,'recover','discard',1,'再犯');break;
   case 'R06':grant(g,[e]);break;
   case 'R08':g.take(q.history,'card');break;
   case 'L01':bump(t,'tribute');break;
   case 'L02':q.stay.seize=true;break;
   case 'L03':for(const x of all)if(!g.blockDebuff(x,1))bump(q.order.kneel??=[],x.i);break;
   case 'L04':q.stay.immunity=true;break;
   case 'L05':bump(q.order,'tax');break;
   case 'L06':bump(t,'shared');break;
   case 'L07':grant(g,all);break;
   case 'L08':if(q.records.length)q.records.push(q.records.at(-1));break;
   case 'L09':collect(g,'W');break;
   case 'L10':free(g,'W');break;
   case 'L11':t.fill=true;break;
   case 'L12':t.mercy=(t.mercy||1)*3;break;
   case 'Throne':queue(g,'law','laws');break;
   case 'XIII':doubleRecords(q);break;
  }
 }
 // Numbered sentences fix their value now. Every other black effect is a
 // serializable instruction, only executed once, at the next black verdict.
 function condemn(g,c,e,team){
  const q=g.queen,p=q.penalty,h=q.history,all=live(g),n=all.length,
    s=count(all,x=>accused(q,x)),u=!!c.base,w=colored(g,'W'),k=colored(g,'K'),hand=g.hand.length;
  const fixed={
   B02:u?4:2,B04:h*(u?4:2),B05:u?6:3,
   F01:12,F02:n*5,F03:n===1?25:0,F04:hand?0:25,F05:hand*5,F06:sum(all,x=>x.block),F07:w*10,F08:k*10,
   A02:10*count(all,x=>x.block>0),A05:n*8,A06:20,A07:18,A08:q.sin,
   H01:g.discard.length,H02:u?20:12,H03:hand<=2?20:0,H04:colored(g,'')*5,H07:w&&k?30:0,
   G02:12,G05:g.block,G08:g.max-g.hp,
   R01:s*10,R03:h*5,R04:h?18:0,R05:20,R06:h>=2?30:0,R08:h*10,
   L05:n*40,L06:s*40,L08:p.amount,L11:g.discard.length*10,
   Throne:40*count(q.laws.slice(1,13),Boolean),XIII:recordTotal(q)
  };
  if(c.code in fixed)return sentence(g,fixed[c.code]);
  switch(c.code){
   case 'G03':return sentence(g,6*sum(previews(g,team),x=>x));
   case 'G06':return sentence(g,15*count(previews(g,team),Boolean));
   case 'L12':p.mult*=3;break;
   case 'Forge':case 'B01':if(u)sentence(g,5);break;
  }
  p.effects.push({code:c.code,i:e?.i,up:u});
  event(g,'刑を確定');
 }
 function execute(g){
  const q=g.queen,p=q.penalty,all=live(g),after=[];
  let pierce=false;
  const debuff=(kind,n)=>{for(const x of all)g.debuff(x,kind,n)};
  // A fabricated relapse belongs to this very blow.
  for(const item of p.effects)if(item.code==='L07')relapse(g,all);
  for(const {code,i,up} of p.effects){
   switch(code){
    case 'Forge':case 'B01':case 'R02':steal(g,all);break;
    case 'B03':if(g.enemies[i]?.hp)reduceStrength(g,g.enemies[i],up?2:1,true);break;
    case 'A01':debuff('weak',2);break;
    case 'A03':for(const x of all)reduceStrength(g,x,2);break;
    case 'A04':debuff('down',2);break;
    case 'G01':pierce=true;break;
    case 'G04':g.gainBlock(20,false);break;
    case 'G07':debuff('weak',3);break;
    case 'R07':if(q.history)debuff('weak',3);break;
    case 'L01':for(const x of all){
     if(g.blockDebuff(x,x.str))continue;
     x.str=Math.min(0,x.str);x.parrying=false;
     if(x.a10Strength)x.a10Strength=0;
    }break;
    case 'L02':q.order.noGuard=true;break;
    case 'L03':for(const x of all)if(!g.blockDebuff(x,1))bump(q.order.prison??=[],x.i);break;
    case 'L04':debuff('weak',g.frail||0);debuff('down',g.down||0);g.frail=g.down=0;delete g.a10Down;delete g.edenLock;break;
    case 'L10':free(g,'K');break;
    case 'H05':case 'H06':case 'H08':case 'L09':after.push(code);break;
   }
  }
  const n=power(g,true).black;
  cue(g,'black',n);strike(g,n,pierce);
  q.penalty=blankPenalty();
  for(const code of after)switch(code){
   case 'H05':queue(g,'search','draw',1,'K');break;
   case 'H06':queue(g,'recover','discard',1,'K');break;
   case 'H08':g.take(3,'card');break;
   case 'L09':collect(g,'K');break;
  }
 }
 function canAct(g,kind){
  const q=g.queen;
  if(!q||g.phase!=='battle'||!g.hp||g.zen?.transition||g.wheelPending||g.citySwap||!live(g).length)return false;
  if(q.choices.length)return kind==='pick';
  if(g.justiceForced())return false;
  if(kind==='white'||kind==='black')return !q.judged;
  return kind==='revoke'&&stage(q,g.sector)>=3&&(g.awake==='queen2'?q.revokedTurn!==g.turn:!q.revoked);
 }
 function action(g,request){
  const kind=request?.kind;
  if(!canAct(g,kind))return false;
  const q=g.queen,t=q.next;
  const pickList=kind==='pick'&&choices(g);
  if(kind==='pick'){
   if(!Number.isInteger(request.slot)||!pickList||!(request.slot===-1&&pickList.optional)&&!pickList.slots.some(s=>s.i===request.slot))return false;
  }
  g.events=[];g.breakdown=[];
  if(kind==='pick'){
   pick(g,request.slot,pickList);
  }else if(kind==='revoke'){
   q.revoked=true;q.revokedTurn=g.turn;
   relapse(g,live(g));
   const n=power(g).revoke;
   cue(g,'revoke',n,ledger(q,revokeFactor(g)));strike(g,n);
  }else{
   q.judged=true;q.verdict=kind;
   g.stats.verdicts=(g.stats.verdicts||0)+1;
   // Lock the exact hand before any draw or search effect.
   g.hand=g.hand.map(id=>dye(id,kind==='white'?'W':'K'));
   if(kind==='white'){
    const {white,black}=power(g);
    cue(g,'white',g.blockGain(white,false));
    q.records.push(black);
    g.gainBlock(white,false);t.mercy=1;
    grant(g,live(g));
    if(t.whiteDraw){g.take(t.whiteDraw,'card');t.whiteDraw=0}
   }else execute(g);
   if(t.verdictDraw){g.take(t.verdictDraw,'card');t.verdictDraw=0}
   if(t.fill){fill(g);t.fill=false}
  }
  settle(g);
  g.syncAilments();
  g.check();
  return true;
 }
 return {hero,idFor,lawID,fresh,forms,formsFor,historyPower,awakening,stage,mercy,writFactor,writUnit,writGain,recordTotal,recordCount,ledger,power,charge,choices,resolve,settle,begin,canAct,action,
  valid,accused,trial,started,bindParty,party,buffProhibited,sync,forget,allowGuard,allowBuff,blockAttack,shieldHit,blockStatus,dye};
}
if(typeof module!=='undefined')module.exports=createQueen;

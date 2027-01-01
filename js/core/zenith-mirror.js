'use strict';
// The mirror has its own ordinary Run, not an enemy move table. Its saved hand,
// piles, turn counters and RNG are independent of the party. Planning and execution
// use the same play() calls. Execution can skip an illegal play but cannot replace it.
function createZenithMirror(cards,enemyRules,helpers){
 const {kogaKit,yatoKit,eliasKit,queenKit,queenForgeKit,sumireKit}=helpers;
 const hp=(g,sourceMax=g.max)=>Math.ceil(sourceMax*g.mirrorHPFactor);
 const hitsOf=g=>g.breakdown.filter(x=>x.targetIndex===0&&x.attack>0).map(x=>x.attack);
 function resolveChoices(g){
   for(let i=0;i<32&&g.hp&&g.phase==='battle';i++){
     const j=g.jeff?.choices[0],v=g.violette?.pending[0];
     if(j){
       const pile=j.kind==='retrieve'?g.discard:j.kind==='opening'?g.draw:g.hand;
       const at=['zero','discard','retrieve','opening'].includes(j.kind)?j.options.find(i=>pile[i]!=null):j.options[0];
       if(at==null&&j.kind!=='opening')return false;
       if(!g.jeffChoice(at??-2))return false;
     }else if(v){
       const k=v.kind==='search'?g.draw.length-1:v.kind==='keep'?g.handKeys[0]:v.choices[0];
       if(!g.vAction([v.kind,k]))return false;
     }else if(g.bj?.pending){
       const p=g.bjView().pending,option=p.items?.[0];
       const value={order:p.list?.map((_,j)=>j),peek:0,seven:[],bury:-1,ahead:-1,pair:0}[p.kind]??
         p.min??option?.index??option?.key;
       if(!g.bjAction({type:'choose',value,num:p.kind==='shift'?option.num-1:undefined}))return false;
     }else if(g.citySwap){
       if(!g.cityRespond(g.hand.length))return false;
     }else if(g.wheelPending){
       if(!g.wheelDiscard(Array.from({length:g.wheelPending},(_,j)=>j)))return false;
     }else if(g.queen?.choices.length){
       const choice=queenKit.choices(g),slot=choice.slots[0]?.i??-1;
       if(!g.queenAction({kind:'pick',slot},true))return false;
     }else return true;
   }
   return false;
 }
 function materials(g,i,c,held){
   if(c.needsObject)return g.hand.findIndex(k=>cards[k].atk);
   if(c.returnFrom)return g[c.returnFrom].findIndex((k,j)=>c.returnFrom==='hand'?i!==j:c.returnFrom!=='reserve'||cards[k].ice);
   if(c.owner==='kanade'&&!c.bossPower)return g.duetOptions(i,held).at(-1);
   if(c.owner==='koga'&&!c.bossPower)return kogaKit.defaults(g,c,i);
   if(c.owner==='yato'&&!c.bossPower){
     const m=c.flip?{side:0}:{};
     if(!held){
       const q=g.previewPlay(i,0,false,m,true)?.yatoPick;
       if(q)m.slots=q.slots.slice(0,q.min);
     }
     return m;
   }
   if(c.el!=null){
     if(c.el===6)return {sel:[g.hand.findIndex((_,j)=>j!==i)]};
     if(c.el===23)return {sel:[g.draw.length-1]};
     return {sel:Array.from({length:Math.min(g.discard.length,eliasKit.selection(c.el,!!c.base)||0)},(_,j)=>j)};
   }
   const q=held?null:g.cardChoice(i);
   if(!q)return undefined;
   if(q.kind==='zenEdit'){
     const first=q.refs.findIndex(r=>r.pile==='hand');
     return [first,q.refs.findIndex((r,j)=>r.pile==='draw'&&cards[q.faces[j]].type===cards[q.faces[first]].type)];
   }
   if(q.kind==='seaScore'){
     const seen=new Set();
     return q.slots.filter(j=>{const t=cards[g.draw[j]].type;if(seen.has(t))return false;seen.add(t);return true}).slice(0,q.max);
   }
   return q.slots.slice(0,q.min);
 }
 function options(g){
   const a=[];
   for(const held of [false,true]){
     const pile=held?g.reserve:g.hand;
     for(const [i,id] of pile.entries()){
       const c=cards[id];
       if(!c||!g.canPlay(i,held))continue;
       const cost=g.cost(i,held);
       const draw=c.tune?.draw||c.actions?.some(x=>x[0]==='draw')||['s3sun','s3dawn','s3star','s3float','s2score'].includes(c.zen||c.sea);
       const weight=(draw?24:0)+(c.type==='パワー'?13:c.type==='攻撃'?10:4)+(cost===0?8:0)+Math.min(cost,3);
       a.push({id,i,key:held?null:g.handKeys[i],held,weight});
     }
   }
   return a.sort((a,b)=>b.weight-a.weight);
 }
 // A reflection uses the same stake as the player. Store the entire sequence as
 // one announced move with its physical card, so the forecast can be replayed.
 const mirrorBet=g=>g.legacySumireReplay?1:sumireKit.betLevel;
 function blackjack(g,cmd,planned){
   const hits=[],block=g.block;
   if(!planned)cmd.moves=[{type:'bet',bet:mirrorBet(g),target:0,key:cmd.key}];
   const cost=cmd.moves[0].bet;
   // A saved forecast must execute at the price already announced.
   if(planned&&cost===1)g.legacySumireReplay=true;
   for(let n=0;n<cmd.moves.length;n++){
     const move=cmd.moves[n];
     if(!g.bjAction(move))return n?done():false;
     hits.push(...hitsOf(g));g.breakdown=[];
     if(planned||!g.bj?.round||g.bj.pending)continue;
     const v=g.bjView();
     const key=v.swap.find(k=>sumireKit.preview(g,k)?.sum===21);
     const next=v.selected?{type:'confirm',key:v.round.selected}:key!=null?{type:'select',key}:
       {type:v.total>21?'burst':v.total<16?'hit':'stand'};
     cmd.moves.push(next);
   }
   return done();
   function done(){
     return {...cmd,cost,name:cards[cmd.id].face+' BET '+cost+(g.bj?.turn.wins?' ／ '+g.bj.turn.wins+'連勝':''),
       hits,block:Math.max(0,g.block-block)};
   }
 }
 function play(g,cmd,planned){
   if(cmd.moves)return blackjack(g,cmd,planned);
   if(cmd.verdict){
     const block=g.block;
     if(!g.queenAction({kind:cmd.verdict},true))return false;
     const hits=hitsOf(g);g.breakdown=[];resolveChoices(g);
     return {verdict:cmd.verdict,cost:0,name:cmd.verdict==='black'?'黒の巨剣・断罪':'白の巨剣・赦し',hits,block:Math.max(0,g.block-block)};
   }
   const {id,held}=cmd,c=cards[id],i=held?cmd.i:g.handKeys.indexOf(cmd.key);
   if(i<0||(held?g.reserve:g.hand)[i]!==id||!g.canPlay(i,held))return false;
   if(!planned)cmd.material=materials(g,i,c,held);
   const cost=g.cost(i,held),block=g.block;
   if(!g.play(i,cmd.material,held,true))return false;
   const hits=hitsOf(g);
   g.breakdown=[];
   resolveChoices(g);
   hits.push(...hitsOf(g));g.breakdown=[];
   return {...cmd,cost,name:c.name,hits,block:Math.max(0,g.block-block)};
 }
 function runTurn(g,queue){
   const actions=[],hits=[];
   const foe=g.enemies[0],oldDown=foe.down;
   let n=0;
   // Bound generated-card loops the same way on the server and in a local replay.
   while(g.hp&&g.phase==='battle'&&!g.defeated()&&n<48){
     let result;
     if(queue){
       if(n>=queue.length)break;
       result=play(g,queue[n],true);
     }else{
       if(g.bj&&!g.bj.turn.spent&&g.energy>=mirrorBet(g)){
         const i=g.hand.findIndex((id,j)=>sumireKit.canBet(g,j,mirrorBet(g)));
         if(i>=0)result=blackjack(g,{id:g.hand[i],key:g.handKeys[i]},false);
       }
       if(!result)for(const cmd of options(g)){
         result=play(g,cmd,false);
         if(result)break;
       }
       // The reflection announces its one free verdict like the rest of the
       // turn. It cannot swap swords once the player has seen the forecast.
       if(!result&&g.queen&&!g.queen.judged){
         const verdict=g.turn%2?'black':'white';
         result=play(g,{verdict},false);
       }
       if(!result)break;
     }
     n++;
     if(result){actions.push(result);hits.push(...result.hits)}
   }
   g.breakdown=[];
   if(g.hp&&g.phase==='battle')g.finishTurn([g],true);
   if(foe.hp&&foe.bind&&g.hp)g.resolveBind(foe,[g]);
   hits.push(...hitsOf(g));g.breakdown=[];
   const down=Math.max(0,foe.down-oldDown);
   if(foe.down)foe.down--;if(foe.weak)foe.weak--;
   return {actions,hits,block:g.block,down};
 }
 function compact(g){
   // No map history, journal, UI effects or network snapshots in the AI payload.
   const snapshot=g.snapshot();
   delete snapshot.state.record;
   delete snapshot.state.legacySumireReplay;
   snapshot.state.events=[];snapshot.state.breakdown=[];
   return snapshot;
 }
 function prepare(m,sim,opening){
   resolveChoices(sim);
   const start=hitsOf(sim);sim.breakdown=[];
   if(opening){
     m.opening=sim.hand.slice();
     // The opening draw follows the original seed. Only unprepared cards diverge.
     sim.rng.state=(sim.rng.state^0xa61c88af)>>>0;
     const keep=sim.prepared.length;
     sim.draw=sim.randomOrder(sim.draw.slice(0,sim.draw.length-keep)).concat(sim.draw.slice(sim.draw.length-keep));
   }
   m.turn=sim.turn;m.start=start;m.save=compact(sim);
   const plan=runTurn(sim);
   m.actions=plan.actions;m.hits=[...start,...plan.hits];m.block=plan.block;
 }
 function spawn(source,Run){
   const sim=new Run(source.key,source.seed,false,source.queenRules??'legacy');
   // The displayed max is set before any opening effect (including half-HP effects).
   for(const k of ['ascension','difficulty','sector','compact','seriesRelics','newRoutes','supply','priority','revived','pillars','gold','cityFirst',
     'boost','seaMeal','seaDuet','seaOath','seaSpend','seaGauge','seaTiara','seaLocks','zenNext','zenEnergy','zenBook','zenQueue','zenGrafts','deck','relics','ascentMode'])
     if(source[k]!==undefined)sim[k]=structuredClone(source[k]);
   sim.map=[];sim.path=[];sim.coop=true;sim.zenShadow=true;
   sim.rng.state=source.rng.state;sim.max=sim.hp=hp(source);
   if(source.vials){sim.enableVials();sim.vials=structuredClone(source.vials)}
   sim.start('zenMirror');
   const m={key:source.key,seat:source.zen?.source??0,max:sim.max};
   if(sim.bj&&source.legacySumireReplay)sim.legacySumireReplay=true;
   prepare(m,sim,true);
   return m;
 }
 function next(g,Run){
   const e=g.enemies[0],m=e.mirror;
   if(!m||m.turn>=g.turn||!e.hp)return;
   const sim=Run.restore(m.save);
   sim.hp=e.hp;sim.block=e.block;sim.begin();
   m.openingDelta=sim.hp-e.hp;
   if(sim.bj&&g.legacySumireReplay)sim.legacySumireReplay=true;
   prepare(m,sim,false);
 }
 function adjust(g,e,n,team){
   const raw=Math.max(0,enemyRules.enemyPower(n+e.str)-g.jeffReduction(e,team)-(e.suppressed||0));
   return g.incomingDamage(e.down?enemyRules.reduced(raw):raw);
 }
 function text(hits){
   const list=[];
   for(const n of hits){
     if(list.at(-1)?.n===n)list.at(-1).count++;
     else list.push({n,count:1});
   }
   return list.map(x=>x.n+(x.count>1?'×'+x.count:'')).join('＋');
 }
 function adjustedHits(g,e,hits,team){
   const amounts=hits.map(n=>adjust(g,e,n,team));
   return g.queenForge?queenForgeKit.packets(g.queenForge,e,amounts,g.legacyQueenOrdersReplay):amounts;
 }
 function notice(packets,guard){
   return [packets.length?'攻撃 '+text(packets):'',guard?'防御 '+guard:''].filter(Boolean).join(' ・ ')||'構え';
 }
 function plan(g,e,team){
   const m=e.mirror,packets=adjustedHits(g,e,m.hits,team),guard=m.block;
   return {value:packets.length?packets[0]:-guard,base:m.hits[0]||0,attack:packets[0]||0,hits:packets.length,
     packets,guard,defense:guard,strength:0,index:0,delay:0,drain:0,heal:0,tax:0,move:{name:'鏡像の手札'},notice:notice(packets,guard)};
 }
 function execute(e,team,forecasts,Run){
   const m=e.mirror,sim=Run.restore(m.save);
   // Preserve the announced ordering even when damage changes costs or prerequisites.
   const delta=m.turn===1?sim.hp-m.max:m.openingDelta||0;
   sim.hp=Math.min(m.max,Math.max(0,e.hp+delta));
   const actual=runTurn(sim,m.actions);
   const hits=[...m.start,...actual.hits];
   const all=team.map((p,j)=>hits.length===m.hits.length&&hits.every((n,i)=>n===m.hits[i])?
     forecasts[j][0].packets:adjustedHits(p,e,hits,team));
   e.block=queenKit.allowGuard(team,e,actual.block);
   const stopped=team.map(p=>p.hp&&p.queen&&hits.length&&queenKit.blockAttack(p,e));
   e.hp=Math.min(e.max,sim.hp);
   const revivals=new Map();
   for(let i=0;i<hits.length&&e.hp;i++){
     for(const [j,p] of team.entries())if(p.hp||revivals.has(p)){
       p.volleyHit(e,i,hits.length,all[j][i],stopped[j],revivals);
     }
   }
   for(const p of team){
     if(actual.down&&!p.queenBlockStatus())p.down=(p.down||0)+actual.down;
     p.finishVolley(e,revivals);
     p.events.push([0,e.hp,'enemyDone',e.block]);
   }
   if(e.down)e.down--;if(e.weak)e.weak--;
   m.save=compact(sim);
 }
 return {hp,spawn,plan,execute,next,text,adjust,notice};
}
if(typeof module!=='undefined')module.exports=createZenithMirror;

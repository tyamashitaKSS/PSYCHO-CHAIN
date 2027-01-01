'use strict';

// Per-seat state is serializable. Only enemy marks that change the enemy's
// own move (a commercial, a cover or a temporary strength loss) are shared.
function createSectorCombat({cards,sectorEvents,broadcastKit,mutationKit,steamKit,ailments}){
 const {title,canCopy}=sectorEvents;
 const types=['攻撃','スキル','パワー'];
 const status=id=>!!cards[id]?.ailment;
 const speak=(g,text,kind='strength')=>g.events.push([-1,text,kind]);
 function heal(g,n){
   const gain=Math.min(n,g.max-g.hp);
   if(g.hp&&gain>0){g.hp+=gain;g.stats.healing=(g.stats.healing||0)+gain;speak(g,'回復 ＋'+gain,'shield')}
 }
 function consume(g,id){
   const i=g.relics.indexOf(id);
   if(i>=0)g.relics.splice(i,1);
 }
 function setup(g){
   delete g.eventPick;
   // Keep archived runs on their original schema, including exported boss saves.
   if(!g.sectorEventsVersion){delete g.eventBattle;return}
   const b=g.eventBattle={};
   if(g.owns('air_phones'))b.ear=g.airEar;
   if(g.foe.kind==='boss'){
     if(g.owns('lab_thorn')){b.thorn=g.labSpikes;b.spikes=4}
     if(g.owns('lab_seal'))b.quarantine=3;
   }
   if(g.owns('lab_rack'))b.rack=Math.min(3,g.vials?.slots.filter(Boolean).length||0);
   for(const key of ['airAhead','airDouble','airRewind','labDraw','labEscort','labBrace','airBook','airWounds']){
     if(g[key]){b[key]=g[key];delete g[key]}
   }
 }
 function ready(g){
   const b=g.eventBattle;
   if(b?.airWounds)ailments.inflict(g,{id:'injury',count:3,pile:'draw'});
   if(b?.airBook){
     // Remove the selected physical card before drawing the normal opening.
     const i=g.draw.indexOf(b.airBook);
     if(i>=0){b.booked=g.draw.splice(i,1)[0]}
   }
 }
 function finish(g){
   const b=g.eventBattle;
   if(!b)return;
   if(g.owns('air_phones')){consume(g,'air_phones');delete g.airEar}
   if(b.thorn){consume(g,'lab_thorn');delete g.labSpikes}
   if(b.quarantine!=null)consume(g,'lab_seal');
   if(b.labEscort&&g.hp&&g.defeated())g.childPrize=true;
   delete g.eventPick;
 }
 function put(g,id){
   // A card kept outside the hand cannot be lost to the normal hand limit.
   const i=g.hand.length;
   g.hand.push(id);g.handKeys[i]=-(++g.cardSerial);g.discounts[i]=0;
   if(status(id)){received(g,id);ailments.drawEffect(g,id)}
   return i;
 }
 function unhand(g,i){
   const key=g.handKeys[i],id=g.hand[i];
   if(g.duet)delete g.duet.parts[key];
   if(g.yato)delete g.yato.turn.faces[key];
   if(g.sealedKey===key)g.sealedKey=null;
   if(g.radio?.key===key)delete g.radio.key;
   g.hand.splice(i,1);g.handKeys.splice(i,1);g.discounts.splice(i,1);
   return id;
 }
 // Choices are resolved via the same journal/party command as other
 // mid-combat inputs. Pending draws resume exactly once, including on reload.
 function ask(g,kind,slots,faces,extra={}){
   g.eventPick={kind,slots,faces,...extra};return true;
 }
 function film(g,n,source,screen=false){
   const b=g.eventBattle;
   if(!b||!g.hp||!g.owns('air_cut')||b.cut||g.draw.length||!g.discard.length)return false;
   const slots=g.recoverableSlots();
   if(!slots.length)return false;
   b.cut=true;
   return ask(g,'cut',slots,slots.map(i=>g.discard[i]),{draws:n?[[n,source]]:[],screen});
 }
 function beforeTurn(g){
   const b=g.eventBattle;
   if(!b)return false;
   if(g.eventPick?.kind==='cut'){g.eventPick.before=true;return true}
   if(g.turn===2&&g.hp&&g.owns('air_screen')&&!b.screen){
     if(!g.draw.length){
       if(film(g,0,'deal',true))return true;
       if(g.discard.length)g.returnDiscardToDeck();
     }
     b.screen=true;
     if(g.draw.length)return ask(g,'screen',g.draw.length>=2?[0]:[],[g.draw.at(-1)]);
   }
   return false;
 }
 function begin(g,opening){
   const b=g.eventBattle;
   if(!b)return 0;
   b.previous=b.last;delete b.last;delete b.aim;delete b.shell;b.attacks=0;
   if(b.predict&&b.predict.turn<g.turn)delete b.predict;
   if(b.clockDue){g.gainBlock(b.clockDue,false);delete b.clockDue}
   if(opening){
     if(b.airAhead)g.energy++;
     if(b.labBrace)g.gainBlock(20,false);
   }
   return Number(!!b.labDraw&&g.turn<=3)-Number(opening&&!!b.labEscort);
 }
 function deliver(g){
   const b=g.eventBattle;
   if(!b||!g.hp)return;
   if(b.booked){put(g,b.booked);delete b.booked}
   if(g.turn===3&&b.sealed){
     const id=cards[b.sealed].upgrade||b.sealed;
     put(g,id);speak(g,'封筒から《'+cards[id].name+'》');delete b.sealed;
   }
 }
 function threat(g){
   return g.enemies.reduce((total,e)=>{
     if(!e.hp||e.cancelNext)return total;
     const p=g.intent(e);
     return total+(p.packets?p.packets.reduce((a,v)=>a+v,0):
       p.attack*p.hits+(p.firstBonus||0)+(p.move.follow||0)*(p.move.followPower||0));
   },0);
 }
 function prompt(g){
   const b=g.eventBattle;
   if(!b||g.phase!=='battle'||!g.hp||g.defeated())return;
   // Resume opening prompts only if the shuffle interrupted the opening draw.
   if(g.eventPick){if(g.eventPick.kind==='cut')g.eventPick.resumePrompt=true;return}
   const slots=g.hand.map((_,i)=>i);
   if(g.turn===1&&!b.mail&&g.owns('air_envelope')){
     b.mail=true;
     const able=slots.filter(i=>!cards[g.hand[i]]?.sword&&!steamKit.generated(g.hand[i])&&!broadcastKit.isCopy(g,i));
     if(able.length)return ask(g,'seal',able,able.map(i=>g.hand[i]));
   }
   if(!b.exit&&g.owns('lab_exit')&&threat(g)>=40){
     b.exit=true;
     const able=slots.filter(i=>g.handCard(i).type==='スキル'&&!g.handCard(i).xCost);
     if(able.length)return ask(g,'exit',able,able.map(i=>g.hand[i]));
   }
 }
 function choose(g,i){
   const q=g.eventPick,b=g.eventBattle;
   if(!b||!q||!g.hp||g.phase!=='battle'||!Number.isInteger(i)||i!==-1&&!q.slots.includes(i))return false;
   const idx=q.slots.indexOf(i),face=q.faces[idx];
   if(i>=0&&q.kind!=='screen'&&g[q.kind==='cut'?'discard':'hand'][i]!==face)return false;
   delete g.eventPick;
   if(q.kind==='screen'){
     if(i===0&&g.draw.length>=2){
       if(g.steam)steamKit.bottom(g,'draw',g.draw.length-1);
       g.draw.unshift(g.draw.pop());g.prepared.pop();
       if(g.radio?.drawSlot!=null)g.radio.drawSlot=(g.radio.drawSlot+1)%g.draw.length;
     }
     g.beginAfterEvent();
   }else if(q.kind==='cut'){
     if(i>=0)g.removePileCard('discard',i);
     for(const [count,source] of q.draws)g.take(count,source);
     if(q.screen||q.before){if(!beforeTurn(g))g.beginAfterEvent()}
   }else if(i>=0){
     if(q.kind==='seal')b.sealed=unhand(g,i);
     if(q.kind==='exit'){b.freeKey=g.handKeys[i];b.freeTurn=g.turn}
   }
   if(g.phase==='battle'){
     g.syncAilments();g.check();
     if(q.kind==='seal'||q.resumePrompt)prompt(g);
   }
   return true;
 }
 function free(g,i){
   const b=g.eventBattle;
   return !!b&&((b.freeTurn===g.turn&&b.freeKey===g.handKeys[i])||
     b.ear==='left'&&broadcastKit.isCopy(g,i));
 }
 function choice(g,i,c){
   const kind=c.pick;
   if(kind==='airNext')return {kind,source:'type',slots:[0,1,2],min:1,max:1,types};
   const slots=g.hand.map((_,j)=>j).filter(j=>j!==i&&status(g.hand[j]));
   return {kind,source:'hand',slots,min:slots.length?1:0,max:Math.min(c.base?3:2,slots.length)};
 }
 function apply(g,q,slots,i,c){
   const b=g.eventBattle;
   if(q.kind==='airNext'){
     (b.predictions??=[]).push({turn:g.turn+1,type:types[slots[0]],up:!!c.base});
     speak(g,'次回予告・'+types[slots[0]]);
   }else{
     for(const j of [...slots].sort((a,b)=>b-a))unhand(g,j-Number(j>i));
     if(slots.length)g.gainBlock(6*slots.length);
     g.take(slots.length||1,'card');
     g.syncAilments();
   }
 }
 // A discarded, unopened letter is a distinct physical card, even if a
 // second copy is drawn before it. This alternate face never enters the deck.
 const opened={};
 for(const id of ['airLetter','airLetter+']){
   const c=cards[id],key=id+'Read';
   opened[id]=key;
   Object.defineProperty(cards,key,{enumerable:false,configurable:true,writable:true,value:{
     ...c,id:key,readLetter:true,...(c.upgrade?{upgrade:'airLetter+Read'}:{base:'airLetterRead'})
   }});
 }
 const unplayed=id=>opened[id]||id;
 function startPlay(g,c,e,i,held,rebroadcast,paid){
   const b=g.eventBattle;
   if(!b)return;
   if(rebroadcast&&b.ear==='left')delete b.ear;
   b.cost=paid;b.single=c.type==='攻撃'&&c.targetMode==='single'?e?.i:null;
   b.frame=0;
   if(c.sectorCard==='airFrame'&&!held&&i>0&&i===g.hand.length-1){
     const neighbor=cards[g.hand[i-1]],left=cards[neighbor?.raw]||neighbor;
     if(!left?.xCost)b.frame=Math.min(3,Math.max(0,Number(left?.cost)||0));
   }
   if(c.type==='攻撃'&&e?.hp&&!b.marked&&g.owns('lab_tag')){
     b.marked=true;e.tagged??=[];e.tagged.push(g.eventSeat??0);
   }
 }
 function action(g,c,e){
   const b=g.eventBattle,up=!!c.base;
   switch(c.sectorCard){
    case 'airAd':
      g.hurt(e,up?19:13);
      if(e.hp){e.commercial=true;g.events.push([e.i,'次の連撃にCM','down'])}
      break;
    case 'airReplay':g.hurt(e,b.encore?up?28:22:up?14:10);break;
    case 'airFrame':g.hurt(e,14+(up?10:7)*b.frame);break;
    case 'airLetter':
      g.gainBlock(c.readLetter?up?24:18:up?10:6);
      if(c.readLetter)g.take(2,'card');
      break;
    case 'labShell':{
      g.gainBlock(8);
      const shell=b.shell??={weak:0,down:0};
      for(const [own,other]of [['frail','weak'],['down','down']]){
        const n=Math.min(up?2:1,g[own]||0);
        g[own]-=n;shell[other]+=n;
      }
      break;
    }
    case 'labSpike':
      b.reflect=true;g.hurt(e,up?21:14);delete b.reflect;
      if(b.returnThorn){
        const n=b.returnThorn;delete b.returnThorn;
        if(e.hp){g.applyDamage(e,n,false,false);g.events.push([e.i,'棘返し '+n,'hit'])}
      }
      break;
    case 'labShrink':{
      const n=Math.min(up?6:4,Math.max(0,e.str));
      if(!n)g.take(1,'card');
      else{e.str-=n;e.eventLoss=(e.eventLoss||0)+n;g.gainBlock(4*n)}
      break;
    }
    case 'labIncision':
      if(e.hp*2>e.max)b.incision={target:e.i,limit:up?16:12};
      g.hurt(e,up?32:24);delete b.incision;break;
   }
 }
 function used(g,c,id){
   const b=g.eventBattle;
   if(!b)return;
   const name=title(c),type=broadcastKit.cardType(c),first=g.played===1;
   if(first&&b.predictions){
     for(const p of b.predictions)if(p.turn===g.turn&&p.type===type){
       if(p.up)g.energy++;g.take(2,'card');speak(g,'次回予告・的中');
     }
     b.predictions=b.predictions.filter(p=>p.turn>g.turn);
   }
   if(first&&name===b.previous&&g.owns('air_lamp'))g.gainBlock(8,false);
   b.last=name;
   if(!b.clap&&g.owns('air_clap')){
     const list=b.names??=[];
     if(list.includes(name)){b.clap=true;g.gainBlock(6,false);speak(g,'拍手 ＋6','shield')}
     else list.push(name);
   }
   if(c.sectorCard==='airReplay')b.encore=true;
   if(b.airDouble&&canCopy(c)){
     delete b.airDouble;
     put(g,id);speak(g,'もう一度・'+name);
   }
   if(b.cost&&g.owns('air_timer')){
     g.airSeconds=(g.airSeconds||0)+b.cost;
     while(g.airSeconds>=30){g.airSeconds-=30;heal(g,12);g.take(2,'card')}
   }
   delete b.cost;
   if(g.owns('air_dial')&&b.single!=null&&b.aim!=null&&b.single!==b.aim&&b.dual!==g.turn){
     b.dual=g.turn;
     const e=g.enemies[b.single],prior=g.enemies[b.aim];
     if(e?.hp)g.debuff(e,'down',1);
     if(prior?.hp)g.debuff(prior,'weak',1);
     speak(g,'副音声');
   }
   b.aim=b.single;delete b.single;
   if(c.type==='攻撃'&&++b.attacks===3&&g.owns('lab_arm'))g.gainBlock(5,false);
   if(g.owns('lab_battery')&&!b.charged&&types.includes(c.type)){
     const set=b.types??=[];
     if(!set.includes(c.type))set.push(c.type);
     if(set.length===3){b.charged=true;g.energy+=2;g.take(2,'card');speak(g,'蓄電池 ＋2')}
   }
   if(b.ng!==g.turn&&g.activePowers.some(k=>cards[k].sectorCard==='airNG')){
     const j=g.discard.findLastIndex(key=>title(cards[key])===name&&!steamKit.generated(key));
     if(j>=0){
       b.ng=g.turn;g.exhaust(g.removePileCard('discard',j));g.energy++;g.pulse('airNG');
     }
   }
 }
 function clamp(g,e,n,shield){
   const cut=g.eventBattle?.incision;
   if(!cut||cut.target!==e.i)return n;
   const excess=Math.max(0,n-shield-e.hp+Math.floor(e.max/2));
   if(excess)g.gainBlock(Math.min(cut.limit,excess),false);
   return n-excess;
 }
 function hit(g,e,damage,shield,attack){
   const b=g.eventBattle;
   if(!b)return;
   if(attack&&shield&&!e.block&&!b.panel&&g.owns('air_panel')){
     b.panel=true;speak(g,'吸音板・2枚ドロー');g.take(2,'card');
   }
   if(e.hp*2>e.max||(e.hp+damage)*2<=e.max)return;
   if(e.hp&&!b.tooth&&g.owns('lab_tooth')){
     b.tooth=true;g.debuff(e,'weak',2);g.debuff(e,'down',2);
     g.events.push([e.i,'乳歯・弱体2 脱力2','down']);
   }
   if(!b.pass&&g.owns('lab_pass')){
     b.pass=true;g.energy++;g.take(2,'card');speak(g,'面会証 ＋1');
   }
 }
 function received(g,id){
   const b=g.eventBattle;
   if(b&&status(id)&&g.owns('air_badge')&&(b.sponsor||0)<3){
     b.sponsor=(b.sponsor||0)+1;g.gold+=10;speak(g,'スポンサー ＋10 G');
   }
 }
 function quarantine(g,id){
   const b=g.eventBattle;
   if(!b?.quarantine||!status(id))return false;
   b.quarantine--;speak(g,'隔離・'+cards[id].name+' 残り'+b.quarantine,'shield');return true;
 }
 function returnWeak(g,n){
   const b=g.eventBattle;
   if(!b||!n||b.voice||!g.owns('air_voice'))return n;
   b.voice=true;
   const e=g.enemies[b.source??0];
   if(e?.hp){
     // Enemy cleanup normally removes a stack at the end of this action.
     if(b.source!=null)b.answer=e.i;else g.debuff(e,'down',1);
   }
   speak(g,'ボイスチェンジャー・脱力を返す');return n-1;
 }
 function loss(g,n){
   const b=g.eventBattle;
   if(!b||!g.hp||!n)return;
   if(g.owns('lab_heart')&&g.hp*4<=g.max){consume(g,'lab_heart');heal(g,20)}
   if(b.airRewind)b.rewind=Math.min(15,(b.rewind||0)+n);
 }
 function thorn(g,n){
   const b=g.eventBattle;
   if(b?.reflect){b.returnThorn=(b.returnThorn||0)+n;return true}
   if(b?.thorn==='in'&&b.spikes>0){
     b.spikes--;speak(g,'棘を防いだ・残り'+b.spikes,'shield');return true;
   }
   return false;
 }
 function end(g){
   const b=g.eventBattle;
   if(!b)return;
   if(g.energy===0&&!b.clock&&g.owns('air_clock')){
     b.clock=true;b.clockDue=Math.min(15,g.played*3);
   }
   const pulses=g.activePowers.filter(id=>cards[id].sectorCard==='labPulse');
   if(pulses.length){
     const beats=b.beats??=[];
     pulses.forEach((id,i)=>{
       const n=Math.min(2,Math.max(0,g.energy));
       if(beats[i]==null)beats[i]=n;
       else{
         const gain=Math.abs(beats[i]-n)*(cards[id].base?12:8);
         beats[i]=null;
         if(gain){g.gainBlock(gain,false);g.pulse('labPulse')}
       }
     });
   }
 }
 function expiration(g){
   const b=g.eventBattle;
   if(!b||b.skin||!g.owns('lab_skin'))return;
   const n=Number(g.down===1&&g.shockTurn!==g.turn)+Number(g.frail===1);
   if(n){b.skin=true;g.gainBlock(8*n,false);speak(g,'抜け殻 ＋'+8*n,'shield')}
 }
 function afterRound(g){
   const b=g.eventBattle;
   if(!b)return;
   delete b.source;delete b.shell;
   if(b.rewind&&g.hp){heal(g,b.rewind);delete b.rewind;delete b.airRewind}
 }
 function announce(g,e,p){
   if(!e.commercial&&!g.eventBattle?.marked&&!g.eventBattle?.rack)return p;
   const count=p.hits+(p.move.follow||0);
   if(!p.hits)return p;
   const hits=p.shots?.slice()||p.packets?.slice()||
     Array.from({length:count},(_,i)=>i>=p.hits?p.move.followPower:p.attack+(i?0:p.firstBonus||0));
   if(e.commercial&&hits.length>=2){p.commercial=true;hits[1]=0}
   const b=g.eventBattle;
   if(b?.marked&&g.enemies.some(x=>x.hp&&x!==e&&x.tagged?.includes(g.eventSeat??0))){
     p.tagged=true;for(let j=0;j<hits.length;j++)hits[j]=Math.max(0,hits[j]-2);
   }
   if(hits.length>1&&b?.rack&&hits.at(-1)>0){
     p.rack=true;hits[hits.length-1]=Math.max(0,hits.at(-1)-5);
   }
   // During resolution the per-hit hook rechecks living enemies and charges.
   if(p.commercial||p.tagged||p.rack){
     p.eventHits=hits;
     if(!g.resolvingEnemies){p.packets=hits;if(p.shots)p.shots=hits}
   }
   return p;
 }
 function beforeHit(g,e,index,hits,n){
   const b=g.eventBattle;
   if(index>0&&g.owns('lab_reflex'))g.gainBlock(3,false);
   if(index===1&&e.playCommercial)return 0;
   if(b?.marked&&g.enemies.some(x=>x.hp&&x!==e&&x.tagged?.includes(g.eventSeat??0)))n=Math.max(0,n-2);
   if(hits>1&&index===hits-1&&b?.rack&&n>0){
     b.rack--;n=Math.max(0,n-5);speak(g,'耐震ラック・残り'+b.rack,'shield');
   }
   return n;
 }
 function afterEnemy(g,e){
   const b=g.eventBattle;
   if(!b)return;
   if(b.answer===e.i){if(e.hp)g.debuff(e,'down',1);delete b.answer}
   if(b.shell?.struck){
     if(e.hp)for(const k of ['weak','down'])if(b.shell[k])g.debuff(e,k,b.shell[k]);
     delete b.shell;
   }
   delete b.source;
 }
 return {setup,ready,finish,begin,beforeTurn,deliver,prompt,film,choose,free,choice,apply,action,unplayed,
   startPlay,used,clamp,hit,received,quarantine,returnWeak,loss,thorn,end,expiration,afterRound,announce,beforeHit,afterEnemy};
}
if(typeof module!=='undefined')module.exports=createSectorCombat;

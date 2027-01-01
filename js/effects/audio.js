'use strict';
// Match the first wolf frame. The call rises 40 ms into the recording.
const wolfChangeAt=typeof bloodStyle==='undefined'?370:bloodStyle.changeAt;
const howlLead=40;
// Lead is the time in ms from the start of each recording to contact.
const eliasAttacks={
 needle:{id:'eliasNeedle',file:'elias-thud',gain:.91,lead:65},
 mira:[
   {id:'miraImpact1',file:'mira-tap',gain:.81,lead:53},
   {id:'miraImpact2',file:'mira-punch',gain:.85,lead:81},
   {id:'miraImpact3',file:'mira-impact',gain:.66,lead:125},
   {id:'miraImpact4',file:'mira-crush',gain:.69,lead:83},
   {id:'miraImpact5',file:'mira-blast',gain:.73,lead:135}
 ]
};
// One voice per blade contact even if the same swing reaches several enemies.
// Short edits retain the attack and the tail at double speed without pitching up.
const yaTechniques=['snow','moon','petals','secret','nine'];
const yaFlurry=['fleck','turn','silver','cross','turn','silver','fleck','cross'];
const yaRates=[1,.95,1.12,1.04,1.08,1.16,.96,1.19];
const yaSounds=Object.fromEntries([
 ['blade',.89],['draw',.83],['fleck',.72],['turn',.72],['silver',.69],['cross',.72],
 ...yaTechniques.flatMap(name=>[[name+'-open',.85],[name+'-open-fast',.82],[name+'-edge',.91]])
].map(([name,gain])=>['ya-'+name,['ya-'+name,null,gain]]));
const yaGains=Object.fromEntries([
 ['mark-snow',.78],['mark-moon',.78],['mark-flower',.76],['forge',.8],['triad',.86],
 ['nine-rise',.77],['nine-ready',.93]
].map(([name,gain])=>['ya-'+name,['ya-'+name,null,gain]]));
// Normal Yato. Three seals, a short anticipation, then a distinct impact
// for each stroke of one sword, independent of the number of targets.
const eyeSounds=Object.fromEntries([
 ['sweep',.72],['kesa',.83],['return',.83],['void',.77],
 ['yang-first',.84],['union-first',.86],
 ...['yin','yang','union','point'].flatMap(tone=>[
   [tone+'-seal',.83],[tone+'-call',.84],[tone+'-call-fast',.76],[tone+'-edge',.9]
 ])
].map(([key,gain])=>['eye-'+key,['eye-'+key,null,gain]]));
// Short shared samples, never the long Another-style introductions.
// Each entry is [wind-up, final contact]. Intervening hits use lighter taps.
const eyeRareSounds={
 tiger:['ya-draw','crash'],point:['ya-draw','punch'],twin:['ya-draw','ya-cross'],
 sight:['ya-cross','eye-kesa'],mist:['ya-fleck','ya-silver'],
 petals:['ya-mark-flower','ya-petals-edge'],sun:['ya-silver','ya-blade'],
 dragon:['ya-turn','ya-secret-edge'],moon:['ya-mark-moon','eye-return'],
 gold:['ya-draw','ya-blade']
};
function rareCues(card,times,speed,add){
 const [wind,edge]=eyeRareSounds[card.rare];
 const fast=speed>=1.5;
 if(!card.quick&&times[0]>=136)add(wind,0,fast?1.34:1.07);
 const light=card.tone==='fist'?['punch','crash']:['ya-fleck','ya-turn','ya-cross'];
 for(const [i,time] of times.entries()){
   const last=i===times.length-1;
   add(last?edge:light[i%light.length],time,last?(fast?1.22:1):1.12+.08*(i%3));
 }
}
// Setsuna uses the same contact rows as the ice renderer. An area attack
// gets one impact even when three enemies shatter together.
const iceSounds=Object.fromEntries(Object.entries({
 tick:.67,chime:.78,reverse:.71,lock:.83,frost:.62,wind:.74,
 avalanche:.82,wing:.68,dart:.75,chip:.8,grow:.71,fracture:.82
}).map(([id,gain])=>['ic-'+id,['ic-'+id,null,gain]]));
function iceCues(card,speed,add){
 const {motif,rows,first,beats,quick,reduced}=card;
 const accent={
   dragon:'avalanche',storm:'avalanche',wings:'wing',doom:'lock',jump:'lock',
   bell:'chime',leap:'reverse',return:'chime',liberate:'wing',tundra:'lock',
   midnight:'lock',infinite:'chime',ward:'lock',release:'fracture',fuse:'lock',
   rewind:'tick',clock:'lock',split:'lock',weight:'avalanche',wave:'frost',freeze:'frost'
 }[motif];
 const impact=row=>row?.hits.some(h=>h.crack)?'fracture':row?.shot?
   (row.level>=4?'avalanche':'chip'):accent||(row?'chip':'grow');
 const play=(id,t,rate=1)=>add('ic-'+id,Math.max(0,t),rate*(speed>=1.5?1.27:1));
 if(quick||reduced){
   play(impact(rows.find(r=>r.hits.some(h=>h.crack))||rows[0]),quick?0:first);
   return;
 }
 if(motif==='doom'){
   for(const [j,t] of [0,253,492,673,807].entries())play('tick',t,.86+j*.065);
   play('chime',first,.83);
 }else if(motif==='dragon'||motif==='storm'){
   play('frost',0);play('wind',first-(motif==='dragon'?282:403),motif==='dragon'?.87:1.11);
 }else if(motif==='wings'){
   play('wing',0,.94);play('dart',first-249,1.28);
 }else if(['jump','return','leap','rewind','split','liberate'].includes(motif)){
   play('reverse',0,Math.min(1.57,414/first));
 }else if(['midnight','bell','infinite','clock'].includes(motif)){
   play('tick',0);if(first>340)play('tick',Math.round(first*.51),1.11);
   if(motif==='infinite')play('reverse',first-398);
 }else if(motif==='tundra'||motif==='fuse'||motif==='weight')play('frost',0);
 else if(['edge','stakes','rain','strike'].includes(motif))play('dart',0,1.24);
 for(const [j,t] of beats.entries()){
   const row=rows[j],hit=impact(row);
   if(row?.shot){
     if(!j&&row.level>=4&&motif==='shot')play('grow',0,1.15);
     play('dart',row.launchAt??0,1.35-row.level*.103);
   }
   if(j===0&&hit==='fracture'&&['doom','dragon','storm'].includes(motif))play(accent,t,.97);
   play(hit,t,(row?.level?1.18-row.level*.055:1)+(j%3)*.057);
 }
}
function eyeCues(events,flight,speed,add){
 const {card,delays}=flight,{tone,beats,art,quick}=card;
 const hits=new Map();
 for(const ev of events){
   if(ev[0]<0||ev[2]!=='hit')continue;
   const times=hits.get(ev[0])||[];
   times.push(delays?.get(ev)??beats[times.length]??beats.at(-1));
   hits.set(ev[0],times);
 }
 const actual=Array.from(hits.values()).reduce((best,g)=>g.length>best.length?g:best,[]);
 const times=quick?[0]:actual.length<beats.length?beats:actual;
 if(card.rare)return rareCues(card,times,speed,add);
 if(art>=0&&!quick)add('eye-'+tone+'-call'+(speed>=1.5?'-fast':''),0);
 for(const [j,at] of times.entries()){
   const last=j===times.length-1;
   if(!quick&&j===0)add('eye-sweep',Math.max(0,at-136*speed),art===0?.92:1);
   if(art===2&&last&&!quick&&at-times[j-1]>=328*speed)add('eye-void',at-369*speed);
   const id=art<0?(tone==='iai'||j%2===1?'return':'kesa'):
     last?tone+'-edge':art===0||art===3?'kesa':tone+'-first';
   add('eye-'+id,at,last?1:1+(j%3)*.075);
 }
}
function tachiCues(events,flight,speed,add){
 const {form,beats,quick}=flight.card;
 const name=yaTechniques[form];
 const times=new Set(),perTarget=new Map();
 for(const ev of events){
   const [i,,kind]=ev;
   if(i<0||kind!=='hit')continue;
   const j=perTarget.get(i)||0;
   perTarget.set(i,j+1);
   times.add(quick?210+j*55:flight.delays?.get(ev)??beats?.[j]??j*65);
 }
 // Even when the target falls early the remaining strokes cross the lake.
 // Keep their sounds on the animation clock without creating damage events.
 const swings=flight.card.swings;
 if(!quick&&times.size&&times.size<swings?.length)for(const time of swings)times.add(time);
 const ordered=[...times].sort((a,b)=>a-b);
 if(name)add('ya-'+name+'-open'+(speed>=1.5||quick?'-fast':''),8);
 if(!quick&&ordered[0]>70)add('ya-draw',Math.max(0,ordered[0]-156*speed));
 for(const [index,time] of ordered.entries()){
   const k=index%yaFlurry.length;
   if(index===ordered.length-1)add(name?'ya-'+name+'-edge':'ya-blade',time);
   else add('ya-'+yaFlurry[k],time,yaRates[k]);
 }
}
// Single attack sounds, rendered from the polyphonic patches in tools/pack-concert-sound.cjs.
// Keeping them in the existing mixer also covers local file playback and the SE slider.
const concertSounds={
 lcTouch:['lc-touch.wav',null,.34],lcPrelude:['lc-prelude.wav',null,.74],
 lcHit:['lc-hit.wav',null,.78],lcLow:['lc-low.wav',null,.83],
 lcPulse:['lc-pulse.wav',null,.8],lcMoon:['lc-moon.wav',null,.81],
 lcRoll:['lc-roll.wav',null,.56],lcStorm:['lc-storm.wav',null,.8],
 lcBass:['lc-bass.wav',null,.83],lcFlare:['lc-flare.wav',null,.83],
 lcHalo:['lc-halo.wav',null,.51],lcFinal:['lc-final.wav',null,.92],
 lcOrbit:['lc-orbit.wav',null,.92],lcPrism:['lc-prism.wav',null,.32]
};
function concertPatch(c){
 if(c.prelude)return 'lcPrelude';
 if(c.level>=9)return c.field||c.code==='R02'||c.code==='R19'?'lcOrbit':'lcFinal';
 if(['C09','U11','U12','R08'].includes(c.code))return 'lcStorm';
 if(['B03','C03','U01'].includes(c.code))return 'lcMoon';
 if(c.level>=7)return 'lcFlare';
 if(c.level>=6)return 'lcBass';
 if(c.level>=4)return 'lcPulse';
 return c.level===3?'lcLow':'lcHit';
}
// A disabled or reduced animation still plays the correct chord. Equal-time
// targets share a chord. A run of repeated strikes ends on its full voicing.
function concertKeys(events,flight,speed,add){
 const live=flight?.card?.concert?flight.card:null;
 const beat=events.find(e=>e[2]==='concertBeat'||e[2]==='concertFinal');
 if(!live&&!beat)return false;
 const card=live||{...beat[3],level:beat[4]??beat[3].paid,code:beat[5]};
 if(live){
   if(live.crown){
     const show=live.encore;
     const power=show?.power||0;
     add('lcRise',0,1.13);add('lcCrowd',189,1.1-.21*power);
     add('lcHalo',600);add('lcRise',live.first-560,.94);
     add('lcCrowd',live.first+100,.91-.14*power);
     // Stage lights, harmonic overtones and shell bursts are all tied to
     // this one contact. The attack itself keeps its single lcFinal chord.
     if(show?.tier>=1)add('lcMark',608,1.08+.3*power);
     if(show?.tier>=2&&live.contacts.length)add('lcPrism',live.first-6*speed);
     if(show?.tier===3){
       add('lcBloom',live.first-548,1.16);
       add('lcBloom',live.first,.9);
     }
   }else if(live.prelude)add('lcCrowd',12,1.21);
   else if(live.large||live.power)add('lcRise',0,1.34);
   if(live.type==='guard'&&!live.calls?.some(q=>q.beat===0))add('lcGuard',live.first,.95);
   for(const q of live.calls||[]){
     if(q.beat===0)add('lcGuard',q.at,1+.08*live.heat);
     if(q.beat===1&&q.pick)add('lcMark',q.at,1.25+.07*live.heat);
     if(q.beat===2)add('lcCrowd',q.at,1.36-.12*live.heat);
   }
   if(live.type==='lift')add('lcTouch',55);
   if(live.refund)add('lcMark',live.impact+82,1+Math.min(.32,live.paid*.027));
 }
 if(!card.attack)return false;
 const strikes=new Set(),seen=new Map();
 for(const e of events){
   if(e[2]!=='hit'||e[0]<0)continue;
   const k=seen.get(e[0])||0;
   seen.set(e[0],k+1);
   strikes.add(Math.round(flight?.delays?.get(e)??((live?.first??0)+k*82)));
 }
 if(live)add('lcTouch',Math.max(0,live.first-(live.crown?510:live.large?302:198)));
 const times=[...strikes].sort((a,b)=>a-b);
 times.forEach((t,i)=>add(i===times.length-1?concertPatch(card):'lcRoll',Math.max(0,t-6*speed)));
 return true;
}
// Short one-shots, with no silent count-in. The palm-muted pick leaves
// room for the next stroke. Held chords are reserved for the resolving hit.
const duetSounds={
 kanadeHit:['duet-synth.wav',null,.82],shionHit:['duet-guitar.wav',null,.82],
 knLow:['duet-synth-low.wav',null,.85],knBell:['duet-synth-bell.wav',null,.63],
 knWide:['duet-synth-wide.wav',null,.85],knPick:['duet-chug.wav',null,.74],
 knBend:['duet-bend.wav',null,.72],knDrive:['duet-drive.wav',null,.83]
};
function duetCues(p,unique){
 const hits=p.contacts,fast=p.quick;
 const at=t=>fast?Math.round(Math.max(0,t-p.first)*.42):t;
 const time=(id,t,rate=1)=>unique(id,at(t),id+'-'+at(t),rate);
 if(p.cutMs&&!fast){
   if(p.final){
     time('knBell',24);
     time(p.lead?'knBend':'knWide',548,p.lead?1.09:1);
   }else{
     time(p.lead?'knBend':'knBell',14,p.type==='blackout'?.81:1.06);
   }
 }
 // Follow the final attack of the longest surviving target. A knocked-out
 // target on the first stroke must not add another resolving chord.
 const direct=hits.filter(h=>h.type==='strike');
 const last=Math.max(...direct.map(h=>h.at));
 if(p.guard&&(!p.attack||p.both||p.type==='unison')&&p.cutMs){
   time('knWide',p.blockAt);
   if(!fast)time('knBell',p.blockAt-201);
 }
 if(p.type==='broadcast')time('kanadeHit',p.first,1.18);
 for(const hit of hits){
   const t=hit.at,j=hit.n;
   if(hit.type==='burst'){
     if(t===p.impact||!fast)time('burst',t,.93);
     continue;
   }
   if(hit.type==='follow'){
     if(hit.voice!==1)time('kanadeHit',t,1.19);
     if(hit.voice!==0)time('knPick',t,1.12);
     continue;
   }
   const finish=t===last;
   const voice=hit.voice;
   if(voice!==1){
     const instrument=p.type==='bass'?'knLow':p.final&&finish?'knWide':'kanadeHit';
     time(instrument,t,p.type==='treble'?1.26:p.type==='echo'?1.08:1);
   }
   if(voice!==0){
     const instrument=!finish?'knPick':p.cutMs||p.heavy?'knDrive':'shionHit';
     const rate=finish?p.type==='blackout'?.87:1:[1,1.122,.944,1.26][j%4];
     time(instrument,t,rate);
   }
 }
}
// Pure translation of committed combat events. Times use the animation clock.
// The edge, its trail and the impact follow the same clock as the sword.
// A column of enemies shares one sound. Leave room for the last strike even
// when an extra cast produces dozens of sparks in under a second.
function alcorCues(spec,speed,add){
 const {kind,rare,rows,beats,first,last,fire,notice,noticeAt}=spec;
 if(rare){
   if(kind==='inferno')add('ya-draw',0,.83);
   else add(fire||kind==='ash'?'bloodRush':kind==='bind'?'ya-turn':'ya-draw',0,kind==='shadow'?1.21:.89);
   if(kind==='halo')add('ya-mark-moon',234,1.15);
   if(kind==='bind')add('bindTick',spec.cutMs-55,1.29);
   if(kind==='flow')add('bloodRush',spec.cutMs-74,.88);
   if(kind==='inferno')add('ya-silver',spec.cutMs+64,.79);
   else add(kind==='draw'||kind==='shadow'?'ya-silver':fire?'ya-cross':'ya-turn',first-132,fire?.8:1.08);
 }else if(spec.attack&&!spec.reduced&&(kind==='heavy'||kind==='flash')){
   add(fire?'bloodRush':'ya-draw',0,1.14);
 }
 let prev=-Infinity;
 rows.forEach((row,j)=>{
   const at=beats[j],final=at===last;
   if(!final&&j&&(at-prev<80*speed||last-at<68*speed))return;
   const paired=row.paired!==rows[0].paired;
   const hot=paired?!fire:fire;
   const id=row.embers||kind==='ash'?'kgHeavy':paired?(hot?'bloodBreak':'blade'):
     kind==='inferno'?'iai':kind==='bind'||kind==='thrust'?'pierce':
     kind==='flow'||kind==='white'?'bloodBreak':kind==='draw'||kind==='heavy'?'finisher':
     kind==='spark'?'ya-fleck':kind==='halo'?'ya-cross':kind==='shadow'?'iai':
     hot?(final?'iai':'ya-turn'):(j%2?'ya-silver':'blade');
   add(id,at,(kind==='inferno'?1.22:kind==='white'?1.18:kind==='spark'?1.24:1)+[0,.13,-.08,.055][j%4]);
   prev=at;
 });
 if(!spec.reduced&&notice&&notice!=='白熱'){
   add(notice==='オーバーヒート'?'bloodRush':notice==='再起動'?'ya-silver':'ya-mark-moon',noticeAt,.92);
   if(spec.forge)add('ya-forge',spec.forgeAt+Math.round(spec.forgeMs*.49),1.07);
 }
}
// Short edits for the rapier and hand, then a single mixed payout per combo.
const vtSounds=Object.fromEntries(Object.entries({
 flick:.48,thrust:.77,cross:.79,edge:.69,ward:.55,deal:.56,rare:.59,veil:.61,chip:.54,
 pair:.63,suit:.66,spin:.51,flush:.68,five:.74,royal:.76
}).map(([name,gain])=>['vt-'+name,['vt-'+name,null,gain]]));
// The third stroke is deliberately heavier and slightly behind the second.
const kuonCuts=[[0,'kuTip',1.11],[75,'kuParry',1.12],[155,'kuCut',.95]];
const cutLabels=kuonCuts.map(([t,,rate],i)=>[t,['blade','claw','iai'][i],rate]);
// A short call and a matching impact per spell. Use the queen's preloaded
// clips; simultaneous hits share a sound, and long volleys have a voice budget.
function forgeRoseCues(code,flight,add){
 const quiet=flight?.royalFast||flight?.royalCompact;
 const beats=flight?.rose?.times||[0],start=beats[0],last=beats.at(-1);
 const [cast,impact,pitch]=({
  B01:['ya-forge','rqFracture',1.18],B02:['ya-silver','ya-mark-moon',1.26],
  C03:['ya-forge','rqStamp',1.17],C18:['fingerSnap','rqVerdict',.93],
  U17:['rqWrit','ya-mark-flower',1.29],U18:['rqHush','ya-turn',1.14],
  U19:['chain','rqStamp',.77],D08:['rqThrone','rqWard',1.08],D12:['fingerSnap','rqFall',.88]
 })[code];
 if(!quiet)add(cast,0,code==='D08'?.96:1.09);
 if(quiet||beats.length===1){
  add(impact,start,pitch);
  if(!quiet&&code==='D12')add('rqFracture',start+35,1.2);
  return;
 }
 const accent=code==='D08'?'rqCoronet':code==='C03'?'ya-forge':'rqBreak';
 const count=Math.min(4,Math.ceil((last-start)/155));
 for(let k=0;k<count;k++){
  const at=beats[Math.floor(k*(beats.length-1)/count)];
  add(impact,at,Math.min(1.6,pitch*(.94+.062*k)));
 }
 add(accent,last,code==='D08'?.92:1.15);
}
const steamSounds=Object.fromEntries(Object.entries({
 lock:.60,jet:.66,slam:.76,spin:.52,grind:.64,charge:.63,cannon:.88,rewind:.52,bolt:.63
}).map(([name,level])=>['st-'+name,['st-'+name,null,level]]));
// Sample start times are relative to the same contacts, in unscaled ms.
function steamCues(score,speed){
 const queue=[],used=new Set();
 const add=(key,time,rate=1,gain=1)=>{
  const id='st-'+key,when=Math.max(0,Math.round(time)),tag=id+':'+when;
  if(used.has(tag))return;
  used.add(tag);queue.push({id,time:when,rate:rate*(speed>1?1.23:1),gain});
 };
 const {moves,quiet}=score;
 if(!quiet)for(const frame of score.reuses||[]){
  queue.push({id:'elPulse',time:frame.delay+38,rate:1.06+.07*Math.min(frame.ev[3].count,6)});
 }
 for(const m of moves){
  const {mode,at,lead}=m,t=at+lead;
  if(quiet){
   add(({cannon:'cannon',shell:'cannon',rocket:'slam',drill:'grind',auger:'grind',dive:'slam',hook:'slam',hammer:'slam',pile:'slam'})[mode]||'bolt',0);
   break;
  }
  // At double speed, shorten the long motor winds along with the action.
  const wind=speed>1?1.59:1;
  switch(mode){
   case 'rocket':
    add('lock',at-m.prelude,1.28);add('jet',at+339,1.12);
    add('slam',t-19,.93);add('rewind',at+976);break;
   case 'drill':
    add('lock',at-m.prelude,1.47);add('spin',at+112,wind*1.05);
    add('grind',at+631,wind*1.08);add('slam',t-18,1.14);break;
   case 'cannon':
    add('lock',at-m.prelude,.91);add('charge',at+116,wind*1.04);
    add('cannon',t-70,.94);add('rewind',at+1340,1.05);break;
   case 'minigun':
    add('spin',at,wind*(m.span<650?1.58:1.16),.45);
    m.contacts.forEach((hit,i)=>{
     const last=i===m.contacts.length-1;
     add('bolt',hit-14,last?1.16:1.52+i*.035,last?.74:speed>1?.39:.52);
    });
    break;
   case 'pile':
    add('lock',at,lead<400?1.72:1.08,.96);
    add('bolt',t-136,.82,.7);add('slam',t-25,1.05);
    add('rewind',t+94,1.58,.63);break;
   case 'hammer':
    add('lock',at,lead<500?1.47:.87);add('jet',t-(lead<500?157:261),wind*1.52,.71);
    add('slam',t-46,.79);add('bolt',t-13,.72,.61);
    add('rewind',t+120,.91,.65);break;
   case 'shell':
    add('charge',at,1.89*wind,.44);add('cannon',t-43,1.57,.61);break;
   case 'auger':add('grind',at,1.54);add('bolt',t-10,1.16);break;
   case 'hook':add('jet',at,1.57);add('slam',t-13,1.15);break;
   case 'dive':add('bolt',at,1.52);add('slam',t-19,1.01);break;
   case 'piston':add('slam',t-17,1.34);break;
   default:add('bolt',t-10,m.count%2?1.19:1);
  }
 }
 if(score.finish)add('rewind',score.finish.at,1.42,.59);
 return queue;
}
function soundCues(key,events,flight,speed=1,counter=cutLabels){
 const cues=[],once=new Set(),counts=new Map(),last=new Map();
 if(events.some(e=>e[2]==='revival'))cues.push({id:'revival',time:0,rate:1});
 const queen=key==='queen'&&events.find(e=>e[2]==='queen'&&e[1]!=='evolve');
 const add=(id,time=0,rate=1)=>cues.push({id,time,rate});
 const rime=key==='rime'&&(flight?.card?.rime||events.some(e=>e[2]==='rimeSwing'||e[2]==='pulse'&&e[1]==='riMirror'));
 if(rime){
   const style=typeof module!=='undefined'?require('./rime-style.js'):rimeStyle;
   const spec=flight?.card?.rime?flight.card:style.select(events,true);
   if(spec)cues.push(...style.sounds(spec,speed));
 }
 const alcor=key==='alcor'&&flight?.card?.alcor?flight.card:null;
 if(alcor)alcorCues(alcor,speed,add);
 if(key==='chain'&&flight?.card?.sounds)return [...cues,...flight.card.sounds];
 const unique=(id,time,tag=id,rate=1)=>{
   if(!once.has(tag)){once.add(tag);add(id,time,rate)}
 };
 // A single swell for the entrance. Area contacts on the same beat share
 // their impact, and howl keeps playing over the return to the hand.
 const blood=key==='blood'?flight?.card?.bloodArt:null;
 if(key==='blood'){
   const shift=events.some(e=>e[2]==='sfx'&&e[1]==='howl');
   const rate=Math.min(1.6,speed);
   if(shift){
     add('bloodRise',0,1.24*rate);
     add('bloodBreak',Math.max(0,wolfChangeAt-16*speed),.88);
   }else if(blood){
     if(['moon','gate','funeral','berserk','phoenix'].includes(blood))add('bloodRise',0,blood==='funeral'?rate:1.21*rate);
     else if(['lance','venom','heart','armor'].includes(blood))add('bloodGlass',0,blood==='venom'?1.28:1);
     else add('bloodRush',0,1.12*rate);
   }
 }
 // The room shakes once when the portrait enters. Contact sounds follow the
 // actual cuts, never the number of enemies or the number on a damage label.
 if(key==='queen'){
   const compact=!!flight?.royalCompact,fast=!!flight?.royalFast;
   // Charge only on a positive gain. A missed accusation still stamps the
   // target, but does not sound the low hit. Multiple counts on the same
   // beat share one impact, including the bonus for a repeat offence.
   const entries=events.filter(e=>e[2]==='down'&&e[3]?.royal).map(e=>e[3]);
   const gain=entries.filter(e=>e.royal==='sin').at(-1);
   const edict=events.some(e=>e[2]==='queen'&&e[1]==='law'&&e[3]===8);
   if(gain){
     const at=fast?0:edict?(compact?160:430):queen?.[1]==='reign'?208:!compact&&queen?.[1]==='accuse'?166:0;
     add('rqGuilt',at,gain.form===3?.88:gain.form===2?.96:1.03);
   }
   let lawOffset=0,promotion=0,rosePlayed=false;
   for(const [,kind,tag,n,form,detail] of events){
     if(tag!=='queen')continue;
     if(kind==='law'){
       add('fingerSnap',lawOffset,1.05);
       add('rqThrone',lawOffset+(compact?0:162),n===13?.79:.98);
       if(!fast){
         if(n!==8||!gain)add('rqVerdict',lawOffset+(compact?166:437),n===13?.82:1.08);
         add('ya-mark-moon',lawOffset+(compact?192:476),1.12);
       }
       lawOffset+=compact?460:1210;
     }else if(kind==='forgeRose'){
       if(!rosePlayed)forgeRoseCues(n,flight,add);
       rosePlayed=true;
     }else if(kind==='forgeShatter')add('rqBreak',0,n==='white'?1.22:.94);
     else if(kind==='forgeOrder'){
       add('fingerSnap',0,.97);
       add('rqStamp',flight?.impact||0,.82);
     }else if(kind==='forgeSalvo'){
       add(n==='white'?'ya-silver':'ya-turn',0,1.19);
       add(n==='white'?'ya-mark-flower':'rqHush',flight?.impact||0,1.08);
     }else if(['forgeWhite','forgeBlack','forgeCross','forgeRed'].includes(kind)){
       const hit=flight?.impact||0,white=kind==='forgeWhite',pair=kind==='forgeCross'||kind==='forgeRed';
       if(hit>300)add('rqThrone',115,pair?.86:white?1.12:.95);
       if(hit>180)add(white?'ya-silver':'ya-cross',hit-152,white?1.19:.88);
       add(white?'ya-mark-flower':'iai',hit,pair?.74:white?1:.92);
       if(pair)add('rqFracture',hit+28,.93);
       if(hit>300&&!compact){
         if(pair)add('ya-silver',hit-222,1.12);
         else add(white?'rqWard':'rqBreak',hit+42,white?1.22:.86);
         if(form===3)add(white?'rqCoronet':'rqHush',hit+105,1.18);
       }
     }else if(kind==='accuse'||kind==='sentence'){
       unique('fingerSnap',0,'royal-order',kind==='accuse'?1.08:.82);
       if(!gain||kind==='sentence')unique('rqStamp',compact?0:163,'royal-seal',kind==='accuse'?1.2:.79);
     }else if(kind==='evolve')promotion=form;
     else if(kind==='reign'){
       if(!events.some(e=>e[2]==='queen'&&e[1]==='law'))unique('rqThrone',0,'royal-reign',.8);
       unique('ya-triad',compact?0:108,'royal-triad',.85);
     }else if(['white','black','revoke','silence'].includes(kind)){
       const hit=flight?.royal?flight.impact:0,full=hit>300;
       if(kind!=='silence')add('rqThrone',full?124:0,kind==='white'?1.09:kind==='black'?.95:.79);
       for(const [i,at] of (flight?.royalCuts||[]).entries()){
         add(kind==='white'?'ya-silver':i%2?'ya-turn':'ya-blade',Math.max(0,at-38),1.24-i*.09);
       }
       if(kind==='white'){
         if(full)add('ya-draw',30,1.12);
         if(full)add('ya-silver',hit-156,1.25);
         add('ya-mark-flower',hit,.91);
         if(full)add('rqHush',hit+28,1.36);
       }else if(kind==='black'){
         if(full){add('chain',35,.76);add('ya-cross',hit-160,.68)}
         add('iai',hit,.81);
         if(full)add('rqVerdict',hit+15,.86);
       }else if(kind==='revoke'){
         if(full){
           // Flutter, wax turning over and the last order are on the court clock.
           add('rqWrit',563,.87);
           const count=Math.min(4,detail?.count??1);
           for(let i=0;i<count;i++)add('rqStamp',Math.round(610+(hit-610)*(.30+.09*i)),1.33-i*.15);
           add('fingerSnap',hit-204,.8);
           add('ya-blade',hit-156,1.11);
         }
         add('ya-secret-edge',hit,.78);
         if(full){add('rqFracture',hit+16,.87);add('rqFall',hit+66,detail?.multiplier>1?.78:1.08)}
       }else add('ya-turn',hit,.81);
     }
   }
   // Group an area effect into one seal. The camera may already be in court.
   if(!events.some(e=>e[2]==='queen'&&['white','black','revoke'].includes(e[1]))){
     const relapse=entries.find(e=>e.royal==='relapse');
     if(relapse){
       add('rqBreak',0,1.19);
       if(!compact)add('rqStamp',287,.78+Math.min(4,relapse.history||0)*.09);
     }else if(!queen&&!gain&&entries.some(e=>e.royal==='grant'))add('rqWrit',0,1.12);
   }
   if(promotion)add('rqCoronet',compact?0:Math.max(0,(flight?.royalDuration||lawOffset)-570),promotion===3?.84:1.1);
 }
 // A single command signal, then distinct attacks for each head. A replay
 // cascade shares the same accents instead of opening hundreds of voices.
 let kgEnd=null;
 if(key==='koga'){
   const marks=events.filter(e=>e[2]==='koga');
   const hasMark=name=>marks.some(e=>e[1]===name);
   const orders=marks.filter(e=>e[1]==='order');
   const full=hasMark('fullCombo'),call=hasMark('rage')||hasMark('victory')||hasMark('cerberus');
   // In a replay the visible list can be condensed. The flight retains the
   // original rank. With motion off, read the same rank from the skill IDs.
   const featured=marks.find(e=>e[1]==='release')?.[4]??marks.find(e=>e[1]==='combo')?.[3];
   const rank=flight?.kg?.rank??(featured==null?0:3-Math.floor(featured/3));
   const intro=flight?.kg?.intro??[0,230,285,405][full?3:rank];
   if(call)add('kgHowl',0,hasMark('rage') ? .94:1.07);
   if(hasMark('deficit'))add('kgShort',15,.76);
   if(orders.length||hasMark('rewrite'))add('kgSign',0,{攻:1,追:1.25,強:.86}[orders[0]?.[3]]||1);
   const tempo=Math.min(1.5,Math.max(.84,speed));
   if(rank||full){
     const accent=full?3:rank;
     add(['','kgSingle','kgDouble','kgTriple'][accent],accent===2?45:0,tempo);
     if(full)add('kgCrown',intro+155,1.06);
     else add('kgChain',Math.round(intro*.48),[1,1.16,1.04,.82][rank]);
     const smash=flight?.contacts?.find(x=>x.kind==='smash');
     if(smash)kgEnd=smash.delay;
     else if(accent===3&&flight?.impact&&!flight.contacts)kgEnd=flight.impact;
   }else if(hasMark('echo')||hasMark('victory'))add('kgChain',Math.round(intro*.48),.89);
   const heads=marks.filter(e=>e[1]==='head');
   for(const e of heads){
     if(e[3]==='中')unique('kgGuard',intro+75);
     if(e[3]==='右')unique('kgRend',intro+110,'kgRend',1.1);
   }
   if(hasMark('victory'))add('kgBite',intro+140,.74);
   // Keep the gap before the heavy bite clear, even when showing totals.
   if(flight?.contacts){
     const contacts=flight.contacts.filter(x=>x.event);
     const pulses=new Set();
     for(const {delay,kind,s} of contacts){
       if(pulses.has(delay)||delay===kgEnd||kgEnd&&delay<kgEnd&&kgEnd-delay<115)continue;
       if(pulses.size>=6&&kind!=='overflow'&&delay!==contacts.at(-1).delay)continue;
       pulses.add(delay);
       const claw=kind==='assist'||kind==='instant'||kind==='overflow'||s==='攻';
       add(kind==='smash'?'kgHeavy':claw?'kgRake':'kgBite',Math.max(0,delay-35),
         kind==='overflow'?1.5:kind==='assist'?1.36:kind==='instant'?1.16:s==='強'?.86:1.04+pulses.size%3*.1);
     }
   }
 }
 const duet=key==='kanade'&&flight?.card?.duet?flight.card:null;
 if(duet)duetCues(duet,unique);
 const liveAttack=key==='concert'&&concertKeys(events,flight,speed,add);
 const divine=key==='jeff'&&flight?.card?.jeff;
 if(divine)cues.push(...flight.card.sounds);
 else if(flight?.card?.mega&&flight.card.thunder)add('fingerSnap',flight.card.snapAt);
 const eye=key==='eye'&&flight?.card?.eye;
 const ice=key==='ice'&&flight?.card?.ice===true;
 if(ice)iceCues(flight.card,speed,add);
 if(eye)eyeCues(events,flight,speed,add);
 if(key==='eye'&&flight?.eyeReady)add('eye-'+flight.eyeReady+'-seal',flight.noticeAt||0);
 if(key==='eye'&&flight?.eyePoint)add('eye-point-seal',(flight.noticeAt||0)+146);
 const art=key==='yato'?flight?.card?.form:null;
 const charge=key==='yato'&&flight?.card?.charge;
 if(charge)add(charge==='power'?'block':'create',flight.card.beats[0],charge==='power'?1.13:.88);
 const tachi=art!=null&&art>=-1;
 if(tachi)tachiCues(events,flight,speed,add);
 const has=kind=>events.some(e=>e[2]===kind);
 const violettePower=key==='violette'&&has('activate');
 const vt=key==='violette'&&flight?.card?.violette;
 if(vt){
   const style=typeof module!=='undefined'?require('./violette-style.js'):violetteStyle;
   cues.push(...style.sounds(flight.card,speed));
 }
 const finale=events.find(e=>e[2]==='duetFinal');
 if(finale){
   add(finale[1]?'rhapsody':'requiem');
   return cues;
 }
 const effects=new Set(events.filter(e=>e[2]==='sfx').map(e=>e[1]));
 const accents={answer:32,mark:120,burst:180,soloS:96,soloK:96};
 const shatter=has('ice')||events.some(e=>e[2]==='sfx'&&e[1]==='shatter');
 const hasBindTick=events.some(e=>e[2]==='sfx'&&e[1]==='bindTick');
 const special=has('eclipse')||has('deathPoint');
 const shots=events.filter(e=>e[2]==='lanceFX');
 const intensity=Math.min(5,1+Math.max(0,...shots.map(e=>e[1])));
 const objects=flight?.throws??events.filter(e=>e[2]==='throw').flatMap(e=>[e[1]].flat()).map((id,i)=>({id,time:i*70}));
 for(const {id,time} of objects)add(['rock','rain'].includes(id)?'rock':'crash',time);
 // A doll event owns the next ev[4] results, even when all enemies are hit.
 // One impact per swing. Burials and passive damage are not Elias's needles.
 const indirect=new Set();
 const rite=key==='elias'&&flight?.card?.elias;
 if(rite)for(const cue of flight.card.sounds)add(...cue);
 if(key==='elias'){
   let swing=0,burials=0;
   events.forEach((ev,index)=>{
     if(ev[2]!=='doll'&&ev[2]!=='burial')return;
     if(ev[2]==='burial'){
       add('power',flight?.delays?.get(ev)??burials*180);
       burials++;
     }
     for(let j=1;j<=ev[4];j++)indirect.add(events[index+j]);
     if(ev[2]==='doll'&&ev[3]?.hits?.length){
       const at=flight?.delays?.get(ev);
       const hit=eliasAttacks.mira[(ev[3].stage??1)-1]||eliasAttacks.mira[0];
       add(hit.id,at==null?swing*130:Math.max(0,at-hit.lead*speed));
       swing++;
     }
   });
 }
 const arsenal=key==='steam'&&flight?.arsenal;
 if(arsenal)cues.push(...steamCues(arsenal,speed));
 let steamHit=null;
 const bloodImpacts=new Map();
 let blade='blade',projectile=false,shotIndex=0;
 for(const ev of events){
   const [i,label,kind]=ev,t=flight?.delays?.get(ev);
   if(key==='steam'){
     if(kind==='steamBury')add('power',t??0);
     if(kind==='steamHit')steamHit=ev[3];
     if(kind==='steamCard'||kind==='steamFlash'){steamHit=null;if(kind==='steamCard'&&ev[3].why==='channel')unique('elPulse',t??0)}
   }
   if(vt&&(kind==='hit'&&i>=0||kind==='sfx'&&['violetteChain','violetteSkill','block'].includes(label)))continue;
   if(key==='rime'&&!rime&&kind==='pulse'&&label==='riHeart')unique('riForge',t??0);
   if(rime&&(kind==='hit'&&i>=0||kind==='sfx'&&label==='block'||kind==='activate'&&flight?.card?.kind==='power'))continue;
   if(alcor&&kind==='hit'&&i>=0&&ev[4]!=='lightning')continue;
   if(ice&&(kind==='iceShot'||kind==='ice'||kind==='hit'&&i>=0||kind==='activate'||
     kind==='sfx'&&['block','create','freeze','shatter'].includes(label)))continue;
   if(kind==='swordHeat'){
     unique('note',t??0,'aurora1',1);
     unique('note',(t??0)+85,'aurora2',1.5);
     unique('note',(t??0)+170,'aurora3',2);
   }
   if(!eye&&kind==='deathPoint')unique('deathPoint',t??0);
   if(kind==='activate'&&!rite&&queen?.[1]!=='law'&&!divine)unique('power',0);
   if(kind==='duetRelay')unique('relay',85);
   if(kind==='sfx'){
     if(arsenal?.opening&&label==='block'&&t!=null){unique(label,t,'block:'+t);continue}
     if(rite&&label==='block'&&!indirect.has(ev))continue;
     if(queen?.[1]==='white'&&label==='block')continue;
     // Use the skill cue only if the card produced no block, hand, or other sound.
     if(label==='violetteSkill')continue;
     if(divine&&(label==='block'||label==='create')){
       // The reveal already carries its own contact. Retain only a real
       // counterstrike absorbed by the shield, at the counter's timestamp.
       if(label==='block'&&t!=null&&events.some(e=>e[1]==='冥王の裁き'))unique('kuWard',t);
       continue;
     }
     if(label==='violetteChain'){
       const last=ev[3]-1;
       // Leave the first beat to the shared power sound when a power completes a hand.
       const start=violettePower?240:0;
       for(let j=0;j<last;j++)add('violetteRole',start+j*240,2**(j/Math.max(6,last-1)));
       add('violetteFinal',start+last*240);
       continue;
     }
     if(label==='kuonCuts'){
       const start=t??0;
       for(const [at,id,rate] of counter)add(id,start+at,rate);
       continue;
     }
     if(label==='resonance'){
       const level=ev[3];
       if(level===5)unique('ready',225);
       else unique('note',210,'note',[1,1,2**(4/12),2**(7/12),2**(11/12)][level]);
       continue;
     }
     if(duet){
       if(['kanadeHit','shionHit','burst'].includes(label))continue;
       if(duet.cutMs&&['guardK','guardS','block','soloK','soloS'].includes(label))continue;
       if(label==='mark'){
         if(!effects.has('burst'))unique('mark',duet.quick?42:duet.first+43);
         continue;
       }
     }
     if(liveAttack&&['block','kanadeHit','shionHit'].includes(label))continue;
     if(label==='kanadeHit'||label==='shionHit'){
       const start=flight?.impact||0;
       for(let j=0;j<ev[3];j++)unique(label,start+85*j,label+j,1+.035*j);
       continue;
     }
     if(label==='block'&&eye&&(flight.card.art>=0||flight.card.rare==='petals'))continue;
     if(label==='block'&&['guardK','guardS','together'].some(id=>effects.has(id)))continue;
     if(label==='mark'&&effects.has('burst'))continue;
     if(Object.hasOwn(accents,label)){unique(label,accents[label]);continue}
     if(label==='howl'){
       const rate=speed===2?1.44:1;
       unique(label,Math.round(wolfChangeAt-howlLead*speed/rate),label,rate);
       continue;
     }
     if(label==='freeze'&&shatter)continue;
     unique(label,label==='freeze'?Math.max(t??0,last.get(i)??0):t??0);
   }
   if(kind==='ice')unique('shatter',t??0);
   if(!eye&&kind==='eclipse')add(label==='eclipse'?'eclipse':'finisher',flight?.impact??0);
   if(kind==='strike')blade=label==='居合'?'iai':'blade';
   if(kind==='bloodFX'&&i>=0)bloodImpacts.set(i,label);
   if(kind==='lanceFX'){
     unique('chain',t??label*60,'wave'+label,1+(intensity-1)*.065);
     projectile=true;
   }
   if(kind==='iceShot'){add('shot',t??shotIndex*80);shotIndex++;projectile=true}
   if(kind!=='hit'||violettePower||hasBindTick||i<0||special||objects.length)continue;
   if(blood&&flight.card.attack){
     const at=t??flight.impact;
     const n=counts.get(i)||0;
     counts.set(i,n+1);
     const lastHit=at===flight.impact;
     const heavy=['ram','quake','funeral'].includes(blood);
     const name=heavy||lastHit&&blood==='frenzy'?'bloodBreak':
       blood==='lance'?'bloodPierce':blood==='phoenix'?'bloodFlare':'bloodClaw';
     const lead=name==='bloodBreak'?16:name==='bloodPierce'?18:51;
     const labelTime=Math.max(0,at-lead*speed);
     if(n<6||lastHit)unique(name,labelTime,'blood-'+at,(heavy ? .89:1)+(n%3)*.085);
     continue;
   }
   if(key==='koga'){
     if(flight?.contacts)continue;
     const n=counts.get(i)||0;
     counts.set(i,n+1);
     if(n<3){
       const at=t??(n*90);
       if(at===kgEnd||cues.length>=(kgEnd?7:8))continue;
       unique(n%2?'kgRake':'kgBite',Math.max(0,at-35),'kgContact'+at,[1.05,1.22,.87][n]);
     }
     continue;
   }
   if(key==='steam'){
     if(arsenal?.moves.length)continue;
     const sample=steamHit?eliasAttacks.mira[steamHit.auto?1:2]:eliasAttacks.needle;
     const at=Math.max(0,(t??0)-sample.lead*speed);
     unique(sample.id,at,sample.id+at);steamHit=null;
     continue;
   }
   if(key==='elias'){
     if(indirect.has(ev)||has('activate')||flight?.eliasType&&flight.eliasType!=='攻撃')continue;
     const at=Math.max(0,(t??0)-eliasAttacks.needle.lead*speed,(last.get(i)??-80)+80);
     last.set(i,at);
     unique('eliasNeedle',at,'eliasNeedle'+at);
     continue;
   }
   if(key==='jeff'){
     if(divine)continue;
     const card=flight?.jeffCard;
     if(ev[4]==='lightning'){
       // All targets of a bolt share one sound. Limit overlapping clips on long volleys.
       const at=t??0;
       if(at-(last.get('bolt')??-100)>=100){add('thunder',at);last.set('bolt',at)}
     }else if(flight?.card?.thunder||card?.light&&card.type==='攻撃'){
       const zeus=(card?.id??flight?.card?.id)==='jZeus';
       unique(zeus?(flight?.pillars===12?'zeusMax':'zeus'):'thunder',t??0,'direct');
     }else if(card?.type==='攻撃'||flight?.jeffCommand){
       unique(card?.hades?'finisher':card?.weapon===2||card?.weapon===5?'pierce':'blade',t??0,'direct');
     }
     continue;
   }
   if(projectile){projectile=false;continue}
   if(liveAttack||tachi||eye)continue;
   const n=counts.get(i)||0;
   counts.set(i,n+1);
   const at=t??n*65;
   const bloodImpact=bloodImpacts.get(i);
   bloodImpacts.delete(i);
   const bloodHit=bloodImpact==='rake'?'claw':bloodImpact==='thorns'?'thorns':'crash';
   const id={sumire:'bj-strike',concert:'lcHit',chain:'punch',blood:bloodHit,ice:'pierce',eye:blade,yato:'ya-blade',alcor:blade,rime:blade,violette:'violetteHit'}[key];
   if(!id||key==='ice'&&shatter)continue;
   // Area attacks share an impact. Separate successive hits on the same target.
   const lead=key==='blood'&&id!=='thorns'?60:0;
   const time=Math.max(at-lead,(last.get(i)??-65)+65);
   last.set(i,time);
   // One steel ring per swing, even when a knife hits the whole field.
   if(key==='sumire'&&flight?.sumireAttack)unique('iai',Math.max(0,time-70),'sumire-edge',1.02);
   unique(id,time,id+time,key==='blood'?1+(n%3-1)*.055:1);
 }
 if(!cues.length&&key==='queen'&&flight?.royalPlayed)add('rqWrit',0,1.15);
 if(kgEnd)add('kgHeavy',Math.max(0,kgEnd-35),.93);
 if(!cues.length&&effects.has('violetteSkill'))add('violetteSkill',0,.85);
 return cues;
}

const rimeSounds={
 riEdge:['ri-edge',null,.86],riReturn:['ri-return',null,.83],riRake:['ri-rake',null,.82],riFlick:['ri-flick',null,.8],
 riCoating:['ri-ice-coat',null,.82],riSlam:['ri-ice-stroke',null,.93],riReversal:['ri-shatter',null,.98],
 riSweep:['ri-crescent',null,.86],riGuard:['ri-clash',null,.78],riPierce:['ri-spike',null,.77],
 riBrace:['ri-brace',null,.82],riHurt:['ri-hurt',null,.84],riWard:['ri-ward',null,.73],
 riForge:['ri-freeze',null,.83],riAura:['ri-aura',null,.81],riHilt:['ri-hilt',null,.7],
 riEcho:['ri-echo',null,.96]
};

// Short edits of local impact, metal, air and thunder recordings.
// tools/mix-jeff-sfx.py also packs the file:// copy used by the gallery.
const duelSounds={
 jfSnap:['jf-snap',null,1],jfStatic:['jf-charge',null,.71],
 jfArc:['jf-arc',null,.68],jfFork:['jf-fork',null,.7],jfSpark:['jf-spark',null,.71],
 jfBolt:['jf-bolt',null,.83],zeus:['jf-thunder',null,.82],zeusMax:['jf-maximum',null,.94],
 jfBlast:['jf-after',null,.73],jfRise:['jf-rise',null,.81],jfDraw:['jf-draw',null,.77],
 jfRelic:['jf-relic',null,.7],jfAnvil:['jf-anvil',null,.88],
 jfArrow:['jf-arrow',null,.88],jfSurge:['jf-tide',null,.83],
 jfGate:['jf-gate',null,.79],jfRift:['jf-rift',null,.93],
 kuRuby:['ku-pulse',null,.92],kuRush:['ku-rush',null,.83],kuEdge:['ku-edge',null,.74],
 kuShade:['ku-shade',null,.76],kuBlood:['ku-blood',null,.77],kuVoid:['ku-void',null,.84],
 kuTip:['ku-point',null,.83],kuCut:['ku-cut',null,.82],kuButt:['ku-haft',null,.88],
 kuHeel:['ku-heel',null,.87],kuDrop:['ku-drop',null,.85],kuLand:['ku-land',null,.86],
 kuCross:['ku-cross',null,.84],kuParry:['ku-parry',null,.82],kuWard:['ku-ward',null,.81],
 kuLock:['ku-lock',null,.86],kuEnd:['ku-break',null,.9]
};
// Edited, transient-aligned field and impact sounds. The chain-local bank
// contains the same edits for the offline game.
const reijiSounds=Object.fromEntries(Object.entries({
 cue:.68,drive:.42,impact:.64,ward:.52,raise:.38,swing:.41,kick:.63,'break':.61,
 metal:.59,drop:.65,crush:.54,cast:.50,tip:.49,haul:.52,lock:.68,seal:.62,
 pole:.64,spin:.40,rail:.51,finish:.54,link:.34,axle:.43,ratchet:.39
}).map(([name,gain])=>['rj-'+name,['rj-'+name,null,gain]]));

// Fast mode halves cue spacing while a metal or rubble tail keeps its
// duration. Leave room for the next transient in dense combinations only.
function reijiMix(plan,speed=1){
 if(!plan?.reiji||plan.quick)return 1;
 const n=plan.throws?.length||0,fast=speed>1;
 if(n>5)return fast ? .54 : .74;
 if(n>1)return fast ? .69 : .86;
 if(n&&plan.spears?.length)return fast ? .69 : .9;
 if(fast&&plan.binds?.length>1)return .79;
 return fast&&n ? .91 : 1;
}

const gameAudio=(()=>{
 const path=name=>'assets/sound/'+name+(name.endsWith('.wav')?'':'.mp3')+
   (name==='jf-snap'||name==='jf-gate'?'?v=3':'');
 // [sample, synthesized layer, sample gain]. Replacing a recipe needs no UI changes.
 const casino='bet-1 bet-2 burst chain cheer chips coins deal flip free gleam jackpot lever reel-lock reel-triple roll room shuffle stand stop strike swap swift tap twenty-one'.split(' ').map(k=>'bj-'+k);
 const sounds={
   ...Object.fromEntries(casino.map(id=>[id,[id,null,/cheer|coins|room/.test(id)?.36:.67]])),
   ...yaSounds,...yaGains,...eyeSounds,...iceSounds,...reijiSounds,...steamSounds,
   // Edits of the game's own foley. Keep short notices below the cut-in.
   rqGuilt:['rq-guilt.wav',null,.75],
   rqThrone:['rq-throne.wav',null,.72],rqWrit:['rq-writ.wav',null,.45],
   rqStamp:['rq-stamp.wav',null,.44],rqVerdict:['rq-verdict.wav',null,.53],
   rqWard:['rq-ward.wav',null,.48],rqCoronet:['rq-coronet.wav',null,.65],
   rqBreak:['rq-fracture.wav',null,.32],rqFracture:['rq-fracture.wav',null,.54],
   rqFall:['rq-fall.wav',null,.62],rqHush:['rq-hush.wav',null,.43],
   eliasLaunch:['elias-needle',null,.65],
   elSnip:['elias-needle',null,.32],elGlass:['決定ボタンを押す28',null,.24],elPulse:['ic-tick',null,.29],
   stHeartbeat:[null,'stHeartbeat'],stFalter:[null,'stFalter'],
   // The impact is mixed at 2.33 s into the lift. The fast cut keeps the pitch.
   'eye-ending-point':['eye-ending-point',null,.96],
   'eye-ending-point-fast':['eye-ending-point-fast',null,.96],
   'ya-ending-nine':['ya-ending-nine',null,.96],
   'ya-ending-nine-fast':['ya-ending-nine-fast',null,.96],
   kosukeGravity:['kosuke-gravity',null,.96],
   kosukeGravityFast:['kosuke-gravity-fast',null,.96],
   fingerSnap:[null,'snap'],
   thunder:['雷魔法1',null,.56],
   ...duelSounds,
   awakenRise:[null,'grow'],awakenStrike:[null,'deep'],
   ...duetSounds,
   ...concertSounds,
   lcMark:[null,'echoClick'],lcRise:[null,'stageRise'],lcCrowd:[null,'stadium'],lcGuard:[null,'keyShield'],
   lcBloom:[null,'firework'],
   ...Object.fromEntries([eliasAttacks.needle,...eliasAttacks.mira].map(({id,file,gain})=>[id,[file,null,gain]])),
   ...vtSounds,
   violetteHit:['弓矢が刺さる'],
   violetteSkill:['決定ボタンを押す28'],
   violetteRole:['決定ボタンを押す28'],violetteFinal:['決定ボタンを押す36'],
   // Both clips run from 0 to 7.5 s with a 400 ms fade-out.
   requiem:['Asphalt_Horizon-7_5-fade.wav',null,1],
   rhapsody:['duet-finale7_5-fade.wav',null,.52],
   ...Object.fromEntries(['note','ready','answer','relay','soloK','soloS','together',
     'chooseK','chooseS','chooseGuard','chooseStrike','guardK','guardS','mark','burst']
     .map(id=>[id,['duet-'+id+'.wav']])),
   start:['決定ボタンを押す19',null,.78],confirm:['決定ボタンを押す33',null,.65],
   revival:[null,'revival'],block:[null,'glass'],enemy:['ロボットを殴る1','bass'],punch:['ロボットを殴る1'],
   rock:['ロボットを殴る2','bass'],crash:['打撃3'],
   power:['パワーアップ'],howl:['オオカミの遠吠え'],
   bloodRise:['blood-eclipse.wav',null,.66],bloodGlass:['blood-crystal.wav','crystal',.5],
   bloodBreak:['blood-quake.wav','heavy',.73],bloodRush:['koga-single.wav',null,.49],
   bloodPierce:['弓矢が刺さる',null,.47],bloodFlare:['ガラスが割れる1','heavy',.48],
   bloodClaw:['刀で斬る2',null,.53],
   kgSign:['決定ボタンを押す43',null,.42],kgHowl:['オオカミの遠吠え',null,.67],
   kgSingle:['koga-single.wav',null,.55],kgDouble:['koga-double.wav',null,.58],
   kgTriple:['koga-triple.wav',null,.72],kgCrown:['チェーン・鎖04','crystal',.52],
   kgHeavy:['打撃3','heavy',.69],
   kgGuard:['チェーン・鎖01',null,.39],kgChain:['チェーン・鎖04',null,.48],
   kgRake:['刀で斬る2',null,.54],kgBite:['打撃3',null,.68],
   kgRend:['ナイフで突き刺す2',null,.39],kgShort:['ロボットを殴る1',null,.4],
   bindTick:['チェーン・鎖01'],chain:['チェーン・鎖04'],claw:['刀で斬る2'],thorns:[null,'slash'],pierce:['弓矢が刺さる','crystal'],
   create:[null,'grow'],shot:['氷魔法1'],freeze:['氷魔法で凍結',null,.58],
   shatter:['ガラスが割れる1'],blade:['剣で斬る2'],iai:['剣で斬る3'],
   ...rimeSounds,
   deathPoint:['剣で斬る3','piercing'],finisher:['剣で斬る3','heavy'],eclipse:['剣で斬る3','deep']
 };
 const tracks=new Map(),buffers=new Map(),voices=new Set(),pending=new Set();
 let finaleVoice=null;
 let enabled=false,bgm=40,se=70,current=null,ctx,bus,frame;
 const audible=()=>enabled&&!document.hidden;
 const clamp=(v,d)=>Number.isFinite(v)?Math.max(0,Math.min(100,v)):d;
 function setVolume(track){
   const value=track.level*bgm/100*(finaleVoice ? .18:1);
   if(track.gain)track.gain.gain.value=value;
   else track.audio.volume=value;
 }
 function resume(){
   if(!audible())return;
   if(ctx&&ctx.state!=='running')ctx.resume().catch(()=>{});
   for(const track of tracks.values()){
     if((track.level||track===current)&&track.audio.paused&&bgm)track.audio.play().catch(()=>{});
   }
 }
 // Tap only music, including both tracks during a crossfade. Never reroute playback.
 let analyser,bins;
 function spectrum(){
   if(!audible()||!bgm||!current?.gain||ctx?.state!=='running'||!ctx.createAnalyser)return null;
   if(!analyser){
     analyser=ctx.createAnalyser();
     analyser.fftSize=1024;
     analyser.smoothingTimeConstant=.68;
     analyser.maxDecibels=-24;
     bins=new Uint8Array(analyser.frequencyBinCount);
     for(const track of tracks.values())track.gain?.connect(analyser);
   }
   analyser.getByteFrequencyData(bins);
   return bins;
 }
 function connectTrack(track){
   if(!ctx||track.gain||location.protocol==='file:'||!ctx.createMediaElementSource)return;
   try{
     const gain=ctx.createGain();
     ctx.createMediaElementSource(track.audio).connect(gain).connect(ctx.destination);
     track.audio.volume=1;track.gain=gain;setVolume(track);
     if(analyser)gain.connect(analyser);
   }catch{/* Keep native volume control if routing isn't supported. */}
 }
 const concertoTrack='空を切り裂いて',limitTrack='空を切り裂いて_PianoRock_174';
 function music(name){
   if(name&&!tracks.has(name)){
     const audio=new Audio(path(name));
     audio.preload='none';
     audio.loop=true;
     tracks.set(name,{audio,level:0,rewind:name===concertoTrack||name===limitTrack});
     connectTrack(tracks.get(name));
   }
   const next=tracks.get(name)||null;
   if(next===current)return;
   current=next;
   cancelAnimationFrame(frame);
   const start=performance.now();
   for(const track of tracks.values()){track.from=track.level;setVolume(track)}
   resume();
   function fade(now){
     const p=Math.min(1,Math.max(0,(now-start)/800));
     for(const track of tracks.values()){
       track.level=track.from*(1-p)+(track===current?p:0);
       setVolume(track);
       if(!track.level&&track!==current){
         track.audio.pause();
         if(track.rewind&&track.audio.currentTime)track.audio.currentTime=0;
       }
     }
     if(p<1)frame=requestAnimationFrame(fade);
   }
   frame=requestAnimationFrame(fade);
 }
 let inBattle=false,battleSong=null,inDuel=false;
 // Fetching and decoding an entire cast at once used to compete with the
 // first hand. Share work by actual recording, even across different cues.
 const loading=new Map(),jobs=new Map();
 const recordings=new Map(),bankFiles=new Map();
 const smallDevice=globalThis.navigator?.deviceMemory<=4||globalThis.matchMedia?.('(max-width:700px)').matches;
 const audioBudget=(smallDevice?20:32)*1024*1024;
 let recordingBytes=0;
 const sampleNames=()=>new Set(['start','confirm',...samples].map(id=>sounds[id]?.[0]));
 // Keep the current party and its upcoming cues intact. A playing source
 // holds its own buffer, so evicting an old recording cannot cut off a tail.
 function trimRecordings(){
   if(recordingBytes<=audioBudget)return;
   const keep=sampleNames();
   if(localHowl)keep.add(sounds.howl[0]);
   for(const key of cast)for(const name of bankFiles.get(key)||[])keep.add(name);
   const dropped=new Set();
   for(const [name,bytes] of recordings){
     if(keep.has(name))continue;
     recordingBytes-=bytes;
     recordings.delete(name);buffers.delete(name);dropped.add(name);
     if(recordingBytes<=audioBudget)break;
   }
   // A local bank is a script, not a fetchable clip. Allow it to be
   // reopened on the next selection if part of its decoded data was freed.
   for(const [key,names] of bankFiles){
     if(names.some(name=>dropped.has(name))){localBanks.delete(key);bankFiles.delete(key)}
   }
 }
 function rememberRecording(name,buffer){
   buffers.set(name,buffer);
   const bytes=buffer.length*buffer.numberOfChannels*Float32Array.BYTES_PER_ELEMENT;
   if(!bytes)return;
   recordings.set(name,bytes);
   recordingBytes+=bytes;
   trimRecordings();
 }
 let running=0;
 function pumpSamples(){
   const parallel=['slow-2g','2g','3g'].includes(globalThis.navigator?.connection?.effectiveType)?2:3;
   while(jobs.size&&running<parallel){
     const [name,job]=jobs.entries().next().value;
     jobs.delete(name);
     running++;
     Promise.resolve().then(job.read).then(data=>job.decoder.decodeAudioData(data))
       .then(buffer=>rememberRecording(name,buffer)).catch(()=>{}).finally(()=>{
         loading.delete(name);running--;job.done();pumpSamples();
       });
   }
 }
 function enqueue(name,decoder,read,local=false){
   if(buffers.has(name))return;
   if(loading.has(name))return loading.get(name);
   const ready=new Promise(done=>jobs.set(name,{decoder,read,done,local}));
   loading.set(name,ready);
   pumpSamples();
   return ready;
 }
 function pruneSamples(){
   if(!jobs.size)return;
   const wanted=sampleNames();
   for(const [name,job] of jobs){
     if(job.local||enabled&&se&&wanted.has(name))continue;
     jobs.delete(name);loading.delete(name);job.done();
   }
 }
 const heroSounds={
   sumire:[...casino,'iai'],
   queen:[...Object.keys(sounds).filter(id=>id.startsWith('rq')),'ya-draw','ya-silver','ya-cross','ya-blade','ya-turn','ya-forge','ya-mark-moon','ya-mark-flower','ya-secret-edge','ya-triad','chain','bindTick','iai','crash'],
   chain:[...Object.keys(reijiSounds),'rock','crash','bindTick','chain','punch','pierce','thunder','bloodBreak'],
   blood:['claw','crash','howl',...Object.keys(sounds).filter(id=>id.startsWith('blood'))],
   koga:Object.keys(sounds).filter(id=>id.startsWith('kg')),
   ice:['shot','freeze','shatter','pierce',...Object.keys(iceSounds)],eye:['blade','iai',...Object.keys(eyeSounds),...new Set(Object.values(eyeRareSounds).flat())],yato:[...Object.keys(yaSounds),...Object.keys(yaGains)],
   rime:[...Object.keys(rimeSounds),'blade','iai','pierce'],
   alcor:['blade','iai','note','pierce','bindTick','bloodRush','bloodBreak','kgHeavy','ya-draw','ya-fleck',
     'ya-turn','ya-cross','ya-silver','ya-forge','ya-mark-moon'],
   jeff:Object.keys(duelSounds).filter(id=>!id.startsWith('ku')||
     ['kuLock','kuTip','kuEdge','kuCut','kuWard','kuParry','kuCross','kuRush'].includes(id)),
   steam:[...Object.keys(steamSounds),'elPulse','eliasNeedle','miraImpact2','miraImpact3','miraImpact5'],
   elias:['elSnip','elGlass','elPulse',eliasAttacks.needle.id,...eliasAttacks.mira.map(hit=>hit.id)],
   violette:['violetteHit','violetteRole','violetteFinal',...Object.keys(vtSounds)],
   concert:Object.keys(concertSounds),
   kanade:Object.keys(sounds).filter(id=>id!=='rhapsody'&&sounds[id][0]?.startsWith('duet-'))
 };
 let samples=[],cast=[];
 const localCast=new Set(['queen','violette','sumire','jeff','koga','yato','concert','chain','steam','elias','rime']);
 const bankRevision={jeff:3,chain:3,queen:2,rime:3};
 function localBytes(encoded){
   if(Uint8Array.fromBase64)return Uint8Array.fromBase64(encoded).buffer;
   const raw=atob(encoded),bytes=new Uint8Array(raw.length);
   for(let i=0;i<raw.length;i++)bytes[i]=raw.charCodeAt(i);
   return bytes.buffer;
 }
 // file:// cannot fetch audio for Web Audio. Decode the original MP3 once
 // before combat so the howl uses the same audio clock as a hosted game.
 let localHowl,requestedHowl=false;
 function primeHowl(){
   if(requestedHowl||location.protocol!=='file:'||!window.AudioContext)return;
   if(!ctx&&!window.OfflineAudioContext)return;
   requestedHowl=true;
   const clip=document.createElement('script');
   clip.src='assets/sound/blood-howl.js?v=1';
   clip.onload=async()=>{
     clip.remove();
     try{
       const decoder=ctx||new OfflineAudioContext(1,1,44100);
       const name=sounds.howl[0];
       await enqueue(name,decoder,()=>localBytes(clip.mp3),true);
       localHowl=buffers.get(name);
     }catch{ /* The original media element is still available. */ }
   };
   clip.onerror=()=>clip.remove();
   document.head.append(clip);
 }
 // The first file:// play used to wait for a separate media element per
 // hit. Decode the small local bank once, without fetching from the network.
 // HTTP games continue to use the original individual sample files.
 const localBanks=new Map();
 const primeQueen=()=>primeBank('queen','queenSamples');
 const primeViolette=()=>primeBank('violette','violetteSamples');
 const primeJeff=()=>primeBank('jeff','jeffSamples');
 function primeBank(hero,property){
   if(typeof window==='undefined'||location.protocol!=='file:'||!window.AudioContext||
      !ctx&&!window.OfflineAudioContext||!enabled||!se)return;
   if(localBanks.has(hero))return localBanks.get(hero);
   const bank=new Promise(resolve=>{
     const script=document.createElement('script');
     script.src='assets/sound/'+hero+'-local.js?v='+(bankRevision[hero]||1);
     script.onload=async()=>{
       script.remove();
       try{
         const decoder=ctx||new OfflineAudioContext(1,1,44100);
         const clips=script[property],names=Object.keys(clips);
         bankFiles.set(hero,names);
         const order=new Set([...sampleNames(),...names]);
         script[property]=null;
         await Promise.all([...order].filter(name=>Object.hasOwn(clips,name))
           .map(name=>enqueue(name,decoder,()=>{
             const data=localBytes(clips[name]);
             delete clips[name];
             return data;
           },true)));
       }catch{ /* Individual files still play on older browsers. */ }
       finally{resolve()}
     };
     script.onerror=()=>{script.remove();localBanks.delete(hero);resolve()};
     document.head.append(script);
   });
   localBanks.set(hero,bank);
   return bank;
 }
 function reijiPreview(){
   cast=['chain'];
   samples=heroSounds.chain;
   warmSamples(samples);
   return primeBank('chain','chainSamples');
 }
 function jeffPreview(){
   cast=['jeff'];
   samples=Object.keys(duelSounds);
   warmSamples(samples);
   return primeJeff();
 }
 function violettePreview(){
   cast=['violette'];
   samples=['power',...heroSounds.violette];
   warmSamples(samples);
   return primeViolette();
 }
 function queenPreview(ending=false){
   cast=['queen'];
   samples=[...heroSounds.queen,'enemy',...(ending?['kosukeGravity','kosukeGravityFast']:[])];
   warmSamples(samples);
   return primeQueen();
 }
 function warmSamples(ids){
   if(!ctx||!enabled||!se||location.protocol==='file:'||navigator.connection?.saveData)return;
   for(const id of ids){
     const name=sounds[id]?.[0];
     if(!name)continue;
     enqueue(name,ctx,async()=>{
       const response=await fetch(path(name),{priority:'low'});
       if(response.ok===false)throw Error('Missing game effect');
       return response.arrayBuffer();
     });
   }
 }
 // Synthesized transients are generated once between frames rather than on
 // the exact beat that also paints a new hand or starts a large cut-in.
 const synthQueue=new Set();
 let synthPending=false;
 function warmLayers(){
   if(synthPending||!ctx?.createBuffer||!audible()||!se||!synthQueue.size)return;
   synthPending=true;
   const next=()=>{
     synthPending=false;
     if(!audible()||!se)return;
     const layer=synthQueue.values().next().value;
     if(layer){synthQueue.delete(layer);synth(layer)}
     warmLayers();
   };
   if(window.requestIdleCallback)window.requestIdleCallback(next,{timeout:350});
   else setTimeout(next,12);
 }
 function prepareAudio(){
   if(!enabled||!se)return;
   for(const key of cast){
     if(localCast.has(key))primeBank(key,key+'Samples');
     if(key==='blood')primeHowl();
   }
   warmSamples(samples);
   if(!ctx?.createBuffer)return;
   for(const id of samples){
     const layer=sounds[id]?.[1];
     if(layer&&!buffers.has(layer))synthQueue.add(layer);
   }
   warmLayers();
 }
 function actorSamples(actor){
   const ids=heroSounds[actor.key]||[];
   if(actor.key==='sumire'){
     // First-card and table sounds come before optional slots, the closing
     // scene and the older one-chip wager. A natural is possible on bet one.
     const used=['bj-bet-2','bj-strike','iai','bj-tap','bj-flip','bj-stand','bj-swap','bj-burst',
       'bj-reel-lock','bj-gleam','bj-twenty-one','bj-coins','bj-free','bj-shuffle','bj-chain','bj-cheer',
       'bj-swift','bj-stop','bj-chips'];
     if(actor.lab)return [...used,...ids];
     if(actor.legacySumireReplay)used.push('bj-bet-1');
     if(actor.awake==='sumire0')used.push('bj-roll');
     const deck=[...(actor.hand||[]),...(actor.deck||[])];
     if(actor.bossPower==='JACKPOT'||deck.some(id=>/^JACKPOT\+?$/.test(id)))used.push('bj-lever','bj-reel-triple','bj-jackpot');
     return used;
   }
   if(actor.key==='steam')return ['elPulse','st-lock','st-bolt','miraImpact2','miraImpact3','eliasNeedle',...ids];
   if(actor.key==='queen'&&(actor.queenForge||actor.queenRules==='forge')&&!actor.lab){
     return ['ya-forge','rqFracture','ya-silver','ya-mark-moon','create','fingerSnap','rqStamp','rqThrone',
       'ya-cross','iai','ya-mark-flower','rqWard','rqCoronet','ya-turn','rqHush','chain','rqVerdict',
       'rqWrit','rqFall','ya-blade','bindTick','crash'];
   }
   if(actor.key==='concert'&&typeof cards!=='undefined'){
     const used=new Set(['lcTouch','lcPrelude','lcHit','lcRoll','lcGuard','lcMark','lcCrowd','lcRise']);
     if(actor.lab)return [...new Set([...used,...ids,'lcBloom'])];
     for(const id of [...(actor.hand||[]),...(actor.deck||[])]){
       const c=cards[id];
       if(c?.owner==='concert'&&c.type==='攻撃'){
         used.add(concertPatch({code:c.code,level:c.cueLevel??c.cost}));
         if(c.liveSong)used.add(concertPatch({code:c.code,level:c.soloLevel}));
       }
     }
     if(actor.concert?.live||used.has('lcFinal')||used.has('lcOrbit')||actor.energy>=6){
       used.add('lcFinal');used.add('lcHalo');
     }
     if(actor.concert?.live?actor.concert.chord>=2:actor.energy>=12){used.add('lcPrism');used.add('lcBloom')}
     return [...used];
   }
   if(actor.key==='queen')return ['rqThrone','ya-blade','chain','iai','rqGuilt','fingerSnap',...ids];
   if(actor.key==='eye'||actor.key==='yato'){
     const fast=typeof motion!=='undefined'&&!motion||typeof effectSpeed==='function'&&effectSpeed()>1;
     return ids.filter(id=>!/(?:-open|-call)(?:-fast)?$/.test(id)||id.endsWith('-fast')===fast);
   }
   return ids;
 }
 const sectorMusic={2:'草原をゆく',3:'精霊舞い'};
 const bossMusic={2:'大地を揺るがす咆哮',3:'廻天動地'};
 function scene(g){
   inBattle=g?.phase==='battle';
   inDuel=!!(inBattle&&g.foe?.rematch);
   samples=[];cast=[];
   // A committed selection is safe to prefetch. Hovering on the roster
   // should never start a bank, a battle track or another hero's cues.
   const approach=['alice','aliceCards','map'].includes(g?.phase)&&!globalThis.navigator?.connection?.saveData;
   if(inBattle||approach){
     const actors=[g,...(window.online?.allies||[])];
     const keys=cast=actors.map(actor=>actor.key);
     samples=['enemy','power','block',...actors.flatMap(actorSamples)];
     if(inDuel)samples.push(...Object.keys(duelSounds));
     if(keys.includes('kanade')&&g.turn>1)samples.push('requiem','rhapsody');
     if(g.sector===3&&g.foe?.kind==='boss')samples.push('kosukeGravity','kosukeGravityFast',...(keys.includes('elias')?['eliasLaunch']:[]));
   }else if(g?.phase==='rematch'||g?.phase==='kuon'&&g.key==='jeff'){
     cast=['jeff'];samples=Object.keys(duelSounds);
   }else if(g?.zen?.step==='dance'){
     samples=['note','answer','mark','guardS','ready','together'];
   }else if(g?.phase==='won'){
     cast=[g.key];
     // The finale has its own cue sheet. Don't fetch every other hero's
     // combat pack during the transition to the ending.
     const ending=g.key&&typeof finale!=='undefined'&&finale.audioCues?
       [1,2].flatMap(speed=>finale.audioCues(g.key,speed).map(cue=>cue.id)):heroSounds[g.key]||[];
     samples=[...ending,...(g.key==='queen'?['rqHush','rqWrit']:[]),...(g.key==='elias'?eliasAttacks.mira.map(c=>c.id):[])];
   }
   if((g?.key==='yato'||g?.key==='eye')&&(g.phase==='won'||inBattle&&g.sector===3&&g.foe?.kind==='boss')){
     const finale=g.key==='eye'?'eye-ending-point':'ya-ending-nine';
     samples.push(finale,finale+'-fast');
   }
   if(g?.key==='queen'&&g.phase==='lost'){cast=['queen'];samples=['rqThrone','rqFracture','rqFall','rqHush']}
   if(g?.key==='steam'&&(g.phase==='lost'||g.phase==='won')&&typeof defeatFX!=='undefined'){
     const closing=defeatFX.audioCues('steam',g.phase==='won').map(cue=>cue.id);
     if(g.phase==='won')samples.push(...closing);
     else{cast=['steam'];samples=closing}
   }
   if(inDuel)cast.push('jeff');
   // Both Elias decks share Mira's impact clips. One file bank suffices
   // even when both forms are present in the party.
   if(cast.includes('steam')&&!cast.includes('elias'))cast.push('elias');
   samples=[...new Set(samples)];
   pruneSamples();
   trimRecordings();
   prepareAudio();
   if(!inBattle)battleSong=null;
   if(battleSong)return;
   // A lethal play can reach rewards before the first fade frame with motion off.
   if(g?.phase==='reward'&&current===tracks.get(limitTrack))return;
   music(!g?'n36':['won','lost'].includes(g.phase)?null:
     inBattle&&g.foe?.kind==='boss'?(bossMusic[g.sector]||'n102'):(sectorMusic[g.sector]||'n28'));
 }
 function stopEffects(){
   for(const timer of pending)clearTimeout(timer);
   pending.clear();
   for(const voice of voices)voice.stop();
   voices.clear();
 }
 function update(){
   // Starting muted must not leave the whole battle on cold media elements.
   if(enabled&&se)prepareAudio();
   else pruneSamples();
   if(bus)bus.gain.value=se/100;
   if(!audible()||!se)stopEffects();
   for(const voice of voices)voice.adjust?.();
   for(const track of tracks.values()){
     setVolume(track);
     if(!audible()||!bgm)track.audio.pause();
   }
   if(audible())resume();
   else ctx?.suspend().catch(()=>{});
 }
 function load(on){
   enabled=on;
   // The standalone ending gallery has no journal and uses the default levels.
   if(typeof journal!=='undefined'){
     bgm=clamp(journal.read('bgmVolume',40),40);
     se=clamp(journal.read('seVolume',70),70);
   }
   update();
 }
 function volume(type,v){
   if(type==='bgm')bgm=clamp(v,40);else se=clamp(v,70);
   journal.write(type+'Volume',type==='bgm'?bgm:se);
   update();
 }
 function unlock(){
   if(!enabled)return;
   if(!ctx&&window.AudioContext){
     try{
       ctx=new AudioContext();
       bus=ctx.createGain();bus.gain.value=se/100;
       const limiter=ctx.createDynamicsCompressor();
       limiter.threshold.value=-12;limiter.ratio.value=8;
       bus.connect(limiter).connect(ctx.destination);
       warmSamples(['start','confirm']);
       prepareAudio();
     }catch{ctx=null}
   }
   for(const track of tracks.values())connectTrack(track);
   resume();
 }
 // Render each synthesized transient once.
 function synth(id){
   if(buffers.has(id))return buffers.get(id);
   const sr=ctx.sampleRate,b=ctx.createBuffer(1,Math.ceil(sr*.85),sr),data=b.getChannelData(0);
   function pulse(start,duration,hz,end,level,noise=0){
     let phase=0,last=0;
     const offset=Math.floor(sr*start),size=Math.floor(sr*duration);
     for(let i=0;i<size&&i+offset<data.length;i++){
       const x=i/size,white=Math.random()*2-1;
       phase+=2*Math.PI*(hz+(end-hz)*x)/sr;
       const wave=Math.sin(phase)*(1-noise)+(white-last)*noise;
       data[offset+i]+=wave*level*Math.min(1,i/60)*Math.exp(-5*x);
       last=white;
     }
   }
   if(id==='revival'){
     // Soft upward sweep, then a glass chime with a shimmering decay.
     pulse(0,.42,185,910,.19,.055);
     for(const [j,hz] of [660,990,1320,1980].entries()){
       const start=.07+j*.055;
       pulse(start,.84-start,hz,hz*1.01,.17-j*.023);
       pulse(start+.025,.8-start,hz+4,hz,.065);
     }
   }else if(id==='echoClick'||id==='keyShield'){
     const guard=id==='keyShield';
     pulse(0,.14,guard?1650:1110,guard?266:2450,.105,.26);
     for(let j=1;j<=3;j++)pulse(.047*j,.155,2860/j,3400/j,.07/j,.12);
   }else if(id==='firework'){
     // A short muffled report followed by scattered crackles in the air.
     pulse(0,.29,121,43,.18,.09);
     for(let j=0;j<32;j++){
       const u=(j*13%37)/37;
       pulse(.036+.52*u,.031+.043*(j%3),970+65*j,480,.052*(1-u*.83),.93);
     }
   }else if(id==='stageRise'||id==='stadium'){
     // Non-pitched air rush and crowd wash. No melody or background track.
     const hall=id==='stadium';let low=0,mid=0;
     for(let i=0;i<data.length;i++){
       const t=i/data.length,w=Math.random()*2-1;
       low+=(w-low)*(hall?.16:.035+t*.2);
       mid+=(low-mid)*(hall?.043:.022);
       const env=hall?Math.min(1,t*9)*(1-t)**1.4:Math.sin(Math.PI*t**1.65)**2;
       data[i]=(low-mid)*env*(hall?.52:.42)*(1+.1*Math.sin(61*t));
     }
     if(!hall)pulse(.41,.31,238,1254,.062,.2);
   }
   if(id==='stHeartbeat'||id==='stFalter'){
     // Two short valve strokes over a muted chest thump. The spent boiler
     // can only manage the first stroke.
     const faint=id==='stFalter';
     pulse(0,.32,99,37,faint?.20:.52);
     pulse(.013,.11,672,130,faint?.024:.064,.22);
     if(!faint){
       pulse(.184,.26,126,48,.35);
       pulse(.19,.09,920,173,.046,.14);
     }
   }else if(id==='snap'){
     pulse(0,.022,4050,1600,.38,.83);
     pulse(.004,.074,1060,510,.58,.16);
     pulse(.006,.085,560,350,.26);
   }else if(id==='piercing'){
     pulse(0,.54,132,26,.58);
     pulse(.03,.14,2250,310,.24,.72);
     for(let i=1;i<6;i++)pulse(.04*i,.42,1300+i*294,650+i*90,.095/i);
   }else if(['bass','heavy','deep'].includes(id)){
     pulse(0,.36,122,34,.54);
     if(id==='deep')pulse(.08,.74,72,28,.44);
     if(id==='heavy'||id==='deep')for(let i=1;i<=4;i++)pulse(.09*i,.36,520,170,.2/i,.6);
   }
   if(id==='slash'){
     for(let i=0;i<3;i++)pulse(i*.022,.17,1900-i*320,100,.29,.83);
     pulse(.04,.24,365,65,.28,.4);
   }
   if(['glass','grow','crystal'].includes(id)){
     const base=id==='glass'?1730:2340;
     pulse(0,.13,base,base*2,.19,.76);
     for(let i=0;i<4;i++){
       const f=base*[1,1.26,1.5,2.03][i];
       pulse(i*(id==='grow'?.05:.009),id==='crystal'?.12:.32,f*.97,f,.14);
     }
   }
   buffers.set(id,b);return b;
 }
 function voice(source,gain,rate,finale=false,offset=0,delay=0,beat){
   if(finale)finaleVoice?.stop();
   if(voices.size>=12){
     const first=Array.from(voices).find(v=>v!==finaleVoice);
     first.stop();
   }
   let v;
   function finish(){
     if(!voices.delete(v))return;
     if(v===finaleVoice){
       finaleVoice=null;
       tracks.forEach(setVolume);
     }
   }
   if(typeof source==='string'){
     const audio=new Audio(path(source));
     v={stop:()=>{audio.pause();finish()},adjust:()=>audio.volume=gain*se/100*(beat?.soft ? .69 : 1)};
     v.adjust();
     if(/^(?:vt|ri|ya|ic|rq|duet|jf|ku|rj|st)-/.test(source)||source===sounds.violetteRole[0])audio.preservesPitch=false;
     audio.playbackRate=rate;
     if(offset>0)audio.currentTime=offset;
     audio.onended=audio.onerror=finish;
     const start=()=>audio.play().catch(finish);
     if(delay>0){
       // Start loading immediately if combat begins before preloading finishes.
       audio.preload='auto';
       const timer=setTimeout(()=>{pending.delete(timer);if(voices.has(v))start()},delay*1000);
       pending.add(timer);
     }else start();
   }else{
     const node=ctx.createBufferSource(),amp=ctx.createGain();
     node.buffer=source;node.playbackRate.value=rate;amp.gain.value=gain;
     node.connect(amp).connect(bus);
     v={stop:()=>{node.stop();finish()}};
     node.onended=finish;
     const when=beat?.when??(delay>0?ctx.currentTime+delay:0);
     if(beat?.soft){
       // Leave room for the attack of the supplied snap. The bolt starts
       // on the same sample, then swells back to full level under the tail.
       amp.gain.setValueAtTime(gain*.28,when);
       amp.gain.setValueAtTime(gain*.28,when+.043);
       amp.gain.linearRampToValueAtTime(gain,when+.115);
     }
     node.start(when,offset);
   }
   voices.add(v);
   if(finale){finaleVoice=v;tracks.forEach(setVolume)}
   return v;
 }
 // Render the imminent cues during the discard, away from the impact frame.
 function prepareBoss(ids,bank='zenith/'){
   if(!ctx||!se||!audible())return;
   const queue=[...new Set(ids)].map(id=>bank+id).filter(key=>!buffers.has(key));
   function next(){
     if(!queue.length||!audible()||!se)return;
     const run=()=>{bossBuffer(queue.shift());next()};
     if(window.requestIdleCallback)window.requestIdleCallback(run,{timeout:120});
     else setTimeout(run,0);
   }
   next();
 }
 // Boss attacks. Render one buffer per skill. No network or file://
 // decoding needed. Keep quick volleys dry and give large blasts more space.
 function bossBuffer(key){
   if(buffers.has(key))return buffers.get(key);
   const id=key.slice(key.indexOf('/')+1),rise=id.startsWith('rise');
   const wide=rise||id.startsWith('heavy')||['sunset','night','eclipse','sentence','swords','reactor','sync','erode',
     'void','heart','restart','pillar','creation','matrix','nova','collapse'].includes(id);
   const sr=ctx.sampleRate,b=ctx.createBuffer(wide?2:1,Math.ceil(sr*(rise?.9:1.12)),sr);
   const data=b.getChannelData(0),tau=Math.PI*2;
   let seed=371;
   function layer(start,duration,f0,f1,level,attack=.002,decay=5,noise=0,fm=0){
     const from=Math.round(start*sr),n=Math.min(data.length-from,Math.round(duration*sr));
     const ratio=Math.pow(f1/f0,1/n),ramp=1/(sr*attack),drop=Math.exp(-decay/n);
     let phase=0,f=f0,env=level,low=0,sub=0;
     for(let i=0;i<n;i++){
       f*=ratio;phase+=f*tau/sr;
       let wave=0;
       if(noise){
         seed=(Math.imul(seed,1664525)+1013904223)>>>0;
         low+=(seed/2147483648-1-low)*Math.min(.95,5*f/sr);
         sub+=(low-sub)*Math.min(.7,.9*f/sr);
         wave=(low-sub)*noise*2;
       }
       if(noise<1)wave+=(1-noise)*Math.sin(phase+(fm?fm*Math.sin(phase*1.517):0));
       data[from+i]+=wave*env*Math.min(1,(n-i)/(.012*sr),i*ramp);
       env*=drop;
     }
   }
   function impact(f,weight=1,d=.48,start=0){
     layer(start,.074,1450,64,.34*weight,.0008,6,.64);
     layer(start,d*.49,f*3.6,f,.4*weight,.001,6);
     layer(start+.008,d,f,f*.46,.38*weight,.005);
     layer(start,d*.84,1950,150,.39*weight,.003,6,1);
   }
   function laser(f,d,weight){
     layer(0,d,f,f*.084,.25*weight,.002,4,.06,.72);
     layer(.014,d*.83,f*.79,64,.17*weight,.003,4,.17);
     layer(0,d,6200,550,.24*weight,.006,4,1);
     impact(115,weight*.83,d*1.4);
   }
   function metal(f,d,v,start=0){
     for(const [i,k] of [1,1.48,2.16,3.23,4.32].entries())
       layer(start+.002*i,d/(1+i*.23),f*k*1.025,f*k,v/(1+i*.62),.0015,5,.035);
   }
   function sword(f,d,w){
     layer(0,d*.42,9200,520,.56*w,.007,5,1);
     layer(.008,d*.33,1650,125,.28*w,.003,5,.43);
     metal(f,d,.18*w,.012);
     impact(130,w*.73,d*.62,.012);
   }
   function crack(f,n){
     for(let i=0;i<n;i++){
       layer(i*.019,.095,f*(1+i*.38),70,.31,.001,5,.47,2);
       layer(i*.019,.045,7700,1250,.27,.001,4,1);
     }
     impact(102,.84,.48);
   }
   function glass(f,d,v){
     metal(f,d,v);
     layer(.023,d,f*.5,f*.49,v,.011,4,.02,.21);
     layer(.047,d*.81,7100,860,v,.016,4,1);
   }
   function blast(f){
     impact(f,1.24,.95);
     layer(.025,.95,2750,160,.54,.014,4,1);
     layer(.063,.92,f*2.1,f*.67,.22,.034,4,.14,.58);
   }
   if(key.startsWith('sector/')){
     sectorBossFX.mix(id,{layer,impact,metal,sword,glass,blast});
   }else if(rise){
     // The charge is played at the ratio of its length to the actual windup.
     layer(0,.9,260,3700,.29,.81,.15,1);
     const f={rise50:155,rise51:374,rise52:94,rise53:228}[id];
     layer(.01,.85,f,f*2.7,.11,.75,.17,.03,id==='rise52'?1.8:.22);
     if(id==='rise51')metal(770,.82,.125);
     if(id==='rise53')glass(436,.86,.13);
     if(id==='rise50')layer(.12,.75,84,66,.19,.58,.1);
     if(id==='rise52')for(let i=0;i<6;i++)layer(.14*i,.09,270+i*87,132,.14,.003,4,.09,2);
   }else switch(id){
     case 'lockdown':metal(640,.24,.15);metal(320,.38,.16,.09);layer(0,.32,1320,120,.16,.005,4,.08);break;
     case 'scan':laser(2320,.32,.94);break;
     case 'sweep':laser(1560,.18,.78);break;
     case 'sun':laser(2850,.14,.59);break;
     case 'city':metal(524,.57,.15);layer(0,.46,225,780,.21,.035,4,.22);break;
     case 'dusk':laser(930,.63,1);crack(172,3);break;
     case 'sunset':blast(93);layer(0,.88,448,90,.21,.03,3,.13);break;
     case 'night':blast(79);glass(286,.98,.15);break;
     case 'eclipse':laser(2020,.68,.87);blast(82);break;
     case 'edge':sword(904,.54,1);break;
     case 'flurry':sword(1170,.265,.78);break;
     case 'edict':metal(503,.92,.24);impact(129,.6);break;
     case 'cleave':sword(569,.84,1.05);impact(88,.88,.61,.05);break;
     case 'cross':sword(743,.34,.83);crack(900,2);break;
     case 'sentence':sword(420,.84,1);blast(112);break;
     case 'swords':for(let i=0;i<5;i++)metal(383+i*146,.88,.14,.032*i);blast(78);break;
     case 'gun':impact(161,.84,.22);layer(0,.15,4700,90,.45,.001,6,1);break;
     case 'bolt':impact(157,.79,.29);layer(0,.21,590,89,.18,.002,6,.14,1.4);break;
     case 'reactor':blast(90);crack(270,6);break;
     case 'echo':laser(1310,.38,.88);layer(.084,.32,1220,210,.13,.003,4,.09,1.5);break;
     case 'clone':for(let i=0;i<3;i++)layer(i*.085,.22,285*(i+1),980,.16,.01,5,.03,.7);break;
     case 'salvo':laser(810,.21,.81);break;
     case 'copy':laser(610,.15,.68);break;
     case 'sync':laser(1630,.43,1);metal(327,.74,.16);impact(77,1,.69);break;
     case 'slice':crack(1140,4);sword(1360,.43,.63);break;
     case 'shift':crack(720,3);layer(0,.5,138,1540,.17,.01,4,.12,1.4);break;
     case 'warp':layer(0,.53,434,68,.25,.006,4,.18,2.4);impact(118,.94);break;
     case 'shred':crack(1630,2);break;
     case 'erode':crack(539,7);blast(95);break;
     case 'rift':crack(390,4);metal(640,.34,.11);break;
     case 'void':blast(74);layer(.012,.98,817,33,.24,.012,4,.14,1.4);break;
     case 'core':laser(710,.49,1.08);impact(83,.8,.58);break;
     case 'barrage':impact(120,.87,.23);layer(0,.14,350,68,.24,.001,6,.11,1.2);break;
     case 'engine':metal(245,.65,.14);impact(94,.91);impact(117,.7,.28,.13);break;
     case 'pulse':impact(111,1,.48);impact(89,.81,.36,.174);break;
     case 'heart':blast(86);impact(104,1,.52,.19);crack(355,4);break;
     case 'restart':blast(125);layer(0,.68,85,1160,.18,.009,4,.2,1.1);break;
     case 'chains':for(let i=0;i<5;i++)metal(870+i*119,.29,.15,.041*i);impact(132,.63);break;
     case 'dawn':laser(1880,.42,.82);glass(798,.68,.13);break;
     case 'compute':glass(931,.29,.16);impact(138,.72,.24);break;
     case 'build':glass(612,.82,.21);layer(0,.6,180,556,.17,.02,4);break;
     case 'pillar':glass(490,.89,.22);blast(118);break;
     case 'creation':glass(340,1,.22);blast(89);laser(2420,.75,.56);break;
     case 'prism':glass(1160,.62,.14);laser(1170,.43,.91);break;
     case 'stars':glass(644,.39,.14);laser(2150,.19,.6);break;
     case 'rebuild':glass(384,.78,.22);metal(785,.74,.12,.084);break;
     case 'matrix':glass(711,.76,.17);crack(1055,6);impact(86,1,.73);break;
     case 'decree':metal(296,.89,.23);laser(812,.41,.89);break;
     case 'divide':sword(510,.38,.77);glass(936,.26,.1);break;
     case 'nova':glass(582,.9,.24);laser(2540,.73,.94);blast(87);break;
     case 'collapse':blast(78);impact(95,1.13,.83,.14);metal(234,1,.24);crack(430,9);break;
     case 'turret':laser(1870,.13,.66);break;
     default:return null;
   }
   // Center the transient. Offset only the reflections so the initial strike
   // stays aligned and survives downmixing on a phone speaker.
   if(wide)b.getChannelData(1).set(data);
   for(let ch=0;ch<(wide?2:1);ch++){
     const out=b.getChannelData(ch);
     const delay=Math.round((wide?(ch?.089:.061):.073)*sr);
     const early=Math.round((ch?.027:.041)*sr);
     let echo=0;
     for(let i=0;i<out.length;i++){
       const reflected=i>=delay?out[i-delay]*(wide?.27:.14):0;
       echo+=.47*(reflected+(wide&&i>=early?out[i-early]*.14:0)-echo);
       out[i]=Math.tanh(1.2*out[i]+echo)*.82*Math.min(1,(out.length-i)/(.018*sr));
     }
   }
   buffers.set(key,b);return b;
 }
 function play(id,rate=1,offset=0,level=1){
   if(!audible()||!se)return;
   if(typeof id==='string'&&(id.startsWith('zenith/')||id.startsWith('sector/'))){
     const buffer=ctx&&bossBuffer(id);
     if(!buffer)return play('enemy',rate);
     const v=voice(buffer,.83,rate);
     return ()=>{if(voices.has(v))v.stop()};
   }
   if(!sounds[id])return;
   const finale=id==='requiem'||id==='rhapsody';
   if(finale&&(battleSong||tracks.get(concertoTrack)?.level||tracks.get(limitTrack)?.level))return;
   const [sample,layer,gain=.84]=sounds[id];
   // A local bank may already be decoded offline before the first gesture
   // creates the real-time context. The media element still works then.
   const recording=sample&&voice((ctx&&buffers.get(sample))||sample,gain*level,rate,finale,offset);
   const extra=layer&&ctx&&voice(synth(layer),1,rate);
   return ()=>{
     if(voices.has(recording))recording.stop();
     if(voices.has(extra))extra.stop();
   };
 }
 // Schedule the stage cues on one clock. Preserve the game's volume, mute and
 // visibility controls. Local files fall back to the ordinary audio elements.
 function rhythm(id,ms,level,rate=1,pan=0){
   if(!audible()||!se||!sounds[id])return;
   const data=buffers.get(sounds[id][0]);
   if(!data||!ctx||ctx.state!=='running'){
     let cancel;
     const timer=setTimeout(()=>{pending.delete(timer);cancel=play(id,rate)},Math.max(0,ms));
     pending.add(timer);return ()=>{clearTimeout(timer);pending.delete(timer);cancel?.()};
   }
   const src=ctx.createBufferSource(),amp=ctx.createGain();
   src.buffer=data;src.playbackRate.value=rate;amp.gain.value=.78*level;
   src.connect(amp);
   if(pan&&ctx.createStereoPanner){
     const stereo=ctx.createStereoPanner();stereo.pan.value=pan;amp.connect(stereo);stereo.connect(bus);
   }else amp.connect(bus);
   const v={stop:()=>{src.stop();voices.delete(v)}};
   voices.add(v);src.onended=()=>{voices.delete(v);src.disconnect();amp.disconnect()};
   src.start(ctx.currentTime+Math.max(0,ms)/1000);
   return v.stop;
 }
 function schedule(id,time=0,rate=1,level=1){
   if(!audible()||!se)return;
   if(!time)return play(id,rate,0,level);
   const timer=setTimeout(()=>{pending.delete(timer);play(id,rate,0,level)},time/effectSpeed());
   pending.add(timer);
 }
 // Group contacts on the audio clock, including in the standalone viewer.
 // Only queue a short window ahead so a long volley never evicts itself.
 function duelBeat(cues,ms=0){
   if(!audible()||!se)return;
   const due=performance.now()+ms;
   const snap=cues.some(c=>c.id==='jfSnap');
   function start(){
     if(!audible()||!se)return;
     const delay=Math.max(0,due-performance.now())/1000;
     const when=ctx?ctx.currentTime+delay:0;
     for(const {id,rate=1} of cues){
       const [name,,gain]=duelSounds[id];
       voice((ctx&&buffers.get(name))||name,gain,rate,false,0,delay,{when,soft:snap&&id!=='jfSnap'});
     }
   }
   if(ms<=115)return start();
   const timer=setTimeout(()=>{pending.delete(timer);start()},ms-115);
   pending.add(timer);
 }
 const jeffFallback={fingerSnap:'jfSnap',power:'jfRise',block:'kuWard',create:'jfRelic',
  blade:'kuCut',finisher:'jfRift',pierce:'jfArrow',thunder:'jfBolt'};
 function action(key,events,flight,offset=0){
   if(inBattle){
     const song=key==='concert'&&events.some(e=>e[2]==='concertBeat'&&e[5]==='R19')?limitTrack:
       events.some(e=>e[2]==='concerto')?concertoTrack:null;
     if(song&&song!==battleSong){
       finaleVoice?.stop();
       battleSong=song;
       music(song);
       tracks.get(song).audio.currentTime=0;
     }
   }
   if(!audible()||!se)return;
   // These actions have recorded short edits for accelerated play.
   const speed=key==='violette'||key==='queen'||key==='blood'||key==='koga'||key==='steam'||key==='elias'||key==='yato'||key==='eye'||key==='ice'||key==='concert'||key==='kanade'||key==='alcor'||key==='rime'?effectSpeed():1;
   const beats=new Map();
   const level=key==='chain'?reijiMix(flight?.card,effectSpeed()):1;
   const audioStart=ctx?.currentTime||0,latency=Math.min(.09,(ctx?.outputLatency||0)+(ctx?.baseLatency||0));
   for(const cue of soundCues(key,events,flight,speed,kuonCuts)){
     const {time,rate}=cue;
     // Fast play without visuals can still produce the old shared cue IDs.
     // Map those only for Jeff, leaving other heroes' spell sounds alone.
     const id=(key==='jeff'?jeffFallback[cue.id]:inDuel&&cue.id==='block'?'kuWard':null)||cue.id;
     if(Object.hasOwn(duelSounds,id)){
       if(!beats.has(time))beats.set(time,[]);
       beats.get(time).push({id,rate});
       continue;
     }
     const gainScale=Object.hasOwn(reijiSounds,id)?level:cue.gain??1;
     const howl=key==='blood'&&id==='howl';
     const spec=sounds[id],buffer=spec&&ctx?.state==='running'&&((howl&&localHowl)||buffers.get(spec[0]));
     const layer=spec?.[1]&&buffers.get(spec[1]);
     // Schedule the recording and any synthetic layer on a single audio
     // clock. Keep finale playback on its existing music-ducking path.
     if((buffer||howl||!spec?.[0]&&layer)&&id!=='requiem'&&id!=='rhapsody'){
       const delay=Math.max(0,(time+offset)/effectSpeed()/1000-latency);
       const when=audioStart+delay;
       const start=()=>{
         if(!audible()||!se)return;
         if(buffer||howl)voice(buffer||spec[0],(spec[2]??.84)*gainScale,rate,false,0,delay,{when});
         if(spec[1]&&ctx)voice(layer||synth(spec[1]),1,rate,false,0,0,{when});
       };
       // Long flurries must not evict the first hit from the 12-voice pool.
       if(delay>.25&&(buffer||layer)){
         const timer=setTimeout(()=>{pending.delete(timer);start()},delay*1000-180);
         pending.add(timer);
       }else start();
     }else schedule(id,time+offset,rate,gainScale);
   }
   if(beats.size){
     const elapsed=flight?.jeffStart!=null?performance.now()-flight.jeffStart:0;
     for(const [time,cues] of beats)duelBeat(cues,(time+offset)/effectSpeed()-elapsed);
   }
 }
 if(typeof document!=='undefined'){
   for(const event of ['pointerdown','keydown','click'])document.addEventListener(event,unlock,true);
   document.addEventListener('visibilitychange',update);
 }
 return {spectrum,load,scene,queenPreview,violettePreview,jeffPreview,reijiPreview,duelBeat,play,schedule,rhythm,prepareZenith:prepareBoss,prepareBoss,get latency(){return ctx?Math.min(240,1000*((ctx.outputLatency||0)+(ctx.baseLatency||0))):0},action,volume,unlock,stopEffects,get bgm(){return bgm},get se(){return se}};
})();
if(typeof module!=='undefined')module.exports={soundCues,rimeSounds,steamSounds,eliasAttacks,concertSounds,concertPatch,duetSounds,duelSounds,reijiSounds,reijiMix};

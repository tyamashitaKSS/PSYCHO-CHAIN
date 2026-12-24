'use strict';
const howlStart=400,howlRise=120;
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
// Pure translation of committed combat events. Times use the animation clock.
function soundCues(key,events,flight,speed=1){
 const cues=[],once=new Set(),counts=new Map(),last=new Map();
 const add=(id,time=0,rate=1)=>cues.push({id,time,rate});
 const unique=(id,time,tag=id,rate=1)=>{
   if(!once.has(tag)){once.add(tag);add(id,time,rate)}
 };
 if(flight?.card?.mega&&flight.card.thunder)add('fingerSnap',flight.card.snapAt);
 const has=kind=>events.some(e=>e[2]===kind);
 const violettePower=key==='violette'&&has('activate');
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
 const bloodImpacts=new Map();
 let blade='blade',projectile=false,shotIndex=0;
 for(const ev of events){
   const [i,label,kind]=ev,t=flight?.delays?.get(ev);
   if(kind==='swordHeat'){
     unique('note',0,'aurora1',1);
     unique('note',85,'aurora2',1.5);
     unique('note',170,'aurora3',2);
   }
   if(kind==='deathPoint')unique('deathPoint',t??0);
   if(kind==='activate')unique('power',0);
   if(kind==='duetRelay')unique('relay',85);
   if(kind==='sfx'){
     // Use the skill cue only if the card produced no block, hand, or other sound.
     if(label==='violetteSkill')continue;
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
       add('blade',start,1.18);
       add('claw',start+75,1.08);
       add('iai',start+155,.94);
       continue;
     }
     if(label==='resonance'){
       const level=ev[3];
       if(level===5)unique('ready',225);
       else unique('note',210,'note',[1,1,2**(4/12),2**(7/12),2**(11/12)][level]);
       continue;
     }
     if(label==='kanadeHit'||label==='shionHit'){
       const start=flight?.impact||0;
       for(let j=0;j<ev[3];j++)unique(label,start+85*j,label+j,1+.035*j);
       continue;
     }
     if(label==='block'&&['guardK','guardS','together'].some(id=>effects.has(id)))continue;
     if(label==='mark'&&effects.has('burst'))continue;
     if(Object.hasOwn(accents,label)){unique(label,accents[label]);continue}
     if(label==='howl'){unique(label,howlStart+howlRise);continue}
     if(label==='freeze'&&shatter)continue;
     unique(label,label==='freeze'?Math.max(t??0,last.get(i)??0):t??0);
   }
   if(kind==='ice')unique('shatter',t??0);
   if(kind==='eclipse')add(label==='eclipse'?'eclipse':'finisher',flight?.impact??0);
   if(kind==='strike')blade=label==='居合'?'iai':'blade';
   if(kind==='bloodFX'&&i>=0)bloodImpacts.set(i,label);
   if(kind==='lanceFX'){
     unique('chain',t??label*60,'wave'+label,1+(intensity-1)*.065);
     projectile=true;
   }
   if(kind==='iceShot'){add('shot',t??shotIndex*80);shotIndex++;projectile=true}
   if(kind!=='hit'||violettePower||hasBindTick||i<0||special||objects.length)continue;
   if(key==='elias'){
     if(indirect.has(ev)||has('activate')||flight?.eliasType&&flight.eliasType!=='攻撃')continue;
     const at=Math.max(0,(t??0)-eliasAttacks.needle.lead*speed,(last.get(i)??-80)+80);
     last.set(i,at);
     unique('eliasNeedle',at,'eliasNeedle'+at);
     continue;
   }
   if(key==='jeff'){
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
   const n=counts.get(i)||0;
   counts.set(i,n+1);
   const at=t??n*65;
   const bloodImpact=bloodImpacts.get(i);
   bloodImpacts.delete(i);
   const blood=bloodImpact==='rake'?'claw':bloodImpact==='thorns'?'thorns':'crash';
   const id={chain:'punch',blood,ice:'pierce',eye:blade,alcor:blade,violette:'violetteHit'}[key];
   if(!id||key==='ice'&&shatter)continue;
   // Area attacks share an impact. Separate successive hits on the same target.
   const lead=key==='blood'&&id!=='thorns'?60:0;
   const time=Math.max(at-lead,(last.get(i)??-65)+65);
   last.set(i,time);
   unique(id,time,id+time,key==='blood'?1+(n%3-1)*.055:1);
 }
 if(!cues.length&&effects.has('violetteSkill'))add('violetteSkill',0,.85);
 return cues;
}

const gameAudio=(()=>{
 const path=name=>'assets/sound/'+name+(name.endsWith('.wav')?'':'.mp3');
 // [sample, synthesized layer, sample gain]. Replacing a recipe needs no UI changes.
 const sounds={
   eliasLaunch:['elias-needle',null,.65],
   // The impact is mixed at 2.33 s into the lift. The fast cut keeps the pitch.
   kosukeGravity:['kosuke-gravity',null,.96],
   kosukeGravityFast:['kosuke-gravity-fast',null,.96],
   fingerSnap:[null,'snap'],
   thunder:['雷魔法1',null,.56],zeus:['雷魔法2',null,.72],zeusMax:['雷魔法4',null,.8],
   awakenRise:[null,'grow'],awakenStrike:[null,'deep'],
   kanadeHit:['決定ボタンを押す43',null,.89],shionHit:['ナイフで突き刺す2',null,.48],
   ...Object.fromEntries([eliasAttacks.needle,...eliasAttacks.mira].map(({id,file,gain})=>[id,[file,null,gain]])),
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
   block:[null,'glass'],enemy:['ロボットを殴る1','bass'],punch:['ロボットを殴る1'],
   rock:['ロボットを殴る2','bass'],crash:['打撃3'],
   power:['パワーアップ'],howl:['オオカミの遠吠え'],
   bindTick:['チェーン・鎖01'],chain:['チェーン・鎖04'],claw:['刀で斬る2'],thorns:[null,'slash'],pierce:['弓矢が刺さる','crystal'],
   create:[null,'grow'],shot:['氷魔法1'],freeze:['氷魔法で凍結',null,.58],
   shatter:['ガラスが割れる1'],blade:['剣で斬る2'],iai:['剣で斬る3'],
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
 function music(name){
   if(name&&!tracks.has(name)){
     const audio=new Audio(path(name));
     audio.preload='none';
     audio.loop=true;
     tracks.set(name,{audio,level:0});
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
         if(track===tracks.get(concertoTrack)&&track.audio.currentTime)track.audio.currentTime=0;
       }
     }
     if(p<1)frame=requestAnimationFrame(fade);
   }
   frame=requestAnimationFrame(fade);
 }
 const concertoTrack='空を切り裂いて';
 let inBattle=false,concert=false;
 // The first input used to start every sample (including both duet endings)
 // at the same time as the roster. Keep the existing on-demand playback path.
 const loading=new Set();
 const heroSounds={
   chain:['rock','crash','bindTick','chain'],blood:['claw','crash','howl'],
   ice:['shot','freeze','shatter','pierce'],eye:['blade','iai'],
   alcor:['blade','iai','note'],jeff:['thunder','zeus','zeusMax','pierce','blade','iai'],
   elias:[eliasAttacks.needle.id,...eliasAttacks.mira.map(hit=>hit.id)],
   violette:['violetteHit','violetteRole','violetteFinal'],
   kanade:['kanadeHit','shionHit',...Object.keys(sounds).filter(id=>id!=='rhapsody'&&sounds[id][0]?.startsWith('duet-'))]
 };
 let samples=[];
 function warmSamples(ids){
   if(!ctx||!enabled||!se||location.protocol==='file:'||navigator.connection?.saveData)return;
   for(const id of ids){
     const name=sounds[id][0];
     if(!name||buffers.has(name)||loading.has(name))continue;
     loading.add(name);
     fetch(path(name),{priority:'low'}).then(r=>r.arrayBuffer()).then(b=>ctx.decodeAudioData(b))
       .then(b=>buffers.set(name,b)).catch(()=>{}).finally(()=>loading.delete(name));
   }
 }
 function scene(g){
   inBattle=g?.phase==='battle';
   samples=[];
   if(inBattle){
     const keys=[g.key,...(window.online?.allies||[]).map(ally=>ally.key)];
     samples=['enemy','power',...keys.flatMap(key=>heroSounds[key]||[])];
     if(keys.includes('kanade')&&g.turn>1)samples.push('requiem','rhapsody');
     if(g.sector===3&&g.foe?.kind==='boss')samples.push('kosukeGravity','kosukeGravityFast',...(keys.includes('elias')?['eliasLaunch']:[]));
   }else if(g?.phase==='won'){
     samples=['kosukeGravity','kosukeGravityFast','eliasLaunch',...Object.values(heroSounds).flat()];
   }
   warmSamples(samples);
   if(!inBattle)concert=false;
   if(concert)return;
   music(!g?'n36':['won','lost'].includes(g.phase)?null:
     g.phase==='battle'&&g.foe?.kind==='boss'?'n102':'n28');
 }
 function stopEffects(){
   for(const timer of pending)clearTimeout(timer);
   pending.clear();
   for(const voice of voices)voice.stop();
   voices.clear();
 }
 function update(){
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
       warmSamples(['start','confirm',...samples]);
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
   if(id==='snap'){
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
 function voice(source,gain,rate,finale=false,offset=0){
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
     v={stop:()=>{audio.pause();finish()},adjust:()=>audio.volume=gain*se/100};
     v.adjust();if(source==='duet-note.wav'||source===sounds.violetteRole[0])audio.preservesPitch=false;audio.playbackRate=rate;
     if(offset>0)audio.currentTime=offset;
     audio.onended=audio.onerror=finish;
     audio.play().catch(finish);
   }else{
     const node=ctx.createBufferSource(),amp=ctx.createGain();
     node.buffer=source;node.playbackRate.value=rate;amp.gain.value=gain;
     node.connect(amp).connect(bus);
     v={stop:()=>{node.stop();finish()}};
     node.onended=finish;
     node.start(0,offset);
   }
   voices.add(v);
   if(finale){finaleVoice=v;tracks.forEach(setVolume)}
   return v;
 }
 function play(id,rate=1,offset=0){
   if(!audible()||!se||!sounds[id])return;
   const finale=id==='requiem'||id==='rhapsody';
   if(finale&&(concert||tracks.get(concertoTrack)?.level))return;
   const [sample,layer,gain=.84]=sounds[id];
   const recording=sample&&voice(buffers.get(sample)||sample,gain,rate,finale,offset);
   const extra=layer&&ctx&&voice(synth(layer),1,rate);
   return ()=>{
     if(voices.has(recording))recording.stop();
     if(voices.has(extra))extra.stop();
   };
 }
 function schedule(id,time=0,rate=1){
   if(!audible()||!se)return;
   if(!time)return play(id,rate);
   const timer=setTimeout(()=>{pending.delete(timer);play(id,rate)},time/effectSpeed());
   pending.add(timer);
 }
 function action(key,events,flight,offset=0){
   if(inBattle&&!concert&&events.some(e=>e[2]==='concerto')){
     finaleVoice?.stop();
     concert=true;
     music(concertoTrack);
     tracks.get(concertoTrack).audio.currentTime=0;
   }
   if(!audible()||!se)return;
   // The animation clock accelerates, but the attack samples play at their original rate.
   const speed=key==='elias'?effectSpeed():1;
   for(const {id,time,rate} of soundCues(key,events,flight,speed))schedule(id,time+offset,rate);
 }
 if(typeof document!=='undefined'){
   for(const event of ['pointerdown','keydown','click'])document.addEventListener(event,unlock,true);
   document.addEventListener('visibilitychange',update);
 }
 return {spectrum,load,scene,play,schedule,action,volume,unlock,stopEffects,get bgm(){return bgm},get se(){return se}};
})();
if(typeof module!=='undefined')module.exports={soundCues,eliasAttacks};

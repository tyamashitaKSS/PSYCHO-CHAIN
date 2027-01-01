'use strict';
// Instrument only committed game actions, independently of the animation clock.
const journal=(()=>{
 const slot='pc19.solo',archive='pc19.history';
 const revisedAwakenings=new Set(['concert','sumire','steam']);
 const isPreview=false,storagePrefix='';
 let last=Date.now(),revision=null,stopped=false;
 function warn(message){
   let el=document.getElementById('saveAlert');
   if(!el){el=document.createElement('div');el.id='saveAlert';document.body.append(el)}
   el.textContent=message;
 }
 function read(key,fallback){
   try{return JSON.parse(localStorage.getItem(storagePrefix+(window.online?.prefix||'')+key))??fallback}
   catch{warn('保存データを読み込めません');return fallback}
 }
 function write(key,value){
   try{localStorage.setItem(storagePrefix+(window.online?.prefix||'')+key,JSON.stringify(value));return true}
   catch{warn('保存できません。ブラウザの空き容量と設定を確認してください');return false}
 }
 const current=()=>read(slot,null);
 const history=()=>read(archive,[]);
 function unlockedLevel(){
   const level=read('level',0);
   return Number.isInteger(level)?Math.max(0,Math.min(10,level)):0;
 }
 function lastAscent(){
   const entry=current();
   let level=entry?.lastAscent;
   if(level==null){
     // Older saves only recorded the chosen ascent in the run or its history.
     const previous=entry?.save?.state?.record??history(null)?.[0];
     if(previous?.rules===12)level=previous.difficulty;
   }
   return Number.isInteger(level)?Math.max(0,Math.min(level,unlockedLevel())):0;
 }
 function init(g){
   g.record={stageBalance:g.stageBalance,railEventsVersion:g.railEventsVersion,sectorEventsVersion:g.sectorEventsVersion,firstArea:g.firstArea,broadcastVersion:g.broadcastVersion,mutationVersion:g.mutationVersion,marketFrom:0,thirdCity:true,secondCity:true,firstCity:true,rules:g.ascension?12:g.vials?11:10,bossHPVersion:g.bossHPVersion,formationVersion:g.formationVersion,groupEncounters:g.groupEncounters,singleOpening:g.singleOpening,uniqueRoutes:g.uniqueRoutes,balancedRoutes:g.balancedRoutes,eventShops:g.eventShops,lateRests:g.lateRests,limitEvents:g.limitEvents,longRoutes:g.longRoutes,scaledElites:g.scaledElites,id:crypto.randomUUID(),key:g.key,seed:g.seed,difficulty:g.difficulty,ms:0,actions:[],fights:[],offers:[],uses:[],upgrades:[],draws:[],found:[],seenRelics:[]};
   g.record.bossPowersFrom=0;g.record.wheelFrom=0;g.record.justiceFrom=0;g.record.infinityFrom=0;g.record.nautilusFrom=0;g.record.edenFrom=0;
   g.record.gaiusFrom=0;
   g.record.gaiusPostureFrom=0;
   g.record.firstBossA10From=0;
   g.record.seaBossA10From=0;
   g.record.finalBossA10From=0;
   g.record.justiceBalanceFrom=0;
   g.record.eliteCycleFrom=0;
   if(g.queenRules==='forge'){g.record.queenScarredFrom=0;g.record.queenEvolutionFrom=0;g.record.queenU20From=0;g.record.queenC10From=0;g.record.queenBalanceFrom=0;g.record.queenRewardsFrom=0}
   if(g.key==='steam'){g.record.steamBuilds=true;g.record.steamFlashFrom=0}
   if(g.key==='koga'){g.record.kogaReleaseCardFrom=0;g.record.kogaComboFrom=0}
   g.record.omniscienceFrom=0;
   g.record.reviveVialFrom=0;
   g.record.cardVialFrom=0;
   g.record.supportFrom=0;
   g.record.trioSupport=!!g.trioSupport;
   if(revisedAwakenings.has(g.key))g.record.awakeningFrom=0;
   if(g.key==='sumire'){g.record.sumireBetFrom=0;g.record.sumirePayoutFrom=0;g.record.sumireFreeFrom=0;g.record.sumireStarterFrom=0;g.record.sumireRefillFrom=0;g.record.sumireBuildsFrom=0;g.record.sumireValuesFrom=0;g.record.sumireAreaFrom=0;g.record.sumireChainFrom=0;g.record.sumireSupportFrom=0;g.record.sumireShoeFrom=0}
   if(g.key==='concert'){
     if(g.concertRules)g.record.concertRules=g.concertRules;
     g.record.liveFrom=0;g.record.liveBalanceFrom=0;g.record.chordAllFrom=0;g.record.concertDexFrom=0;
     g.record.limitDuetFrom=0;g.record.concertCardsFrom=0;g.record.concertRaresFrom=0;g.record.concertUncommonsFrom=0;
   }
   if(g.queenRules==='forge'){g.record.queenRules='forge';g.record.queenMajestyFrom=0;g.record.queenFixedCostFrom=0;g.record.queenNoGuardFrom=0;g.record.queenCardsFrom=0;g.record.queenOffenseFrom=0;g.record.queenOrdersFrom=0;g.record.queenPetalsFrom=0;g.record.queenCrownFrom=0;g.record.queenRecallFrom=0}
   else if(g.key==='queen'){
     g.record.mercyFrom=0;
     g.record.queenAwakeningFrom=0;
   }
 }
 function save(g){
   if(!g.record||g.lab||stopped)return;
   const r=g.record,now=Date.now();
   r.ms+=Math.max(0,Math.min(120000,now-last));last=now;
   Object.assign(r,{phase:g.phase,floor:((g.sector||1)-1)*g.floorCount+g.floor,deck:g.deck.slice(),relics:g.relics.slice(),damage:g.stats.damage});
   if(g.key==='yato')r.arts={made:g.stats.generated.slice(),used:g.stats.usedArts.slice()};
   if((current()?.revision??null)!==revision){stopped=true;warn('別タブの進行を検出。保存を停止しました。再読み込みしてください');return}
   const done=['won','lost'].includes(g.phase);
   // A run resumed from the open beta may be above the unlocked level.
   if(g.phase==='won'&&g.difficulty===unlockedLevel()&&g.difficulty<(g.ascension?10:3)){
     const nextLevel=g.difficulty+1;
     if(write('level',nextLevel))g.unlockedAscent=nextLevel;
   }
   if(done&&!write(archive,[r,...history().filter(h=>h.id!==r.id)].slice(0,60)))return;
   if(g.phase==='won'&&g.sector===3)finale.record(g);
   const next=crypto.randomUUID();
   const save=done?null:g.snapshot();
   if(write(slot,{revision:next,lastAscent:g.ascent,save})){
     revision=next;
     window.online?.sync?.();
   }
 }
 function begin(key,seed,difficulty=lastAscent()){
   const level=Math.min(difficulty,unlockedLevel());
   const g=new Solo(key,seed).setAscension(level);
   g.campaign().enableVials();
   init(g);last=Date.now();revision=current()?.revision??null;stopped=false;g.meetAlice();return g;
 }
 function resetJusticeCarry(g){
   if(g.phase==='battle'&&g.foe?.justice)g.enemies[0].justiceCards=g.played;
 }
 function keepNautilusSpectral(g){
   if(g.phase==='battle'&&g.foe?.nautilus&&g.enemies[0].burstTurn===g.turn)g.enemies[0].spectral=true;
 }
 function resume(){
   const entry=current();
   if(!entry?.save)return;
   try{
     const g=Solo.restore(entry.save);
     if(g.compact&&g.record){
       g.record.supportFrom??=g.record.actions.length;
       g.expandedSupport=true;
     }
     if(g.record)g.record.marketFrom??=g.record.actions.length;
     if(g.record&&g.key==='steam')g.record.steamFlashFrom??=g.record.actions.length;
     if(g.record&&g.key==='koga'){
       g.record.kogaReleaseCardFrom??=g.record.actions.length;
       g.record.kogaComboFrom??=g.record.actions.length;
     }
     if(g.record)g.record.reviveVialFrom??=g.record.actions.length;
     if(g.record)g.record.cardVialFrom??=g.record.actions.length;
     if(g.record&&revisedAwakenings.has(g.key))g.record.awakeningFrom??=g.record.actions.length;
     if(g.key==='concert'&&g.record){
       g.record.liveFrom??=g.record.actions.length;
       g.record.liveBalanceFrom??=g.record.actions.length;
       g.record.chordAllFrom??=g.record.actions.length;
       g.record.concertDexFrom??=g.record.actions.length;
       g.record.limitDuetFrom??=g.record.actions.length;
       g.record.concertCardsFrom??=g.record.actions.length;
       g.record.concertRaresFrom??=g.record.actions.length;
       g.record.concertUncommonsFrom??=g.record.actions.length;
     }
     if(g.record)g.record.wheelFrom??=g.record.actions.length;
     if(g.record)g.record.bossPowersFrom??=g.record.actions.length;
     if(g.record)g.record.omniscienceFrom??=g.record.actions.length;
     if(g.record)g.record.infinityFrom??=g.record.actions.length;
     if(g.record)g.record.edenFrom??=g.record.actions.length;
     if(g.record)g.record.gaiusFrom??=g.record.actions.length;
     if(g.record)g.record.gaiusPostureFrom??=g.record.actions.length;
     if(g.record)g.record.firstBossA10From??=g.record.actions.length;
     if(g.record)g.record.seaBossA10From??=g.record.actions.length;
     if(g.record)g.record.finalBossA10From??=g.record.actions.length;
     if(g.record)g.record.justiceBalanceFrom??=g.record.actions.length;
     if(g.record)g.record.eliteCycleFrom??=g.record.actions.length;
     if(g.record&&g.record.nautilusFrom==null){
       g.record.nautilusFrom=g.record.actions.length;
       keepNautilusSpectral(g);
     }
     if(g.record&&g.key==='sumire'){
       g.record.sumireBetFrom??=g.record.actions.length;
       g.record.sumirePayoutFrom??=g.record.actions.length;
       g.record.sumireFreeFrom??=g.record.actions.length;
       g.record.sumireStarterFrom??=g.record.actions.length;
       g.record.sumireRefillFrom??=g.record.actions.length;
       g.record.sumireBuildsFrom??=g.record.actions.length;
       g.record.sumireValuesFrom??=g.record.actions.length;
       g.record.sumireAreaFrom??=g.record.actions.length;
       g.record.sumireChainFrom??=g.record.actions.length;
       g.record.sumireSupportFrom??=g.record.actions.length;
       g.record.sumireShoeFrom??=g.record.actions.length;
     }
     if(g.queenRules==='forge'&&g.record){
       g.record.queenMajestyFrom??=g.record.actions.length;
       g.record.queenFixedCostFrom??=g.record.actions.length;
       g.record.queenNoGuardFrom??=g.record.actions.length;
       g.record.queenCardsFrom??=g.record.actions.length;
       g.record.queenOffenseFrom??=g.record.actions.length;
       g.record.queenOrdersFrom??=g.record.actions.length;
       g.record.queenPetalsFrom??=g.record.actions.length;
       g.record.queenCrownFrom??=g.record.actions.length;
       g.record.queenRecallFrom??=g.record.actions.length;
       g.record.queenScarredFrom??=g.record.actions.length;
       g.record.queenEvolutionFrom??=g.record.actions.length;
       g.record.queenBalanceFrom??=g.record.actions.length;
       g.record.queenRewardsFrom??=g.record.actions.length;
       g.record.queenU20From??=g.record.actions.length;
       g.record.queenC10From??=g.record.actions.length;
     }
     if(g.record&&g.record.justiceFrom==null){
       g.record.justiceFrom=g.record.actions.length;
       // Earlier saves counted cards carried over from previous turns.
       resetJusticeCarry(g);
     }
     if(g.key==='queen'&&g.queenRules!=='forge'&&g.record){
       g.record.mercyFrom??=g.record.actions.length;
       g.record.queenAwakeningFrom??=g.record.actions.length;
     }
     last=Date.now();revision=entry.revision;stopped=false;
     if(g.queenForge?.settled)g.end();
     return g;
   }
   catch(err){warn(err.message)}
 }
 // Use the physical card for collection statistics. The action log keeps its exact battle face.
 const base=id=>cards[id]?.owner==='queen'&&!cards[id].qf?queenKit.idFor(cards[id].code):cards[id]?.base||cards[id]?.raw||id;
 class Solo extends Run{
   cardUsed(c,id,attacked,accelerated){
     if(this.key==='steam')this.record?.uses.push(base(id));
     super.cardUsed(c,id,attacked,accelerated);
   }
   give(id){
     const before=this.hand.length;
     const result=super.give(id);
     if(this.hand.length>before)this.record?.draws.push(base(id));
     return result;
   }
 }
 const operations=['eventChoice','oracleChoice','guideChoice','treatmentChoice','labChoice','steamAction','bjAction','concertAction','lastChord','queenAction','forgeEnd','kogaAction','zenAction','seaAction','nextBoss','rematch','duelContinue','jeffChoice','vAction','vial','itomeChoice','amaneChoice','supplyChoice','awaken','wheelDiscard','redraw','meetAlice','takeGift','visit','selectPerformer','selectFinale','play','end','aim','choose','rest','upgrade','respond','buy','buyRelic','remove','leave'];
 for(const op of operations){
   Solo.prototype[op]=function(...args){
     const r=this.record,[i,,held]=args,phase=this.phase,turn=this.turn;
     let card=op==='steamAction'?i?.id:op==='play'?(held?this.reserve:this.hand)[i]:op==='kogaAction'&&i?.kind==='feast'?i.id:null;
     const before=this.deck.slice(),sector=this.sector,priorFloor=this.floor;
     let target=op==='lastChord'?i:op==='bjAction'||op==='steamAction'?i?.target??this.target:this.target;
     const climbing=op==='respond'&&phase==='event'&&this.zen?.step==='climb';
     const story=op==='respond'&&phase==='event'&&(this.storyEvent||this.sea?.sectorHood&&this.sea||this.zen?.sectorHood&&this.zen);
     const storyTitle=story&&story.title;
     const upgrade=story?.step==='deck'&&this.choices[i]?.op==='apply'&&['merge','bundle','forge'].includes(story.mode)?this.choices[i].card:null;
     const railScene=op==='respond'&&phase==='event'?(this.city?.railWindow?15:this.railEvent?.n):null;
     const railPick=railScene&&this.railEvent?.step==='deck'&&this.choices[i]?.op==='apply'?
       {mode:this.railEvent.mode,index:this.choices[i].data}:null;
     if(op==='play'&&(this.jeff?.auto||this.kogaFeast))return Run.prototype.play.apply(this,args);
     const result=Run.prototype[op].apply(this,args);
     if(!r||result===false)return result;
     if(op==='concertAction'&&result.id){card=result.id;target=result.target}
     const battle=phase==='battle'&&(op!=='concertAction'||card)&&op!=='vAction'&&op!=='aim'&&op!=='selectPerformer'&&op!=='selectFinale';
     const action={op,args,turn:op==='visit'?this.turn:turn,floor:((sector||1)-1)*this.floorCount+(sector===this.sector?this.floor:priorFloor),card,target,details:battle?this.breakdown:[],hp:this.hp};
     if(storyTitle)action.storyTitle=storyTitle;
     if(upgrade)r.upgrades.push(base(upgrade));
     if(railScene)action.railScene=railScene;
     if(r.rules===4)r.sharedFrom??=r.actions.length;
     if(op==='rematch'&&i)r.kuonHP=this.foe.hp;
     if(phase==='battle'&&this.phase==='duelWon')r.duelReward=true;
     r.actions.push(action);
     if(card&&this.key!=='steam')r.uses.push(base(card));
     if(op==='amaneChoice'&&i==='polish')r.upgrades.push(...args[1].map(slot=>base(before[slot])));
     if(op==='duelContinue'&&Array.isArray(i))r.upgrades.push(...i.map(slot=>base(before[slot])));
     if(op==='amaneChoice'&&i==='light')this.lightOffers.forEach((row,j)=>r.offers.push({ids:row.map(base),choice:base(args[1][j])}));
     if(op==='upgrade')r.upgrades.push(base(before[i]));
     if(railPick&&railPick.mode!=='remove'){
       const id=this.deck[railPick.index];
       if(['skill','attack'].includes(railPick.mode))r.found.push(base(id));
       if(cards[id]?.base)r.upgrades.push(base(id));
     }
     if(op==='choose'&&sector===1&&this.sector===2&&r.rules===9)r.rules=10;
     if(phase!==this.phase){
       if(this.phase==='kuze')r.seenRelics.push(...this.supplies.map(k=>'kuze_'+k));
       if(this.phase==='subaru')r.seenRelics.push(...this.oracleOffers.map(k=>'subaru_'+k));
       if(this.phase==='berkano')r.seenRelics.push(...this.treatmentOffers.map(k=>'berkano_'+k));
       if(this.phase==='amane')r.seenRelics.push(...this.lessons.map(k=>'amane_'+k));
       if(this.phase==='itome')r.seenRelics.push(...this.itomeOffers.map(k=>'itome_'+k));
       if(this.phase==='kuon')r.seenRelics.push(...[0,1,2].map(i=>'kuon_'+(this.queenRules==='forge'?'queenForge':this.key)+i));
     }
     if(op==='meetAlice'&&this.giftRelic)r.seenRelics.push(this.giftRelic);
     if(op==='takeGift'&&i==='upgrade')r.upgrades.push(...before.filter((id,j)=>id!==this.deck[j]));
     if(op==='choose')r.offers.push({ids:this.offers.map(base),choice:i?base(i):null});
     for(const added of this.deck.slice(before.length)){
       r.found.push(base(added));
       if(['choose','respond','buy'].includes(op)&&cards[added].base)r.upgrades.push(base(added));
     }
     if(op==='visit'&&this.node?.treasure)r.seenRelics.push(this.node.treasure);
     if((op==='visit'||this.railEvent||this.storyEvent)&&this.phase==='event'){
       for(const c of this.choices)if(c.relic&&!r.seenRelics.includes(c.relic))r.seenRelics.push(c.relic);
     }
     if(op==='visit'&&this.phase==='shop')r.seenRelics.push(...this.relicStock);
     if(!climbing&&(op==='visit'||op==='nextBoss'||op==='respond'&&phase==='event')&&this.phase==='battle')r.fights.push({stage:this.stage,...(this.formationInfo?{lineup:this.lineup}:{}),floor:action.floor});
     if(this.phase==='battle'||battle||climbing){
       const f=r.fights.at(-1);
       // Event battles skip the normal reward phase, even on victory.
       const outcome=battle&&(this.foe?.railEvent||this.foe?.storyFight)&&['map','event'].includes(this.phase)?
         (this.enemies[0].escaped?'escaped':'reward'):this.phase;
       if(f)Object.assign(f,{turns:this.turn,received:this.received,self:this.selfLoss,result:outcome});
     }
     if(battle&&this.phase==='reward'&&this.drop)r.seenRelics.push(this.drop);
     if(this.lab&&(op==='visit'||op==='rematch')&&this.phase==='battle')lab.checkpoint(this);
     save(this);
     return result;
   }
 }
 function rows(list){
   const rows=[];
   const rate=(n,d)=>d?(100*n/d).toFixed(1)+'%':'—';
   const count=(a,k)=>a.filter(x=>x===k).length;
   const groupsByHero=Object.getOwnPropertyNames(heroes).map(key=>[key,heroes[key]]);
   if(list.some(r=>r.key==='queen'&&!r.queenRules))groupsByHero.push(['queen',queenKit.hero]);
   for(const [key,h] of groupsByHero){
     const legacy=key==='queen'&&h!==heroes.queen;
     const runs=list.filter(r=>r.key===key&&(key!=='queen'||(r.queenRules!=='forge')===legacy)),wins=runs.filter(r=>r.phase==='won').length;
     if(!runs.length)continue;
     rows.push(['勝率',h.name+(legacy?'（旧版）':''),wins,runs.length,rate(wins,runs.length)]);
     const offers=runs.flatMap(r=>r.offers),draws=runs.flatMap(r=>r.draws),uses=runs.flatMap(r=>r.uses);
     if(key==='yato')for(const [i,id] of yatoKit.ids.entries()){
       const made=runs.reduce((n,r)=>n+(r.arts?.made[i]||0),0),used=runs.reduce((n,r)=>n+(r.arts?.used[i]||0),0);
       rows.push(['奥義使用／生成',cards[id].name,used,made,rate(used,made)]);
     }
     for(const id of Object.values(h.tiers).flat()){
       const name=cards[id].name;
       const offered=offers.filter(o=>o.ids.includes(id)).length,used=count(uses,id),drawn=count(draws,id);
       const copies=runs.reduce((sum,r)=>sum+count(h.initial,id)+count(r.found,id),0);
       const metrics=[[cards[id].rarity==='rare'?'レア取得':'報酬取得',offers.filter(o=>o.choice===id).length,offered],['使用／ドロー',used,drawn],['強化',runs.reduce((n,r)=>n+count(r.upgrades,id),0),copies]];
       for(const [type,n,d] of metrics)if(d)rows.push([type,name,n,d,rate(n,d)]);
     }
   }
   const groups=new Map();
   for(const f of list.flatMap(r=>r.fights)){
     const id=f.lineup||f.stage;
     if(!groups.has(id))groups.set(id,[]);
     groups.get(id).push(f);
   }
   for(const [id,fights] of groups){
     const n=fights.length;
     const spec=typeof id==='string'&&/^\d-\d\d$/.test(id)?{name:id+' '+formationRules.sets[id].title}:encounters[id];
     if(!spec)continue;
     const deaths=fights.filter(f=>f.result==='lost').length;
     rows.push(['死亡率',spec.name,deaths,n,rate(deaths,n)]);
     for(const [label,key] of [['平均ターン','turns'],['平均被ダメージ','received']]){
       const sum=fights.reduce((a,f)=>a+f[key],0);
       rows.push([label,spec.name,sum,n,(sum/n).toFixed(1)]);
     }
   }
   for(const [id,item] of Object.entries(relics)){
     const owned=list.filter(r=>r.relics.includes(id)),n=owned.length,seen=list.filter(r=>r.seenRelics.includes(id)).length;
     const wins=owned.filter(r=>r.phase==='won').length;
     if(seen)rows.push(['物品取得',item.name,n,seen,rate(n,seen)]);
     if(n)rows.push(['所持時勝率',item.name,wins,n,rate(wins,n)]);
   }
   return rows;
 }
 function line(a){
   const q=a.op==='labChoice'&&mutationKit.trialAt(a.turn);
   const verbs={oracleChoice:a.op==='oracleChoice'?relics['subaru_'+a.args[0]].name:'',
     eventChoice:Number(a.args[0])<0?'異常物品 ・ 見送り':'異常物品 ・ '+(Number(a.args[0])+1)+'枚目',
     guideChoice:'導きの声 ・ 山札の上から'+(Number(a.args[0])+1)+'枚目',
     treatmentChoice:a.op==='treatmentChoice'?(a.args[0]==='decline'?'施術を断る':relics['berkano_'+a.args[0]].name):'',
     labChoice:q?'治験 ・ '+(a.args[0]===q.id?q.label:'毎ターン終了時に'+q.pain+'点'):'治験',rematch:a.args[0]?'久遠と再戦':'再戦を見送る',duelContinue:a.args[0]?.length?'再戦報酬・カード'+a.args[0].length+'枚強化':'再戦報酬',
     bjAction:({bet:'BET '+a.args[0]?.bet,hit:'ヒット',cash:'連打',stand:'スタンド',burst:'バースト',select:'交換候補を選択',cancel:'交換を取消',confirm:'すり替え確定',second:'勝者の余裕',redraw:'引き直し',allIn:'オールイン',choose:'技の選択'})[a.args[0]?.type],forgeEnd:'ターン終了時の選択を確定',concertAction:a.args[0]?.kind==='queue'?'演奏を予約':'予約終了',lastChord:'ラストコード',queenAction:({white:'白の巨剣・赦し',black:'黒の巨剣・断罪',revoke:'恩赦撤回',pick:'裁判の選択'})[a.args[0]?.kind],kogaAction:({smash:'強撃を解放',release:'解き放て',memory:'王の号令',direct:'王の采配',feast:'狩りの宴'})[a.args[0]?.kind]+(a.args[0]?.command?'・'+a.args[0].command+'撃':''),zenAction:'天頂管理区画',seaAction:'第2面・イベント',vAction:'怪盗の札を選択',nextBoss:'最終決戦・第2戦',vial:({use:'使用',cash:'換金',drop:'破棄',buy:'購入',trade:'調合',claim:'薬瓶獲得',accept:'薬瓶獲得',pass:'見送り',gold:'ゴールド獲得',relic:'異常物品獲得',next:'報酬終了'}[a.args?.[0]?.op]||'薬瓶')+(a.op==='vial'?(pharmacy.book[a.args[0].id]?.name||''):''),itomeChoice:'身体機能の修繕・拡張',amaneChoice:'天音の手ほどき',supplyChoice:'久世の支給品',awaken:'異能覚醒',redraw:'予備兵装',selectFinale:'合体技を選択　'+(a.args?.[1]?'攻撃型':'防御型'),selectPerformer:'使用者を選択　'+(duetKit.roles[a.args?.[1]]||''),meetAlice:'アリスとの出会い',takeGift:'アリスの贈り物',visit:'移動',end:'ターン終了',wheelDiscard:'運命の輪・廃棄',aim:'照準',choose:'報酬',rest:'休憩',upgrade:'強化',buy:'購入',buyRelic:'物品購入',remove:'削除',respond:a.storyTitle?a.storyTitle+'　選択 '+(Number(a.args[0])+1):a.railScene?('暴走鉄道・'+(railEventKit.scenes[a.railScene-1]?.[0]||'イベント')+'　選択 '+(Number(a.args[0])+1)):'イベント',leave:'退出',treat:'治療'};
   const extra=a.op==='forgeEnd'?a.args[0].map((n,i)=>n?'　敵'+(i+1)+'に'+n+'個':'').join('')+(a.args[1]?.length?'　保留'+a.args[1].length+'枚':''):'';
   return '地点 '+a.floor+'　T'+(a.turn||1)+'　'+(a.op==='steamAction'?(a.args[0].op==='channel'?'蘇生・':'フラッシュバック・'):a.op==='concertAction'&&a.card?'予約演奏・':'')+(a.op==='play'&&a.args[1]?.kind==='cross'?'交差斬り':(cards[a.card]?.flip?yatoKit.faces[cards[a.card].raw||a.card][a.args[1]?.side||0].name:cards[a.card]?.name)||verbs[a.op]||a.op)+extra+(cards[a.card]?.liveSong&&a.args[1]==='full'?'　本奏':a.args[1]==='prelude'?'　前奏':'')+(cards[a.card]?.owner==='kanade'&&!cards[a.card].bossPower?'　'+(a.card==='knFinal'?(a.args[1]?.actor?'攻撃型':'防御型'):duetKit.roles[a.args[1]?.actor??cards[a.card].actor])+(a.args[1]?.slot!=null?'　選択 '+(a.args[1].slot+1):''):'')+'　HP '+a.hp+
     (a.details||[]).map(d=>'　'+d.target+' '+d.attack+' − ブロック '+d.shield+(d.overkill?' − 超過 '+d.overkill:'')+' ＝ '+d.damage+(d.pierce?'（貫通）':'')).join(' / ');
 }
 function show(){
   const list=history(),r=game?.record||current()?.save?.state.record;
   const actions=r?.actions||[];
   modal('戦闘記録'+'　／　'+(r?'SEED '+r.seed:'全キャラクター'),
    '<div class="records"><nav>'+btn('export:json','JSON 保存')+btn('export:csv','CSV 保存')+btn('collection','収集記録')+btn('personal','自己記録')+'</nav>'+
    (r?'<h4>現在のラン　'+heroes[r.key].name+'</h4>'+actions.slice(-80).reverse().map(a=>'<p>'+line(a)+'</p>').join(''):'')+
    '<h4>完了ラン　'+list.length+' 件'+'（直近60件・検証を除く）'+'</h4>'+
    list.map((h,index)=>'<details><summary>'+heroes[h.key].name+(h.rules===12?'　A':'　旧難度 ')+(h.difficulty||0)+'　'+(h.phase==='won'?'突破':'敗北')+'　地点 '+h.floor+'　'+Math.round(h.ms/60000)+'分　SEED '+h.seed+'</summary>'+btn('replay:'+index,'操作を再生')+btn('share:'+index,'デッキ保存')+'<br>'+h.deck.map(k=>cards[k]?.name).join(' ／ ')+'<br>'+h.actions.map(line).join('<br>')+'</details>').join('')+
    '<table><tr><th>指標</th><th>対象</th><th>件数・合計</th><th>母数</th><th>結果</th></tr>'+rows(list).map(row=>'<tr>'+row.map(v=>'<td>'+v+'</td>').join('')+'</tr>').join('')+'</table></div>');
 }
 function personal(){
   const completed=history().filter(r=>r.phase==='won').sort((a,b)=>b.difficulty-a.difficulty||a.ms-b.ms);
   modal('自己記録　／　難度順・同難度はタイム順','<article>'+(completed.slice(0,10).map((r,i)=>'<p>'+(i+1)+'　'+heroes[r.key].name+(r.rules===12?'　A':'　旧難度 ')+r.difficulty+'　'+Math.floor(r.ms/60000)+'分 '+Math.floor(r.ms/1000%60)+'秒　最大一撃 '+r.actions.reduce((max,a)=>Math.max(max,...a.details.filter(d=>d.target!==heroes[r.key].name).map(d=>d.damage)),0)+'</p>').join('')||'クリアするとここに記録されます。')+'</article>'+btn('records','戻る'));
 }
 function collection(){
   const runs=history();
   const owned=new Set(runs.flatMap(r=>[...(r.key==='queen'&&!r.queenRules?queenKit.hero:heroes[r.key]).initial,...r.found]));
   const items=new Set(runs.flatMap(r=>r.relics).filter(id=>Object.prototype.propertyIsEnumerable.call(relics,id)));
   const beaten=new Set(runs.flatMap(r=>r.fights.filter(f=>['reward','betweenBosses','won'].includes(f.result)).map(f=>f.stage)));
   const railwayWins=[...beaten].filter(k=>encounters[k]?.rail);
   const studioWins=[...beaten].filter(k=>encounters[k]?.broadcast);
   const labWins=[...beaten].filter(k=>encounters[k]?.mutation);
   const standardWins=[...beaten].filter(k=>!encounters[k]?.rail&&!encounters[k]?.broadcast&&!encounters[k]?.mutation);
   const names=Object.entries(libraries).map(([id,h])=>'<h4>'+h.name+'　'+Object.values(h.tiers).flat().filter(k=>owned.has(k)).length+' / '+Object.values(h.tiers).flat().length+'</h4>'+
     Object.values(h.tiers).flat().filter(k=>owned.has(k)).map(k=>cards[k].name).join(' ／ ')).join('');
   const titles=[runs.length&&'初出撃',runs.some(r=>r.phase==='won')&&'都市突破者',standardWins.length===encounters.length&&'異能狩り',['chain','blood','ice','eye'].every(k=>runs.some(r=>r.phase==='won'&&(r.key==='yato'?'eye':r.key==='koga'?'blood':r.key)===k))&&'四重奏'].filter(Boolean);
   modal('収集記録　／　完了ランから集計','<article>称号　'+(titles.join(' ・ ')||'未取得')+names+
     '<h4>異常物品　'+items.size+' / '+Object.keys(relics).length+'</h4>'+Array.from(items,k=>relics[k].name).join(' ／ ')+
     '<h4>撃破　'+standardWins.length+' / '+encounters.length+'</h4>'+standardWins.map(k=>encounters[k].name).join(' ／ ')+
     '<h4>暴走鉄道　'+railwayWins.length+' / '+Object.values(encounters).filter(s=>s.rail).length+'</h4>'+railwayWins.map(k=>encounters[k].name).join(' ／ ')+
     '<h4>残響放送局　'+studioWins.length+' / '+broadcastKit.ids.length+'</h4>'+studioWins.map(k=>encounters[k].name).join(' ／ ')+
     '<h4>変異実験棟　'+labWins.length+' / '+mutationKit.ids.length+'</h4>'+labWins.map(k=>encounters[k].name).join(' ／ ')+'</article>'+btn('records','戻る'));
 }
 function replay(index){
   const r=history()[index];if(!r)return;
   if(!Number.isInteger(r.rules)||r.rules<4||r.rules>12||r.key==='steam'&&!r.steamBuilds)return modal('旧ルールの戦績','<article>戦闘ルールの変更前のため、記録時の行動履歴を表示します。<br>'+r.actions.map(line).join('<br>')+'</article>'+btn('records','戻る'));
   const g=new Run(r.key,r.seed,r.rules===4,(r.key==='concert'?r.concertRules:r.queenRules)??'legacy'),frames=[];
   const forgeAttacksFrom=r.queenReleaseFrom??r.queenFixedCostFrom??Infinity;
   const petalsFrom=r.queenPetalsFrom??Infinity;
   const limitDuetFrom=r.limitDuetFrom??Infinity;
   const concertCardsFrom=r.concertCardsFrom??Infinity;
   const concertRaresFrom=r.concertRaresFrom??Infinity;
   const concertUncommonsFrom=r.concertUncommonsFrom??Infinity;
   function concertHeroAt(step){
     if(r.concertRules==='live')return heroes.concert;
     if(step<limitDuetFrom)return concertKit.priorHero;
     if(step<concertCardsFrom)return concertKit.duetHero;
     if(step<concertRaresFrom)return concertKit.preTrimHero;
     if(step<concertUncommonsFrom)return concertKit.preUncommonHero;
     return concertKit.classicHero;
   }
   if(g.key==='concert')g.hero=concertHeroAt(0);
   if(g.queenRules==='forge'&&petalsFrom>0){
     g.hero=queenForgeKit.priorHero;
     g.deck=forgeAttacksFrom>0?queenForgeKit.oldInitial():g.hero.initial.slice();
   }
   if(r.rules===12)g.setAscension(r.difficulty);
   else g.difficulty=r.difficulty||0;
   g.stageBalance=r.stageBalance??0;
   g.railEventsVersion=r.railEventsVersion??0;
   g.sectorEventsVersion=r.sectorEventsVersion??0;
   g.firstArea=r.firstArea||'city';
   g.broadcastVersion=r.broadcastVersion||0;
   g.mutationVersion=r.mutationVersion||0;
   if(!r.firstCity)g.oldCity=true;
   if(!r.secondCity)g.oldSea=true;
   if(!r.thirdCity)g.oldZen=true;
   if(r.rules>=6)g.campaign(r.rules>=7,r.rules>=8,r.rules>=9,!!r.uniqueRoutes,!!r.balancedRoutes,!!r.eventShops,!!r.lateRests,!!r.limitEvents,!!r.longRoutes,!!r.scaledElites);
   if(r.rules>=11)g.enableVials();
   g.formationVersion=r.formationVersion||0;
   g.bossHPVersion=r.bossHPVersion||0;
   if(g.key==='jeff'){
     g.replayKuonHP=r.kuonHP??2000;
     g.legacyDuelReplay=!r.duelReward;
   }
   g.trioSupport=!!r.trioSupport;
   g.groupEncounters=!!r.groupEncounters;g.singleOpening=!!r.singleOpening;g.legacyKuon=!g.trioSupport&&!r.actions.some(a=>a.op==='itomeChoice');g.legacyKuze=r.rules<10&&!r.actions.some(a=>a.op==='amaneChoice');
   for(const a of r.actions){
     g.expandedSupport=frames.length>=(r.supportFrom??Infinity);
     if(revisedAwakenings.has(g.key))g.legacyAwakeningReplay=frames.length<(r.awakeningFrom??Infinity);
     if(g.key==='steam')g.legacySteamFlashReplay=frames.length<(r.steamFlashFrom??Infinity);
     if(g.key==='koga'){
       g.legacyKogaReleaseReplay=frames.length<(r.kogaReleaseCardFrom??Infinity);
       g.legacyKogaComboReplay=frames.length<(r.kogaComboFrom??Infinity);
       if(g.koga&&frames.length===r.kogaReleaseCardFrom)kogaKit.migrate(g);
     }
     if(g.key==='concert'){
       g.legacyConcert=frames.length<(r.liveFrom??Infinity);
       g.oldConcertBalance=frames.length<(r.liveBalanceFrom??Infinity);
       g.singleChordReplay=frames.length<(r.chordAllFrom??Infinity);
       g.legacyConcertDexReplay=frames.length<(r.concertDexFrom??Infinity);
       g.legacyConcertCardsReplay=frames.length<concertCardsFrom;
       g.legacyConcertRaresReplay=frames.length<concertRaresFrom;
       g.legacyConcertUncommonsReplay=frames.length<concertUncommonsFrom;
       g.hero=concertHeroAt(frames.length);
     }
     g.oldMarket=frames.length<(r.marketFrom??Infinity);
     g.legacyReviveVialReplay=frames.length<(r.reviveVialFrom??Infinity);
     g.legacyCardVialReplay=frames.length<(r.cardVialFrom??Infinity);
     g.legacyWheelReplay=frames.length<(r.wheelFrom??Infinity);
     // Before SCARRED, the forge Queen skipped the roll entirely, including its RNG draw.
     const powersFrom=g.queenRules==='forge'?r.queenScarredFrom:r.bossPowersFrom;
     g.legacyBossReplay=frames.length<(powersFrom??Infinity);
     g.legacyOmniscienceReplay=frames.length<(r.omniscienceFrom??Infinity);
     g.legacyJusticeReplay=frames.length<(r.justiceFrom??Infinity);
     g.legacyInfinityReplay=frames.length<(r.infinityFrom??Infinity);
     g.legacyEdenReplay=frames.length<(r.edenFrom??Infinity);
     g.legacyGaiusReplay=frames.length<(r.gaiusFrom??Infinity);
     g.legacyGaiusPostureReplay=frames.length<(r.gaiusPostureFrom??Infinity);
     g.legacyFirstBossA10Replay=frames.length<(r.firstBossA10From??Infinity);
     g.legacySeaBossA10Replay=frames.length<(r.seaBossA10From??Infinity);
     g.legacyFinalBossA10Replay=frames.length<(r.finalBossA10From??Infinity);
     g.legacyJusticeBalanceReplay=frames.length<(r.justiceBalanceFrom??Infinity);
     g.legacyEliteReplay=frames.length<(r.eliteCycleFrom??Infinity);
     g.legacyNautilusReplay=frames.length<(r.nautilusFrom??Infinity);
     if(frames.length===r.nautilusFrom)keepNautilusSpectral(g);
     if(g.key==='sumire'){
       g.legacySumireReplay=frames.length<(r.sumireBetFrom??Infinity);
       g.legacySumirePayout=frames.length<(r.sumirePayoutFrom??Infinity);
       g.legacySumirePaid=frames.length<(r.sumireFreeFrom??Infinity);
       g.legacySumireStarter=frames.length<(r.sumireStarterFrom??Infinity);
       g.legacySumireRefillReplay=frames.length<(r.sumireRefillFrom??Infinity);
       g.legacySumireBuilds=frames.length<(r.sumireBuildsFrom??Infinity);
       g.legacySumireValues=frames.length<(r.sumireValuesFrom??Infinity);
       g.legacySumireArea=frames.length<(r.sumireAreaFrom??Infinity);
       g.legacySumireChain=frames.length<(r.sumireChainFrom??Infinity);
       g.legacySumireSupport=frames.length<(r.sumireSupportFrom??Infinity);
       g.legacySumireShoe=frames.length<(r.sumireShoeFrom??Infinity);
       if(frames.length===r.sumireStarterFrom&&g.bj)sumireKit.updateStarter(g);
     }
     if(g.queenRules==='forge'){
       g.legacyMajestyReplay=frames.length<(r.queenMajestyFrom??Infinity);
       g.legacyForgeReplay=frames.length<forgeAttacksFrom;
       g.legacySwordReplay=frames.length<(r.queenFixedCostFrom??Infinity);
       g.legacyQueenGuardReplay=frames.length<(r.queenNoGuardFrom??Infinity);
       g.legacyQueenCardsReplay=frames.length<(r.queenCardsFrom??Infinity);
       g.legacyQueenOffenseReplay=frames.length<(r.queenOffenseFrom??Infinity);
       g.legacyQueenOrdersReplay=frames.length<(r.queenOrdersFrom??Infinity);
       g.legacyQueenPetalsReplay=frames.length<petalsFrom;
       g.legacyQueenCrownReplay=frames.length<(r.queenCrownFrom??Infinity);
       g.legacyQueenRecallReplay=frames.length<(r.queenRecallFrom??Infinity);
       g.legacyQueenEvolutionReplay=frames.length<(r.queenEvolutionFrom??Infinity);
       g.legacyQueenBalanceReplay=frames.length<(r.queenBalanceFrom??Infinity);
       g.legacyQueenRewardsReplay=frames.length<(r.queenRewardsFrom??Infinity);
       if(g.queenForge&&frames.length===r.queenBalanceFrom)delete g.queenForge.oldBalance;
       g.legacyQueenU20Replay=frames.length<(r.queenU20From??Infinity);
       g.legacyQueenC10Replay=frames.length<(r.queenC10From??Infinity);
       if(frames.length===petalsFrom)g.hero=queenForgeKit.hero;
       if(g.queenForge&&[r.queenFixedCostFrom,r.queenOffenseFrom,r.queenOrdersFrom,petalsFrom,r.queenCrownFrom,r.queenEvolutionFrom].includes(frames.length))
         queenForgeKit.migrate(g.queenForge,g.legacyQueenOffenseReplay,g.legacyQueenOrdersReplay,g.legacyQueenPetalsReplay,g);
     }
     if(frames.length===r.justiceFrom)resetJusticeCarry(g);
     if(r.key==='queen'&&!r.queenRules){
       g.legacyQueenReplay=frames.length<(r.mercyFrom??Infinity);
       g.legacyQueenAwakeningReplay=frames.length<(r.queenAwakeningFrom??Infinity);
     }
     if(!operations.includes(a.op))return;
     if(r.rules===4&&g.legacyReplay&&r.sharedFrom===frames.length)delete g.legacyReplay;
     g[a.op](...a.args.map(v=>v===null?undefined:v));
     const enemies=g.phase==='battle'?g.enemies.map(e=>e.name+'　HP '+e.hp+' / '+e.max+(g.key==='eye'&&e.hp?'　切断 '+g.lines(e).cuts+'　自由 '+g.lines(e).free:'')).join(' ／ '):'';
     const forge=g.phase==='battle'&&g.queenForge?'<p>鍛造 '+g.queenForge.total+(g.queenForge.petals==null?'':'　花弁 '+g.queenForge.petals+'枚'+(g.queenForge.broken?'　'+cards[queenForgeKit.swords[g.queenForge.broken]].name+'粉砕中':''))+(g.queenForge.majesty==null?'':'　女王の威厳 '+g.queenForge.majesty)+'　巨剣 '+g.stats.swords+'振り'+(g.queenForge.shards?'　'+g.queenForge.shards.name+' '+g.queenForge.shards.left+'個':'')+(g.queenForge.order?'　勅令《'+g.queenForge.order.name+'》':'')+'</p>':'';
     const cascade=g.steam?.trace.length&&['visit','end','play','steamAction','vial','wheelDiscard'].includes(a.op)?'<p>発動順　'+steamUI.shortTrace(g.steam.trace)+'</p>':'';
     const rail=g.phase==='battle'&&g.foe.rail?g.railForecast():null;
     const signal=g.phase==='battle'&&g.foe.mutation?'<p>変異実験棟　'+mutationUI.summary(g)+'</p>':g.phase==='battle'&&g.foe.broadcast?'<p>残響放送局　'+broadcastUI.summary(g)+'</p>':rail?'<p>暴走鉄道　'+rail.color+'信号　今の攻撃 '+rail.now+'点'+(rail.red!=null?'　次の赤 '+rail.red+'点':'')+'</p>':'';
     frames.push('<h4>'+line(a)+'</h4>'+forge+cascade+signal+'<p>'+enemies+'</p><p>所持金 '+g.gold+' G　デッキ '+g.deck.length+' 枚</p>'+
       (g.vials?'<p>薬瓶　'+g.vials.slots.map(id=>pharmacy.book[id]?.name||'◇').join(' ／ ')+'</p>':'')+
       (g.phase==='battle'?'<p>エネルギー '+g.energy+'　ブロック '+g.block+'</p><p>手札　'+(g.steam?yatoUI.handNames(g)+'</p><p>'+steamUI.status(g):g.queen?yatoUI.handNames(g)+'</p><p>'+queenUI.status(g):g.concert?yatoUI.handNames(g)+'</p><p>'+concertUI.status(g):g.koga?yatoUI.handNames(g)+'</p><p>'+kogaUI.status(g):g.bj?g.bjView().hand.map((x,i)=>(x?.face||'')+cards[g.hand[i]].name).join(' ／ ')+'</p><p>すり替え '+g.bj.stock+'　連勝 '+g.bjView().chain+(g.bj.round?'　合計 '+g.bjView().total:''):g.yato?yatoUI.handNames(g)+'</p><p>'+yatoUI.status(g):[...g.hand,...g.reserve].map(k=>g.legacyQueenPetalsReplay?queenForgeKit.printed(g,cards[k]).name:cards[k].name).join(' ／ '))+'</p>':''));
   }
   modal('操作リプレイ　／　'+heroes[r.key].name+'　SEED '+r.seed,'<article id="frame"></article><input style="width:100%" type="range" min="1" max="'+frames.length+'" value="1"><nav>'+btn('records','戦績へ')+'<button id="playback">自動再生</button></nav>');
   const slider=dialog.querySelector('input'),play=dialog.querySelector('#playback');
   let timer;
   slider.oninput=()=>dialog.querySelector('#frame').innerHTML=slider.value+' / '+frames.length+frames[slider.value-1];
   slider.oninput();
   function stop(){clearInterval(timer);timer=null;play.textContent='自動再生'}
   play.onclick=()=>{
     if(timer)return stop();
     if(+slider.value===frames.length)slider.value=1;
     play.textContent='一時停止';slider.oninput();
     timer=setInterval(()=>{
       if(!play.isConnected||!dialog.open||+slider.value===frames.length)return stop();
       slider.stepUp();slider.oninput();
     },700);
   };
 }
 function share(index){
   const r=history()[index];if(!r)return;
   const link=document.createElement('a');link.download='deck-'+r.seed+'.txt';
   link.href=URL.createObjectURL(new Blob(['\ufeff'+heroes[r.key].name+'　SEED '+r.seed+'\r\n'+r.deck.map(k=>cards[k].name).join('\r\n')]));
   link.click();setTimeout(()=>URL.revokeObjectURL(link.href),1500);
 }
 function download(format){
   const list=history(),active=game?.record||current()?.save?.state.record;
   const records=active&&!list.some(r=>r.id===active.id)?[active,...list]:list;
   const data=format==='json'?JSON.stringify({version:1,runs:records,metrics:rows(list)},null,2):
    [['指標','対象','件数・合計','母数','結果'],...rows(list),['シード','キャラ','結果','秒','デッキ'],
    ...records.map(r=>[r.seed,heroes[r.key].name,r.phase,Math.round(r.ms/1000),r.deck.map(k=>cards[k].name).join(' / ')]),
    ['シード','地点','敵','ターン','被ダメージ','自傷'],...records.flatMap(r=>r.fights.map(f=>[r.seed,f.floor,f.lineup?f.lineup+' '+formationRules.sets[f.lineup].title:encounters[f.stage].name,f.turns,f.received,f.self]))]
    .map(row=>row.map(v=>'"'+String(v).replaceAll('"','""')+'"').join(',')).join('\r\n');
   const a=document.createElement('a');a.download='psycho-chain.'+format;
   a.href=URL.createObjectURL(new Blob(['\ufeff',data],{type:format==='csv'?'text/csv':'application/json'}));
   a.click();setTimeout(()=>URL.revokeObjectURL(a.href),1500);
 }
 return {isPreview,storagePrefix,slot,archive,save,read,write,unlockedLevel,lastAscent,personal,collection,replay,share,begin,resume,current,show,download,Solo,init,warn};
})();

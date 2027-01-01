'use strict';
// 奏が演奏する一枚の譜面。前奏は同じ手札を使い、シオンはプレイの解決後に応援する。
function createConcert(heroes,cards){
 const build=liveBuilds(cards);
 const tiers={basic:[],common:[],uncommon:[],rare:[]};
 const hero={name:'鳴瀬 奏＆シオン（アナザー）',selectionName:heroes.kanade.name,kana:heroes.kanade.kana,
   skill:'クレッシェンド',max:heroes.kanade.max,color:'#68e9ff',labels:['最高消費','合いの手'],
   hint:'カナデのソロライブ。攻撃の支払額がそのターンの新記録かつ3コスト以上でクレッシェンド発動。支払額の1.5倍のエネルギーを回復。影の護りは毎ターン2回まで。クレッシェンド5回で3回目が解禁。',
   initial:'lcB01 lcB02 lcB02 lcB03 lcB04 lcB04 lcB05 lcB05 lcB05 lcB06'.split(' '),
   opening:[],tiers,rares:tiers.rare};
 const beats=['影の護り','選曲','声援'];
 // 数値の組は通常版と強化版。コストは強化しても変えず、曲順を保つ。
 const songs=[
   ['B01','重低音',3,{hit:[5,8]}],
   ['B02','音響破砕',4,{hit:[6,9]},{hit:[2,4],block:1}],
   ['B03','凪の夜想曲',6,{all:true,hit:[8,12],block:[2,4]},{hit:[2,4],down:1}],
   ['B04','短い旋律',2,{hit:[4,7]}],
   ['B05','音の壁',1,{block:[5,8]}],
   ['B06','調律',0,{draw:[1,2],exile:true}],

   ['C01','跳ねる指先',1,{hit:[5,7],cheer:1}],
   ['C02','鍵盤滑走',2,{hit:[3,4],hits:2}],
   ['C03','ブルーノート',2,{hit:[5,8],down:1}],
   ['C04','残響の刃',3,{hit:[7,10],weak:1}],
   ['C05','地鳴り',3,{hit:[5,8],all:true}],
   ['C06','波を裂く音',4,{hit:[9,12],pierce:true},{hit:[5,8],pierce:true}],
   ['C07','明滅',4,{hit:[4,5],hits:2},{hit:[2,3],hits:2}],
   ['C08','星の雨',4,{hit:[6,9],all:true},{hit:[3,5],all:true}],
   ['C09','雷鳴の和音',5,{hit:[12,16]},{hit:[4,7],cheer:1}],
   ['C10','圧縮音波',5,{hit:[8,11],block:[5,7]},{hit:[2,3],block:[4,6]}],
   ['C11','胸を打つ一音',6,{hit:[15,20]},{hit:[5,7],draw:1}],
   ['C12','白鍵の盾',1,{block:[6,9]}],
   ['C13','深呼吸',1,{block:[4,6],draw:1}],
   ['C14','暗転',2,{block:[9,12],all:true,down:1}],
   ['C15','指慣らし',0,{cheer:[2,4],exile:true}],
   ['C16','楽譜をめくる',1,{draw:[2,3]}],
   ['C17','音合わせ',0,{energy:1,block:[2,5],exile:true}],
   ['C18','防音室',2,{block:[10,14],keep:true}],
   ['C19','青い余光',1,{block:[3,6],perStep:2}],

   ['U01','逆光',2,{hit:[4,7],perStep:2}],
   ['U02','舞台の中央へ',3,{hit:[8,12],draw:1}],
   ['U03','三連符',3,{hit:[2,3],hits:3}],
   ['U04','ひび割れた空',4,{hit:[8,11],pierce:true,weak:2},{hit:[3,5],pierce:true,weak:1}],
   ['U05','霧のワルツ',4,{hit:[7,10],all:true,down:1},{hit:[2,4],all:true,block:2}],
   ['U06','二重螺旋',5,{hit:[5,7],hits:2,cheer:2},{hit:[3,6],cheer:2}],
   ['U07','疾走のロンド',5,{hit:[10,14],draw:2},{hit:[2,5],draw:2}],
   ['U08','蒼天を貫いて',6,{hit:[13,17],pierce:true,weak:1},{hit:[4,6],pierce:true,weak:1}],
   ['U09','音の洪水',6,{hit:[4,6],hits:2,all:true},{hit:[2,3],hits:2,all:true}],
   ['U10','七色の流星',7,{hit:[15,19],perStep:2},{hit:[6,9],block:1}],
   ['U11','遠雷のエチュード',7,{hit:[11,15],all:true,down:2},{hit:[3,5],all:true,down:1}],
   ['U12','真夜中の嵐',8,{hit:[8,10],hits:3},{hit:[2,3],hits:3}],
   ['U13','風のカーテン',2,{block:[7,10],perStep:3}],
   ['U14','次の小節へ',1,{select:true,block:[4,7]}],
   ['U15','呼吸を揃えて',0,{all:true,weak:[1,2],exile:true}],
   ['U16','間奏',1,{draw:[1,2],energy:2,exile:true}],
   ['U17','青い照明',2,{power:'guard',amount:[1,2]}],
   ['U18','ハウリング',2,{power:'voice',amount:[1,2]}],
   ['U19','足元の振動',1,{power:'wall',amount:[2,3]}],

   ['R01','砕星の終楽章',9,{hit:[38,50]},{hit:[5,8],weak:2}],
   ['R02','天球交響曲',9,{all:true,hit:[23,30],block:[10,14]},{all:true,hit:[3,5],weak:1}],
   ['R03','八十八鍵の銀河',8,{hit:[16,22],perStep:4},{hit:[6,8],cheer:[2,3]}],
   ['R04','彗星の軌道',7,{hit:[6,8],hits:3,pierce:true},{hit:[3,4],hits:2,pierce:true}],
   ['R05','光速アルペジオ',6,{hit:[4,5],hits:4},{hit:[2,3],hits:2,draw:1}],
   ['R06','青の大聖堂',5,{hit:[10,14],all:true,weak:2},{hit:[4,6],all:true,weak:1}],
   ['R07','波紋のアリア',4,{hit:[9,12],energy:1,draw:1},{hit:[4,6],block:3,draw:1}],
   ['R08','開演の合図',3,{hit:[9,13],energy:1,select:true}],
   ['R09','音のない世界',3,{block:[20,28],all:true,down:2,exile:true}],
   ['R10','余韻の中で',1,{energy:[2,3],draw:2,exile:true}],
   ['R11','満員御礼',3,{power:'opening',amount:[1,2]}],
   ['R12','終わらない夜',2,{power:'echo',amount:[2,3]}],
   ...build.rows
 ];
 const upgraded=(part,up)=>Object.fromEntries(Object.entries(part).map(([k,v])=>[k,Array.isArray(v)?v[+up]:v]));
 // A duet adds a second hit, never another play, payment or round of support.
 const hitCount=(s,rising)=>s.duet&&rising?2:s.hits;
 function describe(s,rising=false){
   if(s.power)return {
     guard:'影の護りで得るブロック＋'+s.amount+'。',
     voice:'声援のダメージ強化＋'+s.amount+'。',
     wall:'クレッシェンドのたびに'+s.amount+'ブロック。',
     opening:'毎ターン開始時、エネルギー＋'+s.amount+'。',
     echo:'前奏のたびに次の攻撃＋'+s.amount+'、1枚引く。'
   }[s.power]||'';
   const out=[];
   const hits=hitCount(s,rising);
   if(s.hit)out.push((s.all?'敵全体に':'')+s.hit+'ダメージ'+(hits?'×'+hits:'')+(s.pierce?'（貫通）':''));
   if(s.block)out.push(s.block+'ブロック');
   if(s.perStep)out.push('今ターンここまでのクレッシェンド1回につき＋'+s.perStep);
   if(s.duet)out.push(rising?'シオンと合唱':(s.perStep?'この攻撃で発動すると':'クレッシェンド発動で')+'シオンと2回攻撃');
   if(s.down||s.weak)out.push((s.all&&!s.hit?'敵全体に':'')+(s.down?'脱力'+s.down:'弱体'+s.weak));
   if(s.cheer)out.push('次の攻撃＋'+s.cheer);
   if(s.energy)out.push('エネルギー＋'+s.energy);
   if(s.draw)out.push(s.draw+'枚引く');
   if(s.select)out.push('選曲を追加で1回');
   if(s.exile)out.push('廃棄');
   if(s.keep)out.push('保留');
   return out.length?out.join('。')+'。':'';
 }
 // 旧セーブと戦績用の曲はIDと絵の位置を保ち、図鑑と新規抽選から外す。
 const retired=new Set(['U01','U02','U03','U05','U08','U16','R04','R05','R06','R07','R08','R11']);
 const oldUncommons=[],oldRares=[];
 for(const [art,[code,name,cost,score,intro]] of songs.entries()){
   const base='lc'+code,rarity=code==='R10'?'uncommon':({B:'basic',C:'common',U:'uncommon',R:'rare'})[code[0]];
   if(code[0]==='R')oldRares.push(base);
   if(rarity==='uncommon')oldUncommons.push(base);
   if(!retired.has(code))tiers[rarity].push(base);
   for(const up of [false,true]){
     const id=base+(up?'+':''),part=upgraded(score,up);
     const type=part.hit?'攻撃':part.power?'パワー':'スキル',target=!!part.hit&&!part.all;
     const prelude=intro?upgraded(intro,up):null;
     const extra=build.notes(code,up),introText=build.notes(code,up,true);
     const card={id,code,theme:build.themes[code],extra,introText,customArt:art>=56,owner:'concert',name:name+(up?'＋':''),type,cost,art,rarity,target,
       targetMode:target?'single':part.all?'area':'self',tune:{cost},score:part,prelude,
       exile:!!part.exile,keep:!!part.keep||up&&['U20','R13'].includes(code),desc:describe(part)+extra+(prelude?' 前奏（3） '+describe(prelude)+introText:''),
       ...(up?{base}:{upgrade:base+'+'})};
     Object.defineProperty(cards,id,{value:card,configurable:true});
   }
 }
 hero.pool=[...tiers.common,...tiers.uncommon,...tiers.rare];
 // Replaying a past run must shuffle the original reward and event pools.
 function archivedHero(rare,uncommon=oldUncommons.filter(id=>id!=='lcR10')){
   return {...hero,tiers:{...tiers,uncommon,rare},rares:rare,pool:[...tiers.common,...uncommon,...rare]};
 }
 const priorHero=archivedHero(oldRares.filter(id=>id!=='lcR19')),duetHero=archivedHero(oldRares);
 const preTrimHero=archivedHero(oldRares.filter(id=>id!=='lcR10'&&id!=='lcR11'),oldUncommons);
 const preUncommonHero=archivedHero(tiers.rare,oldUncommons);
 // A stage action outside the draw pile, reward pool and card triggers.
 const lastChord=Object.freeze({id:'lcLastChord',name:'ラストコード',type:'攻撃',code:'LAST',cost:9,rate:2});
 function fresh(){
   return {...build.baseTurn(),ovation:0,echo:0,heat:0,beat:0,cheer:0,record:0,steps:0,guardUses:0,attacked:false,chordUsed:false,last:null};
 }
 function power(g,name){
   let sum=0;
   for(const id of g.activePowers){
     const s=cards[id]?.score;
     if(s?.power===name)sum+=s.amount;
   }
   return sum;
 }
 function begin(g){
   // 熱狂、次の拍、まだ使っていない声援はターンを越える。
   build.begin(g);
   Object.assign(g.concert,{intro:false,record:0,steps:0,guardUses:0,attacked:false,chordUsed:false,last:null});
   // Reproduce the block values in archived battles recorded before the change.
   if(g.legacyConcertDexReplay&&g.turn===1)g.dexterity-=2;
   g.energy+=power(g,'opening');
 }
 function available(g,c){
   return !!(g.concert&&!g.concert.attacked&&c?.prelude&&c.cost>=4);
 }
 function face(c){
   const s=c.prelude;
   return {...c,score:s,playingPrelude:true,target:!s.all,targetMode:s.all?'area':'single',
     desc:describe(s)+(c.introText||'')+' 手札に残る。'};
 }
 // 支払額は軽減・無料化後の実費。コピーには再び支払いも拍進行も発生しない。
 const rises=(paid,record)=>paid>=3&&paid>record;
 function prepare(g,c,paid,prelude,i,mode){
   const h=g.concert,attack=c.type==='攻撃',rise=attack&&rises(paid,h.record);
   const heat=Math.min(2,h.heat+(attack?Math.max(0,paid-1):0));
   const play={attack,paid,prelude,heat,previous:h.record,refund:rise?Math.floor(paid*1.5):0,start:h.beat,
     count:1+heat,selected:[],selectedKeys:[],guard:0,cheer:0,pick:null,drawn:0};
   build.prepare(g,c,i,play,mode);
   if(attack){
     h.attacked=true;g.concertBoost=play.protected?0:h.cheer;
     if(!play.protected)h.cheer=0;
   }
   return play;
 }
 // Search from the top so tied costs preserve draw order. The prepared tail tracks known cards.
 function select(g,play){
   if(g.hand.length>=g.handLimit)return;
   let best=Infinity,slot=-1;
   for(let j=g.draw.length-1;j>=0;j--){
     const id=g.draw[j],c=cards[id];
     if(c?.type!=='攻撃'||c.unusable||c.xCost)continue;
     const cost=g.concertDrawCost(id);
     if(rises(cost,g.concert.record)&&cost<=g.energy&&cost<best){best=cost;slot=j}
   }
   if(slot<0)return;
   const pos=slot-(g.draw.length-g.prepared.length);
   if(pos>=0)g.prepared.splice(pos,1);
   const [id]=g.draw.splice(slot,1);
   const into=g.hand.length;
   g.give(id);
   // A chosen card came from the deck. Use the same side and animation as the following draw.
   g.handKeys[into]=g.cardSerial;
   play.selectedKeys.push(g.cardSerial);
   play.selected.push(id);
   return id;
 }
 function resolve(g,c,e,play){
   const s=build.effects(g,c,play),h=g.concert,bonus=(s.perStep||0)*h.steps;
   const hits=hitCount(s,play?.refund)||1;
   for(const x of s.all?g.enemies:[e]){
     if(!x?.hp)continue;
     if(s.hit)for(let j=0;j<hits&&x.hp;j++)g.hurt(x,s.hit+bonus,!!s.pierce);
     if(s.down)g.debuff(x,'down',s.down);
     if(s.weak)g.debuff(x,'weak',s.weak);
   }
   if(s.block)g.gainBlock(s.block+bonus);
   if(s.energy)g.energy+=s.energy;
   if(s.cheer)h.cheer+=s.cheer;
   if(s.draw){
     const serial=g.cardSerial;
     g.take(s.draw,'card');
     if(c.code==='U07'&&play?.queued&&!play.prelude){
       const keys=g.handKeys.filter((k,i)=>k>serial&&cards[g.hand[i]].type==='攻撃');
       g.retained.push(...keys.slice(0,c.base?2:1));
     }
   }
 }
 function guardLimit(g){return g.concert.steps>=5?3:2}
 function guard(g){return 1+(g.concert?.ovation||0)+power(g,'guard')+(g.awake==='concert0'?(g.legacyAwakeningReplay?2:5):0)}
 function voice(g){return 1+(g.concert?.ovation||0)+power(g,'voice')+(g.awake==='concert1'?(g.legacyAwakeningReplay?2:4):0)}
 function preludeEnergy(g){return g.awake==='concert2'?(g.legacyAwakeningReplay?2:3):0}
 function support(g,c,play){
   const h=g.concert;
   delete g.concertBoost;
   build.pulse(g,play);
   if(play.attack){
     h.record=Math.max(h.record,play.paid);
     g.stats.highNote=Math.max(g.stats.highNote,play.paid);
   }
   if(play.refund){
     h.steps++;
     g.energy+=play.refund;
     g.events.push([-1,'クレッシェンド ＋'+play.refund,'strength']);
     const b=power(g,'wall');
     if(b)g.gainBlock(b);
     if(g.bossPower==='FORTISSIMO'){
       if(g.legacyConcertCardsReplay)h.cheer+=3;
       else{
         g.strength+=3;
         g.events.push([-1,'筋力＋3','strength']);
       }
       g.gainBlock(3);
     }
   }
   if(play.prelude){
     const echo=power(g,'echo');
     if(echo){h.cheer+=echo;g.take(1,'card')}
     if(g.awake==='concert2'){g.energy+=preludeEnergy(g);g.take(g.legacyAwakeningReplay?1:2,'card')}
   }
   if(c.score?.select)select(g,play);
   h.heat=play.heat;
   for(let i=0;i<play.count;i++){
     switch(h.beat){
       case 0:{
         // 5回目のクレッシェンドが成立した拍から3回目を許可。上限でも拍は進む。
         const used=h.guardUses??0; // 更新前の戦闘中セーブには回数がない。
         if(used>=guardLimit(g)){
           play.guardLimited=true;
           break;
         }
         const before=g.block;
         g.gainBlock(guard(g),false);
         play.guard=g.block-before;
         h.guardUses=used+1;
         break;
       }
       case 1:play.pick=select(g,play)??null;break;
       case 2:{
         const before=g.hand.length;
         play.cheer=voice(g);h.cheer+=play.cheer;g.take(1,'card');
         play.drawn=Number(g.hand.length>before);
         if(play.drawn)play.drawKey=g.handKeys[before];
         break;
       }
     }
     h.beat=(h.beat+1)%3;
   }
   g.stats.beats+=play.count;
   h.heat=Math.max(0,h.heat-1);
   build.support(g,c,play);
   h.last=play;
   // The last hit can clear the live state before the winning animation or a co-op replay.
   g.events.push([-1,c.id,'concertBeat',play,c.cost,c.code]);
 }
// Queue commands are serializable. Only the battle can choose a newly drawn card.
 function plan(g,slots){
   const h=g.concert,o=h?.offer;
   if(!o||!Array.isArray(slots)||slots.length<2||slots.length>o.size)return null;
   let blanks=0;
   const used=new Set(),list=[];
   for(const [pos,x] of slots.entries()){
     if(!x||!Number.isInteger(x.target)||!g.enemies[x.target]?.hp)return null;
     if(x.blank!=null){
       if(!pos||++blanks>o.blanks||!Number.isInteger(x.blank)||x.blank<3||x.blank>9)return null;
       list.push({blank:x.blank,target:x.target});continue;
     }
     const i=g.handKeys.indexOf(x.key),c=cards[g.hand[i]];
     if(i<0||used.has(x.key)||c?.owner!=='concert'||c.type!=='攻撃'||c.id!==x.id||
        (!pos&&o.first!=null&&o.first!==x.key))return null;
     if(x.intro&&(!available(g,c)||pos))return null;
     if(!x.intro)used.add(x.key);
     list.push({key:x.key,id:c.id,target:x.target,intro:!!x.intro,cue:!!x.cue});
   }
   return {list,at:0,turn:g.turn,stage:g.stage,serial:g.cardSerial,selected:[]};
 }
 function stop(g,why){
   const h=g.concert;
   if(h){h.stop=why;h.queue=null;h.running=null;h.offer=null}
   return {stopped:true,why};
 }
 function queueAction(g,cmd,execute){
   const h=g.concert;
   if(!h||g.legacyConcert||g.phase!=='battle'||!g.hp||!cmd||h.closing)return false;
   if(cmd.kind==='cancel'&&(h.offer||h.queue))return stop(g,'手動演奏に戻りました');
   if(g.labCardsFull()||g.justiceForced()||g.wheelPending||g.citySwap||g.zen?.transition)return false;
   if(cmd.kind==='queue'&&!h.queue){
     const q=plan(g,cmd.slots);
     if(!q)return false;
     h.queue=q;h.offer=null;h.stop='';h.streak=0;return {queued:true};
   }
   const q=h.queue;
   if(cmd.kind!=='next'||!q||cmd.at!==q.at)return false;
   const x=q.list[q.at];
   if(q.turn!==g.turn||q.stage!==g.stage||!x)return stop(g,'場面が変わりました');
   const enemy=g.enemies[x.target];
   let i,source=-1;
   if(x.blank){
     const match=k=>k>q.serial&&cards[g.hand[g.handKeys.indexOf(k)]]?.owner==='concert'&&
       cards[g.hand[g.handKeys.indexOf(k)]]?.type==='攻撃'&&g.cost(g.handKeys.indexOf(k),false,'full')===x.blank;
     const key=q.selected.find(k=>g.handKeys.includes(k)&&match(k))??g.handKeys.find(match);
     i=g.handKeys.indexOf(key);
     if(i<0&&build.lvl(g,'U21')&&!h.standUsed&&g.hand.length<g.handLimit){
       source=g.discard.findLastIndex(id=>cards[id]?.owner==='concert'&&cards[id].type==='攻撃'&&g.concertDrawCost(id)===x.blank);
       if(source>=0){
         i=g.hand.length;g.give(g.discard.splice(source,1)[0]);
       }
     }
     if(i<0)return stop(g,'空白 '+x.blank+' に届かず停止');
   }else{
     i=g.handKeys.indexOf(x.key);
     if(i<0||g.hand[i]!==x.id)return stop(g,'予約した曲がありません');
   }
   const id=g.hand[i],c=cards[id],mode=x.intro?'prelude':available(g,c)?'full':undefined;
   const single=(x.intro?c.prelude:c.score).hit&&!(x.intro?c.prelude:c.score).all&&!(x.blank&&c.code==='R03');
   const target=enemy?.hp?x.target:single?-1:g.enemies.findIndex(e=>e.hp);
   const fail=reason=>{
     if(source>=0){g.discard.splice(source,0,g.hand.pop());g.handKeys.pop();g.cardSerial--}
     return stop(g,reason);
   };
   if(target<0)return fail('対象がいないため停止');
   if(x.cue&&!build.canCue(g,c,i))return fail('合いの手を使えないため停止');
   if(g.cost(i,false,mode)>g.energy||!g.canPlay(i,false,mode))return fail('演奏条件を満たさないため停止');
   const oldTarget=g.target;
   g.target=target;
   h.running={blank:x.blank||0,rescued:source>=0};
   const ok=execute(i,mode);
   h.running=null;
   if(!ok){g.target=oldTarget;return fail('演奏できないため停止')}
   if(source>=0)h.standUsed=true;
   q.at++;
   q.selected.push(...(h.last?.selectedKeys||[]));
   if(q.at>=q.list.length||g.phase!=='battle'||g.turn!==q.turn||g.stage!==q.stage||
     g.labCardsFull()||g.justiceForced()||g.wheelPending||g.citySwap||g.zen?.transition||!g.hasActiveEnemies())h.queue=null;
   return {id,target};
 }

 const live=(typeof module!=='undefined'?require('./concert-live.js'):createConcertLive)(cards,hero);
 Object.defineProperty(heroes,'concert',{value:live.hero});
 return {live,classicHero:hero,build,queueAction,beats,lastChord,rises,fresh,begin,available,face,describe,prepare,resolve,support,guard,guardLimit,voice,preludeEnergy,priorHero,duetHero,preTrimHero,preUncommonHero};
}
// A concert queue contains stable hand keys, never mutable hand indexes.
// Keep all state JSON-safe so previews, saves and co-op run the same rules.
function liveBuilds(cards){
 const rows=[
  ['U20','即興協奏曲',0,{exile:true}],
  ['U21','譜面台の灯り',1,{power:'stand',amount:[1,2]}],
  ['U22','光のバトン',0,{draw:1,exile:true}],
  ['U23','客席のリズム',1,{power:'rhythm',amount:[1,2]}],
  ['U24','幕間の灯',1,{block:[6,9]}],
  ['U25','暗転の合図',1,{power:'curtain',amount:[1,2]}],
  ['R13','星降る大交響曲',0,{exile:true}],
  ['R14','虹のアルペジオ',6,{hit:[5,6],hits:3},{hit:[2,3],hits:2,draw:1}],
  ['R15','銀河を揺らせ',7,{hit:[4,5],hits:3},{hit:[3,5],cheer:1}],
  ['R16','サイリウムの海',1,{block:[6,10],exile:true}],
  ['R17','静寂のドーム',2,{block:[12,17],exile:true,keep:true}],
  ['R18','夜明けの序曲',5,{all:true,hit:[9,12]},{all:true,hit:[2,3]}],
  ['R19','限界を超えて',12,{all:true,hit:[36,48],perStep:[12,16],duet:true,keep:true}]
 ];
 const scopes={score:'予約',call:'声援',echo:'反響'};
 const groups={score:'C16 C06 C13 U14 U07 U20 U21 R03 R13 R14',call:'C15 C01 C02 U06 U18 U22 U23 R12 R15 R16',echo:'C12 C18 C19 U13 U17 U24 U25 R09 R17 R18'};
 const themes=Object.fromEntries(Object.entries(groups).flatMap(([k,s])=>s.split(' ').map(id=>[id,scopes[k]])));
 function notes(code,up,pre=false){
   if(pre)return code==='R18'?'反響解放で'+(up?'予約3（空白1）':'予約2')+'。':'';
   const pair=up?'予約3（空白1）':'予約2';
   return ({
     C16:pair+'。毎ターン最初の1枚はエネルギー＋1。',C06:'記録更新で'+(up?7:5)+'ブロック、'+pair+'。',C13:'前奏後なら'+pair+'。',
     U14:'選曲成功時、エネルギー＋1。選曲した曲から'+pair+'。',U07:'予約中、引いた攻撃を'+(up?2:1)+'枚まで保留。',
     U20:'予約'+(up?4:3)+'（空白2）。'+(up?'保留。':''),
     U21:'毎ターン最初の予約追撃時に追加で'+(up?6:4)+'ブロック。空白を捨て札から補う（毎ターン1回）。'+(up?'補うと4ブロック。':''),
     R03:'空白から弾くと全体化。',R13:'予約7（空白'+(up?5:4)+'）。'+(up?'保留。':''),
     R14:'予約で声援解放時は4連撃。',
     C15:'今ターン、合いの手を使える。',C01:'合いの手可。'+(up?'合いの手で1枚引く。':''),
     C02:'毎ターン1回、合いの手可。その時'+(up?6:4)+'ブロック。',
     U06:'声援温存時、'+(up?7:4)+'ブロック。',U18:'毎ターン'+(up?2:1)+'回、合いの手可。',
     U22:'今ターン次の合いの手に声援＋'+(up?3:2)+'、'+(up?8:5)+'ブロック。',
     U23:'毎ターン最初の記録更新で捨て札の軽い攻撃を戻し、合いの手にできる。'+(up?'その時さらに声援＋1。':''),
     R12:'合いの手'+(up?1:2)+'回後の声援解放で追撃（各ターン1回・最大12）。',
     R15:'合いの手ごとに＋1撃（最大5撃）。',
     R16:'声援温存中は終演可。終演で声援分の追加ブロック（最大10）。次の前奏で声援を維持。'+(up?'終演で声援＋2。':''),
     C12:'防いだ分を反響に（最大'+(up?9:6)+'）。',C18:'終演可。残した4以上の攻撃1枚につき＋4ブロック（最大3枚）。',
     C19:'記録更新2回以上で反響化（最大'+(up?8:5)+'）。',
     U13:'4以上の攻撃を2枚残して終演すると反響＋'+(up?5:3)+'。',U17:'影の護りで反響＋'+(up?2:1)+'。',
     U24:'終演可。終演時、次ターン＋'+(up?2:1)+'枚。',U25:'終演時、前奏のある曲を1枚保留。'+(up?'その前奏で1枚引く。':''),
     R09:'全量を反響化。次の解放時、半分を残す（'+(up?'切り上げ':'切り捨て')+'）。',
     R17:'終演。完全防御で次の反響が1.5倍。'
   })[code]||'';
 }
 function lvl(g,code){
   let n=0;
   for(const k of g.activePowers||[])if(cards[k]?.code===code)n=Math.max(n,cards[k].base?2:1);
   return n;
 }
 const light=c=>c?.owner==='concert'&&c.type==='攻撃'&&c.cost>=1&&c.cost<=2;
 const canCue=(g,c,i)=>{
   const h=g.concert;
   if(!h?.window||!light(c)||g.legacyConcert)return false;
   return !!(h.call||c.code==='C01'||c.code==='C02'&&!h.slide||h.rhythmKey===g.handKeys[i]||
     (h.howls||0)<lvl(g,'U18'));
 };
 const endable=(g,c)=>!!(!g.legacyConcert&&c&&['C18','U24','R17','R16'].includes(c.code)&&
   (c.code!=='R16'||g.concert?.banked&&g.concert.cheer>0));
 const keepers=(g)=>lvl(g,'U25')?g.handKeys.filter((k,i)=>cards[g.hand[i]]?.prelude):[];
 function validEnd(g,c,m){
   if(!endable(g,c)||!m||m.close!==true||Object.keys(m).some(k=>!['close','hold'].includes(k)))return false;
   const list=keepers(g);
   return list.length?list.includes(m.hold):m.hold==null;
 }
 // 防音室と風のカーテンは攻撃の元コストを見る。暗転の合図だけが前奏を要する。
 const big=g=>Math.min(3,g.hand.filter(id=>cards[id]?.type==='攻撃'&&cards[id].cost>=4).length);
 const baseTurn=()=>({echoPlayed:false,window:false,banked:false,holdVoice:false,call:false,insertions:0,slide:false,howls:0,
   rhythmKey:null,baton:0,batonBlock:0,echoRoom:0,wallEcho:0,listening:false,closing:false,
   dome:false,wasHit:false,pierced:false,soloHit:false,queue:null,offer:null,stop:'',standUsed:false,
   pageTurned:false,voiceGuard:false,streak:0,flourish:0,perfect:false,intro:false,running:null,keptKey:null,curtainSlot:null,curtainKey:null,extraDraw:0});
 // Each style can advance Shion once per turn. One style repeated on two turns
 // and two styles played together reach the same battle-wide cap.
 function nextOvation(g){
   const h=g.concert;
   if(!h||g.legacyConcert||g.oldConcertBalance)return 0;
   return Math.min(2,(h.ovation||0)+Number(h.flourish>0)+Number(!!h.voiceGuard)+Number(!!h.echoPlayed));
 }
 function begin(g){
   const h=g.concert;
   h.ovation=nextOvation(g);
   if(h.dome&&h.wasHit&&!h.pierced)h.loud=true;
   const bonus=h.extraDraw||0,slot=h.curtainSlot??null;
   Object.assign(h,baseTurn(),{extraDraw:bonus,curtainSlot:slot});
   h.echo??=0;
 }
 function addEcho(g,n){
   const h=g.concert;
   if(n<=0)return;
   const old=h.echo||0;
   h.echo=Math.min(30,old+n);
   if(h.echo>old)g.events.push([-1,'反響 ＋'+(h.echo-old),'strength']);
 }
 function defend(g,attack,blocked){
   const h=g.concert;
   if(!h.listening||attack<=0)return;
   h.wasHit=true;
   if(blocked<attack)h.pierced=true;
   const n=Math.min(h.echoRoom||0,blocked);
   h.echoRoom-=n;addEcho(g,n);
 }
 function prepare(g,c,i,play,mode){
   const h=g.concert;
   if(g.legacyConcert)return;
   play.closing=c.code==='R17'||mode?.close===true;
   play.hold=mode?.hold??null;
   play.queued=!!h.running;
   play.fromBlank=!!h.running?.blank;
   play.rescued=!!h.running?.rescued;
   play.curtain=play.prelude&&g.handKeys[i]===h.curtainKey;
   h.offer=null;h.stop='';
   if(!play.attack)return;
   const cue=canCue(g,c,i),saving=play.prelude&&h.savePrelude;
   play.cue=cue;
   play.bankedNote=!!(h.holdVoice&&c.cost>=3&&!cue);
   play.protected=!!(cue||saving||h.holdVoice&&c.cost>=3);
   if(play.prelude)h.savePrelude=false;
   if(cue){
     const returned=h.rhythmKey===g.handKeys[i];
     if(!h.call&&!returned&&c.code!=='C01'&&!(c.code==='C02'&&!h.slide))h.howls++;
     if(c.code==='C02')h.slide=true;
     play.bonus=2+(h.baton||0)+Number(returned&&lvl(g,'U23')===2);
     play.extraBlock=h.batonBlock||0;h.baton=h.batonBlock=0;
     h.insertions++;h.banked=h.holdVoice=true;
   }else if(c.cost>=3){
     h.holdVoice=false;
   }
   if(!play.protected){play.released=h.cheer;h.banked=h.holdVoice=false}
   h.window=false;h.rhythmKey=null;
 }
 function effects(g,c,play){
   const s=c.score,h=g.concert;
   if(g.legacyConcertRaresReplay&&c.playingPrelude&&c.code==='R14')return {...s,draw:0};
   if(g.legacyConcertUncommonsReplay&&c.code==='U04')return {...s,pierce:false};
   if(c.playingPrelude||g.legacyConcert)return s;
   if(c.code==='R15')return {...s,hits:3+Math.min(2,h.insertions||0)};
   if(c.code==='R14'&&play?.queued&&play.released)return {...s,hits:4};
   if(c.code==='R03'&&play?.fromBlank)return {...s,all:true};
   if(c.code==='C18'&&play?.closing)return {...s,block:s.block+4*big(g)};
   return s;
 }
 function pulse(g,play){
   const h=g.concert;
   if(g.legacyConcert)return;
   if(play.prelude&&h.echo>0){
     const n=h.echo;
     h.echoPlayed=true;
     play.echo=Math.floor(n*(h.loud?1.5:1));
     h.echo=h.remainder?(h.remainder===2?Math.ceil(n/2):Math.floor(n/2)):0;
     h.loud=false;h.remainder=0;
     if(!g.oldConcertBalance)g.gainBlock(Math.min(6,Math.ceil(n/2)),false);
     for(const x of g.enemies)if(x.hp)g.hurt(x,play.echo,false,'effect');
     g.events.push([-1,'反響解放 '+play.echo,'strength']);
   }
   const cap=lvl(g,'R12');
   if(play.released>0&&cap&&!h.soloHit&&h.insertions>=3-cap){
     const e=g.enemies[g.target];
     if(e?.hp){h.soloHit=true;g.hurt(e,Math.min(play.released,12),false,'effect')}
   }
 }
 function support(g,c,p){
   if(g.legacyConcert)return;
   const h=g.concert,u=!!c.base,n=c.code;
   if(!g.oldConcertBalance&&p.bankedNote&&!h.voiceGuard){
     h.voiceGuard=true;g.gainBlock(6,false);
   }
   if(p.cue){
     h.cheer+=p.bonus;
     if(p.extraBlock)g.gainBlock(p.extraBlock,false);
     if(n==='C01'&&u)g.take(1,'card');
     if(n==='C02'){
       if(!g.oldConcertBalance)g.gainBlock(u?6:4,false);
       else if(u)g.gainBlock(3,false);
     }
     g.events.push([-1,'合いの手 ＋'+p.bonus,'strength']);
   }
   if(p.refund){
     h.window=true;
     if(h.steps===1&&lvl(g,'U23')&&g.hand.length<g.handLimit){
       const j=g.discard.findLastIndex(k=>light(cards[k]));
       if(j>=0){g.give(g.discard.splice(j,1)[0]);h.rhythmKey=g.handKeys.at(-1)}
     }
     if(p.queued&&p.previous>=3&&p.paid===p.previous+1){
       if(!g.oldConcertBalance&&h.flourish<2){
         const stand=h.flourish===0?lvl(g,'U21'):0;
         g.gainBlock(4+(stand?2+stand*2:0),false);
       }
       h.flourish=Math.min(6,(h.flourish||0)+1);
       g.events.push([-1,'予約成功　追撃×'+h.flourish,'strength']);
     }
   }
   if(p.queued&&p.attack){
     h.streak=p.paid===3&&p.refund?1:h.streak&&p.refund&&p.paid===h.streak+3?h.streak+1:0;
     if(h.streak===7){h.perfect=true;g.events.push([-1,'七段完奏！','strength'])}
   }else if(p.attack)h.streak=0;
   if(p.guard)addEcho(g,lvl(g,'U17'));
   if(p.rescued&&lvl(g,'U21')===2)g.gainBlock(4,false);
   if(p.curtain&&lvl(g,'U25')===2)g.take(1,'card');
   if(!p.prelude&&!g.oldConcertBalance){
     if(n==='C06'&&p.refund)g.gainBlock(u?7:5,false);
     if(n==='C16'&&!h.pageTurned){h.pageTurned=true;g.energy++}
     if(n==='U14'&&p.selectedKeys.length)g.energy++;
     if(n==='R16'&&p.closing)g.gainBlock(Math.min(10,h.cheer),false);
   }
   if(!p.prelude)switch(n){
     case 'C15':h.call=true;break;
     case 'U22':h.baton+=u?3:2;h.batonBlock+=u?8:5;break;
     case 'U06':if(p.protected)g.gainBlock(u?7:4);break;
     case 'C12':h.echoRoom+=u?9:6;break;
     case 'C19':if(h.steps>=2)h.echoRoom+=u?8:5;break;
     case 'U13':h.wallEcho+=u?5:3;break;
     case 'R09':h.echoRoom=30;h.remainder=u?2:1;break;
   }
   if(p.closing){
     if(big(g)>=2)addEcho(g,h.wallEcho);
     h.closing=true;h.echoRoom=30;
     if(n==='R17')h.dome=true;
     if(n==='U24')h.extraDraw=u?2:1;
     if(n==='R16'){h.savePrelude=true;if(u)h.cheer+=2}
     const key=p.hold??keepers(g)[0];
     if(key!=null&&g.handKeys.includes(key)){g.retained.push(key);h.keptKey=key}
     g.events.push([-1,'終演　反響を蓄積','shield']);
   }
   if(p.prelude)h.intro=true;
   if(p.queued||p.closing)return;
   const normal=!p.prelude&&(
     n==='C16'||n==='C13'&&h.intro||n==='C06'&&p.refund||n==='U14'&&p.selectedKeys.length||
     n==='U20'||n==='R13');
   if(normal||n==='R18'&&p.echo){
     const [size,blanks]=n==='R13'?[7,u?5:4]:n==='U20'?[u?4:3,2]:u?[3,1]:[2,0];
     h.offer={size,blanks,card:c.id,first:n==='U14'?p.selectedKeys[0]:null};
   }
 }
 function chord(g){const h=g.concert;return (h.flourish||0)*2+(h.perfect?12:0)}
 return {rows,themes,notes,begin,nextOvation,baseTurn,canCue,endable,keepers,validEnd,big,prepare,effects,pulse,support,defend,chord,lvl};
}

if(typeof module!=='undefined')module.exports=createConcert;

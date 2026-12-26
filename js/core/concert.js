'use strict';
// 奏が演奏する一枚の譜面。前奏は同じ手札を使い、シオンはプレイの解決後に応援する。
function createConcert(heroes,cards){
 const tiers={basic:[],common:[],uncommon:[],rare:[]};
 const hero={name:'鳴瀬 奏＆シオン（アナザー）',selectionName:heroes.kanade.name,kana:heroes.kanade.kana,
   skill:'クレッシェンド',max:heroes.kanade.max,color:'#68e9ff',labels:['最高消費','合いの手'],
   hint:'カナデのソロライブ。攻撃の支払額がそのターンの新記録かつ3コスト以上でクレッシェンド発動。支払額の1.5倍のエネルギーを回復。戦闘開始時に敏捷−2。影の護りは毎ターン2回まで。クレッシェンド5回で3回目が解禁。',
   initial:'lcB01 lcB02 lcB02 lcB03 lcB04 lcB04 lcB05 lcB05 lcB05 lcB06'.split(' '),
   opening:[],tiers,rares:tiers.rare};
 Object.defineProperty(heroes,'concert',{value:hero});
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
   ['U04','ひび割れた空',4,{hit:[8,11],weak:2},{hit:[3,5],weak:1}],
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
   ['R12','終わらない夜',2,{power:'echo',amount:[2,3]}]
 ];
 const upgraded=(part,up)=>Object.fromEntries(Object.entries(part).map(([k,v])=>[k,Array.isArray(v)?v[+up]:v]));
 function describe(s){
   if(s.power)return {
     guard:'影の護りで得るブロック＋'+s.amount+'。',
     voice:'声援のダメージ強化＋'+s.amount+'。',
     wall:'クレッシェンドのたびに'+s.amount+'ブロック。',
     opening:'毎ターン開始時、エネルギー＋'+s.amount+'。',
     echo:'前奏のたびに次の攻撃＋'+s.amount+'、1枚引く。'
   }[s.power];
   const out=[];
   if(s.hit)out.push((s.all?'敵全体に':'')+s.hit+'ダメージ'+(s.hits?'×'+s.hits:'')+(s.pierce?'（貫通）':''));
   if(s.block)out.push(s.block+'ブロック');
   if(s.perStep)out.push('今ターンここまでのクレッシェンド1回につき＋'+s.perStep);
   if(s.down||s.weak)out.push((s.all&&!s.hit?'敵全体に':'')+(s.down?'脱力'+s.down:'弱体'+s.weak));
   if(s.cheer)out.push('次の攻撃＋'+s.cheer);
   if(s.energy)out.push('エネルギー＋'+s.energy);
   if(s.draw)out.push(s.draw+'枚引く');
   if(s.select)out.push('選曲を追加で1回');
   if(s.exile)out.push('廃棄');
   if(s.keep)out.push('保留');
   return out.join('。')+'。';
 }
 for(const [art,[code,name,cost,score,intro]] of songs.entries()){
   const base='lc'+code,rarity=({B:'basic',C:'common',U:'uncommon',R:'rare'})[code[0]];
   tiers[rarity].push(base);
   for(const up of [false,true]){
     const id=base+(up?'+':''),part=upgraded(score,up);
     const type=part.hit?'攻撃':part.power?'パワー':'スキル',target=!!part.hit&&!part.all;
     const prelude=intro?upgraded(intro,up):null;
     cards[id]={id,code,owner:'concert',name:name+(up?'＋':''),type,cost,art,rarity,target,
       targetMode:target?'single':part.all?'area':'self',tune:{cost},score:part,prelude,
       exile:!!part.exile,keep:!!part.keep,desc:describe(part)+(prelude?' 前奏（3） '+describe(prelude):''),
       ...(up?{base}:{upgrade:base+'+'})};
   }
 }
 hero.pool=[...tiers.common,...tiers.uncommon,...tiers.rare];
 // A stage action outside the draw pile, reward pool and card triggers.
 const lastChord=Object.freeze({id:'lcLastChord',name:'ラストコード',type:'攻撃',code:'LAST',cost:9,rate:2});
 function fresh(){
   return {heat:0,beat:0,cheer:0,record:0,steps:0,guardUses:0,attacked:false,chordUsed:false,last:null};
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
   Object.assign(g.concert,{record:0,steps:0,guardUses:0,attacked:false,chordUsed:false,last:null});
   if(g.turn===1)g.dexterity-=2;
   g.energy+=power(g,'opening');
 }
 function available(g,c){
   return !!(g.concert&&!g.concert.attacked&&c?.prelude&&c.cost>=4);
 }
 function face(c){
   const s=c.prelude;
   return {...c,score:s,playingPrelude:true,target:!s.all,targetMode:s.all?'area':'single',
     desc:describe(s)+' 手札に残る。'};
 }
 // 支払額は軽減・無料化後の実費。コピーには再び支払いも拍進行も発生しない。
 function prepare(g,c,paid,prelude){
   const h=g.concert,attack=c.type==='攻撃',rise=attack&&paid>=3&&paid>h.record;
   const heat=Math.min(2,h.heat+(attack?Math.max(0,paid-1):0));
   if(attack){
     h.attacked=true;
     g.concertBoost=h.cheer;
     h.cheer=0;
   }
   return {attack,paid,prelude,heat,refund:rise?Math.floor(paid*1.5):0,start:h.beat,
     count:1+heat,selected:[],selectedKeys:[],guard:0,cheer:0,pick:null,drawn:0};
 }
 // Search from the top so tied costs preserve draw order. The prepared tail tracks known cards.
 function select(g,play){
   if(g.hand.length>=g.handLimit)return;
   let best=Infinity,slot=-1;
   for(let j=g.draw.length-1;j>=0;j--){
     const id=g.draw[j],c=cards[id];
     if(c?.type!=='攻撃'||c.unusable||c.xCost)continue;
     const cost=g.concertDrawCost(id);
     if(cost>=3&&cost>g.concert.record&&cost<=g.energy&&cost<best){best=cost;slot=j}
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
 function resolve(g,c,e){
   const s=c.score,h=g.concert,bonus=(s.perStep||0)*h.steps;
   for(const x of s.all?g.enemies:[e]){
     if(!x?.hp)continue;
     if(s.hit)for(let j=0;j<(s.hits||1)&&x.hp;j++)g.hurt(x,s.hit+bonus,!!s.pierce);
     if(s.down)g.debuff(x,'down',s.down);
     if(s.weak)g.debuff(x,'weak',s.weak);
   }
   if(s.block)g.gainBlock(s.block+bonus);
   if(s.energy)g.energy+=s.energy;
   if(s.cheer)h.cheer+=s.cheer;
   if(s.draw)g.take(s.draw,'card');
 }
 function guardLimit(g){return g.concert.steps>=5?3:2}
 function guard(g){return 1+power(g,'guard')+(g.awake==='concert0'?2:0)}
 function voice(g){return 1+power(g,'voice')+(g.awake==='concert1'?2:0)}
 function support(g,c,play){
   const h=g.concert;
   delete g.concertBoost;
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
       h.cheer+=3;
       g.gainBlock(3);
     }
   }
   if(play.prelude){
     const echo=power(g,'echo');
     if(echo){h.cheer+=echo;g.take(1,'card')}
     if(g.awake==='concert2'){g.energy+=2;g.take(1,'card')}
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
   h.last=play;
   // The last hit can clear the live state before the winning animation or a co-op replay.
   g.events.push([-1,c.id,'concertBeat',play,c.cost,c.code]);
 }
 return {beats,lastChord,fresh,begin,available,face,describe,prepare,resolve,support,guard,guardLimit,voice};
}
if(typeof module!=='undefined')module.exports=createConcert;

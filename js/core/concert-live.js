'use strict';
// 熱狂ライブ。旧譜 (lc) はセーブ・戦績で使うため、新譜 (ls) とはIDを分ける。
// カードの強化は曲の効果を、恒久デッキ内の同名枚数はシオンの応援を変える。
function createConcertLive(cards,classic){
 const styles={
   riff:{name:'速弾き',base:'毎ターン攻撃3枚目で1枚引く。',plus:'その札は今ターン1コスト軽くなる。'},
   echo:{name:'反響',base:'反響が敵全体に届く。敵が1体なら威力1.5倍。',plus:'反響中に防いだ量の半分を次ターンのブロックに。'},
   grand:{name:'大曲',base:'毎ターン最初の大曲の本奏で敵全体に追加12ダメージ。',plus:'そのとき熱狂が1戻る。'},
   fan:{name:'応援',base:'毎ターン、シオンの最初の追撃が2回発動。',plus:'毎ターン最初の防御札でも追撃。'}
 };
 // [系統, 1枚, 2枚以上, 効果]。1枚で有効。3枚目以降も通常・本奏の効果は使える。
 const supports={
   C01:['riff',3,5,'毎ターン最初の軽い攻撃の各打＋#'],
   C02:['riff',3,5,'軽い攻撃で#ブロック。毎ターン2回まで'],
   C15:['riff',1,2,'毎ターン攻撃2枚目で熱狂＋#'],
   U06:['riff',1,2,'連撃の各打＋#'],
   U07:['riff',1,2,'毎ターン軽い攻撃2枚目で#枚引く'],
   U12:['riff',3,5,'攻撃3枚目以降の各打＋#'],
   U20:['riff',1,2,'毎ターン攻撃3枚目でエネルギー＋#'],
   R14:['riff',1,2,'軽い攻撃の本奏に＋#撃。毎ターン1回'],
   R15:['riff',5,8,'毎ターン3枚目以降の攻撃で敵全体に#ダメージ'],

   C12:['echo',1,2,'毎ターン、#ブロックと反響'],
   C18:['echo',3,5,'毎ターン最初の防御札でさらに#ブロック'],
   C19:['echo',2,3,'反響が発動した次のターン、熱狂＋#'],
   U13:['echo',2,3,'反響が発動した次のターン、シオンの追撃＋#'],
   U17:['echo',2,3,'毎ターン、#ブロックと反響'],
   U24:['echo',1,2,'反響が発動した次のターン、追加で#枚引く'],
   U25:['echo',1,2,'防御札を使うたびに#ブロックと反響'],
   R09:['echo',5,8,'最初の2ターン、#ブロックと反響'],
   R17:['echo',3,5,'完全に防いで反響を返すと威力＋#。毎ターン1回'],

   C09:['grand',1,2,'開幕の熱狂＋#'],
   C10:['grand',5,8,'大曲を使うと#ブロック'],
   C11:['grand',5,8,'大曲の本奏の各打＋#'],
   U09:['grand',2,3,'全体攻撃の各打＋#'],
   U10:['grand',4,7,'熱狂3以上を持ち越したターンは大曲の各打＋#'],
   U11:['grand',1,2,'毎ターン最初の大曲で#枚引く'],
   U21:['grand',1,2,'毎ターン最初の大曲のコスト−#'],
   R01:['grand',8,12,'大曲の本奏で単体に追加#ダメージ'],
   R02:['grand',6,10,'大曲の本奏で敵全体に追加#ダメージ'],

   C13:['fan',2,3,'シオンの守り＋#'],
   C16:['fan',1,2,'戦闘開始時に追加で#枚引く'],
   C17:['fan',3,5,'毎ターン最初の追撃で#ブロック'],
   U14:['fan',3,5,'毎ターン最初の本奏で追撃の威力＋#（そのターン）'],
   U18:['fan',2,3,'シオンの追撃＋#'],
   U22:['fan',1,2,'毎ターン最初の本奏で#枚引く'],
   U23:['fan',2,3,'毎ターン、シオンの最初の守りで熱狂＋#'],
   R12:['fan',3,5,'毎ターン追撃2回目で敵全体に#ダメージと#ブロック'],
   R16:['fan',1,2,'ターン開始ごとに追撃を強化。最大＋#×3']
 };
 const powerText={
   U17:'以後、毎ターン4ブロックと反響', U18:'以後、追撃＋2', U19:'以後、本奏で4ブロック',
   U21:'以後、大曲の各打＋3', U23:'以後、シオンの守り＋2',
   U25:'以後、反響の次ターンに4ブロック',R12:'以後、毎ターン最初の本奏で追撃'
 };
 // A pair means normal / upgraded. 本奏 overrides the indicated fields, never
 // the energy, target or physical card. No modal, extra draw pile or replayed cost.
 const notes={
   B01:[1,{hit:[9,12]},{hit:[17,22],weak:1}],
   B02:[2,{hit:[18,24]},{hit:[30,38],pierce:true}],
   B03:[2,{hit:[12,16],all:true,grand:true,block:[5,7]},{hit:[20,26],block:[8,11],down:1}],
   B04:[1,{hit:[6,8]},{hit:[5,7],hits:3}],
   B05:[1,{block:[7,10]},{block:[12,16],reflect:true}],
   B06:[0,{draw:[1,2],exile:true},{draw:[2,3],energy:1}],

   C01:[0,{hit:[3,5]},{hit:[4,6],hits:2}],
   C02:[1,{hit:[3,4],hits:2,block:[3,5]},{hits:3,block:[6,9]}],
   C03:[1,{hit:[6,9],down:1},{hit:[11,15],down:2}],
   C04:[1,{hit:[8,11],weak:1},{hit:[14,18],weak:2}],
   C05:[1,{hit:[6,9],all:true},{hit:[11,15],down:1}],
   C06:[2,{hit:[16,21],pierce:true},{hit:[24,31],block:[6,9]}],
   C07:[1,{hit:[4,5],hits:2},{hits:4}],
   C08:[1,{hit:[4,6],all:true,draw:1},{hit:[8,11],draw:2}],
   C09:[2,{hit:[17,22],grand:true},{hit:[24,30],weak:1}],
   C10:[2,{hit:[12,16],block:[8,11],grand:true},{hit:[18,24],block:[13,17]}],
   C11:[2,{hit:[19,24],grand:true},{hit:[31,38]}],
   C12:[1,{block:[7,10],reflect:true},{block:[12,16]}],
   C13:[1,{block:[5,8],draw:1},{block:[9,13],draw:2}],
   C14:[1,{block:[6,9],all:true,down:1},{block:[10,14],down:2}],
   C15:[0,{cheer:[3,5],exile:true},{cheer:[5,7],draw:1}],
   C16:[1,{draw:[2,3]},{draw:[3,4],energy:1}],
   C17:[0,{block:[3,5],energy:1,exile:true},{block:[8,11],energy:1,draw:1}],
   C18:[2,{block:[14,18],reflect:true,keep:true},{block:[21,26]}],
   C19:[1,{block:[6,8],next:[3,5]},{block:[10,13],next:[7,9]}],

   U04:[2,{hit:[15,20],pierce:true,weak:2},{hit:[23,29],allWeak:2}],
   U06:[1,{hit:[3,5],hits:2,cheer:2},{hits:3,cheer:[4,5]}],
   U07:[1,{hit:[6,9],draw:1},{hit:[10,14],draw:2}],
   U09:[2,{hit:[6,8],all:true,hits:2,grand:true},{hits:3}],
   U10:[2,{hit:[16,21],grand:true,perHeat:[2,3]},{hit:[24,31],perHeat:[3,4]}],
   U11:[2,{hit:[11,15],all:true,down:1,grand:true},{hit:[18,23],down:2}],
   U12:[1,{hit:[2,3],hits:3},{hit:[3,4],hits:5}],
   U13:[1,{block:[8,11],reflect:true},{block:[14,18],next:4}],
   U14:[1,{block:[6,9],cheer:3},{block:[10,14],cheer:6,draw:1}],
   U15:[0,{all:true,weak:[1,2],exile:true},{down:1,draw:1}],
   U17:[1,{block:[6,10]},{block:[12,16],reflect:true}],
   U18:[1,{cheer:[3,5]},{cheer:[6,8],draw:1}],
   U19:[1,{block:[7,11]},{block:[13,18]}],
   U20:[0,{draw:[1,2],exile:true},{energy:1,draw:[2,3]}],
   U21:[1,{draw:[1,2]},{draw:[2,3],cheer:4}],
   U22:[0,{cheer:[2,3],block:[4,7],exile:true},{cheer:[5,7],block:[8,12]}],
   U23:[1,{block:[5,8]},{block:[10,14],draw:1}],
   U24:[1,{block:[5,8],next:[6,8]},{block:[9,12],next:[10,14],draw:1}],
   U25:[1,{block:[6,9],reflect:true},{block:[13,18]}],

   R01:[3,{hit:[35,44],grand:true,weak:2},{hit:[55,70],pierce:true}],
   R02:[3,{all:true,hit:[21,27],block:[10,14],grand:true},{hit:[33,42],block:[17,22]}],
   R03:[2,{hit:[17,22],grand:true,perFull:[4,5]},{hit:[28,35],perFull:[6,8]}],
   R09:[2,{block:[19,26],reflect:true,exile:true},{block:[30,40],all:true,down:2}],
   R10:[0,{energy:1,draw:[1,2],exile:true},{energy:2,draw:[2,3]}],
   R12:[1,{draw:[1,2]},{draw:[2,3],block:7}],
   R13:[1,{block:[6,10],draw:2,exile:true},{energy:2,draw:[3,4]}],
   R14:[1,{hit:[3,4],hits:3},{hits:5,draw:1}],
   R15:[2,{hit:[4,5],hits:3,perAttack:1},{hit:[5,6],hits:4,perAttack:2}],
   R16:[1,{all:true,block:[10,14],down:1},{block:[16,21],down:2,cheer:5}],
   R17:[2,{block:[16,21],reflect:true,keep:true},{block:[24,31],next:8}],
   R18:[2,{hit:[13,17],all:true,grand:true,block:6},{hit:[18,24],reflect:true,block:12}],
   R19:[3,{hit:[22,29],all:true,keep:true,grand:true,duet:true},{hits:2}]
 };
 const levels=(part,up)=>Object.fromEntries(Object.entries(part).map(([k,v])=>[k,Array.isArray(v)?v[+up]:v]));
 const supportText=(code,n=1,compare=false)=>{
   const d=supports[code];
   return d?d[3].replaceAll('#',compare&&n===2?d[1]+'→'+d[2]:d[Math.min(2,n)]):'';
 };
 function describe(s,code){
   const out=[];
   if(s.hit)out.push((s.all?'敵全体に':'')+s.hit+'ダメージ'+(s.hits?'×'+s.hits:'')+(s.pierce?'（貫通）':''));
   if(s.perHeat)out.push('使用前の熱狂1ごとに＋'+s.perHeat);
   if(s.perFull)out.push('この戦闘の本奏1回ごとに＋'+s.perFull);
   if(s.perAttack)out.push('このターンの攻撃1枚ごとに各打＋'+s.perAttack);
   if(s.block)out.push(s.block+'ブロック');
   if(s.reflect)out.push('反響');
   if(s.next)out.push('次ターンに'+s.next+'ブロック');
   if(s.allWeak)out.push('敵全体に弱体'+s.allWeak);
   else if(s.weak)out.push((s.all&&!s.hit?'敵全体に':'')+'弱体'+s.weak);
   if(s.down)out.push((s.all&&!s.hit?'敵全体に':'')+'脱力'+s.down);
   if(s.cheer)out.push('次の攻撃＋'+s.cheer);
   if(s.draw)out.push(s.draw+'枚引く');
   if(s.energy)out.push('エネルギー＋'+s.energy);
   if(powerText[code])out.push(powerText[code]);
   if(s.keep)out.push('保留');
   if(s.exile)out.push('廃棄');
   return out.length?out.join('。')+'。':'';
 }
 const tiers={basic:[],common:[],uncommon:[],rare:[]};
 function add(code,name,cost,normal,full,special=false){
   const old=cards['lc'+code],id0=(special?'amane_':'')+'ls'+code;
   if(!special)tiers[old.rarity].push(id0);
   for(const up of [false,true]){
     const id=id0+(up?'+':''),score=levels(normal,up),solo=levels({...normal,...full},up);
     const family=supports[code]?.[0],target=!!score.hit&&!score.all;
     const type=score.hit?'攻撃':powerText[code]?'パワー':'スキル';
     const baseText=describe(score,code),fullText=describe(solo,code);
     cards[id]={id,name:name+(up?'＋':''),owner:'concert',liveSong:true,code,score,solo,baseText,fullText,
       type,cost,art:old.art,rarity:old.rarity,customArt:old.customArt,target,targetMode:target?'single':score.all?'area':'self',
       cueLevel:code==='B01'?3:cost,soloLevel:score.grand?(cost===3?9:8):score.hit?6:4,
       ...(powerText[code]?{powerText:powerText[code]}:{}),
       tune:{cost},exile:!!score.exile,keep:!!score.keep,grand:!!score.grand,family,theme:styles[family]?.name,
       desc:baseText+' 本奏　'+fullText+(family?' デッキ応援　'+supportText(code)+'。':''),
       ...(special?{origin:'lsB01'}:{}),...(up?{base:id0}:{upgrade:id0+'+'})};
   }
 }
 for(const [code,[cost,normal,full]] of Object.entries(notes))add(code,cards['lc'+code].name,cost,normal,full);
 add('B01','銀盤の重低音',1,{hit:[12,16],draw:1},{hit:[20,26],draw:2},true);
 const hero={...classic,skill:'熱狂ライブ',labels:['本奏','ラストコード'],
   hint:'熱狂3以上で自動的に本奏。「温存」で次の1枚だけ通常に。シオンの応援はデッキに入れるだけ。本奏2回でラストコードを解禁、5回で最大。',
   initial:classic.initial.map(id=>'ls'+id.slice(2)),tiers,rares:tiers.rare,pool:[...tiers.common,...tiers.uncommon,...tiers.rare]};
 const heatCost=3,heatCap=6,chordCap=5;
 const bounded=n=>Math.min(heatCap,n);
 // Only the permanent deck enters this census. A forged or upgraded card
 // retains its code, and duplicates can improve a passive but never its set.
 function profile(deck){
   const copies={},counts=Object.fromEntries(Object.keys(styles).map(k=>[k,0])),mods={};
   for(const id of deck){
     const c=cards[id];
     if(!c?.liveSong||!c.family)continue;
     if(!copies[c.code])counts[c.family]++;
     const n=copies[c.code]=(copies[c.code]||0)+1;
     mods[c.code]=supports[c.code][Math.min(n,2)];
   }
   return {copies,counts,mods};
 }
 function offer(deck,c){
   if(!c?.liveSong||!c.family)return null;
   const {copies,counts}=profile(deck),n=copies[c.code]||0,before=counts[c.family],after=before+Number(!n);
   return {n,before,after,effect:supportText(c.code,n+1),unlock:after>before&&(after===3||after===5)?styles[c.family][after===3?'base':'plus']:''};
 }
 function fresh(g){
   const roster=profile(g.deck);
   return {live:true,...roster,heat:bounded(heatCost+(roster.mods.C09||0)),chord:0,totalFull:0,cheer:0,nextBlock:0,reflect:false,echoed:0};
 }
 function migrate(h){
   if(typeof h.reflect==='boolean')return;
   // Keep the current block and the original battle roster. The three
   // former echo-only passives now grant block on their next trigger.
   h.reflect=h.reflect>0;
   for(const code of ['C12','U17','U25']){
     const n=h.copies[code];
     if(n)h.mods[code]=supports[code][Math.min(n,2)];
   }
 }
 function power(g,code){
   return g.activePowers.reduce((n,id)=>n+Number(!!cards[id]?.liveSong&&cards[id].code===code),0);
 }
 function begin(g){
   const h=g.concert,m=h.mods,echo=h.echoed,opening=g.turn===1,early=g.turn<=2?m.R09||0:0;
   const echoBlock=early+(m.C12||0)+(m.U17||0)+4*power(g,'U17');
   const guard=h.nextBlock+echoBlock+(echo?4*power(g,'U25'):0)+(h.counts.echo>=5?Math.floor(echo/2):0);
   Object.assign(h,{
     carried:!opening&&h.heat>=heatCost,attacks:0,lights:0,defenses:0,fulls:0,grands:0,fullGrands:0,fullLights:0,
     follows:0,guards:0,followBuff:(echo?m.U13||0:0)+Math.min(g.turn,3)*(m.R16||0),
     listening:false,echoed:0,perfectEcho:false,nextBlock:0,last:null,
     reflect:echoBlock>0,
     extraDraw:(opening?m.C16||0:0)+(echo?m.U24||0:0)
   });
   if(echo)h.heat=bounded(h.heat+(m.C19||0));
   if(guard)g.gainBlock(guard,false);
 }
 function discount(h,c){return c?.liveSong&&c.grand&&!h.grands?h.mods.U21||0:0}
 const canFull=(h,c)=>!!(h?.live&&c?.liveSong&&h.heat>=heatCost);
 // Hand predictions and resolution use exactly the same pre-payment state.
 // Nothing here depends on the number of targets, repeated hits or copies.
 function plan(g,c,full=false){
   const h=g.concert,m=h.mods,sets=h.counts,s=c.liveSong?{...(full?c.solo:c.score)}:null;
   const attack=c.type==='攻撃',light=attack&&(cards[c.raw]?.cost??c.cost)<=1,defense=!attack&&!!(s?.block||c.tune?.block||c.bonusBlock);
   const first=full&&!h.fulls,grand=!!c.grand,big=grand&&full,firstBig=big&&!h.fullGrands&&sets.grand>=3;
   const third=attack&&h.attacks===2,firstGuard=!attack&&!h.guards;
   const heat=bounded(h.heat-(full?heatCost:0)+1+(firstBig&&sets.grand>=5?1:0)+
     (attack&&h.attacks===1?m.C15||0:0)+(firstGuard?m.U23||0:0));
   const hits=(s?.hits||1)+(light&&full&&!h.fullLights?m.R14||0:0);
   const boost=attack?h.cheer+(light&&!h.lights?m.C01||0:0)+(hits>1?m.U06||0:0)+
     (h.attacks>=2?m.U12||0:0)+(big?m.C11||0:0)+(s?.all?m.U09||0:0)+
     (grand?3*power(g,'U21')+(h.carried?m.U10||0:0):0):0;
   if(s?.hit){
     s.hit+=(s.perHeat||0)*h.heat+(s.perFull||0)*h.totalFull+(s.perAttack||0)*h.attacks;
     if(hits>1)s.hits=hits;
     delete s.perHeat;delete s.perFull;delete s.perAttack;
   }
   const followBuff=h.followBuff+(first?m.U14||0:0);
   let times=Number(attack||defense&&!h.defenses&&sets.fan>=5)+(first?power(g,'R12'):0);
   const firstFollow=times>0&&!h.follows;
   if(firstFollow&&sets.fan>=3)times++;
   const encore=h.follows<2&&h.follows+times>=2?m.R12||0:0;
   const follow=times?2+(m.U18||0)+2*power(g,'U18')+followBuff+(g.awake==='concert1'?3:0):0;
   const guard=attack?0:2+(m.C13||0)+2*power(g,'U23')+(g.awake==='concert0'?4:0);
   const echoBlock=defense?m.U25||0:0;
   const block=guard+echoBlock+encore+(firstFollow?m.C17||0:0)+(light&&h.lights<2?m.C02||0:0)+
     (defense&&!h.defenses?m.C18||0:0)+(grand?m.C10||0:0)+(full?4*power(g,'U19')+(g.bossPower==='FORTISSIMO'?3:0):0);
   const draw=(light&&h.lights===1?m.U07||0:0)+(grand&&!h.grands?m.U11||0:0)+
     (first?(m.U22||0)+Number(g.awake==='concert2'):0);
   const energy=(third?m.U20||0:0)+Number(first&&g.awake==='concert2');
   const area=encore+(firstBig?12:0)+(big?m.R02||0:0)+(attack&&h.attacks>=2?m.R15||0:0);
   return {attack,light,defense,full,grand,firstBig,heat,score:s,boost,block,guard,draw,energy,area,
     follow,times,followBuff,extra:big?m.R01||0:0,reflect:!!s?.reflect||echoBlock>0,riff:third&&sets.riff>=3};
 }
 function prepare(g,c,paid,prelude,i,mode){
   const h=g.concert,p=plan(g,c,mode==='full');
   if(p.full)h.heat-=heatCost;
   if(p.attack){g.concertBoost=p.boost;h.cheer=0}
   return {...p,paid,target:g.target};
 }
 function resolve(g,c,e,p){
   const s=p.score,h=g.concert;
   for(const x of s.all?g.enemies:[e]){
     if(!x?.hp)continue;
     if(s.hit)for(let j=0;j<(s.hits||1)&&x.hp;j++)g.hurt(x,s.hit,!!s.pierce);
     if(s.down)g.debuff(x,'down',s.down);
     if(s.weak&&!s.allWeak)g.debuff(x,'weak',s.weak);
   }
   if(s.allWeak)for(const x of g.enemies)if(x.hp)g.debuff(x,'weak',s.allWeak);
   if(s.block)g.gainBlock(s.block);
   if(s.next)h.nextBlock+=s.next;
   if(s.energy)g.energy+=s.energy;
   if(s.cheer)h.cheer+=s.cheer;
   if(s.draw)g.take(s.draw,'card');
 }
 function support(g,c,p){
   const h=g.concert;
   delete g.concertBoost;
   h.attacks+=Number(p.attack);h.lights+=Number(p.light);h.defenses+=Number(p.defense);
   h.grands+=Number(p.grand);h.guards+=Number(!p.attack);
   h.heat=p.heat;h.followBuff=p.followBuff;
   if(p.reflect)h.reflect=true;
   if(p.full){
     h.fulls++;h.totalFull++;h.chord=Math.min(chordCap,h.chord+1);
     h.fullGrands+=Number(p.grand);h.fullLights+=Number(p.light);g.stats.highNote++;
     if(g.bossPower==='FORTISSIMO'){g.gainStrength(3);g.events.push([-1,'筋力＋3','strength'])}
   }
   if(p.block)g.gainBlock(p.block,false);
   g.energy+=p.energy;
   const serial=g.cardSerial;
   if(p.riff){
     g.take(1,'card');
     const i=g.handKeys.findIndex(key=>key>serial);
     if(i>=0&&h.counts.riff>=5)g.discounts[i]=(g.discounts[i]||0)+1;
   }
   if(p.draw)g.take(p.draw,'card');
   const strike=n=>{
     const foe=g.enemies[p.target]?.hp?g.enemies[p.target]:g.enemies.find(e=>e.hp);
     if(foe)g.hurt(foe,n,false,'effect');
   };
   if(p.extra)strike(p.extra);
   for(let i=0;i<p.times;i++)strike(p.follow);
   h.follows+=p.times;
   if(p.area)for(const e of g.enemies)if(e.hp)g.hurt(e,p.area,false,'effect');
   // 本奏の演出は曲の種類で選ぶ。コスト軽減は演出に影響しない。
   const level=p.full?c.soloLevel:c.cueLevel??c.cost;
   const drawn=g.handKeys.filter(key=>key>serial);
   const play={live:true,full:p.full,attack:p.attack,paid:p.paid,level,all:!!p.score?.all,
     heat:Math.floor(h.heat/3),remaining:h.heat,chord:h.chord,start:p.attack?2:0,count:1,
     guard:g.blockGain(p.block,false),cheer:p.follow,times:p.times,area:p.area,selected:[],selectedKeys:[],
     drawn:drawn.length,...(drawn.length?{drawKey:drawn[0]}:{})};
   h.last=play;g.events.push([-1,c.id,'concertBeat',play,level,c.code]);
 }
 function defend(g,e,attack,blocked){
   const h=g.concert;
   if(!h.listening||!blocked||!h.reflect||!e.hp)return;
   // Block was already spent by takeHit. Echo applies to the whole turn,
   // so each hit reflects only what that hit actually blocked.
   h.echoed+=blocked;
   let hit=blocked;
   if(attack===blocked&&!h.perfectEcho){hit+=h.mods.R17||0;h.perfectEcho=true}
   const foes=h.counts.echo>=3?g.enemies.filter(x=>x.hp):[e];
   if(h.counts.echo>=3&&foes.length===1)hit=Math.floor(hit*1.5);
   g.reflectBlock(foes,hit);
 }
 const chords=[null,null,[18,0],[36,0],[48,12],[70,20]];
 function chordInfo(n,sector=1){
   const charge=Math.min(chordCap,n),[damage,follow]=chords[charge]||[0,0];
   const scale=Math.max(1,Math.min(3,sector));
   return {charge,damage:damage*scale,follow:follow*scale,total:(damage+follow)*scale};
 }
 function lastChord(g,skill){
   const h=g.concert,{charge,damage,follow}=chordInfo(h.chord,g.sector);
   h.chord=0;g.stats.beats++;
   const play={live:true,chord:charge,attack:true,all:true,paid:0,level:9,count:0,heat:2,damage,follow};
   g.events=[[-1,skill.id,'concertFinal',play,play.level,skill.code]];
   g.breakdown=[];
   if(g.coop)g.direct={};
   for(const foe of g.enemies.filter(e=>e.hp)){
     g.hurt(foe,damage);
     if(follow&&foe.hp)g.hurt(foe,follow,false,'effect');
   }
   delete g.direct;
   g.syncAilments();g.check();
   return true;
 }
 return {hero,styles,supports,powerText,supportText,describe,profile,offer,heatCost,heatCap,chordCap,fresh,migrate,begin,discount,canFull,
   plan,prepare,resolve,support,defend,chordInfo,lastChord};
}
if(typeof module!=='undefined')module.exports=createConcertLive;

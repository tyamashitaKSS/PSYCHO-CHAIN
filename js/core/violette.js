'use strict';
function createViolette(heroes,cards){
 const suits=['♠','♥','♦','♣'], ranks=['7','8','9','10','J','Q','K','A'];
 const tiers={basic:[],common:[],uncommon:[],rare:[]};
 // Stable numeric IDs are shared by saves, replays and the card catalogue.
 function card(vId,name,face,tier,kind,price,desc,flags=''){
   const root='vt'+vId,rarity=({B:'basic',C:'common',U:'uncommon',R:'rare',G:'generated',L:'legacy'})[tier];
   tiers[rarity]?.push(root);
   const vRank=face?ranks.indexOf(face.slice(1))+7:null,vSuit=face?.[0],target=kind==='攻'||kind==='敵';
   for(const up of [false,true]){
     const id=root+(up?'+':''),cost=Number(String(price)[+up]??price);
     const exile=flags.includes('x')||!up&&flags.includes('e'),keep=flags.includes('k')||up&&flags.includes('h'),ethereal=!up&&flags.includes('j');
     cards[id]={id,name:name+(up?'＋':''),owner:'violette',vId,vRank,vSuit,rarity,art:0,artIndex:vId,
       type:kind==='攻'||kind==='全'?'攻撃':kind==='力'?'パワー':'スキル',cost,tune:{cost},
       target,targetMode:target?'single':kind==='全'?'area':'self',keep,exile,ethereal,
       desc:desc.replace(/\[(.*?)\|(.*?)\]/g,(_,a,b)=>up?b:a)+(keep?'保留。':'')+(exile?'廃棄。':'')+(ethereal?'エセリアル。':''),
       ...(up?{base:root}:tier==='G'?{}:{upgrade:root+'+'})};
   }
 }
 card(0,'銀刺突','♠7','B','攻',1,'[7|10]ダメージ。');
 card(1,'煙幕','♣8','B','技',1,'[7|10]ブロック。');
 card(2,'早業','','B','技',0,'[|1枚引く。]次に使う数字のある札をもう1枚分記録する。');
 card(3,'犯行声明','♥J','B','技',1,'敵全体に弱体[1|2]。次に成立するすべての役のダメージ＋[10|15]。');
 card(54,'追撃','♠9','B','攻',1,'[4|7]ダメージ。《スペードの9》を生成。');
 card(55,'華麗な回避','♦10','B','技',1,'5ブロック。[1|2]枚引く。');
 card(4,'銀の切っ先','♠7','C','攻',1,'[7|10]ダメージ。記録に7があれば《スペードの7》を生成。');
 card(5,'マーキング','♦7','C','技',0,'[1|2]枚引き、引いた札の数字を7に変更。');
 card(6,'影踏み','♣7','C','技',1,'[7|10]ブロック。新たに役が成立すれば追加7ブロック。');
 card(7,'七の字斬り','♠7','U','攻',1,'[5|7]ダメージを2回。手札1枚の数字を7に変更できる。');
 card(8,'共犯者','♣7','U','力',1,'ワンペアとツーペアのダメージ＋[5|8]。');
 card(9,'仕組まれた幸運','♠7','R','力',21,'毎ターン最初の7をもう1枚記録する。');
 card(10,'燕尾返し','♣8','C','技',1,'[6|9]ブロック。《クラブの9》を生成。');
 card(11,'袖口の針','♠8','C','攻',1,'[6|9]ダメージ。記録に7か9があれば[6|9]ブロック。');
 card(12,'目くらまし','♥8','C','攻',1,'[8|11]ダメージ。新たに役が成立すれば敵全体に脱力[1|2]。');
 card(13,'雲隠れ','♣8','U','技',1,'[7|10]ブロック。クラブの7[か|と]9を生成。');
 card(14,'二重の偽名','♦8','U','力',1,'ツーペア成立時、ペアと同じ数字を1枚引く。[|このターンそのコスト－1。]');
 card(15,'幻影の舞踏会','♥8','R','力',21,'♥使用時、手札の他のスート1枚をランダムに♥に変更。');
 card(16,'屋根伝い','♠9','C','攻',1,'[7|10]ダメージ。山札から9を1枚引く。');
 card(17,'九歩目の跳躍','♦9','C','技',0,'1枚引き、その数字を記録中の数字に変更できる。','e');
 card(18,'数字のトリック','','C','技',0,'手札1枚を好きな数字に変更。','e');
 card(19,'助走','♠9','U','攻',1,'[8|12]ダメージ。《スペードの9》を2枚生成。','x');
 card(20,'裏路地の地図','♣9','U','力',10,'1つ抜けた連番でもストレート・ストレートフラッシュ成立。ストレート成立時、エネルギー＋1、1枚引く。');
 card(21,'屋上の近道','♦9','C','技',10,'2枚引き、両方を好きな同じ数字に変更。','x');
 card(22,'十字斬り','♠10','C','全',1,'敵全体に[6|9]ダメージ。《スペードの10》を生成。');
 card(23,'時計塔の陰','♣10','C','技',1,'[6|9]ブロック。1枚引く。');
 card(24,'針の重なる刻','♠10','U','攻',2,'[8|10]ダメージを2回。記録中の10の数だけ攻撃回数追加。');
 card(26,'コンセンサス','♦10','U','技',1,'次ターンの通常ドロー前、山札から[2|3]枚選び手札に加える。','x');
 card(28,'パリィ','♣10','U','技',10,'クラブのJ、Q、K、Aを1枚ずつ生成。','x');
 card(56,'愛の一撃','♥10','R','敵',1,'弱体3と脱力3。《ハートのA》[|＋]を生成。');
 card(29,'ハートの従者','♥J','C','技',0,'1枚引く。《ハートのJ》を[1|2]枚生成。','x');
 card(30,'鍵穴突き','♠J','C','攻',1,'[10|14]ダメージ。敵が弱体状態なら《スペードのJ》を2枚生成。');
 card(31,'偽の招待状','♦J','U','技',1,'10ブロック。山札から[Qを1枚引く。なければ♦Qを生成。|QとKを各1枚引く。足りない分は♦Q・♦Kを生成。]');
 card(32,'共謀者','♦J','U','攻',1,'[10|14]ダメージ。直前の札の数字とスートを2枚分記録。記録が空なら自身を2枚分記録。');
 card(33,'最後の一色','♥J','U','敵',1,'記録中のスートをすべて♥に変更。弱体[2|3]。《ハートのJ》を[1|2]枚生成。');
 card(34,'贋作師の署名','','R','技',10,'2枚引く。手札1枚を選び、数字のある手札すべてをその数字に変更。','x');
 card(35,'紋章の偽造','','R','技',10,'2枚引く。スートを1種類選び、スートのある手札すべてをそのスートに変更。','x');
 card(36,'視線泥棒','♥Q','C','攻',1,'[10|14]ダメージ。《ハートのQ》を1枚生成。');
 card(37,'仮面舞踏会','♥Q','C','技',1,'[8|12]ブロック。2枚引き、引いた札のスートを♥に変更。');
 card(38,'宝石の選別','♦Q','R','技',0,'《ダイヤのQ》を1枚、《ダイヤのA》を3枚生成。[|エネルギー＋1。]','x');
 card(39,'お揃いの仮面','♥Q','U','全',1,'敵全体に[10|14]ダメージ。手札のスートをすべて♥に変更。');
 card(40,'単色の美学','♥Q','U','力',10,'この戦闘中、フラッシュ系5役は5枚中4枚が同じスートでも成立する。');
 card(41,'女王の特権','♥Q','R','技',10,'♥10・♥J・♥K・♥Aをこの順に1枚ずつ生成。','x');
 card(42,'チェックメイト','♠K','C','攻',2,'[16|21]ダメージ。この札で新たに成立した役1種類につき、同じ敵にもう1回攻撃。');
 card(43,'王の身代わり','♣K','C','技',1,'[10|14]ブロック。《クラブのQ》と《クラブのA》を1枚ずつ生成。');
 card(44,'影武者','♠K','U','攻',1,'[12|16]ダメージ。自身を2枚分記録。《スペードのK》を1枚生成。');
 card(45,'三人目の影','♠K','U','力',10,'ワンペアが成立するたび、最後の札をもう1枚記録。');
 card(46,'王冠の持ち主','♠K','R','力',21,'攻撃カードを使うたび、その札をもう1枚分記録する。');
 card(47,'キングメーカー','♠K','R','技',10,'記録中の札をすべて♠Kに変更。自身も♠Kとして記録。','x');
 card(48,'白銀の一閃','♠A','C','攻',1,'[12|16]ダメージ。記録の5枚目なら威力3倍。');
 card(49,'五枚目の盾','♣A','C','技',0,'[8|12]ブロック。記録の5枚目なら獲得量3倍。','kx');
 card(50,'最後の一歩','♣A','U','技',1,'[10|14]ブロック。この札で役が1回発動するごとに追加で[10|14]ブロック。');
 card(51,'隠しポケット','♦A','U','技',0,'[2|3]枚引き、引いた札の数字をAに変更。','x');
 card(52,'世紀の大泥棒','♦A','R','力',21,'すべての役のダメージを2倍にする。');
 card(57,'切札','♠A','R','技',1,'記録を♠10 ♠J ♠Q ♠Kに書き換え、♠Aでロイヤル成立。','xh');
 card(53,'完全犯罪','','R','技',2,'次に新たに成立するすべての役を各[2|3]回発動。','x');
 card(58,'レッドジョーカー','','R','技',0,'記録のたびに最適な札に変化。新たな役1種類ごとに、記録中の赤JK1枚につき1枚引き、エネルギー＋1。','j');
 card(59,'ブラックジョーカー','','R','技',0,'記録のたびに最適な札に変化。記録中の黒JK1枚ごとに役ダメージを2倍にする。','j');
 // Removed rewards remain readable in existing decks.
 card(25,'時計の逆回転','','L','技',0,'直前の記録を取り除き、[1|2]枚引く。','x');
 card(27,'零時の鐘','♣10','L','力',21,'ストレート系のダメージ＋10。山札からAを1枚引く。');
 for(const [n,r] of [7,9,10].entries())card(60+n,'スペードの'+r,'♠'+r,'G','攻',0,'4ダメージ。','kx');
 for(const [n,r] of [7,9,'J','Q','K'].entries())card(63+n,'クラブの'+r,'♣'+r,'G','技',0,[4,4,5,6,7][n]+'ブロック。','kx');
 card(68,'ハートのA','♥A','G','攻',0,'[20|30]ダメージ。');
 card(69,'ハートのJ','♥J','G','敵',0,'弱体1と脱力1。','kx');
 card(70,'ダイヤのA','♦A','G','技',0,'2枚引く。','kx');
 card(71,'スペードのJ','♠J','G','攻',0,'4ダメージ。','kx');
 card(72,'ダイヤのQ','♦Q','G','技',0,'1枚引く。','kx');
 card(73,'ダイヤのK','♦K','G','技',0,'1枚引く。','kx');
 card(74,'ハートのQ','♥Q','G','敵',0,'弱体2と脱力1。','kx');
 card(75,'ハートの10','♥10','G','敵',0,'脱力1。','kx');
 card(76,'ハートのK','♥K','G','敵',0,'弱体2と脱力2。','kx');
 card(77,'クラブのA','♣A','G','技',0,'8ブロック。','kx');
 card(78,'スペードのK','♠K','G','攻',0,'4ダメージ。','kx');
 heroes.violette={name:'銀城 菫',kana:'ぎんじょう すみれ',skill:'ポーカー＆トリック',color:'#c8aaff',max:60,
   hint:'札の数字とスートで役を揃え、敵全体を攻撃。トリックで手札や記録を書き換える。戦闘開始時に敏捷−3。',
   initial:[0,0,0,1,1,1,2,3,54,55].map(i=>'vt'+i),opening:['vt0','vt54','vt1','vt55','vt3'],
   tiers,pool:[...tiers.common,...tiers.uncommon,...tiers.rare],rares:tiers.rare,labels:['記録枚数','役発動']};
 const names='ワンペア ツーペア スリーカード ストレート フラッシュ フルハウス フォーカード ストレートフラッシュ ロイヤルストレートフラッシュ ファイブカード フラッシュハウス フラッシュファイブ'.split(' ');
 const bases=[6,9,12,18,15,10,18,25,60,28,30,50];
 const ids=names.map((_,i)=>i);
 const jokerCount=(record,color)=>record.reduce((n,x)=>n+Number(x.joker===color),0);
 const damage=(i,v,record=v?.record??[])=>(bases[i]+(v?.bonus?.[i]||0)+(v?.noticeBonus||0))*(1+(v?.master||0))*2**jokerCount(record,'black');
 function fresh(){
   return {record:[],fired:[],mask:{},bonus:ids.map(()=>0),noticeBonus:0,serial:0,fx:[],pending:[],carry:[]};
 }
 function roles(record,gap=false,fourFlush=false){
   const nums=record.map(x=>x.r),unique=[...new Set(nums)];
   const [a=0,b=0]=unique.map(n=>nums.filter(x=>x===n).length).sort((x,y)=>y-x);
   const straight=unique.length===5&&Math.max(...nums)-Math.min(...nums)<=4+Number(!!gap);
   const flush=nums.length===5&&(fourFlush
     ?suits.some(s=>record.filter(x=>x.s===s).length>=4)
     :record.every(x=>x.s===record[0].s));
   const house=a===3&&b===2;
   const has=[a>=2,b>=2,a>=3,straight,flush,house,a>=4,straight&&flush,straight&&flush&&Math.min(...nums)===10,a===5,flush&&house,flush&&a===5];
   return ids.filter(i=>has[i]);
 }
 const face=x=>x?x.s+ranks[x.r-7]:'';
 function value(g,c,key){
   if(!c?.vRank)return null;
   const edit=g.violette?.mask[key];
   return {r:edit?.r??c.vRank,s:edit?.s??c.vSuit};
 }
 function edit(g,key,patch){
   const v=g.violette;
   if(cards[g.hand[g.handKeys.indexOf(key)]]?.vRank)v.mask[key]={...v.mask[key],...patch};
 }
 function begin(g){
   const v=g.violette;
   v.seven=false;v.fx=[];
   v.mask={};
   v.carry.forEach((x,j)=>{if(x&&g.handKeys[j]!=null)v.mask[g.handKeys[j]]=x});
   v.carry=[];
   if(g.turn===1&&g.awake==='violette1')v.bonus.fill(2);
   if(g.turn===1&&g.awake==='violette0')g.give('vt58');
   if(g.bossPower==='TRICKSTER')g.give('vt2');
   if(v.consensus){
     const count=Math.min(v.consensus,g.draw.length,g.handLimit-g.hand.length);
     v.consensus=0;
     if(count>0){
       v.pending.push({kind:'search',count});
       return true;
     }
   }
   return false;
 }
 function fetch(g,j){
   if(j<0||j>=g.draw.length)return;
   const d=g.draw.length-j;
   if(d<=g.prepared.length)g.prepared.splice(-d,1);
   g.give(g.draw.splice(j,1)[0]);
 }
 function action(g,arg){
   const v=g.violette,q=v?.pending[0];
   if(!q||g.phase!=='battle'||!Array.isArray(arg)||arg.length!==2||arg[0]!==q.kind)return false;
   const k=arg[1];
   if(q.kind==='search'){
     if(!Number.isInteger(k)||k<0||k>=g.draw.length)return false;
     const slot=g.hand.length;
     fetch(g,k);
     if(g.hand.length>slot)g.railSelected(slot);
     if(--q.count&&g.draw.length&&g.hand.length<g.handLimit)return true;
     v.pending.shift();
     g.vContinue();
   }else if(q.kind==='keep'){
     if(!g.handKeys.includes(k))return false;
     g.retained.push(k);v.pending.shift();
   }else{
     if(!q.choices.includes(k))return false;
     if(q.kind==='suit'){
       for(const key of q.keys)edit(g,key,{s:suits[k]});
     }else if(k)for(const key of q.keys)edit(g,key,{r:k});
     v.pending.shift();
   }
   return true;
 }
 function all(g,n,kind='effect'){for(const e of g.enemies)if(e.hp)g.hurt(e,n,false,kind)}
 function debuff(g,k,n){for(const e of g.enemies)if(e.hp)g.debuff(e,k,n)}
 // Pure scoring, shared by Joker candidates and actual records.
 function additions(v,rec){return roles(rec,v.gap,v.fourFlush).filter(i=>!v.fired.includes(i))}
 // The incoming face is fixed for this candidate. Reassign earlier wilds together.
 function resolveWilds(v,x){
   const rec=v.record.concat({...x}),wild=[];
   v.record.forEach((card,i)=>{if(card.joker)wild.push(i)});
   if(!wild.length)return rec;
   // Match the majority even when the incoming card is the one off-suit card.
   const fixed=v.record.filter(card=>!card.joker).concat(x);
   const suit=[x.s,...suits].find(s=>fixed.filter(card=>card.s!==s).length<=(v.fourFlush?1:0));
   for(const i of wild)rec[i]={...rec[i],s:suit??rec[i].s};
   const score=()=>additions(v,rec).reduce((sum,i)=>sum+damage(i,v,rec),0);
   let best=rec.slice(),high=score();
   // All permutations of the same ranks score equally.
   function assign(pos,min){
     if(pos===wild.length){
       const n=score();
       if(n>high){best=rec.slice();high=n}
       return;
     }
     const i=wild[pos];
     for(let r=min;r<=14;r++){
       rec[i]={...rec[i],r};
       assign(pos+1,r);
     }
   }
   assign(0,7);
   return best;
 }
 function joker(g,black,key){
   const v=g.violette,hand=g.hand.map((id,j)=>g.handKeys[j]!==key&&value(g,cards[id],g.handKeys[j])).filter(Boolean);
   const candidates=suits.flatMap(s=>ranks.map((_,j)=>{
     const x={s,r:j+7};
     // Resolve duplicate records on isolated state. No draws, targets or RNG.
     const trial={...v,record:v.record.slice(),fired:v.fired.slice(),fx:[],alias:0};
     record({violette:trial,stats:{suits:0,poker:0},enemies:[]},{...x,joker:black?'black':'red'},{trial:true});
     return {x,rec:trial.record,list:trial.fired,now:trial.fx.reduce((sum,f)=>sum+f.n,0)};
   }));
   const best=Math.max(...candidates.map(c=>c.now));
   let winner,high=-1;
   for(const {x,rec,list,now} of candidates){
     if(now!==best)continue;
     // Only combinations up to the current five-card boundary matter.
     let future=0;
     function extend(start){
       if(rec.length>=5)return;
       for(let j=start;j<hand.length;j++){
         rec.push(hand[j]);
         const next=roles(rec,v.gap,v.fourFlush).filter(i=>!list.includes(i));
         future=Math.max(future,...next.map(i=>bases[i]));
         extend(j+1);rec.pop();
       }
     }
     extend(0);
     const weight=future*100+(x.r===14&&x.s===(black?'♠':'♥')?50:0)+x.r;
     if(weight>high){winner=x;high=weight}
   }
   return winner;
 }
 function spend(g,c,key){
   const v=g.violette;v.fx=[];v.preview=[];
   const token=c.vId===58||c.vId===59?{...joker(g,c.vId===59,key),joker:c.vId===59?'black':'red'}:value(g,c,key);
   delete v.mask[key];
   if(!token)return;
   if(c.vId===32&&v.record.length){
     const {r,s}=v.record.at(-1);
     Object.assign(token,{r,s});
   }
   if(c.vId===57)Object.assign(token,{s:'♠',r:14});
   return token;
 }
 // Older saves stored the pending repeat as a boolean.
 const repeatCount=v=>v.repeats??(v.double?2:1);
 function record(g,x,{trial=false,fromShadow=false,forceKings=false,show}={}){
   const v=g.violette;
   // The forced faces apply only to this evaluation. Keep each Joker's color.
   v.record=forceKings?v.record.concat(x).map(card=>({...card,s:'♠',r:13})):resolveWilds(v,x);
   g.stats.suits++;
   v.preview=v.record.slice();
   const list=additions(v,v.record),times=repeatCount(v);
   v.fired.push(...list);
   if(list.length){
     // A straight pays once per active map, independent of damage repeats.
     // In older saves gap is true for a single active map.
     const maps=list.includes(3)?Number(v.gap||0):0;
     const reward=jokerCount(v.record,'red')*list.length+maps;
     delete v.repeats;
     delete v.double;
     v.lastHand=v.record.map(a=>(a.joker?(a.joker==='red'?'赤':'黒')+'JK ':'')+face(a));
     // One play can finish a five-card hand and start another. Preserve each
     // reveal, even if an earlier hit defeated the last target.
     show?.hands.push({at:v.fx.length,faces:v.lastHand});
     for(const i of list)for(let j=0;j<times;j++){
       const n=damage(i,v);
       show?.starts.push(g.events.length);
       v.fx.push({i,n});v.serial++;g.stats.poker++;all(g,n);
     }
     v.noticeBonus=0;
     if(reward&&!trial){g.energy+=reward;g.take(reward,'card')}
   }
   if(list.includes(1)&&v.alias){
     const pairs=v.record.filter(a=>v.record.some(b=>a!==b&&a.r===b.r));
     for(let j=0;j<v.alias;j++){
       const before=g.hand.length;
       fetch(g,g.draw.findLastIndex(id=>pairs.some(a=>a.r===cards[id].vRank)));
       if(j<v.discount&&before<g.hand.length)g.discounts[before]=(g.discounts[before]||0)+1;
     }
   }
   if(v.record.length===5){v.record=[];v.fired=[]}
   const sevens=x.r===7&&!v.seven?v.lucky||0:0;
   if(sevens)v.seven=true;
   // Five or more copies replenish a full hand on every pair indefinitely.
   const loop=fromShadow&&v.shadow>=5;
   const shadows=!loop&&list.includes(0)?v.shadow||0:0;
   for(let j=0;j<sevens;j++)record(g,{r:x.r,s:x.s},{trial,show});
   for(let j=0;j<shadows;j++)record(g,{r:x.r,s:x.s},{trial,fromShadow:true,show});
 }
 function finish(g,c,token){
   const v=g.violette,n=c.vId,u=Number(!!c.base);
   if(!token)return;
   if(token.s==='♥'&&v.dance){
     const keys=g.handKeys.filter((k,i)=>cards[g.hand[i]]?.vRank&&value(g,cards[g.hand[i]],k).s!=='♥');
     for(const k of g.randomOrder(keys).slice(0,v.dance))edit(g,k,{s:'♥'});
   }
   const extra=c.vRank?v.sleight||0:0;
   if(extra)delete v.sleight;
   const count=1+extra+Number(n===32||n===44)+(c.type==='攻撃'?v.crown||0:0);
   const show={fx:v.fx,hands:[],starts:[]};
   for(let j=0;j<count;j++)record(g,token,{forceKings:n===47,show});
   if(!v.fx.length)return;
   g.events.push([-1,'violetteChain','sfx',v.fx.length,show]);
   if(n===6)g.gainBlock(7);
   if(n===12)debuff(g,'down',1+u);
   if(n===42){
     const size=new Set(v.fx.map(x=>x.i)).size;
     const target=g.enemies[g.target];
     for(let j=0;j<size&&target?.hp;j++)g.hurt(target,16+5*u);
   }
   if(n===50)g.gainBlock(v.fx.length*(10+4*u));
 }
 function invitations(g,up,chosen){
   return (up?[12,13]:[12]).map(rank=>{
     const slots=g.draw.flatMap((id,j)=>cards[id].vRank===rank?[j]:[]);
     const pick=chosen.find(([j])=>slots.includes(j));
     return {rank,slots,index:pick?.[0]??slots.at(-1),ask:!pick&&slots.length>1};
   });
 }
 function options(g,c,i,chosen=[],ordered){
   const n=c.vId,u=+!!c.base,used=chosen.map(x=>x[0]),out=[];
   const push=(j,b,label)=>out.push({value:[j,b],label});
   if(n===31){
     const next=invitations(g,u,chosen).find(x=>x.ask);
     for(const j of next?.slots??[]){
       const d=cards[g.draw[j]];
       push(j,0,d.vSuit+ranks[d.vRank-7]+' '+d.name);
     }
   }
   if(!chosen.length){
     if(n===13&&!u)for(const r of [7,9])push(0,r,'クラブの'+r);
   }
   if(![7,18].includes(n)||chosen.length)return out;
   const hand=ordered||g.hand.map((id,i)=>({id,i,key:g.handKeys[i]})).sort((a,b)=>b.key-a.key);
   hand.forEach(({id,i:j,key},pos)=>{
     const d=cards[id],x=value(g,d,key);
     if(!x||i===j||used.includes(j))return;
     const label=(pos+1)+'. '+face(x)+' '+d.name;
     if(n===7)push(j,7,label+' → 7');
     if(n===18)ranks.forEach((r,k)=>push(j,k+7,label+' → '+r));
   });
   return out;
 }
 function prepare(g,c,i,m){
   if(m==null)m=[];
   if(!Array.isArray(m)||m.length>2)return false;
   const result=[];
   for(const x of m){
     if(!Array.isArray(x)||x.length!==2||!options(g,c,i,result).some(({value:[a,b]})=>a===x[0]&&b===x[1]))return false;
     result.push(x);
   }
   return result.map(([a,b])=>[c.vId===31?a:g.handKeys[a],b]);
 }
 function play(g,c,e,token,choices){
   const v=g.violette,u=+!!c.base,n=c.vId,rec=v.record;
   if(c.type==='スキル')g.events.push([-1,'violetteSkill','sfx']);
   const has=r=>rec.some(x=>x.r===r),hit=a=>g.hurt(e,a),block=a=>g.gainBlock(a);
   const draw=count=>{
     const before=new Set(g.handKeys);
     g.take(count,'card');
     return g.handKeys.filter((k,j)=>!before.has(k)&&cards[g.hand[j]]?.vRank);
   };
   const generate=(num,count=1)=>{for(let j=0;j<count;j++)g.give('vt'+num)};
   const boost=(list,num)=>list.forEach(i=>v.bonus[i]+=num);
   const power=k=>v[k]=(v[k]||0)+1;
   const pick=(keys,values)=>{if(keys.length&&values.some(Boolean))v.pending.push({kind:'rank',keys,choices:values})};
   switch(n){
     case 0:hit(7+3*u);if(c.origin)g.give('vt2');break;
     case 1:block(7+3*u);break;
     case 2:if(u)draw(1);power('sleight');break;
     case 3:debuff(g,'weak',1+u);v.noticeBonus=(v.noticeBonus||0)+10+5*u;break;
     case 4:hit(7+3*u);if(has(7))generate(60);break;
     case 5:draw(1+u).forEach(k=>edit(g,k,{r:7}));break;
     case 6:block(7+3*u);break;
     case 7:hit(5+2*u);hit(5+2*u);for(const [k,r] of choices)edit(g,k,{r});break;
     case 8:boost([0,1],5+3*u);break;
     case 9:power('lucky');break;
     case 10:block(6+3*u);generate(64);break;
     case 11:hit(6+3*u);if(has(7)||has(9))block(6+3*u);break;
     case 12:hit(8+3*u);break;
     case 13:
       block(7+3*u);
       if(u||choices[0]?.[1]===7)generate(63);
       if(u||choices[0]?.[1]!==7)generate(64);
       break;
     case 14:power('alias');if(u)power('discount');break;
     case 15:power('dance');break;
     case 16:hit(7+3*u);fetch(g,g.draw.findLastIndex(id=>cards[id].vRank===9));break;
     case 17:pick(draw(1),[...new Set(rec.map(x=>x.r)),0]);break;
     case 18:for(const [k,r] of choices)edit(g,k,{r});break;
     case 19:hit(8+4*u);generate(61,2);break;
     case 20:power('gap');break;
     case 21:pick(draw(2),ranks.map((_,j)=>j+7));break;
     case 22:all(g,6+3*u,'attack');generate(62);break;
     case 23:block(6+3*u);draw(1);break;
     case 24:for(let j=0;j<2+rec.filter(x=>x.r===10).length;j++)hit(8+2*u);break;
     case 25:rec.pop();draw(1+u);break;
     case 26:v.consensus=(v.consensus||0)+2+u;break;
     case 27:boost([3,7,8],10);fetch(g,g.draw.findLastIndex(id=>cards[id].vRank===14));break;
     case 28:generate(65);generate(66);generate(67);generate(77);break;
     case 29:draw(1);generate(69,1+u);break;
     case 30:{
       const weakened=e.weak>0;
       hit(10+4*u);
       if(weakened)generate(71,2);
       break;
     }
     case 31:{
       block(10);
       const invites=invitations(g,u,choices);
       for(const {rank,index} of invites){
         if(index==null)generate(rank===12?72:73);
         else{
           fetch(g,index);
           for(const other of invites)if(other.index>index)other.index--;
         }
       }
       break;
     }
     case 32:hit(10+4*u);break;
     case 33:
       rec.forEach(x=>x.s='♥');
       g.debuff(e,'weak',2+u);
       generate(69,1+u);
       break;
     case 34:{
       draw(2);
       const keys=[],numbers=new Set();
       g.hand.forEach((id,j)=>{
         const key=g.handKeys[j],x=value(g,cards[id],key);
         if(x){keys.push(key);numbers.add(x.r)}
       });
       if(numbers.size>1)v.pending.push({kind:'rank',signature:true,keys,choices:[...numbers]});
       break;
     }
     case 35:{
       draw(2);
       const keys=g.handKeys.filter((key,j)=>value(g,cards[g.hand[j]],key));
       if(keys.length)v.pending.push({kind:'suit',keys,choices:suits.map((_,j)=>j)});
       break;
     }
     case 36:hit(10+4*u);generate(74);break;
     case 37:block(8+4*u);draw(2).forEach(k=>edit(g,k,{s:'♥'}));break;
     case 38:generate(72);generate(70,3);g.energy+=u;break;
     case 39:all(g,10+4*u,'attack');g.handKeys.forEach(k=>edit(g,k,{s:'♥'}));break;
     case 40:v.fourFlush=true;break;
     case 41:generate(75);generate(69);generate(76);generate(68);break;
     case 42:hit(16+5*u);break;
     case 43:block(10+4*u);generate(66);generate(77);break;
     case 44:hit(12+4*u);generate(78);break;
     case 45:power('shadow');break;
     case 46:power('crown');break;
     case 47:Object.assign(token,{s:'♠',r:13});break;
     case 48:hit((12+4*u)*(rec.length===4?3:1));break;
     case 49:block((8+4*u)*(rec.length===4?3:1));break;
     case 50:block(10+4*u);break;
     case 51:draw(2+u).forEach(k=>edit(g,k,{r:14}));break;
     case 52:power('master');break;
     case 53:v.repeats=Math.max(repeatCount(v),2+u);break;
     case 54:hit(4+3*u);generate(61);break;
     case 55:block(5);draw(1+u);break;
     case 56:g.debuff(e,'weak',3);g.debuff(e,'down',3);generate(u?'68+':68);break;
     case 57:v.record=[10,11,12,13].map((r,i)=>({...v.record[i],r,s:'♠'}));break;
     case 60:case 61:case 62:case 71:case 78:hit(4);break;
     case 63:case 64:case 65:case 66:case 67:block([4,4,5,6,7][n-63]);break;
     case 68:hit(20+10*u);break;
     case 69:g.debuff(e,'weak',1);g.debuff(e,'down',1);break;
     case 70:draw(2);break;
     case 72:case 73:draw(1);break;
     case 74:g.debuff(e,'weak',2);g.debuff(e,'down',1);break;
     case 75:g.debuff(e,'down',1);break;
     case 76:g.debuff(e,'weak',2);g.debuff(e,'down',2);break;
     case 77:block(8);break;
   }
 }
 return {fresh,begin,roles,action,play,prepare,options,spend,finish,value,face,damage,names,suits,ranks,joker,repeatCount};
}
if(typeof module!=='undefined')module.exports=createViolette;

'use strict';
// A separate rule set so that existing runs keep their printed cards and verdicts.
function createQueenForge(queen,cards,ailments,city){
 const swords={white:'qfWhite',black:'qfBlack',red:'qfRed'};
 const swordCost=2;
 const colors=['white','black'];
 const activeColors=q=>q.fused?['red']:colors;
 const awakened=(g,i)=>g.awake==='queenForge'+i&&!g.legacyQueenCrownReplay&&!g.legacyQueenPetalsReplay;
 const fusionAt=100;
 const shatterForge=20,gardenForge=20,gardenBlock=4;
 const currentBalance=q=>!q.classicBlades&&!q.oldBalance;
 const firstForgeBonus=8,firstForgeBlock=4;
 const tiers={basic:[],common:[],uncommon:[],rare:[]};
 // Only the forge hero can roll these IDs. Keep them out of the original
 // Queen's library, random cross-character generators and old replays.
 const register=c=>Object.defineProperty(cards,c.id,{value:c,configurable:true});
 function define(code,name,group,rarity,...args){
  tiers[rarity].push('qf'+code);
  print(register,code,name,group,rarity,...args);
 }
 function print(put,code,name,group,rarity,price,values,description,extra={}){
  const root='qf'+code;
  for(const up of [0,1]){
   const id=root+(up?'+':''),amount=values[up],cost=Array.isArray(price)?price[up]:price;
   const {valuesByLevel,...props}=typeof extra==='function'?extra(amount,up):extra;
   const tune={cost,amount};
   if(valuesByLevel)for(const [key,pair] of Object.entries(valuesByLevel))tune[key]=pair[up];
   const costText=props.petalCost==='all'?'花弁を全て消費。':props.petalCost?'花弁を'+props.petalCost+'枚消費。':'';
   const effect=description(amount,up,tune);
   // Forge cards lead with the amount, even when the card also costs petals.
   const desc=group==='鍛造'&&costText?effect.replace('。','。'+costText):costText+effect;
   put({id,owner:'queen',qf:true,code,group,rarity,name:name+(up?'＋':''),cost,
    art:Number(code.slice(1))-1,desc,type:'スキル',target:false,targetMode:'self',
    tune,...(props.petalCost||props.petalGain?{petal:true}:{}),...(up?{base:root}:{upgrade:root+'+'}),...props});
  }
 }
 const one={target:true,targetMode:'single'},area={targetMode:'area'};
 const strikeOne={...one,type:'攻撃'};
 const tempered=n=>'鍛造'+n+'。';
 const smithAttack=(single,t)=>tempered(t.amount)+(single?'敵1体':'敵全体')+'に'+t.hit+'ダメージ。';
 define('B01','深紅の研磨','鍛造','basic',2,[16,19],(n,up,t)=>smithAttack(false,t),{...area,type:'攻撃',valuesByLevel:{hit:[6,9]}});
 define('B02','研ぎ澄ます','鍛造','basic',1,[7,10],(n,up,t)=>smithAttack(true,t),{...one,type:'攻撃',valuesByLevel:{hit:[5,8]}});
 define('B03','親衛隊','防御','basic',1,[6,9],n=>n+'ブロックを得る。');
 define('B07','女王の眼差し','威圧','basic',1,[1,2],n=>'敵1体に弱体'+n+'と脱力'+n+'。花弁を2枚得る。',{...one,petalGain:2});
 define('B08','薔薇の帳','防御','basic',0,[10,14],n=>n+'ブロックを得る。',{petalCost:1});
 // Older decks can still contain the original three pressure cards.
 define('B04','頭が高い','威圧','basic',1,[12,17],n=>'このターン、敵1体の最初の一撃を'+n+'下げる。',one);
 define('B05','静まれ','威圧','basic',1,[4,6],n=>'このターン、敵1体の攻撃を1発につき'+n+'下げる。',one);
 define('B06','平伏せよ','威圧','basic',1,[2,3],n=>'このターン、敵全体の攻撃を1発につき'+n+'下げる。',{targetMode:'area'});
 tiers.basic=tiers.basic.filter(id=>!['qfB04','qfB05','qfB06'].includes(id));
 define('G01','近衛の奉剣','防御','common',1,[6,9],n=>n+'ブロック。捨て札から1枚まで山札の一番上に置く。',{pick:'topdeck'});
 define('A04','紅の一閃','付与','common',0,[10,15],n=>'次の巨剣に＋'+n+'ダメージ。交差斬りなら両方に加算。');
 define('F06','足枷','白専用','uncommon',1,[1,2],(n,up,t)=>'次の白の巨剣に威力＋'+t.bonus+'。攻撃直前に敵全体に弱体'+n+'。攻撃予告中に付与できた敵は今回の弱体の増加分が2倍。',{petalCost:2,valuesByLevel:{bonus:[10,15]}});
 define('H05','御前へ','鍛造','uncommon',1,[5,9],n=>tempered(n)+'山札か捨て札から巨剣を1枚まで手札に加える。',{pick:'summon'});
 define('H08','白羽の衣','白専用','uncommon',2,[9,13],n=>'この戦闘中、白の巨剣の発動ごとに'+n+'ブロックを得る。',{type:'パワー'});
 define('G06','親衛隊長','鍛造','uncommon',2,[14,17],(n,up,t)=>tempered(t.forge)+n+'ブロック。',{valuesByLevel:{forge:[12,16]}});
 define('G08','城門破り','黒専用','uncommon',0,[20,30],n=>'次の黒の巨剣に＋'+n+'ダメージ。',{petalCost:2});
 define('L09','……もう一度。','再使用','rare',[1,0],[0,0],()=> '保留。今ターン振った巨剣を全て手札に戻し、各1回だけ再び0コストで振れる。廃棄。',{keep:true,exile:true});
 const prototypePool=[...tiers.common,...tiers.uncommon,...tiers.rare];
 const power={type:'パワー'},banish={exile:true},reserve={keep:true,exile:true};
 // Reward order is also the order on each new card sheet.
 const C=(...args)=>define(...args.slice(0,3),'common',...args.slice(3));
 const U=(...args)=>define(...args.slice(0,3),'uncommon',...args.slice(3));
 const R=(...args)=>define(...args.slice(0,3),'rare',...args.slice(3));
 C('C01','一心','鍛造',1,[6,9],n=>tempered(n)+'ターン最初の札なら鍛造＋4、エネルギー＋1。',{openingEnergy:1});
 C('C02','赤熱','鍛造',1,[15,19],n=>tempered(n)+'次のターンにエネルギー＋1。');
 C('C03','戴冠の火','鍛造',2,[15,20],(n,up,t)=>tempered(n)+'敵1体に'+t.hit+'×'+t.hits+'ダメージ。',
  {...one,petalCost:2,valuesByLevel:{hit:[5,5],hits:[6,7]}});
 C('C05','白い地平','白専用',0,[8,12],n=>'次の白の巨剣が当たった敵の筋力をターン終了時まで'+n+'下げる。');
 C('C06','黒い切先','黒専用',0,[1,2],n=>'次の黒の巨剣を使うとき、山札から'+n+'枚引き、エネルギー＋2。');
 C('C08','沈黙の侍従','防御',1,[6,9],n=>n+'ブロック。手札1枚までを次のターンまで保留。',{pick:'qfKeep'});
 C('C09','謁見の支度','手札',1,[3,4],n=>n+'枚引く。手札1枚までを山札の一番上へ。',{petalCost:1,pick:'qfReady'});
 const intimidateText=(all,n)=>(all?'敵全体':'敵1体')+'の筋力をターン終了時まで'+n+'下げる。';
 C('C10','口を慎め','威圧',1,[8,8],(n,up)=>intimidateText(true,n)+(up?'':'廃棄。'),(_,up)=>up?area:{...area,...banish});
 C('C11','玉座の盾','防御',2,[18,24],(n,up,t)=>n+'ブロック。次のターンに'+t.nextShield+'ブロック。',{petalCost:2,valuesByLevel:{nextShield:[9,12]}});
 C('C12','耳障りだ','威圧',1,[3,5],(n,up,t)=>intimidateText(false,n)+'攻撃予告中なら'+t.intentBlock+'ブロック。1枚引く。',
  {...one,valuesByLevel:{intentBlock:[4,6]}});
 C('C13','緋の幕','威圧',1,[8,11],n=>'ターン終了時まで敵全体の筋力と防御予告をそれぞれ'+n+'下げる。',{...area,petalCost:1});
 C('C14','控えの間','防御',1,[6,8],(n,up,t)=>n+'ブロック。次のターン、'+t.nextDraw+'枚多く引く。',{valuesByLevel:{nextDraw:[1,2]}});
 C('C15','黒よ、散れ','粉砕',[1,0],[6,6],n=>'手札の黒の巨剣を砕き、花弁3／5／10枚と敵全体に弱体1。鍛造'+shatterForge+'。砕けなければ'+n+'ブロック。',{breakColor:'black',petal:true});
 C('C16','白よ、散れ','粉砕',[1,0],[1,1],n=>'手札の白の巨剣を砕き、花弁3／5／10枚と敵全体に威圧5。鍛造'+shatterForge+'。砕けなければ敵1体に弱体'+n+'。',{breakColor:'white',...one,petal:true});
 C('C17','ひとひら','花弁',1,[2,3],n=>'花弁を1枚得る。'+n+'枚引く。',{petalGain:1});
 C('C18','跪け','花弁',1,[8,12],n=>'敵1体に'+n+'ダメージ。花弁を2枚得る。',{...strikeOne,petalGain:2});
 C('C19','御前払い','花弁',[1,0],[3,3],n=>'花弁を1枚得る。次のターン開始時にさらに'+n+'枚得る。',{petalGain:1});
 C('C20','選り分け','手札',0,[1,2],n=>'手札1枚を捨てて1枚引く。鍛造札ならさらに'+n+'枚引く。',{pick:'qfSort'});
 U('U06','炉心','鍛造',2,[4,6],n=>'鍛造'+n+'（次の自ターンから毎ターン開始時）。',power);
 U('U07','静粛に','威圧',2,[4,6],n=>intimidateText(true,n),area);
 U('U08','衛兵交代','防御',1,[7,10],n=>n+'ブロック。1枚引く。');
 U('U09','明日の約束','手札',0,[1,2],n=>'手札1枚を山札の一番上へ。次ターンのエネルギー＋'+n+'。廃棄。',{pick:'qfTop',...banish});
 U('U10','近侍の目利き','手札',1,[6,8],(n,up,t)=>'山札の上から'+n+'枚を見て、'+t.limit+'枚まで手札へ。残りは捨てる。',{petalCost:2,pick:'qfSurvey',valuesByLevel:{limit:[3,4]}});
 U('U11','出直せ','手札',0,[2,3],n=>'巨剣以外の手札1枚を廃棄し、'+n+'枚引く。廃棄。',{pick:'qfBanish',...banish});
 U('U12','余裕','防御',1,[7,10],n=>'前ターンに使った札が1枚以下なら、ターン開始時に'+n+'ブロック。',power);
 U('U13','別れの一片','粉砕',[1,0],[0,0],()=>'保留。手札の巨剣1本を砕き、花弁を3／5／10枚得る。鍛造'+shatterForge+'。廃棄。',{pick:'qfBreak',petal:true,...reserve});
 U('U14','満開','粉砕',[2,1],[0,0],()=>'手札の巨剣1本を砕き、花弁を3／5／10枚得る。鍛造'+shatterForge+'。残った巨剣はこのターン0コスト。',{pick:'qfBreak',petal:true});
 U('U15','返り咲き','鍛造',1,[12,17],n=>tempered(n)+'片方が砕けていれば鍛造＋5。',{petalCost:1});
 U('U16','花の帳','防御',1,[15,20],n=>n+'ブロックを得て1枚引く。',{petalCost:3});
 U('U17','花時雨','花弁',0,[4,6],n=>'支払った枚数だけ、ランダムな敵1体に'+n+'ダメージ。複製も全消費。0枚なら0回。',{...area,type:'攻撃',petalCost:'all'});
 U('U18','こちらを見よ','花弁',1,[9,13],n=>'敵1体に'+n+'ダメージ。花弁を2枚得て、この札を山札の一番上に戻す。',{...strikeOne,petalGain:2,returnTop:true});
 U('U19','沈黙の重み','花弁',1,[2,3],(n,up,t)=>'敵1体に'+t.hit+'ダメージ。デッキの花弁関連札1枚につき威力＋'+n+'。',{...strikeOne,petal:true,valuesByLevel:{hit:[6,6]}});
 U('U20','御簾の奥から','防御',1,[8,11],(n,up,t)=>n+'ブロック。'+intimidateText(false,t.strLoss),{...one,valuesByLevel:{strLoss:[8,8]}});
 U('U21','枯れぬ薔薇','花弁',[2,1],[1,1],n=>'この戦闘中、以後カードを1枚使うたびに花弁を'+n+'枚得る。',{...power,petal:true,valuesByLevel:{petalsOnPlay:[1,1]}});
 R('D02','女王の我儘','巨剣',0,[10,12],n=>'エネルギー＋'+n+'。このターンあと1枚だけ使える。交差斬りは1枚。廃棄。',banish);
 R('D03','未完の戴冠','鍛造',1,[30,40],n=>tempered(n)+'廃棄。',{...banish,petalCost:4});
 R('D04','白と黒の輪舞','巨剣',[1,0],[0,0],()=>'次の単独斬りの翌ターン、反対の剣を手札へ。そのターンは0コスト。廃棄。',banish);
 R('D05','赤い玉座','手札',[2,1],[1,1],()=>'ターン終了時に手札を1枚まで保留できる。',power);
 R('D06','退屈だ','威圧',[1,0],[0,0],()=>'敵1体の今ターンの攻撃を全て0にする。強化や支援は残る。廃棄。',{...one,...banish});
 R('D07','王室図書館','手札',0,[2,3],n=>'保留。山札から異なる名前のスキルを'+n+'枚まで手札へ。廃棄。',{pick:'qfLibrary',...reserve});
 R('D08','花降る宮殿','花弁',[2,1],[10,10],(n,up,t)=>'保留。敵全体に'+n+'ダメージを'+t.hits+'回。',{...area,type:'攻撃',keep:true,petalCost:10,valuesByLevel:{hits:[10,10]}});
 R('D09','形見','花弁',1,[2,3],n=>'花弁を1枚支払うたび、次の単独斬りに威力＋'+n+'。交差斬りでは消費しない。',{...power,petal:true});
 R('D10','落花の冠','花弁',[2,1],[2,2],n=>'次のターンから毎ターン開始時に花弁を'+n+'枚得る。',{...power,petal:true});
 R('D11','動くことを禁ず','防御',1,[10,12],n=>'保留。プレート'+n+'を得る。廃棄。',{...reserve,petalCost:5});
 R('D12','一言で十分だ','花弁',1,[36,48],n=>'敵1体に'+n+'ダメージ。',{...strikeOne,petalCost:3});
 R('D13','王冠の重み','妨害',[1,0],[0,0],()=>'敵1体の正の筋力とブロックを0にする。廃棄。',{...one,...banish});
 // The quest reward is never rolled as an ordinary card.
 for(const up of [0,1]){
  const id='amane_qfB01'+(up?'+':''),src=cards['qfB01'+(up?'+':'')],amount=up?24:20;
  const tune={...src.tune,amount,hit:up?11:8};
  register({...src,id,name:'銀炉の研磨'+(up?'＋':''),desc:smithAttack(false,tune),tune,
   ...(up?{base:'amane_qfB01'}:{upgrade:'amane_qfB01+'})});
 }
 const rows={
  common:'C01 C02 C03 A04 C05 C06 G01 C08 C09 C10 C11 C12 C13 C14 C15 C16 C17 C18 C19 C20',
  uncommon:'F06 H05 H08 G06 G08 U06 U07 U08 U09 U10 U11 U12 U13 U14 U15 U16 U17 U18 U19 U20 U21',
  rare:'L09 D02 D03 D04 D05 D06 D07 D08 D09 D10 D11 D12 D13'
 };
 for(const [tier,row] of Object.entries(rows)){
  tiers[tier]=row.split(' ').map(code=>'qf'+code);
  // The rose atlases follow the reward rows. The throne has its own
  // portrait on the original starter sheet, and U21 has standalone art.
  let cell=0;
  for(const id of tiers[tier]){
   if(id==='qfD05'||id==='qfU21')continue;
   cards[id].cell=cards[id+'+'].cell=cell++;
  }
 }
 for(const color of colors){
  const id=swords[color],white=color==='white';
  register({id,owner:'queen',qf:true,code:white?'White':'Black',group:'巨剣',sword:color,
   name:white?'白の巨剣':'黒の巨剣',type:'攻撃',keep:true,rarity:'special',target:!white,
   targetMode:white?'area':'single',desc:'保留。'+(white?'敵全体に鍛造値の1倍（50以上で3倍）':'敵1体に鍛造値の2倍（50以上で6倍）')+'のダメージ。進化後の一振りは威力が上がる。',cost:swordCost,tune:{cost:swordCost}});
 }
 register({id:swords.red,owner:'queen',qf:true,code:'Red',group:'巨剣',sword:'red',
  name:'紅の巨剣',type:'攻撃',keep:true,rarity:'special',target:false,targetMode:'area',
  desc:'保留。敵全体に鍛造値の9倍のダメージ。両剣の強化と未使用の進化倍率を引き継ぐ。',cost:swordCost,tune:{cost:swordCost}});
 // The old Queen has XIII. The forge version has its own boss-only power.
 const bossPower='SCARRED',scarredForge=20,scarredPetals=5;
 const lines=['鍛造'+scarredForge+'と花弁'+scarredPetals+'枚を','次の自ターンから毎ターン得る。','巨剣はすべて0コスト。'];
 for(const up of [false,true]){
  const id=bossPower+(up?'+':'');
  register({id,owner:'queen',qf:true,code:bossPower,group:'レア',name:bossPower+(up?'＋':''),
   bossPower:true,ethereal:!up,type:'パワー',rarity:'rare',cost:3,tune:{cost:3},target:false,targetMode:'self',
   lines,desc:lines.join('')+(up?'':'エセリアル。'),
   ...(up?{base:bossPower}:{upgrade:bossPower+'+'})});
 }
 const hero={...queen,bossPower,tiers,pool:[...tiers.common,...tiers.uncommon,...tiers.rare],rares:tiers.rare,
  labels:['最大鍛造','振った巨剣'],hint:'毎ターン最初の鍛造に＋8、4ブロック。白で全体を薙ぎ、黒で1体を狙う。鍛造30と50で進化し、50以上で基礎威力が3倍。巨剣を砕くと花弁を得る。',
  initial:'B01 B01 B02 B02 B02 B03 B03 B03 B08 B07'.split(' ').map(code=>'qf'+code)};
 // Records from before the petal rework keep their own draws and printed effects.
 // Do not replace the global card objects when viewing an archived battle.
 const previous=Object.create(null);
 const prior=(...args)=>print(c=>previous[c.id]=c,...args);
 const command=(code,name,tier,cost,values,all=false,opts={})=>{
  prior(code,name,'勅令',tier,cost,values,n=>(opts.keep?'保留。':'')+'ターン終了時、'+(all?'敵全体':'敵1体')+'に'+n+'ダメージ。'+
    (opts.draw?'次のターンに追加で1枚引く。':'')+(opts.exile?'廃棄。':''),
    n=>({...all?area:one,...opts,order:{power:n,single:!all,draw:opts.draw||0}}));
 };
 prior('B07','女王の眼差し','威圧','basic',1,[1,2],n=>'敵1体に弱体'+n+'と脱力'+n+'を与える。',one);
 prior('F06','足枷','白専用','uncommon',1,[1,2],n=>'次の白の巨剣で攻撃する直前に敵全体に弱体'+n+'。攻撃予告中に付与できた敵は今回の弱体の増加分が2倍。');
 prior('G08','城門破り','黒専用','uncommon',0,[10,20],n=>'次の黒の巨剣に＋'+n+'ダメージ。');
 prior('C03','戴冠の火','鍛造','common',2,[15,20],(n,up,t)=>'敵単体に'+t.hit+'×'+t.hits+'ダメージ。'+tempered(n),
  {...one,valuesByLevel:{hit:[5,5],hits:[4,5]}});
 prior('C09','謁見の支度','手札','common',1,[2,3],n=>n+'枚引く。手札1枚までを山札の一番上へ。',{pick:'qfReady'});
 prior('C11','玉座の盾','防御','common',2,[12,15],(n,up,t)=>n+'ブロック。次のターンに'+t.nextShield+'ブロック。',{valuesByLevel:{nextShield:[6,8]}});
 prior('C13','緋の幕','威圧','common',1,[5,8],n=>'ターン終了時まで敵全体の筋力と防御予告をそれぞれ'+n+'下げる。',area);
 prior('C15','黒よ、散れ','散華','common',1,[6,9],n=>'手札の黒の巨剣を砕いて紅の花弁を2〜4個得る。砕けなければ'+n+'ブロック。',{breakColor:'black'});
 prior('C16','白よ、散れ','散華','common',1,[1,2],n=>'手札の白の巨剣を砕いて白羽を2〜4個得る。砕けなければ敵1体に弱体'+n+'。',{breakColor:'white',...one});
 prior('C17','ひとひら','散華','common',1,[6,9],n=>n+'ブロック。粉砕中なら破片を1個補充し、1個まで今すぐ放つ。',{pick:'qfPetal'});
 command('C18','跪け','common',1,[15,21]);
 prior('C19','御前払い','謁見','common',1,[6,9],n=>n+'ブロック。手札の鍛造札1枚までを戦闘中《跪け》に変える。',{pick:'qfConvert'});
 prior('U10','近侍の目利き','手札','uncommon',1,[4,6],n=>'山札の上から'+n+'枚を見て、2枚まで手札へ。残りは捨てる。',{pick:'qfSurvey'});
 prior('U13','別れの一片','散華','uncommon',[1,0],[0,0],()=>'保留。手札の巨剣1本を砕き、破片を1個まで今すぐ放つ。廃棄。',{pick:'qfBreak',immediate:true,...reserve});
 prior('U14','満開','散華','uncommon',2,[1,2],n=>'手札の巨剣1本を砕く。得る破片＋'+n+'個。',{pick:'qfBreak'});
 prior('U15','返り咲き','鍛造','uncommon',1,[7,10],n=>tempered(n)+'片方が砕けていれば鍛造＋5。');
 prior('U16','花の帳','散華','uncommon',1,[5,8],n=>'ターン終了時、手札の巨剣がちょうど1本なら'+n+'ブロック。',power);
 command('U17','控えよ','uncommon',2,[10,15],true);
 prior('C10','口を慎め','威圧','common',1,[8,8],n=>intimidateText(true,n)+'廃棄。',{...area,...banish});
 command('U18','こちらを見よ','uncommon',0,[10,15],false,{draw:1});
 prior('U20','御簾の奥から','防御','uncommon',1,[8,11],n=>n+'ブロック。敵1体の次ターンの初撃を6下げる。',one);
 prior('U19','沈黙の重み','謁見','uncommon',[1,0],[1,1],()=>'毎ターン最初の威圧で1枚引く。勅令が未宣言で手札にないなら、山札か捨て札から勅令を1枚手札へ。',power);
 prior('D03','未完の戴冠','鍛造','rare',2,[25,31],n=>tempered(n)+'ターンを終了。廃棄。',banish);
 prior('D08','花降る宮殿','散華','rare',[2,1],[2,2],()=>'保留。手札の巨剣1本を砕く。今回得る破片は1個で2発分。廃棄。',{pick:'qfBreak',...reserve});
 prior('D09','形見','散華','rare',1,[6,9],n=>'《黒よ、散れ》を手札に加える。破片を1個放つたび次の単独斬りに＋'+n+'。',power);
 prior('D10','落花の冠','散華','rare',[2,1],[1,1],()=>'《白よ、散れ》を手札に加える。ターン開始時の破片補充＋1個。補充上限4個。',power);
 command('D11','動くことを禁ず','rare',2,[30,40],false,reserve);
 prior('D12','一言で十分だ','謁見','rare',[2,1],[6,6],n=>'《跪け》を手札に加える。勅令1枚だけでターンを終えると、そのダメージ＋'+n+'。重複しない。',power);
 const priorHero={...hero,initial:hero.initial.map(id=>id==='qfB08'?'qfB03':id),
  tiers:{...tiers,basic:tiers.basic.filter(id=>id!=='qfB08'),uncommon:tiers.uncommon.filter(id=>id!=='qfU21')},
  pool:hero.pool.filter(id=>id!=='qfU21')};
 // Between the petal rework and the reward buffs, D12 was already an attack.
 const previousRewards=Object.create(null);
 const priorReward=(...args)=>print(c=>previousRewards[c.id]={...c,cell:cards[c.id].cell},...args);
 priorReward('C01','一心','鍛造','common',1,[6,9],n=>tempered(n)+'ターン最初の札なら鍛造＋4。');
 priorReward('C12','耳障りだ','威圧','common',1,[3,5],n=>intimidateText(false,n)+'1枚引く。',one);
 priorReward('D12','一言で十分だ','花弁','rare',1,[36,48],n=>'敵1体に'+n+'ダメージ。',{...strikeOne,petalCost:4});
 function printed(g,c){
  if(!c?.qf)return c;
  const archived=g.legacyQueenPetalsReplay||g.legacyQueenU20Replay&&c.code==='U20'||g.legacyQueenC10Replay&&c.code==='C10';
  const oldRewards=g.legacyQueenRewardsReplay||g.legacyQueenPetalsReplay||g.legacyQueenCrownReplay||g.legacyQueenBalanceReplay;
  if(!archived&&!oldRewards)return c;
  const id=c.raw||c.id;
  const prev=archived&&previous[id]||oldRewards&&previousRewards[id];
  return !prev?c:c.raw?city.decorate(prev,c.id):prev;
 }
 const oldInitial=()=>'B01 B01 B02 B02 B02 B03 B03 B04 B05 B06'.split(' ').map(code=>'qf'+code);
 const builds={forge:'鍛造',shard:'粉砕',audience:'花弁'};
 const orders={qfOrder12:['控えよ',10,0],qfOrder6:['跪け',15,1]};
 const soloBonus=previous.qfD12.tune.amount;
 for(const [id,[name,power,art]] of Object.entries(orders)){
  const single=id==='qfOrder6';
  register({id,name,qf:true,owner:'queen',type:'スキル',group:'勅令',rarity:'basic',art,code:id.slice(2),
   cost:1,tune:{cost:1,amount:power},order:{power,single},target:single,targetMode:single?'single':'area',
   desc:'ターン終了時、'+(single?'敵1体':'敵全体')+'に'+power+'ダメージ。'});
 }
 const trialPool=hero.pool;
 function trialDeck(build,legacy=false){
  if(!Object.hasOwn(builds,build))throw Error('不明な試遊ビルド');
  if(legacy)return priorHero.initial.map(id=>build==='audience'?({qfB01:'qfOrder12',qfB02:'qfOrder6'})[id]||id:id);
  if(build==='shard')return 'B01 B01 U17 B02 B02 B08 C15 B03 U13 B07'.split(' ').map(id=>'qf'+id);
  if(build==='audience')return 'U18 D10 B07 U21 D08 C17 C19 U17 B08 C18'.split(' ').map(id=>'qf'+id);
  return hero.initial.slice();
 }
 function shatter(g,i){
  if(g.legacyQueenPetalsReplay&&g.queenTrial?.build==='shard'&&cards[g.hand[i]]?.sword)return {kind:'shatter',key:g.handKeys[i]};
 }
 // Petals belong to this battle. Only physically playing a card pays them.
 const breakYield=q=>[0,3,5,10,0][stage(q)];
 const broken=q=>q?.broken||q?.shards?.color;
 function gainPetals(g,n){
  if(!n||g.queenForge?.petals==null)return;
  g.queenForge.petals+=n;
  if(g.queenTrial)g.queenTrial.peak=Math.max(g.queenTrial.peak||3,g.queenForge.petals);
  g.events.push([-1,'花弁＋'+n,'strength']);
 }
 function petalCost(g,c){
  if(!c?.petalCost||g?.legacyQueenPetalsReplay)return 0;
  if(g&&c.code==='D12')c=printed(g,c);
  // Only the copies created at zero by Afterglow and Broken Mirror waive
  // the second cost. A -1 discount, ordinary free play and Encore do not.
  if(c.petalCost==='all')return g?.queenForge?.petals||0;
  return c.temp===2||c.temp===4?0:c.petalCost;
 }
 function spend(g,c){
  const paid=petalCost(g,c),q=g.queenForge;
  if(paid){
   q.petals-=paid;
   if(g.queenTrial)g.queenTrial.spent=(g.queenTrial.spent||0)+paid;
   if(q.keepsake){
    q.single=(q.single||0)+paid*q.keepsake;
    g.pulse('qfD09');
   }
  }
  return paid;
 }
 // Resolve after material selection and card effects so a bonus draw never
 // invalidates a chosen slot or changes the pile that was just inspected.
 function garden(g,paid){
  if(!paid||!awakened(g,2))return;
  const q=g.queenForge,before=q.petalsPaid||0;
  q.petalsPaid=before+paid;
  if(currentBalance(q)&&before<3){
   g.gainBlock(Math.min(paid,3-before)*gardenBlock,false);
   if(!before)forge(g,gardenForge);
  }
  if(before<3&&q.petalsPaid>=3){
   g.energy++;
   g.take(1,'card');
   g.events.push([-1,'永遠の薔薇園　エナジー＋1','strength']);
  }
 }
 function petalCount(g){
  return g.deck.reduce((n,id)=>n+Number(!!cards[id]?.petal&&!cards[id].temp),0);
 }
 function bloom(n){return n>=10?'満開':n>=7?'七分咲き':n>=5?'五分咲き':n>=3?'蕾':'閉じた蕾'}
 function breakText(q,color,g){
  const text='花弁を'+breakYield(q)+'枚得る。敵全体に'+(color==='white'?'威圧5':'弱体1')+'。';
  if(!currentBalance(q))return text;
  if(!g)return text+tempered(shatterForge);
  const next=afterForge(g,shatterForge);
  return text+tempered(next.total-q.total)+(!q.firstForge?firstForgeBlock+'ブロック。':'')+(next.fused?'紅の巨剣に融合。':'');
 }
 const fragmentDamage={black:8,white:14},refillLimit=4;
 function flowers(q,color,count=stage(q)+1){
  const black=color==='black';
  return {color,name:black?'紅の花弁':'白羽',left:count,damage:fragmentDamage[color],block:black?6:0,weak:black?0:2};
 }
 // Breaking can exceed the refill limit. Only original palace fragments fire twice.
 function yieldPieces(g,color,c){
  const extra=c?.code==='U14'?c.tune.amount:0,old=g.legacyQueenOffenseReplay;
  const s=flowers(g.queenForge,color,stage(g.queenForge)+(old&&!g.queenTrial?0:1)+extra);
  if(old)s.damage=color==='black'?6:11;
  if(c?.code==='D08')s.double=s.left;
  return s;
 }
 function refill(s,n){
  if(!s||s.left>=refillLimit||!n)return 0;
  const added=Math.min(n,refillLimit-s.left);
  s.left+=added;
  return added;
 }
 function fracture(g,color,c){
  const q=g.queenForge,t=g.queenTrial||g.stats;
  if(broken(q))return;
  q.fractured=true;
  if(g.legacyQueenPetalsReplay)q.shards=yieldPieces(g,color,c);
  else{
   q.broken=color;
   gainPetals(g,breakYield(q));
   for(const e of g.enemies)if(e.hp){
    if(color==='white')intimidate(g,e,5);
    else g.debuff(e,'weak',1);
   }
   if(c?.code==='U14')q.freeBlade=color==='white'?'black':'white';
  }
  if(g.legacyQueenGuardReplay)replayGuard(g);
  t[color+'Broken']=(t[color+'Broken']||0)+1;
  g.events.push([-1,'forgeShatter','queen',color,stage(q),{counts:[]}]);
  if(q.shards)g.events.push([-1,q.shards.name+' × '+q.shards.left,'strength']);
  // Award petals at the old stage. A fusion now inherits U14's free swing.
  if(currentBalance(q))forge(g,shatterForge);
 }
 function rejoin(g){
  const q=g.queenForge,color=broken(q),left=q.shards?.left;
  delete q.shards;delete q.broken;
  resetReplayCost(q,color);
  if(awakened(g,1))deliver(g,[swords[color]]);
  else g.discardCard(swords[color]);
  const t=g.queenTrial||g.stats;
  t.restored=(t.restored||0)+1;
  if(left)t.forfeited=(t.forfeited||0)+left;
  g.events.push([-1,cards[swords[color]].name+'が復活','strength']);
 }
 // A single assignment is validated before moving any pieces. Extra hits
 // cannot redirect to a new enemy that happens to occupy the old slot.
 function salvo(g,counts,immediate=false){
  const q=g.queenForge,s=q?.shards,t=g.queenTrial||g.stats;
  if(g.phase!=='battle'||g.queenTrial&&t.build!=='shard'||!s?.left||q.settled||
     q.order&&!q.orderResolved&&!immediate||
     !Array.isArray(counts)||counts.length!==g.enemies.length)return false;
  let total=0;
  for(const [i,n] of counts.entries()){
   if(!Number.isInteger(n)||n<0||n&&!g.enemies[i].hp)return false;
   total+=n;
  }
  if(total>s.left||immediate&&total!==1)return false;
  if(!immediate){
   if(!q.orderResolved){g.events=[];g.breakdown=[]}
   q.settled=true;
  }
  s.left-=total;
  // Only the original palace fragments are doubled. Replenished fragments
  // stay single. Spend older fragments first, in enemy display order.
  const doubles=Math.min(s.double||0,total);
  let bonus=doubles;
  const volleys=bonus?counts.map(n=>{const extra=Math.min(n,bonus);bonus-=extra;return n+extra}):counts;
  if(doubles)s.double-=doubles;
  if(total)g.events.push([-1,'forgeSalvo','queen',s.color,stage(q),{counts:volleys.slice()}]);
  t.pieces=(t.pieces||0)+total;
  if(q.keepsake)q.single=(q.single||0)+total*q.keepsake;
  if(s.block&&total)g.gainBlock(s.block*(total+doubles),false);
  const targets=g.enemies.slice(),alive=e=>e.hp&&g.enemies[e.i]===e;
  for(const e of targets)for(let n=0;n<volleys[e.i]&&alive(e);n++)g.hurt(e,s.damage,false,'effect');
  if(s.weak)for(const e of targets)if(counts[e.i]&&alive(e))g.debuff(e,'weak',s.weak);
  if(!immediate)g.check();
  return true;
 }
 const isForge=c=>c?.qf&&c.group==='鍛造'&&c.type!=='パワー';
 const titleOf=id=>cards[id].name.replace(/＋$/,'');
 function removeSlot(g,j){
  g.handKeys.splice(j,1);g.discounts.splice(j,1);
  return g.hand.splice(j,1)[0];
 }
 function canBreak(g,k){
  const q=g.queenForge,i=g.hand.indexOf(swords[k]);
  return !!q&&!q.fused&&colors.includes(k)&&!broken(q)&&!q.fractured&&!q.uses[k]&&i>=0&&!ailments?.sealed(g,i);
 }
 // The first qualifying play spends the turn's chance even if the sword
 // is already in hand, spent, or cannot fit. Never grant another swing.
 function crownRecall(g,c,shattered){
  const q=g.queenForge;
  if(c.code!=='C16'||!awakened(g,0)||g.legacyQueenRecallReplay||!q.created||q.crownRecall||(!shattered&&!q.fused))return;
  const color=q.fused?'red':'black',ref=location(g,color);
  return {color,ref:ref&&ref.pile!=='hand'&&!blade(q,color).spent?ref:null};
 }
 function choice(g,c,i){
  const kind=c.pick,n=c.tune.amount;
  const slotsOf=(pile,ok)=>pile.flatMap((id,j)=>ok(id,j)?[j]:[]);
  if(kind==='qfBreak'||kind==='qfPetal'){
   // One record per legal pair of sword and (optional) immediate target.
   const refs=[],breaking=kind==='qfBreak';
   const s=g.queenForge.shards,canFire=s&&(s.left>0||!g.legacyQueenOffenseReplay);
   for(const color of breaking?colors.filter(k=>canBreak(g,k)):canFire?[s.color]:[]){
    if(breaking)refs.push({color});
    if(!breaking||c.immediate)for(const e of g.enemies)if(e.hp)refs.push({color,target:e.i});
   }
   return {kind,source:'hand',refs,slots:refs.map((_,j)=>j),min:+breaking,max:1};
  }
  if(kind==='qfReady'){
   const sim=g.previewBattle(g.target);
   removeSlot(sim,i);sim.take(n,'card');
   return {kind,source:'hand',faces:sim.hand,slots:sim.hand.map((_,j)=>j),min:0,max:1};
  }
  if(kind==='qfSurvey'||kind==='qfLibrary'){
   const survey=kind==='qfSurvey';
   const slots=survey?g.draw.slice(-n).map((_,j)=>g.draw.length-1-j):
    slotsOf(g.draw,id=>printed(g,cards[id]).type==='スキル').sort((a,b)=>titleOf(g.draw[a]).localeCompare(titleOf(g.draw[b]),'ja'));
   return {kind,source:'draw',slots,min:0,max:Math.max(0,Math.min(survey?c.tune.limit??2:n,g.handLimit-g.hand.length+1))};
  }
  const slots=slotsOf(g.hand,(id,j)=>i!==j&&(kind==='qfConvert'?isForge(cards[id]):
   kind==='qfBanish'?!cards[id].sword:kind==='qfKeep'?canKeep(g,j):true));
  return {kind,source:'hand',slots,min:kind==='qfConvert'||kind==='qfKeep'?0:1,max:1};
 }
 function apply(g,c,choice,indices,played){
  const {kind}=choice,n=c.tune.amount;
  if(kind==='qfBreak'||kind==='qfPetal'){
   if(kind==='qfPetal'&&!g.legacyQueenOffenseReplay)refill(g.queenForge.shards,1);
   const ref=choice.refs[indices[0]];
   if(!ref)return;
   if(kind==='qfBreak'){
    removeSlot(g,g.hand.indexOf(swords[ref.color]));
    fracture(g,ref.color,c);
   }
   if(ref.target!=null)salvo(g,g.enemies.map(e=>+(e.i===ref.target)),true);
   return;
  }
  if(kind==='qfSurvey'||kind==='qfLibrary'){
   const chosen=indices.map(j=>g.draw[j]);
   for(const j of (kind==='qfSurvey'?choice.slots:indices).slice().sort((a,b)=>b-a)){
    const start=g.draw.length-g.prepared.length;
    if(j>=start)g.prepared.splice(j-start,1);
    const [id]=g.draw.splice(j,1);
    if(!indices.includes(j))g.discardCard(id);
   }
   for(const id of chosen){const slot=g.hand.length;g.give(id);if(g.hand.length>slot)g.railSelected(slot)}
   return;
  }
  if(kind==='qfReady'){g.take(n,'card');played=Infinity}
  if(!indices.length)return;
  const j=indices[0]-(indices[0]>played?1:0),id=g.hand[j];
  if(kind==='qfKeep'){g.retained.push(g.handKeys[j]);return}
  if(kind==='qfConvert'){
   const next='qfC18'+(cards[id].base?'+':'')+(id.includes('~')?id.slice(id.indexOf('~')):'');
   g.hand[j]=next;
   g.events.push([-1,cards[id].name+' → '+cards[next].name,'strength']);
   return;
  }
  removeSlot(g,j);
  if(kind==='qfBanish'){g.exhaust(id);g.take(n,'card')}
  if(kind==='qfSort'){g.discardCard(id);g.take(1+(isForge(cards[id])?n:0),'card')}
  if(kind==='qfTop'||kind==='qfReady'){g.draw.push(id);g.prepared.push(id)}
 }
 function canKeep(g,j){
  const id=g.hand[j],c=printed(g,cards[id]);
  return !!c&&!c.keep&&!c.echo&&!c.ethereal&&id!=='ascentCurse'&&!g.fixedKeys?.includes(g.handKeys[j])&&
    !g.retained.includes(g.handKeys[j]);
 }
 function keepable(g){
  return g.queenForge?.throne&&!g.vialBattle?.keep?g.handKeys.filter((_,i)=>canKeep(g,i)):[];
 }
 function threat(g,e){
  if(!e.hp||e.device&&!g.enemies[e.owner??0]?.hp)return 0;
  return hits(g.intent(e)).reduce((a,b)=>a+b,0);
 }
 function hasOrders(g){
  if(!g.legacyQueenPetalsReplay)return false;
  if(g.queenTrial)return g.queenTrial.build==='audience';
  if(!g.queenForge)return false;
  const enables=id=>printed(g,cards[id])?.order||['C19','D12'].includes(cards[id]?.code);
  return !!g.queenForge.order||g.deck.some(enables)||g.hand.some(enables);
 }
 // Read the previous turn once, before its two use counters are cleared.
 const maxMajesty=3;
 function earnedMajesty(q,legacyOrders=false){
  const decree=legacyOrders?q.bowed&&Object.keys(q.bowed).length:q.order;
  return !!(q.uses.white||q.uses.black||q.fractured||decree);
 }
 function promisedTotal(q){return Object.values(q.promised||{}).reduce((sum,n)=>sum+n,0)}
 function majestyBlock(q){return q?.majesty?Math.floor(promisedTotal(q)*q.majesty/10):0}
 // Majesty uses the opening forecast before pressure, including all hits.
 function beginTrial(g){
  const q=g.queenForge;
  if(g.turn===1){
   if(awakened(g,1))deliver(g,['qfU13+']);
   if(awakened(g,2))gainPetals(g,2);
  }
  if(q.petals!=null){
   if(q.pendingPetals){gainPetals(g,q.pendingPetals);delete q.pendingPetals}
   if(q.grow){gainPetals(g,q.grow);g.pulse('qfD10')}
  }
  if(q.shards){
   const base=g.legacyQueenOffenseReplay?0:1;
   const added=refill(q.shards,base+(q.grow||0));
   if(added)g.events.push([-1,q.shards.name+'＋'+added,'strength']);
   if(added>base)g.pulse('qfD10');
  }
  if(g.queenTrial&&g.legacyQueenPetalsReplay&&g.queenTrial.build!=='audience')return trackReady(g);
  if(g.legacyQueenPetalsReplay&&(!g.queenTrial||hasOrders(g))){
   q.promised={};
   for(const e of g.enemies)if(e.hp)q.promised[e.i]=threat(g,e);
   if(!g.queenTrial&&g.owns('starter_queenForge')){
    // Runs started before Majesty was introduced acquire it in their next battle.
    if(g.turn===1&&!g.legacyMajestyReplay)q.majesty=0;
    const bonus=majestyBlock(q);
    if(bonus){
     g.gainBlock(bonus,false);
     g.events.push([-1,'女王の威厳 '+q.majesty+'　＋'+g.blockGain(bonus,false),'shield']);
    }
   }
  }
  if(g.queenTrial){
   if(g.legacyQueenPetalsReplay)return;
   trackReady(g);
  }
  if(q.pressNext){
   for(const e of g.enemies)if(e.hp&&q.pressNext[e.i])pressure(g,e,'first',q.pressNext[e.i]);
   delete q.pressNext;
  }
  if(g.bossPower===bossPower){
   q.scarred=true;
   forge(g,scarredForge);
   gainPetals(g,scarredPetals);
   g.pulse(bossPower);
  }
  if(q.startForge){forge(g,q.startForge);g.pulse('qfU06')}
  if(q.poise&&q.lastPlayed<=1){g.gainBlock(q.poise,false);g.pulse('qfU12')}
  if(q.danceNext){
   const k=q.danceNext,ref=location(g,k);
   if(ref){
    take(g,ref);
    q.freeBlade=k;
    g.events.push([-1,cards[swords[k]].name+'　0コスト','strength']);
   }
   delete q.danceNext;
  }
 }
 // Thresholds and the previous intent matter only when replaying a recorded run.
 const replayLimits={C18:[6,10],U17:[12,18],U18:[0,4],D11:[24,30],Order12:[12],Order6:[6]};
 const defianceRate=2;
 function replayDecree(g,order,e,solo){
  const attack=threat(g,e),obeys=attack<=order.limit+(solo&&g.queenForge.word?6:0);
  const stored=g.queenForge.defiance?.[e.i]||0;
  const extra=solo?stored:g.legacyQueenOffenseReplay?(g.queenTrial?stored:0):Math.floor(stored/defianceRate);
  const damage=obeys?order.power+(solo?soloBonus:0)+extra:g.legacyQueenOffenseReplay?0:order.power;
  return {damage,obeys,attack,extra};
 }
 function audience(g,order=g.queenForge.order){
  const solo=g.played===(g.queenForge.order?1:0);
  const bonus=solo&&g.queenForge.word?soloBonus:0,power=order.power+bonus;
  const foes=g.enemies.filter(e=>e.hp).map(e=>{
   const targeted=order.focus==null||order.focus===e.i;
   const hit=!targeted?{damage:0}:g.legacyQueenOrdersReplay?replayDecree(g,order,e,solo):{damage:power};
   return {e,targeted,...hit,shown:hit.damage?g.effectPower(e,hit.damage):0};
  });
  const values=foes.filter(t=>t.targeted).map(t=>t.shown);
  const range=values.length&&Math.min(...values)!==Math.max(...values);
  const shown=range?Math.min(...values)+'〜'+Math.max(...values):values[0]??power;
  return {power,shown,solo,bonus,foes};
 }
 function enforce(g){
  const q=g.queenForge,t=g.queenTrial||g.stats;
  if(g.phase!=='battle'||g.queenTrial&&t.build!=='audience'||!q?.order||q.settled||q.orderResolved)return false;
  const {solo,foes}=audience(g),legacy=!!g.legacyQueenOrdersReplay;
  g.events=[];g.breakdown=[];q.orderResolved=true;
  if(!q.shards?.left)q.settled=true;
  t.decrees=(t.decrees||0)+1;
  if(legacy){
   q.bowed={};
   const count=foes.filter(t=>t.obeys).length;
   t.complied=(t.complied||0)+count;
   if(solo&&count)t.alone=(t.alone||0)+1;
   if(count&&q.order.draw)g.drawDebt-=q.order.draw;
  }else if(q.order.draw)g.drawDebt-=q.order.draw;
  const counts=g.enemies.map(()=>0);
  for(const {e,damage} of foes)if(damage)counts[e.i]=1;
  if(counts.some(Boolean))g.events.push([-1,'forgeOrder','queen','crown',0,{counts}]);
  for(const {e,obeys,attack,damage,extra} of foes){
   if(!damage||!e.hp||g.enemies[e.i]!==e)continue;
   if(legacy&&obeys){
    q.bowed[e.i]=true;
    t.stopped=(t.stopped||0)+attack;
    g.events.push([e.i,'平伏','down']);
    if(extra)t.defied=(t.defied||0)+1;
   }
   g.hurt(e,damage,legacy,'effect');
  }
  g.check();
  return true;
 }
 // Resolve the order on a preview before reading incoming damage. A
 // defeated member of the pack immediately enrages its surviving partner.
 function projected(g){
  if(!g.queenForge?.order||g.queenForge.settled||g.queenForge.orderResolved)return g;
  const sim=g.previewBattle(g.target);
  enforce(sim);
  return sim;
 }
 // End choices refer to the post-decree formation. Preview first so cancelling
 // or passing an invalid allocation never kills a target or spends a petal.
 function settle(g,counts,keys=[]){
  const q=g.queenForge;
  if(!q||q.settled||g.phase!=='battle'||!Array.isArray(keys)||keys.length>(q.throne||0)||
     new Set(keys).size!==keys.length||keys.some(k=>!keepable(g).includes(k)))return false;
  const shots=!!q.shards?.left;
  if(shots){
   const preview=projected(g);
   if(!preview.defeated()){
    const sim=preview===g?g.previewBattle(g.target):preview;
    if(!salvo(sim,counts))return false;
   }else if(counts?.some(Boolean))return false;
  }else if(counts?.some(Boolean))return false;
  g.events=[];g.breakdown=[];
  g.retained.push(...keys);
  if(q.order)enforce(g);
  if(g.phase==='battle'&&g.queenForge===q){
   if(shots&&!g.defeated())salvo(g,counts);
   q.settled=true;
  }
  return true;
 }
 function curtain(g){
  const q=g.queenForge;
  return q?.curtain&&g.hand.filter(id=>cards[id]?.sword).length===1?q.curtain:0;
 }
 function endTurn(g){
  const q=g.queenForge;
  q.lastPlayed=g.played;
  if(q.plate){
   g.gainBlock(q.plate,false);
   if(!--q.plate)delete q.plate;
  }
  const guard=curtain(g);
  if(guard){g.gainBlock(guard,false);g.pulse('qfU16')}
  if(awakened(g,2))gainPetals(g,Math.floor((q.petalsPaid||0)/2));
  else if(g.awake==='queenForge2'&&g.energy>0){g.debt--;g.drawDebt--}
 }
 function rules(version){
  if(version==null)return queen;
  if(version==='forge')return hero;
  throw Error('この赤の女王のルール版には対応していません。');
 }
 const fresh=(legacy=false,oldPower=false,oldBalance=false)=>({...(legacy?{}:{petals:3}),...(legacy||oldPower?{classicBlades:true}:{evolutions:0}),...(oldBalance?{oldBalance:true}:{}),total:0,created:false,uses:{},again:{},pressure:{},
  next:{both:{},white:{},black:{}},lasting:{both:{},white:{},black:{}}});
 const stage=q=>q.fused?4:q.total>=50?3:q.total>=30?2:1;
 function turn(q,legacyOrders=false){
  if(q.majesty!=null&&q.majesty<maxMajesty&&earnedMajesty(q,legacyOrders))q.majesty++;
  q.uses={};q.again={};q.pressure={};
  delete q.petalsPaid;
  if(legacyOrders&&q.promised){
   q.defiance={};
   for(const [i,n] of Object.entries(q.promised))if(n&&!q.bowed?.[i])q.defiance[i]=defianceRate*n;
  }
  for(const key of ['fractured','order','bowed','settled','orderResolved','stopAfter','closing','freeBlade','firstPressure','firstForge','crownRecall'])delete q[key];
 }
 // Upgrade an in-flight save once, keeping its broken sword and unspent pieces.
 function migrate(q,oldOffense=false,legacyOrders=false,legacyPetals=false,run){
  // An old save cannot tell us which previous evolutions were spent.
  if(!legacyPetals&&!run?.legacyQueenEvolutionReplay){
   delete q.classicBlades;
   q.evolutions??=0;
  }
  if(!legacyPetals&&q.petals==null){
   q.petals=3+(q.shards?.left||0);
   if(q.shards)q.broken=q.shards.color;
   if(q.grow)q.grow*=2;
   if(q.keepsake)q.keepsake=Math.round(q.keepsake/3);
   // Already paid declarations still resolve once, as ordinary damage at
   // the next end step. The former trial-only cards would otherwise be dead draws.
   if(run?.queenTrial?.build==='audience'){
    const replacements={qfOrder12:'qfU17',qfOrder6:'qfC18'};
    for(const zone of ['deck','hand','draw','prepared','discard','gone']){
     if(run[zone])run[zone]=run[zone].map(id=>replacements[id]||id);
    }
   }
   for(const key of ['majesty','promised','shards','bowed','defiance','word','curtain','pressDraw'])delete q[key];
  }
  if(!legacyOrders){
   delete q.bowed;delete q.defiance;
   if(q.order)delete q.order.limit;
   if(q.next?.black)delete q.next.black.pierce;
  }
  if(q.shards&&!oldOffense)q.shards.damage=fragmentDamage[q.shards.color];
  delete q.guard;
  delete q.release;
  delete q.last;
  delete q.replayCost;
  if(run&&awakened(run,0)&&!q.fused&&q.total>=fusionAt)fuse(run);
 }
 // Only archived actions use the previous rules. Reconstruct their prices
 // so an old action still spends exactly the energy it originally spent.
 function replayForge(g,card){
  const q=g.queenForge,cost=q.replayCost??={white:6,black:6};
  if(g.legacyForgeReplay){
   for(const k of colors)cost[k]=Math.max(0,6-Math.floor((q.total-(q.last?.[k]||0))/10));
  }else if(card){
   const n=card.id.startsWith('amane_')?2:({B01:card.base?2:1,B02:1,H05:1,C01:1,C02:2,U15:1,D03:card.base?3:2})[card.code]||0;
   for(const k of colors)if(q.shards?.color!==k)cost[k]=Math.max(0,cost[k]-n);
  }
 }
 function resetReplayCost(q,k){
  if(!q.replayCost)return;
  q.replayCost[k]=6;
  (q.last??={})[k]=q.total;
 }
 // Put overflow on top in delivery order, keeping the prepared suffix in sync.
 function deliver(g,ids){
  const waiting=[];
  for(const id of ids){
   if(g.hand.length<g.handLimit)g.give(id);
   else waiting.unshift(id);
  }
  if(waiting.length){
   g.draw.push(...waiting);g.prepared.push(...waiting);
   g.events.push([-1,waiting.reverse().map(id=>cards[id].name).join('・')+'を山札の上へ','strength']);
  }
 }
 function fuse(g){
  const q=g.queenForge;
  for(const k of colors){
   const ref=location(g,k);
   if(ref)extract(g,ref);
  }
  q.fused=true;
  delete q.broken;
  if(q.freeBlade)q.freeBlade='red';
  if(q.danceNext)q.danceNext='red';
  deliver(g,[swords.red]);
 }
 // Project only the forge state. Hand movements and events belong to a real play.
 function forgeBonus(g){
  const q=g.queenForge;
  if(q.firstForge)return 0;
  return (currentBalance(q)?firstForgeBonus:0)+(g.awake==='queenForge0'?5:0);
 }
 function afterForge(g,n){
  const q=g.queenForge,bonus=forgeBonus(g);
  const total=q.total+n+bonus;
  const next={...q,total};
  if(bonus)next.firstForge=true;
  if(awakened(g,0)&&total>=fusionAt)next.fused=true;
  // Count every threshold crossed, including two in the same action.
  if(!q.classicBlades)next.evolutions=(q.evolutions||0)+stage(next)-stage(q);
  return next;
 }
 function forge(g,n,card){
  if(!(n>0)||g.legacyQueenPetalsReplay&&g.queenTrial?.build==='audience')return;
  const q=g.queenForge,before=stage(q),next=afterForge(g,n);
  n=next.total-q.total;
  q.total=next.total;
  if(!q.firstForge&&currentBalance(q))g.gainBlock(firstForgeBlock,false);
  if(next.firstForge)q.firstForge=true;
  if(!q.classicBlades)q.evolutions=next.evolutions;
  g.stats.maxForge=Math.max(g.stats.maxForge,q.total);
  g.events.push([-1,'鍛造＋'+n,'strength']);
  if(g.legacySwordReplay)replayForge(g,card);
  if(!q.created){
   q.created=true;
   deliver(g,colors.map(k=>swords[k]));
   g.events.push([-1,'create','sfx']);
  }
  if(awakened(g,0)&&!q.fused){
   if(next.fused)fuse(g);
   else if(stage(q)>before){
    const found=[];
    for(const k of colors){
     const ref=location(g,k);
     if(ref&&ref.pile!=='hand')found.push(extract(g,ref));
    }
    deliver(g,found);
   }
  }
  if(stage(q)!==before)g.events.push([-1,'evolve','queen',stage(q),stage(q),{forge:q.total}]);
 }
 function location(g,color){
  const id=swords[color];
  for(const pile of ['hand','draw','discard']){
   const slot=g[pile].indexOf(id);
   if(slot>=0)return {pile,slot};
  }
  return null;
 }
 function blade(q,color,pair=false){
  const red=color==='red';
  const cost=q.scarred||q.again[color]||q.freeBlade===color?0:q.replayCost?.[color]??swordCost;
  const bonus=(q.next.both.damage||0)+(pair?0:q.single||0)+(red?colors:[color]).reduce((v,k)=>v+(q.next[k].damage||0),0);
  const temper=currentBalance(q)&&q.total>=50?3:1;
  const base=((q.classicBlades?10:0)+q.total)*temper*(red?3:color==='white'?1:2);
  const multiplier=1+(q.evolutions||0);
  return {cost,base,bonus,multiplier,power:(base+bonus)*multiplier,spent:!!q.uses[color]&&!q.again[color]};
 }
 // Read the live bonuses, so the next sword, its compact label and its details
 // all reflect stacking, consumption and fusion without changing the printed card.
 function bladeEffects(q,color,bonus){
  const white=color!=='black'?q.next.white:null,black=color!=='white'?q.next.black:null;
  const effects=[];
  const add=(text,short)=>effects.push({text,short});
  if(black?.draw)add(black.draw+'枚引き、エネルギー＋'+black.energy,'引'+black.draw+' ⚡＋'+black.energy);
  if(white?.weak)add('攻撃前に全体へ弱体'+white.weak,'弱体'+white.weak);
  if(white?.cut)add('命中時、ターン中は筋力−'+white.cut,'筋力−'+white.cut);
  if(white&&q.lasting.white.block)add('毎回'+q.lasting.white.block+'ブロック','防御'+q.lasting.white.block);
  const damage=bonus-(q.single||0);
  if(damage)add('威力＋'+damage+'込み','威力＋'+damage);
  if(q.single)add('単独時＋'+q.single+'込み','単独＋'+q.single);
  if(q.dance)add('単独なら次ターンに'+(q.fused?'紅':'反対の剣')+'を0コストで回収','単独で回収');
  return effects;
 }
 // Only archived actions use these earlier numbers. Never mutate the card library.
 const earlierCards={
  C02:[14,17,{cost:2}],C03:[4,7,{cost:0,target:false,exile:true}],
  A04:[10,15,{cost:1}],C05:[5,8],C10:[5,8,{cost:0,target:true}],
  C11:[14,19],C12:[3,4],C14:[5,8],G06:[8,12],G08:[0,10]
 };
 function replayCard(c){
  const old=earlierCards[c.code];
  if(!old)return c;
  const tune={amount:old[c.base?1:0],cost:old[2]?.cost??c.cost};
  if(c.code==='G06')tune.forge=5;
  if(c.code==='C14')tune.nextDraw=1;
  return {...c,...old[2],tune};
 }
 function forgeValue(g,c){
  const n=c.tune.amount;
  if(c.code==='C01')return n+(!g.played?4:0);
  if(c.code==='C02'&&g.legacyQueenCardsReplay&&g.energy===0)return n+5;
  if(c.code==='U15')return n+(broken(g.queenForge)?5:0);
  return c.tune.forge??n;
 }
 function face(g,c){
  c=printed(g,c);
  if(g.queenForge?.fused&&c?.code==='D04')return {...c,desc:'次の単独斬りの翌ターン、紅の巨剣を手札へ。そのターンは0コスト。廃棄。'};
  if(g.queenForge&&c?.petal){
   if(c.breakColor){
    const k=c.breakColor,ok=canBreak(g,k),target=!ok&&k==='white';
    const recall=crownRecall(g,c,ok);
    const desc=ok?cards[swords[k]].name+'を砕く。'+breakText(g.queenForge,k,g):
     (target?'白の巨剣を砕けない。敵1体に弱体1。':'黒の巨剣を砕けない。6ブロック。');
    const face={...c,target,targetMode:target?'single':'self',desc};
    if(recall?.ref&&g.hand.length-1-Number(ok)<g.handLimit&&!(ok&&currentBalance(g.queenForge)&&afterForge(g,shatterForge).fused)){
     face.recallSword=recall.color;
     face.desc+=cards[swords[recall.color]].name+'を手札へ。';
    }
    return face;
   }
   if(c.code==='U19'){
    const count=petalCount(g),amount=c.tune.hit+c.tune.amount*count;
    return {...c,desc:c.desc.replace('6ダメージ。','合計'+amount+'ダメージ。')+'現在'+count+'枚。'};
   }
   if(c.petalCost==='all')return {...c,desc:c.desc.replace('支払った枚数だけ','現在'+g.queenForge.petals+'回')};
   if(c.petalCost&&!petalCost(g,c))c={...c,desc:c.desc.replace(/花弁を\d+枚消費。/,'花弁の支払いなし。')};
  }
  if(c?.order&&g.queenForge){
   const a=audience(g,c.order);
   const benefit=c.order.draw?'次のターンに追加で1枚引く。':'';
   return {...c,desc:g.queenForge.order?'勅令は宣言済み。次のターンに再び宣言できる。':
    (c.keep?'保留。':'')+'ターン終了時、'+(c.target?'敵1体':'敵全体')+'に'+a.shown+'ダメージ。'+benefit+
    (a.bonus?'《一言で十分だ》の加算込み。':'')+(c.exile?'廃棄。':'')};
  }
  if(g.queenForge&&c.breakColor){
   const k=c.breakColor,ok=canBreak(g,k),s=yieldPieces(g,k,c);
   return {...c,target:!ok&&k==='white',targetMode:!ok&&k==='white'?'single':'self',
    desc:ok?cards[swords[k]].name+'を砕き、'+s.name+'を'+s.left+'個得る。1個につき'+s.damage+'ダメージ。'+(s.block?'各6ブロック。':'一斉射後に弱体2。'):
     (k==='white'?'白の巨剣を砕けない。敵1体に弱体':'黒の巨剣を砕けない。ブロック')+c.tune.amount+'。'};
  }
  if(g.queenForge&&isForge(c)){
   const q=afterForge(g,forgeValue(g,c));
   const first=!g.queenForge.firstForge&&currentBalance(q);
   const opener=first?' 初回＋'+forgeBonus(g)+'、'+firstForgeBlock+'ブロック。':'';
   const mult=opener+(q.evolutions?' 次の巨剣 ×'+(1+q.evolutions)+'。':'');
   if(c.code!=='B01'&&c.code!=='B02')return mult?{...c,desc:c.desc+mult}:c;
   if(q.fused){
    const r=blade(q,'red');
    return {...c,desc:c.desc+mult+'紅の巨剣　全体'+r.power+'／'+r.cost+'コスト。'};
   }
   const w=blade(q,'white'),b=blade(q,'black');
   if(broken(q)){
    const white=broken(q)==='black',b=blade(q,white?'white':'black');
    return {...c,desc:c.desc+mult+(white?'白の巨剣':'黒の巨剣')+b.power+'／'+b.cost+'コスト。'+(white?'黒の巨剣':'白の巨剣')+'は粉砕中。'};
   }
   const price=w.cost===b.cost?'各'+w.cost:'白の巨剣'+w.cost+'・黒の巨剣'+b.cost;
   return {...c,desc:c.desc+mult+'白の巨剣'+w.power+'・黒の巨剣'+b.power+'／'+price+'コスト。'};
  }
  if(!c?.sword||!g.queenForge)return c;
  const {power,cost,spent,bonus}=blade(g.queenForge,c.sword);
  const effects=bladeEffects(g.queenForge,c.sword,bonus);
  const note=spent?'使用済み。':cost===0?'このターンは0コスト。':'';
  const echo=phantom(g);
  const hit=(c.target?'敵1体':'敵全体')+'に'+power+'ダメージ。保留。'+note;
  const follow=echo?(echo.color==='white'?'全体':'残りHP最大の敵')+'に追撃'+echo.power+'。':'';
  const bladeLabels=effects.map(e=>e.short);
  const desc=hit+effects.map(e=>e.text+'。').join('')+follow;
  const compact=hit+(bladeLabels.length?bladeLabels.join('・')+'。':'')+follow;
  return {...c,cost,desc,bladeLabels,bladeSummary:compact};
 }
 function cross(g,i){
  const color=cards[g.hand[i]]?.sword;
  if(!color||color==='red'||g.queenForge?.fused)return;
  const j=g.hand.indexOf(color==='white'?swords.black:swords.white);
  if(j>=0)return {kind:'cross',key:g.handKeys[i],otherKey:g.handKeys[j]};
 }
 function partner(g,i,mode){
  const pair=cross(g,i);
  if(!pair||mode?.kind!=='cross'||mode.key!==pair.key||mode.otherKey!==pair.otherKey||
    pair.key==null||pair.otherKey==null||pair.key===pair.otherKey)return -1;
  return g.handKeys.indexOf(pair.otherKey);
 }
 function price(g,i,mode,drawId){
  if(mode?.kind==='shatter')return 1;
  function unit(j,id){
   if(!drawId&&g.vortexFree?.includes(g.handKeys[j]))return 0;
   const off=drawId?0:(g.discounts[j]||0)+(g.seaFight?.amber?.[g.handKeys[j]]||0);
   const railOff=g.railDiscount?.(id,drawId?null:g.handKeys[j])||0;
   return Math.max(0,blade(g.queenForge,cards[id].sword).cost-off-railOff);
  }
  const single=unit(i,drawId??g.hand[i]);
  if(mode?.kind!=='cross')return single;
  const j=partner(g,i,mode);
  return j<0?Infinity:Math.max(0,single+unit(j,g.hand[j])-Number(awakened(g,0)));
 }
 function returnable(g){
  const q=g.queenForge;
  return activeColors(q).filter(k=>q.uses[k]===1&&!q.again[k]);
 }
 function recallError(g){
  const targets=returnable(g),refs=targets.map(k=>location(g,k));
  if(!targets.length)return 'このターンに振った、再使用できる巨剣がありません';
  if(refs.some(r=>!r))return '巨剣を回収できません';
  if(g.hand.length-1+refs.filter(r=>r.pile!=='hand').length>g.handLimit)return '巨剣を全て戻すには手札の空きが足りません';
  return '';
 }
 function valid(g,c,i,held,mode,sealed){
  const q=g.queenForge;
  if(!q||held||q.settled||petalCost(g,c)>q.petals)return false;
  if(c.order&&(q.order||c.code.startsWith('Order')&&g.queenTrial?.build!=='audience'||g.queenTrial&&g.queenTrial.build!=='audience'))return false;
  if(c.code==='L09'&&recallError(g))return false;
  if(!c.sword)return mode?.kind!=='cross'&&mode?.kind!=='shatter';
  if(!q.created||!activeColors(q).includes(c.sword)||broken(q)===c.sword||blade(q,c.sword).spent)return false;
  if(mode?.kind==='shatter')return !!g.legacyQueenPetalsReplay&&g.queenTrial?.build==='shard'&&!q.shards&&!q.fractured&&
   !q.uses[c.sword]&&mode.key!=null&&mode.key===g.handKeys[i];
  if(mode===undefined)return true;
  const j=partner(g,i,mode);
  if(j<0||sealed(g,j)||blade(q,cards[g.hand[j]].sword).spent)return false;
  return !(g.genesisBound(j)&&(g.chainSpent||g.genesisBound(i)));
 }
 function summon(g){
  const refs=[],faces=[];
  for(const color of activeColors(g.queenForge)){
   const ref=location(g,color);
   if(ref&&ref.pile!=='hand'){refs.push(ref);faces.push(swords[color])}
  }
  return {kind:'summon',source:'draw',refs,faces,slots:faces.map((_,j)=>j),min:0,max:1};
 }
 function take(g,ref){
  if(!ref||ref.pile==='hand'||g.hand.length>=g.handLimit)return;
  g.give(extract(g,ref));
 }
 function extract(g,ref){
  const {pile,slot}=ref;
  if(pile==='hand')return removeSlot(g,slot);
  if(pile==='draw'){
   const offset=slot-(g.draw.length-g.prepared.length);
   if(offset>=0)g.prepared.splice(offset,1);
  }
  return g[pile].splice(slot,1)[0];
 }
 // Prioritize the topmost decree, without changing other prepared cards.
 function seekOrder(g){
  const order=id=>printed(g,cards[id])?.order;
  if(g.queenForge.order||g.hand.some(order)||g.hand.length>=g.handLimit)return;
  for(const pile of ['draw','discard']){
   const slot=g[pile].findLastIndex(order);
   if(slot<0)continue;
   const name=cards[g[pile][slot]].name;
   take(g,{pile,slot});
   g.events.push([-1,'勅令《'+name+'》を手札へ','strength']);
   return;
  }
 }
 // Strength is shared in co-op and affects each hit before weakness and difficulty.
 // Restore only our own reduction after the enemy acts, preserving other changes.
 function intimidate(g,e,n,oldKind='each'){
  if(g.legacyQueenCardsReplay)return pressure(g,e,oldKind,n);
  if(!e.hp||g.blockDebuff(e,n))return;
  e.str-=n;
  e.queenStrLoss=(e.queenStrLoss||0)+n;
  g.events.push([e.i,'筋力−'+n,'down']);
 }
 function restoreStrength(e){
  if(!e.queenStrLoss)return;
  e.str+=e.queenStrLoss;
  delete e.queenStrLoss;
 }
 function pressure(g,e,kind,n){
  if(!e.hp)return;
  const cut=g.queenForge.pressure[e.i]??={first:0,each:0};
  cut[kind]+=n;
  g.events.push([e.i,n===Number.MAX_SAFE_INTEGER?'攻撃 0':(kind==='first'?'初撃':'各攻撃')+'−'+n,'down']);
 }
 // Block belongs to the shared enemy, even when the queen is the second player.
 function hinderGuard(g,e,n){
  if(!e.hp||g.legacyForgeReplay)return;
  const plan=g.intent(e);
  if(!(plan.guard||plan.move.coreGuard||plan.move.packGuard))return;
  const prior=e.queenGuardCut;
  e.queenGuardCut={turn:g.turn,amount:n+(prior?.turn===g.turn?prior.amount:0)};
  g.events.push([e.i,'防御予告−'+n,'down']);
 }
 function suppressGuard(plan,n){
  if(plan.guard>0)plan.guard=Math.max(0,plan.guard-n);
  if(plan.move.coreGuard||plan.move.packGuard){
   plan.move={...plan.move};
   for(const key of ['coreGuard','packGuard'])if(plan.move[key])plan.move[key]=Math.max(0,plan.move[key]-n);
  }
 }
 // The adjusted plan is used by both the intent label and the actual volley.
 function suppress(q,e,plan,legacyOrders=false){
  const cut=q.pressure[e.i];
  if(legacyOrders&&q.bowed?.[e.i]){
   plan.attack=0;plan.firstBonus=0;plan.pressure=true;
   if(plan.move.follow)plan.move={...plan.move,followPower:0};
   return;
  }
  if(!cut||!(plan.value>0||plan.move.follow))return;
  if(plan.value>0){
   const first=Math.max(0,plan.attack+(plan.firstBonus||0)-cut.first-cut.each);
   plan.attack=plan.hits===1?first:Math.max(0,plan.attack-cut.each);
   plan.firstBonus=first-plan.attack;
  }
  if(plan.move.follow)plan.move={...plan.move,followPower:Math.max(0,plan.move.followPower-cut.each-(plan.value>0?0:cut.first))};
  plan.pressure=true;
 }
 function packets(q,e,hits,legacyOrders=false){
  if(legacyOrders&&q?.bowed?.[e.i])return hits.map(()=>0);
  const cut=q?.pressure[e.i];
  return cut?hits.map((n,i)=>Math.max(0,n-cut.each-(i?0:cut.first))):hits;
 }
 function hits(plan){
  if(plan.packets)return plan.packets.slice();
  const amounts=plan.value>0?Array(plan.hits||1).fill(plan.attack):[];
  if(amounts.length)amounts[0]+=plan.firstBonus||0;
  for(let i=0;i<(plan.move.follow||0);i++)amounts.push(plan.move.followPower);
  return amounts;
 }
 // Reproduce the one-time block only for actions recorded before its removal.
 function replayGuard(g,c){
  const q=g.queenForge;
  if(g.queenTrial||!g.owns('starter_queenForge')||q.replayGuardTurn===g.turn)return;
  if(c){
   if(!['威圧','防御','勅令'].includes(c.group))return;
  }else if(g.turn<4||q.majesty==null)return;
  q.replayGuardTurn=g.turn;
  const total=promisedTotal(q);
  const n=Math.floor(g.turn>=4?total*2/3:total/2);
  if(n)g.gainBlock(n,false);
 }
 // Record only the actual target sequence. Rendering, sound and previews
 // never draw additional combat random numbers, including on overkill.
 function petalAttack(g,c,e,n,paid){
  const targets=[],live=t=>t?.hp&&g.enemies[t.i]===t;
  const hit=(t,power,kind='attack')=>{
   if(!live(t))return;
   targets.push(t.i);
   g.hurt(t,power,false,kind);
  };
  switch(c.code){
   case 'B01':for(const t of g.enemies.slice())hit(t,c.tune.hit);break;
   case 'B02':hit(e,c.tune.hit);break;
   case 'C03':
    for(let j=0;j<c.tune.hits&&live(e);j++)hit(e,c.tune.hit,'effect');
    break;
   case 'U17':
    for(let j=0;j<paid&&g.hp&&g.hasActiveEnemies();j++){
     const alive=g.enemies.filter(t=>t.hp);
     hit(alive[Math.floor(g.randomOrder.random()*alive.length)],n);
    }
    break;
   case 'D08':{
    const enemies=g.enemies.slice();
    for(let j=0;j<c.tune.hits&&g.hp&&g.hasActiveEnemies();j++)for(const t of enemies)hit(t,n);
    break;
   }
   case 'U19':hit(e,c.tune.hit+n*petalCount(g));break;
   default:hit(e,n);
  }
  if(targets.length&&!g.legacyQueenPetalsReplay)
   g.events.push([-1,'forgeRose','queen',c.code,stage(g.queenForge),{targets}]);
 }
 function skill(g,c,e,copy=0,paid=0){
  const n=c.tune.amount,q=g.queenForge;
  if(g.legacyQueenGuardReplay)replayGuard(g,c);
  if(c.fractured)return fracture(g,c.fractured);
  if(c.petal){
   switch(c.code){
    case 'C17':gainPetals(g,c.petalGain);return g.take(n,'card');
    case 'C19':gainPetals(g,c.petalGain);q.pendingPetals=(q.pendingPetals||0)+n;return;
    case 'U16':g.gainBlock(n);return g.take(1,'card');
    case 'C18':case 'U18':case 'U17':case 'U19':case 'D08':case 'D12':
     petalAttack(g,c,e,n,paid);
     return gainPetals(g,c.petalGain);
    case 'D03':return forge(g,n,c);
    case 'D09':q.keepsake=(q.keepsake||0)+n;return;
    case 'D10':q.grow=(q.grow||0)+n;return;
    case 'D11':q.plate=(q.plate||0)+n;return;
   }
  }
  if(c.order){
   q.order={...c.order,name:c.name,...(c.target?{focus:e.i}:{})};
   if(g.legacyQueenOrdersReplay)q.order.limit=replayLimits[c.code][c.base?1:0];
   g.events.push([-1,'勅令「'+c.name+'」','strength']);
   return;
  }
  if(c.breakColor){
   if(copy&&q.fractured)return;
   const shattered=canBreak(g,c.breakColor);
   if(shattered){
    removeSlot(g,g.hand.indexOf(swords[c.breakColor]));
    fracture(g,c.breakColor,c);
   }else if(c.breakColor==='black')g.gainBlock(n);
   else if(e?.hp)g.debuff(e,'weak',n);
   const recall=crownRecall(g,c,shattered);
   if(recall){
    q.crownRecall=true;
    if(recall.ref&&g.hand.length<g.handLimit){
     take(g,recall.ref);
     g.events.push([-1,cards[swords[recall.color]].name+'を回収','strength']);
    }
   }
   return;
  }
  switch(c.code){
   case 'B01':case 'B02':
    if(c.type==='攻撃')petalAttack(g,c,e,n,paid);
    return forge(g,forgeValue(g,c),c);
   case 'C02':
    if(!g.legacyQueenCardsReplay)g.debt--;
    return forge(g,forgeValue(g,c),c);
   case 'C03':
    petalAttack(g,c,e,n,paid);
    return forge(g,n,c);
   case 'C01':
    if(!copy&&!g.played&&c.openingEnergy)g.energy+=c.openingEnergy;
    return forge(g,forgeValue(g,c),c);
   case 'H05':case 'U15':return forge(g,forgeValue(g,c),c);
   case 'B07':g.debuff(e,'weak',n);g.debuff(e,'down',n);gainPetals(g,c.petalGain);break;
   case 'B08':return g.gainBlock(n);
   case 'B03':case 'G01':case 'C08':case 'C17':case 'C19':return g.gainBlock(n);
   case 'B04':pressure(g,e,'first',n);break;
   case 'B05':pressure(g,e,'each',n);break;
   case 'B06':g.enemies.forEach(t=>pressure(g,t,'each',n));break;
   case 'C05':q.next.white.cut=(q.next.white.cut||0)+n;break;
   case 'C06':q.next.black.draw=(q.next.black.draw||0)+n;q.next.black.energy=(q.next.black.energy||0)+(g.legacyQueenCardsReplay?1:2);break;
   case 'C10':
    if(g.legacyQueenCardsReplay){pressure(g,e,'first',n);break}
    for(const t of g.enemies)intimidate(g,t,n);
    break;
   case 'C11':
    g.gainBlock(n);
    if(c.tune.nextShield)g.nextShield+=g.blockGain(c.tune.nextShield);
    break;
   case 'C12':
    if(c.tune.intentBlock&&hits(g.intent(e)).length)g.gainBlock(c.tune.intentBlock);
    intimidate(g,e,n);g.take(1,'card');break;
   case 'C13':for(const t of g.enemies){
    intimidate(g,t,n,'first');
    hinderGuard(g,t,n);
   }break;
   case 'C14':g.gainBlock(n);g.drawDebt-=c.tune.nextDraw;break;
   case 'U07':for(const t of g.enemies)intimidate(g,t,n);break;
   case 'U06':q.startForge=(q.startForge||0)+n;break;
   case 'U08':g.gainBlock(n);g.take(1,'card');break;
   case 'U09':g.debt-=n;break;
   case 'U12':q.poise=(q.poise||0)+n;break;
   case 'U16':q.curtain=(q.curtain||0)+n;break;
   case 'U19':q.pressDraw=(q.pressDraw||0)+1;break;
   case 'U20':
    g.gainBlock(n);
    if(c.tune.strLoss)intimidate(g,e,c.tune.strLoss);
    else{q.pressNext??={};q.pressNext[e.i]=(q.pressNext[e.i]||0)+6}
    break;
   case 'D02':g.energy+=n;q.stopAfter=Math.min(q.stopAfter??Infinity,g.played+2);break;
   case 'D03':forge(g,n,c);q.closing=true;break;
   case 'D04':q.dance=true;break;
   case 'D05':q.throne=(q.throne||0)+1;break;
   case 'D06':pressure(g,e,'each',Number.MAX_SAFE_INTEGER);break;
   case 'D09':q.keepsake=(q.keepsake||0)+n;g.give('qfC15');break;
   case 'D10':q.grow=(q.grow||0)+1;g.give('qfC16');break;
   case 'D12':q.word=true;g.give('qfC18');break;
   case 'D13':
    e.str=Math.min(e.str||0,0);e.block=0;
    if(e.a10Strength)e.a10Strength=0;
    if(e.skillStrength)e.skillStrength=0;
    if(e.parrying)e.parrying=false;
    g.events.push([e.i,'王冠の重み','down']);break;
   case 'G06':g.gainBlock(n);return forge(g,forgeValue(g,c),c);
   case 'A04':q.next.both.damage=(q.next.both.damage||0)+n;break;
   case 'F06':
    q.next.white.weak=(q.next.white.weak||0)+n;
    if(c.tune.bonus)q.next.white.damage=(q.next.white.damage||0)+c.tune.bonus;
    break;
   case 'G08':
    if(g.legacyQueenOrdersReplay)q.next.black.pierce=true;
    q.next.black.damage=(q.next.black.damage||0)+n;break;
   case 'H08':q.lasting.white.block=(q.lasting.white.block||0)+n;break;
   case 'L09':
    for(const k of returnable(g)){
     take(g,location(g,k));
     q.again[k]=true;
    }
    break;
  }
  if(c.group==='威圧'&&!q.firstPressure){
   q.firstPressure=true;
   if(g.awake==='queenForge1'&&!awakened(g,1))g.gainBlock(5,false);
   if(q.pressDraw){
    g.take(q.pressDraw,'card');
    if(!g.legacyQueenOffenseReplay)seekOrder(g);
    g.pulse('qfU19');
   }
  }
 }
 function trackReady(g){
  const trial=g.queenTrial;
  if(trial.firstReady||!g.queenForge?.created||g.phase!=='battle'||!g.hp)return;
  if(g.hand.some((id,i)=>cards[id]?.sword&&g.canPlay(i)))trial.firstReady=g.turn;
 }
 function phantom(g){
  const q=g.queenForge,color=broken(q);
  if(color&&awakened(g,1)){
   const base=blade(q,color).base;
   return {color,power:currentBalance(q)?base:Math.floor(base/2)};
  }
 }
 // Snapshot both blades before consuming any limited effect. Extra activations
 // share permanent stats, never a second payment or a second one-shot bonus.
 function prepare(g,c,pair){
  const q=g.queenForge,blades=pair?colors:[c.sword],swing={};
  if(g.legacyQueenGuardReplay)replayGuard(g);
  for(const k of blades){
   swing[k]={...blade(q,k,pair),...q.next[k]};
   if(k==='red'){
    // White and black riders share one hit. The common bonus applies once.
    Object.assign(swing.red,q.next.white,q.next.black);
    q.next.white={};q.next.black={};
   }
   if(q.freeBlade===k)delete q.freeBlade;
   resetReplayCost(q,k);
   q.uses[k]=(q.uses[k]||0)+1;
   delete q.again[k];
   if(k!=='red')q.next[k]={};
   g.stats.swords++;
  }
  if(g.queenTrial){
   const t=g.queenTrial,key=pair?'cross':c.sword;
   t.firstReady??=g.turn;t.firstSwing??=g.turn;
   t[key]=(t[key]||0)+1;
  }
  if(!pair){
   delete q.single;
   if(q.dance){q.danceNext=q.fused?'red':c.sword==='white'?'black':'white';delete q.dance}
  }
  q.next.both={};
  // Both halves of a cross use the same charge. Copies and echoes use base only.
  if(q.evolutions)q.evolutions=0;
  const echo=phantom(g);
  const fx=swing.red?'forgeRed':pair?'forgeCross':swing.white?'forgeWhite':'forgeBlack';
  const detail={target:g.target,white:swing.white?.power,black:swing.black?.power};
  if(echo){swing.echo=echo;detail.echo=echo}
  if(swing.red)detail.red=swing.red.power;
  g.events.push([-1,fx,'queen',q.total,stage(q),detail]);
  return swing;
 }
 function strike(g,swing,target,copy){
  const white=swing.white||swing.red,black=swing.black||swing.red;
  const enemies=g.enemies.filter(t=>t.hp),boosted=new Set();
  const live=t=>t.hp&&g.enemies[t.i]===t;
  // The black blade grants its bonus on use, even if the white hit kills the target.
  if(!copy&&black?.draw&&!g.legacyQueenCardsReplay){g.energy+=black.energy;g.take(black.draw,'card')}
  if(!copy&&white?.weak){
   const attacking=enemies.filter(t=>{const p=g.intent(t);return p.value>0||p.move.follow});
   for(const t of enemies){
    const old=t.weak;
    g.debuff(t,'weak',white.weak);
    if(t.weak>old&&attacking.includes(t))boosted.add(t);
   }
  }
  const hit=(t,b)=>g.hurt(t,copy?b.base:b.power,!!g.legacyQueenOrdersReplay&&!copy&&!!b.pierce,'attack',false,Infinity,boosted.has(t));
  if(white)for(const t of enemies)if(live(t)){
   hit(t,white);
   if(!copy&&white.cut&&live(t))intimidate(g,t,white.cut,'first');
  }
  if(swing.black&&live(target)){
   hit(target,black);
   if(g.legacyQueenCardsReplay&&!copy&&black.draw&&live(target)){g.energy+=black.energy;g.take(black.draw,'card')}
  }
  // Only the original swing can restore the shattered sword. Its phantom
  // neither spends a second use nor borrows pending sword enhancements.
  if(!copy&&swing.echo){
   const echo=swing.echo,remaining=enemies.filter(live);
   if(echo.color==='white'){
    for(const t of remaining)if(live(t))g.hurt(t,echo.power,false,'attack');
   }else if(remaining.length){
    const t=remaining.reduce((a,b)=>b.hp>a.hp?b:a);
    echo.target=t.i;
    g.hurt(t,echo.power,false,'attack');
   }
  }
  const block=g.queenForge.lasting.white.block;
  if(white&&block)g.gainBlock(block,false);
 }
 function clear(g){
  for(let i=g.hand.length-1;i>=0;i--)if(cards[g.hand[i]]?.sword){
   g.hand.splice(i,1);g.handKeys.splice(i,1);g.discounts.splice(i,1);
  }
  for(const key of ['draw','discard','prepared'])g[key]=g[key].filter(id=>!cards[id]?.sword);
  delete g.queenForge;
 }
 function journey(Run,seed,level=0){
  const g=new Run('queen',seed,false,'forge').setAscension(level).campaign().enableVials();
  g.queenJourney={version:1};
  g.meetAlice();
  return g;
 }
 // Fixed openings are actual turns of a seeded fight. This keeps the draw,
 // discard, enemy rotation and hidden card keys consistent with free play.
 function trial(Run,{stage='pack',seed=7,level=0,extra=[],setup='',build='forge',legacy=false}={}){
  // Three naturally dealt hands with identical card IDs in the same order.
  const presets={pack:[17,'pack'],flurry:[18,'gaius'],guard:[253,'gaius'],heavy:[2293,'gaius'],cross:[5,'aul']};
  const battles={single:0,pack:'1-04',gaius:17,aul:15};
  if(setup){
   if(!Object.hasOwn(presets,setup))throw Error('不明な試遊盤面');
   [seed,stage]=presets[setup];level=0;extra=[];
  }
  if(!Object.hasOwn(battles,stage))throw Error('不明な試遊相手');
  const g=new Run('queen',seed,false,'forge');
  if(legacy){g.hero=priorHero;g.legacyQueenPetalsReplay=true}
  g.deck=trialDeck(build,legacy);
  // The preset draw slots are seeded. Leave unrestricted practice untouched.
  if(!legacy&&build==='audience'){
   // Let the pack act once without spending the all-petal attack.
   if(setup==='pack')[g.deck[7],g.deck[8]]=[g.deck[8],g.deck[7]];
  }else if(setup==='cross'&&build!=='audience'){
   g.deck=trialDeck('forge',legacy);
   g.deck[6]='qfU09+';
   if(!legacy){g.deck[5]=build==='shard'?'qfU17':'qfB08';g.deck[8]='qfB03'}
   if(!legacy&&build==='shard')g.deck[9]='qfU13';
  }else if(['flurry','guard','heavy','cross'].includes(setup)){
   g.deck[7]=!legacy&&build==='shard'?'qfC12+':'qfC10+';
   if(legacy||build!=='shard')g.deck[8]='qfC12+';
  }
  g.setAscension(level);
  const additions=build==='forge'?[...new Set(extra.filter(id=>(legacy?prototypePool:trialPool).includes(id)))]:[];
  g.queenTrial={stage,seed:g.seed,level:g.ascent,extra:additions,setup,build,...(legacy?{legacy:true}:{})};
  g.lab=true;g.relics=[];g.deck.push(...g.queenTrial.extra);
  if(stage==='pack')g.startFormation(battles.pack);
  else g.start(battles[stage]);
  function cast(id,choice){
   if(!g.play(g.hand.indexOf(id),choice))throw Error('試遊用の初手が変わりました');
  }
  if(setup==='pack'){
   if(build!=='audience'){
    cast('qfB02');g.aim(1);cast('qfB02');g.aim(0);
   }
   cast(!legacy&&build==='audience'?'qfB08':'qfB03');g.end();
  }
  if(setup==='guard')g.end();
  if(setup==='heavy'){g.end();g.end()}
  if(setup==='cross'&&build!=='audience'){
   cast('qfB01');cast('qfB02');g.end();
   cast('qfB01');cast('qfB02');
   // 明日の約束＋ grants the two extra energy for a real four-cost cross.
   cast('qfU09+',[g.hand.indexOf('qfB03')]);g.end();
   cast('qfB02');
  }
  if(setup)g.events=[];
  return g;
 }
 return {hero,priorHero,printed,gainPetals,spend,petalCost,petalCount,bloom,breakYield,broken,breakText,trialPool,trial,journey,hasOrders,trackReady,swords,colors,rules,fresh,oldInitial,migrate,replayCard,restoreStrength,stage,turn,forge,location,blade,face,cross,partner,price,
  choice,apply,titleOf,isForge,canBreak,keepable,settle,curtain,endTurn,forgeValue,forgeBonus,firstForgeBlock,shatterForge,garden,activeColors,awakened,phantom,fusionAt,scarredForge,
  maxMajesty,majestyBlock,earnedMajesty,
  builds,trialDeck,shatter,flowers,yieldPieces,refill,refillLimit,rejoin,salvo,beginTrial,threat,audience,enforce,projected,
  recallError,valid,summon,take,suppress,suppressGuard,packets,hits,skill,prepare,strike,clear};
}
if(typeof module!=='undefined')module.exports=createQueenForge;

'use strict';
function createJeff(heroes,cards){
// ID, name, type, lightning, costs, normal text, upgraded text, Megalos text or form name.
const specs=[
[0,"雷撃","攻撃",true,1,1,"単体に6ダメージ","単体に9ダメージ","神雷"],
[-1,"電磁障壁","スキル",true,1,1,"5ブロック","8ブロック","天空神の加護"],
[-2,"護神錬成","スキル",false,1,1,"アテナを錬成。重複時は8ブロック","アテナを錬成。重複時は11ブロック",null],
[-3,"神器錬成","スキル",false,1,1,"未錬成の神器を優先し、ランダムに1枚錬成する","未錬成の神器を優先し、ランダムに2枚錬成する。",null],
[1,"青電","攻撃",true,1,1,"単体に7ダメージ。帯電4を得る","単体に10ダメージ。帯電6を得る","単体に10ダメージ。帯電11を得る"],
[2,"雷光","攻撃",true,1,1,"単体に6ダメージ。弱体1、脱力1","単体に9ダメージ。弱体1、脱力1","このカードで帯電を消費したら1枚引く"],
[3,"連鎖雷撃","攻撃",true,1,1,"単体に4ダメージ×2","単体に6ダメージ×2","全体に6ダメージ×2"],
[4,"武器投射","攻撃",false,1,1,"単体に7ダメージ。このランで錬成した神器1種につき＋3","単体に10ダメージ。このランで錬成した神器1種につき＋3",null],
[5,"返し刃","攻撃",false,1,1,"単体に6ダメージ。このターンに神器を使用済みなら追加の攻撃で6ダメージ","単体に9ダメージ。このターンに神器を使用済みなら追加の攻撃で9ダメージ",null],
[6,"放電","スキル",true,0,0,"ライトニング3を2回","ライトニング3を3回","ライトニング3を5回"],
[7,"避雷結界","スキル",true,1,1,"8ブロック。帯電5を得る","11ブロック。帯電5を得る",null],
[8,"積層装甲","スキル",false,1,1,"5ブロック。このランで錬成した神器1種につき＋3ブロック","8ブロック。このランで錬成した神器1種につき＋3ブロック",null],
[9,"俊神錬成","スキル",false,1,1,"ヘルメスを錬成。錬成済みなら敵1体に脱力2","ヘルメスを錬成。錬成済みなら敵1体に脱力3",null],
[10,"手札整理","スキル",false,0,0,"手札1枚を捨て、2枚引く","手札1枚を捨て、3枚引く",null],
[11,"再起動","スキル",true,1,1,"6ブロック。このターンにパワーを使用済みなら2枚引く","9ブロック。このターンにパワーを使用済みなら2枚引く","12ブロック。このターンにパワーを使用済みなら3枚引く"],
[12,"雷雲形成","パワー",true,1,1,"毎ターン最初に雷を使った後、ライトニング7を1回追加する","毎ターン最初に雷を使った後、ライトニング10を1回追加する","雷を使うたびにライトニング10を1回追加する"],
[13,"帯電装甲","パワー",true,1,1,"毎ターン最初にブロックを得たとき、ライトニング7を発動","毎ターン最初にブロックを得たとき、ライトニング10を発動","ブロックを得るたびにライトニング10を発動"],
[14,"予測演算","パワー",true,1,1,"1枚引く。毎ターン最初に雷を使った後、1枚引く","2枚引く。毎ターン最初に雷を使った後、1枚引く","雷を使うたびに1枚引く"],
[15,"並列処理","パワー",true,1,1,"使用時に錬成枠を1つ増やし、1枚引く","使用時に錬成枠を2つ増やし、1枚引く","神器を錬成するたび1エネルギーを得る"],
[16,"戦神錬成","攻撃",false,1,1,"アレスを錬成。単体に4ダメージ×2","アレスを錬成。単体に6ダメージ×2",null],
[17,"電弧","攻撃",true,1,1,"全体に7ダメージ","全体に10ダメージ","全体に10ダメージ×2"],
[18,"雷霆一閃","攻撃",true,2,2,"単体に7ダメージ×3","単体に8ダメージ×3","単体に10ダメージ×3"],
[19,"一斉射出","攻撃",false,2,2,"敵全体に6ダメージを（錬成した神器）回与える","敵全体に7ダメージを（錬成した神器）回与える",null],
[20,"追い打ちの短剣","攻撃",false,0,0,"単体に5ダメージ。このターンに使用した神器1枚につき＋5","単体に7ダメージ。このターンに使用した神器1枚につき＋5",null],
[21,"試作兵装","攻撃",false,1,1,"単体に7ダメージ。ランダムな神器を1枚錬成","単体に9ダメージ。ランダムな神器を1枚錬成",null],
[22,"選択錬成","スキル",false,1,1,"異なる候補3種から選んで神器を1枚錬成","異なる候補5種から選んで神器を1枚錬成",null],
[23,"錬成還流","スキル",false,0,0,"4ブロック。このターン、神器を1枚使うと1エネルギーを得る","6ブロック。このターン、神器を1枚使うと1エネルギーを得る",null],
[24,"予備回線","スキル",true,1,1,"2枚引く。このターン次に使うパワーのコストを1下げる","3枚引く。このターン次に使うパワーのコストを1下げる","5枚引く。このターン次に使うパワーのコストを1下げる"],
[25,"蓄電障壁","スキル",true,2,2,"13ブロック。帯電10を得る","15ブロック。帯電10を得る","20ブロック。帯電20を得る"],
[26,"再接続","スキル",false,1,1,"捨て札からパワー1枚を選んで手札に戻し、1エネルギーを得る。廃棄","捨て札からパワー1枚を選んで手札に戻し、2エネルギーを得る。廃棄",null],
[27,"神々の招待状","スキル",false,0,0,"未錬成優先で神器をランダムに1枚錬成。廃棄",null,null],
[28,"避雷針","パワー",true,1,1,"神器を使用するたび、ライトニング7","神器を使用するたび、ライトニング10","神器を使用するたび、ライトニング10×2"],
[29,"並列思考","パワー",false,1,1,"ターン開始時に追加で1枚引く","ターン開始時に追加で2枚引く",null],
[30,"戦況解析","パワー",true,2,1,"パワー使用後に1枚引く",null,"パワーを使用するたびに1枚引く。最初の1枚もドローは1枚"],
[31,"再設計","パワー",true,1,1,"毎ターン最初に神器を使用したとき、1枚引く","毎ターン最初に神器を使用したとき、2枚引く","神器を使用するたび2エネルギーを得る"],
[32,"残響雷","パワー",true,1,1,"ライトニングが発動するたび、帯電3を得る","ライトニングが発動するたび、帯電5を得る","ライトニングが発動するたび、帯電5を得る。さらに1エネルギーを得る（全ての残響雷で毎ターン合計3回まで）"],
[33,"予備錬成","パワー",false,1,1,"前の自分のターンに神器を使用していれば、ターン開始時に未錬成の神器を優先してランダムに1枚錬成する",null,null],
[34,"月神錬成","パワー",false,1,1,"アルテミスを錬成。毎ターン開始時にライトニング3","アルテミスを錬成。毎ターン開始時にライトニング5",null],
[35,"アテナ・アップデート","パワー",true,1,1,"使用時に錬成枠を1つ増やし、アテナを錬成","使用時に錬成枠を2つ増やし、アテナを錬成","毎ターン最初にアテナの使用時効果が発動すると、さらに1エネルギーを得る"],
[36,"戦神の蹂躙","攻撃",true,2,2,"《アレス》を錬成。敵1体のブロックをすべて取り除き、その敵に6ダメージを4回与える","《アレス》を錬成。敵1体のブロックをすべて取り除き、その敵に8ダメージを4回与える","《アレス》を錬成。敵1体のブロックをすべて取り除き、その敵に10ダメージを4回与える"],
[37,"月下の狩猟神","攻撃",true,2,2,"《アルテミス》を錬成。敵単体に25ダメージ。手札のアルテミスの狙いを最大にする","《アルテミス》を錬成。敵単体に35ダメージ。手札のアルテミスの狙いを最大にする","《アルテミス》を錬成。敵単体に50ダメージ。手札のアルテミスの狙いを最大にする"],
[38,"狂乱の祝宴","スキル",true,1,1,"《ディオニソス》を錬成。敵全体に弱体3、脱力3","《ディオニソス》を錬成。敵全体に弱体5、脱力5","《ディオニソス》を錬成。敵全体に弱体10、脱力10"],
[39,"大海の支配者","攻撃",true,2,2,"《ポセイドン》を錬成。敵全体にライトニング7を3回発動","《ポセイドン》を錬成。敵全体にライトニング7を4回発動","《ポセイドン》を錬成。敵全体にライトニング10を5回発動"],
[40,"臨界放電","攻撃",true,2,2,"この戦闘で使った雷1枚につきライトニング10を1回。廃棄",null,"この戦闘で使った雷1枚とライトニング1回につきライトニング10を1回"],
[41,"万物を魅了する美","スキル",true,1,1,"《アフロディテ》を錬成。敵全体に脱力3。攻撃力が低下している敵1体につき8ブロックを得る","《アフロディテ》を錬成。敵全体に脱力3。攻撃力が低下している敵1体につき11ブロックを得る","《アフロディテ》を錬成。敵全体に脱力3。攻撃力が低下している敵1体につき13ブロックを得る。次のターン終了まで敵全体の筋力を10下げる"],
[42,"世界を欺く者","スキル",true,1,0,"《ヘルメス》を錬成。3枚引き、この効果で引いたカード1枚を選ぶ。次に使用するまでコスト0。戦闘終了で解除",null,"《ヘルメス》を錬成。3枚引き、この効果で引いたカードをコスト0。戦闘終了で解除"],
[43,"十三番目の神","スキル",false,13,13,"《ハーディス》を錬成。保留・廃棄。槍は0コスト、単体に130ダメージ、エセリアル・廃棄","《ハーディス》を錬成。保留・廃棄。槍は0コスト、単体に130ダメージ。廃棄",null],
[44,"蒼天の宣告","パワー",true,1,1,"自分のターン終了時、敵全体にライトニング10×2","自分のターン終了時、敵全体にライトニング10×3","自分のターン終了時、敵全体にライトニング10×5"],
[45,"オリュンポス・ネットワーク","パワー",false,3,3,"使用時に錬成枠＋2、未錬成優先で異なる2種をランダムに錬成。以降、自分のターン開始時に未錬成優先で1枚ランダムに錬成","使用時に錬成枠＋2、未錬成優先で異なる3種をランダムに錬成。以降、自分のターン開始時に未錬成優先で1枚ランダムに錬成",null],
[46,"神々の女王","パワー",true,2,2,"《ヘラ》を錬成。カードを2枚引く。「メガーロス！」中は追加で2エネルギー獲得","《ヘラ》を錬成。カードを2枚引く。「メガーロス！」中は追加で3エネルギー獲得","《ヘラ》を錬成。カードを5枚引く。「メガーロス！」中は追加で3エネルギー獲得。毎ターン最初の神器1枚は0コスト"],
[47,"全知の戦略神","パワー",true,2,2,"《アテナ》を錬成。ターン開始時にアテナが未錬成ならアテナを錬成。使用時と自分のターン開始時に10ブロック","《アテナ》を錬成。ターン開始時にアテナが未錬成ならアテナを錬成。使用時と自分のターン開始時に15ブロック","《アテナ》を錬成。ターン開始時にアテナが未錬成ならアテナを錬成。使用時と自分のターン開始時に15ブロック。ブロックした敵にライトニングX。Xはブロックしたダメージに等しい"],
[48,"不滅の太陽","パワー",true,2,2,"《アポロン》を錬成。毎ターン最初の雷にライトニング10を1回追加","《アポロン》を錬成。毎ターン最初の雷にライトニング10を2回追加","《アポロン》を錬成。雷を使うたびにライトニング10を2回追加"],
[49,"神器の鍛造者","パワー",true,2,2,"《ヘファイストス》を錬成。使用時と自分のターン開始時に、未錬成の神器を優先して3種から選んで1枚錬成","《ヘファイストス》を錬成。使用時と自分のターン開始時に、未錬成の神器を優先して2枚錬成","《ヘファイストス》を錬成。使用時と自分のターン開始時に、神器を3枚錬成"],
[50,"永遠の聖火","パワー",true,1,1,"《ヘスティア》を錬成。自分のターン終了時、このランで錬成した神器1種につき2ブロックを得る","《ヘスティア》を錬成。自分のターン終了時、このランで錬成した神器1種につき3ブロックを得る","《ヘスティア》を錬成。自分のターン終了時、このランで錬成した神器1種につき5ブロックを得る。残ったブロックを最大20持ち越す（《ヘスティア》所持中は最大10）"]
];
// Name, cost, activation, held effect.
const weapons=[
["ヘラ",2,"敵全体に神器の錬成数×6ダメージ。","他の神器を使うたび8ブロック。"],
["アテナ",2,"15ブロックを得る。このターン、ブロックした攻撃によるダメージを、攻撃してきた敵に跳ね返す。","自分のターン開始時に5ブロックを得る。"],
["アポロン",1,"敵1体に18ダメージ。与えたHPダメージ分のブロックを得る。","毎ターン最初の雷を1回コピーする。"],
["アフロディテ",1,"次の敵ターン終了まで敵全体の筋力−6。","手札にある間、敵全体の筋力−1。"],
["アレス",2,"敵1体に6ダメージ×5回。","攻撃の各ヒットに＋2ダメージ。"],
["アルテミス",1,"敵1体に20＋狙い×10ダメージ。ブロック無視。","ターン開始時に狙い＋1。最大3。"],
["ディオニソス",1,"敵全体に16ダメージ。このターンに先に使ったカード1枚につき＋4。","最初に使用するカードのコスト−1。"],
["ヘファイストス",1,"次のターン開始時に神器をランダムに1枚錬成。","毎ターン最初の神器錬成カードはコスト0。"],
["ヘルメス",0,"2枚引き、エネルギー＋1。","ターン開始時に追加で1枚引く。"],
["ポセイドン",2,"ランダムな敵に10ダメージ×3回。","単体雷撃の半分の威力が敵全体に波及。"],
["ヘスティア",1,"20ブロックを得て弱体効果を1つ解除。","ターン開始時に残ったブロックを最大10維持。"]
];
function weaponDescription(i){
 const [,,use,aura]=weapons[i];
 return use+(aura?'\n威光：'+aura:'');
}
const tiers={basic:[],common:[],uncommon:[],rare:[]};
const key=n=>'jf'+n, wid=i=>'jw'+i, ids=weapons.map((_,i)=>i);
const gods={16:4,34:5,36:4,37:5,38:6,39:9,41:3,42:8,46:0,47:1,48:2,49:7,50:10};
function register(id,name,type,cost,desc,mode,extra={}){
 cards[id]={id,name,type,cost,desc,art:0,owner:'jeff',targetMode:mode,target:mode==='single',tune:{cost},rarity:'basic',...extra};
 if(extra.light)cards[id].attribute='雷';
}
for(const [n,title,type,light,cost,plusCost,text,upgrade,full] of specs){
 const rarity=n<=0?'basic':n<=15?'common':n<=35?'uncommon':'rare';
 const artIndex=tiers[rarity].push(key(n))-1;
 for(const up of [false,true]){
  const id=key(n)+(up?'+':''),name=title+(up?'＋':'');
  const mode=[0,1,2,3,4,5,9,16,18,20,21,36,37].includes(n)?'single':[6,17,19,38,39,40,41].includes(n)?'area':'self';
  register(id,name,type,up?plusCost:cost,up&&n===27?text.replace("廃棄","保留・廃棄"):up&&upgrade?upgrade:text,mode,{n,up,rarity,artIndex,full,light,
   exile:[6,10,20,23,26,27,40,43].includes(n),keep:n===43||n===27&&up,...(up?{base:key(n)}:{upgrade:id+'+'})});
 }
}
weapons.forEach(([name,cost],i)=>{
 const mode=[2,4,5].includes(i)?'single':[0,3,6,9].includes(i)?'area':'self';
 register(wid(i),name,[0,2,4,5,6,9].includes(i)?'攻撃':'スキル',cost,weaponDescription(i),mode,{weapon:i,keep:true,exile:true});
});
register('jCollect','コンセンテス・ディ','スキル',0,'錬成数が1以上でメガーロス！に移行。保留・廃棄','self',{keep:true,exile:true});
register('jZeus','ゼウスの雷霆','攻撃',2,'生成済みの柱数×5ダメージ。保留・廃棄','single',{keep:true,exile:true,light:true});
for(const up of [false,true])register('jHades'+(up?'+':''),'ハーディス'+(up?'＋':''),'攻撃',0,'単体に130ダメージ。'+(up?'':'エセリアル・')+'廃棄','single',{ethereal:!up,exile:true,up,hades:true});
heroes.jeff={name:'ジェフ',selectionName:'ジェフ・グランファーネス',kana:'Jeff Grandfurnace',skill:'蒼雷＆神器',max:75,color:'#4285FF',
 hint:'戦闘開始時に《アテナ》を錬成する。レリックを押すと十二柱の生成履歴を確認できる。神器を手札に3種類揃えると「メガーロス！」が自動発動。神器が1種類以下になると解除。一部の雷やパワーが強化され、雷を使うたびにライトニング5が発動する。',
 initial:[0,0,0,0,-1,-1,-1,-1,-2,-3].map(key),opening:[0,-1,-2,-3,0].map(key),tiers,
 pool:[...tiers.common,...tiers.uncommon,...tiers.rare],rares:tiers.rare,labels:['神器錬成','ライトニング']};
const has=(g,i)=>g.hand.includes(wid(i)),powers=(g,n)=>g.activePowers.map(k=>cards[k]).filter(c=>c.owner==='jeff'&&c.n===n);
const live=g=>g.enemies.filter(e=>e.hp>0&&!e.untargetable), pick=g=>g.randomOrder(live(g))[0];
function start(g){
 g.pillars??=[]; g.stats.forged??=0;g.stats.bolts??=0;
 const permanent=g.foe.rematch||g.owns('jDesire');
 g.jeff={order:[],slots:g.awake==='jeff1'?5:3,mega:!!permanent,permanent:!!permanent,charge:0,light:0,aim:0,
  forge:0,boltCount:0,choices:[],jobs:[],used:0,off:[],t:{}};
}
function sync(g){
 const j=g.jeff;
 j.order=j.order.filter(i=>has(g,i));
 for(const id of g.hand){const i=cards[id]?.weapon;if(i!=null&&!j.order.includes(i))j.order.push(i)}
 if(!has(g,5))j.aim=0;
 if(j.order.length<=1&&!j.permanent)j.mega=false;
 if(!j.mega&&j.order.length>=3)enterMega(g);
}
function enterMega(g){
 // Set the state before drawing: a drawn weapon can call sync again.
 g.jeff.mega=true;
 // Older saves may still contain the manual activation card.
 const slot=g.hand.indexOf('jCollect');
 if(slot>=0){
  g.hand.splice(slot,1);g.handKeys.splice(slot,1);g.discounts.splice(slot,1);
 }
 for(const pile of [g.draw,g.discard]){
  const i=pile.indexOf('jCollect');
  if(i>=0)pile.splice(i,1);
 }
 zeus(g);
}
function record(g,i){
 if(!g.pillars.includes(i)){
  g.pillars.push(i);
  if(g.pillars.length===12)g.events.push([-1,'十二柱集結','strength']);
 }
}
function zeus(g){record(g,11);g.give('jZeus')}
function generate(g,i,athenaBlock){
 const j=g.jeff;
 record(g,i);g.stats.forged++;
 if(has(g,i))duplicate(g,i,athenaBlock);
 else if(j.order.length>=j.slots)weapon(g,i,pick(g),j.mega);
 else {g.give(wid(i));sync(g)}
 if(j.mega)g.energy+=powers(g,15).length;
}
function candidates(g,prefer=false){
 const j=g.jeff;
 if(j.order.length>=j.slots)return j.order.slice();
 const fresh=ids.filter(i=>!has(g,i));
 return prefer&&fresh.length?fresh:ids;
}
function random(g,n,prefer=true,distinct=false){
 const seen=[];
 while(n--){
  let pool=candidates(g,prefer);
  if(distinct&&pool.some(i=>!seen.includes(i)))pool=pool.filter(i=>!seen.includes(i));
  const i=g.randomOrder(pool)[0];if(i==null)break;
  seen.push(i);generate(g,i);
 }
}
function duplicate(g,i,athenaBlock=8){
 if(i===1)g.gainBlock(athenaBlock);
 else weapon(g,i,pick(g),g.jeff.mega);
}
function drawWeapon(g,i){
 const j=g.jeff;
 if(j.order.length>=j.slots){g.discard.push(wid(i));return}
 if(has(g,i)){duplicate(g,i);g.exhaust(wid(i));return}
 g.give(wid(i));sync(g);
}
function hit(g,e,n,pierce=false,light=false,bonus=0){
 if(!e?.hp||n<=0)return;
 g.hurt(e,n+bonus,pierce);
 if(light&&has(g,9))spread(g,e,n+bonus);
}
function spread(g,e,damage){
 for(const other of live(g))if(other!==e)effect(g,other,Math.floor(damage/2));
}
function effect(g,e,n,cap){
 if(!e?.hp||!n)return;
 const attack=g.resolvingAttack;g.resolvingAttack=false;
 try{g.hurt(e,n,false,'effect',false,cap)}finally{g.resolvingAttack=attack}
}
// The number attached to ライトニング is damage, never the number of triggers.
function boltDamage(card,mega){
 const value=text=>text?.match(/ライトニング([0-9０-９]+)/)?.[1];
 const amount=(mega?value(card.full):null)??value(card.desc);
 if(amount==null)throw new Error('Missing lightning damage: '+card.id);
 return Number(amount.normalize('NFKC'));
}
function bolts(g,count,area=false,damage=10,forced=null){
 const j=g.jeff,t=j.t;
 for(let i=0;i<count&&live(g).length;i++){
  const focus=g.enemies[t.focus];
  const targets=area?live(g):[forced??(focus?.hp?focus:pick(g))];
  t.bolts++;g.stats.bolts++;j.boltCount=(j.boltCount||0)+1;
  for(const e of targets){
   j.fixedBolt=true;
   try{effect(g,e,damage)}finally{delete j.fixedBolt}
   if(!area&&has(g,9))spread(g,e,damage);
  }
  // Count one activation even for an area bolt. Echo charge cannot recursively trigger Heart.
  for(const a of powers(g,32)){
   j.charge+=chargeGain(a,j.mega);
   if(j.mega&&(t.echoEnergy??0)<3){t.echoEnergy=(t.echoEnergy??0)+1;g.energy++}
  }
 }
}
function weaken(g,e,n){if(!g.blockDebuff(e,n))e.jDown=(e.jDown||0)+n}
function weapon(g,i,e,m,count=g.jeff.order.length){
 const j=g.jeff,t=j.t;
 const all=n=>live(g).forEach(x=>hit(g,x,n));
 switch(i){
 case 0:all(6*count);break;
 case 1:g.gainBlock(15);t.athenaReflect=true;
  if(m&&!t.athena){t.athena=true;g.energy+=powers(g,35).length}break;
 case 2:if(e){const hp=e.hp;hit(g,e,18);g.gainBlock(Math.max(0,hp-e.hp))}break;
 case 3:live(g).forEach(x=>weaken(g,x,6));break;
 case 4:for(let k=0;k<5;k++)hit(g,e,6);break;
 case 5:hit(g,e,20+10*j.aim,true);break;
 case 6:all(16+4*g.played);break;
 case 7:j.forge++;break;
 case 8:g.take(2,'card');g.energy++;break;
 case 9:for(let k=0;k<3;k++)hit(g,pick(g),10);break;
 case 10:g.gainBlock(20);for(const k of ['down','frail','weak','debt','drawDebt'])if(g[k]>0){g[k]=0;break}break;
 }
}
function turn(g){
 const j=g.jeff;
 j.previous=j.used;j.used=0;j.t={bolts:0,light:0,power:0};
 if(has(g,5))j.aim=Math.min(3,j.aim+1);
}
function bonus(g){return Number(has(g,8))+powers(g,29).reduce((n,c)=>n+1+Number(c.up),0)}
function queue(g,kind='pick',count=1){
 while(count-->0)g.jeff.jobs.push(kind);
}
function drain(g){
 const j=g.jeff;
 while(!j.choices.length&&j.jobs.length){
  const kind=j.jobs.shift();
  if(kind==='random'||kind==='fresh'){random(g,1,kind==='fresh');continue}
  if(kind==='network'){random(g,j.jobs.shift(),true,true);continue}
  if(kind==='athena'){if(!has(g,1))generate(g,1);continue}
  const options=kind==='any'?ids:g.randomOrder(candidates(g,kind==='freshPick'||kind==='openingPick')).slice(0,kind==='pick5'?5:kind==='forgePlus'||kind==='openingPick'?11:3);
  j.choices.push({kind,options});
 }
}
function forgeJobs(g,c){
 if(g.jeff.mega)queue(g,'random',3);
 else if(c.up)queue(g,'fresh',2);
 else queue(g,'freshPick');
}
function begin(g){
 const j=g.jeff;
 if(g.turn===1){
  generate(g,1);if(j.permanent)zeus(g);
  if(g.lab&&g.foe.rematch)generate(g,2); // 検証室の久遠戦はアポロン錬成済み
  if(g.awake==='jeff1')queue(g,'openingPick');
 }
 if(has(g,1))g.gainBlock(5,false);
 for(const c of powers(g,34))bolts(g,1,false,boltDamage(c,false));
 for(const c of powers(g,49))if(!j.mega&&!c.up)forgeJobs(g,c);
 for(const c of powers(g,47)){g.gainBlock(j.mega||c.up?15:10);queue(g,'athena')}
 if(g.bossPower==='OLYMPUS')queue(g,'fresh',3);
 queue(g,'fresh',powers(g,45).length);
 if(j.previous)queue(g,'fresh',powers(g,33).length);
 for(const c of powers(g,49))if(j.mega||c.up)forgeJobs(g,c);
 queue(g,'random',j.forge);j.forge=0;
 drain(g);
}
function choose(g,index){
 const j=g.jeff,q=j?.choices[0];
 if(q?.kind==='opening'&&index===-2){j.choices.shift();g.begin();return true}
 if(!q||!q.options.includes(index))return false;
 j.choices.shift();
 if(q.kind==='opening'){
  const id=g.draw.splice(index,1)[0];
  g.draw.splice(g.draw.length-j.selected,0,id);j.selected++;
  const more=g.draw.map((k,i)=>i<g.draw.length-j.selected&&cards[k].type==='パワー'?i:-1).filter(i=>i>=0);
  if(j.selected<2&&more.length)j.choices.push({kind:'opening',options:more});
  else g.begin();
 }else if(q.kind==='discard'){
  const [id]=g.hand.splice(index,1);g.handKeys.splice(index,1);g.discounts.splice(index,1);g.discard.push(id);sync(g);g.take(q.count,'card');
 }else if(q.kind==='retrieve'){
  g.give(g.discard.splice(index,1)[0]);g.energy+=q.energy??1;
 }else if(q.kind==='zero')freeDraw(g,index,false);
 else if(q.kind==='invoke'){j.t.invoke=true;weapon(g,index,pick(g),j.mega)}
 else generate(g,index);
 drain(g);sync(g);g.check();return true;
}
// Prefer the exact drawn copy. After a reshuffle, identical copies have only a card id.
function freeIndex(g,i){
 const id=g.hand[i],keys=g.handKeys,off=g.jeff.off;
 const exact=off.findIndex(x=>x.id===id&&x.key===keys[i]);
 if(exact>=0)return exact;
 const matches=off.map((x,k)=>[x,k]).filter(([x])=>x===id||x.id===id&&!keys.includes(x.key));
 if(!matches.length)return -1;
 let rank=0;
 for(let k=0;k<i;k++)if(g.hand[k]===id&&!off.some(x=>x.key===keys[k]))rank++;
 return matches[rank]?.[1]??-1;
}
function freeDraw(g,i,permanent){
 const id=g.hand[i],key=g.handKeys[i],idx=freeIndex(g,i);
 if(idx<0)g.jeff.off.push({id,key,permanent});
 else if(permanent)g.jeff.off[idx]={id,key,permanent};
}
function discount(g,c){
 const j=g.jeff;
 if(!c)return 0;
 if(c.n===43&&g.pillars.length===12)return 13;
 if(c.weapon!=null&&j.mega&&!j.used&&powers(g,46).length)return c.cost;
 if(has(g,7)&&!j.t.forge&&isForge(c))return c.cost;
 let off=has(g,6)&&!g.played?1:0;
 if(c.type==='パワー')off+=g.awake==='jeff2'&&j.t.power<2?c.cost:j.t.discount||0;
 return off;
}
function isForge(c){return c.owner==='jeff'&&(c.n in gods||[-2,-3,9,21,22,27,35,45].includes(c.n)||c.origin==='jf0')}
function chargeGain(c,mega){
 const value=text=>text?.match(/帯電([0-9０-９]+)(?:を得る|と)/)?.[1];
 const amount=(mega?value(c.full):null)??value(c.desc);
 return amount?Number(amount.normalize('NFKC')):Number(!!c.light);
}
function view(g,c){
 const j=g.jeff;
 if(!j||c.owner!=='jeff')return c;
 const m=j.mega,u=+!!c.up,n=c.n;
 let {name,desc}=c;
 if(c.id==='jZeus'&&g.pillars)desc='単体に'+g.pillars.length*5+'ダメージ。保留・廃棄';
 if(n===43&&g.pillars)desc+='。十二柱 '+g.pillars.length+'/12';
 if(m&&n<=0&&c.full){
  if(!c.origin)name=c.full+(u?'＋':'');
  desc=['単体に'+(12+3*u)+'ダメージ'+(c.origin?'。神器を1枚錬成。':''),(10+3*u)+'ブロック',c.desc,c.desc][-n];
 }else if(m&&c.full){
  desc=[2,14,15,31,35].includes(n)?desc.replace(/。$/,'')+'。'+c.full:c.full;
  if(n===40)desc+='。廃棄';
  if(n===14)desc=(u?2:1)+'枚引く。'+c.full;
 }
 return {...c,desc,name,reproduced:m&&!!c.full,megaArt:m,targetMode:m&&n===3?'area':c.targetMode,target:m&&n===3?false:c.target};
}
function resolve(g,c,e){
 const j=g.jeff,t=j.t,m=j.mega,n=c.n,u=+!!c.up,len=j.order.length;
 const draw=k=>g.take(k,'card'),block=k=>g.gainBlock(k);
 // Spend once per lightning attack, applying the same bonus to each direct hit.
 const bonus=c.light&&c.type==='攻撃'?j.charge:0;
 if(bonus)j.charge=0;
 const single=(v,p=false)=>hit(g,e,v,p,c.light,bonus);
 const areaHit=(x,v)=>hit(g,x,v,false,false,bonus);
 const all=v=>live(g).forEach(x=>areaHit(x,v));
 if(c.id==='jCollect')return enterMega(g);
 if(c.id==='jZeus')return single(g.pillars.length*5);
 if(c.hades)return single(130);
 if(c.weapon!=null){
  const i=c.weapon;
  if(has(g,0)&&i!==0)block(8);
  weapon(g,i,e,m,len+Number(!j.auto));
  return;
 }
 if(n in gods)generate(g,gods[n]);
 switch(n){
 case 0:single((m?12:6)+3*u);break;
 case -1:block((m?10:5)+3*u);break;
 case -2:generate(g,1,8+3*u);break;
 case -3:random(g,1+u);break;
 case 27:random(g,1);break;
 case 1:single(m||u?10:7);break;
 case 2:single(6+3*u);g.debuff(e,'weak',1);g.debuff(e,'down',1);if(m&&bonus)draw(1);break;
 case 3:for(let k=0;k<2;k++)m?all(6):single(4+2*u);break;
 case 4:single(7+3*u+3*g.pillars.length);break;
 case 5:single(6+3*u);if(j.used)single(6+3*u);break;
 case 6:bolts(g,m?5:2+u,false,boltDamage(c,m));break;
 case 7:block(8+3*u);break;
 case 8:block(5+3*u+3*g.pillars.length);break;
 case 9:if(has(g,8))g.debuff(e,'down',2+u);else generate(g,8);break;
 case 10:j.choices.push({kind:'discard',options:discardable(g),count:2+u});break;
 case 11:block(m?12:6+3*u);if(t.power)draw(m?3:2);break;
 case 14:draw(1+u);break;
 case 15:j.slots+=1+u;draw(1);break;
 case 16:for(let k=0;k<2;k++)single(4+2*u);break;
 case 17:all(m?10:7+3*u);if(m)all(10);break;
 case 18:for(let k=0;k<3;k++)single(m?10:7+u);break;
 case 19:for(let k=0;k<len;k++)all(6+u);break;
 case 20:single(5+2*u+5*j.used);break;
 case 21:single(7+2*u);random(g,1,false);break;
 case 22:queue(g,u?'pick5':'pick');break;
 case 23:block(4+2*u);t.predict=(t.predict||0)+1;break;
 case 24:draw(m?5:2+u);t.discount=(t.discount||0)+1;break;
 case 25:block(m?20:13+2*u);break;
 case 26:{
  const options=g.discard.map((k,i)=>cards[k].type==='パワー'?i:-1).filter(i=>i>=0);
  if(options.length)j.choices.push({kind:'retrieve',options,energy:1+u});
  break;
 }
 case 35:j.slots+=1+u;generate(g,1);break;
 case 36:e.block=0;for(let k=0;k<4;k++)single(m?10:6+2*u);break;
 case 37:single(m?50:25+10*u);if(has(g,5))j.aim=3;break;
 case 38:for(const x of live(g)){g.debuff(x,'weak',m?10:3+2*u);g.debuff(x,'down',m?10:3+2*u)}break;
 case 39:bolts(g,m?5:3+u,true,boltDamage(c,m));break;
 case 40:bolts(g,j.light+(m?j.boltCount||0:0),false,boltDamage(c,m));break;
 case 41:for(const x of live(g)){g.debuff(x,'down',3);if(m)weaken(g,x,10)}block((m?13:8+3*u)*live(g).filter(x=>x.jDown||x.down).length);break;
 case 42:{
  const start=g.hand.length;draw(3);
  const options=g.hand.map((_,i)=>i).slice(start);
  if(m)for(const i of options)freeDraw(g,i,true);
  else if(options.length)j.choices.push({kind:'zero',options});
  break;
 }
 case 43:g.give('jHades'+(u?'+':''));break;
 case 45:j.slots+=2;random(g,2+u,true,true);break;
 case 46:draw(m?5:2);if(j.mega)g.energy+=m?3:2+u;break;
 case 47:block(m||u?15:10);break;
 case 49:forgeJobs(g,c);break;
 }
 drain(g);
}
function discardable(g){return g.hand.map((_,i)=>i)}
function copyFirst(g,c){
 return !!c.light&&!g.jeff.t.light&&has(g,2);
}
function before(g,c,e){
 const j=g.jeff,t=j.t;
 if(c.type==='攻撃'&&c.target&&g.owns('jBrand')&&t.focus==null)t.focus=e.i;
 if(isForge(c)&&has(g,7))t.forge=true;
 if(c.weapon!=null&&!j.auto){
  if(t.predict){g.energy+=t.predict;t.predict=0}
  j.order=j.order.filter(i=>i!==c.weapon);
 }
}
function after(g,c,cost){
 const j=g.jeff,t=j.t,m=j.mega;
 if(c.type==='パワー'){
  t.power++;t.discount=0;
  if(g.awake==='jeff2')g.take(1,'card');
  if(t.power===1&&g.owns('jMyth')){
   const i=g.draw.findLastIndex(k=>cards[k].type==='パワー');
   if(i>=0)g.give(g.draw.splice(i,1)[0]);
  }
  g.take(powers(g,30).length,'card');
 }
 if(c.light){
  if(m)bolts(g,1,false,5);
  j.light++;t.light++;
  for(const a of powers(g,48))if(m||t.light===1)bolts(g,m||a.up?2:1,false,boltDamage(a,m));
  if(m||t.light===1){
   for(const a of powers(g,12))bolts(g,1,false,boltDamage(a,m));
   g.take(powers(g,14).length,'card');
  }
  const gained=c.n===32?1:chargeGain(c,m); // Echo grants its printed charge per bolt.
  j.charge+=gained;
  if(g.awake==='jeff0'){
   j.heartProgress=(j.heartProgress??0)+gained;
   while(j.heartProgress>=2){
    j.heartProgress-=2;
    bolts(g,2,!t.heart);t.heart=true;
   }
  }
 }
 if(c.weapon!=null){
  j.used++;
  for(const a of powers(g,28))bolts(g,m?2:1,false,boltDamage(a,m));
  for(const a of powers(g,31)){
   if(j.used===1)g.take(a.up?2:1,'card');
   if(m)g.energy+=2;
  }
  const last=j.order.length<=1&&!j.permanent;
  if(last)j.mega=false;
  if(!j.auto&&!j.piece&&g.owns('jPiece')){j.piece=true;generate(g,c.weapon)}
 }
 sync(g);
}
function onBlock(g){
 const j=g.jeff,t=j.t;
 if(t.block&&!j.mega)return;
 t.block=true;for(const a of powers(g,13))bolts(g,1,false,boltDamage(a,j.mega));
}
function end(g){
 const j=g.jeff;
 for(const c of powers(g,50)){
  g.gainBlock((j.mega?5:c.up?3:2)*g.pillars.length,false);
  if(j.mega&&!has(g,10))j.flameCarry=20;
 }
 for(const c of powers(g,44))bolts(g,j.mega?5:c.up?3:2,true,boltDamage(c,j.mega));
}
function cleaned(g){
 const j=g.jeff;
 if(g.owns('jDesire')){
  // Snapshot after cleanup. Weapons drawn by this volley wait until the next turn.
  const batch=j.order.filter(i=>has(g,i));
  const old=g.target;
  g.handKeys=g.hand.map(()=>-(++g.cardSerial));g.discounts=[];
  j.auto=true;
  try{
   for(const i of batch){
    const slot=g.hand.indexOf(wid(i));
    if(slot<0)continue;
    const target=pick(g);
    if(!target)break;
    g.target=target.i;
    g.play(slot,undefined,false,true);
    if(g.phase!=='battle'||!g.hp)return;
   }
  }finally{
   delete j.auto;
   if(g.enemies[old]?.hp)g.target=old;
  }
 }
 sync(g);
}
function reflect(g,e,n,blocked){
 if(g.jeff.t.athenaReflect)effect(g,e,blocked,blocked);
 if(blocked>0&&g.jeff.mega)for(const a of powers(g,47))bolts(g,1,false,blocked,e);
}
return {start,sync,turn,begin,bonus,view,generate,drawWeapon,choose,discount,freeIndex,discardable,copyFirst,before,after,resolve,onBlock,end,cleaned,reflect,has,weapons,weaponDescription,wid,ids,weapon,pick};
}
if(typeof module!=='undefined')module.exports=createJeff;

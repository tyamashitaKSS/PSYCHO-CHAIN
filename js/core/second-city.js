'use strict';
// Waterlogged city. Only plain values are stored in the run so event substeps survive a reload.
function createSecondCity(cards,items,encounters,city,games){
 const scenes=[
  ['消印は明日','水底のポストが、君の名前の書かれた手紙を吐き出した。「明日の君へ。こちらから送れるものは、一つだけだ。」'],
  ['鯨の停車駅','鯨が汽笛を鳴らした。切符は七枚、合図は三つ。同じ切符で二度は乗れない。'],
  ['水位線の屋台','水面すれすれのカウンターに丼が並ぶ。「替え玉、何年ぶりカナ」。潜水服の店主が嬉しそうに湯切りをした。'],
  ['十三番排水弁','針が赤い目盛りを越えた。十三秒だけ、水位を十三に保て。'],
  ['海月の街灯','街灯の中で海月が明滅する。君の手が動くたびに、ほんの少し遅れて触手が同じ形を作る。'],
  ['海底金庫の引き揚げ','クレーンが金庫を引き上げた。鍵穴には硬貨の投入口があり、側面に引き揚げ業者の買い取り札が貼ってある。'],
  ['珊瑚の連弾','沈んだ音楽室で、青い手が伴奏だけを弾いている。右半分の鍵盤には一粒も砂が積もっていない。'],
  ['最後の気泡','小さな芽が街ひとつ分の空気を抱えている。泡に顔を寄せると、雨上がりの土の匂いがした。'],
  ['片道の渡し賃','「重いものをひとつ、ここへ」。面をつけた渡し守が櫂で舟底を叩く。誰かの後悔が薄い札になって積もっていた。'],
  ['潜水士の金魚鉢','古い潜水帽の中を金色の魚が泳いでいる。留め金を外すと、一匹ずつ硬貨に戻っていく。'],
  ['海底へ沈む泡','吐いた泡が足元に沈む。白フードの男が水面の裏側に立っていた。「あの交差点で、君は一つ選んだね。今も、同じものが欲しいかい？」'],
  ['沈没船の競売','傾いた客船の大広間。シャンデリアに腰かけた競売人が木槌でグラスを叩いた。「お客様、札を上げる前に最後の品までご覧ください」'],
  ['潮だまりの標本室','水の引いた理科室。空のガラス瓶にだけ、君の持ち物の名前が書かれていた。「棚を一つ空けてくれたら、君の標本を飾れるんだけどね」'],
  ['沈黙の聖歌隊','沈んだ礼拝堂で、少年少女が声を出さずに歌っている。指揮者がこちらを振り返り、唇に指を当てた。'],
  ['海溝の救難信号','「こちら、潜水艇アカリ。乗員は三名。……まだ、三名います」船体に巻きついた触腕が、ゆっくりと三つの丸窓を覆い始める。']
 ];
 const relics={
  stamp:['明日の切手','1ターン目終了時、手札を1枚封入できる。次のターンに戻し、そのターン中はコスト0。'],
  pass:['鯨の乗車券','各戦闘で1回、同じターンに続けて使った2枚の消費コストが合計3なら、エネルギー＋1、2枚引く。'],
  noodle:['替え玉無料券','各戦闘で1回、カードの使用後に手札が0枚になると2枚引く。'],
  gauge:['十三番の圧力計','カードに累計13エネルギー支払うたびに敵全体に13ダメージ。戦闘をまたいで持ち越す。'],
  jelly:['海月の灯火','前ターン最後に使ったスキルをターン開始時にコピー。コピーはエセリアル・廃棄。生成したコピーは対象外。'],
  shell:['黄金の抜け殻','戦闘開始時、所持金50Gごとに3ブロック。最大18。'],
  oar:['渡し守の櫂','毎ターン最初の廃棄時、1枚引きエネルギー＋1。'],
  bowl:['小さな金魚鉢','金魚は1匹から。ショップで累計50G使うごとに1匹増え、最大5匹。ターン終了時、1匹ごとにランダムな敵1体に2ダメージ。'],
  reverse:['硬貨の裏面','各戦闘で《逆さまの硬貨》のコスト軽減を使った後、2枚引く。'],
  tiara:['真珠のティアラ','戦闘開始時に敏捷＋1。競売でほかの客が落札した品1つにつきさらに＋1。'],
  hammer:['競売人の木槌','直前より多くのコストを払ってカードを使うと敵全体に8ダメージ。同じターン中に3回まで。'],
  first:['一番札','初手に山札で最も基本コストが高いカードを追加で1枚引く。そのカードは1ターン目のみコスト−1。'],
  coral:['共生サンゴ','戦闘開始時に筋力＋2、敏捷＋2。'],
  bell:['無音の鐘','アタックを使わなかった自分のターンの終了時、敵全体に12ダメージ。'],
  robe:['聖歌隊の法衣','スキルを使わなかった自分のターンの終了時に10ブロック。'],
  fork:['輪唱の音叉','隣り合う種類が異なるカードを同一ターン中に3枚続けて使うとエネルギー＋1。毎ターン1回。'],
  beacon:['救難灯','各戦闘で1回、HPが半分以下でターンを迎えるとエネルギー＋2、HP8回復、16ブロック。']
 };
 for(const [art,[key,[name,desc]]] of Object.entries(relics).entries()){
   const id='s2_'+key;items[id]={id,name,desc,art,source:'第2面イベント',rarity:'rare'};
 }
 function special(id,name,cost,desc,props={},plus){
   const c={id,name,cost,desc,tune:{cost},owner:'shared',art:0,artIndex:0,sea:id,type:'スキル',target:false,targetMode:'self',rarity:'rare',exile:true,...props};
   if(plus){
     c.upgrade=id+'+';
     const up={...c,id:c.upgrade,name:name+'＋',base:id,...plus};delete up.upgrade;up.tune={cost:up.cost};
     Object.defineProperty(cards,up.id,{value:up,configurable:true});
   }
   Object.defineProperty(cards,id,{value:c,configurable:true});
 }
 special('s2split','海月の分裂',1,'別のスキル1枚を2枚コピー。コピーはこのターンコスト−1。同名は選べない。',{pick:'seaSplit'},{cost:0});
 special('s2vault','海底金庫',2,'錠前を1つ外す。3回開錠すると勝利後に報酬。1戦闘1回。',{keep:true,noCopy:true});
 special('s2score','二人分の楽譜',1,'山札からアタックとスキルを1枚ずつ選んで手札に加える。',{pick:'seaScore'},{cost:0});
 special('s2bubble','最後の気泡',2,'このターン、初めてブロックを超えた敵の攻撃1ヒットのHPダメージを0にする。',{keep:true},{cost:1});
 special('s2regret','未練',0,'使用不可。通常のカード削除で取り除ける。',{type:'呪い',unusable:true,exile:false});
 special('s2shoal','黄金の群れ',1,'4ダメージ×3。倒すと20G（1戦闘1回）。',{type:'攻撃',target:true,targetMode:'single'},{desc:'4ダメージ×4。倒すと20G（1戦闘1回）。'});
 special('s2double','双重偏向',1,'手札を2枚まで選び、このターン中のコストを0にする。',{pick:'seaDouble'},{cost:0});
 special('s2rope','救助ロープ',2,'乗員を1人救助し、援護先を1人選ぶ。全員で1ターン1回。',{pick:'seaRope',noCopy:true,exile:false,ethereal:true});
 function boss(key,n,name,hp,moves,trait,rule,tip){
   encounters[key]={sea:true,sector:2,local:-1,kind:'elite',place:scenes[n-1][0],name,hp,hpPerFloor:0,moves,trait,rule,tip};
 }
 boss('hermit',6,'金庫ヤドカリ',150,[[16],[-20],[6,3]],'金庫の錠前','錠前の破壊で本体の筋力＋5。錠前も倒すと黄金の抜け殻を獲得。','増水時、錠前へのダメージは2倍。同時撃破も有効。');
 boss('ferryman',9,'面の渡し守',160,[[12],[6,2],[22]],'三途の渡し賃','水位に対応する預け札で行動が変わる。','攻撃なら追撃6、スキルなら敵に12ブロック、パワーなら次のドロー−1。');
 boss('wreck',15,'沈船喰らい',170,[[14],[5,3],[24]],'沈む潜水艇','満潮の終わりに予告された区画が浸水する。','救助ロープで乗員を救え。撃破すると浸水前の全員を救助。');
 const battles={6:'hermit',9:'ferryman',15:'wreck'};
 const toppings=[['煮卵',20,'最大HP・現在HP＋4'],['チャーシュー',30,'次の戦闘で筋力＋3'],['海苔',20,'次の初手に20ブロック'],['ニンニク',30,'次の戦闘で毎ターンエネルギー＋1'],['替え玉',40,'《替え玉無料券》を獲得']];
 const crew=['船長','船医','機関士'],tides=['干潮','増水','満潮'],oaths=['静寂','勇気','輪唱'],oathItems=['bell','robe','fork'];
 const mod={return:4,after:5,one:6,amber:7};
 const upgrade=id=>cards[id].upgrade||id;
 const item=key=>items['s2_'+key];
 function describe(id){
   const c=cards[id];return c.name+'　'+(c.unusable?'':c.cost+'コスト　')+c.desc+(c.keep?' 保留':'')+(c.exile?' 廃棄':'');
 }
 function reward(g,key){const r=item(key);if(!g.owns(r.id))g.relics.push(r.id);return '《'+r.name+'》を獲得'}
 function heal(g,n){const before=g.hp;g.hp=Math.min(g.max,g.hp+n);return 'HP＋'+(g.hp-before)}
 function grow(g,n){g.max+=n;g.hp+=n}
 function maxCost(g,n){g.max-=n;g.hp=Math.min(g.hp,g.max)}
 function remove(g,i){
   g.beforeZenRemove?.(i);
   if(g.priority===i)delete g.priority;else if(g.priority>i)g.priority--;
   return g.deck.splice(i,1)[0];
 }
 function drawRelics(g,rarity){
   return g.availableRelics().filter(id=>!items[id].pharmacy&&(!rarity||items[id].rarity===rarity));
 }
 function randomRelic(g,id){
   if(id&&g.acquire(id))return '《'+items[id].name+'》';
   g.gold+=100;return '未所持品なし・100G';
 }
 const excluded=new Set(['purse','kit','apple','secondHeart']);
 function specimen(g){
   return g.relics.filter(id=>{
     const r=items[id];
     return r&&!r.starter&&!r.boss&&!r.source&&!r.pharmacy&&!r.hpGain&&!excluded.has(id)&&
       ['common','uncommon','rare'].includes(r.rarity)&&(!r.owner||r.owner===g.key);
   });
 }
 function prior(g){
   if(g.cityAnswer)return g.cityAnswer;
   const shift=g.deck.some(id=>cards[id]?.city==='s1shift'),coin=g.owns('s1_coin');
   return shift===coin?null:shift?'card':'get';
 }
 function grantCard(g,id){g.deck.push(id);return '《'+cards[id].name+'》を獲得'}
 function eligible(g,key,i){
   const id=g.deck[i],c=cards[id];if(!c)return false;
   const removable=id!=='ascentCurse'&&g.deck.length>5;
   const skill=c.type==='スキル',pair=skill||c.type==='攻撃';
   switch(key){
   case 'delete':return removable;
   case 'music':return removable&&g.deck.some((other,j)=>j!==i&&cards[other]?.upgrade);
   case 'upgrade':return !!c.upgrade&&g.sea?.removed!==i;
   case 'stake':return !c.noCopy&&!!(c.upgrade||c.base)&&['攻撃','スキル','パワー'].includes(c.type);
   case 'copy':return skill&&!c.noCopy;
   }
   if(!pair||!city.canEnchant(c))return false;
   if(key==='after')return skill;
   if(key==='one'||key==='amber')return Number.isInteger(c.cost)&&c.cost>=0&&!c.xCost&&(key==='amber'||c.cost>=1&&!c.exile);
   return key==='return';
 }
 const eligibleSlots=(g,key)=>g.deck.flatMap((_,i)=>eligible(g,key,i)?[i]:[]);
 function price(s){return s.tops.length===5?150:s.tops.reduce((v,i)=>v+toppings[i][1],30)}
 function choose(g,n){
   if(n)return n;
   const left=scenes.flatMap((_,i)=>i!==10&&!g.seaSeen?.includes(i+1)?[i+1]:[]);
   if(!left.length)return 0;
   const r=g.seaOrder();
   const order=r(left);
   return order.find(i=>i!==13||(g.seaSpecimenOK??!!specimen(g).length))||0;
 }
 function start(g,n){
   const id=choose(g,n);
   if(!id)return g.finishRoom('第2面の探索を終えた');
   if(!n)(g.seaSeen??=[]).push(id);
   const s=g.sea={n:id,step:'main'};
   g.phase='event';
   if(id===2)s.train=games.train(g.randomOrder.random);
   if(id===3)s.tops=[];
   if(id===4)s.valve=true;
   if(id===11)s.previous=prior(g);
   if(id===12){
     const card=upgrade(g.pickCards(['rare'])[0]),rare=drawRelics(g,'rare')[0];
     const special=g.randomOrder(['tiara','hammer','first'])[0];
     s.auction=games.auction(g,[card,rare||null,special]);
   }
   if(id===13){
     s.candidates={};
     const pool=drawRelics(g);
     for(const i of specimen(g)){
       const r=items[i].rarity;
       s.candidates[r]??=pool.filter(k=>items[k].rarity===r).slice(0,3);
     }
   }
   return menu(g);
 }
 function menu(g){
   const s=g.sea,n=s.n;
   s.step='main';delete s.pick;delete s.selected;delete s.removed;delete s.target;
   s.title=scenes[n-1][0];s.story=scenes[n-1][1];g.choices=[];
   if(n===11&&g.railWindow)s.story=s.story.replace('あの交差点で','あの列車で');
   const add=(label,desc,op,data,locked=false)=>g.choices.push({label,desc,op,data,locked});
   const get=(label,key,cost=0)=>add(label,(cost?'HP−'+cost+' ／ ':'')+item(key).name+'　'+item(key).desc,'get',key,g.hp<=cost);
   const card=(label,id)=>add(label,describe(id),'card',id);
   const pick=(label,desc,key,price=0)=>add(label,desc+(price?' ／ '+price+'G':''),'pick',key,g.gold<price||!eligibleSlots(g,key).length);
   const cash=(label,gold)=>add(label,gold+'Gを獲得','cash',gold);
   const fight=(label,desc,locked=false)=>{
     if(!s.peace)add(label,desc,'fight',battles[n],locked);
   };
   switch(n){
   case 1:
     cash('同封の為替を受け取る',65);
     add('未来の自分に手紙を書く','最大HP−5 ／ 明日の切手　'+item('stamp').desc,'get','stamp',g.max<=5);
     pick('返信用の切手を貼る','攻撃かスキルに《返送》。各戦闘初回使用の次のターン、捨て札から手札へ。廃棄時は無効。','return',75);
     add('未来の自分に仕送りする','100Gを送り、第3層到達時に300Gとレア異常物品を1個獲得。','send',null,g.gold<100);
     break;
   case 2:case 4:break;
   case 3:
     for(const [i,[label,cost,desc]] of toppings.entries()){
       const on=s.tops.includes(i);
       add((on?'✓ ':'＋ ')+label+'　'+cost+'G',i===4?desc+'　'+item('noodle').desc:desc,'top',i);
     }
     add('注文を確定　'+price(s)+'G','水没醤油ラーメンでHPを20回復 ／ '+(g.gold>=price(s)?'残金 '+(g.gold-price(s))+'G':'所持金不足'),'order',null,g.gold<price(s));
     cash('出前を手伝う',50);break;
   case 5:
     get('海月を連れていく','jelly',8);
     pick('動きを教える','スキルに《残光》。戦闘中の初回使用後、次のターンに0コストのコピーを得る。','after',75);
     card('触手の動きをまねる','s2split');
     pick('予備の灯りを買う','スキル1枚を永久複製。強化を引き継ぎ、エンチャントは外れる。','copy',60);
     break;
   case 6:
     cash('金庫ごと引き渡す',85);
     add('65Gを投入して開ける','異常物品2個から1個と、レアカード1枚を獲得。','safeBuy',null,g.gold<65);
     fight('金庫を強引に開ける','金庫ヤドカリと戦闘。100Gと異常物品。錠前も破壊すれば《黄金の抜け殻》。');
     add('金庫を持ち帰る',describe('s2vault')+'　200G・レア異常物品・強化済みレアカード。','card','s2vault');
     break;
   case 7:
     add('隣に座って弾く','次の戦闘の1ターン目に使う最初の2枚がコスト0。','duet');
     pick('カード1枚を楽譜として残す','1枚削除し、別の1枚を強化。','music');
     card('二人で曲を完成させる','s2score');break;
   case 8:
     add('ひと息だけ吸う','HPを20回復。','heal',20);
     add('栄養剤を注ぐ','35G ／ 最大HP・現在HP＋9','grow',null,g.gold<35);
     card('気泡を瓶に閉じ込める','s2bubble');break;
   case 9:{
     pick('カード1枚を運賃にする','1枚削除し、HPを15回復。','delete');
     pick('片道切符を貼る','1コスト以上の攻撃かスキルを0コストにし、廃棄を付与。','one');
     add('誰かの後悔を背負う','呪い《未練》と《渡し守の櫂》を獲得。'+item('oar').desc,'get','oar');
     const blocked=s.stakeBlocked||eligibleSlots(g,'stake').length<3;
     fight('渡し守と賭ける',blocked?'全員が対象カードを3枚預ける必要がある。':'3枚預けて戦闘。勝利で強化、強化済みは1枚につき30G。',blocked);break;
   }
   case 10:
     add('最後の一匹を逃がす','70Gを獲得し、HPを8回復。','release');
     add('群れを海まで運ぶ','HP−7 ／ 共通レア3枚から1枚を強化済みで獲得。','carry',null,g.hp<=7);
     add('金魚すくいに挑戦する','ポイは3回。1匹10G、3匹で《黄金の群れ》、5匹でさらに《小さな金魚鉢》。','fish');break;
   case 11:
     add('道を教えてほしい',s.previous==='route'?'発展 ／ 第2層で自由移動を2回。つながった道は回数を消費しない。':'7地点目の全ルートを開放。','hood','route');
     add('力を分けてほしい',s.previous==='card'?'発展 ／ '+describe('s2double'):describe('s1shift'),'hood','card');
     add('あなたは何者だ？',s.previous==='get'?'発展 ／ 硬貨の裏面　'+item('reverse').desc:'逆さまの硬貨　'+items.s1_coin.desc,'hood','get');break;
   case 12:
     add('競売に参加する','落札時に不足100Gまで、最大HPで補える（1回）。','auction');
     cash('荷揚げを手伝う',50);break;
   case 13:{
     const a=specimen(g),can=a.some(id=>s.candidates[items[id].rarity]?.length);
     add('標本を入れ替える',can?'1個手放し、同じレアリティの未所持品3個から1個を選ぶ。':'交換できる同レアリティの品がない。','sacrifice','trade',!can);
     add('共生させる',a.length>=2?'2個手放し、《共生サンゴ》を獲得。'+item('coral').desc:'対象の異常物品が2個必要。','sacrifice','coral',a.length<2);
     const amber=a.length&&eligibleSlots(g,'amber').length;
     add('琥珀に封じる',amber?'1個手放し、未付与の攻撃かスキルに《琥珀》。保留するたびコスト−1。':'対象の異常物品と未付与の固定コストの攻撃かスキルが必要。','sacrifice','amber',!amber);
     add('立ち去る','交換せずに去る。','leave');break;
   }
   case 14:
     ['2ターン、アタックを使わない。','2ターン、スキルを使わない。','戦闘中、同じターンに同じ種類のカードを続けて使わない。'].forEach((rule,i)=>{
       const r=item(oathItems[i]);add(oaths[i]+'の誓い',rule+'　勝利で《'+r.name+'》'+r.desc,'oath',i);
     });break;
   case 15:
     fight('救助に向かう','沈船喰らいと戦闘。救助した乗員から報酬。全員救助で《救難灯》。');
     cash('漂流物を回収する',50);break;
   }
   return true;
 }
 const back={op:'back',label:'戻る',desc:'選び直す'};
 function show(g,step,story,choices=[],allowBack=false){
   g.sea.step=step;g.sea.story=story;g.choices=allowBack?[...choices,back]:choices;
   return true;
 }
 function done(g,note){
   const s=g.sea;
   delete g.sea;g.choices=[];
   if(s?.resume&&s.resume!=='map'){g.phase=s.resume;g.note=note;return true}
   g.finishRoom(note);return true;
 }
 function chooseCard(g,ids,story){
   return show(g,'reward',story,ids.map(id=>({op:'card',data:id,label:cards[id].name,desc:describe(id)})));
 }
 function selectSlot(g,key){
   const s=g.sea;s.pick=key;
   const opts=eligibleSlots(g,key).map(i=>{
     const id=g.deck[i],preview=key==='upgrade'?upgrade(id):mod[key]?city.variant(id,{mod:mod[key]}):key==='copy'?city.permanent(id):id;
     return {op:'slot',data:i,label:cards[id].name,preview,desc:describe(preview)};
   });
   const text=({music:'楽譜として削除する1枚を選ぶ',upgrade:'強化する1枚を選ぶ',delete:'運賃として削除する1枚を選ぶ',copy:'永久複製する1枚を選ぶ'})[key]||'付与するカードを選択。'+city.enchantRule;
   if(!opts.length&&s.rescueNote)return done(g,s.rescueNote+' ／ 強化できるカードなし');
   return show(g,'pick',text,opts,!s.rescueNote);
 }
 function applySlot(g,i){
   const s=g.sea,key=s.pick;
   if(!eligible(g,key,i))return false;
   const id=g.deck[i],cost=({return:75,after:75,copy:60})[key]||0;
   if(g.gold<cost)return false;
   if(key==='music'){s.removed=i;return selectSlot(g,'upgrade')}
   if(key==='amber')return confirmSpecimen(g,{slot:i});
   g.gold-=cost;
   if(key==='delete'){remove(g,i);return done(g,cards[id].name+'を削除 ／ '+heal(g,15))}
   if(key==='copy')return done(g,grantCard(g,city.permanent(id)));
   const next=key==='upgrade'?upgrade(id):city.variant(id,{mod:mod[key],imprint:g.seaMark=(g.seaMark||0)+1});
   g.deck[i]=next;
   const note=s.removed!=null?cards[remove(g,s.removed)].name+'を削除 ／ ':s.rescueNote?s.rescueNote+' ／ ':'';
   return done(g,note+cards[next].name);
 }
 function offerItems(g,key){
   const s=g.sea;s.sacrifice=key;s.selected??=[];
   const ids=specimen(g).filter(k=>!s.selected.includes(k));
   const prompt=key==='coral'?'共生させる異常物品を2個選ぶ　'+s.selected.length+' / 2':'手放す異常物品を選ぶ';
   return show(g,'items',prompt,ids.map(id=>({op:'item',data:id,label:items[id].name,desc:items[id].desc,
     locked:key==='trade'&&!s.candidates[items[id].rarity]?.length})),true);
 }
 function confirmSpecimen(g,target){
   const s=g.sea;s.target=target;
   const what=s.selected.map(id=>'《'+items[id].name+'》'+items[id].desc).join(' ／ ');
   const preview=target.slot!=null?city.variant(g.deck[target.slot],{mod:mod.amber}):null;
   const result=preview?describe(preview):items[target.id].name+'　'+items[target.id].desc;
   return show(g,'confirm','失う効果　'+what,[{op:'confirm',label:'交換を確定',desc:result,preview}],true);
 }
 function exchange(g){
   const {selected,target}=g.sea;
   if(!selected.every(k=>specimen(g).includes(k)))return false;
   if(target.slot!=null&&!eligible(g,'amber',target.slot))return false;
   for(const id of selected)g.relics.splice(g.relics.indexOf(id),1);
   if(target.slot!=null){
     const j=target.slot;g.deck[j]=city.variant(g.deck[j],{mod:mod.amber,imprint:g.seaMark=(g.seaMark||0)+1});
     return done(g,cards[g.deck[j]].name);
   }
   return done(g,target.id==='s2_coral'?reward(g,'coral'):randomRelic(g,target.id));
 }
 function place(g){
   const s=g.sea;
   const opts=eligibleSlots(g,'stake').map(i=>{
     const at=s.slots.indexOf(i),c=cards[g.deck[i]];
     return {op:'stake',data:i,label:(at<0?'':tides[at]+'　')+c.name,
       locked:s.slots.length===3&&at<0,
       desc:c.type+' ／ '+(c.upgrade?'勝利で強化':'勝利で30G')+' ／ '+effect(c.type)};
   });
   opts.unshift({op:'ready',label:'この順番で預ける',desc:'3枚とも勝利まで使えない。選んだ札をもう一度押すと外せる。',locked:s.slots.length!==3});
   return show(g,'stakes','干潮、増水、満潮の順に3枚を選ぶ。',[...opts,...(s.shared?[]:[back])]);
 }
 function effect(type){return type==='攻撃'?'本人に追撃6':type==='スキル'?'敵に12ブロック':'本人の次のドロー−1'}
 function fight(g){
   const s=g.sea;
   if(s.n===9){
     if(s.slots?.length!==3||!s.slots.every(i=>eligible(g,'stake',i)))return false;
     s.stake=s.slots.map(i=>g.deck[i]);s.types=s.stake.map(id=>cards[id].type);
     s.originalPriority=g.priority;
     for(const i of s.slots.slice().sort((a,b)=>b-a))remove(g,i);
   }
   s.fighting=true;s.step='battle';g.choices=[];
   g.start(battles[s.n]);return true;
 }
 function auctionMenu(g){
   const s=g.sea,a=s.auction,n=a.results.length;
   if(n===3)return show(g,'sold','競売終了。落札した品を受け取った。',[{op:'leave',label:'客船を降りる',desc:'競売を終了する。'}]);
   const due=games.due(g,a);
   return show(g,'bid','第'+(n+1)+'品　'+(a.leader<0?'入札開始':games.bidders[a.leader]+'が最高額'),
     [{op:'bid',data:true,label:due.price+'Gで入札',desc:due.ok?due.loss?'血判 ／ 最大HP−'+due.loss+'　落札後 HP '+Math.min(g.hp,g.max-due.loss)+' / '+(g.max-due.loss):'落札後の残金 '+(g.gold-due.price)+'G':'入札不可。血判は1回限り、不足100Gまで。',locked:!due.ok},
      {op:'bid',data:false,label:'この品から降りる',desc:'支払いなし。次の品には参加できる。'}]);
 }
 function bid(g,raise){
   const a=g.sea.auction,n=a.results.length;
   if(!games.bid(g,a,raise))return false;
   if(a.results[n]?.who===0){
     const prize=a.lots[n];
     if(n===0)grantCard(g,prize);
     if(n===1)randomRelic(g,prize);
     if(n===2){
       if(prize==='tiara')g.seaTiara=1+a.results.slice(0,2).filter(r=>r.who>0).length;
       reward(g,prize);
     }
   }
   return auctionMenu(g);
 }
 function respond(g,i){
   const s=g.sea,c=g.choices?.[i];
   if(g.phase!=='event'||!s||s.vote!=null||!Number.isInteger(i)||!g.allowed(c))return false;
   const d=c.data;
   switch(c.op){
   case 'back':return menu(g);
   case 'result':case 'exitTrain':return done(g,s.story);
   case 'leave':return done(g,s.n===12?'競売を終えた':'標本室を出た');
   case 'cash':g.gold+=d;return done(g,c.label+'　＋'+d+'G');
   case 'heal':return done(g,heal(g,d));
   case 'get':
     if(d==='stamp')maxCost(g,5);
     if(d==='jelly')g.hp-=8;
     if(d==='oar')g.deck.push('s2regret');
     return done(g,reward(g,d));
   case 'send':g.gold-=100;g.seaMail=true;return done(g,'第3層へ仕送りを送った');
   case 'pick':return selectSlot(g,d);
   case 'slot':return applySlot(g,d);
   case 'card':return done(g,grantCard(g,d));
   case 'top':
     if(s.tops.includes(d))s.tops.splice(s.tops.indexOf(d),1);else s.tops.push(d);
     return menu(g);
   case 'order':{
     const total=price(s);if(g.gold<total)return false;
     g.gold-=total;const msg=heal(g,20);
     if(s.tops.includes(0))grow(g,4);
     if(s.tops.includes(4))reward(g,'noodle');
     g.seaMeal=s.tops.slice();return done(g,'水没醤油ラーメン　−'+total+'G ／ '+msg);
   }
   case 'safeBuy':{
     const pool=drawRelics(g).slice(0,2);g.gold-=65;
     const id=g.pickCards(['rare'])[0],msg=grantCard(g,id);
     if(!pool.length)return done(g,msg+' ／ '+randomRelic(g));
     return show(g,'loot',msg+'。異常物品を1つ選ぶ。',pool.map(k=>({op:'loot',data:k,label:items[k].name,desc:items[k].desc})));
   }
   case 'loot':return done(g,randomRelic(g,d)+'を獲得');
   case 'fight':
     if(s.n!==9)return fight(g);
     s.slots=[];return place(g);
   case 'stake':
     if(!eligible(g,'stake',d))return false;
     if(s.slots.includes(d))s.slots.splice(s.slots.indexOf(d),1);else s.slots.push(d);
     return place(g);
   case 'ready':return s.shared?show(g,'ready','他のプレイヤーがカードを預けるのを待っています。'):fight(g);
   case 'duet':g.seaDuet=true;return done(g,'次の初手で2枚までコスト0');
   case 'grow':g.gold-=35;grow(g,9);return done(g,'最大HP・現在HP＋9');
   case 'release':g.gold+=70;return done(g,'70G ／ '+heal(g,8));
   case 'carry':
     g.hp-=7;return chooseCard(g,g.pickCards(Array(3).fill('sharedRare')).map(upgrade),'強化済みの共通レアを1枚選ぶ');
   case 'fish':
     s.fish={rounds:[],caught:[],time:0};
     return show(g,'fish','ポイを動かして、離すとすくう。水槽の外で離すと取り消し。');
   case 'hood':{
     g.seaAnswer=d;
     const again=s.previous===d;
     if(d==='route'){
       g.seaFree=again?2:1;g.seaFlexible=again;
       return done(g,again?'残り2回、道を越えられる。':'7地点目の全ルートを開放');
     }
     if(d==='card')return done(g,grantCard(g,again?'s2double':'s1shift'));
     if(again)return done(g,reward(g,'reverse'));
     if(!g.owns('s1_coin'))g.relics.push('s1_coin');
     return done(g,'《逆さまの硬貨》を獲得');
   }
   case 'auction':return auctionMenu(g);
   case 'bid':return bid(g,d);
   case 'sacrifice':return offerItems(g,d);
   case 'item':{
     s.selected.push(d);
     if(s.sacrifice==='amber')return selectSlot(g,'amber');
     if(s.sacrifice==='coral')return s.selected.length===2?confirmSpecimen(g,{id:'s2_coral'}):offerItems(g,'coral');
     const offers=s.candidates[items[d].rarity];
     return show(g,'trade','《'+items[d].name+'》と入れ替える標本を選ぶ',offers.map(id=>({op:'trade',data:id,label:items[id].name,desc:items[id].desc})),true);
   }
   case 'trade':return confirmSpecimen(g,{id:d});
   case 'confirm':return exchange(g);
   case 'oath':g.seaOath=d;return done(g,oaths[d]+'の誓いを立てた');
   default:return false;
   }
 }
 function mini(g,action){
   const s=g.sea;
   if(!s||g.phase!=='event'||!action||s.vote!=null)return false;
   if(s.n===2&&s.step==='main'&&action.kind==='train'){
     const t=s.train;
     if(!games.depart(t,action.pair))return false;
     if(!t.done)return true;
     const n=t.stops.length;g.gold+=60;
     const msg=['','珊瑚駅　60G','海溝駅　60G','鯨の故郷　60G ＋ 《鯨の乗車券》'][n];
     if(n===3)reward(g,'pass');
     if(n===1)return show(g,'arrived',msg,[{op:'exitTrain',label:'下車する',desc:'次の駅に進める切符がない。'}]);
     return chooseCard(g,g.pickCards(['rare','rare','rare']),msg+' ／ レアカードを1枚選ぶ。');
   }
   if(s.n===4&&s.step==='main'&&action.kind==='valve'){
     const score=games.valveScore(action.log);
     if(score===null)return false;
     const gold=score>=5?100:score>=3?55:30;g.gold+=gold;s.score=score;
     const msg=score>=5?'大成功 ／ '+reward(g,'gauge'):score>=3?'成功 ／ '+randomRelic(g,drawRelics(g)[0]):'時間切れ';
     return show(g,'result',score.toFixed(2)+'秒　'+msg,[{op:'result',label:gold+'Gを獲得',desc:'排水弁を離れる'}]);
   }
   if(s.n===10&&s.step==='fish'&&action.kind==='fish'){
     const f=s.fish;
     if(action.round!=null&&action.round!==f.rounds.length)return false;
     if(!games.scoop(f,action.x,action.y,action.time))return false;
     f.x=action.x;f.y=action.y;
     const n=f.caught.length;
     if(f.rounds.length<3&&n<10)return true;
     g.gold+=n*10;
     let msg=n+'匹 ／ '+n*10+'G';
     if(n>=3)msg+=' ／ '+grantCard(g,'s2shoal');
     if(n>=5)msg+=' ／ '+reward(g,'bowl');
     return show(g,'result',msg,[{op:'result',label:'金魚鉢を離れる',desc:'結果を確定'}]);
   }
   return false;
 }
 function won(g){
   const s=g.sea;g.clearPowers();g.phase='event';delete s.fighting;
   if(s.n===6){
     g.gold+=100;let msg='100G ＋ '+randomRelic(g,drawRelics(g)[0]);
     if(!g.enemies[1].hp)msg+=' ／ '+reward(g,'shell');
     return done(g,msg);
   }
   if(s.n===9){
     let money=0;
     for(const [order,slot] of s.slots.map((i,j)=>[j,i]).sort((a,b)=>a[1]-b[1])){
       const id=s.stake[order];if(cards[id].base)money+=30;
       g.deck.splice(slot,0,upgrade(id));
     }
     if(s.originalPriority!=null)g.priority=s.originalPriority;
     g.gold+=money;
     return done(g,'預け札を返却　'+(3-money/30)+'枚強化 ／ ＋'+money+'G');
   }
   const rescued=g.enemies[0].crew.map(v=>v!=='lost'),msg=[];
   if(rescued[0]){g.gold+=80;msg.push('船長 ＋80G')}
   if(rescued[1])msg.push('船医 '+heal(g,20));
   if(rescued.every(Boolean))msg.push(reward(g,'beacon'));
   if(rescued[2]){s.rescueNote=msg.join(' ／ ')||'機関士を救助';selectSlot(g,'upgrade');if(g.sea)g.sea.story=s.rescueNote+' ／ 機関士が1枚強化。';return true}
   return done(g,msg.join(' ／ ')||'乗員は戻らなかった');
 }
 function unlock(g){
   // A wager temporarily removes three slots. Keep their original positions valid when the safe disappears.
   g.seaUnlock=true;
   const i=g.deck.indexOf('s2vault');if(i<0)return;
   const s=g.sea;
   if(s?.stake){
     let original=i;
     for(const j of s.slots.slice().sort((a,b)=>a-b))if(j<=original)original++;
     s.slots=s.slots.map(j=>j>original?j-1:j);
     if(s.originalPriority===original)delete s.originalPriority;
     else if(s.originalPriority>original)s.originalPriority--;
   }
   remove(g,i);
 }
 function vaultReward(g){
   if(!g.seaUnlock)return;
   delete g.seaUnlock;delete g.seaLocks;
   g.gold+=200;
   const relic=randomRelic(g,drawRelics(g,'rare')[0]);
   g.seaVaultReward={text:'海底金庫を開錠 ／ 200G ＋ '+relic+' ／ 強化済みレアを1枚選ぶ。',ids:g.pickCards(['rare','rare','rare']).map(upgrade)};
 }
 function offerVault(g){
   if(!g.seaVaultReward||g.sea)return false;
   const {text,ids}=g.seaVaultReward;delete g.seaVaultReward;
   g.sea={n:6,title:'海底金庫を開錠',resume:g.phase};g.phase='event';
   return chooseCard(g,ids,text);
 }
 function award(g){
   if(g.seaFight?.oath!=null&&!g.seaFight.broken)g.seaAward=reward(g,oathItems[g.seaFight.oath]);
   delete g.seaOath;delete g.seaFight;
 }
 function spent(g,amount){
   if(amount>0&&g.phase==='shop'&&g.owns('s2_bowl'))g.seaSpend=Math.min(200,(g.seaSpend||0)+amount);
 }
 function mail(g){
   if(!g.seaMail)return;
   delete g.seaMail;g.gold+=300;
   g.seaArrival='未来の自分から　300G ＋ '+randomRelic(g,drawRelics(g,'rare')[0]);
 }
 return {scenes,games,relics,crew,tides,oaths,oathItems,eligibleSlots,price,specimen,menu,start,respond,mini,won,award,unlock,offerVault,vaultReward,spent,mail,fight,battles,effect};
}
if(typeof module!=='undefined')module.exports=createSecondCity;

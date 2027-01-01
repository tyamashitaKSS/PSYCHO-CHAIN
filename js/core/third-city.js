'use strict';
// The event, all rolls, pending choices and payments live in the run. A menu can be
// redrawn after a reconnect without re-rolling the offers or charging the player.
function createThirdCity(cards,items,encounters,city,games,shared){
 const scenes=[
  ["未刊の戦史","宙に浮いた本の背に自分の名がある。最後の戦いだけが白紙で、余白に司書の細い字があった。「結末は貸し出せません。ですが、書き加えることはできますよ」"],
  ["光の橋の縫い目","橋の亀裂を縫う修復機が、こちらの傷を見て手を止めた。糸巻きには金の糸があとひと巻き。"],
  ["掌の恒星","気象制御室で予備の太陽が燃えている。遮光板を一枚ずらすたびに、壁の影が一歩ずつ先に進む。"],
  ["鏡の側の刃","刀を鞘に納めても鏡の中の刃は消えない。向こう側の自分が柄をこちらに差し出した。"],
  ["枝を選ぶ庭師","「この枝を残した未来も、見ておきますか」。庭師が鋏を開くと、花びらの一枚一枚に違う戦い方が映った。"],
  ["皆既食の三秒間","観測筒の向こうで太陽が欠ける。星がすべて隠れた三秒間だけ、次の戦場に並ぶ自分の手札が見えた。"],
  ["鍵を拾う鴉","塔の上で鍵束が鳴った。鴉がくわえた金の鍵には、今朝なくしたはずの自分の指紋が光っている。"],
  ["非常用の夜","真昼を維持している管制室に、赤いレバーがある。操作記録の最後には「星を見たいとの要望、累計一万件」。"],
  ["終演後の独舞","客席も楽団も消えた劇場で、光の踊り子が同じ一歩を繰り返す。手を叩いて拍子を変えると、初めてこちらを向いた。"],
  ["魂の換算所","天秤の左皿に硬貨が、右皿に青い結晶が置かれている。「地上に持ち帰れない財産を、あなたの一部に換えます」"],
  ["落ちない硬貨","白フードの男が硬貨を弾いた。硬貨は目の高さでぴたりと止まった。表も裏も見えない。薄い縁だけが、こちらを向いている。「一度目は交差点。二度目は海の底。……君は、私がいなくても同じ道を選んだと思うかい？」"],
  ["星を彫る職人","職人が針をひと突きするたび、金床から火花がひとつ、空へ昇っていく。「カードを一枚、ここに置いてくれ。……ああ、先に聞いておこう。君の切り札は、いつ切る？」"],
  ["存在しない101階","監視塔の案内板には「最上階　100階」とある。昇降機の扉が閉まると、100の上にもうひとつ、手書きのボタンが浮かび上がった。「上へ参ります。お降りの際は、必ずご自分の足でお立ちください」声は頭上から聞こえた。天井に、白い手袋の案内係が逆さに立っている。"],
  ["雲海の灯台","雲の下から汽笛が二度鳴った。灯台守の机には、星を二つ縫い込んだ古い海図がある。「灯りを戻せば、あの船は港に帰れる。二つの星まで灯せたら……帰り道を忘れた船が、もう一隻あるんだ」"],
  ["最後の公衆電話","雲の上に、古い電話ボックスが一つ。電話線は途中でぷつりと切れている。それなのに、受話器を取ると、遠くから祭りの音と、海の底で泡がはじける音がした。「通話できるのは、あと一度です。おつなぎする相手をお選びください」数字の消えたボタンが三つだけ光っている。最後の一つには、自分の名前が書いてあった。"]
 ];
 const relics={
  bookmark:['終章の栞','選んだ1枚を各戦闘の3ターン目に追加で手札へ。そのターンだけコスト0。'],
  mirror:['割れた鏡','戦闘開始時、デッキのランダムな1枚をコピーして手札に加える。コピーは0コスト、廃棄、エセリアル。'],
  flower:['返り咲きの花','各戦闘1回、廃棄したアタックかスキルを1枚手札に戻す。そのターンだけコスト0。'],
  hand:['黒い秒針','戦闘の最初の3ターン、各ターン3枚目のカードはコスト0。Xコストを除く。'],
  sky:['一万の星空','奇数ターン開始時に8ブロック。偶数ターン開始時にエネルギー＋1。'],
  shoes:['星屑のトウシューズ','アタック・スキル・アタック、またはスキル・アタック・スキルと続けるとエネルギー＋1、1枚引く。毎ターン1回。'],
  scales:['魂の天秤','戦闘開始時、筋力と敏捷の低い方を高い方まで上げる（最大＋5）。同値なら両方＋1。'],
  fall:['自由落下','各戦闘1回、カードにエネルギーを支払って初めて残り0になったとき、エネルギー＋1、1枚引く。'],
  edge:['硬貨の縁','《逆さまの硬貨》《硬貨の裏面》とそろうと、コスト3以上のカードの軽減と2枚ドローが毎ターン1回に変わる。'],
  lift:['上昇ボタン','各戦闘1回、好きなターンに使用。現在のターン数（最大3）だけエネルギーを得て同じ枚数引く。'],
  prism:['双星の反射鏡','敵全体の行動終了時、ブロックで防いだ攻撃ダメージの合計の半分（端数切り上げ、最大15）を敵全体に与える。'],
  radio:['途切れない無線','各ボス戦1回、HPが半分以下でターンを迎えるとHPを15回復し、15ブロックを得る。']
 };
 for(const [art,[key,[name,desc]]] of Object.entries(relics).entries()){
   const id='s3_'+key;
   items[id]={id,name,desc,art,source:'天頂管理区画',rarity:'rare'};
 }
 const cardIds=[];
 function special(id,name,cost,desc,props={},plus={}){
   const c={id,name,cost,desc,owner:'shared',art:cardIds.length,artIndex:0,zen:id,type:'スキル',
     target:false,targetMode:'self',rarity:'rare',exile:true,tune:{cost},...props};
   cardIds.push(id);
   if(plus){
     c.upgrade=id+'+';
     const up={...c,id:c.upgrade,name:name+'＋',base:id,...plus};
     delete up.upgrade;up.tune={cost:up.cost};
     Object.defineProperty(cards,up.id,{value:up,configurable:true});
   }
   Object.defineProperty(cards,id,{value:c,configurable:true});
 }
 special('s3edit','赤字訂正',0,'手札を1枚捨て、山札から同じ種類の1枚を選んで手札へ。このターン、そのコスト−1。',{pick:'zenEdit'},{desc:'手札を1枚捨て、山札から同じ種類の1枚を選んで手札へ。このターン、そのコスト−2。'});
 special('s3sun','掌の恒星',0,'毎戦闘、初手に追加。エネルギー＋2、2枚引く。ターン終了時、戦闘中ならHPを5失う。コピー含め1戦闘1回。',{keep:true,zenOnce:true},{desc:'毎戦闘、初手に追加。エネルギー＋3、3枚引く。ターン終了時、戦闘中ならHPを5失う。コピー含め1戦闘1回。'});
 special('s3dawn','小さな夜明け',0,'光1。保留するたび光＋1（最大3）。光の数だけエネルギーを得て、同じ枚数引く。',{keep:true},{desc:'光2。保留するたび光＋1（最大3）。光の数だけエネルギーを得て、同じ枚数引く。'});
 special('s3star','三秒先の星',0,'山札の上3枚から1枚を手札へ。このターン、そのコスト−1。残りを好きな順に戻す。',{pick:'zenStar',exile:false},{desc:'山札の上5枚から1枚を手札へ。このターン、そのコスト−1。残りを好きな順に戻す。'});
 special('s3night','非常用の夜',1,'次の自分のターン開始まで、敵の攻撃で失うHPを合計10までに抑える。',{keep:true},{desc:'次の自分のターン開始まで、敵の攻撃で失うHPを合計5までに抑える。'});
 special('s3solo','影の独舞',1,'このターン、次のスキルを2回発動する。1戦闘1回のカードは対象外。',{keep:true},{cost:0});
 special('s3float','無重力',1,'今手札にあるカードのコストをこのターン0にする。Xコストを除く。',{keep:true},{cost:0});
 special('s3flare','天まで届け',2,'敵全体に24ダメージ。ボス本体にさらに24ダメージ。',{type:'攻撃',targetMode:'area'},{desc:'敵全体に32ダメージ。ボス本体にさらに32ダメージ。'});
 special('s3page','落丁',0,'使用不可。通常のカード削除で取り除ける。',{type:'呪い',unusable:true,exile:false},null);
 const battles={3:'zenSun',4:'zenMirror',7:'zenWarden',13:'zenBell'};
 const floors=['zenBell','zenScale','zenGuide'];
 function boss(key,n,name,hp,moves,trait,rule,tip){
   encounters[key]={zen:true,sector:3,local:-1,kind:'elite',place:scenes[n-1][0],name,hp,hpPerFloor:0,moves,trait,rule,tip};
 }
 boss('zenSun',3,'暴走する人工太陽',450,[[16],[-60],[40]],'遮光板','行動直前に全員が外した枚数×5の熱ダメージ。ブロックで防げる。','熱を受けた直後の敵のブロックを0にすれば超新星を阻止できる。');
 boss('zenMirror',4,'鏡像',1,[[0]],'完全鏡像','参加者1人のデッキ・異常物品・能力をコピー。初手は同じ。','先手はこちら。行動中に引く札まで順に予告する。');
 boss('zenWarden',7,'宝物庫の番人',520,[[18],[12,2],[20],[16],[-30],[7,3]],'三重の封印','最初の3ターンは1箱ずつ封印を試みる。倒した時点で未封印の箱をすべて獲得。','守った箱が多いほど《盗品回収》の威力が上がる。');
 boss('zenBell',13,'警報ベル',150,[[12]],'99階','警報のたびに次の攻撃が5ずつ強くなる。','この先は戦闘状態を引き継ぐ。途中で降りることもできる。');
 boss('zenScale',13,'重量検査機',220,[[10],[5,2]],'100階','ターン終了時に残した手札が多いほど大きなダメージ。保留と呪いも数える（最大5枚）。','重量検査は1枚につき＋4、再検査は1枚につき＋2を2回。');
 boss('zenGuide',13,'逆さの案内係',330,[[10,2],[22],[54]],'101階','急降下の直前、残したエネルギー1につきダメージを18軽減。','3以上残すと非常ブレーキで急降下を回避できる。');
 const attack='攻撃',skill='スキル',boxes=['銅','銀','金'],gems=['common','uncommon','rare'];
 const upgrade=id=>cards[id].upgrade||id;
 const once=c=>c.zenOnce||c.sea==='s2vault'||c.sea==='s2rope';
 const tag=key=>'s3_'+key;
 const relicText=key=>'《'+relics[key][0]+'》 '+relics[key][1];
 function describe(id){
   const c=cards[id];
   return c.name+'　'+(c.unusable?'':(c.xCost?'X':c.cost)+'コスト　')+c.desc+(c.keep?' 保留':'')+(c.exile?' 廃棄':'');
 }
 function get(g,key){
   const id=tag(key);
   if(!g.owns(id))g.relics.push(id);
   return '《'+items[id].name+'》を獲得';
 }
 function grant(g,id){g.deck.push(id);return '《'+cards[id].name+'》を獲得'}
 function grow(g,n){g.max+=n;g.hp+=n;return '最大HP・現在HP ＋'+n}
 function shrink(g,n){g.max-=n;g.hp=Math.min(g.hp,g.max)}
 function heal(g,n){const hp=g.hp;g.hp=Math.min(g.max,g.hp+n);return g.hp-hp}
 function cash(g,n){g.gold+=n;return n+'G'}
 function pool(g){return g.availableRelics().filter(id=>!items[id].pharmacy)}
 function prize(g,id){return id&&g.acquire(id)?'《'+items[id].name+'》':cash(g,100)+'（未所持品なし）'}
 const rare=g=>prize(g,pool(g).find(id=>items[id].rarity==='rare'));
 const wishNames=['道を教えてほしい','力を分けてほしい','あなたは何者だ？'];
 const wishes=['route','card','get'];
 const history=g=>[g.cityAnswer,g.seaAnswer].filter(x=>wishes.includes(x));
 function wish(g,key){
   const past=history(g),rank=1+past.filter(x=>x===key).length,bonus=new Set([...past,key]).size===3;
   const info={rank,bonus};
   if(key==='route')info.text=['7地点目の全ルートを開放。','つながっていない道に2回移動できる。','第3層の残り全地点で自由に道を選べる。'][rank-1];
   if(key==='route'&&g.labDoorPaid)info.text+=' 非常口の代金'+g.labDoorPaid+' Gを払い戻す。';
   if(key==='card'){
     info.card=['s1shift','s2double','s3float'][rank-1];info.text=describe(info.card);
   }
   if(key==='get'){
     info.relic=['s1_coin','s2_reverse','s3_edge'][rank-1];
     const r=items[info.relic];info.text='《'+r.name+'》 '+r.desc;
   }
   return info;
 }
 function reserved(g,i){
   if(g.priority===i||cards[g.deck[i]]?.zen==='s3sun')return '初手確定';
   if(g.zenBook===i)return '3ターン目に配札';
   const index=g.zenQueue?.findIndex(x=>x.slot===i)??-1;
   if(index>=0)return g.zenQueue[index].turn+'ターン目に配札';
   return '';
 }
 // Track the deck slots, not card names. Removing a different copy must not move a reservation.
 function beforeRemove(g,i){
   if(g.zenBook===i)delete g.zenBook;else if(g.zenBook>i)g.zenBook--;
   if(g.zenQueue)g.zenQueue=g.zenQueue.filter(x=>x.slot!==i).map(x=>({...x,slot:x.slot>i?x.slot-1:x.slot}));
 }
 function remove(g,i){
   beforeRemove(g,i);
   if(g.priority===i)delete g.priority;else if(g.priority>i)g.priority--;
   return g.deck.splice(i,1)[0];
 }
 function graftPool(g,type){
   const all=[...new Set([...g.hero.tiers.rare,...shared.rare])];
   return all.filter(id=>cards[id]?.type===type&&!cards[id].noCopy&&cards[id].upgrade).map(upgrade);
 }
 function graftTargets(pool,root){
   const current=upgrade(root).split('~')[0];
   return pool.filter(id=>id!==current&&cards[id].pair!==current);
 }
 function eligible(g,key,i){
   const id=g.deck[i],c=cards[id];
   if(!c)return false;
   const removable=id!=='ascentCurse'&&g.deck.length>5;
   const pair=c.type===attack||c.type===skill,plain=pair&&city.canEnchant(c);
   switch(key){
    case 'book':return pair&&!c.unusable&&!reserved(g,i);
    case 'start':case 'future':return !reserved(g,i);
    case 'hold':return removable&&!reserved(g,i);
    case 'edit':case 'one':case 'train':return !!c.upgrade;
    case 'basic':return !!c.upgrade&&c.rarity==='basic';
    case 'erase':case 'prune':return removable;
    case 'trade':return removable&&!!c.base;
    case 'copy':return c.type===attack&&!c.noCopy;
    case 'linkAtk':return plain&&c.type===attack;
    case 'linkSkill':return plain&&c.type===skill;
    case 'graft':return city.canEnchant(c)&&graftTargets(graftPool(g,c.type),id).length>=3;
    case 'triple':return plain&&!once(c);
    case 'first':case 'last':return plain;
    default:return false;
   }
 }
 const slots=(g,key)=>g.deck.flatMap((_,i)=>eligible(g,key,i)?[i]:[]);
 const back={op:'back',label:'戻る',desc:'選び直す'};
 const choice=(label,desc,op,data,locked=false)=>({label,desc,op,data,locked});
 function show(g,step,story,choices=[],cancel=false){
   g.zen.step=step;g.zen.story=story;g.choices=cancel?[...choices,back]:choices;return true;
 }
 function done(g,note){
   delete g.zen;g.choices=[];g.finishRoom(note);return true;
 }
 function start(g,n){
   if(!n){
     const left=scenes.flatMap((_,i)=>i!==10&&!g.zenSeen?.includes(i+1)?[i+1]:[]);
     if(!left.length){g.finishRoom('天頂管理区画の探索を終えた');return true}
     n=g.zenOrder()(left)[0];(g.zenSeen??=[]).push(n);
   }
   if(!scenes[n-1])return false;
   const s=g.zen={n,title:scenes[n-1][0]};
   g.phase='event';
   if(n===1)s.offers=g.pickCards(['rare','rare','rare']).map(upgrade);
   if(n===5)s.grafts={};
   if(n===7){const ids=pool(g);s.boxes=gems.map(k=>ids.find(id=>items[id].rarity===k)||null)}
   if(n===14)s.board=Math.floor(g.randomOrder.random()*games.charts.length);
   return menu(g);
 }
 function menu(g){
   const s=g.zen,n=s.n,opts=[];
   s.selected=[];delete s.pick;delete s.first;delete s.pending;
   const add=(...args)=>opts.push(choice(...args));
   const take=(label,id,hp=0)=>add(label,(hp?'HP−'+hp+' ／ ':'')+describe(id),'card',id,g.hp<=hp);
   const getItem=(label,key)=>add(label,relicText(key),'get',key);
   const pick=(label,desc,key,locked=false)=>add(label,desc,'pick',key,locked||!slots(g,key).length);
   const battle=(label,desc)=>{if(!s.peace)add(label,desc,'fight')};
   const boxesText=()=>s.boxes.map((id,i)=>boxes[i]+'・'+(id?items[id].name:'100G')).join('　');
   switch(n){
    case 1:
     pick('結末を先に書く',relicText('bookmark')+' アタックかスキルを選ぶ。','book');
     take('余白に赤を入れる','s3edit');
     add('禁書を持ち出す','強化済みレアから2枚を獲得。呪い《落丁》も1枚加わる。\n'+s.offers.map(id=>cards[id].name).join(' ／ '),'books');
     add('既刊を校正する','カード1枚を強化し、80Gを得る。強化対象がなくても受取可。','proof');break;
    case 2:
     pick('カード2枚を縫い合わせる','アタックとスキルに《連結》。各戦闘1回、片方を使うと山札か捨て札からもう片方を手札へ。','linkAtk',!slots(g,'linkSkill').length);
     add('金糸を5針分に分ける','1針ごとにHP5回復か、次の戦闘開始時に4ブロック。','stitch');
     pick('カードを1枚ほどいて糸にする','選んだ1枚を削除。最大HPと現在HP＋7。','erase');break;
    case 3:
     add('影を先行させる','次の戦闘の初手＋2枚、エネルギー＋1。','boost','sun');
     take('太陽をつかむ','s3sun',10);
     take('影を手のひらに映す','s3dawn');
     battle('遮光板を外す','《暴走する人工太陽》と戦う。遮光板1枚につき毎ターン全員に熱5、勝利で75G。3枚ならレア異常物品も獲得。');break;
    case 4:
     add('鏡の剣技を覚える','次の戦闘で最初に使うアタックが2回発動する。','boost','blade');
     add('剣を鞘に戻す','最大HP・現在HP＋4。','grow',4);
     pick('70Gで鏡面を切り取る','アタックを1枚複製し、複製を強化。エンチャントは引き継がない。','copy',g.gold<70);
     battle('鏡の中へ踏み込む','最大HP'+g.mirrorHPFactor+'倍・完全回復の《鏡像》と戦う。勝利で'+relicText('mirror'));break;
    case 5:
     getItem('花を一輪もらう','flower');
     pick('枝を一本剪定する','カード1枚を削除し、ベーシックを最大2枚か好きな1枚を強化。','prune');
     pick('50Gで接ぎ木を頼む','同じ種類の強化済みレア3枚から1枚を選ぶ。使うたびに元の札か接ぎ木先を選べる。','graft',g.gold<50);break;
    case 6:{
     const lack=slots(g,'start').length<3;
     pick('星の並びを写す','次の初手を3枚指定。追加でHP6を払えば5枚指定し、1ターン目にエネルギー＋2。','start',lack);
     pick('三つの未来を予約する','次の戦闘の1〜3ターン目に1枚ずつ、通常ドローに含める札を予約。','future',lack);
     take('星図を持ち帰る','s3star');
     add('消えた星を探す','5×5の星図を3秒間記憶。正解0〜1個で30G、2〜4個で80G、全問正解で《黒い秒針》。一発勝負。','memory');break;
    }
    case 7:
     add('鍵を借りる','無料で1箱開ける。\n'+boxesText(),'freeBox');
     pick('光るカードを渡す','強化済みカードを1枚削除し、2箱開ける。','trade');
     battle('鴉と宝物庫に忍び込む','《宝物庫の番人》と戦う。勝利で100Gと、封印されなかった箱をすべて獲得。');break;
    case 8:
     add('夕暮れまで下げる','HP15回復し、次の戦闘開始時に10ブロック。余った回復分もブロックに変換。','dusk');
     add('夜を取り戻す','HP−8。次の戦闘の最初の3ターン、開始時に15ブロック。','boost','night',g.hp<=8);
     take('非常レバーを持ち帰る','s3night');
     add('昼夜の自動運転を再開する','最大HP−6。'+relicText('sky'),'get','sky',g.max<=6);break;
    case 9:
     add('拍子を合わせる','次の戦闘で最初のスキルが2回発動。','boost','dance');
     add('60Gでアンコールを贈る','次の戦闘で毎ターン最初のスキルが2回発動。','boost','encore',g.gold<60);
     take('振り付けを教わる','s3solo');
     add('舞台に上がる','次の戦闘の最初の2ターンに各2枚追加ドロー。8拍中6拍以上成功で《星屑のトウシューズ》も獲得。','dance');break;
    case 10:
     add('結晶のかけらを拾う','無料で最大HP・現在HP＋5。','grow',5);
     add('結晶の使い道を選ぶ','1個40Gで2〜5個。1個ごとに最大HP・現在HP＋4、またはHP12回復。','crystals',null,g.gold<80);
     pick('命を少しずつ差し出す','1〜3枚を強化。1枚につきHP−4、次の戦闘開始時に4ブロック。','train',g.hp<=4);
     add('天秤そのものを買い取る','120G ／ '+relicText('scales'),'get','scales',g.gold<120);break;
    case 11:
     for(const [i,key] of wishes.entries()){
       const w=wish(g,key);
       add(wishNames[i],w.rank+'回目　'+w.text+(w.bonus?' ／ 追加報酬《自由落下》':''),'hood',key);
     }break;
    case 12:
     pick('一番星を彫る','60G ／ ターンの1枚目に使うとエネルギー＋1、1枚引く。','first',g.gold<60);
     pick('三連星を彫る','最大HP−5 ／ ターンの3枚目に使うと2回発動。','triple',g.max<=5);
     pick('宵の明星を彫る','HP−8 ／ ターン最後に使うと終了時に12ブロック、次のターンにエネルギー＋1。','last',g.hp<=8);
     add('星の削りくずを売る','カードに手を加えず90Gを得る。','cash',90);break;
    case 13:
     battle('99階へ向かう','戦闘状態を引き継ぐ3連戦。各階の突破後に降りられる。全滅でラン終了。80G → レア異常物品 → 《上昇ボタン》。');
     add('点検口を調べる','35Gを拾って立ち去る。','cash',35);break;
    case 14:
     add('星を導く','鏡を6回まで動かして灯台に光を届ける。失敗で30G、点灯で90G、星を2つ通ると《双星の反射鏡》も獲得。','light');
     add('修理を見送る','50Gを受け取る。','cash',50);break;
    case 15:
     take('商店街の花火師に電話する','s3flare');
     getItem('潜水艇アカリに救援を頼む','radio');
     add('明日の自分に電話する','各ボス戦の直前、配札が決まっていない削除可能なカードを最大3枚預ける。戦闘後に返却。','phone');break;
   }
   let story=scenes[n-1][1];
   if(n===11&&g.railWindow)story=story.replace('一度目は交差点','一度目は走る列車の窓辺');
   if(n===11&&g.airWindow)story=story.replace('二度目は海の底','二度目は残響放送局のラジオの前');
   return show(g,'main',story,opts);
 }
 const mods={linkAtk:8,linkSkill:8,graft:9,first:10,triple:11,last:12};
 const titles={book:'3ターン目にコスト0で届く1枚を選ぶ',edit:'校正する1枚を選ぶ',linkAtk:'連結するアタックを選ぶ',linkSkill:'相方のスキルを選ぶ',
   erase:'ほどく1枚を選ぶ',copy:'複製するアタックを選ぶ',prune:'剪定する1枚を選ぶ',one:'好きな1枚を強化',basic:'ベーシックを最大2枚強化',
   graft:'接ぎ木するカードを選ぶ',start:'次の初手に入れる3枚を選ぶ',future:'1→2→3ターン目の順で選ぶ',trade:'手放す強化済みカードを選ぶ',
   train:'強化するカードを1〜3枚選ぶ',first:'一番星を刻む',triple:'三連星を刻む',last:'宵の明星を刻む',hold:'ボス戦の間だけ預ける札を選ぶ（最大3枚）'};
 const costs={first:'60G',triple:'最大HP−5',last:'HP−8'};
 const mark=g=>g.zenMark=(g.zenMark||0)+1;
 function preview(id,key){
   if(key==='copy')return upgrade(city.permanent(id));
   if(mods[key])return city.variant(id,{mod:mods[key]});
   return ['edit','basic','train','one'].includes(key)?upgrade(id):id;
 }
 function select(g,key,reset=true){
   const s=g.zen;
   if(reset)s.selected=[];
   s.pick=key;
   const a=s.selected,limit={future:3,start:s.extra?5:3,hold:Math.min(3,g.deck.length-1),basic:2,train:Math.min(3,Math.floor((g.hp-1)/4))}[key]??1;
   const multi=['future','start','hold','basic','train'].includes(key);
   const opts=[];
   for(const [i,id] of g.deck.entries()){
     const why=['future','start','book','hold'].includes(key)?reserved(g,i):'';
     if(!eligible(g,key,i)&&!why)continue;
     const checked=a.indexOf(i),locked=!!why||(checked<0&&a.length>=limit);
     const p=preview(id,key);
     opts.push({...choice(cards[id].name,why||describe(p),'slot',i,locked),card:id,preview:p,order:checked+1,why});
   }
   if(multi){
     const min=['future','start'].includes(key)?limit:key==='hold'?0:1;
     const pay=key==='train'?'HP−'+(a.length*4)+' ／ 開幕'+(a.length*4)+'ブロック':key==='start'&&s.extra?'HP−6 ／ エネルギー＋2':'';
     opts.push(choice(key==='hold'?'この内容で戦う':key==='start'&&!s.extra?'3枚を指定して次へ':'決定',a.length+' / '+limit+'枚　'+pay,'commit',null,a.length<min));
   }
   if(s.pruned)opts.push(choice('強化を終える','削除のみで終了','finish'));
   const title=key==='start'&&s.extra?'初手の5枚を選ぶ':titles[key];
   return show(g,'pick',title+(mods[key]?'。'+city.enchantRule:''),opts,!s.pruned&&key!=='hold');
 }
 function boxMenu(g,count){
   const s=g.zen;
   return show(g,'boxes','開ける宝箱を'+count+'個選ぶ',s.boxes.map((id,i)=>({
     ...choice(boxes[i]+'の宝箱　'+(id?items[id].name:'100G'),id?items[id].desc:'未所持の異常物品なし','box',i),
     order:s.selected.indexOf(i)+1,relic:id
   })),true);
 }
 function reserve(g){
   const s=g.zen;
   g.zenQueue=s.selected.map((slot,i)=>({slot,turn:s.pick==='future'?i+1:1}));
   if(s.extra){g.hp-=6;g.zenEnergy=2}
   return done(g,'次の戦闘の配札を'+s.selected.length+'枚予約'+(s.extra?' ／ エネルギー＋2':''));
 }
 function next(g,key,n=1){const perks=g.zenNext??={};perks[key]=(perks[key]||0)+n}
 function booked(g){
   const s=g.zen;
   return show(g,'books','持ち出す2冊を選ぶ。呪い《落丁》も手に入る。',s.offers.map((id,i)=>({
     ...choice(cards[id].name,describe(id),'book',i),order:s.selected.indexOf(i)+1,card:id
   })),true);
 }
 function toggle(a,i){if(a.includes(i))a.splice(a.indexOf(i),1);else a.push(i)}
 function selectSlot(g,i){
   const s=g.zen,k=s.pick,id=g.deck[i],p=preview(id,k);
   if(!eligible(g,k,i))return false;
   switch(k){
    case 'book':
     g.zenBook=i;return done(g,get(g,'bookmark')+' ／ '+cards[id].name);
    case 'edit':case 'one':
     g.deck[i]=p;return done(g,cards[p].name+' に強化'+(k==='edit'?' ／ '+cash(g,80):''));
    case 'linkAtk':s.first=i;return select(g,'linkSkill');
    case 'linkSkill':{
     if(!eligible(g,'linkAtk',s.first))return false;
     const imprint=mark(g);
     for(const j of [i,s.first])g.deck[j]=city.variant(g.deck[j],{mod:8,imprint});
     return done(g,cards[g.deck[s.first]].name+' ＋ '+cards[id].name);
    }
    case 'erase':remove(g,i);return done(g,cards[id].name+' を削除 ／ '+grow(g,7));
    case 'copy':
     if(g.gold<70)return false;
     g.gold-=70;return done(g,grant(g,p));
    case 'prune':
     remove(g,i);s.pruned=true;
     return show(g,'prune',cards[id].name+' を削除。残りの札をどう育てる？',[
       choice('若い枝を育てる','ベーシックを最大2枚強化','pick','basic',!slots(g,'basic').length),
       choice('大枝を育てる','好きな1枚を強化','pick','one',!slots(g,'one').length),
       choice('このまま立ち去る','削除だけで終える','finish')
     ]);
    case 'graft':{
     const type=cards[id].type;
     s.pending=i;
     const pool=s.grafts[type]??=g.randomOrder(graftPool(g,type));
     const choices=graftTargets(pool,id).slice(0,3);
     return show(g,'graft',cards[id].name+' に接ぎ木するレアを選ぶ。決定すると50Gを支払う。',choices.map(k=>({
       ...choice(cards[k].name,describe(k),'graft',k,g.gold<50),card:k
     })),true);
    }
    case 'trade':s.pending=i;return boxMenu(g,2);
    case 'first':case 'triple':case 'last':
     s.pending=i;
     return show(g,'engrave','付与前　'+describe(id)+'\n付与後　'+describe(p),[
       {...choice(costs[k]+'で付与する',cards[p].desc,'engrave',k),card:p}
     ],true);
    default:toggle(s.selected,i);return select(g,k,false);
   }
 }
 function commit(g){
   const s=g.zen,a=s.selected;
   if(!a.every(i=>eligible(g,s.pick,i)))return false;
   switch(s.pick){
    case 'hold':
     s.deposit=a.slice();
     if(g.coop)return show(g,'ready','仲間の準備を待っています。');
     return beginBoss(g);
    case 'start':
     if(!s.extra)return show(g,'extend','3枚を予約。さらに2枚を選びますか？',[
       choice('このまま確定する','3枚を初手へ。HPは消費しない。','reserve'),
       choice('あと2枚選ぶ',slots(g,'start').length<5?'配札を指定できるカードが不足しています。':'5枚を初手へ。確定時にHP−6、開幕エネルギー＋2。','extend',null,g.hp<=6||slots(g,'start').length<5)
     ],true);
     if(g.hp<=6)return false;
     return reserve(g);
    case 'future':return reserve(g);
    case 'train':case 'basic':
     if(s.pick==='train'){
       if(g.hp<=4*a.length)return false;
       g.hp-=4*a.length;next(g,'block',4*a.length);
     }
     for(const i of a)g.deck[i]=upgrade(g.deck[i]);
     return done(g,a.length+'枚強化'+(s.pick==='train'?' ／ 開幕'+4*a.length+'ブロック':''));
    default:return false;
   }
 }
 function panels(g){
   const s=g.zen;
   return show(g,'panels','毎ターン、敵が行動する前に全員が熱ダメージを受ける。ブロックで防げる。', [1,2,3].map(i=>
     choice(i+'枚外す','熱'+i*5+' ／ 勝利で'+75*i+'G'+(i===3?' ＋ レア異常物品1個':''),'panel',i)),!s.shared);
 }
 function fight(g,panes){
   const s=g.zen;
   s.fighting=true;s.step='fight';g.choices=[];
   if(s.n===3)s.panels=panes;
   if(s.n===13)s.level=0;
   g.start(battles[s.n]);return true;
 }
 function between(g){
   const s=g.zen,i=s.level,next=encounters[floors[i+1]],rate=(10+8*((g.partySize||1)-1))/10;
   s.fighting=false;g.phase='event';
   const earned='80G'+(i?' ＋ レア異常物品1個':'');
   return show(g,'climb',(99+i)+'階突破　現在HP '+g.hp+' / '+g.max+'　確保した報酬　'+earned+'\n次は《'+next.name+'》 HP '+Math.ceil(Math.ceil(next.hp*g.enemyHPFactor)*rate)+'　'+next.rule,[
     choice('上へ進む','戦闘状態を引き継ぐ。突破で'+(i?relicText('lift'):'さらにレア異常物品1個。'),'climb',1),
     choice('ここで降りる',earned+'を受け取って戦闘終了。','climb',0)
   ]);
 }
 function beforeBoss(g,stage){
   if((!g.zenPhone&&!g.zenWaitBoss)||g.sector!==3||encounters[stage]?.kind!=='boss'||g.zenDeposit)return false;
   g.phase='event';g.zen={n:15,boss:stage,title:'明日の自分　／　'+encounters[stage].name};
   if(!g.zenPhone){
     g.zen.deposit=[];
     return show(g,'ready','仲間がボス戦に持ち込むカードを選んでいます。');
   }
   return select(g,'hold');
 }
 function beginBoss(g){
   const {boss,deposit}=g.zen;
   g.zenDeposit=deposit;delete g.zenWaitBoss;delete g.zen;g.choices=[];
   g.start(boss);return true;
 }
 // A door bought at room 6 may overlap the wish made directly afterwards.
 // Only the seat that paid for it has a receipt.
 function grantRoute(g,rank){
   g.zenRouteRank=rank;g.zenFree=rank===3?g.floorCount:rank;
   if(g.labDoorPaid){g.gold+=g.labDoorPaid;delete g.labDoorPaid}
   delete g.labDoor;
 }
 function hood(g,key){
   const w=wish(g,key);
   g.zenAnswer=key;
   if(key==='route'){
     grantRoute(g,w.rank);
   }else if(w.card)grant(g,w.card);
   else if(!g.owns(w.relic))g.relics.push(w.relic);
   if(w.bonus){
     get(g,'fall');
     return show(g,'fall','「道も、力も、私の正体もか」男は楽しそうに笑った。\n「……では、今度は君がこの硬貨を投げてくれ」\n差し出された硬貨を受け取る。不思議なことに、その硬貨には重さがなかった。',[
       choice('硬貨を投げる',w.text+' ／ '+relicText('fall'),'farewell')
     ]);
   }
   return done(g,w.text);
 }
 function respond(g,i){
   const s=g.zen,c=g.choices?.[i];
   if(g.phase!=='event'||!s||s.vote!=null||!Number.isInteger(i)||!c||c.locked)return false;
   const d=c.data,a=s.selected;
   switch(c.op){
    case 'result':return done(g,c.desc);
    case 'back':delete s.extra;return menu(g);
    case 'finish':return done(g,'剪定を終えた');
    case 'pick':return select(g,d);
    case 'slot':return selectSlot(g,d);
    case 'commit':return commit(g);
    case 'get':
     if(d==='sky')shrink(g,6);
     if(d==='scales')g.gold-=120;
     return done(g,get(g,d));
    case 'card':
     if(d==='s3sun')g.hp-=10;
     return done(g,grant(g,d));
    case 'boost':
     if(d==='night')g.hp-=8;
     if(d==='encore')g.gold-=60;
     next(g,d);
     return done(g,c.desc);
    case 'grow':return done(g,grow(g,d));
    case 'cash':return done(g,cash(g,d));
    case 'books':return booked(g);
    case 'book':
     toggle(a,d);if(a.length<2)return booked(g);
     return done(g,[...a.map(j=>s.offers[j]),'s3page'].map(id=>grant(g,id)).join(' ／ '));
    case 'proof':return slots(g,'edit').length?select(g,'edit'):done(g,cash(g,80));
    case 'stitch':return show(g,'sew','金糸をどちらに使う？　すべて合わせて5針。',Array.from({length:6},(_,k)=>
       choice('傷に'+k+'針　橋に'+(5-k)+'針','HP＋'+5*k+' ／ 開幕'+4*(5-k)+'ブロック','sew',k)),true);
    case 'sew':next(g,'block',4*(5-d));return done(g,'HP＋'+heal(g,5*d)+' ／ 開幕'+4*(5-d)+'ブロック');
    case 'fight':return s.n===3?panels(g):fight(g);
    case 'panel':return fight(g,d);
    case 'graft':{
     if(!eligible(g,'graft',s.pending)||g.gold<50)return false;
     const imprint=mark(g);
     g.gold-=50;(g.zenGrafts??={})[imprint]=d;
     g.deck[s.pending]=city.variant(g.deck[s.pending],{mod:9,imprint});
     return done(g,cards[g.deck[s.pending]].name+' ／ '+cards[d].name);
    }
    case 'reserve':return reserve(g);
    case 'extend':s.extra=true;return select(g,'start',false);
    case 'memory':
     s.stars=g.randomOrder(Array.from({length:25},(_,i)=>i)).slice(0,5);
     return show(g,'memory','5つの星が3秒間だけ光る。消えた後、同じ位置を5つ選ぶ。');
    case 'freeBox':return boxMenu(g,1);
    case 'box':
     toggle(a,d);
     if(s.pending!=null){
       if(a.length<2)return boxMenu(g,2);
       if(!eligible(g,'trade',s.pending))return false;
       remove(g,s.pending);
     }
     return done(g,a.map(j=>prize(g,s.boxes[j])).join(' ／ '));
    case 'dusk':{
     const n=heal(g,15);next(g,'block',25-n);
     return done(g,'HP＋'+n+' ／ 開幕'+(25-n)+'ブロック');
    }
    case 'dance':next(g,'steps');return show(g,'dance','輪が重なる瞬間に左右のキーか画面をタップ。追加ドローは成功数にかかわらず獲得。');
    case 'crystals':return show(g,'count','1個40G。購入する結晶の数を選ぶ。',[2,3,4,5].map(k=>
       choice(k+'個　'+40*k+'G','残金 '+(g.gold-40*k)+'G','count',k,g.gold<40*k)),true);
    case 'count':
     s.count=d;
     return show(g,'split','最大HPを先に増やしてから回復する。残金 '+(g.gold-d*40)+'G。',Array.from({length:d+1},(_,k)=>
       choice('最大HP＋'+k*4+' ／ HP回復'+(d-k)*12,'購入後のHP '+(Math.min(g.max,g.hp+(d-k)*12)+k*4)+' / '+(g.max+4*k),'split',k)),true);
    case 'split':
     g.gold-=40*s.count;grow(g,d*4);heal(g,(s.count-d)*12);
     return done(g,'HP '+g.hp+' / '+g.max+'　残金 '+g.gold+'G');
    case 'hood':return hood(g,d);
    case 'farewell':return done(g,'白フードの男と別れた。追加報酬《自由落下》');
    case 'engrave':
     if(!eligible(g,d,s.pending))return false;
     if(d==='first'){if(g.gold<60)return false;g.gold-=60}
     if(d==='triple'){if(g.max<=5)return false;shrink(g,5)}
     if(d==='last'){if(g.hp<=8)return false;g.hp-=8}
     g.deck[s.pending]=city.variant(g.deck[s.pending],{mod:mods[d],imprint:mark(g)});
     return done(g,cards[g.deck[s.pending]].name+' に付与');
    case 'climb':return g.zenClimb(d);
    case 'light':s.seq=[];return show(g,'light','鏡を回して灯台に光を導く。星を2つ通せば追加報酬。');
    case 'phone':g.zenPhone=true;return done(g,'「その荷物、少しだけ明日の私に預けていって」');
    default:return false;
   }
 }
 function result(g,text){
   return show(g,'result',text,[choice('先へ進む',text,'result')]);
 }
 function mini(g,a){
   const s=g.zen;
   if(g.phase!=='event'||!s||!a||a.kind!==s.step)return false;
   if(a.start!=null&&(s.step==='memory'||s.step==='dance')){
     if(s.start!=null||!Number.isSafeInteger(a.start)||a.start<0)return false;
     s.start=a.start;return true;
   }
   if(s.step==='memory'){
     const n=games.remember(s.stars,a.cells);
     if(n===null)return false;
     s.answer=a.cells.slice();
     return result(g,n+' / 5 正解　'+(n===5?get(g,'hand'):cash(g,n>=2?80:30)));
   }
   if(s.step==='dance'){
     const n=games.score(a.taps);
     if(n===null)return false;
     s.taps=a.taps.map(t=>t.slice());
     return result(g,n+' / 8 成功　最初の2ターンに各2枚追加ドロー'+(n>=6?' ／ '+get(g,'shoes'):''));
   }
   if(s.step==='light'){
     if(a.at!=null&&a.at!==s.seq.length)return false;
     if(a.mirror!==undefined){
       if(!Number.isInteger(a.mirror)||a.mirror<0||a.mirror>=8||s.seq.length>=6)return false;
       s.seq.push(a.mirror);
       if(s.seq.length<6)return true;
     }
     const {tier}=games.trace(s.board,s.seq);
     if(!tier&&s.seq.length<6)return false;
     return result(g,(tier?'灯台に光が届いた。':'光は雲海へ消えた。')+cash(g,tier?90:30)+(tier===2?' ／ '+get(g,'prism'):''));
   }
   return false;
 }
 function won(g){
   const s=g.zen;
   let note;
   if(s.n===3)note=cash(g,75*s.panels)+(s.panels===3?' ／ '+rare(g):'');
   if(s.n===4)note=get(g,'mirror');
   if(s.n===7)note=[cash(g,100),...s.boxes.flatMap((id,i)=>g.enemies[0].sealed?.includes(i)?[]:[prize(g,id)])].join(' ／ ');
   if(s.n===13)note=cash(g,80)+(s.level>=1?' ／ '+rare(g):'')+(s.level>=2?' ／ '+get(g,'lift'):'');
   g.clearPowers();
   return done(g,note);
 }
 return {scenes,relics,cardIds,battles,floors,games,once,describe,wish,grantRoute,reserved,beforeRemove,eligible,slots,menu,start,
   respond,mini,panels,between,won,beforeBoss,beginBoss};
}
if(typeof module!=='undefined')module.exports=createThirdCity;

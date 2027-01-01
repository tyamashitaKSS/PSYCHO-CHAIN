'use strict';
const sectorEventScenes={
 air:[
  ['放送前の試写室','無人の試写室で、次の戦闘が始まろうとしている。予告編の最初のひとコマだけが白い。「ここに、あなたの切り札を」'],
  ['深夜のお悩み相談','つながるはずのない電話から、やわらかな声がする。「声を変えてもいいんですよ。今夜、ここに置いていきたいものはありますか」'],
  ['提供はご覧の皆様です','「たった今、スポンサーが決まりました。あなたです！」拍手が鳴る。長い台本には、細かい字で三つの免責事項がある。'],
  ['片耳だけのヘッドホン','音声卓の下に、片耳だけのヘッドホンが落ちている。左耳に当てると自分の声が、右耳に当てるとひどく静かな夜が聞こえる。'],
  ['誰も読まなかった手紙','古い投書の山から、明日の日付の封筒が滑り落ちた。宛名は「この先までたどり着いた私へ」。封はまだ切られていない。'],
  ['消されたテイク','同じ場面が二度、編集台を流れていく。「一つにまとめますか？　それとも、失敗したところも残しておきますか？」'],
  ['音のない拍手','満員の客席で、全員が立ち上がって手を叩いている。耳には何も届かない。足元のランプだけが、二度ずつ明滅する。'],
  ['午前零時の時報','時報の最後の一音が鳴らない。日付が切り替わる寸前のスタジオで、長針に手が届きそうだ。'],
  ['一秒違いの再放送','「本放送と同じ映像をお送りします」　だが、再放送のたびに二つの絵柄が入れ替わる。全3問、絵札を元の位置に戻そう。'],
  ['真夜中の選局','遠くの誰かが、眠れない夜を放送している。三つのダイヤルを回し、波形を重ねよう。少ない手数で合わせるほど選べる謝礼が増える。'],
  ['空白の30秒','次の番組まで、空白が30秒。卓上に並んだCMのテープをつないで、今夜だけの番組表を作ろう。'],
  ['防音室の大食漢','壁に貼られた吸音板が一枚ずつ消えていく。最後の一枚を飲み込んだ獣は、あなたの足音に振り向いた。'],
  ['二重音声の決闘','一つのマイクに二つの声。「決闘を申し込む」「代わりに受けてくれませんか」　二人とも、相手の声を消したがっている。'],
  ['消えゆく最終回','映写番がフィルムを炉の前に積んでいる。「放送が終われば、お話もここまでです」　残っているのは、あと三巻。'],
  ['未来の再放送','ラジオから自分の声が聞こえた。まだ口にしていない願いを読み上げようとした瞬間、白フードの男が音量を絞る。「続きを聞く前に、君の口で教えてくれるかい？」']
 ],
 lab:[
  ['予備の心臓','胸の鼓動に合わせて、棚の上の赤い心臓が光る。息を整えると、向こうの拍動もゆっくりになった。'],
  ['脱皮室の忘れ物','ロッカーに掛かった抜け殻のポケットに、手持ちと同じカードが入っている。脱ぎ捨てたはずのものまで、ここには残るらしい。'],
  ['三本目の腕','硝子越しに拳を二度握る。向こうの腕は、三度目にだけ応えた。取り付けるには、少しだけ身体を作り替える必要がある。'],
  ['眠る棘の標本','薄い膜に覆われた棘が、かすかに震えている。根元の継ぎ目を回せば、向きを変えられそうだ。'],
  ['標本番号のない子','「番号がないと、外には出られないの？」　白衣の袖から、小さな手が空の名札を差し出している。'],
  ['逆さまの成長記録','最後のページには卵が、最初のページには大きな翼が描かれている。目盛りを指でなぞると、身体の奥で時間が軋んだ。'],
  ['空っぽの隔離室','ベッドに誰もいないのに、扉の向こうで何かが咳をした。予約欄には、これから受けるはずの症状を書き込める。'],
  ['動く非常口','金貨の音に反応して、非常口が壁をすべっていく。今なら、地図にない場所に扉を開けられるかもしれない。'],
  ['変異の境界線','模擬実験体を指定のHP帯に収めよう。途中で境界線を通り過ぎても、判定するのは最後の一撃が終わったとき。全3問。'],
  ['逃げる影の標本','標本が硝子から抜け出して、四つの影に紛れた。遮蔽板の向こうには逃げる直前の記録がある。手掛かりが少ないほど懸賞金は高い。'],
  ['非常電源はあと三つ','予備電源は3回分。給電した部屋と、そのすぐ隣の部屋の明かりが反転する。最後に点灯していた部屋から物資を持ち出せる。'],
  ['鍵を呑んだ実験体','保管庫の鍵が、実験体のお腹で鈍く光っている。変異の瞬間に吐き出させれば、壊さずに取り出せそうだ。'],
  ['逃走する標本棚','標本棚に脚が生え、廊下を駆け出した。足を踏み出すたび、留め具の外れた薬瓶が床に落ちそうになる。'],
  ['最後の面会時間','面会終了のベルが鳴った。閉じかけた扉の前で、二頭の番犬が互いの死角を補うように立ち塞がっている。'],
  ['もう一人の私','培養槽の中で、自分と同じ顔の誰かが目を開ける。白フードの男が足を止めた。「あのとき、違う願いを選んだ君だよ。今度は何を望む？」']
 ]
};

function createSectorEvents({cards,relics,seededOrder,broadcastKit,mutationKit,sharedTiers}){
 const scenes=sectorEventScenes,areas={air:'残響放送局',lab:'変異実験棟'};
 const prizes={},cardIds={air:[],lab:[]},sources={};
 function source(area,n,how){return {area,n,how}}
 function item(area,n,key,name,desc,how){
   const id=area+'_'+key;
   sources[id]=source(area,n,how);
   relics[id]=prizes[id]={id,name,desc,source:areas[area],rarity:'rare',sectorArt:area+'-'+key};
 }
 item('air',1,'screen','試写用の銀幕','各戦闘の1ターン目終了時、次の通常ドローの先頭を見る。山札が2枚以上なら、その札を底に送ってもよい。','出演料と予告編を断り、銀幕を持ち帰る。');
 item('air',2,'voice','相談室のボイスチェンジャー','各戦闘で初めて脱力を受けたとき、脱力を1減らし、付与した敵に脱力1を返す。','相談内容を放送に使うことを許す。');
 item('air',3,'badge','スポンサーの名札','状態異常カードが手札に入るたびに10 Gを得る。各戦闘で合計30 Gまで。','長いCMに出演し、140 Gの代わりに名札を選ぶ。');
 item('air',4,'phones','片耳だけのヘッドホン','次の戦闘だけ、左耳なら最初の再放送のコストを0にする（Xを除く）。右耳なら最初の受信反応を防ぐ。','売らずに左耳か右耳に着ける。');
 item('air',5,'envelope','返事のない封筒','各戦闘の初手から1枚を封入できる。3ターン目にその札が手札に戻る。強化可能ならその戦闘中だけ強化。','未開封で届け、カード報酬の代わりに封筒を選ぶ。');
 item('air',6,'cut','切り取ったフィルム','各戦闘で初めて山札切れで捨て札を混ぜ直す直前に、捨て札を1枚、その戦闘中だけ除外できる。','同名札を1枚消し、強化の代わりにフィルムを選ぶ。');
 item('air',7,'clap','拍手ランプ','各戦闘で初めて同じ名前のカードを合計2枚使うと、6ブロックを得る。','スタジオのランプを持ち帰る。');
 item('air',8,'clock','零時の長針','各戦闘で初めて残りエナジー0でターンを終えると、次のターン開始時に使用枚数×3ブロックを得る。最大15。','時計の長針を抜く。');
 item('air',10,'lamp','スタジオの赤ランプ','各ターン最初のカードが前のターンの最後と同名なら、8ブロックを得る。再放送も対象。','1手以上残して波形を合わせ、赤ランプを選ぶ。');
 item('air',11,'timer','三十秒の砂時計','カードに支払ったエナジーが戦闘をまたいで計30になるたび、HPを12回復し2枚引く。超過分は持ち越す。','ちょうど30秒で放送し、追加賞金と交換する。');
 item('air',12,'panel','ひび割れた吸音板','各戦闘で初めて攻撃で敵のブロックを削り切ったとき、カードを2枚引く。','吸音獣を倒す。');
 item('air',13,'dial','副音声のつまみ','各ターン初めて単体攻撃カードを続けて別々の敵に使うと、後の敵に脱力1、先の敵に弱体1を与える。','主音声と副音声を倒し、ランダムな異常物品と交換する。');
 item('lab',1,'heart','予備の心臓','戦闘中にHPが初めて最大値の25％以下になった直後にHPを20回復し、消滅。致死ダメージは防げない。','回復せず、心臓を持ち歩く。');
 item('lab',2,'skin','裏返しの抜け殻','各戦闘で初めて弱体か脱力が自然に切れたとき、消えた種類ごとに8ブロックを得る。','抜け殻の皮を裏返す。');
 item('lab',3,'arm','三本目の腕','毎ターン3枚目の攻撃カードを使った後、5ブロックを得る。','最大HPを6失い、腕を取り付ける。');
 item('lab',4,'thorn','眠る棘の標本','次のボス戦だけ、外向きなら最初の4ターンにトゲ5。内向きなら敵のトゲ反撃を最初の4回防ぐ。','棘の向きを決めて持ち帰る。');
 item('lab',5,'tag','手書きの名札','各戦闘で最初に攻撃した敵に印を付ける。その敵が生きている間、他の敵の攻撃を1ヒットにつき2点軽減。','子を送り届け、次の戦闘に勝って名札を選ぶ。');
 item('lab',7,'seal','空の隔離札','次のボス戦だけ、山札か捨て札へ新しく加わる状態異常カードを合計3枚まで取り除く。手札への直接追加は対象外。','次のボス戦のために隔離室を予約する。');
 item('lab',8,'exit','非常口の押し板','各戦闘で初めて敵全体の攻撃予告が合計40点以上で自分のターンを迎えると、手札のスキル1枚をそのターンだけ0コストにできる。Xを除く。','扉を固定する代わりに押し板を選ぶ。');
 item('lab',10,'reflex','反射神経の標本','敵の連撃の2発目以降、各ヒットを受ける直前に3ブロックを得る。','遮蔽板を2枚開けるまでに正体を当て、標本を選ぶ。');
 item('lab',11,'battery','最後の蓄電池','各戦闘で初めて攻撃・スキル・パワーを1枚以上ずつ使い終えると、エナジー＋2、2枚引く。ターンをまたいで数える。','3手以内に3室すべてを点灯し、部屋の報酬一式と交換する。');
 item('lab',12,'tooth','錠前の乳歯','各戦闘で初めて敵のHPを半分より上から半分以下に削って生き残らせると、その敵に弱体2と脱力2を与える。','変異後に鍵を回収して勝ち、保管庫で選ぶ。');
 item('lab',13,'rack','耐震ラック','敵の連撃の最終ヒットを5点軽減。戦闘開始時の薬瓶の本数だけ発動（最大3回）。薬瓶は消費しない。','薬瓶を2本以上残して勝ち、瓶2本と交換する。');
 item('lab',14,'pass','面会証','各戦闘で初めて敵のHPを半分より上から半分以下にしたとき、2枚引き、エナジー＋1。','番犬を2体とも倒す。');
 // Keep event cards addressable by ID, outside shops, ordinary rewards and random generation.
 function pair(area,n,id,name,type,cost,describe,how,opts={}){
   sources[id]=source(area,n,how);cardIds[area].push(id);
   for(const up of [0,1]){
     const key=id+(up?'+':''),target=type==='攻撃'||!!opts.target;
     const card={id:key,name:name+(up?'＋':''),owner:'shared',rarity:'rare',type,cost:cost[up],desc:describe(up),
       target,targetMode:target?'single':'self',art:0,artIndex:0,tune:{cost:cost[up]},sectorCard:id,sectorArt:area+'-'+id,
       ...(up?{base:id}:{upgrade:id+'+'}),...opts};
     Object.defineProperty(cards,key,{value:card,configurable:true,writable:true,enumerable:false});
   }
 }
 pair('air',1,'airNext','次回予告','スキル',[0,0],up=>'次のターン最初に使うカードの種類を宣言。的中で2枚引く'+(up?'、エナジー＋1':'')+'。廃棄。','予告編の台本を書く。',{pick:'airNext',exile:true});
 pair('air',3,'airAd','ここでひとつお知らせ','攻撃',[1,1],up=>'敵1体に'+(up?19:13)+'ダメージ。次の連撃の2発目をCMに差し替え、ダメージを0にする。単発では消費しない。廃棄。','短いCMの出演料の代わりに選ぶ。',{exile:true});
 pair('air',5,'airLetter','親展','スキル',[1,1],up=>(up?10:6)+'ブロック。この戦闘で一度でもこの札を使わずに手札から捨てていた場合は、代わりに'+(up?24:18)+'ブロックを得て2枚引く。廃棄。','その場で手紙を開封し、候補から選ぶ。',{exile:true});
 pair('air',6,'airNG','NG集','パワー',[1,0],()=>'毎ターン1回、使用したカードと同名の札が捨て札にあれば、そのうち1枚を廃棄しエナジー＋1。','失敗場面を残す。');
 pair('air',9,'airReplay','二度目の本番','攻撃',[1,1],up=>'敵1体に'+(up?14:10)+'ダメージ。この戦闘で同名札を使用済みなら'+(up?28:22)+'ダメージ。再放送も数える。','3問中2問以上正解し、賞金と交換する。');
 pair('air',14,'airFrame','最後の一コマ','攻撃',[1,1],up=>'敵1体に14ダメージ。手札の右端から使うと左隣の基本コスト1につき＋'+(up?10:7)+'点（最大3コスト分、Xは対象外）。','フィルムを1巻以上残して勝ち、候補から選ぶ。');
 pair('lab',1,'labPulse','交互拍動','パワー',[1,1],up=>'使用ターンから2ターンを1組とし、各ターン終了時の残りエナジーを最大2ずつ記録。差1につき'+(up?12:8)+'ブロックを得る。','心臓に交互に脈打つよう頼む。');
 pair('lab',2,'labShell','一枚脱ぎ','スキル',[1,1],up=>'8ブロック。自分の弱体・脱力を最大'+(up?2:1)+'ずつ抜け殻に移す。次の自ターンまでに最初に攻撃した敵に攻撃後に移す。廃棄。','抜け殻のポケットを空にする。',{exile:true});
 pair('lab',4,'labSpike','棘返し','攻撃',[1,1],up=>'敵1体に'+(up?21:14)+'ダメージ。この一撃のトゲ反撃ダメージをその敵に返す。再反射なし。《負傷》は防げない。','標本から技を学ぶ。');
 pair('lab',6,'labShrink','逆成長','スキル',[1,1],up=>'敵1体の正の筋力をこのターン最大'+(up?6:4)+'減らし、1点につき4ブロックを得る。筋力が0以下なら代わりに1枚引く。','現在の目盛りを書き写す。',{target:true});
 pair('lab',7,'labRelease','隔離解除','スキル',[0,0],up=>'手札の状態異常を最大'+(up?3:2)+'枚、戦闘終了まで隔離。1枚につき1枚引き6ブロック。状態異常がない場合は1枚引く。廃棄。','隔離記録を持ち帰る。',{pick:'labRelease',exile:true});
 pair('lab',9,'labIncision','精密切開','攻撃',[1,1],up=>'敵1体に'+(up?32:24)+'ダメージ。攻撃前のHPが半分より上なら半分で止め、余剰分を最大'+(up?16:12)+'ブロックに換える。','3問中2問以上成功し、賞金と交換する。');

 const root=c=>cards[c?.raw]||c;
 const title=c=>root(c)?.name.replace(/＋$/,'');
 const canCopy=c=>!!c&&!c.unusable&&!c.ailment&&broadcastKit.eligible(c)&&['攻撃','スキル','パワー'].includes(c.type);
 const upgrade=id=>cards[id].upgrade||id;
 const cardText=id=>{const c=cards[id];return '《'+c.name+'》 '+c.type+'・'+(c.xCost?'X':c.cost)+'　'+c.desc};
 const itemText=id=>'《'+prizes[id].name+'》 '+prizes[id].desc;
 const takeItem=(g,id)=>{if(!g.owns(id))g.relics.push(id);return '《'+relics[id].name+'》を獲得'};
 const heal=(g,n)=>{const a=Math.min(g.max-g.hp,n);g.hp+=a;return 'HP ＋'+a};
 const keyOf=g=>g.onBroadcast?'air':g.onMutation?'lab':null;
 const fights={air:{12:'bcSound',13:'bcDuel',14:'bcFinale'},lab:{12:'mtKey',13:'mtShelf',14:'mtVisit'}};
 const labels={route:'道',card:'力',get:'正体'};
 const knocks=[15,40,80,130];
 const clips=[
   {name:'朝の牛乳',time:5,hp:5},{name:'純金市場',time:7,gold:35},{name:'お昼の薬局',time:8,vial:1},
   {name:'終電旅行',time:10,gold:55},{name:'夜間診療',time:12,hp:16},{name:'深夜講座',time:15,forge:1},
   {name:'眠らない街',time:18,gold:80,hp:6}
 ];
 const rooms=['医務室','金庫','強化室'];
 const features=[['一本角','二本角'],['矢じり尾','丸い尾'],['三本爪','肉球']];
 const patterns=[[0,0,0],[1,1,0],[1,0,1],[0,1,1]];
 const pictures=['月','星','鍵','目','稲妻','炎','王冠','傘'];
 const sum=a=>a.reduce((x,y)=>x+y,0);
 function ads(s){
   const total={time:0,gold:0,hp:0,vial:0,forge:0};
   for(const j of s.chosen)for(const k of Object.keys(total))total[k]+=clips[j][k]||0;
   return total;
 }
 function parcel({gold,hp,vial,forge}){
   return [gold&&gold+' G',hp&&'HP＋'+hp,vial&&'薬瓶'+vial+'本',forge&&'カード1枚強化'].filter(Boolean).join(' ／ ')||'報酬なし';
 }
 const power=s=>({hp:s.lights[0]?22:0,gold:s.lights[1]?95:0,forge:+s.lights[2]});
 function question(g,s){
   const order=g.randomOrder;
   if(s.area==='air'){
     s.original=order(pictures).slice(0,5);s.shown=s.original.slice();delete s.first;
     const [a,b]=order([0,1,2,3,4]);
     [s.shown[a],s.shown[b]]=[s.shown[b],s.shown[a]];
   }else{
     const base=6+Math.floor(order.random()*7)+s.round*2;
     const target=(2+s.round)*base,center=22+Math.floor(order.random()*20);
     s.hp=center+target;s.low=center-1;s.high=center+1;
     s.chips=order([[base,2+s.round],[base+1,2+s.round],[target-3,1],[Math.ceil(target/2)+3,2]]);
   }
 }
 function setup(g,s){
   const n=s.n,order=g.randomOrder;
   if(n===9){s.round=s.score=0;question(g,s)}
   if(s.area==='air'){
     if(n===10){
       s.goal=order([1,2,3,4,5]).slice(0,3);
       const offsets=order([1,1,order.random()<.5?1:2]);
       s.dials=s.goal.map((v,i)=>v+(v+offsets[i]>6?-1:v-offsets[i]<0?1:order.random()<.5?1:-1)*offsets[i]);
       s.left=6;
     }
     if(n===11)s.chosen=[];
   }else{
     if(n===10){s.shadows=order(patterns);s.answer=Math.floor(order.random()*4);s.open=[]}
     if(n===11){s.lights=order([[1,0,0],[0,0,1],[0,1,0],[1,0,1]])[0].slice();s.left=3}
   }
 }
 function start(g,n,area=keyOf(g)){
   if(!scenes[area])return false;
   if(n==null){
     const seen=(g.sectorSeen??={})[area]??=[];
     const pool=seededOrder({state:(g.seed^(area==='air'?0x41495232:0x4c414233))>>>0})(Array.from({length:14},(_,i)=>i+1));
     n=pool.find(i=>!seen.includes(i));
     if(!n){g.finishRoom('探索を終えた');return true}
     seen.push(n);
   }
   if(!Number.isInteger(n)||!scenes[area][n-1])return false;
   const [title,story]=scenes[area][n-1];
   if(n===15){
     if(area==='air'){g.airWindow=true;g.seaStart(11)}
     else {g.labWindow=true;g.zenStart(11)}
     const hood=area==='air'?g.sea:g.zen;
     Object.assign(hood,{title,story,sectorHood:area});
     return true;
   }
   g.phase='event';
   const s=g.storyEvent={area,n,title,story,step:'main'};
   setup(g,s);menu(g);return true;
 }
 function history(g){
   const a=(g.railWindow?'走る車窓':'交差点')+' ／ '+(labels[g.cityAnswer]||'―');
   const b=(g.airWindow?'未来の再放送':'海の底')+' ／ '+(labels[g.seaAnswer]||'―');
   return '今までの願い　'+a+(g.sector===3?'　　'+b:'');
 }
 function arrival(g){
   if(g.sector!==3||!g.airMail)return false;
   delete g.airMail;g.phase='event';
   g.storyEvent={area:'air',n:5,step:'arrival',title:'誰も読まなかった手紙',
     story:'第3面にたどり着いた。ポケットの中で封筒がほどける。あのとき読まなかった三行が、今はっきりと読めた。',
     offers:common(g,3,true)};
   menu(g);return true;
 }
 function escort(g){
   if(!g.childPrize)return false;
   const from=g.phase;
   if(!['map','reward','betweenBosses','won','event'].includes(from)||g.storyEvent||g.zen||g.sea||g.city)return false;
   delete g.childPrize;
   g.storyEvent={area:'lab',n:5,step:'prize',title:'標本番号のない子',
     story:'扉の向こうから手が振られた。「番号じゃなくて、名前を書いたよ」　出口には小さな包みが二つある。',resume:from,random:g.availableRelics()[0]};
   g.phase='event';menu(g);return true;
 }
 function common(g,count,up){
   const ids=sharedTiers.uncommon.concat(sharedTiers.rare).filter(id=>cards[id].upgrade&&!cards[id].bossPower);
   return g.randomOrder(ids).slice(0,count).map(id=>up?upgrade(id):g.offerCard(id));
 }
 function routes(g){
   const next=g.floor+1;
   if(!g.node||g.labDoor||next>g.floorCount||g.zenCanMove)return [];
   return g.map.filter(x=>x.floor===next&&!g.node.next.includes(x.id));
 }
 function paired(g,i,mode){
   const c=cards[g.deck[i]];
   if(!c||g.deck[i]==='ascentCurse'||g.deck.length<=5)return -1;
   return g.deck.findIndex((id,j)=>j!==i&&title(cards[id])===title(c)&&(mode==='cut'||cards[id].upgrade));
 }
 function valid(g,mode,i){
   const id=g.deck[i],c=cards[id];
   if(!c||id==='ascentCurse')return false;
   switch(mode){
    case 'book':return canCopy(c);
    case 'talk':return g.gold>=60&&g.deck.length>5;
    case 'remove':return g.deck.length>5;
    case 'copy':return g.gold>=75&&canCopy(c)&&!!(c.upgrade||c.base);
    case 'cut':case 'merge':return paired(g,i,mode)>=0;
    default:return !!c.upgrade;
   }
 }
 function danger(g,s){
   const air=s.area==='air',kit=air?broadcastKit:mutationKit,f=kit.eventFoes[s.n];
   const hp=(f.airUnits||f.labUnits).map(([name,base])=>kit.names[name]+'　HP '+kit.scaledHP(g,base));
   s.enemy=hp.join(' ／ ');
   s.danger=kit.eventRule(f,g)+' '+f.tip;
   const extra=air?{12:'',13:'80 G ＋ ランダムな異常物品1個 または次の物品',14:'70 G ＋ 残った巻数ぶんのカード候補から最大1枚。1巻以上で次のカードを含む。'}:
     {12:'80 G。鍵を回収するとランダムな異常物品1個 または次の物品',13:'カード1枚強化 ＋ 残った薬瓶を最大2本。2本と引き換えに次の物品を選べる。',14:''};
   s.rewards=[extra[s.n],...Object.entries(sources).filter(([,v])=>v.n===s.n&&v.area===s.area)
     .map(([id])=>prizes[id]?itemText(id):cardText(g.offerCard(id)))].filter(Boolean);
 }
 function menu(g){
   const s=g.storyEvent,{n,area,step}=s;
   g.choices=[];
   const add=(op,label,desc='',data=null,opts={})=>g.choices.push({op,label,desc,data,...opts});
   const gold=(amount,label='出演料を受け取る')=>add('cash',label,amount?amount+' G獲得':'先へ進む',amount);
   const item=(label,key,price='',opts={})=>{
     const id=area+'_'+key;add('item',label,price+itemText(id),id,{relic:id,...opts});
   };
   const card=(label,key)=>{const id=g.offerCard(key);add('card',label,cardText(id),id,{card:id})};
   const pick=(mode,label,desc,opts={})=>add('pick',label,desc,mode,{locked:!g.deck.some((_,i)=>valid(g,mode,i)),...opts});
   const heal=(label,n)=>add('heal',label,'HPを'+n+'回復',n);
   if(step==='deck'){
     g.deck.forEach((id,i)=>{
       if(!valid(g,s.mode,i))return;
       const c=cards[id],d=paired(g,i,s.mode);
       const reason=({book:'次の戦闘の初手に加える',talk:'60 Gで削除',remove:'永久に削除',copy:'75 Gで強化済みの複製を入手',
         cut:'この札を消し、《切り取ったフィルム》を得る',merge:'この札を消し、残る《'+(d>=0?cards[g.deck[d]].name:'')+'》を強化'})[s.mode];
       const key=['book','talk','remove','cut'].includes(s.mode)?id:upgrade(s.mode==='merge'?g.deck[d]:id);
       add('apply',c.name,(reason?reason+'　':'強化後　')+cardText(key),i,{card:key});
     });
     add('back','戻る','決定前の選択肢に戻る');return;
   }
   if(['arrival','letters','reels'].includes(step)){
     for(const id of s.offers)card(cards[id].name,id);
     if(step==='arrival')item('カードの代わりに封筒を受け取る','envelope');
     if(step==='reels')gold(0,'カードを受け取らない');
     return;
   }
   if(step==='prize'){
     const key=area==='air'?'dial':n===5?'tag':'tooth';
     item('限定の異常物品を選ぶ',key);
     add('random','もう一つの包みを開ける','ランダムな異常物品1個',null,{locked:!s.random});return;
   }
   if(step==='shelf'){
     const count=s.bottles,forge=g.deck.some((_,i)=>valid(g,'forge',i))?'カード1枚強化':'強化できる札なし';
     add('bundle',count?'薬瓶を回収する':'棚を調べる',forge+(count?' ／ 薬瓶'+count+'本':''),{vial:count,forge:1});
     if(count===2)add('bundle','薬瓶2本をラックと交換する',forge+' ／ '+itemText('lab_rack'),{item:'lab_rack',forge:1},{relic:'lab_rack'});
     return;
   }
   if(n===9&&step==='result'){
     gold(knocks[s.score],'賞金を受け取る');
     if(s.score>=2)card('賞金の代わりにカードを選ぶ',area==='air'?'airReplay':'labIncision');
     return;
   }
   if(n>=12){
     const battle=(label,text)=>add('fight',label,text);
     danger(g,s);
     if(area==='air'){
       if(n===12){battle('獣を追い払う','吸音獣を倒す');heal('防音室で休む',12)}
       if(n===13){battle('決闘を受ける','主音声と副音声を両方倒す');gold(50,'仲裁して立ち去る')}
       if(n===14){battle('上映を始める','映写番を倒す');gold(35,'上映を断る')}
     }else{
       if(n===12){battle('鍵を取り出す','実験体を倒す。変異前に倒すと鍵が壊れる。');gold(50,'保管庫を諦める')}
       if(n===13){battle('標本棚を追う','標本棚を倒す。半分まで削ると薬瓶が割れなくなる。');heal('追わずに休む',16)}
       if(n===14){battle('面会室に入る','番犬を2体とも倒す');gold(90,'面会を見送る')}
     }
     return;
   }
   if(area==='air')switch(n){
    case 1:
      pick('book','予告編に1枚差し込む','再放送できる札を選び、次戦の初手に加える。');
      gold(80);item('銀幕を持ち帰る','screen');card('台本を書く','airNext');break;
    case 2:
      heal('声を変えて相談する',18);pick('talk','自分の声で打ち明ける','60 Gでデッキから1枚を永久に削除。');
      item('放送を許可する','voice');break;
    case 3:
      gold(50,'短いCMに出る');card('短いCMの台本をもらう','airAd');
      add('long','長いCMに出る','140 G獲得。次の戦闘だけ山札に《負傷》3枚。');
      item('長いCMに出て名札をもらう','badge','次の戦闘だけ山札に《負傷》3枚。140 Gの代わりに');break;
    case 4:
      for(const side of ['left','right'])add('phones',side==='left'?'左耳に着ける':'右耳に着ける',
        '《片耳だけのヘッドホン》 次の戦闘の最初の再放送'+(side==='left'?'を0コストにする。Xは通常どおり。':'で敵の受信反応を防ぐ。'),side,{relic:'air_phones'});
      gold(45,'売る');break;
    case 5:
      add('open','今ここで開封する','共通カード3枚から1枚。候補に '+cardText(g.offerCard('airLetter'))+' を含む。');
      add('mail','封をしたまま届ける','第3面で強化済みの共通カード3枚から1枚 または '+itemText('air_envelope'),null,{relic:'air_envelope'});break;
    case 6:
      pick('merge','二つのテイクをつなぐ','同名札の一方を消し、残った1枚を強化。');
      pick('cut','フィルムを切り取る','同名札の一方を消す。'+itemText('air_cut'),{relic:'air_cut'});
      add('double','両方の録音を残す','次戦の最初に使う複製可能なカードのコピー1枚を手札に加える。');
      card('失敗場面を残す','airNG');break;
    case 7:
      item('ランプを持ち帰る','clap');add('bundle','置いていく','HP＋10 ／ 40 G',{hp:10,gold:40});break;
    case 8:
      add('ahead','時計を進める','次の戦闘の1ターン目にエナジー＋1。');
      add('rewind','時計を巻き戻す','次戦で初めてHPを失ったターンの終了時、そのターンに失ったHPを最大15回復。戦闘不能は防げない。');
      item('長針を抜く','clock');break;
    case 9:
      if(step==='main')add('replay','再放送を始める','5枚の並びを覚えたら押す。');
      else s.shown.forEach((p,j)=>add('swap',p,s.first===j?'選択を解除':'この絵札を選ぶ',j));
      break;
    case 10:
      if(step==='tuned'){
        gold(65,'謝礼を受け取る');
        if(s.left>=1)item('赤ランプを受け取る','lamp');
        if(s.left>=2)pick('forge','番組を編集する','カード1枚を強化。');
        if(s.left>=3)add('bundle','番組に協賛する','HP＋15 ／ 薬瓶1本',{hp:15,vial:1});
      }else{
        s.dials.forEach((v,i)=>{for(const delta of [-1,1])add('dial','ABC'[i]+(delta<0?' −':' ＋'),v+' → '+(v+delta),[i,delta],{locked:v+delta<0||v+delta>6})});
        gold(20,'受信をやめる');
      }
      break;
    case 11:{
      const a=ads(s);
      clips.forEach((p,i)=>add('clip',p.name,p.time+'秒　'+parcel(p),i));
      const full=a.time===30,locked=!a.time||a.time>30;
      const paid={...a,gold:a.gold+(full?40:0)};
      add('bundle',full?'追加賞金40 Gで放送する':'この内容で放送する',parcel(paid),paid,{locked});
      if(full)add('bundle','追加賞金を砂時計と交換する',parcel(a)+' ／ '+itemText('air_timer'),{...a,item:'air_timer'},{relic:'air_timer'});
      if(locked)gold(0,'放送せずに立ち去る');
      break;
    }
   }else switch(n){
    case 1:heal('今すぐ使う',30);item('心臓を持ち歩く','heart');card('交互に脈打つよう頼む','labPulse');break;
    case 2:
      pick('remove','古い皮を脱ぐ','デッキから1枚を永久に削除。');
      pick('copy','ポケットの札を抜き取る','75 Gで選んだ1枚の強化済みコピーをデッキに追加。');
      item('裏返す','skin');card('ポケットを空にする','labShell');gold(0,'退出する');break;
    case 3:
      item('腕を取り付ける','arm','最大HP−6 ／ ',{locked:g.max<=6});
      add('armDraw','取り付けを断る','次戦の最初の3ターンに追加で1枚ずつ引く。');break;
    case 4:
      for(const side of ['out','in'])add('thorn',side==='out'?'外向きに着ける':'内側にたたむ',
        '《眠る棘の標本》 次のボス戦だけ、'+(side==='out'?'最初の4ターンはトゲ5。':'最初の4回の敵のトゲ反撃を防ぐ。'),side,{relic:'lab_thorn'});
      card('棘の根元から技を学ぶ','labSpike');break;
    case 5:
      pick('forge','名札を作る','カード1枚を強化。');
      add('escort','出口まで手を引く','次戦の初手−1枚。勝利後、ランダムな異常物品1個 または '+itemText('lab_tag'),null,{relic:'lab_tag'});break;
    case 6:
      add('young','目盛りを戻す','最大HP−5、その後HPを全回復。',null,{locked:g.max<=5});
      add('grow','目盛りを進める','最大HP＋12。現在HPは変わらない。');
      card('現在の目盛りを書き写す','labShrink');gold(0,'記録を閉じる');break;
    case 7:
      item('次のボス戦に予約する','seal');gold(110,'隔離室を売る');card('記録を持ち帰る','labRelease');break;
    case 8:{
      const extra=routes(g).length;
      add('door','扉を移動させる',extra?'90 Gで次の移動だけ未接続の'+extra+'地点も選べる。':'追加できる移動先がないため購入不要。',null,{locked:!extra||g.gold<90});
      add('brace','扉を固定する','次の戦闘を20ブロックで開始。');
      item('押し板を外す','exit');break;
    }
    case 9:
      s.chips.forEach(([value,hits],j)=>add('chip',value+'点'+(hits>1?' × '+hits+'回':''),'この札を使う',j));
      break;
    case 10:
      if(step==='identified'){
        gold([160,135,100,70][s.open.length],'懸賞金を受け取る');
        if(s.open.length<=2)item('標本を持ち帰る','reflex');
      }else{
        ['角','尾','足跡'].forEach((k,i)=>add('panel',k,s.open.includes(i)?features[i][s.shadows[s.answer][i]]:'遮蔽板を開く',i,{locked:s.open.includes(i)}));
        s.shadows.forEach((p,j)=>add('guess','影 '+'ABCD'[j],p.map((v,i)=>features[i][v]).join('・'),j));
      }
      break;
    case 11:{
      rooms.forEach((label,j)=>add('switch',label,s.lights[j]?'点灯中':'消灯中',j,{locked:!s.left}));
      const all=s.lights.every(Boolean),p=power(s);
      add('bundle','この明かりで確定',parcel(p),p);
      item('全室の報酬を蓄電池と交換する','battery','',{locked:!all});break;
    }
   }
 }
 function done(g,note){
   const s=g.storyEvent;
   const summary=[s.paid,note].filter(Boolean).join(' ／ ');
   delete g.storyEvent;g.choices=[];
   if(s.resume&&s.resume!=='map'){g.phase=s.resume;g.note=summary}
   else if(s.support){g.note=summary;g.enterSupport()}
   else g.finishRoom(summary);
   return true;
 }
 function shrink(g,amount){
   if(g.max<=amount)return false;
   g.max-=amount;g.hp=Math.min(g.max,g.hp);return true;
 }
 function remove(g,i){
   g.beforeZenRemove?.(i);
   if(g.priority===i)delete g.priority;else if(g.priority>i)g.priority--;
   g.deck.splice(i,1);
 }
 function bundle(g,d,up){
   const notes=[];
   if(d.gold){g.gold+=d.gold;notes.push('＋'+d.gold+' G')}
   if(d.hp)notes.push(heal(g,d.hp));
   if(d.vial){
     if(!g.vials)g.enableVials();
     g.vialLoot(d.vial);notes.push('薬瓶'+d.vial+'本');
   }
   if(d.item)notes.push(takeItem(g,d.item));
   if(d.forge)notes.push(up?'《'+cards[up].name+'》に強化':'強化できる札なし');
   return done(g,notes.join(' ／ ')||'電源が切れた');
 }
 function respond(g,i){
   const s=g.storyEvent,c=g.choices?.[i];
   if(g.phase!=='event'||!s||s.vote!=null||!Number.isInteger(i)||!g.allowed(c))return false;
   const d=c.data,step=s.step;
   const next=to=>{s.step=to;menu(g);return true};
   const pay=(n,prefix='')=>{g.gold+=n;return done(g,prefix+(n?'＋'+n+' G':prefix?'':'先へ進んだ'))};
   const deck=k=>{s.back=step;s.mode=k;return next('deck')};
   const grade=(ok,info)=>{
     s.feedback=(ok?'正解':'不正解')+'　'+info;
     if(ok)s.score++;
     if(++s.round===3)return next('result');
     question(g,s);return next('main');
   };
   switch(c.op){
    case 'cash':return pay(d);
    case 'heal':return done(g,heal(g,d));
    case 'item':
     if(d==='lab_arm'&&!shrink(g,6))return false;
     if(d==='air_badge')g.airWounds=true;
     if(d==='lab_battery'&&!s.lights.every(Boolean))return false;
     return done(g,takeItem(g,d)+(d==='lab_arm'?' ／ 最大HP−6':d==='air_badge'?' ／ 次戦に負傷3枚':''));
    case 'card':g.deck.push(d);return done(g,'《'+cards[d].name+'》を獲得');
    case 'pick':return deck(d);
    case 'back':delete s.bundle;return next(s.back);
    case 'apply':{
      const k=s.mode;
      if(!valid(g,k,d))return false;
      const id=g.deck[d],name='《'+cards[id].name+'》';
      if(k==='book'){g.airBook=id;return done(g,'次戦の初手に'+name)}
      if(k==='copy'){
        g.gold-=75;g.deck.push(upgrade(id));return done(g,'《'+cards[upgrade(id)].name+'》を複製 ／ −75 G');
      }
      if(k==='cut'||k==='merge'){
        const j=paired(g,d,k);
        if(j===-1)return false;
        let reward;
        if(k==='cut')reward=takeItem(g,'air_cut');
        else {g.deck[j]=upgrade(g.deck[j]);reward='《'+cards[g.deck[j]].name+'》に強化'}
        remove(g,d);return done(g,name+'を削除 ／ '+reward);
      }
      if(k==='talk'||k==='remove'){
        if(k==='talk')g.gold-=60;
        remove(g,d);return done(g,name+'を削除'+(k==='talk'?' ／ −60 G':''));
      }
      g.deck[d]=upgrade(id);
      if(k==='bundle')return bundle(g,s.bundle,g.deck[d]);
      return done(g,'《'+cards[g.deck[d]].name+'》に強化');
    }
    case 'bundle':
      if(d.forge&&g.deck.some((_,j)=>valid(g,'bundle',j))){s.bundle=d;return deck('bundle')}
      return bundle(g,d);
    case 'long':g.airWounds=true;return pay(140,'次戦に負傷3枚 ／ ');
    case 'phones':g.airEar=d;return done(g,takeItem(g,'air_phones')+' ／ '+c.label);
    case 'open':s.offers=[g.offerCard('airLetter'),...common(g,2,false)];return next('letters');
    case 'mail':g.airMail=true;return done(g,'第3面に手紙を届ける');
    case 'double':g.airDouble=true;return done(g,'次戦で最初の複製可能な札をコピー');
    case 'ahead':g.airAhead=true;return done(g,'次戦の初手にエナジー＋1');
    case 'rewind':g.airRewind=true;return done(g,c.desc);
    case 'thorn':g.labSpikes=d;return done(g,takeItem(g,'lab_thorn')+' ／ '+c.label);
    case 'armDraw':g.labDraw=true;return done(g,c.desc);
    case 'escort':g.labEscort=true;return done(g,'次戦の初手−1枚 ／ 勝利したら異常物品を選べる');
    case 'young':if(!shrink(g,5))return false;return done(g,'最大HP−5 ／ '+heal(g,g.max));
    case 'grow':g.max+=12;return done(g,'最大HP＋12');
    case 'door':
      if(g.gold<90||!routes(g).length)return false;
      g.gold-=90;g.labDoor=true;
      if(g.floor===6&&!g.zenMet)g.labDoorPaid=90;
      return done(g,'次の全ルートを開放 ／ −90 G');
    case 'brace':g.labBrace=true;return done(g,c.desc);
    case 'replay':delete s.feedback;return next('swap');
    case 'swap':
      if(s.first==null||s.first===d){s.first=s.first===d?null:d;return next(step)}
      [s.shown[s.first],s.shown[d]]=[s.shown[d],s.shown[s.first]];
      return grade(s.shown.every((v,j)=>s.original[j]===v),'本放送　'+s.original.join('・'));
    case 'dial':
      if(s.left<=0)return false;
      s.dials[d[0]]+=d[1];s.left--;
      if(s.goal.every((v,j)=>s.dials[j]===v))return next('tuned');
      if(!s.left)return pay(20,'電波が途切れた ／ ');
      return next(step);
    case 'clip':
      if(s.chosen.includes(d))s.chosen.splice(s.chosen.indexOf(d),1);else s.chosen.push(d);
      return next(step);
    case 'chip':{
      const [v,h]=s.chips[d],hp=Math.max(0,s.hp-v*h);
      return grade(hp>=s.low&&hp<=s.high,'HP '+s.hp+' − '+v+'×'+h+' ＝ '+hp);
    }
    case 'panel':s.open.push(d);return next(step);
    case 'guess':return s.answer===d?next('identified'):pay(20,'正解は影'+'ABCD'[s.answer]+' ／ ');
    case 'switch':
      if(!s.left)return false;
      s.lights=s.lights.map((v,j)=>Math.abs(d-j)<=1?1-v:v);s.left--;return next(step);
    case 'fight':
      s.fighting=true;s.step='fight';g.choices=[];g.start(fights[s.area][s.n]);return true;
    case 'random':
      if(!s.random||!g.acquire(s.random))return false;
      return done(g,'《'+relics[s.random].name+'》を獲得');
    default:return false;
   }
 }
 function won(g){
   const s=g.storyEvent,core=g.enemies[0];
   g.clearPowers();g.phase='event';delete s.fighting;
   g.victories++;s.paid=g.railPayout||'';
   const money=n=>{g.gold+=n;s.paid+=(s.paid?' ／ ':'')+'＋'+n+' G'};
   switch(g.stage){
    case 'bcSound':return done(g,takeItem(g,'air_panel'));
    case 'bcDuel':money(80);s.step='prize';s.story='二つの声が静かになった。謝礼80 Gと、異常物品を一つ受け取れる。';break;
    case 'bcFinale':{
      money(70);
      const n=core.studio.reels;
      if(!n)return done(g,'最後のフィルムまで燃え尽きた');
      s.step='reels';s.story='フィルムが'+n+'巻残った。70 Gを受け取った。映像から1枚まで持ち帰れる。';
      s.offers=[g.offerCard('airFrame'),...g.pickCards(['uncommon','rare'].slice(0,n-1))];break;
    }
    case 'mtKey':
      money(80);
      if(!core.keySafe)return done(g,'鍵が破損した。保管庫は開けられない');
      s.story='吐き出された鍵で扉が開いた。80 Gと、異常物品を一つ受け取れる。';s.step='prize';break;
    case 'mtShelf':
      s.bottles=Math.min(2,core.bottles);s.step='shelf';
      s.story='動かなくなった棚の奥から工具が見つかった。'+(s.bottles?'薬瓶は'+s.bottles+'本持ち帰れる。':'薬瓶はすべて割れている。');break;
    case 'mtVisit':return done(g,takeItem(g,'lab_pass'));
   }
   if(s.step==='prize')s.random=g.availableRelics()[0];
   menu(g);return true;
 }
 return {areas,scenes,itemText,cardText,prizes,sources,cardIds,fights,knocks,features,rooms,clips,ads,power,parcel,
   title,canCopy,history,start,arrival,escort,menu,respond,won};
}
if(typeof module!=='undefined')module.exports=createSectorEvents;

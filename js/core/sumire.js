'use strict';
// 銀城 菫 • アナザー. Number play never enters Run.play or triggers ordinary draw effects.
function createSumire(heroes,cards,ailments){
  // BET controls the payout. Each turn starts with one free wager.
  const betLevel=2,betCost=0,repeatCost=2;
  const classic=g=>g.zenShadow||g.legacySumirePaid||g.legacySumireReplay||g.legacySumirePayout;
  const oldStarter=g=>!!(classic(g)||g.legacySumireStarter);
  // Keep already-dealt hands and old journals on the rules they started with.
  const oldBuild=g=>oldStarter(g)||g.legacySumireBuilds||!!(g.bj&&!g.bj.buildVersion);
  const oldValues=g=>oldBuild(g)||g.legacySumireValues||g.bj?.buildVersion===1;
  const areaPayout=g=>!classic(g)&&!g.legacySumireArea&&!g.legacySumireBuilds;
  const wagerCost=(g,level=betLevel)=>classic(g)?level:g.bj?.turn.spent?repeatCost:betCost;
  // Keep turn-wide rewards separate from the current streak, including old saves.
  const streak=t=>t.wins-(t.chainStart||0);
  const chainEnabled=g=>!classic(g)&&!g.legacySumireChain&&!g.legacySumireBuilds&&g.bj?.round?.bet!==1;
  const support=g=>!oldBuild(g)&&!g.legacySumireChain&&!g.legacySumireSupport;
  // score() runs before award() counts this 21, including automatic deals.
  const nextMultiplier=g=>chainEnabled(g)?2**streak(g.bj.turn):1;
  // The mirror keeps its announced damage. Historical journals and older
  // paid hands retain their payouts without changing a new player's BET.
  const rates=(scale,cashExtra,finish)=>Object.freeze({
    scale,self:48*scale,swap:32*scale,stand:2*scale,cashExtra,finish
  });
  const current=rates(2,12,40),previous=rates(1.5,0,30),single=rates(1,0,30);
  // The fixed practice recordings with the old payout table predate these awakenings.
  const oldAwakening=g=>g.legacyAwakeningReplay||g.legacySumirePayout;
  const allInBonus=Object.freeze({self:126,swap:63});
  const sleight=g=>g.awake==='sumire1'&&!oldAwakening(g);
  const winner=g=>g.awake==='sumire2'&&!oldAwakening(g);
  // A qualifying 21 unlocks the refill for this battle. A paid re-bet
  // starts a new streak, but does not reset turn wins or the refill limit.
  const pairRefill=b=>b.pairReady&&b.turn.wins>0&&!b.turn.pairRefilled&&b.stock===0;
  const swapBonus=g=>sleight(g)?21:0;
  function payouts(g){
    if(g.bj?.round?.bet===1)return single;
    return g.zenShadow||g.legacySumirePayout?previous:current;
  }
  const cashBase=up=>up?18:12;
  function cashText(pay,up){
    const extra=cashBase(up);
    return '19・20で連打＋'+(extra+pay.cashExtra)+'を2回まで。21より先なら初回すり替え＋1。決める＋'+pay.finish+'。初の21直後に降りると＋'+extra+'。';
  }
  // Preserve the printed numbers when playing an archived battle.
  function cashCard(g,c){
    const pay=payouts(g);
    return pay===current?c:{...c,desc:cashText(pay,!!c.base)};
  }
  const tiers={basic:[],common:[],uncommon:[],rare:[]};
  const hero={
    name:'銀城 菫（アナザー）',selectionName:'銀城 菫',kana:heroes.violette.kana,skill:'ブラックジャック',
    max:60,color:'#c19aff',labels:['21成立','最高連勝'],
    hint:'初手7枚、エネルギー5。毎ターン最初の数字札で自動BET 2（消費0）。役で敵全体を攻撃。「技」で先に技を使える。《仕込み》で開始時の2枚目やヒット直後の札を交換。21なら無料で続行し、連勝ごとに21の威力が倍増。再勝負は毎回2エネルギー。',
    initial:'bj0 bj0 bj0 bj1 bj2 bj3 bj4 bj4 bj5 bj5'.split(' '),opening:[],tiers,rares:tiers.rare
  };
  Object.defineProperty(heroes,'sumire',{value:hero});
  const suits='♠♣♦♥', ranks=['A','2','3','4','5','6','7','8','9','10','J','Q','K'];
  const suitGifts={
    '♠':{name:'スペード',card:'bj13',label:'威力',values:[12,48]},
    '♣':{name:'クラブ',card:'bj24',label:'ドロー',values:[1,3]},
    '♦':{name:'ダイヤ',card:'bj37',label:'エネルギー',values:[1,2]},
    '♥':{name:'ハート',card:'bj54',label:'ブロック',values:[6,18]}
  };
  // The battle hints and offline card guide use the same thresholds as settlement.
  const suitSearch='解禁後はヒットで上から3枚のうち21を優先。場に解禁した印が1枚なら5枚、同じ印が2枚以上なら7枚まで探します。';
  function suitGuide(mark,g={}){
    const gift=suitGifts[mark];
    if(!gift)return null;
    const {name,card,label,values:[pair,triple]}=gift;
    const amount=n=>mark==='♣'?n+'枚引く':label+'＋'+n;
    return {title:mark+' '+name+'　'+label,
      effect:'19・20・21で精算する際、場の'+mark+'が2枚で'+amount(pair)+'、3枚以上で'+amount(triple)+'。',
      unlock:'《'+cards[card].name+'》を技で使うと解禁。通常はそのターン中、強化後は戦闘中ずっと有効。'+(support(g)?suitSearch:'')};
  }
  function unlockText(mark,up){
    const {label,values}=suitGifts[mark];
    return (up?'戦闘中':'ターン中')+mark+'解禁。19〜21の精算で'+mark+'2枚／3枚以上なら'+label+'＋'+values.join('／')+'。';
  }
  // The original printed descriptions below also serve archived battles.
  const buildText={
    6:n=>'次のヒットの数字を宣言。的中して素引き21なら威力＋'+n(60,90)+'。廃棄。',
    9:n=>'この勝負で素引き21なら威力＋'+n(36,54)+'。廃棄。',
    13:(n,hit,up)=>'敵全体に'+hit+'ダメージ。'+unlockText('♠',up),
    16:n=>'毎ターン最初の素引き21で'+n(6,9)+'ブロック。このターン次の攻撃のコスト−'+n(1,2)+'。',
    17:(n,hit)=>'敵1体に'+hit+'ダメージ。このターンの素引き21の回数×16を加算。',
    22:n=>'すり替え＋1。このターン、以後すり替えるたびに'+n(6,9)+'ブロック。',
    24:(n,hit,up)=>'敵1体に'+hit+'ダメージ。'+unlockText('♣',up),
    29:()=>'すり替え＋2。この勝負ですり替えて21を決めると威力＋40。',
    30:n=>'各勝負の精算時、すり替え回数×'+n(8,12)+'を威力に加算。すり替えで21ならさらに＋'+n(24,36)+'。バースト時は威力0。',
    31:(n,hit)=>'敵1体に'+hit+'ダメージ。このターンのすり替え回数×8を加算。',
    33:(n,guard)=>guard+'ブロック。この勝負で21なら威力＋'+n(16,24)+'。次の配札ですり替え＋1'+n('','、エネルギー＋1')+'。廃棄。',
    37:(n,hit,up)=>'敵全体に'+hit+'ダメージ。'+unlockText('♦',up),
    54:(n,hit,up)=>hit+'ブロック。'+unlockText('♥',up)
  };
  // Immediate technique damage / block, before any qualifying bonuses.
  // Keep the previous pairs in rowData for saved battles and archived actions.
  const techniqueValues={
    7:[12,16],10:[5,7],13:[8,11],15:[15,20],17:[30,38],
    24:[12,16],31:[11,15],
    33:[3,4],37:[8,11],40:[12,16],44:[14,19],
    45:[5,8],46:[10,14],47:[9,12],49:[8,11],51:[10,14],
    52:[7,10],53:[8,11],54:[10,14],55:[12,16]
  };
  // Normal and upgraded pairs for the first builds, paid bets, then early free bets.
  const rowData=[
    ["♠7","銀刺突","basic","攻撃",1,"{n}ダメージ。",[7,10,6,9,21,30]],
    ["♦10","投げナイフ","basic","攻撃",1,"{n}ダメージ。",[9,12,9,12,30,40]],
    ["♣8","煙幕","basic","スキル",1,"{n}ブロック。",[5,8,7,10,16,22]],
    ["♥A","影抜け","basic","スキル",1,"{n}ブロック。強化後は保留。",[4,7,7,7,15,20]],
    ["♥8","身かわし","basic","スキル",0,"{n}ブロック。",[2,4,3,5,8,11]],
    ["♣4","仕込み","basic","ヒット前",1,"すり替え＋1。{n}ブロック。強化後はコスト0。",[2,2,0,0,10,10]],
    ["♠A","運命の予告","rare","ヒット前",1,"次に引く数字をA～10から宣言。的中して自力で21を作ると追加36（54）ダメージ。廃棄。"],
    ["♠2","抜き打ち","common","攻撃",1,"敵1体に{n}ダメージ。山札の一番上の数字札を見る。",[24,32,8,11]],
    ["♠3","狙い撃ち","common","ヒット前",0,"上から2（3）枚の数字札を見て、好きな順に戻す。廃棄。"],
    ["♠4","一か八か","uncommon","ヒット前",0,"次のヒットで自力の21を出すと追加18（27）ダメージ。廃棄。"],
    ["♠5","銀の針","common","攻撃",0,"敵1体に{n}ダメージ。手札にAがあればもう1回。",[11,16,4,6]],
    ["♠6","足音を消す","uncommon","ヒット前",1,"一番上の数字札を見て、山の底に送ってもよい。最大2（3）枚まで繰り返す。"],
    ["♠7","三つの七","rare","パワー",1,"各ターン最初に7を含む21を作ると追加14（21）ダメージ。7が3枚なら代わりに追加77ダメージ。"],
    ["♠8","夜襲","common","攻撃",1,"敵全体に{n}ダメージ。",[18,25,6,9]],
    ["♠9","予告の一手","uncommon","スキル",1,"手札の数字札を1枚、山札の上から2番目に差し込む。1（2）エネルギーを得る。廃棄。"],
    ["♠10","正面突破","uncommon","攻撃",1,"敵1体に{n}ダメージ。残りHPが半分以上の相手には追加6ダメージ。",[28,38,10,14]],
    ["♠J","追い風","uncommon","パワー",1,"毎ターン最初の自力21で、次に使う攻撃カードのコストがこのターン1（2）減る。"],
    ["♠Q","月下の決闘","common","攻撃",2,"敵1体に{n}ダメージ。このターンに自力で21を出していれば、さらに10ダメージ。",[54,72,16,22]],
    ["♠K","怪盗の宣戦布告","rare","パワー",2,"各ターン、最初の2枚だけで自力の21を出したとき、1回だけ追加32（48）ダメージ。"],
    ["♣A","袖口の細工","uncommon","ヒット前",0,"手札の数字札1枚をこの勝負だけAにする。廃棄。強化後は廃棄しない。"],
    ["♣2","一つ違い","common","ヒット前",0,"手札の2～10を1枚選び、今の勝負だけ1（最大2）増減する。変更後は1～10。"],
    ["♣3","袖のエース","uncommon","ヒット前",1,"すり替え＋1。交換専用のAを1枚加える。強化後はAか2を選べる。"],
    ["♣4","目くらましの粉","common","ヒット前",1,"すり替え＋1。{n}ブロックを得る。",[12,17,5,8]],
    ["♣5","合鍵","rare","ヒット前",1,"2～9から好きな数字の交換専用札を1枚加える。強化後はAと10も選べる。廃棄。"],
    ["♣6","三枚の刃","common","攻撃",1,"敵1体に{n}ダメージ。手札に異なる数字が3種類以上残っていれば、さらに6ダメージ。",[22,31,6,9]],
    ["♣7","七変化","common","ヒット前",1,"すり替え＋1。手札の数字札を最大1（2）枚選び、この勝負だけ7にする。"],
    ["♣8","裏ポケット","uncommon","スキル",1,"捨て札の数字札を1枚選び手札に戻す。強化後はさらにすり替え＋1。廃棄。"],
    ["♣9","手品師の指","uncommon","ヒット前",0,"手札1枚を捨てて、すり替え＋1。強化後は捨てなくてよい。廃棄。"],
    ["♣10","替え玉","rare","パワー",2,"各ターン最初の交換で、手札から出した札と同じ数字の交換専用札を1枚得る。強化後はコスト1。"],
    ["♣J","二段仕込み","uncommon","ヒット前",2,"すり替え＋2。強化後はコスト1。"],
    ["♣Q","指先の魔術","rare","パワー",1,"各ターン最初の交換で合計が21未満になり、その勝負を自力の21で終えたら追加24（36）ダメージ。"],
    ["♣K","種明かし","common","攻撃",1,"敵1体に{n}ダメージ。このターンにすり替えを使っていれば、さらに8ダメージ。",[24,33,8,11]],
    ["♦A","一番乗り","common","スキル",0,"このターン最初の21で、交換専用の2を1枚得る。強化後はAか2を選べる。廃棄。"],
    ["♦2","相乗り","uncommon","ヒット前",0,"6ブロック。この勝負で21なら追加{n}ダメージ。次の配札ですり替え＋1。廃棄。",[48,64,0,0]],
    ["♦3","次の獲物","uncommon","ヒット前",1,"この勝負で21を出すと、次の配札の片方を1回だけ引き直せる。強化後はコスト0。"],
    ["♦4","おひねり","common","ヒット前",0,"この勝負で21を出すと1（2）エネルギーを得る。廃棄。"],
    ["♦5","先回り","uncommon","ヒット前",1,"この勝負で21を出すと、次の配札前に上から3（4）枚を見て、そのうち1枚を山の底へ送れる。"],
    ["♦6","一幕の終わり","common","攻撃",1,"敵全体に{n}ダメージ。このターンに21を出していれば、さらに全体に4ダメージ。",[16,23,5,8]],
    ["♦7","勝ち馬","rare","パワー",1,"各ターン、2勝目の21にだけ追加21（32）ダメージ。"],
    ["♦8","取り分","rare","パワー",2,"各ターン最初の21で次の勝負へ進むとき、すり替え＋1。強化後はコスト1。"],
    ["♦9","拍手喝采","common","攻撃",1,"敵1体に{n}ダメージ。このターンに21を出した回数×4を加算する。加算は最大12。",[22,31,7,10]],
    ["♦10","途中精算","uncommon","スキル",1,cashText(current,false)],
    ["♦J","第二幕","common","スキル",0,"このターンに21を出していれば2（3）枚引く。まだなら1枚引く。廃棄。"],
    ["♦Q","女王の配当","uncommon","パワー",1,"各ターン初めて2連勝したとき、9（13）ブロックを得る。"],
    ["♦K","終幕の花火","rare","攻撃",2,"敵全体に{n}ダメージ。このターンに21を出した回数だけ同じ攻撃を追加する。追加は最大2回。",[34,46,12,16]],
    ["♥A","身を隠す","common","スキル",0,"{n}ブロックを得る。廃棄。",[10,14,5,8]],
    ["♥2","非常階段","uncommon","スキル",1,"{n}ブロックを得る。手札の数字札1枚を選び、次のターンに持ち越す。",[18,24,10,14]],
    ["♥3","退路の確保","common","スキル",1,"{n}ブロックを得る。このターンにバーストが確定したら、さらに8ブロックを1回得る。",[16,22,8,11]],
    ["♥4","落下傘","uncommon","ヒット前",0,"この勝負でバーストした場合、攻撃は0のまま、1（2）エネルギーを得る。廃棄。"],
    ["♥5","深呼吸","common","スキル",1,"{n}ブロックを得て、1枚引く。",[12,17,6,9]],
    ["♥6","安全網","rare","パワー",2,"各ターン最初にスタンドかバーストが確定したとき、14（20）ブロックを得る。"],
    ["♥7","息継ぎ","uncommon","スキル",1,"{n}ブロックを得る。このターンに19か20でスタンドしていれば1エネルギーを得る。",[16,22,9,12]],
    ["♥8","偽の足跡","common","スキル",1,"敵1体に脱力1（2）を与え、{n}ブロックを得る。",[10,13,5,5]],
    ["♥9","帰り道","uncommon","攻撃",1,"敵1体に{n}ダメージ。{n}ブロックを得る。",[18,25,7,10]],
    ["♥10","鉄壁の仮面","common","スキル",1,"{n}ブロックを得る。",[19,26,10,13]],
    ["♥J","九死に一生","rare","スキル",1,"{n}ブロックを得る。このターンにバーストしていれば代わりに28（36）ブロックを得て2枚引く。廃棄。",[15,21,8,11]],
    ["♥Q","余裕の微笑","uncommon","パワー",1,"各ターン最初にすり替えを使うとき、7（10）ブロックを得る。"],
    ["♥K","仮面の下","rare","パワー",2,"この戦闘中、敏捷＋2。このターン最初のスタンドに追加10（20）ダメージ。"],
  ];
  function number(face){
    const rank=face.slice(1);
    return {face,rank,suit:face[0],num:Math.min(10,ranks.indexOf(rank)+1)};
  }
  const oldText={},earlyText={},priorBuildText={},priorValueText={},priorSupportText={},oldDodge=number('♥2');
  // The original techniques keep their damage, block and settlement bonuses.
  function supportText(bj,desc,up){
    switch(bj){
      case 6:return '次のヒットで上から'+(up?7:5)+'枚に宣言した数字があれば引く。的中して素引き21なら威力＋'+(up?90:60)+'。すり替え後は無効。廃棄。';
      case 9:return 'この勝負ですり替えるまで上から'+(up?6:4)+'枚で21を優先。素引き21なら威力＋'+(up?54:36)+'。廃棄。';
      case 11:return desc.replace(/最大\d枚/,'最大'+(up?5:3)+'枚');
      case 13:case 24:case 37:case 54:return desc+'上3〜7枚で21優先。';
      case 16:return '各勝負ですり替えるまで上から'+(up?5:4)+'枚で21を優先。'+desc;
      case 20:return '手札の2～10を1枚選び、この勝負だけ最大'+(up?3:2)+'増減する。変更後は1～10。';
      case 22:return desc.replace('すり替え＋1','すり替え＋2');
      case 23:return 'すり替え＋1。'+desc;
      case 29:return '交換専用のAを1枚得る。'+desc;
      case 30:return '毎ターン最初のすり替えで1回分戻る。'+desc;
      default:return desc;
    }
  }
  const faceOf=(g,c)=>c?.bj===4&&oldStarter(g)?oldDodge:c;
  function magnitude(g,c){
    const current=techniqueValues[c.bj];
    if(current&&!oldValues(g))return current[Number(!!c.base)];
    if(c.bj===33&&!oldBuild(g))return 6;
    const values=rowData[c.bj]?.[6];
    if(!values)return 0;
    const offset=classic(g)?2:g.legacySumireStarter&&values.length>4?4:0;
    return values[offset+Number(!!c.base)];
  }
  function printed(g,c){
    if(c.bj===41)return cashCard(g,c);
    const desc=(classic(g)?oldText[c.id]:g.legacySumireStarter&&earlyText[c.id])||
      (oldBuild(g)&&priorBuildText[c.id])||(oldValues(g)&&priorValueText[c.id])||(!support(g)&&priorSupportText[c.id]);
    if(!desc)return c;
    // A transformed card in hand already has its own displayed rank.
    return c.bj===4&&c.key==null?{...c,...oldDodge,desc}:{...c,desc};
  }
  rowData.forEach(([face,name,rarity,kind,price,text,values],bj)=>{
    const root='bj'+bj,preHit=kind==='ヒット前',type=preHit?'スキル':kind;
    const area=[13,37,44].includes(bj),target=!area&&(type==='攻撃'||bj===52);
    tiers[rarity].push(root);
    for(const up of [false,true]){
      const id=root+(up?'+':''),cost=price-Number(up&&[5,28,29,34,39].includes(bj));
      let desc=text.split('強化後')[0].replace(/(\d+)（(最大)?(\d+)）/g,(_,a,max,b)=>up?(max||'')+b:a);
      if(up)switch(bj){
        case 3:desc+='保留。';break;
        case 19:desc=desc.replace('廃棄。','');break;
        case 21:desc=desc.replace('のAを','のAか2を');break;
        case 23:desc=desc.replace('2～9','A～10');break;
        case 26:desc='捨て札の数字札1枚を手札に戻す。すり替え＋1。廃棄。';break;
        case 27:desc='すり替え＋1。廃棄。';break;
        case 32:desc=desc.replace('の2を','のAか2を');break;
        case 33:desc=desc.replace('＋1。','＋1、エネルギー＋1。');break;
        case 41:desc=cashText(current,true);break;
      }
      const template=desc;
      if(values){
        oldText[id]=desc.replaceAll('{n}',values[2+Number(up)]);
        if(values.length>4)earlyText[id]=desc.replaceAll('{n}',values[4+Number(up)]);
        if(bj===5)oldText[id]='すり替え＋1。';
        if(bj===33)oldText[id]='この勝負で21を出すと、次の無料勝負の開始時にすり替え＋1'+(up?'、エネルギー＋1':'')+'。廃棄。';
        if(bj===55)oldText[id]=oldText[id].replace(up?'36ブロック':'28ブロック',up?'24ブロック':'18ブロック');
        desc=desc.replaceAll('{n}',values[Number(up)]);
      }
      const describe=value=>buildText[bj]?buildText[bj]((normal,plus)=>up?plus:normal,value,up):template.replaceAll('{n}',value);
      if(buildText[bj]||techniqueValues[bj]){
        priorBuildText[id]=desc;
        desc=describe(bj===33?6:values?.[Number(up)]);
      }
      if(techniqueValues[bj]){
        priorValueText[id]=desc;
        desc=describe(techniqueValues[bj][Number(up)]);
      }
      const revised=supportText(bj,desc,up);
      if(revised!==desc){priorSupportText[id]=desc;desc=revised}
      cards[id]={id,owner:'sumire',bj,artIndex:bj,art:0,...number(face),name:name+(up?'＋':''),
        rarity,type,preHit,cost,tune:{cost},desc,keep:bj===3&&up,exile:desc.includes('廃棄。'),
        target,targetMode:target?'single':area?'area':'self',...(up?{base:root}:{upgrade:root+'+'})};
    }
  });
  hero.pool=[...tiers.common,...tiers.uncommon,...tiers.rare];
  // Temporary cards still have stable IDs for hand slots, snapshots, reconnects and the inspector.
  const reserveIds=[];
  function temporary(id,face,source){
    const name=source==='reserve'?'予備のトランプ':'交換専用札';
    Object.defineProperty(cards,id,{value:{id,owner:'sumire',...number(face),name,temporary:source,
      rarity:'generated',type:'スキル',targetMode:'self',cost:0,tune:{cost:0},target:false,
      desc:'すり替え専用。連勝終了時に手札から消える。',art:0,unusable:true}});
    return id;
  }
  for(const suit of suits)for(const rank of ranks)reserveIds.push(temporary('bjR'+reserveIds.length,suit+rank,'reserve'));
  for(let n=1;n<=10;n++)temporary('bjX'+n,'✦'+ranks[n-1],'token');
  Object.defineProperty(cards,'bjFree',{value:{...cards['bj5+'],id:'bjFree',name:'仕込み',base:null,
    rarity:'generated',temporary:'free',desc:'すり替え＋1。このターン限り。'}});
  // A resumed battle already includes its old -2. Undo that contribution once,
  // keeping shoes, enemy debuffs and any other earned dexterity intact.
  function updateStarter(g){
    const b=g.bj;
    // Older saves can already have spent their first stand, burst or
    // two-win bonus. Migrate before a new technique can grant a fresh one.
    if(b?.turn?.spent&&b.turn.chainStart==null){
      const t=b.turn;
      t.chainStart=0;
      if(t.wins>=2)t.pairPaid=true;
      if(b.last?.method==='stand'){t.stood=true;t.mask=0}
      if(b.last?.method==='bust')t.escape=0;
      if(b.last?.cashEnd)t.cashFinished=true;
    }
    if(!b||b.starterVersion>=2||oldStarter(g))return;
    b.starterVersion=2;
    if(g.owns('starter_sumire'))g.dexterity+=2;
    // Keep the dealt total and the choice the player saw before saving.
    const selected=b.round?.selected;
    if(selected!=null&&cards[g.hand[g.handKeys.indexOf(selected)]]?.bj===4){
      b.faces[selected]??=oldDodge.num;
    }
    for(const item of b.pending?.list||[]){
      const c=cards[item.id];
      if(c?.bj===4){item.num=c.num;item.face=c.face}
    }
  }
  function fresh(g={}){
    return {starterVersion:oldStarter(g)?1:2,...(g.legacySumireBuilds?{}:{buildVersion:g.legacySumireValues?1:2}),seq:0,stock:0,reserve:null,used:[],order:[],faces:{},turn:{},effects:{},round:null,pending:null,last:null};
  }
  function begin(g){
    const b=g.bj;
    b.turn={wins:0,self:0,swaps:0,spent:false,allIn:false,refunded:false,second:false,discount:0};
    b.effects={};b.faces={};b.stock=Math.min(1,b.stock);b.last=null;b.seq++;
    if(sleight(g))b.stock++;
  }
  function points(table){
    let sum=0,ace=false;
    for(const x of table){sum+=x.num;ace||=x.num===1}
    return sum+(ace&&sum<=11?10:0);
  }
  const isNumber=id=>!!cards[id]?.num&&cards[id].owner==='sumire';
  function at(g,i){
    const id=g.hand[i],key=g.handKeys[i],c=faceOf(g,cards[id]);
    if(!isNumber(id))return null;
    const num=g.bj.faces[key]||c.num;
    return {id,key,num,face:num===c.num?c.face:c.suit+ranks[num-1]};
  }
  function valid(g,i){
    return i>=0&&i<g.hand.length&&Number.isSafeInteger(g.handKeys[i])&&!ailments.sealed(g,i)&&
      !(g.chainSpent&&g.genesisBound(i));
  }
  function pull(g,i){
    const card=at(g,i),id=g.hand[i];
    if(g.genesisBound(i))g.chainSpent=true;
    g.hand.splice(i,1);g.handKeys.splice(i,1);g.discounts.splice(i,1);
    return card||{id};
  }
  function drop(g,id){
    const c=cards[id];
    if(c?.temporary==='reserve')g.bj.used.push(id);
    else if(!c?.temporary)g.discardCard(id);
  }
  function collect(g,list){
    for(const x of list)drop(g,x.id);
  }
  function clearTemps(g,turnEnd){
    for(let i=g.hand.length-1;i>=0;i--){
      const source=cards[g.hand[i]]?.temporary;
      if(source&&(turnEnd||source!=='free'))drop(g,pull(g,i).id);
    }
  }
  function finish(g,turnEnd=false){
    const b=g.bj;
    if(b.round)collect(g,b.round.table);
    if(b.pending?.kind==='pair')collect(g,b.pending.other);
    clearTemps(g,turnEnd);
    b.round=b.pending=null;b.effects={};b.faces={};b.order=[];
    if(turnEnd){b.turn.forge=0;b.stock=Math.min(1,b.stock)}
    b.seq++;
  }
  // Archived actions and mirror forecasts were recorded with a separate shoe.
  const oldShoe=g=>!!(g.legacySumireShoe||g.legacySumireBuilds||g.zenShadow);
  // Availability checks must never shuffle or consume RNG, even in previews.
  function canDeal(g,count=1){
    if(oldShoe(g))return true;
    for(const pile of [g.draw,g.discard]){
      for(const id of pile)if(isNumber(id)&&--count===0)return true;
    }
    return false;
  }
  // The top is at the right. Preserve skipped non-number cards and the
  // prepared suffix. Dealing a number is not a normal draw into the hand.
  function refill(g){
    if(!oldShoe(g)&&!g.draw.some(isNumber)&&g.discard.some(isNumber)){
      g.draw.unshift(...g.randomOrder(g.discard.splice(0)));
    }
  }
  function drawSlots(g){
    const out=[];
    for(let i=g.draw.length-1;i>=0;i--)if(isNumber(g.draw[i]))out.push(i);
    return out;
  }
  function unpile(g,i){
    const p=i-(g.draw.length-g.prepared.length);
    if(p>=0)g.prepared.splice(p,1);
    return g.draw.splice(i,1)[0];
  }
  function put(g,i,id){
    const p=i-(g.draw.length-g.prepared.length);
    if(p>=0)g.prepared[p]=id;
    g.draw[i]=id;
  }
  function ensureReserve(g,count){
    const b=g.bj;
    if(b.reserve===null)b.reserve=g.randomOrder(reserveIds.slice());
    if(b.reserve.length<count&&b.used.length)b.reserve.unshift(...g.randomOrder(b.used.splice(0)));
  }
  // For a search straddling the two piles, store only the chosen source order.
  // Reserve IDs never enter draw, prepared, discard, gone or the permanent deck.
  function scan(g,n){
    refill(g);
    const b=g.bj,slots=drawSlots(g),out=[];
    if(!oldShoe(g))return slots.slice(0,n).map(slot=>{
      const id=g.draw[slot],{face,num}=faceOf(g,cards[id]);
      return {slot,res:false,id,face,num};
    });
    let own=0,extra=0;
    for(let i=0;i<n;i++){
      // A normal draw proc may refill the player deck after the switch.
      // Only an explicitly arranged own card can interrupt the reserve then.
      const res=own>=slots.length||(b.order[i]??b.round?.reserve??false);
      if(res)ensureReserve(g,extra+1);
      const slot=res?b.reserve.length-1-extra++:slots[own++];
      if(slot<0)break;
      const id=(res?b.reserve:g.draw)[slot],{face,num}=faceOf(g,cards[id]);
      out.push({slot,res,id,face,num});
    }
    return out;
  }
  function drawn(g,id){
    // A regular draw takes a physical card, never a reserve slot. Remove just
    // the corresponding own entry from a mixed, previously arranged sequence.
    const b=g.bj;
    if(isNumber(id)&&b.order.length){
      const i=b.order.indexOf(false);
      if(i>=0)b.order.splice(i,1);
    }
    if(b.pending?.list){
      const p=b.pending;
      p.list=scan(g,p.list.length);
      if(!p.list.length){
        b.pending=null;
        if(p.kind==='ahead'){beginFree(g);settle(g)}
        afterChoice(g,p);
      }
    }
  }
  function deal(g){
    const b=g.bj,[top]=scan(g,1);
    if(!top)return null;
    const {res,slot,id,num,face}=top;
    if(res)b.reserve.pop();else unpile(g,slot);
    b.order.shift();
    if(res&&!b.round.reserve){
      b.round.reserve=true;
      g.events.push([-1,'reserve','blackjack']);
    }
    return {id,num,face,key:res?-(++g.cardSerial):++g.cardSerial};
  }
  function arrange(g,list){
    const b=g.bj,positions=drawSlots(g);
    let own=0,res=0;
    for(const item of list){
      if(item.res)b.reserve[b.reserve.length-1-res++]=item.id;
      else put(g,positions[own++],item.id);
    }
    if(oldShoe(g))b.order.splice(0,list.length,...list.map(x=>x.res));
  }
  function bottom(g,list,index){
    const item=list[index],b=g.bj;
    if(item.res)b.reserve.unshift(b.reserve.splice(item.slot,1)[0]);
    else{
      const slots=drawSlots(g),start=slots.indexOf(item.slot);
      for(let i=start;i+1<slots.length;i++)put(g,slots[i],g.draw[slots[i+1]]);
      put(g,slots.at(-1),item.id);
    }
    b.order.splice(index,1);
  }
  function insertSecond(g,i){
    refill(g);
    const {id}=pull(g,i),slots=drawSlots(g),order=g.bj.order;
    const reserveFirst=!slots.length||order[0]===true;
    const pos=reserveFirst?g.draw.length:slots[0];
    const offset=pos-(g.draw.length-g.prepared.length);
    if(offset>=0)g.prepared.splice(offset,0,id);
    g.draw.splice(pos,0,id);
    if(!oldShoe(g))return;
    if(!order.length)order.push(reserveFirst);
    order.splice(1,0,false);
  }
  const power=(g,k,n=1,plus=n)=>g.activePowers.reduce((v,id)=>{
    const c=cards[id];return v+(c?.bj===k?(c.base?plus:n):0);
  },0);
  // INFINITY keeps an empty enemy slot until the team ends its turn.
  // There is no target for another hand, even though the battle is still live.
  const paused=g=>!!g.enemies[0]?.infinityRevive;
  const tableClosed=g=>!g.hp||g.defeated()||paused(g);
  const targetAlive=(g,i)=>Number.isInteger(i)&&g.enemies[i]?.hp>0;
  function sync(g){
    const b=g.bj,r=b?.round;
    if(!b)return;
    if(!g.hp||g.defeated()){if(r||b.pending)finish(g,true);return}
    if(r&&paused(g)){finish(g);return}
    if(r?.selected!=null&&!canSwap(g,g.handKeys.indexOf(r.selected))){r.selected=null;b.seq++}
    if(b.pending){
      const p=options(g);
      // If the only eligible hand slot was removed or sealed by another
      // effect, a mandatory choice cannot be left blocking the entire party.
      if(p.items&&!p.items.length&&p.kind!=='seven'){
        const old=b.pending;b.pending=null;b.seq++;afterChoice(g,old);
      }
    }
    if(!r)return;
    if(!targetAlive(g,r.target))r.target=g.enemies.findIndex(e=>e.hp>0);
    g.target=r.target;
  }
  function strike(g,n,spill){
    const r=g.bj.round;
    if(!r||tableClosed(g))return;
    sync(g);
    if(areaPayout(g)){
      // Snapshot the living formation. A new summon or a newly revived
      // phase must not take a second hit from this same settlement.
      for(const enemy of g.enemies.filter(e=>e.hp>0)){
        if(tableClosed(g))break;
        if(enemy.hp>0)g.hurt(enemy,n,false,'finisher');
      }
      if(!tableClosed(g))sync(g);
      return;
    }
    // Archived single-target battles only carried over the excess of a 21.
    let overflow=false;
    while(n>0&&!tableClosed(g)){
      const e=g.enemies[r.target],i=g.breakdown.length;
      if(!e?.hp)break;
      // Only overkill actually booked by this blow carries past a shield, phase
      // or damage cap. Do not reapply the player's outgoing multiplier.
      g.hurt(e,n,false,'finisher',false,Infinity,false,overflow);
      const hit=g.breakdown[i];
      if(e.hp||!spill||!hit||tableClosed(g))break;
      n=hit.overkill;overflow=true;
      r.target=g.target=g.enemies.findIndex(x=>x.hp>0);
    }
  }
  // ♦10 pays twice per turn. Neither the number of cards played nor a 21
  // between two payouts refreshes that allowance.
  const cashLimit=2;
  // The stored 12 / 18 also applies to the first stand after a 21. Only
  // the two 19/20 payouts get the additional damage, including on resume.
  const high=sum=>sum===19||sum===20;
  const canCash=(t,sum)=>!!t.cashBonus&&high(sum)&&(t.cashes||0)<cashLimit;
  // A technique unlocks its own suit once. Copies never shorten a permanent unlock.
  function unlock(g,c){
    const scope=c.base?g.bj:g.bj.turn;
    (scope.unlocked??={})[c.suit]=true;
  }
  function suitBonuses(b,table){
    if(!b.unlocked&&!b.turn.unlocked)return null;
    const gifts={};
    for(const mark of suits){
      if(!b.unlocked?.[mark]&&!b.turn.unlocked?.[mark])continue;
      const count=table.filter(a=>a.face[0]===mark).length;
      if(count>=2)gifts[mark]=suitGifts[mark].values[Number(count>=3)];
    }
    return gifts;
  }
  // Only committed settlements can change the hand, shield or energy.
  function paySuits(g,{gifts}){
    if(!gifts)return;
    if(gifts['♥'])g.gainBlock(gifts['♥']);
    if(gifts['♦'])g.energy+=gifts['♦'];
    if(gifts['♣'])g.take(gifts['♣'],'card');
  }
  function score(g,method,table=g.bj.round.table,hitBonus=0,exchanges=g.bj.round.exchanges||0){
    const b=g.bj,r=b.round,t=b.turn,x=b.effects,sum=points(table),pay=payouts(g);
    if(sum>21)return {sum,power:0,method:'bust'};
    const modern=!oldBuild(g),gifts=modern&&sum>=19?suitBonuses(b,table):null;
    const extra=(gifts?.['♠']||0)+(modern&&exchanges?exchanges*power(g,30,8,12):0);
    const detail=modern?{exchanges,...(gifts?{gifts}:{})}:{};
    if(sum<21){
      const base=Math.max(0,sum-10)*pay.stand+extra;
      if(method==='cash'&&canCash(t,sum)){
        const cash=(t.cashes||0)+1;
        return {sum,method,...detail,power:base+t.cashBonus+pay.cashExtra,cash,stock:cash===1&&!t.wins?1:0};
      }
      const cashEnd=t.cashBonus&&!t.cashFinished&&t.cashes===cashLimit&&high(sum)?pay.finish:0;
      return {sum,...detail,power:base+(r.stand||0)+(t.mask||0)+cashEnd,method:'stand',...(cashEnd?{cashEnd}:{})};
    }
    const self=method==='self',sevens=table.filter(a=>a.num===7).length;
    const jackpot=g.bossPower==='JACKPOT'?[7,77,777][streak(t)%3]:0;
    let bonus=(t.forge||0)+jackpot+(x.rideDamage||0)+extra;
    if(t.wins===1)bonus+=power(g,38,21,32);
    if(sevens&&!t.sevens)bonus+=sevens===3?power(g,12,77):power(g,12,14,21);
    if(self){
      bonus+=hitBonus+(x.magic||0);
      if(modern&&!exchanges)bonus+=x.risk||0;
      if(table.length===2&&!t.natural)bonus+=power(g,18,32,48);
    }else if(method==='swap'){
      bonus+=swapBonus(g)+(x.allInSwap||0);
      if(modern)bonus+=power(g,30,24,36)+(x.swapFinish||0);
    }
    const multiplier=nextMultiplier(g);
    return {sum,method,...detail,power:((self?pay.self:pay.swap)+bonus)*multiplier,jackpot,bonus,multiplier};
  }
  function receipt(g,result){
    const b=g.bj,r=b.round;
    b.last={...result,faces:r.table.map(x=>x.face),bet:r.bet,chain:streak(b.turn),target:r.target};
    g.events.push([r.target,result.method,'blackjack',b.last]);
  }
  function beginFree(g){
    const b=g.bj,r=b.round,t=b.turn;
    if(t.wins===1)b.stock+=power(g,39);
    b.stock+=r.stock||0;g.energy+=r.energy||0;
    r.stock=r.energy=0;
    r.stand=t.stand||0;t.stand=0;
    dealPair(g);
  }
  function dealPair(g){
    const r=g.bj.round;
    if(!canDeal(g,2)){finish(g);return}
    if(!oldBuild(g))r.exchanges=0;
    r.table=[deal(g),deal(g)].filter(Boolean);
    r.free=true;r.fresh=true;r.window=!oldShoe(g);
    if(winner(g))g.bj.turn.second=false;
  }
  function award(g,result){
    const b=g.bj,r=b.round,t=b.turn,x=b.effects,self=result.method==='self';
    const first=!t.wins;
    t.wins++;t.forge=0;
    if(r.table.some(a=>a.num===7))t.sevens=true;
    if(self){
      if(oldBuild(g)){
        if(!t.self)t.discount+=power(g,16,1,2);
      }else if(!result.exchanges){
        if(!t.clean){
          t.discount+=power(g,16,1,2);
          const guard=power(g,16,6,9);
          if(guard)g.gainBlock(guard);
        }
        t.clean=(t.clean||0)+1;
      }
      t.self++;
      if(r.table.length===2)t.natural=true;
    }else if(g.awake==='sumire1'&&!t.refunded){
      t.refunded=true;b.stock++;g.events.push([-1,'神業 ＋1','strength']);
    }
    if(winner(g)){
      if(!g.legacySumireRefillReplay&&(x.redraw||x.ahead))b.pairReady=true;
      g.gainBlock(8,false);
    }
    if(streak(t)===2&&!t.pairPaid){
      t.pairPaid=true;
      if(power(g,43))g.gainBlock(power(g,43,9,13));
    }
    // JACKPOT still awards energy once, even when the opening wager is free.
    if(first&&result.jackpot){g.energy+=r.bet;g.give('bjFree')}
    if(first&&t.ride)for(const n of t.ride)g.give('bjX'+n);
    g.energy+=x.tip||0;
    g.stats.blackjacks++;g.stats.bestStreak=Math.max(g.stats.bestStreak,streak(t));
    receipt(g,result);
    paySuits(g,result);
    strike(g,result.power,true);
    // Recycling only the same natural would pay 21 forever.
    const samePair=r.table.length===2&&!canDeal(g);
    collect(g,r.table);
    r.table=[];r.selected=null;r.window=false;r.redraw=!!x.redraw;
    r.stock=x.ride||0;r.energy=x.bonusEnergy||0;
    b.faces={};b.effects={};
    if(tableClosed(g)){finish(g,!paused(g));return}
    if(samePair||!canDeal(g,2)){finish(g);return}
    if(x.ahead){
      b.pending={kind:'ahead',list:scan(g,x.ahead)};
      return;
    }
    beginFree(g);
  }
  function settle(g,method='self',hitBonus=0){
    const b=g.bj;
    // Resolve naturals without recursion or a streak cap. A player decision
    // always interrupts the loop, including a paid deck inspection.
    while(b.round&&!b.pending&&points(b.round.table)===21){
      award(g,score(g,method,b.round.table,hitBonus));
      method='self';hitBonus=0;
    }
  }
  function cash(g){
    const b=g.bj,r=b.round,result=score(g,'cash');
    b.turn.cashes=result.cash;
    b.stock+=result.stock;
    receipt(g,result);
    paySuits(g,result);
    // No win triggers or end-of-wager defenses. A real 21 on
    // the new deal still pays normally, even when the target changed.
    strike(g,result.power,false);
    collect(g,r.table);
    r.table=[];r.window=false;r.selected=null;r.redraw=false;r.stand=0;
    b.faces={};b.effects={};
    if(tableClosed(g)){finish(g,!paused(g));return}
    sync(g);
    dealPair(g);
    settle(g);
  }
  function stop(g){
    const b=g.bj,r=b.round,t=b.turn,x=b.effects,result=score(g,'stand');
    if(result.method==='bust'){
      t.bust=true;g.energy+=x.chute||0;
      if(t.escape){g.gainBlock(t.escape);t.escape=0}
    }else{
      t.stood=true;t.highStand||=high(result.sum);
      t.mask=0;
      if(result.cashEnd)t.cashFinished=true;
    }
    if(!r.repeat&&power(g,50))g.gainBlock(power(g,50,14,20));
    receipt(g,result);
    paySuits(g,result);
    if(result.power>0)strike(g,result.power,false);
    finish(g);
  }
  function start(g,a){
    const b=g.bj,i=g.handKeys.indexOf(a.key),first=pull(g,i);
    const repeat=b.turn.spent;
    g.energy-=wagerCost(g,a.bet);g.target=a.target;
    b.turn.chainStart=b.turn.wins;
    b.turn.spent=true;b.last=null;
    const r=b.round={bet:a.bet,repeat,table:[first],target:a.target,window:false,selected:null,free:false,fresh:false,reserve:false};
    const other=deal(g);
    if(!other){stop(g);return}
    r.table.push(other);r.window=!oldShoe(g);
    g.events.push([a.target,'bet','blackjack',{bet:r.bet,faces:r.table.map(x=>x.face)}]);
    settle(g);
  }
  // Describe the help available without reading the deck or seeding the reserve.
  function hitPlan(g){
    const b=g.bj,r=b.round,x=b.effects;
    if(!support(g)||!r.table.length)return null;
    const marks={};
    for(const {face} of r.table){
      const mark=face[0];
      if(b.unlocked?.[mark]||b.turn.unlocked?.[mark])marks[mark]=(marks[mark]||0)+1;
    }
    const suits=Object.keys(marks),count=Math.max(0,...Object.values(marks));
    const wind=power(g,16)?(g.activePowers.includes('bj16+')?5:4):0;
    const suitDepth=count>=2?7:count?5:b.unlocked||b.turn.unlocked?3:0;
    const depth=Math.max(r.exchanges?0:Math.max(wind,x.search||0),suitDepth);
    const calls=r.exchanges?[]:(x.predictions||[]).filter(p=>p.depth);
    return depth||calls.length?{depth,suits,calls}:null;
  }
  function assistHit(g){
    const plan=hitPlan(g);
    if(!plan)return;
    const {depth,suits,calls}=plan,r=g.bj.round;
    const list=scan(g,Math.max(depth,...calls.map(p=>p.depth)));
    // A declared number is a deliberate choice. Other effects share one
    // search. Prefer a matching 21, then a suited 19/20 or a safe draw.
    const totals=list.map(a=>points(r.table.concat(a)));
    const suited=a=>suits.includes(a.face[0]);
    const find=test=>list.findIndex((a,i)=>i<depth&&test(a,totals[i]));
    let index=list.findIndex((a,i)=>calls.some(p=>i<p.depth&&p.n===a.num));
    if(index<0)index=find((a,n)=>n===21&&suited(a));
    if(index<0)index=find((a,n)=>n===21);
    if(index<0)index=find((a,n)=>high(n)&&suited(a)&&(!high(totals[0])||n>=totals[0]));
    if(index<0&&totals[0]>21)index=find((a,n)=>n<21);
    if(index<=0)return;
    // Bring exactly one physical card to the front. No rejected cards are
    // drawn or discarded, including mixed orders spanning the reserve.
    list.unshift(list.splice(index,1)[0]);
    arrange(g,list);
    return index+1;
  }
  function hit(g,allIn){
    const b=g.bj,r=b.round,x=b.effects;
    let paid=0,extra=0;
    // A new hit replaces the previous exchange window, even after a miss.
    delete x.allInSwap;
    if(allIn){
      b.turn.allIn=true;
      if(oldAwakening(g)){paid=g.energy;g.energy=0;extra=paid*20}
      else{extra=allInBonus.self;x.allInSwap=allInBonus.swap}
    }
    r.window=true;r.fresh=false;
    const assisted=assistHit(g);
    const card=deal(g);
    if(!card){stop(g);return}
    r.table.push(card);
    const legacy=oldBuild(g);
    const predicted=(x.predictions||[]).reduce((s,p)=>s+(p.n===card.num?p.bonus:0),0);
    const bonus=extra+(legacy?(x.risk||0)+predicted:r.exchanges?0:predicted);
    if(legacy)x.risk=0;
    x.predictions=[];
    g.events.push([r.target,allIn?'allIn':'hit','blackjack',{face:card.face,paid,total:points(r.table),...(assisted?{assisted}:{})}]);
    settle(g,'self',bonus);
  }
  function exchange(g){
    const b=g.bj,r=b.round,t=b.turn,i=g.handKeys.indexOf(r.selected),insert=at(g,i),back=r.table.pop();
    if(g.genesisBound(i))g.chainSpent=true;
    g.hand[i]=back.id;g.handKeys[i]=back.key;g.discounts[i]=0;
    r.table.push(insert);r.window=false;r.selected=null;r.fresh=false;
    b.stock--;t.swaps=(t.swaps??0)+1;
    if(!oldBuild(g)){
      r.exchanges=(r.exchanges||0)+1;
      if(t.powder)g.gainBlock(t.powder);
    }
    if(t.swaps===1){
      if(support(g)&&power(g,30))b.stock++;
      if(power(g,56))g.gainBlock(power(g,56,7,10));
      for(let k=power(g,28);k>0;k--)g.give('bjX'+insert.num);
      if(oldBuild(g)&&points(r.table)<21)b.effects.magic=power(g,30,24,36);
    }
    g.events.push([r.target,'exchange','blackjack',{from:back.face,to:insert.face,total:points(r.table),slot:i,returnKey:back.key}]);
    settle(g,'swap');
  }
  function redraw(g,index){
    const r=g.bj.round,old=r.table[index];
    r.table[index]=deal(g)||old;
    if(old!==r.table[index])drop(g,old.id);
    r.redraw=false;r.fresh=false;r.window=false;
    g.events.push([r.target,'redraw','blackjack',{face:r.table[index].face}]);
    settle(g);
  }
  function handOptions(g,kind,skip=-1){
    const options=[];
    for(let i=0;i<g.hand.length;i++){
      if(i===skip||!valid(g,i)||skip>=0&&g.genesisBound(skip)&&g.genesisBound(i))continue;
      const a=at(g,i),id=g.hand[i],key=g.handKeys[i];
      if(kind==='discard'){options.push({key,id});continue}
      if(!a||kind==='shift'&&a.num<2||['insert','keep'].includes(kind)&&cards[id].temporary)continue;
      options.push(a);
    }
    return options;
  }
  function canPlay(g,c,i){
    const b=g.bj;
    if(!b)return c.owner!=='sumire';
    if(b.pending||b.round&&(b.round.selected!=null||points(b.round.table)>21||!c.preHit))return false;
    if(c.owner!=='sumire'||c.bossPower)return true;
    if(c.temporary&&c.temporary!=='free')return false;
    switch(c.bj){
      case 8:case 11:return canDeal(g);
      case 14:return !!handOptions(g,'insert',i).length;
      case 19:return !!handOptions(g,'ace',i).length;
      case 20:return !!handOptions(g,'shift',i).length;
      case 26:return g.discard.some(isNumber);
      case 27:return !!c.base||!!handOptions(g,'discard',i).length;
      case 41:return !b.turn.spent||!classic(g)&&(b.turn.cashes||0)<cashLimit;
    }
    return true;
  }
  function spend(g,c){
    const b=g.bj,r=b.round;
    b.seq++;
    delete b.faces[g.playKey];
    if(c.type==='攻撃')b.turn.discount=0;
    if(r){
      // Setting up a swap after BET still allows replacing the auto-dealt card.
      if(r.table.length!==2)r.window=false;
      r.fresh=false;
    }
  }
  function play(g,c,e,copy){
    const b=g.bj,t=b.turn,x=b.effects,u=Number(!!c.base),n=(a,d)=>u?d:a;
    const value=magnitude(g,c),modern=!oldBuild(g),aid=support(g);
    const hit=d=>g.hurt(e,d),block=d=>g.gainBlock(d),draw=d=>g.take(d,'card');
    const all=d=>{for(const enemy of g.enemies)if(enemy.hp)g.hurt(enemy,d)};
    const add=(key,count=1)=>x[key]=(x[key]||0)+count;
    // A third-city repeat replays the effect without spending the physical
    // card again. Each copy gets its own choice, based on the state left by
    // the preceding one (including any change of order or hand keys).
    const choose=(kind,data={})=>{
      if(!b.pending){b.pending={kind,...data};return}
      const next={kind,...data};
      if(next.list){next.scan=next.list.length;delete next.list}
      (b.pending.queue??=[]).push(next);
    };
    const hand=()=>g.hand.map((id,i)=>at(g,i)).filter(Boolean);
    const inspect=(kind,count,data)=>{
      const list=scan(g,count);
      if(list.length)choose(kind,{list,...data});
    };
    switch(c.bj){
      case 0:hit(value);break;
      case 1:hit(value);break;
      case 2:block(value);break;
      case 3:block(value);break;
      case 4:block(value);break;
      case 5:b.stock++;if(value&&!c.temporary)block(value);break;
      // Spades • call a number and arrange the draw.
      case 6:choose('predict',{min:1,max:10,bonus:modern?n(60,90):n(36,54),...(aid?{depth:n(5,7)}:{})});break;
      case 7:hit(value);if(!g.defeated())inspect('peek',1);break;
      case 8:inspect('order',n(2,3));break;
      case 9:
        add('risk',modern?n(36,54):n(18,27));
        if(aid)x.search=Math.max(x.search||0,n(4,6));
        break;
      case 10:hit(value);if(hand().some(a=>a.num===1))hit(value);break;
      case 11:inspect('bury',1,{count:aid?n(3,5):n(2,3)});break;
      case 13:if(modern)unlock(g,c);all(value);break;
      case 14:choose('insert',{energy:1+u});break;
      case 15:hit(value+6*Number(e.hp*2>=e.max));break;
      case 17:hit(value+(modern?(t.clean||0)*16:t.self?10:0));break;
      // Clubs • exchange, disguise and recover.
      case 19:choose('ace');break;
      case 20:choose('shift',{amount:(aid?2:1)+u});break;
      case 21:b.stock++;if(u)choose('create',{min:1,max:2});else g.give('bjX1');break;
      case 22:b.stock+=aid?2:1;if(modern)t.powder=(t.powder||0)+n(6,9);else block(value);break;
      case 23:if(aid)b.stock++;choose('create',{min:2-u,max:9+u});break;
      case 24:if(modern)unlock(g,c);hit(value+(!modern&&new Set(hand().map(a=>a.num)).size>=3?6:0));break;
      case 25:b.stock++;if(handOptions(g,'seven').length)choose('seven',{count:1+u});break;
      case 26:choose('recover',{stock:u});break;
      case 27:if(u)b.stock++;else choose('discard');break;
      case 29:b.stock+=2;if(modern)add('swapFinish',40);if(aid)g.give('bjX1');break;
      case 31:hit(value+8*(modern?t.swaps:Number(!!t.swaps)));break;
      // Diamonds • parlay a win into the next deal.
      case 32:if(!t.wins){if(u)choose('ride',{min:1,max:2});else (t.ride??=[]).push(2)}break;
      case 33:add('ride');add('bonusEnergy',u);if(value){add('rideDamage',modern?n(16,24):value);block(modern?value:6)}break;
      case 34:x.redraw=true;break;
      case 35:add('tip',1+u);break;
      case 36:x.ahead=Math.max(x.ahead||0,3+u);break;
      case 37:if(modern)unlock(g,c);all(value+(!modern&&t.wins?4:0));break;
      case 40:hit(value+4*Math.min(3,t.wins));break;
      case 41:
        t.cashBonus=Math.max(t.cashBonus||0,cashBase(u));
        if(!t.wins)t.stand=(t.stand||0)+cashBase(u);
        break;
      case 42:draw(t.wins?2+u:1);break;
      case 44:for(let k=0;k<=Math.min(2,t.wins);k++)all(value);break;
      // Hearts • cover a bad hit and make standing pay.
      case 45:block(value);break;
      case 46:block(value);if(handOptions(g,'keep').length)choose('keep');break;
      case 47:block(value);t.escape=(t.escape||0)+8;break;
      case 48:add('chute',1+u);break;
      case 49:block(value);draw(1);break;
      case 51:block(value);if(t.highStand)g.energy++;break;
      case 52:g.debuff(e,'down',1+u);block(value);break;
      case 53:hit(value);block(value);break;
      case 54:if(modern)unlock(g,c);block(value);break;
      case 55:if(t.bust){block((classic(g)?n(18,24):n(28,36)));draw(2)}else block(value);break;
      case 57:if(!copy){g.dexterity+=2;if(!t.stood)t.mask=(t.mask||0)+n(10,20)}break;
      case 58:hit(21);b.stock+=1+u;if(!t.wins)t.forge=77;break;
      // All remaining cards are powers. Run registers active copies after use.
    }
  }
  function options(g){
    const p=g.bj.pending;
    if(!p)return null;
    switch(p.kind){
      case 'shift':case 'ace':case 'seven':case 'insert':case 'keep':case 'discard':
        return {...p,items:handOptions(g,p.kind)};
      case 'recover':
        return {...p,items:g.discard.flatMap((id,index)=>isNumber(id)?[{id,index,face:faceOf(g,cards[id]).face}]:[])};
      default:return p;
    }
  }
  const between=(x,a,b)=>Number.isInteger(x)&&x>=a&&x<=b;
  const unique=(arr,n)=>Array.isArray(arr)&&arr.length<=n&&new Set(arr).size===arr.length;
  function choiceValid(p,a){
    if(a.type!=='choose')return false;
    const v=a.value;
    switch(p.kind){
      case 'predict':case 'create':case 'ride':return between(v,p.min,p.max);
      case 'order':return unique(v,p.list.length)&&v.length===p.list.length&&v.every(i=>between(i,0,v.length-1));
      case 'peek':return v===0;
      case 'bury':case 'ahead':return between(v,-1,p.list.length-1);
      case 'pair':return v===0||v===1;
      case 'recover':return p.items.some(a=>a.index===v);
      case 'seven':return unique(v,p.count)&&v.every(key=>p.items.some(a=>a.key===key));
      case 'shift':{
        const item=p.items.find(a=>a.key===v);
        return !!item&&between(a.num,1,10)&&item.num!==a.num&&Math.abs(item.num-a.num)<=p.amount;
      }
      case 'insert':case 'discard':case 'ace':case 'keep':return p.items.some(a=>a.key===v);
      default:return false;
    }
  }
  function choose(g,a){
    const b=g.bj,p=b.pending,v=a.value;
    b.pending=null;
    switch(p.kind){
      case 'predict':(b.effects.predictions??=[]).push({n:v,bonus:p.bonus,...(p.depth?{depth:p.depth}:{})});break;
      case 'create':g.give('bjX'+v);break;
      case 'ride':(b.turn.ride??=[]).push(v);break;
      case 'order':arrange(g,v.map(i=>p.list[i]));break;
      case 'bury':
        if(v===0){
          bottom(g,p.list,v);
          if(p.count>1)b.pending={...p,count:p.count-1,list:scan(g,1)};
        }
        break;
      case 'ahead':
        if(v!==-1)bottom(g,p.list,v);
        beginFree(g);settle(g);break;
      case 'pair':
        if(v===1){collect(g,b.round.table);b.round.table=p.other}
        else collect(g,p.other);
        settle(g);break;
      case 'insert':insertSecond(g,g.handKeys.indexOf(v));g.energy+=p.energy;break;
      case 'recover':g.give(g.discard.splice(v,1)[0]);b.stock+=p.stock;break;
      case 'discard':drop(g,pull(g,g.handKeys.indexOf(v)).id);b.stock++;break;
      case 'keep':g.retained.push(v);break;
      case 'seven':for(const key of v)b.faces[key]=7;break;
      case 'ace':b.faces[v]=1;break;
      case 'shift':b.faces[v]=a.num;break;
    }
    afterChoice(g,p);
  }
  function afterChoice(g,p){
    const b=g.bj;
    if(!b||b.pending)return; // The same multi-step choice is still running.
    const queue=p.queue||[];
    while(queue.length){
      const next=queue.shift();
      if(next.scan!=null){next.list=scan(g,next.scan);delete next.scan}
      b.pending=next;
      if(next.list&&!next.list.length){b.pending=null;continue}
      const items=options(g).items;
      if(items&&!items.length&&next.kind!=='seven'){b.pending=null;continue}
      if(queue.length)next.queue=queue;
      if(p.draws)next.draws=p.draws;
      return;
    }
    // Retrieval must precede any relic draw which can recycle the discard.
    if(p.kind==='recover')for(const [n,source] of p.draws||[])g.take(n,source);
  }
  function ready(g){
    return !!(g.bj&&g.phase==='battle'&&g.hp>0&&!g.defeated()&&!g.justiceForced()&&!g.citySwap&&
      !g.wheelPending&&!g.zen?.transition);
  }
  // Only replaying a recorded action can open a one-energy round.
  // An already paid round keeps its bet when loaded, including free deals.
  function canBet(g,i,amount=betLevel){
    const b=g.bj;
    return ready(g)&&!paused(g)&&!b.pending&&!b.round&&canDeal(g)&&(!b.turn.spent||!classic(g))&&valid(g,i)&&isNumber(g.hand[i])&&
      !cards[g.hand[i]].temporary&&(amount===betLevel||g.legacySumireReplay===true&&amount===1)&&g.energy>=wagerCost(g,amount);
  }
  function canSwap(g,i){
    const b=g.bj;
    return ready(g)&&!b.pending&&b.stock>0&&!!b.round?.window&&valid(g,i)&&isNumber(g.hand[i]);
  }
  function preview(g,key){
    const r=g.bj.round,i=g.handKeys.indexOf(key);
    if(!canSwap(g,i))return null;
    const card=at(g,i);
    const table=r.table.slice(0,-1).concat(card),count=(r.exchanges||0)+1;
    const result=score(g,'swap',table,0,count);
    if(canCash(g.bj.turn,result.sum))result.cashPower=score(g,'cash',table,0,count).power;
    return {...result,card};
  }
  function validAction(g,a){
    if(!ready(g)||!a||typeof a!=='object'||Array.isArray(a))return false;
    const b=g.bj,r=b.round,t=b.turn;
    if(a.seq!==undefined&&a.seq!==b.seq||a.turn!==undefined&&a.turn!==g.turn)return false;
    if(b.pending)return choiceValid(options(g),a);
    if(a.type==='bet')return Number.isInteger(a.bet)&&canBet(g,g.handKeys.indexOf(a.key),a.bet)&&targetAlive(g,a.target);
    if(!r)return false;
    if(a.type==='select')return canSwap(g,g.handKeys.indexOf(a.key))&&r.selected!==a.key;
    if(r.selected!=null)return a.type==='cancel'||a.type==='confirm'&&a.key===r.selected&&canSwap(g,g.handKeys.indexOf(a.key));
    const sum=points(r.table);
    switch(a.type){
      case 'stand':return sum<21;
      case 'hit':return sum<21&&canDeal(g);
      case 'cash':return canCash(t,sum);
      case 'allIn':return canDeal(g)&&g.awake==='sumire0'&&!t.allIn&&(!oldAwakening(g)||g.energy>=1)&&sum<21;
      case 'burst':return sum>21;
      case 'second':return canDeal(g,2)&&g.awake==='sumire2'&&!t.second&&r.free&&r.fresh&&sum<21;
      case 'redraw':return canDeal(g)&&r.free&&r.fresh&&r.redraw&&sum<21&&(a.index===0||a.index===1);
      default:return false;
    }
  }
  function action(g,a){
    if(!validAction(g,a))return false;
    const b=g.bj,r=b.round;
    b.seq++;
    g.events=[];g.breakdown=[];
    switch(a.type){
      case 'select':r.selected=a.key;return true;
      case 'cancel':r.selected=null;return true;
      case 'bet':start(g,a);break;
      case 'stand':case 'burst':stop(g);break;
      case 'cash':cash(g);break;
      case 'hit':case 'allIn':hit(g,a.type==='allIn');break;
      case 'confirm':exchange(g);break;
      case 'redraw':redraw(g,a.index);break;
      case 'second':
        b.turn.second=true;
        b.pending={kind:'pair',other:[deal(g),deal(g)]};
        if(pairRefill(b)){
          b.turn.pairRefilled=true;
          b.stock++;
          b.pending.refilled=true;
        }
        break;
      case 'choose':choose(g,a);break;
    }
    g.syncAilments();g.check();
    return true;
  }
  function view(g){
    const b=g.bj,r=b?.round;
    if(!b)return null;
    const allowed=type=>validAction(g,{type});
    const result={seq:b.seq,turn:g.turn,stock:b.stock,canDeal:canDeal(g),chain:streak(b.turn),pending:options(g),last:b.last,
      spent:b.turn.spent,repeatable:!!b.turn.spent&&!classic(g),hand:g.hand.map((id,i)=>at(g,i)),actions:[],round:r};
    if(b.turn.cashBonus&&!b.turn.cashFinished){
      const pay=payouts(g);
      result.cash={used:b.turn.cashes||0,limit:cashLimit,bonus:b.turn.cashBonus+pay.cashExtra,finish:pay.finish};
    }
    if(!r)return result;
    result.nextMultiplier=nextMultiplier(g);
    if(!b.pending)result.hitPlan=hitPlan(g);
    result.actions=['hit','stand','cash','burst','allIn','second','cancel'].filter(allowed);
    if(result.actions.includes('second')&&pairRefill(b))result.pairRefill=true;
    if(g.awake==='sumire0'&&!b.turn.allIn&&(!oldAwakening(g)||g.energy>=1))result.allInPower=oldAwakening(g)?g.energy*20:allInBonus.self;
    if(result.actions.includes('cash'))Object.assign(result.cash,score(g,'cash'));
    if(validAction(g,{type:'redraw',index:0}))result.actions.push('redraw');
    result.total=points(r.table);
    result.swap=g.handKeys.filter((k,i)=>canSwap(g,i));
    result.selected=r.selected!=null?preview(g,r.selected):null;
    const stand=score(g,'stand');
    result.stand=stand.power;
    if(stand.gifts)result.gifts=stand.gifts;
    if(stand.cashEnd)result.cashEnd=stand.cashEnd;
    result.jackpot=g.bossPower==='JACKPOT'?[7,77,777][result.chain%3]:0;
    return result;
  }
  return {fresh,oldStarter,oldBuild,suitGifts,updateStarter,begin,finish,canPlay,spend,play,betLevel,betCost,repeatCost,wagerCost,oldWager:classic,payouts,oldAwakening,swapBonus,cashCard,printed,canDeal,canBet,canSwap,view,validAction,action,
    points,at,preview,sync,options,drop,drawn,score,reserveIds,dealPair,settle,suitGuide,areaPayout,chainEnabled,support,suitSearch};
}
if(typeof module!=='undefined')module.exports=createSumire;

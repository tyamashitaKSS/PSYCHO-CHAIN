'use strict';

// The stage identifies the existing sprite and location. The formation and
// role, not the sprite, determine combat behavior. Save only plain data.
function createFormationRules({cards,encounters,seededOrder,ailments,queenKit,ascentAttack,reduced}){
 const unit=(stage,hp,actions,role='',extra={})=>({stage,hp,actions,role,...extra});
 const device=(stage,hp,owner,name,actions=[0])=>unit(stage,hp,actions,'device',{device:name,owner,name:name+'装置'});
 const thug=(hp,actions=[6,8],role='thug')=>unit(0,hp,actions,role,{name:'下っ端'});
 const larva=()=>unit(21,16,[5],'larva',{name:'幼体'});
 const mine=power=>unit(25,power===22?26:24,[power===22?4:0,0,power],'mine');
 const squid=()=>unit(20,48,[8,-8,9],'jelly');
 const egg=()=>unit(18,18,[0],'egg',{name:'卵'});
 const shoal=front=>unit(1,16,front?[7,0]:[0,[4,2]],'wave');
 const sets={};
 function add(id,title,tip,...members){sets[id]={id,title,tip,members}}
 add('1-01','窮地の暴走','残りHP9以下で攻撃＋4。追い詰めたら一気に倒そう。',unit(0,38,[8,12],'rage'));
 add('1-02','装甲突進','敵ターン終了時にプレート分のブロックを得てプレート−1。残り防御ぶん突進が強まる。',unit(2,44,[0,9,7],'plate',{plate:6}));
 add('1-03','忘却','初撃でHPを失うと次のドローが2枚減る。',unit(6,42,[9,[4,2],12],'song'));
 add('1-04','群れの怒り','残り1体は各ヒット＋2。連撃の予告に注意。',unit(1,22,[6,[3,2]],'pair'),unit(1,22,[[3,2],6],'pair'));
 add('1-05','再生','1ターンにHPを12削ると再生5を阻止。休息中に回復すると弱体1。',unit(5,46,[8,12,0],'regen'));
 add('1-06','行動解析','4枚目からカード1枚につき攻撃＋3、最大＋12。防御ターンが狙い目。',unit(7,45,[7,9,-8],'watch'));
 add('1-07','覚醒まで3ターン','大物は4ターン目から20、休息、14を繰り返す。',thug(16),unit(2,54,[20,0,14],'sleeper',{name:'休眠中の大型異形'}));
 add('1-08','加速','加速のたびに連撃が強まる。下っ端は2手目に脱力1。',unit(3,44,[[3,3],[4,3],0],'speed'),thug(16,[5,0,5],'hex'));
 add('1-09','逆行時計','大技のターンに時計のHPを8削ると22が5になる。',unit(8,44,[7,-4,22],'clock'),unit(1,20,[5,[3,2],0]));
 add('1-10','増援要請','先に飛んでくる信号弾を防いで増援を阻止。増援は一度だけ。',unit(7,24,[6,8,0],'scout',{name:'斥候'}),thug(14,[5,0]),thug(14,[0,5]));
 add('1-11','交互防衛','鉄皮は交互に異形を守る。護衛対象がいなくなると攻撃12。',unit(2,32,[0,5],'escort'),unit(1,18,[5]),unit(1,18,[5]));
 add('1-12','波状攻撃','前列と後列が交代で攻撃。片方を倒すと隔ターンで隙ができる。',shoal(true),shoal(true),shoal(false),shoal(false));

 add('2-01','水晶の殻','満潮中はブロック32で潜伏。干潮で殻を開く。',unit(23,102,[16,14,0],'shell'));
 add('2-02','結界','結界1。干潮は受ける攻撃が1.5倍になる。',unit(19,116,[10,16,20],'exposed',{ward:1}));
 add('2-03','護送','作業兵が人魚を守る。増水の歌でHPを失うとドローが2枚減る。',unit(22,48,[0,0,5],'diver'),unit(24,62,[12,14,16],'song'));
 add('2-04','増殖','増水ごとに幼体が1体増える。親を倒せば止まる。',unit(21,76,[9,0,10],'brood'),larva());
 add('2-05','急浮上','増水中にブロック18を割ると満潮の連撃が1回になる。',unit(18,100,[14,0,[8,3]],'hunter',{shell:18}));
 add('2-06','帯電毒','満潮中は直接攻撃1ヒットで山札に負傷1枚。各自1ターン合計3枚まで。',squid(),squid());
 add('2-07','誘爆','自爆前に機雷を倒すと実験体に30ダメージ。干潮は実験体への攻撃が1.5倍。',mine(22),unit(19,108,[10,17,10],'exposed'));
 add('2-08','海妖の歌','増水の歌を防ぐとドロー減少を阻止。潜伏ブロック12を割れば連撃は1回。',unit(24,52,[8,14,6],'song'),unit(18,80,[8,0,[7,3]],'hunter',{shell:12}));
 add('2-09','孵化','増水で卵にブロック6。満潮開始時にHP24の稚魚が孵化。親を倒しても卵は残る。',unit(18,90,[12,16,10],'fish',{name:'深海の親魚'}),egg(),egg());
 add('2-10','侵蝕','増水の捕食でHPを失うたび、冒険終了まで最大HP−3。完全防御で阻止。',unit(22,50,[6,0,9],'guardLeech'),unit(21,54,[8,0,12],'drain'),unit(21,18,[0,24,0],'erode',{name:'侵蝕ヒル'}));
 add('2-11','殻の破砕','機雷を先に壊すと甲殻種に18ダメージ、初回の殻を無効化。満潮中のクラゲは2反射。',unit(23,68,[9,11,0],'shell'),unit(20,42,[7,6,10],'reflect'),mine(20));
 add('2-12','略奪','5ターン目の行動までに盗賊を倒せば全員のカードを守れる。',unit(22,60,[0,8,12,-15,0],'thief',{name:'沈没船の盗賊'}),unit(22,44,[12,0,8,14,12],'accomplice'));

 add('3-01','増幅','攻撃＋6から毎ターンさらに＋2。破壊で増幅を解除し本体の筋力−3。',unit(36,240,[14,16,20],'amp'),device(36,42,0,'増幅'));
 add('3-02','結界と突進','結界2。突進前にブロック20を剥がせば威力32が12になる。',unit(37,260,[-20,32,[9,2]],'charge',{ward:2}));
 add('3-03','精密狙撃','3手目の狙撃＋30。照準装置を破壊すると次の攻撃を中止。',unit(39,225,[14,16,18],'sniper'),device(39,48,0,'照準'));
 add('3-04','分身','分身が毎ターン6×2で追撃。破壊で本体に20ダメージと脱力1。',unit(40,214,[10,[6,2],16]),device(40,38,0,'分身',[[6,2]]));
 add('3-05','拘束弾','拘束弾でHPを失うと次のターン手札1枚を封印。',unit(41,245,[16,[11,2],26],'seal'));
 add('3-06','狙撃援護','衛兵がドローンにブロック15。照準を壊すと次の攻撃中止。ドローン撃破後は衛兵が攻撃。',unit(37,72,[0],'bodyguard'),unit(39,155,[16,18,14],'sniper'),device(39,34,1,'照準'));
 add('3-07','廃棄処理','初手で各自の捨て札に瓦礫10枚。瓦礫は1エナジーで廃棄できる。',unit(43,280,[18,[8,3],30],'debris'));
 add('3-08','結界補充','管理機が天使を24回復。装置は偶数ターンに結界＋1、上限2。管理機を倒すと両方止まる。',unit(38,96,[8,0,10],'medic'),device(38,32,0,'結界'),unit(40,180,[16,[12,2],20]));
 add('3-09','能力解析','カードを使うたび本人の筋力・敏捷−1。ターン終了か装置停止で全員の低下を解除。',unit(36,192,[12,[9,2],22]),device(36,30,0,'解析'),unit(42,48,[6,8,6],'patrol',{name:'小型警備機'}));
 add('3-10','制圧射撃','拘束弾が先に着弾。副砲は3手目に4×6、破壊で砲台に25ダメージ。',unit(42,164,[9,12,0]),device(42,42,0,'副砲',[[4,3],[4,3],[4,6]]),unit(41,96,[10,7,12],'seal'));
 add('3-11','防壁と分身','防壁は衛兵への通常攻撃を半減し防御15。破壊で防御解除と弱体2。分身破壊で天使に20ダメージと脱力1。',unit(37,135,[8,12,10]),device(37,34,0,'防壁'),unit(40,130,[10,8,14]),device(40,32,2,'分身',[[6,2]]));
 add('3-12','連鎖爆発','燃料は3ターン目に攻撃＋35、副砲は4手目に4×6。破壊で各本体に40、25ダメージ。',unit(42,145,[10,8,0,8]),device(42,36,0,'副砲',[[4,3],[4,3],[4,3],[4,6]]),unit(43,148,[8,10,8,0],'fuel'),device(43,40,2,'燃料'));

 function peek({seed,sector,encounterBag}){
   return choose({seed,sector,encounterBag:encounterBag&&{...encounterBag,left:encounterBag.left.slice()}});
 }
 function choose(g){
   const sector=g.sector||1;
   if(g.encounterBag?.sector!==sector)g.encounterBag={sector,count:0,cycle:0,left:[]};
   const bag=g.encounterBag, n=++bag.count;
   if(n===1)return sector+'-01';
   // Never advance the draw, map or reward RNG. At fight 4 discard the rest
   // of the weak bag, including any entries on unvisited map paths.
   if(n===4||!bag.left.length){
     const start=n<4?2:7;
     const order=seededOrder({state:g.seed^Math.imul(sector,0x937ab651)^Math.imul(++bag.cycle,0x85ebca6b)});
     bag.left=order(Array.from({length:n<4?5:6},(_,i)=>sector+'-'+String(start+i).padStart(2,'0')));
   }
   return bag.left.pop();
 }
 function target(g){
   const slots=[];
   for(const [i,id] of g.deck.entries()){
     const c=cards[id];
     if(!['common','uncommon'].includes(c?.rarity))continue;
     const rank=(c.rarity==='uncommon'?0:2)+(c.base?0:1);
     (slots[rank]??=[]).push({i,id});
   }
   const options=slots.find(Boolean);
   return options?seededOrder({state:g.seed^Math.imul(g.encounterBag?.count||1,0x7a532891)})(options)[0]:null;
 }
 function make(g,s,i,spawn=false){
   let max=Math.ceil(s.hp*g.enemyHPFactor);
   if(spawn&&g.coop)max=Math.ceil(max*(10+8*(g.partySize-1))/10);
   const {actions,...fields}=s;
   return {name:encounters[s.stage].name,block:0,bind:0,str:0,frost:0,wound:0,weak:0,down:0,taken:0,largest:0,
     ...fields,hp:max,max,i,aliveAtStart:true};
 }
 function build(g,id){
   const {members}=sets[id];
   g.lineup=id;
   g.attackBonus=0;
   g.enemies=members.map((s,i)=>make(g,s,i));
   for(const e of g.enemies){
     const group=g.enemies.filter(x=>x.stage===e.stage&&x.role===e.role&&!x.device);
     if(group.length>1)e.name+=' '+'ABCD'[group.indexOf(e)];
   }
   if(id==='2-12')g.theft=target(g);
 }
 function ward(g,e,amount){
   if(!e.hp||!e.ward||!(amount>0))return false;
   e.ward--;
   g.events.push([e.i,'結界で無効化・残り'+e.ward,'shield']);
   return true;
 }
 function analysis(g){
   if(!g.lineup)return;
   if(g.enemies.some(d=>d.hp&&d.device==='解析')){
     g.analysisLoss=(g.analysisLoss||0)+1;
     g.strength--;g.dexterity--;
   }
 }
 function release(g){
   if(!g.analysisLoss)return;
   g.strength+=g.analysisLoss;
   g.dexterity+=g.analysisLoss;
   g.analysisLoss=0;
 }
 function preview(g,e){
   const set=sets[g.lineup],team=g.enemies,t=Math.max(1,g.turn);
   const role=e.role;
   const actions=role==='larva'?[5]:role==='fry'?[8]:role==='reinforcement'?[5]:set.members[e.i].actions;
   const turn=role==='debris'?Math.max(0,t-2):role==='sleeper'?Math.max(0,t-4):t-1;
   const index=turn%actions.length;
   const a=actions[index];
   let [value,hits]=Array.isArray(a)?a:[a,1];
   let notice='',heal=0,delay=0,drain=0;
   const move={strength:0};
   const live=i=>team[i]?.hp>0;
   const linked=team.find(x=>x.hp&&x.device&&x.owner===e.i);
   const action=(name,n=0)=>{value=n;move.name=name};
   const tide=g.foe.sector===2?g.tide:0;
   if(!e.hp||e.cancelNext){
     action(e.hp?'行動中止':'撃破');
     move.interrupted=true;
   }else switch(role){
     case 'rage':
       if(e.hp<=9){value+=4;notice='暴走 ＋4'}
       else notice='HP9以下で攻撃＋4';
       break;
     case 'plate':
       if(index===0)action('構え');
       if(index===1)action('突進',9+Math.min(6,e.block));
       notice=index===1?'残り防御を加算':e.plate?'終了時に防御'+e.plate:'';
       break;
     case 'song':
       if(index===(g.lineup==='1-03'?0:1)){delay=2;notice='被弾でドロー−2'}
       break;
     case 'pair':
       if(team.filter(x=>x.hp).length===1){value+=2;notice='各ヒット＋2'}
       break;
     case 'regen':
       if(e.taken<12){
         heal=5;
         notice='再生阻止まで '+(12-e.taken)+(index===2?'・回復成功で弱体1':'');
       }else notice='再生阻止';
       if(index===2)action('休息');
       break;
     case 'watch':
       if(value>0){
         const more=Math.min(12,3*Math.max(0,g.played-3));
         value+=more;notice='4枚目から攻撃＋3（現在＋'+more+'）';
       }
       break;
     case 'sleeper':
       if(t<=3)action('起動まで '+(4-t)+'T');
       else if(t===4)move.name='起動';
       else if(!value)action('休息');
       break;
     case 'hex':if(index===1){action('脱力1');move.inflicts=true}break;
     case 'speed':if(index===2){action('加速');move.strength=1}break;
     case 'clock':
       if(index===2){
         const left=Math.max(0,8-e.taken);
         action('時限崩壊',left?22:5);
         notice=left?'あとHP'+left+'で威力5':'威力低下';
       }
       break;
     case 'scout':
       if(index===0){move.name='信号弾';notice=e.called?'増援済み':'被弾で増援1体'}
       break;
     case 'escort':{
       const dest=[1+index,2-index].find(live);
       if(dest){move.protect=[dest,9];notice=team[dest].name+'に防御9'}
       else value=12;
       break;
     }
     case 'shell':if(tide===2)action(e.block?'潜伏':'殻なし');break;
     case 'exposed':if(tide===0)notice='被ダメージ1.5倍';break;
     case 'diver':
       if(live(1)){move.protect=[1,12];notice='人魚に防御12'}
       else value=12;
       break;
     case 'brood':
       if(tide===1){move.spawn=team.filter(x=>x.hp).length<4;action(move.spawn?'増殖':'満員')}
       break;
     case 'hunter':
       if(tide===1){action('潜伏');move.broken=!e.block;notice=e.block?'防御を割ると連撃阻止':'連撃阻止'}
       if(tide===2&&e.broken)hits=1;
       break;
     case 'jelly':
       if(tide===2)notice='負傷＋1 / ヒット・残り'+(3-(g.jellyHits||0));
       break;
     case 'reflect':if(tide===2)notice='反射2';break;
     case 'mine':
       if(tide===1)action('点火');
       if(tide===2)move.name='自爆';
       notice='先に破壊で誘爆'+(g.lineup==='2-07'?30:18);
       break;
     case 'egg':action('孵化まで '+(2-tide)+'T');break;
     case 'guardLeech':
       if(index===1&&live(1)){move.protect=[1,12];action('腐食ヒルに防御12')}
       break;
     case 'drain':if(index===2){drain=Number.MAX_SAFE_INTEGER;move.name='吸血'}break;
     case 'erode':
       if(index===1){move.name='捕食';move.inflicts=true;notice='HPダメージで最大HP−3（冒険終了まで）'}
       else action(index?'休息':'捕食準備');
       break;
     case 'thief':
       if(t===1)action('品定め');
       if(t>=5)action('略奪・逃走');
       notice=(g.theft?cards[g.theft.id].name:'対象なし')+'・'+(t>=5?'今回逃走':'逃走まで'+(6-t)+'T');
       break;
     case 'accomplice':
       if(!live(0))value=12;
       else if(t===2){move.protect=[0,12];action('盗賊に防御12')}
       break;
     case 'amp':
       if(linked){value+=6+2*turn;notice='増幅＋'+(6+2*turn)}
       break;
     case 'charge':
       if(index===1){action('突進',e.block?32:12);notice=e.block?'防御を割ると12':'威力低下'}
       break;
     case 'sniper':
       if(linked&&index===2)action('狙撃',value+30);
       break;
     case 'seal':if(!index){move.name='拘束弾';move.inflicts=true;notice='被弾で次ターン1枚封印'}break;
     case 'bodyguard':
       if(live(1)){move.protect=[1,15];action('後衛に防御15')}
       else value=16;
       break;
     case 'debris':if(t===1){action('捨て札に瓦礫10枚');move.inflicts=true}break;
     case 'medic':
       if(!live(2))value=16;
       else if(index===1){action('天使を24回復');move.repair=true}
       break;
     case 'fuel':if(linked&&t===3)action('燃料自爆',value+35);break;
     case 'device':
       switch(e.device){
         case '増幅':action('増幅＋'+(6+2*turn));notice='破壊で筋力−3';break;
         case '照準':action('照準 '+(turn%3+1)+'/3');notice='破壊で攻撃中止';break;
         case '防壁':action('半減＋防御15');move.protect=[e.owner,15];notice='破壊で弱体2';break;
         case '分身':notice='破壊で20・脱力1';break;
         case '副砲':notice='破壊で25ダメージ';break;
         case '結界':move.ward=!(t%2)&&live(2);action(move.ward?'天使に結界＋1':'待機');break;
         case '解析':action('解析');notice=g.analysisLoss?'筋力・敏捷 −'+g.analysisLoss:'使用後に筋力・敏捷−1';break;
         case '燃料':action(t>=3?'燃料消費':'自爆まで '+(3-t)+'T');notice='破壊で40ダメージ';break;
       }
       break;
   }
   if(value===0&&!move.name){move.name=notice||'待機';notice=''}
   const guard=Math.max(0,-value);
   const base=value>0?ascentAttack(g,Math.max(0,value+e.str)):0;
   return {index,value,hits,base,guard,defense:guard,attack:e.down?reduced(base):base,move,
     notice,heal,delay,drain,tax:0,strength:move.strength};
 }

 function attacked(g,e,n){
   if(g.tide===2&&n>0){
     if(e.role==='jelly'&&g.jellyHits<3){
       g.jellyHits++;
       ailments.inflict(g,{id:'injury',pile:'draw',count:1});
     }else if(e.role==='reflect'){
       const lost=Math.max(0,2-g.block);
       g.block=Math.max(0,g.block-2);
       g.lose(lost);
       g.events.push([-1,lost?'−'+lost:'ブロック',lost?'hit':'shield']);
     }
   }
 }
 function killed(g,e){
   if(e.processed)return;
   e.processed=true;
   if(e.role==='mine'&&!e.detonating){
     const target=g.enemies[g.lineup==='2-07'?1:0];
     if(!target.hp)return;
     if(target.role==='shell'&&g.turn<=3){
       target.cracked=true;
       if(g.tide===2)target.block=0;
     }
     g.applyDamage(target,target.role==='shell'?18:30,true);
   }
   if(g.lineup==='3-09'&&(e.device==='解析'||e.i===0))
     for(const p of queenKit.party(g))release(p);
 }
 function escape(g,e){
   e.hp=0;
   e.escaped=true;
   for(const p of queenKit.party(g)){
     const target=p.theft;
     p.events.push([e.i,'逃走','down']);
     if(!target||target.lost)continue;
     const {i,id}=target;
     if(p.deck[i]!==id)continue;
     if(p.priority===i)delete p.priority;
     else if(p.priority>i)p.priority--;
     p.deck.splice(i,1);
     target.lost=true;
     p.events.push([-1,cards[id].name+' を奪われた','down']);
   }
 }
 // Record actual damage before on-hit recovery, revival or further attacks.
 function hitPlayer(p,e,damage){
   if(!(damage>0))return;
   if(e.role==='erode'){
     p.max=Math.max(1,p.max-3);
     p.hp=Math.min(p.hp,p.max);
     p.events.push([-1,'最大HP −3','down']);
   }
   if(e.role==='seal'&&p.turn%3===1&&!p.queenBlockStatus())p.sealNext=true;
   if(e.role==='scout'&&p.turn%3===1&&!e.called)e.signal=true;
 }
 function begin(g){
   delete g.formationSeal;
   if(g.sealNext){
     delete g.sealNext;
     const options=g.handKeys.filter((key,i)=>!cards[g.hand[i]].unusable);
     if(options.length){
       g.formationSeal=options[Math.floor(g.randomOrder.random()*options.length)];
       g.events.push([-1,'手札1枚封印','down']);
     }
   }
 }
 function resolve(g,team,e,plan,recovery){
   const {move,index}=plan;
   if(move.protect)e.support=move.protect;
   if(e.role==='hunter'&&g.tide===1)e.shellBroken=move.broken;
   if(move.repair&&g.enemies[2].hp){
     const angel=g.enemies[2],n=Math.min(24,angel.max-angel.hp);
     angel.hp+=n;
     for(const p of team)p.events.push([2,'回復 ＋'+n,'shield']);
   }
   if(move.ward&&g.enemies[2].hp){
     const angel=g.enemies[2];
     angel.ward=Math.min(2,(angel.ward||0)+queenKit.allowBuff(team,1));
   }
   if(move.spawn)e.spawn=true;
   if(e.role==='hex'&&index===1)for(const p of team)ailments.inflict(p,{id:'down',count:1,label:'脱力1'});
   if(e.role==='regen'&&index===2&&recovery>0)for(const p of team)ailments.inflict(p,{id:'frail',count:1,label:'弱体1'});
   if(e.role==='mine'&&g.tide===2)e.hp=0;
   if(e.role==='thief'&&g.turn>=5&&e.hp)escape(g,e);
   if(e.role==='debris'&&g.turn===1)for(const p of team)ailments.inflict(p,{id:'debris',pile:'discard',count:10});
   if(e.device==='燃料'&&g.turn===3)e.hp=0;
 }
 function spawn(g,team,s,slot){
   const enemies=g.enemies;
   if(slot==null)slot=enemies.length<4?enemies.length:enemies.findIndex(x=>x.role==='larva'&&!x.hp);
   if(slot<0)return;
   const child=make(g,s,slot,true);
   if(s.role==='larva'||s.role==='fry')child.name+=' '+slot;
   enemies[slot]=child;
   for(const p of team){
     if(p.duet)p.duet.marks[slot]=0;
     p.sight[slot]=null;
     queenKit.forget(p,slot);
     p.events.push([slot,child.name+' 出現','strength']);
   }
 }
 function endRound(g,team){
   const enemies=g.enemies;
   const next=g.foe.sector===2?(g.tide+1)%3:null;
   for(const e of enemies.slice()){
     if(e.support){
       const [i,n]=e.support;
       if(enemies[i].hp)enemies[i].block+=queenKit.allowGuard(team,e,n,[enemies[i]]);
       delete e.support;
     }
     if(e.signal){
       e.called=true;delete e.signal;
       spawn(g,team,{...thug(14,[5],'reinforcement'),name:'増援'});
     }
     if(!e.hp)continue;
     if(e.spawn){delete e.spawn;spawn(g,team,larva())}
     if(e.plate>0)e.block+=queenKit.allowGuard(team,e,e.plate--);
     if(e.role==='shell'&&next===2&&!e.cracked)e.block=queenKit.allowGuard(team,e,32);
     if(e.role==='egg'){
       if(next===1)e.block=queenKit.allowGuard(team,e,6);
       if(next===2)spawn(g,team,unit(18,24,[8],'fry',{name:'稚魚'}),e.i);
     }
     // A dismissed move still advances the tide and the one-use fuse.
     if(e.device==='燃料'&&g.turn>=3)e.hp=0;
     if(e.role==='hunter'&&next===1){
       delete e.shellBroken;
       e.block=queenKit.allowGuard(team,e,e.shell);
     }
     if(e.role==='hunter'&&next===2)e.broken=!!e.shellBroken;
     if(e.role==='shell'&&next===0)delete e.cracked;
   }
   if(next!=null)for(const p of team)p.tide=next;
 }
 return {sets,peek,choose,build,preview,ward,attacked,killed,analysis,release,hitPlayer,begin,resolve,endRound};
}
if(typeof module!=='undefined')module.exports=createFormationRules;

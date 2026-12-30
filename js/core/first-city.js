'use strict';
// Event state is plain data so a saved choice, opponent or prize never needs rerolling.
const firstCity=(()=>{
const enchantRule='エンチャントはカード1枚につき1個まで。上書きはできません。';
const canEnchant=c=>!!c&&!c.mod&&!c.unusable&&!c.noCopy;
const scenes=[
 ['商店街の会計係','茶トラが硬貨を置き、鮮魚店のシャッターを二度叩いた。買い物を頼みたいらしい。'],
 ['屋上の海賊放送','「本日のゲストは君だ。出演料を受け取るかい？　それとも放送局を奪ってみるかい？」'],
 ['当たりつきの青','停電した通りに光るソーダ。一本目を飲んでHPを14回復した。もう一本、奥で転がる音がする。'],
 ['火花の研ぎ屋','「一振りなら試し研ぎだよ」砥石の火花が、刃の欠けたところへ吸い込まれていく。'],
 ['検問所の春','パトカーを突き破る桜。幹に刻まれた背比べの跡が、見ている間にも一つ上へ伸びた。'],
 ['雨を渡る折り鶴','青信号のたびに折り鶴が横断歩道を渡る。最後の一羽だけ片翼が足りない。'],
 ['残り一回','無人のゲームセンター。誰かの残したプレイ券が一枚。'],
 ['救急車の留守電','「応答できる方は、胸に手を」録音に従うと、心電図がこちらの鼓動を拾った。'],
 ['一夜限りの花火','避難先からの合図だ。屋上の筒には「とっておきのときに使ってくれ」とある。次の強敵・ボス戦で自動発動し消滅する。'],
 ['壁の向こうへ','清掃ロボットの描く青い矢印。触れると、指先だけが壁をすり抜けた。'],
 ['地下闘技場','「どこで降りるかはお前次第だ」最大3連戦。試合間の無料回復なし。どの試合も敗北でラン終了。'],
 ['傾いた交差点','白フードの男が落とした硬貨が、坂を上っていく。「私も君の行く末には興味があってね。何かひとつ、手を貸してあげよう」'],
 ['違法改造屋','「安全装置を外してみないか？」'+enchantRule],
 ['封鎖区域の金庫','「緊急時の持ち出しを許可します」1つ目は無料、2つ目はHP−8、最後は警備機械との戦闘。'],
 ['明日への前借り','「未来信用銀行へようこそ。お客様の未来を担保に融資いたします」契約はラン終了まで有効。']
];
const prizes={
 wallet:['鈴つきの財布','各戦闘で初めてエネルギーを1以上残してターンを終えると10 G獲得。'],
 encore:['アンコール','毎ターン最初に使った攻撃のコピーを手札に加える。コピーはエセリアル。'],
 tab:['当たりのプルタブ','戦闘終了時に最大HPと現在HPが1ずつ増加。'],
 spark:['火花研ぎ','引き直し後の初手すべてを戦闘終了まで強化。'],
 bear:['身代わりぬいぐるみ','戦闘開始時に5ブロック。'],
 red:['紅蓮花火','次の強敵・ボス戦の開始時に敵全体に30ダメージ。使い切り。'],
 blue:['蒼天花火','次の強敵・ボス戦の最初の3ターン、毎ターン12ブロック。使い切り。'],
 yellow:['黄金花火','次の強敵・ボス戦の最初の3ターン、毎ターンエネルギー＋1、追加で1枚引く。使い切り。'],
 hole:['次元の抜け穴','戦闘開始時、初手を最大2枚捨て、同じ枚数を引く。'],
 belt:['無敗のチャンピオンベルト','戦闘開始時に筋力＋5。'],
 coin:['逆さまの硬貨','毎戦闘最初に使うコスト3以上のカードの消費エネルギーを1減らす。'],
 wealth:['富の契約書','入手時300 G。以後、戦闘報酬のゴールド半減。'],
 force:['力の契約書','毎ターンエネルギー＋1。毎戦闘開始時HP−3。残りHPが3以下なら死亡。'],
 wisdom:['知識の契約書','毎ターン追加で1枚引く。入手時最大HP−15。']
};
const name=k=>prizes[k][0],rid=k=>'s1_'+k;
// Indices are saved in variant IDs and match the enchantment sprite sheet.
const enchantments=[null,
 {name:'軽量化',hint:'コストを1下げる。'},
 {name:'過負荷',hint:'攻撃を2回発動する。使用後に廃棄。'},
 {name:'量産化',hint:'付与時にエンチャントのないコピーを2枚デッキに加える。'},
 {name:'返送',hint:'初回使用の次ターン、捨て札から手札へ戻す。'},
 {name:'残光',hint:'初回使用の次ターン、0コストのエセリアル・廃棄のコピーを得る。'},
 {name:'片道切符',hint:'コストが0になる。使用後に廃棄。'},
 {name:'琥珀',hint:'保留するたびに使用までコスト−1。'},
 {name:'連結',hint:'各戦闘1回、対の札を山札か捨て札から手札へ。'},
 {name:'接ぎ木',hint:'手札で接ぎ木したレアに切り替えられる。'},
 {name:'一番星',hint:'ターンの1枚目ならエネルギー＋1、1枚引く。'},
 {name:'三連星',hint:'ターンの3枚目なら2回発動。'},
 {name:'宵の明星',hint:'ターン最後の札なら終了時12ブロック、次ターンにエネルギー＋1。'}
];
let book,items,foes;
function install(cards,relics,encounters,enemyScale){
 book=cards;items=relics;foes=encounters;
 Object.entries(prizes).forEach(([k,[name,desc]],i)=>{
   const id=rid(k);
   relics[id]={id,name,desc,source:'封鎖市街地',art:i,rarity:'rare'};
 });
 function pair(key,name,type,cost,desc,opts={}){
   for(const up of [0,1]){
     const id=key+(up?'+':'');
     cards[id]={id,name:name+(up?'＋':''),type,rarity:'rare',cost:cost[up],desc:desc[up]||desc[0],
       owner:'shared',art:0,artIndex:0,target:type==='攻撃',targetMode:type==='攻撃'?'single':'self',tune:{cost:cost[up]},city:key,
       ...(up?{base:key}:{upgrade:key+'+'}),...opts};
   }
 }
 pair('s1cut','試し斬り','攻撃',[1,1],['12ダメージ。','15ダメージ。']);
 pair('s1bloom','季節外れの桜','スキル',[1,1],['12ブロック。使用後、ラン中＋1。','15ブロック。使用後、ラン中＋1。'],{exile:true});
 pair('s1wing','千羽刃','攻撃',[1,1],['3ダメージ×4。','3ダメージ×5。']);
 pair('s1fold','折り返し','スキル',[0,0],['捨て札1枚を手札に戻す。','捨て札1枚を手札に戻し、このターンコスト−1。'],{pick:'fold',exile:true});
 pair('s1wish','千羽の祈り','パワー',[2,1],['カードを3枚使うたびに3ブロック。ターンをまたいで数える。']);
 pair('s1shift','重力偏向','スキル',[1,0],['手札1枚のコストをこのターン0にする。'],{pick:'shift',exile:true});
 cards.s1burn={...cards.burn,id:'s1burn',type:'呪い',name:'火傷',ailment:false,unusable:true,desc:'使用不可。ターン終了時に手札にあると3ダメージ。削除可能。',tune:{}};
 // Scripted rewards must not enter enumerations of normal cards, shops or the editor.
 for(const id of Object.keys(cards))if(cards[id].city||id==='s1burn')Object.defineProperty(cards,id,{enumerable:false});
 // Named encounters stay out of the normal numbered encounter pool.
 const speakerHP=Math.ceil(8*enemyScale);
 encounters.radio={name:'電波ジャックの怪人',summonHP:speakerHP,place:scenes[1][0],hp:105,moves:[[12],[6,2],[0,1,{name:'機材増設',strength:0}],[10,1,{name:'全力放送'}]],trait:'ハウリング',rule:'全力放送は生存スピーカー1台につき＋10ダメージ。',tip:'HP'+speakerHP+'のスピーカーを先に壊そう。'};
 encounters.boxer={name:'不倒の王者',place:scenes[10][0],hp:120,moves:[[5,2,{name:'ジャブ'}],[0,1,{name:'王者の構え',strength:0}],[24,1,{name:'必殺ストレート'}]],trait:'王者の構え',rule:'構え中に15ダメージで大技を阻止。成功ごとに必要量＋5、上限30。',tip:'構えのターンに集中攻撃しよう。'};
 encounters.safe={name:'金庫防衛機構',place:scenes[13][0],hp:90,moves:[[10],[6,2],[-15],[20]],trait:'資産凍結',rule:'攻撃でHPが減ると1行動につき10 Gを失う。',tip:'勝利してもゴールドは戻らない。'};
 for(const key of ['radio','boxer','safe'])Object.assign(encounters[key],{kind:'elite',city:true});
}
// Variant IDs travel with the card through all piles and saves. Never mutate a shared definition.
function variant(id,changes){
 const [base,m=0,g=0,t=0,mark]=id.split('~');
 const {mod,growth,temp,imprint}={mod:+m,growth:+g,temp:+t,imprint:mark,...changes};
 // Only a permanent copy drops its enchantment. A second application cannot
 // replace the original effect or reassign an existing link/graft.
 if(+m&&mod&&(mod!==+m||imprint?.toString()!==mark))return id;
 const parts=[base,mod,growth,temp];
 if(mod&&imprint)parts.push(imprint);
 return mod||growth||temp?parts.join('~'):base;
}
function resolve(cards,id){
 const c=decorate(cards[id.split('~',1)[0]],id);
 if(c)Object.defineProperty(cards,id,{value:c,configurable:true});
 return c;
}
// A selected face shares the card's modifiers, but is never cached on the base ID.
function decorate(src,id){
 const [raw,m,g,t,imprint]=id.split('~');
 if(!src||src.mod||!/^[^~]+~(?:[0-9]|1[0-2])~[0-9]+~[0-4](?:~[0-9]+)?$/.test(id))return;
 const mod=+m,growth=+g,temp=+t,c={...src,id,mod,growth,temp,raw,origin:src.origin||src.base||raw};
 if(imprint)c.imprint=imprint;
 if(src.pair)c.pair=variant(src.pair,{mod,growth,temp,imprint});
 if(src.upgrade)c.upgrade=variant(src.upgrade,{mod,growth,temp,imprint});
 if(mod){
   c.enchantment=enchantments[mod];
   c.name+='【'+c.enchantment.name+'】';
 }
 if(mod===1){c.cost=Math.max(0,c.cost-1);c.tune={...src.tune,cost:c.cost}}
 // Marked skills retain the exhaust cost even though the extra hit is attack-only.
 if(mod===2){c.exile=true;c.desc+=c.flip&&c.type!=='攻撃'?' 廃棄。':' 2回発動。'}
 if(mod===6){c.cost=0;c.tune={...c.tune,cost:0};c.exile=true}
 if(mod===7)c.keep=true;
 if(mod>=4&&mod!==6)c.desc+=' '+c.enchantment.hint;
 if(temp>=2)c.exile=true;
 if(temp===4){c.cost=0;c.tune={...c.tune,cost:0}}
 if(temp){c.ethereal=true;c.desc+=' エセリアル。'}
 if(growth)c.desc=c.desc.replace(/^\d+/,n=>String(+n+growth));
 return c;
}
function permanent(id){return variant(id,{mod:0,temp:0})}
function modOK(id,m){
 const c=book[id];
 return canEnchant(c)&&(m===1?c.cost>0:m===2?c.type==='攻撃'&&!c.exile:true);
}
function remove(g,i){
 if(g.priority===i)delete g.priority;else if(g.priority>i)g.priority--;
 return g.deck.splice(i,1)[0];
}
function start(g,n){
 if(!n){
   const left=Array.from({length:15},(_,i)=>i+1).filter(i=>i!==12&&!g.citySeen?.includes(i));
   if(!left.length)return g.finishRoom('市街地の探索を終えた');
   n=left[Math.floor(g.cityRoll()*left.length)];
   (g.citySeen??=[]).push(n);
 }
 g.city={n};g.phase='event';
 if(n===3)g.hp=Math.min(g.max,g.hp+14);
 if(n===7)g.city.prizes=g.pickCards(['uncommon','rare']);
 if(n===14){
   const id=g.pickCards(['rare'])[0],mods=[1,2].filter(m=>modOK(id,m));
   const candidates=g.hero.tiers.rare.filter(k=>modOK(k,1)||modOK(k,2));
   const raw=mods.length?id:g.randomOrder(candidates)[0]||'s1cut';
   const mod=g.randomOrder([1,2].filter(m=>modOK(raw,m)))[0];
   g.city.loot=[{gold:80},{card:variant(raw,{mod})},{relic:g.availableRelics().find(k=>!items[k].pharmacy)||'kit'}];
   g.city.opened=[];
 }
 menu(g);
}
const cardText=id=>book[id].name+'（'+book[id].cost+'）'+book[id].desc+(book[id].exile?' 廃棄':'');
function lootText(o){return o.gold?o.gold+' G':o.card?cardText(o.card):items[o.relic].name+'　'+items[o.relic].desc}
function menu(g){
 const s=g.city,n=s.n;
 [s.title,s.story]=scenes[n-1];g.choices=[];
 const add=(label,desc,op,data,locked=false)=>g.choices.push({label,desc,op,data,locked});
 const get=(label,k,price='',locked=false)=>add(label,price+name(k)+'　'+prizes[k][1],'get',k,locked);
 const pick=(label,desc,key)=>add(label,desc,'pick',key,!g.deck.some((id,i)=>canPick(g,key,i)));
 const leave=()=>add('立ち去る','何もせずに進む','leave');
 switch(n){
 case 1:
   add('おつりをもらう','40 G獲得','gold',40);
   get('猫缶を開ける','wallet','20 G消費　',g.gold<20);
   add('店番を手伝う','次の店で最初に買うカードか異常物品が半額','coupon');break;
 case 2:
   add('出演料を受け取る','65 G獲得','gold',65);
   add('放送局を乗っ取る','怪人 HP'+Math.ceil(foes.radio.hp*g.enemyHPFactor)+' と戦闘。勝利でアンコール　'+prizes.encore[1],'fight','radio');break;
 case 3:
   add('空き缶を換金する','10 G獲得','gold',10);
   add('もう一本買う','30 G消費　最大HP・現在HP＋5','soda',0,g.gold<30);
   add('当たりくじを引く','10% 当たりのプルタブ（戦闘後に最大・現在HP＋1）／40% 最大・現在HP＋5／30% ハズレ／20% HP−6','lottery');break;
 case 4:
   add('試し研ぎ','無料　'+cardText(g.offerCard('s1cut')),'card','s1cut');
   pick('本研ぎ','45 Gで1枚強化し次の初手へ','forge');
   get('火花を瓶に集める','spark','呪い《火傷》1枚追加（手札に残ると3ダメージ）　');break;
 case 5:
   add('背を測る','最大HP・現在HP＋4','grow');
   add('根をたどる','最大HP−4　'+cardText(g.offerCard('s1bloom')),'card','s1bloom',g.max<=4);break;
 case 6:
   add('手のひらに乗せる','共通アンコモン3枚から1枚選択','offer');
   pick('翼を折る',Object.entries(folds).map(([type,id])=>type+' → '+book[g.offerCard(id)].name).join('／'),'fold');break;
 case 7:
   s.story+='　手前から '+s.prizes.map(k=>book[k].name).join(' ／ ')+' ／ '+name('bear')+'（開始時5ブロック）';
   add('プレイする','横と奥行きを順に止める。初回無料。','crane');
   add('プレイ券を換金','35 G獲得','gold',35);break;
 case 8:
   add('診断を受ける','HPを18回復','heal');
   for(const h of [5,10,15])add('献血する　HP−'+h,12*h+' G獲得','blood',h,g.hp<=h);
   add('救護所の場所を伝える','30 G獲得','gold',30);break;
 case 9:for(const k of ['red','blue','yellow'])get(name(k),k);break;
 case 10:
   pick('カードを捨てる','1枚を永久に削除','erase');
   pick('カードを預ける','ボス戦で強化して初手に返却','store');
   get('壁を通り抜ける','hole');break;
 case 11:{
   const wins=s.wins||0,stage=[0,9,'boxer'][wins];
   const foe=foes[stage];
   s.story+='　'+(wins+1)+'戦目：'+foe.name+'　'+foe.rule;
   add('第'+(wins+1)+'試合に挑む',['50 G','計100 G＋レア','計150 G＋レア＋ベルト（毎戦闘筋力＋5）'][wins],'fight',stage);
   add(wins?'賞金を受け取る':'立ち去る',['参加しない','50 G','100 G＋レア'][wins],'cash');break;
 }
 case 12:
   add('道を教えてほしい','7地点目のみ全ルートを選択可能（全員）','route');
   add('力を分けてほしい',cardText(g.offerCard('s1shift')),'card','s1shift');
   get('あなたは何者だ？','coin');break;
 case 13:
   pick('軽量化','最大HP−5　コストを1下げる','light');
   pick('過負荷','攻撃を2回発動。廃棄を付与','double');
   pick('量産化','60 G　未付与のコピーを2枚追加','mass');leave();break;
 case 14:{
   const count=s.opened.length;
   if(count===2)s.story+='　金庫防衛機構 HP'+Math.ceil(foes.safe.hp*g.enemyHPFactor)+'。'+foes.safe.rule+' '+foes.safe.tip;
   s.loot.forEach((o,i)=>{if(!s.opened.includes(i))add('第'+(i+1)+'金庫　'+['無料','HP−8','戦闘'][count],lootText(o),'open',i,count===1&&(g.hp<=8||s.blocked))});
   add('撤退する','獲得した報酬を持ち帰る','leave');break;
 }
 case 15:
   get('富を前借り','wealth');get('力を前借り','force');get('知識を前借り','wisdom','',g.max<=15);leave();
 }
}
const mods={light:1,double:2,mass:3};
const folds={'攻撃':'s1wing','スキル':'s1fold','パワー':'s1wish'};
function canPick(g,key,i){
 const id=g.deck[i],c=book[id];
 if(!c)return false;
 if(key==='forge')return !!c.upgrade&&g.gold>=45;
 if(key==='store')return !!c.upgrade&&g.deck.length>5;
 if(key==='erase'||key==='fold')return id!=='ascentCurse'&&g.deck.length>5&&(key==='erase'||!!folds[c.type]);
 return modOK(id,mods[key])&&(key!=='light'||g.max>5)&&(key!=='mass'||g.gold>=60);
}
function preview(g,key,id){
 if(key==='erase')return id;
 if(key==='fold')return g.offerCard(folds[book[id].type]);
 if(mods[key])return variant(id,{mod:mods[key]});
 return book[id].upgrade;
}
function modify(g,key,i){
 const id=g.deck[i],c=book[id];
 switch(key){
 case 'erase':remove(g,i);return;
 case 'fold':g.deck[i]=g.offerCard(folds[c.type]);return;
 case 'store':g.cityStored=remove(g,i);return;
 case 'forge':g.gold-=45;g.cityFirst=g.deck[i]=c.upgrade;return;
 case 'light':g.max-=5;g.hp=Math.min(g.hp,g.max);break;
 case 'mass':g.gold-=60;g.deck.push(id,id);break;
 }
 g.deck[i]=variant(id,{mod:mods[key]});
}
function grant(g,o){
 if(o.gold)g.gold+=o.gold;
 if(o.card)g.deck.push(o.card);
 if(o.relic)g.acquire(o.relic);
}
function done(g,note){
 delete g.city;g.choices=[];g.finishRoom(note);return true;
}
function cash(g){
 const wins=g.city.wins||0;
 const gold=wins*50;
 g.gold+=gold;
 const card=wins>=2?g.pickCards(['rare'])[0]:null;
 if(card)g.deck.push(card);
 if(wins===3)g.relics.push(rid('belt'));
 return done(g,wins?gold+' G獲得'+(card?' ／ '+book[card].name:'')+(wins===3?' ／ '+name('belt'):''):'参加を見送った');
}
function won(g){
 const s=g.city;
 g.clearPowers();g.phase='event';delete s.fighting;
 if(s.n===2){g.relics.push(rid('encore'));return done(g,'アンコールを獲得')}
 if(s.n===14){const o=s.loot[s.last];grant(g,o);return done(g,'金庫解錠　'+lootText(o))}
 s.wins=(s.wins||0)+1;
 if(s.wins===3)return cash(g);
 menu(g);return true;
}
function respond(g,i){
 const s=g.city;
 if(!s||g.phase!=='event'||!Number.isInteger(i)||s.vote!=null)return false;
 const c=g.choices[i];
 if(!c||!g.allowed(c))return false;
 const d=c.data;
 if(s.n===12)g.cityAnswer=c.op;
 let note=c.label;
 switch(c.op){
 case 'back':menu(g);return true;
 case 'leave':break;
 case 'cash':return cash(g);
 case 'gold':g.gold+=d;note=c.desc;break;
 case 'heal':g.hp=Math.min(g.max,g.hp+18);break;
 case 'blood':g.hp-=d;g.gold+=12*d;note=c.desc;break;
 case 'coupon':g.cityCoupon=true;break;
 case 'grow':g.max+=4;g.hp+=4;break;
 case 'soda':g.gold-=30;g.max+=5;g.hp+=5;break;
 case 'lottery':{
   const r=g.randomOrder.random();
   if(r<.1){g.relics.push(rid('tab'));note='大当たり！ '+name('tab')}
   else if(r<.5){g.max+=5;g.hp+=5;note='当たり！ 最大HP・現在HP＋5'}
   else if(r<.8)note='ハズレ';
   else{g.hp-=6;note='賞味期限切れ　HP−6'}
   break;
 }
 case 'offer':
   s.offers??=g.pickCards(Array(3).fill('sharedUncommon'));
   g.choices=s.offers.map(k=>({op:'card',data:k,label:book[k].name,desc:cardText(k)}));return true;
 case 'card':
   if(d==='s1bloom'){g.max-=4;g.hp=Math.min(g.max,g.hp)}
   g.deck.push(g.offerCard(d));note=book[d].name+'を獲得';break;
 case 'get':
   if(d==='wallet')g.gold-=20;
   if(d==='spark')g.deck.push('s1burn');
   if(d==='wealth')g.gold+=300;
   if(d==='wisdom'){g.max-=15;g.hp=Math.min(g.hp,g.max)}
   g.relics.push(rid(d));note=name(d)+'を獲得';break;
 case 'pick':
   g.choices=g.deck.flatMap((id,j)=>{
     if(!canPick(g,d,j))return [];
     const next=preview(g,d,id);
     return [{op:'apply',data:[d,j],label:book[id].name,preview:next,desc:'→ '+(d==='erase'?'削除　'+book[id].desc:cardText(next))}];
   });
   g.choices.push({op:'back',label:'戻る',desc:'選び直す'});s.story=c.label+'　'+c.desc+'。対象を選んで確定。'+(mods[d]?enchantRule:'');return true;
 case 'apply':
   if(!canPick(g,...d))return false;
   modify(g,...d);note+='　'+c.desc;break;
 case 'route':g.cityFree=true;note='「道を選ぶのは君だよ」7地点目は全ルート開放';break;
 case 'open':
   if(s.opened.length===2){s.last=d;s.fighting=true;g.start('safe');return true}
   if(s.opened.length)g.hp-=8;
   s.opened.push(d);grant(g,s.loot[d]);menu(g);s.story+='　獲得：'+lootText(s.loot[d]);return true;
 case 'fight':s.fighting=true;g.start(d);return true;
 case 'crane':
   if(s.attempt)g.gold-=30;
   s.attempt=(s.attempt||0)+1;s.playing=true;
   g.choices=[...s.prizes.map(k=>({op:'card',data:k})),{op:'get',data:'bear'},{op:'miss'}];return true;
 case 'miss':
   if(s.attempt===2)return done(g,'空振り！');
   s.playing=false;s.story='空振り！　景品はそのまま。あと1回だけ挑戦できる。';
   g.choices=[{op:'crane',label:'もう一度',desc:'30 G',locked:g.gold<30},{op:'leave',label:'終了',desc:'換金不可'}];return true;
 default:return false;
 }
 return done(g,note);
}
function opening(g){
 if(g.turn!==1||g.phase!=='battle'||!g.hp||g.defeated())return;
 if(g.owns(rid('hole'))&&g.hand.length){g.choices=[];g.citySwap=[];return}
 sharpen(g);
}
function sharpen(g){
 if(g.owns(rid('spark')))g.hand=g.hand.map(k=>book[k].upgrade||k);
}
function swap(g,i){
 const a=g.citySwap;
 if(!a||!Number.isInteger(i)||i<0||i>g.hand.length)return false;
 if(i<g.hand.length){
   if(a.includes(i))a.splice(a.indexOf(i),1);
   else if(a.length<2)a.push(i);else return false;
 }else{
   delete g.citySwap;
   g.applyChoice({kind:'exchange',source:'hand'},a,Infinity);
   sharpen(g);g.syncAilments();
 }
 return true;
}
function turn(g,opening){
 if(opening){
   g.cityWallet=g.cityCoin=false;g.cityWishes=[];g.cityFire=null;
   if(g.owns(rid('belt')))g.strength+=5;
   if(g.owns(rid('bear')))g.gainBlock(5);
   if(g.elite||g.foe.kind==='boss'){
     const fire=['red','blue','yellow'].find(k=>g.owns(rid(k)));
     if(fire){
       g.cityFire=fire;g.relics.splice(g.relics.indexOf(rid(fire)),1);
       if(fire==='red')for(const e of g.enemies)g.hurt(e,30,false,'effect');
     }
   }
 }
 const active=g.turn<=3;
 if(active&&g.cityFire==='blue')g.gainBlock(12);
 const yellow=Number(active&&g.cityFire==='yellow');
 g.energy+=yellow+Number(g.owns(rid('force')));
 return yellow+Number(g.owns(rid('wisdom')));
}
function used(g,c,id){
 if(c.type==='攻撃'&&g.owns(rid('encore'))&&g.cityEncore!==g.turn){
   g.cityEncore=g.turn;g.give(variant(id,{temp:1}));
 }
 if(c.city==='s1bloom'&&!c.temp){
   const j=g.deck.findIndex(k=>book[k].city==='s1bloom'&&(book[k].mod||0)===(c.mod||0)&&(book[k].growth||0)===(c.growth||0));
   if(j>=0)g.deck[j]=variant(g.deck[j],{growth:(c.growth||0)+1});
 }
 for(let j=0;j<(g.cityWishes?.length||0);j++)if(++g.cityWishes[j]%3===0)g.gainBlock(3);
 if(c.city==='s1wish')(g.cityWishes??=[]).push(0);
}
function action(g,c,e){
 const up=!!c.base;
 if(c.city==='s1cut')g.hurt(e,up?15:12);
 if(c.city==='s1wing')for(let j=0;j<(up?5:4)&&e.hp;j++)g.hurt(e,3);
 if(c.city==='s1bloom')g.gainBlock((up?15:12)+(c.growth||0));
}
function round(g,plan){
 const e=g.enemies[0];
 if(g.stage==='boxer'){
   if(plan.index===1){
     e.stunned=e.taken>=(e.limit||15);
     if(e.stunned)e.limit=Math.min(30,(e.limit||15)+5);
   }else if(plan.index===2)e.stunned=false;
 }
 if(g.stage==='radio'){
   if(plan.index===2&&e.hp){
     const max=foes.radio.summonHP;
     for(let i=1;i<=2;i++)g.enemies[i]={i,name:'スピーカー '+i,device:'スピーカー',hp:max,max,block:0,bind:0,str:0,frost:0,wound:0,weak:0,down:0};
   }else if(plan.index===3)for(const x of g.enemies.slice(1))x.hp=0;
 }
}
return {scenes,install,enchantRule,canEnchant,variant,resolve,decorate,permanent,start,respond,menu,won,opening,swap,turn,used,action,round,folds};
})();
if(typeof module!=='undefined')module.exports=firstCity;

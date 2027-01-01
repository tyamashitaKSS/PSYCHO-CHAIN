'use strict';
// 共通の命令と担当する首は別の情報。命令欄が記録するのは攻・追・強だけ。
function createKoga(heroes,cards){
 const tiers={basic:[],common:[],uncommon:[],rare:[]};
 const hero={name:'鬼灯 紅牙（アナザー）',selectionName:'鬼灯 紅牙',kana:heroes.blood.kana,
   skill:'群れの王',max:85,color:'#ff786f',labels:['発令数','特殊コンボ'],
   hint:'マックスに命令。毎ターン最初のコンボで6ブロック。攻で連鎖、追で連撃に追撃、強強強で「強撃解放」。毎ターン血液7を消費。HP半分以下で暴走し維持費10。',
   initial:'kgB01 kgB01 kgB02 kgB03 kgB03 kgB04 kgB05 kgB06 kgB06 kgB07'.split(' '),
   opening:[],tiers,rares:tiers.rare};
 Object.defineProperty(heroes,'koga',{value:hero});

 const commands='攻追強', heads='左中右', force={攻:4,追:2,強:6};
 const chargeLimit=6,chargePower=8,galeLimit=2,releaseLimit=3,royalLimit=1;
 const memoryReward=g=>level(g,'R08')===2&&!g.koga.turn.memoryPaid;
 const releasesLeft=g=>Math.max(0,releaseLimit-g.koga.turn.manual.length);
 const pursuitHits=(g,e,spend=0)=>3+(e.wound>=6?2:0)+Math.min(2,Math.floor(spend/2));
 const isMulti=c=>c?.owner==='koga'&&['B03','C06','C19','U07','R07'].includes(c.code);
 // Rows retain the existing art, history and badge IDs. Values are totals per target.
 const matrix=[[9,6,5],[8,4,6],[6,4,5]];
 const comboCount=id=>3-Math.floor(id/3);
 const patterns=matrix.map((_,row)=>comboCount(row*3)+'コンボ');
 const comboCaption=id=>['ATTACK','FOLLOW-UP','SMASH'][id%3]+' '+comboCount(id)+' COMBO!!';
 const comboGuard=6;
 function comboPower(id,mult=1,chain=0,legacy=false){
   const base=id===0?9+6*Math.min(4,chain):matrix[Math.floor(id/3)][id%3];
   // Round rage first, then the whole technique, before splitting into hits.
   const total=Math.floor(mult*base);
   return legacy?total:Math.floor(total*3.5);
 }
 const followPower=(kind,mult=1)=>Math.floor((kind==='area'?2:kind==='strong'?6:3)*mult);
 // Saving five charges unlocks full power. Three Jaws overrides both tiers.
 const smashRate=(k,n=k.charge)=>k.smashRate>chargePower?k.smashRate:n>=5?chargePower:5;
 const smashPower=g=>Math.floor((g.koga.charge||0)*smashRate(g.koga)*scale(g));
 const smashCard='kgG4';
 function grantSmash(g){
   g.koga.smashReady=true;
   if(g.legacyKogaReleaseReplay||g.hand.includes(smashCard))return false;
   g.give(smashCard);
   return true;
 }
 function releaseSmash(g,e){
   const k=g.koga;
   if(!k.smashReady||!k.charge||!e?.hp)return;
   const damage=smashPower(g);
   g.events.push([e.i,'release','koga',k.charge,2,damage]);
   k.charge=0;k.smashReady=false;k.smashRate=chargePower;
   g.hurt(e,damage);
 }
 const charge=(k,n)=>{k.charge=Math.min(chargeLimit,(k.charge||0)+n)};
 const title=s=>s==='選'?'選択':s+'撃';
 const effectText=(h,n)=>h==='左'?'追加'+n+'ダメージ':h==='中'?'番犬':'傷'+n+'を付与';
 function guardBonus(c,g,includeGrant=false){
   if(!g?.koga||!c.steps?.some(s=>s[1]==='中'))return 0;
   // Only the block preview includes a power that has yet to be played.
   const rank=level(g,'U17')||(includeGrant&&c.grantsGuard?1:0);
   return rank?1+rank+(g.koga.smashReady?2:0):0;
 }
 function activateGuard(g,up=false){
   const powers=g.activePowers;
   if(powers.includes('kgU17+'))return;
   const i=powers.indexOf('kgU17');
   if(i<0)powers.push(up?'kgU17+':'kgU17');
   else if(up)powers[i]='kgU17+';
 }
 const guardActivation='「番犬の勘」を発動。';
 const guardText=bonus=>bonus?'番犬の勘＋'+bonus+'込み':'番犬';
 const orderText=steps=>steps.map(([s])=>title(s)).join('→');
 const comboName=n=>patterns[Math.floor(n/3)]+'・'+title(commands[n%3]);
 const comboId=seq=>(new Set(seq).size-1)*3+commands.indexOf(seq[2]);
 // 番犬（中）は命令の担当を示す。ブロックは札本体で一度だけ得る。
 // 通常値と強化値。強化で別の効果が変わる場合は通常値のみ指定。
 const cardBlocks={
   B02:[9,12],B03:[3,5],B06:[9,12],
   C03:[6,9],C16:[6,9],C07:[5,8],C11:[6,9],C17:[9,12],
   U01:[4,7],U02:[3,6],U03:[3,6],U06:[12,16],
   G2:[2],R09:[8],R10:[5],S2:[12]
 };
 function cardBlock(c,g){
   // 本文にブロックがない番犬の札にも「番犬の勘」は1回だけ乗る。
   return (c.kogaBlock||0)+guardBonus(c,g,true)+(c.code==='C07'&&g?.koga?.followReady?3:0)+(c.code==='U03'&&g?.koga?.smashReady?5:0);
 }
 // カード本体の数値は未強化（強化後）。長い文章には強化後の全文を別に指定する。
 const rows=[
   ['B01','噛みつけ',1,'攻撃','攻左','2（5）ダメージ。'],
   ['B02','かばえ',1,'スキル','攻中',''],
   ['B03','足を狙え',1,'攻撃','追右','1（2）ダメージを2回。'],
   ['B04','血の合図',1,'スキル','追','血液＋7（10）。'],
   ['B05','食い破れ',1,'攻撃','強右','','傷2を付与。'],
   ['B06','守り抜け',1,'スキル','強中',''],
   ['B07','血の備え',1,'スキル','','血液＋8（12）。保留。'],

   ['C01','飛びかかれ',1,'攻撃','攻左','3（6）ダメージ。今ターン攻締め済みなら0コスト（同名で毎ターン1回）。'],
   ['C02','牙を刻め',1,'攻撃','攻右','傷2（5）。今ターン攻締め済みならさらに傷4。'],
   ['C03','かかってこい',1,'スキル','攻中','血液＋3。'],
   ['C04','血分け',1,'スキル','攻','血液＋5（8）。この札で攻締めなら1枚引く。'],
   ['C05','追い立てろ',1,'攻撃','追左','命令後に追撃待機中なら山札の上から最初の連撃札を引く。','命令後に追撃待機中なら山札から連撃札を引く。引けなければ通常の1枚を引く。'],
   ['C06','二の牙',1,'攻撃','追右','3（5）ダメージを2回。'],
   ['C07','身を寄せろ',1,'スキル','追中','追撃待機中ならさらに3ブロック。'],
   ['C08','指笛',0,'スキル','選','自傷2。4（6）ブロック。好きな命令を1つ出す。'],
   ['C09','喉笛を狙え',1,'攻撃','強左','蓄積3以上なら4（7）ダメージ。'],
   ['C10','爪を立てろ',1,'攻撃','強右','敵全体に3（5）ダメージ。'],
   ['C11','待て',1,'スキル','強中','手札1枚までを次の自ターンまで保留。'],
   ['C12','血の匂い',1,'スキル','強','相手に傷があれば血液＋7（10）、追加で蓄積＋1。なければ傷4（6）。'],
   ['C13','ひと休み',1,'スキル','','血液＋8。命令が2つあれば1枚引く。','血液＋8。1枚引く。'],
   ['C14','挟み撃ち',2,'攻撃','攻左 強右','4（7）ダメージ。'],
   ['C15','食らいつけ',2,'攻撃','強右 攻左','6（9）ダメージ。弱体1。'],
   ['C16','迎え撃て',2,'攻撃','攻中 追左','2つ目の命令でコンボが成立すると血液＋3。'],
   ['C17','駆け戻れ',2,'スキル','追左 攻中',''],
   ['C18','足止めしろ',2,'スキル','追右 強中','脱力2（3）。2つ目の命令でコンボが成立すると血液＋3。'],
   ['C19','匂いを追え',2,'攻撃','強中 追右','3（4）ダメージを3回。'],

   ['U01','突撃の合図',1,'スキル','攻左 攻中',''],
   ['U02','追走の合図',1,'スキル','追中 追右','命令後に追撃待機中なら手札の連撃札1枚まで保留。'],
   ['U03','必殺の合図',1,'スキル','強 強中','使用前に「強撃解放」が手札にあればさらに5ブロック。'],
   ['U04','鎧を砕け',2,'攻撃','攻左 強左','相手のブロックを無効化。5ダメージ。','相手のブロックを全て破壊し、8ダメージ。'],
   ['U05','退路を断て',2,'攻撃','追右 攻右','敵全体に10（13）ダメージ。'],
   ['U06','主のもとへ',2,'スキル','強中 追中','血液＋5。'],
   ['U07','急所を突け',1,'攻撃','追','3（4）ダメージを2回。相手の傷が6以上なら4回。'],
   ['U08','群れを裂け',1,'攻撃','攻右','敵全体にそれぞれの傷の数だけダメージ。','敵全体にそれぞれの傷＋3ダメージ。'],
   ['U09','狙いを定めろ',1,'スキル','強右','弱体1（2）を付与。'],
   ['U10','赤い手綱',1,'スキル','強','血液＋5（8）。蓄積3以上なら1（2）枚引く。'],
   ['U11','血を惜しむな',0,'スキル','','自傷3。2（3）枚引く。'],
   ['U12','深呼吸',1,'スキル','','血液＋8。暴走中なら6ブロック。','血液＋8。6ブロック。'],
   ['U13','合図を待て',1,'スキル','攻中','0コストの命令札3種から1枚選んで手札に加える。生成札は保留・廃棄。'],
   ['U14','犬笛',0,'スキル','','手札の命令札1枚を保留。次の自ターンのみコスト−1。','手札の命令札1枚を保留。次の自ターンのみコスト−1。1枚引く。'],
   ['U15','もう一声',1,'スキル','','6（10）ブロック。次に1枠だけ残るコンボで末尾2命令を保持。攻撃締めと三頭一心の保持を優先。重複可。'],
   ['U16','息を合わせろ',1,'スキル','追中','命令後に追撃待機中なら2（3）枚引く。'],
   ['U17','番犬の勘',1,'パワー','','戦闘終了まで、番犬の札1枚につきブロック＋2（3）。「強撃解放」を保留中はさらに＋2。重複せず強化版を優先。'],
   ['U18','血の足跡',1,'パワー','','待機した追撃のたびに血液＋2（3）。毎ターン3回まで。'],
   ['U19','狩りの呼吸',1,'パワー','','毎ターン最初の攻締めで1枚引く。','1枚引く。毎ターン最初の攻締めで1枚引く。'],

   ['G1','攻撃命令',0,'スキル','攻左','保留。'],
   ['G2','追撃命令',0,'スキル','追中','保留。'],
   ['G3','強撃命令',0,'スキル','強右','保留。'],
   ['R01','三頭一心',2,'パワー','強中','毎ターン初回と3種混合で2枠保持。毎ターン最初の3種混合で他の全体技2種を再現。','毎ターン初回と3種混合で2枠保持。毎ターン最初の3種混合で他の8技を再現。'],
   ['R02','群れの脈動',1,'パワー','追右','1（2）枚引く。毎ターン初コンボで血液＋3。維持費を全額払うと全体に傷3。暴走中は両方5。'],
   ['R03','群れの王',2,'パワー','攻左','毎ターン2回目の攻締めでエネルギー＋1、1枚引く。直後の1命令に三つの首が参加。'],
   ['R04','血の包囲網',2,'パワー','追右','傷4。以後、待機した追撃のたびに全体に傷1。'],
   ['R05','三つの顎',1,'攻撃','強右 強左','次の「強撃解放」は蓄積1につき10（12）ダメージ。重複時は高い方。'],
   ['R06','最後の遠吠え',2,'攻撃','攻左 攻左','全体8ダメージ。使用前に成立済みの技を各1回再現。','保留。使用前に9種成立済みなら即勝利。未達なら全体8ダメージ、成立済みの技を各1回再現。'],
   ['R07','獲物を逃すな',2,'攻撃','追左 追右','3ダメージを3回。傷6以上ならさらに2回。','3ダメージを3回。傷6以上ならさらに2回。血液2ごとに＋1回（任意、最大＋2回）。'],
   ['R08','王の号令',2,'パワー','選 選 選','同じ命令を3回。締め別に最新の技を記憶。毎ターン1回、記憶1つを消費して再現。','同じ命令を3回。締め別に最新の技を記憶。毎ターン1回、記憶1つを消費して再現し、エネルギー＋1、1枚引く。'],
   ['R09','牙の城壁',2,'スキル','強中 攻中','命令後、蓄積1につきさらに2（3）ブロック。「強撃解放」を保留すると余りを持ち越す。'],
   ['R10','狩りの宴',2,'スキル','追右 強中','血液＋4。今ターン血液4で山札から命令札を直接使用。計2枚まで、同じ札は1回。','血液＋4。今ターン血液4で山札・捨て札から命令札を直接使用。計2枚まで、同じ札は1回。'],
   ['R11','血盟の誓い',1,'パワー','','自傷4。暴走、1枚引く。血液5で全首に命令（毎ターン3回まで）。次ターンに末尾1（2）件を再発令。'],
   ['R12','黒い疾風',1,'攻撃','攻左','命令後、今ターン攻締め済みなら手札の攻を含む有料札を次の2枚までコスト−1。','命令後、今ターン攻締め済みなら手札の攻を含む有料札を次の2枚まで0コスト。'],

   ['S1','噛み砕け',0,'スキル','攻左','敵全体のブロックを全て破壊。12＋破壊した合計のダメージ。'],
   ['S2','誰も通すな',0,'スキル','追中','次の自ターンまで、攻撃を防ぐたび防いだ値の2倍を敵に返す。'],
   ['S3','血を啜れ',0,'スキル','強右','敵全体に傷6。付けた敵1体につき血液＋3。'],
   ['Forge','王牙の一閃',1,'攻撃','攻左','8（12）ダメージ。血液＋5。'],
   ['G4','強撃解放',0,'攻撃','','保留。蓄積を全て消費し、敵1体に蓄積×5ダメージ。蓄積5以上なら×8。廃棄。'],
   ['U20','番犬の連携',1,'パワー','','毎ターン最初に番犬でブロックを得た時、1枚引く。']
 ];
 for(const [index,[code,name,cost,type,order,baseText,upText]] of rows.entries()){
   // Keep U17's saved ID and the existing illustration indices.
   const rarity=code==='U17'?'common':({B:'basic',C:'common',U:'uncommon',R:'rare',F:'basic'})[code[0]]||'generated';
   const grantsGuard=type==='パワー'&&(rarity==='rare'||code==='U20');
   const steps=order?order.split(' '):[],special=code[0]==='S',generated=rarity==='generated';
   const base=code==='Forge'?'amane_kgB01':'kg'+code;
   if(!generated&&code!=='Forge')tiers[rarity].push(base);
   const art=special?index+1:code==='Forge'?67:index;
   const target=steps.some(s=>s[1]==='左'||s[1]==='右')||['C12','U07','G4'].includes(code);
   for(const up of generated?[false]:[false,true]){
     const id=base+(up?'+':''),energy=up&&code==='U20'?0:up&&['R03','R04'].includes(code)?1:cost;
     const text=up&&upText!=null?upText:baseText;
     const [normal=0,plus=normal]=cardBlocks[code]||[],kogaBlock=up?plus:normal;
     const body=(kogaBlock?kogaBlock+'ブロック。':'')+(grantsGuard?guardActivation:'')+text.replace(/(\d+)（(\d+)）/g,(_,a,b)=>up?b:a);
     const commandsText=steps.map(([s,h])=>title(s)+(h?'（'+effectText(h,force[s])+'）':'')).join(' → ');
     const desc=body+(order?'【'+commandsText+'】':'')+(special?'締めると同列の3技。エセリアル。':'');
     const exile=generated||['U11','U14','R12'].includes(code)||!up&&['C08','U13'].includes(code);
     const keep=code==='B07'||code[0]==='G'||up&&code==='R06';
     cards[id]={id,name:name+(up?'＋':''),code,owner:'koga',type,cost:energy,art,rarity,target,steps,body,desc,special,
       targetMode:target?'single':'self',tune:{cost:energy},exile,ethereal:special,keep,kogaBlock,grantsGuard,
       ...(generated?{}:up?{base}:{upgrade:base+'+'})};
   }
 }
 hero.pool=[...tiers.common,...tiers.uncommon,...tiers.rare];
 for(const k of ['CERBERUS','CERBERUS+'])cards[k].art=60;

 function newTurn(){
   return {issued:0,pursuits:0,combos:0,chain:0,pairDraw:false,guardDrew:false,assists:0,pounced:false,feasts:0,trinity:false,techniques:[],usedHeads:'',pack:'',rallied:false,
     free:0,feast:0,gale:0,galeRemaining:0,royalCount:0,memoryPaid:false,reflect:0,manual:[],discount:[],kept:[]};
 }
 function start(g){
   const half=g.hp*2<=g.max;
   g.koga={orders:'',charge:0,smashReady:false,smashRate:chargePower,followReady:false,rage:half||g.awake==='koga2',half,seen:[],memory:[],extraKeep:0,
     wall:false,history:[],turn:newTurn()};
   g.blood=fee(g);
 }
 function fee(g){return g.koga?.rage?10:7}
 function scale(g){return g.awake==='koga2'?(g.koga?.half?3:2):g.koga?.rage?1.5:1}
 function rage(g){
   const k=g.koga;
   if(!k||!g.hp)return;
   const old=scale(g);
   if(g.hp*2<=g.max)k.half=true;
   k.rage=true;
   if(old!==scale(g))g.events.push([-1,'rage','koga',scale(g)]);
 }
 function enemy(g,e){
   if(e?.hp>0)return e;
   let best=null;
   for(const x of g.enemies)if(x.hp>0&&(!best||x.wound>best.wound))best=x;
   return best;
 }
 const live=g=>g.enemies.filter(e=>e.hp>0);
 const ready=g=>g.hp>0&&g.hasActiveEnemies();
 // A disabled INFINITY has no targets for commands, but upkeep is still due.
 const ongoing=g=>g.hp>0&&!g.defeated();
 const ordered=c=>!!c?.steps?.length;
 const cmd=s=>typeof s==='string'&&s.length===1&&commands.includes(s);
 // パワーは登録直前の自分の命令にも有効。複数枚の数値効果は各枚を集計する。
 function count(g,code,normal=1,plus=normal){
   const value=c=>c?.owner==='koga'&&c.code===code?(c.base?plus:normal):0;
   let sum=value(g.kogaActivating);
   for(const id of g.activePowers)sum+=value(cards[id]);
   return sum;
 }
 const level=(g,code)=>count(g,code,0,1)?2:count(g,code)?1:0;
 function woundAll(g,n,except){
   if(n>0)for(const e of live(g))if(e!==except)g.addWound(e,n);
 }
 function wound(g,e,n){
   if(e?.hp&&n)g.addWound(e,n);
 }
 function migrate(g){
   const k=g.koga;
   if(g.activePowers){
     // Older runs may have stacked copies, or a power without its passive.
     const rank=level(g,'U17');
     if(count(g,'U17')>1){
       g.activePowers=g.activePowers.filter(id=>id!=='kgU17'&&id!=='kgU17+');
       activateGuard(g,rank===2);
     }else if(!rank&&g.activePowers.some(id=>cards[id]?.grantsGuard))activateGuard(g);
   }
   k.charge??=0;k.smashReady??=false;k.smashRate??=chargePower;
   // Older saves stored the pending release as a button.
   if(g.phase==='battle'&&k.smashReady&&k.charge)grantSmash(g);
   if(k.followReady===true)k.followReady='single';
   k.turn={...newTurn(),...k.turn};
   k.history??=[];
 }
 const refill=(g,n)=>g.gainBlood(n*(g.awake==='koga1'?2:1));
 function head(g,h,s,target){
   const t=g.koga.turn,n=h==='中'?0:force[s]*scale(g);
   const times=h!=='中'&&g.awake==='koga2'&&!t.usedHeads.includes(h)?3:1;
   if(!t.usedHeads.includes(h))t.usedHeads+=h;
   g.events.push([h==='中'?-1:enemy(g,target)?.i??-1,'head','koga',h,s,n,times]);
   for(let i=0;i<times&&ready(g);i++){
     const e=enemy(g,target);
     if(h==='左')g.hurt(e,n);
     if(h==='右')wound(g,e,n);
   }
 }
 // Only a card's printed multi-hit attack can spend the waiting follow-up.
 function multi(g,target,base,times){
   const k=g.koga,kind=k.followReady;
   k.followReady=false;
   for(let i=0;i<times&&ready(g);i++){
     const e=enemy(g,target);
     g.hurt(e,base);
     if(!kind||!ready(g))continue;
     const targets=kind==='area'?live(g):[enemy(g,e)];
     g.events.push([targets[0].i,'follow','koga',kind]);
     for(const x of targets)if(ready(g))g.hurt(x,followPower(kind,scale(g)));
     if(++k.turn.assists<=3&&g.hp)g.gainBlood(count(g,'U18',2,3));
     if(ready(g))woundAll(g,count(g,'R04'));
   }
 }
 // A replay does damage only. Spread the exact total across the original hit count.
 function technique(g,id,target,options={}){
   if(!ready(g))return;
   const t=g.koga.turn,e=enemy(g,target),hits=comboCount(id),chain=options.chain||0;
   const total=comboPower(id,scale(g),chain,g.legacyKogaComboReplay);
   if(!options.echo)t.techniques.push({id,target:e.i,chain});
   g.events.push([e.i,'combo','koga',id,options.source||'',hits,total,chain,options.effect]);
   const targets=id>=6?live(g):[e];
   for(const x of targets){
     for(let i=0;i<hits&&ready(g);i++){
       const victim=id>=6?x:enemy(g,x);
       if(victim?.hp)g.hurt(victim,Math.floor(total/hits)+Number(i<total%hits));
     }
   }
   return targets.length;
 }
 // Both combat and the guide advance the same three-slot queue. The guide
 // assumes the current turn and effects, with no new powers or extra keeps.
 function afterCombo(orders,extraKeep,trinity,first){
   const keep=orders.endsWith('攻')||trinity&&(first||comboId(orders)>=6);
   return {orders:orders.slice(keep||extraKeep?-2:-1),extraKeep:!keep&&extraKeep?extraKeep-1:extraKeep};
 }
 function comboPath(g,goal){
   if(!Number.isInteger(goal)||goal<0||goal>=9)return '';
   const k=g.koga,trinity=level(g,'R01');
   const queue=[{orders:k.orders,extraKeep:k.extraKeep,first:!k.turn.combos,path:''}],seen=new Set();
   for(const {orders,extraKeep,first,path} of queue){
     const key=orders+'/'+extraKeep+'/'+first;
     if(seen.has(key))continue;
     seen.add(key);
     for(const s of commands){
       const next=orders+s;
       if(next.length<3)queue.push({orders:next,extraKeep,first,path:path+s});
       else if(comboId(next)===goal)return path+s;
       else queue.push({...afterCombo(next,extraKeep,trinity,first),first:false,path:path+s});
     }
   }
   return '';
 }
 function form(g,target,options){
   const k=g.koga,t=k.turn,id=comboId(k.orders),first=t.combos===0;
   const allDifferent=id>=6,trinity=level(g,'R01'),royal=level(g,'R08');
   const effect={orders:k.orders,finished:false};
   Object.assign(k,afterCombo(k.orders,k.extraKeep,trinity,first));
   t.combos++;g.stats.combos++;
   if(first&&!g.legacyKogaComboReplay)g.gainBlock(comboGuard,false);
   const newKind=!k.seen.includes(id);
   if(newKind){
     k.seen.push(id);
     if(k.seen.length===9)g.events.push([target?.i??-1,'fullCombo','koga',id]);
   }
   if(royal){
     k.memory=k.memory.filter(n=>n%3!==id%3);
     k.memory.push(id);
   }
   if(first&&count(g,'R02'))g.gainBlood((k.rage?5:3)*count(g,'R02'));
   if(newKind&&g.awake==='koga0'){
     g.energy+=2;g.take(2,'card');g.events.push([-1,'王の采配　＋2 E','strength']);
   }
   const col=id%3,chain=col===0?t.chain++:0;
   const hits=technique(g,id,target,{chain,effect});
   if(!ready(g)){effect.finished=true;return}
   const before=k.charge,blocked=g.block;
   if(col===0){
     if(id===3&&!t.pairDraw){t.pairDraw=true;effect.draw=true;g.take(1,'card')}
     if(t.chain===1)g.take(count(g,'U19'),'card');
     if(t.chain===2&&level(g,'R03')){
       t.rallied=true;g.energy++;g.take(1,'card');
       g.events.push([-1,'群れの王　＋1 E','strength']);
     }
   }else if(col===1)k.followReady=id===1?'strong':id===7?'area':'single';
   else if(id===2)effect.generated=grantSmash(g);
   else if(id===5){g.gainBlock(5);charge(k,1)}
   else charge(k,hits);
   Object.assign(effect,{charge:k.charge-before,block:g.block-blocked,kind:k.followReady});
   if(options.special){
     for(let n=id%3;n<9;n+=3)if(n!==id)technique(g,n,target,{source:'CERBERUS'});
   }
   if(trinity&&allDifferent&&!t.trinity){
     t.trinity=true;
     for(let n=trinity===2?0:6;n<9;n++)if(n!==id)technique(g,n,target,{source:'三頭一心'});
   }
 }
 function issue(g,s,h,target,options={}){
   if(!ready(g))return false;
   const k=g.koga,t=k.turn;
   const who=t.rallied?heads:h||'';
   t.rallied=false;
   k.orders+=s;t.issued++;g.stats.commands++;
   if(s==='強')charge(k,1);
   if(s==='追')t.pursuits++;
   g.events.push([enemy(g,target).i,'order','koga',s,who,k.orders]);
   for(const a of who)if(ready(g))head(g,a,s,target);
   if(k.orders.length!==3)return false;
   form(g,target,options);
   return true;
 }

 function choice(c){
   if(c?.owner!=='koga')return '';
   switch(c.code){
     case 'C08':case 'R08':return 'command';
     case 'U13':return 'generate';
     case 'C11':case 'U02':case 'U14':return 'keep';
     case 'R07':if(c.base)return 'spend';
   }
   return '';
 }
 function keepSlots(g,c,i){
   return g.hand.map((_,j)=>j).filter(j=>j!==i&&(c.code==='U02'?isMulti(cards[g.hand[j]]):c.code!=='U14'||ordered(cards[g.hand[j]])));
 }
 function valid(g,c,i,m,blood=g.blood){
   const kind=choice(c);
   if(!kind)return m==null;
   if(m!=null&&(typeof m!=='object'||Array.isArray(m)))return false;
   if(kind==='spend')return m==null||Number.isInteger(m.spend)&&[0,2,4].includes(m.spend)&&m.spend<=blood;
   if(kind==='keep'){
     const slots=keepSlots(g,c,i);
     if(m?.keep==null||m.keep===-1)return c.code!=='U14'||!slots.length;
     return slots.includes(m.keep);
   }
   return cmd(m?.command);
 }
 function defaults(g,c,i){
   switch(choice(c)){
     case 'command':case 'generate':return {command:'攻'};
     case 'keep':return {keep:c.code!=='U14'?-1:keepSlots(g,c,i)[0]??-1};
     case 'spend':return {spend:0};
   }
 }
 // Calculate discounts after other free effects. Only a card that actually
 // used a discount can consume it, even if the play is repeated.
 function discount(g,c,price){
   if(!price||g.kogaFeast||!ordered(c))return null;
   const t=g.koga.turn;
   if(c.code==='C01'&&t.chain&&!t.pounced)return {price:0,pounce:true};
   if(t.gale&&c.steps.some(s=>s[0]==='攻'))return {price:t.gale===2?0:price-1,gale:true};
   return null;
 }
 function prepare(g,c,i,material){
   const m=material||{};
   const benefit=discount(g,c,g.rawCost(i,false,material,undefined,true));
   return {command:m.command,keep:g.handKeys[m.keep],spend:m.spend||0,
     ...benefit,seen:g.koga.seen.slice()};
 }
 function findMulti(g){
   const i=g.draw.findLastIndex(id=>isMulti(cards[id]));
   if(i<0||g.hand.length>=g.handLimit)return false;
   const p=i-(g.draw.length-g.prepared.length);
   if(p>=0)g.prepared.push(...g.prepared.splice(p,1));
   g.draw.push(...g.draw.splice(i,1));
   g.take(1,'card');
   return true;
 }
 function winHowl(g){
   for(const x of g.enemies){x.hp=0;x.block=0}
   g.events.push([-1,'victory','koga']);
   if(g.koga)g.koga.howl=true;
 }
 function resolve(g,c,selected,play,copy){
   if(!ongoing(g))return;
   const k=g.koga,t=k.turn,up=!!c.base,code=c.code;
   const target=c.target?selected:null,e=enemy(g,target);
   const block=n=>g.gainBlock(n),draw=n=>g.take(n,'card'),blood=n=>refill(g,n);
   const hit=(n,x=e)=>{if(x?.hp&&n>0)g.hurt(x,n)};
   const all=n=>{for(const x of live(g))if(ready(g))hit(n,x)};
   const options={special:c.special};
   if(!copy&&play.pounce)t.pounced=true;
   // 無料の生成札、狩りの宴の直接使用、同じ札の再発動では残り枚数を減らさない。
   if(!copy&&play.gale){
     t.galeRemaining=(t.galeRemaining??galeLimit)-1;
     if(t.galeRemaining<=0)t.gale=0;
   }
   if(code==='R06'&&up&&play.seen.length===9){
     if(g.enemies[0].deepGuard!=null){
       g.enemies[0].pendingHowl=true;
       g.events.push([0,'満潮で特殊勝利','down']);
     }else if(!g.deferLabVictory?.())winHowl(g);
     return;
   }
   if(c.grantsGuard&&!copy){
     activateGuard(g);
     g.pulse('kgU17');
   }
   const amount=cardBlock(c,g);
   const guardDraw=!t.guardDrew&&guardBonus(c,g)?count(g,'U20'):0;
   if(amount){
     const before=g.block;
     block(amount);
     if(guardDraw&&g.block>before){
       t.guardDrew=true;
       g.pulse('kgU20');
       draw(guardDraw);
     }
   }
   switch(code){
     case 'G4':return releaseSmash(g,e);
     case 'B01':hit(up?5:2);break;
     case 'B03':multi(g,e,up?2:1,2);break;
     case 'B04':blood(up?10:7);break;
     case 'C14':hit(up?7:4);break;
     case 'C04':blood(up?8:5);break;
     case 'B05':if(up)wound(g,e,2);break;
     case 'B07':blood(up?12:8);break;
     case 'Forge':hit(up?12:8);blood(5);break;
     case 'C01':hit(up?6:3);break;
     case 'C02':wound(g,e,(up?5:2)+(t.chain?4:0));break;
     case 'C03':blood(3);break;
     case 'C06':multi(g,e,up?5:3,2);break;
     case 'C08':g.lose(2,true);if(g.hp)block(up?6:4);break;
     case 'C09':if(k.charge>=3)hit(up?7:4);break;
     case 'C10':all(up?5:3);break;
     case 'C11':case 'U14':
       if(play.keep!=null){
         g.retained.push(play.keep);
         if(code==='U14')t.discount.push(play.keep);
       }
       if(up&&code==='U14')draw(1);
       break;
     case 'C12':if(e.wound){blood(up?10:7);charge(k,1)}else wound(g,e,up?6:4);break;
     case 'C13':blood(8);if(up||k.orders.length===2)draw(1);break;
     case 'C15':hit(up?9:6);if(e.hp)g.debuff(e,'weak',1);break;
     case 'C18':g.debuff(e,'down',up?3:2);break;
     case 'C19':multi(g,e,up?4:3,3);break;
     case 'U04':e.block=0;hit(up?8:5);break;
     case 'U05':all(up?13:10);break;
     case 'U06':blood(5);break;
     case 'U07':multi(g,e,up?4:3,e.wound>=6?4:2);break;
     case 'U08':for(const x of live(g))hit(x.wound+(up?3:0),x);break;
     case 'U09':g.debuff(e,'weak',up?2:1);break;
     case 'U10':blood(up?8:5);if(k.charge>=3)draw(up?2:1);break;
     case 'U11':g.lose(3,true);if(g.hp)draw(up?3:2);break;
     case 'U12':blood(8);if(up||k.rage)block(6);break;
     case 'U13':g.give('kgG'+(1+commands.indexOf(play.command)));break;
     case 'U15':block(up?10:6);k.extraKeep++;break;
     case 'U19':if(up)draw(1);break;
     case 'R02':draw(up?2:1);break;
     case 'R04':wound(g,e,4);break;
     case 'R05':k.smashRate=Math.max(k.smashRate,up?12:10);break;
     case 'R06':
       all(8);
       for(const id of play.seen)technique(g,id,target,{source:'最後の遠吠え'});
       break;
     case 'R07':
       if(!copy&&play.spend)g.spendBlood(play.spend);
       if(!ready(g))return;
       multi(g,e,3,pursuitHits(g,enemy(g,e),play.spend));
       break;
     case 'R10':blood(4);t.feast=Math.max(t.feast,up?2:1);break;
     case 'R11':g.lose(4,true);if(g.hp){rage(g);draw(1)}break;
     case 'S1':{
       let total=12;
       for(const x of live(g)){total+=x.block;x.block=0}
       hit(total);break;
     }
     case 'S2':t.reflect+=2;break;
     case 'S3':{
       const n=live(g).length;
       woundAll(g,6);blood(n*3);break;
     }
   }
   if(c.type==='パワー')g.kogaActivating=c;
   for(const [i,step] of c.steps.entries()){
     const [s,h]=step;
     const formed=issue(g,s==='選'?play.command:s,h,target,options);
     if(formed&&code==='C04'&&ready(g))draw(1);
     if(formed&&i===1&&['C16','C18'].includes(code))blood(3);
   }
   delete g.kogaActivating;
   if(!ready(g))return;
   if(code==='C05'&&!(k.followReady&&findMulti(g))&&up)draw(1);
   if(code==='U02'&&k.followReady&&play.keep!=null&&g.handKeys.includes(play.keep))g.retained.push(play.keep);
   if(code==='U16'&&k.followReady)draw(up?3:2);
   if(code==='R09'){
     g.block+=k.charge*(up?3:2);
     k.wall=true;
   }
   if(code==='R12'&&t.chain){t.gale=Math.max(t.gale,up?2:1);t.galeRemaining=galeLimit}
 }

 // 宴で直接使った現物にはターン中だけ印を付ける。混ぜ直しても同名の別の札を妨げない。
 const tag='kgUsed:';
 function spentCard(id){
   const original=cards[id.slice(tag.length)];
   if(!ordered(original))return;
   const c={...original,id,raw:original.raw||original.id,origin:original.origin||original.base||original.id};
   Object.defineProperty(cards,id,{value:c,configurable:true});
   return c;
 }
 function feastSlots(g){
   const level=g.koga?.turn.feast;
   if(!level||g.koga.turn.feasts>=2)return [];
   const result=[];
   for(const pile of level===2?['draw','discard']:['draw']){
     g[pile].forEach((id,i)=>{
       if(!id.startsWith(tag)&&ordered(cards[id]))result.push({pile,i,id});
     });
   }
   return result.sort((a,b)=>a.id.localeCompare(b.id));
 }
 function canAct(g){
   return !!(g.koga&&g.phase==='battle'&&ready(g)&&!g.citySwap&&!g.wheelPending&&!g.justiceForced()&&!g.resolvingCard);
 }
 function action(g,a,team=[g],deferEnd=false){
   if(!canAct(g)||!a||typeof a!=='object')return false;
   const {kind,command:s,slot,target,pile,i,material}=a;
   const k=g.koga,t=k.turn;
   if(target!=null&&(!Number.isInteger(target)||!g.enemies[target]?.hp))return false;
   const e=target==null?enemy(g):g.enemies[target];
   if(kind==='feast'){
     if(g.blood<4||!feastSlots(g).some(x=>x.pile===pile&&x.i===i&&x.id===a.id))return false;
     const id=g[pile][i],c=cards[id],j=g.hand.length;
     if(!valid(g,c,j,material,g.blood-4))return false;
     // Reuse the complete card pipeline, including repeat, on-play relics and boss reactions.
     // This transient slot bypasses give(), so a full hand cannot prevent direct play.
     const old=g.target;
     g.target=e.i;
     g.kogaFeast=t.feast;
     g.hand.push(id);g.handKeys[j]=-(++g.cardSerial);
     if(!g.canPlay(j)){
       g.hand.pop();g.handKeys.pop();g.cardSerial--;g.target=old;delete g.kogaFeast;
       return false;
     }
     g[pile].splice(i,1);
     if(pile==='draw'){
       const p=i-(g.draw.length+1-g.prepared.length);
       if(p>=0)g.prepared.splice(p,1);
     }
     t.feasts++;
     const result=g.play(j,material,false,deferEnd,team);
     delete g.kogaFeast;
     return result;
   }
   // Archived button actions did not use a card slot or trigger on-play effects.
   if(kind==='smash'&&g.legacyKogaReleaseReplay){
     if(target==null||!k.smashReady||!k.charge)return false;
   }else if(kind==='release'){
     if(!cmd(s)||!count(g,'R11')||g.blood<5||!releasesLeft(g))return false;
   }else if(kind==='memory'){
     if(t.memoryPaid||!Number.isInteger(slot)||!k.memory.includes(slot)||!count(g,'R08'))return false;
   }else if(kind==='direct'){
     if(!cmd(s)||g.awake!=='koga0'||t.free>=2)return false;
     if(slot!=null&&(!Number.isInteger(slot)||!k.orders[slot]||k.orders[slot]===s))return false;
   }else return false;
   g.events=[];g.breakdown=[];
   if(target!=null)g.target=e.i;
   const before=g.block;
   if(kind==='smash')releaseSmash(g,e);
   else if(kind==='release'){
     g.spendBlood(5);
     const item={command:s,target:e.i};
     t.manual.push(item);k.history=t.manual.slice(-2);
     issue(g,s,heads,e);
   }else if(kind==='memory'){
     k.memory.splice(k.memory.indexOf(slot),1);
     technique(g,slot,e,{source:'記憶解放'});
     if(memoryReward(g)){g.energy++;g.take(1,'card')}
     t.memoryPaid=true;
   }else{
     t.free++;
     if(slot==null)issue(g,s,'',e);
     else{
       k.orders=k.orders.slice(0,slot)+s+k.orders.slice(slot+1);
       g.events.push([-1,'rewrite','koga',s,slot]);
     }
   }
   if(g.block>before)g.events.push([-1,'+'+(g.block-before),'shield']);
   g.syncAilments();g.check();
   return true;
 }
 function begin(g){
   const k=g.koga,old=k.turn;
   k.turn=newTurn();
   if(g.hp*2<=g.max)rage(g);
   if(g.turn===1&&k.rage)g.events.push([-1,'rage','koga',scale(g)]);
   for(const slot of old.kept)if(slot<g.hand.length)g.discounts[slot]=(g.discounts[slot]||0)+1;
   if(g.bossPower==='CERBERUS'){
     g.events.push([-1,'cerberus','koga']);
     for(const id of ['kgS1','kgS2','kgS3'])g.give(id);
   }
   const oath=level(g,'R11');
   k.history=[];
   if(oath)for(const item of old.manual.slice(-oath)){
     if(!ready(g))break;
     issue(g,item.command,heads,g.enemies[item.target]);
   }
 }
 function upkeep(g){
   const cost=fee(g),due=ongoing(g)?cost:0;
   const paid=Math.min(g.blood,due),short=due-paid;
   const rounds=g.awake==='koga1'&&due?Math.floor(g.blood/due):0;
   return {cost,paid,short,rounds,hp:Math.max(0,g.hp-short),blood:g.blood-paid};
 }
 function end(g){
   const k=g.koga;
   if(!k||!ongoing(g))return;
   const {paid,short,rounds}=upkeep(g);
   // Snapshot the fee before paying. The deficit cannot refill blood or reprice this turn.
   g.spendBlood(paid);
   if(!short&&paid)woundAll(g,count(g,'R02')*(k.rage?5:3));
   if(short&&ongoing(g)){
     g.events.push([-1,'deficit','koga',short]);
     g.lose(short,true,true);
   }
   const records=k.turn.techniques;
   if(rounds&&records.length&&ready(g))g.events.push([-1,'echo','koga',rounds,records.length]);
   for(let n=0;n<rounds&&ready(g);n++){
     for(const item of records){
       if(!ready(g))break;
       technique(g,item.id,g.enemies[item.target],{echo:true,source:'二つの心臓',chain:Number(item.chain)||0});
     }
   }
   if(k.wall&&k.smashReady)g.fullCarry=true;
   k.wall=false;
   if(k.turn.feast){
     for(const pile of ['draw','hand','discard','gone','prepared']){
       g[pile]=g[pile].map(id=>id.startsWith(tag)?id.slice(tag.length):id);
     }
   }
 }
 return {commands,heads,force,title,effectText,orderText,comboName,comboCount,comboCaption,comboPower,comboGuard,comboId,comboPath,patterns,matrix,fee,scale,cardBlock,enemy,level,count,
   chargeLimit,chargePower,followPower,smashCard,smashRate,smashPower,activateGuard,guardActivation,guardBonus,guardText,isMulti,migrate,discount,start,begin,end,rage,wound,ordered,choice,keepSlots,valid,defaults,prepare,resolve,upkeep,
   galeLimit,royalLimit,memoryReward,releasesLeft,pursuitHits,canAct,action,feastSlots,spentCard,tag,winHowl};
}
if(typeof module!=='undefined')module.exports=createKoga;

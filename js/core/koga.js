'use strict';
// 共通の命令と担当する首は別の情報。命令欄が記録するのは攻・追・強だけ。
function createKoga(heroes,cards){
 const tiers={basic:[],common:[],uncommon:[],rare:[]};
 const hero={name:'鬼灯 紅牙（アナザー）',selectionName:'鬼灯 紅牙',kana:heroes.blood.kana,
   skill:'群れの王',max:85,color:'#ff786f',labels:['発令数','特殊コンボ'],
   hint:'三つ首の猟犬マックスに3つ命令してコンボ。攻で締めると2枠保持、強で蓄積を解放、追で即座に追撃し次の連撃にも加勢。番犬の勘で番犬の札にブロックを追加。維持費は毎ターン血液7、HP半分以下で暴走すると10。',
   initial:'kgB01 kgB01 kgB02 kgB03 kgB04 kgB04 kgB05 kgB06 kgB06 kgB07'.split(' '),
   opening:[],tiers,rares:tiers.rare};
 Object.defineProperty(heroes,'koga',{value:hero});

 const commands='攻追強', heads='左中右', force={攻:4,追:2,強:6};
 const chargeLimit=6,chargePower=5,followPower=4,assistPower=8,assistLimit=4;
 const chainPower=18;
 const galeLimit=3,releaseLimit=3,royalLimit=2;
 const jawGrowth=22,jawBonus=66,netHits=4,netBonus=8,huntBonus=5;
 const memoryReward=g=>level(g,'R08')===2&&!g.koga.turn.memoryPaid;
 const releasesLeft=g=>Math.max(0,releaseLimit-g.koga.turn.manual.length);
 const pursuitHits=(g,e,spend=0)=>3+Math.min(huntBonus,Math.floor(e.wound/4))+g.koga.turn.pursuits+spend;
 // 技IDと絵・記憶の対応は従来どおり。各行の値は敵1体あたりの分割前の威力。
 const matrix=[[32,24,28],[16,12,12],[12,12,8]];
 const comboCount=id=>3-Math.floor(id/3);
 const patterns=matrix.map((_,row)=>comboCount(row*3)+'コンボ');
 const comboCaption=id=>['ATTACK','FOLLOW-UP','SMASH'][id%3]+' '+comboCount(id)+' COMBO!!';
 // 傷と倍率を合計威力に適用してから、各ヒットの端数を切り上げる。
 function comboHit(id,mult=1,bonus=0,chain=false){
   const base=id===0&&chain?chainPower:matrix[Math.floor(id/3)][id%3];
   return Math.ceil(Math.floor((base+bonus)*mult)/comboCount(id));
 }
 const title=s=>s==='選'?'選択':s+'撃';
 const effectText=(h,n)=>h==='左'?'追加'+n+'ダメージ':h==='中'?'番犬':'傷'+n+'を付与';
 const orderText=steps=>steps.map(([s])=>title(s)).join('→');
 const comboName=n=>patterns[Math.floor(n/3)]+'・'+title(commands[n%3]);
 const comboId=seq=>(new Set(seq).size-1)*3+commands.indexOf(seq[2]);
 // 番犬（中）は命令の担当を示す。ブロックは札本体で一度だけ得る。
 // 通常値と強化値。強化で別の効果が変わる場合は通常値のみ指定。
 const cardBlocks={
   B02:[6,9],B03:[6,9],B06:[6,9],
   C03:[6,7],C07:[5,8],C11:[6,9],C17:[9,12],
   U01:[4,7],U02:[3],U06:[12,16],
   G2:[2],R09:[8],R10:[5],S2:[12]
 };
 function cardBlock(c,g){
   // 本文にブロックがない番犬の札にも「番犬の勘」は1回だけ乗る。
   const bonus=g?.koga&&c.steps?.some(s=>s[1]==='中')?count(g,'U17',2,3):0;
   return (c.kogaBlock||0)+bonus+(c.code==='C07'&&g&&g.blood<fee(g)?3:0);
 }
 // カード本体の数値は未強化（強化後）。長い文章には強化後の全文を別に指定する。
 const rows=[
   ['B01','噛みつけ',1,'攻撃','攻左','4（7）ダメージ。'],
   ['B02','かばえ',1,'スキル','攻中',''],
   ['B03','足を狙え',1,'攻撃','追右',''],
   ['B04','血の合図',1,'スキル','追','血液＋5（8）。'],
   ['B05','食い破れ',1,'攻撃','強右','','傷2を付与。'],
   ['B06','守り抜け',1,'スキル','強中',''],
   ['B07','血の備え',1,'スキル','','血液＋8（12）。'],

   ['C01','飛びかかれ',1,'攻撃','攻左','7（10）ダメージ。'],
   ['C02','牙を刻め',1,'攻撃','攻右','傷6（9）を付与。'],
   ['C03','かかってこい',1,'スキル','攻中','血液＋3。'],
   ['C04','血分け',1,'スキル','攻','血液＋5（8）。'],
   ['C05','追い立てろ',1,'攻撃','追左','直前の命令が攻撃なら1枚引く。','1枚引く。'],
   ['C06','二の牙',1,'攻撃','追右','3（5）ダメージを2回。'],
   ['C07','身を寄せろ',1,'スキル','追中','血液が維持費未満ならさらに3ブロック。'],
   ['C08','指笛',0,'スキル','選','自傷2。4（6）ブロック。好きな命令を1つ出す。'],
   ['C09','喉笛を狙え',1,'攻撃','強左','命令欄に追撃があれば4（7）ダメージ。'],
   ['C10','爪を立てろ',1,'攻撃','強右','敵全体に3（5）ダメージ。'],
   ['C11','待て',1,'スキル','強中','手札1枚までを次の自ターンまで保留。'],
   ['C12','血の匂い',1,'スキル','強','相手に傷があれば血液＋5（8）。なければ傷4（6）を付与。'],
   ['C13','ひと休み',1,'スキル','','血液＋8。命令が2つあれば1枚引く。','血液＋8。1枚引く。'],
   ['C14','挟み撃ち',2,'攻撃','攻左 強右','4（7）ダメージ。'],
   ['C15','食らいつけ',2,'攻撃','強右 攻左','12（15）ダメージ。弱体2。'],
   ['C16','迎え撃て',2,'攻撃','攻中 追左','2つ目の命令でコンボが成立すると血液＋3。'],
   ['C17','駆け戻れ',2,'スキル','追左 攻中',''],
   ['C18','足止めしろ',2,'スキル','追右 強中','脱力2（3）。2つ目の命令でコンボが成立すると血液＋3。'],
   ['C19','匂いを追え',2,'攻撃','強中 追右','17（21）ダメージ。'],

   ['U01','突撃の合図',1,'スキル','攻左 攻左',''],
   ['U02','追走の合図',1,'スキル','追中 追右','血液＋3（5）。'],
   ['U03','必殺の合図',1,'スキル','強右 強中','傷7（10）を付与。'],
   ['U04','鎧を砕け',2,'攻撃','攻左 強左','相手のブロックを無効化。5ダメージ。','相手のブロックを全て破壊し、8ダメージ。'],
   ['U05','退路を断て',2,'攻撃','追右 攻右','敵全体に10（13）ダメージ。'],
   ['U06','主のもとへ',2,'スキル','強中 追中','血液＋5。'],
   ['U07','急所を突け',1,'攻撃','追','3（4）ダメージを2回。相手の傷が6以上なら4回。'],
   ['U08','群れを裂け',1,'攻撃','攻右','敵全体にそれぞれの傷の数だけダメージ。','敵全体にそれぞれの傷＋3ダメージ。'],
   ['U09','狙いを定めろ',1,'スキル','強右','弱体1（2）を付与。'],
   ['U10','赤い手綱',1,'スキル','強','血液＋5。その後、血液が維持費以上なら1枚引く。','血液＋8。2枚引く。'],
   ['U11','血を惜しむな',0,'スキル','','自傷3。2（3）枚引く。'],
   ['U12','深呼吸',1,'スキル','','血液＋8。暴走中なら6ブロック。','血液＋8。6ブロック。'],
   ['U13','合図を待て',1,'スキル','攻中','0コストの命令札3種から1枚選んで手札に加える。生成札は保留・廃棄。'],
   ['U14','犬笛',0,'スキル','','手札の命令札1枚を保留。次の自ターンのみコスト−1。','手札の命令札1枚を保留。次の自ターンのみコスト−1。1枚引く。'],
   ['U15','もう一声',1,'スキル','','6（10）ブロック。次に1枠だけ残るコンボで末尾2命令を保持。攻撃締めと三頭一心の保持を優先。重複可。'],
   ['U16','息を合わせろ',1,'スキル','追中','このターンにコンボが成立していれば2（3）枚引く。この命令も含む。'],
   ['U17','番犬の勘',1,'パワー','','番犬が担当する札のブロック＋2（3）。1枚につき1回。'],
   ['U18','血の足跡',1,'パワー','','命令の効果で傷を付けるたび血液＋3（4）。'],
   ['U19','狩りの呼吸',1,'パワー','','命令の追加ダメージが通るたび1枚引く。','1枚引く。命令の追加ダメージが通るたび1枚引く。'],

   ['G1','攻撃命令',0,'スキル','攻左','保留。'],
   ['G2','追撃命令',0,'スキル','追中','保留。'],
   ['G3','強撃命令',0,'スキル','強右','保留。'],
   ['R01','三頭一心',2,'パワー','強中','各ターン初回と1コンボで2命令保持。1コンボなら全体技3種を放つ。','各ターン初回と1コンボで2命令保持。1コンボなら全9種を放つ。'],
   ['R02','群れの脈動',1,'パワー','追右','1（2）枚引く。毎ターン初コンボで血液＋3（暴走時＋5）。血液の獲得・支払いのたび、増減分と同量の傷を敵全体に付与。'],
   ['R03','群れの王',2,'パワー','攻左','毎ターン1度、命令で三つの首が揃うと、エネルギー＋1、3枚引く。以後、このターンの命令には三つの首が全て参加。'],
   ['R04','血の包囲網',2,'パワー','強右','傷4を付け、傷の全量を他の敵にも付与。以後、単体への傷を全体に広げ、連撃・追撃コンボの先頭4発に生存敵の傷合計を加算（各発＋8まで）。5発目以降も含め毎打後に全体に傷1。'],
   ['R05','三つの顎',1,'攻撃','強右 強左','8ダメージ。この札の強撃技は傷を最大66加算。コンボ数と同じ回数放つ。','8ダメージ。この札の強撃技はコンボ数と同じ回数放つ。毎回、傷を倍化（増加は22まで）して威力に加算（最大66）。'],
   ['R06','最後の遠吠え',2,'攻撃','攻左 攻左','敵全体に8ダメージ。残り1体なら16。この戦闘で成立したコンボを各種1回再現。','保留。9種類成立済みならボスを含め即勝利。未達なら全体8ダメージ（残り1体なら16）、成立したコンボを各種1回再現。'],
   ['R07','獲物を逃すな',2,'攻撃','追左 追右','3ダメージを3回。傷4ごとに＋1回（最大＋5回）、今ターンの先行追撃命令1つごとに＋1回。この札の追撃技も同じ回数。','3ダメージを3回。傷4ごとに＋1回（最大＋5回）、今ターンの先行追撃命令1つ・任意で支払う血液1ごとに＋1回。連撃後、血液＋7。この札の追撃技も同じ回数。'],
   ['R08','王の号令',2,'パワー','選 選 選','同じ命令を3回。締めごとに最新の技を記憶。コンボ時に他の記憶も放つ（毎ターン計2技まで）。記憶を消費して即発動も可能。','同じ命令を3回。締めごとに最新の技を記憶。コンボ時に他の記憶も放つ（毎ターン計2技まで）。記憶消費で即発動し、毎ターン初回の消費時はエネルギー＋1、2枚引く。'],
   ['R09','牙の城壁',2,'スキル','強中 攻中','命令後、現在のブロックと同量を最大12追加。合計値で敵全体を攻撃（基本威力は最大36）。余りを次ターンに持ち越す。','命令後、現在のブロックと同量を最大18追加。合計値で敵全体を攻撃（基本威力は最大54）。以後毎ターン、余りを持ち越す。'],
   ['R10','狩りの宴',2,'スキル','追右 強中','血液＋8。このターン血液4ごとに山札の命令札を選んで直接使える。同じ札は1回まで。','血液＋8。このターン血液4ごとに山札・捨て札の命令札を直接使える。各命令に三つの首が全て参加。同じ札は1回まで。'],
   ['R11','血盟の誓い',1,'パワー','','自傷4。暴走し1枚引く。血液5で三つの首に命令する「解き放て」を毎ターン3回まで使用可能。前ターンの手動命令を毎ターン無料で再現。','自傷4。暴走し1枚引く。血液5で三つの首に命令する「解き放て」を毎ターン3回まで使用可能。戦闘中の全ての手動命令を毎ターン無料で再現。'],
   ['R12','黒い疾風',1,'攻撃','攻左 追左','暴走中なら全体8ダメージ。今ターン、手札から使う基本コスト1以上の命令札を次の3枚まで0コストにし、使用後に廃棄。','全体8ダメージ。今ターン、手札から使う基本コスト1以上の命令札を次の3枚まで0コストにする。'],

   ['S1','噛み砕け',0,'スキル','攻左','敵全体のブロックを全て破壊。12＋破壊した合計のダメージ。'],
   ['S2','誰も通すな',0,'スキル','追中','次の自ターンまで、攻撃を防ぐたび防いだ値の2倍を敵に返す。'],
   ['S3','血を啜れ',0,'スキル','強右','敵全体に傷6。付けた敵1体につき血液＋3。'],
   ['Forge','王牙の一閃',1,'攻撃','攻左','8（12）ダメージ。血液＋5。']
 ];
 for(const [index,[code,name,cost,type,order,baseText,upText]] of rows.entries()){
   const rarity=({B:'basic',C:'common',U:'uncommon',R:'rare',F:'basic'})[code[0]]||'generated';
   const steps=order?order.split(' '):[],special=code[0]==='S',generated=rarity==='generated';
   const base=code==='Forge'?'amane_kgB01':'kg'+code;
   if(!generated&&code!=='Forge')tiers[rarity].push(base);
   const art=special?index+1:code==='Forge'?67:index;
   const target=steps.some(s=>s[1]==='左'||s[1]==='右')||['C12','U07'].includes(code);
   for(const up of generated?[false]:[false,true]){
     const id=base+(up?'+':''),energy=up&&['R03','R04'].includes(code)?1:cost;
     const text=up&&upText!=null?upText:baseText;
     const [normal=0,plus=normal]=cardBlocks[code]||[],kogaBlock=up?plus:normal;
     const body=(kogaBlock?kogaBlock+'ブロック。':'')+text.replace(/(\d+)（(\d+)）/g,(_,a,b)=>up?b:a);
     const commandsText=steps.map(([s,h])=>title(s)+(h?'（'+effectText(h,force[s])+'）':'')).join(' → ');
     const desc=body+(order?'【'+commandsText+'】':'')+(special?'締めると同列の3技。エセリアル。':'');
     const exile=generated||['U11','U14','R12'].includes(code)||!up&&['C08','U13'].includes(code);
     const keep=code[0]==='G'||up&&code==='R06';
     cards[id]={id,name:name+(up?'＋':''),code,owner:'koga',type,cost:energy,art,rarity,target,steps,body,desc,special,
       targetMode:target?'single':'self',tune:{cost:energy},exile,ethereal:special,keep,kogaBlock,
       ...(generated?{}:up?{base}:{upgrade:base+'+'})};
   }
 }
 hero.pool=[...tiers.common,...tiers.uncommon,...tiers.rare];
 for(const k of ['CERBERUS','CERBERUS+'])cards[k].art=60;

 function newTurn(){
   return {issued:0,pursuits:0,combos:0,techniques:[],usedHeads:'',pack:'',rallied:false,
     free:0,feast:0,gale:0,galeRemaining:0,royalCount:0,memoryPaid:false,reflect:0,manual:[],discount:[],kept:[]};
 }
 function start(g){
   const half=g.hp*2<=g.max;
   g.koga={orders:'',attackChain:false,charge:0,followReady:false,rage:half||g.awake==='koga2',half,seen:[],memory:[],extraKeep:0,
     permanentWall:false,history:[],turn:newTurn()};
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
   if(!e?.hp||!n)return;
   g.addWound(e,n);
   woundAll(g,n*count(g,'R04'),e);
 }
 function bloodChange(g,n){
   if(!n||!g.koga||!g.hp)return;
   woundAll(g,count(g,'R02')*Math.abs(n));
 }
 const refill=(g,n)=>g.gainBlood(n*(g.awake==='koga1'?2:1));
 function head(g,h,s,target){
   const t=g.koga.turn,n=h==='中'?0:force[s]*scale(g);
   const times=h!=='中'&&g.awake==='koga2'&&!t.usedHeads.includes(h)?3:1;
   if(!t.usedHeads.includes(h))t.usedHeads+=h;
   const king=level(g,'R03');
   if(king&&!t.pack.includes(h))t.pack+=h;
   g.events.push([h==='中'?-1:enemy(g,target)?.i??-1,'head','koga',h,s,n,times]);
   for(let i=0;i<times&&ready(g);i++){
     const e=enemy(g,target);
     if(h==='左'){
       const before=g.stats.damage;
       g.hurt(e,n);
       if(g.stats.damage>before&&g.hp)g.take(count(g,'U19'),'card');
     }else if(h==='右'){
       wound(g,e,n);
       if(g.hp)g.gainBlood(count(g,'U18',3,4));
     }
   }
   if(king&&!t.rallied&&t.pack.length===3&&ready(g)){
     t.rallied=true;g.energy++;g.take(3,'card');
     g.events.push([-1,'群れの王　＋1 E','strength']);
   }
 }
 // マックスの追加打は独立した一撃。連撃の傷補正や次の追撃を誘発しない。
 function follow(g,target,kind,power=followPower){
   if(!ready(g))return;
   const e=enemy(g,target);
   g.events.push([e.i,'follow','koga',kind]);
   g.hurt(e,Math.floor(power*scale(g)));
 }
 // 札本体と新しく成立した追撃技だけが待機を消費する。再現や各敵1発の全体技は対象外。
 function multi(g,target,base,times,area=false,multiplier=1,eligible=true){
   const all=count(g,'R04');
   const assist=eligible&&times>=2&&g.koga.followReady;
   if(assist)g.koga.followReady=false;
   // 待機を使った連撃の先頭4発だけを強化。「獲物を逃すな」の後半も追撃は続く。
   let assists=0;
   for(let i=0;i<times&&ready(g);i++){
     // 傷の拡散は最後まで続け、ダメージへの変換だけを各連撃の先頭に限定する。
     const sum=all&&i<netHits?live(g).reduce((a,x)=>a+x.wound,0):0;
     const hits=(area?live(g):[enemy(g,target)]).map(e=>{
       const bonus=i<netHits?all*Math.min(netBonus,sum):0;
       return [e,Math.floor((base+bonus)*multiplier)];
     });
     for(const [e,amount] of hits)if(ready(g)){
       g.hurt(e,amount);
       if(assist)follow(g,e,'assist',assists++<assistLimit?assistPower:followPower);
     }
     if(ready(g))woundAll(g,all);
   }
 }
 // 「成立」と「技を放つ」を分離。再現で記憶・保持・初回報酬を再帰させない。
 function technique(g,id,target,options={}){
   if(!ready(g))return;
   const k=g.koga,t=k.turn,row=Math.floor(id/3),col=id%3,area=row===2;
   const e=enemy(g,target),mult=scale(g);
   const customHits=col===1?options.hits:0;
   const hits=customHits||comboCount(id);
   // 二つの心臓はレア札の技の威力と回数を記録。傷の倍化、血液の支払い、蓄積解放は繰り返さない。
   if(!options.echo)t.techniques.push({id,target:e.i,chain:!!options.chain,hits:customHits,jaws:!!options.jaws});
   g.events.push([e.i,'combo','koga',id,options.source||'',hits]);
   // 「獲物を逃すな」は追撃の回数と従来の1発分の威力を指定する。
   if(col===1){
     const perHit=customHits?matrix[row][col]/3:comboHit(id);
     multi(g,e,perHit,hits,area,mult,!!options.formed);
   }else{
     const targets=area?live(g):[e];
     if(col===2&&options.jaws===2){
       if(area){
         for(const x of targets)if(x.hp)g.addWound(x,Math.min(jawGrowth,x.wound));
       }else wound(g,e,Math.min(jawGrowth,e.wound));
     }
     for(let x of targets){
       for(let i=0;i<hits&&ready(g);i++){
         if(!area)x=enemy(g,x);
         if(!x?.hp)break;
         const bonus=col!==2?0:Math.min(options.jaws?jawBonus:8,x.wound);
         const release=i===hits-1&&options.charge?Math.floor(chargePower*options.charge*mult):0;
         if(release)g.events.push([x.i,'smash','koga',release]);
         g.hurt(x,comboHit(id,mult,bonus,options.chain)+release);
       }
     }
   }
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
   Object.assign(k,afterCombo(k.orders,k.extraKeep,trinity,first));
   t.combos++;g.stats.combos++;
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
   // 保持・解放・待機は成立した一度だけ。この後に派生する技には渡さない。
   const charge=id%3===2?k.charge:0;
   if(charge){
     k.charge=0;
     g.events.push([target?.i??-1,'release','koga',charge,id]);
   }
   // 「攻攻攻」の連続成立だけを調整。ターンをまたいでも別のコンボが成立するまで継続。
   const chain=id===0&&k.attackChain;
   k.attackChain=id===0;
   technique(g,id,target,{...options,formed:true,charge,chain});
   if(id%3===1){
     follow(g,target,'instant');
     if(k.followReady)follow(g,target,'overflow');
     k.followReady=true;
   }
   if(options.jaws&&id%3===2){
     for(let i=1;i<comboCount(id);i++)technique(g,id,target,{...options,source:'三つの顎'});
   }
   if(options.special){
     for(let n=id%3;n<9;n+=3)if(n!==id)technique(g,n,target,{source:'CERBERUS'});
   }
   if(trinity&&allDifferent){
     for(let n=trinity===2?0:6;n<9;n++)if(n!==id)technique(g,n,target,{source:'三頭一心'});
   }
   if(royal)for(const n of k.memory){
     if((t.royalCount??0)>=royalLimit||!ready(g))break;
     if(n===id)continue;
     t.royalCount=(t.royalCount??0)+1;
     technique(g,n,target,{source:'王の号令'});
   }
 }
 function issue(g,s,h,target,options={}){
   if(!ready(g))return false;
   const k=g.koga,t=k.turn;
   const who=options.all||t.rallied&&level(g,'R03')?heads:h||'';
   k.orders+=s;t.issued++;g.stats.commands++;
   if(s==='強')k.charge=Math.min(chargeLimit,(k.charge??0)+1);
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
     case 'C11':case 'U14':return 'keep';
     case 'R07':if(c.base)return 'spend';
   }
   return '';
 }
 function keepSlots(g,c,i){
   return g.hand.map((_,j)=>j).filter(j=>j!==i&&(c.code!=='U14'||ordered(cards[g.hand[j]])));
 }
 function valid(g,c,i,m,blood=g.blood){
   const kind=choice(c);
   if(!kind)return m==null;
   if(m!=null&&(typeof m!=='object'||Array.isArray(m)))return false;
   if(kind==='spend')return m==null||Number.isInteger(m.spend)&&m.spend>=0&&m.spend<=blood;
   if(kind==='keep'){
     const slots=keepSlots(g,c,i);
     if(m?.keep==null||m.keep===-1)return c.code==='C11'||!slots.length;
     return slots.includes(m.keep);
   }
   return cmd(m?.command);
 }
 function defaults(g,c,i){
   switch(choice(c)){
     case 'command':case 'generate':return {command:'攻'};
     case 'keep':return {keep:c.code==='C11'?-1:keepSlots(g,c,i)[0]??-1};
     case 'spend':return {spend:0};
   }
 }
 function prepare(g,c,i,material){
   const m=material||{};
   return {command:m.command,keep:g.handKeys[m.keep],spend:m.spend||0,
     gale:!g.kogaFeast&&c.cost>0&&ordered(c)?g.koga.turn.gale:0,
     seen:g.koga.seen.slice(),all:g.kogaFeast===2};
 }
 function resolve(g,c,selected,play,copy){
   if(!ongoing(g))return;
   const k=g.koga,t=k.turn,up=!!c.base,code=c.code;
   const target=c.target?selected:null,e=enemy(g,target);
   const block=n=>g.gainBlock(n),draw=n=>g.take(n,'card'),blood=n=>refill(g,n);
   const hit=(n,x=e)=>{if(x?.hp&&n>0)g.hurt(x,n)};
   const all=n=>{for(const x of live(g))if(ready(g))hit(n,x)};
   const options={all:play.all,special:c.special};
   // 無料の生成札、狩りの宴の直接使用、同じ札の再発動では残り枚数を減らさない。
   if(!copy&&play.gale){
     t.galeRemaining=(t.galeRemaining??galeLimit)-1;
     if(t.galeRemaining<=0)t.gale=0;
   }
   if(code==='R06'&&up&&play.seen.length===9){
     for(const x of g.enemies){x.hp=0;x.block=0}
     g.events.push([-1,'victory','koga']);
     k.howl=true;return;
   }
   const amount=cardBlock(c,g);
   if(amount)block(amount);
   switch(code){
     case 'B01':case 'C14':hit(up?7:4);break;
     case 'B04':case 'C04':blood(up?8:5);break;
     case 'B05':if(up)wound(g,e,2);break;
     case 'B07':blood(up?12:8);break;
     case 'Forge':hit(up?12:8);blood(5);break;
     case 'C01':hit(up?10:7);break;
     case 'C02':wound(g,e,up?9:6);break;
     case 'C03':blood(3);break;
     case 'C05':if(up||k.orders.endsWith('攻'))draw(1);break;
     case 'C06':multi(g,e,up?5:3,2);break;
     case 'C08':g.lose(2,true);if(g.hp)block(up?6:4);break;
     case 'C09':if(k.orders.includes('追'))hit(up?7:4);break;
     case 'C10':all(up?5:3);break;
     case 'C11':case 'U14':
       if(play.keep!=null){
         g.retained.push(play.keep);
         if(code==='U14')t.discount.push(play.keep);
       }
       if(up&&code==='U14')draw(1);
       break;
     case 'C12':if(e.wound)blood(up?8:5);else wound(g,e,up?6:4);break;
     case 'C13':blood(8);if(up||k.orders.length===2)draw(1);break;
     case 'C15':hit(up?15:12);if(e.hp)g.debuff(e,'weak',2);break;
     case 'C18':g.debuff(e,'down',up?3:2);break;
     case 'C19':hit(up?21:17);break;
     case 'U02':blood(up?5:3);break;
     case 'U03':wound(g,e,up?10:7);break;
     case 'U04':e.block=0;hit(up?8:5);break;
     case 'U05':all(up?13:10);break;
     case 'U06':blood(5);break;
     case 'U07':multi(g,e,up?4:3,e.wound>=6?4:2);break;
     case 'U08':for(const x of live(g))hit(x.wound+(up?3:0),x);break;
     case 'U09':g.debuff(e,'weak',up?2:1);break;
     case 'U10':blood(up?8:5);if(up||g.blood>=fee(g))draw(up?2:1);break;
     case 'U11':g.lose(3,true);if(g.hp)draw(up?3:2);break;
     case 'U12':blood(8);if(up||k.rage)block(6);break;
     case 'U13':g.give('kgG'+(1+commands.indexOf(play.command)));break;
     case 'U15':block(up?10:6);k.extraKeep++;break;
     case 'U19':if(up)draw(1);break;
     case 'R02':draw(up?2:1);break;
     case 'R04':{
       const total=e.wound+4;
       g.addWound(e,4);woundAll(g,total,e);break;
     }
     case 'R05':hit(8);options.jaws=up?2:1;break;
     case 'R06':
       all(live(g).length===1?16:8);
       for(const id of play.seen)technique(g,id,target,{source:'最後の遠吠え'});
       break;
     case 'R07':
       if(!copy&&play.spend)g.spendBlood(play.spend);
       if(!ready(g))return;
       options.hits=pursuitHits(g,enemy(g,e),play.spend);
       multi(g,e,3,options.hits);
       if(up&&ready(g))blood(7);
       break;
     case 'R10':blood(8);t.feast=Math.max(t.feast,up?2:1);break;
     case 'R11':g.lose(4,true);if(g.hp){rage(g);draw(1)}break;
     case 'R12':if(up||k.rage)all(8);t.gale=Math.max(t.gale,up?2:1);t.galeRemaining=galeLimit;break;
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
     if(formed&&i===1&&['C16','C18'].includes(code))blood(3);
   }
   delete g.kogaActivating;
   if(!ready(g))return;
   if(code==='U16'&&t.combos)draw(up?3:2);
   if(code==='R09'){
     g.block+=Math.min(g.block,up?18:12);g.fullCarry=true;
     if(up)k.permanentWall=true;
     all(Math.min(g.block,up?54:36));
   }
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
   if(!level)return [];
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
     const result=g.play(j,material,false,deferEnd,team);
     delete g.kogaFeast;
     return result;
   }
   if(kind==='release'){
     if(!cmd(s)||!count(g,'R11')||g.blood<5||!releasesLeft(g))return false;
   }else if(kind==='memory'){
     if(!Number.isInteger(slot)||!k.memory.includes(slot)||!count(g,'R08'))return false;
   }else if(kind==='direct'){
     if(!cmd(s)||g.awake!=='koga0'||t.free>=2)return false;
     if(slot!=null&&(!Number.isInteger(slot)||!k.orders[slot]||k.orders[slot]===s))return false;
   }else return false;
   g.events=[];g.breakdown=[];
   if(target!=null)g.target=e.i;
   const before=g.block;
   if(kind==='release'){
     g.spendBlood(5);
     const item={command:s,target:e.i};
     t.manual.push(item);k.history.push(item);
     issue(g,s,heads,e);
   }else if(kind==='memory'){
     k.memory.splice(k.memory.indexOf(slot),1);
     technique(g,slot,e,{source:'記憶解放'});
     if(memoryReward(g)){t.memoryPaid=true;g.energy++;g.take(2,'card')}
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
   if(oath)for(const item of oath===2?k.history:old.manual){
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
   if(short&&ongoing(g)){
     g.events.push([-1,'deficit','koga',short]);
     g.lose(short,true,true);
   }
   const records=k.turn.techniques;
   if(rounds&&records.length&&ready(g))g.events.push([-1,'echo','koga',rounds,records.length]);
   for(let n=0;n<rounds&&ready(g);n++){
     for(const item of records){
       if(!ready(g))break;
       technique(g,item.id,g.enemies[item.target],{echo:true,source:'二つの心臓',chain:item.chain,hits:item.hits,jaws:item.jaws?1:0});
     }
   }
   if(k.permanentWall)g.fullCarry=true;
   if(k.turn.feast){
     for(const pile of ['draw','hand','discard','gone','prepared']){
       g[pile]=g[pile].map(id=>id.startsWith(tag)?id.slice(tag.length):id);
     }
   }
 }
 return {commands,heads,force,title,effectText,orderText,comboName,comboCount,comboCaption,comboHit,comboId,comboPath,patterns,matrix,fee,scale,cardBlock,enemy,level,count,
   chargeLimit,chargePower,followPower,assistPower,assistLimit,start,begin,end,rage,bloodChange,wound,ordered,choice,keepSlots,valid,defaults,prepare,resolve,upkeep,
   galeLimit,royalLimit,memoryReward,releasesLeft,pursuitHits,canAct,action,feastSlots,spentCard,tag};
}
if(typeof module!=='undefined')module.exports=createKoga;

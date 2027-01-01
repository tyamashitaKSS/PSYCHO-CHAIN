'use strict';
const relicCatalog=typeof module!=='undefined'?require('./relics.js'):relics;
const enemyCatalog=typeof module!=='undefined'?require('./enemies.js').encounters:encounters;
// Layout uses alternating forks and merges. Each lane has a way in and a way out.
const routeTypes={
 fight:['通常戦闘','sword','#bfc7ff','カード3択と 18 G'],
 elite:['強敵','elite','#ff8385','異常物品・レアを含む3択・75 G'],
 rest:['休憩所','rest','#6cf6cf','HP回復・最大HP強化・カード強化'],
 shop:['ショップ','shop','#ffd077','異常物品・ポーション・カード購入・削除'],
 treasure:['異常物品','chest','#ffe274','宝箱から異常物品を1つ獲得'],
 event:['イベント','event','#dc9bff','街で起こる異変に対処'],
 boss:['ボス','boss','#ff4c86','都市中枢を支配する異能を撃破']
};
const incidents=[
 ['残留思念','崩壊した研究施設の奥に、淡く輝く結晶が浮かんでいる。触れると、知らない誰かの戦闘の記憶が流れ込んできた。さらに深く同調すれば、その力を自分のものにできそうだ。',3,
  ['記憶を読み取る','無料 ／ 共通アンコモン',{tier:'sharedUncommon'}],
  ['深く同調する','HP −10 ／ 共通レア',{hp:-10,tier:'sharedRare'}],
  ['その場を離れる','何も受け取らない',{}]],
 ['終電の向こう側','無人のホームに電車が滑り込む。開いた扉の先で、もう一人の自分が手を振っている。',2,
  ['車両へ踏み込む','HP −7 ／ レアを獲得',{hp:-7,tier:'rare'}],['忘れ物を探す','45 G 獲得',{gold:45}]],
 ['無人の救護所','停電した診療所で保冷庫だけが動いている。青い薬剤には「臨床試験中」のラベルが貼られていた。',3,
  ['応急手当をする','HP 18 回復',{hp:18}],['青い薬剤を使う','最大HPと現在HPが 6 増加',{max:6}]],
 ['路地裏の取引','閉まったシャッターの隙間から、古いカードを握った手が伸びてきた。',1,
  ['カードを引き取る','25 G 消費 ／ アンコモンを獲得',{gold:-25,tier:'uncommon'}],['情報を売る','55 G 獲得',{gold:55}]],
 ['宵闇の避難所','避難民たちが夜の見張りを探している。代わりに休める場所を貸してもらえそうだ。',0,
  ['見張りを引き受ける','HP −5 ／ 90 G 獲得',{hp:-5,gold:90}],['仮眠する','HP 12 回復',{hp:12}]],
 ['時を刻まない時計','駅の時計が逆回転を始めた。次の一歩を踏み出す前に、未来の自分と目が合った。',2,
  ['未来を覗く','次の戦闘の初手に2枚追加・エネルギー＋1',{boost:1}],['記憶を持ち帰る','アンコモンを獲得',{tier:'uncommon'}]]
];
const discoveries=[
 ['遺された戦闘記録','破損を免れた端末に、二つの戦闘記録が残っている。復元できるのは一つだけだ。',3,
  ['記録を復元する','アンコモンを獲得',{tier:'uncommon'}],['機密記録を復元する','レアを獲得',{tier:'rare'}],['見送る','デッキを変えない',{}]],
 ['忘れられた保管庫','崩れた壁の奥で、封印ケースが低く唸っている。中にある異常物品はまだ使えそうだ。',1,
  ['封印を解く','異常物品を獲得',{findRelic:true}],['部品を回収する','50 G 獲得',{gold:50}]]
];
const cityPlans=[
 ['fight'],['fight','event','fight'],['fight','fight'],['shop','fight','event'],
 ['elite','fight'],['rest','shop','fight'],['fight','fight'],['elite','event','fight'],
 ['rest','shop'],['fight','elite','fight'],['event','fight'],['shop','elite','rest'],
 ['fight','fight'],['elite','fight','elite'],['rest'],['boss']
];
const isStop=type=>type==='shop'||type==='rest';
// A lane's weight is the number of distinct prefixes reaching it.
// Splitting adds that weight to the final path count. Merging preserves it.
function campaignPlan(shuffle,compact,count,target,uniqueRoutes,balancedRoutes,eventShops,lateRests,moreElites,longRoutes,eliteRate){
 const boss=longRoutes?15:compact?13:16;
 const random=n=>Math.floor(shuffle.random()*n);
 let weights=Array(count).fill(1),paths=count;
 const rows=[weights.map(()=> 'fight')],links=[];
 // All starts are fights. With five starts, leave floor two open and
 // reserve floor three for the first merge to stay within five lanes.
 const delayMerge=uniqueRoutes&&count===5;
 const forkFloors=compact?[3,5,7,9,11]:[4,6,8,10,12,14];
 const forks=shuffle(forkFloors.filter(n=>!delayMerge||n!==3)).slice(0,target-count);
 const merges=shuffle([3,4,5,6,7,8,9,10,11,12,13,14].filter(n=>n<(longRoutes?12:boss-1)&&!forks.includes(n))).slice(0,target-3);
 let events=0;
 for(let floor=2;floor<=boss;floor++){
   // Each new lane lists its parents in vertical order. Adjacent merges
   // and forks cannot cross. Reserve a single-prefix lane for each fork.
   const parents=weights.map((_,i)=>[i]);
   // In the 15-stop campaign the branches narrow to two lanes at 12
   // and meet at 13, just before the shared rest and boss.
   if(floor>=boss-1||(longRoutes&&floor===13))parents.splice(0,parents.length,weights.map((_,i)=>i));
   else if(longRoutes&&floor===12){
     const mid=Math.floor(weights.length/2+shuffle.random());
     parents.splice(0,parents.length,weights.slice(0,mid).map((_,i)=>i),weights.slice(mid).map((_,i)=>i+mid));
   }
   else if(forks.includes(floor)&&paths<target){
     const candidates=parents.filter(([i])=>weights[i]<=target-paths);
     const [i]=shuffle(candidates)[0];
     paths+=weights[i];
     parents.splice(i,0,[i]);
   }else if(weights.length>3&&(merges.includes(floor)||forks.includes(floor)||
            (weights.length>=5&&(!delayMerge||floor>2)))){
     const options=parents.slice(1).map((_,i)=>i).filter(i=>paths===target||weights.some((w,j)=>w===1&&j!==i&&j!==i+1));
     const i=shuffle(options)[0];
     parents.splice(i,2,[i,i+1]);
   }
   weights=parents.map(p=>p.reduce((sum,i)=>sum+weights[i],0));
   links.push(parents);
   const types=weights.map(()=> 'fight');
   if(floor>=boss-1)types[0]=floor===boss-1?'rest':'boss';
   else if(compact&&floor===7)types.fill('treasure');
   else if(longRoutes){
     types.fill('event');
     if([6,9].includes(floor))types[random(types.length)]='shop';
   }
   else{
     const lanes=shuffle(types.map((_,i)=>i));
     if((compact?[4,6,8,10]:[5,8,10,12,14]).includes(floor)){
       // Make elites a commitment several steps before the encounter.
       const committed=lanes.filter(i=>parents[i].every(p=>parents.filter(q=>q.includes(p)).length===1));
       const i=committed[0]??lanes[0];
       lanes.splice(lanes.indexOf(i),1);types[i]='elite';
     }
     if((compact?[3,6,9]:[4,6,9,12]).includes(floor))types[lanes.pop()]='shop';
     if(!eventShops&&(compact?[5,8,11]:[6,9,12,14]).includes(floor))types[lanes.pop()]='rest';
     if(compact){
       types[lanes.pop()]='event';
       if(!balancedRoutes&&lanes.length>=3&&random(3)===0)types[lanes.pop()]='event';
     }else if(events<incidents.length&&lanes.length>1&&random(3)!==0){types[lanes.pop()]='event';events++}
   }
   rows.push(types);
 }
 if(longRoutes){
   if(!placeCampaignRooms(rows,links,shuffle,moreElites,eliteRate))return null;
 }else if(balancedRoutes&&!balanceRooms(rows,links,shuffle,eventShops,lateRests,moreElites))return null;
 return {rows,links};
}
// A shared node counts once in the map budget, but towards every path using it.
// Keep complete paths (including prefixes of merges) so even the easiest route
// has three normal encounters, an elite and at most two optional rests.
function placeCampaignRooms(rows,links,shuffle,moreElites,eliteRate){
 // A shop on an unmerged lane keeps an alternative open to the first elites.
 const shopLane=shuffle(links[2].filter(from=>from.length===1))[0][0];
 rows[2][shopLane]='shop';
 const grid=rows.map((row,i)=>row.map((_,lane)=>({row,lane,floor:i+1,paths:[]})));
 let prefixes=grid[0].map(s=>[[s]]);
 for(const [i,parents] of links.entries()){
   prefixes=parents.map((from,lane)=>from.flatMap(j=>prefixes[j].map(p=>[...p,grid[i+1][lane]])));
 }
 const paths=prefixes.flat().map(nodes=>({nodes,fight:1,elite:0,rest:1}));
 for(const p of paths)for(const s of p.nodes)s.paths.push(p);
 const slots=grid.flat().filter(s=>s.row[s.lane]==='event');
 const seats=slots.length+rows[0].length+1;
 // Shops, the chest row and the boss are outside the room allocation.
 // Target ~20% more normal nodes than the old 10.5 (A0) / 7 (A1+).
 // The per-route minimum takes priority over the ordinary fight budget,
 // particularly at A1+, while the elite fraction is fixed per map.
 const budget={fight:Math.round(seats*(moreElites ? .20 : .325))-rows[0].length,
   elite:Math.round(seats*(eliteRate ?? (moreElites ? .33 : .20))),rest:Math.round(seats*.15)-1};
 const typeOf=s=>s.row[s.lane];
 function place(s,type){
   s.row[s.lane]=type;
   for(const p of s.paths)p[type]++;
   budget[type]--;
 }
 function best(type,score){
   let pick=null,max=-Infinity;
   for(const s of slots){
     if(s.row[s.lane]!=='event')continue;
     const value=score(s)+shuffle.random();
     if(value>max){max=value;pick=s}
   }
   if(!pick)return false;
   place(pick,type);return true;
 }
 // Starts merging before elites unlock need distinct prefixes.
 for(const from of links[1]){
   if(from.length>1)place(grid[1][shuffle(from)[0]],'fight');
 }
 // Cover the least served routes first. Prefer common stretches, leaving
 // the other lanes free for different risk/reward choices.
 while(paths.some(p=>p.fight<3)){
   if(!best('fight',s=>{
     const missing=s.paths.filter(p=>p.fight<3);
     if(!missing.length)return -Infinity;
     return missing.length*3-Math.abs(s.floor-(missing[0].fight===1?4:10))*.11;
   }))return false;
 }
 while(budget.fight>0){
   if(!best('fight',s=>-s.paths.length-s.row.filter(t=>t==='fight').length))return false;
 }
 // Every optional rest must be legal on both sides of every junction.
 while(budget.rest>0){
   if(!best('rest',s=>{
     if(s.floor<5||s.paths.some(p=>p.rest>=3||isStop(typeOf(p.nodes[s.floor-2]))||
         isStop(typeOf(p.nodes[s.floor]))))return -Infinity;
     return -s.row.filter(t=>t==='rest').length-Math.max(...s.paths.map(p=>p.rest));
   }))break;
 }
 // Spread elites across branches. Prefer breaking up three events and
 // avoid three consecutive elites when another placement is available.
 while(budget.elite>0){
   if(!best('elite',s=>{
     if(s.floor<4||s.floor===4&&s.paths.every(p=>typeOf(p.nodes[2])==='shop'))return -Infinity;
     const uncovered=s.paths.some(p=>!p.elite);
     let breaksRun=0,cluster=0;
     for(const {nodes} of s.paths){
       for(let i=s.floor-3;i<s.floor;i++){
         const a=typeOf(nodes[i]),b=typeOf(nodes[i+1]),c=typeOf(nodes[i+2]);
         if(a==='event'&&b===a&&c===a)breaksRun=1;
         if((a==='elite')+(b==='elite')+(c==='elite')===2)cluster=1;
       }
     }
     return 10*Number(uncovered)+6*breaksRun-3*cluster-1.3*s.paths.length-s.row.filter(t=>t==='elite').length;
   }))return false;
 }
 return paths.every(p=>p.elite>0);
}
// Count fixed encounters too. Allocate fractional seats by largest remainder,
// breaking ties with the map RNG so neither fights nor events are favored.
function balanceRooms(rows,links,shuffle,eventShops,lateRests,moreElites){
 const weights=lateRests?{fight:28,event:30,elite:20,rest:22}:{fight:30,event:30,elite:20,rest:20};
 if(moreElites){weights.fight-=10;weights.elite+=10}
 const rooms=rows.flat().filter(type=>type in weights);
 const quota={},types=shuffle(Object.keys(weights));
 let left=rooms.length;
 for(const type of types){
   quota[type]=Math.floor(rooms.length*weights[type]/100);
   left-=quota[type];
 }
 const remainder=type=>rooms.length*weights[type]%100;
 for(const type of types.sort((a,b)=>remainder(b)-remainder(a)).slice(0,left))quota[type]++;
 for(const type of rooms)quota[type]--;

 // Fill the remaining fight slots, spreading each type across floors first.
 const slots=rows.flatMap((row,index)=>row.flatMap((type,lane)=>{
   if(!index||type!=='fight')return [];
   const parents=links[index-1];
   const fork=parents[lane].some(p=>parents.some((from,i)=>i!==lane&&from.includes(p)));
   return [{row,lane,floor:index+1,fork}];
 }));
 // Free late slots for elites before allocating the remaining events.
 if(moreElites){
   for(const {row,lane} of shuffle(slots.filter(s=>s.floor<4))){
     if(quota.event<=0)break;
     row[lane]='event';quota.event--;
   }
 }
 // Place rests around the fixed shops and final rest, checking every fork and merge.
 function canRest({floor,lane}){
   const i=floor-1;
   return !links[i-1][lane].some(p=>isStop(rows[i-1][p]))&&
     !links[i].some((from,j)=>from.includes(lane)&&isStop(rows[i+1][j]));
 }
 for(const type of eventShops?['rest','elite','event']:['elite','rest','event']){
   const minFloor=type==='elite'?4:type==='rest'?(lateRests?5:3):2;
   while(quota[type]>0){
     const choices=shuffle(slots.filter(s=>s.floor>=minFloor&&s.row[s.lane]==='fight'&&
       (!eventShops||type!=='rest'||canRest(s))));
     if(!choices.length)return false;
     const score=s=>2*s.row.filter(t=>t===type).length+Number(type==='elite'&&s.fork);
     const {row,lane}=choices.sort((a,b)=>score(a)-score(b))[0];
     row[lane]=type;
     quota[type]--;
   }
 }
 return true;
}
// Compare the visible stops along all 6–8 paths, including the initial choice.
// Keep each prefix through merges so a later fork cannot hide a duplicate.
function validPaths({rows,links},uniqueRoutes,limitEvents){
 let paths=rows[0].map(type=>[type]);
 for(const [index,parents] of links.entries()){
   const row=rows[index+1];
   paths=parents.map((from,lane)=>from.flatMap(i=>paths[i].map(path=>path+'/'+row[lane])));
 }
 const routes=paths.flat();
 if(limitEvents&&routes.some(route=>route.includes('/event/event/event')))return false;
 return !uniqueRoutes||new Set(routes).size===routes.length;
}
function generateCity(shuffle,legacyReplay,sector=1,sparse=false,compact=false,uniqueRoutes=false,balancedRoutes=false,eventShops=false,lateRests=false,moreElites=false,limitEvents=false,longRoutes=false,eliteRate){
 let plan=null;
 if(sparse){
   // Keep the chosen map size when retrying a layout with invalid paths.
   let count=4+Math.floor(shuffle.random()*2),target=6+Math.floor(shuffle.random()*3),tries=0;
   do{
     if((moreElites||longRoutes)&&++tries%50===0){
       count=4+Math.floor(shuffle.random()*2);
       target=6+Math.floor(shuffle.random()*3);
     }
     plan=campaignPlan(shuffle,compact,count,target,uniqueRoutes,balancedRoutes,eventShops,lateRests,moreElites,longRoutes,eliteRate);
   }while(!plan||(uniqueRoutes||limitEvents)&&!validPaths(plan,uniqueRoutes,limitEvents));
 }
 const map=[];
 const bags={};
 function drawEncounter(kind,used){
   if(!bags[kind]?.length||plan&&bags[kind].every(id=>used.has(id))){
     const ids=enemyCatalog.flatMap((enemy,id)=>enemy.kind===kind&&(enemy.sector||1)===sector?[id]:[]);
     // Two fair draws preserve the RNG position of the original three-boss shuffle.
     if(kind==='boss'&&ids.length===4){
       const pair=shuffle([ids.slice(0,2),ids.slice(2)])[0];
       bags[kind]=shuffle(pair);
     }else bags[kind]=shuffle(ids);
   }
   const bag=bags[kind];
   let i=bag.findIndex(id=>!used.has(id)&&!previous.some(n=>n.stage===id));
   if(i<0)i=bag.findIndex(id=>!used.has(id));
   const [id]=bag.splice(Math.max(0,i),1);
   used.add(id);
   return id;
 }
 const pool=compact?[...incidents,...discoveries,...discoveries]:legacyReplay?incidents.slice(1):incidents;
 let previous=[],events=shuffle(pool);
 (plan?.rows||cityPlans).forEach((types,index)=>{
   const floor=index+1;
   const used=new Set();
   const current=(plan?types:shuffle(types)).map((type,lane)=>{
     const stage=floor===1?enemyCatalog.findIndex(e=>(e.sector||1)===sector&&e.kind==='fight'):['fight','elite','boss'].includes(type)?drawEncounter(type,used):null;
     const node={id:map.length,floor,lane,type,stage,next:[],
       y:types.length===1?50:types.length===2?30+lane*40:11+lane*39};
     if(plan&&types.length>1)node.y=10+80*lane/(types.length-1)+(shuffle.random()-.5)*(types.length>=5?3:10);
     if(type==='event'){
       if(!events.length)events=shuffle(pool);
       node.incident=events.pop();
       if(compact){
         // Roll from the shared map stream. Personal rewards never split a party.
         node.riskRoll=Math.floor(shuffle.random()*100);
         node.ambushStage=drawEncounter('fight',new Set());
       }
     }
     map.push(node);
     return node;
   });
   for(const p of previous){
     p.next=current.filter(q=>plan?plan.links[index-1][q.lane].includes(p.lane):Math.abs(q.y-p.y)<=40).map(q=>q.id);
   }
   previous=current;
 });
 return map;
}
class CityRoute{
 constructor(shuffle,legacyReplay=false){
   // Replaying pre-expansion runs requires the original number of random draws.
   if(legacyReplay)this.legacyReplay=true;
   this.map=generateCity(shuffle,legacyReplay);this.path=[];this.phase='map';
   this.relics=[];this.relicStock=[];this.drop=null;
   this.randomOrder=shuffle;
   this.gold=55;this.boost=0;this.victories=0;this.elites=0;this.note='';
 }
 enterSector(sector,shuffle){
   if(this.newRoutes&&!this.oldCity&&!this.oldSea){
     if(sector===2&&this.sector!==2){
       this.preSeaVisits=this.eventVisits||0;this.eventVisits=0;
     }else if(sector===3&&this.sector===2){
       this.eventVisits=this.oldZen?(this.eventVisits||0)+(this.preSeaVisits||0):0;
       delete this.preSeaVisits;delete this.seaFree;delete this.seaFlexible;
     }
   }
   if(sector!==this.sector)delete this.encounterBag;
   this.sector=sector;delete this.ink;
   // Older saves and replays retain their original map allocation.
   const eliteRate=this.scaledElites ? [0.15,0.20,0.20,0.25,0.25][this.ascent] ?? 0.33 : undefined;
   this.map=generateCity(shuffle,false,sector,this.newRoutes,this.compact,this.uniqueRoutes,this.balancedRoutes,this.eventShops,this.lateRests,this.ascent>=1,this.limitEvents,this.longRoutes,eliteRate);
   this.path=[];
 }
 get floorCount(){return this.map.at(-1).floor}
 get eventRisk(){
   if(!this.compact||this.sharedDie||this.owns('die'))return 0;
   return Math.min(50,(this.eventVisits||0)*10);
 }
 get node(){return this.map[this.path.at(-1)]}
 get floor(){return this.node?.floor||0}
 get zenRoute(){return this.sector===3&&this.newRoutes&&!this.oldCity&&!this.oldSea&&!this.oldZen}
 get zenCanMove(){return this.zenRoute&&this.zenFree>0&&this.floor>=6&&this.floor<this.floorCount&&(this.zenRouteRank>1||this.floor===6)}
 get seaRoute(){return this.sector===2&&this.newRoutes&&!this.oldCity&&!this.oldSea}
 get seaCanMove(){return this.seaRoute&&this.seaFree>0&&this.floor>=6&&this.floor<12&&(this.seaFlexible||this.floor===6)}
 get options(){
   if(this.labDoor||this.zenCanMove||this.seaCanMove||this.cityFree&&this.floor===6&&this.sector===1)return this.map.filter(n=>n.floor===this.floor+1).map(n=>n.id);
   return this.node?this.node.next:this.map.filter(n=>n.floor===1).map(n=>n.id);
 }
 get elite(){if(this.zenShadow||this.zen?.fighting||this.sea?.fighting)return true;if(this.city?.fighting)return this.stage!==0;return this.node?.type==='elite'}
 get first(){return this.floor===1&&!(this.sector>1)}
 owns(id){return this.relics.includes(id)}
 get dropName(){return relicCatalog[this.drop]?.name}
 cityPrice(price){return this.cityCoupon?Math.ceil(price/2):price}
 useCoupon(){if(this.cityCoupon){delete this.cityCoupon;for(const c of this.stock)c.price=c.fullPrice??c.price}}
 marketPrice(price){return this.owns('rx_coupon')?Math.round(price*.8):price}
 get giftRelicName(){return relicCatalog[this.giftRelic]?.name}
 rollAliceRelic(){
   return this.randomOrder(Object.keys(relicCatalog).filter(id=>relicCatalog[id].source==='アリス'&&!this.owns(id)))[0];
 }
 bossRelic(){
   return this.randomOrder(Object.keys(relicCatalog).filter(id=>relicCatalog[id].boss&&!this.owns(id)))[0];
 }
 relicPrice(id){
   const price=relicCatalog[id]?.price;
   if(!Number.isFinite(price))return Infinity;
   return this.cityPrice(this.marketPrice(this.oldMarket?price:Math.round(price*1.5)));
 }
 shopRelics(){
   if(this.oldMarket)return this.availableRelics().slice(0,2);
   const pool=this.availableRelics(false);
   const tiers=['common','uncommon','rare'];
   const stock=[];
   for(const tier of tiers){
     const i=pool.findIndex(id=>relicCatalog[id].rarity===tier);
     if(i>=0)stock.push(...pool.splice(i,1));
   }
   // Keep the shelves filled even if one rarity is already collected.
   return stock.concat(pool.slice(0,3-stock.length))
     .sort((a,b)=>tiers.indexOf(relicCatalog[a].rarity)-tiers.indexOf(relicCatalog[b].rarity));
 }
 availableRelics(weighted=true){
   const eligible=Object.values(relicCatalog).filter(r=>!r.starter&&(!r.pharmacy||this.vials)&&!r.boss&&!r.source&&(this.seriesRelics||r.seriesArt==null)&&(this.compact||r.atlas==null)&&(!r.owner||r.owner===this.key||this.key==='koga'&&r.id==='badge')&&!this.owns(r.id));
   const ids=this.randomOrder(eligible.map(r=>r.id));
   if(!this.compact||!weighted)return ids;
   // Weighted draws without replacement. Only the first two are offered.
   for(let i=0;i<Math.min(2,ids.length);i++){
     const roll=this.randomOrder.random();
     const rarity=roll<.55?'common':roll<.85?'uncommon':'rare';
     const pharma=this.vials&&this.randomOrder.random()<.2;
     const match=(id,k)=>k>=i&&!!relicCatalog[id].pharmacy===!!pharma;
     let j=ids.findIndex((id,k)=>match(id,k)&&relicCatalog[id].rarity===rarity);
     if(j<0&&this.vials)j=ids.findIndex(match);
     if(j>=0)[ids[i],ids[j]]=[ids[j],ids[i]];
   }
   return ids;
 }
 acquire(id){
   const r=relicCatalog[id];
   if(!r||r.starter||r.pharmacy&&!this.vials||this.owns(id)||(r.owner&&r.owner!==this.key&&!(this.key==='koga'&&r.id==='badge')))return false;
   if(r.source&&!(r.source==='アリス'&&this.phase==='alice'&&this.gifts?.includes('relic')&&id===this.giftRelic))return false;
   this.relics.push(id);
   if(r.pharmacy)this.vialAcquire(id);
   if(r.hpGain){this.max+=r.hpGain;this.hp+=r.hpGain}
   if(r.category&&this.phase==='shop'){
     for(const item of this.stock)if(!item.sold)item.id=this.offerCard(item.id);
   }
   if(id==='secondHeart'){this.max+=25;this.hp+=25}
   if(id==='purse')this.gold+=100;
   if(id==='apple'){this.max+=6;this.hp+=6}
   if(id==='kit'){this.max+=10;this.hp+=10}
   return true;
 }
 buyRelic(id){
   if(this.phase!=='shop'||!this.relicStock.includes(id))return false;
   const cost=this.relicPrice(id);
   if(this.gold<cost||!this.acquire(id))return false;
   this.seaSpent(cost);
   this.gold-=cost;this.useCoupon();
   this.shopAction='purchase';
   this.note='「'+relicCatalog[id].name+'」を入手';
   return true;
 }
 eventShopChance(node){
   if(!this.eventShops||node.type!=='event'||isStop(this.node?.type))return 0;
   return node.next.some(id=>isStop(this.map[id].type))?0:20;
 }
 visit(id){
   if(this.phase!=='map'||this.vials?.pending.length||!this.options.includes(id))return false;
   const shopChance=this.eventShopChance(this.map[id]);
   delete this.seaAward;
   if(this.zenCanMove&&(this.zenRouteRank===1||this.zenRouteRank===2&&!this.node.next.includes(id)))this.zenFree--;
   if(this.seaCanMove&&(!this.seaFlexible||!this.node.next.includes(id)))this.seaFree--;
   const destination=this.map[id];
   destination.stage=this.routeStage(destination);
   this.path.push(id);delete this.cityFree;delete this.labDoor;delete this.labDoorPaid;this.note='';
   if(this.node.type==='event'&&this.compact){
     const fight=this.node.riskRoll<this.eventRisk;
     this.eventVisits=(this.eventVisits||0)+1;
     if(fight){
       Object.assign(this.node,{stage:this.node.ambushStage,type:'fight',ambush:true});
       this.startEncounter(this.node.stage);return true;
     }
     // The top 20 rolls never overlap the 0–50% ambush chance.
     if(this.node.riskRoll>=100-shopChance)this.node.type='shop';
   }
   if(this.sector===1&&this.newRoutes&&!this.oldCity&&this.node.type==='event'){
     if(this.railwayRoute)this.railEventStart();else this.cityStart();return true;
   }
   if(this.storyRoute&&this.node.type==='event'){this.storyStart();return true}
   if(this.seaRoute&&this.node.type==='event'){this.seaStart();return true}
   if(this.zenRoute&&this.node.type==='event'){this.zenStart();return true}
   if(this.vials&&this.node.type==='event'){
     const option=(this.seed+Math.imul(31,id)+this.sector*17)>>>0;
     const places=typeof module!=='undefined'?require('./pharmacy.js').places:pharmacy.places;
     if(option%13<3)this.node.incident=places[option%13];
   }
   const {stage,type,incident}=this.node;
   if(type==='treasure'){
     const id=this.availableRelics()[0]||'kit';
     // If the entire pool has been collected, the kit still grants its instant bonus.
     if(!this.acquire(id)){this.max+=10;this.hp+=10}
     this.node.treasure=id;
     this.phase='event';
     this.choices=[{label:'宝箱を開けた',desc:'「'+relicCatalog[id].name+'」を獲得'}];
   }
   else if(type==='rest'){
     this.phase='rest';this.restUsed=null;
     if(this.owns('feather'))this.gold+=35;
     if(this.owns('kuze_repair'))this.hp=Math.min(this.max,this.hp+20);
   }
   else if(type==='shop'){
     this.phase='shop';this.removed=false;
     this.shopAction='enter';
     this.relicStock=this.shopRelics();
     const tiers=['common','common','uncommon','uncommon','rare'];
     if(!this.legacyReplay)tiers.push('sharedUncommon','sharedRare');
     this.stock=this.pickCards(tiers).map((id,i)=>({id,price:this.marketPrice([35,35,65,65,115,80,140][i]),sold:false}));
     if(this.cityCoupon)for(const item of this.stock){item.fullPrice=item.price;item.price=this.cityPrice(item.price)}
     if(this.vials)this.vialShop();
   }else if(type==='event'){
     this.phase='event';
     this.choices=incident.slice(3).map(([label,desc,change])=>{
       if(change.findRelic){
         const relic=this.availableRelics()[0];
         if(!relic)return {label:'換金する',desc:'100 G 獲得',gold:100};
         return {label,desc:'「'+relicCatalog[relic].name+'」を獲得',relic};
       }
       return {label,desc,...change,card:change.tier?this.pickCards([change.tier])[0]:null};
     });
     if(this.vials&&incident[0]==='無人の救護所')this.choices.push({label:'薬品棚を漁る',desc:'薬瓶を2本獲得',vials:2});
   }else if(type==='fight')this.startEncounter(stage);
   else this.start(stage,false);
   return true;
 }
 finishRoom(note){
   if(this.phase==='shop')delete this.cityCoupon;
   this.note=note;this.phase='map';
   if(this.childPrize&&this.storyEscort())return;
   if(this.sector===1&&this.newRoutes&&!this.oldCity&&this.floor===6&&!this.cityMet){this.cityMet=true;if(this.railwayRoute)this.railEventStart(15);else this.cityStart(12)}
   if(this.seaRoute&&this.floor===6&&!this.seaMet){this.seaMet=true;if(this.storyRoute)this.storyStart(15);else this.seaStart(11)}
   if(this.zenRoute&&this.floor===6&&!this.zenMet){this.zenMet=true;if(this.storyRoute)this.storyStart(15);else this.zenStart(11)}
   if(this.seaVaultReward&&!this.sea&&!this.zen)this.seaVault();
 }
 completeRest(action,note){
   if(this.supply==='repair'&&!this.restUsed&&
      (action!=='train'||this.hp<this.max||this.deck.some((_,i)=>this.canUpgrade(i)))){
     this.restUsed=action;this.note=note;
   }else this.finishRoom(note);
 }
 rest(action){
   if(this.phase!=='rest'||this.restUsed===action)return false;
   if(action==='sleep'){
     const n=Math.min(this.max-this.hp,Math.ceil(this.max*.35)+(this.owns('rx')?5:0));
     if(!n)return;
     if(this.owns('rx_diary'))this.vialLoot(2);
     this.hp+=n;this.completeRest('sleep','休息で HP ＋'+n);
   }else if(action==='train'){
     this.hp+=5;this.max+=5;this.completeRest('train','最大HP・現在HP ＋5');
   }
 }
 allowed(change){
   return !!change&&!change.locked&&this.gold+(change.gold||0)>=0&&this.hp+(change.hp||0)>0;
 }
 respond(i){
   if(this.phase==='event'&&this.storyEvent)return this.storyRespond(i);
   if(this.phase==='event'&&this.railEvent)return this.railEventRespond(i);
   if(this.phase==='event'&&this.zen)return this.zenRespond(i);
   if(this.phase==='event'&&this.sea)return this.seaRespond(i);
   if(this.citySwap||this.phase==='event'&&this.city)return this.cityRespond(i);
   if(this.phase!=='event')return;
   const choice=this.choices[i];
   if(!this.allowed(choice)||choice.trade)return false;
   if(choice.vials)this.vialLoot(choice.vials);
   if(choice.rare)this.vialLoot(1,2);
   if(choice.bribes)this.vials.pending.push('bribe','bribe','bribe');
   const before=this.hp;
   this.max+=choice.max||0;
   this.hp=Math.min(this.max,this.hp+(choice.max||0)+(choice.hp||0));
   this.gold+=choice.gold||0;
   this.boost+=choice.boost||0;
   if(choice.card)this.deck.push(choice.card);
   if(choice.relic)this.acquire(choice.relic);
   this.finishRoom(choice.label+'　'+(choice.hp>0?'HP ＋'+(this.hp-before):choice.desc));
 }
 buy(i){
   if(this.phase!=='shop')return;
   const item=this.stock[i];
   if(!item||item.sold||this.gold<item.price)return;
   this.seaSpent(item.price);
   this.gold-=item.price;this.useCoupon();item.sold=true;this.deck.push(item.id);
   this.shopAction='purchase';
   this.note='カードをデッキに追加しました';
 }
 remove(i){
   if(this.phase!=='shop'||this.removed||this.gold<this.removalCost||this.deck[i]==='ascentCurse'||!this.deck[i]||this.deck.length<=5)return;
   this.beforeZenRemove?.(i);
   this.seaSpent(this.removalCost);
   this.gold-=this.removalCost;this.removed=true;if(this.priority===i)delete this.priority;else if(this.priority>i)this.priority--;const [deleted]=this.deck.splice(i,1);this.note='デッキから1枚削除しました';
   this.railRefund?.(deleted);
   this.shopAction='remove';
 }
 leave(){
   if(this.phase==='shop')this.finishRoom('ショップを出た');
 }
}
if(typeof module!=='undefined')module.exports={CityRoute,cityPlans,routeTypes};

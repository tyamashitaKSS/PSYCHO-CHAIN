'use strict';
function createAlcor(heroes,cards){
 const tiers={basic:[],common:[],uncommon:[],rare:[]};
 const key=(n,fire=false)=>'al'+(fire?'F':'S')+n;
 // Number, cost, blade (negative power = block), invasion gain, flame, invasion cost.
 const pairs=[
 [-4,1,'極光斬',6,9,12,'火炎弾',8,11,15],
 [-3,1,'光刃防御',-6,-9,10,'炎壁',-8,-11,12],
 [-2,1,'閃光一閃',8,12,10,'灼熱一閃',12,17,18],
 [-1,1,'限界出力',10,14,25,'完全燃焼',16,22,25],
 [0,1,'光刃結界',-10,-14,15,'爆炎葬',16,22,18],
 [1,0,'残光',4,6,3,'火花',5,8,3],
 [2,1,'光穿',12,16,10,'焼穿',15,20,10],
 [3,1,'双閃',5,7,15,'双炎',6,8,12],
 [4,1,'静寂の刃',8,11,0,'狐火',8,11,5],
 [5,2,'過負荷斬撃',32,40,35,'紅蓮撃',30,38,30],
 [6,1,'円月光',11,14,12,'火炎波',12,15,10],
 [7,2,'光刃乱舞',6,8,25,'火炎旋風',5,7,20],
 [8,1,'受け流し',-15,-18,5,'火流し',-17,-20,8],
 [9,1,'光膜',-8,-11,3,'陽炎',-10,-14,5],
 [10,2,'極光障壁',-26,-32,25,'紅蓮障壁',-30,-36,25],
 [11,1,'刺突',12,16,18,'炎の衣',-13,-17,12],
 [16,1,'縫い止め',17,21,3,'残火',16,20,3],
 [17,2,'断光',20,26,12,'焼断',28,35,18],
 [18,1,'返し刃',8,12,-15,'逆巻く火',10,14,5],
 [19,1,'閃光弾',16,20,30,'散華',17,21,30],
 [20,2,'三日月',9,12,18,'火の粉',3,4,10],
 [21,1,'薄明',-13,-16,0,'灯明',-14,-18,3],
 [22,1,'緊急遮断',-20,-24,50,'排熱壁',-23,-27,50],
 [23,1,'死角',11,15,5,'灰の幕',-6,-8,10],
 [24,1,'反射膜',-17,-21,20,'火走り',18,22,8],
 [31,2,'絶影',24,30,10,'白焔',36,44,5],
 [32,2,'光輪',14,18,0,'火砕流',18,22,25],
 [33,2,'光の残像',-18,-24,-10,'不知火',-20,-26,8],
 [34,1,'封光',-12,-16,50,'紅蓮抜刀',18,24,50],
 [35,1,'影縫い',10,14,5,'火渡り',0,0,3],
 // Alcor wields one sword. Multi-hit attacks are successive swings of that blade.
 [42,1,'光刃循環',7,9,0,'火輪返し',9,11,15],
 [44,1,'臨界連刃',8,10,5,'焔返し',9,11,25]
 ];
 function register(n,fire,u,name,cost,desc,data){
   const base=key(n,fire),id=base+(u?'+':''),rarity=n<=0?'basic':n<=15||n===41||n===42?'common':n<=30||n===43||n===44?'uncommon':'rare';
   if(!u&&!fire)tiers[rarity].push(base);
   cards[id]={owner:'alcor',id,n,name:name+(u?'＋':''),cost,desc,rarity,art:0,artIndex:tiers[rarity].indexOf(key(n)),
     type:'スキル',targetMode:'self',target:false,...data,...(u?{base}:{upgrade:id+'+'})};
 }
 for(const [n,cost,s,a,b,h,f,x,y,cool] of pairs)for(const fire of [false,true])for(const u of [0,1]){
   const value=fire?(u?y:x):(u?b:a),delta=fire?-cool:h;
   const crit=fire?0:({[-2]:u?22:16,1:u?12:8,9:u?16:12,17:u?50:40,21:u?24:19,23:u?22:16}[n]||0);
   const area=[6,7,19,32].includes(n)||fire&&n===24;
   const hits=n===42||n===44?(fire?(n===42?1:3):2):n===3?2:n===7||n===20&&!fire?3:1;
   const extra=(fire?{42:(5+2*u)+'ブロック',16:'弱体'+(1+u),18:'1枚捨てて1枚引く',20:'手札の灰燼＋2回',21:'1枚引く',
     23:'＋手札の灰燼×'+(2+u)+'。1枚引く',32:'＋手札の灰燼×'+(2+u),33:'最大'+(2+u)+'枚捨て、同数引く',
     34:'手札の極光剣−1コスト（今ターン）',35:(2+u)+'枚引く。次の炎技−1コスト（今ターン）'}:
     {42:'臨界で'+(6+3*u)+'ブロック',44:'臨界で計4回',16:'臨界で弱体'+(2+u),18:'臨界で1枚引く',24:'2枚引く',31:'臨界で2回',32:'臨界で追加全体'+(8+2*u),33:'臨界で次ターンも'+(12+4*u)+'ブロック',35:'脱力'+(2+u)})[n]||
     (crit?'臨界で'+crit:n===8?'2枚引く':n===4?'1枚引く':n===19?(fire?'全体に弱体2':'全体に脱力2'):'');
   const desc=(area?'全体':'')+(value<0?-value+'ブロック':value?value+'ダメージ':'')+(hits>1?'×'+hits:'')+
     (extra?(value?'。':'')+extra:'')+(n===9?'。捨て札の1枚を山札の上へ':'')+'。侵蝕率'+(delta>=0?'＋':'')+delta+'%';
   register(n,fire,u,fire?f:s,cost,desc,{fire,value,crit,delta,hits,critical:extra.includes('臨界'),
     type:value>0?'攻撃':'スキル',targetMode:area?'area':value>0?'single':'self',target:!area&&value>0,
     pair:key(n,!fire)+(u?'+':''),pick:n===9?'topdeck':fire&&n===18?'reverse':fire&&n===33?'exchange':undefined});
 }
 for(const u of [0,1])for(const [n,name,cost,desc,pick] of [
   [12,'精密制御',0,'侵蝕率−15%。1枚引く。'+(u?'4ブロック。':'')],
   [13,'瞬身',1,(5+3*u)+'ブロック。2枚引いて1枚捨てる。','dash'],
   [14,'限界制御',1,(13+3*u)+'ブロック。臨界なら次の剣技のコスト−1（持ち越し）。'],
   [15,'灰の外套',1,(7+2*u)+'＋手札の灰燼×'+(3+u)+'ブロック。'],
   [25,'出力固定',0,'今ターン侵蝕率の上限99%。'+(1+u)+'枚引く。'],
   [26,'灰拾い',0,'捨て札の灰燼を最大'+(2+u)+'枚回収。1枚につき5ブロック。'],
   [27,'燃料転化',0,'手札1枚を廃棄。エネルギー＋1。'+(1+u)+'枚引く。','fuel'],
   [28,'点火準備',1-u,'山札の剣技・炎技か、山札・捨て札・廃棄札の極光剣を手札へ。今ターンそのコスト−1。','ignite'],
   [29,'燻り',1,(u?18:14)+'ブロック。カードを1枚廃棄するたびに'+(u?6:5)+'ブロック。'],
   [30,'余炎',1,'カードを1枚廃棄するたびに敵全体'+(u?15:12)+'ダメージ。'],
   [36,'灰葬',0,'手札を好きな枚数廃棄。1枚につき全体'+(10+4*u)+'ダメージ。自身を廃棄。','bury'],
   [37,'極光制御',1-u,'臨界時の侵蝕率の上昇を10軽減（最低0）。'],
   [38,'炎心',2,'炎技ごとに'+(4+2*u)+'ブロック。'],
   [39,'炎天',2-u,'毎ターン最初の炎技を2回発動。重ねると対象枚数＋1。使用直後から有効。'],
   [40,'灰燼炉',2-u,'毎ターン最初の廃棄時、エネルギー＋1。1枚引く。']
 ])register(n,false,u,name,cost,desc,{pick,type:n===36?'攻撃':n===29||n===30||n>=37?'パワー':'スキル',exile:[25,28,36].includes(n)});
 for(const u of [0,1]){
   register(41,false,u,'臨界起動',0,'侵蝕率＋'+(20+10*u)+'%。臨界または炎技なら代わりに'+(1+u)+'枚引く。',{});
   register(43,false,u,'出力増幅',1,'筋力＋'+(2+u)+'。臨界なら代わりに＋'+(5+u)+'。2枚引く。廃棄。',{exile:true});
   register(45,false,u,'永久臨界',2-u,'2枚引く。臨界時、剣技による侵蝕率の上昇を5軽減（最低0）。自ターン終了時に臨界なら、次ターンにエネルギー＋1、追加で1枚引く。',{type:'パワー'});
   register(46,false,u,'超臨界',1,'筋力＋'+(2+u)+'。自ターン終了時に臨界ならさらに筋力＋'+(2+u)+'。',{type:'パワー'});
 }
 const ash='alAsh',inferno='alInferno';
 cards[ash]={id:ash,name:'灰燼',owner:'alcor',art:0,rarity:'basic',cost:0,type:'状態異常',targetMode:'self',keep:true,desc:'使用不可。保留。侵蝕率100%で極光剣に統合。'};
 // Numbered IDs are only used when loading a pre-growth save.
 const infernoId=n=>n>=6?inferno:inferno+n;
 for(let n=1;n<=6;n++){
   const id=infernoId(n);
   cards[id]={id,name:'極光剣',owner:'alcor',art:0,rarity:'rare',cost:2,type:'攻撃',target:true,targetMode:'single',
     keep:true,fused:n,desc:'保留。侵蝕率100%到達時、山札・捨て札・廃棄札から手札に戻る。手札が満杯なら捨て札へ。炎技と臨界中の剣技で成長。灰燼覚醒で強化。使用後も威力を維持。'};
 }
 heroes.alcor={name:'アルコル',kana:'ALCOR',skill:'極光剣＆侵蝕炎',max:70,color:'#ff8536',
   hint:'毎ターン最初の炎技で1枚引く。剣技は侵蝕率で強化、炎技は威力2倍。100%で灰燼を極光剣に変えて炎技へ。0%で剣技に復帰。',
   initial:[-4,-4,-4,-4,-3,-3,-3,-2,-1,0].map(n=>key(n)),opening:[-1,0,-3].map(n=>key(n)),
   tiers,pool:[...tiers.common,...tiers.uncommon,...tiers.rare],rares:tiers.rare,labels:['転換回数','極光剣使用']};
 const fresh=()=>({sword:null,fire:false,invasion:0,ashCount:0,pending:[],exhausts:0,bank:0,doubles:0,kindled:false,spent:false,lock:false,bladeOff:0,fireOff:0});
 const count=g=>g.hand.filter(id=>id===ash).length;
 const criticalStart=60;
 const critical=g=>!!g?.alcor&&!g.alcor.fire&&g.alcor.invasion>=criticalStart&&g.alcor.invasion<100;
 const power=(g,n,v=1,plus=v)=>(g.activePowers||[]).reduce((sum,id)=>sum+(
   id===key(n)?v:id===key(n)+'+'?plus:0),0);
 const all=(g,n,scaled=false)=>{if(n)for(const e of g.enemies)g.hurt(e,n,false,'attack',scaled)};
 function form(g,id){
   const c=cards[id];
   return c?.pair&&c.fire!==g.alcor.fire?c.pair:id;
 }
 function invasionDelta(g,c){
   if(c.n===12)return -15;
   if(!c.fire&&g.awake==='alcor0'&&!g.alcor.swordUsed&&c.delta>0)return 0;
   if(c.fire&&g.awake==='alcor1'&&!g.alcor.flameUsed)return Math.trunc(c.delta/2);
   if(!c.fire&&critical(g)&&c.delta>0){
     return Math.max(0,c.delta-power(g,37,10)-power(g,45,5));
   }
   return c.delta;
 }
 function nextInvasion(a,delta){
   return Math.max(0,Math.min(a.lock&&!a.fire?99:100,a.invasion+delta));
 }
 function shiftLabel(g,c){
   if(!g.alcor||c.owner!=='alcor'||(!c.pair&&c.n!==12))return '';
   const next=nextInvasion(g.alcor,invasionDelta(g,c));
   if(g.alcor.fire)return next===0?'再起動':'';
   return next===100?'炎技へ':next>=criticalStart&&!critical(g)?'臨界へ':'';
 }
 function begin(g){
   Object.assign(g.alcor,{swordUsed:false,flameUsed:false,accelerated:false,reps:g.activePowers.filter(k=>cards[k].n===39).map(k=>cards[k].base?2:1),doubles:power(g,39),kindled:false,spent:false,lock:false,fireOff:0});
 }
 function grow(g){
   const sword=g.alcor.sword;
   if(!sword){if(critical(g))g.alcor.bank++;return}
   sword.level++;
   const before=sword.damage;
   sword.damage+=2*sword.ashes;
   g.events.push([-1,sword.level,'swordGrowth',sword.damage]);
   if(before<90&&sword.damage>=90)g.events.push([-1,'白熱','swordHeat']);
 }
 function change(g,delta){
   const a=g.alcor,was=critical(g),previous=a.invasion;
   a.invasion=nextInvasion(a,delta);
   if(!a.fire){
     const spawned=[];
     const discardStart=g.discard.length;
     // Each threshold pays out once per ascent, even after controlled cooling.
     while(a.ashCount<6&&(a.ashCount+1)*15<=a.invasion){
       a.ashCount++;
       g.give(ash);
       spawned.push(g.discard.length>discardStart?null:g.handKeys.at(-1));
     }
     if(a.invasion===100)awaken(g,discardStart);
     else if(spawned.length)g.events.push([-1,'灰燼','ashBirth',spawned]);
   }else if(!a.invasion)a.ashCount=0;
   else if(previous<100&&a.invasion===100&&a.sword)recallSword(g);
   if(a.fire?a.invasion>0:a.invasion<100){
     if(!was&&critical(g))g.events.push([-1,'臨界','alcor']);
     return false;
   }

   a.fire=!a.fire;const bonus=g.defensePower('相転移障壁',22,28);if(bonus)g.gainBlock(bonus);
   for(const pile of [g.hand,g.draw,g.discard,g.prepared])for(let i=0;i<pile.length;i++)pile[i]=form(g,pile[i]);
   if(a.fire&&g.awake==='alcor1'&&!a.accelerated){
     a.accelerated=true;g.energy+=2;g.take(2,'card');
   }
   g.stats.switches++;
   g.events.push([-1,a.fire?'オーバーヒート':'再起動','alcor']);
   return true;
 }
 function remove(g,index){
   g.handKeys.splice(index,1);
   g.discounts.splice(index,1);
   return g.hand.splice(index,1)[0];
 }
 function recallSword(g){
   for(const pile of [g.draw,g.discard,g.gone,g.prepared]){
     const index=pile.indexOf(inferno);
     if(index>=0)pile.splice(index,1);
   }
   if(!g.hand.includes(inferno))g.give(inferno);
 }
 function migrate(g){
   const a=g.alcor;
   if(!a)return;
   a.exhausts??=0;
   if(a.bank==null){
     Object.assign(a,{bank:0,doubles:power(g,39),kindled:false,spent:false,bladeOff:0,fireOff:a.fireOff||0});
     delete a.exchange;
   }
   if(!('heat' in a))return migrateSword(g);
   // In old saves heat already represented progress towards the next switch.
   a.invasion=a.heat;
   const piles=[g.hand,g.draw,g.discard,g.prepared].filter(Boolean);
   const existing=piles.slice(0,3).flat().filter(id=>id===ash).length;
   a.ashCount=a.fire?6:Math.min(6,Math.max(existing,Math.floor(a.invasion/15)));
   const id=infernoId(Math.max(1,Math.round(a.damage/20)));
   for(const pile of piles)for(let i=0;i<pile.length;i++)if(pile[i]===inferno)pile[i]=id;
   a.pending=a.pending?[id]:[];
   delete a.heat;delete a.damage;
   migrateSword(g);
 }
 // Older runs can contain several fixed-power cards. Preserve their combined value.
 function migrateSword(g){
   const a=g.alcor;
   // Older saves queued the sword when the hand was full.
   if(a.pending?.length)g.discard.push(...a.pending.splice(0));
   if('sword' in a)return;
   a.sword=null;
   a.pending??=[];
   for(const pile of [g.hand,g.draw,g.discard,g.gone]){
     if(!pile)continue;
     for(let i=0;i<pile.length;i++){
       const n=cards[pile[i]]?.fused;
       if(!n)continue;
       if(!a.sword){
         a.sword={ashes:n,level:0,damage:n*10};
         pile[i]=inferno;
       }else{
         a.sword.ashes+=n;
         a.sword.damage+=n*10;
         if(pile===g.hand)remove(g,i);
         else pile.splice(i,1);
         i--;
       }
     }
   }
   if(g.prepared?.length)g.prepared=g.draw.slice(-Math.min(g.prepared.length,g.draw.length));
 }
 function awaken(g,discardStart){
   const a=g.alcor;
   a.awakenedTurn??=g.turn;
   const origins=[];
   for(const pile of [g.hand,g.draw,g.discard]){
     for(let j=pile.length-1;j>=0;j--)if(pile[j]===ash){
       origins.push(pile===g.hand?g.handKeys[j]:pile===g.draw?'draw':j>=discardStart?'new':'discard');
       if(pile===g.hand)remove(g,j);
       else pile.splice(j,1);
       g.exhaust(ash);
     }
   }
   g.prepared=g.prepared.filter(id=>id!==ash);
   const added=origins.length,existing=!!a.sword,before=a.sword?.damage||0;
   if(!added&&!existing)return;
   if(!existing){
     a.sword={ashes:0,damage:2*added*a.bank,level:a.bank};
     a.bank=0;
   }
   a.sword.ashes+=added;
   a.sword.damage+=(g.awake==='alcor2'?11:3)*added;
   if(before<90&&a.sword.damage>=90)g.events.push([-1,'白熱','swordHeat']);
   recallSword(g);
   if(!added)return;
   const slot=g.handKeys[g.hand.indexOf(inferno)]??null;
   g.events.push([-1,'灰燼覚醒','alcor',{origins,id:inferno,slot,existing}]);
 }
 const boosted=(g,n)=>Math.floor(n*(100+g.alcor.invasion)/100*(g.awake==='alcor0'&&critical(g)?1.5:1));
 function value(g,c){
   if(c.fused)return g.alcor.sword?.damage??c.fused*3;
   const base=!c.fire&&critical(g)&&c.crit?c.crit:Math.abs(c.value);
   const adjusted=base+(c.fire&&[23,32].includes(c.n)?count(g)*(c.base?3:2):0);
   return c.value>0?(c.fire?(g.awake==='alcor1'?3:2)*adjusted:boosted(g,adjusted)):adjusted;
 }
 function play(g,c,e,selected,paired=false){
   const a=g.alcor,n=c.n,u=Number(!!c.base),draw=k=>g.take(k,'card');
   if(c.fused){
     g.events.push([e.i,'極光剣','alcor']);
     g.stats.infernos++;
     g.hurt(e,value(g,c));
     if(g.awake==='alcor2')g.generate(ash,2);
     return;
   }
   if(c.pair){
     const hot=!c.fire&&critical(g),repeat=c.fire&&a.doubles>0;
     if(!paired){
       if(c.fire)a.fireOff=0;else a.bladeOff=0;
     }
     if(repeat)a.doubles--;
     const hits=c.fire&&n===20?count(g)+2:hot&&n===31?2:hot&&n===44?4:c.hits;
     const v=value(g,c);
     // Replay the effect only. Payment, selection and form changes belong to the card.
     const copies=repeat?1+(a.reps?.shift()||1):1;for(let copy=0;copy<copies;copy++){
       if(c.value<0)g.gainBlock(v);
       if(n===42&&(c.fire||hot))g.gainBlock(c.fire?5+2*u:6+3*u);
       if(c.value>0)for(let j=0;j<hits;j++){
         if(c.target)g.hurt(e,v+g.strength,false,'attack',true);
         else all(g,v+g.strength,true);
       }
       if(n===19)for(const enemy of g.enemies)if(enemy.hp)g.debuff(enemy,c.fire?'weak':'down',2);
       if(n===16&&(hot||c.fire))g.debuff(e,'weak',(hot?2:1)+u);
       if(n===35&&!c.fire)g.debuff(e,'down',2+u);
       if(n===8||n===24&&!c.fire)draw(2);
       else if(n===4||n===18&&hot||c.fire&&[21,23].includes(n))draw(1);
       if(hot&&n===32)all(g,boosted(g,8+2*u)+g.strength,true);
       if(hot&&n===33)g.nextShield+=g.blockGain(12+4*u);
       if(c.fire&&n===35){draw(2+u);a.fireOff++}
       if(c.fire&&n===34){
         const slot=g.hand.indexOf(inferno);
         if(slot>=0)g.discounts[slot]=(g.discounts[slot]||0)+1;
       }
       if(c.fire||hot)grow(g);
     }
     if(c.fire){
       const shield=power(g,38,4,6);
       if(shield)g.gainBlock(shield);
       if(!a.kindled&&g.owns('starter_alcor')){a.kindled=true;draw(1)}
     }
     // Resolve both against the same form. Only the card played shifts invasion.
     if(!paired){
       const delta=invasionDelta(g,c);
       if(g.bossPower==='APOCALYPSE'){
         g.pulse('APOCALYPSE');
         play(g,cards[c.pair],e.hp?e:g.enemies.find(x=>x.hp)||e,selected,true);
       }
       change(g,delta);
     }
     if(c.fire)a.flameUsed=true;else a.swordUsed=true;
     return;
   }
   switch(n){
     case 41:if(a.fire||critical(g))draw(1+u);else change(g,20+10*u);break;
     case 43:g.strength+=(critical(g)?5:2)+u;draw(2);break;
     case 45:draw(2);break;
     case 46:g.strength+=2+u;g.events.push([-1,'筋力＋'+(2+u),'strength']);break;
     case 81:g.gainBlock(c.tune.block+Math.floor(a.invasion/10));break;
     case 82:g.gainBlock(5+3*u);change(g,-10);break;
     case 12: change(g,invasionDelta(g,c));draw(1);if(u)g.gainBlock(4);break;
     case 13:g.gainBlock(5+3*u);break;
     case 14:g.gainBlock(13+3*u);if(critical(g))a.bladeOff++;break;
     case 39:a.doubles++;(a.reps??=[]).push(1+u);break;
     case 15:g.gainBlock(7+2*u+count(g)*(3+u));break;
     case 25:a.lock=true;change(g,30);draw(2+u);break;
     case 26:g.gainBlock(10+2*u+(3+u)*[...g.draw,...g.discard,...g.gone].filter(k=>k===ash).length);break;
     case 27:g.energy++;draw(1+u);break;
     case 29:g.gainBlock(u?18:14);break;
     case 36:
       for(const slot of selected)all(g,7+2*u);
       break;
   }
 }
 return {change,fresh,begin,migrate,boosted,invasionDelta,criticalStart,critical,shiftLabel,form,play,value,ash,inferno,
   endCritical(g){
     const extra=power(g,45),strength=power(g,46,2,3);
     if(extra){g.debt-=extra;g.drawDebt-=extra;g.pulse(key(45))}
     if(strength){g.strength+=strength;g.pulse(key(46));g.events.push([-1,'筋力＋'+strength,'strength'])}
   },
   exhausted(g,start){
     const total=g.alcor.exhausts-start;
     if(total<=0)return;
     const shield=power(g,29,5,6),damage=power(g,30,12,15);
     for(let i=0;i<total;i++){
       if(shield)g.gainBlock(shield);
       all(g,damage);
     }
     if(!g.alcor.spent){
       g.alcor.spent=true;
       const furnaces=power(g,40);
       if(furnaces){g.energy+=furnaces;g.take(furnaces,'card')}
     }
   }};
}
if(typeof module!=='undefined')module.exports=createAlcor;

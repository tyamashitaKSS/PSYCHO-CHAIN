'use strict';
// A style has a separate save/reward key, but does not add another roster slot.
function createYato(heroes,cards,city){
 const tiers={basic:[],common:[],uncommon:[],rare:[]};
 const hero={name:'月城 夜刀（アナザー）',selectionName:'月城 夜刀',kana:heroes.eye.kana,
   skill:'雪月花と魔眼',max:70,color:'#ffc6db',labels:['開眼回数','奥義使用数'],
   hint:'雪はブロック、月はドロー、花は初撃強化。各ターン、後で開く魔眼ほど強力。同じ印3個か雪月花で奥義。各3個と剣技4種類で九重雪月花。返し刃はタップで表裏を選択。',
   initial:'yaSlash yaSlash yaSlash yaSplit yaCoat yaCoat yaCoat yaGuard yaArc yaWave'.split(' '),
   opening:[],tiers,rares:tiers.rare};
 Object.defineProperty(heroes,'yato',{value:hero});
 // Code, face name, ordered marks, cost, type, base (upgraded) effect, illustration.
 const rows=[
   ['Slash','花斬','花',1,'攻撃','6（9）ダメージ。',0],
   ['Split','雪割','雪',1,'攻撃','5（8）ダメージ。',1],
   ['Splitb','花裂','花',1,'攻撃','5（8）ダメージ。',2],
   ['Coat','雪衣','雪',1,'スキル','5（8）ブロック。',3],
   ['Guard','月鏡','月',0,'スキル','2（4）ブロック。',4],
   ['Arc','弧月','月',1,'攻撃','4（6）ダメージ。2（4）ブロック。',5],
   ['Wave','水月','月雪',2,'攻撃','6（9）ダメージ。6（9）ブロック。',6],
   ['Waveb','雪月','雪月',2,'攻撃','4（7）ダメージ。8（11）ブロック。',7],
   ['Forge','雪華','雪',1,'攻撃','残心の先頭を写す。8（12）ダメージ。',14],
   ['Forgeb','花吹雪','花',1,'攻撃','残心の末尾を写す。8（12）ダメージ。',15],
   ["C01","雪垣","雪",1,"スキル","8（11）ブロック。",16],
   ["C02","粉雪","雪",1,"スキル","残心に雪があれば0コスト。7（10）ブロック。",17],
   ["C03","霜払い","雪",1,"攻撃","6（9）ダメージにブロックの半分を加算（切り捨て、最大5）。脱力1。",18],
   ["C04","雪待ち","雪",1,"スキル","6（9）ブロック。残心に雪があれば追加で4ブロック。",19],
   ["C04b","月待ち","月",1,"スキル","4（7）ブロック。残心に月があれば1枚引く。",20],
   ["C05","月渡り","月",1,"攻撃","6（9）ダメージ。1枚引く。次の自ターンに同じ敵へ4ダメージの追撃。",21],
   ["C06","宵の帳","月",1,"スキル","6（9）ブロック。手札を1枚選んで保留する。",22],
   ["C07","薄月","月",1,"攻撃","残心に月があれば0コスト。3（5）ダメージ。月が開眼済みなら追加で3ダメージ。",23],
   ["C08","月輪","月",1,"攻撃","7（10）ダメージ。3ブロック。",24],
   ["C08b","花輪","花",1,"攻撃","敵全体に5（7）ダメージ。",25],
   ["C09","一輪刺し","花",1,"攻撃","11（15）ダメージ。",26],
   ["C10","花鋏","花",1,"攻撃","4（6）ダメージを2回。花が開眼済みなら3回。",27],
   ["C11","花霞","花",1,"攻撃","敵全体に6（9）ダメージ。",28],
   ["C12","散り際","花",1,"攻撃","残心に花があれば0コスト。4（6）ダメージ。このターンに奥義を使用済みなら追加で4ダメージ。",29],
   ["C13","紅梅","花",1,"攻撃","8（11）ダメージ。残心に花があれば追加で4ダメージ。",30],
   ["C13b","白梅","雪",1,"スキル","7（10）ブロック。",31],
   ["C14","雪明かり","雪月",2,"スキル","13（17）ブロック。手札を1枚選んで保留する。",32],
   ["C15","月白","月雪",2,"攻撃","11（15）ダメージ。対象に脱力1。",33],
   ["C16","雪椿","雪花",2,"攻撃","12（16）ダメージ。6ブロック。",34],
   ["C17","花冷え","花雪",2,"攻撃","敵全体に6（8）ダメージ。7ブロック。",35],
   ["C18","月見草","月花",2,"攻撃","13（17）ダメージ。1枚引く。",36],
   ["C19","花曇り","花月",2,"攻撃","7（9）ダメージを2回。次の自ターン開始時に1枚多く引く。",37],
   ["C20","返り花","花花",2,"攻撃","保留。10（14）ダメージ。このターン使用した雪崩・月影1種類につきコスト−1。",76],
   ["U01","雪解け","雪",1,"スキル","敵1体の現在のブロックを0にする。自分は4（7）ブロック。雪が第一開眼なら雪の印をもう1個得る（残心に含めない）。",38],
   ["U02","月の栞","月",1,"スキル","2（3）枚引く。引いた中から1枚まで選んで保留する。月が第一開眼なら月の印をもう1個得る（残心に含めない）。",39],
   ["U03","花穿ち","花",1,"攻撃","7（10）ダメージ。その後、弱体1。花が第一開眼なら花の印をもう1個得る（残心に含めない）。",40],
   ["U04","鏡の月","月",1,"パワー","各ターン最初の返し刃で、表なら5（8）ブロック、裏なら1枚引く。",41],
   ["U05","雪夜行","雪月",2,"スキル","12（16）ブロック。次の自ターンに追加で1枚引く。",42],
   ["U05b","月夜行","月雪",2,"スキル","今7（10）ブロック。次の自ターン開始時にも7（10）ブロック。",43],
   ["U06","月冴ゆ","月雪",2,"攻撃","14（18）ダメージ。今回、雪が第三開眼なら追加で7ブロック。",44],
   ["U07","六花斬","雪花",2,"攻撃","9（13）ダメージ。自分のブロック値を最大10まで加算。",45],
   ["U07b","落花の構え","花雪",2,"攻撃","8（11）ダメージ。11（14）ブロック。",46],
   ["U08","花散らし","花雪",2,"攻撃","敵全体に8（11）ダメージ。その後、敵全体に脱力1。",47],
   ["U09","月下美人","月花",2,"攻撃","16（21）ダメージ。今回、花が第三開眼なら1枚引く。",48],
   ["U09b","花明かり","花月",2,"攻撃","敵全体に8（11）ダメージ。手札を1枚選んで保留する。",49],
   ["U10","花筏","花月",2,"攻撃","6（8）ダメージを2回。このターンに奥義を使用済みなら3回。",50],
   ["U11","月の雫","月雪",2,"スキル","9（12）ブロック。手札の剣技1枚のコストをこのターンだけ1下げる。廃棄。",51],
   ["U12","雪中梅","雪花",2,"攻撃","敵全体に14（18）ダメージ。命中した敵1体につき3ブロック。",52],
   ["U13","花と月の契り","花月",2,"攻撃","13（17）ダメージ。残心に月と花があれば、次の自ターンにエネルギー＋1。",53],
   ["U14","雪重ね","雪雪",2,"スキル","13（17）ブロック。",54],
   ["U14b","月重ね","月月",2,"スキル","6（9）ブロック。1枚引く。",55],
   ["U15","深雪","雪雪",2,"攻撃","残心の先頭が雪なら1コスト。16（21）ダメージ。雪4個以上でブロックの半分、さらに残心に雪2個なら全量を加算（切り捨て、最大20）。その後13（17）ブロック。",56],
   ["U16","二夜月","月月",2,"攻撃","残心の先頭が月なら1コスト。13（17）ダメージ。次の自ターンに同じ敵へ7ダメージの追撃。月4個以上で14、さらに残心に月2個なら21。",57],
   ["U17","月の舟","月月",2,"スキル","15（19）ブロック。手札を2枚まで選んで保留する。",58],
   ["U18","八重桜","花花",2,"攻撃","7（9）ダメージを2回。花4個目から1個ごとに＋1回。花4個以上で残心に花2個ならさらに＋1回。最大5回。",59],
   ["U18b","八重雪","雪雪",2,"スキル","今9（12）ブロック。次の自ターン開始時に5ブロック。",60],
   ["U19","落英","花花",2,"攻撃","残心の先頭が花なら1コスト。敵全体に8（11）ダメージ。花が開眼済みなら追加で各4ダメージ。",61],
   ["U20","三光の巡り","月",1,"パワー","印が4個になった時、その1個を3個未満の別の印に移せる。毎ターン、発動中の枚数分まで。",77],
   ["R10","冬ノ景・雪化粧","月花雪",3,"攻撃","残心の先頭が月なら0コスト。単体14（19）ダメージ。秘剣の使用前は今13（17）ブロック。使用後は次の自ターン開始時に18（22）ブロック。",62],
   ["R11","秋ノ景・月天心","花雪月",3,"攻撃","残心の先頭が花なら0コスト。敵全体に9（13）ダメージ。秘剣の使用前は山札から基本1コスト以下の剣技を1枚選び、このターンだけ0コストで手札へ。使用後は山札から基本2コスト以下の剣技を1枚選び、次の自ターンに0コストで手札へ。",63],
   ["R12","春ノ景・花時雨","雪月花",3,"攻撃","残心の先頭が雪なら0コスト。単体8（10）ダメージを2回。秘剣の使用前は同じ敵にもう1回、8（10）ダメージ。使用後は次の自ターン開始時に敵全体へ12（15）ダメージ。",64],
   ["R01","常雪の構え","雪",2,"パワー","雪のみの剣技で各敵への初撃に現在のブロックの半分を加算する（切り捨て、最大10）。",65],
   ["R02","月の導き","月",2,"パワー","毎ターン最初に月のみの剣技で追撃を予約したとき、同じ敵に8ダメージの追撃をもう1発予約する。",66],
   ["R03","彼岸桜","花",1,"攻撃","対象に予約済みの追撃をすべて今すぐ解決し、続けて同じ敵に15（20）ダメージ。解決した分は翌ターンに残らない。",67],
   ["R04","雪月の鏡","雪月",2,"スキル","10（14）ブロック。このターン次に使う単属性剣技の先頭に雪を加える。",68],
   ["R04b","月雪の鏡","月雪",2,"スキル","10（14）ブロック。このターン次に使う単属性剣技の末尾に月を加える。",69],
   ["R05","雪間の花","花雪",2,"攻撃","敵全体に8（11）ダメージ。使用直前に攻撃を予告していた敵には脱力1、それ以外には弱体1を付与する。",70],
   ["R06","月華一閃","月花",2,"攻撃","単体15（20）ダメージ。この札で第三開眼したら、最初に開いた魔眼の印をもう1個得る。追加分は奥義の累計だけに加え、残心や再開眼には使わない。",71],
   ["R07","万年雪","雪雪",2,"攻撃","敵全体に12（18）ダメージ。ブロック（最大30（35））の1倍を加算する。雪4個以上で1.5倍、さらに残心に雪2個なら2倍。端数切り捨て。ブロックは消費しない。",72],
   ["R08","月に叢雲","月月",2,"攻撃","単体に12（16）ダメージ。次の自ターンに同じ敵へ1発＋予約済みの追撃数だけ追撃（最大4発）。1発8（10）ダメージ。月4個以上で10（12）、さらに残心に月2個なら12（14）。",73],
   ["R08b","花に風","花花",2,"攻撃","敵全体に6（9）ダメージ。この後、同じターンに乱れ桜を撃ち終えたとき、生きている敵が1体だけなら、その敵に追加で10ダメージを2回。",74],
   ["R09","狂い咲き","花花",2,"攻撃","単体に花の印の数だけ6（8）ダメージ。花4個以上で残心に花2個なら＋2回。最低3回、最大8回。",75],
   ["R13","映し花","花",1,"攻撃","11（15）ダメージ。手札の別の剣技1枚の先頭の印を1個、奥義の累計に加える。今ターン秘剣を使用済みなら先頭から最大2個。",78],
   ["R13b","映し雪","雪",1,"スキル","9（13）ブロック。手札の別の剣技1枚の末尾の印を1個、奥義の累計に加える。今ターン秘剣を使用済みなら末尾から最大2個。",79],
   ["R14","花盛り","花",1,"パワー","花のみの剣技で連撃するとき、攻撃回数＋1。花4個以上なら＋2。剣技の上限を超えて加算する。",80]
 ];
 const area='C08b C11 C17 U08 U09b U12 U19 R05 R07 R08b R11'.split(' ');
 const faces={};
 for(const [code,name,marks,cost,type,text,art] of rows){
   const root=code.replace(/b$/,''),base=root==='Forge'?'amane_yaSplit':'ya'+root;
   const rarity=({C:'common',U:'uncommon',R:'rare'})[/^[CUR]\d/.test(root)?root[0]:'']||'basic';
   const targetMode=area.includes(code)?'area':type==='攻撃'||code==='U01'?'single':'self';
   if(code===root&&root!=='Forge')tiers[rarity].push(base);
   for(const up of [false,true]){
     const id=base+(up?'+':''),values=[];
     const desc=text.replace(/(\d+)（(\d+)）/g,(_,a,b)=>{const v=Number(up?b:a);values.push(v);return v});
     const energy=up&&['R01','R02','R14'].includes(code)?cost-1:cost;
     const face={id,name:name+(up?'＋':''),marks,attribute:marks,code,cost:energy,desc,type,art,values,rarity,owner:'yato',
       targetMode,target:targetMode==='single',exile:code==='U11',tune:{cost:energy},...(up?{base}:{upgrade:base+'+'})};
     if(code==='C20')face.keep=true;
     if(code==='U20'&&up)face.desc+='使用時に1枚引く。';
     (faces[id]??=[]).push(face);
     if(code===root)cards[id]=face;
   }
 }
 hero.pool=[...tiers.common,...tiers.uncommon,...tiers.rare];
 for(const [id,pair] of Object.entries(faces)){
   if(pair.length!==2)continue;
   for(const [side,c] of pair.entries()){
     c.flip=true;c.side=side;
     const echo='yaEcho'+c.code+(c.base?'+':'');
     cards[echo]={...c,id:echo,flip:false,echo:true,cost:Math.max(0,c.cost-1),rarity:'generated',
       ethereal:true,upgrade:undefined,base:undefined};
   }
 }
 const power=Object.freeze({snow:45,cap:25,moon:40,follow:40,flower:20,secret:40,carried:60});
 const signs='雪月花',arts=[
   ['雪ノ太刀・雪崩',power.snow+'＋ブロック値（最大'+power.cap+'）ダメージ。'],
   ['月ノ太刀・月影',power.moon+'ダメージ。次の自ターンに同じ敵に'+power.follow+'ダメージ。'],
   ['花ノ太刀・乱れ桜','敵全体に'+power.flower+'ダメージを3回。'],
   ['秘剣・雪月花',power.secret+'ダメージ。残心で始めたターンは'+power.carried+'ダメージ。'],
   ['終ノ太刀・九重雪月花','敵全体に9ダメージを9回。']
 ];
 const ids=arts.map(([name,desc],i)=>{
   const id='yaArt'+i,target=i!==2&&i!==4;
   cards[id]={id,name,desc,owner:'yato',type:'攻撃',cost:0,ultimate:true,art:i+8,artNo:i,attribute:signs[i]||'雪月花',
     target,targetMode:target?'single':'area',rarity:'rare',tune:{}};
   return id;
 });
 for(const id of ['ETERNAL_BLOOM','ETERNAL_BLOOM+']){
   cards[id].name='BLOOM'+(cards[id].base?'＋':'');
   cards[id].desc=(cards[id].base?'':'エセリアル。')+'次の自ターンから、毎ターン開始時に残心の先頭に対応する同属性奥義を生成する。';
   cards[id].lines=['次のターンから毎ターン、','残心の先頭に対応する','同属性奥義を生成する。'];
 }
 function held(g,c){
   if(c.artNo===0)return {...c,desc:'単体に'+(power.snow+Math.min(g.block,power.cap))+'ダメージ。ブロックを最大'+power.cap+'まで加算済み。'};
   if(c.artNo===3)return {...c,desc:'単体に'+(g.yato.carry?power.carried+'ダメージ。残心で強化中。':power.secret+'ダメージ。残心があれば'+power.carried+'。')};
   return c;
 }
 const bloom=s=>s?ids[signs.indexOf(s[0])]:null;
 function fresh(){
   return {next:'',carry:'',shots:[],bonus:{},turn:{},mirrorUsed:false};
 }
 function grant(g,i){
   const t=g.yato.turn,id=ids[i];
   if(t.made.includes(id))return;
   t.made.push(id);g.reserve.push(id);
   g.stats.generated[i]++;
   g.events.push([-1,cards[id].name,'awaken']);
 }
 function canShift(g){
   const t=g.yato.turn;
   return (t.shiftUsed??(t.fourth?1:0))<g.activePowers.filter(id=>cards[id].code==='U20').length;
 }
 function mark(g,s,fromSword=false,material,info){
   const t=g.yato.turn;
   if(++t.count[s]===2&&fromSword&&g.awake==='yato1'&&!t.focus){
     t.focus=true;t.count[s]++;
   }
   if(t.count[s]>=3)grant(g,signs.indexOf(s));
   if(t.count[s]===4&&canShift(g)){
     const to=[...signs].filter(k=>t.count[k]<3);
     if(to.length&&info){
       const i=info.shiftIndex++;
       const choice=Array.isArray(material?.shift)?material.shift[i]:i===0?material?.shift:undefined;
       if(g.yatoInspect){
         (g.yatoShifts??=[]).push({from:s,to});
         if(choice===undefined)g.yatoShift??={from:s,to};
       }
       if(to.includes(choice)){
         // Older saves only recorded the first fourth mark.
         t.shiftUsed=(t.shiftUsed??(t.fourth?1:0))+1;
         t.fourth??=s;
         t.count[s]--;
         mark(g,choice);
       }
     }
   }
   if(Object.values(t.count).every(n=>n>=1))grant(g,3);
   if(t.techniques?.length>=4&&Object.values(t.count).every(n=>n>=3))grant(g,4);
 }
 function collect(g){
   const y=g.yato;
   y.carry=y.next;y.next='';
   y.turn={count:{雪:0,月:0,花:0},made:[],used:[],eyes:'',faces:{},techniques:[]};
   g.reserve=[];
   for(const s of y.carry)mark(g,s);
   if(g.bossPower==='ETERNAL_BLOOM'&&y.carry)grant(g,signs.indexOf(y.carry[0]));
 }
 function bonus(g,k,n){
   const b=g.yato.bonus;
   b[k]=(b[k]||0)+n;
 }
 function deliver(g,id,free=false){
   const slot=g.hand.length;
   if(slot>=g.handLimit){if(!cards[id].echo)g.discardCard(id);return}
   g.give(id);
   if(free&&g.hand.length>slot){
     // The chosen sword art can arrive on this turn or the following one.
     g.discounts[slot]=cards[id].cost;
     g.railSelected(slot);
   }
 }
 // Some bosses replace a defeated device with a new one in the same slot.
 function reserveShot(y,e,damage){
   if(e.hp)y.shots.push({i:e.i,damage,...(e.generation!=null?{generation:e.generation}:{})});
 }
 function sameTarget(h,e){
   return e?.hp&&e.i===h.i&&(h.generation==null||h.generation===e.generation);
 }
 function queuedDamage(g){
   return g.enemies.reduce((sum,e)=>sum+Math.min(e.hp,
     g.yato.shots.reduce((n,h)=>n+(sameTarget(h,e)?h.damage:0),0)),0);
 }
 function follow(g,target){
   const y=g.yato,shots=y.shots;
   y.shots=shots.filter(h=>target&&h.i!==target.i);
   for(const h of shots){
     const e=g.enemies[h.i];
     if(!sameTarget(h,e)||target&&target!==e)continue;
     g.hurt(e,h.damage,false,'scheduled');
     if(h.reward){g.energy++;g.take(1,'card')}
   }
 }
 function end(g){
   g.reserve=[];
   // A copied face expires even if another card moved it out of the hand.
   for(const pile of ['draw','prepared','discard','gone'])g[pile]=g[pile].filter(id=>!cards[id].echo);
 }
 function begin(g){
   const y=g.yato,b=y.bonus;
   collect(g);
   y.bonus={};
   if(b.block)g.gainBlock(b.block);
   if(b.energy)g.energy+=b.energy;
   if(b.echo)deliver(g,b.echo);
   for(const id of b.cards||[])deliver(g,id,true);
   if(b.draw)g.take(b.draw);
   follow(g);
   if(b.all)for(const e of g.enemies)g.hurt(e,b.all,false,'effect');
 }
 function discount(g,c){
   if(c.code==='C20')return Number(g.yato.turn.used.includes(ids[0]))+Number(g.yato.turn.used.includes(ids[1]));
   const s=g.yato.carry;
   if(!s||!c.marks)return 0;
   if(['C02','C07','C12'].includes(c.code))return Number(s.includes(c.marks));
   if(s[0]!==c.marks[0])return 0;
   if(['U15','U16','U19'].includes(c.code))return 1;
   return c.marks.length===3?3:0;
 }
 function face(g,card,side){
   if(!card?.marks)return card;
   const printed=card.flip?faces[card.raw||card.id][side===1?1:0]:card;
   const c=card.flip&&card.raw?city.decorate(printed,card.id):printed;
   if(!g?.yato)return c;
   let marks=c.marks;
   if(c.code.startsWith('Forge')&&g.yato.carry)marks=g.yato.carry.at(c.code==='Forge'?0:-1)+marks;
   const mirror=g.yato.turn.mirror;
   const mirrored=!!mirror&&marks.length===1;
   if(mirrored)marks=mirror==='雪'?'雪'+marks:marks+'月';
   return {...card,...c,id:card.id,marks,attribute:marks,mirrored,chosen:side!=null};
 }
 function eye(s,stage,awake){
   const n=Math.min(3,stage+Number(awake==='yato0'));
   return {s,stage,block:(s==='雪'?[0,2,4,7][n]:0)+5*Number(awake==='yato0'&&stage===3),
     draw:s==='月'?(n===3?2:1):0,retain:s==='月'&&n>1,flower:s==='花'?[0,3,5,8][n]:0};
 }
 function sword(g,c,material){
   const y=g.yato,t=y.turn,prior=t.eyes;
   const info={prior,opened:[],flower:0,shiftIndex:0};
   if(!c.marks)return info;
   // The actual face identifies a technique across upgrades, echoes and city variants.
   const techniques=t.techniques??=[];
   if(!techniques.includes(c.code))techniques.push(c.code);
   y.next=c.marks;
   if(c.mirrored)delete t.mirror;
   for(const s of c.marks){
     mark(g,s,true,material,info);
     if(t.eyes.includes(s))continue;
     t.eyes+=s;g.stats.opened++;
     const a=eye(s,t.eyes.length,g.awake);
     info.opened.push(a);
     if(a.stage===3)g.events.push([-1,'yato','eyeFlash',s]);
     if(a.block)g.gainBlock(a.block);
     if(a.draw){
       const start=g.hand.length;g.take(a.draw,'card');
       if(a.retain)g.retained.push(...g.handKeys.slice(start));
     }
     if(a.flower)info.flower=a.flower;
   }
   const extra={U01:'雪',U02:'月',U03:'花'}[c.code];
   if(extra&&info.opened.some(a=>a.stage===1&&a.s===extra))mark(g,extra,false,material,info);
   if(c.flip){
     if(!y.mirrorUsed&&g.owns('yatoMirror')){y.mirrorUsed=true;g.take(1,'card')}
     if(!t.flipped){
       t.flipped=true;
       if(g.awake==='yato2'){
         const other=faces[c.raw||c.id][1-c.side];
         y.bonus.echo='yaEcho'+other.code+(other.base?'+':'');
       }
       for(const id of g.activePowers)if(cards[id].code==='U04'){
         if(c.side)g.take(1,'card');else g.gainBlock(cards[id].values[0]);
       }
     }
   }
   return info;
 }

 // Choice candidates are evaluated at the effect's exact timing, after moon draws.
 // The UI and validation run the same action on a preview clone before committing.
 function needsPick(g,c){
   return ['C06','C14','U02','U09b','U11','U17','R11','R13','R13b'].includes(c.code);
 }
 function choose(g,material,kind,source,slots,limit=1,optional=false){
   if(!slots.length)return [];
   const max=Math.min(slots.length,limit),min=optional?0:1;
   if(g.yatoInspect){
     g.yatoPick={kind,slots,max,min,ids:g[source].slice()};
     if(kind==='reflect'&&slots.includes(material?.slots?.[0]))return [material.slots[0]];
     return slots.slice(0,min);
   }
   return material?.slots??slots.slice(0,min);
 }
 function valid(g,c,i,held,material){
   if(material!==undefined&&(!material||typeof material!=='object'||Array.isArray(material)||
     Object.keys(material).some(k=>k!=='side'&&k!=='slots'&&k!=='shift')))return false;
   if(c.flip?![0,1].includes(material?.side):material?.side!==undefined)return false;
   if(g.yatoInspect)return true;
   const a=material?.slots;
   if(a!==undefined&&!Array.isArray(a))return false;
   const shift=material?.shift,needs=needsPick(g,c);
   const choices=Array.isArray(shift)?shift:[shift];
   if(shift!==undefined&&(!canShift(g)||!choices.length||
     choices.some(s=>![...signs].includes(s)&&!(Array.isArray(shift)&&s===''))))return false;
   if(!needs&&shift===undefined)return a===undefined;
   const sim=g.previewPlay(i,g.target,held,{side:material?.side,slots:a,shift},true);
   if(!sim)return false;
   if(shift!==undefined&&(choices.length>(sim.yatoShifts?.length||0)||
     choices.some((s,i)=>s!==''&&!sim.yatoShifts[i].to.includes(s))))return false;
   if(!needs)return a===undefined;
   const pick=sim.yatoPick;
   if(!pick)return !a?.length;
   return (a?.length||0)>=pick.min&&(a?.length||0)<=pick.max&&
     (!a||new Set(a).size===a.length&&a.every(j=>pick.slots.includes(j)));
 }
 function search(g,material,limit,later=false){
   const slots=[];
   for(let j=g.draw.length-1;j>=0;j--){
     const c=cards[g.draw[j]];
     if(!c.marks||c.cost>limit)continue;
     slots.push(j);
   }
   const [i]=choose(g,material,'search','draw',slots);
   if(i==null)return;
   const offset=i-(g.draw.length-g.prepared.length);
   if(offset>=0)g.prepared.splice(offset,1);
   const [id]=g.draw.splice(i,1);
   if(later)(g.yato.bonus.cards??=[]).push(id);
   else deliver(g,id,true);
 }
 function prepare(g,c,material){
   const t=g.yato.turn;
   if(!c.ultimate)return sword(g,c,material);
   if(g.awake==='yato1'&&c.artNo<3&&!t.focusDraw){t.focusDraw=true;g.take(1,'card')}
   g.events.push([-1,c.name,'yatoArt']);
   t.used.push(c.id);g.stats.arts++;g.stats.usedArts[c.artNo]++;
   return {};
 }
 function ultimate(g,c,e){
   const y=g.yato;
   switch(c.artNo){
     case 0:g.hurt(e,power.snow+Math.min(power.cap,g.block));break;
     case 1:
       g.hurt(e,power.moon);
       reserveShot(y,e,power.follow);
       break;
     case 2:{
       for(let n=0;n<3;n++)for(const x of g.enemies)g.hurt(x,power.flower);
       break;
     }
     case 3:g.hurt(e,y.carry?power.carried:power.secret);break;
     case 4:for(let n=0;n<9;n++)for(const x of g.enemies)g.hurt(x,9);break;
   }
 }
 function finishArt(g,c){
   const t=g.yato.turn;
   if(c.artNo!==2||!t.wind)return;
   t.wind=false;
   const alive=g.enemies.filter(x=>x.hp);
   if(alive.length===1){g.hurt(alive[0],10);g.hurt(alive[0],10)}
 }
 function resolve(g,c,e,info,material,copy){
   if(c.ultimate)return ultimate(g,c,e);
   const y=g.yato,t=y.turn,m=y.carry,code=c.code,[n,b,d]=c.values;
   const third=info.opened.find(a=>a.stage===3)?.s;
   // Count after opening eyes, focus and any transfers. Carry is fixed at turn start.
   const tier=s=>t.count[s]<4?0:m.indexOf(s)!==m.lastIndexOf(s)?2:1;
   const stacks=code=>g.activePowers.filter(id=>cards[id].code===code).length;
   const schedule=(damage,times=1)=>{
     if(!e.hp)return;
     for(let j=0;j<times;j++)reserveShot(y,e,damage);
     if(!t.guided&&/^月+$/.test(c.marks)){
       const extra=stacks('R02');
       if(extra)t.guided=true;
       for(let j=0;j<extra;j++)reserveShot(y,e,8);
     }
   };
   const hit=(damage,times=1)=>{
     const targets=(c.targetMode==='area'?g.enemies:[e]).filter(x=>x.hp);
     let first=copy?0:info.flower;
     if(/^雪+$/.test(c.marks))first+=stacks('R01')*Math.min(10,Math.floor(g.block/2));
     if(times>1&&/^花+$/.test(c.marks))times+=stacks('R14')*(t.count.花>=4?2:1);
     for(let j=0;j<times;j++)for(const x of targets)g.hurt(x,damage+(j?0:first));
     return targets.length;
   };
   const block=v=>g.gainBlock(v),draw=v=>g.take(v,'card');
   const hold=(start=0,limit=1,optional=false)=>{
     if(copy)return;
     const slots=g.hand.map((_,j)=>j).slice(start);
     for(const j of choose(g,material,'retain','hand',slots,limit,optional))g.retained.push(g.handKeys[j]);
   };
   const secret=t.used.includes(ids[3]);
   switch(code){
     case 'Slash':case 'Split':case 'Splitb':case 'Forge':case 'Forgeb':
     case 'C08b':case 'C09':case 'C11':case 'C20':hit(n);break;
     case 'Coat':case 'Guard':case 'C01':case 'C02':case 'C13b':case 'U14':block(n);break;
     case 'Arc':case 'Wave':case 'Waveb':hit(n);block(b);break;
     case 'C03':hit(n+Math.min(5,Math.floor(g.block/2)));g.debuff(e,'down',1);break;
     case 'C15':hit(n);g.debuff(e,'down',1);break;
     case 'C04':block(n+(m.includes('雪')?4:0));break;
     case 'C04b':block(n);if(m.includes('月'))draw(1);break;
     case 'C05':hit(n);schedule(4);draw(1);break;
     case 'C18':hit(n);draw(1);break;
     case 'C06':case 'C14':block(n);hold();break;
     case 'C07':hit(n+(info.prior.includes('月')?3:0));break;
     case 'C08':hit(n);block(3);break;
     case 'C10':hit(n,info.prior.includes('花')?3:2);break;
     case 'C12':hit(n+(t.used.length?4:0));break;
     case 'C13':hit(n+(m.includes('花')?4:0));break;
     case 'C16':hit(n);block(6);break;
     case 'C17':hit(n);block(7);break;
     case 'C19':hit(n,2);bonus(g,'draw',1);break;
     case 'U01':e.block=0;block(n);break;
     case 'U02':{const start=g.hand.length;draw(n);hold(start,1,true);break}
     case 'U03':hit(n);g.debuff(e,'weak',1);break;
     case 'U04':case 'R01':case 'R02':case 'R14':break; // Powers resolve through the hooks above.
     case 'U05':block(n);bonus(g,'draw',1);break;
     case 'U05b':block(n);bonus(g,'block',b);break;
     case 'U06':hit(n);if(third==='雪')block(7);break;
     case 'U07':hit(n+Math.min(10,g.block));break;
     case 'U07b':hit(n);block(b);break;
     case 'U08':hit(n);for(const x of g.enemies)if(x.hp)g.debuff(x,'down',1);break;
     case 'U09':hit(n);if(third==='花')draw(1);break;
     case 'U09b':hit(n);hold();break;
     case 'U10':hit(n,t.used.length?3:2);break;
     case 'U11':{
       block(n);
       const slots=g.hand.map((k,j)=>cards[k].marks?j:-1).filter(j=>j>=0);
       const [i]=choose(g,material,'reduce','hand',slots);
       if(i!=null)g.discounts[i]=(g.discounts[i]||0)+1;
       break;
     }
     case 'U12':block(3*hit(n));break;
     case 'U13':hit(n);if(m.includes('月')&&m.includes('花'))bonus(g,'energy',1);break;
     case 'U14b':block(n);draw(1);break;
     case 'U15':hit(n+Math.min(20,Math.floor(g.block*tier('雪')/2)));block(b);break;
     case 'U16':hit(n);schedule(7*(1+tier('月')));break;
     case 'U17':block(n);hold(0,2,true);break;
     case 'U18':hit(n,Math.min(5,2+Math.max(0,t.count.花-3)+Number(tier('花')===2)));break;
     case 'U18b':block(n);bonus(g,'block',5);break;
     case 'U19':hit(n+(info.prior.includes('花')?4:0));break;
     case 'U20':if(c.base&&!copy)draw(1);break;
     case 'R03':follow(g,e);if(e.hp)hit(n);break;
     case 'R04':case 'R04b':block(n);t.mirror=c.marks[0];break;
     case 'R05':{
       const kinds=g.enemies.map(x=>x.hp&&g.intent(x).value>0?'down':'weak');
       hit(n);g.enemies.forEach((x,i)=>{if(x.hp)g.debuff(x,kinds[i],1)});
       break;
     }
     case 'R06':hit(n);if(third&&!copy)mark(g,t.eyes[0],false,material,info);break;
     case 'R07':hit(n+Math.floor(Math.min(b,g.block)*(1+tier('雪')/2)));break;
     case 'R08':{
       hit(n);
       const queued=y.shots.filter(h=>sameTarget(h,e)).length;
       schedule(c.values[1+tier('月')],Math.min(4,1+queued));
       break;
     }
     case 'R08b':hit(n);t.wind=true;break;
     case 'R09':hit(n,Math.min(8,Math.max(3,t.count.花+(tier('花')===2?2:0))));break;
     case 'R10':hit(n);if(secret)bonus(g,'block',d);else block(b);break;
     case 'R11':hit(n);if(!copy)search(g,material,secret?2:1,secret);break;
     case 'R12':hit(n,secret?2:3);if(secret)bonus(g,'all',d);break;
     case 'R13':case 'R13b':{
       if(code==='R13')hit(n);else block(n);
       if(copy)break;
       const slots=g.hand.map((k,j)=>cards[k].marks?j:-1).filter(j=>j>=0);
       const [j]=choose(g,material,'reflect','hand',slots);
       if(j!=null)for(const sign of reflected(c,g.hand[j],secret))mark(g,sign,false,material,info);
       break;
     }
   }
 }
 function reflected(c,id,secret){
   const text=cards[id].marks,limit=secret?2:1;
   return (c.code==='R13b'?[...text].reverse().join(''):text).slice(0,limit);
 }
 // Both modes use the same sixteen cards. Only the guided fight sets a hand and prior marks.
 const trials={
   sights:['三景開眼','yato0','C02 C07 C12 R10 R11 R12','C02 Guard Slash R12 Wave','雪'],
   focus:['一意専心','yato1','U15 U16 U19 R07 R08 R09','U15 U16 U19 Coat Guard'],
   mirror:['鏡花水月','yato2','C04 C13 U04 U07 U14 R04','U04 U07 C13 U14 Guard'],
   snow:['雪特化',null,'C02 C03 U01 U15 R01 R07','U01 U15 R01 R07 Guard'],
   moon:['月特化',null,'C05 C07 U02 U16 R02 R08','U02 U16 C05 R08 Coat'],
   flower:['花特化',null,'C10 C12 U03 U18 R14 R09','U03 U18 C10 R14 Guard'],
   nine:['三色',null,'C02 C07 U19 U20 R11 R12','U20 R12 C07 U19 C02','雪月花']
 };
 const list=s=>s.split(' ').map(k=>'ya'+k);
 for(const [key,[name,awake,extra,opening,carry='']] of Object.entries(trials))
   trials[key]={name,awake,ids:list(extra),opening:list(opening),carry};
 function trial(Run,build,seed=null){
   if(!Object.hasOwn(trials,build))throw Error('不明な夜刀のビルド');
   const b=trials[build],guided=seed===null;
   const g=new Run('yato',guided?101:seed).setAscension(0).campaign();
   g.lab=true;
   g.yatoTrial={build,guided};
   if(b.awake)g.awake=b.awake;
   g.deck.push(...b.ids);
   g.start(guided?0:4);
   if(guided){
     const rest=[...g.hand,...g.draw];
     for(const id of b.opening){
       const i=rest.indexOf(id);
       if(i<0)throw Error('試遊デッキにない札 '+id);
       rest.splice(i,1);
     }
     // The battle rack puts the last draw on the left.
     g.hand=b.opening.slice().reverse();
     g.draw=rest;
     g.enemies[0].hp=g.enemies[0].max=500;
     if(b.carry){g.yato.next=b.carry;collect(g)}
     g.events=[];
   }
   return g;
 }
 return {trials,trial,fresh,begin,end,collect,finishArt,held,face,faces,prepare,resolve,valid,discount,eye,ids,bloom,needsPick,canShift,reflected,sameTarget,queuedDamage};
}
if(typeof module!=='undefined')module.exports=createYato;

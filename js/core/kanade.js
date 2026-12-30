'use strict';
function createDuet(heroes,cards){
 function concerto(up){
   const block=up?32:24,marks=up?5:3,damage=up?14:10;
   const parts=[block+'ブロック、全敵に脱力2・音紋'+marks+'。','敵1体に'+damage+'×3ダメージと弱体2。全音紋起爆。'];
   const extra='共鳴＋2。掛け合いで2枚引く。';
   return {block,marks,damage,parts,extra,desc:'奏：'+parts[0]+'シオン：'+parts[1]+extra};
 }
 const rows=[
  ["音波障壁",1,"5ブロック。掛け合いでさらに4ブロック。",1,"7ブロック。掛け合いでさらに5ブロック。"],
  ["静寂",1,"7ブロック。独奏でさらに7ブロック。",1,"10ブロック。独奏でさらに10ブロック。"],
  ["影爪",1,"敵1体に6ダメージ。掛け合いで同じ敵に追加4ダメージ。",1,"敵1体に8ダメージ。掛け合いで同じ敵に追加5ダメージ。"],
  ["連影斬",1,"3ダメージを2回。独奏なら3回。",1,"4ダメージを2回。独奏なら3回。"],
  ["ユニゾン",1,"奏なら5ブロック、シオンなら敵1体に6ダメージ。使用時に行動者を選ぶ。",0,"奏なら5ブロック、シオンなら敵1体に6ダメージ。使用時に行動者を選ぶ。"],
  ["音叉",1,"7ブロック。音紋2を付与。",1,"9ブロック。音紋3を付与。"],
  ["高周波",1,"6ダメージ。掛け合いで脱力1を付与。",1,"8ダメージ。掛け合いで脱力2を付与。"],
  ["反響音",1,"敵全体に3ダメージと音紋1を付与。",1,"敵全体に4ダメージと音紋2を付与。"],
  ["防音壁",2,"13ブロック。掛け合いでさらに5ブロック。",2,"17ブロック。掛け合いでさらに7ブロック。"],
  ["低音砲",1,"12ダメージ。独奏でさらに6ダメージ。",1,"16ダメージ。独奏でさらに9ダメージ。"],
  ["即興演奏",1,"2枚引く。独奏なら手札を1枚選んで保留。",1,"3枚引く。独奏なら手札を1枚選んで保留。"],
  ["影爆",1,"7ダメージ。全敵の音紋を起爆。",1,"11ダメージ。全敵の音紋を起爆。"],
  ["影縫い",1,"5ダメージ。掛け合いで弱体1を付与。",1,"8ダメージ。掛け合いで弱体2を付与。"],
  ["影渡り",0,"3ダメージ。掛け合いで1枚引く。廃棄。",0,"5ダメージ。掛け合いで2枚引く。廃棄。"],
  ["黒い外套",1,"6ブロック。独奏でさらに4ブロック。",1,"8ブロック。独奏でさらに6ブロック。"],
  ["影払い",1,"敵全体に6ダメージ。",1,"敵全体に9ダメージ。"],
  ["共鳴音叉",1,"奏は6ブロックと音紋2付与。シオンは5ダメージと全敵の音紋起爆。",1,"奏は8ブロックと音紋3付与。シオンは8ダメージと全敵の音紋起爆。"],
  ["裏拍",0,"奏は3ブロック。シオンは3ダメージ。",0,"奏は5ブロック。シオンは5ダメージ。"],
  ["二重奏",1,"5ダメージと5ブロック。二人分の追奏を解放。",1,"7ダメージと7ブロック。二人分の追奏を解放。"],
  ["リハーサル",1,"2枚引き、手札1枚を捨てる。共鳴を1増やす。廃棄。",0,"2枚引き、手札1枚を捨てる。共鳴を1増やす。廃棄。"],
  ["輪唱",1,"5ブロック。掛け合いで2枚引く。",1,"9ブロック。掛け合いで2枚引く。"],
  ["拍子替え",0,"捨て札からシオン専用カードを1枚選んで手札に戻す。廃棄。",0,"捨て札からシオン専用カードを1枚選んで手札に戻す。そのカードのコストをこのターン中だけ1下げる。廃棄。"],
  ["重低音",1,"敵全体に8ダメージ。独奏なら全敵に音紋3を付与。",1,"敵全体に11ダメージ。独奏なら全敵に音紋4を付与。"],
  ["倍音",1,"敵1体に音紋2を付与してから、その敵の音紋と同じ数を追加する。追加は最大5。",1,"敵1体に音紋3を付与してから、その敵の音紋と同じ数を追加する。追加は最大7。"],
  ["絶対音感",1,"毎ターン最初の掛け合い発動時、4ブロックを得る。",1,"毎ターン最初の掛け合い発動時、7ブロックを得る。"],
  ["狩りの合図",1,"6ダメージ。掛け合いで敵全体に弱体1を付与。",1,"9ダメージ。掛け合いで敵全体に弱体2を付与。"],
  ["闇からの招待",0,"捨て札から奏専用カードを1枚選んで手札に戻す。廃棄。",0,"捨て札から奏専用カードを1枚選んで手札に戻す。そのカードのコストをこのターン中だけ1下げる。廃棄。"],
  ["影潜り",1,"6ブロック。独奏なら2枚引く。",1,"10ブロック。独奏なら2枚引く。"],
  ["残り火",2,"敵全体に8ダメージ。全敵の音紋を起爆し、印があった生存敵に音紋2を付け直す。",2,"敵全体に11ダメージ。全敵の音紋を起爆し、印があった生存敵に音紋3を付け直す。"],
  ["夜の独奏者",1,"毎ターン最初の独奏発動時、敵全体に5ダメージ。",1,"毎ターン最初の独奏発動時、敵全体に8ダメージ。"],
  ["二番手",1,"奏なら5ブロック、シオンなら6ダメージ。独奏ならエネルギー1を得る。廃棄。",1,"奏なら8ブロック、シオンなら10ダメージ。独奏ならエネルギー1を得る。廃棄。"],
  ["音と影の境界",2,"奏なら10ブロックと全敵に音紋2を付与。シオンなら敵全体に7ダメージを与え、全敵の音紋を起爆。",2,"奏なら14ブロックと全敵に音紋3を付与。シオンなら敵全体に10ダメージを与え、全敵の音紋を起爆。"],
  ["次の小節",1,"2枚引く。奏なら手札のシオン専用カード1枚、シオンなら奏専用カード1枚を選んで保留できる。",1,"3枚引く。奏なら手札のシオン専用カード1枚、シオンなら奏専用カード1枚を選んで保留できる。"],
  ["間奏",0,"1枚引く。掛け合いが待機中ならさらに1枚引く。廃棄。",0,"2枚引く。掛け合いが待機中ならさらに1枚引く。廃棄。"],
  ["息を合わせて",1,"毎ターン最初に掛け合いか独奏が発動したとき、共鳴を追加で1得る。",0,"毎ターン最初に掛け合いか独奏が発動したとき、共鳴を追加で1得る。"],
  ["指揮者の合図",1,"毎ターン最初の掛け合いが発動したとき、追加効果だけをもう一度適用する。カード使用や交代は増えない。",0,"毎ターン最初の掛け合いが発動したとき、追加効果だけをもう一度適用する。カード使用や交代は増えない。"],
  ["無響室",1,"16ブロックを得る。独奏なら、次のターン開始時にも16ブロックを得る。",1,"22ブロックを得る。独奏なら、次のターン開始時にも22ブロックを得る。"],
  ["都市放送",2,"全敵に音紋3を付与する。掛け合いで、生存している敵のうち音紋が最も多い敵の印を最大4個まで他の全敵にコピーする。同数なら左から優先する。",2,"全敵に音紋4を付与する。掛け合いで、生存している敵のうち音紋が最も多い敵の印を最大6個まで他の全敵にコピーする。同数なら左から優先する。"],
  ["千切れた五線譜",1,"敵1体に5ダメージを3回与える。独奏なら5回になる。",1,"敵1体に7ダメージを3回与える。独奏なら5回になる。"],
  ["影の独壇場",1,"毎ターン最初の独奏で1枚引き、エネルギー1を得る。",1,"毎ターン最初の独奏で2枚引き、エネルギー1を得る。"],
  ["残響狩り",2,"全敵に12ダメージを与え、全敵の音紋を起爆する。生き残った敵には起爆した印の半分を端数切り捨てで付け直す。",2,"全敵に16ダメージを与え、全敵の音紋を起爆する。生き残った敵には起爆した印の半分を端数切り上げで付け直す。"],
  ["暗転",1,"敵1体に10ダメージを与える。掛け合いで、その敵に付いた音紋1個につき2ダメージを追加する（最大20）。印は残す。",1,"敵1体に13ダメージを与える。掛け合いで、その敵に付いた音紋1個につき3ダメージを追加する（最大30）。印は残す。"],
  ["即興協奏曲",2,concerto(false).desc,2,concerto(true).desc],
  ["アンコール",1,"合体技の発動後、共鳴を消費した直後に共鳴を2得る。毎ターン1回まで。同名カードを重ねても1回の回復量は最大4。",1,"合体技の発動後、共鳴を消費した直後に共鳴を3得る。毎ターン1回まで。同名カードを重ねても1回の回復量は最大4。"],
  ["最後の一小節",0,"待機中の掛け合いがあれば、その追加効果を今すぐ1回だけ適用し、待機状態を維持する。なければ1枚引く。廃棄。",0,"待機中の掛け合いがあれば、その追加効果を今すぐ1回だけ適用し、待機状態を維持する。待機の有無にかかわらず2枚引く。廃棄。"]
 ];
 // Keep the existing card numbers and the finale (46) stable.
 rows[47]=["前奏曲",1,"6ブロック。独奏で追加の追奏2を得る。",1,"9ブロック。独奏で追加の追奏3を得る。"];
 rows[48]=["影の助走",1,"6ダメージ。独奏で追加の追奏2を得る。",1,"9ダメージ。独奏で追加の追奏3を得る。"];
 rows[49]=["残響する旋律",1,"2枚引く。追奏2を得る。",1,"3枚引く。追奏3を得る。"];
 rows[50]=["影の蓄積",1,"8ブロック。独奏で獲得後の追奏を2倍にする。廃棄。",1,"12ブロック。独奏で獲得後の追奏を2倍にする。廃棄。"];
 rows[51]=["出番待ち",0,"追奏2を得る。手札1枚を保留。廃棄。",0,"追奏4を得る。手札1枚を保留。廃棄。"];
 rows[52]=["鳴り止まぬ拍手",2,"追奏1ごとの威力＋1。独奏で追加の追奏1を得る。",1,"追奏1ごとの威力＋1。独奏で追加の追奏1を得る。"];
 const roles=['奏','シオン','共通','共演'];
 const tiers={basic:[],common:[],uncommon:[],rare:[]};
 const key=i=>'kn'+i;
 const common=[4,16,17,30,31,32,42,51];
 const finale='knFinal',finaleHit=28;
 rows.forEach(([name,cost,text,plus,enhanced],n)=>{
   const id=key(n),rarity=n<5?'basic':n<20||n===47||n===48?'common':n<35||(n>=49&&n<=51)?'uncommon':'rare';
   const actor=common.includes(n)?2:[18,19,33,34,43,44,52].includes(n)?3:
     [2,3,11,12,13,14,15,25,26,27,28,29,38,39,40,41,48,50].includes(n)?1:0;
   const targetMode=[2,3,5,6,9,11,12,13,18,23,25,38,41,48].includes(n)?'single':
     [7,15,22,28,37,40].includes(n)?'area':'self';
   const type=[24,29,34,35,39,43,52].includes(n)?'パワー':
     [2,3,6,7,9,11,12,13,15,18,22,25,28,38,40,41,48].includes(n)?'攻撃':'スキル';
   const artIndex=tiers[rarity].push(id)-1;
   for(const up of [false,true]){
     const k=up?id+'+':id,desc=up?enhanced:text;
     cards[k]={id:k,name:name+(up?'＋':''),n,actor,owner:'kanade',rarity,artIndex,art:0,
       type,targetMode,target:targetMode==='single',cost:up?plus:cost,desc,exile:desc.includes('廃棄'),
       relay:[0,2,6,8,12,13,20,25,37,41,42].includes(n),solo:[1,3,9,10,14,22,27,30,36,38,47,48,50].includes(n),
       ...(up?{base:id}:{upgrade:k+'+'})};
   }
 });
 cards[finale]={id:finale,name:'終楽章・双影共鳴',n:46,actor:3,owner:'kanade',ultimate:true,
   type:'スキル',rarity:'rare',targetMode:'self',cost:2,art:0,desc:'共鳴5消費。全体'+finaleHit+'×3と二人分の追奏・起爆、または45ブロックと全体脱力2、次ターン15ブロック。'};
 heroes.kanade={name:'鳴瀬 奏＆シオン',kana:'なるせ かなで ＆ シオン',skill:'音響操作＆影の実体化',
   max:65,color:'#6deedc',hint:'毎ターン最初の交代で8ブロックを得て1枚引く。独奏で追奏を蓄え、相方の攻撃で解放。共鳴5で合体技を保留。',
   initial:[0,0,0,0,1,2,2,2,3,4].map(key),opening:[0,2,1,3,4].map(key),
   tiers,pool:[...tiers.common,...tiers.uncommon,...tiers.rare],rares:tiers.rare,labels:['交代回数','合体技']};
 function finaleCard(form){
   const c=cards[finale];
   if(form!==0&&form!==1)return c;
   return {...c,form,name:form?'漆黒の狂詩曲':'静寂の鎮魂歌',
     type:form?'攻撃':'スキル',targetMode:form?'area':'self',
     desc:form?'共鳴5消費。敵全体に'+finaleHit+'×3ダメージ。二人分の追奏を解放し、音紋を起爆。':
       '共鳴5消費。45ブロック。全敵に脱力2。次ターン15ブロック。'};
 }
 function fresh(){return {form:null,last:null,res:0,follow:[0,0],pending:null,marks:[],used:{},parts:{}}}
 function applause(g){return g.activePowers.filter(k=>cards[k].n===52).length}
 function burstDamage(g,count){return Math.floor(count*(g.awake==='kanade1'?4.5:3))}
 function followPower(g){return 2+g.activePowers.reduce((s,k)=>s+(cards[k].n===52?(cards[k].base?2:1):0),0)}
 function mode(g,c,actor=c.actor){
   const last=g.duet.last;
   if(g.bossPower==='REQUIEM'&&actor<=1){
     return {change:last!=null&&actor!==last,solo:c.solo,immediate:c.relay,
       relay:c.relay?{id:c.id,target:g.target}:null};
   }
   if(actor>1||last==null)return {};
   const change=last!==actor;
   // A waiting bonus takes priority. Otherwise the incoming card can answer immediately.
   const immediate=change&&!g.duet.pending&&c.relay;
   const relay=immediate?{id:c.id,target:g.target}:change&&g.duet.pending;
   return {change,relay,immediate,solo:!change&&c.solo};
 }
 function targets(c,a){return c.targetMode==='single'||c.n===16||(a===1&&[4,17,30,42].includes(c.n))}
 // Resolve only this play. The deck, discard pile and journal keep the original ID.
 function perform(c,actor){
   if(c.actor!==2||![0,1].includes(actor))return c;
   const up=!!c.base,partner=roles[1-actor];
   const texts={
     4:c.origin?['10ブロック。1枚引く。','敵1体に12ダメージ。1枚引く。']:['5ブロック。','敵1体に6ダメージ。'],
     16:[(up?8:6)+'ブロック。敵1体に音紋'+(up?3:2)+'を付与。',
         '敵1体に'+(up?8:5)+'ダメージ。全敵の音紋を起爆。'],
     17:[(up?5:3)+'ブロック。','敵1体に'+(up?5:3)+'ダメージ。'],
     30:[(up?8:5)+'ブロック。','敵1体に'+(up?9:6)+'ダメージ。'],
     31:[(up?14:10)+'ブロック。全敵に音紋'+(up?3:2)+'を付与。',
         '敵全体に'+(up?10:7)+'ダメージ。全敵の音紋を起爆。'],
     42:concerto(up).parts,
     51:[c.desc,c.desc]
   };
   let desc=c.n===32?(up?3:2)+'枚引く。'+partner+'専用カード1枚を保留できる。':texts[c.n][actor];
   if(c.n===30)desc+='独奏でエネルギー＋'+(up?2:1)+'。';
   if(c.n===42)desc+=concerto(up).extra;
   const target=targets(c,actor);
   return {...c,actor,desc,target,duetArt:common.indexOf(c.n)*2+actor,
     targetMode:target?'single':c.n===31||c.n===42?'area':'self',
     type:actor===1&&c.n!==32&&c.n!==51?'攻撃':'スキル'};
 }
 const probe=Symbol('preview choices');
 function choices(g,i,actor){
   const c=cards[g.hand[i]];
   if(![19,21,26,32,51].includes(c.n)&&!(c.n===10&&mode(g,c).solo))return null;
   return g.previewPlay(i,g.target,false,{actor,slot:probe})?.duetChoice;
 }
 function valid(g,c,i,m,held){
   if(!g.duet||g.key!=='kanade'||held!==!!c.ultimate||!g.enemies[g.target]?.hp)return false;
   if(m!==undefined&&(!m||typeof m!=='object'||Array.isArray(m)||Object.keys(m).some(k=>!['actor','slot'].includes(k))))return false;
   const a=m?.actor;
   if(c.actor===2||c.ultimate){if(a!==0&&a!==1)return false}
   else if(a!==undefined)return false;
   if(m?.slot===probe)return true;
   const q=held?null:choices(g,i,a);
   return m?.slot===undefined?!q||q.optional||!q.slots.length:!!q?.slots.includes(m.slot);
 }
 function play(g,c,e,m,copy){
   const d=g.duet,n=c.n,a=m?.actor??c.actor,up=!!c.base;
   const {change,relay,immediate,solo}=mode(g,c,a);
   const live=()=>g.enemies.filter(x=>x.hp);
   const initialRes=d.res;
   const cue=(sound,value)=>g.events.push([-1,sound,'sfx',value]);
   const strike=(damage,x=e,times=1,source=a)=>{
     let count=0;
     while(count<times&&x?.hp){g.hurt(x,damage);count++}
     if(count&&damage&&source!==3&&!c.ultimate)cue(source?'shionHit':'kanadeHit',count);
   };
   // Only direct attacks arm a follow-up. Keep a single value across all targets.
   let followDamage,followNotes;
   const hit=(damage,x=e,times=1)=>{
     if(followDamage===undefined){
       const owners=c.ultimate||a===3?[0,1]:[1-a];
       const powerPerStack=followPower(g);
       followDamage=0;
       followNotes=owners.map(owner=>[owner,d.follow[owner]]).filter(([,count])=>count);
       for(const owner of owners){
         followDamage+=d.follow[owner]*powerPerStack;
         d.follow[owner]=g.awake==='kanade0'?Math.floor(d.follow[owner]/2):0;
       }
       if(g.awake==='kanade0'&&followDamage>=5*powerPerStack&&(d.used.draws||0)<2){
         d.used.draws=(d.used.draws||0)+1;draw(1);
       }
     }
     strike(damage,x,times);
     if(followDamage){
       for(const [owner,count] of followNotes)g.events.push([x.i,owner,'duetFollow',count]);
       if(x.hp)g.hurt(x,followDamage,false,'effect');
     }
   };
   const all=(damage,times=1)=>live().forEach(x=>hit(damage,x,times));
   const shield=(v,source=a)=>{
     if(source!==3&&!c.ultimate)cue(source?'guardS':'guardK');
     g.gainBlock(v);
   },draw=v=>g.take(v,'card');
   const status=(x,k,v)=>{if(x?.hp)g.debuff(x,k,v)};
   const marks=x=>d.marks[x.i]||0;
   const mark=(x,v)=>{if(x.hp&&v&&!g.blockDebuff(x,v)){d.marks[x.i]=marks(x)+v+(g.awake==='kanade1'?2:0);cue('mark')}};
   const spread=v=>live().forEach(x=>mark(x,v));
   function detonate(){
     for(const x of g.enemies){
       const count=marks(x);
       if(!count)continue;
       d.marks[x.i]=0;
       if(x.hp){
         cue('burst');g.stats.detonated+=count;
         const burst=burstDamage(g,count);
         g.hurt(x,burst,false,'effect');
         if(g.awake==='kanade1')for(const other of live())if(other!==x)g.hurt(other,Math.floor(burst/2),false,'effect');
       }
       if(n===28)mark(x,up?3:2);
       if(n===40)mark(x,Math.ceil(count/2));
     }
   }
   function resonate(v){
     d.res=Math.min(g.resonanceLimit,d.res+v);
     if(d.res===g.resonanceLimit&&!g.reserve.includes(finale))g.reserve.push(finale);
   }
   function power(num,base,plus=base){
     if(d.used[num])return 0;
     const copies=g.activePowers.filter(k=>(cards[k].base||k)===key(num));
     if(!copies.length)return 0;
     d.used[num]=true;
     g.pulse(key(num));
     return copies.reduce((v,k)=>v+(cards[k].base?plus:base),0);
   }
   function bonus(p){
     const b=cards[p.id],x=g.enemies[p.target],u=!!b.base;
     switch(b.n){
       case 0:shield(u?5:4,0);break;
       case 2:strike(u?5:4,x,1,1);break;
       case 6:status(x,'down',u?2:1);break;
       case 8:shield(u?7:5,0);break;
       case 12:status(x,'weak',u?2:1);break;
       case 13:draw(u?2:1);break;
       case 20:case 42:draw(2);break;
       case 25:live().forEach(t=>status(t,'weak',u?2:1));break;
       case 37:{
         const [first,...others]=live().sort((l,r)=>marks(r)-marks(l));
         for(const t of others)mark(t,Math.min(u?6:4,marks(first)));
         break;
       }
       case 41:if(x?.hp)strike(Math.min(10,marks(x))*(u?3:2),x,1,1);break;
     }
   }
   function select(){
     if(copy)return;
     const recover=n===21||n===26,pile=recover?g.discard:g.hand;
     const slots=pile.map((_,j)=>j).filter(j=>!(recover||n===32)||(recover?cards[pile[j]]:g.handCard(j)).actor===1-a);
     if(m?.slot===probe)g.duetChoice={slots,ids:pile.slice(),optional:n===32,
       faces:pile.map((id,j)=>recover?cards[id]:g.handCard(j))};
     else if(m?.slot!=null){
       const j=m.slot;
       if(recover){
         g.give(pile.splice(j,1)[0]);
       }else if(n===19){
         g.discard.push(g.hand.splice(j,1)[0]);
         g.handKeys.splice(j,1);g.discounts.splice(j,1);
       }else g.retained.push(g.handKeys[j]);
     }
   }
   switch(n){
     case 0:shield(up?7:5);break;
     case 1:shield((up?10:7)*(solo?2:1));break;
     case 2:hit(up?8:6);break;
     case 3:hit(up?4:3,e,solo?3:2);break;
     case 4:a?hit(c.origin?12:6):shield(c.origin?10:5);if(c.origin)draw(1);break;
     case 5:shield(up?9:7);mark(e,up?3:2);break;
     case 6:hit(up?8:6);break;
     case 7:all(up?4:3);spread(up?2:1);break;
     case 8:shield(up?17:13);break;
     case 9:hit(solo?(up?25:18):(up?16:12));break;
     case 10:draw(up?3:2);if(solo)select();break;
     case 11:hit(up?11:7);detonate();break;
     case 12:hit(up?8:5);break;
     case 13:hit(up?7:5);break;
     case 14:shield(solo?(up?14:10):(up?8:6));break;
     case 15:spread(up?2:1);all(up?9:6);break;
     case 16:if(a){hit(up?8:5);detonate()}else{shield(up?8:6);mark(e,up?3:2)}break;
     case 17:a?hit(up?5:3):shield(up?5:3);break;
     case 18:hit(up?7:5);shield(up?7:5);break;
     case 19:draw(up?3:2);select();resonate(up?2:1);break;
     case 20:shield(up?9:5);break;
     case 21:case 26:select();break;
     case 22:all(up?11:8);if(solo)spread(up?4:3);break;
     case 23:mark(e,up?3:2);mark(e,Math.min(up?7:5,marks(e)));break;
     case 25:hit(up?9:6);break;
     case 27:shield(up?10:6);if(solo)draw(2);break;
     case 28:all(up?11:8);detonate();break;
     case 30:a?hit(up?9:6):shield(up?8:5);if(solo)g.energy+=up?2:1;break;
     case 31:if(a){all(up?10:7);detonate()}else{shield(up?14:10);spread(up?3:2)}break;
     case 32:draw(up?3:2);select();break;
     case 33:draw((up?2:1)*(d.pending?2:1));break;
     case 36:shield(up?22:16);if(solo)g.nextShield+=g.blockGain(up?22:16);break;
     case 37:spread(up?4:3);break;
     case 38:hit(up?8:5,e,solo?8:4);break;
     case 40:all(up?20:16);spread(up?4:2);detonate();break;
     case 41:hit(up?13:10);break;
     case 42:{
       const part=concerto(up);
       g.events.push([-1,a,'concerto']);
       if(a){hit(part.damage,e,3);status(e,'weak',2);detonate()}
       else{shield(part.block);live().forEach(x=>status(x,'down',2));spread(part.marks)}
       resonate(2);
       break;
     }
     case 44:if(d.pending)bonus(d.pending);draw(up?3:2);break;
     case 47:shield(up?9:6);break;
     case 48:hit(up?9:6);break;
     case 49:draw(up?3:2);d.follow[a]+=up?3:2;break;
     case 50:shield(up?11:8);break;
     case 51:d.follow[a]+=up?4:2;select();break;
     case 46:
       d.form=null;d.res=0;g.stats.finales++;
       resonate(power(43,3,5));
       const both=g.awake==='kanade2'&&!d.finalPlayed;
       d.finalPlayed=true;
       if(a||both){all(finaleHit,3);detonate()}
       if(!a||both){shield(45);live().forEach(x=>status(x,'down',2));g.nextShield+=g.blockGain(15)}
       g.events.push([-1,a,'duetFinal']);
       return;
   }
   // A bonus queued before REQUIEM came online still belongs to the next switch.
   const waiting=g.bossPower==='REQUIEM'&&change&&d.pending;
   if(relay||waiting){
     if(!d.used.relayGuard){d.used.relayGuard=true;shield(2,0)}
     const times=1+power(35,1);
     for(let j=0;j<times;j++){
       if(waiting)bonus(waiting);
       if(relay)bonus(relay);
     }
     const v=power(24,4,7);if(v)shield(v,0);
   }
   if(solo){
     cue(a?'soloS':'soloK');
     const earned=1+applause(g)+([47,48].includes(n)?(up?3:2):0);
     d.follow[a]+=earned*(g.awake==='kanade0'?2:1);
     if(n===50)d.follow[a]*=2;
     const v=power(29,5,8);if(v)live().forEach(x=>strike(v,x,1,1));
     const cardsDrawn=power(39,1,2);
     if(cardsDrawn){draw(cardsDrawn);g.energy+=cardsDrawn}
   }
   if(relay||waiting||solo)resonate(power(34,1));
   if(g.bossPower==='REQUIEM'&&a<=1&&d.last===a)resonate(1);
   if(change){
     g.stats.switches++;resonate(1);
     if(!d.used.response&&g.owns('starter_kanade')){
       d.used.response=true;
       g.gainBlock(8,false);
       draw(1);cue('answer');
     }
   }
   if(d.res>initialRes)cue('resonance',d.res);
   if(c.actor===3)cue('together');
   if(c.actor!==3){
     d.last=a;
     if(g.bossPower!=='REQUIEM'||change)d.pending=c.relay&&!immediate?{id:c.id,target:e.i}:null;
     if(relay||waiting)g.events.push([-1,a,'duetRelay']);
   }
 }
 return {roles,fresh,burstDamage,followPower,mode,perform,targets,choices,valid,play,finale,finaleCard};
}
if(typeof module!=='undefined')module.exports=createDuet;


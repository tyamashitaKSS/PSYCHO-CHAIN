'use strict';
const zenUI=(()=>{
 function atlas(name,i,w,h){
   return 'background-image:url(assets/images/events/s3-'+name+'.webp);background-size:'+w*100+'% '+h*100+'%;background-position:'+i%w*100/(w-1)+'% '+Math.floor(i/w)*100/(h-1)+'%;background-repeat:no-repeat';
 }
 const card=c=>atlas('cards',c.art,3,3);
 const enemy=id=>atlas('enemies',['zenSun','zenMirror','zenWarden',...zenKit.floors].indexOf(id),3,2);
 function hint(id){
   if(!game||!game.owns(id))return '';
   if(id==='s3_bookmark'&&game.zenBook!=null)return '　指定　'+cards[game.deck[game.zenBook]].name;
   const key=id.slice(3);
   if(game.phase==='battle'&&['flower','lift','radio','fall'].includes(key)&&game.zenBattle?.[key])return '　使用済み';
   return '';
 }
 function emblem(id){
   const r=relics[id],extra=hint(id);
   return '<span class="relicIcon emblem zenRelic rare" style="'+atlas('relics',r.art,4,3)+'" data-relic="'+id+'" data-hint="'+extra+'" role="img" aria-label="第3面限定　'+r.name+'　'+r.desc+extra+'"></span>';
 }
 function choicePrize(g,c){
   const w=c.op==='hood'?zenKit.wish(g,c.data):{};
   const id=c.preview||c.card||w.card||(c.op==='card'?c.data:null);
   if(id)return cards[id];
   const item=c.relic||w.relic||(c.op==='get'?'s3_'+c.data:c.op==='pick'&&c.data==='book'?'s3_bookmark':null);
   return relics[item];
 }
 function thumb(c,prize){
   if(prize)return prize.type?cardThumbnail(prize,'seaThumb'):relicIcon(prize.id);
   const sym=({cash:'coin',grow:'rest',dusk:'rest',fight:'elite',panel:'elite',pick:'deck',books:'deck',proof:'deck',
     freeBox:'relic',box:'relic',crystals:'coin',phone:'deck',commit:'check',reserve:'check',hood:'map',stitch:'rest',sew:'rest'})[c.op]||'arrow';
   return '<i class="seaSign">'+icon(sym)+'</i>';
 }
 function option(g,c,i){
   const s=g.zen,locked=s.vote!=null||c.locked,selected=c.order>0||s.vote===i;
   const badge=c.order?'<b class="zenOrder">'+c.order+'</b>':icon(selected?'check':'arrow');
   const pip=cardFace.eventPip(cards[c.card]);
   const name=(c.op==='slot'?'<em>'+String(c.data+1).padStart(2,'0')+'</em> ':'')+pip+c.label;
   const title=(s.vote===i?'投票済み　':'')+name;
   const prize=choicePrize(g,c);
   const names=c.op==='books'?s.offers.map(id=>cards[id]):c.op==='freeBox'?s.boxes.filter(Boolean).map(id=>relics[id]):prize?[prize]:[];
   const description=c.op==='result'?'':c.why||prizeText(c.desc,true,names);
   return btn('respond:'+i,thumb(c,prize)+'<span><strong>'+title+'</strong><small>'+description+'</small></span>'+badge,
     'seaChoice zenOption '+(c.op==='card'?'seaCardOption':c.op)+(selected?' chosen':'')+(c.why?' reserved':''),
     (locked?' disabled':'')+(c.order!=null?' aria-pressed="'+selected+'"':'')+(prize?' '+prizeAttrs(prize):''));
 }
 function status(g){
   const s=g.zen;
   if(s.vote!=null)return '投票済み　仲間の投票を待っています';
   if(s.peace&&s.step==='main')return '戦闘を見送りました。別の行動を選んでください。';
   if(g.coop&&((s.step==='main'&&zenKit.battles[s.n])||s.step==='climb'||s.step==='panels'))
     return (s.step==='panels'?'遮光板の枚数':s.step==='climb'?'上へ進むか':'戦うかどうか')+'を多数決で決めます。同票なら抽選。';
   if(s.step==='main'&&s.n===11){
     const names={route:'道',card:'力',get:'男の正体'};
     return '今までの願い　'+(g.railWindow?'走る車窓':'交差点')+' ／ '+(names[g.cityAnswer]||'―')+'　　'+(g.airWindow?'未来の再放送':'海の底')+' ／ '+(names[g.seaAnswer]||'―');
   }
   if(s.step==='pick'&&s.pick==='linkSkill'){
     const first=cards[g.deck[s.first]];
     return '連結するアタック　'+cardFace.eventPip(first)+first.name;
   }
   return '';
 }
 function room(g){
   const s=g.zen,mini=zenPlay.content(s);
   const key=[g.seed,g.floor,s.n,s.step,s.pick,s.boss,s.level,s.seq?.length].join('.');
   const same=main.firstElementChild?.dataset.zen===key;
   // Keep the local clock, selection and pointer capture during co-op repaints.
   if(same&&mini&&s.step!=='result')return;
   const preserve=same||s.step==='light'&&main.firstElementChild?.dataset.step==='light';
   const offset=same?main.querySelector('.seaOptions')?.scrollTop||0:0,view=preserve?main.firstElementChild.scrollTop:0;
   const notice=status(g),wide=!!mini||s.step==='pick'||s.step==='books'||s.step==='graft';
   const pip=s.step==='engrave'||s.step==='graft'?cardFace.eventPip(cards[g.deck[s.pending]]):'';
   const story=pip&&s.step==='engrave'?s.story.replace(/(付与[前後]　)/g,'$1'+pip):pip+s.story;
   let list='',bar='';
   for(const [i,c] of g.choices.entries()){
     const line=option(g,c,i);
     if(['commit','back','finish'].includes(c.op))bar+=line;else list+=line;
   }
   const dense=g.choices.length>6||s.step==='pick'&&g.choices.length>4;
   main.innerHTML='<section class="venue event seaRoom zenRoom" data-zen="'+key+'" data-step="'+s.step+'">'+cityHeader(g)+
    '<div class="seaScene'+(wide?' wide':'')+'"><div class="seaArt"><img src="assets/images/'+battleArt.eventPicture(3,s)+'" fetchpriority="high" alt=""></div>'+
    '<article><div class="seaCaption">'+sectorName(g)+'　／　'+String(s.sectorHood?15:s.n).padStart(2,'0')+(s.n===11?'　・　白フードの男':'')+'</div>'+
    '<h2>'+s.title+'</h2><p>'+prizeText(story)+'</p>'+(notice?'<div class="zenInfo" role="status">'+notice+'</div>':'')+mini+
    (list?'<div class="seaOptions'+(dense?' compact':'')+'">'+list+'</div>':'')+
    (bar?'<div class="zenBar">'+bar+'</div>':'')+'</article></div></section>';
   if(offset)main.querySelector('.seaOptions').scrollTop=offset;
   if(view)main.firstElementChild.scrollTop=view;
   if(mini)zenPlay.mount(main.firstElementChild,s,key);
 }
 function mapNotes(g){
   const notes=[],p=g.zenNext;
   if(g.zenCanMove)notes.push(g.zenRouteRank===3?'全ルート開放':g.zenRouteRank===2?'自由移動　あと'+g.zenFree+'回':'次の地点は全ルートへ移動可能');
   if(g.zenQueue?.length)notes.push('次戦の配札　'+g.zenQueue.length+'枚'+(g.zenEnergy?' ／ エネルギー＋2':''));
   if(p?.block)notes.push('次戦　開幕'+p.block+'ブロック');
   if(p?.sun)notes.push('開幕＋2枚・エネルギー＋1');
   if(p?.night)notes.push('次戦の3ターン　防御＋15');
   if(p?.steps)notes.push('次戦の2ターン　＋2枚');
   if(p?.blade)notes.push('最初のアタックを2回発動');
   if(p?.dance||p?.encore)notes.push((p.encore?'毎ターン':'')+'最初のスキルを2回発動');
   if(g.zenPhone)notes.push('ボス戦前に最大3枚預けられます');
   return notes;
 }
 function team(g){return g.coop?[g,...(window.online?.allies||[])]:[g]}
 function name(e){return e.mirror?heroes[e.mirror.key].name+'の鏡像':e.name}
 function intent(g,e){
   const plan=g.intent(e,team(g));
   if(e.mirror&&plan.notice.length>24)return '連続攻撃 合計'+plan.packets.reduce((a,b)=>a+b,0)+(plan.guard?' ・ 防御 '+plan.guard:'');
   return plan.notice;
 }
 function enemyInfo(id){
   const g=game,spec=encounters[id],e=g.enemies[0],p=g.intent(e,team(g));
   const details={
    zenBell:['警報　12 → 17 → 22 → 27 → …'],
    zenScale:['重量検査　10＋残り手札×4','再検査　（5＋残り手札×2）を2回'],
    zenGuide:['上へ参ります　10×2','扉が閉まります　22','急降下　54−残りエネルギー×18'],
    zenSun:['熱線　16','集光　60ブロック','超新星　40（ブロック0なら中止）'],
    zenWarden:['銅の錠　18','銀の双鍵　12×2','金の錠　20','盗品回収　'+(16+8*(e.safe?.length||0)),'金庫閉鎖　30ブロック・筋力＋2','鍵束乱舞　7×3']
   };
   let rows='';
   if(e.mirror){
     const m=e.mirror;
     if(m.start.length)rows='<li>ターン開始時　攻撃 '+zenMirror.text(m.start.map(n=>zenMirror.adjust(g,e,n,team(g))))+'</li>';
     rows+=m.actions.map((a,i)=>{
       const hits=a.hits.map(n=>zenMirror.adjust(g,e,n,team(g)));
       const art=a.verdict?'background:url(assets/images/queen/'+a.verdict+'.webp) center/cover':illustration(cards[a.id],true);
       return '<li><i class="seaThumb" style="'+art+'"></i><strong>'+(i+1)+'　'+a.name+'</strong><small>'+a.cost+'コスト'+
         (hits.length?' ／ 攻撃 '+zenMirror.text(hits):'')+(a.block?' ／ 防御 '+a.block:'')+'</small></li>';
     }).join('')||'<li>このターンはカードを使わない</li>';
   }else rows=details[id].map((line,i)=>{
     let seal='';
     if(id==='zenWarden'&&i<3){
       seal=e.safe.includes(i)?'保護済み':e.sealed.includes(i)?'封印済み':g.turn===i+1?zenCombat.guardText(e,i):['カード使用','獲得ブロック','HPダメージ'][i]+' '+e.requirements[i];
     }
     return '<li class="'+(p.index===i||id==='zenBell'?'current':'')+'">'+line+(seal?'<small>'+seal+'</small>':'')+'</li>';
   }).join('');
   const live=e.mirror?p.notice:p.move.name+'　'+(p.attack?p.attack+(p.hits>1?'×'+p.hits:''):p.guard?'防御 '+p.guard:'中止')+'　'+p.notice;
   modal(name(e)+'　／　HP '+e.hp+' / '+e.max,'<div class="zenFoe"><aside><div style="'+enemy(id)+'"></div><b>'+spec.trait+'</b>'+enemyBrief(id)+enemyDetails(spec)+'</aside><article>'+
     '<h4>今回の予告　'+live+'</h4><p>'+(e.mirror?'使用順　／　途中で引く札を含む':'基本行動　／　強化・弱体の適用前')+'</p><ol>'+rows+'</ol></article></div>');
 }
 function validFlower(id){return ['攻撃','スキル'].includes(cards[id]?.type)}
 function hud(g){
   const b=g.zenBattle;if(!b)return '';
   const bits=[],add=(kind,label,disabled=false)=>bits.push(btn('zenUse:'+kind,label,'zenUse',disabled?'disabled':''));
   if(g.owns('s3_lift')&&!b.lift)add('lift',emblem('s3_lift')+'上昇 ＋'+Math.min(g.turn,3));
   if(g.owns('s3_flower')&&!b.flower)add('flower',emblem('s3_flower')+'返り咲き',!g.gone.some(validFlower)||g.hand.length>=g.handLimit);
   if(g.hand.some(id=>zenCombat.graft(g,id)))add('graft','接ぎ木を切替');
   if(b.night!=null)bits.push('<span>夜　残り被害 '+b.night+'</span>');
   if(b.shadow)bits.push('<span>次のスキル ×2</span>');
   if(g.owns('s3_hand')&&g.turn<=3&&g.played===2)bits.push('<span>次の1枚 0コスト</span>');
   if(b.cost)bits.push('<span>終了時 HP−5</span>');
   return bits.length?'<div class="seaHud zenHud">'+bits.join('')+'</div>':'';
 }
 function send(a){
   if(game.coop)return window.online?.send('zenAction',a);
   if(game.zenAction(a))render(true);
 }
 function use(kind){
   const g=game;
   if(g.phase!=='battle'||!g.hp||selected>=0||pendingEnd||dialog.open||handSelection||window.online?.finished)return;
   const turn=g.turn,floor=g.floor;
   if(kind==='lift')return send({kind});
   if(kind==='graft'){
     const next=g.hand.map(id=>zenCombat.graft(g,id)?.next);
     return chooseInHand('接ぎ木',{kind,slots:next.flatMap((id,i)=>id?[i]:[]),faces:g.hand,
       keys:g.handKeys,variants:next.map(id=>cards[id]),prompt:'切替後の札を選択（使用前は変更可）'},
       ([i])=>send({kind,key:g.handKeys[i]}));
   }
   const ids=g.gone.slice();
   const list=ids.map((id,i)=>validFlower(id)?tile(id,'pickSlot:'+i):'').join('');
   modal('返り咲きの花','<p>'+relics.s3_flower.desc+'</p><div class="list catalog pickList">'+list+'</div>');
   for(const el of dialog.querySelectorAll('[data-do^="pickSlot:"]'))el.onclick=()=>{
     const slot=Number(el.dataset.do.split(':')[1]);
     dialog.close();
     if(game.turn!==turn||game.floor!==floor||game.phase!=='battle'||game.gone[slot]!==ids[slot])return;
     send({kind,slot});
   };
 }
 function edit(i,c,ch){
   const {refs,faces}=ch,key=game.handKeys[i],turn=game.turn,floor=game.floor;
   function page(first){
     if(first==null){
       const hand=ch.slots.filter(k=>refs[k].pile==='hand');
       return chooseInHand(c.name,{kind:'discard',slots:hand.map(k=>refs[k].slot)},([j])=>page(hand.find(k=>refs[k].slot===j)));
     }
     const slots=ch.slots.filter(k=>refs[k].pile==='draw'&&cards[faces[first]].type===cards[faces[k]].type);
     const tip='《'+cards[faces[first]].name+'》を捨て、同じ種類の札を手札へ';
     modal(c.name+'　／　山札','<p>'+tip+'</p>'+
       '<nav><button class="zenBack">選び直す</button></nav>'+
       '<div class="list catalog pickList">'+slots.map(k=>tile(faces[k],'pickSlot:'+k)).join('')+'</div>');
     dialog.querySelector('.zenBack').onclick=()=>page();
     for(const el of dialog.querySelectorAll('[data-do^="pickSlot:"]'))el.onclick=()=>{
       const k=Number(el.dataset.do.split(':')[1]);
       dialog.close();
       if(game.phase!=='battle'||game.turn!==turn||game.floor!==floor||game.handKeys[i]!==key||game.hand[i]!==c.id)return;
       const live=game.cardChoice(i);
       if(live&&live.faces[first]===faces[first]&&live.faces[k]===faces[k]&&game.canPlay(i))commitCard(i,c.id,false,[first,k]);
     };
   }
   page();
 }
 return {room,card,emblem,hint,enemy,enemyInfo,name,intent,hud,use,edit,mapNotes};
})();

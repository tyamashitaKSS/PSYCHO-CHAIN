'use strict';
const journey=(()=>{

 const supplies={
   erase:['記憶消去装置','選んだカード2枚をデッキから削除する。',0],
   copy:['複製端末','カード1枚を強化状態ごと複製する。',1],
   priority:['戦術記録装置','指定した1枚を毎戦闘の初手に含める。そのカードを削除すると効果を失う。',2],
   revive:['緊急蘇生装置','HPが0になると最大HPの40％で復活。ラン中1回。',3],
   redraw:['予備兵装','手札をすべて捨て、同じ枚数を引き直す。各戦闘1回。',4],
   repair:['携帯型修復装置','休憩所で異なる行動を2つ選べる。',5]
 };
 function supplyData(g,k){
   if(!g.compact)return supplies[k];
   const r=relics['kuze_'+k];
   return [r.name,r.desc,supplies[k]?.[2]];
 }
 const advice={
   koga:'三つの首で、心は一つか。お前たちの合図、俺にも見せてくれよ。',
   queen:'許しを待たずに一歩でも動いたら有罪か。……いいぜ、女王陛下。今の俺にどんな判決を下す？',
   yato:'雪に月に花か。どの太刀を最後まで取っておくか、俺に読めるかな？',
   elias:'その子にも、もう一度会いたい人がいるのかい？',
   sumire:'あと一枚で勝負が決まる。君はそこで止まるかい、それとも引くかい？',
   violette:'次の予告状には何を書くんだ？　手の内を少しだけ見せてくれよ。',
   chain:'鎖だけじゃなく、街ごと武器にできそうだな。お前ならどう戦う？',
   blood:'血を操るのか！　その力、まだ先がありそうだな。',
   ice:'氷だけじゃなく、時間まで操れるのか。どこまでやれるか見てみたいな！',
   eye:'その眼には、俺の槍の軌道も見えてるのか？　一本手合わせしたいな！',
   concert:'その一音で、もう客席は総立ちだ。次の曲も聴かせてくれよ！',
   kanade:'息ぴったりだな！　二人なら、どんな音だって響かせられそうだ。',
   alcor:'その剣、炎をまとったらどうなるんだ？　灰まで力にできたりしてな！'
 };
 function art(id){
   if(id.startsWith('queenForge'))return 'awakening/queen-forge'+id.at(-1)+'.webp';
   // Keep the wide cut-ins separate from the square relic art.
   if(/^(?:yato|koga|concert|queen|sumire|steam)[0-2]$/.test(id))return 'awakening/another-'+id+'.webp';
   return 'awakening/'+id+(id==='amane'||id==='itome'?'.png':'.webp');
 }
 const accent=g=>({steam:'#7ae0c3',sumire:'#bd99ff',queen:'#e9bd79',concert:'#69e9ff',koga:'#ff655b',yato:'#ffc6db',elias:'#75dfc2',violette:'#c8aaff',jeff:'#4285ff',chain:'#c27aff',blood:'#ff3759',eye:'#ffc449',ice:'#50daff',kanade:'#ff59df',alcor:'#ff8b34'})[g.key];
 const classicConcert=[["客席の星空","影の護りで得るブロック＋5"],["届いた声","声援による次の攻撃の強化量＋4"],["待ちきれない開演","前奏を使うと追加でエネルギー＋3、2枚引く"]];
 const skills=g=>g.key==='concert'&&!g.concertRules?classicConcert:kuonSkills[g.queenRules==='forge'?'queenForge':g.key];
 const skillId=(g,i)=>(g.queenRules==='forge'?'queenForge':g.key)+i;
 const ability=g=>skills(g)[Number(g.awake.at(-1))];
 const supportSheet='awakening/support.webp';
 const supportPosition=tile=>'--col:'+tile%3+';--row:'+Math.floor(tile/3);
 function supportArt(tile,style,label=''){
   return '<div class="'+style+' supportArt" style="'+supportPosition(tile)+'">'+
     (label?'<small>'+label+'</small>':'')+'</div>';
 }
 const names=['久世 蒼真','八神 久遠'];
 const brotherLines=[
   'あの人、怪我してる時ほどよく喋るのよ。……会ったら、ちゃんと顔色も見てやって。',
   '「すぐ戻る」って言ったの、兄貴の方よ。……こっちはまだ、待ってるってのに。',
   '兄貴のことだから、また誰かを庇って無茶してるんでしょ。……あの馬鹿、今度は誰が助けてくれるのよ。',
   '見かけたら、ひと言でいいから連絡しろって伝えて。……声が聞ければ、それでいいから。'
 ];
 const itomeLines=[
   'この先は危険です。貴方も傷ついているはず。少し体を見せてください',
   '足を痛めましたか？　どうぞ、私の肩につかまってください。そこの椅子で少し診てみましょう',
   'その手、少し開いてみていただけますか？　……指先が震えていますね。私の力で、少し楽にできると思います',
   'お急ぎなのは分かります。ですが、せめて息が整うまでは、私に貴方の体を支えさせてください',
   '痛むところはありませんか？　ご自分では平気なつもりでも、後からひどく痛むことがあるんです。今のうちに診ておきましょう',
   '……私もつい、無理をしてしまうほうでして。よろしければ、少し休んでいきませんか？　その間に体を診ますから',
   'さっきから、右と左で足音が違いますね。どこか、かばっていませんか？　少し私に見せてください',
   'この先も戦うおつもりなんですね。でしたら、私にも少し手を貸させてください。今の貴方に、無理はさせたくありません',
 ];

 function itomeMenu(g,host){
   battleArt.load('awakening/itome-repairs.webp','high');
   host.innerHTML=`<div class="giftPanel"><header>${ascentBadge(g)}<strong>鋳留 有吾</strong><span class="line"></span>${btn('deck','デッキ確認')}${toolbar()}</header>
     <h2>身体機能の修繕・拡張</h2><p>ひとつ選択　／　今回の探索終了まで有効</p>
     <div class="giftRow">${g.itomeOffers.map((key,i)=>{
       const [name,detail]=itomeRepairs[key];
       const {tile,supportArt:extra}=relics['itome_'+key],label=['攻撃','防御','補助'][i];
       return `<button class="giftItem" data-repair="${key}">
         ${extra!=null?supportArt(extra,'repairArt',label):
           `<div class="repairArt" style="background-position:${1+tile%3*49}% ${1+Math.floor(tile/3)*49}%"><small>${label}</small></div>`}
         <b>${name}</b><span>${detail.replace(/＋?\d+%?/g,'<em>$&</em>')}</span><strong>選択する</strong></button>`;
     }).join('')}</div></div>`;
   for(const el of host.querySelectorAll('[data-repair]'))el.onclick=()=>{
     if(!busy)commit('itomeChoice',el.dataset.repair);
   };
 }
 function finishItome(g,host){
   if(!motion||matchMedia('(prefers-reduced-motion: reduce)').matches)return itomeMenu(g,host);
   host.classList.add('reacting');
   setTimeout(()=>{if(host.isConnected)itomeMenu(g,host)},750/effectSpeed());
 }
 // Include the letterbox margins, but leave controls and open dialogs alone.
 document.addEventListener('click',({target})=>{
   if(target!==document.body&&target!==main&&!target.closest('.encounter'))return;
   if(dialog.open||target.closest('button,a,input,select,textarea,[role=button]'))return;
   main.querySelector('.encounter .conversation:enabled')?.click();
 });
 function encounter(g){
   const id=g.phase,kuon=id==='kuon',amane=id==='amane',itome=id==='itome';
   const facingJeff=kuon&&g.key==='jeff';
   if(main.querySelector('.encounter.'+id))return;
   const lines=itome?[
     itomeLines[g.itomeLine],
     '……大丈夫です。ここなら、少し肩の力を抜いてもいいんですよ。',
     'どこを治すか、一緒に決めましょう。'
   ]:amane?[
     '私は天音礼生。人を探してるの。……兄貴を見なかった？',
     brotherLines[g.seed & 3],
     'この光は、アンタたちの技にも宿せるわ。教えられるのはひとつだけ。何がいい？'
   ]:facingJeff?[
     '……ジェフ。お前は、あの時、確かに……。',
     'ああ、ハーディス。俺も覚えてる。あの雷の音だ。',
     'なんどだって殺してやる。全力で迎え撃つまでだ'
   ]:kuon?[
     'おっ、アンタたち、ここまで進んできたのか！',
     '俺は八神久遠。こいつは相棒のハーディスだ。',
     g.queenRules==='forge'?'白と黒の巨剣か。女王陛下、俺の前ではどっちを振ってくれる？':advice[g.key==='steam'?'elias':g.key]
   ]:[
     '……来たか。この先は、今までとは勝手が違う。',
     '……これ、持っていけ。',
     '礼はいらない。死なれると面倒だからな。'
   ];
   const speaker=itome?'鋳留 有吾　<em>イトメ ユウゴ</em>':amane?'天音 礼生':names[+kuon];
   const action=itome?'体を見せる':amane?'手ほどきを受ける':kuon?'覚醒を選ぶ':'支給品を選ぶ';
   main.innerHTML=`<section class="encounter ${id}">
     ${itome?'<div class="itomePortrait"></div><div class="gravityEye" aria-hidden="true"></div>':''}
     <header>${ascentBadge(g)}<b>第${g.sector}面　${sectorName(g)}</b><span class="line"></span>${btn('deck','デッキ確認')}${toolbar()}</header>
     <button class="conversation"><small>${speaker}</small><b></b><span></span></button></section>`;
   const host=main.querySelector('.encounter'),talk=host.querySelector('.conversation');
   if(facingJeff)host.classList.add('jfArrival');
   const cover=facingJeff?'jeff/kuon-encounter.png':art(id);
   const ready=battleArt.load(cover,'high');
   if(itome)battleArt.load('sector-3-map.png','high');
   if(!itome){
     host.style.backgroundImage=battleArt.background(cover);
     host.style.setProperty('--glow',amane?'#ecabff':kuon?accent(g):'#5cfff6');
   }
   let i=0;
   function next(){
     if(i===lines.length){
       talk.disabled=true;
       return itome?finishItome(g,host):amane?amaneMenu(g):choices(g);
     }
     talk.querySelector('b').textContent='「'+lines[i++]+'」';
     if(facingJeff&&motion&&typeof jeffClash!=='undefined')jeffClash.omen(host,i);
     talk.querySelector('span').textContent=(i===lines.length?action:'次へ')+'  ›';
   }
   next();talk.onclick=()=>{
     if(!facingJeff||!motion||i===lines.length)gameAudio.play('confirm');
     next();
   };
   // Let the dialogue appear first. A quick skip loads the same URLs on demand.
   battleArt.follow(g,ready,()=>{
     const offered=itome?g.itomeOffers:amane?g.lessons:g.supplies;
     if(!kuon&&offered.some(key=>relics[id+'_'+key].supportArt!=null))battleArt.load(supportSheet);
     if(kuon)skills(g).forEach((_,i)=>battleArt.load(art(skillId(g,i))));
     else if(itome)battleArt.load('awakening/itome-repairs.webp');
     else if(amane){
       battleArt.load('amane.png');
       battleArt.load('awakening/lessons.webp');
     }else battleArt.load('awakening/supplies.webp');
   });
 }
 function choiceArt(sheet,i){
   const image=battleArt.scene('awakening/'+sheet+'.webp');
   return '<div class="choiceArt" style="background-image:'+image+';background-position:'+(1+i%3*49)+'% '+(i<3?1:99)+'%"></div>';
 }

 function amaneMenu(g){
   const host=main.querySelector('.encounter');
   const {slot,id}=g.forgeTarget();
   const forge=g.key==='yato'?'雪華双刃・残心写し。'+(slot<0?'雪華双刃を1枚獲得。':'雪割を雪華双刃に交換。')+'表は残心の先頭、裏は末尾を写す。':slot<0?'「'+cards[id].name+'」を1枚獲得。':'「'+cards[g.deck[slot]].name+'」を「'+cards[id].name+'」に交換。';
   host.innerHTML='<div class="giftPanel"><header>'+ascentBadge(g)+'<strong>天音 礼生</strong><span class="line"></span>'+btn('deck','デッキ確認')+toolbar()+'</header>'+
     '<img class="amanePortrait" alt="" src="'+battleArt.source('amane.png')+'"><h2>光の手ほどき</h2><p>ひとつ選択</p><div class="giftRow">'+
     g.lessons.map(k=>{
       const [name,desc,i]=amaneLessons[k];
       const extra=relics['amane_'+k].supportArt;
       const image=extra!=null?supportArt(extra,'choiceArt'):choiceArt('lessons',i);
       return '<button class="giftItem" data-lesson="'+k+'"'+(k==='forge'?' '+prizeAttrs(cards[id]):'')+'>'+image+'<b>'+name+'</b><span>'+(k==='forge'?forge:desc)+'</span><strong>詳細を見る</strong></button>';
     }).join('')+'</div></div>';
   for(const button of host.querySelectorAll('[data-lesson]'))button.onclick=()=>{
     const k=button.dataset.lesson;
     if(k==='light')return lightPick(g);
     if(k==='polish')return pickSupply(g,k);
     const [name,desc]=amaneLessons[k],c=cards[id];
     modal(name,'<p>'+(k==='forge'?forge:desc)+'</p>'+
       (k==='forge'?'<div class="list">'+prizeTile(id)+(c.flip?tile(id,'','',yatoKit.faces[id][1],false,c):c.pair?prizeTile(c.pair):'')+'</div>':'')+
       '<nav>'+btn('close','選び直す')+'<button class="primary acceptLesson">受け取る</button></nav>');
     dialog.querySelector('.acceptLesson').onclick=()=>{dialog.close();commit('amaneChoice',k,[])};
   };
 }
 function lightPick(g,first){
   const row=g.lightOffers[first?1:0];
   modal('光の導き　'+(first?'2 / 2　共通レア':'1 / 2　共通アンコモン'),
     '<p>'+(first?'「'+prizeName(cards[first])+'」と一緒に獲得するカードを選択':'1枚選んでレアの選択へ')+'</p>'+
     '<div class="list">'+row.map(id=>prizeTile(id)).join('')+'</div>'+
     (first?'<button class="backLesson">アンコモンを選び直す</button>':btn('close','戻る')));
   if(first)dialog.querySelector('.backLesson').onclick=()=>lightPick(g);
   dialog.querySelectorAll('.card').forEach((el,i)=>el.onclick=()=>{
     if(!first)return lightPick(g,row[i]);
     dialog.close();commit('amaneChoice','light',[first,row[i]]);
   });
 }
 function choices(g){
   const kuon=g.phase==='kuon',host=main.querySelector('.encounter');
   const options=kuon?skills(g):g.supplies.map(k=>supplyData(g,k));
   function supplyArt(key){
     const extra=relics['kuze_'+key].supportArt;
     return extra!=null?supportArt(extra,'choiceArt'):choiceArt('supplies',supplies[key][2]);
   }
   host.innerHTML=`<div class="giftPanel${kuon?' awakeningPanel':''}"><header>${ascentBadge(g)}<strong>${kuon?g.hero.name:names[0]}</strong><span class="line"></span>${btn('deck','デッキ確認')}${toolbar()}</header>
    <h2>${kuon?'異能覚醒':'久世限定・異常物品'}</h2><p>${kuon?'覚醒する能力':'受け取る支給品'}をひとつ選択</p>
    <div class="giftRow">${options.map(([title,...detail],i)=>`<button class="giftItem" data-index="${i}">
     ${kuon?'<div class="giftArt" data-awakening="'+skillId(g,i)+'" style="background-image:'+battleArt.scene(art(skillId(g,i)))+'"></div>':supplyArt(g.supplies[i])}
     <b>${title}</b>${(kuon?detail:detail.slice(0,1)).map(d=>'<span>'+d+'</span>').join('')}
     <strong>${kuon?'覚醒する':'受け取る'}</strong></button>`).join('')}</div></div>`;
   for(const button of host.querySelectorAll('[data-index]'))button.onclick=()=>{
     if(busy)return;
     const index=+button.dataset.index;
     if(kuon){
       if(motion)button.classList.add('chosen');
       commit('awaken',index);
     }
     else pickSupply(g,g.supplies[index]);
   };
 }
 function pickSupply(g,kind){
   const duel=kind==='duel',polish=duel||kind==='polish';
   const n=duel?g.duelUpgrades:polish?Math.min(3,g.deck.filter(id=>cards[id].upgrade).length):kind==='erase'?2:['copy','priority'].includes(kind)?1:0;
   const selectedSlots=new Set();
   const [name,desc]=duel?['久遠との再戦　／　勝利報酬','強化するカードを最大'+n+'枚までまとめて選んでください。確定するとマップに戻ります。']:
     polish?amaneLessons.polish:supplyData(g,kind);
   const options=n&&!polish?g.deck.map(id=>{
     if(kind==='erase')return deckActionTile(id);
     if(kind!=='copy')return tile(id);
     const copy=firstCity.permanent(g.compact&&cards[id].upgrade||id);
     return prizeTile(id,'',copy);
   }).join(''):'';
   modal(name,'<p>'+desc+'</p>'+(n?'<div class="list supplyList">'+options+'</div>':'')+
     (polish&&n?'<nav class="upgradeBar">'+upgradeToggle():'<nav>')+
     btn('close',duel?'戻る':'選び直す')+'<button class="primary supplyConfirm">確定</button></nav>');
   const confirm=dialog.querySelector('.supplyConfirm');
   const update=()=>{
     confirm.disabled=polish?!selectedSlots.size:selectedSlots.size!==n;
     confirm.textContent=n?(duel?'強化して進む':'確定')+'　'+selectedSlots.size+' / '+n:'受け取る';
   };
   const bindCards=()=>dialog.querySelectorAll('.supplyList .card').forEach((el,i)=>{
     if((kind==='erase'&&g.deck[i]==='ascentCurse')||(kind==='copy'&&cards[g.deck[i]].noCopy)||(polish&&!cards[g.deck[i]].upgrade)){el.disabled=true;return}
     el.disabled=false;
     el.classList.toggle('marked',selectedSlots.has(i));
     el.onclick=()=>{
       if(selectedSlots.has(i))selectedSlots.delete(i);
       else if(selectedSlots.size<n)selectedSlots.add(i);
       else if(n===1){selectedSlots.clear();selectedSlots.add(i)}
       dialog.querySelectorAll('.supplyList .card').forEach((item,j)=>item.classList.toggle('marked',selectedSlots.has(j)));
       update();
     };
   });
   if(polish&&n)bindUpgradeToggle(g,id=>deckActionTile(id,'',cards[id]),{afterRender:bindCards});
   else bindCards();
   update();
   confirm.onclick=()=>{
     dialog.close();
     if(duel)return commit('duelContinue',[...selectedSlots]);
     commit(polish?'amaneChoice':'supplyChoice',kind,[...selectedSlots]);
   };
 }
 function commit(op,arg,slots){
   if(game.coop)return online.send(op,arg,{slots});
   if(game[op](arg,slots)!==false){selected=-1;render()}
 }
 function badges(g){
   const s=g.supply?supplyData(g,g.supply):null;
   const a=g.itome?itomeRepairs[g.itome]:g.awake?ability(g):null;
   const lesson=['training','ward','flash','aura','steps','prayer'].includes(g.amane)?amaneLessons[g.amane]:null;
   return (lesson?btn('supplyInfo','✦ '+lesson[0],'supplyBadge','title="'+lesson[1]+'"'):'')+(s?btn('supplyInfo',relicIcon('kuze_'+g.supply)+(g.revived?'蘇生済み':s[0]),'supplyBadge','title="'+s[1]+'"'):'')+
    (a?btn('awakeInfo','✦ '+a[0],'awakeBadge','style="--glow:'+accent(g)+'" title="'+a.slice(1).join('。')+'"'):'');
 }
 function info(g,awake){
   if(awake&&g.itome)return modal(itomeRepairs[g.itome][0],'<p>'+itomeRepairs[g.itome][1]+'</p>');
   if(!awake&&g.amane)return modal(amaneLessons[g.amane][0],'<p>'+amaneLessons[g.amane][1]+'</p>');
   const [name,...details]=awake?ability(g):supplyData(g,g.supply);
   if(!awake)details.pop();
   if(!awake&&g.supply==='priority')details.push(g.priority==null?'指定解除済み':'指定中　'+cards[g.deck[g.priority]].name);
   if(!awake&&g.revived)details.push('使用済み');
   modal(name,details.map(x=>'<p>'+x+'</p>').join('')+
    (!awake&&g.supply==='redraw'&&g.phase==='battle'?btn('redraw',g.redrawn?'使用済み':'手札を引き直す','primary',g.redrawn||!g.hand.length?'disabled':''):''));
 }
 function cut(g,previous){
   if(!motion)return;
   const el=document.createElement('div');
   el.className='awakeningCut';
   el.style.cssText='--glow:'+accent(g)+';--duration:'+3200/effectSpeed()+'ms';
   el.style.setProperty('--image',battleArt.scene(art(g.awake),new URL('.',document.baseURI).href));
   el.innerHTML='<i></i><i></i><i></i>';
   if(g.queenRules==='forge'||g.key==='steam'){
     el.classList.add('titledAwakening',g.key==='steam'?'steamAwakening':'qfAwakening');
     el.lastElementChild.innerHTML='<b><small>異能覚醒</small>'+ability(g)[0]+'</b>';
   }
   el.setAttribute('aria-label','異能覚醒　'+ability(g)[0]);
   if(previous){
     previous.inert=true;previous.classList.remove('kuon');
     previous.classList.add('awakeningSource');
     el.prepend(previous);
   }
   main.append(el);busy=true;
   gameAudio.schedule(g.key==='jeff'?'jfDraw':'awakenRise',300);
   gameAudio.schedule(g.key==='jeff'?'zeus':'awakenStrike',1300);
   setTimeout(()=>{el.remove();busy=false},3200/effectSpeed());
 }
 return {encounter,commit,badges,info,cut,choiceArt,supportPosition,duelUpgrades:g=>pickSupply(g,'duel')};
})();

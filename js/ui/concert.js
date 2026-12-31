'use strict';
const concertUI=(()=>{
 const live='kanade-another-live.png';
 const circle=['①','②','③'];
 // Only the one-card opt-out is local. A teammate's update can replace
 // the Run object. Keep the choice until a play or a new turn, never a slot.
 let saving=null;
 function stamp(g){return [g.seed,g.sector,g.floor,g.stage,g.stats.turns,g.turn,g.played,g.concert.heat].join('/')}
 function ready(g){return !!g?.concert?.live&&g.concert.heat>=concertKit.live.heatCost}
 function armed(g){
   return ready(g)&&!(saving&&saving.key===stamp(g)&&saving.run===(g.coop?null:g));
 }
 function mode(g,c,full=armed(g)){return c.liveSong&&full?'full':undefined}
 function toggle(g){
   if(!ready(g)||busy||dialog.open||pendingEnd||selected>=0||handSelection||combat.playing||
     window.online?.finished||typeof cardCast!=='undefined'&&cardCast.active)return;
   saving=armed(g)?{key:stamp(g),run:g.coop?null:g}:null;
   battle(true);
 }
 function liveStatus(g){
   const h=g.concert;
   return '熱狂 '+h.heat+'/6　本奏 '+h.chord+'/5'+(h.reflect?'　反響中':'')+
     (h.cheer?'　次の攻撃＋'+h.cheer:'')+'　'+Object.entries(concertKit.live.styles).map(([key,s])=>s.name+h.counts[key]+'種').join(' ・ ');
 }
 // Shapes identify the sets even on small cards or without colour.
 const marks={
   riff:'<path fill="currentColor" d="M14 2h7l-7 8h5L6 23l4-10H6z"/><path d="M3 6h5M1.5 10h3"/>',
   echo:'<path d="M12 2 21 6v5c0 4.6-3.7 8.6-9 11-5.3-2.4-9-6.4-9-11V6z"/><path d="M6.5 12H9l1.8-4 2.4 8 1.8-4h2.5"/>',
   grand:'<path d="M3 7l5 4 4-8 4 8 5-4-2.5 10h-13zM6 21h12"/><circle cx="12" cy="13" r="1.3" fill="currentColor" stroke="none"/>',
   fan:'<path fill="currentColor" stroke="none" d="M12 21C9 19 2 14 2 8.5 2 3 9 1.5 12 7c3-5.5 10-4 10 1.5C22 14 15 19 12 21Z"/><path stroke="#28223e" d="M6 10h3l2 4 2-6 2 4h2"/>'
 };
 function mark(key){
   return '<svg class="lsMark" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round" stroke-linecap="round" aria-hidden="true">'+marks[key]+'</svg>';
 }
 function statusMarks(h){
   return Object.entries(concertKit.live.styles).map(([key,s])=>{
     const n=h.counts[key];
     if(!n)return '';
     const title=s.name+'セット　'+n+'種';
     const hint=n<3?'あと'+(3-n)+'種で発動。'+s.base:s.base+(n<5?' 上位まであと'+(5-n)+'種。':' '+s.plus);
     return '<span class="lsCount ls'+key+(n>=3?' active':'')+'" data-ls-family="'+key+'" data-status="'+s.name+'セット" '+
       'data-title="'+title+'" data-hint="'+hint+' 押すと応援札を表示。" aria-label="'+title+'">'+mark(key)+n+(n>=5?'<sup>★</sup>':'')+'</span>';
   }).join('');
 }
 const words=text=>terms(text,'concert',{liveSong:true});
 function supportDetail(code,count){
   const kit=concertKit.live,c=cards['ls'+code];
   const state=count?count+'枚所持'+(count>1?' ・ 同名強化済み':''):'未入手';
   const [,one,two]=kit.supports[code];
   const next=count>=2?'3枚目以降も応援は2枚分です。':'同名強化（2枚目）　'+one+' → '+two;
   return '<div><strong>'+c.name+'</strong><small>'+state+'</small></div>'+
     '<p>'+(count?'':'入手後　')+words(kit.supportText(code,Math.max(count,1)))+'。</p><small>'+words(next)+'</small>';
 }
 function sets(g,h=concertKit.live.profile(g.deck),focus){
   const kit=concertKit.live,groups=Object.entries(kit.styles);
   const selected=focus||groups.reduce((a,b)=>h.counts[b[0]]>h.counts[a[0]]?b:a)[0];
   const tabs=groups.map(([key,s])=>{
     const n=h.counts[key],state=n>=5?'上位発動中':n>=3?'基本発動中':'あと'+(3-n)+'種';
     return '<h4 class="ls'+key+'"><button type="button" data-ls-group="'+key+'" aria-pressed="'+(key===selected)+'">'+
       '<span>'+mark(key)+s.name+'</span><b>'+n+'種</b> <small>'+state+'</small></button></h4>';
   }).join('');
   const pages=groups.map(([key,s])=>{
     const n=h.counts[key],codes=Object.keys(kit.supports).filter(code=>kit.supports[code][0]===key);
     const first=codes.find(code=>h.copies[code])||codes[0];
     const tokens=codes.map(code=>{
       const c=cards['ls'+code],num=h.copies[code]||0;
       const label=c.name+'　'+(num?num+'枚所持':'未入手');
       return '<button type="button" class="lsToken '+(num?'owned':'missing')+'" data-ls-code="'+code+'" data-copies="'+num+
         '" aria-label="'+label+'" aria-pressed="'+(first===code)+'">'+cardThumbnail(c,'lsThumb')+
         (num?'<b>×'+num+'</b>':'')+'</button>';
     }).join('');
     const levels=[s.base,s.plus].map((effect,j)=>{
       const need=3+j*2;
       return '<p class="lsLevel'+(n>=need?' active':'')+'"><b>'+need+'種</b><span>'+words(effect)+'</span></p>';
     }).join('');
     return '<section class="ls'+key+'" data-ls-page="'+key+'"'+(key===selected?'':' hidden')+'>'+
       '<div class="lsLevels">'+levels+'</div><div class="lsTokens" role="group" aria-label="'+s.name+'の応援札">'+tokens+'</div>'+
       '<div class="lsDetail" aria-live="polite">'+supportDetail(first,h.copies[first]||0)+'</div></section>';
   }).join('');
   return '<div class="lsSets"><div class="lsTabs">'+tabs+'</div>'+pages+
     '<p class="lsKey">絵柄を押すと効果を表示。×は所持枚数、灰色は未入手。★は上位効果が発動中です。</p></div>';
 }
 function bindSets(root){
   const book=root.querySelector('.lsSets');
   if(!book)return;
   book.addEventListener('click',ev=>{
     const group=ev.target.closest('[data-ls-group]'),token=ev.target.closest('[data-ls-code]');
     if(group){
       for(const el of book.querySelectorAll('[data-ls-group]'))el.setAttribute('aria-pressed',el===group);
       for(const page of book.querySelectorAll('[data-ls-page]'))page.hidden=page.dataset.lsPage!==group.dataset.lsGroup;
       book.querySelector('section:not([hidden]) .lsLevels').scrollIntoView({block:'nearest'});
     }else if(token){
       const page=token.closest('section');
       for(const el of page.querySelectorAll('.lsToken'))el.setAttribute('aria-pressed',el===token);
       const detail=page.querySelector('.lsDetail');
       detail.innerHTML=supportDetail(token.dataset.lsCode,+token.dataset.copies);
       detail.scrollIntoView({block:'nearest'});
     }
   });
 }
 function removal(g,i){
   const c=cards[g.deck[i]];
   if(g.concertRules!=='live'||!c?.family)return '';
   const {n,before,after,unlock}=concertKit.live.offer(g.deck.filter((_,j)=>i!==j),c);
   const impact=n>=2?'応援は2枚分のままです。':n===1?'同名強化を失います。残る応援は「'+concertKit.live.supportText(c.code)+'」。':
     after+'→'+before+'種。'+(unlock?(after===5?'上位':'基本')+'効果を失います。':'この札の応援がなくなります。');
   return '<p class="lsLoss ls'+c.family+'"><b>'+mark(c.family)+c.theme+'</b>　'+impact+'</p>';
 }
 function wordGuide(){
   const groups=[
     ['シオンの応援',['追撃','守り','デッキ応援','同名強化','応援セット']],
     ['攻撃と防御',['連撃','各打','軽い攻撃','貫通','防御札','反響','大曲']],
     ['カナデの演奏',['熱狂','本奏','温存','ラストコード']],
     ['カードの扱い',['パワー','保留','廃棄']]
   ];
   return '<details class="lsWords"><summary>用語集　追撃・連撃・反響など</summary>'+groups.map(([title,list])=>
     '<h4>'+title+'</h4><dl>'+list.map(key=>'<dt>'+key+'</dt><dd>'+concertTerms[key]+'</dd>').join('')+'</dl>').join('')+'</details>';
 }
 function liveHelp(g,focus){
   const h=g.phase==='battle'&&g.concert?.live?g.concert:null;
   const profile=h||concertKit.live.profile(g.deck);
   const bonuses=Object.entries(concertKit.live.styles).filter(([key])=>profile.counts[key]>=3)
     .map(([key,s])=>'<span class="ls'+key+'">'+mark(key)+s.name+(profile.counts[key]>=5?'★':'')+'</span>').join('');
   const intro='<div class="lsBasics"><p><b>本奏</b>熱狂3以上なら、金色の曲をそのまま出すだけ。</p>'+
     '<p><b>温存</b>次の1枚だけ通常で使います。出す前なら「本奏に戻す」で取り消せます。</p>'+
     '<p><b>ラストコード</b>本奏2回で光る全体攻撃。今すぐ無料で撃つか、5回まで育てるかを選べます。</p></div>';
   const basics='<h4>シオンの自動応援　<span class="lsTipHint">下線で用語を確認</span></h4><p>'+words('攻撃札1枚につき、シオンが同じ敵にもう1発（追撃2）。攻撃以外なら2ブロック（守り2）を足します。')+'</p>'+
     '<div class="lsExample">《短い旋律》の本奏　<b>5 × 3</b> ＋ '+words('追撃')+' <b>2</b> ＝ <strong>17</strong>　<small>補正なし</small></div>';
   const book='<details class="lsSupport"'+(focus||!h?' open':'')+'><summary>応援セット'+(bonuses?'　発動中 '+bonuses:'と同名強化')+'</summary>'+
     '<p>'+words('デッキ応援は持つだけで有効。同名の2枚目で強化。同じマークの別々の曲を3種、5種と集めると追加効果が発動します。')+'</p>'+
     sets(g,profile,focus)+'</details>';
   modal('熱狂ライブ　／　カナデとシオン','<article class="lsGuide">'+
     (h&&!focus?intro+basics+book:book+basics)+wordGuide()+
     '<details><summary>熱狂の増減とラストコードの威力</summary>'+
     (h&&!focus?'':intro)+
     (h?'<p class="lsNow">'+liveStatus(g)+'</p>':'')+
     '<p>熱狂3で開幕。本奏は通常と同じエネルギーで熱狂を3使います。どの手札も使うたびに熱狂＋1。最大6まで持ち越せます。熱狂5なら本奏を続けて2回。多段攻撃やコピーも手札1枚分です。</p>'+
     '<p>ラストコードは'+[2,3,4,5].map(n=>{const t=concertKit.live.chordInfo(n,g.sector);return n+'回で全体'+t.damage+(t.follow?'＋'+t.follow:'')}).join('、')+'。4回以上なら全体に2発当たり、層が進むと威力が上がります。使うまで回数を持ち越し、発動後は回数だけ0に戻ります。</p>'+
     '</details></article>');
   bindSets(dialog);
 }
 function modeLabel(g){
   if(!ready(g))return 'あと'+(concertKit.live.heatCost-g.concert.heat)+'で本奏';
   return armed(g)?'♪ 自動で本奏':'次の1枚は通常';
 }
 function afterPlay(g,before){
   const next=g.concert.chord>=2&&before.concert.chord<2?'ラストコード解禁':
     ready(g)?(armed(before)?'次も本奏':'次は本奏'):modeLabel(g);
   return ['使用後　残りE '+g.energy,next];
 }
 function liveMeter(g,before=null){
   const h=g.concert;
   const lamps=Array.from({length:6},(_,i)=>'<i class="'+(i<h.heat?'lit':'')+'"></i>').join('');
   const [note,next]=before?afterPlay(g,before):[modeLabel(g)];
   const detail=(h.reflect?'反響中　':'')+(h.cheer?'次撃＋'+h.cheer+'　':'');
   return '<span class="lcHeat"><b>熱狂 '+h.heat+'/6</b>'+lamps+'</span><span class="lsSummary"><b>'+note+'</b>'+
      '<span>'+(before?next:detail+'シオンの応援 ›')+'</span></span>';
 }
 function liveGauge(g){
   const active=armed(g),can=ready(g),savingNow=can&&!active;
   const action=active?'温存':can?'本奏に戻す':'通常';
   const sub=active?'1枚だけ通常':can?'温存中':'熱狂 ＋1';
   return '<div class="lsControls'+(active?' lsAuto':'')+'">'+btn('lcFull','<b>'+action+'</b><small>'+sub+'</small>',
     'lsFull'+(savingNow?' armed':''),'aria-pressed="'+savingNow+'" aria-label="'+action+'　'+sub+'"'+(can?'':' disabled'))+
     btn('lcHelp',liveMeter(g),'lcGauge lsMeter','aria-label="'+modeLabel(g)+'　'+liveStatus(g)+'　遊び方とシオンの応援"')+'</div>';
 }
 function chordText(g,n){
   const {damage,follow}=concertKit.live.chordInfo(n,g.sector);
   return damage+(follow?'＋'+follow:'');
 }
 function liveChord(g){
   const n=g.concert.chord,ready=g.canLastChord(),name=concertKit.lastChord.name;
   const label=n<2?'本奏あと'+(2-n)+'回で全体'+chordText(g,2):'全体'+chordText(g,n)+(n<5?' → '+chordText(g,n+1):'　最大');
   const pips=Array.from({length:5},(_,j)=>'<i class="'+(j<n?'lit':'')+'"></i>').join('');
   return btn('lcLastChord','<b>'+name+' '+n+'/5</b><span aria-hidden="true">'+pips+'</span><small>'+label+'</small>',
     'lcChord lsChord'+(ready?' ready':''),'aria-label="'+name+'　本奏'+n+'回　'+label+'" '+(ready?'data-lc-show="'+(n-2)+'"':'disabled'));
 }
 // Collapsed hands have room for one effect. Use the same modified
 // numbers as the face. The target preview adds Shion and enemy effects.
 function quickEffect(g,p){
   const s=p.score;
   if(s.hit)return (s.all?'全体':'攻撃')+g.displayedAttack(s.hit+p.boost)+(s.hits?'×'+s.hits:'');
   if(s.block)return '防御'+g.blockGain(s.block,true);
   if(s.weak)return '弱体'+s.weak;
   if(s.cheer)return '次撃＋'+s.cheer;
   if(s.draw)return s.draw+'枚引く';
   return '';
 }
 function lightUp(old){
   if(!motion||matchMedia('(prefers-reduced-motion: reduce)').matches)return;
   if(!old?.querySelector('.lsAuto')){
     const songs=main.querySelectorAll('.hand .card.lsArmed:enabled');
     songs.forEach((el,i)=>handFX.flash(el,'0 0 .9em #ffda77, inset 0 0 1.2em #ffe4908a',400,i*42));
   }
   const chord=main.querySelector('.lsChord.ready');
   if(chord&&!old?.querySelector('.lsChord.ready'))handFX.flash(chord,'0 0 1.2em #ffcf6c, inset 0 0 1.3em #ffe6ad',540);
 }
 function liveRibbon(g,c,hand,offer,full=armed(g)){
   if(hand){
     if(!c.liveSong)return '';
     const p=concertKit.live.plan(g,c,full);
     const count=g.concert.copies[c.code]||0;
     const family=c.family?'<span class="lsHandMark" data-status="'+c.theme+'" data-title="'+c.theme+'セット　'+c.name+
       '" data-hint="'+(count?'デッキ応援　'+concertKit.live.supportText(c.code,count):'デッキに入れると応援が有効になります。')+
       '" aria-label="'+c.theme+'セット">'+mark(c.family)+'</span>':'';
     return family+'<span class="lcRibbon lsForecast'+(p.full?' lsArmed':'')+'"><span class="lsHeatResult">熱狂→'+p.heat+
       '</span><span class="lsFigure">'+quickEffect(g,p)+'</span></span>';
   }
   if(!c.family)return '';
   let note=c.theme;
   const count=g?.concertRules==='live'?concertKit.live.offer(g.deck,c):null;
   if(count){
     if(offer)note+=' '+(count.n>=2?'応援MAX':count.n?'同名強化':count.before+'→'+count.after+'種');
     else note+=' '+count.before+'種'+(count.n>=2?'・同名強化':'');
   }
   return '<span class="lcRibbon lsFamily ls'+c.family+(offer&&count?.unlock?' lsUnlock':'')+'">'+mark(c.family)+note+'</span>';
 }
 function liveText(g,c,hand,offer,{damageShown=false,full=armed(g),result}={}){
   const kit=concertKit.live;
   if(hand){
     const p=kit.plan(g,c,full),s=p.score;
     if(damageShown)delete s.hit;
     else if(s.hit)s.hit=g.displayedAttack(s.hit+p.boost);
     if(result)s.block=Math.max(0,result.block-g.block);
     else if(s.block)s.block=g.blockGain(s.block,true);
     const extras=[];
     if(!result&&p.block)extras.push((p.guard?'守り':'ブロック')+g.blockGain(p.block,false));
     if(!damageShown){
       if(p.times)extras.push('追撃'+p.follow+(p.times>1?'×'+p.times:''));
       if(p.area)extras.push('全体'+p.area);
       if(p.extra)extras.push('追加'+p.extra);
     }
     if(p.reflect&&!s.reflect)extras.push('反響');
     if(p.draw||p.riff)extras.push((p.draw+Number(p.riff))+'枚引く');
     if(p.energy)extras.push('E＋'+p.energy);
     const bonus=extras.map((v,i)=>'<span>'+(i?'・':'＋ ')+v+'</span>').join('');
     return kit.describe(s,c.code)+(bonus?'<span class="lsWith">'+bonus+'</span>':'');
   }
   const count=g?.concertRules==='live'?kit.offer(g.deck,c):null;
   const support=c.family?kit.supportText(c.code,Math.max(1,(count?.n||0)+Number(offer)),offer):'';
   const power=kit.powerText[c.code];
   const part=text=>power?text.replace(power+'。',''):text;
   return '<span class="lsNormal"><b>通常</b> '+part(c.baseText)+'</span><span class="lsSolo"><b>本奏</b> '+part(c.fullText)+'</span>'+
     (power?'<span class="lsPower">どちらも'+power+'。</span>':'')+
     (support?'<span class="lsPassive"><b>デッキ応援</b> '+support+'</span>':'')+
     (offer&&count?.unlock?'<span class="lsBonus">'+(count.after===3?'基本':'上位')+'解放　'+count.unlock+'</span>':'');
 }
 // A gamepad can switch the preview while aiming, without changing
 // the hand or the player's choice if the cast is cancelled.
 function castFace(d,g){
   const {card:c,ghost,full}=d;
   const p=concertKit.live.plan(g,c,full);
   ghost.classList.toggle('lsArmed',full);
   ghost.querySelector('.lsHandMark')?.remove();
   ghost.querySelector('.lsForecast').outerHTML=liveRibbon(g,c,true,false,full);
   ghost.querySelector('small').textContent=(c.grand?'大曲・':'')+(full?'本奏':'通常')+'・'+c.type;
   const desc=ghost.querySelector('.desc');
   desc.innerHTML=terms(liveText(g,c,true,false,{full}),'concert',c);
   desc.classList.toggle('dense',desc.textContent.length>36);
   d.layer.classList.add('lsCast');
   d.layer.classList.toggle('lsSoloCast',full);
   // Self and area casts have no target arrow. Follow the player's
   // gesture with a note, leaving the card and meter clear of enemy HP.
   if(!d.pad&&d.mode!=='single'){
     d.note=document.createElement('span');
     d.note.className='lsCursor';
     d.note.textContent=full?'♫':'♪';
     d.layer.append(d.note);
   }
   d.hint.innerHTML='<div><b>'+(full?'♪ 本奏':'通常')+'</b> '+c.name+' <span>熱狂 '+g.concert.heat+' → '+p.heat+'</span></div>'+
      '<div class="lsOutcome"></div><div class="lsRelease"></div><div class="lsNext"></div>';
   d.action=d.hint.querySelector('.lsRelease');
   d.outcome=d.hint.querySelector('.lsOutcome');
   d.after=d.hint.querySelector('.lsNext');
   d.outcome.innerHTML=desc.innerHTML;
   placeHint(d);
 }
 function placeHint(d){
   const controls=main.querySelector('.battle .controls').getBoundingClientRect();
   d.songFloor=controls.bottom+90*d.unit;
   if(!phoneBattle.mobile.matches){
     // Use the unselected half of the rack and leave HP and meters visible.
     d.hint.style.top=(controls.bottom+main.getBoundingClientRect().bottom)/2+'px';
     return;
   }
   const tight=phoneBattle.portrait.matches&&[...main.querySelectorAll('.battle .unit .plate')]
     .some(el=>controls.top-el.getBoundingClientRect().bottom<110);
   d.layer.classList.toggle('lsTight',tight);
   d.hint.style.top=(tight?controls.bottom:controls.top)+'px';
   d.hint.style.minHeight=tight?controls.height+'px':'';
 }
 function compare(panel,g,c){
   if(!c?.liveSong||!g.concert?.live)return;
   const full=!armed(g),ready=concertKit.live.canFull(g.concert,c);
   const label=full?(ready?'本奏に戻すと':'本奏まで熱狂あと'+(concertKit.live.heatCost-g.concert.heat)):'温存すると';
   const note=document.createElement('div');
   note.className='lsCompare';
   const count=g.concert.copies[c.code]||0;
   const support=c.family&&count?'<div class="lsPhoneSupport ls'+c.family+'">'+mark(c.family)+c.theme+'　'+
     words(concertKit.live.supportText(c.code,count))+'</div>':'';
   note.innerHTML='<b>'+label+'</b>'+words(liveText(g,c,true,false,{full}))+support;
   if(panel.querySelector('[data-tap-term]')||note.querySelector('[data-tap-term]'))note.insertAdjacentHTML('beforeend','<span class="lsTipHint">下線をタップで用語を確認</span>');
   panel.append(note);
   if(panel.closest('.field'))return;
   // The comparison must leave the hand and the save button tappable.
   const controls=main.querySelector('.battle .controls').getBoundingClientRect();
   const top=panel.offsetParent.getBoundingClientRect().top;
   panel.style.maxHeight=(controls.top-top-10)+'px';
   panel.style.top=Math.max(4,Math.min(panel.offsetTop,controls.top-top-panel.offsetHeight-6))+'px';
 }
 function sprite(g){
   const bars=Array.from({length:23},(_,i)=>'<i style="--h:'+(18+Math.abs(Math.sin(i*4.2)*Math.cos(i*.4))*80).toFixed(1)+'%;--n:'+i+'"></i>').join('');
   return '<div class="sprite lcStage" data-heat="'+(g.concert.live?Math.floor(g.concert.heat/3):g.concert.heat)+'" role="img" aria-label="鍵盤を弾くカナデと、後ろでサイリウムを振るシオン">'+
     '<div class="lcScreen" aria-hidden="true">'+
     '<i class="lcIdleFan" style="background-image:'+battleArt.background('concert/shion.png')+'"></i>'+
     '<i class="lcIdleSolo" style="background-image:'+battleArt.background('concert/poses.png')+'"></i></div>'+
     '<div class="lcSpectrum" aria-hidden="true">'+bars+'</div></div>';
 }
 function status(g){
   const h=g.concert;
   if(h.live)return liveStatus(g);
   return '　熱狂 '+h.heat+'/2　次 '+circle[h.beat]+concertKit.beats[h.beat]+
     '　応援強化 ＋'+(h.ovation||0)+'（次ターン ＋'+concertKit.build.nextOvation(g)+'）　反響 '+(h.echo||0)+'/30　'+liveLabel(g)+'　最高消費 '+h.record+'　次の攻撃＋'+h.cheer+
     '　クレッシェンド '+h.steps+'回　影の護り '+(h.guardUses??0)+'/'+concertKit.guardLimit(g)+'回使用';
 }
 function trail(play){
   return Array.from({length:play.count},(_,i)=>{
     const beat=(play.start+i)%3;
     return concertKit.beats[beat]+(beat===0&&play.guardLimited?'（上限）':'');
   }).join(' → ');
 }
 function ovationLabel(g){
   const now=g.concert.ovation||0,next=concertKit.build.nextOvation(g);
   return next?'応援＋'+now+(next>now?'→'+next:''):'';
 }
 function meter(g,preview=false){
   const bonus=ovationLabel(g);
   const h=g.concert,p=h.last;
   const heat=preview&&p?p.heat:h.heat;
   const lamps=[1,2].map(v=>'<i class="'+(heat>=v?'lit':'')+'"></i>').join('');
   const used=h.guardUses??0,limit=concertKit.guardLimit(g);
   const steps=concertKit.beats.map((name,i)=>{
     const focused=preview&&p?(i-p.start+3)%3<p.count:i===h.beat;
     const count=i===0?'<small class="lcGuardCount'+(used>=limit?' spent':'')+'">'+used+'/'+limit+'</small>':'';
     return '<em class="'+(focused?'lit':'')+'"><b>'+circle[i]+'</b>'+name+count+'</em>';
   }).join('');
   return '<span class="lcHeat">'+(bonus?'<span>熱狂<br><small>'+bonus+'</small></span>':'熱狂 ')+lamps+'</span>'+
     '<span class="lcBeats">'+steps+'</span><span class="lcNumbers">'+
     (preview?'残り '+g.energy:'記録 '+h.record)+'<b>'+(h.holdVoice?'温存＋':h.banked?'解放＋':'次撃＋')+h.cheer+'</b></span>';
 }
 function gauge(g){
   if(g.concert.live)return liveGauge(g);
   const h=g.concert,note=liveLabel(g),bonus=ovationLabel(g);
   if(note)return btn(h.queue?'lcQueue':'lcHelp','<b>'+note+'</b><small>記録 '+h.record+'　声援＋'+h.cheer+'　'+concertKit.beats[h.beat]+(bonus?'　'+bonus:'')+'</small>','lcGauge lcLive');
   return btn('lcHelp',meter(g),'lcGauge','aria-label="シオンの合いの手'+status(g)+'　詳細を表示"');
 }
 let warmingChord=false;
 function chordButton(g){
   const skill=concertKit.lastChord;
   // A lethal chord clears the battle state before its cut-in finishes.
   const spent=!g.concert||g.concert.chordUsed,ready=!spent&&g.canLastChord();
   // Avoid the first font rasterization during the call or at impact.
   // A quick press or a browser without idle callbacks uses the usual draw.
   if(ready&&motion&&globalThis.requestIdleCallback&&!warmingChord){
     warmingChord=true;
     requestIdleCallback(()=>{
       warmingChord=false;
       if(!motion||game!==g||!g.canLastChord())return;
       const {width,height}=main.getBoundingClientRect();
       concertFX.prepareChord(skill.name,g.energy,height*1280>width*1400,g.concert?.live?concertKit.live.chordInfo(g.concert.chord,g.sector):null);
     });
   }
   if(g.concert?.live)return liveChord(g);
   const label=spent?'使用済み':ready?'全体 '+(g.energy*skill.rate+concertKit.build.chord(g))+'・全消費':skill.cost+'以上で全体攻撃';
   return btn(skill.id,'<b>'+skill.name+'</b><small>'+label+'</small>',
     'lcChord'+(ready?' ready':spent?' spent':''),
      (ready?'data-lc-show="'+concertFX.encoreFor(g.energy).tier+'"':'disabled'));
 }
 function playLastChord(){
   const g=game;
   if(dialog.open||busy||pendingEnd||selected>=0||handSelection||combat.playing||main.querySelector('.dealing')||!g?.canLastChord())return;
   const anchor=g.enemies.find(e=>e.hp>0).i;
   if(window.online?.duo)return online.send('lastChord',anchor,g.concert.live?{chord:g.concert.chord}:{energy:g.energy});
   if(g.lastChord())resolveAction(concertKit.lastChord.id,anchor);
 }
 function preview(sim,d){
   const el=main.querySelector('.lcGauge');
   if(!el||!game?.concert)return;
   const active=!!sim?.concert;
   if(game.concert.live){
     if(d?.after)d.after.textContent=active?afterPlay(sim,game).join('　'):'';
     el.innerHTML=liveMeter(active?sim:game,active?game:null);
     el.classList.toggle('lcPreview',active);
     return;
   }
   if(!active&&el.classList.contains('lcLive')){el.outerHTML=gauge(game);return}
   el.innerHTML=meter(active?sim:game,active);
   el.classList.toggle('lcPreview',active);
 }
 function help(g,focus){
   if(g.concertRules==='live')return liveHelp(g,focus);
   const h=g.concert,p=h.last;
   const result=p?'<p>直前　'+(p.prelude?'前奏　':'')+trail(p)+
     (p.refund?'　回復＋'+p.refund:'')+(p.selected.length?'　選曲《'+p.selected.map(k=>cards[k].name).join('》《')+'》':'')+'</p>':'';
   modal('カナデのソロライブ', '<article class="lcGuide"><img src="'+battleArt.source(live)+'" alt="カナデとシオンのライブ">'+
     '<h4>シオンの合いの手</h4><p>'+status(g)+'</p>'+result+
     '<p>カナデがカードを使うたびに、シオンが応援。熱狂0で1拍、1で2拍、2で3拍すべてが順番に発動します。</p>'+
     '<p>敏捷はカードで得るブロックに影響します。影の護りのブロック量は変わりません。</p>'+
     '<ol><li>影の護り　1回につき'+concertKit.guard(g)+'ブロック。毎ターン2回まで。同じターンのクレッシェンド5回目から、3回目の護りを使えます。上限に達しても拍は進みます。</li>'+
     '<li>選曲　回復後に使えて記録を更新できる、最小コストの攻撃を山札から手札に加える。</li>'+
     '<li>声援　次の攻撃＋'+concertKit.voice(g)+'。選曲できなくても1枚引く。</li></ol>'+
     '<h4>前奏から始めよう</h4><p>各ターン最初の攻撃で、前奏のある曲を3コストで演奏できます。手札に残った曲は本来の効果で使えます。両方払えるときはドラッグ後に選べます。</p>'+
     '<p>攻撃の実際の支払いが2で熱狂＋1、3以上で＋2。上限は2。合いの手が終わると1下がります。熱狂と次の拍は次ターンに持ち越します。</p>'+
     '<h4>3コスト以上でクレッシェンド発動</h4><p>攻撃に実際に払ったコストが3以上で、そのターンの攻撃の最高支払額を更新すると発動します。支払額の1.5倍のエネルギーを回復します（端数切り捨て）。同額では発動しません。スキルとパワーは記録に含みません。</p>'+
     '<p>前奏から3 → 4 → 6 → 9と攻撃すれば、残りは4 → 6 → 9 → 13。12コストの《限界を超えて》まで届きます。</p>'+
     '<p>《限界を超えて》は前奏がなく、保留できます。今ターン、直前までに発動したクレッシェンドの回数で威力が上がり、この攻撃でも発動するとシオンが加わって全体を2回攻撃します。</p>'+
     '<h4>シオンの応援を強化する</h4><p>予約で追撃を獲得、合いの手の次の大曲で声援を温存、前奏で反響を解放。この3つのうち達成した種類ごとに、次ターンから影の護りと声援がそれぞれ＋1。この戦闘中は最大＋2。同じ型を2ターン続けても、2種類を同じターンに決めても上限に届きます。</p>'+
     '<h4>カードで広がる3つの演奏</h4><p>予約　対応札の使用後、光る手札を順に選び、2曲以上で「まとめて演奏」。金色の↗は次にクレッシェンドが発動する札、水色はその他の候補です。1曲目に前奏があれば優先され、同じ札を後で本奏に使えます。最初から本奏にする場合は「本奏から」を選びます。「手動へ」で予約を取り消せます。空白は予約中の選曲、次にドローから実費で補充。3以上の記録を1ずつ更新するとラストコードに追撃2（最大6回）。毎ターン最初の追撃2回に各4ブロック。3〜9の一括完奏でさらに12。</p>'+
     '<p>声援　記録更新の直後、対象の軽い攻撃は無料の合いの手になり、声援＋2。スキルは挟めます。合いの手と次の大曲で声援を温存し、続く攻撃の各打に加算します。毎ターン最初の大曲での温存時に6ブロック。</p>'+
     '<p>反響　終演を選ぶとターンを終了。ブロックで防いだ分を最大30まで蓄え、次の前奏で敵全体に放ち、蓄積値の半分をブロックにします（切り上げ、最大6）。</p>'+
     '<h4>ラストコード</h4><p>エネルギーが9以上で点灯。押すと残りをすべて使い、敵全体に消費量×2のダメージ。予約の追撃と七段完奏の追加ダメージも敵全体に入ります。ターンに1回。カードを使わないのでクレッシェンドも合いの手も発動せず、次の攻撃カードへの声援は残ります。</p>'+
     '<p>消費量が増えるほどライブも華やかに。12で金色の照明、16で巨大な鍵盤、20以上で奏の専用カットインと虹色の光、花火が加わります。</p></article>');
 }
 function ribbon(g,c,i){
   if(g.concert.live)return liveRibbon(g,c,true,false);
   if(concertKit.build.canCue(g,c,i))return '<span class="lcRibbon lcPick">合いの手 ＋2</span>';
   if(c.playingPrelude)return '<span class="lcRibbon">前奏 <i>→'+cards[c.id].cost+'</i></span>';
   const p=g.concert.last,key=g.handKeys[i];
   if(p?.selectedKeys?.includes(key)){
     const latest=p.pick&&key===p.selectedKeys.at(-1);
     return '<span class="lcRibbon lcPick'+(latest?' lcChosen':'')+'">選曲</span>';
   }
   return '';
 }
 // A party replay can carry a later actor snapshot. Follow this action's cue list.
 function pulse(unit,p){
   if(!unit||!p.calls.length||unit.id!=='unit-1'||!motion||matchMedia('(prefers-reduced-motion: reduce)').matches)return;
   const nodes=main.querySelectorAll('.lcGauge .lcBeats em'),speed=effectSpeed();
   // Fade a painted light instead of repainting the hand and meter in
   // changing colours every frame. The text and input targets stay in place.
   const rim=(el,color,blur,delay,duration)=>{
     if(!el)return;
     handFX.flash(el,'0 0 '+blur+' 3px '+color,duration,delay,{outline:'1px solid '+color});
   };
   for(const q of p.calls){
     const beat=nodes[q.beat],color=['#85fbff','#fdd780','#ff9ff1'][q.beat];
     if(beat){
       const duration=Math.min(q.span,320);
       const glow=handFX.flash(beat,'0 0 1em '+color,duration,q.at,{background:'#503566',outline:'1px solid '+color});
       glow.style.zIndex='-1';
       beat.animate([{opacity:1},{opacity:1,offset:.52},{}],
         {delay:q.at,duration,easing:'ease-out'}).playbackRate=speed;
     }
     if(q.pick)rim(main.querySelector('.lcChosen')?.closest('.card'),'#ffdd70','1.2em',q.at+q.span-90,470);
     if(q.drawKey!=null)rim(main.querySelector('.hand [data-do="play:'+game.handKeys.indexOf(q.drawKey)+'"]'),
       '#ff85cb','1em',q.at+95,480);
   }
   const delay=p.calls[0].at;
   for(const lamp of [...main.querySelectorAll('.lcHeat i')].slice(0,p.remaining??p.heat)){
     handFX.flash(lamp,'0 0 1em #e4fdff',p.ms-delay,delay,{background:'linear-gradient(#fff 35%,#f584f6)'});
   }
 }
 function printed(g,c,i){
   if(c.liveSong)return liveText(g,c,true,false);
   const s={...concertKit.build.effects(g,c)},h=g.concert;
   const keep=concertKit.build.canCue(g,c,i)||c.playingPrelude&&h.savePrelude||h.holdVoice&&c.cost>=3;
   const bonus=(s.perStep||0)*h.steps;
   if(s.hit)s.hit=g.displayedAttack(s.hit+bonus+(keep?0:h.cheer));
   else if(s.block)s.block+=bonus;
   delete s.perStep;
   const rising=s.duet&&concertKit.rises(Math.min(g.cost(i),g.energy),h.record);
   return concertKit.describe(s,rising)+(c.playingPrelude?(c.introText||'')+' 手札に残る。':c.extra||'');
 }
 function use(index){
   const g=game,id=g.hand[index],key=g.handKeys[index],turn=g.turn,c=cards[id];
   if(!g.canPlay(index,false,'prelude'))return;
   if(!g.canPlay(index,false,'full'))return commitCard(index,id,false,'prelude');
   const options=['prelude','full'].map(mode=>{
     const intro=mode==='prelude',s=intro?c.prelude:c.score;
     const target=s.all?'敵全体':'敵1体';
     const cost=g.cost(index,false,mode);
     const sim=g.previewPlay(index,g.target,false,mode);
     const result=sim?.concert?.last;
     const after=result?'残り '+sim.energy+'　'+result.count+'拍'+(result.refund?'　回復＋'+result.refund:''):'';
     return '<button data-concert="'+mode+'"><strong>'+(intro?'前奏':'本奏')+'　'+cost+'コスト</strong>'+
       '<small>'+target+(intro?'　手札に残る':'　使用後に捨てる')+'</small>'+
       '<span>'+printed(g,{...c,score:s,playingPrelude:intro},index)+'</span><b>'+after+'</b></button>';
   }).join('');
   const choices=c.score.all&&!c.prelude.all&&g.enemies.filter(e=>e.hp).length>1?
     '<label>前奏の対象　<select data-lc-target>'+g.enemies.filter(e=>e.hp).map(e=>
       '<option value="'+e.i+'" '+(e.i===g.target?'selected':'')+'>'+(e.i+1)+'　'+e.name+'　HP '+e.hp+'</option>').join('')+'</select></label>':'';
   modal(c.name, '<div class="lcModes">'+options+'</div>'+choices);
   for(const b of dialog.querySelectorAll('button')){
     if(b.dataset.concert)b.onclick=()=>{
       if(!dialog.open||!dialog.contains(b))return;
       const mode=b.dataset.concert,select=dialog.querySelector('[data-lc-target]');
       dialog.close();
       if(game!==g||g.turn!==turn||g.phase!=='battle'||g.handKeys[index]!==key||g.hand[index]!==id||!g.canPlay(index,false,mode))return;
       if(mode==='prelude'&&select)g.aim(Number(select.value));
       commitCard(index,id,false,mode);
     };

     // A drag can suppress the next compatibility click. Accept only a stationary
     // touch that started on this button, and cancel the click through to the hand.
     let start;
     b.addEventListener('touchstart',e=>{start=e.touches.length===1?e.touches[0]:null},{passive:true});
     b.addEventListener('touchend',e=>{
       const t=e.changedTouches[0],from=start;
       start=null;
       if(!from||from.identifier!==t.identifier||Math.hypot(t.clientX-from.clientX,t.clientY-from.clientY)>10)return;
       e.preventDefault();
       if(dialog.open&&dialog.contains(b))b.click();
     },{passive:false});
   }
 }
 function relic(id){
   const r=relics[id],base=id==='starter_concert';
   const x=base?65:[3,35,65][Number(id.at(-1))],y=base?63:94;
   return '<span class="relicIcon emblem '+r.rarity+'" style="background:'+battleArt.scene('thumb/deck-concert4.png')+' '+x+'% '+y+'% / 620% auto no-repeat" data-relic="'+id+'" data-hint="" role="img" aria-label="'+r.name+'　'+r.desc+'"></span>';
 }
// The hand picker handles an open offer. The stage gauge can stop a running queue.
 function liveLabel(g){
   const h=g.concert,q=h.queue;
   if(q)return '演奏中 '+q.at+'/'+q.list.length+' ・中止';
   if(h.offer)return '手札から予約　最大'+h.offer.size+'曲';
   if(h.stop)return h.stop;
   if(h.closing)return '終演';
   const parts=[];
   if(h.echo)parts.push('反響'+h.echo+(h.loud?'×1.5':''));
   if(h.last?.echo)parts.push('全体に反響 '+h.last.echo);
   if(h.last?.released&&h.insertions)parts.push('声援＋'+h.last.released+' 解放');
   if(h.flourish)parts.push(h.perfect?'七段完奏！':'追撃×'+h.flourish);
   if(h.window&&g.hand.some((id,i)=>concertKit.build.canCue(g,cards[id],i)))parts.push('合いの手可');
   if(h.holdVoice)parts.push('次も温存');
   else if(h.banked)parts.push('次で解放');
   return parts.join('　');
 }
 function closeChoice(index){
   const g=game,c=cards[g.hand[index]],key=g.handKeys[index],turn=g.turn;
   const keys=concertKit.build.keepers(g);
   const choices=keys.map(k=>'<option value="'+k+'">'+cards[g.hand[g.handKeys.indexOf(k)]].name+'</option>').join('');
   const mode={close:true};
   if(keys.length)mode.hold=keys[0];
   const after=g.previewPlay(index,g.target,false,mode);
   if(!after)return;
   const forecast=after.enemies.reduce((sum,e)=>{
     if(!e.hp)return sum;
     const p=after.intent(e,g.coop?[after,...(window.online?.allies||[])]:undefined);
     return sum+(p.attack||0)*(p.hits||0)+(p.firstBonus||0)+(p.move?.followPower||0)*(p.move?.follow||0);
   },0);
   const forecastEcho=Math.min(30,after.concert.echo+Math.min(forecast,after.block));
   const normal=c.code==='R17'?'':'<button data-end-song="no"><strong>通常使用</strong><span>演奏を続ける</span></button>';
   modal(c.name,'<p>終演すると残りの行動を終え、敵の攻撃を防いだ量を反響にします。次の前奏で敵全体に解放します。</p>'+
     '<p class="lcForecast">攻撃予告 '+forecast+'　防御 '+after.block+'　反響見込み '+forecastEcho+' / 30</p>'+
     (keys.length?'<label>暗転の合図で保留　<select data-keep-song>'+choices+'</select></label>':'')+
     '<div class="lcModes">'+normal+'<button data-end-song="yes"><strong>終演する</strong><span>'+
     (c.code==='C18'?'大曲 '+concertKit.build.big(g)+'枚で＋'+4*concertKit.build.big(g):'防御 '+g.block+' → '+after.block)+'</span><small>'+
     ({R17:'完全防御で反響×1.5',U24:'次の手札＋'+(c.base?2:1),R16:'次の前奏も声援を温存'}[c.code]||'反響は最大30')+'</small></button></div>');
   for(const b of dialog.querySelectorAll('[data-end-song]'))b.onclick=()=>{
     if(!dialog.open||!dialog.contains(b))return;
     if(keys.length)mode.hold=Number(dialog.querySelector('[data-keep-song]').value);
     const arg=b.dataset.endSong==='yes'?mode:undefined;
     dialog.close();
     if(g===game&&g.turn===turn&&!busy&&!pendingEnd&&g.handKeys[index]===key&&g.canPlay(index,false,arg))commitCard(index,c.id,false,arg);
   };
 }
 function perform(cmd){
   if(window.online?.duo)return online.send('concertAction',cmd);
   const r=game.concertAction(cmd);
   if(!r)return;
   if(!r.id)return render(true);
   if(game.phase==='battle'&&game.justiceForced())pendingEnd={run:game,turn:game.turn};
   resolveAction(r.id,r.target);
   flushEnd();
 }
 let timer;
 function sync(g){
   clearTimeout(timer);
   const h=g.concert;
   if(!h?.queue&&!h?.closing)return;
   const turn=g.turn;
   function step(){
     if(game!==g||g.phase!=='battle'||g.turn!==turn||g.concert!==h||window.online?.finished)return;
     if(busy||dialog.open||pendingEnd||combat.playing||main.querySelector('.dealing')||window.online?.concertBusy){
       timer=setTimeout(step,100);return;
     }
     if(h.closing){
       if(!g.coop){pendingEnd={run:g,turn};flushEnd()}
       return;
     }
     if(h.queue)perform({kind:'next',at:h.queue.at});
   }
   timer=setTimeout(step,motion?230:95);
 }
// The order being edited is local. Only the confirmed queue (or cancellation)
 // is a game command, so previews, re-renders and co-op use the same card keys.
 function arranging(g){
   return g.concert?.offer&&!g.concert.queue&&!g.concert.closing&&!g.justiceForced()&&!g.zen?.transition;
 }
 function reserve(g){
   if(busy||pendingEnd||dialog.open||!g.concert)return;
   if(g.concert.queue)return perform({kind:'cancel'});
 }
 function bindScore(hand,g,previous){
   const o=g.concert.offer,turn=g.turn;
   const foes=g.enemies.filter(e=>e.hp);
   const signature=JSON.stringify([g.seed,g.sector,g.floor,g.stage,turn,g.cardSerial,g.handKeys,g.hand,o]);
   const same=previous?.concertOrder===signature;
   const slots=same?previous.slots:[];
   const draft={concertOrder:signature,slots,intro:same?previous.intro:true,
     target:foes.find(e=>e.i===(same?previous.target:g.target))?.i??foes[0].i};
   const ready=()=>hand.isConnected&&handSelection===draft&&game===g&&g.turn===turn&&g.phase==='battle'&&
     g.concert?.offer===o&&!busy&&!pendingEnd&&!dialog.open&&!combat.playing&&!hand.classList.contains('dealing')&&!window.online?.concertBusy;
   const controls=main.querySelector('.battle .controls'),end=controls.querySelector('[data-do=end]');
   const energy=controls.querySelector('.energy');
   const keys=g.handKeys.slice();
   const options=[];
   hand.classList.add('picking','marking','lcPicking');
   for(const el of hand.querySelectorAll('button')){
     el.disabled=true;
     if(!el.dataset.do?.startsWith('play:'))continue;
     const i=Number(el.dataset.do.split(':')[1]),id=g.hand[i],c=cards[id],key=keys[i];
     if(c?.owner!=='concert'||c.type!=='攻撃')continue;
     const option={el,i,id,c,key};
     if(c.prelude&&concertKit.available(g,c)){
       const template=document.createElement('template');
       template.innerHTML=tile(id,'play:'+i,'',c);
       option.faces={full:template.content.firstElementChild.innerHTML,prelude:el.innerHTML};
     }
     options.push(option);
     el.onclick=()=>{
       if(!ready()||g.handKeys[i]!==key||g.hand[i]!==id||el.disabled)return;
       const last=slots.at(-1);
       if(last?.key===key&&!last.intro)slots.pop();
       else slots.push({id,key,intro:!slots.length&&draft.intro&&concertKit.available(g,c),target:draft.target});
       paint();
     };
   }
   controls.classList.add('lcOrdering');
   const panel=document.createElement('div');
   panel.className='lcArrangement';
   panel.innerHTML='<div class="lcScoreLine" aria-live="polite"></div><div class="lcScoreTools"></div>';
   const undo=document.createElement('button'),skip=document.createElement('button');
   undo.dataset.back='';undo.textContent='1曲戻す';
   skip.dataset.skip='';skip.textContent='手動へ';skip.title='予約せず手動に戻る（Esc）';
   end.dataset.perform='';end.classList.remove('readyEnd');end.textContent='まとめて演奏';
   controls.replaceChildren(energy,panel,undo,skip,end);
   const line=panel.firstElementChild,tools=panel.lastElementChild;
   undo.onclick=()=>{if(ready()&&slots.length){slots.pop();paint()}};
   draft.cancel=()=>{if(ready())perform({kind:'cancel'})};
   skip.onclick=draft.cancel;
   end.onclick=ev=>{
     ev.stopPropagation();
     if(ready()&&slots.length>=2&&slots.length<=o.size)perform({kind:'queue',slots:slots.map(x=>({...x}))});
   };
   function paint(){
     const full=slots.length>=o.size,blankCount=slots.filter(x=>x.blank).length;
     // Advance only the visible costs and cue state. A blank assumes a matching
     // draw. Queue execution still checks each card and target as it arrives.
     const view=Object.create(g),h=view.concert={...g.concert};
     let chain=0,perfect=slots.length===7,short=false,lastName='';
     const notes=slots.map((x,j)=>{
       const c=cards[x.id],i=keys.indexOf(x.key);
       const mode=x.intro?'prelude':concertKit.available(view,c)?'full':undefined;
       const cost=x.blank||view.cost(i,false,mode);
       const low=view.energy<cost;
       if(low||c&&!view.canPlay(i,false,mode))short=true;
       const rise=concertKit.rises(cost,h.record);
       if(h.record>=3&&cost===h.record+1)chain++;
       if(!rise||cost!==j+3)perfect=false;
       if(c){
         if(view.owns('s1_coin')&&view.rawCost(i,false,mode)>=3)view.cityCoin=true;
         if(view.genesisBound(i))view.chainSpent=true;
         const play=concertKit.prepare(view,c,cost,x.intro,i,mode);
         x.cue=!!play.cue;
       }else{
         h.attacked=true;h.rhythmKey=null;
         if(view.owns('s1_coin'))view.cityCoin=true;
       }
       h.record=Math.max(h.record,cost);
       h.window=rise;
       view.played++;view.free=false;
       view.energy+=(rise?Math.floor(cost*1.5):0)-cost+((x.intro?c?.prelude:c?.score)?.energy||0);
       if(x.intro)view.energy+=concertKit.preludeEnergy(view);
       const energy=view.energy,cue=x.cue;
       const name=x.blank?'空白':(x.intro?'前奏・':cue?'合いの手・':'')+c.name;
       lastName=name+(x.blank?' '+cost:'');
       const title=(j+1)+'曲目　'+name+(foes.length>1?'　対象 '+(x.target+1):'')+'　残り '+energy;
       return '<i class="'+(low?'lcShort':x.blank?'lcRest':'')+'" title="'+title+'" aria-label="'+title+'">'+cost+
         (foes.length>1?'<sub>'+(x.target+1)+'</sub>':'')+'</i>';
     }).join('');
     const {energy}=view,record=h.record;
     let canStart=false,canIntro=false,hasRise=false;
     for(const {el,i,c,key,faces} of options){
       const positions=[];
       slots.forEach((x,j)=>{if(x.key===key)positions.push(j+1)});
       const used=slots.some(x=>x.key===key&&!x.intro);
       const back=slots.at(-1)?.key===key&&used;
       const allowed=!full&&!used&&(slots.length>0||o.first==null||o.first===key);
       const intro=!slots.length&&concertKit.available(g,c);
       if(allowed)canStart=true;
       if(allowed&&intro)canIntro=true;
       el.disabled=!allowed&&!back;
       el.classList.toggle('lcSelectable',allowed);
       el.setAttribute('aria-pressed',String(positions.length>0));
       const label=positions.join('・')+'曲目';
       el.dataset.pickLabel=positions.length?label:'';
       const mode=intro&&draft.intro?'prelude':'full';
       // The physical card stays in the hand after a prelude. Show its
       // ordinary face as soon as it can be reserved again as a full note.
       if(faces&&el.dataset.face!==mode){
         el.dataset.face=mode;
         el.classList.toggle('lcIntro',mode==='prelude');
         el.innerHTML=faces[mode];
         if(mode==='full'){
           const type=el.querySelector(':scope > small');
           if(type)type.textContent='本奏';
         }
       }
       const cue=concertKit.build.canCue(view,c,i);
       const nextMode=intro?mode:undefined;
       const cost=view.cost(i,false,nextMode);
       const rising=allowed&&!short&&cost<=energy&&concertKit.rises(cost,record)&&view.canPlay(i,false,nextMode);
       el.classList.toggle('lcCrescendo',rising);
       if(rising)hasRise=true;
       if(c.cost<=2){
         let ribbon=el.querySelector('.lcRibbon');
         if(cue&&!ribbon){ribbon=document.createElement('span');ribbon.className='lcRibbon lcPick';el.append(ribbon)}
         if(cue)ribbon.textContent='合いの手 ＋2';
         else if(ribbon?.textContent.includes('合いの手'))ribbon.remove();
       }
       el.querySelector('.cost').textContent=cost;
       el.setAttribute('aria-label',c.name+'　'+(mode==='prelude'?'前奏 ':'')+cost+'コスト'+
         (rising?'　クレッシェンド発動':'')+(positions.length?'　'+label:'')+(back?'　選択を戻す':allowed?'　予約する':''));
     }
     const extra=2*Math.min(6,chain+g.concert.flourish)+(perfect||g.concert.perfect?12:0);
     const forecast=short?'エネルギー不足':'残り予想 '+energy+(energy>=9&&!g.concert.chordUsed?' ｜ '+(perfect?'七段完奏・':'')+'ラストコード 全体'+(2*energy+extra):'');
     const hint=!canStart?'予約できる攻撃がありません':o.first!=null?'選曲された札を選択':'手札の攻撃を演奏順に選択';
     line.innerHTML='<b class="choiceCount">予約 '+slots.length+' / '+o.size+'</b>'+
       (slots.length?'<div class="lcNotes">'+notes+'</div><small class="'+(short?'lcShort':'')+'">'+forecast+'</small>':'<strong>'+hint+'</strong>')+
       (hasRise?'<small class="lcGoldHint">↗ クレッシェンド</small>':'');
     tools.replaceChildren();
     if(canIntro){
       for(const intro of [true,false]){
         const b=document.createElement('button');
         b.textContent=intro?'前奏から':'本奏から';
         b.dataset.startMode=intro?'prelude':'full';
         b.setAttribute('aria-pressed',String(draft.intro===intro));
         b.onclick=()=>{if(ready()){draft.intro=intro;paint();tools.querySelector('[aria-pressed=true]')?.focus({preventScroll:true})}};
         tools.append(b);
       }
     }
     if(o.blanks){
       const label=document.createElement('small');
       label.textContent='空白 '+blankCount+'/'+o.blanks;
       tools.append(label);
       if(slots.length&&!full&&blankCount<o.blanks)for(let n=3;n<=9;n++){
         const b=document.createElement('button');
         b.textContent=n;b.dataset.blank=n;
         b.setAttribute('aria-label','空白の楽譜 '+n+'コスト');
         if(n===record+1)b.className='lcNext';
         b.onclick=()=>{if(ready()&&b.isConnected){slots.push({blank:n,target:draft.target});paint()}};
         tools.append(b);
       }
     }
     if(foes.length>1&&!full){
       const target=document.createElement('select');
       target.dataset.songTarget='';
       target.setAttribute('aria-label','次の曲の対象');
       for(const e of foes)target.add(new Option('敵'+(e.i+1)+' '+e.name+' HP '+e.hp,e.i,false,e.i===draft.target));
       target.onchange=()=>{if(ready())draft.target=+target.value};
       tools.append(target);
     }
     if(lastName){
       const latest=document.createElement('small');
       latest.className='lcLatest';latest.textContent=slots.length+'曲目　'+lastName;
       tools.append(latest);
     }
     if(!tools.childElementCount)tools.textContent='2曲以上で演奏できます';
     undo.disabled=!slots.length;
     end.disabled=slots.length<2;
   }
   paint();
   return draft;
 }

 return {mode,toggle,armed,sets,bindSets,statusMarks,removal,liveText,liveRibbon,castFace,placeHint,compare,lightUp,sync,reserve,arranging,bindScore,closeChoice,sprite,status,gauge,chordButton,playLastChord,preview,help,printed,use,relic,ribbon,pulse};
})();

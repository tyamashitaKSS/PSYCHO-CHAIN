'use strict';
const concertUI=(()=>{
 const live='kanade-another-live.png';
 const circle=['①','②','③'];
 function sprite(g){
   const bars=Array.from({length:23},(_,i)=>'<i style="--h:'+(18+Math.abs(Math.sin(i*4.2)*Math.cos(i*.4))*80).toFixed(1)+'%;--n:'+i+'"></i>').join('');
   return '<div class="sprite lcStage" data-heat="'+g.concert.heat+'" role="img" aria-label="鍵盤を弾くカナデと、後ろでサイリウムを振るシオン">'+
     '<div class="lcScreen" aria-hidden="true">'+
     '<i class="lcIdleFan" style="background-image:'+battleArt.background('concert/shion.png')+'"></i>'+
     '<i class="lcIdleSolo" style="background-image:'+battleArt.background('concert/poses.png')+'"></i></div>'+
     '<div class="lcSpectrum" aria-hidden="true">'+bars+'</div></div>';
 }
 function status(g){
   const h=g.concert;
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
       concertFX.prepareChord(skill.name,g.energy,height*1280>width*1400);
     });
   }
   const label=spent?'使用済み':ready?'全体 '+(g.energy*skill.rate+concertKit.build.chord(g))+'・全消費':skill.cost+'以上で全体攻撃';
   return btn(skill.id,'<b>'+skill.name+'</b><small>'+label+'</small>',
     'lcChord'+(ready?' ready':spent?' spent':''),
      (ready?'data-lc-show="'+concertFX.encoreFor(g.energy).tier+'"':'disabled'));
 }
 function playLastChord(){
   const g=game;
   if(dialog.open||busy||pendingEnd||selected>=0||handSelection||combat.playing||main.querySelector('.dealing')||!g?.canLastChord())return;
   const anchor=g.enemies.find(e=>e.hp>0).i;
   if(window.online?.duo)return online.send('lastChord',anchor,{energy:g.energy});
   if(g.lastChord())resolveAction(concertKit.lastChord.id,anchor);
 }
 function preview(sim){
   const el=main.querySelector('.lcGauge');
   if(!el||!game?.concert)return;
   const active=!!sim?.concert;
   if(!active&&el.classList.contains('lcLive')){el.outerHTML=gauge(game);return}
   el.innerHTML=meter(active?sim:game,active);
   el.classList.toggle('lcPreview',active);
 }
 function help(g){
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
   for(const lamp of [...main.querySelectorAll('.lcHeat i')].slice(0,p.heat)){
     handFX.flash(lamp,'0 0 1em #e4fdff',p.ms-delay,delay,{background:'linear-gradient(#fff 35%,#f584f6)'});
   }
 }
 function printed(g,c,i){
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

 return {sync,reserve,arranging,bindScore,closeChoice,sprite,status,gauge,chordButton,playLastChord,preview,help,printed,use,relic,ribbon,pulse};
})();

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
     '　最高消費 '+h.record+'　次の攻撃＋'+h.cheer+
     '　クレッシェンド '+h.steps+'回　影の護り '+(h.guardUses??0)+'/'+concertKit.guardLimit(g)+'回使用';
 }
 function trail(play){
   return Array.from({length:play.count},(_,i)=>{
     const beat=(play.start+i)%3;
     return concertKit.beats[beat]+(beat===0&&play.guardLimited?'（上限）':'');
   }).join(' → ');
 }
 function meter(g,preview=false){
   const h=g.concert,p=h.last;
   const heat=preview&&p?p.heat:h.heat;
   const lamps=[1,2].map(v=>'<i class="'+(heat>=v?'lit':'')+'"></i>').join('');
   const used=h.guardUses??0,limit=concertKit.guardLimit(g);
   const steps=concertKit.beats.map((name,i)=>{
     const focused=preview&&p?(i-p.start+3)%3<p.count:i===h.beat;
     const count=i===0?'<small class="lcGuardCount'+(used>=limit?' spent':'')+'">'+used+'/'+limit+'</small>':'';
     return '<em class="'+(focused?'lit':'')+'"><b>'+circle[i]+'</b>'+name+count+'</em>';
   }).join('');
   return '<span class="lcHeat">熱狂 '+lamps+'</span>'+
     '<span class="lcBeats">'+steps+'</span><span class="lcNumbers">'+
     (preview?'残り '+g.energy:'記録 '+h.record)+'<b>次撃＋'+h.cheer+'</b></span>';
 }
 function gauge(g){
   return btn('lcHelp',meter(g),'lcGauge','aria-label="シオンの合いの手'+status(g)+'　詳細を表示"');
 }
 function chordButton(g){
   const skill=concertKit.lastChord;
   const ready=g.enemies.some(e=>g.canLastChord(e.i)),spent=g.concert.chordUsed;
   const label=spent?'使用済み':ready?'全消費　'+g.energy*skill.rate+'ダメージ':skill.cost+'以上で発動';
   return btn(skill.id,'<b>'+skill.name+'</b><small>'+label+'</small>',
     'lcChord'+(ready?' ready':spent?' spent':''),'aria-haspopup="dialog" '+
      (ready?'data-lc-show="'+concertFX.encoreFor(g.energy).tier+'"':'disabled'));
 }
 function chooseTarget(){
   const g=game,{energy,turn}=g,skill=concertKit.lastChord;
   if(dialog.open||busy||pendingEnd||selected>=0||handSelection||!g.concert)return;
   const foes=g.enemies.filter(e=>g.canLastChord(e.i));
   if(!foes.length)return;
   const rows=foes.map(e=>{
     const sim=g.previewBattle(e.i);
     sim.lastChord(e.i);
     const after=sim.enemies[e.i],hit=sim.breakdown.find(k=>k.targetIndex===e.i);
     const block=hit?.shield?'　防御 '+hit.shield:'';
     return '<button data-lc-foe="'+e.i+'"><span><strong>'+(foes.length>1?e.i+1+'　':'')+e.name+'</strong>'+
       '<small>HP '+e.hp+' → '+after.hp+block+'</small></span><b>'+
       (after.hp?'−'+hit.damage:'撃破')+'</b></button>';
   }).join('');
   modal(skill.name,'<div class="lcSoloHead" data-lc-show="'+concertFX.encoreFor(energy).tier+'"><div style="background-image:'+battleArt.background('concert/cuts.png')+'"></div>'+
     '<small>シオン「アンコール！」</small><b>'+energy+' × '+skill.rate+' ＝ '+energy*skill.rate+'</b> 基本ダメージ</div>'+
     '<p>敵を1体選ぶと、残りのエネルギーをすべて使って発動します。ターンに1回。回復はありません。</p>'+
     '<div class="lcTargets">'+rows+'</div><div class="lcCancel">'+btn('close','やめる')+'</div>');
   for(const b of dialog.querySelectorAll('[data-lc-foe]')){
     b.onclick=()=>{
       if(!dialog.open||!dialog.contains(b))return;
       dialog.close();
       const i=Number(b.dataset.lcFoe);
       if(game!==g||g.turn!==turn||g.energy!==energy||busy||pendingEnd||!g.canLastChord(i))return;
       if(window.online?.duo)return online.send('lastChord',i,{energy});
       if(g.lastChord(i))resolveAction(skill.id,i);
     };
   }
 }
 function preview(sim){
   const el=main.querySelector('.lcGauge');
   if(!el||!game?.concert)return;
   const active=!!sim?.concert;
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
     '<p>戦闘開始時に敏捷−2。カードで得るブロックが減ります。影の護りは敏捷の影響を受けません。</p>'+
     '<ol><li>影の護り　1回につき'+concertKit.guard(g)+'ブロック。毎ターン2回まで。同じターンのクレッシェンド5回目から、3回目の護りを使えます。上限に達しても拍は進みます。</li>'+
     '<li>選曲　回復後に使えて記録を更新できる、最小コストの攻撃を山札から手札に加える。</li>'+
     '<li>声援　次の攻撃＋'+concertKit.voice(g)+'。選曲できなくても1枚引く。</li></ol>'+
     '<h4>前奏から始めよう</h4><p>各ターン最初の攻撃で、4コスト以上の曲を3コストで前奏にできます。手札に残った曲は本来の効果で使えます。両方払えるときはドラッグ後に選べます。</p>'+
     '<p>攻撃の実際の支払いが2で熱狂＋1、3以上で＋2。上限は2。合いの手が終わると1下がります。熱狂と次の拍は次ターンに持ち越します。</p>'+
     '<h4>3コスト以上でクレッシェンド発動</h4><p>攻撃に実際に払ったコストが3以上で、そのターンの攻撃の最高支払額を更新すると発動します。支払額の1.5倍のエネルギーを回復します（端数切り捨て）。同額では発動しません。スキルとパワーは記録に含みません。</p>'+
     '<p>前奏で3 → 4 → 6と攻撃すれば、残りは4 → 6 → 9。そこから9コストにも届きます。</p>'+
     '<h4>ラストコード</h4><p>エネルギーが9以上で点灯。残りをすべて使い、敵1体に消費量×2のダメージ。ターンに1回。カードを使わないのでクレッシェンドも合いの手も発動せず、次の攻撃カードへの声援は残ります。</p>'+
     '<p>消費量が増えるほどライブも華やかに。12で金色の照明、16で巨大な鍵盤、20以上で奏の専用カットインと虹色の光、花火が加わります。</p></article>');
 }
 function ribbon(g,c,i){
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
 function printed(g,c){
   const s={...c.score},h=g.concert;
   const bonus=(s.perStep||0)*h.steps;
   if(s.hit)s.hit=g.displayedAttack(s.hit+bonus+h.cheer);
   else if(s.block)s.block+=bonus;
   delete s.perStep;
   return concertKit.describe(s)+(c.playingPrelude?' 手札に残る。':'');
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
       '<span>'+printed(g,{score:s})+'</span><b>'+after+'</b></button>';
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
 return {sprite,status,gauge,chordButton,chooseTarget,preview,help,printed,use,relic,ribbon,pulse};
})();

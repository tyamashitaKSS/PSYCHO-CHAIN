'use strict';
window.addEventListener('DOMContentLoaded',()=>{
 if(window.online||window.lab||!/^https?:$/.test(location.protocol))return;
 const host='znyyanfyllcecwabxpir.supabase.co';
 const publishable='sb_publishable_Rey10satxUWgAodSyNhmIw_L83SF187';
 const el=s=>document.querySelector(s);
 const button=(op,label,cl='')=>'<button class="'+cl+'" data-party="'+op+'">'+label+'</button>';
 const bar=document.createElement('aside');
 bar.id='party';document.body.append(bar);
 let deferred=null;
 let state=null,token,socket,joined=false,ref=0,pending=false,timer,session=0,queued=false,end,painting=false;
 const titleButton=()=>button('open','協力プレイ　2〜4人','primary');
 const notice=msg=>{const node=el('#partyLog')||el('main #partyNotice')||el('#partyNotice');if(node)node.textContent=msg};
 function menu(){
   modal('協力プレイ　／　2〜4人','<article id="partyMenu"><p>スタイルとキャラクターを選び、ゲスト名を入力してください。</p>'+
    '<div class="partySelection"><div class="partyStyles" role="group" aria-label="スタイル">'+
    '<button type="button" value="normal">通常</button><button type="button" value="another">アナザー</button></div>'+
    '<select id="partyHero" aria-label="キャラクター"></select><div class="partyDifficulty" aria-live="polite"></div></div>'+
    '<nav><input id="guest" placeholder="ゲスト名" maxlength="16">'+button('create','ルーム作成','primary')+'</nav>'+
    '<nav><input id="invite" placeholder="招待コード（12桁）" maxlength="12">'+button('join','参加する')+'</nav>'+
    (journal.read('pc.party.code','')?button('resume','前回のルームに復帰'):'')+
    '<p>進行は最後の操作から7日間保存。同じブラウザで復帰できます。ブラウザのデータを消すと復帰できません。</p><output id="partyNotice"></output></article>');
   const select=el('#partyHero'),styles=dialog.querySelectorAll('.partyStyles button');
   const showDifficulty=()=>{el('#partyMenu .partyDifficulty').innerHTML=difficultyMeter(select.value)};
   const changeStyle=style=>{
     const base=select.selectedOptions[0]?.dataset.base;
     for(const b of styles)b.setAttribute('aria-pressed',b.value===style);
     const options=[];
     for(const [id,h] of Object.entries(heroes)){
       const key=style==='another'?yatoUI.anotherKey(id):id;
       if(!key)continue;
       const option=new Option((h.selectionName??h.name)+heroBetaLabel(key),key);
       option.dataset.base=id;
       option.selected=id===base;
       options.push(option);
     }
     select.replaceChildren(...options);
     showDifficulty();
   };
   for(const b of styles)b.onclick=()=>changeStyle(b.value);
   select.onchange=showDifficulty;
   changeStyle('normal');
   el('#guest').value=journal.read('pc.party.name','');
 }
 function lobby(){
   gameAudio.scene(null);
   const {members,code,i,connected}=state;
   main.innerHTML='<section class="partyLobby"><small>PSYCHO CHAIN　 /　 ONLINE</small><h2>メンバー募集中　'+members.length+' / 4</h2>'+
    '<div>招待コード　<code>'+code+'</code>　'+button('copy','コピー')+'</div><div class="seats">'+
    Array.from({length:4},(_,j)=>{const m=members[j];return '<div>'+(m?'<span style="'+(m.key==='steam'||m.key==='sumire'||m.key==='queen'||m.key==='yato'||m.key==='koga'||m.key==='concert'?selectionPortrait(m.key,true):portrait(m.key))+'"></span><b>'+(j+1)+'P　'+m.name+'</b>'+heroes[m.key].name+'<small>'+(!connected[j]?'再接続待ち':j===0?'ホスト':'参加済み')+(j===i?'　／　あなた':'')+'</small>':'空席')+'</div>'}).join('')+
    '</div><p>進路は多数決。同票ならホスト優先。生存者全員がターンを終えると敵が行動します。</p><nav>'+
    button('pause','中断')+(i?'ホストの開始を待っています':members.length>1&&connected.every(Boolean)?button('start','出撃する','primary'):'仲間の参加を待っています')+'</nav><output id="partyNotice"></output></section>';
 }
 function partner(j){
   const {room,members,code}=state,p=Run.restore(room.players[j]);
   modal((j+1)+'P　'+members[j].name+' ／ '+p.hero.name,
    '<article>招待コード　'+code+'　照準 '+(p.enemies?.[p.target]?.name||'—')+
    (p.alcor?'　'+(p.alcor.fire?'炎':alcorKit.critical(p)?'臨界':'極光剣')+'　侵蝕率 '+p.alcor.invasion+'%':'')+
    '　筋力 '+(p.strength||0)+'　血液 '+(p.blood||0)+(p.queenForge?'　鍛造 '+p.queenForge.total+'　花弁 '+p.queenForge.petals+'枚'+(p.queenForge.broken?'　'+cards[queenForgeKit.swords[p.queenForge.broken]].name+'粉砕中':''):p.queen?queenUI.status(p):p.concert?concertUI.status(p):p.koga?kogaUI.status(p):p.steam?steamUI.status(p):p.bj?sumireUI.status(p):p.yato?yatoUI.status(p):'　陰 '+(p.yin||0)+'　陽 '+(p.yang||0))+(p.duet?'　共鳴 '+p.duet.res+'/'+p.resonanceLimit+'　直前 '+(duetKit.roles[p.duet.last]||'―')+'　呼応 '+(p.duet.used.response?'済':'可')+'　合体技 '+(p.reserve.length?'保留':'未生成')+'　音紋 '+p.enemies.map(x=>p.duet.marks[x.i]||0).join(' / '):p.key==='ice'?'　氷弾 '+p.reserve.length:'')+(p.key==='chain'?'　連射 '+(p.volley||1):'')+
    (p.steam?.trace.length?'<br>発動順　'+steamUI.shortTrace(p.steam.trace):'')+
    '<p>パワー　'+(p.activePowers.map(id=>cards[id].name).join(' ／ ')||'なし')+'</p><p>手札　'+yatoUI.handNames(p)+'</p>'+
    '<nav>'+['よろしく！','攻撃します','待って！','防御します','ありがとう！','準備OK'].map((x,k)=>button('say-'+k,x)).join('')+'</nav>'+
    (game.phase==='battle'?game.enemies.map((e,k)=>button('pin-'+k,'◆ '+e.name)).join('')+game.hand.map((id,k)=>button('cardPin-'+k,'◆ '+(game.yato?game.handCard(k).name:cards[id].name))).join(''):'')+
    '<p>'+room.log.slice(-10).reverse().join('<br>')+'</p></article>');
 }
 const colors=['#72e6ff','#ffad67','#86ef94','#ff91cc'];
 const seat=j=>'[data-seat="'+j+'"]';
 let seen=0;
 function formation(){
   if(!state?.room)return;
   const {room,i,members}=state,field=el('.field');
   const others=members.map((_,j)=>j).filter(j=>j!==i);
   const positions=others.length===1?[[24,3,.82]]:others.length===2?[[26,1,.69],[19,8,.78]]:[[17,1,.59],[27.5,1.6,.65],[21,8,.76]];
   const me=el('#unit-1');
   me.dataset.seat=i;me.style.setProperty('--seat',colors[i]);
   me.classList.toggle('down',!game.hp);
   for(const [n,j] of others.entries()){
     const p=room.players[j].state;
     const [x,y,size]=positions[n],unit=document.createElement('button');
     unit.className='unit hero ally'+(p.hp?'':' down');
     unit.dataset.seat=j;unit.dataset.hero=p.key;unit.dataset.party='member-'+j;
     unit.style.cssText='--seat:'+colors[j]+';left:'+x+'cqw;top:'+y+'cqw;transform:translateX(-50%) scale('+size+');z-index:'+(n+1);
     unit.title=(j+1)+'P '+members[j].name+' ／ '+heroes[p.key].name;
     unit.innerHTML=(p.key==='chain'?throwFX.gates(p.volley,p.fullAwakening):'')+
       (p.queenForge||p.queen?queenUI.sprite(p):p.concert?concertUI.sprite(p):p.koga?kogaUI.sprite(p):p.steam?steamUI.sprite():p.elias?eliasUI.sprite(p):p.jeff?jeffUI.sprite(Run.restore(room.players[j])):p.alcor?alcorSprite(p):p.duet?duetUI.sprite(p.duet):'<div class="sprite'+(p.beast?' beast':'')+'" style="'+portrait(p.key)+'"></div>')+
       (p.key==='ice'?p.reserve.map(iceFX.spear).join(''):'')+
       '<span class="seatLabel">'+(j+1)+'P</span>'+
       '<div class="allyVitals">'+healthBar(p.hp,p.max,p.block)+'</div>';
     field.append(unit);
     if(p.key==='ice')iceFX.sync([],unit,p);
   }
   for(const [j,m] of members.entries()){
     const unit=el(seat(j));
     if(!room.players[j].state.hp||room.done[j]||!state.connected[j]){
       const badge=document.createElement('strong');badge.className='seatReady';
       badge.textContent=!state.connected[j]?'切断':!room.players[j].state.hp?'戦闘不能':'✓ 終了';
       unit.append(badge);
     }
   }
 }
 function voteMarks(){
   state.room.votes.forEach((v,j)=>{
     if(v==null)return;
     for(const b of main.querySelectorAll('[data-do="visit:'+v+'"]')){
       let list=b.querySelector('.votes');
       if(!list){list=document.createElement('span');list.className='votes';b.append(list)}
       list.insertAdjacentHTML('beforeend','<b style="--seat:'+colors[j]+'">'+(j+1)+'P</b>');
     }
   });
 }
 function status(p,j){
   if(!state.connected[j])return '切断';
   if(p.zen?.vote!=null)return '投票済み';
   if(p.zen?.step==='climb')return '続行を選択中';
   if(p.zen?.step==='ready')return '準備完了';
   if(!p.hp)return '戦闘不能';
   if(p.phase==='battle')return (state.room.done[j]?'✓ 終了':'◆'+p.block+' ⚡'+p.energy);
   if(state.room.votes[j]!=null)return '投票済み';
   const choice=state.room.choices?.[j];
   return (p.phase==='map'&&choice?'✓ ':'')+(choice||({amane:'手ほどきを選択中',kuze:'支給品を選択中',itome:'身体機能を選択中',kuon:'覚醒を選択中',rematch:'再戦の投票中',duelWon:'再戦勝利',alice:'アリスと会話中',aliceCards:'カード選択中',shop:'買い物中',rest:'休憩中',reward:'報酬選択中',event:'選択中',map:'進路選択中'})[p.phase]||'完了');
 }
 function announce(entry){
   const actor=el(seat(entry.i));
   if(!actor||!entry.card)return;
   const rect=actor.querySelector('.sprite').getBoundingClientRect();
   const note=document.createElement('div');
   note.className='partyAction';note.dataset.actor=entry.i;
   note.style.cssText='--seat:'+colors[entry.i]+';left:'+(rect.left+rect.width/2)+'px;top:'+(rect.top+rect.height*.17)+'px';
   note.textContent=(entry.i+1)+'P　'+(entry.side!=null?yatoKit.faces[cards[entry.card].raw||entry.card][entry.side].name:entry.card===concertKit.lastChord.id?concertKit.lastChord.name:cards[entry.card]?.name||(entry.events.some(e=>e[2]==='koga')?'マックスへの命令':'カード'));
   document.querySelector('#effects').append(note);
   if(motion)note.animate([{opacity:0,translate:'-50% 5px'},{opacity:1,translate:'-50% -10px',offset:.18},{opacity:1,translate:'-50% -19px',offset:.78},{opacity:0,translate:'-50% -30px'}],{duration:1050});
   setTimeout(()=>note.remove(),1050);
 }
 function replay(entries,mine){
   const {room,i}=state;
   let finish=0;
   entries.forEach((entry,k)=>{
     const selector=seat(entry.i),actor=el(selector);
     if(!actor)return;
     const events=entry.events,player=room.players[entry.i].state;
     const cast=entry.i===i&&capturePower(events);
     const flight=motion&&throwFX.play(events,selector,entry.card,entry.target,player,entry.side,entry.poker);
     finish=Math.max(finish,combat.attack(actor,player,events,flight,entry.card,entry.performer));
     const delay=Math.min(k*70,280);
     if(flight?.card?.violette)finish=Math.max(finish,delay+(mine.phase==='battle'?flight.card.ms:flight.card.end));
     if(flight?.card?.reiji&&!flight.card.quick)finish=Math.max(finish,delay+flight.card.ms);
     if(flight)finish=Math.max(finish,(flight.rose?.ms||flight.impact)+delay);
     if(motion&&player.key==='queen')for(const e of events){
       if(e[2]==='queen')finish=Math.max(finish,queenFX.duration(e[1],e[3])+delay);
     }
     if(motion&&player.key==='steam')finish=Math.max(finish,steamUI.duration(events,flight)+delay);
     if(motion&&events.some(eliasUI.isTrigger))finish=Math.max(finish,eliasUI.triggerDuration(events,flight)+delay);
     if(motion&&events.some(jeffUI.isRevival))finish=Math.max(finish,(flight?.impact||0)+delay+jeffUI.revivalTime+100);
     const active=session;
     const run=()=>{
       if(active!==session||!state||game?.floor!==mine.floor||game?.phase!=='battle')return;
       const root=el(selector);
       if(root){
         if(entry.i===i)announce(entry);
         const hold=animate(flight,cast,player,root,events,entry.card);
         if(player.key==='sumire'&&mine.phase!=='battle'&&hold)
           finish=Math.max(finish,hold/effectSpeed());
       }
     };
     if(delay||mine.phase==='battle')setTimeout(run,flight?.card?.reiji?delay/effectSpeed():delay);else run();
   });
   return finish;
 }
 // Cursor packets are ephemeral, use their own topic and never trigger a game sync.
 const pointers=new Map();
 let cursor=null,lastSent=0,cursorTimer;
 const pointerTopic=()=> 'realtime:cursor-'+state.topic;
 function clearPointers(){
   cursor=null;
   clearTimeout(cursorTimer);
   for(const item of pointers.values())item.node.remove();
   pointers.clear();
 }
 function sendCursor(){
   if(!joined||!state?.room)return;
   lastSent=performance.now();
   const p={i:state.i,floor:game.floor,phase:game.phase,turn:game.turn,...cursor};
   emit('broadcast',{type:'broadcast',event:'pointer',payload:p},pointerTopic());
 }
 function track(e){
   if(!state?.room||!game||dialog.open)return;
   const rect=main.getBoundingClientRect();
   const x=(e.clientX-rect.left)/rect.width,y=(e.clientY-rect.top)/rect.height;
   if(x<0||x>1||y<0||y>1)return hideCursor();
   cursor={x,y};
   clearTimeout(cursorTimer);
   cursorTimer=setTimeout(sendCursor,Math.max(0,70-performance.now()+lastSent));
 }
 function hideCursor(){if(cursor){cursor=null;clearTimeout(cursorTimer);sendCursor()}}
 for(const type of ['pointermove','pointerdown','pointerup'])document.addEventListener(type,track,true);
 window.addEventListener('blur',hideCursor);
 document.addEventListener('pointerleave',hideCursor);
 document.addEventListener('pointercancel',hideCursor);
 document.addEventListener('keydown',e=>{if(e.key==='Escape')hideCursor()});
 function receive(p){
   if(!state?.room||!p||!Number.isInteger(p.i)||p.i===state.i||!state.connected[p.i])return;
   const j=p.i,player=state.room.players[j]?.state;
   let item=pointers.get(j);
   if(!player||!el('.field')&&game.phase==='battle'||p.phase!==game.phase||p.floor!==game.floor||p.turn!==game.turn||
     !Number.isFinite(p.x)||!Number.isFinite(p.y)||Math.max(p.x,p.y)>1||Math.min(p.x,p.y)<0){
     if(item)item.node.hidden=true;
     return;
   }
   if(!item){
     const node=document.createElement('div');node.className='partyPointer';
     node.style.setProperty('--seat',colors[j]);node.dataset.pointer=j;
     node.innerHTML='<div class="cursorMark" aria-hidden="true"><svg viewBox="0 0 24 28"><path d="M2 1L21 15 12 16 7 25Z"/></svg></div>';
     document.body.append(node);item={node};pointers.set(j,item);
   }
   const {node}=item,rect=main.getBoundingClientRect();
   item.last=performance.now();node.hidden=false;
   const x=rect.left+p.x*rect.width,y=rect.top+p.y*rect.height;
   node.querySelector('.cursorMark').style.transform='translate('+x+'px,'+y+'px)';
 }
 setInterval(()=>{
   if(cursor&&performance.now()-lastSent>950){
     if(dialog.open||document.hidden)hideCursor();else sendCursor();
   }
   for(const {node,last} of pointers.values())if(performance.now()-last>2400)node.hidden=true;
 },400);
 function paint(){
   if(!state)return;
   if(routeInk.active||busy||document.body.classList.contains('aiming')){
     if(!painting){painting=true;setTimeout(()=>{painting=false;paint()},50)}
     return;
   }
   const {i,members,room,connected}=state;
   if(!room)return lobby();
   document.body.classList.add('inParty');
   const old=game,mine=Run.restore(room.players[i]);
   const keep=selected>=0&&mine.hand?.[selected]===old?.hand?.[selected]&&mine.turn===old?.turn?selected:-1;
   const entries=(room.effects||[]).filter(e=>e.id>seen);
   // Keep later actions queued until both casts have finished.
   if(motion&&old?.phase==='battle'&&old.floor===mine.floor){
     const copy=entries.findIndex(e=>e.card&&e.events.some(ev=>ev[3]==='apollo'));
     if(copy>=0){
       const entry=entries[copy],active=session;
       seen=entry.id;
       busy=true;
       const delay=replay(entries.slice(0,copy),mine);
       setTimeout(async()=>{
         if(active!==session)return;
         try{
           if(entry.i===i)announce(entry);
           await jeffUI.playApollo(jeffUI.apolloParts(entry.events),room.players[entry.i].state,
             seat(entry.i),entry.card,entry.target,entry.i===i&&capturePower(entry.events),()=>active===session);
         }finally{if(active===session){busy=false;paint();flushEnd()}}
       },delay/effectSpeed());
       return;
     }
   }
   seen=Math.max(seen,room.effectId||0);
   if(old?.phase==='battle'&&old.floor===mine.floor&&entries.length){
     const round=entries.filter(e=>e.events.some(ev=>ev[2]==='enemyAction'||ev[2]==='infinityRevive'));
     const duration=replay(entries.filter(e=>!round.includes(e)),mine);
     if(round.length&&!motion)combat.quickRound(round.map(e=>({actor:room.players[e.i].state,events:e.events})),mine.stage);
     if(round.length&&motion){
       const streams=round.map(e=>({
         events:e.events,actor:room.players[e.i].state,root:el(seat(e.i)),
         status:bar.querySelector('[data-party="member-'+e.i+'"] .partyVitals')
       })).filter(s=>s.root);
       busy=true;
       notice('敵の行動中');
       const active=session;
       setTimeout(async()=>{
         if(kogaFX.cutFinished)await kogaFX.cutFinished;
         if(active!==session)return;
         busy=false;combat.round(streams,mine,paint);
       },duration/effectSpeed());
       return;
     }
     if(duration&&mine.phase==='battle'){
       busy=true;
       setTimeout(()=>{busy=false;paint();flushEnd()},duration/effectSpeed());
       return;
     }
     if(mine.phase!=='battle'&&motion){
       busy=true;
       const active=session;
       const fade=mine.phase==='lost'?380:combat.fadeDuration/effectSpeed();
       if(mine.phase!=='lost')for(const foe of main.querySelectorAll('.foe'))foe.animate([{opacity:1},{opacity:0}],{duration:fade,delay:duration,fill:'forwards'});
       setTimeout(async()=>{
         if(kogaFX.cutFinished)await kogaFX.cutFinished;
         if(active===session){busy=false;paint()}
       },duration+fade);
       return;
     }
   }
   if(old?.phase!==mine.phase||old?.turn!==mine.turn)clearPointers();
   for(const [j,item] of pointers)if(!connected[j])item.node.hidden=true;
   game=mine;
   if(old?.phase!==mine.phase)dialog.close();
   document.body.classList.toggle('partyBattle',mine.phase==='battle');
   render(!old&&mine.phase==='battle');
   if(old?.phase==='event')showEventCard(mine,old.deck.length);
   if(old?.phase==='map'&&mine.phase==='battle'){
     combat.opening(room.players.map(({state:actor},j)=>({root:el(seat(j)),actor})));
   }
   if(mine.phase==='map')voteMarks();
   if(keep>=0&&mine.phase==='battle'&&!room.done[i]){
     const card=cards[mine.hand[keep]];
     if(card.targetMode!=='single'||mine.enemies[old.target]?.hp){
       if(card.targetMode==='single')mine.target=old.target;
       selected=keep;battle();
     }
   }
   const waiting=!connected.every(Boolean);
   const compactVitals=phoneBattle.portrait.matches||
     phoneBattle.mobile.matches&&(game.bj||game.queenForge||game.queen||game.yato||game.koga||game.concert);
   bar.innerHTML=members.map((m,j)=>{
     const p=room.players[j].state;
     const text=status(p,j);
     const vitals=compactVitals?'♥'+p.hp+' '+text:'♥ '+p.hp+'　'+text;
     return button('member-'+j,'<span style="'+(m.key==='steam'||m.key==='sumire'||m.key==='queen'||m.key==='yato'||m.key==='koga'||m.key==='concert'?selectionPortrait(m.key,true):portrait(m.key))+'"></span><b>'+(j+1)+'P '+m.name+'</b><output class="partyVitals">'+vitals+'</output>',i===j?'self':'');
   }).join('')+'<output id="partyLog"></output>'+button('pause','中断');
   members.forEach((_,j)=>{
     const b=bar.querySelector('[data-party="member-'+j+'"]');
     b.style.setProperty('--seat',colors[j]);b.title=b.innerText;
     const p=room.players[j].state;
     b.style.setProperty('--hp',p.hp/p.max*100+'%');
     if(!connected[j]||!p.hp||room.done[j])b.classList.add('inactive');
   });
   const last=room.log.at(-1)||'';
   const signal=/^\dP　(?:注目　|よろしく！|攻撃します|待って！|防御します|ありがとう！|準備OK)/.test(last);
   notice(waiting?'一時停止 ／ 再接続待ち':mine.phase!=='battle'||signal||last.startsWith((i+1)+'P　')?last||'全員で進路を投票':'');
   if(mine.phase==='battle'&&(waiting||room.done[i]||!mine.hp)){
     for(const b of main.querySelectorAll('.hand button,[data-do=end],.kgAction,.zenUse,.lcChord,.rqJudge,.bjAction'))b.disabled=true;
     const end=main.querySelector('[data-do=end]');if(end)end.textContent=mine.hp?'仲間の行動待ち':'戦闘不能';
   }
   if(!waiting&&mine.phase==='battle'&&mine.hp&&!room.done[i]&&mine.queenForge?.closing&&!dialog.open){
     pendingEnd={run:mine,turn:mine.turn};
     flushEnd();
   }
 }
 // Only the update topic requests an authoritative snapshot.
 function emit(event,payload,topic='realtime:'+state.topic){
   if(socket?.readyState===1)socket.send(JSON.stringify({topic,event,payload,ref:String(++ref)}));
 }
 function broadcast(){emit('broadcast',{type:'broadcast',event:'update',payload:{}})}
 function connect(){
   const ws=socket=new WebSocket('wss://'+host+'/realtime/v1/websocket?apikey='+publishable+'&vsn=1.0.0');
   ws.onopen=()=>{if(socket===ws)emit('phx_join',{config:{broadcast:{self:false},presence:{enabled:false},postgres_changes:[]}})};
   ws.onmessage=e=>{
     if(ws!==socket)return;
     const m=JSON.parse(e.data);
     if(m.event==='phx_reply'&&m.topic==='realtime:'+state.topic&&m.payload.status==='ok'&&!joined){joined=true;emit('phx_join',{config:{broadcast:{self:false},presence:{enabled:false},postgres_changes:[]}},pointerTopic());broadcast();request('sync')}
     if(m.event==='broadcast'&&m.topic===pointerTopic())receive(m.payload?.payload);
     if(m.event==='broadcast'&&m.topic==='realtime:'+state.topic)request('sync');
   };
   ws.onclose=()=>{if(ws===socket){joined=false;socket=null;schedule()}};
 }
 function schedule(){
   clearTimeout(timer);
   if(state)timer=setTimeout(()=>{
     if(!socket)connect();
     emit('heartbeat',{},'phoenix');request('sync');
   },joined&&state.room&&state.connected.every(Boolean)?15000:3500);
 }
 // Allow the static client and Edge Function to roll out independently.
 // The old client cannot forecast fixed formations. A new client can still
 // restore rooms served by the previous rules during a staged rollout.
 let protocol=3;
 async function api(op,extra={},retry=true){
   const res=await fetch('https://'+host+'/functions/v1/psycho-chain',{method:'POST',headers:{'Content-Type':'application/json'},
    signal:AbortSignal.timeout(12000),body:JSON.stringify({op,version:protocol,token,code:state?.code,rev:state?.rev,...extra})});
   if(!res.ok)throw Error('通信できません。再試行してください');
   const result=await res.json();
   if(retry&&result.error==='ページを更新してください'){
     protocol=protocol===3?2:3;
     return api(op,extra,false);
   }
   return result;
 }
 async function request(op,extra={}){
   if(pending){
     if(op==='sync')queued=true;
     else if(pending==='sync'&&!deferred)deferred={op,extra};
     else notice('処理中です');
     return;
   }
   const current=session;
   pending=op;
   if(op==='act')notice('送信中…');
   try{
     const result=await api(op,extra);
     if(current!==session)return;
     if(result.error){
       notice(result.error);
       if(state&&op!=='sync')queued=true;
       return;
     }
     const refresh=!state||state.rev!==result.rev||String(state.connected)!==String(result.connected);
     if(!state){
       if(!dialog.open||!el('#partyMenu')||game)return;
       dialog.close();journal.write('pc.party.code',result.code);
       journal.write('pc.party.name',result.members[result.i].name);
     }
     state={...state,...result};
     if(!socket)connect();
     if(result.changed&&joined)broadcast();
     if(refresh){
       if(document.body.classList.contains('aiming'))document.dispatchEvent(new Event('party-update'));
       paint();
     }
     else if(op==='sync'&&el('#partyLog')?.textContent.includes('通信エラー'))notice('接続しました');
   }catch(e){
     if(current===session){notice('通信エラー。'+(state?'再接続中…':'再試行してください'));queued=!!state&&op!=='sync'}
   }finally{
     if(current===session){
       pending=false;
       if(deferred){const d=deferred;deferred=null;request(d.op,d.extra)}
       if(end&&state){const q=end;end=null;if(game?.phase==='battle'&&game.turn===q.turn&&game.floor===q.floor&&!state.room.done[state.i])send('end',q.arg)}
       if(queued&&state){queued=false;request('sync')}
       else schedule();
     }
   }
 }
 function leave(){
   if(state){
     const ws=socket,topic='realtime:'+state.topic;
     api('pause').then(()=>{if(ws?.readyState===1)ws.send(JSON.stringify({topic,event:'broadcast',payload:{type:'broadcast',event:'update',payload:{}},ref:'exit'}))}).catch(()=>{}).finally(()=>ws?.close());
   }
   clearPointers();seen=0;document.body.classList.remove('partyBattle');
   session++;state=socket=end=deferred=null;joined=pending=queued=false;clearTimeout(timer);
   document.body.classList.remove('inParty');bar.innerHTML='';dialog.close();title();
 }
 function send(op,arg,extra={}){
   if(pending&&op==='end'){end={floor:game.floor,turn:game.turn,arg};return}
   if(!state?.room||!state.connected.every(Boolean))return;
   request('act',{action:{op,arg,...extra,turn:game.turn,floor:game.floor,seq:state.room.seq[state.i]+1}});
 }
 function command(op,arg){
   if(['start','hero'].includes(op)){leave();return true}
   if(!['gift','visit','choose','skip','upgrade','payRelic','rest','respond','leave','pay','remove','enemy'].includes(op))return false;
   send(op,['visit','upgrade','respond','pay','remove','enemy'].includes(op)?Number(arg):arg);
   dialog.close();return true;
 }
 document.addEventListener('click',e=>{
   const b=e.target.closest('[data-party]');if(!b||busy)return;
   if(b.disabled)return;
   gameAudio.play('confirm');
   const [op,arg]=b.dataset.party.split('-');
   if(op==='open')return menu();
   if(op==='pause')return leave();
   if(op==='member')return partner(+arg);
   if(op==='copy')return navigator.clipboard.writeText(state.code).then(()=>notice('コピーしました')).catch(()=>notice('招待コードを選択してコピーしてください'));
   if(['pin','cardPin','say'].includes(op)){send(op,+arg);dialog.close();return}
   if(op==='start')return request('start');
   token=journal.read('pc.party.token','');
   if(!token){
     token=Array.from(crypto.getRandomValues(new Uint8Array(32)),x=>x.toString(16).padStart(2,'0')).join('');
     if(!journal.write('pc.party.token',token))return notice('ブラウザの保存を許可してください');
   }
   const code=op==='resume'?journal.read('pc.party.code',''):el('#invite').value.trim().toUpperCase();
   notice('接続中…');
   request(op==='resume'?'sync':op,{name:el('#guest').value.trim(),key:el('#partyHero').value,code});
 });
 window.addEventListener('online',()=>{if(state)request('sync')});
 function previewParty(){
   const {room,i,connected}=state;
   if(!room||!connected.every(Boolean)||room.done[i])return null;
   const player=Run.restore(room.players[i]);
   if(!player.hp||player.phase!=='battle'||player.floor!==game.floor||player.turn!==game.turn)return null;
   return {player,allies:room.players.filter((_,j)=>j!==i).map(p=>p.state)};
 }
 window.online={get concertBusy(){return !!(pending||painting||!state?.connected.every(Boolean))},get seats(){return state?.room?.players.map(p=>p.state)},get seatIndex(){return state?.i},get finished(){return state?.room?.done[state.i]},get inkId(){return state?.code+'.'+state?.i},previewParty,formation,titleButton,reset(){},sync(){},get allies(){return state?.room?.players.filter((_,j)=>j!==state.i).map(p=>p.state)||[]},get duo(){return !!state?.room},command,leave,send};
 if(el('.title'))title();
});

'use strict';
// The public and local clients both replace the whole battle when painting.
// A press owns its DOM node, and choice callbacks own the Run they opened on.
function partyCanContinue(room,i,shownSeq){
 const p=room?.players[i].state;
 return game?.coop&&game.phase==='battle'&&p?.phase==='battle'&&p.hp&&!room.done[i]&&
   shownSeq===room.seq[i]&&game.sector===p.sector&&game.path.at(-1)===p.path.at(-1)&&
   game.stage===p.stage&&game.turn===p.turn&&
   game.hand.length===p.hand.length&&game.hand.every((id,j)=>id===p.hand[j]&&game.handKeys[j]===p.handKeys[j]);
}
function partyChoosing(){
 return cardCast.active||dialog.open||selected>=0||handSelection||
   (game.elias||game.steam)&&eliasUI.showing(game)||main.querySelector('button:active,[data-pad-holding]');
}
function partyInputActive(continuing,finished){
 return routeInk.active||busy||document.body.classList.contains('aiming')||
   continuing&&partyChoosing()||finished&&main.querySelector('.cancelEnd:is(:active,[data-pad-holding])');
}
function partyPreview(room,i,shownSeq){
 if(!partyCanContinue(room,i,shownSeq))return null;
 return {player:Run.restore(room.players[i]),allies:room.players.filter((_,j)=>j!==i).map(p=>p.state)};
}
// A local cast owns the same controls as in solo play. Ally effects must
// never take the input lock, even if several seats act on the same frame.
const partyColors=['#72e6ff','#ffad67','#86ef94','#ff91cc'];
function partyBattleControls(g){
 const {paused,finished}=online;
 if(!paused&&!finished&&g.hp)return;
 for(const b of main.querySelectorAll('.hand button,.kgAction,.zenUse,.lcChord,.rqJudge,.qfStrip [data-do=qfSwing],.bjAction,[data-do=redraw]'))b.disabled=true;
 const end=main.querySelector('[data-do=end]');
 if(!end)return;
 const cancel=!paused&&finished&&g.canCancelEnd();
 end.disabled=!cancel;
 end.classList.remove('readyEnd');
 end.classList.toggle('cancelEnd',!!cancel);
 end.textContent=cancel?'終了を取り消す':!g.hp?'戦闘不能':paused?'再接続待ち':'仲間の行動待ち';
 if(cancel)end.title='仲間がターンを終了するまで取り消せます';
}
function partyVoteMarks(room,i){
 const count=room.votes.filter(v=>v!=null).length;
 const voted=room.votes[i]!=null;
 const title=main.querySelector('.directions > div > b');
 if(title)title.textContent=(voted?'投票済み（変更可）':game.floor?'次の行き先を選択':'出発地点を選択')+'　'+count+' / '+room.votes.length;
 for(const button of main.querySelectorAll('[data-do^="visit:"]')){
   const id=Number(button.dataset.do.split(':')[1]);
   button.setAttribute('aria-pressed',room.votes[i]===id);
   button.querySelector('.votes')?.remove();
   const list=document.createElement('span');
   list.className='votes';
   room.votes.forEach((v,j)=>{
     if(v!==id)return;
     const mark=document.createElement('b');
     mark.style.setProperty('--seat',partyColors[j]);
     mark.textContent=(j+1)+'P';list.append(mark);
   });
   if(list.childElementCount)button.append(list);
 }
}
function partyFormation({room,i,members,connected}){
 const field=main.querySelector('.field');
 const seats=room.players.map((_,j)=>j);
 const others=seats.filter(j=>j!==i);
 const positions=others.length===1?[[24,3,.82]]:others.length===2?[[26,1,.69],[19,8,.78]]:[[17,1,.59],[27.5,1.6,.65],[21,8,.76]];
 const me=main.querySelector('#unit-1');
 me.dataset.seat=i;me.style.setProperty('--seat',partyColors[i]);
 me.classList.toggle('down',!game.hp);
 for(const [n,j] of others.entries()){
   const p=room.players[j].state;
   const [x,y,size]=positions[n],unit=document.createElement('button');
   unit.className='unit hero ally'+(p.hp?'':' down');
   unit.dataset.seat=j;unit.dataset.hero=p.key;
   if(members)unit.dataset.party='member-'+j;
   else unit.dataset.net='partner';
   unit.style.cssText='--seat:'+partyColors[j]+';left:'+x+'cqw;top:'+y+'cqw;transform:translateX(-50%) scale('+size+');z-index:'+(n+1);
   unit.title=(j+1)+'P '+(members?members[j].name+' ／ ':'')+heroes[p.key].name;
   unit.innerHTML=(p.key==='chain'?throwFX.gates(p.volley,p.fullAwakening):'')+
     (p.queenForge||p.queen?queenUI.sprite(p):p.concert?concertUI.sprite(p):p.koga?kogaUI.sprite(p):p.rime?rimeSprite(p):p.steam?steamUI.sprite():p.elias?eliasUI.sprite(p):p.jeff?jeffUI.sprite(Run.restore(room.players[j])):p.alcor?alcorSprite(p):p.duet?duetUI.sprite(p.duet):'<div class="sprite'+(p.beast?' beast':'')+'" style="'+portrait(p.key)+'"></div>')+
     (p.key==='ice'?p.reserve.map(iceFX.spear).join(''):'')+
     '<span class="seatLabel">'+(j+1)+'P</span>'+
     '<div class="allyVitals">'+healthBar(p.hp,p.max,p.block)+'</div>';
   field.append(unit);
   if(p.rime)rimeStyle.rest(unit.querySelector('.riFighter'));
   if(p.key==='ice')iceFX.sync([],unit,p);
 }
 for(const j of seats){
   const unit=main.querySelector('[data-seat="'+j+'"]');
   const offline=connected?.[j]===false;
   if(!room.players[j].state.hp||room.done[j]||offline){
     const badge=document.createElement('strong');badge.className='seatReady';
     badge.textContent=offline?'切断':!room.players[j].state.hp?'戦闘不能':'✓ 終了';
     unit.append(badge);
   }
 }
}
function partyFeedback(previous,room,i,entries,local){
 const layer=document.getElementById('effects');
 const before=previous?.players[i].state,now=room.players[i].state;
 if(!before||before.phase!=='battle'||!main.querySelector('.battle')||before.floor!==now.floor||
    before.sector!==now.sector||before.stage!==now.stage){
   layer.querySelectorAll('.partyActions,.partyAction,.partyDelta').forEach(node=>node.remove());
   return 0;
 }
 const plays=new Map(),damage=new Map();
 let lastContact=0;
 const inMotion=motion&&!document.hidden&&!matchMedia('(prefers-reduced-motion: reduce)').matches;
 for(const entry of entries){
   if(entry.i===i)continue;
   const actor=room.players[entry.i].state;
   const root=inMotion&&main.querySelector('[data-seat="'+entry.i+'"]');
   if(root)lastContact=Math.max(lastContact,combat.ally(root,actor,entry));
   else gameAudio.action(actor.key,entry.events);
   if(local)for(const [target,,kind,amount] of entry.events){
     if(kind==='hit'&&target>=0&&amount>0)damage.set(target,(damage.get(target)||0)+amount);
   }
   if(entry.card)plays.set(entry.i,entry);
 }
 if(!inMotion)return 0;
 const unit=j=>main.querySelector(j===i?'#unit-1':'[data-seat="'+j+'"]');
 // One short cue per actor and one net change per unit, even after a burst
 // of simultaneous attacks. New cues replace old ones in the same spot.
 function cue(sprite,key,label,color,card=false){
   layer.querySelector('[data-party-cue="'+key+'"]')?.remove();
   const el=document.createElement('span');
   el.className=card?'partyAction':'partyDelta';
   el.dataset.partyCue=key;
   el.style.setProperty('--seat',color);
   el.textContent=label;
   // On phones the three ally sprites can be narrower than a card name.
   // Keep their labels in seat order above the row, clear of enemy targets.
   const ally=card&&phoneBattle.portrait.matches&&sprite.closest('.ally');
   let stack;
   if(ally){
     stack=layer.querySelector('.partyActions')||document.createElement('div');
     stack.className='partyActions';
     const column=unit(i).getBoundingClientRect();
     stack.style.cssText='left:'+column.left+'px;width:'+column.width+'px;top:'+(ally.getBoundingClientRect().top-3)+'px';
     el.style.order=ally.dataset.seat;
     if(!stack.isConnected)layer.append(stack);
     stack.append(el);
   }else{
     const r=sprite.getBoundingClientRect();
     el.style.left=(r.left+r.width/2)+'px';
     el.style.top=(r.top+r.height*(card ? .17 : .52))+'px';
     layer.append(el);
   }
   const anim=el.animate(stack?[{opacity:1},{opacity:1,offset:.72},{opacity:0}]:
     [{opacity:1,translate:'-50% 0'},{opacity:1,offset:.63},{opacity:0,translate:'-50% -1.5em'}],
     {duration:(card?760:520)/effectSpeed(),easing:'ease-out'});
   anim.onfinish=anim.oncancel=()=>{
     el.remove();
     if(stack&&!stack.childElementCount)stack.remove();
   };
 }
 function change(sprite,key,a,b){
   if(!sprite||!a||!b)return;
   const hp=b.hp-a.hp,block=b.block-a.block;
   if(!hp&&!(block>0))return;
   const label=hp?(hp>0?'＋'+hp:'−'+(-hp)):'◆ ＋'+block;
   cue(sprite,key,label,hp<0?'#ff9c99':hp>0?'#95ffac':'#8eeaff');
   sprite.animate([{filter:'brightness(1.65)'},{filter:'brightness(1)'}],180/effectSpeed());
 }
 for(const [j,entry] of plays){
   const sprite=unit(j)?.querySelector('.sprite');
   if(!sprite)continue;
   const card=cards[entry.card];
   const name=(entry.side!=null?yatoKit.faces[card.raw||entry.card][entry.side].name:
     entry.card===concertKit.lastChord.id?concertKit.lastChord.name:card?.name||'マックスへの命令');
   cue(sprite,'card'+j,(j+1)+'P　'+name,partyColors[j],true);
 }
 room.players.forEach(({state},j)=>{
   if(j!==i||!local)change(unit(j)?.querySelector('.sprite'),'player'+j,previous.players[j].state,state);
 });
 // Solo playback already shows our own hits. Do not count them twice if
 // the response also contains attacks made by teammates.
 now.enemies.forEach((e,j)=>{
   const sprite=main.querySelector('#unit'+j+' .sprite');
   if(!local)return change(sprite,'enemy'+j,before.enemies[j],e);
   if(damage.has(j)&&sprite)cue(sprite,'enemy'+j,'−'+damage.get(j),'#ff9c99');
 });
 return lastContact;
}
function partyPaint(room,i,previous,continuing){
 const old=game,save=room.players[i];
 // A teammate voting from the map must not reset another player's shop,
 // reward picker, minigame or support dialogue.
 const unchanged=old?.coop&&old.phase!=='battle'&&previous&&(old.phase==='map'||previous.seq[i]===room.seq[i])&&
   JSON.stringify(previous.players[i])===JSON.stringify(save);
 if(unchanged){
   if(game.phase==='map')partyVoteMarks(room,i);
   return;
 }
 const before=previous?.players[i].state;
 const entries=before?.phase==='battle'&&old?.phase==='battle'&&before.floor===save.state.floor&&
   before.sector===save.state.sector&&before.stage===save.state.stage?
   (room.effects||[]).filter(e=>e.id>(previous.effectId||0)):[];
 const plays=[],round=[];
 for(const e of entries){
   if(e.events.some(ev=>['enemyAction','infinityRevive','roundEnd'].includes(ev[2])))round.push(e);
   else plays.push(e);
 }
 game=Run.restore(save);
 if(old?.phase!==game.phase||old?.phase==='battle'&&!continuing&&dialog.open)dialog.close();
 // Enemy turns start only after everyone has finished. Play them on the
 // old battlefield so the local hero's counters and reactions still land.
 const actor=game;
 const streams=round.map(e=>({events:e.events,actor:e.i===i?actor:room.players[e.i].state,
   root:main.querySelector(e.i===i?'#unit-1':'[data-seat="'+e.i+'"]'),remote:e.i!==i}));
 const showRound=streams.length&&motion&&!document.hidden&&main.querySelector('.battle')?
   ()=>combat.round(streams,actor,()=>{if(game===actor)render()}):null;
 // Use the confirmed receipt, never game.play() a second time. The cast
 // needs the old field for its aim, power card and last-hit animation.
 // A teammate's potion can trigger a reuse on our seat in the same update.
 // Retain the played card's aim and presentation as well as the extra hits.
 const own=plays.filter(e=>e.i===i);
 const local=own.find(e=>e.card)||own[0];
 // A defeated enemy disappears on redraw. Anchor the ally attack to its
 // old position first. Only a completed battle waits for the final hit.
 if(!local&&!streams.length&&plays.length&&before.enemies.some((e,j)=>e.hp&&!game.enemies[j]?.hp)){
   const ms=partyFeedback(previous,room,i,plays);
   if(game.phase!=='battle'&&ms){
     main.querySelector('.battle').inert=true;
     setTimeout(()=>{if(game===actor)render()},ms/effectSpeed());
   }else render(game.phase==='battle');
   return;
 }
 if(local){
   const {card,target,performer,poker,side}=local;
   const events=structuredClone(own.flatMap(e=>e.events));
   if(!streams.length)game.events=events;
   resolveAction(card,target,performer,poker,side,events,showRound);
 }else if(showRound){
   showRound();
 }else{
   const opening=before&&before.phase!=='battle'&&game.phase==='battle';
   render(game.phase==='battle'&&!opening,0,()=>{
     if(opening&&!game.steam)combat.opening([{root:main.querySelector('#unit-1'),actor:game}]);
     if(old?.phase==='event')showEventCard(game,old.deck.length);
     if(game.phase==='map')partyVoteMarks(room,i);
   });
 }
 if(streams.length&&!showRound)combat.quickRound(streams,game.stage);
 if(!showRound||plays.length)partyFeedback(previous,room,i,plays,local);
}
async function pasteInviteCode(input,notice){
 let code;
 try{
   code=(await navigator.clipboard.readText()).trim();
 }catch{
   if(!input.isConnected||!dialog.open)return;
   input.focus();
   input.select();
   return notice('クリップボードを読み取れません。招待コード欄に直接貼り付けてください。');
 }
 if(!input.isConnected||!dialog.open)return;
 if(!/^[0-9a-f]{12}$/i.test(code))return notice('12桁の招待コードをコピーしてください。');
 input.value=input.id==='invite'?code.toUpperCase():code.toLowerCase();
 notice('招待コードを貼り付けました。');
}
window.addEventListener('DOMContentLoaded',()=>{
 if(window.online||window.lab||!/^https?:$/.test(location.protocol))return;
 const local=['localhost','127.0.0.1'].includes(location.hostname)&&window.localParty;
 const host='znyyanfyllcecwabxpir.supabase.co';
 const publishable='sb_publishable_Rey10satxUWgAodSyNhmIw_L83SF187';
 const el=s=>document.querySelector(s);
 const button=(op,label,cl='')=>'<button class="'+cl+'" data-party="'+op+'">'+label+'</button>';
 const bar=document.createElement('aside');
 bar.id='party';document.body.append(bar);
 let deferred=null;
 let state=null,token,socket,joined=false,ref=0,pending=null,timer,queued=false,end;
 let shownSeq,paintTimer,painted;
 const titleButton=()=>button('open','協力プレイ　2〜4人','primary');
 const notice=msg=>{const node=el('#partyLog')||el('main #partyNotice')||el('#partyNotice');if(node)node.textContent=msg};
 function memberPortrait(key){
   return ['rime','steam','sumire','queen','yato','koga','concert'].includes(key)?
     selectionPortrait(key,true):portrait(key);
 }
 function menu(){
   modal('協力プレイ　／　2〜4人','<article id="partyMenu"><p>スタイルとキャラクターを選び、ゲスト名を入力してください。</p>'+
    '<div class="partySelection"><div class="partyStyles" role="group" aria-label="スタイル">'+
    '<button type="button" value="normal">通常</button><button type="button" value="another">アナザー</button></div>'+
    '<select id="partyHero" aria-label="キャラクター"></select><div class="partyDifficulty" aria-live="polite"></div></div>'+
    '<nav><input id="guest" placeholder="ゲスト名" maxlength="16">'+button('create','ルーム作成','primary')+'</nav>'+
    '<nav><input id="invite" placeholder="招待コード（12桁）" maxlength="12"><span class="inviteActions">'+button('paste','招待コードを貼り付け')+button('join','参加する')+'</span></nav>'+
    (journal.read('pc.party.code','')?button('resume','前回のルームに復帰'):'')+
    '<p>進行は最後の操作から7日間保存。同じブラウザで復帰できます。ブラウザのデータを消すと復帰できません。</p><output id="partyNotice"></output></article>');
   const select=el('#partyHero'),styles=dialog.querySelectorAll('.partyStyles button');
   const showSelection=()=>{
     const key=select.value;
     el('#partyMenu .partyDifficulty').innerHTML=difficultyMeter(key);
   };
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
     showSelection();
   };
   for(const b of styles)b.onclick=()=>changeStyle(b.value);
   select.onchange=showSelection;
   changeStyle('normal');
   el('#guest').value=journal.read('pc.party.name','');
 }
 function lobby(){
   gameAudio.scene(null);
   const {members,code,i,connected}=state;
   main.innerHTML='<section class="partyLobby"><small>PSYCHO CHAIN　 /　 ONLINE</small><h2>メンバー募集中　'+members.length+' / 4</h2>'+
    '<div>招待コード　<code>'+code+'</code>　'+button('copy','コピー')+'</div><div class="seats">'+
    Array.from({length:4},(_,j)=>{const m=members[j];return '<div>'+(m?'<span style="'+memberPortrait(m.key)+'"></span><b>'+(j+1)+'P　'+m.name+'</b>'+heroes[m.key].name+'<small>'+(!connected[j]?'再接続待ち':j===0?'ホスト':'参加済み')+(j===i?'　／　あなた':'')+'</small>':'空席')+'</div>'}).join('')+
    '</div><p>進路は多数決。同票ならホスト優先。生存者全員がターンを終えると敵が行動します。</p><nav>'+
    button('pause','中断')+(i?'ホストの開始を待っています':members.length>1&&connected.every(Boolean)?button('start','出撃する','primary'):'仲間の参加を待っています')+'</nav><output id="partyNotice"></output></section>';
 }
 function partner(j){
   const {room,members,code}=state,p=Run.restore(room.players[j]);
   modal((j+1)+'P　'+members[j].name+' ／ '+p.hero.name,
    '<article>招待コード　'+code+'　照準 '+(p.enemies?.[p.target]?.name||'—')+
    (p.alcor?'　'+(p.alcor.fire?'炎':alcorKit.critical(p)?'臨界':'極光剣')+'　侵蝕率 '+p.alcor.invasion+'%':'')+
    '　筋力 '+(p.strength||0)+'　血液 '+(p.blood||0)+(p.queenForge?'　鍛造 '+p.queenForge.total+'　花弁 '+p.queenForge.petals+'枚'+(p.queenForge.broken?'　'+cards[queenForgeKit.swords[p.queenForge.broken]].name+'粉砕中':''):p.queen?queenUI.status(p):p.concert?concertUI.status(p):p.koga?kogaUI.status(p):p.rime?'　連撃 '+p.rime.chain.hits+'　反転 '+p.rime.turn.ends+'回　生成 '+p.rime.generated+'本'+
      (p.rime.chain.charge?'　蓄光 ＋'+p.rime.chain.charge:'')+(rimeKit.atEnd(p)?'　自己凍結 '+p.rime.frost+' → '+rimeKit.atEnd(p):''):p.steam?steamUI.status(p):p.bj?sumireUI.status(p):p.yato?yatoUI.status(p):'　陰 '+(p.yin||0)+'　陽 '+(p.yang||0))+(p.duet?'　共鳴 '+p.duet.res+'/'+p.resonanceLimit+'　直前 '+(duetKit.roles[p.duet.last]||'―')+'　呼応 '+(p.duet.used.response?'済':'可')+'　合体技 '+(p.reserve.length?'保留':'未生成')+'　音紋 '+p.enemies.map(x=>p.duet.marks[x.i]||0).join(' / '):p.key==='ice'?'　氷弾 '+p.reserve.length:'')+(p.key==='chain'?'　連射 '+(p.volley||1):'')+
    (p.steam?.trace.length?'<br>発動順　'+steamUI.shortTrace(p.steam.trace):'')+
    '<p>パワー　'+(p.activePowers.map(id=>cards[id].name).join(' ／ ')||'なし')+'</p><p>手札　'+yatoUI.handNames(p)+'</p>'+
    '<nav>'+['よろしく！','攻撃します','待って！','防御します','ありがとう！','準備OK'].map((x,k)=>button('say-'+k,x)).join('')+'</nav>'+
    (game.phase==='battle'?game.enemies.map((e,k)=>button('pin-'+k,'◆ '+e.name)).join('')+game.hand.map((id,k)=>button('cardPin-'+k,'◆ '+(game.yato?game.handCard(k).name:cards[id].name))).join(''):'')+
    '<p>'+room.log.slice(-10).reverse().join('<br>')+'</p></article>');
 }
 const colors=partyColors;
 function formation(){
   if(state?.room)partyFormation(state);
 }
 function status(p,j){
   if(!state.connected[j])return '切断';
   if(p.zen?.vote!=null||p.railEvent?.vote!=null||p.storyEvent?.vote!=null)return '投票済み';
   if(p.zen?.step==='climb')return '続行を選択中';
   if(p.zen?.step==='ready')return '準備完了';
   if(!p.hp)return '戦闘不能';
   if(p.phase==='battle')return (state.room.done[j]?'✓ 終了':'◆'+p.block+' ⚡'+p.energy);
   if(state.room.votes[j]!=null)return '投票済み';
   const choice=state.room.choices?.[j];
   return (p.phase==='map'&&choice?'✓ ':'')+(choice||({subaru:'神託を選択中',berkano:'施術を検討中',amane:'手ほどきを選択中',kuze:'支給品を選択中',itome:'身体機能を選択中',kuon:'覚醒を選択中',rematch:'再戦の投票中',duelWon:'再戦勝利',alice:'アリスと会話中',aliceCards:'カード選択中',shop:'買い物中',rest:'休憩中',reward:'報酬選択中',event:'選択中',map:'進路選択中'})[p.phase]||'完了');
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
   const {i,members,room,connected}=state;
   const waiting=!connected.every(Boolean);
   const continuing=!waiting&&partyCanContinue(room,i,shownSeq);
   clearTimeout(paintTimer);
   if(partyInputActive(continuing,room?.done[i])){
     paintTimer=setTimeout(paint,40);
     return;
   }
   if(!room)return lobby();
   document.body.classList.add('inParty');
   const mine=room.players[i].state;
   if(game?.phase!==mine.phase||game?.turn!==mine.turn)clearPointers();
   for(const [j,item] of pointers)if(!connected[j])item.node.hidden=true;
   if(mine.phase==='battle')document.body.classList.add('partyBattle');
   const previous=painted;
   painted=room;shownSeq=room.seq[i];
   partyPaint(room,i,previous,continuing);
   const compactVitals=phoneBattle.portrait.matches||
     phoneBattle.mobile.matches&&(game.bj||game.queenForge||game.queen||game.yato||game.koga||game.concert);
   bar.innerHTML=members.map((m,j)=>{
     const p=room.players[j].state;
     const text=status(p,j);
     const vitals=compactVitals?'♥'+p.hp+' '+text:'♥ '+p.hp+'　'+text;
     return button('member-'+j,'<span style="'+memberPortrait(m.key)+'"></span><b>'+(j+1)+'P '+m.name+'</b><output class="partyVitals">'+vitals+'</output>',i===j?'self':'');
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
   if(!waiting&&mine.phase==='battle'&&mine.hp&&!room.done[i]&&mine.queenForge?.closing&&!dialog.open){
     pendingEnd={run:game,turn:mine.turn};
     flushEnd();
   }
 }
 // Only the update topic requests an authoritative snapshot.
 function emit(event,payload,topic='realtime:'+state.topic){
   if(socket?.readyState===1)socket.send(JSON.stringify({topic,event,payload,ref:String(++ref)}));
 }
 function broadcast(){emit('broadcast',{type:'broadcast',event:'update',payload:{}})}
 function connect(){
   const ws=socket=new WebSocket(local?local.socket:'wss://'+host+'/realtime/v1/websocket?apikey='+publishable+'&vsn=1.0.0');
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
 let protocol=4;
 async function api(op,extra={},signal=AbortSignal.timeout(12000),retry=true){
   const res=await fetch(local?local.api:'https://'+host+'/functions/v1/psycho-chain',{method:'POST',headers:{'Content-Type':'application/json'},
    signal,body:JSON.stringify({op,version:protocol,token,code:state?.code,rev:state?.rev,...extra})});
   if(!res.ok)throw Error('通信できません。再試行してください');
   const result=await res.json();
   if(retry&&!signal.aborted&&result.error==='ページを更新してください'){
     protocol=protocol===4?3:4;
     return api(op,extra,signal,false);
   }
   return result;
 }
 async function request(op,extra={}){
   if(pending){
     if(op==='sync'){queued=true;return}
     // A battle command carries this seat's sequence and turn. The server
     // validates it against the latest board and returns a fresh snapshot,
     // so a teammate's read must never delay it. Never interrupt a write.
     if(pending.op==='sync'&&op==='act'&&state?.room&&game?.phase==='battle'){
       pending.controller.abort();
     }else{
       if(pending.op==='sync'&&!deferred)deferred={op,extra};
       else notice('処理中です');
       return;
     }
   }
   const current=pending={op,controller:new AbortController()};
   const timeout=setTimeout(()=>current.controller.abort(),12000);
   if(op==='act')notice('送信中…');
   try{
     // A held card or a choice may still be using an older rendered aim.
     const action=extra.action;
     if(action?.op==='play'){
       const save=state.room.players[state.i];
       if(save.state.phase==='battle'&&!save.state.enemies[action.target]?.hp)
         action.target=Run.restore(save).partyTarget(action);
     }
     const result=await api(op,extra,current.controller.signal);
     if(current!==pending)return;
     if(result.error){
       if(op==='act')end=null;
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
       if(local)local.update(state);
       if(cardCast.active)document.dispatchEvent(new Event('party-update'));
       paint();
     }
     else if(op==='sync'&&el('#partyLog')?.textContent.includes('通信エラー'))notice('接続しました');
   }catch(e){
     if(current===pending){
       if(op==='act')end=null;
       notice('通信エラー。'+(state?'再接続中…':'再試行してください'));queued=!!state&&op!=='sync';
     }
   }finally{
     clearTimeout(timeout);
     // A late read (or an old room) must not release another action's lock.
     if(current===pending){
       pending=null;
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
   clearPointers();document.body.classList.remove('partyBattle');
   clearTimeout(paintTimer);painted=shownSeq=null;
   if(pending?.op==='sync')pending.controller.abort();
   state=socket=end=deferred=pending=null;joined=queued=false;clearTimeout(timer);
   document.body.classList.remove('inParty');bar.innerHTML='';dialog.close();title();
 }
 function send(op,arg,extra={}){
   if(pending&&pending.op!=='sync'&&op==='end'){end={floor:game.floor,turn:game.turn,arg};return}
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
   if(op==='paste')return pasteInviteCode(el('#invite'),notice);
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
   return connected.every(Boolean)?partyPreview(room,i,shownSeq):null;
 }
 window.online={get concertBusy(){return !!(pending&&pending.op!=='sync'||deferred||!state?.connected.every(Boolean)||shownSeq!==state.room?.seq[state.i])},get seats(){return state?.room?.players.map(p=>p.state)},get seatIndex(){return state?.i},get paused(){return !state?.connected.every(Boolean)},get finished(){return state?.room?.done[state.i]},get inkId(){return state?.code+'.'+state?.i},previewParty,formation,titleButton,reset(){},sync(){},get allies(){return state?.room?.players.filter((_,j)=>j!==state.i).map(p=>p.state)||[]},get duo(){return !!state?.room},command,leave,send};
 if(local)window.online.prefix=local.prefix;
 if(el('.title'))title();
 if(local?.code){
   token=journal.read('pc.party.token','');
   menu();
   request('sync',{code:local.code});
 }
});

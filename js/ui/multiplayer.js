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
   modal('協力プレイ　／　2〜4人','<article id="partyMenu"><p>ゲスト名とキャラクターを選び、ルームを作成するか招待コードで参加します。</p>'+
    '<nav><input id="guest" placeholder="ゲスト名" maxlength="16"><select id="partyHero">'+Object.entries(heroes).map(([k,h])=>'<option value="'+k+'">'+h.name+'</option>').join('')+'</select>'+button('create','ルーム作成','primary')+'</nav>'+
    '<nav><input id="invite" placeholder="招待コード（12桁）" maxlength="12">'+button('join','参加する')+'</nav>'+
    (journal.read('pc.party.code','')?button('resume','前回のルームに復帰'):'')+
    '<p>進行は最後の操作から7日間保存。同じブラウザで復帰できます。ブラウザのデータを消すと復帰できません。</p><output id="partyNotice"></output></article>');
   el('#guest').value=journal.read('pc.party.name','');
 }
 function lobby(){
   const {members,code,i,connected}=state;
   main.innerHTML='<section class="partyLobby"><small>PSYCHO CHAIN　 /　 ONLINE</small><h2>メンバー募集中　'+members.length+' / 4</h2>'+
    '<div>招待コード　<code>'+code+'</code>　'+button('copy','コピー')+'</div><div class="seats">'+
    Array.from({length:4},(_,j)=>{const m=members[j];return '<div>'+(m?'<span style="'+portrait(m.key)+'"></span><b>'+(j+1)+'P　'+m.name+'</b>'+heroes[m.key].name+'<small>'+(!connected[j]?'再接続待ち':j===0?'ホスト':'参加済み')+(j===i?'　／　あなた':'')+'</small>':'空席')+'</div>'}).join('')+
    '</div><p>進路は多数決。同票ならホスト優先。生存者全員がターンを終えると敵が行動します。</p><nav>'+
    button('pause','中断')+(i?'ホストの開始を待っています':members.length>1&&connected.every(Boolean)?button('start','出撃する','primary'):'仲間の参加を待っています')+'</nav><output id="partyNotice"></output></section>';
 }
 function partner(j){
   const {room,members,code}=state,p=Run.restore(room.players[j]);
   modal((j+1)+'P　'+members[j].name+' ／ '+p.hero.name,
    '<article>招待コード　'+code+'　照準 '+(p.enemies?.[p.target]?.name||'—')+
    '　筋力 '+(p.strength||0)+'　血液 '+(p.blood||0)+'　構え '+(p.stance||0)+'　氷弾 '+(p.reserve?.length||0)+(p.key==='chain'?'　連射 '+(p.volley||1):'')+
    '<p>パワー　'+(powerIcons(p)||'なし')+'</p><p>手札　'+[...p.hand||[],...p.reserve||[]].map(id=>cards[id].name).join(' ／ ')+'</p>'+
    '<nav>'+['よろしく！','攻撃します','待って！','防御します','ありがとう！','準備OK'].map((x,k)=>button('say-'+k,x)).join('')+'</nav>'+
    (game.phase==='battle'?game.enemies.map((e,k)=>button('pin-'+k,'◆ '+e.name)).join('')+game.hand.map((id,k)=>button('cardPin-'+k,'◆ '+cards[id].name)).join(''):'')+
    '<p>'+room.log.slice(-10).reverse().join('<br>')+'</p></article>');
 }
 function paint(ack){
   if(!state)return;
   if(busy||document.body.classList.contains('aiming')){
     if(!painting){painting=true;setTimeout(()=>{painting=false;paint(ack)},50)}
     return;
   }
   const {i,members,room,connected}=state;
   if(!room)return lobby();
   document.body.classList.add('inParty');
   const old=game,mine=Run.restore(room.players[i]);
   const keep=selected>=0&&mine.hand?.[selected]===old?.hand?.[selected]&&mine.turn===old?.turn?selected:-1;
   game=mine;
   const impact=ack&&old?.phase==='battle'&&mine.phase==='battle'&&(mine.played>old.played||mine.turn>old.turn);
   const cast=impact&&capturePower(mine.events);
   const flight=impact&&motion&&main.querySelector('.hero')?throwFX.play(mine.events):null;
   if(old?.phase!==mine.phase)dialog.close();
   render();
   if(impact)animate(flight,cast);
   if(keep>=0&&mine.phase==='battle'){selected=keep;battle()}
   const waiting=!connected.every(Boolean);
   bar.innerHTML=members.map((m,j)=>{
     const p=room.players[j].state;
     const status=!connected[j]?'切断':!p.hp?'戦闘不能':room.done[j]?'終了':room.votes[j]!=null?'投票済':p.phase==='battle'?'B '+p.block+'　E '+p.energy:p.phase==='map'?'進路':'選択中';
     return button('member-'+j,'<span style="'+portrait(m.key)+'"></span><b>'+(j+1)+'P '+m.name+'</b>♥ '+p.hp+'　'+status,i===j?'self':'');
   }).join('')+'<output id="partyLog"></output>'+button('pause','中断');
   notice(waiting?'一時停止 ／ 再接続待ち':room.log.at(-1)||'全員で進路を投票');
   if(mine.phase==='battle'&&(waiting||room.done[i]||!mine.hp)){
     for(const b of main.querySelectorAll('.hand button,[data-do=end]'))b.disabled=true;
     main.querySelector('[data-do=end]').textContent=mine.hp?'味方を待機中':'戦闘不能';
   }
 }
 // Broadcast carries only a wake-up signal. Always read the authoritative state over HTTPS.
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
     if(m.event==='phx_reply'&&m.topic!=='phoenix'&&m.payload.status==='ok'&&!joined){joined=true;broadcast();request('sync')}
     if(m.event==='broadcast')request('sync');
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
 async function api(op,extra={}){
   const res=await fetch('https://'+host+'/functions/v1/psycho-chain',{method:'POST',headers:{'Content-Type':'application/json'},
    signal:AbortSignal.timeout(12000),body:JSON.stringify({op,version:1,token,code:state?.code,rev:state?.rev,...extra})});
   if(!res.ok)throw Error('通信できません。再試行してください');
   return res.json();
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
     if(refresh)paint(op==='act');
     else if(op==='sync'&&el('#partyLog')?.textContent.includes('通信エラー'))notice('接続しました');
   }catch(e){
     if(current===session){notice('通信エラー。'+(state?'再接続中…':'再試行してください'));queued=!!state&&op!=='sync'}
   }finally{
     if(current===session){
       pending=false;
       if(deferred){const d=deferred;deferred=null;request(d.op,d.extra)}
       if(end&&state){const q=end;end=null;if(game?.phase==='battle'&&game.turn===q.turn&&game.floor===q.floor&&!state.room.done[state.i])send('end')}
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
   session++;state=socket=end=deferred=null;joined=pending=queued=false;clearTimeout(timer);
   document.body.classList.remove('inParty');bar.innerHTML='';dialog.close();title();
 }
 function send(op,arg,extra={}){
   if(pending&&op==='end'){end={floor:game.floor,turn:game.turn};return}
   if(!state?.room||!state.connected.every(Boolean))return;
   request('act',{action:{op,arg,...extra,turn:game.turn,floor:game.floor,seq:state.room.seq[state.i]+1}});
 }
 function command(op,arg){
   if(['start','hero'].includes(op)){leave();return true}
   if(!['visit','choose','skip','upgrade','payRelic','rest','respond','treat','leave','pay','remove','enemy'].includes(op))return false;
   send(op,['visit','upgrade','respond','pay','remove','enemy'].includes(op)?Number(arg):arg);
   dialog.close();return true;
 }
 document.addEventListener('click',e=>{
   const b=e.target.closest('[data-party]');if(!b||busy)return;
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
 window.online={titleButton,reset(){},sync(){},get duo(){return !!state?.room},command,leave,send};
 if(el('.title'))title();
});

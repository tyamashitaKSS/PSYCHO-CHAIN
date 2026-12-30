'use strict';
// The local UI only collects inputs. Scores, routes and rewards are resolved
// by the same module for solo play, the co-op host and journal replays.
const zenPlay=(()=>{
 const games=zenKit.games;
 const spot=i=>(Math.floor(i/5)+1)+'行'+(1+i%5)+'列';
 const star='<svg viewBox="0 0 40 40" aria-hidden="true"><path d="M20 2 24 15 35 9 28 20 35 31 24 25 20 38 16 25 5 31 12 20 5 9 16 15Z"/></svg>';
 const mirror='<svg viewBox="0 0 90 90" aria-hidden="true"><circle cx="45" cy="45" r="37" fill="var(--sky)" stroke="currentColor" stroke-width="1.5" stroke-opacity=".72"/><circle cx="45" cy="45" r="32" fill="none" stroke="currentColor" stroke-width="1.5" stroke-opacity=".32" stroke-dasharray="2 6"/><path d="M16 27Q24 13 42 11M37 6l6 5-5 6M74 63Q66 77 48 79M53 84l-6-5 5-6" stroke="currentColor" fill="none" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"/><path d="M24 66L66 24" stroke="currentColor" stroke-width="13" stroke-linecap="round" opacity=".3"/><path d="M24 66L66 24" stroke="currentColor" stroke-width="7" stroke-linecap="round"/><path d="M24 64L64 24" stroke="var(--spark)" stroke-width="2.5" stroke-linecap="round"/></svg>';
 const tower='<svg viewBox="0 0 54 70" aria-hidden="true"><path d="M14 25H40L45 64H9ZM6 65H48M13 25V13L27 3L41 13V25M10 14H44M8 25H46M11 49L42 35M22 64V54H32V64" stroke="currentColor" stroke-width="3.5" fill="none"/><rect class="glass" x="19" y="17" width="16" height="5" fill="currentColor"/></svg>';
 function submit(action){
   if(game.coop){window.online?.send('zenAction',action);return}
   if(game.zenAction(action))render();
 }
 function finish(root,action){
   if(!game.coop)return submit(action);
   // Only retry the very same move after a disconnect. The host checks its index.
   const button=document.createElement('button');
   button.className='seaRetry';button.textContent='通信待ち　同じ操作を再送';
   function retry(){
     if(!root.isConnected)return;
     button.remove();submit(action);
     setTimeout(()=>{if(root.isConnected)root.querySelector('article').append(button)},4500);
   }
   button.onclick=retry;retry();
 }
 function memory(s){
   const done=!!s.answer;
   const cells=Array.from({length:25},(_,i)=>{
     const state=!done?'dim':s.stars.includes(i)?s.answer.includes(i)?'hit':'lost':s.answer.includes(i)?'wrong':'dim';
     return '<button type="button" data-spot="'+i+'" data-state="'+state+'" aria-label="'+spot(i)+'" disabled>'+star+'</button>';
   }).join('');
   return '<div class="zenMini"><div class="zenSky" aria-label="5行5列の星図">'+cells+'</div><div class="zenPanel">'+
     (done?'<b>観測結果</b><span>正解　'+games.remember(s.stars,s.answer)+' / 5</span><small>金　正解<br>青　見逃し<br>赤　誤答</small>':
     '<b aria-live="polite">星を5つ記憶</b><div class="zenTimer"><i></i></div><output>3 秒間</output><small>0〜1個　30G<br>2〜4個　80G<br>5個　《'+prizeName(relics.s3_hand)+'》</small><button class="zenGo">観測を始める</button>')+
     '</div></div>';
 }
 function light(s){
   const done=s.step==='result',[start,end,cells,stars]=games.charts[s.board];
   const {on,lit,path,points,mask,tier}=games.trace(s.board,s.seq);
   const parts=cells.map((cell,i)=>{
     const down=mask>>i&1;
     return '<button data-mirror="'+i+'" aria-label="'+spot(cell)+'の鏡、'+(down?'右下がり':'右上がり')+'。90度回転" data-down="'+down+'" data-lit="'+path.includes(cell)+'" style="grid-column:'+(1+cell%5)+';grid-row:'+(1+Math.floor(cell/5))+'"'+(done?' disabled':'')+'>'+mirror+'</button>';
   }).join('');
   const marks=stars.map(cell=>'<i class="zenMark" data-lit="'+lit.includes(cell)+'" style="grid-column:'+(1+cell%5)+';grid-row:'+(1+Math.floor(cell/5))+'">'+star+'</i>').join('');
   const ray=points.map(([x,y])=>x*100+','+y*100).join(' ');
   return '<div class="zenMini"><div class="zenLight"><div class="zenMirrors" data-on="'+on+'">'+parts+marks+
     '<span class="zenSource" style="top:'+(10+20*start)+'%">'+star+'</span><span class="zenTower" style="top:'+(10+20*end)+'%">'+tower+'</span>'+
     '<svg class="zenRay" aria-hidden="true" viewBox="0 0 500 500"><polyline points="'+ray+'"/><polyline points="'+ray+'"/></svg></div></div>'+
     '<div class="zenPanel"><b>'+(done?'結果　'+s.seq.length+'手':'残り '+(6-s.seq.length)+' 回')+'</b><div class="zenPips">'+
     Array.from({length:6},(_,i)=>'<i class="'+(i<6-s.seq.length?'on':'')+'"></i>').join('')+'</div>'+
     '<output aria-live="polite">'+(on?'灯台 点灯':'灯台 消灯')+' <br>星 '+lit.length+' / 2</output><small>'+
     (tier===2?'90Gと《'+prizeName(relics.s3_prism)+'》':on?'90Gを獲得可能。鏡を回すと消えることも。':'点灯で90G、星2つで《'+prizeName(relics.s3_prism)+'》。6手目で自動確定。')+
     '</small>'+(done?'':'<button class="zenGo"'+(on?'':' disabled')+'>ここで確定</button>')+'</div></div>';
 }
 function content(s){
   if(s.step==='memory'||s.answer)return memory(s);
   if(s.step==='light'||s.seq)return light(s);
   if(s.step==='dance')return danceMarkup();
   return '';
 }
 function mount(root,s,key){
   if(s.step==='result')return;
   const go=root.querySelector('.zenGo');
   if(s.step==='memory')observe(root,s,go);
   if(s.step==='dance')dance(root,s,key);
   if(s.step==='light'){
     const buttons=[...root.querySelectorAll('[data-mirror]')];
     const send=mirror=>{
       const focused=buttons.indexOf(document.activeElement);
       for(const b of buttons)b.disabled=true;
       go.disabled=true;gameAudio.play('answer');
       finish(root,{kind:'light',mirror,at:s.seq.length});
       if(focused>=0)main.querySelector('[data-mirror="'+focused+'"]')?.focus({preventScroll:true});
     };
     buttons.forEach((b,i)=>b.onclick=()=>send(i));go.onclick=()=>send();
   }
 }
 function observe(root,s,go){
   const buttons=[...root.querySelectorAll('[data-spot]')],panel=root.querySelector('.zenPanel');
   const selected=new Set();
   let answer=false,until=s.start==null?0:s.start+3000;
   function repaint(){
     const n=selected.size;
     for(const [i,b] of buttons.entries()){
       const on=selected.has(i);
       b.disabled=!answer||(!on&&n===5);
       b.dataset.state=answer?on?'pick':'dim':s.stars.includes(i)?'show':'dim';
       b.setAttribute('aria-pressed',String(on));
       b.setAttribute('aria-label',spot(i)+(on?' 選択中':''));
     }
     panel.querySelector('b').textContent=answer?'星を5つ選択':'観測中';
     go.textContent=answer?'位置を確定する':'観測中';
     if(answer){
       panel.querySelector('output').textContent=n+' / 5';
       panel.querySelector('i').style.transform='scaleX('+n/5+')';
     }
     go.disabled=!answer||n!==5;
   }
   for(const [i,b] of buttons.entries())b.onclick=()=>{
     if(!answer)return;
     if(selected.has(i))selected.delete(i);else if(selected.size<5)selected.add(i);
     repaint();
   };
   function tick(){
     if(!root.isConnected)return;
     const ms=Math.max(0,until-Date.now());
     panel.querySelector('output').textContent=Math.ceil(ms/1000)+' 秒';
     panel.querySelector('i').style.transform='scaleX('+ms/3000+')';
     if(ms)return requestAnimationFrame(tick);
     answer=true;repaint();buttons[0].focus({preventScroll:true});
   }
   function begin(){
     root.querySelector('.zenMini').scrollIntoView({block:'nearest'});
     repaint();tick();
   }
   go.onclick=()=>{
     if(answer&&selected.size===5){
       go.disabled=true;answer=false;
       for(const b of buttons)b.disabled=true;
       finish(root,{kind:'memory',cells:[...selected]});
     }else if(!until){
       const start=Date.now();until=start+3000;
       submit({kind:'memory',start});begin();
     }
   };
   if(until)begin();
 }
 function danceMarkup(){
   return `<div id="zenith-solo"> <div class="stage">
  <div class="lights" aria-hidden="true"></div><div class="floor" aria-hidden="true"></div>
  <div class="pulse" aria-hidden="true"></div>
  <div class="ballet" aria-hidden="true">
   <svg viewBox="0 0 200 240" preserveAspectRatio="xMidYMax meet">
    <g class="lace" opacity=".5"><ellipse cx="100" cy="227" rx="62" ry="7"/><ellipse cx="100" cy="227" rx="47" ry="4"/><path d="M21 146Q-15 81 62 48M143 47Q214 80 179 146" stroke-dasharray="2 5"/></g>
    <g class="dust"><path id="solo-glint" d="M0-10 2-2 8 0 2 2 0 10-2 2-8 0-2-2Z" transform="translate(33,50)"/><path d="M168 73l2 9 7 2-7 2-2 8-2-8-7-2 7-2zM143 152l2 6 5 2-5 1-2 7-2-7-5-1 5-2zM49 169l2 7 6 1-6 2-2 7-2-7-6-2 6-1z"/></g>
    <g class="body">
     <path d="M90 108Q95 124 99 150Q96 159 101 181L102 206Q98 214 104 225Q109 228 109 220L109 203Q113 184 111 164L110 144Q114 123 108 111Z"/>
     <path d="M102 103Q78 112 56 128Q42 136 51 144Q63 153 89 159L102 166Q106 164 99 158L75 144L67 139Q94 132 112 115Z"/>
     <path d="M95 56Q96 66 90 68Q79 69 68 77Q54 87 40 85L16 79L6 72Q4 76 12 82Q31 92 48 93Q64 94 83 83Q95 89 91 103Q86 110 91 116L110 117Q116 111 108 102Q105 93 112 83Q125 82 131 65Q140 43 157 33L176 24L187 12Q183 10 174 19Q152 26 139 39Q129 47 123 61Q118 70 106 68Q101 66 101 54Z"/>
     <circle cx="87" cy="42" r="8"/><path d="M111 47Q107 33 94 38Q80 44 89 57Q94 64 104 60Q108 60 109 55L114 52Z"/>
    </g>
    <path fill="var(--fog)" d="M85 79Q99 86 115 76Q103 94 108 103Q101 100 91 104Q95 92 85 79Z"/>
    <path class="chiffon" d="M90 99Q67 118 33 116Q40 127 47 129L44 134Q82 142 104 121Q132 134 160 124L151 116L159 108Q135 114 108 99Z"/>
    <path class="lace" d="M91 102Q65 121 39 121M98 102Q77 128 56 130M109 102Q128 120 149 119M110 106Q143 142 181 114M89 103Q37 99 18 126Q4 148 82 134Q197 113 173 90Q160 79 139 84"/>
    <path d="M81 44Q92 34 103 40M108 200L102 193L109 187" stroke="var(--lit)" stroke-width="2" fill="none"/>
   </svg>
  </div>
  <button class="lane left" type="button" disabled aria-label="左のステップ" aria-keyshortcuts="ArrowLeft"><span class="track"></span><span class="goal">←</span><span class="label">左</span></button>
  <button class="lane right" type="button" disabled aria-label="右のステップ" aria-keyshortcuts="ArrowRight"><span class="track"></span><span class="goal">→</span><span class="label">右</span></button>
  <div class="readout"><div class="msg">開演前</div><div class="beat">0 / 8 成功</div></div>
 </div>
   <div class="steps" aria-label="ステップの順番"></div>
   <div class="zenSound"><button class="switch">音あり</button><button class="listen">左右の音を確認</button>
   <small>6拍で《${prizeName(relics.s3_shoes)}》</small><button class="zenGo">開演する</button></div></div>`;
 }
 function dance(root,s,key){
   const q=sel=>root.querySelector(sel),lanes=[q('.left'),q('.right')],stage=q('.stage'),go=q('.zenGo'),
     msg=q('.msg'),bar=q('.steps'),toggle=q('.switch'),listen=q('.listen');
   const {steps,beat,lead,windowMs}=games;
   const arrows=['←','→'],words=['左','右'];
   const notes=steps.map((side,i)=>{
     const ring=document.createElement('span'),tile=document.createElement('span');
     ring.className='note';ring.setAttribute('aria-hidden','true');ring.style.top=i?'17%':'42%';ring.hidden=i>1;
     lanes[side].append(ring);bar.append(tile);
     return {ring,tile,side,due:(lead+i)*beat};
   });
   const record='zenith.dance.'+key;
   let epoch=s.start,clock,frame,flash=-1000,playing=false,previewTimer,paused;
   let enabled=sound&&!!gameAudio.se;
   const results=[],taps=[],stops=[];
   const view=()=>{
     q('.beat').textContent=results.filter(x=>x==='ok').length+' / 8 成功';
     notes.forEach(({tile,side},i)=>{
       const v=results[i];
       tile.textContent=v?({ok:'✓',miss:'×',wrong:'逆',early:'早'})[v]:arrows[side];
       tile.dataset.status=v?(v==='ok'?'ok':'ng'):(i===results.length&&playing?'next':'');
     });
     bar.setAttribute('aria-label',steps.map(i=>words[i]).join('、'));
     toggle.disabled=!sound||!gameAudio.se;
     toggle.setAttribute('aria-pressed',String(enabled&&!toggle.disabled));
     toggle.textContent=enabled&&!toggle.disabled?'音あり':'消音中';
     listen.disabled=playing||toggle.disabled||!!previewTimer;
     go.disabled=playing;
     go.textContent=playing?'上演中':'開演する';
     lanes.forEach(b=>b.disabled=!playing);
   };
   const stop=()=>{
     clearTimeout(previewTimer);previewTimer=0;
     while(stops.length)stops.pop()?.();
   };
   function cue(id,delay,level,rate=1,pan=0){
     if(enabled&&sound)stops.push(gameAudio.rhythm(id,delay,level,rate,pan));
   }
   function foot(side,delay){
     const pan=side?.44:-.44;
     cue('note',delay,2.35,side?1.25:.94,pan);cue('answer',delay,.69,1,pan);
   }
   function schedule(){
     for(let i=0;i<lead+steps.length;i++){
       const delay=clock-performance.now()+beat*i-gameAudio.latency;
       if(delay<-12)continue;
       if(i<lead)cue('answer',delay,1.85,i===lead-1?1.18:1);
       else foot(steps[i-lead],delay);
     }
   }
   toggle.onclick=()=>{
     stop();enabled=!enabled;view();
     if(enabled&&playing)schedule();
   };
   listen.onclick=()=>{
     stop();enabled=true;foot(0,35);foot(1,35+beat);
     previewTimer=setTimeout(()=>{previewTimer=0;view()},beat*2);view();
   };
   function mark(result,t,restoring=false){
     const n=results.length,ok=result==='ok';results.push(result);
     if(!restoring){
       if(ok)cue('mark',0,1.4,1.04);else cue('guardS',0,.63,1.1);
       lanes.forEach(b=>b.dataset.hit='');lanes[steps[n]].dataset.hit=ok?'ok':'ng';
       msg.textContent=({ok:'成功！',wrong:'左右が逆',early:'早い',miss:'ミス'})[result];
       msg.dataset.mark=ok?'ok':'ng';flash=t;
     }
     notes[n].ring.hidden=true;view();
   }
   function expire(t,restoring=false){
     while(games.judge(results.length,t,0)==='miss')mark('miss',t,restoring);
   }
   function hit(side,at,restoring=false){
     expire(at,restoring);
     const v=games.judge(results.length,at,side);
     if(!v)return;
     taps.push([at,side]);mark(v,at,restoring);
     try{sessionStorage.setItem(record,JSON.stringify({epoch,taps}))}catch{}
   }
   function step(side){
     if(playing&&!paused&&!dialog.open&&root.isConnected)hit(side,Math.round(performance.now()-clock));
   }
   function keydown(ev){
     const i=['ArrowLeft','ArrowRight'].indexOf(ev.key);
     if(i<0||!playing||!root.isConnected||ev.altKey||ev.ctrlKey||ev.metaKey||dialog.open)return;
     ev.preventDefault();if(!ev.repeat)step(i);
   }
   function dispose(){
     cancelAnimationFrame(frame);stop();
     window.removeEventListener('keydown',keydown);
     document.removeEventListener('visibilitychange',visibility);
   }
   function animate(){
     if(!root.isConnected){dispose();return}
     if(!playing||paused)return;
     const t=Math.round(performance.now()-clock);
     expire(t);
     if(results.length===steps.length&&t>=notes.at(-1).due+475){
       playing=false;dispose();
       cue(games.score(taps)>=6?'ready':'together',0,.96);
       try{sessionStorage.removeItem(record)}catch{}
       finish(root,{kind:'dance',taps});return;
     }
     const next=notes[results.length];
     if(t-flash>345){
       lanes.forEach(b=>b.dataset.hit='');msg.dataset.mark='';
       msg.textContent=t<(lead-.5)*beat?String(Math.min(3,Math.ceil(lead-t/beat))):next?words[next.side]:'終演';
     }
     lanes.forEach((b,i)=>b.classList.toggle('due',Boolean(next&&next.side===i&&Math.abs(t-next.due)<=windowMs)));
     const height=stage.clientHeight,travel=2*beat;
     notes.forEach(({ring,due},i)=>{
       const left=due-t;
       ring.hidden=i<results.length||left>travel;
       if(!ring.hidden){
         ring.style.top=((height-68)*(1-left/travel))+'px';
         ring.style.opacity=String(Math.min(1,(travel-left)/130));
       }
     });
     q('.pulse').style.opacity=String(.15+.85*Math.max(0,1-Math.abs(t/beat-Math.round(t/beat))*3.8));
     frame=requestAnimationFrame(animate);
   }
   function visibility(){
     if(!root.isConnected){dispose();return}
     if(document.hidden){paused=performance.now();cancelAnimationFrame(frame);stop()}
     else if(paused){clock+=performance.now()-paused;paused=null;schedule();animate()}
   }
   function begin(){
     stop();playing=true;view();stage.scrollIntoView({block:'nearest'});
     if(epoch==null){
       clock=performance.now()+(enabled?45+gameAudio.latency:0);
       epoch=Math.round(Date.now()+clock-performance.now());
       submit({kind:'dance',start:epoch});
     }else{
       clock=performance.now()-(Date.now()-epoch);
       try{
         const prior=JSON.parse(sessionStorage.getItem(record));
         if(prior?.epoch===epoch&&games.score(prior.taps)!=null)for(const [t,side] of prior.taps)hit(side,t,true);
       }catch{}
       expire(Math.round(performance.now()-clock),true);
     }
     window.addEventListener('keydown',keydown);
     document.addEventListener('visibilitychange',visibility);
     schedule();animate();
   }
   lanes.forEach((b,i)=>{
     b.onpointerdown=e=>{if(e.button===0&&e.isPrimary)step(i)};
     b.onclick=e=>{if(e.detail===0)step(i)};
   });
   go.onclick=()=>{if(!playing)begin()};
   view();if(epoch!=null)begin();
 }
 return {content,mount};
})();

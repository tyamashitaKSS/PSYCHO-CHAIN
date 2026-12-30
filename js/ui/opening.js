'use strict';
(()=>{
 const kosuke='神門 甲介',radio='黒服';
 // The name of the city is a clue. Kosuke is certain that Reiji is a local.
 const lines=[
   ['roof',kosuke,'……まだ刻は満ちてはいない。\n門を開くには、ね。'],
   ['roof',radio,'神門様。東の高架が崩れます。\n避難のバスが、まだ一台……','ic-tick'],
   ['signal',kosuke,'白いバスだろう？\n……あれは、間に合わない。'],
   ['bridge',radio,'……いえ。渡っています。\n誰かが、鎖で高架を支えている！','rj-link'],
   ['bridge',kosuke,'そうか。……今度は、間に合ったか。'],
   ['return',radio,'鎖を操る男の名は、黒羽零司。\n……その、神門様と瓜二つです。'],
   ['signal',radio,'彼も、ほかの方々と同じく……\n隣の世界からお連れに？'],
   ['signal',kosuke,'逆だよ。彼はこの街の人間だ。\n招かれざる客は、私のほうさ。'],
   ['signal',radio,'……妙ですね。つい先ほど、彼に\nこの街の名前を訊かれたのですが。'],
   ['doubt',kosuke,'……街の、名前を？','ic-tick'],
   ['return',radio,'ええ。それから、もう一つ。\n『下には、まだ誰かいるのか』と。'],
   ['return',radio,'最下層にまだ人がいると聞くなり、\n橋を走って引き返しました。'],
   ['roof',kosuke,'この街は、じきに滅びる。\n……彼には、門の話をしたかい？'],
   ['roof',radio,'はい。向こうへ渡れるのは、\nあなたが選んだ方だけだと。'],
   ['signal',kosuke,'それで？　私の招待に、彼は何と？'],
   ['return',radio,'『誰を置いてくか、お前が決めるな。\n全員連れてく。俺が最後だ』と。','rj-cue'],
   ['signal',kosuke,'……ふふ。なら、彼の行く手を\n最後に塞ぐのは、私というわけだ。'],
   ['drop',radio,'神門様は、なぜおひとりで塔に？\n……何をお待ちなのですか？'],
   ['vow',kosuke,'待っているんだよ。運命に抗う者を。','ic-chime'],
   ['vow',kosuke,'この私を引きずり下ろしてでも、\nあの約束を果たせる者をね。'],
   ['drop',radio,'……もし、彼がそこまで\n辿り着けなければ？'],
   ['drop',kosuke,'その時は、また最初からだ。','ic-reverse'],
   ['roof',kosuke,'……待とうじゃないか、黒羽零司。\n何度でも、君を迎え撃とう。']
 ];
 const $=id=>document.getElementById(id);
 const stage=$('stage'),advance=$('advance'),log=$('history'),auto=$('auto');
 const trial=location.protocol==='file:'&&new URLSearchParams(location.search).get('trial')==='sumire';
 if(trial)$('home').href=$('skip').href='index.html?trial=sumire';
 function setting(key,fallback){
   try{return JSON.parse(localStorage.getItem((trial?'asumire.trial.':'')+key))??fallback}
   catch{return fallback}
 }
 const reduced=matchMedia('(prefers-reduced-motion: reduce)');
 const motion=()=>!reduced.matches&&setting('motion',true)!==false;
 const still=()=>stage.classList.contains('still');
 stage.classList.toggle('still',!motion());
 let index=0,readTo=0,letters=0,timer=0,automatic=false,clean=false;
 const finished=()=>index===lines.length;
 const stopped=()=>document.hidden||log.open||clean||finished();
 const typing=()=>!finished()&&letters<lines[index][2].length;

 // This player only reads preferences. It never opens a run or touches the journal.
 const music=new Audio();
 music.loop=true;
 music.preload='none';
 music.src='assets/sound/n36.mp3';
 function volume(key,fallback){
   const value=setting(key,fallback);
   return Math.max(0,Math.min(100,Number.isFinite(value)?value:fallback))/100;
 }
 const bgm=volume('bgmVolume',40),se=volume('seVolume',70);
 let sound=setting('sound',true),effect,fade;
 function stopEffect(){effect?.pause();effect=null}
 function playMusic(){
   if(!sound||!bgm||document.hidden||log.open)return;
   if(music.paused)music.play().catch(()=>{}); // A fresh tab may require the first gesture.
 }
 function updateSound(){
   $('sound').setAttribute('aria-pressed',String(sound));
   cancelAnimationFrame(fade);
   if(!sound||document.hidden){music.pause();stopEffect();return}
   const quiet=['doubt','drop'].includes(stage.dataset.shot);
   const goal=bgm*(finished() ? .75 : quiet ? .19 : .53);
   if(music.paused)music.volume=goal;
   else if(music.volume!==goal){
     const start=performance.now(),from=music.volume;
     fade=requestAnimationFrame(function mix(now){
       const amount=Math.max(0,Math.min(1,(now-start)/450));
       music.volume=from+(goal-from)*amount;
       if(amount<1)fade=requestAnimationFrame(mix);
     });
   }
   playMusic();
 }
 function cue(name){
   stopEffect();
   if(!sound||!name||!se||document.hidden)return;
   effect=new Audio('assets/sound/'+name+'.mp3');
   // The two longer tails sit under the quiet tower sequence.
   effect.volume=se*(name==='ic-reverse' ? .22 : name==='ic-chime' ? .27 : .56);
   effect.play().catch(()=>{});
 }
 $('sound').onclick=()=>{sound=!sound;updateSound()};
 // Try again from a trusted gesture if the browser blocked autoplay.
 document.addEventListener('pointerdown',e=>{if(!e.target.closest('#sound,#skip,#home'))playMusic()});
 window.addEventListener('pagehide',()=>{music.pause();stopEffect();clearTimeout(timer)});

 function shot(id){
   stage.dataset.shot=id;
   const show=()=>{
     if(stage.dataset.shot!==id)return;
     const img=$(id);
     if(!img.naturalWidth||img.classList.contains('active'))return;
     document.querySelector('#art .active').classList.remove('active');
     img.classList.add('active');
   };
   if($(id).complete)show();
   else $(id).addEventListener('load',show,{once:true});
   $('place').textContent=id==='bridge'?'封鎖都市　東の高架':id==='return'?'封鎖都市　最下層':'封鎖都市　塔上';
 }
 function arm(){
   clearTimeout(timer);
   if(stopped())return;
   const text=lines[index][2];
   if(typing()){
     const char=text[letters-1];
     const pause=char==='…'?115:/[。？！]/.test(char)?220:/[、\n]/.test(char)?120:36;
     timer=setTimeout(()=>{letters++;paint()},pause);
   }else if(automatic){
     const wait=1700+text.length*(still()?88:49);
     timer=setTimeout(()=>go(index+1),wait);
   }
 }
 function paint(){
   const text=lines[index][2];
   $('said').textContent=text.slice(0,letters);
   $('unread').textContent=text.slice(letters);
   stage.classList.toggle('typing',typing());
   arm();
 }
 function setAuto(on){
   automatic=on;
   auto.setAttribute('aria-pressed',String(on));
   $('next').textContent=on?'自動送り':'次へ';
   arm();
 }
 function go(position,instant=false){
   clearTimeout(timer);
   index=position;
   stage.classList.toggle('finished',finished());
   $('end').hidden=!finished();
   if(finished()){
     setAuto(false);
     stopEffect();
     shot('roof');
     $('spoken').textContent='PSYCHO CHAIN　封鎖都市';
     $('home').focus({preventScroll:true});
   }else{
     readTo=Math.max(readTo,index);
     const [id,speaker,text,sfx]=lines[index];
     shot(id);
     stage.toggleAttribute('data-radio',speaker===radio);
     stage.toggleAttribute('data-reverse',index>=lines.length-2);
     $('who').textContent=speaker;
     $('spoken').textContent=speaker+'　'+text;
     letters=instant||still()?text.length:1;
     paint();
     cue(instant?null:sfx);
   }
   updateSound();
 }
 function nextLine(){
   if(clean){hide(false);return}
   if(stopped())return;
   if(typing()){letters=lines[index][2].length;paint()}
   else go(index+1);
 }
 function previous(){
   if(clean){hide(false);return}
   if(index===0||log.open)return;
   setAuto(false);
   go(index-1,true);
   advance.focus({preventScroll:true});
 }
 function hide(value){
   clean=value;
   stage.classList.toggle('clean',clean);
   advance.setAttribute('aria-label',clean?'メッセージを表示':'次へ');
   advance.focus({preventScroll:true});
   arm();
 }
 function showLog(){
   if(log.open)return;
   const entries=$('entries');
   entries.replaceChildren();
   for(let i=0;i<=readTo;i++){
     const [,speaker,line]=lines[i];
     const row=document.createElement('button');
     const name=document.createElement('strong');
     name.textContent=speaker;
     row.append(name,line);
     row.toggleAttribute('data-radio',speaker===radio);
     row.title='この台詞に戻る';
     row.onclick=()=>{setAuto(false);log.close();go(i,true);advance.focus({preventScroll:true})};
     entries.append(row);
   }
   log.showModal();
   entries.scrollTop=entries.scrollHeight;
   clearTimeout(timer);
   music.pause();
   stopEffect();
 }
 log.onclose=()=>{arm();updateSound()};
 $('close').onclick=()=>log.close();
 $('log').onclick=showLog;
 $('hide').onclick=()=>hide(true);
 auto.onclick=()=>{setAuto(!automatic);advance.focus({preventScroll:true})};
 advance.onclick=nextLine;
 $('replay').onclick=()=>{
   readTo=0;
   music.currentTime=0;
   go(0);
   advance.focus({preventScroll:true});
 };
 document.addEventListener('keydown',e=>{
   if(e.altKey||e.ctrlKey||e.metaKey||e.defaultPrevented||log.open)return;
   const key=e.key.toLowerCase();
   if(!e.repeat&&key!=='m')playMusic();
   // Native buttons already fire a click (Space on keyup, Enter on keydown).
   if(['enter',' '].includes(key)&&e.target.closest('a,button')){
     if(e.repeat)e.preventDefault();
     return;
   }
   const actions={
     ' ':nextLine,enter:nextLine,arrowright:nextLine,arrowleft:previous,
     escape:()=>$('skip').click(),m:()=>$('sound').click(),a:()=>setAuto(!automatic),l:showLog,h:()=>hide(true)
   };
   if(!actions[key]||finished()&&!['arrowleft','escape'].includes(key))return;
   e.preventDefault();
   if(e.repeat)return;
   if(clean)hide(false);
   else actions[key]();
 });
 function resume(){arm();updateSound()}
 window.addEventListener('pageshow',resume);
 document.addEventListener('visibilitychange',resume);
 reduced.addEventListener('change',()=>{
   stage.classList.toggle('still',!motion());
   if(still()&&typing()){letters=lines[index][2].length;paint()}
   weather();
 });
 go(0);

 // Use the same confirm/back bindings as the title screen.
 if(typeof padInput!=='undefined')padInput.listen({
   start(){if(!log.open&&!finished())advance.focus({preventScroll:true})},
   stop(){},release(){},tick(){},
   press(key){
     if(log.open){
       if(['back','info','ok'].includes(key))log.close();
       if(['up','down'].includes(key))$('entries').scrollBy(0,key==='up'?-120:120);
     }else if(clean)hide(false);
     else if(key==='back')$('skip').click();
     else if(finished()){
       if(key==='ok')$('home').click();
       if(key==='info')$('replay').click();
     }else if(['ok','right'].includes(key))nextLine();
     else if(key==='left')previous();
     else if(key==='info')showLog();
     else if(key==='menu')setAuto(!automatic);
   }
 });

 // Rain slows to a standstill on the glove, then rises over the tower.
 const canvas=$('rain'),ctx=canvas.getContext('2d');
 const streaks=Array.from({length:160},()=>({x:Math.random(),y:Math.random(),z:.26+.74*Math.random()}));
 let frame=0,time=0,flow=1;
 function resize(){
   const scale=Math.min(1,1440/innerWidth);
   canvas.width=innerWidth*scale;
   canvas.height=innerHeight*scale;
 }
 function draw(now){
   frame=requestAnimationFrame(draw);
   if(now-time<30)return;
   const delta=Math.min(64,now-time)/1000;
   time=now;
   const w=canvas.width,h=canvas.height;
   const held=['drop','vow'].includes(stage.dataset.shot);
   const target=stage.hasAttribute('data-reverse')?-.42:held?0:1;
   flow+=(target-flow)*delta*3.7;
   ctx.clearRect(0,0,w,h);
   ctx.strokeStyle='#d6e1ff';
   ctx.fillStyle='#ffe2ad';
   for(const p of streaks){
     const travel=delta*flow*(.4+p.z)*Math.min(h,900);
     p.x=(1+p.x-travel*.17/w)%1;
     p.y=(1+p.y+travel/h)%1;
     const x=p.x*w,y=p.y*h,len=flow*p.z*20;
     ctx.globalAlpha=p.z*(held||flow<0 ? .5 : .23);
     ctx.beginPath();
     if(flow<.1){
       ctx.arc(x,y,p.z*1.7,0,Math.PI*2);
       ctx.fill();
     }else{
       ctx.lineWidth=p.z*1.2;
       ctx.moveTo(x,y);
       ctx.lineTo(x-len*.17,y+len);
       ctx.stroke();
     }
   }
 }
 function weather(){
   cancelAnimationFrame(frame);
   if(!ctx)return;
   ctx.clearRect(0,0,canvas.width,canvas.height);
   if(!still()&&!document.hidden)frame=requestAnimationFrame(draw);
 }
 resize();weather();
 window.addEventListener('resize',resize);
 document.addEventListener('visibilitychange',weather);
})();

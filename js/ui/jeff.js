'use strict';
const jeffUI=(()=>{
 const files=jeffArt.weapons;
 const asset=i=>battleArt.source('jeff/'+files[i]+'.png');
 const image=(i,cl='')=>'<img alt="" class="'+cl+'" src="'+asset(i)+'">';
 const symbols=['ϟ','♛','◈','☀','❀','⚔','☾','♧','⚒','➳','♆','♨'];
 const medallion=i=>'<i>'+symbols[i]+'</i>';
 function flash(host,cls,content,ms=950){
  if(!motion||!host)return;
  const layer=document.createElement('div');
  layer.className='jfFX '+cls;layer.innerHTML=content;layer.setAttribute('aria-hidden','true');
  host.append(layer);setTimeout(()=>layer.remove(),ms);
  return layer;
 }
 // Kuon's 3x2 sheets use cell zero for his stance and cell five for recoil.
 const kuonSheet=form=>battleArt.scene('jeff/kuon'+form+'.png');
 const cell=i=>i%3*50+'% '+(i>=3?100:0)+'%';
 function kuonArt(enemy){
  const form=enemy?.form||1;
  return '--kuon-form:'+form+';--kuon-step:'+(enemy?.step||0)+';background:'+kuonSheet(form)+' 0 0/300% 200% no-repeat;filter:url(#kuon-edge) drop-shadow(0 0 '+form*.32+'cqw #ff123e)!important';
 }
 function frames(sprite,sheet,poses,ms,delay=0){
  const a=sprite.animate(poses.map(([offset,i])=>({offset,backgroundPosition:cell(i),backgroundImage:kuonSheet(sheet),easing:'steps(1,end)'})),{duration:ms,delay});
  a.playbackRate=effectSpeed();
  return a;
 }
 function kuonHit(sprite,delay,partner){
  const form=+sprite.style.getPropertyValue('--kuon-form');
  if(!form||matchMedia('(prefers-reduced-motion: reduce)').matches)return;
  frames(sprite,form,partner?[[0,5],[.52,2],[1,2]]:[[0,5],[1,5]],partner?560:190,delay);
 }
 function clash(unit){if(motion&&unit)jeffClash.start(main)}
 // Both poses share the same eye line and foot baseline in the transparent atlas.
 const atlas=new Image();
 battleArt.register(['jeff'],atlas,'jeff/thunder.png');
 const reactions=new Image();
 battleArt.register(['jeff'],reactions,'jeff/reactions.png');
 const poses=new Image();
 battleArt.register(['jeff'],poses,'jeff/mega-poses.png');
 // Move the actual held weapons, and interrupt their return on the next hit.
 const guards=new WeakMap();
 function charge(sprite,art,light,ms){
  const weapons=[...sprite.querySelectorAll('.jfWeapon')];
  const left=Math.ceil(weapons.length/2),size=sprite.offsetHeight;
  const arms=weapons.map((w,i)=>{
   const side=i<left?-1:1,count=side<0?left:weapons.length-left;
   const outer=side<0?i:weapons.length-1-i;
   const angle=side*(count===1?65:110-70*outer/(count-1));
   const rad=angle*Math.PI/180;
   const start=getComputedStyle(w).transform;
   const x=size*.64*Math.sin(rad),y=size*(-.30-.40*Math.cos(rad));
   const spread='translate('+x+'px,'+y+'px) rotate('+angle+'deg) scale(.75)';
   const a=w.animate([{transform:start},{transform:spread,offset:.44},{transform:spread,offset:.72},{transform:start}],{duration:ms,easing:'ease-in-out'});
   a.playbackRate=light.playbackRate;
   return a;
  });
  // Local coordinates follow the mirrored artwork, including its two palms.
  const canvas=document.createElement('canvas');
  canvas.width=canvas.height=600;
  art.append(canvas);
  const c=canvas.getContext('2d');
  let frame;
  function draw(){
   const t=light.currentTime||0,p=Math.min(1,t/ms),glow=Math.sin(Math.PI*p);
   c.clearRect(0,0,600,600);
   for(const side of [-1,1]){
    const x=300+side*126,y=side<0?129:123;
    jeffArt.glow(c,x,y,50*glow,jeffArt.sky,glow);
    for(let i=0;i<3;i++){
     const dx=side*(i===0?-70:42+i*18);
     jeffArt.arc(c,x+dx,y+(i===1?-65:100)*(1-.5*p),x,y,2,Math.floor(t/55)+side*21+7*i,jeffArt.blue,glow);
    }
   }
   frame=requestAnimationFrame(draw);
  }
  draw();
  return ()=>{cancelAnimationFrame(frame);arms.forEach(a=>a.cancel())};
 }
 function guardWeapons(sprite,guard,rate){
  for(const a of guards.get(sprite)||[])a.cancel();
  guards.delete(sprite);
  if(!guard)return;
  const weapons=[...sprite.querySelectorAll('.jfWeapon')];
  const moves=weapons.map((w,i)=>{
   const offset=(i-(weapons.length-1)/2)/Math.max(1,weapons.length-1);
   const rest=getComputedStyle(w).transform;
   const front='translate('+sprite.clientWidth*.36+'px,'+sprite.clientHeight*(offset*.43-.24)+'px) rotate('+(offset*85)+'deg) scale(.85)';
   const a=w.animate([{transform:rest},{transform:front,offset:.23},{transform:front,offset:.68},{transform:rest}],275);
   a.playbackRate=rate;
   return a;
  });
  guards.set(sprite,moves);
 }
 function reaction(sprite,damage,move){
  const mega=sprite.classList.contains('mega')&&poses.naturalWidth;
  if(!mega&&!reactions.naturalWidth)return false;
  // A second hit can arrive before the first animation finishes.
  sprite.querySelector('.jfReaction')?.remove();
  const layer=document.createElement('span');
  layer.className='jfReaction '+(damage?'jfHurt':'jfGuard');
  if(mega)layer.classList.add('jfDivine');
  layer.setAttribute('aria-hidden','true');
  if(!damage){
   layer.innerHTML='<svg viewBox="0 0 120 200" class="jfBarrier" fill="none" stroke-linejoin="round">'+
     '<ellipse cx="56" cy="100" rx="26" ry="82" fill="#156dff55" stroke="#61dfff" stroke-width="2"/>'+
     '<ellipse cx="56" cy="100" rx="21" ry="74" stroke="#bafaff" stroke-dasharray="30 4 5 4"/>'+
     '<path stroke="#4285ff" stroke-width="5" d="M57 16L74 43 66 47 87 75 75 80 89 108 76 116 80 141 55 184"/>'+
     '<path stroke="#e0ffff" stroke-width="2" d="M57 16L74 43 66 47 87 75 75 80 89 108 76 116 80 141 55 184 M59 78L76 81 95 63 94 71 115 49 M56 80L74 101 68 105 109 146 M54 79L36 61 41 54 15 33 M54 79L31 115 36 120 17 151"/>'+
     '<path fill="white" d="M54 49L58 75 89 79 58 83 54 110 50 83 29 79 50 75Z"/></svg>';
  }
  sprite.append(layer);
  const anim=move(sprite,[{translate:'0'},
   {translate:damage?'-6%':'-1%',filter:damage?'brightness(1.18) drop-shadow(0 0 .5cqw crimson)':'brightness(1.14)',offset:.19},
   {translate:damage?'-3%':'0',filter:'brightness(1)',offset:.5},{translate:'0'}],275);
  const barrier=layer.querySelector('.jfBarrier');
  if(mega)guardWeapons(sprite,!damage,anim.playbackRate);
  if(barrier){
   const pulse=barrier.animate([{scale:'.55',opacity:.65},{scale:'1.06',opacity:1,offset:.23},
    {scale:'1',opacity:1,offset:.65},{scale:'1.1',opacity:0}],275);
   pulse.playbackRate=anim.playbackRate;
  }
  const clear=()=>layer.remove();
  anim.addEventListener('finish',clear,{once:true});
  anim.addEventListener('cancel',clear,{once:true});
  return true;
 }
 // The hand may redraw between committing an attack and its first frame.
 // Bind the release to the sprite that is actually on the field at that time.
 function castPose(selector,s,art){
  if(s.reduced||s.passive||!s.attack&&!s.thunder)return;
  if(s.kind==='hades'){
   let standing;
   return t=>{
    if(t<s.cutMs-99||t>s.first+264||!jeffArt.ready(art.duelist)){
     standing?.classList.remove('jfLunge');
     return;
    }
    if(!standing?.isConnected)standing=main.querySelector(selector+' .jfSprite');
    standing?.classList.add('jfLunge');
   };
  }
  const sheet=s.mega?poses:s.thunder?atlas:reactions;
  let layer;
  return t=>{
   if(t>s.mainEnd+210){layer?.remove();return}
   if(!sheet.naturalWidth)return;
   if(!layer?.isConnected){
    const sprite=main.querySelector(selector+' .jfSprite');
    if(!sprite)return;
    layer=document.createElement('span');
    layer.className=s.mega?'jfMegaPose '+(s.thunder?'jfSnap':'jfPoint'):s.thunder?'jfThunderPose':'jfReaction jfGuard';
    layer.setAttribute('aria-hidden','true');
    sprite.append(layer);
   }
   if(s.thunder)layer.classList.toggle('release',t>=s.snapAt);
  };
 }
 function command(unit,mega){
  const sprite=unit.querySelector('.jfSprite');
  if(!sprite||!(mega?poses:reactions).naturalWidth)return;
  const layer=document.createElement('span');
  layer.setAttribute('aria-hidden','true');
  layer.className=mega?'jfMegaPose jfPoint':'jfReaction jfGuard';
  sprite.append(layer);
  const ms=540;
  const frames=[{opacity:.8},{opacity:1,offset:.2},{filter:'drop-shadow(0 0 .7cqw #65dfff)',offset:.45},{opacity:1}];
  const a=layer.animate(frames,ms);
  a.playbackRate=effectSpeed();
  a.onfinish=a.oncancel=()=>layer.remove();
  return ms;
 }
 // Replay the two committed resolutions separately, without playing another hand card.
 function apolloParts(events){
  const at=events.findIndex(e=>e[3]==='apollo');
  if(at<0)return;
  const first=events.slice(0,at),second=events.slice(at);
  const power=second.find(e=>e[2]==='activate');
  if(power)first.push(power);
  return [first,second];
 }
 async function playApollo(parts,actor,selector,id,target,castPower,valid,fade){
  for(const [index,events] of parts.entries()){
   const root=main.querySelector(selector);
   if(!root||!valid())return;
   if(index){
    const sun=flash(root,'jfStrike w3',image(3));
    sun?.style.setProperty('--ink','#ffd85e');
   }
   const flight=throwFX.play(events,selector,id,target,actor);
   const attack=combat.attack(root,actor,events,flight,id);
   const triggerTime=animate(flight,index?null:castPower,actor,root,events,id);
   const fadeEnd=index&&fade&&flight?fade(flight):0;
   const ms=Math.max(attack,triggerTime,fadeEnd,(flight?.impact||0)+300,550);
   await new Promise(done=>setTimeout(done,(ms+(index?0:150))/effectSpeed()));
  }
 }
 function cast(unit,id,actor,flight){
  if(!motion||!unit)return;
  const c=cards[id],stage=main.querySelector('.field'),target=main.querySelector('#unit'+(flight?.jeffTarget??actor.target)+' .sprite');
  if(!stage||!c)return;
  const duration=flight?.jeffCommand&&command(unit,flight.jeffCommand==='mega');
  if(c.hades||c.weapon!=null){
   const i=c.hades?12:c.weapon+1;
   const self=[2,8,9,11].includes(i);
   const layer=flash(self?unit:target,'jfStrike w'+i+(c.hades?' jfBlueLance':''),image(i));
   if(layer)layer.style.setProperty('--ink',['','#ffce51','#4ebfff','#ffe775','#ff94ca','#ff453f','#e0faff','#ca2752','#ff9417','#f2bd36','#40c7ff','#ffd350','#54bcff'][i]);
  }
  if(c.n===19)unit.querySelectorAll('.jfWeapon').forEach((w,k)=>{
   const a=w.animate([{translate:'0'},{translate:'36cqw 0',offset:.56},{translate:'0'}],{duration:460,delay:k*40});
   a.playbackRate=effectSpeed();
  });
  return duration;
 }
 const revivalTime=1800;
 function isRevival(event){return event[2]==='shield'&&event[3]==='kuonRevive'}
 // Play on the battle clock. Only committed hits, never a preview, can open a cut-in.
 function kuonCut(stage,{revive,delay=0}={}){
  if(!motion||!stage||!revive||matchMedia('(prefers-reduced-motion: reduce)').matches)return 0;
  battleArt.load('jeff/kuon-revival.png','high');
  const layer=document.createElement('div');
  layer.className='kuonCut kuonReturn';
  layer.setAttribute('aria-hidden','true');
  layer.innerHTML='<div class="kuonPanel"><div class="kuonScene"></div><div class="kuonRuby"></div>'+
   '<div class="kuonTitle"><small>ハーディス</small><b>'+encounters.kuon.trait+'</b><em>復活　HP ＋'+revive+'</em></div></div>';
  stage.append(layer);
  const panel=layer.firstChild,scene=panel.firstChild;
  const play=(node,frames,start,ms,easing='linear')=>{
   const a=node.animate(frames,{duration:ms,delay:delay+start,fill:'both',easing});
   a.playbackRate=effectSpeed();
   return a;
  };
  for(const [time,id,rate] of [[154,'kuRuby',.85],[681,'kuRuby',1.07],[823,'kuBlood',.96]]){
   gameAudio.schedule(id,delay+time,rate);
  }
  const life=play(layer,[{opacity:0},{opacity:1,offset:.065},{opacity:1,offset:.91},{opacity:0}],0,revivalTime);
  life.onfinish=life.oncancel=()=>layer.remove();
  const open='polygon(0 0,100% 0,100% 100%,0 100%)',seam='polygon(48% 0,49% 0,49% 100%,48% 100%)';
  play(panel,[{clipPath:seam},{clipPath:open,offset:.17},{clipPath:open,offset:.87},{clipPath:seam}],0,revivalTime);
  play(panel.lastChild,[{opacity:0,translate:'0 24%',filter:'blur(.5cqw)'},{opacity:1,translate:'0 0',filter:'blur(0)'}],260,245,'cubic-bezier(.12,.78,.2,1)');
  // The ruby flashes twice, just as it does when Hades answers Kuon at the meeting.
  play(scene,[{filter:'brightness(.35) saturate(.35)'},{filter:'brightness(1.12)',offset:.25},{filter:'brightness(1)'}],0,revivalTime);
  const gem=panel.querySelector('.kuonRuby');
  play(gem,[{opacity:0,scale:.2},{opacity:1,scale:1,offset:.25},{opacity:0,scale:1.4}],120,530).effect.updateTiming({iterations:2});
  for(let i=0;i<22;i++){
   const ember=document.createElement('i');
   ember.style.left=(i*37%100)+'%';
   ember.style.top=(70+i*19%36)+'%';
   panel.append(ember);
   play(ember,[{opacity:0,transform:'translateY(0) rotate(25deg)'},{opacity:1,offset:.26},
    {opacity:0,transform:'translate('+((i%5)-2)*2+'cqw,-'+(10+i%7*4)+'cqw) rotate(205deg)'}],i*41,700+i%4*120);
  }
  return delay+revivalTime;
 }

 function sprite(g){
  const j=g.jeff,list=j.order.slice();
  for(const id of g.hand)if(id==='jZeus'||cards[id].hades)list.push(id==='jZeus'?-1:11);
  // Leave the centre open so the character never covers the middle weapon.
  const left=Math.ceil(list.length/2);
  const weapons=list.map((i,k)=>{
   const side=k<left?-1:1;
   const count=side<0?left:list.length-left;
   const outer=side<0?k:list.length-1-k;
   const a=side*(count===1?48:70-outer*38/(count-1));
   return '<span class="jfWeapon w'+i+(i===11?' jfBlue':'')+'" style="--a:'+a+'deg;--r:'+(k%2?10:9)+'cqw">'+image(i+1)+'</span>';
  }).join('');
  const man=battleArt.source(j.mega?'jeff/jeff-solo.png':'jeff/normal.png');
  return '<div class="sprite jfSprite '+(j.mega?'mega':'')+'" data-charge="'+j.charge+'">'+weapons+'<img class="jfMan" src="'+man+'" alt=""></div>';
 }
 const ring=()=>symbols.map((_,k)=>'<b style="--a:'+k*30+'deg">'+symbols[k]+'</b>').join('');
 function bar(g){
  const j=g.jeff;if(!j)return '';
  const slots=j.order.map(i=>btn('jfInfo:'+i,medallion(i+1),'jfSigil','aria-label="'+jeffKit.weapons[i][0]+'"')).join('');
  return '<div class="jfBar '+(j.mega?'mega':'')+'">'+(j.permanent?'<div class="jfRing">'+ring()+'</div>':'')+
   '<div class="jfCount">'+(j.mega?'<em>μεγάλος！</em>':'')+'<span data-term="錬成">錬成 '+j.order.length+' / '+j.slots+'</span></div><div class="jfSlots">'+slots+
   '<span class="jfEmpty">'+('◇ '.repeat(Math.max(0,Math.min(11,j.slots)-j.order.length)))+'</span></div>'+
   '<small><span data-term="帯電">帯電 ＋'+j.charge+'</span>'+(g.awake==='jeff0'?'　心臓 '+(j.heartProgress??0)+'/2':'')+'　<span data-term="ライトニング">ライトニング</span>　'+(j.t.bolts||0)+'回</small>'+
   (g.awake==='jeff1'&&!j.t.invoke&&j.order.length?btn('jeffChoice:-1','共演'):'')+'</div>';
 }
 function show(i){
  hide();
  if(!game?.jeff||!jeffKit.has(game,i))return;
  const id=jeffKit.wid(i),card=game.handCard(game.hand.indexOf(id));
  const mark=main.querySelector('[data-do="jfInfo:'+i+'"]');if(!mark)return;
  main.querySelectorAll('.jfWeapon.w'+i+',[data-do="play:'+game.hand.indexOf(id)+'"]').forEach(el=>el.classList.add('jfFocus'));
  const touch=phoneBattle.mobile.matches;
  // A mouse leaving the sigil dismisses this preview, so show the rule inline.
  const rule=card.weapon===1&&!touch?'<p class="jfRule">反響　'+echoRule+'</p>':'';
  main.querySelector('.field').insertAdjacentHTML('beforeend','<aside class="jfTip'+(touch?' jfTouch':'')+'"><b>'+card.name+'　◆ '+game.cost(game.hand.indexOf(id))+'</b><p>'+terms(card.desc,'jeff',card)+'</p>'+rule+'</aside>');
  const tip=main.querySelector('.jfTip'),field=tip.offsetParent.getBoundingClientRect();
  const controls=mark.closest('.controls').getBoundingClientRect();
  const plates=Array.from(main.querySelectorAll('.unit .plate'),el=>el.getBoundingClientRect());
  // Use the gap under the HP bars on tall phones, otherwise float above them.
  const fits=plates.every(r=>controls.top-r.bottom>=tip.offsetHeight+12);
  const top=Math.min(controls.top,...plates.map(r=>r.top));
  const anchor=fits||top-field.top<tip.offsetHeight+6?controls.top:top;
  tip.style.bottom=(field.bottom-anchor+6)+'px';
  if(touch&&field.width>field.height){
   // The enemy's announced damage should stay visible beside Athena.
   const intent=main.querySelector('.foe .intent')?.getBoundingClientRect();
   const half=tip.offsetWidth/2;
   if(intent)tip.style.left=Math.max(half+6,Math.min(field.width/2,intent.left-field.left-half-6))+'px';
  }
 }
 function hide(){main.querySelector('.jfTip')?.remove();main.querySelectorAll('.jfFocus').forEach(el=>el.classList.remove('jfFocus'))}
 function history(g,i=2){
  const count=g.pillars.length,battle=g.phase==='battle';
  const lit=k=>g.pillars.includes(k?k-1:11);
  const held=k=>battle&&k>0&&jeffKit.has(g,k-1);
  const status=k=>held(k)?'◆ 手札にあり':lit(k)?'✓ 錬成済み':'未錬成';
  const god=k=>k?jeffKit.weapons[k-1][0]:'ゼウス';
  const items=symbols.map((glyph,k)=>{
   const angle=k*Math.PI/6;
   return btn('jHistory:'+k,'<i aria-hidden="true">'+glyph+'</i><span>'+god(k)+'</span>',
    (lit(k)?'lit ':'')+(held(k)?'held':''),
    'aria-label="'+god(k)+' '+status(k)+'" aria-pressed="'+(i===k)+'" style="left:'+(50+39*Math.sin(angle))+'%;top:'+(50-39*Math.cos(angle))+'%"');
  }).join('');
  const wires=symbols.map((_,k)=>'<g class="wire '+(lit(k)?'on':'')+'" transform="rotate('+30*k+' 100 100)"><path d="M100 59V54L105 49V37M105 49H96L92 45" fill="none" stroke="currentColor" stroke-width="3"/><circle cx="105" cy="37" r="3" fill="currentColor"/><circle cx="92" cy="45" r="2.5" fill="currentColor"/></g>').join('');
  const shield=`<svg viewBox="0 0 200 200" role="img" aria-label="アテナの鏡盾　錬成済み${count} / 12 柱">
   <use href="#ath-shield"/>${wires}
   <circle class="athCore" style="filter:drop-shadow(0 0 ${count}px #4285ff)" cx="100" cy="100" r="39" fill="#081935" stroke="#358ed4" stroke-width="2"/>
<g text-anchor="middle" fill="#fff3cd" font-family="sans-serif"><text x="100" y="101" font-size="33" font-weight="bold">${count}</text><text x="100" y="122" font-size="16" fill="#bde7ff">/ 12 柱</text></g>
</svg>
<svg class="arc" aria-hidden="true" viewBox="0 0 200 200" fill="none" stroke="#aefaff" stroke-width="1.3">
<g><path id="athena-bolt" d="M76 43 86 38 89 41 99 36 97 39 112 38 116 34 121 41 131 43 128 46 143 51 150 61 M121 41 122 47 127 49"/><use href="#athena-bolt" transform="rotate(120 100 100)"/><use href="#athena-bolt" transform="rotate(240 100 100)"/></g>
</svg>`;
  const [use,aura]=i?jeffKit.weaponDescription(i-1).split('\n威光：'):[cards.jZeus.desc,'「メガーロス！」移行時に《ゼウスの雷霆》を手札に加える。錬成枠は使わない。'];
  const weapon=i?cards[jeffKit.wid(i-1)]:cards.jZeus;
  const full=i?jeffKit.weaponDescription(i-1,true):'雷を使うたびにライトニング5が発動する。';
  const slots=battle?g.jeff.order.length+' / '+g.jeff.slots+' 枠':'戦闘外';
  const opened=dialog.open&&dialog.querySelector('.jfHistory');
  dialog.innerHTML=`<section class="jfHistory" aria-label="アテナ・サポートシステム">
   <header><div><small>このランの錬成履歴</small><h2>アテナ・サポートシステム</h2></div>${btn('close','閉じる ×')}</header>
   <div class="athSummary"><span>ゼウスの雷霆　<strong>${5*count}</strong> ダメージ</span><span>十三番目の神　${count===12?'<strong>0コスト条件達成</strong>':'あと <strong>'+(12-count)+'</strong> 柱で0コスト'}</span></div>
   <div class="athLayout"><div><div class="gods ${count===12?'complete':''}">${shield}${items}</div>
   <div class="key">◆ 手札にあり　 ✓ 錬成済み　 無印 未錬成</div></div>
   <article aria-live="polite"><small>${status(i)}　／　コスト ${i?jeffKit.weapons[i-1][1]:cards.jZeus.cost}</small>
   <h3>${god(i)}</h3><small>現在の錬成　${slots}</small><hr>
   <strong>${i?'威光（手札にある間）':'入手条件'}</strong><p>${terms(aura||'なし','jeff',weapon)}</p>
   <strong>使用時</strong><p>${terms(use,'jeff',weapon)}</p>
   <strong>メガーロス！</strong><p>${terms(i&&full===jeffKit.weaponDescription(i-1)?'通常時と同じ':full)}</p></article></div></section>`;
  if(!dialog.open)dialog.showModal();
  if(opened)dialog.querySelector('[aria-pressed=true]').focus({preventScroll:true});
  else dialog.scrollTop=0;
 }
 function handChoice(g){
  const q=g.jeff?.choices[0];
  if(!['discard','zero'].includes(q?.kind))return;
  return {kind:q.kind,name:'ジェフ',slots:q.options,min:1,max:1,onPick:([i])=>action('jeffChoice',i)};
 }
 function choices(g){
  const q=g.jeff?.choices[0];if(!q)return '';
  if(q.kind==='discard'||q.kind==='zero')return '';
  const pile={opening:g.draw,retrieve:g.discard}[q.kind];
  const title={opening:'初手のパワーを選ぶ',discard:'捨てるカードを選ぶ',retrieve:'回収するパワーを選ぶ',zero:'コストを0にするカードを選ぶ',invoke:'神々の共演'}[q.kind]||'錬成する神器を選ぶ';
  return '<section class="jfChoice"><h2>'+title+'</h2><div>'+q.options.map(k=>{
   const c=pile?cards[pile[k]]:jeffKit.view(g,cards[jeffKit.wid(k)]);
   return btn('jeffChoice:'+k,(pile?'':medallion(k+1))+'<b>'+c.name+'</b><small>'+terms(c.desc,c.owner,c)+'</small>');
  }).join('')+(q.kind==='opening'?btn('jeffChoice:-2','このまま開始'):'')+'</div></section>';
 }
 function duelDecision(g,reward){
  const relic=relics[reward];
  return '<div class="jfDecision"><div class="jfRewards">'+
    '<div class="jfBenefits"><b>勝利報酬</b><span>♥ HP全回復</span><span>カードを最大3枚強化</span></div>'+
    '<div class="jfRewardRelic"><span aria-hidden="true">'+relicIcon(reward)+'</span>'+
    '<div><b>異常物品《'+relic.name+'》</b><div>'+relic.desc+'</div></div></div></div>'+
    '<strong class="jfRisk">敗北するとラン終了。'+(g.coop?'全員の同意で挑戦。':'')+'</strong>'+
    '<nav>'+(g.duelVote!=null?'仲間の選択を待っています':btn('rematch:0','今回は見送る')+btn('rematch:1','再戦する','primary'))+'</nav></div>';
 }
 function duelPrize(g,reward){
  const count=g.duelUpgrades;
  const relic=(g.key==='jeff'?'神々の寵児　／　':'')+relics[reward].name;
  return '<h3>'+relic+'</h3>'+
    (count==null?'':'<p class="jfPrize"><b>HP全回復　'+g.hp+' / '+g.max+'</b><span>'+(count?'カード強化　最大'+count+'枚':'強化できるカードはありません')+'</span></p>')+
    '<nav>'+(count?btn('duelContinue','カードを強化する','primary')+btn('duelContinue:skip','強化せずに進む','plain'):btn('duelContinue','先へ進む','primary'))+'</nav>';
 }
 function duel(g){
  const win=g.phase==='duelWon';
  const live=motion&&(!g.coop||g.key==='jeff');
  const reward=g.key==='jeff'?'jDesire':'jReturn';
  const ready=battleArt.load(win?'awakening/kuon-portrait.webp':'jeff/faceoff.png','high');
  if(!win)battleArt.follow(g,ready,()=>{
    if(live)jeffClash.preload();
    else battleArt.load('jeff/kuon1.png');
  });
  const facing=win?'':'<div class="jfFacing'+(live?' jfLive':'')+'" style="--jf-tempo:'+effectSpeed()+'" aria-hidden="true">'+
    '<div class="jfFaceoff"><i class="jfGleam"></i></div>'+
    '<div class="jfBlades"><i>'+image(0)+'</i><i>'+image(12)+'<b class="jfGleam"></b></i></div></div>';
  main.innerHTML='<section class="jfDuel '+(win?'':'jfMeeting')+'">'+facing+'<article><small>第3層　／　八神久遠 ＆ ハーディス</small><h1>'+(win?'果たされた決着':'もう一度、君と')+'</h1>'+
    (win?'<p>久遠「俺たちの負けだ、ジェフ」</p><p>ジェフ「メガーロス！　次はもっと強くなった君と戦いたい！　もちろん、君もだよ、ハーディス」</p>'+duelPrize(g,reward):
    '<p>ジェフ「ヘーレテ、八神久遠！　今度こそ、心ゆくまで力比べをしようじゃないか！」</p><p>槍の赤い宝石が短く二度光る。久遠はジェフから目を逸らさず、穂先を向けた。</p><p>久遠「……聞いたか、ハーディス。今度こそ、だとさ。行くぞ、相棒」</p>'+duelDecision(g,reward))+'</article></section>';
 }
 document.addEventListener('pointerover',e=>{
  const b=e.target.closest('.jfSigil');
  if(e.pointerType==='mouse'&&b)show(+b.dataset.do.split(':')[1]);
 });
 document.addEventListener('pointerout',e=>{
  const b=e.target.closest('.jfSigil');
  if(e.pointerType==='mouse'&&b&&!b.contains(e.relatedTarget))hide();
 });
 document.addEventListener('pointerdown',e=>{if(!e.target.closest('.jfTip,.jfSigil,#termTip.tapTermTip'))hide()},true);
 document.addEventListener('click',e=>{
  if(game?.key==='jeff'&&e.target.closest('[data-relic="starter_jeff"]')&&!busy){
   e.stopImmediatePropagation();history(game);
  }
 },true);
 function action(op,arg){
  if(op==='jfInfo')return show(+arg);
  if(op==='jHistory')return history(game,+arg);
  if(op==='duelContinue'){
   if(game.phase!=='duelWon')return;
   if(game.duelUpgrades&&arg!=='skip')return journey.duelUpgrades(game);
   return journey.commit(op,[]);
  }
  if(game.coop)return online.send(op,Number(arg||0));
  const before=game.events?.length||0;
  const choice=op==='jeffChoice'&&game.jeff?.choices[0]?.kind;
  const weapon=choice&&!['opening','discard','retrieve','zero'].includes(choice)&&Number(arg)>=0;
  if(game[op](Number(arg||0))){
   // A held relic can fire from the choice panel without playing a card.
   // Replay only this invocation. Earlier events belong to the previous cast.
   if(weapon&&game.jeff&&!game.jeff.choices.length){
    const events=game.events.slice(before);
    if(!events.some(e=>e[2]==='enemyAction')&&(choice==='invoke'||events.some(e=>e[2]==='hit'))){
     main.querySelector('.jfChoice')?.remove();
     resolveAction(jeffKit.wid(Number(arg)),game.target,null,null,null,events);
     return;
    }
   }
   render();
   // Invoking a held weapon can deal a lethal hit without playing a card.
   if(op==='jeffChoice'&&game.foe?.rematch&&motion){
    const revival=game.events.slice(before).find(isRevival);
    if(revival){
     const actor=game,delay=kuonCut(main.querySelector('.battle'),{revive:revival[4]});
     busy=true;
     setTimeout(()=>{if(game===actor){busy=false;flushEnd()}},delay/effectSpeed());
    }
   }
  }
 }
 return {kuonArt,kuonHit,kuonCut,isRevival,revivalTime,charge,sprite,bar,hide,history,handChoice,choices,duel,action,clash,cast,castPose,reaction,apolloParts,playApollo};
})();

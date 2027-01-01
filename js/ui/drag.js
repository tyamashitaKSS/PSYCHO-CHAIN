'use strict';
function damageDescription(html,rows,owner){
 const hits=rows.filter(r=>r.hits||r.damage||r.block);
 if(!hits.length)return html;
 const power=r=>r.power??r.damage;
 const same=hits.every(r=>power(r)===power(hits[0])&&!!r.hp===!!hits[0].hp);
 const value=r=>power(r)+(r.hp?'':'（撃破）');
 const total=hits.some(r=>r.hits>1)?'合計':'';
 const amount=same?power(hits[0])+'ダメージ'+(hits[0].hp?'':'（撃破）'):
   'ダメージ '+hits.map(r=>String.fromCharCode(65+r.i)+':'+value(r)).join(' / ');
 const exposed=hits.find(r=>r.heartDamage!=null);
 const prediction='<em class="predictedDamage">'+total+amount+(exposed?'（心臓に'+exposed.heartDamage+'）':'')+'</em>';
 if(!html)return prediction;
 // Remove glossary markup before matching formulas, then restore it on the remaining effects.
 const text=html.replace(/<\/?u\b[^>]*>/g,'');
 if(/(?:独奏|掛け合い)　/.test(text)){
   const summary=text.replace(/(?:[A-Z] )?\d+ダメージ・?|(?:[A-Z] )?敵防御−\d+・?/g,'').replace(/・$/,'');
   return prediction+'<br>'+terms(summary);
 }
 if(text.includes('class="pointPower"'))return html.replace(/<div class="pointPower">.*?<\/div>/,'<div class="pointPower">'+prediction+'</div>');
 if(text.includes('墜落威力'))return terms('全物体を無料で投擲。')+'<br>'+prediction+'<br>'+terms('廃棄。');
 const patterns=[
   /鎖槍 \d+ × \d+(?:。拘束(?:補正込み|中は威力＋\d+))?/,
   /投擲 \d+|威力\s*\d+/,
   /(?:\d+\s*＋\s*[^。、<>]+?|ブロック分の|ブロックの\d+倍の|ブロック＋\d+)\s*ダメージ/,
   /(?:対象の|各自の|各敵の|付与後の)傷(?:の分だけ|の\d+倍|×\d+)ダメージ/,
   /(?:4ごとに)?\d+\s*ダメージ(?:を\d+回)?(?:。(?:獣化中は\d+回|獣化時は\d+|陽\d+以上で\d+|最低1回|残りエネルギーが0なら追加で\d+ダメージ))?/,
   /\d+×\d+/
 ];
 for(const pattern of patterns)if(pattern.test(text))return terms(text.replace(pattern,prediction),owner);
 return prediction+'<br>'+html;
}

const castFX=(()=>{
 const distance=7;
 const position=(x,y,angle=0,scale=1)=>`translate(${x}px,${y}px) translate(-50%,-50%) rotate(${angle}deg) scale(${scale})`;
 function center(el){
   const r=el.getBoundingClientRect();
   return {x:r.left+r.width/2,y:r.top+r.height/2};
 }
 function create(){
   const layer=document.createElement('div');
   layer.className='castLayer';
   const size=document.createElement('div');
   size.style.cssText='width:'+main.clientWidth+'px;container-type:inline-size';
   layer.setAttribute('aria-hidden','true');
   layer.innerHTML=`<svg class="castPath">
     <path class="castShadow"/><path class="castLine"/><path class="castFlow"/>
     <g><path class="castPoint" d="M-20 -9 L0 0 L-20 9 L-14 0 Z"/></g>
   </svg><div class="castHint"></div>`;
   return {layer,size};
 }
 function arrow(d,cx,cy,end){
   const u=d.unit;
   // Bend perpendicular to the chord. Keep the endpoint tangent forward even for short drags.
   const ax=end.x-cx,ay=end.y-cy,len=Math.hypot(ax,ay);
   d.path.style.visibility=len<7*u?'hidden':'visible';
   if(!len)return;
   const bend=Math.min(80*u,len*.23)*(ax<0?-1:1);
   const mx=cx+ax/2+ay/len*bend,my=cy+ay/2-ax/len*bend;
   const angle=Math.atan2(end.y-my,end.x-mx),size=Math.min(1.8*u,len/52);
   const tx=end.x-Math.cos(angle)*14*size,ty=end.y-Math.sin(angle)*14*size;
   // This helper also serves potion drags, which have their own setup.
   d.lines??=d.path.querySelectorAll(':scope > path');
   d.tip??=d.path.querySelector('g');
   for(const line of d.lines){
     line.setAttribute('d',`M${cx} ${cy} Q${mx} ${my} ${tx} ${ty}`);
   }
   d.tip.setAttribute('transform',`translate(${end.x} ${end.y}) rotate(${angle*180/Math.PI}) scale(${size})`);
 }
 function impact(dest){
   const ring=document.createElement('div');
   ring.className='castImpact';
   ring.style.left=dest.x+'px';ring.style.top=dest.y+'px';
   document.body.append(ring);
   setTimeout(()=>ring.remove(),360);
 }
 function fly(d,dest,valid,done){
   const frames=[{transform:d.ghost.style.transform,opacity:1}];
   if(valid)frames.push({transform:position(dest.x,dest.y,20,.48),filter:'brightness(2)',opacity:.95,offset:.78});
   frames.push({transform:position(dest.x,dest.y,valid?35:0,valid ? .05 : 1),opacity:valid?0:1});
   const anim=d.ghost.animate(frames,{duration:(valid?170:145)/effectSpeed(),easing:'ease-out',fill:'forwards'});
   anim.onfinish=anim.oncancel=done;
 }
 // Collapse the spent card into a line during Reiji's first pose. The
 // animation only owns the detached visual, never the play callback.
 function releaseCard({ghost,layer}){
   const start=ghost.style.transform;
   const anim=ghost.animate([
     {transform:start,opacity:1},
     {transform:start+' translateY(-9%) rotate(-7deg) scale(.78,1.04)',opacity:.88,filter:'brightness(1.85)',offset:.33},
     {transform:start+' translateY(-27%) rotate(6deg) scale(.015,.64)',opacity:0,filter:'brightness(3)'}
   ],{duration:119/effectSpeed(),easing:'ease-out',fill:'forwards'});
   anim.onfinish=anim.oncancel=()=>layer.remove();
 }
 return {distance,position,center,create,arrow,impact,fly,releaseCard};
})();

// Pointer and gamepad picks share card rules, previews and the commit path.
const cardCast=(()=>{
 let drag=null,ignoreClick=false;
 const {distance,position,center}=castFX;
 function begin(d){
   const {layer,size}=castFX.create();
   const origin=center(d.source);
   const ghost=d.source.cloneNode(true);
   ghost.removeAttribute('data-do');
   ghost.classList.remove('padFocus');
   ghost.tabIndex=-1;
   ghost.inert=true;
   ghost.classList.add('castGhost');
   // A touch can end before the first animation frame. Never mount the
   // floating card at the viewport origin, even for a single frame.
   ghost.style.transform=position(origin.x,origin.y,0,.91);
   size.append(ghost);layer.append(size);
   document.body.append(layer);
   Object.assign(d,{layer,ghost,origin,target:null,path:layer.querySelector('svg'),
     hint:layer.querySelector('.castHint'),unit:main.clientWidth/1280});
   if(d.card.rime&&phoneBattle.portrait.matches){
     const bar=main.querySelector('.battle .controls');
     if(bar)d.hint.style.setProperty('--ri-bar',bar.getBoundingClientRect().top+'px');
   }
   if(d.card.liveSong&&d.material<0){
     d.full=concertUI.armed(game);
     concertUI.castFace(d,game);
   }
   d.path.style.visibility='hidden';
   d.zone=main.querySelector(d.mode==='discard'?'[data-do=draw]':d.mode==='area'?'.enemies':'.rack');
   d.layer.classList.toggle('upward',d.mode==='material'||d.mode==='self');
   if(d.mode!=='single'){d.path.remove();d.zone.classList.add('dropZone')}
   d.source.classList.add('castSource');
   document.body.classList.add('aiming');
   if(d.id==='deathPoint')main.classList.add('pointAim');
   d.checkCut=game.key==='eye'&&d.card.type==='攻撃'&&!d.card.ultimate;
   if(d.checkCut)preview(d);
 }
 function clearPreview(d){
   if(d.labPreview)mutationUI.clear(d);
   if(d.touch&&!d.previewing)return;
   d.previewing=false;
   if(d.card.rime)d.ghost.classList.toggle('riConditionMet',d.source.classList.contains('riConditionMet'));
   main.querySelectorAll('.willCut').forEach(el=>el.classList.remove('willCut'));
   seals.preview(null);
   if(d.originalGauge){
     if(d.source.isConnected)main.querySelector('.yaGauge')?.replaceWith(d.originalGauge);
     d.originalGauge=null;
   }else if(game?.yato)yatoUI.preview(null);
   if(game?.koga)kogaUI.preview(null);
   if(game?.concert)concertUI.preview(null,d);
   if(game?.violette)violetteUI.preview(null);
   if(game?.steam){
     steamUI.setChainCount(d.ghost,Number(d.source.dataset.stChainCount)||0);
     steamUI.preview(null);
   }
   seals.previewCuts(null);
   d.layer.querySelectorAll('.damageSlice').forEach(node=>node.remove());
   if(d.originalDesc){
     d.ghost.querySelector('.desc').replaceWith(d.originalDesc);
     d.originalDesc=null;
     if(d.outcome)d.outcome.innerHTML=d.ghost.querySelector('.desc').innerHTML;
   }
 }
 function preview(d){
   clearPreview(d);
   d.bonus='';d.cutPreview=false;d.riAim='';
   if(d.wager)return;
   if(d.checkCut)main.classList.remove('lineAim');
   if((!d.checkCut&&!d.target)||d.mode==='material'||d.card.flip&&!d.card.chosen)return;
   const party=window.online?.duo&&online.previewParty?online.previewParty():{player:game};
   if(!party)return;
   const {player,allies}=party;
   if(!d.target){
     const canCut=player[d.pile][d.index]===d.id&&player.enemies.some(e=>e.hp&&
       player.previewPlay(d.index,e.i)?.events.some(ev=>ev[2]==='cut'));
     main.classList.toggle('lineAim',canCut);
     return;
   }
   const target=d.mode==="single"?Number(d.target.id.slice(4)):player.target;
   if(player[d.pile][d.index]!==d.id)return;
   const choice=d.card.liveSong?concertUI.mode(game,d.card,d.full):d.card.form!=null?{actor:d.card.form}:d.card.duetArt!=null?{actor:d.card.actor}:d.material>=0?d.index:['reserve','discard'].includes(d.card.returnFrom)?0:d.card.returnFrom==='hand'?(d.index===0?1:0):undefined;
   const sim=d.reuse?eliasUI.preview(player,d.index,target):
     player.steam&&d.card.pick?steamUI.previewHand(player,d.index,target):
     player.previewPlay(d.material>=0?d.material:d.index,target,d.material<0&&d.held,choice);
   d.previewing=true;
   if(player.foe.mutation)mutationUI.preview(player,sim,d,allies);
   seals.preview(sim);
   if(player.yato){
     // Restore the live SVG when the finger leaves the enemy instead of
     // rebuilding the dial and its gradients on every target change.
     if(d.touch)d.originalGauge=main.querySelector('.yaGauge');
     yatoUI.preview(sim);
   }
   if(player.koga)kogaUI.preview(sim,d.card,player);
   if(player.concert)concertUI.preview(sim,d);
   if(player.violette)violetteUI.preview(sim);
   if(player.steam&&sim){
     steamUI.setChainCount(d.ghost,steamUI.hasReuse(sim)?sim.steam.last:0);
     steamUI.preview(sim);
     if(sim.steam.last)d.bonus+='　'+sim.steam.last+'連鎖';
   }
   if(sim&&player.key==='eye'){
     seals.previewCuts(sim);
     d.cutPreview=!!main.querySelector('.eyeStatus em:not(:empty)');
   }
   if(d.checkCut&&sim?.events.some(ev=>ev[2]==='cut'))main.classList.add('lineAim');
   if(sim&&player.key==='eye')for(const [i,line,kind] of sim.events){
     if(kind==='cut')main.querySelector('#unit'+i+' .sight .'+line)?.classList.add('willCut');
   }
   if(d.returning==='reserve'&&sim)d.bonus='　'+(sim.hand.length-player.hand.length+1)+'枚ドロー';
   if(sim?.rime){
     if(d.card.rime)d.ghost.classList.toggle('riConditionMet',rimeKit.conditionMet(player,d.card,player.enemies[target],sim));
     const generation=rimeKit.generationPreview(player,d.card,sim);
     if(generation)d.bonus+='　'+generation.hint;
     if(generation?.text){
       const desc=d.ghost.querySelector('.desc');
       if(desc){
         d.originalDesc=desc.cloneNode(true);
         desc.innerHTML=terms(generation.text,'rime',d.card);
       }
     }
     const light=sim.rime.chain.charge-player.rime.chain.charge;
     if(light>0)d.bonus+='　蓄光 ＋'+light;
     if(d.card.rime==='Sky'&&!player.rime.reversals)
       d.bonus+='　反転0回で攻撃なし。エネルギー'+player.energy+'消費、自己凍結'+sim.rime.frost;
     if(d.card.rime==='Arc')d.bonus+='　自己凍結'+sim.rime.frost+'、筋力＋'+(sim.strength-player.strength);
     if(d.card.rime==='Raise'){
       const max=rimeKit.raiseChoice(player).max;
       if(max)d.bonus+='　頭上に最大'+max+'本移動';
     }
     if(d.card.rime==='Visor')d.bonus+=player.hand.length>1?'　廃棄する枚数だけ攻撃':'　廃棄できる手札なし。攻撃なし';
     if(d.card.rime==='Cleave')d.bonus+='　廃棄1枚につきエネルギー＋1';
   }
   if(sim?.block>player.block)d.bonus+='　防御 ＋'+(sim.block-player.block);
   if(d.card.rime&&phoneBattle.portrait.matches)d.riAim=d.bonus.trim();
   // 応援セットの防御札でもシオンの追撃が敵に当たる。
   if(d.mode==='self'&&!(d.reuse&&player.steam)&&!player.concert?.live||d.mode==='discard')return;
   const rows=player.previewDamage(d.index,target,d.held,allies,sim);
   const desc=d.ghost.querySelector('.desc');
   if(desc&&(rows.length||d.outcome&&sim)){
     d.originalDesc=desc.cloneNode(true);
     // 本奏の多段や追撃を合計に含めたら、元の「×3」「＋追撃」は重ねて表示しない。
     if(d.card.rime&&d.card.type==='攻撃'&&sim){
       const extra=rimeKit.aimed(player,d.card,player.enemies[target],sim);
       desc.innerHTML=damageDescription('',rows)+(extra?'<br>'+terms(extra,'rime',d.card):'');
       if(phoneBattle.portrait.matches){
         const damage=desc.querySelector('.predictedDamage')?.textContent;
         if(damage)d.riAim=damage+(extra?'\n'+extra:'');
       }
     }else if(d.outcome){
       const damageShown=rows.some(r=>r.hits);
       const rest=concertUI.liveText(player,d.card,true,false,{damageShown,full:d.full,result:sim});
       const effect=terms(rest,'concert',d.card);
       desc.innerHTML=damageShown?damageDescription('',rows)+(effect?'<br>'+effect:''):effect;
     }else desc.innerHTML=damageDescription(desc.innerHTML,rows);
     desc.classList.toggle('dense',desc.textContent.length>36);
     if(d.outcome)d.outcome.innerHTML=desc.innerHTML;
   }
   for(const result of rows){
     const unit=document.getElementById('unit'+result.i);
     if(!unit)continue;
     const health=unit.querySelector('.health').getBoundingClientRect();
     if(result.damage){
       const before=player.enemies[result.i];
       const switched=result.heartDamage!=null||before.max!==result.max;
       if(d.pad&&d.mode==='single'&&result.i===target&&!switched){
         d.bonus+='　HP '+before.hp+' → '+result.hp;
       }
       const slice=document.createElement('div');
       slice.className='damageSlice';
       Object.assign(slice.style,{left:(health.left+health.width*(switched?0:result.hp/result.max))+'px',top:health.top+'px',
         width:health.width*(switched?before.hp/before.max:result.damage/result.max)+'px',height:health.height+'px'});
       d.layer.append(slice);
     }
   }
 }
 function validTarget(d,node,player){
   const enemy=player.enemies[Number(node.id.slice(4))];
   return node.isConnected&&enemy?.hp&&(d.id!=='deathPoint'||player.pointDamage(enemy));
 }
 document.addEventListener('party-update',()=>{
   const d=drag;
   if(!d)return;
   // Party renders are deferred while aiming. A teammate can defeat a
   // target or change a hand before the old controls disappear.
   const p=window.online?.previewParty?.()?.player;
   if(!p||p[d.pile]?.[d.index]!==d.id||
      d.pile==='hand'&&p.handKeys[d.index]!==d.sourceKey)return finish(false);
   if(!d.layer)return;
   if(!d.pad)return preview(d);
   if(d.mode==='single'){
     d.targets=d.targets.filter(el=>validTarget(d,el,p));
     if(!d.targets.includes(d.target))return finish(false);
   }
   preview(d);
   showTarget(d,d.target,center(d.target));
 });
 function targetAt(d,ev){
   const x=ev.clientX,y=ev.clientY;
   if(d.mode==='single')return document.elementFromPoint(x,y)?.closest('.battle .foe:not(.regrowing)')||null;
   const r=d.zone.getBoundingClientRect();
   if(x<r.left||x>r.right)return null;
   if(d.mode==='area'||d.mode==='discard')return y>=r.top&&y<=r.bottom?d.zone:null;
   return y<r.top&&y<d.y-10&&y>=main.getBoundingClientRect().top?main.querySelector('#unit-1'):null;
 }
 function move(d,ev){
   showTarget(d,targetAt(d,ev),{x:ev.clientX,y:ev.clientY});
 }
 function showTarget(d,target,{x,y}){
   const single=d.mode==='single',area=d.mode==='area';
   if(d.id==='deathPoint'){
     const damage=target?game.pointDamage(game.enemies[Number(target.id.slice(4))]):null;
     seals.showPower(d.source,damage);
     if(!damage)target=null;
   }
   if(d.target!==target){
     d.target?.classList.remove('castTarget');
     d.target=target;
     target?.classList.add('castTarget');
     preview(d);
   }
   const {origin:o,unit:u}=d;
   const end=single&&target?center(target.querySelector(d.id==='deathPoint'?'.deathOrb':'.sprite')):{x,y};
   // Measure the swipe from the actual contact point, including the card edges.
   const dx=x-(d.touch?d.x:o.x),dy=y-(d.touch?d.y:o.y);
   const piercing=d.id==='deathPoint'&&target;
   // Keep the arrow and the floating card clear of the cut counters below the HP bars.
   const cx=d.pad?o.x:o.x+dx*.43;
   // A snapped target can sit directly above its card. Keep the card at
   // the rack so that the enemy HP and all predicted changes stay readable.
   const cy=d.pad?(phoneBattle.mobile.matches?o.y:main.getBoundingClientRect().bottom-126*u):
     d.cutPreview&&!d.touch?Math.max(o.y+dy*.2,main.getBoundingClientRect().top+535*u):piercing?o.y+dy*.23:o.y+dy*.4;
   const rack=d.outcome&&!d.pad,cardY=rack?Math.max(d.songFloor,cy):cy;
   d.ghost.style.transform=position(cx,cardY,Math.max(-15,Math.min(15,dx/32)),piercing||d.cutPreview||rack ? .72 : .91);
   d.layer.classList.toggle('locked',!!target);
   d.hint.style.left=(innerWidth/2+(cx>innerWidth/2 ? -286 : 250)*u)+'px';
   const label=single&&target?game.enemies[Number(target.id.slice(4))].name:area?'敵全体':d.mode==='discard'?'山札':d.returning==='reserve'?'氷弾を破壊':d.returning?'山札へ戻す':d.mode==='material'?(d.pad?d.card.name:'上へ'):d.material>=0?'素材':'自分';
   const action=d.reuse&&game.steam?(d.card.steam.flash!=null?'フラッシュバック':'蘇生'):
     d.wager?'BET '+d.wager+'で開始':d.card.flip&&!d.card.chosen?'表裏を選択':d.card.actor===2?'使用者を選択':d.id==='knFinal'&&d.card.form==null?'合体技を選択':(d.card.pick||d.card.owner==='kanade'&&d.card.n===19)?'カードを選択':d.mode==='material'?'物体選択':d.card.returnFrom==='reserve'?'氷弾選択':d.card.returnFrom&&!d.returning?'戻すカードを選択':'発動';
   const hint=d.clickAim&&phoneBattle.mobile.matches?'敵を選んで攻撃':
     target?label+d.bonus+'　／　'+(d.clickAim?'敵を選んで':d.pad?'決定で':'離して')+action:
       (single?'敵に合わせる':area?'敵エリアへ':d.mode==='discard'?'左の山札へ':'手札より上へ')+'　／　Esc で取消';
   if(d.card.rime)d.hint.classList.toggle('riAim',!!d.riAim);
   if(d.riAim){
     const scope=label;
     const message=d.riAim+'\n'+scope+'　／　'+(d.clickAim?'敵を選んで':d.pad?'決定で':'離して')+action;
     if(d.hint.textContent!==message)d.hint.textContent=message;
   }else if(d.action){
     const prompt=target?(d.pad?'決定で':'離して')+(d.full?'本奏':'発動'):
       single?'敵に重ねて離す':area?'敵の方へドラッグ':'上にドラッグして離す';
     const message=target?label+(d.pad&&single?d.bonus:'')+'　／　'+prompt:prompt+' ・ 手札で離すと取消';
     if(d.action.textContent!==message)d.action.textContent=message;
   }else if(d.hint.textContent!==hint)d.hint.textContent=hint;
   if(single)castFX.arrow(d,cx,cardY,end);
   else if(d.note)d.note.style.transform=position(x,y-(d.touch?34:20));
 }
 function finish(commit,target=drag?.target){
   const d=drag;
   if(!d)return;
   drag=null;
   if(d.frame!=null)cancelAnimationFrame(d.frame);
   if(d.pointer!=null&&d.source.hasPointerCapture(d.pointer))d.source.releasePointerCapture(d.pointer);
   if(!d.layer){
     if(!commit)ignoreClick=true;
     return;
   }
   ignoreClick=!d.pad;
   document.body.classList.remove('aiming');
   main.classList.remove('pointAim');
   if(d.id==='deathPoint')seals.showPower(d.source);
   d.zone.classList.remove('dropZone');
   d.target?.classList.remove('castTarget');
   clearPreview(d);
   d.path.remove();d.hint.remove();d.note?.remove();
   if(d.wager){
     d.layer.remove();
     d.source.classList.remove('castSource');
     if(commit&&target?.isConnected&&d.source.isConnected&&game?.hand[d.index]===d.id)
       sumireUI.open(d.index,d.source,d.mode==='area'?undefined:Number(target.id.slice(4)));
     return;
   }
   const valid=commit&&target?.isConnected&&d.source.isConnected&&!dialog.open&&game?.phase==='battle'&&selected===d.material&&
     (d.id!=='deathPoint'||game.pointDamage(game.enemies[Number(target.id.slice(4))]))&&
     game[d.pile][d.index]===d.id&&(d.reuse?eliasUI.usable(game,d.index):game.canPlay(d.material>=0?d.material:d.index,d.material<0&&d.held,d.full?'full':undefined));
   if(!valid)main.classList.remove('lineAim');
   const destination=d.returning==='reserve'?target?.querySelector('.sprite'):d.returning?main.querySelector('[data-do=draw]'):d.mode==='area'?target:target?.querySelector('.sprite');
   const dest=valid?center(destination):d.origin;
   if(valid){
     if(!d.reuse&&d.mode==='single')game.aim(Number(target.id.slice(4)));
     busy=true;
   }
   const reiji=valid&&motion&&game.key==='chain'&&d.mode!=='material'&&!d.returning&&!d.card.pick&&
     !d.card.returnFrom&&typeof reijiStyle!=='undefined'&&reijiStyle.supports(d.card);
   // These close-range strokes already have an impact at the blade's contact frame.
   const quickCut=d.card.rime==='Slash'||d.card.rime==='Finish';
   let flying=false;
   function done(){
     main.classList.remove('lineAim');
     if(reiji&&!d.touch&&!d.pad&&!matchMedia('(prefers-reduced-motion: reduce)').matches)castFX.releaseCard(d);
     else if(!flying)d.layer.remove();
     d.source.classList.remove('castSource');
     if(!valid)return;
     busy=false;
     if(!d.source.isConnected||selected!==d.material){flushEnd();return}
     if(motion&&!reiji&&!quickCut&&!d.held&&d.mode!=='material'&&!d.card.returnFrom&&!d.card.pick&&d.card.owner!=="kanade"&&(!d.card.flip||d.card.chosen)&&!d.returning){
       castFX.impact(dest);
     }
     if(d.reuse)eliasUI.use(d.index,d.mode==='single'?Number(target.id.slice(4)):undefined);
     else useCard(d.index,d.material<0&&d.held,d.modeTarget,d.full);
     flushEnd();
   }
   if(!motion||d.touch||reiji||d.pad&&!valid||valid&&(quickCut||d.card.owner==="kanade"||d.card.pick||d.held&&!d.returning||d.card.returnFrom&&!d.returning))return done();
   // The spent card flies as in solo. Submit the aim immediately, while
   // the detached visual finishes independently of the server response.
   if(valid&&game.coop){
     flying=true;
     castFX.fly(d,dest,true,()=>d.layer.remove());
     return done();
   }
   castFX.fly(d,dest,valid,done);
 }
 function selection(source){
   if(!source||drag||game?.wheelPending||handSelection||busy||pendingEnd||main.querySelector('.dealing')||dialog.open||game?.phase!=='battle')return;
   const [cmd,arg]=source.dataset.do.split(':');
   if(cmd==='elPick')return;
   const reuse=cmd==='elUse',held=cmd==='held',index=Number(arg);
   const pile=reuse||cmd==='return'?'discard':held?'reserve':'hand';
   const card=pile==='hand'?game.handCard(index):held?game.heldCard(index):cards[game[pile][index]],returning=selected>=0&&cards[game.hand[selected]].returnFrom;
   if(selected>=0&&(returning?pile!==returning||pile==='hand'&&index===selected:held||!card.atk))return;
   const wager=source.dataset.bjBet;
   let mode=wager?(sumireKit.areaPayout(game)?'area':'single'):reuse?eliasUI.targetMode(game,card,index):pile==='discard'?'discard':selected>=0?'self':
     card.flip&&!card.chosen?'self':card.playingPrelude||card.flip||card.breakColor||card.duetArt!=null||card.form!=null?card.targetMode:game.targetMode(card.id);
   if(game.steam&&cmd==='play'&&selected<0)mode=steamUI.aimMode(game,cmd,index,mode);
   return {source,reuse,held,index,pile,card,returning,wager,id:game.elias?game[pile][index]:card.id,sourceKey:game.handKeys[index],material:selected,mode};
 }
 function select(source,clickAim=false){
   if(!source||source.disabled||window.online?.finished||combat.playing||document.body.classList.contains('aiming'))return;
   const d=selection(source);
   if(!d)return;
   if(d.material<0&&d.pile==='hand'&&game.bj&&d.card.owner==='sumire')return sumireUI.open(d.index,source);
   if(d.material<0&&d.card.sword&&queenForgeUI.bladeChoices(game,d.index))return queenForgeUI.select(d.index);
   if(d.material<0&&!d.reuse&&(d.card.flip&&!d.card.chosen||d.card.actor===2||
       d.id===duetKit.finale&&d.card.form==null||d.card.owner==='koga'&&kogaKit.choice(d.card))){
     return useCard(d.index,d.held);
   }
   const units=[...main.querySelectorAll('.battle .foe:not(.regrowing)')];
   const targets=d.mode==='single'?units.filter(el=>validTarget(d,el,game)):
     [main.querySelector(d.mode==='area'?'.enemies':d.mode==='discard'?'[data-do=draw]':'#unit-1')];
   if(!targets[0])return;
   drag=Object.assign(d,{pad:true,clickAim,targets});
   begin(d);
   // The viewport center can be over the last enemy on a portrait phone.
   if(clickAim&&phoneBattle.mobile.matches)d.hint.style.top=center(main.querySelector('.battle .controls')).y+'px';
   const target=targets.find(el=>el.id==='unit'+game.target)||targets[0];
   showTarget(d,target,center(target));
 }
 function choose(action){
   const d=drag;
   if(!d?.pad)return;
   if(!d.source.isConnected||!d.target?.isConnected||action==='back')return finish(false);
   if(action==='ok')return finish(true);
   if(action==='inspect'&&canSwitch()){
     clearPreview(d);
     d.full=!d.full;
     concertUI.castFace(d,game);
     preview(d);
     return showTarget(d,d.target,center(d.target));
   }
   const sign=['left','up','prev','leftBumper'].includes(action)?-1:['right','down','next','rightBumper'].includes(action)?1:0;
   if(!sign||d.targets.length<2)return;
   const i=d.targets.indexOf(d.target);
   const target=d.targets[(i+sign+d.targets.length)%d.targets.length];
   showTarget(d,target,center(target));
 }
 function canSwitch(){
   return !!(drag?.pad&&drag.card.liveSong&&drag.material<0&&game.canPlay(drag.index,false,'full'));
 }
 document.addEventListener('pointerdown',ev=>{
   if(!ev.isPrimary||ev.button!==0)return;
   const touch=ev.pointerType==='touch';
   // A click on a single-target blade can start aiming. The next press takes
   // over the same cast so release, cancellation and hit tests stay shared.
   if(drag?.clickAim){
     if(!drag.source.isConnected||dialog.open)return finish(false);
     Object.assign(drag,{clickAim:false,pad:false,touch,width:innerWidth,pointer:ev.pointerId,x:ev.clientX,y:ev.clientY});
     drag.source.setPointerCapture(ev.pointerId);
     move(drag,ev);
     return;
   }
   if(touch&&drag?.touch)finish(false);
   if(drag)return;
   ignoreClick=false;
   const source=ev.target.closest('.hand .card:not(:disabled),.rewind .card');
   const d=selection(source);
   if(!d)return;
   drag={...d,touch,width:innerWidth,pointer:ev.pointerId,x:ev.clientX,y:ev.clientY};
   source.setPointerCapture(ev.pointerId);
 });
 function startTouch(ev){
   // A tablet can use the desktop layout. Claim its card touches too, so
   // Safari doesn't follow a preview with a click on the original card.
   if(ev.touches.length!==1)return;
   const point=ev.touches[0];
   // A freshly rendered hand can receive the touch without a pointerdown.
   // In that case start the same gesture from the native contact.
   if(!drag){
     const d=selection(ev.target.closest('.hand .card:not(:disabled)'));
     if(!d)return;
     ignoreClick=false;
     drag={...d,touch:true,width:innerWidth,x:point.clientX,y:point.clientY};
   }
   if(!drag.touch||!drag.source.contains(ev.target))return;
   drag.finger=point.identifier;
   if(ev.cancelable)ev.preventDefault();
 }
 function track(ev){
   if(!drag.layer){
     if(Math.hypot(ev.clientX-drag.x,ev.clientY-drag.y)<distance)return;
     begin(drag);
   }
   // Pointer devices can report several positions per display frame.
   // Release still resolves synchronously at the actual drop position.
   const d=drag;
   d.latest=ev;
   if(d.frame==null)d.frame=requestAnimationFrame(()=>{
     d.frame=null;
     if(drag===d)move(d,d.latest);
   });
 }
 function release(ev){
   if(!drag.layer&&Math.hypot(ev.clientX-drag.x,ev.clientY-drag.y)>=distance)begin(drag);
   // Touch can end without a compatibility click after another card was dragged.
   // Resolve a stationary tap here and absorb any late click before it reaches the modal.
   if(!drag.layer&&drag.touch&&game?.bj&&drag.card.owner==='sumire'&&drag.pile==='hand'){
     const {source,index,id}=drag;
     finish(false);
     if(source.isConnected&&selected<0&&!busy&&!pendingEnd&&!dialog.open&&game.phase==='battle'&&game.hand[index]===id)
       sumireUI.open(index,source);
     return;
   }
   if(!drag.layer&&drag.touch&&drag.card.qf&&drag.pile==='hand'){
     const {source,index,id}=drag;
     finish(false);
     if(source.isConnected&&selected<0&&!busy&&!pendingEnd&&!dialog.open&&game.phase==='battle'&&
       game.hand[index]===id)queenForgeUI.select(index);
     return;
   }
   if(!drag.layer&&drag.touch&&game?.koga&&drag.card.owner==='koga'&&drag.pile==='hand'){
     const {source,index,id}=drag;
     finish(false);
     if(source.isConnected&&selected<0&&!busy&&!pendingEnd&&!dialog.open&&game.phase==='battle'&&
       game.hand[index]===id&&game.canPlay(index))kogaUI.select(index);
     return;
   }
   if(!drag.layer&&drag.touch&&game?.yato&&drag.card.flip&&drag.pile==='hand'){
     const {source,index,id}=drag;
     finish(false);
     if(source.isConnected&&selected<0&&!busy&&!pendingEnd&&!dialog.open&&game.phase==='battle'&&
       game.hand[index]===id&&game.canPlay(index))yatoUI.choose(index);
     return;
   }
   // A mode may turn out to be self-only. Keep the drop as a suggestion until then.
   if(drag.layer&&(drag.card.flip&&!drag.card.chosen||drag.card.actor===2)){
     const foe=document.elementFromPoint(ev.clientX,ev.clientY)?.closest('.battle .foe:not(.regrowing)');
     if(foe&&validTarget(drag,foe,game))drag.modeTarget=Number(foe.id.slice(4));
   }
   // Resolve the real release point even when Android coalesces every move
   // into one frame. A final damage preview must not gate a touch release.
   if(drag.layer&&drag.touch)return finish(true,targetAt(drag,ev));
   if(drag.layer)move(drag,ev);
   finish(true);
 }
 document.addEventListener('pointermove',ev=>{
   if(drag?.clickAim&&ev.pointerType==='mouse')move(drag,ev);
   else if(drag&&drag.pointer===ev.pointerId)track(ev);
 });
 document.addEventListener('pointerup',ev=>{
   if(drag&&drag.pointer===ev.pointerId)release(ev);
 });
 document.addEventListener('pointercancel',ev=>{
   if(drag?.pointer!==ev.pointerId)return;
   // Android can cancel just the pointer stream while the same finger
   // keeps moving. Let its touchend resolve the drop or touchcancel abort it.
   if(drag.finger!=null&&phoneBattle.mobile.matches&&drag.source.isConnected){
     drag.pointer=null;
     return;
   }
   finish(false);
 });
 document.addEventListener('lostpointercapture',ev=>{
   // A finger can still send moves and a release to the document without capture.
   if(drag?.pointer===ev.pointerId&&(!drag.touch||!drag.source.isConnected))finish(false);
 });
 // Touch events stay on the original element if the pointer stream is lost.
 // Use only the finger that started this drag. A normal pointerup clears
 // drag first, so its matching touchend cannot play the card twice.
 document.addEventListener('touchstart',ev=>{
   if(drag?.touch&&ev.touches.length===1&&drag.source.contains(ev.target))drag.finger=ev.touches[0].identifier;
 },{capture:true,passive:true});
 for(const type of ['touchmove','touchend','touchcancel'])document.addEventListener(type,ev=>{
   if(drag?.finger==null)return;
   const point=Array.from(ev.changedTouches).find(t=>t.identifier===drag.finger);
   if(!point)return;
   if(type==='touchcancel')return finish(false);
   if(type==='touchend')return release(point);
   if(drag.latest?.clientX!==point.clientX||drag.latest?.clientY!==point.clientY)track(point);
 },{capture:true,passive:true});
 window.addEventListener('resize',()=>{
   const d=drag;
   if(!d)return;
   // Mobile browser controls can change the viewport height mid-swipe.
   if(!d.touch||d.width!==innerWidth||!d.source.isConnected)return finish(false);
   if(d.layer){
     d.origin=center(d.source);
     if(d.outcome)concertUI.placeHint(d);
     move(d,d.latest);
   }
 });
 window.addEventListener('contextmenu',ev=>{
   if(drag?.touch&&(ev.pointerType==='touch'||drag.source.contains(ev.target))){
     ev.preventDefault();
     ev.stopPropagation();
   }
 },true);
 for(const type of ['blur','contextmenu'])window.addEventListener(type,()=>finish(false));
 document.addEventListener('visibilitychange',()=>{if(document.hidden&&(drag?.touch||drag?.card.liveSong))finish(false)});
 document.addEventListener('keydown',ev=>{
   if(ev.key==='Escape')return finish(false);
   if(!drag?.clickAim||ev.repeat)return;
   const action={ArrowLeft:'left',ArrowRight:'right',Enter:'ok',' ':'ok'}[ev.key];
   if(action){ev.preventDefault();choose(action)}
 });
 document.addEventListener('click',ev=>{
   if(drag||ignoreClick&&ev.detail>0){
     ev.preventDefault();ev.stopImmediatePropagation();
   }
 },true);
 // Long-press inspection must cancel a stationary touch before release can play it.
 function cancelTap(source){
   if(!drag)return true;
   if(!drag.touch||drag.layer||drag.source!==source)return false;
   finish(false);
   return true;
 }
 return {select,choose,canSwitch,startTouch,cancelTap,get active(){return !!drag},get aiming(){return !!drag?.pad},get multi(){return drag?.targets?.length>1}};
})();

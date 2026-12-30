'use strict';
function selectionPortrait(key,small=false){
 if(key==='steam')return 'background:'+battleArt.background('steam/select.webp')+(small?' 77% 9% / cover no-repeat':' 82% center / cover no-repeat');
 if(key==='sumire')return 'background:'+battleArt.background('sumire/select.webp')+' 64% center / cover no-repeat';
 const focus={queen:56,concert:45,alcor:50,chain:70,blood:75,koga:50,ice:65,eye:90,yato:74,jeff:36,violette:28,elias:68}[key];
 const position=key==='kanade'?'center 35%':focus+'% center';
 const file=battleArt.portrait(key);
 const layer=path=>battleArt.background(path)+' '+position+' / cover no-repeat';
 // The icon is already available while the selected portrait is decoding.
 const preview=layer('thumb/'+file);
 return 'background:'+(small?preview:layer(file)+','+preview);
}
function heroBetaLabel(key){
 return ['sumire','steam','yato','koga','concert','queen'].includes(key)?'（ベータ版）':'';
}
// 操作難易度はスタイルごとの目安。アセンションの制約には連動しない。
const heroDifficulty={
 chain:1,blood:1,ice:2,eye:2,alcor:3,kanade:3,jeff:3,violette:4,elias:4,
 koga:5,queen:5,yato:5,concert:4,sumire:3,steam:4
};
function difficultyStars(key){
 const n=heroDifficulty[key];
 return '★'.repeat(n)+'<em>'+'☆'.repeat(5-n)+'</em>';
}
function difficultyLabel(key){
 return '操作難易度 5段階中'+heroDifficulty[key];
}
function difficultyMeter(key){
 return `<span class="heroDifficulty" role="img" aria-label="${difficultyLabel(key)}">操作難易度<i class="heroStars" aria-hidden="true">${difficultyStars(key)}</i></span>`;
}
function rosterStartingDeck(card,returnTo){
 const root=main.querySelector('.roster'),key=root?.dataset.style;
 if(!key||!heroes[key]?.initial)return;
 const action='startingDeck';
 const h=heroes[key],ids=h.initial.slice();
 if(Number(root.querySelector('#level')?.value)>=5)ids.push('ascentCurse');
 const face=(id,cmd='')=>tile(id,cmd,'',catalogCard(id,key));
 if(card&&ids.includes(card)){
   const c=cards[card];
   const preview=c.upgrade?
     '<div class="compare"><div>初期状態'+face(card)+'</div>'+icon('arrow')+'<div>強化後'+face(c.upgrade)+'</div></div>':
     '<div class="purchase">'+face(card)+'<p>このカードは強化できません。</p></div>';
   modal('初期デッキ　／　'+c.name,preview+'<nav class="upgrade-actions">'+btn(action,'‹ 初期デッキに戻る','','data-return-card="'+card+'"')+'</nav>');
   return dialog.querySelector('[data-return-card]').focus({preventScroll:true});
 }
 const counts=new Map();
 for(const id of ids)counts.set(id,(counts.get(id)||0)+1);
 const list=[...counts].map(([id,n])=>'<div>'+face(id,action+':'+id)+'<b>'+n+'枚</b></div>').join('');
 modal('初期デッキ　／　'+h.skill+'　'+ids.length+'枚',
   '<p>カードを選ぶと、強化前後の性能を比較できます。</p><div class="list catalog starterList">'+list+'</div>');
 dialog.querySelector('[data-do="'+action+':'+(returnTo||ids[0])+'"]')?.focus({preventScroll:!returnTo});
}
function rosterActions(key,confirm){
 return '<div class="rosterActions">'+confirm+
   btn('startingDeck',icon('deck')+'初期デッキ','','aria-haspopup="dialog"')+
   (key==='yato'?btn('ytLobby','ビルドを試す','ytEntry'):'')+'</div>';
}
function selectHero(key){
 const h=heroes[key],root=main.querySelector('.roster');
 const family={steam:'elias',sumire:'violette',queen:'ice',concert:'kanade',yato:'eye',koga:'blood'}[key]||key;
 const starter=key==='koga'?'blood':key==='queen'?'queenForge':key;
 const switchFocus=root.querySelector('.yaSwitch')?.contains(document.activeElement);
 battleArt.select(key);
 root.dataset.style=key;
 root.style.setProperty('--accent',h.color);
 root.querySelector('.heroDetails').innerHTML=`
   <div class="heroImage" style="${selectionPortrait(key)}"></div>
   <article>${['eye','blood','kanade','ice','violette','elias'].includes(family)?yatoUI.switcher(key):''}<small>${h.kana}</small><h1>${h.selectionName??h.name}<small>${heroBetaLabel(key)}</small></h1>
   <div class="heroStats"><span><b>HP ${Number(root.querySelector("#level")?.value)>=2?Math.floor(h.max*4/5)+" / ":""}${h.max}</b>　${h.skill}</span>${difficultyMeter(key)}</div>
   <h3>初期レリック　<span data-relic="starter_${starter}" data-hint="">${relics["starter_"+starter].name}</span></h3><p>${terms(h.hint,key,key==='queen'?{qf:true}:undefined)}</p>
   ${rosterActions(key,btn('hero:'+key,'決定　'+icon('arrow'),'primary'))}</article>`;
 if(switchFocus)root.querySelector('.yaSwitch [aria-pressed=true]')?.focus({preventScroll:true});
 for(const tile of root.querySelectorAll('.heroIcons button')){
   const slot=tile.dataset.do.split(':')[1];
   const style=family===slot?key:slot;
   if(tile.dataset.style!==style){
     const hero=heroes[style],beta=heroBetaLabel(style);
     tile.dataset.style=style;
     tile.querySelector('span').style.cssText=selectionPortrait(style,true);
     tile.querySelector('small').textContent=beta;
     tile.style.setProperty('--tone',hero.color);
     tile.querySelector('.heroStars').innerHTML=difficultyStars(style);
     const name=style===slot?(hero.selectionName??hero.name):hero.name;
     tile.setAttribute('aria-label',name+beta+'、'+difficultyLabel(style));
   }
   tile.setAttribute('aria-pressed',slot===family);
 }
}
const duetUI=(()=>{
 function sprite({last}){
   const focus=last==null?'':` data-performer="${last}" role="img" aria-label="直前の演者：${duetKit.roles[last]}"`;
   return `<div class="sprite duetPair"${focus}>${last==null?'':'<i class="performerGlow"></i>'}</div>`;
 }
 const shapes={
   relay:'<path d="M3 6h4c5 0 5 12 10 12h4m-4-4 4 4-4 4" stroke="#67fff6"/><path d="M3 18h4c5 0 5-12 10-12h4m-4-4 4 4-4 4" stroke="#ff91ef"/><circle cx="4" cy="6" r="2" fill="#67fff6"/><circle cx="4" cy="18" r="2" fill="#ff91ef"/>',
   solo:'<circle cx="12" cy="12" r="10"/><path d="M13 15V6l4 3"/><ellipse cx="10.6" cy="15" rx="2.6" ry="2" fill="currentColor"/>',
   follow:'<path d="M7 17V6l13-3v11M7 9l13-3"/><ellipse cx="4.5" cy="17" rx="3" ry="2.4" fill="currentColor"/><ellipse cx="17" cy="14" rx="3" ry="2.4" fill="currentColor"/>'
 };
 function symbol(kind){
   return '<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">'+shapes[kind]+'</svg>';
 }
 function gauge(g){
   const d=g.duet;
   const face=a=>{
     const value=d.follow[a],power=g.displayedAttack(value*duetKit.followPower(g));
     const hint='追奏 '+duetKit.roles[a]+' '+value+' → '+duetKit.roles[1-a]+'＋'+power+(d.last===a?'（直前の演者：'+duetKit.roles[a]+'）':'');
     return `<span class="voice v${a}${d.last===a?' lead':''}" title="${hint}" aria-label="${hint}">
       <i class="duetFace"></i><span class="stock" data-term="追奏">${symbol('follow')}${value}</span></span>`;
   };
   const pending=d.pending?cards[d.pending.id].name+' → '+duetKit.roles[1-d.last]:'掛け合いなし';
   const response='呼応'+(d.used.response?'使用済み':'使用可能')+'（毎ターン最初の交代で8ブロックを得て1枚引く）';
   return `<span class="duetHud" data-last="${d.last??''}">
     ${face(0)}<span class="duetStaff" data-term="掛け合い" title="${pending}" aria-label="${pending}">
     <i class="phrase" data-dir="${d.pending?d.last:''}"></i><i class="forecastNote"></i>
     <span class="response${d.used.response?' spent':''}" data-term="呼応" title="${response}" aria-label="${response}">呼応</span></span>${face(1)}
   </span>`;
 }
 const bands=[1,3,6,11,20,38,73,140,260];
 function meter(g){
   const value=g.duet.res,max=g.resonanceLimit;
   const full=value===max;
   const slot=full?g.reserve.indexOf(duetKit.finale):-1;
   const ready=slot>=0&&g.canPlay(slot,true);
   const hint=ready?'合体技を使用可能':full?'合体技に必要なエネルギーを確認してください':'';
   const badge=ready?'合体技':slot>=0?'⚡'+g.cost(slot,true):'MAX';
   return `<span class="musicMeter${full?' full':''}${ready?' ready':''}" aria-label="共鳴 ${value}/${max} ${hint}" title="${hint}" data-term="共鳴">
     ${full?'<strong>'+badge+'</strong>':''}
     <span class="spectrum" style="--level:${100*value/max}%">${'<i></i>'.repeat(bands.length-1)}</span>
     <b>${value}/${max}</b></span>`;
 }
 // Keep a shared beat, with a slightly different rhythm in each silent band.
 function silentLevel(t,j){
   const beat=Math.pow((1+Math.cos(t*.012))/2,3);
   return .53+.19*beat+.15*Math.sin(t*.009-j*.75)+.1*Math.sin(t*(.017+j*.001)+j*2);
 }
 function listen(el){
   let last=-100,active=false;
   function tick(t){
     if(!el.isConnected)return;
     if(t-last>=40){
       last=t;
       const bins=motion&&gameAudio.spectrum();
       if(motion||active)for(let j=0;j<el.children.length;j++){
         let level=1;
         if(bins){
           let peak=0;
           for(let k=bands[j];k<bands[j+1];k++)peak=Math.max(peak,bins[k]);
           level=.08+.92*peak/255;
         }else if(motion)level=silentLevel(t,j);
         el.children[j].style.transform='scaleY('+level+')';
       }
       active=motion;
     }
     requestAnimationFrame(tick);
   }
   requestAnimationFrame(tick);
 }
 function simulate(i,held,actor,target=game.target){
   const m=game.duetOptions(i,held).find(o=>o?.actor===actor);
   return game.previewPlay(i,target,held,m);
 }
 function summary(sim,i,held){
   if(!sim)return '';
   const parts=[];
   for(const x of sim.enemies){
     const old=game.enemies[x.i];
     if(!old)continue;
     const damage=old.infinityForm!==x.infinityForm||!!old.heartOpen!==!!x.heartOpen?
       sim.events.reduce((sum,ev)=>sum+(ev[0]===x.i&&ev[2]==='hit'?ev[3]:0),0):old.hp-x.hp;
     const shield=old.block-x.block;
     const name=sim.enemies.length>1?String.fromCharCode(65+x.i)+' ':'';
     if(damage)parts.push(name+sim.previewPower(x,damage)+'ダメージ');
     if(shield)parts.push(name+'敵防御−'+shield);
     const count=sim.duet.marks[x.i]||0;
     if(count!==(game.duet.marks[x.i]||0))parts.push(name+'音紋→'+count+(count?'（起爆 '+sim.effectPower(x,sim.attackPower(duetKit.burstDamage(sim,count)))+'）':''));
     if(x.weak>old.weak)parts.push(name+'弱体'+x.weak);
     if(x.down>old.down)parts.push(name+'脱力'+x.down);
   }
   if(sim.block>game.block)parts.push((sim.block-game.block)+'ブロック');
   if(sim.nextShield>game.nextShield)parts.push('次＋'+(sim.nextShield-game.nextShield));
   const gain=sim.hand.length-game.hand.length+Number(!held);
   if(gain>0)parts.push('手札＋'+gain);
   if(sim.energy>game.energy-game.cost(i,held))parts.push('エネルギー＋'+(sim.energy-game.energy+game.cost(i,held)));
   if(sim.duet.res!==game.duet.res)parts.push('共鳴→'+sim.duet.res);
   sim.duet.follow.forEach((v,j)=>{
     if(v!==game.duet.follow[j])parts.push(duetKit.roles[j]+'の追奏→'+v);
   });
   return parts.join('・');
 }
 function glow(c,i,disabled,held=false){
   if(disabled)return;
   const selectable=held?c.form==null:c.actor===2;
   const selected=held?c.form:c.duetArt!=null?c.actor:undefined;
   const options=selectable?[0,1]:[selected];
   const lines=[],badges=new Map(),owners=new Set();
   let cls='',next='',solo='';
   for(const actor of options){
     const s=held?{}:duetKit.mode(game,c,actor);
     const sim=simulate(i,held,actor);
     if(!sim)continue;
     const prefix=options.length>1?(held?(actor?'攻撃型':'防御型'):duetKit.roles[actor])+' ':'';
     if(s.relay||s.solo){
       if(s.relay)cls='relayGlow';
       else if(!cls)cls='soloGlow';
       if(s.solo)solo=actor??c.actor;
       badges.set(s.solo?'solo':'relay',prefix+(s.solo?'独奏':'掛け合い発動'));
       const result=summary(sim,i,held);
       if(result)lines.push(prefix+result);
     }
     for(const [,owner,kind] of sim.events)if(kind==='duetFollow'){
       owners.add(owner);
       badges.set('follow',prefix+'追奏');
     }
     if(sim.duet.pending&&c.relay&&(!selectable||s.relay))next=sim.duet.last;
   }
   if(!badges.size&&!c.relay)return;
   const marks=Array.from(badges,([kind,label])=>
     `<i class="mark-${kind}" data-term="${kind==='relay'?'掛け合い':kind==='solo'?'独奏':'追奏'}" aria-label="${label}" title="${label}">${symbol(kind)}</i>`).join('');
   const setup=!marks&&c.relay;
   const rim=cls?'<span class="duetRim" aria-hidden="true"></span>':'';
   return {cls:setup?'relaySetup':cls,text:lines.join(' ／ '),
     badge:rim+`<span class="duetMarks" data-next="${next}" data-solo="${solo}" data-notes="${[...owners].join('')}" ${setup?'aria-label="掛け合い準備"':''}>${marks}</span>`};
 }
 function bind(hand){
   const hud=main.querySelector('.duetHud');
   listen(main.querySelector('.spectrum'));
   function show(card){
     if(!game?.duet)return;
     const marks=card?.querySelector('.duetMarks');
     // Before a shared card has a performer, its symbols describe alternatives.
     const alternatives=marks?.querySelector('.mark-relay')&&marks.querySelector('.mark-solo');
     hud.dataset.solo=alternatives?'':marks?.dataset.solo??'';
     hud.dataset.notes=marks?.dataset.notes??'';
     const relay=!!marks?.querySelector('.mark-relay');
     hud.classList.toggle('relaying',relay);
     const phrase=hud.querySelector('.phrase');
     if(!game.duet.pending)phrase.dataset.dir=relay?game.duet.last:'';
     hud.querySelector('.forecastNote').dataset.dir=marks?.dataset.next??'';
   }
   for(const card of hand.querySelectorAll('.card:not(:disabled)')){
     for(const type of ['pointerenter','focus','pointerdown'])card.addEventListener(type,()=>show(card));
     for(const type of ['pointerleave','blur','pointercancel','lostpointercapture'])card.addEventListener(type,()=>show(null));
   }
 }
 function effect(root,[target,owner,kind,count]){
   const hud=root.querySelector('.duetHud');
   if(!hud)return;
   const face=a=>hud.querySelector('.v'+a+' .duetFace');
   if(kind==='sfx'){
     const ring=document.createElement('i');
     ring.className='soloRing';
     face(owner==='soloS'?1:0).append(ring);
     const anim=ring.animate([{scale:.8,opacity:1},{scale:2.4,opacity:0}],550/effectSpeed());
     anim.onfinish=anim.oncancel=()=>ring.remove();
     return;
   }
   const relay=kind==='duetRelay',a=relay?1-owner:owner;
   const start=relay?face(a):hud.querySelector('.v'+a+' .stock');
   const end=relay?face(owner):document.querySelector('#unit'+target+' .sprite');
   if(!end)return;
   const from=start.getBoundingClientRect(),to=end.getBoundingClientRect();
   const x=from.left+from.width/2,y=from.top+from.height/2;
   const dx=to.left+to.width/2-x,dy=to.top+to.height/2-y;
   // Limit particles per target without changing damage or the remaining stock.
   const total=relay?2:Math.min(count,12);
   for(let j=0;j<total;j++){
     const note=document.createElement('span');
     note.className='flyingNote v'+a;
     note.innerHTML=symbol('follow');
     note.style.left=x+'px';note.style.top=y+'px';
     document.body.append(note);
     const arc=from.height*(relay?0.6:2+j%5)+(j-total/2)*5;
     const frames=Array.from({length:13},(_,k)=>{
       const t=k/12;
       return {transform:`translate(-50%,-50%) translate(${dx*t}px,${dy*t-4*t*(1-t)*arc}px) rotate(${(j%2?1:-1)*30*t}deg) scale(${t===1?1.6:1})`,opacity:t===1?0:1};
     });
     const anim=note.animate(frames,{duration:(relay?390:480)/effectSpeed(),delay:j*9/effectSpeed(),fill:'both'});
     anim.onfinish=anim.oncancel=()=>note.remove();
   }
 }
 function choose(i,c,held,performer){
   const turn=game.turn,floor=game.floor,key=game.handKeys[i];
   function commit(actor,slot,target=game.target){
     dialog.close();
     if(game.phase!=='battle'||game.turn!==turn||game.floor!==floor||
        (held?game.reserve:game.hand)[i]!==c.id||!held&&game.handKeys[i]!==key||
        !game.enemies[target]?.hp||!game.canPlay(i,held))return;
     if(target!==game.target)game.aim(target);
     commitCard(i,c.id,held,actor==null&&slot==null?undefined:{actor,slot});
   }
   function face(a){
     const variant=held?game.finaleCard(a):duetKit.perform(c,a);
     variant.cost=game.cost(i,held);
     return tile(c.id,'','performCard',variant);
   }
   function compare(){
     const columns=[0,1].map(a=>{
       const s=held?{}:duetKit.mode(game,c,a);
       const tag=s.relay?'掛け合い':s.solo?'独奏':s.change?'交代':'';
       const result=held&&!game.canPlay(i,true)?'発動にはエネルギー2が必要です':summary(simulate(i,held,a),i,held);
       const label=held?(a?'攻撃型':'防御型'):duetKit.roles[a];
       return `<div class="partChoice">${face(a)}
         <div class="partResult">${tag?'<b>'+tag+'</b> ':''}${result}</div>
         <button class="partName" data-option="${a}">${label}を選択　›</button></div>`;
     });
     const hint='<span class="pointerOnly">'+(held?'保留枠から攻撃型は敵エリアへ、防御型は上へドラッグ':'選んだカードは手札からドラッグして使用')+'</span>'+
       '<span class="padOnly">'+(held?'保留枠':'手札')+'から同じカードを選んで使用します。</span>';
     modal(c.name+'　／　'+(held?'合体技を選択':'使用者を選択'),'<div class="partCompare">'+columns.join('')+'</div><nav><span>'+hint+'</span>'+btn('close','取消')+'</nav>');
     dialog.querySelectorAll('.partChoice').forEach((col,a)=>{
       col.querySelector('.performCard').onclick=col.querySelector('.partName').onclick=()=>{
         dialog.close();
         if(game.phase!=='battle'||game.turn!==turn||game.floor!==floor)return;
         if(held){
           if(game.reserve[i]!==c.id)return;
           gameAudio.play(a?'chooseStrike':'chooseGuard');
           if(window.online?.duo)online.send('selectFinale',i,{id:c.id,actor:a});
           else if(game.selectFinale(i,a))battle();
           return;
         }
         if(game.hand[i]!==c.id||game.handKeys[i]!==key)return;
         gameAudio.play(a?'chooseS':'chooseK');
         if(window.online?.duo)online.send('selectPerformer',i,{id:c.id,key,actor:a});
         else if(game.selectPerformer(i,a))battle();
       };
     });
   }
   function menu(title,items,callback){
     const buttons='<div class="performers">'+items.map(([value,text])=>'<button data-option="'+value+'">'+text+'</button>').join('')+'</div>';
     modal(c.name+'　／　'+title,buttons+btn('close','取消'));
     for(const b of dialog.querySelectorAll('[data-option]'))b.onclick=()=>callback(+b.dataset.option);
   }
   function next(actor){
     const q=held?null:duetKit.choices(game,i,actor);
     if(!q?.slots.length)return commit(actor);
     if(c.n===19){selected=i;return battle(true)}
     if(c.n!==21&&c.n!==26)return chooseInHand(c.name,{
       kind:'retain',min:q.optional?0:1,slots:q.slots,faces:q.ids,variants:q.faces,sourceIndex:i
     },([slot])=>commit(actor,slot));
     const items=q.slots.map(j=>{
       const card=q.faces[j],role=card.duetArt!=null?duetKit.roles[card.actor]+'・':'';
       return [j,'<b>'+role+card.name+'</b>'+card.desc];
     });
     menu('手札に戻す',items,j=>commit(actor,j));
   }
   if(c.actor===2)return performer==null?compare():next(performer);
   if(held)return compare();
   next();
 }
 const cutDuration=3200;
 function cut(a){
   const el=document.createElement('div');
   el.className='duetCut '+(a?'rhapsody':'requiem');
   el.innerHTML=a?'<span>奏「シオン、音量上げるよ」</span><b>漆黒の狂詩曲<small>Black Rhapsody</small></b><span>シオン「ハハッ！　全部ぶっ壊せ！」</span>':
     '<span>シオン「任せたよ、奏！」</span><b>静寂の鎮魂歌<small>Silent Requiem</small></b><span>奏「……ここから先は、通さない」</span>';
   el.style.animationDuration=cutDuration+'ms';
   document.body.append(el);
   el.onclick=()=>el.remove();
   setTimeout(()=>el.remove(),cutDuration/effectSpeed());
   for(const anim of el.getAnimations({subtree:true}))anim.playbackRate=effectSpeed();
 }
 function concert(actor){
   document.querySelector('.concertBand')?.remove();
   const el=document.createElement('div');
   el.className='concertBand '+(actor?'shion':'kanade');
   el.innerHTML='<div class="score"></div><div class="concertTitle"><small>♫　空を切り裂いて</small><strong>即興協奏曲</strong><em>'+rolesLabel()+'</em></div>';
   function rolesLabel(){return actor?'シオン　／　三連撃・音紋起爆':'奏　／　防壁・全体音紋'}
   document.body.append(el);
   const speed=effectSpeed();
   for(const anim of el.getAnimations({subtree:true}))anim.playbackRate=speed;
   setTimeout(()=>el.remove(),2100/speed);
 }
 return {sprite,gauge,meter,bind,effect,glow,choose,cut,concert,cutDuration};
})();

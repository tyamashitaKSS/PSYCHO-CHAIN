'use strict';
function selectionPortrait(key){
 const focus={alcor:50,chain:70,blood:75,ice:65,eye:90}[key];
 if(focus===undefined)return portrait(key);
 return `background:url(assets/images/select-${key}.png) ${focus}% center / cover no-repeat`;
}
function heroBetaLabel(key){
 return ['kanade','alcor'].includes(key)?'（ベータ版）':'';
}
function selectHero(key){
 const h=heroes[key],root=main.querySelector('.roster');
 root.style.setProperty('--accent',h.color);
 root.querySelector('.heroDetails').innerHTML=`
   <div class="heroImage" style="${selectionPortrait(key)}"></div>
   <article><small>${h.kana}</small><h1>${h.name}<small>${heroBetaLabel(key)}</small></h1>
   <b>HP ${h.max}</b>　${h.skill}
   <h3>◆ ${terms(h.passive)}</h3><p>${terms(h.hint)}</p>
   ${btn('hero:'+key,'決定　'+icon('arrow'),'primary')}</article>`;
 for(const b of root.querySelectorAll('.heroIcons button'))b.setAttribute('aria-pressed',b.dataset.do==='focusHero:'+key);
}
const duetUI=(()=>{
 const poses=new Image();
 poses.src='assets/images/kanade-battle.png';
 function sprite({last}){
   const focus=last==null?'':` data-performer="${last}" role="img" aria-label="直前の演者：${duetKit.roles[last]}"`;
   return `<div class="sprite duetPair"${focus}>${last==null?'':'<i class="performerGlow"></i>'}</div>`;
 }
 function gauge(g){
   const d=g.duet,unit=duetKit.followPower(g);
   const follow=d.follow.map((count,i)=>
     '<b>'+duetKit.roles[i]+' '+count+' → '+duetKit.roles[1-i]+'＋'+count*unit+'</b>').join('');
   return `<div class="musicMeter"><b>共鳴 ${d.res}/${g.resonanceLimit}</b>${Array.from({length:g.resonanceLimit},(_,i)=>'<i class="'+(i<d.res?'lit':'')+'"></i>').join('')}
   <span>直前 ${duetKit.roles[d.last]||'―'}　呼応${d.used.response?'済':'可'}${d.pending?
     '　<b class="relayPending" data-term="掛け合い" title="'+cards[d.pending.id].name+' → '+duetKit.roles[1-d.last]+'">♫ 掛け合い待機</b>':''}</span>
   <span class="followMeter" data-term="追奏">追奏${follow}</span></div>`;
 }
 function preview(i,held,actor,target=game.target){
   const m=game.duetOptions(i,held).find(o=>o?.actor===actor);
   const sim=game.previewPlay(i,target,held,m);
   if(!sim)return '';
   const parts=[];
   for(const x of sim.enemies){
     const old=game.enemies[x.i],damage=old.hp-x.hp,shield=old.block-x.block;
     const name=sim.enemies.length>1?String.fromCharCode(65+x.i)+' ':'';
     if(damage)parts.push(name+damage+'ダメージ');
     if(shield)parts.push(name+'敵防御−'+shield);
     const count=sim.duet.marks[x.i]||0;
     if(count!==(game.duet.marks[x.i]||0))parts.push(name+'音紋→'+count);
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
 function glow(c,i,disabled){
   if(c.actor===3)return;
   const options=c.actor===2?[0,1]:[c.duetArt!=null?c.actor:undefined];
   const lines=[];let cls='',relayActor;
   for(const actor of options){
     const s=duetKit.mode(game,c,actor);
     if(!s.relay&&!s.solo)continue;
     if(s.relay)relayActor=actor??c.actor;
     if(disabled)continue;
     cls=s.solo?'soloGlow':'relayGlow';
     lines.push((actor==null?'':duetKit.roles[actor]+' ')+(s.solo?'独奏':'掛け合い')+'　'+preview(i,false,actor));
   }
   if(relayActor!=null)cls='relayGlow';
   if(lines.length||relayActor!=null){
     const label=c.actor===2?duetKit.roles[relayActor]+(disabled?'':'で発動'):(disabled?'掛け合い':'掛け合い発動');
     const badge=relayActor==null?'':'<span class="relayBadge" data-term="掛け合い" aria-label="'+duetKit.roles[relayActor]+'で掛け合い">♫ '+label+'</span>';
     return {cls:disabled?'':cls,text:lines.join(' ／ '),badge};
   }
   if(c.relay&&!disabled){
     return {cls:'relaySetup',text:'',badge:'<span class="relayBadge" data-term="掛け合い">♫ 掛け合い準備</span>'};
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
       const result=held&&!game.canPlay(i,true)?'発動にはエネルギー2が必要です':preview(i,held,a);
       const label=held?(a?'攻撃型':'防御型'):duetKit.roles[a];
       return `<div class="partChoice">${face(a)}
         <div class="partResult">${tag?'<b>'+tag+'</b> ':''}${result}</div>
         <button class="partName" data-option="${a}">${label}を選択　›</button></div>`;
     });
     const hint=held?'保留枠から攻撃型は敵エリアへ、防御型は上へドラッグ':'選んだカードは手札からドラッグして使用';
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
     const items=q.slots.map(j=>{
       const card=q.faces[j],role=card.duetArt!=null?duetKit.roles[card.actor]+'・':'';
       return [j,'<b>'+role+card.name+'</b>'+card.desc];
     });
     if(q.optional)items.push([-1,'保留しない']);
     menu(c.n===19?'捨てる手札':c.n===21||c.n===26?'手札に戻す':'保留する手札',items,j=>commit(actor,j<0?undefined:j));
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
 return {sprite,gauge,glow,choose,cut,concert,cutDuration};
})();

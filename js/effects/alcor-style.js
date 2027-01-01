'use strict';
// アルコル — read the committed card face and contacts before the hand changes
// stance. The same clock drives the portrait, combatants, damage, sound and forge.
const alcorStyle=(()=>{
 const asset=id=>'alcor/'+id+'.webp';
 const baseFiles=['edge','counter','visor'].map(asset);
 const fireFiles=[asset('brand')];
 // Motif, portrait duration, first contact, time left for the follow-through.
 const techniques={
   alS31:['shadow',626,901,410],alS32:['halo',650,977,483],alS35:['bind',601,894,478],
   alF31:['white',656,1006,524],alF32:['flow',669,1024,544],alF34:['draw',625,934,482],
   alS36:['ash',575,852,436],alInferno:['inferno',613,1285,555]
 };
 // 灰葬 and 氷葬 share the same opening, one wave per offering and release.
 function burial(count){
   const [,cutMs,first,tail]=techniques.alS36;
   const step=Math.min(126,1050/Math.max(1,count-1));
   return {cutMs,tail,beats:Array.from({length:count},(_,i)=>Math.round(first+i*step))};
 }
 const art=kind=>kind==='draw'?'alcor-cut.png':asset(kind);
 const fields=fire=>asset(fire?'furnace':'roof');
 const extras=[...Object.values(techniques).map(([kind])=>art(kind)).filter(f=>f.endsWith('.webp')),
   fields(false),fields(true),asset('eruption')];
 const cardsInHand=new WeakMap();
 const timing=events=>cardsInHand.get(events);
 const key=c=>c.fused?'alInferno':c.origin||c.base||c.id;
 const portraitFiles=ids=>[...new Set(ids.map(id=>cards[id]&&techniques[key(cards[id])]?.[0]).filter(Boolean).map(art))];
 function rareAssets(ids){
   const list=new Set();
   for(const id of ids){
     const card=cards[id];
     if(!card)continue;
     const kind=techniques[key(card)]?.[0];
     if(!kind)continue;
     list.add(art(kind));
     list.add(fields(card.fire&&kind!=='inferno'||kind==='ash'));
     if(kind==='flow'||kind==='white'||kind==='ash')list.add(asset('eruption'));
   }
   return [...list];
 }
 // One opportunity to swing per wave. An area attack visits living enemies in
 // index order. A KO can shorten one column without shifting the others.
 function waves(events){
   const rows=[];
   let row,paired=false,embers=false;
   for(const event of events){
     const [i,name,type]=event;
     if(type==='pulse'&&name==='APOCALYPSE'){paired=true;row=null}
     if(type==='alcor'&&name==='灰燼覚醒'){embers=true;row=null}
     if(type!=='hit'||i<0||event[4]==='lightning')continue;
     if(!row||row.hits.at(-1)[0]>=i){
       row={paired,embers,hits:[]};rows.push(row);
     }
     row.hits.push(event);
   }
   return rows;
 }
 function pattern(c,fire,attack){
   if(c.type==='パワー')return 'power';
   if(!attack)return c.value<0||c.def?'guard':'charge';
   if(fire&&[1,3,4,16,20,-4].includes(c.n))return 'spark';
   if([2,11,16,23].includes(c.n))return 'thrust';
   if(c.n===19)return 'flash';
   if(c.n===24&&fire)return 'ground';
   if(c.n===6||c.n===7||c.n===20||c.n===42)return 'wheel';
   if(c.n===5||c.n===17||c.n===-1||c.n===0)return 'heavy';
   if(c.n===18)return 'return';
   return 'slash';
 }
 function select(card,actor,events,reduced=false,before){
   if(!card||actor.key!=='alcor')return;
   const native=card.owner==='alcor',rows=waves(events);
   const changes=events.filter(e=>e[2]==='alcor');
   const shift=changes.find(e=>['臨界','オーバーヒート','再起動'].includes(e[1]))?.[1];
   const fusion=changes.find(e=>e[1]==='灰燼覚醒')?.[3];
   const heat=events.some(e=>e[2]==='swordHeat');
   if(!native&&!(card.type==='攻撃'&&rows.length)&&!shift&&!heat)return;
   // A skill can release its paired attack without changing the played face.
   const pair=card.pair&&cards[card.pair];
   const c=pair?.type==='攻撃'&&card.type!=='攻撃'&&rows[0]?.paired?pair:card;
   const id=key(c),a=actor.alcor||{};
   const prior=shift?shift==='再起動':!!a.fire;
   const fire=c.fused?false:c.pair?!!c.fire:prior;
   const critical=!c.fused&&!fire&&(before!=null?before>=alcorKit.criticalStart:
     shift!=='臨界'&&(shift==='オーバーヒート'||a.invasion>=alcorKit.criticalStart));
   const attack=c.type==='攻撃'&&(id!=='alS36'||rows.length>0);
   const cinematic=attack&&rows.length&&c.rarity==='rare'&&!reduced;
   const [rare,cutMs,contact,tail]=cinematic?(techniques[id]||['visor',478,729,341]):[];
   const shield=events.some(e=>e[0]===-1&&e[2]==='shield');
   const kind=rare||(!attack&&shield&&c.type!=='パワー'?'guard':pattern(c,fire,attack)),heavy=kind==='heavy'||kind==='flash';
   const first=reduced?90:contact??(heavy?302:kind==='power'?333:kind==='charge'?226:rows.length>1?201:239);
   const gap=rare==='shadow'?205:rare==='halo'?220:rare?181:kind==='spark'?85:125;
   const step=Math.min(reduced?54:gap,(reduced?370:1050)/Math.max(1,rows.length-1));
   const beats=rare==='ash'?burial(rows.length).beats:
     Array.from({length:Math.max(1,rows.length)},(_,j)=>Math.round(first+j*step));
   const last=beats.at(-1),end=last+(reduced?166:tail??(heavy?303:kind==='power'?315:attack?241:208));
   const forge=!!fusion?.id&&actor.phase==='battle'&&!reduced;
   const notice=shift||(heat?'白熱':null);
   const noticeAt=rare?end-48:last+(attack?124:78);
   const forgeAt=noticeAt+77,forgeMs=1250;
   const noticeMs=forge?834:shift==='オーバーヒート'?607:470;
   const ms=forge?forgeAt+forgeMs:notice&&!reduced?Math.max(end,noticeAt+noticeMs):end;
   const focus=native&&!reduced&&!attack&&!notice&&c.rarity==='rare';
   return {alcor:true,id,kind,rare,fire,critical,attack,reduced,rows,beats,first,last,end,ms,focus,
     name:c.name.replace(/＋$/,''),cutMs:cutMs||0,area:c.targetMode==='area'||c.n===36,
     shield,heat,notice,noticeAt,noticeMs,
     forge,forgeAt,forgeMs,invasion:a.invasion||0,damage:a.sword?.damage||0,
     ashes:a.sword?.ashes||0,level:a.sword?.level||0};
 }
 function schedule(spec,events,flight){
   const {rows,beats,first,last}=spec;
   const {delays}=flight;
   const hits=[];
   for(const [j,row] of rows.entries()){
     const time=beats[j];
     for(const ev of row.hits){
       delays.set(ev,time);
       hits.push({i:ev[0],time,j,ember:row.embers,amount:ev[3],paired:row.paired!==rows[0].paired});
     }
   }
   let at=first;
   for(const ev of events){
     const [i,name,type]=ev;
     if(type==='hit'&&i>=0&&delays.has(ev))at=delays.get(ev);
     if(type==='shield'||type==='strength'||type==='down'||type==='weak'||type==='sfx'&&name==='block')delays.set(ev,at);
     if(type==='swordGrowth')delays.set(ev,spec.rare?spec.end-105:at);
     if(type==='swordHeat')delays.set(ev,spec.forge?spec.forgeAt+647:spec.noticeAt);
   }
   flight.impact=Math.max(flight.impact,last);
   return hits;
 }
 const owners=new WeakMap();
 function live(spec,events,target,units,flight,selector,actor,rect){
   const scale=rect.width/1280,H=Math.round(rect.height/scale);
   const root=main.querySelector(selector),box=root.querySelector('.sprite').getBoundingClientRect();
   const body={x:(box.left+box.width/2-rect.left)/scale,y:(box.bottom-rect.top)/scale,h:box.width/scale};
   const hits=schedule(spec,events,flight);
   const foe=units.find(u=>u.i===hits[0]?.i)||units.find(u=>u.i===target)||units[0]||body;
   const s={spec,units,body,foe,H,hits};
   if(!spec.reduced){
     const get=battleArt.texture||battleArt.image;
     if(spec.kind==='guard'||spec.attack)s.counter=get(asset('counter'));
     if(spec.attack){
       s.sheet=get(asset(spec.fire?'brand':'edge'));
       s.stance=get(spec.fire?'aurora-fire.png':'aurora-sword.png');
       if(spec.fire)s.finish=get('aurora-finish.png');
     }
     if(spec.notice||spec.focus||spec.rare)s.visor=get(asset('visor'));
     if(spec.rare){
       s.portrait=get(art(spec.rare));
       if(spec.rare!=='visor'){
         s.backdrop=get(fields(spec.fire&&spec.rare!=='inferno'||spec.rare==='ash'));
         if(['white','flow','ash'].includes(spec.rare)||hits.some(h=>h.paired)&&['shadow','halo'].includes(spec.rare))
           s.eruption=get(asset('eruption'));
         for(const u of units){
           u.cell=yatoStyle.ink.enemyCell(u);
           u.dead=actor.enemies?.[u.i]?.hp===0;
         }
       }
     }
   }
   // The hand is redrawn before the first frame in solo and after the cast
   // in a replay. Keep presentation-only offsets out of saved runs.
   const deferred=units.some(u=>actor.enemies?.[u.i]?.hp===0);
   cardsInHand.set(events,{...spec,deferred,start:performance.now()});
   let sprite;
   function release(){
     if(sprite&&owners.get(sprite)===s){
       delete sprite.dataset.alCast;owners.delete(sprite);
     }
   }
   function bindSprite(next){
     if(next!==sprite){release();sprite=next}
   }
   const labels=[];
   function position(i,kind,node){
     if(i<0||!['hit','down','weak'].includes(kind))return;
     const u=units.find(u=>u.i===i);
     if(!u)return;
     labels.push({i,node});
     return {x:rect.left+u.x*scale,y:rect.top+u.y*scale};
   }
   function paint(c,ms){
     if(ms>=spec.ms){release();return}
     if(!sprite?.isConnected)bindSprite(main.querySelector(selector+' .sprite'));
     if(!sprite)return;
     // Give cold caches the duration of the cut-in to decode. If a foe uses
     // a non-image skin, keep the entire attack on its real battle position.
     if(s.backdrop&&!s.stage&&ms<spec.cutMs*.92&&s.backdrop.naturalWidth&&s.sheet?.naturalWidth&&s.stance?.naturalWidth&&
        units.length&&units.every(u=>u.cell?.img?.naturalWidth)){
       const duel=spec.kind==='inferno';
       s.stage=alcorFields.layout(H,duel?[s.foe]:units);
       if(duel)s.stage.units[0].x=736;
       for(const {i,node} of labels){
         const u=s.stage.units.find(u=>u.i===i);
         if(!u)continue;
         node.style.left=rect.left+u.x*scale+'px';
         node.style.top=rect.top+u.y*scale+'px';
       }
     }
     const swing=spec.attack&&(!spec.rare||ms>spec.cutMs*.55&&ms<spec.end-80)&&s.sheet?.naturalWidth&&s.stance?.naturalWidth;
     const guard=spec.kind==='guard'&&s.counter?.naturalWidth;
     if((swing||guard)&&ms<spec.end){
       if(owners.get(sprite)!==s){sprite.dataset.alCast='true';owners.set(sprite,s)}
     }else release();
     alcorFields.render(c,s,ms);
   }
   paint.cleanup=release;
   flight.card={...spec,bindSprite};
   flight.alcorPosition=position;
   return paint;
 }
 return {baseFiles,fireFiles,extras,techniques,portraitFiles,rareAssets,select,schedule,live,timing,burial};
})();

'use strict';
// File names here identify the original artwork. CSS, SVG and the preloader
// must all request the same WebP URL for the browser to share a download.
const battleArt=(()=>{
 const root='assets/images/';
 const inUse=new Map(),originals=new Set(),sheets=new Map(),elements=new Map(),urls=new Map();
 const saveData=()=>navigator.connection?.saveData;
 const name=file=>file.replace(/\.\w+$/,'');
 const variable=file=>'--art-'+name(file).replaceAll('/','-');
 // Some newer sets ship as WebP only. Their full-size backup sits in web/,
 // not beside the source PNGs. A bad small sheet must not make a pose vanish.
 const fullWeb=/^(?:mutation|broadcast|railway|steam|sumire|concert|yato|koga|eye|blood|duet|ice|reiji|alcor|boss-fx)\//;
 const original=file=>root+(file==='elias/starter.webp'?'elias/cards-atlas.webp':
   fullWeb.test(file)&&file.endsWith('.webp')?'web/'+file:file.replace(/^thumb\//,''));
 const narrow=matchMedia('(max-width:700px)').matches;
 // Use the transfer the browser just made, not a guessed network speed.
 // Keep the choice stable across resizes so a rotation cannot reload a scene.
 const [titleEntry]=performance.getEntriesByName(new URL(root+'web/title.webp',document.baseURI).href);
 const slow=titleEntry?.transferSize>0&&titleEntry.duration>650&&
   titleEntry.transferSize/titleEntry.duration<550;
 const compact=narrow||saveData()||slow||matchMedia('(pointer:coarse) and (max-width:1100px)').matches||
   ['slow-2g','2g','3g'].includes(navigator.connection?.effectiveType);
 // A 24 cqw fighter fits in a 416 px cel on a standard laptop. The
 // smaller sheets also cover the in-hand cards and particle sizes here.
 // Keep widescreen cut-ins and high-density displays at full resolution.
 const stagePixels=Math.min(globalThis.innerWidth||Infinity,(globalThis.innerHeight||Infinity)*16/9)*(globalThis.devicePixelRatio||1);
 const fittedSheets=[
   /^(?:fighters|deck-concert1|concert\/(?:poses|shion))\.png$/,
   /^concert\/basics\.webp$/,
   /^yato\/(?:stance|edge|charge|parry)\.webp$/,
   /^koga\/(?:rage-)?(?:stance|ready|attack|guard|hurt|power|whistle|lunge|finish)\.webp$/,
   /^queen\/(?:stance|swords|basic|rose-basics|cleave-(?:petals|feathers|(?:black|white)-[123]))\.webp$/
 ];
 function reduced(file){
   if(file.startsWith('steam/')||file.startsWith('sumire/')||file.includes('sumire'))return false;
   if(file==='title.png')return narrow;
   if(stagePixels<=1440&&small.has(file)&&fittedSheets.some(pattern=>pattern.test(file)))return true;
   return compact&&(small.has(file)||/^(?:select-|foes-|elite-|final-|finale\/|rare-|shared-(?!relic)|awakening\/[\w-]+\d\.webp$)/.test(file));
 }
 function source(file){
   if(file==='awakening/subaru.png'||file==='awakening/berkano.png')return original(file);
   if(file.startsWith('events/')||file.startsWith('queen/')&&!reduced(file)||originals.has(file))return original(file);
   const revision=/^(?:deck-concert[124]|concert-stance|concert\/(?:cuts|defeat|gravity|poses|victory))\.png$/.test(file)?'?v=liveHands1':
     file==='boss-powers/POLARIS.png'?'?v=polaris2':
     file==='alcor/inferno.webp'?'?v=alFlash3':
     file==='violette/battle/flush.webp'?'?v=vtPalm1':
     /^jeff\/(?:tenth|thirteenth)\.png$/.test(file)?'?v=grip5':
     /^yato\/card-7[6-9]\.webp$/.test(file)?'?v=yaArt2':
     /^(?:koga\/card-[0-6]|yato\/card-[0-7]|sumire\/cards\/card-[0-5])\.webp$/.test(file)?'?v=basicInk1':'';
   return root+'web/'+(reduced(file)?'small/':'')+name(file)+'.webp'+revision;
 }
 function element(file){
   const src=source(file);
   if(src!==original(file))elements.set(src,file);
   return src;
 }
 const background=(file,prefix='')=>'var('+variable(file)+',url('+prefix+source(file)+'))';
 const afterPaint=fn=>requestAnimationFrame(()=>requestAnimationFrame(fn));
 const gifts='awakening/gifts.webp';
 const fighters={
   queen:['queen/stance.webp','queen/swords.webp','queen/regalia.webp'],
   chain:[],blood:['heroes.png','heart.png'],ice:['heroes.png'],
   concert:['concert/poses.png','concert/shion.png'],
   koga:['heart.png','koga/order-3.webp'],
   steam:['steam/battle.webp'],sumire:['sumire/battle/stance.webp'],yato:['yato/stance.webp'],
   eye:['eye/guard.webp','yato-dragons.png','yato-eye-anime.png'],
   rime:['alcor/rime-swing.webp','alcor/rime-react.webp','alcor/rime-forms.webp','alcor/rime-turn.webp','alcor/rime.webp'],
   alcor:['aurora-sword.png'],kanade:['kanade-idle.png'],
   jeff:['jeff/normal.png','jeff/03-athena.png'],violette:['violette-right.png'],
   elias:['elias/battle/E11.webp','elias/battle/M11.webp']
 };
 const decks={
   queen:['queen/rose-basics.webp'],
   chain:['deck-chain1.jpg','cards.png'],blood:['deck-blood1.jpg','deck-mixed.jpg'],
   ice:['deck-ice1.jpg'],eye:['deck-eye1.jpg'],steam:['steam/basics.webp','steam/cards-ink.webp','steam/cards-memories.webp'],
   sumire:Array.from({length:6},(_,i)=>'sumire/cards/card-'+i+'.webp'),yato:[],koga:[],
   concert:['concert/basics.webp','thumb/deck-concert4.png'],
   rime:['alcor/cards-opening.webp'],
   alcor:['deck-alcor-blade.png','deck-alcor-support.png'],kanade:['deck-kanade1.jpg'],
   jeff:['jeff/basic.png','jeff/relics.png'],elias:['elias/starter.webp'],
   violette:[0,1,2,3,54,55].map(id=>'violette/cards/vt'+id+'.png')
 };
 // Only sheets with a compact derivative belong here. Keep the full grid at
 // both sizes so the same crop works for the map, the battle and the journal.
 const small=new Set(['concert-stance.png','kanade-another-live.png','deck-concert1.png','deck-concert2.png','deck-concert3.png','deck-concert4.png','city.png','city-map.png','alice-opening.png',gifts,'kanade.png','fighters.png','elias/cards-atlas.webp',
   'venues.png','private-room.png','reizei-salon.png','reizei.png','awakening/itome.png','awakening/amane.png',
   'awakening/kuon.webp','awakening/kuze.webp','gaius.png','gaius-stances.png','no09.png',
   'sector-3-boss-forms.png','sector-3-forms.png','levia-brood.png','solar-wings.png',
   'hounds.png','witch-mirrors.png','serpent-heads.png','eden-eclipse.png','arbiter-wings.png',
   'deck-defense.png','deck-alcor-fire.png','deck-alcor-rare.png','chain-ice.png','yato-arts.png','ascension.png','skills.png',
   'deck-kanade.jpg','jeff/uncommon.png','jeff/rare.png','jeff/divine.png',
   ...['kuon-encounter','faceoff','kuon1','kuon2','kuon3','kuon3ten','kuon-revival','kuon-ten','ten','blade-lock','jeff-solo'].map(k=>'jeff/'+k+'.png'),
   ...['duelist','battlement','first-spark','consentes','fulmen','olympus','thirteenth','abyss','tenth','hunt','war','tide','vault','hearth','banquet'].map(k=>'jeff/'+k+'.png'),
   ...Object.values(decks).flat().filter(file=>!file.startsWith('violette/')&&!file.startsWith('thumb/')),
   ...['blood','eye','alcor','kanade','violette','elias'].flatMap(key=>fighters[key])]);
 for(const group of ['chain','eye','blood','ice','kanade'])small.add('deck-'+group+'2.jpg');
 // Only the opening sheet is preloaded. Fetch reward art as it appears.
 for(const sheet of ['field','blades','frost','light','rare'])small.add('alcor/cards-'+sheet+'.webp');
 for(const sector of [2,3])for(const room of ['map','battle'])small.add('sector-'+sector+'-'+room+'.png');
 for(const file of ['awaken','collapse','skyline','vertical','towers','barrage','strike','ascend','chaincast',
   'roundhouse','relay','anchor','arsenal','salvage'])small.add('reiji/'+file+'.webp');
 small.delete('heart.png');
 small.delete('yato-eye-anime.png');
 small.add('eye/guard.webp');
 small.add('concert/gravity.png');
 small.add('koga/gravity.webp');
 small.add('yato/stance.webp');
 for(const pose of ['stance','rage-stance','rage-ready'])small.add('koga/'+pose+'.webp');
 for(const pose of ['select','stance','swords','basic','common','uncommon','edicts',
    'gaze','black','white','revoke','court','court-tall','cleave-petals','cleave-feathers',
    ...[1,2,3].flatMap(i=>['cleave-black-'+i,'cleave-white-'+i])]){
   small.add('queen/'+pose+'.webp');
 }
 function scene(file,prefix=''){
   load(file,'auto');
   return background(file,prefix);
 }
 // Keep the atlas positions from the card editor, including layered weapon art.
 function card(style){
   return style.replace(/url\((\.\.\/)?assets\/images\/([-\w/.]+\.(?:png|jpg|webp))\)/g,(url,prefix,file)=>{
     // The three single-panel concert cards are already small WebPs.
     if(file.startsWith('web/')||file.startsWith('kanade-')||file.startsWith('events/'))return url;
     return scene(file,prefix);
   });
 }
 function portrait(key){
   if(key==='rime')return 'alcor/rime.webp';
   return key==='steam'?'steam/select.webp':key==='sumire'?'sumire/select.webp':key==='queen'?'queen/select.webp':key==='concert'?'kanade-another-live.png':key==='kanade'?'kanade.png':'select-'+(key==='jeff'?'jeff-lightning':key)+'.png';
 }
 // Portraits omit the action index. On the battlefield use the announced move.
 const cityPoses={radio:{3:'radio-live'},boxer:{1:'boxer-windup'},safe:{2:'safe-shield'}};
 const memberArt=e=>e.device?sectorArt.file(e.device):['egg','larva','fry'].includes(e.role)?'levia-brood.png':foe(e.stage);
 function foe(id,step,stunned=false){
   if(typeof encounters!=='undefined'&&encounters[id]?.mutation)return 'mutation/'+(id==='mtB2'?'brain':encounters[id].labUnits[0][0])+'.webp';
   if(typeof encounters!=='undefined'&&encounters[id]?.broadcast)return broadcastFile(encounters[id].airUnits[0][0]);
   if(typeof encounters!=='undefined'&&encounters[id]?.rail)return 'railway/'+encounters[id].railUnits[0][0]+'.webp';
   if(typeof encounters!=='undefined'&&encounters[id]?.zen)return 'events/s3-enemies.webp';
   if(['hermit','ferryman','wreck'].includes(id))return 'events/s2-'+id+'.webp';
   if(Object.hasOwn(cityPoses,id)){
     const pose=id==='boxer'&&stunned?'boxer-down':cityPoses[id][step]||id;
     return 'events/s1-'+pose+'.webp';
   }
   if(id==='kuon')return 'jeff/kuon1.png';
   if(id<5)return 'fighters.png';
   if(id===17)return 'gaius.png';
   if(id<18)return 'foes-'+(id<11?0:1)+'.png';
   if(id<44)return 'foes-'+(2+Math.floor((id-18)/6))+'.png';
   if(id<50)return 'elite-'+['arbiter','guardian','guilty','order','maria','rage'][id-44]+'.png';
   return 'final-'+['eden','justice','infinity','genesis'][id-50]+'.webp';
 }
 const broadcastFile=role=>'broadcast/'+(['left','right'].includes(role)?'speaker':role)+'.webp';
 const boss=id=>typeof encounters!=='undefined'&&(encounters[id]?.rail||encounters[id]?.broadcast||encounters[id]?.mutation)?foe(id):'thumb/'+foe(id);
 // On a missing/corrupt derivative, switch even backgrounds already on screen
 // to their original. A failed original must never hold up navigation.
 function setBackground(file,path){
   const url=new URL(path,document.baseURI).href;
   document.documentElement.style.setProperty(variable(file),'url("'+url+'")');
 }
 function fallback(file){
   originals.add(file);
   setBackground(file,original(file));
 }
 // SVG <image> and <img> do not inherit background variables.
 document.addEventListener('error',event=>{
   const node=event.target;
   if(node.localName!=='image'&&node.localName!=='img')return;
   const attr=node.localName==='image'?'href':'src';
   const file=elements.get(node.getAttribute(attr));
   if(!file)return;
   fallback(file);
   node.setAttribute(attr,original(file));
 },true);
 // Limit strong references to decoded room/card art over a long run. Canvas
 // animation sheets have their own owners. Never evict an in-flight download.
 const pixelBudget=compact?12e6:28e6;
 let pixels=0;
 function remember(file,item){
   if(sheets.get(file)?.image||inUse.get(file)!==item)return;
   item.pixels=item.image.naturalWidth*item.image.naturalHeight;
   pixels+=item.pixels;
   if(pixels<=pixelBudget)return;
   for(const [key,old] of inUse){
     if(!old.pixels)continue;
     inUse.delete(key);
     urls.delete(old.image.src);
     if(lastUsed===old)lastUsed=null;
     pixels-=old.pixels;
     if(pixels<=pixelBudget)break;
   }
 }
 function load(file,priority='low'){
   const cached=inUse.get(file);
   if(cached){
     if(!cached.image.complete&&(priority==='high'||priority==='auto'&&cached.image.fetchPriority==='low')){
       cached.image.fetchPriority=priority;
     }
     if(cached.pixels&&cached!==lastUsed){
       inUse.delete(file);
       inUse.set(file,cached);
       lastUsed=cached;
     }
     return cached.ready;
   }
   const image=sheets.get(file)?.image||new Image();
   const ready=new Promise(resolve=>{
     image.decoding='async';
     image.fetchPriority=priority;
     image.onload=()=>{
       image.onload=image.onerror=null;
       urls.set(image.src,file);
       if(image.decode)image.decode().catch(()=>{}).then(resolve);
       else resolve();
     };
     image.onerror=()=>{
       // The full background is already loading if its optional preview fails.
       if(!file.startsWith('preview/')&&image.getAttribute('src')!==original(file)){
         fallback(file);
         image.src=original(file);
       }else{
         image.onload=image.onerror=null;
         inUse.delete(file);
         resolve();
       }
     };
     image.src=source(file);
     // Inline styles already reference the compact URL. Only CSS fallback
     // declarations need a root variable (setting one invalidates the tree).
     if(reduced(file)&&(!file.includes('/')||/^(?:jeff|awakening|finale|violette)\//.test(file)||
          /^queen\/(?:stance|swords|gaze)\./.test(file)))setBackground(file,image.src);
   });
   const item={image,ready};
   inUse.set(file,item);
   ready.then(()=>remember(file,item));
   return ready;
 }
 let lastUsed;
 // Canvas effects need the same image object, including a possible fallback.
 function image(file){
   load(file);
   return inUse.get(file).image;
 }
 // drawImage can synchronously decode the WebP again even after img.decode().
 // Keep a small, separate LRU of ready canvas sources. Effects holding a
 // reference may outlive an eviction, so don't close a bitmap under a frame.
 const textures=new Map(),textureBudget=compact?8e6:16e6;
 let texturePixels=0;
 function texture(file){
   const bitmap=textures.get(file);
   if(!bitmap)return image(file);
   textures.delete(file);
   textures.set(file,bitmap);
   return bitmap;
 }
 function snapshot(url){
   const file=urls.get(url);
   if(file){
     if(!textures.has(file))warm([file]);
     return texture(file);
   }
   const img=new Image();
   img.decoding='async';img.src=url;
   return img;
 }
 async function cacheTexture(file){
   if(!globalThis.createImageBitmap||textures.has(file))return;
   const img=inUse.get(file)?.image;
   if(!img?.naturalWidth)return;
   try{
     const bitmap=await createImageBitmap(img);
     if(textures.has(file)||inUse.get(file)?.image!==img){bitmap.close();return}
     // The same renderers also run in standalone galleries with ordinary images.
     Object.assign(bitmap,{naturalWidth:bitmap.width,naturalHeight:bitmap.height,src:img.src,complete:true});
     textures.set(file,bitmap);
     texturePixels+=bitmap.width*bitmap.height;
     for(const [key,old] of textures){
       if(texturePixels<=textureBudget)break;
       textures.delete(key);
       texturePixels-=old.width*old.height;
     }
   }catch{/* A cross-origin or unsupported bitmap still draws via the image. */}
 }
 // Visible artwork always goes directly through load(). Only speculative FX
 // wait here, with bounded concurrency and a chance to paint between decodes.
 const waiting=new Map(),active=new Map(),prepared=new WeakMap();
 const imminent=new Set(),limit=compact?2:3;
 const idle=fn=>globalThis.requestIdleCallback?requestIdleCallback(fn,{timeout:160}):setTimeout(fn,12);
 let scheduled=false;
 function begin(file){
   const job=waiting.get(file);
   waiting.delete(file);
   if(!job.valid())return false;
   active.set(file,job);
   load(file).then(()=>{
     const current=active.get(file);
     if(!current.valid())return;
     if(current.canvas)return cacheTexture(file);
     if(inUse.get(file)?.image.naturalWidth)current.done.add(file);
   }).finally(()=>{active.delete(file);pump()});
   return true;
 }
 function pump(idleTime=false){
   // First-use sheets share the normal decode budget, but can take a
   // free slot without waiting for idle time during the opening deal.
   if(active.size>=limit)return;
   for(const file of imminent){
     imminent.delete(file);
     if(begin(file)&&active.size>=limit)return;
   }
   if(idleTime)for(const file of waiting.keys())if(begin(file))break;
   if(scheduled||!waiting.size||active.size>=limit)return;
   scheduled=true;
   idle(()=>{scheduled=false;pump(true)});
 }
 function warm(files,canvas=true,priority='idle'){
   const run=typeof game==='undefined'?null:game;
   if(!run||!motion)return;
   // A large payout can evict a previously decoded CSS sheet from the
   // pixel cache. Don't push it back through decode on every hand change.
   // Keep just names for this encounter. Visible art always bypasses this.
   let room=prepared.get(run);
   if(!room||room.floor!==run.floor||room.sector!==run.sector||room.stage!==run.stage){
     room={floor:run.floor,sector:run.sector,stage:run.stage,done:new Set()};
     prepared.set(run,room);
   }
   const valid=()=>game===run&&motion&&['alice','aliceCards','map','battle'].includes(run.phase);
   for(const file of files){
     if(!file||textures.has(file))continue;
     if(!canvas){
       if(room.done.has(file))continue;
       // A sheet can already be resident because it finished on the map.
       // Count a successful reuse in this room as well, even after eviction.
       const cached=inUse.get(file);
       if(cached&&!active.has(file)&&cached.image.complete&&cached.image.naturalWidth){
         room.done.add(file);
         continue;
       }
     }
     // A co-op update replaces the local Run while an identical sheet may
     // still be decoding. Transfer the request to the latest consumer.
     const queue=active.has(file)?active:waiting;
     queue.set(file,{canvas:canvas||queue.get(file)?.canvas,valid,done:room.done});
     if(priority==='next'&&queue===waiting)imminent.add(file);
   }
   pump();
 }
 const batch=(files,priority)=>Promise.all(files.map(file=>load(file,priority)));
 function register(keys,image,file,hasCompact=true){
   if(hasCompact)small.add(file);
   sheets.set(file,{keys,image});
 }
 register(['kanade'],new Image(),'kanade-cut.png');
 register(['alcor-rare'],new Image(),'alcor-cut.png');
 for(const art of ['burial','winter','spires'])small.add('alcor/rime-'+art+'.webp');
 register(['kanade-together'],new Image(),'kanade-moves.png');
 for(const pose of ['fire','finish','trail'])register(['alcor-fire'],new Image(),'aurora-'+pose+'.png');
 function prepare(key){
   const files=[],backgrounds=[];
   for(const [file,{keys,image}] of sheets){
     if(!keys.includes(key)||image?.src)continue;
     // Retained Image instances belong to CSS/SVG poses or to renderers
     // drawing them directly. A second canvas copy would never be used.
     if(image||key.startsWith('koga')||key.startsWith('elias'))backgrounds.push(file);
     else files.push(file);
   }
   if(files.length)warm(files);
   if(backgrounds.length)warm(backgrounds,false);
 }
 function enraged(actor){
   return actor.koga?.rage||actor.hp*2<=actor.max||actor.awake==='koga2';
 }
 function combatants(actor){
   const list=fighters[actor.key]||[];
   // Rime's still and defensive poses only use the swing and reaction sheets.
   if(actor.key==='rime'&&(!motion||matchMedia('(prefers-reduced-motion: reduce)').matches))
     return list.filter(file=>file!=='alcor/rime-forms.webp'&&file!=='alcor/rime-turn.webp');
   if(actor.key!=='koga')return list;
   return [...list,...(enraged(actor)?['koga/rage-ready.webp','koga/max-rage.webp']:['koga/stance.webp','koga/max.webp'])];
 }
 function prepareActor(actor){
   const reducedMotion=matchMedia('(prefers-reduced-motion: reduce)').matches;
   const saving=saveData(),hand=actor.hand||[],reserve=actor.reserve||[];
   if(reducedMotion&&['alcor','queen','koga','chain'].includes(actor.key))return;
   const ids=saving?hand:[...hand,...(actor.deck||[])];
   if(actor.key==='sumire'&&!reducedMotion&&typeof sumireFX!=='undefined'){
     sumireFX.warm(actor);
   }else if(actor.key==='steam'&&!reducedMotion&&typeof steamFX!=='undefined'){
     // Each sheet is ~1.57 MP. Retain the common pair, then weapons
     // playable now (including discard chains) before future draws.
     const ready=steamFX.sheets([...hand,...(actor.discard||[])]);
     const sheets=saving?ready:[...new Set([...ready,...steamFX.sheets(actor.deck||[])])];
     const count=compact?5:sheets.length;
     warm(sheets.slice(0,2),true,'next');
     warm(sheets.slice(2,count));
     warm(sheets.slice(count),false);
   }else if(actor.key==='koga'){
     const rage=enraged(actor);
     prepare(rage?'koga-rage':'koga');
     if(rage||!saving&&(actor.hp<=actor.max*.68||ids.some(id=>cards[id]?.code==='R11'))){
       warm(['koga/rage-ready.webp','koga/rage-stance.webp','koga/max-rage.webp','koga/cut-1.webp'],false);
       if(!rage)prepare('koga-rage');
     }
     if(!saving)warm([0,1,2].map(i=>'koga/order-'+i+'.webp'),false);
   }else if(actor.key==='queen'){
     const form=actor.queenForge?queenForgeKit.stage(actor.queenForge):actor.queen?queenKit.stage(actor.queen,actor.sector):1;
     warm(['queen/stance.webp','queen/swords.webp','queen/regalia.webp']);
     const audience=actor.queenTrial?.build==='audience';
     // The forge object is created on entering combat. On the map only
     // queenRules identifies the new deck. Both sheets are canvas sources.
     const forge=actor.queenForge||actor.queenRules==='forge';
     if(forge){
       warm(['queen/rose-effects.webp','queen/rose-impact.webp'],true,'next');
       if(ids.some(id=>cards[id]?.code==='D08')){
         const ready=hand.some(id=>cards[id]?.code==='D08');
         warm(['queen/rose-palace.webp'],ready,ready?'next':'idle');
       }
       if(actor.awake==='queenForge0')warm(['queen/red-sword.webp','queen/red.webp']);
     }
     if(audience)warm(['queen/gaze.webp']);
     else warm(queenFX.stripsFor(form));
     if(!saving&&!audience){
       warm(['queen/black.webp','queen/white.webp'],false);
       if(!forge&&ids.some(id=>cards[id]?.law))warm(['queen/gaze.webp'],false);
       if(forge){
         // Cost can change after a draw, an awakening or a relic discount.
         // Avoid pulling the large crossing cut-in into an unrelated attack.
         const i=hand.indexOf(queenForgeKit.swords.white);
         const cross=i>=0&&actor.queenForge&&queenForgeKit.cross(actor,i);
         if(cross&&actor.cost(i,false,cross)<=actor.energy)warm(['queen/revoke.webp'],false);
       }else if(form===3)warm(['queen/revoke.webp','queen/pardon.webp','queen/court'+(innerWidth<innerHeight?'-tall':'')+'.webp']);
     }
   }else prepare(actor.key);
   if(actor.key==='blood'&&!reducedMotion){
     // The starter deck uses the regular poses. Warm the larger panels
     // for specials or in advance of the half-HP transformation.
     const special=ids.some(id=>bloodStyle.arts.some(a=>a.id===(cards[id]?.base||id)));
     if(special||actor.beast||actor.hp<=actor.max*.8||actor.turn>1||actor.awake==='blood1')prepare('blood-art');
   }
   if(actor.key==='yato'){
     warm(['yato/stance.webp']);
     const count=actor.yato?.turn?.count||{};
     const marks=[...'雪月花'].map(s=>count[s]||0);
     for(const {id,form} of yatoStyle.arts){
       const near=form===4?marks.every(n=>n>=2):form===3?marks.filter(Boolean).length>=2:marks[form]>=2;
       if(reserve.includes(id)||(!saving&&near&&!actor.yato?.turn?.made?.includes(id)))prepare('yato-'+form);
     }
   }
   if(actor.key==='concert'){
     if(actor.concert?.live?actor.concert.chord>=1||hand.some(id=>cards[id]?.soloLevel>=9):actor.energy>=6||ids.some(id=>cards[id]?.cost>=9))prepare('concert-stage');
     if(!saving&&!reducedMotion&&hand.some(id=>cards[id]?.score?.duet))warm(['concert/limit-duet.webp'],false);
     if(actor.concert?.live?actor.concert.chord>=4:actor.energy>=15)prepare('concert-solo');
   }
   if(!saving&&['chain','ice','eye','alcor','kanade','jeff','yato','concert','violette','blood'].includes(actor.key)){
     // Cinematic attacks reuse the opponent already visible on the field.
     // A texture is only needed if the encounter actually used this atlas.
     const file=game.phase==='battle'?foe(game.stage):'fighters.png';
     if(inUse.has(file))warm([file]);
   }
   if(actor.jeff&&typeof jeffStyle!=='undefined')jeffStyle.prepare(actor,saveData());
   if(actor.key==='chain'&&typeof reijiStyle!=='undefined'){
     warm(reijiStyle.rareAssets(ids));
   }
   if(actor.key==='eye'||actor.key==='ice'){
     warm((actor.key==='ice'?iceStyle:eyeStyle).rareAssets(ids));
     if(actor.key==='eye'){
       for(const art of eyeStyle.arts){
         const near=[actor.yin>=7,actor.yang>=7,actor.yin>=7&&actor.yang>=7,actor.sight?.some(s=>s?.cuts>=2)][art.art];
         if(reserve.includes(art.id)||!saving&&near)warm([art.image,art.land]);
       }
     }
   }
   if(actor.key==='rime'&&!reducedMotion&&typeof rimeFields!=='undefined'){
     const files=rimeFields.assets(ids);
     if(!saving&&!files.includes('alcor/rime-reversal.webp'))files.push('alcor/rime-reversal.webp');
     warm(files,true,'next');
   }
   if(actor.alcor){
     if(actor.alcor.fire||actor.alcor.invasion>=alcorKit.criticalStart)prepare('alcor-fire');
     warm(alcorStyle.rareAssets(ids));
   }
   if(actor.duet&&(!actor.first||actor.turn>1))prepare('kanade-together');
 }
 function title(){
   load('title.png','high').then(()=>afterPaint(()=>{
     // On phones and slow links, keep bandwidth available for "Continue".
     const screen=main.querySelector('.title');
     if(saveData()||!screen||main.querySelector('[data-do="resume"]'))return;
     // Small previews suffice for a quick start. Avoid decoding full scenes
     // while the player opens the journal, help, or a different character.
     roster(false).then(()=>{
       if(compact)return;
       setTimeout(()=>{
         if(screen.isConnected&&!saveData()&&!document.hidden)rosterArt();
       },1000);
     });
   }));
 }
 function rosterArt(){
   return batch(['city.png',portrait('chain')]);
 }
 function roster(full=true){
   // Prioritize tiny scene previews so a quick skip never needs a blank backdrop.
   if(!saveData())for(const scene of ['city','alice-opening','city-map']){
     load('preview/'+scene+'.png','high');
   }
   if(full)load('city.png');
   // Alternate styles share a roster slot. Their icons appear only on toggle.
   return batch(Object.keys(heroes).map(k=>'thumb/'+portrait(k)));
 }
 function select(key){
   load(portrait(key),'high');
   if(key!=='sumire'&&key!=='steam'&&key!=='rime')load('thumb/'+portrait(key),'auto');
   roster();
   if(!saveData())load('alice-opening.png');
 }
 function firstBattle(run,priority='low'){
   const deck=run.key==='queen'&&run.queenRules!=='forge'?['queen/basic.webp']:decks[run.key];
   const files=[world(run,'battle'),'fighters.png',...combatants(run),...deck];
   if(run.onRailway)files.push('railway/rider.webp');
   // These visible controls have a single resolution, even on phones.
   if(run.queenRules==='forge')files.push('queen/rose-buds.webp');
   if(run.key==='steam')files.push('steam/heart.webp');
   if(run.key==='sumire')files.push('sumire/icons/stock.webp',
     'sumire/table/chips/bet2.webp','sumire/invitation.webp');
   // A restored first fight can have a much larger deck than its opening hand.
   if(run.key==='koga'||run.key==='yato'){
     const ids=run.phase==='battle'?run.hand:run.deck;
     for(const id of ids){
       const c=cards[id];
       if(c?.owner===run.key&&Number.isInteger(c.art)&&
          (run.phase==='battle'||c.rarity==='basic'))files.push(run.key+'/card-'+c.art+'.webp');
     }
   }
   if(run.deck.some(id=>['bookmark','paperCastle','goldenKey'].includes(id)))files.push('shared-relic.png');
   if(window.online?.duo)for(const ally of online.allies)files.push(...combatants(ally));
   return batch([...new Set(files)],priority);
 }
 function warmBattle(run){
   firstBattle(run).then(()=>{
     if(game!==run||!motion||saveData()||!['alice','aliceCards','map'].includes(run.phase))return;
     battlePaint.prime(run);
     prepareActor(run);
   });
 }
 // Keep the setting through the three arena bouts and through all three lift floors.
 const stages=[
   null,{2:'radio',11:'ring',14:'safe'},
   {6:'salvage',9:'passage',15:'trench'},
   {3:'solar',4:'reflection',7:'vault',13:'elevator'}
 ];
 function cityStage(run){
   const sector=run.zen?3:run.sea?2:1;
   const key=stages[sector][(run.zen||run.sea||run.city)?.n];
   return key?'events/s'+sector+'-'+key+'-stage.webp':null;
 }
 function eventPicture(sector,s){
   if(s.sectorHood)return sectorEventUI.illustration(s.sectorHood,15);
   if(s.area==='air'||s.area==='lab')return sectorEventUI.illustration(s.area,s.n);
   if(s.railWindow)return 'events/rail-15.webp';
   if(sector===1&&s.n===11&&s.wins===2)return 'events/s1-champion.webp';
   if(sector===2&&s.n===2&&s.train?.stops.length===3)return 'events/s2-homecoming.webp';
   if(sector===3&&s.step==='fall')return 'events/s3-weightless.webp';
   if(sector===3&&s.n===14&&s.step==='result'&&s.seq&&zenKit.games.trace(s.board,s.seq).tier===2)
     return 'events/s3-homeport.webp';
   return 'events/s'+sector+'-'+String(s.n).padStart(2,'0')+(sector===3&&s.n<=10?'.png':'.webp');
 }
 function world(run,room){
   if(room==='battle'&&(run.city?.fighting||run.sea?.fighting||run.zen?.fighting)&&cityStage(run))return cityStage(run);
   if(room==='map'?run.onMutation:room==='battle'&&(run.phase==='battle'?run.foe?.mutation:run.onMutation))return 'mutation/wing.webp';
   if(room==='map'?run.onBroadcast:room==='battle'&&(run.phase==='battle'?run.foe?.broadcast:run.onBroadcast))return 'broadcast/studio.webp';
   if(room==='map'?run.onRailway:room==='battle'&&(run.phase==='battle'?run.foe?.rail:run.onRailway))return 'railway/rooftop.webp';
   if(run.sector>1)return 'sector-'+run.sector+'-'+room+'.png';
   return room==='map'?'city-map.png':'city.png';
 }
 function map(run,priority){
   const last=run.map.at(-1);
   return batch([world(run,'map'),boss(last.mutationStage??last.broadcastStage??last.railStage??last.stage)],priority);
 }
 function roomFiles(run,type){
   switch(type){
     case 'event':
       if(run.storyEvent){
         const {area,n}=run.storyEvent;
         if(n<12)return [eventPicture(run.sector,run.storyEvent)];
         const spec=(area==='air'?broadcastKit:mutationKit).eventFoes[n];
         return (spec.airUnits||spec.labUnits).map(([role])=>(area==='air'?'broadcast':'mutation')+'/'+role+'.webp');
       }
       if(run.railEvent){
         const {n}=run.railEvent;
         if(n<=8)return [railwayEventUI.illustration(n)];
         if(n>=12)return ['railway/rooftop.webp',railwayUI.file(railKit.eventFoes[n].railUnits[0][0])];
         return ['railway/rooftop.webp'];
       }
       if(run.zen)return [eventPicture(3,run.zen)];
       if(run.sea)return [eventPicture(2,run.sea)];
       if(run.sector===1&&run.newRoutes&&!run.oldCity){
         // A map preview must not roll an event, or load every possible illustration.
         if(!run.city)return ['events/s1-choices.webp','events/s1-relics.webp'];
         return [eventPicture(1,run.city)];
       }
       return ['venues.png','awakening/incidents.webp'];
     case 'rest':return run.sector>1?[]:['venues.png'];
     case 'shop':return ['reizei-salon.png','reizei.png'];
     case 'treasure':return ['city-map.png'];
     default:return [];
   }
 }
 function battleFiles(run,id){
   const spec=encounters[id];
   if(spec.mutation)return [world(run,'battle'),...mutationUI.files(id)];
   if(spec.broadcast){
     const roles=spec.airUnits.map(([role])=>role);
     if(roles.includes('bear'))roles.push('awake');
     if(roles.includes('chair'))roles.push('ghost');
     if(roles.includes('drone'))roles.push('bomb');
     return [world(run,'battle'),...new Set(roles.map(broadcastFile))];
   }
   if(spec.rail)return [world(run,'battle'),...new Set(spec.railUnits.map(([role])=>'railway/'+role+'.webp'))];
   // Opening sprites can differ from the portrait shown on the map.
   const body=({10:'hounds.png',17:'gaius-stances.png',27:'serpent-heads.png',28:'no09.png'})[id]||foe(id);
   const files=[world(run,'battle'),body];
   if(id==='hermit')files.push('events/s2-lock.webp');
   if(id==='radio')files.push('events/s1-speaker.webp');
   if(id===15)files.push('solar-wings.png');
   if(id===32)files.push('levia-brood.png');
   if(id===44)files.push('arbiter-wings.png');
   else for(const name of spec.devices||[]){
     const device=sectorArt.file(name);
     if(device)files.push(device);
   }
   return files;
 }
 // A saved battle bypasses travel and may already be in another form.
 // Decode the current field before replacing the title, without warming attacks.
 function resumeBoss(run){
   const files=battleFiles(run,run.stage);
   if(run.foe.rematch)files.push('jeff/battlement.png','jeff/kuon'+run.enemies[0].form+'.png');
   for(const e of run.enemies){
     if(!e.hp||!e.device)continue;
     if(e.sun)files.push('eden-eclipse.png');
     else if(e.replica)files.push('sector-3-boss-forms.png');
     else if(run.foe.genesis){
       const file=sectorArt.file(e.nucleus?({創世核:'防壁',生命核:'修復',終末核:'動力'})[e.device]:e.device);
       if(file)files.push(file);
     }
   }
   if(run.key==='chain')files.push('fighters.png');
   else if(run.elias){
     const stage=eliasUI.growth(run.elias.strength).stage;
     for(const actor of ['E','M'])files.push('elias/battle/'+actor+stage+'1.webp');
   }else if(run.jeff)files.push(run.jeff.mega?'jeff/jeff-solo.png':'jeff/normal.png');
   else files.push(...combatants(run));
   if(run.alcor?.fire)files.push('aurora-fire.png');
   return batch([...new Set(files)],'high');
 }
 function destination(run,node,priority='low'){
   if(!node)return;
   // An event can still resolve as an ambush or a shop. In data-saving mode
   // wait for visit() to resolve it before requesting any artwork.
   if(node.type==='event'&&saveData())return;
   if(run.formationVersion&&node.type==='fight'){
     if(run.onRailway||run.onBroadcast||run.onMutation){
       const tag=formationRules.peek(run).slice(-2);
       return batch(battleFiles(run,(run.onRailway?'rail':run.onBroadcast?'bc':'mt')+tag),priority);
     }
     const id=node.lineup||formationRules.peek(run);
     const units=formationRules.sets[id].members;
     return batch([world(run,'battle'),...units.map(memberArt)],priority);
   }
   const files=node.stage==null?roomFiles(run,node.type):battleFiles(run,run.routeStage(node));
   return batch(files,priority);
 }
 // Speculative work must not compete with the current scene, block an input
 // or continue into a different room after a rapid skip or a party update.
 function follow(run,ready,fn){
   if(saveData())return;
   const {phase,node,stage}=run;
   ready.then(()=>afterPaint(()=>{
     if(game===run&&run.phase===phase&&run.node===node&&run.stage===stage&&!saveData())fn();
   }));
 }
 function nextArt(run){
   if(motion&&typeof sectorBossFX!=='undefined'&&sectorBossFX.handles(run.stage)&&!matchMedia('(prefers-reduced-motion: reduce)').matches){
     warm([sectorBossFX.art(run.stage),sectorBossFX.art(run.stage,true)]);
   }
   if(run.foe.rematch){
     const form=run.enemies[0].form;
     if(form<3)load('jeff/kuon'+(form+1)+'.png');
     else if(motion)batch(['jeff/kuon3ten.png','jeff/ten.png','jeff/kuon-ten.png','jeff/abyss.png','jeff/tenth.png']);
     if(motion&&!run.enemies[0].partner)load('jeff/kuon-revival.png');
     if(motion&&form<3)load('jeff/13-hades.png');
   }else if(run.stage===50)load('eden-eclipse.png');
   else if(run.stage===52)load('sector-3-boss-forms.png');
   else if(run.foe.genesis)for(const unit of run.enemies){
     const file=sectorArt.file(unit.next);
     if(file)load(file);
   }
   // The rematch and the first fight in an A10 double battle cannot trigger
   // the ending. Save the epilogue download for the actual final boss.
   if(motion&&run.foe.sector===3&&run.foe.kind==='boss'&&(run.turn>1||run.enemies[0].hp<run.enemies[0].max/2)&&
      (run.ascent<10||run.secondBoss!=null))finale.preload(run.key);
 }
 function upcoming(run){
   if(run.phase!=='map'&&run.phase!=='alice'&&run.phase!=='aliceCards')battlePaint.finish();
   const opening=!run.floor&&(!run.sector||run.sector===1);
   if(run.phase==='alice'||run.phase==='aliceCards'){
     const cover=load('alice-opening.png','high');
     if(run.phase==='aliceCards'&&run.offers.includes('bookmark'))load('shared-relic.png','high');
     if(saveData())return;
     if(run.phase==='alice')load(gifts);
     if(opening){
       map(run);
       cover.then(()=>{
         if(game===run&&run.phase.startsWith('alice'))warmBattle(run);
       });
     }
     return;
   }
   if(run.phase==='map'){
     const ready=map(run,'high');
     if(saveData())return;
     if(opening)warmBattle(run);
     else follow(run,ready,()=>{
       const options=run.options.map(id=>run.map[id]);
       // Several entry lanes can share the same first opponent.
       const shared=options.every(node=>node.stage===options[0].stage);
       for(const node of options){
         if(shared||node.stage==null)destination(run,node);
       }
     });
     return;
   }
   if(['event','rest','shop'].includes(run.phase)){
     const type=run.node?.type==='treasure'?'treasure':run.phase;
     const files=roomFiles(run,type);
     if(type!=='treasure'&&type!=='shop')files.push(world(run,'map'));
     const ready=batch(files,'high');
     // Warm only the stage of an actual event that offers a fight, after its picture.
     if(type==='event'&&cityStage(run)&&run.choices?.some(c=>!c.locked&&
        (c.op==='fight'||c.op==='panel'||c.op==='ready'||c.op==='climb'||c.op==='open'&&run.city?.opened?.length===2))){
       follow(run,ready,()=>{const stage=cityStage(run);if(stage)load(stage)});
     }
     if(type==='rest')follow(run,ready,()=>{
       for(const id of run.options)if(run.map[id].type==='boss')destination(run,run.map[id]);
     });
     return;
   }
   if(run.phase==='betweenBosses'){
     if(!saveData())batch(battleFiles(run,run.secondBoss));
     return;
   }
   if(['reward','won','lost'].includes(run.phase)){
     load(world(run,run.sector>1?'map':'battle'),'high');
     if(run.phase==='won'&&run.sector===3)batch(['finale/sky.webp','finale/cut.webp'],'high');
     return;
   }
   if(run.phase==='battle'){
     // On resume the map has not warmed these files. Defer effects until the
     // visible combatants are decoded, even if the city was already cached.
     const files=(run.foe.kind==='boss'||run.city?.fighting||run.sea?.fighting||run.zen?.fighting)&&run.turn===1?battleFiles(run,run.stage):[world(run,'battle')];
     if(run.foe.broadcast||run.foe.mutation)files.push(...battleFiles(run,run.stage));
     else if(run.foe.rail){for(const e of run.enemies)if(e.hp)files.push('railway/'+e.railRole+'.webp')}
     else if(run.lineup)for(const e of run.enemies)if(e.hp)files.push(memberArt(e));
     if(run.key==='chain')files.push('fighters.png');
     else if(!run.elias&&!run.jeff)files.push(...combatants(run));
     if(run.alcor?.fire)files.push('aurora-fire.png');
     const ready=run.first?firstBattle(run,'high'):batch(files,'high');
     if(run.foe.kind==='boss')follow(run,ready,()=>nextArt(run));
     if(run.foe.city&&run.turn===1)follow(run,ready,()=>{
       const poses=Object.values(cityPoses[run.stage]);
       if(run.stage==='boxer')poses.push('boxer-down');
       batch(poses.map(key=>'events/s1-'+key+'.webp'));
     });
     if(!motion)return;
     // The first picture may be needed as soon as the hand is interactive.
     // Keep the large effects and backgrounds behind the visible combatants.
     if(run.alcor&&!matchMedia('(prefers-reduced-motion: reduce)').matches)
       batch(alcorStyle.portraitFiles(run.hand||[]),'high');
     ready.then(()=>{
       if(game!==run||run.phase!=='battle'||!motion)return;
       prepareActor(run);
       // Only this seat needs to anticipate unlocks and cinematic assets.
       // Warm teammates' field poses without traversing their full decks.
       if(run.coop&&!saveData())for(const ally of window.online?.allies||[]){
         if(ally.key!==run.key)prepare(ally.key);
         // A teammate may play a throw before the local seat has drawn one.
       }
       if(!saveData()){
         if(!run.first||run.turn>1||run.hp<=run.max/2)defeatFX.preload(run.key);
         if(run.elias&&!run.elias.severed&&(!run.first||run.turn>1||run.elias.strength>0)){
           const {stage}=eliasUI.growth(run.elias.strength);
           if(stage<5)prepare('elias'+(stage+1));
         }
       }
     });
   }
 }
 // Preserve the 1280-unit stage even on tall phones. Keep a pixel budget for
 // translucent layers that are cleared and composited on every frame.
 function sizeEffect(canvas,rect,height,limit=1){
   const density=rect.width*(globalThis.devicePixelRatio||1)/1280;
   const ratio=Math.min(limit,Math.max(.625,density),Math.sqrt(1600000/(1280*height)));
   canvas.width=Math.round(1280*ratio);
   canvas.height=Math.round(height*ratio);
   canvas.fxHeight=height;
   return ratio;
 }
 // Overlays whose coordinates are in CSS pixels share the same bound as
 // the 1280-unit battle surface. Keep the geometry independent of DPR.
 function overlayScale(w,h){
   return Math.min(globalThis.devicePixelRatio||1,2,1440/w,Math.sqrt(1280000/(w*h)));
 }
 return {sizeEffect,overlayScale,register,upcoming,source:element,background,scene,card,portrait,foe,boss,world,cityStage,eventPicture,title,select,firstBattle,resumeBoss,load,image,texture,snapshot,warm,destination,follow};
})();

// A cold GPU can spend more than a frame compiling each combination of
// clips, masks and gradients. Rasterize the small, static combinations in
// software at the display's own density. The browser retains the result and
// schedules another paint only when its HTML, images or styles have changed.
// Transforms and fades still run on their original compositor layers.
const battlePaint=(()=>{
 // Keep all decorations in CSS/SVG on touch devices. Even a noninteractive
 // drawable canvas can stall compositing during hand and chain updates.
 const touch=globalThis.navigator?.maxTouchPoints>0||globalThis.matchMedia?.('(any-pointer: coarse)')?.matches;
 const supported=!touch&&typeof ResizeObserver==='function'&&
   typeof globalThis.HTMLCanvasElement?.prototype?.requestPaint==='function'&&
   typeof globalThis.CanvasRenderingContext2D?.prototype?.drawElementImage==='function';
 // Warm the native compositor after the opening art has decoded. A small
 // sample uses the same CSS and URLs as the live layers. No game state,
 // interactive controls or extra copies of the bitmaps are needed.
 const primed=new Set();
 let priming;
 function finish(){priming?.stop()}
 function prime(run){
   if(!touch||!motion||document.hidden||navigator.connection?.saveData||priming?.run===run||
      matchMedia('(prefers-reduced-motion: reduce), (forced-colors: active)').matches)return;
   finish();
   const key=run.key,parts=[];
   const add=(name,markup)=>{if(!primed.has(name))parts.push({name,markup})};
   const fighters=battleArt.source('fighters.png');
   add('hand','<i class="miniFrame framed attack basic"><i class="art" style="background-image:url('+fighters+')"></i><i class="cost">1</i></i>');
   add('field','<i class="prepFoe" style="background-image:url('+fighters+')"></i><i class="plate">HP<i class="health"><i></i></i></i>');
   add('guard','<i class="miniFrame framed skill basic"><i class="art" style="background-image:url('+fighters+')"></i><i class="sigil"></i><i class="cost">2</i></i>');
   if(key==='queen'){
     add('halo','<i class="rqHalo"></i><i class="rqChair"></i>');
     add('swords','<i class="rqSword white"></i><i class="rqSword black"></i>');
     if(run.queenRules==='forge')add('bud','<i class="qfRose"><i class="qfBud"></i></i>');
   }else if(key==='steam'){
     add('jet','<i class="stJet" data-st-trigger="block"></i><i class="stIgnition" data-st-trigger="block"></i>');
     add('brass','<i class="stReuse" data-st-trigger="block"><i class="elVeil"></i><i class="elGift">1</i></i>');
     add('armor','<i class="stRest" style="background-image:url('+battleArt.source('steam/battle.webp')+')"></i>');
     add('core','<i class="stHeart"></i><i class="stBlast"></i><i class="stPipe"></i>');
   }else if(key==='sumire'){
     add('chips','<i class="bjFace">A</i><i class="bjCertScore">21</i>');
     add('bet','<i class="bjCertArc"></i><i class="bjCertSweep"></i>');
   }
   if(!parts.length)return;
   const box=document.createElement('div'),panel=document.createElement('div');
   box.className='combatPrep';
   box.setAttribute('aria-hidden','true');
   box.inert=true;
   box.append(panel);
   let frame,timer;
   function stop(){
     cancelAnimationFrame(frame);
     clearTimeout(timer);
     box.remove();
     document.removeEventListener('visibilitychange',stop);
     document.removeEventListener('pointerdown',stop,true);
     if(priming?.stop===stop)priming=null;
   }
   function active(){
     return game===run&&motion&&!document.hidden&&!navigator.connection?.saveData&&
       (run.phase==='alice'||run.phase==='aliceCards'||run.phase==='map');
   }
   // Submit one layer, then leave the next frame to input and navigation.
   // Slow paints naturally space the next job out. Never wait for these
   // passes in the battle, the travel timer or a co-op command.
   function paint(){
     if(!active())return stop();
     const {name,markup}=parts.shift();
     panel.innerHTML=markup;
     if(!box.isConnected)document.body.prepend(box);
     const started=performance.now();
     frame=requestAnimationFrame(()=>{
       if(!active())return stop();
       primed.add(name);
       if(!parts.length)return stop();
       const pause=Math.min(180,Math.max(42,performance.now()-started));
       timer=setTimeout(()=>{frame=requestAnimationFrame(paint)},pause);
     });
   }
   priming={run,stop};
   document.addEventListener('visibilitychange',stop);
   document.addEventListener('pointerdown',stop,{capture:true,passive:true});
   frame=requestAnimationFrame(paint);
 }
 function layer(host,name,bleed,fill){
   if(!supported||!host)return;
   const canvas=document.createElement('canvas');
   canvas.setAttribute('content','drawable');
   if(canvas.content!=='drawable'||!('onpaint' in canvas))return;
   canvas.className='battlePaint '+name;
   canvas.setAttribute('aria-hidden','true');
   canvas.style.setProperty('--bleed',bleed);
   const box=document.createElement('div');
   box.setAttribute('drawable','');
   canvas.append(box);
   let observer;
   function restore(){
     observer?.disconnect();
     canvas.onpaint=canvas.oncontextlost=null;
     if(fill&&fill.parentNode===box)canvas.replaceWith(fill);
     else canvas.remove();
   }
   try{
     const ctx=canvas.getContext('2d',{willReadFrequently:true});
     if(!ctx)return;
     observer=new ResizeObserver(([entry])=>{
       if(!canvas.isConnected){observer.disconnect();return}
       // Device-pixel boxes can report the host screen's pixel count under
       // mobile emulation. Never allocate below the page's effective DPR.
       const size=entry.devicePixelContentBoxSize?.[0];
       // The emblems rotate on the cards and enlarge on focus.
       const density=name==='stPaint'?Math.max(2,devicePixelRatio):
         devicePixelRatio*(name==='rqEmblemPaint'||name==='yaDialPaint'?1.5:1);
       const w=Math.max(size?.inlineSize||0,Math.round(entry.contentRect.width*density));
       const h=Math.max(size?.blockSize||0,Math.round(entry.contentRect.height*density));
       if(!w||!h)return;
       if(canvas.width!==w)canvas.width=w;
       if(canvas.height!==h)canvas.height=h;
     });
     canvas.oncontextlost=restore;
     canvas.onpaint=()=>{
       if(!canvas.isConnected)return;
       try{
         ctx.clearRect(0,0,canvas.width,canvas.height);
         ctx.drawElementImage(box,0,0);
       }catch{restore()}
     };
     const device=typeof ResizeObserverEntry==='function'&&'devicePixelContentBoxSize' in ResizeObserverEntry.prototype;
     observer.observe(canvas,{box:device?'device-pixel-content-box':'content-box'});
     host.append(canvas);
     if(fill)box.append(fill);
     return box;
   }catch{restore()}
 }

 // Yato's nine stones share a complex set of SVG gradients. Leave the
 // animated glints and the open eye on their original timeline.
 function dial(stage){
   if(!supported)return;
   const svg=stage.querySelector('.yaGauge>svg');
   if(!svg||svg.querySelector('.yaSheen,.yaIris'))return;
   const holder=document.createElement('span');
   holder.className='yaDial';
   svg.replaceWith(holder);
   holder.append(svg);
   if(!layer(holder,'yaDialPaint','20px',svg))holder.replaceWith(svg);
 }
 function setup(stage,key){
   if(!supported||!stage)return;
   if(key==='yato')dial(stage);
   if(key==='queen'&&!stage.closest('.still')){
     // Only the decoration moves. Text, controls and term targets keep
     // their native rendering and hit areas, including in landscape.
     for(const el of stage.querySelectorAll('.rqHalo'))layer(el,'rqHaloPaint','1px');
     for(const el of stage.querySelectorAll('.hand .rqWrit,.rqBar .rqCrest'))layer(el,'rqEmblemPaint','1.5em');
     for(const el of stage.querySelectorAll('.rqPair .rqJudge,.rqLimit'))layer(el,'rqDetailPaint','0px');
     layer(stage.querySelector('.rqGem'),'rqGemPaint','1em')?.append(document.createElement('div'));
     layer(stage.querySelector('.rqGauge'),'rqDialPaint','2.5em');
     layer(stage.querySelector('.rqBar .rq-revoke'),'rqMetalPaint','0px');
   }
   if(key==='concert'){
     for(const card of stage.querySelectorAll('.hand .lcCard.basic.framed:not(.stopActive)')){
       layer(card,'framePaint','14px');
       if(!card.classList.contains('lcIntro'))layer(card.querySelector('.cost'),'costPaint','13px');
     }
   }
 }
 function glow(el){
   layer(el,'glowPaint','2.5em',el.firstChild);
 }
 function shield(el){
   const box=layer(el,'shieldPaint','2.5em');
   if(box)box.append(document.createElement('div'));
 }
 // Each link rotates the same static gear and stretches two light trails.
 // Leave their clocks, transforms and trigger colours on the original nodes.
 function brass(el){
   const box=layer(el,'stPaint','2cqw');
   if(box)box.append(document.createElement('div'));
 }
 return {prime,finish,setup,glow,shield,dial,brass};
})();

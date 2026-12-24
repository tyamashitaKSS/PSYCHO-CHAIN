'use strict';
// File names here identify the original artwork. CSS, SVG and the preloader
// must all request the same WebP URL for the browser to share a download.
const battleArt=(()=>{
 const root='assets/images/';
 const inUse=new Map(),originals=new Set(),sheets=new Map(),elements=new Map();
 const saveData=()=>navigator.connection?.saveData;
 const name=file=>file.replace(/\.\w+$/,'');
 const variable=file=>'--art-'+name(file).replaceAll('/','-');
 const original=file=>root+(file==='elias/starter.webp'?'elias/cards-atlas.webp':file.replace(/^thumb\//,''));
 const narrow=matchMedia('(max-width:700px)').matches;
 // Use the transfer the browser just made, not a guessed network speed.
 // Keep the choice stable across resizes so a rotation cannot reload a scene.
 const [titleEntry]=performance.getEntriesByName(new URL(root+'web/title.webp',document.baseURI).href);
 const slow=titleEntry?.transferSize>0&&titleEntry.duration>650&&
   titleEntry.transferSize/titleEntry.duration<550;
 const compact=narrow||saveData()||slow||matchMedia('(pointer:coarse) and (max-width:1100px)').matches||
   ['slow-2g','2g','3g'].includes(navigator.connection?.effectiveType);
 function reduced(file){
   if(file==='title.png')return narrow;
   return compact&&(small.has(file)||/^(?:select-|foes-|elite-|final-|finale\/|rare-|shared-(?!relic))/.test(file));
 }
 function source(file){
   if(originals.has(file))return original(file);
   return root+'web/'+(reduced(file)?'small/':'')+name(file)+'.webp';
 }
 function element(file){
   const src=source(file);
   if(!originals.has(file))elements.set(src,file);
   return src;
 }
 const background=(file,prefix='')=>'var('+variable(file)+',url('+prefix+source(file)+'))';
 const afterPaint=fn=>requestAnimationFrame(()=>requestAnimationFrame(fn));
 const gifts='awakening/gifts.webp';
 const fighters={
   chain:[],blood:['heroes.png','heart.png'],ice:['heroes.png'],
   eye:['yato-fixed.png','yato-dragons.png','yato-eye-anime.png'],
   alcor:['aurora-sword.png'],kanade:['kanade-idle.png'],
   jeff:['jeff/normal.png','jeff/03-athena.png'],violette:['violette-right.png'],
   elias:['elias/battle/E11.webp','elias/battle/M11.webp']
 };
 const decks={
   chain:['deck-chain1.jpg','cards.png'],blood:['deck-blood1.jpg','deck-mixed.jpg'],
   ice:['deck-ice1.jpg'],eye:['deck-eye1.jpg'],
   alcor:['deck-alcor-blade.png','deck-alcor-support.png'],kanade:['deck-kanade1.jpg'],
   jeff:['jeff/basic.png','jeff/relics.png'],elias:['elias/starter.webp'],
   violette:[0,1,2,3,54,55].map(id=>'violette/cards/vt'+id+'.png')
 };
 // Only sheets with a compact derivative belong here. Keep the full grid at
 // both sizes so the same crop works for the map, the battle and the journal.
 const small=new Set(['city.png','city-map.png','alice-opening.png',gifts,'kanade.png','fighters.png','elias/cards-atlas.webp',
   'venues.png','private-room.png','reizei.png','awakening/itome.png','awakening/amane.png',
   'awakening/kuon.webp','awakening/kuze.webp','gaius.png','gaius-stances.png','no09.png',
   'sector-3-boss-forms.png','sector-3-forms.png','levia-brood.png','solar-wings.png',
   'hounds.png','witch-mirrors.png','serpent-heads.png','eden-eclipse.png','arbiter-wings.png',
   'deck-defense.png','deck-alcor-fire.png','chain-ice.png','yato-arts.png','ascension.png','skills.png',
   'deck-kanade.jpg','jeff/uncommon.png','jeff/rare.png','jeff/divine.png',
   ...['kuon-encounter','faceoff','kuon1','kuon2','kuon3','kuon3ten','kuon-revival','kuon-ten','ten','blade-lock','jeff-solo'].map(k=>'jeff/'+k+'.png'),
   ...Object.values(decks).flat().filter(file=>!file.startsWith('violette/')),
   ...['blood','eye','alcor','kanade','violette','elias'].flatMap(key=>fighters[key])]);
 for(const group of ['chain','eye','blood','ice','kanade'])small.add('deck-'+group+'2.jpg');
 for(const key of ['chain','eye','blood','ice','kanade','alcor']){
   for(let i=0;i<3;i++)small.add('awakening/'+key+i+'.webp');
 }
 for(const sector of [2,3])for(const room of ['map','battle'])small.add('sector-'+sector+'-'+room+'.png');
 small.delete('heart.png');
 small.delete('yato-eye-anime.png');
 function scene(file,prefix=''){
   load(file,'auto');
   return background(file,prefix);
 }
 // Keep the atlas positions from the card editor, including layered weapon art.
 function card(style){
   return style.replace(/url\((\.\.\/)?assets\/images\/([-\w/.]+\.(?:png|jpg|webp))\)/g,(url,prefix,file)=>{
     // The three single-panel concert cards are already small WebPs.
     if(file.startsWith('kanade-'))return url;
     return scene(file,prefix);
   });
 }
 function portrait(key){
   return key==='kanade'?'kanade.png':'select-'+(key==='jeff'?'jeff-lightning':key)+'.png';
 }
 function foe(id){
   if(id==='kuon')return 'jeff/kuon1.png';
   if(id<5)return 'fighters.png';
   if(id===17)return 'gaius.png';
   if(id<18)return 'foes-'+(id<11?0:1)+'.png';
   if(id<44)return 'foes-'+(2+Math.floor((id-18)/6))+'.png';
   if(id<50)return 'elite-'+['arbiter','guardian','guilty','order','maria','rage'][id-44]+'.png';
   return 'final-'+['eden','justice','infinity','genesis'][id-50]+'.webp';
 }
 const boss=id=>'thumb/'+foe(id);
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
 const pixelBudget=compact?10e6:28e6;
 let pixels=0;
 function remember(file,item){
   if(sheets.has(file)||inUse.get(file)!==item)return;
   item.pixels=item.image.naturalWidth*item.image.naturalHeight;
   pixels+=item.pixels;
   if(pixels<=pixelBudget)return;
   for(const [key,old] of inUse){
     if(!old.pixels)continue;
     inUse.delete(key);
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
     if(!sheets.has(file)){
       inUse.delete(file);
       inUse.set(file,cached);
     }
     return cached.ready;
   }
   const image=sheets.get(file)?.image||new Image();
   const ready=new Promise(resolve=>{
     image.decoding='async';
     image.fetchPriority=priority;
     image.onload=()=>{
       image.onload=image.onerror=null;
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
     if(reduced(file))setBackground(file,image.src);
   });
   const item={image,ready};
   inUse.set(file,item);
   ready.then(()=>remember(file,item));
   return ready;
 }
 // Canvas effects need the same image object, including a possible fallback.
 function image(file){
   load(file);
   return inUse.get(file).image;
 }
 const batch=(files,priority)=>Promise.all(files.map(file=>load(file,priority)));
 function register(keys,image,file,hasCompact=true){
   if(hasCompact)small.add(file);
   sheets.set(file,{keys,image});
 }
 register(['kanade'],new Image(),'kanade-cut.png');
 register(['alcor'],new Image(),'alcor-cut.png');
 register(['kanade-together'],new Image(),'kanade-moves.png');
 for(const pose of ['fire','finish','trail'])register(['alcor-fire'],new Image(),'aurora-'+pose+'.png');
 function prepare(key){
   for(const [file,{keys,image}] of sheets){
     if(keys.includes(key)&&!image.src)load(file);
   }
 }
 function prepareActor(actor){
   prepare(actor.key);
   if(actor.alcor?.fire)prepare('alcor-fire');
   if(actor.duet&&(!actor.first||actor.turn>1))prepare('kanade-together');
 }
 function title(){
   load('title.png','high').then(()=>afterPaint(()=>{
     // On phones and slow links, keep bandwidth available for "Continue".
     if(!saveData()&&main.querySelector('.title')&&
        !(compact&&main.querySelector('[data-do="resume"]')))roster();
   }));
 }
 function roster(){
   // Prioritize tiny scene previews so a quick skip never needs a blank backdrop.
   if(!saveData())for(const scene of ['city','alice-opening','city-map']){
     load('preview/'+scene+'.png','high');
   }
   return batch(['city.png',...Object.keys(heroes).map(k=>'thumb/'+portrait(k)),portrait('chain')]);
 }
 function select(key){
   load(portrait(key),'high');
   roster();
   if(!saveData())load('alice-opening.png');
 }
 function firstBattle(run,priority='low'){
   const files=['city.png','fighters.png',...fighters[run.key],...decks[run.key]];
   if(run.deck.some(id=>['bookmark','paperCastle','goldenKey'].includes(id)))files.push('shared-relic.png');
   if(window.online?.duo)for(const ally of online.allies)files.push(...fighters[ally.key]);
   return batch(files,priority);
 }
 function warmBattle(run){
   firstBattle(run).then(()=>{
     if(game===run&&motion&&['alice','aliceCards','map'].includes(run.phase))prepare(run.key);
   });
 }
 function world(run,room){
   if(run.sector>1)return 'sector-'+run.sector+'-'+room+'.png';
   return room==='map'?'city-map.png':'city.png';
 }
 function map(run,priority){
   return batch([world(run,'map'),boss(run.map.at(-1).stage)],priority);
 }
 function roomFiles(run,type){
   switch(type){
     case 'event':return ['venues.png','awakening/incidents.webp'];
     case 'rest':return run.sector>1?[]:['venues.png'];
     case 'shop':return run.sector>1?['reizei.png']:['private-room.png','reizei.png'];
     case 'treasure':return ['city-map.png'];
     default:return [];
   }
 }
 function battleFiles(run,id){
   const spec=encounters[id];
   // Opening sprites can differ from the portrait shown on the map.
   const body=({10:'hounds.png',17:'gaius-stances.png',27:'serpent-heads.png',28:'no09.png'})[id]||foe(id);
   const files=[world(run,'battle'),body];
   if(id===15)files.push('solar-wings.png');
   if(id===32)files.push('levia-brood.png');
   if(id===44)files.push('arbiter-wings.png');
   else for(const name of spec.devices||[]){
     const device=sectorArt.file(name);
     if(device)files.push(device);
   }
   return files;
 }
 function destination(run,node,priority='low'){
   if(!node)return;
   // An event can still resolve as an ambush or a shop. In data-saving mode
   // wait for visit() to resolve it before requesting any artwork.
   if(node.type==='event'&&saveData())return;
   const files=node.stage==null?roomFiles(run,node.type):battleFiles(run,node.stage);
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
   if(run.foe.rematch){
     const form=run.enemies[0].form;
     if(form<3)load('jeff/kuon'+(form+1)+'.png');
     else if(motion)batch(['jeff/kuon3ten.png','jeff/ten.png','jeff/kuon-ten.png']);
     if(motion&&!run.enemies[0].partner)load('jeff/kuon-revival.png');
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
     if(type!=='treasure'&&(type!=='shop'||run.sector>1))files.push(world(run,'map'));
     const ready=batch(files,'high');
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
     const files=run.foe.kind==='boss'&&run.turn===1?battleFiles(run,run.stage):[world(run,'battle')];
     if(run.key==='chain')files.push('fighters.png');
     else if(!run.elias&&!run.jeff)files.push(...fighters[run.key]);
     if(run.alcor?.fire)files.push('aurora-fire.png');
     const ready=run.first?firstBattle(run,'high'):batch(files,'high');
     if(run.foe.kind==='boss')follow(run,ready,()=>nextArt(run));
     if(!motion)return;
     ready.then(()=>{
       if(game!==run||run.phase!=='battle'||!motion)return;
       prepareActor(run);
       if(window.online?.duo)for(const ally of online.allies)prepareActor(ally);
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
 return {register,upcoming,source:element,background,scene,card,portrait,foe,boss,title,select,firstBattle,load,image,destination,follow};
})();

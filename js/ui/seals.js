'use strict';
const seals=(()=>{
 // Stable IDs in sheet order. Changing a card's tier or display name keeps its art.
 const sheets={
   chain1:`
     hit guard barricade car sign
     pole box iron tight repel
     reverse wall release unlock quake
     chain_念動弾 chain_散弾念波 chain_瓦礫拾い chain_鉄鎖打ち chain_封鎖線
     chain_鎖の繭 chain_破片の盾 chain_波動返し chain_路面剥離 chain_標識乱舞`,
   chain2:`
     chain_牽引 chain_締結 chain_車列遮断 chain_解放衝撃 chain_鎖の一閃
     bind big lift power jail
     double echo armor perfect chain_廃材圧縮
     chain_共振破砕 chain_断層隆起 chain_鎖の共振壁 chain_過剰出力 chain_暴走車列
     chain_瓦礫の雨 chain_念動解体 chain_磁力反転 chain_電磁網`,
   blood1:`
     claw skin clot scent harden
     bite rash rush rend hunt
     blood_赤拳 blood_双爪 blood_獣の突撃 blood_採血 blood_血の棘
     blood_引き裂き blood_血の鞭 blood_骨鎧 blood_血管強化 blood_反動蹴り
     blood_反撃態勢 blood_血塗れの拳 blood_追い打ち blood_獣の息吹 blood_傷の共鳴`,
   blood2:`
     blood_血爪の構え blood_怒れる獣 blood_赤い盾 blood_鮮血の牙 blood_穿孔
     cut thorn rage burst roar
     instinct fury blood_紅の代償 blood_結晶装甲 blood_裂傷爆発
     blood_生命転換 blood_血の沸騰 blood_野性解放 blood_報復の檻 blood_血染めの月
     blood_反射神経 blood_狩人の刻印 blood_赤い奔流 blood_血の槍 blood_剛腕`,
   ice1:`
     frost icewall lance grow future
     sleet winter pierce snow ice_冬至
     ice_氷刃 ice_霜の鎧 ice_氷雨の矢 ice_氷晶採取 ice_冷却
     ice_結晶化 ice_雪崩 ice_針の雨 ice_氷河の壁 ice_秒針
     ice_底冷え ice_雪隠れ ice_寒波 ice_時の楔 ice_霜柱`,
   ice2:`
     ice_反転時計 ice_透氷 ice_吹雪の欠片 ice_氷杭 ice_時の重み
     spawn chill merge borrow compress
     repeat shatter ice_凍土形成 ice_白夜 ice_氷結連鎖
     ice_氷牢 ice_加速結晶 ice_星落とし ice_蒼月の槍 ice_霜の残像
     ice_時差 ice_早送り ice_氷の棺 ice_時間断裂 ice_氷河落とし`,
   eye1:`
     slash sheath palm drawblade dodge
     breakdown sweep kick flash flurry
     shadow meditate eye_縦一文字 eye_裏拳 eye_踏み込み
     eye_息吹 eye_下段払い eye_虎爪 eye_気配断ち eye_霞斬り
     eye_斬り上げ eye_肩打ち eye_心眼 eye_受け流し eye_月影`,
   eye2:`
     eye_残心 eye_金剛掌 eye_鞘打ち eye_横薙ぎ eye_堅守
     eye_流転 vital dual dance see
     tempest eye_鳳凰脚 eye_神速抜刀 eye_燕返し eye_明鏡止水
     eye_先の先 eye_影分身 eye_剣の雨 eye_二段突き eye_秘孔
     eye_双月 eye_気合溜め eye_死角突き eye_霧隠れ riposte`,
   mixed:`
     focus chain_瞬撃鎖槍 chain_守勢鎖槍 chain_追撃鎖槍
     chain_鎖槍展開 chain_鉄壁鎖槍 chain_連鎖起動 blood_strike
     ice_時間逆行 ice_氷鏡の盾 ice_逆行斬 ice_記憶の凍結
     ice_過去への一撃 ice_氷晶再構築 ice_時空障壁 ice_shatterDraw
     ice_timeFlow eye_月影の守り eye_日輪斬 eye_影縫い・月蝕
     eye_陽炎 eye_月下流水 eye_日月交代 eye_静寂の構え
     eye_烈陽一閃 eye_宵闇の刃 eye_日輪の盾 eye_陰陽転換`
 };
 const panels=new Map();
 for(const [sheet,ids] of Object.entries(sheets)){
   const [cols,rows]=sheet==='mixed'?[4,7]:[5,5];
   ids.trim().split(/\s+/).forEach((id,i)=>panels.set(id,{sheet,cols,rows,x:i%cols,y:Math.floor(i/cols)}));
 }
 // Reuse the retired Winter Solstice panel without changing its old save entry.
 panels.set('ice_極低温',panels.get('ice_冬至'));
 // Keep both card variants on the same panel. Row edges follow the artwork.
 function sharedSheet(sheet,cols,edges,ids){
   ids.trim().split(/\s+/).forEach((id,i)=>{
     const row=Math.floor(i/cols);
     panels.set(id,{sheet,cols,x:i%cols,top:edges[row],bottom:edges[row+1],height:edges.at(-1)});
   });
 }
 sharedSheet('uncommon',3,[0,274,547,821,1094,1368],`
   shared_衝撃波 shared_破城撃 shared_弱点分析
   shared_詰めの一手 shared_残響弾 shared_緊急障壁
   shared_非常用電源 shared_妨害工作 shared_予備弾倉
   shared_記憶の栞 shared_損切り shared_時限装甲
   shared_危機察知 shared_戦闘学習 shared_二の矢`);
 sharedSheet('rare',3,[0,353,683,1060],`
   shared_零距離射撃 shared_攻防一体 shared_連鎖起爆
   shared_限界超越 shared_絶対防衛 shared_最適解
   shared_白紙撤回 shared_覚醒 shared_臨界点`);
 sharedSheet('relic',2,[0,530,1060],'shared_保険契約 bookmark paperCastle goldenKey');
 // Single-shot replacement; leave the other eight rare panels untouched.
 sharedSheet('uncommonExile',1,[0,749,1499],'shared_運命の引き直し shared_再生装甲');
 sharedSheet('starlight',1,[0,1024],'shared_星の導き');
 sharedSheet('wheel',1,[0,746,1499],'shared_運命の輪 selection');
 sharedSheet('rareShield',1,[0,1024],'shared_熔炉の盾');
 sharedSheet('pointblank',1,[0,1060],'shared_零距離射撃');
 function panelArt(panel,thumbnail,file){
   const {cols,x,top,bottom,height}=panel;
   // The visible frame spans 2–75% vertically. Center the image with a small bleed.
   const scale=(thumbnail?103:77)/(bottom-top);
   const width=cols*102,h=height*scale;
   const left=((x+.5)*102-50)*100/(width-100);
   const y=((top+bottom)*scale/2-(thumbnail?50:38.5))*100/(h-100);
   return `background-image:url(assets/images/${file});background-size:${width}% ${h}%;background-position:${left}% ${y}%`;
 }
 // Reading order of cards-atlas. The art layer is 150 x 140 but the rim only
 // shows its top 150 x 108. Size a single axis to keep the original 25:18 ratio.
 const eliasCells=new Map(`
   el0 el1 el2 el3 el4 el35
   el15 el16 el5 el7 el6 el13
   el21 el24 el26 el31 el32 el33
   el34 el39 el40 el41 el42 el51
   el10 el11 el17 el30 el23 el25
   el27 el28 el20 el8 el36 el37
   el43 el22 el45 el46 el48 el14
   el52 el18 el19 el44 el12 el29
   el49 el38 el47 el50 el9 el53
   el54 el55 el56 elSoul NECROMANCY amane_el0
 `.trim().split(/\s+/).map((id,i)=>[id,i]));
 function cardGrid(sheet,cols,rows,cell,thumbnail){
   const w=thumbnail?108:150,h=thumbnail?108:140;
   const width=cols*150,height=rows*108;
   const x=width===w?0:(cell%cols*150+(150-w)/2)/(width-w)*100;
   const y=rows===1?0:Math.floor(cell/cols)*108/(height-h)*100;
   // The mobile hand, shop and popover normally override the layer's height.
   // Their crops can differ, but the atlas origin must always use the rim's geometry.
   const layer=thumbnail?'':';aspect-ratio:150/140;height:auto;max-height:none';
   return 'background:url(assets/images/'+sheet+'.webp) '+x+'% '+y+'% / '+width/w*100+'% auto no-repeat'+layer;
 }
 function eliasPanel(id,thumbnail){
   const cell=eliasCells.get(id);
   // The starter strip is the first row at the same relative scale and origin.
   const sheet=cell<6&&typeof battleArt!=='undefined'?'starter':'cards-atlas';
   return cardGrid('elias/'+sheet,6,10,cell,thumbnail);
 }
 // Forged cards and older Queen cards can share a starter's art number.
 // The new strips are keyed by printed ID, in left-to-right order.
 const basicRows={
   queen:['qfB01','qfB02','qfB03','qfB07','qfB08'],
   concert:['lcB01','lcB02','lcB03','lcB04','lcB05','lcB06'],
   steam:['stBolt','stCloth']
 };
 function basicArt(c,thumbnail){
   const id=c.base||c.id;
   const row=basicRows[c.owner],cell=row?.indexOf(c.liveSong?id.replace(/^ls/,'lc'):id);
   if(cell>=0){
     const folder=c.owner==='concert'&&typeof battleArt!=='undefined'?'':'web/';
     const sheet=c.owner==='queen'?'queen/rose-basics':folder+c.owner+'/basics';
     return cardGrid(sheet,row.length,1,cell,thumbnail)+(c.owner==='queen'?';--rq-ratio:'+150/108:'');
   }
   if(!['koga','yato','sumire'].includes(c.owner)||id.startsWith('amane_'))return;
   // Yato's two-sided cards share an ID but have different illustrations.
   const file=c.owner==='sumire'?'sumire/cards/card-'+c.artIndex:c.owner+'/card-'+c.art;
   const folder=typeof battleArt==='undefined'?'web/':'';
   return cardGrid(folder+file,1,1,0,thumbnail);
 }
 function queenArt(c){
   if(c.sword)return 'background:url(assets/images/queen/'+c.sword+'.webp) center 37% / cover no-repeat';
   if(c.qf&&(c.code==='B06'||c.code==='B07'))return 'background:url(assets/images/queen/gaze.webp) center / cover no-repeat';
   if(c.qf&&c.code==='U21')return 'background:url(assets/images/queen/everbloom.webp) center / cover no-repeat;--rq-ratio:1.42';
   if(c.qf&&(c.cell!=null||['B01','B02','B08'].includes(c.code))){
     const starter=c.rarity==='basic',rare=c.rarity==='rare';
     const sheet=starter?'starters':rare?'rares':c.rarity+'s';
     const cols=starter?2:rare?4:5,rows=starter?2:rare?3:4;
     const at=starter?(c.id.startsWith('amane_')?3:{B01:0,B02:1,B08:2}[c.code]):c.cell;
     const pos=(i,n)=>100*(i+.016)/(n-.968);
     return 'background:url(assets/images/queen/rose-'+sheet+'.webp) '+pos(at%cols,cols)+'% '+pos(Math.floor(at/cols),rows)+'% / '+
       (100*cols/.968)+'% '+(100*rows/.968)+'% no-repeat;--rq-ratio:'+(starter||rare?1:1672*rows/(941*cols));
   }
   if(c.qf&&c.code==='D05')c={...c,code:'Throne'};
   else if(c.qf&&c.order)c={...c,rarity:'special',law:c.code==='Order12'?3:6};
   if(c.code==='XIII')return 'background:url(assets/images/queen/revoke.webp) center 40% / cover no-repeat';
   const basic=c.rarity==='basic'||c.code==='Throne',law=c.law>0;
   const name=basic?'basic':law?'edicts':c.rarity;
   const cols=basic?3:law?4:5,rows=basic?2:law?3:4;
   const at=basic?(c.code==='Throne'?5:c.art):law?c.law-1:0;
   const x=basic||law?at%cols:'FAHGR'.indexOf(c.code[0]);
   const y=basic||law?Math.floor(at/cols):(Number(c.code.slice(1))-1)%4;
   // Each edict/starter cell is square. The two 5×4 sheets differ by one source pixel.
   const ratio=basic||law?1:(name==='common'?1672:1671)*rows/(941*cols);
   // A small inset hides the grid seam at noninteger zoom.
   const axis=(i,n)=>100*(i+.017)/(n-.966);
   return 'background:url(assets/images/queen/'+name+'.webp) '+axis(x,cols)+'% '+axis(y,rows)+'% / '+
     (100*cols/.966)+'% '+(100*rows/.966)+'% no-repeat;--rq-ratio:'+ratio;
 }
 // Reuse the Alcor atlases by subject. The ordinary and upgraded faces share a panel.
 function alcorPanel(sheet,tile,thumbnail){
   const cols=sheet==='rare'?8:5,row=Math.floor(tile/cols);
   const edges={fire:[0,209,411,618,827,1060],blade:[0,207,411,618,825,1060],
     support:[0,223,446,645,840,1060],rare:[0,140,280,420,560,700,840,980,1106,1249,1402]}[sheet];
   if(sheet==='rare'){
     // Square paintings fill a 150 × 108 window inside a 150 × 140 art layer.
     // Keep the atlas at its native aspect and center-crop each panel.
     const width=cols*102,height=width*1402/1122;
     const h=thumbnail?100:100*140/150;
     const x=((tile%cols+.5)*102-50)*100/(width-100);
     const center=(edges[row]+edges[row+1])/2;
     const y=(center*height/1402-(thumbnail?50:38.5*h/100))*100/(height-h);
     return `background-image:url(assets/images/deck-alcor-rare.png);background-size:${width}% auto;background-position:${x}% ${y}%`;
   }
   return panelArt({cols,x:tile%cols,top:edges[row],bottom:edges[row+1],height:edges.at(-1)},thumbnail,'deck-alcor-'+sheet+'.png');
 }
 // Each list follows the printed sheet, left to right. Temporary cards reuse
 // their parent technique, but the event version of Start has its own art.
 const rimePanels=new Map();
 function rimeSheet(sheet,cols,ids){
   const names=ids.split(' '),rows=names.length/cols;
   names.forEach((id,cell)=>rimePanels.set(id,{sheet,cols,rows,cell}));
 }
 rimeSheet('opening',5,'Start Coat Guard Lead Catch Slash Finish Silver Sweep Spare');
 rimeSheet('field',3,'Course Pommel Heave Clash Brace Ground Momentum Parry Plate');
 rimeSheet('blades',3,'Dance Vent Twin Grip Engine Polish Spiral Wave Pressure');
 rimeSheet('frost',3,'Orbit Raise Chill Shelf Trace Disarm Linger Cloud Sight');
 rimeSheet('light',3,'Extend Steel Cleave Pivot Crystal Charge Circuit Tension Step');
 rimeSheet('rare',4,'Horizon Chime Arsenal Torrent Visor Stand Canopy Stars Heart Arc Ritual Sky');
 function rimeArt(c,thumbnail){
   const id=/^amane_riStart\+?$/.test(c.raw||c.id)?'Silver':c.rime;
   const panel=rimePanels.get(id);
   if(!panel)return;
   const {sheet,cols,rows,cell}=panel;
   const folder=typeof battleArt==='undefined'?'web/':'';
   return cardGrid(folder+'alcor/cards-'+sheet,cols,rows,cell,thumbnail);
 }
 // The printed IDs stay stable across upgrades, city enchants and deck reordering.
 function art(c,thumbnail=false,damage=0){
   if(c.owner==='rime'&&!c.bossPower)return rimeArt(c,thumbnail);
   // A variant's origin also identifies its gameplay effects. Only a distinct
   // source card denotes Amane's alternate art. Keep the current battle face.
   if(c.raw)c={...c,id:c.raw,origin:c.origin===(c.base||c.raw)?undefined:c.origin};
   if(c.rarity==='basic'){
     const print=basicArt(c,thumbnail);
     if(print)return print;
   }
   if(c.reijiArt){
     const folder=typeof battleArt==='undefined'?'web/':'';
     return 'background:url(assets/images/'+folder+'reiji/'+c.reijiArt+'.webp) '+(c.reijiArt==='awaken'?'50%':'47%')+(thumbnail?' 50% / auto 100%':' 9% / auto 77%')+' no-repeat';
   }
   if(c.bossPower)return 'background:url(assets/images/boss-powers/'+(c.base||c.id)+'.png) 50% 6% / 69% auto no-repeat';
   if(c.owner==='steam'){
     // Keep the printed artwork when a starter changes tiers.
     if(c.steam&&c.art>=59)return cardGrid('web/steam/cards-memories',4,4,c.art-59,thumbnail);
     if(c.steam&&c.art>=2&&c.art<22){
       const panel=cardGrid('web/steam/cards-ink',5,4,c.art-2,thumbnail);
       // 逆巻く時計の矢印は反時計回りに見せる。文字盤に数字はない。
       return (c.base||c.id)==='stClock'?panel+';scale:-1 1':panel;
     }
     if(c.steam&&c.art>=29&&c.art<54)return cardGrid('web/steam/cards-arsenal',5,5,c.art-29,thumbnail);
     if(c.steam&&c.art>=54){
       const n=c.art-54,x=100*(n%3+.014)/2.028,y=100*(Math.floor(n/3)+.014)/1.028;
       return 'background:url(assets/images/web/steam/cards-powers.webp) '+x+'% '+y+'% / 308.4% 205.6% no-repeat';
     }
     const index=c.art,cell=index%12;
     const x=(cell%4+.018)/3.036*100,y=(Math.floor(cell/4)+.018)/2.036*100;
     return 'background:url(assets/images/web/steam/cards-'+Math.floor(index/12)+'.webp) '+x+'% '+y+'% / 415% 311.25% no-repeat';
   }
   if(c.owner==='sumire'){
     const a=c.temporary==='reserve'?'table/faces/'+({'♠':'s','♦':'d','♣':'c','♥':'h'})[c.suit]+c.rank:
       c.temporary==='token'?'table/switch-only/'+c.rank:'cards/card-'+c.artIndex;
     return 'background:url(assets/images/web/sumire/'+a+'.webp) center / '+(c.unusable?'contain':'cover')+' no-repeat';
   }
   if(c.owner==='queen')return queenArt(c);
   if(c.owner==='concert'){
     if(c.customArt||c.rarity==='common'||c.rarity==='uncommon'){
       const file=(typeof battleArt==='undefined'?'web/':'')+'concert/card-'+c.code+'.webp';
       return 'background:url(assets/images/'+file+') center / cover no-repeat';
     }
     const i=c.origin==='lcB01'||c.origin==='lsB01'?57:c.art,slot=i%16,row=Math.floor(slot/4);
     return panelArt({cols:4,x:slot%4,top:row+.015,bottom:row+.985,height:4},thumbnail,'deck-concert'+(1+Math.floor(i/16))+'.png');
   }
   if(c.owner==='koga'||c.owner==='yato'){
     const file=(typeof battleArt==='undefined'?'web/':'')+c.owner+'/card-'+c.art+'.webp';
     const center=c.owner==='yato'&&!thumbnail?'50% 32%':'center';
     return 'background:url(assets/images/'+file+') '+center+' / cover no-repeat';
   }
   const face=c.base||c.id;
   if(!c.bossPower&&eliasCells.has(face))return eliasPanel(face,thumbnail);
   if(c.owner==='violette'&&!c.bossPower){
     if(c.rarity==='legacy')return 'background:url(assets/images/violette-right.png) center 14% / cover no-repeat,#473575';
     // Use printed identities, even when a trick changes the displayed suit or rank.
     const id=c.base||c.id;
     const file=c.rarity==='generated'?(id==='vt68'?'heart-ace':
       {'♠':'spade','♣':'club','♥':'heart','♦':'diamond'}[c.vSuit]):id;
     const square=c.rarity==='generated'||['vt2','vt3','vt54','vt55','amane_vt0'].includes(id);
     const size=thumbnail?'center / cover':square?'center top / auto 77%':'center top / 100% 77%';
     return 'background:url(assets/images/violette/cards/'+file+'.png) '+size+' no-repeat,#241a35';
   }
   if(c.owner==='jeff'&&!c.bossPower){
     const names='01-zeus 02-hera 03-athena 04-apollo 05-aphrodite 06-ares 07-artemis 08-dionysus 09-hephaestus 10-hermes 11-poseidon 12-hestia 13-hades'.split(' ');
     const panel=(sheet,i,cols=4,weapon='')=>{
       const row=Math.floor(i/cols);
       // The last row of the shrine sheet is taller than the other three.
       const edges=sheet==='relics'?[0,244,487,729,1067]:[0,1,2,3,4];
       const top=edges[row],bottom=edges[row+1],height=edges[4];
       const art=panelArt({cols,x:i%cols,top,bottom,height},thumbnail,'jeff/'+sheet+'.png');
       if(!weapon)return art;
       const icon='url(assets/images/jeff/'+weapon+'.png)';
       if(thumbnail)return art.replace('background-image:','background-repeat:no-repeat;background-image:'+icon+',')
         .replace('background-size:','background-size:auto 94%,').replace('background-position:','background-position:center,');
       const angle=[1,2,3,6].includes(i)?0:42;
       return art+';--jf-icon:'+icon.replace('url(assets/','url(../assets/')+';--jf-angle:'+angle+'deg;--jf-scale:'+(angle?1.32:1);
     };
     if(c.id==='jCollect')return panel('relics',13);
     if(c.hades||c.weapon!=null||c.id==='jZeus'){
       const i=c.hades?12:c.id==='jZeus'?0:c.weapon+1;
       return panel('relics',i,4,names[i]);
     }
     if(c.origin==='jf0')return panel('relics',15);
     const n=c.n;
     if(c.megaArt||c.reproduced){
       if(n===50)return panel('relics',14);
       const slot=[0,-1,-2,-3,36,37,38,39,41,42,43,45,46,47,48,49].indexOf(n);
       if(slot>=0)return panel('divine',slot);
     }
     if(n>=36)return panel('rare',n-36);
     if(n>=16)return panel('uncommon',n-16,5);
     return panel('basic',n<=0?-n:n+3,5);
   }
   if(c.yatoArt!=null){
     const i=c.yatoArt,row=Math.floor(i/2),edges=[0,341,682,1024];
     return panelArt({cols:2,x:i%2,top:edges[row]+3,bottom:edges[row+1]-3,height:1024},
       thumbnail,'deck-yato-six.png');
   }
   if(c.bloodArt!=null){
     const i=c.bloodArt,rare=i>=4,row=Math.floor(i/2);
     return panelArt({cols:2,x:i%2,top:row+.008,bottom:row+.992,height:rare?3:2},
       thumbnail,rare?'deck-blood-beast-rare.png':'deck-blood-beast.png');
   }
   if(c.timeArt!=null){
     const row=Math.floor(c.timeArt/2),edges=[0,413,796,1298];
     return panelArt({cols:2,x:c.timeArt%2,top:edges[row]+3,bottom:edges[row+1]-3,height:1298},thumbnail,'deck-ice-time.png');
   }
   if(c.defArt===18||c.id==='dizzy'){
     return panelArt({cols:2,x:c.id==='dizzy'?1:0,top:0,bottom:1,height:1},thumbnail,'deck-core-dizzy.png');
   }
   if(c.def){
     const i=c.defArt,row=Math.floor(i/4),edges=[0,232,464,697,930,1190];
     return panelArt({cols:4,x:i%4,top:edges[row]+3,bottom:edges[row+1]-3,height:1190},thumbnail,'deck-defense.png');
   }
   if(c.origin){
     const i=['barricade','claw','lance','palm','alS-1','alF-1','kn4'].indexOf(c.origin);
     return 'background-image:url(assets/images/deck-amane.png);background-size:400% 200%;background-position:'+i%4*100/3+'% '+(i<4?0:100)+'%';
   }
   if(c.id==='sunset')return 'background:#2f0a19 url(assets/images/eden-eclipse.png) right center / 200% 100% no-repeat;';
   if(c.ailment)return 'background-image:url(assets/images/deck-ailments.png);background-size:408% 158%;background-position:'+
     (0.4+c.art%4*33.06)+'% '+(c.art<4?1:137)+'%';
   if(c.owner==='alcor'){
     const n=c.n;
     if(n===45||n===46){
       // Two 3:2 paintings stacked vertically. The card window clips the lower frame.
       const y=thumbnail?(n===45?0:100):(n===45?3:136);
       return 'background-image:url(assets/images/alcor-critical-rares.png);background-size:112% auto;background-position:50% '+y+'%';
     }
     if(n>=41&&n<=44){
       // Single-blade attacks and their flame forms have separate illustrations.
       const tile=n===41?0:n===42?(c.fire?2:1):n===43?3:c.fire?5:4;
       const row=Math.floor(tile/4);
       return panelArt({cols:4,x:tile%4,top:row+.025,bottom:row+.95,height:2},thumbnail,'deck-alcor-critical.png');
     }
     let tile,sheet;
     if(c.fused){
       const stage=Math.min(3,Math.floor(damage/30));
       return 'background-image:url(assets/images/aurora-blade.png);background-size:204% 152%;background-position:'+
         (stage%2?99:1)+'% '+(stage>=2?148:2)+'%';
     }
     if(n===14)return 'background:url(assets/images/deck-alcor-limit.png) center top / 106% 76% no-repeat';
     if(n===39||n===40)return 'background:url(assets/images/aurora-rares.png) center '+(n===39?3:146)+'% / 110% 158% no-repeat';
     if(c.id==='alAsh'){sheet='support';tile=14}
     else if(n>=31){
       sheet='rare';
       tile=(c.fire?[34,39,48,40,57]:[0,1,18,16,10,55,69,60,70,68])[n-31];
     }else if(n===-3&&!c.fire){
       // Single blade parry. Never use the crossed swords panel.
       sheet='support';tile=10;
     }else if(!c.pair){
       sheet='support';tile=n<16?n-12:n-21;
     }else{
       sheet=c.fire?'fire':'blade';tile=n<16?n+4:n;
     }
     return alcorPanel(sheet,tile,thumbnail);
   }

   if(c.owner==='kanade'){
     if(c.n===39||c.n===41||c.n===52){
       const file={39:'kanade-shadow-solo.webp',41:'kanade-blackout.webp',52:'kanade-applause.webp'}[c.n];
       const crop=thumbnail?'center / cover':c.n===41?'center bottom / 100% auto':'center 6% / 69% auto';
       return `background:url(assets/images/${file}) ${crop} no-repeat`;
     }
     if(c.n>=47&&c.n<=51){
       const index=c.n-47,row=Math.floor(index/3);
       return panelArt({cols:3,x:index%3,top:row,bottom:row+1,height:2},thumbnail,'deck-kanade-follow.png');
     }
     if(c.form!=null&&c.ultimate){
       return panelArt({cols:2,x:c.form,top:0,bottom:1,height:1},thumbnail,'deck-duetFinal.jpg');
     }
     if(c.duetArt!=null){
       const rare=c.rarity==='rare',cols=rare?2:4;
       const row=rare?0:Math.floor(c.duetArt/cols);
       return panelArt({cols,x:c.duetArt%cols,top:row,bottom:row+1,height:rare?1:3},
         thumbnail,rare?'deck-duet1.jpg':'deck-duet0.jpg');
     }
     if(c.n<5){
       const row=Math.floor(c.n/3);
       return panelArt({cols:3,x:c.n%3,top:row,bottom:row+1,height:2},thumbnail,'deck-kanade1.jpg');
     }
     // The print sheet has three rows per tier, with slightly uneven row heights.
     if(c.n>=5&&c.n<35){
       const index=c.n-5,row=Math.floor(index/5);
       const edges=[0,198,396,595,772,967,1161];
       return panelArt({cols:5,x:index%5,top:edges[row],bottom:edges[row+1],height:1161},
         thumbnail,'deck-kanade2.jpg');
     }
     if(c.rarity==='rare'&&!c.ultimate&&!thumbnail){
       // Centers in the original 1254px square atlas; the last two rows differ in height.
       const [cx,cy]=[[87,950],[265,963],[446,947],[627,932],[817,941],
         [990,933],[1167,969],[87,1114],[265,1144],[446,1146]][c.n-35];
       // The visible window is centered 38.5% down the 150×140 art layer.
       const width=c.type==='パワー'?184:172,height=width*140/150;
       const x=(cx-width/2)/(1254-width),y=(cy-.385*height)/(1254-height);
       return `background-image:url(assets/images/deck-kanade.jpg);background-size:${125400/width}% auto;background-position:${100*x}% ${100*y}%`;
     }
     const h=thumbnail?100:78;
     return `background-image:url(assets/images/deck-kanade.jpg);background-size:700% ${7*h}%;background-position:${c.n%7*100/6}% ${Math.floor(c.n/7)*100*h/(7*h-100)}%`;
   }
   const panel=panels.get(c.base||c.id);
   if(panel?.top!=null)return panelArt(panel,thumbnail,`shared-${panel.sheet}.png`);
   if(panel){
     // The frame exposes the upper 75% of .art. Leave a small bleed around it.
     const height=thumbnail?100:78;
     const {sheet,cols,rows,x,y}=panel;
     const step=100*height/(rows*height-100);
     return `background-image:url(assets/images/deck-${sheet}.jpg);background-size:${cols*100}% ${rows*height}%;background-position:${x*100/(cols-1)}% ${y*step}%`;
   }
   if(c.id==='deathPoint')return 'background:url(assets/images/yato-death-point-crimson.png) 56% 70% / 187% auto no-repeat';
   if(c.atlas!=null)return 'background-image:url(assets/images/chain-ice.png);background-size:400% 400%;background-position:'+c.atlas%4*100/3+'% '+Math.floor(c.atlas/4)*100/3+'%';
   if(c.panel!=null)return 'background-image:url(assets/images/ascension.png);background-size:300% 200%;background-position:'+c.panel%3*50+'% '+Math.floor(c.panel/3)*100+'%';
   if(c.seal!=null)return 'background-image:url(assets/images/yato-arts.png);background-size:400% 400%;background-position:'+c.seal%4*100/3+'% '+Math.floor(c.seal/4)*100/3+'%';
 }
 function blood(g,footer){
   const n=g.blood,beast=g.beast;
   return `<aside class="bloodSeal${beast?' beast':''}${n===20?' full':''}" data-value="${n}" data-spent="${g.bloodSpent||0}">
     <div data-term="血液" aria-label="血液 ${n} / 20">
     <img src="${battleArt.source('heart.png')}" alt="血液" style="--light:${n===0 ? .44 : n<10 ? .9 : 1.26}"><strong>${n}</strong></div>
     <footer>${footer??(beast?'<b>◈ 獣化中</b>':'')}</footer></aside>`;
 }
 function stanceValue(n){
   return Math.max(0,Math.min(combatRules.stanceLimit,n));
 }
 function half(key,value){
   const n=stanceValue(value);
   const dark=key==='yin',name=dark?'陰':'陽';
   const ticks=Array.from({length:combatRules.stanceLimit},(_,i)=>'<i data-step="'+(i+1)+'" class="'+(i<n?'lit':'')+'" style="--deg:'+((dark?-1:1)*(180-(i+.5)*180/combatRules.stanceLimit))+'deg"></i>').join('');
   return `<div class="half ${key} level${[0,1,3,5,7,9,10].filter(k=>n*10/combatRules.stanceLimit>=k).length}" data-value="${n}" data-term="${name}の構え">
     <span class="crest"></span><span class="orb">${dark?'☾':'☀'}</span>${ticks}
     <b>${name} ${n}</b></div>`;
 }
 function eye(g){
   const badges=[g.counter?'抜刀反撃 '+g.counter:'',g.void?'大居合':'',g.openEye?'天眼開放':'',g.dance?'剣舞 '+g.dance:'',...g.reserve.slice().reverse().map(id=>cards[id].name)].filter(Boolean);
   return '<aside class="taiji"><div class="wheel">'+half('yin',g.yin)+half('yang',g.yang)+'<span class="core">☯</span></div><div class="sealTags">'+badges.join('　')+'</div></aside>';
 }
 function badge(c,g){
   if(c.owner!=='eye')return '';
   const v=c.tune,draw=(c.base||c.id)==='drawblade'||c.actions?.some(([op])=>op==='iai');
   const sign=(k,n,cost)=>'<b class="'+k+(g&&cost&&g[k]<n?' short':'')+'">'+(k==='yin'?'☾':'☀')+(cost?'−':'＋')+n+'</b>';
   let out='';
   for(const [side,need,icon] of [['yin',v.needYin,'☾'],['yang',v.needYang,'☀']]){
     if(need)out+='<b class="'+side+(g&&g[side]<need?' short':'')+'">'+icon+'≧'+need+'</b>';
   }
   if(v.spendYin)out+=sign('yin',v.spendYin,true);
   if(v.spendYang)out+=sign('yang',v.spendYang,true);
   if(v.yin||v.addYin)out+=sign('yin',v.yin||v.addYin);
   if(v.yang||v.addYang)out+=sign('yang',v.yang||v.addYang);
   if(draw)out+='<b class="yang">☀ '+combatRules.iaiNeed+'</b>';
   if(v.counter||c.id.startsWith('riposte'))out+='<b class="yin">☾ '+combatRules.iaiNeed+'</b>';
   if(c.actions?.some(([op])=>op==='void')||c.id.startsWith('void'))out+='<b class="yin">☾ '+combatRules.voidNeed+'</b>';
   if(v.balance||c.ultimate&&c.id!=='deathPoint'||c.actions?.some(([op])=>op==='swap'))out+='☯';
   return out?'<span class="sealCost">'+out+'</span>':'';
 }
 function preview(sim){
   for(const k of ['yin','yang']){
     const side=main.querySelector('.half.'+k);
     if(!side)continue;
     const before=Number(side.dataset.value);
     const after=stanceValue(sim?.[k]??before);
     // A conversion can spend the first tick on one side while filling the other.
     for(const tick of side.querySelectorAll('i[data-step]')){
       const n=Number(tick.dataset.step);
       tick.classList.toggle('pending',before<n&&n<=after);
       tick.classList.toggle('spending',after<n&&n<=before);
     }
     const b=side.querySelector('b');
     b.dataset.after=after!==before?'→'+after:'';
   }
 }
 function change(before,g){
   if(!motion)return;
   if((g.key==='blood'||g.koga)&&before.blood!=null&&+before.blood!==g.blood){
     const delta=g.blood-before.blood,node=main.querySelector('.bloodSeal');
     if(!node)return;
     const label=document.createElement('em');
     label.textContent=(delta>0?'＋':'−')+Math.abs(delta);
     node.append(label);
     node.querySelector('div').animate([{scale:1},{scale:delta>0?1.18:.84},{scale:1}],{duration:300/effectSpeed()});
     label.animate([{translate:'0 0'},{translate:'0 -2cqw',opacity:0}],{duration:650/effectSpeed()}).onfinish=()=>label.remove();
   }
   if(g.key!=='eye')return;
   if(g.reserve[0]==='eclipse'&&g.events.some(e=>e[2]==='awaken')&&before.yin+before.yang>0){
     // Keep the first and last ticks in place while the two dragons merge.
     for(const [i,crest] of main.querySelectorAll('.wheel .half .crest').entries()){
       crest.animate([{rotate:(i?1:-1)*180+'deg'},{rotate:'0deg'}],{duration:620/effectSpeed()});
     }
     main.querySelector('.ultimate.eclipse')?.animate([{scale:.3,opacity:0},{scale:1.13,opacity:1},{scale:1}],{duration:520/effectSpeed()});
   }
   for(const k of ['yin','yang'])if(before[k]!=null&&+before[k]!==g[k]){
     const el=main.querySelector('.half.'+k);
     if(!el)continue;
     el.animate([{filter:'brightness(2.6)'},{filter:'brightness(1)'}],{duration:440/effectSpeed()});
     if(before[k]>g[k]){
       const a=el.getBoundingClientRect(),b=main.querySelector('#unit-1 .sprite').getBoundingClientRect();
       const spark=document.createElement('i');spark.className='sealSpark '+k;
       el.append(spark);
       spark.animate([{translate:'0 0'},{translate:(b.x+b.width*.6-a.x-a.width/2)+'px '+(b.y+b.height*.62-a.y-a.height/2)+'px',opacity:0}],{duration:320/effectSpeed()}).onfinish=()=>spark.remove();
     }
   }
 }
 const freePath='<path class="free" d="M68 32 57 39 58 43 40 54 36 62 M58 43 64 42"/>';
 function eyeStatus(g,e){
   const n=g.lines(e).cuts,first=Math.max(n,3);
   const hint=['深紅に光るカードで死線を切断できます。3本切断すると「死点穿ち」が使用可能になります。',
     n<3?'あと'+(3-n)+'本で使用可能':'さらに切断すると威力が上昇します。',
     [first,first+1,first+2].map(k=>k+'本'+(k===n?'（現在）':'')+'　威力 '+g.pointDamage(e,k)).join('\n')].join('\n');
   const title='魔眼　切断数 '+n+'本';
   return '<b class="eyeStatus'+(n>=3?' exposed':'')+'" tabindex="0" data-eye-cuts="'+n+'" data-title="'+title+'" data-hint="'+hint+'" aria-label="'+title+'">'+
     '<img src="'+battleArt.source('yato-eye-anime.png')+'" alt="" draggable="false">'+
     '<span>'+n+'</span><em></em></b>';
 }
 function previewCuts(sim){
   for(const badge of main.querySelectorAll('.eyeStatus')){
     const i=Number(badge.closest('.foe').id.slice(4)),n=Number(badge.dataset.eyeCuts);
     const next=sim?.sight?.[i]?.cuts;
     badge.querySelector('em').textContent=next>n?'→'+next:'';
   }
 }
 let guided=false;
 function guide(g,previous){
   if(guided||g.lab||!g.reserve.includes('deathPoint'))return;
   const newlyExposed=g.enemies.some(e=>{
     const old=previous.get('unit'+e.i);
     return old&&Number(old.dataset.cuts)<3&&g.pointDamage(e);
   });
   if(!newlyExposed)return;
   guided=true;
   const key='pc19.eyeGuide';
   if(journal.read(key,false))return;
   const notice=document.createElement('aside');
   notice.className='eyeGuide';
   notice.setAttribute('role','status');
   notice.innerHTML='<strong>死点露出</strong><span>「死点穿ち」が使用可能になりました。<br>さらに死線を切断すると威力が上昇します。</span>';
   document.body.append(notice);
   journal.write(key,true);
   setTimeout(()=>notice.remove(),3000);
 }
 function pointPower(g){
   const values=g.enemies.map(e=>g.displayedAttack(g.pointBase(e))).filter(Boolean);
   const min=values.length?Math.min(...values):'—';
   return '<div class="pointPower">威力 <b data-min="'+min+'">'+min+'</b></div>';
 }
 function showPower(root,damage){
   const value=root.querySelector('.pointPower b');
   if(value){
     const text=damage==null?value.dataset.min:String(damage||'—');
     if(value.textContent!==text)value.textContent=text;
   }
 }
 function lines(g,e){
   const s=g.lines(e),damage=g.pointDamage(e);
   return '<svg class="sight" data-cuts="'+s.cuts+'" data-line="'+(g.forecastLine(e)||'')+'" data-turn="'+g.turn+'" data-free="'+s.free+'" data-restores="'+(s.restores||0)+'" viewBox="0 0 100 100" aria-hidden="true">'+
     (!s.spent&&g.forecastLine(e)?'<path class="forecast" d="M36 17 43 34 42 38 56 55 53 59 67 84 M43 34 51 39 54 46 M53 59 50 68"/>':'')+
     (s.free?freePath:'')+
     (damage?'<circle class="deathOrb" cx="50" cy="42" r="4.2"/>':'')+'</svg>'+
     (damage?'<b class="pointValue">死点 '+damage+'</b>':'');
 }
 // A forecast may be restored by the same attack that cuts it. Use the
 // simulated cut event, not the resulting line count or the printed attribute.
 function highlightCuts(g,hand){
   const foes=main.querySelectorAll('.enemies .foe');
   const slots=[...hand.querySelectorAll('.card[data-do^="play:"]:enabled')];
   function show(foe){
     const target=Number(foe.id.slice(4));
     const matches=new Map();
     for(const slot of slots){
       const i=Number(slot.dataset.do.split(':')[1]),id=g.hand[i];
       if(cards[id].type!=='攻撃')continue;
       if(!matches.has(id)){
         const sim=g.previewPlay(i,target);
         matches.set(id,!!sim?.events.some(([enemy,,kind])=>enemy===target&&kind==='cut'));
       }
       slot.classList.toggle('canCut',matches.get(id));
     }
   }
   if(foes.length===1)return show(foes[0]);
   for(const foe of foes){
     foe.addEventListener('pointerenter',()=>show(foe));
     foe.addEventListener('pointerleave',()=>{
       slots.forEach(slot=>slot.classList.remove('canCut'));
     });
     if(foe.matches(':hover'))show(foe);
   }
 }
 // Compare the two rendered boards. Rerendering a hand or syncing a party
 // must not announce an unchanged line, even when the last action is replayed.
 function captureLines(){
   return new Map([...main.querySelectorAll('.foe .sight')].map(svg=>[svg.closest('.foe').id,svg]));
 }
 function revealLines(previous){
   if(!motion)return;
   for(const [id,svg] of captureLines()){
     const old=previous.get(id),turn=old?.dataset.turn!==svg.dataset.turn;
     const restored=old&&!turn&&old.dataset.restores!==svg.dataset.restores;
     if(svg.querySelector('.forecast')&&(turn||restored||!old?.querySelector('.forecast'))){
       const line=svg.dataset.line;
       reveal(svg,'forecast',(restored?'死線復元':'死線出現')+'　'+line,restored?240:0);
     }
     if(old&&+svg.dataset.free>+old.dataset.free)reveal(svg,'free','自由死線 ＋'+(svg.dataset.free-old.dataset.free));
   }
 }
 function guardLine(i,total){
   const svg=main.querySelector('#unit'+i+' .sight');
   if(!svg)return;
   svg.dataset.free=total;
   if(!svg.querySelector('.free'))svg.insertAdjacentHTML('beforeend',freePath);
   reveal(svg,'free','完全防御　自由死線 ＋1');
 }
 function reveal(svg,kind,message,delay=0){
   const path=svg.querySelector('.'+kind);
   const note=document.createElement('span');
   note.className='lineNotice';
   note.textContent=message;
   svg.parentElement.append(note);
   function run(el,frames,duration){
     const a=el.animate(frames,{duration,delay,fill:'backwards',easing:el===note?'linear':'ease-out'});
     a.playbackRate=effectSpeed();
     return a;
   }
   const len=path.getTotalLength();
   run(path,[{strokeDasharray:len+' '+len,strokeDashoffset:len,strokeWidth:2.7},
     {strokeDasharray:len+' '+len,strokeDashoffset:0,strokeWidth:2.2,filter:'drop-shadow(0 0 4px #ed0038)',offset:.45},
     {strokeDasharray:len+' '+len,strokeDashoffset:0,strokeWidth:1.1}],740);
   run(note,[{opacity:0,translate:'0 .7cqw'},{opacity:1,translate:'0 0',offset:.16},
     {opacity:1,offset:.76},{opacity:0,translate:'0 -.45cqw'}],1450).onfinish=()=>note.remove();
 }
 function fracture(i,kind,delay){
   const sprite=main.querySelector('#unit'+i+' .sprite');
   if(!sprite)return;
   const point=kind==='deathPoint';
   const mark=document.createElement('span');
   mark.className=point?'cutBurst pierceBurst':'cutBurst';
   sprite.append(mark);
   const timing={duration:point?510:275,delay:delay??155,fill:'both'};
   function run(el,frames){
     const a=el.animate(frames,timing);
     a.playbackRate=effectSpeed();
     return a;
   }
   const eye=!point&&sprite.closest('.foe').querySelector('.eyeStatus img');
   if(eye){
     const from=sprite.getBoundingClientRect(),to=eye.getBoundingClientRect();
     const dx=to.left+to.width/2-from.left-from.width/2;
     const dy=to.top+to.height/2-from.top-from.height*.42;
     for(let j=0;j<8;j++){
       const chip=document.createElement('i');
       chip.className='eyeChip';
       sprite.append(chip);
       const angle=Math.PI*j/4;
       const a=chip.animate([{opacity:0,transform:'scale(.2)'},
         {opacity:1,offset:.28,transform:'translate('+Math.cos(angle)*from.width*.25+'px,'+Math.sin(angle)*from.height*.22+'px) rotate('+j*45+'deg)'},
         {opacity:1,offset:.84},{opacity:0,transform:'translate('+dx+'px,'+dy+'px) rotate(245deg) scale(.2)'}],
         {...timing,duration:245+j*8});
       a.playbackRate=effectSpeed();
       a.onfinish=()=>chip.remove();
     }
     const pulse=eye.animate([{scale:1},{scale:1.45,filter:'brightness(2)'},{scale:1}],{delay:timing.delay+235,duration:220});
     pulse.playbackRate=effectSpeed();
   }
   for(let j=0;j<10;j++){
     const shard=document.createElement('i');
     mark.append(shard);
     run(shard,[{transform:'rotate('+j*137+'deg)',opacity:0},{opacity:1,offset:.13},
       {transform:'rotate('+j*137+'deg) translateX('+(point?10:5)*(1+j%3*.25)+'cqw)',opacity:0}]);
   }
   run(mark,[{scale:0,opacity:0},{scale:point?1.8:1,opacity:1,offset:.18},{scale:'1.4 .02',opacity:0}]).onfinish=()=>mark.remove();
 }
 return {eyeStatus,previewCuts,guide,showPower,pointPower,highlightCuts,captureLines,revealLines,guardLine,lines,fracture,art,eye,blood,badge,change,preview,
   eliasCell:id=>eliasCells.get(id),
   hasPanel:c=>c.owner==="rime"||c.owner==="steam"||c.owner==="sumire"||c.owner==="queen"||c.owner==="concert"?true:c.owner==="koga"?c.art<48||c.rarity==="uncommon":c.owner==="yato"||c.owner==="elias"||c.owner==="violette"?c.rarity!=="rare":c.owner==="jeff"?c.rarity!=="rare":c.timeArt!=null||c.bloodArt!=null||c.yatoArt!=null?c.rarity!=='rare':c.def||c.bossPower?true:c.ailment||c.owner==="kanade"||c.owner==="alcor"?c.rarity!=="rare":panels.has(c.origin||c.base||c.id)};
})();

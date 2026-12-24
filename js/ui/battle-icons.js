'use strict';
// Self-contained SVG images keep the artwork sharp at every battle scale.
const battleIcons=(()=>{
 const ink='#170d2b',white='#fff9e8',gold='#ffd54e',red='#ff3359',blue='#53deff',mint='#61ffbe';
 const path=(d,color='url(#paint)',w=3)=>`<path d="${d}" fill="${color}" stroke="${ink}" stroke-width="${w}"/>`;
 const line=(d,color=white,w=3)=>`<path d="${d}" fill="none" stroke="${color}" stroke-width="${w}"/>`;
 const dot=(x,y,r,color,w=2)=>`<circle cx="${x}" cy="${y}" r="${r}" fill="${color}" stroke="${ink}" stroke-width="${w}"/>`;
 const turn=(angle,art)=>`<g transform="rotate(${angle} 32 32)">${art}</g>`;
 const at=(x,y,s,art)=>`<g transform="translate(${x} ${y}) scale(${s})">${art}</g>`;
 const star=path('M32 3L39 24 59 32 39 39 32 61 25 39 5 32 25 24Z',gold)+path('M32 17L36 30 45 32 32 35 29 46 28 34 18 32 29 29Z',white,0);
 const chain=turn(42,[5,29].map(y=>`<rect x="20" y="${y}" width="24" height="30" rx="11" fill="none" stroke="${ink}" stroke-width="13"/><rect x="20" y="${y}" width="24" height="30" rx="11" fill="none" stroke="url(#paint)" stroke-width="8"/>`).join('')+line('M20 21V16Q20 6 30 5M44 44V47Q44 56 34 59')) ;
 const slash=path('M4 52L14 28 44 4 23 30Z M11 61L26 34 60 5 38 36Z M28 60L41 40 61 23 53 42Z',undefined,2)+line('M12 36L26 21M26 42L48 19M42 45L53 34','#ff9492',2);
 const hand=path('M17 53L4 31Q4 23 11 27L17 34V10Q21 4 25 10V24 6Q30 0 34 6V24 9Q39 3 43 9V26 16Q49 10 52 17V39L44 57Z')+line('M19 34Q32 35 31 48',ink);
 const blade=path('M26 41V17L32 2 39 17V41Z')+line('M31 14V37')+path('M28 42H36V59H28Z','#b77854')+path('M16 38H48L45 45H19Z',gold);
 const heart=path('M32 58C22 48 3 37 4 21C5 4 25 4 32 17C43 1 60 8 60 22C60 35 43 49 32 58Z')+line('M11 23Q11 15 19 15');
 const flame=path('M20 59Q-1 47 14 19L21 32Q32 23 29 2Q48 12 43 32L53 20Q70 48 44 59Z')+path('M26 58Q17 49 32 31L35 45 44 37Q48 51 38 58Z','#fff19d',1);
 const moon=path('M43 4C12 0 -6 43 28 58Q49 65 61 40Q40 54 29 33Q22 17 43 4Z')+line('M11 35Q10 21 23 13');
 const note=path('M23 12L56 5V41C55 53 34 54 36 43Q37 36 48 36V20L31 24V49C28 61 7 61 8 50Q8 43 23 42Z')+line('M27 17L50 12');
 const bolt=path('M31 3H53L36 24H56L14 62 25 35H7Z')+line('M32 10L18 29H27');
 const shield=path('M5 12L32 3 59 12Q59 46 32 61Q5 47 5 12Z')+line('M11 18L32 11 51 17M12 24Q15 40 28 50');
 const eye=path('M2 32Q30 -7 62 32Q32 71 2 32Z')+dot(32,32,14,ink)+dot(32,32,9,blue)+dot(35,28,4,white,0);
 const arrow=path('M28 24H18L32 2 46 24H36V48L43 43V55L32 61 21 55V43L28 48Z')+line('M32 13V36');
 const paw=path('M9 49Q32 10 55 49Q59 64 32 56Q4 64 9 49Z')+[[9,29],[23,15],[41,15],[55,29]].map(([x,y])=>dot(x,y,7,gold)).join('');
 const ice=Array.from({length:6},(_,i)=>turn(i*60,line('M32 4V32M23 10L32 20 41 10',ink,9)+line('M32 4V32M23 10L32 20 41 10',blue,5))).join('')+dot(32,32,8,white);
 const ray=Array.from({length:8},(_,i)=>turn(i*45,path('M26 14L32 1 38 14Z',gold,2))).join('');
 const waves=line('M6 33H16L24 13 34 52 44 22 49 33H59',ink,10)+line('M6 33H16L24 13 34 52 44 22 49 33H59',mint,5);
 const status={
 blood_血界開放:['ff89b2','cc1329',ray+at(9,9,.72,heart)],
 ice_無限の刹那:['cdffff','58a7ff',dot(32,32,27,'url(#paint)')+line('M32 32C6 0 6 64 32 32S58 64 32 32',ink,6)+at(21,-1,.34,star)],
 ice_時間断裂:['c2ffff','3391ff',dot(32,32,27,'url(#paint)')+line('M32 10V32L46 42',ink,5)+at(0,26,.58,ice)],
 def_血肉再生:['ff98ba','ba1533',shield+at(14,11,.55,heart)],
 def_氷河装甲:['ddffff','184dbb',shield+at(12,10,.62,ice)],
 def_不動の境地:['fff8bd','985813',shield+at(14,11,.56,star)],
 def_臨界維持機構:['ffa534','cc390d',ray+dot(32,32,19,ink)+dot(32,32,12,'url(#paint)')],
 def_相転移障壁:['ffe4a2','da4700',shield+at(10,10,.7,bolt)],
 弱体:['ffdb49','ff5100',path('M5 12Q17 12 35 3L24 23 34 27 20 40 26 56Q6 44 5 12ZM43 7L59 12Q58 45 32 60L29 43 45 24 34 20Z')+line('M10 17L25 12M44 13L53 16 51 29',white)+path('M12 25L20 30 16 36ZM35 44L51 29 36 50Z','#dc3800',0)],
 脱力:['f9dcff','8740fa',path('M6 53L20 39 26 45 12 59 5 60Z','#a873ef')+path('M16 35L33 18 32 27 43 28 27 45Z M39 13L59 4 52 23 46 21 40 23Z')+line('M23 34L29 28M44 14L53 9')+path('M8 34L13 30 34 51 30 56Z',gold)+dot(36,11,2,white,0)],
 拘束:['ffffff','897dc6',chain],
 傷:['ff5961','ca0033',slash],
 筋力:['ffda70','ff6618',path('M7 12L19 9 20 5H33L45 8 57 15V35L48 48V59H15V48L6 35Z')+line('M19 10V27M32 7V25M45 10V29M10 28H34L32 37H22M32 37L47 32',ink,3)+line('M11 15V22M25 11V19M37 13V21')],
 敏捷:['eeff94','0dc492',path('M5 57L17 23 60 4 50 25 33 29 48 30 36 43 23 43 29 48Z')+line('M14 45L24 29 49 15')],
 凍結:['ffffff','33caff',ice],
 音紋:['defffa','18efd0',note+at(0,1,.38,star)],
 次の攻撃:['fff9ae','ff5b24',turn(33,blade)+at(-3,4,.55,bolt)],
 連射:['ffffbb','f8a13a',turn(34,at(-5,11,.64,arrow)+at(9,0,.72,arrow)+at(28,11,.64,arrow))],
 投擲威力:['ffd7ff','b362fc',path('M3 57L26 16 48 4 60 17 51 38 10 60 22 45Z')+path('M26 16L46 6 59 18 50 35 33 34Z','#c1cbef')+line('M32 19L44 12M11 45L21 31')],
 拘束威力:['ff9fd0','ff245b',chain+at(29,23,.6,bolt)],
 終了時ダメージ:['ffe69b','ff2646',path('M11 6H53Q54 22 39 32Q54 41 53 58H11Q9 43 25 32Q10 21 11 6Z')+line('M8 6H56M8 58H56',gold,5)+path('M19 16H45L32 30Z M18 52L32 39 46 52Z',white,1)],
 // Chain, blood, ice and eye powers.
 DOMINION:['f6dfff','9a55ff',chain+at(38,32,.4,star)],
 BERSERK:['ffd1dd','ff1644',heart+slash],
 ETERNITY:['deffff','38baff',dot(32,32,28,'url(#paint)')+line('M32 10V32L49 41',ink,5)+at(2,2,.35,star)],
 DOOMSDAY:['fff7ce','ffa017',moon+turn(32,blade)],
 REQUIEM:['d1fff7','13cbb7',note+at(0,0,.45,star)],
 APOCALYPSE:['ffdc98','f54f00',flame+at(11,7,.68,blade)],
 power:['fff5ff','aa67ff',dot(32,32,18,'url(#paint)')+turn(-35,line('M11 22C-27 51 96 48 53 22',gold,5))+at(16,14,.45,star)],
 echo:['fff8ff','ab7aff',at(5,5,.84,chain)+line('M3 32Q2 12 23 6M41 58Q60 54 61 33',mint,5)],
 chain_過剰出力:['ffff6d','ff7015',bolt+at(35,28,.5,bolt)],
 chain_万象反転:['ffe172','ff316f',turn(38,at(0,4,.82,arrow))+turn(218,at(0,4,.82,arrow))],
 chain_念動王冠:['fff699','f19113',path('M4 15L21 28 32 5 43 28 60 15 52 54H12Z')+line('M15 46H49')+path('M32 23L40 34 32 43 24 34Z','#ef2da0')],
 chain_無限鎖界:['ffc1fa','a56bff',line('M32 32C-4 -21 -4 85 32 32S68 85 32 32',ink,15)+line('M32 32C-4 -21 -4 85 32 32S68 85 32 32','url(#paint)',9)+at(18,17,.45,star)],
 rage:['ffaf4f','eb1452',flame+at(14,21,.55,slash)],
 roar:['ffbe5c','ef2643',path('M3 6L21 16 32 11 43 16 61 6 54 43 40 59H24L10 43Z')+path('M12 21L28 29 18 32Z M52 21L36 29 46 32Z',gold,2)+path('M16 38H48L41 55H23Z',ink)+path('M20 38H28L25 48ZM36 38H44L39 48Z',white,0)],
 instinct:['ffcb41','ed482a',paw+line('M24 43L30 37')],
 blood_血の循環:['ff9571','b60947',dot(32,32,27,red)+line('M16 30A16 16 0 0 1 48 30L40 24M48 34A16 16 0 0 1 16 34L24 40',white,5)],
 blood_血獣の心臓:['ff4767','930b3b',heart+at(14,12,.56,paw)],
 blood_紅の代償:['ff7899','d60031',path('M32 2Q58 33 54 44C48 66 14 66 10 44Q8 32 32 2Z')+line('M17 43Q19 52 27 53')+at(27,5,.54,blade)],
 blood_月蝕の獣:['ffbf9b','ef1941',moon+at(23,8,.61,paw)],
 blizzard:['e2ffff','54bcff',turn(-25,line('M5 22H52Q64 22 51 12M7 34H55M6 46H27Q40 46 30 56',blue,6))+at(15,4,.75,ice)],
 dual:['ffffff','69baff',turn(-44,blade)+turn(44,blade)],
 eye_剣聖の境地:['fffac7','fe7c45',ray+dot(32,32,19,red)+blade],
 eye_紅鏡:['ff9944','a30832',dot(32,32,28,gold)+dot(32,32,23,'url(#paint)')+at(6,-3,.72,star)],
 eye_残照:['fff5b5','ff6728',ray+dot(32,32,18,'url(#paint)')+line('M4 38H60M10 45H54M18 52H46',ink,4)],
 // Shared powers.
 shared_再生装甲:['fff2ac','b57427',shield+path('M36 10L21 33H32L27 52L45 27H34Z',white,2)],
 shared_危機察知:['fffaaa','f57616',eye+at(33,-3,.5,star)],
 shared_戦闘学習:['b6f8ff','347bff',path('M4 10Q18 7 32 16Q45 7 60 10V51Q43 48 32 56Q18 48 4 51Z')+line('M32 18V51',ink)+line('M11 20L24 24M11 30L24 34M40 24L53 20M40 34L53 30')],
 shared_二の矢:['faffc8','36ec9a',turn(45,at(-5,7,.8,arrow)+at(19,6,.8,arrow))],
 shared_運命の輪:['fff1a0','9141c6',dot(32,32,26,'url(#paint)')+at(9,9,.72,star)+dot(32,32,6,white)],
 shared_覚醒:['ffffff','ff78cf',ray+eye],
 shared_臨界点:['ffea71','ff3543',path('M32 2L40 18 58 9 51 28 62 39 44 43 40 61 27 48 6 55 14 35 2 18 23 21Z')+dot(32,32,11,white)],
 shared_保険契約:['fbfffe','37cea4',shield+path('M26 18H38V26H47V37H38V46H26V37H17V26H26Z',white,2)],
 // Alcor.
 alS29:['ffe9bb','bf593d',shield+at(13,12,.6,flame)],
 alS30:['ffbb44','ff3531',at(1,10,.8,flame)+at(33,0,.5,flame)],
 alS37:['b8ffff','42bdf4',dot(32,32,25,'url(#paint)')+dot(32,32,16,ink)+waves],
 alS38:['ff8567','e20c3d',heart+at(17,14,.5,flame)],
 alS39:['ffeb6c','ff4d00',ray+dot(32,32,17,'url(#paint)')+dot(28,26,7,white,0)],
 alS45:['bfffff','007d99',dot(32,32,28,'url(#paint)')+line('M32 32C6 0 3 62 32 32S58 64 32 32',ink,9)+line('M32 32C6 0 3 62 32 32S58 64 32 32',gold,4)],
 alS46:['ffdd58','ed3100',ray+dot(32,32,20,ink)+at(13,10,.62,flame)],
 alS40:['ffcf69','e9331e',path('M5 10H59L51 56H13Z','#9989b4')+path('M15 50V30Q32 4 49 30V50Z',ink)+at(16,18,.52,flame)+line('M5 9H59',gold,5)],
 // Kanade.
 kn24:['f9bfff','d449ff',note+line('M6 11Q-1 24 9 32M14 15Q10 21 16 26',blue,4)],
 kn29:['bba7ff','6453e9',moon+at(23,8,.61,note)],
 kn34:['ffa7d9','f0459d',heart+waves],
 kn35:['ffffcb','e28731',turn(42,path('M26 60L31 3H34L38 60Z')+line('M32 11V37'))+at(-4,0,.58,star)],
 kn39:['ff8eed','792ce5',path('M3 6L21 19 43 19 61 6 55 44 32 60 9 44Z')+path('M11 26L28 34 18 39ZM53 26L36 34 46 39Z',mint,2)],
 kn43:['ccffdf','0de3bb',path('M43 10L41 2 62 15 44 33V23C9 8 9 62 43 45L53 54C-4 84 -17 -3 43 10Z')+at(26,18,.55,note)],
 kn52:['fff0a2','e98752',turn(30,at(15,5,.78,hand))+turn(-22,at(0,12,.82,hand))+at(19,-4,.46,star)],
 };
 const thunder=path('M38 3L9 37H28L21 61L55 24H37Z',white);
 status['冥王の裁き']=['ff8a96','c20039',
   path('M5 10L23 24 32 4 41 24 59 10 51 43H13Z',gold)+
   path('M32 7L46 32 32 61 18 32Z')+line('M32 16L26 31 32 44',white,4)];
 status['メガーロス！']=['82f5ff','1745cc',dot(32,32,29,gold)+dot(32,32,24,'url(#paint)')+thunder];
 [12,13,14,15,28,29,30,31,32,33,34,35,44,45,46,47,48,49,50,'OLYMPUS'].forEach((n,i)=>{
   const base=[ray,moon,star,waves,slash,heart,chain,hand,flame,dot(32,32,26,blue)][i%10];
   status[n==='OLYMPUS'?n:'jf'+n]=[i<10?'87faff':'ffea97','2765df',base+at(i<10?21:1,17,.68,thunder)];
 });
 ['vt8','vt9','vt14','vt15','vt20','vt27','vt40','vt45','vt46','vt52','TRICKSTER'].forEach((id,i)=>{
   status[id]=['f6edff','8c48c6',dot(32,32,28,'url(#paint)')+'<text x="32" y="44" font-size="34" fill="white" text-anchor="middle">'+['Ⅱ','7','♥','♣','↗','Ⅻ','♦','Ⅲ','K','A','♠'][i]+'</text>'];
 });
 ['el9','el10','el11','el12','el20','el44','el48','el49','el50','NECROMANCY','el37'].forEach((id,i)=>{
   status[id]=['afffdf','135448',dot(32,32,28,'url(#paint)')+[ray,moon,star,waves,slash,heart,chain,hand,flame,eye,turn(90,chain)][i]];
 });
 status.el53=['afffdf','135448',dot(32,32,28,'url(#paint)')+path('M14 48h36v6H14zM19 48V28a13 13 0 0 1 26 0v20Z',ink)+line('M32 22v18m-7-12h14',mint)];
 status.el54=['afffdf','135448',path('M32 3Q43 12 57 12Q56 48 32 61Q8 48 7 12Q21 12 32 3Z')+line('M18 20l14 10 14-10M18 31l14 10 14-10M32 13v38')];
 status.el55=['fff6ab','aa670e',dot(32,32,28,'url(#paint)')+dot(32,32,22,ink)+path('M31 52C5 40 39 27 30 13Q45 20 42 34L49 29Q50 47 31 52Z',mint)];
 status.el56=['afffdf','135448',dot(32,32,28,'url(#paint)')+path('M28 51Q1 30 15 19Q23 13 31 22L24 32L32 37Z M35 51L40 35L32 30L39 18Q54 11 53 29Q52 38 35 51Z',red)];
 function image([light,dark,art]){
   const svg=`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64" stroke-linejoin="round" stroke-linecap="round"><defs><linearGradient id="paint" x2=".35" y2="1"><stop stop-color="#${light}"/><stop offset=".55" stop-color="#${dark}"/><stop offset="1" stop-color="#${light}"/></linearGradient></defs>${art}</svg>`;
   return 'data:image/svg+xml,'+encodeURIComponent(svg);
 }
 return Object.fromEntries(Object.entries(status).map(([id,art])=>[id,image(art)]));
})();

function powerIcons(g){
 const groups=new Map();
 for(const key of g.activePowers||[]){
   const c=cards[key],id=c.base||key;
   if(!groups.has(id))groups.set(id,[]);
   groups.get(id).push(g.jeff&&c.owner==='jeff'?jeffKit.view(g,c):c);
 }
 return [...groups].map(([id,copies])=>{
   const values=copies.map(c=>c.tune);
   const n=values.length,sum=k=>values.reduce((v,t)=>v+t[k],0);
   let badge=null,text;
   if(id==='el53'){
     text='ドローの代わりに山札から捨て、埋葬を発動。連鎖中は山札を作り直さない。毎ターン蘇生回数＋'+3*n;
   }else if(id==='el54'){
     text='敵の攻撃でHPを失う時、山札から1枚捨てるごとに'+3*n+'軽減。埋葬で得たブロックもその攻撃に適用';
   }else if(id==='eye_紅鏡'){
     text='毎ターン最初に陽を獲得した時、'+sum('sunGuard')+'ブロック';
     if(g.gainedYang)text+='。このターンは陽を獲得済み';
   }else if(id==='eye_残照'){
     text='烈日・白龍一閃を使用した時、陽＋'+sum('afterSun')+'。'+n+'枚引く';
   }else if(id==='blood_血獣の心臓'){
     text='血液を消費するたびに進行。達成ごとに筋力＋1、HPを2回復。進捗 '+
       (g.heartCounters||[]).map(c=>c.count+'/'+c.step).join('、');
   }else if(id==='blood_血の循環'){
     text='毎ターン開始時、血液'+sum('circulate')+'獲得';
   }else if(id==='ice_無限の刹那'){
     badge=g.acceleratedCount||0;
     text='加速中のカードを使うたび'+sum('accelerateDraw')+'枚引く。戦闘中の加速使用数 '+badge+'回';
     if(g.infiniteStarts)text+='。毎ターン配布前に'+g.infiniteStarts+'枚引き、時間加速X→0を付与';
   }else if(id==='rage'){
     const counters=g.rageCounters;
     const next=counters.reduce((a,b)=>a.every-a.count<=b.every-b.count?a:b);
     badge=next.count+'/'+next.every;
     text=counters.map(({id:key,count,every,gain,earned},i)=>
       (n>1?(i+1)+'枚目　'+cards[key].name+'　':'')+
       '自傷'+every+'回ごとに筋力＋'+gain+'。\n現在 '+count+' / '+every+'　次まであと'+(every-count)+'回\n成長で獲得した筋力 ＋'+earned
     ).join('\n')+'\n発動時の筋力 ＋'+sum('str');
   }else if(values[0].power){
     badge='+'+sum('power');text='投擲威力'+badge+(id==='power'?'。拘束中の敵にはさらに＋'+g.boundBonus:'');
   }else if(values[0].str){
     badge='+'+sum('str');text='筋力'+badge;
   }else if(id==='echo'){
     badge='+'+sum('echo');text='拘束の継続ダメージが追加で'+sum('echo')+'回発動';
   }else if(id==='instinct')text='獣化中、自ターン開始時にエネルギー＋'+n+'、'+sum('beastDraw')+'枚引き、'+sum('beastBlock')+'ブロック';
   else if(id==='dual')text='刀・居合の各攻撃が'+(n+1)+'ヒット';
   else if(id==='blizzard'){
     const spears=values.reduce((v,t)=>v+(t.spear||0),0),bergs=values.reduce((v,t)=>v+(t.berg||0),0);
     text='毎ターン開始時、'+[spears&&'氷槍'+spears+'個',bergs&&'氷塊'+bergs+'個'].filter(Boolean).join('と')+'を作成';
   }
   else if(id==='chain_無限鎖界'){badge=sum('autoLance');text='毎ターン開始時に速射鎖槍を'+badge+'枚生成'}
   else if(id==='chain_万象反転'){badge=g.volleyBase;text='次ターンから連射が'+badge+'本で開始'}
   else if(values[0].autoSelect){const count=sum('autoSelect');text='毎ターン開始時、'+count+'枚引いてから手札'+count+'枚を選んで廃棄。このドローは時間加速の対象'}
   else if(values[0].exhaustShield){badge=sum('exhaustShield');text='カードを1枚廃棄するたび、'+badge+'ブロック'}
   else if(values[0].criticalWave){badge=g.played%3+'/3';text='各ターン3枚使うたび全体に'+sum('criticalWave')+'ダメージ'}
   else if(cards[id].bossPower){
     text=(g.bossPower===id?'':'次のターンから発動。')+cards[id].lines.join('');
     if(id==='BERSERK'&&g.bossPower===id)badge=g.berserkUsed?'済':'可';
   }
   else text=copies[0].desc.replace(/。$/,'');
   const title=cards[id].name+'　×'+n;
   const hint=text+(values[0].insurance?'。発動後に消滅。':'。戦闘終了まで持続。')+(n>1?'\n'+copies.map(c=>c.name+'　'+c.desc).join('\n'):'');
   const glow=copies[0].owner==='jeff'&&copies[0].reproduced?' jfMegaPower':'';
   return '<span class="powerToken'+glow+'" role="img" aria-label="'+title+' '+hint+'" data-power="'+id+'" data-title="'+title+'" data-hint="'+hint+'"><img alt="" draggable="false" src="'+battleIcons[id]+'">'+(n>1?'<sup>×'+n+'</sup>':'')+(badge?'<i>'+badge+'</i>':'')+'</span>';
 }).join('');
}

function statusIcon(name,value,detail='',hint=activeTerm(name)){
 const title=name+'　'+value;
 return '<span class="statusIcon'+(name==='拘束'?' bindTag':'')+'" role="img" data-status="'+name+'" data-title="'+title+'" data-hint="'+(detail?detail+'。\n':'')+hint+'" aria-label="'+title+' '+detail+'">'+
   '<img alt="" draggable="false" src="'+battleIcons[name==='拘束追加'?'拘束威力':name]+'"><i>'+value+'</i></span>';
}
function debuffIcons(weak,down){
 return (weak?statusIcon('弱体',weak,'残り'+weak+'ターン'):'')+
   (down?statusIcon('脱力',down,'残り'+down+'ターン'):'');
}

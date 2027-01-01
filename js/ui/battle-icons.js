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
 結界:['c6f9ff','8864ed',path('M32 2L58 17V47L32 62 6 47V17Z')+line('M32 10L51 21V43L32 54 13 43V21Z',white)+at(13,13,.6,star)],
 プレート:['ffe68e','ee821a',path('M9 31H55V48L32 61 9 48Z')+path('M7 19H57V36L32 49 7 36Z')+path('M5 6H59V24L32 37 5 24Z')+line('M12 13H52M12 20L32 30 52 20')],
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
 ETERNAL_BLOOM:['ffedf8','ed5498',Array.from({length:5},(_,i)=>turn(72*i,path('M32 32Q10 15 25 3L32 8 39 3Q54 15 32 32Z'))).join('')+at(12,12,.63,eye)],
 yaU04:['b1e6ff','c581f4',turn(-35,moon)+at(29,3,.52,turn(145,moon))],
 yaU20:['ffe6b2','c26dd9',moon+at(2,2,.45,ice)+at(30,18,.49,star)],
 yaR01:['e8feff','276baf',shield+at(11,9,.66,ice)],
 yaR02:['fff6ce','dba133',moon+at(26,2,.58,star)],
 yaR14:['fff0fa','f0448c',Array.from({length:5},(_,i)=>turn(72*i,path('M32 33C22 30 15 9 26 3L32 10 38 3C49 9 42 30 32 33Z'))).join('')+dot(32,32,8,gold)+dot(30,30,3,white,0)],
 // Max's left, central and right heads share the fang motif.
 kgU17:['fff1ba','ff8758',shield+at(13,14,.58,paw)],
 kgU18:['ffb5c9','bd1152',paw+at(27,25,.56,heart)],
 kgU19:['e4ffff','3bd6ea',turn(-18,slash)+at(3,26,.58,waves)],
 kgU20:['cffaff','4084e4',paw+at(20,23,.68,waves)],
 kgR01:['fff5b7','e83f51',at(-1,12,.61,paw)+at(26,12,.61,paw)+at(13,-4,.59,paw)],
 kgR02:['ffb5c9','c71d47',heart+waves],
 kgR03:['fff4be','cc7124',ray+at(8,7,.76,paw)],
 kgR04:['ffbb96','db2149',dot(32,32,27,ink)+at(8,5,.79,slash)+at(30,30,.47,heart)],
 kgR08:['ffeb99','ec6414',at(-2,8,.71,hand)+at(29,0,.52,star)],
 kgR11:['fff2ba','e5204d',turn(-17,chain)+at(11,11,.66,heart)],
 CERBERUS:['ffdb91','a62235',path('M7 1L23 19 32 11 41 19 57 1 53 34 59 38 32 61 5 38 11 34Z')+
   path('M9 22L28 31 21 36Z M55 22L36 31 43 36Z',gold,2)+path('M25 43L32 50 39 43Z',ink)+at(22,-1,.31,star)],
 lsU17:['a3fcff','1e56dd',path('M9 7L36 4 45 24 17 35Z')+path('M16 35L46 23 61 55 6 59Z',blue)+at(18,16,.56,star)],
 lsU18:['fff4fb','ef3abd',at(0,5,.81,note)+line('M42 22Q54 32 42 43M49 13Q68 33 49 52',white,4)],
 lsU19:['ffc3a8','e74861',line('M5 17H59M5 51H59',red,6)+line('M3 34H17L24 22 33 47 42 29 46 34H61',gold,5)],
 lsU21:['fff090','33bbff',path('M7 18H57L53 40H11Z')+line('M32 40V54M17 58L32 51L47 58',gold,4)+line('M14 26H49M14 32H49',ink,2)+at(23,0,.38,star)],
 lsU23:['ffc1ea','e14087',at(5,3,.81,heart)+line('M4 34H20L26 20L34 45L41 29L46 34H59',white,4)],
 lsU25:['ed71ff','5726a5',path('M4 4H30Q26 31 11 38L24 60H4ZM60 4H34Q38 31 53 38L40 60H60Z')+at(18,19,.44,star)+line('M4 37H16M48 37H60',gold,4)],
 lsR12:['fadfff','7c3aff',dot(32,32,28,'url(#paint)')+dot(23,23,20,ink)+at(0,0,.7,note)],
 FORTISSIMO:['edfcff','18b0fc',turn(-16,at(-1,0,.91,note))+at(20,19,.72,star)+at(42,2,.31,star)],
 REQUIEM:['d1fff7','13cbb7',note+at(0,0,.45,star)],
 APOCALYPSE:['ffdc98','f54f00',flame+at(11,7,.68,blade)],
 power:['fff5ff','aa67ff',dot(32,32,18,'url(#paint)')+turn(-35,line('M11 22C-27 51 96 48 53 22',gold,5))+at(16,14,.45,star)],
 echo:['fff8ff','ab7aff',at(5,5,.84,chain)+line('M3 32Q2 12 23 6M41 58Q60 54 61 33',mint,5)],
 chain_過剰出力:['ffff6d','ff7015',bolt+at(35,28,.5,bolt)],
 chain_万象反転:['ffe172','ff316f',turn(38,at(0,4,.82,arrow))+turn(218,at(0,4,.82,arrow))],
 chain_完全覚醒:['fffac6','bb6dff',dot(32,32,27,'url(#paint)')+dot(32,32,21,'#251042')+[0,120,240].map(angle=>turn(angle,at(19,-2,.4,chain))).join('')+at(13,13,.6,star)],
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
 status.stGuard=['a9f9dd','286a60',path('M32 3Q45 13 58 12Q57 47 32 61Q7 47 6 12Q20 13 32 3Z')+dot(32,29,15,ink)+line('M24 27l7 7 10-11',mint,5)];
 const crystal=path('M32 2L51 20 42 49 32 62 22 49 13 20Z')+line('M14 20H50M32 4L24 20 32 59 40 20Z',white,2.4);
 const frost=(art)=>['f1ffff','188ada',art];
 status.riHeart=frost(heart+at(14,11,.55,ice));
 status.riEngine=frost(ray+dot(32,32,21,ink)+at(13,11,.65,bolt));
 status.riStars=frost(turn(30,line('M3 32Q25 3 61 32Q25 61 3 32Z',blue,4))+at(0,0,.6,star)+at(24,24,.62,star));
 status.riChime=frost(line('M13 13Q-4 32 13 51M51 13Q68 32 51 51',blue,5)+blade);
 status.riCrystal=frost(crystal+at(32,0,.5,star));
 status.riTrace=frost(eye+at(18,14,.48,crystal));
 status.riHorizon=frost(turn(45,blade)+path('M2 20Q28 61 61 14Q35 73 2 20Z',mint,2));
 status.riTorrent=frost(at(5,5,.85,blade)+line('M10 44A25 25 0 1 1 54 44M43 41L54 47L59 34',mint,5));
 status.riPolish=frost(turn(25,blade)+at(29,-2,.53,star)+at(4,20,.38,star));
 status.riCharge=frost(ray+at(10,0,.83,blade));
 status.riCircuit=frost(line('M12 44A24 24 0 1 1 52 44M44 38L52 46L60 36',mint,5)+at(14,12,.65,bolt));
 status.riRitual=frost(turn(-15,crystal)+at(16,19,.5,heart));
 status.POLARIS=frost(ray+dot(32,32,23,ink)+turn(45,at(9,9,.72,star))+blade);
 status.stTwin=['ffb886','e31b3b',at(0,0,.72,heart)+at(18,17,.72,heart)+line('M8 32h13l4-9 7 20 5-11h17',white,3)];
 status.stVigil=['b6ffff','009b92',path('M23 14V9a9 9 0 0 1 18 0v5H54L48 52h4v7H12v-7h4l-6-38Z',gold)+path('M17 20h30l-5 31H22Z',ink)+at(15,18,.53,flame)];
 status.stDrive=['ffda95','93351b',dot(32,32,29,'url(#paint)')+path('M36 5 13 36H27L23 59 52 24H36Z',ink)];
 status.stEncore=['98ffdd','224d68',dot(32,32,29,'url(#paint)')+path('M17 16 34 32 17 48ZM34 16 51 32 34 48Z',ink)];
 status.stWaltz=['9bffed','257995',dot(32,32,29,'url(#paint)')+dot(32,32,21,ink)+[0,120,240].map(a=>turn(a,dot(32,9,7,gold))).join('')+at(11,11,.66,star)];
 status.stBelt=['fff09b','ce6824',turn(25,[14,32,50].map((x,i)=>at(x-8,i===1?4:11,.85,path('M2 50V14L9 1 16 14V50Z')+line('M3 15H15M2 44H16',ink)+line('M7 20V37',white,2))).join(''))];
 status.stVow=['ffbfdc','b71660',heart+turn(45,at(7,7,.78,chain))+line('M6 8L17 19M5 20L12 23M58 9L48 19',gold,4)];
 status.AFTERGLOW=['ffdc91','a95023',dot(32,32,30,'url(#paint)')+dot(32,32,24,ink)+path('M32 49C29 46 10 33 16 22Q22 12 32 22Q42 12 48 22C54 33 35 46 32 49Z',red)+line('M15 31h10l5-6 5 13 4-7h11',white,3)];
 status.el53=['afffdf','135448',dot(32,32,28,'url(#paint)')+path('M14 48h36v6H14zM19 48V28a13 13 0 0 1 26 0v20Z',ink)+line('M32 22v18m-7-12h14',mint)];
 status.el54=['afffdf','135448',path('M32 3Q43 12 57 12Q56 48 32 61Q8 48 7 12Q21 12 32 3Z')+line('M18 20l14 10 14-10M18 31l14 10 14-10M32 13v38')];
 status.el55=['fff6ab','aa670e',dot(32,32,28,'url(#paint)')+dot(32,32,22,ink)+path('M31 52C5 40 39 27 30 13Q45 20 42 34L49 29Q50 47 31 52Z',mint)];
 status.el56=['afffdf','135448',dot(32,32,28,'url(#paint)')+path('M28 51Q1 30 15 19Q23 13 31 22L24 32L32 37Z M35 51L40 35L32 30L39 18Q54 11 53 29Q52 38 35 51Z',red)];
 // The seals echo the twelve motifs on the Queen's law cards.
 const enamel='#571437',pearl='#ffe5a8',jewel='#82caff';
 const seals=[
   dot(42,21,10,pearl)+dot(42,21,4,enamel)+line('M35 28L15 48M21 42l6 6M27 36l5 5',pearl,5),
   path('M14 49V17H21V24H28V17H36V24H43V17H50V49Z',pearl)+line('M36 16L29 29L36 35L27 49',ink,4),
   path('M13 33Q30 11 51 33Q31 54 13 33Z',red)+line('M15 33H49',ink)+line('M32 12V52',pearl,6),
   path('M32 11Q42 18 49 17Q50 41 32 53Q14 41 15 17Q22 18 32 11Z',jewel)+line('M21 30L29 38L43 23',white,4),
   path('M8 32Q32 3 56 32Q32 61 8 32Z',pearl)+dot(32,32,11,jewel)+dot(32,32,5,ink),
   line('M32 17L14 43H50Z',pearl)+[ [32,17],[16,42],[48,42] ].map(([x,y])=>dot(x,y,7,jewel)).join(''),
   path('M13 51L24 24Q27 13 51 12L46 30L33 33L39 36Z',pearl)+line('M11 54L42 19',ink,3),
   line('M32 12V51M21 51H43M12 20H52M18 20L10 39H26ZM46 20L38 39H54Z',pearl,3)+dot(32,20,4,jewel),
   [-28,0,28].map(d=>turn(d,path('M22 16H42V49H22Z',pearl)+dot(32,28,4,enamel))).join(''),
   path('M10 20H54V44H10Z',pearl)+path('M32 21L43 32L32 43L21 32Z',jewel,2),
   path('M32 19Q19 13 10 18V45Q20 40 32 48Q44 40 54 45V18Q45 13 32 19Z',pearl)+line('M32 19V47',enamel),
   path('M17 43V36H25L22 23Q25 7 39 15Q46 20 39 36H47V43Z',pearl)+line('M16 49H48',red,5)+dot(32,22,5,jewel),
   path('M17 39V21L25 30L32 13L39 30L47 21V39ZM17 42H47V49H17Z',pearl)+dot(32,35,4,red),
   [-36,36].map((d,i)=>turn(d,path('M29 12H35V23H45V28H35V49L32 56L29 49V28H19V23H29Z',i?white:ink,1))).join('')+dot(32,31,6,red)
 ];
 seals.forEach((s,i)=>{
   const id=i===13?'XIII':i===12?'rqThrone':'rqL'+String(i+1).padStart(2,'0');
   status[id]=['ffe7a5','c68b49',dot(32,32,30,'url(#paint)')+dot(32,32,26,i===13?'#803358':enamel)+s];
 });
 // The suit and rank inside each poker chip identify the active source.
 const bjPowers={bj12:'♠7',bj16:'♠J',bj18:'♠K',bj28:'♣10',bj30:'♣Q',bj38:'♦7',bj39:'♦8',bj43:'♦Q',bj50:'♥6',bj56:'♥Q',bj57:'♥K',JACKPOT:'777'};
 for(const [id,face] of Object.entries(bjPowers)){
   const paint=/[♥♦]/.test(face)?'#9c164c':id==='JACKPOT'?'#883410':'#421876';
   status[id]=['fff2b5','dda15e',dot(32,32,30,'url(#paint)')+
     Array.from({length:12},(_,k)=>turn(k*30,line('M32 4V11',paint,5))).join('')+dot(32,32,22,paint)+
     '<text x="32" y="40" font-family="Georgia,serif" font-size="'+(face.length>2?22:26)+'" text-anchor="middle" font-weight="bold" fill="'+white+'">'+face+'</text>'];
 }
 function image([light,dark,art]){
   const svg=`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64" stroke-linejoin="round" stroke-linecap="round"><defs><linearGradient id="paint" x2=".35" y2="1"><stop stop-color="#${light}"/><stop offset=".55" stop-color="#${dark}"/><stop offset="1" stop-color="#${light}"/></linearGradient></defs>${art}</svg>`;
   return 'data:image/svg+xml,'+encodeURIComponent(svg);
 }
 const icons=Object.fromEntries(Object.entries(status).map(([id,art])=>[id,image(art)]));
 Object.defineProperties(icons,{
   airNG:{value:image(['ffd7a4','ea7149',path('M5 22H59V57H5ZM4 11L54 2L57 12L7 21Z')+line('M21 29L43 50M43 29L21 50',ink,5)])},
   labPulse:{value:image(['f3ffbf','25c698',heart+line('M4 31H18L25 19L32 45L39 25L45 31H60',ink,4)])},
   railLights:{value:image(['fff3ad','c77d25',dot(32,32,29,ink)+at(4,4,.86,moon)+at(34,6,.36,star)])},
   宛先指定:{value:image(['ffeaad','b46217',path('M5 18L32 4L59 18V47L32 60L5 47Z')+line('M5 18L32 32L59 18M32 32V60M20 11L47 24V37',ink,4)])},
   天地無用:{value:image(['c6ffff','00868f',shield+path('M19 15H45Q45 29 34 33V43H42V47H22V43H30V33Q19 29 19 15Z',white,2)])}
 });
 Object.defineProperty(icons,'OMNISCIENCE',{value:image(['ffffff','95969f',dot(32,32,29,'#fff')+dot(32,32,25,ink)+path('M3 32Q32 4 61 32Q32 60 3 32Z')+dot(32,32,12,ink)+path('M32 21L35 29 43 32 35 35 32 43 29 35 21 32 29 29Z','#fff',0)])});
 // 旧ライブの記録も同じ絵で再生する。
 for(const id of Object.keys(icons)){
   if(/^ls[UR]\d+$/.test(id))Object.defineProperty(icons,'lc'+id.slice(2),{value:icons[id]});
 }
 // A saved battle may still have the retired opening power in play.
 Object.defineProperty(icons,'lcR11',{value:image(['ffd47f','e85a27',ray+at(9,11,.73,heart)+at(26,27,.4,star)])});
 // Forge ids are non-enumerable, just like the rest of the queen's card set.
 const feather=path('M13 52L18 29Q26 9 53 9L48 25L37 30H45L36 41L23 44Z',white)+line('M12 55L42 20',enamel,4);
 Object.defineProperty(icons,'qfH08',{value:image(['ffe7a5','c68b49',dot(32,32,30,'url(#paint)')+dot(32,32,26,enamel)+feather])});
 const bloom=Array.from({length:6},(_,j)=>turn(j*60,
   path('M30 34C6 27 16 4 30 9Q44 2 48 19Q36 14 30 34Z','#c20b40',1.6)+
   line('M22 13Q33 5 42 12','#ffbba8',2.1))).join('');
 const bud=dot(32,32,15,'#98052d')+line('M44 27C30 11 10 35 31 43C50 46 49 25 35 25C24 24 25 37 34 34','#ffbc8c',3.1);
 Object.defineProperty(icons,'SCARRED',{value:image(['ffe8ee','db1248',turn(-42,blade)+turn(42,blade)+at(8,8,.75,bud)])});
 Object.defineProperty(icons,'qfU21',{value:image(['ffe9a0','a87029',dot(32,32,31,'url(#paint)')+dot(32,32,27,enamel)+bloom+bud])});
 for(const [code,art] of Object.entries({U06:'01',U12:'02',U16:'03',U19:'04',D05:'05',D09:'09',D10:'10',D12:'12'})){
   Object.defineProperty(icons,'qf'+code,{value:icons['rqL'+art]});
 }
 return icons;
})();

function powerIcons(g){
 const groups=new Map();
 for(const key of g.activePowers||[]){
   const c=cards[key],id=c.base||c.raw||key;
   if(!groups.has(id))groups.set(id,[]);
   groups.get(id).push(g.jeff&&c.owner==='jeff'?jeffKit.view(g,c):c);
 }
 // The White Throne and XIII can enact laws without using the corresponding card.
 if(g.queen)for(let law=1;law<=12;law++){
   const n=g.queen.laws[law],id='rqL'+String(law).padStart(2,'0');
   if(!n)continue;
   const list=groups.get(id)||[];
   while(list.length<n)list.push(cards[id]);
   groups.set(id,list);
 }
 return [...groups].map(([id,copies])=>{
   const values=copies.map(c=>c.tune);
   const n=values.length,sum=k=>values.reduce((v,t)=>v+t[k],0);
   let badge=null,text;
   if(copies[0].owner==='queen'){
     const c=copies[0],number=c.law&&c.law<13?'第'+c.law+'条　':'';
     const title=number+cards[id].name+'　×'+n;
     const hint=id==='SCARRED'?c.lines[0]+(g.bossPower===id?'毎ターン開始時に得る。':c.lines[1])+c.lines[2]:
       id==='qfH08'?'白の巨剣の発動ごとに'+sum('amount')+'ブロックを得る。':
       id==='qfU21'?'カードを1枚使うたびに花弁を'+sum('petalsOnPlay')+'枚得る。':
       id==='qfD10'?'毎ターン開始時に花弁を'+sum('amount')+'枚得る。':
       id==='qfD09'?'支払った花弁1枚につき次の単独斬りの威力＋'+sum('amount')+'。交差斬りでは消費しない。':
       id==='XIII'?(g.queen?.xiii?'次の自ターンから全十二条を重ねて制定。':'全十二条を制定済み。'):c.desc;
     return '<span class="powerToken rqToken" role="img" aria-label="'+title+' '+hint+'" data-power="'+id+'" data-title="'+title+'" data-hint="'+hint+'">'+
       '<img alt="" draggable="false" src="'+battleIcons[id]+'">'+(n>1?'<sup>×'+n+'</sup>':'')+'</span>';
   }
   if(id==='ETERNAL_BLOOM'){
     text=(g.bossPower===id?'':'次のターンから発動。')+'自ターン開始時に残心の先頭の印に対応する同属性奥義を生成';
   }else if(id==='el53'){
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
   else if(id==='chain_完全覚醒'){
     text='万物支配・絶対拘束・無限鎖槍がすべて有効。毎ターン開始時、無料コンテナ'+n+'枚、敵全体に拘束'+(sum('awakenBind')+2*n)+'、連射＋'+sum('awakenVolley')+'。覚醒自体は重複しません。';
   }
   else if(id==='chain_無限鎖界'){badge=sum('autoLance');text='毎ターン開始時に速射鎖槍を'+badge+'枚生成'}
   else if(id==='chain_万象反転'){badge=g.volleyBase;text='次ターンから連射が'+badge+'本で開始'}
   else if(values[0].autoSelect){const count=sum('autoSelect');text='毎ターン開始時、'+count+'枚引いてから手札'+count+'枚を選んで廃棄。このドローは時間加速の対象'}
   else if(values[0].exhaustShield){badge=sum('exhaustShield');text='カードを1枚廃棄するたび、'+badge+'ブロック'}
   else if(values[0].criticalWave){badge=g.played%3+'/3';text='各ターン3枚使うたび全体に'+sum('criticalWave')+'ダメージ'}
   else if(copies[0].steam?.power){
     const total=copies.reduce((s,c)=>s+c.steam.power.value,0);
     badge=(id==='stWaltz'?'×':'+')+total;
     if(id==='stGuard')text='捨て札からカードを使うたびブロック'+badge+'。生成札は＋'+copies.reduce((s,c)=>s+(c.base?3:2),0);
     if(id==='stDrive'){badge=(g.steam?.weapons||0)%3+'/3';text=copies[0].desc}
     if(id==='stEncore'){badge=g.steam?.channeled?'済':'1';text=copies[0].desc}
     if(id==='stTwin')text='毎ターンの蘇生回数＋'+total+'。このターンは残り'+(g.steam?.channel??1+total)+'回';
     if(id==='stVigil')text='埋葬が発動するたび、ミラの筋力が合計で＋'+total+'され、ミラが'+n+'回攻撃';
     if(id==='stWaltz')text='3連鎖以上で連鎖を終えるたび、敵全体にその連鎖数×'+total+'ダメージ';
     if(id==='stBelt')text='ミニガンの1発ごとのダメージ＋'+total+'。蘇生・再利用・フラッシュバック・追加攻撃にも有効';
     if(id==='stVow')text='ミラが攻撃するたび、その敵に弱体'+total+'と脱力'+total+'を付与';
   }
   else if(id==='POLARIS'){
     text='付与した凍結は攻撃で減らない。自己凍結による被ダメージ増加なし。氷閃剣（落下を含む）と極光反転の全段の威力＋'+(g.rime?.frost||0);
   }
   else if(cards[id].bossPower){
     const active=cards[id].shared?g.omniscience:g.bossPower===id;
     const lines=id==='FORTISSIMO'&&g.key==='concert'&&!g.concertRules?['クレッシェンドのたびに',cards[id].lines[1]]:cards[id].lines;
     text=(active?'':'次のターンから発動。')+lines.join('').replace(/。$/,'');
     if(id==='BERSERK'&&g.bossPower===id)badge=g.berserkUsed?'済':'可';
   }
   else if(g.rime&&copies[0].rime){
     text=rimeKit.powerHint(g,copies);
     if(id==='riTorrent')badge=String(g.rime.turn.refill);
   }
   else if(copies[0].liveSong)text=copies[0].powerText;
   else text=copies[0].desc.replace(/^戦闘終了まで、/,'').replace(/。$/,'');
   const title=cards[id].name+'　×'+n;
   const hint=text+(values[0].insurance?'。発動後に消滅。':'。戦闘終了まで持続。')+(n>1&&!copies[0].liveSong&&!copies[0].rime?'\n'+copies.map(c=>c.name+'　'+c.desc).join('\n'):'');
   const glow=copies[0].owner==='jeff'&&copies[0].reproduced?' jfMegaPower':'';
   return '<span class="powerToken'+glow+'" role="img" aria-label="'+title+' '+hint+'" data-power="'+id+'" data-title="'+title+'" data-hint="'+hint+'"><img alt="" draggable="false" src="'+(id==='s1wish'?'assets/images/events/s1-wish.webp':battleIcons[id])+'">'+(n>1?'<sup>×'+n+'</sup>':'')+(badge?'<i>'+badge+'</i>':'')+'</span>';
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

// Reuse the unit's own status and power descriptions, including stack counts
// and character-specific modifiers. The intent and its future effects are separate.
function unitEffects(g,e,unit){
 const buffs=[],debuffs=[],powers=[],other=[];
 const add=(list,title,hint=activeTerm(title))=>list.push({title,hint});
 const actor=e||g;
 if(actor.block)buffs.push({source:unit.querySelector('.blockShield'),title:'ブロック　'+actor.block,hint:'受けるダメージをこの数値分だけ肩代わりします。'});
 for(const node of unit.querySelectorAll('.tags [data-status],.tags [data-eye-cuts],.powerRow [data-power],.a10Meter:not(.released)')){
   const {status,title,hint,power,eyeCuts}=node.dataset;
   let list=buffs;
   if(power)list=powers;
   else if(eyeCuts!=null||status==='強制終了'||status==='終了時ダメージ'||(status==='連射'&&g.volley===1))list=other;
   else if(['弱体','脱力','凍結','傷','拘束','音紋','宛先指定'].includes(status)||
     (status==='筋力'&&(e?e.str:g.strength)<=0)||(status==='敏捷'&&g.dexterity<=0))list=debuffs;
   list.push({source:node,title,hint,img:node.querySelector('img')?.src});
 }
 if(e){
   const reduction=g.jeffReduction(e,[g,...(g.coop?window.online?.allies||[]:[])]);
   if(reduction)add(debuffs,'筋力低下　−'+reduction,'ジェフの効果で、攻撃の各ヒットの威力が下がります。');
   if(e.suppressed)add(debuffs,'抑制霧　−'+e.suppressed,'このターン、攻撃の各ヒットの威力が下がります。');
   if(e.extraHits)add(buffs,'連撃　＋'+e.extraHits+'回','攻撃のヒット数が増えます。');
   if(e.spectral)add(buffs,'霊体化');
   if(e.parrying&&e.block)add(buffs,'反撃　3','ブロックが残っている間、攻撃カードに反撃します。');
   if(g.stage===17&&e.brokenOn!=null)add(debuffs,'体勢崩壊','受けるダメージが1.3倍になります。');
   if(g.foe.drive&&!e.device&&e.coolOn===g.turn)add(debuffs,'強制冷却','このターン、受けるダメージが1.5倍になります。');
   if(g.lineup){
     if(e.role==='exposed'&&g.tide===0)add(debuffs,'露出','干潮の間、受けるダメージが1.5倍になります。');
     if(e.role==='reflect'&&g.tide===2)add(buffs,'反射　2','満潮の間、攻撃を受けるたびに2ダメージを返します。');
     if(e.role==='jelly'&&g.tide===2&&g.jellyHits<3)add(buffs,'負傷付与　残り'+(3-g.jellyHits)+'回','攻撃を受けるたびに、攻撃した相手の山札に負傷を1枚加えます。');
   }
   if(unit.querySelector('.rqStay'))add(debuffs,'執行猶予',queenLexicon.meaning('執行猶予'));
 }else{
   if(g.free)add(buffs,'次のカード　0コスト','次に使うカードのコストが0になります。');
   if(g.repeat)add(buffs,'残響');
   if(g.beast)add(buffs,'獣化');
   if(g.koga?.rage)add(buffs,'暴走');
   if(g.counter)add(buffs,'抜刀反撃　'+g.counter+'回',activeTerm('抜刀反撃'));
   if(g.void)add(buffs,'大居合');
   if(g.openEye)add(buffs,'天眼開放');
   if(g.dance)add(buffs,'剣舞　'+g.dance,activeTerm('剣舞'));
   if(g.nextShield)add(buffs,'次のブロック　＋'+g.nextShield,'次のターン開始時にブロックを得ます。');
   if(g.vialBattle?.repeat)add(buffs,'次の攻撃　＋'+g.vialBattle.repeat+'回','次の攻撃カードを追加で発動します。');
   if(g.fullCarry||g.carry)add(buffs,'ブロック持ち越し','次のターンにブロックを'+(g.fullCarry?'全て':'半分')+'持ち越します。');
   if(g.debt)add(g.debt>0?debuffs:buffs,'次のエネルギー　'+delta(-g.debt),'次のターン開始時のエネルギーが変化します。');
   if(g.drawDebt)add(g.drawDebt>0?debuffs:buffs,'次のドロー　'+delta(-g.drawDebt),'次のターン開始時に引く枚数が変化します。');
   if(g.analysisLoss)add(debuffs,'解析　−'+g.analysisLoss,'解析装置が稼働している間、筋力と敏捷が下がります。');
   if(g.lightChain&&g.foe.genesis)add(debuffs,'束縛',g.chainSpent?'束縛中のカードは使用済みです。':'束縛中のカードからは1枚だけ使えます。');
   if(g.queenForge?.stopAfter!=null)add(debuffs,'使用制限　残り'+Math.max(0,g.queenForge.stopAfter-g.played)+'枚','このターンに使えるカードの枚数が制限されています。');
 }
 return {buffs,debuffs,powers,other};
}

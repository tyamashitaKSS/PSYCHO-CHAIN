'use strict';
// The catalog classifies reward cards only. Keep the hero's pool order and
// use one primary build per card, even when it supports several strategies.
const catalogBuilds=(()=>{
 const result={};
 function group(key,names,identify){
   const groups=Object.fromEntries(names.map(name=>[name,[]]));
   for(const id of heroes[key].pool){
     const name=identify(cards[id])||'共通';
     (groups[name]??=[]).push(id);
   }
   result[key]=groups;
 }
 // For cards without a build tag, use the printed ID, independent of text,
 // upgrades and the form currently displayed in battle.
 function assign(key,groups){
   const byId=new Map();
   for(const [name,ids] of Object.entries(groups)){
     for(const id of ids.split(' '))byId.set(id,name);
   }
   group(key,Object.keys(groups),c=>byId.get(c.id));
 }

 group('rime',['氷閃剣','凍結','一閃','共通'],c=>c.path);
 group('concert',['速弾き','反響','大曲','応援'],c=>c.theme);

 assign('chain',{
   物体投擲:'sign pole box big lift power chain_路面剥離 chain_過剰出力 chain_瓦礫の雨 recycle chain_巨神の掌 chain_一斉投擲 chain_念動王冠',
   念動拘束:'iron tight wall chain_封鎖線 chain_鎖の繭 jail double echo chain_共振破砕 chain_電磁網 spread chain_鎖獄崩壊 def_拘束転用',
   鎖槍連射:'repel reverse release chain_波動返し armor perfect chain_念動解体 chain_磁力反転 chain_連鎖起動 beam chain_万象反転 chain_無限鎖界 chain_鎖槍豪雨 def_鎖槍結界'
 });
 assign('blood',{
   '筋力・連撃':'blood_赤拳 blood_反撃態勢 rage fury blood_紅の代償 blood_野性解放 blood_月蝕の獣 blood_大地穿ち blood_獣王乱舞 def_痛覚遮断 def_筋肉の鎧 def_血肉再生',
   '獣化・血液':'blood_双爪 blood_骨鎧 blood_血爪の構え blood_赤い盾 thorn instinct blood_結晶装甲 blood_生命転換 blood_血の沸騰 blood_赤い奔流 bloodarm blood_不滅の心臓 blood_茨の王城 blood_血牙 blood_獣血解放 blood_紅蓮乱爪 blood_血の循環 blood_血獣の心臓 blood_鮮血葬送 def_獣の威圧',
   '傷・追撃':'rash blood_血の棘 blood_引き裂き blood_追い打ち blood_傷の共鳴 blood_穿孔 roar blood_裂傷爆発 blood_報復の檻 blood_狩人の刻印 venom'
 });
 assign('ice',{
   氷弾育成:'ice_極低温 winter snow ice_氷晶採取 merge repeat ice_白夜 ice_加速結晶 ice_早送り ice_shatterDraw ice_氷蝶乱舞',
   時間加速:'future ice_針の雨 ice_秒針 ice_反転時計 ice_時の重み compress ice_蒼月の槍 ice_時差 ice_時間断裂 ice_氷河落とし haste ice_永劫回帰 ice_時間跳躍 ice_零時の鐘 ice_氷刻の盾 ice_刻み直し ice_未来観測 ice_時間転移 ice_終末時計 ice_無限の刹那 def_時の防壁',
   '凍結・砕氷':'sleet pierce ice_底冷え ice_寒波 ice_霜柱 shatter ice_凍土形成 ice_氷牢 blizzard ice_永久凍土 ice_氷竜咆哮 ice_記憶の凍結 def_氷河装甲'
 });
 assign('eye',{
   '陰・月蝕':'eye_堅守 eye_月影の守り eye_影縫い・月蝕 eye_燕返し eye_明鏡止水 eye_宵闇の刃 eye_落葉帰根 eye_玄武陣 eye_黒龍穿 eye_月影斬 eye_月読',
   '陽・日輪':'eye_踏み込み eye_斬り上げ eye_肩打ち eye_日輪斬 eye_神速抜刀 eye_気合溜め eye_烈陽一閃 eye_天照 eye_暁天 eye_紅鏡 eye_残照 def_朝霞',
   陰陽循環:'meditate eye_流転 eye_陽炎 eye_月下流水 eye_日月交代 eye_日輪の盾 eye_陰陽転換 eye_剣聖の境地 eye_天地調和 eye_陽光返し def_日月一体',
   死線切断:'dodge flash vital see eye_秘孔 eye_霧隠れ eye_天眼開放 eye_朧月夜 eye_百花繚乱 def_紙一重 def_不動の境地'
 });
 assign('alcor',{
   炎技:'alS5 alS7 alS10 alS16 alS19 alS21 alS22 alS24 alS28 alS32 alS34 alS35 alS38 alS39 def_相転移障壁',
   灰燼:'alS15 alS20 alS23 alS26 alS27 alS29 alS30 alS36 alS40',
   臨界:'alS1 alS9 alS12 alS14 alS17 alS18 alS25 alS31 alS33 alS37 alS41 alS42 alS43 alS44 alS45 alS46 def_熱殻 def_熱量変換 def_臨界維持機構'
 });
 assign('kanade',{
   掛け合い:'kn6 kn8 kn12 kn13 kn20 kn21 kn24 kn25 kn26 kn32 kn33 kn35 kn41 kn44',
   音紋起爆:'kn5 kn7 kn11 kn15 kn16 kn22 kn23 kn28 kn31 kn37 kn40 kn42',
   '独奏・追奏':'kn9 kn10 kn14 kn18 kn27 kn29 kn30 kn36 kn38 kn39 kn47 kn48 kn49 kn50 kn51 kn52'
 });
 assign('jeff',{
   雷特化:'jf1 jf2 jf3 jf6 jf12 jf14 jf17 jf18 jf32 jf39 jf40 jf44 jf48',
   神器錬成:'jf4 jf5 jf9 jf15 jf16 jf19 jf20 jf21 jf22 jf23 jf27 jf28 jf31 jf33 jf34 jf36 jf37 jf38 jf42 jf43 jf45 jf46 jf49',
   防御特化:'jf7 jf8 jf11 jf13 jf25 jf35 jf41 jf47 jf50'
 });
 assign('violette',{
   同数字:'vt4 vt5 vt7 vt8 vt9 vt10 vt11 vt13 vt14 vt16 vt17 vt19 vt21 vt24 vt30 vt32 vt34 vt44 vt45 vt46 vt47 vt51',
   連番:'vt18 vt20 vt22 vt26 vt28 vt31 vt36 vt41 vt43 vt57',
   フラッシュ:'vt15 vt29 vt33 vt35 vt37 vt38 vt39 vt40 vt56'
 });
 assign('elias',{
   死霊術:'el9 el10 el11 el12 el13 el14 el18 el20 el21 el24 el26 el27 el29 el30 el44 el46 el51',
   ミラ育成:'el15 el16 el17 el19 el22 el31 el32 el33 el34 el36 el37 el38 el48 el49 el50 el52 el55 el56',
   埋葬:'el5 el6 el7 el8 el23 el25 el28 el41 el43 el45 el47 el53 el54'
 });
 assign('yato',{
   三景開眼:'yaC02 yaC07 yaC12 yaC14 yaC15 yaC16 yaC17 yaC18 yaC19 yaC20 yaU06 yaU08 yaU10 yaU11 yaU12 yaU13 yaU20 yaR05 yaR06 yaR10 yaR11 yaR12',
   一意専心:'yaC03 yaC05 yaC10 yaU01 yaU02 yaU03 yaU15 yaU16 yaU17 yaU19 yaR01 yaR02 yaR07 yaR08 yaR09 yaR14',
   鏡花水月:'yaC04 yaC08 yaC13 yaU04 yaU05 yaU07 yaU09 yaU14 yaU18 yaR04 yaR13'
 });
 assign('koga',{
   攻撃連鎖:'kgC01 kgC02 kgC03 kgC04 kgC15 kgC17 kgU01 kgU05 kgU08 kgU13 kgU15 kgU19 kgR03 kgR06 kgR08 kgR12',
   '追撃・連撃':'kgC05 kgC06 kgC07 kgC16 kgC19 kgU02 kgU06 kgU07 kgU16 kgU18 kgR04 kgR07',
   強撃解放:'kgC09 kgC10 kgC11 kgC12 kgC14 kgC18 kgU03 kgU04 kgU09 kgU10 kgU17 kgR05 kgR09',
   '血液・暴走':'kgC13 kgU11 kgU12 kgR02 kgR10 kgR11'
 });
 assign('queen',{
   '鍛造と交差斬り':'qfC01 qfC02 qfC03 qfA04 qfC05 qfC06 qfC20 qfF06 qfH05 qfH08 qfG06 qfG08 qfU06 qfL09 qfD02 qfD03 qfD04',
   '粉砕と復活':'qfC15 qfC16 qfC17 qfU13 qfU14 qfU15 qfU16 qfD09',
   '花弁と連撃':'qfC09 qfC11 qfC13 qfC18 qfC19 qfU10 qfU17 qfU18 qfU19 qfU21 qfD08 qfD10 qfD11 qfD12'
 });
 assign('sumire',{
   素引き:'bj6 bj7 bj8 bj9 bj11 bj14 bj16 bj17 bj18',
   すり替え:'bj19 bj20 bj21 bj22 bj23 bj25 bj26 bj27 bj28 bj29 bj30 bj31 bj56',
   '21・連勝':'bj12 bj32 bj33 bj34 bj35 bj36 bj38 bj39 bj40 bj42 bj43 bj44',
   スート:'bj13 bj24 bj37 bj54',
   途中精算:'bj41 bj47 bj48 bj50 bj51 bj55 bj57'
 });
 assign('steam',{
   連鎖:'stBell stSpool stWhistle stLatch stVent stSentry stValve stClock stChain stEcho stFlywheel stLantern stGauge stEngine stFuneral stPulse stWaltz',
   武器攻撃:'stPiston stHail stFist stMortar stMaul stChamber stTurret stThruster stMeteor stMagazine stDrive stBelt',
   弱体:'stBit stPiercer stCog stBellows stGouge stAnalyze stSeal stBore stAnchor stStrings stPlug stDismantle stRose stVow',
   フラッシュバック:'stEmber stVeil stOil stMask stGather stMend stEnd stGlass stCinder stBattery stMedal stBox stEncore stLast'
 });
 return result;
})();

'use strict';
const main=document.querySelector('main'), dialog=document.querySelector('dialog');
let game, selected=-1, sound=true, motion=true, audioContext, busy=false;
let pendingEnd=null;
function portrait(key){
 return key==='chain'?'background-image:url(assets/images/fighters.png);background-size:300% 213.33%;background-position:0 0':
 'background-image:url(assets/images/heroes.png);background-size:300% 100%;background-position:'+(['blood','ice','eye'].indexOf(key)*50)+'% 0';
}
function levelPicker(){
 const max=window.lab?3:journal.read('level',0);
 return '<select id="level" aria-label="難易度" title="クリアで次の難度を解放。1段階ごとに敵HP＋15％、攻撃＋1">'+['標準','強襲 I','強襲 II','強襲 III'].map((name,i)=>'<option value="'+i+'" '+(i>max?'disabled':'')+'>'+name+(i>max?'　未解放':'')+'</option>').join('')+'</select>';
}
function roster(){
 window.online?.reset();
 delete main.dataset.seed;
 game=null;
 main.innerHTML=`<section class="roster">
 <header>${btn('home','‹ タイトル')}${levelPicker()}<span class="line"></span>${toolbar()}</header>
 <h2>異能力者を選択</h2><div class="people">${Object.entries(heroes).map(([key,h],i)=>btn('hero:'+key,
 `<div class="serial">0${i+1} <span>HP ${h.max}</span></div>
 <div class="portrait" style="${portrait(key)}"></div>
 <div class="bio"><small>${h.kana}</small><strong>${h.name}</strong>
 <div>${h.skill}</div><p><b>◆ ${terms(h.passive)}</b><br>${terms(h.hint)}</p></div>`,
 'person','style="--accent:'+h.color+'"')).join('')}</div></section>`;
}
function info(g){return terms(statusPanel(g))}
function statusPanel(g){
 if(g.key==='chain')return '';
 const badge=(name,n)=>n?'<b>'+name+' '+n+'</b>':'';
 if(g.key==='ice'){
   const effects=[g.free?'次 0コスト':'',g.repeat?'残響':'',g.debt?'次 エネルギー'+delta(-g.debt):'',g.drawDebt?'次 ドロー'+delta(-g.drawDebt):''].filter(Boolean).join(' / ');
   return effects?'<aside class="iceStatus">'+effects+'</aside>':'';
 }
 const blood=g.key==='blood';
 return '<aside class="reservoir"><strong>'+(blood?'血液　'+g.blood+' / 20':'構え　'+g.stance+' / 4')+'</strong>'+
 '<meter max="'+(blood?20:4)+'" value="'+(blood?g.blood:g.stance)+'"></meter>'+
 (blood?badge('筋力',g.strength)+badge('茨',g.thorn)+(g.hp*2<=g.max?'<b>獣化中</b>':''):
 '<b>居合 ＋'+stanceBonus[g.stance]+'</b>'+badge('抜刀反撃',g.counter)+[g.void?'大居合':'',g.allCrit?'天眼開放':g.see?'看破':''].filter(Boolean).map(t=>'<b>'+t+'</b>').join('')+badge('剣舞',g.dance))+'</aside>';
}
function delta(n){return (n>0?'＋':'−')+Math.abs(n)}
const guides={
 blood:'闘争本能は発動後の自傷回数に応じて筋力を得ます。HP下の炎は次の成長が最も近い1枚の進捗です。HPを失った分だけ血液を獲得（最大20）。自傷はブロックを無視します。HP半分以下で獣化。筋力は攻撃の各ヒットに加算。茨は防いだ攻撃にも毎ヒット反撃。傷は敵の攻撃行動後に数値分のHPを奪い1減少します。裂傷などで弱体を複数ターン付与し、敵のブロックを削れます。勝利時に追加でHPを6回復。',
 ice:'時間停止攻撃は時の楔や雪隠れなどのカードで引くと、そのターンだけコストが下がります。初手・ターン開始・異常物品によるドローは対象外です。氷弾は手札の右側に最大5枚まで保留。通常の手札上限には含みません。セツナの周囲の氷槍は手札の氷弾に対応し、クリックかドラッグで1枚ずつ無料で発射できます。ターン開始時に氷弾→氷槍→氷塊→巨大氷塊→永久氷山と成長し、威力は4→8→14→22→32。空き枠を超えた分は生成されません。凍結は1段階ごとに攻撃の威力が20％上昇。5で2倍、10で3倍。攻撃ごとに凍結が1減り、10で攻撃すると砕氷して0に戻ります。連撃は1回、再演は別の攻撃として数えます。左から2個を合成した氷塊は成長しません。タイムリープは攻撃を最大3枚再演します。',
 eye:'敵の表示する条件を満たすと敵ごとに毎ターン1回、会心で威力1.5倍。単発には居合、ブロックには体術、強化には刀、連撃のうち1ヒットを完全にブロックすると、その敵に会心を狙えます。体術はブロックを無視。掌底は脱力と弱体を各1ターン付与。構えの補正は＋5、12、22、35。反撃は攻撃を受けた後に発動。未発動の反撃は持ち越せますが、ブロックは次ターンに消えます。'
};
const paths={
 ...cityIcons,
 chain:'M10 13a5 5 0 0 0 7 0l4-4a5 5 0 0 0-7-7l-2 2 M14 11a5 5 0 0 0-7 0l-4 4a5 5 0 0 0 7 7l2-2',
 deck:'M4 3h12v15H4z M19 6v15H7 M7 7h6M7 11h4',
 arrow:'M3 12h17m-7-7 7 7-7 7',
 close:'M5 5l14 14M5 19 19 5',
 settings:'M3 6h5m4 0h9M3 18h10m4 0h4M8 3h4v6H8zM13 15h4v6h-4z',
 help:'M9 9a3 3 0 1 1 4 3q-1 .5-1 2 M12 17v.3 M22 12a10 10 0 1 1-20 0 10 10 0 0 1 20 0',
 bolt:'M14 2 4 14h7l-1 8 10-12h-7z',
 shield:'M12 2 3 6v6q1 6 9 10 8-4 9-10V6z',
 sword:'M4 20 18 6M4 13l7 7M8 12 17 3h4v4l-9 9'
};
function icon(k){return '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="'+paths[k]+'"/></svg>'}
function btn(cmd,label,cls='',more=''){
  return '<button class="'+cls+'" data-do="'+cmd+'" '+more+'>'+label+'</button>';
}
function relicButton(){
 return btn('relics',icon('relic')+(game?'異常物品 '+game.relics.length:'異常物品図鑑'),'relicButton','data-term="異常物品"');
}
function relicIcon(id){
 const {art,name,desc}=relics[id];
 const steps={signal:3-(game?.turn%3),phones:3-game?.played,punch:4-game?.played};
 const n=steps[id];
 const count=game?.phase==='battle'&&n>0?'<i>'+n+'</i>':'';
 const hint=count?'　あと'+n+(id==='signal'?'ターン':'枚'):'';
 return `<span class="relicIcon" data-relic="${id}" data-hint="${hint}" role="img" aria-label="${name}　${desc}${hint}" style="background-position:${art%4*100/3}% ${Math.floor(art/4)*100/3}%">${count}</span>`;
}
function relicInfo(id,tag=''){
 const r=relics[id];
 return relicIcon(id)+'<span class="relicCopy"><strong>'+r.name+'</strong><small>'+
   (tag||(r.owner?heroes[r.owner].name+' 専用':'共通'))+'</small><span>'+terms(r.desc)+'</span></span>';
}
function showRelics(all=false){
 const ids=all||!game?Object.keys(relics):game.relics;
 const tabs=game?'<nav>'+btn('relics','所持品　'+game.relics.length,all?'':'primary')+
   btn('relics:all','全物品　16',all?'primary':'')+'</nav>':'';
 modal('異常物品'+(all||!game?'図鑑':''),tabs+
  '<p>強敵を倒すと1個入手。ショップでも購入できます。効果はこのラン中、自動で発動します。</p>'+
  (ids.length?'<div class="relicList">'+ids.map(id=>'<div class="relicRow">'+relicInfo(id,all&&game?.owns(id)?'所持中':'')+'</div>').join('')+'</div>':'<p>まだ異常物品を持っていません。</p>'));
}
function toolbar(){
 return (window.lab?btn('lab','検証'):'')+relicButton()+btn('help',icon('help'),'tool','aria-label="遊び方"')+btn('settings',icon('settings'),'tool','aria-label="設定"');
}
function tone(hz=420){
 if(!sound||!window.AudioContext)return;
 audioContext??=new AudioContext();
 const a=audioContext,o=a.createOscillator(),v=a.createGain();
 o.type='triangle';o.frequency.value=hz;
 o.frequency.exponentialRampToValueAtTime(hz*.42,a.currentTime+.16);
 v.gain.value=.09;v.gain.exponentialRampToValueAtTime(.001,a.currentTime+.18);
 o.connect(v).connect(a.destination);o.start();o.stop(a.currentTime+.2);
}
function title(){
 sound=journal.read('sound',true);motion=journal.read('motion',true);document.body.classList.toggle('still',!motion);
 window.online?.reset();
 delete main.dataset.seed;
 game=null;
 main.innerHTML=`<section class="title">
 <header><strong>${icon('chain')} PC / 01</strong><span class="line"></span>${window.online?.titleButton?.()||''}${!window.lab&&journal.current()?.save?btn('resume','続きから','primary'):''}${btn('records','戦績')}${btn('seed','シード')}${btn('foes',icon('elite')+'敵図鑑')}${toolbar()}</header>
 <div class="brand"><small>異能力デッキ構築ローグライク</small>
 <h1>PSYCHO<br><em>CHAIN</em></h1>
 <div class="sub">封 鎖 都 市</div>
 ${btn('start','ゲーム開始 '+icon('arrow'),'primary start')}
 ${btn('help',icon('help')+' 遊び方','plain')}
 ${btn('catalog',icon('deck')+' カード図鑑','plain')}
 </div><footer>PROTOTYPE　/　22 <span></span> 異能力者 04　／　全 16 地点</footer></section>`;
}
function art(i){return (i>=16?'background-image:url(assets/images/skills.png);':'')+'background-position:'+i%4*100/3+'% '+Math.floor(i%16/4)*100/3+'%'}
const tierLabels={basic:'ベーシック',common:'コモン',uncommon:'アンコモン',rare:'レア'};
function illustration(c){
 if(c.rarity!=='rare')return art(c.art);
 return 'background-image:url(assets/images/rare-'+c.owner+'.png);background-size:500% 200%;background-position:'+
   (c.artIndex%5*25)+'% '+(c.artIndex<5?0:100)+'%';
}
function library(key='chain',tier='rare'){
 const h=heroes[key];
 const tabs=Object.keys(heroes).map(k=>btn('catalog:'+k+','+tier,heroes[k].name,k===key?'primary':'')).join('');
 const filters=Object.keys(tierLabels).map(t=>btn('catalog:'+key+','+t,tierLabels[t]+'　'+h.tiers[t].length,t===tier?'primary':'')).join('');
 modal('カード図鑑　／　'+h.name+'　60 種',
  '<div class="filters">'+tabs+'</div><div class="filters">'+filters+'</div><div class="list catalog">'+
  h.tiers[tier].map(id=>tile(id,'inspect:'+id)).join('')+'</div>');
}
function inspectCard(id){
 const c=cards[id],h=heroes[c.owner];
 modal(h.name+'　／　'+tierLabels[c.rarity],
  '<div class="detail">'+tile(id)+'<article><h3>'+c.name+'</h3>'+
  '<h4>コスト '+c.cost+'　'+terms(cardFace.label(c))+'</h4>'+
  '<p>'+terms(c.desc+(c.exile?'　廃棄':''))+'</p><p>'+(c.rarity==='basic'?'初期デッキ専用':'戦闘報酬・ショップ')+'</p>'+
   btn('inspect:'+(c.upgrade||c.base),c.base?'通常版を見る':'強化後を見る','primary')+' '+
   btn('catalog:'+c.owner+','+c.rarity,'‹ 一覧に戻る')+'</article></div>');
}
function lanceArt(c){
 if(!c.tune?.lancePower&&!c.tune?.lanceAll)return '';
 const extra=(c.base||c.id)==='beam'?[-26,-13,13,26]:c.tune.lanceAll?[-19,19]:[];
 const rays=[...extra,0].map(angle=>'<g transform="rotate('+angle+' 80 55)"><path d="M-10 55H65" stroke="#ce96ff" stroke-width="6" stroke-dasharray="8 2"/><path d="M-10 55H70" stroke="#220e39" stroke-width="2"/><path d="M46 55 78 50 61 42 155 55 61 68 78 60Z" fill="#170924" stroke="#f4d8ff" stroke-width="1.6"/><path d="M72 47 145 55H85L65 62 81 55Z" fill="#b772ff"/></g>');
 return '<svg class="lanceArt" aria-hidden="true" viewBox="0 0 160 110"><g transform="rotate(-28 80 55)">'+rays.join('')+'</g></svg>';
}
function weakenedText(c,text){
 const v=c.tune,base=c.base||c.id;
 const amount=n=>'<em class="reducedBlock">'+game.blockGain(n)+'</em>';
 if(base==='barricade')return '物体1枚を廃棄。基礎'+v.block+'と投擲威力の合計の75%をブロック。選択時に数値を表示';
 if(base==='skin')return amount(v.block)+'ブロック。獣化時は'+amount(v.beastBlock??v.block+v.beastGuard);
 if(base==='winter')return amount(v.block+game.reserve.length*v.scale)+'ブロック（保留込み）';
 if(v.heldWall!=null)return amount(v.heldWall+6*game.reserve.length)+'ブロック（保留込み）';
 if(v.boundWall!=null)return amount(v.boundWall+2*game.enemies[game.target].bind)+'ブロック（拘束込み）';
 return text.replace(/(\d+)(?=\s*ブロック)/g,n=>amount(Number(n)));
}
function tile(id,cmd='',css=''){
 const c=cards[id], obj=c.atk, inHand=cmd.startsWith('play');
 const base=c.base||id;
 if(c.base)css+=' enhanced';
 const picking=inHand&&selected>=0;
 const index=Number(cmd.split(':')[1]);
 const disabled=inHand&&(picking?!obj&&index!==selected:!game.canPlay(index));
 const type=cardFace.label(c);
 if(c.owner)css+=' '+cardFace.kind(c);
 const stopped=inHand&&c.timeStop&&game.discounts[index]>0;
 if(c.timeStop)css+=stopped?' stopActive':' stopCard';
 const label=!c.owner?type:tierLabels[c.rarity]+'・'+type;
 const volley=inHand&&(c.tune.lancePower||c.tune.lanceAll)?game.lancePreview(c):null;
 const forge=picking&&cards[game.hand[selected]].tune.forge;
 const effect=c.timeStop?c.desc.replace("。時間停止 ","<br>時間停止 "):inHand&&base==='recycle'?game.recycleDamage(c)+' ダメージ（廃棄物体から算出）':
   volley?c.desc.replace(/威力\d+の鎖槍(を連射の\d+倍発射)?/, '鎖槍 '+volley.power+' × '+volley.count).replace(/拘束中は威力＋\d+/,note=>game.enemies[game.target]?.bind?'拘束補正込み':note):c.desc;
 const desc=obj?(forge?'廃棄して速射鎖槍を'+forge+'枚生成':picking?'防壁 ＋'+game.blockGain(game.barricadeBlock(id,cards[game.hand[selected]]))+' ブロック<br>'+(id==='auto'?c.desc:'物体を廃棄'):
   '投擲 '+game.objectAttack(id)+(c.desc?'<br>'+c.desc:'')):(inHand&&game.frail?weakenedText(c,effect):effect)+(c.exile?' <i>廃棄</i>':'');
 return btn(cmd,`<div class="art" data-owner="${c.owner||''}" style="${illustration(c)}">${lanceArt(c)}</div>${cardFace.frame(c)}<b class="cost" data-term="コスト">${picking&&obj?0:inHand?game.cost(index):c.cost}</b>
 ${c.timeStop?'<span class="clockMark" data-term="時間停止"><svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="9"/><path d="M12 5v7l5 3"/></svg>'+(stopped?'発動中':'時間停止')+'</span>':''}
 <small>${terms(label)}</small><strong>${obj?terms(c.name):c.name}</strong><div class="desc${desc.replace(/<[^>]*>/g,'').length>36?' dense':''}">${terms(desc)}</div>`,
 'card '+(obj?'object ':'')+css,disabled?'disabled':'');
}
function foeArt(id){
 if(Number(id)===17)return 'background:url(assets/images/gaius.png) center / contain no-repeat';
 const cell=id<5?id+1:(id-5)%6;
 const src=id<5?'fighters':id<11?'foes-0':'foes-1';
 // Row boundaries differ slightly between the generated sprite sheets.
 const height=src==='foes-0'?200:cell<3?213.33:188.235;
 if(id>=14&&id<=16){
   const edges=[0,476,1039,1536],left=edges[id-14],width=edges[id-13]-left;
   return 'background-image:url(assets/images/'+src+'.png);background-size:'+153600/width+'% '+height+'%;background-position:'+100*left/(1536-width)+'% 100%';
 }
 return 'background-image:url(assets/images/'+src+'.png);background-size:300% '+height+'%;background-position:'+cell%3*50+'% '+(cell<3?0:100)+'%';
}
function bestiary(kind='fight'){
 const tabs=['fight','elite','boss'].map(k=>btn('foes:'+k,routeTypes[k][0]+'　'+encounters.filter(s=>s.kind===k).length,k===kind?'primary':'')).join('');
 const list=encounters.map((s,id)=>s.kind===kind?btn('foe:'+id,
   '<div class="foeArt" style="'+foeArt(id)+'"></div><strong>'+s.name+'</strong><small data-foe="'+id+'">'+s.trait+'</small>','specimen'):'').join('');
 modal('敵図鑑　／　全 '+encounters.length+' 種','<div class="filters">'+tabs+'</div><div class="specimens">'+list+'</div>');
}
function enemyInfo(id){
 const spec=encounters[id],active=game?.phase==='battle'&&game.stage===id;
 const moves=spec.moves.map(([v,h=1,m],i)=>{
   const label=m?m.name+'　'+(v?'攻撃 '+v:'筋力 ＋'+m.strength)+(m.guard?' ＋ ブロック '+m.guard:'')+(m.frail?' ＋ 弱体1T':''):v<0?'ブロック '+(-v):v===0?'強化 ＋1':'攻撃 '+v+(h>1?' × '+h:'');
   const solo=active&&id===10&&game.enemies.some(e=>!e.hp);
   const current=active&&!solo&&game.intent(game.enemies[game.target]).index===i;
   return '<b class="'+(current?'current':'')+'">'+(i+1)+'　'+label+'</b>';
 }).join('');
 modal(routeTypes[spec.kind][0]+'　／　'+spec.place,`<div class="foeDetail">
 <div class="foeArt" style="${foeArt(id)}"></div><article><h3>${spec.name}</h3>
 <h4>◆ ${spec.trait}</h4>${terms(spec.rule)}
 <h4>基本行動　／　繰り返し</h4><div class="sequence">${moves}</div>
 <small>基本値は進行度や状態で変化します。戦闘中は頭上の予告を確認してください。</small>
 <p>${terms(spec.tip)}</p>${btn('foes:'+spec.kind,'敵図鑑')}${btn('close','戻る','plain')}</article></div>`);
}
const powerGlyphs={
 power:'M3 14 13 4l-2 7h10L10 21l2-7Z',
 echo:'M9 13a4 4 0 0 0 6 0l5-5a4 4 0 0 0-6-5l-3 3M15 11a4 4 0 0 0-6 0l-5 5a4 4 0 0 0 6 5l3-3',
 chain_過剰出力:'M3 6l7 6-7 6M11 4l9 8-9 8',
 chain_万象反転:'M12 12C0-6-2 30 12 12S26 30 12 12Z',
 chain_念動王冠:'M3 6l5 5 4-8 4 8 5-5-3 11H6ZM6 21h12',
 rage:'M13 2Q14 9 8 12L6 8Q-2 24 13 21Q26 20 17 8L16 12Z',
 roar:'M3 3l7 5h4l7-5-2 13-7 6-7-6ZM7 11l3 2m7-2-3 2m-4 3h4l-2 2Z',
 instinct:'M12 2l2 7 8-3-5 6 5 6-8-3-2 7-2-7-8 3 5-6-5-6 8 3Z',
 blood_紅の代償:'M12 2C10 7 4 11 5 16a7 7 0 0 0 14 0C20 11 14 7 12 2ZM9 15q0 3 3 3',
 blood_月蝕の獣:'M15 2A10 10 0 1 0 22 16 9 9 0 0 1 15 2ZM16 7v6m-3-3h6',
 blizzard:'M12 2v20M3 7l18 10M3 17 21 7M9 4l3 3 3-3M9 20l3-3 3 3',
 dual:'M2 4l5 1 13 16M2 4l1 5 12 8M22 4l-5 1L4 21M22 4l-1 5-12 8M4 14l6 6M14 20l6-6'
};
function powerIcons(g){
 const groups=new Map();
 for(const key of g.activePowers||[]){
   const c=cards[key],id=c.base||key;
   if(!groups.has(id))groups.set(id,[]);
   groups.get(id).push(c.tune);
 }
 return [...groups].map(([id,values])=>{
   const n=values.length,sum=k=>values.reduce((v,t)=>v+t[k],0);
   const single=['dual','blizzard','chain_万象反転'].includes(id);
   let badge=single?'':n,text;
   if(id==='rage'){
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
     badge='+'+sum('echo');text='拘束の継続ダメージ'+badge;
   }else if(id==='roar')text='自傷するたびに筋力＋'+n+'、茨＋'+n;
   else if(id==='instinct')text='毎ターン茨＋'+2*n+'。反撃時に血液を'+2*n+'獲得';
   else if(id==='chain_万象反転'){badge=g.volleyBase;text='次ターンから連射が'+badge+'本で開始'}
   else text=cards[id].desc;
   const title=cards[id].name+'　×'+n;
   const hint=text+'。戦闘終了まで持続。'+(single?'重複なし。':'');
   return '<span class="powerToken" role="img" aria-label="'+title+' '+hint+'" data-power="'+id+'" data-title="'+title+'" data-hint="'+hint+'"><svg viewBox="0 0 24 24"><path d="'+powerGlyphs[id]+'"/></svg>'+(badge?'<i>'+badge+'</i>':'')+'</span>';
 }).join('');
}
// Capture the played card before the hand is repainted. Animations never own turn state.
function capturePower(events){
 const ev=motion&&events.find(x=>x[2]==='activate');
 if(!ev)return;
 const card=main.querySelector('[data-do="play:'+ev[3]+'"]');
 if(!card)return;
 const rect=card.getBoundingClientRect(),ghost=card.cloneNode(true);
 ghost.classList.add('powerGhost');
 Object.assign(ghost.style,{left:rect.left+'px',top:rect.top+'px',width:rect.width+'px',height:rect.height+'px'});
 ghost.removeAttribute('data-do');ghost.inert=true;
 ghost.insertAdjacentHTML('beforeend','<svg class="castSeal" viewBox="-50 -50 100 100"><circle r="46"/><circle r="41" stroke-dasharray="3 3"/><path d="M0-40 35 20H-35Z M0 40 35-20H-35Z"/></svg>');
 document.querySelector('#effects').append(ghost);
 return {ghost,rect};
}
function powerFlash(id,cast,root=main){
 const token=root.querySelector('[data-power="'+id+'"]');
 if(cast){
   const {ghost,rect}=cast;
   const vanish=ghost.animate([{opacity:1},{filter:'brightness(1.8)',offset:.45},{opacity:0,transform:'scale(.36)'}],{duration:360,fill:'both'});
   vanish.onfinish=()=>ghost.remove();
   const to=token?.getBoundingClientRect();
   if(to)for(let i=0;i<22;i++){
     const spark=document.createElement('i'),a=i*2.4;
     spark.className='powerSpark';
     document.querySelector('#effects').append(spark);
     const pos=(x,y)=>'translate('+x+'px,'+y+'px)';
     const x=rect.x+rect.width/2,y=rect.y+rect.height*.37;
     spark.animate([{transform:pos(x,y),opacity:0},{transform:pos(x+Math.cos(a)*65,y+Math.sin(a)*52),opacity:1,offset:.26},
       {transform:pos(to.x+to.width/2,to.y+to.height/2),opacity:0}],{duration:465,delay:155+i*4,fill:'both',easing:'ease-in'}).onfinish=()=>spark.remove();
   }
 }
 if(token)token.animate([{transform:'scale(1)',opacity:cast?0:1},{transform:'scale(1.3)',opacity:1,filter:'brightness(2)',offset:.35},{transform:'scale(1)',opacity:1}],{duration:380,delay:cast?580:0,fill:cast&&id==='rage'&&game.rageCounters.length>1?'none':'backwards'});
}
function fighter(e){
 const hero=!e;
 const {hp,block,max}=e||game;
 if(!hp&&(!hero||!game.coop))return '';
 let intent='', tags='';
 if(e){
   const {value,attack,hits,base,defense,notice,guard,move,strength}=game.intent(e);
   intent=value<0?icon('shield')+'ブロック '+(e.weak?'<s>'+defense+'</s> ':'')+(-value):!value?'強化 ＋'+strength:icon('sword')+(e.down?'<s>'+base+'</s> ':'')+attack+(hits>1?' × '+hits:'');
   if(move.name){
     intent=move.name+'　'+intent+(move.guard?'　'+icon('shield')+guard:'')+(move.frail?'　弱体1T':'');
     if(e.str)tags+='<b>筋力 ＋'+e.str+'</b>';
   }
   if(game.key==='eye')intent+='　◇ '+terms(game.weakness(e));
   if(e.weak)tags+='<b>弱体 '+e.weak+'T</b>';
   if(e.down)tags+='<b>脱力 '+e.down+'T</b>';
   if(e.frost)tags+='<b>'+'凍結 '+e.frost+'/'+frostLimit+' ×'+frostMultiplier(e.frost)+'</b>';
   if(e.wound)tags+='<b>'+(e.poison?'猛毒':'')+'傷 '+e.wound+'</b>';
   if(e.bind)tags+='<b>'+icon('chain')+'拘束 '+e.bind+'</b>';
   tags=terms(tags);
   if(notice)tags+='<b class="notice" data-foe="'+game.stage+'">'+notice+'</b>';
 }else{
   if(game.frail)tags+='<b class="frailBadge">弱体 '+game.frail+'T</b>';
   if(game.key==='chain')tags+='<b>連射 '+game.volley+' / 5'+(game.volleyBase>1?'（初期'+game.volleyBase+'）':'')+'</b>';
   if(game.power)tags+='<b>投擲 +'+game.power+'</b>';
   if(game.echo)tags+='<b>拘束威力 +'+game.echo+'</b>';
   tags=terms(tags);

 }
 const aimed=e&&game.target===e.i;
 const boss=e&&game.stage===17?'gaius aura'+Math.min(3,Math.floor(e.str/3))+(game.intent(e).move.heavy?' heavy':''):'';
 return `<button id="unit${hero?-1:e.i}" class="unit ${hero?'hero':'foe'} ${aimed?'target':''} ${boss}" ${hero?'':'aria-pressed="'+aimed+'"'} data-do="${hero?'passive':'enemy:'+e.i}">
 <span class="intent">${intent}</span>${hero&&game.key==='chain'?throwFX.gates(game.volley):''}<div class="sprite" style="${hero?portrait(game.key):foeArt(game.stage)}"></div>
 ${hero&&game.key==='ice'?game.reserve.map(iceFX.spear).join(''):''}<div class="plate"><div>${hero?game.hero.name:e.name}<strong>${hp} / ${max}</strong></div>
 <div class="health"><div style="width:${hp/max*100}%"></div></div>
 <div class="tags">${block?'<b data-term="ブロック">'+icon('shield')+block+'</b>':''}${tags}</div>${hero&&game.activePowers.length?'<div class="powerRow">'+powerIcons(game)+'</div>':''}</div></button>`;
}
function battle(){
 const g=game, c=cards[g.hand[selected]];
 const count=g.hand.length+g.reserve.length;
 const compact=count>10&&g.reserve.length>0;
 const stacked=compact?g.hand.length:count;
 const available=compact?77-6.7*g.reserve.length:77;
 const oldSpears=main.querySelectorAll('#unit-1 .iceSpear');
 let prompt='';
 if(c){
   prompt='<b>'+c.name+'</b> '+(c.tune.forge?'錬成に使う':'盾にする')+'物体を選択'+btn('cancel','取消 Esc','plain');
 }
 main.innerHTML=`<section class="battle" style="--accent:${g.hero.color}">
 <header>${btn('foe:'+g.stage,icon('elite')+'敵情報')}<span class="location">地点 ${g.floor} / 16　 ${routeTypes[g.foe.kind][0]}　${g.foe.place}</span>
 <span class="line"></span><strong>TURN　${g.turn}</strong>
 ${btn('peek',icon('map')+'マップ')}${btn('deck',icon('deck')+'デッキ '+g.deck.length)}${toolbar()}</header>
 <div class="field">${fighter()}${info(g)}<div class="enemies">${g.enemies.map(fighter).join('')}</div></div>
 ${g.relics.length?btn('relics',g.relics.map(relicIcon).join(''),'relicRail','aria-label="所持している異常物品"'):''}
 <div class="controls"><div class="energy" data-term="エネルギー">${icon('bolt')}${g.energy}<small> / 3</small></div>
 <div class="prompt">${prompt||btn('foe:'+g.stage,'◆ '+g.foe.trait,'trait','data-foe="'+g.stage+'"')+'<span>'+(g.first?'カードを敵にドラッグ　／　'+g.foe.tip:g.foe.tip)+'</span>'}</div>
 ${btn('end','ターン終了 '+icon('arrow'),'primary','data-turn="'+g.turn+'"')}</div>
 <div class="rack">${btn('draw',icon('deck')+'<br>'+terms('山札')+' '+g.draw.length,'pile')}
 <div class="hand${compact?' compactIce':''}" style="--gap:${Math.min(.75,(available-stacked*11.7)/Math.max(1,stacked-1))}cqw">
 ${g.hand.map((id,i)=>tile(id,'play:'+i,i===selected?'chosen':'')).join('')}${g.reserve.map(iceFX.card).join('')}</div>
 <div>${btn('discard',icon('deck')+terms('捨て札')+' '+g.discard.length,'pile')}${btn('gone',terms('廃棄')+' '+g.gone.length,'pile')}</div></div></section>`;
 if(g.key==='ice')iceFX.sync(oldSpears);
 if(g.coop)window.online?.formation?.();
}
function render(){
 selected=-1;
 const g=game;
 if(g.phase==='battle')return battle();
 if(['map','rest','event','shop'].includes(g.phase))return cityRoom(g);
 const reward=g.phase==='reward', win=g.phase==='won';
 const metrics={chain:['objects','chains'],blood:['blood','healing'],ice:['shots','shatters'],eye:['crits','counters']};
 const results=[g.floor,g.stats.turns,g.stats.damage,...metrics[g.key].map(k=>g.stats[k])];
 main.innerHTML=`<section class="summary ${reward&&g.drop?'withDrop':''}"><small>地点 ${g.floor} / 16　／　${g.foe.name}</small>
 <h2>${reward?(g.elite?'強敵撃破':'戦闘勝利'):win?'封鎖都市 突破':'戦闘敗北'}</h2>
 ${reward?`<p>HP +${g.heal}　（${g.hp} / ${g.max}）　<span class="gold">＋${g.earn} G</span>　｜　${'デッキに加えるカードを 1 枚選択'}</p>
 ${g.drop?'<div class="relicRow drop">'+relicInfo(g.drop,'異常物品を獲得済み')+'</div>':''}
 <div class="offers">${g.offers.map(id=>tile(id,'choose:'+id)).join('')}</div>`:
 `<p>${g.hero.name}　／　${g.victories} 勝（強敵 ${g.elites}）　／　${g.gold} G</p><div class="stats">${['到達地点','戦闘ターン数','累計ダメージ',...g.hero.labels].map((s,i)=>'<div>'+s+'<b>'+results[i]+'</b></div>').join('')}</div>`}
 <nav>${btn('peek',icon('map')+'マップ')}${btn('deck',icon('deck')+(reward?'デッキ確認':'最終デッキ'))}${relicButton()}
 ${reward?btn('skip','スキップ '+icon('arrow')):btn('home','タイトル')+btn('records','戦績')+btn('start','キャラクター選択')+btn('hero:'+g.key,'再挑戦 '+icon('arrow'),'primary')}</nav></section>`;
}
function modal(name,html){
 dialog.innerHTML='<nav><h3>'+name+'</h3>'+btn('close',icon('close'),'tool','aria-label="閉じる"')+'</nav>'+html;
 if(!dialog.open)dialog.showModal();
 dialog.scrollTop=0;
}
function settings(){
 modal('設定','<nav>'+btn('records','記録')+btn('sound','効果音　'+(sound?'ON':'OFF'))+btn('motion','演出　'+(motion?'ON':'OFF'))+'</nav>'+(game?btn('quit','ランを中断してタイトルへ','plain'):''));
}
function help(){
 modal('遊び方',terms(`<article>
 <p>点線の付いた用語にマウスを合わせると、効果や発動条件を確認できます。</p>
 <h4>異常物品</h4>強敵の撃破時はカード報酬とは別に未所持の1個を自動入手。ショップには未所持の物品が最大2個並びます。効果と所持品は「異常物品」で確認できます。所持品は次のランには引き継がれません。
 <h4>16地点を抜けて都市中枢へ</h4>光っている地点を選んで左から右へ進みます。通過した分岐には戻れません。強敵を倒すと75 Gとレアを含む報酬を獲得。通常戦闘は35 G。ショップではカード購入・削除・治療ができます。
 <h4>休憩所とカード強化</h4>休息・最大HP強化・カード強化のうち、1つを選択。強化はデッキ内の1枚につき1回まで。緑の「＋」が付いたカードはこのラン中ずっと強化されます。カード図鑑でも強化前後を確認できます。
 <h4>戦闘の進め方</h4>毎ターン、エネルギー 3 と手札 5 枚で行動。左端の敵に自動で照準を合わせます。手札のカードを敵にドラッグし、離すと発動します。敵の外で離すかEscで取消。敵をクリックして照準を変え、カードをクリックしても発動できます。照準はターンをまたいで維持され、撃破時に次の敵へ移ります。
 ${game&&game.key!=='chain'?'<h4>'+game.hero.name+'　◆ '+game.hero.passive+'</h4>'+guides[game.key]:`
 <h4>固有能力 ❖ 周辺探索</h4>毎ターン、瓦礫を 1 枚追加。物体をクリックすると左上のコストで投擲します。自動車は投擲でも防壁でも使用後に瓦礫が 2 枚残ります。
 <h4>物体で身を守る</h4>「即席防壁」を選んでから物体をクリック。物体を廃棄し、カードに記載された基本ブロックに、投擲の強化を含む攻撃力を加えた分のブロックを得ます。念動装甲があればさらに加算します。物体のコストは不要です。物体を選ぶ前なら右クリックか Esc で取り消せます。
 <h4>レアカードの使い方</h4>「瓦礫再利用」は廃棄した物体を最大 3 枚参照し、念動加速の補正を含めて単体にダメージを与えます。物体は廃棄札に残ります。「天鎖崩落（てんさほうらく）」は現在の連射数の2倍、最大10本を発射します。
 <h4>鎖で敵を拘束</h4>念動障壁などで脱力を2ターン付与できます。敵の行動後に拘束分のダメージをブロック無視で与え、拘束が 1 減ります。<h4>鎖槍連射</h4>鎖槍を発射するたびに次の発射数が1本増えます（最大5本）。別のカードを挟んでも維持され、次ターンに初期値に戻ります。廃鉄錬成では手札の物体を選んで速射鎖槍を生成します。`}
 <h4>弱体と脱力</h4>弱体は敵のブロック、脱力は敵の攻撃力を25％減らします。端数は切り捨て。数字は残りターン数で、敵の行動後に1減ります。再付与すると残りと新しい効果の長いほうが適用されます。
 <h4>予告を読んでターン終了</h4>敵の頭上に次の行動が表示されます。ブロックは次の自ターンまで有効。「敵情報」で固有能力と行動順を確認できます。マップ上の「最終ボス」をクリックすると、今回のボスの能力も確認できます。
 <h4>カードの種類</h4>赤銅は攻撃、青はスキル、紫はパワー。パワーを使うとカードは消滅し、戦闘終了まで効果が続きます。HP下のアイコンにマウスを合わせると詳細が表示されます。<h4>カード図鑑とレアリティ</h4>ベーシックは初期デッキ専用。初戦から通常戦闘は20%の確率でレアが1枚入り、強敵戦はレアが1枚確定します。生成物は図鑑の対象外です。
 <h4>デッキと報酬</h4>残った手札はターン終了時に捨て札へ。山札が尽きると捨て札を混ぜて補充。手札は最大 10 枚で、あふれた生成物は捨て札へ移動します。廃棄カードは通常の補充対象外です。生成物は戦闘後に消滅。勝利でHPが 5 回復します。通常プレイはこのブラウザに自動保存されます。</article>`));
}
function animate(flight,cast,actor=game,root=main,events=actor.events){
 if(!motion)return;
 const count={},hits={};
 for(const event of events){
   const [i,label,kind]=event;
   if(kind==='gaius'){gaiusFX(label,event[3]);continue}
   if(kind==='frail')fractureFX(root===main?main.querySelector('#unit-1'):root);
   if(kind==='ragePulse'){
     const token=root.querySelector('[data-power="rage"]');
     const color=event[3]?'#ffcf45':'#ff339a';
     token?.animate([{boxShadow:'0 0 0 transparent'},{
       boxShadow:'0 0 20px 5px '+color,background:color,color:'#240b32',offset:.3
     },{boxShadow:'0 0 0 transparent'}],{duration:480});
     continue;
   }
   if(kind==='activate'||kind==='pulse'){
     powerFlash(label,kind==='activate'?cast:null,root);
     continue;
   }
   if(kind==='lanceFX'||kind==='throw'||kind==='iceShot'||kind==='strike'||kind==='bloodFX')continue;
   const unit=i<0&&root!==main?root:document.getElementById('unit'+i);
   if(!unit)continue;
   const r=unit.getBoundingClientRect(), el=document.createElement('div');
   el.className='fx '+kind;
   if(game.key==='blood'||i>=0)el.style.textShadow='0 1px 3px #120720,0 0 5px #120720,0 0 8px #120720';
   el.style.left=r.left+r.width/2+'px';
   el.style.top=r.top+r.height*.52+'px';
   el.textContent=label;
   const lance=flight?.lances.has(event);
   const delay=Math.max(lance?0:count[i]||0,flight?.delays.get(event)||0,game.stage===17&&i<0&&actor.played===0?220:0);
   if(lance){
     el.style.color='#e3bcff';
     el.style.left=(r.left+r.width*(.25+.22*((hits[i]||0)%3)))+'px';
   }
   if(kind==='strength')el.style.top=r.top+r.height*.21+'px';
   if(kind==='crit')el.style.top=r.top+r.height*.35+'px';
   else count[i]=delay+100;
   el.style.animationDelay=delay+'ms';
   document.querySelector('#effects').append(el);
   if(kind==='hit'&&i>=0&&event[3]>0){
     const index=hits[i]||0;
     hitFX.add(unit,actor.key,event[3],delay,index,flight);
     hits[i]=index+1;
   }
   if(kind==='hit'&&i<0)root.animate([{transform:'translateX(4px)'},{transform:'translateX(-3px)'},{transform:'none'}],{duration:170,delay});
   setTimeout(()=>el.remove(),delay+760);
 }
}
function useCard(index,held=false){
 if(window.online?.duo){
   if(selected===index&&!held)return cancel();
   const card=cards[game.hand[index]];
   if(!held&&selected<0&&card.needsObject){selected=index;battle();return}
   const arg=selected>=0?selected:index;
   online.send('play',arg,{held,target:game.target,id:(held?game.reserve:game.hand)[arg],material:selected>=0?index:null});
   return;
 }
 if(held){
   if(game.play(index,undefined,true))resolveAction();
   return;
 }
 if(selected===index)return cancel();
 const card=cards[game.hand[index]];
 if(card.needsObject){selected=index;battle();return}
 if(selected>=0?game.play(selected,index):game.play(index))resolveAction();
}
function requestEnd(button){
 if(pendingEnd||game?.phase!=='battle'||Number(button.dataset.turn)!==game.turn)return;
 pendingEnd={run:game,turn:game.turn};
 if(busy){
   button.disabled=true;
   button.textContent='終了受付済み';
 }
 flushEnd();
}
function flushEnd(){
 if(busy||!pendingEnd)return;
 const {run,turn}=pendingEnd;
 pendingEnd=null;
 if(run!==game||game.phase!=='battle'||game.turn!==turn)return;
 if(window.online?.duo)return online.send('end');
 game.end();
 resolveAction();
}
function fadeDefeated(flight){
 // Each enemy fades on its own final hit, including staggered area attacks.
 const lastHit=new Map(flight.hits.map(hit=>[hit.i,hit.delay]));
 const duration=450;
 let finish=0;
 for(const enemy of game.enemies){
   if(enemy.hp)continue;
   const unit=document.getElementById('unit'+enemy.i);
   if(!unit)continue;
   const delay=lastHit.get(enemy.i)??flight.impact;
   unit.style.pointerEvents='none';
   unit.querySelector('.health div').animate([{width:'0%'}],{delay,duration:100,fill:'forwards'});
   for(const label of unit.querySelectorAll('.intent,.plate')){
     label.animate([{opacity:1},{opacity:0}],{delay,duration:180,fill:'forwards'});
   }
   // Move the wrapper so the sprite's hit recoil can finish independently.
   unit.animate([
     {opacity:1,translate:'0 0',offset:.18},
     {opacity:0,translate:'0 5%'}
   ],{delay,duration,fill:'forwards',easing:'ease-in'});
   finish=Math.max(finish,delay+duration);
 }
 return finish;
}
function effectSpeed(){return game?.lab&&window.lab?.speed==="2"?2:1}
function resolveAction(){
 busy=game.phase!=='battle';
 tone(game.events.some(e=>e[2]==='hit')?165:650);
 const cast=capturePower(game.events);
 const flight=motion&&throwFX.play(game.events);
 const removed=flight&&main.querySelectorAll('.foe').length>game.enemies.filter(e=>e.hp).length;
 if(!busy&&!removed)render();
 animate(flight,cast);
 const fadeEnd=removed?fadeDefeated(flight):0;
 if(effectSpeed()>1)for(const a of document.getAnimations())a.playbackRate=2;
 if(busy||removed){
   const delay=Math.max(fadeEnd,motion?(flight?.impact||0)+(busy?610:215):0);
   busy=true;
   setTimeout(()=>{busy=false;render();flushEnd()},delay/effectSpeed());
 }
}
function cancel(){
 if(dialog.open)dialog.close();
 else if(selected>=0){render()}
}
document.addEventListener('contextmenu',ev=>{ev.preventDefault();cancel()});
document.addEventListener('keydown',ev=>{if(ev.key==='Escape'){ev.preventDefault();cancel()}});
// The animation may replace the button between pointerdown and click.
document.addEventListener('pointerdown',ev=>{
 if(!busy||!ev.isPrimary||ev.button!==0)return;
 const button=ev.target.closest('[data-do="end"]');
 if(button)requestEnd(button);
});
document.addEventListener('click',ev=>{
 const b=ev.target.closest('button');
 if(!b||!b.dataset.do)return;
 const [cmd,arg]=b.dataset.do.split(':');
 if(cmd==='end')return requestEnd(b);
 if(!busy&&window.online?.duo&&online.command(cmd,arg))return;
 if(busy)return;
 tone();
 const piles={deck:'デッキ',draw:'山札（順不同）',discard:'捨て札',gone:'廃棄'};
 if(piles[cmd]){
   const list=game[cmd].slice();
   if(cmd==='draw')list.sort();
   return modal(piles[cmd]+'　'+list.length+' 枚',list.length?'<div class="list">'+list.map(id=>tile(id)).join('')+'</div>':'<p>カードはありません</p>');
 }
 switch(cmd){
 case 'foes':bestiary(arg);break;
 case 'foe':enemyInfo(+arg);break;
 case 'relics':showRelics(arg==='all');break;
 case 'catalog':library(...(arg?arg.split(','):[game?.key||'chain']));break;
 case 'inspect':inspectCard(arg);break;
 case 'help':case 'passive':help();break;
 case 'sound':sound=!sound;journal.write('sound',sound);if(!game?.coop)window.online?.sync();settings();break;
 case 'motion':motion=!motion;if(!game?.lab)journal.write('motion',motion);if(!game?.coop)window.online?.sync();document.body.classList.toggle('still',!motion);settings();break;
 case 'settings':settings();break;
 case 'quit':modal('タイトルに戻りますか？',btn('home','タイトルに戻る')+btn('close','続ける'));break;
 case 'home':dialog.close();if(window.online?.duo)online.leave();else title();break;
 case 'start':roster();break;
 case 'lab':window.lab?.show();break;
 case 'records':journal.show();break;
 case 'personal':journal.personal();break;
 case 'collection':journal.collection();break;
 case 'replay':journal.replay(+arg);break;
 case 'share':journal.share(+arg);break;
 case 'daily':{
   const today=new Date();
   const seed=today.getFullYear()*10000+(today.getMonth()+1)*100+today.getDate();
   dialog.close();roster();main.dataset.seed=seed;break;
 }
 case 'export':journal.download(arg);break;
 case 'seed':modal('シード指定','<p>0 ～ 4294967295 の整数を入力してください。</p><input id="seedInput" type="number" min="0" max="4294967295" required value="'+(game?.seed??0)+'"> '+btn('seedStart','キャラクター選択')+btn('daily','今日のシード'));break;
 case 'seedStart':{
   const input=document.querySelector('#seedInput');
   if(input.reportValidity()){dialog.close();roster();main.dataset.seed=input.valueAsNumber}
   break;
 }
 case 'resume':{const g=journal.resume();if(g){game=g;render()}break}
 case 'hero':if(window.lab){lab.start(arg,main.dataset.seed,Number(document.querySelector('#level')?.value||0));delete main.dataset.seed;break}if(journal.current()?.save){modal('保存中のランを上書きしますか？',btn('newRun:'+arg,'新しく開始','primary')+btn('close','戻る'));break}
 case 'newRun':dialog.close();game=journal.begin(arg,main.dataset.seed===undefined?undefined:Number(main.dataset.seed),Number(document.querySelector('#level')?.value||game?.difficulty||0));delete main.dataset.seed;render();break;
 case 'held':useCard(+arg,true);break;
 case 'cancel':case 'close':cancel();break;
 case 'play':useCard(+arg);break;
 case 'enemy':game.aim(+arg);battle();break;
 case 'skip':case 'choose':game.choose(arg);render();break;
 default:cityCommand(game,cmd,arg);
 }
});
title();

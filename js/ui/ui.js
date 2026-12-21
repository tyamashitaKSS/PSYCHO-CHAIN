'use strict';
const main=document.querySelector('main'), dialog=document.querySelector('dialog');
let game, selected=-1, sound=true, motion=true, busy=false;
let pendingEnd=null,fastMotion=false;
function alcorSprite(g){
 return '<div class="sprite alFighter" data-stance="'+(g.alcor.fire?'fire':'sword')+'"><span></span></div>';
}
function portrait(key){
 if(key==='alcor')return 'background:url(assets/images/alcor.png) center top / contain no-repeat';
 if(key==='kanade')return 'background:url(assets/images/kanade.png) center 35% / cover no-repeat';
 if(key==='eye')return 'background-image:url(assets/images/yato-fixed.png);background-size:contain;background-position:center bottom;background-repeat:no-repeat';
 return key==='chain'?'background-image:url(assets/images/fighters.png);background-size:300% 213.33%;background-position:0 0':
 'background-image:url(assets/images/heroes.png);background-size:300% 100%;background-position:'+(['blood','ice','eye'].indexOf(key)*50)+'% 0';
}
function levelPicker(){
 const max=window.lab?3:journal.read('level',0);
 return '<select id="level" aria-label="難易度" title="クリアで次の難度を解放。1段階ごとに敵HP＋15％、攻撃＋1">'+['標準','強襲 I','強襲 II','強襲 III'].map((name,i)=>'<option value="'+i+'" '+(i>max?'disabled':'')+'>'+name+(i>max?'　未解放':'')+'</option>').join('')+'</select>';
}
function roster(){
 gameAudio.scene(null);
 window.online?.reset();
 delete main.dataset.seed;
 game=null;
 main.innerHTML=`<section class="roster">
 <header>${btn('home','‹ タイトル')}${levelPicker()}<span class="line"></span>${toolbar()}</header>
 <div class="heroDetails"></div><div class="heroIcons" aria-label="異能力者を選択">${Object.entries(heroes).map(([key,h])=>btn('focusHero:'+key,
 '<span style="'+selectionPortrait(key)+'"><small>'+heroBetaLabel(key)+'</small></span>'+h.name,'','style="--tone:'+h.color+'"')).join('')}</div></section>`;
 selectHero('chain');
}
function info(g){return terms(statusPanel(g))}
function statusPanel(g){
 if(g.duet||g.alcor)return '';
 if(g.key==='chain')return '';
 if(g.key==='ice'){
   const effects=[g.free?'次 0コスト':'',g.repeat?'残響':'',g.debt?'次 エネルギー'+delta(-g.debt):'',g.drawDebt?'次 ドロー'+delta(-g.drawDebt):''].filter(Boolean).join(' / ');
   return effects?'<aside class="iceStatus">'+effects+'</aside>':'';
 }
 return g.key==='blood'?seals.blood(g):seals.eye(g);
}
function delta(n){return (n>0?'＋':'−')+Math.abs(n)}
const guides={
 alcor:'剣技は使用前の侵蝕率に応じて威力が上昇。'+alcorKit.criticalStart+'～99%で臨界。100%で炎技へ、0%で剣技に復帰。炎技の威力は常に2倍。火種で毎ターン最初の炎技使用時に1枚引く。上昇中は15%ごとに灰燼を1枚保留（1往復に最大6枚）。100%で灰燼を廃棄し極光剣に統合。灰燼1枚につき威力＋3。炎技と臨界中の剣技で累計灰燼数×2成長。初回生成前の臨界剣技も蓄積。',
 kanade:'交代で共鳴＋1、毎ターン初回は1枚引く。交代時は待機中の掛け合いを優先し、なければ交代先の掛け合いを即発動。即発動した効果は持ち越しません。毎ターン最初の掛け合いで2ブロック。独奏で追奏を1得る。相方の直接攻撃で全消費し、1につき2ダメージを追加。共演と合体技は直前の演者と掛け合いを維持。音紋は自分の印だけを1個3ダメージで起爆。共通カードはタップか上ドラッグで演者を選択。手札で変化したカードをドラッグして使用。タップで選び直せます。',
 blood:'闘争本能は発動後の自傷回数に応じて筋力を得ます。HP下の炎は次の成長が最も近い1枚の進捗です。HPを失った分だけ血液を獲得（最大20）。自傷はブロックを無視します。HP半分以下またはカード効果で戦闘終了まで獣化。次の戦闘では開始時のHPで再判定します。筋力は攻撃の各ヒットに加算。傷を参照しても傷は減りません。傷は蓄積し、敵のHPが傷の値以下になると即座に撃破します。HPゲージ左の金色が傷の範囲です。裂傷などで弱体を複数ターン付与し、敵が受けるダメージを25％増やせます。勝利時にHPを11回復。',
 ice:'時間加速カードは時の楔や雪隠れなどのカードで引くと、そのターンだけ0コストになります。氷鏡の盾で手札を上にドラッグするか、記憶の凍結で捨て札を山札へドラッグして次の1枚を仕込めます。初手・通常配布・異常物品のドローは対象外です。加速中は固有の追加効果も発動します。氷晶解放を使った後、破壊する氷弾を上にドラッグするとレベル分引けます。氷弾は手札の右側に最大5枚まで保留。通常の手札上限には含みません。セツナの周囲の氷槍は手札の氷弾に対応し、敵へのドラッグで1枚ずつ無料で発射できます。ターン開始時に氷弾→氷槍→氷塊→巨大氷塊→永久氷山と成長し、威力は'+iceIds.map(k=>cards[k].ice).join('→')+'。空き枠を超えた分は生成されません。凍結は1段階ごとに攻撃の威力が'+combatRules.frostPercent+'％上昇。攻撃ごとに凍結が'+combatRules.frostLoss+'減り、'+combatRules.frostLimit+'で攻撃すると砕氷して0に戻ります。連撃は1回、再演は別の攻撃として数えます。左から2個を合成した氷塊は成長しません。タイムリープは攻撃を最大'+cards.leap.tune.replays+'枚再演します。',
 eye:'深紅の死線を切断。基本威力14以下は刀、15以上は居合、防御は体術、強化は任意。連撃を1発でも完全防御すると自由死線を1本獲得。予告を優先し、通常は敵ごとに1攻撃で1本まで。天眼開放は複数本を切断。3本以上で死点穿ちを保留。基本威力は5＋5×切断数×（切断数−1）÷2。使用した相手の切断数だけリセット。陰と陽は各'+combatRules.stanceLimit+'まで持ち越し。片方が上限で専用必殺技を生成し、使用時かターン終了時にその側が0になります。両方が上限なら天地開闢に合体し、両方0になります。陰陽奥義はターン終了時に消滅します。構えの必要値だけが書かれた技は構えを消費しません。陽光返しは陰と陽を各1消費し、月下流水・日月交代は変換で消費します。抜刀は陽'+combatRules.iaiNeed+'、反撃は陰'+combatRules.iaiNeed+'で'+combatRules.iaiBase+'から'+combatRules.iaiBoost+'に強化。大居合は陰'+combatRules.voidNeed+'で強化。反撃は攻撃を受けた後に発動。未発動の反撃は持ち越せますが、ブロックは次ターンに消えます。'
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
function rarityName(id){return {common:'コモン',uncommon:'アンコモン',rare:'レア'}[relics[id]?.rarity]||''}
function relicIcon(id){
 const {art,name,desc,atlas,rarity,seriesArt}=relics[id];
 if(seriesArt!=null)return `<span class="relicIcon emblem relicSeries ${rarity}" style="background-position:${seriesArt%3*50}% ${Math.floor(seriesArt/3)*100}%" data-relic="${id}" data-hint="" role="img" aria-label="${rarityName(id)}　${name}　${desc}"></span>`;
 if(atlas!=null){
   const left=id==='decade'?10-(game?.attackClock||0):0;
   const hint=left?'　あと'+left+'回で威力2倍':'';
   return `<span class="relicIcon emblem ${rarity}" style="background-position:${atlas%6*20}% ${Math.floor(atlas/6)*20}%" data-relic="${id}" data-hint="${hint}" role="img" aria-label="${rarityName(id)}　${name}　${desc}${hint}">${left?'<i>'+left+'</i>':''}</span>`;
 }
 if(relics[id].boss)return `<span class="relicIcon emblem coreIcon ${rarity}" style="background-position:${art%6*20}% ${Math.floor(art/6)*50}%" data-relic="${id}" data-hint="" role="img" aria-label="${name}　${desc}"></span>`;
 const steps={signal:3-(game?.turn%3),phones:3-game?.played,punch:4-game?.played};
 const n=steps[id];
 const count=game?.phase==='battle'&&n>0?'<i>'+n+'</i>':'';
 const hint=count?'　あと'+n+(id==='signal'?'ターン':'枚'):'';
 return `<span class="relicIcon" data-relic="${id}" data-hint="${hint}" role="img" aria-label="${name}　${desc}${hint}" style="background-position:${art%4*100/3}% ${Math.floor(art/4)*100/3}%">${count}</span>`;
}
function relicInfo(id,tag=''){
 const r=relics[id];
 return relicIcon(id)+'<span class="relicCopy"><strong>'+r.name+'</strong><small class="grade '+r.rarity+'">'+rarityName(id)+'　'+
   (r.kuze?'久世限定':tag||(r.boss?'ボス限定':r.owner?heroes[r.owner].name+' 専用':'共通'))+'</small><span>'+terms(r.desc)+'</span></span>';
}
function showRelics(all=false){
 const rank=id=>relics[id].kuze?4:relics[id].boss?3:['common','uncommon','rare'].indexOf(relics[id].rarity);
 const ids=all||!game?Object.keys(relics).sort((a,b)=>rank(a)-rank(b)):game.relics;
 const tabs=game?'<nav>'+btn('relics','所持品　'+game.relics.length,all?'':'primary')+
   btn('relics:all','全物品　'+Object.keys(relics).length,all?'primary':'')+'</nav>':'';
 modal('異常物品'+(all||!game?'図鑑':''),tabs+
  '<p>通常品は宝箱・イベント・強敵・ショップなどから入手。久世限定品は第2面の開始時に1個だけ選べます。ボス限定品は第1・2面クリア時に1個ずつ入手。効果はこのラン中、自動で発動します。</p>'+
  (ids.length?'<div class="relicList">'+ids.map(id=>'<div class="relicRow">'+relicInfo(id,all&&game?.owns(id)?'所持中':'')+'</div>').join('')+'</div>':'<p>まだ異常物品を持っていません。</p>'));
}
function toolbar(){
 return (window.lab?btn('lab','検証'):'')+relicButton()+btn('help',icon('help'),'tool','aria-label="遊び方"')+btn('settings',icon('settings'),'tool','aria-label="設定"');
}
const aliceStories=[
 [
   '貴方が、この世界を救ってくださる方ですか？',
   'この絵本の最後のページには、街のみんなが笑っている絵があったんです。',
   'でも、ある朝、本を開いたら……そこだけ、真っ白になっていて。',
   '私の名前はアリス。どうか、この物語にハッピーエンドを取り戻してください',
   '貴方の旅に役立ちそうなものを、本の中から見つけてきました。'
 ],
 [
   'おかえりなさい。……また貴方に会えて、うれしいです。',
   '長い旅、お疲れさまでした。少しだけ、ここで休んでいきませんか？',
   'ほら、前に貴方が通った道に、小さな花が咲いたんですよ。',
   '今度は何が待っているのでしょう。出発の支度なら、私にもお手伝いさせてください。'
 ],
 [
   'あっ、その足音。やっぱり貴方でしたね。',
   '何度もこの街のために歩いてくださって、ありがとうございます。',
   '本を開くたびに、道は変わってしまうけれど……貴方が歩いた道は、私が覚えています。',
   '今日は、どれを持っていきましょうか？'
 ],
 [
   'おかえりなさい。今日は、貴方に見せたいものがあるんです。',
   'この本の余白にね、貴方の冒険を少しずつ書き留めていたんです。ほら、もうこんなに。',
   'ここまで、本当にお疲れさまでした。次のページは、貴方のペースでめくってくださいね。',
   '……そうだ。栞を挟んだところに、贈り物を用意しておいたんでした。'
 ]
];
const aliceReunions={
 won:[
   [
     'おかえりなさい！　見てください、最後のページに絵が戻ったんです！',
     '街のみんなが笑っていて……あの橋の上に、貴方もちゃんと描かれていますよ。',
     '私たちのハッピーエンドを取り戻してくださって、本当にありがとうございます。'
   ],
   [
     'あっ、街を救った英雄のお帰りですね。……ふふ、少し照れますか？',
     'あれから毎晩、子どもたちにせがまれるんです。貴方が街を救ったお話を、もう一度って。',
     '私も、最後の一行を読むのが楽しみで。今では本を開かなくても読めるんですよ。'
   ],
   [
     'おかえりなさい。貴方が救ってくださった街から、お手紙が届いていますよ。',
     '『明日から、またパン屋を開きます。最初のひとつは、あなたのために焼いておきます』',
     '……あの日の続きを、みんなが生きているんですね。'
   ]
 ],
 lost:[
   [
     'おかえりなさい。……よかった。また貴方の声が聞けて。',
     'あの戦いのあと、本の続きをどんなに探しても、貴方の姿が見つからなかったんです。',
     '今日は少し、ここで休んでいきませんか？　貴方の好きなお話を読みますよ。'
   ],
   [
     'おかえりなさい。前の旅は、悔しいところで終わってしまいましたね。',
     '貴方が倒れたページに、栞を挟んでおきました。',
     'いつかそこを通り過ぎたら、一緒にこの栞を、次のページへ移しましょうね。'
   ],
   [
     'ああ、貴方だ。あの戦いに敗れても、またここへ来てくださったんですね。',
     '何度も立ち上がるのが、どんなに大変なことか……私、少しずつわかってきました。',
     '本当にお疲れさまでした。次のページをめくるのは、貴方の心が決まってからでいいんですよ。'
   ]
 ]
};
let aliceLines;
function aliceKey(g){
 return 'pc.alice.'+(g.lab?'lab':g.coop?'coop':'solo');
}
function aliceStory(g){
 const key=aliceKey(g);
 const id=g.record?.id??g.seed;
 let visit=journal.read(key,null);
 // Reopening the same save or reconnecting to a party isn't a new visit.
 if(visit?.id!==id){
   const last=g.lab||g.coop?null:journal.read(journal.archive,[])[0];
   const outcome=last?(last.id!==visit?.lastResult?last.phase:undefined):visit?.finished;
   const story=visit||last?1+(visit?.story||0)%(aliceStories.length-1):0;
   visit={id,story,outcome,lastResult:last?.id};
   journal.write(key,visit);
 }
 const lines=aliceStories[visit.story]||aliceStories[0];
 const reunion=aliceReunions[visit.outcome]?.[visit.story-1];
 return reunion?[...reunion,lines.at(-1)]:lines;
}
function opening(page=0){
 if(page===0)aliceLines=aliceStory(game);
 const last=page===aliceLines.length-1;
 main.innerHTML=`<section class="opening">
 ${btn(last?'showGifts':'opening:'+(page+1),`
   <span class="aliceDialogue">
     <strong>アリス</strong>
     <span>「${aliceLines[page]}」</span>
     <small>${last?'贈り物を選ぶ':'次へ'} ${icon('arrow')}</small>
   </span>`,'readOpening')}
 ${last?'':btn('showGifts','スキップ','skipOpening')}
 </section>`;
 main.querySelector('.readOpening').focus({preventScroll:true});
}
function title(){
 fastMotion=journal.read('fastMotion',false);sound=journal.read('sound',true);
 gameAudio.load(sound);gameAudio.scene(null);
 motion=journal.read('motion',true);document.body.classList.toggle('still',!motion);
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
 </div><footer>PROTOTYPE　/　22 <span></span><a href="patch-notes.html?v=wheelDirect1" style="color:#81f2df;font-size:1.15em">パッチノート</a><span></span> 選択可能 06組　／　全 3 面・39 地点</footer></section>`;
}
function art(i){return (i>=16?'background-image:url(assets/images/skills.png);':'')+'background-position:'+i%4*100/3+'% '+Math.floor(i%16/4)*100/3+'%'}
const tierLabels={basic:'ベーシック',common:'コモン',uncommon:'アンコモン',rare:'レア'};
function swordBadge(level,damage){
 const flame='<path d="M6 0Q14 8 10 12Q5 17 1 12Q-1 9 2 5L4 8Q7 5 6 0Z"/>';
 return '<span class="swordMeter">'+Array.from({length:3},(_,i)=>'<svg viewBox="0 0 12 15" fill="'+(damage>=30*(i+1)?'currentColor':'#554552')+'">'+flame+'</svg>').join('')+' ×'+level+'</span>';
}
function illustration(c,thumbnail=false){
 const custom=seals.art(c,thumbnail,game?.alcor?.sword?.damage||0);
 if(custom)return custom;
 if(c.rarity!=='rare')return art(c.art);
 return 'background-image:url(assets/images/rare-'+c.owner+'.png);background-size:500% 200%;background-position:'+
   (c.artIndex%5*25)+'% '+(c.artIndex<5?0:100)+'%';
}
const sharedLibrary={...sharedTiers,rare:[...sharedTiers.rare,...storyCards]};
const libraries={...heroes,shared:{name:"共通カード",tiers:sharedLibrary,pool:Object.values(sharedLibrary).flat()}};
function library(key='chain',tier='rare'){
 const h=libraries[key];
 if(!h.tiers[tier])tier='uncommon';
 const tabs=Object.keys(libraries).map(k=>btn('catalog:'+k+','+tier,libraries[k].name,k===key?'primary':'')).join('');
 const filters=Object.keys(tierLabels).filter(t=>h.tiers[t]).map(t=>btn('catalog:'+key+','+t,tierLabels[t]+'　'+h.tiers[t].length,t===tier?'primary':'')).join('');
 modal('カード図鑑　／　'+h.name+(key==='shared'?'　全 '+h.pool.length+' 種':'　報酬 '+h.pool.length+' 種・初期 '+h.tiers.basic.length+' 種'),
  '<div class="filters">'+tabs+'</div><div class="filters">'+filters+'</div><div class="list catalog">'+
  h.tiers[tier].map(id=>tile(id,'inspect:'+id)).join('')+'</div>');
}
function alcorCompare(id){
 const c=cards[id],s=c.fire?cards[c.pair]:c,f=cards[s.pair];
 const base=game?.alcor&&game.phase==='battle'?[s,f].filter(x=>x.value>0).map(x=>
   '<p>'+(x.fire?'炎技':'剣技')+'　基本 '+x.value+' ／ 補正後 '+alcorKit.value(game,x)+'</p>').join(''):'';
 return '<section class="alCompare"><div class="compare"><div>剣技'+tile(s.id)+'</div><div>炎技'+tile(f.id)+'</div></div>'+base+
   '<button type="button" data-variant="'+(s.base||s.upgrade)+'">'+(s.base?'強化前':'強化後')+'を見る</button></section>';
}
dialog.addEventListener('click',ev=>{
 const id=ev.target.dataset.variant;
 if(id)ev.target.closest('.alCompare').outerHTML=alcorCompare(id);
});
function inspectCard(id){
 const c=cards[id],key=c.shared?'shared':c.owner,h=libraries[key];
 if(c.type==='状態異常')return modal('状態異常',tile(id)+'<p>'+terms(c.desc)+'</p><p>戦闘終了時に消滅します。</p>');
 if(c.fused)return modal('極光剣',tile(id)+'<p>'+c.desc+' 灰燼1枚につき威力＋3。炎技・臨界中の剣技ごとに累計灰燼数×2成長。</p>');
 if(c.pair)return modal(h.name+'　／　'+tierLabels[c.rarity],alcorCompare(id)+btn('catalog:'+key+','+c.rarity,'‹ 一覧に戻る'));
 modal(h.name+'　／　'+tierLabels[c.rarity],
  '<div class="detail">'+tile(id)+'<article><h3>'+c.name+'</h3>'+
  '<h4>コスト '+c.cost+'　'+terms(cardFace.label(c))+'</h4>'+
  '<p>'+terms(c.desc+(c.exile&&!c.desc.includes('廃棄')?'　廃棄':''))+'</p><p>'+(c.bossPower?'ボス撃破時のレア報酬限定':storyCards.includes(c.base||id)?'冒険開始時のアリスの贈り物限定':c.cityCard?'ショップ・残留思念限定':c.origin?'天音礼生・光刃の錬成限定':c.rarity==='basic'?'初期デッキ専用':h.pool.includes(c.base||id)?'戦闘報酬・ショップ・イベント':'現在は通常入手不可')+'</p>'+
   btn('inspect:'+(c.upgrade||c.base),c.base?'通常版を見る':'強化後を見る','primary')+' '+
   btn('catalog:'+key+','+c.rarity,'‹ 一覧に戻る')+'</article></div>');
}
function lanceArt(c){
 if(c.atlas!=null||seals.hasPanel(c))return '';
 if(!c.tune?.lancePower&&!c.tune?.lanceAll)return '';
 const extra=(c.base||c.id)==='beam'?[-26,-13,13,26]:c.tune.lanceAll?[-19,19]:[];
 const rays=[...extra,0].map(angle=>'<g transform="rotate('+angle+' 80 55)"><path d="M-10 55H65" stroke="#ce96ff" stroke-width="6" stroke-dasharray="8 2"/><path d="M-10 55H70" stroke="#220e39" stroke-width="2"/><path d="M46 55 78 50 61 42 155 55 61 68 78 60Z" fill="#170924" stroke="#f4d8ff" stroke-width="1.6"/><path d="M72 47 145 55H85L65 62 81 55Z" fill="#b772ff"/></g>');
 return '<svg class="lanceArt" aria-hidden="true" viewBox="0 0 160 110"><g transform="rotate(-28 80 55)">'+rays.join('')+'</g></svg>';
}
function blockText(c,text){
 const v=c.tune,base=c.base||c.id;
 const amount=n=>'<em class="reducedBlock">'+game.blockGain(n)+'</em>';
 if(v.exhaustShield)return text;
 if(base==='skin'||v.beastGuard!=null)return amount(v.block)+'ブロック。獣化時は'+amount(v.beastBlock??v.block+v.beastGuard);
 if(base==='winter')return amount(v.block+game.reserve.length*v.scale)+'ブロック（保留込み）';
 if(v.heldWall!=null)return amount(v.heldWall+6*game.reserve.length)+'ブロック（保留込み）';
 if(v.boundWall!=null)return amount(v.boundWall+2*game.enemies[game.target].bind)+'ブロック（拘束込み）';
 return text.replace(/(\d+)(?=\s*ブロック)/g,n=>amount(Number(n)));
}
function alcorText(c){
 const delta=alcorKit.invasionDelta(game,c);
 const change='侵蝕率'+(delta>=0?'＋':'−')+Math.abs(delta)+'%';
 const amount=alcorKit.value(game,c)+(c.value>0?game.strength:0);
 if(c.crit&&alcorKit.critical(game))return amount+(c.value>0?'ダメージ':'ブロック')+'（臨界）。'+(c.n===9?'捨て札の1枚を山札の上へ。':'')+change;
 let text=c.desc.replace(/侵蝕率.*$/,change);
 if(c.n===44&&!c.fire&&alcorKit.critical(game))text=text.replace('×2。臨界で計4回','×4（臨界）');
 if(c.value>0){
   text=text.replace(/\d+ダメージ/,amount+'ダメージ').replace(/。＋手札の灰燼×\d/,'');
   if(c.crit)text=text.replace(/臨界で\d+/,'臨界で基本'+c.crit);
   if(c.n===32&&!c.fire&&alcorKit.critical(game))text=text.replace(/追加全体(\d+)/,(_,n)=>'追加全体'+alcorKit.boosted(game,+n));
 }
 return text;
}
function tile(id,cmd='',css='',c=cards[id]){
 const sword=c.fused&&game?.alcor?.sword;
 if(sword)css+=' aurora tier'+Math.min(3,Math.floor(sword.damage/30));
 const obj=c.atk, inHand=cmd.startsWith('play');
 const base=c.origin||c.base||id;
 if(c.base)css+=' enhanced';
 const picking=inHand&&selected>=0;
 const index=Number(cmd.split(':')[1]);
 const chosen=picking&&index===selected&&base!=='barricade';
 if(chosen)css+=' chosen';
 const source=picking&&cards[game.hand[selected]].returnFrom;
 if(id==='knFinal'&&cmd.startsWith('held:')&&!game.canPlay(index,true))css+=' needsEnergy';
 const disabled=inHand&&(picking?(source?source!=='hand'||index===selected:!obj&&!chosen):!game.canPlay(index));
 const type=cardFace.label(c);
 const sealed=inHand&&ailments.sealed(game,index);
 if(sealed)css+=' isSealed';
 if(c.bossPower)css+=' bossPower';
 if(c.ailment)css+=' ailCard';
 if(c.owner||c.shared||c.ailment)css+=' '+cardFace.kind(c);
 const wheelPick=cmd.startsWith('pickSlot:')&&game?.wheelPending;
 const stopped=(inHand||wheelPick)&&game.isAccelerated(index);
 const fixed=inHand&&game.fixedKeys?.includes(game.handKeys[index]);
 if(c.timeStop||stopped)css+=stopped?' stopActive':' stopCard';
 const retained=inHand&&(fixed||c.keep||game.retained?.includes(game.handKeys[index]));
 if(retained)css+=' retainedCard';
 const glow=(inHand||cmd.startsWith('held:'))&&game.duet&&!c.bossPower&&c.owner==='kanade'&&duetUI.glow(c,index,disabled,!inHand);
 if(glow)css+=' '+glow.cls;
 if(c.owner==='alcor')css+=' alCard'+(c.fire&&!disabled?' burning':'')+(inHand&&!disabled&&c.critical&&alcorKit.critical(game)?' alCritical':'');
 const shift=inHand&&c.fire&&game.alcor?.doubles?'炎天 ×'+(1+(game.alcor.reps?.[0]||1)):inHand&&!disabled&&c.owner==='alcor'?alcorKit.shiftLabel(game,c):'';
 const label=c.bossPower?'レア・パワー':c.pair?(c.fire?'♨ 炎技':'◢ 剣技')+'・'+type:c.form!=null?(c.form?'攻撃型':'防御型')+'・合体技':c.owner==='kanade'?(retained?'保留・':'')+duetKit.roles[c.actor]+'・'+type:fixed?'時間固定・'+type:retained?'保留・'+type:c.shared?'共通・'+type:!c.owner?type:tierLabels[c.rarity]+'・'+type;
 const volley=inHand&&(c.tune.lancePower||c.tune.lanceAll)?game.lancePreview(c):null;
 const forge=picking&&cards[game.hand[selected]].tune.forge;
 const iai=inHand&&(base==='drawblade'||c.actions?.some(([op])=>op==='iai'));
 const charged=(inHand&&(c.tune.needYin||c.tune.needYang)&&game.canPlay(index))||iai&&Math.min(combatRules.stanceLimit,game.yang+(c.tune.yang||0))>=combatRules.iaiNeed;
 if(charged)css+=' charged';
 const held=cmd.startsWith('held:'),point=id==='deathPoint'&&held;
 const combatFace=inHand||held||css.includes('performCard');
 const cost=c.unusable||id==='alAsh'?'―':picking&&obj?0:inHand||held||wheelPick?game.cost(index,held):c.cost;
 let effect=id==='timeBomb'&&inHand?'保留。あと'+game.fuse+'ターンで15ダメージ。使用で解除・廃棄。':sword?sword.damage+'ダメージ<br>灰燼'+sword.ashes+'枚　成長＋'+2*sword.ashes:inHand&&c.pair?alcorText(c):glow?.text?glow.text:point?'切断3本以上。ブロック無視。対象の切断数を0にする。保留・消滅':c.timeStop?c.desc.replace("。時間加速","<br>時間加速 "):inHand&&base==='recycle'?game.displayedAttack(game.recycleDamage(c))+' ダメージ（廃棄物体から算出）':
   volley?c.desc.replace(/威力\d+の鎖槍(を連射数?の\d+倍発射)?/, '鎖槍 '+game.displayedAttack(volley.power)+' × '+volley.count).replace(/拘束中は威力＋\d+/,note=>game.enemies[game.target]?.bind?'拘束補正込み':note):c.desc;
 if(inHand&&base==='blood_鮮血葬送'){
   effect='血液'+c.tune.pay+'消費。敵全体に'+game.funeralDamage(c,c.tune.pay)+'ダメージ。'+
     (game.beast?'累計消費'+(game.bloodSpent||0)+'＋今回分を反映':'獣化中は累計消費で威力増加');
 }
 if(inHand&&base==='ice_終末時計'){
   const count=game.acceleratedCount;
   if(stopped)effect=effect.replace(String(c.tune.hit),String(c.tune.hit+count*(c.base?6:5)));
   effect=effect.replace('戦闘中の加速使用数','加速'+count+'回');
 }
 if(combatFace&&c.ultimate&&!point){
   const power=c.tune.moonGuard||c.tune.sunStrike||c.tune.eclipse||(id===duetKit.finale&&c.form!==0?20:0);
   if(power)effect=effect.replace(String(power),String(game.displayedAttack(power)));
 }
 const desc=c.bossPower?(c.ethereal?'<i>エセリアル</i><br>':'')+c.lines.join('<br>'):obj?(forge?'廃棄して速射鎖槍を'+forge+'枚生成':picking?'防壁 ＋'+game.blockGain(game.barricadeBlock(id,cards[game.hand[selected]]))+' ブロック<br>'+(id==='auto'?c.desc:'物体を廃棄'):
   '投擲 '+(inHand?game.displayedAttack(game.objectAttack(id)):game.objectAttack(id))+(c.desc?'<br>'+c.desc:'')):(combatFace&&game.dexterity&&!glow?.text?blockText(c,effect):effect)+(c.exile&&!effect.includes('廃棄')?' <i>廃棄</i>':'');
 return btn(cmd,`<div class="art${seals.hasPanel(c)?" individual":""}" data-owner="${c.owner||''}" style="${illustration(c)}">${lanceArt(c)}</div>${cardFace.frame(c)}${sealed?'<span class="ailLock">封印中</span>':''}${sword?swordBadge(sword.level,sword.damage):""}${shift?'<span class="alShift">'+shift+'</span>':''}${seals.badge(c,inHand?game:null)}${glow?.badge||''}<b class="cost" data-term="コスト">${cost}</b>${inHand&&game.bossPower==='BERSERK'&&!disabled&&cost>game.energy?'<span class="bloodPrice">自傷'+(cost-game.energy)*3+'</span>':''}
 ${c.timeStop||stopped?'<span class="clockMark" data-term="時間加速"><svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="9"/><path d="M12 5v7l5 3"/></svg>'+(stopped?'加速中':'時間加速')+'</span>':''}
 <small>${terms(label)}</small><strong>${obj?terms(c.name):c.name}</strong><div class="desc${c.bossPower||desc.replace(/<[^>]*>/g,'').length>36?' dense':''}">${point?seals.pointPower(game):""}${terms(desc)}</div>`,
 'card '+(obj?'object ':'')+css,disabled?'disabled':'');
}
function foeArt(id,device){
 if(device)return 'background:'+sectorArt.device(device)+' center / contain no-repeat';
 if(encounters[id]?.sector){
   const n=id-18;
   // Atlas gutters vary slightly; sample inside the empty space between silhouettes.
   const sheet=2+Math.floor(n/6),top=n%6<3;
   const edges=sheet===3?[0,510,1010,1536]:sheet===6?[0,502,1020,1536]:[0,504,1024,1536];
   const left=edges[n%3],width=edges[n%3+1]-left;
   const split=sheet===6?465:sheet===3?503:512;
   const position=left*100/(1536-width)+'% '+(top?0:100)+'% / '+153600/width+'% '+102400/(top?split:1024-split)+'% no-repeat';
   if(sheet===3||sheet===7)return 'background:none;--cutout:'+position+';--atlas:var(--atlas-'+sheet+')';
   return 'background:url(assets/images/foes-'+sheet+'.png) '+position;
 }
 if(Number(id)===17)return 'background:url(assets/images/gaius.png) center / contain no-repeat';
 const cell=id<5?id+1:(id-5)%6;
 const src=id<5?'fighters':id<11?'foes-0':'foes-1';
 // Row boundaries differ slightly between the generated sprite sheets.
 const height=src==='foes-0'?200:cell<3?213.33:188.235;
 if(id>=14&&id<=16){
   const edges=[0,476,1039,1536],left=edges[id-14],width=edges[id-13]-left;
   return 'background-image:url(assets/images/'+src+'.png);background-size:'+153600/width+'% '+height+'%;background-position:'+100*left/(1536-width)+'% 100%';
 }
 return (Number(id)===2?'scale:-1 1;':'')+'background-image:url(assets/images/'+src+'.png);background-size:300% '+height+'%;background-position:'+cell%3*50+'% '+(cell<3?0:100)+'%';
}
function bestiary(kind='fight'){
 const tabs=['fight','elite','boss'].map(k=>btn('foes:'+k,routeTypes[k][0]+'　'+encounters.filter(s=>s.kind===k).length,k===kind?'primary':'')).join('');
 const list=encounters.map((s,id)=>s.kind===kind?btn('foe:'+id,
   '<div class="foeArt" style="'+foeArt(id)+'"></div><strong>'+s.name+'</strong><small data-foe="'+id+'">'+s.trait+'</small>','specimen'):'').join('');
 modal('敵図鑑　／　全 '+encounters.length+' 種','<div class="filters">'+tabs+'</div><div class="specimens">'+list+'</div>');
}
function enemyInfo(id){
 const spec=encounters[id],active=game?.phase==='battle'&&game.enemies.some(e=>e.hp&&(e.stage??game.stage)===id);
 const r=ailments.rule(id,active?game:null);
 const moves=spec.moves.map(([v,h=1,m],i)=>{
   const action=v<0?'ブロック '+(-v):v===0?'筋力 ＋'+(m?.strength??1):'攻撃 '+v+(h>1?' × '+h:'');
   const label=m?m.name+'　'+(m.startStrength?'筋力 ＋'+m.startStrength+' → ':'')+action+(m.guard?' ＋ ブロック '+m.guard:'')+(m.frail?' ＋ 弱体1T':''):action;
   const solo=active&&id===10&&game.enemies.some(e=>!e.hp);
   const current=active&&!solo&&game.intent(game.enemies[game.target]).index===i;
   return '<b class="'+(current?'current':'')+'">'+(spec.sector===2?tideNames[i]:i+1)+'　'+label+'</b>';
 }).join('');
 modal(routeTypes[spec.kind][0]+'　／　'+spec.place,`<div class="foeDetail">
 <div class="foeArt" style="${foeArt(id)}"></div><article><h3>${spec.name}</h3>
 <h4>◆ ${spec.trait}</h4>${terms(spec.rule)}
 <h4>基本行動　／　繰り返し</h4><div class="sequence">${moves}</div>
 <small>基本値は進行度や状態で変化します。戦闘中は頭上の予告を確認してください。</small>
 <p>${r?'<b>◆ '+r.text+'</b><br>'+(cards[r.id]?cards[r.id].desc+'<br>':''):''}${terms(spec.tip)}</p>${btn('foes:'+spec.kind,'敵図鑑')}${btn('close','戻る','plain')}</article></div>`);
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
function blockShield(block){
 if(!(block>0))return '';
 const size=String(block).length;
 return '<b class="blockShield" data-term="ブロック" aria-label="ブロック '+block+'">'+
   '<svg viewBox="0 0 40 40" aria-hidden="true"><path d="M20 2 Q28 6 38 6 L37 19 Q36 31 20 38 Q4 31 3 19 L2 6 Q12 6 20 2Z" fill="#104899" stroke="#aff4ff" stroke-width="2"/>'+
   '<path d="M5 9 Q12 9 20 5 Q28 9 35 9 L34 16 H6Z" fill="#398def"/>'+
   '<text x="20" y="26" text-anchor="middle" font-size="'+(size<=2?21:16)+'" '+(size>3?'textLength="31" lengthAdjust="spacingAndGlyphs"':'')+'>'+block+'</text></svg></b>';
}
function healthBar(hp,max,block,marks=''){
 return '<div class="healthRow">'+blockShield(block)+'<div class="health"><div style="width:'+hp/max*100+'%"></div>'+marks+'</div></div>';
}
function fighter(e){
 const hero=!e,stage=e?.stage??game.stage;
 const {hp,block,max}=e||game;
 if(!hp&&(!hero||!game.coop))return '';
 let intent='', tags='', marks='';
 if(e){
   const {value,attack,hits,base,notice,guard,move,strength,ailment}=game.intent(e);
   intent=value<0?icon('shield')+'ブロック '+(-value):!value?(e.device?'支援':'強化 ＋'+strength):icon('sword')+(attack!==base?'<s>'+base+'</s> ':'')+attack+(hits>1?' × '+hits:'');
   if(move.name){
     intent=move.name+'　'+intent+(move.guard?'　'+icon('shield')+guard:'');
   }
   if(e.str)tags+=statusIcon('筋力','+'+e.str);
   if(e.spectral)tags+='<b class="notice" data-hint="'+glossary.霊体化+'">霊体化 1T・各1まで</b>';
   if(ailment){
     const card=cards[ailment.id];
     intent+='<b class="ailIntent" data-foe="'+stage+'" data-hint="'+ailment.text+'。'+(card?.desc||glossary[ailment.id==='down'?'脱力':'弱体'])+(ailment.hit?' 完全ブロックで防止。':'')+'">'+
       (card?'<i style="'+illustration(card,true)+'"></i>':icon(ailment.id==='down'?'sword':'shield')+'↓')+ailment.label+'</b>';
   }
   tags+=debuffIcons(e.weak,e.down);
   if(e.frost)tags+=statusIcon('凍結',e.frost+'/'+combatRules.frostLimit,'現在の倍率 ×'+game.frostFactor(e.frost));
   if(e.wound){
     tags+=statusIcon('傷',e.wound);
     marks+='<i class="woundRange" style="width:'+Math.min(100,e.wound/max*100)+'%"></i>';
   }
   if(e.bind){
     const damage=game.bindDamage(e,[game,...(game.coop?window.online?.allies||[]:[])]);
     tags+=statusIcon('拘束',e.bind,'次のダメージ '+damage);
     marks+='<i class="bindRange" style="left:'+(hp-damage)/max*100+'%;width:'+damage/max*100+'%"></i>';
     if(hp-damage<=(e.spectral?0:e.wound))intent='行動前に撃破';
   }
   if(game.key==='eye')tags=seals.eyeStatus(game,e)+tags;
   if(notice)tags+='<b class="notice" data-foe="'+stage+'">'+notice+'</b>';
 }else{
   tags+=debuffIcons(game.frail,game.down);
   const mult=game.nextAttackMultiplier();
   if(game.strength)tags+=statusIcon('筋力','+'+game.strength);
   if(mult>1){
     const sources=[game.nerveReady&&'神経伝達加速',game.firstAttack&&game.owns('meteor')&&'落星の欠片',game.attackClock===9&&game.owns('decade')&&'十刻の懐中時計'];
     tags+=statusIcon('次の攻撃','×'+mult,sources.filter(Boolean).join('・'),'次の攻撃の威力が'+mult+'倍になります。');
   }
   if(game.dexterity)tags+=statusIcon('敏捷','+'+game.dexterity);
   const danger=game.endDamage();
   if(danger)tags+=statusIcon('終了時ダメージ',danger,'','現在の手札のままターンを終了した場合に受けるダメージです。');
   if(game.key==='chain')tags+=statusIcon('連射',game.volley+'/'+game.volleyLimit,'初期値 '+game.volleyBase);
   if(game.power)tags+=statusIcon('投擲威力','+'+game.power,'','物体を投げたときの威力が上がります。');
   if(game.personalWound)tags+=statusIcon('傷',game.personalWound,'','傷が残りHP以上になると戦闘不能になります。');
   if(game.echo)tags+=statusIcon('拘束追加','+'+game.echo,'','拘束の継続ダメージが追加で発動します。');
 }
 const duet=hero&&game.duet;
 const count=e&&game.duet?.marks[e.i];
 if(count){
   const burst=game.effectPower(e,game.attackPower(duetKit.burstDamage(game,count)));
   tags=statusIcon('音紋',count,'起爆ダメージ '+burst)+tags;
 }
 const status='<div class="tags">'+tags+'</div>'+(hero&&game.activePowers.length?'<div class="powerRow">'+powerIcons(game)+'</div>':'');
 const boss=e&&game.stage===17?'gaius aura'+Math.min(3,Math.floor(e.str/3))+(game.intent(e).move.heavy?' heavy':''):'';
 return `<button id="unit${hero?-1:e.i}" class="unit ${hero?'hero':'foe'} ${boss}${e?.device?' device':''}" ${hero?'data-do="passive"':'tabindex="-1"'}>
 <span class="intent">${intent}</span>${hero&&game.key==='chain'?throwFX.gates(game.volley):''}
 ${hero&&game.alcor?alcorSprite(game):hero&&game.duet?duetUI.sprite(game.duet):`<div class="sprite${hero&&game.beast?' beast':''}" style="${hero?portrait(game.key):foeArt(stage,e.device)}">${e&&game.key==="eye"?seals.lines(game,e):""}</div>`}
 ${hero&&game.key==='ice'?game.reserve.map(iceFX.spear).join(''):''}<div class="plate"><div>${hero?game.hero.name:e.name}<strong>${hp} / ${max}</strong></div>
 ${healthBar(hp,max,block,marks)}
 ${hero&&game.alcor?alcorGauge(game):''}
 ${duet?'':status}</div>${duet?duetUI.gauge(game)+status:''}</button>
 ${duet?btn('passive',duetUI.meter(game),'duetStatus'):''}`;
}
function battle(skipDeal=false){
 sectorSkin(game);
 const g=game, c=cards[g.hand[selected]],old=handFX.capture();
 const focus=g.enemies[g.target]?.stage??g.stage, spec=encounters[focus];
 const unlinked=g.enemies[0].stage!=null&&spec.sector===3&&!g.enemies.some(e=>e.hp&&e.owner===(g.enemies[g.target]?.owner??g.target));
 const tip=unlinked?'対応する装置なし。本体をすべて倒すと勝利。':spec.tip;
 const relicOffset=main.querySelector('.relicRail')?.scrollLeft||0;
 const breath=main.querySelector('#unit-1 .sprite')?.getAnimations().find(a=>a.animationName==='breathe')?.currentTime;
 const previousLines=g.key==="eye"&&seals.captureLines();
 const count=g.hand.length+g.reserve.length;
 const compact=g.key==='ice'&&count>10&&g.reserve.length>0;
 const stacked=compact?g.hand.length:count;
 const available=compact?77-6.7*g.reserve.length:77;
 const oldSpears=main.querySelectorAll('#unit-1 .iceSpear');
 let prompt=g.wheelPending?'<b>運命の輪</b> 廃棄する手札を'+g.wheelPending+'枚選んでください。':'';
 if(c){
   prompt='<b>'+c.name+'</b> '+(c.returnFrom==='reserve'?'破壊する氷弾を上へドラッグ':c.returnFrom==='discard'?'捨て札から山札へドラッグ':c.returnFrom?'戻す手札を上にドラッグ':(c.tune.forge?'錬成に使う':'盾にする')+'物体を上にドラッグ')+btn('cancel','取消 Esc','plain');
 }
 main.innerHTML=`<section class="battle" data-hero="${g.key}" data-ready="${g.reserve.includes('eclipse')}" data-special="${g.key==='eye'?g.reserve[0]||'':''}" style="--accent:${g.hero.color}">
 <header>${btn('foe:'+focus,icon('elite')+'敵情報')}<span class="location">${g.sector?sectorName(g)+"　":""}地点 ${g.floor} / ${g.floorCount}　 ${g.node?.ambush?'イベント遭遇戦':routeTypes[g.foe.kind][0]}　${g.foe.place}</span>
 <span class="line"></span>${journey.badges(g)}<strong class="turnNumber">TURN　${g.turn}</strong>
 ${btn('peek',icon('map')+'マップ')}${btn('deck',icon('deck')+'デッキ '+g.deck.length)}${toolbar()}</header>
 ${g.relics.length?btn('relics',g.relics.map(relicIcon).join(''),'relicRail','aria-label="所持している異常物品"'):''}
 <div class="field">${fighter()}${info(g)}<div class="enemies" data-group="${g.enemies[0].stage!=null}" data-count="${g.enemies.filter(x=>x.hp).length}">${g.enemies.map(fighter).join('')}</div></div>
 <div class="controls"><div class="energy" data-term="エネルギー">${icon('bolt')}${g.energy}<small> / 3</small></div>
 <div class="prompt">${prompt||btn('foe:'+focus,'◆ '+spec.trait,'trait','data-foe="'+focus+'"')+'<span>'+(g.first?'単体は敵へ・全体は敵エリアへ・自分用は上へ　／　'+tip:tip)+'</span>'}</div>
 ${btn('end',g.wheelPending?'廃棄するカードを選択':'ターン終了 '+icon('arrow'),'primary','data-turn="'+g.turn+'"')}</div>
 <div class="rack">${btn('draw',icon('deck')+'<br>'+terms('山札')+' '+g.draw.length,'pile')}
 <div class="hand${selected>=0?' picking':''}${compact?' compactIce':''}" style="--gap:${Math.min(.75,(available-stacked*11.7)/Math.max(1,stacked-1))}cqw">
 ${handFX.ordered(g).map(({id,i})=>tile(id,'play:'+i,'',g.handCard(i))).join('')}${g.key==='eye'||g.duet?g.reserve.map((id,i)=>tile(id,'held:'+i,'ultimate '+id,g.heldCard(i))).reverse().join(''):g.reserve.map(iceFX.card).join('')}</div>
 <div>${btn('discard',icon('deck')+terms('捨て札')+' '+g.discard.length,'pile')}${btn('gone',terms('廃棄')+' '+g.gone.length,'pile')}</div></div></section>`;
 const rail=main.querySelector('.relicRail');
 if(rail){
   rail.scrollLeft=relicOffset;
   rail.onwheel=ev=>{
     if(ev.ctrlKey||ev.deltaX||rail.scrollWidth<=rail.clientWidth)return;
     ev.preventDefault();
     rail.scrollLeft+=ev.deltaY*(ev.deltaMode?rail.clientHeight:1);
   };
 }
 const hand=main.querySelector('.hand');
 if(g.duet)duetUI.bind(hand);
 const deck=main.querySelector('[data-do=draw]'),top=g.prepared.at(-1);
 if(top)deck.insertAdjacentHTML('afterbegin','<span class="forecast"><i style="'+illustration(cards[top],true)+'"></i>'+cards[top].name+'</span>');
 if(c?.returnFrom==='discard'){
   const panel=document.createElement('aside');
   panel.className='rewind';
   panel.innerHTML='<button class="rewindLeft">‹</button><div>'+g.discard.map((id,i)=>tile(id,'return:'+i)).reverse().join('')+'</div><button class="rewindRight">›</button>';
   hand.after(panel);
   const row=panel.querySelector('div');
   for(const sign of [-1,1])panel.querySelector(sign<0?'.rewindLeft':'.rewindRight').onclick=()=>row.scrollBy({left:sign*row.clientWidth*.85,behavior:'smooth'});
   hand.style.visibility='hidden';
   deck.classList.add('returnZone');
 }
 for(const [selector,limit] of [['.card:not(.iceCard,.ultimate)',10],['.iceCard',5]]){
   const group=hand.querySelectorAll(selector);
   group.forEach((el,i)=>{
     const x=group.length>1?2*i/(group.length-1)-1:0;
     el.style.setProperty('--tilt',x*Math.min(limit,(group.length-1)*2.4)+'deg');
     el.style.setProperty('--lift',(.95*x*x-.85)+'cqw');
     if(c&&c.returnFrom!=='reserve'&&el.matches('.iceCard'))el.disabled=true;
   });
 }
 if(c?.returnFrom)main.querySelector('[data-do=end]').disabled=true;
 if(!g.wheelPending&&!c&&!hand.querySelector('.card:enabled:not(.needsEnergy)'))main.querySelector('[data-do=end]').classList.add('readyEnd');
 if(breath!=null)for(const a of main.querySelector('#unit-1 .sprite').getAnimations())if(a.animationName==='breathe')a.currentTime=breath;
 if(g.key==='ice')iceFX.sync(oldSpears);
 if(g.coop)window.online?.formation?.();
 if(previousLines){
   seals.guide(g,previousLines);
   seals.revealLines(previousLines);
   seals.highlightCuts(g,hand);
 }
 handFX.deal(old,g,skipDeal);
 if(motion&&g.alcor&&!skipDeal){
   const from=old.stage?.querySelector('.alNeedle')?.style.transform;
   const needle=main.querySelector('.alNeedle');
   if(from&&needle&&from!==needle.style.transform&&!(old.stage.querySelector('.alGauge.fire')&&!g.alcor.fire))
     needle.animate([{transform:from},{transform:needle.style.transform}],{duration:370/effectSpeed(),easing:'cubic-bezier(.2,.85,.3,1.08)'});
 }
}
function aliceGifts(g){
 const deck=btn('deck',icon('deck')+'初期デッキ');
 if(g.phase==='aliceCards'){
   main.innerHTML=`<section class="summary aliceCards"><small>アリスの贈り物</small>
    <h2>${cards[g.offers[0]].shared?'共通レアカード':g.hero.name+'のカード'}を1枚選択</h2>
    <div class="offers">${g.offers.map(id=>tile(id,(cards[id].pair?'alOffer:':'choose:')+id)).join('')}</div>
    <nav>${deck}${btn('offerUpgrades','強化後')}${btn('skip','受け取らずに進む')}</nav></section>`;
   return;
 }
 const gifts={
   cards:[0,'カード報酬',g.hero.name+'のカード3枚から1枚を選ぶ'],
   shared:[1,'共通カード（レア）','全員が使えるスキル3枚から1枚を選ぶ'],
   relic:[2,rarityName(g.giftRelic)+'「'+g.giftRelicName+'」',relics[g.giftRelic]?.desc],
   upgrade:[3,'初期デッキ強化','ランダムに選ばれた2枚を強化する'],
   gold:[4,'旅の路銀','所持金 ＋100 G'],
   health:[5,'命の祝福','最大HP・現在HP ＋10']
 };
 main.innerHTML=`<section class="opening aliceGifts">
   <div class="aliceDialogue"><strong>アリス</strong>「旅のお供に、ひとつだけお選びください」
   <div class="giftRow giftChoices">${g.gifts.map(kind=>{
     const [tileIndex,title,text]=gifts[kind];
     return btn('gift:'+kind,journey.choiceArt('gifts',tileIndex)+'<b>'+title+'</b><span>'+text+'</span><strong>受け取る</strong>','giftItem');
   }).join('')}</div></div>${deck}</section>`;
}
function sectorSkin(g){
 const s=g.sector||1;
 main.dataset.sector=s;
 if(s===1)delete main.dataset.arrived;
 if(s>1){
   main.dataset.tide=g.tide??0;
 }
}
let victoryUnlockAt=0;
function render(skipDeal=false){
 sectorSkin(game);
 gameAudio.scene(game);
 selected=-1;
 const g=game;
 if(g.phase==='battle'){
   battle(skipDeal===true);
   if(g.wheelPending&&!dialog.open)pickWheel();
   return;
 }
 document.querySelector('.eyeGuide')?.remove();
 if(g.phase==='alice'){
   // A teammate's update must not rewind the local dialogue or gift selection.
   if(!main.querySelector('.opening'))opening();
   return;
 }
 if(g.phase==='itome'||g.phase==='amane'||g.phase==='kuze'||g.phase==='kuon')return journey.encounter(g);
 if(g.phase==='aliceCards')return aliceGifts(g);
 if(['map','rest','event','shop'].includes(g.phase)){
   const showCut=g.awake&&main.querySelector('.encounter.kuon');
   cityRoom(g);
   if(showCut)journey.cut(g,showCut);
   return;
 }
 const reward=g.phase==='reward', win=g.phase==='won';
 if((reward||win)&&main.querySelector('.battle'))victoryUnlockAt=performance.now()+300;
 // Lab and party runs do not enter the solo archive.
 if((g.lab||g.coop)&&(win||g.phase==='lost')){
   const key=aliceKey(g);
   journal.write(key,{...journal.read(key,{}),finished:g.phase});
 }
 const metrics={alcor:['switches','infernos'],kanade:['switches','finales'],chain:['objects','chains'],blood:['blood','healing'],ice:['shots','shatters'],eye:['lineCuts','counters']};
 const results=[((g.sector||1)-1)*g.floorCount+g.floor,g.stats.turns,g.stats.damage,...metrics[g.key].map(k=>g.stats[k])];
 main.innerHTML=`<section class="summary ${reward&&g.drop?'withDrop':''}"><small>${sectorName(g)}　地点 ${g.floor} / ${g.floorCount}　／　${g.foe.name}</small>
 <h2>${reward?(g.foe.kind==='boss'?sectorName(g)+' 突破':g.elite?'強敵撃破':'戦闘勝利'):win?'封鎖都市 突破':'戦闘敗北'}</h2>
 ${reward?`<p>${g.heal?'HP +'+g.heal+'　':''}（${g.hp} / ${g.max}）　<span class="gold">＋${g.earn} G</span>　｜　${g.foe.kind==='boss'?'レアカードを選択 ／ スキップ可':'デッキに加えるカードを 1 枚選択'}</p>
 ${g.drop?'<div class="relicRow drop">'+relicInfo(g.drop,'異常物品を獲得済み')+'</div>':''}
 <div class="offers">${g.offers.map(id=>tile(id,(cards[id].pair?'alOffer:':'choose:')+id)).join('')}</div>`:
 `<p>${g.hero.name}　／　${g.victories} 勝（強敵 ${g.elites}）　／　${g.gold} G</p><div class="stats">${['到達地点','戦闘ターン数','累計ダメージ',...g.hero.labels].map((s,i)=>'<div>'+s+'<b>'+results[i]+'</b></div>').join('')}</div>`}
 <nav>${btn('peek',icon('map')+'マップ')}${btn('deck',icon('deck')+(reward?'デッキ確認':'最終デッキ'))}${relicButton()}
 ${reward?btn('offerUpgrades','強化後')+btn('skip','スキップ '+icon('arrow')):btn('home','タイトル')+btn('records','戦績')+btn('start','キャラクター選択')+btn('hero:'+g.key,'再挑戦 '+icon('arrow'),'primary')}</nav></section>`;
 // Keep the original deadline across party updates, independent of animation speed.
 const remaining=victoryUnlockAt-performance.now();
 if((reward||win)&&remaining>0){
   const summary=main.querySelector('.summary');
   summary.inert=true;
   setTimeout(()=>{summary.inert=false},remaining);
 }
}
function modal(name,html){
 dialog.innerHTML='<nav><h3>'+name+'</h3>'+btn('close',icon('close'),'tool','aria-label="閉じる"')+'</nav>'+html;
 if(!dialog.open)dialog.showModal();
 dialog.scrollTop=0;
}
function settings(){
 const slider=(id,name,value)=>'<label class="volumeRow">'+name+'<input type="range" min="0" max="100" data-volume="'+id+'" value="'+value+'"><output>'+value+'%</output></label>';
 modal('設定','<nav>'+btn('records','記録')+btn('sound','サウンド　'+(sound?'ON':'OFF'),'','aria-pressed="'+sound+'"')+btn('motion','演出　'+(motion?(fastMotion?'高速':'通常'):'OFF'))+'</nav>'+
   slider('bgm','BGM音量',gameAudio.bgm)+slider('se','SE音量',gameAudio.se)+(game?btn('quit','ランを中断してタイトルへ','plain'):''));
}
dialog.addEventListener('input',({target})=>{
 if(!target.dataset.volume)return;
 gameAudio.volume(target.dataset.volume,target.valueAsNumber);
 target.nextElementSibling.value=target.value+'%';
});
dialog.addEventListener('change',({target})=>{
 if(!target.dataset.volume)return;
 if(target.dataset.volume==='se')gameAudio.play('confirm');
 if(!game?.coop)window.online?.sync();
});
function help(){
 modal('遊び方',terms(`<article>
 <p>点線の付いた用語にマウスを合わせると、効果や発動条件を確認できます。</p>
 <h4>異常物品</h4>強敵の撃破時はカード報酬とは別に未所持の1個を自動入手。ショップには未所持の物品が最大2個並びます。効果と所持品は「異常物品」で確認できます。所持品は次のランには引き継がれません。
 <h4>全3面・各${game?.floorCount||13}地点を突破</h4>${game&&!game.compact?'':'各面は12地点とボス戦。7マス目の宝箱では異常物品を必ず1つ獲得します。イベントは初回安全。訪問ごとに次の戦闘確率が10ポイントずつ上がります（上限50％、面をまたいで継続）。<br>'}第2面では干潮→増水→満潮の順で水位が変化。第3面では支援装置を無視して本体を倒しても勝利。第1・2面のボス撃破で全回復し、限定異常物品と150 / 250 Gを獲得。レアカードはスキップ可能です。<br>光っている地点を選んで左から右へ進みます。通過した分岐には戻れません。強敵を倒すと75 Gとレアを含む報酬を獲得。通常戦闘は35 G。ショップではカード購入・削除ができます。共通カードのうち30種はショップ（アンコモン80G、レア140G）とイベント「残留思念」で入手できます。銀の栞・紙の城・金の鍵は冒険開始時のアリスの贈り物限定です。
 <h4>休憩所とカード強化</h4>休息・最大HP強化・カード強化のうち、1つを選択。強化はデッキ内の1枚につき1回まで。緑の「＋」が付いたカードはこのラン中ずっと強化されます。カード図鑑でも強化前後を確認できます。
 <h4>戦闘の進め方</h4>毎ターン、エネルギー 3 と手札 5 枚で行動。単体は敵へ、全体は敵エリアへ、自分用は手札より上へドラッグして離すと発動します。範囲外で離すかEscで取消。
 ${game&&game.key!=='chain'?'<h4>'+game.hero.name+'　◆ '+game.hero.passive+'</h4>'+guides[game.key]:`
 <h4>固有能力 ❖ 周辺探索</h4>毎ターン、瓦礫を 1 枚追加。物体を敵へドラッグすると左上のコストで投擲します。自動車は投擲でも防壁でも使用後に瓦礫が 2 枚残ります。
 <h4>物体で身を守る</h4>「即席防壁」や「廃鉄錬成」を上にドラッグし、光った物体をもう一度上にドラッグ。即席防壁では物体を廃棄し、カードに記載された基本ブロックに、投擲の強化を含む攻撃力を加えた分のブロックを得ます。念動装甲があればさらに加算します。物体のコストは不要です。物体を選ぶ前なら右クリックか Esc で取り消せます。
 <h4>レアカードの使い方</h4>「瓦礫再利用」は廃棄した物体を最大 3 枚参照し、念動加速の補正を含めて単体にダメージを与えます。物体は廃棄札に残ります。「天鎖崩落（てんさほうらく）」は現在の連射数の2倍、最大10本を発射します。
 <h4>鎖で敵を拘束</h4>念動障壁などで脱力を2ターン付与できます。HPゲージ右の紫の斜線は次の拘束ダメージです。敵の行動直前に拘束分のダメージをブロック無視で与え、拘束が 1 減ります。<h4>鎖槍連射</h4>鎖槍を発射するたびに次の発射数が1本増えます（最大5本）。別のカードを挟んでも維持され、次ターンに初期値に戻ります。廃鉄錬成では手札の物体を選んで速射鎖槍を生成します。`}
 <h4>弱体と脱力</h4>弱体は受けるダメージを25％増やし、脱力は攻撃の威力を25％減らします。各ヒットで端数を切り捨ててからブロックを引きます。数字は残りターン数で、毎ターン1減ります。敵もプレイヤーも、同じ効果を重ねると残りターン数に付与したターン数が加算されます。
 <h4>予告を読んでターン終了</h4>敵の頭上に次の行動が表示されます。ブロックは次の自ターンまで有効。「敵情報」で固有能力と行動順を確認できます。マップ上の「最終ボス」をクリックすると、今回のボスの能力も確認できます。
 <h4>カードの種類</h4>赤銅は攻撃、青はスキル、紫はパワー。パワーは戦闘終了まで持続し、同じカードを重ねると効果が加算されます。双鎖陣による初期連射は最大5本です。HP下のアイコンにマウスを合わせると詳細が表示されます。<h4>カード図鑑とレアリティ</h4>ベーシックは初期デッキ専用。初戦から通常戦闘は20%の確率でレアが1枚入り、強敵戦はレアが1枚確定します。生成物は図鑑の対象外です。
 <h4>デッキと報酬</h4>残った手札はターン終了時に捨て札へ。山札が尽きると捨て札を混ぜて補充。手札は最大 10 枚で、あふれた生成物は捨て札へ移動します。廃棄カードは通常の補充対象外です。生成物は戦闘後に消滅。紅牙だけは勝利でHPが11回復します。通常プレイはこのブラウザに自動保存されます。</article>`));
}
function animate(flight,cast,actor=game,root=main,events=actor.events){
 if(!motion)return gameAudio.action(actor.key,events);
 // Stop the monochrome background at the first cutting hit, even during a combo.
 const cut=events.find(ev=>ev[2]==='cut');
 const field=main.querySelector('.field');
 if(cut&&field&&(actor===game||root.id==='unit-1')){
   const backdrop=document.createElement('span');
   backdrop.className='cutBackdrop';
   field.prepend(backdrop);
   const windup=backdrop.animate([{opacity:1},{opacity:1}],flight?.delays?.get(cut)??105);
   windup.playbackRate=effectSpeed();
   windup.onfinish=windup.oncancel=()=>backdrop.remove();
 }
 const count={},hits={};
 for(const event of events){
   const [i,label,kind]=event;
   if(kind==='eyeFlash'){combat.eyeFlash(label);continue}
   if(kind==='swordGrowth'){
     const card=root.querySelector('.hand .aurora');
     const target=card?.querySelector('.art')||root.querySelector('.alGauge');
     const n=events.filter(e=>e[2]==='swordGrowth'&&e[1]<label).length;
     const delay=n*300/effectSpeed();
     target?.animate([{filter:'brightness(1)'},{filter:'brightness(2.4)'},{filter:'brightness(1)'}],{delay,duration:300/effectSpeed()});
     const host=card||target;
     if(host){
       const badge=document.createElement('span');
       badge.className='swordRise';
       badge.textContent='×'+label+'　'+event[3];
       host.append(badge);
       const anim=badge.animate([{opacity:0,translate:'0 0'},{opacity:1,offset:.15},{opacity:1,offset:.72},{opacity:0,translate:'0 -150%'}],{delay,duration:500/effectSpeed(),fill:'both'});
       anim.onfinish=anim.oncancel=()=>badge.remove();
     }
     continue;
   }
   if(['swordHeat','ashBirth','enemyAction','bindDone','impact','aftermath','enemyDone','roundEnd'].includes(kind))continue;
   if(kind==='duetFollow'||kind==='duetRelay'||kind==='sfx'&&(label==='soloK'||label==='soloS')){
     duetUI.effect(root,event);
     if(kind==='duetFollow')continue;
   }
   if(kind==='concerto'){duetUI.concert(label);continue}
   if(kind==='duetFinal'||kind==='duetRelay'){
     const sprite=root.querySelector('.hero .sprite')||root.querySelector('.sprite');
     if(sprite){
       sprite.classList.add('duetTogether');
       setTimeout(()=>sprite.classList.remove('duetTogether'),(kind==='duetFinal'?duetUI.cutDuration:650)/effectSpeed());
     }
     if(kind==='duetFinal')duetUI.cut(label);
     continue;
   }
   if(kind==='lineGuard'){
     if(root.id==='unit-1')seals.guardLine(i,label);
     continue;
   }
   if(kind==='cut'||kind==='deathPoint'){
     if(kind==='deathPoint'||actor===game||root.id==='unit-1')seals.fracture(i,kind,flight?.delays?.get(event));
     continue;
   }
   if(kind==='sfx'||kind==='eclipse'||kind==='breakIce')continue;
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
   if(kind==='alcor'&&label==='灰燼覚醒'&&event[3]?.id&&actor===game&&game.phase==='battle')continue;
   if(kind==='alcor'&&motion){
     const cut=label==='極光剣',speed=effectSpeed();
     const flash=document.createElement('div');
     flash.className='alFlash'+(cut?' alCut':label==='灰燼覚醒'?' alAwake':'');
     flash.style.setProperty('--speed',speed);
     document.querySelector('#effects').append(flash);
     setTimeout(()=>flash.remove(),(cut?1100:550)/speed);
   }
   el.className='fx '+kind;
   if(game.key==='blood'||i>=0)el.style.textShadow='0 1px 3px #120720,0 0 5px #120720,0 0 8px #120720';
   el.style.left=r.left+r.width/2+'px';
   el.style.top=r.top+r.height*.52+'px';
   el.textContent=label;
   const lance=flight?.lances.has(event);
   const delay=Math.max(lance?0:count[i]||0,flight?.delays.get(event)||0,game.stage===17&&i<0&&actor.played===0?220:0);
   if(flight&&kind==='hit')flight.delays.set(event,delay);
   if(lance){
     el.style.color='#e3bcff';
     el.style.left=(r.left+r.width*(.25+.22*((hits[i]||0)%3)))+'px';
   }
   if(kind==='strength')el.style.top=r.top+r.height*.21+'px';
   else count[i]=delay+100;
   el.style.animationDelay=delay+'ms';
   document.querySelector('#effects').append(el);
   if(kind==='hit'&&i>=0&&event[3]>0){
     const index=hits[i]||0;
     hitFX.add(unit,actor.key,event[3],delay,index,flight);
     hits[i]=index+1;
   }
   setTimeout(()=>el.remove(),delay+760);
 }
 gameAudio.action(actor.key,events,flight);
}
function alcorGauge(g){
 const {invasion:v,fire,pending,lock}=g.alcor;
 const mode=fire?'炎技':alcorKit.critical(g)?'臨界':'剣技';
 const state=fire?'fire':alcorKit.critical(g)?'critical':'blade';
 const hint=pending.length?'極光剣待機':fire?'再起動まで '+v+'%':lock?'出力固定':'炎技まで '+(100-v)+'%';
 // The needle stays at the redline throughout flame mode. Digits track the remaining charge.
 const reading=fire?100:v;
 const angle=n=>150+n*2.4;
 const xy=(radius,n)=>{
   const a=angle(n)*Math.PI/180;
   return [100+radius*Math.cos(a),100+radius*Math.sin(a)].map(x=>x.toFixed(2)).join(' ');
 };
 const arc=(from,to,r)=>'M'+xy(r,from)+' A'+r+' '+r+' 0 '+(to-from>75?1:0)+' 1 '+xy(r,to);
 let marks='';
 for(let i=0;i<=100;i+=2){
   const major=i%10===0;
   const color=i>=alcorKit.criticalStart?'#ff4538':i<=reading?'#fff4d4':'#94a3b8';
   marks+='<path d="M'+xy(major?69:76,i)+' L'+xy(83,i)+'" stroke="'+color+'" stroke-width="'+(major?3:1.4)+'"/>';
   if(i%20===0){
     const [x,y]=xy(56,i).split(' ');
     marks+='<text x="'+x+'" y="'+y+'" fill="'+color+'">'+i+'</text>';
   }
 }
 return `<div class="alGauge ${state}${fire?' maxed':''}" role="meter" aria-label="侵蝕率" aria-valuenow="${v}" aria-valuemin="0" aria-valuemax="100" aria-valuetext="${v}% ${mode} ${hint}" title="侵蝕率 ${v}%　剣技＋${v}% ／ 炎技×2">
   <svg viewBox="0 0 200 200" aria-hidden="true">
     <circle cx="100" cy="100" r="97" fill="none" stroke="#60677e" stroke-width="2"/>
     <path d="${arc(0,100,89)}" fill="none" stroke="#303849" stroke-width="6"/>
     <path d="${arc(alcorKit.criticalStart,100,89)}" fill="none" stroke="#b52627" stroke-width="6"/>
     ${reading?'<path class="alRev" d="'+arc(0,reading,89)+'" fill="none" stroke-width="6"/>':''}
     ${marks}
     <g class="alNeedle" style="transform:rotate(${angle(reading)}deg)">
       <path d="M86 96 L183 99 L183 101 L86 104Z" fill="#ff4927"/>
       <path d="M101 98 L183 100 L101 100Z" fill="#fff0b5"/>
     </g>
     <circle cx="100" cy="100" r="9" fill="#111321" stroke="#b5bfcd" stroke-width="3"/>
   </svg>
   <div class="alDigits"><span>侵蝕率</span><b>${v}<small>%</small></b><em>${mode}</em></div>
   <div class="alNext">${hint}</div>
   <div class="alStatus">${[fire?'威力×2':null,'火種'+(g.alcor.kindled?'済':'可'),g.alcor.doubles?'炎天 '+g.alcor.doubles:null,g.alcor.bladeOff?'剣技−'+g.alcor.bladeOff:null,!g.alcor.sword&&g.alcor.bank?'蓄積 '+g.alcor.bank:null].filter(Boolean).map(t=>'<span>'+t+'</span>').join('')}</div>
 </div>`;
}
function pickWheel(){
 const g=game;
 if(!g.wheelPending||g.phase!=='battle'||!g.hp)return;
 const keys=g.handKeys.slice(),ids=g.hand.slice(),turn=g.turn,floor=g.floor;
 const slots=ids.map((_,i)=>i);
 const count=g.wheelPending;
 const card={name:'運命の輪',desc:'追加ドローは時間加速の対象です。廃棄するカードをまとめて選んでください。'};
 pickCards(card,{kind:'scrap',slots,min:count,max:count,ids,variants:slots.map(i=>g.handCard(i))},indices=>{
   dialog.close();
   if(game.phase!=='battle'||game.wheelPending!==count||game.turn!==turn||game.floor!==floor||
      indices.some(i=>game.handKeys[i]!==keys[i]||game.hand[i]!==ids[i]))return;
   if(window.online?.duo)online.send('wheelDiscard',indices,{keys:indices.map(i=>keys[i])});
   else if(game.wheelDiscard(indices))resolveAction();
 });
}
function selectShared(index,card){
 const choice=game.cardChoice(index);
 const {slots,source,min,faces}=choice;
 if(!slots.length&&!min)return commitCard(index,card.id,false,[]);
 const ids=faces||game[source].slice(),turn=game.turn,floor=game.floor,key=game.handKeys[index];
 pickCards(card,{...choice,ids},indices=>{
   dialog.close();
   if(game.phase!=='battle'||game.turn!==turn||game.floor!==floor||
      game.hand[index]!==card.id||game.handKeys[index]!==key||!game.canPlay(index)||
      !faces&&indices.some(j=>game[source][j]!==ids[j]))return;
   commitCard(index,card.id,false,indices);
 });
}
function pickCards(card,{slots,kind,max,min,ids,variants},onPick){
 const discard=['discard','dash','reverse','exchange','cycle'].includes(kind);
 const label=discard?'捨てる':{forecast:'先に引く順に',transfer:'時間固定する',rewind:'山札の上に戻す',bury:'廃棄する',fuel:'廃棄する',topdeck:'山札の上に置く',ignite:'手札に加える',scrap:'廃棄する',drawExhaust:'廃棄する',purgeHand:'廃棄する',search:'山札から加える',retain:'保留する',recoverAttack:'捨て札から戻す'}[kind];
 const selectedSlots=new Set();
 modal(card.name+'　／　'+label+'カードを'+(min?min+'枚':'最大'+max+'枚')+'選択',
   '<p>'+card.desc+'</p><nav class="pickConfirm">'+btn('confirmPick','決定','primary')+btn('close','取消')+'</nav>'+
   '<div class="list catalog pickList">'+slots.map(j=>tile(ids[j],'pickSlot:'+j,'',variants?.[j])).join('')+'</div>');
 const confirm=dialog.querySelector('[data-do=confirmPick]');
 const buttons=dialog.querySelectorAll('.pickList button');
 function sync(){
   confirm.disabled=selectedSlots.size<min;
   const count=selectedSlots.size;
   if(discard)confirm.textContent=count?count+'枚捨てる':min?'カードを選択':'捨てずに使う';
   else confirm.textContent=count+(kind==='bury'||kind==='fuel'||kind==='scrap'||kind==='drawExhaust'?'枚廃棄する':kind==='topdeck'&&!count?'戻さずに進む':'枚で決定');
   for(const el of buttons){
     const picked=selectedSlots.has(Number(el.dataset.do.split(':')[1]));
     if(kind==='forecast'||kind==='rewind'){
       const n=[...selectedSlots].indexOf(Number(el.dataset.do.split(':')[1]));
       el.dataset.order=String(kind==='forecast'?n+1:count-n);
     }
     el.setAttribute('aria-pressed',String(picked));
     el.disabled=max>1&&!picked&&selectedSlots.size===max;
   }
 }
 sync();
 for(const button of buttons)button.onclick=()=>{
   if(button.disabled||busy)return;
   const j=Number(button.dataset.do.split(':')[1]);
   if(selectedSlots.has(j))selectedSlots.delete(j);
   else {if(max===1)selectedSlots.clear();selectedSlots.add(j)}
   sync();
 };
 confirm.onclick=()=>{
   if(!confirm.disabled&&!busy&&dialog.open)onPick([...selectedSlots]);
 };
}
function useCard(index,held=false){
 const choosing=selected>=0,arg=choosing?selected:index;
 const id=(held?game.reserve:game.hand)[arg],card=cards[id];
 if(!card)return;
 if(!choosing&&held&&id===duetKit.finale&&game.duet.form!=null)
   return commitCard(arg,id,true,{actor:game.duet.form});
 if(!choosing&&!held&&game.handCard(index).pick)return selectShared(index,card);
 if(!choosing&&card.actor===2){
   const part=game.handCard(index);
   if(part.actor===2)return duetUI.choose(index,card,false);
   if(part.n===32||part.n===51)return duetUI.choose(index,card,false,part.actor);
   return commitCard(index,id,false,{actor:part.actor});
 }
 if(!choosing&&card.owner==='kanade'&&(held||[10,19,21,26].includes(card.n)))return duetUI.choose(arg,card,held);
 const source=card.returnFrom;
 if(!choosing&&(card.needsObject||source)){selected=index;battle();return}
 if(choosing&&index===arg&&source!=='discard'&&source!=='reserve')return cancel();
 commitCard(arg,id,held,choosing?index:undefined);
}
function commitCard(arg,id,held,material){
 const source=cards[id].returnFrom;
 if(window.online?.duo){
   online.send('play',arg,{held,target:game.target,id,material:material??null,
     ...(source?{source,returnId:game[source][material]}:{})});
 }else if(game.play(arg,material,held))resolveAction();
}
function requestEnd(button){
 if(game?.wheelPending||main.querySelector('.dealing')||button.disabled||combat.playing||document.body.classList.contains('aiming')||pendingEnd||game?.phase!=='battle'||Number(button.dataset.turn)!==game.turn)return;
 gameAudio.play('confirm');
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
 if(game?.phase!=='battle'||game.turn!==turn)return;
 if(run!==game&&!(game.coop&&run.coop&&run.floor===game.floor))return;
 if(window.online?.duo)return online.send('end');
 game.end();
 combat.round([{events:game.events,actor:game,root:main.querySelector('#unit-1')}],game,render);
}
function fadeDefeated(flight){
 // Each enemy fades on its own final hit, including staggered area attacks.
 const lastHit=new Map(flight.hits.map(hit=>[hit.i,hit.delay]));
 const duration=combat.fadeDuration;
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
function effectSpeed(){return (game?.lab?window.lab?.speed==="2":fastMotion)?2:1}
function resolveAction(){
 busy=game.phase!=='battle';
 const cast=capturePower(game.events);
 const flight=motion&&throwFX.play(game.events);
 const removed=flight&&main.querySelectorAll('.foe').length>game.enemies.filter(e=>e.hp).length;
 if(!busy&&!removed)render();
 const attack=combat.attack(main.querySelector("#unit-1"),game,game.events);
 animate(flight,cast);
 const fadeEnd=removed?fadeDefeated(flight):0;
 if(effectSpeed()>1)for(const a of document.getAnimations())a.playbackRate=2;
 if(busy||removed||attack){
   const delay=Math.max(attack,fadeEnd,motion?(flight?.impact||0)+(busy?610:215):0);
   busy=true;
   setTimeout(()=>{busy=false;if(removed||game.phase!=='battle')render();flushEnd()},delay/effectSpeed());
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
 if(cmd==='held'&&game?.phase==='battle'&&game.duet&&selected<0&&!busy&&!pendingEnd&&!dialog.open&&
    !main.querySelector('.dealing')&&game.reserve[+arg]===duetKit.finale)
   return duetUI.choose(+arg,cards[duetKit.finale],true);
 if(cmd==='play'&&game?.phase==='battle'&&game.duet&&selected<0&&!busy&&!pendingEnd&&!dialog.open&&
    !main.querySelector('.dealing')&&cards[game.hand[+arg]]?.actor===2&&game.canPlay(+arg))return duetUI.choose(+arg,cards[game.hand[+arg]],false);
 if(['play','held','return','enemy','pickSlot','confirmPick'].includes(cmd))return;
 if(cmd==='end')return game?.wheelPending?pickWheel():requestEnd(b);
 if(busy||b.disabled||b.getAttribute('aria-disabled')==='true')return;
 if(cmd==='seedStart'&&!document.querySelector('#seedInput').reportValidity())return;
 if(cmd==='visit'&&(main.querySelector('.inking')||!game.options.includes(+arg)))return;
 if(cmd==='home')gameAudio.stopEffects();
 if(cmd!=='sound')gameAudio.play((cmd==='start'||cmd==='resume')&&b.closest('.title')?'start':'confirm');
 if(cmd==='visit'&&motion)return selectDestination(b.closest('.city'),arg);
 if(cmd==='choose'&&dialog.open)dialog.close();
 if(cmd==='offerUpgrades')return showOfferUpgrades(game,+arg);
 if(window.online?.duo&&online.command(cmd,arg))return;
 if(cmd==='supplyInfo'||cmd==='awakeInfo')return journey.info(game,cmd==='awakeInfo');
 if(cmd==='redraw'){dialog.close();return journey.commit('redraw')}
 if(cmd==='deck')return showDeck(game,+arg);
 if(cmd==='deckCard')return showDeckCard(game,+arg);
 const piles={draw:'山札（順不同）',discard:'捨て札',gone:'廃棄'};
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
 case 'sound':
   sound=!sound;
   journal.write('sound',sound);
   gameAudio.load(sound);
   if(sound){gameAudio.unlock();gameAudio.play('confirm')}
   if(!game?.coop)window.online?.sync();
   settings();break;
 case 'motion':if(!motion){motion=true;fastMotion=false}else if(fastMotion)motion=false;else fastMotion=true;
   if(!game?.lab){journal.write('motion',motion);journal.write('fastMotion',fastMotion)}
   if(!game?.coop)window.online?.sync();
   document.body.classList.toggle('still',!motion);settings();break;
 case 'settings':settings();break;
 case 'quit':modal('タイトルに戻りますか？',btn('home','タイトルに戻る')+btn('close','続ける'));break;
 case 'home':dialog.close();if(window.online?.duo)online.leave();else title();break;
 case 'focusHero':selectHero(arg);break;
 case 'start':roster();break;
 case 'opening':opening(+arg);break;
 case 'gift':game.takeGift(arg);render();break;
 case 'showGifts':aliceGifts(game);break;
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
 case 'resume':{const g=journal.resume();if(g){game=g;render(true)}break}
 case 'hero':if(window.lab){lab.start(arg,main.dataset.seed,Number(document.querySelector('#level')?.value||0));delete main.dataset.seed;break}if(journal.current()?.save){modal('保存中のランを上書きしますか？',btn('newRun:'+arg,'新しく開始','primary')+btn('close','戻る'));break}
 case 'newRun':dialog.close();game=journal.begin(arg,main.dataset.seed===undefined?undefined:Number(main.dataset.seed),Number(document.querySelector('#level')?.value||game?.difficulty||0));delete main.dataset.seed;render();break;
 case 'cancel':case 'close':cancel();break;
 case 'alOffer':modal('剣技と炎技',alcorCompare(arg)+btn('choose:'+arg,'獲得','primary')+btn('close','戻る'));break;
 case 'skip':case 'choose':game.choose(arg);render();break;
 default:cityCommand(game,cmd,arg);
 }
});
title();

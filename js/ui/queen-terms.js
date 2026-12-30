'use strict';
// Only queen-owned text opts into these words. Long forms keep 冤罪, 断罪 and
// 恩赦撤回 intact even when a card also mentions the shorter 罪 or 恩赦.
const queenLexicon=(()=>{
 // The animation viewer constructs its own queenKit after this script loads.
 const kit=()=>typeof module!=='undefined'?require('../core/game').queenKit:queenKit;
 function mercyRule(){
   const forms=kit().forms.slice(1);
   const line=key=>forms.map(f=>f[key]).join('、');
   return '白の基本ブロックは形態順に、ソロでは'+line('white')+'。前のターンも白なら'+line('repeatWhite')+'。黒か判決の見送りで元に戻る。協力プレイでは常に'+line('classicWhite')+'。';
 }
 function blackScale(){
   const {black}=kit().awakening;
   return '生存中の敵が1体で'+black(1)+'倍、2体で'+black(2)+'倍、3体で'+black(3)+'倍、4体以上で'+black(4)+'倍（端数切り捨て）';
 }
 const entries={
   '罪':'敵全員で共有する累計。敵1体が行動を始めるたびに基本の罪＋1。連撃も1行動。却下した行動も数える。巨剣を使っても減らない。',
   '冤罪':'赤い封蝋の攻撃札。直接ダメージはない。毎ターン最初に着せる罪は第1層で2倍、第2層以降で3倍。罪が増えない札は初回に数えない。',
   '加重':'次に条件を満たす敵の行動に、札に書かれた罪を上乗せする。条件を満たすまで残る。',
   get 巨剣(){return '罪3で第二形態。第三形態は第1層で罪15、第2層以降で罪35。'+mercyRule()+'黒の基本威力は5＋罪、10＋罪、200＋罪×5。'},
   '判決':'自分のターンに一度、エネルギーを使わず《赦し》か《断罪》を選ぶ。その瞬間に手札にある未染色の専用札だけが染まる。',
   '未染色':'まだ判決を受けていない専用札。いったん染まると戦闘終了まで同じ色で、複製した札にも色と効果が残る。',
   '赦し':'白の巨剣で守り、今の《断罪》の威力を恩赦として記録する。ソロの第一・第二形態で白を続けると、防御だけが1段階下がる。第三形態では常に基本20。第二形態から敵全員に執行猶予を与える。',
   '断罪':'黒の巨剣で確定済みの刑をまとめて執行し、敵全員を斬る。表示値は敵1体ごとの威力。連撃演出でもダメージ判定は各1回。',
   '白':'《赦し》で染まった専用札。すべてスキルになり、使うと白の効果が発動する。',
   '黒':'《断罪》で染まった専用札。すべて攻撃になり、使うと次の《断罪》で執行する刑が確定する。',
   '刑罰':'黒い札で確定した追加威力。次の《断罪》で一度だけ執行する。《赦し》を選ぶたびに、この分も恩赦に記録される。',
   '執行猶予':'第二形態から敵ごとに付く印。その敵が行動を始めると猶予が切れ、全員で共有する再犯歴が1増える。',
   '再犯':'猶予中の敵が行動を始めること。3連撃でも再犯は1回。4体がそれぞれ動けば、共有の再犯歴が4増える。',
   '再犯歴':'敵全員の再犯の合計。第二形態以降は1回につき《断罪》の威力が10増える。戦闘終了まで残る。',
   '恩赦':'《赦し》を選んだときの《断罪》の威力を記録したもの。毎回加算され、撤回後も記録は残る。',
   '恩赦撤回':'第三形態で使える、判決とは別の権限。第1層は罪15、第2層以降は罪35で解禁。猶予中の全員を再犯扱いにし、恩赦の合計で敵全員を斬る。通常は1戦に1回。',
   '勅令':'判決前の第一条から第十二条までのパワー。使うとその戦闘の法律になる。同じ勅令を重ねると、その回数分だけ効果が重なる。',
   '制定':'勅令を有効にすること。同じ禁止を重ねると《併合審理》で数える違反の件数が増える。基本の罪は1行動につき1。',
   '却下':'罪を数えた上で敵の行動を取り消す。攻撃や強化など、その行動がもたらす効果は発生しない。',
   get 沈黙命令(){return '白の覚醒。猶予中の敵が動くと行動を却下し、その行動で増えた罪の'+kit().awakening.silence+'倍で敵全員に反撃する。捏造した再犯には発動しない。'},
   get 連座極刑(){return '黒の覚醒。通常戦と強敵戦は罪6、ボス戦は罪12から《断罪》を強化。'+blackScale()+'。解禁前も通常威力で使える。'},
   get 女王の翻意(){return '赤の覚醒。第三形態から毎ターン1回《恩赦撤回》を使える。威力は恩赦の合計の'+kit().awakening.revoke+'倍（端数切り捨て）。撤回後も記録は残る。'}
 };
 const aliases={'冤罪札':'冤罪','加重札':'加重','猶予中':'執行猶予','未制定':'制定','制定済み':'制定','白い札':'白','黒い札':'黒'};
 const keys=Object.keys(entries);
 const canonical=word=>aliases[word]||word;
 const meaning=word=>Object.hasOwn(entries,canonical(word))?entries[canonical(word)]:'';
 const source=keys.concat(Object.keys(aliases)).sort((a,b)=>b.length-a.length).join('|');
 function book(text='',open=false){
   const relevant=new Set((text.match(new RegExp(source,'g'))||[]).map(canonical));
   const selected=text?keys.filter(k=>relevant.has(k)):keys;
   if(!selected.length)return '';
   return '<details class="rqGloss"'+(open?' open':'')+'><summary>'+
     (text?'この札の用語':'用語集')+'<small>'+(text?selected.join('・'):'罪・判決・再犯・覚醒 など')+'</small></summary><dl>'+
     selected.map(k=>'<div><dt>'+k+'</dt><dd>'+entries[k]+'</dd></div>').join('')+'</dl></details>';
 }
 return {source,meaning,book,mercyRule,blackScale};
})();
if(typeof module!=='undefined')module.exports=queenLexicon;

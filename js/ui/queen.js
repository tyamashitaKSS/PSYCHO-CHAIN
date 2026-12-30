'use strict';
const queenUI=(()=>{
 const Q=queenKit;
 const number=n=>n<1e7?n.toLocaleString('ja-JP'):n.toExponential(2);
 const forms=['','Ⅰ','Ⅱ','Ⅲ'];
 function relic(id){
   const r=relics[id],file=r.illustration||'queen/select.webp';
   const bg=typeof battleArt!=='undefined'&&file==='queen/select.webp'?battleArt.background('thumb/'+file):'url(assets/images/'+file+')';
   return '<span class="relicIcon emblem '+r.rarity+' rqEmblem" style="background:'+bg+' 55% 42% / cover no-repeat" data-relic="'+id+'" data-hint="" role="img" aria-label="'+r.name+'　'+r.desc+'"></span>';
 }
 function sprite(g){
   queenFX.pose();
   queenFX.atlas();
   const stage=g.queenForge?queenForgeKit.stage(g.queenForge):g.queen?Q.stage(g.queen,g.sector):1;
   // The game queues these with the rest of the actor. The independent
   // viewer has no map, combat preloader or run lifecycle.
   if(typeof battleArt==='undefined'&&motion&&!matchMedia('(prefers-reduced-motion: reduce)').matches){
     queenFX.prepare(stage);
     queenFX.insignia();
     if(stage===3)queenCourt.prepare(innerWidth<innerHeight);
   }
   return '<div class="sprite rqSprite" data-form="'+stage+'"><i class="rqHalo"></i><i class="rqChair"></i>'+
     (stage===4?queenFX.sword('red',4):queenFX.sword('white',stage)+queenFX.sword('black',stage,g.queen?.history))+'</div>';
 }
 function mark(g,e){
   return Q.accused(g.queen,e)?'<span class="rqStay" data-term="執行猶予" data-queen-term><i aria-hidden="true"></i>執行猶予</span>':'';
 }
 function label(c,retained,gain){
   if(gain!=null&&phoneBattle.mobile.matches)return (retained?'保留・':'')+'冤罪＋'+number(gain);
   const lead=c.tone==='W'?'白':c.tone==='K'?'黒':c.law?'第'+c.law+'条':c.group;
   return (retained?'保留・':'')+lead+'・'+c.type;
 }
 function writText(g,c,gain){
   // Keep the printed condition. A total is not the rate in a 「1体につき」 rule.
   const rule=c.desc.match(/^冤罪。(.+?)罪＋(\d+)。$/);
   if(!rule)return '罪＋'+number(gain);
   const [,condition,base]=rule;
   const amount=condition.endsWith('につき')?Q.writUnit(g,Number(base)):gain;
   const total=amount===gain?'':'（計＋'+number(gain)+'）';
   return condition+'<br>罪＋'+number(amount)+total;
 }
 function badge(c){
   if(!c.tone&&c.group==='冤罪')return '<i class="rqWrit" data-queen-term data-term="冤罪" role="img" aria-label="冤罪札"></i>';
   const sigil=c.tone==='W'?'白':c.tone==='K'?'黒':c.law?['','Ⅰ','Ⅱ','Ⅲ','Ⅳ','Ⅴ','Ⅵ','Ⅶ','Ⅷ','Ⅸ','Ⅹ','Ⅺ','Ⅻ','XIII'][c.law]:c.code==='Throne'?'座':'';
   return sigil?'<span class="rqSeal" aria-hidden="true">'+sigil+'</span>':'';
 }
 function status(g){
   const q=g.queen;
   return '罪 '+number(q.sin)+'　再犯 '+q.history+'回　刑罰 ＋'+number(q.penalty.amount)+'　恩赦 '+Q.recordCount(q)+'件';
 }
 function gauge(g){
   const q=g.queen,s=Q.stage(q,g.sector),tiers=Q.formsFor(g.sector);
   const start=tiers[s].min,limit=tiers[s+1]?.min;
   const f=limit?(q.sin-start)/(limit-start):1;
   const wide=[q.sin,q.history,q.penalty.amount,Q.recordTotal(q)].map(number).join('').length>15;
   return btn('rqHelp','<small data-queen-term data-term="巨剣">巨剣 <b>'+forms[s]+'</b></small>'+
    '<strong data-queen-term data-term="罪">罪 <em>'+number(q.sin)+'</em>'+(limit?'<sub> / '+limit+'</sub>':'')+'</strong>'+
    '<i style="--rq-progress:'+f+'"></i>'+
    '<span data-queen-term data-term="再犯歴">再犯 <b>'+q.history+'</b></span><span data-queen-term data-term="刑罰">刑罰 <b>+'+number(q.penalty.amount)+'</b></span>'+
    '<span data-queen-term data-term="恩赦">恩赦 <b>'+number(Q.recordTotal(q))+'</b></span><small><span>裁判記録・</span>用語</small>',
    'rqGauge'+(wide?' rqWide':''),'aria-label="'+status(g)+'　裁判記録と用語集を開く" aria-haspopup="dialog"');
 }
 function blackNote(g,v){
   if(!v.blackGate)return '';
   const state=v.blackFactor>1
     ?(g.queen.sin<v.blackGate?'再犯確定の執行で発動':'発動中')+'（×'+v.blackFactor+'）'
     :'あと罪'+(v.blackGate-g.queen.sin)+'で発動。今も通常威力で断罪できる';
   return '《連座極刑》は罪'+v.blackGate+'で解禁。'+queenLexicon.blackScale()+'。'+state+'。';
 }
 const filigree='<svg viewBox="0 0 98 20" aria-hidden="true"><path d="M1 10H59l13-7 8 7-8 7-12-7-9-5-6 5 6 5 4-2M80 10h16m-18-4 14 4-14 4M9 10l11-3h18l5 3M9 10l11 3h18l5-3M68 10l4-4 4 4-4 4z"/></svg>';
 const lock='<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="4" y="10" width="16" height="11" rx="2"/><path d="M7 10V7a5 5 0 0 1 10 0v3M12 14v3"/></svg>';
 const check='<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="10"/><path d="m7 12 3 3 7-7"/></svg>';
 // Include the royal seal in power(), then apply the same non-card bonus
 // as gainBlock(). A repeat changes the shield only, never the record.
 function whitePreview(g,v){
   const m=Q.mercy(g,v.form),gain=g.blockGain(v.white,false);
   const reason=(m.reduced?'前のターンも白のため、基本ブロックは'+m.normal+'から'+m.repeat+'に低下。':'')+
     (g.queen.next.mercy>1?'《白の王印》で'+number(g.queen.next.mercy)+'倍。':'')+
     (g.moonPhase===3?'下弦の月で防御＋50％。':'');
   const rule=m.normal===m.repeat?'':(m.reduced?'':'白を続けると基本'+m.repeat+'。')+'黒か判決の見送りで通常値に戻る。';
   return {...m,gain,reason,rule};
 }
 function controls(g){
   const q=g.queen,v=Q.power(g),red=v.form===3;
   const shield=whitePreview(g,v);
   const blackLabel=!v.blackGate?'全体':v.blackFactor>1?'全体×'+v.blackFactor:'罪'+v.blackGate+'で増幅';
   // The preview follows the same eligibility check as the action, including upgraded copies.
   const count=g.hand.filter(id=>Q.dye(id,'W')!==id).length;
   const rule=q.judged?'今ターンは判決済み':'1ターンにどちらか1回';
   const note=q.judged?'次ターンに再選択':'対象 '+count+'枚';
   function verdict(kind,name,short,value,long){
     const ready=Q.canAct(g,kind),separate=kind==='revoke',white=kind==='white';
     const used=separate?red&&(g.awake==='queen2'?q.revokedTurn===g.turn:q.revoked):q.judged;
     const chosen=!separate&&used&&q.verdict===kind;
     const locked=separate&&!red,figures=number(value);
     const state=locked?'罪'+Q.formsFor(g.sector)[3].min+'で解禁':
       !used?short:separate?'執行済':chosen?'選択済み':'今ターン不可';
     const title=name+'　｜　'+(locked||used?state:queenSwing.plan(kind,value).title);
     const crest='<i class="rqCrest" aria-hidden="true"></i>';
     let body=crest,cls='rqJudge rq-'+kind;
     if(separate){
       if(locked)cls+=' rqLocked';
       if(!locked&&!used&&g.awake==='queen2')cls+=' rqAmplify';
       body+='<strong>'+name+'</strong><small>'+(locked?lock:'')+state+'</small>'+(locked?'':'<b>'+figures+'</b>');
     }else{
       const face=white?'白札':'黒札';
       const symbol=used?(chosen?check:lock):icon(white?'shield':'sword');
       const amount=used?'':'<b>'+figures+'</b>';
       if(chosen)cls+=' rqChosen';
       if(!used&&!white&&short.length>2)cls+=' rqAmplify';
       body+='<span class="rqCaption"><span class="rqHeadline"><strong>'+name+'</strong>'+
         '<span class="rqResult">'+symbol+state+amount+'</span></span>'+
         '<small>'+icon('deck')+'カードを<em>'+face+'</em>に変更</small></span>';
       long+=used?'今ターンの判決は終了。次のターンに再び選べる。':
         '1ターンにどちらか1回。手札の未染色の専用札'+count+'枚を'+face+'（'+(white?'スキル':'攻撃')+'）に変更。';
     }
     if(figures.length>=5)cls+=' rqLong';
     return btn('rqVerdict:'+kind,body,cls,(ready?'':'disabled ')+
       'data-term="'+name+'" data-queen-term data-title="'+title+'" data-hint="'+long+'" aria-label="'+name+'　'+state+(locked||used?'':' '+figures)+'　'+long+'"');
   }
   return '<div class="rqBar"><div class="rqDecision" role="group" aria-label="判決　'+rule+'　'+note+'">'+
     '<div class="rqLimit" role="status">'+filigree+rule+'<em>'+note+'</em>'+filigree+'</div><div class="rqPair">'+
     verdict('white','赦し',shield.reduced?'連続↓':'防御',shield.gain,q.judged?'':
       '白の巨剣　'+number(shield.gain)+'ブロック。'+shield.reason+(v.form>1?'敵全員を執行猶予にする。':'')+
       '恩赦に'+number(v.black)+'を記録。'+shield.rule)+
     '<i class="rqGem" aria-hidden="true"></i>'+
     verdict('black','断罪',blackLabel,v.black,'黒の巨剣　確定した刑をまとめて執行し、敵全員に威力'+number(v.black)+'の一撃を与える。'+blackNote(g,v))+
     '</div></div><i class="rqDivider" aria-hidden="true"></i>'+
     verdict('revoke','恩赦撤回',g.awake==='queen2'?'全体×'+Q.awakening.revoke:'全体',v.revoke,'判決とは別の権限。猶予中の全員に再犯を着せ、過去の恩赦を一斉に撤回。')+
     btn('rqHelp',icon('deck')+'<small>記録・用語</small>','rqRead','aria-haspopup="dialog" aria-label="裁判記録と用語集"')+'</div>';
 }
 function handChoice(g){
   const job=Q.choices(g);
   if(job?.pile!=='hand')return;
   return {kind:job.kind,name:job.title,prompt:job.n>1?'あと'+job.n+'枚':'1枚選択',
     slots:job.slots.map(x=>x.i),min:job.optional?0:1,max:1,skipLabel:'ここまで',
     onPick:([slot=-1])=>commit({kind:'pick',slot})};
 }
 function pending(g){
   if(g.wheelPending||g.citySwap)return '';
   const job=Q.choices(g);
   if(!job||job.pile==='hand')return '';
   const items=job.slots.map(({id,i})=>tile(id,'rqPick:'+i,'rqChoice')).join('');
   return '<aside class="rqPicker" role="dialog" aria-label="'+job.title+'"><section><header><h3>'+job.title+
     (job.n>1?'　あと'+job.n+'枚':'')+'</h3>'+(job.optional?btn('rqPick:-1','ここまで','primary'):'')+
     '</header><div class="list">'+items+'</div></section></aside>';
 }
 // A mobile browser may omit the compatibility click immediately after a
 // card drag. Use the completed tap once, even if the next dialog reuses a slot.
 let touch,handled;
 document.addEventListener('pointerdown',e=>{
   if(!e.isPrimary)return;
   touch=handled=null;
   if(e.pointerType!=='touch'||e.button!==0||!game?.queen)return;
   const b=e.target.closest('.battle button[data-do^="rq"],.battle button[data-do="end"]');
   if(b&&!b.disabled&&!busy&&!dialog.open)touch={b,id:e.pointerId,x:e.clientX,y:e.clientY};
 },true);
 document.addEventListener('pointercancel',e=>{if(touch?.id===e.pointerId)touch=null},true);
 document.addEventListener('pointerup',e=>{
   if(!touch||touch.id!==e.pointerId)return;
   const {b,x,y}=touch;touch=null;
   if(!b.isConnected||b.disabled||Math.hypot(e.clientX-x,e.clientY-y)>9||!b.contains(document.elementFromPoint(e.clientX,e.clientY)))return;
   handled=e.pointerId;
   b.click();
 });
 document.addEventListener('click',e=>{
   if(handled==null||!e.detail||e.pointerId!=null&&e.pointerId!==handled)return;
   handled=null;e.preventDefault();e.stopImmediatePropagation();
 },true);
 function commit(r){
   if(!game?.queen||window.online?.finished||busy||(pendingEnd&&r.kind!=='pick')||handSelection||selected>=0||dialog.open||combat.playing||
      !Q.canAct(game,r.kind))return;
   if(window.online?.duo){online.send('queenAction',r);return}
   const target=game.target;
   if(game.queenAction(r,true)){
    if(game.phase==='battle'&&game.justiceForced())pendingEnd={run:game,turn:game.turn};
    resolveAction(undefined,target);flushEnd();
   }
 }
 function cardTerms(c){
   return [c.group,'判決',...['','W','K'].map(t=>cards[Q.idFor(c.code,t)].desc)].join(' ');
 }
 function offerButton(g){
   if(g.queenRules==='forge')return btn('qfHelp','鍛造・花弁・粉砕','rqOpenTerms','aria-haspopup="dialog"');
   return g.offers?.some(id=>cards[id]?.owner==='queen')?btn('rqTerms','用語集','rqOpenTerms','aria-haspopup="dialog"'):'';
 }
 function rewards(g){
   const words=g.offers.map(id=>cards[id]).filter(c=>c.owner==='queen').map(cardTerms).join(' ');
   modal('赤の女王　／　用語集','<section class="rqBook">'+queenLexicon.book(words,true)+queenLexicon.book()+'</section>');
 }
 function facePanels(id){
   const labels=['判決前','白札《赦し》','黒札《断罪》'];
   return [id,Q.dye(id,'W'),Q.dye(id,'K')].map((faceID,i)=>{
     const face=cards[faceID],color=['revoke','white','black'][i];
     return '<div class="rqPanel rq-'+color+'" data-face="'+faceID+'">'+cardFace.enchantment(face)+
       '<div class="rqPanelTitle"><i class="rqCrest" aria-hidden="true"></i>'+labels[i]+'</div>'+
       '<div class="rqPanelArt rqTone'+(face.tone||'R')+'"><div class="art" style="'+illustration(face)+'"></div>'+
       '<b aria-label="コスト '+face.cost+'">'+face.cost+'</b></div>'+
       '<div class="rqPanelCopy"><small>'+label(face,false)+'</small><h4>'+face.name+'</h4>'+
       '<p>'+terms(face.desc,'queen',face)+'</p></div></div>';
   }).join('');
 }
 // Only the panels change with the preview. The marker and the action stay on the actual card.
 function comparison(id,marker='',preview=id){
   const c=cards[id];
   const versions=[cardBaseId(c)||id,c.upgrade||id].map((key,i)=>
     btn('rqVersion:'+key,(i?'強化後':'強化前')+(marker&&key===id?'<small>'+marker+'</small>':''),'','aria-pressed="'+(key===preview)+'"')).join('');
   return '<div class="rqBook rqReview"><div class="rqReviewTop">'+
     '<div class="rqVersions" role="group" aria-label="表示するカードの強化段階">'+versions+'</div>'+
     '<span>判決で変わった札は、戦闘終了まで同じ色です。</span></div>'+
     '<div class="rqPanels" aria-live="polite">'+facePanels(preview)+'</div>'+
     '<p class="rqReviewNote">黒札で確定した刑は、次の《断罪》で執行します。</p>'+
     queenLexicon.book(cardTerms(c))+'</div>';
 }
 function version(button,id){
   const review=button.closest('.rqReview');
   if(!review||button.getAttribute('aria-pressed')==='true')return;
   for(const b of review.querySelectorAll('.rqVersions button'))b.setAttribute('aria-pressed',String(b===button));
   review.querySelector('.rqPanels').innerHTML=facePanels(id);
 }
 function review(title,id,marker,actions,preview=id){
   if(cards[id]?.qf)return queenForgeUI.review(title,id,actions);
   modal(title+'　／　'+cards[id].name,comparison(id,marker,preview)+'<nav class="rqTake">'+actions+'</nav>');
 }
 function offer(g,id){
   if(!g.offers?.includes(id)||cards[id]?.owner!=='queen')return;
   review('カード報酬',id,'獲得時',btn('close','戻る')+btn('choose:'+id,'《'+cards[id].name+'》を獲得','primary'));
 }
 function inspect(id){
   const c=cards[id],key=c.code,tier=key==='Forge'||key==='XIII'?'live':c.rarity;
   const row=up=>'<div class="list rqCompare">'+['','W','K'].map((t,i)=>{
     const id=Q.idFor(key,t,up),face=cards[id];
     return '<div class="rqFace">'+tile(id)+'<div class="rqWords"><small>'+['判決前','白','黒'][i]+'・'+face.type+'　'+face.cost+'コスト</small>'+
      '<strong>'+face.name+'</strong>'+face.desc+'</div></div>';
   }).join('')+'</div>';
   modal('赤の女王　／　'+cards[Q.idFor(key)].name,
    '<section class="rqBook">'+queenLexicon.book(cardTerms(c))+'<h4>判決前　／　白の判決　／　黒の判決</h4>'+row(false)+
    '<h4>強化後</h4>'+row(true)+
    '<p>白はスキル、黒は攻撃。黒い札の刑罰や没収は、次の《断罪》の瞬間に執行する。</p>'+
    btn('catalog:queen,'+tier,'‹ 一覧に戻る')+'</section>');
 }
 function help(g){
   const q=g.queen,p=q.penalty,v=Q.power(g),tiers=Q.formsFor(g.sector);
   const form=tiers[v.form],next=tiers[v.form+1],shield=whitePreview(g,v);
   const rec=q.records.length?(q.earlierCount?'前'+number(q.earlierCount)+'件（'+number(q.earlierSum)+'） ＋ ':'')+q.records.map(number).join(' ＋ ')+' ＝ '+number(Q.recordTotal(q)):'まだ赦していない';
   const statutes=q.laws.map((n,i)=>n?(i===13?'XIII':'第'+i+'条 '+cards[Q.lawID(i)].name)+' ×'+n:'').filter(Boolean);
   if(q.throne)statutes.unshift('赤の玉座');
   if(q.xiii)statutes.push('XIII　次のターンに発動');
   const add=q.aggravation.map(a=>cards[Q.idFor(a.code)].name);
   const effects=p.effects.map(({code})=>cards[Q.idFor(code,'K')].name);
   const table=(title,items)=>items.length?'<p><b>'+title+'</b>　'+items.join('、')+'</p>':'';
   const threats=g.enemies.filter(e=>e.hp>0).map(e=>{
    const plan=g.intent(e,g.coop?[g,...(window.online?.allies||[])]:undefined);
    if(!Q.started(g,e,plan))return e.name+'　行動なし';
    const t=Q.charge(g,e,plan);
    return e.name+'　罪＋'+number(t.gain)+(Q.accused(q,e)?'・猶予中':'');
   });
   modal('赤の女王　／　裁判記録','<section class="rqBook">'+queenLexicon.book()+'<h3>'+status(g)+'</h3>'+
    '<p>巨剣 '+forms[v.form]+'　'+(next?'罪'+next.min+'で進化':'最終形態')+'　白の基本ブロック '+shield.normal+
     (shield.normal===shield.repeat?'':'（連続時 '+shield.repeat+'）')+
     '　黒の基本威力 '+form.black+' ＋ 罪 '+number(q.sin)+(form.perSin===1?'':' × '+form.perSin)+' ＝ '+number(v.base)+'</p>'+
    '<p class="rqRecord rq-white"><b>白《赦し》</b>　'+(q.judged?'今ターンは判決済み。':
      number(shield.gain)+'ブロック。'+shield.reason+'今なら恩赦に'+number(v.black)+'を記録。')+
      shield.rule+'罪3から全員に執行猶予。'+(g.awake==='queen0'?'《沈黙命令》で猶予中の敵の行動を却下し、その行動で増えた罪の'+Q.awakening.silence+'倍で全体に反撃。':'')+'</p>'+
    '<p class="rqRecord rq-black"><b>黒《断罪》</b>　全体 '+number(v.black)+'。第二形態から再犯1回につき＋'+Q.historyPower+'。刑罰は一度だけ執行。'+
     blackNote(g,v)+(p.mult>1?' 刑の倍率 ×'+p.mult:'')+'</p>'+
    '<p class="rqRecord rq-revoke"><b>《恩赦撤回》</b>　'+number(v.revoke)+'。罪'+tiers[3].min+'から判決と別に'+(g.awake==='queen2'?'毎ターン1回。恩赦の合計の'+Q.awakening.revoke+'倍で執行（端数切り捨て）。':'戦闘中1回。')+'猶予中の全員に再犯を着せる。</p>'+
    '<p>恩赦の記録　'+rec+'</p>'+table('確定済みの刑',effects)+table('制定済み',statutes)+table('加重待ち',add)+
    table('今この敵が動くと',threats)+'<h4>誰かの罪は全員の罪</h4>'+
    '<p>敵1体が行動を始めるたびに基本の罪＋1。連撃や複数の効果を持つ技も1行動。却下した行動も数える。加重や勅令の効果は別に加わる。執行猶予中に動くと共通の再犯歴が1回増える。罪と再犯歴は戦闘終了まで消えない。</p>'+
    '<p>判決は自分のターンに白と黒のどちらか1回。エネルギーは不要。その瞬間に手札にある無色の専用札だけが染まる。以後は戦闘終了まで同じ色で、コピーも色を受け継ぐ。</p>'+
    '<p><b>冤罪札</b>　'+(Q.writFactor(g)>1?'このターン最初に着せる罪は'+Q.writFactor(g)+'倍。':'このターンの初回分は使用済み。')+'罪が増えなければ初回に数えない。手札には勅令の倍率も含めた獲得量を表示する。</p>'+
    '<p>冤罪札は攻撃扱いで、直接のダメージはない。先に使って罪を増やし、残りの札を望む色に染めよう。《抜刀禁止》は攻撃の回数、《併合審理》は違反の件数を参照する。</p></section>');
 }
 return {relic,sprite,mark,label,writText,badge,status,gauge,controls,handChoice,pending,commit,inspect,help,offerButton,rewards,comparison,review,version,offer};
})();

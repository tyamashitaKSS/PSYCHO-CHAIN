'use strict';
// 立ち絵、命令欄、即時予告、詳細な選択。表示用の試行は全て Run の複製で行う。
const kogaUI=(()=>{
 const K=kogaKit, signs=[...K.commands];
 const labels={release:'解き放て',memory:'王の号令',direct:'王の采配',feast:'狩りの宴'};
 const path=s=>battleArt.background('koga/'+s+'.webp');
 const tier=id=>cards[id].special||cards[id].bossPower||cards[id].code?.[0]==='G'||cards[id].code==='Forge'?'orders':cards[id].rarity;
 const short={
   R01:['初回と3種混合で2枠保持。毎ターン初の3種混合で他の全体2技を再現。','初回と3種混合で2枠保持。毎ターン初の3種混合で他の8技を再現。'],
   R02:['1枚引く。初コンボで血液＋3、維持費完納で全体に傷3。暴走中は各5。','2枚引く。初コンボで血液＋3、維持費完納で全体に傷3。暴走中は各5。'],
   R07:['3×3回。傷6以上なら＋2回。','3×3回。傷6以上なら＋2回。血液2ごとに＋1回（最大＋2）。'],
   R08:['同じ命令×3。締め別に技を記憶。毎ターン1回、記憶を消費して再現。','同じ命令×3。締め別に記憶。毎ターン1回、記憶消費で再現、E＋1、1枚引く。'],
   R11:['自傷4。暴走、1枚引く。血液5で全首に命令（毎ターン3回）。次ターン末尾1件を再発令。','自傷4。暴走、1枚引く。血液5で全首に命令（毎ターン3回）。次ターン末尾2件を再発令。']
 };
 const mark=(s,ghost=false,label=s||'·')=>'<i class="kgMark'+(ghost?' kgGhost':'')+'" data-kg="'+s+'"><b>'+label+'</b></i>';
 const seq=s=>[...s].map(x=>K.title(x)).join(' → ')||'空欄';
 function sprite(g){
   return '<div class="sprite kgSprite" role="img" aria-label="紅牙とマックス'+(g.koga.rage?'・暴走':'')+'" data-kg-rage="'+g.koga.rage+'" data-kg-pose="stance" style="background:'+path(kogaFX.poseName('stance',g.koga.rage))+' center bottom / contain no-repeat"></div>';
 }
 function badge(c){
   if(!c.steps?.length)return '';
   const orders=c.code==='R08'?'<b>選択 ×3</b>':c.steps.map(([s])=>mark(s,false,c.steps.length===1?K.title(s):s)).join('<em>›</em>');
   return '<span class="kgBadge" aria-label="命令 '+K.orderText(c.steps)+'">'+orders+'</span>';
 }
 // Keep the commands independent of the effects. The first activation bonus
 // applies once per effect type per turn, including two orders on one card.
 function additions(c,g){
   const used=new Set(g?.koga?.turn.usedHeads);
   return (c.steps||[]).map(([s,h])=>{
     if(!h)return '';
     if(h==='中')return {long:K.guardText(K.guardBonus(c,g)),brief:'',guard:true};
     const triple=g?.awake==='koga2'&&!used.has(h);
     used.add(h);
     const n=headStrength(s,g),long=K.effectText(h,n)+(triple?' ×3':'');
     const compact=({左:'打',右:'傷'})[h]+n+(triple?'×3':'');
     const brief=c.steps.length>1||triple?compact:({左:n+'ダメージ',右:'傷'+n})[h];
     return {long,brief};
   });
 }
 function shownBlock(c,g){
   const n=K.cardBlock(c,g);
   return n&&g?.blockGain?g.blockGain(n):n;
 }
 function withBlock(c,g,body,hasBlock=K.cardBlock(c,g)>0){
   if(!hasBlock)return body;
   const n=shownBlock(c,g);
   const rest=c.code==='C07'&&g?.koga?.followReady?'待機分＋3込み。':c.code==='U03'&&g?.koga?.smashReady?'解放待ち＋5込み。':body.replace(/^\d+ブロック。/,'');
   return (n===c.kogaBlock?n:'<em class="reducedBlock">'+n+'</em>')+'ブロック。'+rest;
 }
 function printed(c,g){
   if(c.id===K.smashCard&&g?.koga){
     const power=K.smashPower(g),charge=g.koga.charge;
     return '蓄積'+charge+'を全て消費。<br><span class="kgEffect" data-brief="威力'+power+'">'+power+'ダメージ。</span><br>保留。廃棄。';
   }
   const effects=additions(c,g).filter(Boolean);
   const compact=short[c.code]?.[+!!c.base];
   let body=compact?(c.grantsGuard?K.guardActivation:'')+compact:c.body;
   if(c.special)body=['全体の防御破壊。12＋破壊合計ダメージ。','防いだ値の2倍を返す。','全体に傷6。1体ごとに血液＋3。'][+c.code[1]-1]+'締めで3技。エセリアル。';
   if(c.code==='R06'&&c.base&&g?.koga?.seen.length===9)return g.labLifeSupport?
     '9種達成。4ターン目の開始時まで生き残ると特殊勝利。':g.enemies?.[0]?.deepGuard!=null?
     '9種達成。深海の守護が解ける初回満潮に勝利する。':'9種達成。この戦闘に勝利する。';
   if(c.code==='R07'&&g?.koga){
     const e=K.enemy(g,g.enemies[g.target]);
     if(e)body=body.replace('3×3回','3×'+K.pursuitHits(g,e)+'回');
   }
   const hasBlock=K.cardBlock(c,g)>0;
   body=withBlock(c,g,body,hasBlock);
   if(g&&!hasBlock&&(g.dexterity||g.moonPhase===3))body=blockText(c,body);
   if(c.mod===2)body+=' 2回発動。';
   if(c.ethereal&&!body.includes('エセリアル'))body+=' エセリアル。';
   if(!effects.length&&!hasBlock)return body||K.orderText(c.steps);
   const same=effects.length===2&&effects[0].long===effects[1].long;
   const line=same?effects[0].long+(effects[0].brief?' ×2':''):effects.map(x=>x.brief?x.long:'<span class="kgGuard">'+x.long+'</span>').join(' → ');
   // スマホでは本文が隠れる。番犬が2回参加しても札のブロックは1回だけ表示する。
   const parts=same&&effects[0].brief?[effects[0].brief+'×2']:effects.map(x=>x.brief).filter(Boolean);
   if(hasBlock)parts.unshift('防'+shownBlock(c,g));
   const bonus=K.guardBonus(c,g);
   let mini=parts.join('→');
   if(effects.some(x=>x.guard)){
     mini+=(parts.length>1?'\n':parts.length?'・':'')+'番犬'+(bonus?'＋'+bonus:'');
   }
   return body+(body&&line?'<br>':'')+'<span class="kgEffect" data-brief="'+mini+'">'+line+'</span>';
 }
 const waiting=k=>k.followReady?({strong:'強化追撃',area:'全体追撃'}[k.followReady]||'追撃')+'待機':'追撃なし';
 const stock=k=>'連鎖 '+k.turn.chain+'　蓄積 '+k.charge+' / '+K.chargeLimit+(k.smashReady?' 解放可':'')+'　'+waiting(k);
 // Read the formation events, never the replayed techniques, from a cloned play.
 function promise(g,c,i,sim){
   if(!g?.koga||!c?.steps?.length||g.phase!=='battle')return '';
   const k=g.koga;
   if(!sim&&k.orders.length+c.steps.length*(c.mod===2?2:1)<3)return '';
   if(!sim&&c.steps[0]==='選')return '<span class="kgPromise" data-mini="命令選択">命令選択で技を予告</span>';
   if(!sim){
     if(i==null||g.hand[i]!==c.id)return '';
     const cost=g.cost(i);
     if(g.energy<cost){g=g.previewBattle(g.target);g.energy=cost}
     sim=g.previewPlay(i,g.target);
   }
   if(!sim)return '';
   const lines=[],mini=[];
   for(const x of sim.events){
     if(x[2]!=='koga'||x[1]!=='combo'||x[4])continue;
     const id=x[3],effect=x[8];
     if(!effect)continue;
     const {orders,draw,block,charge,kind,finished}=effect;
     const area=id>=6?'全体':'',dmg=area+x[6];
     const extra=finished?'撃破':id%3===0?'2枠保持'+(draw?'・1枚引く':''):
       id%3===1?'<span>次の連撃に</span><span>毎打'+(kind==='area'?'全体':'')+'追撃'+K.followPower(kind,K.scale(sim))+'</span>':
       id===2?(effect.generated?'「強撃解放」を生成':'強撃解放を保留中'):(block?'<span>防御＋'+block+'</span>・':'')+'<span>'+(charge?'蓄積＋'+charge:'蓄積最大')+'</span>';
     const brief=finished?'撃破':id%3===0?'保持'+(draw?'＋引1':''):id%3===1?(kind==='area'?'全':'')+'追'+K.followPower(kind,K.scale(sim)):
       id===2?(effect.generated?'解放札＋1':'保留中'):(block?'防'+block:'')+(charge?'蓄'+charge:'満');
     const guard=!lines.length&&!k.turn.combos&&!g.legacyKogaComboReplay?'・初回防御＋'+K.comboGuard:'';
     lines.push('<span data-kg="'+orders[2]+'"><b>'+orders+'</b> '+dmg+'・'+extra+guard+'</span>');
     mini.push(dmg+' '+brief);
   }
   return lines.length?'<span class="kgPromise" data-mini="'+mini.join('／')+'">'+lines.join('')+'</span>':'';
 }
 // 実際に解決した打撃だけを数える。途中撃破や複数回成立も選択画面と同じ結果を使う。
 function finishInfo(g,sim){
   const events=sim.events,k=sim.koga;
   const marks=events.filter(e=>e[2]==='koga');
   const releases=marks.filter(e=>e[1]==='release').map(e=>e[3]);
   const extra=marks.filter(e=>e[1]==='follow');
   const hits=events.filter(e=>e[0]>=0&&e[2]==='hit'&&Number.isFinite(e[3])).length;
   const info=[];
   if(marks.some(e=>e[1]==='order'||e[1]==='rewrite'))info.push(['queue','次の命令欄 '+[...k.orders].join('・')]);
   if(k.smashReady&&!g.koga.smashReady)info.push(['charge','「強撃解放」を手札に追加']);
   if(releases.length)info.push(['charge','蓄積'+releases.join(' → ')+'を消費']);
   if((k.charge??0)!==(g.koga.charge??0)&&(!releases.length||k.charge))info.push(['charge','強撃 ×'+k.charge]);
   if(extra.length)info.push(['follow','追撃 ＋'+extra.length+'発']);
   if(k.followReady!==g.koga.followReady||extra.length)info.push(['follow',k.followReady?waiting(k):'待機消費']);
   if(hits>1)info.push(['hit',hits+' HIT']);
   return info;
 }
 function status(g){
   const k=g.koga;
   return '　マックス '+(k.rage?'暴走 ×'+K.scale(g):'通常')+'　血液 '+g.blood+'/20　維持費 '+K.fee(g)+'　命令 '+seq(k.orders)+'　'+stock(k)+'　達成 '+k.seen.length+'/9';
 }
 function slots(orders,added=''){
   return [0,1,2].map(i=>mark((orders+added)[i]||'',i>=orders.length&&!!(orders+added)[i])).join('<em>›</em>');
 }
 function ending(g){
   const sim=g.previewBattle(g.target);
   sim.events=[];
   K.end(sim);
   return sim;
 }
 const headStrength=(s,g)=>K.force[s]*(g?.koga?K.scale(g):1);
 // During an enemy sequence this can also be a plain impact snapshot.
 function blood(g){
   const fee=K.fee(g),short=Math.max(0,fee-g.blood);
   const lethal=short&&g.hp-short<=(g.personalWound||0)&&(!g.previewBattle||!ending(g).hp);
   const warning=short?'<b class="kgDeficit">自傷 '+short+(lethal?' ・ 戦闘不能':'')+'</b>':'';
   return seals.blood(g,'<span class="kgFee'+(short?' kgLow':'')+'" data-term="維持費">'+
     '<span>マックス</span> 維持費 <b>'+fee+'</b></span>'+warning);
 }
 function portrait(k){
   return '<img class="kgMax" src="'+battleArt.source('koga/'+(k.rage?'max-rage':'max')+'.webp')+'" alt="">';
 }
 function gauge(g){
   const k=g.koga,t=k.turn,u=K.upkeep(g);
   const n=k.seen.length;
   const actions=[];
   const action=(kind,note,disabled)=>actions.push(btn('kgAction:'+kind,labels[kind]+'<small>'+note+'</small>','kgAction',disabled?'disabled':''));
   if(g.awake==='koga0')action('direct','残り '+(2-t.free)+' 回',t.free>=2);
   if(K.level(g,'R11'))action('release','血液5・残'+K.releasesLeft(g)+'回',g.blood<5||!K.releasesLeft(g));
   if(K.level(g,'R08'))action('memory','記憶 '+k.memory.length+(K.memoryReward(g)?'・＋1 E':''),!k.memory.length||t.memoryPaid);
   if(t.feast)action('feast','血液4・残'+(2-t.feasts)+'枚',g.blood<4||!K.feastSlots(g).length);
   const note=t.gale?'疾風 残り'+(t.galeRemaining??K.galeLimit)+'枚':k.extraKeep?'2枠保持 ×'+k.extraKeep:u.rounds?'再現 ×'+u.rounds:
     t.chain?'連鎖 '+t.chain+'・次 '+K.comboPower(0,K.scale(g),t.chain,g.legacyKogaComboReplay):'コンボ表';
   const help=portrait(k)+'<span class="kgState"><b>'+(k.rage?'暴走 ×'+K.scale(g):'マックス')+'</b><small>'+note+'</small></span>'+
     '<span class="kgQueue">'+slots(k.orders)+'</span>'+
     '<span class="kgStock"><b class="kgCharge" style="--level:'+((k.charge??0)/K.chargeLimit)+'">蓄積 ×'+(k.charge??0)+'<small> / '+K.chargeLimit+'</small></b>'+
       '<b class="kgWait" data-ready="'+!!k.followReady+'">'+(k.followReady?'◆ ':'◇ ')+waiting(k)+'</b></span>'+
     '<span class="kgCount"><b>'+n+' <small>/ 9</small></b><small>コンボ達成</small></span>';
   return '<div class="kgConsole" data-actions="'+actions.length+'">'+btn('kgHelp',help,'kgGauge'+(n===9?' kgReady':''),
     'aria-label="'+status(g)+'　'+note+'　命令とコンボの詳細"')+actions.join('')+'</div>';
 }
 function forecast(){return '<aside class="kgForecast" aria-live="polite" hidden></aside>'}
 const comboArt=id=>battleArt.source('koga/combo-'+id+'.webp');
 const power=(id,mult,perHit=false,k,legacy=false)=>K.comboPower(id,mult,k?.turn.chain||0,legacy);
 const chainSteps=g=>[0,1,2,3,4].map(n=>K.comboPower(0,1,n,g.legacyKogaComboReplay)).join('→');
 function matrix(g,sim){
   const k=g.koga,next=sim?.koga?.seen||[];
   const heading='<tr><th scope="col">最後の命令</th>'+signs.map(s=>'<th scope="col">'+mark(s,false,K.title(s))+'</th>').join('')+'</tr>';
   return '<table class="kgMatrix" aria-label="締めの固有効果を除くコンボの合計ダメージ"><thead>'+heading+'</thead><tbody>'+[2,1,0].map(row=>{
     const line=K.matrix[row];
     const caption=['単体・3撃','単体・2撃','敵全体'][row];
     return '<tr><th scope="row">'+K.patterns[row]+'<small>'+caption+'</small></th>'+line.map((_,col)=>{
       const id=row*3+col,done=k.seen.includes(id),adding=!done&&next.includes(id);
       const possible=!sim&&k.orders.length===2&&K.comboId(k.orders+signs[col])===id;
       const cls=(done?'kgKnown':adding?'kgNext':'')+(possible?' kgReachable':'');
       const value=power(id,K.scale(g),false,k,g.legacyKogaComboReplay);
       const state=(done?'成立済み':adding?'今回成立':'未成立')+(possible?'、次の命令で成立':'');
       const label=K.comboName(id)+'、'+caption+'、'+K.comboCount(id)+'ヒット、計'+value+'ダメージ、'+state;
       const tile='<img alt="" src="'+comboArt(id)+'"><strong>'+value+'</strong>'+
         (done||adding?'<i aria-hidden="true">'+(done?'✓':'＋')+'</i>':'');
       return '<td class="'+cls+'">'+(sim?'<div class="kgTech" aria-label="'+label+'">'+tile+'</div>':
         '<button type="button" data-combo="'+id+'" class="kgTech" aria-label="'+label+'" aria-pressed="false">'+tile+'</button>')+'</td>';
     }).join('')+'</tr>';
   }).join('')+'</tbody></table>';
 }
 function comboDetails(g,id){
   const k=g.koga,done=k.seen.includes(id),mult=K.scale(g),col=id%3;
   const path=K.comboPath(g,id);
   const hits=K.comboCount(id),target=hits===1?'敵全体に各':'敵1体に計';
   const breakdown=hits+'ヒット';
   const description=['攻締めごとに連鎖。通常時の威力は'+chainSteps(g)+'。次のターンにリセット。','次の連撃を強化。','「強撃解放」は1枚まで。保留中も蓄積は増える。','毎ターンこの技の初回に1枚引く。','次の連撃を援護。','追加で5ブロック、蓄積＋1。','次の命令に備える。','次の連撃に全体追撃。','命中した敵1体につき追加で蓄積＋1。'][id];
   const finish=['末尾2命令を保持。あと1命令で次のコンボ。',
     '次の連撃札1枚の各打に'+(id===7?'全体':'単体')+K.followPower(id===1?'strong':id===7?'area':'single',mult)+'の追撃。待機は最新の1回分。',
     '強ごとに蓄積＋1。強強強で0コストの「強撃解放」を手札に加える。保留・廃棄。'][col];
   return '<div class="kgIllustration"><img alt="" src="'+comboArt(id)+'"><b>'+K.comboName(id)+'</b></div>'+
     '<div class="kgExplanation"><strong>本体　'+target+power(id,mult,false,k,g.legacyKogaComboReplay)+'ダメージ</strong>'+
     (!g.legacyKogaComboReplay&&!k.turn.combos?'<div>今ターン最初のコンボ成立で'+K.comboGuard+'ブロック。</div>':'')+
     '<div>'+breakdown+(description?'<br>'+description:'')+'</div>'+
     '<div class="kgFinish" data-kg="'+signs[col]+'">'+finish+'</div>'+
     '<h4>'+(path.length===1?'次の命令で成立':'今の命令欄からの手順')+'</h4>'+
     '<div class="kgRoute" aria-label="'+seq(path)+'">'+[...path].map(s=>mark(s,false,K.title(s))).join('<em>›</em>')+'</div>'+
     '<small>'+(done?'✓ この戦闘で成立済み':'この戦闘では未成立')+'</small></div>';
 }
 function help(){
   const g=game,k=g.koga;
   if(!k)return;
   const stats=k.turn;
   const reach=k.orders.length===2?signs.map(s=>K.comboId(k.orders+s)):[];
   const pick=reach.find(id=>!k.seen.includes(id))??reach[0]??k.seen.at(-1)??0;
   const additional=k.extraKeep?'　2枠保持 ×'+k.extraKeep:'';
   modal('マックスのコンボ','<div class="kgGuide kgBook">'+
     '<div class="kgOverview"><div><b>命令欄</b><span class="kgQueue" aria-label="'+seq(k.orders)+'">'+slots(k.orders)+'</span></div>'+
     '<span>'+(k.rage?'暴走 ×'+K.scale(g):'通常')+additional+'</span><b>'+stock(k)+'</b><b>成立 '+k.seen.length+'/9</b></div>'+
     '<div class="kgSpread"><div>'+matrix(g)+
     '<div class="kgLegend"><span>✓ 成立済み</span>'+(reach.length?'<span class="kgReachHint">水色の枠は次の命令で成立</span>':'')+
       '<span>数字は技本体のみ。絵を選ぶと締めの効果と手順を表示</span></div></div>'+
     '<section class="kgFocus" aria-live="polite"></section></div>'+
     '<details class="kgRules"><summary>コンボ・命令・血液のルール</summary>'+
     '<p>最も多い命令の数がコンボ数。攻追強は1コンボ、攻攻追は2コンボ、攻攻攻は3コンボ。最後の命令で技と締めの効果が決まる。通常は最後の1枠を残す。命令欄・強撃の蓄積・追撃待機は次ターンに持ち越す。技の再現では締めの効果は出ない。</p>'+
     (g.legacyKogaComboReplay?'':'<p>毎ターン最初のコンボ成立で'+K.comboGuard+'ブロック。技の再現は対象外。</p>')+
     '<p><b>攻撃</b>　末尾2枠を保持。攻で締めるたびに攻攻攻の通常時の威力が'+chainSteps(g)+'と上昇。連鎖は毎ターンリセット。</p>'+
     '<p><b>強撃</b>　強ごとに1蓄積、上限6。強強強で「強撃解放」を手札に1枚だけ加える。保留でき、使うと蓄積を全消費して敵1体を攻撃し、廃棄。'+
     (k.smashRate>K.chargePower?'次の解放は蓄積×'+k.smashRate+'。':'蓄積4までは1つにつき'+K.smashRate(k,4)+'、5以上なら全てが1つにつき'+K.smashRate(k,5)+'。')+
     '通常時の威力は'+[3,4,5,6].map(n=>n+'個で'+n*K.smashRate(k,n)).join('、')+'。</p>'+
     '<p><b>追撃</b>　次の連撃札の各打にマックスが追撃。通常3、強化6、全体2。待機は最新の1回分を持ち越す。コンボ技や追加打は対象外。</p>'+
     '<div class="kgHeads">'+[...K.heads].map((h,i)=>'<div style="--art:'+'url('+new URL(battleArt.source('koga/card-'+(61+i)+'.webp'),document.baseURI).href+')'+'"><b>'+['追加ダメージ','番犬','傷付与'][i]+'</b><small>'+['せっかちな喧嘩屋','冷静な番犬','甘えん坊の狩人'][i]+'</small><strong>'+(h==='中'?'「番犬の勘」に対応':signs.map(s=>s+' '+headStrength(s,g)).join('　'))+'</strong></div>').join('')+'</div>'+
     '<p>命令の追加効果はカード本文の金色の行に表示。命令のみの札もある。指定した相手が倒れたら、最も傷の多い敵を狙う。</p>'+
     '<p><b>番犬</b>　'+glossary.番犬.replaceAll('\n','<br>')+'</p>'+
     '<p>失ったHPと同量の血液を得る（上限20）。自ターン終了時の維持費は通常7、暴走中10。不足分はHPで支払い、血液には戻らない。HP半分以下で戦闘終了までマックスが暴走する。</p>'+
     '<p>表は敵1体あたりの合計ダメージ。基本の攻撃回数はコンボ数と同じ。複数回攻撃では合計値を各打に分配。手順は今の保持効果で命令を続ける場合の一例。カード固有の効果や実際の攻撃結果は使用前の予告で確認できる。</p></details>'+
     (K.level(g,'R08')?'<p>記憶　'+(k.memory.map(K.comboName).join(' ／ ')||'なし')+'　再現 残り'+Number(!k.turn.memoryPaid)+'回</p>':'')+
     (k.history.length?'<p>次の自ターンの自動命令　'+seq(k.turn.manual.slice(-K.level(g,'R11')).map(x=>x.command).join(''))+'</p>':'')+
     '<div class="kgThisTurn">このターン　命令 '+stats.issued+'　成立 '+stats.combos+'回　放った技 '+stats.techniques.length+'</div></div>');
   const buttons=dialog.querySelectorAll('[data-combo]');
   function choose(id){
     for(const button of buttons)button.setAttribute('aria-pressed',String(+button.dataset.combo===id));
     dialog.querySelector('.kgFocus').innerHTML=comboDetails(g,id);
   }
   for(const b of buttons)b.onclick=()=>choose(+b.dataset.combo);
   choose(pick);
 }
 // Describe the same resolved hits in the hover preview and in the click-through log.
 // HP deltas alone include wound executions and can span a boss phase change.
 function targetsAfter(g,sim){
   const damage=new Map();
   for(const [i,,kind,n] of sim.events){
     if(i>=0&&kind==='hit'&&Number.isFinite(n))damage.set(i,(damage.get(i)||0)+n);
   }
   const targets=[];
   for(const e of sim.enemies){
     const old=g.enemies[e.i];
     if(!old?.hp)continue;
     targets.push({e,old,damage:damage.get(e.i)||0,guard:Math.max(0,old.block-e.block),
       wound:Math.max(0,e.wound-old.wound),weak:Math.max(0,e.weak-old.weak),down:Math.max(0,e.down-old.down)});
   }
   return targets;
 }
 function results(g,sim,action){
   if(!sim)return '<p>今は実行できません。</p>';
   const k=sim.koga,ev=sim.events.filter(x=>x[2]==='koga');
   const added=ev.filter(x=>x[1]==='order').map(x=>x[3]).join('');
   const skills=ev.filter(x=>x[1]==='combo'),heads=ev.filter(x=>x[1]==='head');
   const out=[];
   if(k.howl)return '<strong class="kgWin">9種類達成　この戦闘に勝利</strong>';
   if(added||k.orders!==g.koga.orders){
     const now=action?.kind==='direct'&&action.slot!=null?'変更':seq(g.koga.orders+added);
     out.push('<div class="kgPredict"><b>'+now+'</b>'+(skills.length||!added?'　→　残り '+seq(k.orders):'')+'</div>');
   }
   const info=finishInfo(g,sim).filter(([kind])=>kind!=='queue');
   if(info.length)out.push('<div class="kgFinish">'+info.map(([,text])=>text).join('　')+'</div>');
   const orders=ev.filter(x=>x[1]==='order');
   const steps=orders.flatMap((x,i)=>{
     if(x[5].length!==3)return [];
     const left=orders[i+1]?.[5].slice(0,-1)??k.orders;
     return [x[5]+' → '+left+'を保持'];
   });
   if(steps.length>1)out.push('<div>命令欄　'+steps.join(' ／ ')+'</div>');
   if(k.extraKeep||g.koga.extraKeep)out.push('<div>「もう一声」の残り　'+g.koga.extraKeep+' → '+k.extraKeep+'回</div>');
   if(k.memory.join()!==g.koga.memory.join())out.push('<div>発動後の記憶　'+(k.memory.map(K.comboName).join(' ／ ')||'なし')+'</div>');
   if(heads.length)out.push('<div>'+heads.map(x=>K.effectText(x[3],x[5])+(x[6]>1?' ×'+x[6]:'')).join(' → ')+'</div>');
   if(skills.length){
     const names=skills.map(([, , ,id,source,hits])=>{
       const extra=hits&&hits!==K.comboCount(id)?hits+'ヒット':source;
       return K.comboName(id)+(extra?'（'+extra+'）':'');
     });
     const label=names.slice(0,3).join(' → ')+(names.length>3?' ほか':'');
     const art=skills.slice(0,3).map(e=>'<img alt="" src="'+comboArt(e[3])+'">').join('');
     out.push('<div class="kgChain"><span class="kgThumbs">'+art+'</span><b>'+label+'　'+skills.length+'技</b></div>');
     if(names.length>3)out.push('<details><summary>全'+skills.length+'技を順に表示</summary>'+names.join(' → ')+'</details>');
   }
   const foes=[];
   for(const {e,damage,guard,wound,weak,down} of targetsAfter(g,sim)){
     const impacts=[damage?damage+'ダメージ':'',guard?'防御−'+guard:'',
       wound?'傷＋'+wound:'',weak?'弱体＋'+weak:'',down?'脱力＋'+down:'',!e.hp?'撃破':''].filter(Boolean);
     if(impacts.length)foes.push((g.enemies.length>1?e.name+'　':'')+impacts.join('　'));
   }
   if(foes.length)out.push('<div class="kgHits">'+foes.join(' ／ ')+'</div>');
   const gain=sim.block-g.block,energy=sim.energy-g.energy;
   const effect=[gain>0?'ブロック＋'+gain:'',energy?'E '+g.energy+' → '+sim.energy:'',
     sim.hp!==g.hp?'HP '+g.hp+' → '+sim.hp:'',
     '血液 '+g.blood+' → '+sim.blood,sim.koga.rage&&!g.koga.rage?'暴走 ×'+K.scale(sim):''].filter(Boolean);
   out.push('<div>'+effect.join('　')+'</div>');
   if(action?.kind==='release'){
     const list=k.turn.manual.slice(-K.level(sim,'R11'));
     out.push('<div>支払直後の血液 '+(g.blood-5)+'　次の自動命令　'+seq(list.map(x=>x.command).join(''))+'</div>');
   }
   if(action?.kind==='memory')out.push('<div>消費　'+K.comboName(action.slot)+(K.memoryReward(g)?'　＋1 E、1枚引く':'')+'</div>');
   if(sim.defeated()&&sim.hp)out.push('<strong class="kgWin">戦闘勝利　維持費なし</strong>');
   else if(!sim.hp)out.push('<strong class="kgLethal">戦闘不能</strong>');
   else{
     const u=K.upkeep(sim),end=ending(sim);
     const replays=end.events.filter(x=>x[2]==='koga'&&x[1]==='combo').length;
     const delta=end.stats.damage-sim.stats.damage;
     out.push('<div class="kgEnd'+(!end.hp?' kgLethal':u.short?' kgWarn':'')+'">終了時　維持 '+u.cost+
       (u.short?'　自傷 '+u.short:'')+'　血液 '+end.blood+'　HP '+end.hp+(end.hp?'':'　戦闘不能')+
       (replays?'　再現 '+replays+'技':'')+(delta?'（追加 '+delta+'）':'')+
       (end.defeated()&&end.hp?'　勝利':'')+'</div>');
   }
   return out.join('');
 }
 // Keep the hover layer focused on the immediate result of playing the card.
 // Anchor each prediction to the corresponding HP plate, even after retargeting.
 function preview(sim,c,g=game){
   const layer=main.querySelector('.kgForecast'),queue=main.querySelector('.kgQueue');
   if(!layer||!g?.koga)return;
   main.querySelectorAll('.kgOutcome,.kgLoss').forEach(node=>node.remove());
   layer.toggleAttribute('data-chain',!!sim?.events.some(e=>e[2]==='koga'&&e[1]==='combo'));
   layer.hidden=!sim;
   if(!sim){
     if(queue)queue.innerHTML=slots(g.koga.orders);
     layer.textContent='';return;
   }
   const additions=sim.events.filter(e=>e[2]==='koga'&&e[1]==='order').map(e=>e[3]).join('');
   if(queue)queue.innerHTML=slots(g.koga.orders,additions);
   const spoken=[];
   function show(i,name,parts){
     if(!parts.length)return;
     const plate=main.querySelector('#unit'+i+' .plate');
     if(!plate)return;
     const line=document.createElement('span');
     line.className='kgOutcome';
     line.setAttribute('aria-hidden','true');
     line.innerHTML=parts.join('');
     plate.append(line);
     spoken.push(name+'　'+[...line.children].map(el=>el.textContent).join('、'));
   }
   const item=(kind,text)=>'<span class="kgStat kgStat-'+kind+'">'+text+'</span>';
   const amount=n=>'<b>'+n+'</b>';
   const delta=n=>amount(n>0?'＋'+n:'−'+Math.abs(n));
   if(sim.enemies[0]?.lab?.victoryT4!=null){
     show(-1,'紅牙',[item('win','4ターン目に特殊勝利')]);
   }else if(sim.enemies[0]?.pendingHowl){
     show(-1,'紅牙',[item('win','満潮で特殊勝利')]);
   }else if(sim.koga.howl){
     show(-1,'紅牙',[item('win','特殊勝利')]);
   }else{
     for(const {e,old,damage,guard,wound,weak,down} of targetsAfter(g,sim)){
       const parts=[];
       if(damage)parts.push(item('hit',icon('sword')+amount(damage)+'ダメージ'));
       if(!e.hp)parts.push(item('finish','撃破'));
       else{
         if(guard)parts.push(item('guard','防御'+delta(-guard)));
         if(wound)parts.push(item('wound','傷'+delta(wound)));
         if(weak)parts.push(item('wound','弱体'+delta(weak)));
         if(down)parts.push(item('wound','脱力'+delta(down)));
       }
       show(e.i,old.name,parts);
       // Dragging already paints the affected section of the HP bar.
       if(e.max===old.max&&e.hp<old.hp&&!document.body.classList.contains('aiming')){
         const loss=document.createElement('i');
         loss.className='kgLoss';
         loss.style.left=100*e.hp/e.max+'%';
         loss.style.width=100*(old.hp-e.hp)/e.max+'%';
         main.querySelector('#unit'+e.i+' .health')?.append(loss);
       }
     }
     const parts=[],kind=K.choice(c);
     if(kind==='command'&&additions)parts.push(item('case',K.title(additions[0])+'を選ぶ場合'));
     if(kind==='spend')parts.push(item('case','追加消費なしの場合'));
     for(const [type,text] of finishInfo(g,sim))parts.push(item(type,text));
     if(!sim.hp)parts.push(item('finish','戦闘不能'));
     else{
       if(sim.block!==g.block)parts.push(item('guard',icon('shield')+'ブロック'+delta(sim.block-g.block)));
       if(sim.hp!==g.hp)parts.push(item('life','HP'+delta(sim.hp-g.hp)));
       if(sim.blood!==g.blood)parts.push(item('blood','血液'+delta(sim.blood-g.blood)));
       if(sim.energy>g.energy)parts.push(item('extra',icon('bolt')+'E'+delta(sim.energy-g.energy)));
       const added=sim.handKeys.filter(key=>!g.handKeys.includes(key)).length;
       if(added)parts.push(item('extra','手札に'+amount(added)+'枚'));
       if(sim.koga.rage&&!g.koga.rage)parts.push(item('wound','暴走'));
       const due=K.upkeep(sim);
       if(due.short&&due.hp<=(sim.personalWound||0)&&!ending(sim).hp)parts.push(item('finish','終了時に戦闘不能'));
     }
     show(-1,'紅牙',parts);
   }
   layer.textContent=spoken.join('。');
 }
 function bind(hand,g){
   for(const node of hand.querySelectorAll('[data-do^="play:"]')){
     const i=Number(node.dataset.do.split(':')[1]);
     const show=()=>{
       if(game!==g||busy||dialog.open||selected>=0||document.body.classList.contains('aiming')||g.phase!=='battle')return;
       preview(g.previewPlay(i,g.target),cards[g.hand[i]],g);
     };
     const clear=()=>{if(!document.body.classList.contains('aiming'))preview(null,null,g)};
     node.addEventListener('pointerenter',e=>{if(e.pointerType==='mouse')show()});
     node.addEventListener('focus',show);
     node.addEventListener('pointerleave',clear);
     node.addEventListener('blur',clear);
   }
 }
 function cardSummary(c,g){
   const art=battleArt.source('koga/card-'+c.art+'.webp');
   const guardInfo=c.code==='U17'?'「番犬」の札を使うたび、命令前に1回発動。\n「番犬の連携」とレアパワー全種でも通常版が発動。':
     c.grantsGuard?'番犬の勘　'+glossary.番犬の勘:c.steps?.some(s=>s[1]==='中')?glossary.番犬:'';
   const note=guardInfo?'<p class="kgGuardNote">'+guardInfo+'</p>':'';
   const name=c.code==='U17'?terms(c.name,'koga'):c.name;
   return '<div class="kgSummary"><img alt="" src="'+art+'"><div><h3>'+name+'</h3>'+
     details(c,g)+'</div></div>'+note;
 }
 function details(c,g){
   if(c.id===K.smashCard&&g?.koga){
     const k=g.koga,next=k.charge<5&&K.smashRate(k,5)>K.smashRate(k)?'蓄積5まで待つと威力'+Math.floor(5*K.smashRate(k,5)*K.scale(g))+'。':'';
     return '<p>'+terms('保留。蓄積'+k.charge+'を全て消費し、敵1体に威力'+K.smashPower(g)+'の攻撃。廃棄。'+next,'koga')+'</p>';
   }
   const effects=additions(c,g);
   const rules=withBlock(c,g,c.body??c.desc)+(c.special?'　3枠目に使うと同じ締めの3技を放つ。エセリアル。':'')+(c.exile&&!c.body?.includes('廃棄')?'　廃棄。':'');
   const bonus=K.guardBonus(c,g);
   const steps=c.code==='R08'?'<div class="kgStep">'+mark('選',false,'選択 ×3')+'</div>':
     (c.steps||[]).map(([s,h],i)=>'<div class="kgStep">'+mark(s,false,K.title(s))+
       (effects[i]?'<span>'+terms(h==='中'?'番犬':effects[i].long,'koga')+'</span>':'')+'</div>').join('');
   const total=bonus?' <span class="kgGuardTotal">（'+terms(K.guardText(bonus),'koga')+'）</span>':'';
   return (rules?'<p>'+terms(rules,'koga')+total+'</p>':'')+steps;
 }
 function inspect(id,build,label=tierLabels[cards[id].rarity]){
   const c=cards[id],other=c.upgrade||c.base;
   const how=c.id===K.smashCard?'「強強強」で生成':c.code==='Forge'?'天音礼生の錬成':c.special?'CERBERUSの必殺技':c.code?.[0]==='G'?'「合図を待て」で生成':
     c.bossPower?'ボス報酬限定':c.rarity==='basic'?'初期デッキ':label;
   const related=c.bossPower?['kgS1','kgS2','kgS3']:c.code==='U13'?['kgG1','kgG2','kgG3']:[];
   modal('鬼灯 紅牙（アナザー）　／　'+how,'<div class="detail kgDetail">'+tile(id)+'<article>'+
     cardSummary(c,null)+(other?btn('inspect:'+other+(build?','+build:''),c.base?'強化前を見る':'強化後を見る','primary'):'')+
     btn('catalog:koga,'+(build||tier(id)),'一覧に戻る')+'</article></div>'+
     (related.length?'<div class="list">'+related.map(k=>tile(k,'inspect:'+k)).join('')+'</div>':''));
 }
 const button=(kind,value,label,on=false,disabled=false)=>'<button type="button" data-kg-'+kind+'="'+value+
   '" aria-pressed="'+!!on+'"'+(disabled?' disabled':'')+'>'+label+'</button>';
 function available(g){
   return game===g&&K.canAct(g)&&selected<0&&!busy&&!pendingEnd&&!window.online?.finished&&!handSelection;
 }
 function select(i){
   const g=game;
   if(!available(g)||!g.canPlay(i))return;
   configure(g,{i,id:g.hand[i],key:g.handKeys[i]});
 }
 function open(kind){
   const g=game;
   if(!available(g))return;
   if(kind==='feast'){
     const candidates=K.feastSlots(g);
     if(!candidates.length||g.blood<4)return;
     modal('狩りの宴　／　血液4で直接使用','<p>血液 '+g.blood+' → '+(g.blood-4)+'　'+(g.koga.turn.feast===2?'山札・捨て札から1枚を選ぶ。':'山札から1枚を選ぶ。')+'</p>'+
       ['draw','discard'].map(pile=>{
         const group=candidates.map((e,i)=>e.pile===pile?button('card',i,cards[e.id].name+'　'+K.orderText(cards[e.id].steps)):'').join('');
         return group?'<h4>'+(pile==='draw'?'山札':'捨て札')+'</h4><div class="kgOptions">'+group+'</div>':'';
       }).join(''));
     for(const b of dialog.querySelectorAll('[data-kg-card]'))b.onclick=()=>configure(g,{kind,...candidates[+b.dataset.kgCard]});
     return;
   }
   if(kind==='memory'&&(!g.koga.memory.length||g.koga.turn.memoryPaid))return;
   if(!Object.hasOwn(labels,kind))return;
   if(kind==='release'&&(g.blood<5||!K.releasesLeft(g)))return;
   configure(g,{kind});
 }
 function configure(g,request){
   preview(null);
   const {kind,id,i}=request,c=cards[id],k=g.koga,turn=g.turn;
   const cardIndex=kind==='feast'?g.hand.length:i;
   const targets=kind==='release'||kind==='direct'||kind==='memory'||c?.target;
   const targetDefault=targets?g.target:null;
   let target=targetDefault,command='攻',slot=kind==='memory'?k.memory[0]:null;
   const choice=K.choice(c),data=c?K.defaults(g,c,cardIndex):null;
   const signPlays=choice==='command'||choice==='generate';
   const maxSpend=Math.min(4,2*Math.floor((g.blood-(kind==='feast'?4:0))/2));
   const a=()=>kind==='feast'?{...request,target,material:data}:
     {kind,command,slot,target:kind==='direct'&&slot!=null?null:target};
   const inspect=()=>kind?g.previewKoga(a()):g.previewPlay(i,target??g.target,false,data);
   const valid=()=>available(g)&&turn===g.turn&&(!kind?g.handKeys[i]===request.key&&g.hand[i]===id&&g.canPlay(i):true);
   function update(){
     const sim=inspect();
     dialog.querySelector('.kgResult').innerHTML=(sim&&c?promise(g,c,i,sim):'')+results(g,sim,kind?a():null)+
       (sim&&(c?.code==='R06'||kind==='direct')?matrix(g,sim):'');
     if(!signPlays)dialog.querySelector('[data-kg-play]').disabled=!sim||!valid();
   }
   function choose(){
     const direct=kind==='direct',memory=kind==='memory';
     const chooseSign=direct||kind==='release'||signPlays;
     const m=kind==='release'?'血液5を使い、三つの首に命令し、追加ダメージと傷を与える。今ターン残り'+K.releasesLeft(g)+'回。':
       direct?'追加は命令だけを1つ出す。変更は選んだ1枠を書き換える。残り '+(2-k.turn.free)+' 回。':
       memory?'消費した記憶でコンボを再現する。命令欄は変わらない。':'';
     const controls=[];
     if(direct)controls.push('<div class="kgOptions">'+button('slot',-1,'追加',slot==null)+[...k.orders].map((s,n)=>button('slot',n,(n+1)+'枠目 '+K.title(s)+'を変更',slot===n)).join('')+'</div>');
     if(memory)controls.push('<div class="kgOptions">'+k.memory.map(n=>button('slot',n,K.comboName(n),slot===n)).join('')+'</div>');
     if(chooseSign)controls.push((signPlays?'<h4>'+(choice==='generate'?'手札に加える0コスト札':'命令')+'を選ぶと発動します</h4>':'')+'<div class="kgOptions">'+
       signs.map((s,j)=>button('sign',s,mark(s,false,K.title(s))+(choice==='generate'?'　'+(j===1?shownBlock(cards.kgG2,g)+'ブロック':K.effectText(K.heads[j],headStrength(s,g))):''),s===(data?.command??command),direct&&k.orders[slot]===s)).join('')+'</div>');
     if(choice==='spend')controls.push('<label class="kgRange">追加で支払う血液　<output>'+data.spend+'</output> / '+maxSpend+
       '<input type="range" aria-label="追加で支払う血液" min="0" step="2" max="'+maxSpend+'" value="'+data.spend+'"></label>');
     if(targets&&!(direct&&slot!=null)){
       const living=g.enemies.filter(e=>e.hp);
       if(living.length>1)controls.push('<h4>対象を選ぶ</h4><div class="kgOptions">'+living.map(e=>button('target',e.i,e.name+'　HP '+e.hp+'・傷 '+e.wound,target===e.i)).join('')+'</div>');
     }
     const label=kind?labels[kind]:c.name;
     const cost=kind==='feast'?'血液4':kind==='release'?'血液5':kind?'無料':'コスト '+g.cost(i);
     modal(label+'　／　'+cost,'<div class="kgChoose">'+(c?'<div>'+tile(c.id,'','kgInspect',c)+'</div>':'')+
       '<article>'+(c?cardSummary(c,g):'<p>'+m+'</p>')+controls.join('')+
       '<section class="kgResult" aria-live="polite"></section>'+
       '<nav>'+(signPlays?'':'<button type="button" data-kg-play class="primary">'+(kind==='feast'?'血液4で使う':kind==='memory'?'記憶を消費':kind?'命令する':'この札を使う')+'</button>')+
       (kind==='feast'?btn('kgAction:feast','選び直す'):'')+btn('close','キャンセル')+'</nav></article></div>');
     for(const b of dialog.querySelectorAll('.kgOptions button'))b.onclick=()=>{
       const d=b.dataset;
       if(!dialog.open||!dialog.contains(b))return;
       if(signPlays&&d.kgSign){
         data.command=d.kgSign;
         return play();
       }
       if(d.kgTarget!=null)target=+d.kgTarget;
       if(d.kgSlot!=null){
         slot=+d.kgSlot===-1?null:+d.kgSlot;
         if(direct&&k.orders[slot]===command)command=signs.find(s=>s!==command);
       }
       if(d.kgSign)command=d.kgSign;
       const y=dialog.scrollTop;
       choose();dialog.scrollTop=y;
     };
     const input=dialog.querySelector('.kgRange input');
     if(input)input.oninput=()=>{
       data.spend=Number(input.value);
       dialog.querySelector('.kgRange output').textContent=input.value;
       update();
     };
     if(signPlays){
       const buttons=dialog.querySelectorAll('[data-kg-sign]');
       for(const b of buttons){
         b.onpointerenter=b.onfocus=()=>{
           data.command=b.dataset.kgSign;
           for(const el of buttons)el.setAttribute('aria-pressed',String(el===b));
           update();
         };
       }
     }else dialog.querySelector('[data-kg-play]').onclick=play;
     update();
   }
   function play(){
       if(!valid()||!inspect())return;
       dialog.close();
       if(!kind){
         if(target!=null&&g.target!==target)g.aim(target);
         commitCard(i,id,false,data);return;
       }
       const arg=a();
       if(window.online?.duo){online.send('kogaAction',arg);return}
       const aim=arg.target??K.enemy(g)?.i;
       if(g.kogaAction(arg,undefined,true)){
         if(g.phase==='battle'&&g.justiceForced())pendingEnd={run:g,turn:g.turn};
         resolveAction(id,aim);flushEnd();
       }
   }
   if(choice==='keep'){
     const slots=K.keepSlots(g,c,cardIndex);
     if(!slots.length||c.code==='U02'&&!inspect()?.koga?.followReady)return play();
     return chooseInHand(c.name,{kind:'retain',slots,min:c.code==='U14'?1:0},([slot=-1])=>{
       data.keep=slot;
       play();
     });
   }
   choose();
 }
 function warnEnd(){
   const g=game,turn=g.turn,u=K.upkeep(g);
   if(u.hp>(g.personalWound||0)||!u.short||ending(g).hp)return false;
   modal('維持費が足りません','<div class="kgGuide"><p>マックスの維持に血液'+u.cost+'が必要です。今は血液'+g.blood+'のため、'+
     '不足分の自傷でHPが'+g.hp+'から0になります。ブロックでは防げません。</p>'+
     '<nav>'+btn('close','手札に戻る','primary')+'<button type="button" data-kg-end>ターンを終了する</button></nav></div>');
   dialog.querySelector('[data-kg-end]').onclick=()=>{
     dialog.close();
     if(game===g&&game.turn===turn&&g.phase==='battle'&&!busy&&!seaUI.stamp(g,finishTurn))finishTurn();
   };
   return true;
 }
 return {sprite,blood,mark,slots,comboArt,power,badge,printed,promise,status,forecast,gauge,finishInfo,preview,bind,help,inspect,select,open,warnEnd};
})();

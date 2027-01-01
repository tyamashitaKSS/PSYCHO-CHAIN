'use strict';

const broadcastUI=(()=>{
 const k=broadcastKit;
 const team=g=>g.coop?[g,...(window.online?.allies||[])]:[g];
 const file=role=>'broadcast/'+(['left','right'].includes(role)?'speaker':role)+'.webp';
 function art(id,e,g){
   let role=e?.airRole||encounters[id].airUnits[0][0];
   if(e&&g?.stage===id){
     if(role==='chair'&&k.state(g).solid===g.turn)role='ghost';
     if(role==='bear'&&k.state(g).awake)role='awake';
   }
   return 'background:'+battleArt.scene(file(role))+' center bottom / contain no-repeat';
 }
 function attributes(g,e){
   const live=g.stage==='bcE5'&&k.state(g).camera===e.i&&k.state(g).accident!==g.turn;
   return 'data-air-role="'+e.airRole+'"'+(e===k.receiver(g)?' data-receiving="true"':'')+(live?' data-live="true"':'');
 }
 function overlay(g,e){
   if(e.airRole!=='caster')return '';
   const face=day=>'<span class="airFace'+(k.label(g,e)===day?' active':'')+'" style="'+art(g.stage)+'"><b>'+day+'</b></span>';
   return face('昨日')+face('明日');
 }
 const copyId=g=>g.hand[g.handKeys.indexOf(g.radio.key)];
 const title=id=>cards[id]?.name||'なし';
 const nextCard=g=>title(g.radio.last);
 const shortNames={speaker:'スピーカー',weather:'気象予報士',anchor:'アナウンサー',bear:'ベア',merchant:'通販王',
   guide:'案内人',pirate:'電波ジャック犯',editor:'カットマン',teller:'怪談師',boxer:'ゴング',
   collector:'徴収人',director:'放送局長',eyes:'ミリオンアイ',rewind:'リワインド',chair:'空席',dj:'ラジオDJ'};
 function name(g,e,next=false){
   return e.airRole==='chair'&&!next&&k.state(g).solid===g.turn?e.name:shortNames[e.airRole]||k.label(g,e,next);
 }
 function question(s){return s.question===0?'攻撃カードを使った？':'今のブロックは10以上？'}
 function reaction(g,e,next=false){
   const s=k.state(g),t=g.turn+Number(next),role=e.airRole;
   if(!next&&g.eventBattle?.ear==='right')return '右耳で最初の受信を防ぐ';
   switch(role){
     case 'absorber':return '防御消失・攻撃＋6';
     case 'mainVoice':return '攻撃中止'+(k.live(g,'subVoice')?'・副に防御16':'');
     case 'subVoice':return (k.live(g,'mainVoice')?'主に20点・':'')+'攻撃＋1発';
     case 'filmKeeper':return t%2===0&&t<=6&&s.reels?'焼却をやめて攻撃':'焼却予定なし';
     case 'speaker':return t%3===2?'大音響 3発 → 1発':'大音響なし・変化なし';
     case 'engineer':return '自身に防御12';
     case 'tv':return '山札の上に負傷1枚';
     case 'laugh':return '攻撃を1発追加';
     case 'clap':return 'ほかの観客に防御12';
     case 'tears':return '攻撃を休む';
     case 'anchor':return '攻撃＋6';
     case 'cue':return t%2?'定時放送は変更なし':'CMに変更・攻撃せず防御18';
     case 'dj':{
       const req=next?g.radio.first:g.radio.request;
       return (req||'最初の種類')+'なら半減／他は防御9';
     }
     case 'weather':return t%4===3?'追加雷撃をテレビへ':'追加の雷撃なし';
     case 'mixer':return '2発を反対側へ延期';
     case 'left':case 'right':{
       const fires=t>1&&(role==='left')===(t%2===0);
       return fires?'持越し込みで1発':'大音響なし・変化なし';
     }
     case 'bear':return s.awake||next&&g.turn>=s.ring?'攻撃＋6':'起床・36点';
     case 'alarm':return s.awake||next&&g.turn>=s.ring?'時計が休む':'起床を1ターン延期';
     case 'merchant':return '爆弾の残り時間−1';
     case 'drone':return '返品・通販王に15点';
     case 'quiz':return '6点の追撃';
     case 'circle':case 'cross':return next?(s.questions%2?'防御10':'攻撃済み')+'に「'+(role==='circle'?'○':'×')+'」':
       k.grade(g,e)?'正解・司会者停止':'不正解・攻撃＋9';
     case 'guide':return '色帯を1本点灯';
     case 'bars':return '色帯を1本消灯';
     case 'pirate':return 'カードの種類を録音';
     case 'editor':return t===1?'撮影中':t%4===1?'焼却を1発減らす':next?'使用順のコマをカット':['左','中央','右'][g.radio.count%3]+'をカット';
     case 'teller':return '9点の追撃';
     case 'chair':return '女が実体化・上限解除';
     case 'boxer':return next?'完全防御ならダウン':s.verdict==='block'?'ダウン・攻撃中止':s.verdict==='hit'?'9点の追撃':'判定なし';
     case 'scope':case 'burst':case 'night':return !next&&s.accident===t?'事故で停止中':'この機体に切替・ズーム解除';
     case 'collector':return '実費分を支払い';
     case 'director':return '自身に防御24';
     case 'audio':case 'video':case 'jammer':return '緊急放送まで停止';
     case 'eyes':return '視聴率−25％';
     case 'rewind':return '現在HPを記録'+(t%4!==1&&s.writes?'・追撃9':'');
     case 'caster':return t%2?'昨日の放送に訂正':'翌日の放送と交換';
   }
 }
 function shots(row){
   const runs=[];
   for(const n of row){
     if(runs.at(-1)?.[0]===n)runs.at(-1)[1]++;
     else runs.push([n,1]);
   }
   return runs.map(([n,h])=>n+(h>1?'×'+h:'')).join('＋');
 }
 function effect(plan){
   const m=plan.move,out=[];
   if(plan.guard)out.push('防御'+plan.guard);
   if(m.cover)out.push('局長に防御'+m.cover);
   if(m.wounds)out.push('負傷'+m.wounds);
   if(m.confuse)out.push('混乱');
   if(m.down)out.push('脱力'+m.down);
   if(m.frail)out.push('弱体'+m.frail);
   if(plan.strength)out.push('筋力＋'+plan.strength);
   if(m.redirect)out.push('追加はテレビへ');
   return out.join('・');
 }
 function intent(g,e,p){
   const live=g.stage==='bcE5'&&e.i===k.state(g).camera&&k.state(g).accident!==g.turn;
   const badge=(e===k.receiver(g)?'<b class="airReceive">受信中</b>':'')+(live?'<b class="airLive" aria-label="放送中">ON AIR</b>':'');
   const fx=effect(p);
   const order=e.cancelNext?'行動中止':p.move.name==='停止'&&e.hp?'行動前に撃破':p.move.name+(p.hits?' <strong>'+shots(p.shots)+'</strong>':'');
   return (badge?'<span class="airBadges">'+badge+'</span>':'')+'<span>'+order+'</span>'+
     (fx&&!e.cancelNext?'<small>'+fx+'</small>':'');
 }
 function summary(g){
   return '受信中　'+name(g,k.receiver(g))+' ／ 次　'+name(g,k.upcoming(g),true)+' ／ 再放送　'+title(copyId(g))+' ／ 録音　'+nextCard(g);
 }

 const box=(label,current=false)=>'<span class="airStep'+(current?' active':'')+'">'+label+'</span>';
 const invoice=n=>n<0?'前払い '+(-n):n===0?'完済':'残り '+n;
 // Price an upcoming move with this turn's enemy count, but without
 // carrying short-lived pressure, suppression or weakness into later turns.
 function projection(g,e,turn,changes={},frail=0){
   const wait=turn-g.turn,sim=Object.assign(Object.create(Object.getPrototypeOf(g)),g);
   sim.turn=turn;
   sim.enemies=g.enemies.map(unit=>({...unit,...(unit.i===0?{studio:{...k.state(g),...changes}}:{})}));
   const actor=sim.enemies[e.i];
   if(wait>0){
     actor.down=Math.max(0,(actor.down||0)-wait);
     actor.suppressed=0;actor.cancelNext=false;
     sim.queenForge=null;
     sim.frail=Math.max(frail,(g.frail||0)-wait);
   }
   if(actor.cancelNext)return [];
   return k.preview(sim,actor,team(g)).shots;
 }
 function detail(g){
   const s=k.state(g),r=g.radio,e=k.receiver(g),t=g.turn;
   switch(g.stage){
     case 'bcSound':return '吸音壁　ターン開始時に18ブロック';
     case 'bcDuel':return g.enemies.every(e=>e.hp)?'主音声と副音声が交互に受信':'相手に向けた効果だけが空振り';
     case 'bcFinale':return 'フィルム 残り'+s.reels+'巻　／　'+(s.preserved===t?'焼却中止':t<=6?'2・4・6ターン目に焼却':'上映終了');
     case 'bc01':return t===1?'最後に使う札を選ぼう。次のターン、そのコピーで連撃を止められる。':'';
     case 'bc02':return k.live(g,'engineer')?t%3===2?'録音予定　'+(k.live(g,'speaker')?g.intent(k.live(g,'speaker')).hits:0)+'発':t%3===0?'録音済み　'+(s.recorded||0)+'発':'':'';
     case 'bc03':return 'ドローの前に《負傷》が山札の一番上に入る';
     case 'bc06':return '今回のリクエスト　'+(r.request||'なし')+'　／　次回　'+(r.first||'最初に使ったカードの種類');
     case 'bc07':return '手札の負傷　'+g.hand.filter(id=>id==='injury').length+'枚　／　'+(s.redirect===t?'追加の雷撃は'+(k.live(g,'tv')?'テレビへ':'空振り'):'負傷があれば落雷＋2発');
     case 'bc08':{
       const pending=g.enemies.find(x=>x.hp&&x.echoTurn===t+1);
       return pending?'次の'+pending.name+'は5連撃の予定':'ミキサーで2発延期 → 反対側の受信で1発に抑える';
     }
     case 'bc09':return !g.enemies[0].hp?'':s.awake?'ベア起床　'+(s.awake===t?'初撃 '+s.first+'点':'通常攻撃'):'くまさんを おこさないでね　／　アラームは'+s.ring+'ターン目';
     case 'bc10':return g.fuse?'<i class="airBomb" style="background-image:'+battleArt.scene(file('bomb'))+'"></i> 時限爆弾　'+(g.fuse===1?'このターンの終了時に':'残り'+g.fuse+'ターンで')+g.incomingDamage(15)+'点　／　2コストで解除':'時限爆弾なし';
     case 'bc11':return e.airRole==='quiz'?'次の問題　'+question({question:s.questions%2}):question(s)+'　'+(s.question===0?r.attacked?'使用済み':'未使用':'防御 '+g.block)+'　'+(s.correct===t?'正解済み':g.enemies[0].extra?'不正解':k.grade(g,e)?'今なら正解':'今は不正解');
     case 'bc12':{
       const bars=k.live(g,'bars');
       const bands=Array.from({length:5},(_,i)=>'<i class="airBand'+(i<s.bands?' lit':'')+'"></i>').join('');
       const volley=bars?projection(g,bars,5):[];
       return (t===5?'最終ターン':'放送終了まであと'+(6-t)+'ターン')+
         (bars?'　<span>'+bands+'</span>':'')+'　'+(volley.length?shots(volley)+'点':'大技なし')+'　生存で勝利';
     }
     case 'bcE1':return '録音　'+s.tape.map((v,i)=>box(v?{攻撃:'攻撃 12点',スキル:'防御18',パワー:'筋力＋2'}[v]:'空欄 18点',i===(t-2)%3)).join('')+'　同種3枠で放送事故';
     case 'bcE2':{
       const row=k.frames[(t-2)%4];
       if(t===1)return '次の編集　'+k.frames[0].map(v=>box(v)).join('')+'　再放送の順番でカット';
       if(!row){
         const slots=[0,1,2].map(i=>box(s.film.includes(i)?'9点':'—',s.film.includes(i)));
         return 'フィルム焼却　'+slots.join('')+(s.film.length?'　再放送で1発減少':'　攻撃なし');
       }
       return row.map((v,i)=>box(s.cut?.[i]?'<s>'+v+'</s>':(i===r.count%3?'✂ ':'')+v,i===r.count%3)).join('')+'　切り取り '+s.film.length+'枚 ／ 焼却 9点×'+s.film.length;
     }
     case 'bcE3':return !g.enemies[1].hp?'':s.solid===t?'実体化　'+s.damage+' / 30点　'+(s.damage>=30?'ひるみ':'あと'+(30-s.damage)+'点で中止'):'空席　1ヒット上限1点　／　'+(g.stageBalance&&!g.enemies[0].hp?((Math.floor(t/4)+1)*4)+'ターン目に実体化':'実体化中は合計30点でひるむ');
     case 'bcE4':return 'ダウン '+s.downs+' / 3　／　前のパンチ　'+({block:'完全防御',hit:'被弾'}[s.verdict]||'判定なし')+'　／　3回でKO勝利';
     case 'bcE5':{
       if(s.accident===t)return '放送事故　全機停止・生存機に筋力＋2';
       const projected=Object.assign(Object.create(Object.getPrototypeOf(g)),g);
       projected.enemies=g.enemies.map(x=>x.i?x:{...x,studio:{...s,camera:e.i,zoom:0}});
       const p=k.preview(projected,e,team(g));
       if(!p.hits)return '放送中 '+(s.camera+1)+'号機　／　切替後は拘束で放送事故';
       return '放送中 '+(s.camera+1)+'号機　ズーム '+s.zoom+' / 3　／　切替後 '+shots(p.shots)+'点'+(p.move.confuse?'＋混乱':'');
     }
     case 'bcE6':{
       const slot=g.handKeys.indexOf(r.key),cost=slot<0?0:g.cost(slot);
       const paid=Math.min(cost,g.energy),due=s.due-paid;
       const turn=t===1?4:t+((4-t%3)%3);
       const amount=projection(g,e,turn,{due}).reduce((a,b)=>a+b,0);
       return '請求　'+invoice(s.due)+(slot<0?'':'　→　'+paid+'支払うと '+invoice(due))+'　／　徴収予測 '+amount+'点';
     }
     case 'bcB1':{
       const turn=t+((4-t%4)%4),relay=s.broken.length?g.enemies[s.broken[0]].name:'なし';
       const weak=turn!==t;
       const forecast=projection(g,g.enemies[0],turn,{},Number(weak));
       return '稼働 '+k.activeRelays(g)+' / 3　'+turn+'T 緊急放送 '+(weak?'弱体時 ':'')+(forecast[0]||0)+'点　／　復旧 '+relay;
     }
     case 'bcB2':return '視聴率 <b>'+s.rating+'％</b> <i class="airMeter" style="--rating:'+s.rating+'%"></i> 全国一斉放送 '+k.ratingHits(g)+'発　'+(s.rating===100?'耐えれば燃え尽き':'通常＋5 ／ 再放送−25');
     case 'bcB3':return '記録HP '+s.saved+'　回復予定 ＋'+k.restoreHP(g)+'　／　上書き '+s.writes+'回'+(s.writes?'　再上書きで追撃9点':'');
     case 'bcB4':return [['昨日',s.yesterday],['本日',s.today],['翌日',s.tomorrow]].map(([day,n],i)=>{
       const p=n!=null?k.report(n,g):null;
       return box(day+' '+(p?p.name+' '+shots(p.shots)+(p.wounds?'＋負傷2':''):'—'),i===1);
     }).join('');
     default:return '';
   }
 }
 function banner(g){
   const e=k.receiver(g),next=k.upcoming(g),row=detail(g);
   const total=k.total(g,team(g));
   return btn('foe:'+g.stage,
     '<span class="airPower"><small>敵の攻撃</small><strong>'+total+'<small> 点</small></strong></span>'+
     '<span class="airNow"><strong>'+name(g,e)+'</strong><small>'+reaction(g,e)+'</small></span>'+
     '<span class="airNext"><strong>次の受信　'+name(g,next,true)+'</strong><small>'+reaction(g,next,true)+'</small></span>'+
     '<span class="airQueue"><small>次の再放送</small><strong>'+nextCard(g)+'</strong></span>'+
     (row?'<span class="airDetail">'+row+'</span>':''),'airBoard','aria-haspopup="dialog"');
 }

 // Run the reference program on a separate solo A0 game. Dynamic details
 // above always use the live, difficulty-adjusted forecasts instead.
 const examples=new Map();
 function sequence(id,version){
   const cacheKey=id+'-'+version;
   if(examples.has(cacheKey))return examples.get(cacheKey);
   const g=new Run('chain',1).setAscension(0);
   g.stageBalance=version;
   g.relics=[];g.hp=g.max=2000;g.start(id);
   const lines=[],length={bc02:6,bc07:4,bc08:4,bc09:4,bc10:4,bc12:5,bcE2:5,bcB2:3};
   for(let i=0;i<(length[id]||4)&&g.phase==='battle';i++){
     const moves=g.enemies.filter(e=>e.hp).map(e=>{
       const p=g.intent(e);
       return (g.enemies.length===1?'':name(g,e)+'　')+p.move.name+(p.hits?' '+shots(p.shots)+'点':'')+(effect(p)?'・'+effect(p):'');
     });
     lines.push('<li><b>'+g.turn+'T</b><span>'+moves.join('<br>')+'</span><strong>計 '+k.total(g)+'点</strong></li>');
     g.end();
   }
   const html=lines.join('');examples.set(cacheKey,html);return html;
 }
 function info(id,g){
   const spec=g?.encounterSpec?.(id)??encounters[id],live=g?.phase==='battle'&&g.stage===id;
   const version=g?(g.stageBalance||0):Run.STAGE_BALANCE;
   const rows=live?g.enemies:spec.airUnits.map(([airRole,hp],i)=>({airRole,i,name:k.names[airRole],hp}));
   const order=id==='bcB4'?'昨日 → 明日':spec.order.map(i=>rows[i].name).join(' → ');
   const units=rows.filter(e=>e.hp).map(e=>{
     const p=live?g.intent(e,team(g)):null,active=live&&e===k.receiver(g);
     return '<div class="airUnit'+(active?' active':'')+'"><i style="'+art(id,e,live?g:null)+'"></i>'+
       '<div><strong>'+e.name+'　HP '+e.hp+(live?' / '+e.max:'')+'</strong>'+
       (live?'<div>'+p.move.name+(p.hits?' '+shots(p.shots)+'点':'')+' '+effect(p)+'</div>':'')+
       (active?'<b>受信中　'+reaction(g,e)+'</b>':'')+'</div></div>';
   }).join('');
   modal('残響放送局　／　'+routeTypes[spec.kind][0],'<div class="airGuide"><h3>'+spec.name+'</h3>'+
     '<p class="airRule">最後に使った対象カードを、次のターンに通常コストで再放送。使用時に受信中の1体だけが、カード効果の前に反応します。使わなかったコピーはそのターン限り。再放送のコピー、1戦闘1回、コピー禁止のカードは記録されません。</p>'+
     '<h4>◆ '+spec.trait+'</h4><p>'+(live&&spec.storyFight?k.eventRule(spec,g):spec.rule)+'</p><p>受信順　'+order+'</p>'+
     (live?'<p class="airTip">'+summary(g)+'<br>次の反応　'+reaction(g,k.upcoming(g),true)+'<br>'+detail(g)+'</p>':'')+units+
     '<p class="airTip">'+spec.tip+'</p><details'+(live?'':' open')+'><summary>行動例　／　ソロ A0・再放送なし</summary>'+
     '<ol>'+sequence(id,version)+'</ol></details><div class="airLinks">'+btn('foes:'+spec.kind,'敵図鑑')+btn('close','戻る','plain')+'</div></div>');
 }
 return {art,attributes,overlay,intent,summary,banner,info};
})();

'use strict';
// Instrument only committed game actions, independently of the animation clock.
const journal=(()=>{
 const slot='pc19.solo',archive='pc19.history';
 let last=Date.now(),revision=null,stopped=false;
 function warn(message){
   let el=document.getElementById('saveAlert');
   if(!el){el=document.createElement('div');el.id='saveAlert';document.body.append(el)}
   el.textContent=message;
 }
 function read(key,fallback){
   try{return JSON.parse(localStorage.getItem((window.online?.prefix||'')+key))??fallback}
   catch{warn('保存データを読み込めません');return fallback}
 }
 function write(key,value){
   try{localStorage.setItem((window.online?.prefix||'')+key,JSON.stringify(value));return true}
   catch{warn('保存できません。ブラウザの空き容量と設定を確認してください');return false}
 }
 const current=()=>read(slot,null);
 const history=()=>read(archive,[]);
 function init(g){
   g.record={marketFrom:0,thirdCity:true,secondCity:true,firstCity:true,rules:g.ascension?12:g.vials?11:10,groupEncounters:g.groupEncounters,singleOpening:g.singleOpening,uniqueRoutes:g.uniqueRoutes,balancedRoutes:g.balancedRoutes,eventShops:g.eventShops,lateRests:g.lateRests,limitEvents:g.limitEvents,longRoutes:g.longRoutes,scaledElites:g.scaledElites,id:crypto.randomUUID(),key:g.key,seed:g.seed,difficulty:g.difficulty,ms:0,actions:[],fights:[],offers:[],uses:[],upgrades:[],draws:[],found:[],seenRelics:[]};
   g.record.bossPowersFrom=0;g.record.wheelFrom=0;
   if(g.key==='queen')g.record.mercyFrom=0;
 }
 function save(g){
   if(!g.record||g.lab||stopped)return;
   const r=g.record,now=Date.now();
   r.ms+=Math.max(0,Math.min(120000,now-last));last=now;
   Object.assign(r,{phase:g.phase,floor:((g.sector||1)-1)*g.floorCount+g.floor,deck:g.deck.slice(),relics:g.relics.slice(),damage:g.stats.damage});
   if(g.key==='yato')r.arts={made:g.stats.generated.slice(),used:g.stats.usedArts.slice()};
   if((current()?.revision??null)!==revision){stopped=true;warn('別タブの進行を検出。保存を停止しました。再読み込みしてください');return}
   const done=['won','lost'].includes(g.phase);
   if(g.phase==='won')write('level',Math.max(read('level',0),Math.min(g.ascension?10:3,g.difficulty+1)));
   if(done&&!write(archive,[r,...history().filter(h=>h.id!==r.id)].slice(0,60)))return;
   if(g.phase==='won'&&g.sector===3)finale.record(g);
   const next=crypto.randomUUID();
   if(write(slot,{revision:next,save:done?null:g.snapshot()})){
     revision=next;
     if(window.online)online.sync();
   }
 }
 function begin(key,seed,difficulty=0){
   const g=new Solo(key,seed).setAscension(difficulty).campaign().enableVials();init(g);last=Date.now();revision=current()?.revision??null;stopped=false;g.meetAlice();return g;
 }
 function resume(){
   const entry=current();
   if(!entry?.save)return;
   try{
     const g=Solo.restore(entry.save);
     if(g.record)g.record.marketFrom??=g.record.actions.length;
     if(g.record)g.record.wheelFrom??=g.record.actions.length;
     if(g.record)g.record.bossPowersFrom??=g.record.actions.length;
     if(g.key==='queen'&&g.record)g.record.mercyFrom??=g.record.actions.length;
     last=Date.now();revision=entry.revision;stopped=false;return g;
   }
   catch(err){warn(err.message)}
 }
 // Use the physical card for collection statistics. The action log keeps its exact battle face.
 const base=id=>cards[id]?.owner==='queen'?queenKit.idFor(cards[id].code):cards[id]?.base||cards[id]?.raw||id;
 class Solo extends Run{
   give(id){
     const before=this.hand.length;
     const result=super.give(id);
     if(this.hand.length>before)this.record?.draws.push(base(id));
     return result;
   }
 }
 const operations=['lastChord','queenAction','kogaAction','zenAction','seaAction','nextBoss','rematch','duelContinue','jeffChoice','vAction','vial','itomeChoice','amaneChoice','supplyChoice','awaken','wheelDiscard','redraw','meetAlice','takeGift','visit','selectPerformer','selectFinale','play','end','aim','choose','rest','upgrade','respond','buy','buyRelic','remove','leave'];
 for(const op of operations){
   Solo.prototype[op]=function(...args){
     const r=this.record,[i,,held]=args,phase=this.phase,turn=this.turn,card=op==='play'?(held?this.reserve:this.hand)[i]:op==='kogaAction'&&i?.kind==='feast'?i.id:null;
     const before=this.deck.slice(),target=op==='lastChord'?i:this.target,sector=this.sector,priorFloor=this.floor;
     const climbing=op==='respond'&&phase==='event'&&this.zen?.step==='climb';
     if(op==='play'&&(this.jeff?.auto||this.kogaFeast))return Run.prototype.play.apply(this,args);
     const result=Run.prototype[op].apply(this,args);
     if(!r||result===false)return result;
     const battle=phase==='battle'&&op!=='vAction'&&op!=='aim'&&op!=='selectPerformer'&&op!=='selectFinale';
     const action={op,args,turn:op==='visit'?this.turn:turn,floor:((sector||1)-1)*this.floorCount+(sector===this.sector?this.floor:priorFloor),card,target,details:battle?this.breakdown:[],hp:this.hp};
     if(r.rules===4)r.sharedFrom??=r.actions.length;
     r.actions.push(action);
     if(card)r.uses.push(base(card));
     if(op==='amaneChoice'&&i==='polish')r.upgrades.push(...args[1].map(slot=>base(before[slot])));
     if(op==='amaneChoice'&&i==='light')this.lightOffers.forEach((row,j)=>r.offers.push({ids:row.map(base),choice:base(args[1][j])}));
     if(op==='upgrade')r.upgrades.push(base(before[i]));
     if(op==='choose'&&sector===1&&this.sector===2&&r.rules===9)r.rules=10;
     if(phase!==this.phase){
       if(this.phase==='kuze')r.seenRelics.push(...this.supplies.map(k=>'kuze_'+k));
       if(this.phase==='amane')r.seenRelics.push(...this.lessons.map(k=>'amane_'+k));
       if(this.phase==='itome')r.seenRelics.push(...this.itomeOffers.map(k=>'itome_'+k));
       if(this.phase==='kuon')r.seenRelics.push(...[0,1,2].map(i=>'kuon_'+this.key+i));
     }
     if(op==='meetAlice'&&this.giftRelic)r.seenRelics.push(this.giftRelic);
     if(op==='takeGift'&&i==='upgrade')r.upgrades.push(...before.filter((id,j)=>id!==this.deck[j]));
     if(op==='choose')r.offers.push({ids:this.offers.map(base),choice:i?base(i):null});
     for(const added of this.deck.slice(before.length)){
       r.found.push(base(added));
       if(['choose','respond','buy'].includes(op)&&cards[added].base)r.upgrades.push(base(added));
     }
     if(op==='visit'&&this.node?.treasure)r.seenRelics.push(this.node.treasure);
     if(op==='visit'&&this.phase==='event')r.seenRelics.push(...this.choices.map(c=>c.relic).filter(Boolean));
     if(op==='visit'&&this.phase==='shop')r.seenRelics.push(...this.relicStock);
     if(!climbing&&(op==='visit'||op==='nextBoss'||op==='respond'&&phase==='event')&&this.phase==='battle')r.fights.push({stage:this.stage,floor:action.floor});
     if(this.phase==='battle'||battle||climbing){
       const f=r.fights.at(-1);
       if(f)Object.assign(f,{turns:this.turn,received:this.received,self:this.selfLoss,result:this.phase});
     }
     if(battle&&this.phase==='reward'&&this.drop)r.seenRelics.push(this.drop);
     if(this.lab&&(op==='visit'||op==='rematch')&&this.phase==='battle')lab.checkpoint(this);
     save(this);
     return result;
   }
 }
 function rows(list){
   const rows=[];
   const rate=(n,d)=>d?(100*n/d).toFixed(1)+'%':'—';
   const count=(a,k)=>a.filter(x=>x===k).length;
   for(const key of Object.getOwnPropertyNames(heroes)){
     const h=heroes[key];
     const runs=list.filter(r=>r.key===key),wins=runs.filter(r=>r.phase==='won').length;
     if(!runs.length)continue;
     rows.push(['勝率',h.name,wins,runs.length,rate(wins,runs.length)]);
     const offers=runs.flatMap(r=>r.offers),draws=runs.flatMap(r=>r.draws),uses=runs.flatMap(r=>r.uses);
     if(key==='yato')for(const [i,id] of yatoKit.ids.entries()){
       const made=runs.reduce((n,r)=>n+(r.arts?.made[i]||0),0),used=runs.reduce((n,r)=>n+(r.arts?.used[i]||0),0);
       rows.push(['奥義使用／生成',cards[id].name,used,made,rate(used,made)]);
     }
     for(const id of Object.values(h.tiers).flat()){
       const name=cards[id].name;
       const offered=offers.filter(o=>o.ids.includes(id)).length,used=count(uses,id),drawn=count(draws,id);
       const copies=runs.reduce((sum,r)=>sum+count(h.initial,id)+count(r.found,id),0);
       const metrics=[[cards[id].rarity==='rare'?'レア取得':'報酬取得',offers.filter(o=>o.choice===id).length,offered],['使用／ドロー',used,drawn],['強化',runs.reduce((n,r)=>n+count(r.upgrades,id),0),copies]];
       for(const [type,n,d] of metrics)if(d)rows.push([type,name,n,d,rate(n,d)]);
     }
   }
   for(const [id,spec] of encounters.entries()){
     const fights=list.flatMap(r=>r.fights).filter(f=>f.stage===id),n=fights.length;
     if(!n)continue;
     const deaths=fights.filter(f=>f.result==='lost').length;
     rows.push(['死亡率',spec.name,deaths,n,rate(deaths,n)]);
     for(const [label,key] of [['平均ターン','turns'],['平均被ダメージ','received']]){
       const sum=fights.reduce((a,f)=>a+f[key],0);
       rows.push([label,spec.name,sum,n,(sum/n).toFixed(1)]);
     }
   }
   for(const [id,item] of Object.entries(relics)){
     const owned=list.filter(r=>r.relics.includes(id)),n=owned.length,seen=list.filter(r=>r.seenRelics.includes(id)).length;
     const wins=owned.filter(r=>r.phase==='won').length;
     if(seen)rows.push(['物品取得',item.name,n,seen,rate(n,seen)]);
     if(n)rows.push(['所持時勝率',item.name,wins,n,rate(wins,n)]);
   }
   return rows;
 }
 function line(a){
   const verbs={lastChord:'ラストコード',queenAction:({white:'白の巨剣・赦し',black:'黒の巨剣・断罪',revoke:'恩赦撤回',pick:'裁判の選択'})[a.args[0]?.kind],kogaAction:({release:'解き放て',memory:'王の号令',direct:'王の采配',feast:'狩りの宴'})[a.args[0]?.kind]+(a.args[0]?.command?'・'+a.args[0].command+'撃':''),zenAction:'天頂管理区画',seaAction:'水没地下都市',vAction:'怪盗の札を選択',nextBoss:'最終決戦・第2戦',vial:({use:'使用',cash:'換金',drop:'破棄',buy:'購入',trade:'調合',claim:'薬瓶獲得',accept:'薬瓶獲得',pass:'見送り',gold:'ゴールド獲得',relic:'異常物品獲得',next:'報酬終了'}[a.args?.[0]?.op]||'薬瓶')+(a.op==='vial'?(pharmacy.book[a.args[0].id]?.name||''):''),itomeChoice:'身体機能の修繕・拡張',amaneChoice:'天音の手ほどき',supplyChoice:'久世の支給品',awaken:'異能覚醒',redraw:'予備兵装',selectFinale:'合体技を選択　'+(a.args?.[1]?'攻撃型':'防御型'),selectPerformer:'使用者を選択　'+(duetKit.roles[a.args?.[1]]||''),meetAlice:'アリスとの出会い',takeGift:'アリスの贈り物',visit:'移動',end:'ターン終了',wheelDiscard:'運命の輪・廃棄',aim:'照準',choose:'報酬',rest:'休憩',upgrade:'強化',buy:'購入',buyRelic:'物品購入',remove:'削除',respond:'イベント',leave:'退出',treat:'治療'};
   return '地点 '+a.floor+'　T'+(a.turn||1)+'　'+((cards[a.card]?.flip?yatoKit.faces[cards[a.card].raw||a.card][a.args[1]?.side||0].name:cards[a.card]?.name)||verbs[a.op]||a.op)+(a.args[1]==='prelude'?'　前奏':'')+(cards[a.card]?.owner==='kanade'&&!cards[a.card].bossPower?'　'+(a.card==='knFinal'?(a.args[1]?.actor?'攻撃型':'防御型'):duetKit.roles[a.args[1]?.actor??cards[a.card].actor])+(a.args[1]?.slot!=null?'　選択 '+(a.args[1].slot+1):''):'')+'　HP '+a.hp+
     (a.details||[]).map(d=>'　'+d.target+' '+d.attack+' − ブロック '+d.shield+(d.overkill?' − 超過 '+d.overkill:'')+' ＝ '+d.damage+(d.pierce?'（貫通）':'')).join(' / ');
 }
 function show(){
   const list=history(),r=game?.record||current()?.save?.state.record;
   const actions=r?.actions||[];
   modal('戦闘記録　／　'+(r?'SEED '+r.seed:'全キャラクター'),
    '<div class="records"><nav>'+btn('export:json','JSON 保存')+btn('export:csv','CSV 保存')+btn('collection','収集記録')+btn('personal','自己記録')+'</nav>'+
    (r?'<h4>現在のラン　'+heroes[r.key].name+'</h4>'+actions.slice(-80).reverse().map(a=>'<p>'+line(a)+'</p>').join(''):'')+
    '<h4>完了ラン　'+list.length+' 件（直近60件・検証を除く）</h4>'+
    list.map((h,index)=>'<details><summary>'+heroes[h.key].name+(h.rules===12?'　A':'　旧難度 ')+(h.difficulty||0)+'　'+(h.phase==='won'?'突破':'敗北')+'　地点 '+h.floor+'　'+Math.round(h.ms/60000)+'分　SEED '+h.seed+'</summary>'+btn('replay:'+index,'操作を再生')+btn('share:'+index,'デッキ保存')+'<br>'+h.deck.map(k=>cards[k]?.name).join(' ／ ')+'<br>'+h.actions.map(line).join('<br>')+'</details>').join('')+
    '<table><tr><th>指標</th><th>対象</th><th>件数・合計</th><th>母数</th><th>結果</th></tr>'+rows(list).map(row=>'<tr>'+row.map(v=>'<td>'+v+'</td>').join('')+'</tr>').join('')+'</table></div>');
 }
 function personal(){
   const completed=history().filter(r=>r.phase==='won').sort((a,b)=>b.difficulty-a.difficulty||a.ms-b.ms);
   modal('自己記録　／　難度順・同難度はタイム順','<article>'+(completed.slice(0,10).map((r,i)=>'<p>'+(i+1)+'　'+heroes[r.key].name+(r.rules===12?'　A':'　旧難度 ')+r.difficulty+'　'+Math.floor(r.ms/60000)+'分 '+Math.floor(r.ms/1000%60)+'秒　最大一撃 '+r.actions.reduce((max,a)=>Math.max(max,...a.details.filter(d=>d.target!==heroes[r.key].name).map(d=>d.damage)),0)+'</p>').join('')||'クリアするとここに記録されます。')+'</article>'+btn('records','戻る'));
 }
 function collection(){
   const runs=history();
   const owned=new Set(runs.flatMap(r=>[...heroes[r.key].initial,...r.found]));
   const items=new Set(runs.flatMap(r=>r.relics));
   const beaten=new Set(runs.flatMap(r=>r.fights.filter(f=>['reward','betweenBosses','won'].includes(f.result)).map(f=>f.stage)));
   const names=Object.entries(libraries).map(([id,h])=>'<h4>'+h.name+'　'+Object.values(h.tiers).flat().filter(k=>owned.has(k)).length+' / '+Object.values(h.tiers).flat().length+'</h4>'+
     Object.values(h.tiers).flat().filter(k=>owned.has(k)).map(k=>cards[k].name).join(' ／ ')).join('');
   const titles=[runs.length&&'初出撃',runs.some(r=>r.phase==='won')&&'都市突破者',beaten.size===encounters.length&&'異能狩り',['chain','blood','ice','eye'].every(k=>runs.some(r=>r.phase==='won'&&(r.key==='yato'?'eye':r.key==='koga'?'blood':r.key)===k))&&'四重奏'].filter(Boolean);
   modal('収集記録　／　完了ランから集計','<article>称号　'+(titles.join(' ・ ')||'未取得')+names+
     '<h4>異常物品　'+items.size+' / '+Object.keys(relics).length+'</h4>'+Array.from(items,k=>relics[k].name).join(' ／ ')+
     '<h4>撃破　'+beaten.size+' / '+encounters.length+'</h4>'+Array.from(beaten,k=>encounters[k].name).join(' ／ ')+'</article>'+btn('records','戻る'));
 }
 function replay(index){
   const r=history()[index];if(!r)return;
   if(!Number.isInteger(r.rules)||r.rules<4||r.rules>12)return modal('旧ルールの戦績','<article>戦闘ルールの変更前のため、記録時の行動履歴を表示します。<br>'+r.actions.map(line).join('<br>')+'</article>'+btn('records','戻る'));
   const g=new Run(r.key,r.seed,r.rules===4),frames=[];
   if(r.rules===12)g.setAscension(r.difficulty);
   else g.difficulty=r.difficulty||0;
   if(!r.firstCity)g.oldCity=true;
   if(!r.secondCity)g.oldSea=true;
   if(!r.thirdCity)g.oldZen=true;
   if(r.rules>=6)g.campaign(r.rules>=7,r.rules>=8,r.rules>=9,!!r.uniqueRoutes,!!r.balancedRoutes,!!r.eventShops,!!r.lateRests,!!r.limitEvents,!!r.longRoutes,!!r.scaledElites);
   if(r.rules>=11)g.enableVials();
   g.groupEncounters=!!r.groupEncounters;g.singleOpening=!!r.singleOpening;g.legacyKuon=!r.actions.some(a=>a.op==='itomeChoice');g.legacyKuze=r.rules<10&&!r.actions.some(a=>a.op==='amaneChoice');
   for(const a of r.actions){
     g.oldMarket=frames.length<(r.marketFrom??Infinity);
     g.legacyWheelReplay=frames.length<(r.wheelFrom??Infinity);
     g.legacyBossReplay=frames.length<(r.bossPowersFrom??Infinity);
     if(r.key==='queen')g.legacyQueenReplay=frames.length<(r.mercyFrom??Infinity);
     if(!operations.includes(a.op))return;
     if(r.rules===4&&g.legacyReplay&&r.sharedFrom===frames.length)delete g.legacyReplay;
     g[a.op](...a.args.map(v=>v===null?undefined:v));
     const enemies=g.phase==='battle'?g.enemies.map(e=>e.name+'　HP '+e.hp+' / '+e.max+(g.key==='eye'&&e.hp?'　切断 '+g.lines(e).cuts+'　自由 '+g.lines(e).free:'')).join(' ／ '):'';
     frames.push('<h4>'+line(a)+'</h4><p>'+enemies+'</p><p>所持金 '+g.gold+' G　デッキ '+g.deck.length+' 枚</p>'+
       (g.vials?'<p>薬瓶　'+g.vials.slots.map(id=>pharmacy.book[id]?.name||'◇').join(' ／ ')+'</p>':'')+
       (g.phase==='battle'?'<p>エネルギー '+g.energy+'　ブロック '+g.block+'</p><p>手札　'+(g.queen?yatoUI.handNames(g)+'</p><p>'+queenUI.status(g):g.concert?yatoUI.handNames(g)+'</p><p>'+concertUI.status(g):g.koga?yatoUI.handNames(g)+'</p><p>'+kogaUI.status(g):g.yato?yatoUI.handNames(g)+'</p><p>'+yatoUI.status(g):[...g.hand,...g.reserve].map(k=>cards[k].name).join(' ／ '))+'</p>':''));
   }
   modal('操作リプレイ　／　'+heroes[r.key].name+'　SEED '+r.seed,'<article id="frame"></article><input style="width:100%" type="range" min="1" max="'+frames.length+'" value="1"><nav>'+btn('records','戦績へ')+'<button id="playback">自動再生</button></nav>');
   const slider=dialog.querySelector('input'),play=dialog.querySelector('#playback');
   let timer;
   slider.oninput=()=>dialog.querySelector('#frame').innerHTML=slider.value+' / '+frames.length+frames[slider.value-1];
   slider.oninput();
   function stop(){clearInterval(timer);timer=null;play.textContent='自動再生'}
   play.onclick=()=>{
     if(timer)return stop();
     if(+slider.value===frames.length)slider.value=1;
     play.textContent='一時停止';slider.oninput();
     timer=setInterval(()=>{
       if(!play.isConnected||!dialog.open||+slider.value===frames.length)return stop();
       slider.stepUp();slider.oninput();
     },700);
   };
 }
 function share(index){
   const r=history()[index];if(!r)return;
   const link=document.createElement('a');link.download='deck-'+r.seed+'.txt';
   link.href=URL.createObjectURL(new Blob(['\ufeff'+heroes[r.key].name+'　SEED '+r.seed+'\r\n'+r.deck.map(k=>cards[k].name).join('\r\n')]));
   link.click();setTimeout(()=>URL.revokeObjectURL(link.href),1500);
 }
 function download(format){
   const list=history(),active=game?.record||current()?.save?.state.record;
   const records=active&&!list.some(r=>r.id===active.id)?[active,...list]:list;
   const data=format==='json'?JSON.stringify({version:1,runs:records,metrics:rows(list)},null,2):
    [['指標','対象','件数・合計','母数','結果'],...rows(list),['シード','キャラ','結果','秒','デッキ'],
    ...records.map(r=>[r.seed,heroes[r.key].name,r.phase,Math.round(r.ms/1000),r.deck.map(k=>cards[k].name).join(' / ')]),
    ['シード','地点','敵','ターン','被ダメージ','自傷'],...records.flatMap(r=>r.fights.map(f=>[r.seed,f.floor,encounters[f.stage].name,f.turns,f.received,f.self]))]
    .map(row=>row.map(v=>'"'+String(v).replaceAll('"','""')+'"').join(',')).join('\r\n');
   const a=document.createElement('a');a.download='psycho-chain.'+format;
   a.href=URL.createObjectURL(new Blob(['\ufeff',data],{type:format==='csv'?'text/csv':'application/json'}));
   a.click();setTimeout(()=>URL.revokeObjectURL(a.href),1500);
 }
 return {slot,archive,save,read,write,personal,collection,replay,share,begin,resume,current,show,download,Solo,init,warn};
})();

'use strict';

// Railway forecasts use the same per-player intents as combat. A crossed-out
// line (or an absent target) can never contribute to the displayed total.
const railwayUI=(()=>{
 const kit=railKit;
 const ids=[...kit.ids,...Object.values(kit.eventFoes).map(f=>f.key)];
 const file=role=>'railway/'+role+'.webp';
 function art(id,e){
   const role=e?.railRole||encounters[id].railUnits[0][0];
   return 'background:'+battleArt.scene(file(role))+' center bottom / contain no-repeat';
 }
 const team=g=>g.coop?[g,...(window.online?.allies||[])]:[g];
 const next=g=>kit.signal(g)===1;
 const sum=(g,red=false)=>kit.total(g,red,team(g));
 function damage(p){
   if(!p.value)return '';
   const {attack,hits,firstBonus=0,move}=p;
   let label=firstBonus?[attack+firstBonus,...Array(hits-1).fill(attack)].join('＋'):attack+(hits>1?'×'+hits:'');
   if(move.follow)label+='＋'+move.followPower+(move.follow>1?'×'+move.follow:'');
   return label;
 }
 function action(e,p,red=false){
   if(e.cancelNext&&!red)return '<span>行動中止</span>';
   const {move,guard}=p;
   let name=move.name;
   if(move.smash)name+='・'+move.smash;
   if(move.spend)name+='・60 G';
   if(move.delivery)name+=move.delivery==='meal'?' ＋8':' ＋1撃';
   if(move.repair!=null)name+=' ＋3';
   if(move.guardLead&&!p.value)name+=' 防御'+move.guardLead;
   return '<span'+(red?' class="railNext"':'')+'>'+(red?'<small>次のターン</small>':'')+name+
     (p.value?'<b>'+damage(p)+'</b>':'')+(move.packGuard||guard?'<em>防御'+(move.packGuard||guard)+'</em>':'')+'</span>';
 }
 function intent(g,e,p,t){
   return action(e,p)+(next(g)?action(e,g.intent(e,t,true),true):'');
 }
 function station(g){
   const core=g.enemies[0],limit=Math.floor(core.max/2);
   const lines=kit.schedule(g).map(i=>i+'番線 '+(g.enemies[i]?.hp?kit.trains[i]+(i===3?'・主に防御18':''):'運休')).join(' → ');
   if(core.restored)return lines+' ／ 復旧済み';
   if(kit.schedule(g).every(i=>g.enemies[i]?.hp))return lines+' ／ 主のHP'+limit+'以下で全灯が全快';
   // Project a full restart without touching the actual lamps or their HP.
   const projected=Object.create(g);
   projected.enemies=g.enemies.map(e=>e.railRole==='lamp'&&kit.schedule(g).includes(e.i)?{...e,hp:e.max}:e);
   return lines+' ／ 主のHP'+limit+'以下で全線復旧（計'+sum(projected,next(g))+'点）';
 }
 function hint(g){
   const s=kit.signal(g),a=g.enemies,core=a[0],plan=e=>g.intent(e,team(g),next(g));
   const find=role=>a.find(e=>e.railRole===role&&e.hp);
   const first=a.find(e=>e.hp);
   if(!first)return '運行終了';
   if(g.foe.railEvent)return plan(first).notice||g.foe.tip;
   if(g.stage==='railB3'){
     const lead=a[core.lead],pair=lead?.hp&&a.every(e=>e.hp);
     return plan(lead?.hp?lead:first).notice+(s===0&&pair?'。後方から先頭に12ブロック。':'');
   }
   if(find('hand')&&!find('gate'))return '迷い手は青で1回、赤で2回ずつ攻撃。';
   if(s===0){
     switch(g.stage){
       case 'rail01':return '青 → 黄 → 赤の順に進みます。黄で次の赤の行動を確認できます。';
       case 'railE2':return '加速 '+core.speed+' / 2　体当たりを完全に防ぐと加速−1';
       case 'railE3':return '本体のHPが'+[3,2,1].map(i=>Math.floor(core.max*i/4)).join('・')+'以下になるたび乗客が分離';
       case 'railB2':return '影の乗客 '+(a.filter(e=>e.device&&e.hp).length)+' / 3　空席があれば青で1体乗車';
       case 'rail09':if(!find('bag'))return '赤で遮断機が攻撃し、敵全体に5ブロック。';break;
       case 'railB4':return '次の時刻表　'+kit.schedule(g).join(' → ')+'番線　黄と赤で非常灯を狙えます。';
     }
     return g.foe.tip;
   }
   const car=find('car'),punch=find('punch'),bag=find('bag'),w=find('wagon');
   if(car){
     const after=punch&&plan(punch).move.repair!=null?' ／ 突進後に検札機がプレート＋3（上限10）':' ／ HPを削るたびに威力−2';
     return '突進 '+plan(car).notice+after;
   }
   if(bag){
     const n=plan(bag).move.open;
     return '迷い手'+n+'体（各HP'+kit.health(g,10)+'）に交代'+(find('gate')?' → 全体防御5':'')+
       ' ／ 鞄のHP'+Math.floor(bag.max*2/3)+'・'+Math.floor(bag.max/3)+'以下で各1体減少';
   }
   if(w)return plan(w).move.delivery?'配達先は乗客。'+plan(w).notice+'。撃破で空振り。':plan(w).notice||'配達先がいないため、ワゴンが突進。';
   switch(g.stage){
     case 'rail01':return s===1?'今は蹴り。次の赤で、吊り革を離して2回攻撃。':'飛びかかりは2回攻撃。次のターンは青に戻ります。';
     case 'rail03':case 'rail09':if(find('gate'))return '踏切封鎖の攻撃後、敵全体に'+plan(find('gate')).move.packGuard+'ブロック。';break;
     case 'rail06':case 'rail12':return '同じ改札の2体がそろうと各5点。相方を失った鋏は2点。';
     case 'rail07':return s===1?'鎖 '+core.block+'/12　'+(plan(core).move.name==='破片飛散'?plan(core).notice:'黄の間に破壊すれば24点の落下が8点の破片に変化。'):plan(core).notice+'。この周期の威力は確定。';
     case 'railE1':return plan(core).notice+(g.turn%6>=4||g.turn%6===0?'。最終検札の威力は固定。':'');
     case 'railE2':case 'railB1':return plan(first).notice;
     case 'railE3':return s===1?'黄終了時のベルで参加者確定。今は'+plan(core).notice+' ／ 最大'+kit.crowdLimit(g,team(g))+'点':
       plan(core).notice+' ／ 赤で分離した乗客は次の赤まで待機。';
     case 'railE4':return core.dispatch?core.dispatch+'番線　'+plan(core).notice:'作業機なし。管理者が警棒で攻撃。';
     case 'railE5':return '大放電 '+plan(core).notice+(s===1?'。ブロックを削ると威力が下がる。':'。威力は確定。');
     case 'railE6':return '回収時に赤は攻撃＋16、白は攻撃後に防御20。両方破壊で攻撃前に筋力＋3（永続）。';
     case 'railB2':return plan(core).notice+'。乗客を倒せば追撃が減ります。';
     case 'railB4':return station(g);
   }
   return first.railRole==='hand'?'迷い手は赤でそれぞれ2回攻撃。':plan(first).notice||g.foe.tip;
 }
 function lamps(cls=''){
   return '<span aria-hidden="true" class="railLights '+cls+'"><i></i><i></i><i></i></span>';
 }
 function bossLamp(e){
   if(!e||e.device)return '';
   if(['terminal','eternal'].includes(e.railRole))return lamps('railLens');
   if(['up','down','station'].includes(e.railRole))return lamps('railBeacon');
   return '';
 }
 function rush(id,g){
   const goal=kit.rushGoals[id];
   if(!goal||!g?.stageBalance||g.ascent!==10)return null;
   const [condition,count]=goal;
   const live=g.phase==='battle'&&g.stage===id;
   const left=live?g.enemies[0].rushLeft:count;
   if(left==null)return null;
   const released=left===0;
   const progress=released?'解除済み':id==='railB1'?'プレート '+(live?g.enemies[0].plate:8):
     (id==='railB2'?'乗客 ':id==='railB4'?'非常灯 ':'車両 ')+(count-left)+' / '+count;
   return {name:'暴走運転',released,progress,
     effect:'赤信号で本体の攻撃の基礎威力が合計'+kit.rushBonus+'点増える。乗客や列車の追撃には影響しない。',
     goal:condition+'と戦闘終了まで解除。'};
 }
 function banner(g){
   const {color,now,red}=g.railForecast(team(g));
   return btn('foe:'+g.stage,lamps()+'<strong>'+color+'信号</strong>'+
     '<span class="railTotal">今の攻撃 <b>'+now+'</b> 点</span>'+
     (red!=null?'<span class="railTotal red">次のターン（赤） <b>'+red+'</b> 点</span>':'')+
     '<span class="railAdvice">'+hint(g)+'</span>'+icon('arrow'),'railBoard',
     'aria-haspopup="dialog"');
 }

 // The reference sequence is deliberately a fresh, unmodified solo encounter,
 // so map and bestiary views never advance the player's run or mutate a save.
 const examples=new Map();
 function sequence(id,version){
   const cacheKey=id+'-'+version;
   if(examples.has(cacheKey))return examples.get(cacheKey);
   const g=new Run('chain',1).setAscension(0);
   g.stageBalance=version;
   g.relics=[];g.max=g.hp=2000;g.start(id);
   const lines=[];
   const turns=['railE1','railB3','railEscape'].includes(id)?6:['railB4','railGlassRun'].includes(id)?9:3;
   for(let i=0;i<turns;i++){
     const phase=kit.signal(g);
     const moves=kit.order(g).filter(e=>e.hp).map(e=>{
       const p=g.intent(e),m=p.move;
       if(e.device&&!p.value||!p.value&&m.name==='待機')return '';
       const text=m.name+(p.value?' '+damage(p)+'点':'')+(m.packGuard?'・全体に防御'+m.packGuard:'')+
         (p.guard?'・防御'+p.guard:'')+(m.guardLead?'・'+(id==='railB4'?'主':'先頭')+'に防御'+m.guardLead:'');
       return (g.foe.railUnits.length>1||e.device?e.name+'　':'')+text;
     }).filter(Boolean);
     lines.push('<li data-signal="'+phase+'"><b>'+kit.signals[phase]+'</b><span>'+moves.join('<br>')+'</span><strong>計 '+sum(g)+'点</strong></li>');
     g.end();
   }
   const html=lines.join('');
   examples.set(cacheKey,html);return html;
 }
 function detail(e,p){
   const m=p.move;
   return m.name+(p.value?'　'+damage(p)+'点':'')+(m.packGuard?' → 敵全体に'+m.packGuard+'ブロック':'')+
     (p.guard?' → 防御'+p.guard:'')+(p.notice?'　'+p.notice:'');
 }
 function info(id,g){
   const spec=g?.encounterSpec?.(id)??encounters[id],live=g?.phase==='battle'&&g.stage===id;
   const version=g?(g.stageBalance||0):Run.STAGE_BALANCE;
   const extra=rush(id,g);
   const rows=live?g.enemies.filter(e=>e.hp):spec.railUnits.map(([railRole,hp,gate],i)=>({
     railRole,hp,name:(gate?gate+' ':'')+kit.names[railRole],i
   }));
   const units=rows.map(e=>'<div class="railEntry"><i style="'+art(id,e)+'"></i><div><strong>'+e.name+
     '　HP '+e.hp+(live?' / '+e.max:'')+'</strong>'+
     (live?'<div>今　'+(e.cancelNext?'行動中止':detail(e,g.intent(e,team(g))))+'</div>'+
       (next(g)?'<div class="railWarning">次のターン（赤）　'+detail(e,g.intent(e,team(g),true))+'</div>':''):'')+
     '</div></div>').join('');
   const actual=live?'<p class="railWarning">'+kit.signals[kit.signal(g)]+'信号　今の攻撃 '+sum(g)+'点'+
     (next(g)?' ／ 次のターン（赤） '+sum(g,true)+'点':'')+'<br>'+hint(g)+'</p>':'';
   modal('暴走鉄道　／　'+routeTypes[spec.kind][0],'<div class="railGuide"><h3>'+spec.name+'</h3>'+
     '<p class="railRule">青 → 黄 → 赤の順に、1ターンずつ繰り返します。黄で次の赤を予告し、条件が変わると数値を更新します。</p>'+
     '<h4>◆ '+spec.trait+'</h4><p>'+(live&&spec.railEvent?kit.eventRule(spec,g):spec.rule)+'</p>'+
     (extra?'<p class="railWarning">A10　'+extra.name+'　'+extra.progress+'<br>'+extra.effect+extra.goal+'</p>':'')+actual+units+'<p class="railTip">'+spec.tip+'</p>'+
     '<details'+(live?'':' open')+'><summary>行動例　／　ソロ A0・無傷の場合</summary>'+
     '<ol>'+sequence(id,version)+'</ol></details><div class="railLinks">'+btn('foes:'+spec.kind,'敵図鑑')+btn('close','戻る','plain')+'</div></div>');
 }
 return {ids,file,art,bossLamp,intent,banner,info,rush,sum};
})();

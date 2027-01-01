'use strict';

const mutationUI=(()=>{
 const k=mutationKit;
 const party=g=>g.coop?[g,...(window.online?.allies||[])]:[g];
 const path=id=>'mutation/'+id+'.webp';
 const assets={
   armor:['armor','bristle'],split:['split','fang','shell','nerve'],incomplete:['incomplete','overgrown'],
   twin:['twin','critical'],beast:['beast','hungry'],shield:['shield','thornShield'],
   red:['red','fusion','venom','venomShell'],larva:['larva','pupa','moth'],suture:['suture','leech'],
   surgeon:['surgeon','grafted'],camo:['camo','soft','hard'],giant:['giant','thaw'],
   iris:['iris','gaze'],palm:['palm','fist'],voice:['voice','scream'],snake:['snake','skin'],
   pulseHeart:['pulseHeart','pulse'],chimera:['chimera','raptor','turtle','ultimate','mass','wingsFinal','shellFinal'],
   mimic:['mimic','exposed'],cell:['cell','activeCell'],queen:['queen','swarm'],nymph:['nymph','mayfly','elder'],
   zero:['zero','arms','armorDrug','regen'],fistHost:['fistHost','brain'],porcupine:['porcupine','cannon'],
   nameless:['nameless','nana','remains']
 };
 function files(id){
   return [...new Set(encounters[id].labUnits.flatMap(([role])=>assets[role]||[role]))].map(path);
 }
 function image(e,g){
   switch(e.labRole){
     case 'split':case 'snake':case 'fistHost':case 'red':return e.labRole;
     case 'fusion':return !e.parts.includes('red')?'venomShell':!e.parts.includes('blue')?'venom':'fusion';
     case 'surgeon':return e.graft?'grafted':'surgeon';
     case 'camo':return !e.step?'camo':e.hard?'hard':'soft';
     case 'chimera':return e.step===3?(e.wingPart?(e.shellPart?'ultimate':'wingsFinal'):(e.shellPart?'shellFinal':'mass')):assets.chimera[e.step];
     case 'zero':return k.drugs[e.drug]?.art||'zero';
     case 'nameless':return e.human?'nana':g&&k.state(g).separated?'remains':'nameless';
     case 'porcupine':return e.needles?'cannon':'porcupine';
     default:return assets[e.labRole]?.[e.step]||e.labRole;
   }
 }
 const style=id=>'background:'+battleArt.scene(path(id))+' center bottom / contain no-repeat';
 function art(id,e,g){
   return style(e?.labRole?image(e,g?.stage===id?g:null):id==='mtB2'?'brain':encounters[id].labUnits[0][0]);
 }
 function attributes(g,e){
   const host=g.stage==='mtB2'&&!k.state(g).exposed&&e.i===k.state(g).host;
   return 'data-lab-role="'+e.labRole+'" data-specimen="'+image(e,g)+'"'+(host?' data-host="true"':'')+
     (e.human?' data-human="true"':e.step?' data-mutated="true"':'');
 }
 // Each socket has a separate quill so the silhouette and the remaining
 // counter agree, including the sixth hit that cancels the entire cannon.
 const sockets=[[45,4,-42],[57.5,5.5,-34],[70,9,-10],[53,13,-11],[65,16,15],[77,20,31]];
 function armorRack(n){
   const spikes=sockets.slice(0,n).map(([x,y,angle])=>
     '<i class="labQuill" style="'+style('cannon')+';left:'+x+'%;top:'+y+'%;rotate:'+angle+'deg"></i>').join('');
   return '<span class="labArsenal" aria-hidden="true"><span class="labRack" style="'+style('porcupine')+'">'+spikes+'</span></span>';
 }
 function overlay(g,e){
   if(e.labRole==='porcupine'&&e.step)return armorRack(e.needles);
   if(e.labRole==='surgeon'&&!e.graft&&k.state(g).part>=0){
     const i=k.state(g).part;
     return '<span class="labArsenal" aria-hidden="true"><span class="labChest"><i class="labSocket" data-part="'+k.parts[i]+'"></i></span></span>';
   }
   if(g.stage==='mtB2'&&!k.state(g).exposed&&e.i===k.state(g).host)
     return '<i class="labParasite" style="'+style('brain')+'"></i>';
   return '';
 }
 const names={snake:'ウツセミ',camo:'カメレオン',chimera:'キメラ',mimic:'ヨソモノ',queen:'ムシバミ',nymph:'カゲロウ',
   zero:'ドクター・ゼロ',brain:'ワタリ',porcupine:'ヤマアラシ',nameless:'ナナシ',larva:'実験蛾'};
 const short=e=>e.human?'人型':e.name==='分離した異形'?e.name:names[e.labRole]||e.name;
 const fmt=n=>n.toLocaleString('ja-JP');
 function shots(seq){
   const parts=[];
   for(let i=0;i<seq.length;){
     let j=i+1;
     while(seq[j]===seq[i])j++;
     parts.push(seq[i]+(j-i>1?'×'+(j-i):''));
     i=j;
   }
   return parts.join('＋');
 }
 const sumHits=p=>p.shots.reduce((n,x)=>n+x,0);
 const shortHits=p=>p.needleCut?p.hits+'発 計'+sumHits(p)+'点':shots(p.shots);
 function extra(p){
   const m=p.move,notes=[];
   if(p.needleCut)notes.push('トゲ反撃で−'+p.needleCut+'点');
   if(p.guard)notes.push('防御'+p.guard);
   if(p.strength)notes.push('筋力＋'+p.strength);
   if(m.partsGuard)notes.push('分裂体に防御'+m.partsGuard);
   if(m.packGuard)notes.push('全体防御'+m.packGuard);
   if(m.protect)notes.push('本体に防御'+m.protect);
   if(m.status)notes.push(m.status.label);
   if(p.heal)notes.push('回復'+p.heal);
   if(m.mend)notes.push('HP−12 → 装甲＋24');
   if(m.transfer)notes.push('装甲からHP'+m.transfer);
   if(m.strike)notes.push('→ 本体 '+m.strike+' ／ 反撃30');
   if(m.eat&&m.name.endsWith('回復'))notes.push('HP＋60');
   if(m.eat&&m.name.endsWith('刺さる'))notes.push('HP−45');
   if(m.explode)notes.push('相方のHP−90');
   return notes.join('・');
 }
 function intent(g,e,p){
   if(e.cancelNext)return '行動中止';
   const beast=g.enemies[0];
   if(e.labRole==='shield'&&beast.hp&&beast.step&&!beast.ate&&!beast.cancelNext)return '<span>捕食される</span>';
   const info=extra(p),s=k.state(g),t=k.actionTurn(g);
   let hint='';
   if(p.move.volley)hint='次は再生・筋力＋2';
   if(e.labRole==='twin'&&e.blast>t)hint='自爆'+k.power(g,e,48)+'まで '+(e.blast-t)+'T';
   if(e.labRole==='nymph')hint='寿命 '+Math.max(0,e.born+2-t)+'T → HP'+(k.lines(g,e)[0]||0);
   if(g.stage==='mtB2'&&!s.exposed)hint=e.i===s.host?'寄生中':k.nextHost(g)===e?'次の宿主':'';
   if(g.stage==='mt09'&&s.split&&k.parts[s.part]===e.labRole&&g.enemies[1].hp&&!g.enemies[1].graft)hint='指定中';
   if(g.stage==='mt12'&&!s.locked)hint=s.order[s.accepted]===e.labRole?'次の認証':e.step?'認証済み':'';
   return (hint?'<b>'+hint+'</b>':'')+'<span>'+(p.move.name==='停止'?'行動前に撃破':p.move.name)+
     (p.hits?' <strong>'+shortHits(p)+'</strong>':'')+'</span>'+(info?'<small>'+info+'</small>':'');
 }
 // The overlay shares the actual health track, including the reduced width
 // beside block. A dormant line becomes active after the cooler breaks.
 function markers(g,e){
   const lines=k.lines(g,e);
   const position=n=>(100*n/e.max).toFixed(3)+'%';
   if(e.labRole==='nameless')return k.bands(e).slice(e.step).map(b=>
     '<i class="labBand" style="left:'+position(b.low-1)+';width:'+position(b.high-b.low+1)+'" title="'+b.name+' '+b.low+'〜'+b.high+'"></i>').join('');
   return lines.map((hp,i)=>'<i class="labMark'+(i?' later':'')+'" style="left:'+position(hp)+'" title="HP '+hp+'"></i>').join('');
 }
 const nextLabel={
   armor:'トゲ5',split:'3体に分裂',incomplete:'攻撃2倍',twin:'臨界',beast:'盾を捕食',shield:'トゲ3',
   blue:'全体防御18',surgeon:'自己移植',camo:'1発で軟体・複数で甲殻',
   snake:'脱皮',fistHost:'覚醒',centipede:'覚醒',thousand:'覚醒',porcupine:'針6本'
 };
 function condition(g,e){
   const s=k.state(g),r=e.labRole,t=e.step;
   const line=k.lines(g,e)[0];
   const base=n=>k.power(g,e,n);
   let ability=nextLabel[r];
   switch(r){
     case 'swallower':ability='鍵を回収し、攻撃が3連撃に';break;
     case 'shelf':ability='薬瓶を守り毎ターン防御20';break;
     case 'houndA':case 'houndB':ability='もう一方をかばう';break;
     case 'armor':case 'porcupine':
       if(e.labRest===g.turn)return '今は攻撃・再武装なし';
       if(t&&k.hasOpening(g))return e.needles?'トゲ5＋負傷・残り'+e.needles+'本':'全て破壊・針砲不発';
       if(t)return (r==='armor'?'トゲ5':e.needles?'トゲ5・残り'+e.needles+'本':'全て破壊')+' ／ '+(Math.ceil(k.actionTurn(g)/3)*3)+'T解除';break;
     case 'suture':if(t)return 'HP'+(line+1)+'で縫合蟲';ability='吸血24';break;
     case 'red':ability=base(9)+'×3';break;
     case 'yellow':ability=base(9)+'＋火傷2';break;
     case 'iris':ability=base(15)+'＋弱体1';break;
     case 'palm':ability=base(6)+'×3';break;
     case 'voice':ability=base(9)+'＋混乱1';break;
     case 'pulseHeart':ability='強拍動'+base(42);break;
     case 'mimic':ability='正体露見'+base(54);break;
     case 'cell':ability='活性化'+(g.enemies[0].step?24:base(24));break;
     case 'larva':ability=t?base(9)+'×'+(4+(e.pairs||0)):'蛹・防御36';break;
     case 'surgeon':if(!e.graft&&s.part>=0&&t)return '指定 ・ '+k.names[k.parts[s.part]];break;
     case 'giant':ability='暴走拳'+base(16)+'×3';break;
     case 'cooler':return '破壊 → 解凍HP'+Math.floor(g.enemies[0].max/2);
     case 'chimera':ability=['翼','甲羅','完成体'][t];break;
     case 'queen':if(t)return '卵'+g.labEggs+'個・毎ターン−1';ability='卵'+k.infections(g)+'個回収';break;
     case 'nymph':ability=t?'老体':'成体';break;
     case 'zero':ability=k.drugs[k.drug(g)].form;break;
     case 'nameless':{
       const b=k.bands(e)[t];
       if(!b)return s.separated?'分離 ・ ナナ救出':'絶叫に追撃 '+s.missed+'発';
       return b.name+'　'+fmt(b.low)+'〜'+fmt(b.high)+(e.human?'　回想中':'');
     }
     case 'skin':return '破壊で本体も停止';
     case 'fusion':return e.parts.map(k2=>k.names[k2].split('・')[1]).join('＋');
   }
   if(line)return fmt(line)+' → '+ability;
   if(r==='camo')return e.hard?'甲殻・直撃−5':'軟体・上限30';
   if(r==='shield'&&t)return '棘殻・トゲ3';
   if(r==='larva'&&t===2)return '成虫・翅'+(e.pairs||0)+'対';
   return k.form(g,e);
 }
 const nextPulse=(g,e)=>k.beats(g,e,1)?k.power(g,e,k.beats(g,e,1)):0;
 const pulse=n=>'<svg viewBox="0 0 36 14" aria-hidden="true"><path d="'+(n?'M0 8H8L11 5 14 11 17 1 20 13 23 8H36':'M0 8H36')+'"/></svg>'+n;
 function meter(g,e){
   const line=condition(g,e);
   if(!line)return '';
   const ecg=e.labRole==='pulseHeart'?'<span class="labBeat">'+pulse(e.cancelNext?0:g.intent(e,party(g)).attack)+' → '+pulse(nextPulse(g,e))+'</span>':'';
   return '<span class="labMeter">'+line+'</span>'+ecg;
 }

 const chip=(text,hot=false)=>'<span class="labChip'+(hot?' lit':'')+'">'+text+'</span>';
 function drugLabel(i){
   const paths=['M5 13L9 5L13 3L16 8L12 10L11 8L10 13Q18 9 21 14V18Q12 23 3 18Z',
     'M12 2L21 7V14Q18 20 12 22Q6 20 3 14V7Z M12 4V19M5 8L12 11L19 8',
     'M12 21L4 13C-2 5 7 0 12 7C17 0 26 5 20 13Z'];
   return '<span class="labDrug d'+i+'"><svg aria-hidden="true" viewBox="0 0 24 24"><path d="'+paths[i]+'"/></svg>'+k.drugs[i].name+'</span>';
 }
 // A short readout above the field emphasizes the choice specific to this
 // encounter. Each enemy still has its own numeric intent and mutation line.
 function status(g){
   const c=g.enemies[0],s=k.state(g),t=k.actionTurn(g),live=g.enemies.filter(e=>e.hp);
   const line=k.lines(g,c)[0],i=k.drug(g);
   const base=(n,e=c)=>k.power(g,e,n);
   const volley=(first,follow,count,now)=>{
     // The forecast always falls on the last turn of the current
     // three-turn band. Keep secondary hits out of the multiplier.
     const seq=[k.primary(g,first),...Array(count).fill(follow)];
     const values=now?k.action(g,c,party(g),{shots:seq}).shots:seq.map(n=>base(n));
     if(now&&c.cancelNext)return '行動中止';
     return shots(values)+(count?' ＝ '+values.reduce((a,b)=>a+b,0):'')+'点';
   };
   if(!live.length)return ['戦闘終了','残りの敵なし','勝利',''];
   switch(g.stage){
     case 'mtKey':return [c.keySafe?'鍵を回収済み':'鍵を呑んでいる',c.keySafe?'撃破で保管庫へ':'HP '+line+' 以下で生存',c.keySafe?'三連噛み':'未変異で倒すと鍵破損','一連の効果の終了後に判定'];
     case 'mtShelf':return ['残り '+c.bottles+' 本',c.step?'薬瓶は安全':c.bottles?'行動時に1本破損':'瓶は全て破損',c.step?'根付き ・ 毎ターン防御20':'HP '+line+' 以下で根付く','回収は最大2本'];
     case 'mtVisit':{
       const guard=live.find(e=>e.step);
       if(live.length===1)return [live[0].name,'残り1体','護衛なし','倒すと面会証を入手'];
       return s.stoodDown?['護衛解除',s.rest===g.turn?'2体とも休み':'攻撃再開','面会室','両方を倒すと面会証を入手']:
         [guard?guard.name+' が護衛':'番犬2体',guard?guard.covered===g.turn?'護衛済み':'最初の単体攻撃をかばう':'HP半分で護衛開始','同時変異','2体が変異すると1回休み'];
     }
     case 'mt01':case 'mt08':
       return [c.hp?c.step?'防御モード':'攻撃モード':'装甲撃破',!c.hp?'蟲は'+base(12,g.enemies[1])+'点×2で攻撃':c.step?'トゲ5 ・ 直撃ごとに反射':line?'あと'+(c.hp-line)+'点でトゲ5':'再変異なし',
         g.stage==='mt08'&&g.enemies[1].hp?'蟲が先に行動':'圧殺　'+Math.ceil(t/3)*3+'ターン目',
         g.stage==='mt08'&&g.enemies[1].hp?'吸血後に双方のHPを判定':c.step?'圧殺後にトゲが消える':'連撃の最後に変異'];
     case 'mt02':return s.split?['三分裂','残り '+live.length+'体',live.some(e=>e.labRole==='shell')?'殻は全員を防御':'殻を撃破','分裂体を全て倒すと勝利']:
       ['三分裂　HP '+line,'HP0でも必ず分裂','牙・殻・神経','分裂後は各HP'+k.scaledHP(g,55)];
     case 'mt03':return [c.step?'過剰発達':'組織再生',c.step?'攻撃力2倍・再生を失う':'HP'+line+'で過剰発達','2手目の行動',c.step?'肉体硬化 ・ 防御30':'回復60 → 変異後は防御30'];
     case 'mt04':{
       const soon=live.filter(e=>e.blast).sort((a,b)=>a.blast-b.blast)[0];
       const clock=soon?(soon.blast<=t?'このターンに自爆':soon.blast+'ターン目に自爆'):'臨界の3ターン後に自爆';
       return [clock,'18防御 → 30防御 → 自爆'+base(48,soon||live[0]),'巻き込み','生きている相方もHP−90'];
     }
     case 'mt05':return ['捕食衝動',c.ate?'捕食済み ・ 再発なし':c.step?'今の行動で盾を食べる':line?'HP'+line+'で盾を食べる':'培養獣を撃破',
       '盾の状態',!g.enemies[1].hp?'盾なし ・ 空振り':g.enemies[1].step?'棘殻 ・ 喉に刺さりHP−45':'通常 ・ 食べるとHP＋60'];
     case 'mt06':return [live.some(e=>e.parts)?'融合完了':'三連培養槽','同時に変異した個体が融合','牙 ／ 甲殻 ／ 毒袋','攻撃・全体防御・火傷を継承'];
     case 'mt07':return ['幼虫 → 蛹 → 成虫','蛹になると防御36を得る','翅 '+(c.pairs||0)+' / 2対','羽化後の連撃 '+base(9)+'×'+(4+(c.pairs||0))];
     case 'mt09':{
       const tech=g.enemies[1],part=k.parts[s.part];
       return [tech.hp?tech.graft?'移植成功 ・ '+k.names[tech.graft]:part?'指定中 ・ '+k.names[part]:'移植先なし':'技師を撃破',
         tech.graft?'この部位の能力を使う':'牙 → 殻 → 神経','技師が先に行動','指定された部位の撃破で空振り'];
     }
     case 'mt10':return [c.step?k.form(g,c):'HPが減った回数で適応','完全防御は数えない','1発は軟体 ／ 複数は甲殻','直撃を上限30 ／ 1発ごとに−5'];
     case 'mt11':return [g.enemies[1].hp?'冷却中':'冷却停止','巨人のHP'+Math.floor(c.max/4)+' → 破壊後 '+Math.floor(c.max/2),
       c.stun===t?'解凍硬直':c.step?'解凍済み':'急速解凍',c.stun===t?'今の攻撃は中止':c.step?'暴走拳 ・ '+base(16)+'×3':'HP'+(Math.floor(c.max/4)+1)+'〜'+Math.floor(c.max/2)+'で壊すと硬直'];
     case 'mt12':return [s.locked?'認証失敗 ・ ロック':'生体認証　'+s.accepted+' / 3',
       s.locked?'全て倒して脱出':'順番どおりなら同時認証も可能',
       s.order.map((key,j)=>chip((j<s.accepted?'✓ ':'')+k.names[key],!s.locked&&j===s.accepted)).join(' → '),
       s.locked?'残り '+live.length+'体':'次は'+k.names[s.order[s.accepted]]+'をHP半分に'];
     case 'mtE1':{
       const delayed=k.snakeSkill(i).shots.map(n=>base(n,{str:0})),next=k.snakeSkill((i+1)%3).shots.map(n=>base(n));
       const pending=live.find(e=>e.labRole==='skin'&&e.ready===t+1);
       const canShed=line&&s.shed!==t;
       return [s.cover===t?'身代わり ・ 本体も停止':'脱皮 ・ 技を翌手に残す',
         s.shed===t&&!pending?'今のターンに新しい殻は出ない':'殻を壊すとこの手番は本体も停止',
         pending?'次のターン':canShed?'今脱皮させた場合の次の攻撃':'次の本体',
         '本体 '+shots(next)+(pending||canShed?' ＋ 殻 '+shots(delayed):'')];
     }
     case 'mtE2':{
       const both=live.length===2&&live.every(e=>!e.cancelNext&&k.beats(g,e)===42);
       return [both?'過負荷 ・ 同時に強拍動':'拍動の同期',both?'攻撃後に両方のHP−60':'強拍動と休止を交互に繰り返す',
         '次の拍動',live.map(e=>short(e).slice(-1)+' '+nextPulse(g,e)).join(' ／ ')];
     }
     case 'mtE3':return [k.form(g,c)+'　'+chip('翼',c.wingPart)+chip('甲羅',c.shellPart),
       '通過しただけの部位は生えない','完成体 ・ 定着した部位','攻撃'+base(36)+(c.wingPart?'＋'+base(12):'')+(c.shellPart?' ／ 防御30':'')];
     case 'mtE4':return [c.step?'正体露見':'擬態中','白血球 → '+(c.step?'ヨソモノ':'プレイヤー'),'白血球から先に行動',
       c.step?'本体から1体ずつ30点の反撃':'本体を倒すと勝利'];
     case 'mtE5':{
       const n=c.step?g.labEggs:k.infections(g);
       return [c.step?'卵 '+n+'個':'今の感染 '+n+' / 5枚',c.step?'攻撃後に卵−1':'1エナジーで1枚廃棄',
         c.step?'連鎖孵化':'今変異させた場合','毒針 '+volley(g.stageBalance?27:36,g.stageBalance?6:9,n,true)];
     }
     case 'mtE6':return [k.form(g,c)+' ・ 寿命残り'+Math.max(0,c.born+2-t)+'ターン','命の灯火の後はHP'+(line||0),
       '突進 → 乱舞 → 命の灯火',line?'先に変異させると突進に戻る':'最後の攻撃を耐えると勝利'];
     case 'mtB1':{
       const effect=j=>j===0?'攻撃後に'+base(6)+'点×2':k.drugs[j].effect;
       return ['今 '+drugLabel(i),effect(i),'次 '+drugLabel((i+1)%3),effect((i+1)%3)];
     }
     case 'mtB2':return [s.exposed?'脳本体が露出':k.names[g.enemies[s.host].labRole]+' → '+(k.nextHost(g)?.name||'脳本体'),
       s.exposed?'ワタリを倒すと勝利':'残りHP最多の未覚醒体へ移動',
       '救出 '+s.rescued.length+'体　反逆 '+s.rescued.length*12+'点',s.rescued.length?s.rescued.map(r=>k.names[r]).join('・')+' が先に攻撃':'眠る体を生存させて覚醒'];
     case 'mtB3':{
       const n=c.needles||0;
       if(k.hasOpening(g)){
         if(c.labRest===t)return ['反撃のチャンス','今は攻撃もトゲもなし','針を再生・筋力＋2','次のターンから300点で武装'];
         const m=k.needleVolley(g,c);
         const plan=i===2?k.action(g,c,party(g),m):
           k.reflectVolley(g,{hits:m.shots.length,shots:m.shots.map(n=>base(n))});
         const note=plan.needleCut?'反撃で−'+plan.needleCut+'点':shots(plan.shots);
         return [c.step?'毒針 '+n+' / 6本':'攻撃モード',
           c.step?n?'トゲ5・針−1・爆弾解除':'針砲は不発・次は再生':line?'あと'+(c.hp-line)+'点で武装':'再変異なし',
           Math.ceil(t/3)*3+'T ・ '+m.name,
           i===2&&c.cancelNext?'行動中止':!plan.hits?'不発 ・ 0点':note+' ＝ '+sumHits(plan)+'点'];
       }
       return [c.step?'針 '+n+' / 6本　'+'▰'.repeat(n)+'▱'.repeat(6-n):'攻撃モード',
         c.step?n?'直撃ごとにトゲ5 ・ 針−1':'全ての針を破壊':line?'あと'+(c.hp-line)+'点で武装展開':'再変異なし',
         Math.ceil(t/3)*3+'ターン目 ・ '+(c.step?'六連針砲':'圧殺'),
         !c.step?volley(g.stageBalance?84:72,0,0,i===2):n?volley(36,10,n,i===2):'不発 ・ 0点'];
     }
     case 'mtB4':{
       const b=k.bands(c)[c.step];
       const quote=s.recalledOn===t-1&&k.memories[c.step-1]?.quote;
       return [k.memories.map((v,j)=>chip((s.saved.includes(v.name)?'✓ ':c.step>j?'× ':'')+v.name,s.saved.includes(v.name))).join(' '),
         s.separated?'ナナ救出 ・ 異形を倒そう':quote?'「'+quote+'」':'絶叫 '+volley(k.profile(g.stageBalance,g.ascent).nameless[2],g.stageBalance?15:12,s.missed,i===2&&!c.human),
         b?(c.human?'回想 ・ ':'次の記憶 ・ ')+b.name:s.separated?'分離':'残された異形',
         b?c.human?'このまま手番を渡そう':'HP '+fmt(b.low)+'〜'+fmt(b.high)+' で止める':s.separated?'ナナ。……そうだ、私の名前はナナ':'絶叫に追撃 '+s.missed+'発'];
     }
   }
 }

 function treatmentSummary(g,remaining=false){
   const s=g.labTrial||{};
   return [s.draw&&'ドロー−1',s.limit&&(remaining?'残り'+Math.max(0,s.limit-g.played)+' / ':'毎ターン')+s.limit+'枚',
     s.energy&&'エネルギー−1',s.pain&&'終了時'+s.pain+'点'].filter(Boolean).join(' ・ ');
 }
 function trial(g){
   const q=k.trialAt(g.labPending),e=g.enemies[0],s=g.labTrial||{};
   const offered=k.trials.indexOf(q),next=k.trials[offered+1];
   const current=treatmentSummary(g);
   const choice=(id,title,label,note,style,icon)=>btn('labChoice:'+id,
     '<span><svg viewBox="0 0 24 24" aria-hidden="true">'+icon+'</svg>'+title+'</span><strong>'+label+'</strong><small>'+note+'</small>','labOption '+style);
   const restrict=q.limit?'自動使用も含めて毎ターン'+q.limit+'枚まで。'+(s.limit?' 今の上限を置き換えます。':''):
     q.id==='draw'?'毎ターンの通常ドローが5枚から4枚に。追加ドローはそのまま。':'毎ターンの開始時に受け取るエネルギーが1減ります。';
   const pain=s.pain?'今の'+s.pain+'点と合わせて毎ターン'+(s.pain+q.pain)+'点。':'今のターンから毎ターン受けます。';
   return '<div class="labConsent" role="dialog" aria-modal="true" aria-labelledby="labSheetName" aria-describedby="labSheetRule">'+
     '<div class="labSheet"><div class="labSheetHead"><i style="'+art(g.stage,e,g)+'" aria-hidden="true"></i>'+
     '<div><span>ドクター・ゼロ　／　TURN '+q.turn+'</span><h2 id="labSheetName">治験同意書</h2>'+
     '<p id="labSheetRule">どちらかを選択。効果はこのターンから戦闘終了まで累積します。</p></div></div>'+
     '<div class="labDoses">'+k.trials.map(v=>'<span class="'+(v===q?'active':v.turn<q.turn?'past':'')+'">'+(v.turn<q.turn?'✓ ':'')+v.turn+'T</span>').join('')+'</div>'+
     '<div class="labSheetStatus"><span>HP <b>'+g.hp+' / '+g.max+'</b></span><span>適用中　'+(current||'なし')+'</span></div>'+
     '<div class="labOptions">'+
     choice(q.id,'行動制限',q.label,restrict,'restrict','<rect x="4" y="10" width="16" height="12" rx="2"/><path d="M7 10V7a5 5 0 0 1 10 0v3M12 15v3"/>')+
     choice('pain'+q.pain,'副作用','終了時に'+q.pain+'点ダメージ',pain+'ブロックで防げます。','pain','<path d="M12 2Q7 8 5 13a7.4 7.4 0 1 0 14 0Q17 8 12 2ZM8 15q0 3 3 3"/>')+
     '</div><div class="labSheetFoot"><span>'+(next?'次の治験は'+next.turn+'ターン目':'今回が最後の治験')+'</span>'+
     btn('foe:'+g.stage,'敵の情報','plain')+'</div></div></div>';
 }
 function briefing(g){
   if(!k.hasOpening(g)||!g.enemies[0])return [];
   const e=g.enemies[0],t=k.actionTurn(g),list=[];
   if(k.state(g).victoryT4!=null)list.push('4T開始時に特殊勝利');
   else if(t<4)list.push(k.protectedBody(g,e)&&e.labStored?'4Tに保留 '+fmt(e.labStored)+'点':'3Tまで本体HP10％維持');
   if(g.stage==='mtB1'){
     const q=k.trials.find(q=>q.turn>t);
     const effects=treatmentSummary(g,true);
     if(effects)list.push(effects);
     if(g.labPending)list.push('治験を選択');
     else if(q)list.push(q.turn+'T 治験');
   }else if(g.stage==='mtB2'){
     if(e.spectral)list.push('霊体化・1点まで');
     if(t===2)list.push('使用ごとに筋力・敏捷−1');
     const n=g.hand.filter(id=>id==='neuralgia').length;
     list.push('神経痛 '+n+'枚×'+(g.played||0)+'点');
     if(t!==2)list.push((Math.ceil(t/4)*4+1)+'T 再投入');
   }else if(g.stage==='mtB3'){
     if(g.labHowl)list.push('筋力−'+g.labHowl+'（今だけ）');
     if(e.step&&e.needles)list.push('反射ごとに山札に負傷');
     const n=k.labBombs(g);
     if(n)list.push('爆弾 '+n+'枚');
     if(e.labRest===t)list.push('今はトゲなし');
     if(!list.length)list.push(e.step?'針砲の次は攻撃の隙':'連撃はトゲで反撃可能');
   }else{
     const next=Math.ceil(t/3)*3+1;
     list.push('あと'+(6-(g.labUses||0))+'枚で衰耗');
     list.push('1枚'+k.attritionPower(g)+'点 → '+next+'Tに'+(k.attritionPower(g)+3)+'点');
   }
   return list;
 }
 function strip(g){
   const list=briefing(g);
   return list.length?'<span class="labNotice">'+list.map(v=>'<span>'+v+'</span>').join('')+'</span>':'';
 }
 function summary(g){
   return '敵の攻撃 '+k.total(g,party(g))+'点 ／ '+g.enemies.filter(e=>e.hp).map(e=>short(e)+' '+(condition(g,e)||'HP'+e.hp)).concat(briefing(g)).join(' ／ ');
 }
 const panel=(title,desc)=>'<span class="labReading"><strong>'+title+'</strong><small>'+desc+'</small></span>';
 const powerBox=(n,label='敵の攻撃')=>'<span class="labPower"><small>'+label+'</small><strong>'+n+'<small> 点</small></strong></span>';
 function banner(g){
   const [a,b,c,d]=status(g);
   const label=k.usesBossRates(g.stage,g.ascent,g.stageBalance)?'基本 '+k.bossRate(g)+'%':'敵の攻撃';
   return btn('foe:'+g.stage,powerBox(k.total(g,party(g)),label)+panel(a,b)+panel(c,d)+strip(g),'labBoard','aria-haspopup="dialog"');
 }
 function preview(g,sim,d,allies=[]){
   const board=main.querySelector('.labBoard');
   if(!board||!sim||!sim.foe.mutation)return;
   const team=[sim,...allies];
   const now=sim.enemies.filter(e=>e.hp);
   const change=sim.events.filter(([i,text,type])=>i>=0&&['strength','shield','down'].includes(type)&&
      /変異|分裂|融合|覚醒|露出|寄生 →|人型|失った|ロック|認証|脱出|身代わり/.test(text)).map(row=>row[1]);
   const aim=sim.enemies[sim.target]?.hp?sim.enemies[sim.target]:now[0];
   const lost=Math.max(0,g.hp-sim.hp),plan=aim&&sim.intent(aim,team);
   const msg=change.length?change.at(-1):aim?short(aim)+'　HP '+fmt(aim.hp):'戦闘終了';
   const next=!sim.hp?'戦闘不能':!aim?'攻撃なし':aim.cancelNext?'行動中止':plan.move.name+(plan.hits?' '+shortHits(plan):'');
   const desc=aim?condition(sim,aim):'残りの敵なし';
   d.labPreview={board,html:board.innerHTML};
   board.classList.add('labAfter');
   board.innerHTML=powerBox(k.total(sim,team),'使用後')+
     panel(!sim.hp?'自分のHPが0になる':msg,lost?'自分のHP −'+lost:desc||'残り '+now.length+'体')+
     panel(next,!sim.hp?'敗北':plan&&!aim.cancelNext&&extra(plan)||(!now.length?'勝利':change.length?short(aim)+'　HP '+fmt(aim.hp):'手を離す前の予測'))+strip(sim);
 }
 function clear(d){
   if(d.labPreview){
     const {board,html}=d.labPreview;
     board.innerHTML=html;board.classList.remove('labAfter');delete d.labPreview;
   }
 }
 const guideNotes={
   mt01:['攻撃を60点通すと防御モードへ。防御中のダメージは次の60点に持ち越さない。'],
   mt02:['牙は9点×3。殻は分裂体だけに12ブロック。神経は9点と捨て札に混乱1枚。'],
   mt03:['縫合針が18点×2、組織再生が防御30、叩きつけが48点に変わる。'],
   mt04:['臨界に入った手番では攻撃しない。両方の自爆が重なると左から順に爆発する。'],
   mt05:['盾は毎ターン本体を24ブロックで守る。捕食の結果は敵の行動時に判定する。'],
   mt06:['赤は9点×3、青は全体に防御18、黄は9点と捨て札に火傷2枚。倒された個体は融合しない。'],
   mt07:['蛹の間だけ翅が1対ずつ育つ。成虫は毎ターン9点×4〜6。'],
   mt08:['蟲が吸う量は装甲の残りHPが上限。HPがちょうど半分なら吸血蟲のまま。'],
   mt09:['分裂後の牙・殻・神経は各HP45。技師が取り込んだ部位は消える。','牙を移植すると9点×4。殻は9点と防御30。神経は15点と捨て札に混乱2枚。'],
   mt10:['軟体型は9点×4。甲殻型は30点。変異後の耐性は次の行動から適用。'],
   mt11:['稼働中の装置は毎ターン防御30。解凍後の巨人は16点×3。'],
   mt12:['虹彩は15点と弱体1、指紋は6点×3、声紋は9点と混乱1枚。'],
   mtE1:['抜け殻はHP60。脱皮したターンに破壊しても翌ターンの本体は止まらない。'],
   mtE2:['両方の変異を1ターンずらすと、片方が休止のたびにもう片方が42点で攻撃する。'],
   mtE3:['HP540で翼を得て12点×4。HP420で甲羅を得て24点と防御30。HP300で完成体。'],
   mtE4:['左の白血球、右の白血球、本体の順に行動する。'],
   mtE5:['手札・山札・捨て札で感染は最大5枚。卵5個なら81 → 72 → 63 → 54 → 45 → 36点。'],
   mtE6:['自然に寿命が尽きると次のターンから新しい形態。自分で変異させた場合は今のターンが新形態の初手。'],
   mtB1:k.drugs.map((d,i)=>drugLabel(i)+'　'+d.form+' ・ '+d.effect),
   mtB2:['剛腕　42 → 54 → 78','百足　9×5 → 12×4 → 9×8','千眼　30＋負傷1 → 36＋混乱1 → 60＋火傷2','露出した脳　HP1,500 ／ 48 → 12×5 → 90。移動しても周期は続く。'],
   mtB3:['針6本なら96点、2本なら56点、1本なら46点。ブロックで防がれても針は折れる。'],
   mtB4:['声　HP3,481〜3,600 → 3,480','約束　HP2,281〜2,400 → 2,280','名前　HP1,081〜1,200 → 1,080']
 };
 const samples=new Map();
 const updatedNotes={
   mtE3:['HP540で翼を得て10点×4。HP420で甲羅を得て24点と防御30。HP300で完成体。'],
   mtE5:['手札・山札・捨て札で感染は最大5枚。卵5個なら57 → 51 → 45 → 39 → 33 → 27点。'],
   mtB2:['剛腕　48 → 63 → 90','百足　11×5 → 14×4 → 11×8','千眼　36＋負傷1 → 45＋混乱1 → 72＋火傷2','露出した脳　HP1,800 ／ 63 → 15×5 → 105。移動しても周期は続く。']
 };
 function sample(id,version){
   const cacheKey=id+'-'+version;
   if(samples.has(cacheKey))return samples.get(cacheKey);
   const g=new Run('chain',1).setAscension(0);
   g.stageBalance=version;
   g.relics=[];g.hp=g.max=2000;g.start(id);
   let list='';
   for(let i=1;i<=(id==='mtB1'?4:3);i++){
     if(g.labPending)g.labChoice(k.trialAt(g.labPending).id);
     const actions=k.order(g).filter(e=>e.hp).map(e=>{
       const p=g.intent(e),note=extra(p);
       return (g.enemies.length>1?short(e)+'　':'')+p.move.name+(p.hits?' '+shots(p.shots):'')+(note?' ・ '+note:'');
     });
     list+='<li><b>'+i+'T</b><span>'+actions.join('<br>')+'</span><strong>計 '+k.total(g)+'点</strong></li>';
     g.end();
   }
   const v=k.profile(version,0);
   const notes=version>=3&&id==='mtB2'?[
     '剛腕　'+v.fistHost.join(' → '),
     '百足　'+v.centipede.map((n,i)=>n+'×'+[5,4,8][i]).join(' → '),
     '千眼　'+v.thousand.map((n,i)=>n+'＋'+['負傷1','混乱1','火傷2'][i]).join(' → '),
     '露出した脳　HP'+fmt(g.foe.hp)+' ／ '+v.brain[0]+' → '+v.brain[1]+'×5 → '+v.brain[2]+'。移動しても周期は続く。'
   ]:version>=3&&id==='mtB3'?['針をすべて折ると0点。発射・不発ともに次のターンは筋力＋2のみ。']:
     version&&updatedNotes[id]||guideNotes[id]||[g.foe.tip];
   const value='<ol>'+list+'</ol><p>'+notes.join('<br>')+'</p>';
   samples.set(cacheKey,value);return value;
 }
 function info(id,g){
   const version=g?(g.stageBalance||0):Run.STAGE_BALANCE;
   const spec=version>=3?k.bossGuide(id,version):g?.encounterSpec?.(id)??encounters[id],live=g?.phase==='battle'&&g.stage===id;
   const notes=spec.notes?'<h4>生命維持　／　1〜3ターン目</h4><p>'+k.lifeSupport+'</p>'+
     spec.notes.map(text=>'<p class="labRule">'+text+'</p>').join(''):'';
   let ref=g;
   if(!live){
     ref=new Run('chain',1).setAscension(g?.ascent||0);
     ref.stageBalance=version;ref.relics=[];ref.start(id);
   }
   const rows=k.order(ref).filter(e=>e.hp).map(e=>{
     const p=ref.intent(e,party(ref)),note=extra(p);
     const lines=k.lines(ref,e);
     return '<div class="labUnit"><i style="'+art(id,e,ref)+'"></i><div><strong>'+e.name+'　HP '+fmt(e.hp)+' / '+fmt(e.max)+'</strong>'+
       '<div>'+p.move.name+(p.hits?' '+shots(p.shots)+'点':'')+(note?' ・ '+note:'')+'</div>'+
       '<b>'+condition(ref,e)+'</b>'+(lines.length>1?'　<span>ライン '+lines.map(fmt).join(' / ')+'</span>':'')+'</div></div>';
   }).join('');
   const current=live?status(g):null;
   const next=k.nextBossRate(ref);
   const rate=k.usesBossRates(id,ref.ascent,version)?'<p class="labHint"><b>基本攻撃 '+k.bossRate(ref)+'%　／　'+
     (next?next.turn+'ターン目から '+next.rate+'%':'現在の倍率は上限')+'</b><br>'+k.bossRule(id)+
     (ref.ascent===10?' 本編の連戦では2体目も初手の倍率から。':'')+'</p>':'';
   modal('変異実験棟　／　'+routeTypes[spec.kind][0],'<div class="labGuide"><h3>'+spec.name+'</h3>'+
     '<p class="labRule">HPバーの印に達したら、連撃や追撃を全て終えた直後に変異します。1回の行動で複数の印を越えると、途中の形態とその効果を飛ばします。</p>'+
     '<h4>◆ '+spec.trait+'</h4><p>'+(live&&spec.storyFight?k.eventRule(spec,g):spec.rule)+'</p>'+notes+rate+
     (current?'<p class="labHint">今の攻撃 '+k.total(g,party(g))+'点　／　'+current[0]+'　'+current[1]+'<br>'+current[2]+'　'+current[3]+strip(g)+'</p>':'')+
     rows+'<p class="labHint">'+spec.tip+'</p><details'+(live?'':' open')+'><summary>行動例　／　ソロ A0・変異前と変異後</summary>'+
     sample(id,version)+'</details><div class="labLinks">'+btn('foes:'+spec.kind,'敵図鑑')+btn('close','戻る','plain')+'</div></div>');
 }
 return {files,art,attributes,overlay,intent,markers,meter,banner,summary,trial,preview,clear,info,short};
})();

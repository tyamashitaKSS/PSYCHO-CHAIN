'use strict';
const yatoUI=(()=>{
 const signs=['雪','月','花'];
 const tones=['#94e9ff','#ffda79','#ff9cc5'];
 const names=['雪崩','月影','乱れ桜','秘剣・雪月花','九重雪月花'];
 const artName=id=>names[yatoKit.ids.indexOf(id)];
 // One set of silhouettes for the gauge, card corners, Zanshin and cut-ins.
 const repeat=(n,path)=>Array.from({length:n},(_,j)=>'<path transform="rotate('+360*j/n+')" d="'+path+'"/>').join('');
 const symbols=[
   '<g fill="none" stroke="currentColor" stroke-width="2.35" stroke-linecap="round" stroke-linejoin="round">'+
     repeat(6,'M0-4V-14M-4-11L0-7L4-11M0-4L3.46-2')+'</g>',
   '<path fill="currentColor" d="M3-14A14 14 0 1 0 14 4A11.5 11.5 0 0 1 3-14Z M9-12Q9-8 14-7Q9-6 9-2Q8-6 4-7Q8-8 9-12Z"/>',
   '<g fill="currentColor">'+repeat(5,'M0-1C-4-3-8-11-2.6-14.5L0-11.7L2.6-14.5C8-11 4-3 0-1Z')+
     '</g><circle r="3" fill="#ffdf83" stroke="#87224f" stroke-width="1"/>'
 ];
 function marks(seq){
   return [...seq].map(s=>{
     const i=signs.indexOf(s);
     return '<i class="yaMark" role="img" aria-label="'+s+'" style="--sign:'+tones[i]+'">'+
       '<svg viewBox="-16 -16 32 32" aria-hidden="true">'+symbols[i]+'</svg></i>';
   }).join('');
 }
 const versions={elias:'steam',violette:'sumire',ice:'queen',eye:'yato',blood:'koga',kanade:'concert'};
 function switcher(key){
   const base=Object.keys(versions).find(k=>k===key||versions[k]===key);
   return '<div class="yaSwitch" role="group" aria-label="'+heroes[base].name+'のスタイル">'+
     [base,versions[base]].map((k,i)=>btn('focusHero:'+k,i?'アナザー':'通常','','aria-pressed="'+(key===k)+'"')).join('')+'</div>';
 }
 function bindStyle(select){
   const styles=document.createElement('select');
   styles.dataset.yatoStyle='';
   const difficulty=document.createElement('div');
   difficulty.className='partyDifficulty';
   difficulty.setAttribute('aria-live','polite');
   select.after(styles);
   (select.closest('nav')||styles).after(difficulty);
   const showDifficulty=()=>{difficulty.innerHTML=difficultyMeter(style(select))};
   const update=()=>{
     const base=select.value;
     styles.hidden=!Object.hasOwn(versions,base);
     if(!styles.hidden){
       styles.setAttribute('aria-label',heroes[base].name+'のスタイル');
       const another=versions[base];
       styles.innerHTML='<option value="'+base+'">通常</option><option value="'+another+'">アナザー'+heroBetaLabel(another)+'</option>';
     }
     showDifficulty();
   };
   styles.addEventListener('change',showDifficulty);
   select.addEventListener('change',update);
   update();
 }
 function style(select){
   return Object.hasOwn(versions,select?.value)?select.nextElementSibling.value:select?.value;
 }
 function printed(c){
   const [n,b,d]=c.values||[];
   switch(c.code){
     case 'U01':return '敵1体のブロックを解除。'+n+'ブロック。雪が第一開眼なら印＋1。';
     case 'U02':return n+'枚引き、うち1枚まで保留。月が第一開眼なら印＋1。';
     case 'U03':return n+'ダメージ後、弱体1。花が第一開眼なら印＋1。';
     case 'U15':return '残心先頭が雪なら1コスト。'+n+'ダメージ。雪4個以上でブロックの半分、さらに残心雪雪で全量加算（最大20）。その後'+b+'ブロック。';
     case 'U16':return '残心先頭が月なら1コスト。'+n+'ダメージ。翌ターン追撃7。月4個以上で14、さらに残心月月で21。';
     case 'U18':return n+'ダメージ×2。花4個目から1個ごとに＋1回。さらに残心花花で＋1回。最大5回。';
     case 'U20':return '毎ターン発動枚数分、4個目の印を3個未満の別の印に移せる。'+(c.base?'1枚引く。':'');
     case 'R13':return n+'ダメージ。手札の剣技の先頭の印を写す。秘剣使用後は最大2個。';
     case 'R13b':return n+'ブロック。手札の剣技の末尾の印を写す。秘剣使用後は最大2個。';
     case 'R01':return '雪だけの剣技は各敵への初撃にブロックの半分を加算。最大10。';
     case 'R02':return '毎ターン最初に月だけの剣技で追撃を予約すると、同じ敵に8ダメージの追撃を追加。';
     case 'R14':return '花だけの剣技の連撃＋1回。花4個以上なら＋2回。上限を超えて加算。';
     case 'R03':return '対象への追撃を全て前倒し。その後'+n+'ダメージ。';
     case 'R05':return '全体に'+n+'ダメージ。攻撃予告の敵には脱力1、他の敵には弱体1。';
     case 'R06':return n+'ダメージ。今回第三開眼したら、第一開眼の印を1個追加。残心には含めない。';
     case 'R07':return '全体に'+n+'＋ブロック（最大'+b+'）ダメージ。雪4個以上で加算1.5倍、さらに残心雪雪で2倍。';
     case 'R08':return n+'ダメージ。翌ターンに追撃1＋対象の予約数（最大4発）。威力'+b+'、月4個以上で'+d+'、さらに残心月月で'+c.values[3]+'。';
     case 'R08b':return '全体に'+n+'ダメージ。今ターンの乱れ桜後、残る敵が1体なら追加で10ダメージ×2。';
     case 'R09':return n+'ダメージ×花の数。花4個以上かつ残心花花で＋2回。最低3回、最大8回。';
     case 'R10':return '残心の先頭が月なら無料。'+n+'ダメージ。秘剣前は今'+b+'ブロック、使用後は次ターンに'+d+'ブロック。';
     case 'R11':return '残心の先頭が花なら無料。全体'+n+'ダメージ。山札の剣技1枚を無料で手札へ。秘剣前は今1コスト以下、後は次ターンに2以下。';
     case 'R12':return '残心の先頭が雪なら無料。'+n+'ダメージ×2。秘剣前はもう1撃、使用後は次ターン全体に'+d+'ダメージ。';
     default:return c.desc;
   }
 }
 function title(c){
   const short=c.artNo===4?'九重':c.artNo===3?'秘剣':names[c.artNo];
   const name=c.ultimate?'<span class="yaArtFull">'+c.name+'</span><span class="yaArtShort" aria-label="'+c.name+'">'+short+'</span>':c.name;
   return '<strong'+(c.desc!==printed(c)?' data-ya-detail data-title="'+c.name+'" data-hint="'+c.desc+'"':'')+'>'+name+'</strong>';
 }
 function badge(c){
   if(c.ultimate)return '<span class="yaSeal">'+(c.artNo===4?'終':'奥')+marks(c.attribute)+'</span>';
   if(!c.marks)return '';
   return '<span class="yaMarks">'+marks(c.marks)+(c.flip?'<b>'+(c.chosen?(c.side?'裏':'表'):'返')+' ↺</b>':'')+'</span>';
 }
 function flash(strip,sign){
   const i=signs.indexOf(sign);
   if(i<0)return;
   strip.style.setProperty('--glint',tones[i]);
   strip.style.setProperty('--portrait',battleArt.background('select-yato.png','../'));
   strip.innerHTML='<svg viewBox="-19 -19 38 38" stroke="none"><circle r="18" fill="none" stroke="currentColor" stroke-width=".6"/>'+
     symbols[i]+'</svg>第三開眼<b>'+sign+'</b>';
 }
 function point(angle,r){
   const a=angle*Math.PI/180;
   return [80+Math.cos(a)*r,80+Math.sin(a)*r].map(n=>n.toFixed(2));
 }
 // Every dial owns its gradients. A predicted hand and a party replay can
 // briefly coexist while the old battle DOM is leaving the screen.
 let dialSerial=0;
 const dialEnamel=[
   ['#14345c','#2986bc','#c2fdff','#51daff','#1e7bc8'],
   ['#522f13','#ce8327','#fffdd0','#ffcf50','#e88021'],
   ['#56203f','#bc467a','#fff2ff','#ff89be','#de3872']
 ];
 const metal='<linearGradient id="@gold" x2=".24" y2="1">'+
   '<stop stop-color="#fff6bc"/><stop offset=".18" stop-color="#d69945"/><stop offset=".38" stop-color="#fff2ad"/>'+
   '<stop offset=".59" stop-color="#a05b2b"/><stop offset=".81" stop-color="#ffd883"/><stop offset="1" stop-color="#a35b25"/></linearGradient>';
 const dialDefs='<defs>'+metal+
   '<radialGradient id="@ground"><stop stop-color="#452052"/><stop offset=".54" stop-color="#1a1435"/><stop offset=".93" stop-color="#0a0618"/></radialGradient>'+
   '<radialGradient id="@iris" cx=".35" cy=".26" r=".8"><stop stop-color="#fffbe6"/><stop offset=".2" stop-color="#ffb6d9"/>'+
   '<stop offset=".59" stop-color="#f4358d"/><stop offset="1" stop-color="#701875"/></radialGradient>'+
   '<pattern id="@hatch" width="6" height="6" patternUnits="userSpaceOnUse" patternTransform="rotate(34)"><path d="M1 0V6" stroke="white" stroke-width="2.3"/></pattern>'+
   dialEnamel.map(([ink,shade,bright,gem,edge],i)=>
     '<radialGradient id="@ink'+i+'" cx=".5" cy=".25" r=".7"><stop stop-color="'+shade+'" stop-opacity=".62"/><stop offset="1" stop-color="'+ink+'" stop-opacity=".15"/></radialGradient>'+
     '<linearGradient id="@jade'+i+'" x1=".15" y1="0" x2=".75" y2="1"><stop stop-color="'+edge+'"/><stop offset=".34" stop-color="'+gem+'"/>'+
     '<stop offset=".52" stop-color="'+bright+'"/><stop offset=".7" stop-color="'+gem+'"/><stop offset="1" stop-color="'+edge+'"/></linearGradient>').join('')+
   '<path id="@gem" d="M-22.35-69.6 Q0-76.5 22.35-69.6 L22.5-67 19.9-60.6 17.9-59.6 Q0-65 -17.9-59.6 L-19.9-60.6 -22.5-67Z"/>'+
   '<path id="@spark" d="M0-6Q.9-1.1 4.8 0Q.8 1 0 6Q-.9 1-4.8 0Q-.9-1.1 0-6"/>'+
   '<g id="@knot" fill="url(#@gold)" stroke="#472536" stroke-width=".75" stroke-linejoin="round">'+
     '<path d="M-15-74 Q-6-78 -6-80 L0-77 6-80 Q6-78 15-74 L6-73 0-64 -6-73Z"/>'+
     '<path d="M0-84L6-74 0-62 -6-74Z"/><path d="M0-80L3-74 0-68 -3-74Z" fill="#541f48"/>'+
     '<path d="M0-80V-73L-3-74Z" fill="#fff9ce" stroke="none"/><path d="M0-73L3-74 0-68Z" fill="#ff9ac2" stroke="none"/>'+
   '</g></defs>';
 const dialRim='<circle r="77.8" fill="#1c1024" stroke="#201224" stroke-width="3"/>'+
   '<circle r="77.4" fill="url(#@ground)" stroke="url(#@gold)" stroke-width="2.6"/>'+
   '<circle r="75" fill="none" stroke="#d49653" stroke-width=".65"/>'+
   '<circle r="60.7" fill="none" stroke="url(#@gold)" stroke-width="1.7"/>'+
   '<circle r="58" fill="none" stroke="#f7c57c" stroke-opacity=".5" stroke-width="1" stroke-dasharray=".8 3"/>';
 // The three sectors use identical geometry. The two engraved leaves meet
 // a diamond on each boundary, keeping every run of three stones distinct.
 function sector(i){
   const angle=i*120-60;
   return '<g transform="rotate('+angle+')">'+
     '<path d="M-51.2-29.5A59 59 0 0 1 51.2-29.5Q29-4 0-13Q-29-4-51.2-29.5" fill="url(#@ink'+i+')"/>'+
     '<g fill="none" stroke="url(#@gold)" stroke-width="1.05">'+
       [1,-1].map(k=>'<g transform="scale('+k+' 1)"><path d="M0-15Q21-9 38-24Q44-29 49-29M21-18Q16-31 28-37Q39-42 38-33Q37-28 32-29Q28-30 31-33"/>'+
       '<path d="M22-20Q20-29 29-30Q24-25 22-20" fill="url(#@gold)" stroke="none"/></g>').join('')+
     '</g><path d="M-9-57Q0-61 9-57L0-53Z" fill="url(#@gold)"/>'+
     '<use href="#@spark" transform="translate(0 -55) scale(.68)" fill="#fff4c8"/>'+
     '<use href="#@knot" transform="rotate(-60)"/></g>';
 }
 function stones(i,count,old){
   let cells='';
   for(let j=0;j<3;j++){
     const state=count<=j?'empty':old<=j?'future':'lit';
     const light=state==='lit';
     cells+='<g transform="rotate('+(i*120-100+j*40)+')" color="'+tones[i]+'">'+
       '<use class="'+state+'" href="#@gem" fill="'+(light?'url(#@jade'+i+')':dialEnamel[i][0])+'"/>'+
       (state==='future'?'<use href="#@gem" fill="url(#@hatch)"/>':'')+
       '<path d="M-21-69Q0-75.6 21-69L17.6-67Q0-72 -17.6-67Z" fill="'+(light?'#fffce8':'currentColor')+'" opacity="'+(light?.76:.22)+'"/>'+
       '<path d="M-21-68L-16-65Q0-69 16-65L21-68 18.6-61.2Q0-66 -18.6-61.2Z" fill="#170d25" opacity=".22"/>'+
       (light?'<path d="M-4-68L0-71 4-68 0-65Z" fill="#fffef0"/>':'')+'</g>';
   }
   if(count>=3&&old>=3){
     cells+='<g transform="rotate('+(i*120-60)+')"><g class="yaSheen" style="--wait:'+(i*1.4)+'s">'+
       '<path d="M-11-66.7Q0-70 9-67.4Q0-66-11-66.7" fill="#fffde2"/>'+
       '<use href="#@spark" transform="translate(0 -68) scale(1.3)" fill="#fff"/></g></g>';
   }
   return cells;
 }
 function medallion(i,count,opened){
   const [x,y]=point(210+120*i,41);
   return '<g transform="translate('+x+' '+y+')" class="yaGlyph'+(opened?' opened':'')+'" color="'+tones[i]+'">'+
     '<circle r="18.8" fill="#0e0a21" stroke="url(#@gold)" stroke-width="1.45"/>'+
     '<circle class="yaHalo" r="16.55"/>'+
     '<g class="yaSign">'+symbols[i]+'</g>'+
     '<g transform="translate('+(i===1?-16:16)+' -12)"><circle r="9.4" fill="#170b23" stroke="url(#@gold)" stroke-width="1.7"/>'+
       '<text class="yaCount" y="5"'+(count>=10?' textLength="14" lengthAdjust="spacingAndGlyphs"':'')+'>'+count+'</text></g></g>';
 }
 function pupil(ready){
   return '<g class="yaPupil" transform="translate(80 80)">'+
     '<circle r="19" fill="#170d25" stroke="url(#@gold)" stroke-width="1.4"/>'+
     '<circle r="15.9" fill="url(#@ground)" stroke="#a47452" stroke-width=".8"/>'+
     '<path fill="url(#@gold)" d="M0-24L4-18 0-15-4-18Z M-30-3L-18-7-16 1-21 5Z M30-3L18-7 16 1 21 5Z M0 22L-4 17 0 13 4 17Z"/>'+
     (ready?
       '<path d="M-24 0Q0-25 24 0Q0 25-24 0Z" fill="#351137" stroke="url(#@gold)" stroke-width="2"/>'+
       '<circle class="yaIris" r="10.7" fill="url(#@iris)" stroke="#fff2cc" stroke-width=".9"/>'+
       '<path d="M0-10Q-8 0 0 10Q8 0 0-10" fill="#220720"/><use href="#@spark" fill="white" transform="translate(5 -4) scale(.88)"/>':
       '<path d="M-22-5 Q0 6 22-5Q0 15-22-5" fill="currentColor"/>'+
       '<path d="M-12 1l-4 5M12 1l4 5M0 3v6" stroke="currentColor" stroke-width="1.7"/>'+
       '<use href="#@spark" y="-7" fill="currentColor" transform="scale(.87)"/>')+'</g>';
 }
 function dial(g,before){
   const t=g.yato.turn;
   const ready=g.reserve.includes(yatoKit.ids[4]),spent=t.used.includes(yatoKit.ids[4]);
   let arcs='',glyphs='';
   signs.forEach((s,i)=>{
     arcs+=stones(i,t.count[s],before?.count[s]??Infinity);
     glyphs+=medallion(i,t.count[s],t.eyes.includes(s));
   });
   const svg='<svg viewBox="0 0 160 160" aria-hidden="true" class="'+(ready?'ready':spent?'spent':'')+'">'+dialDefs+
     '<g transform="translate(80 80)">'+dialRim+
     '<g class="yaArcs">'+arcs+'</g>'+sector(0)+sector(1)+sector(2)+'</g>'+
     glyphs+pupil(ready)+'</svg>';
   return svg.replaceAll('@','yaDial'+(++dialSerial)+'-');
 }
 const progress=t=>'剣技 '+(t.techniques?.length||0)+'/4';
 const totals=t=>signs.map(s=>s+t.count[s]).join(' ');
 function status(g){
   const y=g.yato;
   if(!y)return '';
   return '　印 '+totals(y.turn)+'　'+progress(y.turn)+
     '　開眼 '+(y.turn.eyes||'なし')+'　残心 '+(y.carry||'なし')+'　次 '+(y.next||'なし');
 }
 function handNames(g){
   return [...(g.hand||[]).map((id,i)=>g.yato?g.handCard(i).name:cards[id].name),
     ...(g.reserve||[]).map(id=>cards[id].name)].join(' ／ ');
 }
 function gauge(g,before){
   const y=g.yato,t=y.turn;
   const label=totals(t)+'。'+progress(t)+'。開眼順 '+(t.eyes||'なし')+'。残心 '+(y.carry||'なし')+'。次の残心 '+(y.next||'なし');
   const max=g.reserve.includes(yatoKit.ids[4])?'。九重雪月花が使用可能':t.used.includes(yatoKit.ids[4])?'。九重雪月花は使用済み':'';
   const counts=signs.map((s,i)=>'<b style="color:'+tones[i]+'">'+s+t.count[s]+'</b>').join(' ');
   const forecast=before?t.made.filter(id=>!before.made?.includes(id)).map(artName):[];
   return btn('yaHelp',dial(g,before)+'<span class="yaMemory"><span class="yaCounts">'+counts+'</span><span>'+progress(t)+'</span>'+
     '<span>残心 '+(marks(y.carry)||'―')+'</span><span>次 '+(marks(y.next)||'―')+'</span>'+
     (forecast.length?'<span class="yaComing">'+forecast.join('・')+'</span>':'')+'</span>',
     'yaGauge','aria-label="'+label+max+'。詳細を表示"');
 }
 function preview(sim){
   const dial=main.querySelector('.yaGauge');
   if(dial&&game?.yato){
     dial.outerHTML=gauge(sim?.yato?sim:game,sim?game.yato.turn:null);
     if(typeof battlePaint!=='undefined')battlePaint.dial(main);
   }
 }
 // A projected dial can be swapped many times while picking a card. Compare
 // only the two committed battle renders, never the contents of that SVG.
 const rendered=new WeakMap();
 function gainPlan(before,g){
   const y=g.yato,t=y.turn;
   const after={turn:g.turn,floor:g.floor,counts:signs.map(s=>Math.min(3,t.count[s])),made:t.made.slice(),eyes:t.eyes};
   const plan={after,marks:[],arts:[],cues:[]};
   if(!before||before.floor!==g.floor||before.turn>g.turn)return plan;
   const same=before.turn===g.turn,counts=same?before.counts.slice():[0,0,0];
   const {marks,arts,cues}=plan;
   function fill(i){
     if(i<0||counts[i]>=after.counts[i])return;
     const slot=counts[i]++,at=106+marks.length*86;
     marks.push({i,slot,at});
     cues.push(['ya-mark-'+['snow','moon','flower'][i],at,1+slot*.085]);
   }
   for(const s of (same?y.next:y.carry)||'')fill(signs.indexOf(s));
   // Extra stones from awakening and other card effects.
   counts.forEach((n,i)=>{while(counts[i]<after.counts[i])fill(i)});
   for(const id of after.made){
     if((same&&before.made.includes(id))||!g.reserve.includes(id))continue;
     const i=yatoKit.ids.indexOf(id);
     if(i>=0)arts.push(i);
   }
   if(!arts.length)return plan;
   const opening=same&&before.eyes.length<3&&t.eyes.length===3;
   plan.start=Math.max(opening?410:200,(marks.at(-1)?.at||0)+112);
   const first=arts.find(i=>i<4);
   if(first!=null){
     const triad=arts.includes(3);
     cues.push([triad?'ya-triad':'ya-forge',plan.start,triad?1:[1.09,.91,1.18][first]]);
   }
   if(arts.includes(4)){
     plan.peak=plan.start+365;
     cues.push(['ya-nine-rise',plan.start,1],['ya-nine-ready',plan.peak,1]);
   }
   return plan;
 }
 function gains(old,stage,g){
   const plan=gainPlan(rendered.get(old),g);
   rendered.set(stage,plan.after);
   if(!plan.cues.length)return;
   for(const cue of plan.cues)gameAudio.schedule(...cue);
   if(motion&&!window.matchMedia('(prefers-reduced-motion: reduce)').matches){
     yatoStyle.resonate(plan,names);
   }
 }
 function eyeText(a){
   const effects=[];
   if(a.block)effects.push('ブロック＋'+a.block);
   if(a.draw)effects.push(a.draw+'枚ドロー'+(a.retain?'・保留':''));
   if(a.flower)effects.push('各敵の初撃＋'+a.flower);
   return marks(a.s)+'<b>'+['','①','②','③'][a.stage]+'</b> '+effects.join('、');
 }
 function help(g){
   const y=g.yato,t=y.turn,b=y.bonus;
   const next=[b.block&&b.block+'ブロック',b.draw&&b.draw+'枚ドロー',b.energy&&'エネルギー＋'+b.energy,
     b.echo&&cards[b.echo].name,b.cards?.map(k=>cards[k].name).join('、'),b.all&&'全体に'+b.all+'ダメージ',
     ...y.shots.map(h=>yatoKit.sameTarget(h,g.enemies[h.i])?g.enemies[h.i].name+'に'+h.damage+'ダメージ':'')].filter(Boolean);
   modal('雪月花と魔眼', '<article class="yaGuide"><p>残心　'+(marks(y.carry)||'なし')+'　次の残心　'+(marks(y.next)||'なし')+
     '　開眼順　'+(marks(t.eyes)||'未開眼')+'</p><p>毎ターン、各魔眼は1回ずつ。複合印は左から判定。印の数は奥義を使っても減らない。</p>'+
     '<p>外周の光は各印の最初の3個、白い斜線は予告。数字は4個目以降も含む累計です。剣技自身の印や移動を反映して威力が決まります。</p>'+
     '<p><b>'+progress(t)+'</b>　残心込みで雪・月・花を各3個以上集め、同じターンに印付きの剣技を4種類以上使うと九重雪月花が使えます。表裏は別の技。強化版や複製は同じ技です。奥義と追加発動は数えません。</p>'+
     '<table><thead><tr><th>累計</th><th>第一開眼</th><th>第二開眼</th><th>第三開眼</th></tr></thead><tbody>'+
     signs.map(s=>'<tr><th>'+marks(s)+s+' × '+t.count[s]+'</th>'+[1,2,3].map(k=>'<td>'+eyeText(yatoKit.eye(s,k,g.awake)).split('</b> ')[1]+'</td>').join('')+'</tr>').join('')+
     '</tbody></table><p>最後の剣技の印をすべて次の自ターンに得る。残心では魔眼は開かない。返し刃はタップか上へのドラッグで表裏を選ぶ。</p>'+
     (next.length?'<p>次のターン　'+next.join(' ／ ')+'</p>':'')+
     (g.owns('s1_encore')?'<p>アンコール　ターン最初の攻撃が奥義なら、その場でもう1回発動する。</p>':'')+
     '<h4>奥義は各1枚まで・0コスト・ターン終了時に消滅</h4>'+
     yatoKit.ids.map((id,i)=>'<p>'+marks(['雪雪雪','月月月','花花花','雪月花','雪月花'][i])+(i===4?' 各3個＋剣技4種類':'')+'　<b>'+cards[id].name+'</b>　'+
       (t.used.includes(id)?'使用済み':g.reserve.includes(id)?'発動可能':'')+'<br>'+cards[id].desc+'</p>').join('')+'</article>');
 }
 function prediction(g,sim){
   if(!sim?.yato)return 'この面は使用できません';
   const now=g.yato.turn,t=sim.yato.turn,next=sim.yato.next;
   const eyes=[...t.eyes.slice(now.eyes.length)].map(s=>eyeText(yatoKit.eye(s,t.eyes.indexOf(s)+1,g.awake)));
   const arts=t.made.filter(id=>!now.made.includes(id)).map(artName);
   const power=g.activePowers.some(k=>cards[k].owner==='yato'&&cards[k].bossPower);
   return (eyes.length?'<div class="yaEyes">'+eyes.join('<br>')+'</div>':'')+
     '<div>'+totals(t)+'　'+progress(t)+'</div>'+
     (arts.length?'<div>成立する奥義　<b>'+arts.join('・')+'</b></div>':'')+
     '<div class="yaNext">この剣技で終えた場合</div><div>次の残心　'+marks(next)+'</div>'+
     (power?'<div>BLOOM　'+artName(yatoKit.bloom(next))+'</div>':'');
 }
 function same(g,i,held){
   return {floor:g.floor,turn:g.turn,id:(held?g.reserve:g.hand)[i],key:held?null:g.handKeys[i]};
 }
 function current(g,i,held,saved){
   if(g?.phase!=='battle'||busy||window.online?.finished||!g.canPlay(i,held))return false;
   const live=same(g,i,held);
   return Object.keys(saved).every(k=>live[k]===saved[k]);
 }
 function choose(i){
   const saved=same(game,i,false),id=saved.id;
   const parts=[0,1].map(side=>{
     const face=yatoKit.face(game,cards[id],side);
     const sim=game.previewPlay(i,game.target,false,{side},true);
     return '<section data-side="'+side+'">'+tile(id,'','performCard',{...face,cost:game.cost(i)})+
       '<div class="yaForecast">'+prediction(game,sim)+'</div>'+
       '<button class="yaPick">'+(side?'裏技':'表技')+'・'+face.name+'を選択</button></section>';
   });
   modal('返し刃　／　使う面を選択','<div class="yaChoices">'+parts.join('')+'</div>'+
     '<nav><span class="pointerOnly">選んだ札をドラッグして使用。タップで選び直せます。</span>'+
     '<span class="padOnly">表裏を決めたら、手札から同じ札を選んで使用します。</span>'+btn('close','取消')+'</nav>');
   for(const section of dialog.querySelectorAll('[data-side]')){
     const side=Number(section.dataset.side);
     for(const b of section.querySelectorAll('button'))b.onclick=()=>{
       dialog.close();
       if(!current(game,i,false,saved))return;
       if(window.online?.duo)online.send('selectYatoFace',i,{id,side,key:saved.key});
       else if(game.selectYatoFace(i,side)){journal.save(game);battle()}
     };
   }
 }
 function use(i,held){
   const c=held?game.heldCard(i):game.handCard(i);
   if(c.flip&&!c.chosen)return choose(i);
   const material=c.flip?{side:c.side}:undefined;
   const saved=same(game,i,held),target=game.target;
   const allowShift=c.marks&&yatoKit.canShift(game);
   const inspect=m=>game.previewPlay(i,target,held,m,true);
   const first=(allowShift||yatoKit.needsPick(game,c))&&inspect(material);
   const pick=first?.yatoPick;
   function finish(m){
     if(!current(game,i,held,saved)||!game.enemies[target]?.hp)return;
     if(game.target!==target)game.aim(target);
     commitCard(i,c.id,held,m);
   }
   function transfer(m){
     const view=allowShift&&(m===material?first:inspect(m));
     const shift=view?.yatoShift;
     if(!shift)return finish(m);
     const chooseShift=sign=>({...m,shift:[...(m?.shift||[]),sign]});
     const buttons=[...shift.to,''].map(sign=>{
       const sim=sign?inspect(chooseShift(sign)):view;
       const t=sim.yato.turn,arts=t.made.filter(id=>!game.yato.turn.made.includes(id));
       const text=sign?marks(shift.from)+' → '+marks(sign)+' '+sign+'に移す':'移さない';
       return '<button type="button" data-ya-shift="'+sign+'">'+text+'<br><small>'+
         totals(t)+'　'+progress(t)+(arts.length?'<br>'+arts.map(artName).join('・'):'')+'</small></button>';
     });
     modal('三光の巡り　／　'+shift.from+'の4個目',
       '<p>印を1個移せます。残心と開眼順は変化しません。「移さない」を選ぶと回数を消費しません。</p>'+
       '<nav class="yaShift">'+buttons.join('')+'</nav><nav>'+btn('close','取消')+'</nav>');
     for(const el of dialog.querySelectorAll('[data-ya-shift]'))el.onclick=()=>{
       const shift=el.dataset.yaShift;
       dialog.close();transfer(chooseShift(shift));
     };
   }
   if(!pick)return transfer(material);
   if(pick.kind==='reflect'){
     const secret=game.yato.turn.used.includes(yatoKit.ids[3]);
     pick.variants=pick.ids.map(id=>cards[id].marks?{...cards[id],desc:'写す印　'+yatoKit.reflected(c,id,secret)+'　／　'+cards[id].desc}:cards[id]);
   }
   const apply=slots=>transfer({...material,slots});
   if(['retain','reduce','reflect'].includes(pick.kind)){
     return chooseInHand(c.name,{...pick,faces:pick.ids,keys:first.handKeys,
       variants:pick.variants||pick.ids.map((id,j)=>first.handCard(j)),
       prompt:c.code==='U02'?'引いた札から保留する札を選択':undefined},apply);
   }
   pickCards(c,pick,slots=>{dialog.close();apply(slots)});
 }
 function compare(id){
   const pair=[0,1].map(side=>yatoKit.face(null,cards[id],side));
   return '<div class="yaCompare">'+pair.map((face,i)=>'<div>'+(i?'裏技':'表技')+'　'+marks(face.marks)+tile(id,'','',face)+(printed(face)===face.desc?'':'<span>'+face.desc+'</span>')+'</div>').join('')+'</div>';
 }
 function inspect(id){
   const c=cards[id],extra=c.ultimate||c.bossPower||c.code?.startsWith('Forge');
   const body=c.flip?compare(id):tile(id)+'<p>'+c.desc+'</p>';
   const toggle=c.base||c.upgrade;
   modal('雪月花と魔眼　／　'+(c.ultimate?'奥義':c.bossPower?'ボスパワー':c.code?.startsWith('Forge')?'天音・雪華双刃':tierLabels[c.rarity]),
     '<article class="yaInspect">'+body+
     (c.flip?'<p>返し刃　使用する面を選べます。印と効果は選んだ面に従います。</p>':'')+
     (c.ultimate?'<p>各ターン1枚。生成したターン限定。印・残心は変化しません。</p>':'')+
     '<nav>'+(toggle?btn('inspect:'+toggle,c.base?'強化前を見る':'強化後を見る','primary'):'')+
     btn('catalog:yato,'+(extra?'arts':c.rarity),'‹ 一覧に戻る')+'</nav></article>');
 }
 function relic(id){
   const r=relics[id],file=r.illustration||'web/yato/mirror.webp';
   return '<span class="relicIcon emblem '+r.rarity+'" style="background:url(assets/images/'+file+') center / cover no-repeat" data-relic="'+id+'" data-hint="" role="img" aria-label="'+r.name+'　'+r.desc+'"></span>';
 }
 return {gainPlan,gains,marks,status,handNames,flash,switcher,anotherKey:key=>versions[key],bindStyle,style,badge,printed,title,gauge,help,preview,choose,use,compare,inspect,relic};
})();

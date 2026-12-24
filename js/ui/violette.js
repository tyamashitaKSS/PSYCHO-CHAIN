'use strict';
const violetteUI=(()=>{
 const {suits,ranks,names,damage,face,value,options}=violetteKit;
 const gem=s=>'vtGem'+suits.indexOf(s);
 const label=c=>c.vRank?c.vSuit+ranks[c.vRank-7]+' '+c.name:c.name;
 function badge(c,i){
   if(c.vId===58||c.vId===59)return '<b class="vtRank vtJoker '+(c.vId===58?'vtGem1':'vtGem0')+'">JK</b>';
   if(!c.vRank)return '';
   const x=i==null?{s:c.vSuit,r:c.vRank}:value(game,c,game.handKeys[i]);
   const part=(a,changed)=>'<span class="'+(changed?'vtChanged':'')+'">'+a+'</span>';
   return '<b class="vtRank '+gem(x.s)+'">'+part(x.s,x.s!==c.vSuit)+part(ranks[x.r-7],x.r!==c.vRank)+'</b>';
 }
 function strip(list,original=list){
   return Array.from({length:5},(_,i)=>{
     const x=list[i],changed=face(x)!==face(original[i])||x?.joker!==original[i]?.joker;
     const mark=x?.joker?'<small class="vtWild '+x.joker+'">'+(x.joker==='red'?'赤':'黒')+'JK</small>':'';
     return '<b class="vtTile '+(x?gem(x.s):'vtBlank')+(changed?' vtGhost':'')+'">'+mark+(face(x)||'·')+'</b>';
   }).join('');
 }
 function panel(v){
   const notice=v.noticeBonus?'<strong title="犯行声明">＋'+v.noticeBonus+'</strong>':'';
   const times=violetteKit.repeatCount(v);
   const sleight=v.sleight?'<strong title="次の数字付きカードを追加記録">早業＋'+v.sleight+'</strong>':'';
   return '<div class="vtPanel">'+sleight+notice+(times>1?'<strong>×'+times+'</strong>':'')+'<div class="vtSlots">'+strip(v.record)+'</div><button data-vt="guide">役一覧</button><output aria-live="polite"></output></div>';
 }
 function pending(g){
   const q=g.violette?.pending[0];if(!q)return '';
   let rows,title;
   if(q.kind==='search'){
     title='コンセンサス　山札からあと'+q.count+'枚選択';
     rows=g.draw.map((id,i)=>[i,label(cards[id])]);
   }else if(q.kind==='keep'){
     title='隠しポケット　保留する札を選択';
     rows=handFX.ordered(g).map(({id,key},i)=>[key,(i+1)+'　'+label(cards[id])]);
   }else if(q.kind==='suit'){
     title='紋章の偽造　手札に付けるスートを選択';
     rows=q.choices.map(i=>[i,suits[i]+' '+['スペード','ハート','ダイヤ','クラブ'][i]]);
   }else if(q.signature){
     title='贋作師の署名　数字をコピーする札を選択';
     rows=handFX.ordered(g).filter(({key})=>q.keys.includes(key)).map(({id,key})=>{
       const x=value(g,cards[id],key);
       return [x.r,face(x)+' '+cards[id].name];
     });
   }else return ''; // Drawn cards use the in-battle rank picker.
   return '<section class="vtPending"><div><h3>'+title+'</h3><div class="vtGrid">'+rows.map(([k,l])=>'<button data-vpickkey="'+k+'">'+l+'</button>').join('')+'</div></div></section>';
 }
 const rankLabel=r=>r?ranks[r-7]:'変更しない';
 function positionPicker(){
   const bar=main.querySelector('.vtInline');
   if(!bar?.offsetParent)return;
   const controls=bar.offsetParent;
   bar.style.setProperty('--half',Math.ceil(bar.offsetWidth/2)+2+'px');
   // Deal animations move the visible card. Anchor to its final layout position.
   const targets=[...main.querySelectorAll('.hand .vtFocus')];
   const centers=targets.map(el=>{
     let x=el.offsetWidth/2;
     for(;el&&el!==controls.offsetParent;el=el.offsetParent)x+=el.offsetLeft;
     return x-controls.offsetLeft;
   });
   bar.style.setProperty('--center',centers.length?centers.reduce((a,b)=>a+b)/centers.length+'px':'50%');
   const box=bar.getBoundingClientRect(),base=controls.getBoundingClientRect().top;
   let gap=0;
   for(const plate of main.querySelectorAll('.field .plate')){
     const hp=plate.getBoundingClientRect();
     if(hp.right>box.left&&hp.left<box.right&&hp.bottom>base-box.height-5)
       gap=Math.max(gap,base-hp.top);
   }
   bar.style.bottom='calc(100% + '+(5+Math.min(gap,Math.max(0,base-box.height-10)))+'px)';
 }
 window.addEventListener('resize',positionPicker);
 function picker(title,focus=[],slots=[],onHand){
   const controls=main.querySelector('.controls');
   controls.querySelector('.vtInline')?.remove();
   handSelection={violette:true};
   preview(null);
   controls.querySelector('[data-do=end]').disabled=true;
   for(const b of main.querySelectorAll('.hand [data-do^="play:"]')){
     const j=Number(b.dataset.do.split(':')[1]);
     b.classList.toggle('vtFocus',focus.includes(j));
     b.classList.toggle('vtOption',slots.includes(j));
     b.disabled=!slots.includes(j);
     b.onclick=b.disabled?null:()=>{if(ready())onHand(j)};
   }
   const bar=document.createElement('aside');
   bar.className='vtInline';
   bar.setAttribute('aria-label',title);
   bar.innerHTML='<div class=vtHeading><b>'+title+'</b></div><div class="vtRow"></div>';
   controls.append(bar);
   queueMicrotask(positionPicker);
   return (text,fn,cls='')=>{
     const b=document.createElement('button');
     b.className=cls;
     b.innerHTML=text;
     b.onclick=()=>{if(bar.isConnected&&ready())fn()};
     bar.querySelector(cls==='vtNav'?'.vtHeading':'.vtRow').append(b);
   };
 }
 function bindRanks(g){
   const q=g.violette.pending[0];
   if(q?.kind!=='rank'||q.signature)return;
   const indices=q.keys.map(k=>g.handKeys.indexOf(k));
   const names=indices.map(j=>cards[g.hand[j]]?.name).join('・');
   const add=picker(names+' の数字を選択',indices);
   for(const r of q.choices)add(rankLabel(r),()=>respond(q,r),'vtNumber');
 }
 function respond(q,k){
   const arg=[q.kind,k];
   if(window.online?.duo)online.send('vAction',arg);
   else if(game.vAction(arg))render(true);
 }
 function choose(i,c,chosen=[],group){
   const key=game.handKeys[i],choices=options(game,c,i,chosen,handFX.ordered(game));
   const done=()=>{
     if(game.phase==='battle'&&game.handKeys[i]===key&&game.hand[i]===c.id)commitCard(i,c.id,false,chosen);
   };
   if(!choices.length)return done();
   const next=x=>choose(i,c,chosen.concat([x]));
   const hand=c.vId===7||c.vId===18;
   const slots=hand?[...new Set(choices.map(x=>x.value[0]))]:[];
   const title=hand?(group==null?(c.vId===7?'7にする手札を選択':'数字を変える手札を選択'):cards[game.hand[group]].name+' の数字を選択'):
     c.vId===13?'生成するカードを選択':'山札から引くカードを選択';
   const add=picker(c.name+'　'+title,group==null?[]:[group],slots,
     j=>c.vId===7?next([j,7]):choose(i,c,chosen,j));
   if(c.vId===7)add('変更せず攻撃',done);
   if(group!=null){
     for(const {value:x} of choices)if(x[0]===group)add(rankLabel(x[1]),()=>next(x),'vtNumber');
   }
   if(!hand)for(const {value:x} of choices){
     const d=cards[c.vId===13?(x[1]===7?'vt63':'vt64'):game.draw[x[0]]];
     add('<b class="'+gem(d.vSuit)+'">'+d.vSuit+ranks[d.vRank-7]+'</b><strong>'+d.name+'</strong><span>'+d.desc+'</span>',()=>next(x),'vtCandidate');
   }
   if(chosen.length)add('戻る',()=>choose(i,c,chosen.slice(0,-1)),'vtNav');
   add('キャンセル',()=>render(true),'vtNav');
 }
 const rules=['同じ数字2枚','異なるペア2組','同じ数字3枚','連番5枚','同じスート5枚','同数3枚と別のペア','同じ数字4枚','同じスートの連番','同じスートの10〜A','同じ数字5枚','同じスートのフルハウス','同じスート・数字5枚'];
 const examples=['♠7 ♥7','♠7 ♥7 ♣9 ♦9','♠7 ♥7 ♦7','♣7 ♠8 ♥9 ♦10 ♣J','♥7 ♥8 ♥10 ♥J ♥A','♠7 ♥7 ♣7 ♣9 ♦9','♠7 ♥7 ♦7 ♣7','♣7 ♣8 ♣9 ♣10 ♣J','♠10 ♠J ♠Q ♠K ♠A','♠7 ♥7 ♦7 ♣7 ♠7','♦9 ♦9 ♦9 ♦K ♦K','♥A ♥A ♥A ♥A ♥A'];
 function guide(v){
   const maps=Number(v.gap||0);
   const conditions=v.fourFlush?{4:'5枚中4枚以上が同じスート',7:'連番5枚のうち4枚以上が同じスート',8:'10〜Aの5枚のうち4枚以上が同じスート',10:'フルハウスのうち4枚以上が同じスート',11:'同じ数字5枚のうち4枚以上が同じスート'}:{};
   if(maps)conditions[3]='連番5枚。裏路地の地図×'+maps+'で成立時にエネルギー＋'+maps+'、'+maps+'枚引く。';
   modal('怪盗ヴィオレット ／ 役一覧','<p>新たに揃った役は下位役も含めて敵全体に発動。✓ はこの組で発動済み。5枚でリセット。</p>'+names.map((name,i)=>
     '<details class="vtGuide"><summary>'+(v.fired.includes(i)?'✓ ':'')+name+'<span>'+examples[i].split(' ').map(x=>'<b class="'+gem(x[0])+'">'+x+'</b>').join(' ')+'</span><strong>'+damage(i,v)+'</strong></summary>'+(conditions[i]??rules[i])+(v.gap&&[3,7].includes(i)?'（1つ抜けても可）':'')+'　基本 '+damage(i)+' → 全体 '+damage(i,v)+'</details>').join(''));
 }
 let detail='';
 function preview(sim){
   const out=main.querySelector('.vtPanel output'),v=sim?.violette;
   if(!out)return;
   const list=v?.preview?.length?v.preview:game.violette.record;
   main.querySelector('.vtSlots').innerHTML=strip(list,game.violette.record);
   const fx=v?.fx;
   if(!fx?.length){out.innerHTML='';return}
   const top=fx.reduce((a,b)=>damage(a.i)>=damage(b.i)?a:b);
   const total=fx.reduce((n,x)=>n+x.n,0);
   const count=new Map();
   for(const x of fx)count.set(x.i,(count.get(x.i)||0)+1);
   detail=Array.from(count,([i,t])=>'<div class="vtLine">'+names[i]+'　基本 '+damage(i)+' → 補正後 '+fx.find(x=>x.i===i).n+' × '+t+'<b>'+fx.find(x=>x.i===i).n*t+'</b></div>').join('')+'<p>敵全体 '+total+' ダメージ</p>';
   out.innerHTML='<button data-vt="detail">'+names[top.i]+'　'+fx.length+'連鎖　全体 '+total+'</button>';
 }
 const ready=()=>game?.phase==='battle'&&game.violette&&!busy&&!pendingEnd&&!combat.playing&&!dialog.open;
 document.addEventListener('click',e=>{
   if(!ready())return;
   const el=e.target.closest('[data-vpickkey]'),q=game.violette.pending[0];
   if(el&&q){
     respond(q,Number(el.dataset.vpickkey));
     return;
   }
   const action=e.target.closest('[data-vt]')?.dataset.vt;
   if(action==='guide')guide(game.violette);
   if(action==='detail')modal('成立予告',detail);
 });
 function inspect(e){
   const el=e.target.closest?.('.hand [data-do^="play:"]');
   if(handSelection?.violette||!el||!ready()||document.body.classList.contains('aiming'))return;
   const i=Number(el.dataset.do.split(':')[1]);
   preview(game.previewPlay(i,game.target));
 }
 let dismiss;
 document.addEventListener('pointerover',e=>{
   if(!game?.violette)return;
   clearTimeout(dismiss);
   if(e.target.closest('.hand,.vtPanel'))inspect(e);
   else if(e.pointerType==='mouse')dismiss=setTimeout(()=>{
     if(ready()&&!document.body.classList.contains('aiming'))preview(null);
   },300);
 });
 document.addEventListener('focusin',inspect);
 let timer;
 document.addEventListener('pointerdown',e=>{
   if(handSelection?.violette||!ready())return;
   const el=e.target.closest('.hand [data-do^="play:"]');
   if(el)inspect(e);
   if(el||e.target.closest('[data-vt="detail"]'))timer=setTimeout(()=>{
     if(!document.body.classList.contains('aiming')&&ready()&&main.querySelector('[data-vt="detail"]'))modal('成立予告',detail);
   },520);
 });
 for(const type of ['pointerup','pointercancel'])document.addEventListener(type,()=>clearTimeout(timer));
 document.addEventListener('keydown',e=>{if(e.key==='Escape'&&game?.violette)preview(null)});
 function animate({fx,lastHand}){
   if(!motion||!fx.length)return;
   const speed=effectSpeed();
   return Promise.all(fx.map(({i,n},j)=>new Promise(resolve=>{
     const last=j===fx.length-1;
     const tier=!last?0:i===8||i===11?4:i>=7?3:i>=3?2:1;
     setTimeout(()=>{
       const el=document.createElement('div');
       el.className='vtChain'+(last?' final':'');
       el.textContent=(j+1)+' CHAIN　'+names[i]+'　−'+n;
       el.dataset.tier=tier;
       if(tier>=2){
         const fan=document.createElement('div');fan.className='vtFan';
         lastHand.forEach((label,k)=>{
           const item=document.createElement('b');item.textContent=label;
           item.style.rotate=(k-(lastHand.length-1)/2)*12+'deg';fan.append(item);
         });
         el.append(fan);
       }
       document.body.append(el);
       const animation=el.animate([{opacity:0,transform:'scale(.8)'},{opacity:1,transform:'scale(1)',offset:.2},{opacity:1,offset:.78},{opacity:0,transform:'translateY(-16px)'}],{duration:[240,300,600,1200,2000][tier]/speed});
       animation.onfinish=animation.oncancel=()=>{el.remove();resolve()};
     },j*240/speed);
   })));
 }
 return {panel,pending,bindRanks,badge,choose,preview,animate};
})();

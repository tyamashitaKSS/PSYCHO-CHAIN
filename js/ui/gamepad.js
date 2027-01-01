'use strict';
(()=>{
 const nav=padNavigation;
 const notes=!document.querySelector('main');
 const body=document.body;
 const bar=document.createElement('aside');
 bar.id='padBar';bar.setAttribute('aria-label','コントローラーの操作');
 const remembered=new WeakMap();
 let active=false,layout='xbox',focus=null,root=null,screen='',dirty=false,refreshHints=false;
 let heldWheel=null,ink=null,ending=null,lastTime=0,term=null,detailOrigin=null;
 let pendingPotions=null;
 const battlefield=()=>!notes&&game?.phase==='battle'&&!!main.querySelector('.battle');
 const battle=()=>root===body&&battlefield();
 const aiming=()=>!notes&&cardCast.aiming;
 const selector='[data-rx="inspect"],[data-ya-detail],[data-status],[data-eye-cuts],[data-term],[data-foe],[data-relic],[data-power],.rxSlot[data-slot]';
 const signal=node=>document.dispatchEvent(new CustomEvent('pad-term',{detail:node}));
 const inHand=el=>el?.matches(nav.hand);
 const inMap=el=>el?.matches('.inking .stop');
 function view(owner){
   if(owner.matches('dialog'))return owner.className+'|'+(owner.querySelector('h3')?.textContent||'')+
     (owner.querySelector('.finaleControls button:first-child:not([hidden])')?'|next':'');
   if(notes)return 'notes';
   const room=main.firstElementChild;
   return [room?.classList[0],game?.phase,game?.floor,game?.turn,selected,!!handSelection,
     room?.dataset.wager,room?.dataset.bjAim,game?.bj?.pending?.kind,game?.bj?.round&&(game.bj.round.selected!=null?'exchange':game.bj.round.window?'hit':'deal'),
     game?.zen?.step,game?.sea?.step,!!room?.querySelector('.zenSky button:enabled'),
     !!room?.querySelector('.elDiscardHand'),!!room?.querySelector('.offers'),!!room?.querySelector('.vtInline')].join('/');
 }
 function mark(el,restore=false){
   refreshHints=true;
   if(focus!==el){
     if(!notes&&phoneBattle.mobile.matches)phoneBattle.close();
     if(focus?.matches('.jfSigil'))jeffUI.hide();
     if(focus&&document.activeElement===focus&&(el?.disabled||el?.closest('[inert]')))focus.blur();
     focus?.classList.remove('padFocus');
     term=null;signal(null);
   }
   focus=el||null;
   if(!focus)return;
   if(el.matches('.heroIcons button')&&!restore&&el.getAttribute('aria-pressed')!=='true')selectHero(el.dataset.do.split(':')[1]);
   el.classList.add('padFocus');
   if(!el.disabled&&!el.inert&&document.activeElement!==el)el.focus({preventScroll:true});
   nav.reveal(el);
   if(el.matches('.goodsItem,.rxSlot[data-slot],.rqJudge'))signal(el);
   const row=inHand(el)?[...el.closest('.rack').querySelectorAll(nav.hand)]:[];
   remembered.set(root,{el,key:nav.key(el),screen,index:row.indexOf(el)});
 }
 function sync(){
   dirty=false;
   refreshHints=true;
   if(!active)return;
   const potions=document.querySelector('.padPotionPanel[open]');
   if(potions&&!battlefield())potions.close();
   if(aiming()){
     if(!focus?.isConnected||document.querySelector('dialog[open]'))cardCast.choose('back');
     else return;
   }
   const owner=nav.scope(),id=view(owner);
   const changed=owner!==root||id!==screen;
   if(changed){
     stopEnd();
     if(heldWheel||ink)release(true);
     root=owner;screen=id;
   }
   // Repainting a dialog can also remove the hint bar without changing its title.
   const barHost=root.matches('dialog')?root:body;
   if(bar.parentElement!==barHost)barHost.append(bar);
   if(!changed&&focus&&nav.shown(focus)&&(!focus.disabled||inHand(focus)||inMap(focus)))return;
   const items=nav.choices(root);
   let saved=remembered.get(root);
   // Catalog and deck details repaint the same dialog instead of nesting.
   if(detailOrigin&&root===detailOrigin.owner&&id===detailOrigin.screen&&changed){
     saved=detailOrigin;detailOrigin=null;
   }else if(root===body)detailOrigin=null;
   let next;
   if(saved?.screen===id){
     next=items.includes(saved.el)?saved.el:items.find(el=>nav.key(el)===saved.key);
     if(!next&&saved.index>=0){
       const row=items.filter(inHand);
       next=row[Math.min(saved.index,row.length-1)];
     }
   }
   mark(next||nav.first(root,items),true);
 }
 // Avoid scanning the whole game every frame. Text counters, sprites and
 // damage effects are not changes to the set of selectable actions.
 const observer=new MutationObserver(records=>{
   if(dirty)return;
   for(const r of records){
     if(r.target===bar||bar.contains(r.target))continue;
     if(r.type==='attributes'||!focus?.isConnected||r.target===body||r.target===root||
        [...r.addedNodes,...r.removedNodes].some(n=>n.nodeType===1&&
          (n.matches('button,dialog,select,input,summary,.vtInline')||n.querySelector('button,select,input')))){
       dirty=true;break;
     }
   }
 });
 function start(kind,key){
   layout=kind;
   active=true;
   body.dataset.padLayout=kind;
   body.classList.add('padOn');
   if(notes)body.classList.add('padNotes');
   body.append(bar);
   observer.observe(body,{subtree:true,childList:true,attributes:true,attributeFilter:['open','inert','disabled','hidden','aria-disabled']});
   sync();
   if(root.padAssign&&key)root.padAssign(padInput.bindings(layout).indexOf(key));
   else if(root===body&&key)shortcut(key);
   hints();
 }
 function stopEnd(){
   if(ending)delete ending.button.dataset.padHolding;
   ending=null;bar.style.removeProperty('--hold');
 }
 function release(abort=false){
   if(heldWheel){heldWheel.padHold(false);heldWheel=null}
   if(ink){ink.padInk(abort?'cancel':'end');ink=null}
 }
 function stop(){
   if(!active)return;
   active=false;observer.disconnect();
   release(true);stopEnd();
   if(aiming())cardCast.choose('back');
   if(focus&&document.activeElement===focus)focus.blur();
   mark(null);
   root=null;screen='';lastTime=0;detailOrigin=null;pendingPotions=null;
   delete body.dataset.padLayout;
   body.classList.remove('padOn','padNotes');
   bar.remove();
 }
 function dismiss(){
   if(term){term=null;signal(null);return}
   if(!notes&&main.querySelector('.phonePreview'))return phoneBattle.close();
   if(!notes&&root===body&&main.querySelector('.jfTip'))return jeffUI.hide();
   if(ink)release(true);
   if(root.querySelector('.chart.inking')){
     root.querySelector('[data-ink=select]').click();
     const back=nav.choices(root).find(b=>b.matches('.destination'))||root.querySelector('[data-ink=pen]');
     return mark(back);
   }
   if(root.matches('dialog')){
     if(root.matches('.defeatScene,.finaleScene'))return root.querySelector('button:last-of-type')?.click();
     const back=root.querySelector('[data-vial-back],.upgrade-actions [data-do=upgradeList],[data-do^="deck:"],[data-do=offerUpgrades],[data-do^="catalog:"]:not(.filters *)')||
       (!root.querySelector('[data-volume]')&&root.querySelector('[data-do=records]'));
     if(back)return back.click();
     return root.close();
   }
   if(notes)return document.querySelector('a[href^="index.html"]')?.click();
   if(root!==body)return;
   if(busy)return;
   if(battle()){
     const back=main.querySelector('.vtNav,[data-do=elCancel],[data-do=bjCancel],[data-do=bjUnbet]:enabled,[data-do=cancel]');
     if(back)return back.click();
     if(selected>=0||handSelection||(game.elias||game.steam)&&eliasUI.showing(game))return cancel();
     return mark(nav.choices(body).find(b=>inHand(b)&&!b.disabled)||main.querySelector('[data-do=end]'));
   }
   if(focus?.closest('.heroDetails'))return mark(main.querySelector('.heroIcons [aria-pressed=true]'));
   main.querySelector('.roster [data-do=home],[data-rx=back]')?.click();
 }
 function choose(el){
   if(!el?.isConnected)return;
   if(!notes&&phoneBattle.mobile.matches)phoneBattle.close();
   if(term){term=null;signal(null)}
   if(inMap(el)){
     ink=el.closest('.chart');
     ink.padInk('start',el);return;
   }
   if(el.disabled)return;
   if(el.matches('select'))return padPanel.select(el);
   if(el.matches('input[type=range]'))return;
   if(el.matches('input:not([type=checkbox],[type=radio])'))return padPanel.keyboard(el);
   if(el.matches('.valveWheel')){
     heldWheel=el;el.padHold(true);return;
   }
   if(el.matches('.heroIcons button')){
     if(el.getAttribute('aria-pressed')!=='true')el.click();
     return mark(main.querySelector('.heroDetails .primary'));
   }
   if(el.matches('.rxSlot[data-slot]'))return vialUI.select(el);
   if(inHand(el)&&!handSelection&&!el.matches('[data-do^="elPick:"]'))return cardCast.select(el);
   if(el.matches('.card[data-do=""]')&&!el.onclick)return inspect(el);
   if(root.matches('dialog')&&el.matches('.list [data-do^="inspect:"],[data-do^="deckCard:"],[data-do^="upgradePreview:"],[data-do^="offerUpgrades:"]')){
     detailOrigin={owner:root,screen,key:nav.key(el)};
   }
   if(el.matches('a[href$=".jpg"],a[href$=".webp"],a[href$=".png"]')&&notes){
     const scene=document.createElement('dialog');
     scene.className='padPanel padPicture';
     const img=el.querySelector('img').cloneNode();
     scene.append(img);body.append(scene);
     scene.onclose=()=>scene.remove();scene.showModal();return;
   }
   el.click();
   if(el.matches('[data-ink]')&&el.isConnected){
     const chart=root.querySelector('.chart.inking');
     if(chart)mark(chart.querySelector('.here')||chart.querySelector('.available')||chart.querySelector('.stop'));
   }
 }
 function switchStyle(el){
   if(!el?.matches('.heroIcons [aria-pressed=true],.heroDetails .primary'))return;
   return main.querySelector('.yaSwitch [aria-pressed=false]');
 }
 function alternatives(el){
   if(!inHand(el)||handSelection||selected>=0||el.disabled)return;
   const [cmd,n]=el.dataset.do.split(':');
   if(cmd==='play'){
     const card=cards[game.hand[n]];
     if(card?.flip)return ()=>yatoUI.choose(+n);
     if(card?.actor===2)return ()=>duetUI.choose(+n,card,false);
   }
   if(cmd==='held'&&game.reserve[n]===duetKit.finale)return ()=>duetUI.choose(+n,cards[duetKit.finale],true);
 }
 function inspect(el){
   if(!el)return;
   const style=switchStyle(el);
   if(style){
     const confirm=el.closest('.heroDetails');
     style.click();
     return mark(main.querySelector(confirm?'.heroDetails .primary':'.heroIcons [aria-pressed=true]'));
   }
   const other=alternatives(el);
   if(other&&!busy&&!pendingEnd&&!main.querySelector('.dealing'))return other();
   if(inHand(el)&&phoneBattle.mobile.matches){
     if(main.querySelector('.phonePreview'))return phoneBattle.close();
     return phoneBattle.show(el);
   }
   const terms=[...(el.matches(selector)?[el]:[]),...el.querySelectorAll(selector)];
   if(!terms.length&&root.matches('dialog')){
     const book=el.closest('.lsSets');
     if(book){
       // Inspect the highlighted song first, even before pressing A.
       if(el.getAttribute('aria-pressed')==='false')el.click();
       const page=book.querySelector('[data-ls-page]:not([hidden])');
       const sections=el.matches('.lsToken')?['.lsDetail','.lsLevels']:['.lsLevels','.lsDetail'];
       const seen=new Set();
       for(const section of sections)for(const node of page.querySelectorAll(section+' [data-term]')){
         if(seen.has(node.dataset.term))continue;
         seen.add(node.dataset.term);
         terms.push(node);
       }
     }else{
       for(const node of root.querySelectorAll(selector)){
         if(node.closest('.lsSets')&&!node.getClientRects().length)continue;
         terms.push(node);
       }
     }
   }
   if(!terms.length)return;
   if(el.matches('.card'))terms.sort((a,b)=>Number(a.dataset.term==='コスト')-Number(b.dataset.term==='コスト'));
   term=terms[terms.indexOf(term)+1]||null;
   if(term)nav.reveal(term);
   if(term?.hasAttribute('data-tap-term')){
     // A scroll event from reveal() would otherwise immediately dismiss the tip.
     const selectedTerm=term;
     requestAnimationFrame(()=>{if(term===selectedTerm&&term.isConnected&&term.getClientRects().length)signal(term)});
   }else signal(term);
 }
 function slider(el,dir){
   const sign=dir==='left'?-1:1;
   const step=el.hasAttribute('data-volume')?5:1;
   if(sign<0)el.stepDown(step);else el.stepUp(step);
   padPanel.update(el);
 }
 function move(key,repeat){
   if(!focus)return;
   if(focus.matches('.seaBowl canvas')&&nav.directions[key]){
     const [x,y]=nav.directions[key];
     focus.padMove(x,y,repeat?35:15);return;
   }
   if(focus.matches('input[type=range]')&&['left','right'].includes(key))return slider(focus,key);
   if(key==='up'&&focus.matches('.heroIcons [aria-pressed=false]'))selectHero(focus.dataset.do.split(':')[1]);
   const items=nav.choices(root);
   const next=nav.move(focus,ink?items.filter(inMap):items,key);
   if(!next||focus===next)return;
   // Browsing every control with triggers must not change a character's
   // style as a side effect of passing over unrelated portraits.
   mark(next,!nav.directions[key]);
   if(ink)ink.padInk('move',next);
 }
 function changeAscent(field,step){
   const index=field.selectedIndex+step;
   if(!field.options[index]||field.options[index].disabled)return;
   field.selectedIndex=index;
   padPanel.update(field);
   if(root.matches('.padAscent')){
     const buttons=root.querySelectorAll('.padList button');
     buttons.forEach((el,i)=>el.setAttribute('aria-pressed',i===index));
     mark(buttons[index]);
   }
   refreshHints=true;
 }
 // Run screen-level shortcuts before card aiming and ordinary navigation.
 // Mark only the current heading so a repainted dialog loses its shortcut.
 function shortcut(key){
   if(notes||heldWheel||ink)return false;
   if(key==='leftBumper'||key==='rightBumper'){
     const field=main.querySelector('.roster #level:enabled');
     if(!field||root!==body&&!root.matches('.padAscent'))return false;
     changeAscent(field,key==='leftBumper'?-1:1);
     return true;
   }
   const cmd=key==='select'?'peek':key==='menu'?'settings':
     battlefield()&&({info:'potions',prev:'draw',next:'discard'})[key];
   if(!cmd)return false;
   const current=root===dialog&&dialog.querySelector('h3')?.dataset.padShortcut;
   const potion=cmd==='potions';
   if(potion&&vialUI.handLocked()){vialUI.notifyLock();return true}
   if(root.matches('.padPotionPanel')){
     if(potion){
       const back=root.querySelector('[data-vial-back]');
       if(back)back.click();else root.close();
       return true;
     }
     if(dialog.open)return false;
     root.close();
   }else if(root!==body&&!current&&!(potion&&(root===dialog||root.matches('.rqPicker,.jfChoice,.vtPending,.rxPending')))){
     return false;
   }
   if(current===cmd){
     dialog.close();return true;
   }
   const button=!potion&&main.querySelector('[data-do='+cmd+']:enabled');
   if(!button&&!potion)return false;
   if(busy||potion&&main.querySelector('.dealing')){
     if(potion&&!pendingEnd)pendingPotions={actor:game,turn:game.turn};
     return true;
   }
   if(aiming())cardCast.choose('back');
   if(potion)vialUI.potions();
   else{
     if(current)dialog.close();
     button.click();
     const heading=dialog.open&&dialog.querySelector('h3');
     if(heading)heading.dataset.padShortcut=cmd;
   }
   dirty=true;
   return true;
 }
 function press(key,repeat){
   refreshHints=true;
   if(dirty||!focus?.isConnected)sync();
   if(ending)stopEnd();
   pendingPotions=null;
   if(root.padAssign){
     if(!repeat)root.padAssign(padInput.bindings(layout).indexOf(key));
     return;
   }
   if(root.matches('.padConfig')&&key==='menu')return root.querySelector('[data-save-pad]').click();
   if(shortcut(key))return;
   if(aiming()){
     cardCast.choose(key);
     dirty=true;return;
   }
   if(key==='back')return dismiss();
   if(key==='guide'){
     if(root.matches('.padGuide'))return root.close();
     if(!heldWheel&&!ink)return padPanel.guide(layout);
   }
   if(root.matches('.padKeyboard')){
     if(key==='info')return root.querySelector('[data-erase]').click();
     if(key==='menu')return root.querySelector('.primary').click();
   }
   if(!notes&&root===body){
     const dance=main.querySelector('#zenith-solo .lane:enabled');
     if(dance){
       if(!repeat&&(key==='left'||key==='right'))main.querySelector('#zenith-solo .lane.'+key).click();
       return;
     }
   }
   if(key==='menu'&&root.matches('dialog'))return dismiss();
   if(key==='info'||key==='inspect')return inspect(focus);
   if(key==='ok')return choose(focus);
   if(battle()&&!busy&&!pendingEnd&&!main.querySelector('.dealing')){
     const picking=handSelection||selected>=0||main.querySelector('[data-do=elConfirm]');
     if(key==='end'){
       const finish=main.querySelector('[data-do=end]:enabled,[data-do=elConfirm]:enabled');
       if(!finish||combat.playing)return;
       if(picking)return mark(finish);
       finish.dataset.padHolding='';
       ending={button:finish,at:performance.now()};return;
     }
   }
   if(nav.directions[key]||['leftBumper','rightBumper','prev','next'].includes(key))move(key,repeat);
 }
 let lastHints='';
 function hints(){
   refreshHints=false;
   const [a,b,x,y,lb,rb,lt,rt,select,start,guide,detail]=padPanel.labels(layout);
   const rows=[];
   const add=(key,name,aux=false)=>rows.push('<span'+(aux?' class="padAux"':'')+'><kbd class="'+(key===a?'padOk':key===b?'padBack':key===y?'padEnd':'')+'">'+key+'</kbd>'+name+'</span>');
   const playing=battle();
   const level=!notes&&(root===body||root?.matches('.padAscent'))&&main.querySelector('.roster #level');
   if(root?.padAssign){
     add('十','割り当てを中止');
   }else if(root?.matches('.padConfig')){
     add('十','選択');add(a,focus?.hasAttribute('data-pad-bind')?'割り当て':'決定');add(b,'キャンセル');add(start,'保存');
   }else if(aiming()){
     if(cardCast.multi)add('← →','対象');
     add(a,'決定');add(b,'取り消す');
     if(cardCast.canSwitch())add(detail,'通常 / 本奏');
   }else if(root?.matches('dialog')&&root.querySelector('.padPotions')){
     if(root.querySelector('.padBottle button:enabled')){
       add('↑ ↓','薬瓶');add('← →','使用・捨てる');add(a,'決定');
     }
     add(b,'戻る');add(x,'閉じる');
   }else if(root?.matches('.padKeyboard')){
     add(a,'入力');add(x,'一字消す');add(start,'入力完了');add(b,'戻る');
   }else if(inMap(focus)){
     add('十','地点');add(a,focus.closest('.erasing')?'消す':'印を付ける');add(b,'選択に戻る');
     if(!focus.closest('.erasing'))add(a+' ＋ 十','線を引く');
   }else if(focus?.matches('.seaBowl canvas')){
     add('十','ポイを移動');add(a,'すくう');add(lt+' / '+rt,'項目移動');
   }else if(focus?.matches('.valveWheel')){
     add(a,'押して排水・離して給水');
   }else if(!notes&&root===body&&main.querySelector('#zenith-solo .lane:enabled')){
     add('←','左のステップ');add('→','右のステップ');
   }else{
     const field=focus?.matches('input[type=range]');
     const picking=playing&&(handSelection||selected>=0||main.querySelector('[data-do=elConfirm]'));
     add(field?'← →':'十',field?'調整':'選択',playing);
     if(!field)add(a,focus?.disabled?'使用不可':focus?.matches('.bjWagerCard')?'BETで開始':focus?.matches('.bjFoe[aria-pressed=false]')?'標的を選択':focus?.matches('.unit[data-do]')?'状態を確認':inHand(focus)&&!picking?'カード選択':'決定');
     add(b,'戻る');
     if(!notes&&switchStyle(focus))add(x,'スタイル切替');
     else if(focus&&!notes&&(alternatives(focus)||inHand(focus)&&phoneBattle.mobile.matches||focus.matches(selector)||focus.querySelector(selector)||root.matches('dialog')&&root.querySelector(selector))){
       add(battlefield()?detail:x,alternatives(focus)?'モード選択':'詳細');
     }
     if(playing){
       if(!game?.bj?.round&&!game?.bj?.pending&&(!picking||main.querySelector('[data-do=end]:enabled,[data-do=elConfirm]:enabled')))add(y,picking?'決定へ':main.querySelector('.cancelEnd')?'長押しで取消':'長押しで終了');
     }else if(level)add(lb+' / '+rb,'アセンション A'+level.value);
     else if(root?.matches('dialog')||notes)add('右スティック','スクロール');
     else add(lt+' / '+rt,'前後');
   }
   if((playing||battlefield()&&root===dialog)&&!vialUI.handLocked())add(x,'ポーション');
   if(playing){add(lt,'残り山札');add(rt,'捨て札')}
   if(!notes&&root===body&&!heldWheel&&!ink){
     if(main.querySelector('[data-do=peek]'))add(select,'マップ');
     if(main.querySelector('[data-do=settings]'))add(start,'設定');
   }
   if(!aiming()&&!root?.padAssign)add(guide,'操作ガイド',true);
   const html=rows.join('');
   if(html!==lastHints){bar.innerHTML=lastHints=html}
 }
 function tick(now,keys,axes){
   if(!active)return;
   if(dirty)sync();
   if(pendingPotions){
     if(!battle()||game!==pendingPotions.actor||game.turn!==pendingPotions.turn||pendingEnd||vialUI.handLocked())pendingPotions=null;
     else if(!busy&&!main.querySelector('.dealing')){
       pendingPotions=null;
       shortcut('info');
     }
   }
   if(ending){
     const {button,at}=ending;
     if(!keys.has('end')||!button.isConnected||button.disabled||busy||!battle())stopEnd();
     else if(now-at>=480){stopEnd();button.click()}
     else bar.style.setProperty('--hold',(now-at)/4.8+'%');
   }
   if(!aiming()&&lastTime&&focus)nav.scroll(root,focus,axes,Math.min(now-lastTime,45));
   lastTime=now;
   if(refreshHints)hints();
 }
 window.addEventListener('resize',()=>{
   if(active&&focus?.isConnected)nav.reveal(focus);
 });
 padInput.listen({start,stop,press,release,tick});
})();

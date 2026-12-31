'use strict';
// The animation sheets are sampled one frame at a time; game state never waits on an image.
const sumireFX=(()=>{
  const atlas={
    'bet1':[4,4,16,208,208,720],
    'bet2':[4,4,16,208,208,720],
    'switch-token':[4,4,16,208,208,720],
    'payout-coin':[4,4,16,208,208,720],
    'violet-bloom':[5,4,20,208,208,900],
    'ring':[4,6,24,208,208,1008],
    'roulette-burst':[4,6,24,208,208,1440],
    'chain-fireworks':[4,6,24,320,180,1680],
    'confetti':[4,6,24,320,180,2160],
    'coin-rain':[6,5,30,320,180,2700],
    'coin-fountain':[6,5,30,320,180,2580],
    'card-sweep':[4,4,16,320,180,640],
    'exchange':[4,4,16,320,180,672],
    'pierce':[4,3,12,320,180,432],
    'guard':[4,4,16,208,208,736],
    'wing':[4,4,16,208,208,768],
    'reels':[6,5,30,320,180,2895],
    'ribbon-wipe':[4,3,12,320,180,432],
    'win-1':[4,6,24,320,180,1551],
    'win-2':[4,6,24,320,180,1551],
    'win-3':[4,6,24,320,180,1551],
    'win-4':[4,6,24,320,180,1551],
    'hit':[4,4,16,320,180,1079],
    'stand':[4,4,16,320,180,1079],
    'bust':[4,4,16,320,180,1079],
    'switch':[4,4,16,320,180,1079],
    'free':[4,4,16,320,180,1079],
    'bonus7':[4,4,16,320,180,1079],
    'bonus77':[4,4,16,320,180,1079],
    'bonus777':[4,4,16,320,180,1079],
    'all-in':[4,4,16,320,180,1079],
    'transfer':[4,4,16,320,180,576],
    'transfer-hit':[5,4,20,208,208,640],
    'hand-return':[4,4,16,320,180,624],
    'chain-any':[4,6,24,320,180,1431],
  };
  const poses={
    charge:[4,1,672,378,[95,85,75,135]],
    edge:[3,2,768,384,[105,90,64,137,140,276]],
    parry:[2,2,627,627,[90,60,100,130]],
    throw:[4,1,672,378,[100,80,55,105]],
    bow:[4,1,672,378,[155,200,300,215]],
    finale:[4,2,360,200,[110,87,105,90,98,71,140,276]],
  };
  const root='assets/images/web/sumire/',images=new Map();
  const reduced=()=>!motion||matchMedia('(prefers-reduced-motion: reduce)').matches;
  function image(file){
    if(typeof battleArt!=='undefined')return battleArt.image('sumire/'+file+'.webp');
    if(!images.has(file)){
      const img=new Image();img.decoding='async';img.fetchPriority='low';img.src=root+file+'.webp';images.set(file,img);
    }
    return images.get(file);
  }
  // Keep the pose selection identical for speculative loads and playback.
  const attackPose=key=>[1,10,13,37,44].includes(key)?'throw':'edge';
  function warm(g){
    if(reduced()||globalThis.navigator?.connection?.saveData)return;
    const b=g.bj,t=b?.turn,hand=(b?g.hand:g.deck)||[];
    const files=new Set(['battle/sheets/throw','fx/atlas/bet2','fx/atlas/card-sweep','scenes/scene-0']);
    for(const id of hand){
      const c=cards[id];
      if(c?.owner!=='sumire')continue;
      if(c.bossPower||c.bj===58){
        files.add('battle/sheets/charge').add(c.bossPower?'cutins/cut-4':'cutins/forge-cut')
          .add(c.bossPower?'fx/atlas/reels':'fx/atlas/bonus77');
      }else if(c.bj===41)files.add('fx/atlas/payout-coin');
      else if(c.preHit)files.add('fx/atlas/switch-token');
      else if(c.type==='攻撃')files.add('battle/sheets/'+attackPose(c.bj)).add('fx/atlas/pierce');
      else if(c.type==='パワー')files.add('battle/sheets/charge').add('fx/atlas/violet-bloom');
      else files.add('battle/sheets/parry').add('fx/atlas/guard');
    }
    // A natural can follow the first bet. Prepare the reveal before the
    // result, but keep the large numbered prizes one step ahead of play.
    files.add('cutins/cut-1').add('table/back').add('fx/type/blackjack').add('battle/hurt');
    if(b?.round){
      files.add('fx/atlas/hit').add('fx/type/stand');
      if(g.awake==='sumire0'&&!t.allIn)files.add('fx/atlas/all-in').add('battle/sheets/charge');
    }
    // Only an ace or a ten in the visible hand can pay on the first
    // two cards. Never consult the hidden shoe or advance the game's RNG.
    const natural=b&&!b.round&&hand.some(id=>{
      const c=cards[id];
      return !c?.temporary&&(c?.num===1||c?.num===10);
    });
    if(b?.round||natural){
      const next=natural?1:t.wins-(t.chainStart||0)+1,grand=g.bossPower==='JACKPOT'&&next%3===0;
      files.add('fx/atlas/'+prize(next,grand)).add('fx/atlas/coin-fountain').add('fx/atlas/confetti')
        .add('table/chips/gold').add('table/chips/violet').add('cutins/cut-'+(grand?4:next===1?2:3));
      if(next>1)files.add('battle/sheets/finale').add('fx/atlas/chain-fireworks').add('fx/atlas/coin-rain');
      else files.add('battle/sheets/edge');
      if(g.enemies?.filter(e=>e.hp).length>1)files.add('fx/atlas/transfer').add('fx/atlas/transfer-hit');
      if(t.cashBonus)files.add('fx/atlas/payout-coin').add('fx/atlas/ring').add('fx/atlas/roulette-burst');
      if(grand)files.add('fx/atlas/reels').add('fx/type/jackpot').add('scenes/scene-4');
      else if(g.bossPower==='JACKPOT')files.add('fx/atlas/bonus'+(next%3===1?7:77));
    }
    if(b?.round)files.add('fx/atlas/bust').add('fx/atlas/stand');
    if(typeof battleArt!=='undefined'){
      // Build the common sheet timelines while their art is being warmed.
      // Prize graphics, fireworks and chips reuse these grids.
      for(const id of ['bet2','win-1','coin-fountain']){
        const [cols,rows,frames]=atlas[id];
        sequence(cols,rows,frames);
      }
      const url=f=>'sumire/'+f+'.webp';
      if(natural){
        const next=['fx/atlas/win-1','cutins/cut-1'];
        for(const file of next)files.delete(file);
        battleArt.warm(next.map(url),false,'next');
      }
      battleArt.warm(Array.from(files,url),false);
    }else for(const file of files)image(file);
  }
  function layer(parent,cls,file){
    const span=document.createElement('span');
    span.setAttribute('aria-hidden','true');
    span.className=cls;
    if(file)span.style.backgroundImage='url("'+root+file+'.webp")';
    parent.append(span);return span;
  }
  function tween(el,frames,duration,delay=0,easing='linear',remove=true){
    const anim=el.animate(frames,{duration,delay,easing,fill:'both'});
    anim.playbackRate=effectSpeed();
    if(remove)anim.onfinish=anim.oncancel=()=>el.remove();
    return anim;
  }
  // All uniform sheets of a given grid share the same positions. Poses
  // keep their individual cel lengths, including the fast return throw.
  const grids=new Map();
  function sequence(cols,rows,frames,delays,ms){
    const grid=cols+'x'+rows+'/'+frames;
    if(!delays&&grids.has(grid))return grids.get(grid);
    let clock=0;
    const keys=Array.from({length:frames},(_,k)=>{
      const x=k%cols/Math.max(1,cols-1)*100,y=Math.floor(k/cols)/Math.max(1,rows-1)*100;
      const offset=delays?clock/ms:k/frames;
      if(delays)clock+=delays[k];
      return {backgroundPosition:x+'% '+y+'%',offset:Math.min(1,offset),easing:'steps(1,end)'};
    });
    keys.push({...keys.at(-1),offset:1});
    if(!delays)grids.set(grid,keys);
    return keys;
  }
  function sheet(el,cols,rows,frames,w,h,ms,delay,delays){
    el.style.aspectRatio=w+'/'+h;
    el.style.backgroundSize=100*cols+'% '+100*rows+'%';
    tween(el,sequence(cols,rows,frames,delays,ms),ms,delay);
  }
  function effect(parent,id,cls,time,delay=0){
    const [cols,rows,frames,w,h,total]=atlas[id];
    const el=layer(parent,'bjSheet '+cls,'fx/atlas/'+id);
    el.dataset.effect=id;
    sheet(el,cols,rows,frames,w,h,time||total,delay);
    tween(el,[{opacity:0},{opacity:1,offset:.05},{opacity:1,offset:.88},{opacity:0}],time||total,delay,'linear',false);
    return el;
  }
  function pose(sprite,key,timing){
    if(!sprite||reduced())return;
    sprite.querySelector('.bjMove')?.remove();
    const [cols,rows,w,h,normal]=poses[key],delays=timing||normal,duration=delays.reduce((sum,n)=>sum+n,0);
    const s=layer(sprite,'bjMove','battle/sheets/'+key);
    sheet(s,cols,rows,delays.length,w,h,duration,0,delays);
  }
  function react(sprite,n,guard){
    if(!sprite)return;
    if(!n){delete sprite.dataset.bjPose;return}
    if(guard)pose(sprite,'parry');
    else sprite.dataset.bjPose=n===2?'hurt':n===1?'thrust':'finale';
  }
  function cue(name,delay=0,rate=1,stage){
    if(!delay){gameAudio.play('bj-'+name,rate);return}
    const run=game;
    // Moving on to the next hand skips the previous cut-in and its
    // unplayed sounds. Keep a new sword swing or shuffle easy to hear.
    setTimeout(()=>{if(game===run&&(!stage||stage.isConnected))gameAudio.play('bj-'+name,rate)},delay/effectSpeed());
  }
  function flash(parent,file,ms,delay=0){
    const art=layer(parent,'bjCut',file);
    tween(art,[{opacity:0,clipPath:'inset(46% 0 46% 0)'},{opacity:.97,clipPath:'inset(0 0 0 0)',offset:.22},
      {opacity:.88,clipPath:'inset(0 0 0 0)',offset:.68},{opacity:0,clipPath:'inset(0 0 0 0)'}],ms,delay);
  }
  const paths=[];
  function coinPath(k){
    // Use the payout's actual bounds (shorter than the field on phones).
    // Translation precedes rotation so the parabolic arc and spin retain
    // their old centres, without relaying out every chip on every frame.
    const vx=(10+(k*41%49))*(k%2?1:-1),vy=64+(k*31%78);
    return Array.from({length:23},(_,i)=>{
      const t=i/22,x=t*vx,y=-vy*2*t+(vy*2+54)*t*t;
      return {transform:'translate('+x+'cqw,'+y+'cqh) rotate('+((k%2?1:-1)*t*510)+'deg) rotateY('+t*(432+90*(k%8))+'deg)',
        opacity:Math.min(1,t*12,(1-t)*5)};
    });
  }
  function coins(parent,count,duration,delay){
    for(let k=0;k<count;k++){
      const coin=layer(parent,'bjFlyingChip','table/chips/'+(k%4?'gold':'violet'));
      coin.style.width=(2.2+(k%5)*.48)+'%';
      const frames=paths[k]??=coinPath(k);
      // Each arc ends at zero opacity. Let the payout or cash stage remove
      // all chips together, without invalidating layout at every landing.
      tween(coin,frames,duration*(.7+.3*((k*7%17)/17)),delay+((k*31)%130),'linear',false);
    }
  }
  // Deal only the face recorded by the hit. The game may already have
  // dealt another hand by the time this plays, especially on a streak.
  function turnCard(view,face,gold,duration,slot,assisted){
    // Spend the extra time only on the turn through the edge of the card.
    // The lift from the shoe and the landing keep their normal speed.
    const at=t=>500*t+(duration-500)*Math.max(0,Math.min(1,(t-.16)/.30));
    const move=(el,frames)=>tween(el,frames.map(f=>f.offset==null?f:{...f,offset:at(f.offset)/duration}),duration);
    const node=layer(view,'bjDraw'+(gold?' bjDrawGold':''));
    node.dataset.face=face;
    const shade=layer(node,'bjDrawShade');
    const tray=layer(node,'bjDrawTray');
    const pile=layer(tray,'bjDrawPile','table/back');
    if(assisted){
      const note=layer(tray,'bjSearchNote');
      note.textContent='上から'+assisted+'枚目';
      move(note,[{opacity:0,transform:'translateY(45%)'},{opacity:1,offset:.15,transform:'none'},
        {opacity:1,offset:.7},{opacity:0,transform:'translateY(-18%)'}]);
    }
    const fly=layer(tray,'bjDrawFly');
    const aura=layer(fly,'bjDrawAura');
    const card=layer(fly,'bjDrawCard');
    const back=layer(card,'bjDrawBack','table/back');
    const front=layer(card,'bjDrawFront',sumireUI.faceArt(face));
    for(const side of [back,front]){
      const shine=layer(side,'bjDrawShine');
      tween(shine,[{transform:'translateX(-155%)'},{transform:'translateX(155%)'}],
        side===back?at(.30):at(.72)-at(.36),side===back?0:at(.36));
    }
    const table=view.parentElement.querySelector('.bjTable');
    const target=slot||table?.querySelector('.bjLatest');
    let landing='translate(-50%,20%) rotate(-6deg) rotateX(0deg) scale(.6)';
    if(target){
      const from=tray.getBoundingClientRect(),to=target.getBoundingClientRect();
      const x=to.left-from.left+(to.width-from.width)/2,y=to.top-from.top+(to.height-from.height)/2;
      landing='translate('+x+'px,'+y+'px) rotate('+(slot?-9:4)+'deg) rotateX(0deg) scale('+target.offsetWidth/from.width+')';
      target.animate([{opacity:0},{opacity:0}],at(.96)).playbackRate=effectSpeed();
    }
    // Don't show the new total before the flip, or the next free pair
    // while the winning card is still travelling to its reveal.
    if(table){
      const hidden=slot?[table]:table.querySelectorAll('.bjScore strong,.bjAdvice,.bjExtra');
      for(const el of hidden)el.animate([{opacity:0},{opacity:0,offset:.8},{opacity:1}],
        slot?duration+210:duration*.6).playbackRate=effectSpeed();
    }
    move(shade,[{opacity:0},{opacity:1,offset:.13},{opacity:1,offset:.67},{opacity:0}]);
    move(pile,[{opacity:0},{opacity:1,offset:.1},{opacity:1,offset:.64},{opacity:0,offset:.93},{opacity:0}]);
    move(fly,[
      {transform:'var(--bj-top-card)',opacity:0},
      {transform:'var(--bj-top-card)',opacity:1,offset:.09},
      {transform:'translate(37%,-4%) rotate(5deg) rotateX(14deg) scale(.94)',offset:.22},
      {transform:'translate(-15%,-16%) rotate(-10deg) rotateX(5deg) scale(1.09)',offset:.36},
      {transform:'translate(-48%,-7%) rotate(-7deg) rotateX(0deg) scale(1.04)',offset:.49},
      {transform:'translate(-51%,-5%) rotate(-6deg) rotateX(0deg) scale(1)',offset:.69,easing:'cubic-bezier(.5,0,.65,1)'},
      {transform:landing,opacity:1,offset:.96},{transform:landing,opacity:0}
    ]);
    move(card,[{transform:'rotateY(180deg)'},{transform:'rotateY(180deg)',offset:.16},
      {transform:'rotateY(90deg)',offset:.31},{transform:'rotateY(-6deg)',offset:.46},
      {transform:'rotateY(0deg)',offset:.53},{transform:'rotateY(0deg)'}]);
    move(aura,[{opacity:0,transform:'scale(.7)'},{opacity:.5,offset:.21},{opacity:1,transform:'scale(1.12)',offset:.48},
      {opacity:.76,offset:.7},{opacity:0,transform:'scale(1)'}]);
    if(gold){
      cue('gleam',at(.33),1.12,view);
      glints(fly,duration);
    }
    cue('flip',at(.19),1,view);
    tween(node,[{opacity:1},{opacity:1}],duration);
  }
  function glints(fly,duration){
    for(let i=0;i<12;i++){
      const star=layer(fly,'bjDrawStar'),angle=i*Math.PI/6,r=i%2?1.38:1;
      const path=n=>'translate('+Math.cos(angle)*n*r+'%,'+Math.sin(angle)*n*r*1.3+'%)';
      tween(star,[{transform:path(270)+' scale(.2)',opacity:0},
        {transform:path(410)+' scale(1)',opacity:1,offset:.35},
        {transform:path(605)+' scale(.25)',opacity:0}],duration*.44,duration*(.27+i%3*.07));
    }
  }
  // Capture the two original slots before the hand is repainted. A winning
  // exchange may already have dealt a different pair or ended the fight.
  const exchangeOrigins=new WeakMap();
  function prepareExchange(events){
    if(reduced())return;
    const swap=events.find(e=>e[2]==='blackjack'&&e[1]==='exchange')?.[3];
    if(!swap)return;
    exchangeOrigins.set(swap,{
      hand:main.querySelector('.hand .bjPicked')?.getBoundingClientRect(),
      table:main.querySelector('.bjPips .bjLatest')?.getBoundingClientRect()
    });
  }
  function exchangeCards(view,actor,swap,won,duration){
    const battle=view.closest('.battle'),before=exchangeOrigins.get(swap);
    const index=actor.handKeys?.indexOf(swap.returnKey);
    const hand=battle.querySelector('.hand [data-do="play:'+(index>=0?index:swap.slot)+'"]');
    const table=battle.querySelector('.bjTable'),pip=table?.querySelector('.bjPips .bjPip:last-child');
    const handBox=hand?.getBoundingClientRect()||before?.hand;
    const tableBox=pip?.getBoundingClientRect()||before?.table;
    if(!handBox||!tableBox)return;
    const stage=layer(battle,'bjSwitchStage'+(won?' bjSwitchWin':''));
    const bounds=stage.getBoundingClientRect();
    const size=Math.min(bounds.width*.205,bounds.height*.152,154);
    const center=box=>({x:box.left+box.width/2-bounds.left,y:box.top+box.height/2-bounds.top});
    const handStart=center(before?.hand||handBox),tableStart=center(before?.table||tableBox);
    const midX=Math.max(1.38*size,Math.min(bounds.width-1.38*size,(handStart.x+tableStart.x)/2));
    const midY=Math.min((handStart.y+tableStart.y)/2-size*.46,view.getBoundingClientRect().bottom-bounds.top-size*1.05);
    const transform=(p,angle,scale)=>'translate('+p.x+'px,'+p.y+'px) rotate('+angle+'deg) scale('+scale+')';
    const hide=el=>{if(el)el.animate([{opacity:0},{opacity:0,offset:.87},{opacity:1}],duration).playbackRate=effectSpeed()};
    if(index>=0)hide(hand);
    if(won)hide(table);else hide(pip);
    for(const incoming of [false,true]){
      const face=incoming?swap.to:swap.from,dir=incoming?1:-1;
      const start=incoming?handStart:tableStart;
      const end=incoming?(won?tableStart:center(tableBox)):center(handBox);
      const handScale=Math.min(1.1,handBox.width/size),tableScale=tableBox.width/size;
      const fly=layer(stage,'bjSwitchCard');
      fly.dataset.face=face;
      fly.style.width=size+'px';
      const side=layer(fly,'bjSwitchFace',sumireUI.faceArt(face));
      const shine=layer(side,'bjDrawShine');
      tween(shine,[{transform:'translateX(-155%)'},{transform:'translateX(155%)'}],duration*.43,duration*.21);
      if(won)glints(fly,duration);
      const final=transform(end,0,incoming?(won ? .92 : tableScale):handScale);
      tween(fly,[
        {transform:transform(start,incoming?-5:4,incoming?handScale:tableScale),opacity:0},
        {transform:transform(start,incoming?-5:4,incoming?handScale:tableScale),opacity:1,offset:.07,easing:'ease-out'},
        {transform:transform({x:midX+dir*size*.62,y:midY+dir*size*.13},dir*11,1),offset:.43},
        {transform:transform({x:midX+dir*size*.56,y:midY-dir*size*.19},dir*4,1.04),offset:.58,easing:'ease-in-out'},
        {transform:final,opacity:1,offset:.90},{transform:final,opacity:0}
      ],duration);
    }
    if(won){
      const ring=layer(stage,'bjSwitchRing');
      ring.style.cssText='left:'+tableStart.x+'px;top:'+tableStart.y+'px;width:'+size+'px';
      tween(ring,[{transform:'scale(.35)',opacity:0},{opacity:1,offset:.35},{transform:'scale(2.5)',opacity:0}],
        duration*.32,duration*.68);
      cue('gleam',duration*.52,.92,view);
    }
    tween(stage,[{opacity:1},{opacity:1}],duration);
  }
  // Only the settlement receipt can unlock this cut-in. A preview or a
  // swap that lands directly on 21 must never hint at a natural.
  function certainty(parent,win,delay,span,drawn){
    const node=layer(parent,'bjCertainty'),face=win.faces.at(-1);
    node.dataset.face=face;
    const portrait=layer(node,'bjCertArt','cutins/cut-1');
    const arc=layer(node,'bjCertArc');
    const card=layer(node,'bjCertFlip');
    layer(card,'bjCertBack','table/back');
    layer(card,'bjCertFront',sumireUI.faceArt(face));
    const title=layer(node,'bjCertTitle');
    layer(title,'bjCertLogo','fx/type/blackjack');
    const score=layer(title,'bjCertScore');
    score.textContent='21';
    const seal=layer(title,'bjCertSeal');
    seal.innerHTML='<small>自力</small><b>確定</b>';
    const sweep=layer(node,'bjCertSweep');
    tween(portrait,[{transform:'scale(1.15)'},{transform:'scale(1.025)',offset:.36},{transform:'scale(1)'}],span,delay);
    if(drawn)card.style.transform='rotate(-9deg)';
    else tween(card,[
      {opacity:0,transform:'translate(-74%,17%) rotate(-28deg) rotateY(-180deg) scale(.63)'},
      {opacity:1,transform:'rotate(-16deg) rotateY(-180deg) scale(.94)',offset:.16},
      {transform:'rotate(-10deg) rotateY(-90deg)',offset:.28},
      {transform:'rotate(-7deg) rotateY(0) scale(1.12)',offset:.4},
      {transform:'rotate(-9deg) scale(1)',offset:.54},
      {transform:'rotate(-10deg) scale(1.025)'}],span,delay);
    tween(arc,[{opacity:0,transform:'scale(.34)'},{opacity:.88,offset:.19},{opacity:0,transform:'scale(1.75)'}],span*.61,delay+span*.31,'ease-out');
    tween(title,[{opacity:0,transform:'scale(1.6)'},{opacity:1,transform:'scale(.94)',offset:.43},
      {opacity:1,transform:'scale(1)',offset:.71},{opacity:1,transform:'scale(1.025)'}],span*.67,delay+span*.3);
    tween(seal,[{opacity:0,transform:'scale(1.9) rotate(-11deg)'},{opacity:1,transform:'scale(.9) rotate(-6deg)',offset:.58},
      {opacity:1,transform:'scale(1) rotate(-6deg)'}],span*.21,delay+span*.46,'ease-out',false);
    tween(sweep,[{transform:'translateX(-120%) skewX(-24deg)'},{transform:'translateX(520%) skewX(-24deg)'}],span*.46,delay+span*.42);
    tween(node,[{opacity:0,clipPath:'inset(47% 0)'},{opacity:1,clipPath:'inset(0% 0)',offset:.16},
      {opacity:1,offset:.87},{opacity:0}],span,delay);
    cue('reel-lock',delay+span*.31,1,parent);
    if(!drawn||win.exchanges!==0)cue('gleam',delay+span*.52,1.07,parent);
    return card;
  }
  const prize=(chain,grand)=>grand?'win-4':chain<=3?'win-'+chain:'chain-any';
  // Animate the multiplier from the receipt, never the already advanced table.
  // Bound the amount of art, even for a long string of automatic deals.
  function multiplierChip(node,win,time,delay){
    const tier=Math.min(6,win.chain),value=win.multiplier;
    const colors=['#92edff','#c493ff','#ffc542','#ff638f','#62ffe0','#fff496'];
    node.style.setProperty('--bj-accent',colors[tier-1]);
    node.dataset.tier=tier;
    const chip=layer(node,'bjMultiplier');
    chip.dataset.multiplier=value;
    chip.style.setProperty('--bj-size',1+(tier-1)*.065);
    const spin=layer(chip,'bjChipRim');
    tween(spin,[{transform:'rotate(-70deg)'},{transform:'rotate('+(55+tier*22)+'deg)'}],time,delay,'ease-out',false);
    const disk=layer(chip,'bjEnamel');
    layer(disk,'bjMultiplierTitle').textContent='威 力';
    const number=(n,old)=>{
      const digits=layer(disk,'bjFactor');
      digits.textContent='×'+n;
      digits.style.fontSize=Math.min(42,108/digits.textContent.length)+'%';
      if(old)tween(digits,[{opacity:1},{opacity:0,transform:'translateY(-60%) rotateX(90deg)'}],time*.17,delay+time*.13);
      else tween(digits,[{opacity:0,transform:'translateY(48%) rotateX(-80deg) scale(.75)'},
        {opacity:1,transform:'scale(1.26)',offset:.55},{opacity:1,transform:'none'}],time*.22,delay+time*(tier>1?.21:.05),'ease-out',false);
    };
    if(tier>1)number(value/2,true);
    number(value,false);
    layer(disk,'bjChipMark').textContent='♦ ♠ ♦';
    tween(chip,[{opacity:0,transform:'scale(.38) rotate(-17deg)'},{opacity:1,transform:'scale(1)',offset:.13},
      {transform:'scale(.95)',offset:.23},{transform:'scale(1.13)',offset:.33},
      {transform:'scale(1)',offset:.48},{opacity:1,offset:.88},{opacity:0,transform:'scale(1.25)'}],time,delay,'ease-out');
    if(tier===1)return;
    const flare=layer(chip,'bjRadiance');
    tween(flare,[{opacity:0,transform:'rotate(-27deg) scale(.3)'},{opacity:.87,offset:.21},
      {opacity:0,transform:'rotate(24deg) scale(1.18)'}],time*.64,delay+time*.19);
    for(let i=0;i<Math.min(tier-1,3);i++){
      const wave=layer(chip,'bjRipple');
      tween(wave,[{opacity:0,transform:'scale(.88)'},{opacity:1,offset:.15},
        {opacity:0,transform:'scale('+(1.52+tier*.18)+')'}],time*.39,delay+time*(.22+i*.09));
    }
    if(tier>=3){
      const border=layer(node,'bjStreakBorder');
      tween(border,[{opacity:0},{opacity:1,offset:.23},{opacity:.6,offset:.6},{opacity:0}],time*.77,delay+time*.17);
      cue('gleam',delay+time*.26,1.04+tier*.045,node);
    }
    if(tier>=4){
      const rain=layer(node,'bjSuitRain');
      for(let i=0;i<(tier-2)*4;i++){
        const pip=layer(rain,'bjFlyingSuit');
        pip.textContent='♣♥♠♦'[i%4];
        pip.style.left=(i%2?100:0)+'%';
        pip.style.top=15+i*37%76+'%';
        const side=i%2?-1:1,flight=side*(6+i*13%18);
        tween(pip,[{opacity:0,transform:'scale(.5)'},{opacity:1,offset:.22},
          {opacity:.94,transform:'translate('+flight*.65+'cqw,-9cqh) rotate('+side*95+'deg)',offset:.46},
          {opacity:0,transform:'translate('+flight+'cqw,35cqh) rotate('+side*260+'deg) scale(.5)'}],
          time*.56,delay+time*(.13+i%5*.05),'linear',false);
      }
    }
  }
  function payout(parent,win,delay,span){
    const grand=win.jackpot===777,chain=win.chain,first=chain===1;
    const node=layer(parent,'bjPay'+(grand?' bjGrand':'')+(chain>1?' bjChain':'')),time=span|| (grand?1580:first?900:1090);
    node.dataset.chain=chain;
    const sound=(name,at=0,rate=1)=>cue(name,delay+at,rate,parent);
    const art=prize(chain,grand);
    if(grand){
      flash(node,'scenes/scene-4',time,delay);
      effect(node,'reels','bjFull',time*.47,delay);
      sound('lever');sound('reel-triple',205);sound('jackpot',350);sound('cheer',435);
    }else{
      sound(first?'twenty-one':'chain',0,Math.min(1.21,1+.045*(chain-1)));
      if(chain>1)sound('cheer',120);
    }
    // Set the final delay at creation. Querying the entire subtree here
    // forces a style flush and a second timing pass over every flying chip.
    const start=grand?time*.23:0;
    flash(node,'cutins/cut-'+(grand?4:first?2:3),time*.65,delay+start);
    if(!first||grand)effect(node,'chain-fireworks','bjFull',time*.84,delay+start*.45);
    effect(node,'coin-fountain','bjFull',time*.86,delay+start*.4);
    effect(node,'confetti','bjFull',time*.78,delay+time*.15);
    const prizeArt=effect(node,art,'bjPrize',time*.76,delay+time*.13+start*.4);
    if(art==='chain-any'){
      const serial=layer(prizeArt,'bjChainNumber');
      serial.textContent=chain;
      tween(serial,[{opacity:0},{opacity:1,offset:.12},{opacity:1,offset:.86},{opacity:0}],time*.52,delay+time*.27);
    }
    if(win.jackpot&&!grand)effect(node,'bonus'+win.jackpot,'bjBonus',time*.67,delay+time*.24);
    if(grand||chain>1)effect(node,'coin-rain','bjFull',time*.77,delay+time*.19);
    if(grand){
      const marquee=layer(node,'bjLetters','fx/type/jackpot');
      tween(marquee,[{opacity:0},{opacity:1,offset:.15},{opacity:1,offset:.68},{opacity:0}],time*.31,delay);
    }
    const label=layer(node,'bjWinText');
    label.innerHTML='<b>'+chain+' 連勝</b><span>'+(win.method==='swap'?'すり替え':'自力')+' 21'+
      (win.multiplier>1?'<br>威力 ×'+win.multiplier:'')+'</span><strong>'+win.power+'</strong>'+
      (win.jackpot?'<em>JACKPOT ＋'+win.jackpot+'</em>':'');
    tween(label,[{opacity:0,transform:'translateY(14%) scale(.85)'},{opacity:1,transform:'translateY(0) scale(1.08)',offset:.19},
      {opacity:1,transform:'translateY(0) scale(1)',offset:.34},{opacity:1,offset:.87},{opacity:0}],time*.74,delay+time*.2,'linear',false);
    if(win.multiplier)multiplierChip(node,win,time,delay);
    const count=win.multiplier?Math.min(42,10+6*(chain-1)+(grand?8:0)):grand?30:first?10:18;
    coins(layer(node,'bjCoinLayer'),count,time*.72,delay+time*.17);
    sound('coins',Math.floor(time*.18));
    tween(node,[{opacity:0},{opacity:1,offset:.06},{opacity:1,offset:.79},{opacity:0}],time,delay);
    return time+delay;
  }
  // Collect the simultaneous hits up to the next receipt. A free pair
  // after a cash-out can pay another 21 in the same action.
  const toss=[48,38,45,224];
  function stand(events){
    const n=events.findIndex(e=>e[2]==='blackjack'&&(e[1]==='stand'||e[1]==='cash'));
    if(n<0||reduced())return;
    const data=events[n][3];
    if(!data?.power||data.sum>=21)return;
    const hits=[];
    for(let i=n+1;i<events.length;i++){
      const hit=events[i];
      if(hit[2]==='blackjack')break;
      if(hit[2]==='hit'&&hit[0]>=0)hits.push(hit);
    }
    if(!hits.length)return;
    const follow=!!data.cash&&events.slice(n+1).some(e=>e[2]==='blackjack'&&e[3]?.sum===21);
    return {data,hits,follow,at:data.cash?186:data.cashEnd?248:224};
  }

  // Paint in the shared projectile canvas. Each curve starts at Sumire's
  // hand and converges on the struck sprite at the exact hit / sound time.
  function castStand(plan,flight,from,units,rect){
    const arcs=plan.hits.map(hit=>standArc(plan,hit,flight,from,units,rect)).filter(Boolean);
    if(arcs.length)return (c,ms)=>{for(const arc of arcs)arc(c,ms)};
  }
  function standArc(plan,hit,flight,from,units,rect){
    const {data,at}=plan,to=units.find(u=>u.i===hit[0]);
    if(!to)return;
    flight.bjStand=plan;
    flight.delays.set(hit,at);
    flight.impact=Math.max(flight.impact,at);
    const scale=Math.max(1,Math.min(2.1,780/rect.width));
    const contact=Math.min(scale,Math.max(.54,to.size/220));
    const strong=data.sum>=19,blocked=hit[3]===0;
    if(blocked)(flight.numbers??=new Map()).set(hit,'0');
    const gold='#ffd673',ink=blocked?'#89deff':strong?gold:'#b998ff';
    const faceFiles=data.faces.slice(-5).map(sumireUI.faceArt);
    const cards=faceFiles.map(file=>image(file)),back=image('table/back');
    const sx=from.x+from.size*.35,sy=from.y-from.size*.29;
    const arc=(i,t)=>{
      const spread=i-(cards.length-1)/2,curve=4*t*(1-t);
      return {
        x:sx+(to.x-sx)*t,
        y:sy+(to.y-sy)*t+contact*(spread*50+12)*curve
      };
    };
    function deal(c,i,t){
      const u=Math.min(1,t),a=arc(i,u),k=i-(cards.length-1)/2;
      c.save();
      const tail=Math.max(0,u-.48),b=arc(i,tail);
      const sheen=c.createLinearGradient(b.x,b.y,a.x+.1,a.y);
      sheen.addColorStop(0,ink+'00');sheen.addColorStop(.65,ink+'bb');sheen.addColorStop(1,'#fffce1');
      c.strokeStyle=sheen;c.lineCap='round';c.shadowColor=ink;c.shadowBlur=9;
      for(let j=0;j<2;j++){
        c.lineWidth=scale*(j?2:8);c.globalAlpha=j ? .97 : .36;
        c.beginPath();
        for(let m=0;m<=9;m++){
          const p=arc(i,tail+(u-tail)*m/9);
          c.lineTo(p.x,p.y+scale*j*5);
        }
        c.stroke();
      }
      c.globalAlpha=Math.min(1,u*10);
      c.translate(a.x,a.y);c.rotate(-.32+k*.29+u*(k<0?-1:1)*2.3);
      const turn=Math.cos(u*4.4-3.35),w=scale*(42+10*Math.sin(Math.PI*u));
      const face=turn>0&&cards[i]?.naturalWidth?cards[i]:back;
      c.scale(Math.max(.055,Math.abs(turn)),1);
      if(face?.naturalWidth)c.drawImage(face,-w*.5,-w*.7,w,w*1.4);
      else{c.fillStyle='#ffefc9';c.fillRect(-w*.5,-w*.7,w,w*1.4)}
      c.restore();
    }
    function burst(c,t){
      const v=1-(1-t)**3;
      c.save();c.translate(to.x,to.y);
      const size=contact*(blocked ? .72 : data.cashEnd ? 1.26 : strong ? 1.12 : .94);
      c.scale(size,size);c.globalAlpha=1-t*t;
      const glow=c.createRadialGradient(0,0,0,0,0,105);
      glow.addColorStop(0,'#ffffe5');glow.addColorStop(.25,ink+'c0');glow.addColorStop(1,ink+'00');
      c.fillStyle=glow;c.fillRect(-105,-105,210,210);
      c.shadowColor=ink;c.shadowBlur=8;
      for(let j=0;j<2;j++){
        c.strokeStyle=j?'#fff4c8':ink;c.lineWidth=(j?2:5)*(1-t);
        c.beginPath();c.ellipse(0,0,27+v*75+j*9,22+v*55+j*6,-.55,0,Math.PI*2);c.stroke();
      }
      if(!blocked){
        for(let j=0;j<(strong?2:1);j++){
          c.save();c.rotate(j ? .54 : -.66);
          const length=78+v*103,half=10*(1-t);
          c.fillStyle=j?'#e0b6ff':ink;
          for(let k=0;k<2;k++){
            c.beginPath();c.moveTo(-length,0);c.lineTo(0,-half);c.lineTo(length,0);c.lineTo(0,half);c.fill();
            c.scale(.92,.35);c.fillStyle='#fffde4';
          }
          c.restore();
        }
      }
      c.shadowBlur=0;
      for(let j=0;j<(strong?20:12);j++){
        const angle=j*2.4,dist=32+v*(52+j*29%92);
        c.save();c.rotate(angle);c.translate(dist,0);
        c.fillStyle=j%2?'#fff9d8':ink;
        const dx=5+11*(1-t),dy=1.6+j%4;
        c.beginPath();c.moveTo(-dx,0);c.lineTo(0,-dy);c.lineTo(dx,0);c.lineTo(0,dy);c.fill();
        c.restore();
      }
      c.restore();
    }
    return (c,ms)=>{
      if(ms<at){
        for(let i=0;i<cards.length;i++){
          const start=toss[0]+toss[1]+i*6;
          if(ms>start)deal(c,i,(ms-start)/(at-start));
        }
      }else if(ms<at+300)burst(c,(ms-at)/300);
    };
  }

  function damageLabel(el,unit,rect,actor,plan,hit){
    const {data,at,follow}=plan,n=hit[3];
    el.classList.add('bjDamage');
    el.style.setProperty('--bj-limit',Math.max(21,rect.height*.35)+'px');
    if(!n)el.classList.add('bjBlocked');
    else if(data.sum>=19)el.classList.add('bjHigh');
    el.style.left='clamp(1.25em,'+(rect.left+rect.width/2)+'px,100vw - 1.25em)';
    el.style.top=rect.top+rect.height*.47+'px';
    // The next natural has a full-screen cut-in. Leave its portrait clear.
    if(data.cash)el.style.animationDuration=follow?'235ms':'430ms';

    // After a normal redraw the bar already shows the new HP. Replay just
    // the lost segment, never the raw payout or the remainder of a chain.
    const foe=actor.enemies?.[hit[0]],bar=unit.querySelector('.health');
    if(!bar||!foe?.hp||!n||follow||actor.coop&&actor!==game||foe.hp+n>foe.max)return;
    const trail=layer(bar,'bjLoss');
    trail.style.left=100*foe.hp/foe.max+'%';
    trail.style.width=100*n/foe.max+'%';
    tween(trail,[{background:'#ff797d',transform:'scaleX(1)'},{background:'#fff7d6',offset:.1},
      {background:data.sum>=19?'#ffd673':'#d1a3ff',transform:'scaleX(1)',offset:.32},
      {opacity:.3,transform:'scaleX(0)'}],340,at);
  }

  // Leave the new hand and buttons visible while the chips pay out.
  function cashPayout(view,win,quick){
    const final=!!win.cashEnd,step=final?3:win.cash,time=quick?470:final?1020:step===2?800:700;
    const node=layer(view,'bjCashStage'+(final?' bjCashFinal':''));
    const banner=layer(node,'bjCashBanner');
    banner.innerHTML='<span>'+win.sum+'点</span><b>'+(final?'精算完了':'連打 '+step+'/2')+'</b><strong>'+win.power+'</strong>'+
      (win.stock?'<em>すり替え ＋1</em>':final?'<em>＋'+win.cashEnd+' 込み</em>':'');
    effect(node,final?'roulette-burst':step===1?'payout-coin':'ring','bjCashRing',time*.86);
    coins(layer(node,'bjCoinLayer'),quick?4:final?20:step*5+2,time*.88,0);
    if(final)effect(node,'confetti','bjFull',time*.95);
    tween(banner,[{opacity:0,transform:'translateY(28%) scale(.8)'},{opacity:1,transform:'translateY(0) scale(1.08)',offset:.16},
      {opacity:1,transform:'scale(1)',offset:.29},{opacity:1,offset:.78},{opacity:0,transform:'translateY(-25%)'}],time);
    cue('coins',0,.95+step*.085);
    if(final)cue('gleam',145);
    return time;
  }
  function events(actor,events,root,cardId){
    const list=events.filter(e=>e[2]==='blackjack'),wins=list.map(e=>e[3]).filter(x=>x?.sum===21&&x.method);
    const field=main.querySelector('.battle .field'),unit=root===main?main.querySelector('#unit-1'):root;
    const sprite=unit?.querySelector('.sprite'),card=cards[cardId];
    if(!list.length&&card?.owner!=='sumire')return 0;
    if(root.classList.contains('ally')){
      pose(sprite,card?.type==='攻撃'?attackPose(card.bj):list.length?'throw':'charge');
      return 0;
    }
    const paid=list.find(e=>e[3]?.cash||e[3]?.cashEnd)?.[3];
    const quiet=reduced()||!field;
    if(quiet){
      if(!list.length&&card?.type==='攻撃')return 0;
      const last=wins.at(-1);
      cue(last?.jackpot===777?'jackpot':last?'twenty-one':paid?'coins':list.some(e=>e[1]==='bust')?'burst':list.some(e=>e[1]==='stand')?'stand':'flip');
      return 0;
    }
    field.querySelectorAll('.bjCashStage').forEach(n=>n.remove());
    const view=layer(field,'bjVisual');
    const drawn=list.find(e=>e[1]==='hit'||e[1]==='allIn')?.[3];
    const winByHit=drawn?.total===21&&wins[0]?.method==='self'?wins[0]:null;
    const gold=winByHit?.exchanges===0,drawTime=winByHit?1060:500;
    const swap=list.find(e=>e[1]==='exchange')?.[3];
    const swapWin=swap?.total===21&&wins[0]?.method==='swap',swapTime=swapWin?820:560;
    let slot;
    if(wins.length)view.classList.add('bjAward');
    if(paid&&events.some(e=>e[0]>=0&&e[2]==='strength'))view.classList.add('bjCashLow');
    // A win replaces the pose in this same task. Avoid starting a throw
    // or a charge that would be removed before the first paint.
    const move=(name,timing)=>{if(!wins.length)pose(sprite,name,timing)};
    const key=card?.bj;
    let time=660;
    if(card){
      if(card.bossPower||key===58){
        flash(view,card.bossPower?'cutins/cut-4':'cutins/forge-cut',650);
        effect(view,card.bossPower?'reels':'bonus77','bjFull',650);
        move('charge');cue(card.bossPower?'lever':'gleam');
      }else if(key===41){
        effect(view,'payout-coin','bjCoin',520);move('throw');cue('gleam');
      }else if(card.preHit){
        effect(view,'switch-token','bjCoin',410);
        move('throw');cue('swift');
      }else if(card.type==='攻撃'){
        move(attackPose(key));
        effect(view,'pierce','bjFull',460);
      }else if(card.type==='パワー'){
        move('charge');effect(view,'violet-bloom','bjCoin',520);cue('gleam');
      }else{move('parry');effect(view,'guard','bjCoin',395);cue('flip')}
    }
    for(const [,name,,data] of list){
      switch(name){
        case 'bet':
          move('throw');cue('bet-'+data.bet);
          if(!wins.length){effect(view,'bet'+data.bet,'bjCoin',530);effect(view,'card-sweep','bjFull',380)}
          break;
        case 'reserve':cue('shuffle',130);break;
        case 'allIn':cue('roll');move('charge');if(!wins.length)effect(view,'all-in','bjMinorFx',560);break;
        case 'redraw':cue('flip');if(!wins.length)effect(view,'hit','bjMinorFx',355);break;
        case 'exchange':
          cue('swap');move('throw');
          exchangeCards(view,actor,swap,swapWin,swapTime);
          break;
        case 'bust':effect(view,'bust','bjMinorFx',625);cue('burst');break;
        case 'cash':case 'stand':
          if(data.cash||data.cashEnd){
            time=cashPayout(view,data,!!wins.length);
            move(data.cashEnd?'finale':'throw',data.cashEnd?null:toss);
          }else{
            cue('stand');
            if(data.power>0){
              move('throw',toss);
              const seal=layer(view,'bjStandSeal');
              const mark=layer(seal,'bjStandType','fx/type/stand');
              mark.textContent=data.sum;
              tween(seal,[{opacity:0,transform:'scale(.62)'},{opacity:1,transform:'scale(1.12)',offset:.19},
                {opacity:1,transform:'scale(1)',offset:.31},{opacity:1,offset:.75},{opacity:0,transform:'translateY(-18%)'}],680);
            }else effect(view,'stand','bjMinorFx',530);
          }
          break;
      }
    }
    if(wins.length){
      pose(sprite,wins.at(-1).chain>1?'finale':'edge');
      // A swap can be followed by an automatic natural. Show the swap
      // first, then reveal the actual winning draw before its payout.
      // For long deals keep the opener, the big win and the final hand.
      const last=wins.at(-1),best=wins.findLast(w=>w.jackpot===777)||last;
      const shown=wins.length<=3?wins:[wins[0],best===last?wins[1]:best,last];
      const natural=shown.find(w=>w.method==='self');
      let delay=paid?350:winByHit?drawTime-110:swapWin?swapTime-65:0,impact;
      for(const win of shown){
        if(win===natural){
          const revealed=win===winByHit;
          const span=revealed?(wins.length===1?635:510):(wins.length===1?840:650);
          const landing=certainty(view,win,delay,span,revealed);
          if(revealed)slot=landing;
          delay+=span-90;
        }
        impact??=delay;
        time=payout(view,win,delay,win===best?undefined:510);
        delay=time-115;
      }
      if(wins.length>1){
        const rail=layer(view,'bjPayList');
        rail.textContent=wins.slice(-6).map(w=>w.power).join(' → ');
      }
      if(actor.bj?.round&&actor.phase==='battle')cue('free',Math.round(time*.68),1,view);
      const hits=events.filter(e=>e[2]==='hit'&&e[0]>=0);
      if(!sumireKit.areaPayout(actor)&&new Set(hits.slice(paid?1:0).map(e=>e[0])).size>1){
        effect(view,'transfer','bjFull',520,impact+175);
        effect(view,'transfer-hit','bjTransfer',470,impact+320);
      }
    }
    if(drawn)turnCard(view,drawn.face,gold,drawTime,slot,drawn.assisted);
    setTimeout(()=>view.remove(),(time+100)/effectSpeed());
    return actor.phase!=='battle'&&(wins.length||paid)?time:0;
  }
  return {events,warm,react,pose,stand,castStand,damageLabel,prepareExchange};
})();

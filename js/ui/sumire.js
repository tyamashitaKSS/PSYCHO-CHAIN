'use strict';
const sumireUI=(()=>{
  const folder='assets/images/web/sumire/';
  const suits={'♠':'s','♥':'h','♦':'d','♣':'c'};
  const rank=n=>n===1?'A':String(n);
  const red=f=>/[♥♦]/.test(f[0]);
  const pic=(file,cls='',alt='')=>'<img draggable="false" class="'+cls+'" alt="'+alt+'" src="'+folder+file+'.webp">';
  const suitStatus=(b,mark)=>b?.unlocked?.[mark]?'戦闘中':b?.turn.unlocked?.[mark]?'今ターン':'';
  function suitAttrs(face){
    const mark=face[0],gift=sumireKit.suitGifts[mark];
    if(!gift||game?.bj&&sumireKit.oldBuild(game))return '';
    return ' data-bj-suit="'+mark+'" data-term="'+mark+' '+gift.name+'"';
  }
  function suitTip(mark){
    const {title,effect,unlock}=sumireKit.suitGuide(mark,game||{});
    const active=suitStatus(game?.bj,mark);
    return {title:title+(game?.bj?'　'+(active||'未解禁'):''),
      hint:effect+'\n'+unlock};
  }
  function badge(c){
    return '<span class="bjFace'+(red(c.face)?' bjRed':'')+(c.face!==cards[c.id]?.face?' bjDisguise':'')+'"'+suitAttrs(c.face)+'>'+c.face+'</span>';
  }
  function relic(id){
    const r=relics[id];
    return '<span class="relicIcon bjRelic'+(r.starter?' starter':'')+'" data-relic="'+id+'" data-hint="" role="img" aria-label="'+r.name+'　'+r.desc+'"><img alt="" src="assets/images/'+
      (r.illustration||'web/sumire/invitation.webp')+'"></span>';
  }
  function faceArt(f){
    return 'table/'+(suits[f[0]]?'faces/'+suits[f[0]]:'switch-only/')+f.slice(1);
  }
  function face(a,cls=''){
    return '<span class="bjPip '+cls+'"'+suitAttrs(a.face)+'>'+pic(faceArt(a.face),'',a.face)+'</span>';
  }
  function status(g){
    const v=sumireKit.view(g);
    if(!v)return '';
    const cost=sumireKit.wagerCost(g);
    return '　すり替え '+v.stock+'　'+(v.round?'BET '+v.round.bet+'　合計 '+v.total+'　'+v.chain+'連勝':g.enemies[0]?.infinityRevive?'復活待ち':!v.canDeal?'引ける数字札なし':v.repeatable?'再勝負（消費'+cost+'）':v.spent?'勝負終了':g.energy<cost?'BETに必要なエネルギーが不足':cost?'BET 2':'BET 2（消費0）')+
      (v.cash&&(!v.spent||v.round||v.repeatable)?'　連打 '+v.cash.used+'/'+v.cash.limit:'');
  }
  const resultName={cash:'連打',stand:'スタンド',bust:'バースト',self:'自力 21',swap:'交換 21'};
  const stamp=g=>'data-bj-seq="'+g.bj.seq+'" data-bj-turn="'+g.turn+'"';
  // Decorative line art only. Input, accessible names and gamepad hints use the original buttons.
  const glyphs={
    Skills:'M4 20l4-4m-3-3 6 6m-4-4L18 3l3-1-1 4L9 17M4 3v6M1 6h6m12 7v6m-3-3h6',
    Back:'M10 5l-7 6 7 6M4 11h10c5 0 7 3 7 8',
    Lock:'M7 10V7a5 5 0 0 1 10 0v3M6 10h12a2 2 0 0 1 2 2v8H4v-8a2 2 0 0 1 2-2M12 14v2.5',
    Hit:'M8 18l-4 1L1 5l12-2 .5 2M10 7h11v15H10zM15.5 11v7M12 14.5h7',
    Stand:'M6 12V6a1.6 1.6 0 0 1 3.2 0v5-7a1.7 1.7 0 0 1 3.4 0v7-6a1.7 1.7 0 0 1 3.4 0v7-4a1.7 1.7 0 0 1 3.4 0v7c0 4-2.7 7-7 7-3 0-5-1-7-4l-3-5c-1-2 1-3 2.5-1L6 13',
    Burst:'M5 3h14v6l-4 3-2-4-4 5-4-2zM5 15l4 2 3-4 2 3 5-3v8H5zM2 9l-1-1m21 2 1-1',
    Confirm:'M3 8h16l-4-4M21 16H5l4 4',
    Cash:'M4 5l7 7-7 7m9-14 7 7-7 7',
    Finish:'M3 12l6 6L21 5',
    AllIn:'M3 6l5 5 4-8 4 8 5-5-2 11H5zM6 21h12',
    Redraw:'M4 12a8 8 0 1 1 2 5M4 5v7h7',
    Second:'M3 6h8v14H3zM13 4h8v14h-7'
  };
  const glyph=name=>'<svg class="bjGlyph" viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="'+glyphs[name]+'"/></svg>';
  const button=(g,cmd,label,cls='',disabled=false)=>btn('bj'+cmd,label,'bjAction '+cls,stamp(g)+(disabled?' disabled':''));
  const canAct=g=>g?.bj&&g.phase==='battle'&&!busy&&!pendingEnd&&!window.online?.finished&&!g.justiceForced();
  // Only the free opening is automatic. Arming a paid wager and choosing
  // its target are local until a number card is actually committed.
  let choice=null,locked=null;
  const owner=g=>window.online?.duo?online.inkId:g;
  const living=g=>g.enemies.filter(e=>e.hp>0);
  // A local preference for this battle only. It never changes the run,
  // journal or network command, including when a teammate repaints our hand.
  function reset(keepMode=false){choice=null;if(!keepMode)locked=null}
  function lockSkills(g){
    locked={owner:owner(g),floor:g.floor,sector:g.sector};
    if(choice?.owner!==locked.owner)choice=null;
    if(choice)choice.skill=true;
  }
  function opening(g){
    if(!g?.bj||g.bj.round||g.phase!=='battle'||window.online?.finished){
      reset();return null;
    }
    const previous=choice||locked;
    if(previous&&(previous.owner!==owner(g)||previous.floor!==g.floor||previous.sector!==g.sector))reset();
    if(choice&&choice.turn!==g.turn)reset(true);
    if(g.bj.pending||!g.hand.some((_,i)=>sumireKit.canBet(g,i))){
      if(g.bj.turn.spent)choice=null;
      return null;
    }
    const skill=g.bj.turn.spent||!!locked;
    if(!choice)choice={owner:owner(g),turn:g.turn,floor:g.floor,sector:g.sector,
        bet:sumireKit.betLevel,target:null,skill,seq:g.bj.seq};
    // A cancelled inspection or a teammate's repaint doesn't spend the skill.
    if(choice.seq!==g.bj.seq){
      choice.seq=g.bj.seq;choice.skill=skill;
      if(g.bj.turn.spent)choice.target=null;
    }
    if(choice.target!=null&&!(g.enemies[choice.target]?.hp>0))choice.target=null;
    return choice;
  }
  function wager(g){
    const pick=opening(g);
    return pick&&!pick.skill?pick:null;
  }
  function change(g,skill,target,keep=false){
    if(!canAct(g)||dialog.open||selected>=0||handSelection||document.body.classList.contains('aiming')||main.querySelector('.dealing'))return;
    const pick=opening(g);
    if(!pick)return;
    if(keep)lockSkills(g);else locked=null;
    pick.skill=skill;
    pick.target=target;
    gameAudio.play('bj-tap');
    battle(true);
  }
  function disarm(){
    const pick=opening(game);
    if(pick&&(!game.bj.turn.spent||!pick.skill))change(game,!pick.skill,game.bj.turn.spent?null:pick.target);
  }
  function dealControls(g,v,tip){
    const pick=opening(g),bet=pick&&!pick.skill;
    const area=sumireKit.areaPayout(g);
    const ask=bet&&!area&&living(g).length>1&&pick.target==null;
    const aim='敵を選ぶ<i>かドラッグ</i>';
    const cost=sumireKit.wagerCost(g),short=cost-g.energy;
    if(!pick&&!v.repeatable){
      const reason=!v.canDeal?'引ける数字札なし':short>0?'あと'+short+'でBET 2':'賭け札なし';
      return '<div class="bjDealGuide" role="status"><b>'+reason+'</b><span>手札から技を使用</span></div>'+
        button(g,'Bet','勝負','bjGold',true);
    }
    if(v.repeatable){
      const last=v.last;
      const head=bet?'再勝負 BET 2':last?(last.cashEnd?'決める':resultName[last.method])+' '+last.sum:'勝負終了';
      const guide=bet?(ask?aim:'数字札<i>で開始</i>・消費'+cost):
        !v.canDeal?'引ける数字札なし':short>0?'あと'+short+'<i>エネルギー</i>':!pick?'賭け札なし':'<i>手札から</i>技を使用';
      const note=bet?tip:((last?'威力 '+last.power:'')+(v.chain?'　'+v.chain+'連勝':'')+(tip?'　'+tip:''));
      const action=bet?button(g,'Unbet',glyph('Back')+'取消','bjUnbet'):
        button(g,'Rebet','再勝負<b>'+icon('bolt')+cost+'</b>','bjGold bjRebet',!pick);
      return '<div class="bjDealGuide bjRepeat" role="status"><b>'+head+'</b><span>'+guide+
        '</span><em>'+note+'</em></div>'+action;
    }
    const head=bet?(g.legacySumirePayout?'旧配当 BET 2':'自動BET 2'):locked?'技を固定中':'技を1枚';
    const guide=ask?aim:bet?(cost?'数字札で開始':'数字札<i>で開始</i>・消費0'):'次<i>の</i>ターンも有効';
    const pay=sumireKit.payouts(g);
    const note=bet?v.cash?'19・20で連打可':area&&living(g).length>1?'役で敵全体を攻撃':'自力21 '+pay.self+'　交換21 '+(pay.swap+sumireKit.swapBonus(g)):cost?'BETにはエネルギーが'+cost+'必要':'BET 2は消費0';
    const toggle=button(g,'Unbet',glyph(bet?'Skills':'Back')+(locked?'BETへ':pick.skill?'戻る':'技'),'bjUnbet');
    if(pick?.skill&&!locked)return '<div class="bjDealGuide"><b>'+head+'</b>'+
      button(g,'Lock',glyph('Lock')+'技を固定','bjKeep')+'</div>'+toggle;
    return '<div class="bjDealGuide" role="status"><b>'+head+'</b><span>'+guide+'</span>'+
      '<em>'+(tip||note)+'</em></div>'+toggle;
  }
  function bindWager(g){
    const again=main.querySelector('.bjRebet');
    if(again)again.setAttribute('aria-label','再勝負　数字札を出すとエネルギーを'+sumireKit.wagerCost(g)+'消費');
    const skill=main.querySelector('.bjUnbet');
    if(!skill)return;
    const active=wager(g);
    skill.setAttribute('aria-pressed',String(!active));
    skill.title=g.bj.turn.spent?'再勝負を取り消して技に戻る':active?'次の1枚を技として使う':'自動BET 2に戻る';
    if(!active)return;
    const targets=living(g),area=sumireKit.areaPayout(g);
    const target=area?(targets.find(e=>e.i===g.target)||targets[0])?.i:targets.length===1?targets[0].i:active.target;
    const room=main.querySelector('.battle');
    room.dataset.wager=active.bet;
    room.dataset.bjAim=area?'all':target??'pick';
    for(const e of targets){
      const unit=room.querySelector('#unit'+e.i);
      if(!unit)continue;
      unit.classList.add('bjFoe');
      if(area)continue;
      unit.setAttribute('aria-pressed',String(target===e.i));
      unit.setAttribute('aria-label',e.name+'　HP '+e.hp+'　BETの標的');
      if(targets.length===1)continue;
      if(target!==e.i){
        unit.removeAttribute('aria-haspopup');
        unit.setAttribute('aria-description','BETの標的に選択。HP欄でバフ・デバフを確認');
      }
      unit.tabIndex=0;
      unit.dataset.do='bjTarget:'+e.i;
      unit.dataset.bjSeq=g.bj.seq;
      unit.dataset.bjTurn=g.turn;
    }
    for(const el of room.querySelectorAll('.hand .bjWagerCard')){
      const i=+el.dataset.do.split(':')[1];
      el.dataset.bjKey=g.handKeys[i];
      el.dataset.bjBet=active.bet;
      el.dataset.bjAim=target??'';
      el.dataset.bjTurn=g.turn;
      el.dataset.bjSeq=g.bj.seq;
    }
  }
  function place(i,el,drop){
    const g=game,a=wager(g);
    if(!a||!el?.isConnected||el.disabled||+el.dataset.bjBet!==a.bet||
       +el.dataset.bjKey!==g.handKeys[i]||+el.dataset.bjTurn!==g.turn||+el.dataset.bjSeq!==g.bj.seq)return;
    const target=drop??(el.dataset.bjAim===''?null:+el.dataset.bjAim);
    if(target==null){
      const guide=main.querySelector('.bjDealGuide span');
      if(guide)guide.textContent='先に敵を選択';
      return;
    }
    dispatch('bet',{key:g.handKeys[i],bet:a.bet,target});
  }
  function summary(g,v){
    const b=g.bj,t=b.turn,x=b.effects,extras=[];
    const gifts=(v.selected||v).gifts,legacy=sumireKit.oldBuild(g);
    if(b.unlocked||t.unlocked){
      for(const permanent of [true,false]){
        const group=Object.keys(sumireKit.suitGifts).filter(s=>permanent?b.unlocked?.[s]:t.unlocked?.[s]&&!b.unlocked?.[s]);
        if(group.length)extras.push(group.join('')+(permanent?' 戦闘中':' 今ターン'));
      }
      for(const mark of Object.keys(gifts||{}))extras.push(mark+sumireKit.suitGifts[mark].label+'＋'+gifts[mark]);
    }
    if(t.forge)extras.push('七の賭け ＋77');
    if(t.discount)extras.push('次の攻撃 −'+t.discount);
    if(t.powder)extras.push('交換で防御＋'+t.powder);
    if(x.swapFinish)extras.push('交換21 ＋'+x.swapFinish);
    if(x.risk)extras.push(legacy?'次のヒット ＋'+x.risk:v.round?.exchanges?'素引き対象外':'素引き21 ＋'+x.risk);
    if(x.predictions?.length)extras.push(!legacy&&v.round?.exchanges?'予告対象外':'予告 '+x.predictions.map(p=>rank(p.n)+(p.depth?'（上'+p.depth+'枚）':'')).join('・'));
    if(x.magic)extras.push('自力 ＋'+x.magic);
    if(x.allInSwap&&v.swap?.length)extras.push('すり替え21 ＋'+x.allInSwap);
    if(g.bossPower==='JACKPOT')extras.push('JACKPOT ＋'+([7,77,777][v.round?v.chain%3:0]));
    return extras.join('　');
  }
  function table(g){
    const v=g.bjView(),r=v.round;
    if(!r)return '';
    const preview=v.selected,over=v.total>21,live=r.table.length,tip=summary(g,v);
    const suit=r.table.map((a,i)=>face(a,i===live-1&&r.window?'bjLatest':'')).join('');
    const target=g.enemies[r.target],area=sumireKit.areaPayout(g),foes=living(g);
    const aim=area&&foes.length>1?'<b>敵全体　'+foes.length+'体</b>':target?
      '<span>'+(area?'敵全体':'標的')+'　'+target.name+'</span> <b>HP '+target.hp+(target.block?' ＋盾 '+target.block:'')+'</b>':'';
    const need='あと'+(21-v.total)+'で21';
    const advice=preview?preview.sum===21?'交換で21　威力 '+preview.power:
        preview.sum>21?'交換後もバースト':preview.cashPower?'交換後に連打 '+preview.cashPower:
        preview.cashEnd?'交換後に決める '+preview.power:(v.canDeal?'交換後は続行可　':'交換後は')+'スタンド '+preview.power:
      over?v.swap.length?'手札を選んで救済':'すり替え不可':
      !v.canDeal?(v.swap.length?'ヒット不可・すり替え可':'引ける数字札なし'):
      v.pairRefill?'「もう1組」ですり替え＋1':
      v.cashEnd?'決める威力は ＋'+v.cashEnd+' 込み':v.cash?.power?
        (v.cash.stock?'無料続行・すり替え＋1':'連打で次の2枚へ'):
      v.swap.length?'手札を選ぶと交換を試せます':
      v.cash?v.cash.used===v.cash.limit?'19・20で決めると ＋'+v.cash.finish:'19・20で連打可':r.free?'無料続行　'+need:need;
    const state=v.cash?'<em class="bjCount">連打 '+v.cash.used+'/'+v.cash.limit+'</em> '+(v.chain?v.chain+'勝':r.free?'無料':''):
      v.chain?v.chain+'連勝 ・ 無料':r.repeat?'再勝負':'最初の勝負';
    const stake=v.nextMultiplier>1?'次の21 ×'+v.nextMultiplier:
      (g.legacySumirePayout?'旧 ':'')+'BET '+r.bet+(r.bet===2?' ×'+sumireKit.payouts(g).scale:'');
    const search=v.canDeal&&!over&&v.hitPlan?.depth;
    const band=preview?'<span class="bjAfter">→ '+face(preview.card)+'<b>'+preview.sum+'</b></span>':'';
    return '<aside class="bjTable'+(over?' bjOver':'')+(preview?' bjPreview':'')+(preview?.sum===21?' bjPerfect':'')+'" aria-label="ブラックジャックの場">'+
      '<div class="bjTop"><b'+(v.nextMultiplier>1?' class="bjNext"':'')+'>'+stake+'</b><span>'+ state+
      '</span><span>'+(search?'<em class="bjCount">上'+search+'枚で21優先</em>':!v.canDeal?'数字札なし':'山札')+'</span></div>'+
      '<div class="bjScore" aria-live="polite"><div class="bjPips" style="--cards:'+Math.max(3,live)+'">'+suit+'</div>'+
      '<strong><small>合計</small>'+v.total+'</strong>'+band+'</div>'+
      '<div class="bjAdvice">'+advice+'</div>'+
      '<div class="bjAim" title="'+(area?foes.map(e=>e.name).join('・'):target?.name||'')+'">'+aim+'</div>'+
      (tip?'<div class="bjExtra">'+tip+'</div>':'')+'</aside>';
  }
  function controls(g){
    const v=g.bjView(),r=v.round,has=id=>v.actions.includes(id);
    const stock='<div class="bjStock" data-term="すり替え" role="status" tabindex="0" aria-label="すり替え 残り'+v.stock+'回">'+
      pic('icons/stock')+'<span>すり替え</span><b>'+v.stock+'</b></div>';
    let body='',tip=summary(g,v);
    if(v.pending)body=button(g,'Pending','選択に戻る','bjGold');
    else if(g.enemies[0]?.infinityRevive){
      body='<div class="bjGuide"><b>機能停止</b><span>ターン終了で次の形態へ</span></div>';
    }else if(!r&&v.spent&&!v.repeatable){
      const result=v.last?(v.last.cashEnd?'決める':resultName[v.last.method])+'　威力 '+v.last.power+
        (v.chain?'　／　'+v.chain+'連勝':''):'';
      body='<div class="bjGuide"><b>勝負終了</b><span>'+result+'　残った札は技に使えます</span>'+
        (tip?'<em>'+tip+'</em>':'')+'</div>';
    }else if(!r)body=dealControls(g,v,tip);
    else if(v.selected)body=button(g,'Confirm:'+r.selected,glyph('Confirm')+'すり替え確定','bjMint')+button(g,'Cancel','取消','bjMinor');
    else if(has('burst'))body=button(g,'Burst',glyph('Burst')+'バースト確定','bjBust')+(v.swap.length?'<span class="bjRescue">手札で救済可</span>':'');
    else{
      body+=button(g,'Hit',glyph('Hit')+'ヒット','bjGold',!has('hit'));
      if(has('cash'))body+=button(g,'Cash',glyph('Cash')+'連打 <b>'+v.cash.power+'</b>','bjMint bjCash');
      if(has('stand'))body+=button(g,'Stand',glyph(v.cashEnd?'Finish':'Stand')+(v.cashEnd?'決める':'スタンド')+' <b>'+v.stand+'</b>',v.cashEnd?'bjMint bjFinish':'bjStand');
      if(v.allInPower!=null)body+=button(g,'AllIn',glyph('AllIn')+'オールイン <b>＋'+v.allInPower+'</b>','bjAll',!has('allIn'));
      if(g.awake==='sumire2'&&!g.bj.turn.second&&r.free&&r.fresh)body+=button(g,'Second',glyph('Second')+'もう1組','bjMint',!has('second'));
      if(r.free&&r.fresh&&r.redraw)body+=button(g,'Redraw',glyph('Redraw')+'引き直す','bjMint',!has('redraw'));
      if(v.swap.length&&g.hand.some((id,i)=>cards[id]?.preHit&&g.canPlay(i)))body+=button(g,'Skills',glyph('Skills')+'技','bjSkill');
    }
    const guide=btn('bjHelp',icon('help')+'説明','bjAction bjRules vtGuideBtn',stamp(g)+' aria-haspopup="dialog" aria-label="ブラックジャックの説明"');
    return '<div class="bjControls">'+stock+'<div class="bjButtons">'+body+'</div>'+guide+'</div>';
  }
  function refillNote(g){
    if(g.awake!=='sumire2'||sumireKit.oldAwakening(g)||g.legacySumireRefillReplay)return '';
    const b=g.bj;
    const state=!b.pairReady?'《次の獲物》か《先回り》を技として使い、その勝負で21を出すと補充を解禁します。':
      b.turn.pairRefilled?'このターンの補充は使用済みです。再勝負では回復しません。':
      !b.turn.wins?'補充は解禁済みです。まずこのターンに21を出しましょう。':
      'すり替えが残り0の時に「もう1組」をめくると、どちらを選んでも1回分を補充します。';
    return '<p>'+state+'</p>';
  }
  function specialistHelp(g){
    const b=g.bj;
    return '<h4>すり替えと素引き</h4><p>すり替えは確定時に数えます。この勝負で一度もすり替えずに作った21が「素引き21」です。最初の2枚、山札の並べ替え、配札の引き直しも対象です。新しい配札で再び狙えます。</p>'+
      '<p>このターンのすり替え '+(b.turn.swaps??0)+'回　素引き21 '+(b.turn.clean||0)+'回</p>'+
      (sumireKit.support(g)?'<h4>ヒットで21を優先</h4><p>《追い風》《一か八か》は、すり替えるまで山札の上数枚から21になる札を引きます。《運命の予告》は宣言した数字が範囲内にあれば、その札を最優先します。</p>'+
        '<p>'+(sumireKit.suitSearch||'')+' 21が複数なら場と同じ解禁済みの印を優先。21がなければ同じ印の19・20を狙い、先頭でバーストするときは安全な札を探します。</p>'+
        '<p>探索範囲は最も広い効果を使います。選ばなかった札は元の順で山札に残ります。オールインも対象。これらのヒットはすり替えに数えません。</p>':'')+
      '<h4>スートをそろえる</h4><p>下のカードを技として使うと、通常はターン中、強化後は戦闘中その印を解禁します。19・20・21の精算時に場の印を数えます。連打も対象。✦は数えません。</p>'+
      '<table><thead><tr><th>技</th><th>効果</th><th>2枚</th><th>3枚以上</th></tr></thead><tbody>'+
      Array.from('♠♥♦♣',mark=>{
        const gift=sumireKit.suitGifts[mark];
        const status=suitStatus(b,mark);
        return '<tr><td>'+mark+' '+cards[gift.card].name+(status?'<br>解禁中（'+status+'）':'')+'</td><td>'+gift.label+'</td><td>＋'+gift.values[0]+'</td><td>＋'+gift.values[1]+'</td></tr>';
      }).join('')+'</tbody></table><p>同じ印の解禁は重複せず、長い方が残ります。別の印やほかの技のボーナスは同時に得られます。</p>'+
      '<p>札の印にカーソルを合わせると効果を確認できます。スマホでは手札を長押しするか、場の札をタップしてください。</p>';
  }
  function help(){
    const pay=sumireKit.payouts(game),cost=sumireKit.repeatCost,old=sumireKit.oldWager(game);
    const awakening=game.awake&&!sumireKit.oldAwakening(game)&&relics['kuon_'+game.awake];
    modal('ブラックジャック', '<article class="bjHelp"><h4>最初の数字札で自動BET</h4>'+
      '<p>金枠の数字札を1枚出すと、山札からもう1枚めくって勝負開始。BETは常に2です。</p>'+
      (old?'<p>この記録では以前のルールを使用します。BET 2の開始に2エネルギーを使い、スタンドかバーストでこのターンの勝負を終えます。</p>':
      '<p>毎ターンの初回は無料。エネルギーが0でも始められます。スタンドやバーストの後は手札を技として使えます。「再勝負」を押して数字札を出すと、そのたびに'+cost+'エネルギーで新しい勝負を開始。回数制限はなく、札を出す前なら「取消」で消費なし。21と「連打」の次の配札は無料です。</p>')+
      (sumireKit.areaPayout(game)?'<p>21・スタンド・連打・「決める」は敵全体を攻撃します。各敵に同じ威力で攻撃し、ブロックや耐性はそれぞれに適用されます。敵の選択は不要です。敵をタップすると状態を確認できます。</p>':'<p>敵が複数なら、先に標的を選ぶか、狙う敵に札をドラッグします。</p>')+
      '<p>「技」を押すと、次の1枚だけ技になります。攻撃対象は技ごとに決まります。「戻る」で取り消せます。続けて「技を固定」を押すと、この戦闘ではターンをまたいで技を使えます。「BETへ」で解除。技は札のコストを消費します。数字のない札はそのまま使えます。</p>'+
      (awakening?.desc?'<h4>覚醒《'+awakening.name+'》</h4><p>'+awakening.desc+'</p>'+refillNote(game):'')+
      '<table><thead><tr><th>結果</th><th>'+(game.legacySumirePayout?'旧配当　':'')+'BET '+(game.bj.round?.bet||sumireKit.betLevel)+'の威力</th></tr></thead><tbody>'+
      '<tr><td>自力で21</td><td>'+pay.self+'</td></tr><tr><td>交換で21</td><td>'+(pay.swap+sumireKit.swapBonus(game))+'</td></tr>'+
      '<tr><td>19でスタンド</td><td>'+9*pay.stand+'</td></tr><tr><td>20でスタンド</td><td>'+10*pay.stand+'</td></tr></tbody></table>'+
      '<h4>《仕込み》ですり替え</h4><p>'+(glossary['すり替え']||'開始時にめくった2枚目やヒット直後の札を、手札の数字札と交換できます。')+'</p>'+
      '<p>Aは1か11、絵札は10。交換専用札は連勝が終わると消え、余ったすり替えは1回分だけ翌ターンに残ります。</p><h4>山札に数字札がないとき</h4><p>捨て札をシャッフルして山札に戻します。どちらにも数字札がなければ、勝負やヒットはできません。勝負中はスタンドで精算できます。「もう1組」には数字札が2枚必要です。</p>'+
      '<h4>21なら、次の2枚は無料</h4><p>最後の札を引いて決めれば、途中で交換しても自力21。数字札が2枚以上あれば同じBETで再配札します。直前の21と同じ2枚しかない場合は勝負を終了します。スタンドは10を超えた点数×'+pay.stand+'。バーストは今回の攻撃だけが0。どちらも連勝終了です。再勝負では連勝数とJACKPOTの段階がリセットされます。</p>'+
      (sumireKit.chainEnabled(game)?'<h4>21の連勝で威力倍増</h4><p>自力とすり替えを問わず、21の威力は1勝目から等倍 → 2倍 → 4倍 → 8倍と倍増します。♠や《JACKPOT》などの威力ボーナスを足してから倍率を掛けます。19・20の「連打」は倍率を保ちます。倍率が掛かるのは21のダメージだけです。</p>':'')+
      (sumireKit.oldBuild(game)?'':specialistHelp(game))+
      '<h4>♦10《途中精算》で19・20を連打</h4>'+
      '<p>「技」→ ♦10《途中精算》の順に使うと、そのターンは合計19・20で「連打」が選べます。スタンドの基本威力に'+(12+pay.cashExtra)+'（強化後'+(18+pay.cashExtra)+'）を足して攻撃し、同じBETで次の2枚へ。21を出す前に連打を始めると、初回だけすり替え＋1。再勝負を含めて連打は1ターンに2回までです。</p>'+
      '<p>2回使った後の19・20は一度だけ「決める」でスタンドに＋'+pay.finish+'。ヒットして21を狙うこともできます。21を挟んでも連打回数はそのまま。連勝数とJACKPOTが進むのは21のときだけです。</p>'+
      '<p>数字を出すだけなら技の効果は発動せず、カード使用枚数にも数えません。表示威力には敵のブロックや耐性を含みません。</p></article>');
  }
  // Only a technique with a target or a pre-hit choice needs a dialog.
  function inspect(i){
    const g=game,c=g.handCard(i),b=g.bj,k=g.handKeys[i];
    if(!c||!canAct(g)||b.pending)return;
    const targets=living(g),aiming=targets.length>1&&c.target;
    const price=g.cost(i),tech=g.canPlay(i);
    const targetLine=aiming?'<div class="bjTargets" role="group" aria-label="標的を選択">'+
      targets.map(e=>button(g,'Mark:'+e.i,e.name+' <b>HP '+e.hp+(e.block?' ＋盾 '+e.block:'')+'</b>','bjMark')).join('')+'</div>':
      '<p class="bjTarget">'+(c.target?'標的　'+targets[0]?.name+'　HP '+targets[0]?.hp:'自分の手札')+'</p>';
    modal((c.face?c.face+'　':'')+c.name,'<section class="bjWindow bjInspect" data-key="'+k+'" data-target="'+(aiming?'':targets[0]?.i)+'">'+
      '<div class="bjCardView">'+tile(c.id,'','',c)+'</div><div class="bjChoices">'+
      '<p class="bjWallet">エネルギー <b>'+g.energy+'</b>　すり替え <b>'+b.stock+'</b></p>'+
      (aiming?'<h4>標的を選んでください</h4>':'')+targetLine+
       (c.bj===34||c.bj===36?refillNote(g):'')+
      button(g,'Use',glyph('Skills')+'技を使う <b>−'+price+'</b>','bjTechnique',!tech||aiming)+
      (b.round?.window&&b.round.table.length>2?'<p>この技を使うと直前の札は交換できなくなります。</p>':'')+
      '</div></section>');
    const root=dialog.querySelector('.bjInspect');
    for(const el of root.querySelectorAll('.bjMark'))el.setAttribute('aria-pressed','false');
  }
  function open(i,el,drop){
    if(!canAct(game)||dialog.open||selected>=0||handSelection||main.querySelector('.dealing'))return;
    const card=game.handCard(i);
    if(!card)return;
    if(el?.dataset.bjBet||card.num&&!card.temporary&&wager(game))return place(i,el,drop);
    if(sumireKit.canSwap(game,i))return dispatch('select',{key:game.handKeys[i]});
    if(!game.canPlay(i))return;
    if(game.handCard(i).target&&living(game).length>1)return inspect(i);
    useCard(i);
  }
  function dispatch(type,data={}){
    const g=game;
    if(!canAct(g))return;
    const arg={type,...data,seq:g.bj.seq,turn:g.turn};
    if(!sumireKit.validAction(g,arg))return;
    if(dialog.open)dialog.close();
    if(window.online?.duo){
      if(type==='bet'){
        // A teammate may have defeated the original anchor during the drag.
        const seat=!online.previewParty&&online.seats?.[online.seatIndex];
        const latest=seat?Run.restore({version:1,starterRelics:true,state:seat}):online.previewParty?.()?.player;
        if(!latest||latest.floor!==g.floor||latest.sector!==g.sector)return;
        if(sumireKit.areaPayout(latest)&&!latest.enemies[arg.target]?.hp)arg.target=latest.enemies.findIndex(e=>e.hp>0);
        if(!sumireKit.validAction(latest,arg))return;
      }
      online.send('bjAction',arg);return;
    }
    const target=arg.target??g.bj.round?.target??g.target;
    if(!g.bjAction(arg))return;
    if(type==='bet')reset();
    present(g,type,target);
  }
  function fadeStand(g,flight){
    const fade=flight?.bjStand?fadeDefeated(flight):0;
    if(fade&&effectSpeed()>1)for(const e of g.enemies){
      if(e.hp)continue;
      const unit=main.querySelector('#unit'+e.i);
      for(const a of unit?.getAnimations({subtree:true})||[])if(!a.animationName)a.playbackRate=effectSpeed();
    }
    return fade;
  }
  function present(g,type,target){
    // Candidate changes and hits remain responsive even while the previous
    // coin shower is playing. Victory holds the final hit before rewards.
    const final=g.phase!=='battle';
    // Closing the table moves both sprites on phones. Measure the new field
    // unless a defeated target must stay in its old slot through contact.
    const killed=motion&&g.events.some(([i,,kind])=>kind==='hit'&&i>=0&&g.enemies[i]?.hp===0);
    const down=killed&&g.events.some(([,op,kind])=>kind==='blackjack'&&(op==='stand'||op==='cash'));
    // Keep all recipients of a 21 on screen for their damage numbers,
    // without locking input or holding back the new pair.
    const previous=killed&&!down&&!final&&g.events.some(e=>e[2]==='blackjack'&&e[3]?.sum===21)&&
      main.querySelector('.field .enemies');
    if(type==='confirm'&&motion)sumireFX.prepareExchange(g.events);
    if(!final&&!down)render(true);
    if(type==='select'||type==='cancel'){gameAudio.play('bj-tap');return}
    const current=previous&&main.querySelector('.field .enemies');
    if(current)current.replaceWith(previous);
    const flight=motion&&throwFX.play(g.events,'.hero',undefined,target,g);
    const time=animate(flight,null,g,main,g.events);
    if(current){
      const fade=flight&&!matchMedia('(prefers-reduced-motion: reduce)').matches?fadeDefeated(flight):0;
      if(fade)setTimeout(()=>previous.replaceWith(current),fade/effectSpeed());
      else previous.replaceWith(current);
    }
    if(final||down){
      busy=true;
      const fade=down?fadeStand(g,flight):0;
      const ms=motion?Math.max(final?660:0,time||0,fade):0;
      const finish=()=>{if(game===g){busy=false;render();flushEnd()}};
      if(ms)setTimeout(finish,ms/effectSpeed());else finish();
    }
  }
  function title(kind){
    return ({shift:'一つ違い',ace:'袖口の細工',seven:'七変化',insert:'予告の一手',keep:'非常階段',
      discard:'手品師の指',recover:'裏ポケット',predict:'運命の予告',create:'交換専用札を選択',ride:'一番乗り',
      order:'狙い撃ち',peek:'抜き打ち',bury:'足音を消す',ahead:'先回り',pair:'勝者の余裕'})[kind];
  }
  function pending(g){
    const p=g.bjView().pending;
    if(!p||g.justiceForced())return;
    const choose=(value,label,cls='')=>button(g,'Choose:'+value,label,cls);
    let line='',opts='',bar='';
    if(p.kind==='pair'){
      line=(p.refilled?'すり替え＋1。':'')+'勝負に使う2枚を、組ごと選んでください。';
      opts=[g.bj.round.table,p.other].map((pair,i)=>choose(i,pair.map(a=>face(a)).join('')+
        '<b>合計 '+sumireKit.points(pair)+'</b>','bjPair')).join('');
    }else if(p.min!=null){
      line=p.kind==='predict'?(p.depth&&!g.bj.round?.exchanges?'次のヒットで上から'+p.depth+'枚にあれば引く数字を宣言。':'次のヒットの数字を宣言。')+'的中して'+(sumireKit.oldBuild(g)?'自力':'素引き')+'21なら＋'+p.bonus+'。絵札は10。':
        p.kind==='ride'?'このターン最初の21で獲得する札を選択。':'手札に加える数字を選んでください。';
      for(let i=p.min;i<=p.max;i++)opts+=choose(i,face({face:'✦'+rank(i)}),'bjChoosePip');
    }else if(p.list){
      line=({peek:'次に引く数字札',order:'先に引く順にタップ。もう一度押すと解除。',bury:'山の底に送りますか？　残り '+p.count+'回',
        ahead:'次の無料配札の前に、山の底に送る札を1枚まで選択。'})[p.kind];
      opts=p.list.map((a,i)=>{
        const card=face(a)+'<small>'+(a.res?'予備':cards[a.id].name)+'</small>';
        return p.kind==='order'?button(g,'Toggle:'+i,card,'bjPickOne'):p.kind==='peek'?'<div>'+card+'</div>':
          choose(i,card+(p.kind==='bury'?'<b>底に送る</b>':''),'bjPickOne');
      }).join('');
      bar=p.kind==='peek'?choose(0,'確認','bjGold'):p.kind==='order'?button(g,'Commit','順番を確定','bjGold',true):choose(-1,'そのまま','bjMinor');
    }else if(p.items){
      line=({shift:'1〜10の範囲で最大'+p.amount+'増減。この勝負だけ有効。',ace:'この勝負だけAにする札を選択。',seven:'この勝負だけ7にする札を'+p.count+'枚まで選択。',insert:'山札の上から2番目に戻す数字札を選択。',keep:'次のターンに残す札を選択。',discard:'すり替えを得るため、1枚捨てます。',recover:'捨て札から手札に戻す1枚を選択。'})[p.kind];
      opts=p.items.map(a=>{
        const content=(a.face?face(a):'')+'<small>'+cards[a.id].name+'</small>';
        if(p.kind==='shift'){
          let values='';
          for(let i=Math.max(1,a.num-p.amount);i<=Math.min(10,a.num+p.amount);i++)
            if(i!==a.num)values+=button(g,'Number:'+a.key+','+i,'→ '+rank(i),'bjShift');
          return '<div class="bjAdjust">'+content+'<div>'+values+'</div></div>';
        }
        if(p.kind==='seven')return button(g,'Toggle:'+a.key,content,'bjPickOne');
        return choose(a.index??a.key,content,'bjPickOne');
      }).join('');
      if(p.kind==='seven')bar=button(g,'Commit','変更せず続行','bjGold');
    }
    modal(title(p.kind)+(p.queue?.length?'　残り'+(1+p.queue.length)+'回':''),'<div class="bjWindow bjPending" data-kind="'+p.kind+'"><p>'+line+'</p><div class="bjOptions">'+opts+
      '</div><div class="bjBar">'+bar+'</div></div>');
  }
  function toggle(el,g,id){
    const root=el.closest('.bjPending'),p=g.bjView().pending;
    if(!root||!p)return;
    const order=p.kind==='order',max=order?p.list.length:p.count;
    const values=JSON.parse(root.dataset.values||'[]'),i=values.indexOf(id);
    if(i>=0)values.splice(i,1);
    else if(values.length<max)values.push(id);
    else if(!order){values.shift();values.push(id)}
    root.dataset.values=JSON.stringify(values);
    for(const item of root.querySelectorAll('[data-do^="bjToggle:"]')){
      const pos=values.indexOf(+item.dataset.do.split(':')[1]);
      item.setAttribute('aria-pressed',String(pos>=0));
      item.dataset.position=pos<0?'':order?String(pos+1):'7';
    }
    const ok=root.querySelector('[data-do="bjCommit"]');
    ok.disabled=order&&values.length!==max;
    ok.textContent=order?'順番を確定　'+values.length+' / '+max:values.length?values.length+'枚を7に変更':'変更せず続行';
  }
  function command(cmd,arg,el){
    const g=game,b=g?.bj;
    if(!b||el.disabled||!el.isConnected||+el.dataset.bjSeq!==b.seq||+el.dataset.bjTurn!==g.turn)return;
    if(cmd==='bjHelp')return help();
    if(!canAct(g))return;
    const root=el.closest('.bjInspect'),i=root?g.handKeys.indexOf(+root.dataset.key):-1;
    if(root&&i<0){dialog.close();return}
    const target=root?.dataset.target===''?null:+root?.dataset.target;
    switch(cmd){
      case 'bjRebet':
        if(b.turn.spent)return change(g,false,null);
        return;
      case 'bjUnbet':return disarm();
      case 'bjLock':{
        const pick=opening(g);
        if(pick?.skill&&!locked)return change(g,true,pick.target,true);
        return;
      }
      case 'bjTarget':{
        const a=wager(g);
        if(a&&g.enemies[+arg]?.hp)return change(g,false,+arg);
        return;
      }
      case 'bjMark':
        if(!root||!g.enemies[+arg]?.hp)return;
        root.dataset.target=arg;
        for(const item of root.querySelectorAll('.bjMark'))item.setAttribute('aria-pressed',String(item===el));
        root.querySelector('[data-do="bjUse"]').disabled=!g.canPlay(i);
        return;
      case 'bjUse':
        if(!g.canPlay(i)||g.handCard(i).target&&!g.enemies[target]?.hp)return;
        dialog.close();
        if(target!=null&&!b.round&&!window.online?.duo)g.aim(target);
        if(window.online?.duo&&target!=null&&!b.round)g.target=target;
        return useCard(i);
      case 'bjCash':return dispatch('cash');
      case 'bjStand':return dispatch('stand');
      case 'bjBurst':return dispatch('burst');
      case 'bjHit':return dispatch('hit');
      case 'bjAllIn':return dispatch('allIn');
      case 'bjConfirm':return dispatch('confirm',{key:+arg});
      case 'bjCancel':return dispatch('cancel');
      case 'bjSecond':return dispatch('second');
      case 'bjRedraw':
        return modal('次の獲物','<div class="bjWindow"><p>引き直す1枚を選択</p><div class="bjOptions">'+
          b.round.table.map((a,j)=>button(g,'Again:'+j,face(a),'bjPickOne')).join('')+'</div></div>');
      case 'bjAgain':return dispatch('redraw',{index:+arg});
      case 'bjSkills':
        return modal('ヒット前に使う技','<div class="bjWindow"><p>配札直後は技を使ってから2枚目を交換できます。ヒットで引いた札は、次の技を使う前に交換してください。</p><div class="bjOptions">'+
          g.hand.map((id,j)=>g.canPlay(j)?button(g,'Skill:'+j,face(sumireKit.at(g,j))+'<span>'+cards[id].name+'　−'+g.cost(j)+'</span>','bjPickOne'):'').join('')+'</div></div>');
      case 'bjSkill':return inspect(+arg);
      case 'bjPending':return pending(g);
      case 'bjChoose':return dispatch('choose',{value:+arg});
      case 'bjNumber':{
        const [value,num]=arg.split(',').map(Number);
        return dispatch('choose',{value,num});
      }
      case 'bjToggle':return toggle(el,g,+arg);
      case 'bjCommit':return dispatch('choose',{value:JSON.parse(el.closest('.bjPending').dataset.values||'[]')});
    }
  }
  function mount(g){
    bindWager(g);
    if(dialog.open&&dialog.querySelector('.bjWindow')&&!dialog.querySelector('[data-bj-seq="'+g.bj.seq+'"][data-bj-turn="'+g.turn+'"]'))dialog.close();
    if(g.bj.pending&&!dialog.open&&!g.justiceForced()&&!window.online?.finished)pending(g);
    if(g.lab)window.lab?.sumireControls?.(g,present);
    // The game schedules these after the visible hand, including allies.
    if(typeof battleArt==='undefined'&&typeof sumireFX!=='undefined')sumireFX.warm(g);
  }
  return {badge,suitTip,relic,status,table,controls,wager,faceArt,reset,lockSkills,disarm,open,command,mount,help,fadeStand};
})();

'use strict';
const journey=(()=>{

 const supplies={
   erase:['記憶消去装置','選んだカード2枚をデッキから削除する。',0],
   copy:['複製端末','カード1枚を強化状態ごと複製する。',1],
   priority:['戦術記録装置','指定した1枚を毎戦闘の初手に含める。そのカードを削除すると効果を失う。',2],
   revive:['緊急蘇生装置','HPが0になると最大HPの40％で復活。ラン中1回。',3],
   redraw:['予備兵装','手札をすべて捨て、同じ枚数を引き直す。各戦闘1回。',4],
   repair:['携帯型修復装置','休憩所で異なる行動を2つ選べる。',5]
 };
 function supplyData(g,k){
   if(!g.compact)return supplies[k];
   const r=relics['kuze_'+k];
   return [r.name,r.desc,supplies[k]?.[2]];
 }
 const advice={
   koga:'三つの首で、心は一つか。お前たちの合図、俺にも見せてくれよ。',
   queen:'許しを待たずに一歩でも動いたら有罪か。……いいぜ、女王陛下。今の俺にどんな判決を下す？',
   yato:'雪に月に花か。どの太刀を最後まで取っておくか、俺に読めるかな？',
   elias:'その子にも、もう一度会いたい人がいるのかい？',
   sumire:'あと一枚で勝負が決まる。君はそこで止まるかい、それとも引くかい？',
   violette:'次の予告状には何を書くんだ？　手の内を少しだけ見せてくれよ。',
   chain:'鎖だけじゃなく、街ごと武器にできそうだな。お前ならどう戦う？',
   blood:'血を操るのか！　その力、まだ先がありそうだな。',
   ice:'氷だけじゃなく、時間まで操れるのか。どこまでやれるか見てみたいな！',
   eye:'その眼には、俺の槍の軌道も見えてるのか？　一本手合わせしたいな！',
   concert:'その一音で、もう客席は総立ちだ。次の曲も聴かせてくれよ！',
   kanade:'息ぴったりだな！　二人なら、どんな音だって響かせられそうだ。',
   rime:'その大剣、振るたびに薄くなるな。最後の一枚を剥がすと何が出るんだ？',
   alcor:'その剣、炎をまとったらどうなるんだ？　灰まで力にできたりしてな！'
 };
 function art(id){
   if(id.startsWith('rime'))return 'alcor/rime.webp';
   if(id.startsWith('queenForge'))return 'awakening/queen-forge'+id.at(-1)+'.webp';
   // Keep the wide cut-ins separate from the square relic art.
   if(/^(?:yato|koga|concert|queen|sumire|steam)[0-2]$/.test(id))return 'awakening/another-'+id+'.webp';
   return 'awakening/'+id+(['amane','itome','subaru','berkano'].includes(id)?'.png':'.webp');
 }
 const accent=g=>({rime:'#81e5ff',steam:'#7ae0c3',sumire:'#bd99ff',queen:'#e9bd79',concert:'#69e9ff',koga:'#ff655b',yato:'#ffc6db',elias:'#75dfc2',violette:'#c8aaff',jeff:'#4285ff',chain:'#c27aff',blood:'#ff3759',eye:'#ffc449',ice:'#50daff',kanade:'#ff59df',alcor:'#ff8b34'})[g.key];
 const classicConcert=[["客席の星空","影の護りで得るブロック＋5"],["届いた声","声援による次の攻撃の強化量＋4"],["待ちきれない開演","前奏を使うと追加でエネルギー＋3、2枚引く"]];
 const skills=g=>g.key==='concert'&&!g.concertRules?classicConcert:kuonSkills[g.queenRules==='forge'?'queenForge':g.key];
 const skillId=(g,i)=>(g.queenRules==='forge'?'queenForge':g.key)+i;
 const ability=g=>skills(g)[Number(g.awake.at(-1))];
 const supportSheet='awakening/support.webp';
 const supportPosition=tile=>'--col:'+tile%3+';--row:'+Math.floor(tile/3);
 function supportArt(tile,style,label=''){
   return '<div class="'+style+' supportArt" style="'+supportPosition(tile)+'">'+
     (label?'<small>'+label+'</small>':'')+'</div>';
 }
 const names=['久世 蒼真','八神 久遠'];
 const brotherLines=[
   'あの人、怪我してる時ほどよく喋るのよ。……会ったら、ちゃんと顔色も見てやって。',
   '「すぐ戻る」って言ったの、兄貴の方よ。……こっちはまだ、待ってるってのに。',
   '兄貴のことだから、また誰かを庇って無茶してるんでしょ。……あの馬鹿、今度は誰が助けてくれるのよ。',
   '見かけたら、ひと言でいいから連絡しろって伝えて。……声が聞ければ、それでいいから。'
 ];
 const itomeLines=[
   'この先は危険です。貴方も傷ついているはず。少し体を見せてください',
   '足を痛めましたか？　どうぞ、私の肩につかまってください。そこの椅子で少し診てみましょう',
   'その手、少し開いてみていただけますか？　……指先が震えていますね。私の力で、少し楽にできると思います',
   'お急ぎなのは分かります。ですが、せめて息が整うまでは、私に貴方の体を支えさせてください',
   '痛むところはありませんか？　ご自分では平気なつもりでも、後からひどく痛むことがあるんです。今のうちに診ておきましょう',
   '……私もつい、無理をしてしまうほうでして。よろしければ、少し休んでいきませんか？　その間に体を診ますから',
   'さっきから、右と左で足音が違いますね。どこか、かばっていませんか？　少し私に見せてください',
   'この先も戦うおつもりなんですね。でしたら、私にも少し手を貸させてください。今の貴方に、無理はさせたくありません',
 ];

 function itomeMenu(g,host){
   battleArt.load('awakening/itome-repairs.webp','high');
   host.innerHTML=`<div class="giftPanel"><header>${ascentBadge(g)}<strong>鋳留 有吾</strong><span class="line"></span>${btn('deck','デッキ確認')}${toolbar()}</header>
     <h2>身体機能の修繕・拡張</h2><p>ひとつ選択　／　今回の探索終了まで有効</p>
     <div class="giftRow">${g.itomeOffers.map((key,i)=>{
       const [name,detail]=itomeRepairs[key];
       const {tile,supportArt:extra}=relics['itome_'+key],label=['攻撃','防御','補助'][i];
       return `<button class="giftItem" data-repair="${key}">
         ${extra!=null?supportArt(extra,'repairArt',label):
           `<div class="repairArt" style="background-position:${1+tile%3*49}% ${1+Math.floor(tile/3)*49}%"><small>${label}</small></div>`}
         <b>${name}</b><span>${detail.replace(/＋?\d+%?/g,'<em>$&</em>')}</span><strong>選択する</strong></button>`;
     }).join('')}</div></div>`;
   for(const el of host.querySelectorAll('[data-repair]'))el.onclick=()=>{
     if(!busy)commit('itomeChoice',el.dataset.repair);
   };
 }
 function finishItome(g,host){
   if(!motion||matchMedia('(prefers-reduced-motion: reduce)').matches)return itomeMenu(g,host);
   host.classList.add('reacting');
   setTimeout(()=>{if(host.isConnected)itomeMenu(g,host)},750/effectSpeed());
 }
 // Include the letterbox margins, but leave controls and open dialogs alone.
 document.addEventListener('click',({target})=>{
   if(target!==document.body&&target!==main&&!target.closest('.encounter'))return;
   if(dialog.open||target.closest('button,a,input,select,textarea,[role=button]'))return;
   main.querySelector('.encounter .conversation:enabled')?.click();
 });
 // The original widescreen illustrations include the old stage. Clip just the
 // actors in the same 896 × 504 coordinates for both sizes of each sheet.
 const kuzeOutline=`M376 504L356 482 359 465 349 452 358 413 377 380 380 356
   355 370 345 384 334 386 321 399 296 397Q272 427 260 414Q247 421 241 403Q224 420 220 401
   Q197 411 202 380Q176 381 221 332Q198 330 202 319Q205 312 223 315L252 311 281 317 292 322
   297 308 305 302 309 286 324 277 327 266 335 261 342 244Q332 228 336 222Q350 170 370 170
   Q381 166 404 172L424 168 399 148 432 142 421 127 415 124 417 118 411 113 414 120
   404 112 406 118 396 109 398 116Q385 106 385 92L383 101Q373 81 387 56L376 70
   Q387 47 406 36L397 40 410 30Q421 17 439 19Q427 10 412 18Q428 7 441 18Q463 9 488 31
   Q507 41 510 69L507 63 506 85 504 79 497 106 500 137Q516 139 559 161L538 185
   578 203 583 210 597 287 605 327 615 336 620 346 613 359 615 368 608 379 619 392
   606 420 609 436 578 476 586 504Z`;
 const amaneOutline=`M30 504Q81 440 165 389L190 373Q202 370 217 373Q265 360 349 387L376 378
   Q388 351 403 330L358 383Q353 370 367 351L349 384Q346 369 356 352L317 374 306 372
   350 344 387 325 413 303 425 281 397 306Q435 256 448 222L421 254 453 211 432 215
   387 191 375 183 349 181Q342 166 342 138L328 139 317 147 302 177Q286 196 296 174
   L306 146 313 134 284 158Q272 166 271 162L309 125Q278 136 268 124L332 111
   Q309 94 314 87L342 105Q360 97 378 119L418 142 447 160 457 151 469 91Q474 57 495 36
   Q516 19 548 31Q579 43 593 84Q611 163 668 211L647 201Q724 236 766 294L739 274
   Q833 375 777 429Q816 358 749 287Q833 417 756 456Q809 395 763 345Q782 404 737 445
   Q777 384 744 356Q734 408 713 424Q742 381 726 364Q708 406 693 414L706 426
   785 476 863 504Z
   M399 374L419 328 399 365 417 349 412 365 432 328 425 364 447 329 433 357 467 346
   462 359 490 339 503 322 493 297 479 272 503 313 493 289 473 235 481 266 446 306
   421 315Z
   M677 399Q695 398 697 355L680 393 687 369 671 378 650 352Z`;
 const kuonHead=`L398 198 405 187Q410 166 460 158L457 151 436 142 436 149 430 141 425 144
   416 132 409 139 411 122 402 130 404 119 393 128 397 109Q389 116 374 110
   Q387 112 397 99L377 102 390 96 387 91 396 81Q368 86 361 71Q370 82 388 75
   L397 69Q375 68 371 50Q377 65 398 59L404 47Q388 45 386 28Q394 43 423 33
   Q440 23 455 37Q442 -1 410 18Q422 1 452 12Q467 17 467 35Q473 26 485 32
   L480 32Q500 44 507 29Q508 44 498 52Q515 65 526 50Q522 62 512 65
   L521 73 516 75Q524 80 533 71Q527 84 517 83L528 92 519 92 525 102 513 98 516 109
   511 107 509 116 500 118 503 145 538 138 557 140 571 161Q588 162 587 188L629 234`;
 const jeffHead=`L384 195Q380 186 394 177Q395 160 441 153L434 140 426 139 422 144 423 137
   411 125 402 129 410 116 397 121 403 105Q388 108 381 96Q393 102 401 99L393 93 403 85
   Q381 88 376 78Q389 86 399 79L408 68Q381 68 383 50Q384 63 403 59L421 46
   Q408 41 410 26Q411 45 442 27Q453 21 478 33Q452 -3 427 14Q439 0 467 10
   Q488 19 487 45L496 42 511 54Q519 56 523 48Q524 61 515 67Q524 82 535 72
   Q531 82 523 83L530 94 536 93 524 100Q526 108 533 105Q529 111 518 110L520 119
   513 118 508 129 498 133 492 146Q534 144 548 152L556 168 568 174 573 189 629 234`;
 function kuonOutline(jeff){
   // Both poses share the lance and the ends of the sash.
   return `M340 504L289 302 277 291 264 271 263 248 275 235 263 194 267 192 264 184 270 179
     268 175 257 186Q246 235 213 240Q191 256 201 283Q188 275 187 261L184 277
     178 254 166 264Q175 238 200 222Q158 207 139 237Q150 209 202 218L241 199 252 189
     258 178 261 172 255 168 258 164Q244 143 236 154Q237 135 215 131Q233 129 245 138
     Q236 115 219 113Q240 110 224 2Q258 91 279 101Q259 113 270 135Q277 117 294 115
     Q278 127 285 144Q268 139 273 161L281 174 276 177 283 191 280 192 292 230 299 232 307 253 306 274 320 289
     ${jeff?'337 295 350 272 356 269 375 209':'350 300 357 286 374 267 391 220'} ${jeff?jeffHead:kuonHead}
     Q654 237 656 245L658 263Q686 271 665 294L663 317 643 330 597 377 598 383 575 403 543 405
     Q601 430 630 437Q718 396 731 469Q685 422 650 448Q611 470 546 415L555 434
     548 438Q592 453 610 469Q658 443 668 497Q653 471 617 479Q585 483 548 447
     L555 474 581 504 446 504 451 483 443 504 353 504 360 486 354 486 365 462
     363 453 375 434 371 425 388 399 378 396 388 370 376 366 371 373 364 370 368 364 361 353Q341 358 331 332L310 313L355 504Z
     M${jeff?'552 267L561 269':'550 260L560 269'} 581 283 580 290 594 296 599 305 602 319 580 360 564 374 541 367Q566 355 566 343L549 306Z
     M204 220L234 206 212 219Z M215 238Q246 226 251 206Q238 226 215 238Z`;
 }
 // Keep the blade and floating cards continuous where they cross the hair.
 const amaneLight=`M131 215L254 229 243 219 277 233 305 238 283 224 314 240
   365 248 341 233 386 250 493 272 510 298 462 285 477 295 445 280 403 273
   418 284 385 269 308 252 322 261 289 249 263 242 280 253 252 239Z
   M350 164L385 167 346 224 311 217Z M365 282L405 273 388 336 342 345Z
   M339 186C220 173 202 224 282 243C205 218 232 177 339 189Z
   M378 190C474 210 471 231 357 253C478 237 476 207 378 190Z
   M285 289Q254 324 351 326Q260 319 285 289Z M382 329Q523 327 494 293Q516 321 382 329Z`;
 function portrait(id,cover,facingJeff){
   const outline=id==='kuze'?kuzeOutline:id==='amane'?amaneOutline:kuonOutline(facingJeff);
   return `<svg class="supportPortrait" viewBox="0 0 896 504" aria-hidden="true">
     <defs><clipPath id="supportClip">
       <path clip-rule="evenodd" d="${outline}"/>
       ${id==='amane'?'<path d="'+amaneLight+'"/>':''}
     </clipPath></defs>
     <image width="896" height="504" preserveAspectRatio="none" href="${battleArt.source(cover)}" clip-path="url(#supportClip)"/>
   </svg>`;
 }
 // The atlas order belongs to the artwork, independent of offer order and saves.
 const pactArt={
   subaru:{
     speaker:'雨宮 昴',frame:'awakening/oracle-tablet.webp',sheet:'awakening/oracle-scenes.webp',
     keys:['light','grace','guide','sin','return','silence','echo','seal','rain']
   },
   berkano:{
     speaker:'ベルカーノ',frame:'awakening/treatment-chart.webp',sheet:'awakening/treatment-scans.webp',
     keys:['youth','nerve','cycle','copy','stitch','burn','regen','rebirth','arms']
   }
 };
 // A choice can be reconsidered. Only the confirmation below changes the run.
 const pactLines={
   subaru:{
     light:'『祈りを捧げ、敵を討て』……最後の一発はお任せください。神様が、誰を撃つべきか教えてくださいますから。',
     grace:'『剣を振るったその手を、今度は祈りのために合わせよ』……ええ、血に濡れたままで構いませんよ。',
     guide:'『同じ音が二度響くとき、汝に道を示そう』……おや。今の鐘の音、あなたには聞こえませんでしたか？',
     sin:'『一度目は警告。二度目は宣告』……ええ、聞き間違いではありません。あの方々、全員です。',
     return:'『悪しき刃は持ち主に返せ』……あなたは防ぐことに専念してください。お返しは、僕がいたします。',
     silence:'『剣を置き、静かに待て』……耳を澄ませてみてください。あなたの鼓動だけが、少しずつ力強くなっていくでしょう？',
     echo:'『祈れ。もう一度、祈れ』……二度目の祈りは、あなたの声が途絶えたあとも、盾となって残るのです。',
     seal:'『ただひとつ、胸に秘めよ』……何をお選びになったのか、僕にもおっしゃらないでくださいね。神様と、あなたとの約束です。',
     rain:'『惜しまず捧げよ。恵みは雨となって降り注ぐ』……ああ、もう雨の匂いがしますね。'
   },
   berkano:{
     youth:'若い頃のように走り回りたい？　いいとも。……ただ、転んだときのことまでは保証しかねるよ。',
     nerve:'頭の回転に体が追いつかなくなるかもしれないね。まあ、そのときは追いつく方法を考えればいい。すぐに思いつくさ。',
     cycle:'薬が効いているうちに、二つほど用事を済ませてくれたまえ。揺り戻し？　ああ、それは律儀にやって来るとも。',
     copy:'君の記憶をふたつ写したら、魂もふたつ増えるのかな？　試してみようじゃないか',
     stitch:'右を引けば左の糸が緩む。左を引けば、今度は右だ。……おっと、同じ方ばかり引くと締まってしまうよ。',
     burn:'一度覚えたことを、もう一度だけ完璧に再現してみせよう。燃料は何かって？　今しがた覚えた、その記憶さ。',
     regen:'傷ならいくらでも治してあげよう。だから、そう一生懸命に身を守らないでくれたまえ。経過が見られないじゃないか。',
     rebirth:'万一のときは、君の体を材料に君を作り直そう。二割ほど目減りするが……まあ、私に言わせれば誤差だね。',
     arms:'力は今の倍だ。ひとつ、ふたつ、みっつ、よっつ。……五つ目は？　はは、そこで腕が動かなくなるのさ。',
     decline:'おや、残念。……いや、待てよ。施術を受けなかった君の経過も、比較には必要だな。うん、やっぱり君は人助けをしてくれたよ。'
   }
 };
 function pactSpeech(phase,key){
   const name=pactArt[phase].speaker;
   return `<div class="pactSpeech ${phase}" data-reply="${key}">
     <span class="replyPortrait"><img src="${battleArt.source(art(phase))}" alt=""></span>
     <div><b>${name}</b><p>「${pactLines[phase][key]}」</p></div>
   </div>`;
 }
 function confirmPact(g,key){
   const oracle=g.phase==='subaru',decline=key==='decline';
   const r=relics[g.phase+'_'+key];
   const title=decline?'施術を断る':r.name;
   const confirm=decline?'断って進む':oracle?'神託を授かる':'施術を受ける';
   const desc=decline?'施術を受けずに第3層へ進みます。追加の報酬はありません。':r.desc;
   const note=key==='youth'?'<p>最大HP　'+g.max+' → '+Math.max(1,Math.floor(g.max*7/10))+'</p>':'';
   modal(title,pactSpeech(g.phase,key)+'<p>'+desc+'</p>'+note+
     '<nav>'+btn('close','選び直す')+'<button class="primary acceptPact">'+confirm+'</button></nav>');
   dialog.querySelector('.acceptPact').onclick=()=>{
     dialog.close();
     commit(oracle?'oracleChoice':'treatmentChoice',key);
   };
 }
 function pactImage(id){
   const [host,key]=id.split('_'),{sheet,keys}=pactArt[host];
   return supportPosition(keys.indexOf(key))+';--sheet:'+battleArt.scene(sheet,new URL('.',document.baseURI).href);
 }
 function emblem(id){
   const r=relics[id];
   return `<span class="relicIcon rare pactMark" style="${pactImage(id)}" data-relic="${id}" data-hint="" role="img" aria-label="${r.name}　${r.desc}"></span>`;
 }
 function pactMenu(g,host){
   const oracle=g.phase==='subaru',offers=oracle?g.oracleOffers:g.treatmentOffers;
   const speaker=pactArt[g.phase].speaker;
   host.classList.add('choosing');
   host.style.setProperty('--pact-frame',battleArt.scene(pactArt[g.phase].frame,new URL('.',document.baseURI).href));
   host.innerHTML=`<header>${ascentBadge(g)}
     <span class="pactSigner"><span><img alt="" src="${battleArt.source(art(g.phase))}"></span>
       <b>${speaker}<small>第${g.sector}面　${sectorName(g)}</small></b></span>
     <span class="line"></span>${btn('deck','デッキ確認')}${toolbar()}</header>
     <div class="pactPanel">
       <h2>${oracle?'神託を授かる':'施術カルテ'}</h2>
       <p>${oracle?'神託をひとつ選択。条件を満たすと毎ターン1回まで発動します。':'恩恵と副作用を確認し、施術をひとつ選ぶか、断ってください。'}</p>
       <div class="pactRow">${offers.map(key=>{
         const id=g.phase+'_'+key,r=relics[id];
         return `<button class="pactChoice" data-pact="${key}">
           <b>${r.name.replace('神託・','')}</b>
           <span class="pactIllustration" aria-hidden="true" style="${pactImage(id)}"></span>
           <span class="pactDetail"><em>${oracle?'条件':'恩恵'}</em>${oracle?r.condition:r.benefit}</span>
           <span class="pactDetail ${oracle?'blessing':'risk'}"><em>${oracle?'恩恵':'副作用'}</em>${oracle?r.benefit:r.risk}</span>
           <strong>${oracle?'この神託を選ぶ':key==='copy'?'転写するカードを選ぶ':'施術を確認する'}</strong>
         </button>`;
       }).join('')}</div>
       ${oracle?'':'<button class="declinePact" data-pact="decline">施術を断る　›</button>'}
     </div>`;
   for(const button of host.querySelectorAll('[data-pact]'))button.onclick=()=>{
     if(busy)return;
     const key=button.dataset.pact;
     if(!oracle&&key==='copy')return pickSupply(g,'transcribe');
     confirmPact(g,key);
   };
 }
 function guidePanel(g){
   return `<div class="guidePanel" role="dialog" aria-modal="true" aria-label="導きの声">
     <h2>神託・導きの声</h2><p>山札の上から順に表示しています。1枚を手札に加え、このターン中コスト0にします。</p>
     <div>${g.draw.slice(-5).reverse().map((id,i)=>tile(id,'guideChoice:'+i)).join('')}</div></div>`;
 }
 function encounter(g){
   const id=g.phase,kuon=id==='kuon',amane=id==='amane',itome=id==='itome';
   const facingJeff=kuon&&g.key==='jeff';
   if(main.querySelector('.encounter.'+id))return;
   const subaru=id==='subaru',berkano=id==='berkano',pact=subaru||berkano;
   const lines=subaru?[
     'ようこそ。あなたがいらっしゃるのを、心待ちにしておりました。……ええ、すべて分かっていますとも。',
     'ああ、神よ。迷える子羊を救い給え。……はい。……ええ、仰せのままに。',
     'あなたへの御言葉です。『三つの教えより、ひとつを選べ。汝がそれに従うたび、我が祝福を授けよう』'
   ]:berkano?[
     'ちょうどよかった。君には被験体になってもらいたい。何、ちょっとした人助けだと思ってくれたまえ。',
     'おっと、名乗るのが先だったね。私はベルカーノ。ところで君、自分の才能を伸ばしたいと思ったことはないかな？',
     'いいとも。ぜひ、君の才能を伸ばそうじゃないか。ただし、少しだけ代償が必要だがね。'
   ]:itome?[
     itomeLines[g.itomeLine],
     '……大丈夫です。ここなら、少し肩の力を抜いてもいいんですよ。',
     'どこを治すか、一緒に決めましょう。'
   ]:amane?[
     '私は天音礼生。人を探してるの。……兄貴を見なかった？',
     brotherLines[g.seed & 3],
     'この光は、アンタたちの技にも宿せるわ。教えられるのはひとつだけ。何がいい？'
   ]:facingJeff?[
     '……ジェフ。お前は、あの時、確かに……。',
     'ああ、ハーディス。俺も覚えてる。あの雷の音だ。',
     'なんどだって殺してやる。全力で迎え撃つまでだ'
   ]:kuon?[
     'おっ、アンタたち、ここまで進んできたのか！',
     '俺は八神久遠。こいつは相棒のハーディスだ。',
     g.queenRules==='forge'?'白と黒の巨剣か。女王陛下、俺の前ではどっちを振ってくれる？':advice[g.key==='steam'?'elias':g.key]
   ]:[
     '……来たか。この先は、今までとは勝手が違う。',
     '……これ、持っていけ。',
     '礼はいらない。死なれると面倒だからな。'
   ];
   const speaker=pact?pactArt[id].speaker:itome?'鋳留 有吾　<em>イトメ ユウゴ</em>':amane?'天音 礼生':names[+kuon];
   const action=subaru?'神託を聞く':berkano?'施術の説明を聞く':itome?'体を見せる':amane?'手ほどきを受ける':kuon?'覚醒を選ぶ':'支給品を選ぶ';
   const cover=facingJeff?'jeff/kuon-encounter.png':art(id);
   const stage=battleArt.world(g,'battle');
   const ready=Promise.all([battleArt.load(stage,'high'),battleArt.load(cover,'high')]);
   main.innerHTML=`<section class="encounter ${id}">
     ${pact?'<img class="pactPortrait" alt="" src="'+battleArt.source(cover)+'">':itome?'<div class="itomePortrait"></div><div class="gravityEye" aria-hidden="true"></div>':portrait(id,cover,facingJeff)}
     <header>${ascentBadge(g)}<b>第${g.sector}面　${sectorName(g)}</b><span class="line"></span>${btn('deck','デッキ確認')}${toolbar()}</header>
     <button class="conversation"><small>${speaker}</small><b></b><span></span></button></section>`;
   const host=main.querySelector('.encounter'),talk=host.querySelector('.conversation');
   if(facingJeff)host.classList.add('jfArrival');
   host.style.setProperty('--stage',battleArt.background(stage,new URL('.',document.baseURI).href));
   if(!itome)host.style.setProperty('--glow',subaru?'#ffdf9a':berkano?'#6ef4fc':amane?'#ecabff':kuon?accent(g):'#5cfff6');
   let i=0;
   function next(){
     if(i===lines.length){
       talk.disabled=true;
       return pact?pactMenu(g,host):itome?finishItome(g,host):amane?amaneMenu(g):choices(g);
     }
     talk.querySelector('b').textContent='「'+lines[i++]+'」';
     if(facingJeff&&motion&&typeof jeffClash!=='undefined')jeffClash.omen(host,i);
     talk.querySelector('span').textContent=(i===lines.length?action:'次へ')+'  ›';
   }
   next();talk.onclick=()=>{
     if(!facingJeff||!motion||i===lines.length)gameAudio.play('confirm');
     next();
   };
   // Let the dialogue appear first. A quick skip loads the same URLs on demand.
   battleArt.follow(g,ready,()=>{
     if(pact){
       battleArt.load(pactArt[id].frame);
       battleArt.load(pactArt[id].sheet);
       return;
     }
     const offered=itome?g.itomeOffers:amane?g.lessons:g.supplies;
     if(!kuon&&offered.some(key=>relics[id+'_'+key].supportArt!=null))battleArt.load(supportSheet);
     if(kuon)skills(g).forEach((_,i)=>battleArt.load(art(skillId(g,i))));
     else if(itome)battleArt.load('awakening/itome-repairs.webp');
     else if(amane){
       battleArt.load('amane.png');
       battleArt.load('awakening/lessons.webp');
     }else battleArt.load('awakening/supplies.webp');
   });
 }
 function choiceArt(sheet,i){
   const image=battleArt.scene('awakening/'+sheet+'.webp');
   return '<div class="choiceArt" style="background-image:'+image+';background-position:'+(1+i%3*49)+'% '+(i<3?1:99)+'%"></div>';
 }

 function amaneMenu(g){
   const host=main.querySelector('.encounter');
   const {slot,id}=g.forgeTarget();
   const forge=g.key==='yato'?'雪華双刃・残心写し。'+(slot<0?'雪華双刃を1枚獲得。':'雪割を雪華双刃に交換。')+'表は残心の先頭、裏は末尾を写す。':slot<0?'「'+cards[id].name+'」を1枚獲得。':'「'+cards[g.deck[slot]].name+'」を「'+cards[id].name+'」に交換。';
   host.innerHTML='<div class="giftPanel"><header>'+ascentBadge(g)+'<strong>天音 礼生</strong><span class="line"></span>'+btn('deck','デッキ確認')+toolbar()+'</header>'+
     '<img class="amanePortrait" alt="" src="'+battleArt.source('amane.png')+'"><h2>光の手ほどき</h2><p>ひとつ選択</p><div class="giftRow">'+
     g.lessons.map(k=>{
       const [name,desc,i]=amaneLessons[k];
       const extra=relics['amane_'+k].supportArt;
       const image=extra!=null?supportArt(extra,'choiceArt'):choiceArt('lessons',i);
       return '<button class="giftItem" data-lesson="'+k+'"'+(k==='forge'?' '+prizeAttrs(cards[id]):'')+'>'+image+'<b>'+name+'</b><span>'+(k==='forge'?forge:desc)+'</span><strong>詳細を見る</strong></button>';
     }).join('')+'</div></div>';
   for(const button of host.querySelectorAll('[data-lesson]'))button.onclick=()=>{
     const k=button.dataset.lesson;
     if(k==='light')return lightPick(g);
     if(k==='polish')return pickSupply(g,k);
     const [name,desc]=amaneLessons[k],c=cards[id];
     modal(name,'<p>'+(k==='forge'?forge:desc)+'</p>'+
       (k==='forge'?'<div class="list">'+prizeTile(id)+(c.flip?tile(id,'','',yatoKit.faces[id][1],false,c):c.pair?prizeTile(c.pair):'')+'</div>':'')+
       '<nav>'+btn('close','選び直す')+'<button class="primary acceptLesson">受け取る</button></nav>');
     dialog.querySelector('.acceptLesson').onclick=()=>{dialog.close();commit('amaneChoice',k,[])};
   };
 }
 function lightPick(g,first){
   const row=g.lightOffers[first?1:0];
   modal('光の導き　'+(first?'2 / 2　共通レア':'1 / 2　共通アンコモン'),
     '<p>'+(first?'「'+prizeName(cards[first])+'」と一緒に獲得するカードを選択':'1枚選んでレアの選択へ')+'</p>'+
     '<div class="list">'+row.map(id=>prizeTile(id)).join('')+'</div>'+
     (first?'<button class="backLesson">アンコモンを選び直す</button>':btn('close','戻る')));
   if(first)dialog.querySelector('.backLesson').onclick=()=>lightPick(g);
   dialog.querySelectorAll('.card').forEach((el,i)=>el.onclick=()=>{
     if(!first)return lightPick(g,row[i]);
     dialog.close();commit('amaneChoice','light',[first,row[i]]);
   });
 }
 function choices(g){
   const kuon=g.phase==='kuon',host=main.querySelector('.encounter');
   const options=kuon?skills(g):g.supplies.map(k=>supplyData(g,k));
   function supplyArt(key){
     const extra=relics['kuze_'+key].supportArt;
     return extra!=null?supportArt(extra,'choiceArt'):choiceArt('supplies',supplies[key][2]);
   }
   host.innerHTML=`<div class="giftPanel${kuon?' awakeningPanel':''}"><header>${ascentBadge(g)}<strong>${kuon?g.hero.name:names[0]}</strong><span class="line"></span>${btn('deck','デッキ確認')}${toolbar()}</header>
    <h2>${kuon?'異能覚醒':'久世限定・異常物品'}</h2><p>${kuon?'覚醒する能力':'受け取る支給品'}をひとつ選択</p>
    <div class="giftRow">${options.map(([title,...detail],i)=>`<button class="giftItem" data-index="${i}">
     ${kuon?'<div class="giftArt" data-awakening="'+skillId(g,i)+'" style="background-image:'+battleArt.scene(art(skillId(g,i)))+'"></div>':supplyArt(g.supplies[i])}
     <b>${title}</b>${(kuon?detail:detail.slice(0,1)).map(d=>'<span>'+d+'</span>').join('')}
     <strong>${kuon?'覚醒する':'受け取る'}</strong></button>`).join('')}</div></div>`;
   for(const button of host.querySelectorAll('[data-index]'))button.onclick=()=>{
     if(busy)return;
     const index=+button.dataset.index;
     if(kuon){
       if(motion)button.classList.add('chosen');
       commit('awaken',index);
     }
     else pickSupply(g,g.supplies[index]);
   };
 }
 function pickSupply(g,kind){
   const transcribe=kind==='transcribe',duel=kind==='duel',polish=duel||kind==='polish';
   const n=duel?g.duelUpgrades:polish?Math.min(3,g.deck.filter(id=>cards[id].upgrade).length):kind==='erase'?2:['copy','priority','transcribe'].includes(kind)?1:0;
   const selectedSlots=new Set();
   const [name,desc]=transcribe?['魂の転写実験',relics.berkano_copy.desc]:duel?['久遠との再戦　／　勝利報酬','強化するカードを最大'+n+'枚までまとめて選んでください。確定するとマップに戻ります。']:
     polish?amaneLessons.polish:supplyData(g,kind);
   const options=n&&!polish?g.deck.map(id=>{
     if(kind==='erase')return deckActionTile(id);
     if(kind!=='copy')return tile(id);
     const copy=firstCity.permanent(g.compact&&cards[id].upgrade||id);
     return prizeTile(id,'',copy);
   }).join(''):'';
   modal(name,(transcribe?pactSpeech('berkano','copy'):'')+'<p>'+desc+'</p>'+(n?'<div class="list supplyList">'+options+'</div>':'')+
     (polish&&n?'<nav class="upgradeBar">'+upgradeToggle():'<nav>')+
     btn('close',duel?'戻る':'選び直す')+'<button class="primary supplyConfirm">確定</button></nav>');
   const confirm=dialog.querySelector('.supplyConfirm');
   const update=()=>{
     confirm.disabled=polish?!selectedSlots.size:selectedSlots.size!==n;
     confirm.textContent=n?(duel?'強化して進む':'確定')+'　'+selectedSlots.size+' / '+n:'受け取る';
   };
   const bindCards=()=>dialog.querySelectorAll('.supplyList .card').forEach((el,i)=>{
     if((transcribe&&!g.canTranscribe(i))||(kind==='erase'&&g.deck[i]==='ascentCurse')||(kind==='copy'&&cards[g.deck[i]].noCopy)||(polish&&!cards[g.deck[i]].upgrade)){el.disabled=true;return}
     el.disabled=false;
     el.classList.toggle('marked',selectedSlots.has(i));
     el.onclick=()=>{
       if(selectedSlots.has(i))selectedSlots.delete(i);
       else if(selectedSlots.size<n)selectedSlots.add(i);
       else if(n===1){selectedSlots.clear();selectedSlots.add(i)}
       dialog.querySelectorAll('.supplyList .card').forEach((item,j)=>item.classList.toggle('marked',selectedSlots.has(j)));
       update();
     };
   });
   if(polish&&n)bindUpgradeToggle(g,id=>deckActionTile(id,'',cards[id]),{afterRender:bindCards});
   else bindCards();
   update();
   confirm.onclick=()=>{
     dialog.close();
     if(transcribe)return commit('treatmentChoice','copy',[...selectedSlots]);
     if(duel)return commit('duelContinue',[...selectedSlots]);
     commit(polish?'amaneChoice':'supplyChoice',kind,[...selectedSlots]);
   };
 }
 function commit(op,arg,slots){
   if(game.coop)return online.send(op,arg,{slots});
   if(game[op](arg,slots)!==false){selected=-1;render()}
 }
 function badges(g){
   const s=g.supply?supplyData(g,g.supply):g.subaru?[relics['subaru_'+g.subaru].name,relics['subaru_'+g.subaru].desc]:null;
   const a=g.itome?itomeRepairs[g.itome]:g.berkano?[relics['berkano_'+g.berkano].name,relics['berkano_'+g.berkano].desc]:g.awake?ability(g):null;
   const lesson=['training','ward','flash','aura','steps','prayer'].includes(g.amane)?amaneLessons[g.amane]:null;
   return (lesson?btn('supplyInfo','✦ '+lesson[0],'supplyBadge','title="'+lesson[1]+'"'):'')+(s?btn('supplyInfo',relicIcon(g.subaru?'subaru_'+g.subaru:'kuze_'+g.supply)+(g.revived?'蘇生済み':s[0]),'supplyBadge','title="'+s[1]+'"'):'')+
    (a?btn('awakeInfo','✦ '+a[0],'awakeBadge','style="--glow:'+accent(g)+'" title="'+a.slice(1).join('。')+'"'):'');
 }
 function info(g,awake){
   if(awake?g.berkano:g.subaru){
     const r=relics[awake?'berkano_'+g.berkano:'subaru_'+g.subaru];
     const copy=awake&&g.soulCard?'<p>転写対象　'+cards[g.soulCard].name+'</p>':'';
     const state=!awake&&g.phase==='battle'&&g.supportTurn?.invoked?'<p>このターンは発動済みです。</p>':'';
     return modal(r.name,'<p>'+r.desc+'</p>'+copy+state);
   }
   if(awake&&g.itome)return modal(itomeRepairs[g.itome][0],'<p>'+itomeRepairs[g.itome][1]+'</p>');
   if(!awake&&g.amane)return modal(amaneLessons[g.amane][0],'<p>'+amaneLessons[g.amane][1]+'</p>');
   const [name,...details]=awake?ability(g):supplyData(g,g.supply);
   if(!awake)details.pop();
   if(!awake&&g.supply==='priority')details.push(g.priority==null?'指定解除済み':'指定中　'+cards[g.deck[g.priority]].name);
   if(!awake&&g.revived)details.push('使用済み');
   modal(name,details.map(x=>'<p>'+x+'</p>').join('')+
    (!awake&&g.supply==='redraw'&&g.phase==='battle'?btn('redraw',g.redrawn?'使用済み':'手札を引き直す','primary',g.redrawn||!g.hand.length?'disabled':''):''));
 }
 function cut(g,previous){
   if(!motion)return;
   const el=document.createElement('div');
   el.className='awakeningCut';
   el.style.cssText='--glow:'+accent(g)+';--duration:'+3200/effectSpeed()+'ms';
   el.style.setProperty('--image',battleArt.scene(art(g.awake),new URL('.',document.baseURI).href));
   el.innerHTML='<i></i><i></i><i></i>';
   if(g.queenRules==='forge'||g.key==='steam'){
     el.classList.add('titledAwakening',g.key==='steam'?'steamAwakening':'qfAwakening');
     el.lastElementChild.innerHTML='<b><small>異能覚醒</small>'+ability(g)[0]+'</b>';
   }
   el.setAttribute('aria-label','異能覚醒　'+ability(g)[0]);
   if(previous){
     previous.inert=true;previous.classList.remove('kuon');
     previous.classList.add('awakeningSource');
     el.prepend(previous);
   }
   main.append(el);busy=true;
   gameAudio.schedule(g.key==='jeff'?'jfDraw':'awakenRise',300);
   gameAudio.schedule(g.key==='jeff'?'zeus':'awakenStrike',1300);
   setTimeout(()=>{el.remove();busy=false},3200/effectSpeed());
 }
 return {encounter,commit,badges,info,cut,emblem,guidePanel,choiceArt,supportPosition,duelUpgrades:g=>pickSupply(g,'duel')};
})();

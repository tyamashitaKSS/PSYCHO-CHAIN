'use strict';
const defeatFX=(()=>{
 const lines={
   chain:[
     '……この手から、鎖がほどけていく。',
     '車は浮くのに、腕一本上がらないか。',
     '伏せろ。……瓦礫が落ちる。',
     '一本でいい。あの柱に、届けば……。',
     '鎖の音がやんだ。……妙に静かだな。',
     '俺ごと縛れば、止められたか……？',
     '逃げ道は空けた。……先に行け。',
     '……浮けよ。小石ひとつくらい。',
     '最後の一本、見切ってたのか。',
     '手を離すぞ。……もう、支えきれない。'
   ],
   blood:[
     'くそっ……まだ、拳は握れるのに。',
     'へっ、いいのをもらっちまった。',
     '吠えろよ……喉、どうしちまった？',
     '立てよ、俺の脚！　……立てってんだ。',
     'あと一発、殴り合おうぜ……なあ。',
     '牙までへし折るかよ……気に入った！',
     '血が足りねえ。……頭が冷えてきたぜ。',
     'おい、勝手に爪を引っ込めんなよ。',
     'ハッ……今のは、骨に響いたぜ。',
     '寝てろってか？　……五分だけだぞ。'
   ],
   ice:[
     'あと一秒だけ、止められたら……。',
     '秒針が……私を追い越していく。',
     'あら……吐く息が、もう白くない。',
     '指先が冷たい。……これが、寒さ？',
     '今の一瞬に、戻れたなら……。',
     '氷が解ける音って、雨に似てるのね。',
     '待って。まだ、さよならを言ってない。',
     '凍らせた涙まで、溶けちゃった。',
     '……時計の音が、こんなに大きい。',
     '雪が地面に着くまで、そばにいて。'
   ],
   koga:[
     'マックス、おいで。……今日はここまでだ。',
     '三つとも、そんな顔すんなって。',
     'ああ、聞こえてる。……いい子だ。',
     '次は俺が、お前を背負う番だな。',
     '悪いな。もう、指笛も鳴らせねえや。',
     '顔、舐めんなって……くすぐってえ。',
     'もういい。左も右も、牙をしまえ。',
     '血が足りねえな。……もう少し、ここにいろ。',
     '待てだ、マックス。……仇なんか、いらねえ。',
     '帰ろうぜ。いつもの道でよ。'
   ],
   queen:[
     '……誰が、勝っていいと言ったの。',
     '判決は……まだ、読み終えていないわ。',
     'その剣に、触れないで。',
     '……よくも、私の前で。',
     '顔を上げる許可は……出していない。',
     '静粛に。……少し、休むわ。',
     '白まで……私に背くのね。',
     'その一撃、記録しておきなさい。',
     '今のは……何の罪にしようかしら。',
     '私が目を閉じたら……閉廷よ。'
   ],
   yato:[
     '……散る花の先までは、見えなんだ。',
     '雪が、音を消したか。足音を聞き逃した。',
     '今の太刀筋……覚えておこう。',
     'あと一手。いや、そこまで読まれていたか。',
     '月はまだ高い。少しだけ、休ませてくれ。',
     'この眼に映ったのは……叶わぬ方の明日か。',
     'すまぬ。約束の場所には、遅れそうだ。',
     '柄を握る力が……もう残っておらぬ。',
     '返しの一太刀が、届かぬとはな。',
     '……次は、私が先を取る。'
   ],
   eye:[
     '……もう、死線が見えない。',
     '一寸、踏み込みが浅かった。',
     '見えていた。斬れなかった。それだけだ。',
     '……参った。見事な間合いだ。',
     'せめて、刀を鞘に……。',
     '魔眼に頼りすぎたか。未熟だな。',
     '最後の一太刀に、迷いが出た。',
     '読まれたのは、こちらの呼吸か。',
     'この眼を閉じても、今の一手は忘れぬ。',
     '刀を拾う手が……震えるとはな。'
   ],
   rime:[
     '刀身、破断。……柄は離すな。',
     'あと一振り、残っていたのに。','氷装、解除。……重いな。',
     '反転、間に合わず。','指が……柄から離れない。',
     '剣の陰に入れ。まだ、盾にはなる。',
     '足場ごと、砕かれたか。','……次は、初手から斬り込む。',
     '刃に、映っていたのは……。','極光を、見失った。'
   ],
   alcor:[
     '残火、ゼロ。……ここまでか。',
     '極光剣、再起動。……応答しろ。',
     '侵蝕が、指先まで……。',
     '出力を切れ。……巻き込むぞ。',
     '視界不良。……灰か、これは。',
     '仮面は外すな。……頼む。',
     '冷却完了。……寒いな。',
     'まだ火はある。燃やすものがない。',
     '限界値を……読み違えたか。',
     'この灯だけは、消すな……。'
   ],
   jeff:[
     '見事だ！　……この一戦、君に譲ろう。',
     'メガーロス！　ああ、君に言ったんだ。',
     'ああ、愉快だ。負けてなお、胸が躍る！',
     '君の名を聞かせてくれ。忘れたくない。',
     'すまない、アテナ。私の読み負けだ。',
     '雷鳴が遠いな……もう幕引きかい？',
     'さあ、握手を！　……手が上がらないな。',
     '十二柱も、今の一撃には驚いただろう！',
     '参ったよ。次の勝負は、いつにする？',
     '惜しいな。まだ君の底が見えない。'
   ],
   concert:[
     ['ごめん。指が、もう……','今日は私が、手を引く番だね。'],
     ['……前奏だけで終わっちゃった。','続きは、いちばん前で待ってる。'],
     ['音が遠いな。','私の声、ここまで届いてる？'],
     ['シオン、腕は大丈夫？','上がんない。ちょっと、はしゃぎすぎた。'],
     ['鍵盤、ひとつ割れちゃった。','その音だけ私が歌うから。'],
     ['今日はここまで、かな。','うん。でもアンコールは取っといて。'],
     ['暗いね、客席。','待って。今、明かりつける。'],
     ['さっき、笑ってた？','うん。奏がすっごく楽しそうだったから。'],
     ['音、外しちゃった。','次も同じとこ、聴きに来るよ。'],
     ['最後まで、ありがとう。','まだいるよ。片付け、一緒にしよ。']
   ],
   kanade:[
     ['シオン……返事、してよ。', '……聴こえてるよ、奏。'],
     ['ごめん。拍、ずれちゃった。', 'ハハッ、あれは裏拍！'],
     ['次の小節、お願い。', '……そこ、二人でやるとこ。'],
     ['背中が、寒いよ。', 'ごめん。影が薄くてさ。'],
     ['音量、上げてもいい？', '……もう、最大だよ。'],
     ['最後の音、聴こえた？', 'うん。綺麗だった。'],
     ['ひとりじゃ、奏でられない。', 'なら、今日はここまで！'],
     ['アンコールは……？', '次の夜まで、お預け。'],
     ['シオン、消えないで。', '目を閉じて。そこにいる。'],
     ['……静かになったね。', 'しっ。まだ余韻がある。']
   ],
   sumire:[
     '……今夜は、ここまでですわ。',
     'あと一枚だけ。そう思ったのが運の尽き。',
     'まあ、二十二。ひとつ余りましたわ。',
     'その七は、わたくしの袖にあったはず……。',
     '仮面はそのままに。顔が熱いの。',
     'お上手ですこと。お名前を伺っても？',
     '勝ち逃げの機会を、逃しましたわね。',
     'ふふっ、久しぶりに手が震えましたわ。',
     'あら……予備の札まで、お見通し？',
     'お勘定は、次の大当たりで。'
   ],
   violette:[
     '……フォールド。お見事ですわ。',
     'あら、袖の中までお見通し？',
     '今夜はわたくしが、出し抜かれる番ね。',
     '予告状、出すのが早すぎたかしら。',
     'その切り札……ぜひ盗みたかった。',
     '仮面の下は、見ないお約束よ。',
     'あと一枚。……欲をかきましたわ。',
     'ふふっ。拍手くらい、いただけるかしら？',
     'まあ。わたくしから笑顔を盗むなんて。',
     '零時の鐘……逃げ損ねましたわ。'
   ],
   steam:[
     'ミラ、赤い弁を……ゆっくり閉じて。',
     '一拍、足りなかったか。',
     'ああ、まだ君の手は温かいね。',
     'それは私の息だよ。取っておいてくれ。',
     '歯車の音が、こんなにも遠い。',
     '眼鏡が曇って……君の顔が見えないな。',
     'その拳で、今度は私の胸を叩いてくれ。',
     '白衣のポケットに、替えの針がある。',
     '夜明けには、もう一度火を入れよう。',
     '聞こえるよ、ミラ。……もう一度だけ。'
   ],
   elias:[
     'ミラ、もう踊らなくていい。',
     '糸を切ろう。……君まで倒れてしまう。',
     'おや、手が震える。針が通らないな。',
     '私の名を呼ぶのは……誰の魂だ？',
     'ミラ、その手を少し貸してくれ。',
     '死者を起こす私が、眠くなるとはね。',
     'その鐘は、私のために鳴っているのか。',
     '泣かないで。頬の糸がほどけてしまう。',
     '次は私が、君に起こされる番かな。',
     'ミラ……最後に、君の顔を見せて。'
   ]
 };

 // Draw once per scene. Each hero has a separate pool, unrelated to the run seed.
 const pools=new Map();
 function nextLine(key){
   if(!lines[key].length)return '';
   if(!pools.has(key))pools.set(key,{remaining:[],last:null});
   const pool=pools.get(key);
   if(!pool.remaining.length)pool.remaining=lines[key].slice();
   // At a cycle boundary, keep the last line eligible for later draws.
   const options=pool.remaining.length>1?pool.remaining.filter(line=>line!==pool.last):pool.remaining;
   const chosen=options[Math.floor(Math.random()*options.length)];
   pool.remaining.splice(pool.remaining.indexOf(chosen),1);
   pool.last=chosen;
   return chosen;
 }
 const sheets=new Map();
 const isSumire=key=>key==='violette'||key==='sumire';
 const reduced=()=>window.matchMedia('(prefers-reduced-motion: reduce)').matches;
 function preload(key,clear=false){
   if(lines[key]&&!reduced())return sheet(key,clear);
 }
 function sheet(key,clear=false){
   // After Kosuke's gravity attack, both Sumire styles and Steam Elias use their defeat sequence.
   if(key==='queen'&&clear)key='queenWin';
   if(key==='yato'&&clear)key='yatoWin';
   if(key==='koga'&&clear)key='kogaWin';
   if(!sheets.has(key)){
     const image=new Image();
     image.decoding='async';
     image.src=key==='queen'||key==='queenWin'?'assets/images/queen/'+(clear?'victory':'defeat')+'.webp':
       key==='concert'?'assets/images/web/concert/defeat.webp?v=liveHands1':
       key==='koga'||key==='kogaWin'?'assets/images/web/koga/'+(clear?'victory':'defeat')+'.webp':
       key==='steam'?'assets/images/web/steam/defeat-sequence.webp':
       key==='sumire'?'assets/images/web/sumire/defeat.webp':
       key==='yatoWin'?'assets/images/web/yato/victory.webp':'assets/images/defeat/'+key+'.webp';
     // Defeat always uses the same sequence of three close-ups, including Another Yato.
     if(key==='steam')image.onerror=()=>{image.onerror=null;image.src='assets/images/web/steam/defeat.webp'};
     image.decode?.().catch(()=>{});
     sheets.set(key,image);
   }
   return sheets.get(key);
 }

 const clamp=x=>Math.min(1,Math.max(0,x));
 const tau=Math.PI*2;
 function stroke(c,points,width=2){
   c.lineWidth=width;
   c.beginPath();
   for(const [x,y] of points)c.lineTo(x,y);
   c.stroke();
 }
 function ring(c,x,y,r,w=2){
   c.lineWidth=w;
   c.beginPath();c.arc(x,y,r,0,tau);c.stroke();
 }

 // Render the diffuse light at a sixth of the resolution, then draw the crisp
 // shapes on top. Blurring every individual bar/link used to stall the finale.
 function lightLayer(){
   const surface=document.createElement('canvas');
   surface.width=surface.height=120;
   const light=surface.getContext('2d',{willReadFrequently:true});
   light?.scale(1/6,1/6);
   return light;
 }
 const effectEnd={queen:2.6,concert:3.18,blood:.86,yato:1.08,eye:.98,alcor:1.21,jeff:1.13};
 // Keep the rain, the palm hitting the puddle and the last line on one clock.
 const handDown=.56,rest=1.38;
 function packWeather(c,t,clear){
   const fade=1-clamp((t-2.24)/1.04);
   if(!fade)return;
   c.save();c.globalCompositeOperation='lighter';
   if(clear){
     // Backlit dust over the still of the pack at sunset.
     for(let i=0;i<32;i++){
       const q=(i*.297+t*.34)%1;
       c.globalAlpha=.73*fade*Math.sin(q*Math.PI)**2;
       const x=(i*197)%764-27+21*Math.sin(3*q+i),y=709-(i*97)%630-q*134;
       c.fillStyle=i%4?'#ffb473':'#fff8d0';
       c.beginPath();c.ellipse(x,y,1+i%3,2+i%5,.61,0,tau);c.fill();
     }
   }else{
     // A distant curtain and shorter foreground streaks slow as Max moves in.
     const quiet=clamp((t-rest)/.84),age=t-handDown;
     c.strokeStyle='#a7d9ff';
     for(let i=0;i<82;i++){
       const fast=i%4===0;
       const q=(i*.713+t*(fast?1.94:1.27))%1;
       const x=(i*137)%750+34-89*q,y=q*835-66;
       c.globalAlpha=(fast ? .43 : .24)*fade*(1-.66*quiet)*Math.sin(q*Math.PI);
       stroke(c,[[x,y],[x-(fast?6:3),y+(fast?60:27)]],fast?1.8:1);
     }
     if(age>=0&&t<rest){
       // Two ripples and a fan of droplets start at the gloved fingertips.
       const impact=clamp(age/.82);
       for(let j=0;j<2;j++){
         const u=clamp(impact*1.2-j*.2);
         c.globalAlpha=.94*Math.sin(Math.PI*Math.sqrt(u));
         c.lineWidth=3-2*u;c.strokeStyle=j?'#ff9389':'#c2e4ff';
         c.beginPath();c.ellipse(313,687,32+307*u,4+41*u,0,0,tau);c.stroke();
       }
       for(let i=0;i<30;i++){
         const u=clamp(age/(.31+(i*7%11)*.04));
         if(u>=1)continue;
         const x=313+(i%2?1:-1)*(72+i*67%279)*u;
         const y=685-4*u*(1-u)*(24+i*47%112);
         c.fillStyle=i%3?'#9acaff':'#ffe9e1';c.globalAlpha=.97*(1-u*u);
         c.beginPath();c.ellipse(x,y,1.5,2+i%5,(i%2?1:-1)*(u-.5)*3,0,tau);c.fill();
       }
     }
   }
   c.restore();
 }
 // All choreography uses seconds on the same clock as the three cel changes.
 function signature(c,key,t,color){
   const split=clamp((t-.34)/1.38),fall=split*split;
   c.save();
   c.globalCompositeOperation='lighter';
   c.fillStyle=c.strokeStyle=color;
   c.globalAlpha=.85*(1-clamp((t-1.05)/1.5));
   switch(key){
    case 'chain':
     // Each half pulls away from the snapped link.
     c.translate(365,515);c.rotate(-.35);c.beginPath();
     for(const side of [-1,1]){
       for(let i=0;i<10;i++){
         c.save();
         c.translate(side*(23+i*49+split*225),fall*(370-i*30));
         c.rotate(-side*split*(1.7-i*.17));
         c.moveTo(32,0);c.ellipse(0,0,32,i%2?6:15,0,0,tau);c.restore();
       }
     }
     c.lineWidth=5;c.stroke();
     break;
    case 'blood':{
     const pulse=Math.min(1,t/.86);
     c.translate(340,505);
     c.globalAlpha=.8*(1-pulse);
     ring(c,0,0,40+pulse*410,9-7*pulse);
     for(let i=-1;i<=1;i++){
       const x=i*66-120;
       c.beginPath();c.moveTo(x-90,220);
       c.quadraticCurveTo(x+60,0,x+350,-410*pulse);
       c.quadraticCurveTo(x+95,-15,x-90,220);c.fill();
     }
     break;
    }
    case 'ice':
     c.translate(342,335);
     c.rotate(Math.min(t,.54)*1.6);c.beginPath();
     for(let i=0;i<12;i++){
       c.save();c.rotate(i*tau/12);
       c.translate(0,-fall*(135+i*18));c.rotate(fall*(i%3-1));
       c.moveTo(0,-285);c.lineTo(0,-321);
       c.moveTo(-330*Math.sin(.25),-330*Math.cos(.25));
       c.arc(0,0,330,-Math.PI/2-.25,-Math.PI/2+.25);
       c.restore();
     }
     c.lineWidth=6;c.stroke();
     if(t<.85)stroke(c,[[-75,181],[0,0],[104,242]],3);
     break;
    case 'queen':{
      // The gilded ring breaks on impact, dropping shards of the Queen's seal.
      const f=clamp(t/2.6);
      c.save();
      for(let i=0;i<35;i++){
       const u=(i*17%37)/37,w=(i*31%23)/23,age=clamp(f*1.35-w*.39);
       c.save();c.translate(u*810-40+54*Math.sin(age*6+i),-55+820*age*age);
       c.rotate(i+age*9);c.globalAlpha=.8*(1-f);
       c.fillStyle=i%3?'#e44270':'#ffdb93';
       c.beginPath();c.moveTo(-9,0);c.quadraticCurveTo(1,-11,12,-3);
       c.quadraticCurveTo(5,10,-9,0);c.fill();c.restore();
      }
      c.restore();
      break;
    }
    case 'yato':
    case 'eye':
     for(let i=0;i<3;i++){
       const u=clamp((t-.18*i)/.62);
       if(!u||u===1)continue;
       c.save();c.translate(350,310+i*84);c.rotate(i===1?.65:-.49);
       stroke(c,[[-640+u*1000,0],[-540+u*1400,0]],7*(1-u));
       c.restore();
     }
     break;
    case 'alcor':
     // Glowing heat gauge drains and the visor signal breaks into strips.
     for(let i=0;i<16;i++){
       if(i>=16*(1-clamp(t/1.12)))break;
       c.fillRect(218+i*19,575,13,22);
     }
     if(t<1.21)for(let i=0;i<9;i++){
       const n=i*83+Math.floor(t*18)*37;
       c.fillRect(n%620,(n*29)%720,n%172,1+i%4);
     }
     break;
    case 'jeff':
     for(let i=0;i<4;i++){
       if(t>1.13-i*.18)continue;
       c.beginPath();
       for(let j=0;j<18;j++){
         const noise=Math.sin(j*78+i*20+Math.floor(t*21)*35);
         c.lineTo(120+j*33+noise*28,540-j*(11+i*9)+noise*57);
       }
       c.lineWidth=2+i%2;c.stroke();
     }
     break;
    case 'concert':{
     // The two signals go quiet as Shion catches Kanade.
     const drop=clamp((t-.21)/1.31),quiet=1-clamp((t-.38)/1.57);
     c.globalAlpha=.82*quiet;
     for(let j=-17;j<=17;j++){
       const u=(j+17)/34,x=360+j*21;
       const h=7+48*quiet*Math.abs(Math.sin(u*30-t*11)*Math.cos(t*5-j*.3));
       c.save();c.translate(x,550+drop*drop*(104+5*(j*j%29)));
       c.rotate(drop*Math.sin(j*7));c.fillStyle=j<0?'#4ce4ff':'#ff77d8';
       c.fillRect(-5,-h,9,h);c.restore();
     }
     for(let side=0;side<2;side++){
       c.strokeStyle=side?'#ff6fec':'#65edff';c.beginPath();
       for(let n=0;n<=150;n++){
         const x=n*4.8,amp=quiet*(16+58*Math.sin(x/123)**2);
         c.lineTo(x,508+amp*Math.sin(n*.37+side*3+t*14)*Math.cos(n*.09+t*5));
       }
       c.lineWidth=2.5;c.stroke();
     }
     break;
    }
    case 'kanade':
     for(const side of [-1,1]){
       c.fillStyle=side<0?'#32dfff':'#ff45ec';
       c.beginPath();
       const volume=1-clamp((t-(side<0?.76:.23))/1.05);
       for(let i=0;i<42;i++){
         const h=volume*(4+60*Math.abs(Math.sin(i*1.1+t*11)*Math.cos(i*.24-t*3)));
         c.rect(358+side*i*8,520-h,4,h*2+1);
       }
       c.fill();
     }
     break;
    case 'sumire':
     if(t<1.84)for(let j=0;j<12;j++){
       const s=clamp((t-.044*j)/1.29);
       if(!s||s===1)continue;
       c.save();
       c.translate(355+(j-5.5)*73*s,445-(490+j%4*83)*s+1060*s*s);
       c.rotate(j+.28*s);c.scale(Math.cos(s*(8+j)),1);
       c.globalCompositeOperation='source-over';c.fillStyle=j%2?'#533079':'#f6bd4a';
       c.beginPath();c.arc(0,0,25,0,Math.PI*2);c.fill();c.strokeStyle='#ffedac';ring(c,0,0,20,3);
       c.fillStyle='#fff3da';c.font='bold 24px Georgia';c.textAlign='center';c.fillText('7',0,8);c.restore();
     }
     break;
    case 'violette':
     c.globalCompositeOperation='source-over';
     for(let i=0;i<4;i++){
       const u=clamp((t-i*.1)/1.55);
       c.save();
       c.translate(510+(i-1.5)*(50+145*u)-150*u,475-380*u+795*u*u+i*12);
       c.rotate((i-1.5)*(.28+3*u));
       c.scale(Math.cos(u*8+i),1);
       c.fillStyle='#32134b';c.fillRect(-37,-52,74,104);
       c.lineWidth=3;c.strokeRect(-37,-52,74,104);
       c.fillStyle='#efd6ff';c.textAlign='center';c.font='46px serif';
       c.fillText('♠♥♦♣'[i],0,15);c.restore();
     }
     break;
    case 'elias':
     // Souls spiral out of the broken vessel, leaving a single drop.
     for(let i=0;i<7;i++){
       const u=clamp((t-.15*i)/1.85);
       if(!u||u===1)continue;
       c.save();c.globalAlpha=.85*Math.sin(u*Math.PI);
       c.translate(556+Math.sin(u*7+i*2.4)*74+u*58,535-570*u);
       c.beginPath();c.moveTo(0,-46);
       c.bezierCurveTo(27,13,-24,22,0,-46);c.fill();
       ring(c,0,-6,13,1);c.restore();
     }
     if(t>1.5){
       c.beginPath();c.arc(525,587+450*(t-1.5)**2,4,0,tau);c.fill();
     }
     break;
   }
   c.restore();
 }

 // In image coordinates, so each pulse stays under Mira's fingers during
 // the recoil, the change of pose and the final camera push.
 function steamHeart(c,t,frame){
   const [x,y,mx,my]=[[325,316,460,376],[320,345,505,396],[338,372,454,396]][frame];
   const wave=(start,duration)=>Math.sin(Math.PI*clamp((t-start)/duration));
   const beat=at=>wave(at,.24)+.57*wave(at+.185,.21);
   const heat=.98*(1-clamp(t/.55))+.42*beat(.49)+.86*beat(1.14)+.2*beat(2.22);
   c.save();
   c.translate(-360,-360);
   // The last embers in the glass fade to black. The brooch answers once.
   if(frame===2){
     const mask=c.createRadialGradient(x,y,1,x,y,29);
     mask.addColorStop(0,'#100b16');mask.addColorStop(1,'#100b1600');
     c.globalAlpha=.97*clamp((t-1.49)/.74);
     c.fillStyle=mask;c.fillRect(x-29,y-29,58,58);
   }
   c.globalCompositeOperation='lighter';
   function light(a,b,r,power,color){
     if(power<.002)return;
     c.globalAlpha=clamp(power);
     const fill=c.createRadialGradient(a,b,0,a,b,r);
     fill.addColorStop(0,'#fff2bb');fill.addColorStop(.17,color);fill.addColorStop(1,color+'00');
     c.fillStyle=fill;c.fillRect(a-r,b-r,2*r,2*r);
   }
   light(x,y,76+heat*55,heat*.78,'#ff4826');
   light(mx,my,42,.65*beat(1.82),'#ff3150');
   for(const at of [.02,.49,1.14]){
     const u=clamp((t-at)/.59);
     if(!u||u===1)continue;
     c.globalAlpha=.6*(1-u)**2;c.strokeStyle='#ff7048';
     ring(c,x,y,25+88*u,2.5-u);
   }
   // Splinters arc away from the boiler. The second pose catches the
   // escaping vapour, which thins before the two foreheads meet.
   for(let i=0;i<34;i++){
     const d=t-i%6*.035;
     if(d<=0||d>.98)continue;
     const a=-2.57+(i*13%37)/37*2.87,s=104+(i*57%293);
     const point=u=>[326+Math.cos(a)*u*s,310+Math.sin(a)*s*u+242*u*u];
     c.globalAlpha=.95*(1-d)**1.3;c.strokeStyle=i%3?'#ffa350':'#fff7b2';
     stroke(c,[point(d),point(Math.max(0,d-.03))],i%3+1);
   }
   for(let i=0;i<13;i++){
     const u=clamp((t-i*.035)/1.14);
     light(345+u*126+22*Math.sin(i*2+u*6),324-u*(155+i*4),13+u*51,.105*Math.sin(u*Math.PI),'#8eacc3');
   }
   c.restore();
 }

 function draw(c,image,key,t,color,light){
   const size=image.naturalHeight;
   const pack=key==='koga',single=image.naturalWidth===size;
   const frame=pack?(t<handDown?0:t<rest?1:2):(t<.42?0:t<1.08?1:2);
   const cards=isSumire(key);
   const recoil=pack&&single?0:1-clamp(t/.33);
   const impact=pack&&!single&&t>=handDown?Math.sin((t-handDown)*32)*(1-clamp((t-handDown)/.34))**2:0;
   const zoom=1.02+.075*recoil+.045*clamp(t/3.3);
   c.save();
   c.translate(360+5*recoil*Math.sin(t*88),360+11*impact+4*recoil*Math.cos(t*63));
   c.scale(key==='violette'?-zoom:zoom,zoom);
   if((key==='queen'||key==='yato'||key==='koga'||key==='steam')&&single){
     // Single portraits include Steam Elias's still fallback if the strip is missing.
     c.drawImage(image,-360,-360,720,720);
   }else c.drawImage(image,size*frame+4,4,size-8,size-8,-360,-360,720,720);
   if(key==='steam')steamHeart(c,t,single?2:frame);
   c.restore();
   c.save();
   c.fillStyle=color;
   c.globalAlpha=.28*recoil;c.fillRect(0,0,720,720);
   c.fillStyle='#060317';
   c.globalAlpha=.25*clamp((t-1.1)/1.6);c.fillRect(0,0,720,720);
   c.restore();
   if(pack)return packWeather(c,t,single);
   if(cards&&typeof sumireScenes!=='undefined')return sumireScenes.portrait(c,key,t);
   if(key==='steam')return;
   if(t>=(effectEnd[key]??2.55))return;
   if(light){
     light.clearRect(0,0,720,720);
     signature(light,key,t,color);
     c.save();c.globalCompositeOperation='lighter';c.globalAlpha=.58;
     c.drawImage(light.canvas,0,0,720,720);c.restore();
   }
   signature(c,key,t,color);
 }

 // The same stage moves out of the animation dialog into the result, retaining its
 // canvas, heading and dialogue. A skip or reduced motion draws the final pose directly.
 const lossLines=new WeakMap();
 function makeStage(g,clear,line){
   const {key,hero}=g,duet=key==='kanade'||key==='concert';
   const stage=document.createElement('div');
   stage.className='defeatStage';
   stage.innerHTML='<div class="sky"></div><canvas width="720" height="720" aria-hidden="true"></canvas>'+
     '<div class="shade"></div><div class="epilogue"><small aria-hidden="true"></small>'+
     '<h2><strong></strong></h2><b></b><p></p></div>';
   const title=stage.querySelector('.epilogue');
   title.querySelector('small').textContent=clear?'CLEAR':'DEFEAT';
   title.querySelector('strong').textContent=clear?'第3層突破':'戦闘敗北';
   title.querySelector('b').textContent=duet?'鳴瀬 奏':hero.name;
   const quote=title.querySelector('p');
   if(line&&lines[key].length)quote.textContent='「'+(duet?line[0]:line)+'」';
   else quote.remove();
   if(duet){
     const reply=document.createElement('div');
     reply.className='reply';
     reply.innerHTML='<b>シオン</b><p></p>';
     reply.querySelector('p').textContent='「'+line[1]+'」';
     title.append(reply);
   }
   return stage;
 }
 function accent(g){return g.key==='jeff'?'#71bbff':g.hero.color}
 // A portrait is independent of the result screen and owns no animation clock.
 // Keep the same face, timing and lettering when a scene is viewed out of order.
 function portrait(g,clear,line,stage=makeStage(g,clear,line)){
   const image=sheet(g.key,clear),color=accent(g);
   const canvas=stage.querySelector('canvas');
   const c=canvas.getContext('2d',{willReadFrequently:true});
   if(!c)return;
   const cards=isSumire(g.key)&&typeof sumireScenes!=='undefined';
   if(cards)sumireScenes.prepare(g.key);
   const light=g.key==='koga'||g.key==='steam'||cards?null:lightLayer(),title=stage.querySelector('.epilogue');
   const name=title.querySelector('b'),quote=title.querySelector('p'),reply=title.querySelector('.reply');
   function reveal(t){
     const opacity=clear&&g.key!=='steam'&&!isSumire(g.key)?clamp(t/.2):1;
     if(canvas.style.opacity!==String(opacity))canvas.style.opacity=opacity;
     const enter=clamp((t-.28)/.46);
     title.style.opacity=enter;
     title.style.translate=(-2*(1-enter)**3)+'cqw 0';
     name.style.opacity=clamp((t-.74)/.36);
     const lineAt=reply ? .8 : g.key==='koga'&&!clear?rest:1.02;
     if(quote)quote.style.opacity=clamp((t-lineAt)/.4);
     if(reply)reply.style.opacity=clamp((t-1.65)/.4);
   }
   return {stage,image,canvas,title,name,quote,reply,duration:reply?4.35:3.6,
     paint:t=>draw(c,image,g.key,t,color,light),reveal};
 }
 function finalPose(summary,stage,g,clear){
   const image=sheet(g.key,clear),canvas=stage.querySelector('canvas');
   const paint=()=>{
     if(stage.parentNode!==summary||!image.naturalHeight)return;
     const ctx=canvas.getContext('2d',{willReadFrequently:true});
     if(!ctx)return;
     try{draw(ctx,image,g.key,3.6,accent(g))}
     catch(error){console.error('リザルトの立ち絵を描画できませんでした',error)}
   };
   canvas.oncontextrestored=paint;
   if(image.complete)paint();
   else image.addEventListener('load',paint,{once:true});
 }
 function result(summary,g,clearLine=null,deferPose=false){
   if(clearLine===null&&!lossLines.has(g))lossLines.set(g,nextLine(g.key));
   const stage=makeStage(g,clearLine!==null,clearLine??lossLines.get(g));
   summary.classList.add('characterResult');
   summary.dataset.hero=g.key;
   summary.style.setProperty('--accent',accent(g));
   summary.querySelector('h2').remove();
   summary.prepend(stage);
   // The duel covers the result. Only paint the still if it is actually shown.
   const showPose=()=>finalPose(summary,stage,g,clearLine!==null);
   if(!deferPose)showPose();
   return showPose;
 }

 // Steam Elias shares the timing of the impact, heartbeats and final flicker in both scenes.
 function audioCues(key,clear=false){
   if(key==='steam')return [
     {at:0,id:'st-slam',rate:.83},{at:.08,id:'st-jet',rate:.72},{at:.42,id:'st-lock',rate:.76},
     {at:.49,id:'stHeartbeat',rate:1.03},{at:1.14,id:'stHeartbeat',rate:.86},
     {at:1.82,id:'elPulse',rate:.88},{at:2.22,id:'stFalter',rate:.75}
   ];
   if(key==='violette')return [{at:0,id:'vt-ward',rate:.84},{at:.42,id:'vt-flick',rate:.76},{at:1.08,id:'vt-deal',rate:.71}];
   if(key==='sumire')return [{at:0,id:'bj-stop',rate:.91},{at:.42,id:'bj-chips',rate:.75},{at:1.07,id:'bj-burst',rate:.85}];
   if(key!=='queen')return [];
   return clear?[{at:0,id:'rqHush',rate:.83},{at:1.02,id:'rqWrit',rate:.76}]:
     [{at:0,id:'rqThrone',rate:.87},{at:.40,id:'rqFracture',rate:.80},
      {at:1.05,id:'rqFall',rate:.91},{at:1.87,id:'rqHush',rate:.75}];
 }
 function play(g,speed,clearLine=null){
   const clear=clearLine!==null;
   const {key,hero}=g;
   const image=preload(key,clear);
   if(!image||document.querySelector('.defeatScene'))return;
   const scene=document.createElement('dialog');
   scene.className='defeatScene';
   scene.dataset.hero=key;
   const heading=clear?'第3層突破':'戦闘敗北';
   if(clear)scene.classList.add('clearEpilogue');
   scene.setAttribute('aria-label',hero.name+'　'+heading);
   const color=accent(g);
   scene.style.setProperty('--accent',color);
   const summary=main.querySelector('.characterResult');
   const stage=summary?.querySelector('.defeatStage')??makeStage(g,clear,clearLine??nextLine(key));
   const pose=portrait(g,clear,null,stage);
   if(!pose)return;
   const {canvas,title,name,quote,reply,duration}=pose;
   scene.innerHTML='<button type="button">スキップ　»</button><div class="elapsed"></div>';
   scene.prepend(stage);
   const bar=scene.querySelector('.elapsed');
   document.body.append(scene);
   const cues=audioCues(key,clear),stops=[];
   let request,start,lastPaint=-Infinity,settled=false;
   canvas.oncontextrestored=()=>{settled=false;lastPaint=-Infinity};
   function close(finished=false){
     cancelAnimationFrame(request);
     for(const stop of stops)stop();
     const before=finished===true&&summary?.isConnected?title.getBoundingClientRect():null;
     if(summary?.isConnected&&stage.parentNode===scene){
       canvas.style.removeProperty('opacity');
       for(const el of [title,name,quote,reply])el?.removeAttribute('style');
       summary.prepend(stage);
       finalPose(summary,stage,g,clear);
       summary.classList.add('resultReady');
     }
     scene.close();scene.remove();
     // Ease the same title into its new position as the stats appear.
     if(before&&title.animate&&!reduced()){
       const after=title.getBoundingClientRect();
       const x=before.left-after.left,y=before.top-after.top;
       title.animate([{transform:'translate('+x+'px,'+y+'px)'},{transform:'none'}],
         {duration:410/speed,easing:'cubic-bezier(.2,.8,.3,1)'});
     }
   }
   scene.querySelector('button').onclick=close;
   scene.onkeydown=e=>{
     if(e.key==='Escape'){e.preventDefault();e.stopPropagation();close()}
   };
   scene.oncancel=close;
   // Never expose a stale result pose between the two dialogs.
   canvas.style.opacity=0;
   title.style.opacity=0;bar.style.transform='scaleX(0)';
   scene.showModal();
   const opened=performance.now();
   function tick(now){
     try{renderFrame(now)}
     catch(error){
       console.error('リザルト演出を続行できませんでした',error);
       close();
     }
   }
   function renderFrame(now){
     if(!scene.open||game?.phase!==(clear?'won':'lost')||game.key!==key||!main.querySelector('.summary'))return close();
     if(!image.complete){
       if(now-opened>900)return close();
       request=requestAnimationFrame(tick);return;
     }
     if(!image.naturalHeight)return close();
     start??=now;
     const t=(now-start)*speed/1000;
     if(t>=duration)return close(true);
     while(cues.length&&cues[0].at<=t){
       const cue=cues.shift();
       if(typeof gameAudio==='undefined'||(t-cue.at)/speed>.22)continue;
       const stop=gameAudio.play(cue.id,cue.rate);
       if(typeof stop==='function')stops.push(stop);
     }
     if(!settled&&now-lastPaint>=1000/60-1){
       pose.paint(t);
       lastPaint=now;
       settled=t>=3.3;
     }
     pose.reveal(t);
     bar.style.transform='scaleX('+t/duration+')';
     if(!summary){
       scene.style.opacity=clamp((duration-t)/.42);
       scene.style.setProperty('--curtain',scene.style.opacity);
     }
     request=requestAnimationFrame(tick);
   }
   request=requestAnimationFrame(tick);
   return true;
 }
 return {play,preload,result,portrait,audioCues,quotes:key=>lines[key].map(line=>Array.isArray(line)?line.slice():line)};
})();

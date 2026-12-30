'use strict';
// 銀城 菫 – the last hand. All positions are functions of the film clock. Seeking
// or skipping a frame never consumes a card, advances game RNG or repeats a hit.
const sumireScenes=(()=>{
  const pi=Math.PI,tau=2*pi,cream='#fff3c9',gold='#ffc66c',lilac='#d2a0ff';
  const clamp=v=>Math.max(0,Math.min(1,v));
  const ease=v=>1-(1-clamp(v))**3;
  const rand=i=>{const u=Math.sin(71.357*i+83.716)*45824.359;return u-Math.floor(u)};
  const faces=names=>names.split(' ').map(n=>'sumire/table/faces/'+n+'.webp');
  const royal=faces('s10 sJ sQ sK sA'),casino=faces('sA hK s7 d7 c7');
  const back='sumire/table/back.webp',chip='sumire/table/chips/gold.webp',violet='sumire/table/chips/violet.webp';
  const portraitFile='sumire/cutins/cut-0.webp',seal='sumire/props/violet-seal.webp';
  const type=name=>'sumire/fx/type/'+name+'.webp';
  const cropped=(c,im,x,y,w)=>{
    if(!im?.naturalWidth)return;
    const h=w*im.naturalHeight/im.naturalWidth;
    c.drawImage(im,x-w/2,y-h/2,w,h);
  };
  function haze(c,x,y,r,tone,alpha=1){
    if(alpha<=0||r<=0)return;
    const g=c.createRadialGradient(x,y,0,x,y,r);
    g.addColorStop(0,tone);g.addColorStop(1,tone+'00');
    c.save();c.globalAlpha*=alpha;c.fillStyle=g;c.fillRect(x-r,y-r,2*r,2*r);c.restore();
  }
  function glint(c,x,y,r,tone){
    c.save();c.translate(x,y);c.fillStyle=tone;c.beginPath();
    for(let j=0;j<4;j++){c.lineTo(r,0);c.quadraticCurveTo(.075*r,.075*r,0,r);c.rotate(pi/2)}
    c.fill();c.restore();
  }
  function gem(c,x,y,r,tone){
    c.fillStyle=tone;c.beginPath();c.moveTo(x,y-r);c.lineTo(x+r*.66,y);
    c.lineTo(x,y+r);c.lineTo(x-r*.66,y);c.fill();
  }
  // Two sides and a thin gilt edge, with the back only visible beyond 90°.
  function turn(c,front,reverse,x,y,w,roll,yaw=0,round=false){
    const f=Math.cos(yaw),img=f<0?(reverse||front):front;
    if(!img?.naturalWidth||w<=0)return;
    c.save();c.translate(x,y);c.rotate(roll);
    if(Math.abs(f)<.3){
      c.fillStyle=gold;c.fillRect(-w*.018,-w*(round ? .48 : .68),w*.036,w*(round ? .96 : 1.36));
    }
    c.scale(Math.max(.026,Math.abs(f)),1);
    cropped(c,img,0,0,w);c.restore();
  }
  function petal(c,x,y,r,p,bright){
    c.save();c.translate(x,y);c.rotate(p);
    c.scale(Math.cos(p*1.82)*r,r);c.fillStyle=bright?'#ffd68f':'#b685f3';
    c.beginPath();c.moveTo(0,-1);c.bezierCurveTo(1.12,-.16,.48,.87,0,1);
    c.bezierCurveTo(-.51,.51,-.71,-.41,0,-1);c.fill();
    c.fillStyle=bright?'#ffefb6':'#efc6ff';
    c.beginPath();c.moveTo(0,-1);c.quadraticCurveTo(.02,.17,0,1);c.quadraticCurveTo(-.49,.23,0,-1);c.fill();c.restore();
  }

  // Result portraits use a 720-pixel square and their own 3.6 second clock.
  // Only warm the small props for the current style, never a full duel atlas.
  const props=new Map();
  function prepare(key){
    if(props.has(key))return props.get(key);
    const art={};
    for(const file of key==='sumire'?[chip,violet]:[...royal,back]){
      if(typeof battleArt!=='undefined')art[file]=battleArt.image(file);
      else{art[file]=new Image();art[file].src='assets/images/web/'+file}
    }
    props.set(key,art);return art;
  }
  function spill(c,art,t,another){
    // The broken seal coincides with the second pose. The last card or chip
    // hangs for one beat and drops when her eyes close.
    const release=t-.42,late=t-1.08;
    c.save();
    const blink=1-clamp(release/.52);
    if(release>=0&&blink>0){
      haze(c,389,491,177,lilac,blink*.76);
      for(let j=0;j<19;j++){
        const a=j*2.4,d=(32+rand(j)*189)*(1-blink*blink);
        glint(c,389+Math.cos(a)*d,491+.67*Math.sin(a)*d,blink*(4+rand(j+52)*14),cream);
      }
    }
    if(another){
      for(let j=0;j<14;j++){
        const u=clamp((release-.022*(j%5))/.99),v=j%2?1:-1;
        const x=366+v*(48+25*(j%3)+(99+rand(j)*216)*u);
        const y=553-8*Math.floor(j/2)-(184+222*rand(j+5))*u+729*u*u;
        turn(c,art[j%3?chip:violet],null,x,y,52+j%3*6,-v*(.08+u*6),1.2+u*(7+j%4),true);
      }
      const u=clamp(late/1.04);
      turn(c,art[chip],null,380+u*172,509-96*u+422*u*u,98-13*u,-.24+5*u,.12+u*9,true);
    }else{
      for(let j=0;j<5;j++){
        const v=j-2,u=clamp(((j===2?late:release)-.026*Math.abs(v))/.98);
        const roll=v*(.205+1.4*u)+.31*u;
        turn(c,art[royal[j]],art[back],387+v*(48+142*u)-81*u,
          513+9*v*v-(130+Math.abs(v)*104)*u+699*u*u,92+14*u,roll,u*(8+j));
      }
    }
    for(let i=0;i<26;i++){
      const u=clamp((release-.05*(i%6))/1.84);
      if(u<=0||u>=1)continue;
      c.globalAlpha=Math.sin(pi*u)*.88;
      const vx=(rand(i)-.5)*960,vy=119+244*rand(i+6);
      const x=385+u*vx+26*Math.sin(i+u*7),y=479-vy*u+582*u*u;
      petal(c,x,y,4+12*rand(i+33),i+u*7,another&&!(i%3));
    }
    c.restore();
  }
  function portrait(c,key,t){
    if(t<3.5)spill(c,prepare(key),t,key==='sumire');
  }

  // The 16:9 duel keeps the shared stage, pose atlas, recoil, damage numbers
  // and the boss's reply. Only the throw, the hand and its cut-in are bespoke.
  function lettering(c,text,x,y,size,width,accent=gold){
    const ink=c.createLinearGradient(0,y-size*.54,0,y+size*.52);
    ink.addColorStop(0,'#fff5cc');ink.addColorStop(.34,'#fffff7');ink.addColorStop(.69,accent);ink.addColorStop(1,'#ffecc3');
    c.save();c.textBaseline='middle';c.textAlign='center';c.lineJoin='round';
    c.font='900 '+size+'px Georgia,"Yu Mincho","Hiragino Mincho ProN",serif';
    c.strokeStyle='#180c29';c.lineWidth=size*.096;c.strokeText(text,x,y,width);
    c.fillStyle=ink;c.fillText(text,x,y,width);c.restore();
  }
  function rail(c,x,y,half,tone){
    const g=c.createLinearGradient(x-half,y,x+half,y);
    g.addColorStop(0,tone+'00');g.addColorStop(.3,tone);g.addColorStop(.7,tone);g.addColorStop(1,tone+'00');
    c.fillStyle=g;c.fillRect(x-half,y-1,half*2,2);
  }
  function curtain(c,art,ms,another){
    if(ms<0||ms>=1410)return;
    const enter=ease(ms/410),vanish=ease((ms-1100)/310),a=enter*(1-vanish);
    c.save();c.globalAlpha=a;c.fillStyle='#0a041dcc';c.fillRect(0,0,1280,720);
    const cut=another?art[portraitFile]:art.face;
    // A foil band opens on the eyes. Move the window and not the face.
    c.save();c.translate(640,334);c.rotate(-.061);
    const edge=193*a;
    c.save();c.beginPath();c.rect(-725,-edge,1450,edge*2);c.clip();
    if(cut?.naturalWidth){
      const h=cut.naturalHeight*1480/cut.naturalWidth;
      c.drawImage(cut,-710-(another?0:100)-ms*.021,-h*(another ? .319 : .412),1480,h);
    }
    const band=c.createLinearGradient(-410,0,460,0);
    band.addColorStop(0,'#19072900');band.addColorStop(.44,'#18083344');
    band.addColorStop(.71,'#160929c9');band.addColorStop(1,'#0c051bbd');
    c.fillStyle=band;c.fillRect(-740,-202,1480,404);
    c.restore();
    for(const v of [-1,1]){
      c.fillStyle=cream;c.fillRect(-720,v*edge-1.5,1440,3);
      c.fillStyle=gold;c.fillRect(-720,v*(edge+8),1440,1.5);
      glint(c,v*(550-ms*.67),v*edge,29,cream);
    }
    c.restore();
    const x=904+174*(1-enter)+220*vanish;
    c.save();c.globalAlpha*=ease((ms-85)/320);
    cropped(c,art[seal],x,197,74);
    lettering(c,another?'最後の大勝負':'怪盗の予告状',x,275,39,425,lilac);
    if(another)cropped(c,art[type('blackjack')],x,357,520);
    else lettering(c,'ROYAL FLUSH',x,361,68,508);
    rail(c,x,422,260,gold);
    for(let j=-2;j<=2;j++)gem(c,x+j*38,422,j===0?12:6,j?gold:cream);
    c.restore();
    for(let j=0;j<5;j++){
      const u=ease((ms-50-j*54)/480),s=j-2;
      turn(c,art[back],null,340+s*76*u-235*(1-u)-vanish*500,
        631+9*s*s-61*u+64*(1-u),121,.225*s+.13*(1-u),.49*(1-u));
    }
    c.restore();
  }

  function pitch(c,art,cards,another,i,dt,cx,cy,home){
    const final=i===4,flight=final ? .57 : .378;
    if(dt < -flight||dt>.48)return;
    const u=clamp(1+dt/flight),v=i%2?1:-1,tone=another?gold:lilac;
    const ox=home+74,oy=372+v*35,curve=(final?180:116)*v;
    const x=f=>ox+(cx-ox)*f,y=f=>oy+(cy-oy)*f+curve*4*f*(1-f);
    c.save();
    if(dt<.2){
      c.save();c.globalCompositeOperation='lighter';
      c.globalAlpha=clamp(1-dt/.2)*clamp(u*5);
      const s=Math.max(0,u-.64),tail=c.createLinearGradient(x(s),0,x(u)+1,0);
      tail.addColorStop(0,tone+'00');tail.addColorStop(.91,tone);tail.addColorStop(1,cream);
      for(let j=0;j<3;j++){
        c.beginPath();
        for(let p=0;p<=14;p++){
          const f=s+(u-s)*p/14;
          c.lineTo(x(f),y(f)+(j-1)*Math.sin(pi*f)*(11+f*14));
        }
        c.strokeStyle=tail;c.lineWidth=j===1?6:1.8;c.stroke();
      }
      haze(c,x(u),y(u),81,tone,.57);
      c.restore();
    }
    if(dt<=.088){
      c.globalAlpha=clamp(u*6)*(1-clamp(dt/.088));
      const radius=(final?112:80)*(.32+.68*Math.sin(u*pi*.78));
      turn(c,art[cards[i]],art[back],x(u),y(u),radius,v*(u*tau+.23),u*tau);
    }
    if(dt>0){
      const out=clamp(dt/.48),reach=(final?298:156)*ease(out);
      c.globalCompositeOperation='lighter';
      for(let j=0;j<(final?32:13);j++){
        const a=rand(j+i*20)*tau,r=reach*(.24+.91*rand(j+118));
        const px=cx+Math.cos(a)*r,py=cy+Math.sin(a)*r+out*out*80;
        c.globalAlpha=(1-out)*.92;
        glint(c,px,py,(4+rand(3*j)*11)*(1-out*.62),j%3?cream:tone);
      }
    }
    c.restore();
  }

  function fan(c,art,cards,hits,ms,another,last,narrow){
    const u=ease(last/365),gone=ease((last-998)/414);
    const up=clamp((ms-hits[0]+460)/260);
    if(!up||gone===1)return;
    c.save();c.globalAlpha=up*(1-gone);
    const cy=603+69*(1-up)-u*63;
    const tone=another?gold:lilac;
    c.save();c.translate(640,cy+66);c.scale(1,.34);
    haze(c,0,0,455,'#10041d',.98);haze(c,0,0,297,tone,.31+.33*u);
    c.restore();
    for(let j=0;j<5;j++){
      const age=ms-hits[j],fold=ease((age+164)/352),s=j-2;
      const pulse=Math.sin(pi*clamp((age+82)/420));
      const space=78+u*26,split=another?(j<2?-1:1):0;
      const x=640+s*space+split*12;
      const y=cy+5*s*s-27*pulse;
      const f=.068+.051*u;
      if(pulse>.01)haze(c,x,y,140,tone,pulse*.76);
      turn(c,art[cards[j]],art[back],x,y,96+u*32+pulse*15,s*f,(1-fold)*pi);
      if(age>0&&age<420)glint(c,x-32+age*.19,y-50,27*pulse,cream);
    }
    if(last>0){
      const y=668;
      rail(c,640,y,336,gold);
      if(!another&&narrow){
        for(let j=-2;j<=2;j++)gem(c,640+j*32,y,j?8:14,j?gold:cream);
      }else{
        for(const side of [-1,1])gem(c,640+side*(another?197:225),y,9,cream);
        lettering(c,another?'BLACKJACK × 2':'ロイヤルストレートフラッシュ',640,y+1,another?37:29,410);
      }
    }
    c.restore();
  }

  function bounty(c,art,age,another,narrow){
    if(age<0||age>1450)return;
    const fade=1-clamp((age-1030)/390);
    c.save();c.globalAlpha=fade;
    const flare=1-clamp(age/420);
    haze(c,640,340,485,another?'#ffbd4c':'#c694ff',flare*.3);
    for(let j=0;j<64;j++){
      const a=age/1000-.023*(j%9);
      if(a<=0)continue;
      const side=j%2?1:-1;
      const x=640+side*(254+rand(j)*161)+side*(rand(j+20)-.36)*670*a;
      const y=415+rand(j+3)*174-(412+rand(j+1)*714)*a+838*a*a;
      if(x< -68||x>1348||y>778)continue;
      const focus=Math.hypot(x-(side<0?(narrow?396:322):(narrow?882:945)),283);
      c.globalAlpha=fade*(.14+.86*clamp((focus-37)/76));
      const r=5+rand(j+4)*17;
      if(another&&j%3)turn(c,art[j%5?chip:violet],null,x,y,2*r,a*4.7+j,a*11+j,true);
      else if(j%4===0)glint(c,x,y,r,cream);
      else petal(c,x,y,r,a*6+j,j%3===0||another);
    }
    c.restore();
  }

  function tally(c,art,another,n,age,last){
    if(n<1||last>1410)return;
    const popped=Math.sin(pi*clamp(age/309)),won=n===5;
    const rise=ease(last/322),tail=1-clamp((last-992)/402);
    c.save();c.globalAlpha=tail*ease(age/95);
    c.translate(640,117+38*rise-13*popped);
    const factor=1+.12*popped;
    c.scale(factor,factor);
    haze(c,0,0,210,'#180a35',.95);
    if(another){
      if(n===1)lettering(c,'ACE',0,0,69,288);
      if(n===2)cropped(c,art[type('twentyone')],0,0,201);
      if(n===3||n===4)for(let j=0;j<n-2;j++)cropped(c,art[type('seven')],(j-(n-3)*.5)*105,0,153);
      if(won){
        cropped(c,art[type('jackpot')],0,-72,369);
        cropped(c,art[type('triple')],0,47,404);
      }
    }else if(won){
      cropped(c,art[seal],0,-73,83);
      rail(c,0,-21,352,gold);rail(c,0,91,352,gold);
      lettering(c,'ROYAL FLUSH',0,44,76,627);
      for(const k of [-1,1])glint(c,k*292,-21,19,cream);
    }else{
      const index=['10','J','Q','K'][n-1];
      lettering(c,'♠ '+index,0,0,72,248,lilac);
      for(let j=0;j<5;j++)gem(c,(j-2)*31,52,j===n-1?10:7,j<n?gold:'#77608e');
    }
    c.restore();
  }


  // The blackjack atlas contains strikes only. Match the raised hurt pose to
  // the floor impact and let the last chip bounce during the camera push-in.
  const hurt='sumire/battle/hurt.webp',kneel='sumire/battle/gravity.webp';
  function landing(c,art,x,foot,slam){
    const down=slam>=.247&&art[kneel]?.naturalWidth;
    const body=down?art[kneel]:art[hurt];
    const height=down?211:343,width=height*body.naturalWidth/body.naturalHeight;
    const u=Math.max(0,slam-.27);
    const fall=clamp((slam-.07)/.2);
    const bounce=down?Math.max(0,Math.sin(u*17))*8*Math.exp(-u*6):0;
    const mid=x+(down?9:5*fall),floorY=foot-bounce;
    c.drawImage(body,mid-width*.5,floorY-height,width,height);
    if(u<=0||!art[chip]?.naturalWidth)return;
    // A short ballistic arc, a much smaller rebound and a spin to a stop.
    for(let j=0;j<3;j++){
      const t=u-.036*j;
      if(t<=0)continue;
      const a=.43+.053*j,v=Math.min(t/a,1.55);
      const b=v<1?4*v*(1-v):2.2*(v-1)*(1.55-v);
      const y=foot-9-b*(68+18*j);
      const x0=mid+(j===1?-1:1)*(47+24*j+(76+j*9)*v);
      turn(c,art[j===2? violet:chip],null,x0,y,21+3*j,1.58+v*6.08,
        v<1.5?t*15:1.35,true);
    }
  }

  function style(another){
    const cards=another?casino:royal;
    const extras=another?[portraitFile,hurt,kneel,chip,violet,...['blackjack','twentyone','seven','triple','jackpot'].map(type)]:[];
    const endingFiles=[...cards,back,seal,...extras];
    return {endingFiles,ending(art,clock){
      const hits=clock.attacks.map(at=>Math.round((at-clock.start)*1000));
      const throwCard=(c,i,dt,cx,cy,home)=>pitch(c,art,cards,another,i,dt,cx,cy,home);
      return {
        liveStage:true,
        ready:()=>art[back]?.naturalWidth&&cards.every(k=>art[k]?.naturalWidth),
        draw(c,ms,narrow,stage){
          stage(throwCard);
          c.save();c.setTransform(c.canvas.width/1280,0,0,c.canvas.height/720,0,0);
          const last=ms-hits.at(-1),count=hits.filter(at=>ms>=at).length;
          bounty(c,art,last,another,narrow);
          fan(c,art,cards,hits,ms,another,last,narrow);
          tally(c,art,another,count,ms-hits[count-1],last);
          curtain(c,art,ms,another);
          c.restore();
        }
      };
    }};
  }
  return {prepare,portrait,landing,violette:style(false),sumire:style(true)};
})();

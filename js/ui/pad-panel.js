'use strict';
// In-game panels stay separate from the game's own dialog. A name or seed is
// written only after confirmation, so Back always restores the original field.
const padPanel=(()=>{
 const physical={
   xbox:['A','B','X','Y','LB','RB','LT','RT','SELECT','START','L3','R3'],
   ps:['×','○','□','△','L1','R1','L2','R2','Create','Options','L3','R3'],
   switch:['B','A','Y','X','L','R','ZL','ZR','−','＋','L3','R3']
 };
 const names={
   ok:'決定',back:'戻る',info:'ポーション',end:'ターン終了',
   leftBumper:'アセンションを下げる',rightBumper:'アセンションを上げる',
   prev:'残り山札',next:'捨て札',select:'マップ',menu:'設定',guide:'操作ガイド',inspect:'カード詳細'
 };
 function labels(kind){
   const map=padInput.bindings(kind);
   return padInput.actions.map(action=>physical[kind][map.indexOf(action)]);
 }
 function open(title){
   const panel=document.createElement('dialog');
   panel.className='padPanel';
   panel.innerHTML='<nav><h3></h3><button type="button" class="padDismiss" aria-label="閉じる">×</button></nav>';
   panel.querySelector('h3').textContent=title;
   panel.setAttribute('aria-label',title);
   panel.querySelector('button').onclick=()=>panel.close();
   panel.addEventListener('close',()=>panel.remove(),{once:true});
   panel.addEventListener('keydown',e=>{
     if(e.key==='Escape'){e.stopPropagation();e.preventDefault();panel.close()}
   });
   document.body.append(panel);
   return panel;
 }
 function guide(layout=padInput.current){
   const [a,b,x,y,lb,rb,lt,rt,select,start,help,detail]=labels(layout);
   const panel=open('コントローラー操作');
   panel.classList.add('padGuide');
   const rows=[
    ['十字キー / 左スティック','項目を選択。手札や攻撃対象は左右で切り替えます。'],
     [a+' / '+b,'決定 / 戻る。通常の札は対象を確認して決定。モードを選ぶ札は選択時に発動。'],
    [x,'戦闘中はポーションを開閉（手札選択中を除く）。上下で薬瓶、左右で「使用する」「捨てる」を選びます。'],
     [y,'長押しでターン終了。複数枚の選択中は短く押して確定欄へ。'],
    [lb+' / '+rb,'キャラクター選択でアセンションを下げる / 上げる。戦闘中は前後の項目に移動。'],
    [lt+' / '+rt,'戦闘中は残り山札 / 捨て札。それ以外は前後の項目に移動。'],
    [select,'攻略マップを開閉。'],
    [start,'設定を開閉。文字入力中は入力完了。'],
    [x+'（戦闘外）','スタイル切替や用語の確認。文字入力中は一字削除。'],
    ['右スティック','一覧や文章をスクロール。マップは左右にも移動。'],
    [detail,'カードや用語の詳細を確認。表裏・演者・合体技の選択画面を開く。'],
    [help,'この操作ガイドを開閉。']
   ];
   panel.insertAdjacentHTML('beforeend','<dl>'+rows.map(([key,description])=>
     '<dt>'+key+'</dt><dd>'+description+'</dd>').join('')+'</dl>'+
     '<p>マップのペンは地点を選んで印を付けます。決定を押したまま別の地点を選ぶと線でつながります。</p>'+
     '<p>L3 は左スティック、R3 は右スティックの押し込みです。'+
     (layout==='xbox'?'SELECT は View、START は Menu に対応します。':'')+'</p>'+
     '<p>「設定」→「キーコンフィグ」でボタンの割り当てを変更できます。</p>');
   panel.showModal();
 }
 // Listen for one physical press. Directional input always cancels, so
 // even the currently assigned Back button can be chosen here.
 function capture(kind,map,action,apply){
   const panel=open('「'+names[action]+'」の割り当て');
   panel.classList.add('padCapture');
   panel.insertAdjacentHTML('beforeend','<p>割り当てたいボタンを押すか、下の一覧をクリックしてください。選んだボタンの操作と入れ替わります。</p>'+
     '<div class="padButtonGrid">'+physical[kind].map((label,i)=>
       '<button data-button-index="'+i+'" aria-pressed="'+(map[i]===action)+'"><kbd>'+label+'</kbd>'+names[map[i]]+'</button>').join('')+
     '</div><nav><small>十字キーで中止</small><button data-cancel-bind>キャンセル</button></nav>');
   panel.padAssign=index=>{
     if(!panel.open)return;
     panel.close();
     if(index>=0)apply(index);
   };
   for(const b of panel.querySelectorAll('[data-button-index]'))b.onclick=()=>panel.padAssign(+b.dataset.buttonIndex);
   panel.querySelector('[data-cancel-bind]').onclick=()=>panel.close();
   panel.showModal();
 }
 function config(){
   const panel=open('キーコンフィグ');
   panel.classList.add('padConfig');
   const types={xbox:'Xbox',ps:'PlayStation',switch:'Switch'};
   let kind=padInput.current;
   const drafts=new Map();
   const get=()=>drafts.get(kind)||padInput.bindings(kind);
   panel.insertAdjacentHTML('beforeend',
     '<div class="padProfiles" role="group" aria-label="ボタン配置">'+Object.entries(types).map(([type,name])=>
       '<button data-profile="'+type+'">'+name+'</button>').join('')+'</div>'+
     '<p>変更する操作を選び、新しいボタンを押してください。保存するまでは元の配置で操作できます。</p>'+
     '<div class="padBindings">'+padInput.actions.map(action=>
       '<button data-pad-bind="'+action+'"><span>'+names[action]+'</span><kbd></kbd></button>').join('')+'</div>'+
     '<p class="padFeedback" role="status"></p>'+
     '<div class="padConfigActions"><button data-reset-pad>初期配置に戻す</button><button data-cancel-pad>キャンセル</button>'+
     '<button data-save-pad class="primary">保存</button></div>');
   const fields=panel.querySelectorAll('[data-pad-bind]');
   const profiles=panel.querySelectorAll('[data-profile]');
   function paint(message){
     const map=get(),saved=padInput.bindings(kind);
     for(const b of profiles)b.setAttribute('aria-pressed',b.dataset.profile===kind);
     for(const b of fields){
       const action=b.dataset.padBind,index=map.indexOf(action);
       b.querySelector('kbd').textContent=physical[kind][index];
       b.classList.toggle('padModified',saved[index]!==action);
     }
     panel.querySelector('.padFeedback').textContent=message||'L3・R3 は左右のスティックの押し込みです。';
   }
   for(const b of profiles)b.onclick=()=>{kind=b.dataset.profile;paint()};
   for(const b of fields)b.onclick=()=>{
     const action=b.dataset.padBind,map=get();
     capture(kind,map,action,index=>{
       if(map[index]===action)return;
       drafts.set(kind,padInput.assign(map,action,index));
       paint('「'+names[action]+'」と「'+names[map[index]]+'」を入れ替えました。');
     });
   };
   panel.querySelector('[data-reset-pad]').onclick=()=>{
     drafts.set(kind,padInput.defaults(kind));
     paint(types[kind]+' の配置を初期値に戻しました。保存すると反映されます。');
   };
   panel.querySelector('[data-cancel-pad]').onclick=()=>panel.close();
   panel.querySelector('[data-save-pad]').onclick=()=>{
     let saved=true;
     for(const [type,map] of drafts)if(!padInput.save(type,map))saved=false;
     panel.close();
     const message=document.querySelector('[data-pad-status]');
     if(message)message.textContent=saved?'ボタン配置を保存しました。':'ブラウザに保存できないため、このページを開いている間だけ適用します。';
   };
   paint();panel.showModal();
 }
 function select(field){
   const panel=open(field.getAttribute('aria-label')||'項目を選択');
   const list=document.createElement('div');
   list.className='padList';
   if(field.id==='level')panel.classList.add('padAscent');
   for(const option of field.options){
     const b=document.createElement('button');
     b.textContent=option.text;
     b.disabled=option.disabled;
     b.setAttribute('aria-pressed',option.selected);
     b.onclick=()=>{
       panel.close();
       if(!field.isConnected)return;
       field.selectedIndex=option.index;
       update(field);
     };
     list.append(b);
   }
   panel.append(list);
   panel.showModal();
 }
 function update(field){
   for(const type of ['input','change'])field.dispatchEvent(new Event(type,{bubbles:true}));
 }
 function keyboard(field){
   const seed=field.id==='seedInput',invite=field.id==='invite'||field.id==='code';
   const password=field.type==='password';
   const text=!seed&&!invite&&field.id!=='recovery';
   const size=seed?10:field.maxLength>0?field.maxLength:128;
   const panel=open(seed?'シード指定':field.placeholder||'入力');
   const pages=text?[
     ['かな','あいうえおかきくけこさしすせそたちつてとなにぬねのはひふへほまみむめもやゆよわをらりるれろんー゛゜小'],
     ['カナ','アイウエオカキクケコサシスセソタチツテトナニヌネノハヒフヘホマミムメモヤユヨワヲラリルレロンー゛゜小'],
     ['英数','ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789-_ '],
     ['小文字','abcdefghijklmnopqrstuvwxyz0123456789-_ ']
   ]:seed?[['数字','1234567890']]:[['コード',field.id==='invite'?'0123456789ABCDEF':'0123456789abcdef']];
   if(password)pages.push(['記号','!@#$%^&*()_+-=[]{}:,.?/|~<>']);
   let value=field.value,replace=true,page=0;
   panel.classList.add('padKeyboard');
   panel.insertAdjacentHTML('beforeend','<div class="padEntry"><output></output><small></small></div><div class="padPages"></div>'+
     '<div class="padLetters"></div><div class="padEdit"></div><div class="padError" role="status"></div>');
   const output=panel.querySelector('output'),keys=panel.querySelector('.padLetters');
   const error=panel.querySelector('.padError');
   keys.style.setProperty('--cols',text?10:seed?5:4);
   function show(){
     output.textContent=password?'●'.repeat(value.length):value;
     output.classList.toggle('padReplace',replace);
     panel.querySelector('small').textContent=value.length+' / '+size;
     error.textContent=replace&&value?'入力すると置き換わります':'';
   }
   function type(k){
     if(replace)value='';
     replace=false;
     if(['小','゛','゜'].includes(k)){
       const c=value.slice(-1),base=c.normalize('NFD')[0]||'';
       if(k==='小'){
         const letters='あいうえおつやゆよわアイウエオツヤユヨワぁぃぅぇぉっゃゅょゎァィゥェォッャュョヮ';
         const i=letters.indexOf(c);
         if(c&&i>=0)value=value.slice(0,-1)+letters[(i+20)%40];
       }else if(base){
         const next=(base+(k==='゛'?'\u3099':'\u309a')).normalize('NFC');
         if(next.length===1)value=value.slice(0,-1)+(next===c?base:next);
       }
     }else if(value.length<size)value+=k;
     show();
   }
   function key(parent,text,fn){
     const b=document.createElement('button');
     b.type='button';b.textContent=text;b.onclick=fn;parent.append(b);return b;
   }
   function paint(){
     keys.replaceChildren();
     for(const k of pages[page][1])key(keys,k===' '?'空白':k,()=>type(k));
     panel.querySelectorAll('.padPages button').forEach((b,i)=>b.setAttribute('aria-pressed',i===page));
   }
   if(text)pages.forEach(([name],i)=>key(panel.querySelector('.padPages'),name,()=>{page=i;paint()}));
   const edit=panel.querySelector('.padEdit');
   key(edit,'一字消す',()=>{value=value.slice(0,-1);replace=false;show()}).dataset.erase='';
   key(edit,'全消去',()=>{value='';replace=false;show()});
   key(edit,'戻る',()=>panel.close());
   key(edit,'入力完了',()=>{
     const entry=password?value:value.trim();
     if(!entry||invite&&!/^[0-9a-f]{12}$/i.test(entry)||seed&&(!/^\d+$/.test(entry)||Number(entry)>4294967295)){
       error.textContent=invite?'12文字を入力してください':seed?'0 ～ 4294967295 の範囲で入力してください':'文字を入力してください';
       return;
     }
     if(field.isConnected){field.value=entry;update(field)}
     panel.close();
   }).className='primary';
   paint();show();panel.showModal();
 }
 return {labels,guide,config,select,keyboard,update,open};
})();

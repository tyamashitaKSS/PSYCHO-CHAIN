'use strict';
// Physical button positions follow the browser's standard gamepad mapping.
// Only directions repeat. Switching devices, hiding the tab or losing the pad
// always ends a hold before another screen can receive the input.
const padInput=(()=>{
 const actions=Object.freeze(['ok','back','info','end','leftBumper','rightBumper','prev','next','select','menu','guide','inspect']);
 const priority=['back','guide','menu','select','info','inspect','ok','end','leftBumper','rightBumper','prev','next'];
 const directions=['up','down','left','right'];
 const profiles=new Map();
 const storageKey=kind=>(typeof journal!=='undefined'&&journal.storagePrefix||'')+'pc.gamepad.v1.'+kind;
 let currentLayout='xbox';
 // Each entry maps a physical button to one action. A permutation keeps
 // every action reachable, including Confirm, Back and Settings.
 function defaults(kind){
   const map=actions.slice();
   if(kind==='switch')[map[2],map[3]]=[map[3],map[2]];
   return map;
 }
 function valid(map){
   return Array.isArray(map)&&map.length===actions.length&&actions.every(action=>map.includes(action));
 }
 function bindings(kind){
   if(!profiles.has(kind)){
     let stored;
     try{stored=JSON.parse(localStorage.getItem(storageKey(kind)))}catch{}
     profiles.set(kind,Object.freeze(valid(stored)?stored:defaults(kind)));
   }
   return profiles.get(kind);
 }
 function assign(map,action,index){
   const from=map.indexOf(action);
   if(from<0||!Number.isInteger(index)||index<0||index>=map.length)return map;
   const next=map.slice();
   [next[from],next[index]]=[map[index],action];
   return next;
 }
 function save(kind,map){
   if(!valid(map))return false;
   profiles.set(kind,Object.freeze(map.slice()));
   try{localStorage.setItem(storageKey(kind),JSON.stringify(map));return true}
   catch{return false}
 }
 const down=(pad,i)=>pad.buttons[i]?.pressed||pad.buttons[i]?.value>.55;
 function read(pad,last,map=bindings(layout(pad.id))){
   const keys=new Set();
   let mask=0;
   for(let i=0;i<actions.length;i++)if(down(pad,i)){
     mask|=1<<i;
     keys.add(map[i]);
   }
   let dir=directions.find((d,i)=>down(pad,12+i));
   if(!dir){
     const x=pad.axes[0]||0,y=pad.axes[1]||0;
     const horizontal=Math.abs(x)>Math.abs(y);
     const magnitude=horizontal?Math.abs(x):Math.abs(y);
     const current=last==='left'?-x:last==='right'?x:last==='up'?-y:last==='down'?y:0;
     // Keep the current direction near a diagonal so small changes in
     // the stick angle cannot trigger many fresh presses.
     if(current>.36&&magnitude-current<.14)dir=last;
     else if(magnitude>.58)dir=horizontal?(x<0?'left':'right'):(y<0?'up':'down');
   }
   return {keys,dir,mask};
 }
 function layout(id){
   if(/xbox|045e/i.test(id))return 'xbox';
   if(/nintendo|057e|joy-con|switch pro/i.test(id))return 'switch';
   if(/dualshock|dualsense|playstation|054c|sony|wireless controller/i.test(id))return 'ps';
   if(/pro controller/i.test(id))return 'switch';
   return 'xbox';
 }
 function listen(handler){
   if(!navigator.getGamepads)return;
   let active=null,frame=0,timer=0,previous=new Map(),paused=false;
   const reset=()=>{
     if(active!==null)handler.stop();
     active=null;
   };
   function poll(now){
     frame=0;
     if(paused||document.hidden)return;
     let pads;
     try{pads=navigator.getGamepads()}catch{reset();previous.clear();return}
     const seen=new Map();
     let current=null,pressed=null;
     for(const pad of pads){
       if(!pad||pad.connected===false||pad.buttons.length<2||pad.mapping==='xr-standard')continue;
       const old=previous.get(pad.index);
       const kind=layout(pad.id),map=bindings(kind);
       const state=read(pad,old?.dir,map);
       // A binding change must never turn the held Save button into a press.
       const rising=state.mask&~old?.mask;
       const item={...state,pad,kind,map,rising,at:old?.at||0};
       seen.set(pad.index,item);
       if(active===pad.index)current=item;
       if((state.dir&&state.dir!==old?.dir)||rising)pressed=item;
     }
     if(active!==null&&!current)reset();
     const item=pressed||current;
     if(item){
       const {pad,keys,dir}=item;
       const old=previous.get(pad.index);
       const key=item.rising?priority.find(k=>item.rising&(1<<item.map.indexOf(k))):undefined;
       if(active!==pad.index){
         reset();
         active=pad.index;
         currentLayout=item.kind;
         // Safe shortcuts may open immediately. Never confirm on takeover.
         handler.start(currentLayout,key);
         item.at=now+340;
       }else{
         if(old?.keys.has('ok')&&!keys.has('ok'))handler.release();
         if(key)handler.press(key,false);
         else if(dir&&(dir!==old?.dir||now>=item.at)){
           const repeat=dir===old?.dir;
           item.at=now+(repeat?116:335);
           handler.press(dir,repeat);
         }
         handler.tick(now,keys,pad.axes);
       }
     }
     previous=seen;
     if(seen.size)frame=requestAnimationFrame(poll);
     else timer=setTimeout(wake,1000);
   }
   function wake(){
     clearTimeout(timer);
     if(!frame&&!paused&&!document.hidden)frame=requestAnimationFrame(poll);
   }
   function pause(){
     paused=true;
     cancelAnimationFrame(frame);frame=0;
     clearTimeout(timer);
     reset();
     previous.clear();
   }
   function resume(){paused=false;wake()}
   window.addEventListener('gamepadconnected',wake);
   window.addEventListener('gamepaddisconnected',e=>{
     previous.delete(e.gamepad.index);
     if(e.gamepad.index===active)reset();
   });
   window.addEventListener('blur',pause);
   window.addEventListener('focus',resume);
   document.addEventListener('visibilitychange',()=>document.hidden?pause():resume());
   // Physical input wins immediately. Programmatic clicks are not a mode switch.
   // The first mouse move after entering a window can have a zero delta.
   for(const type of ['pointerdown','pointermove','wheel','keydown'])document.addEventListener(type,reset,true);
   wake();
 }
 return {listen,read,layout,actions,defaults,bindings,assign,save,get current(){return currentLayout}};
})();
if(typeof module==='object'&&module.exports)module.exports=padInput;

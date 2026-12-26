'use strict';
// Coordinates use the chart's own 0–100 space, including the larger preview.
const routeInk=(()=>{
 const palette=['#fff','#ff4157','#ffe346','#38f5ff'];
 const names=['白','赤','黄','水色'];
 let mode='select',color=2,key,lines=[],undo=[],drawing=null;
 function mount(root,g){
   const chart=root.querySelector('.chart');
   if(!chart)return;
   const id=['pc.ink',g.coop?window.online?.inkId:g.record?.id,g.seed,g.key,g.sector].join('.');
   if(key!==id){
     key=id;mode='select';undo=[];drawing=null;
     lines=g.coop?journal.read(id,[]):g.ink||[];
   }
   const tools=document.createElement('div');
   tools.className='inkTools';
   const buttons=[['select','選択'],['pen','✎ ペン'],['eraser','消しゴム'],['undo','↶ 戻す'],['clear','全消去']];
   tools.innerHTML=buttons.map(([k,label])=>'<button data-ink="'+k+'">'+label+'</button>').join('')+
    palette.map((c,i)=>'<button aria-label="'+names[i]+'" title="'+names[i]+'" class="swatch" style="--ink:'+c+'" data-ink="'+i+'"></button>').join('');
   chart.before(tools);
   // Keep the pen controls stationary while the route and its ink pan together.
   const viewport=document.createElement('div');
   viewport.className='routeViewport';
   chart.before(viewport);
   viewport.append(chart);
   const focus=chart.querySelector('.available')||chart.querySelector('.here');
   if(focus){
     const center=()=>{
       if(viewport.clientWidth)viewport.scrollLeft=chart.offsetLeft+focus.offsetLeft-viewport.clientWidth/2;
     };
     center();
     const observer=new ResizeObserver(()=>{
       if(!viewport.isConnected)observer.disconnect();
       else center();
     });
     observer.observe(viewport);
   }
   const layer=document.createElementNS('http://www.w3.org/2000/svg','svg');
   layer.classList.add('inkSheet');layer.setAttribute('viewBox','0 0 100 100');
   layer.setAttribute('preserveAspectRatio','none');chart.append(layer);
   function refresh(){
     layer.replaceChildren();
     for(const [index,points] of lines){
       const path=document.createElementNS(layer.namespaceURI,'polyline');
       path.setAttribute('stroke',palette[index]);
       path.setAttribute('points',points.join(' '));
       path.setAttribute('vector-effect','non-scaling-stroke');layer.append(path);
     }
     chart.classList.toggle('inking',mode!=='select');
     chart.classList.toggle('erasing',mode==='eraser');
     for(const b of root.querySelectorAll('[data-do^="visit:"]'))b.inert=mode!=='select';
     for(const b of tools.children){
       const k=b.dataset.ink;
       b.setAttribute('aria-pressed',k===mode||k===String(color));
       b.disabled=k==='undo'&&!undo.length||k==='clear'&&!lines.length;
     }
   }
   function save(){
     if(g.coop)journal.write(id,lines);
     else{g.ink=lines;journal.save(g)}
     refresh();
   }
   function remember(previous){undo.push(previous);if(undo.length>50)undo.shift()}
   tools.onclick=e=>{
     const k=e.target.dataset.ink;
     if(k==null||drawing)return;
     if(k==='clear'){remember(lines);lines=[];save()}
     else if(k==='undo'){lines=undo.pop()||[];save()}
     else if(palette[k]){mode='pen';color=Number(k)}
     else mode=k;
     refresh();
   };
   function sample(e){
     if(drawing?.id!==e.pointerId)return;
     const r=layer.getBoundingClientRect();
     const scale=n=>Math.max(0,Math.min(100,Math.round(n*10000)/100));
     const x=scale((e.clientX-r.left)/r.width),y=scale((e.clientY-r.top)/r.height);
     trace(x,y,r);
   }
   function trace(x,y,r){
     if(mode==='eraser'){
       // Distance to each segment in screen pixels, including fast, sparse strokes.
       const hits=([,p])=>p.some(([u,v],j)=>{
         const [a,b]=p[j-1]||p[j];
         const dx=(u-a)*r.width/100,dy=(v-b)*r.height/100;
         const px=(x-a)*r.width/100,py=(y-b)*r.height/100;
         const t=Math.max(0,Math.min(1,(px*dx+py*dy)/(dx*dx+dy*dy||1)));
         return Math.hypot(px-t*dx,py-t*dy)<12;
       });
       const remaining=lines.filter(s=>!hits(s));
       if(remaining.length!==lines.length){lines=remaining;refresh()}
     }else{
       const p=lines.at(-1)[1],last=p.at(-1);
       if(last&&Math.hypot((last[0]-x)*r.width,(last[1]-y)*r.height)<160)return;
       if(!last)p.push([x,y]);
       p.push([x,y]);layer.lastChild.setAttribute('points',p.join(' '));
     }
   }
   layer.onpointerdown=e=>{
     if(mode==='select'||drawing||e.button!==0||busy)return;
     e.preventDefault();layer.setPointerCapture(e.pointerId);
     drawing={id:e.pointerId,before:lines};
     if(mode==='pen'){lines=[...lines,[color,[]]];refresh()}
     sample(e);
   };
   layer.onpointermove=sample;
   layer.onlostpointercapture=layer.onpointercancel=layer.onpointerup=e=>{
     if(drawing?.id!==e.pointerId)return;
     if(e.type==='pointerup')sample(e);
     if(lines!==drawing.before){remember(drawing.before);save()}
     drawing=null;
   };
   // The pad selects map stops. A tap marks a stop, a hold joins the selected
   // stops in one stroke. The same ink, eraser and history serve both inputs.
   chart.padInk=(action,node)=>{
     if(action==='end'||action==='cancel'){
       if(drawing?.id!=='pad')return;
       const {before}=drawing;
       drawing=null;
       if(action==='cancel'){lines=before;refresh();return}
       if(lines!==before){remember(before);save()}
       return;
     }
     if(mode==='select'||busy||!node||!chart.contains(node))return;
     const x=parseFloat(node.style.left),y=parseFloat(node.style.top);
     const r=layer.getBoundingClientRect();
     if(action==='start'&&!drawing){
       drawing={id:'pad',before:lines};
       if(mode==='pen'){
         const points=[];
         const radius=Math.min(node.offsetWidth,node.offsetHeight)*.67;
         for(let i=0;i<=24;i++){
           const a=i*Math.PI/12;
           points.push([x+radius*100*Math.cos(a)/r.width,y+radius*100*Math.sin(a)/r.height]);
         }
         lines=[...lines,[color,points]];
         refresh();
       }
     }
     if(drawing?.id!=='pad')return;
     if(mode==='eraser'){
       trace(x,y,r);
       // Include the ring around the selected stop, even on a wide screen.
       const radius=Math.min(node.offsetWidth,node.offsetHeight)*.67;
       trace(x+radius*100/r.width,y,r);
     }else if(action==='move'){
       const points=lines.at(-1)[1];
       points.push([x,y]);
       layer.lastChild.setAttribute('points',points.join(' '));
     }
   };
   refresh();
 }
 return {mount,get active(){return !!drawing}};
})();

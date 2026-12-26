'use strict';
// Keep scoring in the shared engine. The browser supplies the moves, never the prize.
const zenithGames=(()=>{
 const charts=[
  // entry row, exit row, eight mirror positions, two stars, initial orientations
  [3,2,[1,3,5,6,13,15,21,23],[11,18],145],
  [1,2,[1,2,4,6,14,21,22,24],[9,11],231],
  [3,1,[1,2,7,12,14,16,21,24],[19,22],13],
  [1,3,[2,4,6,11,12,19,22,24],[7,14],157],
  [2,1,[0,3,9,10,18,19,20,23],[5,13],204],
  [1,2,[1,4,6,14,16,17,22,24],[11,19],25]
 ];
 const steps=[0,1,0,0,1,0,1,1],beat=625,lead=3,windowMs=160;
 function distinct(a,count,size){
   return Array.isArray(a)&&a.length===count&&new Set(a).size===count&&a.every(i=>Number.isInteger(i)&&i>=0&&i<size);
 }
 function remember(stars,selected){
   if(!distinct(selected,5,25))return null;
   return selected.reduce((n,i)=>n+Number(stars.includes(i)),0);
 }
 // [elapsed milliseconds, side] pairs are relative to the countdown. Each beat allows one try.
 function judge(i,at,side){
   const delta=at-(lead+i)*beat;
   if(i>=steps.length||delta<-beat/2)return null;
   if(delta>windowMs)return 'miss';
   if(delta<-windowMs)return 'early';
   return steps[i]===side?'ok':'wrong';
 }
 function score(taps){
   if(!Array.isArray(taps)||taps.length>128)return null;
   let i=0,hits=0,last=-1;
   for(const t of taps){
     if(!Array.isArray(t)||t.length!==2)return null;
     const [at,side]=t;
     if(!Number.isInteger(at)||at<0||at<last||at>(lead+steps.length)*beat||side!==0&&side!==1)return null;
     last=at;
     while(judge(i,at,side)==='miss')i++;
     const verdict=judge(i,at,side);
     if(verdict){i++;if(verdict==='ok')hits++}
   }
   return hits;
 }
 function trace(index,seq){
   const board=charts[index];
   if(!board||!Array.isArray(seq)||seq.length>6||!seq.every(i=>Number.isInteger(i)&&i>=0&&i<8))return null;
   const [start,finish,cells,stars,initial]=board,mask=seq.reduce((v,i)=>v^(1<<i),initial);
   let x=-1,y=start,dx=1,dy=0;
   const path=[],points=[[-.45,start+.5]],lit=[];
   for(let limit=0;limit<101;limit++){
     x+=dx;y+=dy;
     if(x<0||x>=5||y<0||y>=5)break;
     const cell=y*5+x;
     path.push(cell);
     if(stars.includes(cell)&&!lit.includes(cell))lit.push(cell);
     const i=cells.indexOf(cell);
     if(i>=0){
       points.push([x+.5,y+.5]);
       [dx,dy]=mask&(1<<i)?[dy,dx]:[-dy,-dx];
     }
   }
   const on=x===5&&y===finish;
   points.push([x<0?-.1:x>=5?on?5.45:5.1:x+.5,y<0?-.1:y>=5?5.1:y+.5]);
   return {on,lit,mask,path,points,tier:on?(lit.length===2?2:1):0};
 }
 return {charts,steps,beat,lead,windowMs,remember,judge,score,trace};
})();
if(typeof module!=='undefined')module.exports=zenithGames;

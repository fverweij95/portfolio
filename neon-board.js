'use strict';
(()=>{
 const grid=document.querySelector('#grid');
 if(!grid)return;
 const board=document.querySelector('.grid-board');
 const section=grid.closest('section');
 const toggle=document.querySelector('#crawler-toggle');
 const motionPreference=matchMedia('(prefers-reduced-motion: reduce)');
 const svg=board.querySelector('.circuit-map'),route=svg.querySelector('.circuit-route');
 const highlight=svg.querySelector('.circuit-highlight'),crawler=svg.querySelector('.board-crawler');
 let playing=!motionPreference.matches,visible=true,frame=0,distance=0,last=0,length=0,stops=[],active=null;
 const color=document.documentElement.dataset.motionTone;
 const velocity=color==='pulse'?210:170;
 function updateLabel(){
  toggle.textContent=playing?'Pause crawler':'Play crawler';
  toggle.setAttribute('aria-pressed',String(playing));
  section.classList.toggle('motion-playing',playing);
 }
 function stopFrame(){if(frame)cancelAnimationFrame(frame);frame=0;last=0;}
 function pin(value){return Math.round(value*10)/10;}
 function draw(){
  if(!length)return;
  const here=route.getPointAtLength(distance),next=route.getPointAtLength((distance+3)%length);
  const rotate=Math.atan2(next.y-here.y,next.x-here.x)*180/Math.PI;
  crawler.setAttribute('transform','translate('+pin(here.x)+' '+pin(here.y)+') rotate('+pin(rotate)+')');
  highlight.setAttribute('stroke-dashoffset',String(pin(82-distance)));
  let nearest=null,best=58;
  for(const s of stops){const d=Math.hypot(s.x-here.x,s.y-here.y);if(d<best){best=d;nearest=s.card;}}
  if(active!==nearest){active?.classList.remove('card-pulse');active=nearest;active?.classList.add('card-pulse');}
 }
 function step(now){
  frame=0;if(!playing||!visible||document.hidden||!length)return;
  distance=(distance+Math.min(last?now-last:0,45)*velocity/1000)%length;last=now;
  draw();frame=requestAnimationFrame(step);
 }
 function sync(){
  if(playing&&visible&&!document.hidden&&length){if(!frame)frame=requestAnimationFrame(step);}
  else stopFrame();
 }
 function rebuild(){
  const view=board.getBoundingClientRect();
  const cards=[...grid.querySelectorAll('.card:not([hidden])')];
  if(!view.width||!view.height||!cards.length){length=0;sync();return;}
  svg.setAttribute('viewBox','0 0 '+pin(view.width)+' '+pin(view.height));
  const rows=[];stops=[];
  for(const card of cards){
   const b=card.getBoundingClientRect(),y=b.top-view.top-5,x=b.left-view.left+b.width*.5;
   let row=rows.find(item=>Math.abs(item.y-y)<3);
   if(!row){row={y,items:[]};rows.push(row);}
   row.items.push({x,y,card});stops.push({x,y,card});
  }
  rows.sort((a,b)=>a.y-b.y);
  const left=4,right=view.width-4,first=rows[0].y;
  const vertices=[[left,first]];
  rows.forEach(({y,items},i)=>{
   const rtl=i%2===1,from=rtl?right:left,to=rtl?left:right;
   vertices.push([from,y]);
   items.sort((a,b)=>rtl?b.x-a.x:a.x-b.x).forEach(item=>vertices.push([item.x,y]));
   vertices.push([to,y]);
  });
  const end=vertices.at(-1),floor=view.height-3;
  vertices.push([end[0],floor],[left,floor],[left,first]);
  const pts=vertices.filter((p,i)=>!i||p[0]!==vertices[i-1][0]||p[1]!==vertices[i-1][1]);
  const d=pts.map((p,i)=>(i?'L':'M')+pin(p[0])+' '+pin(p[1])).join(' ');
  route.setAttribute('d',d);highlight.setAttribute('d',d);
  length=route.getTotalLength();distance=distance%length;
  highlight.setAttribute('stroke-dasharray','82 '+Math.max(1,length-82));
  if(!playing&&active){active.classList.remove('card-pulse');active=null;}
  if(playing)draw();sync();
 }
 const observer=new ResizeObserver(rebuild);observer.observe(board);
 const mutations=new MutationObserver(rebuild);
 mutations.observe(grid,{childList:true,subtree:true,attributes:true,attributeFilter:['hidden']});
 if('IntersectionObserver' in window)new IntersectionObserver(([entry])=>{visible=entry.isIntersecting;sync();},{rootMargin:'80px'}).observe(board);
 toggle.addEventListener('click',()=>{playing=!playing;if(!playing&&active){active.classList.remove('card-pulse');active=null;}updateLabel();sync();});
 motionPreference.addEventListener('change',()=>{playing=!motionPreference.matches;if(!playing&&active){active.classList.remove('card-pulse');active=null;}updateLabel();sync();});
 document.addEventListener('visibilitychange',sync);
 updateLabel();rebuild();toggle.hidden=false;
})();

'use strict';
(() => {
 const root=document.querySelector('.parity-hero');
 if(!root)return;
 const slides=[...root.querySelectorAll('.parity-slide')],buttons=[...root.querySelectorAll('.parity-steps button')],videos=slides.map(slide=>slide.querySelector('video'));
 const next=root.querySelector('#spot-next'),prev=root.querySelector('#spot-prev'),motion=root.querySelector('#spot-play'),count=root.querySelector('#spot-count'),label=motion.querySelector('span');
 const reduced=matchMedia('(prefers-reduced-motion: reduce)'), failedUhd=new WeakSet();
 const constrained=()=>{const c=navigator.connection;return Boolean(c?.saveData||/^(slow-)?2g$/.test(c?.effectiveType||''));};
 let index=0,playing=!reduced.matches,visible=true,start,elapsed=0,previous=0;
 function fallback(video){
  if(video!==videos[index]||failedUhd.has(video)||video.getAttribute('src')!==video.dataset.uhd)return false;
  failedUhd.add(video);
  video.src=video.dataset.mobile;
  return true;
 }
 videos.forEach(video=>video.addEventListener('error',()=>{if(fallback(video))render();}));
 function render(){
  const target=videos[index];
  if(!target.poster && target.dataset.poster)target.poster=target.dataset.poster;
  videos.forEach(v=>{if(v!==target && v.hasAttribute('src')){v.pause();v.removeAttribute('src');v.load();}});
  label.textContent=index===0?'360° Orbit':'4K Preview';
  motion.classList.toggle('is-off',!playing);
  motion.setAttribute('aria-label',(playing?'Pause':'Play')+' animation and slideshow');
  if(!visible||!playing||document.hidden){target.pause();return;}
  if(!target.hasAttribute('src'))target.src=(constrained()||failedUhd.has(target))?target.dataset.mobile:target.dataset.uhd;
  target.muted=true;
  target.play().catch(err=>{
   if(target!==videos[index]||err.name==='AbortError')return;
   if(err.name==='NotSupportedError'&&fallback(target)){render();return;}
   playing=false;
   motion.classList.add('is-off');
   motion.setAttribute('aria-label','Retry video playback');
   label.textContent='Retry preview';
  });
 }
 function show(target){
  index=(target+slides.length)%slides.length;
  elapsed=0;previous=videos[index].currentTime;
  slides.forEach((s,i)=>{s.hidden=i!==index;buttons[i].setAttribute('aria-pressed',String(i===index));});
  count.value=String(index+1).padStart(2,'0');render();
 }
 videos.forEach((v,i)=>v.addEventListener('timeupdate',()=>{
  if(i!==index||!playing||v.paused||!visible||document.hidden)return;
  const dt=v.currentTime-previous;previous=v.currentTime;
  if(root.querySelector('.parity-lead a:focus'))return;
  if(dt>0)elapsed+=Math.min(dt,1);
  if(elapsed>=7)show(index+1);
 }));
 next.onclick=()=>show(index+1);
 prev.onclick=()=>show(index-1);
 buttons.forEach((b,i)=>b.onclick=()=>show(i));
 motion.onclick=()=>{playing=!playing;render();};
 root.addEventListener('keydown',e=>{
  if(e.key!=='ArrowLeft'&&e.key!=='ArrowRight')return;
  const focusedSlide=slides[index].contains(document.activeElement);
  e.preventDefault();show(index+(e.key==='ArrowRight'?1:-1));
  if(focusedSlide)buttons[index].focus();
 });
 root.addEventListener('touchstart',e=>{start=e.touches.length===1?e.touches[0]:null;},{passive:true});
 root.addEventListener('touchend',e=>{if(!start)return;const t=e.changedTouches[0],x=t.clientX-start.clientX;if(Math.abs(x)>46&&Math.abs(x)>Math.abs(t.clientY-start.clientY)*1.6)show(index+(x<0?1:-1));start=null;},{passive:true});
 document.addEventListener('visibilitychange',render);
 reduced.addEventListener('change',()=>{playing=!reduced.matches;render();});
 if('IntersectionObserver' in window)new IntersectionObserver(([entry])=>{visible=entry.isIntersecting;render();}).observe(root);
 render();
})();

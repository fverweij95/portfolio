'use strict';
const spotlight=document.querySelector('.spotlight');
if(spotlight){
 const slides=[...spotlight.querySelectorAll('.spotlight-slide')],dots=[...spotlight.querySelectorAll('.spotlight-dot')],count=spotlight.querySelector('#spot-count'),notice=spotlight.querySelector('#spot-notice'),play=spotlight.querySelector('#spot-play');
 const reduce=matchMedia('(prefers-reduced-motion: reduce)');
 const windowActive=()=>!document.hidden; let i=0,autoplay=!reduce.matches,manualMotion=false,resumeFocus=false,hovering=false,onscreen=true,touch=null,timer;
 const movie=slides.map(slide=>slide.querySelector('.spotlight-preview'));
 const narrow=matchMedia('(max-width: 720px)');
 for(const video of movie.filter(Boolean)){
  video.muted=true;
  video.addEventListener('playing',()=>{if(!reduce.matches||manualMotion)video.dataset.frame='ready';});
  video.addEventListener('error',()=>{delete video.dataset.frame;});
 }
 function syncMedia(){
  movie.forEach((video,index)=>{
   if(!video)return;
   if(index!==i||!autoplay||(reduce.matches&&!manualMotion)||!onscreen||!windowActive()){
    video.pause();
    return;
   }
   if(!video.hasAttribute('src')){
    const saver=Boolean(navigator.connection?.saveData);
    video.src=(narrow.matches||saver)?video.dataset.mobile:video.dataset.uhd;
   }
   const attempt=video.play();
   if(attempt)attempt.catch(()=>{});
  });
 }
 function schedule(){
  syncMedia();
  clearTimeout(timer);
  if(autoplay&&!resumeFocus&&!hovering&&windowActive()&&onscreen)timer=setTimeout(()=>show(i+1,false),8000);
 }
 function show(target,announce){
  i=(target+slides.length)%slides.length;
  slides.forEach((s,j)=>{s.hidden=i!==j;dots[j].setAttribute('aria-pressed',String(i===j));});
  count.value=String(i+1).padStart(2,'0');
  if(announce)notice.textContent=slides[i].getAttribute('aria-label');
  schedule();
 }
 function mode(){
  play.textContent=autoplay?'Pause':'Play';
  spotlight.dataset.showcaseMotion=autoplay?'playing':'paused';
  play.setAttribute('aria-label',autoplay?'Pause carousel and artwork':'Play carousel and artwork');
  schedule();
 }
 spotlight.querySelector('#spot-prev').onclick=()=>show(i-1,true);
 spotlight.querySelector('#spot-next').onclick=()=>show(i+1,true);
 dots.forEach((b,j)=>b.onclick=()=>show(j,true));
 play.onclick=()=>{autoplay=!autoplay;manualMotion=autoplay&&reduce.matches;if(autoplay){resumeFocus=false;hovering=false;}mode();};
 spotlight.addEventListener('keydown',ev=>{
  if(ev.key!=='ArrowLeft'&&ev.key!=='ArrowRight')return;
  ev.preventDefault(); const focusWasSlide=slides[i].contains(document.activeElement);
  show(i+(ev.key==='ArrowRight'?1:-1),true);
  if(focusWasSlide)slides[i].querySelector('a').focus();
 });
 spotlight.addEventListener('focusin',()=>{resumeFocus=true;schedule();});
 spotlight.addEventListener('focusout',ev=>{if(!spotlight.contains(ev.relatedTarget)){resumeFocus=false;schedule();}});
 spotlight.addEventListener('pointerenter',ev=>{if(ev.pointerType==='mouse'){hovering=true;schedule();}});
 spotlight.addEventListener('pointerleave',()=>{hovering=false;schedule();});
 spotlight.addEventListener('touchstart',ev=>{touch=ev.touches.length===1?[ev.touches[0].clientX,ev.touches[0].clientY]:null;},{passive:true});
 spotlight.addEventListener('touchend',ev=>{
  if(!touch)return;const x=ev.changedTouches[0].clientX-touch[0],y=ev.changedTouches[0].clientY-touch[1];touch=null;
  if(Math.abs(x)>46&&Math.abs(x)>1.5*Math.abs(y))show(i+(x<0?1:-1),true);
 },{passive:true});
 document.addEventListener('visibilitychange',schedule);
 reduce.addEventListener('change',()=>{manualMotion=false;autoplay=!reduce.matches;mode();});
 if('IntersectionObserver' in window)new IntersectionObserver(([entry])=>{onscreen=entry.isIntersecting;schedule();}).observe(spotlight);
 mode();
}

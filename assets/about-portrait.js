(() => {
 const clip=document.querySelector('.about-portrait video');
 if(!clip)return;
 const reduced=matchMedia('(prefers-reduced-motion: reduce)');
 let onscreen=false;
 const refresh=()=>{
  if(!onscreen||reduced.matches||document.hidden){clip.pause();return;}
  if(!clip.getAttribute('src'))clip.src=clip.dataset.src;
  clip.muted=true;
  if(clip.paused)clip.play()?.catch(()=>{});
 };
 clip.addEventListener('playing',()=>{if(reduced.matches||!onscreen)clip.pause();else clip.classList.add('is-playing');});
 clip.addEventListener('error',()=>clip.classList.remove('is-playing'));
 reduced.addEventListener('change',refresh);
 document.addEventListener('visibilitychange',refresh);
 if('IntersectionObserver' in window)new IntersectionObserver(([e])=>{onscreen=e.isIntersecting;refresh();},{threshold:.08}).observe(clip.parentElement);
 else{onscreen=true;refresh();}
})();

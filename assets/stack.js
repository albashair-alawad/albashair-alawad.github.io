/* services page. Phones and tablets: a layer taller than the screen is read to its end first, then the next one slides over it */
(()=>{const box=document.querySelector('.svstack');if(!box)return;const L=[...box.querySelectorAll('.svcl')];
const ok=matchMedia('screen and (max-width:980px) and (min-height:480px) and (prefers-reduced-motion:no-preference)');
const desk=matchMedia('screen and (min-width:981px) and (min-height:560px) and (prefers-reduced-motion:no-preference)');
const probe=document.createElement('div');probe.style.cssText='position:fixed;top:0;width:0;height:100vh;height:100svh;visibility:hidden;pointer-events:none';document.body.append(probe);
let t=[],raf=0;
const mark=()=>{raf=0;if(!t.length)return;const y=L.map(c=>c.getBoundingClientRect().top);L.forEach((c,i)=>c.classList.toggle('under',i<L.length-1&&y[i+1]<=t[i+1]+2))};
/* lower margins (undone by the next layer's upper one) let all layers reach the end of the stack at once, so they leave as one block */
const level=(top,gap)=>{const end=L.map((c,i)=>top[i]+c.offsetHeight),E=Math.max(...end);L.forEach((c,i)=>{const x=Math.round(E-end[i]);c.style.setProperty('--mb',gap+x+'px');if(L[i+1])L[i+1].style.setProperty('--mt',-x+'px')})};
const lay=()=>{box.classList.toggle('mob',ok.matches);if(!ok.matches){t=[];L.forEach(c=>{c.classList.remove('under');c.style.removeProperty('--mt');c.style.removeProperty('--mb')});if(desk.matches)level(L.map(c=>parseFloat(getComputedStyle(c).top)||0),30);return}
 const vh=probe.offsetHeight||innerHeight,head=document.querySelector('header'),base=Math.round((head?head.offsetHeight:60)+8);let next=base;
 t=L.map(c=>{const h=c.offsetHeight,g=c.querySelector('.svclh'),pk=g.offsetTop+g.offsetHeight+8,y=Math.min(next,vh-h-8);c.style.setProperty('--t',y+'px');c.style.setProperty('--pk',pk+'px');next=y>=base?y+pk:base;return y});
 level(t,16);box.style.setProperty('--end','60px');mark()};
lay();new ResizeObserver(lay).observe(box.parentElement);addEventListener('load',lay);if(document.fonts)document.fonts.ready.then(lay);ok.addEventListener('change',lay);desk.addEventListener('change',lay);
addEventListener('scroll',()=>{if(!raf)raf=requestAnimationFrame(mark)},{passive:true})})();

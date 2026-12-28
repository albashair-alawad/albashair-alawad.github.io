/* الصفحة الرئيسية: المقدمة، مخطط الضبط، قصة البيانات */
{
const $=id=>document.getElementById(id);
const RM=matchMedia('(prefers-reduced-motion: reduce)').matches;
let seed=11;const rnd=()=>(seed=(seed*16807)%2147483647)/2147483647;
const gauss=()=>{let u=0;for(let k=0;k<6;k++)u+=rnd();return u-3};

/* intro: logo line draws and a bar fills, no text */
const boot=$('boot'),pb=$('pb');let started=false,timer,done=false;
const finish=()=>{if(done)return;done=true;clearTimeout(timer);if(boot){pb.style.width='100%';boot.classList.add('done');setTimeout(()=>{boot.style.display='none'},320)}start()};
const tick=()=>{requestAnimationFrame(()=>{boot.classList.add('go');pb.style.width='100%'});timer=setTimeout(finish,500)};
if(boot)boot.addEventListener('click',finish);

/* nav */
const nav=$('nav');const onS=()=>nav.classList.toggle('solid',scrollY>40);addEventListener('scroll',onS,{passive:true});onS();
const bg=$('burger'),menu=$('navmenu');
if(bg&&menu){if(document.documentElement.lang==='en')bg.setAttribute('aria-label','Menu');
 const set=o=>{menu.classList.toggle('open',o);bg.setAttribute('aria-expanded',o?'true':'false')};
 bg.addEventListener('click',e=>{e.stopPropagation();set(!menu.classList.contains('open'))});
 menu.addEventListener('click',e=>{if(e.target.closest('a'))set(false)});
 document.addEventListener('click',e=>{if(!nav.contains(e.target))set(false)});
 addEventListener('keydown',e=>{if(e.key==='Escape'&&menu.classList.contains('open')){set(false);bg.focus()}});
 /* collapse the nav into the menu button whenever its row does not fit, at any width */
 const w=nav.querySelector('.wrap'),small=matchMedia('(max-width:1100px)');
 const fit=()=>{nav.classList.remove('compact');if(small.matches)return;
  if(w.scrollWidth>w.clientWidth+1)nav.classList.add('compact');else set(false)};
 fit();addEventListener('resize',fit);if(document.fonts)document.fonts.ready.then(fit);}
/* hero tags: mark the last tag on each line so its separator hides */
const tags=[...document.querySelectorAll('.role span')];
const lineEnds=()=>tags.forEach((t,i)=>t.classList.toggle('re',i===tags.length-1||tags[i+1].offsetTop>t.offsetTop+2));
lineEnds();addEventListener('resize',lineEnds);if(document.fonts)document.fonts.ready.then(lineEnds);

/* SPC hero chart (simulated) */
const N=52,mu=50,sd=4;const vals=Array.from({length:N},(_,i)=>mu+gauss()*sd*.85+(i>38?(i-38)*.3:0));
const FL=46;vals[FL]=mu+3.5*sd;const ucl=mu+3*sd,lcl=mu-3*sd;
const spc=$('spc'),box=$('spcbox');let pos=[],drawn='';
function drawSPC(anim){const W=spc.clientWidth,H=spc.clientHeight;if(!W||!H)return;drawn=W+'x'+H;const pad=W<600?12:40,T=30,B=W<600?20:96;
 const X=i=>pad+i*(W-2*pad)/(N-1),Y=v=>T+(1-(v-(mu-4.2*sd))/(8.4*sd))*(H-T-B);
 pos=vals.map((v,i)=>[X(i),Y(v)]);
 const path=pos.map((p,i)=>(i?'L':'M')+p[0].toFixed(1)+','+p[1].toFixed(1)).join('');
 const area=path+`L${X(N-1)},${H}L${X(0)},${H}Z`;
 const lbl=()=>'';
 const fx=pos[FL][0],fy=pos[FL][1],ty=Math.max(14,fy-58);
 spc.innerHTML=`<defs><linearGradient id="ga" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#8fd3ff" stop-opacity=".26"/><stop offset="1" stop-color="#8fd3ff" stop-opacity="0"/></linearGradient></defs>
 <rect x="${pad}" y="${Y(ucl)}" width="${W-2*pad}" height="${Y(lcl)-Y(ucl)}" fill="rgba(143,211,255,.05)"/>
 <line x1="${pad}" x2="${W-pad}" y1="${Y(ucl)}" y2="${Y(ucl)}" stroke="#ff5c8a" stroke-opacity=".55" stroke-dasharray="6 6"/>${lbl(Y(ucl),'UCL','#ff5c8a')}
 <line x1="${pad}" x2="${W-pad}" y1="${Y(mu)}" y2="${Y(mu)}" stroke="#8fd3ff" stroke-opacity=".35"/>${lbl(Y(mu),'mean','#8fd3ff')}
 <line x1="${pad}" x2="${W-pad}" y1="${Y(lcl)}" y2="${Y(lcl)}" stroke="#ff5c8a" stroke-opacity=".55" stroke-dasharray="6 6"/>${lbl(Y(lcl),'LCL','#ff5c8a')}
 <path d="${area}" fill="url(#ga)" id="sa" style="opacity:${anim?0:1};transition:opacity 1.2s 2.6s"/>
 <path d="${path}" fill="none" stroke="#8fd3ff" stroke-width="2.4" stroke-linejoin="round" id="sl" pathLength="1" style="stroke-dasharray:1;stroke-dashoffset:${anim?1:0};transition:stroke-dashoffset 1.7s 1.5s cubic-bezier(.4,0,.2,1)"/>
 ${pos.map((p,i)=>i===FL?'':`<circle class="pt" data-k="${i}" cx="${p[0].toFixed(1)}" cy="${p[1].toFixed(1)}" r="${W<600?2:3}" fill="#0a2540" stroke="#8fd3ff" stroke-width="1.5"/>`).join('')}
 <g id="flag" style="opacity:${anim?0:1};transition:opacity .6s 3s">
  <circle cx="${fx}" cy="${fy}" r="14" fill="#ff5c8a" fill-opacity=".2"><animate attributeName="r" values="9;22;9" dur="2.4s" repeatCount="indefinite"/></circle>
  <circle cx="${fx}" cy="${fy}" r="6" fill="#ff5c8a"/></g>
 <line id="cx" y1="${T}" y2="${H-B}" stroke="#fff" stroke-opacity=".25" style="display:none"/>`;
 if(anim)requestAnimationFrame(()=>requestAnimationFrame(()=>{$('sl').style.strokeDashoffset=0;$('sa').style.opacity=1;$('flag').style.opacity=1}));
 gather(anim)}
/* where each point waits before it joins the line: anywhere in the hero, not only in the chart's own box */
const far=Array.from({length:N},()=>[rnd(),rnd(),rnd()]);let pts=[],home=0,g0=0,gRaf=0;
const ease=t=>t<.5?4*t*t*t:1-(-2*t+2)**3/2;
function place(){const W=spc.clientWidth,H=spc.clientHeight,up=box.offsetTop;
 const b=box.getBoundingClientRect().bottom,away=Math.max(0,Math.min(1,(innerHeight*.9-b)/(innerHeight*.62)));
 pts.forEach(e=>{const i=+e.dataset.k,[fx,fy,fs]=far[i],t=Math.max(0,Math.min(1,home*1.35-fs*.35)),q=1-ease(t)*(1-ease(away));
  const x=fx*W-pos[i][0],y=-up+30+fy*(up+H-60)-pos[i][1];
  e.style.transform=q<.001?'':`translate(${(x*q).toFixed(1)}px,${(y*q).toFixed(1)}px) scale(${(1+q*(1.2+fs*2.6)).toFixed(2)})`;
  e.style.fill=q>.02?'#8fd3ff':'#0a2540';e.style.opacity=(1-q*.45).toFixed(2)});
 ['sl','sa','flag'].forEach(id=>{const e=$(id);if(e)e.style.visibility=away>.16?'hidden':''});const l=$('sl');if(l)l.style.opacity=(1-Math.min(1,away*6.5)).toFixed(2)}
function gather(anim){pts=[...spc.querySelectorAll('.pt')];pts.forEach(e=>{e.style.transformBox='fill-box';e.style.transformOrigin='50% 50%'});
 if(RM)return;if(!anim){if(!gRaf&&started)home=1;place();return}
 home=0;g0=0;cancelAnimationFrame(gRaf);const run=ts=>{g0=g0||ts;home=Math.max(0,Math.min(1,(ts-g0-450)/1500));place();gRaf=home<1?requestAnimationFrame(run):0};place();gRaf=requestAnimationFrame(run)}
let pRaf=0;if(!RM)addEventListener('scroll',()=>{if(!pRaf&&pts.length&&!gRaf)pRaf=requestAnimationFrame(()=>{pRaf=0;place()})},{passive:true});
const roSPC=new ResizeObserver(()=>{const k=spc.clientWidth+'x'+spc.clientHeight;if(k===drawn)return;/* fonts can resize the hero while the opening plays: play it again, do not jump to its end */drawSPC(!RM&&(!started||(!!gRaf&&home<.5)))});roSPC.observe(box);
box.addEventListener('pointermove',e=>{if(!pos.length)return;const r=box.getBoundingClientRect(),x=e.clientX-r.left;let k=0,d=1e9;pos.forEach((p,i)=>{const dd=Math.abs(p[0]-x);if(dd<d){d=dd;k=i}});
 const c=$('cx');c.style.display='';c.setAttribute('x1',pos[k][0]);c.setAttribute('x2',pos[k][0])});
box.addEventListener('pointerleave',()=>{const c=$('cx');if(c)c.style.display='none'});

function start(){if(started)return;started=true;
 if(RM||!box.clientHeight)drawSPC(!RM);else{drawSPC(true);const see=new IntersectionObserver(es=>{if(es[0].isIntersecting){see.disconnect();if(box.getBoundingClientRect().top>60&&seenLate)drawSPC(true)}},{threshold:.35});const seenLate=box.getBoundingClientRect().top>innerHeight*.75;if(seenLate)see.observe(box)}
 document.querySelectorAll('[data-n]').forEach(el=>{const n=+el.dataset.n;if(RM){el.textContent=n;return}let s=null;const st=ts=>{s??=ts;const p=Math.min((ts-s)/1100,1);el.textContent=Math.round(n*(1-(1-p)**3));if(p<1)requestAnimationFrame(st)};requestAnimationFrame(st)})}

/* story: 64 dots morph through 4 states (simulated) */
const stage=$('stage'),ss=$('ss');const M=64;
const bad=new Set([3,11,19,27,38,45,52,60]);
const raw=Array.from({length:M},()=>[rnd(),rnd()]);
const xs=Array.from({length:M},()=>rnd()),ys=xs.map(x=>Math.max(.05,Math.min(.95,.12+.72*x+gauss()*.06)));
const goal=[17,15,14,10];let L=null;
function layout(){const SW=ss.clientWidth,SH=ss.clientHeight;if(!SW||!SH)return null;const P=SW<500?20:36,T=64,B=48;const iw=SW-2*P,ih=SH-T-B;
 const s0=raw.map(p=>[P+p[0]*iw,T+p[1]*ih]);
 const good=[...Array(M).keys()].filter(i=>!bad.has(i)),cols=8,cw=iw/cols,rh=ih/7;const s1=[];
 good.forEach((i,k)=>s1[i]=[P+iw-(k%cols+.5)*cw,T+(Math.floor(k/cols)+.5)*rh]);bad.forEach(i=>s1[i]=[s0[i][0],SH+40]);
 const s2=xs.map((x,i)=>[P+x*iw,T+(1-ys[i])*ih]);
 const gw=iw/4,r=Math.max(4,Math.min(12,gw/9)),g=r*2.6,s3=[];const cnt=[0,0,0,0];let c=0;
 good.forEach(i=>{while(cnt[c]>=goal[c])c++;const k=cnt[c]++;s3[i]=[P+iw-(c+.5)*gw+((k%3)-1)*g,SH-B-(Math.floor(k/3)+.5)*g]});bad.forEach(i=>s3[i]=[s0[i][0],SH+40]);
 return{s:[s0,s1,s2,s3],P,T,B,iw,ih,gw,r,g,SW,SH}}
function drawStory(){L=layout();if(!L)return;const {P,T,B,iw,ih,gw,g,SW,SH}=L;const ty=SH-B-4.4*g;
 ss.innerHTML=`<g class="lay l1">${Array.from({length:8},(_,k)=>`<line x1="${P}" x2="${P+iw}" y1="${T+k*ih/7}" y2="${T+k*ih/7}" stroke="rgba(143,211,255,.12)"/>`).join('')}</g>
 <g class="lay l2"><line x1="${P}" y1="${T+(1-.12)*ih}" x2="${P+iw}" y2="${T+(1-.84)*ih}" stroke="#ff5c8a" stroke-width="3" stroke-linecap="round"/></g>
 <g class="lay l3"><line x1="${P}" x2="${P+iw}" y1="${ty}" y2="${ty}" stroke="#fff" stroke-dasharray="6 5" stroke-opacity=".7"/></g>
 ${Array.from({length:M},()=>`<circle r="${L.r}" cx="0" cy="0"/>`).join('')}`;
 setState(+stage.dataset.s,true)}
function setState(s,instant){stage.dataset.s=s;if(!L)return;
 const gi=[...Array(M).keys()].filter(i=>!bad.has(i));
 ss.querySelectorAll('circle').forEach((c,i)=>{const p=L.s[s][i];if(instant)c.style.transition='none';c.style.transform=`translate(${p[0]}px,${p[1]}px)`;
  const isBad=bad.has(i),inD=s===3&&p[0]>L.P+L.iw-L.gw*4&&p[0]<L.P+L.iw-L.gw*3;
  c.style.fill=(s===0&&isBad)||inD?'#ff5c8a':'#8fd3ff';c.style.opacity=s>0&&isBad?0:s===0?(isBad?1:.5):.9;
  if(instant)requestAnimationFrame(()=>requestAnimationFrame(()=>c.style.transition=''))})}
const roSt=new ResizeObserver(drawStory);roSt.observe(stage);
const steps=[...document.querySelectorAll('.step')];
const ioS=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){steps.forEach(s=>s.classList.toggle('on',s===e.target));setState(+e.target.dataset.i)}}),{rootMargin:innerWidth<980?'-62% 0px -28% 0px':'-45% 0px -45% 0px'});
steps.forEach(s=>ioS.observe(s));

/* reveal */
const ioR=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){e.target.classList.add('in');ioR.unobserve(e.target)}}),{threshold:.12});
document.querySelectorAll('.rv').forEach(el=>ioR.observe(el));

let seen=false;try{seen=sessionStorage.getItem('boot')==='1';sessionStorage.setItem('boot','1')}catch(e){}
if(RM||seen||!boot)finish();else tick();
}

/* home motions (28 Dec 2026). All off with reduced motion: the page then shows its final state. */
{
const RM=matchMedia('(prefers-reduced-motion: reduce)').matches;
const cl=(x,a=0,b=1)=>Math.max(a,Math.min(b,x)),out=t=>1-(1-t)**3,io=t=>t<.5?4*t*t*t:1-(-2*t+2)**3/2;
const words=document.querySelector('.words'),rows=words?[...words.querySelectorAll('.wrow')]:[];
const grid=document.querySelector('#browse .cards');
/* each row rests with its own phrase in the middle */
let mid=[];
let travel=0;
const measure=()=>{/* never slide so far that a row's end shows */travel=Math.max(0,Math.min(innerWidth*.34,(Math.min(...rows.map(r=>r.offsetWidth))-innerWidth)/2-40));const c=words.getBoundingClientRect();mid=rows.map(r=>{r.style.transform='none';const b=r.querySelector('[data-m]').getBoundingClientRect();return c.left+c.width/2-(b.left+b.width/2)})};
const moveWords=()=>{const c=words.getBoundingClientRect(),vh=innerHeight;if(!RM&&(c.bottom<-80||c.top>vh+80))return;
 rows.forEach((r,i)=>{const h=c.height/rows.length,y=c.top+h*(i+.5),t=RM?0:cl((y-vh*.5)/(vh*.55),-1.2,1.2),dir=i%2?1:-1;
  const k=Math.sign(t)*Math.max(0,Math.abs(t)-.12);r.style.transform=`translate3d(${(mid[i]+dir*k*travel).toFixed(1)}px,0,0)`;
  r.querySelector('[data-m]').classList.toggle('on',RM||Math.abs(t)<.55)})};
/* cards: a stacked deck that is dealt into its places */
let wide=null,small=[],spot=[],one=false;
const tag=c=>{let n=0;c.querySelectorAll('svg path,svg line,svg polyline,svg rect,svg circle').forEach(e=>{const s=e.closest('[stroke]'),f=(e.closest('[fill]')||e).getAttribute('fill');
 if(e.tagName==='circle'){e.classList.add('pp');e.style.setProperty('--n',n++)}
 else if(e.hasAttribute('transform'))e.classList.add('op');
 else if(s&&s.getAttribute('stroke')!=='none'){e.setAttribute('pathLength','1');e.classList.add('dl')}
 else if(f){e.classList.add('up');e.style.setProperty('--n',n++)}})};
if(grid&&!RM){grid.classList.add('mo');wide=grid.querySelector('.card.wide');small=[...grid.querySelectorAll('.card:not(.wide)')];
 [wide,...small].forEach(c=>c.classList.remove('rv'));small.forEach(tag)}
const lay=()=>{if(!small.length)return;
 /* offset* ignore transforms, so the resting places stay right while cards move */
 const o=small.map(c=>({x:c.offsetLeft+c.offsetWidth/2,y:c.offsetTop+c.offsetHeight/2,t:c.offsetTop}));
 one=small.length>1&&o[1].t>o[0].t+20;
 const cx=(Math.min(...o.map(p=>p.x))+Math.max(...o.map(p=>p.x)))/2,y0=Math.min(...o.map(p=>p.t)),cy=(y0+Math.max(...small.map((c,i)=>o[i].t+c.offsetHeight)))/2;
 const par=small[0].offsetParent;spot=o.map(p=>({dx:cx-p.x,dy:cy-p.y,t:p.t,y0,par}))};
const moveCards=()=>{if(!small.length)return;const vh=innerHeight,base=spot[0].par.getBoundingClientRect().top;
 const w=wide.parentElement.getBoundingClientRect();if(w.bottom>-60&&w.top<vh+60)wide.style.setProperty('--p',out(cl((vh*.96-w.top)/(vh*.6))).toFixed(4));else if(w.top<0)wide.style.setProperty('--p','1');
 small.forEach((c,i)=>{const s=spot[i],top=base+(one?s.t:s.y0);
  if(top>vh+400){c.style.opacity=0;return}
  const raw=cl(one?(vh*.98-top)/(vh*.36):(vh*.92-top)/(vh*.66)-i*.04),p=one?out(raw):io(raw),q=1-p,sg=i%2?1:-1;
  c.classList.toggle('fly',p<1);c.classList.toggle('drawn',p>.82);c.style.zIndex=p<1?10-i:'';
  c.style.opacity=cl(raw*6);
  c.style.translate=p===1?'':one?`${(sg*q*46).toFixed(1)}px ${(q*60).toFixed(1)}px`:`${(s.dx*q*.94).toFixed(1)}px ${(s.dy*q*.94+q*30).toFixed(1)}px`;
  c.style.rotate=p===1?'':((one?sg*4:(i-2)*7)*q).toFixed(2)+'deg';c.style.scale=p===1?'':(1-q*.1).toFixed(3)})};
let raf=0;const draw=()=>{raf=0;if(words)moveWords();moveCards()};
const ask=()=>{if(!raf)raf=requestAnimationFrame(draw)};
const all=()=>{if(words)measure();lay();draw()};
if(words||small.length){addEventListener('scroll',ask,{passive:true});addEventListener('resize',all);addEventListener('load',all);if(document.fonts)document.fonts.ready.then(all);all()}
}

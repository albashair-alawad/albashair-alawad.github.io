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
 pts.forEach(e=>{const i=+e.dataset.k,[fx,fy,fs]=far[i],t=Math.max(0,Math.min(1,home*1.35-fs*.35)),q=1-ease(t);
  const x=fx*W-pos[i][0],y=-up+30+fy*(up+H-60)-pos[i][1];
  e.style.transform=q<.001?'':`translate(${(x*q).toFixed(1)}px,${(y*q).toFixed(1)}px) scale(${(1+q*(1.2+fs*2.6)).toFixed(2)})`;
  e.style.fill=q>.02?'#8fd3ff':'#0a2540';e.style.opacity=(1-q*.45).toFixed(2)})}
function gather(anim){pts=[...spc.querySelectorAll('.pt')];pts.forEach(e=>{e.style.transformBox='fill-box';e.style.transformOrigin='50% 50%'});
 if(RM)return;if(!anim){if(!gRaf&&started)home=1;place();return}
 home=0;g0=0;cancelAnimationFrame(gRaf);const run=ts=>{g0=g0||ts;home=Math.max(0,Math.min(1,(ts-g0-450)/1500));place();gRaf=home<1?requestAnimationFrame(run):0};place();gRaf=requestAnimationFrame(run)}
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
/* the drawing is a continuous morph: q runs 0..2 with the page, so every turn of the wheel moves the dots and the text together */
const steps=[...document.querySelectorAll('.step')],box3=stage.parentElement;box3.classList.add('pin');
const inD=p=>p[0]>L.P&&p[0]<L.P+L.gw,lag=Array.from({length:M},()=>rnd()*.22);
let textH=220,dots=[],lays=[],q=0,qT=0,qRaf=0,qLast=0,pinned=false,shown=-1;
function drawStory(){L=layout();if(!L)return;const {P,T,B,iw,ih,g,SH}=L;const ty=SH-B-4.4*g;
 ss.innerHTML=`<g class="lay">${Array.from({length:8},(_,k)=>`<line x1="${P}" x2="${P+iw}" y1="${T+k*ih/7}" y2="${T+k*ih/7}" stroke="rgba(143,211,255,.12)"/>`).join('')}</g>
 <g class="lay"><line x1="${P}" x2="${P+iw}" y1="${ty}" y2="${ty}" stroke="#fff" stroke-dasharray="6 5" stroke-opacity=".7"/></g>
 ${Array.from({length:M},()=>`<circle r="${L.r}" cx="0" cy="0"/>`).join('')}`;
 dots=[...ss.querySelectorAll('circle')];lays=[...ss.querySelectorAll('.lay')];
 L.look=dots.map((_,i)=>{const b=bad.has(i);return[[b?1:0,b?1:.5],[b?1:0,b?0:.9],[b||inD(L.s[3][i])?1:0,b?0:.9]]});
 textH=Math.max(...steps.map(s=>s.lastElementChild.offsetTop+s.lastElementChild.offsetHeight-s.firstElementChild.offsetTop));aim();q=qT;paint()}
const c01=x=>Math.max(0,Math.min(1,x)),soft=t=>t*t*(3-2*t);
function paint(){if(!L)return;q=Math.max(0,Math.min(2,q));const k=Math.min(1,Math.floor(q)),f=q-k,A=L.s[k],Z=L.s[k?3:1];
 dots.forEach((c,i)=>{const t=soft(c01((f-lag[i]*.7)/(1-.154))),a=A[i],z=Z[i],u=L.look[i][k],v=L.look[i][k+1],m=u[0]+(v[0]-u[0])*t;
  c.style.transform=`translate(${(a[0]+(z[0]-a[0])*t).toFixed(1)}px,${(a[1]+(z[1]-a[1])*t).toFixed(1)}px)`;
  c.style.fill=`rgb(${Math.round(143+112*m)},${Math.round(211-119*m)},${Math.round(255-117*m)})`;c.style.opacity=(u[1]+(v[1]-u[1])*t).toFixed(3)});
 lays[0].style.opacity=c01(1-Math.abs(q-1)*1.7).toFixed(3);lays[1].style.opacity=c01((q-1.45)*2).toFixed(3);
 const n=Math.round(q);if(n!==shown){shown=n;steps.forEach((s,i)=>s.classList.toggle('on',i===n))}
 /* the questions roll up like one strip: while one leaves, the next is already coming in, so the box is never empty */
 const one=innerWidth<=980;steps.forEach((s,i)=>{const d=i-q,m=Math.abs(d);
  s.style.opacity=pinned?c01(one&&d<0?1-m*2.1:1.3-m*1.55).toFixed(3):'';
  s.style.transform=pinned&&m<1?`translateY(${(d*(one?(d<0?70:textH+20):textH+34)).toFixed(1)}px)`:''})}
/* q is read from the page and followed with a short glide, so separate wheel turns run into one another */
function aim(){pinned=getComputedStyle(steps[0]).position==='sticky';
 if(pinned){const cs=getComputedStyle(box3),gap=parseFloat(cs.getPropertyValue('--gap')),top=parseFloat(getComputedStyle(stage).top);
  qT=Math.max(0,Math.min(2,(top+110-steps[0].parentElement.getBoundingClientRect().top)/gap));if(RM)qT=Math.round(qT)}
 else{let k=0;steps.forEach((s,i)=>{if(s.getBoundingClientRect().top<=innerHeight*.55)k=i});qT=k}}
function glide(ts){const dt=Math.max(8,Math.min(50,ts-qLast));qLast=ts;aim();q=RM?qT:q+(qT-q)*(1-Math.exp(-dt/150));if(Math.abs(qT-q)<.0015)q=qT;paint();
 qRaf=q!==qT?requestAnimationFrame(glide):0}
const askS=()=>{if(!qRaf){qLast=performance.now()-16;qRaf=requestAnimationFrame(glide)}};
addEventListener('scroll',askS,{passive:true});addEventListener('resize',askS);
const roSt=new ResizeObserver(drawStory);roSt.observe(stage);

/* reveal */
const ioR=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){e.target.classList.add('in');ioR.unobserve(e.target)}}),{threshold:.12});
document.querySelectorAll('.rv').forEach(el=>ioR.observe(el));

let seen=false;try{seen=sessionStorage.getItem('boot')==='1';sessionStorage.setItem('boot','1')}catch(e){}
if(RM||seen||!boot)finish();else tick();
}

/* home motions (28 Dec 2026). All off with reduced motion: the page then shows its final state. */
{
const RM=matchMedia('(prefers-reduced-motion: reduce)').matches;
const words=document.querySelector('.words'),rows=words?[...words.querySelectorAll('.wrow')]:[];
const grid=document.querySelector('#browse .cards');
/* the three phrases stand under each other in the middle of the band and do not slide */
const centre=()=>{const c=words.getBoundingClientRect(),rtl=getComputedStyle(words).direction==='rtl';
 rows.forEach(r=>{const w=r.getBoundingClientRect(),b=r.querySelector('[data-m]').getBoundingClientRect(),rest=rtl?c.right-w.width:c.left;
  r.style.transform=`translateX(${Math.round(c.left+c.width/2-(rest+b.left-w.left+b.width/2))}px)`})};
if(words){centre();addEventListener('resize',centre);addEventListener('load',centre);if(document.fonts)document.fonts.ready.then(centre);
 if(RM)words.classList.add('in');else{const io=new IntersectionObserver(es=>{if(es.some(e=>e.isIntersecting)){words.classList.add('in');io.disconnect()}},{threshold:.6});io.observe(words)}}
/* cards rise into place in reading order, once; their drawings follow */
if(grid&&!RM){grid.classList.add('mo');const cards=[...grid.querySelectorAll('.card')];
 cards.forEach(c=>{c.classList.remove('rv');if(c.classList.contains('wide'))return;let n=0;
  c.querySelectorAll('svg path,svg line,svg polyline,svg rect,svg circle').forEach(e=>{const s=e.closest('[stroke]'),f=(e.closest('[fill]')||e).getAttribute('fill');
   if(e.tagName==='circle'){e.classList.add('pp');e.style.setProperty('--n',n++)}
   else if(e.hasAttribute('transform'))e.classList.add('op');
   else if(s&&s.getAttribute('stroke')!=='none'){e.setAttribute('pathLength','1');e.classList.add('dl')}
   else if(f){e.classList.add('up');e.style.setProperty('--n',n++)}})});
 const io=new IntersectionObserver(es=>{let k=0;es.filter(e=>e.isIntersecting).forEach(e=>{e.target.style.setProperty('--d',(k++*.09).toFixed(2)+'s');e.target.classList.add('in');io.unobserve(e.target)})},{threshold:.15,rootMargin:'0px 0px -6% 0px'});
 cards.forEach(c=>io.observe(c))}
}

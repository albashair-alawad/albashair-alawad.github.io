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
const steps=[...document.querySelectorAll('.step')],how=document.getElementById('how'),scene=how.querySelector('.scene');how.classList.add('sc');
/* the scene is held under the menu; where it is taller than the screen it is first read to its end */
let navH=72,GAP=300;
function hold(){navH=nav.offsetHeight;how.style.setProperty('--nav',navH+'px');how.style.setProperty('--top',Math.min(navH,innerHeight-scene.offsetHeight)+'px');GAP=parseFloat(getComputedStyle(how).getPropertyValue('--gap'))||300}
hold();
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
function aim(){const cs=getComputedStyle(scene);pinned=cs.position==='sticky';
 if(pinned){qT=Math.max(0,Math.min(2,(parseFloat(cs.top)-how.getBoundingClientRect().top)/GAP));if(RM)qT=Math.round(qT)}
 else{let k=0;steps.forEach((s,i)=>{if(s.getBoundingClientRect().top<=innerHeight*.55)k=i});qT=k}}
function glide(ts){const dt=Math.max(8,Math.min(50,ts-qLast));qLast=ts;aim();q=RM?qT:q+(qT-q)*(1-Math.exp(-dt/110));if(Math.abs(qT-q)<.0015)q=qT;paint();
 qRaf=q!==qT?requestAnimationFrame(glide):0}
const askS=()=>{if(!qRaf){qLast=performance.now()-16;qRaf=requestAnimationFrame(glide)}};
addEventListener('scroll',askS,{passive:true});addEventListener('resize',()=>{hold();askS()});
const roSt=new ResizeObserver(drawStory);roSt.observe(stage);new ResizeObserver(()=>{hold();askS()}).observe(scene);new ResizeObserver(hold).observe(nav);
/* one push of the wheel moves one scene: opening screen, question 1, 2, 3; after that the page scrolls as usual.
   Touch scrolls freely and comes to rest on a whole question. Nothing of this runs where the device asks for less motion */
if(!RM){
let fly=0,end=0,lt=0,ld=0,touch=false,py=scrollY,down=true;const doc=document.documentElement;
const first=()=>how.getBoundingClientRect().top+scrollY-navH,stops=()=>{const t=Math.round(first()),p=Math.round(first()+navH-parseFloat(getComputedStyle(scene).top));return p>t+4?[0,t,p,p+GAP,p+2*GAP]:[0,t,t+GAP,t+2*GAP]};
const stop=()=>{if(fly){cancelAnimationFrame(fly);fly=0;doc.style.scrollBehavior=''}};
const go=to=>{stop();const from=scrollY,D=to-from,ms=Math.min(900,430+Math.abs(D)*.5),t0=performance.now();doc.style.scrollBehavior='auto';
 const run=ts=>{const p=c01((ts-t0)/ms),e=(soft(p)+1-(1-p)**3)/2;scrollTo(0,from+D*e);if(p<1)fly=requestAnimationFrame(run);else{fly=0;end=performance.now();doc.style.scrollBehavior=''}};fly=requestAnimationFrame(run)};
/* returns true when this push was turned into a move to the next scene */
const push=(d,far)=>{if(getComputedStyle(scene).position!=='sticky')return false;const y=scrollY,S=stops(),Z=S[S.length-1];
 if(d>0){const n=S.find(v=>v>y+3);if(n===undefined)return false;
  /* on short windows the rest of the opening screen is shown first */
  if(n===S[1]&&n+navH-innerHeight-y>innerHeight*.4)return false;go(n);return true}
 if(y>Z+3){if(y-far<Z){go(Z);return true}return false}
 const n=[...S].reverse().find(v=>v<y-3);if(n===undefined)return false;go(n);return true};
const wheel=e=>{if(e.ctrlKey||e.defaultPrevented||Math.abs(e.deltaX)>Math.abs(e.deltaY)||!e.deltaY)return;const now=performance.now(),d=e.deltaY*(e.deltaMode===1?33:e.deltaMode===2?innerHeight:1),m=Math.abs(d);
 /* the tail of the push that started the move: a mouse repeats the same step, a touchpad fades out */
 const same=(d>0)===down&&now-lt<100&&m<=ld+1&&now-end<(m===ld?120:900);touch=false;
 if(fly||same){e.preventDefault();lt=now;ld=m;return}
 lt=now;ld=m;down=d>0;if(push(d,m))e.preventDefault()};
let on=false;const near=new Map(),io=new IntersectionObserver(es=>{es.forEach(x=>near.set(x.target,x.isIntersecting));const v=[...near.values()].some(Boolean);if(v===on)return;on=v;
 if(v)addEventListener('wheel',wheel,{passive:false});else removeEventListener('wheel',wheel,{passive:false})},{rootMargin:'150px'});io.observe(how);io.observe(document.querySelector('.hero'));
addEventListener('keydown',e=>{const k=e.key,dn=k==='PageDown'||(k===' '&&!e.shiftKey),up=k==='PageUp'||(k===' '&&e.shiftKey);touch=false;
 if((!dn&&!up)||e.ctrlKey||e.altKey||e.metaKey||e.defaultPrevented||(k===' '&&e.target.closest('button,input,textarea,select,a,[contenteditable]'))){stop();return}
 if(fly||push(dn?1:-1,innerHeight*.87))e.preventDefault()});
addEventListener('pointerdown',stop,{passive:true});addEventListener('touchstart',()=>{touch=true;stop()},{passive:true});
addEventListener('scroll',()=>{if(!fly&&touch&&scrollY!==py)down=scrollY>py;py=scrollY},{passive:true});
addEventListener('scrollend',()=>{if(!touch||fly||!pinned)return;const S=stops().slice(-3),y=scrollY;if(y<=S[0]+3||y>=S[2]-3)return;
 const i=y>=S[1]?1:0,f=(y-S[i])/GAP;if(f*GAP<4)return;go(S[f>(down?.3:.7)?i+1:i])});
}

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

/* changing words band. Words come from the #how paragraph. Five scenes, two rounds, then it rests on the full statement. */
{
const w=document.querySelector('.words');
if(w&&!matchMedia('(prefers-reduced-motion: reduce)').matches){
const en=document.documentElement.lang==='en',T=en?{a:'Measurement',A:'that shows where the fault is',b:'Governance',B:'that establishes who owns it',c:'Evidence',C:'that holds up under assessment',d:'a scope',e:'a schedule',f:'and deliverables',g:'agreed before kickoff'}
:{a:'قياس',A:'يُظهر أين الخلل',b:'حوكمة',B:'تحدّد من يملكه',c:'أدلة',C:'تصمد أمام التقييم',d:'نطاق',e:'وجدول',f:'ومخرجات',g:'متفق عليها قبل البدء'};
/* group: [x, y (centre, share of the box), 'row'|'col', {word:size}, opacity] ; x runs with the reading direction */
const WIDE=[
 [[.5,.5,'row',{a:1,A:.6}],[.1,.24,'row',{b:.42},.3],[.9,.76,'row',{c:.42},.3]],
 [[.5,.5,'col',{b:1,B:.66}],[.14,.5,'row',{a:.5},.3],[.86,.5,'row',{c:.5},.3]],
 [[.42,.3,'row',{c:.62}],[.58,.68,'row',{C:1}],[.08,.72,'row',{a:.42},.3],[.93,.26,'row',{b:.42},.3]],
 [[.2,.5,'row',{d:.6}],[.4,.5,'row',{e:.78}],[.7,.5,'col',{f:1,g:.5}]],
 [[.165,.5,'col',{a:.86,A:.52}],[.5,.5,'col',{b:.86,B:.52}],[.835,.5,'col',{c:.86,C:.52}]]];
const TALL=[
 [[.5,.5,'col',{a:1,A:.68}],[.16,.08,'row',{b:.5},.3],[.84,.92,'row',{c:.5},.3]],
 [[.5,.5,'row',{b:.86,B:.6}],[.22,.16,'row',{a:.6},.3],[.78,.84,'row',{c:.6},.3]],
 [[.36,.3,'row',{c:.7}],[.5,.6,'row',{C:.92}]],
 [[.24,.2,'row',{d:.62}],[.72,.24,'row',{e:.76}],[.54,.52,'row',{f:1}],[.5,.84,'row',{g:.6}]],
 [[.5,.17,'row',{a:.64,A:.64}],[.5,.5,'row',{b:.64,B:.64}],[.5,.83,'row',{c:.64,C:.64}]]];
w.classList.add('kb');const x=document.createElement('div');x.className='kbx';w.append(x);const el={},W={};
Object.entries(T).forEach(([k,t])=>{const s=document.createElement('span');s.textContent=t;s.className=k===k.toLowerCase()&&k!=='g'?'k':'s';x.append(s);el[k]=s});
let U=48,B=[],plan=[],n=-1,seen=false,tm=0,left=0,hold=false;
const size=()=>{const cw=x.clientWidth,tall=innerWidth<760;U=tall?Math.min(40,cw*.105):Math.max(34,Math.min(48,innerWidth*.026))*(en?.84:1);
 w.style.setProperty('--kh',Math.round(tall?U*5.4:U*3.9)+'px');x.style.fontSize=U+'px';const H=x.clientHeight;Object.keys(el).forEach(k=>W[k]=el[k].offsetWidth);
 plan=(tall?TALL:WIDE).map(sc=>{const out={};sc.forEach(([gx,gy,dir,ws,op=1])=>{const ks=Object.keys(ws),gap=U*.26;
  let gw=dir==='row'?ks.reduce((t,k)=>t+W[k]*ws[k],0)+gap*(ks.length-1):Math.max(...ks.map(k=>W[k]*ws[k]));const z=Math.min(1,cw*.97/gw);
  const gh=dir==='row'?Math.max(...ks.map(k=>ws[k]))*U*1.5*z:ks.reduce((t,k)=>t+ws[k]*U*1.42*z,0);gw*=z;
  /* keep the group inside the box */
  const cx=Math.max(gw/2,Math.min(cw-gw/2,cw*gx)),cy=Math.max(gh/2,Math.min(H-gh/2,H*gy)),big=Math.max(...ks.map(k=>ws[k]));let px=cx-gw/2,py=cy-gh/2;
  ks.forEach(k=>{const s=ws[k]*z,ww=W[k]*s,hh=U*1.5*s;let X,Y;
   if(dir==='row'){X=px;px+=ww+gap*z;Y=cy-gh/2+(big*z-s)*U*1.03}else{X=cx-ww/2;Y=py;py+=ws[k]*U*1.42*z}
   out[k]={x:en?X:cw-X-ww,y:Y,s,o:op}})});return out})};
const put=(k,p)=>{el[k].style.transform=`translate(${p.x.toFixed(1)}px,${p.y.toFixed(1)}px) scale(${p.s.toFixed(3)})`};
const show=(i,cut)=>{const was=n<0?{}:plan[n],now=plan[i];n=i;if(cut)x.querySelectorAll('span').forEach(s=>s.style.transition='none');
 Object.keys(el).forEach(k=>{const p=now[k],e=el[k];
  if(p){if(!was[k]&&!cut){/* a new word starts small, on its own place */e.style.transition='none';put(k,{x:p.x+W[k]*p.s*.12,y:p.y+U*p.s*.3,s:p.s*.76});e.offsetWidth;e.style.transition=''}put(k,p);e.style.opacity=p.o}
  else{e.style.opacity=0;if(was[k]&&!cut){const o=was[k];put(k,{x:o.x+W[k]*o.s*.12,y:o.y+U*o.s*.1,s:o.s*.76})}}});
 if(cut){x.offsetWidth;x.querySelectorAll('span').forEach(s=>s.style.transition='')}};
const last=plan=>plan.length-1;
const next=()=>{clearTimeout(tm);if(!seen||hold)return;if(left<=0)return;left--;show((n+1)%plan.length);tm=setTimeout(next,n===last(plan)?3600:2700)};
size();show(last(plan),true);
const io=new IntersectionObserver(es=>{const v=es[es.length-1].isIntersecting;if(v===seen)return;seen=v;clearTimeout(tm);if(v){left=plan.length*2;tm=setTimeout(next,700)}else show(last(plan),true)},{threshold:.5});io.observe(x);
x.addEventListener('pointerenter',e=>{if(e.pointerType==='mouse'){hold=true;clearTimeout(tm)}});x.addEventListener('pointerleave',()=>{if(hold){hold=false;tm=setTimeout(next,900)}});
let vw=0;const re=()=>{if(vw===innerWidth)return;vw=innerWidth;size();show(Math.max(0,n),true)};addEventListener('resize',re);if(document.fonts)document.fonts.ready.then(()=>{vw=0;re()});addEventListener('load',()=>{vw=0;re()});}
}
{const Q=new URLSearchParams(location.search);
if(Q.has('p')||Q.has('t'))document.querySelectorAll('nav,header,footer,section,.words,.how-after').forEach(s=>s.setAttribute('aria-hidden','true'));
const S=ms=>new Promise(r=>setTimeout(r,ms)),st=document.getElementById('stage'),P=[...document.querySelectorAll('.step')],H=document.getElementById('how');
/* one wheel notch: the event is synthetic; when the page does not take it, scroll 100px smoothly as the browser would */
const notch=(dir,m=100)=>{const e=new WheelEvent('wheel',{deltaY:m*dir,bubbles:true,cancelable:true,clientX:innerWidth/2,clientY:innerHeight/2});(document.elementFromPoint(innerWidth/2,innerHeight/2)||document.body).dispatchEvent(e);if(!e.defaultPrevented)scrollBy({top:m*dir,behavior:'smooth'});return e.defaultPrevented};
const fit=()=>{const r=e=>e.getBoundingClientRect(),h=r(H.querySelector('.kick')),s=r(st),t=P.map(p=>+getComputedStyle(p).opacity>.9?[r(p.firstElementChild).top,r(p.lastElementChild).bottom]:null),k=t.findIndex(Boolean),nv=document.querySelector('nav').offsetHeight;
 return[Math.round(scrollY),'head '+Math.round(h.top-nv),'dots '+Math.round(s.top)+'-'+Math.round(s.bottom),'Q'+(k+1)+' '+(k<0?'':Math.round(t[k][0])+'-'+Math.round(t[k][1])),'view '+innerHeight].join(' | ')};
if(Q.has('p'))addEventListener('load',()=>setTimeout(async()=>{const out=[];const log=async(n,w=1000)=>{await S(w);out.push(n.padEnd(14)+fit())};
 await log('start',300);for(let i=1;i<=6;i++){const v=notch(1);await log('down '+i+(v?' *':''))}
 for(let i=1;i<=6;i++){const v=notch(-1);await log('up '+i+(v?' *':''))}
 stopAll();for(let i=0;i<4;i++){notch(1);await S(60)}await log('4 fast down');
 scrollTo({top:0,behavior:'instant'});await S(900);for(let i=0,m=120;m>1;m*=.86,i++){notch(1,m);await S(16)}await log('touchpad push',1300);
 scrollTo({top:0,behavior:'instant'});await S(900);document.querySelector('a[href="#how"]').click();await log('button',1500);
 const d=document.createElement('pre');d.dir='ltr';d.style.cssText='position:fixed;left:4px;top:4px;z-index:99;background:#fff;color:#000;font:12px/1.5 monospace;padding:8px;margin:0;white-space:pre-wrap;max-width:98vw';d.textContent='RESULT\n'+out.join('\n');document.body.append(d)},900));
function stopAll(){}
if(Q.has('at'))addEventListener('load',()=>setTimeout(async()=>{for(let i=0;i<+Q.get('at');i++){notch(1);await S(1000)}},1500));
/* touch: synthetic touchstart, then a free scroll that stops between two questions */
if(Q.has('t'))addEventListener('load',()=>setTimeout(async()=>{const out=[];const tch=async(n,y)=>{dispatchEvent(new Event('touchstart'));scrollTo({top:y,behavior:'smooth'});await S(2600);out.push(n+' to '+y+' -> '+fit())};
 document.querySelector('a[href="#how"]').click();await S(1800);const b=Math.round(scrollY);await tch('down half',b+150);await tch('down little',b+320);await tch('up half',b+150);await tch('up to hero',b-200);
 const d=document.createElement('pre');d.dir='ltr';d.style.cssText='position:fixed;left:4px;top:4px;z-index:99;background:#fff;color:#000;font:12px/1.5 monospace;padding:8px;margin:0;white-space:pre-wrap;max-width:98vw';d.textContent='RESULT base '+b+'\n'+out.join('\n');document.body.append(d)},900));
/* a still of one part of the page */
if(Q.has('see'))addEventListener('load',()=>setTimeout(()=>document.querySelector(Q.get('see')).scrollIntoView({block:Q.get('b')||'center',behavior:'instant'}),1200));
if(Q.has('see')||Q.has('k'))document.querySelectorAll('nav,header,footer,section,.words,.how-after').forEach(s=>s.setAttribute('aria-hidden','true'));
}
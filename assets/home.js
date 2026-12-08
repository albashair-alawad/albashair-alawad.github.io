/* الصفحة الرئيسية: المقدمة، مخطط الضبط، قصة البيانات */
{
const $=id=>document.getElementById(id);
const RM=matchMedia('(prefers-reduced-motion: reduce)').matches;
let seed=11;const rnd=()=>(seed=(seed*16807)%2147483647)/2147483647;
const gauss=()=>{let u=0;for(let k=0;k<6;k++)u+=rnd();return u-3};

/* boot console */
const lines=[
 ['<b>&gt;</b> load("records.csv")','  <em>n = 12,480</em> rows · 24 columns'],
 ['<b>&gt;</b> quality_check()','  completeness <em>97.4%</em> · duplicates <u>1.8%</u>'],
 ['<b>&gt;</b> fit(model)','  R² = <em>0.82</em> · p &lt; 0.001'],
 ['<b>&gt;</b> decide()','  <u>1 signal</u> outside control limits → <em>ready</em>']];
const out=$('out'),boot=$('boot');let li=0,started=false,timer,done=false;
const all=n=>lines.slice(0,n).map(l=>l.join('\n')).join('\n');
const finish=()=>{if(done)return;done=true;clearTimeout(timer);out.innerHTML=all(lines.length);boot.classList.add('done');start()};
const tick=()=>{if(li>=lines.length){timer=setTimeout(finish,450);return}
 out.innerHTML=all(li)+(li?'\n':'')+lines[li][0]+'<span class="caret"></span>';
 timer=setTimeout(()=>{li++;out.innerHTML=all(li)+'<span class="caret"></span>';timer=setTimeout(tick,240)},340)};
$('skip').addEventListener('click',finish);

/* nav */
const nav=$('nav');const onS=()=>nav.classList.toggle('solid',scrollY>40);addEventListener('scroll',onS,{passive:true});onS();

/* SPC hero chart (simulated) */
const N=52,mu=50,sd=4;const vals=Array.from({length:N},(_,i)=>mu+gauss()*sd*.85+(i>38?(i-38)*.3:0));
const FL=46;vals[FL]=mu+3.5*sd;const ucl=mu+3*sd,lcl=mu-3*sd;
const spc=$('spc'),box=$('spcbox'),tip=$('tip');let pos=[];
function drawSPC(anim){const W=spc.clientWidth,H=spc.clientHeight;if(!W||!H)return;const pad=W<600?12:40,T=30,B=W<600?20:96;
 const X=i=>pad+i*(W-2*pad)/(N-1),Y=v=>T+(1-(v-(mu-4.2*sd))/(8.4*sd))*(H-T-B);
 pos=vals.map((v,i)=>[X(i),Y(v)]);
 const path=pos.map((p,i)=>(i?'L':'M')+p[0].toFixed(1)+','+p[1].toFixed(1)).join('');
 const area=path+`L${X(N-1)},${H}L${X(0)},${H}Z`;
 const lbl=(y,t,c)=>W<520?'':`<text x="${pad}" y="${y-7}" fill="${c}" font-size="12.5" font-family="Hanken Grotesk" text-anchor="start" style="direction:ltr">${t}</text>`;
 const fx=pos[FL][0],fy=pos[FL][1],ty=Math.max(14,fy-58);
 spc.innerHTML=`<defs><linearGradient id="ga" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#8fd3ff" stop-opacity=".26"/><stop offset="1" stop-color="#8fd3ff" stop-opacity="0"/></linearGradient></defs>
 <rect x="${pad}" y="${Y(ucl)}" width="${W-2*pad}" height="${Y(lcl)-Y(ucl)}" fill="rgba(143,211,255,.05)"/>
 <line x1="${pad}" x2="${W-pad}" y1="${Y(ucl)}" y2="${Y(ucl)}" stroke="#ff5c8a" stroke-opacity=".55" stroke-dasharray="6 6"/>${lbl(Y(ucl),'UCL','#ff5c8a')}
 <line x1="${pad}" x2="${W-pad}" y1="${Y(mu)}" y2="${Y(mu)}" stroke="#8fd3ff" stroke-opacity=".35"/>${lbl(Y(mu),'mean','#8fd3ff')}
 <line x1="${pad}" x2="${W-pad}" y1="${Y(lcl)}" y2="${Y(lcl)}" stroke="#ff5c8a" stroke-opacity=".55" stroke-dasharray="6 6"/>${lbl(Y(lcl),'LCL','#ff5c8a')}
 <path d="${area}" fill="url(#ga)" id="sa" style="opacity:${anim?0:1};transition:opacity 1.2s 1.4s"/>
 <path d="${path}" fill="none" stroke="#8fd3ff" stroke-width="2.4" stroke-linejoin="round" id="sl" pathLength="1" style="stroke-dasharray:1;stroke-dashoffset:${anim?1:0};transition:stroke-dashoffset 2.2s cubic-bezier(.4,0,.2,1)"/>
 ${pos.map((p,i)=>i===FL?'':`<circle cx="${p[0].toFixed(1)}" cy="${p[1].toFixed(1)}" r="${W<600?2:3}" fill="#0a2540" stroke="#8fd3ff" stroke-width="1.5"/>`).join('')}
 <g id="flag" style="opacity:${anim?0:1};transition:opacity .6s 2.1s">
  <circle cx="${fx}" cy="${fy}" r="14" fill="#ff5c8a" fill-opacity=".2"><animate attributeName="r" values="9;22;9" dur="2.4s" repeatCount="indefinite"/></circle>
  <circle cx="${fx}" cy="${fy}" r="6" fill="#ff5c8a"/>
  <line x1="${fx}" y1="${fy-9}" x2="${fx}" y2="${ty+6}" stroke="#ff5c8a"/>
  <text x="${fx-6}" y="${ty}" fill="#fff" font-size="${W<600?13:15}" font-weight="600" text-anchor="start" style="direction:rtl">نقطة خارج حدود الضبط: هنا يبدأ القرار</text></g>
 <line id="cx" y1="${T}" y2="${H-B}" stroke="#fff" stroke-opacity=".25" style="display:none"/>`;
 if(anim)requestAnimationFrame(()=>requestAnimationFrame(()=>{$('sl').style.strokeDashoffset=0;$('sa').style.opacity=1;$('flag').style.opacity=1}))}
const roSPC=new ResizeObserver(()=>drawSPC(!started&&!RM));roSPC.observe(box);
box.addEventListener('pointermove',e=>{if(!pos.length)return;const r=box.getBoundingClientRect(),x=e.clientX-r.left;let k=0,d=1e9;pos.forEach((p,i)=>{const dd=Math.abs(p[0]-x);if(dd<d){d=dd;k=i}});
 const c=$('cx');c.style.display='';c.setAttribute('x1',pos[k][0]);c.setAttribute('x2',pos[k][0]);
 tip.style.left=pos[k][0]+'px';tip.style.top=pos[k][1]+'px';tip.style.opacity=1;tip.textContent=`الأسبوع ${k+1} · ${vals[k].toFixed(1)}${k===FL?' · خارج الحد':''}`});
box.addEventListener('pointerleave',()=>{tip.style.opacity=0;const c=$('cx');if(c)c.style.display='none'});

function start(){if(started)return;started=true;drawSPC(!RM);
 document.querySelectorAll('[data-n]').forEach(el=>{const n=+el.dataset.n;if(RM){el.textContent=n;return}let s=null;const st=ts=>{s??=ts;const p=Math.min((ts-s)/1100,1);el.textContent=Math.round(n*(1-(1-p)**3));if(p<1)requestAnimationFrame(st)};requestAnimationFrame(st)})}

/* story: 64 dots morph through 4 states (simulated) */
const stage=$('stage'),ss=$('ss'),slab=$('slab');const M=64;
const bad=new Set([3,11,19,27,38,45,52,60]);
const raw=Array.from({length:M},()=>[rnd(),rnd()]);
const xs=Array.from({length:M},()=>rnd()),ys=xs.map(x=>Math.max(.05,Math.min(.95,.12+.72*x+gauss()*.06)));
const caps=['<b>12,480</b> سجل · <b style="color:#ff5c8a">8</b> قيم شاذة أو ناقصة','الاكتمال <b>97.4%</b> · لكل عمود مالك','<b>R² = 0.82</b> · العلاقة دالّة إحصائياً','الإدارة <b style="color:#ff5c8a">د</b> تحت المستهدف: تدخّل الآن'];
const goal=[17,15,14,10],names=['أ','ب','ج','د'];let L=null;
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
 <g class="lay l3"><line x1="${P}" x2="${P+iw}" y1="${ty}" y2="${ty}" stroke="#fff" stroke-dasharray="6 5" stroke-opacity=".7"/><text x="${P}" y="${ty-8}" fill="#fff" font-size="13" text-anchor="end" style="direction:rtl">المستهدف</text>${names.map((t,c)=>`<text x="${P+iw-(c+.5)*gw}" y="${SH-16}" fill="${c===3?'#ff5c8a':'#a3bfd8'}" font-size="14" font-weight="600" text-anchor="middle">${SW<420?t:'الإدارة '+t}</text>`).join('')}</g>
 ${Array.from({length:M},()=>`<circle r="${L.r}" cx="0" cy="0"/>`).join('')}`;
 setState(+stage.dataset.s,true)}
function setState(s,instant){stage.dataset.s=s;slab.innerHTML=caps[s];if(!L)return;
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
if(RM||seen)finish();else tick();
}

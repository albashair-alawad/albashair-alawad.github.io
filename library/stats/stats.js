/* ============ قسم الإحصاء التطبيقي: الصفحات تأتي من C.pages، والأسئلة من C.quiz ============ */
const $=s=>document.querySelector(s);
const PG={};C.pages.forEach(p=>PG[p.id]=p);
/* ============ العناوين الحقيقية لكل صفحة (تدقيق 20 ديسمبر، UX-02) ============ */
const ID={};for(const k in SLUG)ID[SLUG[k]]=k;
const url=id=>id==="home"?BASE:BASE+SLUG[id]+"/";
function idFromPath(p){if(!p.startsWith(BASE))return null;const r=p.slice(BASE.length).replace(/index\.html$/,"").replace(/\/$/,"");return r===""?"home":(ID[r]||null);}
let NOTFOUND=null;
(function(){const h=(location.hash||"").slice(1).split("/")[0];if(h&&(h==="home"||SLUG[h]))location.replace(url(h));else if(h&&h!=="view"&&idFromPath(location.pathname)==="home")NOTFOUND=h;})();
const STN=C.pages.filter(p=>p.n).sort((a,b)=>a.n-b.n);           // المحطات الأربع عشرة بالترتيب
const STAGES=[["أ","فهم البيانات"],["ب","جمع البيانات والتقدير"],["ج","الاختبار والعلاقات"],["د","المراقبة والقراءة الناقدة"]];
const NAV=[
 {h:"ابدأ هنا"},
 {r:"start",t:"ابدأ هنا: مسار القراءة",c:"var(--accent)"},
 {r:"home",t:"الصفحة الرئيسية للقسم",c:"var(--accent)"},
 {r:"gloss",t:"المصطلحات",c:"var(--ink-3)"},
 {r:"example",t:"المثال المشترك: استبيان الموظفين",c:"var(--accent)"},
 ...STAGES.flatMap(s=>[{h:s[0]+". "+s[1]},...STN.filter(p=>p.stage===s[0]).map(p=>({r:p.id,t:p.t,c:"var(--accent)",k:String(p.n)}))]),
 {h:"طبّق واختبر"},
 {r:"quizzes",t:"اختبر فهمك: بنك الأسئلة",c:"var(--gold)",k:"Q"},
 {h:"عن القسم"},
 {r:"refs",t:"المراجع",c:"var(--ink-3)"},
 {r:"limits",t:"حدود هذا القسم",c:"var(--warn)",k:"!"}
];
$("#ndiNav").innerHTML=NAV.map(n=>n.h?`<p class="nav-h">${n.h}</p>`:`<a href="${url(n.r)}" data-r="${n.r}"><i aria-hidden="true" style="background:${n.c}"></i>${n.t}${n.k?`<small>${n.k}</small>`:""}</a>`).join("");

function head(o){
 return `<nav class="crumbs" aria-label="مسار التنقل"><a href="${url("home")}">الإحصاء التطبيقي</a>${o.crumb?` › ${o.crumb}`:""}</nav>
 <div class="page-head"><div class="badge" aria-hidden="true">${o.badge||"◆"}</div><div><h1>${o.title}</h1>${o.sub?`<p>${o.sub}</p>`:""}</div></div>`;
}

/* ============ الأسئلة ============ */
const QZ_KEY="stats-qz-v2";
let QA={};try{QA=JSON.parse(localStorage.getItem(QZ_KEY)||"{}");}catch(e){QA={};}
const saveQA=()=>{try{localStorage.setItem(QZ_KEY,JSON.stringify(QA));}catch(e){}};
const LET=["أ","ب","ج","د"];
function qCard(sid,q,i){
 const id=sid+"-"+i,ch=QA[id],done=ch!==undefined;
 return `<article class="qz-q" data-q="${id}" data-s="${sid}" data-i="${i}">
 <header><span class="qz-n">${i+1}</span><span class="qz-topic">${PG[sid].t}</span></header>
 <p class="qz-stem" id="qs-${id}">${q.s}</p>
 <div class="qz-opts" role="group" aria-labelledby="qs-${id}">${q.o.map((o,j)=>{const cls=done?(j===q.a?" ok":(j===ch?" bad":" dim")):"";
  return `<button class="qz-opt${cls}" data-j="${j}" type="button"${done?` disabled aria-pressed="${j===ch}"`:""}${done&&j===q.a?' aria-describedby="qw-'+id+'"':""}><span class="qz-l">${LET[j]}</span><span>${o}</span></button>`;}).join("")}</div>
 ${done?`<div class="qz-why ${ch===q.a?"ok":"bad"}" id="qw-${id}" role="status"><b>${ch===q.a?"إجابة صحيحة.":"الإجابة الصحيحة: "+LET[q.a]+"."}</b> ${q.w}</div>`:""}
 </article>`;
}
function qList(sid){const qs=C.quiz[sid]||[];return `<div class="qz-list">${qs.map((q,i)=>qCard(sid,q,i)).join("")}</div>`;}
function qScore(ids){let n=0,ok=0;ids.forEach(sid=>(C.quiz[sid]||[]).forEach((q,i)=>{const c=QA[sid+"-"+i];if(c!==undefined){n++;if(c===q.a)ok++;}}));return [ok,n];}
document.addEventListener("click",e=>{
 const b=e.target.closest(".qz-opt");if(!b||b.disabled)return;
 const art=b.closest(".qz-q");const sid=art.dataset.s,i=+art.dataset.i,j=+b.dataset.j;
 QA[sid+"-"+i]=j;saveQA();art.outerHTML=qCard(sid,C.quiz[sid][i],i);updScore();progress(null);
 const na=document.querySelector(`.qz-q[data-q="${sid}-${i}"] .qz-why`);if(na){na.setAttribute("tabindex","-1");na.focus({preventScroll:true});}
});
function updScore(){const el=document.getElementById("qzScore");if(!el)return;const ids=el.dataset.ids.split(",");const [ok,n]=qScore(ids);
 el.innerHTML=`<b>${ok} / ${n}</b><span>إجابات صحيحة من المجاب عنها</span>`;}

/* ============ صفحة المحطة ============ */
function station(p){
 const i=STN.indexOf(p),nx=STN[i+1],pv=STN[i-1];
 const qs=C.quiz[p.id]||[];
 return head({title:p.t,crumb:`المحطة ${p.n}`,badge:String(p.n),sub:p.sub})+
 `<div class="page-tools"><button class="copy-link" type="button" data-copy="${url(p.id)}">انسخ رابط المحطة</button><span class="copy-msg" role="status" aria-live="polite"></span></div>`+p.html+
 (qs.length?`<h2 class="h2">اختبر فهمك لهذه المحطة</h2>
 <p class="small muted">${qs.length} أسئلة. اختر إجابة لترى الشرح. تُحفظ إجاباتك في متصفحك فقط.</p>${qList(p.id)}`:"")+
 `<nav class="start-next" aria-label="مسار القراءة"><a href="${url("start")}">مسار القراءة: المحطة ${p.n} من ${STN.length}</a>${nx?`<a class="btn-start" href="${url(nx.id)}">المحطة التالية: ${nx.t}</a>`:`<a class="btn-start" href="${url("quizzes")}">انتقل إلى بنك الأسئلة</a>`}</nav>`+
 (pv?`<p class="prev-st"><a class="btn-prev" href="${url(pv.id)}">المحطة السابقة: ${pv.t}</a></p>`:"")+
 (typeof UPD!=="undefined"?`<p class="tiny muted page-updated">آخر مراجعة لهذه المحطة: ${UPD}</p>`:"");
}

/* ============ صفحات عامة ============ */
const P={};
P.start=()=>head({title:"ابدأ هنا",crumb:"ابدأ هنا",badge:"←",sub:PG.start.sub})+PG.start.html+
 `<div class="tour-cta"><button class="btn-start" type="button" data-tour-start>ابدأ الجولة التعريفية</button><span class="tiny muted">جولة قصيرة تمر على أبرز محطات المسار.</span></div>`+
 `<div class="resume" id="resumeBox" hidden></div><p class="small muted kbd-help">اختصارات لوحة المفاتيح: «/» أو Ctrl+K لفتح البحث داخل القسم، والسهم الأيسر للانتقال إلى المحطة التالية والأيمن للعودة إلى السابقة، حين لا يكون المؤشر في حقل كتابة أو جدول.</p>`+
 STAGES.map(s=>`<div class="stage">${s[0]}. ${s[1]}</div><div class="start-path">${STN.filter(p=>p.stage===s[0]).map(p=>`<a class="start-step" href="${url(p.id)}"><span class="fn">${p.n}</span><span><b>${p.t}</b><small>${p.short}</small></span></a>`).join("")}</div>`).join("")+
 (PG.start.after||"");
P.quizzes=()=>{const ids=STN.map(p=>p.id);const total=ids.reduce((a,s)=>a+(C.quiz[s]||[]).length,0);
 return head({title:"اختبر فهمك: بنك الأسئلة",crumb:"بنك الأسئلة",badge:"Q",sub:`${total} سؤالًا موزعة على المحطات الأربع عشرة. الأسئلة نفسها التي تجدها آخر كل محطة، مجموعة في مكان واحد.`})+
 `<div class="qz-head"><div><p class="small">اختر محطة لتعرض أسئلتها فقط، أو اعرضها كلها. تُحفظ إجاباتك في متصفحك، ويمكنك مسحها والبدء من جديد.</p></div>
 <div class="qz-score" id="qzScore" data-ids="${ids.join(",")}" aria-live="polite" aria-atomic="true"></div></div>
 <div class="qz-bar" id="qzBar"><button class="qz-f on" data-f="all" type="button">الكل</button>${STN.map(p=>`<button class="qz-f" data-f="${p.id}" type="button">${p.n}. ${p.t}</button>`).join("")}<button class="qz-reset" id="qzReset" type="button">مسح إجاباتي</button></div>
 ${STN.map(p=>`<section data-qs="${p.id}"><h2 class="h2">${p.n}. ${p.t}</h2>${qList(p.id)}</section>`).join("")}`;};
function quizzesAfter(){updScore();const bar=$("#qzBar");if(!bar)return;
 bar.addEventListener("click",e=>{const b=e.target.closest(".qz-f");if(!b)return;bar.querySelectorAll(".qz-f").forEach(x=>x.classList.toggle("on",x===b));
  document.querySelectorAll("[data-qs]").forEach(s=>s.hidden=b.dataset.f!=="all"&&s.dataset.qs!==b.dataset.f);});
 $("#qzReset").addEventListener("click",()=>{const k=Object.keys(QA).length;if(!k)return;if(!confirm(`ستُمسح إجاباتك المحفوظة (${k}) في هذا القسم. هل تريد المتابعة؟`))return;QA={};saveQA();route();});}

/* ============ أدوات تفاعلية ============ */
/* تنسيق الأرقام كما في نص المحطة: أرقام لاتينية ونقطة عشرية، وفاصل الآلاف للأعداد من خمس خانات فأكثر فقط (1200 و292 كما في النص، و100,000) */
const fmt=(x,d=1)=>Number(x).toLocaleString("en-US",{maximumFractionDigits:d,minimumFractionDigits:0,useGrouping:Math.abs(Number(x))>=10000});
let ssN=0;
const Z={"90":1.645,"95":1.96,"99":2.576};
function toolSS(el){
 el.innerHTML=`<div class="tool"><h4>حاسبة حجم العينة لتقدير نسبة</h4>
 <div class="row"><label>حجم المجتمع (N)<input type="number" inputmode="decimal" min="1" value="1200" data-k="N"></label>
 <label>هامش الخطأ المقبول (%)<input type="number" inputmode="decimal" min="0.5" max="20" step="0.5" value="5" data-k="e"></label>
 <label>مستوى الثقة<select data-k="c"><option value="90">90%</option><option value="95" selected>95%</option><option value="99">99%</option></select></label>
 <label>النسبة المتوقعة (%)<input type="number" inputmode="decimal" min="1" max="99" value="50" data-k="p"></label>
 <label>معدل الاستجابة المتوقع (%)<input type="number" inputmode="decimal" min="5" max="100" value="60" data-k="r"></label></div>
 <div class="out" aria-live="polite" id="ss-out-${++ssN}"></div>
 <p class="tiny muted" style="margin:8px 0 0">إذا لم تعرف النسبة المتوقعة فاترك 50%، لأنها تعطي أكبر حجم عينة وأحوط تقدير. الحاسبة للعينة العشوائية البسيطة؛ التصاميم الأخرى تحتاج تعديلًا يشرحه النص أعلاه.</p></div>`;
 const calc=()=>{const v={};el.querySelectorAll("[data-k]").forEach(i=>v[i.dataset.k]=+i.value);
  const z=Z[String(v.c)]||1.96,p=v.p/100,e=v.e/100,out=el.querySelector(".out");
  const bad={N:!(v.N>0),e:!(e>0),p:!(p>0&&p<1),r:!(v.r>0)};
  el.querySelectorAll("input[data-k]").forEach(i=>{if(bad[i.dataset.k]){i.setAttribute("aria-invalid","true");i.setAttribute("aria-describedby",out.id);}else{i.removeAttribute("aria-invalid");i.removeAttribute("aria-describedby");}});
  if(bad.N||bad.e||bad.p||bad.r){out.textContent="أدخل قيمًا صحيحة.";return;}
  const n0=z*z*p*(1-p)/(e*e),n=n0/(1+(n0-1)/v.N),nn=Math.ceil(n),inv=Math.min(v.N,Math.ceil(nn/(v.r/100)));
  el.querySelector(".out").innerHTML=`الحجم دون تصحيح المجتمع المحدود: <b>${fmt(Math.ceil(n0),0)}</b><br>بعد التصحيح لمجتمع حجمه ${fmt(v.N,0)}: <b>${fmt(nn,0)}</b> استجابة مكتملة<br>عدد من تدعوهم بمعدل استجابة ${fmt(v.r,0)}%: <b>${fmt(inv,0)}</b>${inv>=v.N?" (أي المجتمع كله تقريبًا)":""}`;};
 el.addEventListener("input",calc);calc();
}
const TESTS={
 "num-2-ind":["اختبار t لعينتين مستقلتين (Welch)","اختبار مان-ويتني (Mann-Whitney U)"],
 "num-2-pair":["اختبار t للعينات المرتبطة (المزدوجة)","اختبار ويلكوكسون لرتب الإشارات (Wilcoxon signed-rank) إذا كانت الفروق متماثلة التوزيع، أو اختبار الإشارة إذا كانت ملتوية بشدة"],
 "num-3-ind":["تحليل التباين الأحادي (ANOVA) ثم مقارنات لاحقة، أو تحليل ويلش للتباين إذا اختلفت التباينات","اختبار كروسكال-واليس (Kruskal-Wallis)"],
 "num-3-pair":["تحليل التباين للقياسات المتكررة، مع فحص الكروية (تساوي تباينات الفروق بين كل قياسين) أو تصحيحها","اختبار فريدمان (Friedman)"],
 "cat-2-ind":["اختبار كاي تربيع للاستقلال، أو اختبار الفرق بين نسبتين","اختبار فيشر الدقيق (Fisher's exact) إذا كانت التكرارات المتوقعة صغيرة"],
 "cat-2-pair":["اختبار ماكنمار (McNemar) للنتائج الثنائية، واختبار ستيوارت-ماكسويل لأكثر من فئتين","اختبار ماكنمار الدقيق إذا قل عدد الأزواج المختلفة"],
 "cat-3-ind":["اختبار كاي تربيع للاستقلال","اختبار فيشر الدقيق، أو دمج فئات له معنى دون تغيير سؤال البحث، إذا صغرت التكرارات"],
 "cat-3-pair":["اختبار كوكران Q (Cochran's Q) للنتائج الثنائية؛ ولأكثر من فئتين: قارن كل قياسين باختبار ستيوارت-ماكسويل مع تصحيح بونفيروني للمقارنات المتعددة، والاختبار الشامل للتماثل الهامشي يحتاج برنامجًا إحصائيًا","—"],
 "ord-2-ind":["اختبار مان-ويتني (Mann-Whitney U)","—"],
 "ord-2-pair":["اختبار ويلكوكسون لرتب الإشارات","اختبار الإشارة"],
 "ord-3-ind":["اختبار كروسكال-واليس","—"],
 "ord-3-pair":["اختبار فريدمان","—"],
 "rel-num":["معامل ارتباط بيرسون، والانحدار الخطي للتنبؤ","معامل سبيرمان إذا كانت العلاقة رتيبة غير خطية أو فيها قيم متطرفة"],
 "rel-ord":["معامل ارتباط سبيرمان للرتب","معامل كندال تاو (Kendall's tau) للعينات الصغيرة"],
 "rel-cat":["اختبار كاي تربيع للاستقلال، مع مقياس قوة مثل كرامر V","—"],
 "rel-mix":["هذه في الحقيقة مقارنة مجموعات: اختر «هل تختلف المجموعات؟» واجعل فئات المتغير الفئوي هي المجموعات (مثلًا اختبار t أو تحليل التباين)","—"]
};
function toolChoose(el){
 el.innerHTML=`<div class="tool"><h4>أداة اختيار الاختبار المناسب</h4>
 <div class="row"><label>ماذا تريد أن تعرف؟<select data-k="g"><option value="cmp">هل تختلف المجموعات؟</option><option value="rel">هل يرتبط متغيران؟</option></select></label>
 <label>نوع النتيجة التي تقيسها<select data-k="t"><option value="num">رقمية (مدة، مبلغ، درجة متصلة)</option><option value="ord">ترتيبية (موافق جدًا… غير موافق)</option><option value="cat">فئوية (نعم/لا، إدارة، جنس)</option><option value="mix" data-only="rel">أحدهما فئوي والآخر رقمي أو ترتيبي</option></select></label>
 <label data-w="cmp">عدد المجموعات<select data-k="k"><option value="2">مجموعتان</option><option value="3">ثلاث فأكثر</option></select></label>
 <label data-w="cmp">هل المجموعات مستقلة؟<select data-k="p"><option value="ind">مستقلة (أشخاص مختلفون)</option><option value="pair">مرتبطة (الأشخاص أنفسهم قبل وبعد)</option></select></label></div>
 <div class="out" aria-live="polite"></div>
 <p class="tiny muted" style="margin:8px 0 0">الأداة تعطي نقطة بداية لا حكمًا نهائيًا: راجع افتراضات الاختبار، وانظر إلى حجم الأثر لا إلى قيمة p وحدها.</p></div>`;
 const calc=()=>{const v={};el.querySelectorAll("[data-k]").forEach(i=>v[i.dataset.k]=i.value);
  el.querySelectorAll("[data-w]").forEach(l=>l.hidden=v.g!=="cmp");
  const tSel=el.querySelector('[data-k="t"]');tSel.querySelector("[data-only]").hidden=v.g!=="rel";if(v.g!=="rel"&&v.t==="mix"){tSel.value="num";v.t="num";}
  tSel.previousSibling.textContent=v.g==="rel"?"نوع المتغيرين":"نوع النتيجة التي تقيسها";
  const key=v.g==="rel"?"rel-"+v.t:`${v.t}-${v.k}-${v.p}`;const r=TESTS[key];
  el.querySelector(".out").innerHTML=`<b>الاختبار المقترح:</b> ${r[0]}`+(r[1]!=="—"?`<br><b>البديل إذا لم تتحقق الافتراضات:</b> ${r[1]}`:"");};
 el.addEventListener("change",calc);calc();
}

/* ============ رسوم بسيطة (SVG) ============ */
const CHARTS={
 hist:{title:"عدد أيام الغياب لكل موظف خلال العام (مثال توضيحي لـ 40 موظفًا)",bars:[["0–2",9],["3–5",14],["6–8",9],["9–11",4],["12–14",2],["15–17",1],["18+",1]]},
 box:{title:"مدة إنجاز تسعة طلبات إجازة بالأيام (مثال توضيحي)",vals:[2,3,3,4,4,5,5,6,30]},
 sampdist:{title:"كلما كبرت العينة ضاق انتشار متوسطاتها (مثال توضيحي: الانحراف المعياري في المجتمع 10)",bars:[["n = 4",5],["n = 25",2],["n = 100",1]],unit:"الخطأ المعياري"},
 scatter:{title:"سنوات الخدمة ودرجة الرضا لعشرين موظفًا (مثال توضيحي)",pts:[[1,3.1],[2,3.6],[2,2.9],[3,3.4],[4,3.0],[4,3.8],[5,3.5],[6,3.2],[6,4.0],[7,3.6],[8,3.3],[9,3.9],[10,3.5],[11,4.1],[12,3.7],[13,3.4],[14,4.2],[15,3.8],[17,4.0],[19,3.9]],line:[3.23,0.044]},
 ts:{title:"معدل الغياب الشهري (%) خلال سنتين (مثال توضيحي)",y:[3.1,3.0,3.4,3.9,3.3,3.0,4.2,4.4,3.2,3.0,2.9,3.5, 3.0,2.9,3.3,3.8,3.1,2.8,4.0,4.3,3.0,2.8,2.7,3.3]},
 pchart:{title:"نسبة السجلات المرفوضة في فحص الجودة الأسبوعي (عينة 500 سجل أسبوعيًا، مثال توضيحي)",y:[1.8,2.2,1.6,2.4,2.0,1.4,2.6,1.8,2.2,4.4,2.0,1.6],cl:2,ucl:3.88,lcl:0.12}
};
const svgText=(x,y,t,a="middle",cls="")=>`<text x="${x}" y="${y}" text-anchor="${a}" font-size="12" fill="currentColor" ${cls}>${t}</text>`;
function chartData(c){const T=(h,rows)=>`<table class="sr"><caption>بيانات الرسم: ${c.title}${c.unit?` (${c.unit})`:""}${c.cl!==undefined?`. الخط المركزي ${c.cl}، الحد الأعلى ${c.ucl}، الحد الأدنى ${c.lcl}`:""}</caption><thead><tr>${h.map(x=>`<th scope="col">${x}</th>`).join("")}</tr></thead><tbody>${rows.map(r=>`<tr><th scope="row">${r[0]}</th><td>${r[1]}</td></tr>`).join("")}</tbody></table>`;
 if(c.bars)return T(["الفئة","القيمة"],c.bars.map(b=>[b[0],b[1]]));
 if(c.vals)return T(["الترتيب","القيمة"],[...c.vals].sort((a,b)=>a-b).map((v,i)=>[i+1,v]));
 if(c.pts)return T(["سنوات الخدمة","القيمة"],c.pts.map(p=>[p[0],p[1]]));
 if(c.y)return T(["النقطة","القيمة"],c.y.map((v,i)=>[c.cl!==undefined?"أ"+(i+1):"س"+(Math.floor(i/12)+1)+"-ش"+(i%12+1),v]));
 return "";}
function drawChart(el){const c=CHARTS[el.dataset.chart];if(!c)return;const W=560,H=240,L=46,R=16,T=14,B=40;let s="";
 const ax=`<line x1="${L}" y1="${H-B}" x2="${W-R}" y2="${H-B}" stroke="currentColor" opacity=".35"/><line x1="${L}" y1="${T}" x2="${L}" y2="${H-B}" stroke="currentColor" opacity=".35"/>`;
 if(c.bars){const mx=Math.max(...c.bars.map(b=>b[1]));const bw=(W-L-R)/c.bars.length;
  c.bars.forEach((b,i)=>{const h=(H-T-B)*b[1]/mx,x=L+i*bw+bw*.15;s+=`<rect x="${x}" y="${H-B-h}" width="${bw*.7}" height="${h}" rx="4" fill="var(--accent)" opacity=".85"/>`+svgText(x+bw*.35,H-B-h-5,b[1])+svgText(x+bw*.35,H-B+16,b[0]);});
  if(c.unit)s+=svgText(L+4,T+4,c.unit,"start");}
 if(c.vals){const v=[...c.vals].sort((a,b)=>a-b),mx=32,X=x=>L+(W-L-R)*x/mx;const q=p=>{const i=(v.length-1)*p,lo=Math.floor(i),hi=Math.ceil(i);return v[lo]+(v[hi]-v[lo])*(i-lo);};
  const q1=q(.25),md=q(.5),q3=q(.75),iqr=q3-q1,hiW=Math.max(...v.filter(x=>x<=q3+1.5*iqr)),loW=Math.min(...v.filter(x=>x>=q1-1.5*iqr)),y=110;
  s+=`<line x1="${X(loW)}" y1="${y}" x2="${X(q1)}" y2="${y}" stroke="currentColor"/><line x1="${X(q3)}" y1="${y}" x2="${X(hiW)}" y2="${y}" stroke="currentColor"/>
  <rect x="${X(q1)}" y="${y-28}" width="${X(q3)-X(q1)}" height="56" fill="var(--accent)" opacity=".25" stroke="var(--accent)"/><line x1="${X(md)}" y1="${y-28}" x2="${X(md)}" y2="${y+28}" stroke="var(--accent)" stroke-width="3"/>`;
  v.filter(x=>x>hiW||x<loW).forEach(o=>{s+=`<circle cx="${X(o)}" cy="${y}" r="5" fill="var(--bad)"/>`+svgText(X(o),y-12,"قيمة متطرفة: "+o);});
  [0,5,10,15,20,25,30].forEach(t=>{s+=svgText(X(t),H-B+16,t);});s+=`<line x1="${L}" y1="${H-B}" x2="${W-R}" y2="${H-B}" stroke="currentColor" opacity=".35"/>`;
  s+=svgText(X(md),y+46,"الوسيط "+md);el.innerHTML=`<figure class="chart"><svg viewBox="0 0 ${W} ${H}" role="img" aria-label="${c.title}" style="color:var(--ink-2)">${s}</svg><figcaption>${c.title}</figcaption>${chartData(c)}</figure>`;return;}
 if(c.pts){const X=x=>L+(W-L-R)*x/20,Y=y=>H-B-(H-T-B)*(y-2.5)/2;
  c.pts.forEach(p=>{s+=`<circle cx="${X(p[0])}" cy="${Y(p[1])}" r="4.5" fill="var(--accent)" opacity=".8"/>`;});
  const [a,b]=c.line;s+=`<line x1="${X(1)}" y1="${Y(a+b)}" x2="${X(19)}" y2="${Y(a+19*b)}" stroke="var(--gold)" stroke-width="2.5"/>`;
  [0,5,10,15,20].forEach(t=>{s+=svgText(X(t),H-B+16,t);});[3,3.5,4,4.5].forEach(t=>{s+=svgText(L-8,Y(t)+4,t,"end");});
  s+=svgText((L+W-R)/2,H-6,"سنوات الخدمة")+ax;}
 if(c.y){const n=c.y.length,lo=0,hi=c.ucl?5:5,X=i=>L+(W-L-R)*i/(n-1),Y=y=>H-B-(H-T-B)*(y-lo)/(hi-lo);
  if(c.cl!==undefined){[["cl","الخط المركزي",c.cl,"var(--ink-3)"],["ucl","الحد الأعلى",c.ucl,"var(--bad)"],["lcl","الحد الأدنى",c.lcl,"var(--bad)"]].forEach(l=>{s+=`<line x1="${L}" y1="${Y(l[2])}" x2="${W-R}" y2="${Y(l[2])}" stroke="${l[3]}" stroke-dasharray="5 4"/>`+svgText(W-R-2,Y(l[2])-4,l[1]+" "+l[2]+"%","end");});}
  s+=`<polyline fill="none" stroke="var(--accent)" stroke-width="2.5" points="${c.y.map((v,i)=>X(i)+","+Y(v)).join(" ")}"/>`;
  c.y.forEach((v,i)=>{const out=c.ucl&&(v>c.ucl||v<c.lcl);s+=`<circle cx="${X(i)}" cy="${Y(v)}" r="${out?6:3.5}" fill="${out?"var(--bad)":"var(--accent)"}"/>`;});
  for(let i=0;i<n;i+=c.cl!==undefined?1:3)s+=svgText(X(i),H-B+16,c.cl!==undefined?"أ"+(i+1):"س"+(Math.floor(i/12)+1)+"-ش"+(i%12+1));
  [0,1,2,3,4,5].forEach(t=>{s+=svgText(L-8,Y(t)+4,t,"end");});s+=ax;}
 el.innerHTML=`<figure class="chart"><svg viewBox="0 0 ${W} ${H}" role="img" aria-label="${c.title}" style="color:var(--ink-2)">${s}</svg><figcaption>${c.title}</figcaption>${chartData(c)}</figure>`;
}

/* ============ التوجيه ============ */
function route(){
 const r=idFromPath(location.pathname)||"home";
 const p=PG[r];let html;
 if(NOTFOUND)html=notFound();
 else if(p&&p.n)html=station(p);
 else if(P[r])html=P[r]();
 else if(p)html=head({title:p.title||p.t,crumb:p.t,badge:p.badge||"◆",sub:p.sub})+p.html+(typeof UPD!=="undefined"?`<p class="tiny muted page-updated">آخر مراجعة لهذه الصفحة: ${UPD}</p>`:"");
 else html=head({title:PG.home.title,badge:"إ",sub:PG.home.sub})+PG.home.html;
 $("#view").innerHTML=html;
 const key=PG[r]||P[r]?r:"home";
 document.querySelectorAll("#ndiNav a").forEach(a=>{const on=a.dataset.r===key&&!NOTFOUND;a.classList.toggle("active",on);if(on)a.setAttribute("aria-current","page");else a.removeAttribute("aria-current");});
 if(key==="gloss"||key==="refs")listFilter(key);
 progress(PG[r]&&PG[r].n?r:null);
 const act=document.querySelector("#ndiNav a.active");const nm=act?act.textContent.replace(/(\d+|Q|!)$/,""):"الإحصاء التطبيقي";
 $("#topTitle").textContent=nm;document.title=(key!=="home"?nm+" · ":"")+"الإحصاء التطبيقي | المكتبة المعرفية — البشير العوض";
 document.querySelectorAll("#view [data-chart]").forEach(drawChart);
 document.querySelectorAll('#view [data-tool="ss"]').forEach(toolSS);
 document.querySelectorAll('#view [data-tool="choose"]').forEach(toolChoose);
 if(key==="quizzes")quizzesAfter();
 closeRail();
}
let TOURNAV=false;
function count(){if(TOURNAV)return;try{if(window.goatcounter&&window.goatcounter.count)window.goatcounter.count({path:location.pathname,title:document.title});}catch(e){}}
try{history.scrollRestoration="manual";}catch(e){}
function go(id,opt){opt=opt||{};NOTFOUND=null;const u=url(id),hu=u+(opt.hash||"");
 if(location.pathname!==u||location.hash!==(opt.hash||"")){if(TOURNAV)history.replaceState({y:0},"",hu);else{history.replaceState({y:scrollY},"");history.pushState({y:0},"",hu);}}
 route();count();if(opt.hash&&toHash())return;window.scrollTo(0,0);
 if(!opt.nofocus){const h=document.querySelector("#view h1");if(h){h.setAttribute("tabindex","-1");h.focus({preventScroll:true});}}}
addEventListener("popstate",e=>{NOTFOUND=null;route();window.scrollTo(0,(e.state&&e.state.y)||0);count();});
addEventListener("pagehide",()=>{try{history.replaceState({y:scrollY},"");}catch(e){}});
document.addEventListener("click",e=>{if(e.defaultPrevented||e.button!==0||e.metaKey||e.ctrlKey||e.shiftKey||e.altKey)return;
 const a=e.target.closest("a[href]");if(!a||a.target||a.hasAttribute("download"))return;
 const u=new URL(a.href,location.href);if(u.origin!==location.origin)return;const id=idFromPath(u.pathname);if(id===null)return;
 if(u.hash&&u.pathname===location.pathname)return;e.preventDefault();go(id,{hash:u.hash});});
function toHash(){const h=decodeURIComponent((location.hash||"").slice(1));const el=h&&document.getElementById(h);if(!el)return false;el.setAttribute("tabindex","-1");el.scrollIntoView({block:"center"});el.focus({preventScroll:true});return true;}
if(location.hash)addEventListener("load",()=>toHash());
let scrim=null;
function closeRail(back){const r=$("#rail"),open=r.classList.contains("open");r.classList.remove("open");$("#menuBtn").setAttribute("aria-expanded","false");if(scrim){scrim.remove();scrim=null;}if(open&&back===true)$("#menuBtn").focus();}
$("#menuBtn").onclick=()=>{if($("#rail").classList.contains("open")){closeRail(true);return;}$("#rail").classList.add("open");$("#menuBtn").setAttribute("aria-expanded","true");scrim=document.createElement("div");scrim.className="scrim";scrim.onclick=()=>closeRail(true);document.body.appendChild(scrim);
 setTimeout(()=>{const f=$("#libSearch")||document.querySelector("#ndiNav a");if(f)f.focus();},60);};
document.addEventListener("keydown",e=>{if(e.key==="Escape"&&$("#rail").classList.contains("open")&&tourI<0)closeRail(true);});
/* ============ UX-07: البحث داخل القسم، وفلتر المسرد والمراجع ============ */
const AR=t=>t.replace(/[\u064B-\u0652\u0670\u0640]/g,"").replace(/[أإآٱ]/g,"ا").replace(/ى/g,"ي").replace(/ة/g,"ه").toLowerCase();
let SIDX=null;
function sIndex(){if(SIDX)return SIDX;const d=document.createElement("div");
 SIDX=C.pages.map(p=>{d.innerHTML=p.html;const txt=(d.textContent||"").replace(/\s+/g," ").trim();return {id:p.id,t:p.id==="home"?(p.title||p.t):p.t,n:p.n,txt,ntxt:AR(txt),nt:AR(p.id==="home"?(p.title||p.t):p.t)};});
 SIDX.push({id:"quizzes",t:"اختبر فهمك: بنك الأسئلة",txt:"",ntxt:"",nt:AR("اختبر فهمك: بنك الأسئلة")});return SIDX;}
const esc=t=>t.replace(/[&<>"]/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]));
function snip(it,q){const i=it.ntxt.indexOf(q);if(i<0)return "";const a=Math.max(0,i-60),b=Math.min(it.txt.length,i+q.length+80);
 const pre=esc(it.txt.slice(a,i)),hit=esc(it.txt.slice(i,i+q.length)),post=esc(it.txt.slice(i+q.length,b));return (a?"…":"")+pre+"<mark>"+hit+"</mark>"+post+(b<it.txt.length?"…":"");}
function doSearch(v){const out=$("#libSearchOut");if(!out)return;const q=AR(v.trim());if(q.length<2){out.innerHTML="";return;}
 const ws=q.split(/\s+/).filter(w=>w.length>1);const res=[];sIndex().forEach(it=>{let sc=0,c=0,k=-1;while((k=it.ntxt.indexOf(q,k+1))>-1&&c<99)c++;if(it.nt.includes(q))sc+=100;sc+=c*10;
  if(ws.length>1&&ws.every(w=>it.nt.includes(w)||it.ntxt.includes(w))){ws.forEach(w=>{let j=-1,m=0;while((j=it.ntxt.indexOf(w,j+1))>-1&&m<99)m++;sc+=m;if(it.nt.includes(w))sc+=20;});if(!c){const j=ws.map(w=>it.ntxt.indexOf(w)).filter(x=>x>-1);c=j.length?1:0;}}
  if(sc)res.push([sc,c,it]);});
 res.sort((a,b)=>b[0]-a[0]);
 out.innerHTML=`<p class="search-n">${res.length?`${res.length} صفحة فيها «${esc(v.trim())}»`:`لا نتائج لـ«${esc(v.trim())}» في هذا القسم`}</p>`+
  res.slice(0,15).map(([sc,c,it])=>`<a href="${url(it.id)}"><b>${it.n?it.n+". ":""}${esc(it.t)}</b>${c?`<small>${snip(it,it.ntxt.includes(q)?q:(ws.find(w=>it.ntxt.includes(w))||q))}</small>`:""}</a>`).join("");}
(function(){const i=$("#libSearch");if(!i)return;let t=null;i.addEventListener("input",()=>{clearTimeout(t);t=setTimeout(()=>doSearch(i.value),150);});
 i.addEventListener("keydown",e=>{if(e.key==="Enter"){const a=document.querySelector("#libSearchOut a");if(a){e.preventDefault();a.click();}}});})();
function listFilter(key){const v=$("#view");const tg=key==="gloss"?v.querySelector("table"):null;const items=key==="gloss"?[...v.querySelectorAll("table tbody tr")]:[...v.querySelectorAll("ol.srcs>li,ul.srcs>li")];
 if(!items.length)return;const first=key==="gloss"?tg.closest(".tbl-wrap")||tg:items[0].parentElement;
 const lab=key==="gloss"?"صفِّ المصطلحات بكلمة":"صفِّ المراجع بكلمة";
 first.insertAdjacentHTML("beforebegin",`<input type="search" class="list-filter" aria-label="${lab}" placeholder="${lab}"><p class="filter-n" aria-live="polite"></p>`);
 const inp=first.previousElementSibling.previousElementSibling,n=first.previousElementSibling;
 inp.addEventListener("input",()=>{const q=AR(inp.value.trim());let k=0;items.forEach(r=>{const on=!q||AR(r.textContent).includes(q);r.hidden=!on;if(on)k++;});
  if(key==="refs")v.querySelectorAll("ol.srcs,ul.srcs").forEach(l=>{const h=l.previousElementSibling;const any=[...l.children].some(x=>!x.hidden);if(h&&/^H[23]$/.test(h.tagName))h.hidden=!any;});
  n.textContent=q?`${k} من ${items.length}`:"";});}
function notFound(){return head({title:"الصفحة غير موجودة",badge:"؟",sub:`لا توجد في هذا القسم صفحة باسم «${esc(NOTFOUND)}». ربما تغير الرابط أو كُتب خطأً.`})+
 `<p>يمكنك أن تبدأ من <a href="${url("start")}">مسار القراءة</a>، أو تعود إلى <a href="${url("home")}">الصفحة الرئيسية للقسم</a>، أو تبحث من خانة البحث في القائمة.</p>`;}

/* ============ الجولة التعريفية: المحرك نفسه المستخدم في قسم الحوكمة، بمحطات هذا القسم ============ */
const TOUR_KEY="stats-tour-v1";
const TOUR_STOPS=["why","eda","sampling","tests","spc","quizzes"];
const TOUR=[{r:"start",sel:".start-path",eb:"جولة تعريفية · ابدأ هنا",t:"ابدأ هنا: مسار القراءة",x:PG.start.sub}]
 .concat(TOUR_STOPS.map((id,i)=>{const p=PG[id];return {r:id,sel:".page-head",eb:`جولة تعريفية · ${i+1} من ${TOUR_STOPS.length}`+(p&&p.n?` · المحطة ${p.n} من ${STN.length}`:""),t:p?p.t:"اختبر فهمك: بنك الأسئلة",x:p&&p.n?p.short:"الأسئلة التي تجدها آخر كل محطة، مجموعة في مكان واحد مع عدّاد لإجاباتك الصحيحة."};}));
let tourI=-1,tourEl=null,tourPrevFocus=null;
function tourSeen(){try{localStorage.setItem(TOUR_KEY,"1");}catch(e){}}
function tourStart(){tourPrevFocus=document.activeElement;closeRail();
 document.querySelectorAll("body > *").forEach(x=>{if(x!==tourEl)x.inert=true;});document.documentElement.style.overflow="hidden";
 if(!tourEl){tourEl=document.createElement("div");tourEl.className="tour-layer";tourEl.innerHTML=`<div class="tour-shade"></div><div class="tour-hole"></div>
 <div class="tour-card" role="dialog" aria-modal="true" aria-labelledby="tourT"><button class="tour-x" type="button" data-t="x" aria-label="إغلاق الجولة">✕</button>
 <div class="tour-eyebrow" id="tourE"></div><h3 id="tourT"></h3><p id="tourX"></p><div class="tour-bar" role="progressbar" aria-label="تقدم الجولة" aria-valuemin="0" id="tourBar"><i id="tourB" aria-hidden="true"></i></div>
 <div class="tour-foot"><span class="tour-n" id="tourN"></span><button class="tb skip" type="button" data-t="skip">تخطي الجولة</button><button class="tb" type="button" data-t="prev">السابق</button><button class="tb primary" type="button" data-t="next">التالي</button></div></div>`;
  tourEl.addEventListener("click",e=>{const b=e.target.closest("[data-t]");if(!b)return;const a=b.dataset.t;if(a==="next")tourGo(tourI+1);else if(a==="prev")tourGo(tourI-1);else tourEnd(false);});}
 document.body.appendChild(tourEl);tourEl.inert=false;tourGo(0);}
function tourGo(i){if(i<0)return;if(i>=TOUR.length){tourEnd(true);return;}
 tourI=i;const st=TOUR[i];const done=()=>setTimeout(()=>tourShow(st),70);
 if(location.pathname!==url(st.r)){TOURNAV=true;go(st.r,{nofocus:true});TOURNAV=false;}done();}
function tourShow(st){if(!tourEl)return;const n=TOUR.length-1,i=tourI;
 $("#tourE").textContent=st.eb;$("#tourT").textContent=st.t;$("#tourX").textContent=st.x;
 $("#tourB").style.width=(i/n*100)+"%";const pb=$("#tourBar");pb.setAttribute("aria-valuemax",n);pb.setAttribute("aria-valuenow",i);$("#tourN").textContent=i?`${i} من ${n}`:"";
 const prev=tourEl.querySelector('[data-t="prev"]'),next=tourEl.querySelector('[data-t="next"]');
 prev.disabled=i===0;next.textContent=i===n?"إنهاء الجولة":(i===0?"ابدأ":"التالي");
 const tg=document.querySelector("#view "+st.sel);
 if(tg){const r=tg.getBoundingClientRect(),top=r.top+scrollY-96;const fit=r.height<innerHeight-300;window.scrollTo({top:Math.max(0,fit?top-(innerHeight-300-r.height)/2:top),behavior:"instant"});}
 tourPlace();next.focus({preventScroll:true});}
function tourPlace(){if(!tourEl||tourI<0)return;const st=TOUR[tourI];const tg=document.querySelector("#view "+st.sel);
 const hole=tourEl.querySelector(".tour-hole"),card=tourEl.querySelector(".tour-card");const vw=innerWidth,vh=innerHeight,pad=8;
 if(!tg){hole.classList.add("none");hole.removeAttribute("style");card.style.top=Math.max(12,(vh-card.offsetHeight)/2)+"px";card.style.left=Math.max(12,(vw-card.offsetWidth)/2)+"px";return;}
 hole.classList.remove("none");const r=tg.getBoundingClientRect();const top=Math.max(4,r.top-pad),bot=Math.min(vh-4,r.bottom+pad);
 hole.style.top=top+"px";hole.style.left=Math.max(4,r.left-pad)+"px";hole.style.width=(Math.min(vw-4,r.right+pad)-Math.max(4,r.left-pad))+"px";hole.style.height=Math.max(0,bot-top)+"px";
 if(vw<=640)return;const ch=card.offsetHeight,cw=card.offsetWidth;let y=bot+12,x=r.right-cw;
 if(y+ch>vh-12){y=top-ch-12;if(y<12){const side=vw-r.right-pad-16>=cw?Math.min(vw-cw-12,r.right+pad+16):(r.left-pad-16>=cw?r.left-pad-16-cw:null);
  if(side!==null){x=side;y=Math.min(Math.max(12,top),vh-ch-12);}else y=Math.max(12,vh-ch-12);}}
 x=Math.min(Math.max(12,x),vw-cw-12);card.style.top=y+"px";card.style.left=x+"px";}
function tourEnd(finished){if(!tourEl)return;tourSeen();tourEl.remove();tourI=-1;
 document.querySelectorAll("body > *").forEach(x=>{x.inert=false;});document.documentElement.style.overflow="";if(finished&&location.pathname!==url("start"))go("start");
 if(tourPrevFocus&&tourPrevFocus.focus&&document.contains(tourPrevFocus))tourPrevFocus.focus({preventScroll:true});}
addEventListener("resize",tourPlace);addEventListener("scroll",tourPlace,{passive:true});
document.addEventListener("keydown",e=>{if(tourI<0)return;
 if(e.key==="Escape"){e.preventDefault();tourEnd(false);}else if(e.key==="ArrowLeft"){e.preventDefault();tourGo(tourI+1);}else if(e.key==="ArrowRight"){e.preventDefault();tourGo(tourI-1);}
 else if(e.key==="Tab"){const f=[...tourEl.querySelectorAll("button:not(:disabled)")];const k=f.indexOf(document.activeElement);e.preventDefault();f[(k+(e.shiftKey?-1:1)+f.length)%f.length].focus();}},true);
document.addEventListener("click",e=>{if(e.target.closest("[data-tour-start]")){e.preventDefault();tourStart();}});
(function(){let seen=false;try{seen=!!localStorage.getItem(TOUR_KEY);}catch(e){seen=true;}
 const h=idFromPath(location.pathname);if(!seen&&(h==="home"||h==="start"))setTimeout(()=>{if(tourI<0)tourStart();},900);})();

route();
if(history.state&&history.state.y)setTimeout(()=>window.scrollTo(0,history.state.y),0);

/* ============ UX-23 وUX-30: التقدم والاستئناف ونسخ الرابط والاختصارات ============ */
function progress(cur){const LAST_KEY=QZ_KEY.replace("-qz-","-last-");if(cur){try{localStorage.setItem(LAST_KEY,cur);}catch(e){}}
 const done=STN.filter(p=>{const qs=C.quiz[p.id]||[];return qs.length&&qs.every((q,i)=>QA[p.id+"-"+i]!==undefined);}).map(p=>p.id);
 if(!document.getElementById("navDoneLbl")){const sp=document.createElement("span");sp.id="navDoneLbl";sp.className="sr";sp.textContent="أسئلة المحطة مكتملة";$("#ndiNav").appendChild(sp);}
 document.querySelectorAll("#ndiNav a[data-r]").forEach(a=>{const d=done.includes(a.dataset.r);a.classList.toggle("done",d);if(d)a.setAttribute("aria-describedby","navDoneLbl");else a.removeAttribute("aria-describedby");});
 const box=document.getElementById("resumeBox");if(!box)return;let last=null;try{last=localStorage.getItem(LAST_KEY);}catch(e){}
 const lp=last&&PG[last]&&PG[last].n?PG[last]:null;if(!lp&&!done.length){box.hidden=true;return;}
 box.hidden=false;box.innerHTML=(lp?`<p>آخر محطة فتحتها: <a href="${url(lp.id)}">المحطة ${lp.n}: ${lp.t}</a></p>`:"")+`<p class="small muted">أكملت أسئلة ${done.length} من ${STN.length} محطة في هذا المتصفح.</p>`;}
document.addEventListener("click",e=>{const b=e.target.closest("[data-copy]");if(!b)return;const u=location.origin+b.dataset.copy,m=b.parentElement.querySelector(".copy-msg");
 const ok=()=>{if(m)m.textContent="نُسخ رابط المحطة.";},fb=()=>{if(m)m.textContent="انسخ الرابط من شريط العنوان: "+u;};
 try{navigator.clipboard.writeText(u).then(ok,fb);}catch(err){fb();}});
document.addEventListener("keydown",e=>{if(tourI>=0||e.altKey||e.metaKey)return;const t=e.target,typing=t.closest&&t.closest("input,textarea,select,[contenteditable],.tbl-wrap,[role=region]");
 if((e.key==="/"&&!typing&&!e.ctrlKey)||((e.ctrlKey)&&(e.key==="k"||e.key==="K"))){const i=$("#libSearch");if(!i)return;e.preventDefault();if(getComputedStyle($("#rail")).visibility==="hidden")$("#menuBtn").click();i.focus();return;}
 if(typing||e.ctrlKey||e.shiftKey||(e.key!=="ArrowLeft"&&e.key!=="ArrowRight"))return;
 const cur=STN.find(p=>url(p.id)===location.pathname);if(!cur)return;const k=STN.indexOf(cur)+(e.key==="ArrowLeft"?1:-1);
 if(STN[k]){e.preventDefault();go(STN[k].id);}});

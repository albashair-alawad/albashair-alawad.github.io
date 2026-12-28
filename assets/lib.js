/* المكتبة المعرفية: شريط الموضع، وفهرس الصفحة، والبحث في المكتبة كلها (28 ديسمبر 2026).
   المصدر: library-nav-src/lib.src.js، ويُبنى بـ build.js. لا يُعدَّل هذا الملف يدويًا. */
(function (root) {
"use strict";
const D = {"v":"4d4037ba0e","sec":{"gov":{"t":"إدارة وحوكمة البيانات","sh":"الحوكمة","u":"/library/governance/"},"stats":{"t":"الإحصاء التطبيقي","sh":"الإحصاء","u":"/library/stats/"},"bi":{"t":"ذكاء الأعمال","u":"/library/bi/"}},"dom":["dg","mcm","dq","rmd","dam","do","dsi","dcm","bia","dvr","od","foi","dc","pdp"],"pages":{"/library/stats/start/":{"s":"stats","t":"ابدأ هنا: مسار القراءة","rail":1,"nx":["/library/stats/why-statistics/","لماذا الإحصاء لمن يعمل بالبيانات؟"]},"/library/stats/example/":{"s":"stats","t":"المثال المشترك: استبيان الموظفين","rail":1},"/library/stats/glossary/":{"s":"stats","t":"المصطلحات","rail":1,"gloss":1},"/library/stats/references/":{"s":"stats","t":"المراجع","rail":1},"/library/stats/limits/":{"s":"stats","t":"حدود هذا القسم","rail":1},"/library/stats/quizzes/":{"s":"stats","t":"اختبر فهمك: بنك الأسئلة","rail":1,"long":1},"/library/stats/why-statistics/":{"s":"stats","t":"لماذا الإحصاء لمن يعمل بالبيانات؟","rail":1,"n":1,"of":14,"w":"المحطة","pv":["/library/stats/start/","ابدأ هنا"],"nx":["/library/stats/measurement-levels/","أنواع البيانات ومستويات القياس"]},"/library/stats/measurement-levels/":{"s":"stats","t":"أنواع البيانات ومستويات القياس","rail":1,"n":2,"of":14,"w":"المحطة","pv":["/library/stats/why-statistics/","لماذا الإحصاء لمن يعمل بالبيانات؟"],"nx":["/library/stats/descriptive-statistics/","الإحصاء الوصفي: المركز والانتشار"]},"/library/stats/descriptive-statistics/":{"s":"stats","t":"الإحصاء الوصفي: المركز والانتشار","rail":1,"n":3,"of":14,"w":"المحطة","pv":["/library/stats/measurement-levels/","أنواع البيانات ومستويات القياس"],"nx":["/library/stats/exploratory-analysis/","استكشاف البيانات وفحص جودتها"]},"/library/stats/exploratory-analysis/":{"s":"stats","t":"استكشاف البيانات وفحص جودتها","rail":1,"n":4,"of":14,"w":"المحطة","pv":["/library/stats/descriptive-statistics/","الإحصاء الوصفي: المركز والانتشار"],"nx":["/library/stats/probability/","الاحتمال والتوزيعات الأساسية"]},"/library/stats/probability/":{"s":"stats","t":"الاحتمال والتوزيعات الأساسية","rail":1,"n":5,"of":14,"w":"المحطة","pv":["/library/stats/exploratory-analysis/","استكشاف البيانات وفحص جودتها"],"nx":["/library/stats/sampling/","العينات وحجمها"]},"/library/stats/sampling/":{"s":"stats","t":"العينات وحجمها","rail":1,"n":6,"of":14,"w":"المحطة","pv":["/library/stats/probability/","الاحتمال والتوزيعات الأساسية"],"nx":["/library/stats/survey-design/","تصميم الاستبيان"]},"/library/stats/survey-design/":{"s":"stats","t":"تصميم الاستبيان","rail":1,"n":7,"of":14,"w":"المحطة","pv":["/library/stats/sampling/","العينات وحجمها"],"nx":["/library/stats/validity-reliability/","الصدق والثبات"]},"/library/stats/validity-reliability/":{"s":"stats","t":"الصدق والثبات","rail":1,"n":8,"of":14,"w":"المحطة","pv":["/library/stats/survey-design/","تصميم الاستبيان"],"nx":["/library/stats/confidence-intervals/","فترات الثقة"]},"/library/stats/confidence-intervals/":{"s":"stats","t":"فترات الثقة","rail":1,"n":9,"of":14,"w":"المحطة","pv":["/library/stats/validity-reliability/","الصدق والثبات"],"nx":["/library/stats/p-value/","اختبار الفرضيات وقيمة p"]},"/library/stats/p-value/":{"s":"stats","t":"اختبار الفرضيات وقيمة p","rail":1,"n":10,"of":14,"w":"المحطة","pv":["/library/stats/confidence-intervals/","فترات الثقة"],"nx":["/library/stats/choosing-tests/","اختيار الاختبار المناسب"]},"/library/stats/choosing-tests/":{"s":"stats","t":"اختيار الاختبار المناسب","rail":1,"n":11,"of":14,"w":"المحطة","pv":["/library/stats/p-value/","اختبار الفرضيات وقيمة p"],"nx":["/library/stats/regression/","الارتباط والانحدار"]},"/library/stats/regression/":{"s":"stats","t":"الارتباط والانحدار","rail":1,"n":12,"of":14,"w":"المحطة","pv":["/library/stats/choosing-tests/","اختيار الاختبار المناسب"],"nx":["/library/stats/time-series/","السلاسل الزمنية والاتجاهات"]},"/library/stats/time-series/":{"s":"stats","t":"السلاسل الزمنية والاتجاهات","rail":1,"n":13,"of":14,"w":"المحطة","pv":["/library/stats/regression/","الارتباط والانحدار"],"nx":["/library/stats/quality-control/","ضبط الجودة الإحصائي والقراءة الناقدة"]},"/library/stats/quality-control/":{"s":"stats","t":"ضبط الجودة الإحصائي والقراءة الناقدة","rail":1,"n":14,"of":14,"w":"المحطة","pv":["/library/stats/time-series/","السلاسل الزمنية والاتجاهات"],"nx":["/library/stats/quizzes/","بنك الأسئلة"]},"/library/stats/":{"s":"stats","t":"الصفحة الرئيسية للقسم","rail":1,"home":1},"/library/bi/start/":{"s":"bi","t":"ابدأ هنا: مسار القراءة","rail":1,"nx":["/library/bi/what-is-bi/","ما ذكاء الأعمال، وأنواع التحليلات"]},"/library/bi/example/":{"s":"bi","t":"المثال المشترك: لوحة دوران الموظفين","rail":1},"/library/bi/glossary/":{"s":"bi","t":"المصطلحات","rail":1,"gloss":1},"/library/bi/references/":{"s":"bi","t":"المراجع","rail":1},"/library/bi/limits/":{"s":"bi","t":"حدود هذا القسم","rail":1},"/library/bi/quizzes/":{"s":"bi","t":"اختبر فهمك: بنك الأسئلة","rail":1,"long":1},"/library/bi/what-is-bi/":{"s":"bi","t":"ما ذكاء الأعمال، وأنواع التحليلات","rail":1,"n":1,"of":12,"w":"المحطة","pv":["/library/bi/start/","ابدأ هنا"],"nx":["/library/bi/requirements/","من سؤال العمل إلى المتطلب"]},"/library/bi/requirements/":{"s":"bi","t":"من سؤال العمل إلى المتطلب","rail":1,"n":2,"of":12,"w":"المحطة","pv":["/library/bi/what-is-bi/","ما ذكاء الأعمال، وأنواع التحليلات"],"nx":["/library/bi/data-preparation/","مصادر البيانات وتجهيزها"]},"/library/bi/data-preparation/":{"s":"bi","t":"مصادر البيانات وتجهيزها","rail":1,"n":3,"of":12,"w":"المحطة","pv":["/library/bi/requirements/","من سؤال العمل إلى المتطلب"],"nx":["/library/bi/star-schema/","النمذجة البُعدية: الحقائق والأبعاد ومخطط النجمة"]},"/library/bi/star-schema/":{"s":"bi","t":"النمذجة البُعدية: الحقائق والأبعاد ومخطط النجمة","rail":1,"n":4,"of":12,"w":"المحطة","pv":["/library/bi/data-preparation/","مصادر البيانات وتجهيزها"],"nx":["/library/bi/advanced-dimensions/","الأبعاد المتقدمة: التغير البطيء والهرميات وبُعد التاريخ"]},"/library/bi/advanced-dimensions/":{"s":"bi","t":"الأبعاد المتقدمة: التغير البطيء والهرميات وبُعد التاريخ","rail":1,"n":5,"of":12,"w":"المحطة","pv":["/library/bi/star-schema/","النمذجة البُعدية: الحقائق والأبعاد ومخطط النجمة"],"nx":["/library/bi/measures/","المقاييس: ما يُجمع وما لا يُجمع"]},"/library/bi/measures/":{"s":"bi","t":"المقاييس: ما يُجمع وما لا يُجمع","rail":1,"n":6,"of":12,"w":"المحطة","pv":["/library/bi/advanced-dimensions/","الأبعاد المتقدمة: التغير البطيء والهرميات وبُعد التاريخ"],"nx":["/library/bi/kpi-design/","تصميم مؤشرات الأداء"]},"/library/bi/kpi-design/":{"s":"bi","t":"تصميم مؤشرات الأداء","rail":1,"n":7,"of":12,"w":"المحطة","pv":["/library/bi/measures/","المقاييس: ما يُجمع وما لا يُجمع"],"nx":["/library/bi/choosing-charts/","اختيار الرسم المناسب"]},"/library/bi/choosing-charts/":{"s":"bi","t":"اختيار الرسم المناسب","rail":1,"n":8,"of":12,"w":"المحطة","pv":["/library/bi/kpi-design/","تصميم مؤشرات الأداء"],"nx":["/library/bi/dashboard-design/","مبادئ تصميم لوحات المعلومات"]},"/library/bi/dashboard-design/":{"s":"bi","t":"مبادئ تصميم لوحات المعلومات","rail":1,"n":9,"of":12,"w":"المحطة","pv":["/library/bi/choosing-charts/","اختيار الرسم المناسب"],"nx":["/library/bi/data-storytelling/","السرد القصصي بالبيانات"]},"/library/bi/data-storytelling/":{"s":"bi","t":"السرد القصصي بالبيانات","rail":1,"n":10,"of":12,"w":"المحطة","pv":["/library/bi/dashboard-design/","مبادئ تصميم لوحات المعلومات"],"nx":["/library/bi/reporting-errors/","أخطاء التقارير الشائعة"]},"/library/bi/reporting-errors/":{"s":"bi","t":"أخطاء التقارير الشائعة","rail":1,"n":11,"of":12,"w":"المحطة","pv":["/library/bi/data-storytelling/","السرد القصصي بالبيانات"],"nx":["/library/bi/bi-governance/","حوكمة ذكاء الأعمال"]},"/library/bi/bi-governance/":{"s":"bi","t":"حوكمة ذكاء الأعمال","rail":1,"n":12,"of":12,"w":"المحطة","pv":["/library/bi/reporting-errors/","أخطاء التقارير الشائعة"],"nx":["/library/bi/quizzes/","بنك الأسئلة"]},"/library/bi/":{"s":"bi","t":"الصفحة الرئيسية للقسم","rail":1,"home":1},"/library/dq/":{"s":"gov","lab":["معمل جودة البيانات","/library/dq/"],"t":"التنميط: ماذا في الأعمدة قبل أن تكتب قاعدة","rail":1,"n":1,"of":4,"w":"الخطوة","pv":["/library/governance/#dq","جودة البيانات"],"nx":["/library/dq/rules/","القواعد والقياس"]},"/library/dq/rules/":{"s":"gov","lab":["معمل جودة البيانات","/library/dq/"],"t":"القواعد: ما تقيسه الدرجة وما لا تقيسه","rail":1,"n":2,"of":4,"w":"الخطوة","pv":["/library/dq/","التنميط"],"nx":["/library/dq/monitoring/","المراقبة والسبب الجذري"]},"/library/dq/monitoring/":{"s":"gov","lab":["معمل جودة البيانات","/library/dq/"],"t":"المراقبة والسبب الجذري: حين يرتفع المؤشر لأن البيانات ساءت","rail":1,"n":3,"of":4,"w":"الخطوة","pv":["/library/dq/rules/","القواعد والقياس"],"nx":["/library/dq/fix/","المعالجة والمنع"]},"/library/dq/fix/":{"s":"gov","lab":["معمل جودة البيانات","/library/dq/"],"t":"المعالجة والمنع: نظّف مرة، وأغلق الباب","rail":1,"n":4,"of":4,"w":"الخطوة","pv":["/library/dq/monitoring/","المراقبة والسبب الجذري"],"nx":["/library/governance/#dq","العودة إلى جودة البيانات"]},"/library/mdm/":{"s":"gov","lab":["معمل البيانات الرئيسية","/library/mdm/"],"t":"من ثلاثة أنظمة إلى سجل واحد: التجهيز والمطابقة","rail":1,"n":1,"of":4,"w":"الخطوة","pv":["/library/governance/#rmd","إدارة البيانات المرجعية والرئيسية"],"nx":["/library/mdm/survivorship/","قواعد البقاء"]},"/library/mdm/survivorship/":{"s":"gov","lab":["معمل البيانات الرئيسية","/library/mdm/"],"t":"قواعد البقاء: أي قيمة تدخل السجل الذهبي","rail":1,"n":2,"of":4,"w":"الخطوة","pv":["/library/mdm/","التجهيز والمطابقة"],"nx":["/library/mdm/reconciliation/","التسوية بين المصادر"]},"/library/mdm/reconciliation/":{"s":"gov","lab":["معمل البيانات الرئيسية","/library/mdm/"],"t":"التسوية: إثبات أن ما وصل هو ما أُرسل","rail":1,"n":3,"of":4,"w":"الخطوة","pv":["/library/mdm/survivorship/","قواعد البقاء"],"nx":["/library/mdm/tool-setup/","إعداد الأدوات"]},"/library/mdm/tool-setup/":{"s":"gov","lab":["معمل البيانات الرئيسية","/library/mdm/"],"t":"إعداد الأداة: من ورقة القرارات إلى الشاشة","rail":1,"n":4,"of":4,"w":"الخطوة","pv":["/library/mdm/reconciliation/","التسوية بين المصادر"],"nx":["/library/governance/#rmd","العودة إلى إدارة البيانات المرجعية والرئيسية"]},"/library/mcm/":{"s":"gov","lab":["معمل البيانات الوصفية","/library/mcm/"],"t":"الدليل يبدأ من قاعدة البيانات نفسها","rail":1,"n":1,"of":4,"w":"الخطوة","pv":["/library/governance/#mcm","البيانات الوصفية ودليل البيانات"],"nx":["/library/mcm/lineage/","خط النسب"]},"/library/mcm/lineage/":{"s":"gov","lab":["معمل البيانات الوصفية","/library/mcm/"],"t":"خط النسب: ابنِه ثم اختبره","rail":1,"n":2,"of":4,"w":"الخطوة","pv":["/library/mcm/","الحصاد والشرح"],"nx":["/library/mcm/impact/","الأثر والتغيير"]},"/library/mcm/impact/":{"s":"gov","lab":["معمل البيانات الوصفية","/library/mcm/"],"t":"تحليل الأثر: أخطر التغييرات لا تُظهر خطأ","rail":1,"n":3,"of":4,"w":"الخطوة","pv":["/library/mcm/lineage/","خط النسب"],"nx":["/library/mcm/operate/","التشغيل والشهادة"]},"/library/mcm/operate/":{"s":"gov","lab":["معمل البيانات الوصفية","/library/mcm/"],"t":"تشغيل الدليل: شهادة تُحسب ومؤشر لا يخدع","rail":1,"n":4,"of":4,"w":"الخطوة","pv":["/library/mcm/impact/","الأثر والتغيير"],"nx":["/library/governance/#mcm","العودة إلى البيانات الوصفية ودليل البيانات"]},"/library/pdp/":{"s":"gov","lab":["معمل التصنيف وحماية البيانات الشخصية","/library/pdp/"],"t":"الاكتشاف: أين البيانات الشخصية فعلًا؟","rail":1,"n":1,"of":4,"w":"الخطوة","pv":["/library/governance/#pdp","حماية البيانات الشخصية"],"nx":["/library/pdp/classification/","التصنيف والوصول"]},"/library/pdp/classification/":{"s":"gov","lab":["معمل التصنيف وحماية البيانات الشخصية","/library/pdp/"],"t":"التصنيف والوصول: من مستوى الأثر إلى صلاحية تُرفض","rail":1,"n":2,"of":4,"w":"الخطوة","pv":["/library/pdp/","الاكتشاف"],"nx":["/library/pdp/masking/","الإخفاء والترميز"]},"/library/pdp/masking/":{"s":"gov","lab":["معمل التصنيف وحماية البيانات الشخصية","/library/pdp/"],"t":"الإخفاء: ما الذي يبقى بعد حذف الاسم؟","rail":1,"n":3,"of":4,"w":"الخطوة","pv":["/library/pdp/classification/","التصنيف والوصول"],"nx":["/library/pdp/reidentification/","إعادة التعرف"]},"/library/pdp/reidentification/":{"s":"gov","lab":["معمل التصنيف وحماية البيانات الشخصية","/library/pdp/"],"t":"اختبار إعادة التعرف: هاجم ملفك قبل أن ترسله","rail":1,"n":4,"of":4,"w":"الخطوة","pv":["/library/pdp/masking/","الإخفاء والترميز"],"nx":["/library/governance/#pdp","العودة إلى حماية البيانات الشخصية"]},"/library/templates/":{"s":"gov","t":"قوالب قابلة للتنزيل"},"/library/playbook/":{"s":"gov","t":"دليل تشغيل مكتب البيانات"},"/library/interviews/":{"s":"gov","t":"بنك المقابلات والمحاكي"},"/library/map/":{"s":"","t":"خريطة المكتبة"},"/library/":{"hub":1,"t":"المكتبة المعرفية"}},"gov":{"dm":{"s":"gov","id":"dm","t":"الفكرة العامة: ما إدارة البيانات؟","rail":1,"n":1,"of":7,"w":"المحطة","pv":["/library/governance/#start","ابدأ هنا"],"nx":["/library/governance/#gloss","المصطلحات والرموز"]},"gloss":{"s":"gov","id":"gloss","t":"المصطلحات والرموز","rail":1,"n":2,"of":7,"w":"المحطة","pv":["/library/governance/#dm","الفكرة العامة: ما إدارة البيانات؟"],"nx":["/library/governance/#walk","مثال واحد عبر المجالات"]},"walk":{"s":"gov","id":"walk","t":"مثال واحد عبر المجالات","rail":1,"n":3,"of":7,"w":"المحطة","pv":["/library/governance/#gloss","المصطلحات والرموز"],"nx":["/library/governance/#ndmo","المعيار: ماذا يجب على الجهة؟"]},"ndmo":{"s":"gov","id":"ndmo","t":"المعيار: ماذا يجب على الجهة؟","rail":1,"n":4,"of":7,"w":"المحطة","pv":["/library/governance/#walk","مثال واحد عبر المجالات"],"nx":["/library/governance/#bridge","الجسر: كيف تُقاس المواصفة؟"]},"bridge":{"s":"gov","id":"bridge","t":"الجسر: كيف تُقاس المواصفة؟","rail":1,"n":5,"of":7,"w":"المحطة","pv":["/library/governance/#ndmo","المعيار: ماذا يجب على الجهة؟"],"nx":["/library/governance/#ndi","القياس: كيف يقيّم نضيء الجهة؟"]},"ndi":{"s":"gov","id":"ndi","t":"القياس: كيف يقيّم نضيء الجهة؟","rail":1,"n":6,"of":7,"w":"المحطة","pv":["/library/governance/#bridge","الجسر: كيف تُقاس المواصفة؟"],"nx":["/library/governance/#quizzes","طبّق واختبر"]},"quizzes":{"s":"gov","id":"quizzes","t":"طبّق واختبر","rail":1,"n":7,"of":7,"w":"المحطة","pv":["/library/governance/#ndi","القياس: كيف يقيّم نضيء الجهة؟"],"nx":null,"long":1},"dg":{"s":"gov","id":"dg","t":"حوكمة البيانات","rail":1,"n":1,"of":14,"w":"المجال","pv":null,"nx":["/library/governance/#mcm","البيانات الوصفية ودليل البيانات"]},"mcm":{"s":"gov","id":"mcm","t":"البيانات الوصفية ودليل البيانات","rail":1,"n":2,"of":14,"w":"المجال","pv":["/library/governance/#dg","حوكمة البيانات"],"nx":["/library/governance/#dq","جودة البيانات"]},"dq":{"s":"gov","id":"dq","t":"جودة البيانات","rail":1,"n":3,"of":14,"w":"المجال","pv":["/library/governance/#mcm","البيانات الوصفية ودليل البيانات"],"nx":["/library/governance/#rmd","إدارة البيانات المرجعية والرئيسية"]},"rmd":{"s":"gov","id":"rmd","t":"إدارة البيانات المرجعية والرئيسية","rail":1,"n":4,"of":14,"w":"المجال","pv":["/library/governance/#dq","جودة البيانات"],"nx":["/library/governance/#dam","النمذجة وهيكلة البيانات"]},"dam":{"s":"gov","id":"dam","t":"النمذجة وهيكلة البيانات","rail":1,"n":5,"of":14,"w":"المجال","pv":["/library/governance/#rmd","إدارة البيانات المرجعية والرئيسية"],"nx":["/library/governance/#do","تخزين البيانات"]},"do":{"s":"gov","id":"do","t":"تخزين البيانات","rail":1,"n":6,"of":14,"w":"المجال","pv":["/library/governance/#dam","النمذجة وهيكلة البيانات"],"nx":["/library/governance/#dsi","تكامل البيانات ومشاركتها"]},"dsi":{"s":"gov","id":"dsi","t":"تكامل البيانات ومشاركتها","rail":1,"n":7,"of":14,"w":"المجال","pv":["/library/governance/#do","تخزين البيانات"],"nx":["/library/governance/#dcm","إدارة المحتوى والوثائق"]},"dcm":{"s":"gov","id":"dcm","t":"إدارة المحتوى والوثائق","rail":1,"n":8,"of":14,"w":"المجال","pv":["/library/governance/#dsi","تكامل البيانات ومشاركتها"],"nx":["/library/governance/#bia","ذكاء الأعمال والتحليلات"]},"bia":{"s":"gov","id":"bia","t":"ذكاء الأعمال والتحليلات","rail":1,"n":9,"of":14,"w":"المجال","pv":["/library/governance/#dcm","إدارة المحتوى والوثائق"],"nx":["/library/governance/#dvr","تحقيق القيمة من البيانات"]},"dvr":{"s":"gov","id":"dvr","t":"تحقيق القيمة من البيانات","rail":1,"n":10,"of":14,"w":"المجال","pv":["/library/governance/#bia","ذكاء الأعمال والتحليلات"],"nx":["/library/governance/#od","البيانات المفتوحة"]},"od":{"s":"gov","id":"od","t":"البيانات المفتوحة","rail":1,"n":11,"of":14,"w":"المجال","pv":["/library/governance/#dvr","تحقيق القيمة من البيانات"],"nx":["/library/governance/#foi","حرية المعلومات"]},"foi":{"s":"gov","id":"foi","t":"حرية المعلومات","rail":1,"n":12,"of":14,"w":"المجال","pv":["/library/governance/#od","البيانات المفتوحة"],"nx":["/library/governance/#dc","تصنيف البيانات"]},"dc":{"s":"gov","id":"dc","t":"تصنيف البيانات","rail":1,"n":13,"of":14,"w":"المجال","pv":["/library/governance/#foi","حرية المعلومات"],"nx":["/library/governance/#pdp","حماية البيانات الشخصية"]},"pdp":{"s":"gov","id":"pdp","t":"حماية البيانات الشخصية","rail":1,"n":14,"of":14,"w":"المجال","pv":["/library/governance/#dc","تصنيف البيانات"],"nx":null},"home":{"s":"gov","id":"home","t":"إدارة وحوكمة البيانات","rail":1,"home":1},"start":{"s":"gov","id":"start","t":"ابدأ هنا: مسار القراءة","rail":1,"nx":["/library/governance/#dm","الفكرة العامة: ما إدارة البيانات؟"]},"catalog":{"s":"gov","id":"catalog","t":"مستكشف المواصفات الـ191","rail":1},"v2":{"s":"gov","id":"v2","t":"ما الجديد في نضيء 2.0","rail":1},"oe":{"s":"gov","id":"oe","t":"التميز التشغيلي","rail":1},"regs":{"s":"gov","id":"regs","t":"الإطار التنظيمي","rail":1},"links":{"s":"gov","id":"links","t":"الترابطات وخارطة التنفيذ","rail":1},"prio":{"s":"gov","id":"prio","t":"أولويات المواصفات","rail":1},"frame15":{"s":"gov","id":"frame15","t":"المجالات الخمسة عشر","rail":1},"dmo":{"s":"gov","id":"dmo","t":"مكتب البيانات","rail":1},"dpo":{"s":"gov","id":"dpo","t":"مسؤول حماية البيانات","rail":1},"pdpl":{"s":"gov","id":"pdpl","t":"نظام حماية البيانات الشخصية","rail":1},"share":{"s":"gov","id":"share","t":"سياسة مشاركة البيانات","rail":1},"classif":{"s":"gov","id":"classif","t":"سياسة تصنيف البيانات","rail":1},"foiod":{"s":"gov","id":"foiod","t":"سياستا حرية المعلومات والبيانات المفتوحة","rail":1},"ai":{"s":"gov","id":"ai","t":"تبني الذكاء الاصطناعي","rail":1},"mdmskills":{"s":"gov","id":"mdmskills","t":"مهارات البيانات الرئيسية ونضيء","rail":1},"impl":{"s":"gov","id":"impl","t":"خطة التطبيق بالأولوية","rail":1},"self":{"s":"gov","id":"self","t":"التقييم الذاتي بالأدلة","rail":1},"refs":{"s":"gov","id":"refs","t":"المراجع","rail":1},"limits":{"s":"gov","id":"limits","t":"حدود هذا العمل","rail":1}},"menu":[["إدارة وحوكمة البيانات",[["/library/governance/","الصفحة الرئيسية للدليل"],["/library/governance/#start","ابدأ هنا: مسار القراءة","7 محطات"],["/library/governance/#dg","المجالات الأربعة عشر","بدءًا من حوكمة البيانات"],["/library/governance/#gloss","المصطلحات والاختصارات"]]],["الإحصاء التطبيقي",[["/library/stats/","الصفحة الرئيسية للقسم"],["/library/stats/start/","ابدأ هنا: مسار القراءة","14 محطة"],["/library/stats/glossary/","المصطلحات"],["/library/stats/quizzes/","بنك الأسئلة"]]],["ذكاء الأعمال",[["/library/bi/","الصفحة الرئيسية للقسم"],["/library/bi/start/","ابدأ هنا: مسار القراءة","12 محطة"],["/library/bi/glossary/","المصطلحات"],["/library/bi/quizzes/","بنك الأسئلة"]]],["المعامل التطبيقية",[["/library/dq/","معمل جودة البيانات","4 خطوات"],["/library/mdm/","معمل البيانات الرئيسية","4 خطوات"],["/library/mcm/","معمل البيانات الوصفية","4 خطوات"],["/library/pdp/","معمل التصنيف وحماية البيانات الشخصية","4 خطوات"]]],["أدوات العمل",[["/library/templates/","قوالب قابلة للتنزيل"],["/library/playbook/","دليل تشغيل مكتب البيانات"],["/library/governance/#self","التقييم الذاتي بالأدلة"],["/library/interviews/","بنك المقابلات والمحاكي"]]],["المكتبة كلها",[["/library/","مدخل المكتبة"],["/library/map/","خريطة المكتبة","ما تستند إليه كل محطة"]]]]};
const esc = s => String(s).replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
const IC = {
  menu: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 7h16M4 12h16M4 17h10"/></svg>',
  find: '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/></svg>'
};

/* محتوى شريط الموضع لسجل صفحة واحدة: يُستعمل في البناء (HTML ثابت) وفي المتصفح (عند التنقل دون إعادة تحميل) */
function bar(r) {
  const s = r.s ? D.sec[r.s] : null, sep = '<i aria-hidden="true">›</i>';
  const pos = r.n ? `<span class="lb-w">${r.w} </span>${r.n} من ${r.of}` : "", two = (a, b) => b ? `<span class="lb-f">${a}</span><span class="lb-sh">${b}</span>` : a;
  const here = pos ? `<b aria-current="page" title="${esc(r.t)}">${pos}</b>` : `<b aria-current="page">${esc(r.t)}</b>`;
  const path = r.hub ? '<b aria-current="page">المكتبة المعرفية</b>'
    : `<a class="lb-l" href="/library/">المكتبة</a>${sep}` + (s ? (r.home ? `<b aria-current="page">${s.t}</b>` : `<a class="lb-s" href="${s.u}">${two(s.t, s.sh)}</a>${sep}`) : "")
      + (r.lab ? `<a class="lb-s" href="${r.lab[1]}">${two(esc(r.lab[0]), "المعمل")}</a>${sep}` : "") + (r.home ? "" : here);
  const steps = r.n ? `<span class="lb-steps" aria-hidden="true">${Array.from({ length: r.of }, (_, i) => `<i${i + 1 < r.n ? ' class="p"' : i + 1 === r.n ? ' class="c"' : ""}></i>`).join("")}</span>` : "";
  const lk = (c, t, x) => x ? `<a class="${c}" href="${x[0]}" title="${esc(x[1])}" aria-label="${t}: ${esc(x[1])}">${t}</a>` : "";
  const pn = r.pv || r.nx ? `<span class="lb-pn">${lk("lb-pv", "السابق", r.pv)}${lk("lb-nx", "التالي", r.nx)}</span>` : "";
  return `<div class="lb-in">${r.rail ? `<button class="lb-menu" type="button" aria-controls="rail" aria-expanded="false">${IC.menu}<span>المحتويات</span></button>` : ""}`
    + `<nav class="lb-path${r.s === "bi" ? " lb-tight" : ""}" aria-label="موضعك في المكتبة">${path}</nav>${steps}${pn}`
    + `<button class="lb-find" type="button" aria-haspopup="dialog" aria-label="ابحث في المكتبة أو انتقل إلى صفحة">${IC.find}<span>ابحث أو انتقل</span></button></div>`;
}

if (typeof module !== "undefined" && module.exports) { module.exports = { make: d => new Function("module", module.exports.src.replace("/*DATA*/null/*END*/", JSON.stringify(d)) + ";return module.exports.bar")({ exports: {}, build: 1 }), bar }; }
if (typeof document === "undefined") return;

const $ = (s, r) => (r || document).querySelector(s), $$ = (s, r) => [...(r || document).querySelectorAll(s)];
const here = () => (root.__LP || location.pathname).replace(/index\.html$/, "");
const GOV = "/library/governance/";
const store = { get(k) { try { return JSON.parse(localStorage.getItem(k)); } catch (e) { return null; } }, set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) { } } };
const still = () => matchMedia("(prefers-reduced-motion:reduce)").matches;

function record() {
  const p = here();
  if (p !== GOV) return D.pages[p] || null;
  const h = (location.hash || "#home").slice(1).split("/")[0];
  return D.gov[h] || D.gov.home;
}

const el = $("#lb"), view = $("#view"), rail = $("#rail");
let mo = null;

/* عناوين الصفحة: معرّفات ثابتة بترتيبها، ثم فهرس في القائمة الجانبية وأعلى النص على الجوال */
function toc(r) {
  $$(".lb-toc,.lb-in-page").forEach(x => x.remove());
  if (!view || !r || r.home) return;
  const hs = $$("h2", view).filter(h => !h.closest(".tool,.qz-list,.drawer"));
  hs.forEach((h, i) => { if (!h.id) h.id = "s" + (i + 1); });
  $$("table tbody tr", r.gloss ? view : null).forEach((t, i) => { if (r.gloss && !t.id) t.id = "t" + (i + 1); });
  if (hs.length < 3 || r.long) return;
  const li = hs.map(h => `<li><a href="#${h.id}" data-to="${h.id}">${esc(h.textContent.trim())}</a></li>`).join("");
  const act = $("#ndiNav a.active");
  if (act) act.insertAdjacentHTML("afterend", `<ol class="lb-toc" aria-label="عناوين هذه الصفحة">${li}</ol>`);
  const at = $(".learn", view) || $(".page-tools", view) || $(".page-head", view);
  if (at) at.insertAdjacentHTML("afterend", `<details class="lb-in-page"><summary>في هذه الصفحة <small>${hs.length} عناوين</small></summary><ol>${li}</ol></details>`);
  const s = $(".lb-in-page small"); if (s && hs.length > 10) s.textContent = hs.length + " عنوانًا";
}
let spy = 0;
function onScroll() {
  spy = 0; const links = $$(".lb-toc a"); if (!links.length) return;
  let cur = null; links.forEach(a => { const h = document.getElementById(a.dataset.to); if (h && h.getBoundingClientRect().top < 140) cur = a; });
  links.forEach(a => a.classList.toggle("on", a === cur));
}
addEventListener("scroll", () => { if (!spy) spy = requestAnimationFrame(onScroll); }, { passive: true });

/* دليل الحوكمة: مجالاته الأربعة عشر سلسلة متصلة، ولكل مجال خطوة تالية داخله */
function chain(r) {
  if (!r || here() !== GOV || !view || $(".lb-chain", view)) return;
  if (r.w === "المجال") {
    const tabs = $$(".subtabs a", view), k = tabs.findIndex(a => a.classList.contains("active")), t = tabs[k + 1];
    const nx = t ? [t.getAttribute("href"), "التالي في المجال: " + t.textContent.trim()] : r.nx ? [r.nx[0].replace(GOV, ""), "المجال التالي: " + r.nx[1]] : ["#quizzes", "طبّق واختبر: المحطة 7 من 7"];
    view.insertAdjacentHTML("beforeend", `<nav class="start-next lb-chain" aria-label="مسار المجالات"><a href="#ndi">${r.w} ${r.n} من ${r.of} · ${esc(r.t)}</a><a class="btn-start" href="${nx[0]}">${esc(nx[1])}</a></nav>`
      + `<p class="prev-st lb-chain-2">${r.pv ? `<a class="btn-prev" href="${r.pv[0].replace(GOV, "")}">المجال السابق: ${esc(r.pv[1])}</a>` : ""}${t && r.nx ? `<a class="btn-prev" href="${r.nx[0].replace(GOV, "")}">المجال التالي: ${esc(r.nx[1])}</a>` : ""}</p>`);
  } else if (r.id === "ndi") {
    const f = D.gov[D.dom[0]];
    view.insertAdjacentHTML("beforeend", `<p class="prev-st lb-chain"><a class="btn-prev" href="#${D.dom[0]}">ابدأ المجالات الأربعة عشر: ${esc(f.t)}</a></p>`);
  }
}

/* المحطة الحالية ظاهرة في القائمة الجانبية */
function align(phone) { const a = $("#ndiNav a.active"); if (rail && a && (phone || matchMedia("(min-width:981px)").matches)) rail.scrollTop = Math.max(0, a.getBoundingClientRect().top - rail.getBoundingClientRect().top + rail.scrollTop - 120); }

function sync() {
  if (mo) mo.disconnect();
  const r = record();
  document.documentElement.classList.toggle("lb-inner", !!(r && r.rail && !r.home));
  if (el && r) {
    el.innerHTML = bar(r);
    const m = $(".lb-menu", el), b = $("#menuBtn"); if (m && b) m.onclick = e => { e.stopPropagation(); b.click(); align(true); };
  }
  toc(r); chain(r);
  if (rail) {
    const a = $("#ndiNav a.active"), g = a && a.closest("details"); if (g) g.open = true;
    align();
  }
  if (r && r.n) store.set("lib-last", { u: here() + (here() === GOV ? "#" + r.id : ""), t: r.t, p: `${D.sec[r.s].t} · ${r.lab ? r.lab[0] + " · " : ""}${r.w} ${r.n}` });
  if (mo) mo.observe(view, { childList: true });
  onScroll();
}

/* عرض عنوان داخل الصفحة تحت الشريط الثابت */
function show(id) { const h = document.getElementById(id); if (!h) return false; const y = h.getBoundingClientRect().top + scrollY - 76; scrollTo({ top: y, behavior: still() ? "auto" : "smooth" }); h.setAttribute("tabindex", "-1"); h.focus({ preventScroll: true }); return true; }
document.addEventListener("click", e => {
  const a = e.target.closest("[data-to]"); if (!a) return;
  e.preventDefault(); e.stopPropagation();
  const d = a.closest("details"); if (d) d.open = false;
  if (rail && rail.classList.contains("open") && $("#menuBtn")) document.dispatchEvent(new KeyboardEvent("keydown", { key: "Escape" }));
  if (rail) rail.classList.remove("open"); $$(".scrim").forEach(x => x.remove());
  show(a.dataset.to); if (here() !== GOV) try { history.replaceState(history.state, "", "#" + a.dataset.to); } catch (x) { }
}, true);

/* البحث في المكتبة كلها: العناوين والمصطلحات والرموز. الفهرس يُحمَّل عند أول فتح */
const AR = t => t.replace(/[\u064B-\u0652\u0670\u0640]/g, "").replace(/[أإآٱ]/g, "ا").replace(/ى/g, "ي").replace(/ة/g, "ه").replace(/[٠-٩]/g, d => "٠١٢٣٤٥٦٧٨٩".indexOf(d)).toLowerCase();
const stem = w => { const s = w.replace(/^(وال|ال)/, "").replace(/(ات|ين|ون|ه)$/, ""); return s.length > 2 ? s : w; };
const count = n => n === 1 ? "نتيجة واحدة" : n === 2 ? "نتيجتان" : n < 11 ? n + " نتائج" : n + " نتيجة";
let IDX = null, dlg = null, back = null;
function load() { if (IDX) return Promise.resolve(); return fetch((root.__LA || "/assets/") + "lib-index.json?v=" + D.v).then(r => r.json()).then(a => { IDX = a.map(x => ({ u: x[0], t: x[1], c: x[2], k: x[3], q: AR(x[1] + " " + (x[4] || "")) })); }); }
const row = x => `<a href="${esc(x.u)}"><b>${esc(x.t)}</b><small>${esc(x.c)}</small></a>`;
function menu() { return D.menu.map(g => `<section><h3>${esc(g[0])}</h3>${g[1].map(x => `<a href="${x[0]}"><b>${esc(x[1])}</b>${x[2] ? `<small>${esc(x[2])}</small>` : ""}</a>`).join("")}</section>`).join(""); }
function find(v) {
  const out = $(".lb-res", dlg), n = $(".lb-n", dlg), q = AR(v.trim());
  if (q.length < 2) { out.className = "lb-res lb-all"; out.innerHTML = menu(); n.textContent = ""; return; }
  out.className = "lb-res";
  if (!IDX) { n.textContent = "يُحمَّل الفهرس…"; load().then(() => find($("input", dlg).value), () => { n.textContent = "تعذر تحميل الفهرس. جرّب خانة «ابحث في القسم»."; }); return; }
  const ws = q.split(/\s+/), hit = [];
  const st = ws.map(w => new RegExp("(^|[^\u0621-\u064Aa-z])[وفبكل]?(ال|لل)?" + stem(w).replace(/[^\u0621-\u064Aa-z0-9 ]/g, "\\$&")));
  IDX.forEach((x, i) => { const full = ws.every(w => x.q.includes(w)); if (!full && !st.every(w => w.test(x.q))) return; hit.push([(full ? 0 : 250) + x.k * 100 - (x.q.startsWith(q) ? 60 : x.q.includes(" " + q) ? 30 : x.q.includes(q) ? 15 : 0) + Math.min(x.t.length, 90) / 10, i, x]); });
  hit.sort((a, b) => a[0] - b[0] || a[1] - b[1]);
  n.textContent = hit.length ? count(hit.length) + (hit.length > 40 ? "، المعروض منها أقربها" : "") : `لا نتيجة لـ«${v.trim()}» في العناوين والمصطلحات والرموز. جرّب كلمة أقصر، أو خانة «ابحث في القسم» للبحث داخل النصوص.`;
  out.innerHTML = hit.slice(0, 40).map(h => row(h[2])).join("");
}
function open(v) {
  if (!dlg) {
    dlg = document.createElement("dialog"); dlg.className = "lb-dlg"; dlg.setAttribute("aria-label", "البحث في المكتبة");
    dlg.innerHTML = `<form method="dialog" class="lb-q" role="search"><input type="search" autocomplete="off" placeholder="عنوان، أو مصطلح، أو رمز مواصفة" aria-label="ابحث في المكتبة"><button class="lb-x" type="submit" value="x">إغلاق</button></form><p class="lb-n" role="status" aria-live="polite"></p><div class="lb-res"></div>`;
    document.body.appendChild(dlg);
    let t = 0; $("input", dlg).addEventListener("input", e => { clearTimeout(t); t = setTimeout(() => find(e.target.value), 120); });
    $("input", dlg).addEventListener("keydown", e => { if (e.key !== "Enter") return; e.preventDefault(); const a = $(".lb-res:not(.lb-all) a", dlg); if (a) a.click(); });
    dlg.addEventListener("click", e => { if (e.target === dlg || e.target.closest(".lb-res a")) dlg.close(); });
    dlg.addEventListener("close", () => { document.documentElement.classList.remove("lb-open"); if (back && document.contains(back)) back.focus({ preventScroll: true }); });
  }
  back = document.activeElement; $("input", dlg).value = v || ""; find(v || "");
  document.documentElement.classList.add("lb-open"); dlg.showModal(); $("input", dlg).focus(); load().catch(() => { });
}
document.addEventListener("click", e => { if (e.target.closest(".lb-find,[data-lb-find]")) { e.preventDefault(); open(); } });

/* المدخل: استئناف القراءة */
function resume() {
  const b = $("#lbResume"), l = b && store.get("lib-last"); if (!l || !l.u || l.u.indexOf("/library/") !== 0) return;
  b.innerHTML = `<a href="${esc(l.u)}"><small>تابع من حيث توقفت</small><b>${esc(l.t)}</b><small>${esc(l.p)}</small></a>`; b.hidden = false;
}

const nl = $('header .navlinks a[href$="library/"]'); if (nl) nl.classList.add("on");
if (view) mo = new MutationObserver(sync);
sync(); resume();
addEventListener("hashchange", () => { if (here() === GOV) sync(); });
addEventListener("load", () => { if (rail && !rail.scrollTop) align(); const h = location.hash.slice(1); if (/^[st]\d+$/.test(h) && here() !== GOV) setTimeout(() => show(h), 60); });
if (view && here() !== GOV) new MutationObserver(() => { const h = location.hash.slice(1); if (/^[st]\d+$/.test(h)) setTimeout(() => show(h), 30); }).observe(view, { childList: true });
})(typeof window !== "undefined" ? window : globalThis);

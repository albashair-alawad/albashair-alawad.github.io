-- سجل المشكلات واتفاقية مستوى الخدمة. الأعداد من التشغيل، والتواريخ افتراضية لبيان الحساب
CREATE TABLE dq.sla(severity text PRIMARY KEY, plan_days int, fix_days int);
INSERT INTO dq.sla VALUES ('إيقاف',2,10),('عزل',5,20),('تحذير',10,45);
CREATE TABLE dq.issue(issue_id text PRIMARY KEY, title text, severity text, records int, root_cause text, decision text, opened date, planned date, resolved date);
INSERT INTO dq.issue
SELECT 'DQ-001','أرقام وهمية في الطلبات الواردة','إيقاف',(SELECT fake_after_change FROM dq.before),'الإصدار 3.2 جعل الحقل إلزاميًا بلا مخرج لمن لا رقم له','خيار «لا يوجد» بسبب مكتوب، ثم تنظيف القديم',date '2026-09-13',date '2026-09-15',date '2026-10-25'
UNION ALL SELECT 'DQ-002','رمز بريدي من أربع خانات','تحذير',(SELECT short_postal FROM dq.before),'قالب الرفع يحفظ الرمز رقمًا','عمود نصي في القالب، وإعادة الصفر آليًا',date '2026-11-22',date '2026-11-29',NULL
UNION ALL SELECT 'DQ-003','تكرار المورد داخل النظام المالي','تحذير',(SELECT count(*)::int FROM dq.violation WHERE rule_id='R08' AND src='FIN' AND run_at='2026-12-16 06:00+03'),'لا بحث عن المورد قبل إنشائه','بحث إلزامي قبل الإنشاء، ودمج عبر مركز البيانات الرئيسية',date '2026-11-16',date '2026-11-24',NULL
UNION ALL SELECT 'DQ-004','آيبان مختلف بين نظامين','إيقاف',(SELECT count(*)::int FROM dq.violation WHERE rule_id='R11' AND run_at='2026-12-16 06:00+03'),'إدخال يدوي في النظام المالي','يُحسم مع المورد خارج النظام، ولا يُصحح آليًا',date '2026-12-01',date '2026-12-03',NULL
UNION ALL SELECT 'DQ-005','إنذارات خاطئة من قاعدة الرقم الضريبي','تحذير',21,'المجموعة الضريبية تشترك في رقم واحد','تعديل شرط القاعدة، والتحقق منه بإعادة التشغيل',date '2026-12-15',date '2026-12-15',date '2026-12-16';
-- تاريخ المراجعة 2026-12-16، والمفتوح يُحسب عمره إليه
SELECT i.issue_id, title, records, i.severity, opened, resolved, planned-opened AS plan_took, plan_days, coalesce(resolved,date '2026-12-16')-opened AS open_days, fix_days,
       CASE WHEN coalesce(resolved,date '2026-12-16')-opened > fix_days THEN 'تجاوز' ELSE 'ضمن المهلة' END AS sla, CASE WHEN resolved IS NULL THEN 'مفتوحة' ELSE 'أُغلقت' END AS state
FROM dq.issue i JOIN dq.sla USING (severity) ORDER BY 1;
SELECT count(*) AS reported, count(resolved) AS resolved, count(*) FILTER (WHERE resolved-opened>fix_days) AS resolved_late,
       round(avg(planned-opened),1) AS avg_plan_days, round(avg(resolved-opened),1) AS avg_fix_days FROM dq.issue JOIN dq.sla USING (severity);

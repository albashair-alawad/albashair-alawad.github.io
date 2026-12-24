\pset footer off
-- أي الحقول نعرّف أولًا؟ نستبعد مفاتيح الربط، ثم نرتب داخل كل نظام بما ثبت أثره، ونقدّم عند التساوي ما شرحه غير مفيد، ثم ما لا تظهر قيمته في أي تقرير
-- مفتاح الربط: عمود تصل قيمته إلى عمود مستخدم في ربط، أو رقم سجل
CREATE VIEW cat.join_key AS WITH RECURSIVE k AS (SELECT from_schema s, from_table t, from_col c FROM cat.edge WHERE clause LIKE '%join%'
 UNION SELECT e.from_schema,e.from_table,e.from_col FROM k JOIN cat.all_edge e ON (e.to_schema,e.to_table,e.to_col)=(k.s,k.t,k.c) WHERE e.kind='value') SELECT * FROM k;
CREATE VIEW cat.reach AS SELECT s.schema, s.tbl||'.'||s.col AS field, d.verdict,
 EXISTS (SELECT FROM cat.join_key k WHERE (k.s,k.t,k.c)=(s.schema,s.tbl,s.col)) OR s.col LIKE '%\_no' AS is_key,
 (SELECT count(*) FROM cat.trace(false,true) g WHERE (g.fs,g.ft,g.fc)=(s.schema,s.tbl,s.col)) AS shown,
 (SELECT count(*) FROM cat.guess g WHERE g.method LIKE 'هـ%' AND (g.from_schema,g.from_table,g.from_col)=(s.schema,s.tbl,s.col)) AS may_change,
 (SELECT count(*) FROM cat.truth t WHERE (t.from_schema,t.from_table,t.from_col)=(s.schema,s.tbl,s.col)) AS proven
FROM cat.scan s JOIN cat.doc d USING(schema,tbl,col) WHERE scan_no=1 AND s.schema IN ('erp','hr','portal');
CREATE VIEW cat.first_fields AS SELECT * FROM (SELECT *, row_number() OVER (PARTITION BY schema ORDER BY proven DESC, verdict LIKE '5%', shown, field) AS rk, (SELECT ceil(count(*)*0.10) FROM cat.reach x WHERE x.schema=r.schema) AS need FROM cat.reach r WHERE NOT is_key) y;
\echo الجدول 1. ترتيب الحقول داخل كل نظام، بلا مفاتيح الربط
SELECT schema, rk, field, shown, may_change, proven, verdict, rk<=need AS first_five FROM cat.first_fields WHERE rk<=5 ORDER BY schema, rk;
\echo الجدول 1-ب. مفاتيح الربط المستبعدة
SELECT schema, field, shown, may_change, proven FROM cat.reach WHERE is_key ORDER BY may_change DESC, field;
-- التصنيف ينتقل مع القيمة. وما لم يُصنّف يبقى فارغًا، ولا يُعد عامًا
CREATE VIEW cat.level AS SELECT schema,tbl,col,array_position(ARRAY['عامة','مقيدة','سرية','سرية للغاية'],level)-1 AS rank FROM cat.dictionary WHERE schema IN ('erp','hr','portal');
CREATE VIEW cat.inherited AS SELECT t.tt AS tbl, t.tc AS col, max(l.rank) AS rank, bool_or(l.rank IS NULL) AS has_unclassified, string_agg(DISTINCT l.tbl||'.'||l.col,'، ') FILTER (WHERE l.rank>0) AS because FROM cat.trace(false,true) t LEFT JOIN cat.level l ON (l.schema,l.tbl,l.col)=(t.fs,t.ft,t.fc) GROUP BY 1,2;
\echo الجدول 2. مستوى كل تقرير كما ورثه من مصادر قيمه، ثم لو أضفنا الشروط والربط
SELECT r.report, r.title, (ARRAY['عامة','مقيدة','سرية'])[max(i.rank)+1] AS level, (SELECT (ARRAY['عامة','مقيدة','سرية'])[max(l.rank)+1] FROM cat.trace(true,true) t JOIN cat.level l ON (l.schema,l.tbl,l.col)=(t.fs,t.ft,t.fc) WHERE t.tt=r.object) AS level_with_effects,
 string_agg(DISTINCT i.because,'، ') FILTER (WHERE i.rank=(SELECT max(rank) FROM cat.inherited x WHERE x.tbl=i.tbl)) AS because FROM cat.report r JOIN cat.inherited i ON i.tbl=r.object GROUP BY r.report,r.title,r.object ORDER BY 1;
-- شرط على حقل مقيد لا تظهر قيمته في التقرير: التقرير يكشفه بمن ظهر فيه
\echo الجدول 2-ب. شروط في طبقة التقارير على حقول مقيدة لا تظهر
WITH RECURSIVE f AS (SELECT DISTINCT to_table AS object, from_schema fs, from_table ft, from_col fc FROM cat.edge WHERE to_schema='mart' AND clause LIKE '%where%'
 UNION SELECT f.object, e.from_schema,e.from_table,e.from_col FROM f JOIN cat.all_edge e ON (e.to_schema,e.to_table,e.to_col)=(f.fs,f.ft,f.fc) WHERE e.kind='value')
SELECT r.report, r.title, f.ft||'.'||f.fc AS hidden_field, (ARRAY['عامة','مقيدة','سرية'])[l.rank+1] AS level FROM f JOIN cat.level l ON (l.schema,l.tbl,l.col)=(f.fs,f.ft,f.fc) JOIN cat.report r USING(object)
WHERE l.rank>0 AND NOT EXISTS (SELECT FROM cat.trace(false,true) t WHERE (t.tt,t.fs,t.ft,t.fc)=(f.object,f.fs,f.ft,f.fc)) ORDER BY 1,3;
-- قاعدة جودة واحدة لكل تقرير، ونتيجتها تُنشر بجانبه
CREATE TABLE cat.quality(object text, rule text, bad bigint, total bigint);
INSERT INTO cat.quality SELECT 'v_dept_spend','اسم الإدارة لا يتكرر',count(*)-count(DISTINCT dept_name),count(*) FROM mart.v_dept_spend UNION ALL SELECT 'v_vendor_card','لكل مورد متوسط أيام سداد',count(*) FILTER (WHERE avg_days_to_pay IS NULL),count(*) FROM mart.v_vendor_card
 UNION ALL SELECT 'v_top_vendor','المركز لا يتكرر',count(*)-count(DISTINCT position),count(*) FROM mart.v_top_vendor UNION ALL SELECT 'v_late_payment','المدفوع يساوي مبلغ الفاتورة',count(*) FILTER (WHERE l.paid_amount<>f.gross_amount),count(*) FROM mart.v_late_payment l JOIN core.fact_invoice f USING(invoice_no)
 UNION ALL SELECT 'v_open_payable','لا مستحق سالب',count(*) FILTER (WHERE open_amount<0),count(*) FROM mart.v_open_payable UNION ALL SELECT 'm_month_spend','لا شهر ناقص',12-1-count(*),11 FROM mart.m_month_spend;
-- الشهادة نتيجة ستة شروط تُحسب. غياب الشرح أو النسب أو المختص أو التصنيف أو قاعدة الجودة يُسقط شرطه
-- أما الرموز والتغييرات فلا يُفحص منها إلا ما سجّله أحد
CREATE TABLE cat.open_change(field text, what text, opened_on date, closed_on date);
CREATE VIEW cat.source_of AS SELECT DISTINCT r.report, g.from_schema, g.from_table, g.from_col, g.from_schema||'.'||g.from_table||'.'||g.from_col AS field
FROM cat.report r JOIN cat.guess g ON g.method LIKE 'هـ%' AND g.to_table=r.object;
CREATE VIEW cat.certificate AS SELECT r.report, r.title,
 coalesce((SELECT bool_and(d.verdict LIKE '5%') FROM cat.doc d WHERE d.schema='mart' AND d.tbl=r.object),false) AS described,
 coalesce((SELECT bool_and(o.active IS TRUE) FROM cat.source_of s LEFT JOIN cat.dictionary d ON (d.schema,d.tbl,d.col)=(s.from_schema,s.from_table,s.from_col)
   LEFT JOIN cat.owner o USING(owner) WHERE s.report=r.report),false) AS sources_owned,
 NOT EXISTS (SELECT FROM cat.source_of s JOIN cat.code_check k USING(field) WHERE s.report=r.report AND k.undocumented IS NOT NULL) AS codes_known,
 coalesce((SELECT bool_and(bad=0) FROM cat.quality q WHERE q.object=r.object),false) AS quality_ok,
 coalesce((SELECT NOT bool_or(has_unclassified) FROM cat.inherited i WHERE i.tbl=r.object),false) AS classified,
 NOT EXISTS (SELECT FROM cat.source_of s JOIN cat.open_change c USING(field) WHERE s.report=r.report AND c.closed_on IS NULL) AS no_open_change
FROM cat.report r;
\echo الجدول 3. قواعد الجودة المنشورة مع كل تقرير
SELECT * FROM cat.quality ORDER BY object;
\echo الجدول 4. شروط الشهادة قبل المعالجة
SELECT *, described AND sources_owned AND codes_known AND quality_ok AND classified AND no_open_change AS certified FROM cat.certificate ORDER BY report;
-- ثلاث معالجات: توثيق الرمز D، وتعيين مختص جديد، وكتابة شرح لحقل واحد. الشرح يُكتب في قاعدة البيانات، ثم يُعاد الحصاد
COMMENT ON COLUMN erp.inv.st_cd IS 'حالة الفاتورة: A معتمدة، وP مدفوعة، وX ملغاة، وD مسودة لا تدخل التقارير';
COMMENT ON COLUMN mart.v_open_payable.open_amount IS 'مجموع الفواتير بلا دفعة بالريال، شاملًا الضريبة';
DELETE FROM cat.scan WHERE scan_no=1; CALL cat.harvest(1);
UPDATE cat.dictionary SET codes='A|P|X|D' WHERE (schema,tbl,col)=('erp','inv','st_cd'); CALL cat.check_codes();
UPDATE cat.owner SET active=true WHERE owner='S4';
\echo الجدول 5. بعد المعالجات الثلاث
SELECT *, described AND sources_owned AND codes_known AND quality_ok AND classified AND no_open_change AS certified FROM cat.certificate ORDER BY report;
-- ثم يصل تغيير من المصدر: مبلغ الفاتورة صار قبل الضريبة. يُفتح في السجل، فتسقط شهادة كل تقرير يصله أثره
BEGIN; INSERT INTO cat.open_change VALUES ('erp.inv.amt','المبلغ صار قبل الضريبة',date '2026-12-20',NULL);
\echo الجدول 5-ب. بعد فتح تغيير على مبلغ الفاتورة
SELECT report, title, no_open_change, described AND sources_owned AND codes_known AND quality_ok AND classified AND no_open_change AS certified FROM cat.certificate ORDER BY report;
ROLLBACK;
-- مؤشرات المواصفة MCM.6.1 من سجل الاستخدام
CREATE TABLE cat.usage(user_id text, action text, at timestamp); CREATE TABLE cat.account(user_id text, kind text);
\copy cat.account FROM 'data/account.csv' CSV HEADER
\copy cat.usage FROM 'data/usage.csv' CSV HEADER
\echo الجدول 6. مؤشرات الاستخدام في 90 يومًا، بالحساب الآلي ودونه
SELECT x.who, (SELECT count(*) FROM cat.account a WHERE x.all_users OR a.kind='شخص') AS registered, count(DISTINCT user_id) FILTER (WHERE at>=timestamp '2026-10-31') AS active_last_30_days, count(*) FILTER (WHERE action='login') AS logins, count(*) FILTER (WHERE action='search') AS searches, count(*) FILTER (WHERE action='annotate') AS annotations, count(*) FILTER (WHERE action='rate') AS ratings,
 (SELECT count(*) FROM cat.certificate WHERE described AND sources_owned AND codes_known AND quality_ok AND classified AND no_open_change) AS certificates
FROM (VALUES ('كل الحسابات',true),('دون الحساب الآلي',false)) x(who,all_users) JOIN cat.usage u ON x.all_users OR user_id IN (SELECT user_id FROM cat.account WHERE kind='شخص') GROUP BY x.who, x.all_users ORDER BY 1 DESC;

\pset footer off
-- مستوى الأثر يحدد مستوى التصنيف، كما في المواصفة DC.3.2
CREATE TABLE pdp.level(impact text PRIMARY KEY, rank int, level text);
INSERT INTO pdp.level VALUES ('لا يوجد',0,'عامة'),('منخفض',1,'مقيدة'),('متوسط',2,'سرية'),('مرتفع',3,'سرية للغاية');
-- تقدير الأثر على الأفراد وعلى الجهة لكل عمود. تقدير هذا المعمل، ويعتمده في جهتك ممثل بيانات الأعمال ومراجع التصنيف
CREATE TABLE pdp.class(tbl text, col text, on_people text REFERENCES pdp.level, on_entity text REFERENCES pdp.level, PRIMARY KEY(tbl,col));
INSERT INTO pdp.class SELECT tbl, col,
  CASE role WHEN 'بيانات حساسة' THEN 'متوسط' WHEN 'ليست شخصية' THEN 'لا يوجد' ELSE 'منخفض' END,
  CASE WHEN tbl IN ('facility','service') THEN 'لا يوجد' ELSE 'منخفض' END FROM pdp.role;
UPDATE pdp.class SET on_people='متوسط' WHERE (tbl,col)=('ticket','notes');   -- نص حر قد يحوي هوية وحالة صحية معًا
CREATE VIEW pdp.col_level AS SELECT c.*, l.rank, l.level FROM pdp.class c JOIN pdp.level p ON p.impact=on_people JOIN pdp.level e ON e.impact=on_entity
  JOIN pdp.level l ON l.rank=greatest(p.rank,e.rank);
-- مجموعة البيانات تأخذ أعلى مستوى فيها، والمنتج التحليلي يأخذ أعلى مستوى في الأعمدة التي بُني منها
CREATE TABLE pdp.product(product text, tbl text, col text, aggregated boolean);
INSERT INTO pdp.product VALUES
 ('لوحة متابعة المستفيدين','beneficiary','ben_id',false),('لوحة متابعة المستفيدين','beneficiary','city',false),('لوحة متابعة المستفيدين','visit','service_code',false),
 ('قائمة الاتصال اليومية','beneficiary','full_name',false),('قائمة الاتصال اليومية','beneficiary','mobile',false),
 ('عدد الزيارات الشهري لكل مركز','visit','visit_date',true),('عدد الزيارات الشهري لكل مركز','facility','facility_name',true);
\echo الجدول 1. مستوى كل جدول، وما الذي رفعه
SELECT DISTINCT ON (tbl) tbl, count(*) OVER (PARTITION BY tbl) AS columns, level AS table_level, count(*) OVER (PARTITION BY tbl,rank) AS columns_at_this_level,
  string_agg(col,' ') OVER (PARTITION BY tbl,rank ORDER BY pos ROWS BETWEEN UNBOUNDED PRECEDING AND UNBOUNDED FOLLOWING) AS raised_by FROM pdp.col_level JOIN pdp.col USING(tbl,col) ORDER BY tbl, rank DESC;
\echo الجدول 2. مستوى المنتجات التحليلية
SELECT DISTINCT ON (product) product, tbl||'.'||col AS highest_column, level AS inherited_level, aggregated FROM pdp.product JOIN pdp.col_level USING(tbl,col) ORDER BY product, rank DESC;
-- مسار الأثر المنخفض: هل يخالف الإفصاح نظامًا؟ فإن لم يخالف، هل ترجح مزاياه؟
CREATE TABLE pdp.low_impact(item text PRIMARY KEY, breaks_law boolean, benefits_win boolean, reason text);
INSERT INTO pdp.low_impact VALUES
 ('beneficiary',true,null,'بيانات شخصية مباشرة'),('staff',true,null,'بيانات شخصية مباشرة'),('legacy_export',true,null,'بيانات شخصية مباشرة'),
 ('قائمة الاتصال اليومية',true,null,'بيانات شخصية مباشرة'),
 ('عدد الزيارات الشهري لكل مركز',false,true,'أعداد لا تدل على فرد، وتفيد التخطيط والبحث');
\echo الجدول 3. مسار الأثر المنخفض
SELECT item, breaks_law, benefits_win, CASE WHEN breaks_law OR NOT benefits_win THEN 'مقيدة' ELSE 'عامة' END AS final_level, reason FROM pdp.low_impact ORDER BY 1;
\echo الجدول 3-ب. أصغر عدد شهري في المنتج الذي سيصير عامًا
SELECT min(n) AS smallest_count, max(n) AS largest_count, count(*) AS cells FROM (SELECT facility_id, date_trunc('month',visit_date), count(*) n FROM src.visit GROUP BY 1,2) x;
-- سجل التصنيف: سبعة جداول وثلاثة منتجات
CREATE TABLE pdp.register(item text PRIMARY KEY, kind text, level text, low_impact boolean, reviewed_on date);
INSERT INTO pdp.register SELECT DISTINCT ON (tbl) tbl,'جدول',level,rank=1,CASE WHEN tbl NOT IN ('legacy_export','staff') THEN date '2026-12-10' END FROM pdp.col_level ORDER BY tbl,rank DESC;
INSERT INTO pdp.register SELECT DISTINCT ON (product) product,'منتج',level,rank=1,date '2026-12-10' FROM pdp.product JOIN pdp.col_level USING(tbl,col) ORDER BY product,rank DESC;
UPDATE pdp.register r SET level='عامة' FROM pdp.low_impact l WHERE l.item=r.item AND NOT breaks_law AND benefits_win;
\echo الجدول 4. مؤشرات المواصفة DC.4.1
WITH a AS (SELECT count(*)::numeric n, count(level) c, count(*) FILTER (WHERE low_impact) low, count(*) FILTER (WHERE low_impact AND level='مقيدة') lowr, count(reviewed_on) rev FROM pdp.register)
SELECT n AS items, round(100*c/n) AS classified_pct, round(100.0*lowr/low,1) AS low_impact_kept_restricted_pct, low, lowr, round(100.0*rev/n) AS reviewed_pct FROM a;
SELECT level, count(*) AS items, round(100.0*count(*)/sum(count(*)) OVER ()) AS pct FROM pdp.register GROUP BY 1 ORDER BY 2 DESC;
-- عمود جديد يدخل بلا تصنيف
ALTER TABLE src.visit ADD referral_reason text;
\echo الجدول 5. أعمدة في قاعدة البيانات لا يعرفها سجل التصنيف
SELECT c.table_name AS tbl, c.column_name AS col, 'مقيدة حتى تُصنف' AS treat_as FROM information_schema.columns c
WHERE table_schema='src' AND NOT EXISTS (SELECT FROM pdp.class k WHERE (k.tbl,k.col)=(c.table_name,c.column_name));
ALTER TABLE src.visit DROP referral_reason;

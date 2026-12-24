\pset footer off
-- خانة التحقق بطريقة لون: تُضاعف الخانات الفردية من اليسار، ويجب أن يقبل المجموع القسمة على 10
CREATE OR REPLACE FUNCTION pdp.luhn_ok(v text) RETURNS boolean LANGUAGE sql IMMUTABLE AS $$
SELECT v ~ '^[0-9]{10}$' AND (SELECT sum(CASE WHEN i%2=1 THEN (d*2)/10+(d*2)%10 ELSE d END)
       FROM (SELECT i, substr(v,i,1)::int AS d FROM generate_series(1,10) i) x) % 10 = 0 $$;
CREATE TABLE pdp.given_name(name text PRIMARY KEY);
INSERT INTO pdp.given_name SELECT unnest(string_to_array('محمد أحمد عبدالله سعد خالد فهد ناصر إبراهيم يوسف علي عمر حسن طارق ماجد سلمان بدر زياد هشام وليد راشد نورة سارة فاطمة عائشة مريم هند ليلى أمل ريم منى سلمى هدى لمى دانة خديجة زينب عبير سمية جواهر رنا',' '));
-- 1. الجرد: كل عمود في كل جدول، من فهرس قاعدة البيانات نفسه
CREATE TABLE pdp.col AS SELECT table_name AS tbl, column_name AS col, ordinal_position AS pos, data_type AS dtype
FROM information_schema.columns WHERE table_schema='src';
\echo الجدول 1. الجرد
SELECT tbl, count(*) AS columns, (xpath('/row/n/text()', query_to_xml('SELECT count(*) AS n FROM src.'||tbl,false,true,'')))[1]::text::int AS rows FROM pdp.col GROUP BY 1 ORDER BY 1;
-- 2. الكاشف الأول: اسم العمود
ALTER TABLE pdp.col ADD by_name boolean, ADD by_value text;
UPDATE pdp.col SET by_name = col ~ '(^|_)(nid|name|mobile|phone|e?mail|birth|iban|address)(_|$)';
-- 3. الكاشف الثاني: محتوى العمود. النوع الذي تطابقه 80% من القيم المملوءة فأكثر
CREATE TABLE pdp.scan(tbl text, col text, n int, shape10 numeric, luhn numeric, phone numeric, email numeric, iban numeric, name numeric);
DO $$ DECLARE c record; BEGIN
FOR c IN SELECT * FROM pdp.col LOOP
  EXECUTE format($q$INSERT INTO pdp.scan SELECT %L, %L, count(*),
    avg((v ~ '^[0-9]{10}$')::int), avg(pdp.luhn_ok(v)::int), avg((v ~ '^0[0-9]{8,9}$')::int),
    avg((v ~ '^[^@ ]+@[^@ ]+\.[a-z]+$')::int), avg((v ~ '^SA[0-9]{22}$')::int),
    avg((split_part(v,' ',1) IN (SELECT name FROM pdp.given_name))::int)
    FROM (SELECT %I::text AS v FROM src.%I WHERE %I IS NOT NULL) x$q$, c.tbl, c.col, c.col, c.tbl, c.col);
END LOOP; END $$;
UPDATE pdp.col c SET by_value = CASE WHEN s.luhn>=.8 THEN 'هوية' WHEN s.phone>=.8 THEN 'هاتف' WHEN s.email>=.8 THEN 'بريد'
  WHEN s.iban>=.8 THEN 'آيبان' WHEN s.name>=.8 THEN 'اسم' END FROM pdp.scan s WHERE (s.tbl,s.col)=(c.tbl,c.col);
\echo الجدول 2. أعمدة كل قيمها من عشر خانات، ونسبة ما يجتاز خانة التحقق
SELECT tbl, col, n, round(100*shape10,1) AS ten_digits_pct, round(100*luhn,1) AS check_digit_pct FROM pdp.scan WHERE shape10>=.8 ORDER BY luhn DESC;
-- 4. الدور الفعلي لكل عمود. هذه قراءة بشرية، ولا يستنتجها أي نمط
CREATE TABLE pdp.role(tbl text, col text, role text, PRIMARY KEY(tbl,col));
INSERT INTO pdp.role SELECT split_part(x,'.',1), split_part(x,'.',2), 'معرّف مباشر' FROM unnest(ARRAY['beneficiary.nid','beneficiary.full_name','beneficiary.mobile','beneficiary.email','beneficiary.iban',
  'legacy_export.f1','legacy_export.f2','legacy_export.f5','staff.staff_name','staff.work_email','ticket.notes']) x;
INSERT INTO pdp.role SELECT split_part(x,'.',1), split_part(x,'.',2), 'معرّف غير مباشر' FROM unnest(ARRAY['beneficiary.gender','beneficiary.birth_date','beneficiary.city','beneficiary.district','beneficiary.edu_level',
  'legacy_export.f3','legacy_export.f7','staff.ext','staff.dept']) x;
INSERT INTO pdp.role SELECT split_part(x,'.',1), split_part(x,'.',2), 'بيانات حساسة' FROM unnest(ARRAY['visit.service_code']) x;
INSERT INTO pdp.role SELECT split_part(x,'.',1), split_part(x,'.',2), 'مفتاح داخلي' FROM unnest(ARRAY['beneficiary.ben_id','visit.ben_id','ticket.ben_id','staff.staff_no','visit.staff_no']) x;
INSERT INTO pdp.role SELECT tbl, col, CASE WHEN tbl IN ('facility','service') THEN 'ليست شخصية' ELSE 'شخصية بالارتباط' END FROM pdp.col ON CONFLICT DO NOTHING;
\echo الجدول 3. الكاشفان مقابل المعرّفات المباشرة الفعلية
WITH j AS (SELECT c.*, r.role='معرّف مباشر' AS t FROM pdp.col c JOIN pdp.role r USING(tbl,col))
SELECT d.detector, count(*) FILTER (WHERE d.hit) AS flagged, count(*) FILTER (WHERE d.hit AND t) AS correct, count(*) FILTER (WHERE t) AS actual,
       string_agg(tbl||'.'||col, ' ' ORDER BY tbl,pos) FILTER (WHERE d.hit AND NOT t) AS false_alarms,
       string_agg(tbl||'.'||col, ' ' ORDER BY tbl,pos) FILTER (WHERE t AND NOT d.hit) AS missed
FROM j, LATERAL (VALUES ('1 الاسم',by_name),('2 المحتوى',by_value IS NOT NULL),('3 أيهما',by_name OR by_value IS NOT NULL)) d(detector,hit) GROUP BY 1 ORDER BY 1;
\echo الجدول 4. أدوار الأعمدة
SELECT role, count(*) AS columns FROM pdp.role GROUP BY 1 ORDER BY 2 DESC;

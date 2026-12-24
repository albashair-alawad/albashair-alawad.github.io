\pset footer off
CREATE TABLE cat.dictionary(schema text, tbl text, col text, description text, codes text, owner text, level text); CREATE TABLE cat.owner(owner text, role_name text, active boolean);
CREATE TABLE cat.report(report text, title text, object text, cols text, owner text); CREATE TABLE cat.metric(metric text, object text, col text, definition text);
\copy cat.dictionary FROM 'data/dictionary.csv' CSV HEADER
\copy cat.owner FROM 'data/owner.csv' CSV HEADER
\copy cat.report FROM 'data/report.csv' CSV HEADER
\copy cat.metric FROM 'data/metric.csv' CSV HEADER
-- الشرح يُكتب في قاعدة البيانات نفسها، فينتقل معها ويقرؤه أي دليل
DO $$ DECLARE r record; BEGIN FOR r IN SELECT d.*, c.relkind FROM cat.dictionary d JOIN pg_class c ON c.oid=(d.schema||'.'||d.tbl)::regclass WHERE description<>'' LOOP
  EXECUTE format('COMMENT ON COLUMN %I.%I.%I IS %L', r.schema, r.tbl, r.col, r.description); END LOOP; END $$;
-- حصاد كامل: جداول وعروض وعروض مخزّنة، ومع كل عمود رقمه الثابت
CREATE TABLE cat.scan(scan_no int, schema text, tbl text, tbl_oid oid, kind text, col text, attnum int, dtype text, description text);
CREATE PROCEDURE cat.harvest(p_no int) LANGUAGE sql AS $$
INSERT INTO cat.scan SELECT p_no, n.nspname, r.relname, r.oid,
  CASE r.relkind WHEN 'v' THEN 'عرض' WHEN 'm' THEN 'عرض مخزّن' WHEN 'f' THEN 'جدول خارجي' ELSE 'جدول' END,
  a.attname, a.attnum, format_type(a.atttypid,a.atttypmod), col_description(r.oid,a.attnum)
FROM pg_attribute a JOIN pg_class r ON r.oid=a.attrelid JOIN pg_namespace n ON n.oid=r.relnamespace
WHERE n.nspname IN ('erp','hr','portal','stg','core','mart') AND r.relkind IN ('r','p','f','v','m') AND NOT r.relispartition
  AND a.attnum>0 AND NOT a.attisdropped $$;
CALL cat.harvest(1);
\echo الجدول 1. ما وُجد في كل مخطط
SELECT coalesce(schema,'المجموع') AS schema, count(DISTINCT schema||tbl) AS objects, count(*) AS columns FROM cat.scan WHERE scan_no=1 GROUP BY ROLLUP(schema) ORDER BY grouping(schema), min(array_position(ARRAY['erp','hr','portal','stg','core','mart'],schema));
-- الحصاد نفسه بطريقتين وبمستخدمين
DO $$ BEGIN IF EXISTS (SELECT FROM pg_roles WHERE rolname='mcm_scanner') THEN DROP OWNED BY mcm_scanner; DROP ROLE mcm_scanner; END IF; CREATE ROLE mcm_scanner; END $$;
GRANT USAGE ON SCHEMA erp, portal, stg, core, mart, cat TO mcm_scanner; GRANT SELECT ON ALL TABLES IN SCHEMA erp, portal, stg, core, mart TO mcm_scanner; REVOKE SELECT ON erp.vendor FROM mcm_scanner;
CREATE FUNCTION cat.count_info() RETURNS bigint LANGUAGE sql AS $$ SELECT count(*) FROM information_schema.columns WHERE table_schema IN ('erp','hr','portal','stg','core','mart') $$;
CREATE FUNCTION cat.count_pg() RETURNS bigint LANGUAGE sql AS $$ SELECT count(*) FROM pg_attribute a JOIN pg_class r ON r.oid=a.attrelid JOIN pg_namespace n ON n.oid=r.relnamespace WHERE n.nspname IN ('erp','hr','portal','stg','core','mart') AND r.relkind IN ('r','p','f','v','m') AND NOT r.relispartition AND a.attnum>0 AND NOT a.attisdropped $$;
\echo الجدول 2. عدد الأعمدة بحسب طريقة الحصاد ومن يشغّلها
SELECT 'المستخدم الأعلى' AS who, cat.count_info() AS information_schema, cat.count_pg() AS pg_catalog;
SET ROLE mcm_scanner; SELECT 'حساب الدليل، بلا صلاحية على جدولين' AS who, cat.count_info() AS information_schema, cat.count_pg() AS pg_catalog; RESET ROLE;
-- فحص الشرح: موجود، ثم مفيد
CREATE VIEW cat.doc AS SELECT s.schema, s.tbl, s.col, s.description, d.codes, d.owner,
 CASE WHEN s.description IS NULL THEN '1. بلا شرح'
      WHEN replace(replace(lower(s.description),'_',''),' ','') = replace(s.col,'_','') THEN '2. يكرر اسم العمود'
      WHEN s.description ~ '^(قيد الإعداد|لا يوجد|غير محدد|TBD)$' THEN '3. نص مؤقت'
      WHEN s.description NOT LIKE '% %' THEN '4. كلمة واحدة'
      ELSE '5. مفيد' END AS verdict
FROM cat.scan s LEFT JOIN cat.dictionary d ON (d.schema,d.tbl,d.col)=(s.schema,s.tbl,s.col) WHERE s.scan_no=1;
\echo الجدول 3. هل العمود مشروح؟ وهل الشرح مفيد؟
WITH x AS (SELECT *, CASE WHEN schema IN ('erp','hr','portal') THEN 'الأنظمة المصدرية' WHEN schema='stg' THEN 'منطقة التجهيز' WHEN schema='core' THEN 'المستودع' ELSE 'التقارير' END AS l FROM cat.doc)
SELECT coalesce(l,'المجموع') AS layer, count(*) AS columns,
 round(100.0*count(description)/count(*),1) AS described_pct, round(100.0*count(*) FILTER (WHERE verdict LIKE '5%')/count(*),1) AS useful_pct FROM x GROUP BY ROLLUP(l) ORDER BY grouping(l), min(array_position(ARRAY['erp','hr','portal','stg','core','mart'],schema));
\echo الجدول 4. الأحكام
SELECT verdict, count(*) AS columns, left(string_agg(schema||'.'||tbl||'.'||col, '، ' ORDER BY schema,tbl,col) FILTER (WHERE verdict !~ '^[15]'),200) AS examples FROM cat.doc GROUP BY 1 ORDER BY 1;
\echo الجدول 5. اسم واحد وثلاثة معانٍ
SELECT 'amt' AS col, 'erp.po' AS tbl, 'قيمة أمر الشراء قبل الضريبة' AS meaning, round(sum(amt)) AS total FROM erp.po UNION ALL SELECT 'amt','erp.inv','مبلغ الفاتورة شاملًا الضريبة',round(sum(amt)) FROM erp.inv UNION ALL SELECT 'amt','erp.pay','ما دُفع فعلًا',round(sum(amt)) FROM erp.pay;

\pset footer off
-- الشرح الموجود قد يكون خاطئًا. نقارن الرموز المكتوبة في القاموس بالقيم الموجودة فعلًا
CREATE TABLE cat.code_check(field text, documented text, actual text, undocumented text, rows_affected bigint);
CREATE PROCEDURE cat.check_codes() LANGUAGE plpgsql AS $$ DECLARE r record; BEGIN TRUNCATE cat.code_check; FOR r IN SELECT * FROM cat.dictionary WHERE codes<>'' LOOP
 EXECUTE format($q$INSERT INTO cat.code_check SELECT %L, %L, string_agg(v,'|' ORDER BY v),
   string_agg(v,'|' ORDER BY v) FILTER (WHERE v<>ALL(string_to_array(%L,'|'))),
   coalesce(sum(n) FILTER (WHERE v<>ALL(string_to_array(%L,'|'))),0)
 FROM (SELECT %I::text AS v, count(*) n FROM %I.%I GROUP BY 1) x$q$,
   r.schema||'.'||r.tbl||'.'||r.col, r.codes, r.codes, r.codes, r.col, r.schema, r.tbl); END LOOP; END $$;
CALL cat.check_codes();
\echo الجدول 1. الرموز الموثقة مقابل الموجودة
SELECT * FROM cat.code_check ORDER BY rows_affected DESC, field;
\echo الجدول 2. العدد المطلوب وفق افتراضات الدورة الثانية، محسوبًا على المعمل
WITH s AS (SELECT schema, count(*) AS columns, ceil(count(*)*0.10) AS required FROM cat.scan WHERE scan_no=1 AND schema IN ('erp','hr','portal') GROUP BY 1)
SELECT 'أعمدة تقنية في الأنظمة الثلاثة' AS item, sum(columns) AS n FROM s UNION ALL SELECT 'حقول أعمال مطلوبة: 10% من كل نظام، مقرّبة إلى أعلى', sum(required) FROM s UNION ALL SELECT 'مقاييس مطلوبة: ثلاثة أضعاف الأنظمة', 3*count(*) FROM s UNION ALL SELECT 'مقاييس معرّفة', (SELECT count(*) FROM cat.metric);

\pset footer off
-- ما لا يظهر في نص SQL يُكتب بيد من يعرفه: الإجراء الديناميكي، وخطوة بايثون
CREATE TABLE cat.manual_edge AS SELECT * FROM cat.edge WHERE false;
INSERT INTO cat.manual_edge VALUES
 ('erp','pay','inv_no','core','fact_payment','invoice_no','value','manual','يدوي: 25_payment.sql'),('erp','pay','pay_dt','core','fact_payment','paid_on','value','manual','يدوي: 25_payment.sql'),('erp','pay','amt','core','fact_payment','paid_amount','value','manual','يدوي: 25_payment.sql'),
 ('erp','pay','inv_no','core','fact_payment','paid_on','effect','manual','يدوي: 25_payment.sql'),('erp','pay','inv_no','core','fact_payment','paid_amount','effect','manual','يدوي: 25_payment.sql'),
 ('portal','survey','cr_no','core','vendor_score','cr_no','value','manual','يدوي: 30_score.py'),('portal','survey','score','core','vendor_score','score','value','manual','يدوي: 30_score.py'),('portal','survey','cr_no','core','vendor_score','score','effect','manual','يدوي: 30_score.py'),('portal','survey','cr_no','core','vendor_score','answers','effect','manual','يدوي: 30_score.py');
CREATE VIEW cat.all_edge AS SELECT * FROM cat.edge UNION ALL SELECT * FROM cat.manual_edge;
CREATE TABLE cat.guess(method text, from_schema text, from_table text, from_col text, to_schema text, to_table text, to_col text);
INSERT INTO cat.guess SELECT DISTINCT 'أ. تطابق الاسم', a.schema,a.tbl,a.col, b.schema,b.tbl,b.col FROM cat.scan a JOIN cat.scan b ON a.col=b.col AND a.scan_no=1 AND b.scan_no=1 WHERE a.schema IN ('erp','hr','portal') AND b.schema='mart';
-- فهرس قاعدة البيانات يعرف أعمدة كل عرض، لا أعمدة كل ناتج، ولا يعرف أوامر التحميل
INSERT INTO cat.guess WITH RECURSIVE e AS (SELECT DISTINCT u.table_schema::text fs,u.table_name::text ft,u.column_name::text fc,u.view_schema::text ts,u.view_name::text tt,s.col tc FROM information_schema.view_column_usage u JOIN cat.scan s ON s.scan_no=1 AND (s.schema,s.tbl)=(u.view_schema,u.view_name)),
 p AS (SELECT * FROM e UNION SELECT e.fs,e.ft,e.fc,p.ts,p.tt,p.tc FROM p JOIN e ON (e.ts,e.tt,e.tc)=(p.fs,p.ft,p.fc)) SELECT 'ب. فهرس قاعدة البيانات',* FROM p WHERE fs IN ('erp','hr','portal') AND ts='mart';
CREATE FUNCTION cat.trace(p_effect boolean, p_manual boolean) RETURNS TABLE(fs text,ft text,fc text,ts text,tt text,tc text) LANGUAGE sql AS $$
 WITH RECURSIVE e AS (SELECT * FROM cat.edge UNION ALL SELECT * FROM cat.manual_edge WHERE p_manual),
 p AS (SELECT from_schema fs,from_table ft,from_col fc,to_schema ts,to_table tt,to_col tc FROM e WHERE to_schema='mart' AND (p_effect OR kind='value')
   UNION SELECT e.from_schema,e.from_table,e.from_col,p.ts,p.tt,p.tc FROM p JOIN e ON (e.to_schema,e.to_table,e.to_col)=(p.fs,p.ft,p.fc) WHERE p_effect OR e.kind='value')
 SELECT * FROM p WHERE fs IN ('erp','hr','portal') $$;
INSERT INTO cat.guess SELECT 'ج. قراءة SQL، مصدر القيمة',* FROM cat.trace(false,false);
INSERT INTO cat.guess SELECT 'د. ومعها الشروط والربط',* FROM cat.trace(true,false);
INSERT INTO cat.guess SELECT 'هـ. ومعها الإدخال اليدوي',* FROM cat.trace(true,true);
\echo الجدول 1. كل طريقة مقابل العلاقات التي أثبتها تغيير البيانات
SELECT m AS method, count(g.*) AS claimed, count(t.*) FILTER (WHERE g.method IS NOT NULL) AS confirmed, (SELECT count(*) FROM cat.truth) AS proven,
 round(100.0*count(t.*) FILTER (WHERE g.method IS NOT NULL)/(SELECT count(*) FROM cat.truth),1) AS recall_pct, round(100.0*count(t.*) FILTER (WHERE g.method IS NOT NULL)/nullif(count(g.*),0),1) AS confirmed_pct
FROM unnest(ARRAY['أ. تطابق الاسم','ب. فهرس قاعدة البيانات','ج. قراءة SQL، مصدر القيمة','د. ومعها الشروط والربط','هـ. ومعها الإدخال اليدوي']) m LEFT JOIN cat.guess g ON g.method=m
LEFT JOIN cat.truth t USING(from_schema,from_table,from_col,to_schema,to_table,to_col) GROUP BY 1 ORDER BY 1;
\echo الجدول 2. ما فات الطريقة د
SELECT t.from_schema||'.'||t.from_table||'.'||t.from_col AS source_column, count(*) AS missed FROM cat.truth t LEFT JOIN cat.guess g ON g.method LIKE 'د%' AND (g.from_schema,g.from_table,g.from_col,g.to_schema,g.to_table,g.to_col)=(t.from_schema,t.from_table,t.from_col,t.to_schema,t.to_table,t.to_col) WHERE g.method IS NULL GROUP BY 1 ORDER BY 2 DESC,1;
\echo الجدول 3. علاقات أعلنتها الطريقة هـ ولم يثبتها التغيير
SELECT g.from_schema||'.'||g.from_table||'.'||g.from_col AS source_column, count(*) AS n, string_agg(g.to_table||'.'||g.to_col,'، ' ORDER BY g.to_table,g.to_col) AS report_columns FROM cat.guess g LEFT JOIN cat.truth t USING(from_schema,from_table,from_col,to_schema,to_table,to_col) WHERE g.method LIKE 'هـ%' AND t.from_col IS NULL GROUP BY 1 ORDER BY 1;
\echo الجدول 4. أعمدة مصدرية لا يصل منها شيء إلى أي تقرير
SELECT string_agg(schema||'.'||tbl||'.'||col,'، ' ORDER BY schema,tbl,col) AS unused, count(*) FROM cat.scan s WHERE scan_no=1 AND schema IN ('erp','hr','portal') AND NOT EXISTS (SELECT FROM cat.guess g WHERE g.method LIKE 'هـ%' AND (g.from_schema,g.from_table,g.from_col)=(s.schema,s.tbl,s.col));
\echo الجدول 5. كم عمودًا في التقارير تغيّر عند تغيير كل عمود مصدري؟ في كل التجارب معًا، ثم في كل تجربة
SELECT t.from_schema||'.'||t.from_table||'.'||t.from_col AS source_column, count(*) AS changed_in_any, (SELECT string_agg(changed::text,'، ' ORDER BY no) FROM cat.trial x WHERE x.field=t.from_schema||'.'||t.from_table||'.'||t.from_col) AS per_trial FROM cat.truth t GROUP BY 1,t.from_schema,t.from_table,t.from_col ORDER BY 2 DESC,1;

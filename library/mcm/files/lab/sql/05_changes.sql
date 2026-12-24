\pset footer off
\echo الجدول 1. ما كشفته كل مقارنة، وما حدث للتحميل
SELECT no, change, shape_diff, content_diff, unmatched, load_result FROM cat.change WHERE no>0 ORDER BY no;
\echo الجدول 2. أعمدة التقارير: المتوقع من خط النسب والمتغير فعلًا، وثلاثة أرقام من التقارير
SELECT no, change, predicted, changed, unpredicted, net_spend, top_vendors, open_amount FROM cat.change ORDER BY no;
\echo الجدول 3. المراكز في تقرير أفضل الموردين بعد زيادة خُمس الفواتير 10%
TABLE cat.moved;
-- مسحان متتاليان: ماذا يرى من يقارن بالاسم، ومن يقارن بالرقم الثابت؟
BEGIN; ALTER TABLE erp.inv RENAME COLUMN due_dt TO due_date; CALL cat.harvest(2);
\echo الجدول 4. إعادة التسمية في مقارنة بالاسم
SELECT coalesce(a.col,b.col) AS col, CASE WHEN b.col IS NULL THEN 'حُذف' ELSE 'أُضيف' END AS reading FROM (SELECT * FROM cat.scan WHERE scan_no=1) a FULL JOIN (SELECT * FROM cat.scan WHERE scan_no=2) b USING(schema,tbl,col) WHERE a.col IS NULL OR b.col IS NULL ORDER BY 1;
\echo الجدول 5. إعادة التسمية في مقارنة برقم العمود، ومعها بقاء الشرح
SELECT a.schema||'.'||a.tbl AS tbl, a.attnum, a.col AS old_name, b.col AS new_name, b.description FROM cat.scan a JOIN cat.scan b USING(tbl_oid,attnum) WHERE a.scan_no=1 AND b.scan_no=2 AND a.col<>b.col;
ROLLBACK;
\echo الجدول 6. من يُبلَّغ عند تغيير مبلغ الفاتورة وعند تغيير القطاع؟
SELECT g.from_table||'.'||g.from_col AS source_column, r.report, r.title, r.owner, string_agg(g.to_col,'، ' ORDER BY g.to_col) AS columns
FROM cat.guess g JOIN cat.report r ON r.object=g.to_table AND g.to_col=ANY(string_to_array(r.cols,'|')) WHERE g.method LIKE 'هـ%' AND (g.from_schema,g.from_table,g.from_col) IN (('erp','inv','amt'),('hr','dept','sector')) GROUP BY 1,2,3,4 ORDER BY 1,2;

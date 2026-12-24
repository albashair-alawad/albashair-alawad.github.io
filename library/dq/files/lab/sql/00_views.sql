\echo التنميط: صف لكل عمود في كل نظام
SELECT src, col, n, filled, filled_pct, distinct_vals, min_len, max_len, shapes FROM dq.profile ORDER BY col, src;
\echo قيم تتكرر في عمود معرّف
SELECT * FROM dq.repeated ORDER BY times DESC;
\echo الاكتمال الظاهر والاكتمال الفعلي للسجل التجاري
SELECT src, count(*) AS n, round(100.0*avg((cr_no IS NOT NULL)::int),1) AS apparent_pct,
       round(100.0*avg((cr_no IS NOT NULL AND cr_no NOT IN ('0000000000','1111111111'))::int),1) AS real_pct
FROM dq.supplier WHERE src IN ('CRM','FIN') GROUP BY 1 ORDER BY 1;
\echo أيام تجمّع فيها التعديل
SELECT src, updated_at, updated_by, count(*) AS n FROM dq.supplier GROUP BY 1,2,3 HAVING count(*)>=10 ORDER BY 4 DESC;
\echo الطول الشاذ في الرقم الضريبي
SELECT src, length(vat_no) AS len, count(*) AS n FROM dq.supplier WHERE vat_no IS NOT NULL GROUP BY 1,2 ORDER BY 1,2;
\echo أسماء ليست أسماء
SELECT src_key, coalesce(name_ar,'(فارغ)') AS name_ar FROM dq.supplier WHERE coalesce(length(name_ar),0)<8 ORDER BY 1;
\echo هل في كل فاتورة مورد معروف؟
SELECT count(*) AS invoices, count(*) FILTER (WHERE s.src_key IS NULL) AS orphan FROM dq.invoice i LEFT JOIN dq.supplier s ON s.src='FIN' AND s.src_key=i.fin_key;

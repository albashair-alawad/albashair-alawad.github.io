-- متوسط الدرجات مقابل سؤال الاستخدام: كم مبلغًا مستحقًا يمكن صرفه اليوم دون مراجعة؟
SELECT round(avg(score),1) AS average_score, min(score) AS lowest, max(score) AS highest FROM dq.scorecard WHERE run_at='2026-12-15 06:00+03';
WITH open AS (SELECT fin_key, sum(open_amount) AS amount FROM dq.invoice GROUP BY 1),
     bad  AS (SELECT DISTINCT src_key FROM dq.violation WHERE run_at='2026-12-15 06:00+03' AND src='FIN' AND rule_id IN ('R04','R08','R11')),
     nocr AS (SELECT src_key FROM dq.supplier WHERE src='FIN' AND NULLIF(cr_no,'') IS NULL)
SELECT count(*) AS suppliers_with_open_invoices,
       count(*) FILTER (WHERE b.src_key IS NULL AND n.src_key IS NULL) AS payable_now,
       round(100.0*avg((b.src_key IS NULL AND n.src_key IS NULL)::int),1) AS pct_suppliers,
       sum(amount) AS open_amount, sum(amount) FILTER (WHERE b.src_key IS NULL AND n.src_key IS NULL) AS payable_amount,
       round(100.0*sum(amount) FILTER (WHERE b.src_key IS NULL AND n.src_key IS NULL)/sum(amount),1) AS pct_amount
FROM open o LEFT JOIN bad b ON b.src_key=o.fin_key LEFT JOIN nocr n ON n.src_key=o.fin_key;
SELECT reason, count(*) AS suppliers, sum(amount) AS amount FROM (
  SELECT fin_key, sum(open_amount) AS amount FROM dq.invoice GROUP BY 1) o
JOIN LATERAL (SELECT rule_id AS reason FROM dq.violation v WHERE v.run_at='2026-12-15 06:00+03' AND v.src='FIN' AND v.src_key=o.fin_key AND rule_id IN ('R04','R08','R11')
              UNION ALL SELECT 'R01' FROM dq.supplier s WHERE s.src='FIN' AND s.src_key=o.fin_key AND NULLIF(cr_no,'') IS NULL) r ON true
GROUP BY 1 ORDER BY 1;

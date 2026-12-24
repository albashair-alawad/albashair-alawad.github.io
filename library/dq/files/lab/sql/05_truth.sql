-- ممكن في المعمل فقط: مقارنة ما تقوله القواعد بالحقيقة المعروفة
CREATE OR REPLACE VIEW dq.checked AS
SELECT s.*, l.entity_id, e.cr_no AS t_cr, e.vat_no AS t_vat, e.iban AS t_iban, e.phone AS t_phone, e.city AS t_city, e.postal_code AS t_pc
FROM dq.supplier s JOIN truth.link l USING (src,src_key) JOIN truth.entity e USING (entity_id);

-- قيمة سليمة الصيغة وليست القيمة الصحيحة
SELECT 'السجل التجاري' AS field, count(*) AS valid_format, count(*) FILTER (WHERE cr_no<>t_cr) AS wrong, round(100.0*avg((cr_no=t_cr)::int),1) AS accurate_pct FROM dq.checked WHERE cr_no ~ '^9900[0-9]{6}$'
UNION ALL SELECT 'الرقم الضريبي', count(*), count(*) FILTER (WHERE vat_no<>t_vat), round(100.0*avg((vat_no=t_vat)::int),1) FROM dq.checked WHERE vat_no ~ '^3999[0-9]{10}3$'
UNION ALL SELECT 'الآيبان', count(*), count(*) FILTER (WHERE iban<>t_iban), round(100.0*avg((iban=t_iban)::int),1) FROM dq.checked WHERE iban ~ '^SA[0-9]{22}$'
UNION ALL SELECT 'الهاتف', count(*), count(*) FILTER (WHERE phone<>t_phone), round(100.0*avg((phone=t_phone)::int),1) FROM dq.checked WHERE phone ~ '^0110[0-9]{6}$'
UNION ALL SELECT 'الرمز البريدي', count(*), count(*) FILTER (WHERE postal_code<>t_pc), round(100.0*avg((postal_code=t_pc)::int),1) FROM dq.checked WHERE postal_code ~ '^[0-9]{5}$';

-- هل تكتشف قواعد الانفراد تكرارًا فعليًا؟
SELECT v.rule_id, count(*) AS flagged,
       count(*) FILTER (WHERE same.n>1) AS real_duplicate, count(*) FILTER (WHERE same.n=1) AS false_alarm
FROM dq.violation v JOIN dq.checked c USING (src,src_key)
JOIN LATERAL (SELECT count(*) AS n FROM dq.checked o WHERE o.src=c.src AND o.entity_id=c.entity_id) same ON true
WHERE v.rule_id IN ('R08','R09') AND v.run_at='2026-12-15 06:00+03' GROUP BY 1 ORDER BY 1;

-- ما الذي فات قاعدة الانفراد؟
WITH dup AS (SELECT src, src_key FROM (SELECT src,src_key,count(*) OVER (PARTITION BY src,entity_id) n FROM dq.checked) x WHERE n>1)
SELECT count(*) AS real_duplicates, count(*) FILTER (WHERE EXISTS (SELECT FROM dq.violation v WHERE v.rule_id='R08' AND v.run_at='2026-12-15 06:00+03' AND v.src=dup.src AND v.src_key=dup.src_key)) AS caught_by_r08,
 count(*) FILTER (WHERE EXISTS (SELECT FROM dq.violation v WHERE v.rule_id IN ('R08','R09') AND v.run_at='2026-12-15 06:00+03' AND v.src=dup.src AND v.src_key=dup.src_key)) AS caught_by_either FROM dup;

-- الجدة: العمود الخطأ يعطي نتيجة أجمل
SELECT src, count(*) AS n, count(*) FILTER (WHERE confirmed_at >= date '2026-12-15'-interval '12 months') AS by_confirmed,
       count(*) FILTER (WHERE updated_at >= date '2026-12-15'-interval '12 months') AS by_updated,
       round(100.0*avg((confirmed_at >= date '2026-12-15'-interval '12 months')::int),1) AS pct_confirmed,
       round(100.0*avg((updated_at >= date '2026-12-15'-interval '12 months')::int),1) AS pct_updated
FROM dq.supplier GROUP BY ROLLUP(src) ORDER BY src;

-- هل لقاعدة الجدة معنى؟ دقة الهاتف بحسب عمر آخر تحقق
SELECT CASE WHEN confirmed_at >= date '2026-12-15'-interval '12 months' THEN 'خلال سنة' ELSE 'أقدم من سنة' END AS last_confirmed,
       count(*) AS phones, count(*) FILTER (WHERE phone<>t_phone) AS wrong, round(100.0*avg((phone=t_phone)::int),1) AS accurate_pct
FROM dq.checked WHERE phone ~ '^0110[0-9]{6}$' GROUP BY 1 ORDER BY 4 DESC;

-- المكررات التي فاتت القاعدتين: ما الذي يجمعها؟ وماذا لو أضفنا قاعدة انفراد على الهاتف؟
WITH dup AS (SELECT * FROM (SELECT c.*, count(*) OVER (PARTITION BY src,entity_id) AS n FROM dq.checked c) x WHERE n>1),
     missed AS (SELECT * FROM dup d WHERE NOT EXISTS (SELECT FROM dq.violation v WHERE v.rule_id IN ('R08','R09') AND v.run_at='2026-12-15 06:00+03' AND v.src=d.src AND v.src_key=d.src_key))
SELECT src, count(*) AS missed, count(*) FILTER (WHERE EXISTS (SELECT FROM dup o WHERE o.src=m.src AND o.entity_id=m.entity_id AND o.src_key<>m.src_key AND o.phone=m.phone)) AS same_phone
FROM missed m GROUP BY 1;
SELECT count(*) AS flagged_by_phone, count(*) FILTER (WHERE n>1) AS real_duplicate, count(*) FILTER (WHERE n=1) AS false_alarm FROM
 (SELECT count(*) OVER (PARTITION BY src,entity_id) AS n, count(*) OVER (PARTITION BY src,phone) AS p, phone, src FROM dq.checked) x
WHERE src='CRM' AND phone IS NOT NULL AND p>1;

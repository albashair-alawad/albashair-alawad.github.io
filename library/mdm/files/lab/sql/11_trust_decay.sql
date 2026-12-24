-- 11: محاكاة درجة ثقة تتناقص خطيًا (قيم الثقة هنا اختيار توضيحي) على هاتف منشأة G0163
-- الثقة = الأعلى - (الأعلى - الأدنى) × min(العمر ÷ مدة التناقص، 1)
WITH cfg(src, max_t, min_t, decay_days) AS (VALUES ('PRT',80,40,730), ('FIN',80,40,730), ('CRM',70,20,730)),
v AS (SELECT s.src, s.src_key, s.phone, s.updated_at, s.confirmed_at, c.*, DATE '2026-12-24' - s.updated_at AS age_u, DATE '2026-12-24' - s.confirmed_at AS age_c
      FROM mdm.xref x JOIN mdm.std s USING (src,src_key) JOIN cfg c USING (src) WHERE x.golden_id='G0163' AND s.phone IS NOT NULL)
SELECT src_key, phone, age_u AS age_by_update, round(max_t-(max_t-min_t)*least(age_u::numeric/decay_days,1),1) AS trust_by_update,
       age_c AS age_by_confirm, round(max_t-(max_t-min_t)*least(age_c::numeric/decay_days,1),1) AS trust_by_confirm FROM v ORDER BY 1;

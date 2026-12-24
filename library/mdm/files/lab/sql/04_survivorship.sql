-- 04: قواعد البقاء: تُقرأ من جدول إعداد، ويُحفظ لكل قيمة نسبها
CREATE TABLE mdm.survivorship_rule (attribute text PRIMARY KEY, strategy text NOT NULL
  CHECK (strategy IN ('source_priority','most_recent','agree_or_review')));
INSERT INTO mdm.survivorship_rule VALUES
 ('legal_name','source_priority'), ('unified_no','source_priority'), ('cr_no','source_priority'),
 ('vat_no','source_priority'), ('address','most_recent'), ('phone','most_recent'), ('iban','agree_or_review');

CREATE TABLE mdm.source_rank (attribute text, src text, rank int, PRIMARY KEY (attribute, src));
INSERT INTO mdm.source_rank
SELECT a, s, r FROM unnest(ARRAY['legal_name','unified_no','cr_no','address','phone','iban']) a,
     (VALUES ('PRT',1),('FIN',2),('CRM',3)) v(s,r)
UNION ALL VALUES ('vat_no','FIN',1),('vat_no','PRT',2),('vat_no','CRM',3);

-- المرشحون: صف لكل قيمة. العنوان مرشح واحد لا ثلاثة، حتى لا تُركَّب مدينة من نظام ورمز بريدي من آخر
CREATE VIEW mdm.candidate AS
SELECT x.golden_id, c.attribute, c.value, c.complete, s.src, s.src_key, s.confirmed_at
FROM mdm.xref x JOIN mdm.std s USING (src, src_key)
CROSS JOIN LATERAL (VALUES
  ('legal_name', s.name_ar, true), ('unified_no', s.unified_no, true), ('cr_no', s.cr_no, true),
  ('vat_no', s.vat_no, true), ('phone', s.phone, true), ('iban', s.iban, true),
  ('address', concat_ws(' | ', s.city, s.district, s.postal_code), s.district IS NOT NULL AND s.postal_code IS NOT NULL)
) c(attribute, value, complete)
WHERE c.value IS NOT NULL;

CREATE VIEW mdm.golden_value AS
WITH ranked AS (
  SELECT c.*, r.strategy, count(*) OVER w AS n_sources,
         min(c.value) OVER w <> max(c.value) OVER w AS conflict,
         row_number() OVER (PARTITION BY c.golden_id, c.attribute ORDER BY
           CASE WHEN r.strategy = 'most_recent' AND c.complete THEN 0 ELSE 1 END,  -- المكتمل قبل الناقص
           CASE WHEN r.strategy = 'most_recent' THEN c.confirmed_at END DESC,     -- الأحدث تحققًا
           k.rank, c.confirmed_at DESC, c.src_key) AS rn                          -- ثم الترتيب، ثم فاصل ثابت
  FROM mdm.candidate c JOIN mdm.survivorship_rule r USING (attribute)
  JOIN mdm.source_rank k USING (attribute, src)
  WINDOW w AS (PARTITION BY c.golden_id, c.attribute))
SELECT r.golden_id, r.attribute,
  CASE WHEN o.value IS NOT NULL THEN o.value
       WHEN r.strategy = 'agree_or_review' AND r.conflict THEN NULL ELSE r.value END AS value,
  CASE WHEN o.value IS NOT NULL THEN 'override'
       WHEN r.strategy = 'agree_or_review' AND r.conflict THEN 'review' ELSE 'auto' END AS status,
  r.strategy, r.src, r.src_key, r.confirmed_at, r.n_sources, r.conflict
FROM ranked r
LEFT JOIN hub.override o ON o.golden_id = r.golden_id AND o.attribute = r.attribute
     AND (o.expires_on IS NULL OR o.expires_on >= DATE '2026-12-24')
WHERE r.rn = 1;

CREATE TABLE mdm.golden AS
SELECT golden_id,
  max(value) FILTER (WHERE attribute='legal_name') AS legal_name, max(value) FILTER (WHERE attribute='unified_no') AS unified_no,
  max(value) FILTER (WHERE attribute='cr_no') AS cr_no, max(value) FILTER (WHERE attribute='vat_no') AS vat_no,
  max(value) FILTER (WHERE attribute='address') AS address, max(value) FILTER (WHERE attribute='phone') AS phone,
  max(value) FILTER (WHERE attribute='iban') AS iban
FROM mdm.golden_value GROUP BY golden_id;
ALTER TABLE mdm.golden ADD PRIMARY KEY (golden_id);

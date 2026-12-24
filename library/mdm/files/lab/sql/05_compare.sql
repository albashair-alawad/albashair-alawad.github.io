-- مقارنة المصدر بالهدف، تُستدعى قبل المعالجة وبعدها
DROP TABLE IF EXISTS rec.break;
-- المقارنة صفًا بصف وحقلًا بحقل. IS DISTINCT FROM لأن مقارنة NULL بعلامة <> لا تعيد صحيحًا ولا خطأ
CREATE TABLE rec.break AS
SELECT golden_id, 'MISSING_TARGET' AS type, NULL::text AS field, s.legal_name AS source_value, NULL::text AS target_value
  FROM rec.src s LEFT JOIN rec.tgt t USING (golden_id) WHERE t.golden_id IS NULL
UNION ALL SELECT golden_id, 'MISSING_SOURCE', NULL, NULL, t.legal_name
  FROM rec.tgt t LEFT JOIN rec.src s USING (golden_id) WHERE s.golden_id IS NULL
UNION ALL SELECT golden_id, 'RECORD_DIFF', v.field, v.a, v.b
  FROM rec.src s JOIN rec.tgt t USING (golden_id)
  CROSS JOIN LATERAL (VALUES ('legal_name',s.legal_name,t.legal_name), ('vat_no',s.vat_no,t.vat_no),
     ('postal_code',s.postal_code,t.postal_code), ('balance',s.balance::text,t.balance::text)) v(field,a,b)
  WHERE v.a IS DISTINCT FROM v.b;

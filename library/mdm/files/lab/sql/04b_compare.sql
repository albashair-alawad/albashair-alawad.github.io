-- مقارنة ثلاث طرق للبقاء بالحقيقة المعروفة (لأن البيانات مولّدة)
CREATE TEMP TABLE ent AS SELECT DISTINCT ON (x.golden_id) x.golden_id, e.*
 FROM mdm.xref x JOIN truth.link l USING (src,src_key) JOIN truth.entity e USING (entity_id) ORDER BY 1, l.entity_id;
CREATE TEMP TABLE multi AS SELECT golden_id FROM mdm.xref GROUP BY 1 HAVING count(*)>1;
CREATE TEMP TABLE res(way text, golden_id text, phone text, address text, vat_no text, name_ar text);
-- أ: السجل الأحدث تعديلًا يفوز كله
INSERT INTO res SELECT DISTINCT ON (golden_id) 'A',golden_id,phone,concat_ws(' | ',city,district,postal_code),vat_no,name_ar
 FROM mdm.xref JOIN mdm.std USING (src,src_key) ORDER BY golden_id, updated_at DESC, src_key;
-- ب: كل حقل على حدة، الأحدث تعديلًا غير الفارغ
INSERT INTO res SELECT 'B', golden_id,
 (array_agg(phone ORDER BY updated_at DESC, src_key) FILTER (WHERE phone IS NOT NULL))[1],
 concat_ws(' | ',(array_agg(city ORDER BY updated_at DESC, src_key) FILTER (WHERE city IS NOT NULL))[1],
  (array_agg(district ORDER BY updated_at DESC, src_key) FILTER (WHERE district IS NOT NULL))[1],
  (array_agg(postal_code ORDER BY updated_at DESC, src_key) FILTER (WHERE postal_code IS NOT NULL))[1]),
 (array_agg(vat_no ORDER BY updated_at DESC, src_key) FILTER (WHERE vat_no IS NOT NULL))[1],
 (array_agg(name_ar ORDER BY updated_at DESC, src_key))[1]
 FROM mdm.xref JOIN mdm.std USING (src,src_key) GROUP BY golden_id;
-- ج: القواعد حسب الخاصية
INSERT INTO res SELECT 'C',golden_id,phone,address,vat_no,legal_name FROM mdm.golden;
SELECT way, count(*) n,
 count(*) FILTER (WHERE r.phone=e.phone) phone_ok,
 count(*) FILTER (WHERE r.address=concat_ws(' | ',e.city,e.district,e.postal_code)) address_ok,
 count(*) FILTER (WHERE r.vat_no=e.vat_no) vat_ok,
 count(*) FILTER (WHERE r.name_ar=e.legal_name) name_ok,
 count(*) FILTER (WHERE NOT EXISTS (SELECT 1 FROM mdm.xref x JOIN mdm.std s USING (src,src_key) WHERE x.golden_id=r.golden_id
    AND concat_ws(' | ',s.city,s.district,s.postal_code)=r.address)) address_in_no_source
FROM res r JOIN ent e USING (golden_id) JOIN multi USING (golden_id) GROUP BY way ORDER BY way;
SELECT status, count(*) FROM mdm.golden_value WHERE attribute='iban' GROUP BY 1 ORDER BY 1;
SELECT attribute, strategy, count(*) AS golden_values, count(*) FILTER (WHERE conflict) AS conflicts FROM mdm.golden_value GROUP BY 1,2 ORDER BY 4 DESC, 1;

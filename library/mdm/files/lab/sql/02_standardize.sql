-- 02: التوحيد والتحقق قبل المطابقة
CREATE FUNCTION mdm.norm_name(t text) RETURNS text LANGUAGE sql IMMUTABLE AS $$
  SELECT btrim(regexp_replace(
           regexp_replace(
             regexp_replace(
               translate(coalesce(t,''), 'أإآىةـ', 'ااايه'),        -- الألف والياء والتاء المربوطة، وحذف التطويل
               '[\u064B-\u0652]', '', 'g'),                          -- حذف التشكيل
             '(^| )(شركه|موسسه|مؤسسه|المحدوده|ذ\.?\s?م\.?\s?م\.?)(?= |$)', ' ', 'g'),  -- الشكل النظامي ليس جزءًا مميزًا
           '\s+', ' ', 'g'))
$$;

-- القيمة الوهمية ليست قيمة: أصفار، تكرار رقم واحد، أو رقم ضريبي افتراضي
CREATE FUNCTION mdm.clean_id(v text, pattern text) RETURNS text LANGUAGE sql IMMUTABLE AS $$
  SELECT CASE WHEN v ~ pattern AND v !~ '^(\d)\1+$' AND v <> '300000000000003' THEN v END
$$;

CREATE TABLE mdm.std AS
SELECT src, src_key, name_ar, mdm.norm_name(name_ar) AS name_key,
       mdm.clean_id(unified_no, '^7\d{9}$')   AS unified_no,
       mdm.clean_id(cr_no,      '^\d{10}$')   AS cr_no,
       mdm.clean_id(vat_no,     '^3\d{13}3$') AS vat_no,
       nullif(iban,'') AS iban, nullif(city,'') AS city, nullif(district,'') AS district,
       CASE WHEN postal_code ~ '^\d{5}$' THEN postal_code END AS postal_code,
       CASE WHEN phone ~ '^0\d{9}$' THEN phone END AS phone,
       confirmed_at, updated_at, updated_by
FROM stg.source_record;
ALTER TABLE mdm.std ADD PRIMARY KEY (src, src_key);

-- ما لا اسم له لا يدخل المطابقة، ويُسجَّل سبب رفضه
CREATE TABLE mdm.rejected AS
SELECT src, src_key, name_ar, 'اسم فارغ أو تجريبي' AS reason FROM mdm.std
WHERE length(name_key) < 4 OR name_key IN ('اختبار','test');
DELETE FROM mdm.std s USING mdm.rejected r WHERE (s.src,s.src_key)=(r.src,r.src_key);

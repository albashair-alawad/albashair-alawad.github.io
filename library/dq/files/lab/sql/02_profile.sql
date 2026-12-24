-- التنميط: يصف ما هو موجود، ولا يحكم عليه بعد
CREATE FUNCTION dq.shape(v text) RETURNS text LANGUAGE sql IMMUTABLE AS
$$ SELECT regexp_replace(regexp_replace(regexp_replace(v,'[0-9]','9','g'),'[A-Za-z]','A','g'),'[ء-ي]','ع','g') $$;

-- صف لكل عمود في كل نظام
CREATE VIEW dq.long AS
SELECT s.src, s.src_key, a.col, NULLIF(btrim(a.val),'') AS val
FROM dq.supplier s CROSS JOIN LATERAL (VALUES ('name_ar',name_ar),('unified_no',unified_no),('cr_no',cr_no),('vat_no',vat_no),
  ('iban',iban),('city',city),('district',district),('postal_code',postal_code),('phone',phone)) a(col,val);

CREATE TABLE dq.profile AS
SELECT src, col, count(*) AS n, count(val) AS filled,
       round(100.0*count(val)/count(*),1) AS filled_pct,
       count(DISTINCT val) AS distinct_vals,
       min(length(val)) AS min_len, max(length(val)) AS max_len,
       mode() WITHIN GROUP (ORDER BY dq.shape(val)) AS common_shape,
       count(DISTINCT dq.shape(val)) AS shapes
FROM dq.long GROUP BY src, col;

-- القيمة التي تتكرر أكثر مما يجوز لمعرّف
CREATE TABLE dq.repeated AS
SELECT src, col, val, count(*) AS times
FROM dq.long WHERE val IS NOT NULL AND col IN ('unified_no','cr_no','vat_no','iban','phone')
GROUP BY src, col, val HAVING count(*) >= 5;

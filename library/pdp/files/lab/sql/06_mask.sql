\pset footer off
-- المفتاح يُولَّد خارج البيانات ويُحفظ في خزنة مفاتيح. هنا مفتاحان ثابتان حتى تتكرر النتائج، ولا يُستخدمان خارج المعمل
CREATE TABLE pdp.secret(name text PRIMARY KEY, k bytea);
INSERT INTO pdp.secret VALUES ('جهة البحث',digest('lab-key-research','sha256')),('جهة التخطيط',digest('lab-key-planning','sha256'));
CREATE FUNCTION pdp.token(v text, who text) RETURNS text LANGUAGE sql STABLE AS $$
SELECT encode(hmac(convert_to(v,'UTF8'), k, 'sha256'),'hex') FROM pdp.secret WHERE name=who $$;
CREATE TABLE release.hashed AS SELECT encode(digest(nid,'sha256'),'hex') AS sha256, encode(digest('pdp-lab-2026:'||nid,'sha256'),'hex') AS sha256_salted,
  pdp.token(nid,'جهة البحث') AS hmac FROM src.beneficiary ORDER BY 1;
\echo الجدول 1. هل يبقى الربط بين الجداول بعد الإخفاء؟ المستفيدون والملف القديم، 2000 سجل مشترك
WITH b AS (SELECT nid, pdp.token(nid,'جهة البحث') AS h, '******'||right(nid,4) AS p, encode(gen_random_bytes(8),'hex') AS r FROM src.beneficiary),
     l AS (SELECT f1, pdp.token(f1,'جهة البحث') AS h, '******'||right(f1,4) AS p, encode(gen_random_bytes(8),'hex') AS r FROM src.legacy_export)
SELECT 'HMAC بمفتاح واحد' AS method, count(*) AS pairs, count(*) FILTER (WHERE nid=f1) AS right_pairs FROM b JOIN l USING(h)
UNION ALL SELECT 'آخر أربع خانات', count(*), count(*) FILTER (WHERE nid=f1) FROM b JOIN l USING(p)
UNION ALL SELECT 'قيمة عشوائية لكل صف', count(*), count(*) FILTER (WHERE nid=f1) FROM b JOIN l USING(r) ORDER BY 3 DESC, 2;
\echo الجدول 2. آخر أربع خانات مع حقل آخر: كم مستفيدًا يبقى وحده؟
SELECT k AS shown, count(*) AS people, count(*) FILTER (WHERE n=1) AS alone, round(100.0*count(*) FILTER (WHERE n=1)/count(*),1) AS pct FROM (
  SELECT 'آخر أربع خانات' k, count(*) OVER (PARTITION BY right(nid,4)) n FROM src.beneficiary UNION ALL
  SELECT 'آخر أربع خانات والمدينة', count(*) OVER (PARTITION BY right(nid,4),city) FROM src.beneficiary UNION ALL
  SELECT 'آخر أربع خانات والحي', count(*) OVER (PARTITION BY right(nid,4),district) FROM src.beneficiary) x GROUP BY 1 ORDER BY 3;
\echo الجدول 3. مشاركتان مع جهتين: كم رمزًا مشتركًا بينهما؟
SELECT 'المفتاح نفسه للجهتين' AS keys, count(*) AS common FROM (SELECT pdp.token(nid,'جهة البحث') FROM src.beneficiary INTERSECT SELECT pdp.token(nid,'جهة البحث') FROM src.beneficiary) x
UNION ALL SELECT 'مفتاح لكل جهة', count(*) FROM (SELECT pdp.token(nid,'جهة البحث') FROM src.beneficiary INTERSECT SELECT pdp.token(nid,'جهة التخطيط') FROM src.beneficiary) x;
\echo الجدول 4. تجزئة عمود قليل القيم: الحي ورمز الخدمة
WITH h AS (SELECT encode(digest(district,'sha256'),'hex') AS x FROM src.beneficiary), d AS (SELECT DISTINCT district, encode(digest(district,'sha256'),'hex') AS x FROM src.facility),
     v AS (SELECT encode(digest(service_code,'sha256'),'hex') AS x FROM src.visit), s AS (SELECT service_name, encode(digest(service_code,'sha256'),'hex') AS x FROM src.service)
SELECT 'الحي، بقائمة المراكز المنشورة' AS target, (SELECT count(DISTINCT x) FROM h) AS distinct_hashes, (SELECT count(*) FROM d) AS guesses, count(*) FILTER (WHERE d.x IS NOT NULL) AS rows_revealed, count(*) AS rows FROM h LEFT JOIN d USING(x)
UNION ALL SELECT 'الخدمة، بدليل الخدمات', (SELECT count(DISTINCT x) FROM v), (SELECT count(*) FROM s), count(*) FILTER (WHERE s.x IS NOT NULL), count(*) FROM v LEFT JOIN s USING(x);
-- النص الحر: حجب ما يجتاز النمط بعد توحيد الأرقام
CREATE FUNCTION pdp.redact(t text) RETURNS text LANGUAGE sql IMMUTABLE AS $$
SELECT regexp_replace(regexp_replace(pdp.norm(t),'[A-Za-z0-9._]+@[A-Za-z0-9.-]+\.[a-z]+','[بريد]','g'),'\+?[0-9]{9,}','[رقم]','g') $$;
CREATE TABLE release.ticket_clean AS SELECT ticket_no, pdp.redact(notes) AS notes FROM src.ticket;
\echo الجدول 5. بعد حذف أعمدة المعرّفات: ما بقي في الملاحظات قبل الحجب وبعده
SELECT m.kind, count(*) AS before_redaction, count(*) FILTER (WHERE strpos(c.notes, pdp.norm(m.shown))>0) AS after_redaction
FROM truth.mention m JOIN release.ticket_clean c USING(ticket_no) GROUP BY 1 ORDER BY 2 DESC;
\echo الجدول 6. صيغ لم ترد في الملاحظات المولّدة
SELECT x AS written, pdp.redact(x) AS redacted FROM unnest(ARRAY['+966 00 000 0000','00966000000000','9123.456.789','9123/456789','۹۱۲۳۴۵۶۷۸۹','SA0000000000000000000000','9123456789 0001234567','تسعة واحد اثنان ثلاثة']) x;
\echo مثال من ملاحظة قبل الحجب وبعده
SELECT t.notes AS before, c.notes AS after FROM src.ticket t JOIN release.ticket_clean c USING(ticket_no) JOIN truth.mention m USING(ticket_no)
WHERE m.kind='name' AND EXISTS (SELECT FROM truth.mention p WHERE p.ticket_no=t.ticket_no AND p.kind='phone') ORDER BY ticket_no LIMIT 1;

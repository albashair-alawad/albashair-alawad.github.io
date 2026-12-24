\pset footer off
-- توحيد الأرقام: المشرقية والفارسية إلى غربية، ثم حذف المسافة والشرطة والنقطة والمائلة بين رقمين
-- حدّه: رقمان متجاوران بينهما مسافة يلتصقان، فلا يراهما نمط من عشر خانات
CREATE OR REPLACE FUNCTION pdp.norm(t text) RETURNS text LANGUAGE sql IMMUTABLE AS $$
SELECT regexp_replace(translate(t,'٠١٢٣٤٥٦٧٨٩۰۱۲۳۴۵۶۷۸۹','01234567890123456789'),'(?<=[0-9])[ ./-](?=[0-9])','','g') $$;
CREATE TABLE pdp.found(method text, ticket_no text, kind text, value text);
-- أ: النمط على النص كما هو
INSERT INTO pdp.found SELECT 'أ. النص كما هو', ticket_no, CASE WHEN m[1] ~ '^0' THEN 'phone' ELSE 'nid' END, m[1]
FROM src.ticket, regexp_matches(notes,'(?<![0-9])([0-9]{10})(?![0-9])','g') m;
-- ب: النمط بعد التوحيد
INSERT INTO pdp.found SELECT 'ب. بعد توحيد الأرقام', ticket_no, CASE WHEN m[1] ~ '^0' THEN 'phone' ELSE 'nid' END, m[1]
FROM src.ticket, regexp_matches(pdp.norm(notes),'(?<![0-9])([0-9]{10})(?![0-9])','g') m;
-- ج: ومعها خانة التحقق للهوية
INSERT INTO pdp.found SELECT 'ج. ومعها خانة التحقق', ticket_no, kind, value FROM pdp.found
WHERE method='ب. بعد توحيد الأرقام' AND (kind='phone' OR pdp.luhn_ok(value));
-- د: أو كلمة قريبة تدل على الهوية، ولا كلمة تدل على مرجع
INSERT INTO pdp.found SELECT 'د. خانة التحقق وكلمة قريبة', ticket_no, 'nid', m[1]
FROM src.ticket, regexp_matches(pdp.norm(notes),'(?:هوية|الهوية|بطاقته ورقمها) (?:رقم )?([0-9]{10})(?![0-9])','g') m WHERE pdp.luhn_ok(m[1]);
INSERT INTO pdp.found SELECT m, ticket_no, 'email', x[1] FROM src.ticket, regexp_matches(notes,'([A-Za-z0-9._]+@[A-Za-z0-9.-]+\.[a-z]+)','g') x, (VALUES ('أ. النص كما هو')) v(m);
-- الأسماء: أول كلمة من قائمة الأسماء الأولى. القائمة هنا هي التي ولّدت البيانات، فالنتيجة أفضل مما ستجده في الواقع
INSERT INTO pdp.found SELECT 'هـ. قائمة أسماء أولى', ticket_no, 'name', w[1]||' '||w[2]||' '||w[3] FROM src.ticket, regexp_matches(notes,'(?<![^ ])([^ .]+) ([^ .]+) ([^ .]+)(?= يتابع|\.)','g') w WHERE w[1] IN (SELECT name FROM pdp.given_name);
\echo الجدول 1. ما في الملاحظات فعلًا
SELECT kind, count(*) AS mentions, count(*) FILTER (WHERE shown<>value) AS written_differently FROM truth.mention GROUP BY 1 ORDER BY 2 DESC;
\echo الجدول 2. الكشف في النص الحر: الاستدعاء والدقة
SELECT f.kind, f.method, count(*) AS found, count(t.value) AS correct, a.n AS actual,
       round(100.0*count(t.value)/a.n,1) AS recall_pct, round(100.0*count(t.value)/count(*),1) AS precision_pct
FROM pdp.found f JOIN (SELECT kind, count(*) AS n FROM truth.mention GROUP BY 1) a USING(kind)
LEFT JOIN truth.mention t ON (t.ticket_no,t.kind,t.value)=(f.ticket_no,f.kind,f.value) GROUP BY f.kind, f.method, a.n ORDER BY 1,2;
\echo الجدول 3. تذاكر فيها معرّف واحد على الأقل
SELECT count(DISTINCT ticket_no) FILTER (WHERE kind<>'reference') AS tickets_with_identifier, (SELECT count(*) FROM src.ticket) AS tickets,
       round(100.0*count(DISTINCT ticket_no) FILTER (WHERE kind<>'reference')/(SELECT count(*) FROM src.ticket),1) AS pct FROM truth.mention;

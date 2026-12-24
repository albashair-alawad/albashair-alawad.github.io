\pset footer off
-- ملف للبحث: حُذف الاسم والهوية والهاتف والبريد والآيبان، وبقي ما «لا يدل على أحد»، ومعه خدمة كل مستفيد الغالبة
CREATE TABLE release.base AS SELECT b.ben_id, b.birth_date, b.gender, b.city, b.district, date_part('year',age(date '2026-12-01',b.birth_date))::int AS age, v.service_name
FROM src.beneficiary b JOIN LATERAL (SELECT service_name FROM src.visit JOIN src.service USING(service_code) WHERE ben_id=b.ben_id GROUP BY 1 ORDER BY count(*) DESC, 1 LIMIT 1) v ON true;
-- درجات التعميم: الدالة نفسها تُطبَّق على الملف المنشور وعلى القائمة التي يملكها المهاجم
CREATE FUNCTION release.qi(lvl int, bd date, g text, c text, d text) RETURNS text LANGUAGE sql IMMUTABLE AS $$
SELECT CASE lvl WHEN 0 THEN concat_ws('|',bd,g,d)
  WHEN 1 THEN concat_ws('|',to_char(bd,'YYYY-MM'),g,d)
  WHEN 2 THEN concat_ws('|',date_part('year',bd),g,d)
  WHEN 3 THEN concat_ws('|',least(date_part('year',age(date '2026-12-01',bd))::int/5*5,80),g,c)
  ELSE concat_ws('|',least(date_part('year',age(date '2026-12-01',bd))::int/10*10,80),g,c) END $$;
CREATE TABLE release.level(lvl int PRIMARY KEY, what text);
INSERT INTO release.level VALUES (0,'تاريخ الميلاد والجنس والحي'),(1,'شهر الميلاد والجنس والحي'),(2,'سنة الميلاد والجنس والحي'),(3,'فئة خمس سنوات والجنس والمدينة'),(4,'فئة عشر سنوات والجنس والمدينة');
CREATE TABLE release.row AS SELECT l.lvl, b.ben_id, b.service_name, release.qi(l.lvl,birth_date,gender,city,district) AS qi FROM release.base b, release.level l;
CREATE TABLE release.grp AS SELECT lvl, qi, count(*) AS k, count(DISTINCT service_name) AS services, min(service_name) AS one_service, max(ben_id) AS any_id FROM release.row GROUP BY 1,2;
\echo الجدول 1. حجم المجموعة في كل درجة تعميم
SELECT lvl, what, count(*) AS groups, min(k) AS smallest, sum(k) FILTER (WHERE k=1) AS alone, round(100.0*coalesce(sum(k) FILTER (WHERE k=1),0)/6000,1) AS alone_pct,
  coalesce(sum(k) FILTER (WHERE k<5),0) AS in_groups_under_5 FROM release.grp JOIN release.level USING(lvl) GROUP BY 1,2 ORDER BY 1;
-- الهجوم: قائمة أعضاء علنية فيها الاسم وتاريخ الميلاد والجنس والحي. يدّعي المهاجم التعرّف حين تقابل العضوَ مجموعةٌ من صف واحد
CREATE TABLE release.member AS SELECT l.lvl, p.member_no, p.member_name, p.person, release.qi(l.lvl,birth_date,gender,city,district) AS qi FROM truth.public_list p, release.level l;
ANALYZE release.member; ANALYZE release.grp;
CREATE TABLE release.claim AS SELECT m.*, g.k, g.services, g.one_service, t.person AS true_person
FROM release.member m JOIN release.grp g USING(lvl,qi) LEFT JOIN truth.person t ON t.ben_id=g.any_id;
\echo الجدول 2. الهجوم بقائمة علنية من 2000 عضو
SELECT (SELECT count(*) FROM truth.public_list JOIN truth.person USING(person)) AS members_in_file;
SELECT l.lvl, l.what, count(*) FILTER (WHERE k=1) AS claims, count(*) FILTER (WHERE k=1 AND person=true_person) AS correct,
  round(100.0*count(*) FILTER (WHERE k=1 AND person=true_person)/nullif(count(*) FILTER (WHERE k=1),0),1) AS precision_pct
FROM release.level l LEFT JOIN release.claim c USING(lvl) GROUP BY 1,2 ORDER BY 1;
\echo الجدول 3. مثال: ثلاثة أعضاء وما كشفه الملف عنهم. الأسماء مولّدة
SELECT member_no, member_name, one_service AS service_revealed FROM release.claim WHERE lvl=0 AND k=1 AND person=true_person AND one_service IN ('الصحة النفسية','متابعة السكري','صحة الأم') ORDER BY member_no LIMIT 3;
-- المجموعة قد تكشف دون معرفة الصف: إن كان كل أفرادها في خدمة واحدة عُرفت خدمة الجميع
\echo الجدول 4. مجموعات كل أفرادها في خدمة واحدة
SELECT lvl, count(*) FILTER (WHERE k>=2) AS groups_2_plus, count(*) FILTER (WHERE k>=2 AND services=1) AS same_service, coalesce(sum(k) FILTER (WHERE k>=2 AND services=1),0) AS people,
  count(*) FILTER (WHERE k>=5) AS groups_5_plus, count(*) FILTER (WHERE k>=5 AND services=1) AS same_service_5 FROM release.grp GROUP BY 1 ORDER BY 1;
\echo الجدول 5. أعلى تركّز لخدمة واحدة في كل درجة، لمجموعات من خمسة فأكثر
SELECT DISTINCT ON (lvl) lvl, qi, k, service_name, round(100.0*n/k,1) AS share_pct FROM (SELECT lvl, qi, service_name, count(*) n FROM release.row GROUP BY 1,2,3) r JOIN release.grp USING(lvl,qi) WHERE k>=5 ORDER BY lvl, 1.0*n/k DESC, k DESC;
-- المهاجم يعرف أن العضو في الملف، ولا يعرف صفه: يخمّن أكثر خدمة في مجموعته
\echo الجدول 5-ب. تخمين خدمة 302 عضو يُعرف أنهم في الملف
WITH best AS (SELECT DISTINCT ON (lvl,qi) lvl, qi, service_name FROM (SELECT lvl,qi,service_name,count(*) n FROM release.row GROUP BY 1,2,3) x ORDER BY lvl,qi,n DESC,service_name),
     m AS (SELECT r.lvl, r.service_name AS real_service, b.service_name AS guess FROM truth.public_list p JOIN truth.person t USING(person) JOIN release.row r ON r.ben_id=t.ben_id JOIN best b ON (b.lvl,b.qi)=(r.lvl,r.qi))
SELECT lvl, count(*) AS members, count(*) FILTER (WHERE guess=real_service) AS guessed_right, round(100.0*count(*) FILTER (WHERE guess=real_service)/count(*),1) AS pct FROM m GROUP BY 1
UNION ALL SELECT NULL, count(*), count(*) FILTER (WHERE service_name=top), round(100.0*count(*) FILTER (WHERE service_name=top)/count(*),1)
FROM truth.public_list JOIN truth.person USING(person) JOIN release.base USING(ben_id), (SELECT service_name AS top FROM release.base GROUP BY 1 ORDER BY count(*) DESC,1 LIMIT 1) x ORDER BY 1 NULLS LAST;
-- ملف قابل للمشاركة: درجة 4، وحذف كل مجموعة أصغر من 10
CREATE TABLE release.shared AS SELECT row_number() OVER (ORDER BY gen_random_uuid()) AS row_no, split_part(qi,'|',1)::int AS age_from, split_part(qi,'|',2) AS gender, split_part(qi,'|',3) AS city, service_name
FROM release.row JOIN release.grp USING(lvl,qi) WHERE lvl=4 AND k>=10;
CREATE TABLE release.chart AS SELECT l.lvl, l.what, (SELECT count(*) FROM release.claim c WHERE c.lvl=l.lvl AND k=1) AS claims, (SELECT count(*) FROM release.claim c WHERE c.lvl=l.lvl AND k=1 AND person=true_person) AS correct FROM release.level l ORDER BY 1;
\echo الجدول 6. الملف القابل للمشاركة، وما خسره
SELECT count(*) AS rows, 6000-count(*) AS removed, (SELECT min(n) FROM (SELECT count(*) n FROM release.shared GROUP BY age_from,gender,city) x) AS smallest_group,
  (SELECT min(n) FROM (SELECT count(DISTINCT service_name) n FROM release.shared GROUP BY age_from,gender,city) x) AS fewest_services FROM release.shared;
-- ترتيب الصفوف قد يفضح أصحابها: لو رُتبت بتجزئة رقم المستفيد بلا مفتاح لأعاد أي أحد حساب الترتيب، لأن الأرقام متسلسلة
\echo الجدول 6-ب. لو رُتّب الملف بتجزئة رقم المستفيد
WITH published AS (SELECT row_number() OVER (ORDER BY md5(ben_id||'mix')) AS row_no, ben_id AS owner FROM release.base),
     attacker AS (SELECT row_number() OVER (ORDER BY md5(id||'mix')) AS row_no, id FROM (SELECT 'B'||g AS id FROM generate_series(100000,105999) g) x)
SELECT count(*) AS rows, count(*) FILTER (WHERE owner=id) AS relinked FROM published JOIN attacker USING(row_no);
\echo الجدول 7. السؤال نفسه على الأصل وعلى الملف المشارك
SELECT 'نسبة متابعة السكري لمن هم في الستين فأكثر' AS question, (SELECT round(100*avg((service_name='متابعة السكري')::int),1) FROM release.base WHERE age>=60)::text AS original, (SELECT round(100*avg((service_name='متابعة السكري')::int),1) FROM release.shared WHERE age_from>=60)::text AS shared
UNION ALL SELECT 'النسبة نفسها لمن هم في الخامسة والستين فأكثر', (SELECT round(100*avg((service_name='متابعة السكري')::int),1) FROM release.base WHERE age>=65)::text, 'لا يُجاب'
UNION ALL SELECT 'أكثر الأحياء طلبًا للصحة النفسية', (SELECT district FROM release.base WHERE service_name='الصحة النفسية' GROUP BY 1 ORDER BY count(*) DESC,1 LIMIT 1), 'لا يُجاب';

-- أعداد العيوب قبل أي تصحيح، يقرؤها سجل المشكلات
CREATE TABLE dq.before AS SELECT (SELECT count(*)::int FROM dq.after WHERE cr_fake) AS fake_after_change, (SELECT count(*)::int FROM dq.reg WHERE pc_bad) AS short_postal;
-- التصحيح بثلاث درجات من الثقة، وكل درجة تُقاس على الحقيقة قبل اعتمادها
\echo أ. آلي: القيمة الوهمية تصير فراغًا صريحًا
SELECT count(*) AS changed, count(*) FILTER (WHERE has_cr=1) AS real_number_lost FROM dq.reg JOIN truth.registration USING (request_id) WHERE cr_fake;
\echo ب. آلي: إعادة الصفر البادئ لملفات جازان
SELECT count(*) AS changed, count(*) FILTER (WHERE lpad(r.postal_code,5,'0')=t.postal_code) AS right_now
FROM dq.reg r JOIN truth.registration t USING (request_id) WHERE r.pc_bad AND r.branch='جازان' AND r.channel='file';
\echo ج. باعتماد بشري: هاتف المورد الناقص في المالية من سجل آخر بالسجل التجاري نفسه
CREATE OR REPLACE VIEW dq.phone_proposal AS
SELECT f.src_key, p.src AS from_src, p.src_key AS from_key, p.phone AS proposed, p.confirmed_at, f.t_phone,
       row_number() OVER (PARTITION BY f.src_key ORDER BY p.confirmed_at DESC, p.src, p.src_key) AS rn
FROM dq.checked f JOIN dq.supplier p ON p.cr_no=f.cr_no AND p.src<>f.src AND NULLIF(p.phone,'') IS NOT NULL
WHERE f.src='FIN' AND NULLIF(f.phone,'') IS NULL AND f.cr_no ~ '^9900';
SELECT (SELECT count(*) FROM dq.supplier WHERE src='FIN' AND NULLIF(phone,'') IS NULL) AS missing, count(*) AS proposals,
       count(*) FILTER (WHERE proposed=t_phone) AS right_now, round(100.0*avg((proposed=t_phone)::int),1) AS right_pct,
       count(*) FILTER (WHERE confirmed_at >= date '2026-12-15'-interval '12 months') AS recent,
       count(*) FILTER (WHERE confirmed_at >= date '2026-12-15'-interval '12 months' AND proposed=t_phone) AS recent_right
FROM dq.phone_proposal WHERE rn=1;
\echo د. يدوي: ما لا مصدر له
SELECT (SELECT count(*) FROM dq.supplier WHERE src='FIN' AND NULLIF(phone,'') IS NULL)-(SELECT count(DISTINCT src_key) FROM dq.phone_proposal) AS no_source;

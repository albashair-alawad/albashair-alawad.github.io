-- أولًا: ملف الطلبات. القيد يسري على كل تعديل، فتفريغ الرقم وحده يُرفض
\set ON_ERROR_STOP 0
\set VERBOSITY terse
\echo تفريغ الرقم دون كتابة سبب
UPDATE dq.registration SET cr_no='' WHERE cr_no IN (SELECT val FROM dq.placeholder WHERE col='cr_no');
\set ON_ERROR_STOP 1
\echo التنظيف الصحيح: الرقم والسبب في أمر واحد، ثم اعتماد القيدين على الجدول كله
WITH a AS (UPDATE dq.registration SET cr_no='', no_cr_reason='أُفرغ عند التنظيف' WHERE cr_no IN (SELECT val FROM dq.placeholder WHERE col='cr_no') RETURNING 1),
     b AS (UPDATE dq.registration SET no_cr_reason='لم يُسأل عنه' WHERE cr_no='' AND no_cr_reason='' RETURNING 1),
     c AS (UPDATE dq.registration SET cr_no='', no_cr_reason='رقم ناقص خانة، يُطلب من المورد' WHERE cr_no<>'' AND cr_no !~ '^[0-9]{10}$' RETURNING 1)
SELECT (SELECT count(*) FROM a) AS fillers_cleared, (SELECT count(*) FROM b) AS old_blanks_labelled, (SELECT count(*) FROM c) AS short_numbers;
ALTER TABLE dq.registration VALIDATE CONSTRAINT cr_real;
ALTER TABLE dq.registration VALIDATE CONSTRAINT cr_or_reason;
SELECT conname, convalidated FROM pg_constraint WHERE conrelid='dq.registration'::regclass AND contype='c' ORDER BY 1;

-- ثانيًا: سجلات الموردين. بعد القرار: تنظيف، وتعديل القاعدة التي أعطت إنذارات خاطئة، ثم التشغيل من جديد
UPDATE dq.supplier SET cr_no=NULL  WHERE cr_no  IN (SELECT val FROM dq.placeholder WHERE col='cr_no');
UPDATE dq.supplier SET vat_no=NULL WHERE vat_no IN (SELECT val FROM dq.placeholder WHERE col='vat_no');
UPDATE dq.supplier s SET phone=p.proposed, confirmed_at=p.confirmed_at FROM dq.phone_proposal p
 WHERE s.src='FIN' AND s.src_key=p.src_key AND p.rn=1 AND p.confirmed_at >= date '2026-12-15'-interval '12 months';
UPDATE dq.rule SET title='الرقم الضريبي لا يتكرر، إلا بين سجلين تجاريين مختلفين',
  pass=$$NOT EXISTS (SELECT FROM dq.supplier o WHERE o.src=s.src AND o.src_key<>s.src_key AND o.vat_no=s.vat_no
        AND NOT coalesce(o.cr_no<>s.cr_no, false) AND NOT coalesce(o.unified_no<>s.unified_no, false))$$ WHERE rule_id='R09';
CALL dq.run_rules('2026-12-16 06:00+03');
SELECT a.rule_id, a.title, a.checked AS checked_1, a.failed AS failed_1, a.score AS score_1, b.checked AS checked_2, b.failed AS failed_2, b.score AS score_2
FROM dq.scorecard a JOIN dq.scorecard b USING (rule_id) WHERE a.run_at='2026-12-15 06:00+03' AND b.run_at='2026-12-16 06:00+03' ORDER BY 1;
\echo القاعدة R09 بعد تعديلها مقابل الحقيقة
SELECT count(*) AS flagged, count(*) FILTER (WHERE same.n>1) AS real_duplicate, count(*) FILTER (WHERE same.n=1) AS false_alarm
FROM dq.violation v JOIN dq.checked c USING (src,src_key)
JOIN LATERAL (SELECT count(*) AS n FROM dq.checked o WHERE o.src=c.src AND o.entity_id=c.entity_id) same ON true
WHERE v.rule_id='R09' AND v.run_at='2026-12-16 06:00+03';
\echo متوسط الدرجات قبل وبعد
SELECT run_at::date AS run, round(avg(score),1) AS average_score, count(*) FILTER (WHERE ok) AS rules_met, count(*) AS rules FROM dq.scorecard GROUP BY 1 ORDER BY 1;

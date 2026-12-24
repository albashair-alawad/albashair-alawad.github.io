-- البوابة: قرار لكل صف وارد. إيقاف الدفعة، أو عزل الصف، أو مروره مع ملاحظة
CREATE OR REPLACE FUNCTION dq.verdict(p dq.registration) RETURNS text LANGUAGE sql STABLE AS $$
 SELECT CASE WHEN p.cr_no IN (SELECT val FROM dq.placeholder WHERE col='cr_no') OR (p.cr_no<>'' AND p.cr_no !~ '^[0-9]{10}$') THEN 'عزل'
             WHEN p.postal_code !~ '^[0-9]{5}$' OR p.phone='' OR (p.cr_no='' AND p.no_cr_reason='') THEN 'ملاحظة'
             ELSE 'مرور' END $$;
\echo 1. لو طُبقت البوابة على الأسابيع السبعة بعد 6 سبتمبر
SELECT dq.verdict(r) AS verdict, count(*) AS n, round(100.0*count(*)/sum(count(*)) OVER (),1) AS pct FROM dq.registration r WHERE created_on BETWEEN '2026-09-06' AND '2026-10-24' GROUP BY 1 ORDER BY 2 DESC;
\echo 2. حد الدفعة: الأيام التي تتجاوز نسبة العزل فيها 5%
SELECT date_trunc('month',created_on)::date AS month, count(*) AS days, count(*) FILTER (WHERE q>.05) AS stopped FROM
 (SELECT created_on, avg((dq.verdict(r)='عزل')::int) AS q FROM dq.registration r GROUP BY 1) d GROUP BY 1 ORDER BY 1;
\echo 2-ب. كم إنذارًا يوميًا قبل التغيير، ومتى أوقفت البوابة أول دفعة بعده؟
WITH d AS (SELECT created_on, count(*) AS n, count(*) FILTER (WHERE dq.verdict(r)='عزل') AS held FROM dq.registration r GROUP BY 1)
SELECT count(*) FILTER (WHERE created_on < '2026-09-06') AS days_before, count(*) FILTER (WHERE created_on < '2026-09-06' AND held > .05*n) AS stopped_before,
       min(created_on) FILTER (WHERE created_on >= '2026-09-06' AND held > .05*n) AS first_stop_after,
       count(*) FILTER (WHERE created_on BETWEEN '2026-09-06' AND '2026-10-24') AS days_while_open, count(*) FILTER (WHERE created_on BETWEEN '2026-09-06' AND '2026-10-24' AND held > .05*n) AS stopped_while_open FROM d;
\echo 2-ج. ما الذي كان قيد «رقم أو سبب» سيرفضه بعد 25 أكتوبر، حسب القناة؟
SELECT channel, count(*) AS requests, count(*) FILTER (WHERE cr_no='' AND no_cr_reason='') AS blank_without_reason FROM dq.registration WHERE created_on>='2026-10-25' GROUP BY 1 ORDER BY 1;
\echo 3. قيد في الجدول نفسه: يمنع الجديد ولا يفشل بسبب القديم
ALTER TABLE dq.registration ADD CONSTRAINT cr_real CHECK (cr_no='' OR (cr_no ~ '^[0-9]{10}$' AND cr_no NOT IN ('0000000000','1111111111','1234567890'))) NOT VALID;
ALTER TABLE dq.registration ADD CONSTRAINT cr_or_reason CHECK (cr_no<>'' OR no_cr_reason<>'') NOT VALID;
\set ON_ERROR_STOP 0
\set VERBOSITY terse
\echo 3-أ رقم وهمي
INSERT INTO dq.registration VALUES ('T1','2026-12-15','جدة','counter','3.3','J1','0000000000','','21000','0110000001');
\echo 3-ب فراغ بلا سبب
INSERT INTO dq.registration VALUES ('T2','2026-12-15','جدة','counter','3.3','J1','','','21000','0110000001');
\echo 3-ج فراغ بسبب مكتوب
INSERT INTO dq.registration VALUES ('T3','2026-12-15','جدة','counter','3.3','J1','','وثيقة عمل حر','21000','0110000001');
\echo 3-د فراغان من نوع NULL: القيد يمررهما
INSERT INTO dq.registration VALUES ('T4','2026-12-15','جدة','counter','3.3','J1',NULL,NULL,'21000','0110000001');
\echo 3-هـ سد الثغرة
DELETE FROM dq.registration WHERE request_id='T4';
ALTER TABLE dq.registration ALTER COLUMN cr_no SET NOT NULL, ALTER COLUMN no_cr_reason SET NOT NULL;
INSERT INTO dq.registration VALUES ('T5','2026-12-15','جدة','counter','3.3','J1',NULL,NULL,'21000','0110000001');
\echo 3-و محاولة اعتماد القيد على القديم قبل تنظيفه
ALTER TABLE dq.registration VALIDATE CONSTRAINT cr_real;
\set ON_ERROR_STOP 1
SELECT request_id, no_cr_reason FROM dq.registration WHERE request_id LIKE 'T%';
DELETE FROM dq.registration WHERE request_id='T3';

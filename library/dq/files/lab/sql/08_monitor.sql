-- المراقبة: خريطة ضبط للنسبة، حدودها من فترة الأساس (أول 12 أسبوعًا) لا من المستهدف
CREATE OR REPLACE VIEW dq.reg AS
SELECT r.*, date_trunc('week', created_on + 1)::date - 1 AS week_start,           -- الأسبوع يبدأ الأحد
       NULLIF(cr_no,'') IS NOT NULL AS cr_filled,
       cr_no IN (SELECT val FROM dq.placeholder WHERE col='cr_no') AS cr_fake,
       cr_no <> '' AND cr_no !~ '^[0-9]{10}$' AS cr_short,
       postal_code !~ '^[0-9]{5}$' AS pc_bad, phone='' AS phone_missing
FROM dq.registration r;
DROP TABLE IF EXISTS dq.chart;
CREATE TABLE dq.chart AS
WITH w AS (SELECT week_start, count(*) AS n, avg(cr_filled::int) AS filled, avg(cr_fake::int) AS fake, avg(pc_bad::int) AS pc FROM dq.reg GROUP BY 1),
     base AS (SELECT avg(cr_fake::int) AS p_fake, avg(pc_bad::int) AS p_pc
              FROM dq.reg WHERE week_start < date '2026-08-23')
SELECT row_number() OVER (ORDER BY week_start) AS week_no, week_start, n,
       round(100*filled,1) AS filled_pct,
       round(100*fake,2)   AS fake_pct,
       round(100*p_fake,2) AS fake_center,
       round(100*(p_fake + 3*sqrt(p_fake*(1-p_fake)/n)),2) AS fake_ucl,
       fake > p_fake + 3*sqrt(p_fake*(1-p_fake)/n) AS fake_signal,
       round(100*pc,2) AS pc_pct, round(100*p_pc,2) AS pc_center, round(100*(p_pc+3*sqrt(p_pc*(1-p_pc)/n)),2) AS pc_ucl,
       pc > p_pc+3*sqrt(p_pc*(1-p_pc)/n) AS pc_signal
FROM w, base;
SELECT * FROM dq.chart ORDER BY week_no;

-- المقام: لو حُمّل الفراغ على أنه NULL لسقط من المتوسط دون رسالة، وارتفعت النسبة
SELECT count(*) AS rows,
       round(100*avg((cr_no IN (SELECT val FROM dq.placeholder WHERE col='cr_no'))::int),2) AS right_pct,
       round(100*avg((NULLIF(cr_no,'') IN (SELECT val FROM dq.placeholder WHERE col='cr_no'))::int),2) AS null_pct,
       count(NULLIF(cr_no,'')) AS rows_counted_with_null
FROM dq.registration WHERE created_on BETWEEN '2026-09-06' AND '2026-10-24';

-- السبب الجذري: قسّم المشكلة على كل عامل، وانظر أي تقسيم يفصلها كلها
CREATE OR REPLACE VIEW dq.after AS SELECT * FROM dq.reg WHERE created_on BETWEEN '2026-09-06' AND '2026-10-24';
\echo 1. الفرع وحده
SELECT branch, count(*) AS requests, count(*) FILTER (WHERE cr_fake) AS fake, round(100.0*avg(cr_fake::int),1) AS pct FROM dq.after GROUP BY 1 ORDER BY 3 DESC;
\echo 2. القناة وحدها
SELECT channel, count(*) AS requests, count(*) FILTER (WHERE cr_fake) AS fake, round(100.0*avg(cr_fake::int),1) AS pct FROM dq.after GROUP BY 1 ORDER BY 3 DESC;
\echo 3. الفرع داخل القناة
SELECT branch, count(*) FILTER (WHERE channel='counter') AS counter_requests, round(100.0*avg(cr_fake::int) FILTER (WHERE channel='counter'),1) AS counter_pct,
       round(100.0*avg(cr_fake::int) FILTER (WHERE channel<>'counter'),1) AS other_pct FROM dq.after GROUP BY 1 ORDER BY 2 DESC;
\echo 4. الموظفون في المنفذ، وحد أعلى لكل منهم من نسبة المنفذ كلها
WITH c AS (SELECT * FROM dq.after WHERE channel='counter'), p AS (SELECT avg(cr_fake::int) AS p FROM c),
     e AS (SELECT entered_by, count(*) AS n, count(*) FILTER (WHERE cr_fake) AS fake, avg(cr_fake::int) AS r FROM c GROUP BY 1)
SELECT count(*) AS employees, round(100*min(p),1) AS counter_pct, round(100*min(r),1) AS lowest, round(100*max(r),1) AS highest,
       count(*) FILTER (WHERE r > p+3*sqrt(p*(1-p)/n)) AS above_limit, count(*) FILTER (WHERE fake=0) AS without_any FROM e, p;
\echo 4-ب. اختبار الموظفين مجتمعين: كاي تربيع لتساوي النسب
WITH c AS (SELECT * FROM dq.after WHERE channel='counter'), p AS (SELECT avg(cr_fake::int) AS p FROM c),
     e AS (SELECT entered_by, count(*) AS n, count(*) FILTER (WHERE cr_fake) AS o FROM c GROUP BY 1)
SELECT min(n) AS fewest_requests, max(n) AS most_requests, round(sum((o-n*p)^2/(n*p) + (o-n*p)^2/(n*(1-p))),1) AS chi_square, count(*)-1 AS df FROM e, p;
\echo 5. الموظفون الخمسة الأكثر عددًا
SELECT entered_by, branch, count(*) AS requests, count(*) FILTER (WHERE cr_fake) AS fake, round(100.0*avg(cr_fake::int),1) AS pct FROM dq.after WHERE channel='counter' GROUP BY 1,2 ORDER BY 4 DESC LIMIT 5;
\echo 6. إصدار النموذج في المنفذ
SELECT form_version, min(created_on) AS first_day, max(created_on) AS last_day, count(*) AS requests,
       round(100.0*avg((cr_no='' AND no_cr_reason='')::int),1) AS blank_pct, round(100.0*avg((no_cr_reason<>'')::int),1) AS reason_pct,
       round(100.0*avg(cr_fake::int),1) AS fake_pct, round(100.0*avg((NOT cr_fake AND cr_no<>'')::int),1) AS real_pct
FROM dq.reg WHERE channel='counter' GROUP BY 1 ORDER BY 1;
\echo 6-ب. قيم وهمية ناقصة خانة لا تلتقطها القائمة، وقد حُسبت في real_pct
SELECT form_version, count(*) AS truncated_fillers FROM dq.reg WHERE channel='counter' AND cr_no IN ('000000000','111111111','123456789') GROUP BY 1 ORDER BY 1;
\echo 7. الأيام حول التغيير
SELECT created_on, form_version, count(*) AS requests, count(*) FILTER (WHERE cr_fake) AS fake FROM dq.reg
WHERE channel='counter' AND created_on BETWEEN '2026-09-01' AND '2026-09-10' GROUP BY 1,2 ORDER BY 1;
\echo 8. الرمز البريدي الناقص: الفرع والقناة
SELECT branch, channel, count(*) AS requests, count(*) FILTER (WHERE pc_bad) AS bad FROM dq.reg GROUP BY 1,2 HAVING count(*) FILTER (WHERE pc_bad)>0 OR branch='جازان' ORDER BY 1,2;
\echo 9. ترتيب العيوب في الفترة كلها
SELECT 'رقم وهمي' AS defect, count(*) FILTER (WHERE cr_fake) AS n FROM dq.reg UNION ALL SELECT 'هاتف غير مذكور', count(*) FILTER (WHERE phone_missing) FROM dq.reg
UNION ALL SELECT 'رمز بريدي من أربع خانات', count(*) FILTER (WHERE pc_bad) FROM dq.reg UNION ALL SELECT 'سجل تجاري ناقص خانة', count(*) FILTER (WHERE cr_short) FROM dq.reg ORDER BY 2 DESC;

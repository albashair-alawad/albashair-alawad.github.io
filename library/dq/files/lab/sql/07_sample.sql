-- الدقة لا تُقاس بقاعدة: عيّنة عشوائية تُراجع مع أصحابها، ثم فترة ثقة بطريقة ويلسون
WITH frame AS (SELECT src, src_key, phone, t_phone FROM dq.checked WHERE phone ~ '^0110[0-9]{6}$'),
     pick  AS (SELECT * FROM frame ORDER BY md5(src||src_key||'2026-12') LIMIT 150),
     s     AS (SELECT count(*)::numeric AS n, count(*) FILTER (WHERE phone=t_phone)::numeric AS ok, 1.96 AS z FROM pick)
SELECT n, ok, round(100*ok/n,1) AS sample_pct,
       round(100*((ok/n + z*z/(2*n)) - z*sqrt((ok/n)*(1-ok/n)/n + z*z/(4*n*n)))/(1+z*z/n),1) AS low,
       round(100*((ok/n + z*z/(2*n)) + z*sqrt((ok/n)*(1-ok/n)/n + z*z/(4*n*n)))/(1+z*z/n),1) AS high,
       (SELECT count(*) FROM frame) AS population, (SELECT round(100.0*avg((phone=t_phone)::int),1) FROM frame) AS truth_pct
FROM s;

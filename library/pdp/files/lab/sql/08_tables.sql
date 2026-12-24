\pset footer off
-- جدول أعداد: 40 حيًا في 8 خدمات. نحجب كل خلية بين 1 و4، ونُبقي المجاميع
CREATE TABLE release.cell AS SELECT d.district, s.service_name, count(b.ben_id)::int AS n FROM (SELECT DISTINCT district FROM release.base) d CROSS JOIN src.service s
LEFT JOIN release.base b USING(district,service_name) GROUP BY 1,2;
ALTER TABLE release.cell ADD hidden boolean, ADD guess int; UPDATE release.cell SET hidden = n BETWEEN 1 AND 4, guess = CASE WHEN n BETWEEN 1 AND 4 THEN NULL ELSE n END;
-- المهاجم يطرح: صف أو عمود فيه خلية محجوبة واحدة تُعرف قيمتها من المجموع. ثم يعيد حتى لا يبقى جديد
CREATE FUNCTION release.subtract() RETURNS int LANGUAGE plpgsql AS $$ DECLARE d1 int; d2 int; total int:=0; BEGIN LOOP
  UPDATE release.cell c SET guess = t.total - t.known FROM (SELECT district, sum(n) total, coalesce(sum(guess),0) known, count(*) FILTER (WHERE guess IS NULL) miss FROM release.cell GROUP BY 1) t
  WHERE t.district=c.district AND miss=1 AND c.guess IS NULL; GET DIAGNOSTICS d1=ROW_COUNT; total:=total+d1;
  UPDATE release.cell c SET guess = t.total - t.known FROM (SELECT service_name, sum(n) total, coalesce(sum(guess),0) known, count(*) FILTER (WHERE guess IS NULL) miss FROM release.cell GROUP BY 1) t
  WHERE t.service_name=c.service_name AND miss=1 AND c.guess IS NULL; GET DIAGNOSTICS d2=ROW_COUNT; total:=total+d2; EXIT WHEN d1+d2=0; END LOOP; RETURN total; END $$;
\echo الجدول 1. ما حُجب وما استعاده الطرح
SELECT count(*) AS cells, count(*) FILTER (WHERE hidden) AS hidden, release.subtract() AS recovered FROM release.cell;
SELECT count(*) FILTER (WHERE hidden AND guess=n) AS recovered_right, count(*) FILTER (WHERE hidden AND guess IS NOT NULL AND guess<>n) AS recovered_wrong FROM release.cell;
\echo الجدول 2. مثال لحي واحد
SELECT district, service_name, CASE WHEN hidden THEN 'محجوبة' ELSE n::text END AS published, guess AS after_subtraction FROM release.cell
WHERE district=(SELECT district FROM release.cell GROUP BY 1 HAVING count(*) FILTER (WHERE hidden)=1 ORDER BY 1 LIMIT 1) ORDER BY 2;
-- الحجب الثانوي: خلية ثانية تُحجب في كل صف أو عمود فيه محجوبة واحدة.
CREATE FUNCTION release.second() RETURNS int LANGUAGE plpgsql AS $$ DECLARE d1 int; d2 int; total int:=0; BEGIN LOOP
  UPDATE release.cell SET hidden=true WHERE (district,service_name) IN (SELECT DISTINCT ON (district) district, service_name FROM release.cell c WHERE NOT hidden AND n>0 AND 1=(SELECT count(*) FROM release.cell x WHERE x.district=c.district AND hidden) ORDER BY district, n, service_name);
  GET DIAGNOSTICS d1=ROW_COUNT; total:=total+d1;
  UPDATE release.cell SET hidden=true WHERE (district,service_name) IN (SELECT DISTINCT ON (service_name) district, service_name FROM release.cell c WHERE NOT hidden AND n>0 AND 1=(SELECT count(*) FROM release.cell x WHERE x.service_name=c.service_name AND hidden) ORDER BY service_name, n, district);
  GET DIAGNOSTICS d2=ROW_COUNT; total:=total+d2; EXIT WHEN d1+d2=0; END LOOP; RETURN total; END $$;
\echo الجدول 3. بعد حجب خلية ثانية
SELECT release.second() AS extra_hidden; UPDATE release.cell SET guess=CASE WHEN hidden THEN NULL ELSE n END;
SELECT count(*) FILTER (WHERE hidden) AS hidden, release.subtract() AS recovered FROM release.cell;
\echo الجدول 4. جدولان متتاليان: الفرق بينهما شخص واحد
WITH a AS (SELECT district, count(*) n FROM src.beneficiary JOIN release.base USING(ben_id,district) WHERE service_name='الصحة النفسية' AND reg_date<=date '2026-10-31' GROUP BY 1),
     b AS (SELECT district, count(*) n FROM src.beneficiary JOIN release.base USING(ben_id,district) WHERE service_name='الصحة النفسية' GROUP BY 1)
SELECT count(*) AS districts, count(*) FILTER (WHERE b.n>=5) AS published_5_plus, count(*) FILTER (WHERE b.n>=5 AND b.n-coalesce(a.n,0)=1) AS one_new_person FROM b LEFT JOIN a USING(district);
\echo الجدول 4-ب. كم مسجلًا جديدًا في كل حي من الأحياء الاثني عشر، في كل الخدمات؟
WITH m AS (SELECT district, count(*) FILTER (WHERE service_name='الصحة النفسية') AS n, count(*) FILTER (WHERE service_name='الصحة النفسية' AND reg_date>date '2026-10-31') AS plus, count(*) FILTER (WHERE reg_date>date '2026-10-31') AS all_new FROM src.beneficiary JOIN release.base USING(ben_id,district) GROUP BY 1)
SELECT count(*) AS districts, min(all_new) AS fewest, max(all_new) AS most, sum(all_new) AS total, (SELECT max(reg_date) FROM src.beneficiary) AS last_registration FROM m WHERE n>=5 AND plus=1;
\echo الجدول 5. الجدولان نفسهما بعد تقريبهما إلى أقرب 5: الفرق الظاهر لكل حي
WITH a AS (SELECT district, count(*) n FROM src.beneficiary JOIN release.base USING(ben_id,district) WHERE service_name='الصحة النفسية' AND reg_date<=date '2026-10-31' GROUP BY 1),
     b AS (SELECT district, count(*) n FROM src.beneficiary JOIN release.base USING(ben_id,district) WHERE service_name='الصحة النفسية' GROUP BY 1),
     d AS (SELECT 5*round(b.n/5.0)-5*round(a.n/5.0) AS diff, b.n-a.n AS real_diff FROM b JOIN a USING(district) WHERE b.n>=5)
SELECT diff AS difference_shown, count(*) AS districts, count(*) FILTER (WHERE real_diff=1) AS one_person, count(*) FILTER (WHERE real_diff<>1) AS not_one FROM d GROUP BY 1 ORDER BY 1;

-- 12: قياس أثر تعديل مقترح قبل اعتماده: إضافة «الهاتف نفسه وتشابه الاسم 0.50 فأعلى» إلى طابور المراجعة
-- يعدّ الأزواج الجديدة التي ستصل إلى المشرف، وكم منها صحيح
WITH p AS (
  SELECT a.src sa, a.src_key ka, b.src sb, b.src_key kb, xa.golden_id ga, xb.golden_id gb, la.entity_id = lb.entity_id AS same
  FROM mdm.std a JOIN mdm.std b ON (a.src,a.src_key) < (b.src,b.src_key) AND a.phone = b.phone AND similarity(a.name_key,b.name_key) >= 0.50
  JOIN mdm.xref xa ON (xa.src,xa.src_key)=(a.src,a.src_key) JOIN mdm.xref xb ON (xb.src,xb.src_key)=(b.src,b.src_key)
  JOIN truth.link la ON (la.src,la.src_key)=(a.src,a.src_key) JOIN truth.link lb ON (lb.src,lb.src_key)=(b.src,b.src_key)
  WHERE xa.golden_id <> xb.golden_id AND NOT (a.unified_no IS NOT NULL AND b.unified_no IS NOT NULL AND a.unified_no <> b.unified_no)
    AND NOT EXISTS (SELECT 1 FROM hub.decision d WHERE (d.sa,d.ka,d.sb,d.kb)=(a.src,a.src_key,b.src,b.src_key)))
SELECT count(*) AS new_pairs_to_review, count(*) FILTER (WHERE same) AS correct, count(*) FILTER (WHERE NOT same) AS wrong,
       (SELECT count(*) FROM (SELECT DISTINCT least(ga,gb), greatest(ga,gb) FROM p) q) AS golden_pairs FROM p;

-- جودة المطابقة قياسًا على الحقيقة المعروفة
WITH l AS (SELECT x.golden_id, l.entity_id, x.src, x.src_key FROM mdm.xref x JOIN truth.link l USING (src,src_key)),
p AS (SELECT a.golden_id=b.golden_id AS linked, a.entity_id=b.entity_id AS same FROM l a JOIN l b ON (a.src,a.src_key)<(b.src,b.src_key))
SELECT (SELECT count(*) FROM mdm.golden) AS golden, count(*) FILTER (WHERE linked) AS linked_pairs, count(*) FILTER (WHERE linked AND same) AS correct,
  count(*) FILTER (WHERE linked AND NOT same) AS wrong, count(*) FILTER (WHERE same AND NOT linked) AS missed, (SELECT count(*) FROM mdm.review_queue) AS queue FROM p;

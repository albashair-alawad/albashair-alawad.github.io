-- 03: المطابقة: قواعد حتمية، ثم تشابه الاسم للمراجعة
-- مخطط hub لا يُحذف بين التشغيلات: فيه ما لا يجوز أن ينساه المركز
CREATE SCHEMA IF NOT EXISTS hub;
CREATE TABLE IF NOT EXISTS hub.registry (src text, src_key text, golden_id text, PRIMARY KEY (src, src_key));
CREATE TABLE IF NOT EXISTS hub.decision (sa text, ka text, sb text, kb text,
  verdict text CHECK (verdict IN ('merge','split')), steward text, reason text, decided_on date, PRIMARY KEY (sa,ka,sb,kb));
CREATE TABLE IF NOT EXISTS hub.override (golden_id text, attribute text, value text, steward text, reason text, expires_on date,
  PRIMARY KEY (golden_id, attribute));
CREATE TABLE IF NOT EXISTS hub.id_history (old_id text, new_id text, src text, src_key text, changed_at timestamptz DEFAULT now());
CREATE SEQUENCE IF NOT EXISTS hub.golden_seq;

CREATE TABLE mdm.pair AS
WITH p AS (
  SELECT a.src sa, a.src_key ka, b.src sb, b.src_key kb,
         a.unified_no ua, b.unified_no ub, a.cr_no ca, b.cr_no cb,
         a.unified_no = b.unified_no AS same_uni, a.cr_no = b.cr_no AS same_cr, a.vat_no = b.vat_no AS same_vat,
         a.phone = b.phone AS same_phone, a.city = b.city AS same_city,
         similarity(a.name_key, b.name_key) AS name_sim
  FROM mdm.std a JOIN mdm.std b ON (a.src, a.src_key) < (b.src, b.src_key)
   AND (a.unified_no=b.unified_no OR a.cr_no=b.cr_no OR a.vat_no=b.vat_no OR a.phone=b.phone
        OR (a.city=b.city AND a.name_key % b.name_key)))
SELECT sa, ka, sb, kb, round(name_sim::numeric,2) AS name_sim,
  CASE
    WHEN d.verdict = 'split'                        THEN 'X2'  -- قرار بشري بالفصل
    WHEN d.verdict = 'merge'                        THEN 'M9'  -- قرار بشري بالدمج
    WHEN ua <> ub AND (same_cr OR same_vat)         THEN 'X1'  -- رقمان موحدان مختلفان: منشأتان
    WHEN ua <> ub                                   THEN NULL
    WHEN same_uni                                   THEN 'M1'
    WHEN same_cr AND name_sim >= 0.30               THEN 'M2'
    WHEN same_vat AND name_sim >= 0.80 AND (ca = cb OR ca IS NULL OR cb IS NULL) THEN 'M3'
    WHEN same_city AND same_phone AND name_sim >= 0.80 AND (ca = cb OR ca IS NULL OR cb IS NULL) THEN 'M4'
    WHEN same_cr OR (same_vat AND name_sim >= 0.50)
      OR (same_city AND name_sim >= 0.80)           THEN 'R1'  -- مراجعة بشرية
  END AS rule
FROM p LEFT JOIN hub.decision d USING (sa,ka,sb,kb);
DELETE FROM mdm.pair WHERE rule IS NULL;

-- التجميع: كل ما يتصل برابط آلي في عنقود واحد
CREATE TABLE mdm.xref AS
WITH RECURSIVE e AS (
  SELECT sa||':'||ka AS x, sb||':'||kb AS y FROM mdm.pair WHERE rule LIKE 'M%'
  UNION SELECT sb||':'||kb, sa||':'||ka FROM mdm.pair WHERE rule LIKE 'M%'),
r(n, m) AS (
  SELECT src||':'||src_key, src||':'||src_key FROM mdm.std
  UNION SELECT r.n, e.y FROM r JOIN e ON e.x = r.m),
root AS (SELECT split_part(n,':',1) AS src, split_part(n,':',2) AS src_key, min(m) AS root FROM r GROUP BY n)
SELECT * FROM root;
ALTER TABLE mdm.xref ADD PRIMARY KEY (src, src_key);
ALTER TABLE mdm.xref ADD COLUMN golden_id text;

-- المعرّف الذهبي ثابت: العنقود يرث أقدم معرّف كان لأحد أعضائه، وإن انقسم عنقود احتفظ جزء واحد بالمعرّف
WITH prior AS (SELECT x.root, min(h.golden_id) AS g FROM mdm.xref x JOIN hub.registry h USING (src,src_key) GROUP BY 1),
keep AS (SELECT root, g FROM (SELECT root, g, row_number() OVER (PARTITION BY g ORDER BY root) AS k FROM prior) q WHERE k = 1),
ids AS (SELECT root, coalesce(k.g, 'G'||lpad(nextval('hub.golden_seq')::text,4,'0')) AS golden_id
        FROM (SELECT DISTINCT root FROM mdm.xref ORDER BY root) c LEFT JOIN keep k USING (root))
UPDATE mdm.xref x SET golden_id = i.golden_id FROM ids i WHERE i.root = x.root;
INSERT INTO hub.id_history(old_id,new_id,src,src_key)   -- الأنظمة التي تحمل المعرّف القديم تعرف منه إلى أين انتقل
SELECT h.golden_id, x.golden_id, src, src_key FROM mdm.xref x JOIN hub.registry h USING (src,src_key) WHERE h.golden_id <> x.golden_id;
INSERT INTO hub.registry SELECT src, src_key, golden_id FROM mdm.xref
ON CONFLICT (src,src_key) DO UPDATE SET golden_id = excluded.golden_id;

-- طابور المراجعة: الأزواج المشتبه بها التي لم تجتمع أصلًا في عنقود واحد
CREATE VIEW mdm.review_queue AS
SELECT p.*, a.golden_id AS golden_a, b.golden_id AS golden_b FROM mdm.pair p
JOIN mdm.xref a ON (a.src,a.src_key)=(p.sa,p.ka) JOIN mdm.xref b ON (b.src,b.src_key)=(p.sb,p.kb)
WHERE p.rule='R1' AND a.golden_id <> b.golden_id;

-- عنقود فيه أكثر من رقم موحد خطأ دمج مؤكد، ولا يُنشر قبل فكّه
CREATE VIEW mdm.cluster_conflict AS
SELECT x.golden_id, count(DISTINCT s.unified_no) AS unified_nos, count(*) AS records
FROM mdm.xref x JOIN mdm.std s USING (src, src_key) GROUP BY 1 HAVING count(DISTINCT s.unified_no) > 1;

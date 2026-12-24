-- ماذا لو طابقنا قبل التنظيف؟ عدد الأزواج، وعدد الخاطئ منها
CREATE TEMP VIEW t AS SELECT s.*, l.entity_id FROM stg.source_record s JOIN truth.link l USING (src,src_key);
CREATE TEMP VIEW c AS SELECT s.*, l.entity_id FROM mdm.std s JOIN truth.link l USING (src,src_key);
SELECT 'السجل التجاري الخام' AS rule, count(*) AS pairs, count(*) FILTER (WHERE a.entity_id<>b.entity_id) AS wrong FROM t a JOIN t b ON (a.src,a.src_key)<(b.src,b.src_key) AND a.cr_no=b.cr_no AND a.cr_no<>''
UNION ALL SELECT 'السجل التجاري بعد التنظيف', count(*), count(*) FILTER (WHERE a.entity_id<>b.entity_id) FROM c a JOIN c b ON (a.src,a.src_key)<(b.src,b.src_key) AND a.cr_no=b.cr_no
UNION ALL SELECT 'الرقم الضريبي الخام', count(*), count(*) FILTER (WHERE a.entity_id<>b.entity_id) FROM t a JOIN t b ON (a.src,a.src_key)<(b.src,b.src_key) AND a.vat_no=b.vat_no AND a.vat_no<>''
UNION ALL SELECT 'الرقم الضريبي بعد التنظيف', count(*), count(*) FILTER (WHERE a.entity_id<>b.entity_id) FROM c a JOIN c b ON (a.src,a.src_key)<(b.src,b.src_key) AND a.vat_no=b.vat_no;
SELECT count(*) FILTER (WHERE cr_no IN ('0000000000','1111111111')) AS placeholder_cr, count(*) FILTER (WHERE vat_no='300000000000003') AS placeholder_vat FROM stg.source_record;
SELECT count(*) FILTER (WHERE updated_by='batch') AS batch_rows FROM stg.source_record;

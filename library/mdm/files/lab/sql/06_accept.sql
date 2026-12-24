-- 06: اختبارات القبول: تُشغَّل بعد كل تعديل في الإعداد، والنشر موقوف عند أول إخفاق
CREATE TABLE rec.acceptance AS
SELECT * FROM (VALUES
 (1,'كل سجل مصدر له سجل ذهبي واحد لا أكثر',
   (SELECT count(*) FROM (SELECT src,src_key FROM mdm.xref GROUP BY 1,2 HAVING count(DISTINCT golden_id)>1) q)),
 (2,'لا يوجد سجل مصدر ضائع بين التحميل والربط والرفض',
   (SELECT count(*) FROM stg.source_record s WHERE NOT EXISTS (SELECT 1 FROM mdm.xref x WHERE (x.src,x.src_key)=(s.src,s.src_key))
      AND NOT EXISTS (SELECT 1 FROM mdm.rejected r WHERE (r.src,r.src_key)=(s.src,s.src_key)))),
 (3,'لا سجل ذهبي يجمع رقمين موحدين مختلفين', (SELECT count(*) FROM mdm.cluster_conflict)),
 (4,'لا قيمة وهمية وصلت إلى السجل الذهبي',
   (SELECT count(*) FROM mdm.golden WHERE cr_no ~ '^(\d)\1+$' OR vat_no='300000000000003')),
 (5,'كل قيمة ذهبية آلية موجودة نصًا في مصدرها المسجّل',
   (SELECT count(*) FROM mdm.golden_value g WHERE status='auto' AND NOT EXISTS (SELECT 1 FROM mdm.candidate c
      WHERE (c.golden_id,c.attribute,c.src,c.src_key,c.value)=(g.golden_id,g.attribute,g.src,g.src_key,g.value)))),
 (6,'كل تعارض في الآيبان محجوب للمراجعة، ولم يُنشر',
   (SELECT count(*) FROM mdm.golden_value WHERE attribute='iban' AND conflict AND status='auto')),
 (7,'المبلغ بعد الربط يساوي المبلغ قبله',
   (SELECT count(*) FROM rec.control WHERE control_id='C2-ربط صحيح' AND NOT passed)),
 (8,'لا فرق غير مفسَّر بين السجل الذهبي والنظام المستهلك', (SELECT count(DISTINCT golden_id) FROM rec.break))
) t(test_no, test, failures);

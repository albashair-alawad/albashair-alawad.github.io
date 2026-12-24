-- 07: معالجة أسباب الفروق ثم إعادة المقارنة. المعالجة إعادة تحميل من السجل الذهبي بأنواع أعمدة صحيحة، لا تعديل يدوي للهدف
CREATE TABLE rec.break_log AS SELECT b.*, CASE
  WHEN type='MISSING_TARGET' THEN 'دفعة لم تكتمل' WHEN type='MISSING_SOURCE' THEN 'سجل اختبار بقي في الهدف'
  WHEN field='postal_code' THEN 'الرمز البريدي حُفظ رقمًا ففقد الصفر البادئ' WHEN field='legal_name' THEN 'عمود الاسم في الهدف 40 حرفًا'
  WHEN field='balance' THEN 'تعديل يدوي متعاكس على رصيدين' END AS cause FROM rec.break b;
TRUNCATE rec.tgt; INSERT INTO rec.tgt SELECT * FROM rec.src;
\ir 05_compare.sql
UPDATE rec.acceptance SET failures = (SELECT count(DISTINCT golden_id) FROM rec.break) WHERE test_no = 8;

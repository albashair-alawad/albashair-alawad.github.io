-- 05: التسوية: ثلاثة مستويات، وكل فرق يدخل سجلًا له سبب ومالك
CREATE TABLE rec.control (control_id text PRIMARY KEY, title text, expected numeric, actual numeric,
  tolerance numeric DEFAULT 0, passed boolean GENERATED ALWAYS AS (abs(expected-actual) <= tolerance) STORED);

-- المستوى 1: العدد. كل صف محمّل إما مربوط بسجل ذهبي أو مرفوض بسبب
INSERT INTO rec.control(control_id,title,expected,actual)
SELECT 'C1-'||s.src, 'صفوف المصدر = المربوط + المرفوض', count(*),
       (SELECT count(*) FROM mdm.xref x WHERE x.src=s.src) + (SELECT count(*) FROM mdm.rejected r WHERE r.src=s.src)
FROM stg.source_record s GROUP BY s.src;

-- المستوى 2: المبلغ. أرصدة المالية قبل الربط وبعده
INSERT INTO rec.control(control_id,title,expected,actual,tolerance)
SELECT 'C2-ربط صحيح', 'رصيد الفواتير = رصيدها بعد الربط بالسجل الذهبي', (SELECT sum(open_amount) FROM stg.invoice),
       (SELECT sum(i.open_amount) FROM stg.invoice i JOIN mdm.xref x ON x.src='FIN' AND x.src_key=i.fin_key), 0.01;
-- الخطأ الشائع، محفوظ في جدول منفصل للمقارنة: نسيان شرط النظام، فتُربط الفاتورة بكل سجلات المنشأة
CREATE TABLE rec.demo_fanout AS
SELECT (SELECT sum(open_amount) FROM stg.invoice) AS correct, sum(i.open_amount) AS inflated, count(*) AS joined_rows
FROM stg.invoice i JOIN mdm.xref f ON f.src='FIN' AND f.src_key=i.fin_key JOIN mdm.xref x ON x.golden_id=f.golden_id;

-- المستوى 3: الصف والحقل. نشرنا السجل الذهبي إلى نظام مستهلك، ثم قرأناه منه وقارنّاه بالأصل
CREATE TABLE rec.balance_src AS
SELECT x.golden_id, sum(i.open_amount) AS balance FROM stg.invoice i JOIN mdm.xref x ON x.src='FIN' AND x.src_key=i.fin_key GROUP BY 1;
CREATE TABLE rec.src AS
SELECT g.golden_id, g.legal_name, g.vat_no, split_part(g.address,' | ',3) AS postal_code, coalesce(b.balance,0) AS balance
FROM mdm.golden g LEFT JOIN rec.balance_src b USING (golden_id);

CREATE TABLE rec.tgt AS SELECT * FROM rec.src;
-- أعطال مزروعة تحاكي ما يحدث في النقل الفعلي (معلنة هنا حتى تُراجع)
UPDATE rec.tgt SET postal_code = ltrim(postal_code,'0') WHERE postal_code LIKE '0%';                 -- ملف مرّ على برنامج جداول
UPDATE rec.tgt SET legal_name = left(legal_name,40) WHERE length(legal_name) > 40;                   -- عمود أقصر في الهدف
DELETE FROM rec.tgt WHERE golden_id IN ('G0050','G0150','G0250');                                    -- دفعة لم تكتمل
INSERT INTO rec.tgt VALUES ('G9001','شركة اختبار النقل',NULL,'10000',0);                             -- سجل تجريبي بقي في الهدف
UPDATE rec.tgt SET balance = balance + 5000 WHERE golden_id = (SELECT min(golden_id) FROM rec.src WHERE balance > 100000);
UPDATE rec.tgt SET balance = balance - 5000 WHERE golden_id = (SELECT max(golden_id) FROM rec.src WHERE balance > 100000);

-- العدد وحده، والمجموع وحده
INSERT INTO rec.control(control_id,title,expected,actual) SELECT 'C3-عدد','عدد السجلات في المصدر والهدف',(SELECT count(*) FROM rec.src),(SELECT count(*) FROM rec.tgt);
INSERT INTO rec.control(control_id,title,expected,actual,tolerance) SELECT 'C3-مجموع','مجموع الأرصدة للسجلات الموجودة في الجهتين',sum(s.balance),sum(t.balance),0.01 FROM rec.src s JOIN rec.tgt t USING (golden_id);

\ir 05_compare.sql

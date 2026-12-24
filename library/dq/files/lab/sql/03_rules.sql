-- القاعدة صف في جدول: مالك، ووصف أعمال، وبُعد، ونطاق، وشرط، وعتبة تصعيد
CREATE TABLE dq.placeholder(col text, val text, PRIMARY KEY(col,val));
INSERT INTO dq.placeholder VALUES ('cr_no','0000000000'),('cr_no','1111111111'),('cr_no','1234567890'),('vat_no','300000000000003');

CREATE TABLE dq.rule(rule_id text PRIMARY KEY, title text, dimension text, col text, scope text, pass text,
  owner text, threshold numeric, severity text);
INSERT INTO dq.rule VALUES
('R01','السجل التجاري مذكور','الاكتمال','cr_no',$$src IN ('CRM','FIN')$$,$$NULLIF(cr_no,'') IS NOT NULL$$,'إدارة الموردين',90,'تحذير'),
('R02','السجل التجاري المذكور ليس قيمة وهمية','الصلاحية','cr_no',$$NULLIF(cr_no,'') IS NOT NULL$$,$$NOT EXISTS (SELECT FROM dq.placeholder p WHERE p.col='cr_no' AND p.val=cr_no)$$,'إدارة الموردين',100,'إيقاف'),
('R03','صيغة السجل التجاري غير الوهمي','الصلاحية','cr_no',$$NULLIF(cr_no,'') IS NOT NULL AND cr_no NOT IN (SELECT val FROM dq.placeholder WHERE col='cr_no')$$,$$cr_no ~ '^9900[0-9]{6}$'$$,'إدارة الموردين',100,'إيقاف'),
('R04','صيغة الرقم الضريبي','الصلاحية','vat_no',$$NULLIF(vat_no,'') IS NOT NULL$$,$$vat_no ~ '^3[0-9]{13}3$' AND NOT EXISTS (SELECT FROM dq.placeholder p WHERE p.col='vat_no' AND p.val=vat_no)$$,'المالية',98,'عزل'),
('R05','الآيبان مذكور','الاكتمال','iban',$$src IN ('FIN','PRT')$$,$$NULLIF(iban,'') IS NOT NULL$$,'المالية',95,'تحذير'),
('R06','صيغة الرمز البريدي','الصلاحية','postal_code',$$NULLIF(postal_code,'') IS NOT NULL$$,$$postal_code ~ '^[0-9]{5}$'$$,'إدارة الموردين',99,'تحذير'),
('R07','الهاتف مذكور','الاكتمال','phone',$$true$$,$$NULLIF(phone,'') IS NOT NULL$$,'إدارة الموردين',95,'تحذير'),
('R08','السجل التجاري لا يتكرر داخل النظام','الانفراد','cr_no',$$cr_no ~ '^9900[0-9]{6}$'$$,$$(SELECT count(*) FROM dq.supplier o WHERE o.src=s.src AND o.cr_no=s.cr_no)=1$$,'إدارة الموردين',99,'تحذير'),
('R09','الرقم الضريبي لا يتكرر داخل النظام','الانفراد','vat_no',$$vat_no ~ '^3999[0-9]{10}3$'$$,$$(SELECT count(*) FROM dq.supplier o WHERE o.src=s.src AND o.vat_no=s.vat_no)=1$$,'المالية',99,'تحذير'),
('R10','بيانات التواصل تُحقق منها خلال سنة','الجدة','phone',$$true$$,$$confirmed_at >= date '2026-12-15' - interval '12 months'$$,'إدارة الموردين',80,'تحذير'),
('R11','الآيبان واحد في النظامين لمن اتفق سجلهما التجاري','الاتساق','iban',
 $$src='FIN' AND NULLIF(iban,'') IS NOT NULL AND cr_no ~ '^9900' AND EXISTS (SELECT FROM dq.supplier p WHERE p.src='PRT' AND p.cr_no=s.cr_no AND NULLIF(p.iban,'') IS NOT NULL)$$,
 $$EXISTS (SELECT FROM dq.supplier p WHERE p.src='PRT' AND p.cr_no=s.cr_no AND p.iban=s.iban)$$,'المالية',100,'إيقاف');

\pset footer off
-- ثلاثة أدوار، وكل محاولة تُنفَّذ فعلًا بصلاحيات الدور ويُسجَّل رد قاعدة البيانات
DO $$ DECLARE r text; BEGIN FOREACH r IN ARRAY ARRAY['pdp_analyst','pdp_desk','pdp_report'] LOOP
  IF EXISTS (SELECT FROM pg_roles WHERE rolname=r) THEN EXECUTE 'DROP OWNED BY '||r; EXECUTE 'DROP ROLE '||r; END IF; EXECUTE 'CREATE ROLE '||r; END LOOP; END $$;
GRANT USAGE ON SCHEMA src, pdp TO pdp_analyst, pdp_desk, pdp_report;
-- المراكز ودليل الخدمات عامة، فيقرؤها الجميع
GRANT SELECT ON src.facility, src.service TO pdp_analyst, pdp_desk, pdp_report;
-- المحلل: أعمدة محددة، بلا أي معرّف مباشر ولا بيانات حساسة
GRANT SELECT (ben_id, gender, city, reg_date) ON src.beneficiary TO pdp_analyst;
GRANT SELECT (visit_no, ben_id, visit_date, facility_id, fee) ON src.visit TO pdp_analyst;
-- موظف الاستقبال: الاسم والهاتف، وصفوف مدينته فقط
CREATE TABLE pdp.desk_city(role_name text PRIMARY KEY, city text); INSERT INTO pdp.desk_city VALUES ('pdp_desk','مدينة باء');
GRANT SELECT ON pdp.desk_city TO pdp_desk;
GRANT SELECT (ben_id, full_name, mobile, city) ON src.beneficiary TO pdp_desk;
ALTER TABLE src.beneficiary ENABLE ROW LEVEL SECURITY;
CREATE POLICY own_city ON src.beneficiary TO pdp_desk USING (city = (SELECT city FROM pdp.desk_city WHERE role_name = current_user));
CREATE POLICY analyst_all ON src.beneficiary TO pdp_analyst USING (true);
CREATE TABLE pdp.attempt(no int, role_name text, what text, answer text);
CREATE PROCEDURE pdp.try(p_no int, p_role text, p_what text, p_sql text) LANGUAGE plpgsql AS $$
DECLARE v text; BEGIN
  BEGIN EXECUTE 'SET LOCAL ROLE '||p_role; EXECUTE p_sql INTO v; v := 'نجح: '||v;
  EXCEPTION WHEN insufficient_privilege THEN v := 'رُفض: '||SQLERRM; END;
  RESET ROLE; INSERT INTO pdp.attempt VALUES (p_no,p_role,p_what,v); END $$;
CALL pdp.try(1,'pdp_analyst','عدد المستفيدين في كل مدينة',$$SELECT string_agg(city||' '||n,'، ' ORDER BY city) FROM (SELECT city,count(ben_id) n FROM src.beneficiary GROUP BY 1) x$$);
CALL pdp.try(2,'pdp_analyst','قراءة رقم الهوية',$$SELECT nid FROM src.beneficiary LIMIT 1$$);
CALL pdp.try(3,'pdp_analyst','البحث برقم الهوية دون عرضه',$$SELECT count(ben_id) FROM src.beneficiary WHERE nid LIKE '9%'$$);
CALL pdp.try(4,'pdp_analyst','قراءة كل الأعمدة',$$SELECT count(*) FROM (SELECT * FROM src.visit) x$$);
CALL pdp.try(5,'pdp_desk','عدد المستفيدين الذين يراهم',$$SELECT count(ben_id) FROM src.beneficiary$$);
CALL pdp.try(6,'pdp_desk','مستفيدو مدينة أخرى',$$SELECT count(ben_id) FROM src.beneficiary WHERE city='مدينة ألف'$$);
CALL pdp.try(7,'pdp_desk','نوع الخدمة الصحية',$$SELECT service_code FROM src.visit LIMIT 1$$);
-- الفخ الأول: منح الجدول ثم سحب العمود
GRANT SELECT ON src.visit TO pdp_report; REVOKE SELECT (service_code) ON src.visit FROM pdp_report;
CALL pdp.try(8,'pdp_report','نوع الخدمة بعد سحب العمود من منح على الجدول كله',$$SELECT count(service_code) FROM src.visit$$);
REVOKE SELECT ON src.visit FROM pdp_report; GRANT SELECT (visit_no, visit_date, facility_id) ON src.visit TO pdp_report;
CALL pdp.try(9,'pdp_report','المحاولة نفسها بعد منح الأعمدة وحدها',$$SELECT count(service_code) FROM src.visit$$);
-- الفخ الثاني: عرض يملكه مستخدم أعلى يتجاوز قاعدة الصفوف
CREATE VIEW pdp.v_contact AS SELECT ben_id, full_name, mobile, city FROM src.beneficiary; GRANT SELECT ON pdp.v_contact TO pdp_desk;
CALL pdp.try(10,'pdp_desk','عدد المستفيدين من خلال عرض عادي',$$SELECT count(*) FROM pdp.v_contact$$);
ALTER VIEW pdp.v_contact SET (security_invoker = true);
CALL pdp.try(11,'pdp_desk','العرض نفسه بعد security_invoker',$$SELECT count(*) FROM pdp.v_contact$$);
-- الفخ الثالث: عرض يخرج عمودًا سريًا لم يُمنح لأحد
CREATE VIEW pdp.v_queue AS SELECT visit_no, visit_date, service_code FROM src.visit; GRANT SELECT ON pdp.v_queue TO pdp_desk;
CALL pdp.try(12,'pdp_desk','نوع الخدمة من خلال عرض قائمة الانتظار',$$SELECT count(service_code) FROM pdp.v_queue$$);
ALTER VIEW pdp.v_queue SET (security_invoker = true);
CALL pdp.try(13,'pdp_desk','العرض نفسه بعد security_invoker',$$SELECT count(service_code) FROM pdp.v_queue$$);
\echo الجدول 1. المحاولات ورد قاعدة البيانات
SELECT * FROM pdp.attempt ORDER BY no;
\echo الجدول 2. ما مُنح كل دور مباشرة من أعمدة الجداول
SELECT r AS role_name, k.level, count(*) FILTER (WHERE has_column_privilege(r,('src.'||tbl)::regclass,col,'SELECT')) AS readable, count(*) AS columns
FROM pdp.col_level k, unnest(ARRAY['pdp_analyst','pdp_desk','pdp_report']) r GROUP BY 1,2,rank ORDER BY 1,rank DESC;
-- يرى العروض المباشرة في المخطط pdp وحدها، لا عرضًا فوق عرض ولا الدوال ولا العروض المخزّنة
\echo الجدول 3. أعمدة كل عرض مُنح لدور
SELECT r AS role_name, u.view_name, u.table_name||'.'||u.column_name AS source_column, k.level
FROM information_schema.view_column_usage u JOIN pdp.col_level k ON (k.tbl,k.col)=(u.table_name,u.column_name), unnest(ARRAY['pdp_analyst','pdp_desk','pdp_report']) r
WHERE u.table_schema='src' AND u.view_schema='pdp' AND has_table_privilege(r,(u.view_schema||'.'||u.view_name)::regclass,'SELECT') ORDER BY k.rank DESC, 1,2,3;
DROP VIEW pdp.v_queue;

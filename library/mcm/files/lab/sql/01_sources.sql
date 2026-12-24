-- ثلاثة أنظمة مصدرية بأسماء أعمدة كما تأتي في الواقع: مختصرة وبلا شرح
DROP SCHEMA IF EXISTS erp, hr, portal, stg, core, mart, cat CASCADE; CREATE SCHEMA erp; CREATE SCHEMA hr; CREATE SCHEMA portal; CREATE SCHEMA cat;
CREATE TABLE erp.vendor(vendor_no varchar(10), nm varchar(80), cr_no varchar(10), iban varchar(24), city_cd char(2), st_cd char(1), upd_dt date);
CREATE TABLE erp.po(po_no varchar(10), vendor_no varchar(10), dept_cd char(3), amt numeric(14,2), cur char(3), crt_dt date, st_cd char(1));
CREATE TABLE erp.inv(inv_no varchar(10), po_no varchar(10), amt numeric(14,2), vat_rt numeric(4,2), inv_dt date, due_dt date, st_cd char(1));
CREATE TABLE erp.pay(pay_no varchar(10), inv_no varchar(10), pay_dt date, amt numeric(14,2), mth_cd char(1));
CREATE TABLE hr.dept(dept_cd char(3), dept_nm varchar(40), sector varchar(20), mgr_no varchar(8), active_yn char(1));
CREATE TABLE portal.survey(survey_no varchar(8), cr_no varchar(10), score int, sent_dt date, note text);
\copy erp.vendor FROM 'data/vendor.csv' CSV HEADER
\copy erp.po FROM 'data/po.csv' CSV HEADER
\copy erp.inv FROM 'data/inv.csv' CSV HEADER
\copy erp.pay FROM 'data/pay.csv' CSV HEADER
\copy hr.dept FROM 'data/dept.csv' CSV HEADER
\copy portal.survey FROM 'data/survey.csv' CSV HEADER

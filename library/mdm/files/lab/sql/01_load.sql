-- 01: تحميل المصادر كما هي، دون أي تعديل
DROP SCHEMA IF EXISTS stg CASCADE; DROP SCHEMA IF EXISTS mdm CASCADE; DROP SCHEMA IF EXISTS rec CASCADE; DROP SCHEMA IF EXISTS truth CASCADE;
CREATE SCHEMA stg; CREATE SCHEMA mdm; CREATE SCHEMA rec; CREATE SCHEMA truth;
CREATE EXTENSION IF NOT EXISTS pg_trgm;

-- كل المعرّفات نص لا رقم: الرقم يفقد الصفر البادئ
CREATE TABLE stg.source_record (
  src text, src_key text, name_ar text, unified_no text, cr_no text, vat_no text, iban text,
  city text, district text, postal_code text, phone text,
  confirmed_at date,   -- آخر مرة تحقق فيها شخص من البيانات
  updated_at   date,   -- آخر مرة تغيّر فيها السجل في النظام
  updated_by   text,
  PRIMARY KEY (src, src_key));
CREATE TABLE stg.invoice (invoice_id text PRIMARY KEY, fin_key text, open_amount numeric(14,2), due_date date);
CREATE TABLE truth.link (src text, src_key text, entity_id int, PRIMARY KEY (src, src_key));
CREATE TABLE truth.entity (entity_id int PRIMARY KEY, legal_name text, unified_no text, vat_no text, iban text,
  city text, district text, postal_code text, phone text);
\copy stg.source_record FROM 'data/sources.csv' CSV HEADER
\copy stg.invoice FROM 'data/invoices.csv' CSV HEADER
\copy truth.link FROM 'data/truth_links.csv' CSV HEADER
\copy truth.entity FROM 'data/truth_entities.csv' CSV HEADER

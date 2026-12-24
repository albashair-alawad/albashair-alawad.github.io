-- يحمّل الملفات كما هي: كل عمود نص، ولا تصحيح عند التحميل
-- FORCE_NOT_NULL يُبقي الفراغ نصًا فارغًا، فلا يسقط الصف من مقام النسبة
DROP SCHEMA IF EXISTS dq CASCADE; DROP SCHEMA IF EXISTS truth CASCADE;
CREATE SCHEMA dq; CREATE SCHEMA truth;
CREATE TABLE dq.supplier(src text, src_key text, name_ar text, unified_no text, cr_no text, vat_no text, iban text,
  city text, district text, postal_code text, phone text, confirmed_at date, updated_at date, updated_by text, PRIMARY KEY(src,src_key));
CREATE TABLE dq.invoice(invoice_id text PRIMARY KEY, fin_key text, open_amount numeric(14,2), due_date date);
CREATE TABLE dq.registration(request_id text PRIMARY KEY, created_on date, branch text, channel text, form_version text,
  entered_by text, cr_no text, no_cr_reason text, postal_code text, phone text);
CREATE TABLE truth.link(src text, src_key text, entity_id int);
CREATE TABLE truth.entity(entity_id int, legal_name text, unified_no text, cr_no text, vat_no text, iban text, city text, district text, postal_code text, phone text);
CREATE TABLE truth.registration(request_id text PRIMARY KEY, has_cr int, postal_code text);
\copy dq.supplier FROM 'data/sources.csv' CSV HEADER
\copy dq.invoice FROM 'data/invoices.csv' CSV HEADER
\copy dq.registration FROM 'data/registrations.csv' WITH (FORMAT csv, HEADER, FORCE_NOT_NULL (cr_no,no_cr_reason,postal_code,phone))
\copy truth.link FROM 'data/truth_links.csv' CSV HEADER
\copy truth.entity FROM 'data/truth_entities.csv' CSV HEADER
\copy truth.registration FROM 'data/truth_registrations.csv' CSV HEADER

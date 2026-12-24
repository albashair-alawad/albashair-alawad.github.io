CREATE SCHEMA stg; CREATE SCHEMA core; CREATE SCHEMA mart;
CREATE TABLE stg.vendor(vendor_no text, vendor_name text, cr_no text, iban text, city_code text, is_active boolean);
CREATE TABLE stg.invoice(invoice_no text, po_no text, gross_amount numeric, vat_rate numeric, invoice_date date, due_date date);
CREATE TABLE stg.po(po_no text, vendor_no text, dept_code text);
CREATE TABLE core.dim_vendor(vendor_no text, vendor_name text, cr_no text, iban text, city_code text);
CREATE TABLE core.dim_dept(dept_code text, dept_name text, sector text);
CREATE TABLE core.fact_invoice(invoice_no text, vendor_no text, dept_code text, gross_amount numeric, net_amount numeric, vat_amount numeric, invoice_date date, due_date date);
CREATE TABLE core.fact_payment(invoice_no text, paid_on date, paid_amount numeric);
CREATE TABLE core.vendor_score(cr_no text, score numeric, answers int);

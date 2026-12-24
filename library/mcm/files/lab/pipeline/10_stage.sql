TRUNCATE stg.vendor, stg.invoice, stg.po;
INSERT INTO stg.vendor(vendor_no, vendor_name, cr_no, iban, city_code, is_active)
SELECT v.vendor_no, trim(v.nm), v.cr_no, v.iban, v.city_cd, v.st_cd = 'A' FROM erp.vendor v;
INSERT INTO stg.invoice(invoice_no, po_no, gross_amount, vat_rate, invoice_date, due_date)
SELECT i.inv_no, i.po_no, i.amt, i.vat_rt, i.inv_dt, i.due_dt FROM erp.inv i WHERE i.st_cd IN ('A','P');
INSERT INTO stg.po(po_no, vendor_no, dept_code) SELECT p.po_no, p.vendor_no, p.dept_cd FROM erp.po p;

TRUNCATE core.dim_vendor, core.dim_dept, core.fact_invoice;
INSERT INTO core.dim_vendor(vendor_no, vendor_name, cr_no, iban, city_code)
SELECT v.vendor_no, v.vendor_name, v.cr_no, v.iban, v.city_code FROM stg.vendor v WHERE v.is_active;
INSERT INTO core.dim_dept(dept_code, dept_name, sector) SELECT d.dept_cd, d.dept_nm, d.sector FROM hr.dept d WHERE d.active_yn = 'Y';
INSERT INTO core.fact_invoice(invoice_no, vendor_no, dept_code, gross_amount, net_amount, vat_amount, invoice_date, due_date)
SELECT i.invoice_no, p.vendor_no, p.dept_code, i.gross_amount, round(i.gross_amount/(1+i.vat_rate),2), i.gross_amount - round(i.gross_amount/(1+i.vat_rate),2), i.invoice_date, i.due_date
FROM stg.invoice i JOIN stg.po p ON p.po_no = i.po_no;

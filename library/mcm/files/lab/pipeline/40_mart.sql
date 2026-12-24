CREATE VIEW mart.v_dept_spend AS
SELECT d.dept_name, d.sector, count(f.invoice_no) AS invoices, sum(f.net_amount) AS net_spend
FROM core.fact_invoice f JOIN core.dim_dept d ON d.dept_code = f.dept_code GROUP BY d.dept_name, d.sector;
CREATE VIEW mart.v_vendor_card AS
SELECT v.vendor_name, v.city_code, sum(f.net_amount) AS net_spend, round(avg(p.paid_on - f.invoice_date),1) AS avg_days_to_pay, max(s.score) AS score
FROM core.dim_vendor v JOIN core.fact_invoice f ON f.vendor_no = v.vendor_no LEFT JOIN core.fact_payment p ON p.invoice_no = f.invoice_no LEFT JOIN core.vendor_score s ON s.cr_no = v.cr_no
GROUP BY v.vendor_no, v.vendor_name, v.city_code;
CREATE VIEW mart.v_top_vendor AS
SELECT c.vendor_name, c.net_spend, rank() OVER (ORDER BY c.net_spend DESC) AS position FROM mart.v_vendor_card c WHERE c.score >= 4;
CREATE VIEW mart.v_late_payment AS
SELECT f.invoice_no, v.vendor_name, right(v.iban,4) AS iban_last4, p.paid_on - f.due_date AS days_late, p.paid_amount
FROM core.fact_invoice f JOIN core.fact_payment p ON p.invoice_no = f.invoice_no JOIN core.dim_vendor v ON v.vendor_no = f.vendor_no WHERE p.paid_on > f.due_date;
CREATE VIEW mart.v_open_payable AS
SELECT d.dept_name, sum(f.gross_amount) AS open_amount, min(f.due_date) AS oldest_due
FROM core.fact_invoice f JOIN core.dim_dept d ON d.dept_code = f.dept_code LEFT JOIN core.fact_payment p ON p.invoice_no = f.invoice_no WHERE p.invoice_no IS NULL GROUP BY d.dept_name;
CREATE MATERIALIZED VIEW mart.m_month_spend AS
SELECT date_trunc('month', f.invoice_date)::date AS month, sum(f.net_amount) AS net_spend, sum(f.vat_amount) AS vat_amount FROM core.fact_invoice f GROUP BY 1;

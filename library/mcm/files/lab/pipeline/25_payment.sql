-- اسم الجدول المصدر يصل وقت التشغيل، فلا يظهر في أي نص SQL ثابت
CREATE OR REPLACE PROCEDURE core.load_payment(src text) LANGUAGE plpgsql AS $$
BEGIN
  TRUNCATE core.fact_payment;
  EXECUTE format('INSERT INTO core.fact_payment SELECT inv_no, max(pay_dt), sum(amt) FROM erp.%I GROUP BY inv_no', src);
END $$;

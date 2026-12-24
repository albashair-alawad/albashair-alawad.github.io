-- المحرك: يقرأ كل قاعدة من جدولها، ينفذها، ويحفظ النتيجة والسجلات المخالفة
CREATE TABLE IF NOT EXISTS dq.result(run_at timestamptz, rule_id text, src text, checked int, passed int);
CREATE TABLE IF NOT EXISTS dq.violation(run_at timestamptz, rule_id text, src text, src_key text, bad_value text);
CREATE OR REPLACE PROCEDURE dq.run_rules(p_run timestamptz) LANGUAGE plpgsql AS $$
DECLARE r dq.rule;
BEGIN
  FOR r IN SELECT * FROM dq.rule ORDER BY rule_id LOOP
    EXECUTE format('INSERT INTO dq.result SELECT %L, %L, src, count(*), count(*) FILTER (WHERE %s) FROM dq.supplier s WHERE %s GROUP BY src',
                   p_run, r.rule_id, r.pass, r.scope);
    EXECUTE format('INSERT INTO dq.violation SELECT %L, %L, src, src_key, %I FROM dq.supplier s WHERE (%s) AND NOT (%s)',
                   p_run, r.rule_id, r.col, r.scope, r.pass);
  END LOOP;
END $$;
CREATE OR REPLACE VIEW dq.scorecard AS
SELECT run_at, rule_id, dimension, title, sum(checked) AS checked, sum(checked-passed) AS failed,
       round(100.0*sum(passed)/sum(checked),1) AS score, threshold,
       round(100.0*sum(passed)/sum(checked),4) >= threshold AS ok, severity, owner
FROM dq.result JOIN dq.rule USING (rule_id)
GROUP BY run_at, rule_id, dimension, title, threshold, severity, owner;

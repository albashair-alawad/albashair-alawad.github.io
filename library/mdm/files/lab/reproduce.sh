#!/usr/bin/env bash
# يعيد كل النتائج المعروضة في الصفحات بالترتيب نفسه، ويكتبها في results/
set -euo pipefail; cd "$(dirname "$0")"; mkdir -p results
export PGOPTIONS="-c client_min_messages=warning"
PSQL="psql ${DATABASE_URL:?} -v ON_ERROR_STOP=1 -q"
python3 generate_data.py
bash run.sh --reset > results/1_first_run.txt
{ $PSQL -f sql/02b_naive.sql; $PSQL -f sql/quality.sql; $PSQL -c "SELECT rule, count(*) FROM mdm.pair GROUP BY 1 ORDER BY 1"; $PSQL -c "SELECT sa,ka,sb,kb,name_sim,golden_a,golden_b FROM mdm.review_queue ORDER BY name_sim, ka"; $PSQL -c "TABLE mdm.rejected"; } > results/2_matching.txt
$PSQL -c "SELECT md5(string_agg(g::text,'' ORDER BY golden_id)) AS golden_md5 FROM mdm.golden g" > results/3_idempotent.txt
bash run.sh > /dev/null; $PSQL -c "SELECT md5(string_agg(g::text,'' ORDER BY golden_id)) AS golden_md5 FROM mdm.golden g" >> results/3_idempotent.txt
$PSQL -f sql/08_steward.sql; { bash run.sh; $PSQL -c "TABLE mdm.cluster_conflict"; $PSQL -f sql/quality.sql; } > results/4_wrong_merge.txt
$PSQL -f sql/09_unmerge.sql; { bash run.sh; $PSQL -f sql/quality.sql; $PSQL -c "SELECT old_id,new_id,src,src_key FROM hub.id_history ORDER BY changed_at, src_key"; } > results/5_after_unmerge.txt
{ $PSQL -f sql/04b_compare.sql; for g in G0163 G0198 G0347; do $PSQL -c "SELECT src,src_key,name_ar,iban,city,district,postal_code,phone,confirmed_at,updated_at,updated_by FROM mdm.xref JOIN mdm.std USING (src,src_key) WHERE golden_id='$g' ORDER BY 1,2" -c "SELECT attribute,value,status,strategy,src,src_key,confirmed_at,conflict FROM mdm.golden_value WHERE golden_id='$g' ORDER BY 1"; done; } > results/6_survivorship.txt
{ $PSQL -c "TABLE rec.control ORDER BY 1" -c "TABLE rec.demo_fanout" -c "SELECT type,field,count(*) FROM rec.break GROUP BY 1,2 ORDER BY 1,2" -c "SELECT * FROM rec.break WHERE field IS NULL OR field='balance' ORDER BY type, golden_id" -c "(SELECT * FROM rec.break WHERE field='postal_code' ORDER BY golden_id LIMIT 2) UNION ALL (SELECT * FROM rec.break WHERE field='legal_name' ORDER BY golden_id LIMIT 2)";
  $PSQL -f sql/07_fix_and_rerun.sql; $PSQL -c "SELECT cause, count(*) FROM rec.break_log GROUP BY 1 ORDER BY 2 DESC" -c "TABLE rec.acceptance ORDER BY 1"; } > results/7_reconciliation.txt
$PSQL -f sql/12_rule_change.sql > results/11_rule_change.txt
$PSQL -f sql/10_override.sql; bash run.sh >/dev/null; $PSQL -c "SELECT golden_id,attribute,value,status FROM mdm.golden_value WHERE golden_id='G0347' AND attribute='iban'" > results/8_override.txt
$PSQL -f sql/11_trust_decay.sql > results/10_trust_decay.txt
python3 splink_match.py 2>/dev/null | grep -v iteration > results/9_splink.txt

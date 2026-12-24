#!/usr/bin/env bash
# يعيد كل نتيجة معروضة في الصفحات بالترتيب نفسه، ويكتبها في results/
# DATABASE_URL=postgresql://USER@localhost/dqlab bash reproduce.sh
set -euo pipefail; cd "$(dirname "$0")"; mkdir -p results
export PGOPTIONS="-c client_min_messages=warning"
P="psql ${DATABASE_URL:?} -v ON_ERROR_STOP=1 -q"
python3 generate_suppliers.py >/dev/null; python3 generate_feed.py >/dev/null
$P -f sql/01_load.sql -f sql/02_profile.sql -f sql/03_rules.sql -f sql/04_run.sql
$P -f sql/00_views.sql > results/1_profile.txt
{ $P -c "CALL dq.run_rules('2026-12-15 06:00+03')" -c "SELECT rule_id,dimension,title,checked,failed,score,threshold,ok,severity FROM dq.scorecard ORDER BY 1"; } > results/2_scorecard.txt
$P -f sql/05_truth.sql > results/3_rules_vs_truth.txt
$P -f sql/06_fitness.sql > results/4_fitness.txt
$P -f sql/07_sample.sql > results/5_sample.txt
$P -f sql/08_monitor.sql > results/6_monitor.txt
$P -f sql/09_rootcause.sql > results/7_rootcause.txt
$P -f sql/10_correct.sql > results/8_correct.txt
$P -f sql/11_gate.sql > results/9_gate.txt 2>&1
$P -c "TABLE dq.chart" --csv > results/chart.csv
if python3 -c "import great_expectations, psycopg2, pandas" 2>/dev/null; then python3 gx_check.py 2>/dev/null > results/12_great_expectations.txt
else echo "تخطّي التشغيل 12: ثبّت great_expectations وpsycopg2-binary وpandas ثم أعد"; fi
$P -f sql/12_after.sql > results/10_after.txt 2>&1
$P -f sql/13_issues.sql > results/11_issues.txt

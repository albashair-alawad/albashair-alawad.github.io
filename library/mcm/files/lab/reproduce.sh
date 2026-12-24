#!/usr/bin/env bash
# يعيد كل نتيجة معروضة في الصفحات بالترتيب نفسه، ويكتبها في results/
# DATABASE_URL=postgresql://USER@localhost/mcmlab bash reproduce.sh
set -euo pipefail; cd "$(dirname "$0")"; mkdir -p results
export PGOPTIONS="-c client_min_messages=warning"; P="psql ${DATABASE_URL:?} -v ON_ERROR_STOP=1 -q"
python3 generate.py >/dev/null
$P -f sql/01_sources.sql; python3 pipeline/run.py
$P -f sql/02_catalog.sql > results/1_catalog.txt
$P -f sql/03_codes.sql > results/2_codes.txt
{ python3 lineage.py; python3 check_lineage.py; python3 truth.py; } > results/3_lineage_runs.txt
$P -f sql/04_compare.sql > results/4_lineage.txt
python3 changes.py; $P -f sql/05_changes.sql > results/5_changes.txt
$P -f sql/06_operate.sql > results/6_operate.txt
if python3 -c "import openlineage.client" 2>/dev/null; then python3 openlineage_event.py > results/7_openlineage.json; else echo "تخطّي التشغيل 7: ثبّت openlineage-python ثم أعد"; fi

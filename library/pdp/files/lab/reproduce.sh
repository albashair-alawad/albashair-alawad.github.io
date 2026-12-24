#!/usr/bin/env bash
# يعيد كل نتيجة معروضة في الصفحات بالترتيب نفسه، ويكتبها في results/
# DATABASE_URL=postgresql://USER@localhost/pdplab bash reproduce.sh
set -euo pipefail; cd "$(dirname "$0")"; mkdir -p results
export PGOPTIONS="-c client_min_messages=warning"
P="psql ${DATABASE_URL:?} -v ON_ERROR_STOP=1 -q"
python3 generate_people.py >/dev/null
$P -f sql/01_load.sql
$P -f sql/02_discover.sql > results/1_discover.txt
$P -f sql/03_text.sql > results/2_text.txt
$P -f sql/04_classify.sql > results/3_classify.txt
$P -f sql/05_access.sql > results/4_access.txt
$P -f sql/06_mask.sql > results/5_mask.txt
$P -c "TABLE release.hashed" --csv > results/hashed.csv
$P -f sql/07_reid.sql > results/7_reid.txt
$P -f sql/08_tables.sql > results/8_tables.txt
$P -c "TABLE release.chart" --csv > results/chart.csv
python3 brute.py results/hashed.csv > results/6_brute.txt; rm results/hashed.csv
if python3 -c "import presidio_analyzer" 2>/dev/null; then python3 presidio_check.py 2>/dev/null > results/9_presidio.txt
else echo "تخطّي التشغيل 9: ثبّت presidio-analyzer ثم أعد"; fi

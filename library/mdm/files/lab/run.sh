#!/usr/bin/env bash
# التشغيل: DATABASE_URL=postgresql://user@host/mdmlab ./run.sh          (أضف --reset لبدء مركز جديد)
set -euo pipefail; cd "$(dirname "$0")"
PSQL="psql ${DATABASE_URL:-} -v ON_ERROR_STOP=1 -q"
export PGOPTIONS="-c client_min_messages=warning"
[ "${1:-}" = "--reset" ] && $PSQL -c "DROP SCHEMA IF EXISTS hub CASCADE"
for f in 01_load 02_standardize 03_match 04_survivorship 05_reconcile 06_accept; do $PSQL -f sql/$f.sql; done
$PSQL -c "TABLE rec.control ORDER BY 1" -c "SELECT type, field, count(*) FROM rec.break GROUP BY 1,2 ORDER BY 1,2" -c "TABLE rec.acceptance ORDER BY 1"

#!/bin/sh
# Alle Tests, gleichzeitig. Braucht gjs, python3, Firefox und geckodriver.
cd "$(dirname "$0")" || exit 1
f=0
TZ=Asia/Bangkok SOLL_18UTC=2026-12-31 SOLL_03UTC=2026-12-31 gjs logik.test.js & a=$!
TZ=Europe/Berlin SOLL_18UTC=2026-12-30 SOLL_03UTC=2026-12-31 gjs logik.test.js & b=$!
TZ=America/Los_Angeles SOLL_18UTC=2026-12-30 SOLL_03UTC=2026-12-30 gjs logik.test.js & c=$!
python3 oberflaeche.py & d=$!
for p in $a $b $c $d; do wait $p || f=1; done
exit $f

#!/bin/bash
# 전체 시험 (약 3분): SKIN=<모양 원본 폴더> bash .github/tests/all.sh [기록 폴더] [한꺼번에 몇 개]  ·  오래 걸리는 것부터 · 결과 = 기록 폴더/all.txt (이름 끝값 ok수 초 · 끝에 DONE)
cd "$(dirname "$0")/../.."; export L=${1:-$(mktemp -d)}; mkdir -p "$L"; : > "$L/all.txt"
one() { a=$(date +%s); timeout 150 node .github/tests/$1.js > "$L/$1.log" 2>&1 </dev/null; r=$?; echo "$1 $r $(grep -c '  ok ' "$L/$1.log") $(( $(date +%s) - a ))초" >> "$L/all.txt"; }; export -f one
F="run more thread duo pop html stick veil tune music cast lock ward undo write backup bar prompt meta fold bubs banner restore"
for f in .github/tests/*.js; do n=$(basename "$f" .js); [[ " fake $F " == *" $n "* ]] || F="$F $n"; done   # 새로 만든 시험도 저절로
printf '%s\n' $F | xargs -P "${2:-7}" -I{} bash -c 'one {}'
echo DONE >> "$L/all.txt"; cat "$L/all.txt"; ! grep -qvE '^(DONE|[a-z]+ 0 )' "$L/all.txt"

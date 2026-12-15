#!/bin/bash
cd /home/hatch/workspace/gita-game-build
OUT=qa-3d-real-guru/finale-seq
for i in 1 2 3; do
  code=$(curl -s -o /dev/null -w "%{http_code}" --max-time 3 http://127.0.0.1:8980/3d-real/index.html)
  if [ "$code" != "200" ]; then
    (cd www && setsid nohup python3 -m http.server 8980 >> ../$OUT/http.log 2>&1 < /dev/null &)
    sleep 2
  fi
  echo "=== attempt $i $(date '+%H:%M:%S') ===" >> $OUT/supervisor.log
  rm -f $OUT/progress.log
  tools/pwenv/bin/python -u tools/qa_guru_shots.py > $OUT/shots.log 2>&1
  if grep -q "QA FAST DONE OK" $OUT/shots.log; then echo "attempt $i SUCCESS $(date '+%H:%M:%S')" >> $OUT/supervisor.log; break; fi
  echo "attempt $i ended without success $(date '+%H:%M:%S')" >> $OUT/supervisor.log
  sleep 5
done
echo "SUPERVISOR DONE" >> $OUT/supervisor.log

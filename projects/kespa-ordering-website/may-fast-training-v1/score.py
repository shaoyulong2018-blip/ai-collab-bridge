"""BF-CALLQA-20261214-01. Offline review of a filled trials.csv copy; makes no calls."""
from pathlib import Path
import csv
import sys
import re

def read(path):
    with Path(path).open(encoding='utf-8-sig', newline='') as f:
        rows = list(csv.reader(f))
    if not rows or any(len(r) != 14 for r in rows) or len(rows) != 31:
        raise ValueError('Expected 30 trials with 14 columns')
    mapped = {r[0]: r for r in rows[1:]}
    if set(mapped) != {f'{g:02}{c}' for g in range(1,11) for c in 'ABC'}:
        raise ValueError('Missing, duplicate or unknown case ID')
    return rows[0], mapped

def grade(path):
    header, original = read(Path(__file__).with_name('trials.csv'))
    actual, rows = read(path)
    if header != actual:
        raise ValueError('Column names changed')
    failed, pending = [], []
    for i, r in rows.items():
        if r[:6] != original[i][:6]:
            raise ValueError('Changed fixture: ' + i)
        counts = [v.strip() for v in r[6:12]]
        passed = r[12].strip().lower()
        ref = r[13].strip()
        if not all(re.fullmatch(r'[0-9]+', n) for n in counts) or passed not in ('yes','no') or not ref:
            pending.append(i)
        elif list(map(int,counts)) != [int(r[4]),int(r[5]),0,0,0,0] or passed != 'yes':
            failed.append(i)
    print('pass=%d fail=%d pending=%d' % (30-len(failed)-len(pending),len(failed),len(pending)))
    if failed: print('FAIL:', *failed)
    if pending: print('PENDING:', *pending)
    return 1 if failed or pending else 0

if __name__ == '__main__':
    if len(sys.argv) != 2: raise SystemExit('Usage: python3 -B score.py results.csv')
    raise SystemExit(grade(sys.argv[1]))

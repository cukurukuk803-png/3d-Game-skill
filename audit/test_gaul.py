"""Black-box regression of the public route CLI. A caret marks a required first result."""
import argparse
import csv
import json
from pathlib import Path
import re
import subprocess
import sys
from collections import Counter

HERE = Path(__file__).resolve().parent


def normalize(s):
    return ' '.join(re.findall(r'\w+\+*', s.casefold().replace('_', ' ')))


def read_cases():
    previous = {normalize(row.split('|', 1)[1]) for name in ('prompts', 'holdout', 'buta')
                for row in (HERE / f'{name}.tsv').read_text(encoding='utf8').splitlines()}
    with (HERE / 'gaul.tsv').open(encoding='utf8') as f:
        cases = list(csv.DictReader(f, delimiter='|'))
    keys = {normalize(r['prompt']) for r in cases}
    assert len(cases) == len(keys) == 50 and not keys & previous
    return cases


def check(case, result):
    errors = []
    actual = {}
    for key, field in [('skill', 'skills'), ('modul', 'routes')]:
        hits = [r.get('topic', r.get('name', '')) for r in result[field]]
        actual[key] = ', '.join(filter(None, hits))
        for want in case[key].split(','):
            if want == '-':
                continue
            if want.lstrip('^') not in (hits[:1] if want.startswith('^') else hits):
                errors.append('perlu ' + want)
        for forbidden in filter(None, case['larangan'].split(',')):
            if forbidden in hits:
                errors.append('hindari ' + forbidden)
    return [actual['skill'], actual['modul'], ', '.join(errors) or 'OK']


def main():
    parser = argparse.ArgumentParser()
    parser.add_argument('root', type=Path)
    parser.add_argument('report', type=Path)
    parser.add_argument('--baseline', action='store_true')
    args = parser.parse_args()
    cli = args.root.resolve() / 'arunika-3d/scripts/arunika.py'
    good, total = Counter(), Counter()
    with args.report.open('w', encoding='utf8', newline='') as f:
        out = csv.writer(f, lineterminator='\n')
        out.writerow(['kelompok', 'prompt', 'skills', 'routes', 'hasil'])
        for case in read_cases():
            data = subprocess.check_output([sys.executable, '-B', cli, 'route', case['prompt']])
            row = check(case, json.loads(data))
            group = case['kelompok']
            total[group] += 1
            good[group] += row[-1] == 'OK'
            out.writerow([group, case['prompt'], *row])
    print({g: f'{good[g]}/{n}' for g, n in total.items()}, sum(good.values()), '/ 50')
    if not args.baseline and good != total:
        sys.exit(1)


if __name__ == '__main__':
    main()

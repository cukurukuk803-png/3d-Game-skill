"""Run the same parser independently on the final additions before the complete rescan."""
from pathlib import Path
import csv,sys
rows=csv.DictReader(open('audit/FILE-HULU.csv'))
last={r['path'] for r in csv.DictReader(open('audit/final/sintaks.csv'))}
extra=[Path(r['tujuan']) for r in rows if r['alasan'].startswith('redaksi') and r['tujuan'] not in last and r['path'].endswith(('.ts','.tsx','.cpp','.sh','.py'))]
assert len(extra)==13
source=Path('audit/test_static.py').read_text()
# Only the maintained auditor is evaluated, data paths cannot introduce code.
source=source[:source.index('files=sp.check_output')]+ 'files=extra\n' +source[source.index('def order('):]
sys.argv[1:]=['audit/tambahan']
exec(compile(source,'audit/test_static.py','exec'))

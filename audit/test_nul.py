"""Compare parser output for all final code additions and both importers."""
from pathlib import Path
import sys,hashlib,csv
base=Path('arunika-3d/studio/11-narasi/hyperframes/packages/cli/src/telemetry')
file=base/'lintStreaks.ts'
blob=file.read_bytes().split(b'\n// Arunika: escaped')[0].replace(br'\x00',b'\x00')
digest=hashlib.sha1(b'blob '+str(len(blob)).encode()+b'\0'+blob).hexdigest()
assert digest==next(r['blob'] for r in csv.DictReader(open('audit/FILE-HULU.csv')) if r['tujuan']==str(file))
print('NUL satu byte di baris',blob.count(b'\n',0,blob.index(0))+1,'blob',digest,'cocok sesudah pembalikan escape')
extra=[file,base/'lintRun.ts',base/'lintStreaks.test.ts']
source=Path('audit/test_static.py').read_text()
source=source[:source.index('files=sp.check_output')]+ 'files=extra\n' +source[source.index('def order('):]
sys.argv[1:]=['audit/nul']
exec(compile(source,'audit/test_static.py','exec'))

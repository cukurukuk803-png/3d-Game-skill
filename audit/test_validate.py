"""After generating the ledger, independently verify coverage of the indexed snapshot."""
from pathlib import Path
import collections,hashlib,csv,json,subprocess,zipfile
from test_ledger import paths
seen=set(); c=collections.Counter();z=collections.Counter()
for r in csv.DictReader(open('audit/LEDGER.csv')):
 assert r['status'] in ['OK','BERMASALAH','DIBUANG','BUTUH-GPU','BUTUH-LAYANAN','BELUM-DIVERIFIKASI'],r['path']
 p=r['path']
 c[r['status']]+=1
 if '!/' not in p:
    assert p not in seen
    seen.add(p)
    if not p.startswith('audit/'):
        assert r['catatan'].startswith('sha256='+hashlib.sha256(Path(p).read_bytes()).hexdigest()),p
 else:z[p.split('!/',1)[0]]+=1
expected=set(map(str,paths()))
assert expected==seen,(expected-seen,seen-expected)
print('ledger',sum(c.values()),'file',len(seen),'dalam arsip',sum(z.values()),'tanpa status 0',c)
for p,n in sorted(z.items()):
 with zipfile.ZipFile(p) as archive:
    regular=sum(not e.is_dir() for e in archive.infolist())
    assert n>=regular,p
    print(p,'file',regular,'bersama arsip bertingkat',n)
assert not subprocess.check_output(['git','ls-files','arunika-3d/studio-lokal'])
print('Tidak ada file khusus lokal dilacak Git')

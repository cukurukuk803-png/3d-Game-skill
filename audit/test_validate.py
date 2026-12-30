"""After generating the ledger, independently verify coverage of the indexed snapshot."""
from pathlib import Path
import collections,hashlib,csv,json,subprocess,tempfile,zipfile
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
for dataset,report in [('prompts','router-akhir'),('holdout','regresi'),('buta','buta')]:
 with tempfile.TemporaryDirectory() as temp:
    file=Path(temp)/'actual.csv'
    subprocess.run(['python3','-B','audit/test_router.py','.',file,'audit/'+dataset+'.tsv','--strict'],check=True,stdout=subprocess.PIPE)
    assert file.read_bytes()==Path('audit/uji',report+'.csv').read_bytes()
    print('Identik',dataset,len(list(csv.DictReader(file.open()))))
with tempfile.TemporaryDirectory() as temp:
 file=Path(temp)/'gaul.csv'
 subprocess.run(['python3','-B','audit/test_gaul.py','.',file],check=True,stdout=subprocess.PIPE)
 assert file.read_bytes()==Path('audit/uji/gaul.csv').read_bytes()
 print('Identik gaul 50')
with open('audit/CAKUPAN.csv') as f:
 rows=list(csv.DictReader(f))
 assert len(rows)==47
 for row in rows:
    assert int(row['hulu'])==sum(int(row[t]) for t in ('diambil','khusus_lokal','dibuang'))
    assert int(row['hulu'])==sum(int(row[t]) for t in ('sama','berbeda','belum'))
 print('47 total per sumber cocok')
with open('audit/akhir/status.txt') as f:
 status=f.read().splitlines()
 assert len(status)==11 and all(t.startswith('0 ') for t in status),status
 print('11 perintah akhir, 0 gagal')
assert len([line for line in Path('audit/akhir/browser-12.txt').read_text().splitlines() if line.endswith('no-console-errors')])==12
syntax=list(csv.DictReader(open('audit/ARSIP-KODE.csv')))
assert len(syntax)==177 and all(row['hasil']=='OK' for row in syntax)
print('12 browser software dan 177 analisis sintaks anggota ZIP terlampir')

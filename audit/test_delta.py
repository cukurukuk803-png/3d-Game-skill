"""Check a complete rerun against the prior scan and reparse each added unit separately."""
from pathlib import Path
from collections import Counter
import ast,csv,hashlib,json,sys,subprocess
old=Path('audit/final')
new=Path(sys.argv[1])
def read(p):return list(csv.reader(p.open()))[1:]
delta=set(r['tujuan'] for r in csv.DictReader(open('audit/FILE-HULU.csv')) if r['alasan'].startswith('redaksi') and r['path'].endswith(('.tsx','.ts','.sh','.py','.cpp')))
before={r[0] for r in read(old/'sintaks.csv')}
changed=delta-before
if '--snapshot' in sys.argv:
 for name in ['impor','sintaks','sinyal','kode']:
    f=old/(name+'.csv')
    csv.writer(open('audit/akhir/'+name+'-delta.csv','w'),lineterminator='\n').writerows([r for r in read(new/f.name) if r[0] in changed])
for path in sorted(old.glob('*.csv')):
 dest=new/path.name
 a=Counter(map(tuple,read(path)))
 b=Counter(map(tuple,read(dest)))
 only_before=a-b
 only_after=b-a
 print(path.name,'awal',sum(a.values()),'ulang',sum(b.values()),'hilang',sum(only_before.values()),'tambahan',sum(only_after.values()),'SHA-256',hashlib.sha256(dest.read_bytes()).hexdigest())
 assert not any(row[0] not in delta for row in list(only_before)+list(only_after)),path
 if only_after:
    for r in sorted({row[0] for row in only_after}):print('  +',r)
 assert not only_before,path
assert not read(new/'kode.csv')
actual={r[0] for r in read(new/'sintaks.csv')}
files=subprocess.check_output(['git','ls-files','-z','arunika-3d']).decode().strip('\0').split('\0')
files.extend(str(p) for p in Path('arunika-3d/studio-lokal').rglob('*') if p.is_file())
need={f for f in files if Path(f).suffix.lower() in ('.py','.js','.ts','.mjs','.sh','.jsx','.tsx','.cjs','.mts','.cts','.bash')}
for f in sorted(need-actual):
 print('BELUM-DIVERIFIKASI',f,'ada NUL',b'\0' in Path(f).read_bytes())
print('Kode',len(need),'diperiksa',len(actual),'tanpa parser',len(need-actual))
for p in sorted(Path('audit').glob('test_*')):
 if p.suffix=='.py':compile(p.read_bytes(),str(p),'exec')
 elif p.suffix=='.sh':subprocess.run(['bash','-n',p],check=True)
 elif p.suffix=='.cjs':subprocess.run(['node','--check',p],check=True)
 print('Sintaks tes',p,'OK')

"""Validate each retained source against its Git blob, the index and the distribution counts."""
from pathlib import Path
from collections import Counter,defaultdict
import hashlib,csv,json,subprocess,re
base=Path('arunika-3d')
def get(name):return json.loads((base/'catalog'/f'{name}.json').read_text())
src=get('studio-sources')
a=Path('audit')
def read(name):return list(csv.DictReader((a/(name+'.csv')).open()))
def save(name,rows):
 with (a/(name+'.csv')).open('w') as f:
    w=csv.DictWriter(f,rows[0].keys(),lineterminator='\n');w.writeheader();w.writerows(rows)
original=read('FILE-HULU')
redacted={r['path'] for r in read('REDAKSI')}
links={r['path'] for r in read('TAUTAN') if r['tujuan']}
meta={r['path'].replace('04-web/genex','01-produksi/genex') for r in read('baseline/metadata') if r['status']!='OK'}
tracked=set(subprocess.check_output(['git','ls-files','-z','arunika-3d/studio']).decode().strip('\0').split('\0'))
assert not subprocess.check_output(['git','ls-files','arunika-3d/studio-lokal'])
copies=set()
counts=defaultdict(Counter)
for row in original:
 path=row['tujuan']
 act=row['tindakan']
 c=counts[row['repo']]
 c[act]+=1
 c[row['awal']]+=1
 c['n']+=1
 if row['path'].split('/')[-1]=='SKILL.md':
    c['SKILL']+=1
    if act=='IMPOR':c['public']+=1
 if not path:
    assert act=='DIBUANG' and row['alasan']
    continue
 assert path not in copies,path
 copies.add(path)
 assert (path in tracked)==(act=='IMPOR')
 data=Path(path).read_bytes()
 h=hashlib.sha1(b'blob '+str(len(data)).encode()+b'\0'+data).hexdigest()
 row['akhir']='sama' if h==row['blob'] else 'berbeda'
 if row['akhir']=='berbeda':
    why=[]
    if path in links:why.append('tautan')
    if path in meta:why.append('frontmatter')
    if path in redacted:why.append('redaksi literal, lihat REDAKSI.csv')
    if path.endswith("/telemetry/lintStreaks.ts"):why.append("escape NUL di string TypeScript")
    assert why,path
    row['alasan']=' + '.join(why)
    c['edited']+=1
artifacts=tracked-copies
assert len(artifacts)==24 and all(Path(p).name in ('INDEX.md','SHA256SUMS') for p in artifacts)
totals=[]
for row in src:
 c=counts[row['repo']]
 assert c['public']==row['importedSkills'] and c['IMPOR']==row['files']
 assert c['SKILL']==row['upstreamSkills']
 totals.append(dict(repo=row['repo'],hulu=c['n'],sama=c['sama'],berbeda=c['berbeda'],belum=c['belum ada'],diambil=c['IMPOR'],khusus_lokal=c['LOKAL'],dibuang=c['DIBUANG'],skill_hulu=c['SKILL'],skill_distribusi=c['public'],persen=round(100*c['IMPOR']/c['n'],2),disunting=c['edited']))
save('CAKUPAN',totals);save('FILE-HULU',original)
print('47 pin',sum(counts.values(),Counter()))
print('indeks dan checksum bidang',len(artifacts))
for name in ('assets','repos','modules','effects','discovery','studio','studio-sources'):print(name,len(get(name)))
print('isi unik',len({r['hash'] for r in get('studio')}))
print('klip',sum(len(r.get('clips',[])) for r in get('assets')))
print('jenis aset',Counter(r['kind'] for r in get('assets')))
print('GLB Teluk Bara',len(list((base/'teluk-bara/assets/models').rglob('*.glb'))))
print('jumlah kode menurut 64 manifes',sum(r['code'] for r in get('repos')))
for r in get('repos'):
 files=[p for p in (base/r['path']).rglob('*') if p.is_file()]
 assert len(files)==r['files'] and sum(p.stat().st_size for p in files)==r['bytes']
print('jumlah berkas dan byte 64 sumber cocok')
print('distribusi',len(tracked),'lokal terlacak 0')

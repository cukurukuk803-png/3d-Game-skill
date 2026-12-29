"""Separate missing runtime paths from templates, generated files and fixtures."""
from pathlib import Path
from collections import Counter
import os,csv,sys
root=Path('audit')
direct=Path(sys.argv[1])
c=Counter()
w=csv.writer((root/'JALUR.csv').open('w'),lineterminator='\n')
w.writerow('id path baris target kategori bukti'.split())
for file,tag in [('tautan','A06'),('impor','A20')]:
 for row in csv.DictReader(open(direct/(file+'.csv'))):
    if tag=='A20' and (row['jenis']!='relatif tidak ditemukan' or row['modul']=='./lintStreaks.js' and (Path(row['path']).parent/'lintStreaks.ts').is_file()):continue
    p=Path(row['path']); f=row.get('modul',row.get('tujuan'))
    x=Path(os.path.normpath(p.parent/f))
    cat='BELUM-DIVERIFIKASI';note='tidak ada target tunggal di pin atau checkout'
    if tag=='A20':
        aliases={'/.github/':'/github-host/','/.agents/':'/agents-host/','/.claude/':'/claude-host/'}
        alias=str(x)
        for a,b in aliases.items():alias=alias.replace(a,b)
        if str(p).startswith(('arunika-3d/templates/','arunika-3d/workflows/')):
            cat='proyek hasil generator';note='akhir/generator.txt, akhir/browser-12.txt'
        elif Path(str(x)+'.fx').is_file():
            cat='sumber shader';note=str(x)+'.fx'
        elif alias!=str(x) and Path(alias).is_file():cat='nama host dipisahkan';note=alias
        elif any(s in f for s in ['/lib/coreBundle','/build/','/dist/','/out/','/generated/']):
            cat='keluaran build';note='tidak dibangun, periksa versi toolchain hulu'
        elif '/sources/' in str(p):
            cat='salinan terpilih';note='lihat UPSTREAM.json, integrasi tidak diuji'
        elif '/studio-lokal/' in str(p):
            cat='salinan terbatas';note='hanya lokal, integrasi tidak diuji'
        elif any(k in f for k in ['$'+'{','([^','*','...']):
            cat='nilai dinamis atau contoh';note='tidak ada ekspansi statis tunggal'
    else:
        if '/gamedev/skills/workflows/game-docs/references/' in str(p) or f in ('URL','path from flow root','path/file.ts','./images/foo.png') or f.startswith('link-to-'):
            cat='contoh atau template';note='isi ketika membuat dokumen tujuan'
        elif f in ('params,','player,','victim,','o,arg','2000','...', '`、`.md') or f.endswith('/`'):
            cat='sintaks potongan';note='kandidat dari pemindai, bukan jalur berkas yang pasti'
        elif f.startswith(('../html-ppt/','../../design-systems/','../open-design-landing')):
            cat='modul tidak ada di pin';note='lihat FILE-HULU.csv, jangan mengasumsikan varian lain setara'
        elif f.startswith('../../issues'):
            cat='tautan antarmuka GitHub';note='tidak tersedia dalam checkout'
    c[tag,cat]+=1
    w.writerow([tag,p,row['baris'],f,cat,note])
for k,v in sorted(c.items()):print(*k,v)

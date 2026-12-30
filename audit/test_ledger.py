"""Run at repository root. No checkout, extraction or execution of imported code."""
import csv, hashlib, io, json, re, struct, subprocess, zipfile, zlib
from collections import Counter
from pathlib import Path
from PIL import Image

A=Path('audit')
K=Path('arunika-3d')
sources={r['folder']:r['repo'] for r in json.loads((K/'catalog/studio-sources.json').read_text())}
results=Counter()
gpu=re.compile(r'(?i)(?:\b(?:cuda|cudnn|nvidia.gpu|torch\.cuda|flash.attn|triton\.jit)\b|requires?.{0,20}GPU)')
service=re.compile(r'(?i)(?:api[_ -]?key|requires?.{0,16}(?:server|editor)|mcp.server|api\.scenario\.com)')
def broken_entries(b):
    for m in re.finditer(b'PK\x03\x04',b):
        off=m.start()
        h=struct.unpack_from('<IHHHHHIIIHH',b,off)
        start=off+30+h[9]+h[10]
        name=b[off+30:off+30+h[9]].decode('utf8','replace')
        if name.endswith('/'):continue
        if h[3]==8:
            obj=zlib.decompressobj(-15)
            payload=obj.decompress(b[start:])
            yield name,payload,obj.eof,off
        else:yield name,b[start:start+h[7]],False,off

def binary_check(ext,b):
    if ext in ('png','jpg','jpeg','webp','gif','bmp'):
        with Image.open(io.BytesIO(b)) as im: im.verify()
        return 'Pillow'
    if ext=='glb':
        assert b[:4]==b'glTF' and int.from_bytes(b[8:12],'little')==len(b)
        size=int.from_bytes(b[12:16],'little')
        json.loads(b[20:20+size]);return 'GLB header + JSON'
    if ext=='fbx':assert b.startswith((b'Kaydara',b'; FBX'));return 'signature FBX'
    if ext=='ogg':assert b.startswith(b'OggS');return 'signature OGG'
    if ext in ('woff','woff2'):
        assert b[:4] in (b'wOFF',b'wOF2') and int.from_bytes(b[8:12],'big')==len(b)
        typ='woff2' if b.startswith(b'wOF2') else 'woff'
        return 'header '+typ.upper()+(' (ekstensi berbeda)' if typ!=ext else '')
    if ext=='pdf':assert b'%PDF-' in b[:1024];return 'signature PDF'
    if ext=='ttf':assert b[:4] in (b'\0\1\0\0',b'true',b'OTTO');return 'signature TTF'
    return 'baca byte'

source_map={folder.split('/')[-1]:repo for folder,repo in sources.items()}
core_sources={s['repo']:s for s in json.loads((K/'catalog/repos.json').read_text())}
models={'trellis','trellis2','unirig','hy-motion','foley','hunyuan3d','ace-step','infinigen'}
services={'scenario','godot-ai','unity-mcp','godot-mcp','blender-mcp','enginewire','claude-code'}
marks={}
for name,tag in [('tautan','A06'),('impor','A20'),('kode','A21')]:
    f=A/'final'/(name+'.csv')
    if f.is_file():
        for row in csv.DictReader(f.open()):
            if tag=='A20' and (row['jenis']!='relatif tidak ditemukan' or row['modul']=='./lintStreaks.js' and (Path(row['path']).parent/'lintStreaks.ts').is_file()):continue
            marks.setdefault(row['path'],set()).add(tag)
def classify_content(digest,low):
    if digest not in signals:
        flags = 0
        if any(k in low for k in (b'gpu',b'cuda',b'triton',b'flash',b'cudnn')) and gpu.search(low.decode('utf8','replace')):flags=1
        elif any(k in low for k in (b'api',b'mcp',b'require')) and service.search(low.decode('utf8','replace')):flags=2
        signals[digest]=flags
    return signals[digest]
signals={}
def inspect(path,b,problem='',extra=''):
    local=path.split('!/')[-1]
    if path.startswith('arunika-3d/studio-lokal/'):local=path.split('!/')[0]
    rel=local.removeprefix('arunika-3d/')
    parts=rel.split('/')
    origin='/'.join(parts[:3])
    group=parts[2] if len(parts)>2 and parts[0]=='studio' else parts[1] if len(parts)>1 and parts[0]=='studio-lokal' else 'inti'
    src=source_map.get(group,'/'.join(parts[1:3]) if rel.startswith('sources/') else 'Arunika')
    if path.removeprefix('Skill.zip!/').startswith('Universal'):src='Quaternius'
    if path.removeprefix('Skill.zip!/').startswith('kenney_'):src='Kenney'
    ext=Path(path.split('!/')[-1]).suffix.lower().lstrip('.') or 'data'
    digest=hashlib.sha256(b).hexdigest()
    note='sha256='+digest
    status='OK'
    binary=b'\0' in b or ext in ('zip','woff','woff2','glb','hdr','bin','fbx','pdf')
    test='baca byte'
    ids=marks.get(local,set()).copy()
    if path.startswith('audit/'):
        note='laporan atau bukti audit'
        binary=False
    else:
        if src!='Arunika' or rel.startswith(('vendor/','studio-lokal/')):
            status='BELUM-DIVERIFIKASI'
            note+='; perilaku pihak ketiga tidak dieksekusi'
        if binary:
            try:test=binary_check(ext,b)
            except Exception as exc:
                test='diagnostik '+type(exc).__name__
                problem='A22'
            if 'ekstensi berbeda' in test:ids.add('A27')
            note+='; '+test
            if ext!='zip' and not problem:
                status='BELUM-DIVERIFIKASI'
                note+='; lisensi dan rujukan di BINER.csv'
        low=b.lower() if not binary else b''
        if group in models or classify_content(digest,low)==1:
            status='BUTUH-GPU';note+='; indikasi CUDA/GPU atau paket inferensi/render'
        elif group in services or classify_content(digest,low)==2:
            status='BUTUH-LAYANAN';note+='; API/editor/server'
        if ids and status=='OK':
            status='BELUM-DIVERIFIKASI'
            note+='; periksa konteks jalur di final/'
    if problem:
        if status!='BUTUH-GPU':status='BERMASALAH'
        ids.add(problem)
    if extra:note+='; '+extra
    if binary:
        license_ref='arunika-3d/KREDIT.md'
        name=Path(local).name
        ref=refmap.get((name,group),'BELUM-DIVERIFIKASI, tidak ada rujukan nama statis')
        if group in source_map:license_ref=group+' (SUMBER.md dan LISENSI.csv)'
        elif src in core_sources:license_ref=core_sources[src]['spdx']+' (catalog/repos.json)'
        if rel.startswith('studio-lokal/'):license_ref='lokal, hak individual belum terbukti, lihat FILE-HULU.csv'
        if src in ('Kenney','Quaternius'):
            license_ref='CC0, License.txt dalam paket'
            ref='scripts/sourcing.py required + KREDIT.md, sumber CC0 wajib untuk new'
        if ext=='zip' and extra:test+='; '+extra
        if path=='Skill.zip' or path.startswith('paket/') and '!/' not in path:ref='tests/archive.py dan audit/test_install.py'
        binrow.writerow([path,src,digest,license_ref,ref,test])
    results[status]+=1
    writer.writerow([path,src,ext,status,' '.join(sorted(ids)),note])

def visit(path,b):
    if not (path.lower().endswith(('.zip','.zip (1)')) or b.startswith(b'PK\x03\x04')):
        return inspect(path,b)
    try:
        with zipfile.ZipFile(io.BytesIO(b)) as z:
            for info in z.infolist():
                if not info.is_dir():visit(path+'!/'+info.filename,z.read(info))
        inspect(path,b,extra='semua CRC dan entri dibaca')
    except (zipfile.BadZipFile,OSError,RuntimeError,ValueError,NotImplementedError) as exc:
        tag='A13' if path.startswith('Universal Animation Library 2') else 'A14' if path.startswith('Universal') else 'A22'
        inspect(path,b,tag,str(exc))
        if tag=='A22':return
        for name,data,eof,off in broken_entries(b):
            inspect(path+'!/'+name,data,tag,'header offset %d; akhir deflate=%s'%(off,eof))
        if path.startswith('Universal Animation Library 2') and path.endswith('.zip'):
            with zipfile.ZipFile(io.BytesIO(b)) as z:
                for entry in z.infolist():
                    if entry.header_offset<0 and not entry.is_dir():
                        inspect(path+'!/'+entry.filename,b'',tag,'header berada pada potongan awal')

def paths():
    out=subprocess.check_output(['git','ls-files','-z','--cached','--others','--exclude-standard']).decode().strip('\0').split('\0')
    return sorted({Path(p) for p in out if Path(p).is_file()}|{p for p in (K/'studio-lokal').rglob('*') if p.is_file()})

if __name__=='__main__':
    refmap={(r['nama'],r['kelompok']):r['path']+':'+r['baris'] for r in csv.DictReader((A/'REFERENSI-BINER.csv').open())}
    for p in [K/'catalog/assets.json',K/'catalog/effects.json',K/'KREDIT.md',K/'teluk-bara/assets/models/KREDIT.md']:
        for i,line in enumerate(p.read_text().splitlines(),1):
            for name in re.findall(r'[\w.-]+\.(?:glb|gltf|jpg|png|hdr|bin|ogg|ttf|mp3)',line,re.I):
                refmap[name,'inti']=f'{p}:{i}'
    with (A/'LEDGER.csv').open('w') as l,(A/'BINER.csv').open('w') as b:
        writer=csv.writer(l,lineterminator='\n')
        binrow=csv.writer(b,lineterminator='\n')
        writer.writerow('path sumber tipe status id_temuan catatan'.split())
        binrow.writerow('path sumber sha256 lisensi rujukan validasi'.split())
        for p in paths():
            if p.as_posix() in ('audit/LEDGER.csv','audit/BINER.csv'):
                inspect(str(p),b'');continue
            visit(str(p),p.read_bytes())
    print(sum(results.values()),results)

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
    if ext=='ttf':assert b[:4] in (b'\0\1\0\0',b'true',b'OTTO');return 'signature TTF'
    return 'baca byte'

def inspect(path,b,problem='',extra=''):
    local=path.split('!/')[-1]
    rel=local.removeprefix('arunika-3d/')
    group='/'.join(rel.split('/')[:3])
    src=sources.get(group,'/'.join(rel.split('/')[:3]) if rel.startswith('sources/') else 'Arunika')
    if local.startswith('Universal') or path.startswith('Universal'):src='Quaternius'
    if path.startswith('kenney_'):src='Kenney'
    ext=Path(local).suffix.lower().lstrip('.') or 'data'
    status='OK'
    note='sha256='+hashlib.sha256(b).hexdigest()
    binary=b'\0' in b or ext in ('zip','woff','glb','hdr','bin','fbx')
    if src!='Arunika' or rel.startswith(('vendor/','studio-lokal/')):
        status='BELUM-DIVERIFIKASI'
        note+='; integritas byte; perilaku pihak ketiga tidak dieksekusi'
    if local.startswith('audit/'):note='laporan atau bukti audit'
    if binary:
        try:note+='; '+binary_check(ext,b)
        except Exception as exc:problem='A14';note+='; '+type(exc).__name__
        if ext!='zip' and not problem:
            status='BELUM-DIVERIFIKASI'
            note+='; gunakan BINER.csv untuk lisensi dan rujukan'
    else:
        decoded=b.decode('utf8','replace')
        if gpu.search(decoded) or any(k in rel for k in ['/trellis/','/trellis2/','/unirig/','/hy-motion/','/foley/','/hunyuan3d/']):
            status='BUTUH-GPU';note+='; indikasi statis CUDA/GPU atau paket inferensi'
        elif service.search(decoded):status='BUTUH-LAYANAN';note+='; indikasi API/editor/server'
    if problem:status='BERMASALAH'
    if extra:note+='; '+extra
    if binary and ext!='zip':
        license_ref='KREDIT.md'
        if group in sources:license_ref=group+' (SUMBER.md)'
        if src in ('Kenney','Quaternius'):license_ref='CC0; License.txt dalam paket'
        binrow.writerow([path,src,hashlib.sha256(b).hexdigest(),license_ref,refmap.get(Path(local).name,'referensi spesifik belum ditemukan'),note.split('; ')[-2]])
    results[status]+=1
    writer.writerow([path,src,ext,status,problem,note])

def visit(path,b):
    if not ('.zip' in path.split('!/')[-1].lower() or b.startswith(b'PK\x03\x04')):
        return inspect(path,b)
    try:
        with zipfile.ZipFile(io.BytesIO(b)) as z:
            for info in z.infolist():
                if not info.is_dir():visit(path+'!/'+info.filename,z.read(info))
        inspect(path,b,extra='semua CRC dan entri dibaca')
    except (zipfile.BadZipFile,OSError,RuntimeError,ValueError,NotImplementedError) as exc:
        tag='A13' if path.startswith('Universal Animation Library 2') else 'A14'
        inspect(path,b,tag,str(exc))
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
    refmap={}
    for p in [K/'catalog/assets.json',K/'catalog/effects.json',K/'KREDIT.md',K/'teluk-bara/assets/models/KREDIT.md']:
        for i,line in enumerate(p.read_text().splitlines(),1):
            for name in re.findall(r'[\w.-]+\.(?:glb|gltf|jpg|png|hdr|bin|ogg|ttf|mp3)',line,re.I):
                refmap[name]=f'{p}:{i}'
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

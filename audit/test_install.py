"""Extract only authorized Arunika packages to a fresh parent, including partial install."""
from pathlib import Path
from tempfile import TemporaryDirectory
from zipfile import ZipFile
import subprocess,json,hashlib
from shutil import copyfileobj
K=Path('arunika-3d')
tracked=set(subprocess.check_output(['git','ls-files','-z','arunika-3d']).decode().strip('\0').split('\0'))
seen=set()
with TemporaryDirectory() as d:
 parent=Path(d)
 def extract(p):
    with ZipFile(p) as z:
        for m in z.infolist():
            name=m.filename
            assert name in tracked and name not in seen and '..' not in Path(name).parts
            file=parent/name
            file.parent.mkdir(parents=True,exist_ok=True)
            with file.open('xb') as out,z.open(m) as src:copyfileobj(src,out)
            assert file.read_bytes()==Path(name).read_bytes(),name
            seen.add(name)
        print(p,len(z.infolist()),'identik',flush=True)
 def check(parts):
    def cmd(script,*args):
        return json.loads(subprocess.check_output(['python3','-B','scripts/'+script+'.py',*args],cwd=parent/K))
    report=cmd('kit','check')
    assert report['ok'] and len(report['optionalPartsAbsent'])==parts,report
    route=cmd('arunika','route','quest bercabang Godot')
    missing=[v['missing'] for v in route['skills'] if 'missing' in v]
    print('absen',parts,'hash',report['hashes'],'missing',missing,flush=True)
    assert missing=={12:['paket/02-gameplay.zip','paket/06-aset.zip'],11:['paket/06-aset.zip'],10:[],0:[]}[parts]
 extract('Skill.zip')
 check(12)
 order=sorted(Path('paket').glob('*.zip'))
 for i in (1,5):extract(order[i]);check(12-(1 if i==1 else 2))
 for i,p in enumerate(order):
    if i not in (1,5):extract(p)
 assert len(order)==12 and seen==tracked
 check(0)
 print(len(seen),'anggota unik dari 13 ZIP, persis checkout')

"""Absence of an optional Studio pack is legitimate. Partial or damaged content must fail."""
from pathlib import Path
from zipfile import ZipFile
import subprocess,tempfile,json,sys
sys.path.insert(0,"arunika-3d/scripts")
from sourcing import PACKS
allowed={n for n,_ in PACKS.values()}
with tempfile.TemporaryDirectory() as d:
 k=Path(d)/'arunika-3d'
 for file in ['Skill.zip','paket/02-gameplay.zip']:
    with ZipFile(file) as z:
        assert all((p.startswith('arunika-3d/') or p in allowed) and '..' not in Path(p).parts for p in z.namelist())
        z.extractall(d)
 def check(path):
    p=k/path; b=p.read_bytes()
    try:
        p.unlink()
        cmd=subprocess.run(['python3','-B','scripts/kit.py','check'],cwd=k,capture_output=True)
        r=json.loads(cmd.stdout)
        assert cmd.returncode==1 and not r['ok'] and path in r['failures']
        print('Ditolak sesuai harapan',r['failures'])
    finally:p.write_bytes(b)
 for path in ['SHA256SUMS','studio/02-gameplay/SHA256SUMS','studio/02-gameplay/INDEX.md']:check(path)
 for name in sorted(allowed):
    path=Path(d)/name
    data=path.read_bytes()
    path.unlink()
    try:
        r=subprocess.run(['python3','-B','scripts/arunika.py','new',str(Path(d)/'absent'),'rpg'],cwd=k,capture_output=True,text=True)
        assert r.returncode and name in r.stderr and not (Path(d)/'absent').exists(),r.stderr
        print("Generator menolak kehilangan",name)
    finally:path.write_bytes(data)

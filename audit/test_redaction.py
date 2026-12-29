"""Remove key-shaped constants, including fixtures. Never log the value."""
import re, csv, sys, subprocess
from pathlib import Path
rx=re.compile(rb"""(?i)(?:(?:api[_-]?key|access[_-]?token|client[_-]?secret|password|auth[_-]?token)["']?\s*[:=]\s*["']([a-z0-9_./+=-]{24,})["']|\b((?:gh[pousr]_[a-z0-9]{35,}|sk-[a-z0-9]{27,}|AIza[\w-]{35}|AKIA[A-Za-z0-9]{16}|xox[baprs]-[0-9a-z-]{15,}|ph[cx]_[a-z0-9_]{23,}|(?:pk_live|sb_secret)_[a-z0-9_]{12,})))""")
write='--write' in sys.argv
if write:
    out=open('audit/REDAKSI.csv','w')
    writer=csv.writer(out,lineterminator='\n')
    writer.writerow(['path','baris','bukti'])
count=0
if '--initial' in sys.argv:
    paths=sorted({s for n in ('/tmp/secret-candidates','/tmp/keys-public') for s in Path(n).read_text().splitlines()})
else:paths=subprocess.check_output(['git','ls-files','-z','arunika-3d/studio']).decode().strip('\0').split('\0')
for name in paths:
 p=Path(name)
 d=p.read_bytes()
 if b'\0' in d:continue
 out=d
 for m in rx.finditer(d):
    count+=1
    if write:
        v=m[1] or m[2]
        out=out.replace(v,b'REDACTED')
        writer.writerow([p,d.count(b'\n',0,m.start())+1,'literal berbentuk kredensial, termasuk fixture dan telemetri'])
    else:print(p,d.count(b'\n',0,m.start())+1)
 if d!=out:p.write_bytes(out)
print(count,'matches')
if not write and count:sys.exit(1)

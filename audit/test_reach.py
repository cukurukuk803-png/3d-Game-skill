"""Check every ID via the actual search handler including private skills when available."""
from pathlib import Path
import csv,json,sys,tempfile
sys.path.insert(0,'arunika-3d/scripts')
import studio
paths=[p for base in ('studio','studio-lokal') for p in (studio.ROOT/base).rglob('SKILL.md')]
ids=set()
with open(sys.argv[1],'w') as f:
 w=csv.writer(f,lineterminator='\n')
 w.writerow(['id','file','status'])
 for p in sorted(paths):
    rel=p.relative_to(studio.ROOT).as_posix()
    key=studio.identifier(rel)
    hits=studio.search(key,1)
    assert key not in ids and hits and hits[0]['file']==rel and 'missing' not in hits[0],rel
    w.writerow([key,rel,'fixture' if '/fixtures/' in rel else 'terjangkau'])
    ids.add(key)
print(len(ids),'ID unik, 0 yatim dalam Studio')
with tempfile.TemporaryDirectory() as d:
 p=Path(d)
 (p/'package.json').write_text('{"devDependencies":{"phaser":"^3.9.0"}}')
 assert studio.route('tilemap',p,1)[1][0]['topic']=='phaser-core'
print('Phaser 3 devDependencies OK')

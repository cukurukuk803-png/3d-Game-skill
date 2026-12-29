"""Evaluate top three on frozen inputs. Run holdout only after freezing the patch."""
import sys,csv,collections
from pathlib import Path
sys.path.insert(0,str(Path(sys.argv[1])/'arunika-3d/scripts'))
import studio
counts=collections.Counter()
with Path(sys.argv[2]).open('w') as f:
 w=csv.writer(f,lineterminator='\n');w.writerow(['prompt','harapan','hasil','status','top1'])
 for row in Path(sys.argv[3]).read_text().splitlines():
    want,q=row.split('|')
    engine,hits=studio.route(q,None,3)
    actual=[h.get('topic',h.get('name')) for h in hits]
    state='benar' if (want in actual or want=='-' and not actual) else 'salah' if actual else 'kosong'
    counts[state]+=1
    w.writerow([q,want,' / '.join(actual),state,int((actual or ['-'])[0]==want)])
print(counts)
if '--strict' in sys.argv:
    assert not counts['salah'] and not counts['kosong'],counts

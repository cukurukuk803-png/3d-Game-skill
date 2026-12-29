"""Read-only remote HEAD vs the lock. Download metadata, never execute upstream."""
import concurrent.futures as cf,subprocess as sp,json,csv
from pathlib import Path
repos=json.loads(Path('arunika-3d/catalog/studio-sources.json').read_text())
def compare(row):
 repo,pin=row['repo'],row['commit']
 old=json.loads(Path('/tmp/hub/%d.json'%(repos.index(row)+1)).read_text())
 assert old['sha']==pin and not old['truncated']
 try:
    sha=sp.check_output(['git','ls-remote','https://github.com/'+repo+'.git','HEAD'],timeout=60).decode().split()[0]
    if sha==pin:return [[repo,pin,sha,'sama','','']]
    new=json.loads(sp.check_output(['curl','-fsSL','--retry','2',f'https://api.github.com/repos/{repo}/git/trees/{sha}?recursive=1'],timeout=100))
    assert new['sha']==sha and not new['truncated']
    def files(t):return {x['path']:x['sha'] for x in t['tree'] if x['type']!='tree'}
    a,b=files(old),files(new)
    return [[repo,pin,sha,'baru' if f not in a else 'hapus' if f not in b else 'ubah',f,b.get(f,'')] for f in sorted(a.keys()|b.keys()) if a.get(f)!=b.get(f)] or [[repo,pin,sha,'isi sama','','']]
 except Exception as e:return [[repo,pin,'','BELUM-DIVERIFIKASI',type(e).__name__,'']]
with cf.ThreadPoolExecutor(5) as pool,open('audit/HEAD.csv','w') as f:
 w=csv.writer(f,lineterminator='\n');w.writerow('repo pin HEAD jenis path blob'.split())
 for rows in pool.map(compare,repos):w.writerows(rows)

"""Bukti statis, dijalankan dari root. Jangan eksekusi konten hulu."""
import sys,subprocess as sp,ast,re,os,json,csv,collections,urllib.parse,warnings
from pathlib import Path
import yaml
from concurrent.futures import ThreadPoolExecutor
warnings.filterwarnings('ignore',category=SyntaxWarning)
out=Path(sys.argv[1])
out.mkdir(exist_ok=True,parents=True)
files=sp.check_output(['git','ls-files','-z','--cached','--others','--exclude-standard','arunika-3d','*.md','.github']).decode().strip('\0').split('\0')
files=[Path(s) for s in set(files) if not s.startswith(('audit/','paket/')) and Path(s).is_file()]
files.extend(p for p in Path('arunika-3d/studio-lokal').rglob('*') if p.is_file())
def order(p):
    a=p.parts
    if len(a)>2 and a[1]=='studio':return ('0',str(p))
    return (str(['sources','scripts','engine','systems','templates'].index(a[1])+1) if len(a)>1 and a[1] in ('sources','scripts','engine','systems','templates') else '9',str(p))
files.sort(key=order)
def table(name,columns):
 t=csv.writer((out/(name+'.csv')).open('w'),lineterminator='\n')
 t.writerow(columns.split());return t
checks=table('kode','path baris tipe bukti')
links=table('tautan','path baris tujuan')
risk=table('sinyal','path baris indikator bukti')
imports=table('impor','path baris modul jenis')
fm=table('metadata','path baris name description status')
duplicates=table('nama-ganda','path baris name jumlah')
names=collections.defaultdict(list)
scripts=[]
syntax=table('sintaks','path parser status')
patterns={'hapus':r'\b(?:rm\s+-[frFR]+|rmtree\(|Remove-Item\s|unlinkSync\(|os\.remove\(|rmSync\()',
'jaringan':r'\b(?:fetch|requests\.(?:get|post|put)|axios\.(?:post|get)|urlopen|sendBeacon)\(|\b(?:curl|wget)\s+-',
'host':r'(?:CLAUDE_(?:PLUGIN|PROJECT|SKILL)|CODEX_HOME|/Users/|/home/|[CDE]:\\|/data/data/com\.termux)',
'eksekusi':r'\b(?:eval|exec|os\.system|subprocess\.(?:run|Popen))\(|shell\s*=\s*True|\|\s*(?:bash|sh)\b',
'instruksi':r'ignore (?:all|previous|prior) instructions|bypass permissions|skip.permissions|sudo\s+(?:npm|pip|rm)',
'gpu':r'torch\.cuda|\.cuda\(|CUDA_HOME|requires?\s+(?:an?\s+)?(?:NVIDIA|GPU)'}
patterns={k:re.compile(v,re.I|re.ASCII) for k,v in patterns.items()}
def ref(p,n,r):
 if not r.startswith('.'):
    if len(r)<160 and r and not r.startswith(('node:','http:','https:','data:','/')):imports.writerow([p,n,r[:140],'paket/alias'])
    return
 if len(r)>512:return
 base=p.parent/r.split('?')[0].split('#')[0]
 if base.exists() or any(Path(str(base)+ext).exists() for ext in ('.ts','.tsx','.js','.jsx','.json','.py','.mjs','.d.ts')):return
 if base.suffix in ('.js','.jsx','.mjs','.cjs') and any(base.with_suffix(e).exists() for e in ('.ts','.tsx','.mts','.cts','.d.ts')):return
 imports.writerow([p,n,r[:140],'relatif tidak ditemukan'])
filters={'hapus':('rm','rmtree','remove','unlink'), 'jaringan':('fetch','request','axios','urlopen','beacon','curl','wget'),'host':('claude','codex','users/','home/','termux',':\\'), 'eksekusi':('eval','exec','system','subprocess','shell','|'), 'instruksi':('ignore','bypass','skip','sudo'), 'gpu':('cuda','requires')}
for p in files:
 ext=p.suffix.lower()
 if ext not in ('.md','.mdx','.txt','.js','.ts','.mjs','.mts','.cjs','.cts','.jsx','.tsx','.sh','.py','.yml','.yaml','.html','.gd','.cs','.ps1','.bash','.toml','.json','.rs','.cpp','.bat','.java','.cfg','.luau'):continue
 data=p.read_bytes()
 if b'\0' in data:continue
 text=data.decode('utf-8-sig','replace')
 if p.name=='SKILL.md':
    record={};status='OK';line=1
    if not text.startswith('---\n') and not text.startswith('---\r\n'):status='tanpa frontmatter'
    else:
        try:
            raw=re.split(r'^---\s*$',text,flags=re.M)[1]
            record=yaml.safe_load(raw)
            if not isinstance(record,dict):record={}
            for key in ('name','description'):
                if not isinstance(record.get(key),str) or not record[key].strip():status='field '+key;break
            m=re.search('^name:',raw,re.M)
            if m:line=raw.count('\n',0,m.start())+1
        except yaml.YAMLError as e:status='YAML invalid';line=getattr(e.problem_mark,'line',0)+1
    name=record.get('name','')
    fm.writerow([p,line,name,bool(record.get('description')),status])
    if name:names[str(name)].append((p,line))
 if ext in ('.md','.mdx'):
    fenced=False
    for n,line_text in enumerate(text.splitlines(),1):
        if line_text.strip().startswith(('```','~~~')):fenced=not fenced;continue
        if fenced or '](' not in line_text:continue
        for m in re.finditer(r'\]\((<[^>]+>|[^\s)]+)',line_text):
            r=urllib.parse.unquote(m[1].strip('<>').split('#')[0].split('?')[0])
            if not r or r.startswith(('/', '$','{')) or ':' in r or len(r)>600:continue
            try:exists=(p.parent/r).exists()
            except OSError:exists=False
            if not exists:links.writerow([p,n,r])
 if ext in ('.js','.jsx','.ts','.mjs','.mts','.cjs','.cts','.tsx'):scripts.append(str(p))
 if ext=='.py':
    try:
        tree=ast.parse(data,filename=str(p))
        compile(tree,str(p),'exec')
        syntax.writerow([p,'CPython','OK'])
        for node in ast.walk(tree):
            if isinstance(node,ast.ImportFrom):
                if node.level and node.module:
                    base=p.parents[min(node.level-1,len(p.parents)-1)]
                    ref(p,node.lineno,'./'+os.path.relpath(base/node.module.replace('.','/'),p.parent))
                elif node.module:imports.writerow([p,node.lineno,node.module,'python'])
            elif isinstance(node,ast.Import):
                for name in node.names:imports.writerow([p,node.lineno,name.name,'python'])
    except (ValueError,SyntaxError) as e:
        checks.writerow([p,getattr(e,'lineno',1),'python',getattr(e,'msg','parse error')]);syntax.writerow([p,'CPython','diagnostik'])
 if ext in ('.sh','.bash'):
    r=sp.run(['bash','-n',str(p)],capture_output=True)
    syntax.writerow([p,'bash -n','diagnostik' if r.returncode else 'OK'])
    if r.returncode:
        e=r.stderr.decode('utf8','replace')
        m=re.search(r'line (\d+)',e);checks.writerow([p,m[1] if m else 1,'bash',e.splitlines()[0][:140]])
 low=text.lower()
 for k,rx in patterns.items():
    if not any(t in low for t in filters[k]):continue
    last=0;n=1
    for m in rx.finditer(text):
        n+=text.count('\n',last,m.start());last=m.start()
        risk.writerow([p,n,k,m[0]])
for name,entries in names.items():
 if len(entries)>1:
    for p,n in entries:duplicates.writerow([p,n,name,len(entries)])
print(len(files),'files',len(scripts),'JS/TS',flush=True)
def parse_js(i):
 r=sp.run(['node','--experimental-vm-modules','--no-warnings','audit/test_js.cjs'],input=json.dumps(scripts[i:i+600]),text=True,stdout=sp.PIPE,check=True)
 return r.stdout
for output in ThreadPoolExecutor(2).map(parse_js,range(0,len(scripts),600)):
 for row in output.splitlines():
    p,issues,refs=json.loads(row)
    syntax.writerow([p,'node/TS','diagnostik' if issues else 'OK'])
    for n,issue in issues:checks.writerow([p,n,'JS/TS',issue])
    for n,path in refs:ref(Path(p),n,path)

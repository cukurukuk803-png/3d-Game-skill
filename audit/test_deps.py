"""Inventory dependency and license evidence. No installer or package import."""
from pathlib import Path
import csv,json,re,hashlib,subprocess,collections
root=Path('arunika-3d')
paths=[Path(s) for s in subprocess.check_output(['git','ls-files','-z','arunika-3d']).decode().strip('\0').split('\0')]
paths.extend(p for p in (root/'studio-lokal').rglob('*') if p.is_file())
def writer(file,cols):
 w=csv.writer(open('audit/'+file+'.csv','w'),lineterminator='\n')
 w.writerow(cols.split())
 return w
licenses=writer('LISENSI','path baris sha256 akses')
manifest=writer('DEPENDENSI','path baris jenis sha256 audit')
deps=writer('VERSI','path baris kelompok dependensi versi')
refs=writer('REFERENSI-BINER','nama kelompok path baris')
count=collections.Counter()
filenames=collections.defaultdict(set)
def group(p):
 if p.parts[1] in ['sources','studio']:return '/'.join(p.parts[2:4])
 if p.parts[1]=='studio-lokal':return p.parts[2]
 return 'inti'
def package(g):return g.split('/')[-1]
for p in paths:
 if p.suffix.lower() in ('.png','.jpg','.jpeg','.webp','.gif','.ico','.ttf','.otf','.woff','.woff2','.glb','.fbx','.bin','.gltf','.pdf','.ogg','.mp3','.hdr','.zip','.wasm','.ktx2','.exr','.bmp'):filenames[package(group(p))].add(p.name)
known={'package.json','pyproject.toml','requirements.txt','cargo.toml','go.mod','go.sum','package-lock.json','pnpm-lock.yaml','yarn.lock','bun.lock','composer.json','pom.xml','build.gradle','setup.py','setup.cfg','pipfile','dockerfile','cmakelists.txt','manifest.json','environment.yml','uv.lock','cargo.lock','project.godot','gemfile','deno.json','global.json','tsconfig.json','build.gradle.kts','packages-lock.json','poetry.lock'}
seen=set()
for p in sorted(paths):
 name=p.name.lower()
 if re.search(r'(^|[-_.])(licen[cs]e[s]?|notice[s]?|copying|copyright|credits|kredit|ofl)([_.-]|$)',name) or 'licenses' in p.parts:
    licenses.writerow([p,1,hashlib.sha256(p.read_bytes()).hexdigest(),'lokal' if 'studio-lokal' in p.parts else 'distribusi']);count['lisensi']+=1
 match=name in known or name.startswith('requirements') and name.endswith('.txt') or p.suffix.lower() in ('.csproj','.uproject','.uplugin','.gemspec','.asmdef')
 if not match and p.suffix.lower() not in ('.ts','.tsx','.js','.jsx','.mjs','.cjs','.md','.mdx','.py','.json','.css','.html','.cs','.gd','.yml','.yaml','.toml','.txt','.gltf','.rs','.cpp','.xml','.tscn','.svg'):continue
 data=p.read_bytes()
 text=data.decode('utf-8-sig','replace')
 if match:
    manifest.writerow([p,1,name,hashlib.sha256(data).hexdigest(),'npm audit lihat baseline/npm-audit.json' if str(p)=='arunika-3d/package-lock.json' else 'BELUM-DIVERIFIKASI, metadata statis tanpa instalasi'])
    count['manifest']+=1
    if name=='package.json':
        try:d=json.loads(text)
        except ValueError:d={}
        for cat in ('dependencies','devDependencies','peerDependencies','optionalDependencies','engines'):
            values=d.get(cat,{}) if isinstance(d,dict) else {}
            if not isinstance(values,dict):continue
            for key,v in values.items():
                i=text.find(json.dumps(key),max(text.find(json.dumps(cat)),0))
                ver=str(v)
                if not re.fullmatch(r'[\w.,~^*+ <>=|:-]{1,100}',ver):ver='lihat berkas, URL atau referensi lokal'
                deps.writerow([p,text.count('\n',0,i)+1,cat,key,ver]);count['versi']+=1
    elif name.startswith('requirements') or name in ('pyproject.toml','cargo.toml','go.mod'):
        for n,line in enumerate(text.splitlines(),1):
            m=re.match(r"""\s*["']?([a-zA-Z][\w.\[\],-]*)\s*([>=~!<^ ]+["']?[~^=<> ]*[0-9][A-Za-z0-9.*>=<! ,~-]*)""",line)
            if m:deps.writerow([p,n,name,m[1],m[2].strip()]);count['versi']+=1
 g=package(group(p))
 if not filenames[g]:continue
 low=data.lower()
 if not any(s in low for s in (b'.png',b'.jpg',b'.jpeg',b'.webp',b'.gif',b'.ttf',b'.otf',b'.woff',b'.glb',b'.fbx',b'.bin',b'.gltf',b'.ogg',b'.mp3',b'.hdr',b'.zip',b'.wasm',b'.ktx2',b'.pdf',b'.bmp',b'.exr',b'.ico')):continue
 n=1;prev=0
 for m in re.finditer(r'\.(?:png|jpg|jpeg|webp|gif|ttf|otf|woff2?|glb|fbx|bin|gltf|ogg|mp3|hdr|zip|wasm|ktx2|pdf|bmp|exr|ico)\b',text,re.I):
    file=re.search(r'[\w.+-]+$',text[max(0,m.start()-255):m.start()])
    if not file:continue
    b=file[0]+m[0]
    if b not in filenames[g] or (b,g) in seen:continue
    n+=text.count('\n',prev,m.start());prev=m.start()
    refs.writerow([b,g,p,n]);seen.add((b,g));count['refs']+=1
print(count)

"""Katalog, audit dan peladen lokal. Python 3.9+, standard library."""
import argparse,hashlib,json,struct,sys,re,shutil,platform
from pathlib import Path
from http.server import SimpleHTTPRequestHandler,ThreadingHTTPServer
from urllib.parse import unquote,urlparse
from functools import partial
ROOT=Path(__file__).resolve().parents[1]
DEMOS = ("SIRKUIT-SENJA.html", "ORBIT-MERAH.html", "KODE-PRISMA.html",
         "TITIK-AWAL.html", "KEPULAUAN-EMBUN.html", "TANGGA-AWAN.html")


def package_for(path):
    if path in DEMOS:
        return "01-produksi"
    if path.startswith(("assets/scans/", "assets/pbr/")):
        return "06-aset"
    return path.split("/")[1] if path.startswith("studio/") else "Skill"


def catalog(key):
    return json.loads((ROOT/'catalog'/(key+'.json')).read_text(encoding='utf-8'))
def show(obj):print(json.dumps(obj,ensure_ascii=False,indent=2))
def inspect(path):
    path=Path(path)
    if path.suffix.lower()=='.glb':
        with path.open('rb') as f:
            magic,ver,size,n,tag=struct.unpack('<4sIII4s',f.read(20))
            if magic!=b'glTF' or ver!=2 or size!=path.stat().st_size or tag!=b'JSON' or n>min(size-20,32*1024**2):raise ValueError('Header GLB rusak atau JSON terlalu besar')
            model=json.loads(f.read(n))
            if size>n+20:
                length,kind=struct.unpack('<I4s',f.read(8))
                if kind!=b'BIN\0' or length+n+28>size or length<model['buffers'][0]['byteLength']:raise ValueError('Panjang BIN tidak valid')
    else:model=json.loads(path.read_text('utf-8'))
    warnings=[];dependencies=[]
    for x in model.get('buffers',[])+model.get('images',[]):
        uri=x.get('uri','')
        if uri and not uri.startswith('data:'):
            dest=(path.parent/unquote(uri)).resolve()
            if urlparse(uri).scheme or path.parent.resolve() not in dest.parents or not dest.is_file():warnings.append('URI tidak lokal atau hilang: '+uri)
            else:dependencies.append(uri)
    nodes=model['nodes'];skins=model.get('skins',[])
    joints=[[nodes[j].get('name',str(j)) for j in skin['joints']] for skin in skins]
    count=tri=0
    for node in nodes:
        if 'mesh' not in node:continue
        for p in model['meshes'][node['mesh']]['primitives']:
            a=p['attributes'];count+=model['accessors'][a['POSITION']]['count']
            if p.get('mode',4)==4:tri+=model['accessors'][p.get('indices',a['POSITION'])]['count']//3
            if 'skin' in node and not {'JOINTS_0','WEIGHTS_0'}<=set(a):warnings.append('Atribut skin tidak lengkap')
    clips=[]
    for i,c in enumerate(model.get('animations',[])):
        end=max((model['accessors'][s['input']].get('max',[0])[0] for s in c['samplers']),default=0)
        clips.append(dict(name=c.get('name','clip-'+str(i)),seconds=round(end,4),channels=len(c['channels'])))
    return dict(file=path.name,vertices=count,triangles=tri,joints=joints,clips=clips,dependencies=dependencies,warnings=warnings)
def load_sources():
    return catalog('sources')
def find(where,terms,limit,kind):
    terms=' '.join(terms).lower().replace('_',' ').split()
    if where=='assets':items=catalog('assets')
    elif where=='repos':items=catalog('repos')
    elif where=='discover':items=catalog('discovery')
    else:items=[dict(file=k,package=v[0],version=v[1],module=v[2]) for k,v in catalog('modules').items()]
    def ok(row):
        txt=json.dumps(row,ensure_ascii=False).lower().replace('_',' ')
        return (not kind or kind in [row.get('kind'),row.get('category')]) and all(x in txt for x in terms)
    hits=[x for x in items if ok(x)]
    show(dict(count=len(hits),results=[{k:v for k,v in r.items() if k not in ('tags','topics','clips')} for r in hits[:limit]]))
def check():
    from sourcing import archives
    failures=[];checks=0
    try:list(archives(ROOT.parent))
    except ValueError as exc:failures.append(str(exc))
    def optional(path):
        group = package_for(path)
        return group != 'Skill' and not path.startswith('studio/') and not (ROOT/'studio'/group).exists() and not (ROOT/path).exists()
    for row in catalog('assets'):
        if optional(row['path']):continue
        path=ROOT/row['path'];checks+=1
        if not path.is_file():failures.append(str(path));continue
        for dep in row.get('dependencies',[]):
            if not (ROOT/dep).is_file():failures.append(dep)
        if row.get('sha256') and path.is_file() and hashlib.sha256(path.read_bytes()).hexdigest()!=row['sha256']:failures.append(row['path'])
        if row['kind'] in ['rig','prop']:
            result=inspect(path)
            if result['warnings']:failures.extend(result['warnings'])
            if row['kind']=='rig' and (not result['joints'] or not result['clips'] or result['vertices']<=0):failures.append(row['name'])
    for relative in catalog('modules'):
        if not (ROOT/'vendor'/relative).is_file():failures.append(relative)
    for name,src in load_sources().items():
        if not (ROOT/'sources'/name/'UPSTREAM.json').is_file():failures.append(name)
    manifest=ROOT/'SHA256SUMS'
    hashes=0
    missing_parts=set()
    pending=[(manifest,'')]
    if not manifest.is_file():failures.append('SHA256SUMS')
    while pending:
        current,prefix=pending.pop()
        if not current.is_file():continue
        for line in current.read_text(encoding='utf-8').splitlines():
            expected,path=line.split('  ',1);f=(ROOT/path).resolve()
            if optional(path):continue
            if prefix and not path.startswith(prefix):
                failures.append(path)
                continue
            if path.startswith('studio/'):
                part=path.split('/')[1]
                if not (ROOT/'studio'/part).exists():
                    missing_parts.add(part)
                    continue
            if ROOT not in f.parents or not f.is_file() or hashlib.sha256(f.read_bytes()).hexdigest()!=expected:failures.append(path)
            elif not prefix and path.startswith('studio/') and path==f'studio/{part}/SHA256SUMS':
                pending.append((f,f'studio/{part}/'))
            hashes+=1
    show(dict(ok=not failures,assets=checks,hashes=hashes,optionalPartsAbsent=sorted(missing_parts),sources=len(load_sources()),failures=failures))
    return int(bool(failures))
class Server(SimpleHTTPRequestHandler):
    extensions_map={**SimpleHTTPRequestHandler.extensions_map,'.mjs':'text/javascript','.glb':'model/gltf-binary','.gltf':'model/gltf+json','.hdr':'application/octet-stream'}
    def translate_path(self,path):
        p=Path(super().translate_path(path)).resolve()
        private={'studio','studio-lokal','node_modules'}
        if p.is_relative_to(ROOT) and not any(
            name.startswith('.') or name.casefold() in private for name in p.relative_to(ROOT).parts
        ):
            return str(p)
        return str(ROOT/'index.html'/'blocked')
    def list_directory(self,path):self.send_error(403);return None
    def end_headers(self):
        self.send_header('X-Content-Type-Options','nosniff')
        super().end_headers()
def main():
    ap=argparse.ArgumentParser(description=__doc__);sub=ap.add_subparsers(dest='cmd',required=True)
    for name in ['assets','repos','modules','discover']:
        p=sub.add_parser(name);p.add_argument('terms',nargs='*');p.add_argument('--limit',type=int,default=12);p.add_argument('--kind')
    sub.add_parser('inspect').add_argument('file')
    sub.add_parser('check');sub.add_parser('doctor')
    s=sub.add_parser('serve');s.add_argument('--port',type=int,default=3000);s.add_argument('--host',default='127.0.0.1')
    args=ap.parse_args()
    if args.cmd=='inspect':show(inspect(args.file))
    elif args.cmd=='check':return check()
    elif args.cmd=='doctor':show(dict(python=platform.python_version(),tools={k:shutil.which(k) for k in ('node','ffmpeg','blender','espeak-ng','espeak','piper','chromium')},standalone=str(ROOT/'MAIN.html')))
    elif args.cmd=='serve':
        http=ThreadingHTTPServer((args.host,args.port),partial(Server,directory=str(ROOT)))
        print('http://'+args.host+':'+str(http.server_port)+'/',flush=True)
        try:http.serve_forever()
        except KeyboardInterrupt:http.server_close()
    else:find(args.cmd,args.terms,max(1,args.limit),args.kind)
if __name__=='__main__':sys.exit(main() or 0)

"""Pack the ES module demo as file:// HTML with standard Python. No CDN."""
from pathlib import Path
from base64 import b64encode
import re,json,sys,argparse,mimetypes
cli=argparse.ArgumentParser(description=__doc__)
cli.add_argument("out",nargs="?",type=Path)
cli.add_argument("--asset",action="append",default=[],help="extra path relative to assets/")
args=cli.parse_args()
root=Path(__file__).resolve().parents[1]
def encode(data):return b64encode(data).decode('ascii')
imports={}
def visit(path):
 path=path.resolve()
 key='local/'+path.relative_to(root).as_posix()
 if key in imports:return key
 imports[key]=''
 def rew(m):return m[1]+visit(path.parent/m[2])+m[3]
 s=re.sub(r'''(\bfrom\s*["'])(\.{1,2}/[^'"]+\.mjs)(["'])''',rew,path.read_text(encoding='utf-8'))
 imports[key]='data:text/javascript;base64,'+encode(s.encode())
 return key
entry=visit(root/'game/main.mjs')
files={}
for p in sorted((root/'assets').rglob('*')):
 if not p.is_file() or not p.resolve().is_relative_to(root/'assets'):continue
 if p.relative_to(root/'assets').as_posix() not in args.asset and p.name not in ['Fox.glb','meadow.mp3','qwantani_sunset.hdr'] and not p.name.startswith(('dry_ground_rocks_','rock_face_03_')):continue
 mime={'.glb':'model/gltf-binary','.hdr':'application/octet-stream','.mp3':'audio/mpeg','.jpg':'image/jpeg'}.get(p.suffix,mimetypes.guess_type(p.name)[0] or 'application/octet-stream')
 files[p.relative_to(root/'assets').as_posix()]=[mime,encode(p.read_bytes())]
html=(root/'game/index.html').read_text(encoding='utf-8')
scripts='<script type="importmap">'+json.dumps({'imports':imports})+'</script>'
scripts+='<script>globalThis.FILES={};for(const [key,[type,b64]] of Object.entries('+json.dumps(files)+')){const s=atob(b64),b=new Uint8Array(s.length);for(let i=0;i<s.length;i++)b[i]=s.charCodeAt(i);FILES[key]=URL.createObjectURL(new Blob([b],{type}))}</script>'
scripts+='<script type="module">import "'+entry+'";</script>'
credits='\n'.join(p.read_text(encoding='utf-8') for p in [root/'LICENSE',root/'licenses/Fox.md',root/'sources/mrdoob/three.js/LICENSE',root/'licenses/npm/simplex-noise-4.0.3-LICENSE.txt'])
credits+='\nhttps://github.com/KhronosGroup/glTF-Sample-Assets/tree/main/Models/Fox\nFox reproduced unchanged. HDR and PBR CC0 by Poly Haven. Ambience generated with Sound.'
scripts+='<!--\n'+credits.replace('--','—')+'\n-->'
for extra in args.asset:
 if extra not in files:cli.error('Aset tidak ditemukan: '+extra)
out=args.out or root/'MAIN.html'
out.write_text(html.replace('<script type="module" src="./main.mjs"></script>',scripts),encoding='utf-8')
print(out,len(imports),'modules',len(files),'blobs',out.stat().st_size,'bytes')

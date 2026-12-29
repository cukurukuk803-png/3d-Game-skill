"""Compare pinned Git trees to checkout. --import copies inert source data only.
Inputs: AUDIT_HUB/{1..47}.json and AUDIT_HUB/src/{1..47} at manifest pins.
An optional AUDIT_PINS/{number} sparse checkout overrides src/{number}.
"""
import os,sys,json,hashlib,csv,re,shutil,collections,tempfile
from pathlib import Path
hub=Path(os.environ.get("AUDIT_HUB","/tmp/hub"))
pins=Path(os.environ.get("AUDIT_PINS","/tmp/pins"))
K=Path("arunika-3d")
mf=K/"catalog/studio-sources.json"
sources=json.loads(mf.read_text())
baseline=Path('/tmp/audit-original/arunika-3d')
copy='--import' in sys.argv
# This is the initial import stage. Isolate its outputs from the curated release.
report=Path(tempfile.mkdtemp(prefix='arunika-pin-'))
if copy:
    K=report/'arunika-3d'
    mf=K/'catalog/studio-sources.json'
    mf.parent.mkdir(parents=True)
print('Perbandingan tahap awal',report,flush=True)
names={'.claude':'claude-host','.agents':'agents-host','.github':'github-host','.codex-plugin':'codex-host','.codex':'codex-config','.cursor':'cursor-host','.vscode':'vscode-host','.gitlab':'gitlab-host','.gitignore':'gitignore.upstream','.gitattributes':'gitattributes.upstream','.gitmodules':'gitmodules.upstream','AGENTS.md':'AGENTS.upstream.md','CLAUDE.md':'CLAUDE.upstream.md','.npmrc':'npmrc.upstream','.mcp.json':'mcp.upstream.json','.claude-plugin':'claude-plugin-host','.devcontainer':'devcontainer-host'}
private={19,22,24,32}
media=set('.mp3 .ogg .wav .m4a .mid .midi .flac .aac .avi .mp4 .mkv .webm .mov .opus .mpga .aiff'.split())
keys=re.compile(rb'(?<![A-Za-z0-9_-])(?:-----BEGIN (?:RSA |EC |OPENSSH |DSA |ENCRYPTED )?PRIVATE KEY-----|github_pat_[a-zA-Z0-9_]{70,}|gh[pousr]_[A-Za-z0-9]{35,}|sk-(?:proj-|ant-)?[A-Za-z0-9_-]{35,}|AKIA[A-Z0-9]{16}|AIza[0-9A-Za-z_-]{35}|xox[baprs]-[0-9A-Za-z-]{20,}|npm_[A-Za-z0-9]{36})')
def gitblob(b):
 return hashlib.sha1(b'blob '+str(len(b)).encode()+b'\0'+b).hexdigest()
def relative(p):
 return Path(*[names.get(t,'env'+t[4:]+'.upstream' if t.startswith('.env') else t) for t in p.parts])
def classify(i,p,b):
 name=p.name.lower()
 if keys.search(b) or p.suffix.lower() in ('.pem','.key','.pfx','.p12','.jks') or name in ('.env','.env.local','.env.production','.env.development'):
    return 'DIBUANG','material kredensial atau pola rahasia, tanpa menyalin nilai'
 if name=='skill.md' and (i==25 and str(p) in ('template/SKILL.md','skills/doc-coauthoring/SKILL.md')):
    return 'LOKAL','tanpa LICENSE per skill'
 if i in private:return 'LOKAL','cakupan wilayah Tencent' if i!=24 else 'hak cipta Anthropic'
 if 'node_modules' in p.parts or '__pycache__' in p.parts or p.suffix in ('.pyc','.pyo'):return 'DIBUANG','cache/dependensi turunan'
 if 'gsap' in str(p).lower() and ('vendor' in p.parts or name.startswith('gsap.')) and 'license' not in name:return 'LOKAL','lisensi pustaka GSAP terpisah'
 if i==45 and p.suffix in ('.unityshader','.tga','.exr','.hdr','.dds') and 'skills' not in p.parts:return 'LOKAL','materi studi Unity, lihat tools/unity-assets/CREDITS.md'
 if i==40 and 'examples' in p.parts and p.suffix=='.txt':return 'LOKAL','hak atas teks sumber novel terpisah'
 if b.startswith(b'version https://git-lfs.github.com/spec/'):return 'DIBUANG','pointer LFS, objek tidak tersedia'
 if b'\0' in b or p.suffix.lower() in ('.svgz','.glb','.gltf','.babylon','.obj','.ply','.stl'):
    if p.suffix.lower() in ('.ttf','.otf','.woff','.woff2') and any(x.lower().startswith('ofl') for x in fonts.get(str(p.parent),[])):
        return 'IMPOR','font dan OFL'
    if p.suffix.lower() in ('.exe','.pyd','.so','.dylib','.dll','.wasm','.class','.pyc','.whl'):return 'DIBUANG','hasil kompilasi'
    return 'LOKAL','materi biner atau model, izin aset individual belum terbukti'
 return 'IMPOR','sumber atau dokumen'
rows=[]
totals=[]
for i,r in enumerate(sources,1):
 folder=K/r['folder']; local=K/'studio-lokal'/folder.name
 original=baseline/json.loads((baseline/'catalog/studio-sources.json').read_text())[i-1]['folder']
 src=pins/str(i)
 if not src.exists():src=hub/'src'/str(i)
 tree=json.loads((hub/f'{i}.json').read_text())
 assert r['commit']==tree['sha'] and not tree['truncated']
 files=[x for x in tree['tree'] if x['type']!='tree']
 fonts=collections.defaultdict(list)
 for x in files:
    p=Path(x['path']);fonts[str(p.parent)].append(p.name)
 count=collections.Counter()
 for x in files:
    p=Path(x['path'])
    assert not p.is_absolute() and '..' not in p.parts and '.git' not in p.parts
    sub=relative(p)
    old=original/sub
    target=folder/sub
    path=src/p
    if not old.is_file():before='belum ada'
    else:before='sama' if gitblob(old.read_bytes())==x['sha'] else 'berbeda'
    count[before]+=1
    b=None
    if x['type']=='commit':kind,reason='DIBUANG','submodul gitlink, revisi tercatat'
    elif x['mode']=='120000':kind,reason='DIBUANG','tautan Git, bukan file reguler'
    elif p.suffix.lower() in media:kind,reason='DIBUANG','media audio/video eksternal, hak karya terpisah'
    else:
        b=path.read_bytes()
        if gitblob(b)!=x['sha']:
            import subprocess
            b=subprocess.check_output(['git','-C',src,'cat-file','blob',x['sha']])
            assert gitblob(b)==x['sha'],path
        kind,reason=classify(i,p,b)
        if before=='sama' and kind=='LOKAL':print('prior license',i,p,flush=True)
    if kind=='LOKAL':target=local/sub
    if copy and kind in ('IMPOR','LOKAL'):
        if not target.is_file():
            target.parent.mkdir(exist_ok=True,parents=True)
            target.write_bytes(b)
        elif gitblob(target.read_bytes())!=x['sha'] and before!='sama':raise ValueError(target)
    after='-'
    if kind in ('IMPOR','LOKAL'):
        if target.is_file():after='sama' if gitblob(target.read_bytes())==x['sha'] else 'berbeda'
        else:after='belum ada'
    count[kind]+=1
    if p.name=='SKILL.md':
        count['skill']+=1
        if kind=='IMPOR':count['distributed']+=1
    rows.append([r['repo'],p,x['sha'],before,kind,reason,str(target) if after!='-' else '',after])
 r.update(files=count['IMPOR'],importedSkills=count['distributed'],upstreamSkills=count['skill'])
 totals.append([r['repo'],len(files),count['sama'],count['berbeda'],count['belum ada'],count['IMPOR'],count['LOKAL'],count['DIBUANG'],count['skill'],count['distributed'],round(100*count['IMPOR']/len(files),2)])
 print(i,len(files),count['IMPOR'],count['LOKAL'],count['DIBUANG'],flush=True)
if copy:mf.write_text(json.dumps(sources,indent=2,ensure_ascii=False)+'\n')
for name,columns,data in [('FILE-HULU','repo path blob awal tindakan alasan tujuan akhir',rows),('CAKUPAN','repo hulu sama berbeda belum diambil khusus_lokal dibuang skill_hulu skill_distribusi persen',totals)]:
 with open(report/(name+'.csv'),'w') as f:
    w=csv.writer(f,lineterminator='\n');w.writerow(columns.split());w.writerows(data)

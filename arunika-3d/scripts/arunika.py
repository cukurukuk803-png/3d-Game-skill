"""Pengelola proyek Arunika. Hanya pustaka standar Python 3.9+."""
from pathlib import Path
import argparse,datetime,uuid,hashlib,json,re,shutil,sys,tempfile,os
ROOT=Path(__file__).resolve().parents[1]
PRESETS=('rpg','platformer','open-world')
def read(p):return p.read_text(encoding='utf-8')
def load(p):return json.loads(read(p))
def dump(x):return json.dumps(x,ensure_ascii=False,indent=2)+'\n'
def save(f,s):
    f.parent.mkdir(parents=True,exist_ok=True)
    with tempfile.NamedTemporaryFile('w',encoding='utf-8',dir=f.parent,delete=False) as tmp:tmp.write(s)
    os.replace(tmp.name,f)
def local(base,rel):
    p=(base/rel).resolve()
    if base.resolve() not in p.parents:raise ValueError('Jalur di luar proyek')
    return p
def text(s):return ' '.join(s.split())[:1200]
def sha(p):return hashlib.sha256(p.read_bytes()).hexdigest()
def infer(idea):
    t=idea.lower()
    if re.search('open.world|dunia terbuka|kota|jelajah|streaming',t):return 'open-world'
    if re.search('lompat|platform|parkour|runner',t):return 'platformer'
    return 'rpg'
def modules(idea,limit=4):
    q=set(re.findall(r'[\w-]+',idea.lower()))
    routes=load(ROOT/'catalog/routes.json')
    ranked=sorted(routes,key=lambda x:-len(q.intersection(x['terms'])))
    return [r for r in ranked if q.intersection(r['terms'])][:limit]
def plan(idea,kind,target):
    cfg=load(ROOT/'templates'/kind/'preset.json')
    rows=[('Desainer','Tetapkan tujuan dan kondisi kalah. '+cfg['designer']),
          ('Programmer','Hubungkan gerak, kamera dan aksi utama di src/gameplay.mjs.'),
          ('Technical artist',cfg['artist']+' Catat asal aset.')]
    for r in modules(idea,8):rows.append((r['owner'],r['deliverable']))
    rows.extend([('Integrator','Simpan progres dan lanjutkan dari sesi sebelumnya.'),
                 ('Integrator','Kemas build '+target+' bersama kredit dan konfigurasi produksi.')])
    return [dict(id='T%02d'%(i+1),role=a,task=b,status='todo',phase=('Prototipe' if i<3 else 'Integrasi' if i<len(rows)-2 else 'Distribusi')) for i,(a,b) in enumerate(rows)]
def record(project,state):
    d=project/'project.json'
    if d.exists():save(project/'project.previous.json',read(d))
    save(d,dump(state))
    tasks=state['tasks']
    todo=next((t['id']+' '+t['task'] for t in tasks if t['status']!='done'),'Semua tugas saat ini selesai')
    memo=['# '+state['title'],'',state['idea'],'','## Keputusan teknis','',
          'Three.js 0.180.0 · '+state['preset']+' · '+state['target']+' · skema proyek '+str(state['version']),'']
    memo.extend('- '+e for e in state['notes'])
    memo+=['','## Selesai','']+['- '+t['id']+' '+t['task']+' — '+t.get('result','') for t in tasks if t['status']=='done']
    memo+=['','## Berikutnya','',todo,'','Catat keputusan permanen melalui perintah note. Catatan manual aman di NOTES.md.']
    save(project/'PROJECT_MEMORY.md','\n'.join(memo)+'\n')
    lines=['# Tugas proyek','']
    for phase in dict.fromkeys(t['phase'] for t in tasks):
        lines+=['## '+phase,'']
        for t in tasks:
            if t['phase']==phase:lines+=['- ['+('x' if t['status']=='done' else ' ')+'] '+t['id']+' · '+t['role']+' · '+t['task']]
        lines+=['']
    save(project/'TASKS.md','\n'.join(lines))
def docs(p):
    rows=['# Arsitektur proyek','','Diperbarui dengan perintah docs. Tulis alasan keputusan di NOTES.md.','',
          '## Alur scene','','Muat aset → bermain ↔ jeda atau tas → pilihan di mercusuar → hasil → main ulang.',
          'Input dibaca per frame. Simulasi berjalan dalam langkah 1/60 detik. Renderer memproyeksikan state dan tidak menentukan hadiah.','','## Modul dan API publik','']
    for folder in ('src','systems','engine','game','pipelines','data','platforms'):
        for f in sorted((p/folder).rglob('*.mjs')):
            s=read(local(p,f))
            api=re.findall(r'^export\s+(?:async )?(?:function|class|const|let)\s+(\w+)',s,re.M)
            links=re.findall(r'''\bfrom\s*["']([^'"]+)["']''',s)
            rows.extend(['### '+f.relative_to(p).as_posix(),'','Ekspor · '+(', '.join(api) or 'titik masuk atau ekspor ulang'),'',
                         'Impor · '+(', '.join(links) or 'mandiri'),''])
    save(p/'ARCHITECTURE.md','\n'.join(rows)+'\n')
def create(p,idea,kind,target,name):
    if p.exists():raise ValueError('Folder sudah ada. Lanjutkan lewat route, add, note atau done.')
    p.parent.mkdir(parents=True,exist_ok=True)
    cfg=load(ROOT/'templates'/kind/'preset.json')
    title=text(name or cfg['title'])[:60]
    with tempfile.TemporaryDirectory(dir=p.parent) as tmp:
        d=Path(tmp)/'new'
        shutil.copytree(ROOT/'templates/base',d)
        for folder in ['engine','systems','pipelines/terrain','pipelines/characters','pipelines/assets']:
            shutil.copytree(ROOT/folder,d/folder,ignore=shutil.ignore_patterns("__pycache__","*.pyc"))
        for f in ['motion','play','director','audio','actor']:
            path='game/systems/'+f+'.mjs'
            save(d/path,read(ROOT/path))
        vendors=load(ROOT/'catalog/modules.json')
        used={}
        for f in ('three','GLTFLoader','SkeletonUtils','three-pathfinding','CCDIKSolver','EffectComposer','RenderPass','OutputPass','UnrealBloomPass'):
            file=f+'.mjs'
            if file not in vendors:raise ValueError('Modul tak terdaftar '+file)
            path='vendor/'+file
            save(d/path,read(ROOT/path))
            used[path]=dict(source=vendors[file],sha256=sha(d/path))
        for path in ['platforms/web/runtime.mjs','platforms/android/README.md','platforms/desktop/README.md','assets/rigs/Knight.glb','licenses/KayKit-Adventures.txt','licenses/npm/three-0.180.0-LICENSE.txt','licenses/npm/three-pathfinding-1.3.0-LICENSE.txt','AGENTS.md']:
            (d/path).parent.mkdir(parents=True,exist_ok=True);shutil.copy2(ROOT/path,d/path)
        deps=load(ROOT/'catalog/dependencies.json')
        save(d/'dependencies.lock.json',dump(dict(modules=used,packages={k:v for k,v in deps.items() if k.startswith(('three@','three-pathfinding@'))})))
        cfg.update(title=title,preset=kind,target=target,projectId=uuid.uuid4().hex)
        save(d/'data/config.mjs','export const config='+dump(cfg))
        src=next(r for r in load(ROOT/'catalog/assets.json') if r['name']=='Knight')
        asset={'path':src['path'],'creator':'Kay Lousberg','source':src['url'],'license':'CC0-1.0','changes':'Skala dan animasi di runtime','sha256':sha(d/src['path']),'scenes':['island']}
        save(d/'data/assets.json',dump({'knight':asset}))
        save(d/'build.json',dump({'development':{'profile':'high','debug':True},'production':{'profile':'auto','debug':False},'appId':'id.arunika.pijar'}))
        save(d/'NOTES.md','# Catatan manual\n')
        state=dict(version=2,title=title,idea=idea,preset=kind,target=target,notes=['Template awal siap. Sesuaikan isi dengan brief dan pertahankan kontrak modul.'],tasks=plan(idea,kind,target))
        record(d,state);docs(d)
        d.rename(p)
    print(p)
def main():
    cli=argparse.ArgumentParser(description=__doc__)
    sub=cli.add_subparsers(dest='cmd',required=True)
    for key in ('plan','new'):
        c=sub.add_parser(key)
        if key=='new':c.add_argument('project',type=Path);c.add_argument('--name')
        c.add_argument('idea');c.add_argument('--preset',choices=PRESETS);c.add_argument('--target',choices=['web','android','desktop'],default='web')
    c=sub.add_parser('route');c.add_argument('query');c.add_argument('--project',type=Path);c.add_argument('--limit',type=int,default=3)
    for key in ('docs','migrate','note','add','done','build'):
        c=sub.add_parser(key);c.add_argument('project',type=Path)
        if key=='done':c.add_argument('id')
        if key in ('note','add','done'):c.add_argument('message')
        if key=='build':
            c.add_argument('--target',choices=['web','android','desktop'])
            c.add_argument('--mode',choices=['development','production'],default='production')
    a=cli.parse_args()
    if a.cmd in ('plan','new'):
        idea=text(a.idea);kind=a.preset or infer(idea)
        if a.cmd=='plan':print(dump(dict(idea=idea,preset=kind,target=a.target,tasks=plan(idea,kind,a.target))));return
        return create(a.project.resolve(),idea,kind,a.target,a.name)
    if a.cmd=='route':
        context=modules(a.query,max(1,min(8,a.limit)))
        result={'readFirst':['PROJECT_MEMORY.md','TASKS.md','NOTES.md','ARCHITECTURE.md'] if a.project else ['SKILL.md','workflows/create-game.md'],'routes':context or [{'files':['workflows/add-feature.md','ARCHITECTURE.md']}]}
        if a.project:
            d=load(a.project/'project.json')
            result.update(title=d['title'],lastNotes=d['notes'][-3:],nextTask=next((t for t in d['tasks'] if t['status']!='done'),None))
        print(dump(result));return
    p=a.project.resolve()
    state=load(p/'project.json')
    if a.cmd=='migrate':
        if state.get('version')==2:print('Skema 2 aktif');return
        if state.get('version')!=1:raise ValueError('Skema proyek tak dikenal')
        for k in ('preset','idea','title','tasks'):
            if k not in state:raise ValueError('Metadata belum lengkap '+k)
        state.setdefault('target','web');state.setdefault('notes',[])
        for i,t in enumerate(state['tasks']):
            t.setdefault('id','T%02d'%(i+1));t.setdefault('phase','Integrasi');t.setdefault('status','todo');t.setdefault('role','Integrator')
            if not t.get('task'):raise ValueError('Butuh task')
        state['version']=2
        with (p/'project.v1.backup.json').open('x',encoding='utf8') as f:f.write(read(p/'project.json'))
    elif state.get('version')!=2:raise ValueError('Periksa versi proyek sebelum mengubah data')
    elif a.cmd=='docs':return docs(p)
    elif a.cmd=='build':
        sys.path.insert(0,str(ROOT/'pipelines/packaging'))
        from package_game import build
        return build(p,a.target or state['target'],a.mode,ROOT)
    elif a.cmd=='note':state['notes'].append(datetime.date.today().isoformat()+' · '+text(a.message))
    elif a.cmd=='add':
        n=len(state['tasks'])+1
        while any(t['id']=='T%02d'%n for t in state['tasks']):n+=1
        state['tasks'].append(dict(id='T%02d'%n,role='Integrator',phase='Lanjutan',task=text(a.message),status='todo'))
    elif a.cmd=='done':
        t=next((x for x in state['tasks'] if x['id']==a.id),None)
        if not t:raise ValueError('ID tugas tidak ditemukan')
        t.update(status='done',result=text(a.message))
    record(p,state)
if __name__=='__main__':
    try:main()
    except (ValueError,OSError,KeyError) as e:sys.exit(str(e))

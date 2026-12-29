"""In-memory syntax checks on scripts from ZIPs outside the 13 distribution packages."""
from pathlib import Path
import csv,subprocess,zipfile,collections,re,unicodedata,sys,json,tempfile,warnings
warnings.filterwarnings('ignore',category=SyntaxWarning)
w=csv.writer(open('audit/ARSIP-KODE.csv','w'),lineterminator='\n')
w.writerow('path baris parser hasil'.split())
other=csv.writer(open('audit/PLATFORM.csv','w'),lineterminator='\n')
other.writerow('path isu detail'.split())
paths=collections.defaultdict(list)
bad=collections.Counter(); counts=collections.Counter()
tracked=subprocess.check_output(['git','ls-files','-z']).decode().strip('\0').split('\0')
for p in tracked:
 paths[unicodedata.normalize('NFC',p).casefold()].append(p)
 for name in Path(p).parts:
    if re.search(r'[<>:"\\|?*]|[. ]$|^(?:AUX|CON|PRN|NUL|COM\d|LPT\d)(?:\.|$)',name,re.I):
        other.writerow([p,'nama dicadangkan Windows',name]);bad['Windows']+=1
for names in paths.values():
 if len(names)>1:
    for p in names:other.writerow([p,'casefold atau NFC',' | '.join(names)]);bad['casefold']+=1
print('nama di Git',len(tracked),dict(bad),file=open('audit/akhir/platform.txt','w'))
zips=[Path(p) for p in tracked if p.endswith('.zip') and p!='Skill.zip' and not p.startswith('paket/')]
zips+=list(Path('arunika-3d/studio-lokal').rglob('*.zip'))
for path in sorted(zips):
 with zipfile.ZipFile(path) as z:
    for m in z.infolist():
        ext=Path(m.filename).suffix.lower()
        if ext not in {'.py','.js','.mjs','.cjs','.sh','.ts','.tsx','.jsx'}:continue
        name=f'{path}!/{m.filename}'
        data=z.read(m);line=1;result='OK'
        if ext=='.py':
            parser='CPython'
            try:compile(data,name,'exec')
            except (SyntaxError,ValueError) as e:
                line=getattr(e,'lineno',1);result=type(e).__name__
        elif ext in ('.tsx','.ts','.jsx'):
            parser='TypeScript'
            with tempfile.TemporaryDirectory() as folder:
                q=Path(folder)/('src'+ext);q.write_bytes(data)
                t=subprocess.check_output(['node','--experimental-vm-modules','--no-warnings','audit/test_js.cjs'],input=json.dumps([str(q)]).encode())
                issues=json.loads(t)[1]
                if issues:line,result=issues[0]
        else:
            cmd=['bash','-n'] if ext=='.sh' else ['node','--check','--input-type='+('commonjs' if ext=='.cjs' else 'module')]
            parser=cmd[0]
            if subprocess.run(cmd,input=data,capture_output=True).returncode:result='diagnostik'
        counts[parser,result]+=1;w.writerow([name,line,parser,result])
print('Berkas kode tambahan di arsip',sum(counts.values()),dict(counts))

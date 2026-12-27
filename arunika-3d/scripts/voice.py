"""TTS batch lokal. Sintesis hanya setelah pengguna menjalankan perintah render."""
from pathlib import Path
import argparse,json,re,subprocess,shutil,tempfile,wave
ap=argparse.ArgumentParser(description=__doc__)
ap.add_argument('script',type=Path)
ap.add_argument('--engine',choices=['espeak','piper','flite'],default='espeak')
ap.add_argument('--model',type=Path,help='Model .onnx Piper beserta .onnx.json berlisensi lokal')
ap.add_argument('--out',type=Path,default=Path('voice-build'))
ap.add_argument('--plan',action='store_true',help='Validasi tanpa mesin TTS')
args=ap.parse_args()
lines=json.loads(args.script.read_text('utf-8'))
assertions=set()
for line in lines:
    key=line['id']
    if not re.fullmatch('[a-z0-9_-]{1,64}',key) or key in assertions:ap.error('ID harus unik, huruf kecil/angka/_/-')
    assertions.add(key)
    if not 1<=len(line['text'].strip())<=700:ap.error('Periksa panjang baris '+key)
    if not re.fullmatch('[A-Za-z]{2}(-[A-Za-z]{2})?',line['lang']):ap.error('Kode bahasa salah')
    if args.engine=='flite' and line['lang'][:2]!='en':ap.error('Flite di sini khusus bahasa Inggris')
if args.plan:
    print(json.dumps([dict(id=r['id'],subtitle=r['text'],seconds_estimate=round(max(2,len(r['text'])/13),2)) for r in lines],ensure_ascii=False,indent=2));raise SystemExit
if args.engine=='piper' and (not args.model or not args.model.is_file() or not Path(str(args.model)+'.json').is_file()):ap.error('Piper memerlukan model dan config lokal')
exe={'espeak':shutil.which('espeak-ng') or shutil.which('espeak'),'flite':shutil.which('ffmpeg'),'piper':shutil.which('piper')}[args.engine]
if not exe:ap.error('Mesin tidak ada di PATH. Gunakan --plan atau subtitle browser.')
args.out.mkdir(exist_ok=False,parents=True)
report=[]
for row in lines:
    out=(args.out/(row['id']+'.wav')).resolve()
    text=row['text']
    if args.engine=='espeak':
        subprocess.run([exe,'-v',row['lang'][:2],'-s',str(int(row.get('wpm',150))),'-w',str(out),'--stdin'],input=text.encode(),check=True)
    elif args.engine=='piper':
        subprocess.run([exe,'--model',str(args.model.resolve()),'--output_file',str(out)],input=(text+'\n').encode(),check=True)
    else:
        with tempfile.TemporaryDirectory(dir=args.out) as work:
            (Path(work)/'line.txt').write_text(text,'utf-8')
            subprocess.run([exe,'-nostdin','-loglevel','error','-f','lavfi','-i','flite=textfile=line.txt:voice=slt','-ar','24000',str(out)],cwd=work,check=True)
    with wave.open(str(out),'rb') as w:
        length=w.getnframes()/w.getframerate()
        if length<.05:raise ValueError('WAV kosong')
    report.append({**row,'file':out.name,'seconds':round(length,3)})
(args.out/'dialogue.json').write_text(json.dumps(report,indent=2,ensure_ascii=False),'utf-8')

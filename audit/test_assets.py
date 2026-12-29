"""Evidence for every catalog item and its loose dependencies."""
from pathlib import Path
from hashlib import sha256
import csv,json,re,subprocess
k=Path('arunika-3d')
authors=dict(re.findall(r'^\| \[(.+?)\]\(https://polyhaven.com/a/[^)]+\) \| ([^|]+) \|$',(k/'KREDIT.md').read_text(),re.M))
authors.update(ArunaBot='Arunika',Fox='PixelMannen, tomkranis, AsoboStudio dan scurest',RiggedSimple='Cesium',RiggedFigure='Cesium',Meadow='Sound untuk Arunika')
origins={'ArunaBot':'scripts/rig_blender.py','Meadow':'KREDIT.md:22'}
rows=json.loads((k/'catalog/assets.json').read_text())
w=csv.writer(open('audit/ASET.csv','w'),lineterminator='\n')
w.writerow('nama path pencipta sumber hak sebar perubahan sha256'.split())
n=0
for d in rows:
 name=d['name']
 author=d.get("creator",authors.get(name,authors.get(d.get("url","").split("/")[-1])))
 if author is None and 'KayKit' in d.get('url',''):author='Kay Lousberg'
 license=d['license']
 dist='atribusi dan catat perubahan' if 'BY' in license else 'CC0' if 'CC0' in license else 'BELUM-DIVERIFIKASI, hak audio hasil generasi'
 url=d.get('url',origins.get(name))
 assert author and url,(name,url,author)
 for f in [d['path'],*d.get('dependencies',[])]:
    path=k/f
    data=path.read_bytes()
    assert data
    if path.suffix=='.gltf':json.loads(data)
    if path.suffix in ('.mp3','.ogg'):
        subprocess.run(['ffprobe','-loglevel','error','-show_entries','stream=codec_name',str(path)],stdout=subprocess.DEVNULL,check=True)
    w.writerow([name,path,author,url,license,dist,d.get('changes','lihat KREDIT.md'),sha256(data).hexdigest()])
    n+=1
print(len(rows),'aset, termasuk dependensi',n,'baris. Metadata atribusi, hash, ffprobe audio dan parse glTF.')

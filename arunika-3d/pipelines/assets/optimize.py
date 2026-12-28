"""Blender 4.3 background worker. Process one inspected local GLB in a clean Blender process."""
import sys,argparse
from pathlib import Path
import bpy
sys.path.insert(0,str(Path(__file__).resolve().parent))
from check_asset import inspect_glb
cli=argparse.ArgumentParser(description=__doc__)
cli.add_argument('source',type=Path);cli.add_argument('out',type=Path)
cli.add_argument('--ratio',type=float,default=.65);cli.add_argument('--size',type=int,default=1024)
a=cli.parse_args(sys.argv[sys.argv.index('--')+1:])
if not .05<=a.ratio<=1 or not 64<=a.size<=4096 or a.out.exists() or a.out.suffix.lower()!='.glb':
    raise ValueError('Rasio, ukuran, atau tujuan tidak valid')
doc=inspect_glb(a.source)
if doc.get('skins') or doc.get('animations') or any('targets' in p for m in doc['meshes'] for p in m['primitives']):
    raise ValueError('Hanya prop statis. Gunakan master terpisah untuk skin, animasi dan morph.')
bpy.ops.wm.read_factory_settings(use_empty=True)
bpy.ops.import_scene.gltf(filepath=str(a.source.resolve()))
for obj in list(bpy.context.scene.objects):
    if obj.type=='MESH' and len(obj.data.polygons)>100 and a.ratio<1:
        obj.modifiers.new('Mobile decimation','DECIMATE').ratio=a.ratio
for image in list(bpy.data.images):
    w,h=image.size
    if max(w,h)>a.size:
        factor=a.size/max(w,h)
        image.scale(max(1,int(w*factor)),max(1,int(h*factor)))
        image.pack()
bpy.ops.export_scene.gltf(filepath=str(a.out.resolve()),export_format='GLB',export_apply=True,export_animations=False)
inspect_glb(a.out)

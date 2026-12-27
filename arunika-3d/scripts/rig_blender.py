"""Blender 4.3 --background --factory-startup --python-exit-code 1 --python rig_blender.py -- --out latihan.glb
Tanpa --input, hasilkan mannequin mekanis. --input hanya untuk GLB T-pose belum rigged.
"""
import argparse,bpy,sys,json,math
from mathutils import Vector
from pathlib import Path
p=argparse.ArgumentParser(description=__doc__)
p.add_argument('--input',type=Path)
p.add_argument('--out',type=Path,required=True)
p.add_argument('--joints',type=Path)
a=p.parse_args(sys.argv[sys.argv.index('--')+1:])
if not bpy.app.background:raise RuntimeError('Jalankan pada proses Blender background baru.')
if a.out.exists() or a.out.suffix.lower()!='.glb':raise RuntimeError('Pilih nama GLB baru.')
if bpy.data.filepath:raise RuntimeError('Mulai dengan --factory-startup tanpa membuka berkas .blend.')
bpy.ops.wm.read_factory_settings(use_empty=True)
b=bpy.context
meshes=[]
H=1.84;origin=Vector((0,0,0))
if a.input:
    if a.input.suffix.lower()!='.glb':raise ValueError('Gunakan GLB')
    bpy.ops.import_scene.gltf(filepath=str(a.input.resolve()))
    if any(o.type=='ARMATURE' for o in b.scene.objects):raise ValueError('Model ini sudah memiliki rig')
    meshes=[o for o in b.scene.objects if o.type=='MESH']
    pts=[o.matrix_world@Vector(v) for o in meshes for v in o.bound_box]
    lo=[min(v[i] for v in pts) for i in range(3)]
    hi=[max(v[i] for v in pts) for i in range(3)]
    H=hi[2]-lo[2];origin=Vector(((lo[0]+hi[0])/2,(lo[1]+hi[1])/2,lo[2]))
    if not a.joints and (H<=0 or (hi[0]-lo[0])/H<.7):raise ValueError('Periksa arah sumbu dan T-pose. Masukkan --joints bila proporsi berbeda.')
    for o in meshes:
        matrix=o.matrix_world.copy();o.parent=None;o.matrix_world=matrix
joints={'hips':[(0,0,.49),(0,0,.55),None], 'spine':[(0,0,.55),(0,0,.68),'hips'],'chest':[(0,0,.68),(0,0,.81),'spine'],'neck':[(0,0,.81),(0,0,.86),'chest'],'head':[(0,0,.86),(0,0,.995),'neck']}
for s,sign in [('.L',1),('.R',-1)]:
    def bone(name,parent,start,end):
        joints[name+s]=[start,end,parent if parent in ['hips','chest'] else parent+s]
    l=sign
    bone('thigh','hips',(.061*l,0,.5),(.061*l,-.016,.28))
    bone('shin','thigh',(.061*l,-.016,.28),(.061*l,0,.052))
    bone('foot','shin',(.061*l,0,.052),(.061*l,-.105,.03))
    bone('shoulder','chest',(0,0,.785),(.112*l,0,.785))
    bone('upper_arm','shoulder',(.112*l,0,.785),(.268*l,.009,.785))
    bone('forearm','upper_arm',(.268*l,.009,.785),(.407*l,0,.785))
    bone('hand','forearm',(.407*l,0,.785),(.5*l,0,.785))
if a.joints:
    for name,(start,end) in json.loads(a.joints.read_text()).items():joints[name]=[start,end,joints[name][2]]
data=bpy.data.armatures.new('StudioRig')
arm=bpy.data.objects.new('StudioRig',data);b.collection.objects.link(arm);b.view_layer.objects.active=arm
bpy.ops.object.mode_set(mode='EDIT')
for name,(start,end,parent) in joints.items():
    bone=data.edit_bones.new(name);bone.head=origin+H*Vector(start);bone.tail=origin+H*Vector(end)
    if parent:bone.parent=data.edit_bones[parent]
bpy.ops.object.mode_set(mode='OBJECT')
if a.input:
    bpy.ops.object.select_all(action='DESELECT')
    for o in meshes:o.select_set(True)
    arm.select_set(True);b.view_layer.objects.active=arm
    bpy.ops.object.parent_set(type='ARMATURE_AUTO')
    for o in meshes:
        if any(not any(x.weight>0 and o.vertex_groups[x.group].name in data.bones for x in v.groups) for v in o.data.vertices):raise ValueError('Vertex tanpa bobot. Perbaiki topologi dan sendi: '+o.name)
else:
    def material(n,color):
        m=bpy.data.materials.new(n);m.diffuse_color=(*color,1);m.metallic=.36;m.roughness=.34;return m
    paint=material('Enamel',(.92,.47,.09));metal=material('Slate',(.07,.12,.17));visor=material('Glass',(.04,.53,.55))
    def part(name,center,size,mat,quat=None):
        bpy.ops.mesh.primitive_cube_add(size=1,location=center)
        o=b.object;o.name=name+'_shell';o.dimensions=size
        if quat:o.rotation_mode='QUATERNION';o.rotation_quaternion=quat
        bpy.ops.object.transform_apply(location=True,rotation=True,scale=True)
        mod=o.modifiers.new('Edge','BEVEL');mod.width=min(size)*.19;mod.segments=3
        bpy.ops.object.modifier_apply(modifier=mod.name)
        o.data.materials.append(mat);o.vertex_groups.new(name=name).add(range(len(o.data.vertices)),1.0,'REPLACE')
        mod=o.modifiers.new('Rig','ARMATURE');mod.object=arm;o.parent=arm;meshes.append(o)
    for bone in data.bones:
        n=bone.name;h=bone.head_local;t=bone.tail_local
        w={'chest':.364,'spine':.25,'hips':.30,'neck':.11,'head':.244,'thigh':.135,'foot':.118,'hand':.10}.get(n.split('.')[0],.099)
        mat=metal if n.split('.')[0] in ['neck','shoulder','shin','spine','forearm','hand','foot'] else paint
        part(n,(h+t)*.5,(w,min(w,.21),bone.length*.935),mat,(t-h).to_track_quat('Z','Y'))
    part('head',(0,-.102,1.72),(.206,.044,.084),visor)
    # One skinned mesh, multiple material slots.
    bpy.ops.object.select_all(action='DESELECT')
    for m in meshes:m.select_set(True)
    b.view_layer.objects.active=meshes[0];bpy.ops.object.join()
b.scene.frame_start=1;b.scene.frame_end=49;b.scene.render.fps=24
for name,angles in [('upper_arm.L',[-45,0,18,0,-45]),('forearm.L',[0,34,68,34,0]),('upper_arm.R',[48,48,48,48,48]),('chest',[0,3,5,3,0])]:
    x=arm.pose.bones[name];x.rotation_mode='XYZ'
    for f,r in zip([1,13,25,37,49],angles):
        x.rotation_euler[2]=math.radians(r);x.keyframe_insert('rotation_euler',frame=f)
arm.animation_data.action.name='Joint_Check'
b.scene.frame_set(1)
bpy.ops.export_scene.gltf(filepath=str(a.out.resolve()),export_format='GLB',export_skins=True,export_animations=True,export_yup=True)
if not a.out.is_file():raise RuntimeError('Ekspor gagal')

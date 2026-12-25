# Rendert ein Modell von der Seite mit Sonne, Himmelslicht und echtem Bodenschatten (Blender, Cycles).
# <blender-python> render.py <Modellordner> <Ausgabe.png> <Pixel> [drehen=Grad] [nur=Teilname] [neig=Grad] [proben=96]
import bpy,sys,math
from mathutils import Vector
D,O,PX=sys.argv[1],sys.argv[2],int(sys.argv[3]); o=dict(a.split('=') for a in sys.argv[4:])
bpy.ops.wm.read_factory_settings(use_empty=True); bpy.ops.import_scene.gltf(filepath=D+'/m.gltf'); sc=bpy.context.scene
M=[b for b in sc.objects if b.type=='MESH']
if 'liste' in o: print([m.name for m in M]); raise SystemExit
if 'nur' in o:
    for m in [m for m in M if o['nur'] not in m.name]: bpy.data.objects.remove(m)
    M=[b for b in sc.objects if b.type=='MESH']
def box():
    bpy.context.view_layer.update(); P=[m.matrix_world@Vector(c) for m in M for c in m.bound_box]
    return Vector([min(p[i] for p in P) for i in range(3)]),Vector([max(p[i] for p in P) for i in range(3)])
e=bpy.data.objects.new('dreh',None); sc.collection.objects.link(e)
for m in [b for b in sc.objects if b.parent is None and b is not e]: m.parent=e
e.rotation_euler[2]=math.radians(float(o.get('drehen',0))); a,b=box(); s=2/max((b-a).x,(b-a).z,1e-6); e.scale=(s,s,s); a,b=box(); e.location=(-(a.x+b.x)/2,-(a.y+b.y)/2,-a.z); a,b=box(); h=b.z
for mt in bpy.data.materials:   # Blätter lassen Licht durch
    if mt.use_nodes:
        for n in mt.node_tree.nodes:
            if n.type=='BSDF_PRINCIPLED' and 'Subsurface Weight' in n.inputs: n.inputs['Subsurface Weight'].default_value=float(o.get('sss',.08)); n.inputs['Subsurface Radius'].default_value=(.05,.08,.02)
bpy.ops.mesh.primitive_plane_add(size=40); bpy.context.object.is_shadow_catcher=True
def sonne(rx,rz,st,c,w):
    l=bpy.data.lights.new('s','SUN'); l.energy=st; l.color=c; l.angle=math.radians(w); q=bpy.data.objects.new('s',l); q.rotation_euler=(math.radians(rx),0,math.radians(rz)); sc.collection.objects.link(q)
sonne(48,-38,4.2,(1,.9,.74),5); sonne(62,150,1.6,(.62,.76,1),18)
w=bpy.data.worlds.new('w'); sc.world=w; w.use_nodes=True; w.node_tree.nodes['Background'].inputs[0].default_value=(.62,.74,.95,1); w.node_tree.nodes['Background'].inputs[1].default_value=.62
c=bpy.data.cameras.new('k'); c.type='ORTHO'; k=bpy.data.objects.new('k',c); sc.collection.objects.link(k); sc.camera=k
B=max(2.5,h*1.16); c.ortho_scale=B; n=math.radians(float(o.get('neig',12))); z=h/2-.02; k.location=(0,-20*math.cos(n),z+20*math.sin(n)); k.rotation_euler=(math.pi/2-n,0,0)
r=sc.render; r.engine='CYCLES'; r.film_transparent=True; r.resolution_x=PX; r.resolution_y=PX; r.image_settings.file_format='PNG'; r.image_settings.color_mode='RGBA'; r.filepath=O; r.threads_mode='FIXED'; r.threads=int(o.get('kerne',2))
sc.cycles.samples=int(o.get('proben',96)); sc.cycles.use_denoising=True; sc.cycles.transparent_max_bounces=24; sc.view_settings.view_transform='AgX'; sc.view_settings.look='AgX - Punchy'; bpy.ops.render.render(write_still=True)

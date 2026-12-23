import bpy, numpy as np, math
from mhbase import *
S=bpy.context.scene
def reset():
    bpy.ops.wm.read_factory_settings(use_empty=True)
    global S; S=bpy.context.scene
    S.render.engine='CYCLES'; S.cycles.device='CPU'; S.cycles.samples=24; S.cycles.use_denoising=False
    S.cycles.max_bounces=3; S.render.film_transparent=True; S.view_settings.view_transform='Standard'
    S.render.threads_mode='FIXED'; S.render.threads=int(os.environ.get('TH','4'))
def mat(name,col=None,attr=None,rough=.55,spec=.3,metal=0,emit=None):
    m=bpy.data.materials.new(name); m.use_nodes=True; nt=m.node_tree; b=nt.nodes.get('Principled BSDF')
    if attr:
        a=nt.nodes.new('ShaderNodeAttribute'); a.attribute_name=attr; nt.links.new(a.outputs['Color'],b.inputs['Base Color'])
    else: b.inputs['Base Color'].default_value=(*col,1)
    b.inputs['Roughness'].default_value=rough; b.inputs['Metallic'].default_value=metal
    b.inputs['Specular IOR Level'].default_value=spec
    return m
def mesh(name,V,F,m,col=None,smooth=True,sub=0):
    me=bpy.data.meshes.new(name); me.from_pydata([tuple(v) for v in V],[],[list(map(int,f)) for f in F]); me.update()
    if col is not None:
        a=me.color_attributes.new('Col','FLOAT_COLOR','POINT'); a.data.foreach_set('color',np.c_[col,np.ones(len(col))].astype('f').ravel())
    if smooth: me.polygons.foreach_set('use_smooth',[True]*len(me.polygons))
    o=bpy.data.objects.new(name,me); S.collection.objects.link(o); me.materials.append(m)
    if sub: md=o.modifiers.new('s','SUBSURF'); md.render_levels=sub; md.levels=sub
    return o
def hair(name,P,rad,m,tip=.3):
    """P: (n,k,3) strands"""
    n,k,_=P.shape; c=bpy.data.hair_curves.new(name); c.add_curves([k]*n)
    c.attributes['position'].data.foreach_set('vector',P.astype('f').ravel())
    r=c.attributes.get('radius') or c.attributes.new('radius','FLOAT','POINT')
    r.data.foreach_set('value',(np.tile(np.linspace(1,tip,k),n)*np.repeat(np.broadcast_to(rad,(n,)),k)).astype('f'))
    o=bpy.data.objects.new(name,c); S.collection.objects.link(o); c.materials.append(m); return o
def light(name,pos,to,size,power,col):
    l=bpy.data.lights.new(name,'AREA'); l.size=size; l.energy=power; l.color=col
    o=bpy.data.objects.new(name,l); S.collection.objects.link(o); o.location=pos
    from mathutils import Vector
    o.rotation_euler=(Vector(to)-Vector(pos)).to_track_quat('-Z','Y').to_euler()
def camera(center,height,W,H,yaw,pitch=0):
    """orbit camera (y-up world, face +z)"""
    from mathutils import Vector,Matrix
    c=bpy.data.cameras.new('c'); c.type='PERSP'; c.lens=110; o=bpy.data.objects.new('c',c); S.collection.objects.link(o)
    a=math.radians(yaw);p=math.radians(pitch); f=Vector((math.sin(a)*math.cos(p),math.sin(p),math.cos(a)*math.cos(p)))
    c.sensor_fit='VERTICAL'; c.sensor_height=36; dist=height/36*110
    o.location=Vector(center)+f*dist; z=f.normalized(); x=Vector((0,1,0)).cross(z).normalized(); y=z.cross(x)
    o.matrix_world=Matrix.Translation(o.location)@Matrix((x,y,z)).transposed().to_4x4()
    S.camera=o; S.render.resolution_x=W; S.render.resolution_y=H; S.render.resolution_percentage=100
def world(col,st):
    w=bpy.data.worlds.new('w'); S.world=w; w.use_nodes=True; b=w.node_tree.nodes.get('Background'); b.inputs[0].default_value=(*col,1); b.inputs[1].default_value=st
def render(path): S.render.filepath=path; S.render.image_settings.file_format='PNG'; bpy.ops.render.render(write_still=True)

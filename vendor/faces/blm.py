from rec6 import *; import json
from bpy_extras.object_utils import world_to_camera_view
names=sys.argv[1].split(','); out={}
PT=dict(brow=(-.34,.20,.30),nose=(-.05,-.49,.40),mouth=(-.24,-.74,.27),cheek=(-.45,-.30,.15),eye=(.30,-.16,.30),top=(-.2,.55,.30))
for n in names:
    k,_=P[n]; reset(); h=Head(k); H0=k.get('H',2.85); H=max(3.5,H0+.35); top=k.get('cy',0)+H0/2; camera((0,top+.06-H/2,-.35),H,PW,PH,k.get('yaw',24),-2); S=bpy.context.scene; bpy.context.view_layer.update(); o=[]
    for q in PT.values(): v=world_to_camera_view(S,S.camera,Vector(h.on([q],0)[0])); o+=[PW-1-int(v.x*PW),PH-1-int(v.y*PH)]
    out[n]=o
json.dump(out,open(f'/tmp/mh/blm_{names[0]}.json','w'))

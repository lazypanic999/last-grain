import json,glob,sys,os
from PIL import Image
names=open('/tmp/mh/names.txt').read().strip().split(','); F=[n for n in names if n[:2]!='c_']; C=[n for n in names if n[:2]=='c_']
def mk(L,suf,out):
    im=Image.new('RGBA',(12*64,((len(L)+11)//12)*72))
    for i,n in enumerate(L): im.paste(Image.open(f'/tmp/mh/out/{n}{suf}.png'),(i%12*64,i//12*72))
    if not suf: im=im.quantize(256) if 0 else im
    im.save(out,optimize=True)
G='/tmp/last-grain/fx/'; mk(F,'','%sfaces.png'%G); mk(C,'_x','%sfaces-custom.png'%G)
lm={}; [lm.update(json.load(open(f))) for f in sorted(glob.glob('/tmp/mh/lm_*.json'),key=os.path.getmtime)]
o="// vendor/faces/atlas.py üretir, elle değiştirme. Sıra = fx/faces.png içindeki yer (12 sütun).\nexport const FACES = '"+' '.join(F)+"'.split(' ');\nexport const CUSTOM = '"+' '.join(C)+"'.split(' ');\n// her yüzde kaş, burun, ağız, yanak, göz altı ve alın noktaları (x, y): yaralar buradan akar\nexport const LANDMARKS = {\n"+'\n'.join(f"  {n}: {json.dumps(lm[n])}," for n in names)+"\n};\n"
open('/tmp/last-grain/js/portraitdata.js','w').write(o); print(len(F),len(C))

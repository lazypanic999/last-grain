# büyük büst atlası: python3 bustatlas.py [cikti]  (big.py PX=136,125,4 ile üretilenler)
import json,os,glob
from PIL import Image
names=open('/tmp/mh/names.txt').read().strip().split(','); F=[n for n in names if n[:2]!='c_']; C=[n for n in names if n[:2]=='c_']; G='/tmp/last-grain/'
import re; F=re.search(r"FACES = '(.*?)'",open(G+'js/portraitdata.js').read()).group(1).split(); names=F+C   # sıra faces.png ile aynı
for L,suf,o in((F,'','busts'),(C,'_x','busts-custom')):
    im=Image.new('RGBA',(12*136,((len(L)+11)//12)*125))
    for i,n in enumerate(L):
        f=f'/tmp/mh/big/{n}{suf}.png'
        if os.path.exists(f) and Image.open(f).size==(136,125): im.paste(Image.open(f).convert('RGBA'),(i%12*136,i//12*125))
        else: print('eksik',n)
    im.save(f'{G}fx/{o}.png',optimize=True)
r=[]
for n in names:
    f=f'/tmp/mh/big/{n}.json'
    if not os.path.exists(f): continue
    rows={}; [rows.setdefault(y,set()).add(x) for x,y in json.load(open(f))]; q=[]
    for y in sorted(rows):
        xs=sorted(rows[y]); s=xs[0]; p=s
        for x in xs[1:]+[999]:
            if x!=p+1: q.append([s,y,p-s+1]); s=x
            p=x
    r.append(f"  {n}: {json.dumps(q,separators=(',',':'))},")
lm={}; [lm.update(json.load(open(f))) for f in glob.glob('/tmp/mh/blm_*.json')]
MK='// kaş, burun, ağız, yanak, göz altı, alın (x, y): blm.py ölçer, kan buradan akar\nexport const MARKS = {\n'+'\n'.join(f'  {n}: {json.dumps(lm[n])},' for n in names)+'\n};\n'
open(G+'js/bustdata.js','w').write("// vendor/faces/bustatlas.py üretir, elle değiştirme. Büyük büstlerde göz pikselleri: [x, y, adet], göz kırpmak için.\nexport const EYES = {\n"+'\n'.join(r)+"\n};\n"+MK)

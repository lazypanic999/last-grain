# small/ altındaki kafaları fx/heads.png'ye dizer; ten rengi ve beden tipi portre tarifinden (rec*.py) gelir.
import glob,json,os,sys
from PIL import Image
sys.argv=['x','']
def cloth_(f):
    for g in parts(f):
        if root(g) in('gi','coat','C'):
            v=dict(zip(g.__code__.co_freevars,[c.cell_contents for c in g.__closure__])); return v.get('col') or v.get('c')
    return 0
from small import P,hatted,parts,root
OUT=os.environ.get('GAME','/tmp/last-grain')
L=sorted(os.path.basename(f)[:-4] for f in glob.glob('small/*.png') if not f[:-4].endswith(('_s','_i'))); C=8; S=36
A=Image.new('RGBA',(C*S*2,(len(L)+C-1)//C*S)); D={}; B={}
for i,n in enumerate(L):
    x,y=i%C*S*2,i//C*S; A.paste(Image.open(f'small/{n}.png'),(x,y)); D[n]=[x,y,S,18,22]
for n,(k,_) in P.items():
    wt,mu=k.get('wt',.5),k['mus']; s='f' if k.get('fem',0)>.5 else 'h' if wt>=1.2 and mu>=1.6 else 'm'
    B[n]=[k['skin'],s,round((.96 if s=='f' else .95 if mu<1.4 else 1)+max(0,wt-1.1)*.22,2)]+[int(hatted(n)),cloth_(_)]
A.save(OUT+'/fx/heads.png'); open(OUT+'/js/headdata.js','w').write('// vendor/faces/headatlas.py üretir: fx/heads.png [x, y, kare, bağ x, bağ y]; sağındaki kare ağzı açık hâli\nexport const HEAD_AT = '+json.dumps(D,separators=(',',':'))+';\n// [ten, beden (m, h iri, f kadın), genişlik, başlıklı mı, giysi rengi]\nexport const BUILD = '+json.dumps(B,separators=(',',':'))+';\n'); print(len(L))

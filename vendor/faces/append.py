"""Atlasın sonuna yeni yüz ekler, eskilere dokunmaz: python3 append.py <oyun klasörü> ad1,ad2 (önce run.py ve lm.py)"""
import sys,json,re,os
from PIL import Image
G,N=sys.argv[1],sys.argv[2].split(','); D=os.path.join(G,'js/portraitdata.js'); s=open(D,encoding='utf-8',newline='').read(); nl='\r\n' if '\r\n' in s else '\n'; s=s.replace('\r\n','\n')
F=re.search(r"FACES = '([^']*)'",s)[1].split(); lm=json.load(open(f'/tmp/mh/lm_{N[0]}.json')); add=[n for n in N if n not in F]; A=F+add
old=Image.open(os.path.join(G,'fx/faces.png')).convert('RGBA'); im=Image.new('RGBA',(12*64,(len(A)+11)//12*72)); im.paste(old,(0,0))
for n in N: i=A.index(n); im.paste(Image.open(f'/tmp/mh/out/{n}.png').convert('RGBA'),(i%12*64,i//12*72))
im.save(os.path.join(G,'fx/faces.png'),optimize=True)
s=s.replace("FACES = '"+' '.join(F)+"'","FACES = '"+' '.join(A)+"'")
for n in N:
    line=f"  {n}: {json.dumps(lm[n])},"; s=re.sub(rf"\n  {n}: .*",'',s); s=s.replace("LANDMARKS = {\n","LANDMARKS = {\n"+line+"\n",1)
open(D,'w',encoding='utf-8',newline='').write(s.replace('\n',nl)); print(len(F),'->',len(A),im.size)
# büyük büstler (PX=136,125,4 python3 big.py ad1,ad2 ile çizilmiş olmalı)
P=os.path.join(G,'fx/busts.png')
if os.path.exists(P):
    old=Image.open(P).convert('RGBA'); im=Image.new('RGBA',(12*136,(len(A)+11)//12*125)); im.paste(old,(0,0)); D=os.path.join(G,'js/bustdata.js'); s=open(D,encoding='utf-8',newline='').read(); nl='\r\n' if '\r\n' in s else '\n'; s=s.replace('\r\n','\n')
    for n in N:
        i=A.index(n); b=Image.open(f'/tmp/mh/big/{n}.png').convert('RGBA'); assert b.size==(136,125); im.paste(b,(i%12*136,i//12*125)); rows={}; q=[]
        for x,y in json.load(open(f'/tmp/mh/big/{n}.json')): rows.setdefault(y,set()).add(x)
        for y in sorted(rows):
            xs=sorted(rows[y]); a=p=xs[0]
            for x in xs[1:]+[999]:
                if x!=p+1: q.append([a,y,p-a+1]); a=x
                p=x
        s=re.sub(rf"\n  {n}: .*",'',s,count=1).replace("EYES = {\n","EYES = {\n"+f"  {n}: {json.dumps(q,separators=(',',':'))},\n",1)
    f=f'/tmp/mh/blm_{N[0]}.json'   # kan noktaları: PX=136,125,4 python3 blm.py ad1,ad2
    if os.path.exists(f):
        h,m=s.split('MARKS = {\n'); mk=json.load(open(f))
        for n in N: m=re.sub(rf"(?m)^  {n}: .*\n",'',m); m=f"  {n}: {json.dumps(mk[n])},\n"+m
        s=h+'MARKS = {\n'+m
    im.save(P,optimize=True); open(D,'w',encoding='utf-8',newline='').write(s.replace('\n',nl)); print('büst',im.size)

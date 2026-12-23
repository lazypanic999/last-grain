# Dövüşçü kafaları: portre tarifinden 36x36 iki kare (sakin, kükreyen).  PX=36,36,14 python3 small.py ad,ad_b,... ; sonra headatlas.py
# ad_b: başlığı portrede olan kişinin başlıksız hâli (miğferi uçunca). c_*: kendi savaşçın, renk yerine sınıf ve ton yazılır, oyunda boyanır.
from rec6 import *
import copy
YAW=float(os.environ.get('YAW','42')); HH=float(os.environ.get('HH','3.9')); CY=.25; O='small/'
HATS=set('kabuto cowl turban bork furhat hat3 bascinet coif nasalh corinth khep kush goat vlad hood fez capf cap2 kerchief pelt galea lion fcap band crownr laurel fuse'.split())
root=lambda g:g.__qualname__.split('.')[0]
def parts(f): return list(f.__closure__[0].cell_contents)
def hatted(n):
    r={root(g) for g in parts(P[n][1])}; co=[c for g in parts(P[n][1]) if root(g) in('<lambda>',) for c in g.__code__.co_names]
    return bool((r|set(co))&(HATS-{'band','laurel','crownr','fuse'}))
def bald(n):
    k,f=P[n]; fs=[g for g in parts(f) if root(g) not in HATS and not (root(g)=='<lambda>' and set(g.__code__.co_names)&HATS)]
    if not any(root(g)=='H' for g in fs): fs.insert(0,H('crop',k['hair']))
    return dict(k,shaved=0),seq(*fs)
def shot(n,roar):
    b_=n.endswith('_b'); k,f=bald(n[:-2]) if b_ else P[n]; k=copy.deepcopy(k); cu=n[:2]=='c_'
    if roar: k['t']={**k.get('t',{}),'expression/units/caucasian/mouth-open':1.0,'expression/units/caucasian/mouth-retraction':.5}
    s=Scene3(k); body(s); f(s); k['expo']=(k.get('expo') or 1+max(0,.68-oklab(hx(k.get('skin','#c98f6a')))[0])*2.6)*1.18
    a,b=s.shoot(O+n,cy=CY,H=HH,yaw=YAW,pitch=-2,samples=16); o,tp,lev,I=pixelate(s,a,b,dither=.16); ir,pu,wh=s.eyeids
    if cu:
        cls=np.zeros(len(s.ramps)+1,int)
        for kk,v in dict(sk=1,lip=2,flush=3,stub=4,sock=5,shv=6,bc=10).items(): cls[getattr(s,kk)]=v
        cls[ir],cls[pu],cls[wh]=7,8,9; cls[s.bc+1:]=10; cls[s.cl]=11
        o=np.zeros((PH,PW,4),np.uint8); o[...,0]=cls[tp]*20; o[...,1]=lev*30; o[...,2]=s.rimlv*100; o[...,3]=(tp>0)*255
    fr=lambda q:np.isin(I,q).mean(2); D=fr([ir,pu]); Wt=fr([wh]); E=D+Wt
    ys,xs=np.where(E>.05); done=[]
    for i in np.argsort(-E[ys,xs]):
        y,x=ys[i],xs[i]
        if any(abs(x-u)<4 for u,_ in done): continue
        done.append((x,y)); near=[(D[y,x+d]-Wt[y,x+d]*.3,x+d) for d in (-1,0,1)]; xi=max(near)[1]; o[y,xi]=(160,30,0,255) if cu else (24,14,14,255)
        w=[(Wt[y,x+d],x+d) for d in (-2,-1,0,1,2) if x+d!=xi and Wt[y,x+d]>.02]
        for _,q in sorted(w)[::-1][:1]: o[y,q]=(180,180,0,255) if cu else (222,214,204,255)
        if len(done)==2: break
    chin=PH/2+(CY+1.2)*PH/HH; r=int(round(chin))
    for q in np.unique(tp):
        if q and (tp[:r]==q).sum()<1.2*(tp[r:]==q).sum() or q in (s.sk,s.stub,s.flush): m=(tp==q); m[:r]=False; o[m]=0
    return (o if cu else outline(o))[:,::-1]
if __name__=='__main__':
    os.makedirs(O,exist_ok=True)
    for n in sys.argv[1].split(','):
        if os.path.exists(O+n+'.png'): continue
        try:
            Image.fromarray(np.hstack([shot(n,0),shot(n,1)])).save(O+n+'.png'); [os.remove(O+n+q) for q in('_s.png','_i.png') if os.path.exists(O+n+q)]; print(n,flush=True)
        except Exception: import traceback; print('HATA',n); traceback.print_exc()

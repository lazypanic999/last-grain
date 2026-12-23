from scene import *; import scene
from scipy.spatial import cKDTree
from mathutils import Vector
RNG=np.random.default_rng
U='macrodetails/'
def macro(V,r,age,fem,mus,wt):
    """r: dict race->w ; mus 0..1..2 (min,avg,max) ; wt likewise"""
    g={'male':1-fem,'female':fem}; A={'young':1-age,'old':age}
    M=[max(0,1-mus),1-abs(mus-1),max(0,mus-1)]; W=[max(0,1-wt),1-abs(wt-1),max(0,wt-1)]
    mn=['minmuscle','averagemuscle','maxmuscle']; wn=['minweight','averageweight','maxweight']
    for gk,gw in g.items():
        for ak,aw in A.items():
            for rk,rw in r.items(): add(V,f'{U}{rk}-{gk}-{ak}',gw*aw*rw)
            for i in range(3):
                for j in range(3): add(V,f'{U}universal-{gk}-{ak}-{mn[i]}-{wn[j]}',gw*aw*M[i]*W[j])
Vref=V0.copy(); macro(Vref,{'caucasian':1},0,0,1,1)
EL,ER=verts('joint-l-eye'),verts('joint-r-eye')
def eyes(V): return V[EL].mean(0),V[ER].mean(0)
R=Vref-(sum(eyes(Vref))/2)          # göz ortasına göre referans koordinat
BODY=[f for f in faces('body')]; 
HF=[f for f in BODY if R[f,1].min()>-3.0]
TR=np.array([t for f in HF for t in ([f[0],f[1],f[2]],[f[0],f[2],f[3]])])
RC=R[TR].mean(1)
HV=np.unique(TR)
headv=HV[R[HV,1]>-1.0]
ZC=(R[headv,2].min()+R[headv,2].max())/2
def smooth(a,b,x): t=np.clip((x-a)/(b-a),0,1); return t*t*(3-2*t)
class Head:
    def __init__(s,p):
        s.p=p; V=V0.copy(); macro(V,p.get('race',{'caucasian':1}),p.get('age',.15),p.get('fem',0),p.get('mus',1.5),p.get('wt',1))
        for n,w in {**dict(FIERCE),**p.get('t',{})}.items():
            for k in ([n] if '?' not in n else [n.replace('?','l'),n.replace('?','r')]):
                k2=k.replace('@l','left').replace('@r','right')
                if '@' in n:
                    for sd in ('left','right'): add(V,n.replace('@',sd),w)
                else: add(V,k,w)
        a,b=eyes(V); s.c=(a+b)/2; V=V-s.c; s.V=V; s.el,s.er=a-s.c,b-s.c
        s.rng=RNG(p.get('seed',1))
        P=V[TR]; n=np.cross(P[:,1]-P[:,0],P[:,2]-P[:,0]); s.area=np.linalg.norm(n,axis=1)/2; s.fn=n/np.maximum(np.linalg.norm(n,axis=1,keepdims=True),1e-9)
        vn=np.zeros_like(V)
        for i in range(3): np.add.at(vn,TR[:,i],n)
        s.vn=vn/np.maximum(np.linalg.norm(vn,axis=1,keepdims=True),1e-9)
        q,_,qn,_=s.sample(60000,lambda r:r[:,1]>-2.6); s.kd=cKDTree(q); s.kq=q; s.kn=qn
        hv=s.V[headv]; s.lo,s.hi=hv.min(0),hv.max(0)
    def sample(s,n,mask,rng=None):
        """mask(ref coords)->weight ; returns pos, ref, normal, tri"""
        rng=rng or s.rng; w=s.area*np.asarray(mask(RC),float); 
        t=rng.choice(len(TR),n,p=w/w.sum()); a=rng.random((n,2)); f=a.sum(1)>1; a[f]=1-a[f]; b=np.c_[1-a.sum(1),a]
        g=lambda X:(X[TR[t]]*b[:,:,None]).sum(1); nn=g(s.vn); return g(s.V),g(R),nn/np.linalg.norm(nn,axis=1,keepdims=True),t
    def out(s,P,h):
        """noktaları yüzeyin en az h dışında tut"""
        d,i=s.kd.query(P); n=s.kn[i]; k=((P-s.kq[i])*n).sum(1); m=k<h; P=P.copy(); P[m]+=(n*(h-k)[:,None] if np.ndim(h) else n*(h-k)[:,None])[m]; return P
    def on(s,ref,h=0.02):
        """referans noktasına denk gelen yüzey noktası"""
        ref=np.atleast_2d(ref); i=np.argmin(((RC[None]-ref[:,None])**2).sum(2),1); return s.V[TR[i]].mean(1)+s.fn[i]*h
    def grow(s,q,n,L,dirf,k=9,grav=.3,lift=.35,curl=0,cf=9,clump=.5,cs=.13,hug=.015,frizz=.05):
        """köklerden tutam tutam saç büyüt"""
        N=len(q); rng=s.rng; P=np.zeros((N,k,3)); P[:,0]=q; L=np.broadcast_to(L,(N,)).copy()
        cq=q[rng.choice(N,max(8,int(N/28)))]; _,ci=cKDTree(cq).query(q+rng.normal(0,cs*.25,q.shape)); cr=rng.normal(0,1,(len(cq),3)); ph=rng.random(len(cq))*6.28; cl=rng.normal(1,.16,len(cq)); L*=np.clip(cl[ci],.6,1.4)
        st=(L/(k-1))[:,None]; d0=None
        for i in range(1,k):
            t=i/(k-1); D=dirf(P[:,i-1],t); D=D-(D*n).sum(1,keepdims=True)*n*(1-t)*.8; D/=np.maximum(np.linalg.norm(D,axis=1,keepdims=True),1e-6)
            d=D+n*lift*(1-t)+np.array([0,-1,0])*grav*t+cr[ci]*clump*.35+rng.normal(0,frizz,(N,3))
            d/=np.maximum(np.linalg.norm(d,axis=1,keepdims=True),1e-6)
            x=P[:,i-1]+d*st
            x=s.out(x,hug+0*x[:,0]) if hug is not None else x
            P[:,i]=x
        if curl:
            tt=np.linspace(0,1,k)[None]; a=ph[ci][:,None]+tt*cf*L[:,None]/.5; amp=curl*np.minimum(1,tt*3)
            e1=np.cross(n,[0.3,1,.2]); e1/=np.linalg.norm(e1,axis=1,keepdims=True); e2=np.cross(n,e1)
            P=P+(np.cos(a)*amp)[...,None]*e1[:,None]+(np.sin(a)*amp)[...,None]*(e2*.6+n*.5)[:,None]
        return P
def spline(pts,m=24):
    pts=np.array(pts,float); 
    if len(pts)==2: return pts[0]+(pts[1]-pts[0])*np.linspace(0,1,m)[:,None]
    from scipy.interpolate import CubicSpline
    d=np.r_[0,np.cumsum(np.linalg.norm(np.diff(pts,axis=0),axis=1))]; return CubicSpline(d,pts)(np.linspace(0,d[-1],m))
def bundle(rng,pts,r0,r1,n=160,m=18,twist=0,wave=0,flat=1):
    """yol boyunca saç demeti (örgü, bıyık, topuz, kuyruk)"""
    c=spline(pts,m); T=np.gradient(c,axis=0); T/=np.linalg.norm(T,axis=1,keepdims=True); up=np.array([0.1,.2,1.]); A=np.cross(T,up); A/=np.linalg.norm(A,axis=1,keepdims=True); B=np.cross(T,A)
    t=np.linspace(0,1,m); r=(r0+(r1-r0)*t)*(np.sin(np.pi*np.clip(t*3,0,1)/2)*.45+.55); a=rng.random(n)*6.283; q=np.sqrt(rng.random(n))
    if wave: r=r*(1+wave*np.sin(t*2*np.pi*6))
    an=a[:,None]+twist*t[None]; return c[None]+(np.cos(an)*q[:,None]*r)[...,None]*A[None]+(np.sin(an)*q[:,None]*r*flat)[...,None]*B[None]
FIERCE={'expression/units/caucasian/eyebrows-@-down':.55,'expression/units/caucasian/nose-compression':.25,'expression/units/caucasian/eye-@-slit':.22,'expression/units/caucasian/mouth-depression':.3,
 'chin/chin-jaw-drop-incr':0,'cheek/?-cheek-bones-incr':.45,'chin/chin-width-incr':.25,'eyebrows/eyebrows-trans-forward':.35,'neck/neck-scale-horiz-incr':.6}

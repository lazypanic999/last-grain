# Gövde parçaları: MakeHuman bedeninden kol, bacak, gövde için yüzey yönü (normal) haritası. Çıktı fx/body.png + js/bodydata.js
from mhbase import *
import math, json, sys
from PIL import Image
U='macrodetails/'
def macro(V,r,age,fem,mus,wt):
    g={'male':1-fem,'female':fem}; A={'young':1-age,'old':age}
    M=[max(0,1-mus),1-abs(mus-1),max(0,mus-1)]; W=[max(0,1-wt),1-abs(wt-1),max(0,wt-1)]
    mn=['minmuscle','averagemuscle','maxmuscle']; wn=['minweight','averageweight','maxweight']
    for gk,gw in g.items():
        for ak,aw in A.items():
            for rk,rw in r.items(): add(V,f'{U}{rk}-{gk}-{ak}',gw*aw*rw)
            for i in range(3):
                for j in range(3): add(V,f'{U}universal-{gk}-{ak}-{mn[i]}-{wn[j]}',gw*aw*M[i]*W[j])
SH=.9
BODY=np.array([f for f in faces('body')]); TRI=np.concatenate([BODY[:,[0,1,2]],BODY[:,[0,2,3]]])
def build(fem,mus,wt,tag,YAW=46,SS=6):
    V=V0.copy(); macro(V,{'caucasian':1},.15,fem,mus,wt); J=lambda n:V[verts('joint-'+n)].mean(0)
    j={k:J(k) for k in ['neck','pelvis','spine-1','spine-2','l-shoulder','l-elbow','l-hand','l-upper-leg','l-knee','l-ankle','r-shoulder','r-elbow','r-hand','r-upper-leg','r-knee','r-ankle','l-clavicle','l-foot-1']}
    vn=np.zeros_like(V); P=V[TRI]; n=np.cross(P[:,1]-P[:,0],P[:,2]-P[:,0]); [np.add.at(vn,TRI[:,i],n) for i in range(3)]; vn/=np.maximum(np.linalg.norm(vn,axis=1,keepdims=True),1e-9)
    # oyuk: komşu ortalamasına göre eğrilik
    nb=np.zeros_like(V); c=np.zeros(len(V)); 
    for a,b in ((0,1),(1,2),(2,0)): np.add.at(nb,TRI[:,a],V[TRI[:,b]]); np.add.at(c,TRI[:,a],1); np.add.at(nb,TRI[:,b],V[TRI[:,a]]); np.add.at(c,TRI[:,b],1)
    cur=((nb/np.maximum(c,1)[:,None]-V)*vn).sum(1)
    for _ in range(2):
        q=np.zeros(len(V))
        for a,b in ((0,1),(1,2),(2,0)): np.add.at(q,TRI[:,a],cur[TRI[:,b]]); np.add.at(q,TRI[:,b],cur[TRI[:,a]])
        cur=.5*cur+.5*q/np.maximum(c,1)
    seg={'torso':(j['pelvis'],j['neck']),'head':(j['neck'],j['neck']+[0,3,0])}
    for s in 'lr': seg|={s+'up':(j[s+'-shoulder'],j[s+'-elbow']),s+'fo':(j[s+'-elbow'],j[s+'-hand']),s+'th':(j[s+'-upper-leg'],j[s+'-knee']),s+'sh':(j[s+'-knee'],j[s+'-ankle'])}
    C=V[TRI].mean(1); body=lambda x:x
    a=math.radians(YAW); RY=np.array([[math.cos(a),0,math.sin(a)],[0,1,0],[-math.sin(a),0,math.cos(a)]])
    # sağ taraf (x<0) ekrana yakın mı? yüz +z -> (sin,0,cos): sağa bakar; yakın yan: z'si büyük olan
    near='l' if (RY@np.array([1,0,0]))[2]>0 else 'r'; out={}
    print(tag,'yakin',near,{k:v.round(2).tolist() for k,v in j.items() if k in('neck','pelvis','l-shoulder','l-hand','l-upper-leg','l-ankle')})
    def part(name,sel,A,B,px,padw,ext0,ext1,wide=1,align=True):
        # A->B aşağı doğru px ince piksel; sel: yüz maskesi
        X=V.copy()-A; N=vn.copy()
        if align:
            d=(B-A)/np.linalg.norm(B-A); t=np.array([0,-1,0.]); ax=np.cross(d,t); s=np.linalg.norm(ax); co=d@t
            if s>1e-6: ax/=s; K=np.array([[0,-ax[2],ax[1]],[ax[2],0,-ax[0]],[-ax[1],ax[0],0]]); Rm=np.eye(3)+s*K+(1-co)*K@K; X=X@Rm.T; N=N@Rm.T
        X=X@RY.T; N=N@RY.T; L=np.linalg.norm(B-A) if align else abs((B-A)[1]); k=px/L; W=padw*2; H=px+ext0+ext1
        sx=(X[:,0]*k*wide+padw)*SS; sy=((-X[:,1])*k+ext0)*SS if align or A[1]>B[1] else 0; z=X[:,2]
        Z=np.full((H*SS,W*SS),-1e9); O=np.zeros((H*SS,W*SS,5))
        for f in TRI[sel]:
            x,y,zz=sx[f],sy[f],z[f]; x0,x1=int(max(0,x.min())),int(min(W*SS-1,x.max()+1)); y0,y1=int(max(0,y.min())),int(min(H*SS-1,y.max()+1))
            if x1<x0 or y1<y0: continue
            D=(y[1]-y[2])*(x[0]-x[2])+(x[2]-x[1])*(y[0]-y[2])
            if abs(D)<1e-9: continue
            yy,xx=np.mgrid[y0:y1+1,x0:x1+1]; a0=((y[1]-y[2])*(xx-x[2])+(x[2]-x[1])*(yy-y[2]))/D; a1=((y[2]-y[0])*(xx-x[2])+(x[0]-x[2])*(yy-y[2]))/D; a2=1-a0-a1
            m=(a0>=-1e-4)&(a1>=-1e-4)&(a2>=-1e-4); d=a0*zz[0]+a1*zz[1]+a2*zz[2]; s=Z[y0:y1+1,x0:x1+1]; m&=d>s; 
            if not m.any(): continue
            s[m]=d[m]; w=np.stack([a0,a1,a2],-1)[m]; O[y0:y1+1,x0:x1+1][m]=np.c_[w@N[f],w@cur[f],np.ones(m.sum())]
        o=O.reshape(H,SS,W,SS,5).mean((1,3)); al=o[...,4]; v=o/np.maximum(al,1e-6)[...,None]; nn=v[...,:3]; nn/=np.maximum(np.linalg.norm(nn,axis=2,keepdims=True),1e-6); ao=np.clip(.5-v[...,3]*AO,0,1); w0=(al>.5).astype(float)
        bl=lambda q:sum(np.roll(np.roll(q,i,0),j_,1) for i in range(-2,3) for j_ in range(-2,3)); mw=np.maximum(bl(w0),1)[...,None]; nn=nn+SH*(nn-bl(nn*w0[...,None])/mw); nn/=np.maximum(np.linalg.norm(nn,axis=2,keepdims=True),1e-6)
        im=np.zeros((H,W,4),np.uint8); im[...,0]=np.clip(nn[...,0]*127+128,0,255); im[...,1]=np.clip(-nn[...,1]*127+128,0,255); im[...,2]=np.clip(ao*255,0,255); im[...,3]=np.where(al>.5,255,0); im[al<=.5]=0
        if name=='up': im[:,padw+9:]=0
        out[name]=(im,padw,ext0,px)
    def cap(A,B,r0,r1,e0=0,e1=0):
        d=B-A; L=np.linalg.norm(d); d=d/L; q=C-A; t=q@d; r=np.linalg.norm(q-t[:,None]*d,axis=1); return (t>-e0*L)&(t<L*(1+e1))&(r<r0+(r1-r0)*np.clip(t/L,0,1))
    AO=11; s=near; J_=lambda n:j[s+'-'+n]
    sg=1 if s=='l' else -1; part('up',cap(J_('shoulder'),J_('elbow'),.98,.8,.2,.12)&(C[:,0]*sg>abs(J_('shoulder')[0])*.80),J_('shoulder'),J_('elbow'),24,12,6,4,1.38)
    part('fo',cap(J_('elbow'),J_('hand'),.6,.6,.12,.02),J_('elbow'),J_('hand'),22,10,4,2,1.42)
    part('th',cap(J_('upper-leg'),J_('knee'),1.45,1.0,.1,.1)&(C[:,0]*(1 if s=='l' else -1)>-.05),J_('upper-leg'),J_('knee'),30,16,5,4,1.12)
    part('sh',cap(J_('knee'),J_('ankle'),.95,.62,.1,.02),J_('knee'),J_('ankle'),30,13,4,2,1.15)
    hip=(j['l-upper-leg']+j['r-upper-leg'])/2; arm=np.zeros(len(C),bool)
    for q in 'lr': d=j[q+'-elbow']-j[q+'-shoulder']; d/=np.linalg.norm(d); arm|=((C-j[q+'-shoulder'])@d>.28)&(np.abs(C[:,0])>abs(j[q+'-shoulder'][0])*.93)
    part('torso',(C[:,1]>hip[1]-.7)&(C[:,1]<j['neck'][1]+.75)&~arm,j['neck'],hip,42,26,8,6,1.12,False)
    return out
P={}
for tag,a in {'m':(0,2,.95),'h':(0,2,1.45),'f':(1,1.6,.9)}.items(): P[tag]=build(*a,tag)
W=sum(v[0].shape[1]+2 for v in P['m'].values()); H=max(v[0].shape[0] for v in P['m'].values())+2; A=np.zeros((H*len(P),W,4),np.uint8); M={}
for r,(t,ps) in enumerate(P.items()):
    x=0; M[t]={}
    for n,(im,pw,e0,px) in ps.items(): A[r*H:r*H+im.shape[0],x:x+im.shape[1]]=im; M[t][n]=[x,r*H,im.shape[1],im.shape[0],pw,e0,px]; x+=im.shape[1]+2
Image.fromarray(A).save('bod/body.png'); json.dump(M,open('bod/body.json','w')); open('/tmp/last-grain/js/bodydata.js','w').write('// vendor/faces/bodyparts.py üretir: fx/body.png içindeki parça yerleri [x, y, en, boy, eklem x, eklem y, kemik boyu]\nexport const PARTS = '+json.dumps(M,separators=(',',':'))+';\n'); Image.fromarray(A).save('/tmp/last-grain/fx/body.png'); print(A.shape,M['m'])
# önizleme
L=np.array([-.36,-.6,.72]); L/=np.linalg.norm(L); n=A[...,:2]/127.5-1.003; nz=np.sqrt(np.clip(1-(n**2).sum(2),0,1)); d=np.clip(n[...,0]*L[0]+n[...,1]*L[1]+nz*L[2],0,1); ao=A[...,2]/255
s=np.clip((.2+.86*d)*(.5+1.0*ao),0,1); q=np.floor(s*7.99)/7; g=np.uint8(np.clip(q,0,1)*255); pv=np.dstack([g,g*.72,g*.55]).astype(np.uint8); pv[A[...,3]==0]=(90,100,120); im=Image.fromarray(pv); im.resize((im.width*6,im.height*6),0).save('/tmp/shots/body.png')

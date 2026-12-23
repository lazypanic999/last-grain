from port import *
from bpy import ops
# ---------- saç
back=lambda P,t:np.c_[P[:,0]*.25,np.full(len(P),.05),np.full(len(P),-1.)]
def down(P,t): return np.c_[P[:,0]*.5,np.full(len(P),-1.2),(P[:,2]+.65)*.25]
def crown(P,t): c=np.array([0,1.0,-.95]); d=P-c; d[:,1]*=.4; return d/np.maximum(np.linalg.norm(d,axis=1,keepdims=True),1e-6)+np.array([0,-.35,.0])
def side(sg): return lambda P,t:np.c_[np.full(len(P),sg*1.),np.full(len(P),-.25),np.full(len(P),-.45)]
def frame(P,w=.60):
    """yüzün önünü açık tut: önden düşen tutam yanlara"""
    P=P.copy(); m=smooth(.62,.30,P[...,1])*smooth(-.55,-.2,P[...,2]); s0=np.where(P[:,4:5,0]>=0,1.,-1.); x=np.abs(P[...,0]); jit=.05*np.sin(P[:,:1,2]*40); P[...,0]=np.where(m>0,s0*np.maximum(x,(w+jit)*m+x*(1-m)),P[...,0]); P[...,2]=np.where(m>0,np.minimum(P[...,2],.02+(1-m)*.5),P[...,2]); return P
def do_hair(s,st,col,n=9000,L=None,rad=.0115,**k):
    h=s.h; hl=s.p.get('hl',{}); i=s.id(col,contrast=k.pop('con',1.25)); s.hc=i; sc=scalp(**hl)
    def put(mask,L,d,num=n,**kk):
        q,r,nn,_=h.sample(num,lambda r:sc(r)*mask(r)); ln=L(r) if callable(L) else L; s.strands(h.grow(q,nn,ln,d,**kk),i,kk.pop('rad',rad) if False else rad); return q
    al=lambda r:np.ones(len(r)); topm=lambda r:smooth(.25,.7,r[:,1])
    if st=='crop': put(al,lambda r:(L or .16)*(.6+.6*topm(r)),crown,14000,k=5,lift=.35,clump=.5,grav=.1)
    elif st=='buzz': put(al,.05,crown,16000,k=3,lift=.8,clump=.2)
    elif st=='curly': put(al,lambda r:(L or .34)*(.6+.5*topm(r)),crown,8000,k=12,lift=.75,curl=k.get('curl',.055),cf=11,grav=.15,clump=.7,cs=.1)
    elif st=='afro': put(al,(L or .13),crown,20000,k=8,lift=.9,curl=.022,cf=9,clump=.6,cs=.05,grav=0)
    elif st=='slick': put(al,lambda r:.12+.6*topm(r)*smooth(-1.75,-1.0,r[:,2]),back,11000,k=8,lift=.08,clump=.2,grav=.25)
    elif st=='under': put(lambda r:r[:,1]<.42,.04,down,7000,k=3,lift=.4); put(lambda r:r[:,1]>.38,lambda r:.25+.4*topm(r),k.get('dir') or back,8000,lift=.35,clump=.5)
    elif st=='pomp': put(lambda r:r[:,1]<.45,.1,back,6000,k=4,lift=.2); put(lambda r:r[:,1]>.4,lambda r:.3+.45*topm(r),back,9000,k=10,lift=1.35,clump=.45,grav=.35)
    elif st=='part': put(al,lambda r:.12+.6*topm(r),side(k.get('sg',1)),11000,k=8,lift=.22,clump=.35,grav=.1)
    elif st=='wild': put(al,lambda r:(L or .5)*(.55+.6*topm(r)),crown,8000,k=9,lift=1.0,clump=1.25,frizz=.18,grav=.35,cs=.12)
    elif st=='long':
        c=k.get('pt',0)   # ayrık yeri
        def dd(P,t):
            x=P[:,0]-c*np.clip((P[:,1]-.4)*2,0,1); fr=smooth(-.9,-.1,P[:,2])*smooth(.15,.6,P[:,1])*smooth(.82,.5,np.abs(P[:,0])); sg=np.where(x>=0,1.,-1.)
            return np.c_[sg*(.25+1.5*fr),np.full(len(P),-1.)+.55*fr,-.25-.75*fr]
        q,r,nn,_=h.sample(8000,sc); P=h.grow(q,nn,(L or 1.5)*(.75+.35*h.rng.random(8000)),dd,k=20,lift=.10,clump=k.get('cl',.32),grav=.35,cs=.1); s.strands(frame(P,k.get('w',.60)),i,rad)
    elif st=='tied':
        kp=np.array(k.get('knot',(0,.25,-1.8))); put(al,lambda r:.9,lambda P,t:(kp-P)/np.maximum(np.linalg.norm(kp-P,axis=1,keepdims=True),.05),9000,k=12,lift=.06,clump=.16,frizz=.03,grav=0,hug=.02)
        for tl in k.get('tails',[]): s.strands(bundle(h.rng,tl,*k.get('tr',(.13,.03)),n=500,wave=.05),i)
    elif st=='wig':   # Mısır peruğu / kesik uzun saç
        q,r,nn,_=h.sample(11000,sc); f=(r[:,2]>-.25)&(np.abs(r[:,0])<.60); ln=np.where(f,np.maximum(.08,(r[:,1]-.36)*1.15),L or 1.25); P=h.grow(q,nn,ln,lambda P,t:down(P,t)*[1.2,1,1],k=16,lift=.2,clump=.10,frizz=.012,grav=.6,hug=.09); P[~f]=frame(P[~f],.64); s.strands(P,i,rad)
    elif st=='tuft': put(lambda r:np.abs(r[:,0])<.17,.42,lambda P,t:P*0+[0,1,-.35],5000,lift=1.2,clump=.4); 
    return i
def do_beard(s,st,col,**k):
    h=s.h; i=s.id(col,contrast=1.2); d=lambda P,t:np.c_[P[:,0]*.35,np.full(len(P),-1.),np.full(len(P),.28)]
    ck=k.get('cheek',0)
    def put(mask,L,dr=d,num=6000,**kk):
        q,r,n,_=h.sample(num,mask); s.strands(h.grow(q,n,L(r) if callable(L) else L,dr,**{'k':8,'lift':.35,'grav':.3,'clump':.45,'cs':.09,**kk}),i,.0105)
    zone=lambda r:beardzone(r,cheek=ck)&(r[:,1]>-1.2)
    chin=lambda r:smooth(.45,.0,np.abs(r[:,0]))*smooth(-.55,-.9,r[:,1])
    M=lambda L,num=2200,sp=1.:put(mouzone,L,lambda P,t:np.c_[np.sign(P[:,0])*sp*(.5+np.abs(P[:,0])*2),np.full(len(P),-.75),np.full(len(P),.1)],num,k=6,lift=.2,clump=.25)
    if st=='short': put(zone,lambda r:.10+.12*chin(r)); M(.13)
    if st=='full': put(zone,lambda r:.2+.4*chin(r)*(k.get('l',1)),num=8000); M(.2)
    if st=='curly': put(zone,lambda r:.24+.22*chin(r)*(k.get('l',1)),num=8000,k=12,curl=.045,cf=11,clump=.7); M(.2)
    if st=='long': put(zone,lambda r:.25+(k.get('l',.9))*chin(r)+.1,num=8000,k=14,clump=k.get('cl',.45),curl=k.get('curl',0),cf=5); M(.32)
    if st=='goatee': put(lambda r:zone(r)&(np.abs(r[:,0])<.27)&(r[:,1]<-.78),lambda r:.2*(k.get('l',1)),num=3500); k.get('m',1) and M(.13,700)
    if st=='chinstrap': put(zone,lambda r:.18+.35*chin(r)*(k.get('l',1)),num=8000)     # Sparta: bıyıksız
    if st=='stache' or k.get('stache'): M(k.get('ml',.2),3000)
    if st=='wisp': put(lambda r:zone(r)&(np.abs(r[:,0])<.2)&(r[:,1]<-.86),.34*k.get('l',1),num=900,clump=.8); M(.15,300)
    if st in('handle','walrus','longst') or k.get('mst'):
        z=h.on([[0,-.55,.4],[.30,-.66,.27],[-.30,-.66,.27]],.03); ty=k.get('mst') or st
        for sg,p1 in ((1,z[1]),(-1,z[2])):
            o=z[0]+[sg*.03,0,.02]
            if ty=='handle': pts=[o,o+[sg*.17,-.045,.02],p1+[sg*.06,.0,.04],p1+[sg*.24,.10,-.06],p1+[sg*.30,.22,-.08]]; r=(.085,.02)
            elif ty=='walrus': pts=[o,o+[sg*.16,-.06,.04],p1+[sg*.03,-.08,.05],p1+[sg*.10,-.28,.02]]; r=(.105,.03)
            else: pts=[o,o+[sg*.17,-.03,.03],p1+[sg*.10,-.03,.04],p1+[sg*.27,-.16,-.06],p1+[sg*.33,-.34,-.1]]; r=(.075,.018)
            s.strands(bundle(h.rng,pts,*r,n=420,m=14),i)
    if st=='braids':  # Karasakal: örülüp kurdele bağlanmış uzun sakal
        put(zone,lambda r:.3+.35*chin(r),num=8000,clump=.7); M(.32)
        rb=s.id('#a02030')
        for x,l in ((-.42,.62),(-.2,.85),(.03,.95),(.26,.82),(.46,.6)):
            a=h.on([[x,-1.0,.1]],.12)[0]; pts=[a,a+[x*.15,-l*.5,.1],a+[x*.25,-l,.06]]; s.strands(bundle(h.rng,pts,.085,.03,n=260,wave=.22),i); c=a+[x*.2,-l*.62,.09]; ball(s,c,(.07,.05,.07),rb)
    return i
# ---------- geometri
def fit(s,P):
    h=s.h; P=np.asarray(P,float).copy(); P[:,0]*=h.hi[0]/R[headv,0].max(); P[:,1]=np.where(P[:,1]>0,P[:,1]*h.hi[1]/R[headv,1].max(),P[:,1]*h.lo[1]/R[headv,1].min()); a,b=R[headv,2].min(),R[headv,2].max(); P[:,2]=h.lo[2]+(P[:,2]-a)/(b-a)*(h.hi[2]-h.lo[2]); return P
def rotx(P,deg,c=(0,.5,-.65)): a=math.radians(deg); c=np.array(c); q=P-c; return np.c_[q[:,0],q[:,1]*math.cos(a)-q[:,2]*math.sin(a),q[:,1]*math.sin(a)+q[:,2]*math.cos(a)]+c
def shell(s,prof,i,cut=None,th=.05,n=72,tilt=0,ofs=(0,0,0),m=None,sm=True,bump=None,dofit=True,sub=1,**mk):
    """prof: (y, yarıçap_x, ön_z, arka_z) halkaları; theta 0 = ön"""
    pr=np.array(prof,float); m=m or max(14,len(pr)*5); t=np.r_[0,np.cumsum(np.linalg.norm(np.diff(pr[:,:2],axis=0),axis=1)+.02)]; tt=np.linspace(0,t[-1],m); pr=np.stack([np.interp(tt,t,pr[:,j]) for j in range(4)],1)
    a=np.linspace(0,2*np.pi,n,endpoint=False); P=[]
    for y,rx,zf,zb in pr:
        c=(zf+zb)/2; rz=(zf-zb)/2; P.append(np.c_[rx*np.sin(a),np.full(n,y),c+rz*np.cos(a)])
    P=np.array(P); 
    if bump is not None: P=bump(P,a,pr[:,0])
    F=[]; 
    for j in range(m-1):
        for k in range(n):
            q=((a[k]+np.pi/n+np.pi)%(2*np.pi)-np.pi); y=(pr[j,0]+pr[j+1,0])/2
            if cut and cut(math.degrees(q),y): continue
            F.append((j*n+k,j*n+(k+1)%n,(j+1)*n+(k+1)%n,(j+1)*n+k))
    P=P.reshape(-1,3); P=rotx(P,tilt) if tilt else P; P=P+np.array(ofs); P=fit(s,P) if dofit else P
    u=np.unique(F); mp=np.full(len(P),-1); mp[u]=np.arange(len(u)); o=s.add(P[u],mp[np.array(F)],i,smooth=sm,**mk)
    md=o.modifiers.new('t','SOLIDIFY'); md.thickness=th; md.offset=1
    if sub: md=o.modifiers.new('s','SUBSURF'); md.render_levels=sub
    return o
def dome(y0,rx=.80,zf=.30,zb=-1.86,top=1.2,n=9,pw=.5):
    """kafatası üstünü saran kubbe profili"""
    o=[]; c=(zf+zb)/2; rz=(zf-zb)/2
    for t in np.linspace(0,1,n): k=max(.02,(1-t**2)**pw); o.append((y0+(top-y0)*t,rx*k,c+rz*k,c-rz*k))
    return o
def tube(s,pts,r,i,m=20,n=10,dofit=True,flat=1,**k):
    c=spline(pts,m); T=np.gradient(c,axis=0); T/=np.linalg.norm(T,axis=1,keepdims=True); up=np.array([.13,.2,.97]); A=np.cross(T,up); A/=np.linalg.norm(A,axis=1,keepdims=True); B=np.cross(T,A); r=np.interp(np.linspace(0,1,m),np.linspace(0,1,len(np.atleast_1d(r))),np.atleast_1d(r)); a=np.linspace(0,2*np.pi,n,endpoint=False)
    P=(c[:,None]+r[:,None,None]*(np.cos(a)[None,:,None]*A[:,None]+flat*np.sin(a)[None,:,None]*B[:,None])).reshape(-1,3); F=[(j*n+q,j*n+(q+1)%n,(j+1)*n+(q+1)%n,(j+1)*n+q) for j in range(m-1) for q in range(n)]+[tuple(range(n))[::-1],tuple(range((m-1)*n,m*n))]
    return s.add(fit(s,P) if dofit else P,F if False else [f for f in F],i,**k)
def ring(s,y,rx,zf,zb,r,i,tilt=0,rr=0,**k):
    a=np.linspace(0,2*np.pi,49); c=(zf+zb)/2; P=np.c_[rx*np.sin(a),y+rr*np.sin(a),c+(zf-zb)/2*np.cos(a)]; P=rotx(P,tilt) if tilt else P; return tube(s,P,r,i,m=60,**k)
def ball(s,c,r,i,**k):
    n1,n2=10,16; th=np.linspace(0,np.pi,n1+1); ph=np.linspace(0,2*np.pi,n2,endpoint=False); P=np.array([[c[0]+r[0]*np.sin(t)*np.cos(q),c[1]+r[1]*np.cos(t),c[2]+r[2]*np.sin(t)*np.sin(q)] for t in th for q in ph]); return s.add(P,[(a*n2+b,(a+1)*n2+b,(a+1)*n2+(b+1)%n2,a*n2+(b+1)%n2) for a in range(n1) for b in range(n2)],i,**k)
def plate(s,pts,i,th=.04,**k):
    """düz çokgen levha"""
    P=np.array(pts,float); o=s.add(fit(s,P),[list(range(len(P)))],i,smooth=False,**k); md=o.modifiers.new('t','SOLIDIFY'); md.thickness=th; md.offset=0; return o
def crest(s,path,col,L=.35,n=6000,w=.05,dirv=None):
    """at kılı sorguç"""
    i=s.id(col,contrast=1.3); c=fit(s,spline(path,40)); T=np.gradient(c,axis=0); T/=np.linalg.norm(T,axis=1,keepdims=True); N=np.cross(np.array([1,0,0.]),T) if abs(T[:,0]).mean()<.5 else np.cross(T,np.array([0,0,1.])); N/=np.linalg.norm(N,axis=1,keepdims=True); N*=np.sign((N*(c-np.array([0,.0,-.65]))).sum(1,keepdims=True)); u=s.h.rng.random(n)*39; j=u.astype(int); q=c[j]+(c[np.minimum(j+1,39)]-c[j])*(u-j)[:,None]
    sd=T*0+np.cross(T,N); q=q+sd[j]*s.h.rng.normal(0,w,(n,1)); d=N[j]+s.h.rng.normal(0,.05,(n,3)); LL=L*(1+.12*np.sin(u*1.7))*s.h.rng.uniform(.85,1.05,n); k=np.linspace(0,1,6); s.strands(q[:,None]+d[:,None]*(LL[:,None]*k[None])[...,None],i,.013,tip=.7)
# ---------- giysi
def cloth(s,col,neck=-1.22,v=0,off=.05,open_=None,con=1,**k):
    """omuz/göğüs kumaşı: gövde yüzeyinin biraz dışı"""
    i=s.id(col,contrast=con); s.cl=i; h=s.h; C=np.array([R[f].mean(0) for f in HF]); x=np.abs(C[:,0]); z=C[:,2]
    lim=np.where(z>-.5,neck-.14*smooth(-.5,.1,z)-(v*smooth(.5,0,x) if v else 0),neck+.05)
    F=[f for f,c,l in zip(HF,C,lim) if c[1]<l]; u=np.unique([a for f in F for a in f]); mp=np.full(len(h.V),-1); mp[u]=np.arange(len(u)); o=s.add(h.V[u]+h.vn[u]*off,[[mp[a] for a in f] for f in F],i,**{'spec':.1,'rough':.8,**k}); md=o.modifiers.new('t','SOLIDIFY'); md.thickness=.05; md=o.modifiers.new('s','SUBSURF'); md.render_levels=1; return i
def lapel(s,col,r=.075,deep=1.0,alb=.55):
    i=s.id(col); 
    for sg in (1,-1): tube(s,[(sg*.42,-1.06,-1.15),(sg*.60,-1.20,-.62),(sg*.44,-1.42,-.12),(sg*.16,-1.62,.14),(-sg*.12,-1.95,.28)],r,i,flat=1.7,dofit=False,alb=alb,spec=.1)
def collar(s,col,y0=-1.35,y1=-.95,rx=.56,zf=.02,zb=-1.32,gap=28,flare=.07,th=.05,**k):
    i=s.id(col); shell(s,[(y0,rx,zf,zb),(y1,rx+flare,zf+flare,zb-flare)],i,cut=lambda a,y:abs(a)<gap,th=th,dofit=False,spec=.1,**k); return i
def mail(s,y=-.98,hood=False,face=58,col='#8a929c'):
    """zincir örgü: iki tonlu halka deseni"""
    a=s.id(col,warm=.3); b=s.id('#4a505a',warm=.3)
    def two(prof,cut,n=64,m=None):
        for i,par in ((a,0),(b,1)): shell(s,prof,i,cut=lambda q,y,par=par:(cut and cut(q,y)) or ((int((q+180)//(360/n))+int(math.floor(y/.075)))&1)==par,n=n,m=m,th=.03,sub=0,metal=.4,alb=.7,rough=.35)
    if hood: two([(-1.75,1.5,.75,-1.9),(-1.45,1.0,.35,-1.75),(-1.1,.74,.22,-1.6),(-.7,.80,.40,-1.62),(0,.86,.36,-1.85),(.5,.84,.32,-1.9),(.85,.70,.1,-1.75),(1.1,.40,-.2,-1.3),(1.19,.03,-.6,-.7)],lambda q,y:(abs(q)<np.interp(y,[-.98,-.80,-.3,.3,.52,.6],[0,face*.75,face,face*.92,face*.55,0])) ,m=46)
    else: two([(-1.85,1.7,.8,-1.9),(-1.45,1.05,.35,-1.75),(-1.15,.66,.12,-1.5),(y,.60,.06,-1.42)],None,m=16)
def armor(s,col='#8a929c',trim=None):
    i=s.id(col,warm=.4,contrast=1.2); cl=cloth(s,'#3a3430',neck=-1.15); shell(s,[(-1.95,1.45,.72,-1.75),(-1.62,1.1,.5,-1.6),(-1.36,.80,.26,-1.5),(-1.2,.66,.14,-1.42)],i,dofit=False,metal=.7,alb=.7,rough=.3,th=.06)
    if trim: ring(s,-1.2,.68,.16,-1.44,.04,s.id(trim),dofit=False,metal=.7,alb=.7,rough=.3)
    for sg in (1,-1): ball(s,(sg*1.32,-1.72,-.62),(.52,.40,.6),i,metal=.7,alb=.7,rough=.3)

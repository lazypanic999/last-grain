from rec import *
M_=dict(metal=.75,alb=.72,rough=.3)
# ---------- ortak giysi ve başlıklar
def gi(c,l=None,v=.35): return lambda s:(cloth(s,c,v=v),lapel(s,l or c))
def kabuto(lac,gold='#d8a83a',horn=None,lace='#8a1a1a',mane=None,flare=1):
    def f(s):
        i=s.id(lac,contrast=1.25); g=s.id(gold,warm=1,contrast=1.25); l=s.id(lace); d=dict(metal=.4,alb=.55,rough=.25)
        rib=lambda P,a,y:P*np.r_[1,1,1]+np.stack([np.sin(a)*np.abs(np.sin(a*8))**6*.045]*len(P))[...,None]*[1,0,0]+np.stack([np.cos(a)*np.abs(np.sin(a*8))**6*.045]*len(P))[...,None]*[0,0,1]
        shell(s,dome(.40,.86,.42,-1.92,1.26),i,th=.05,bump=rib,n=96,**d)
        shell(s,[(.44,.88,.46,-1.9),(.38,.92,.62,-1.9),(.30,.94,.74,-1.9)],i,cut=lambda a,y:abs(a)>72,th=.03,**d)          # siperlik
        for k in range(5):   # shikoro katları
            y=.40-k*.20; r=.90+k*.085; shell(s,[(y,r,.30,-1.95-k*.05),(y-.17,r+.07,.36,-2.05-k*.05)],l if k%2 else i,cut=lambda a,y:abs(a)<66+0*k,th=.035,**d)
        for sg in (1,-1):   # fukigaeshi
            plate(s,[(sg*.84,.42,.16),(sg*1.04,.45,.22),(sg*1.05,.14,.24),(sg*.86,.08,.14)],g,**d)
        tube(s,[(-.60,.42,.60),(0,.47,.78),(.60,.42,.60)],.025,g,**M_)
        if horn=='kuwagata':
            for sg in (1,-1): tube(s,[(sg*.06,.50,.62),(sg*.26,.80,.70),(sg*.46,1.15,.62),(sg*.50,1.52,.52),(sg*.38,1.66,.5)],[.05,.075,.085,.07,.02],g,flat=.4,**M_)
        if horn=='antler' or horn=='bigantler':
            bc=g if horn=='antler' else s.id('#4a3426',contrast=1.2); q=1.25 if horn!='antler' else 1
            for sg in (1,-1):
                f_=lambda *p:[(sg*(x*q if y>.6 else x),.55+(y-.55)*q,z) for x,y,z in p]
                tube(s,f_((.30,.55,.50),(.55,.95,.55),(.62,1.35,.45),(.80,1.72,.40)),[.085,.075,.06,.02],bc); tube(s,f_((.56,.98,.55),(.82,1.10,.62),(.98,1.36,.6)),[.06,.05,.015],bc); tube(s,f_((.62,1.32,.46),(.44,1.52,.5),(.42,1.72,.5)),[.05,.04,.015],bc)
        if horn=='horns':
            for sg in (1,-1): tube(s,[(sg*.30,.62,.42),(sg*.62,.86,.42),(sg*.80,1.2,.36),(sg*.74,1.5,.3)],[.10,.09,.06,.015],g,**M_)
        if horn=='disc': ball(s,s.h.on([[0,.62,.3]],.25)[0]+[0,.3,.05],(.22,.22,.03),g,**M_)
        if mane:
            c=s.id(mane,contrast=1.15); q,r,n,_=s.h.sample(7000,lambda r:r[:,1]>.45); q=q+n*.16; s.strands(frame(s.h.grow(q,n,1.75,lambda P,t:np.c_[np.sign(P[:,0])*(.5+smooth(-.9,-.1,P[:,2])*smooth(.9,.5,np.abs(P[:,0]))),np.full(len(P),-1.),np.full(len(P),-.4)],k=16,lift=.25,hug=.22,clump=.35,grav=.5),.78),c,.014)
        for sg in (1,-1): tube(s,[(sg*.80,.2,-.1),(sg*.62,-.6,.0),(sg*.25,-1.08,.12),(0,-1.18,.16)],.035,s.id('#e8dcc0' if lac!='#e8e0d0' else '#a02020'))
        gi('#2a2430')(s); 
        for sg in (1,-1): ball(s,(sg*1.30,-1.70,-.62),(.5,.42,.6),i,**d)
    return f
def cowl(col,inner=None):   # keşiş başlığı
    def f(s):
        i=s.id(col); fo=lambda P,a,y:P+np.sin(a*9+y[:,None]*5)[...,None]*.012
        shell(s,[(-1.9,1.35,.62,-1.8),(-1.5,1.0,.42,-1.72),(-1.15,.80,.32,-1.66),(-.7,.86,.40,-1.75),(-.1,.92,.40,-1.95),(.45,.90,.40,-1.98),(.85,.74,.20,-1.8),(1.1,.46,-.1,-1.4),(1.22,.03,-.6,-.75)],i,cut=lambda q,y:abs(q)<np.interp(y,[-.92,-.7,-.3,.3,.48,.55],[0,44,58,56,44,0]),bump=fo,spec=.05,rough=.9,th=.07)
    return f
def turban(col,cap='#a02420',big=1,plume=None):
    def f(s):
        c=s.id(cap); shell(s,dome(.55,.74,.2,-1.7,1.15+.42*big),c,spec=.1); i=s.id(col); j=s.id(col,gain=1.15)
        for k,(y,r,t,rr) in enumerate([(.52,.86,-8,.05),(.62,.95,6,-.09),(.74,1.0,-4,.11),(.88,.98,8,-.10),(1.02,.86,-3,.08),(.70,.98,14,.02)][:4+int(2*big)]): ring(s,y,r*(.92+.08*big),.36*big+.02+(r-.86)*.5,-1.90-(r-.86)*.5,.15*(.8+.2*big),i if k%2 else j,tilt=t,rr=rr,spec=.05,rough=.9)
        if plume: tube(s,[(.28,.95,.5),(.36,1.35,.5),(.30,1.75,.35)],[.05,.09,.01],s.id(plume),flat=.3); ball(s,fit(s,[(.28,.92,.52)])[0],(.09,.09,.06),s.id('#e0b040'),**M_)
    return f
def bork(col='#e8e2d4',gold='#d8a83a'):
    def f(s):
        i=s.id(col); g=s.id(gold); shell(s,[(.44,.82,.36,-1.86),(.75,.80,.32,-1.8),(1.2,.74,.18,-1.75),(1.55,.66,-.05,-1.75),(1.72,.45,-.3,-1.7),(1.76,.05,-.9,-1.0)],i,spec=.05,rough=.9)
        tube(s,[(.0,1.6,-1.0),(.1,1.72,-1.6),(.15,1.2,-2.1),(.15,.3,-2.2),(.12,-.6,-2.1)],[.45,.5,.48,.42,.34],i,flat=.35,spec=.05); ring(s,.46,.86,.42,-1.92,.07,g,**M_); tube(s,[(0,.45,.42),(0,.95,.42)],[.10,.06],g,**M_)
    return f
def furhat(col='#5a3a22',top='#8a2a22',spike=1):
    def f(s):
        t=s.id(top); shell(s,dome(.5,.76,.22,-1.75,1.28+.12*spike),t,spec=.1)
        if spike: ball(s,fit(s,[(0,1.44,-.65)])[0],(.08,.12,.08),s.id('#d8a83a'),**M_)
        i=s.id(col,contrast=1.3); a=s.h.rng.random(9000)*2*np.pi; y=s.h.rng.uniform(.40,.70,9000); N_=np.c_[np.sin(a),y*0,np.cos(a)]; q=fit(s,np.c_[.82*np.sin(a),y,-.75+1.13*np.cos(a)]); d=N_+np.c_[a*0,s.h.rng.uniform(-.7,.5,9000),a*0]; s.strands(q[:,None]+d[:,None]*(np.linspace(0,1,5)[None,:,None])*.17,i,.013)
    return f
def fringe(s,c,col): pass
def hat3(col,trim=None,feather=None,cockade=None):   # üç köşeli
    def f(s):
        i=s.id(col); shell(s,dome(.46,.80,.30,-1.84,1.22,pw=.35),i,spec=.08,rough=.9)
        def up(P,a,y):
            t=(y-y.min())/(y.max()-y.min()); w=np.maximum(0,np.cos(1.5*(a-math.pi/3*2*0)-math.pi/2*0)); k=np.abs(np.cos(1.5*(a)))  # köşeler: 0,120,240
            P=P.copy(); lift=(1-k)*.0; r=P-np.array([0,0,-.75]); e=t[:,None]; cr=k**1.3; P[...,0]=r[...,0]*(1-(1-cr)*e*.36); P[...,2]=r[...,2]*(1-(1-cr)*e*.34)-.75; P[...,1]=.46+e*(.10*cr+.62*(1-cr)); return P
        shell(s,[(.46,.84,.40,-1.9),(.50,1.10,.72,-2.2),(.55,1.42,1.04,-2.55)],i,bump=up,m=12,n=96,th=.05,spec=.08,rough=.9)
        if trim:
            a=np.linspace(0,2*np.pi,97); y=np.array([.55]); P0=np.c_[1.42*np.sin(a),a*0+.55,-.755+1.795*np.cos(a)][None]; tm=np.array([.46,.55]); PP=up(np.concatenate([P0,P0]),a,tm)[1]; tube(s,PP,.035,s.id(trim),m=140,**M_)
        if feather: j=s.id(feather); s.strands(fit(s,(p:=bundle(s.h.rng,[(.55,.9,-.1),(.75,1.25,-.5),(.72,1.45,-1.1),(.6,1.3,-1.7)],.16,.05,n=1500)).reshape(-1,3)).reshape(p.shape),j)
    return f
def coat(col,lap=None,cravat=None,gap=34):
    def f(s):
        cloth(s,col,v=.1); collar(s,lap or col,-1.45,-.98,.60,.06,-1.4,gap=gap,flare=.12)
        if cravat:
            i=s.id(cravat); shell(s,[(-1.35,.56,.10,-1.2),(-1.02,.57,.08,-1.25)],i,dofit=False,spec=.1); 
            for k in range(3): ball(s,(0+.05*(k%2),-1.30-.13*k,.16+.05*k),(.17+.02*k,.09,.09),i,spec=.1)
    return f
def bascinet(col='#9aa2ac',crown=None,plume=None,avent='#8a929c'):
    def f(s):
        mail(s,hood=True,face=56,col=avent); i=s.id(col,warm=.3,contrast=1.3)
        shell(s,[(.10,.90,.34,-1.98),(.5,.89,.36,-1.98),(.8,.78,.22,-1.85),(1.1,.52,-.15,-1.55),(1.35,.22,-.65,-1.25),(1.46,.02,-.9,-1.0)],i,cut=lambda a,y:abs(a)<np.interp(y,[.1,.36,.5,.54],[66,58,40,0]),**M_)
        shell(s,[(.10,.90,.34,-1.98),(-.3,.90,.34,-1.98),(-.75,.84,.36,-1.86)],i,cut=lambda a,y:abs(a)<np.interp(y,[-.75,.1],[74,66]),**M_)
        shell(s,[(.62,.86,.42,-1.7),(.86,.84,.72,-1.6),(1.12,.70,.86,-1.5),(1.34,.42,.62,-1.4)],i,cut=lambda a,y:abs(a)>62,th=.04,**M_)   # kaldırılmış siperlik
        for sg in (1,-1): ball(s,fit(s,[(sg*.92,.42,-.55)])[0],(.07,.10,.10),s.id('#c8a040'),**M_)
        if crown: g=s.id(crown); ring(s,.62,.92,.44,-2.0,.05,g,**M_); [plate(s,[(1.0*math.sin(t)*.93-.09*math.cos(t),.62,-.78+1.24*math.cos(t)+.09*math.sin(t)),(.93*math.sin(t),1.0,-.78+1.24*math.cos(t)),(1.0*math.sin(t)*.93+.09*math.cos(t),.62,-.78+1.24*math.cos(t)-.09*math.sin(t))],g,**M_) for t in np.radians(np.arange(-150,181,30))]
    return f
def coif(col='#8a929c'): return lambda s:mail(s,hood=True,face=60,col=col)
def nasalh(col='#a0a6ae',trim='#c89a3a',nose=0,avent=False):
    def f(s):
        i=s.id(col,warm=.4,contrast=1.3); g=s.id(trim); 
        if avent: mail(s,hood=True,face=62); cloth(s,'#5a2a26',neck=-1.4)
        shell(s,[(.40,.86,.38,-1.92),(.7,.82,.28,-1.85),(1.0,.62,-.02,-1.55),(1.28,.30,-.42,-1.1),(1.46,.02,-.72,-.78)],i,**M_); ring(s,.42,.88,.42,-1.95,.05,g,**M_)
        tube(s,[(0,.44,.44),(0,.9,.18),(0,1.44,-.72),(0,1.0,-1.62)],.04,g,**M_)
        if nose: plate(s,[(-.07,.46,.44),(.07,.46,.44),(.10,-.28,.66),(-.10,-.28,.66)],i,th=.03,**M_)
    return f
def corinth(col='#b8863a',plume='#a01a1e',L=.42,trans=False):
    def f(s):
        i=s.id(col,warm=.6,contrast=1.3); 
        def cut(a,y): return (abs(abs(a)-21)<11 and -.10<y<.10) or (abs(a)<4+0*y and y<-.28)
        shell(s,[(-.75,.66,.62,-1.35),(-.35,.80,.62,-1.65),(0,.88,.54,-1.85),(.35,.90,.46,-1.92),(.75,.78,.22,-1.78),(1.05,.52,-.12,-1.45),(1.24,.03,-.62,-.72)],i,cut=lambda a,y:cut(a,y) or (y<-.1 and abs(a)>75),tilt=-52,ofs=(0,.42,-.02),th=.05,n=96,m=44,**M_)
        shell(s,[(.45,.84,.30,-1.86),(-.1,.88,.2,-1.9),(-.7,.80,0,-1.8)],i,cut=lambda a,y:abs(a)<105,**M_)
        if plume: crest(s,[(0,1.32,.55),(0,1.58,.0),(0,1.55,-.7),(0,1.2,-1.5),(0,.4,-2.0)] if not trans else [(-1.0,.9,-.6),(-.6,1.42,-.6),(0,1.6,-.6),(.6,1.42,-.6),(1.0,.9,-.6)],plume,L=L,w=.06)
    return f
def band(col,y=.52,w=.07,g=False,tilt=0,r=.06): return lambda s:shell(s,[(y-w,.83+r,.35+r,-1.92-r),(y+w,.82+r,.33+r,-1.90-r)],s.id(col),th=.05,tilt=tilt,**(M_ if g else dict(spec=.1)))
def crownr(col='#d8a83a',pts=1,y=.60):
    def f(s):
        g=s.id(col,contrast=1.2); shell(s,[(y-.09,.86,.38,-1.92),(y+.09,.87,.38,-1.93)],g,**M_)
        for t in np.radians(np.arange(-180,180,30)): c=np.array([.87*math.sin(t),y+.05,-.77+1.15*math.cos(t)]); e=np.array([math.cos(t),0,-math.sin(t)])*.12; plate(s,[c-e,c+[0,.30 if pts else .16,0],c+e],g,**M_)
    return f
def laurel(col='#d8a83a'):
    def f(s):
        g=s.id(col,contrast=1.3); ring(s,.56,.85,.38,-1.92,.03,g)
        for sg in (1,-1):
            for k in range(11):
                t=sg*(.12+k*.24); c=np.array([.86*math.sin(t),.56,-.77+1.17*math.cos(t)]); e=np.array([math.cos(t),0,-math.sin(t)])*sg
                for u in (.12,-.10): plate(s,[c,c+e*(-.10)+[0,u,0],c+e*(-.26)+[0,u*1.4,0],c+e*(-.12)+[0,u*.2,0]],g,**M_)
    return f
def patch(sd=1,col='#14100e'):   # göz bandı; sd=1 ekranda parlak taraf
    def f(s):
        i=s.id(col); e=s.h.el if sd>0 else s.h.er; q,r,n,_=s.h.sample(1,lambda r:(np.hypot(r[:,0]-sd*.31,r[:,1])<.04)&(r[:,2]>0)); c=np.array([e[0],e[1]-.01,e[2]+.24]); ball(s,c,(.19,.15,.07),i,spec=.2); tube(s,[(sd*.42,.08,.26),(sd*.80,.30,-.4)],.022,i); tube(s,[(sd*.14,.10,.36),(-sd*.2,.42,.33),(-sd*.62,.62,.0),(-sd*.84,.6,-.6)],.022,i)
    return f
def scar(p0,p1,w=.022,col=None): return lambda r:_seg(r,p0,p1)<w
def _seg(r,a,b):
    a=np.array(a);b=np.array(b); p=r[:,:2]; t=np.clip(((p-a)@(b-a))/((b-a)@(b-a)),0,1); d=np.linalg.norm(p-(a+t[:,None]*(b-a)),axis=1); return np.where(r[:,2]>-.35,d,9)
kohl=(lambda r:(np.hypot((np.abs(r[:,0])-.31)*.62,r[:,1]*1.35)<.115)&(r[:,2]>0)|((np.abs(r[:,0])>.42)&(np.abs(r[:,0])<.66)&(np.abs(r[:,1]+.0)<.032)&(r[:,2]>-.3)),'#1a1216')
def ruff(col='#e8e2d4'):
    def f(s):
        i=s.id(col); w=lambda P,a,y:P+np.stack([np.sin(a*16)*.055]*len(P))[...,None]*[0,1,0]
        for k in range(2): shell(s,[(-1.20-.1*k,.56,.05,-1.3),(-1.16-.1*k,1.05,.62,-1.75)],i,bump=w,n=128,m=6,th=.03,dofit=False,spec=.1)
    return f
# ---------------- YUNAN
CH=lambda c:C(c,v=.15)
reg('aischylos',dict(race=CAU,age=.55,skin='#c89068',hair='#6a5a4c',eye='#4a3a2a',mus=1.6,hl=dict(rec=1.4,low=-.12),t=N(greek=.4,deep=.4,bags=.4)),H('curly','#6a5a4c',L=.2),B('curly','#6a5a4c',l=1.5),CH('#8c3223'))
reg('dienekes',dict(race=CAU,skin='#b87e54',hair='#1e1410',eye='#4a3a28',mus=1.9,H=3.6,cy=.42,t=N(greek=.5,jaw=.4,hollow=.4)),corinth('#b8863a','#b01a1e'),H('long','#1e1410',L=1.1,cl=.8),B('chinstrap','#1e1410'),CH('#b12a23'))
reg('leonidas',dict(race=CAU,age=.35,skin='#b47a50',hair='#3a2a20',eye='#5a6a5a',mus=2,H=3.6,cy=.42,t=N(greek=.4,jaw=.6,square=.5,bones=.5)),corinth('#a8782e','#8a1418',L=.4,trans=True),H('long','#3a2a20',L=1.2,cl=.9),B('chinstrap','#4a382c',l=1.9),CH('#8a1a1a'))
reg('iphikrates',dict(race=CAU,skin='#c08a5e',hair='#5a3a20',eye='#5a6a48',mus=1.5,t=N(greek=.5,thin=.4,hollow=.4)),lambda s:shell(s,[(.42,.92,.46,-1.98),(.5,.86,.36,-1.9),(.95,.62,0,-1.5),(1.32,.26,-.4,-1.0),(1.46,.02,-.68,-.74)],s.id('#a87a34',contrast=1.3),**M_),B('short','#5a3a20'),CH('#6a7a3a'))
reg('alexander',dict(race=CAU,skin='#dcA27a',hair='#c08a3c',eye='#6a7a8a',mus=1.5,wt=.9,gaze=(.36,.10,1),t=N(greek=.5,eyebig=.35,round=.2,lipf=.2,deep=.3,frown=-.25)),H('curly','#c08a3c',L=.55),CH('#5a2a7a'))
reg('xenophon',dict(race=CAU,age=.35,skin='#c08a60',hair='#5a4030',eye='#4a4a3a',mus=1.3,t=N(greek=.5,oval=.3)),H('curly','#5a4030',L=.2),band('#e8e0d0',.56,.05,r=.03),B('curly','#5a4030',l=.9),CH('#d8c8a0'))
reg('dioxippos',dict(race=CAU,skin='#c08456',hair='#3a2416',eye='#4a3a2a',mus=2,wt=1.1,t=N(greek=.4,square=.5,jaw=.6,neck=1,ncrook=.7)),H('curly','#3a2416',L=.16))
reg('koragos',dict(race=CAU,skin='#c88e64',hair='#8a5a2c',eye='#6a8a8a',mus=1.9,H=3.2,cy=.2,t=N(jaw=.4,nbig=.3,bones=.4)),lambda s:(shell(s,[(.40,.90,.42,-1.95),(.7,.88,.36,-1.9),(1.0,.74,.24,-1.6),(1.3,.5,.22,-1.1),(1.5,.28,.24,-.5),(1.56,.05,.16,-.12)],s.id('#8a7a3a',contrast=1.3),**M_),shell(s,[(.40,.88,.32,-1.9),(-.3,.86,.3,-1.85),(-.75,.7,.36,-1.7)],s.id('#8a7a3a',contrast=1.3),cut=lambda a,y:not(56<abs(a)<100),**M_)),B('full','#8a5a2c',l=.4),CH('#5a2a7a'))
# ---------------- MISIR
EG=dict(race={'african':.45,'caucasian':.55},hair='#120c0c',eye='#2a1a10',paint=[kohl],brow={'w':.7,'c':'#120c0c'},stubble=0)
def collarE(a='#1e6a8a',b='#d8a83a',c='#a83a22'):
    def f(s):
        for k,(y,r,zf,zb) in enumerate([(-1.20,.62,.10,-1.42),(-1.31,.80,.26,-1.55),(-1.42,1.0,.42,-1.66),(-1.52,1.2,.56,-1.76)]): ring(s,y,r,zf,zb,.075,s.id([b,a,c,b][k]),dofit=False,flat=.8)
    return f
EWIG=lambda c='#140e10':H('wig',c,L=1.15)
reg('ahmose',dict(EG,skin='#a0623c',mus=1.7,t=N(hollow=.3,lipf=.3)),EWIG(),band('#d8a83a',.62,.05,True),collarE())
reg('weni',dict(EG,skin='#94553a',age=.45,mus=1.6,t=N(bags=.4,lipf=.3,cheeks=.2)),EWIG('#1c1414'),B('goatee','#1c1414',l=.8,m=0),collarE('#2a7a5a'))
reg('amenemheb',dict(EG,skin='#9a5c38',shaved=1,mus=2,t=N(jaw=.4,lipf=.3,nwide=.2)),collarE('#a83a22','#d8a83a','#1e6a8a'))
reg('piye',dict(EG,race=AFR,skin='#54301e',shaved=1,mus=1.7,t=N(round=.4,lipf=.3,neck=.5)),lambda s:kush(s),collarE('#d8a83a','#d8a83a','#2a5a8a'))
reg('menna',dict(EG,skin='#a86a42',mus=1.5,t=N(wideeye=.5,frown=-.4,thin=.2)),EWIG(),band('#e8e0d0',.62,.06),collarE())
reg('ramses',dict(EG,skin='#ac7046',mus=1.5,age=.15,H=3.25,cy=.24,t=N(hump=1.0,convex=.8,ndown=.5,nlong=.5,nnarrow=.4,thin=.4,jaw=.2,lipt=.3,narrow=.2)),lambda s:khep(s),collarE())
def cobra(s,x=0): g=s.id('#e0b040'); tube(s,[(x,.50,.44),(x,.62,.62),(x,.78,.56),(x,.90,.62)],[.05,.075,.09,.04],g,flat=.6,**M_)
def kush(s):
    i=s.id('#c8a048',contrast=1.2); shell(s,dome(.44,.80,.30,-1.86,1.16),i,cut=None,**{**M_,'metal':.4}); shell(s,[(.44,.82,.34,-1.9),(.58,.82,.32,-1.9)],s.id('#e0b040'),**M_); cobra(s,.09); cobra(s,-.09)
def khep(s):
    i=s.id('#2a5ab0',contrast=1.3); shell(s,[(.42,.82,.36,-1.86),(.75,.98,.22,-1.95),(1.1,1.02,-.05,-2.15),(1.4,.78,-.35,-2.25),(1.62,.36,-.8,-2.1),(1.7,.03,-1.4,-1.5)],i,spec=.4,rough=.35); ring(s,.44,.85,.40,-1.9,.05,s.id('#e0b040'),**M_); shell(s,[(.44,.86,.1,-1.9),(-.35,.84,.1,-1.85)],i,cut=lambda a,y:abs(a)<118); cobra(s)
    g=s.id('#e0b040')
    for t in np.radians(np.arange(-80,81,20)):
        for k,(y,r,zf,zb) in enumerate([(.72,.985,.25,-1.95),(1.0,1.03,.05,-2.08),(1.26,.93,-.18,-2.2)]): u=t+k%2*.17; ball(s,fit(s,[(r*math.sin(u),y,(zf+zb)/2+(zf-zb)/2*math.cos(u))])[0],(.045,.045,.045),g)
# ---------------- KUZEY
def fur(col='#5a4634',n=9000): 
    def f(s):
        i=s.id(col,contrast=1.3); q,r,nn,_=s.h.sample(n,lambda r:(r[:,1]<-1.18-.2*smooth(-.5,.2,r[:,2]))&(r[:,1]>-2.2)); s.strands(s.h.grow(q+nn*.05,nn,.26,lambda P,t:np.c_[P[:,0]*.8,P[:,0]*0-.9,P[:,0]*0+.2],k=6,lift=1.0,clump=.8),i,.014)
    return f
reg('thormod',dict(race=CAU,skin='#d8a484',hair='#1c1412',eye='#5a7a8a',mus=1.6,t=N(thin=.3,hollow=.4,nlong=.3)),H('wild','#1c1412',L=.5),B('full','#1c1412',l=.5),fur())
reg('egil',dict(race=CAU,age=.45,skin='#cc9474',hair='#5c5650',eye='#1c1612',mus=2,wt=1.3,shaved=1,yaw=22,t=N(square=.8,wide=.6,jaw=.9,nbig=.8,nwide=.6,jbones=.6,browf=1,frown=.5,neck=1.2),brow={'w':1.9,'dy':.09,'sd':1,'c':'#2a221e'}),B('full','#6a625a',l=1.2,cheek=.05),fur('#4a4a4e'))
reg('harold',dict(race=CAU,skin='#dca684',hair='#a86a30',eye='#5a7a90',mus=1.6,t=N(rect=.4,jaw=.4)),nasalh(nose=0,avent=True),B('longst','#a86a30'))
reg('gunnar',dict(race=CAU,skin='#e0aa88',hair='#e0b860',eye='#4a86b8',mus=1.7,t=N(nup=.5,jaw=.3,chin=.3),brow={'c':'#b08a44'}),H('long','#e0b860',L=1.3,cl=.5),B('stub','#c89a50'),fur('#6a5030'))
reg('freydis',dict(FEM,race=CAU,skin='#e4b294',hair='#b0522a',eye='#5a8a70',t=N(jaw=.3,bones=.5)),H('long','#b0522a',L=1.6,cl=.6),lambda s:warp(s),fur('#6a5a4a'))
def warp(s):pass
reg('hardrada',dict(race=CAU,age=.25,skin='#dca888',hair='#d0a050',eye='#5a88a8',mus=1.8,wt=1.1,H=3.0,cy=.1,t=N(rect=.5,jaw=.4,nlong=.4),brow={'w':1.1,'dy':.09,'sd':1,'c':'#a07a3a'}),nasalh('#b0a890','#e0b040',avent=False),H('long','#d0a050',L=1.1),B('short','#d0a050',mst='longst'),fur('#7a1a1a',3000),C('#7a1a1a'))
reg('ljot',dict(race=CAU,skin='#ecd6ca',hair='#e8e4da',eye='#a8b8c4',mus=2,wt=1.1,t=N(hollow=.7,bones=.7,deep=.5,jaw=.6),brow={'c':'#c8c0b4'},paint=[(scar((.42,.38),(.50,-.42)),'#b07a70')]),H('long','#e8e4da',L=1.2,cl=.8),B('stub','#d8d0c4'),fur('#8a8478'))
# ---------------- JAPONYA
JP=dict(race=ASI,eye='#1c1210',hair='#0e0a0c')
knot=dict(knot=(0,1.18,-1.35))
def chon(c='#0e0a0c',**k): return H('tied',c,knot=(0,.95,-1.75),tails=[[(0,.95,-1.75),(0,1.30,-1.75),(0,1.42,-1.35),(0,1.36,-.95)]],tr=(.12,.09),**k)
def pony(c='#0e0a0c'): return H('tied',c,knot=(0,.9,-1.75),tails=[[(0,.9,-1.75),(.1,1.25,-2.0),(.3,.9,-2.35),(.55,.2,-2.3),(.75,-.6,-2.0)]],tr=(.17,.05))
reg('yukimura',dict(JP,skin='#dca67e',mus=1.6,H=3.45,cy=.32,t=N(jaw=.3,bones=.4,chin=.2)),kabuto('#a81c1c',horn='antler',lace='#d8a83a'),B('goatee','#0e0a0c',l=.6))
reg('musashi',dict(JP,age=.4,skin='#c08a62',mus=1.7,wt=.6,hl=dict(rec=.6),t=N(hollow=.8,bones=1,nlong=.5,deep=.4,thin=.5,wideeye=.35)),H('wild','#16100f',L=.75),B('wisp','#16100f',l=1.1),gi('#3a2a26','#5a4438'))
reg('tomoe',dict(JP,**{**FEM,'brow':{'w':.6,'c':'#0e0a0c'}},skin='#ecc6a8',t=N(oval=.4)),H('long','#0e0a0c',L=1.7,cl=.15),band('#e8e0d4',.50,.06),gi('#8a2430','#e8dcc8'))
reg('tadakatsu',dict(JP,age=.3,skin='#c8946a',mus=2,wt=1.2,H=3.6,cy=.40,t=N(square=.6,jaw=.7,browf=.6)),kabuto('#1c1a22',horn='bigantler',lace='#2e2a34',gold='#b8902e'),B('full','#120e0e',l=.5))
reg('kojiro',dict(JP,skin='#e6bc98',mus=1.3,wt=.8,t=N(oval=.4,thin=.2,eyup=.4)),pony(),gi('#8a3040','#e0c890'))
reg('kenshin',dict(JP,age=.2,skin='#d8a880',mus=1.4,wt=1.05,t=N(round=.3,hood=.4)),cowl('#e4e0d6'),B('wisp','#120e0e',l=.5),gi('#2a2a3a'))
reg('kumagai',dict(JP,age=.4,skin='#c08a60',mus=1.8,H=3.45,cy=.32,t=N(jaw=.5,bones=.5,hollow=.3)),kabuto('#2a3050',horn='kuwagata',lace='#3a5a8a'),B('full','#1a1414',l=.3))
reg('atsumori',dict(JP,skin='#f2dcc8',mus=.8,wt=.8,stubble=0,t=N(oval=.6,frown=-.5,round=.2),brow={'w':.5}),chon(),lambda s:gi('#c8b88a','#8a5a9a')(s))
reg('shingen',dict(JP,age=.4,skin='#c89468',mus=1.6,wt=1.5,H=3.5,cy=.30,t=N(round=.4,fat=.3,hood=.4,jaw=.4)),kabuto('#8a1a1a',horn='horns',lace='#8a1a1a',mane='#e8e2d6'),B('full','#181212',l=.35,mst='longst'))

from gear import *
# kısa hedef adları
N=lambda **k:{ {'hump':'nose/nose-hump-incr','convex':'nose/nose-curve-convex','concave':'nose/nose-curve-concave','ndown':'nose/nose-point-down','nup':'nose/nose-point-up','nwide':'nose/nose-scale-horiz-incr','nnarrow':'nose/nose-scale-horiz-decr','nbig':'nose/nose-volume-incr','nlong':'nose/nose-scale-vert-incr','ndeep':'nose/nose-scale-depth-incr','nflat':'nose/nose-scale-depth-decr','nflare':'nose/nose-flaring-incr','ncrook':'asym/asym-nose-1-l','greek':'nose/nose-greek-incr',
 'jaw':'chin/chin-width-incr','jawn':'chin/chin-width-decr','chin':'chin/chin-prominent-incr','chinw':'chin/chin-prominent-decr','cleft':'chin/chin-cleft-incr','jbones':'chin/chin-bones-incr','drop':'chin/chin-jaw-drop-incr','tall':'chin/chin-height-incr',
 'square':'head/head-square','rect':'head/head-rectangular','round':'head/head-round','oval':'head/head-oval','tri':'head/head-invertedtriangular','diamond':'head/head-diamond','fat':'head/head-fat-incr','thin':'head/head-fat-decr','wide':'head/head-scale-horiz-incr','narrow':'head/head-scale-horiz-decr','long':'head/head-scale-vert-incr','aged':'head/head-age-incr',
 'hollow':'cheek/?-cheek-volume-decr','cheeks':'cheek/?-cheek-volume-incr','bones':'cheek/?-cheek-bones-incr','inner':'cheek/?-cheek-inner-decr','bags':'eyes/?-eye-bag-incr','epi':'eyes/?-eye-epicanthus-in','eyebig':'eyes/?-eye-scale-incr','eyesm':'eyes/?-eye-scale-decr','eydown':'eyes/?-eye-corner2-down','eyup':'eyes/?-eye-corner2-up','deep':'eyes/?-eye-push1-in','lidf':'eyes/?-eye-eyefold-down','hood':'eyes/?-eye-height2-decr',
 'browf':'eyebrows/eyebrows-trans-forward','browd':'eyebrows/eyebrows-trans-down','browa':'eyebrows/eyebrows-angle-down','browu':'eyebrows/eyebrows-angle-up','lipf':'mouth/mouth-lowerlip-volume-incr','lipfu':'mouth/mouth-upperlip-volume-incr','lipt':'mouth/mouth-scale-vert-decr','mwide':'mouth/mouth-scale-horiz-incr','mnarrow':'mouth/mouth-scale-horiz-decr','mdown':'mouth/mouth-angles-down','laugh':'mouth/mouth-laugh-lines-in','neck':'neck/neck-scale-horiz-incr','dneck':'neck/neck-double-incr','fore':'forehead/forehead-scale-vert-incr','ears':'ears/?-ear-wing-incr','slit':'expression/units/caucasian/eye-@-slit','wideeye':'expression/units/caucasian/eye-@-opened-up','snarl':'expression/units/caucasian/nose-@-elevation','press':'expression/units/caucasian/mouth-compression','frown':'expression/units/caucasian/eyebrows-@-down'}[a]:v for a,v in k.items()}
CAU={'caucasian':1};ASI={'asian':1};AFR={'african':1};ME={'caucasian':.8,'african':.2};MON={'asian':.85,'caucasian':.15};TUR={'caucasian':.8,'asian':.2};MIX={'african':.6,'caucasian':.4}
FEM=dict(fem=.85,mus=1.1,stubble=0,brow={'w':.62})
P={}
def rec(name,**k):
    def d(f): P[name]=(k,f); return f
    return d
def H(st,col,**k): return lambda s:do_hair(s,st,col,**k)
def B(st,col,**k): return lambda s:do_beard(s,st,col,**k)
def seq(*fs): return lambda s:[f(s) for f in fs]
def C(col,**k): return lambda s:cloth(s,col,**k)
def reg(name,k,*fs): P[name]=(k,seq(*fs))
# ---------------- BOKS
reg('dempsey',dict(race=CAU,skin='#d6a07c',hair='#15100e',eye='#3a2a20',mus=1.8,wt=.8,t=N(jaw=.5,square=.4,nflat=.3,ncrook=.8,hollow=.5,deep=.5,frown=.35,bones=.5,browf=.7),brow={'w':1.25},seed=3),H('under','#15100e',L=.4),B('stub','#2a1e1a'))
reg('robinson',dict(race={'african':.75,'caucasian':.25},skin='#8a5636',hair='#0e0a0a',eye='#2a1a12',mus=1.6,wt=.7,t=N(oval=.5,nflat=.2,jaw=.2,hollow=.3),brow={'w':.8},hl=dict(low=-.02)),H('pomp','#0e0a0a'),lambda s:thin(s,'#0e0a0a'))
reg('flowers',dict(race={'african':.85,'caucasian':.15},skin='#7a4a30',hair='#0c0909',eye='#2a1a12',mus=1.6,wt=.8,t=N(oval=.3,hollow=.45,bones=.5,narrow=.2),hl=dict(rec=.25)),H('slick','#0c0909'))
reg('louis',dict(race={'african':.7,'caucasian':.3},skin='#a06c46',hair='#0e0a0a',eye='#2a1a12',mus=1.7,wt=1.15,t=N(round=.4,cheeks=.35,hood=.5,lipf=.3,jaw=.3),brow={'w':.8}),H('afro','#0e0a0a',L=.10))
reg('ketchel',dict(race=CAU,skin='#deac8a',hair='#4a2e1a',eye='#5a7488',mus=1.7,wt=.8,t=N(square=.4,jaw=.4,ncrook=.6,hollow=.4,deep=.4)),H('part','#4a2e1a'))
reg('johnson',dict(race=AFR,skin='#5c3622',hair='#0a0808',eye='#20140e',mus=1.8,wt=1.3,shaved=1,t=N(round=.4,wide=.3,lipf=.4,nwide=.25,jaw=.3,neck=.5),brow={'w':.8}))
reg('sullivan',dict(race=CAU,skin='#d89e7c',hair='#1c1410',eye='#4a5a68',mus=1.8,wt=1.5,t=N(square=.6,jaw=.5,cheeks=.4,neck=.8),brow={'w':1.3}),H('crop','#1c1410',L=.13),B('handle','#1c1410'))
reg('corbett',dict(race=CAU,skin='#e2b494',hair='#3a2418',eye='#4a6a80',mus=1.4,wt=.8,t=N(rect=.4,chin=.3,nlong=.3,narrow=.2)),H('pomp','#3a2418'))
# ---------------- ROMA
TUN=C('#7a2a22',v=.1)
reg('commodus',dict(race=CAU,skin='#d09a72',hair='#6a4620',eye='#4a3a28',mus=1.4,wt=1.1,t=N(lidf=.7,eyebig=.3,bags=.6,long=.35,nlong=.3,cheeks=.2),hl=dict(low=.03)),H('curly','#7a5226',L=.36),B('curly','#7a5226',l=1.1),lambda s:pelt(s))
reg('attilius',dict(race=CAU,skin='#c88f66',hair='#1e1410',eye='#4a3524',mus=1.9,t=N(jaw=.5,square=.4,ncrook=.5,nbig=.3)),lambda s:galea(s,'#b8863a','#a02a1e'))
reg('spartacus',dict(race=CAU,skin='#c08558',hair='#2a1a10',eye='#6a7a5a',mus=2,t=N(jaw=.5,bones=.6,hump=.4,deep=.4,frown=.2)),H('wild','#2e1c12',L=.42),B('full','#2e1c12',l=.7),C('#4a3424',v=.2))
reg('flamma',dict(race=ME,skin='#a86e46',hair='#120c0a',eye='#2e1c12',mus=1.9,t=N(hump=.7,convex=.5,ndown=.3,hollow=.4,jaw=.3)),H('crop','#120c0a',L=.14),B('short','#120c0a'),C('#a8925a',v=.2))
reg('verus',dict(race=CAU,skin='#c89068',hair='#3a2416',eye='#3a4a3a',mus=1.9,t=N(rect=.5,jaw=.4,ncrook=-.6,hollow=.3)),lambda s:galea(s,'#9a9aa0','#2a4a7a'),B('stub','#3a2416'))
reg('kalendio',dict(race=ME,skin='#b07850',hair='#140e0c',eye='#2e1c12',mus=1.8,wt=.8,t=N(hollow=.6,nlong=.4,hump=.4,narrow=.2)),H('curly','#140e0c',L=.28),B('full','#140e0c',l=.6))
reg('priscus',dict(race=CAU,skin='#d09c78',hair='#8a5a2c',eye='#5a7a8a',mus=2,t=N(square=.6,jaw=.6,nbig=.3)),H('crop','#8a5a2c',L=.18),B('short','#8a5a2c'),C('#8c3223',v=.2))
def pelt(s):
    i=s.id('#b07a34',contrast=1.2); dk=s.id('#6a4420',contrast=1.2)
    a=np.radians(np.linspace(-150,150,9)); 
    for sg in (1,-1):
        pts=[(sg*.85,-1.1,-1.2),(sg*1.0,-1.25,-.6),(sg*.75,-1.45,0),(sg*.25,-1.7,.3)]; s.strands(bundle(s.h.rng,pts,.24,.2,n=1500),i if sg>0 else dk,.013)
    cloth(s,'#7a4a24',v=.1)
def galea(s,c,plume):
    i=s.id(c,warm=.6,contrast=1.25); M=dict(metal=.75,alb=.75,rough=.28)
    shell(s,dome(.42,.84,.40,-1.9,1.24),i,th=.05,**M)
    shell(s,[(.44,.86,.42,-1.92),(.40,1.02,.68,-2.1),(.36,1.12,.80,-2.2)],i,th=.03,**M)
    for sg in (1,-1): shell(s,[(.42,.88,.32,-1.9),(-.2,.86,.30,-1.85),(-.62,.74,.34,-1.7),(-.86,.62,.36,-1.6)],i,cut=lambda a,y,sg=sg:not(np.interp(y,[-.86,-.6,-.2,.1,.42],[44,38,50,58,46])<a*sg<np.interp(y,[-.86,-.5,0,.42],[52,86,100,104])),th=.045,**M)
    crest(s,[(0,.98,.22),(0,1.24,-.2),(0,1.30,-.75),(0,1.1,-1.4),(0,.7,-1.85)],plume,L=.34); cloth(s,'#5a2a20')

def thin(s,c):
    i=s.id(c); q,r,n,_=s.h.sample(500,lambda r:mouzone(r)&(r[:,1]<-.585)&(np.abs(r[:,0])<.27)); s.strands(s.h.grow(q,n,.05,lambda P,t:np.c_[np.sign(P[:,0]),P[:,0]*0-.4,P[:,0]*0],k=4,lift=.1),i)

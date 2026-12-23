from rec2 import *
# ---------------- BOZKIR
deel=lambda c,l='#d8a83a':gi(c,l,v=.12)
def loops(c='#17100e'):   # kulak arkasında halka örgüler
    def f(s):
        i=s.id(c,contrast=1.3)
        for sg in (1,-1): s.strands(bundle(s.h.rng,[(sg*.86,.15,-.75),(sg*1.0,-.5,-.72),(sg*.98,-.95,-.65),(sg*.88,-.5,-.95)],.12,.10,n=500,wave=.25),i)
    return f
def braid2(c,L=1.0):
    def f(s):
        i=s.id(c,contrast=1.35)
        for sg in (1,-1): s.strands(bundle(s.h.rng,[(sg*.80,-.1,-.45),(sg*.86,-.7,-.2),(sg*.70,-1.2,.2),(sg*.62,-1.2-L*.6,.42)],.15,.10,n=600,wave=.28),i); ball(s,(sg*.68,-1.36,.26),(.12,.06,.12),s.id('#d8a83a'),**M_)
    return f
reg('celme',dict(race=MON,skin='#b87a50',eye='#1c1210',hair='#120c0c',mus=1.9,t=N(bones=.7,jaw=.4,hollow=.3)),furhat('#4a3020','#31778a'),loops(),B('wisp','#120c0c'),deel('#31778a'))
reg('cebe',dict(race=MON,skin='#c08456',eye='#1c1210',hair='#120c0c',mus=1.6,wt=.7,t=N(bones=.8,hollow=.6,thin=.4,eyup=.4)),furhat('#8a6a44','#8d3725'),loops(),B('stache','#120c0c',ml=.12),deel('#8d3725'))
reg('subutay',dict(race=MON,age=.45,skin='#b07448',eye='#1c1210',hair='#3a3432',mus=1.9,wt=1.8,t=N(round=.6,fat=.5,cheeks=.5,hood=.5,jaw=.6)),furhat('#2a2220','#7a2a2a'),B('wisp','#3a3432',l=1.6),deel('#7a2a2a'))
reg('kutulun',dict(FEM,race=MON,skin='#d49c70',eye='#1c1210',hair='#17100e',mus=1.6,t=N(bones=.7,jaw=.5,round=.3)),H('slick','#17100e'),furhat('#6a4a34','#3a5a6a',0),braid2('#17100e'),deel('#3a5a6a'))
reg('camuka',dict(race=MON,age=.2,skin='#c08a5c',eye='#2a1c10',hair='#120c0c',mus=1.5,wt=.8,t=N(bones=.6,hollow=.6,hump=.4,narrow=.3)),furhat('#241c1a','#5a4a1a'),loops(),B('goatee','#120c0c',l=1.3,mst='longst'),deel('#5a4a1a'))
reg('cengiz',dict(race=MON,age=.6,skin='#c89468',eye='#6a5a34',hair='#8a8078',mus=1.6,wt=1.4,t=N(round=.3,bones=.4,long=.2,hood=.4)),lambda s:shell(s,[(.40,.84,.36,-1.9),(.7,.88,.30,-1.95),(1.1,.80,.05,-1.8),(1.35,.45,-.3,-1.4),(1.42,.03,-.75,-.85)],s.id('#e4ded0'),spec=.05,rough=.9),loops('#5a524c'),B('wisp','#9a9088',l=2.0,mst='longst'),deel('#e0d8c8','#8a6a3a'))
reg('tomris',dict(FEM,race={'caucasian':.6,'asian':.4},skin='#d09a6e',eye='#4a6a4a',hair='#1a100e',mus=1.5,age=.2,H=3.4,cy=.3,t=N(bones=.8,jaw=.4,hump=.2)),H('long','#1a100e',L=1.6),lambda s:(shell(s,[(.48,.82,.32,-1.88),(.8,.72,.12,-1.7),(1.3,.42,-.3,-1.3),(1.8,.16,-.6,-.95),(2.0,.02,-.75,-.8)],s.id('#8a2a1e')),shell(s,[(.44,.85,.38,-1.92),(.62,.83,.34,-1.9)],s.id('#e0b040',contrast=1.3),**M_),[ball(s,fit(s,[(.86*math.sin(t),.80,-.78+1.08*math.cos(t))])[0],(.05,.10,.05),s.id('#e0b040'),**M_) for t in np.radians(np.arange(-75,76,25))]),deel('#a03a1a'),lambda s:ring(s,-1.2,.62,.12,-1.42,.07,s.id('#e0b040'),dofit=False,**M_))
# ---------------- OSMANLI
reg('mihailovic',dict(race=CAU,skin='#cc9670',hair='#4a3020',eye='#6a7a6a',mus=1.7,H=3.5,cy=.36,t=N(jaw=.3,hollow=.4,nlong=.3)),bork(),B('longst','#4a3020'),gi('#b52f24','#d8a83a',v=.1))
def vlad(s):
    curls=do_hair(s,'long','#2a1810',L=1.35,cl=.9,curl=.04,cf=9); i=s.id('#a01e22'); shell(s,[(.50,.88,.42,-1.95),(.75,.92,.42,-2.0),(1.05,.86,.20,-1.85),(1.25,.5,-.2,-1.45),(1.3,.03,-.7,-.85)],i,spec=.1,rough=.85)
    w=s.id('#ece6da')
    for y in (.52,.64,.76):
        for t in np.radians(np.arange(-90,91,9)): ball(s,fit(s,[(.93*math.sin(t+y),y,-.77+1.22*math.cos(t+y))])[0],(.05,.05,.05),w)
    g=s.id('#e0b040'); c=fit(s,[(0,.86,.46)])[0]; ball(s,c,(.17,.17,.05),g,**M_); ball(s,c+[0,0,.05],(.075,.075,.05),s.id('#a01020'),spec=.8,rough=.1); s.strands(bundle(s.h.rng,[c+[0,.1,0],c+[0,.45,.0],c+[.02,.75,-.1]],.06,.12,n=300),w)
reg('vlad',dict(race=CAU,skin='#d8a688',hair='#1c120e',eye='#5a8a5a',mus=1.4,wt=.7,H=3.2,cy=.18,t=N(hump=.8,ndeep=.4,nnarrow=.3,nlong=.6,nflare=.6,eyebig=.5,wideeye=.4,hollow=.7,bones=.6,chin=.4,lipf=.4),brow={'w':1.5}),vlad,B('longst','#241610'),lambda s:(cloth(s,'#8a1a1e'),collar(s,'#5a3a22',-1.4,-1.02,.62,.08,-1.45,gap=30,flare=.16)))
def goat(s):
    nasalh('#b0b4ba','#e0b040')(s); i=s.id('#c89a40',contrast=1.3)
    c=fit(s,[(0,1.50,-.45)])[0]; ball(s,c,(.17,.18,.30),i,**M_); ball(s,c+[0,-.02,.32],(.10,.11,.16),i,**M_)
    for sg in (1,-1): tube(s,[c+[sg*.09,.12,-.02],c+[sg*.20,.42,-.12],c+[sg*.30,.55,-.45],c+[sg*.34,.40,-.72]],[.075,.07,.05,.015],i,dofit=False,**M_)
    ring(s,.55,.88,.40,-1.95,.05,i,**M_)
reg('iskender',dict(race=CAU,age=.6,skin='#d09c78',hair='#d8d0c4',eye='#5a6a78',mus=1.8,H=3.6,cy=.42,t=N(hump=1,convex=.6,ndown=.4,nlong=.5,deep=.4,bones=.4),brow={'c':'#a89c90','w':1.3}),goat,H('long','#c8c0b4',L=.9),B('long','#dcd6ca',l=1.0),lambda s:armor(s,'#8a929c'),C('#8a1a1e',neck=-1.5))
reg('koroglu',dict(race=TUR,skin='#bc8054',hair='#120c0a',eye='#3a2414',mus=2,wt=1.2,t=N(square=.4,jaw=.6,bones=.5,browf=.5),brow={'w':1.7}),turban('#c8b890','#7a2a1a',.6),B('longst','#120c0a'),B('short','#120c0a'),fur('#4a3222'),C('#5a2a1a'))
reg('hasan',dict(race=TUR,skin='#c48c60',hair='#1a100c',eye='#4a3018',mus=2.2,wt=1.2,H=3.1,cy=.14,t=N(square=.6,jaw=.7,neck=1)),nasalh('#a8aeb6','#d8a83a',avent=True),turban('#e8e2d4','#8a929c',.0),B('longst','#1a100c'),B('short','#1a100c'))
reg('turgut',dict(race=TUR,age=.55,skin='#b87c52',hair='#b8b0a8',eye='#3a4a4a',mus=1.6,wt=1.2,H=3.4,cy=.28,t=N(hump=.5,nbig=.3,bags=.4),brow={'c':'#6a625a','w':1.4}),turban('#ece6d8','#a02420',1.1,plume='#c8302a'),B('long','#c0b8ae',l=.5),deel('#7a1a1a','#8a5a30'))
# ---------------- TÖTON
mant=lambda c='#e8e4da',x=None:lambda s:(cloth(s,c,neck=-1.28,v=.05),)
reg('dypold',dict(race=CAU,skin='#dca484',hair='#c0a070',eye='#5a7a98',mus=1.8,t=N(jaw=.6,square=.4,hollow=.4,ncrook=.4)),coif(),lambda s:shell(s,[(.66,.90,.40,-1.96),(.62,1.22,.86,-2.36),(.58,1.36,1.0,-2.5)],s.id('#8a929c',contrast=1.3),th=.04,**M_),lambda s:shell(s,dome(.62,.90,.40,-1.96,1.34),s.id('#8a929c',contrast=1.3),**M_),B('short','#c0a070'),mant())
reg('zawisza',dict(race=CAU,skin='#cc9670',hair='#100c0c',eye='#2e2018',mus=1.9,t=N(rect=.4,jaw=.4,bones=.5,browf=.6),brow={'w':1.5}),H('long','#100c0c',L=1.1,cl=.6),B('full','#100c0c',l=.6),lambda s:armor(s,'#3a3a42','#8a7a4a'))
reg('zizka',dict(race=CAU,age=.55,skin='#c08a68',hair='#6a5e54',eye='#5a6a78',mus=1.9,wt=1.3,t=N(square=.5,jaw=.5,nbig=.5,bags=.6),paint=[(scar((.22,.52),(.42,-.46)),'#a05a4a')]),patch(1),lambda s:(shell(s,dome(.46,.82,.32,-1.9,1.22),s.id('#5a3a26'),spec=.1),),lambda s:furrim(s,'#3a2a20'),B('walrus','#7a6e62'),lambda s:armor(s,'#6a7078'),C('#6a5a3a',neck=-1.4))
def furrim(s,col):
    i=s.id(col,contrast=1.3); r=s.h.rng; a=r.random(7000)*2*np.pi; y=r.uniform(.40,.62,7000); q=fit(s,np.c_[.85*np.sin(a),y,-.77+1.16*np.cos(a)]); d=np.c_[np.sin(a),r.uniform(-.7,.6,7000),np.cos(a)]; s.strands(q[:,None]+d[:,None]*np.linspace(0,.15,5)[None,:,None],i,.013)
reg('gotz',dict(race=CAU,age=.35,skin='#d0987a',hair='#6a3a1e',eye='#4a6a7a',mus=1.9,wt=1.3,t=N(square=.6,jaw=.5,nbig=.4,cheeks=.3)),H('crop','#6a3a1e',L=.2),B('full','#7a4422',l=.9),lambda s:armor(s,'#9aa2ac','#c8a040'))
reg('olesnicki',dict(race=CAU,skin='#e2b294',hair='#7a5230',eye='#5a7a6a',mus=1.1,wt=.8,t=N(oval=.4,thin=.3,nlong=.3)),bascinet('#a0a8b2'),mant('#2a3a7a'))
reg('ulrich',dict(race=CAU,age=.4,skin='#d8a284',hair='#a08a68',eye='#6a8aa0',mus=1.7,H=3.3,cy=.22,t=N(rect=.5,hollow=.5,nlong=.4,deep=.4)),bascinet('#b0b8c0',crown='#d8a83a'),B('long','#a08a68',l=.7),mant())
# ---------------- MIZRAK DÖVÜŞÜ
reg('legris',dict(race=CAU,age=.3,skin='#cc9474',hair='#1a1210',eye='#3a3a3a',mus=2,wt=1.4,t=N(square=.5,jaw=.7,nbig=.4,bones=.4)),bascinet('#8a929e'),B('full','#1a1210',l=.3),C('#235c95',neck=-1.4))
reg('marshal',dict(race=CAU,age=.5,skin='#b8805a',hair='#6a5a4a',eye='#4a3a2a',mus=2,t=N(rect=.5,jaw=.5,hump=.4,hollow=.4,aged=.3)),coif('#9aa0a8'),B('full','#7a6a58',l=.3),C('#ab2536',neck=-1.45))
reg('charny',dict(race=CAU,age=.4,skin='#d09a7a',hair='#8a6a48',eye='#5a7a70',mus=1.7,t=N(long=.3,nlong=.4,hollow=.5)),bascinet('#a8aeb8'),B('goatee','#8a6a48',l=1.2,mst='longst'),C('#2a6a3a',neck=-1.4))
reg('edward',dict(race=CAU,skin='#d8a486',hair='#4a3422',eye='#4a6a8a',mus=1.9,H=3.3,cy=.22,t=N(rect=.4,jaw=.4,nlong=.4,hood=.3)),bascinet('#3a3a44',crown='#d8a83a',avent='#7a828c'),B('longst','#4a3422'),C('#1a1a1e',neck=-1.4))
reg('bayard',dict(race=CAU,skin='#dca888',hair='#5a3c24',eye='#5a6a4a',mus=1.6,t=N(nlong=.5,hump=.3,oval=.3,chin=.3)),H('long','#5a3c24',L=.95),lambda s:shell(s,[(.60,.95,.44,-2.0),(.75,1.0,.42,-2.0),(.98,.86,.15,-1.8),(1.05,.5,-.2,-1.4),(1.07,.03,-.7,-.8)],s.id('#6a1a22'),spec=.05),lambda s:armor(s,'#a8b0ba','#c8a040'))
reg('carrouges',dict(race=CAU,age=.35,skin='#c89070',hair='#8a4a28',eye='#5a7a8a',mus=2,t=N(jaw=.6,hollow=.5,bones=.6,ncrook=.6,deep=.4),paint=[(scar((-.10,-.22),(.52,-.50)),'#9a5044')]),coif('#8a929c'),B('short','#8a4a28'),C('#a8202a',neck=-1.45))
reg('jeanne',dict(FEM,race=CAU,skin='#e4b496',hair='#1c1412',eye='#4a3424',mus=1.2,t=N(oval=.3,jaw=.2,frown=-.2)),H('wig','#1c1412',L=.62),lambda s:armor(s,'#b0b8c2'),)
# ---------------- KORSAN
reg('roberts',dict(race=CAU,skin='#b07450',hair='#2a1a12',eye='#3a2a1c',mus=1.7,H=3.2,cy=.16,t=N(jaw=.3,hump=.3,bones=.5,chin=.3)),H('long','#2a1a12',L=1.2,cl=.6),hat3('#241c1e','#d8a83a','#c01e24'),coat('#9a1424','#7a1020','#ece4d4'))
reg('maynard',dict(race=CAU,skin='#d89e80',hair='#c8c0b0',eye='#5a7a90',mus=1.5,H=3.2,cy=.16,t=N(rect=.4,nlong=.4,jaw=.3),brow={'c':'#5a4430'}),H('wig','#d8d2c4',L=.8),hat3('#1c2030','#d8a83a'),coat('#1a2a5a','#e8e0d0','#f0eae0'))
reg('bellamy',dict(race=CAU,skin='#cc9470',hair='#14100e',eye='#3a2a1c',mus=1.7,t=N(jaw=.3,chin=.3,bones=.4,cleft=.5)),H('tied','#14100e',knot=(0,-.25,-1.85),tails=[[(0,-.25,-1.85),(.35,-.7,-1.9),(.5,-1.4,-1.7)]],tr=(.17,.05)),coat('#3a2a26','#2a1e1c','#e8e0d0'))
reg('read',dict(FEM,race=CAU,skin='#d09a78',hair='#5a3418',eye='#5a6a4a',mus=1.6,fem=.75,t=N(jaw=.5,square=.3,bones=.4),paint=[(scar((.30,-.18),(.56,-.44)),'#a05a4a')]),H('long','#5a3418',L=1.1),lambda s:kerchief(s,'#8a2420'),coat('#3a4a2a',None,'#d8d0c0'))
def kerchief(s,c): i=s.id(c); shell(s,dome(.42,.84,.36,-1.92,1.18),i,spec=.05,rough=.9); tube(s,[(-.80,.42,-1.2),(-1.0,.1,-1.5),(-1.05,-.35,-1.4)],[.12,.10,.04],i,flat=.4)
reg('bonny',dict(FEM,race=CAU,skin='#e8b89a',hair='#a04a24',eye='#4a8a6a',mus=1.4,t=N(bones=.4,nup=.3,jaw=.2)),H('long','#a04a24',L=1.5,curl=.05,cf=6,cl=.9),coat('#2a4a6a',None,'#e8e0d0'))
def fuse(s):
    f=s.id('#ff9a2a',gain=1.5); g=s.id('#8a7a6a')
    for sg in (1,-1):
        for k in range(2): p=np.array([sg*(.92+.12*k),.12-.2*k,-.1-.2*k]); tube(s,[p+[-sg*.06,.35,0],p,p+[sg*.10,-.28,.05]],.03,g,dofit=False); ball(s,p+[sg*.11,-.32,.05],(.06,.06,.06),f,alb=1.)
reg('karasakal',dict(race=CAU,age=.3,skin='#c08464',hair='#0e0a0a',eye='#c8a040',mus=2.1,wt=1.3,H=3.4,cy=.02,t=N(jaw=.6,bones=.6,wideeye=.5,nbig=.4,browf=.8,frown=.4),brow={'w':1.8}),H('long','#0e0a0a',L=1.4,cl=1),hat3('#1c1618','#8a1a1a'),B('braids','#120c0c'),fuse,coat('#2a0a0a','#1c1214'))
# ---------------- NİNJA / BAKUMATSU
reg('goemon',dict(JP,skin='#c89468',mus=2,wt=1.2,H=3.4,cy=.22,t=N(square=.4,jaw=.6,wideeye=.4,browf=.5),brow={'w':1.9}),H('wild','#1a1416',L=.72),B('short','#0e0a0c'),gi('#5a2a5a','#d8a83a'))
reg('ryoma',dict(JP,skin='#c89064',mus=1.5,hl=dict(rec=.7),t=N(long=.3,eyesm=.3,bones=.4,hood=.5,nwide=.2)),H('tied','#120e0e',knot=(0,.75,-1.85),tails=[[(0,.75,-1.85),(.2,1.1,-2.0),(.45,.9,-2.15),(.6,.5,-2.1)]],tr=(.19,.12)),lambda s:frz(s),gi('#2e3a52','#1c2436'))
def frz(s): q,r,n,_=s.h.sample(900,scalp(rec=.7)); s.strands(s.h.grow(q,n,.22,crown,k=8,lift=1,curl=.05,clump=.8),s.hc)
reg('takeko',dict(JP,**{**FEM,'brow':{'w':.6,'c':'#0e0a0c'}},skin='#ecc4a4',t=N(oval=.3,round=.2,frown=.2)),H('tied','#120e12',knot=(0,.2,-1.85),tails=[[(0,.2,-1.85),(.5,-.2,-2.0),(.8,-.9,-1.8)]],tr=(.18,.08)),band('#f0ece2',.50,.06,r=.0),gi('#e8e2d8','#3a1a2a'))
reg('yamabushi',dict(JP,age=.45,skin='#b87c54',mus=1.9,t=N(bones=.7,hollow=.5,browf=.5),brow={'w':1.6}),H('wild','#2a2422',L=.35),lambda s:(ball(s,fit(s,[(0,.86,.28)])[0],(.17,.20,.16),s.id('#1a1618'),spec=.5),tube(s,[(-.8,.5,-.4),(0,.70,.36),(.8,.5,-.4)],.022,s.id('#1a1618'))),B('full','#2a2422',l=1.1),gi('#d8d0c0','#c86a2a'))
reg('hijikata',dict(JP,skin='#e4b896',mus=1.2,wt=.8,t=N(oval=.5,nlong=.3,thin=.2,hood=.3)),H('slick','#0e0a0c'),H('long','#0e0a0c',L=.62),lambda s:(cloth(s,'#1a1a22',v=.1),collar(s,'#1a1a22',-1.42,-1.0,.58,.06,-1.36,gap=20),tube(s,[(-.3,-1.12,.13),(0,-1.2,.2),(.3,-1.12,.13)],.10,s.id('#ece6da'),dofit=False)))
reg('hanzo',dict(JP,age=.35,skin='#c08a62',mus=1.8,t=N(square=.3,jaw=.4,bones=.6,hollow=.4,hood=.3)),chon(),lambda s:shell(s,[(.44,.88,.42,-1.9),(.72,.86,.37,-1.88)],s.id('#6a7078',contrast=1.3),cut=lambda a,y:abs(a)>62,**M_),band('#1c1a22',.56,.07),B('goatee','#120e0e',l=.7),gi('#1a1a24','#3a3440'))
# ---------------- NEON ŞEHİR (gerçek düellocular)
def wigc(s,c='#e4ded4'):
    i=do_hair(s,'slick',c); do_hair(s,'pomp',c); 
    for sg in (1,-1):
        for y in (-.02,-.20): tube(s,[(sg*.80,y,-.25),(sg*.92,y,-.6),(sg*.88,y,-1.0)],.115,i,rough=.8)
    s.strands(bundle(s.h.rng,[(0,-.2,-1.9),(.3,-.7,-1.95),(.4,-1.3,-1.8)],.15,.08,n=500),i); tube(s,[(-.15,-.35,-1.98),(.15,-.3,-2.1),(.42,-.4,-1.95)],[.05,.12,.05],s.id('#14101a'))
reg('saintgeorges',dict(race=MIX,skin='#94603e',hair='#e4ded4',eye='#2e1c12',mus=1.6,wt=.85,t=N(oval=.5,lipf=.2,nwide=.1,frown=-.15),brow={'c':'#1c1210','w':.9}),wigc,coat('#b0283a','#d8a83a','#f0eae0'))
reg('mcbane',dict(race=CAU,age=.6,skin='#c88c70',hair='#a86a48',eye='#5a7a8a',mus=1.9,t=N(rect=.4,jaw=.4,ncrook=.9,hollow=.6,aged=.4,bags=.5),paint=[(scar((.20,.44),(.12,.12)),'#e0b0a0'),(scar((.28,-.2),(.55,-.6)),'#e0b0a0')]),H('long','#a87050',L=.8,cl=.7),B('short','#b08060'),lambda s:(shell(s,[(.60,1.02,.55,-2.05),(.75,1.05,.5,-2.05),(.95,.8,.1,-1.7),(1.0,.03,-.7,-.8)],s.id('#2a4a7a'),spec=.05),ball(s,fit(s,[(0,1.03,-.75)])[0],(.12,.08,.12),s.id('#c02a2a'))),coat('#a02a24',None,'#d8d0c0'))
reg('silver',dict(race=CAU,age=.4,skin='#d8a284',hair='#7a4a2a',eye='#5a7a6a',mus=1.6,hl=dict(rec=.5),t=N(rect=.4,nlong=.4,hollow=.3,chin=.2)),H('crop','#7a4a2a',L=.2),B('goatee','#7a4a2a',l=1.3,mst='handle'),C('#2a2430',neck=-1.3),ruff())
reg('deon',dict(race=CAU,skin='#ecc0a4',hair='#d8d0c0',eye='#4a7aa8',mus=1.1,fem=.3,stubble=0,t=N(round=.3,oval=.3,frown=-.2),brow={'c':'#5a4634','w':.7}),wigc,coat('#1e6a4a','#a01e2a','#f0eae0'))
reg('julie',dict(FEM,race=CAU,skin='#e8b89a',hair='#6a4020',eye='#4a78a8',mus=1.2,t=N(oval=.4,bones=.4,nlong=.2)),H('curly','#6a4020',L=.55),H('long','#6a4020',L=1.1,curl=.06,cf=6),lambda s:coat('#4a1a4a',None,'#f0eae0')(s))
reg('fiore',dict(race=CAU,age=.55,skin='#cc9674',hair='#8a7e70',eye='#5a4a34',mus=1.5,t=N(hump=.6,nlong=.4,hollow=.5,bags=.3)),lambda s:(shell(s,dome(.46,.84,.36,-1.92,1.22),s.id('#5a1a24'),spec=.05),ring(s,.50,.92,.44,-2.0,.14,s.id('#7a2430'),spec=.05)),B('long','#8a7e70',l=.55),lambda s:(cloth(s,'#2a2a3a'),collar(s,'#2a2a3a',-1.42,-1.0,.58,.06,-1.36,gap=12)))

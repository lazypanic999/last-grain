from rec3 import *
# ---------------- OLYMPUS (antik heykellerdeki yüzler)
GOD=dict(race=CAU,mus=2,wt=1.05)
def lion(s):
    i=s.id('#c08a3a',contrast=1.25); d=s.id('#7a4a1e',contrast=1.2); shell(s,dome(.40,.92,.34,-1.98,1.32),i,rough=.9,spec=.05)
    q=fit(s,[(0,.86,.42)])[0]; ball(s,q,(.42,.20,.34),i); ball(s,q+[0,.02,.32],(.17,.10,.09),s.id('#2a1a14'))
    for sg in (1,-1):
        ball(s,q+[sg*.24,.17,.08],(.075,.05,.06),s.id('#e0b040')); ball(s,fit(s,[(sg*.62,1.28,-.35)])[0],(.17,.18,.09),i)
        for k in range(3): p=q+[sg*(.10+.12*k),-.14,.24-.09*k]; tube(s,[p,p+[0,-.15,.03]],[.035,.006],s.id('#ece4d0'),dofit=False)
    r=s.h.rng; n=9000; a=r.uniform(.75,2*np.pi-.75,n); y=r.uniform(-.7,1.0,n); w=np.where(y>.4,np.sqrt(np.clip(1-((y-.4)/.95)**2,0,1)),1); P=fit(s,np.c_[.92*w*np.sin(a),y,-.8+1.18*w*np.cos(a)]); D=np.c_[np.sin(a)*.8,y*0-.6,np.cos(a)*.5-.2]; t=np.linspace(0,1,7); s.strands(P[:,None]+(D+r.normal(0,.12,(n,3)))[:,None]*(t*.42)[None,:,None]-np.array([0,1,0])*(t**2*.15)[None,:,None],d,.014)
reg('herakles',dict(GOD,wt=1.2,skin='#c08456',hair='#3a2214',eye='#5a4a2a',H=3.3,cy=.12,t=N(greek=.5,square=.6,jaw=.8,deep=.5,browf=.8,neck=1.4,nbig=.2)),lion,B('curly','#3a2214',l=1.1),C('#8a5a2a'))
reg('akhilleus',dict(GOD,skin='#d49a70',hair='#d8a84a',eye='#4a86b0',H=3.6,cy=.42,t=N(greek=.6,jaw=.4,chin=.3,lipf=.2)),corinth('#c8963e','#2a5a9a'),H('long','#d8a84a',L=1.1,cl=.7),C('#2a5a8a'))
reg('perseus',dict(GOD,wt=.9,skin='#d09468',hair='#3a2416',eye='#4a5a6a',H=3.0,cy=.08,t=N(greek=.7,oval=.4)),H('curly','#3a2416',L=.38),laurel(),C('#6a2a7a'))
reg('theseus',dict(GOD,skin='#c88e62',hair='#6a3a1e',eye='#5a6a4a',t=N(greek=.6,jaw=.5,bones=.4)),H('curly','#6a3a1e',L=.42),band('#2a7a6a',.60,.05),B('short','#6a3a1e'),C('#2a7a6a'))
reg('hephaistos',dict(GOD,age=.4,wt=1.3,skin='#a86a48',hair='#2a1a14',eye='#e08a3a',t=N(square=.5,jaw=.6,nbig=.7,ncrook=.8,bags=.4,browf=.8),brow={'w':1.7},paint=[(scar((.30,-.1),(.60,-.55),.05),'#7a3a30')]),lambda s:shell(s,[(.50,.86,.38,-1.92),(.9,.70,.1,-1.7),(1.25,.40,-.4,-1.35),(1.45,.05,-.95,-1.1)],s.id('#6a4a34'),spec=.05,rough=.95),H('wild','#2a1a14',L=.25),B('full','#2a1a14',l=1.0),C('#5a3a22'))
reg('poseidon',dict(GOD,age=.35,skin='#b88a68',hair='#5a7a7a',eye='#5ac0c8',H=3.2,cy=.16,t=N(greek=.5,jaw=.5,deep=.5,hollow=.3),brow={'w':1.4}),H('long','#5a7a7a',L=1.3,curl=.06,cf=5,cl=.9),crownr('#3ab0a0'),B('long','#6a8a88',l=.7,curl=.05),C('#1e6a7a'))
reg('athena',dict(FEM,race=CAU,skin='#e8bc9c',hair='#5a3820',eye='#7a9aa8',mus=1.3,H=3.6,cy=.42,t=N(greek=.7,oval=.3,jaw=.2,eyebig=.2)),corinth('#d0a048','#e8e4d8',L=.4),H('long','#5a3820',L=1.3,curl=.04),C('#e8e4d8'),lambda s:ring(s,-1.2,.62,.12,-1.42,.06,s.id('#e0b040'),dofit=False,**M_))
reg('hades',dict(GOD,age=.3,wt=.7,skin='#b8b0b8',hair='#14101a',eye='#8a5ad8',H=3.2,cy=.16,t=N(greek=.4,hollow=1,bones=1,deep=.8,long=.3,nlong=.4,thin=.5),brow={'w':1.4}),H('long','#14101a',L=1.5,cl=.5),crownr('#5a5468'),B('goatee','#14101a',l=1.6,mst='longst'),C('#1a1420'),lambda s:collar(s,'#241a30',-1.45,-.8,.66,.08,-1.45,gap=48,flare=.22))
reg('ares',dict(GOD,wt=1.2,skin='#b87048',hair='#1c100c',eye='#e05a2a',H=3.6,cy=.42,t=N(greek=.4,square=.6,jaw=.8,browf=1,frown=.5,bones=.6,neck=1.3),brow={'w':1.6},paint=[(scar((.16,.46),(.44,-.36)),'#7a2a20')]),corinth('#7a2a24','#1c1014',L=.45),H('wild','#1c100c',L=.3),B('short','#1c100c'),lambda s:armor(s,'#5a2a26','#d8a83a'))
reg('zeus',dict(GOD,age=.45,wt=1.15,skin='#d8a47e',hair='#e8e4da',eye='#8ad0f0',H=3.2,cy=.08,t=N(greek=.6,jaw=.5,browf=.8,deep=.6,bones=.4),brow={'w':1.5,'c':'#d0c8bc'}),H('long','#fbf8f0',L=1.2,curl=.06,cf=6,cl=1),laurel(),B('long','#f0ece2',l=.9,curl=.05),C('#f0ece2'))
# ---------------- IŞIN KILICI USTALARI
reg('munenori',dict(JP,age=.55,skin='#cc9a72',hair='#8a8280',mus=1.3,t=N(hollow=.5,long=.2,bags=.4,hood=.4),brow={'c':'#5a5452'}),chon('#6a6462'),B('goatee','#8a8280',l=.8),gi('#c8b898','#2a2a34'))
reg('cirak',dict(JP,skin='#dca880',mus=1.4,wt=.9,t=N(round=.2,jaw=.2,frown=-.1)),H('wild','#14100e',L=.32),band('#3ac86a',.52,.06),gi('#a89878','#4a3a2a'))
reg('tesshu',dict(JP,age=.4,skin='#c48e64',mus=2,wt=1.2,t=N(square=.5,jaw=.5,bones=.5,browf=.6,wideeye=.3),brow={'w':1.7}),H('slick','#16100f'),B('long','#16100f',l=1.0),gi('#3a2a4a','#1c1622'))
reg('kizil',dict(JP,skin='#d8b090',eye='#e03020',mus=1.6,wt=.7,t=N(hollow=1,bones=.9,thin=.5,deep=.5,frown=.4),paint=[(scar((.14,.40),(.46,-.42)),'#8a2a24')]),lambda s:hood(s,'#3a1418'),gi('#2a1a22'))
def hood(s,c): i=s.id(c); fo=lambda P,a,y:P+np.sin(a*7+y[:,None]*4)[...,None]*.014; shell(s,[(-1.9,1.35,.62,-1.8),(-1.4,1.05,.46,-1.75),(-.9,.95,.42,-1.8),(-.1,1.0,.52,-2.0),(.55,.98,.60,-2.05),(.95,.80,.48,-1.9),(1.2,.5,.15,-1.5),(1.34,.03,-.5,-.85)],i,cut=lambda q,y:abs(q)<np.interp(y,[-1.95,-1.4,-.8,.3,.75,.86],[4,20,46,50,34,0]),bump=fo,spec=.05,rough=.9,th=.08)
reg('jubei',dict(JP,age=.2,skin='#bc865c',mus=1.8,t=N(jaw=.4,bones=.7,hollow=.5),brow={'w':1.3}),patch(1),chon(),H('wild','#120e0e',L=.22),B('goatee','#120e0e',l=.4),gi('#4a3a2a','#241c18'))
reg('bokuden',dict(JP,age=.85,skin='#c89870',hair='#e0dcd4',mus=1.5,wt=.8,hl=dict(rec=.8),t=N(hollow=.7,bones=.7,bags=.5,hood=.4),brow={'c':'#e0dcd4','w':1.7}),chon('#d8d4cc'),B('long','#e4e0d8',l=1.1,cl=.3),gi('#1c1820','#8a1a1a'))
# ---------------- ARKA SOKAK
def fez(s): i=s.id('#a0201e'); shell(s,[(.56,.78,.24,-1.72),(1.0,.70,.10,-1.6),(1.42,.60,-.05,-1.45),(1.45,.03,-.7,-.8)],i,spec=.05,rough=.9,tilt=-6); tube(s,[(0,1.46,-.8),(.35,1.52,-.8),(.62,1.3,-.85),(.66,.75,-.9)],[.02,.03,.03,.07],s.id('#14101a'))
def capf(c): return lambda s:(shell(s,[(.50,.86,.36,-1.9),(.72,1.02,.45,-2.05),(.95,.92,.2,-1.95),(1.04,.03,-.7,-.8)],s.id(c),spec=.05,rough=.95),shell(s,[(.52,.86,.40,-1.9),(.44,.90,.86,-1.9)],s.id(c),cut=lambda a,y:abs(a)>58,spec=.05))
reg('kulhanbeyi',dict(race=TUR,skin='#c08a60',hair='#120c0c',eye='#3a2414',mus=1.7,H=3.2,cy=.16,t=N(jaw=.4,hump=.4,hood=.3),brow={'w':1.5}),H('crop','#120c0c'),fez,B('handle','#120c0c'),coat('#25504e','#1a1a22'))
reg('cakal',dict(race=TUR,skin='#b87e56',hair='#1a1210',eye='#6a6a3a',mus=1.4,wt=.6,t=N(hollow=1,thin=.6,hump=.6,nlong=.4,jawn=.3,bags=.5),paint=[(scar((.24,-.12),(.60,-.40)),'#d8a490')]),H('slick','#1a1210'),B('goatee','#1a1210',l=.4),coat('#7a2228','#1a1618'))
reg('yankesici',dict(race=TUR,skin='#c89470',hair='#2a1c14',eye='#4a5a4a',mus=1.2,wt=.7,t=N(thin=.5,hollow=.6,nlong=.4,ears=.6)),H('crop','#2a1c14'),capf('#4a4650'),coat('#3a3a5a',None,'#a0302a'))
reg('kurtdereli',dict(race=TUR,age=.2,skin='#c08a62',hair='#1a1210',eye='#3a2a1a',mus=2.3,wt=1.6,shaved=1,t=N(round=.5,square=.4,jaw=.7,neck=1.5,cheeks=.3)),B('handle','#1a1210'))
reg('kocayusuf',dict(race=TUR,age=.35,skin='#c89068',hair='#2a1c16',eye='#4a4a3a',mus=2.4,wt=1.7,shaved=1,t=N(square=.6,rect=.3,jaw=.9,neck=1.6,nbig=.5,browf=.5),brow={'w':1.4}),B('walrus','#2a1c16'))
reg('billpoole',dict(race=CAU,skin='#d89c7c',hair='#2a1a12',eye='#4a6a7a',mus=1.8,wt=1.1,H=3.6,cy=.42,t=N(jaw=.5,chin=.3,bones=.4)),H('crop','#2a1a12'),lambda s:shell(s,[(.50,1.12,.72,-2.15),(.54,.84,.36,-1.88),(1.2,.78,.26,-1.8),(1.95,.84,.32,-1.86),(1.98,.03,-.7,-.8)],s.id('#1c1a20',contrast=1.3),spec=.5,rough=.3),B('handle','#2a1a12'),coat('#1a1a1a','#3a1a1a','#c02a2a'))
reg('cribb',dict(race=CAU,age=.2,skin='#dca080',hair='#241812',eye='#5a6a78',mus=2.2,wt=1.6,t=N(square=.7,jaw=.7,round=.3,ncrook=.7,nbig=.4,neck=1.2)),H('curly','#241812',L=.2,curl=.04))
reg('molineaux',dict(race=AFR,skin='#5a3422',hair='#0c0909',eye='#2a1a10',mus=2.3,wt=1.2,t=N(jaw=.5,bones=.6,nwide=.2,neck=1.2,browf=.5)),H('afro','#0c0909',L=.17))
# ---------------- HİKÂYE
reg('severus',dict(race=CAU,skin='#d8a888',hair='#1a1216',eye='#ff3a2a',mus=1.8,wt=.8,H=3.0,cy=.06,t=N(hollow=.8,bones=.9,jaw=.5,chin=.4,deep=.6,frown=.4,lipt=.3),brow={'w':1.1}),H('slick','#1a1216'),lambda s:crownr('#4a4450',0,.62)(s),lambda s:armor(s,'#3a3440','#b01818'))
reg('varro',dict(race=CAU,age=.75,skin='#c08a62',hair='#e8e0d8',eye='#6a8a9a',mus=1.9,shaved=1,t=N(square=.4,jaw=.4,hollow=.5,bags=.6,ncrook=.6,hump=.4),brow={'c':'#c8c0b8','w':1.4},paint=[(scar((.16,.50),(.40,-.30)),'#8a4a3a'),(scar((-.30,-.2),(-.5,-.5)),'#8a4a3a')]),B('long','#e8e0d8',l=.6),C('#5a4a3a'))
# ---------------- KENDİ SAVAŞÇIN: 6 saç x 4 sakal, renkleri oyunda değişir
BASE=dict(race={'caucasian':.8,'african':.1,'asian':.1},skin='#c98f6a',hair='#3a2414',eye='#4a3a28',mus=1.8,t=N(jaw=.5,square=.3,bones=.5,hollow=.3,browf=.4))
_h={'kisa':H('crop','#3a2414',L=.2),'uzun':H('long','#3a2414',L=1.2,cl=.5),'kel':lambda s:None,'topuz':chon('#3a2414'),'orgu':lambda s:(do_hair(s,'slick','#3a2414'),braid2x(s)),'ibik':H('tuft','#3a2414')}
_b={'yok':lambda s:None,'kisa':B('short','#3a2414'),'uzun':B('long','#3a2414',l=.6),'biyik':B('longst','#3a2414')}
def braid2x(s):
    i=s.id('#3a2414',contrast=1.35)
    for sg in (1,-1): s.strands(bundle(s.h.rng,[(sg*.76,-.2,-.8),(sg*.84,-.8,-.4),(sg*.70,-1.3,.1),(sg*.62,-1.9,.35)],.14,.10,n=600,wave=.28),i)
for a in _h:
    for b in _b: reg(f'c_{a}_{b}',dict(BASE,shaved=int(a in('kel','ibik'))),_h[a],_b[b],C('#8a2a22',v=.15))

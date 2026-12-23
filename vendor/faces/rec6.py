"""Düello modunun sonradan gelen 14 yüzü. belge: portre ya da kaynakta geçen görünüş, ötekiler yorum."""
from rec5 import *
def torc(c='#d8a83a'):   # Galyalı boyun halkası
    def f(s):
        i=s.id(c); shell(s,[(-1.42,.80,.30,-1.52),(-1.30,.82,.34,-1.54)],i,cut=lambda a,y:abs(a)<9,th=.10,dofit=False,metal=.75,alb=.8,rough=.25)
        for sg in (1,-1): ball(s,(sg*.17,-1.36,.40),(.11,.11,.10),i,metal=.75,alb=.8,rough=.25)
    return f
reg('manlius',dict(race=CAU,skin='#cc946a',hair='#1e1410',eye='#4a3524',mus=1.8,wt=.95,t=N(jaw=.5,rect=.3,hump=.6,nlong=.3,chin=.3)),H('crop','#1e1410',L=.2),B('stub','#1e1410'),torc(),C('#8a2a22',neck=-1.6))   # aldığı halka boynunda
reg('gaul',dict(race=CAU,skin='#e0a888',hair='#c88a3a',eye='#5a86a8',mus=2.2,wt=1.35,t=N(square=.6,jaw=.8,nbig=.5,wideeye=.4,browf=.6,neck=1.1),brow={'c':'#a06a2a','w':1.6}),H('long','#c88a3a',L=1.05,cl=.9),B('longst','#c88a3a'),torc(),C('#3a6a4a',neck=-1.6))
reg('sinuhe',dict(EG,skin='#a0623c',age=.35,mus=1.4,t=N(hollow=.3,long=.2,bags=.2)),EWIG('#1c1414'),B('goatee','#1c1414',l=.7,m=0),collarE('#1e6a8a','#d8a83a'))
reg('retenu',dict(race=TUR,skin='#b0744a',hair='#17100e',eye='#2e1c12',mus=2.2,wt=1.3,t=N(square=.6,jaw=.7,nbig=.6,hump=.6,browf=.8,neck=1),brow={'w':1.8}),H('curly','#17100e',L=.42),band('#b8502a',.52,.06),B('curly','#17100e',l=1.6),C('#c88a3a',neck=-1.45))
reg('hachiro',dict(JP,age=.25,skin='#c89064',mus=2.2,wt=1.4,H=3.45,cy=.32,t=N(square=.7,jaw=.8,wideeye=.4,browf=.7,nwide=.4),brow={'w':1.7}),kabuto('#4a2a1a',horn='kuwagata',lace='#d8a040'),B('full','#120e0e',l=.4))
def fcap(c,f_='#5a3a22'): return lambda s:furhat(f_,c)(s)
reg('mstislav',dict(race=CAU,age=.2,skin='#dca484',hair='#5a3a22',eye='#5a6a78',mus=1.8,wt=1.25,t=N(round=.3,wideeye=.6,cheeks=.4,nlong=.3)),fcap('#8a1a2a','#4a3020'),B('full','#5a3a22',l=.7),gi('#8a1a2a','#d8a83a',v=.1))   # kronik: iri gövdeli, kızıl yüzlü, iri gözlü
reg('rededya',dict(race=TUR,skin='#c08460',hair='#17100e',eye='#3a2a1c',mus=2.3,wt=1.5,t=N(square=.7,jaw=.9,neck=1.3,ncrook=.6,bones=.5),brow={'w':1.7}),H('crop','#17100e',L=.12),B('full','#17100e',l=.8),C('#3a3a36',neck=-1.7))
reg('bruce',dict(race=CAU,age=.3,skin='#d8a080',hair='#7a4a28',eye='#5a7a8a',mus=2,wt=1.15,t=N(square=.5,jaw=.7,bones=.7,nbig=.4,browf=.5,deep=.4)),coif('#8a929c'),crownr('#d8a83a'),B('short','#7a4a28'),C('#e0b030',neck=-1.45))   # belge: kafatası kalıbından yapılan yüz: geniş çene, çıkık elmacık
reg('bohun',dict(race=CAU,skin='#e2b498',hair='#8a5a30',eye='#5a7a9a',mus=1.5,wt=.9,t=N(oval=.3,jaw=.2,nlong=.3)),bascinet('#aab2bc'),B('stub','#8a5a30'),C('#2a4a9a',neck=-1.4))
def small(c): return lambda s:collar(s,c,-1.32,-1.0,.57,.06,-1.32,gap=16)
reg('jarnac',dict(race=CAU,age=.25,skin='#dca888',hair='#4a3020',eye='#4a5a4a',mus=1.3,wt=.8,t=N(long=.4,nlong=.6,thin=.3,hollow=.3)),H('crop','#4a3020',L=.2),B('full','#4a3020',l=.5),capf('#1c1820'),C('#2a2430',neck=-1.3),small('#e8e2d6'))
reg('chataigneraie',dict(race=CAU,skin='#d49c78',hair='#1a1210',eye='#3a2a1c',mus=2,wt=1.15,t=N(square=.5,jaw=.6,chin=.5,cleft=.5,neck=.8,bones=.3)),H('crop','#1a1210',L=.22),B('goatee','#1a1210',l=1,mst='handle'),C('#d8d0c0',neck=-1.3),small('#e8e2d6'))
reg('smith',dict(race=CAU,age=.25,skin='#d8a080',hair='#6a4024',eye='#5a6a5a',mus=1.7,wt=1.1,hl=dict(rec=.45),t=N(round=.2,nbig=.3,bones=.4,browf=.4)),H('crop','#6a4024',L=.24),B('full','#6a4024',l=1.0,mst='handle'),lambda s:armor(s,'#8a929c','#c89a3a'),small('#e8e2d6'))   # belge: 1616 New England haritasındaki portre, gür kare sakal
reg('turbashaw',dict(race=TUR,age=.2,skin='#c48c62',hair='#1a100c',eye='#3a2414',mus=1.9,H=3.5,cy=.34,t=N(jaw=.5,hump=.6,nlong=.4,bones=.4)),turban('#e8e2d4','#1e6a5a',1),B('longst','#1a100c'),B('short','#1a100c'),lambda s:armor(s,'#d8a83a','#8a1a1e'))
reg('lewis',dict(race=CAU,age=.15,skin='#dca484',hair='#3a2416',eye='#5a6a78',mus=2.2,wt=1.35,t=N(square=.6,jaw=.7,neck=1.3,ncrook=.5,round=.2)),H('slick','#3a2416'),B('stache','#3a2416'),lambda s:cloth(s,'#1c2a4a',neck=-1.75,v=.3))
NEW='manlius,gaul,sinuhe,retenu,hachiro,mstislav,rededya,bruce,bohun,jarnac,chataigneraie,smith,turbashaw,lewis'

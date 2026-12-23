"""Gerçek portre, fotoğraf ve büstlerle karşılaştırıldıktan sonra düzeltilen yüzler (öncekilerin üstüne yazar)."""
from rec4 import *
def redo(n,upd,*fs,t=None):
    k=dict(P[n][0]); k.update(upd); 
    if t: k['t']={**k.get('t',{}),**t}
    reg(n,k,*fs)
redo('commodus',dict(H=3.3,cy=.12),H('curly','#7a5226',L=.36),lion,B('curly','#7a5226',l=1.5),C('#8a5a2a'))      # Capitolini büstü: aslan postu, kıvırcık uzun sakal
redo('johnson',dict(skin='#6e3e22',shaved=0,hl=dict(rec=.2)),H('afro','#0a0808',L=.06),t=N(cheeks=.3))                              # fotoğraf: çok kısa saç, dolgun yüz
redo('robinson',dict(hl=dict(low=.0)),H('afro','#0e0a0a',L=.17),t=N(cheeks=.15,jaw=.1,bones=.4))                     # fotoğraf: kısa kabarık saç, bıyıksız
redo('sullivan',dict(hl=dict(rec=.35)),H('buzz','#1c1410'),B('handle','#1c1410'))                                    # fotoğraf: sıfıra yakın saç, kalın bıyık
redo('flowers',dict(hl=dict(rec=.3)),H('buzz','#0c0909'),t=N(long=.3))
redo('dempsey',dict(),H('crop','#15100e',L=.2),B('stub','#15100e'))
redo('billpoole',dict(H=2.85,cy=0),H('crop','#2a1a12',L=.24),B('longst','#2a1a12'),coat('#3a3230','#241c1c','#1c1a20'))    # fotoğraf: şapkasız, dalgalı saç, sarkık bıyık
def plaid(s):
    a=s.id('#d8ccb4'); b=s.id('#5a4a4a'); shell(s,dome(.52,.86,.36,-1.92,1.34),a,spec=.05,rough=.9)
    for k,(y,r,t) in enumerate([(.54,.90,-10),(.70,.96,-8),(.88,.90,-12),(1.04,.76,-8)]):
        ring(s,y,r,.42+(r-.86)*.4,-1.96,.115,a if k%2 else b,tilt=t,spec=.05,rough=.9)
        for q in np.radians(np.arange(-90,91,18)+k*9): c=rotx(np.array([[(r+.09)*math.sin(q),y,-.77+(1.19+.09)*math.cos(q)]]),t); ball(s,fit(s,c)[0],(.05,.07,.05),b if k%2 else a,spec=.05)
redo('kocayusuf',dict(shaved=0,H=3.05,cy=.12),H('crop','#2a1c16'),plaid,B('handle','#2a1c16'),coat('#2a2226','#1a1618','#4a3a3a'),t=N(cheeks=.3,neck=.2))   # fotoğraf: kareli sarık, uçları kalkık kalın bıyık
redo('musashi',dict(age=.5,hl=dict(rec=.8,low=-.02)),H('tied','#1e1614',knot=(0,.2,-1.85),tails=[[(0,.2,-1.85),(.3,-.3,-2.05),(.45,-1.0,-1.9)]],tr=(.17,.06)),B('wisp','#1e1614',l=.7),gi('#a83a28','#ece4d4'))   # Shimada portresi: açık alın, seyrek sakal, kızıl yelek
redo('ryoma',dict(hl=dict(rec=.45)),*[P['ryoma'][1]])
redo('hijikata',dict(),H('pomp','#0e0a0c'),H('long','#0e0a0c',L=.48),lambda s:(cloth(s,'#1a1a22',v=.1),collar(s,'#1a1a22',-1.42,-1.0,.58,.06,-1.36,gap=20),tube(s,[(-.3,-1.12,.13),(0,-1.2,.2),(.3,-1.12,.13)],.10,s.id('#ece6da'),dofit=False)))
def do_(s): i=s.id('#a83428',contrast=1.2); cloth(s,'#2a2430',v=.2); [ball(s,(sg*1.28,-1.68,-.62),(.5,.42,.6),i,metal=.3) for sg in (1,-1)]
redo('hanzo',dict(age=.7,hair='#c8c0b6',hl=dict(rec=1.5),brow={'c':'#8a827a','w':1.3}),chon('#b8b0a6'),B('long','#d4ccc2',l=.45,cl=.5),do_,lambda s:lapel(s,"#e8dcc0"))   # eski portre: kel tepe, ak sakal, kızıl zırh
redo('alexander',dict(hair='#6e4626',brow={'c':'#4a2e1a','w':1.1}),H('curly','#7a4e2a',L=.5),lambda s:armor(s,'#d8ccb0','#c8963e'),t=N(hump=.35,ndeep=.3,eyebig=.6,wideeye=.4))      # Pompei mozaiği: kahverengi dağınık saç, iri göz
redo('aischylos',dict(hl=dict(rec=.55)),H('curly','#6a5a4c',L=.24),B('curly','#6a5a4c',l=1.3),CH('#c8bca4'))
def cap2(s): i=s.id('#1c181c'); shell(s,[(.62,.90,.36,-1.96),(.70,.98,.40,-2.02),(.92,.92,.2,-1.9),(1.12,.6,-.2,-1.5),(1.18,.03,-.7,-.8)],i,spec=.05,rough=.9)
redo('bayard',dict(age=.3,hair='#1c1412'),H('wig','#1c1412',L=.95),cap2,lambda s:(cloth(s,'#5a1a1e',v=.1),collar(s,'#e8e0d0',-1.35,-1.05,.57,.06,-1.32,gap=0)),t=N(nlong=.7,jaw=.3))   # portre: küt siyah saç, siyah başlık, uzun burun
redo('gotz',dict(age=.55,wt=1.5,shaved=1,hl=dict(rec=1.2)),H('buzz','#5a4632'),B('curly','#5a4632',l=1.0),lambda s:(armor(s,'#7a828c'),collar(s,'#8a929c',-1.4,-1.0,.62,.12,-1.4,gap=0,metal=.7)),t=N(cheeks=.5,browf=.6))   # gravür: kel, tıknaz, gür sakal
redo('fiore',dict(),H('long','#5a3c24',L=.75),crownr('#d8a83a'),B('long','#5a3c24',l=1.0,cl=.8),lambda s:cloth(s,'#e0d4b8',v=.15))   # Getty yazması: taçlı usta, uzun sakal
redo('deon',dict(age=.45,H=3.3,cy=.24,wt=1.3),H('curly','#c8bca4',L=.4),hat3('#1c181c',None,'#ece6da'),lambda s:(cloth(s,'#1c1a20',v=.1),ruff('#f0eae0')(s)),t=N(cheeks=.4))   # 1792 portresi: siyah şapka, beyaz tüy, dantel yaka

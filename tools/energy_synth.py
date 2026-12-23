# ışın kılıcı sesleri: earshot kaynakları (laser/beam, zap/laser, water/sizzle, land/soft) + uğultu; ton hafif tutulur
import numpy as np, subprocess, os
from scipy.io import wavfile
from scipy.signal import butter,sosfilt
SR=44100; rng=np.random.default_rng(7)
def load(p):
    r,x=wavfile.read(p); x=x.astype(float)
    if x.ndim>1:x=x.mean(1)
    x/=np.abs(x).max(); n=int(len(x)*SR/r); return np.interp(np.linspace(0,len(x)-1,n),np.arange(len(x)),x)
S={k:load('src/'+k+'.wav') for k in ['beam_1','beam_2','zap_1','zap_2','zap_3','land_1','sizzle']}
bp=lambda x,a,b:sosfilt(butter(2,[a,b],'band',fs=SR,output='sos'),x)
lp=lambda x,a:sosfilt(butter(2,a,'low',fs=SR,output='sos'),x)
def rate(x,r):                        # zamanla değişen hız
    p=np.cumsum(r); return np.interp(p%(len(x)-1),np.arange(len(x)),x)
def hum(f,vib=0,det=1.006):           # iki testere: vuruşan alçak uğultu
    ph=np.cumsum(f)/SR; s=0
    for d,a in((1,1),(det,.9),(2.01,.35)): s=s+a*sum(np.sin(2*np.pi*k*ph*d)/k**.75 for k in range(1,11))
    return s/3.6
def env(n,a,peak,d): 
    t=np.arange(n)/n; e=np.where(t<peak,(t/peak)**a,((1-t)/(1-peak))**d); return e
def save(n,x,lvl):
    f=int(.004*SR); x[:f]*=np.linspace(0,1,f); f=int(.03*SR); x[-f:]*=np.linspace(1,0,f)
    x=np.tanh(x*1.3); x=x/np.abs(x).max()*lvl; wavfile.write('t.wav',SR,(x*32767).astype(np.int16))
    subprocess.run(['ffmpeg','-y','-v','error','-i','t.wav','-b:a','128k','out/'+n+'.mp3'],check=True); wavfile.write('out/'+n+'.wav',SR,(x*32767).astype(np.int16))
os.makedirs('out',exist_ok=True)
def swing(n,dur,f0,f1,peak,lv):       # dopler: yaklaşırken tizleşir, geçince kalınlaşır
    N=int(dur*SR); t=np.arange(N)/N; f=f0+(f1-f0)*np.exp(-((t-peak)/.17)**2)-12*t
    e=env(N,1.6,peak,1.7); x=lp(hum(f),2600)*.8+bp(rate(S['beam_1'],.55+.5*(f-f0)/(f1-f0)),160,2600)*.45
    x+=bp(rng.normal(size=N),500,1800)*.16*e**2; save(n,x*(.08+e),lv*.62)
for i,(a,b) in enumerate([(92,176),(98,205),(86,158)],1): swing(f'e_swing_{i}',.42+.03*i,a,b,.36,.72)
for i,(a,b) in enumerate([(66,150),(60,132)],1): swing(f'e_heavy_{i}',.68+.05*i,a,b,.42,.85)
for i in (1,2,3):                     # çarpışma: elektrik patlaması + cızırtı + uğultu titremesi, metal çınlaması yok
    N=int((.62+.05*i)*SR); t=np.arange(N)/SR; z=S[f'zap_{i}'][:N]; z=np.pad(z,(0,N-len(z)))
    gate=np.repeat((rng.random(N//260+1)<np.exp(-np.arange(N//260+1)/28)*1.05),260)[:N]
    cr=bp(rng.normal(size=N),900,5200)*lp(gate.astype(float),900)*np.exp(-t*4.5)
    h=lp(hum(np.full(N,[104,118,96][i-1])*(1+.05*np.sin(2*np.pi*27*t))),1300)*np.exp(-t*5)*(1+.6*np.sin(2*np.pi*31*t))
    k=np.sin(2*np.pi*np.cumsum(60+90*np.exp(-t*40))/SR)*np.exp(-t*17)
    save(f'e_clash_{i}',lp(z,3800)*np.exp(-t*9)*.45+cr*.8+h*.8+k*.9,.62)
for i in (1,2):                       # yakan kesik: kısa vızıltı, cos eden et, tok darbe
    N=int((.75+.1*i)*SR); t=np.arange(N)/SR; s=S['sizzle']; s=np.pad(s[:N],(0,max(0,N-len(s))))
    b=bp(rate(S['beam_2'],np.full(N,.7+.12*i)),200,2400)*np.exp(-t*13); l=S['land_1'][:N]; l=np.pad(l,(0,N-len(l)))
    save(f'e_burn_{i}',bp(s,700,7000)*np.minimum(1,t/.03)*np.exp(-t*3.6)*1.1+b*.9+l*.8+lp(hum(np.full(N,80.)),700)*np.exp(-t*12)*.6,.85)
N=int(.8*SR); t=np.arange(N)/N; save('e_on',lp(hum(58+62*np.minimum(1,t*3.2)**.6),1500)*np.minimum(1,t*9)*(1-t)**1.1+bp(rng.normal(size=N),900,4200)*np.exp(-t*22)*.5,.42)

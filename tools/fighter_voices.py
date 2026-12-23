# kaynaklar: earshot make --sound <id> --n 3 --mono -o src/<id, / yerine _>.wav  (gasp/breath cough/person sigh/person blow/puff heart/beat cloth/rustle cloth/tear chain/rattle punch/body leather/grab swipe/cloth step/pebbles)
# savaşçı sesleri ve üst baş sesleri: earshot kayıtlarından kırpılır, kalınlaştırılır, katmanlanır.  python3 make.py <kaynak klasörü> <çıktı>
import numpy as np, subprocess, os, sys
from scipy.io import wavfile
from scipy.signal import butter, sosfilt
SR=44100; src,out=sys.argv[1:3]; os.makedirs(out,exist_ok=True)
def load(n):
    r,x=wavfile.read(f'{src}/{n}.wav'); x=x.astype(float); x=x.mean(1) if x.ndim>1 else x; x/=np.abs(x).max(); return np.interp(np.linspace(0,len(x)-1,int(len(x)*SR/r)),np.arange(len(x)),x)
def rate(x,k): return np.interp(np.arange(0,len(x)-1,k),np.arange(len(x)),x)
def lp(x,f): return sosfilt(butter(2,f,'low',fs=SR,output='sos'),x)
def hp(x,f): return sosfilt(butter(2,f,'high',fs=SR,output='sos'),x)
def burst(x,dur,pre=.02,q=.12):                       # en yüksek anın çevresi
    e=np.convolve(np.abs(x),np.ones(441)/441,'same'); p=int(np.argmax(e)); th=e[p]*q; a=p
    while a>0 and e[a]>th and p-a<.18*SR: a-=1
    a=max(0,a-int(pre*SR)); return x[a:a+int(dur*SR)].copy()
def fit(x,n): return np.pad(x[:n],(0,max(0,n-len(x))))
def save(n,x,lvl,fade=.06):
    x=x-x.mean(); f=int(.003*SR); x[:f]*=np.linspace(0,1,f); f=min(len(x)//2,int(fade*SR)); x[-f:]*=np.linspace(1,0,f)**1.5
    x=x/np.abs(x).max()*lvl; wavfile.write('/tmp/t.wav',SR,(x*32767).astype(np.int16)); subprocess.run(['ffmpeg','-y','-v','error','-i','/tmp/t.wav','-ac','1','-b:a','112k',f'{out}/{n}.mp3'],check=True)
def mix(*L):
    n=max(len(x) for x,_ in L); return sum(fit(x,n)*g for x,g in L)
for i in (1,2,3):
    c=rate(burst(load(f'cough_person_{i}'),.30,.004,.45),.80); save(f'v_hurt_{i}',lp(c,4200)*np.exp(-np.arange(len(c))/SR*3.2),.62)          # kesik "hıh"
    c=rate(burst(load(f'cough_person_{i}'),.46,.004,.4),.66); b=rate(burst(load(f'blow_puff_{i}'),.4),.7); save(f'v_heavy_{i}',mix((lp(c,3000),1),(lp(b,2400),.45)),.72,.16)
    save(f'v_effort_{i}',lp(rate(burst(load(f'blow_puff_{i}'),.26,.01),.86),3400),.5,.12)                                              # savururken nefes
    save(f'v_gasp_{i}',lp(rate(load(f'gasp_breath_{i}'),.8),5200)[:int(.9*SR)],.5,.25)
    save(f'cloth_{i}',load(f'cloth_rustle_{i}')[:int(.4*SR)],.5,.1)
    k=load(f'punch_body_{i}'); save(f'kick_{i}',mix((rate(k,.72),1),(burst(load(f'leather_grab_{i}'),.2),.35)),.85,.12)
for i in (1,2):
    s=load(f'sigh_person_{i}'); save(f'v_die_{i}',mix((lp(rate(burst(load(f'cough_person_{i}'),.4),.6),2600),1),(np.concatenate([np.zeros(int(.3*SR)),lp(rate(s,.72),2600)[:int(1.3*SR)]]),.55)),.7,.5)
    save(f'mail_{i}',hp(burst(load(f'chain_rattle_{i}'),.34,.005),500),.5,.14)
    save(f'tear_{i}',burst(load(f'cloth_tear_{i}'),.38),.5,.12)
    save(f'sandthrow_{i}',mix((hp(load(f'step_pebbles_{i}'),900)[:int(.5*SR)],.8),(rate(load(f'swipe_cloth_{i}'),.85)[:int(.5*SR)],.7)),.6,.2)
h=load('heart_beat'); e=np.convolve(np.abs(h),np.ones(2205)/2205,'same'); a=max(0,int(np.argmax(e[:SR]>e.max()*.25))-900); save('heart',lp(h[a:a+int(.62*SR)],420),.85,.15)

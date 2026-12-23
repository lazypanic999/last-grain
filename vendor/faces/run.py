from rec import *
from rec2 import *
from rec3 import *
from rec4 import *
from rec5 import *
from rec6 import *
if __name__=='__main__':
    names=sys.argv[1].split(',') if len(sys.argv)>1 and sys.argv[1]!='all' else list(P); os.makedirs('/tmp/mh/out',exist_ok=True)
    for n in names:
        k,f=P[n]; t=time.time()
        try:
            s=Scene3(k); body(s); f(s); a,b=s.shoot('/tmp/mh/out/'+n,cy=k.get('cy',0),H=k.get('H',2.85),yaw=k.get('yaw',24)); o,top,lev,I=pixelate(s,a,b); 
            if n[:2]=='c_':   # renk değiştirilebilir: sınıf, ton, kenar ışığı
                cls=np.zeros(len(s.ramps)+1,int); 
                for kk,v in dict(sk=1,lip=2,flush=3,stub=4,sock=5,shv=6,bc=10).items(): cls[getattr(s,kk)]=v
                ir,pu,wh=s.eyeids; cls[ir],cls[pu],cls[wh]=7,8,9
                for q in range(s.bc+1,len(s.ramps)+1): cls[q]=10
                cls[s.cl]=11; ix=np.zeros((PH,PW,4),np.uint8); ix[...,0]=cls[top]*20; ix[...,1]=lev*30; ix[...,2]=s.rimlv*100; ix[...,3]=(top>0)*255; Image.fromarray(ix[:,::-1]).save(f'/tmp/mh/out/{n}_x.png')
            o=outline(o)[:,::-1]; Image.fromarray(o).save(f'/tmp/mh/out/{n}.png'); print(n,round(time.time()-t,1),flush=True)
        except Exception as e:
            import traceback; print('HATA',n); traceback.print_exc()

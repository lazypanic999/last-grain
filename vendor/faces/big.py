from rec6 import *
import json
if __name__=='__main__':
    O='/tmp/mh/big/'; os.makedirs(O,exist_ok=True)
    for n in sys.argv[1].split(','):
        k,f=P[n]; t=time.time()
        try:
            s=Scene3(k); body(s); f(s); H0=k.get('H',2.85); c0=k.get('cy',0); top=c0+H0/2; H=max(3.5,H0+.35); a,b=s.shoot(O+n,cy=top+.06-H/2,H=H,yaw=k.get('yaw',24),samples=int(os.environ.get('SP','20'))); o,tp,lev,I=pixelate(s,a,b,dither=.32)
            ir,pu,wh=s.eyeids; e=np.argwhere(np.isin(tp,[ir,pu,wh])); json.dump([[int(PW-1-x),int(y)] for y,x in e],open(O+n+'.json','w'))
            if n[:2]=='c_':
                cls=np.zeros(len(s.ramps)+1,int)
                for kk,v in dict(sk=1,lip=2,flush=3,stub=4,sock=5,shv=6,bc=10).items(): cls[getattr(s,kk)]=v
                cls[ir],cls[pu],cls[wh]=7,8,9
                for q in range(s.bc+1,len(s.ramps)+1): cls[q]=10
                cls[s.cl]=11; ix=np.zeros((PH,PW,4),np.uint8); ix[...,0]=cls[tp]*20; ix[...,1]=lev*30; ix[...,2]=s.rimlv*100; ix[...,3]=(tp>0)*255; Image.fromarray(ix[:,::-1]).save(O+n+'_x.png')
            o=outline(o)[:,::-1]; Image.fromarray(o).save(O+n+'.png'); print(n,round(time.time()-t,1),flush=True)
        except Exception as e:
            import traceback; print('HATA',n); traceback.print_exc()

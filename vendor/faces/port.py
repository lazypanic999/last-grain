from face import *
from PIL import Image
import colorsys, time, sys
PW,PH,Q=[int(v) for v in os.environ.get('PX','64,72,4').split(',')]
# ---- renk rampaları (OKLab)
def lin(c): c=np.asarray(c,float); return np.where(c<=.04045,c/12.92,((c+.055)/1.055)**2.4)
def srgb(c): c=np.clip(c,0,1); return np.where(c<=.0031308,c*12.92,1.055*c**(1/2.4)-.055)
M1=np.array([[.4122214708,.5363325363,.0514459929],[.2119034982,.6806995451,.1073969566],[.0883024619,.2817188376,.6299787005]])
M2=np.array([[.2104542553,.7936177850,-.0040720468],[1.9779984951,-2.4285922050,.4505937099],[.0259040371,.7827717662,-.8086757660]])
def oklab(rgb): return M2@np.cbrt(M1@lin(rgb))
def unok(l): return srgb(np.linalg.inv(M1)@((np.linalg.inv(M2)@l)**3))
def hx(h): h=h.lstrip('#'); return np.array([int(h[i:i+2],16)/255 for i in (0,2,4)])
def ramp(h,n=8,lo=.13,gain=1.32,warm=1,sat=1):
    """n ton: gölge mora ve maviye, ışık sarıya kayar"""
    L,a,b=oklab(hx(h)); C=math.hypot(a,b)*sat; H=math.atan2(b,a); out=[]
    top=min(.97,max(L*gain,L+.12)); t0=np.linspace(0,1,n)
    for t in t0:
        l=lo*(.6+.4*L)+(top-lo*(.6+.4*L))*t**.92; c=C*(.62+.42*math.sin(math.pi*min(1,t*.9+.1)))*(1-.12*t)
        A,B=math.cos(H)*c,math.sin(H)*c; s=(1-t)**1.5*warm*min(1,.35+C*8); o=np.array([l,A+s*.016,B-s*.026+t*t*.008*warm])
        while (np.linalg.inv(M1)@((np.linalg.inv(M2)@o)**3)).max()>1.001 and abs(o[1])+abs(o[2])>.002: o[1:]*=.94
        out.append(unok(o))
    return np.array(out)
RIM=hx('#8fb6dc')
class Scene3:
    def __init__(s,p):
        reset(); s.p=p; s.h=Head(p); s.ramps=[]; s.objs=[]; s.meta=[]; s.S=bpy.context.scene
    def id(s,col,**k):
        """yeni malzeme no'su"""
        g=k.pop('contrast',1); s.ramps.append(ramp(col,**k)); s.meta.append(dict(g=g)); return len(s.ramps)
    def matl(s,i,alb=.55,rough=.5,spec=.3,metal=0,attr=None):
        m=mat(f'm{len(bpy.data.materials)}',(alb,)*3,rough=rough,spec=spec,metal=metal); m['pid']=i; nt=m.node_tree; b=nt.nodes['Principled BSDF']; out=nt.nodes['Material Output'] if 'Material Output' in nt.nodes else [n for n in nt.nodes if n.type=='OUTPUT_MATERIAL'][0]
        e=nt.nodes.new('ShaderNodeEmission'); e.name='IDE'
        if attr:
            a=nt.nodes.new('ShaderNodeAttribute'); a.attribute_name=attr; nt.links.new(a.outputs['Color'],e.inputs[0]); 
            c=nt.nodes.new('ShaderNodeAttribute'); c.attribute_name='alb'; nt.links.new(c.outputs['Color'],b.inputs['Base Color'])
        else: e.inputs[0].default_value=(i*4/255,)*3+(1,)
        return m
    def add(s,V,F,i,smooth=True,sub=0,**k): return mesh('o',V,F,s.matl(i,**k),smooth=smooth,sub=sub)
    def strands(s,P,i,rad=.011,tip=.35,**k):
        k={'alb':.42,'rough':.38,'spec':.5,**k}; return hair('h',P,rad,s.matl(i,**k),tip)
    def shoot(s,path,yaw=27,pitch=-2,cy=0,H=2.95,cx=0,samples=28,key=1):
        S=s.S; light('k',(-3.8,4.6,5.2),(0,0,0),1.6,560*key,(1,0,0)); light('k2',(5,-1,8),(0,-.3,0),5,95*key,(1,0,0))
        light('r',(4.2,2.6,-6),(0,.1,-.3),1.4,1000,(0,0,1)); light('r2',(-6,2,-6),(0,.1,-.3),1.4,420,(0,0,1)); world((1,0,0),.05)
        camera((cx,cy,-.35),H,PW*Q,PH*Q,yaw,pitch); S.cycles.samples=samples; S.render.image_settings.color_depth='16'; S.view_settings.view_transform='Raw'; render(path+'_s.png')
        for m in bpy.data.materials:
            nt=m.node_tree; o=[n for n in nt.nodes if n.type=='OUTPUT_MATERIAL'][0]; nt.links.new(nt.nodes['IDE'].outputs[0],o.inputs['Surface'])
        S.world.node_tree.nodes['Background'].inputs[1].default_value=0; S.cycles.samples=1; S.cycles.filter_width=.01; S.render.film_transparent=True; render(path+'_i.png')
        a=imread(path+'_s.png'); b=imread(path+'_i.png'); return a,b
def imread(f):
    im=bpy.data.images.load(f,check_existing=False); im.colorspace_settings.name='Non-Color'; w,h=im.size; a=np.empty(w*h*4,'f'); im.pixels.foreach_get(a); bpy.data.images.remove(im); return a.reshape(h,w,4)[::-1]
BAY=np.array([[0,2],[3,1]])/4-.375
def pixelate(s,a,b,dither=.30):
    expo=s.p.get('expo') or 1+max(0,.68-oklab(hx(s.p.get('skin','#c98f6a')))[0])*2.6
    H,W=PH,PW; ids=np.rint(b[...,0]*255/4).astype(int); ids[b[...,3]<.5]=0
    f=lambda x:x.reshape(H,Q,W,Q,-1).transpose(0,2,1,3,4).reshape(H,W,Q*Q,-1)
    I=f(ids)[...,0]; A=f(a[...,:3]); n=len(s.ramps)+1
    cnt=np.stack([(I==k).sum(2) for k in range(n)],2); cnt=cnt.astype(float)
    for k,m in enumerate(s.meta): cnt[...,k+1]*=m.get('pri',1)
    top=cnt.argmax(2); w=(I==top[...,None])[...,None]; v=(A*w).sum(2)/np.maximum(w.sum(2),1)
    key=v[...,0]*expo; rim=v[...,2]; out=np.zeros((H,W,4),np.uint8); lev=np.zeros((H,W),int); s.rimlv=np.zeros((H,W),int)
    yy,xx=np.mgrid[0:H,0:W]; d=BAY[yy%2,xx%2]*dither
    for k in range(1,n):
        m=top==k; R_=s.ramps[k-1]; N=len(R_)
        if not m.any(): continue
        g=s.meta[k-1]['g']; t=np.clip(np.clip(key,0,None)**.62*1.12,0,1); t=np.clip((t-.42)*g+.42,0,1); q=np.clip(np.floor(t*(N-1)+.5+d),0,N-1).astype(int)
        lev[m]=q[m]; col=R_[q]
        rr=rim*(.8 if k!=s.shv else .5); lv=np.where(rr>.62,2,np.where(rr>.34,1,0)); 
        for z,mixv in ((1,.26),(2,.55)): c2=col*(1-mixv)+RIM*mixv; u=(lv==z)&(q<N*.62); col=np.where(u[...,None],c2,col)
        out[m,:3]=np.rint(col*255)[m]; out[m,3]=255; s.rimlv[m]=np.where(q<N*.62,lv,0)[m]
    ir,pu,wh=s.eyeids
    for y in range(H):
        for x in range(W):
            if top[y,x]==wh: q=max(3,min(lev[y,x],5)); lev[y,x]=q; out[y,x,:3]=np.rint(s.ramps[wh-1][q]*255)
            elif top[y,x]==ir: q=max(3,lev[y,x]); lev[y,x]=q; out[y,x,:3]=np.rint(s.ramps[ir-1][q]*255)
    # tek kalan pikselleri temizle
    for _ in range(2):
        for y in range(1,H-1):
            for x in range(1,W-1):
                if not top[y,x]: continue
                nb=[(y-1,x),(y+1,x),(y,x-1),(y,x+1)]
                if all(top[j,i]==top[y,x] and abs(lev[j,i]-lev[y,x])>=1 for j,i in nb) and len({lev[j,i] for j,i in nb})==1: out[y,x]=out[y,x-1]; lev[y,x]=lev[y,x-1]
    return out,top,lev,I
def outline(out,col=(14,9,14)):
    a=out[...,3]>0; p=np.pad(a,1); n=p[:-2,1:-1]|p[2:,1:-1]|p[1:-1,:-2]|p[1:-1,2:]; e=n&~a; out[e]=(*col,255); return out
# ---- yüz parçaları
def rz(r): return r[:,2]
def az(r): return np.degrees(np.arctan2(np.abs(r[:,0]),r[:,2]-(-.62)))   # 0 ön, 180 arka
def hairline(r,rec=0,low=0,peak=0):
    """saç çizgisinin yüksekliği; rec: açılma, peak: alın ortası sivri"""
    a=az(r); x=[0,12,24,36,48,58,70,82,92,112,126,150,180]; y=[.66-peak*.12+rec*.16,.69+rec*.22,.74+rec*.42,.66+rec*.6,.42+rec*.5,.12+rec*.25,-.02,-.18,.12,.12,-.3,-.72,-.8]
    return np.interp(a,x,y)-low
def scalp(**k): return lambda r:(r[:,1]>hairline(r,**k))&(r[:,1]>-1.0)&~((np.abs(r[:,0])>.70)&(r[:,1]<.12)&(r[:,2]<-.45)&(r[:,2]>-1.0))
def beardzone(r,cheek=0,neck=-1.32,side=1):
    x=np.abs(r[:,0]); y=r[:,1]; z=r[:,2]
    line=np.interp(z,[-.62,-.35,-.05,.15,.4],[.0,-.42+cheek,-.56+cheek,-.62+cheek*.6,-.60])
    lip=(x<.27)&(y>-.86)&(y<-.62)&(z>.1); mus=(x<.30)&(y>-.66)&(y<-.50)&(z>.15)
    ok=(y<line)&(y>neck)&(z>-.66)&~lip&~((y>-.62)&(x<.3)&(z>.1))
    return ok if side else ok&(z>-.12)
def mouzone(r): x=np.abs(r[:,0]); return (x<.33-(np.clip(-.5-r[:,1],0,.2)*-.3))&(r[:,1]>-.665)&(r[:,1]<-.51)&(r[:,2]>.12)
def lips(r): x=np.abs(r[:,0]); return (x<.265)&(r[:,2]>.14)&(r[:,1]>-.835+x*.25)&(r[:,1]<-.655-x*.18)
def body(s):
    p=s.p; h=s.h; sk=p.get('skin','#c98f6a'); s.sk=s.id(sk,sat=1.05 if oklab(hx(sk))[0]>.62 else .9)
    L,a,b=oklab(hx(sk)); mk=lambda l,da,db:'#'+''.join('%02x'%int(round(v*255)) for v in unok(np.array([L*l,a+da,b+db])))
    s.lip=s.id(p.get('lipc') or mk(.86,.022,.0) if L>.5 else mk(.92,.018,-.002)); s.flush=s.id(mk(.975,.012,.0)); s.stub=s.id(mk(.80 if 'under' in str(p.get('sh','')) else .84,-.012,-.022) if L>.5 else mk(.86,-.004,-.012)); s.sock=s.id(mk(.88,.014,-.016)); s.shv=s.id(mk(.76,-.014,-.03)if L>.5 else mk(.74,-.004,-.01))
    FC=np.array([R[f].mean(0) for f in HF]); x=np.abs(FC[:,0]); y=FC[:,1]; z=FC[:,2]; Z=np.full(len(FC),s.sk); A=np.full(len(FC),.55)
    if p.get('fem',0)<.5 and p.get('stubble',1): Z[beardzone(FC)|mouzone(FC)]=s.stub
    fl=((x<.16)&(y>-.5)&(y<-.22)&(z>.25))|((np.hypot(x-.42,(y+.32)*1.2)<.17)&(z>-.1)); Z[fl]=s.flush
    so=(np.hypot((x-.30)*.8,(y-.0)*1.3)<.18)&(z>-.1); Z[so]=s.sock
    if p.get('shaved'): Z[scalp(**p.get('hl',{}))(FC)]=s.shv
    Z[lips(FC)]=s.lip; A[lips(FC)]=.45 if L>.5 else .5
    for fn,c in p.get('paint',[]): i=s.id(c); Z[fn(FC)]=i
    m=s.matl(0,attr='zid',rough=.42,spec=.42); o=mesh('b',h.V,HF,m)
    for nm,val in (('zid',Z*4/255),('alb',A)):
        t=o.data.color_attributes.new(nm,'FLOAT_COLOR','CORNER'); t.data.foreach_set('color',np.repeat(np.c_[val,val,val,np.ones(len(val))],4,axis=0).astype('f').ravel())
    md=o.modifiers.new('s','SUBSURF'); md.render_levels=2; md.levels=2
    # göz küreleri: ak, iris, bebek
    wh=s.id('#d8cfc4',warm=.6); ir=s.id(p.get('eye','#5a3a20'),gain=1.5); pu=s.id('#0a0608',gain=1.05); s.meta[pu-1]['pri']=1.1; s.meta[ir-1]['pri']=1.5; s.meta[wh-1]['pri']=1.15
    g=np.array(p.get('gaze',(.38,-.03,1.)),float); g/=np.linalg.norm(g); s.g=g
    for sd,e in (('l',h.el),('r',h.er)):
        v=h.V[verts(f'helper-{sd}-eye')]; c=(v.min(0)+v.max(0))/2; rad=(v.max(0)-v.min(0))[:2].mean()/2
        n1,n2=30,40; th=np.linspace(0,np.pi,n1+1); ph=np.linspace(0,2*np.pi,n2,endpoint=False); e1=np.cross(g,[0,1,0]); e1/=np.linalg.norm(e1); e2=np.cross(e1,g)
        P=np.array([c+rad*1.0*(np.cos(t)*g+np.sin(t)*(np.cos(q)*e1+np.sin(q)*e2)) for t in th for q in ph]); 
        for i,(t0,t1) in ((pu,(0,3)),(ir,(3,6)),(wh,(6,n1))):
            F=[(a*n2+b,(a+1)*n2+b,(a+1)*n2+(b+1)%n2,a*n2+(b+1)%n2) for a in range(t0,t1) for b in range(n2)]; s.add(P,F,i,rough=.15,spec=.6,alb=.8 if i==wh else .5)
    s.eyeids=(ir,pu,wh)
    # kaşlar
    br=p.get('brow',{}); bc=s.id(br.get('c') or p.get('hair','#2a1a12')); s.bc=bc; th=br.get('w',1); 
    for sd in (-1,1):
        def msk(r): x=r[:,0]*sd; y0=np.interp(x,[.06,.2,.36,.50],[.085,.145,.18,.10])+br.get('dy',0)*(1 if br.get('sd',sd)==sd else 0); return (x>.08)&(x<.47)&(np.abs(r[:,1]-y0)<(.026*th+.008)*np.interp(x,[.08,.3,.47],[1.15,1,.45]))&(r[:,2]>-.1)
        q,r,n,_=h.sample(int(420*th),msk); P=h.grow(q,n,.07*(.6+.5*th),lambda P,t:np.c_[np.full(len(P),sd*.9),np.full(len(P),.3-.5*t),np.full(len(P),-.5)],k=5,grav=.05,lift=.12,clump=.2,hug=.008); s.strands(P,bc,.009*br.get('r',1),alb=.3)

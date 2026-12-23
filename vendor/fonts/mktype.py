# Rasterizes OFL fonts to 1-bit glyph sheets -> js/type.js data
from PIL import Image,ImageDraw,ImageFont
import base64,json,sys
D=sys.argv[1] if len(sys.argv)>1 else 'vendor/fonts/ttf'  # TTF klasörü; depo kökünden çalıştır
CH=''.join(chr(c) for c in range(33,127))+'ÇĞİÖŞÜçğıöşüâîûÂÎÛéèêëáàäåæøóòôúùñíìïßÉÅÄØÆñō ūŌāĀē'.replace(' ','')+'“”‘’–—…·«»×°'
def F(n,s,ax):
    f=ImageFont.truetype(f'{D}/{n}.ttf',s)
    if ax: f.set_variation_by_axes(ax)
    return f
fonts={'title':('Cinzel',46,[800],0),'head':('Cinzel',23,[800],0),'cap':('Cinzel',14,[800],1),'quote':('EBI',25,[600],0),'body':('EBGaramond',17,[600],0),'small':('Literata',13,[12,600],0),
 'ui':('RobotoSerif',13,[70,8,650,0],0.35),'h2':('Cinzel',20,[800],0),'h3':('Cinzel',30,[800],0),'h4':('Cinzel',41,[900],0),'h5':('Cinzel',58,[900],0)}
TIGHT={'small','body','ui','cap','head','h2','h3'}
CAPS={'ui','h2','h3','h4','h5'}
out={}
def pack(im):
    w,h=im.size;px=im.load();b=bytearray((w*h+7)//8)
    for y in range(h):
        for x in range(w):
            if px[x,y]: b[(y*w+x)>>3]|=128>>((y*w+x)&7)
    return bytes(b)
for k,(n,s,ax,tr) in fonts.items():
    f=F(n,s,ax);asc,desc=f.getmetrics();G={};data=bytearray()
    for c in dict.fromkeys(CH):
        if k in CAPS and c.upper()!=c: continue
        l,t,r,b=f.getbbox(c,mode='1');w,h=r-l,b-t
        if w<=0 or h<=0: continue
        im=Image.new('1',(w,h),0);d=ImageDraw.Draw(im);d.fontmode='1';d.text((-l,-t),c,font=f,fill=1)
        _ink=im.getbbox()
        if not _ink: continue
        im=im.crop(_ink);l+=_ink[0];t+=_ink[1];w,h=im.size
        G[c]=[w,h,l,t,round(f.getlength(c,mode='1')+tr),len(data)];data+=pack(im)
        if k in TIGHT: G[c][2]=0;G[c][4]=w+{'cap':2,'head':2,'h2':2,'h3':2}.get(k,2 if k=='ui' and c in 'IİHMN1' else 1)
    out[k]={'asc':asc,'h':asc+desc,'sp':round(f.getlength(' ')+tr)+(1 if k in TIGHT else 0),'g':G,'d':base64.b64encode(bytes(data)).decode()}
f=ImageFont.truetype(f'{D}/Yuji.ttf',22);K={}
for name,s in [('ganryu','巌流島')]:
    for i,c in enumerate(s):
        im=Image.new('1',(24,26),0);d=ImageDraw.Draw(im);d.fontmode='1';d.text((1,-3),c,font=f,fill=1);K[name+str(i)]=[24,26,base64.b64encode(pack(im)).decode()]
js='''// Piksel yazı tipleri: Cinzel, EB Garamond, Literata ve Roboto Serif'ten (SIL Open Font License 1.1) 1 bit piksel olarak üretildi.
// Kanji: Yuji Boku (OFL 1.1). Lisans ve üretim: vendor/fonts/README.md
export const FONTS = '''+json.dumps(out,ensure_ascii=False,separators=(',',':'))+''';
export const KANJI = '''+json.dumps(K,separators=(',',':'))+''';
'''
open('js/type.js','w').write(js);print(len(js))

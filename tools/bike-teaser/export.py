import sys,re,zlib
from PIL import Image,ImageFilter,ImageChops
import numpy as np
P=sys.argv[1]
X0,X1,Y0,Y1=300,2780,320,1800
def bloom(base,mask):
    """Add camera-like bloom from the lamps only: a tight core and two faint, wider falloffs."""
    b=np.asarray(base).astype(np.float32)/255;m=mask.convert('RGB')
    g=np.zeros(b.shape[:2]+(3,),np.float32)
    for r,k in((5,.55),(16,.42),(48,.34)):
        g+=np.asarray(m.filter(ImageFilter.GaussianBlur(r))).astype(np.float32)/255*k
    g*=np.array([.55,1,.98],np.float32)
    p=b[...,:3]*b[...,3:];p=p+g*(1-p);a=np.maximum(b[...,3],g.max(2));a=np.maximum(a,p.max(2))
    return Image.fromarray((np.dstack([p/np.maximum(a,1e-4)[...,None],a]).clip(0,1)*255+.5).astype('uint8'),'RGBA')
crop=lambda n:Image.open(n+'.png').convert('RGBA').crop((X0,Y0,X1,Y1))
layers={'off':crop('off'),'spin':crop('spin'),'lit':bloom(crop('lit'),Image.alpha_composite(Image.new('RGBA',(X1-X0,Y1-Y0),(0,0,0,255)),crop('mask')))}
for k,im in layers.items():
    for w in(1000,1800,2400):
        im.resize((w,round(w*im.height/im.width)),3).save(f'{P}/src/images/bike-{k}-{w}.webp',quality=82,alpha_quality=88,method=5)
# reflection in a wet floor: smeared vertically more than sideways
r=Image.open('refl.png').convert('RGBA').crop((X0,1700,X1,2300));r=r.resize((1240,75),4).filter(ImageFilter.GaussianBlur(2)).resize((2480,600),3)
a=np.array(r).astype(float);f=np.clip(1-np.linspace(0,1,a.shape[0])/.95,0,1)**1.4*.8;a[...,3]*=f[:,None]
o=Image.fromarray(a.astype('uint8')).resize((1000,round(1000*600/2480)),3);o.save(f'{P}/src/images/bike-reflection.webp',quality=74,method=6)
# logo
d=open(P+'/assets/Hyron Electric Logo.ai','rb').read()
for m in re.finditer(rb'stream\r?\n',d):
    s=m.end();e=d.find(b'endstream',s)
    try:t=zlib.decompressobj().decompress(d[s:e])
    except Exception:continue
    if b'636.9317 1169.1294 cm' in t:break
t=t.decode('latin1').replace('\r','\n')
blocks=re.findall(r'1 0 0 1 ([\d.]+) ([\d.]+) cm\n(.*?)\nf\n',t,re.S)
def conv(b,L,T):
    ox,oy=float(b[0]),float(b[1]);out=''
    for l in b[2].split('\n'):
        q=l.split()
        if not q:continue
        if q[-1]=='h':out+='Z';continue
        n=list(map(float,q[:-1]));n=[round(ox+v-L if i%2==0 else T-(oy+v),2) for i,v in enumerate(n)]
        out+=q[-1].upper()+' '.join(f'{v:g}' for v in n)
    return out if out.endswith('Z') else out+'Z'
L=441.7;T=1169.13
Y,R,O,N,H,S=[conv(b,L,T) for b in blocks[:6]]
svg='<svg class="logo" viewBox="0 0 553.13 72.51" role="img" aria-label="HYRON">\n'+''.join(f'  <path class="logo__letter" fill="currentColor" d="{p}"/>\n' for p in(H,Y,R,O,N))+f'  <path class="logo__shard" fill="#08F9EC" d="{S}"/>\n</svg>\n'
open('logo.svg','w').write(svg)
i=next(k for k,b in enumerate(blocks) if b[0]=='204.636')
bx,by=230.34-113.087,1566.3604+133.043
h,s=conv(blocks[i],bx,by),conv(blocks[i+1],bx,by)
open(P+'/public/favicon.svg','w').write(f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 133.04 133.04"><rect width="133.04" height="133.04" rx="19.96"/><path fill="#fff" d="{h}"/><path fill="#08F9EC" d="{s}"/></svg>\n')

import sys,re,zlib
from PIL import Image,ImageFilter,ImageChops
import numpy as np
P=sys.argv[1]
X0,X1,Y0,Y1=300,2780,320,1800
for k in('off','lit'):
    im=Image.open(k+'.png').convert('RGBA').crop((X0,Y0,X1,Y1))
    for w in(1000,1800):
        o=im.resize((w,round(w*im.height/im.width)),Image.LANCZOS);o.save(f'{P}/src/images/bike-{k}-{w}.webp',quality=84,alpha_quality=90,method=6)
        print(o.size)
r=Image.open('refl.png').convert('RGBA').crop((X0,1700,X1,2300)).filter(ImageFilter.GaussianBlur(9))
a=np.array(r).astype(float);f=np.clip(1-np.linspace(0,1,a.shape[0])/.85,0,1)**1.6*.6;a[...,3]*=f[:,None]
o=Image.fromarray(a.astype('uint8')).resize((1000,round(1000*600/2480)),Image.LANCZOS);o.save(f'{P}/src/images/bike-reflection.webp',quality=70,method=6);print(o.size)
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

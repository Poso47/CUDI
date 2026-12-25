# Gerenderte Tiere im Stil des Spiels: satter, dunkler Umriss. tierpack.py <Ordner> <Ziel> <Kante> [Umriss=2.4]
import sys,glob,os
from PIL import Image,ImageFilter,ImageEnhance
from collections import defaultdict
Q,Z,K=sys.argv[1],sys.argv[2],int(sys.argv[3]); U=float(sys.argv[4]) if len(sys.argv)>4 else 2.4; os.makedirs(Z,exist_ok=True); L=defaultdict(list)
for f in sorted(glob.glob(Q+'/*_*_[0-9][0-9].png')): L[os.path.basename(f)[:-7]].append(f)
def stil(f):
    b=Image.open(f).convert('RGBA'); a=b.getchannel('A'); r=b.convert('RGB'); r=ImageEnhance.Color(r).enhance(1.25); r=ImageEnhance.Contrast(r).enhance(1.12)
    n=max(3,int(U)//1*2+1); d=a.filter(ImageFilter.MaxFilter(n)).filter(ImageFilter.GaussianBlur(.8)).point(lambda v:min(255,int(v*1.35)))
    o=Image.new('RGBA',b.size,(26,13,8,0)); o.putalpha(d); r=r.convert('RGBA'); r.putalpha(a); o.alpha_composite(r); return o.resize((K,K),Image.LANCZOS)
g=0
for n,F in L.items():
    o=Image.new('RGBA',(K*len(F),K)); [o.paste(stil(f),(i*K,0)) for i,f in enumerate(F)]; z=f'{Z}/{n}.webp'; o.save(z,quality=80,method=6,alpha_quality=80); g+=os.path.getsize(z)
print(len(L),'Streifen',g//1024,'KB')

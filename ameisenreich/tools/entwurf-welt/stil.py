# Baut fünf Bildersätze: s1 ruhiger, s2 weich, s3 weich mit Rand, s4 Cartoon, s5 Zeichentrick
from PIL import Image,ImageFilter,ImageEnhance; import numpy as np,os,shutil
W=['erdwand','gangwand','wiese','futter','kante','huegel']; P=['wiege0','wiege1','wiege2','kl0','kl1','kl2','apfel','beere','nuss','samen','busch','ast','blume','pilz','farn','stein']
K={1:('v_a',0,0,1.04,1.03,1),2:('v_b',0,0,1.12,1.08,2),3:('v_bk',0,2.0,1.14,1.08,2),4:('v_ck',5,3.0,1.22,1.1,3),5:('v_ck',3,4.2,1.4,1.16,5)}   # Quelle, Tonstufen, Rand, Farbe, Helligkeit, Glätte
def ton(a,n):
    if not n: return a
    x=np.asarray(a).astype(float); L=x[...,:3].max(2)/255; q=L*n; f=np.floor(q); t=q-f; t=np.clip((t-.5)*5+.5,0,1); N=(f+t)/n; k=np.clip((.12+.88*N)/np.maximum(L,.02),0,2.2); x[...,:3]=np.clip(x[...,:3]*k[...,None],0,255); return Image.fromarray(x.astype('uint8'),a.mode)
def farbe(a,s,h):
    A=a.getchannel('A'); b=ImageEnhance.Brightness(ImageEnhance.Color(a.convert('RGB')).enhance(s)).enhance(h); b.putalpha(A); return b
for v,(q,n,r,s,h,g) in K.items():
    d='s%d'%v; os.makedirs(d,exist_ok=True)
    for f in W+P:
        a=Image.open((q+'/' if f in W else '')+f+'.png').convert('RGBA')
        if f in P:
            if g>1: A=a.getchannel('A'); b=a.convert('RGB').filter(ImageFilter.MedianFilter(2*g-1)); b=b.filter(ImageFilter.MedianFilter(3)); b.putalpha(A); a=b
        elif n: A=a.getchannel('A'); b=a.convert('RGB').filter(ImageFilter.MedianFilter(5)); b.putalpha(A); a=b
        a=farbe(ton(a,n),s,h)
        if r and f not in('erdwand','gangwand','wiese','kante','huegel'):   # Rand um das Ding, nicht um seinen Schatten
            m=a.getchannel('A').point(lambda t:255 if t>235 else 0); m=m.filter(ImageFilter.MaxFilter(15)).filter(ImageFilter.MinFilter(15)); w=max(3,int(r*a.width/110)|1); m2=m.filter(ImageFilter.MaxFilter(min(w,15))).filter(ImageFilter.GaussianBlur(.8)); u=Image.new('RGBA',a.size,(38,16,8,255)); u.putalpha(m2); base=Image.new('RGBA',a.size); base.alpha_composite(a); base.alpha_composite(u); k=Image.new('RGBA',a.size,(196,130,60,255)); k.alpha_composite(a); k.putalpha(m.filter(ImageFilter.GaussianBlur(.6))); base.alpha_composite(k); a=base
        a.save(d+'/'+f+'.png')

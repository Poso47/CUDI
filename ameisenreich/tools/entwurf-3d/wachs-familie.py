# python3 wachs-familie.py <Bilderordner> <ziel.jpg> <Titel> art:Größe:Name …  je Zeile ein Insekt, fünf Stufen im selben Maßstab (Bilder 900x518 aus raum.mjs voll:art#n)
import sys
from PIL import Image,ImageDraw,ImageFont,ImageFilter
O,ziel,titel=sys.argv[1:4]; R=[x.split(':') for x in sys.argv[4:]]
PL={'mittel':[(1,1),(3,2),(4,3),(6,3),(7,4)],'gross':[(2,1),(4,2),(5,3),(6,4),(8,4)],'riesig':[(2,2),(5,2),(6,3),(7,4),(10,4)]}; N={'mittel':[1,5,11,18,26],'gross':[2,7,14,22,32],'riesig':[4,10,18,28,40]}
F=lambda g:ImageFont.truetype('assets/fonts/grandstander-latin-900-normal.woff2',g); B,H=2200,428; o=Image.new('RGB',(B,90+H*len(R)),(108,67,41)); d=ImageDraw.Draw(o); d.text((36,46),titel,font=F(46),fill=(255,240,205),anchor='lm'); E=1440/1000
for j,(a,gr,name) in enumerate(R):
    T=[]; blk={'mittel':80,'gross':74,'riesig':62}[gr]
    for i,(b,h) in enumerate(PL[gr]):
        m=Image.open(O+'/q_%s#%d_0000.jpg'%(a,i+1)).convert('RGB'); u=232/h; w=b*u; zo=max(1,w/464); px=1.44/zo; f=blk/(u*px); hb=w/2*px; cx=458; s=.34*u*px+8; l=int(max(0,cx-hb-s)); r=int(min(900,cx+hb+s*.8)); mitte=259 if zo>1 else 246; y0=int(max(0,mitte-116*px-s*.7)); y1=int(min(518,mitte+116*px+s*.8)); m=m.crop((l,y0,r,y1)); m=m.resize((max(1,int(m.width*f)),max(1,int(m.height*f))),Image.LANCZOS)
        k=Image.new('L',m.size,0); p=12; ImageDraw.Draw(k).rectangle((p,p,m.width-p,m.height-p),fill=255); T.append((m,k.filter(ImageFilter.GaussianBlur(5))))
    ab=(B-sum(m.width for m,_ in T))/6; x=ab; un=90+H*j+H-34
    for i,(m,k) in enumerate(T):
        o.paste(m,(int(x),un-m.height),k); d.text((x+m.width/2,un+8),('%d Block' if N[gr][i]==1 else '%d Blöcke')%N[gr][i],font=F(23),fill=(255,226,160),anchor='mm'); x+=m.width+ab
    d.text((40,90+H*j+34),name,font=F(32),fill=(255,226,160),anchor='lm')
    if j: d.line((40,90+H*j,B-40,90+H*j),fill=(82,48,29),width=3)
o.save(ziel,quality=88)

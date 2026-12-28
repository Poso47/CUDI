# python3 wachs-tafel.py <Ordner> <art> <Titel> <Größe> <ziel.jpg>: fünf Stufen im selben Maßstab, Bilder aus raum.mjs (voll:art#n)
import sys,json
from PIL import Image,ImageDraw,ImageFont,ImageFilter
O,a,titel,gr,ziel=sys.argv[1:6]; K={'mittel':([1,5,11,18,26],[1,2,3,3,4]),'gross':([2,7,14,22,32],[1,2,3,4,4]),'riesig':([4,10,18,28,40],[2,2,3,4,4])}[gr]
PL={'mittel':[(1,1),(3,2),(4,3),(6,3),(7,4)],'gross':[(2,1),(4,2),(5,3),(6,4),(8,4)],'riesig':[(2,2),(5,2),(6,3),(7,4),(10,4)]}[gr]
F=lambda n,g=30:ImageFont.truetype('assets/fonts/grandstander-latin-900-normal.woff2',g)
o=Image.new('RGB',(2000,1370),(108,67,41)); T=[]; EIN={'mittel':1,'gross':.93,'riesig':.8}[gr]
for i in range(5):
    m=Image.open(O+'/q_%s#%d_0000.jpg'%(a,i+1)).convert('RGB'); b,h=PL[i]; w=b*232/h; zo=max(1,w/464); hb=w/2*2.047/zo; l=max(0,int(652-hb-110/zo)); r=min(1280,int(652+hb+75/zo)); y0,y1=(30,700) if zo==1 else (110,650); m=m.crop((l,y0,r,y1)); f=h*zo/4*1.02*EIN; m=m.resize((int(m.width*f),int(m.height*f)),Image.LANCZOS)
    k=Image.new('L',m.size,0); d=ImageDraw.Draw(k); p=max(8,int(30*f)); d.rectangle((p,p,m.width-p,m.height-p),fill=255); T.append((m,k.filter(ImageFilter.GaussianBlur(p/2.2))))
def reihe(ix,unten,x0,ab):
    x=x0
    for i in ix:
        m,k=T[i]; o.paste(m,(x,unten-m.height),k); ImageDraw.Draw(o).text((x+m.width/2,unten+16),'Stufe %d  ·  %d %s'%(i+1,K[0][i],'Block' if K[0][i]==1 else 'Blöcke'),font=F(''),fill=(255,226,160),anchor='mm'); x+=m.width+ab
def breit(ix): return sum(T[i][0].width for i in ix)
A=[0,1,2]; B=[3,4]; ab=(2000-breit(A))//4; reihe(A,600,ab,ab); ab=max(-40,(2000-breit(B))//3); reihe(B,1315,ab,ab)
ImageDraw.Draw(o).text((40,40),titel,font=F('',46),fill=(255,240,205),anchor='lm'); o.save(ziel,quality=90)

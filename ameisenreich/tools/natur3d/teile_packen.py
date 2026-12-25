# Packt die Bauteile aus teile.py: Helligkeit neutral, dunkler Umriss, ein Bild (assets/gfx/teile.webp) und die Bewegungen als src/js/05h-rig.js
# python3 teile_packen.py <Ordner von teile.py>
import sys,json,os
from PIL import Image,ImageFilter,ImageChops
Q=sys.argv[1]; W=os.path.dirname(os.path.abspath(__file__))+'/../..'
T={'gaster':(-2.1,.2,1.05,2.6),'brust':(-1.2,1.1,.55,2.6),'kopf':(-.4,1.35,.85,2.6),'kiefer':(-.2,.75,.35,2.6),'schaft':(-.1,1.05,.12,2.2),'geissel':(-.1,1.25,.62,2.2),'schenkel':(-.22,1.14,.24,3),'schiene':(-.14,1.08,.14,3),'dornbein':(-.14,1.08,.24,3),'fuss':(-.06,.6,.12,2.4),'kuppel':(-1,1,1,0)}
x=y=h=0; o=Image.new('RGBA',(512,1024)); R={}
for n,(a,b,c,u) in sorted(T.items(),key=lambda t:-t[1][2]):
    im=Image.open(f'{Q}/{n}.png').convert('RGBA'); k=im.width/(b-a); p=0 if n=='kuppel' else 5; g=Image.new('RGBA',(im.width+2*p,im.height+2*p)); g.paste(im,(p,p)); l=g.convert('L'); al=g.getchannel('A')
    if u:
        d=al.filter(ImageFilter.GaussianBlur(u*.55)).point(lambda v:min(255,int(v*3.2))); d=ImageChops.lighter(d,al); im=Image.merge('RGBA',[Image.new('L',g.size,20)]*3+[d]); v=Image.merge('RGBA',[l]*3+[al]); im=Image.alpha_composite(im,v)
    else: im=Image.merge('RGBA',[l]*3+[al])
    if x+im.width>512: x=0; y+=h+2; h=0
    o.paste(im,(x,y)); R[n]=[x,y,im.width,im.height,round(k,1),round(-a*k+p,1),round(im.height/2,1)]; x+=im.width+2; h=max(h,im.height)
o=o.crop((0,0,512,y+h)); o.save(W+'/assets/gfx/teile.webp',quality=90,method=6)
rig=open(Q+'/rig.json').read()
open(W+'/src/js/05h-rig.js','w').write('// ERZEUGT von tools/natur3d/teile_packen.py aus dem Blender-Modell. Nicht von Hand ändern.\n// Teile: [x,y,b,h,Punkte je Einheit,Drehpunkt x,y]. Bewegungen: Körper x,y,Drehung,Rollen,Größe, Kopf Drehung,Nicken, Hinterleib Drehung,Nicken,Atem, Kiefer, Fühler 4x, je Bein Hüfte, Knie, Fuß, Fußrichtung\nconst TEIL = '+json.dumps(R,separators=(',',':'))+';\nconst RIG = '+rig+';\n')
print(o.size,os.path.getsize(W+'/assets/gfx/teile.webp'),R)

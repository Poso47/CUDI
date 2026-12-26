import sys,glob
from PIL import Image,ImageDraw,ImageFont
Z,out=sys.argv[1:3]; f=ImageFont.truetype(sys.argv[3],40) if len(sys.argv)>3 else ImageFont.load_default(40)
N=['1  Jede knetet ihren eigenen Klumpen ein','2  Alle massieren gemeinsam einen Teig','3  Eine Reihe schiebt und reibt die Masse in den Boden']
W,H=800,450; o=Image.new('RGB',(W*4+50,3*(H+76)+10),'#24130b'); d=ImageDraw.Draw(o)
for a in range(3):
    d.text((16,a*(H+76)+14),N[a],fill='#ffe3a3',font=f)
    for i,p in enumerate(sorted(glob.glob(f'{Z}/p{a+1}/*.jpg'))[:4]): o.paste(Image.open(p).resize((W,H)),(10+i*(W+10),a*(H+76)+68))
o.save(out,quality=90)

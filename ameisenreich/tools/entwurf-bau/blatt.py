import sys
from PIL import Image,ImageDraw,ImageFont
D=sys.argv[1]; T=['1  Abgesteckt','2  Gerüst, Zweig für Zweig','3  Die ersten Klumpen','4  Unten schon glatt gestrichen','5  Zweite Lage beginnt','6  Klumpen für Klumpen','7  Einrichtung kommt','8  Fertig']
W=900; o=Image.new('RGB',(W*2+10,(422+44)*4),(44,24,14)); d=ImageDraw.Draw(o); f=ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf',24)
for n,t in enumerate(T): x,y=n%2*(W+10),n//2*466; d.text((x+14,y+8),t,font=f,fill=(255,226,170)); o.paste(Image.open(f'{D}/bau{n}.png').convert('RGB').resize((W,422)),(x,y+44))
o.save(sys.argv[2],quality=90)

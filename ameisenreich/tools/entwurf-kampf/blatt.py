import glob,sys
from PIL import Image,ImageDraw
O=sys.argv[1]; F=sorted(glob.glob(O+'/b_*.jpg')); o=Image.new('RGB',(1920,((len(F)+2)//3)*297)); d=ImageDraw.Draw(o)
for i,f in enumerate(F): o.paste(Image.open(f).resize((638,294)),(i%3*640,i//3*297)); d.text((i%3*640+6,i//3*297+4),f[-9:-4],fill='white')
o.save(O+'/x.jpg',quality=88)

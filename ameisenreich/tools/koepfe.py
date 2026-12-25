# Köpfe der drei Königinnen für die Sprechblase, ausgeschnitten aus den Heldenbildern. koepfe.py
from PIL import Image, ImageEnhance
for k,(u,v,b) in {'ameise':(.55,.43,.235),'biene':(.69,.40,.235),'spinne':(.555,.53,.20)}.items():
    i=ImageEnhance.Brightness(Image.open(f'assets/film/f_q_{k}.webp').convert('RGBA')).enhance(1.25); w=i.width; r=b*w/2; i.crop((int(u*w-r),int(v*w-r),int(u*w+r),int(v*w+r))).resize((132,132),Image.LANCZOS).save(f'assets/film/f_h_{k}.webp',quality=86,method=6)

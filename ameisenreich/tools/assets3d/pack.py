import json, sys
from PIL import Image
import os; O=os.environ.get('OUT','out')+'/'
spec = {  # name: (file, max size in atlas px)
 'rock0':('rock_moss_set_01_0',176),'rock1':('rock_moss_set_01_1',176),'rock2':('rock_moss_set_01_2',176),
 'rock3':('rock_moss_set_01_3',176),'rock4':('rock_moss_set_01_4',176),'rock5':('rock_moss_set_01_5',176),
 'rock6':('rock_09',176),'rock7':('stone_01',176),'rock8':('boulder_01',176),'stump':('tree_stump_01',200),
 'fern0':('fern_02_0',150),'fern1':('fern_02_1',150),'fern2':('fern_02_2',130),'fern3':('fern_02_3',130),
 'dand0':('dandelion_01_0',128),'dand1':('dandelion_01_1',128),'dand2':('dandelion_01_2',112),'dand3':('dandelion_01_4',120),
 'cel0':('celandine_01_1',100),'cel1':('celandine_01_2',100),'cel2':('celandine_01_0',96),'cel3':('celandine_01_3',96),
 'grass0':('grass_medium_01_1',100),'grass1':('grass_medium_01_4',90),
 'twig0':('dry_branches_medium_01_0',150),'twig1':('dry_branches_medium_01_1',170),'twig2':('dry_branches_medium_01_2',180),
 'bark0':('bark_debris_01_0',100),'bark1':('bark_debris_01_1',100),'bark2':('bark_debris_01_2',100),'bark3':('bark_debris_01_3',100),
}
ims={}
for k,(f,m) in spec.items():
    im=Image.open(O+f+'.png').convert('RGBA'); im=im.crop(im.getbbox())
    s=m/max(im.size); im=im.resize((max(1,round(im.width*s)),max(1,round(im.height*s))),Image.LANCZOS); ims[k]=im
W=1024; x=y=rowh=0; rects={}
for k in sorted(ims,key=lambda k:-ims[k].height):
    im=ims[k]
    if x+im.width+2>W: x=0; y+=rowh+2; rowh=0
    rects[k]=[x,y,im.width,im.height]; x+=im.width+2; rowh=max(rowh,im.height)
H=y+rowh; at=Image.new('RGBA',(W,H))
for k,r in rects.items(): at.paste(ims[k],(r[0],r[1]))
at.save(sys.argv[1],'WEBP',quality=84,method=6)
open(sys.argv[2],'w').write('// automatisch erzeugt (tools: 3D-Modelle von Poly Haven, CC0, von oben gerendert) – Sprite-Atlas [x,y,w,h]\nconst ATLAS = '+json.dumps(rects,separators=(',',':'))+';\n')
print(W,H)

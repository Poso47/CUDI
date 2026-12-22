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
 'croissant':('croissant',96),'cake':('strawberry_chocolate_cake',128),
 'gaz0':('flower_gazania_3',110),'urs0':('flower_ursinia_0',120),'urs1':('flower_ursinia_1',120),'urs2':('flower_ursinia_2',110),
 'peri0':('periwinkle_plant_0',100),'peri1':('periwinkle_plant_1',100),'peri2':('periwinkle_plant_2',100),'peri3':('periwinkle_plant_3',100),
 'emp0':('flower_empodium_0',100),'emp1':('flower_empodium_2',110),'heli0':('flower_heliophila_0',120),
 'net0':('nettle_plant_0',100),'net1':('nettle_plant_2',110),'clov0':('shrub_sorrel_01_1',90),
 'succ0':('cheiridopsis_succulent_3',110),'succ1':('cheiridopsis_succulent_5',120),'succ2':('cheiridopsis_succulent_7',120),'succ3':('cheiridopsis_succulent_8',120),
 'ice0':('crystalline_iceplant_0',100),'ice1':('crystalline_iceplant_1',100),'ice2':('crystalline_iceplant_2',96),
 'leip0':('leipoldtia_schultzei_0',130),'leip1':('leipoldtia_schultzei_1',120),
 'qbr0':('dead_quiver_branch_01',110),'qlf0':('dry_quiver_leaf_0',90),'shell0':('lambis_shell',70),
 'dst0':('namaqualand_stones_01_0',150),'dst1':('namaqualand_stones_01_1',150),'dst2':('namaqualand_stones_01_2',150),'dst3':('namaqualand_stones_01_3',150),'dst4':('namaqualand_boulder_02',170),
 'cal0':('calathea_orbifolia_01_0',140),'cal1':('calathea_orbifolia_01_1',130),'cal2':('calathea_orbifolia_01_2',130),'cal3':('calathea_orbifolia_01_3',130),
 'ant0':('anthurium_botany_01_0',150),'ant1':('anthurium_botany_01_1',140),'ant2':('anthurium_botany_01_2',130),'ant3':('anthurium_botany_01_3',130),
 'weed0':('weed_plant_02_0',120),'weed1':('weed_plant_02_1',120),'weed2':('weed_plant_02_2',110),'weed3':('weed_plant_02_3',110),
 'root0':('root_cluster_02_0',130),'root1':('root_cluster_02_1',130),'root2':('single_root',140),
 'proot0':('pine_roots_0',170),'proot1':('pine_roots_1',170),
 'mrock0':('rock_moss_set_02_0',170),'mrock1':('rock_moss_set_02_1',170),'mrock2':('rock_moss_set_02_2',170),'mrock3':('rock_moss_set_02_3',170),
 'moon0':('moon_rock_01_0',170),'moon1':('moon_rock_03',170),'moon2':('moon_rock_05',170),
 'shr0':('CR:shroom_0',110),'shr1':('CR:shroom_1',100),'shr2':('CR:shroom_2',110),'shr3':('CR:shroom_3',100),
 'f_apple':('food_apple_01',110),'f_kiwi':('food_kiwi_01',90),'f_lime':('food_lime_01',90),'f_lychee':('food_lychee_01',80),'f_pome':('food_pomegranate_01',120),'f_lemon':('lemon',100),'f_banana':('bananas_1',150),'f_ccake':('carrot_cake',150),
 'f_sugar0':('CR:sugar_0',110),'f_sugar1':('CR:sugar_1',100),'f_sugar2':('CR:sugar_2',90),'f_berry0':('CR:berry_0',90),'f_berry1':('CR:berry_1',120),'f_berry2':('CR:berry_2',110),
 'f_leaf0':('CR:leaf_0',110),'f_leaf1':('CR:leaf_1',110),'f_leaf2':('CR:leaf_2',110),'f_aphid0':('CR:aphids_0',170),'f_aphid1':('CR:aphids_1',170),'f_carc0':('CR:carcass_0',130),'f_carc1':('CR:carcass_1',130),
 'cry0':('CR:crystal_0',100),'cry1':('CR:crystal_1',100),'cry2':('CR:crystal_2',90),
}
ims={}
for k,(f,m) in spec.items():
    im=Image.open((os.environ.get('CR','cr')+'/'+f[3:] if f.startswith('CR:') else O+f)+'.png').convert('RGBA'); im=im.crop(im.getbbox())
    s=m/max(im.size); im=im.resize((max(1,round(im.width*s)),max(1,round(im.height*s))),Image.LANCZOS); ims[k]=im
W=2048; x=y=rowh=0; rects={}
for k in sorted(ims,key=lambda k:-ims[k].height):
    im=ims[k]
    if x+im.width+2>W: x=0; y+=rowh+2; rowh=0
    rects[k]=[x,y,im.width,im.height]; x+=im.width+2; rowh=max(rowh,im.height)
H=y+rowh; at=Image.new('RGBA',(W,H))
for k,r in rects.items(): at.paste(ims[k],(r[0],r[1]))
at.save(sys.argv[1],'WEBP',quality=84,method=6)
open(sys.argv[2],'w').write('// automatisch erzeugt (tools: 3D-Modelle von Poly Haven, CC0, von oben gerendert) – Sprite-Atlas [x,y,w,h]\nconst ATLAS = '+json.dumps(rects,separators=(',',':'))+';\n')
print(W,H)

import sys, glob
from PIL import Image
fs = sys.argv[2:]; W = 260
cols = min(6, len(fs)); rows = (len(fs)+cols-1)//cols
s = Image.new('RGB', (W*cols, W*rows), (110, 88, 62))
for i, f in enumerate(fs):
    im = Image.open(f).convert('RGBA'); bb = im.getbbox()
    if bb: im = im.crop(bb)
    im.thumbnail((W-10, W-10)); s.paste(im, ((i%cols)*W+5, (i//cols)*W+5), im)
s.save(sys.argv[1], quality=85)

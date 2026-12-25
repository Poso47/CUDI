# Kontur, Kontrast und Glanzpunkte wie bei der übrigen Spielgrafik. python splitter_fertig.py <Ordner mit sp0..2.png> <Ziel>
import sys; from PIL import Image,ImageFilter,ImageEnhance,ImageDraw,ImageChops
for i in range(3):
    a=Image.open(f'{sys.argv[1]}/sp{i}.png').convert('RGBA'); w=a.width; al=a.split()[3].point(lambda v:255 if v>110 else 0).filter(ImageFilter.GaussianBlur(1)); rgb=a.convert('RGB')
    rgb=ImageEnhance.Contrast(ImageEnhance.Color(rgb).enhance(1.12)).enhance(1.3).filter(ImageFilter.UnsharpMask(6,130,2))
    inn=al.filter(ImageFilter.MinFilter(9)).filter(ImageFilter.GaussianBlur(5)); d=Image.new('RGB',a.size,(120,44,4)); rgb=Image.composite(rgb,Image.blend(rgb,d,.6),inn)                      # dunkler Rand innen
    hi=ImageChops.subtract(al.filter(ImageFilter.MinFilter(11)),ImageChops.offset(al.filter(ImageFilter.MinFilter(11)),5,7)).filter(ImageFilter.GaussianBlur(1.5)); rgb=Image.composite(Image.new('RGB',a.size,(255,246,200)),rgb,hi.point(lambda v:int(v*.8)))   # Lichtkante oben links
    m=20; z=Image.new('RGBA',(w+2*m,)*2); s=Image.new('L',z.size); s.paste(al,(m,m)); s=s.filter(ImageFilter.MaxFilter(17)).filter(ImageFilter.GaussianBlur(1.2)); z.paste((58,22,6,255),(0,0),s); z.paste(rgb,(m,m),al); z.save(f'{sys.argv[2]}/splitter_{i}.png')

O=/tmp/claude-0/s/097251974305/scratchpad/lob; mkdir -p $O; node zeichnen.mjs $O "$2"
python3 - $1 $2 <<'P'
import sys
from PIL import Image
f=sys.argv[2].split(','); O='/tmp/claude-0/s/097251974305/scratchpad/lob/'
s=Image.new('RGB',(1800,450*((len(f)+1)//2)))
for i,k in enumerate(f): s.paste(Image.open(O+k+'.jpg').resize((900,450)),((i%2)*900,(i//2)*450))
s.save('/tmp/claude-0/s/097251974305/scratchpad/'+sys.argv[1]+'.jpg',quality=88)
P

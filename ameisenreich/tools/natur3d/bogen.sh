#!/bin/sh
# Prüfbogen: bogen.sh <Ausgabe.jpg> "<Name schalter…>" "<Name schalter…>" … (je 2 gleichzeitig)
D=$(cd "$(dirname "$0")"; pwd); P=/tmp/claude-0/s/097251974305/scratchpad/b3d/v/bin/python; T=$(mktemp -d); Z=$1; shift; i=0
for a in "$@"; do ( timeout 58 $P $D/modelle.py ${a%% *} $T/$i.png 800 proben=12 kerne=1 $(echo "$a " | cut -d' ' -f2-) > $T/$i.log 2>&1 || grep -h "Error\|line [0-9]*, in" $T/$i.log | tail -3 ) & i=$((i+1)); done; wait
$P -c "
from PIL import Image;import glob,sys
F=sorted(glob.glob('$T/*.png')); n=len(F); s=min(n,3) if n!=4 else 2; o=Image.new('RGB',(s*700,(n+s-1)//s*700),(120,150,110))
for i,f in enumerate(F): a=Image.open(f); a.thumbnail((700,700)); o.paste(a,(i%s*700,i//s*700),a)
o.save('$Z',quality=90)"

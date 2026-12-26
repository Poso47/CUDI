#!/bin/bash
# blatt.sh <Ordner mit Filmbildern> <Ausgabe>: alle drei Ansichten, je vier Zustände
export NODE_PATH=/opt/node22/lib/node_modules; cd "$(dirname "$0")/../.."; mkdir -p "$2"
timeout 60 node tools/entwurf-teamwahl/zeichnen.mjs "$1" "$2" assets/fonts && python3 - "$2" <<'P'
import sys
from PIL import Image
Z=sys.argv[1]+'/'
for n in '123':
    o=Image.new('RGB',(2000,926))
    for i in range(4): o.paste(Image.open(f'{Z}{n}_{i}.jpg').resize((1000,461)),(i%2*1002,i//2*464))
    o.save(f'{Z}x{n}.jpg',quality=90)
P

#!/bin/bash
# probe.sh <Ordner> <bild=…|film> [fps=60]   Kampfprobe rechnen, dazu Übersichtsblatt oder Film
D=$(dirname "$(readlink -f "$0")"); mkdir -p "$1"
python3 -c "
import glob,sys
from PIL import Image
f=glob.glob('$D/../../assets/**/m_mitte.webp',recursive=True)[0]; Image.open(f).convert('RGB').crop((700,120,2400,1020)).save('$1/grund.jpg',quality=93)"
node "$D/probe.mjs" "$@"; case "$2" in bild*) python3 "$D/blatt.py" "$1";; esac

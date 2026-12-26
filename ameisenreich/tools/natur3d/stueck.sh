#!/bin/bash
# Film in kurzen Stücken rechnen, damit der Speicher reicht: stueck.sh <skript.py> <Ordner> <Bilder gesamt> <Stück> <gleichzeitig> <kerne> [weitere Angaben ...]
# Fertige Bilder werden übersprungen. Fehlt am Ende etwas, wird es einmal nachgeholt.
D=$(dirname "$(readlink -f "$0")"); PY=${BLENDER_PY:-/tmp/claude-0/s/097251974305/scratchpad/b3d/v/bin/python}
S=$1; O=$2; N=$3; G=$4; P=$5; K=$6; shift 6; mkdir -p "$O"; A="$*"
for lauf in 1 2; do
  for ((i=0;i<N;i+=G)); do e=$((i+G<N?i+G:N)); n=0; for ((j=i;j<e;j++)); do [ -s "$O/$(printf %04d $j).png" ] || n=1; done; [ $n = 1 ] && echo "$i $e"; done |
  xargs -r -P "$P" -L1 bash -c '"$1" "$2" "$3" von="$6" bis="$7" kerne="$4" $5 > "$3/lauf_$6.txt" 2>&1' _ "$PY" "$D/$S" "$O" "$K" "$A"
done
F=$(ls "$O" | grep -c '^[0-9]*\.png$'); echo "$F von $N Bildern"; [ "$F" -ge "$N" ]

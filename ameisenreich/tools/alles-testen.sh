#!/bin/bash
# Alle Pflichttests in einem Aufruf. Zeigt nur Fehler, volle Ausgaben liegen im Zielordner.
# tools/alles-testen.sh <Ordner> [Gruppe: alle|kern|geraete|rundgang|duell] [gleichzeitig=3]
cd "$(dirname "$0")/.." || exit 1
Z=${1:?Ordner fehlt}; G=${2:-alle}; P=${3:-3}; mkdir -p "$Z/bilder"; export NODE_PATH=${NODE_PATH:-/opt/node22/lib/node_modules}; B="$Z/bilder"
kern="namen namen-test.mjs
smoke smoke.mjs
film film-test.mjs $B
start start-test.mjs
geist geist-test.mjs
lehre lehre-test.mjs
neues neues-test.mjs
laden laden-test.mjs
hof hof-test.mjs $B
bedien1 bedien-test.mjs 844 390
bedien2 bedien-test.mjs 568 320
groesse1 groesse-test.mjs 844 390
groesse2 groesse-test.mjs 568 320
erde erde-test.mjs
erb erb-test.mjs
koenigin koenigin-test.mjs
zahm1 zahm-test.mjs $B z0,z1
zahm2 zahm-test.mjs $B z2,z3,l
duft duft-test.mjs $B
kraft kraft-test.mjs
umzug umzug-test.mjs
gesten gesten-test.mjs
nest nest-test.mjs
debug debug-test.mjs 50
gruppen gruppen-test.mjs
testmenue1 testmenue-test.mjs - level
testmenue3 testmenue-test.mjs - gross
testmenue2 testmenue-test.mjs - rest
zucht zucht-test.mjs
kampf1 kampf-test.mjs 1
kampf2 kampf-test.mjs 2
kampf3 kampf-test.mjs 3
killcam killcam-test.mjs
kcwahl killcamwahl-test.mjs
freunde freunde-test.mjs
endlos endlos-test.mjs
probe3d probe3d-test.mjs
fehler fehler-test.mjs"
geraete=$(for t in A B C D E F; do echo "geraete$t geraete-test.mjs $t"; done; for t in 1/3 2/3 3/3; do echo "geraeteG${t%/3} geraete-test.mjs G $t"; done)
rundgang=$(for t in neu mitte ende tiere; do echo "rund_$t rundgang.mjs $B $t"; done)
duell="$(for t in 1 2 3 4 5; do echo "raub$t raub-test.mjs $t"; done)
$(for t in 1 2 3 4 5; do echo "mitte$t mitte-test.mjs $t"; done)
$(for t in 1 2 3 4; do echo "flut$t flut-test.mjs $t"; done)
$(for t in 1 2 3 4; do echo "bel$t belagerung-test.mjs $t"; done)
suche suche-test.mjs 2,7,12
fair fair-test.mjs"
case $G in kern) L=$kern;; geraete) L=$geraete;; rundgang) L=$rundgang;; duell) L=$duell;; alle) L="$kern
$geraete
$rundgang";; *) echo "unbekannte Gruppe"; exit 2;; esac
eins(){ Z=$1; n=$2; shift 2; s=$(date +%s); timeout 300 node tools/"$@" > "$Z/$n.txt" 2>&1; e=$?; [[ $n == geraete* ]] && grep -qE 'FALSCH|Fehler: [^k]' "$Z/$n.txt" && e=1; if [ $e != 0 ]; then echo "FEHLER $n (Ende $e, $(( $(date +%s)-s )) s)"; grep -iE "fehl|error|✗|nein" "$Z/$n.txt" | head -5 | cut -c1-240; else echo "ok $n" >> "$Z/ok.log"; fi; }
export -f eins; : > "$Z/ok.log"; echo "$L" | xargs -P"$P" -L1 bash -c 'eins "$0" "$@"' "$Z"
git checkout -q -- desktop.png phone.png 2>/dev/null; echo "fertig: $(wc -l < "$Z/ok.log") von $(echo "$L" | wc -l) grün"

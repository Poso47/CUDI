#!/bin/sh
# Baut aus src/ die Artefakt-Datei game.html, die eigenständige index.html und das Capacitor-Bundle www/.
# Quelle ist NUR src/ (head.html, style.css, body.html, js/*.js in Namensreihenfolge). game.html nie von Hand ändern.
set -e
cd "$(dirname "$0")"
VER=$(date -u +%Y%m%d.%H%M)
{
  cat src/head.html
  printf '<style>\n'
  for w in 500 700; do printf '@font-face{font-family:"Fredoka";font-weight:%s;font-display:block;src:url(data:font/woff2;base64,' "$w"; base64 -w0 assets/fonts/fredoka-latin-$w-normal.woff2; printf ') format("woff2");}\n'; done
  for w in 700 900; do printf '@font-face{font-family:"Grandstander";font-weight:%s;font-display:block;src:url(data:font/woff2;base64,' "$w"; base64 -w0 assets/fonts/grandstander-latin-$w-normal.woff2; printf ') format("woff2");}\n'; done
  # url(ui:name) wird durch das Bauteil aus assets/ui ersetzt (Quelle tools/entwurf-fenster/teile.mjs)
  node -e 'const f=require("fs");process.stdout.write(f.readFileSync("src/style.css","utf8").replace(/url\(ui:(\w+)\)/g,(m,k)=>"url(data:image/webp;base64,"+f.readFileSync("assets/ui/"+k+".webp","base64")+")"))'
  # Getuschte Dinge (tools/tusche-bauen.mjs): jedes Bild steht genau einmal in der Datei, als Klasse t-NAME
  for a in assets/tu/*.webp; do n=$(basename "$a" .webp); case "$n" in rahmen|kammer) e=border-image-source;; *) e=background-image;; esac; printf '.t-%s{%s:url(data:image/webp;base64,' "$n" "$e"; base64 -w0 "$a"; printf ')!important;}\n'; done
  printf '</style>\n\n'
  cat src/body.html
  printf '\n<script>\n'"const BUILD = '%s';\n" "$VER"
  # Freie Grafiken (CC0, siehe CREDITS.md) werden eingebettet, damit eine einzige Datei überall läuft
  printf 'const ASSETS = {\n'
  for a in assets/gfx/* assets/film/*; do n=$(basename "$a"); n=${n%.*}; case "$a" in *.png) m=image/png;; *.webp) m=image/webp;; *) m=image/jpeg;; esac
    printf '  %s:"data:%s;base64,' "$n" "$m"; base64 -w0 "$a"; printf '",\n'; done
  for a in assets/sfx/*; do n=$(basename "$a"); n=${n%.*}
    printf '  sfx_%s:"data:audio/mpeg;base64,' "$n"; base64 -w0 "$a"; printf '",\n'; done
  for a in assets/musik/*; do n=$(basename "$a"); n=${n%.*}
    printf '  mus_%s:"data:audio/mpeg;base64,' "$n"; base64 -w0 "$a"; printf '",\n'; done
  printf '};\n'
  for j in src/js/*.js; do printf '// ==== %s ====\n' "$(basename "$j")"; cat "$j"; done
  printf '</script>\n'
} > game.html
{
  printf '<!doctype html>\n<html lang="de">\n<head>\n<meta charset="utf-8">\n'
  printf '<meta name="viewport" content="width=device-width, initial-scale=1, maximum-scale=1, user-scalable=no, viewport-fit=cover">\n'
  printf '<meta name="theme-color" content="#120d09">\n'
  printf '<meta name="apple-mobile-web-app-capable" content="yes">\n<meta name="mobile-web-app-capable" content="yes">\n'
  printf '<meta name="apple-mobile-web-app-status-bar-style" content="black-translucent">\n'
  printf '<meta name="apple-mobile-web-app-title" content="Ameisenreich">\n'
  printf '<link rel="manifest" href="manifest.webmanifest">\n<link rel="apple-touch-icon" href="assets/icon-180.png">\n'
  printf '<link rel="icon" type="image/png" href="assets/icon-192.png">\n'
  printf '<style>:root{padding:env(safe-area-inset-top,0px) env(safe-area-inset-right,0px) 0 env(safe-area-inset-left,0px);box-sizing:border-box;height:100%%}</style>\n'
  printf '</head>\n<body>\n'
  cat game.html
  printf '\n<script>if ("serviceWorker" in navigator && (location.protocol === "https:" || location.hostname === "localhost") && location.protocol !== "capacitor:") navigator.serviceWorker.register("sw.js").catch(function(){});</script>\n'
  printf '</body>\n</html>\n'
} > index.html
# game.html für das Artefakt: eigenständige Seite mit Handybreite (ohne viewport-fit, die App legt sonst ihre Leiste darüber)
{ printf '<!DOCTYPE html>\n<html lang="de">\n<meta charset="utf-8">\n<meta name="viewport" content="width=device-width, initial-scale=1, maximum-scale=1, user-scalable=no">\n'
  printf '<meta name="claude:search" content="Ameisenreich, ein deutsches Ameisen-Strategiespiel im Querformat. Man gräbt ein Nest, legt Reviere für Ameisenarten an, sammelt Karten, führt Duftspuren und verteidigt die Königin gegen wilde Insekten. Cartoon-Grafik, Geschichte in 11 Kapiteln, Duelle gegen Spieler weltweit und freies Spiel.">\n'
  cat game.html; printf '</html>\n'; } > game.tmp && mv game.tmp game.html
rm -rf www && mkdir -p www/assets
cp index.html manifest.webmanifest sw.js www/
if [ -d assets/video ]; then cp -r assets/video www/assets/; fi
cp assets/icon-180.png assets/icon-192.png assets/icon-512.png www/assets/
echo "Gebaut: game.html, index.html, www/ ($VER)"

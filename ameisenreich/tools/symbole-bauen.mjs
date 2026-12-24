// Schreibt src/js/06c-symbole.js aus den gemalten Symbolen in tools/entwurf-v16 (ein Motiv je Knopf, Auswahl unten).
import fs from 'fs';
const L = f => fs.readFileSync(new URL('./entwurf-v16/'+f,import.meta.url),'utf8');
const WAHL = {dig:1,fill:3,bau:1,up:1,down:1,ok:2,trail:1,erase:1,flag:1,egg:1,auto:1,star:1,plus:3,task:2,info:1,weg:1,zieh:1,brut:1,lager:1,chit:1,volk:1,krone:1,feind:1,ziel:1,pause:1,tempo:1,menu:1,duell:1};
const {SY,V5,DEF,larve,schild,bogen} = new Function('window',L('bedienung-symbole.js')+L('bedienung-varianten.js')+';return {SY,V5,DEF,larve,schild,bogen};')({});
const out = {}; for (const k in WAHL) out[k] = V5[k][WAHL[k]];
const kl = (x,y,s,f) => `<g transform="translate(${x} ${y}) scale(${s})"><path d="M-25 1C-27-16-11-25 4-23 20-21 29-9 26 4 23 17 9 20-4 19-17 19-24 13-25 1z" fill="${f}" stroke="#2a1408" stroke-width="${(4/s).toFixed(1)}" stroke-linejoin="round"/><ellipse cx="-9" cy="-11" rx="6" ry="3.2" fill="#fff" fill-opacity=".8" transform="rotate(-24 -9 -11)"/></g>`;
out.food = kl(27,66,.98,'#dfb553')+kl(69,66,.98,'#a7b160')+kl(48,34,1.02,'#c9694c');
 out.lager = bogen()+kl(35,74,.5,'#dfb553')+kl(61,74,.5,'#a7b160')+kl(48,53,.52,'#c9694c');
out.pflegen = larve('translate(50 50) scale(1.18)'); out.wache = schild('url(#gB)'); out.spaehen = V5.info[2]; out.speichern = V5.lager[4];
out.spiel = SY.tempo.slice(0,SY.tempo.indexOf('M48 15'))+SY.tempo.slice(SY.tempo.indexOf('"',SY.tempo.indexOf('M48 15')));   // ein Pfeil: weiter
const r = s => s.replace(/url\(#(\w+)\)/g,'url(#sy-$1)').replace(/ id="(\w+)"/g,' id="sy-$1"').replace(/\s+/g,' ').replace(/ \/>/g,'/>').replace(/'/g,'"');
fs.writeFileSync(new URL('../src/js/06c-symbole.js',import.meta.url),`// ---------- Eigene Symbole der Bedienung. Erzeugt von tools/symbole-bauen.mjs, nicht von Hand ändern ----------
const SYM = {\n${Object.keys(out).map(k=>`  ${k}:'${r(out[k])}',`).join('\n')}\n};
document.body.insertAdjacentHTML('beforeend','${r(DEF)}');
const sym = k => \`<svg class="sy" viewBox="0 0 96 96" aria-hidden="true">\${SYM[k]}</svg>\`;
document.querySelectorAll('[data-sym]').forEach(el => el.insertAdjacentHTML('afterbegin', sym(el.dataset.sym)));\n`);
console.log(Object.keys(out).length+' Symbole');

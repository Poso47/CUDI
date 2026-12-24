// Schreibt src/js/06c-symbole.js aus den gemalten Symbolen in tools/entwurf-v16 (ein Motiv je Knopf, Auswahl unten).
import fs from 'fs';
const L = f => fs.readFileSync(new URL('./entwurf-v16/'+f,import.meta.url),'utf8');
const WAHL = {dig:1,fill:3,bau:1,up:1,down:1,ok:2,trail:1,erase:1,flag:1,egg:1,auto:1,star:1,plus:3,task:2,info:1,weg:1,zieh:1,brut:1,lager:1,chit:1,volk:1,krone:1,feind:1,ziel:1,pause:1,tempo:1,menu:1,duell:1};
const {SY,V5,DEF,larve,schild,bogen} = new Function('window',L('bedienung-symbole.js')+L('bedienung-varianten.js')+';return {SY,V5,DEF,larve,schild,bogen};')({});
const out = {}; for (const k in WAHL) out[k] = V5[k][WAHL[k]];
const kl = (x,y,s,f) => `<g transform="translate(${x} ${y}) scale(${s})"><path d="M-25 1C-27-16-11-25 4-23 20-21 29-9 26 4 23 17 9 20-4 19-17 19-24 13-25 1z" fill="${f}" stroke="#2a1408" stroke-width="${(4/s).toFixed(1)}" stroke-linejoin="round"/><ellipse cx="-9" cy="-11" rx="6" ry="3.2" fill="#fff" fill-opacity=".8" transform="rotate(-24 -9 -11)"/></g>`;
const masse = t => `<g transform="${t}"><path d="M6 82C8 56 14 44 26 40 30 28 42 28 46 36 52 22 66 24 68 36 80 34 88 48 91 82z" fill="#dfb553" stroke="#2a1408" stroke-width="5" stroke-linejoin="round"/><path d="M13 66C30 52 56 74 86 58" fill="none" stroke="#c9694c" stroke-opacity=".7" stroke-width="9" stroke-linecap="round"/><g fill="#f8e8bd"><circle cx="32" cy="50" r="4"/><circle cx="58" cy="42" r="4"/><circle cx="74" cy="52" r="3.4"/><circle cx="46" cy="75" r="3.6"/></g></g>`;
const fl = (t,c) => `<g transform="${t}"><path d="M-38 8C-36-34 18-38 41 14 16 24-20 24-38 8z" fill="${c}" stroke="#2a1408" stroke-width="5" stroke-linejoin="round"/><path d="M-30 5C-12-13 16-12 33 11" fill="none" stroke="#2a1408" stroke-opacity=".45" stroke-width="3.4"/><path d="M-24-7C-17-17-6-20 4-18" fill="none" stroke="#fff3dc" stroke-opacity=".8" stroke-width="4.4" stroke-linecap="round"/></g>`;
out.food = masse(''); out.chit = fl('translate(50 34) rotate(-8)','#b9713a')+fl('translate(46 66) rotate(4)','#d6924f');   // Futter: goldene Masse, Chitin: zwei Käferflügel
out.lager = bogen()+masse('translate(24 45) scale(.5)');
out.pflegen = larve('translate(50 50) scale(1.18)'); out.wache = schild('url(#gB)'); out.spaehen = V5.info[2]; out.speichern = V5.lager[4];
out.spiel = SY.tempo.slice(0,SY.tempo.indexOf('M48 15'))+SY.tempo.slice(SY.tempo.indexOf('"',SY.tempo.indexOf('M48 15')));   // ein Pfeil: weiter
const r = s => s.replace(/url\(#(\w+)\)/g,'url(#sy-$1)').replace(/ id="(\w+)"/g,' id="sy-$1"').replace(/\s+/g,' ').replace(/ \/>/g,'/>').replace(/'/g,'"');
fs.writeFileSync(new URL('../src/js/06c-symbole.js',import.meta.url),`// ---------- Eigene Symbole der Bedienung. Erzeugt von tools/symbole-bauen.mjs, nicht von Hand ändern ----------
const SYM = {\n${Object.keys(out).map(k=>`  ${k}:'${r(out[k])}',`).join('\n')}\n};
document.body.insertAdjacentHTML('beforeend','${r(DEF)}');
const sym = k => \`<svg class="sy" viewBox="0 0 96 96" aria-hidden="true">\${SYM[k]}</svg>\`;
document.querySelectorAll('[data-sym]').forEach(el => el.insertAdjacentHTML('afterbegin', sym(el.dataset.sym)));\n`);
console.log(Object.keys(out).length+' Symbole');

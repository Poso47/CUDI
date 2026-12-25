// Baut src/js/05d-biomlib.js aus den bestätigten Zeichnungen in tools/entwurf-v16 (Biome und Tiere in 5 Stufen).
// Alles steckt in einer Funktion mit eigenen Namen und läuft erst beim ersten Nestbild. Nach Änderungen an den Zeichnungen neu ausführen: node tools/biomlib.mjs
import fs from 'fs'; import { fileURLToPath } from 'url';
const D = fileURLToPath(new URL('./entwurf-v16/',import.meta.url));
export const FILES = (process.env.FILES || 'nest nest2 scenes chim arten2 biom pflanzen habitat orte innen waende reviere fuenf legendaer arten5 arten5b').split(/[ ,]+/);
export function lib(files = FILES){
  let s = files.map(f => fs.readFileSync(D+f+'.js','utf8').replace(/window\.requestAnimationFrame=\(\)=>0;\s*DPR=2;/,'').replace(/^\s*\/\/.*$/gm,'')).join('\n;\n');
  const W = [...new Set([...s.matchAll(/window\.([A-Za-z_][A-Za-z0-9_]*)/g)].map(m => m[1]))], top = n => new RegExp('^(const|let|var|function) '+n+'\\b','m').test(s), N = W.filter(n => !top(n));
  s = s.replace(/window\.([A-Za-z_][A-Za-z0-9_]*)/g, '__w.$1');
  return `// ERZEUGT von tools/biomlib.mjs aus tools/entwurf-v16. Nicht von Hand ändern.\nfunction biomLib(SPECIES){   // eigene Kopie der Artdaten, damit die Zeichnungen nie Spieldaten ändern\nlet DPR=2,ctx=document.createElement('canvas').getContext('2d'),cv=ctx.canvas,VW=844,VH=390;\nlet ${N.join(',')};\nconst __w = {${W.map(n => `get ${n}(){return ${n};},set ${n}(v){${n}=v;}`).join(',')}};\n${s}\nreturn {BIO,PFL,F5,cvs,C,BT,W:__w,CH:{chim,ARTB:__w.ARTB,KID,C1}};\n}\n`;
}
if (process.argv[1] === fileURLToPath(import.meta.url)){ const o = lib(); fs.writeFileSync(fileURLToPath(new URL('../src/js/05d-biomlib.js',import.meta.url)), o); console.log('05d-biomlib.js', o.length, 'Zeichen'); }

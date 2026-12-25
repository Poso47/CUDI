// Spielseite mit allen Zeichenbausteinen öffnen
import path from 'path';import {fileURLToPath} from 'url';
export const lade=async b=>{const d=path.dirname(fileURLToPath(import.meta.url)),l=path.join(d,'../entwurf-lobby'),p=await b.newPage({viewport:{width:1200,height:600}});p.on('pageerror',e=>console.log('ERR',e.message));p.on('console',m=>m.type()==='error'&&console.log('KONSOLE',m.text()));
await p.goto('file://'+path.resolve(d,'../../index.html'));await p.waitForTimeout(800);for(const f of['koenigin.js','basis.js','seiten.js','laden.js','koenigin8.js','koenigin7-seiten.js','lobby3.js','misch.js','dynastie.js'])await p.addScriptTag({path:path.join(l,f)});for(const f of['figuren.js','maechtig.js','seiten.js','helden.js','mitte.js','film.js'])await p.addScriptTag({path:path.join(d,f)});
await p.evaluate(()=>{window.requestAnimationFrame=()=>0;return Promise.all([500,600,700].map(w=>document.fonts.load(w+' 40px Fredoka')));});return p;};

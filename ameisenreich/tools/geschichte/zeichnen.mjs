// node zeichnen.mjs <Zielordner> [Namen,...]   nutzt die Bausteine aus ../entwurf-lobby
import {chromium} from '/opt/node22/lib/node_modules/playwright/index.mjs';import path from 'path';import fs from 'fs';import {fileURLToPath} from 'url';
const d=path.dirname(fileURLToPath(import.meta.url)),l=path.join(d,'../entwurf-lobby'),b=await chromium.launch(),p=await b.newPage({viewport:{width:1200,height:600},deviceScaleFactor:1.5});p.on('pageerror',e=>console.log('ERR',e.message));
await p.goto('file://'+path.resolve(d,'../../index.html'));await p.waitForTimeout(1000);
for(const f of[...['koenigin.js','basis.js','seiten.js','laden.js','koenigin8.js','koenigin7-seiten.js','lobby3.js','misch.js','dynastie.js'].map(f=>path.join(l,f)),path.join(d,'figuren.js'),path.join(d,'maechtig.js'),path.join(d,'seiten.js'),path.join(d,'helden.js'),path.join(d,'mitte.js'),path.join(d,'film.js')])if(fs.existsSync(f))await p.addScriptTag({path:f});
const w=process.argv[3]?process.argv[3].split(','):await p.evaluate(()=>Object.keys(SEITE).filter(k=>k.startsWith('G')));
for(const n of w){await p.evaluate(n=>{let e=document.getElementById('sk');if(!e){e=document.createElement('div');e.id='sk';document.body.append(e);const s=document.createElement('style');s.textContent=STIL+(window.STIL2||'');document.head.append(s);}e.innerHTML=SEITE[n]();},n);await p.waitForTimeout(400);await p.screenshot({path:path.join(process.argv[2],n+'.jpg'),type:'jpeg',quality:90});}
await b.close();

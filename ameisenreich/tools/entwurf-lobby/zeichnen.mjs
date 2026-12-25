// node zeichnen.mjs <Zielordner> [Namen,...]
import { chromium } from '/opt/node22/lib/node_modules/playwright/index.mjs';import path from 'path';import {fileURLToPath} from 'url';import fs from 'fs';
const d=path.dirname(fileURLToPath(import.meta.url)),b=await chromium.launch(),p=await b.newPage({viewport:{width:1200,height:600},deviceScaleFactor:1.5});p.on('pageerror',e=>console.log('ERR',e.message));p.on('console',m=>console.log(m.text().slice(0,200)));
await p.goto('file://'+path.resolve(d,'../../index.html'));await p.waitForTimeout(900);for(const f of['koenigin.js','basis.js','seiten.js','laden.js','koenigin8.js','koenigin7-seiten.js','lobby3.js','misch.js','dynastie.js','erdlobby.js','stufen.js','teile.js'])if(fs.existsSync(path.join(d,f)))await p.addScriptTag({path:path.join(d,f)});
const L=await p.evaluate(()=>Object.keys(window.SEITE)),w=process.argv[3]?process.argv[3].split(','):L;
for(const n of w){await p.evaluate(n=>{let e=document.getElementById('sk');if(!e){e=document.createElement('div');e.id='sk';document.body.append(e);const s=document.createElement('style');s.textContent=STIL;document.head.append(s);}e.innerHTML=SEITE[n]();},n);await p.waitForTimeout(350);await p.screenshot({path:path.join(process.argv[2],n+'.jpg'),type:'jpeg',quality:90});}
await b.close();

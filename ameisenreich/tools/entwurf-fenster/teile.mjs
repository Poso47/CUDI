// node tools/entwurf-fenster/teile.mjs   schreibt assets/ui/*.webp
import {createRequire} from 'module'; import fs from 'fs'; import path from 'path'; import {fileURLToPath} from 'url'; const {chromium}=createRequire('/opt/node22/lib/node_modules/')('playwright');
const D=path.dirname(fileURLToPath(import.meta.url)), b=await chromium.launch(), p=await b.newPage({viewport:{width:844,height:390}}); p.on('pageerror',e=>console.log('ERR',e.message));
await p.goto('file://'+path.join(D,'../../game.html')+'#ohnefilm'); await p.waitForTimeout(500); for (const f of ['stil.js','teile.js']) await p.addScriptTag({path:path.join(D,f)});
const R=await p.evaluate(()=>teile()); for (const k in R){ const u=Buffer.from(R[k].split(',')[1],'base64'); fs.writeFileSync(path.join(D,'../../assets/ui',k+'.webp'),u); console.log(k,u.length); } await b.close();

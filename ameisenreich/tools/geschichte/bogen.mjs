// node bogen.mjs <Ziel> <Film> <Bilder> <Spalten>   Prüfbogen und Zeit je Bild
import {chromium} from '/opt/node22/lib/node_modules/playwright/index.mjs';import fs from 'fs';import {lade} from './lade.mjs';
const [,,Z,n,k,sp]=process.argv,b=await chromium.launch(),p=await lade(b),t=Date.now();const u=await p.evaluate(([n,k,sp])=>BOGEN(n,k,sp),[n,+k,+sp]);fs.writeFileSync(Z,Buffer.from(u.split(',')[1],'base64'));console.log(n,((Date.now()-t)/k|0)+' ms je Bild',await p.evaluate(n=>FILM.dauer(n),n)+' s');await b.close();

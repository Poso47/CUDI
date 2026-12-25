// node zeichnen.mjs <Rohbilder> <Zielordner> [Namen,...]
import {chromium} from '/opt/node22/lib/node_modules/playwright/index.mjs';import path from 'path';import fs from 'fs';import {fileURLToPath} from 'url';
const d=path.dirname(fileURLToPath(import.meta.url)),[,,R,O,w]=process.argv,b=await chromium.launch(),p=await b.newPage({viewport:{width:1200,height:600},deviceScaleFactor:1.5});p.on('pageerror',e=>console.log('ERR',e.message));
await p.goto('file://'+path.resolve(d,'../../index.html'));await p.waitForTimeout(1200);
await p.evaluate(async l=>{window.ROH={};for(const [n,s] of l){const i=new Image();i.src=s;await i.decode();ROH[n]=i;}},fs.readdirSync(R).filter(f=>f.endsWith('.png')).map(f=>[f.slice(0,-4),'data:image/png;base64,'+fs.readFileSync(path.join(R,f)).toString('base64')]));
await p.addScriptTag({path:path.join(d,'seiten.js')});
for(const n of w?w.split(','):await p.evaluate(()=>Object.keys(SEITE))){await p.evaluate(n=>{let e=document.getElementById('sk');if(!e){e=document.createElement('div');e.id='sk';document.body.append(e);const s=document.createElement('style');s.textContent=STIL;document.head.append(s);}e.innerHTML=SEITE[n]();},n);await p.waitForTimeout(400);await p.screenshot({path:path.join(O,n+'.jpg'),type:'jpeg',quality:90});}
await b.close();

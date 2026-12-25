// node sym9.mjs <ziel.jpg>: zeigt alle Knopf-Symbole groß und in echter Größe
import {createRequire} from 'module'; import fs from 'fs'; const {chromium}=createRequire('/opt/node22/lib/node_modules/')('playwright'),D='/home/user/CUDI/ameisenreich';
const b=await chromium.launch(),p=await b.newPage({viewport:{width:844,height:390}}); p.on('pageerror',e=>console.log('JS',e.stack.slice(0,400))); await p.goto('file://'+D+'/game.html'); await p.waitForTimeout(1200);
await p.addScriptTag({content:fs.readFileSync(D+'/tools/entwurf-welt/symbole9.js','utf8')});
const u=await p.evaluate(async()=>{await document.fonts.ready;const[c,x]=mkCv(1688,664);x.scale(2,2);blatt9(x,844,332);return c.toDataURL('image/jpeg',.94);}); fs.writeFileSync(process.argv[2],Buffer.from(u.split(',')[1],'base64')); await b.close();

// node video.mjs <Bilderordner> <Teil> <Teile>   schreibt 24 Bilder je Sekunde, danach ffmpeg
import {chromium} from '/opt/node22/lib/node_modules/playwright/index.mjs';import path from 'path';import fs from 'fs';import {fileURLToPath} from 'url';
const d=path.dirname(fileURLToPath(import.meta.url)),l=path.join(d,'../entwurf-lobby'),[,,Z,i,n]=process.argv,b=await chromium.launch(),p=await b.newPage({viewport:{width:1200,height:600}});p.on('pageerror',e=>console.log('ERR',e.message));
await p.goto('file://'+path.resolve(d,'../../index.html'));await p.waitForTimeout(800);
for(const f of['koenigin.js','basis.js','seiten.js','laden.js','koenigin8.js','koenigin7-seiten.js','lobby3.js','misch.js','dynastie.js'])await p.addScriptTag({path:path.join(l,f)});for(const f of['figuren.js','maechtig.js','seiten.js','film.js'])await p.addScriptTag({path:path.join(d,f)});
await p.evaluate(()=>{for(const id of['app','lobby'])0;window.requestAnimationFrame=()=>0;return Promise.all([500,600,700].map(w=>document.fonts.load(w+' 40px Fredoka')));});
const N=Math.floor(await p.evaluate(()=>FILM.dauer)*24),a=Math.floor(N*i/n),e=Math.floor(N*(+i+1)/n);
for(let k=a;k<e;k+=12){const r=await p.evaluate(([a,e])=>{const o=[];for(let k=a;k<e;k++)o.push(FILM.bild(k/24));return o;},[k,Math.min(e,k+12)]);r.forEach((u,j)=>fs.writeFileSync(path.join(Z,String(k+j).padStart(5,'0')+'.jpg'),Buffer.from(u.split(',')[1],'base64')));}
console.log('Teil',i,a,e);await b.close();

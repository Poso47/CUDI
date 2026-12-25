// node video.mjs <Bilderordner> <Film: ganz|teil1|ameise|biene|spinne> <Teil> <Teile> [Bilder je Sekunde]
import {chromium} from '/opt/node22/lib/node_modules/playwright/index.mjs';import fs from 'fs';import {lade} from './lade.mjs';
const [,,Z,n,a,k,f=60]=process.argv,b=await chromium.launch(),p=await lade(b);fs.mkdirSync(Z,{recursive:true});
const N=Math.floor(await p.evaluate(n=>FILM.dauer(n),n)*f),von=Math.floor(N*a/k),bis=Math.floor(N*(+a+1)/k);
for(let i=von;i<bis;i+=20){const e=Math.min(bis,i+20),U=await p.evaluate(([n,i,e,f])=>{const o=[];for(let j=i;j<e;j++)o.push(FILM.bild(n,j/f));return o;},[n,i,e,+f]);U.forEach((u,j)=>fs.writeFileSync(`${Z}/${String(i+j).padStart(5,'0')}.jpg`,Buffer.from(u.split(',')[1],'base64')));}
console.log(n,'Teil',a,'fertig',von,bis);await b.close();

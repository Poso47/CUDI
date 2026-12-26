// Schlachtfeld in der Mitte (Urei, Kronenjagd): Boden und Dinge aus den bestätigten Skizzen als Spielbilder. node mitte.mjs <Ordner>
import {createRequire} from 'module'; import fs from 'fs'; import path from 'path'; import {fileURLToPath} from 'url'; const {chromium}=createRequire('/opt/node22/lib/node_modules/')('playwright'),D=path.dirname(fileURLToPath(import.meta.url));
let q=fs.readFileSync(path.join(D,'modi.js'),'utf8'); q=q.replace('window.modiBilder=','window.mitteBilder=').replace('W0=844','W0=2600').replace('H0=390','H0=900').replace(/const pl=G\.colonies/,'const pl=G.colonies');
const i=q.indexOf('// ---------- 3 Eroberung'); q=q.slice(0,i)+`
const nur=(w,h,f)=>{const [c,x]=mkCv(w,h);x.lineJoin=x.lineCap='round';f(x);return c.toDataURL('image/webp',.9);};
{const L=[{x:300,y:450},{x:2300,y:450}];for(let i=0;i<=22;i++){const x=300+i*2000/22,m=Math.abs(x-1300);L.push({x,y:450+Math.sin(i*1.35)*(m<330?16:46)});if(m<360)L.push({x:x+20,y:362+(i%3)*14},{x:x-14,y:540-(i%2)*18});}
const bg=neu('meadow',L),[c,x]=mkCv(3250,1125);x.imageSmoothingQuality='high';x.drawImage(bg,0,0,3250,1125);O.mitte=c.toDataURL('image/webp',.76);}
O.urei=nur(310,300,x=>urei(x,130,166,2));O.krone=nur(150,130,x=>krone(x,75,82,1.15));return O;};`;
const b=await chromium.launch(),p=await b.newPage({viewport:{width:1300,height:800}}); p.on('pageerror',e=>console.log('FEHLER',(e.stack||'').slice(0,500))); await p.goto('file://'+path.join(D,'../../index.html')+'#ohnefilm'); await p.waitForTimeout(1500); await p.addScriptTag({path:path.join(D,'../entwurf-feindnest/nester.js')}); await p.addScriptTag({content:q});
const u=await p.evaluate(()=>mitteBilder()); for(const n of['mitte','urei','krone']) fs.writeFileSync(path.join(process.argv[2],'m_'+n+'.webp'),Buffer.from(u[n].split(',')[1],'base64')); await b.close();

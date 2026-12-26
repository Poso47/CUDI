// Schlachtfeld in der Mitte (Urei, Kronenjagd): Boden und Dinge aus den bestätigten Skizzen als Spielbilder. node mitte.mjs <Ordner>
import {createRequire} from 'module'; import fs from 'fs'; import path from 'path'; import {fileURLToPath} from 'url'; const {chromium}=createRequire('/opt/node22/lib/node_modules/')('playwright'),D=path.dirname(fileURLToPath(import.meta.url));
let q=fs.readFileSync(path.join(D,'modi.js'),'utf8'); q=q.replace('window.modiBilder=','window.mitteBilder=').replace('W0=844','W0=1000').replace('H0=390','H0=640').replace(/const pl=G\.colonies/,'const pl=G.colonies');
const i=q.indexOf('// ---------- 3 Eroberung'); q=q.slice(0,i)+`
const nur=(w,h,f)=>{const [c,x]=mkCv(w,h);x.lineJoin=x.lineCap='round';f(x);return c.toDataURL('image/webp',.9);};
{const bg=neu('meadow',[{x:160,y:320},{x:840,y:320},{x:380,y:326},{x:500,y:318},{x:622,y:330},{x:272,y:316},{x:728,y:322}]);O.mitte=bg.toDataURL('image/webp',.8);}
O.urei=nur(264,300,x=>urei(x,130,166,2));O.krone=nur(150,130,x=>krone(x,75,82,1.15));return O;};`;
const b=await chromium.launch(),p=await b.newPage({viewport:{width:1000,height:640}}); p.on('pageerror',e=>console.log('FEHLER',(e.stack||'').slice(0,500))); await p.goto('file://'+path.join(D,'../../index.html')+'#ohnefilm'); await p.waitForTimeout(1500); await p.addScriptTag({path:path.join(D,'../entwurf-feindnest/nester.js')}); await p.addScriptTag({content:q});
const u=await p.evaluate(()=>mitteBilder()); for(const n of['mitte','urei','krone']) fs.writeFileSync(path.join(process.argv[2],'m_'+n+'.webp'),Buffer.from(u[n].split(',')[1],'base64')); await b.close();

// node film.mjs <Zielordner>: Aufbruch-Animation als Einzelbilder und Übersicht
import { chromium } from '/opt/node22/lib/node_modules/playwright/index.mjs';import path from 'path';import {fileURLToPath} from 'url';import fs from 'fs';
const d=path.dirname(fileURLToPath(import.meta.url)),O=process.argv[2],b=await chromium.launch(),p=await b.newPage({viewport:{width:1200,height:600},deviceScaleFactor:1.5});p.on('pageerror',e=>console.log('ERR',e.message));
await p.goto('file://'+path.resolve(d,'../../index.html'));await p.waitForTimeout(900);for(const f of['koenigin.js','basis.js','seiten.js','laden.js','koenigin8.js','koenigin7-seiten.js','lobby3.js','misch.js','dynastie.js','erdlobby.js'])if(fs.existsSync(path.join(d,f)))await p.addScriptTag({path:path.join(d,f)});
const zeig=async n=>{await p.evaluate(n=>{let e=document.getElementById('sk');if(!e){e=document.createElement('div');e.id='sk';document.body.append(e);const s=document.createElement('style');s.textContent=STIL;document.head.append(s);}e.innerHTML=SEITE[n]();},n);await p.waitForTimeout(400);};
const url=b=>'data:image/png;base64,'+b.toString('base64');
await zeig('E1x');const A=url(await p.screenshot());await zeig('E2x');const B=url(await p.screenshot());
await zeig('E1');await p.addStyleTag({content:'body.nur,body.nur #sk{background:none!important}body.nur>*:not(#sk),body.nur #sk>*:not(.sp){visibility:hidden!important}html{background:none!important}body.nur .sp,body.nur .sp *{visibility:visible!important}'});await p.evaluate(()=>{document.body.classList.add('nur');document.querySelector('#sk .sp').style.transform='translate(-50%,-50%)';});
const r=await p.evaluate(()=>{const q=document.querySelector('#sk .sp').getBoundingClientRect();return{x:q.x-6,y:q.y-6,width:q.width+12,height:q.height+18};});const S=url(await p.screenshot({clip:r,omitBackground:true}));
await p.evaluate(async([a,b,s])=>{const L=u=>new Promise(r=>{const i=new Image();i.onload=()=>r(i);i.src=u;});window.FF=FILM(await L(a),await L(b),await L(s));},[A,B,S]);
fs.mkdirSync(O+'/film',{recursive:true});const N=90;let k=0;const sch=async t=>{const u=await p.evaluate(t=>FF(t).toDataURL('image/jpeg',.93),t);fs.writeFileSync(`${O}/film/${String(k++).padStart(3,'0')}.jpg`,Buffer.from(u.split(',')[1],'base64'));};
for(let i=0;i<=N;i++)await sch(i/N);await b.close();console.log(k);

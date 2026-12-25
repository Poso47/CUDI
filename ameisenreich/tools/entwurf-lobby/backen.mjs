// Backt die Lobby (Räume ohne Himmel und Hügel) zu assets/gfx/lobby.webp. Himmel und Hügel zeichnet das Spiel je Königin selbst (07i-lobby.js)
import { chromium } from '/opt/node22/lib/node_modules/playwright/index.mjs';import path from 'path';import fs from 'fs';import {fileURLToPath} from 'url';
const d=path.dirname(fileURLToPath(import.meta.url)),b=await chromium.launch(),p=await b.newPage();p.on('pageerror',e=>console.log('ERR',e.message));
await p.goto('file://'+path.resolve(d,'../../index.html'));await p.waitForTimeout(900);await p.addScriptTag({path:path.join(d,'basis.js')});
let s=fs.readFileSync(path.join(d,'lobby3.js'),'utf8');const weg=(a,e)=>{const i=s.indexOf(a),j=s.indexOf(e,i);if(i<0||j<0)throw Error('fehlt: '+a);s=s.slice(0,i)+s.slice(j);};
weg('x.fillStyle=lin(x,0,0,0,120,...hi)',"erde(x,112,");weg("{const t=document.createElement('canvas'),k=.92;","regal(x,238,256");
s=s.replace("const HB=H7.JE[Q],hi=H7.HIMMEL[HB],","const ").replace("dkl={volcano:1,cave:1,stern:1,gift:1}[HB];","dkl=0;").replace("staub(x,500,130,200,250,'#ffe08a',22);vign(x,.5);","staub(x,500,130,200,250,'#ffe08a',22);window.BACK_X=x.canvas;");
s=s.replace("Object.assign(window.SE","LOB.N1Q&&(window.N1=LOB.N1Q);window.SEITE=window.SEITE||{};Object.assign(window.SE").replace("window.H7","(window.H7||{})");
await p.evaluate(()=>{window.KOEN7=()=>'';window.SEITE={};});await p.addScriptTag({content:s});
const u=await p.evaluate(()=>{const n=['KARTE','WABE'];for(const k of n)window[k]=window[k]||(()=>'');try{N1('mutter','');}catch(e){if(!window.BACK_X)return 'ERR '+e.message+e.stack;}const c=document.createElement('canvas');c.width=1600;c.height=800;const x=c.getContext('2d');x.imageSmoothingQuality='high';x.drawImage(BACK_X,0,0,1600,800);return c.toDataURL('image/webp',.86);});
if(u.startsWith('ERR'))console.log(u);else{fs.writeFileSync(path.resolve(d,'../../assets/gfx/lobby.webp'),Buffer.from(u.split(',')[1],'base64'));console.log('lobby.webp',fs.statSync(path.resolve(d,'../../assets/gfx/lobby.webp')).size);}await b.close();

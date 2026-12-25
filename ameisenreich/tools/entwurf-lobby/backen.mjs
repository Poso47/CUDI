// Backt die Lobby (Räume ohne Himmel und Hügel) zu assets/gfx/lobby.webp. Himmel und Hügel zeichnet das Spiel je Königin selbst (07i-lobby.js)
import { chromium } from '/opt/node22/lib/node_modules/playwright/index.mjs';import path from 'path';import fs from 'fs';import {fileURLToPath} from 'url';
const d=path.dirname(fileURLToPath(import.meta.url)),b=await chromium.launch(),p=await b.newPage();p.on('pageerror',e=>console.log('ERR',e.message));
await p.goto('file://'+path.resolve(d,'../../index.html'));await p.waitForTimeout(900);await p.addScriptTag({path:path.join(d,'basis.js')});
let s=fs.readFileSync(path.join(d,'lobby3.js'),'utf8');const weg=(a,e)=>{const i=s.indexOf(a),j=s.indexOf(e,i);if(i<0||j<0)throw Error('fehlt: '+a);s=s.slice(0,i)+s.slice(j);};
weg('x.fillStyle=lin(x,0,0,0,120,...hi)',"erde(x,112,");weg("{const t=document.createElement('canvas'),k=.92;","regal(x,238,256");
// Was sich im Spiel bewegt, wird nicht mitgebacken: Ameisen, Flammen und Lichtstaub malt 07m-leben.js
weg("for(const [a,b,s,f,o] of[[432,253,.6,1","staub(x,500,130,200,250");s=s.replace("fackel(x,138,396,.85);fackel(x,370,396,.85);","fackelStiel(x,138,396,.85);fackelStiel(x,370,396,.85);").replace("const fackel=(x,a,b,s)=>{","const fackelStiel=(x,a,b,s)=>{F(x,PP(`M${a-4*s} ${b}L${a+4*s} ${b}L${a+2.6*s} ${b+26*s}L${a-2.6*s} ${b+26*s}Z`),'#7a4522',[a-4*s,b,8*s,26*s],2.4);},fackel=(x,a,b,s)=>{");
s=s.replace("const HB=H7.JE[Q],hi=H7.HIMMEL[HB],","const ").replace("dkl={volcano:1,cave:1,stern:1,gift:1}[HB];","dkl=0;").replace("staub(x,500,130,200,250,'#ffe08a',22);vign(x,.5);","window.BACK_X=x.canvas;");
s=s.replace("Object.assign(window.SE","LOB.N1Q&&(window.N1=LOB.N1Q);window.SEITE=window.SEITE||{};Object.assign(window.SE").replace("window.H7","(window.H7||{})");
await p.evaluate(()=>{window.KOEN7=()=>'';window.SEITE={};});await p.addScriptTag({content:s});
// Zwei Bilder: alles offen und alle vier Räume noch Erde. Welche Räume offen sind, setzt das Spiel zusammen
for(const [n,zu] of[['lobby',''],['lobby_zu','ka du sc au']]){const u=await p.evaluate(zu=>{for(const k of['KARTE','WABE'])window[k]=window[k]||(()=>'');window.LOBZU=zu;window.BACK_X=null;try{N1('mutter','');}catch(e){if(!window.BACK_X)return 'ERR '+e.message+e.stack;}const c=document.createElement('canvas');c.width=1600;c.height=800;const x=c.getContext('2d');x.imageSmoothingQuality='high';x.drawImage(BACK_X,0,0,1600,800);return c.toDataURL('image/webp',.86);},zu);
if(u.startsWith('ERR'))console.log(u);else{const f=path.resolve(d,'../../assets/gfx/'+n+'.webp');fs.writeFileSync(f,Buffer.from(u.split(',')[1],'base64'));console.log(n,fs.statSync(f).size);}}await b.close();

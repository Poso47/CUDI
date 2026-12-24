// node tools/entwurf-eingang/zeichnen.mjs <Zielordner>: rendert die Skizzen im Spiel
import { createRequire } from 'module'; import fs from 'fs'; import url from 'url';
const { chromium } = createRequire('/opt/node22/lib/node_modules/x')('playwright'), o = process.argv[2], da = f => url.fileURLToPath(new URL(f,import.meta.url));
let html = fs.readFileSync(da('../../index.html'),'utf8'); html = html.replace('return {BIO,PFL,F5,cvs,C,BT}','return {BIO,PFL,F5,cvs,C,BT,WAND:__w.WAND,T:__w.TXT,halb:(__w.BRUT||BRUT).halb}'); const t = o+'/spiel.html'; fs.mkdirSync(o,{recursive:true}); fs.writeFileSync(t,html);
const b = await chromium.launch(), p = await (await b.newContext({viewport:{width:844,height:390},deviceScaleFactor:2})).newPage(); p.on('pageerror',e => console.log('FEHLER',e.message)); await p.goto('file://'+t); await p.waitForTimeout(900);
await p.evaluate(() => { cards.won = 5; cards.c.rufa = 3; cards.deck = ['lasius','rufa']; beginStory(4); $('menu').hidden = true; setView('under'); setSpeed(0); }); await p.addScriptTag({path:da('skizzen.js')});
await p.evaluate(() => { const c = G.colonies[0], q = c.chambers[0], N = c.nest, Z = []; for (let y=q.gy;y<q.gy+3;y++) for (let x=q.gx+3;x<q.gx+7;x++){ N.t[nIdx(x,y)] = 0; Z.push(nIdx(x,y)); } N.t[nIdx(q.gx+2,q.gy+1)] = N.t[nIdx(q.gx+2,q.gy)] = 0; N.ver++; c.rev.mv++; for (const i of Z) if (revBau(c,i,'brut',true)) N.fit[i] = 1; N.ver++; c.rev.mv++; const u = Z.slice(8); c.rev.brood = []; window.camFolgt = () => {}; c.ants.forEach((a,i) => { if (i < 3){ a.inn = {i:Z[5+i*2-(i>1?8:0)],j:Z[5+i*2-(i>1?8:0)],t:1}; } }); camAuto = false; ncam.ts = 62; ncam.x = q.gx+3.6; ncam.y = q.gy+.9; rtool.k = 'none'; });
const clip = {x:0,y:44,width:844,height:346};
await p.evaluate(() => { nText = () => {}; }).catch(() => {}); const aus = () => p.evaluate(() => { for (const i of ['goals','rtut','btnView','buildG','rinfo','toasts']) if ($(i)) $(i).style.visibility = 'hidden'; }); await aus();
for (const k of ['B1','B2','B3','B4']){ await p.evaluate(k => SK.brut(k),k); await p.waitForTimeout(450); await p.screenshot({path:`${o}/${k}.png`,clip}); }
await p.evaluate(() => { SK.brut('B1'); ncam.ts = 62; ncam.x = NW/2; ncam.y = .9; });
for (const k of ['E1','E2','E3','E4']) for (const [n,h] of [['a',0],['b',60]]){ await p.evaluate(([k,h]) => { SK.ein(k); G.colonies[0].nest.hug = h; },[k,h]); await p.waitForTimeout(450); await p.screenshot({path:`${o}/${k}${n}.png`,clip:{x:172,y:44,width:500,height:346}}); }
await p.evaluate(() => { setView('surface'); cam.z = 1.45; const c = G.colonies[0]; cam.x = c.x-VW/2/cam.z; cam.y = c.y-VH/2/cam.z; }); await aus();
for (const k of ['E1','E2','E3','E4']){ await p.evaluate(k => SK.ein(k),k); await p.waitForTimeout(400); await p.screenshot({path:`${o}/${k}o.png`,clip:{x:222,y:44,width:400,height:346}}); }
console.log(await p.evaluate(() => JSON.stringify(DBG.errors.slice(-4)))); await b.close();

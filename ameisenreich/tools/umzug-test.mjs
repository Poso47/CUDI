// Umzug der Königin: Der Zug läuft wirklich, alles kommt an, nichts bleibt hängen, Angriff und Speichern unterwegs. node tools/umzug-test.mjs [Bilderordner]
import {createRequire} from 'module'; import {fileURLToPath} from 'url'; import {mkdirSync} from 'fs';
const {chromium} = createRequire(import.meta.url)('playwright'), D = fileURLToPath(new URL('..',import.meta.url)), O = process.argv[2]; if (O) mkdirSync(O,{recursive:true});
const b = await chromium.launch(), p = await (await b.newContext({viewport:{width:844,height:390},hasTouch:true,isMobile:true})).newPage(); let bad = 0; const ok = (c,t) => { if (!c) bad++; console.log((c ? 'OK   ' : 'FEHL ')+t); };
p.on('pageerror',e => ok(false,'Skript '+e.message)); await p.goto('file://'+D+'index.html#ohnefilm&testmenue'); await p.waitForTimeout(1000);
const r0 = await p.evaluate(() => { tmStand(12); tmUmzug(); const R = G.colonies[0].rev, Z = R.zug; speed = 0; return {zug:!!Z, L:Z && Z.L, F:Z && Z.F.length, eier:Z && Z.eier.length, getragen:Z && Z.F.reduce((s,a) => s+a.zug.e,0)+Z.rest, futter:Z && Z.F.filter(a => a.zug.f).length}; });
ok(r0.zug && r0.L > 4,'Der Zug beginnt '+JSON.stringify(r0)); ok(r0.eier >= 7 && r0.getragen === r0.eier,'Alle Eier werden getragen'); ok(r0.futter > 0,'Jemand trägt Futter');
let n = 0, mitte = 0, alt = null, sprung = 0; for (let t=0;t<60;t++){ const r = await p.evaluate(() => { dbgSkip(.5); const c = G.colonies[0], Z = c.rev.zug; renderUnder(); if (!Z) return null; const L = {ts:1,ox:0,oy:0}, k = zugKoen(c,L); return {s:Z.s, L:Z.L, k, ord:Z.F.filter(a => a.zug && a.zug.da).map(a => +(a.zug.o).toFixed(1)), im:Z.F.filter(a => a.inn && G.colonies[0].nest.t[a.inn.i] !== 0).length}; });
  if (!r) break; n++; if (O && r.k && !r.gross){ await p.evaluate(() => { const Z = G.colonies[0].rev.zug, [x,y] = zugOrt(Z,Z.s); ncam.ts = 58; ncam.x = x; ncam.y = y; camAuto = false; }); }
  if (r.im) ok(false,'Ameise in der Erde'); if (r.k && alt) sprung = Math.max(sprung,Math.hypot(r.k.x-alt.x,r.k.y-alt.y)); alt = r.k || alt; if (r.s > 0 && r.s < r.L) mitte++;
  if (O && [1,6,10,14,18,22,26,30].includes(n)){ await p.waitForTimeout(700); await p.screenshot({path:`${O}/u${String(n).padStart(2,'0')}.png`}); } }
ok(mitte > 8,'Die Königin läuft sichtbar, halbe Sekunden unterwegs: '+mitte); ok(sprung < .9,'Kein Sprung, größter Schritt '+sprung.toFixed(2)); ok(n < 55,'Der Zug endet nach '+n/2+' s');
ok(await p.evaluate(() => { const c = G.colonies[0]; return !c.rev.zug && c.ants.every(a => !a.zug) && !DBG.errors.length; }),'Danach arbeiten alle wieder');
if (O){ await p.waitForTimeout(500); await p.screenshot({path:O+'/u99.png'}); }
const r1 = await p.evaluate(() => { tmUmzug(); const c = G.colonies[0]; dbgSkip(5); const da = !!c.rev.zug; spawnWave(c,{k:'earwig',n:4,T:1}); invade(c,'earwig',1,20,20); dbgSkip(20); return {da, zug:!!c.rev.zug, f:DBG.errors.length}; }); ok(r1.da && !r1.zug && !r1.f,'Angriff unterwegs: Sie eilt und kommt an '+JSON.stringify(r1));
const r2 = await p.evaluate(() => { tmLevel(12,2); const c = G.colonies[0]; tmUmzug(); dbgSkip(5); saveGame(); return [!!c.rev.zug,c.chambers[0].gx,c.chambers[0].gy]; });
await p.reload(); await p.waitForTimeout(900); if (!await p.isVisible('#btnContinue')) console.log(await p.evaluate(() => JSON.stringify([Object.keys(store.get(SAVE_KEY) || {}),G && G.over,modal]))); await p.tap('#btnContinue',{timeout:4000}); await p.waitForTimeout(400); const r3 = await p.evaluate(() => { const c = G.colonies[0]; dbgSkip(3); return [c.chambers[0].gx,c.chambers[0].gy,c.ants.length,DBG.errors.length]; });
ok(r2[0] && r3[0] === r2[1] && r3[1] === r2[2] && r3[2] > 5 && !r3[3],'Speichern unterwegs und weiterspielen '+JSON.stringify([r2,r3]));
console.log(bad+' Fehler'); await b.close(); process.exit(bad ? 1 : 0);

// Rauchtest: node tools/smoke.mjs [ausgabeordner]  – braucht Playwright (global installiert) und ./build.sh vorher.
// Prüft: keine JS-Fehler, Spiel läuft 200 s, Speichern/Laden identisch, Ereignis, Tempo je Schritt, Handy-Ansicht.
import { createRequire } from 'module';
import path from 'path'; import fs from 'fs'; import url from 'url';
const require = createRequire(import.meta.url);
let pw; try { pw = require('playwright'); } catch { pw = await import('/opt/node22/lib/node_modules/playwright/index.mjs'); }
const here = path.dirname(url.fileURLToPath(import.meta.url));
const page = 'file://' + path.resolve(here, '../index.html');
const out = process.argv[2] || '.'; fs.mkdirSync(out, {recursive:true});
const b = await pw.chromium.launch(); const errs = []; let fail = 0;
const ok = (c, m) => { console.log((c ? 'OK   ' : 'FEHL ') + m); if (!c) fail++; };
const p = await b.newPage({viewport:{width:1280,height:800}});
p.on('pageerror', e => errs.push(e.message)); p.on('console', m => { if (m.type() === 'error') errs.push(m.text()); });
await p.goto(page); await p.waitForTimeout(1200);
await p.click('[data-go="more"]'); await p.click('[data-go="free"]'); await p.click('#btnStart'); await p.waitForTimeout(500);
const r = await p.evaluate(() => {
  const t0 = performance.now(); AR.step(6000); const ms = (performance.now()-t0)/6000;
  const c = AR.G.colonies[0];
  const ser = () => JSON.stringify({...AR.serialize(), savedAt:0}); const s1 = ser(); AR.newGame(AR.G.opts, JSON.parse(s1)); const s2 = ser();
  startShoe(); const ev = !!AR.G.ev; AR.step(200); const fxn = AR.G.fx.length;
  return {ms, ants:c.ants.length, food:Math.round(c.food), same:s1 === s2, ev, fx:fxn, dbg:AR.DBG.errors.length, t:Math.round(AR.G.t)};
});
ok(r.ants > 0, `Volk lebt nach 200 s (${r.ants} Ameisen, ${r.food} Futter)`);
ok(r.same, 'Speichern → Laden → Speichern identisch');
ok(r.ev, `Schuh-Ereignis startet (${r.fx} Effekte)`);
ok(r.ms < 1.5, `Tempo ${r.ms.toFixed(3)} ms je Sim-Schritt`);
const lvl = Promise.all([0,1,2].map(async m => { const q = await b.newPage({viewport:{width:900,height:600}}); q.on('pageerror', e => errs.push('level: '+e.message)); await q.goto(page); await q.waitForTimeout(600);
 const r = await q.evaluate(m => STORY.map((L,i) => { if (i%3 !== m) return 0;   // jedes Level der Geschichte startet, läuft und speichert verlustfrei
  AR.newGame({mode:'story', level:i, species:'lasius', queen:'fertile', deck:L.deck || ['lasius','flavus','rufa'], seed:5}); if (L.boss) G.t = bossT(L)-1; AR.step(300);
  const ser = () => JSON.stringify({...AR.serialize(), savedAt:0}), a = ser(); AR.newGame(AR.G.opts, JSON.parse(a)); return ser() === a ? 0 : i+1; }).filter(Boolean), m); await q.close(); return r; }));
await p.evaluate(() => { cam.z = 2; clampCam(); }); await p.waitForTimeout(700);
await p.screenshot({path: path.join(out,'desktop.png')});
const ph = await b.newPage({viewport:{width:390,height:844}, deviceScaleFactor:1, isMobile:true, hasTouch:true});
ph.on('pageerror', e => errs.push('phone: '+e.message));
await ph.goto(page); await ph.waitForTimeout(1000); await ph.tap('#btnPlay'); await ph.tap('#btnNext'); await ph.waitForTimeout(1500);
await ph.screenshot({path: path.join(out,'phone.png')});
const st = (await lvl).flat();
ok(!st.length, 'alle Level der Geschichte starten und speichern identisch'+(st.length ? ': nicht '+st : ''));
const old = await p.evaluate(() => { AR.newGame({mode:'campaign', level:8, species:'rufa', queen:'fertile', seed:3}); AR.step(300); const a = JSON.stringify({...AR.serialize(), savedAt:0}); AR.newGame(JSON.parse(a).opts, JSON.parse(a)); return JSON.stringify({...AR.serialize(), savedAt:0}) === a; });
ok(old, 'Spielstand der früheren Kampagne lädt noch');
const art = await p.evaluate(() => { const v = JSON.stringify([SPECIES,NATUR,INSECTS]); biom(); return v === JSON.stringify([SPECIES,NATUR,INSECTS]) && isW('dino') && !!biom(); });
ok(art, 'Biom-Zeichnungen laden und verändern keine Spieldaten');
const dbg = await p.evaluate(() => AR.DBG.errors.map(e => e.msg.split('\n')[0]));
ok(errs.length === 0 && dbg.length === 0, 'keine JS-Fehler' + (errs.length+dbg.length ? ': '+[...errs,...dbg].slice(0,3).join(' | ') : ''));
await b.close();
console.log(fail ? `\n${fail} Prüfung(en) fehlgeschlagen` : '\nAlles grün'); process.exit(fail ? 1 : 0);

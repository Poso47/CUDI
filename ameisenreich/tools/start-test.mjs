// Der Anfang in Level 1 (Königin allein, ein Ei, Weg nach oben) und die zwölf Erfolge: node tools/start-test.mjs
import {createRequire} from 'module'; import {fileURLToPath} from 'url'; const {chromium} = createRequire(import.meta.url)('playwright');
const page = 'file://'+fileURLToPath(new URL('../index.html',import.meta.url))+'#ohnefilm', b = await chromium.launch(); let bad = 0, n = 0; const ok = (v,t) => { n++; if (!v) bad++; console.log((v ? 'OK   ' : 'FEHL ')+t); };
const neu = async () => { const p = await (await b.newContext({viewport:{width:844,height:390},hasTouch:true,isMobile:true})).newPage(); p.on('pageerror',e => ok(false,'JS-Fehler: '+e.message)); await p.goto(page); await p.waitForTimeout(900); return p; };
await Promise.all([
  (async () => { const p = await neu(); await p.evaluate(() => { $('menu').hidden = true; beginStory(0); }); await p.waitForTimeout(700);
    ok(await p.evaluate(() => { const c = G.colonies[0]; return c.ants.length === 0 && c.rev.brood.length === 0 && c.rev.solo === 1 && pathLen(c) < 0; }),'Königin ist allein und eingegraben');
    const [x,y] = await p.evaluate(() => { const L = nestLayout(), a = tileC(L,queenTiles(G.colonies[0])[0]), r = document.querySelector('canvas').getBoundingClientRect(); return [a.x+r.left,a.y+r.top]; }); await p.touchscreen.tap(x,y); await p.waitForTimeout(500);
    ok(await p.evaluate(() => { const R = G.colonies[0].rev; return R.brood.length === 1 && NATUR[R.brood[0].sp].auf[0] === 'graben' && $('rpan').hidden !== false; }),'Antippen: genau ein Ei, eine Arbeiterin, kein Feld davor');
    ok(await p.evaluate(() => { const a = {...AR.serialize(), savedAt:0}; AR.newGame(AR.G.opts,JSON.parse(JSON.stringify(a))); return G.colonies[0].rev.solo === 2; }),'Neu laden behält den Anfang');
    ok(await p.evaluate(() => { for (let i=0;i<900 && !G.colonies[0].ants.length;i++) AR.step(3); AR.step(1); return G.colonies[0].ants.length === 1 && G.colonies[0].rev.solo === 3; }),'Die erste Arbeiterin schlüpft');
    ok(await p.evaluate(() => { AR.step(900); return G.colonies[0].rev.solo === 3 && G.colonies[0].ants.length === 1; }),'Ohne Weg nach oben passiert nichts von selbst');
    ok(await p.evaluate(() => { const c = G.colonies[0]; for (const i of schacht(c)) revMark(c,i,1); for (let i=0;i<900 && c.rev.solo;i++) AR.step(3); return !c.rev.solo && pathLen(c) === 3; }),'Sie gräbt den Weg frei, dann ist er offen');
    ok(await p.evaluate(() => { const c = G.colonies[0]; const f = Math.floor(c.food/broodCost('flavus',c)); return f >= 1 && f < 3; }),'Der Rest Futter reicht für die erste Sammlerin');
    ok(await p.evaluate(() => { const c = G.colonies[0]; c.rev.q.push('lasius','lasius'); for (let i=0;i<6000 && !rvPop(c,'flavus');i++) AR.step(3); return rvPop(c,'flavus') > 0; }),'Falsch bestellt: Es kommt trotzdem eine Sammlerin, niemand hängt fest'); })(),
  (async () => { const p = await neu(); ok(await p.evaluate(() => { AR.newGame({mode:'story', level:1, species:'lasius', queen:'fertile', deck:['lasius','flavus','rufa'], seed:5}); const c = G.colonies[0]; return !c.rev.solo && c.ants.length === 6; }),'Level 2 startet mit sechs Ameisen');
    ok(await p.evaluate(() => ACH.length === 12 && ACH.filter(a => a.nek).length === 4 && BOSSL().length === 11),'Zwölf Erfolge, vier davon mit Nektar');
    ok(await p.evaluate(() => { const v = NEK.n; tat('dig',999); const a = achDone.maul; tat('dig',1); return !a && !!achDone.maul && NEK.n === v; }),'Maulwurf genau bei 1000 Blöcken, ohne Nektar');
    ok(await p.evaluate(() => { const v = NEK.n; tat('larve'); tat('larve'); tat('larve'); return NEK.n === v+ACH_NEK; }),'Überraschungsei gibt Nektar genau einmal');
    ok(await p.evaluate(() => { tat('volk',40,true); tat('volk',30,true); return TAT.volk === 40 && !achDone.ei; }),'Bestwert zählt nur den höchsten Stand');
    ok(await p.evaluate(() => { const z = TAT.heil; G.minHp = .9; achHeil(); const a = TAT.heil; G.minHp = 1; achHeil(); return a === z && TAT.heil === z+1; }),'Kein Kratzer zählt nur mit heiler Königin');
    ok(await p.evaluate(() => { cards.won = 50; cards.vl = 50; achPruef(); return ['herz','boss','hof'].every(k => achDone[k]); }),'Geschichte geschafft: Bernsteinherz, Bossjägerin, Hofstaat');
    await p.reload(); await p.waitForTimeout(900); ok(await p.evaluate(() => !!achDone.maul && !!achDone.larve && TAT.dig === 1000),'Erfolge bleiben nach dem Neuladen');
    await p.evaluate(() => showMenu('ach')); await p.waitForTimeout(500); ok(await p.evaluate(() => document.querySelectorAll('#achList .erf').length === 12 && document.querySelectorAll('#achList .erf.ok').length >= 5 && [...document.querySelectorAll('#achList .erf .tu')].every(e => getComputedStyle(e).backgroundImage.startsWith('url'))),'Seite zeigt zwölf Trophäen mit Bild'); })()]);
await b.close(); console.log(`Anfang und Erfolge: ${n-bad} ok, ${bad} Fehler`); process.exit(bad ? 1 : 0);

// Sprüche der Königin: jeder Anlass löst aus, die Blase verdeckt keinen Knopf, wiederholt nichts, stört nicht. node tools/hof-test.mjs [Bilderordner]
import {createRequire} from 'module'; import path from 'path'; import url from 'url';
const pw = createRequire(import.meta.url)('playwright'), out = process.argv[2], b = await pw.chromium.launch(), F = []; let fehl = 0;
const ok = (c,m) => { console.log((c ? 'OK   ' : 'FEHL ')+m); if (!c) fehl++; }, basis = 'file://'+path.resolve(path.dirname(url.fileURLToPath(import.meta.url)),'../index.html')+'#ohnefilm';
await Promise.all([[844,390],[568,320],[390,844]].map(async ([w,h]) => {
  const c = await b.newContext({viewport:{width:w,height:h}, hasTouch:true, isMobile:true}), p = await c.newPage(), n = w+'×'+h+' '; p.on('pageerror', e => F.push(n+e.message));
  const bild = async s => { if (out) await p.screenshot({path:path.join(out,`hof_${w}_${s}.png`)}); };
  await p.goto(basis); await p.waitForTimeout(600); await p.evaluate(() => { cards.won = 6; cards.vl = 10; beginStory(4); G.colonies[0].food = 60; HOF.pause = 0; settings.tippZu = true; });
  const lage = () => p.evaluate(() => { const e = $('hofS'); if (e.hidden) return 'weg'; const q = e.getBoundingClientRect(); if (q.left < -1 || q.top < -1 || q.right > innerWidth+1 || q.bottom > innerHeight+1) return 'ausserhalb '+[q.left,q.top,q.right,q.bottom].map(Math.round);
    for (const k of document.querySelectorAll('#app button')){ const r = k.getBoundingClientRect(); if (r.width && !(G.over && k.closest('#rpan')) && k.checkVisibility() && !k.closest('.overlay,#menu') && r.left < q.right-1 && r.right > q.left+1 && r.top < q.bottom-1 && r.bottom > q.top+1) return 'verdeckt '+(k.id || k.dataset.rt || k.dataset.tool || k.textContent); } return $('hofT').textContent; });
  const da = async (a,m) => { const t = await lage(), L = await p.evaluate(a => SPRUCH.ameise[a], a); ok(L.includes(t), n+m+': '+t); };
  const still = async (m,a) => { const z = await p.evaluate(() => [$('hofS').hidden,HOF.merk && HOF.merk.a]); ok(z[0] && z[1] === a, n+m+': nichts ploppt auf, gemerkt: '+z[1]); };
  await p.waitForFunction(() => HOF.merk && HOF.merk.a === 'start',null,{timeout:40000}).catch(() => {}); await still('Start','start');
  await p.evaluate(() => { const c = G.colonies[0]; c.hp = c.maxHp*.8; hofUhr(); }); await still('verletzt','verletzt');
  await p.evaluate(() => { G.colonies[0].rev.waveOn = true; hofUhr(); }); await still('Angriff','angriff'); await p.evaluate(() => hofTipp()); await da('angriff','angetippt nach Angriff'); await bild('angriff'); await p.evaluate(() => { hofStill(); HOF.tipp = []; });
  await p.evaluate(() => { G.t = 40; HOF.f = false; G.colonies[0].food = 0; hofUhr(); }); await still('Hunger','hunger'); await p.evaluate(() => { G.colonies[0].food = 60; });
  await p.evaluate(() => { HOF.k = -1; hofUhr(); }); await still('neues Revier','karte');
  await p.evaluate(() => { HOF.l = -1; hofUhr(); }); await still('Larve','larve'); await p.evaluate(() => { HOF.merk = null; });
  for (const v of ['surface','under']){ await p.evaluate(v => { setView(v); revHud(); hofStill(); hofSagt('tipp'); hofPlatz($('hofS')); }, v); await p.waitForTimeout(400); const t = await lage(); ok(t !== 'weg' && !/^(verdeckt|ausserhalb)/.test(t), n+v+': '+t); await bild(v); }
  await p.evaluate(() => { hofStill(); openRev({k:'queen'}); hofTipp(); }); await p.waitForTimeout(400); if (h < 340){ const z = await lage(); ok(!/^(ausserhalb|verdeckt)/.test(z), n+'verdeckt auch bei offenem Feld nichts: '+z); await p.evaluate(() => { rpan = null; revHud(); hofUhr(); }); } await da('tipp','angetippt'); await bild('tipp');
  await p.evaluate(() => { hofTipp(); hofTipp(); hofTipp(); hofUhr(); }); await da('oft','oft angetippt');
  const R = await p.evaluate(() => { const o = {}; for (const q in SPRUCH) for (const a in SPRUCH[q]){ delete SPB[q+a]; const s = Array.from({length:40}, () => spruch(q,a)); o[q+a] = [0,10,20,30].every(i => new Set(s.slice(i,i+10)).size === 10) && s.every((x,i) => !i || x !== s[i-1]); } return Object.values(o).every(Boolean); }); ok(R, n+'zehn verschiedene, bevor sich etwas wiederholt');
  await p.evaluate(() => { rpan = null; hofStill(); G.over = true; revEnd(true); }); await da('sieg','Sieg'); await p.waitForTimeout(2900); ok(await p.evaluate(() => !$('end').hidden && $('hofS').hidden), n+'danach kommt die Auswertung');
  await p.evaluate(() => { $('end').hidden = true; beginStory(4); }); await p.waitForFunction(() => HOF.g === G,null,{timeout:20000}); await p.evaluate(() => { hofStill(); G.over = true; revEnd(false); }); await da('niederlage','Niederlage');
  await p.evaluate(() => { HOF.pause = 75; HOF.r = 0; hofStill(); HOF.t = performance.now()/1000; G.over = false; }); ok(await p.evaluate(() => !hofSagt('karte')), n+'zwischen kleinen Sprüchen ist Pause');
  ok(!(await p.evaluate(() => DBG.errors.map(e => e.kurz).join('|'))), n+'keine Fehler'); await c.close();
}));
ok(!F.length,'keine JS-Fehler '+F.join('|')); await b.close(); process.exit(fehl ? 1 : 0);

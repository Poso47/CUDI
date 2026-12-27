// Erster Start wie beim Spieler: Titel → Teil 1 → Überspringen → Teamwahl (gesperrte Völker, Zurück, Ameise) → Flucht → Level 1.
// node tools/film-test.mjs [Bilderordner]
import {createRequire} from 'module';
import path from 'path';
import url from 'url';
const pw = createRequire(import.meta.url)('playwright'), out = process.argv[2];
const b = await pw.chromium.launch(), F = []; let fehl = 0;
const ok = (c,m) => { console.log((c ? 'OK   ' : 'FEHL ')+m); if (!c) fehl++; };
const basis = 'file://'+path.resolve(path.dirname(url.fileURLToPath(import.meta.url)),'../index.html');
await Promise.all([[844,390],[568,320],[1280,800]].map(async ([w,h]) => {
  const c = await b.newContext({viewport:{width:w,height:h}, hasTouch:true, isMobile:w < 1000}), p = await c.newPage(), n = w+'×'+h+' ';
  p.on('pageerror', e => F.push(w+': '+e.message));
  const bild = async s => { if (out) await p.screenshot({path:path.join(out,`film_${w}_${s}.png`)}); };
  await p.goto(basis+'?film'); await p.waitForFunction(() => FILM.an() && FILM.an().da, null, {timeout:20000});
  ok(await p.isVisible('#filmTitel'), n+'Titel erscheint beim ersten Start'); await p.waitForTimeout(300); await bild('titel');
  await p.tap('#filmTitel'); await p.waitForTimeout(700); ok(await p.evaluate(() => FILM.an().z === 'teil1' && FILM.an().t > .2), n+'Film läuft');
  const musik = async (k,t) => { await p.waitForFunction(k => { const m = FILM.musik(); return m && m.k === k; }, k, {timeout:9000}).catch(() => 0); return p.evaluate(([k,t]) => { const m = FILM.musik(), a = FILM.an(); return !!m && m.k === k && m.schl === t && (t || Math.abs(m.bei-a.t) < .35); },[k,t]); };
  ok(await musik('film1',false), n+'Musik läuft im Takt mit dem Bild');
  await p.evaluate(() => FILM.zeit(38)); await p.waitForTimeout(300); await bild('teil1');
  await p.tap('#filmSkip'); await p.waitForTimeout(200); await p.evaluate(() => FILM.zeit(3)); await p.waitForTimeout(200); await bild('wahl'); ok(await musik('film1',true), n+'Musik läuft in der Auswahl als Schleife');
  const K = await p.$$('#filmWahl button');
  await K[1].tap(); await p.waitForTimeout(900); ok(await p.isDisabled('#filmNimm'), n+'Bienen sind sichtbar, aber gesperrt'); await bild('biene');
  await p.tap('#filmZur'); await p.waitForTimeout(150); await K[0].tap(); await p.waitForTimeout(900); await bild('ameise');
  ok(await p.evaluate(() => [...document.querySelectorAll('#film .fbtn')].filter(e => e.offsetParent).map(e => e.getBoundingClientRect()).every(q => q.left >= 0 && q.top >= 0 && q.right <= innerWidth+1 && q.bottom <= innerHeight+1 && q.height >= 40)), n+'Knöpfe ganz im Bild und groß genug');
  await p.tap('#filmNimm'); await p.waitForTimeout(500); ok(await p.evaluate(() => FILM.an().z === 'teil2'), n+'Flucht beginnt'); ok(await musik('film2',false), n+'Musik der Flucht läuft im Takt'); await p.evaluate(() => FILM.zeit(20)); await p.waitForTimeout(400); let folgt = false; for (let k=0;k<8 && !(folgt = await musik('film2',false));k++) await p.waitForTimeout(250); ok(folgt, n+'Musik folgt einem Sprung');
  if (w === 844){ await p.evaluate(() => { for (const n of ['teil1','teil2']) for (let t=.1;t<FILM.dauer(n);t+=.37) FILM.bild(n,t,160); }); ok(await p.evaluate(() => !DBG.errors.length), n+'jede Szene zeichnet ohne Fehler'); ok(await p.evaluate(() => FILM.TEILE.teil2.length === 12 && ['b_karmina','b_nyxara','x_karmina','w_karmina','d1_karmina','d6_karmina','g_karmina','j_ameise','p_spinne','kammer','larve'].every(k => FILM.FB[k])), n+'Schlacht, Tod und Anfang haben alle Bilder'); }
  await p.evaluate(() => FILM.zeit(FILM.dauer('teil2')-.3)); await p.waitForTimeout(1500);
  ok(await p.evaluate(() => FILM.an() && FILM.an().z === 'kokon' && $('filmNimm').hidden && $('filmSkip').hidden), n+'Königinnenwahl im Kokon, erst wählen, dann weiter'); ok(await musik('film3',true), n+'Musik der Wahl läuft als Schleife'); await bild('kokon');
  const w3 = w === 844 ? 1 : w === 568 ? 2 : 0, KQ = ['fertile','digger','gather'][w3], K3 = await p.$$('#filmWahl button'); await K3[(w3+1)%3].tap(); await p.waitForTimeout(300); await K3[w3].tap(); await p.waitForTimeout(700); await bild('kokon_wahl');
  ok(await p.evaluate(i => FILM.an().kw === i && KWAHL.V.every(v => RQ[v.q] && RQ[v.q].f === v.f && RQ[v.q].kann === v.d && QUEENS[v.q].n === v.n && QUEENS[v.q].r === 0),w3), n+'Umentscheiden geht, Namen und Kräfte stimmen mit dem Spiel überein');
  ok(await p.evaluate(() => { const q = $('filmNimm').getBoundingClientRect(); return q.width > 0 && q.left >= 0 && q.right <= innerWidth+1 && q.bottom <= innerHeight+1 && q.height >= 40; }), n+'Knopf der Königinnenwahl im Bild');
  await p.tap('#filmNimm'); await p.waitForTimeout(900); await p.evaluate(() => { if (FILM.an() && FILM.an().z === 'teil3' && FILM.video()) FILM.zeit(FILM.video().duration-.6); }); await p.waitForFunction(() => !FILM.an() && G && G.opts.mode === 'story',null,{timeout:15000}).catch(() => {}); await p.waitForTimeout(600);
  ok(await p.evaluate(k => cards.queen === k && qFree(k) && G && G.opts.queen === k,KQ), n+'die gewählte Königin regiert ab Level 1');
  ok(await p.evaluate(() => !FILM.an() && $('film').hidden && G && G.opts.mode === 'story' && G.opts.level === 0 && $('menu').hidden), n+'danach startet Level 1'); await bild('level1'); ok(await p.evaluate(() => !FILM.musik()), n+'Musik ist im Level aus');
  await p.goto('about:blank'); await p.goto(basis+'?film'); await p.waitForTimeout(1200);
  ok(await p.evaluate(() => !FILM.an()), n+'zweiter Start ohne Film');
  const f = await p.evaluate(() => DBG.errors.map(e => e.kurz+' '+e.quelle).join(' | ')); ok(!f, n+'keine Fehler '+f);
  await c.close();
}));
ok(!F.length, 'keine JS-Fehler '+F.join(' | ')); await b.close(); process.exit(fehl ? 1 : 0);

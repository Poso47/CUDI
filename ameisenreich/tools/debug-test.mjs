// Prüft das Debug-Werkzeug selbst: Fehler landet mit Datei und Zeile im Bericht, bleibt nach Neuladen, Selbsttest läuft, Fortschritt bleibt heil.
import {createRequire} from 'module';
import path from 'path';
import url from 'url';
import fs from 'fs';
const pw = createRequire(import.meta.url)('playwright'), hier = path.dirname(url.fileURLToPath(import.meta.url));
const b = await pw.chromium.launch(); let fehl = 0;
const ok = (c,m) => { console.log((c ? 'OK   ' : 'FEHL ')+m); if (!c) fehl++; };
const DATEI_ = path.resolve(hier,'../index.html'), FS_ = await import('fs');
const HTTP_ = (await import('http')).createServer((q,r) => { r.setHeader('content-type','text/html; charset=utf-8'); r.end((HTTP_.h = HTTP_.h || FS_.readFileSync(DATEI_))); }); await new Promise(r => HTTP_.listen(0,r));   // über http: Chromium kann den Speicher von file-Seiten beim Neuladen verlieren
const basis = `http://127.0.0.1:${HTTP_.address().port}/`, anteil = +(process.argv[2] || 50);
const c = await b.newContext({viewport:{width:844,height:390}, hasTouch:true, isMobile:true}), p = await c.newPage();
await p.goto(basis); await p.waitForTimeout(700);
// echte Funktion mit kaputten Daten aufrufen: spName(undefined-Objekt) wirft in src/js
const r = await p.evaluate(() => new Promise(f => { setTimeout(() => { setTimeout(() => f(DBG.errors[0]),50); beginStory(9999); },0); }));
ok(!!r, 'Fehler wird gefangen: '+(r && r.kurz));
const q = r && (r.quelle[0] || ''), m = q.match(/(\S+\.js):(\d+)/);
ok(m && fs.readFileSync(path.join(hier,'../src/js',m[1]),'utf8').split('\n')[+m[2]-1].length > 0, 'Quelle ist Datei und Zeile: '+q);
if (m){ const z = fs.readFileSync(path.join(hier,'../src/js',m[1]),'utf8').split('\n')[+m[2]-1]; const fn = q.split(' ')[0]; ok(z.includes('begin') || z.includes('STORY') || z.includes(fn), 'Zeile passt zum Fehler: '+z.trim().slice(0,90)); }
await p.reload(); await p.waitForTimeout(700);
ok(await p.evaluate(() => JSON.parse(dbgReport()).fehler_letzter_besuch.fehler.length > 0), 'Fehler ist nach Neuladen noch im Bericht');
await p.tap('[data-go="more"]'); await p.waitForTimeout(200);
ok(await p.isVisible('#btnFehler') && await p.isVisible('#btnFilm'), 'Mehr zeigt „Film ansehen“ und „Fehlerbericht“');
await p.tap('#btnFilm'); await p.waitForTimeout(600); ok(await p.evaluate(() => !!FILM.an()), 'Film startet auf Wunsch'); await p.evaluate(() => FILM.ende && FILM.ende()); await p.waitForTimeout(200);
await p.evaluate(() => { if (FILM.an()) location.reload(); }); await p.waitForTimeout(700);
const t = await p.evaluate(async n => { dbgBis(9); const a = JSON.stringify(cards); const E = await dbgTest(null,n); return {E:E.filter(e => !e.ok), n:E.length, ms:E.reduce((s,e) => s+e.ms,0), heil:a === JSON.stringify(cards), won:cards.won, vl:cards.vl}; }, anteil);
ok(!t.E.length, `Selbsttest: ${t.n} Prüfungen in ${(t.ms/1000).toFixed(1)} s `+t.E.map(e => e.n+' '+e.x).join(' | '));
ok(t.heil, `Fortschritt bleibt heil (Level ${t.won}, Volkslevel ${t.vl})`);
await b.close(); process.exit(fehl ? 1 : 0);

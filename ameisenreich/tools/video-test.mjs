// 3D-Film im Spiel: spielt das Video, laufen Texte und Musik mit, kommt die Teamwahl im Standbild, geht es danach weiter? Und: ohne Video läuft der gezeichnete Film.
// node tools/video-test.mjs <Ordner mit film1.webm film2.webm (dem Testbrowser fehlt MP4)> <Bilderordner>
import {createRequire} from 'module';
import path from 'path';
import url from 'url';
import fs from 'fs';
import http from 'http';
const pw = createRequire(import.meta.url)('playwright'), [,,V,out] = process.argv, WZ = path.resolve(path.dirname(url.fileURLToPath(import.meta.url)),'..'); let fehl = 0;
const ok = (c,m) => { console.log((c ? 'OK   ' : 'FEHL ')+m); if (!c) fehl++; };
let gibt = true;
const srv = http.createServer((q,r) => {
  const u = q.url.split(/[?#]/)[0], m = u.match(/(film\d(?:_[a-z]+)?)\.mp4/), f = m ? path.join(V,m[1]+'.webm') : path.join(WZ,u === '/' ? 'index.html' : u);
  if ((m && !gibt) || !fs.existsSync(f)){ r.writeHead(404); r.end(); return; }
  const n = fs.statSync(f).size, b = /bytes=(\d+)-(\d*)/.exec(q.headers.range || ''), t = m ? 'video/webm' : f.endsWith('.html') ? 'text/html' : 'application/octet-stream';
  if (b){ const a = +b[1], e = b[2] ? +b[2] : n-1; r.writeHead(206,{'Content-Type':t,'Content-Range':'bytes '+a+'-'+e+'/'+n,'Content-Length':e-a+1,'Accept-Ranges':'bytes'}); fs.createReadStream(f,{start:a,end:e}).pipe(r); }
  else { r.writeHead(200,{'Content-Type':t,'Content-Length':n,'Accept-Ranges':'bytes'}); fs.createReadStream(f).pipe(r); }
});
await new Promise(k => srv.listen(0,k));
const B = 'http://localhost:'+srv.address().port+'/index.html?film', b = await pw.chromium.launch();
const neu = async (w,h) => (await b.newContext({viewport:{width:w,height:h},hasTouch:true,isMobile:true,serviceWorkers:'block'})).newPage();
const bereit = p => p.waitForFunction(() => FILM.an() && FILM.an().da,null,{timeout:40000});
for (const [w,h] of [[844,390],[568,320]]){
  gibt = true; const p = await neu(w,h), n = w+'×'+h+' ', F = []; p.on('pageerror',e => F.push(e.message));
  const bild = async s => { if (out) await p.screenshot({path:path.join(out,'video_'+w+'_'+s+'.png')}); };
  await p.goto(B); await bereit(p); await p.waitForTimeout(3000); await p.tap('#filmTitel'); await p.waitForTimeout(1500);
  ok(await p.evaluate(() => !!FILM.video() && FILM.an().t > .3),n+'Teil 1 läuft als Video');
  await p.evaluate(() => FILM.zeit(33.6)); await p.waitForTimeout(1500);
  ok(await p.evaluate(() => FILM.an().t > 33 && FILM.an().t < 40),n+'Sprung im Video'); await bild('1_text');
  ok(await p.evaluate(() => { const m = FILM.musik(); return !m || Math.abs(m.bei-FILM.an().t) < .6; }),n+'Musik passt zum Bild');
  await p.evaluate(() => FILM.zeit(30.4)); await p.waitForTimeout(700);
  ok(await p.evaluate(() => { const t = FILM.an().t, b = FBLASE.jetzt('teil1',t)[0], c = $('filmC'), k = c.width/FILM.W; if (!b) return false; const S = b.T.reduce((a,q) => q[0] <= t ? q : a,b.T[0]), d = c.getContext('2d').getImageData((S[3]-b.w*.42)*k,(S[4]-6)*k,1,1).data; return d[0] > 225 && d[1] > 200 && d[2] > 150; }),n+'Sprechblase steht im Bild'); await bild('1_blase');
  if (w === 844) for (const f of await p.evaluate(() => { const F = []; for (const f in FBLASE.L){ const L = FBLASE.L[f]; L.forEach((b,i) => { const t = b.z.join(' '), n = f+' '+b.von+' „'+t+'“: ';
    if (b.bis-b.von < Math.max(.75,t.length*.05)) F.push(n+'zu kurz zum Lesen'); if ((b.art === 'N' || b.art === 's') && t.includes('!')) F.push(n+'Spinnen rufen nicht'); if ((t.match(/[.!?]/g) || []).length > 2) F.push(n+'mehr als zwei Sätze');
    for (const q of b.T) if (q[3]-b.w/2 < 60 || q[3]+b.w/2 > 1220 || q[4]-b.h/2 < 8 || q[4]+b.h/2 > 510 || (q[3]+b.w/2 > 995 && q[4]-b.h/2 < 110)) F.push(n+'außerhalb des sicheren Bereichs'); if (i && b.von < L[i-1].bis-.4) F.push(n+'überdeckt die vorige Blase');
    for (const [q,a,e] of FILM.VTEXT[f]) if (a < b.bis-.12 && e > b.von+.12) F.push(n+'gleichzeitig mit „'+q+'“'); }); } return F; })) ok(false,f);
  ok(await p.evaluate(() => FBLASE.L.teil1.length >= 20 && FBLASE.L.teil2.length >= 12),n+'Dialog in beiden Teilen');
  await p.tap('#filmSkip'); await p.waitForTimeout(2500);
  ok(await p.evaluate(() => FILM.an().z === 'wahl' && FILM.an().tw && !FILM.video()),n+'Teamwahl im Standbild'); await bild('2_wahl');
  const K = await p.$$('#filmWahl button');
  for (const i of [1,2]){
    await K[i].tap(); await p.waitForTimeout(1500);
    ok(await p.evaluate(() => $('filmNimm').hidden && !$('filmZur').hidden),n+'gesperrtes Volk lässt sich nur ansehen'); await bild('3_'+i);
    await p.tap('#filmZur'); await p.waitForTimeout(600);
  }
  await K[0].tap(); await p.waitForTimeout(1500); await bild('4_ameise');
  const z = await p.evaluate(() => { const r = $('filmC').getBoundingClientRect(); return [r.left+r.width*.62,r.top+r.height*.5]; });
  await p.touchscreen.tap(z[0],z[1]); await p.waitForTimeout(900);
  ok(await p.evaluate(() => FILM.an().tipp === 2),n+'Zeile antippen erklärt sie'); await bild('5_erklaert');
  await p.tap('#filmNimm'); await p.waitForTimeout(1800);
  ok(await p.evaluate(() => FILM.an().z === 'teil2' && !!FILM.video() && FILM.an().t > .3),n+'Teil 2 läuft als Video');
  await p.evaluate(() => FILM.zeit(FILM.video().duration-.6)); await p.waitForFunction(() => FILM.an() && FILM.an().z === 'kokon',null,{timeout:15000}).catch(() => {});
  ok(await p.evaluate(() => FILM.an() && FILM.an().z === 'kokon'),n+'Film hält im Kokon'); await p.waitForTimeout(1500); await bild('6_kokon'); const w3 = w === 844 ? 1 : 2, K3 = await p.$$('#filmWahl button'); await K3[w3].tap(); await p.waitForTimeout(600); await p.tap('#filmNimm'); await p.waitForTimeout(2500);
  ok(await p.evaluate(a => FILM.an() && FILM.an().z === 'teil3' && FILM.an().art === a && !!FILM.video() && FILM.video().src.endsWith('film3_'+a+'.mp4') && FILM.an().t > .3,['mutter','graeber','sammler'][w3]),n+'sie schlüpft als die gewählte Königin');
  ok(await p.evaluate(() => { const m = FILM.musik(); return !!m && m.k === 'film3' && Math.abs(m.bei-FILM.an().t) < .6; }),n+'Musik passt nach der Wahl zum Bild'); await p.evaluate(() => FILM.zeit(25.2)); await p.waitForTimeout(900); await bild('7_jung');
  await p.evaluate(() => FILM.zeit(FILM.video().duration-.6)); await p.waitForFunction(() => !FILM.an(),null,{timeout:15000}).catch(() => {});
  ok(await p.evaluate(() => !FILM.an() && G && G.opts.level === 0),n+'danach startet Level 1');
  if (w === 568){
    gibt = false; const q = await neu(w,h); q.on('pageerror',e => F.push(e.message));
    await q.goto(B); await bereit(q); await q.tap('#filmTitel'); await q.waitForTimeout(1500);
    ok(await q.evaluate(() => !FILM.video() && FILM.an().z === 'teil1' && FILM.an().t > .3),n+'ohne Video läuft der gezeichnete Film');
  }
  ok(!F.length,n+'keine JS-Fehler '+F.join(' | '));
}
// Safari lädt erst nach play(): Vorladen abschalten. Dazu direkter Sprung in Teil 2 wie im Testmenü
gibt = true;
for (const faul of [0,1]){
  const p = await neu(844,390), n = (faul ? 'Laden erst beim Abspielen' : 'Direkter Sprung')+': '; if (faul) await p.addInitScript(() => { Object.defineProperty(HTMLMediaElement.prototype,'preload',{set(){ this.setAttribute('preload','none'); }}); });
  await p.goto(B.replace('?film','#ohnefilm')); await p.waitForTimeout(2500); await p.evaluate(() => { FILM.start({ab:'teil2'}); FILM.zeit(32); });
  await p.waitForFunction(() => FILM.an() && FILM.video() && FILM.an().t > 32,null,{timeout:12000}).catch(() => {});
  ok(await p.evaluate(() => !!FILM.video() && FILM.an().t > 32 && FILM.an().t < 40),n+'Video läuft ab der gewünschten Stelle');
}
await b.close(); srv.close(); process.exit(fehl ? 1 : 0);

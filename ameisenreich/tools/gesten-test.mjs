// Jeder Handgriff ist zu sehen: aufheben, ablegen, Erde hinauswerfen, legen, fressen, schlüpfen, Larven füttern. node tools/gesten-test.mjs [Bilderordner]
import {createRequire} from 'module'; import {fileURLToPath} from 'url'; import {mkdirSync} from 'fs';
const {chromium} = createRequire(import.meta.url)('playwright'), D = fileURLToPath(new URL('..',import.meta.url)), O = process.argv[2]; if (O) mkdirSync(O,{recursive:true});
const b = await chromium.launch(), p = await (await b.newContext({viewport:{width:844,height:390},deviceScaleFactor:2,hasTouch:true,isMobile:true})).newPage(); let bad = 0; const ok = (c,t) => { if (!c) bad++; console.log((c ? 'OK   ' : 'FEHL ')+t); };
p.on('pageerror',e => ok(false,'Skript '+e.message)); await p.goto('file://'+D+'index.html#ohnefilm&testmenue'); await p.waitForTimeout(1000);
await p.evaluate(() => { tmStand(12); tmLevel(12,2); const c = G.colonies[0]; for (const a of c.ants) if (a.sp === 'lasius' && a.no%2) a.task = 'pflegen'; const T = zTiles(c,BRUT); T.slice(0,5).forEach((i,k) => { for (let n=0;n<3;n++) c.rev.brood.push({sp:'lasius', t:.35+k*.05, home:false, i, car:null}); }); c.rev.qf = 10; c.food = 300; const N = c.nest; for (let x=1;x<4;x++) N.mk[nIdx((NW>>1)+x,2)] = 1; c.rev.mv++; for (const sp of ['flavus','lasius']) for (let k=0;k<4;k++) c.rev.q.push(sp); setView('under'); speed = 0; });
const bild = async (n,x,y) => { await p.evaluate(([x,y]) => { ncam.ts = 74; ncam.x = x; ncam.y = y; camAuto = false; settings.tippZu = true; },[x,y]); await p.waitForTimeout(260); await p.screenshot({path:`${O}/${n}.png`,clip:{x:322,y:115,width:200,height:160}}); };
const da = new Set(), will = ['auf.food','auf.egg','ab.food','ab.','raus.soil','geb','ei','frisst','amme'];
for (let s=0;s<900 && da.size<will.length;s++){
  const L = await p.evaluate(done => { gameStepTest(); const c = G.colonies[0], R = c.rev, o = []; const P = a => [a.inn.i%NW+.5,(a.inn.i/NW|0)+.5]; for (const a of c.ants) if (a.inn){ if (a.tu && G.t-a.tu.t < .09) o.push([a.tu.k+'.'+a.tu.ld,...P(a)]); if (a.geb && G.t-a.geb < .05) o.push(['geb',...P(a)]); if (a.task === 'pflegen' && !a.load && a.inn.i === a.inn.j && R.brood.some(b => !b.home && b.i === a.inn.i && b.t >= .3 && b.t < .7)) o.push(['amme',...P(a)]); }
    const q = c.chambers[0]; if (G.t-(R.laid ?? -9) < .05) o.push(['ei',q.gx+1,q.gy+1]); if (G.t-(R.fed ?? -9) < .05) o.push(['frisst',q.gx+1,q.gy+1]); return o.filter(e => !done.includes(e[0])); function gameStepTest(){ dbgSkip(.04); } },[...da]);
  for (const [k,x,y] of L) if (will.includes(k) && !da.has(k)){ da.add(k); if (O) for (let i=0;i<4;i++){ await bild(k.replace('.','_')+'_'+i,x,y); await p.evaluate(k => dbgSkip(/geb|ei|frisst/.test(k) ? .36 : .12),k); } }
}
for (const k of will) ok(da.has(k),k); ok(await p.evaluate(() => !DBG.errors.length),'keine Fehler '+await p.evaluate(() => JSON.stringify(DBG.errors.slice(0,2))));
console.log(bad+' Fehler'); await b.close(); process.exit(bad ? 1 : 0);

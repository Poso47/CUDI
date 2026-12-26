// Leistung messen: wohin geht die Zeit je Bild? CPU-Profil je Szene im echten Spiel, Handygröße, gedrosselt.
// node tools/leistung.mjs [Seite=index.html] [szene,szene] [Drossel=4] [Sekunden=4] [profil]
import {createRequire} from 'module'; import {fileURLToPath} from 'url'; import {resolve} from 'path';
const {chromium} = createRequire(import.meta.url)('playwright'), D = fileURLToPath(new URL('..',import.meta.url));
const [,,SEITE = D+'index.html',WAS = '',DR = 4,SEK = 4,PROF] = process.argv;
export const SZ = {
  nest:   () => { tmLevel(35,2); setView('under'); },
  nestweit: () => { tmLevel(35,2); setView('under'); },
  wiese:  () => { tmLevel(35,2); setView('surface'); },
  angriff:() => { tmIn(() => {}); const e = TMENUE.ereignis[1]().find(g => g[0] === 'Angriffe')[1].find(e => /Großer/.test(e[0])); e[1](); setView('surface'); },
  regen:  () => { const e = TMENUE.ereignis[1]().flatMap(g => g[1]).find(e => /Hochwasser|Regen/.test(e[0])); e[1](); setView('surface'); },
  lobby:  () => { tmStand(40); showMenu(); goPage('home',true); syncMenu(); },
  karten: () => { tmStand(40); showMenu(); goPage('home',true); goPage('cards'); },
  laden:  () => { tmStand(40); showMenu(); goPage('home',true); goPage('shop'); },
};
const b = await chromium.launch(), ctx = await b.newContext({viewport:{width:844,height:390},deviceScaleFactor:3,hasTouch:true,isMobile:true});
for (const s of WAS ? WAS.split(',') : Object.keys(SZ)){
  const p = await ctx.newPage(), cdp = await ctx.newCDPSession(p); p.on('pageerror',e => console.log('FEHL',s,e.message));
  await p.addInitScript(() => { window.__cv = []; const c = Document.prototype.createElement; Document.prototype.createElement = function(t){ const e = c.apply(this,arguments); if (t === 'canvas') __cv.push(new WeakRef(e)); return e; }; });
  await cdp.send('Emulation.setCPUThrottlingRate',{rate:+DR}); const t0 = Date.now();
  await p.goto('file://'+resolve(SEITE)+'#ohnefilm&testmenue'); await p.waitForFunction(() => typeof G !== 'undefined' && G && G.t !== undefined); const start = Date.now()-t0;
  await p.waitForTimeout(800); await p.evaluate(() => { localStorage.clear(); });
  const lade = await p.evaluate(`(()=>{const t=performance.now();(${SZ[s]})();return Math.round(performance.now()-t)})()`); if (s === 'nestweit') await p.evaluate(() => { cam.z = 0; clampCam(); });
  await p.waitForTimeout(700);
  // Bilder der Tiere entstehen nach und nach: wie viele Durchgänge, wie lange zusammen? Danach der ruhige Zustand
  const back = await p.evaluate(async () => { const t0 = performance.now(); let n = 0, ms = 0; const J = TW.jobs.length; while (performance.now()-t0 < 25000){ if (!TW.jobs.length && !TW.plan.length) break; const a = performance.now(); twTick(200); ms += performance.now()-a; n++; if (n%4 === 0) await new Promise(r => requestAnimationFrame(r)); } return {offen:J, ms:Math.round(ms), rest:TW.jobs.length+TW.plan.length, mb:Math.round(TW.n)}; });
  await p.waitForTimeout(700);
  const zahl = await p.evaluate(async () => { const P = CanvasRenderingContext2D.prototype, A = {}, W = {}; const alt = {}; let an = 0;
    for (const k of Object.getOwnPropertyNames(P)){ const d = Object.getOwnPropertyDescriptor(P,k); if (typeof d.value === 'function'){ alt[k] = d.value; P[k] = function(...a){ if (an){ A[k] = (A[k] || 0)+1; if (k === 'drawImage'){ const m = this.getTransform(), w = a.length > 5 ? a[7] : a.length > 3 ? a[3] : a[0].width, h = a.length > 5 ? a[8] : a.length > 3 ? a[4] : a[0].height; const f = Math.min(Math.abs(w*h*(m.a*m.d-m.b*m.c)),this.canvas.width*this.canvas.height)/1e6; A.mpx = (A.mpx || 0)+f; const s = a[0].width+'x'+a[0].height; if (f > .15) W[s] = (W[s] || 0)+1; } else if (k === 'fillRect'){ const m = this.getTransform(); A.fpx = (A.fpx || 0)+Math.min(Math.abs(a[2]*a[3]*m.a*m.d),this.canvas.width*this.canvas.height)/1e6; } } return d.value.apply(this,a); }; } else if (d.set && /shadowBlur|filter/.test(k)) Object.defineProperty(P,k,{...d,set(v){ if (an && v && v !== 'none') A[k] = (A[k] || 0)+1; d.set.call(this,v); }}); }
    await new Promise(r => requestAnimationFrame(r)); const ce = document.createElement; let neu = 0; document.createElement = function(t){ if (t === 'canvas' && an) neu++; return ce.apply(this,arguments); }; an = 1; const f0 = frameN; await new Promise(r => { const f = () => frameN-f0 >= 20 ? r() : requestAnimationFrame(f); requestAnimationFrame(f); }); an = 0; const n = frameN-f0; for (const k in alt) P[k] = alt[k]; document.createElement = ce;
    const o = {}; for (const k in A) if (A[k]/n >= .5) o[k] = +(A[k]/n).toFixed(1); return {o,neueCanvas:neu/n,gross:Object.entries(W).sort((a,b) => b[1]-a[1]).slice(0,8).map(([k,v]) => k+'×'+(v/n).toFixed(1)).join(' ')}; });
  await cdp.send('Profiler.enable'); await cdp.send('Profiler.setSamplingInterval',{interval:500}); await cdp.send('Profiler.start');
  const r = await p.evaluate(sek => new Promise(ok => { const L = []; let l = performance.now(), e = l+sek*1000; const f = t => { const n = performance.now(); L.push(n-l); l = n; n < e ? requestAnimationFrame(f) : ok(L.sort((a,b) => a-b)); }; requestAnimationFrame(f); }),+SEK);
  const {profile:P} = await cdp.send('Profiler.stop'); const q = x => r[Math.floor(r.length*x)]?.toFixed(0);
  const N = new Map(P.nodes.map(n => [n.id,n])), dt = new Map(); P.samples.forEach((id,i) => dt.set(id,(dt.get(id) || 0)+P.timeDeltas[i])); const tot = new Map(), self = new Map(); let busy = 0;
  const eig = n => { const f = n.callFrame; return f.functionName || (f.lineNumber > 0 ? 'anon:'+(f.lineNumber+1) : '(?)'); };
  const el = new Map(); for (const n of P.nodes) for (const c of n.children || []) el.set(c,n.id);
  for (const [id,t] of dt){ const n = N.get(id), nm = eig(n); if (nm === '(idle)') continue; busy += t; self.set(nm,(self.get(nm) || 0)+t); const ges = new Set(); for (let k=id;k!==undefined;k=el.get(k)){ const m = eig(N.get(k)); if (!ges.has(m)){ ges.add(m); tot.set(m,(tot.get(m) || 0)+t); } } }
  await cdp.send('HeapProfiler.collectGarbage'); const mem = await p.evaluate(() => ({alleMB:Math.round(__cv.reduce((s,r) => { const c = r.deref(); return s+(c ? c.width*c.height*4 : 0); },0)/1e6),cv:[...document.querySelectorAll('canvas')].reduce((s,c) => s+c.width*c.height*4,0)/1e6|0, n:document.querySelectorAll('canvas').length, dom:document.querySelectorAll('*').length, anim:document.getAnimations().length, dpr:typeof DPR === 'undefined' ? 0 : DPR}));
  const je = t => (t/1000/r.length).toFixed(1); const top = (M,n) => [...M].sort((a,b) => b[1]-a[1]).slice(0,n).map(([k,t]) => k+' '+je(t)).join(' · ');
  console.log(`\n== ${s}: Start ${start} ms, Szene ${lade} ms, Bildabstand Median ${q(.5)} / 95 % ${q(.95)} ms, Rechnen je Bild ${je(busy)} ms`,JSON.stringify(mem),'Tierbilder',JSON.stringify(back)); console.log(' je Bild:',JSON.stringify(zahl)); if (PROF){ console.log(' gesamt:',top(tot,34)); console.log(' selbst:',top(self,16)); }
  if (process.env.BILD) await p.screenshot({path:process.env.BILD+'/'+s+'.png'}); await p.close(); }
await b.close();

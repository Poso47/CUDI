// Prüft die Feindnester: Trupp kommt aus dem Nest, Warnung erst beim Fund, Ziele im Bau, Neuentstehung, Speichern
import {createRequire} from 'module'; const {chromium} = createRequire(import.meta.url)('playwright'); import url from 'url';
const b = await chromium.launch(), p = await b.newPage({viewport:{width:900,height:420}}); let bad = 0; const ok = (v,t) => { console.log((v ? 'OK    ' : 'FEHLER ')+t); if (!v) bad++; };
p.on('pageerror',e => { bad++; console.log('FEHLER',e.message); });
await p.goto('file://'+url.fileURLToPath(new URL('../game.html',import.meta.url))+'#ohnefilm'); await p.waitForTimeout(900);
const r = await p.evaluate(() => { const o = {}; TM.karten = 1; tmLevel(8,2); speed = 0; let c = G.colonies[0], R = c.rev, L = G.cfg.story, T = []; const t0 = toast; toast = (m,k) => { T.push(m); return t0(m,k); };
  o.arten = [...new Set(L.waves.map(w => w.k))]; o.nester = G.nests.map(n => n.k); o.zu = G.nests.filter(n => n.zu).length; o.ziel = G.nestGoal;
  const w = {...waveAt(L,R.wave,R.wz)}, n = fnNest(c,w.k)[0]; R.wave++; spawnWave(c,w); const l = G.bugs.filter(b => b.wave); o.start = l.length && l.every(b => Math.hypot(b.x-n.x,b.y-n.y) < 40); o.marsch = R.marsch && !R.waveOn; o.warnFrueh = T.some(t => /gefunden|Angriff in/.test(t));
  const s = JSON.parse(JSON.stringify(packRev(c))), s2 = JSON.parse(JSON.stringify(packInsects())); o.pack = s.marsch === true && s2.ns.some(x => x[9] === 1);
  let i = 0; for (;i<240 && !R.waveOn && fnDa();i++) dbgSkip(.5); o.fund = R.waveOn; o.fundT = i*.5; o.dist = Math.round(Math.min(...G.bugs.filter(b => b.wave).map(b => Math.hypot(b.x-c.x,b.y-c.y)))); o.warn = T.some(t => /deinen Hügel gefunden/.test(t));
  // Ziele im Bau, ohne Verteidigung
  G.bugs = []; R.inv = []; R.waveOn = R.marsch = false; c.ants.forEach(a => { a.dead = a.sp !== 'flavus'; }); c.ants = c.ants.filter(a => !a.dead); c.food = 200; c.mat.chit = 30; R.brood = []; for (const i of zTiles(c,BRUT).slice(0,4)) R.brood.push({sp:'flavus',t:.4,home:false,i,car:null});
  invade(c,'earwig',1,400,400); const u = R.inv[0]; u.z = 'f'; u.brut = false; const Z = []; let f0 = c.food; for (let k=0;k<400 && R.inv.length && Z[Z.length-1] !== 'q';k++){ dbgSkip(.5); u.hp = 400; for (const a of c.ants) a.hp = a.maxHp; if (Z[Z.length-1] !== u.z) Z.push(u.z); } o.ziele = Z.join(''); o.frass = Math.round(u.fr || 0); o.chitin = u.chB || 0;
  R.inv = []; const m = {f:0,b:0,c:0,q:0}; for (let k=0;k<400;k++) m[fnZiel(c,'earwig')]++; o.misch = m;
  // Nest zerstören, Angriff fällt aus, Nest kommt wieder
  const n2 = fnNest(c,w.k); n2.forEach(n => { n.hp = 1; hitNest({c,a:0},n,999); }); G.nests = G.nests.filter(n => !n.gone); T.length = 0; spawnWave(c,w); o.aus = T.some(t => /Kein Angriff/.test(t)) && !G.bugs.some(b => b.wave);
  c.hp = c.maxHp; for (const x of G.nestNeu) x.t = G.t+1; const alt = n2.map(n => n.x+','+n.y); dbgSkip(3); o.neu = fnNest(c,w.k).length > 0 && !alt.includes(fnNest(c,w.k)[0].x+','+fnNest(c,w.k)[0].y);
  R.kraft = 1e9; FN.E = FN.E || [...Array(50)].map(() => [100,200]); o.fmax = fnFaktor(c); R.kraft = 0; c.ants = []; o.fmin = fnFaktor(c); return o; });
console.log(JSON.stringify(r));
ok(r.arten.every(k => r.nester.includes(k)),'jede angreifende Art hat ein Nest'); ok(r.start,'Trupp startet am Nest'); ok(r.marsch && !r.warnFrueh,'keine Warnung beim Aufbruch'); ok(r.fund && r.warn && r.dist <= 435,'Warnung erst, wenn der Hügel gefunden ist'); ok(r.pack,'Marsch und Nester werden gespeichert');
ok(r.ziele === 'fbcq' || r.ziele === 'fbq','Reihenfolge Futter, Brut, Chitin, Königin: '+r.ziele); ok(r.frass > 0,'frisst am Lager'); ok(r.misch.f > r.misch.b && r.misch.q > 0,'manche halten sich nicht daran'); ok(r.aus,'zerstörtes Nest schickt niemanden'); ok(r.neu,'Nest entsteht woanders neu'); ok(r.fmax === 1.4 && r.fmin === .75,'Stärke passt sich an, mit Grenzen');
await b.close(); console.log(bad ? bad+' Fehler' : 'Alles gut'); process.exit(bad ? 1 : 0);

// Prüft alle 15 Königinnen: Fähigkeit wirkt genau wie angegeben, Wachstum, Hügel, Freischaltung und alte Spielstände. node tools/koenigin-test.mjs
import { createRequire } from 'module'; import path from 'path'; import { fileURLToPath } from 'url';
const { chromium } = createRequire(import.meta.url)('playwright'); const b = await chromium.launch(), URL_ = 'file://'+path.join(path.dirname(fileURLToPath(import.meta.url)),'../index.html');
let ok = 0, bad = 0; const ist = (n,v,x='') => { v ? ok++ : (bad++, console.log('FEHLER',n,x)); };
const p = await b.newPage(); p.on('pageerror', e => ist('Skript: '+e.message,false)); await p.goto(URL_); await p.waitForTimeout(700);
const r = await p.evaluate(() => { const out = {}; for (const k in NATUR) cards.c[k] = 900; cards.rang = 9; $('menu').hidden = true;
  const neu = (q,st) => { newGame({mode:'story',level:12,species:'lasius',queen:q,deck:['lasius','flavus','rufa','campo','tetra'],seed:5}); setSpeed(0); const c = G.colonies[0]; c.rev.qst = st; return c; };
  const ant = (c,sp,t) => { const a = c.ants.find(o => o.sp === sp) || revAnt(c,sp,queenTiles(c)[0]); if (t) a.task = t; a.hp = a.maxHp; return a; };
  const M_ = {   // Messwert, aus dem sich die Wirkung ergibt
    fertile:c => { c.rev.brood = [{sp:'lasius',t:.05,home:true,i:queenTiles(c)[0],car:null}]; c.rev.q = []; revColony(c,.1); return c.rev.brood[0].t-.05; },
    digger:c => { const a = ant(c,'lasius','graben'), N = c.nest, q = c.chambers[0]; a.inn = {i:nIdx(q.gx,q.gy+1),j:nIdx(q.gx,q.gy+1),t:1}; const t = nIdx(q.gx-1,q.gy+1); N.t[t] = 1; N.mk.fill(0); N.mk[t] = 1; N.pr = {}; c.rev.mv++; c.dj = null; c.rev.brood = []; a.job = null; a.load = null; revAntStep(a,.1); return N.pr[t] || 0; },
    gather:c => { G.steps = 3; c.foodP.fill(0); c.foodP[50] = 1; c.ants = []; G.rain.on = false; const s = G.steps; for (let i=0;i<3;i++) AR.step ? AR.step(1) : 0; return -1/Math.log2(c.foodP[50]); },
    runner:c => { const a = ant(c,'lasius','sammeln'); a.inn = null; return revSpd(a); },
    fungus:c => revStoreRaw(c), armor:c => { const a = ant(c,'lasius','sammeln'); a.neu = G.t; return qSchutz(a,10); },
    warrior:c => { const a = ant(c,'rufa','kampf'); a.inn = {i:queenTiles(c)[0],j:queenTiles(c)[0],t:1}; return revDmg(a); },
    weaver:c => 1+qKr(c,'weaver'), water:c => 1+qKr(c,'water'),
    scent:c => { const a = ant(c,'rufa','kampf'); a.inn = {i:queenTiles(c)[0],j:queenTiles(c)[0],t:1}; c.rev.inv = [{hp:1}]; const v = revSpd(a); c.rev.inv = []; return v; },
    venom:c => { const a = ant(c,'lasius','sammeln'), e = {hp:100,x:a.x,y:a.y}; kVon = e; qSchutz(a,10); kVon = null; return 100-e.hp; },
    frost:c => { const a = ant(c,'rufa','kampf'); a.inn = {i:queenTiles(c)[0],j:queenTiles(c)[0],t:1}; a.hp = a.maxHp*.5; const h = a.hp; revAntStep(a,.1); return (a.hp-h-.03)/a.maxHp/.1; },
    shadow:c => qSicht(), sun:c => { c.food = revStore(c); c.qvT = -1; const a = ant(c,'lasius','sammeln'); a.inn = null; return revSpd(a); },
    stars:c => { const a = ant(c,'lasius','sammeln'); a.stern = 0; a.hp = a.maxHp*.4; const d = a.maxHp*.3; return (d-qSchutz(a,d))/a.maxHp; } };
  for (const q of Q_KEYS){ const f = M_[q], basis = q === 'fertile' ? 'digger' : 'fertile'; out[q] = [f(neu(basis,1)),f(neu(q,1)),f(neu(q,5)),RQ[q].w]; }
  const c = neu('fertile',1); out.st = [qRech(c)]; c.food = 9999; out.st.push(qRech(c)); qWachs(c); const s1 = qSt(c); c.food = 0; qWachs(c); out.st.push(s1,qSt(c)); const S = JSON.parse(JSON.stringify(packRev(c))); out.st.push(S.qst);
  out.bild = Q_KEYS.map(q => [1,2,3,4,5].map(s => { const b = koenBild(q,s,200), d = b.getContext('2d').getImageData(0,0,b.width,b.height).data; let n = 0; for (let i=3;i<d.length;i+=4) if (d[i] > 200) n++; return n; })); out.art = new Set(Q_KEYS.map(hugArt)).size; Q_KEYS.forEach(q => { hugOben(q); hugUmfeld(q); lobBild(q); });
  const mig = w => cleanCards({c:{lasius:1},won:w,queen:'frost'}); out.mig = [mig(0),mig(8),mig(12)].map(o => [o.kq.length,o.queen]); out.neu = cleanCards({c:{lasius:1},won:12,kq:['fertile'],queen:'frost'}).queen;
  out.sel = [0,1,2,3].map(r => Q_KEYS.filter(q => QUEENS[q].r === r).length); out.ab = Q_KEYS.map(q => RQ[q].ab); const sw = cards.won, sk = cards.kq; cards.kq = ['fertile']; out.fr = [0,3,31,50].map(w => Q_KEYS.filter(q => qFree(q,w)).length); cards.kq = sk; out.dbg = DBG.errors.slice(); out.peer = [cleanPeer({kq:'__proto__'}).kq,cleanPeer({kq:'sun',qs:99}).qs]; return out; });
const near = (a,b,t=.012) => Math.abs(a-b) <= t; const q = {armor:-1, shadow:-1}, abs = {frost:1, stars:1};
for (const [k,[b0,a,z,w]] of Object.entries(r).filter(([k]) => r[k].length === 4 && Array.isArray(r[k][3]))){ const e = v => k === 'venom' ? v/10 : abs[k] ? v-b0 : (v/b0-1)*(q[k] || 1); ist(k+' Stufe 1',near(e(a),w[0]),[b0,a]); ist(k+' Stufe 5',near(e(z),w[1]),[b0,z]); }
ist('Wachstum nur vorwärts', r.st[1] >= r.st[0] && r.st[3] === r.st[2] && r.st[4] === r.st[3], r.st); ist('Bilder', r.bild.flat().every(n => n > 1500)); ist('15 Hügel', r.art === 15, r.art);
ist('Alte Stände behalten ihre Königin', JSON.stringify(r.mig) === '[[1,"fertile"],[5,"fertile"],[7,"frost"]]', JSON.stringify(r.mig)); ist('Neue Stände schalten neu frei', r.neu === 'fertile'); ist('Seltenheiten 5 4 3 3', r.sel.join() === '5,4,3,3', r.sel); ist('Level 0 bis 50', r.ab[0] === 0 && Math.max(...r.ab) === 50); ist('Freischaltung', r.fr.join() === '1,2,10,15', r.fr); ist('Fremde Königin geprüft', r.peer.join() === 'fertile,5', r.peer); ist('Protokoll leer', !r.dbg.length, JSON.stringify(r.dbg));
console.log(`Königinnen: ${ok} ok, ${bad} Fehler`); await b.close(); process.exit(bad ? 1 : 0);

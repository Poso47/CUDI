// Prüft für jede der 50 gezähmten und 8 eigenen Arten, dazu Angriffe auf die Brut,, ob genau ihre Fähigkeit wirkt. Aufruf: node tools/kraft-test.mjs [Arten durch Komma] [Bilderordner]
import { createRequire } from 'module'; import path from 'path'; import { fileURLToPath } from 'url';
const { chromium } = createRequire(import.meta.url)('playwright'), out = process.argv[3], b = await chromium.launch();
const url = 'file://'+path.join(path.dirname(fileURLToPath(import.meta.url)),'../index.html');
const T = {
  flavus:x => { const o = x.sammler(3), f = x.futter(200); Object.assign(o[0],{x:f.x,y:f.y,carry:4,ck:'fruit',fo:f}); o[0].hp = 0; o[0].dead = true; x.lauf(7); const h = x.c.ants.find(a => a.erbe); if (!h) return x.sag('kein Erbe'); let k = 0; while (!h.carry && k++ < 1500) x.lauf(1); return h.carry === 4 && !h.erbe; },
  tapino:x => { const a = x.rein(2), l = x.brut(2,false), u = x.inv('earwig',1,900)[0]; u.brut = true; u.inn = x.ort(x.am(l[0].i),0); u.stun = 6; x.lauf(400); const s = l.filter(b => b.flu).length; x.c.rev.inv = []; x.c.rev.waveOn = false; x.lauf(1500); return s === 2 && l.every(b => x.c.nest.rv[b.i] === BRUT || b.home || b.out); },
  lino:x => { x.rein(4); x.inv('earwig',1,900); const n = x.c.ants.length; x.lauf(7); const g = x.c.ants.filter(a => a.gast); const s = g.length; x.lauf(60); x.c.rev.inv = []; x.c.rev.waveOn = false; G.bugs = []; x.lauf(1200); return s >= 3 && g[0].task === 'kampf' && !x.c.ants.some(a => a.gast); },
  pogono:x => { const a = x.rein(1)[0]; vErnte(a,45); const f = G.foods.find(f => f.kind === 'leaf' && f.regen); if (!f) return false; const v = f.amount; x.lauf(75); return f.amount > v; },
  atta:x => { const a = x.rein(3); vErnte(a[0],60); const g = x.c.rev.garten; x.c.food = 5; x.c.ants = a; x.lauf(300); return g > 10 && x.c.food > 5; },
  oeco:x => { const a = x.rein(1)[0], l = x.brut(3,true), u = x.inv('earwig',1,900)[0]; u.brut = true; a.inn = x.ort(x.am(l[0].i),0); u.inn = x.ort(x.am(l[0].i),0); a.cd = 99; x.lauf(7); const s = l.every(b => b.seide > G.t); x.lauf(200); return s && l.every(b => !b.hp); },
  myrmeco:x => { const a = x.rein(1)[0]; x.lauf(1500); const v = a.bauch, l = x.brut(2,true); for (const b of l) b.t = .35; x.c.ants = [a]; x.c.food = 0; x.c.rev.qf = 0; x.lauf(200); return v > 10 && a.bauch < v && l.every(b => !b.hungry && b.t > .36); },
  cata:x => { const a = x.raus(1)[0]; G.colonies[0].rev.sonT = G.t-999; x.lauf(7); const f = kk(x.c).sonne && kk(x.c).sonne.f, d = f && Math.hypot(a.x-f.x,a.y-f.y); x.lauf(100); return !!f && kUns(a) && (a.carry > 0 || Math.hypot(a.x-f.x,a.y-f.y) < d-30); },
  rhyti:x => { const l = x.brut(3,true), u = x.inv('earwig',2,900); const n = x.c.rev.brood.length, q = x.c.hp; x.c.ants = []; u[0].fz = u[1].fz = ''; u[0].brut = false; u[1].brut = true; for (const o of u) o.inn = x.ort(x.am(l[0].i),0); x.lauf(2500); return !u[0].brut && l.some(b => !x.c.rev.brood.includes(b) && !b.out); },
  w0:x => { const a = x.rein(4), u = x.inv('stag',1,900)[0]; a[0].inn = x.ort(u); x.beiss(a[0],u); return kk(x.c).ziel.e === u && kk(x.c).ziel.fam === 'w' && kZiel(x.c,a[1]) === u; },
  w1:x => { x.rein(1); x.lauf(6); const u = x.inv('earwig',1,60)[0], i = rvTiles(x.c,'w1')[0]; u.inn = {i,j:i,t:1}; x.lauf(2); return u.stun > 2; },
  w2:x => { const a = x.rein(4), w = x.drau('wasp',2,260,true), d = Math.hypot(w[0].x-x.c.x,w[0].y-x.c.y); let min = 1e9, k = false; for (let i=0;i<500;i++){ x.lauf(1); if (w.some(o => o.kleb > 0)) k = true; } return k && a.some(o => !o.inn || o.hp > 0); },
  w3:x => { x.rein(1); const l = x.inv('earwig',4,60); l[2].hp = l[2].maxHp = 300; x.lauf(7); const Z = kk(x.c).ziel; if (!Z) return x.sag('kein Ziel '+x.c.ants.map(a => a.sp+a.dead)); if (Z.e !== l[2]) return x.sag('anderes '+Z.e.hp+' '+l.map(u => u.hp)); return kZiel(x.c,x.dazu('rufa',1)[0]) === l[2]; },
  w4:x => { x.c.food = 50; const a = x.rein(1)[0], f0 = x.c.food, u = x.inv('stag',1,400)[0]; a.inn = x.ort(u); x.lauf(3); const s = !!a.schl; x.lauf(900); x.sag([s,!!a.schl,a.dead,f0,x.c.food,u.hp,x.c.rev.inv.length]); return s && !a.schl && x.c.food > f0+10 && !x.c.rev.inv.length; },
  t0:x => { x.rein(3); const u = x.inv('earwig',4,200); x.lauf(6); const p = !!kk(x.c).pf; let min = 1e9, off = 0; for (let i=0;i<900 && kk(x.c).pf;i++){ x.lauf(1); off = i; } x.sag([p,off,x.c.rev.inv.map(u => qMap(x.c)[u.inn.i]),guardPost(x.c,'t0'),kk(x.c).pf && [...kk(x.c).pf.l]]); return p && off > 60; },
  t1:x => { const a = x.rein(1)[0], l = x.inv('earwig',3,300); a.inn = x.ort(l[0]); a.cd = 0; x.lauf(3); return l.filter(u => u.leim > 0).length === 3; },
  t2:x => { const v = broodCost('campo'); x.rein(1); x.c.chambers[0]; x.lauf(7); return kk(x.c).klima && depthF(x.c) === 1 && broodCost('campo') <= v; },
  t3:x => { const a = x.rein(3); x.drau('earwig',1,300,true); x.lauf(200); const m = flow(x.c,'ent',[ENT0()]); return kk(x.c).klopf > 0 && a.every(o => !o.inn || m[o.inn.i] <= 3 || x.c.rev.inv.length); },
  t4:x => { const a = x.rein(1)[0], u = x.inv('earwig',2,300); a.age = 200; a.inn = x.ort(u[0]); a.hp = 0; a.dead = true; x.lauf(1); return u.every(o => o.ven > 5); },
  s0:x => { const a = x.raus(1)[0], o = x.sammler(3), f = x.futter(260); a.x = f.x; a.y = f.y; x.lauf(3); const D = o.map(q => Math.hypot(q.x-f.x,q.y-f.y)); x.lauf(200); return !!kk(x.c).ruf && o.every((q,i) => q.carry || Math.hypot(q.x-f.x,q.y-f.y) < D[i]-50 || q.inn); },
  s1:x => { const a = x.raus(1)[0], w = x.drau('earwig',1,200)[0]; a.x = w.x+30; a.y = w.y; const hp = a.hp; x.lauf(60); return kUns(a) && !!a.vst && a.hp === hp; },
  s2:x => { const a = x.raus(1)[0], w = x.drau('earwig',1,200)[0]; a.x = w.x+25; a.y = w.y; x.lauf(12); return w.weg > 0 || w.lief; },
  s3:x => { const a = x.raus(1)[0], o = x.sammler(2); for (const q of o){ q.x = a.x+15; q.y = a.y; } x.lauf(8); return kUns(a) && o.every(kUns); },
  s4:x => { const a = x.raus(1)[0], f = x.futter(300); a.x = f.x; a.y = f.y; x.lauf(4); const u = a.tun > 0; let n = 0; while (!a.inn && n++ < 900) x.lauf(1); const h = !!a.inn; x.lauf(500); return u && h && x.c.st.gathered > 0; },
  o0:x => { const a = x.rein(2); x.lauf(200); const m = a.every(o => nahBrut(x.c,o.inn.i)), d = revDmg(a[0]); return m && d > NATUR.o0.dmg*1.9; },
  o1:x => { const a = x.rein(1)[0], l = x.inv('earwig',3,300), q = qMap(x.c); l[0].inn = x.ort(l[0],2); x.lauf(1); const z = kZiel(x.c,a); return l.every(u => q[u.inn.i] <= q[z.inn.i]) && !kBeissbar(l[0],a,[1,2]); },
  o2:x => { const a = x.rein(1)[0]; const n = x.c.ants.length; x.c.rev.brood = [0,1,2,3].map(() => ({sp:'lasius',t:.1,home:true,i:a.inn.i,car:null})); a.hp = 0; a.dead = true; x.lauf(1); return x.c.ants.length === n+2 && x.c.ants.filter(o => o.wut > G.t).length === 3; },
  o3:x => { const a = x.rein(1)[0], u = x.inv('stag',1,300)[0]; a.inn = x.ort(u); x.beiss(a,u); return u.ekel.o === 1 && !kBeissbar(u,a,[a]); },
  o4:x => { const a = x.rein(1)[0]; a.hp = -5; a.dead = true; x.lauf(1); const e = !a.dead && a.hp === a.maxHp && x.c.ants.includes(a); a.hp = -5; a.dead = true; x.lauf(1); return e && a.dead && !x.c.ants.includes(a); },
  h0:x => { const a = x.raus(1)[0], o = x.sammler(1)[0]; o.x = a.x+40; o.y = a.y; x.lauf(8); return o.sing > G.t && kTempo(o) > 1.2; },
  h1:x => { const a = x.raus(1)[0], f = x.futter(200); a.x = f.x; a.y = f.y; const v = f.amount; x.lauf(3); return f.amount > v+5; },
  h2:x => { const a = x.raus(1)[0], w = x.drau('earwig',1,200)[0]; w.tg = a; x.beiss(a,w); return kUns(a) && !w.tg; },
  h3:x => { const a = x.raus(5); x.lauf(7); return kk(x.c).schwarm && kLast(a[0]) === 2 && kTempo(a[0]) > 1.2; },
  h4:x => { const a = x.raus(1)[0], f = x.futter(200); a.x = f.x; a.y = f.y; x.lauf(3); const c1 = a.carry; const w = x.drau('earwig',1,200)[0]; w.x = a.x+8; w.y = a.y; x.lauf(2); return c1 > 20 && w.weg > 0; },
  z0:x => { const a = x.rein(4), u = x.inv('earwig',1,300)[0]; for (const o of a) o.inn = x.ort(u); x.lauf(7); return u.stun > 2.5; },
  z1:x => { const a = x.rein(1)[0], o = x.dazu('rufa',1)[0], u = x.inv('locust',1,900)[0]; a.inn = x.ort(u); o.inn = x.ort(u); const h = a.hp; o.maxHp = o.hp = 900; x.lauf(60); return a.hp === h && o.hp < 900; },
  z2:x => { const a = x.rein(1)[0], u = x.inv('stag',1,300)[0]; a.inn = x.ort(u); x.beiss(a,u); return u.ven > 3 && !kBeissbar(u,a,[a]); },
  z3:x => { const a = x.rein(1)[0], u = x.inv('earwig',1,300)[0]; a.inn = x.ort(u); a.hp = 5; a.cd = 0; u.cd = 9; x.lauf(2); return a.hp > 7; },
  z4:x => { const a = x.rein(1)[0], l = x.inv('stag',2,300); a.inn = x.ort(l[0]); a.hp = a.maxHp = 900; x.lauf(60); return l.some(u => u.wirr > 0) && l.some(u => u.hp < 290); },
  b0:x => { const a = x.rein(1)[0], l = x.inv('earwig',4,300); a.inn = x.ort(l[0]); a.cd = 0; x.lauf(2); return l.every(u => u.hp < 300); },
  b1:x => { const a = x.rein(3), u = x.inv('earwig',1,900)[0]; for (const o of a){ o.inn = x.ort(u); o.cd = 1; } a[0].cd = 0; x.lauf(2); return a.slice(1).some(o => o.ks === a[0].ks || G.t-o.ks < .2) && u.hp < 885; },
  b2:x => { const a = x.rein(1)[0], l = x.inv('earwig',4,300); l[3].inn = x.ort(l[3],1); a.inn = x.ort(l[0]); a.cd = 0; x.lauf(2); return l.every(u => u.hp < 300); },
  b3:x => { const a = x.rein(1)[0], u = x.inv('stag',1,400)[0]; a.inn = x.ort(u); a.hp = 4; x.beiss(a,u); x.sag([a.hp,a.maxHp,u.hp,u.stun]); return a.hp > a.maxHp*.29 && u.hp < 390 && u.stun > 2; },
  b4:x => { const a = x.rein(3); const n = addNest('roach',x.c.x+330,x.c.y,0); n.known = true; const h = n.hp, hp = a.reduce((s,o) => s+o.hp,0); x.lauf(1800); return (n.gone || n.hp < h*.8) && a.filter(o => !o.dead).length === 3; },
  m0:x => { const a = x.rein(1)[0]; a.lt = G.t-5; return revDmg(a) > NATUR.m0.dmg*3.9; },
  m1:x => { const a = x.rein(1)[0], u = x.inv('earwig',2,10); a.inn = x.ort(u[0]); a.cd = 0; x.lauf(1); return a.lt < 0 && revDmg(a) > NATUR.m1.dmg*3.9; },
  m2:x => { const a = x.rein(1)[0], u = x.inv('stag',1,2000)[0]; const f = kUns(a) && !kBeissbar(u,a,[a]); a.inn = x.ort(u); a.cd = 0; x.lauf(2); return f && !kUns(a) && u.hp < 2000-NATUR.m2.dmg; },
  m3:x => { const a = x.rein(1)[0]; x.lauf(7); const u = x.inv('earwig',1,300)[0]; u.inn = x.ort(a,3); return kWegZu(x.c,u)[a.inn.i] === 0 && kWegZu(x.c,u) !== qMap(x.c); },
  m4:x => { const a = x.rein(1)[0], l = x.inv('earwig',3,40); a.inn = x.ort(l[0]); a.cd = 9; x.lauf(6); const s = l.every(u => u.stun > 2 && u.flieh); a.cd = 99; x.lauf(400); return s && !x.c.rev.inv.length; },
  k0:x => { const a = x.rein(1)[0], u = x.inv('stag',1,300)[0], h = a.hp; for (let i=0;i<3;i++) x.beiss(a,u); const e = a.hp === h; x.beiss(a,u); return e && a.hp < h; },
  k1:x => { const a = x.rein(1)[0], u = x.inv('earwig',1,900)[0], m = flow(x.c,'ent',[ENT0()]); u.inn = x.ort(u,3); a.inn = x.ort(u); a.cd = 99; const v = m[u.inn.i]; x.lauf(120); return kk(x.c).wolke && m[u.inn.i] < v; },
  k2:x => { const a = x.rein(1)[0], u = x.inv('stag',1,300)[0]; a.hp = a.maxHp*.32; x.beiss(a,u); return a.tot > G.t && a.hp > 0; },
  k3:x => { const a = x.rein(1)[0], u = x.inv('stag',1,300)[0]; a.inn = x.ort(u); a.hp = a.maxHp*.5; const h = a.hp; x.beiss(a,u); a.cd = 99; x.lauf(40); return a.hp >= h && kk(x.c).hue.hp < 200 && u.hitA > 0; },
  k4:x => { const a = x.rein(1)[0], u = x.inv('spider',1,900)[0], h = a.hp; x.beiss(a,u,400); return a.hp > h*.96; },
  g0:x => { const a = x.rein(1)[0], l = x.inv('earwig',3,300), m = flow(x.c,'ent',[ENT0()]); for (const u of l) u.inn = x.ort(u,3); a.inn = x.ort(l[0]); const v = m[a.inn.i]; a.cd = 0; x.lauf(1); return l.every(u => m[u.inn.i] < v); },
  g1:x => { const a = x.rein(1)[0], l = x.inv('stag',3,300), h = a.hp; for (const u of l) x.beiss(a,u,5); return Math.abs(h-a.hp-5) < .1; },
  g2:x => { const a = x.rein(1)[0], u = x.inv('earwig',1,300)[0], m = flow(x.c,'ent',[ENT0()]); u.inn = x.ort(u,3); a.inn = x.ort(u); const v = m[u.inn.i]; a.cd = 0; x.lauf(1); return m[u.inn.i] === v-2; },
  g3:x => { const a = x.rein(1)[0], u = x.inv('ironclad',1,300)[0]; a.inn = x.ort(u); a.cd = 0; x.lauf(1); return u.stun > 2 && u.umg > G.t && u.hp <= 300-NATUR.g3.dmg*1.35; },
  g4:x => { const a = x.rein(1)[0], l = x.inv('stag',3,300); l[1].hp = 299.5; l[0].hp = 200; l[2].hp = 200; a.inn = x.ort(l[0]); a.cd = 0; x.lauf(2); return !x.c.rev.inv.includes(l[1]) && G.bugs.some(o => o.k === 'stag' && o.wave); },
};
T.lasius = x => { const c = x.c, l = c.ants.filter(a => a.sp === 'lasius'); return l.length > 0 && l.every(a => a.task === 'graben') && NATUR.lasius.fx.aphid > 0 && c.ants.some(a => a.sp === 'flavus' && a.task === 'sammeln'); };
const bau = sp => { cards.c[sp] = 40; for (const k of ['lasius','flavus','rufa','campo']) cards.c[k] = 40; $('menu').hidden = true; closeModal(); newGame({mode:'story',level:19,species:'lasius',queen:'fertile',deck:[...new Set(['lasius','flavus','rufa',sp])]}); setSpeed(0);
  const c = G.colonies[0], R = c.rev, N = c.nest, q = c.chambers[0]; G.cfg.story = {...G.cfg.story, waves:[], nests:[], herd:null, boss:null, king:null, beetles:null, heat:null}; G.nests = []; G.bugs = []; G.spiders = []; G.insMax = 0; zz().next = 1e9; G.fog.fill(1); c.food = 200; c.hp = c.maxHp = 1e6; DBG.errors.length = 0;
  for (let y=q.gy+2;y<q.gy+5;y++) for (let x=q.gx-2;x<q.gx+4;x++) N.t[nIdx(x,y)] = 0; N.ver++; R.mv++; for (let y=q.gy+3;y<q.gy+5;y++) for (let x=q.gx-2;x<q.gx+4;x++){ const i = nIdx(x,y); if (revBau(c,i,sp,true)) N.fit[i] = 1; } R.mv++; N.ver++;
  const m = flow(c,'ent',[ENT0()]), l = rvTiles(c,sp);
  const x = {c, w:'', sag:t => { x.w += JSON.stringify(t); return false; }, lauf:n => AR.step(n), volk:k => c.ants.find(a => a.sp === k), rein:n => Array.from({length:n},(_,i) => revAnt(c,sp,l[i%l.length])), dazu:(k,n) => Array.from({length:n},() => revAnt(c,k,l[0])),
    raus:n => Array.from({length:n},() => { const a = revAnt(c,sp,ENT0()); a.inn = null; a.x = c.x+30; a.y = c.y+20; return a; }), sammler:n => { R.task.flavus = 'sammeln'; return Array.from({length:n},(_,i) => { const a = revAnt(c,'flavus',ENT0()); a.task = 'sammeln'; a.inn = null; a.x = c.x+30+i*4; a.y = c.y; return a; }); },
    inv:(k,n,hp) => { const v = R.inv.length; for (let i=0;i<n;i++) invade(c,k,0,hp,hp,true,false); return R.inv.slice(v); }, ort:(u,t = 0) => { if (!t) return {i:u.inn.i,j:u.inn.i,t:1}; let i = u.inn.i; const d = u.sp ? m : qMap(c); for (let k=0;k<t;k++){ const j = nb4(i).find(j => d[j] >= 0 && d[j] === d[i]-1); if (j === undefined) break; i = j; } return {i,j:i,t:1}; },
    drau:(k,n,r,w) => Array.from({length:n},() => { const p = findFree(Math.random,200,(x,y) => Math.abs(Math.hypot(x-c.x,y-c.y)-r) < 40), o = addBug({k,T:0,x:p.x,y:p.y}); Object.assign(o,{n:null,od:9999,x:p.x,y:p.y}); if (w){ o.wave = true; o.raid = 9999; } return o; }),
    futter:r => { const p = findFree(Math.random,300,(x,y) => Math.abs(Math.hypot(x-c.x,y-c.y)-r) < 40 && !nearFood(x,y,40)); return makeFood(p.x,p.y,'fruit',200); },
    am:i => ({inn:{i}}), brut:(n,st) => { const q = c.chambers[0]; if (st){ const l2 = [nIdx(q.gx+2,q.gy+2),nIdx(q.gx+3,q.gy+2)]; for (const i of l2) if (revBau(c,i,'brut',true)) N.fit[i] = 1; R.mv++; } else { const i = nIdx(q.gx+3,q.gy+2); if (revBau(c,i,'brut',true)) N.fit[i] = 1; R.mv++; } const B = zTiles(c,BRUT); const o = Array.from({length:n},(_,k) => ({sp:'lasius',t:.05,home:false,i:B[k%B.length],car:null})); R.brood.push(...o); return o; },
    beiss:(a,u,d = 9) => { kVon = u; a.hp -= zSchutz(a,d); kVon = null; }};
  return x; };
const L = (process.argv[2] ? process.argv[2].split(',') : Object.keys(T)); let ok = 0, bad = 0;
await Promise.all([0,1,2,3].map(async j => { const p = await (await b.newContext({viewport:{width:844,height:390}})).newPage(); await p.goto(url); await p.waitForTimeout(1200);
  for (const sp of L.filter((_,i) => i%4 === j)) for (let ver=0;ver<2;ver++){ const r = await p.evaluate(`(() => { try { const x = (${bau})('${sp}'); const r = (${T[sp]})(x); return {w:x.w, r:!!r, e:DBG.errors[0] && JSON.stringify(DBG.errors[0]).slice(0,300)}; } catch(e){ return {r:false, e:e.stack.slice(0,400)}; } })()`); for (const v of ['under','surface']){ await p.evaluate(v => { const c = G.colonies[0]; closeModal(); setView(v); if (v === 'under'){ const q = c.chambers[0]; ncam.ts = 54; ncam.x = q.gx+1; ncam.y = q.gy+2; } else { cam.x = c.x-260; cam.y = c.y-120; } },v); await p.waitForTimeout(140); if (out) await p.screenshot({path:`${out}/${sp}_${v}.png`}); }
    r.e = r.e || await p.evaluate(() => DBG.errors[0] && 'Zeichnen: '+JSON.stringify(DBG.errors[0]).slice(0,300)); if (!r.e && !r.r && !ver){ console.log('zweiter Versuch (Zufallsplatz):',sp); continue; } r.r && !r.e ? ok++ : (bad++, console.log('FEHLER',sp,r.e || 'keine Wirkung', r.w || '')); break;
  } }));
await b.close(); console.log(ok+' von '+L.length+' Fähigkeiten wirken'); process.exit(bad ? 1 : 0);

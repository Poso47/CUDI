// Prüft Zucht, Kreuzung, Mutation: jede Auslösung (11), jede Wirkung (11), jede der 16 Mutationen, dazu Speichern, Erbgut, Duellgrenze.
// Aufruf: node tools/zucht-test.mjs [Teil 0-3]. Speichertest läuft über http, weil Chromium den Speicher von file-Seiten beim Neuladen verlieren kann.
import { createRequire } from 'module'; import path from 'path'; import http from 'http'; import fs from 'fs'; import { fileURLToPath } from 'url';
const { chromium } = createRequire(import.meta.url)('playwright'), hier = path.dirname(fileURLToPath(import.meta.url)), html = fs.readFileSync(path.join(hier,'../index.html'));
const kt = fs.readFileSync(path.join(hier,'kraft-test.mjs'),'utf8'), bau = kt.slice(kt.indexOf('const bau = ')+12, kt.indexOf('\nconst L = ')).replace(/;\s*$/,'');
const srv = http.createServer((q,r) => { r.setHeader('content-type','text/html; charset=utf-8'); r.end(html); }).listen(0), url = `http://127.0.0.1:${srv.address().port}/#ohnefilm`;
const FAM = ['ant','w','t','s','o','h','z','b','m','k','g'], T = {};
// Auslösung: Kraft geht los, und zwar durch ihren eigenen Anlass
const WIE = {
  ant:x => { const a = x.rein(3), u = x.inv('earwig',1,900)[0]; for (const o of a){ o.inn = x.ort(u); o.cd = 9; } a[0].cd = 0; x.lauf(3); return a[0].kx.k > 0; },
  w:x => { const a = x.rein(1)[0], u = x.inv('earwig',1,900)[0]; a.inn = x.ort(u,2); a.cd = 99; x.lauf(12); return a.kx && a.kx.k > 0; },
  t:x => { const a = x.rein(1)[0], u = x.inv('earwig',1,900)[0]; a.inn = x.ort(u); x.beiss(a,u); return a.kx.k > 0; },
  s:x => { const a = x.rein(1)[0], u = x.inv('earwig',1,900)[0]; a.task = 'kampf'; u.stun = 2; a.inn = x.ort(u); a.cd = 99; x.lauf(8); return a.kx && a.kx.k > 0 && a.uns > G.t; },
  o:x => { const a = x.rein(1)[0], u = x.inv('earwig',1,900)[0]; a.inn = x.ort(u); a.cd = 0; x.lauf(2); return a.kx.k > 0 && u.stun > 0; },
  h:x => { const a = x.rein(1)[0], u = x.inv('earwig',1,900)[0]; u.stun = 9; a.inn = x.ort(u,3); a.cd = 99; const v = tdist(a.inn.i,u.inn.i); x.lauf(8); return v > 1 && a.kx && a.kx.k > 0; },
  z:x => { const a = x.rein(1)[0], u = x.inv('earwig',1,900)[0]; a.inn = x.ort(u); x.beiss(a,u); return a.kx.k > 0; },
  b:x => { const a = x.rein(1)[0], u = x.inv('earwig',1,900)[0]; a.inn = x.ort(u,2); a.cd = 99; x.lauf(8); return a.kx && a.kx.k > 0; },
  m:x => { const a = x.rein(1)[0], u = x.inv('earwig',1,900)[0]; a.inn = x.ort(u); a.cd = 0; x.lauf(2); return a.kx.k > 0; },
  k:x => { const a = x.rein(1)[0], u = x.inv('earwig',1,900)[0]; a.inn = x.ort(u); a.hp = a.maxHp*.45; x.beiss(a,u,a.maxHp*.2); return a.kx.k > 0 && a.tot > G.t && a.hp > 0; },
  g:x => { const a = x.rein(1)[0], u = x.inv('earwig',1,900)[0]; a.inn = x.ort(u); a.cd = 0; x.lauf(2); return a.kx.k > 0; } };
const WAS = {
  ant:(x,a,u,o) => { o.cd = 5; x.los(); return o.cd === 0 && o.wut > G.t; }, w:(x,a,u) => { x.los(); return u.ven > 2; }, t:(x,a,u) => { x.los(); return u.leim > 2; },
  s:(x,a,u) => { x.los(); return u.stun > 0; }, o:(x,a,u) => { x.los(); return u.stun > 1; }, h:(x,a,u) => { x.los(); return u.umg > G.t; },
  z:(x,a,u) => { a.hp = 5; const h = u.hp; x.los(); return a.hp > 5 && u.hp < h; }, b:(x,a,u) => { const h = u.hp; x.los(); return u.hp < h; }, m:(x,a,u) => { const h = u.hp; x.los(); return u.hp < h-revDmg(a); },
  k:(x,a) => { x.los(); const v = a.hp; x.beiss(a,x.u,10); return a.schi < 2 && v-a.hp < 5; },
  g:(x,a,u) => { const m = flow(x.c,'ent',[ENT0()]); u.inn = x.ort(u,3); const v = m[u.inn.i]; x.los(); return m[u.inn.i] < v; } };
const MU = [
  x => { const B = NATUR.rufa.spd; return NATUR[x.sp].spd > B*1.1; }, x => { const a = x.rein(1)[0], u = x.inv('ironclad',1,900)[0], h = u.hp; treff(x.c,a,u); const d1 = h-u.hp; const b = x.dazu('rufa',1)[0], h2 = u.hp; treff(x.c,b,u); return d1 > (h2-u.hp)*1.15; },
  x => { const a = x.rein(1)[0], u = x.inv('earwig',1,900)[0], h = a.hp; x.beiss(a,u,10); return h-a.hp < 8; }, x => kLast(x.rein(1)[0]) >= 2*kLast(x.dazu('rufa',1)[0]),
  x => { const a = x.rein(1)[0], u = x.inv('earwig',1,900)[0], h = u.hp; x.beiss(a,u,10); return u.hp < h; }, x => { const a = x.rein(1)[0], u = x.inv('earwig',1,900)[0]; const v = kUns(a); treff(x.c,a,u); return v && !kUns(a); },
  x => NATUR[x.sp].hp > NATUR.rufa.hp*1.5 && rvCap(x.c,x.sp) <= Math.ceil(rvTiles(x.c,x.sp).length*NATUR.rufa.je/2) && platzW(zuMeld(zuPruef({a:'lasius',b:null,w:0,v:[],f:-1,m:6,r:0,n:'y'}))) > 1.5, x => NATUR[x.sp].cost < NATUR.rufa.cost && NATUR[x.sp].je > NATUR.rufa.je && platzW(zuMeld(zuPruef({a:'lasius',b:null,w:0,v:[],f:-1,m:7,r:0,n:'y'}))) < .9,
  x => { const a = x.rein(1)[0], u = x.inv('earwig',1,900)[0]; a.inn = x.ort(u); a.cd = 99; x.lauf(8); return zuPlus(u) > 1; }, x => zuFlug(x.raus(1)[0]) && !zuFlug(x.rein(1)[0]),
  x => { const a = x.rein(1)[0], u = x.inv('earwig',1,900)[0], h = u.hp; x.beiss(a,u,10); return h-u.hp > 3; }, x => { const a = x.rein(1)[0], u = x.inv('earwig',1,900)[0]; x.beiss(a,u,5); return u.ven > 3; },
  x => { const a = x.rein(1)[0], u = x.inv('earwig',1,900)[0]; treff(x.c,a,u); return u.ven > 2; }, x => { const a = x.rein(1)[0], u = x.inv('earwig',1,1)[0]; treff(x.c,a,u); return kUns(a); },
  x => { const a = x.rein(1)[0], u = x.inv('earwig',1,900)[0]; treff(x.c,a,u); return a.kx.r === G.t; }, x => { const a = x.rein(1)[0], b = x.dazu('rufa',1)[0], u = x.inv('earwig',2,1); const f = () => x.c.food+G.foods.reduce((s,q) => s+q.amount,0)+x.c.rev.drop.reduce((s,q) => s+q.f,0), v0 = f(); treff(x.c,b,u[0]); const d0 = f()-v0, v1 = f(); treff(x.c,a,u[1]); return f()-v1 > d0; } ];
const elt = {ant:'rufa', w:'w0', t:'t0', s:'s0', o:'o0', h:'h0', z:'z0', b:'b0', m:'m0', k:'k0', g:'g0'};
const start = (g,vor) => `(() => { try { const g = zuPruef(${JSON.stringify(g)}); if (!g) return {r:false,e:'Bauplan abgelehnt'}; const sp = zuMeld(g); if (!cards.zu.some(q => zuId(q) === sp)) cards.zu.push(g); const x = (${bau})(sp); x.sp = sp; G.t = Math.max(G.t,50); const treff = (c,a,u) => invHit(c,a,u,revDmg(a)); const r = (${vor})(x); return {r:!!r, w:x.w, e:DBG.errors[0] && JSON.stringify(DBG.errors[0]).slice(0,300)}; } catch(e){ return {r:false, e:e.stack.slice(0,400)}; } })()`;
const G0 = {a:'rufa',b:null,w:0,v:[0,1,2],f:-1,m:-1,r:0,n:'Probe'}, F = [];
const paar = (f,als) => { const N = {ant:0,w:0,b:1,k:1,g:1,z:2,h:3,s:3,t:3,m:3,o:3}, q = FAM.find(q => q !== f && Math.abs(N[q]-N[f]) <= 1); return als === 'a' ? {...G0,a:elt[f],b:elt[q]} : {...G0,a:elt[q],b:elt[f]}; };
for (const f of FAM){ F.push(['WIE '+f,start(paar(f,'a'),WIE[f])]); F.push(['WAS '+f,start(paar(f,'b'),`x => { const a = x.rein(2), u = x.inv('earwig',1,900)[0]; for (const o of a) o.inn = x.ort(u); x.u = u; x.los = () => kxWas(x.c,a[0],[u],NATUR[x.sp].kr); return (${WAS[f]})(x,a[0],u,a[1]); }`)]); }
MU.forEach((f,m) => F.push(['Mutation '+m,start({...G0,v:[3,3,3],m},f)]));
F.push(['Erbgut fällt',start(G0,x => { cards.vl = 50; x.c.st.erb = null; const e = cards.erb.slice(); for (let i=0;i<300;i++) zuSieg(x.c,x.rein(1)[0] && null,{T:2,x:0,y:0},false); zuSieg(x.c,null,{T:3,x:0,y:0},true); const s = x.c.st.erb.reduce((p,q) => p+q,0); const h = zuErbEnde(x.c); return s > 15 && s < 70 && !!h && cards.erb.reduce((p,q) => p+q,0) === e.reduce((p,q) => p+q,0)+s && !zuErbEnde(x.c); })]);
F.push(['Duellgrenze',start({...G0,m:3},x => { const L = [0,1,2,3,4].map(m => { const g = zuPruef({a:'rufa',b:null,w:0,v:[0,0,0],f:-1,m,r:1,n:'D'+m}); return zuMeld(g); }), p = cleanPeer({...freshMe(true), deck:['lasius',...L].slice(0,5), zu:L.map(k => SPECIES[k].zu), rang:12}); return p && p.rang === 12 && p.deck.filter(zuBes).length === 2 && zuVollD(L.slice(0,2),5) && !zuVollD(L.slice(0,2),10); })]);
const teil = process.argv[2] === undefined ? -1 : +process.argv[2], L = F.filter((_,i) => teil < 0 || i%4 === teil), b = await chromium.launch(); let ok = 0, bad = 0;
await Promise.all([0,1,2].map(async j => { const p = await (await b.newContext({viewport:{width:844,height:390}})).newPage(); await p.goto(url); await p.waitForTimeout(900);
  for (const [n,code] of L.filter((_,i) => i%3 === j)){ const r = await p.evaluate(code); if (r.r && !r.e){ await p.evaluate(() => { closeModal(); setView('under'); }); await p.waitForTimeout(90); r.e = await p.evaluate(() => DBG.errors[0] && 'Zeichnen: '+JSON.stringify(DBG.errors[0]).slice(0,300)); } r.r && !r.e ? ok++ : (bad++, console.log('FEHLER',n,r.e || 'keine Wirkung',r.w || '')); } }));
if (teil < 1){ const p = await (await b.newContext({viewport:{width:844,height:390}})).newPage(); await p.goto(url); await p.waitForTimeout(700); await p.evaluate(() => { for (const k of ['w0','b0','campo']) cards.c[k] = 1; cards.erb = [60,40,20,9]; saveCards(); zuStart('kreuz','w0','b0'); for (let g=0;g<3;g++){ zuWahl(0); if (g < 2) zuWeiter(); } window.id = zuFertig('Probe'); cards.deck.push(id); zuStart('mut','campo',null); saveCards(); });
  await p.reload(); await p.waitForTimeout(500); const r = await p.evaluate(() => { const g = cards.zu[0], id = g && zuId(g); return !!g && cards.c[id] > 0 && SPECIES[id].n === 'Probe' && !!INV_X['a_'+id] && !!cards.zl && cards.zl.wahl.length === 3 && !DBG.errors.length; }); r ? ok++ : (bad++, console.log('FEHLER Speichern')); }
await b.close(); srv.close(); console.log(ok+' von '+(ok+bad)+' Zuchtproben bestanden'); process.exit(bad ? 1 : 0);

// ---------- Eigene Fähigkeit jeder der 50 gezähmten Arten ----------
// Namen und Texte: ZKRAFT in 01b-zahm.js. Hier nur die Wirkung. e = Feind, im Nest (e.inn) oder draußen (e.x, e.y).
// Zustand je Volk: c.kk (nicht gespeichert, baut sich in Sekunden neu auf). a.kt = letzte Nutzung.
const KR = {ruhe:{w0:3,w4:25,t0:45,s1:6,s2:6,h1:40,h2:12,h4:3,z4:10,b3:30,m4:20,k1:14,k3:20,g0:1.5,g3:5,g4:12}, ruf:25};
const kk = c => c.kk || (c.kk = {fx:[], g:G}), zFam = a => SPECIES[a.sp].zahm, kBereit = a => G.t-(a.kt ?? -99) >= KR.ruhe[ur(a.sp)];
const kSp = e => INV_X[e.k] && INV_X[e.k].sp, kBoss = e => !!(e.king || e.boss || e.k === 'spider');
const kKlein = e => !kBoss(e) && (INSECTS[e.k] ? INSECTS[e.k].sz <= 20 : !kSp(e) || !['groß','riesig'].includes(NATUR[kSp(e)].gr));
const kUns = a => a.uns > G.t || zuWeg(a) || a.tun > 0 || ur(a.sp) === 'b4' && !(a.zeig > G.t) || ur(a.sp) === 'm2' && !!a.inn && !(a.zeig > G.t);
let kVon = null;   // wer gerade zubeißt
function kFx(c,o,art,dauer,f){ const l = kk(c).fx; if (l.length > 40) l.shift(); if (o.inn) l.push({art,i:o.inn.i,t:G.t,d:dauer,f}); else if (o.x !== undefined) art === 'text' ? fxText(o.x,o.y-12,f,'#fff1c9') : fxRing(o.x,o.y,f); }
function kNahe(c,a,r){ return a.inn ? c.rev.inv.filter(u => u.hp > 0 && !u.gone && !u.done && tdist(u.inn.i,a.inn.i) <= r) : G.bugs.filter(b => b.hp > 0 && !b.z && Math.hypot(b.x-a.x,b.y-a.y) <= 14+r*22); }
const kArt = (c,a,r,f) => c.ants.filter(o => o !== a && !o.dead && !o.inn === !a.inn && f(o) && (a.inn ? tdist(o.inn.i,a.inn.i) <= r : Math.hypot(o.x-a.x,o.y-a.y) <= r*25));
function kSchaden(c,a,e,d){ if (e.hp <= 0 || e.done) return; if (e.inn) return invHit(c,a,e,d,true); const v = zNeben; zNeben = true; hitBug(a,e,d); zNeben = v; }
function kStarr(e,s){ if (kBoss(e)) s *= .4; if (e.inn) e.stun = Math.max(e.stun || 0,s); else e.kleb = Math.max(e.kleb || 0,s); }
function kZurueck(c,e,n){
  if (kBoss(e)) n = Math.ceil(n/3); if (!e.inn){ e.weg = Math.max(e.weg || 0,n*.45); return; }
  const m = flow(c,'ent',[ENT0()]); let i = e.inn.i; for (let k=0;k<n;k++){ const j = nb4(i).find(j => m[j] >= 0 && m[j] < m[i]); if (j === undefined) break; i = j; } e.inn = {i, j:i, t:1}; }
const kStark = l => l.reduce((b,e) => !b || e.hp > b.hp ? e : b, null);
// Wen greift sie an? Der Letzte (Deckenläuferin), der Stärkste (Tarantulafalke, Giraffe) oder das gemeinsame Ziel
function kZiel(c,a){
  if (!isZ(a.sp) && !(kk(c).ziel && !kk(c).ziel.fam)) return null;
  if (a.inn && c.rev.inv.length){ if (ur(a.sp) === 'o1'){ const m = qMap(c); let b = null; for (const u of c.rev.inv) if (u.hp > 0 && !u.done && (!b || m[u.inn.i] > m[b.inn.i])) b = u; return b; }
    if ((ur(a.sp) === 'w4' || ur(a.sp) === 'g4') && kBereit(a)) return kStark(kNahe(c,a,9)); }
  const z = kk(c).ziel; return z && z.bis > G.t && z.e.hp > 0 && !z.e.gone && !z.e.done && (!z.fam || isZ(a.sp) && zFam(a) === z.fam) && !z.e.inn === !a.inn ? z.e : null;
}
function kBrutplatz(c){ const m = qMap(c); if (c.kb && c.kb.k === c.nest.ver+'|'+c.rev.mv) return c.kb.l; const l = []; for (let i=0;i<m.length;i++) if (m[i] === 1 || m[i] === 2) l.push(i); c.kb = {k:c.nest.ver+'|'+c.rev.mv, l}; return l; }
// ---------- Im Nest: true = der Schritt ist vergeben ----------
function kDrinnen(a,k,dt){
  const c = a.c, R = c.rev, K = kk(c);
  if (a.schl){ if (!a.job) a.schl = null; else { tragen(a,k,dt); return true; } }
  if (a.kb){ a.job = {k:'beute', p:1, amt:a.kb.amt, ch:a.kb.ch}; a.schl = a.kb; a.load = 'food'; a.kb = null; return true; }
  if (R.inv.length){
    if (a.task !== 'kampf' && a.task !== 'wache') return false; const e = kZiel(c,a), r = ur(a.sp) === 'g4' ? 2 : 1;
    if (e && tdist(a.inn.i,e.inn.i) > r){ const v = go(a,flow(c,'kz'+e.inn.i,[e.inn.i],G.steps/30|0),k); return v !== null; }
    if (ur(a.sp) === 'o0' && !kNahe(c,a,1).length && !nahBrut(c,a.inn.i)){ go(a,qMap(c),k); return true; }
    return false; }
  if (ur(a.sp) === 'o0'){ const l = kBrutplatz(c); if (l.length && !l.includes(a.inn.i)){ go(a,flow(c,'okb',l,R.mv),k); return true; } }
  if (K.klopf > G.t && a.task === 'wache'){ const m = flow(c,'ent',[ENT0()]); if (m[a.inn.i] > 2) go(a,m,k); return true; }
  if (a.task === 'kampf' && kRaus(c,a)){ if (go(a,flow(c,'ent',[ENT0()]),k)) leave(a); return true; }
  return false;
}
function kFang(c,a){ if (ur(a.sp) !== 'w2') return null; let b = null, bd = 420; for (const o of G.bugs) if (o.hp > 0 && !o.z && (o.wave || o.raid > 0) && (INSECTS[o.k].fly || INSECTS[o.k].beh === 'plague')){ const d = Math.hypot(o.x-c.x,o.y-c.y); if (d < bd){ bd = d; b = o; } } return b; }
function kNest(c,a){ if (ur(a.sp) !== 'b4' || a.task !== 'kampf' || c.rally || c.rev.waveOn || c.rev.inv.length) return null; let b = null, bd = 1e9; for (const n of G.nests) if (n.known && !n.gone){ const d = Math.hypot(n.x-c.x,n.y-c.y); if (d < bd){ bd = d; b = n; } } return b; }
const kRaus = (c,a) => !!(kFang(c,a) || kNest(c,a));
// ---------- Auf der Wiese ----------
function kDraussen(a,spd,dt){
  const c = a.c, K = kk(c), g = G, sam = a.task === 'sammeln', geh = () => (NATUR[a.sp].fx.flug || NATUR[a.sp].fx.sprung ? frei2 : move)(a,spd*dt);
  if (a.tun > 0){ a.tun -= dt; if (a.tun > 0) return true; a.tun = 0;
    if (a.carry){ const l = vorrat(c), i = l[(rnd()*l.length)|0]; a.inn = {i, j:i, t:1}; a.state = 0; a.zq = zTiles(c,LAGER).length ? false : true; kFx(c,a,'erde',1.2,'#a9744a'); }
    else if (a.kf){ a.x = a.kf.x; a.y = a.kf.y; fxDust(a.x,a.y,6,8); } return true; }
  if (a.kb){ steerTo(a,c.x,c.y,.4); if (Math.hypot(c.x-a.x,c.y-a.y) < NEST_R) enter(a); else geh(); return true; }
  if (sam && a.carry && !a.kc){ a.kc = 1; const f = nearFood(a.x,a.y,26);
    if (ur(a.sp) === 's0' && f && f.amount > 6 && !(K.ruf && K.ruf.bis > g.t)){ K.ruf = {f, bis:g.t+KR.ruf}; fxRing(f.x,f.y,'#ffd84a'); fxText(f.x,f.y-16,'Futterruf!','#ffe58a'); }
    if (ur(a.sp) === 'h1' && f && !['carcass','crumb'].includes(f.kind) && g.t-(f.kst ?? -99) > KR.ruhe.h1){ f.kst = g.t; f.amount += 14; a.wart = 1.6; fxDust(f.x,f.y,10,f.r+6); fxText(f.x,f.y-16,'+14','#b8ff8a'); }
    if (ur(a.sp) === 's4' && Math.hypot(c.x-a.x,c.y-a.y) > 130){ a.kf = f; a.tun = Math.hypot(c.x-a.x,c.y-a.y)/(spd*1.7); fxDust(a.x,a.y,10,10); return true; } }
  if (!a.carry) a.kc = 0; if (a.wart > 0){ a.wart -= dt; return true; }
  if (!sam){
    const b = kFang(c,a); if (b){ steerTo(a,b.x,b.y,.45); if (Math.hypot(b.x-a.x,b.y-a.y) < b.r+10){ if (a.cd <= 0){ a.cd = .6; hitBug(a,b,revDmg(a)); } } else frei2(a,spd*1.2*dt); return true; }
    const n = kNest(c,a); if (n){ if (Math.hypot(n.x-a.x,n.y-a.y) < 16){ if (a.cd <= 0){ a.cd = .8; hitNest(a,n,revDmg(a)*1.6); } a.drin = g.t; } else { zSchritt(a,zWeg('b4',n.x,n.y),spd*dt); } return true; }
    return false; }
  if (ur(a.sp) === 's1' && kBereit(a)){ const b = nearBug(a,60) || nearSpider(a,75); if (b && !b.z){ if (!a.vst) a.vst = g.t; if (g.t-a.vst < 8){ a.uns = g.t+.5; return true; } a.vst = 0; a.kt = g.t; } else a.vst = 0; }
  if (ur(a.sp) === 'h4' && kBereit(a)){ const b = nearBug(a,16); if (b && !b.z){ a.kt = g.t; b.weg = 1.2; b.tg = null; fxDust(b.x,b.y,5,8); } }
  if (ur(a.sp) === 's4' && !a.carry && a.kf && Math.hypot(c.x-a.x,c.y-a.y) < 40){ if (a.kf.amount > 2 && g.foods.includes(a.kf)){ a.tun = Math.hypot(a.kf.x-a.x,a.kf.y-a.y)/(spd*1.7); fxDust(a.x,a.y,8,8); return true; } a.kf = null; }
  if (!a.carry && a.state === 0 && K.ruf && K.ruf.bis > g.t){ if (K.ruf.f.amount < 2) K.ruf = null; else if (!nearFood(a.x,a.y,34)){ zSchritt(a,zWeg('ruf',K.ruf.f.x,K.ruf.f.y),spd*dt); return true; } }
  return false;
}
const kTempo = a => a.inn ? 1 : (ur(a.sp) === 'cata' && kk(a.c).sonne && kk(a.c).sonne.bis > G.t ? 1.3 : 1)*(a.sing > G.t ? 1.25 : 1)*(ur(a.sp) === 'h3' && kk(a.c).schwarm ? 1.3 : 1);
const kLast = a => (NATUR[a.sp].last || 1)*kLast0(a), kLast0 = a => ur(a.sp) === 'h4' ? 7 : ur(a.sp) === 'h3' && kk(a.c).schwarm ? 2 : 1;
// ---------- Sie trifft einen Feind ----------
function kTreffer(c,a,e,dmg){
  const g = G, nahe = r => kNahe(c,a,r);
  switch (ur(a.sp)){
    case 'w2': if (!e.inn) kStarr(e,2); break;
    case 'w4': if (!kBereit(a) || e.maxHp < 40) break; a.kt = g.t; if (kBoss(e)){ kStarr(e,5); break; }
      { const I = INSECTS[e.k], amt = ((I ? I.food : 6)+(e.loot || 0))*1.6+8, ch = I ? I.chit : 1, S = {k:e.k, T:e.T || 0, amt:a.inn ? amt : amt*.6, ch:a.inn ? ch : 0}; e.hp = 0; if (a.inn){ e.done = true; c.st.kills++; } kFx(c,e,'text',1.6,'Gelähmt!');
        if (a.inn){ dropBrood(c,a); a.schl = S; a.job = {k:'beute', p:1, amt, ch}; a.load = 'food'; } else a.kb = S; } break;
    case 't1': for (const o of nahe(2)) o.leim = 3; kFx(c,e,'leim',3,'#e9d9a0'); break;
    case 'z3': a.hp = Math.min(a.maxHp,a.hp+dmg*.6); kFx(c,a,'plus',.9,'#ff6a7a'); break;
    case 'b1': if (g.t-(a.ks ?? -9) > .4) for (const o of kArt(c,a,2,o => ur(o.sp) === 'b1')) if (g.t-(o.ks ?? -9) > .9){ o.ks = g.t; o.cd = 0; } a.ks = g.t; kFx(c,e,'puff',.6,'#ffb347'); break;
    case 'b2': for (const o of nahe(2)) if (o !== e) kSchaden(c,a,o,dmg); kFx(c,a,'ring',.6,'#ffb347'); break;
    case 'm2': a.zeig = g.t+1; break;
    case 'b4': a.zeig = g.t+3; break;
    case 'g0': if (!kBereit(a)) break; a.kt = g.t; for (const o of nahe(1)) kZurueck(c,o,1); kFx(c,a,'ring',.5,'#e8dcc6'); break;
    case 'g1': if (!a.inn) for (const o of nahe(3)) if (!kBoss(o)) o.tg = a; break;
    case 'g3': if (!kBereit(a)) break; a.kt = g.t; kStarr(e,2.5); e.umg = g.t+(kBoss(e) ? 1 : 2.5); kFx(c,e,'text',1.2,'Umgekippt!'); break;
    case 'g4': if (!kBereit(a)) break; a.kt = g.t; kFx(c,e,'text',1.4,'Hinaus!');
      if (e.inn && INSECTS[e.k] && !kBoss(e)){ const p = edgeSpot(c), b = addBug({k:e.k, T:e.T, x:p.x, y:p.y}); Object.assign(b,{n:null, x:p.x, y:p.y, hp:e.hp, maxHp:e.maxHp, wave:e.wave, raid:9999, od:9999}); e.gone = true; e.hp = Math.max(1,e.hp); } else kZurueck(c,e,9); break;
  }
}
function kSieg(a){ if (a && ur(a.sp) === 'm1') a.lt = -99; }
// ---------- Sie wird gebissen: Rückgabe = Schaden, der ankommt ----------
function kGebissen(a,d){
  if (a.gnk > G.t) return 0;
  const c = a.c, g = G, e = kVon; if (!isZ(a.sp)) return d;
  switch (ur(a.sp)){
    case 'w0': if (e && kBereit(a)){ a.kt = g.t; kk(c).ziel = {e, bis:g.t+5, fam:'w'}; for (const o of kArt(c,a,4,o => zFam(o) === 'w')) o.cd = 0; kFx(c,a,'ring',1,'#ff8ac0'); } break;
    case 'h2': if (!a.inn && kBereit(a)){ a.kt = g.t; a.uns = g.t+4; for (const o of kArt(c,a,3,o => o.task === 'sammeln')) o.uns = g.t+4; if (e) e.tg = null; fxRing(a.x,a.y,'#4aa8ff'); fxRing(a.x,a.y,'#a8dcff'); } break;
    case 'z2': if (e){ e.ven = 4; (e.ekel = e.ekel || {}).z = 1; e.venA = a; kFx(c,e,'gift',1.4,'#9be05a'); } break;
    case 'o3': if (e && !kBoss(e)){ (e.ekel = e.ekel || {}).o = 1; kFx(c,e,'gift',1.4,'#a8b06a'); } break;
    case 'b3': if (e && (kBoss(e) || e.maxHp >= 100) && kBereit(a) && a.hp-d < a.maxHp*.6){ a.kt = g.t; const heil = Math.min(0,a.hp-a.maxHp*.3); kFx(c,a,'text',1.4,'Ausgespuckt!'); kFx(c,a,'puff',1,'#ff9a3a'); kStarr(e,3); kSchaden(c,a,e,45*stF(a.sp)); return heil; }   // negativ = Leben zurück break;
    case 'k0': a.krt = g.t; if ((a.kru ?? 3) > 0){ a.kru = (a.kru ?? 3)-1; return 0; } break;
    case 'k3': if (a.inn && kBereit(a) && a.hp-d < a.maxHp*.6){ a.kt = g.t; kk(c).hue = {i:a.inn.i, hp:60*stF(a.sp), sp:a.sp, t:g.t}; return 0; } break;
    case 'k4': return Math.min(d,a.maxHp*.03);
    case 'g1': if (e && a.inn){ if (g.t-(a.bt ?? -9) < 1 && a.bv !== e) return 0; a.bt = g.t; a.bv = e; } break;
  }
  return d;
}
// ---------- Gnadenstoß der Legendären: Wirkung im Spiel. Die Szene dazu zeigt 05p-gnade.js, entschieden wird nur hier ----------
const KGW = {weit:4, starr:3, halt:2, wolke:6, wolkeW:8, spiegel:4, ruhe:5, schutz:4, um:1.5, umW:14};
function kgWirk(c,a,e){   // nach dem letzten Treffer. Rückgabe: 'doppelt' = doppeltes Futter, 'lager' = Beute sofort im Lager
  if (!c || !c.rev || !a || a.dead || !NATUR[a.sp] || e.z) return ''; const art = kGnadeArt(a.sp); if (!art) return ''; const g = G, K = kk(c); if (g.t-(K.gnT ?? -99) < KGN.pause || rnd() > (kBoss(e) ? KGN.boss : KGN.anteil)) return ''; K.gnT = g.t;
  const N = kNahe(c,a,KGW.weit).filter(o => o !== e), s = stF(a.sp); let r = '';
  switch (art){
    case 'parapo': for (const o of N) kStarr(o,KGW.starr); break;
    case 'dino': for (const o of N) kStarr(o,KGW.halt); break;
    case 'w4': r = 'doppelt'; break;
    case 's4': r = 'lager'; break;
    case 't4': K.wolke = {inn:a.inn ? {i:e.inn ? e.inn.i : a.inn.i} : null, x:e.x, y:e.y, a, b:g.t+KGW.wolke, d:KGW.wolkeW*s}; break;
    case 'o4': a.hp = a.maxHp; kFx(c,a,'plus',1.2,'#ff6a7a'); break;
    case 'h4': for (const o of N) kZurueck(c,o,6); break;
    case 'z4': { const [p,q] = N; for (const o of [p,q]) if (o) kStarr(o,KGW.spiegel); if (q) K.spiegel = {p,q,a,b:g.t+KGW.spiegel}; } break;
    case 'b4': a.uns = Math.max(a.uns || 0,g.t+KGW.ruhe); break;
    case 'm4': for (const o of N) kKlein(o) ? kZurueck(c,o,8) : kStarr(o,KGW.halt); break;
    case 'k4': a.gnk = g.t+KGW.schutz; break;
    case 'g4': for (const o of N){ kStarr(o,KGW.um); kSchaden(c,a,o,KGW.umW*s); } break;
  }
  if (!kGnade(a,e,true)) kFx(c,a,'text',1.6,KGNS[art][0]); return r;
}
function kgTakt(c,dt){   // Giftwolke und Spiegelspiel wirken nach
  const K = kk(c), W = K.wolke, S = K.spiegel, t = G.t; if (W){ if (t > W.b) K.wolke = null; else { for (const o of kNahe(c,W,2)) kSchaden(c,W.a,o,W.d*dt); if (t-(W.f ?? -9) > .7){ W.f = t; kFx(c,W,'gift',1,'#6ad0ff'); } } }
  if (S){ if (t > S.b || S.p.hp <= 0 || S.q.hp <= 0) K.spiegel = null; else for (const [o,u] of [[S.p,S.q],[S.q,S.p]]) kSchaden(c,S.a,o,u.maxHp*(kBoss(u) ? .02 : .1)*dt); }
}
// ---------- Tod: Rucksack, letztes Opfer, Rückkehr ----------
function kTote(c){
  vTote(c);
  for (const a of c.ants){ if (!a.dead || a.hp > 0 || !isZ(a.sp)) continue;
    if (ur(a.sp) === 't4'){ for (const e of kNahe(c,a,2)){ e.ven = Math.min(14,4+a.age/30)*(kBoss(e) ? .5 : 1); e.venA = a; } kFx(c,a,'puff',1.6,'#4a8aff'); }
    if (ur(a.sp) === 'o2' && a.inn){ let n = 0; for (const b of c.rev.brood.slice()) if (n < 3 && !b.car && tdist(b.i,a.inn.i) <= 4){ n++; c.rev.brood.splice(c.rev.brood.indexOf(b),1); const o = revAnt(c,b.sp,b.i); o.wut = G.t+20; c.st.born++; kFx(c,o,'ring',1.2,'#ffc4e6'); } }
    if (ur(a.sp) === 'o4' && !c.st.wied){ c.st.wied = 1; a.dead = false; a.hp = a.maxHp; c.st.lost--; kFx(c,a,'ring',1.6,'#ffe58a'); toast('Der Riesenohrwurm steht wieder auf!','good'); } }
}
// ---------- Auren und Pläne, alle 6 Schritte ----------
function kVolk(c){
  if (G.steps%6 === 0) zuVolk(c);
  const g = G, R = c.rev; if (c.kk && c.kk.g !== g) c.kk = null; const K = kk(c); if (K.fx.length) K.fx = K.fx.filter(f => g.t-f.t < f.d); if (g.steps%6) return; kgTakt(c,.2);
  const L = c.ants.filter(a => !a.dead && isZ(a.sp)), hat = sp => L.some(a => ur(a.sp) === sp && a.inn), rvU = u => c.rev.deck.find(d => ur(d) === u && rvReady(c,d)) || u; K.klima = false; K.riegel = null; K.bluete = null; K.schwarm = false; if (!L.length){ K.pf = null; return; }
  if (hat('t2') && rvReady(c,rvU('t2'))) K.klima = true;
  if (hat('w1')) K.riegel = rvTiles(c,rvU('w1'));
  K.schwarm = L.filter(a => ur(a.sp) === 'h3').length >= 5;
  if (hat('t3')){ const b = g.bugs.find(b => b.hp > 0 && !b.z && (b.wave || b.raid > 0) && Math.hypot(b.x-c.x,b.y-c.y) < 320); if (b || (R.tr && R.tr.length)){ if (!(K.klopf > g.t-3)) toast('Klopfalarm! Alle Wachen laufen zum Eingang.','danger'); K.klopf = g.t+3; if (g.t-(K.klT || -9) > 1.2){ K.klT = g.t; for (const a of L) if (ur(a.sp) === 't3' && a.inn) kFx(c,a,'ring',1,'#ffe0a0'); } } }
  if (hat('t0')){ if (!K.pf && R.inv.length+(R.waveOn ? 1 : 0) && g.t-(K.pfT ?? -99) > KR.ruhe.t0){ const p = guardPost(c,rvU('t0')), q = qMap(c); if (p >= 0 && p !== ENT0() && q[p] > 0){ const l = []; for (let i=0;i<q.length;i++) if (q[i] === q[p] && tdist(i,p) < 5) l.push(i); if (!R.inv.some(u => q[u.inn.i] <= q[p])){ K.pfT = g.t; const h = 45*stF('t0')*Math.min(4,L.filter(a => ur(a.sp) === 't0').length); K.pf = {l:new Set(l), hp:h, max:h}; } } } }
  if (K.pf && !R.inv.length && !R.waveOn) K.pf = null;
  const w3 = L.filter(a => ur(a.sp) === 'w3'); if (w3.length){ const l = R.inv.length ? R.inv.filter(u => u.hp > 0 && !u.done) : g.bugs.filter(b => b.hp > 0 && !b.z && w3.some(a => !a.inn && Math.hypot(a.x-b.x,a.y-b.y) < 130)), e = kStark(l); if (e && !(K.ziel && K.ziel.fam && K.ziel.bis > g.t)) K.ziel = {e, bis:g.t+1, mark:1}; }
  for (const a of L){ const drau = !a.inn && !(a.tun > 0);
    switch (ur(a.sp)){
      case 's2': if (drau && kBereit(a)){ const l = kNahe(c,a,1.6).filter(kKlein); if (l.length){ a.kt = g.t; for (const b of l){ b.weg = 2.4; b.tg = null; } fxRing(a.x,a.y,'#fff1c9'); fxText(a.x,a.y-12,'Fffff!','#fff1c9'); } } break;
      case 's3': if (drau){ a.uns = g.t+.5; for (const o of kArt(c,a,1.8,o => o.task === 'sammeln')) o.uns = g.t+.5; } break;
      case 'h0': if (drau) for (const o of kArt(c,a,3.8,o => o.task === 'sammeln')) o.sing = g.t+.5; break;
      case 'z0': if (a.inn && R.inv.length){ const n = kArt(c,a,2,o => ur(o.sp) === 'z0').length+1; for (const u of kNahe(c,a,2)) if (g.t-(u.tz ?? -99) > 15){ u.tz = g.t; kStarr(u,Math.min(5,.8*n)); kFx(c,u,'text',1,'?'); } } break;
      case 'z4': if (a.inn && kBereit(a)){ const l = kNahe(c,a,2); if (l.length > 1){ a.kt = g.t; for (const u of l.slice(0,2)) if (!kBoss(u)) u.wirr = g.t+4; kFx(c,a,'ring',1,'#ff7ad8'); } } break;
      case 'm3': if (a.inn && !K.bluete) K.bluete = a; break;
      case 'm4': if (a.inn && kBereit(a)){ const l = kNahe(c,a,3); if (l.length > 1 || l.some(e => kBoss(e) || e.maxHp > 120)){ a.kt = g.t; for (const u of l){ kStarr(u,3); if (!kBoss(u) && u.hp < 45) u.flieh = 1; } kFx(c,a,'ring',1.4,'#ff4a6a'); kFx(c,a,'text',1.4,'Schreck!'); } } break;
      case 'k0': if (g.t-(a.krt ?? -99) > 6 && (a.kru ?? 3) < 3){ a.kru++; a.krt = g.t; } break;
      case 'k1': if (a.inn && kBereit(a) && kNahe(c,a,1).length){ a.kt = g.t; K.wolke = {i:a.inn.i, bis:g.t+5}; kFx(c,a,'wolke',5,'#b8c84a'); } break;
    } }
}
// ---------- Feind im Nest: true = sein Zug ist vergeben ----------
function kFeind(c,u,dt){
  const K = kk(c), g = G, I = INSECTS[u.k] || INV_X[u.k], v = I.spd*REV.crawl/REV.tile*dt;
  if (u.flieh){ if (go(u,flow(c,'ent',[ENT0()]),v*2.2)) u.gone = true; return true; }
  if (u.wirr > g.t){ if (u.cd <= 0){ u.cd = 1.1; const o = c.rev.inv.find(o => o !== u && o.hp > 0 && !o.done && tdist(o.inn.i,u.inn.i) <= 2); if (o){ o.hp -= I.dmg*(1+.14*(u.T || 0))*2; o.hitT = g.t; u.hitA = g.t; if (o.hp <= 0){ o.done = true; invDead(c,o); } } } return true; }
  if (K.wolke && K.wolke.bis > g.t && !kBoss(u) && tdist(u.inn.i,K.wolke.i) <= 2){ go(u,flow(c,'ent',[ENT0()]),v*1.4); return true; }
  if (K.hue){ if (K.hue.hp <= 0 || g.t-K.hue.t > 12) K.hue = null; else if (tdist(u.inn.i,K.hue.i) <= 1){ if (u.cd <= 0){ u.cd = 1.1; K.hue.hp -= I.dmg*(1+.14*(u.T || 0)); u.hitA = g.t; } return true; } }
  if (K.riegel && kKlein(u) && g.t-(u.rieg ?? -99) > 25 && K.riegel.some(i => tdist(i,u.inn.i) <= 2)){ u.rieg = g.t; u.stun = 3.5; kFx(c,u,'text',1,'?'); return true; }
  return false;
}
function kSperre(c,u,dt){   // Lehmpfropf: erst durchgraben
  const P = kk(c).pf; if (!P) return false; const q = qMap(c), i = u.inn.i; if (P.l.has(i) || !nb4(i).some(j => P.l.has(j) && q[j] < q[i]) || u.inn.t < 1) return false;
  P.hp -= (kBoss(u) ? 14 : kKlein(u) ? 2 : 5)*dt; u.hitA = G.t; if (P.hp <= 0){ kk(c).pf = null; toast('Der Lehmpfropf ist durchbrochen.','danger'); } return true; }
function kWegZu(c,u){ const w = fnWegZu(c,u); if (w) return w; const m = kWegZu0(c,u); if (m !== qMap(c) || !u.brut) return m; const b = brutWeg(c); return b && b[u.inn.i] >= 0 ? b : m; }
function kWegZu0(c,u){ const a = kk(c).bluete; if (!a || a.dead || !a.inn || kBoss(u) || (INSECTS[u.k] && INSECTS[u.k].beh === 'thief')) return qMap(c); const m = flow(c,'bl'+a.inn.i,[a.inn.i],0); return m[u.inn.i] >= 0 && m[u.inn.i] < 9 ? m : qMap(c); }
const kBeissbar = (u,a,l) => !kUns(a) && !(u.ekel && isZ(a.sp) && u.ekel[zFam(a)]) && !(ur(a.sp) === 'o1' && l.length > 1);
function kBug(b,dt){   // Gift draußen
  if (b.ven > 0){ const n = Math.ceil(b.ven); b.ven -= dt; if (Math.ceil(b.ven) !== n && b.venA) kSchaden(b.venA.c,b.venA,b,5); } return b.hp <= 0; }
// ---------- Zeichnen ----------
function kTier(a,x,y,an,len,oben){   // Zeichen am Tier selbst
  if (!isZ(a.sp)) return; const g = G;
  if (ur(a.sp) === 'k0' && (a.kru ?? 3) > 0){ ctx.strokeStyle = '#7a4c2b'; ctx.lineWidth = len*.09; for (let i=0;i<(a.kru ?? 3);i++){ ctx.beginPath(); ctx.arc(x,y,len*.44,i*2.09,i*2.09+1.5); ctx.stroke(); } }
  if (ur(a.sp) === 't4'){ const s = len*(.07+Math.min(.13,a.age/1500)); oval(ctx,x-Math.cos(an)*len*.2,y-Math.sin(an)*len*.2,s*1.5,s*1.5,0,'rgba(80,150,255,.35)'); oval(ctx,x-Math.cos(an)*len*.2,y-Math.sin(an)*len*.2,s,s*.8,an,'#4a90ff','#0e2a6a'); }
  if (a.vst || ur(a.sp) === 'm2' && a.inn && kUns(a)){ ctx.save(); ctx.translate(x,y); ctx.rotate(an+.4); ctx.beginPath(); ctx.moveTo(-len*.6,0); ctx.quadraticCurveTo(0,-len*.5,len*.6,0); ctx.quadraticCurveTo(0,len*.5,-len*.6,0); ctx.fillStyle = ur(a.sp) === 'm2' ? 'rgba(150,100,55,.85)' : '#7aa83a'; ctx.strokeStyle = '#3d1a0e'; ctx.lineWidth = Math.max(1,len*.05); ctx.fill(); ctx.stroke(); ctx.beginPath(); ctx.moveTo(-len*.5,0); ctx.lineTo(len*.5,0); ctx.stroke(); ctx.restore(); }
  if (ur(a.sp) === 'h3' && !a.inn && kk(a.c).schwarm) oval(ctx,x,y,len*.6,len*.45,0,'rgba(255,214,60,.35)');
  if (a.wut > g.t) oval(ctx,x,y,len*.6,len*.5,0,'rgba(255,90,120,.3)');
  if (a.schl || a.kb){ const s = a.schl || a.kb; if (INSECTS[s.k]){ const X0 = x-Math.cos(an)*len*.7, Y0 = y-Math.sin(an)*len*.7; twFeind(s.k,s.T,'tot',1,X0,Y0,an+Math.PI/2,len*.75); } }
}
function kNestBild(c,L,tt){
  const K = c.kk; if (!K || K.g !== G) return; const {ts} = L, at = i => tileC(L,i);
  if (K.riegel) for (const i of K.riegel) if (c.nest.t[i+NW] !== 0){ const a = at(i); for (let n=0;n<3;n++) oval(ctx,a.x+(n-1)*ts*.28,a.y+ts*(.3-.12*((tt*.6+n*.33+i*.17)%1)),ts*.045,ts*.045,0,'rgba(255,150,210,.75)'); }
  if (K.pf){ const h = Math.max(.25,K.pf.hp/K.pf.max); for (const i of K.pf.l){ const a = at(i); ctx.fillStyle = '#9a6236'; ctx.strokeStyle = '#3d1a0e'; ctx.lineWidth = Math.max(1.5,ts*.05); ctx.beginPath(); ctx.ellipse(a.x,a.y,ts*.44*h,ts*.64,0,0,6.283); ctx.fill(); ctx.stroke(); for (let n=0;n<5;n++) oval(ctx,a.x+Math.cos(n*2.4)*ts*.24*h,a.y+Math.sin(n*2.4)*ts*.3,ts*.06,ts*.05,0,'#c08a55'); } }
  if (K.hue){ const a = at(K.hue.i), im = zBild(K.hue.sp,1), w = ts*1.1; ctx.save(); ctx.globalAlpha = .75; ctx.translate(a.x,a.y+ts*.1); ctx.drawImage(im,-w/2,-w/2,w,w); ctx.restore(); for (let n=0;n<4;n++) if (Math.sin(tt*5+n*2) > .3) oval(ctx,a.x+Math.cos(n*1.9)*ts*.35,a.y+Math.sin(n*1.9)*ts*.3,ts*.05,ts*.05,0,'#fff8c0'); }
  if (K.ziel && K.ziel.mark && K.ziel.bis > G.t && K.ziel.e.inn && K.ziel.e.hp > 0){ const a = at(K.ziel.e.inn.i), r = ts*(.55+.05*Math.sin(tt*6)); ctx.strokeStyle = '#ff4aa0'; ctx.lineWidth = Math.max(2,ts*.06); for (let n=0;n<4;n++){ ctx.beginPath(); ctx.arc(a.x,a.y,r,n*1.571+.3,n*1.571+1.27); ctx.stroke(); } }
  for (const f of K.fx){ const a = at(f.i), k = (G.t-f.t)/f.d, al = 1-k; if (k < 0 || k > 1) continue; ctx.globalAlpha = al;
    if (f.art === 'ring'){ ctx.strokeStyle = f.f; ctx.lineWidth = Math.max(2,ts*.09*al+1); ctx.beginPath(); ctx.arc(a.x,a.y,ts*(.4+k*1.6),0,6.283); ctx.stroke(); }
    else if (f.art === 'faden'){ const b = at(f.j); ctx.strokeStyle = f.f; ctx.lineWidth = Math.max(2,ts*.06); ctx.setLineDash([ts*.12,ts*.12]); ctx.beginPath(); ctx.moveTo(a.x,a.y); ctx.quadraticCurveTo((a.x+b.x)/2,Math.min(a.y,b.y)-ts*.4,b.x,b.y); ctx.stroke(); ctx.setLineDash([]); }
    else if (f.art === 'text' || f.art === 'plus') nText(f.art === 'plus' ? '+' : f.f,a.x,a.y-ts*(.6+k*.7),Math.max(12,ts*.38),f.art === 'plus' ? f.f : '#fff1c9');
    else if (f.art === 'wolke'){ for (let i=0;i<c.nest.t.length;i++) if (c.nest.t[i] === 0 && tdist(i,f.i) <= 2){ const b = at(i); ctx.globalAlpha = .24*Math.min(1,al*3); for (let n=0;n<3;n++) oval(ctx,b.x+Math.sin(tt*.9+n*2.1+i)*ts*.16,b.y+Math.cos(tt*.7+n*1.7+i)*ts*.14,ts*(.5+.1*(i*7%3)),ts*.46,0,f.f); } }
    else { const w = false, R = w ? 2 : f.art === 'puff' ? .5+k : .5; ctx.globalAlpha = (w ? .5 : .65)*Math.min(1,al*2); for (let n=0;n<(w ? 12 : 6);n++) oval(ctx,a.x+Math.cos(n*2.4+(w ? tt*.4 : 0))*ts*R*(.3+(n%4)*.22),a.y+Math.sin(n*2.4+(w ? tt*.4 : 0))*ts*R*(.25+(n%3)*.22)+(f.art === 'leim' ? ts*.3 : 0),ts*(w ? .42 : .17),ts*(w ? .34 : .13),0,f.f); }
    ctx.globalAlpha = 1; }
}
function kOben(tt){ const c = G.colonies[0], K = c.kk; if (!K || K.g !== G) return; const z = K.ziel; for (const a of c.ants) if (!a.inn && !a.dead && isZ(a.sp) && !(a.tun > 0)) kTier(a,a.x,a.y,a.a,26*ANT_VIS*zGr(a.sp)*.6,true);
  if (z && z.mark && z.bis > G.t && !z.e.inn && z.e.hp > 0 && seen(z.e.x,z.e.y)){ ctx.strokeStyle = '#ff4aa0'; ctx.lineWidth = 2; for (let n=0;n<4;n++){ ctx.beginPath(); ctx.arc(z.e.x,z.e.y,(z.e.r || 8)+7,n*1.571+.3,n*1.571+1.27); ctx.stroke(); } } }

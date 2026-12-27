// ---------- Feinde an der Brut und die Fähigkeiten von acht eigenen Arten ----------
// Jeder zweite Eindringling will zur Brut statt zur Königin. Getragene und eingesponnene Brut ist sicher.
const VO = {brutHp:14, erbe:3, flucht:7, lino:{ab:3, max:6, ruhe:70, hp:22, dmg:3.5}, feld:{je:40, max:3, voll:45, wuchs:.22}, topf:20, garten:{je:12, anteil:.35, gibt:.004, welkt:.004}, seide:{ruhe:45, dauer:15, weit:6, n:4}, sonne:{ruhe:70, hitze:35, dauer:14}};
const brutFrei = b => !b.car && !b.out && !(b.seide > G.t);
const brutOrte = c => [...new Set(c.rev.brood.filter(brutFrei).map(b => b.i))].sort((x,y) => x-y);
function brutWeg(c){ const l = brutOrte(c); return l.length ? flow(c,'brutw',l,l.join()) : null; }
function beisstBrut(c,u,dmg){   // true = sie bleibt an der Brut
  if (!u.brut || u.inn.t < 1) return false;
  const l = c.rev.brood.filter(b => brutFrei(b) && (b.i === u.inn.i || (nb4(u.inn.i).includes(b.i) && c.nest.t[b.i] === 0))); if (!l.length) return false;
  if (u.cd <= 0){ const b = l.reduce((x,y) => (y.hp ?? VO.brutHp) < (x.hp ?? VO.brutHp) ? y : x); u.cd = 1.2; u.hitA = G.t; b.hp = (b.hp ?? VO.brutHp)-dmg*(1-qE(c,'r','o')); b.hitT = G.t; c.lastHit = G.t;
    if (b.hp <= 0){ u.bz = 1; c.rev.brood.splice(c.rev.brood.indexOf(b),1); c.st.brut = (c.st.brut || 0)+1; kFx(c,u,'text',1.2,'Brut verloren!'); }
    if (G.t-(c.rev.brutW ?? -99) > 10){ c.rev.brutW = G.t; toast('Feinde fressen deine Brut!','danger'); alarm('nest'); } }
  return true;
}
const gefahr = c => !!(c.rev.waveOn || c.rev.inv.length), amLeben = (c,sp) => c.ants.filter(a => ur(a.sp) === sp && !a.dead && !a.gast);
const feindNah = (x,y,r) => G.bugs.some(b => b.hp > 0 && !b.z && Math.hypot(b.x-x,b.y-y) < r) || G.spiders.some(s => s.hp > 0 && Math.hypot(s.x-x,s.y-y) < r+(s.kind === 'pit' ? pitR(s) : 10));
const invWeg = c => flow(c,'inv',c.rev.inv.map(u => u.inn.i),G.steps/10|0);
const bedroht = c => { if (!c.rev.inv.length) return []; const m = invWeg(c); return c.rev.brood.filter(b => brutFrei(b) && m[b.i] >= 0 && m[b.i] <= VO.flucht); };
// ---------- Auf der Wiese: true = der Schritt ist vergeben ----------
function vDraussen(a,spd,dt){
  const c = a.c, K = kk(c), g = G, heim = () => { steerTo(a,c.x,c.y,.4); if (Math.hypot(c.x-a.x,c.y-a.y) < NEST_R) enter(a); else move(a,spd*1.2*dt); return true; };
  if (a.gast && !gefahr(c)){ a.weg = (a.weg || 0)+dt; steerTo(a,a.x*2-c.x,a.y*2-c.y,.3); move(a,spd*dt); if (a.weg > 9){ a.dead = true; a.geht = true; } return true; }
  if (ur(a.sp) === 'tapino' && c.rev.inv.length && !a.carry && bedroht(c).length) return heim();
  if (ur(a.sp) === 'flavus' && a.task === 'sammeln'){
    if (a.carry && !a.ak){ a.ak = 1; a.fo = nearFood(a.x,a.y,30) || a.fo; } if (!a.carry) a.ak = 0;
    const E = a.erbe; if (E){ if (a.carry || g.t-E.t > 45){ if (a.carry) a.erbe = null; else { a.erbe = null; if (E.amt) K.erbe = (K.erbe || []).concat(E); } return false; }
      if (E.amt && Math.hypot(E.x-a.x,E.y-a.y) < 12){ a.carry = E.amt; a.ck = E.ck; a.state = 1; a.str = 1; a.ak = 1; a.fo = E.f; a.erbe = null; fxText(a.x,a.y-12,'Übernommen!','#ffe58a'); return false; }
      if (!E.amt && (!E.f || E.f.amount < 1 || nearFood(a.x,a.y,34))){ a.erbe = null; return false; }
      if (g.uw && !(a.stk > g.t-2)){ steerTo(a,E.x,E.y,.4); move(a,spd*1.15*dt); return true; }   // endlose Welt: geradeaus, die Wegekarte nur, wenn etwas im Weg ist
      if (!zSchritt(a,zWeg('erbe'+a.no%5,E.x,E.y),spd*1.15*dt)) a.erbe = null; return true; } }
  if (ur(a.sp) === 'cata' && a.task === 'sammeln' && K.sonne && K.sonne.bis > g.t){ a.uns = g.t+.3; const f = K.sonne.f; if (!a.carry && a.state === 0 && f && f.amount >= 1 && !(g.uw && (a.fern || Math.hypot(f.x-c.x,f.y-c.y) > elReich(c)*.75)) && !nearFood(a.x,a.y,34)){ zSchritt(a,zWeg('sonne',f.x,f.y),spd*dt); return true; } }
  return false;
}
// ---------- Im Nest ----------
function vDrinnen(a,k,dt){
  const c = a.c, R = c.rev;
  if (a.gast && !gefahr(c)){ if (go(a,flow(c,'ent',[ENT0()]),k)) leave(a); return true; }
  if (R.inv.length){
    if (ur(a.sp) !== 'tapino' || a.carry) return false; const m = invWeg(c);
    if (a.load === 'egg'){ if (a.ziel === undefined || c.nest.t[a.ziel] !== 0 || (m[a.inn.i] >= 0 && a.inn.i === a.ziel && m[a.ziel] <= VO.flucht)){ let b = a.inn.i, bv = -1; const hier = flow(c,'fl'+a.inn.i,[a.inn.i],0); for (let i=0;i<m.length;i++) if (m[i] > 0 && i !== ENT0() && hier[i] >= 0){ const v = m[i]-hier[i]*.35; if (v > bv){ bv = v; b = i; } } a.ziel = b; }
      a.egg.i = a.inn.i; if (a.inn.i !== a.ziel || a.inn.t < 1) go(a,zuFeld(c,a.ziel),k*1.2); return true; }   // sie hält das Ei fest, bis die Gefahr vorbei ist
    const l = bedroht(c); if (!l.length || a.load) return false; const d = flow(c,'bedr',[...new Set(l.map(b => b.i))],G.steps/10|0), r = go(a,d,k*1.2);
    if (r){ const b = l.find(b => b.i === a.inn.i && !b.car); if (b){ b.car = a; b.flu = true; a.load = 'egg'; a.egg = b; a.ziel = undefined; if (a.job) a.job = null; kFx(c,a,'text',1,'In Sicherheit!'); } } return r !== null;
  }
  if ((ur(a.sp) === 'tapino' || (HAND(a) && !a.job)) && !a.load && !a.carry){ const l = R.brood.filter(b => b.flu && !b.car); if (l.length){ const r = go(a,flow(c,'heimb',l.map(b => b.i),l.map(b => b.i).join()),k); if (r){ const b = l.find(b => b.i === a.inn.i); b.car = a; a.load = 'egg'; a.egg = b; } return r !== null; } }
  return false;
}
// ---------- Sammlerin liefert ab ----------
function vErnte(a,amt){
  const c = a.c, R = c.rev, K = kk(c);
  if (ur(a.sp) === 'atta') R.garten = Math.min(VO.garten.je*amLeben(c,'atta').length, (R.garten || 0)+amt*VO.garten.anteil);
  if (ur(a.sp) === 'pogono'){ R.saat = (R.saat || 0)+amt; const F = VO.feld; if (R.saat >= F.je && G.foods.filter(f => f.kind === 'leaf' && f.regen).length < F.max){ const p = findFree(rnd,200,(x,y) => { const d = Math.hypot(x-c.x,y-c.y); return d > 75 && d < 150 && !G.foods.some(f => Math.hypot(f.x-x,f.y-y) < 45) && !feindNah(x,y,30); }); if (p){ R.saat -= F.je; const f = makeFood(p.x,p.y,'leaf',F.voll); f.amount = 3; f.regen = F.wuchs; reveal(p.x,p.y,2); toast('Ein Samen deiner Ernteameisen ist aufgegangen. Dort wächst jetzt Futter nach.','good'); } } }
}
// Honigtopf: füllt in guten Zeiten den eigenen Bauch und füttert in der Not die Larven direkt
function vTopf(c,b,eat){ const a = c.ants.find(a => ur(a.sp) === 'myrmeco' && !a.dead && a.inn && (a.bauch || 0) >= eat); if (!a) return false; a.bauch -= eat; if (G.t-(a.gibT ?? -9) > 1.4){ a.gibT = G.t; kFx(c,a,'plus',1,'#ffc83a'); const L = kk(c).fx; L.push({art:'faden',i:a.inn.i,j:b.i,t:G.t,d:1.2,f:'#ffc83a'}); } return true; }
// ---------- Alle 6 Schritte, dazu der Pilzgarten in jedem ----------
function vVolk(c,dt){
  const g = G, R = c.rev, K = kk(c), S = VO;
  if (R.garten > 0){ if (!c.ants.some(a => ur(a.sp) === 'atta' && !a.dead)) R.garten -= dt*.3; rein(c,Math.max(0,R.garten)*S.garten.gibt*dt,0,'leaf'); R.garten = Math.max(0,R.garten*(1-S.garten.welkt*dt)); }
  if (g.steps%6) return; const D = 6*dt;
  for (const a of c.ants) if (ur(a.sp) === 'myrmeco' && a.inn && (a.bauch || 0) < S.topf && c.food > 30){ const n = Math.min(.5*D,S.topf-(a.bauch || 0)); nimm(c,n); a.bauch = (a.bauch || 0)+n; }
  if (K.erbe && K.erbe.length){ K.erbe = K.erbe.filter(e => g.t-e.t < 60); for (const e of K.erbe.slice()){ if (feindNah(e.x,e.y,45)) continue; let b = null, bd = 1e9; for (const a of amLeben(c,'flavus')) if (a.task === 'sammeln' && !a.carry && !a.erbe && !a.load && !a.bote){ const d = a.inn ? Math.hypot(c.x-e.x,c.y-e.y)+40 : Math.hypot(a.x-e.x,a.y-e.y); if (d < bd){ bd = d; b = a; } } if (b){ b.erbe = {...e, t:g.t}; K.erbe.splice(K.erbe.indexOf(e),1); } } }
  if (gefahr(c) && g.t-(R.linoT ?? -99) > S.lino.ruhe && !g.demo){ const n = amLeben(c,'lino').length; if (n >= S.lino.ab && (R.inv.length || feindNah(c.x,c.y,260))){ R.linoT = g.t; const p = findFree(rnd,200,(x,y) => { const d = Math.hypot(x-c.x,y-c.y); return d > 170 && d < 260; }) || edgeSpot(c), m = Math.min(S.lino.max,Math.ceil(n/2)+1);
    for (let i=0;i<m;i++){ const a = revAnt(c,'lino',ENT0()); a.gast = true; revTask(a); a.inn = null; a.x = p.x+(rnd()-.5)*24; a.y = p.y+(rnd()-.5)*24; if (blocked(a.x,a.y)){ a.x = p.x; a.y = p.y; } a.a = Math.atan2(c.y-a.y,c.x-a.x); a.hp = a.maxHp = S.lino.hp*stF('lino'); } reveal(p.x,p.y,2); fxRing(p.x,p.y,'#ffd84a'); toast(m+' Schwestern aus dem Nachbarnest kommen zu Hilfe!','good'); } }
  if (R.inv.length) for (const a of c.ants) if (ur(a.sp) === 'oeco' && a.inn && !a.dead && g.t-(a.kt ?? -99) > S.seide.ruhe){ const l = bedroht(c).filter(b => tdist(b.i,a.inn.i) <= S.seide.weit).slice(0,S.seide.n); if (l.length){ a.kt = g.t; for (const b of l) b.seide = g.t+S.seide.dauer; kFx(c,a,'ring',1.2,'#fff8e8'); kFx(c,a,'text',1.4,'Eingesponnen!'); } }
  const H = hitzeOn(), n = amLeben(c,'cata').filter(a => a.task === 'sammeln').length; if (H && n && K.sonne) K.sonne.bis = Math.max(K.sonne.bis,g.t+1);
  if (n && !g.rain.on && !g.S.winter && g.t-(R.sonT ?? g.t-S.sonne.ruhe+20) > (H ? S.sonne.hitze : S.sonne.ruhe)){ const p = findFree(rnd,250,(x,y) => { const d = Math.hypot(x-c.x,y-c.y); return d > 170 && d < 320 && !feindNah(x,y,60); }); R.sonT = g.t; if (p){ const f = makeFood(p.x,p.y,'carcass',Math.min(28,8+4*n)); K.sonne = {bis:g.t+S.sonne.dauer, f}; reveal(p.x,p.y,2); fxRing(p.x,p.y,'#fff1a0'); fxText(p.x,p.y-16,'Hitzebeute!','#fff1a0'); } } else if (R.sonT === undefined && n) R.sonT = g.t-S.sonne.ruhe+20;
}
function vTote(c){   // Weg und Last der gestorbenen Sammlerin gehen an die nächste
  for (const a of c.ants) if (a.dead && !a.geht && ur(a.sp) === 'flavus' && a.task === 'sammeln' && !a.inn && !a.gast && (a.carry || a.fo && a.fo.amount > 2) && (a.erbN || 0) < VO.erbe){ const K = kk(c), f = a.fo; (K.erbe = K.erbe || []).push({x:a.carry ? a.x : f.x, y:a.carry ? a.y : f.y, amt:a.carry || 0, ck:a.ck, f, t:G.t}); } }
// ---------- Zeichnen ----------
function vOben(tt){ const c = G.colonies[0], K = c && c.kk; if (!K || K.g !== G || !c.rev) return;
  const L = (K.erbe || []).slice(); for (const a of c.ants){ if (a.erbe) L.push(a.erbe); if (a.inn || a.dead) continue; if (ur(a.sp) === 'cata' && K.sonne && K.sonne.bis > G.t){ oval(ctx,a.x,a.y,11,9,0,'rgba(255,246,190,.32)'); } if (a.gast){ ctx.strokeStyle = 'rgba(255,216,74,.8)'; ctx.lineWidth = 1.4; ctx.beginPath(); ctx.arc(a.x,a.y,9,0,6.283); ctx.stroke(); } }
  for (const e of L) if (seen(e.x,e.y)){ ctx.strokeStyle = 'rgba(255,229,138,.85)'; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.arc(e.x,e.y,8+Math.sin(tt*4)*1.5,0,6.283); ctx.stroke(); if (e.amt) klumpen([[e.ck || 'crumb',e.x,e.y,1]],5); } }
function pilzOrt(c){ const K = kk(c), k = c.nest.ver+'|'+c.rev.mv; if (K.pil && K.pil.k === k) return K.pil.i; const Q = queenTiles(c), hoch = i => { while (i >= NW && c.nest.t[i-NW] === 0) i -= NW; return i; }, ok = i => i !== ENT0() && !Q.some(q => tdist(q,i) < 2) && i >= NW; let l = zTiles(c,LAGER).map(hoch).filter(ok); if (!l.length) l = kBrutplatz(c).map(hoch).filter(ok); K.pil = {k, i:l.length ? l[l.length-1] : Q[0]}; return K.pil.i; }
function vPilz(c,L){   // Pilzgarten der Blattschneider: wächst an der Decke des Lagers, ohne Lager über der Königin
  const v = c.rev.garten || 0; if (v < 1) return; const {ts} = L, i = pilzOrt(c), a = tileC(L,i), g = Math.min(1,v/40), n = 3+Math.round(g*4), R0 = ts*(.08+.07*g);
  for (let k=0;k<n;k++){ const x = a.x+(k-(n-1)/2)*R0*1.25, y = a.y-ts*.46+R0*(k%2 ? .9 : .5); oval(ctx,x,y,R0,R0*.82,0,'#c9c3a4','#6a5a3c'); oval(ctx,x-R0*.25,y-R0*.1,R0*.4,R0*.25,0,'#e6e0c2'); }
  for (let k=0;k<n-1;k+=2){ const x = a.x+(k-(n-2)/2)*R0*1.25, y = a.y-ts*.46+R0*1.5; ctx.strokeStyle = '#d8d0b0'; ctx.lineWidth = R0*.3; ctx.beginPath(); ctx.moveTo(x,y-R0*.4); ctx.lineTo(x,y+R0*.45); ctx.stroke(); oval(ctx,x,y+R0*.55,R0*.42,R0*.26,0,'#b98a5a','#5a3a1c'); } }
function vSeide(x,y,r){ ctx.save(); ctx.globalAlpha *= .9; oval(ctx,x,y,r*1.5,r*1.15,0,'rgba(255,252,240,.62)','rgba(255,255,255,.9)'); ctx.strokeStyle = 'rgba(255,255,255,.95)'; ctx.lineWidth = Math.max(1,r*.1); for (let k=-2;k<3;k++){ ctx.beginPath(); ctx.moveTo(x-r*1.4,y+k*r*.35); ctx.quadraticCurveTo(x,y-k*r*.5,x+r*1.4,y+k*r*.3); ctx.stroke(); } ctx.restore(); }

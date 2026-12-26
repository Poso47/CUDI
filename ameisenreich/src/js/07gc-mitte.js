// ---------- Kronenjagd und Urei: ein gemeinsames Schlachtfeld zwischen beiden Nestern ----------
// Das eigene Nest rechnet weiter jedes Gerät selbst. Das Feld in der Mitte rechnet nur das Gerät, das das Duell eröffnet hat (host).
// Die andere Seite schickt Truppen (out) und Befehle (mb), bekommt jede Sekunde den Stand des Feldes (mt) und gleitet dazwischen weich weiter.
// Jeder sieht sein Nest links: Für die andere Seite wird das Feld gespiegelt.
const MI = {W:2600, H:900, hx:[300,2300], hy:450, mx:1300, nest:300, dauer:390, max:20, brut:39, halt:117, ab:{2:26,3:22,4:30,5:34}, tempo:1.7, zug:2.3, ziel:180, schwer:52, wack:.7, genug:34, eil:1.1, ruck:[52,5,8,3]};   // Zeiten in Spielzeit: 390 = 10 Minuten, 39 = 1 Minute, 117 = 3 Minuten
const MODI = [{n:'Normales Duell', t:'Wessen Königin zuerst fällt, verliert.', k:''},{n:'Splitterraub', t:'Stiehl die Splitter und bring sie heim.', k:'-raub', ab:RAUB.ab},{n:'Urei', t:'Zieh das Ei heim und brüte es aus.', k:'-urei', ab:MI.ab[2]},{n:'Kronenjagd', t:'Halte die Krone drei Minuten lang.', k:'-krone', ab:MI.ab[3]},{n:'Hochwasser', t:'Rette deine Larven vor der Flut.', k:'-flut', ab:MI.ab[4]},{n:'Belagerung', t:'Bau dein Nest zur Festung.', k:'-belag', ab:MI.ab[5]}];
const modusFrei = i => !MODI[i].ab || cards.won >= MODI[i].ab, mitteAn = () => !!(G && G.mi && G.opts.mode === 'duel'), mitteCan = sp => !isW(sp);
const miZug = sp => (gruppe(sp) === 'arb' ? 1.5 : gruppe(sp) === 'sam' ? 1.2 : 1)+(NATUR[sp].gr === 'groß' ? .4 : 0);
const WILD = [['earwig',46],['locust',44],['locust',44],['wasp',42],['stag',74]];
function mitteStart(){
  const g = G, m = DU.me, p = DU.peer, M = g.mi = {host:!!m.host, D:[m.host ? m : p, m.host ? p : m], u:[], w:[], q:[[],[]], last:[0,0], ord:[null,null], on:[0,0], nr:1, ei:{x:MI.mx,y:MI.hy,b:[0,0],s:[0,0],sieg:0}, kr:{x:MI.mx,y:MI.hy-20,by:0,s:-1,t:[0,0]}, e:0, V:{}, tot:[], fx:[], kx:0, frei:false, seit:performance.now(), heimS:new Set(), hb:[0,0]};
  m.mb = {n:0,x:0,y:0,t:0,h:0}; m.mt = null; if (!M.host || DU.mo === 4) return;
  for (const s of [0,1]){ const D = M.D[s], L = D.deck.map(k => [k]).filter(l => mitteCan(l[0]) && !isZ(l[0])).sort((a,b) => NATUR[a[0]].cost-NATUR[b[0]].cost).slice(0,4); for (let i=0;i<8;i++){ const [k] = L[i%L.length]; M.q[s].push({k,f:1,h:1}); } }
  if (DU.mo === 3) WILD.forEach(([k],i) => M.w.push(miWild(k,i)));
}
const miWild = (k,i) => ({i:-1-i, k, x:MI.mx-150+i*75, y:MI.hy+(i%2 ? -100 : 96), a:0, hp:Math.min(90,INSECTS[k].hp), mx:Math.min(90,INSECTS[k].hp), d:INSECTS[k].dmg*.3, v:Math.min(44,INSECTS[k].spd)*.7, cd:0, ak:0, zx:MI.mx, zy:MI.hy, zt:0});
function miRein(M,s,o){ const N = NATUR[o.k], hp = N.hp*TUNE_D.hp*o.f; M.u.push({i:M.nr++, s, k:o.k, f:o.f, x:MI.hx[s]+(s ? -60 : 60), y:MI.hy+(rnd()-.5)*90, a:s ? Math.PI : 0, hp:hp*o.h, mx:hp, d:Math.max(.6,N.dmg)*o.f, v:N.spd*REV.pace*MI.tempo, z:miZug(o.k), g:gruppe(o.k), cd:rnd(), ak:0}); }
function miLauf(u,x,y,v,dt,nah = 3){ const dx = x-u.x, dy = y-u.y, d = Math.hypot(dx,dy); if (d < nah) return true; const s = Math.min(d,v*dt), w = Math.atan2(dy,dx); u.x += Math.cos(w)*s; u.y += Math.sin(w)*s; let q = w-u.a; q = Math.atan2(Math.sin(q),Math.cos(q)); u.a += q*Math.min(1,dt*9); u.ak = 0; return false; }
function miBiss(M,u,z,v,dt){   // hingehen und zubeißen
  const r = 33+(z.i < 0 ? 10 : 0)+(u.i < 0 ? 10 : 0); if (Math.hypot(z.x-u.x,z.y-u.y) > r) return void miLauf(u,z.x,z.y,v,dt); u.a = Math.atan2(z.y-u.y,z.x-u.x); u.ak = 1; if (u.cd > 0) return; u.cd = .85; z.hp -= u.d*(.8+rnd()*.4); if (z.i < 0) z.wut = u.i; }
function miNah(L,x,y,r,f){ let b = null, q = r*r; for (const z of L){ if (z.hp <= 0 || f && !f(z)) continue; const d = (z.x-x)**2+(z.y-y)**2; if (d < q){ q = d; b = z; } } return b; }
function mitteSchritt(dt){   // nur auf dem Gerät des Eröffnenden
  const M = G.mi, m = DU.me, p = DU.peer, E = M.ei, K = M.kr, S = [m,p]; if (M.e) return;
  for (const s of [0,1]){ for (const o of S[s].out) if (o.r === m.r && o.id > M.last[s]){ M.last[s] = o.id; for (const [k,n,h,f] of o.l) for (let i=0;i<n && M.q[s].length < 40;i++) M.q[s].push({k,h,f}); }
    const n = M.u.filter(u => u.s === s).length; M.on[s] -= dt; if (M.q[s].length && n < MI.max && M.on[s] <= 0){ M.on[s] = .32; miRein(M,s,M.q[s].shift()); }
    const B = S[s].mb; if (B){ if (B.n > (M.ord[s] ? M.ord[s].n : 0)) M.ord[s] = {n:B.n, x:s ? MI.W-B.x : B.x, y:B.y, bis:G.t+5}; if (B.h > M.hb[s]){ M.hb[s] = B.h; for (const u of M.u) if (u.s === s) u.heim = 1; } } }
  E.s = [0,0]; const nU = [0,0], W = M.w.filter(w => w.hp > 0);
  if (DU.mo === 3 && K.by){ const t = M.u.find(u => u.i === K.by); if (!t || t.hp <= 0 || t.heim){ K.by = 0; K.s = -1; } else { K.x = t.x; K.y = t.y; K.t[t.s] += dt; } }
  if (DU.mo === 3){ if (K.s !== K.wer){ K.wer = K.s; K.lang = 0; } else if (K.s >= 0) K.lang += dt; }   // je länger eine Seite die Krone am Stück hält, desto schwerer wird sie
  if (K.by && K.lang > MI.genug) K.wild = 1; else if (!K.by || K.lang < 1) K.wild = 0;   // nach 50 Sekunden am Stück haben die wilden Insekten genug und fallen über die Trägerin her
  const spur = s => DU.mo === 2 ? Math.max(0,Math.min(1,(s ? MI.mx-E.x : E.x-MI.mx)/820)) : 0;   // wie weit das Ei schon auf der falschen Seite liegt: Die Schleifspur zeigt den Weg, Verstärkung kommt schneller
  const last = .74-.34*Math.min(1,(K.lang || 0)/MI.schwer);
  for (const u of M.u) if (!u.heim && u.hp > 0) u.pl = nU[u.s]++; M.rum = !M.rum; for (const u of M.rum ? M.u.slice().reverse() : M.u.slice()){ if (u.hp <= 0) continue; u.cd -= dt; const s = u.s, sg = s ? -1 : 1, O = M.ord[s], tk = S[s].mb ? S[s].mb.t : 0, geg = z => z.s !== s;
    if (u.heim){ if (miLauf(u,MI.hx[s],MI.hy,u.v*1.15,dt,20)) u.weg = 1; continue; }
    const kampf = u.g === 'kri' || u.g === 'spa' || tk, traegt = K.by === u.i;
    if (O && G.t < O.bis && (!traegt || DU.mo === 3) && !(DU.mo === 2 && !kampf && u.zieht && !tk)){ if (!traegt){ const z = miNah(M.u,u.x,u.y,26,geg); if (z){ miBiss(M,u,z,u.v,dt); continue; } } miLauf(u,O.x+((u.i*37)%60-30)*(traegt ? 0 : 1),O.y+((u.i*53)%60-30)*(traegt ? 0 : 1),u.v*(traegt ? last : 1),dt,6); if (traegt) miRand(u); continue; }
    if (DU.mo === 2){ u.zieht = 0;
      const z = miNah(M.u,u.x,u.y,kampf ? 135 : 24,geg); if (z && (kampf || !E.fest)){ miBiss(M,u,z,u.v,dt); continue; }
      const j = u.pl, ax = E.x-sg*(88+(j/5|0)*38+(j%2)*9), ay = E.y+2+[0,-32,32,-64,64][j%5]; if (miLauf(u,ax,ay,u.v*(1+MI.eil*spur(s)),dt,5) || Math.hypot(ax-u.x,ay-u.y) < 16){ u.a = s ? 0 : Math.PI; u.ak = 2; u.zieht = 1; E.s[s] += u.z; }
    } else {
      if (traegt){ const f = miNah(M.u,u.x,u.y,120,geg); let x = MI.mx-sg*300, y = MI.hy; if (f){ const w = Math.atan2(u.y-f.y,u.x-f.x); x = u.x+Math.cos(w)*90; y = u.y+Math.sin(w)*90; if (Math.abs(x-MI.mx) > 690) y += (u.y < MI.hy ? 1 : -1)*130; } miLauf(u,x,y,u.v*last,dt,8); miRand(u); continue; }
      if (!K.by){ const z = miNah(M.u,u.x,u.y,kampf ? 70 : 22,geg); if (z){ miBiss(M,u,z,u.v,dt); continue; } if (miLauf(u,K.x,K.y+10,u.v,dt,11) && !K.by){ K.by = u.i; K.s = s; K.x = u.x; K.y = u.y; } continue; }
      if (K.s === s){ const f = miNah(M.u,K.x,K.y,tk ? 260 : 125,geg); if (f){ miBiss(M,u,f,u.v,dt); continue; } const w = u.pl*2.4, q = 58+Math.floor(u.pl/7)*36; miLauf(u,K.x+Math.cos(w)*q,K.y+Math.sin(w)*q*.75,u.v,dt,7); }
      else { const t = M.u.find(z => z.i === K.by), sp = miNah(M.u.concat(W.filter(w => w.wut === u.i)),u.x,u.y,tk ? 36 : kampf ? 44 : 60,z => z.i < 0 || z.s !== s && z.i !== K.by); const z = t && Math.hypot(t.x-u.x,t.y-u.y) < 60 ? t : sp || t; if (z) miBiss(M,u,z,u.v,dt); }
    } }
  for (const w of M.w){ if (w.hp <= 0){ w.neu = (w.neu || 0)+dt; if (w.neu > 22){ Object.assign(w,miWild(w.k,-1-w.i)); w.y = w.y < MI.hy ? 150 : 760; w.neu = 0; } continue; } w.cd -= dt;
    if (K.by && K.wild){ const z = miNah(M.u,w.x,w.y,190,z => z.s === K.s); if (z) miBiss(M,w,z,w.v*1.3,dt); else miLauf(w,K.x,K.y,w.v*1.2,dt,8); continue; }
    if (K.by){ const z = miNah(M.u,w.x,w.y,150,z => z.s !== K.s); if (z){ miBiss(M,w,z,w.v*1.15,dt); continue; } const q = 1.26*-w.i; miLauf(w,K.x+Math.cos(q)*112,K.y+Math.sin(q)*80,w.v*1.1,dt,8); }
    else if ((w.zt -= dt) < 0){ w.zt = 3+rnd()*4; w.zx = MI.mx-280+rnd()*560; w.zy = MI.hy-110+rnd()*220; } else miLauf(w,w.zx,w.zy,w.v*.45,dt,6); }
  // Platz halten: niemand steht aufeinander
  const A = M.u.concat(W); for (let i=0;i<A.length;i++) for (let j=i+1;j<A.length;j++){ const a = A[i], b = A[j], dx = b.x-a.x, dy = b.y-a.y, r = (a.i < 0 ? 27 : 16.5)+(b.i < 0 ? 27 : 16.5), d = Math.hypot(dx,dy) || .1; if (d < r){ const q = (r-d)/d*.42, fa = a.zieht ? .3 : 1, fb = b.zieht ? .3 : 1; a.x -= dx*q*fa; a.y -= dy*q*fa; b.x += dx*q*fb; b.y += dy*q*fb; } }
  for (const u of M.u) if (u.weg) miHeim(M,u); M.u = M.u.filter(u => u.hp > 0 && !u.weg);
  if (DU.mo === 2){
    for (const s of [0,1]) if (E.b[s] >= MI.brut*MI.wack && Math.abs(E.x-MI.hx[s]) < MI.ziel) E.s[1-s] *= 1.5;   // kurz vor dem Schlüpfen wackelt das Ei: Wegziehen geht leichter
    const n = E.s[0]-E.s[1]; if (Math.abs(n) > .05 && Math.max(...E.s) >= 3){ E.x -= Math.sign(n)*Math.max(6,Math.min(25,Math.abs(n)*MI.zug))*(miRuck(G.t) > 0 ? MI.ruck[3] : 1)*dt; E.y += (MI.hy+2-E.y)*.1*dt; } E.x = Math.max(MI.hx[0]+158,Math.min(MI.hx[1]-158,E.x)); E.fest = 0;
    for (const s of [0,1]) if (Math.abs(E.x-MI.hx[s]) < MI.ziel){ E.fest = 1; if (E.s[s] >= E.s[1-s]) E.b[s] += dt; if (E.b[s] >= MI.brut) M.e = s+1; }
  } else for (const s of [0,1]) if (K.t[s] >= MI.halt) M.e = s+1;
  if (!M.e && G.t >= MI.dauer){ const d = DU.mo === 2 ? MI.mx-E.x+(E.b[0]-E.b[1])*4 : K.t[0]-K.t[1]; M.e = Math.abs(d) < (DU.mo === 2 ? 60 : 1.5) ? 3 : d > 0 ? 1 : 2; M.uhr = 1; }
  if (M.e) M.et = G.t;
}
// Das Ei strampelt: alle 52 Zeiteinheiten, 5 vorher angekündigt, 8 lang, dann rutscht es dreimal so weit. -1 nein, 0 gleich, 1 jetzt
const miRuck = t => { const [alle,vor,lang] = MI.ruck, q = t%alle; return t < alle-vor ? -1 : q >= alle-vor ? 0 : q < lang ? 1 : -1; };
const miRand = u => { u.x = Math.max(MI.mx-720,Math.min(MI.mx+720,u.x)); u.y = Math.max(MI.hy-115,Math.min(MI.hy+115,u.y)); };
function miHeim(M,u){ const m = DU.me; if (u.s === 0){ if (G.colonies[0].alive){ const a = revAnt(G.colonies[0],u.k,ENT0()); a.hp = a.maxHp*Math.max(.1,u.hp/u.mx); } } else m.heim = [...m.heim,{id:u.i, r:m.r, sp:u.k, h:Math.round(u.hp/u.mx*100)/100, s:-1}].slice(-30); }
// ---------- Übertragung ----------
function miPack(M){ const i = (s,k) => s*10+Math.max(0,Math.min(9,M.D[s].deck.indexOf(k))), R = Math.round; return {f:flPack(M), r:DU.me.r, e:M.e, h:M.uhr || 0, t:R(G.t), u:M.u.map(u => [u.i,i(u.s,u.k),R(u.x),R(u.y),R(u.hp/u.mx*20),u.ak,R(u.a*10),u.q ? 9 : (u.l || 0)+(u.t ? 4 : 0)]), w:M.w.filter(w => w.hp > 0).map(w => [-w.i,R(w.x),R(w.y),R(w.a*10),w.ak]), q:M.q.map(l => l.length), ei:[R(M.ei.x),R(M.ei.y),...M.ei.b.map(R),...M.ei.s.map(R)], kr:[R(M.kr.x),R(M.kr.y),M.kr.by,M.kr.s,...M.kr.t.map(R),M.kr.wild ? 1 : 0]}; }
function miSauber(t){   // fremde Daten: nur Zahlen in ihren Grenzen
  if (!t || typeof t !== 'object') return null; const z = (l,n,a,b) => Array.from({length:n},(_,i) => num(Array.isArray(l) ? l[i] : 0,a,b)), L = l => (Array.isArray(l) ? l.slice(0,DU.mo === 4 ? 56 : 44) : []);
  return {f:flSauber(t.f), r:num(t.r,0,999)|0, e:num(t.e,0,3)|0, h:t.h ? 1 : 0, t:num(t.t,0,1e4), u:L(t.u).map(u => z(u,8,-99,99999)).map(u => [u[0]|0,Math.max(0,Math.min(19,u[1]|0)),num(u[2],0,MI.W),num(u[3],0,MI.H),num(u[4],0,20),num(u[5],0,2)|0,u[6],num(u[7],0,9)|0]), w:L(t.w).slice(0,5).map(w => z(w,5,-999,1000)).map(w => [num(w[0],1,WILD.length)|0,num(w[1],0,MI.W),num(w[2],0,MI.H),w[3],num(w[4],0,1)|0]), q:z(t.q,2,0,60), ei:z(t.ei,6,0,MI.W), kr:z(t.kr,7,-1,99999)};
}
const miBefehl = b => b && typeof b === 'object' ? {n:num(b.n,0,1e5)|0, x:num(b.x,0,MI.W), y:num(b.y,0,MI.H), t:b.t ? 1 : 0, h:num(b.h,0,1e4)|0} : null;
function mitteStep(c,dt){
  const M = G.mi, m = DU.me, p = DU.peer; for (const h of p.heim) if (!M.host && h.r === m.r && !M.heimS.has(h.id)){ M.heimS.add(h.id); if (Object.hasOwn(NATUR,h.sp)){ const a = revAnt(c,h.sp,ENT0()); a.hp = a.maxHp*h.h; } }
  if (M.host){ if (DU.mo === 4) flutFeld(dt); else mitteSchritt(dt); if (M.e && !M.gs){ M.gs = 1; m.mt = miPack(M); duelPush(); } if (G.steps%15 === 0 || !m.mt) m.mt = miPack(M); }
  const T = M.host ? m.mt : p.mt && p.mt.r === m.r ? p.mt : null; if (!T || T === M.T) return miEnde(M); if (!M.host || !M.T){ M.A = M.T || T; M.ta = performance.now(); } miMeld(M,T); M.T = T; miEnde(M);
}
function miEnde(M){ const T = M.T; if (!T || !T.e) return; if (!M.schluss){ M.schluss = G.t; if (view !== 'mitte') setView('mitte'); sfx('thud',.9); } if (G.t-M.schluss > (DU.mo === 2 && !T.h ? 3.4 : 1.6)){ const ich = M.host ? 1 : 2; DU.uhr = T.h; duelEnd(T.e === 3 ? 'draw' : T.e === ich ? 'win' : 'lose'); } }
const miIch = () => G.mi.host ? 0 : 1;
function miMeld(M,T){ if (DU.mo === 4) return flutMeld(M,T);   // Hinweise nur, wenn sich wirklich etwas ändert
  const A = M.T, i = miIch(); if (!A) return; const wer = DU.peer.name;
  if (DU.mo === 3 && A.kr[3] !== T.kr[3]){ const s = T.kr[3]; toast(s < 0 ? 'Die Krone liegt am Boden!' : s === i ? 'Du hast die Krone! Die wilden Insekten folgen dir.' : wer+' hat die Krone. Hol sie dir!',s === i ? 'good' : 'danger'); sfx('thud',.5); }
  if (DU.mo === 3 && T.kr[6] && !A.kr[6]) toast(T.kr[3] === i ? 'Die wilden Insekten haben genug! Sie greifen deine Trägerin an.' : 'Die wilden Insekten haben genug und greifen '+wer+' an. Jetzt!',T.kr[3] === i ? 'danger' : 'good');
  if (DU.mo === 2){ const r0 = miRuck(A.t), r1 = miRuck(T.t); if (r0 !== r1 && r1 >= 0){ toast(r1 ? 'Das Ei strampelt! Jetzt rutscht es dreimal so weit.' : 'Gleich strampelt das Ei. Alle ans Seil!',r1 ? 'danger' : 'rain'); sfx('thud',.6); }
    const da = t => Math.abs(t.ei[0]-MI.hx[0]) < MI.ziel ? 0 : Math.abs(t.ei[0]-MI.hx[1]) < MI.ziel ? 1 : -1, a = da(A), b = da(T); if (b >= 0 && A.ei[2+b] < MI.brut*MI.wack && T.ei[2+b] >= MI.brut*MI.wack){ toast(b === i ? 'Das Ei wackelt! Halte jetzt alle am Ei.' : 'Das Ei wackelt! Jetzt lässt es sich leichter wegziehen.',b === i ? 'good' : 'danger'); sfx('thud',.7); } if (a !== b && b >= 0) toast(b === i ? 'Das Urei ist daheim! Verteidige es, bis es schlüpft.' : 'Das Urei liegt bei '+wer+'. Zieh es zurück, bevor es schlüpft!',b === i ? 'good' : 'danger'); }
}
// ---------- Bedienung ----------
function mitteTipp(p){ const M = G.mi, Z = miSicht(), x = (p.x-Z.x)/Z.z, y = (p.y-Z.y)/Z.z, b = DU.me && DU.me.mb; if (!b || !duelOn() || x < 0 || x > MI.W) return; Object.assign(b,{n:b.n+1, x:Math.round(x), y:Math.round(Math.max(MI.hy-200,Math.min(MI.hy+200,y)))}); M.fx.push({a:'ziel',x,y:b.y,t:0,eigen:1}); sfx('click',.4); duelPush(); }
$('mitB').addEventListener('click', e => { const k = e.target.closest('[data-mi]'); if (!k || !mitteAn() || !duelOn()) return; const b = DU.me.mb; if (k.dataset.mi === 'heim'){ b.h++; toast('Alle kehren ins Nest zurück.','rain'); } else b.t = +k.dataset.mi; sfx('click',.4); duelPush(); mitteHud(); });
$('btnMitte').addEventListener('click', () => { if (mitteAn()) setView(view === 'mitte' ? DU.mo === 4 ? 'under' : 'surface' : 'mitte'); });
function mitteHud(){
  if (typeof belHud === 'function'){ belHud(); if (belAn()) return; }
  const an = mitteAn(), app = $('app'), da = an && view === 'mitte'; app.classList.toggle('mitte',da); app.classList.toggle('mimo',an && feldAn()); flutKnopf(); $('mitB').hidden = !da; if (!an) return;
  const T = G.mi.T, el = $('raubH'), i = miIch(), U = DU.mo === 2, V = DU.mo === 4, b = DU.me && DU.me.mb || {t:0}; el.hidden = false; app.classList.add('raub'); txt($('btnDuel').querySelector('b'),feldAn() ? 'Schicken' : 'Angreifen');
  const w = s => !T ? '0' : U ? Math.round(Math.min(1,T.ei[2+s]/MI.brut)*100)+' %' : fmtT(Math.min(MI.halt,T.kr[4+s])), bild = `<img class="spl" src="${ASSETS[U ? 'm_urei' : 'm_krone']}" alt="${U ? 'Ausgebrütet' : 'Krone gehalten'}">`, r = Math.max(0,MI.dauer-G.t), an2 = s => T && !U && T.kr[3] === s ? 'hat' : '';
  const h = V ? flutHud() : `<span class="rk ${an2(i)}"><b>Du</b>${bild}<b>${w(i)}</b></span><span class="ru ${r < 40 ? 'eng' : ''}">${fmtT(r)}</span><span class="rk ${an2(1-i)}"><b>${w(1-i)}</b>${bild}<b>${esc(DU.peer ? DU.peer.name : 'Gegner')}</b></span>`; if (el.dataset.h !== h){ el.dataset.h = h; el.innerHTML = h; }
  setze($('mitB'),[[0,U ? 'Ziehen' : 'Beschützen',U ? 'zieh' : 'wache'],[1,'Angreifen','feind'],['heim','Heimrufen','down']].filter(k => !V || k[0] !== 'heim').map(([k,n,s]) => `<button class="rk2" data-mi="${k}" aria-label="${n}" ${k === 'heim' ? '' : `aria-pressed="${b.t === k}"`}>${sym(s)}<b>${n}</b></button>`).join(''));
}
const mitteInfo = () => { if (G.mi.bel) return DU.lost ? '<span class="a">Verbindung unterbrochen</span>' : ''; if (DU.mo === 4) return flutInfo(); const M = G.mi, T = M.T, i = miIch(); if (!T) return ''; const n = s => T.u.filter(u => (u[1] > 9 ? 1 : 0) === s).length; return `<span>Im Feld: du <b>${n(i)}</b>, ${esc(DU.peer.name)} <b>${n(1-i)}</b></span>${T.q[i] ? `<span class="g">${T.q[i]} warten auf Platz</span>` : ''}${DU.lost ? '<span class="a">Verbindung unterbrochen</span>' : ''}`; };
// ---------- Zeichnen ----------
function miSicht(){ const z = Math.max(VH/MI.H,VW/820), M = G.mi, k = Math.max(VW/2/z,Math.min(MI.W-VW/2/z,M.kx || MI.hx[0])); return {z, k, x:VW/2-k*z, y:Math.min(0,Math.max(VH-MI.H*z,VH*.5-MI.hy*z))}; }
function miKamera(M,dt,E,K){   // folgt dem Ei oder der Krone. Erst das eigene Nest zeigen, dann über den Weg zur Mitte fahren. Ziehen übernimmt die Kamera.
  const o = DU.mo === 4 ? (M.SS && M.SS.U.find(u => u.q && u.s === miIch()) || {x:MI.mx}).x : DU.mo === 2 ? E.x : K.x, da = performance.now()-M.seit > 1500, z = M.frei ? M.ziel : da ? o : MI.hx[0]; M.kx = M.kx || MI.hx[0]; if (z !== undefined && z !== null) M.kx += (z-M.kx)*(1-Math.exp(-dt*(M.frei ? 7 : 1.9))); }
// Übersicht oben: ganzes Feld klein, Antippen springt hin, Antippen von Ei oder Krone folgt wieder
const miLeiste = () => { const w = Math.min(330,VW-360); return {w, x:(VW-w)/2, y:36, s:w/(MI.hx[1]-MI.hx[0]+300), X(a){ return this.x+(a-MI.hx[0]+150)*this.s; }}; };
function miLeisteMal(x,S,Z){
  const L = miLeiste(), i = miIch(), M = G.mi; x.setTransform(DPR,0,0,DPR,0,0); x.lineJoin = x.lineCap = 'round'; x.fillStyle = 'rgba(26,12,6,.78)'; x.beginPath(); x.moveTo(L.x-12,L.y-11); x.lineTo(L.x+L.w+10,L.y-13); x.lineTo(L.x+L.w+14,L.y+12); x.lineTo(L.x-9,L.y+14); x.closePath(); x.fill();
  x.strokeStyle = '#8a5a32'; x.lineWidth = 7; x.beginPath(); x.moveTo(L.X(MI.hx[0]),L.y); x.lineTo(L.X(MI.hx[1]),L.y); x.stroke(); const a = Math.max(L.x,L.X(Z.k-VW/2/Z.z)), b = Math.min(L.x+L.w,L.X(Z.k+VW/2/Z.z)); x.strokeStyle = 'rgba(255,240,200,.85)'; x.lineWidth = 2; x.strokeRect(a,L.y-9,b-a,18);
  for (const s of [0,1]){ x.fillStyle = s ? '#7fb0ee' : '#ffb02e'; x.strokeStyle = '#1a0c06'; x.lineWidth = 2; x.beginPath(); const h = L.X(MI.hx[s]); x.moveTo(h-10,L.y+6); x.quadraticCurveTo(h-5,L.y-9,h+1,L.y-8); x.quadraticCurveTo(h+7,L.y-7,h+10,L.y+6); x.closePath(); x.fill(); x.stroke(); }
  for (const u of S.U){ x.fillStyle = u.s === i ? '#ffc65a' : '#9cc6ff'; x.fillRect(L.X(u.x)-1.3,L.y+(u.y-MI.hy)*.05-1.3,2.6,2.6); }
  if (DU.mo === 4){ x.fillStyle = '#8ed04a'; x.strokeStyle = '#1a0c06'; x.lineWidth = 2; x.beginPath(); x.ellipse(L.X(MI.mx),L.y,13,8,0,0,7); x.fill(); x.stroke(); for (const u of S.U) if (u.q){ x.fillStyle = u.s === i ? '#ffd23a' : '#7fb0ee'; x.beginPath(); x.arc(L.X(u.x),L.y,4.6,0,7); x.fill(); x.stroke(); } return; } const g = DU.mo === 2 ? [IMG.m_urei,S.ei.x,17,20] : [IMG.m_krone,S.kr.x,21,18]; if (g[0]) x.drawImage(g[0],L.X(g[1])-g[2]/2,L.y-g[3]/2-1,g[2],g[3]);
}
function miRunter(p){ if (belAn()) return belZeiger('runter',p); const M = G.mi, L = miLeiste(); M.zug = {x:p.x,k:miSicht().k,w:0,l:p.y < L.y+22 && p.x > L.x-14 && p.x < L.x+L.w+14}; if (M.zug.l) miSprung(p); }
function miSprung(p){ const M = G.mi, L = miLeiste(), S = M.SS; if (!S) return; const o = L.X(DU.mo === 4 ? MI.mx : DU.mo === 2 ? S.ei.x : S.kr.x); if (Math.abs(p.x-o) < 15 && !M.zug.w){ M.frei = false; return; } M.frei = true; M.ziel = (p.x-L.x)/L.s+MI.hx[0]-150; }
function miZieh(p){ if (belAn()) return belZeiger('zieh',p); const M = G.mi, q = M && M.zug; if (!q) return; if (Math.abs(p.x-q.x) > 8) q.w = 1; if (!q.w) return; if (q.l) return miSprung(p); const h = VW/2/miSicht().z; M.frei = true; M.ziel = M.kx = Math.max(h,Math.min(MI.W-h,q.k-(p.x-q.x)/miSicht().z)); }
function miHoch(p,ok){ if (belAn()) return belZeiger(ok ? 'hoch' : 'ab',p); const M = G.mi, q = M && M.zug; if (!q) return; M.zug = null; if (ok && !q.w && !q.l && mitteAn()) mitteTipp(p); }
const miBogen = (x,a,b,l,h,c) => { x.fillStyle = c; x.beginPath(); x.ellipse(a,b,l,h,0,0,6.3); x.fill(); };
function miSeil(x,a,b,c,d){ for (const [w,f] of [[4.6,'#1a0c06'],[2.3,'#e9d3a0']]){ x.strokeStyle = f; x.lineWidth = w; x.beginPath(); x.moveTo(a,b); x.quadraticCurveTo((a+c)/2,(b+d)/2+4,c,d); x.stroke(); } }
function miTier(x,k,st,o,w){ miBogen(x,o.x+2,o.y+w*.12,w*.3,w*.12,'rgba(20,10,0,.3)'); twZeig(k,st,['lauf','biss','grab'][o.ak],o.ph,o.x,o.y,o.a,w,x); }
function mitteStand(M){   // Lage jetzt: beim Eröffnenden direkt, sonst weich zwischen zwei Meldungen. sp = Spiegelung für die andere Seite
  const i = miIch(), sp = i === 1, X = x => sp ? MI.W-x : x, W = a => sp ? Math.PI-a : a, dt = Math.min(.1,(performance.now()-(M.vt || performance.now()))/1000); M.vt = performance.now(); let U, WL, ei, kr;
  if (M.host){ U = M.u.map(u => ({i:u.i,s:u.s,k:u.k,x:u.x,y:u.y,h:u.hp/u.mx,ak:u.ak,a:u.a,q:u.q,l:u.l || 0,t:u.t})); WL = M.w.filter(w => w.hp > 0).map(w => ({i:w.i,k:w.k,x:w.x,y:w.y,ak:w.ak,a:w.a})); ei = M.ei; kr = {x:M.kr.x,y:M.kr.y,by:M.kr.by,s:M.kr.s}; }
  else { const A = M.A, B = M.T, q = Math.min(1.1,(performance.now()-M.ta)/1050), l = (a,b) => a+(b-a)*q, P = new Map(A.u.map(u => [u[0],u])), Q = new Map(A.w.map(u => [u[0],u]));
    U = B.u.map(u => { const a = P.get(u[0]) || u, s = u[1] > 9 ? 1 : 0; return {i:u[0], s, k:M.D[s].deck[u[1]%10] || M.D[s].deck[0], x:X(l(a[2],u[2])), y:l(a[3],u[3]), h:u[4]/20, ak:u[5], a:W(u[6]/10), q:u[7] === 9 ? 1 : 0, l:u[7] === 9 ? 0 : u[7]&3, t:u[7] !== 9 && u[7] > 3 ? 1 : 0}; }); WL = B.w.map(u => { const a = Q.get(u[0]) || u; return {i:-u[0], k:WILD[u[0]-1][0], x:X(l(a[1],u[1])), y:l(a[2],u[2]), a:W(u[3]/10), ak:u[4]}; });
    ei = {x:X(l(A.ei[0],B.ei[0])), y:l(A.ei[1],B.ei[1]), b:B.ei.slice(2,4), s:B.ei.slice(4,6)}; kr = {x:X(l(A.kr[0],B.kr[0])), y:l(A.kr[1],B.kr[1]), by:B.kr[2], s:B.kr[3]}; }
  const da = new Set(); for (const u of [...U,...WL]){ da.add(u.i); const v = M.V[u.i] = M.V[u.i] || {x:u.x,y:u.y,ph:(u.i*37%100+100)%100/100,h:u.h}; const d = Math.hypot(u.x-v.x,u.y-v.y); v.ph += u.ak === 1 ? dt/.6 : u.ak === 2 ? dt*.9 : d/30+(d < .02 ? dt*.05 : 0); u.ph = v.ph%1; if (u.h < v.h-.02) M.fx.push({a:'treff',x:u.x+(Math.random()-.5)*12,y:u.y-4,t:0}); Object.assign(v,{x:u.x,y:u.y,h:u.h,a:u.a,k:u.k,s:u.s,q:u.q}); }
  for (const i in M.V) if (!da.has(+i)){ const v = M.V[i]; delete M.V[i]; if (v.k === '' || v.q) continue; if (+i < 0 || Math.abs(v.x-(v.s === miIch() ? MI.hx[0] : MI.hx[1])) > 80) M.tot.push({...v,i:+i,t:0}); }
  return {U,W:WL,ei,kr,dt};
}
function mitteMal(){
  if (G.mi.bel) return belMal();
  const M = G.mi, x = ctx, i = miIch(); let Z = M ? miSicht() : null; x.setTransform(DPR,0,0,DPR,0,0); x.fillStyle = '#5f9f34'; x.fillRect(0,0,VW,VH); if (!M) return; const jetzt = performance.now()/1000, beb = M.beb > 0 ? (Math.random()-.5)*M.beb*9 : 0;
  x.setTransform(DPR*Z.z,0,0,DPR*Z.z,(Z.x+beb)*DPR,(Z.y+beb*.6)*DPR); x.imageSmoothingQuality = 'high'; x.lineJoin = x.lineCap = 'round'; x.save(); if (i === 1 && IMG.m_mitte){ x.translate(MI.W,0); x.scale(-1,1); } if (IMG.m_mitte) x.drawImage(IMG.m_mitte,0,0,MI.W,MI.H); x.restore(); if (!M.T) return;
  const S = M.SS = mitteStand(M), E = S.ei, U = DU.mo === 2, D = i ? [M.D[1],M.D[0]] : M.D, mein = u => u.s === i; if (M.beb) M.beb = Math.max(0,M.beb-S.dt*1.6); miKamera(M,S.dt,E,S.kr); const l0 = -Z.x/Z.z-80, r0 = (VW-Z.x)/Z.z+80, drin = u => u.x > l0 && u.x < r0;
  const V = DU.mo === 4; if (V) flutHuegel(x); x.globalAlpha = 1; for (const s of [0,1]) x.drawImage(hugOben(D[s].kq),MI.hx[s]-MI.nest/2,MI.hy-MI.nest/2,MI.nest,MI.nest); if (V){ flutSee(x); flutWellen(x,jetzt,l0,r0); }
  if (U){ x.fillStyle = 'rgba(70,34,12,.28)'; const g = E.x > MI.mx ? 1 : -1; for (let a=0;a<Math.abs(E.x-MI.mx);a+=13){ x.beginPath(); x.ellipse(MI.mx+a*g,E.y+34+Math.sin(a*1.7)*7,9,4,0,0,7); x.fill(); } }
  const P = [], stufe = u => D[mein(u) ? 0 : 1].lv[D[mein(u) ? 0 : 1].deck.indexOf(u.k)] || 1;
  for (const t of M.tot){ t.t += S.dt; P.push([t.y-40,() => { x.globalAlpha = Math.max(0,Math.min(1,3.2-t.t)); if (t.i < 0) twFeind(t.k,1,'tot',Math.min(.99,t.t*1.6),t.x,t.y,t.a,WILD.find(w => w[0] === t.k)[1],x); else twZeig(t.k,1,'tot',Math.min(.99,t.t*1.6),t.x,t.y,t.a,44,x); x.globalAlpha = 1; }]); } M.tot = M.tot.filter(t => t.t < 3.2).slice(-24);
  if (V && M.T.f) M.T.f.lv.forEach((l,k) => { const lx = i ? MI.W-l[1] : l[1]; P.push([l[2]-6,() => { miBogen(x,lx+1,l[2]+2,9,3.4,'rgba(20,10,0,.3)'); brutZeichnen({t:[.1,.1,.55,.8][l[4]]},lx,l[2]+2,8.4,jetzt,k); if (l[3] < 9){ x.fillStyle = '#1a0c06'; x.fillRect(lx-9,l[2]-15,18,4.4); x.fillStyle = l[0] === i ? '#ffb02e' : '#7fb0ee'; x.fillRect(lx-8,l[2]-14,16*l[3]/9,2.4); } }]); });
  for (const u of S.U){ if (!drin(u)) continue; if (u.q){ P.push([u.y+12,() => { flutQueen(x,u.s,u,D[mein(u) ? 0 : 1],jetzt); if (flTief(u.x,u.y) > .1) flRing(x,u.x,u.y+8,46,jetzt); }]); continue; } const w = NATUR[u.k].gr === 'groß' ? 50 : 42; P.push([u.y,() => { x.strokeStyle = mein(u) ? 'rgba(255,176,46,.9)' : 'rgba(96,150,220,.95)'; x.lineWidth = 2.4; x.beginPath(); x.ellipse(u.x,u.y+4,w*.3,w*.2,0,0,6.3); x.stroke(); miTier(x,u.k,stufe(u),u,w); if (u.l) brutZeichnen({t:[.1,.1,.55,.8][u.l]},u.x+Math.cos(u.a)*w*.52,u.y+Math.sin(u.a)*w*.52+4,8,jetzt,u.i); if (u.t) flRing(x,u.x,u.y,w*.44,jetzt);
    if (u.h < .98){ x.fillStyle = '#1a0c06'; x.fillRect(u.x-13,u.y-24,26,5.4); x.fillStyle = mein(u) ? '#ffb02e' : '#7fb0ee'; x.fillRect(u.x-11.7,u.y-22.8,23.4*Math.max(0,u.h),3); } }]); }
  for (const w of S.W){ if (!drin(w)) continue; const L = WILD[-1-w.i][1], fl = w.k === 'wasp' ? 20 : 0; P.push([w.y+fl,() => { miBogen(x,w.x+3+fl*.6,w.y+L*.12+fl,L*.42,L*.17,'rgba(20,10,0,.3)'); twFeind(w.k,1,w.ak ? 'biss' : fl ? 'flug' : 'lauf',w.ph,w.x,w.y-fl,w.a,L,x); if (S.kr.s >= 0){ x.fillStyle = M.T.kr[6] ? '#e8402a' : S.kr.s === i ? '#ffb02e' : '#7fb0ee'; x.beginPath(); x.arc(w.x,w.y-fl-L*.5,3.6,0,7); x.fill(); } }]); }
  const aus = M.T.e && !M.T.h && U ? Math.max(0,G.t-M.schluss) : -1;
  if (U){ const zi = E.s[0]+E.s[1] > 0, wack = miRuck(G.t) > 0 ? Math.sin(jetzt*19)*.13 : zi ? Math.sin(jetzt*7)*.035 : 0, br = Math.max(...E.b)/MI.brut, reif = Math.max(0,br-.55)/.45; for (const u of S.U) if (u.ak === 2) P.push([u.y-1,() => miSeil(x,u.x+(u.x < E.x ? 13 : -13),u.y,E.x+(u.x < E.x ? -34 : 34),E.y-8+(u.y-E.y)*.35)]);
    if (aus < 1.1) P.push([E.y+30,() => { const g = x.createRadialGradient(E.x,E.y-10,10,E.x,E.y-10,95+reif*40); g.addColorStop(0,'rgba(255,206,90,'+(.38+reif*.4)+')'); g.addColorStop(1,'rgba(255,190,60,0)'); x.fillStyle = g; x.fillRect(E.x-140,E.y-150,280,280); if (IMG.m_urei){ x.save(); x.translate(E.x,E.y+38); x.rotate(wack+(reif ? Math.sin(jetzt*23)*.03*reif : 0)); x.drawImage(IMG.m_urei,-60,-125,142,137.5); if (br > .15){ x.strokeStyle = '#1a0c06'; x.lineWidth = 2.6; for (const [r,q] of [[.15,'M-20 -84L-12 -76L-18 -68L-9 -60'],[.4,'M-9 -60L-14 -50L-4 -44M-12 -76L-2 -80'],[.65,'M-4 -44L4 -52L12 -42L20 -46M-14 -50L-26 -46'],[.85,'M20 -46L28 -34M12 -42L10 -28L18 -20M-26 -46L-32 -32']]) if (br > r) x.stroke(new Path2D(q)); } x.restore(); } }]); }
  if (!U && !V && !S.kr.by) P.push([S.kr.y+14,() => { const g = x.createRadialGradient(S.kr.x,S.kr.y,4,S.kr.x,S.kr.y,70); g.addColorStop(0,'rgba(255,206,90,.6)'); g.addColorStop(1,'rgba(255,190,60,0)'); x.fillStyle = g; x.fillRect(S.kr.x-70,S.kr.y-70,140,140); miBogen(x,S.kr.x+3,S.kr.y+16,24,7,'rgba(20,10,0,.32)'); if (IMG.m_krone) x.drawImage(IMG.m_krone,S.kr.x-27,S.kr.y-29+Math.sin(jetzt*2.4)*2,54,47); }]);
  P.sort((a,b) => a[0]-b[0]).forEach(p => p[1]());
  if (!U && !V && S.kr.by){ const t = S.U.find(u => u.i === S.kr.by); if (t){ const g = x.createRadialGradient(t.x,t.y,4,t.x,t.y,60); g.addColorStop(0,'rgba(255,206,90,.42)'); g.addColorStop(1,'rgba(255,190,60,0)'); x.globalCompositeOperation = 'lighter'; x.fillStyle = g; x.fillRect(t.x-60,t.y-60,120,120); x.globalCompositeOperation = 'source-over'; if (IMG.m_krone) x.drawImage(IMG.m_krone,t.x-20,t.y-48+Math.sin(jetzt*5)*1.5,40,35); } }
  if (aus >= 0){ const s = (M.T.e-1 === i) ? 0 : 1, k = D[s].deck.find(k => gruppe(k) === 'kri' && !isZ(k)) || D[s].deck.find(mitteCan) || 'rufa', q = Math.min(1,Math.max(0,(aus-1)/.5)); if (aus > .95 && !M.knall){ M.knall = 1; M.beb = 1.2; sfx('good',.8); for (let n=0;n<14;n++) M.fx.push({a:'schale',x:E.x,y:E.y-20,t:0,w:n*.45,v:90+n%4*36}); }
    if (aus < 1) M.beb = .3; else { const w = 60+230*(1-(1-q)**3); miBogen(x,E.x+8,E.y+w*.14,w*.36,w*.14,'rgba(20,10,0,.4)'); twZeig(k,5,'biss',(aus*.7)%1,E.x,E.y-10,s ? Math.PI+.35 : -.35,w,x,2); } if (aus < 1.5){ x.fillStyle = `rgba(255,244,200,${Math.max(0,.9-Math.abs(aus-1)*2)})`; x.fillRect(0,0,MI.W,MI.H); } }
  for (const f of M.fx){ f.t += S.dt; if (f.a === 'treff'){ const q = f.t/.3; x.strokeStyle = 'rgba(255,240,190,'+(1-q)+')'; x.lineWidth = 2.4; for (let n=0;n<5;n++){ const w = n*1.26+f.x; x.beginPath(); x.moveTo(f.x+Math.cos(w)*(3+q*8),f.y+Math.sin(w)*(3+q*8)); x.lineTo(f.x+Math.cos(w)*(7+q*13),f.y+Math.sin(w)*(7+q*13)); x.stroke(); } if (q > 1) f.aus = 1; }
    else if (f.a === 'ziel'){ const q = f.t/.9; x.strokeStyle = 'rgba(255,210,58,'+Math.max(0,1-q)+')'; x.lineWidth = 4; x.beginPath(); x.ellipse(f.x,f.y,14+q*22,9+q*14,0,0,7); x.stroke(); if (q > 1) f.aus = 1; }
    else { const q = f.t/1.1; x.save(); x.globalAlpha = Math.max(0,1-q); x.translate(f.x+Math.cos(f.w)*f.v*q,f.y+Math.sin(f.w)*f.v*q*.7-90*q+150*q*q); x.rotate(f.w+q*6); x.fillStyle = '#e9b45a'; x.strokeStyle = '#1a0c06'; x.lineWidth = 3; x.beginPath(); x.moveTo(-9,-5); x.lineTo(3,-10); x.lineTo(10,3); x.lineTo(-3,9); x.closePath(); x.fill(); x.stroke(); x.restore(); if (q > 1) f.aus = 1; } } M.fx = M.fx.filter(f => !f.aus).slice(-60);
  if (V){ x.setTransform(DPR,0,0,DPR,0,0); x.fillStyle = 'rgba(16,40,66,.16)'; x.fillRect(0,0,VW,VH); flutRegen(x,jetzt,VW,VH,1); }
  miLeisteMal(x,S,Z);
}
// ---------- Computer als Gegner ----------
function pcMitte(me,s,z,t){ if (!z.mz){ z.mz = 28; z.mn = 0; me.mb = {n:0,x:0,y:0,t:0,h:0}; } if (t < z.mz) return; z.mz = t+24+Math.random()*16; const L = me.deck.filter(k => mitteCan(k) && !isZ(k)), f = 1+.18*((me.lv[0] || 1)-1), l = {}, n = 2+Math.min(4,Math.floor(cards.rang/3))+(Math.random()*2|0); for (let i=0;i<n;i++){ const k = L[Math.random()*L.length|0]; l[k] = (l[k] || 0)+1; }
  me.out = [...me.out,{id:1000+ ++z.mn, r:me.r, l:Object.entries(l).map(([k,n]) => [k,n,1,f])}].slice(-6); const T = s.mt; me.mb.t = T && DU.mo === 2 ? T.ei[0] < MI.mx-200 || Math.random() < .25 ? 1 : 0 : Math.random() < .5 ? 1 : 0; }
function miKnapp(how){   // nur echte Werte, und nur wenn es wirklich knapp war
  const T = G.mi && G.mi.T, i = miIch(); if (!T || how === 'draw' || DU.mo === 4) return ''; const U = DU.mo === 2, v = how === 'win' ? 1-i : i, ganz = U ? MI.brut : MI.halt, da = U ? T.ei[2+v] : T.kr[4+v], fehlt = Math.ceil((ganz-da)/TEMPO); if (da < ganz*.6) return '';
  return how === 'win' ? ` Knapp: ${DU.peer.name} fehlten noch ${fehlt} Sekunden.` : ` Dir fehlten noch ${fehlt} Sekunden.`; }
const miText = how => DU.mo === 5 ? belText(how) : miText0(how)+miKnapp(how), miText0 = how => { if (DU.mo === 4) return flutText(how); const w = DU.peer ? DU.peer.name : 'Gegner', U = DU.mo === 2; return DU.uhr ? how === 'draw' ? 'Die Zeit ist um, beide waren gleich stark.' : U ? 'Die Zeit ist um. Das Urei lag näher '+(how === 'win' ? 'an deinem Nest.' : 'am Nest von '+w+'.') : 'Die Zeit ist um. '+(how === 'win' ? 'Du hast' : w+' hat')+' die Krone länger gehalten.' : how === 'draw' ? 'Keiner hat gewonnen.' : U ? how === 'win' ? 'Aus dem Urei schlüpfte eine Riesin deines Volks.' : 'Aus dem Urei schlüpfte eine Riesin für '+w+'.' : how === 'win' ? 'Drei Minuten Krone: Die wilden Insekten gehorchen dir.' : w+' hat die Krone drei Minuten gehalten.'; };
PRUEF_FRUEH.push(['Duell','Urei und Kronenjagd: Bilder und Tiere', () => { for (const k of ['m_mitte','m_urei','m_krone']) if (!ASSETS[k]) throw Error(k+' fehlt'); for (const [k] of WILD) if (!INSECTS[k] || !FEINDTIER[k]) throw Error(k); }]);
